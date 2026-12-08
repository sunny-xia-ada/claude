/* Gesture-controlled particle Christmas tree. Three.js r149 + MediaPipe Hand Landmarker. */
{
const $ = (s) => document.querySelector(s);
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} },
};

/* ---------- text ---------- */
const T = {
  zh: {
    sub: '张开手，送你一颗圣诞树🎄和一片星河', cam: '开启手势', camOn: '关闭手势', scatter: '散开', gather: '聚拢',
    color: '换颜色', photos: '我的照片', share: '分享', pickColor: '圣诞树颜色',
    photoNote: '照片只保存在你这台设备的浏览器里，不会上传', addPhotos: '添加照片', clearPhotos: '换回祝福卡片',
    copyHint: '复制这个链接发给朋友', copy: '复制',
    gOpen: '张开手掌', gOpenD: '炸成星河', gFist: '握拳', gFistD: '聚回圣诞树',
    gPeace: '比耶', gPeaceD: '换颜色', gPinch: '捏合拇指和食指', gPinchD: '抓起照片', gRelease: '松开手指', gReleaseD: '放回照片',
    fallback: '没有摄像头也能玩：点一下打开礼物 · 空格或双击 散开/聚拢 · 点照片 放大 · Esc 放回 · 拖动 旋转',
    loading: '正在加载手势模型…', starting: '正在打开摄像头…', tracking: '手势识别中', hands: (n) => n ? `看到 ${n} 只手` : '把手举到摄像头前',
    camFail: '摄像头没有打开。你可以用鼠标、键盘或下方按钮来玩。',
    camBlocked: '这个预览窗口不允许使用摄像头。部署到自己的网址后再试手势，现在先用鼠标或键盘玩。',
    modelFail: '手势模型没有加载成功，先用鼠标或键盘玩吧。',
    rec: '录视频', recStop: '停止', recSplit: '分镜：自拍 + 圣诞树', recTree: '只录圣诞树', beauty: '自拍美颜（磨皮、美白、瘦脸）', recSplitNote: '分镜会打开前置摄像头，拍下你的手势。手机竖屏是上下分镜，电脑横屏是左右分镜。背景音乐开着的话会一起录进去。', recGo: '开始录制',
    music: '开音乐', musicOn: '关音乐', recCamWait: '正在打开摄像头，准备分镜…', recTitle: '录一段互动小视频，最长 60 秒',
    recDone: '录好了', recAgain: '重新录制', recCancel: '不要了', recDiscarded: '这段视频已删掉', recSave: '保存视频', recShare: '保存到相册', recFile: '下载文件', recAlbumHint: '点「保存到相册」，在弹出的菜单里选「存储视频」，视频就进相册了。', recNo: '这个浏览器不支持录视频',
    recWebm: '这个浏览器只能录成 WebM 格式，手机相册和小红书可能不认。用新版电脑 Chrome 或 iPhone Safari 能录成 MP4。',
    recMp4: 'MP4 格式，可以直接发小红书、朋友圈。', recFrame: '预览页里不能下载，部署到自己的网址后就能保存。',
    copied: '链接已复制，发给朋友吧', photosAdded: (n) => `已添加 ${n} 张照片`, photosTemp: '浏览器存储满了，这些照片只在本次打开时有效',
    photosCleared: '已换回祝福卡片', shareText: '给你看一棵会变成星河的圣诞树',
    colors: { green: '经典绿', white: '白', pink: '粉', purple: '紫', blue: '蓝', neonGreen: '荧光绿', neonPink: '荧光粉', neonCyan: '荧光蓝', neonYellow: '荧光黄', neonOrange: '荧光橙' },
  },
  en: {
    sub: 'Open your hand for a Christmas tree 🎄 and a sky full of stars', cam: 'Gestures', camOn: 'Stop gestures', scatter: 'Scatter', gather: 'Gather',
    color: 'Colour', photos: 'My photos', share: 'Share', pickColor: 'Tree colour',
    photoNote: 'Photos stay in this browser on your device. Nothing is uploaded.', addPhotos: 'Add photos', clearPhotos: 'Back to wish cards',
    copyHint: 'Copy this link and send it to a friend', copy: 'Copy',
    gOpen: 'Open palm', gOpenD: 'burst into a galaxy', gFist: 'Fist', gFistD: 'rebuild the tree',
    gPeace: 'Peace sign', gPeaceD: 'next colour', gPinch: 'Pinch thumb and index', gPinchD: 'grab a photo', gRelease: 'Release', gReleaseD: 'put it back',
    fallback: 'No camera? Tap to open the gift · Space or double-click to scatter/gather · click a photo to enlarge · Esc to put back · drag to rotate',
    loading: 'Loading hand model…', starting: 'Starting camera…', tracking: 'Tracking', hands: (n) => n ? `${n} hand${n > 1 ? 's' : ''} in view` : 'Raise a hand to the camera',
    camFail: 'The camera did not start. You can still play with the mouse, keyboard or the buttons.',
    camBlocked: 'This preview window does not allow the camera. Try gestures on your own deployed link; use mouse or keyboard for now.',
    modelFail: 'The hand model did not load. Use mouse or keyboard for now.',
    rec: 'Record', recStop: 'Stop', recSplit: 'Split: selfie + tree', recTree: 'Tree only', beauty: 'Selfie beauty (smooth skin, brighten, slim face)', recSplitNote: 'Split view turns on the front camera to show your gestures. Portrait screens stack top and bottom; wide screens go side by side. Background music is recorded too when it is on.', recGo: 'Start recording',
    music: 'Music', musicOn: 'Mute', recCamWait: 'Starting the camera for split view…', recTitle: 'Record a short interactive video, up to 60 seconds',
    recDone: 'Your video is ready', recAgain: 'Record again', recCancel: 'Discard', recDiscarded: 'That video was deleted', recSave: 'Save video', recShare: 'Save to Photos', recFile: 'Download file', recAlbumHint: 'Tap Save to Photos, then choose Save Video in the menu to put it in your photo album.', recNo: 'This browser cannot record video',
    recWebm: 'This browser records WebM only, which phone galleries and some apps may not accept. Recent desktop Chrome or iPhone Safari record MP4.',
    recMp4: 'MP4, ready to post.', recFrame: 'Downloads are blocked in this preview. They work on your own deployed link.',
    copied: 'Link copied. Send it to a friend!', photosAdded: (n) => `Added ${n} photo${n > 1 ? 's' : ''}`, photosTemp: 'Browser storage is full, so these photos last only until you close the page',
    photosCleared: 'Back to the wish cards', shareText: 'A Christmas tree that turns into a galaxy',
    colors: { green: 'Classic', white: 'White', pink: 'Pink', purple: 'Purple', blue: 'Blue', neonGreen: 'Neon green', neonPink: 'Neon pink', neonCyan: 'Neon blue', neonYellow: 'Neon yellow', neonOrange: 'Neon orange' },
  },
};
let lang = store.get('xtree.lang') === 'en' ? 'en' : 'zh';
const t = (k) => T[lang][k];

/* ---------- tree colours ---------- */
const THEMES = {
  green: { a: '#3ad16a', b: '#0d6a33', garland: '#ffd36b', sw: '#2fbf5b' },
  white: { a: '#ffffff', b: '#9fbcff', garland: '#fff2c8', sw: '#ffffff' },
  pink: { a: '#ffa3cf', b: '#ff4f9a', garland: '#fff0f6', sw: '#ff8fc4' },
  purple: { a: '#c4a1ff', b: '#6a35e0', garland: '#ffe2a8', sw: '#a57bff' },
  blue: { a: '#86c4ff', b: '#1f58d6', garland: '#e8f4ff', sw: '#5aa8ff' },
  neonGreen: { a: '#5cff2e', b: '#00d26a', garland: '#eaffd0', sw: '#39ff14', neon: true },
  neonPink: { a: '#ff3fdc', b: '#ff0a78', garland: '#ffd6f6', sw: '#ff2bd6', neon: true },
  neonCyan: { a: '#2ef4ff', b: '#0066ff', garland: '#d6fbff', sw: '#00f0ff', neon: true },
  neonYellow: { a: '#f8ff2a', b: '#ffb300', garland: '#ffffff', sw: '#f6ff00', neon: true },
  neonOrange: { a: '#ff8a1a', b: '#ff2d00', garland: '#ffe7c4', sw: '#ff7a00', neon: true },
};
const fromHash = () => { const h = decodeURIComponent(location.hash.slice(1)); return THEMES[h] ? h : null; };
let theme = fromHash() || (THEMES[store.get('xtree.theme')] ? store.get('xtree.theme') : 'green');

/* ---------- three.js scene ---------- */
const stage = $('#stage');
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
const PR = Math.min(window.devicePixelRatio || 1, 2);
renderer.setPixelRatio(PR);
stage.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 300);
const group = new THREE.Group();
group.position.y = -0.7;
scene.add(group);

const glowTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,240,200,.65)'); r.addColorStop(1, 'rgba(255,220,150,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
})();

const H = 10, BASE = -5, RMAX = 4.2;
const coneR = (y) => Math.max(0.05, (1 - (y - BASE) / H) * RMAX);

