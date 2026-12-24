# feather-world / christmas · Christmas Grows on This Tree

Source code of a 64 second vertical Christmas film (1080 x 1920, 24 fps). It is the second film made from the same single picture, a pink feather Christmas tree.

**The story.** Christmas grows on this tree. Its feathers fall and turn into snow, its ribbon flies off and ties itself into bows, the bows tie up the presents, the baubles light one by one, and at midnight the star shines. The presents wake up and fly to everyone. The last one is for you.

The source picture and the finished film are not in this repo, because the repo is public.

## Music

`carol.py` arranges two public domain melodies, "Silent Night" (Franz Xaver Gruber, 1818) and the traditional "We Wish You a Merry Christmas", for music box, harp, strings, woodwinds, choir, brass and bells. The notes are played with sampled instruments from the **MuseScore General** soundfont (MIT licence) through FluidSynth, then mixed with a hall reverb. The star lights on the word "peace" at the end of "Sleep in heavenly peace".

## Files

| File | What it does |
| --- | --- |
| `prep.py` | Reads the source picture and takes out its colours, pearl reflection and tints |
| `feathergen.py`, `flakes.py` | Grow the feathers, the soft fluff and the feather snowflakes |
| `engine.py` | Headless HDR renderer (moderngl) with lens blur, warm light from the baubles, bloom, edge smoothing |
| `tree.py` | The tree: about 13,000 soft feathers, 36 baubles that can light, ribbon, bows, star |
| `shapes.py` | Bow, star, present and lid, wool braid |
| `scenes.py` | The nine shots, going from blue dusk to deep night to warm gold |
| `captions.py` | Large Chinese and English captions and the closing greeting |
| `carol.py`, `mcheck.py` | The music, and checks on its harmony, tuning, tone and timing |
| `render.py`, `sheet.py`, `qc.py`, `encode.sh` | Full render (resumable), contact sheets, a check for jumps between frames, final encode |

## Run it

Needs Python 3, `numpy scipy opencv-python-headless moderngl numba soundfile pillow mido`, a Mesa EGL driver, ffmpeg, FluidSynth, the `musescore-general-soundfont-lossless` package, and the Noto Serif CJK and EB Garamond fonts.

```bash
mkdir -p assets prev out mus
python3 prep.py path/to/source-picture.png
python3 feathergen.py && python3 flakes.py && python3 carol.py
python3 sheet.py prev/sheet.png 540 3 12 23 31 38 49 62
python3 render.py && bash encode.sh
```

<details>
<summary>中文说明</summary>

圣诞版：圣诞节是从这棵树上长出来的。羽毛变成雪，丝带打成蝴蝶结，蝴蝶结系好礼物，彩球一颗颗亮起，零点星星点亮，礼物飞向每一个人。配乐是公版旋律《平安夜》和《圣诞快乐歌》，用真实乐器采样演奏。仓库是公开的，所以原图和成片都没有放进来。
</details>
