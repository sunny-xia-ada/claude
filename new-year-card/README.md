# new-year-card · Year of the Goat e-card (丁未 2027)

A mobile-first Chinese New Year card. Yidan's own XYLab paintings of a pink baby goat play the scenes; a hanging scroll unrolls into a spring couplet (春联) with the recipient's name woven into the first character of each line (鹤顶格).

## How it plays

1. **Opening:** the leaping goat bounds in from the side onto a warm gold ground, then the waiting goat appears with a rolled scroll floating above it.
2. **Pull the wool (薅羊毛, friend version only):** swipe (or tap) the goat to pull off a tuft of pink curly wool; it floats up and turns into a line of luck (薅到一整年不加班…). After three tufts the scroll drops onto the goat and opens by itself. The tufts are drawn over the painting; the painting itself is untouched.
3. **Unroll:** in the client version, tap or swipe down and the scroll opens: banner (横批) on top, upper line on the right, lower line on the left, "致 + name" in the middle.
   The middle of the open scroll holds a round, fan-shaped vignette of the sitting goat painting with a short wish under it (万事胜意 for friends, 鸿运当头 for clients).
4. **Wishes:** tap the lanterns, the 福 charm or the orchid to pop a New Year wish (different each tap).
5. **Seal:** a cinnabar seal stamps the bottom corner: the sender's name (friend version) or XYLab (client version).
6. **Ending:** rolling the scroll back up shows the sleeping goat.
   **Counting sheep (数羊, friend version only):** tap the sleeping goat or the little fence above it and a small lamb jumps the fence; at the eighth lamb the goat says a hidden whisper. The sender writes the whisper in the maker (`w`, up to 40 characters); if it's empty, a default line with the recipient's name is used.
7. **Reply (friend version only):** a guestbook where friends write a wish back.

## Two versions, one link each

| | Friend | Client |
|---|---|---|
| Couplets | playful (羊羊得意, 钱包鼓鼓…) | formal (丁未纳福, 万事亨通…) |
| Waiting painting | dancing goat | close-up portrait |
| Seal | sender's name (`from`), else XYLab | XYLab |
| Guestbook | yes | no |
| Pull the wool before the scroll opens | yes (3 tufts) | no |
| Counting-sheep whisper at the end | yes | no |

Open the page with no parameters to get the **maker** (做一张贺卡 button): type the recipient, pick friend or client, optionally the characters to embed, swap couplets, copy the personal link.

Link parameters: `to` (recipient, up to 12 characters), `type` (`friend` or `client`), `from` (seal name, friend version), `w` (counting-sheep whisper, friend version), `k` (1–2 characters to embed; default is the last two Chinese characters of `to`, with titles like 总 / 老师 / 先生 removed), `c` (couplet number).

## Files

- `index.html`, `card.css`, `card.js`: the card, the scroll, couplets, wishes, guestbook and maker.
- `art.js`: code-drawn pieces (gold ground, lanterns, 福 charm, sparkles). It also still holds an earlier code-painted goat that the card no longer uses.
- `art/`: Yidan's paintings, compressed to 1200 px (`sit.jpg` is a 520 px crop for the scroll's centre). **© XYLab, all rights reserved.** They are not covered by any open licence in this repo.
- `fonts/`: Ma Shan Zheng (SIL Open Font License, see `fonts/ma-shan-zheng/OFL.txt`), split by Unicode range so a phone only downloads the slices it needs.
- `edge-functions/api/xcard/[[default]].js`: guestbook API for EdgeOne Pages.

To change a scene, replace a file in `art/` or edit `CONFIG.art` at the top of `card.js`.

## Guestbook back end

The guestbook needs the edge function and a KV store; on GitHub Pages or a plain static host the card works but the guestbook says it is not open yet.

- Deploy on EdgeOne Pages with this folder (or its `edge-functions/`) at the project root.
- Bind a KV namespace as `xcard_kv`, or reuse the Christmas tree's `xtree_kv` (keys here start with `nyc_`, so they don't mix).
- Optional `ADMIN_PASSWORD` environment variable for `POST /api/xcard/admin` (`{"password":"…","action":"comments"}` to list, `"action":"delete","id":"…"` to remove).

Nothing here is deployed yet; where it goes live is Yidan's call.

<details>
<summary>中文说明</summary>

羊年电子贺卡：小羊（Yidan 的 XYLab 原画）跳进来。朋友版要先在小羊身上「薅羊毛」，每薅一把飞出一团卷毛变成一句好运，薅满三把卷轴掉下来展开；客户版点一下或下滑就展开。卷轴是嵌名春联，中间是圆扇形的小羊画和一句祝福；朋友版结尾点睡觉的小羊数羊，数到第 8 只出现悄悄话（制作时填写）；点灯笼、福字、兰花会弹出祝福；最后盖印章。朋友版春联俏皮、印章是你的名字、有留言板；客户版春联稳重、盖 XYLab 印、没有留言板。不带参数打开页面就是「做一张贺卡」，填名字生成专属链接。留言板需要放到 EdgeOne Pages 并绑定 KV 才能用。画作版权归 XYLab 所有。

</details>
