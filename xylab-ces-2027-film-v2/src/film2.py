"""XYLab · CES 2027 — "The Future Is an Open Question."  (version 2)

The two Möbius loops of the XYLab mark open into a pair of wings.

  0.0 –  2.4 s  macro: through the two linked loops
  2.4 –  4.6 s  macro: where the loops cross, slow push in
  4.6 – 10.0 s  the two loops; headline in, headline out
  10.0 – 14.6 s the loops open into wings; violet stardust gathers
  14.6 – 20.0 s the wings hold; the real XYLab mark and "XYLab · CES 2027"

Usage (needs an OpenGL context, e.g. under xvfb-run):
  python film2.py --out film.mp4 [--cover cover.png] [--check DIR t1 t2 ...]
"""
import argparse
import math
import os
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

from twin import TwinRenderer, wing_surface, wing_centre, rot_x, rot_y, rot_z, quat_from_mat, mat_from_quat, slerp
from choreo import sculpture

HERE = os.path.dirname(os.path.abspath(__file__))
W, H, FPS = 1920, 1080, 30
DURATION = 20.0
SS = 2  # supersampling factor for the 3D pass

LOGO_PATH = os.path.join(HERE, "assets", "xylab-mark.png")
FONT_SERIF = os.path.join(HERE, "fonts", "BodoniModa-VF.ttf")
FONT_SERIF_IT = os.path.join(HERE, "fonts", "BodoniModa-Italic-VF.ttf")
FONT_SANS = os.path.join(HERE, "fonts", "Manrope-VF.ttf")

INK = (236, 234, 242)


# ---------------------------------------------------------------- helpers
def clamp01(x):
    return max(0.0, min(1.0, x))


def smooth(a, b, x):
    t = clamp01((x - a) / (b - a)) if b != a else float(x >= b)
    return t * t * (3.0 - 2.0 * t)


def ease_out(t):
    t = clamp01(t)
    return 1.0 - (1.0 - t) ** 3


def ease_in_out(t):
    t = clamp01(t)
    return t * t * t * (t * (6.0 * t - 15.0) + 10.0)


def lerp(a, b, t):
    return a + (b - a) * t


def lerp3(a, b, t):
    return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))


def srgb_encode(x):
    x = np.clip(x, 0.0, 1.0)
    return np.where(x <= 0.0031308, 12.92 * x, 1.055 * np.power(x, 1.0 / 2.4) - 0.055)


def srgb_decode(x):
    return np.where(x <= 0.04045, x / 12.92, ((x + 0.055) / 1.055) ** 2.4)


def font(path, size, weight=None, opsz=None):
    f = ImageFont.truetype(path, size)
    axes = f.get_variation_axes()
    vals = []
    for ax in axes:
        name = ax["name"].decode() if isinstance(ax["name"], bytes) else ax["name"]
        if name.lower().startswith("weight"):
            vals.append(weight if weight is not None else ax["default"])
        elif name.lower().startswith("optical"):
            vals.append(opsz if opsz is not None else ax["default"])
        else:
            vals.append(ax["default"])
    if vals:
        f.set_variation_by_axes(vals)
    return f


def text_layer(txt, fnt, tracking=0.0, fill=INK, pad=24):
    """Render text to a float alpha layer."""
    if tracking == 0.0:
        l, t, r, b = fnt.getbbox(txt)
        w, h = r - l + 2 * pad, b - t + 2 * pad
        im = Image.new("L", (w, h), 0)
        ImageDraw.Draw(im).text((pad - l, pad - t), txt, font=fnt, fill=255)
        origin = (pad - l, pad - t)
    else:
        widths = [fnt.getlength(ch) for ch in txt]
        track = tracking * fnt.size
        total = sum(widths) + track * (len(txt) - 1)
        asc, desc = fnt.getmetrics()
        w, h = int(math.ceil(total)) + 2 * pad, asc + desc + 2 * pad
        im = Image.new("L", (w, h), 0)
        d = ImageDraw.Draw(im)
        x = pad
        for ch, cw in zip(txt, widths):
            d.text((x, pad), ch, font=fnt, fill=255)
            x += cw + track
        origin = (pad, pad)
    a = np.asarray(im, dtype=np.float32) / 255.0
    rgb = np.array(fill, dtype=np.float32) / 255.0
    return {"alpha": a, "rgb": rgb, "origin": origin, "size": (w, h)}


