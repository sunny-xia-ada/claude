# XYLab · CES 2027 — "The Future Is an Open Question." (v2, wings ending)

Second version of the XYLab brand film. The first half is the same black, minimal, liquid-chrome look as v1. The ending changes: the two Möbius loops of the XYLab mark open into a pair of wings, surrounded by violet stardust, and the film closes on the real XYLab mark with "XYLab · CES 2027".

- **File:** `XYLab-CES2027-Wings-v2.mp4`
- **Format:** 1920 × 1080 (16:9), 30 fps, 20 s, H.264, silent
- **Cover frame:** `cover.png`
- v1 is kept unchanged in `../xylab-ces-2027-film/`.

## Sequence

| Time | Shot |
| --- | --- |
| 0.0 – 2.4 s | Macro: chrome edges of the two loops against black |
| 2.4 – 4.6 s | Macro across the bands, slow push in |
| 4.6 – 10.3 s | The two linked Möbius loops; headline "The Future Is / an Open Question." |
| 10.3 – 13.2 s | The loops untwist and open into two wings |
| 12.4 – 14.7 s | Each wing fans out into three blades; violet stardust gathers and trails round them |
| 14.9 – 20.0 s | The XYLab mark above the wings, "XYLab · CES 2027" below, fade to black |

The film uses only those two lines of text. There is no CES logo and no "exhibitor", "partner" or "official" wording.

## Source

`src/` rebuilds the film.

- `twin.py` renders the two chrome Möbius wings (shape taken from the XYLab site's own mark) and the stardust with OpenGL via `moderngl`.
- `choreo.py` places the two loops and morphs them into the wing pose and the three-blade fan.
- `film2.py` sets the shots, particles, glow, typography, logo end card and timing, and pipes frames to `ffmpeg`.
- `assets/xylab-mark.png` is the XYLab mark exactly as used on the XYLab site. In the film it is only uniformly scaled, never redrawn.
- Fonts: Bodoni Moda (headline) and Manrope (end line), both under the SIL Open Font License (licences in `fonts/`).

```bash
pip install moderngl numpy pillow
xvfb-run -a python src/film2.py --out film.mp4 --cover cover.png
```

<details>
<summary>中文说明</summary>

XYLab 品牌短片第二版。前半段和第一版一样：黑底、极简排版、液态铬金属。结尾改了：XYLab 标志里的两个莫比乌斯环展开成一对翅膀，周围是紫色星光粒子，最后落在真正的 XYLab 标志和 "XYLab · CES 2027"。

- 1920 × 1080 横屏，30 帧，20 秒，无声。
- 画面里只有两行字："The Future Is an Open Question." 和 "XYLab · CES 2027"。没有 CES 标志，也没有参展商、合作伙伴或官方字样。
- 标志用的是 XYLab 网站上的原图，只做等比缩放，没有重画。
- 第一版保留在 `../xylab-ces-2027-film/`，没有改动。
- `src/` 里是生成这支片子的代码。

</details>
