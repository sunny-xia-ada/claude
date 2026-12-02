"""Shared drawing core for the XYLab talk opening.

Frames are built in display (sRGB) space as float32 arrays:
  base -> stardust cores -> panels (cairo, 'over') -> neon line art (cairo, added)
  -> soft glow from lines, stardust and text -> text on top -> grade.
"""
import math
import os

import cairocffi as cairo
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1920, 1080, 30
HERE = os.path.dirname(os.path.abspath(__file__))


def hexc(h):
    h = h.lstrip("#")
    return np.array([int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4)], np.float32)


# deck palette (read from the talk deck)
BG = hexc("0A0A0C")
PURPLE = hexc("7B5FD6")
DEEP = hexc("5E47B0")
MID = hexc("9A84E6")
LIGHT = hexc("C4B0F0")
PALE = hexc("D9CFFB")
GREY = hexc("A9ADB9")
INK = hexc("E6E8EE")
PANEL = hexc("2A2142")
DARK = hexc("15151A")
WHITE = np.array([1.0, 1.0, 1.0], np.float32)

TAU = 2.0 * math.pi


# ---------------------------------------------------------------- easing
def clamp01(x):
    return max(0.0, min(1.0, x))


def smooth(a, b, x):
    if b == a:
        return float(x >= b)
    t = clamp01((x - a) / (b - a))
    return t * t * (3.0 - 2.0 * t)


def ease_out(t):
    t = clamp01(t)
    return 1.0 - (1.0 - t) ** 3


def ease_out_quint(t):
    t = clamp01(t)
    return 1.0 - (1.0 - t) ** 5


def ease_in(t):
    t = clamp01(t)
    return t ** 3


def ease_in_out(t):
    t = clamp01(t)
    return t * t * t * (t * (6.0 * t - 15.0) + 10.0)


def ease_out_back(t, s=1.6):
    t = clamp01(t) - 1.0
    return 1.0 + t * t * ((s + 1.0) * t + s)


def lerp(a, b, t):
    return a + (b - a) * t


def window(t, a, b, fin=0.35, fout=0.35):
    """1 inside [a, b], with smooth fades of fin / fout seconds."""
    return smooth(a, a + fin, t) * (1.0 - smooth(b - fout, b, t))


# ---------------------------------------------------------------- fonts
NOTO_DIR = "/usr/share/fonts/opentype/noto"
NOTO = {w: os.path.join(NOTO_DIR, f"NotoSansCJK-{n}.ttc") for w, n in
        [("thin", "Thin"), ("light", "Light"), ("demilight", "DemiLight"), ("regular", "Regular"),
         ("medium", "Medium"), ("bold", "Bold"), ("black", "Black")]}
MANROPE = os.path.join(HERE, "fonts", "Manrope-VF.ttf")
_fonts = {}


def cjk(size, weight="bold"):
    key = ("cjk", size, weight)
    if key not in _fonts:
        _fonts[key] = ImageFont.truetype(NOTO[weight], size, index=2)  # index 2 = SC
    return _fonts[key]


def num(size, weight=700):
    key = ("num", size, weight)
    if key not in _fonts:
        f = ImageFont.truetype(MANROPE, size)
        f.set_variation_by_axes([weight])
        _fonts[key] = f
    return _fonts[key]


# ---------------------------------------------------------------- text
class Glyph:
    __slots__ = ("alpha", "ox", "oy", "adv", "color")


_glyphs = {}


