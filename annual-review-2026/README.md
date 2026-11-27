# MY LIFE, MY DEFINITION · Personal Life Design Studio

A private annual review studio: a single-file website with no backend and no third-party analytics or AI services.

## Versions

| Version | Where | Contains your own text | Safe to deploy publicly |
|---|---|---|---|
| Blank | `dist-public/index.html` or `dist-public.zip` | No | Yes |
| Private | `dist/index.html`, plus the private claude.ai preview | Yes | No |
| Content file | `private/my-2026-content.json` | Yes | Never upload it |

Only the blank version and the code are in this repo.

## Deploy the blank version to Netlify

1. Open Netlify's drag-and-drop deploy page.
2. Drag in the `dist-public` folder (or `dist-public.zip`). Don't drag the whole `annual-review-2026` folder.
3. Open the deployed URL on your phone or computer. The home page says it's the blank version.
4. Tap “Import my content”, choose `my-2026-content.json`, and confirm. The content is saved only in that browser.
5. On another device, import it again there.

If you already wrote in the private preview, export a backup first in “Data → Copy backup / Download .json”. The backup includes the review content too, so importing it into the blank version restores everything you wrote.

## Language

The page opens in English. The **中文** button in the top bar switches to Chinese, **EN** switches back, and the choice is remembered in that browser.

The studio keeps its labels and all saved data in Chinese internally, so switching language never changes what's stored, and backups made in either language import the same way. In English mode, `src/i18n.js` swaps each Chinese UI string on the page for its entry in `src/i18n.en.js` as it renders. What you write yourself is left exactly as you wrote it; only an entry that is word for word the same as a UI label (say, a tag) shows in English.

## Files

- `src/content.private.js`: personal content from the review document, built into the private version only. **This file is not in the GitHub repo** and stays on your own devices; without it, `node build.mjs` builds only the blank version.
- `src/content.blank.js`: neutral content for the blank version.
- `src/i18n.en.js`, `src/i18n.js`: English strings and the language switch.
- `src/data.base.js`: the shared framework: labels, statuses, reflection questions and test questions.
- `src/core.js`: storage, routing, bindings, motion, and content file import.
- `src/views1.js`: home, timeline, authentic self.
- `src/views2.js`: wish archive, life design, goal lab.
- `src/views3.js`: journal, manifesto and safe share, data and privacy.
- `src/styles.css`, `src/index.template.html`: visual system and page skeleton.
- `build.mjs`: run `node build.mjs` in this folder (Node 18+) to build `dist/` and `dist-public/`.

## Run locally

- Double-click `dist-public/index.html`.
- Or run `python3 -m http.server 8000` inside `dist-public/` and open http://localhost:8000.

## Data and privacy

- Content lives in the browser's localStorage under the key `mlmd-studio-v1`; the language choice is under `mlmd-lang`.
- It isn't encrypted and doesn't sync across devices. Clearing browser data, a private window or another browser will hide it.
- Back up regularly from “Data”.
- Anyone can open the blank version's URL, but they only see the empty template, never your content.
- Content files and backups hold your full review. Keep them on your own devices or private cloud storage.
- To share publicly, use “Manifesto → Safe share” to make a standalone share page with only the items you tick.

<details>
<summary>中文说明</summary>

> 网站默认显示英文，点右上角「中文」切换到中文，点「EN」切回英文，选择会记在这个浏览器里。切换语言不会改动已保存的内容。

## MY LIFE, MY DEFINITION · Personal Life Design Studio

这是一个私人年度复盘工作台，单文件网站，没有后端，不调用第三方分析或 AI 服务。

### 两个版本

| 版本 | 位置 | 是否含你的原文 | 可以公开部署吗 |
|---|---|---|---|
| 空白版 | `dist-public/index.html` 或 `dist-public.zip` | 不含 | 可以 |
| 私人版 | `dist/index.html`，以及 claude.ai 私人预览 | 含 | 不可以 |
| 内容文件 | `private/my-2026-content.json` | 含 | 绝对不要上传 |

### 部署空白版到 Netlify

1. 打开 Netlify 的拖拽部署页面。
2. 把 `dist-public` 这个文件夹（或 `dist-public.zip`）拖进去。不要拖整个 `annual-review-2026` 文件夹。
3. 用手机或电脑打开部署好的网址，首页会提示「这是空白版」。
4. 点「导入我的内容」，选择 `my-2026-content.json`，确认导入。内容只保存在这个浏览器里。
5. 换设备时，在那台设备上再导入一次。

在私人预览里已经写过内容的话，先在预览页「数据 → 复制备份／下载 .json」导出备份。备份里也带着复盘稿内容，所以直接导入空白版，能连同你写的内容一起恢复。

### 文件

- `src/content.private.js`：复盘稿里的个人内容，只打包进私人版。**这个文件不在 GitHub 仓库里**，只留在自己的设备上；没有它时 `node build.mjs` 只生成空白版。
- `src/content.blank.js`：空白版的中性内容。
- `src/data.base.js`：通用框架，包括标签、状态、反思问题和检验问题。
- `src/core.js`：存储、路由、绑定、动效，以及内容文件的导入。
- `src/views1.js`：首页、时间长廊、真实自我。
- `src/views2.js`：愿望档案、生活设计、目标实验室。
- `src/views3.js`：手记、宣言与脱敏分享、数据与隐私。
- `src/styles.css`、`src/index.template.html`：视觉系统与页面骨架。
- `build.mjs`：在项目根目录运行 `node build.mjs`（需要 Node 18+），会同时生成 `dist/` 和 `dist-public/`。

### 本地运行

- 双击 `dist/index.html` 就能打开。
- 也可以在 `dist/` 目录里运行 `python3 -m http.server 8000`，然后访问 http://localhost:8000。

### 数据与隐私

- 内容存在浏览器的 localStorage 里，键名 `mlmd-studio-v1`。
- 内容不加密，也不跨设备同步。清理浏览器数据、用无痕窗口或换浏览器，都会看不到这些内容。
- 请定期在「数据」里备份。
- 空白版的网址谁都能打开，但别人只能看到空白模板，看不到你的内容。
- 内容文件和备份文件里有你的完整复盘，只保存在自己的设备或私人网盘里。
- 公开分享时，用「宣言 → 脱敏分享」生成独立分享页。分享页里只有你勾选的内容。

</details>
