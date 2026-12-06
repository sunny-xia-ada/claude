# AI Store Operations Assistant (demo)

A single-page demo of an AI assistant that runs one weekly operating loop for a small local dessert shop (Douyin / Meituan / Xiaohongshu style), built as a private claude.ai artifact.

The page is told as one dessert shop window (concept 6 from `concepts/`): the display case with hanging sales tags is the store data, sticky notes on the glass are the diagnosis, loyalty cards for regulars are the personas, a chalkboard menu is the ad plan, a recipe card plus a film strip is the script and storyboard, and opening the door for 7 days is the simulated launch. A sticky awning bar tracks the six steps; reveal-on-scroll, drifting step numbers and a product ticker add motion, which is turned off for viewers who ask for reduced motion. The earlier dark scroll-story version is in git history.

It starts from loading data: step 00 asks for the orders CSV (required) and the ads CSV (optional), by file or paste, or offers the fictional sample shop. Nothing below shows until data is loaded. The AI shop manager then lists what it read (rows, dates, products, channels, customers, platforms) and how each result is computed, before the weekly brief. It is written from the shop owner's side: right after the hero, a weekly owner brief says how business went in one line, lists three things to do this week (which dessert to push, how to split the ad budget, which video to shoot) and asks for one approval, which runs the simulated week. Each step then leads with one plain-language point; tables, persona details, the full ad breakdown and the script sit behind "see more" taps.

**All data is fictional.** The sample dessert shop "Cloud Dessert House" (云朵甜品屋) and every number in it are generated in the browser. The page does not connect to any store back office or ad account and never spends money. The ad plan is a suggestion only.

## The loop

1. **Store data**: revenue, orders, average order value, repeat rate, refund rate, ad spend and ad ROI, last 14 days vs the 14 before; daily chart, products, order hours, channels.
2. **AI diagnosis**: what is going well, what needs attention, and next actions, each with the number behind it.
3. **Customer personas**: customers grouped by main ordering time × age band × gender; share, AOV, favourite products, channels, peak hours, repeat rate and a promotion playbook per persona.
4. **Ad (投流) plan**: weekly budget split by platform from recent ROI (at least 10% kept for testing), goal switch (sales / new customers / ROI), target audiences, A/B creatives to test, day × time-slot pacing, target ROI and CPA caps, stop-loss rules, and a per-creative tracking table with suggestions. An **adjustable ad simulator** (推广模拟器) lets the owner drag the weekly budget (¥300 to ¥10,000), change each platform's share (the others rescale) and pick the featured dessert, and instantly see estimated spend, revenue, orders, new customers and return per ¥1, compared with the AI's suggested split. Returns fall off once spend goes past a platform's usual level. The estimate is a simple model from the loaded ad data; the simulated launch uses the same settings.
5. **Script & storyboard**: pick product, persona, platform, length (15s/30s) and hook type; get titles, timed voice-over, post copy with hashtags and a shot list. Creatives in the ad plan link straight here. (It writes the storyboard; it does not render video.)
6. **Simulated launch**: runs the plan for 7 simulated days, shows platform and A/B results and a review, then writes the results back into the data. Round 2 re-runs diagnosis, personas and the plan on the updated data, keeps each winning creative and tests a new hook against it.

## How it runs

- `index.html` is the whole app: plain HTML, CSS and JavaScript, no build step.
- Diagnosis, plan, scripts and simulation come from rules inside the page, so it works anywhere, including outside claude.ai.
- Inside claude.ai the page can also ask Claude (the artifact `sample` capability) to rewrite the diagnosis or the script. Elsewhere those buttons stay hidden.

## Loading data

The data layer is one object, `DATA = { orders, ads }`, in the same shape as two CSV files. Step 00 (进货) at the top of the page takes them by upload or paste:

- `orders.csv`: `date, hour, channel, product, qty, amount, customer_id, gender, age_band, area, is_new, refund`
- `ads.csv`: `date, platform, campaign, creative, spend, impressions, clicks, orders, revenue`

Example headers with fictional rows are in [`templates/`](templates/). The full fictional sample shop (28 days, 1,323 orders, 140 ad rows) is in [`sample-data/`](sample-data/), the same data the page fills in or downloads from step 00. Imported data stays in the browser. **Never commit a real shop's data to this public repo.**

The UI text is in Chinese because the tool is for Chinese shops.

## UI options

[`ui-options/index.html`](ui-options/index.html) shows ten visual directions for a dessert-shop version of the dashboard (same fictional data, one rendered screen each), inspired by patterns common on the Godly / Recent gallery. It is a picker, not part of the app.

[`concepts/index.html`](concepts/index.html) shows ten non-dashboard forms for the same weekly loop: a chat with an AI shop manager, a weekly magazine, a comic strip, swipeable suggestion cards, a work log, a shop window, a loop canvas, a letter, a timeline diary and a voice assistant. Also a picker.

<details>
<summary>中文说明</summary>

AI 店铺运营助手演示：用一扇甜品橱窗讲完整个闭环的单页工具（橱窗＝店铺数据，玻璃便签＝AI 诊断，会员卡＝客户画像，黑板菜单＝投流计划，配方卡和胶片＝脚本分镜，开门营业＝模拟投放）。从装数据开始：第一步上传或粘贴订单表（必须）和推广表（可选），也可以一键填入或下载虚构的示例数据（`sample-data/` 里也有）；装好后 AI 店长先列出读到了什么、怎么算的，再出周报。按店长视角写：开头一张店长周报，一句话讲生意、三件这周要做的事、一个需要点头的决定；细节都收在「看更多」里，按「店铺数据 → AI 诊断 → 客户画像 → 投流计划 → 脚本分镜 → 模拟投放复盘」跑一周一轮的运营闭环，复盘结果写回数据后进入下一轮。

- 示例甜品店「云朵甜品屋」和所有数字都是虚构的，在浏览器里生成。页面不连接任何店铺后台或广告账户，不会花钱，投流计划只是建议。
- 诊断、计划、脚本和模拟由页面内的规则生成；在 claude.ai 里打开时，可以点「让 Claude 写」改写诊断和脚本。
- `ui-options/` 是甜品店版本的 10 个界面方案预览页，用来挑风格。
- `concepts/` 是 10 种「不是 dashboard」的形式（对话、周刊、连环画、卡片流、日志、橱窗、画布、信、时间轴、语音），同一个闭环。
- 以后接真实数据：在页面底部导入订单表和投放表两张 CSV，列名见上方和 `templates/` 里的模板。数据只在浏览器里处理。真实店铺数据不要提交到这个公开仓库。

</details>