def place(frame, layer, x, y, opacity=1.0, mask=None):
    """Alpha-composite a text layer whose text origin lands at (x, y),
    honouring fractional positions with a bilinear shift."""
    if opacity <= 0.0:
        return
    a = layer["alpha"]
    ox, oy = layer["origin"]
    fx, fy = x - ox, y - oy
    ix, iy = int(math.floor(fx)), int(math.floor(fy))
    dx, dy = fx - ix, fy - iy
    a2 = np.zeros((a.shape[0] + 1, a.shape[1] + 1), np.float32)
    a2[:-1, :-1] += a * (1 - dx) * (1 - dy)
    a2[:-1, 1:] += a * dx * (1 - dy)
    a2[1:, :-1] += a * (1 - dx) * dy
    a2[1:, 1:] += a * dx * dy
    h, w = a2.shape
    x0, y0 = max(ix, 0), max(iy, 0)
    x1, y1 = min(ix + w, W), min(iy + h, H)
    if x1 <= x0 or y1 <= y0:
        return
    sub = a2[y0 - iy : y1 - iy, x0 - ix : x1 - ix] * opacity
    if mask is not None:
        sub = sub * mask[y0:y1, x0:x1]
    sub = sub[..., None]
    frame[y0:y1, x0:x1] = frame[y0:y1, x0:x1] * (1 - sub) + layer["rgb"] * sub


def box_blur(a, r, passes=3):
    for _ in range(passes):
        c = np.cumsum(np.pad(a, ((0, 0), (r + 1, r), (0, 0)), mode="edge"), axis=1)
        a = (c[:, 2 * r + 1 :] - c[:, : -2 * r - 1]) / (2 * r + 1)
        c = np.cumsum(np.pad(a, ((r + 1, r), (0, 0), (0, 0)), mode="edge"), axis=0)
        a = (c[2 * r + 1 :] - c[: -2 * r - 1]) / (2 * r + 1)
    return a


def upsample(a, w, h):
    chans = [np.asarray(Image.fromarray(np.ascontiguousarray(a[..., c]), "F").resize((w, h), Image.BILINEAR))
             for c in range(a.shape[2])]
    return np.stack(chans, axis=-1)


def downsample(a, f):
    h, w = a.shape[0] // f, a.shape[1] // f
    return a[: h * f, : w * f].reshape(h, f, w, f, -1).mean(axis=(1, 3))


# ---------------------------------------------------------- choreography
def orbit(target, az, el, d):
    return (target[0] + d * math.cos(el) * math.sin(az),
            target[1] + d * math.sin(el),
            target[2] + d * math.cos(el) * math.cos(az))


def rig_blend(Ma, k):
    """Blend a rotation matrix toward identity."""
    q = slerp(quat_from_mat(Ma), np.array([1.0, 0.0, 0.0, 0.0]), k)
    return mat_from_quat(q)


