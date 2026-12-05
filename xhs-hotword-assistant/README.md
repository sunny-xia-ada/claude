# Xiaohongshu Hot-Word & Copy Assistant

A single-page tool for Xiaohongshu (小红书, RED) creators, built as a private claude.ai artifact for a live demo at the AI Share Meeting.

## What it does

1. **Paste posts.** Xiaohongshu has no open API, so there is no scraper. You paste a batch of posts (titles, body text, comments, hashtags), separated by `---`.
2. **Analyze.** Claude sums up hot words (with a 1–5 heat score), viral title formulas, opening hooks, and emoji/hashtag patterns. Hashtag and emoji counts are also computed locally in the page.
3. **Fact-check.** Every health, science, nutrition or skincare claim in the posts is labelled *credible*, *questionable* or *pseudoscience*, with a short reason and a more accurate wording.
4. **Write.** Give a topic, a tone and a length, and Claude drafts a new post (three title options, body, hashtags) that reuses the patterns found in step 2 while avoiding any claim flagged in step 3.

The "fill sample posts" button loads six fictional example posts for demos.

A **backup library** holds the top 20 Xiaohongshu hot-search titles with their heat scores, taken from the third-party list at 46.la (unofficial, read Dec 5, 2026). One click fills them into the input, so the demo works without pasting anything.

## How it runs

- `index.html` is the whole app: plain HTML, CSS and JavaScript, no build step.
- It calls Claude through the claude.ai artifact runtime (`claude.use("sample")`, declared as the `sample` capability). Opened outside claude.ai, the page loads but the analyze and write buttons show a notice instead of results.
- The UI text is in Chinese because the tool is for Chinese-language content.

<details>
<summary>中文说明</summary>

小红书热词和文案助手：粘贴一批笔记（标题、正文、评论、话题标签，用 --- 分隔），页面会归纳热词和爆款套路（标题公式、开头钩子、emoji 和标签用法），把健康/科学类说法标成"可信 / 存疑 / 伪科学"并说明理由，最后按主题、风格和篇幅生成一篇新文案，并避开被标出的不实说法。

页面在 claude.ai 里以私密 artifact 运行，调用 Claude 完成分析和写作；在 claude.ai 之外打开时只能看界面。"填入示例笔记"里的 6 篇笔记是虚构的示例。"备用素材库"收录了 46.la 第三方热榜（非官方）2026 年 12 月 5 日的前 20 条小红书热搜，可一键填入。

</details>
