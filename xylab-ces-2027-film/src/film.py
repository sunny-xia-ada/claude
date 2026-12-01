"""XYLab · CES 2027 — "The Future Is an Open Question."

Renders the short film frame by frame and pipes it to ffmpeg.

  shot 1  0.0 – 2.4 s   macro: light travelling along the chrome band
  shot 2  2.4 – 4.6 s   macro: the half twist, slow push in
  shot 3  4.6 – 10.9 s  the whole sculpture; headline in, headline out
  shot 4  10.9 – 18.0 s the real XYLab Möbius mark; "XYLab · CES 2027"

Usage (needs an OpenGL context, e.g. under xvfb-run):
  python film.py --out film.mp4 [--cover cover.png] [--check DIR t1 t2 ...]
"""
import argparse
import math
import os
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

from ribbon import RibbonRenderer

HERE = os.path.dirname(os.path.abspath(__file__))
W, H, FPS = 1920, 1080, 30
DURATION = 18.0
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


def srgb_encode(x):
    x = np.clip(x, 0.0, 1.0)
    return np.where(x <= 0.0031308, 12.92 * x, 1.055 * np.power(x, 1.0 / 2.4) - 0.055)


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
    """Render text to a float RGBA layer (premultiplied alpha in [0,1])."""
    if tracking == 0.0:
        l, t, r, b = fnt.getbbox(txt)
        w, h = r - l + 2 * pad, b - t + 2 * pad
        im = Image.new("L", (w, h), 0)
        ImageDraw.Draw(im).text((pad - l, pad - t), txt, font=fnt, fill=255)
        origin = (pad - l, pad - t)
    else:
        # manual letter spacing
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
    """Alpha-composite a text layer whose text origin lands at (x, y).
    Fractional positions are honoured with a bilinear shift."""
    if opacity <= 0.0:
        return
    a = layer["alpha"]
    ox, oy = layer["origin"]
    fx, fy = x - ox, y - oy
    ix, iy = int(math.floor(fx)), int(math.floor(fy))
    dx, dy = fx - ix, fy - iy
    # bilinear sub-pixel shift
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


