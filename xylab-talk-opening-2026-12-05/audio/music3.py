"""Original trailer score for the XYLab talk opening (120 s, 100 BPM, D minor).
Synthesised from scratch with numpy: no samples, no third-party recordings.

Picture cues (seconds):
  0-4.8 chrome macro, riser          4.8 "2026" lands (impact)
  9.6 title                          14.4-36 robots: pulse, taiko, kung-fu hits on the beat
  36-40.8 衣食住行 (four hits)        40.8-60 four life shots: driving groove, a hit on each cut
  60-74.4 AI entry stats (airy)      74.4-88.8 jobs stats: rebuild, big riser
  88.8 drop, climax pads             100.2 title hit           110 end card, tail to silence

  python music3.py out.wav
"""
import subprocess
import sys

import numpy as np

SR = 48000
DUR = 120.0
N = int(DUR * SR)
T = np.arange(N) / SR
BEAT = 0.6
BAR = 2.4
rng = np.random.default_rng(7)

L = np.zeros(N)
R = np.zeros(N)


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12.0)


def env_seg(a, b, att, rel):
    e = np.minimum(np.clip((T - a) / att, 0, 1), np.clip((b - T) / rel, 0, 1))
    return 0.5 - 0.5 * np.cos(np.pi * e)


def put(buf, at, gain=1.0, pan=0.0):
    i0 = int(at * SR)
    if i0 >= N:
        return
    end = min(N, i0 + len(buf))
    if i0 < 0:
        buf = buf[-i0:]
        i0 = 0
    gl, gr = np.sqrt((1 - pan) / 2) * 1.4142, np.sqrt((1 + pan) / 2) * 1.4142
    L[i0:end] += buf[:end - i0] * gain * gl
    R[i0:end] += buf[:end - i0] * gain * gr


def noise_band(n, lo, hi, seed):
    r = np.random.default_rng(seed)
    X = np.fft.rfft(r.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / SR)
    w = 1 / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4)
    y = np.fft.irfft(X * w, n)
    return y / (np.abs(y).max() + 1e-9)


# ---------------------------------------------------------------- harmony
# one chord per bar, cycling i - VI - III - VII
CYCLE = [[38, 50, 53, 57, 62, 64],      # Dm(add9)
         [34, 46, 53, 57, 60, 62],      # Bbmaj7
         [41, 53, 57, 60, 65, 67],      # F(add9)
         [36, 48, 55, 60, 62, 64]]      # C(add9)
CLIMAX = [(88.8, 93.6, [34, 46, 53, 58, 62, 65, 69]),     # Bb(maj7)
          (93.6, 98.4, [36, 48, 55, 60, 64, 67, 69]),     # C(6)
          (98.4, 100.2, [33, 45, 52, 57, 61, 64, 69]),    # A (dominant lift)
          (100.2, 108.8, [38, 50, 57, 62, 65, 69, 74, 76]),  # Dm(add9) bloom
          (108.8, 120.0, [38, 50, 57, 62, 64, 69])]       # Dm(add9) tail


