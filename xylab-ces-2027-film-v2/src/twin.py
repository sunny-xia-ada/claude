"""The XYLab mark as a sculpture: two Möbius loops shaped as wings.

Each wing is a true half-twist Möbius band (one side, one edge) whose
width is sculpted along its length, after the twin wing-Möbius geometry
on the XYLab site. This module renders the pair in liquid chrome with
moderngl (OpenGL 3.3), plus an optional field of soft violet particles
drawn as depth-tested point sprites.

render() returns two float32 HxWx3 images, both display-referred linear:
the full frame, and a particles-only layer used for a soft glow.
"""
import math
import numpy as np
import moderngl

TAU = 2.0 * math.pi

VERT = """
#version 330
uniform mat4 u_mvp;
uniform mat4 u_model;
in vec3 in_pos;
in vec3 in_nrm;
out vec3 v_pos;
out vec3 v_nrm;
void main() {
    vec4 wp = u_model * vec4(in_pos, 1.0);
    v_pos = wp.xyz;
    v_nrm = mat3(u_model) * in_nrm;
    gl_Position = u_mvp * vec4(in_pos, 1.0);
}
"""

FRAG = """
#version 330
uniform vec3 u_cam;
uniform float u_exposure;
uniform float u_violet;   // 0..1: violet back light (for the wings)
uniform float u_front;    // 0..1: broad front scrim and strip lights (for the wings)
in vec3 v_pos;
in vec3 v_nrm;
layout(location = 0) out vec4 f_color;
layout(location = 1) out vec4 f_glow;

// Studio environment: black room, one wide overhead softbox, a tall
// white strip on the left, a lavender panel on the right, a thin back
// strip and a dim floor. Broad panels of light only.
vec3 env(vec3 d) {
    float y = d.y;
    float az = atan(d.x, d.z);
    vec3 c = mix(vec3(0.003, 0.003, 0.004), vec3(0.035, 0.035, 0.040), smoothstep(-0.10, 0.95, y));
    c += vec3(0.034, 0.025, 0.048) * smoothstep(0.05, -0.30, y) * smoothstep(-0.95, -0.45, y);
    c += vec3(0.06, 0.06, 0.07) * exp(-pow((y - 0.02) / 0.09, 2.0));

    float top = smoothstep(0.70, 0.90, y) * smoothstep(0.55, 0.30, abs(d.x)) * smoothstep(0.65, 0.35, abs(d.z));
    c += vec3(1.0, 0.995, 0.99) * top * (0.95 + 1.15 * smoothstep(0.88, 0.99, y));

    float L = smoothstep(0.26, 0.12, abs(az + 1.55)) * smoothstep(0.75, 0.40, abs(y - 0.12));
    c += vec3(1.0) * L * 1.9;

    float Rr = smoothstep(0.22, 0.09, abs(az - 1.80)) * smoothstep(0.85, 0.40, abs(y - 0.05));
    c += vec3(0.82, 0.66, 1.00) * Rr * 1.9;

    float S = smoothstep(0.07, 0.02, abs(abs(az) - 2.85)) * smoothstep(0.9, 0.3, abs(y - 0.25));
    c += vec3(0.95, 0.94, 1.0) * S * 2.4;

    // violet back light low behind the sculpture (for the wings)
    float V = smoothstep(0.55, 0.15, abs(abs(az) - 2.55)) * smoothstep(0.75, 0.10, abs(y + 0.15));
    c += vec3(0.62, 0.40, 1.00) * V * 2.6 * u_violet;

    // front scrim with two tall strips, so faces turned to camera read as chrome
    float Fs = exp(-pow(az / 0.80, 2.0)) * smoothstep(-0.20, 0.30, y) * smoothstep(0.98, 0.50, y);
    c += vec3(0.76, 0.70, 0.94) * Fs * 0.24 * u_front * (0.35 + 0.65 * smoothstep(0.0, 0.8, y));
    float St = smoothstep(0.075, 0.025, abs(abs(az) - 0.62)) * smoothstep(0.85, 0.35, abs(y - 0.20));
    c += vec3(1.0, 0.99, 1.0) * St * 2.2 * u_front;

    float B = pow(max(dot(d, normalize(vec3(0.25, 0.22, 1.0))), 0.0), 2.5);
    c += vec3(0.11, 0.11, 0.125) * B;
    return c;
}

vec3 aces(vec3 x) {
    const float a = 2.51, b = 0.03, c = 2.43, d = 0.59, e = 0.14;
    return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

void main() {
    vec3 N = normalize(v_nrm);
    vec3 V = normalize(u_cam - v_pos);
    if (dot(N, V) < 0.0) N = -N;
    float ndv = clamp(dot(N, V), 0.0, 1.0);
    vec3 R = reflect(-V, N);

    vec3 refl = env(R);
    float f = pow(1.0 - ndv, 2.2);
    vec3 silver = vec3(0.95, 0.95, 0.97);
    vec3 lav = mix(vec3(0.82, 0.68, 1.00), vec3(0.92, 0.82, 1.00), 0.5 + 0.5 * sin(ndv * 6.0));
    vec3 tint = mix(silver, lav, clamp(f * 0.75, 0.0, 1.0));
    vec3 col = refl * tint * mix(0.85, 1.15, f);
    col += vec3(0.006, 0.006, 0.008) * (0.6 + 0.4 * N.y);

    col *= u_exposure;
    f_color = vec4(aces(col * 1.05), 1.0);
    f_glow = vec4(0.0, 0.0, 0.0, 1.0);
}
"""

