/* Selfie beauty: skin smoothing that keeps edges sharp, skin whitening, and face slimming.
   Runs on the GPU (WebGL). Hand tracking never sees this; it reads the raw camera. */
(function () {
  const cv = document.createElement('canvas');
  cv.className = 'bcv';
  const gl = cv.getContext('webgl', { premultipliedAlpha: false, preserveDrawingBuffer: true, antialias: false }) ||
             cv.getContext('experimental-webgl', { preserveDrawingBuffer: true });
  const api = { ok: false, ready: false, canvas: cv, render() {} };
  window.XBeauty = api;
  if (!gl) return;

  const N = 6; // slimming points: 3 per side of the jaw
  const VS = 'attribute vec2 p;varying vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const FS = `
precision highp float;
varying vec2 uv;
uniform sampler2D t;
uniform vec2 res;
uniform float smoothAmt, whiteAmt, step;
uniform vec2 cen[${N}];
uniform vec2 dst[${N}];
uniform float rad2;
uniform float nPts;
uniform vec4 face; // ellipse centre (xy) and radii (zw), in pixels; zw = 0 when no face
vec3 tex(vec2 q){ return texture2D(t, q).rgb; }
void main(){
  // 1) face slimming: a smooth displacement field that pulls cheeks and jaw toward the face centre
  vec2 x = uv * res;
  vec2 disp = vec2(0.); float wt = 0.;
  for (int i = 0; i < ${N}; i++) {
    if (float(i) >= nPts) break;
    vec2 d = x - cen[i];
    float f = max(0., 1. - dot(d, d) / rad2);
    f = f * f * (3. - 2. * f);
    disp += f * (dst[i] - cen[i]); wt += f;
  }
  x -= disp / max(1., wt);
  vec2 q = x / res;
  vec3 c0 = tex(q);

  // 2) edge-preserving smoothing (bilateral): similar colours blend, edges (eyes, brows, lips, hair) stay
  vec2 px = step / res;
  vec3 sum = c0; float wsum = 1.0;
  for (int j = 1; j <= 3; j++) {
    float fj = float(j);
    float ws = exp(-fj * fj * 0.16);
    for (int i = 0; i < 12; i++) {
      float a = float(i) * 0.5235988 + fj * 0.26;
      vec3 s = tex(q + vec2(cos(a), sin(a)) * px * fj);
      vec3 df = s - c0;
      float w = ws * exp(-dot(df, df) * 55.0);
      sum += s * w; wsum += w;
    }
  }
  vec3 blur = sum / wsum;

  // skin mask (YCbCr), so only skin gets the full treatment
  float Y  = dot(blur, vec3(.299, .587, .114));
  float Cb = .5 - .1687 * blur.r - .3313 * blur.g + .5 * blur.b;
  float Cr = .5 + .5 * blur.r - .4187 * blur.g - .0813 * blur.b;
  float skin = smoothstep(.26, .31, Cb) * (1. - smoothstep(.50, .55, Cb))
             * smoothstep(.505, .54, Cr) * (1. - smoothstep(.68, .73, Cr))
             * smoothstep(.12, .22, Y);
  if (face.z > 0.) {
    vec2 f = (x - face.xy) / face.zw;
    float inFace = 1. - smoothstep(.85, 1.15, dot(f, f));
    skin *= mix(.55, 1., inFace);
  }

  float amt = smoothAmt * (.12 + .83 * skin);
  vec3 col = mix(c0, blur, amt);
  col += (c0 - blur) * .14 * skin * smoothAmt; // keep a little real texture, not plastic

  // 3) whitening: a lifting curve, strongest on skin, plus a touch of rosy tone
  float b = 1. + 3.2 * whiteAmt;
  vec3 lifted = log(col * (b - 1.) + 1.) / log(b);
  col = mix(col, lifted, mix(.35, 1., skin));
  col = mix(col, col * vec3(1.02, .985, .99) + vec3(.012, .004, .012), skin * whiteAmt);

  gl_FragColor = vec4(clamp(col, 0., 1.), 1.);
}`;
  function sh(type, src) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn('beauty shader:', gl.getShaderInfoLog(s)); return null; }
    return s;
  }
  const vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return;
  const pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn('beauty link:', gl.getProgramInfoLog(pr)); return; }
  gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((k) => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  const U = {}; ['t', 'res', 'smoothAmt', 'whiteAmt', 'step', 'cen', 'dst', 'rad2', 'nPts', 'face'].forEach((n) => { U[n] = gl.getUniformLocation(pr, n); });
  gl.uniform1i(U.t, 0);

  // face-mesh landmark indices used for slimming (left jaw / right jaw in image space)
  const JAW = [[93, 1], [132, -1], [58, -1], [323, 1], [361, -1], [288, -1]];
  const cenA = new Float32Array(N * 2), dstA = new Float32Array(N * 2);
  api.strength = { smooth: 0.85, white: 0.5, slim: 1 };

  api.render = function (video, lm) {
    const w = video.videoWidth, h = video.videoHeight;
    if (!w || !h) return false;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    gl.viewport(0, 0, w, h);
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video); } catch (e) { return false; }
    const S = api.strength;
    gl.uniform2f(U.res, w, h);
    gl.uniform1f(U.smoothAmt, S.smooth);
    gl.uniform1f(U.whiteAmt, S.white);
    gl.uniform1f(U.step, Math.max(1.5, h / 480 * 2.2));
    let n = 0;
    if (lm && lm.length > 400) {
      const P = (i) => [lm[i].x * w, (1 - lm[i].y) * h]; // GL space: y up
      const L = P(234), R = P(454), top = P(10), chin = P(152), nose = P(1);
      const fw = Math.hypot(R[0] - L[0], R[1] - L[1]);
      const mid = [(nose[0] + chin[0]) / 2, (nose[1] + chin[1]) / 2];
      JAW.forEach(([i, kind], k) => {
        const c = P(i), a = kind > 0 ? nose : mid;
        const pull = (kind > 0 ? 0.12 : 0.15) * S.slim;
        cenA[k * 2] = c[0]; cenA[k * 2 + 1] = c[1];
        dstA[k * 2] = c[0] + (a[0] - c[0]) * pull; dstA[k * 2 + 1] = c[1] + (a[1] - c[1]) * pull;
      });
      n = N;
      gl.uniform1f(U.rad2, (fw * 0.42) ** 2);
      const fc = [(L[0] + R[0]) / 2, (top[1] + chin[1]) / 2];
      gl.uniform4f(U.face, fc[0], fc[1], fw * 0.55, Math.abs(top[1] - chin[1]) * 0.6);
    } else {
      gl.uniform4f(U.face, 0, 0, 0, 0);
      gl.uniform1f(U.rad2, 1);
    }
    gl.uniform2fv(U.cen, cenA); gl.uniform2fv(U.dst, dstA);
    gl.uniform1f(U.nPts, n);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    api.ready = true; api.lastLm = lm;
    return true;
  };
  api.ok = true;
})();
