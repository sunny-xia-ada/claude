# claude

Backups of things Yidan and Claude made together.

## annual-review-2026 · MY LIFE, MY DEFINITION

The **blank version and code** of the annual review studio. This repo is public, so it holds no review content:

- No private build `dist/`, no content files `private/*.json`, no `src/content.private.js`, and no backup `.json`.
- Your own content stays on your devices. Open the blank version and use “Import my content” to load it.

Details in [annual-review-2026/README.md](annual-review-2026/README.md).

### Connect to Netlify

1. In Netlify, choose **Add new project → Import an existing project → GitHub** and pick this repo.
2. Branch: the default branch.
3. **Publish directory**: `annual-review-2026/dist-public`.
4. **Build command**: leave empty (`dist-public/index.html` is already built).
5. Deploy. Every push to this repo then updates the blank version.

## annual-review-friends · Friends version

One link for all your friends, with nobody's personal content in it. Details in [annual-review-friends/README.md](annual-review-friends/README.md).

For Netlify, make a second project from this repo with **Publish directory** `annual-review-friends/dist` and an empty build command.

## christmas-tree · Gesture Christmas tree

A particle Christmas tree you control with your hands through the webcam: a gift box opens to reveal the tree, an open palm turns it into a galaxy, a fist rebuilds it, a peace sign changes its colour, and a pinch grabs a wish card. It plays synthesized Christmas music and can record the interaction as a short split-screen video (selfie + tree). Self-contained static site; photos you add stay in your own browser.

- Live: `https://sunny-xia-ada.github.io/claude/christmas-tree/`
- Details in [christmas-tree/README.md](christmas-tree/README.md).

## new-year-card · Year of the Goat e-card

A Chinese New Year card for 2027 (丁未): Yidan's XYLab goat paintings, a scroll that unrolls into a spring couplet with the recipient's name in it, friend and client versions by link, wishes on tap, a seal and a guestbook. Details in [new-year-card/README.md](new-year-card/README.md). The paintings are © XYLab.

## Language

Both sites open in English. The **中文** button in the top bar switches to Chinese (and **EN** switches back); the choice is remembered in that browser. Switching language never changes your saved data.

## GitHub Pages

`index.html` at the repo root is the entry page linking both versions. In **Settings → Pages**, set Source to **Deploy from a branch**, pick the branch and **/ (root)**, then save:

- Entry: `https://sunny-xia-ada.github.io/claude/`
- Blank version: `https://sunny-xia-ada.github.io/claude/annual-review-2026/dist-public/`
- Friends version: `https://sunny-xia-ada.github.io/claude/annual-review-friends/dist/`

<details>
<summary>中文说明</summary>

> 网站默认显示英文，点右上角「中文」切换到中文，点「EN」切回英文，选择会记在这个浏览器里。切换语言不会改动已保存的内容。

## claude

Yidan 和 Claude 一起做的东西的备份。

### annual-review-2026 · MY LIFE, MY DEFINITION

年度复盘工作台的**空白版和代码**。仓库是公开的，所以这里没有任何复盘内容：

- 不含私人版 `dist/`、内容文件 `private/*.json`、`src/content.private.js` 和任何备份 `.json`。
- 你的内容只留在自己的设备上，打开空白版后用「导入我的内容」载入。

详细说明见 [annual-review-2026/README.md](annual-review-2026/README.md)。

#### 连到 Netlify

1. 在 Netlify 里选 **Add new project → Import an existing project → GitHub**，选这个仓库。
2. Branch 选默认分支。
3. **Publish directory** 填 `annual-review-2026/dist-public`。
4. **Build command** 留空（`dist-public/index.html` 已经构建好）。
5. 部署。以后每次往这个仓库推送，Netlify 会自动更新空白版。

### annual-review-friends · 朋友通用版

一个网址给所有朋友用的复盘工作台，不含任何人的个人内容。详细说明见 [annual-review-friends/README.md](annual-review-friends/README.md)。

连 Netlify 时另建一个项目，同样选这个仓库，**Publish directory** 填 `annual-review-friends/dist`，Build command 留空。

### christmas-tree · 手势圣诞树

用摄像头手势玩的粒子圣诞树：礼物盒开场，张手变星河，握拳聚回，比耶换颜色，捏合抓祝福卡片，有合成的圣诞背景音乐，还能录成分镜小视频（自拍 + 圣诞树）。照片只存在自己的浏览器里。

- 网址：`https://sunny-xia-ada.github.io/claude/christmas-tree/`

### GitHub Pages

仓库根目录的 `index.html` 是入口页，链接到两个版本。在仓库 **Settings → Pages** 里，Source 选 **Deploy from a branch**，分支选默认分支，文件夹选 **/ (root)**，保存后：

- 入口：`https://sunny-xia-ada.github.io/claude/`
- 空白版：`https://sunny-xia-ada.github.io/claude/annual-review-2026/dist-public/`
- 朋友通用版：`https://sunny-xia-ada.github.io/claude/annual-review-friends/dist/`

</details>