PVERT = """
#version 330
uniform mat4 u_vp;
uniform float u_pxscale;   // pixels per world unit at distance 1
uniform float u_minpx;
in vec3 in_pos;
in float in_size;          // world-space diameter
in vec4 in_col;            // rgb colour, a = intensity
in float in_soft;          // 0 = sharp point of light, 1 = soft out-of-focus disc
out vec4 v_col;
out float v_soft;
void main() {
    vec4 p = u_vp * vec4(in_pos, 1.0);
    gl_Position = p;
    float px = in_size * u_pxscale / max(p.w, 1e-3);
    float k = 1.0;
    if (px < u_minpx) { k = (px / u_minpx) * (px / u_minpx); px = u_minpx; }
    k *= smoothstep(0.45, 1.3, p.w);   // nothing right in front of the lens
    gl_PointSize = min(px, 250.0);
    v_col = vec4(in_col.rgb, in_col.a * k);
    v_soft = in_soft;
}
"""

PFRAG = """
#version 330
in vec4 v_col;
in float v_soft;
layout(location = 0) out vec4 f_color;
layout(location = 1) out vec4 f_glow;
void main() {
    vec2 q = gl_PointCoord * 2.0 - 1.0;
    float r2 = dot(q, q);
    if (r2 > 1.0) discard;
    float sharp = exp(-r2 * 7.0);
    float disc = smoothstep(1.0, 0.55, r2) * 0.55;
    float a = mix(sharp, disc, v_soft) * v_col.a;
    vec3 c = v_col.rgb * a;
    f_color = vec4(c, 0.0);
    f_glow = vec4(c, 0.0);
}
"""


# ------------------------------------------------------------------ math
def rot_x(a):
    c, s = math.cos(a), math.sin(a)
    m = np.eye(4)
    m[1, 1], m[1, 2], m[2, 1], m[2, 2] = c, -s, s, c
    return m


def rot_y(a):
    c, s = math.cos(a), math.sin(a)
    m = np.eye(4)
    m[0, 0], m[0, 2], m[2, 0], m[2, 2] = c, s, -s, c
    return m


def rot_z(a):
    c, s = math.cos(a), math.sin(a)
    m = np.eye(4)
    m[0, 0], m[0, 1], m[1, 0], m[1, 1] = c, -s, s, c
    return m


def euler_xyz(x, y, z):
    """three.js Euler order 'XYZ'."""
    return rot_x(x) @ rot_y(y) @ rot_z(z)


def translate(x, y, z):
    m = np.eye(4)
    m[:3, 3] = (x, y, z)
    return m


def scale(sx, sy=None, sz=None):
    sy = sx if sy is None else sy
    sz = sx if sz is None else sz
    return np.diag([sx, sy, sz, 1.0])


def quat_from_mat(m):
    r = m[:3, :3]
    tr = np.trace(r)
    if tr > 0:
        s = math.sqrt(tr + 1.0) * 2
        w = 0.25 * s
        x = (r[2, 1] - r[1, 2]) / s
        y = (r[0, 2] - r[2, 0]) / s
        z = (r[1, 0] - r[0, 1]) / s
    elif r[0, 0] > r[1, 1] and r[0, 0] > r[2, 2]:
        s = math.sqrt(1.0 + r[0, 0] - r[1, 1] - r[2, 2]) * 2
        w = (r[2, 1] - r[1, 2]) / s
        x = 0.25 * s
        y = (r[0, 1] + r[1, 0]) / s
        z = (r[0, 2] + r[2, 0]) / s
    elif r[1, 1] > r[2, 2]:
        s = math.sqrt(1.0 + r[1, 1] - r[0, 0] - r[2, 2]) * 2
        w = (r[0, 2] - r[2, 0]) / s
        x = (r[0, 1] + r[1, 0]) / s
        y = 0.25 * s
        z = (r[1, 2] + r[2, 1]) / s
    else:
        s = math.sqrt(1.0 + r[2, 2] - r[0, 0] - r[1, 1]) * 2
        w = (r[1, 0] - r[0, 1]) / s
        x = (r[0, 2] + r[2, 0]) / s
        y = (r[1, 2] + r[2, 1]) / s
        z = 0.25 * s
    q = np.array([w, x, y, z])
    return q / np.linalg.norm(q)


