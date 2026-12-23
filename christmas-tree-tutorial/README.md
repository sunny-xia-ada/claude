# Christmas tree tutorial video

Source for the two-minute Chinese tutorial that shows how to play with
https://xylabai.com/christmas-tree/chinese.html. Vertical, 1080 × 1920, 30 fps, with captions and Mandarin narration.

## How it is made

- `film.mjs` opens the page in a local Chrome inside a phone frame (`src/film.html`), moves the page's clock forward exactly 1/30 s at a time (`src/clock.js`), performs real touches on it and saves every frame. The result is smooth however slowly the page draws.
- `scenes.mjs` holds the storyboard: captions, touches, hand poses, zooms and timing for each of the eight scenes. All times hang on the narration.
- `src/hand.js` draws the original hand and the friend in front of the camera. The same 21 hand points are handed to the page's own gesture code, so the tree reacts by its own rules. Only the MediaPipe model that finds a hand in a camera picture is replaced (`src/vision_stub.js`).
- `src/film.js` stands in for the phone: camera picture, recorder, share sheet. The clip shown after recording is the page's own composite.
- The back end is never contacted: greeting cards and guestbook answers are local stand-ins. All names are made up.
- `src/serve.mjs` makes one change while serving `app.js`: the page is told it isn't inside a frame.
- `say.py` and `mix.py` made the first cut, `music.mjs` renders the music, `voices.py` holds the speech-recognition check.

## Narration, second version

The first narration had an odd accent. The front end it used only knew a fixed word list. Words missing from it (朋友, 名字, 起来, 一下 and many more) were read character by character, with no neutral tones and no tone changes. The second version fixes the readings:

- `pron.py` takes the readings from Kokoro's own front end ([misaki](https://github.com/hexgrad/misaki), cloned to `misaki_src/`, loaded by `g2p.py`), which handles neutral tones and tone changes, and corrects the wrong ones by hand (长按 as cháng, 转 as zhuàn and so on).
- `kok.py` runs the voice model directly on those readings.
- `tone.py`, `scan.py` and `full.py` compare voices by how closely their pitch follows the expected tones. It is a rough ranking, not a listening test. `melo.py` is a second engine that was tried and dropped.
- `say2.py 33 abcdefg` makes the lines, `remix.py` swaps the sound track without touching the picture, `samples.py` makes the numbered voice samples.

### Little-girl version

`girl.py` holds three child-like readings, all synthetic: a stock Kokoro voice (speaker 23) whose pitch and resonances are already in a child's range, the same voice made slightly smaller, and an adult voice moved up. Pitch and formants move together (WORLD vocoder) and the pitch curve keeps its shape, so the tones survive. `python say2.py g1 abcdefg`, `python robust.py <line>` for lines that are misheard under the music, `python remix.py girl`, and `samples_girl.py` for the numbered samples.

## Rebuild

1. Copy the `christmas-tree` folder of the `xylabai` repo to `site/tree/`. Get Chrome for Testing 153, the sherpa-onnx models `kokoro-multi-lang-v1_1` and `sherpa-onnx-sense-voice-zh-en-ja-ko-yue-int8-2024-07-17`, `MaShanZheng.ttf` from Google Fonts, and the Noto CJK fonts. Paths at the top of the scripts point at `/home/claude/tut`.
2. `node photos.mjs`, `python3 say.py 51 1.12`, `node music.mjs` (then convert the raw audio to `out/music.wav`: 44.1 kHz, 16-bit, stereo).
3. `./run.sh`, then `python3 mix.py`. For the second narration: `python say2.py 33 abcdefg` and `python remix.py`.
4. For a quick look at single moments: `node film.mjs hand 5,9.5,20`.

## Credits

- Narration: Kokoro-82M v1.1-zh, Apache 2.0. Front end: misaki, Apache 2.0.
- Music: "Jingle Bells", J. L. Pierpont, 1857, public domain, in the page's own synthesized arrangement (`music.js`).
- Title font: Ma Shan Zheng, SIL Open Font License 1.1. `src/qrcode.js`: qrcode-generator, MIT.

<details><summary>中文</summary>

中式圣诞树玩法视频教程的源文件。逐帧录制真实页面，手势是原创插画，树的反应来自页面自己的手势代码。旁白和配乐的来源见上面的 Credits。
</details>
