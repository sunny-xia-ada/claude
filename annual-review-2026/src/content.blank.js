/* PUBLIC build: neutral, empty content. Nothing personal lives here.
   A person's own content arrives only by importing their content file in their own browser. */
const BUILD_KIND = 'public';
const BUILD_CONTENT = (() => {
  const names = ['第一段', '第二段', '第三段', '第四段', '第五段', '第六段'];
  const en = ['Chapter I', 'Chapter II', 'Chapter III', 'Chapter IV', 'Chapter V', 'Chapter VI'];
  const periods = ['一月 – 二月', '三月 – 四月', '五月 – 六月', '七月 – 八月', '九月 – 十月', '十一月'];
  const chapters = names.map((t, i) => ({id: 'c' + (i + 1), period: periods[i], title: t, en: en[i], question: '这段时间，我真正想从生活里得到什么？', entries: []}))
    .concat([{id: 'c7', period: '十二月', title: '尚未发生的章节', en: 'The unwritten chapter', question: '我希望这一段怎样发生？', future: true, entries: []}]);
  const copy = {
    title: '我的年度复盘',
    quote: '', quoteEn: '',
    intro: ['这是一个只属于你的复盘工作台。所有内容只保存在你自己的浏览器里，这个网址本身不包含任何个人内容。'],
    introFoldTitle: '', introFold: '', introAsk: '', threeQ: [],
    homeMapTitle: '我的价值地图',
    homeMapLede: '把你在意的需求整理成节点，每个节点都可以写下证据和想保护的东西。',
    timelineLede: '按时间回看发生过的事、说过的话，以及你现在怎么看它们。',
    selfMapTitle: '我的价值地图',
    selfMapLede: '记录长期的行为和反复出现的需求，而不是给自己贴标签。',
    essaysTitle: '自述', essaysNote: '',
    autopsyBoundary: '这里的原因只是待检验的假设，需要逐个愿望回填与核对。',
    hypothesesTitle: '假设',
    lifeLede: '先写下想过的普通一天，再决定年度主线和取舍。',
    manifestoTitle: '我的定义',
    closingQuote: '', closingQuoteNote: '', closingProse: '',
    closingQuestion: '新的一年，我希望怎样使用自己的时间？'
  };
  return {chapters, authenticity: '「原话」「事实」「解读」等标注用来区分材料来源。你自己写下的记录会标为「我的记录」。', nodes: [], essays: [], hypotheses: [], directions: [], goalExamples: [], manifesto: [], copy};
})();