def mat_from_quat(q):
    w, x, y, z = q
    m = np.eye(4)
    m[:3, :3] = [
        [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
        [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
        [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)],
    ]
    return m


def slerp(qa, qb, t):
    d = float(np.dot(qa, qb))
    if d < 0.0:
        qb, d = -qb, -d
    if d > 0.9995:
        q = qa + t * (qb - qa)
        return q / np.linalg.norm(q)
    th = math.acos(d)
    return (math.sin((1 - t) * th) * qa + math.sin(t * th) * qb) / math.sin(th)


# ------------------------------------------------------------- the wings
# Shape parameters of the two wings in the XYLab mark (logo pose).
# (pinch and tip taper are a little softer than on the site, so the
# thick chrome version keeps a clean line at the tip)
WING_A = dict(rx=0.60, ry=0.38, width=0.94, pinch=0.36, taperMin=0.34, tipTaper=0.30,
              bend=0.12, bendPhase=0.4, twistPhase=0.1)
WING_B = dict(rx=0.56, ry=0.36, width=0.90, pinch=0.34, taperMin=0.30, tipTaper=0.28,
              bend=0.18, bendPhase=2.4, twistPhase=-0.5)


def mix_params(a, b, t):
    return {k: a[k] + (b[k] - a[k]) * t for k in a}


# Shape of each loop once it has opened into a wing (wing-local frame:
# the root sits at x = -0.45 L, the outer sweep at +0.55 L).
WING_OPEN = dict(L=1.45, up=0.10, lo=0.30, tipLift=0.30, wid=0.30, rootMin=0.20,
                 tipMin=0.45, bendW=0.16, twistA=0.50, phaseW=0.0)


def _centre_logo(o, u):
    cu, su = np.cos(u), np.sin(u)
    rho = 1.0 - o["pinch"] * cu
    return np.stack([o["rx"] * rho * cu, o["ry"] * rho * su,
                     o["bend"] * np.sin(u + o["bendPhase"])], axis=-1)


def _span(u):
    """0 at the root (u = pi), 1 at the wing tip (u = 0)."""
    return 0.5 * (1.0 + np.cos(u))


def _centre_wing(w, u):
    # A swept wing: a long, gently convex leading edge from the root to a
    # pointed tip, and a broad, rounded trailing edge returning below it.
    s = _span(u)
    su = np.sin(u)
    hi = np.clip(s, 0.0, 1.0)
    lead = w["up"] * np.power(hi, 0.9) * np.power(1.0 - hi + 1e-9, 0.75)
    trail = w["lo"] * np.power(hi, 0.65) * np.power(1.0 - hi + 1e-9, 0.75)
    side = 0.5 + 0.5 * np.tanh(su * 12.0)            # 1 on the leading edge, 0 on the trailing
    y = side * lead - (1.0 - side) * trail + w["tipLift"] * hi ** 2
    x = w["L"] * hi - 0.45 * w["L"]
    z = w["bendW"] * hi ** 2
    return np.stack([x, y, z], axis=-1)


def _centre(o, w, k, u, t, flow):
    c = _centre_logo(o, u)
    if k > 0.0:
        c = c + (_centre_wing(w, u) - c) * k
    if flow:
        # slow travelling waves so the form never quite stands still
        x = c[..., 0] + flow * 0.02 * np.cos(2.0 * u - 0.7 * t)
        z = c[..., 2] + flow * (0.045 * np.sin(2.0 * u + 0.9 * t) + 0.02 * np.sin(3.0 * u - 1.3 * t))
        c = np.stack([x, c[..., 1], z], axis=-1)
    return c


def wing_surface(o, U, V, t=0.0, flow=0.0, thick=0.045, w=None, k=0.0):
    """Solid version of the site's wing strip: a lens-shaped cross-section
    swept along the Möbius centre line. o: logo-pose shape, w: open-wing
    shape, k: 0 (loop, as in the mark) .. 1 (open wing).
    U along the loop, V around the cross-section (both radians)."""
    w = WING_OPEN if w is None else w
    e = 1e-3
    c = _centre(o, w, k, U, t, flow)
    T = _centre(o, w, k, U + e, t, flow) - _centre(o, w, k, U - e, t, flow)
    T /= np.linalg.norm(T, axis=-1, keepdims=True)
    cu = np.cos(U)
    prof_l = o["taperMin"] + (1.0 - o["taperMin"]) * np.power(0.5 + 0.5 * cu, 0.7)
    tip = (1.0 - o["tipTaper"] * np.exp(-(U / 0.6) ** 2)
           - o["tipTaper"] * np.exp(-((TAU - U) / 0.6) ** 2))
    w_l = o["width"] * prof_l * tip
    sp = _span(U)
    bump = np.power(np.sin(np.pi * np.clip(sp, 0, 1) ** 0.8), 0.8)   # widest a little past mid-span
    prof_w = w["rootMin"] + (1.0 - w["rootMin"]) * bump * (1.0 - 0.55 * np.clip((sp - 0.62) / 0.38, 0, 1) ** 2)
    w_w = w["wid"] * prof_w
    wd = w_l + (w_w - w_l) * k
    prof = prof_l + (prof_w - prof_l) * k
    # Möbius half twist; as the loop opens the twist gathers at the root,
    # so the outer sweep lies flat like the vane of a wing
    th = U / 2.0 + (o["twistPhase"] + (w["phaseW"] - o["twistPhase"]) * k) - k * w["twistA"] * np.sin(U)
    ct, st = np.cos(th), np.sin(th)
    Z = np.array([0.0, 0.0, 1.0])
    Nout = np.cross(T, Z)
    Nout /= np.maximum(np.linalg.norm(Nout, axis=-1, keepdims=True), 1e-9)
    D = ct[..., None] * Nout + st[..., None] * Z
    D = D - np.sum(D * T, axis=-1, keepdims=True) * T
    D /= np.maximum(np.linalg.norm(D, axis=-1, keepdims=True), 1e-9)
    Nn = np.cross(T, D)
    tk = thick * (0.55 + 0.45 * prof)
    return c + (0.5 * wd * np.cos(V))[..., None] * D + (tk * np.sin(V))[..., None] * Nn


def wing_centre(o, U, t=0.0, flow=0.0, w=None, k=0.0):
    w = WING_OPEN if w is None else w
    return _centre(o, w, k, np.asarray(U, dtype=np.float64), t, flow)


# ---------------------------------------------------------------- render
class TwinRenderer:
    def __init__(self, width, height, nu=900, nv=48, samples=4):
        self.w, self.h = width, height
        self.nu, self.nv = nu, nv
        self.ctx = moderngl.create_standalone_context()
        self.prog = self.ctx.program(vertex_shader=VERT, fragment_shader=FRAG)
        self.pprog = self.ctx.program(vertex_shader=PVERT, fragment_shader=PFRAG)

        u = np.linspace(0.0, TAU, nu + 1)
        v = np.linspace(0.0, TAU, nv + 1)
        self.U, self.V = np.meshgrid(u, v, indexing="ij")
        ii, jj = np.meshgrid(np.arange(nu), np.arange(nv), indexing="ij")
        a = ii * (nv + 1) + jj
        b = (ii + 1) * (nv + 1) + jj
        idx = np.stack([a, b, a + 1, a + 1, b, b + 1], axis=-1).reshape(-1).astype("i4")
        self.ibo = self.ctx.buffer(idx.tobytes())
        nvert = (nu + 1) * (nv + 1)
        self.vbos, self.vaos = [], []
        for _ in range(6):
            vbo = self.ctx.buffer(reserve=nvert * 6 * 4)
            self.vbos.append(vbo)
            self.vaos.append(self.ctx.vertex_array(self.prog, [(vbo, "3f 3f", "in_pos", "in_nrm")], self.ibo))

        self.pmax = 60000
        self.pvbo = self.ctx.buffer(reserve=self.pmax * 9 * 4)
        self.pvao = self.ctx.vertex_array(
            self.pprog, [(self.pvbo, "3f 1f 4f 1f", "in_pos", "in_size", "in_col", "in_soft")]
        )

        self.depth = self.ctx.depth_renderbuffer((width, height), samples=samples)
        self.msfbo = self.ctx.framebuffer(
            color_attachments=[
                self.ctx.renderbuffer((width, height), 4, samples=samples, dtype="f2"),
                self.ctx.renderbuffer((width, height), 4, samples=samples, dtype="f2"),
            ],
            depth_attachment=self.depth,
        )
        self.fbo = self.ctx.framebuffer(
            color_attachments=[
                self.ctx.texture((width, height), 4, dtype="f2"),
                self.ctx.texture((width, height), 4, dtype="f2"),
            ]
        )

    def _mesh(self, o, t, flow, thick, w, k):
        U, V = self.U, self.V
        h = 1e-3
        f = lambda uu, vv: wing_surface(o, uu, vv, t, flow, thick, w, k)
        P = f(U, V)
        du = f(U + h, V) - f(U - h, V)
        dv = f(U, V + h) - f(U, V - h)
        N = np.cross(du, dv)
        N /= np.maximum(np.linalg.norm(N, axis=-1, keepdims=True), 1e-9)
        return np.concatenate([P, N], axis=-1).astype("f4")

    @staticmethod
    def persp(fovy_deg, aspect, near, far, shift_x=0.0, shift_y=0.0):
        f = 1.0 / math.tan(math.radians(fovy_deg) / 2.0)
        m = np.zeros((4, 4), dtype=np.float64)
        m[0, 0] = f / aspect
        m[1, 1] = f
        m[0, 2] = -shift_x
        m[1, 2] = -shift_y
        m[2, 2] = (far + near) / (near - far)
        m[2, 3] = 2.0 * far * near / (near - far)
        m[3, 2] = -1.0
        return m

    @staticmethod
    def look_at(eye, target, up=(0.0, 1.0, 0.0)):
        eye, target, up = map(lambda a: np.asarray(a, dtype=np.float64), (eye, target, up))
        f = target - eye
        f /= np.linalg.norm(f)
        s = np.cross(f, up)
        s /= np.linalg.norm(s)
        u = np.cross(s, f)
        m = np.eye(4)
        m[0, :3], m[1, :3], m[2, :3] = s, u, -f
        m[:3, 3] = -m[:3, :3] @ eye
        return m

    def render(self, t, wings, eye, target, fov=28.0, shift=(0.0, 0.0), exposure=1.0,
               violet=0.0, front=0.0, particles=None):
        """wings: list of (logo_params, model_matrix, flow, thick, wing_params, k).
        particles: None or float32 array (n, 9): pos3, size, rgba, soft."""
        view = self.look_at(eye, target)
        proj = self.persp(fov, self.w / self.h, 0.05, 60.0, *shift)
        vp = proj @ view

        self.msfbo.use()
        self.msfbo.depth_mask = True
        self.ctx.clear(0.0, 0.0, 0.0, 0.0, depth=1.0)
        self.ctx.enable(moderngl.DEPTH_TEST)
        self.ctx.disable(moderngl.BLEND)
        self.prog["u_cam"].value = tuple(float(a) for a in eye)
        self.prog["u_exposure"].value = float(exposure)
        self.prog["u_violet"].value = float(violet)
        self.prog["u_front"].value = float(front)
        for k, (o, model, flow, thick, wp, km) in enumerate(wings):
            self.vbos[k].write(self._mesh(o, t, flow, thick, wp, km).tobytes())
            self.prog["u_mvp"].write((vp @ model).T.astype("f4").tobytes())
            self.prog["u_model"].write(model.T.astype("f4").tobytes())
            self.vaos[k].render(moderngl.TRIANGLES)

        if particles is not None and len(particles):
            n = min(len(particles), self.pmax)
            self.pvbo.write(np.ascontiguousarray(particles[:n], dtype="f4").tobytes())
            self.pprog["u_vp"].write(vp.T.astype("f4").tobytes())
            f = 1.0 / math.tan(math.radians(fov) / 2.0)
            self.pprog["u_pxscale"].value = float(f * self.h / 2.0)
            self.pprog["u_minpx"].value = float(2.2 * self.h / 1080.0)
            self.ctx.enable(moderngl.PROGRAM_POINT_SIZE | moderngl.BLEND)
            self.ctx.blend_func = (moderngl.ONE, moderngl.ONE)
            self.msfbo.depth_mask = False
            self.pvao.render(moderngl.POINTS, vertices=n)
            self.msfbo.depth_mask = True
            self.ctx.disable(moderngl.BLEND)

        self.ctx.copy_framebuffer(self.fbo, self.msfbo)
        out = []
        for att in self.fbo.color_attachments:
            raw = att.read()
            img = np.frombuffer(raw, dtype=np.float16).reshape(self.h, self.w, 4)[::-1, :, :3]
            out.append(img.astype(np.float32))
        return out[0], out[1]
