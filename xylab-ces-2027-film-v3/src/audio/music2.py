"""Original score for the 20 s wings film (v2), synthesised from scratch with numpy.
No samples and no third-party recordings.

Picture cues it follows:
  0.0 - 4.6   macro shots: low sub, air, a distant glass tone
  4.6 - 10.3  the two loops + headline: the pad opens, one bell on the headline
  10.3 - 13.2 the loops untwist: a rising shimmer
  13.2 - 14.7 the wings fan open: the chord blooms, bell motif, stardust twinkles
  14.9 - 20.0 the XYLab mark and end line: long resolve, fade to silence by 19.9 s

  python music2.py out.wav          (48 kHz stereo float WAV, written via ffmpeg)
"""
import subprocess
import sys

import numpy as np

SR = 48000
DUR = 20.0
N = int(DUR * SR)
t = np.arange(N) / SR
rng = np.random.default_rng(27)


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12.0)


def seg(a, b, att, rel):
    """Raised-cosine window: 0 before a, 1 from a+att to b-rel, 0 after b."""
    e = np.minimum(np.clip((t - a) / att, 0, 1), np.clip((b - t) / rel, 0, 1))
    return 0.5 - 0.5 * np.cos(np.pi * e)


def band_noise(lo, hi, seed):
    """White noise band-limited to [lo, hi] Hz with soft edges (FFT filter)."""
    r = np.random.default_rng(seed)
    X = np.fft.rfft(r.standard_normal(N))
    f = np.fft.rfftfreq(N, 1 / SR)
    w = 1 / (1 + ((lo / np.maximum(f, 1)) ** 4)) / (1 + (f / hi) ** 4)
    y = np.fft.irfft(X * w, N)
    return y / (np.abs(y).max() + 1e-9)


# ---------------------------------------------------------------- harmony
# A major colour, open voicings; the last chord is held to the end.
CHORDS = [
    (0.0, 4.6, [33, 45, 52, 59, 64]),             # A (add9), very quiet
    (4.6, 10.3, [42, 54, 61, 64, 68, 71]),        # F#m11
    (10.3, 13.2, [38, 50, 57, 61, 66, 68]),       # Dmaj7(#11)
    (13.2, 20.0, [33, 45, 52, 56, 59, 64, 68, 71]),  # Amaj9 bloom
]

pad = np.zeros(N)
sub = np.zeros(N)
for a, b, notes in CHORDS:
    e = seg(a - 0.4, b + 0.4, 1.4, 1.4)
    for m in notes:
        f = midi(m)
        if m < 44:
            sub += e * (np.sin(2 * np.pi * f * t) + 0.2 * np.sin(4 * np.pi * f * t))
            continue
        v = np.zeros(N)
        for det in (-0.06, 0.0, 0.05):
            ff = f * 2 ** (det / 12)
            ph = rng.uniform(0, 2 * np.pi)
            v += (np.sin(2 * np.pi * ff * t + ph)
                  + 0.22 * np.sin(4 * np.pi * ff * t + ph)
                  + 0.08 * np.sin(6 * np.pi * ff * t + ph))
        breathe = 1 + 0.10 * np.sin(2 * np.pi * rng.uniform(0.08, 0.17) * t + rng.uniform(0, 6.28))
        tilt = min(1.0, (f / 260.0) ** 0.9)  # keep low voices from swamping small speakers
        pad += e * v * breathe * tilt / 3

pad_dyn = np.interp(t, [0, 1.5, 4.4, 5.2, 9.8, 10.5, 13.0, 14.2, 17.5, 19.9],
                       [0.0, 0.45, 0.55, 0.80, 0.72, 0.60, 0.85, 1.00, 0.80, 0.0])
pad *= pad_dyn * 0.050
sub *= np.interp(t, [0, 2.0, 4.6, 10.3, 13.2, 14.5, 18.5, 19.9],
                    [0, 0.55, 0.45, 0.50, 0.60, 0.75, 0.45, 0]) * 0.035

# octave shimmer that only arrives with the wings
shimmer = np.zeros(N)
for m in (76, 80, 83, 88):
    f = midi(m)
    shimmer += np.sin(2 * np.pi * f * t + rng.uniform(0, 6.28)) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.31 * t + m))
shimmer *= seg(12.9, 19.9, 1.6, 2.2) * 0.014


# ---------------------------------------------------------------- bells (FM)
bell = np.zeros(N)


def strike(at, m, amp, decay=1.3, length=4.0):
    f = midi(m)
    i0 = int(at * SR)
    L = int(length * SR)
    tt = np.arange(L) / SR
    idx = 2.0 * np.exp(-tt * 3.2)
    s = np.sin(2 * np.pi * f * tt + idx * np.sin(2 * np.pi * f * 3.5 * tt)) * np.exp(-tt * decay)
    s *= np.minimum(1, tt / 0.004)
    end = min(N, i0 + L)
    bell[i0:end] += amp * s[: end - i0]