# ---------------------------------------------------------------- film
class Film:
    def __init__(self):
        self.r = RibbonRenderer(W * SS, H * SS, nu=1800, nv=96, samples=4)

        # --- headline (fashion-magazine serif) ---
        self.f_head = font(FONT_SERIF, 96, weight=400, opsz=96)
        self.f_head_it = font(FONT_SERIF_IT, 96, weight=400, opsz=96)
        self.l1 = text_layer("The Future Is", self.f_head)
        self.l2 = text_layer("an Open Question.", self.f_head_it)
        self.head_x = 140
        self.base1, self.base2 = 520, 628  # baselines
        asc, desc = self.f_head.getmetrics()
        self.asc, self.desc = asc, desc

        # --- end line (the site's own sans, Manrope) ---
        self.f_line = font(FONT_SANS, 30, weight=500)
        self.line = text_layer("XYLab · CES 2027", self.f_line, tracking=0.22, fill=(222, 219, 232))

        # --- the real XYLab mark (used as is, only uniformly scaled) ---
        logo = Image.open(LOGO_PATH).convert("RGB")
        self.logo_src = logo
        self.logo_center_src = ((69 + 887) / 2.0, (99 + 752) / 2.0)  # visual centre of the mark
        self.logo_scale = 0.72
        self.logo_pos = (960.0, 468.0)

    # camera / object per shot -------------------------------------------
    def shot_params(self, t):
        R = self.r
        if t < 2.4:  # shot 1: macro, a chrome edge against black, light travelling
            s = t / 2.4
            az, el, d = lerp(0.84, 1.00, s), lerp(-0.33, -0.30, s), lerp(2.08, 1.96, s)
            target = (0.3, 0.5, 0.4)
            model = R._rot((0.25, 1, 0.15), 0.10 * t + 0.30) @ R._rot((1, 0, 0), -1.15)
            shift, fov = (0.0, 0.0), 26.0
            exposure = smooth(0.0, 1.1, t)
        elif t < 4.6:  # shot 2: macro across the band, slow push
            s = (t - 2.4) / 2.2
            az, el, d = lerp(1.32, 1.45, s), lerp(0.07, 0.04, s), lerp(2.80, 2.45, ease_in_out(s))
            target = (0.0, 0.0, 0.85)
            model = R._rot((0.25, 1, 0.15), 0.10 * t + 1.20) @ R._rot((1, 0, 0), -1.15)
            shift, fov = (0.0, 0.0), 26.0
            exposure = 1.0
        else:  # shot 3: the whole sculpture, floating right of centre
            s = (t - 4.6) / 6.3
            az, el, d = lerp(0.40, 0.70, s), lerp(0.44, 0.36, s), lerp(7.3, 6.8, ease_in_out(s))
            target = (0.0, 0.0, 0.0)
            model = R._rot((0.25, 1, 0.15), 0.12 * t) @ R._rot((1, 0, 0), -1.15)
            # sculpture sits right while the headline is up, then drifts to centre
            k = smooth(9.75, 10.9, t)
            shift, fov = (lerp(0.47, 0.10, k), -0.02), 28.0
            exposure = 1.0 - smooth(10.0, 10.9, t)
        eye = (
            target[0] + d * math.cos(el) * math.sin(az),
            target[1] + d * math.sin(el),
            target[2] + d * math.cos(el) * math.cos(az),
        )
        return eye, target, model, fov, shift, exposure

    def render3d(self, t):
        eye, target, model, fov, shift, exposure = self.shot_params(t)
        if exposure <= 0.0:
            return np.zeros((H, W, 3), np.float32)
        img = self.r.render(t, eye, target, model, fov=fov, shift=shift, exposure=exposure)
        # box-downsample the supersampled frame (display-linear)
        img = img.reshape(H, SS, W, SS, 3).mean(axis=(1, 3))
        return img

    # logo end card -------------------------------------------------------
    def logo_layer(self, t):
        a = smooth(10.85, 12.0, t)
        if a <= 0.0:
            return None, 0.0
        scale = self.logo_scale * lerp(0.965, 1.0, ease_out((t - 10.85) / 6.0))
        sw = max(1, int(round(self.logo_src.width * scale)))
        sh = max(1, int(round(self.logo_src.height * scale)))
        im = self.logo_src.resize((sw, sh), Image.LANCZOS)
        arr = srgb_decode(np.asarray(im, dtype=np.float32) / 255.0)
        # soft sheen of light passing across the chrome (11.8 – 13.8 s)
        sp = (t - 11.8) / 2.0
        if 0.0 < sp < 1.0:
            yy, xx = np.mgrid[0:sh, 0:sw].astype(np.float32)
            # along the mark's long diagonal (lower left -> upper right)
            u = (xx / sw) * 0.75 - (yy / sh) * 0.55
            c = lerp(-0.70, 0.95, ease_in_out(sp))
            band = np.exp(-((u - c) / 0.11) ** 2) * math.sin(math.pi * sp)
            arr = arr + 0.80 * band[..., None] * arr * (1.0 - arr)
        cx_src, cy_src = self.logo_center_src
        x0 = self.logo_pos[0] - cx_src * (sw / self.logo_src.width)
        y0 = self.logo_pos[1] - cy_src * (sh / self.logo_src.height)
        return (arr, int(round(x0)), int(round(y0))), a

    def frame(self, t):
        img = self.render3d(t) if t < 11.0 else np.zeros((H, W, 3), np.float32)

        # logo (pure-black background, so 'lighten' places it exactly)
        lg, la = self.logo_layer(t)
        if lg is not None:
            arr, x0, y0 = lg
            h, w = arr.shape[:2]
            xa, ya = max(0, x0), max(0, y0)
            xb, yb = min(W, x0 + w), min(H, y0 + h)
            sub = arr[ya - y0 : yb - y0, xa - x0 : xb - x0] * la
            img[ya:yb, xa:xb] = np.maximum(img[ya:yb, xa:xb], sub)

        out = srgb_encode(img)  # to display sRGB for text compositing

        # headline
        def line_in(start):
            p = ease_out((t - start) / 1.0)
            return p, lerp(34.0, 0.0, p)

        out_fade = 1.0 - smooth(9.2, 9.85, t)
        drift = -10.0 * smooth(9.2, 9.85, t)
        for layer, base, start in ((self.l1, self.base1, 5.3), (self.l2, self.base2, 5.75)):
            if t < start:
                continue
            p, dy = line_in(start)
            op = smooth(start, start + 0.7, t) * out_fade
            if op <= 0.0:
                continue
            # reveal mask: the line rises out of an invisible edge under it
            top = base - self.asc - 6
            bot = base + self.desc + 4
            mask = np.zeros((H, W), np.float32)
            mask[int(top):int(bot)] = 1.0
            for k in range(8):  # soft lower edge
                yy = int(bot) + k
                if yy < H:
                    mask[yy] = 1.0 - (k + 1) / 9.0
            yb = base - self.asc + dy + drift
            place(out, layer, self.head_x, yb, opacity=op, mask=mask)

        # hairline rule above the headline (draws in from the left)
        rl = ease_out((t - 5.1) / 1.1) * out_fade
        if rl > 0.0:
            ry = self.base1 - self.asc - 34 + int(round(drift))
            length = int(round(96 * ease_out((t - 5.1) / 1.1)))
            if length > 0:
                out[ry : ry + 2, self.head_x : self.head_x + length] = (
                    out[ry : ry + 2, self.head_x : self.head_x + length] * (1 - 0.55 * rl)
                    + np.array(INK, np.float32) / 255.0 * 0.55 * rl
                )

        # end line under the mark
        lo = smooth(12.8, 13.8, t)
        if lo > 0.0:
            lw = self.line["size"][0] - 48
            lx = 960.0 - lw / 2.0
            ly = 790.0 + lerp(10.0, 0.0, ease_out((t - 12.8) / 1.2))
            place(out, self.line, lx, ly, opacity=lo * 0.92)

        # final fade to black
        fade = 1.0 - smooth(17.3, 18.0, t)
        out = out * fade

        # gentle dither on non-black pixels to avoid banding in the chrome
        noise = (np.random.random((H, W, 1)) + np.random.random((H, W, 1)) - 1.0) / 255.0
        out = out + noise * (out > (1.5 / 255.0))
        return (np.clip(out, 0.0, 1.0) * 255.0 + 0.5).astype(np.uint8)


def srgb_decode(x):
    return np.where(x <= 0.04045, x / 12.92, ((x + 0.055) / 1.055) ** 2.4)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out")
    ap.add_argument("--cover")
    ap.add_argument("--cover-t", type=float, default=8.2)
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
