"""XYLab · CES 2027 — extended one-minute cut.

Keeps the original opening (0 – 10.9 s) and the original logo end card
(last 7.15 s) exactly as in film.py, and inserts between them:

  10.9 – 15.4 s  the band up close: "No front. No back." /
                 "Infinite possibility. Continuous growth."
  15.4 – 30.0 s  two Möbius loops split apart and open into a pair of wings:
                 "Two loops, two wings." / "Made for flight."
                 "Not an endless loop, but two systems that connect,
                  feed back and evolve together."
                 Human / AI · Cognition / Practice · Reason / Emotion ·
                 AI Builder / Dancer
  30.0 – 52.85 s five XYLab projects, one after another, the wings on the right
  52.85 – 60.0 s the original end card (XYLab mark, "XYLab · CES 2027")

Usage (needs an OpenGL context, e.g. under xvfb-run):
  python film60.py --out film.mp4 [--cover cover.png] [--range F0 F1]
  python film60.py --check DIR t1 t2 ...
"""
import argparse
import math
import os
import subprocess
import sys

import numpy as np
import moderngl
from PIL import Image

import film as F
from film import (W, H, FPS, SS, INK, FONT_SERIF, FONT_SERIF_IT, FONT_SANS,
                  font, text_layer, place, smooth, ease_out, ease_in_out, lerp,
                  srgb_encode)
from ribbon import RibbonRenderer

DURATION = 60.0
T_A, T_B, T_C, T_END = 10.9, 15.4, 30.0, 52.85
SHIFT = T_END - 10.85  # original end card starts at 10.85 s in film.py

PROJECTS = [
    ("Causal Lab",
     "Ada Causal Lab: causal inference, retail strategy and measuring "
     "incremental business impact."),
    ("Decision Studio",
     "Interactive business decision simulations, and the mechanics of how "
     "consumers and merchants decide."),
    ("AI Business Issues",
     "Real business case studies that train business judgment and "
     "decision-making."),
    ("Personal AI",
     "A personal AI workbench for learning and content creation: business "
     "podcasts, research and e-magazines."),
    ("Fashion Ecosystem",
     "A multi-agent fashion lifestyle ecosystem: e-wardrobe, K-pop outfit "
     "tracking, event radar, Loopy and a resale assistant."),
]
PAIRS = [("Human", "AI"), ("Cognition", "Practice"), ("Reason", "Emotion"),
         ("AI Builder", "Dancer")]
SLOT = (T_END - T_C) / len(PROJECTS)


class MultiRibbon(RibbonRenderer):
    """Same renderer, but can draw the band several times (e.g. mirrored)."""

    def render_multi(self, t, eye, target, models, fov=28.0, shift=(0.0, 0.0), exposure=1.0):
        self.vbo.write(self._mesh(t).tobytes())
        view = self._look_at(eye, target)
        proj = self._persp(fov, self.w / self.h, 0.05, 50.0, *shift)
        self.prog["u_cam"].value = tuple(float(a) for a in eye)
        self.prog["u_exposure"].value = float(exposure)
        self.msfbo.use()
        self.ctx.clear(0.0, 0.0, 0.0, 1.0)
        self.ctx.enable(moderngl.DEPTH_TEST)
        for model in models:
            mvp = proj @ view @ model
            self.prog["u_mvp"].write(mvp.T.astype("f4").tobytes())
            self.prog["u_model"].write(model.T.astype("f4").tobytes())
            self.vao.render(moderngl.TRIANGLES)
        self.ctx.copy_framebuffer(self.fbo, self.msfbo)
        raw = self.fbo.read(components=4, dtype="f2")
        img = np.frombuffer(raw, dtype=np.float16).reshape(self.h, self.w, 4)[::-1, :, :3]
        return img.astype(np.float32)


F.RibbonRenderer = MultiRibbon  # Film() builds its renderer from this name


def T(x, y, z):
    m = np.eye(4)
    m[:3, 3] = (x, y, z)
    return m


def S(x, y, z):
    return np.diag([x, y, z, 1.0])


MIRROR = S(-1.0, 1.0, 1.0)


def wrap(txt, fnt, width):
    words, lines, cur = txt.split(), [], ""
    for w in words:
        trial = (cur + " " + w).strip()
        if fnt.getlength(trial) <= width or not cur:
            cur = trial
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


