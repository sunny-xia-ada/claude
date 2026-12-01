"""English voiceover for the 60 s cut, synthesised with Kokoro-82M (Apache-2.0)
through kokoro-onnx. Each line starts at a fixed time to match the picture.

  pip install kokoro-onnx soundfile
  # model files: github.com/thewh1teagle/kokoro-onnx/releases (model-files-v1.0)
  python voiceover.py MODEL.onnx VOICES.bin out.wav
"""
import sys
import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

SR = 24000
DURATION = 60.0
VOICE = "af_heart"

# (start time in seconds, text)
SCRIPT = [
    (5.5,  "The future is an open question."),
    (11.4, "A Mobius loop has no front, and no back. Infinite possibility. Continuous growth."),
    (16.9, "Two loops become two wings. Made for flight."),
    (21.0, "Not an endless loop, but two systems that connect, feed back, and evolve together."),
    (25.5, "Human and AI, cognition and practice, reason and emotion, builder and dancer."),
    (30.4, "Causal Lab. Causal inference, retail strategy, and incremental impact."),
    (35.0, "Decision Studio. Simulating how consumers and merchants decide."),
    (39.55, "AI Business Issues. Real cases that train business judgment."),
    (44.1, "Personal AI. Learning, research, podcasts, and e-magazines."),
    (48.7, "Fashion Ecosystem. Multi-agent fashion, from wardrobe to K-pop to resale."),
    (54.2, "XYLab. CES twenty twenty-seven."),
]


def main(model, voices, out):
    k = Kokoro(model, voices)
    track = np.zeros(int(DURATION * SR), np.float32)
    starts = [s for s, _ in SCRIPT] + [DURATION - 0.6]
    for i, (start, text) in enumerate(SCRIPT):
        room = starts[i + 1] - start - 0.25
        speed = 0.94
        while True:
            audio, sr = k.create(text, voice=VOICE, speed=speed, lang="en-us")
            assert sr == SR
            # trim leading/trailing silence
            nz = np.nonzero(np.abs(audio) > 0.004)[0]
            audio = audio[max(nz[0] - 240, 0): nz[-1] + 1200]
            if len(audio) / SR <= room or speed >= 1.14:
                break
            speed += 0.04
        a = int(start * SR)
        track[a:a + len(audio)] += audio[: len(track) - a]
        print(f"{start:5.1f}s  {len(audio)/SR:4.2f}s / {room:4.2f}s  speed {speed:.2f}  {text}")
    sf.write(out, track, SR)


if __name__ == "__main__":
    main(*sys.argv[1:4])