def chord_at(t):
    if t >= 88.8:
        for a, b, c in CLIMAX:
            if a <= t < b:
                return c
        return CLIMAX[-1][2]
    return CYCLE[int(t // BAR) % 4]


def pad_voice(f, length, seed, bright=0.22):
    r = np.random.default_rng(seed)
    tt = np.arange(length) / SR
    v = np.zeros(length)
    for det in (-0.07, 0.0, 0.06):
        ff = f * 2 ** (det / 12)
        ph = r.uniform(0, 6.28)
        v += np.sin(2 * np.pi * ff * tt + ph) + bright * np.sin(4 * np.pi * ff * tt + ph) + 0.07 * np.sin(6 * np.pi * ff * tt + ph)
    return v / 3


# pads: render chord by chord with overlap
pad = np.zeros(N)
sub = np.zeros(N)
spans = []
t0 = 0.0
while t0 < 88.8:
    spans.append((t0, min(t0 + BAR, 88.8), chord_at(t0 + 0.01)))
    t0 += BAR
spans += CLIMAX
for k, (a, b, notes) in enumerate(spans):
    a0, b0 = a - 0.25, b + 0.6
    i0, i1 = max(0, int(a0 * SR)), min(N, int(b0 * SR))
    tt = T[i0:i1]
    e = np.minimum(np.clip((tt - a0) / 0.5, 0, 1), np.clip((b0 - tt) / 0.85, 0, 1))
    e = 0.5 - 0.5 * np.cos(np.pi * e)
    for m in notes:
        f = midi(m)
        if m < 44:
            sub[i0:i1] += e * (np.sin(2 * np.pi * f * tt) + 0.25 * np.sin(4 * np.pi * f * tt))
        else:
            tilt = min(1.0, (f / 260.0) ** 0.9)
            pad[i0:i1] += e * pad_voice(f, i1 - i0, k * 31 + m) * tilt

pad_dyn = np.interp(T, [0, 2.0, 4.7, 4.9, 9.4, 9.7, 14.3, 14.6, 21.5, 28.8, 35.9, 36.1, 40.7, 41.0, 59.8, 60.2,
                        74.2, 74.6, 86.0, 88.5, 88.8, 90.5, 98.0, 100.2, 104.0, 108.8, 113.0, 119.6, 120.0],
                    [0.10, 0.35, 0.45, 0.85, 0.7, 0.75, 0.6, 0.55, 0.6, 0.85, 0.8, 0.45, 0.6, 0.55, 0.65, 0.75,
                     0.6, 0.5, 0.85, 0.95, 0.0, 0.55, 0.85, 1.25, 1.1, 0.8, 0.55, 0.0, 0.0])
pad *= pad_dyn * 0.040
sub *= np.interp(T, [0, 3, 4.8, 9.6, 14.4, 36, 40.8, 60, 74.4, 88.6, 88.8, 92, 100.2, 106, 112, 119.5, 120],
                 [0.3, 0.5, 0.9, 0.7, 0.7, 0.75, 0.8, 0.55, 0.8, 0.9, 0.0, 0.5, 1.0, 0.8, 0.5, 0.0, 0.0]) * 0.050
put(pad, 0, 1.0)
put(sub, 0, 1.0)


# ---------------------------------------------------------------- drums
def kick(amp=1.0, f0=48, punch=130, dec=7.0):
    n = int(0.6 * SR)
    tt = np.arange(n) / SR
    f = f0 + punch * np.exp(-tt * 32)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-tt * dec)
    s += noise_band(n, 1500, 7000, 3) * np.exp(-tt * 90) * 0.25
    return s * amp


def taiko(amp=1.0, f0=62, seed=0):
    n = int(1.1 * SR)
    tt = np.arange(n) / SR
    f = f0 + 40 * np.exp(-tt * 20)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-tt * 4.5) + 0.35 * np.sin(ph * 1.52) * np.exp(-tt * 7)
    s += noise_band(n, 120, 1800, 10 + seed) * np.exp(-tt * 25) * 0.5
    return s * amp


def snare(amp=1.0, seed=0):
    n = int(0.5 * SR)
    tt = np.arange(n) / SR
    s = noise_band(n, 900, 9000, 20 + seed) * np.exp(-tt * 16)
    s += np.sin(2 * np.pi * 190 * tt) * np.exp(-tt * 22) * 0.6
    return s * amp


def hat(amp=1.0, seed=0, open_=False):
    n = int((0.35 if open_ else 0.09) * SR)
    tt = np.arange(n) / SR
    return noise_band(n, 6500, 16000, 40 + seed) * np.exp(-tt * (12 if open_ else 70)) * amp


def impact(amp=1.0, seed=0, length=4.5):
    """Trailer hit: sub drop + body + noise burst."""
    n = int(length * SR)
    tt = np.arange(n) / SR
    f = 34 + 95 * np.exp(-tt * 9)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-tt * 1.3) * 1.2
    s += taiko(1.0, 55, seed)[:n] if n <= int(1.1 * SR) else np.pad(taiko(1.0, 55, seed), (0, n - int(1.1 * SR)))
    s += noise_band(n, 200, 6000, 60 + seed) * np.exp(-tt * 6) * 0.5
    s += noise_band(n, 3000, 14000, 80 + seed) * np.exp(-tt * 2.2) * 0.12
    return s * amp