/* tree / galaxy particles */
const N = 7600;
const pos = new Float32Array(N * 3), gal = new Float32Array(N * 3), col = new Float32Array(N * 3);
const size = new Float32Array(N), rnd = new Float32Array(N), kind = new Uint8Array(N), tone = new Float32Array(N * 2);
const galaxyPoint = (out, i) => {
  const arm = i % 3, rr = 1.2 + Math.pow(Math.random(), 0.75) * 15;
  const a = arm * (Math.PI * 2 / 3) + rr * 0.38 + (Math.random() - 0.5) * 0.9;
  const spread = (Math.random() - 0.5) * (0.6 + rr * 0.12);
  out[0] = Math.cos(a) * rr + spread; out[2] = Math.sin(a) * rr + spread;
  out[1] = (Math.random() - 0.5) * (3.2 - rr * 0.12) + (Math.random() - 0.5) * 4;
};
const tilt = new THREE.Matrix4().makeRotationX(1.05);
const tmpV = new THREE.Vector3(), tmpA = [0, 0, 0];
for (let i = 0; i < N; i++) {
  const r = Math.random();
  let k = 0;
  if (r < 0.11) k = 2; else if (r < 0.22) k = 1; else if (r < 0.25) k = 3;
  kind[i] = k; rnd[i] = Math.random(); tone[i * 2] = Math.random(); tone[i * 2 + 1] = Math.random();
  let x, y, z;
  if (k === 2) { // two spiral garlands
    const u = Math.random(), turns = 5.5, ph = (i % 2) * Math.PI;
    y = BASE + 0.4 + u * (H - 1.2);
    const a = u * turns * Math.PI * 2 + ph, R = coneR(y) * 1.02;
    x = Math.cos(a) * R; z = Math.sin(a) * R; y += (Math.random() - 0.5) * 0.12;
  } else {
    y = BASE + (1 - Math.sqrt(Math.random())) * H * 0.98;
    const tier = 0.82 + 0.28 * (((y - BASE) * 0.85) % 1); // layered branches
    const a = Math.random() * Math.PI * 2;
    const R = coneR(y) * tier * (k === 3 ? 1.0 : 0.45 + 0.55 * Math.sqrt(Math.random()));
    x = Math.cos(a) * R; z = Math.sin(a) * R;
  }
  pos.set([x, y, z], i * 3);
  galaxyPoint(tmpA, i);
  tmpV.set(tmpA[0], tmpA[1], tmpA[2]).applyMatrix4(tilt);
  gal.set([tmpV.x, tmpV.y + 0.7, tmpV.z], i * 3);
  size[i] = k === 3 ? 0.3 + Math.random() * 0.16 : k === 1 ? 0.12 + Math.random() * 0.1 : k === 2 ? 0.1 + Math.random() * 0.06 : 0.08 + Math.random() * 0.09;
}
const geo = new THREE.BufferGeometry();
geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
geo.setAttribute('aGal', new THREE.BufferAttribute(gal, 3));
geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
geo.setAttribute('aRand', new THREE.BufferAttribute(rnd, 1));
const uni = { uMix: { value: 0 }, uTime: { value: 0 }, uPix: { value: PR }, uGlow: { value: 1 }, uTex: { value: glowTex }, uIntro: { value: 0 }, uBox: { value: new THREE.Vector3(0, -0.7, 0) } };
const mat = new THREE.ShaderMaterial({
  uniforms: uni, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true,
  vertexShader: `
    attribute vec3 aGal; attribute float aSize; attribute float aRand;
    uniform float uMix, uTime, uPix, uGlow, uIntro; uniform vec3 uBox;
    varying vec3 vColor; varying float vTw;
    void main(){
      float d = clamp(uMix * 1.45 - aRand * 0.45, 0.0, 1.0);
      float e = d * d * (3.0 - 2.0 * d);
      vec3 p = mix(position, aGal, e);
      float ang = uTime * 0.06 * e * (0.4 + aRand);
      float c = cos(ang), s = sin(ang);
      p.xz = mat2(c, -s, s, c) * p.xz;
      float bi = clamp(uIntro * 1.6 - aRand * 0.6, 0.0, 1.0);
      float be = bi * bi * (3.0 - 2.0 * bi);
      p = mix(uBox + (vec3(fract(aRand * 13.1), fract(aRand * 7.7), fract(aRand * 3.3)) - 0.5) * 1.4, p, be);
      p += 0.035 * vec3(sin(uTime * 1.3 + aRand * 40.0), cos(uTime * 1.1 + aRand * 30.0), sin(uTime * 0.9 + aRand * 20.0));
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      vTw = (0.6 + 0.4 * sin(uTime * 2.6 + aRand * 60.0)) * smoothstep(0.0, 0.12, be);
      gl_PointSize = aSize * (1.0 + 0.5 * e) * uGlow * uPix * (900.0 / -mv.z);
      vColor = color;
    }`,
  fragmentShader: `
    uniform sampler2D uTex; varying vec3 vColor; varying float vTw;
    void main(){
      vec4 g = texture2D(uTex, gl_PointCoord);
      gl_FragColor = vec4(vColor * vTw, 1.0) * g.a;
    }`,
});
const tree = new THREE.Points(geo, mat);
group.add(tree);

/* falling snow */
const SN = 900, sPos = new Float32Array(SN * 3), sRnd = new Float32Array(SN);
for (let i = 0; i < SN; i++) { sPos.set([(Math.random() - 0.5) * 44, Math.random() * 26 - 13, (Math.random() - 0.5) * 24], i * 3); sRnd[i] = Math.random(); }
const sGeo = new THREE.BufferGeometry();
sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
sGeo.setAttribute('aRand', new THREE.BufferAttribute(sRnd, 1));
const snow = new THREE.Points(sGeo, new THREE.ShaderMaterial({
  uniforms: { uTime: uni.uTime, uPix: uni.uPix, uTex: uni.uTex }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `
    attribute float aRand; uniform float uTime, uPix;
    void main(){
      vec3 p = position;
      p.y = mod(p.y - uTime * (0.5 + aRand * 0.9) + 13.0, 26.0) - 13.0;
      p.x += sin(uTime * 0.6 + aRand * 20.0) * 0.6;
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      gl_PointSize = (0.05 + aRand * 0.08) * uPix * (900.0 / -mv.z);
    }`,
  fragmentShader: `uniform sampler2D uTex; void main(){ gl_FragColor = vec4(vec3(0.85, 0.9, 1.0) * texture2D(uTex, gl_PointCoord).a * 0.75, 1.0); }`,
}));
scene.add(snow);

/* distant stars */
const BN = 1400, bPos = new Float32Array(BN * 3);
for (let i = 0; i < BN; i++) { tmpV.randomDirection().multiplyScalar(70 + Math.random() * 40); bPos.set([tmpV.x, tmpV.y, tmpV.z], i * 3); }
const bGeo = new THREE.BufferGeometry(); bGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3));
scene.add(new THREE.Points(bGeo, new THREE.PointsMaterial({ size: 0.35, map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xbfc8ff })));

/* top star */
const starTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, 'rgba(255,245,210,.9)'); r.addColorStop(0.3, 'rgba(255,210,120,.35)'); r.addColorStop(1, 'rgba(255,190,90,0)');
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 22 : 54; g.lineTo(128 + Math.cos(a) * rr, 128 + Math.sin(a) * rr); }
  g.closePath(); g.fillStyle = '#fff1c4'; g.shadowColor = '#ffcf5a'; g.shadowBlur = 24; g.fill();
  return new THREE.CanvasTexture(c);
})();
const star = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
group.add(star);