def glyph(ch, fnt, color):
    key = (ch, id(fnt))
    g = _glyphs.get(key)
    if g is None:
        asc, desc = fnt.getmetrics()
        pad = max(4, fnt.size // 6)
        l, t, r, b = fnt.getbbox(ch, anchor="ls")
        w = max(1, r - l) + 2 * pad
        h = max(1, b - t) + 2 * pad
        im = Image.new("L", (w, h), 0)
        ImageDraw.Draw(im).text((pad - l, pad - t), ch, font=fnt, fill=255, anchor="ls")
        g = Glyph()
        g.alpha = np.asarray(im, np.float32) / 255.0
        g.ox, g.oy = pad - l, pad - t  # pen origin (baseline) inside the glyph image
        g.adv = fnt.getlength(ch)
        _glyphs[key] = g
    out = Glyph()
    out.alpha, out.ox, out.oy, out.adv = g.alpha, g.ox, g.oy, g.adv
    out.color = np.asarray(color, np.float32)
    return out


class Line:
    """A line of text as positioned glyphs. segments: [(text, font, color), ...]"""

    def __init__(self, segments, tracking=0.0):
        self.glyphs = []
        x = 0.0
        self.asc = 0
        self.desc = 0
        for text, fnt, color in segments:
            a, d = fnt.getmetrics()
            self.asc, self.desc = max(self.asc, a), max(self.desc, d)
            for ch in text:
                g = glyph(ch, fnt, color)
                self.glyphs.append((x, g))
                x += g.adv + tracking * fnt.size
            if text:
                x -= 0  # keep tracking after each segment (segments run on)
        last_track = tracking * segments[-1][1].size if segments and segments[-1][0] else 0.0
        self.width = x - last_track
        self.cap = self.asc * 0.72  # approximate cap/ideograph height above baseline

    def __len__(self):
        return len(self.glyphs)


def blit(img, alpha, color, x, y, opacity=1.0, mode="over"):
    """Composite an alpha map whose top-left lands at (x, y) (fractional allowed)."""
    if opacity <= 0.002:
        return
    ix, iy = int(math.floor(x)), int(math.floor(y))
    dx, dy = x - ix, y - iy
    a = alpha
    if dx > 0.01 or dy > 0.01:
        a2 = np.zeros((a.shape[0] + 1, a.shape[1] + 1), np.float32)
        a2[:-1, :-1] += a * (1 - dx) * (1 - dy)
        a2[:-1, 1:] += a * dx * (1 - dy)
        a2[1:, :-1] += a * (1 - dx) * dy
        a2[1:, 1:] += a * dx * dy
        a = a2
    h, w = a.shape
    x0, y0 = max(ix, 0), max(iy, 0)
    x1, y1 = min(ix + w, W), min(iy + h, H)
    if x1 <= x0 or y1 <= y0:
        return
    sub = a[y0 - iy:y1 - iy, x0 - ix:x1 - ix, None] * opacity
    if mode == "over":
        img[y0:y1, x0:x1] = img[y0:y1, x0:x1] * (1 - sub) + color * sub
    else:
        img[y0:y1, x0:x1] += color * sub


def draw_line(fr, line, x, y, anchor="l", opacity=1.0, per_char=None, glow=0.0):
    """Queue a text line on frame fr. (x, y) is the baseline point; anchor l / c / r.
    per_char(i, n) -> (opacity, dx, dy) animates characters."""
    if opacity <= 0.002:
        return
    if anchor == "c":
        x -= line.width / 2.0
    elif anchor == "r":
        x -= line.width
    n = len(line.glyphs)
    for i, (gx, g) in enumerate(line.glyphs):
        o, ddx, ddy = (1.0, 0.0, 0.0) if per_char is None else per_char(i, n)
        o *= opacity
        if o <= 0.002:
            continue
        fr.text.append((g.alpha, g.color, x + gx + ddx - g.ox, y + ddy - g.oy, o, glow))


def reveal_chars(t, start, step=0.045, dur=0.5, rise=26.0):
    """Per-character rise-and-fade reveal starting at `start`."""
    def f(i, n):
        p = (t - start - i * step) / dur
        if p <= 0:
            return 0.0, 0.0, rise
        e = ease_out(p)
        return smooth(0, 0.6, p), 0.0, (1 - e) * rise
    return f


def hide_chars(t, start, step=0.02, dur=0.35, lift=-18.0):
    def f(i, n):
        p = (t - start - i * step) / dur
        if p <= 0:
            return 1.0, 0.0, 0.0
        return 1.0 - smooth(0, 1, p), 0.0, ease_in(p) * lift
    return f


def chain(*fns):
    def f(i, n):
        o, dx, dy = 1.0, 0.0, 0.0
        for fn in fns:
            a, b, c = fn(i, n)
            o, dx, dy = o * a, dx + b, dy + c
        return o, dx, dy
    return f


# ---------------------------------------------------------------- glow helpers
def box_blur(a, r, passes=3):
    for _ in range(passes):
        c = np.cumsum(np.pad(a, ((0, 0), (r + 1, r), (0, 0)), mode="edge"), axis=1)
        a = (c[:, 2 * r + 1:] - c[:, :-2 * r - 1]) / (2 * r + 1)
        c = np.cumsum(np.pad(a, ((r + 1, r), (0, 0), (0, 0)), mode="edge"), axis=0)
        a = (c[2 * r + 1:] - c[:-2 * r - 1]) / (2 * r + 1)
    return a


def downsample(a, f):
    h, w = a.shape[0] // f, a.shape[1] // f
    return a[:h * f, :w * f].reshape(h, f, w, f, -1).mean(axis=(1, 3))


def upsample(a, w, h):
    chans = [np.asarray(Image.fromarray(np.ascontiguousarray(a[..., c]), "F").resize((w, h), Image.BILINEAR))
             for c in range(a.shape[2])]
    return np.stack(chans, axis=-1)


# ---------------------------------------------------------------- cairo
def new_layer():
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    c = cairo.Context(s)
    c.set_line_cap(cairo.LINE_CAP_ROUND)
    c.set_line_join(cairo.LINE_JOIN_ROUND)
    return s, c


def layer_np(surf):
    """Premultiplied RGB and alpha (float32) from an ARGB32 cairo surface."""
    surf.flush()
    buf = np.ndarray((H, surf.get_stride() // 4, 4), np.uint8, surf.get_data())[:, :W]
    a = buf[..., 3].astype(np.float32) / 255.0
    rgb = buf[..., 2::-1].astype(np.float32) / 255.0  # BGRA -> RGB
    return rgb, a


def rgba(c, col, a=1.0):
    c.set_source_rgba(float(col[0]), float(col[1]), float(col[2]), float(a))


# ---------------------------------------------------------------- frame
class Frame:
    def __init__(self, base=None):
        self.img = np.empty((H, W, 3), np.float32)
        if base is None:
            self.img[:] = BG
        else:
            self.img[:] = base
        self.Ss, self.S = new_layer()   # panels / fills (over)
        self.Gs, self.G = new_layer()   # neon line art (added, glows)
        self.P = np.zeros((H, W, 3), np.float32)  # stardust cores (added, glows)
        self.text = []
        self.glow = 1.0
        self.fade = 1.0
        self.flash = 0.0
        self.flash_col = PALE
        self.used_S = False
        self.used_G = False

    def finish(self, grain=True):
        img = self.img
        img += self.P
        if self.used_S:
            rgb, a = layer_np(self.Ss)
            img *= (1.0 - a[..., None])
            img += rgb
        src = self.P
        if self.used_G:
            rgb, _ = layer_np(self.Gs)
            img += rgb
            src = src + rgb
        # text glow sources
        tg = None
        for alpha, color, x, y, o, gl in self.text:
            if gl > 0:
                if tg is None:
                    tg = np.zeros((H, W, 3), np.float32)
                blit(tg, alpha, color, x, y, o * gl, mode="add")
        if tg is not None:
            src = src + tg
        if self.glow > 0 and (self.used_G or tg is not None or self.P.any()):
            g4 = box_blur(downsample(src, 4), 3)
            g8 = box_blur(downsample(src, 8), 5)
            img += self.glow * (0.95 * upsample(g4, W, H) + 0.85 * upsample(g8, W, H))
        for alpha, color, x, y, o, gl in self.text:
            blit(img, alpha, color, x, y, o, mode="over")
        if self.flash > 0:
            img += self.flash * self.flash_col
        img *= self.fade
        # soft shoulder so bright glows roll off instead of clipping hard
        hi = img > 0.85
        if hi.any():
            img[hi] = 0.85 + 0.15 * np.tanh((img[hi] - 0.85) / 0.15)
        if grain:
            n = (np.random.random((H, W, 1)) + np.random.random((H, W, 1)) - 1.0).astype(np.float32) / 255.0
            img += n * (img > (1.5 / 255.0))
        return (np.clip(img, 0.0, 1.0) * 255.0 + 0.5).astype(np.uint8)


# ---------------------------------------------------------------- stardust
class Stardust:
    """Drifting violet stardust in screen space with parallax depth."""

    def __init__(self, n=2600, seed=5):
        r = np.random.default_rng(seed)
        self.n = n
        self.x = r.uniform(0, W, n)
        self.y = r.uniform(0, H, n)
        self.z = r.uniform(0.15, 1.0, n) ** 1.6       # depth: 1 near, small far
        self.vx = r.normal(0, 4.0, n)
        self.vy = r.normal(-6.0, 3.0, n)
        self.tw = r.uniform(0.8, 3.5, n)
        self.ph = r.uniform(0, TAU, n)
        self.thr = r.random(n)
        pick = r.choice(3, n, p=(0.45, 0.40, 0.15))
        cols = np.stack([MID * 1.05, LIGHT, PALE])
        self.col = cols[pick] * r.uniform(0.8, 1.1, (n, 1)).astype(np.float32)
        self.big = r.random(n) < 0.035

    def positions(self, t, drift=1.0, cx=W / 2, cy=H / 2):
        x = (self.x + (self.vx * t * drift) * (0.4 + self.z)) % (W + 40) - 20
        y = (self.y + (self.vy * t * drift) * (0.4 + self.z)) % (H + 40) - 20
        return x, y

    def draw(self, fr, t, density=0.5, gain=1.0, warp=0.0, warp_c=(W / 2, H / 2), push=0.0):
        """density 0..1 picks how many particles show; warp > 0 streaks them radially."""
        if gain <= 0 or density <= 0:
            return
        x, y = self.positions(t)
        if push:  # radial zoom (fly-through)
            cx, cy = warp_c
            k = 1.0 + push * (0.3 + self.z)
            x = cx + (x - cx) * k
            y = cy + (y - cy) * k
        vis = np.clip((density - self.thr) / 0.08, 0, 1)
        tw = 0.35 + 0.65 * (0.5 + 0.5 * np.sin(self.tw * t + self.ph)) ** 2
        inten = vis * tw * (0.25 + 0.75 * self.z) * gain
        m = (inten > 0.01) & (x > 1) & (x < W - 2) & (y > 1) & (y < H - 2)
        if warp > 0:
            cx, cy = warp_c
            c = fr.G
            fr.used_G = True
            c.set_line_cap(cairo.LINE_CAP_ROUND)
            for i in np.nonzero(m)[0]:
                dx, dy = x[i] - cx, y[i] - cy
                d = math.hypot(dx, dy) + 1e-3
                L = warp * (0.3 + self.z[i]) * d * 0.35
                c.set_line_width(0.8 + 1.6 * self.z[i])
                rgba(c, self.col[i], min(1.0, inten[i] * 0.9))
                c.move_to(x[i], y[i])
                c.line_to(x[i] - dx / d * L, y[i] - dy / d * L)
                c.stroke()
            return
        xs, ys, it, col, big = x[m], y[m], inten[m], self.col[m], self.big[m]
        splat(fr.P, xs, ys, (it * 0.95)[:, None] * col)
        if big.any():  # a few larger soft stars
            for ox, oy, w in ((1, 0, 0.5), (-1, 0, 0.5), (0, 1, 0.5), (0, -1, 0.5)):
                splat(fr.P, xs[big] + ox, ys[big] + oy, (it[big] * w)[:, None] * col[big])


def splat(P, x, y, val):
    """Bilinear point splat of colours val (n, 3) into P."""
    ix = np.floor(x).astype(np.int64)
    iy = np.floor(y).astype(np.int64)
    fx = (x - ix).astype(np.float32)[:, None]
    fy = (y - iy).astype(np.float32)[:, None]
    ok = (ix >= 0) & (iy >= 0) & (ix < W - 1) & (iy < H - 1)
    ix, iy, fx, fy, val = ix[ok], iy[ok], fx[ok], fy[ok], val[ok]
    flat = P.reshape(-1, 3)
    for ddx, ddy, w in ((0, 0, (1 - fx) * (1 - fy)), (1, 0, fx * (1 - fy)), (0, 1, (1 - fx) * fy), (1, 1, fx * fy)):
        idx = (iy + ddy) * W + (ix + ddx)
        np.add.at(flat, idx, val * w)