def swell(length, seed, lo=300, hi=9000):
    """Reverse-cymbal style swell that ends exactly at its end time."""
    n = int(length * SR)
    tt = np.arange(n) / SR
    return noise_band(n, lo, hi, 100 + seed) * (tt / length) ** 3


def riser(length, seed, amp=1.0):
    """Noise bands lighting up low to high, plus a rising tone."""
    n = int(length * SR)
    tt = np.arange(n) / SR
    out = np.zeros(n)
    edges = np.geomspace(300, 11000, 10)
    for i in range(len(edges) - 1):
        b = noise_band(n, edges[i], edges[i + 1], 200 + seed * 13 + i)
        c = length * (0.15 + 0.85 * i / (len(edges) - 2))
        out += b * np.exp(-0.5 * ((tt - c) / (length * 0.22)) ** 2)
    f = 180 * 2 ** (3.0 * tt / length)
    out += 0.25 * np.sin(2 * np.pi * np.cumsum(f) / SR) * (tt / length) ** 2
    return out * (tt / length) ** 1.5 * amp


# impacts on the big moments
for at, a, s in [(4.8, 1.0, 1), (9.6, 0.55, 2), (14.4, 0.5, 3), (21.6, 0.75, 4), (28.8, 0.8, 5), (36.0, 0.7, 6),
                 (40.8, 0.85, 7), (60.0, 0.5, 8), (74.4, 0.75, 9), (100.2, 1.25, 10), (110.0, 0.55, 11)]:
    put(impact(1.0, s), at, 0.26 * a)
for at, length, s, a in [(4.8, 2.6, 1, 0.9), (14.4, 1.2, 2, 0.5), (21.6, 1.2, 3, 0.6), (28.8, 1.2, 4, 0.6),
                         (40.8, 1.6, 5, 0.7), (60.0, 1.2, 6, 0.5), (74.4, 1.2, 7, 0.6), (100.2, 1.6, 8, 1.0),
                         (110.0, 1.4, 9, 0.5)]:
    put(swell(length, s), at - length, 0.05 * a)
put(riser(3.2, 1, 1.0), 4.8 - 3.2, 0.06)
put(riser(2.2, 2, 0.8), 40.8 - 2.2, 0.05)
put(riser(4.8, 3, 1.0), 88.8 - 4.8, 0.08)
put(riser(3.4, 4, 1.0), 100.2 - 3.4, 0.07)

# robots (14.4-36): taiko pulse, heavier in the kung-fu shot
for k in range(int((36.0 - 14.4) / BEAT)):
    at = 14.4 + k * BEAT
    if at < 21.6:            # walk: low heartbeat on 1 and 3, a light tick on the off-beats
        if k % 2 == 0:
            put(taiko(1.0, 58, k % 5), at, 0.10)
        put(hat(1.0, k % 7), at + BEAT / 2, 0.025, 0.3)
    elif at < 28.8:          # kung fu: a hit on every move, whoosh into it
        put(taiko(1.0, 64 if k % 2 else 56, k % 5), at, 0.16)
        put(swell(0.16, k % 9, 1200, 9000), at - 0.16, 0.05, -0.3 + 0.6 * (k % 2))
        put(snare(1.0, k % 6), at, 0.05 if k % 2 else 0.02, 0.15)
        put(hat(1.0, k % 7), at + BEAT / 2, 0.03, -0.3)
    else:                    # dome: wide and slow
        if k % 4 == 0:
            put(taiko(1.0, 52, k % 5), at, 0.12)
        put(hat(1.0, k % 7, open_=(k % 4 == 2)), at + BEAT / 2, 0.02, 0.4)

# 衣食住行 header: four hits rising
for i, at in enumerate([36.6, 37.2, 37.8, 38.4]):
    put(taiko(1.0, 56 + 6 * i, i), at, 0.2)
    put(snare(1.0, i), at, 0.05)

