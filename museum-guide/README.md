# Museum Guide (电子博物馆)

A pocket museum guide for a phone. You search for a museum, get a page in that museum's own mood, pick a route, and at each stop you can read or listen to a short talk in Chinese or English.

This is a first version (MVP). It covers two museums in Toronto, six stops each. Any other museum you search for is plainly shown as not made yet.

Live: https://xylabai.com/museum/

- **Art Gallery of Ontario (AGO):** Moments Contained, The Canoe, Man Changing into Thunderbird, The Seine at Chatou, Galleria Italia with Danh Vo, Henry Moore Sculpture Centre
- **Royal Ontario Museum (ROM):** Tomb of General Zu Dashou, The Paradise of Maitreya, Gordo the Barosaurus, Parasaurolophus, Light of the Desert (a 900-carat cerussite), Coffin of Djedmaatesankh

This is an unofficial personal project. It is not made, approved or sponsored by either museum, and it uses no museum logos, labels or audio-guide text.

## What is inside

| Path | What it is |
| --- | --- |
| `index.html`, `app.js` | The page: search, museum pages, routes, player |
| `guide.js` | All the content, generated from `source/content.py` |
| `audio/` | 24 MP3 files, one per stop and language |
| `img/` | Six photos (credits below) |
| `source/` | Scripts that build the content and the audio |

It is a static site with no dependencies. Serve the folder with any static server and open `index.html`.

## Offline use

While the page is open it downloads all pictures and audio into memory and says when it is ready. After that, playback survives a lost signal as long as the page stays open. Reloading or closing the page needs a connection again.

## Facts and dates

Opening hours, closures and gallery numbers were read from the museums' own websites on December 25, 2026. Check them again before a visit. The page itself marks what could not be confirmed.

## Rebuild

1. Edit `source/content.py`, then run it to write `guide.json`.
2. Run `lex.py` once to add pronunciations for names, then `gen.py zh` and `gen.py en`.
3. Run `build.py` to write `guide.js` with the audio lengths.

The scripts expect the Kokoro and SenseVoice models from the [sherpa-onnx releases](https://github.com/k2-fsa/sherpa-onnx/releases) in a `models/` folder. The models are not included here, and the paths at the top of `lex.py` and `eng.py` need to point to your copy.

## Credits

The voices are synthetic: Kokoro multi-lang v1.1 (Apache 2.0) run with sherpa-onnx.

Photos come from Wikimedia Commons, cropped and resized:

| File | Subject | Author | Licence |
| --- | --- | --- | --- |
| `renoir.jpg` | The Seine at Chatou | Pierre-Auguste Renoir | Public domain |
| `galleria.jpg` | Galleria Italia | bobistraveling | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| `gordo.jpg` | Barosaurus at the ROM | KristyVan | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| `zu.jpg` | Tomb of General Zu Dashou | Laslovarga | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| `maitreya.jpg` | The Paradise of Maitreya | Daderot | CC0 |
| `djed.jpg` | Coffin of Djedmaatesankh | Daderot | CC0 |

The cropped versions of the CC BY-SA photos are shared under the same licence.

<details>
<summary>中文说明</summary>

手机上用的博物馆随身导览。搜索博物馆，进入那座馆自己风格的页面，选路线，走到作品前可以看，也可以听，中英双语。

目前是第一版，只有多伦多的 AGO 和 ROM，每馆 6 件。非官方个人作品，和两座博物馆没有关系。语音是合成的。开放时间和展厅信息查自官网，日期是 2026 年 12 月 25 日，去之前请再看一眼。

</details>