strike(0.6, 88, 0.030, decay=0.9)
strike(2.45, 81, 0.020, decay=1.2)          # on the cut to the second macro          # distant glass tone at the open
strike(5.30, 76, 0.040)                     # headline: "The Future Is"
strike(5.75, 83, 0.028)                     # "an Open Question."
for k, m in enumerate([69, 71, 73, 76, 78, 81, 83]):   # rising as the loops untwist
    strike(10.4 + k * 0.38, m + 12, 0.012 + 0.003 * k, decay=2.2, length=2.5)
for k, m in enumerate([81, 85, 88, 83]):    # wings open: the motif
    strike(13.25 + k * 0.55, m, 0.045, decay=1.1, length=5.0)
for k, m in enumerate([88, 85, 81]):        # end card echo
    strike(15.0 + k * 0.75, m, 0.030, decay=1.0, length=4.5)


# ---------------------------------------------------------------- stardust twinkles
dustL = np.zeros(N)
dustR = np.zeros(N)
pent = [81, 83, 85, 88, 90, 93, 95, 97, 100]  # A major pentatonic, high
density = lambda x: np.interp(x, [0, 4.6, 10.8, 12.5, 14.5, 18.5, 19.6], [0.3, 0.6, 0.8, 3.0, 5.5, 3.5, 0])
x = 0.4
while x < 19.4:
    x += rng.exponential(1.0 / max(density(x), 0.2))
    if x >= 19.4:
        break
    f = midi(rng.choice(pent)) * 2 ** (rng.normal(0, 0.004))
    L = int(rng.uniform(0.25, 0.9) * SR)
    tt = np.arange(L) / SR
    s = np.sin(2 * np.pi * f * tt) * np.exp(-tt * rng.uniform(4, 9)) * np.minimum(1, tt / 0.002)
    a = rng.uniform(0.004, 0.010) * (1.0 if x > 12 else 0.6)
    p = rng.uniform(-0.9, 0.9)
    i0 = int(x * SR)
    end = min(N, i0 + L)
    dustL[i0:end] += a * np.sqrt((1 - p) / 2) * s[: end - i0]
    dustR[i0:end] += a * np.sqrt((1 + p) / 2) * s[: end - i0]


# ---------------------------------------------------------------- air and riser
air = band_noise(500, 6000, 3) * 0.008 * np.interp(t, [0, 1.2, 18.5, 19.9], [0, 1, 1, 0])

# riser: noise bands light up from low to high as the loops untwist (10.3 - 13.3)
riser = np.zeros(N)
edges = np.geomspace(400, 9000, 9)
for i in range(len(edges) - 1):
    b = band_noise(edges[i], edges[i + 1], 40 + i)
    c = 10.6 + i * 0.32
    riser += b * np.exp(-0.5 * ((t - c) / 0.55) ** 2)
riser *= 0.020 * seg(10.2, 13.6, 0.5, 0.4)

# soft low swell into each cut (2.4 s and 4.6 s) so the edits breathe
swell = np.zeros(N)
for c in (2.4, 4.6):
    env = np.exp(-0.5 * ((t - (c - 0.15)) / 0.35) ** 2)
    swell += env * band_noise(60, 300, int(c * 10))
swell *= 0.012


# ---------------------------------------------------------------- mix and space
mono = pad + sub + shimmer + bell + air + riser + swell


def reverb(x, seed, secs=3.6, decay=1.9):
    r = np.random.default_rng(seed)
    L = int(secs * SR)
    ir = r.standard_normal(L) * np.exp(-np.arange(L) / SR * decay)
    ir[: int(0.015 * SR)] = 0
    ir /= np.sqrt((ir ** 2).sum())
    n = 1 << int(np.ceil(np.log2(len(x) + L)))
    return np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(ir, n), n)[: len(x)]


wetL = reverb(mono + dustL, 1)
wetR = reverb(mono + dustR, 2)
Lch = 0.72 * (mono + dustL) + 0.60 * wetL
Rch = 0.72 * (mono + dustR) + 0.60 * wetR
st = np.stack([Lch, Rch], 1)
st *= np.interp(t, [0, 0.05, 19.25, 19.9, 20.0], [0, 1, 1, 0, 0])[:, None]
st = st / np.abs(st).max() * 0.70


def write_wav(path, data):
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2",
                          "-i", "-", "-c:a", "pcm_f32le", path], stdin=subprocess.PIPE)
    p.stdin.write(data.astype("<f4").tobytes())
    p.stdin.close()
    assert p.wait() == 0


if __name__ == "__main__":
    write_wav(sys.argv[1], st)
    print("music written", sys.argv[1], f"{N / SR:.2f}s")
