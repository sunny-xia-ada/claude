"""Procedural liquid-chrome Möbius ribbon, rendered with moderngl (OpenGL 3.3).

The sculpture is a single closed band with one half twist (a true Möbius
surface with a rounded, lens-shaped cross-section), whose centre curve,
width and twist phase drift slowly over time so the form reads as a
flowing art installation. Shading is a studio-lit chrome with the faint
lavender iridescence of the XYLab mark. Output is display-referred linear
RGB in [0, 1] (tone-mapped, before sRGB encoding).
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
in vec3 v_pos;
in vec3 v_nrm;
out vec4 f_color;

// Studio environment: black room, one wide overhead softbox, a tall
// strip light on the left, a cool lavender rim on the right and a very
// low, dark floor. No points, no flares - only broad panels of light.
vec3 env(vec3 d) {
    float y = d.y;
    float az = atan(d.x, d.z);
    // dark studio: a slow vertical gradient, darkest at the floor
    vec3 c = mix(vec3(0.003, 0.003, 0.004), vec3(0.035, 0.035, 0.040), smoothstep(-0.10, 0.95, y));
    // faint lavender bounce from below
    c += vec3(0.034, 0.025, 0.048) * smoothstep(0.05, -0.30, y) * smoothstep(-0.95, -0.45, y);
    // soft horizon band
    c += vec3(0.06, 0.06, 0.07) * exp(-pow((y - 0.02) / 0.09, 2.0));

    // large overhead softbox, brighter in its centre
    float top = smoothstep(0.70, 0.90, y) * smoothstep(0.55, 0.30, abs(d.x)) * smoothstep(0.65, 0.35, abs(d.z));
    c += vec3(1.0, 0.995, 0.99) * top * (0.95 + 1.15 * smoothstep(0.88, 0.99, y));

    // tall white panel on the left
    float L = smoothstep(0.26, 0.12, abs(az + 1.55)) * smoothstep(0.75, 0.40, abs(y - 0.12));
    c += vec3(1.0) * L * 1.9;

    // narrower lavender panel on the right
    float Rr = smoothstep(0.22, 0.09, abs(az - 1.80)) * smoothstep(0.85, 0.40, abs(y - 0.05));
    c += vec3(0.82, 0.66, 1.00) * Rr * 1.9;

    // a thin back strip that draws a clean line along the edges
    float S = smoothstep(0.07, 0.02, abs(abs(az) - 2.85)) * smoothstep(0.9, 0.3, abs(y - 0.25));
    c += vec3(0.95, 0.94, 1.0) * S * 2.4;

    // broad dim bounce card behind the camera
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
    // silver body that drifts toward lavender at grazing angles,
    // with a slight thin-film hue shift (cool violet <-> pale lilac)
    vec3 silver = vec3(0.95, 0.95, 0.97);
    vec3 lav = mix(vec3(0.82, 0.68, 1.00), vec3(0.92, 0.82, 1.00), 0.5 + 0.5 * sin(ndv * 6.0));
    vec3 tint = mix(silver, lav, clamp(f * 0.75, 0.0, 1.0));
    vec3 col = refl * tint * mix(0.85, 1.15, f);
    // a whisper of neutral fill so the shadow sides keep their shape
    col += vec3(0.006, 0.006, 0.008) * (0.6 + 0.4 * N.y);

    col *= u_exposure;
    f_color = vec4(aces(col * 1.05), 1.0);
}
"""


def _center(u, t):
    """Centre curve of the band at parameter u (radians) and time t (s)."""
    a = 0.14 * t
    x = (1.0 + 0.06 * np.cos(2.0 * u + 0.9 + a)) * np.cos(u)
    y = (0.86 + 0.05 * np.sin(2.0 * u + 0.4 - 0.7 * a)) * np.sin(u)
    z = 0.16 * np.sin(2.0 * u + 0.3 + 0.8 * a) + 0.05 * np.sin(3.0 * u - 1.1 * a)
    return np.stack([x, y, z], axis=-1)


def _surface(u, v, t):
    """Point on the band. u: along the loop, v: around the cross-section."""
    e = 1e-3
    c = _center(u, t)
    tan = _center(u + e, t) - _center(u - e, t)
    tan /= np.linalg.norm(tan, axis=-1, keepdims=True)
    ez = np.array([0.0, 0.0, 1.0])
    n1 = np.cross(tan, ez)
    n1 /= np.linalg.norm(n1, axis=-1, keepdims=True)
    b1 = np.cross(tan, n1)

    # one half twist along the loop; its phase drifts slowly with time,
    # so the twist itself appears to travel around the band
    th = 0.5 * u + 0.20 * t + 0.6
    A = np.cos(th)[..., None] * n1 + np.sin(th)[..., None] * b1
    B = -np.sin(th)[..., None] * n1 + np.cos(th)[..., None] * b1

    # gently varying width: fuller on one sweep, slimmer on the other
    k = 0.5 + 0.5 * np.cos(u - 0.9 - 0.10 * t)
    w = 0.34 + 0.14 * k
    thick = 0.080 + 0.022 * k
    cv, sv = np.cos(v), np.sin(v)
    # lens-like cross-section: rounded rim, fuller middle
    rim = cv
    return c + (w * rim)[..., None] * A + (thick * sv)[..., None] * B