def state(t):
    """Everything the 3D pass needs at time t."""
    s = {}
    s["k"] = ease_in_out((t - 10.3) / 2.9)          # loops -> wings
    s["fan"] = clamp01((t - 12.4) / 2.3)            # each wing fans open into three blades
    s["flow"] = lerp(1.0, 0.35, smooth(10.3, 13.2, t))
    s["flap"] = 0.085 * math.sin(TAU * (t - 13.4) / 4.8) * smooth(13.2, 15.0, t)
    s["violet"] = lerp(0.18, 1.0, smooth(10.5, 13.5, t))
    s["front"] = lerp(0.40, 1.0, smooth(10.5, 13.5, t))
    s["exposure"] = smooth(0.0, 1.1, t)
    s["fov"] = 26.0 if t < 4.6 else 28.0
    s["shift"] = (0.0, 0.0)

    if t < 2.4:  # shot 1: macro, through the two linked loops
        u = t / 2.4
        target = (0.0, 0.0, 0.0)
        eye = orbit(target, lerp(-0.47, -0.33, u), lerp(0.23, 0.18, u), lerp(1.82, 1.66, u))
        rig = rot_y(0.05 * t)
    elif t < 4.6:  # shot 2: where the loops cross, slow push in
        u = (t - 2.4) / 2.2
        target = (0.0, 0.05, 0.05)
        eye = orbit(target, lerp(0.13, 0.24, u), lerp(-0.07, -0.12, u), lerp(1.78, 1.50, ease_in_out(u)))
        rig = rot_y(0.30 + 0.05 * (t - 2.4))
    else:  # shot 3: one continuous take to the end
        u = clamp01((t - 4.6) / 5.6)
        tgt_a = (0.0, 0.0, 0.0)
        eye_a = orbit(tgt_a, lerp(0.30, 0.12, u), lerp(0.24, 0.15, u), lerp(5.9, 5.5, ease_in_out(u)))
        # the wings, seen from the front and a touch below
        h = clamp01((t - 13.0) / 7.0)
        tgt_b = (0.0, 0.25, 0.0)
        eye_b = orbit(tgt_b, lerp(0.0, 0.035, h), lerp(-0.035, -0.02, h), lerp(6.95, 6.65, ease_in_out(h)))
        kc = ease_in_out((t - 9.7) / 2.8)
        eye = lerp3(eye_a, eye_b, kc)
        target = lerp3(tgt_a, tgt_b, kc)
        s["shift"] = (lerp(0.47, 0.0, smooth(9.75, 11.6, t)), lerp(-0.02, 0.0, kc))
        loop_rig = rot_y(-0.32 + 0.085 * (t - 4.6)) @ rot_x(0.10 * math.sin(0.40 * (t - 4.6)))
        rig = rig_blend(loop_rig, ease_in_out((t - 9.8) / 2.6))
        sway = 0.055 * math.sin(TAU * (t - 13.0) / 9.0) * smooth(13.0, 15.0, t)
        rig = rot_y(sway) @ rig
    s["eye"], s["target"], s["rig"] = eye, target, rig
    return s


TAU = 2.0 * math.pi


# ------------------------------------------------------------- particles
VIOLET = np.array([0.58, 0.40, 1.00])
LAVENDER = np.array([0.80, 0.70, 1.00])
PALE = np.array([0.96, 0.93, 1.00])


def palette(rng, n, w=(0.45, 0.40, 0.15)):
    pick = rng.choice(3, size=n, p=w)
    cols = np.stack([VIOLET, LAVENDER, PALE])[pick]
    return cols * rng.uniform(0.85, 1.1, (n, 1))


