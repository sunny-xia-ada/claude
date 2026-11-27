# Annual review · Friends version

One link for all your friends. The site holds nobody's personal content, has no backend, and uses no third-party analytics or AI services. What each person writes stays in their own browser, and nobody can see anyone else's.

## What it adds to the blank version

1. **Setup**: on first visit, enter a name, the year to look back on and the year to plan for. The home title, masthead, contents and Markdown export all follow. Change them anytime from the home page or “Data”.
2. **Dimension library**: 16 common life dimensions (body & health, friends, money & security…). Only the ones you pick appear on the value map, and names and content can be edited. Timeline tags follow the picked dimensions.
3. **Memory prompt library**: 14 prompts to help people remember the year (what you photographed most, what you did for the first time…), plus your own. Picked prompts appear in every period of the timeline, answered separately for each. The timeline has 6 periods of two months each.
4. **Friend packs**: a small set of content prepared for one friend: a note, pre-picked dimensions and prompts, and journal questions for them. Importing only adds; it never overwrites what they've written.

Everything else works as before: local saving, JSON backup and import, Markdown export, safe share page, mobile first, reduced motion.

The page opens in English; the **中文** button in the top bar switches to Chinese and **EN** switches back. See the [blank version's README](../annual-review-2026/README.md#language) for how the language switch works.

## Deploy to Netlify

Drag `friends-site.zip` (or the `dist` folder) onto the Deploys page of a Netlify project. Don't drag the whole `annual-review-friends` folder.

## Make a pack for a friend

1. Open the deployed site and tap “Data → Open the pack maker” at the top right (there's also a link at the bottom of the home page).
2. Write your name, your friend's name and a note, pick dimensions and prompts, and write the questions you want to ask.
3. Fill in the deployed URL under “Site URL”, then either:
   - tap “Copy link” and send the link to your friend. Opening it shows your note and an import button; or
   - tap “Download .json” and send the file. Your friend picks it in “Data → Import a backup or friend pack”.
4. The link carries your note, so anyone with the link can read it. Send it only to that friend. The link is decoded only in your friend's browser; Netlify's servers never see what comes after `#`.
5. The pack maker's draft is saved only on your device. It isn't part of your own review backup and never includes your own review content.

### Pack format

```json
{
  "app": "mlmd-studio",
  "kind": "friend-pack",
  "version": 1,
  "from": "Your name",
  "to": "Your friend's name",
  "note": "A note",
  "reviewYear": 2026,
  "nextYear": 2027,
  "dimensions": ["health", "friends", "A dimension you wrote"],
  "prompts": ["photos", "A prompt you wrote"],
  "questions": ["A question for your friend"]
}
```

Everything except the first three fields is optional. `dimensions` and `prompts` take library IDs or plain text. The ID list is under “Pack format” at the bottom of the pack maker.

## Files

- `dist/index.html`: the deployable site (one file). `friends-site.zip` is the zipped copy.
- `src/content.friends.js`: neutral chapter text, the dimension library and the memory prompt library.
- `src/friends.js`: setup, years, the libraries, pack import and the pack maker, and startup.
- `src/i18n.en.js`, `src/i18n.js`: English strings and the language switch.
- The other `src/` files come from the blank version's framework, with changes to year display and export.
- `build.mjs`: run `node build.mjs` in this folder (Node 18+) to rebuild `dist/`.

This folder holds nobody's personal review content, so it's fine in a public repo.

## Data and privacy

- Content lives in the browser's localStorage under `mlmd-studio-v1`; pack drafts are stored separately under `mlmd-pack-maker`, and the language choice under `mlmd-lang`.
- It isn't encrypted and doesn't sync across devices. Clearing browser data, a private window or another browser will hide it. Remind friends to back up regularly from “Data”.

<details>
<summary>中文说明</summary>

> 网站默认显示英文，点右上角「中文」切换到中文，点「EN」切回英文，选择会记在这个浏览器里。切换语言不会改动已保存的内容。

## 年度复盘 · 朋友通用版

一个网址给所有朋友用。网站本身不含任何人的个人内容，没有后台，不调用第三方分析或 AI 服务。每个人写下的东西只保存在自己的浏览器里，互相看不到。

### 和空白版相比多了什么

1. **开场设置**：第一次打开时填称呼、回看哪一年、展望哪一年，首页标题、刊头、目录、导出的 Markdown 都会跟着变。之后在首页或「数据」里随时修改。
2. **维度库**：16 个通用的生活维度（身体与健康、朋友、金钱与安全感……），选了才出现在价值地图里，名称和内容都能改。时间长廊的标签也跟着已选维度走。
3. **回想提示库**：14 个帮人想起这一年的提示（相册里拍得最多的是什么、第一次做了什么……），也可以自己加。选中的提示会出现在时间长廊的每一段时间里，每段各写各的。时间长廊分成 6 段，每段两个月。
4. **朋友导入包**：给某位朋友特别准备的一小份内容，包括寄语、预选的维度和提示、想请对方回答的手记问题。导入只会添加，不会覆盖对方已经写的东西。

其余功能和原来一样：本地保存、JSON 备份与导入、Markdown 导出、脱敏分享页、手机优先、减少动效。

### 部署到 Netlify

把 `friends-site.zip`（或 `dist` 文件夹）拖到 Netlify 项目的 Deploys 页面。不要拖整个 `annual-review-friends` 文件夹。

### 给某位朋友做导入包

1. 打开部署好的网站，点右上角「数据 → 打开导入包制作页」（首页底部也有入口）。
2. 写你的名字、朋友的称呼和寄语，挑维度和提示，写想问的问题。
3. 在「网站网址」里填部署后的网址，然后：
   - 点「复制链接」，把链接发给朋友。朋友打开就会看到你的寄语和导入按钮。
   - 或者点「下载 .json」，把文件发给朋友，朋友在「数据 → 导入备份或朋友导入包」里选择这个文件。
4. 链接里带着寄语原文，拿到链接的人都能看到，请只发给这位朋友。链接只在朋友的浏览器里解开，Netlify 的服务器看不到 `#` 后面的内容。
5. 制作页的草稿只保存在你这台设备上，不会进入你自己的复盘备份，也不会带上你自己的复盘内容。

#### 导入包格式

```json
{
  "app": "mlmd-studio",
  "kind": "friend-pack",
  "version": 1,
  "from": "你的名字",
  "to": "朋友的称呼",
  "note": "寄语",
  "reviewYear": 2026,
  "nextYear": 2027,
  "dimensions": ["health", "friends", "自己写的维度"],
  "prompts": ["photos", "自己写的提示"],
  "questions": ["想请朋友回答的问题"]
}
```

除了前三项，其他都可以省略。`dimensions` 和 `prompts` 里可以写库里的编号，也可以直接写文字。编号列表在制作页底部的「导入包格式说明」里。

### 文件

- `dist/index.html`：可以部署的网站（单文件）。`friends-site.zip` 是它的压缩包。
- `src/content.friends.js`：中性的章节文字、维度库和回想提示库。
- `src/friends.js`：开场设置、年份、维度库和提示库、导入包的导入与制作页、启动。
- 其余 `src/` 文件来自原来的空白版框架，改动了年份显示和导出。
- `build.mjs`：在这个文件夹里运行 `node build.mjs`（Node 18+）重新生成 `dist/`。

这个文件夹里没有任何人的个人复盘内容，可以放进公开仓库。

### 数据与隐私

- 内容存在浏览器的 localStorage 里，键名 `mlmd-studio-v1`；导入包草稿单独存在 `mlmd-pack-maker`。
- 不加密，也不跨设备同步。清理浏览器数据、用无痕窗口或换浏览器都会看不到。请提醒朋友定期在「数据」里备份。

</details>
