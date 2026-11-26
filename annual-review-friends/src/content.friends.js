/* FRIENDS build: one public link for everyone. Neutral, empty content; nothing personal lives here.
   Each visitor's own words stay in their own browser. A friend pack (made in the pack maker) only adds a note,
   picked dimensions, prompts and questions, and it is imported in the friend's own browser. */
const BUILD_KIND = 'public';
const BUILD_FLAVOR = 'friends';
const BUILD_CONTENT = (() => {
  const names = ['第一段', '第二段', '第三段', '第四段', '第五段', '第六段'];
  const en = ['Chapter I', 'Chapter II', 'Chapter III', 'Chapter IV', 'Chapter V', 'Chapter VI'];
  const periods = ['一月 – 二月', '三月 – 四月', '五月 – 六月', '七月 – 八月', '九月 – 十月', '十一月 – 十二月'];
  const chapters = names.map((t, i) => ({id: 'c' + (i + 1), period: periods[i], title: t, en: en[i], question: '这段时间，我真正想从生活里得到什么？', entries: []}));
  const copy = {
    title: '',
    quote: '', quoteEn: '',
    intro: ['这是一个只属于你的复盘工作台。你写下的内容只保存在你自己的浏览器里，这个网址本身不包含任何人的个人内容，也没有后台。'],
    introFoldTitle: '', introFold: '', introAsk: '', threeQ: [],
    homeMapTitle: '我的价值地图',
    homeMapLede: '从维度库里挑几个你在意的方面，或自己新增。每个维度都可以写下证据、需求和想保护的东西。',
    timelineLede: '按时间回看发生过的事、说过的话，以及你现在怎么看它们。挑几个回想提示，它们会出现在每一段时间里。',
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

/* Starter libraries. Generic wording on purpose: a friend picks what fits, nothing appears until picked. */
const DIM_LIB = [
  {id: 'health', name: '身体与健康', en: 'Health', hint: '睡眠、运动、饮食、精力，哪一项最影响我的状态？'},
  {id: 'work', name: '工作与事业', en: 'Work', hint: '工作里哪些部分让我投入，哪些只是在消耗？'},
  {id: 'growth', name: '学习与成长', en: 'Growth', hint: '这一年我在哪方面变得更会了？'},
  {id: 'express', name: '表达与创作', en: 'Expression', hint: '我用什么方式把心里的东西做出来？'},
  {id: 'money', name: '金钱与安全感', en: 'Money', hint: '多少钱、怎样的储备，会让我觉得安心？'},
  {id: 'family', name: '家人', en: 'Family', hint: '我希望和家人保持怎样的距离与联系？'},
  {id: 'friends', name: '朋友', en: 'Friendship', hint: '哪些朋友让我放松，我想多见谁？'},
  {id: 'partner', name: '伴侣与亲密关系', en: 'Intimacy', hint: '在亲密关系里，我需要什么，也愿意给出什么？'},
  {id: 'solitude', name: '独处与休息', en: 'Rest', hint: '什么样的休息真正让我恢复？'},
  {id: 'home', name: '居住与环境', en: 'Home', hint: '我想住在怎样的空间和城市里？'},
  {id: 'play', name: '兴趣与玩乐', en: 'Play', hint: '不为任何目的，我纯粹喜欢做什么？'},
  {id: 'adventure', name: '旅行与新鲜感', en: 'Adventure', hint: '我想去哪里，想尝试什么第一次？'},
  {id: 'autonomy', name: '独立与自主', en: 'Independence', hint: '哪些决定我希望完全由自己来做？'},
  {id: 'community', name: '社群与贡献', en: 'Community', hint: '我想为谁、为什么事出一份力？'},
  {id: 'meaning', name: '意义与信念', en: 'Meaning', hint: '什么让我觉得这样活着是值得的？'},
  {id: 'beauty', name: '美与生活品味', en: 'Taste', hint: '日常里哪些小东西让我觉得生活是好的？'}
];
const PROMPT_LIB = [
  {id: 'photos', text: '翻翻这段时间的相册，拍得最多的是什么？'},
  {id: 'people', text: '这段时间里，和谁待在一起的时间最多？'},
  {id: 'firsts', text: '这段时间我第一次做了什么？'},
  {id: 'proud', text: '有哪件事，现在想起来还会有点骄傲？'},
  {id: 'tired', text: '什么事情最消耗我？'},
  {id: 'laugh', text: '记得哪一次笑得很开心？'},
  {id: 'spend', text: '这段时间钱和时间主要花在了哪里？值得吗？'},
  {id: 'learned', text: '学到或想明白了一件什么事？'},
  {id: 'changed', text: '有什么想法或习惯在这段时间改变了？'},
  {id: 'grateful', text: '想感谢谁，或者感谢什么？'},
  {id: 'place', text: '去过的哪个地方让我印象最深？'},
  {id: 'letgo', text: '放下了什么，或者想放下什么？'},
  {id: 'body', text: '这段时间身体的感觉怎么样？'},
  {id: 'sentence', text: '如果用一句话形容这段时间，会是什么？'}
];