/* ---------- original fluffy bunny friend, candy cane, present ---------- */
// 2D drawing helpers for the fluffy look: a soft blob with a scalloped, furry edge
function fluff(g, cx, cy, rx, ry, base, shade, rot = 0, tufts = 34) {
  g.save(); g.translate(cx, cy); g.rotate(rot);
  const grd = g.createRadialGradient(-rx * 0.25, -ry * 0.3, Math.min(rx, ry) * 0.1, 0, 0, Math.max(rx, ry) * 1.1);
  grd.addColorStop(0, '#ffffff'); grd.addColorStop(0.45, base); grd.addColorStop(1, shade);
  g.fillStyle = grd;
  g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < tufts; i++) { // scalloped tufts around the edge
    const a = (i / tufts) * Math.PI * 2, r = Math.min(rx, ry) * (0.13 + 0.05 * ((i * 7) % 3) / 2);
    g.beginPath(); g.arc(Math.cos(a) * rx * 0.97, Math.sin(a) * ry * 0.97, r, 0, Math.PI * 2); g.fill();
  }
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; g.lineCap = 'round';
  for (let i = 0; i < tufts * 2; i++) { // fine fur strokes
    const a = (i / (tufts * 2)) * Math.PI * 2 + 0.07, k = 0.78 + ((i * 13) % 5) * 0.03;
    const x1 = Math.cos(a) * rx * k, y1 = Math.sin(a) * ry * k;
    g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(x1 * 1.12, y1 * 1.08, x1 * 1.2 + Math.sin(a) * 4, y1 * 1.18); g.stroke();
  }
  g.restore();
}
function drawBunny(cheer) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 640;
  const g = c.getContext('2d');
  const W = '#fff6ef', S = '#ead2c8', P = '#ffb3c4';
  g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(256, 612, 150, 18, 0, 0, Math.PI * 2); g.fill();
  fluff(g, 405, 520, 46, 44, W, S, 0, 16); // tail
  fluff(g, 256, 480, 150, 128, W, S); // body
  fluff(g, 180, 590, 58, 30, W, S, -0.1, 14); fluff(g, 332, 590, 58, 30, W, S, 0.1, 14); // feet
  g.fillStyle = P; [[180, 592], [332, 592]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y + 4, 20, 11, 0, 0, Math.PI * 2); g.fill(); });
  // scarf
  g.save(); g.beginPath(); g.ellipse(256, 372, 118, 34, 0, 0, Math.PI * 2); g.clip();
  for (let i = -6; i < 8; i++) { g.fillStyle = i % 2 ? '#e8414a' : '#2f9e6b'; g.beginPath(); g.moveTo(140 + i * 34, 330); g.lineTo(174 + i * 34, 330); g.lineTo(144 + i * 34, 410); g.lineTo(110 + i * 34, 410); g.fill(); }
  g.restore();
  g.fillStyle = '#e8414a'; g.beginPath(); g.roundRect ? g.roundRect(300, 380, 44, 96, 16) : g.rect(300, 380, 44, 96); g.fill();
  g.fillStyle = '#2f9e6b'; g.fillRect(300, 412, 44, 16); g.fillRect(300, 444, 44, 16);
  // ears
  const ear = (x, rot, bend) => {
    fluff(g, x, 120, 44, 104, W, S, rot, 22);
    g.save(); g.translate(x, 128); g.rotate(rot); g.fillStyle = P;
    g.beginPath(); g.ellipse(0, bend ? 8 : 0, 22, 74, 0, 0, Math.PI * 2); g.fill(); g.restore();
  };
  ear(186, -0.22, false); ear(326, 0.3, true);
  // head
  fluff(g, 256, 270, 148, 128, W, S, 0, 40);
  // face
  g.fillStyle = 'rgba(255,140,165,.55)'; [[168, 312], [344, 312]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 30, 19, 0, 0, Math.PI * 2); g.fill(); });
  if (cheer) { // happy closed eyes ^ ^
    g.strokeStyle = '#3a2a2a'; g.lineWidth = 9; g.lineCap = 'round';
    [[200, 272], [312, 272]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y + 10, 20, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); });
  } else {
    [[200, 272], [312, 272]].forEach(([x, y]) => {
      g.fillStyle = '#3a2a2a'; g.beginPath(); g.ellipse(x, y, 19, 24, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 6, y - 9, 7, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(x - 6, y + 9, 3, 0, Math.PI * 2); g.fill();
    });
  }
  g.fillStyle = '#ff8fa8'; g.beginPath(); g.moveTo(244, 300); g.lineTo(268, 300); g.lineTo(256, 314); g.closePath(); g.fill();
  g.strokeStyle = '#3a2a2a'; g.lineWidth = 5; g.lineCap = 'round';
  g.beginPath(); g.arc(244, 318, 12, 0.15, Math.PI - 0.3); g.stroke(); g.beginPath(); g.arc(268, 318, 12, 0.3, Math.PI - 0.15); g.stroke();
  if (cheer) { g.fillStyle = '#ff7d96'; g.beginPath(); g.ellipse(256, 334, 13, 9, 0, 0, Math.PI); g.fill(); }
  // santa hat, tilted between the ears
  g.save(); g.translate(256, 158); g.rotate(-0.18);
  g.fillStyle = '#e8414a'; g.beginPath(); g.moveTo(-92, 10); g.quadraticCurveTo(-20, -150, 70, -130); g.quadraticCurveTo(40, -80, 92, 10); g.closePath(); g.fill();
  g.fillStyle = 'rgba(0,0,0,.12)'; g.beginPath(); g.moveTo(30, -10); g.quadraticCurveTo(60, -80, 70, -130); g.quadraticCurveTo(40, -80, 92, 10); g.closePath(); g.fill();
  fluff(g, 0, 12, 104, 26, '#ffffff', '#e6e6ee', 0, 26);
  fluff(g, 76, -132, 26, 26, '#ffffff', '#e6e6ee', 0, 12);
  g.restore();
  // paws
  if (cheer) {
    fluff(g, 104, 400, 38, 46, W, S, -0.5, 14); fluff(g, 408, 400, 38, 46, W, S, 0.5, 14);
    g.fillStyle = '#ffd36b';
    [[70, 330], [446, 330], [90, 250], [430, 250]].forEach(([x, y], i) => {
      g.save(); g.translate(x, y); g.rotate(i * 0.5); g.beginPath();
      for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 7 : 17; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      g.closePath(); g.fill(); g.restore();
    });
  } else { // holding a red bauble
    g.fillStyle = '#d9a94a'; g.fillRect(244, 404, 24, 14);
    const bg2 = g.createRadialGradient(246, 436, 4, 256, 448, 40); bg2.addColorStop(0, '#ff8a8a'); bg2.addColorStop(0.5, '#e8414a'); bg2.addColorStop(1, '#a3202a');
    g.fillStyle = bg2; g.beginPath(); g.arc(256, 450, 36, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(244, 436, 9, 6, -0.6, 0, Math.PI * 2); g.fill();
    fluff(g, 214, 446, 34, 30, W, S, 0.2, 12); fluff(g, 298, 446, 34, 30, W, S, -0.2, 12);
  }
  const tx = new THREE.CanvasTexture(c); tx.anisotropy = 4; return tx;
}
function drawCane() {
  const c = document.createElement('canvas'); c.width = 160; c.height = 400; const g = c.getContext('2d');
  const path = () => { g.beginPath(); g.moveTo(110, 390); g.lineTo(110, 110); g.arc(80, 110, 30, 0, Math.PI, true); };
  g.lineCap = 'round'; g.lineWidth = 34; g.strokeStyle = '#fff'; path(); g.stroke();
  g.save(); path(); g.lineWidth = 34; g.strokeStyle = '#000'; g.globalCompositeOperation = 'source-atop';
  g.restore();
  g.lineWidth = 34; g.setLineDash([22, 22]); g.strokeStyle = '#e8414a'; path(); g.stroke(); g.setLineDash([]);
  g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.moveTo(102, 380); g.lineTo(102, 118); g.stroke();
  // blue bow
  g.fillStyle = '#8fc8f0';
  g.beginPath(); g.ellipse(78, 200, 30, 16, -0.4, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(142, 200, 30, 16, 0.4, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.moveTo(104, 206); g.lineTo(84, 258); g.lineTo(98, 254); g.lineTo(110, 212); g.lineTo(124, 254); g.lineTo(138, 258); g.lineTo(116, 206); g.fill();
  g.fillStyle = '#6aaee0'; g.beginPath(); g.arc(110, 202, 12, 0, Math.PI * 2); g.fill();
  return new THREE.CanvasTexture(c);
}
function drawPresent() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(128, 240, 100, 12, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#e8414a'; g.fillRect(40, 110, 176, 126); g.fillStyle = '#ff5c63'; g.fillRect(30, 86, 196, 36);
  g.fillStyle = '#fff3d6'; g.fillRect(116, 86, 24, 150); g.fillRect(30, 96, 196, 14);
  g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(62 + (i % 3) * 60, 150 + Math.floor(i / 3) * 50, 6, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = '#ffe9a8';
  g.beginPath(); g.ellipse(98, 70, 34, 20, -0.5, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(158, 70, 34, 20, 0.5, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#f3cf7a'; g.beginPath(); g.arc(128, 82, 13, 0, Math.PI * 2); g.fill();
  return new THREE.CanvasTexture(c);
}
const friendMat = (map) => new THREE.SpriteMaterial({ map, transparent: true, depthTest: false, depthWrite: false });
const bunnyTex = { idle: drawBunny(false), cheer: drawBunny(true) };
const bunny = new THREE.Sprite(friendMat(bunnyTex.idle));
bunny.center.set(0.5, 0.04); bunny.renderOrder = 5; scene.add(bunny);
const cane = new THREE.Sprite(friendMat(drawCane())); cane.center.set(0.5, 0.02); cane.renderOrder = 4; scene.add(cane);
const present = new THREE.Sprite(friendMat(drawPresent())); present.center.set(0.5, 0.06); present.renderOrder = 4; scene.add(present);
const friend = { hop: 0, cheer: 0, next: 0 };
function bunnyCheer() { friend.hop = 1; friend.cheer = 1.6; }
function updateFriends(dt, time, intro01, mix) {
  const show = ease(Math.min(1, Math.max(0, intro01 * 1.7 - 0.7)));
  [bunny, cane, present].forEach((s) => { s.visible = show > 0.01; });
  if (!bunny.visible) return;
  // keep the friends just inside the left/right edges on narrow screens
  const halfW = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * (camera.position.z - 2.2) * camera.aspect;
  const lx = -Math.min(4.8, halfW - 1.5), rx = Math.min(4.5, halfW - 0.7);
  if (mix > 0.5 && time > friend.next) { friend.next = time + 2.2; bunnyCheer(); } // happy hops in galaxy mode
  friend.hop = Math.max(0, friend.hop - dt * 1.7);
  friend.cheer = Math.max(0, friend.cheer - dt);
  const hopY = Math.sin(friend.hop * Math.PI) * 1.1;
  const squash = 1 + Math.sin(time * 3) * 0.025;
  bunny.material.map = friend.cheer > 0 ? bunnyTex.cheer : bunnyTex.idle;
  bunny.position.set(lx, BASE + 0.15 + hopY, 2.2);
  bunny.scale.set(2.9 * show / squash, 3.625 * show * squash, 1);
  bunny.material.rotation = Math.sin(time * 1.6) * 0.05;
  cane.position.set(rx, BASE + 0.05, 1.6); cane.scale.set(0.8 * show, 2.0 * show, 1);
  cane.material.rotation = -0.12 + Math.sin(time * 1.2) * 0.03;
  present.position.set(rx - 1.1, BASE + 0.05, 2.0); present.scale.set(1.3 * show, 1.3 * show, 1);
}

/* opening gift box */
scene.add(new THREE.AmbientLight(0xffffff, 0.55));
const sun = new THREE.DirectionalLight(0xfff1d0, 0.95); sun.position.set(3, 5, 7); scene.add(sun);
const wrapTex = (lid) => {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  const l = g.createLinearGradient(0, 0, 256, 256); l.addColorStop(0, '#e0213c'); l.addColorStop(1, '#9e0b22');
  g.fillStyle = l; g.fillRect(0, 0, 256, 256);
  g.fillStyle = 'rgba(255,255,255,.08)';
  for (let i = 0; i < 40; i++) { g.beginPath(); g.arc((i * 53) % 256, (i * 97) % 256, 4, 0, 7); g.fill(); }
  g.fillStyle = '#f3cf7a'; g.fillRect(110, 0, 36, 256);
  if (lid) g.fillRect(0, 110, 256, 36);
  g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(114, 0, 6, 256);
  return new THREE.CanvasTexture(c);
};
const gift = new THREE.Group(); gift.position.set(0, -1.4, 0); scene.add(gift);
const giftMat = (lid) => new THREE.MeshLambertMaterial({ map: wrapTex(lid), transparent: true });
const giftBody = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.2, 2.6), giftMat(false));
const giftLid = new THREE.Group();
const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(2.86, 0.55, 2.86), giftMat(true));
const bowTex = (() => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 160;
  const g = c.getContext('2d'); g.fillStyle = '#f3cf7a'; g.strokeStyle = '#b8862e'; g.lineWidth = 6;
  [[-1], [1]].forEach(([d]) => { g.beginPath(); g.ellipse(128 + d * 52, 70, 52, 34, d * 0.35, 0, 7); g.fill(); g.stroke(); });
  g.beginPath(); g.arc(128, 78, 22, 0, 7); g.fill(); g.stroke();
  return new THREE.CanvasTexture(c);
})();
const bow = new THREE.Sprite(new THREE.SpriteMaterial({ map: bowTex, transparent: true }));
bow.scale.set(1.9, 1.2, 1); bow.position.y = 0.75;
giftLid.add(lidMesh, bow); giftLid.position.y = 1.37;
const giftGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffd36b, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending }));
giftGlow.scale.setScalar(8); giftGlow.position.z = -1.6;
gift.add(giftGlow, giftBody, giftLid);
const intro = { opened: false, t: 0 };
function openGift() {
  if (intro.opened) return;
  intro.opened = true;
  $('#toggle').disabled = false;
}
$('#toggle').disabled = true;

