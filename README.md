# claude

Yidan 和 Claude 一起做的东西的备份。

## annual-review-2026 · MY LIFE, MY DEFINITION

年度复盘工作台的**空白版和代码**。仓库是公开的，所以这里没有任何复盘内容：

- 不含私人版 `dist/`、内容文件 `private/*.json`、`src/content.private.js` 和任何备份 `.json`。
- 你的内容只留在自己的设备上，打开空白版后用「导入我的内容」载入。

详细说明见 [annual-review-2026/README.md](annual-review-2026/README.md)。

### 连到 Netlify

1. 在 Netlify 里选 **Add new project → Import an existing project → GitHub**，选这个仓库。
2. Branch 选默认分支。
3. **Publish directory** 填 `annual-review-2026/dist-public`。
4. **Build command** 留空（`dist-public/index.html` 已经构建好）。
5. 部署。以后每次往这个仓库推送，Netlify 会自动更新空白版。

## annual-review-friends · 朋友通用版

一个网址给所有朋友用的复盘工作台，不含任何人的个人内容。详细说明见 [annual-review-friends/README.md](annual-review-friends/README.md)。

连 Netlify 时另建一个项目，同样选这个仓库，**Publish directory** 填 `annual-review-friends/dist`，Build command 留空。

## GitHub Pages

仓库根目录的 `index.html` 是入口页，链接到两个版本。在仓库 **Settings → Pages** 里，Source 选 **Deploy from a branch**，分支选默认分支，文件夹选 **/ (root)**，保存后：

- 入口：`https://sunny-xia-ada.github.io/claude/`
- 空白版：`https://sunny-xia-ada.github.io/claude/annual-review-2026/dist-public/`
- 朋友通用版：`https://sunny-xia-ada.github.io/claude/annual-review-friends/dist/`
