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
- `say.py` makes the narration, `voices.py` compares voices by speech-recognition round trip, `music.mjs` renders the music, `mix.py` joins everything.

## Rebuild

1. Copy the `christmas-tree` folder of the `xylabai` repo to `site/tree/`. Get Chrome for Testing 153, the sherpa-onnx models `kokoro-multi-lang-v1_1` and `sherpa-onnx-sense-voice-zh-en-ja-ko-yue-int8-2024-07-17`, `MaShanZheng.ttf` from Google Fonts, and the Noto CJK fonts. Paths at the top of the scripts point at `/home/claude/tut`.
2. `node photos.mjs`, `python3 say.py 51 1.12`, `node music.mjs` (then convert the raw audio to `out/music.wav`: 44.1 kHz, 16-bit, stereo).
3. `./run.sh`, then `python3 mix.py`.
4. For a quick look at single moments: `node film.mjs hand 5,9.5,20`.

## Credits

- Narration: Kokoro-82M v1.1-zh, Apache 2.0, through sherpa-onnx.
- Music: "Jingle Bells", J. L. Pierpont, 1857, public domain, in the page's own synthesized arrangement (`music.js`).
- Title font: Ma Shan Zheng, SIL Open Font License 1.1. `src/qrcode.js`: qrcode-generator, MIT.

<details><summary>中文</summary>

中式圣诞树玩法视频教程的源文件。逐帧录制真实页面，手势是原创插画，树的反应来自页面自己的手势代码。旁白和配乐的来源见上面的 Credits。
</details>