const hex = (h) => new THREE.Color(h);
function nextTheme() {
  const keys = Object.keys(THEMES), k = keys[(keys.indexOf(theme) + 1) % keys.length];
  applyTheme(k);
  if (location.hash) history.replaceState(null, '', '#' + k);
  toast(T[lang].colors[k]);
  bunnyCheer();
}
function applyTheme(key) {
  theme = key; store.set('xtree.theme', key);
  const th = THEMES[key], A = hex(th.a), B = hex(th.b), G = hex(th.garland), gold = hex('#ffcf5a'), c = new THREE.Color();
  const orn = [hex('#ff3b3b'), hex('#ffd23f'), hex('#ffffff'), hex(th.b), hex('#4fc3ff')];
  for (let i = 0; i < N; i++) {
    const k = kind[i];
    if (k === 0) c.copy(A).lerp(B, tone[i * 2]).multiplyScalar(0.9 + tone[i * 2 + 1] * 0.5);
    else if (k === 1) c.copy(th.neon ? A : gold).lerp(hex('#ffffff'), tone[i * 2] * 0.4);
    else if (k === 2) c.copy(G);
    else c.copy(orn[Math.floor(tone[i * 2] * orn.length)]);
    col.set([c.r, c.g, c.b], i * 3);
  }
  geo.attributes.color.needsUpdate = true;
  uni.uGlow.value = th.neon ? 1.3 : 1;
  document.querySelectorAll('#swatches button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === key)));
}

/* ---------- photo cards ---------- */
/* default cards: warm wishes */
const WISHES = {
  zh: ['你今年真的很棒啊', '辛苦啦，这一年你超努力', '新的一年，好运都给你', '你值得所有的好事', '慢慢来，一切都来得及',
    '愿你被世界温柔以待', '加油，明年会更好', '今年的你，已经很勇敢了', '记得好好吃饭，好好睡觉', '你的努力，都会被看见',
    '笑一笑，好事正在路上', '你是别人的小确幸', '许的愿望都会实现', '别忘了，你超级可爱', '做自己就很好',
    '明年也要闪闪发光', '谢谢你一直这么好', '今年的礼物：更爱自己一点', '所有的坚持都值得', '平安喜乐，万事胜意'],
  en: ['You did so well this year', 'You worked hard. Rest a little', 'All the luck is yours next year', 'You deserve every good thing', 'Take it slow, there is time',
    'May the world be gentle with you', 'Keep going, next year is brighter', 'You were brave this year', 'Eat well, sleep well', 'Your effort shows',
    'Smile, good news is on its way', 'You make someone\'s day', 'Your wishes will come true', 'Never forget how lovely you are', 'Being you is enough',
    'Shine again next year', 'Thank you for being you', 'This year\'s gift: love yourself more', 'Every step was worth it', 'Peace, joy and all the best'],
};
const CARD_BG = [['#fff4e0', '#ffd9a8', '#a3261f'], ['#c8102e', '#7d0a1d', '#fff1c4'], ['#0f5a3a', '#073824', '#f3cf7a'], ['#fde2ec', '#f7b6cd', '#9c1f4f'],
  ['#0d1a3a', '#24407a', '#fff1c4'], ['#f6efe0', '#e7d6b5', '#0f5a3a'], ['#3b1c5a', '#1f0f36', '#ffd6f6'], ['#e9f4ff', '#bcd9f5', '#1d3f7a']];
function wrapText(g, text, maxW) {
  const lines = [];
  text.split(/(?<=[，：,:.])\s*/).forEach((seg) => {
    if (/[\u4e00-\u9fff]/.test(seg)) { // balance Chinese lines
      const ch = [...seg], n = Math.ceil(g.measureText(seg).width / maxW), per = Math.ceil(ch.length / n);
      for (let k = 0; k < ch.length; k += per) lines.push(ch.slice(k, k + per).join(''));
      return;
    }
    let line = '';
    const units = seg.split(/(?<=\s)/);
    units.forEach((u) => {
      if (line && g.measureText(line + u).width > maxW) { lines.push(line.trim()); line = u.trimStart(); } else line += u;
    });
    if (line.trim()) lines.push(line.trim());
  });
  return lines;
}
const drawWish = (i) => (g, w) => {
  const [c1, c2, ink] = CARD_BG[i % CARD_BG.length];
  sky(g, w, c1, c2);
  g.fillStyle = ink; g.globalAlpha = 0.18;
  for (let k = 0; k < 14; k++) { const x = ((k * 71 + i * 37) % 100) / 100 * w, y = ((k * 43 + i * 19) % 100) / 100 * w; star5(g, x, y, w * (0.012 + (k % 3) * 0.008)); }
  g.globalAlpha = 1;
  const text = WISHES[lang][i % WISHES[lang].length];
  let fs = lang === 'zh' ? w * 0.13 : w * 0.11, lines;
  for (;;) {
    g.font = lang === 'zh' ? `600 ${fs}px "Kaiti SC","STKaiti","KaiTi","Songti SC","SimSun",serif` : `600 ${fs}px Georgia,"Times New Roman",serif`;
    lines = wrapText(g, text, w * 0.8);
    if (lines.length * fs * 1.3 <= w * 0.72 || fs < w * 0.07) break;
    fs *= 0.9;
  }
  g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle';
  const top = w / 2 - (lines.length - 1) * fs * 0.65;
  lines.forEach((ln, k) => g.fillText(ln, w / 2, top + k * fs * 1.3));
};
function sky(g, w, a, b) { const l = g.createLinearGradient(0, 0, 0, w); l.addColorStop(0, a); l.addColorStop(1, b); g.fillStyle = l; g.fillRect(0, 0, w, w); }
function star5(g, x, y, r) {
  g.beginPath();
  for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  g.closePath(); g.fill();
}
function cardTexture(draw) {
  const c = document.createElement('canvas'); c.width = 640; c.height = 768;
  const g = c.getContext('2d'); g.scale(2, 2);
  g.fillStyle = '#f7f2e6'; g.fillRect(0, 0, 320, 384);
  g.save(); g.beginPath(); g.rect(18, 18, 284, 284); g.clip(); g.translate(18, 18); draw(g, 284); g.restore();
  g.strokeStyle = 'rgba(0,0,0,.08)'; g.lineWidth = 2; g.strokeRect(1, 1, 318, 382);
  const tx = new THREE.CanvasTexture(c); tx.anisotropy = 4; return tx;
}
const drawImage = (img) => (g, w) => { // cover-fit
  const s = Math.max(w / img.width, w / img.height), iw = img.width * s, ih = img.height * s;
  g.drawImage(img, (w - iw) / 2, (w - ih) / 2, iw, ih);
};

const CN = 20, cards = [], cardGeo = new THREE.PlaneGeometry(1.2, 1.44);
for (let i = 0; i < CN; i++) {
  const m = new THREE.Mesh(cardGeo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  m.renderOrder = 1;
  const y = BASE + 1.0 + (i / (CN - 1)) * (H - 3.2), a = i * 2.39996;
  const R = coneR(y) * 0.95;
  const treeP = new THREE.Vector3(Math.cos(a) * R, y, Math.sin(a) * R);
  galaxyPoint(tmpA, i + 1);
  const gp = new THREE.Vector3(tmpA[0], tmpA[1] * 0.6, tmpA[2]).multiplyScalar(0.62).applyMatrix4(tilt);
  gp.y += 0.7;
  cards.push({ m, treeP, galP: gp, roll: (Math.random() - 0.5) * 0.35, g: 0, local: new THREE.Vector3(), world: new THREE.Vector3() });
  scene.add(m);
}
let userImgs = [];
function setCardImages() {
  cards.forEach((c, i) => {
    const draw = i < userImgs.length ? drawImage(userImgs[i]) : drawWish(i - userImgs.length);
    if (c.m.material.map) c.m.material.map.dispose();
    c.m.material.map = cardTexture(draw); c.m.material.needsUpdate = true;
  });
}
const loadImg = (src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });
async function restorePhotos() {
  let list = [];
  try { list = JSON.parse(store.get('xtree.photos') || '[]'); } catch (e) {}
  userImgs = (await Promise.all(list.map((s) => loadImg(s).catch(() => null)))).filter(Boolean);
  setCardImages();
}

/* ---------- state ---------- */
let target = 0, mix = 0, grabbed = null, spin = 0, spinVel = 0.12, dragging = false;
const front = new THREE.Vector3();
function setScatter(on) {
  if (!intro.opened) { if (on) openGift(); return; }
  if (on && target < 0.5) bunnyCheer();
  target = on ? 1 : 0;
  $('#toggle').textContent = t(on ? 'gather' : 'scatter');
}
function grab(card) {
  if (grabbed === card) return;
  grabbed = card;
  bunnyCheer();
  cards.forEach((c) => {
    const on = c === card;
    c.m.renderOrder = on ? 10 : 1; c.m.material.depthTest = !on; c.m.material.transparent = on; c.m.material.needsUpdate = true;
  });
}
function release() { grabbed = null; }
function nearestCard(nx, ny, maxD) {
  let best = null, bd = maxD;
  cards.forEach((c) => {
    tmpV.copy(c.world).project(camera);
    if (tmpV.z > 1) return;
    const d = Math.hypot(tmpV.x - nx, (tmpV.y - ny) * 0.8);
    if (d < bd) { bd = d; best = c; }
  });
  return best;
}

/* ---------- layout ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  const z = camera.aspect < 0.85 ? 19 * Math.min(1.6, 0.7 / camera.aspect) : 19;
  camera.position.set(0, 0.6, z); camera.lookAt(0, 0, 0);
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(stage);
resize();


/* ---------- hanging ornaments in the top corners (screen and video) ---------- */
const HANG = [
  { x: 0.045, len: 54, kind: 'heart', c: '#ff8fb1' }, { x: 0.115, len: 92, kind: 'ball', c: '#e8414a' },
  { x: 0.885, len: 88, kind: 'ball', c: '#2f9e6b' }, { x: 0.955, len: 50, kind: 'star', c: '#f3cf7a' },
];
function drawHang(g, ox, oy, w, k, time, leftOnly) {
  HANG.forEach((o, i) => {
    if (leftOnly && o.x > 0.5) return;
    const a = Math.sin(time * 1.3 + i * 1.7) * 0.12, L = o.len * k, r = 13 * k;
    const px = ox + o.x * w;
    g.save(); g.translate(px, oy); g.rotate(a);
    g.strokeStyle = 'rgba(243,207,122,.7)'; g.lineWidth = 1.2 * k; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, L); g.stroke();
    g.translate(0, L + r);
    if (o.kind === 'ball') {
      g.fillStyle = '#d9a94a'; g.fillRect(-4 * k, -r - 4 * k, 8 * k, 6 * k);
      const gr = g.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r); gr.addColorStop(0, '#fff'); gr.addColorStop(0.25, o.c); gr.addColorStop(1, 'rgba(0,0,0,.35)');
      g.fillStyle = o.c; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.fillStyle = gr; g.globalAlpha = 0.6; g.fill(); g.globalAlpha = 1;
      g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2 * k; g.beginPath(); g.arc(0, 0, r * 0.62, 3.6, 4.4); g.stroke();
    } else if (o.kind === 'heart') {
      g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, r * 1.15, 0, 7); g.fill();
      g.fillStyle = o.c; g.beginPath(); g.moveTo(0, r * 0.55);
      g.bezierCurveTo(-r * 1.1, -r * 0.1, -r * 0.5, -r * 0.95, 0, -r * 0.35); g.bezierCurveTo(r * 0.5, -r * 0.95, r * 1.1, -r * 0.1, 0, r * 0.55); g.fill();
    } else {
      g.fillStyle = o.c; g.shadowColor = '#ffcf5a'; g.shadowBlur = 10 * k; g.beginPath();
      for (let j = 0; j < 10; j++) { const b = -Math.PI / 2 + j * Math.PI / 5, rr = j % 2 ? r * 0.5 : r * 1.15; g.lineTo(Math.cos(b) * rr, Math.sin(b) * rr); }
      g.closePath(); g.fill(); g.shadowBlur = 0;
    }
    g.restore();
  });
}
const deco = document.createElement('canvas'); deco.id = 'deco'; document.body.appendChild(deco);
const dctx = deco.getContext('2d');
function drawDeco(time) {
  const w = innerWidth, h = 170, pr = Math.min(2, devicePixelRatio || 1);
  if (deco.width !== Math.round(w * pr)) { deco.width = Math.round(w * pr); deco.height = Math.round(h * pr); }
  dctx.setTransform(pr, 0, 0, pr, 0, 0); dctx.clearRect(0, 0, w, h);
  if (uni.uIntro.value > 0.05) { dctx.globalAlpha = Math.min(1, uni.uIntro.value * 1.5); drawHang(dctx, 0, 0, w, w < 600 ? 0.6 : 1, time, w >= 600); /* wide screens: toolbar sits top right */ dctx.globalAlpha = 1; }
}
/* ---------- render loop ---------- */
const clock = new THREE.Clock();
const ease = (x) => x * x * (3 - 2 * x);
function frame() {
  const dt = Math.min(clock.getDelta(), 0.05), time = clock.elapsedTime;
  uni.uTime.value = time;
  mix += Math.sign(target - mix) * Math.min(Math.abs(target - mix), dt / 1.5);
  uni.uMix.value = mix;
  if (!dragging) spin += spinVel * dt * (1 - mix * 0.6);
  group.rotation.y = spin;
  if (intro.opened) intro.t += dt;
  const it = intro.t, intro01 = Math.min(1, Math.max(0, (it - 0.3) / 2.2));
  uni.uIntro.value = intro01;
  if (gift.visible) {
    gift.rotation.y = time * 0.5 * (1 - Math.min(1, it));
    gift.position.y = -1.4 + Math.sin(time * 1.6) * 0.08;
    const lo = ease(Math.min(1, it / 0.8));
    giftLid.position.y = 1.37 + lo * 3.4; giftLid.rotation.set(-lo * 1.1, 0, lo * 0.5);
    const fade = 1 - Math.min(1, Math.max(0, (it - 0.5) / 0.7));
    lidMesh.material.opacity = bow.material.opacity = Math.min(1, fade * 1.6);
    giftBody.material.opacity = fade; giftGlow.material.opacity = 0.4 * fade;
    giftBody.scale.setScalar(1 - (1 - fade) * 0.4);
    if (it > 1.4) gift.visible = false;
  }
  const em = ease(Math.min(1, mix));
  star.position.set(0, (BASE + H + 0.35) * (1 - em), 0);
  star.scale.setScalar((1.7 + em * 1.6 + Math.sin(time * 2) * 0.08) * ease(Math.min(1, Math.max(0, intro01 * 1.6 - 0.6))));
  group.updateMatrixWorld();
  front.set(0, 0.1, camera.position.z - 7.5);
  cards.forEach((c, i) => {
    c.g += ((c === grabbed ? 1 : 0) - c.g) * Math.min(1, dt * 6);
    const ce = ease(Math.min(1, Math.max(0, mix * 1.3 - (i / CN) * 0.3)));
    c.local.lerpVectors(c.treeP, c.galP, ce);
    c.local.y += Math.sin(time * 0.8 + i) * 0.06 * ce;
    c.world.copy(c.local).applyMatrix4(group.matrixWorld);
    c.m.position.lerpVectors(c.world, front, c.g);
    c.m.quaternion.copy(camera.quaternion);
    c.m.rotateZ(c.roll * (1 - c.g));
    const s = ((0.5 + ce * 0.45) * (1 - c.g) + 2.45 * c.g) * ease(Math.min(1, Math.max(0, intro01 * 1.8 - 0.8 + (i / CN) * 0.2)));
    c.m.scale.setScalar(s);
  });
  updateFriends(dt, time, intro01, mix);
  drawDeco(time);
  if (hand.active) trackHands();
  renderer.render(scene, camera);
  if (rec.mr) drawComposite();
  requestAnimationFrame(frame);
}