class Particles:
    """Soft violet stardust: an ambient field, dust gathered round the
    wings, light trails that circle each wing, and specks shed by the
    loops as they open."""

    def __init__(self, seed=11):
        rng = np.random.default_rng(seed)
        # ambient field (world space)
        n = 1500
        self.a_pos = np.c_[rng.uniform(-4.6, 4.6, n), rng.uniform(-2.6, 3.0, n), rng.uniform(-3.8, 2.4, n)]
        self.a_vel = rng.normal(0.0, 0.016, (n, 3)) + np.array([0.0, 0.010, 0.0])
        big = rng.random(n) < 0.04
        self.a_size = np.where(big, rng.uniform(0.030, 0.060, n), rng.uniform(0.007, 0.016, n))
        self.a_soft = np.where(big, 0.75, 0.0)
        self.a_col = palette(rng, n)
        self.a_int = rng.uniform(0.35, 1.0, n) * np.where(big, 0.30, 1.0)
        self.a_tw = rng.uniform(1.2, 4.0, n)
        self.a_ph = rng.uniform(0.0, TAU, n)
        self.a_thr = rng.random(n)

        # dust gathered around the wings (rig space)
        n = 1100
        side = np.where(rng.random(n) < 0.5, -1.0, 1.0)
        r = np.abs(rng.normal(0.0, 0.55, n)) + 0.15
        ang = rng.uniform(-0.6, 1.9, n)
        self.g_base = np.c_[side * (0.15 + r * np.cos(ang) * 1.35), -0.20 + r * np.sin(ang) * 1.10 + 0.25,
                            rng.normal(0.0, 0.28, n)]
        self.g_vel = np.c_[side * rng.uniform(0.0, 0.03, n), rng.uniform(0.005, 0.03, n), rng.normal(0, 0.01, n)]
        self.g_size = rng.uniform(0.006, 0.014, n)
        self.g_col = palette(rng, n, (0.50, 0.38, 0.12))
        self.g_int = rng.uniform(0.35, 1.05, n)
        self.g_tw = rng.uniform(1.5, 5.0, n)
        self.g_ph = rng.uniform(0.0, TAU, n)
        self.g_thr = rng.random(n)

        # light trails that sweep up round the outside of each wing
        # (rig space, right wing; mirrored for the left)
        self.trails = [
            dict(c=(0.50, 0.36, 0.10), a=1.08, b=1.02, rz=0.00, zw=0.34, p0=-2.05, p1=1.35, w=1.25, arc=1.9, t0=12.3),
            dict(c=(0.42, 0.22, 0.08), a=0.92, b=0.76, rz=0.30, zw=0.30, p0=-2.30, p1=0.95, w=1.05, arc=1.6, t0=13.1),
            dict(c=(0.62, 0.48, -0.05), a=1.24, b=1.12, rz=-0.15, zw=0.30, p0=-1.85, p1=1.55, w=0.90, arc=1.5, t0=12.8),
        ]
        self.tn = 260
        nt = len(self.trails) * 2
        self.t_jit = rng.normal(0.0, 1.0, (nt, self.tn, 3))
        self.t_jit /= np.linalg.norm(self.t_jit, axis=-1, keepdims=True)
        self.t_jr = rng.uniform(0.2, 1.0, (nt, self.tn))
        self.t_col = np.stack([palette(rng, self.tn, (0.55, 0.33, 0.12)) for _ in range(nt)])
        self.t_fl = rng.uniform(0.0, TAU, (nt, self.tn))

        # specks shed by the two loops while they open (world space)
        n = 650
        self.s_t0 = np.sort(rng.uniform(10.5, 13.9, n))
        self.s_life = rng.uniform(2.2, 3.8, n)
        self.s_col = palette(rng, n, (0.45, 0.40, 0.15))
        self.s_int = rng.uniform(0.5, 1.2, n)
        self.s_size = rng.uniform(0.007, 0.015, n)
        self.s_speed = rng.uniform(0.10, 0.38, n)
        u = rng.uniform(0.0, TAU, n)
        v = np.where(rng.random(n) < 0.5, 0.0, math.pi)
        which = (rng.random(n) < 0.5).astype(int)
        self.s_p0 = np.zeros((n, 3))
        self.s_dir = np.zeros((n, 3))
        bins = np.round(self.s_t0 / 0.05).astype(int)
        for b in np.unique(bins):
            idx = np.where(bins == b)[0]
            tb = b * 0.05
            st = state(tb)
            blades = sculpture(st["k"], st["fan"], t=tb, flow=st["flow"], flap=st["flap"], rig=st["rig"])
            for j in (0, 1):
                ii = idx[which[idx] == j]
                if len(ii) == 0:
                    continue
                o, M, flow, thick, wp, km = blades[j]
                P = wing_surface(o, u[ii], v[ii], tb, flow, thick, wp, km)
                Pw = (M[:3, :3] @ P.T).T + M[:3, 3]
                ctr = M[:3, 3]
                self.s_p0[ii] = Pw
                d = Pw - ctr
                d /= np.maximum(np.linalg.norm(d, axis=-1, keepdims=True), 1e-6)
                d = d + rng.normal(0, 0.35, (len(ii), 3)) + np.array([0.0, 0.35, 0.0])
                self.s_dir[ii] = d / np.linalg.norm(d, axis=-1, keepdims=True)

    @staticmethod
    def _xf(M, P):
        return (M[:3, :3] @ P.T).T + M[:3, 3]

    def at(self, t, st):
        out = []

        def add(pos, size, col, inten, soft):
            m = inten > 1e-3
            if not np.any(m):
                return
            n = int(m.sum())
            arr = np.zeros((n, 9), np.float32)
            arr[:, 0:3] = pos[m]
            arr[:, 3] = size[m] if np.ndim(size) else size
            arr[:, 4:7] = col[m]
            arr[:, 7] = inten[m]
            arr[:, 8] = soft[m] if np.ndim(soft) else soft
            out.append(arr)

        tw = lambda f, p: 0.35 + 0.65 * (0.5 + 0.5 * np.sin(f * t + p)) ** 2

        # ambient field: a sprinkle from the start, fuller once the wings open
        dens = 0.10 if t < 4.6 else lerp(0.22, 0.85, smooth(10.8, 14.2, t))
        vis = np.clip((dens - self.a_thr) / 0.08, 0.0, 1.0)
        pos = self.a_pos + self.a_vel * t
        add(pos, self.a_size, self.a_col, self.a_int * vis * tw(self.a_tw, self.a_ph) * 0.75, self.a_soft)

        rig = st["rig"]
        # dust around the wings
        g = smooth(11.6, 14.6, t)
        if g > 0:
            vis = np.clip((g - self.g_thr) / 0.10, 0.0, 1.0)
            tt = max(0.0, t - 11.6)
            pos = self._xf(rig, self.g_base + self.g_vel * tt)
            add(pos, self.g_size, self.g_col, self.g_int * vis * tw(self.g_tw, self.g_ph) * 0.85, 0.0)

        # light trails sweeping up round the outside of each wing
        tr = smooth(12.2, 13.6, t)
        if tr > 0:
            f = np.arange(self.tn) / self.tn
            for i, d in enumerate(self.trails):
                if t < d["t0"]:
                    continue
                span = d["p1"] - d["p0"] + d["arc"]
                head = d["p0"] + ((t - d["t0"]) * d["w"]) % span
                phi = head - d["arc"] * f
                win = np.clip((phi - d["p0"]) / 0.45, 0, 1) * np.clip((d["p1"] - phi) / 0.45, 0, 1)
                c, sn = math.cos(d["rz"]), math.sin(d["rz"])
                grow = 0.72 + 0.28 * np.clip((phi - d["p0"]) / (d["p1"] - d["p0"]), 0, 1)  # opens as it rises
                ex, ey = d["a"] * grow * np.cos(phi), d["b"] * grow * np.sin(phi)
                loc = np.c_[d["c"][0] + c * ex - sn * ey, d["c"][1] + sn * ex + c * ey,
                            d["c"][2] + d["zw"] * np.sin(1.4 * phi + i)]
                for sd, sgn in enumerate((1.0, -1.0)):
                    j = i * 2 + sd
                    pp = loc.copy()
                    pp[:, 0] *= sgn
                    pp = pp + self.t_jit[j] * (0.006 + 0.07 * f[:, None] ** 1.6) * self.t_jr[j][:, None]
                    pp = self._xf(rig, pp)
                    inten = (1.0 - f) ** 1.4 * (0.6 + 0.4 * np.sin(9.0 * t + self.t_fl[j])) * 1.5 * tr * win
                    col = self.t_col[j].copy()
                    col[:10] = PALE
                    inten[:10] *= 1.6
                    add(pp, 0.013 * (1.0 - 0.5 * f), col, inten, 0.0)

        # specks shed by the loops
        tau = t - self.s_t0
        live = (tau > 0) & (tau < self.s_life)
        if np.any(live):
            te = 1.3 * (1.0 - np.exp(-np.clip(tau, 0, None) / 1.3))
            pos = self.s_p0 + self.s_dir * (self.s_speed * te)[:, None] + np.array([0.0, 0.03, 0.0]) * tau[:, None]
            env = np.clip(tau / 0.25, 0, 1) * np.clip(1.0 - tau / self.s_life, 0, 1) ** 1.5
            add(pos, self.s_size, self.s_col, self.s_int * env * live, 0.0)

        if not out:
            return None
        return np.concatenate(out, axis=0)


