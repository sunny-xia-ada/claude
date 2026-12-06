# Auto packaging editor (demo)

A single-page browser demo: upload a talking-head video, get subtitles, and the numbers in them turn into animated **big number cards** that appear as the words are spoken. You confirm or edit which lines get a card, preview, then export.

## What it does
- **Source:** upload a video, load the sample video (`sample.mp4` + `sample.srt`: an original cartoon presenter with a synthetic Chinese voice and made-up content), or try the picture-free sample.
- **Subtitles:** auto subtitles with Whisper (`Xenova/whisper-base`, q8) running in the browser through transformers.js 4.3.2, or import / paste an SRT file.
- **Cards:** finds numbers and units in each line (Arabic digits, Chinese numerals such as 百分之二十, scales like 万 / 亿 / thousand), picks one per line, and writes a short caption from the same clause. Every card can be ticked off, edited or added by hand.
- **Animation:** the card pops in, the number counts up, a marker highlight sweeps behind it, then it fades out.
- **Export:** records the canvas plus the video's audio with MediaRecorder (MP4 where the browser supports it, otherwise WebM).

## Notes
- UI is English by default; a toggle switches to Chinese.
- Auto subtitles need the page to reach the Hugging Face model files, so they work when the page is hosted normally (for example on Netlify), not inside a sandboxed preview.
- Export runs in real time: keep the tab in front while it records.
- Not yet tested in a real browser end to end.
