"""Place separately recorded voiceover lines at their cue times on a 20 s track.

  python place2.py OUT.wav LINE1.wav LINE2.wav LINE3.wav LINE4.wav
Leading and trailing silence in each line is trimmed so the speech starts on its cue.
"""
import subprocess
import sys

import numpy as np

SR = 48000
DURATION = 20.0
STARTS = [0.9, 5.45, 10.7, 15.95]
ROOM = [4.0, 4.3, 4.6, 3.6]          # time before the next cue / the fade-out


def load(path):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-f", "f32le", "-ac", "1",
                          "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, "<f4").astype(np.float64)


def main(out, *lines):
    assert len(lines) == len(STARTS)
    track = np.zeros(int(DURATION * SR))
    for path, start, room in zip(lines, STARTS, ROOM):
        a = load(path)
        nz = np.nonzero(np.abs(a) > 0.004 * np.abs(a).max() / 0.3)[0]
        a = a[max(nz[0] - int(0.01 * SR), 0): nz[-1] + int(0.05 * SR)]
        dur = len(a) / SR
        print(f"{start:5.2f}s  {dur:4.2f}s of {room:.1f}s  {'OK' if dur <= room else 'TOO LONG'}  {path}")
        i0 = int(start * SR)
        track[i0:i0 + len(a)] += a[: len(track) - i0]
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1",
                          "-i", "-", "-c:a", "pcm_f32le", out], stdin=subprocess.PIPE)
    p.stdin.write(track.astype("<f4").tobytes())
    p.stdin.close()
    sys.exit(p.wait())


if __name__ == "__main__":
    main(*sys.argv[1:])