/* ---------- mouse, touch, keyboard ---------- */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
let down = null, lastTap = 0;
stage.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, spin, moved: false }; stage.setPointerCapture(e.pointerId); });
stage.addEventListener('pointermove', (e) => {
  if (!down) return;
  const dx = e.clientX - down.x;
  if (Math.abs(dx) > 6) { down.moved = true; dragging = true; spin = down.spin + dx * 0.008; }
});
stage.addEventListener('pointerup', (e) => {
  if (!down) return;
  const moved = down.moved; down = null; dragging = false;
  if (moved) return;
  if (!intro.opened) { openGift(); return; }
  if (grabbed) { release(); return; }
  ndc.set((e.clientX / stage.clientWidth) * 2 - 1, -(e.clientY / stage.clientHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hit = ray.intersectObjects(cards.map((c) => c.m))[0];
  const card = hit ? cards.find((c) => c.m === hit.object) : nearestCard(ndc.x, ndc.y, 0.08);
  if (card) { grab(card); return; }
  const now = performance.now();
  if (now - lastTap < 350) { setScatter(target < 0.5); lastTap = 0; } else lastTap = now;
});
window.addEventListener('keydown', (e) => {
  if (e.target.closest && e.target.closest('input')) return;
  if (e.code === 'Space') { e.preventDefault(); setScatter(target < 0.5); }
  if (e.key === 'Escape') { release(); closeSheets(); }
});

/* ---------- hand tracking ---------- */
const hand = { active: false, landmarker: null, stream: null, lastT: -1, open: 0, fist: 0, peace: 0, peaceUsed: false, pinchOn: false, pinchIn: 0, pinchOut: 0 };
const video = $('#video'), overlay = $('#overlay'), octx = overlay.getContext('2d'), cursor = $('#cursor');
const status = (s) => { $('#status').textContent = s; };
const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

async function startHands() {
  if (hand.active) return stopHands();
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { toast(t('camBlocked')); return; }
  status(t('starting'));
  try {
    hand.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false });
  } catch (e) {
    status('');
    toast(e && (e.name === 'NotAllowedError' || e.name === 'SecurityError') && window.self !== window.top ? t('camBlocked') : t('camFail'));
    return;
  }
  video.srcObject = hand.stream; await video.play().catch(() => {});
  $('#preview').hidden = false;
  if (!hand.landmarker) {
    status(t('loading'));
    try {
      const base = new URL('vendor/', location.href).href;
      const vision = await import(base + 'mediapipe/vision_bundle.mjs');
      const files = await vision.FilesetResolver.forVisionTasks(base + 'mediapipe/wasm');
      const opts = (delegate) => ({ baseOptions: { modelAssetPath: base + 'hand_landmarker.task', delegate }, runningMode: 'VIDEO', numHands: 2, minHandDetectionConfidence: 0.6, minTrackingConfidence: 0.5 });
      hand.landmarker = await vision.HandLandmarker.createFromOptions(files, opts('GPU')).catch(() => vision.HandLandmarker.createFromOptions(files, opts('CPU')));
      face.vision = vision; face.files = files; face.base = base;
    } catch (e) {
      console.error(e); status(''); toast(t('modelFail')); stopHands(); return;
    }
  }
  hand.active = true;
  loadFace();
  $('#cam').classList.add('on'); $('#cam').textContent = t('camOn');
  status(t('tracking'));
}
function stopHands() {
  hand.active = false;
  if (hand.stream) hand.stream.getTracks().forEach((tr) => tr.stop());
  hand.stream = null; video.srcObject = null;
  $('#preview').hidden = true; cursor.hidden = true; hand.lastLm = []; face.lm = null; XBeauty.ready = false;
  $('#cam').classList.remove('on'); $('#cam').textContent = t('cam');
  status('');
}
function classify(lm) {
  const s = D(lm[0], lm[9]) || 1e-3;
  const up = [[8, 6], [12, 10], [16, 14], [20, 18]].map(([tip, pip]) => D(lm[0], lm[tip]) > D(lm[0], lm[pip]) * 1.12);
  const ext = up.filter(Boolean).length;
  const pinch = D(lm[4], lm[8]) / s;
  // peace sign: index + middle up and spread apart, ring + pinky folded
  const peace = up[0] && up[1] && !up[2] && !up[3] && D(lm[8], lm[12]) / s > 0.3;
  return { ext, pinch, peace, x: (lm[4].x + lm[8].x) / 2, y: (lm[4].y + lm[8].y) / 2 };
}
const toNdc = (x, y) => [Math.max(-1, Math.min(1, -(x - 0.5) * 2.4)), Math.max(-1, Math.min(1, -(y - 0.5) * 2.4))];
function trackHands() {
  if (video.readyState < 2 || video.currentTime === hand.lastT) return;
  hand.lastT = video.currentTime;
  const res = hand.landmarker.detectForVideo(video, performance.now());
  const hands = res.landmarks || [];
  hand.lastLm = hands;
  if (beautyOn()) beautyFrame();
  drawPreview(hands);
  status(`${t('tracking')} · ${t('hands')(hands.length)}`);
  const info = hands.map(classify);
  let anyOpen = false, anyFist = false, anyPeace = false, pinchHand = null;
  info.forEach((h) => {
    if (h.pinch < (hand.pinchOn ? 0.5 : 0.32)) { if (!pinchHand || h.pinch < pinchHand.pinch) pinchHand = h; }
    else if (h.peace && h.pinch > 0.5) anyPeace = true;
    else if (h.ext >= 4 && h.pinch > 0.55) anyOpen = true;
    else if (h.ext === 0) anyFist = true;
  });
  hand.open = anyOpen ? hand.open + 1 : 0;
  hand.fist = anyFist ? hand.fist + 1 : 0;
  if (hand.open === 5) setScatter(true);
  if (hand.fist === 6) { release(); setScatter(false); }
  // peace sign: next tree colour, once per gesture
  hand.peace = anyPeace ? hand.peace + 1 : 0;
  if (hand.peace >= 6 && !hand.peaceUsed) { hand.peaceUsed = true; nextTheme(); }
  if (!anyPeace && hand.peace === 0) hand.peaceUsed = false;
  // cursor follows the pinching hand, or the first hand
  const lead = pinchHand || info[0];
  if (lead) {
    const [nx, ny] = toNdc(lead.x, lead.y);
    cursor.hidden = false;
    cursor.style.left = ((nx + 1) / 2 * stage.clientWidth) + 'px';
    cursor.style.top = ((1 - ny) / 2 * stage.clientHeight) + 'px';
  } else cursor.hidden = true;
  if (pinchHand) { hand.pinchIn++; hand.pinchOut = 0; } else { hand.pinchOut++; hand.pinchIn = 0; }
  if (!hand.pinchOn && hand.pinchIn >= 2) {
    hand.pinchOn = true;
    const [nx, ny] = toNdc(pinchHand.x, pinchHand.y);
    const c = nearestCard(nx, ny, 0.55);
    if (c && uni.uIntro.value >= 1) grab(c);
  }
  if (hand.pinchOn && hand.pinchOut >= 3) { hand.pinchOn = false; release(); }
  cursor.classList.toggle('pinch', hand.pinchOn);
}
const BONES = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17]];
function drawPreview(hands) {
  const w = overlay.width = overlay.clientWidth * PR, h = overlay.height = overlay.clientHeight * PR;
  octx.clearRect(0, 0, w, h);
  octx.strokeStyle = '#f3cf7a'; octx.fillStyle = '#fff'; octx.lineWidth = 1.5 * PR;
  hands.forEach((lm) => {
    BONES.forEach(([a, b]) => { octx.beginPath(); octx.moveTo(lm[a].x * w, lm[a].y * h); octx.lineTo(lm[b].x * w, lm[b].y * h); octx.stroke(); });
    lm.forEach((p) => { octx.beginPath(); octx.arc(p.x * w, p.y * h, 1.8 * PR, 0, 7); octx.fill(); });
  });
}