# ---------------------------------------------------------------- film
class Film:
    def __init__(self):
        self.r = TwinRenderer(W * SS, H * SS, nu=1500, nv=64, samples=4)
        self.p = Particles()

        # headline (fashion-magazine serif)
        self.f_head = font(FONT_SERIF, 96, weight=400, opsz=96)
        self.f_head_it = font(FONT_SERIF_IT, 96, weight=400, opsz=96)
        self.l1 = text_layer("The Future Is", self.f_head)
        self.l2 = text_layer("an Open Question.", self.f_head_it)
        self.head_x = 140
        self.base1, self.base2 = 520, 628
        self.asc, self.desc = self.f_head.getmetrics()

        # end line (the site's own sans, Manrope)
        self.f_line = font(FONT_SANS, 30, weight=500)
        self.line = text_layer("XYLab · CES 2027", self.f_line, tracking=0.22, fill=(222, 219, 232))
        self.line_y = 912.0

        # the real XYLab mark (used as is, only uniformly scaled)
        logo = Image.open(LOGO_PATH).convert("RGB")
        self.logo_center_src = ((69 + 887) / 2.0, (99 + 752) / 2.0)  # visual centre of the mark
        self.logo_scale = 0.19
        self.logo_pos = (960.0, 106.0)
        sw = int(round(logo.width * self.logo_scale))
        sh = int(round(logo.height * self.logo_scale))
        self.logo_arr = srgb_decode(np.asarray(logo.resize((sw, sh), Image.LANCZOS), dtype=np.float32) / 255.0)

    def render3d(self, t):
        st = state(t)
        blades = sculpture(st["k"], st["fan"], t=t, flow=st["flow"], flap=st["flap"], rig=st["rig"])
        parts = self.p.at(t, st)
        if parts is not None:
            parts = parts.copy()
            parts[:, 7] *= st["exposure"]
        img, glow = self.r.render(t, blades, st["eye"], st["target"], fov=st["fov"], shift=st["shift"],
                                  exposure=st["exposure"], violet=st["violet"], front=st["front"],
                                  particles=parts)
        img = downsample(img, SS)
        glow = downsample(glow, SS)
        # soft halo around the stardust (particles only)
        g4 = box_blur(downsample(glow, 4), 4)
        g2 = box_blur(downsample(glow, 2), 2)
        img = img + 1.6 * upsample(g4, W, H) + 0.7 * upsample(g2, W, H)
        return img

    def frame(self, t):
        img = self.render3d(t)

        # the real mark above the wings (pure black behind it, so 'lighten' places it exactly)
        la = smooth(14.9, 16.1, t)
        if la > 0.0:
            arr = self.logo_arr * la
            sh, sw = arr.shape[:2]
            cx, cy = self.logo_center_src
            x0 = int(round(self.logo_pos[0] - cx * self.logo_scale))
            y0 = int(round(self.logo_pos[1] - cy * self.logo_scale + lerp(6.0, 0.0, ease_out((t - 14.9) / 1.4))))
            xa, ya, xb, yb = max(0, x0), max(0, y0), min(W, x0 + sw), min(H, y0 + sh)
            img[ya:yb, xa:xb] = np.maximum(img[ya:yb, xa:xb], arr[ya - y0 : yb - y0, xa - x0 : xb - x0])

        out = srgb_encode(img)

        # headline
        out_fade = 1.0 - smooth(9.2, 9.85, t)
        drift = -10.0 * smooth(9.2, 9.85, t)
        for layer, base, start in ((self.l1, self.base1, 5.3), (self.l2, self.base2, 5.75)):
            if t < start:
                continue
            p = ease_out((t - start) / 1.0)
            dy = lerp(34.0, 0.0, p)
            op = smooth(start, start + 0.7, t) * out_fade
            if op <= 0.0:
                continue
            top = base - self.asc - 6
            bot = base + self.desc + 4
            mask = np.zeros((H, W), np.float32)
            mask[int(top) : int(bot)] = 1.0
            for k in range(8):
                yy = int(bot) + k
                if yy < H:
                    mask[yy] = 1.0 - (k + 1) / 9.0
            place(out, layer, self.head_x, base - self.asc + dy + drift, opacity=op, mask=mask)

        rl = ease_out((t - 5.1) / 1.1) * out_fade
        if rl > 0.0:
            ry = self.base1 - self.asc - 34 + int(round(drift))
            length = int(round(96 * ease_out((t - 5.1) / 1.1)))
            if length > 0:
                out[ry : ry + 2, self.head_x : self.head_x + length] = (
                    out[ry : ry + 2, self.head_x : self.head_x + length] * (1 - 0.55 * rl)
                    + np.array(INK, np.float32) / 255.0 * 0.55 * rl
                )

        # end line under the wings
        lo = smooth(15.6, 16.7, t)
        if lo > 0.0:
            lw = self.line["size"][0] - 48
            place(out, self.line, 960.0 - lw / 2.0, self.line_y + lerp(10.0, 0.0, ease_out((t - 15.6) / 1.2)),
                  opacity=lo * 0.92)

        # final fade to black
        out = out * (1.0 - smooth(19.25, 19.9, t))

        noise = (np.random.random((H, W, 1)) + np.random.random((H, W, 1)) - 1.0) / 255.0
        out = out + noise * (out > (1.5 / 255.0))
        return (np.clip(out, 0.0, 1.0) * 255.0 + 0.5).astype(np.uint8)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out")
    ap.add_argument("--cover")
    ap.add_argument("--cover-t", type=float, default=17.5)
    ap.add_argument("--check", nargs="+", help="DIR t1 t2 ... : write still frames only")
    args = ap.parse_args()
    np.random.seed(7)
    film = Film()

    if args.check:
        d = args.check[0]
        os.makedirs(d, exist_ok=True)
        for ts in args.check[1:]:
            t = float(ts)
            Image.fromarray(film.frame(t)).save(os.path.join(d, f"t{t:05.2f}.png"))
            print("still", t, flush=True)
        return

    if args.cover:
        Image.fromarray(film.frame(args.cover_t)).save(args.cover)

    if args.out:
        cmd = [
            "ffmpeg", "-y", "-loglevel", "error",
            "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
            "-vf", "scale=out_color_matrix=bt709:out_range=limited",
            "-c:v", "libx264", "-preset", "slow", "-crf", "15", "-pix_fmt", "yuv420p",
            "-profile:v", "high", "-colorspace", "bt709", "-color_primaries", "bt709",
            "-color_trc", "bt709", "-color_range", "tv", "-movflags", "+faststart",
            args.out,
        ]
        p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
        n = int(round(DURATION * FPS))
        for i in range(n):
            t = i / FPS
            p.stdin.write(film.frame(t).tobytes())
            if i % 30 == 0:
                print(f"frame {i}/{n}", flush=True)
        p.stdin.close()
        sys.exit(p.wait())


if __name__ == "__main__":
    main()
