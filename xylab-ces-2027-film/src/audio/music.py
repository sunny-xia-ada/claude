"""Original ambient score for the 60 s cut, synthesised from scratch with numpy
(no samples, no third-party recordings). Slow pads, a soft sub, a glassy bell
motif when the two loops open into wings, and a gentle pulse under the
projects. Chord changes follow the picture's chapters.

  python music.py out.wav
"""
import sys
import numpy as np
import soundfile as sf

SR = 48000
DUR = 60.0
N = int(DUR * SR)
t = np.arange(N) / SR
rng = np.random.default_rng(11)


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12.0)


def env_seg(a, b, att, rel):
    """1 between a and b with raised-cosine attack/release (seconds)."""
    e = np.zeros(N)
    up = np.clip((t - a) / att, 0, 1)
    dn = np.clip((b - t) / rel, 0, 1)
    e = np.minimum(up, dn)
    return 0.5 - 0.5 * np.cos(np.pi * e)


def onepole_lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):  # fine for a one-off render
        acc = (1 - a) * x[i] + a * acc
        y[i] = acc
    return y


# chord timeline (start, end, notes in MIDI) - D major colour, open voicings
SLOT = (52.85 - 30.0) / 5
CHORDS = [
    (0.0, 4.6, [38, 57, 62, 64, 69]),        # D  (add9)
    (4.6, 10.9, [43, 59, 62, 66, 71]),       # Gmaj7
    (10.9, 15.4, [35, 54, 59, 62, 66]),      # Bm
    (15.4, 21.0, [43, 59, 62, 67, 69, 74]),  # Gadd9
    (21.0, 25.5, [40, 55, 59, 62, 66]),      # Em9
    (25.5, 30.0, [45, 57, 61, 64, 69, 71]),  # A (add9)
]
prog = [[38, 57, 62, 66, 69], [35, 54, 59, 62, 66], [43, 59, 62, 66, 71],
        [40, 55, 59, 64, 67], [45, 57, 61, 64, 71]]
for i, notes in enumerate(prog):
    CHORDS.append((30.0 + i * SLOT, 30.0 + (i + 1) * SLOT, notes))
CHORDS.append((52.85, 60.0, [38, 57, 62, 64, 66, 69]))  # resolve: Dmaj9

pad = np.zeros(N)
bass = np.zeros(N)
for a, b, notes in CHORDS:
    e = env_seg(a - 0.35, b + 0.35, 1.2, 1.2)
    for m in notes:
        f = midi(m)
        if m < 50:
            bass += e * (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t))
            continue
        voice = np.zeros(N)
        for det in (-0.07, 0.0, 0.06):  # detuned sines + soft 2nd/3rd partials
            ff = f * 2 ** (det / 12)
            ph = rng.uniform(0, 2 * np.pi)
            voice += (np.sin(2 * np.pi * ff * t + ph)
                      + 0.30 * np.sin(4 * np.pi * ff * t + ph)
                      + 0.12 * np.sin(6 * np.pi * ff * t + ph))
        trem = 1 + 0.08 * np.sin(2 * np.pi * (0.13 + 0.02 * m % 5) * t)
        pad += e * voice * trem / 3

# overall pad dynamics: quiet open, lift at the headline, breathe, swell at wings
lift = np.interp(t, [0, 3, 5, 10.5, 11.2, 15.4, 18, 29.5, 30.5, 52, 53, 57, 60],
                    [0.25, 0.45, 0.8, 0.75, 0.5, 0.65, 1.0, 0.95, 0.75, 0.75, 0.9, 0.8, 0.0])
pad = pad * lift * 0.055
bass = bass * np.interp(t, [0, 4.6, 10.9, 15.4, 30, 52.85, 59, 60], [0, .5, .4, .7, .6, .6, .4, 0]) * 0.11

# glassy bell motif (FM) when the loops open into wings, and echoed at the end
bell = np.zeros(N)
def strike(at, m, amp):
    f = midi(m)
    i0 = int(at * SR)
    L = int(3.5 * SR)
    tt = np.arange(L) / SR
    idx = 2.2 * np.exp(-tt * 3.0)
    s = np.sin(2 * np.pi * f * tt + idx * np.sin(2 * np.pi * f * 3.5 * tt)) * np.exp(-tt * 1.4)
    s *= np.minimum(1, tt / 0.004)
    end = min(N, i0 + L)
    bell[i0:end] += amp * s[: end - i0]

motif = [74, 78, 81, 76]
for k, m in enumerate(motif):
    strike(16.0 + k * 0.62, m, 0.06)
for k, m in enumerate([81, 78, 74]):
    strike(53.0 + k * 0.7, m, 0.05)
strike(11.0, 78, 0.04)
strike(5.0, 74, 0.04)
# soft pulse under the projects: one bell on each slot start
for i in range(5):
    strike(30.0 + i * SLOT + 0.1, [74, 71, 78, 76, 81][i], 0.035)

# airy noise bed, low-passed
air = onepole_lp(rng.standard_normal(N), 900.0)
air = air / (np.abs(air).max() + 1e-9) * 0.012 * np.interp(t, [0, 2, 58, 60], [0, 1, 1, 0])

dry = pad + bass + bell + air

# simple stereo reverb: convolve with decaying noise
def reverb(x, seed, secs=3.2):
    r = np.random.default_rng(seed)
    L = int(secs * SR)
    ir = r.standard_normal(L) * np.exp(-np.arange(L) / SR * 2.2)
    ir[: int(0.012 * SR)] = 0
    ir /= np.sqrt((ir ** 2).sum())
    n = 1 << int(np.ceil(np.log2(len(x) + L)))
    y = np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(ir, n), n)[: len(x)]
    return y

wetL, wetR = reverb(dry, 1), reverb(dry, 2)
L = dry * 0.75 + wetL * 0.55
R = dry * 0.75 + wetR * 0.55
st = np.stack([L, R], 1)
fade = np.interp(t, [0, 0.4, 58.6, 60.0], [0, 1, 1, 0])[:, None]
st *= fade
st = st / np.abs(st).max() * 0.7
sf.write(sys.argv[1], st.astype(np.float32), SR)