# life shots and jobs build: four on the floor, claps, hats
for k in range(int((88.8 - 40.8) / (BEAT / 2))):
    at = 40.8 + k * BEAT / 2
    if 60.0 <= at < 74.4:
        continue
    beat = k % 2 == 0
    bi = k // 2
    build = 1.0 if at < 60 else 0.7 + 0.5 * (at - 74.4) / 14.4
    if beat:
        put(kick(1.0), at, 0.22 * build)
        if bi % 2 == 1:
            put(snare(1.0, bi % 6), at, 0.07 * build, 0.1)
    put(hat(1.0, k % 9), at, (0.03 if beat else 0.045) * build, 0.35 if beat else -0.35)
    if at >= 84.0:   # snare roll into the drop
        for j in range(2):
            put(snare(1.0, (k + j) % 6), at + j * BEAT / 4, 0.03 * (1 + (at - 84) / 4.8))

# airy portal section: soft kick every bar, shaker
for k in range(int(14.4 / BEAT)):
    at = 60.0 + k * BEAT
    if k % 4 == 0:
        put(kick(1.0, 46, 80, 5.0), at, 0.12)
    put(hat(1.0, k % 9), at + BEAT / 2, 0.02, 0.5 * (-1) ** k)


# ---------------------------------------------------------------- bass and arps
def pluck(f, length=0.5, bright=1.0, seed=0):
    n = int(length * SR)
    tt = np.arange(n) / SR
    s = np.zeros(n)
    for h in range(1, 9):
        s += np.sin(2 * np.pi * f * h * tt + h * 0.7) / h * np.exp(-tt * (5 + h * h * 1.6 / bright))
    return s * np.minimum(1, tt / 0.002)


def bass_note(f, length):
    n = int(length * SR)
    tt = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(4 * np.pi * f * tt) + 0.12 * np.sin(6 * np.pi * f * tt)
    e = np.minimum(1, tt / 0.01) * np.exp(-tt * 3.0)
    return s * e


def arp_section(a, b, step, amp, bright_from=0.6, bright_to=1.4, oct_up=0, pan_w=0.5):
    k = 0
    at = a
    while at < b - 1e-6:
        notes = [m for m in chord_at(at + 0.01) if m >= 50]
        pat = [0, 2, 1, 3, 2, 4, 1, 3]
        m = notes[pat[k % len(pat)] % len(notes)] + 12 + 12 * oct_up
        br = bright_from + (bright_to - bright_from) * (at - a) / max(b - a, 1e-6)
        put(pluck(midi(m), 0.45, br, k), at, amp, pan_w * (1 if k % 2 else -1))
        k += 1
        at += step


arp_section(14.4, 21.6, BEAT / 2, 0.022, 0.5, 0.8)
arp_section(21.6, 28.8, BEAT / 4, 0.020, 0.7, 1.1)
arp_section(28.8, 36.0, BEAT / 2, 0.022, 0.8, 1.2, oct_up=1, pan_w=0.7)
arp_section(40.8, 60.0, BEAT / 4, 0.020, 0.8, 1.3)
arp_section(60.0, 74.4, BEAT / 2, 0.018, 0.6, 0.9, oct_up=1, pan_w=0.8)
arp_section(74.4, 88.6, BEAT / 4, 0.020, 0.6, 1.8)

for a, b, step, amp in [(14.4, 36.0, BEAT, 0.05), (40.8, 60.0, BEAT / 2, 0.055), (74.4, 88.6, BEAT / 2, 0.06)]:
    at = a
    while at < b - 1e-6:
        root = chord_at(at + 0.01)[0]
        put(bass_note(midi(root + 12), step * 0.95), at, amp)
        at += step


# ---------------------------------------------------------------- bells (FM) and twinkles
def bell(m, amp, decay=1.2, length=4.0):
    f = midi(m)
    n = int(length * SR)
    tt = np.arange(n) / SR
    idx = 2.0 * np.exp(-tt * 3.2)
    s = np.sin(2 * np.pi * f * tt + idx * np.sin(2 * np.pi * f * 3.5 * tt)) * np.exp(-tt * decay)
    return s * np.minimum(1, tt / 0.004) * amp