/* ---------- recording ---------- */
const rec = { mr: null, chunks: [], cv: document.createElement('canvas'), t0: 0, url: '', file: null, tick: 0 };
const rctx = rec.cv.getContext('2d');
const recType = (audio) => (audio
  ? ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4;codecs=avc1.42E01E,opus', 'video/mp4;codecs=avc1,opus', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']
  : ['video/mp4;codecs=avc1.42E01E', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'])
  .find((x) => window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(x)) || '';
const recMode = () => (document.querySelector('input[name=recMode]:checked') || {}).value || 'split';
const projY = new THREE.Vector3();
function bgFill(g, x, y, w, h) {
  const bg = g.createRadialGradient(x + w / 2, y + h * 0.4, 0, x + w / 2, y + h * 0.4, Math.max(w, h) * 0.75);
  bg.addColorStop(0, '#0b1022'); bg.addColorStop(0.6, '#04050c'); bg.addColorStop(1, '#020208');
  g.fillStyle = bg; g.fillRect(x, y, w, h);
}
function drawTitle(g, cx, top, fs) {
  g.font = `${fs}px "Great Vibes", "Snell Roundhand", cursive`; g.textAlign = 'center'; g.textBaseline = 'top';
  const tg = g.createLinearGradient(0, top + fs * 0.2, 0, top + fs * 1.3);
  tg.addColorStop(0.1, '#fff3cc'); tg.addColorStop(0.5, '#f3cf7a'); tg.addColorStop(0.95, '#b8862e');
  g.shadowColor = 'rgba(243,207,122,.5)'; g.shadowBlur = fs * 0.25; g.fillStyle = tg;
  g.fillText('Merry Christmas', cx, top + fs * 0.3); g.shadowBlur = 0;
}
// tree panel: crop the 3D canvas around the tree so it fills the panel at any screen shape
function drawTreePanel(g, x, y, w, h) {
  const src = renderer.domElement;
  bgFill(g, x, y, w, h);
  const py = (wy) => { projY.set(0, wy, 0).project(camera); return (1 - projY.y) / 2 * src.height; };
  const top = py(BASE + H + 1.0), bot = py(BASE - 1.6);
  const s = (h * 0.8) / Math.max(1, bot - top);
  const dw = src.width * s, dh = src.height * s;
  const dx = x + w / 2 - dw / 2, dy = y + h * 0.56 - ((top + bot) / 2) * s;
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.drawImage(src, dx, dy, dw, dh);
  drawHang(g, x, y, w, w / 520, performance.now() / 1000);
  drawTitle(g, x + w / 2, y, Math.min(w * 0.12, h * 0.1));
  g.restore();
}
// selfie panel: mirrored front camera, cropped to fill, with the hand skeleton on top
/* ---------- beauty filter (selfie only; hand tracking keeps the raw camera) ----------
   GPU path (beauty.js): edge-preserving skin smoothing, whitening, face slimming from face landmarks.
   Fallback when WebGL is missing: a soft overlay drawn with 2D canvas. */
const beautyOn = () => $('#beauty').checked;
const face = { landmarker: null, loading: false, lm: null, n: 0 };
$('#preview').insertBefore(XBeauty.canvas, $('#overlay'));
async function loadFace() {
  if (face.landmarker || face.loading || !face.vision || !beautyOn() || !XBeauty.ok) return;
  face.loading = true;
  const opts = (delegate) => ({ baseOptions: { modelAssetPath: face.base + 'face_landmarker.task', delegate }, runningMode: 'VIDEO', numFaces: 1, minFaceDetectionConfidence: 0.5, minTrackingConfidence: 0.5 });
  try {
    face.landmarker = await face.vision.FaceLandmarker.createFromOptions(face.files, opts('GPU')).catch(() => face.vision.FaceLandmarker.createFromOptions(face.files, opts('CPU')));
  } catch (e) { console.warn('face model', e); }
  face.loading = false;
}
// called once per new camera frame while beauty is on
function beautyFrame() {
  if (!XBeauty.ok) return;
  if (face.landmarker && (face.n++ % 2 === 0)) {
    try {
      const r = face.landmarker.detectForVideo(video, performance.now() + 0.5);
      const lm = r.faceLandmarks && r.faceLandmarks[0];
      if (!lm) face.lm = null;
      else if (!face.lm || face.lm.length !== lm.length) face.lm = lm.map((p) => ({ x: p.x, y: p.y }));
      else lm.forEach((p, i) => { const q = face.lm[i]; q.x += (p.x - q.x) * 0.6; q.y += (p.y - q.y) * 0.6; });
    } catch (e) { face.landmarker = null; face.lm = null; }
  }
  XBeauty.render(video, face.lm);
}
const bcv = document.createElement('canvas'), bctx = bcv.getContext('2d');
function beautify(g, sx, sy, sw, sh, w, h) {
  bcv.width = Math.max(32, Math.round(w / 5)); bcv.height = Math.max(32, Math.round(h / 5));
  bctx.imageSmoothingEnabled = true;
  bctx.drawImage(video, sx, sy, sw, sh, 0, 0, bcv.width, bcv.height);
  g.save();
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.globalAlpha = 0.42; g.drawImage(bcv, 0, 0, w, h);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'soft-light'; g.fillStyle = 'rgba(255,186,150,0.38)'; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'screen'; g.fillStyle = 'rgba(255,236,228,0.12)'; g.fillRect(0, 0, w, h);
  g.restore();
}
const beautyGL = () => beautyOn() && XBeauty.ok && XBeauty.ready && hand.active;
function syncBeauty() {
  $('#preview').classList.toggle('beauty', beautyOn() && !XBeauty.ok);
  $('#preview').classList.toggle('beauty-gl', beautyOn() && XBeauty.ok);
  if (beautyOn()) loadFace();
}
function drawSelfiePanel(g, x, y, w, h) {
  g.fillStyle = '#05060d'; g.fillRect(x, y, w, h);
  const vw = video.videoWidth, vh = video.videoHeight;
  if (!vw || !vh) return;
  const s = Math.max(w / vw, h / vh), sw = w / s, sh = h / s, sx = (vw - sw) / 2, sy = (vh - sh) / 2;
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.translate(x + w, y); g.scale(-1, 1);
  if (beautyGL()) g.drawImage(XBeauty.canvas, sx, sy, sw, sh, 0, 0, w, h);
  else { g.drawImage(video, sx, sy, sw, sh, 0, 0, w, h); if (beautyOn()) beautify(g, sx, sy, sw, sh, w, h); }
  const P = (p) => [(p.x * vw - sx) * s, (p.y * vh - sy) * s];
  g.strokeStyle = '#f3cf7a'; g.fillStyle = '#fff'; g.lineWidth = Math.max(2, w / 260);
  (hand.lastLm || []).forEach((lm) => {
    BONES.forEach(([a, b]) => { const [x1, y1] = P(lm[a]), [x2, y2] = P(lm[b]); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); });
    lm.forEach((p) => { const [px, py2] = P(p); g.beginPath(); g.arc(px, py2, g.lineWidth * 1.4, 0, 7); g.fill(); });
  });
  g.restore();
}
function drawComposite() {
  const w = rec.cv.width, h = rec.cv.height, g = rctx;
  if (rec.mode !== 'split' || !hand.active) { drawTreePanel(g, 0, 0, w, h); return; }
  g.fillStyle = '#f3cf7a';
  if (h > w) { // portrait: selfie on top, tree below
    const sh = Math.round(h * 0.42);
    drawSelfiePanel(g, 0, 0, w, sh); drawTreePanel(g, 0, sh, w, h - sh);
    g.fillStyle = 'rgba(243,207,122,.85)'; g.fillRect(0, sh - 1, w, 3);
  } else { // landscape: selfie left, tree right
    const sw = Math.round(w * 0.45);
    drawSelfiePanel(g, 0, 0, sw, h); drawTreePanel(g, sw, 0, w - sw, h);
    g.fillStyle = 'rgba(243,207,122,.85)'; g.fillRect(sw - 1, 0, 3, h);
  }
}
async function startRec() {
  closeSheets();
  if (!window.MediaRecorder || !rec.cv.captureStream) { toast(t('recNo')); return; }
  rec.mode = recMode();
  if (rec.mode === 'split' && !hand.active) { toast(t('recCamWait')); await startHands(); }
  const src = renderer.domElement;
  if (rec.mode === 'split' && hand.active) {
    const portrait = stage.clientHeight > stage.clientWidth;
    rec.cv.width = portrait ? 720 : 1280; rec.cv.height = portrait ? 1280 : 720;
  } else {
    const k = Math.min(1, 1280 / Math.max(src.width, src.height));
    rec.cv.width = Math.round(src.width * k / 2) * 2; rec.cv.height = Math.round(src.height * k / 2) * 2;
  }
  drawComposite();
  const stream = rec.cv.captureStream(30);
  const audio = window.XMusic && XMusic.track();
  if (audio) stream.addTrack(audio);
  const type = recType(!!audio);
  try { rec.mr = new MediaRecorder(stream, Object.assign({ videoBitsPerSecond: 6e6 }, type ? { mimeType: type } : {})); }
  catch (e) { rec.mr = null; toast(t('recNo')); return; }
  rec.chunks = [];
  rec.mr.ondataavailable = (e) => { if (e.data && e.data.size) rec.chunks.push(e.data); };
  rec.mr.onstop = finishRec;
  rec.mr.start(500); rec.t0 = performance.now();
  $('#recBtn').classList.add('rec');
  rec.tick = setInterval(() => {
    const sec = Math.floor((performance.now() - rec.t0) / 1000);
    $('#recBtn').textContent = `${t('recStop')} 0:${String(sec).padStart(2, '0')}`;
    if (sec >= 60) stopRec();
  }, 250);
}
function stopRec() {
  if (!rec.mr) return;
  clearInterval(rec.tick);
  const mr = rec.mr; rec.mr = null;
  if (mr.state !== 'inactive') mr.stop();
  $('#recBtn').classList.remove('rec'); $('#recBtn').textContent = t('rec');
}
function finishRec() {
  const type = (rec.chunks[0] && rec.chunks[0].type) || recType() || 'video/webm';
  const blob = new Blob(rec.chunks, { type });
  const mp4 = /mp4/.test(type), d = new Date();
  const name = `merry-christmas-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}.${mp4 ? 'mp4' : 'webm'}`;
  if (rec.url) URL.revokeObjectURL(rec.url);
  rec.url = URL.createObjectURL(blob);
  rec.file = new File([blob], name, { type: blob.type });
  $('#recVideo').src = rec.url;
  $('#recSave').href = rec.url; $('#recSave').download = name;
  // phones: the share sheet is the only way into the photo album ("Save Video")
  const album = !!(navigator.canShare && navigator.canShare({ files: [rec.file] }));
  $('#recShare').hidden = !album;
  $('#recSave').textContent = t(album ? 'recFile' : 'recSave');
  $('#recSave').classList.toggle('quiet', album);
  $('#recNote').textContent = (album ? t('recAlbumHint') + ' ' : '') + (mp4 ? t('recMp4') : t('recWebm')) + (window.self !== window.top ? ' ' + t('recFrame') : '');
  $('#recSetup').hidden = true; $('#recResult').hidden = false;
  closeSheets('#recSheet'); $('#recSheet').hidden = false;
}
function saveToAlbum() {
  if (rec.file) navigator.share({ files: [rec.file] }).catch(() => {});
}
$('#recBtn').addEventListener('click', (e) => {
  if (rec.mr) { e.stopImmediatePropagation(); stopRec(); return; }
  $('#recSetup').hidden = false; $('#recResult').hidden = true;
}, true);
$('#recGo').addEventListener('click', startRec);
$('#beauty').checked = store.get('xtree.beauty') !== 'off';
$('#beauty').addEventListener('change', () => { store.set('xtree.beauty', beautyOn() ? 'on' : 'off'); syncBeauty(); });
syncBeauty();
$('#recShare').addEventListener('click', saveToAlbum);
// not every take is a keeper: throw it away, or throw it away and record again
function discardRec() {
  $('#recVideo').pause(); $('#recVideo').removeAttribute('src'); $('#recVideo').load();
  if (rec.url) URL.revokeObjectURL(rec.url);
  rec.url = ''; rec.file = null; rec.chunks = [];
  $('#recSheet').hidden = true; closeSheets();
}
$('#recAgain').addEventListener('click', () => { discardRec(); startRec(); });
$('#recCancel').addEventListener('click', () => { discardRec(); toast(t('recDiscarded')); });