class Film60(F.Film):
    def __init__(self):
        super().__init__()
        self.end_mode = False
        self.f_big = font(FONT_SERIF, 76, weight=400, opsz=76)
        self.f_big_it = font(FONT_SERIF_IT, 76, weight=400, opsz=76)
        self.f_mid = font(FONT_SERIF, 60, weight=400, opsz=60)
        self.f_mid_it = font(FONT_SERIF_IT, 60, weight=400, opsz=60)
        self.f_pair = font(FONT_SERIF, 54, weight=400, opsz=54)
        self.f_pair_it = font(FONT_SERIF_IT, 54, weight=400, opsz=54)
        self.f_name = font(FONT_SERIF, 92, weight=400, opsz=92)
        self.f_desc = font(FONT_SANS, 32, weight=400)
        self.f_idx = font(FONT_SANS, 22, weight=500)

        def layers(specs):
            return [(text_layer(s, f), f.getlength(s)) for s, f in specs]

        self.txt_a = layers([("No front. No back.", self.f_big),
                             ("Infinite possibility. Continuous growth.", self.f_mid_it)])
        self.txt_b1 = layers([("Two loops, two wings.", self.f_big),
                              ("Made for flight.", self.f_big_it)])
        self.txt_b2 = layers([("Not an endless loop,", self.f_mid),
                              ("but two systems that connect,", self.f_mid_it),
                              ("feed back and evolve together.", self.f_mid_it)])
        self.txt_pairs = [layers([(l, self.f_pair), (r, self.f_pair_it)]) for l, r in PAIRS]
        self.proj = []
        for i, (name, desc) in enumerate(PROJECTS):
            idx = text_layer(f"{i + 1:02d} / {len(PROJECTS):02d}", self.f_idx,
                             tracking=0.22, fill=(190, 184, 210))
            nm = text_layer(name, self.f_name)
            ds = [text_layer(s, self.f_desc, fill=(214, 211, 226))
                  for s in wrap(desc, self.f_desc, 760)]
            self.proj.append((idx, nm, ds))

    # ------------------------------------------------------------ cameras
    def wings(self, t, spread):
        """Model matrices for the two loops. spread 0: one on top of the
        other at the centre; 1: open wings."""
        R = self.r
        flap = 0.055 * math.sin(2.0 * math.pi * (t - T_B) / 3.6) * spread
        local = (R._rot((0, 1, 0), lerp(0.0, 0.32, spread))
                 @ R._rot((0, 0, 1), lerp(0.0, 0.58, spread) + flap)
                 @ T(lerp(0.0, 1.45, spread), 0.0, 0.0)
                 @ S(lerp(1.0, 1.45, spread), lerp(1.0, 0.66, spread), 1.0)
                 @ R._rot((1, 0, 0), lerp(-1.15, -0.42, spread))
                 @ R._rot((0, 0, 1), 0.10 * t))
        group = R._rot((0, 1, 0), 0.10 * math.sin(0.21 * t)) @ R._rot((1, 0, 0), 0.10)
        return [group @ local, group @ MIRROR @ local]

    def new_shot(self, t):
        R = self.r
        if t < T_B:  # A: the band up close
            s = (t - T_A) / (T_B - T_A)
            az, el, d = lerp(-0.55, -0.35, s), lerp(0.22, 0.16, s), lerp(2.9, 2.5, ease_in_out(s))
            target = (0.0, 0.0, 0.85)
            models = [R._rot((0.25, 1, 0.15), 0.10 * t + 2.4) @ R._rot((1, 0, 0), -1.15)]
            shift, fov = (0.0, 0.14), 26.0
            exposure = smooth(T_A, T_A + 0.9, t) * (1.0 - smooth(T_B - 0.6, T_B, t))
        else:  # B and C: the pair of wings
            spread = ease_in_out((t - T_B - 0.3) / 2.8)
            models = self.wings(t, spread)
            target = (0.0, 0.25, 0.0)
            # B: centred, slow pull back; C: wings to the right of the text
            d = lerp(9.5, 12.5, ease_in_out((t - T_B) / (T_C - T_B)))
            d = lerp(d, 14.0, smooth(T_C - 0.6, T_C + 0.6, t))
            az, el = 0.0, 0.05
            kr = smooth(T_C - 0.6, T_C + 0.6, t)          # move right for the projects
            kc = smooth(T_END - 1.15, T_END, t)           # drift back to centre at the end
            sx = lerp(0.0, 0.50, kr)
            sx = lerp(sx, 0.10, kc)
            sy = lerp(-0.22, -0.02, kr)
            shift, fov = (sx, sy), 28.0
            exposure = smooth(T_B, T_B + 0.8, t) * (1.0 - smooth(T_END - 0.9, T_END, t))
        eye = (target[0] + d * math.cos(el) * math.sin(az),
               target[1] + d * math.sin(el),
               target[2] + d * math.cos(el) * math.cos(az))
        return eye, target, models, fov, shift, exposure

    def render3d(self, t):
        if self.end_mode:
            return np.zeros((H, W, 3), np.float32)
        return super().render3d(t)

    def logo_layer(self, t):
        if not self.end_mode:
            return None, 0.0
        return super().logo_layer(t)

    # ------------------------------------------------------------ text
    def put(self, out, lay, x, top, t, start, end, rise=26.0, alpha=1.0):
        layer, _ = lay
        op = smooth(start, start + 0.7, t) * (1.0 - smooth(end - 0.5, end, t)) * alpha
        if op <= 0.0:
            return
        dy = lerp(rise, 0.0, ease_out((t - start) / 1.0)) - 8.0 * smooth(end - 0.5, end, t)
        place(out, layer, x, top + dy, opacity=op)

    def centred(self, out, lays, tops, starts, end, t):
        for lay, top, st in zip(lays, tops, starts):
            self.put(out, lay, 960.0 - lay[1] / 2.0, top, t, st, end)

    def middle_frame(self, t):
        eye, target, models, fov, shift, exposure = self.new_shot(t)
        if exposure > 0.0:
            img = self.r.render_multi(t, eye, target, models, fov=fov, shift=shift, exposure=exposure)
            img = img.reshape(H, SS, W, SS, 3).mean(axis=(1, 3))
        else:
            img = np.zeros((H, W, 3), np.float32)
        out = srgb_encode(img)

        if t < T_B:
            self.centred(out, self.txt_a, (850, 940), (T_A + 0.9, T_A + 1.5), T_B - 0.45, t)
        elif t < T_C:
            self.centred(out, self.txt_b1, (800, 892), (T_B + 1.7, T_B + 2.2), T_B + 5.6, t)
            self.centred(out, self.txt_b2, (770, 845, 920), (T_B + 6.0, T_B + 6.5, T_B + 6.9),
                         T_B + 10.1, t)
            p0 = T_B + 10.4
            for i, (l, r) in enumerate(self.txt_pairs):
                top = 330 + i * 112
                st = p0 + 0.45 * i
                self.put(out, l, 360.0 - l[1], top, t, st, T_C - 0.15, rise=0.0)
                self.put(out, r, 1560.0, top, t, st + 0.12, T_C - 0.15, rise=0.0)
        else:
            k = int((t - T_C) // SLOT)
            if k < len(self.proj):
                s0 = T_C + k * SLOT
                end = s0 + SLOT - (0.65 if k == len(self.proj) - 1 else 0.15)
                idx, nm, ds = self.proj[k]
                x = 140.0
                self.put(out, (idx, 0), x, 330, t, s0 + 0.35, end, rise=12.0)
                # hairline rule
                rl = ease_out((t - s0 - 0.25) / 1.0) * (1.0 - smooth(end - 0.5, end, t))
                if rl > 0.0:
                    ln = int(round(96 * ease_out((t - s0 - 0.25) / 1.0)))
                    ry = 384
                    out[ry:ry + 2, 140:140 + ln] = (out[ry:ry + 2, 140:140 + ln] * (1 - 0.55 * rl)
                                                     + np.array(INK, np.float32) / 255.0 * 0.55 * rl)
                self.put(out, (nm, 0), x, 410, t, s0 + 0.5, end)
                for j, d in enumerate(ds):
                    self.put(out, (d, 0), x, 548 + j * 50, t, s0 + 0.95 + 0.12 * j, end, rise=16.0)
        return out

    def frame(self, t):
        if t < T_A:
            self.end_mode = False
            return super().frame(t)
        if t >= T_END:
            self.end_mode = True
            return super().frame(t - SHIFT)
        self.end_mode = False
        out = self.middle_frame(t)
        noise = (np.random.random((H, W, 1)) + np.random.random((H, W, 1)) - 1.0) / 255.0
        out = out + noise * (out > (1.5 / 255.0))
        return (np.clip(out, 0.0, 1.0) * 255.0 + 0.5).astype(np.uint8)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out")
    ap.add_argument("--cover")
    ap.add_argument("--cover-t", type=float, default=8.2)
    ap.add_argument("--range", nargs=2, type=int, help="frame range [F0, F1) to render")
    ap.add_argument("--check", nargs="+", help="DIR t1 t2 ... : write still frames only")
    args = ap.parse_args()
    film = Film60()
    n = int(round(DURATION * FPS))
    f0, f1 = args.range if args.range else (0, n)
    np.random.seed(7 + f0)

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
        for i in range(f0, f1):
            p.stdin.write(film.frame(i / FPS).tobytes())
            if (i - f0) % 30 == 0:
                print(f"frame {i} ({f0}-{f1})", flush=True)
        p.stdin.close()
        sys.exit(p.wait())


if __name__ == "__main__":
    main()
