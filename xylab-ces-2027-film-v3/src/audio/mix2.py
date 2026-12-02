"""Mix the score and the voiceover for the 20 s wings film and put them on the picture.

The music ducks under the voice, the mix is normalised to about -16 LUFS with
peaks below -1.5 dBTP, and the picture is copied without re-encoding.

  python mix2.py MUSIC.wav VOICE.wav PICTURE.mp4 OUT.mp4
"""
import json
import os
import subprocess
import sys

import numpy as np

SR = 48000


def load(path, ch):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-f", "f32le", "-ac", str(ch),
                          "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, "<f4").reshape(-1, ch).astype(np.float64)


def smooth_env(x, att, rel):
    a_att, a_rel = np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR))
    out = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        a = a_att if v > acc else a_rel
        acc = a * acc + (1 - a) * v
        out[i] = acc
    return out


def main(music_p, voice_p, picture, out):
    music = load(music_p, 2)
    voice = load(voice_p, 1)[:, 0]
    n = len(music)
    voice = np.pad(voice, (0, max(0, n - len(voice))))[:n]

    # voice: gentle high-pass at ~90 Hz and normalise its speech level
    v = voice - smooth_env(voice, 1 / (2 * np.pi * 90), 1 / (2 * np.pi * 90))
    act = np.abs(v) > 0.01
    v *= 0.20 / (np.sqrt((v[act] ** 2).mean()) + 1e-9)          # speech RMS about -14 dBFS

    # duck the music by up to 8 dB while the voice speaks
    env = smooth_env(np.abs(v), 0.04, 0.45)
    duck = 1.0 - (1.0 - 10 ** (-8 / 20)) * np.clip(env / 0.08, 0, 1)
    mix = music * 1.10 * duck[:, None] + np.stack([v, v], 1) * 0.90

    tmp = out + ".mix.wav"
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2",
                          "-i", "-", "-c:a", "pcm_f32le", tmp], stdin=subprocess.PIPE)
    p.stdin.write(mix.astype("<f4").tobytes())
    p.stdin.close()
    assert p.wait() == 0

    # two-pass loudness normalisation to -16 LUFS, -1.5 dBTP
    meas = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", tmp, "-af",
                           "loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
                          capture_output=True, text=True).stderr
    j = json.loads(meas[meas.rindex("{"): meas.rindex("}") + 1])
    ln = ("loudnorm=I=-16:TP=-1.5:LRA=11:linear=true:"
          f"measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:"
          f"measured_thresh={j['input_thresh']}:offset={j['target_offset']}")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", picture, "-i", tmp,
                    "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy",
                    "-af", ln + ",aresample=48000", "-c:a", "aac", "-b:a", "256k", "-ar", "48000",
                    "-shortest", "-movflags", "+faststart", out], check=True)
    os.remove(tmp)
    print("written", out)


if __name__ == "__main__":
    main(*sys.argv[1:5])
