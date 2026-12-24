# feather-world · Before Birds (先羽纪)

Source code of a 66 second vertical short film (1080 x 1920, 30 fps). Every picture element is grown from **one** source picture, a pink feather tree: its colours, its light, its pearls, ribbon, bows, star, boxes, wool ring and halo.

**The idea.** A world where feathers came first and birds had not been invented yet. The wind is visible and runs in rivers, knots in the wind wake up as creatures, eggs hold unused skies, snow falls upward in groups of six feathers. On day nine the explorers find the only tree. It looks back. It was never a tree.

The source picture and the finished film are not in this repo, because the repo is public.

The second film from the same picture, a Christmas story with familiar carols, is in [christmas/](christmas/README.md).

## How it works

| File | What it does |
| --- | --- |
| `prep.py` | Reads the source picture and takes out the feather colour ramp, 4,096 tint samples, the pearl reflection and the sky, wool and satin colours |
| `feathergen.py` | Grows eight feather types and two very large close-up feathers, strand by strand |
| `flakes.py` | Builds six-fold snowflakes from those feathers |
| `engine.py` | Headless HDR renderer (moderngl): bent feather strips with lens blur and light passing through, sheer glitter ribbon, pearls that can open as eyes, bloom, grading |
| `shapes.py` | Ribbon, bow (one strip that ties itself), star, box and lid, three-strand wool braid |
| `bird.py` | One set of about 7,600 feathers with two poses, the tree and the bird, and the flight between them |
| `scenes.py` | The eleven shots, with cameras, light and motion |
| `captions.py` | Chinese and English field notes with leader lines that follow their subject |
| `music.py` | The original score and sound, synthesised with numpy, timed to the cuts at 80 bpm |
| `render.py`, `sheet.py`, `qc.py`, `encode.sh` | Full render (resumable), contact sheets, a check for jumps between frames, final encode |

## Run it

Needs Python 3, `numpy scipy opencv-python-headless moderngl numba soundfile pillow`, a Mesa EGL driver, ffmpeg, and the Noto Serif CJK and EB Garamond fonts.

```bash
mkdir -p assets prev out
python3 prep.py path/to/source-picture.png   # crop offsets inside are for a 1206 x 2622 phone screenshot
python3 feathergen.py && python3 flakes.py
python3 sheet.py prev/sheet.png 540 2 14 32 38 43 49   # quick look at a few moments
python3 render.py && python3 music.py && bash encode.sh
```

No GPU is needed. On four CPU cores the full render takes well under two hours.

<details>
<summary>中文说明</summary>

《先羽纪》：一个先有羽毛、后有鸟的世界。全片画面只用一张粉色羽毛树的图长出来，配乐也是用代码合成的原创。仓库是公开的，所以原图和成片都没有放进来。
</details>
