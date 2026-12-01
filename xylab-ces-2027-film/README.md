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

## Extended cut (60 s)

`XYLab-CES2027-Extended-60s.mp4`: 1920 × 1080, 30 fps, 60 s, H.264, silent. Same opening and same end card as the 18 s film, with two new chapters in between.

| Time | Shot |
| --- | --- |
| 0.0 – 10.9 s | Original opening and headline "The Future Is / an Open Question." |
| 10.9 – 15.4 s | The band up close: "No front. No back." / "Infinite possibility. Continuous growth." |
| 15.4 – 30.0 s | Two Möbius loops split apart and open into a pair of wings: "Two loops, two wings. / Made for flight." · "Not an endless loop, but two systems that connect, feed back and evolve together." · Human / AI, Cognition / Practice, Reason / Emotion, AI Builder / Dancer |
| 30.0 – 52.85 s | Five projects, about 4.6 s each, wings on the right: Causal Lab, Decision Studio, AI Business Issues, Personal AI, Fashion Ecosystem |
| 52.85 – 60.0 s | Original end card: the XYLab Möbius mark with "XYLab · CES 2027" |

Project lines on screen:

- **Causal Lab:** Ada Causal Lab: causal inference, retail strategy and measuring incremental business impact.
- **Decision Studio:** Interactive business decision simulations, and the mechanics of how consumers and merchants decide.
- **AI Business Issues:** Real business case studies that train business judgment and decision-making.
- **Personal AI:** A personal AI workbench for learning and content creation: business podcasts, research and e-magazines.
- **Fashion Ecosystem:** A multi-agent fashion lifestyle ecosystem: e-wardrobe, K-pop outfit tracking, event radar, Loopy and a resale assistant.

Rebuild with `xvfb-run -a python src/film60.py --out film60.mp4` (`--range F0 F1` renders a slice of frames, for parallel rendering).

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

延长版（60 秒）：开场和结尾不变，中间加了两段。一段是双莫比乌斯环：没有正反面（无限可能和成长），两个环展开成一对翅膀（飞翔），表达两套系统之间的连接、反馈与共同演化（人类与 AI、认知与实践、理性与感性、AI builder 与 dancer）。另一段依次介绍五个项目：Causal Lab、Decision Studio、AI Business Issues、Personal AI、Fashion Ecosystem，画面上的介绍是英文。

</details>
