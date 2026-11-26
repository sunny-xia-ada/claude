/* Generic framework: labels, enumerations and reflection prompts. Personal content comes from BUILD_CONTENT
   (content.private.js in the private build, content.blank.js in the public build) or from an imported content file. */
const PRESET = (() => {
  const KIND = {
    user_quote:{label:'用户原话',short:'原话'},
    conversation_fact:{label:'对话事实',short:'事实'},
    assistant_summary:{label:'当时的助手总结',short:'助手总结'},
    interpretation:{label:'复盘解读',short:'解读'},
    self_entry:{label:'我的记录',short:'我的记录'}
  };
  const TAGS = ['身体','职业','创造','学习','关系','自由'];
  const wishOrigins = ['内在需求','外部期待','羡慕','焦虑','好奇','其他','未知'];
  const wishStatuses = ['未开始','进行中','实现','部分实现','未实现','主动调整','已不再需要','信息不足'];
  const wishNext = ['继续','改写','小规模实验','放弃','暂不决定'];
  const loopSteps = [
    {id:'s1',name:'自我觉察',en:'Self-awareness',q:'我真实地喜欢什么、需要什么？'},
    {id:'s2',name:'价值与需要',en:'Values',q:'哪些东西值得长期保护？'},
    {id:'s3',name:'普通的一天',en:'Life Design',q:'我希望普通的一天如何度过？'},
    {id:'s4',name:'目标与行动系统',en:'Goals & Systems',q:'我需要创造什么条件，而不是强迫自己成为什么人？'},
    {id:'s5',name:'体验反馈',en:'Feedback & Iteration',q:'真实体验是否符合预期？我是否要调整选择？'}
  ];
  const modes = [
    {id:'focus',name:'重点探索'},{id:'maintain',name:'日常维护'},{id:'space',name:'留出空间'},{id:'pause',name:'暂停'},{id:'undecided',name:'尚未决定'}
  ];
  const focusModes = [
    {id:'explore',name:'重点探索'},{id:'maintain',name:'日常维护'},{id:'space',name:'留出空间'},{id:'pause',name:'暂停'},{id:'undecided',name:'尚未决定'}
  ];
  const dayCats = [
    {id:'work',name:'工作',c:'#C9C3E3'},{id:'sleep',name:'睡眠',c:'#B7BFD9'},{id:'commute',name:'通勤',c:'#D3D4DA'},
    {id:'move',name:'运动',c:'#EBC3CE'},{id:'learn',name:'学习',c:'#D8CDEB'},{id:'create',name:'创造',c:'#E3C8E6'},
    {id:'relate',name:'关系',c:'#F0D3D3'},{id:'chores',name:'家务',c:'#DCD8CF'},{id:'free',name:'自由时间',c:'#EEDCE8'},
    {id:'rest',name:'休息',c:'#CFE0DD'},{id:'other',name:'其他',c:'#E2E0E6'}
  ];
  const dayQuestions = [
    {id:'dq1',q:'早晨怎样开始？'},{id:'dq2',q:'我愿意做怎样的工作？'},{id:'dq3',q:'身体如何活动？'},
    {id:'dq4',q:'晚上想与谁相处或独处？'},{id:'dq5',q:'哪些时间不希望被占用？'},{id:'dq6',q:'当计划被打乱时，什么仍然值得保护？'}
  ];
  const tests = [
    {id:'desire',name:'欲望测试',q:'如果没有任何人知道我实现了这个目标，我还想实现它吗？'},
    {id:'process',name:'过程测试',q:'我是否愿意重复实现它所需要的日常行为？'},
    {id:'cost',name:'代价测试',q:'我知道需要牺牲什么，并愿意接受这些代价吗？'},
    {id:'persist',name:'持续性测试',q:'这个目标来自长期反复出现的需求，而不是一时的焦虑或羡慕吗？'},
    {id:'control',name:'控制权测试',q:'我是否有足够的主动权去推动这个目标？'},
    {id:'compat',name:'兼容性测试',q:'它是否与我珍视的其他生活部分相容？'},
    {id:'value',name:'价值测试',q:'即使最终结果没有实现，这个过程对我仍有价值吗？'}
  ];
  const xfields = [
    ['underlyingNeed','我真正想满足的需要'],['evidence','支持它的历史证据'],['dailyProcess','我愿意投入的日常过程'],
    ['controllableActions','我能控制的行动'],['externalDependencies','不可控的结果与依赖'],['experiment','最小可行实验（例如 2–4 周，也可自定义）'],
    ['resources','时间、金钱、精力成本'],['tradeoffs','我需要暂停或减少什么'],['feedbackPlan','我会收集哪些反馈（定量或定性）'],
    ['reviewDate','观察日期'],['decisionRules','继续、调整或停止的条件'],['actualFeedback','实际体验'],['nextAction','下一步']
  ];
  const goalStatuses = [
    {id:'draft',name:'草稿'},{id:'exploring',name:'探索中'},{id:'testing',name:'实验中'},{id:'reviewed',name:'已复盘'},
    {id:'continue',name:'继续'},{id:'adjust',name:'调整'},{id:'stop',name:'停止'}
  ];
  const journalCore = [
    {id:'q1',k:'关于快乐',q:'过去一年，哪些时刻即使没有任何产出，我也感到非常幸福？'},
    {id:'q2',k:'关于热爱',q:'哪些事情不需要别人督促，我已经主动重复了很久？'},
    {id:'q3',k:'关于消耗',q:'哪些事情虽然看起来有价值，却让我持续感到疲惫？'},
    {id:'q4',k:'关于证明',q:'我还有哪些目标，是为了证明自己值得被喜欢、认可或尊重？'},
    {id:'q5',k:'关于遗憾',q:'如果未来五年一直维持现在的生活，我最大的遗憾可能是什么？'},
    {id:'q6',k:'关于足够',q:'在哪些方面，我其实已经拥有足够多的东西？'},
    {id:'q7',k:'关于未来',q:'如果 2027 年不需要向任何人交代成绩，我最想怎样度过这一年？'}
  ];
  const journalDeep = [
    {id:'d1',q:'今年最幸福的一个普通日子是什么样？'},
    {id:'d2',q:'哪些愿望是我主动发现的，哪些是外界提供给我的？'},
    {id:'d3',q:'我在什么时候最像自己？什么时候感觉在表演某种自己？'},
    {id:'d4',q:'有没有什么看似失败的事，实际上帮助我更了解自己？'},
    {id:'d5',q:'我想给亲密、友谊、独处分别保留怎样的空间？'},
    {id:'d6',q:'哪些东西不需要再优化，也不需要商业化？'},
    {id:'d7',q:'哪些能力与资源能够增加长期选择权？'},
    {id:'d8',q:'如果只保护三件最重要的事情，我会选什么？（可选择不回答。）'},
    {id:'d9',q:'我在未来一年想试验什么，而不是承诺一定成功什么？'}
  ];
  return {KIND,TAGS,wishOrigins,wishStatuses,wishNext,loopSteps,modes,focusModes,dayCats,dayQuestions,tests,xfields,goalStatuses,journalCore,journalDeep,...JSON.parse(JSON.stringify(BUILD_CONTENT))};
})();