/* ---------- UI ---------- */
let toastTimer;
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 3800); }
const sheets = { colorBtn: '#colorSheet', photoBtn: '#photoSheet', recBtn: '#recSheet' };
function closeSheets(except) {
  ['#colorSheet', '#photoSheet', '#shareSheet', '#recSheet'].forEach((s) => { if (s !== except) $(s).hidden = true; });
  Object.keys(sheets).forEach((b) => $('#' + b).setAttribute('aria-expanded', String(sheets[b] === except && !$(sheets[b]).hidden)));
}
Object.entries(sheets).forEach(([btn, sel]) => $('#' + btn).addEventListener('click', () => { $(sel).hidden = !$(sel).hidden; closeSheets(sel); }));

function renderSwatches() {
  $('#swatches').innerHTML = Object.keys(THEMES).map((k) => {
    const th = THEMES[k];
    const glow = th.neon ? `box-shadow:0 0 10px ${th.sw},0 0 2px ${th.sw}` : '';
    return `<button type="button" data-k="${k}" aria-pressed="${k === theme}"><i style="background:${th.sw};${glow}"></i>${T[lang].colors[k]}</button>`;
  }).join('');
}
$('#swatches').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  applyTheme(b.dataset.k);
  if (location.hash) history.replaceState(null, '', '#' + b.dataset.k);
});
window.addEventListener('hashchange', () => { const k = fromHash(); if (k) applyTheme(k); });

