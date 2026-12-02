"""Pre-render the chrome twin-loop plates (reusing the XYLab v2 film's 3D renderer)
for the two 3D sections of the talk opening.

  A  0.0 - 9.6 s   macro shots of the two loops        (v2 time 0.0 - 4.55)
  B  88.8 - 108.8 s loops on the right, then the wings  (v2 time 4.6 - 19.1)

  xvfb-run -a python prerender3d.py V2_SRC_DIR OUT_DIR WORKER NWORKERS
"""
import os
import sys

import numpy as np

V2 = sys.argv[1]
sys.path.insert(0, V2)
import film2  # noqa: E402
from PIL import Image  # noqa: E402

FPS = 30


def tau_of(t):
    """Map opening-film time t to v2 film time."""
    if t < 4.8:          # shot 1, half speed
        return t * 0.5
    if t < 9.6:          # shot 2, slow push in
        return 2.4 + (t - 4.8) * (4.55 - 2.4) / 4.8
    if 88.8 <= t:        # the loops, then the wings
        return float(np.interp(t, [88.8, 96.0, 102.0, 108.0, 108.8], [4.6, 9.9, 14.6, 18.6, 19.13]))
    raise ValueError(t)


FRAMES = list(range(0, 288)) + list(range(2664, 3264))

if __name__ == "__main__":
    out, w, nw = sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
    os.makedirs(out, exist_ok=True)
    f = film2.Film()
    for i in FRAMES[w::nw]:
        p = os.path.join(out, f"p{i:05d}.png")
        if os.path.exists(p):
            continue
        img = f.render3d(tau_of(i / FPS))
        u8 = (film2.srgb_encode(img) * 255.0 + 0.5).astype(np.uint8)
        Image.fromarray(u8).save(p + ".tmp.png", compress_level=3)
        os.replace(p + ".tmp.png", p)
        print("plate", i, flush=True)
