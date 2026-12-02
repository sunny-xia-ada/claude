# XYLab AI talk opening (Dec 5, 2026): "2026: technology is moving into everyday life"

A 2-minute cinematic opening for the XYLab online talk *"AI isn't here to take your job, it's here to give you a team"* (XYLab, Dec 5, 2026). It plays before the first slide and ends on the black card the deck asks for: "这些不是未来，是 2026 年。" ("This isn't the future. This is 2026.")

- **File:** `XYLab-AI-Talk-2026-12-05-Opening.mp4` (this copy is a 5.4 Mbit/s encode so it fits GitHub's 100 MB limit; the master is about 11 Mbit/s)
- **Format:** 1920 × 1080 (16:9) with a 2.2:1 letterbox, 30 fps, 120 s, H.264 + AAC stereo
- **Cover frame:** `cover.png`
- **Look:** trailer style. Every shot is original 3D CG rendered for this film: camera moves, depth of field, volumetric light, anamorphic streaks, film grain, violet grade from the deck's palette. No event footage, no third-party logos. A small on-screen tag says the shots are CG re-imaginings, not footage of the events.
- **Music:** original score synthesised in code (100 BPM, D minor), cut to the picture. No samples, no voice-over.

## Sequence

| Time | Shot | On screen (Chinese) |
| --- | --- | --- |
| 0 – 9.6 s | Chrome macro, then the year lands | XYLAB · AI 实践分享 / 2026 |
| 9.6 – 14.4 s | Title card | 科技正在走进日常 |
| 14.4 – 21.6 s | A humanoid robot walks onto a dark stage and waves | CES 2026 · 人形机器人，走上舞台 |
| 21.6 – 28.8 s | Three chrome robots run a kung-fu routine on the beat | 春晚《武BOT》· 机器人，打起了功夫 |
| 28.8 – 36.0 s | A giant LED sphere fills with a picture | 16K 球幕 · AI 重做《绿野仙踪》 |
| 36.0 – 40.8 s | Header | 衣食住行 · 已经发生的 4 件事 |
| 40.8 – 45.6 s | Scan plane builds a garment on a figure | 衣 · AI 试衣 · 18 个国家和地区上线 |
| 45.6 – 50.4 s | Delivery drone between night towers | 食 · 无人机送外卖 · 110 万+ 单 |
| 50.4 – 55.2 s | Home robot seen through a window | 住 · 家用人形机器人 · $2 万买断 |
| 55.2 – 60.0 s | Driverless car, lidar rings on wet asphalt | 行 · 无人驾驶 · 50 万单 / 周 |
| 60.0 – 74.4 s | A chat bubble streams light into a doorway | 顾客先问 AI，再去商店。 +91% · +72% · 70% |
| 74.4 – 88.8 s | A field of blocks: some sink, more rise and light | 工作，换了样子 · 1.7 亿 · 9200 万 · 7800 万 |
| 88.8 – 108.8 s | Chrome loops open into wings; the talk title | 从"做事的人"升级成"带着 AI 团队做事的人" / AI 不是来抢你饭碗的，是来给你配团队的 |
| 108.8 – 120 s | Black end card | 这些不是未来，是 2026 年。 |

All figures come from the talk deck and are credited on screen as the deck credits them (Google, Meituan, 1X, TechCrunch, CNBC, Adobe, Bain, WEF Future of Jobs Report 2025).

## Source

`src/` rebuilds the film.

- `raymarch.py` and `rm/*.glsl`: a signed-distance-field raymarcher in GLSL (moderngl, runs on a software GL context). `common_head.glsl` / `common_tail.glsl` hold the shared lighting (GGX, soft shadows, glossy reflections, haze, volumetric spotlights); each `scene_*.glsl` is one set.
- `robot3d.py`: the humanoid's skeleton, forward kinematics, walk cycle and the kung-fu routine.
- `shots.py`: camera, lights and animation for every 3D shot.
- `post.py`: film look (depth of field, bloom, anamorphic streak, ACES tonemap, grade, chromatic aberration, vignette).
- `render3d.py`: renders the 3D shots at 1600 × 900 and grades them to 1080p.
- `prerender3d.py`: renders the chrome plates for the opening and the finale with the XYLab v2 film renderer (`xylab-ces-2027-film-v2/src` on branch `claude/xylab-ces-2027-film`).
- `film.py` + `core.py`: compositing, titles, captions, letterbox and grain.
- `audio/music3.py`: the score.
- Fonts: Noto Sans CJK SC (system package `fonts-noto-cjk`) and Manrope (in `src/fonts`), both under the SIL Open Font License.

```bash
# outputs go to plates/, r3d/ and final/ next to src/
pip install moderngl numpy pillow opencv-python-headless cairocffi
xvfb-run -a python src/prerender3d.py <v2-src> plates 0 1
xvfb-run -a python src/render3d.py 0 1
python src/film.py 0 1
python audio/music3.py music.wav
ffmpeg -framerate 30 -i final/f%05d.png -i music.wav -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 256k film.mp4
```

<details>
<summary>中文说明</summary>

12 月 5 日线上分享《AI 不是来抢你饭碗的，是来给你配团队的》的 2 分钟开场视频，电影预告片风格。放在第一页幻灯片之前，最后按 PPT 的要求停在黑屏字卡："这些不是未来，是 2026 年。"

- 1920 × 1080 横屏，画面加了 2.2:1 宽银幕遮幅，30 帧，120 秒，带立体声配乐。仓库里这份是为了放进 GitHub 100 MB 限制压过的版本（5.4 Mbit/s），原版约 11 Mbit/s。
- 每个镜头都是为这支片子原创渲染的 3D CG：运镜、景深、体积光、横向镜头光斑、胶片颗粒，调色用 PPT 的紫色系。没有用任何活动现场的真实片段，也没有第三方标志。画面角落有一行小字说明是原创 CG 演绎。
- 配乐是用代码原创合成的（100 BPM，D 小调），卡点对齐每个镜头，没有采样，没有旁白。
- 屏幕上的数字全部来自分享 PPT，来源按 PPT 的写法标注。
- `src/` 和 `audio/` 里是生成这支片子的代码。分享 PPT 本身没有放进这个仓库。

</details>