function applyLang() {
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  document.querySelectorAll('[data-i18n]').forEach((el) => { const v = T[lang][el.dataset.i18n]; if (typeof v === 'string') el.textContent = v; });
  $('#lang').textContent = lang === 'zh' ? 'EN' : '中文';
  $('#toggle').textContent = t(target > 0.5 ? 'gather' : 'scatter');
  $('#cam').textContent = t(hand.active ? 'camOn' : 'cam');
  if (!rec.mr) $('#recBtn').textContent = t('rec');
  if (typeof syncMusic === 'function') syncMusic();
  renderSwatches();
  setCardImages();
}
$('#lang').addEventListener('click', () => { lang = lang === 'zh' ? 'en' : 'zh'; store.set('xtree.lang', lang); applyLang(); });
$('#cam').addEventListener('click', startHands);

/* ---------- background music ---------- */
const musicPref = () => store.get('xtree.music') !== 'off';
function syncMusic() {
  const on = !!(window.XMusic && XMusic.on);
  $('#musicBtn').classList.toggle('on', on); $('#musicBtn').setAttribute('aria-pressed', String(on));
  $('#musicBtn').textContent = t(on ? 'musicOn' : 'music');
}
$('#musicBtn').addEventListener('click', () => {
  if (!window.XMusic) return;
  if (XMusic.on) { XMusic.stop(); store.set('xtree.music', 'off'); } else { XMusic.start(); store.set('xtree.music', 'on'); }
  syncMusic();
});
// browsers only allow sound after a tap or key press, so start on the first one
const firstGesture = (e) => {
  if (e.target && e.target.closest && e.target.closest('#musicBtn')) return;
  GESTURES.forEach((ev) => window.removeEventListener(ev, firstGesture, true));
  if (window.XMusic && musicPref()) { XMusic.start(); syncMusic(); }
};
const GESTURES = ['touchend', 'click', 'keydown'];
GESTURES.forEach((ev) => window.addEventListener(ev, firstGesture, true));
// iPhone may keep audio locked until a tap it accepts; retry on every tap while music should be playing
GESTURES.forEach((ev) => window.addEventListener(ev, () => { if (window.XMusic && XMusic.on) XMusic.unlock(); }, true));
$('#toggle').addEventListener('click', () => setScatter(target < 0.5));

$('#file').addEventListener('change', async (e) => {
  const files = [...e.target.files].slice(0, 24); e.target.value = '';
  if (!files.length) return;
  const urls = [];
  for (const f of files) {
    try {
      const src = URL.createObjectURL(f), im = await loadImg(src); URL.revokeObjectURL(src);
      const k = Math.min(1, 640 / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      urls.push(c.toDataURL('image/jpeg', 0.82));
    } catch (err) {}
  }
  if (!urls.length) return;
  let saved = [];
  try { saved = JSON.parse(store.get('xtree.photos') || '[]'); } catch (err) {}
  const all = saved.concat(urls).slice(-24);
  const ok = store.set('xtree.photos', JSON.stringify(all));
  userImgs = (await Promise.all(all.map((s) => loadImg(s).catch(() => null)))).filter(Boolean);
  setCardImages();
  toast(ok ? t('photosAdded')(urls.length) : t('photosTemp'));
});
$('#clearPhotos').addEventListener('click', () => { store.del('xtree.photos'); userImgs = []; setCardImages(); toast(t('photosCleared')); });

$('#share').addEventListener('click', async () => {
  const url = location.href.split('#')[0] + '#' + theme;
  const data = { title: 'Merry Christmas', text: t('shareText'), url };
  if (navigator.share) {
    try { await navigator.share(data); return; } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  try { await navigator.clipboard.writeText(url); toast(t('copied')); return; } catch (e) {}
  $('#shareUrl').value = url; closeSheets('#shareSheet'); $('#shareSheet').hidden = false; $('#shareUrl').select();
});
$('#copyUrl').addEventListener('click', () => {
  const inp = $('#shareUrl'); inp.select();
  const done = () => toast(t('copied'));
  if (navigator.clipboard) navigator.clipboard.writeText(inp.value).then(done, () => { try { document.execCommand('copy'); done(); } catch (e) {} });
  else { try { document.execCommand('copy'); done(); } catch (e) {} }
});

/* ---------- go ---------- */
applyLang();
applyTheme(theme);
restorePhotos();
requestAnimationFrame(frame);
}
