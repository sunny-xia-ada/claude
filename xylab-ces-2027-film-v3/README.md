# XYLab · CES 2027 — "The Future Is an Open Question." (v3, music + voiceover)

The v2 wings film with an original score and an English voiceover. The picture is exactly v2's (the video stream is copied, not re-encoded).

- **File:** `XYLab-CES2027-Wings-v3-music-voiceover.mp4`
- **Format:** 1920 × 1080 (16:9), 30 fps, 20 s, H.264 video, AAC 48 kHz stereo audio
- **Loudness:** about −16 LUFS integrated, peaks at −1.5 dBTP; the music dips about 8 dB under the voice
- **Cover frame:** `cover.png`
- v1 and v2 are kept unchanged in `../xylab-ces-2027-film/` and `../xylab-ces-2027-film-v2/`.

## Voiceover

| Starts at | Line |
| --- | --- |
| 0.9 s | "A Möbius loop has one side, and no end." |
| 5.45 s | "The future is an open question." (with the on-screen headline) |
| 10.7 s | "Two loops, opening into wings." |
| 15.95 s | "XYLab. CES 2027." |

Voice: Kokoro-82M (Apache-2.0), voice `af_heart` at speed 0.94, the same voice as the 60 s cut. The four recorded lines are in `src/audio/voiceover/`.

There is no CES logo and no "exhibitor", "partner" or "official" wording, on screen or in the voiceover.

## Music

Original and synthesised from scratch with numpy, with no samples and no third-party recordings. Its cues follow the picture:

- a low, airy open over the macro shots
- the pad opens with a bell on the headline
- a rising shimmer as the loops untwist
- a chord bloom, bell motif and soft "stardust" twinkles as the wings fan open
- a long resolve under the end card

## Source

```bash
pip install numpy
python src/audio/music2.py music.wav
python src/audio/place2.py voice.wav src/audio/voiceover/line1.wav src/audio/voiceover/line2.wav src/audio/voiceover/line3.wav src/audio/voiceover/line4.wav
python src/audio/mix2.py music.wav voice.wav ../xylab-ces-2027-film-v2/XYLab-CES2027-Wings-v2.mp4 film.mp4
```

`ffmpeg` is needed for reading, writing and muxing audio. The picture is built by `../xylab-ces-2027-film-v2/src/`.

<details>
<summary>中文说明</summary>

第二版翅膀短片加上原创配乐和英文旁白。画面和第二版完全一样，视频没有重新编码。

- 1920 × 1080 横屏，30 帧，20 秒，有声。
- 旁白四句：
  - 0:01 "A Möbius loop has one side, and no end."
  - 0:05 "The future is an open question."，和画面标题同步
  - 0:11 "Two loops, opening into wings."
  - 0:16 "XYLab. CES 2027."
- 配音用 Kokoro 的 af_heart 女声，和 60 秒版是同一个声音。
- 配乐是用代码从零合成的原创音乐，没有用任何现成的录音或采样。
- 没有 CES 标志，画面和旁白里都没有参展商、合作伙伴或官方字样。
- 第一版和第二版都保留着，没有改动。

</details>
