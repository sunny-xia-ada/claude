# WeChat Article Layout

A one-page browser tool that turns Markdown or plain text into a nicely styled WeChat Official Account (公众号) article.

1. Paste your article on the left.
2. Pick one of ten styles (Ink, Mint, Editorial, Tech, Sunset, Sakura, Kraft, Night, Lavender, Black & gold), a colour and a text size.
3. Check the phone preview on the right.
4. Press **Copy for WeChat** and paste into the body of the WeChat editor.

## How it works

- Every style is written as inline `style` attributes, because the WeChat editor removes `<style>` tags and classes.
- The first `# ` line becomes the article title shown in the preview. Type it into WeChat's own title field; it is not included in the copied body.
- `==text==` makes a highlight and `---` makes a divider.
- Readers can't open outside links in WeChat, so links become numbered references at the end of the article. Links to `mp.weixin.qq.com` stay as links.
- Image links show as placeholders in the preview. WeChat tries to save web images when you paste; re-upload any that fail in the editor.
- This copy opens in English (`DEFAULT_LANG = 'en'`). The **中文** button switches the interface and sample article to Chinese, and the choice is remembered in that browser. Set `DEFAULT_LANG` to `'zh'` to open in Chinese.

Open `index.html` in a browser. It needs no build step; it loads [marked](https://marked.js.org/) 4.3.0 from cdnjs.

## Hosted version with image search (`site/`)

`site/index.html` is the same tool plus an **Images** panel, meant to be hosted on Netlify (a private Claude page can't reach outside image libraries).

- Search photos from [Unsplash](https://unsplash.com/) and [Pexels](https://www.pexels.com/) (photographers' work, free for commercial use) or [Wikimedia Commons](https://commons.wikimedia.org/). Unsplash and Pexels go through a Netlify Function (`functions/images.mjs`) so the API keys stay on the server: set `UNSPLASH_ACCESS_KEY` and `PEXELS_API_KEY` in the Netlify site's environment variables, then redeploy. Inserting an Unsplash photo triggers its download endpoint, and the caption credits the photographer, as both APIs ask. The Pexels option is hidden in the panel for now (Pexels has paused new API keys); the function code is kept, so removing `hidden` from its button brings it back.
- Your headings are offered as search words; you can type your own. English words find more photos.
- Each result shows its author and licence, with a link to its source page. Results show at full sharpness; click a picture to see it large, then press **Insert** to put it after the paragraph where your cursor is; the title, author and licence go into the caption.
- The interface follows the browser language: Chinese for a Chinese browser, English otherwise. The **中文 / EN** button switches it.
- **13 more styles** from the earlier XYLAB layout tool (Loopy Cute, Executive Gray, Ethereal Sky, Techno Cyber, Urban Pulse, Wonyoungism, Algorithm Art, Archive 2026, Solidcore, Bottari, Pearl Editorial, Glory Afterimage, Fantasy Archive), 23 in all. They are rewritten with inline styles only, so gradients, glass blur, shadows and tilts became close solid colours, borders and colour blocks.
- **6 Korean-magazine styles** (Seoul Paper, Oat Latte, Sage Studio, Cobalt Zine, Gallery White, Seoul Night), 29 in all: quiet paper colours, numbered chapter labels on headings, hairline quotes. A dropdown groups the styles (Minimal, Editorial, Korean magazine, Creative, Soft & cute, Bold, Dark, or all), and the chips show the chosen group.
- **6 Creative styles** (Riso Print, Daily Press, Scrapbook, Blueprint, Memphis Pop, Film Strip), 35 in all: two-colour risograph, newspaper rules, tape-and-paper collage, blueprint labels, Memphis colour blocks, film-scene labels.
- **Page colours survive pasting.** WeChat drops the background of a wrapper that holds the whole article, so themes with a page colour give every block its own coloured section, and quotes go out as sections instead of `<blockquote>` (WeChat replaces that with its own grey-bar style).
- **Smart layout** button, ported from that tool's rule-based restructure: short lines without end punctuation become headings, lines in quote marks become quotes, paragraphs over about three sentences are split, and the middle words of long English paragraphs are bolded. The first `# ` title, lists, quotes, tables, images and code blocks are left alone. Undo with Ctrl/Cmd+Z in the editor.
- **Illustrations** tab in the image panel: fixed, curated sets hosted with the site (`site/ill/`), picked by style: Hand-drawn doodles (Open Doodles, 33), Hand-drawn people (Open Peeps, 25), Pastel people (Humaaans in a pastel palette, 32) and Soft 3D objects (Microsoft Fluent Emoji 3D, 61). Open Doodles, Open Peeps and Humaaans are CC0; Fluent Emoji is MIT and its caption credits Microsoft. Details in `site/ill/LICENSES.txt`. Photo search is still there under **Search photos**.
- **Decorations** button: static inline SVG dividers (wave, dots, vine, diamond, scallop, stars), small icons (star, heart, flower, sparkle, leaf, quote mark) and frames (box with star, corners, soft panel). They use the theme colour, solid fills only, with no ids, gradients, filters or animation, because a paste test showed WeChat keeps static SVG but strips those. In the editor they are lines like `{{deco:wave}}`, or `{{frame:box}}` … `{{/frame}}` around framed text.
- `site/svg-test.html` is a separate test page: copy its content into the WeChat editor to see whether plain SVG shapes, tap-triggered SVG animation and id-referenced gradients survive a normal paste.
- Deploy: publish the `site/` folder as is; there is no build step.
- Second address: https://xylabai.com/wechat-layout/ is a static copy in the `xylabai` repo (`wechat-layout/`). Its photo search calls this Netlify site's function, which allows that origin, so the key stays here and this site has to stay up. After changing `site/index.html` or `site/ill/`, copy the change there too and keep its full `IMG_API` address.

<details>
<summary>中文说明</summary>

一个网页小工具，把 Markdown 或纯文本排成好看的公众号文章。

1. 左边粘贴文章。
2. 从 10 套风格里选一个（墨白、薄荷、杂志、科技、暖橘、樱粉、牛皮纸、夜读、薰衣草、黑金），再选主题色和字号。
3. 右边看手机预览。
4. 点「复制到公众号」，到公众号编辑器正文里粘贴。

- 所有样式都写成行内样式，因为公众号编辑器会删掉 `<style>` 和 class。
- 第一行 `# ` 会作为预览里的文章标题，请填到公众号的标题栏，复制的正文里不含它。
- `==文字==` 是高亮，`---` 是分隔线。
- 公众号里外部链接点不开，会变成文末的参考链接；`mp.weixin.qq.com` 的链接保留。
- 这份代码默认英文界面；把 `DEFAULT_LANG` 改成 `'zh'` 就默认中文。
- 预览里图片显示为占位。粘贴后公众号会尝试转存网络图片，失败的请在编辑器里重新上传。

**联网版（`site/`）：** 在同样的工具上加了「插图」面板，放在 Netlify 上用。搜图可以搜 Unsplash、Pexels（摄影师作品，免费商用）和 Wikimedia Commons，小标题会自动变成搜索词。Unsplash 和 Pexels 走 Netlify Function（`functions/images.mjs`），key 只放在服务器：在 Netlify 网站的环境变量里填 `UNSPLASH_ACCESS_KEY` 和 `PEXELS_API_KEY`，再重新部署。点一下就插到光标所在段落后面，摄影师名字会写进图注。Pexels 暂停发新 key，面板里的 Pexels 选项先藏起来了，代码还在，去掉按钮上的 `hidden` 就能恢复。界面语言跟随浏览器，中文浏览器默认中文。

联网版还加了旧版 XYLAB 排版工具的 13 套主题（共 23 套），改写成只用行内样式，渐变、毛玻璃、阴影、倾斜换成了接近的纯色、边框和色块。后来又加了 6 套韩系杂志风主题（首尔纸本、燕麦拿铁、鼠尾草、钴蓝杂志、画廊白、首尔之夜，共 29 套）：安静的纸色、小标题带章节编号、细线引用。风格栏有下拉分类（简约、杂志、韩系杂志、创意、温柔可爱、潮流撞色、深色，或全部），下面只显示选中分类的风格。再后来加了 6 套创意主题（孔版印刷、报纸头条、手账拼贴、蓝图、孟菲斯、胶片电影，共 35 套）。带底色的主题会把底色铺到每一段上，因为公众号会去掉包住整篇文章那层的背景；引用也改成普通区块，不用会被公众号换成灰线样式的引用标签。另有「一键智能排版」按钮：没有句末标点的短句变小标题，引号括起的句子变引用，超过约三句的段落拆短，长英文段落中间的词加粗；第一行标题、列表、引用、表格、图片和代码块不动。编辑框里按 ⌘/Ctrl+Z 可撤销。

插图面板新增「插画库」：固定的插画放在网站上，按风格选：手绘涂鸦（Open Doodles，33 张）、手绘人物（Open Peeps，25 张）、小清新人物（Humaaans，换成淡彩配色，32 张）、小清新物件（微软 Fluent 3D 表情，61 个）。前三套是 CC0，不用署名；Fluent 是 MIT 许可，图注会注明微软。许可说明见 `site/ill/LICENSES.txt`。原来的搜图还在「搜图」里。

编辑框新增「装饰」按钮：静态 SVG 分割线（波浪、圆点、藤叶、菱形、花边、星星）、小图标（星、爱心、小花、闪光、叶子、引号）和边框（星星框、四角框、淡色底框），颜色跟随主题色，只用纯色，不用 id、渐变、滤镜和动画，因为实测公众号只保留静态 SVG。编辑框里显示为 `{{deco:wave}}` 这样的一行，边框是 `{{frame:box}}` … `{{/frame}}` 包住内容。

`site/svg-test.html` 是单独的测试页：把内容复制粘贴到公众号编辑器，看静态 SVG、点击动画和靠 id 的渐变能不能留下来。

</details>