put(bell(86, 0.03, 0.9), 0.8, 1.0, -0.3)
put(bell(81, 0.025, 1.0), 2.6, 1.0, 0.3)
for k, m in enumerate([74, 77, 81]):          # 2026
    put(bell(m, 0.05, 1.0, 5.0), 4.8 + k * 0.02, 1.0)
for k, m in enumerate([81, 77, 74, 76]):      # title
    put(bell(m, 0.035, 1.1), 10.25 + k * 0.6, 1.0, -0.2 + 0.13 * k)
for at, m in [(63.6, 81), (64.8, 84), (66.0, 86), (77.4, 81), (78.6, 84), (79.8, 88)]:   # stats land
    put(bell(m, 0.05, 1.3), at, 1.0)
    put(hat(1.0, int(at), True), at, 0.03)
for k, m in enumerate([81, 86, 89, 88, 86]):  # climax motif with the title
    put(bell(m, 0.045, 0.9, 5.0), 100.2 + k * 0.6, 1.0, -0.4 + 0.2 * k)
for k, m in enumerate([74, 77, 81]):          # the line on black
    put(bell(m, 0.035, 0.7, 6.0), 110.0 + k * 0.45, 1.0)

pent = [74, 76, 77, 81, 84, 86, 88, 89, 93]
density = lambda x: np.interp(x, [0, 4.8, 9.6, 14.4, 60, 61, 74.4, 88.8, 92, 100.2, 106, 112, 118],
                              [0.6, 1.2, 1.5, 0.0, 0.0, 2.0, 0.0, 0.0, 2.0, 5.0, 3.0, 1.0, 0.0])
x = 0.3
while x < 118:
    d = max(float(density(x)), 0.05)
    x += rng.exponential(1.0 / d)
    if x >= 118 or density(x) < 0.1:
        continue
    f = midi(int(rng.choice(pent)) + 12)
    n = int(rng.uniform(0.3, 0.9) * SR)
    tt = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * tt) * np.exp(-tt * rng.uniform(4, 9)) * np.minimum(1, tt / 0.002)
    put(s, x, rng.uniform(0.004, 0.009), rng.uniform(-0.9, 0.9))

# air bed
air = noise_band(N, 600, 7000, 5) * 0.006 * np.interp(T, [0, 1, 88.6, 88.8, 90, 118, 119.6, 120],
                                                     [0, 1, 1, 0, 0.8, 0.8, 0, 0])
put(air, 0, 1.0)

# hard cut to silence right before the climax, then it breathes back in
gate = np.interp(T, [0, 88.55, 88.8, 120], [1, 1, 0.0, 0.0])
gate = np.maximum(gate, np.interp(T, [0, 88.8, 89.0, 120], [0, 0, 1, 1]))
L *= gate
R *= gate


# ---------------------------------------------------------------- space and master
def reverb(x, seed, secs=3.2, decay=2.0):
    r = np.random.default_rng(seed)
    n = int(secs * SR)
    ir = r.standard_normal(n) * np.exp(-np.arange(n) / SR * decay)
    ir[: int(0.018 * SR)] = 0
    ir /= np.sqrt((ir ** 2).sum())
    m = 1 << int(np.ceil(np.log2(len(x) + n)))
    return np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(ir, m), m)[: len(x)]


wL, wR = reverb(L, 1), reverb(R, 2)
outL = 0.8 * L + 0.42 * wL
outR = 0.8 * R + 0.42 * wR
st = np.stack([outL, outR], 1)
st *= np.interp(T, [0, 0.03, 119.4, 119.9, 120], [0, 1, 1, 0, 0])[:, None]
st /= np.abs(st).max() + 1e-9
st = np.tanh(st * 1.6) / np.tanh(1.6)       # gentle saturation to tame the hits
st *= 0.89


def write_wav(path, data):
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2",
                          "-i", "-", "-c:a", "pcm_f32le", path], stdin=subprocess.PIPE)
    p.stdin.write(data.astype("<f4").tobytes())
    p.stdin.close()
    assert p.wait() == 0


if __name__ == "__main__":
    write_wav(sys.argv[1], st)
    print("music written", sys.argv[1], f"{N / SR:.2f}s")
