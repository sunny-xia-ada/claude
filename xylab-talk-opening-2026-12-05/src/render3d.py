"""Render the raymarched shots of the timeline to graded 1920x1080 PNG plates.
usage: render3d.py WORKER NWORKERS [shot,shot,...]"""
import os
import sys
import time

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from post import film_look
from raymarch import Raymarcher
import shots

FPS = 30
RW, RH = 1600, 900
OUT = os.path.join(ROOT, 'r3d')

# shot name -> (start second on the timeline, length seconds, samples, exposure, dof strength)
TIMELINE = {
    'walk':   (14.4, 7.2, 2, 1.05, 1.0),
    'kungfu': (21.6, 7.2, 3, 1.05, 0.8),
    'dome':   (28.8, 7.2, 2, 1.10, 0.6),
    'scan':   (40.8, 4.8, 2, 1.00, 0.9),
    'drone':  (45.6, 4.8, 2, 1.35, 0.9),
    'house':  (50.4, 4.8, 2, 1.10, 0.7),
    'road':   (55.2, 4.8, 2, 1.10, 0.8),
    'portal': (60.0, 14.4, 2, 1.20, 0.6),
    'blocks': (74.4, 14.4, 2, 1.10, 1.0),
}


def frames_of(name):
    start, length = TIMELINE[name][:2]
    f0 = int(round(start * FPS))
    return list(range(f0, f0 + int(round(length * FPS))))


def main():
    w, n = int(sys.argv[1]), int(sys.argv[2])
    names = sys.argv[3].split(',') if len(sys.argv) > 3 else list(TIMELINE)
    os.makedirs(OUT, exist_ok=True)
    rm = Raymarcher(RW, RH)
    for name in names:
        scene, fn, focus_fn = shots.SHOTS[name]
        start, length, samples, expo, dof = TIMELINE[name]
        f0 = int(round(start * FPS))
        todo = [f for f in frames_of(name) if f % n == w and not os.path.exists(f'{OUT}/f{f:05d}.png')]
        for f in todo:
            t = (f - f0) / FPS
            t0 = time.time()
            img = rm.render(scene, fn, t, samples=samples, shutter=0.5, fps=FPS, seed=f)
            out = film_look(img, focus_fn(t), dof=dof, exposure=expo)
            tmp = f'{OUT}/.f{f:05d}.png'
            Image.fromarray(out).save(tmp)
            os.replace(tmp, f'{OUT}/f{f:05d}.png')
            print(f'{name} f{f} t={t:.2f} {time.time() - t0:.2f}s', flush=True)


if __name__ == '__main__':
    main()
