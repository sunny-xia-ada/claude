# XYLab · CES 2027 — "The Future Is an Open Question."

A short brand film for XYLab: black background, minimal typography, a flowing liquid-chrome Möbius sculpture, ending on the real XYLab Möbius mark.

- **File:** `XYLab-CES2027-The-Future-Is-an-Open-Question.mp4`
- **Format:** 1920 × 1080 (16:9), 30 fps, 18 s, H.264, silent
- **Cover frame:** `cover.png`

## Sequence

| Time | Shot |
| --- | --- |
| 0.0 – 2.4 s | Macro: a chrome edge against black, light travelling along it |
| 2.4 – 4.6 s | Macro across the band, slow push in |
| 4.6 – 10.9 s | The whole sculpture; headline "The Future Is / an Open Question." |
| 10.9 – 18.0 s | The XYLab Möbius mark with "XYLab · CES 2027" |

The film uses only those two lines of text. There is no CES logo and no "exhibitor", "partner" or "official" wording.

## Source

`src/` rebuilds the film.

- `ribbon.py` renders the procedural chrome Möbius band (one half twist) with OpenGL via `moderngl`.
- `film.py` sets the shots, typography, logo end card and timing, and pipes frames to `ffmpeg`.
- `assets/xylab-mark.png` is the XYLab mark exactly as used on the XYLab site. In the film it is only uniformly scaled, never redrawn.
- Fonts: Bodoni Moda (headline) and Manrope (end line), both under the SIL Open Font License (licences in `fonts/`).

```bash
pip install moderngl numpy pillow
xvfb-run -a python src/film.py --out film.mp4 --cover cover.png
```

<details>
<summary>中文说明</summary>

XYLab 品牌短片：黑底、极简排版、流动的液态铬金属莫比乌斯装置，结尾是真正的 XYLab 莫比乌斯环标志。

- 1920 × 1080 横屏，30 帧，18 秒，无声。
- 画面里只有两行字："The Future Is an Open Question." 和 "XYLab · CES 2027"。没有 CES 标志，也没有参展商、合作伙伴或官方字样。
- 标志用的是 XYLab 网站上的原图，只做等比缩放，没有重画。
- `src/` 里是生成这支片子的代码。

</details>