class RibbonRenderer:
    def __init__(self, width, height, nu=1600, nv=96, samples=4):
        self.w, self.h = width, height
        self.nu, self.nv = nu, nv
        self.ctx = moderngl.create_standalone_context()
        self.prog = self.ctx.program(vertex_shader=VERT, fragment_shader=FRAG)

        u = np.linspace(0.0, TAU, nu + 1)
        v = np.linspace(0.0, TAU, nv + 1)
        self.U, self.V = np.meshgrid(u, v, indexing="ij")

        idx = []
        for i in range(nu):
            for j in range(nv):
                a = i * (nv + 1) + j
                b = (i + 1) * (nv + 1) + j
                idx += [a, b, a + 1, a + 1, b, b + 1]
        self.ibo = self.ctx.buffer(np.array(idx, dtype="i4").tobytes())
        nvert = (nu + 1) * (nv + 1)
        self.vbo = self.ctx.buffer(reserve=nvert * 6 * 4)
        self.vao = self.ctx.vertex_array(
            self.prog, [(self.vbo, "3f 3f", "in_pos", "in_nrm")], self.ibo
        )

        self.msfbo = self.ctx.framebuffer(
            color_attachments=[self.ctx.renderbuffer((width, height), 4, samples=samples, dtype="f2")],
            depth_attachment=self.ctx.depth_renderbuffer((width, height), samples=samples),
        )
        self.fbo = self.ctx.framebuffer(
            color_attachments=[self.ctx.texture((width, height), 4, dtype="f2")]
        )

    def _mesh(self, t):
        U, V = self.U, self.V
        h = 1e-3
        P = _surface(U, V, t)
        du = _surface(U + h, V, t) - _surface(U - h, V, t)
        dv = _surface(U, V + h, t) - _surface(U, V - h, t)
        N = np.cross(du, dv)
        N /= np.maximum(np.linalg.norm(N, axis=-1, keepdims=True), 1e-9)
        return np.concatenate([P, N], axis=-1).astype("f4")

    @staticmethod
    def _persp(fovy_deg, aspect, near, far, shift_x=0.0, shift_y=0.0):
        f = 1.0 / math.tan(math.radians(fovy_deg) / 2.0)
        m = np.zeros((4, 4), dtype=np.float64)
        m[0, 0] = f / aspect
        m[1, 1] = f
        m[0, 2] = -shift_x  # off-axis shift (lens shift) in NDC units
        m[1, 2] = -shift_y
        m[2, 2] = (far + near) / (near - far)
        m[2, 3] = 2.0 * far * near / (near - far)
        m[3, 2] = -1.0
        return m

    @staticmethod
    def _look_at(eye, target, up=(0.0, 1.0, 0.0)):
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

    @staticmethod
    def _rot(axis, ang):
        axis = np.asarray(axis, dtype=np.float64)
        axis /= np.linalg.norm(axis)
        x, y, z = axis
        c, s = math.cos(ang), math.sin(ang)
        C = 1 - c
        m = np.eye(4)
        m[:3, :3] = [
            [c + x * x * C, x * y * C - z * s, x * z * C + y * s],
            [y * x * C + z * s, c + y * y * C, y * z * C - x * s],
            [z * x * C - y * s, z * y * C + x * s, c + z * z * C],
        ]
        return m

    def render(self, t, eye, target, model, fov=28.0, shift=(0.0, 0.0), exposure=1.0):
        """Return float32 HxWx3 display-linear image."""
        self.vbo.write(self._mesh(t).tobytes())
        view = self._look_at(eye, target)
        proj = self._persp(fov, self.w / self.h, 0.05, 50.0, *shift)
        mvp = proj @ view @ model
        self.prog["u_mvp"].write(mvp.T.astype("f4").tobytes())
        self.prog["u_model"].write(model.T.astype("f4").tobytes())
        self.prog["u_cam"].value = tuple(float(a) for a in eye)
        self.prog["u_exposure"].value = float(exposure)

        self.msfbo.use()
        self.ctx.clear(0.0, 0.0, 0.0, 1.0)
        self.ctx.enable(moderngl.DEPTH_TEST)
        self.vao.render(moderngl.TRIANGLES)
        self.ctx.copy_framebuffer(self.fbo, self.msfbo)
        raw = self.fbo.read(components=4, dtype="f2")
        img = np.frombuffer(raw, dtype=np.float16).reshape(self.h, self.w, 4)[::-1, :, :3]
        return img.astype(np.float32)
