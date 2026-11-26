'use strict';
/* ================= JOURNAL ================= */
const ALLQ = P.journalCore.map(q => ({...q, group: 'core'})).concat(P.journalDeep.map(q => ({...q, k: '深挖', group: 'deep'})), [{id: 'free', k: '自由记录', q: '想到什么就写什么。', group: 'free'}]);
const qById = id => ALLQ.find(q => q.id === id) || {id, k: '', q: id};
function entriesFor(qid) { return state.journal.entries.filter(e => e.questionId === qid).sort((a, b) => (b.date || b.createdAt).localeCompare(a.date || a.createdAt)); }
function qcard(q) {
  const es = entriesFor(q.id), sk = state.journal.skipped[q.id];
  const st = es.length ? '<span class="pill share">已写 ' + es.length + ' 条 · ' + fmtD(es[0].date) + '</span>' : sk ? '<span class="pill">已跳过</span>' : '<span class="pill">待探索</span>';
  return '<button type="button" class="qcard' + (es.length ? ' done' : sk ? ' skipped' : '') + '" data-act="desk" data-q="' + q.id + '"><span class="k">' + esc(q.k) + '</span><span class="qq">' + esc(q.q) + '</span><span class="st">' + st + '</span></button>';
}
VIEWS.journal = () => {
  const tabs = [['questions', '问题'], ['all', '全部记录'], ['summary', '我的年度复盘']];
  let body = '';
  if (ui.jTab === 'questions') {
    body = '<div class="section-title" style="margin-top:6px"><h2 style="font-size:1.25rem">七个核心问题</h2></div><div class="q-grid">' + P.journalCore.map(q => qcard({...q})).join('') + '</div>' +
      '<div class="section-title" style="margin-top:28px"><h2 style="font-size:1.25rem">可选深挖</h2></div><div class="q-grid">' + P.journalDeep.map(q => qcard({...q, k: '深挖'})).join('') + '</div>' +
      (ALLQ.some(q => q.group === 'pack') ? '<div class="section-title" style="margin-top:28px"><h2 style="font-size:1.25rem">朋友为我准备的问题</h2></div><div class="q-grid">' + ALLQ.filter(q => q.group === 'pack').map(q => qcard(q)).join('') + '</div>' : '') +
      '<div class="section-title" style="margin-top:28px"><h2 style="font-size:1.25rem">自由记录</h2></div><div class="q-grid">' + qcard(ALLQ.find(q => q.id === 'free')) + '</div>';
  } else if (ui.jTab === 'all') {
    const tags = Array.from(new Set(state.journal.entries.flatMap(e => e.tags || [])));
    let list = state.journal.entries.slice().sort((a, b) => (b.date || b.createdAt).localeCompare(a.date || a.createdAt));
    if (ui.jTag !== 'all') list = list.filter(e => (e.tags || []).includes(ui.jTag));
    if (ui.jPriv !== 'all') list = list.filter(e => e.privacy === ui.jPriv);
    if (ui.jSearch) { const s = ui.jSearch.toLowerCase(); list = list.filter(e => (e.content || '').toLowerCase().includes(s)); }
    body = '<div class="btn-row" style="margin-bottom:10px"><input class="input" id="jSearch" style="max-width:260px" placeholder="搜索手记" value="' + esc(ui.jSearch) + '" data-live="jsearch">' +
      uiSeg('jPriv', [{id: 'all', name: '全部'}, {id: 'private', name: '私人'}, {id: 'shareable', name: '可分享'}], '隐私') +
      (tags.length ? '<select class="input" id="jTag" style="width:auto" data-act-change="jTag"><option value="all">全部标签</option>' + tags.map(t => '<option' + (ui.jTag === t ? ' selected' : '') + '>' + esc(t) + '</option>').join('') + '</select>' : '') + '</div>' +
      (list.length ? '<div class="j-entries">' + list.map(e => '<div class="j-entry"><div class="m"><span class="mono">' + fmtD(e.date) + '</span><span>' + esc(qById(e.questionId).k) + '</span>' + privPill(e.privacy) + (e.tags || []).map(t => '<span class="tag">' + esc(t) + '</span>').join('') + '<button class="btn xs" data-act="desk" data-q="' + e.questionId + '">打开</button></div>' +
        '<p class="small muted">' + esc(qById(e.questionId).q) + '</p><p class="c">' + esc(e.content) + '</p></div>').join('') + '</div>' :
        '<div class="empty"><b>' + (state.journal.entries.length ? '没有符合条件的手记' : '还没有手记') + '</b><span>从任意一个问题开始。一次写一句也可以。</span></div>');
  } else {
    const md = annualSummary(ui.summaryScope);
    body = '<p class="prose" style="margin-bottom:14px">只汇总你亲自填写的内容、你主动「收入我的复盘」的历史材料，以及你确认过的目标与宣言。不会把任何假设写成你的自述；没回答的问题会显示为待探索。</p>' +
      '<div class="btn-row" style="margin-bottom:12px">' + uiSeg('summaryScope', [{id: 'private', name: '私人完整版'}, {id: 'shareable', name: '仅可分享内容'}], '范围') +
      '<button class="btn sm" data-act="sum-copy">复制 Markdown</button><button class="btn sm ghost" data-act="sum-dl">下载 .md</button></div>' +
      '<div class="preview-box" tabindex="0" aria-label="年度复盘预览">' + esc(md) + '</div>';
  }
  return chapHead('journal', YA() + ' → ' + YB() + ' 自我探索手记', 'Written slowly, revised freely', '不需要一次答完，也不需要写出正确答案。允许过几天再回来改变想法。每一条都可以单独保存、跳过、回看与编辑；手记默认是私人的。') +
  '<section class="wrap"><div class="tabs" role="tablist" style="margin-bottom:18px">' + tabs.map(([k, n]) => '<button role="tab" data-act="ui" data-k="jTab" data-v="' + k + '" aria-selected="' + (ui.jTab === k) + '">' + n + '</button>').join('') + '</div>' + body + '</section>';
};
LIVE.jsearch = el => { ui.jSearch = el.value; clearTimeout(LIVE._js); LIVE._js = setTimeout(rerender, 250); };
function deskSheet(qid) {
  return () => {
    const q = qById(qid), es = entriesFor(qid), dp = 'journal.drafts.' + qid;
    const d = state.journal.drafts[qid] || {};
    const tagOpts = Array.from(new Set(P.TAGS.concat(state.journal.entries.flatMap(e => e.tags || []))));
    return sheetHead(q.k || 'Journal', '<span class="desk-q">' + esc(q.q) + '</span>') +
      '<div style="display:grid;gap:16px">' +
      '<div class="field"><label for="draft-' + qid + '">新的一条</label><textarea class="input auto writing" id="draft-' + qid + '" data-bind="' + dp + '.content" placeholder="慢慢写。草稿会自动保留，点「保存这一条」后进入历史。" data-autofocus>' + esc(d.content || '') + '</textarea></div>' +
      '<div class="grid2"><div class="field"><label for="draft-date">日期</label><input class="input" type="date" id="draft-date" data-bind="' + dp + '.date" value="' + esc(d.date || today()) + '"></div>' +
        '<div class="field"><span class="lbl">隐私</span>' + privSwitch(dp + '.privacy', 'draft-priv') + '</div></div>' +
      '<div class="field"><span class="lbl">标签（可选）</span>' + chipsMulti(dp + '.tags', tagOpts) + '<div class="btn-row"><input class="input" id="draft-newtag" placeholder="新标签" style="max-width:200px"><button class="btn xs" data-act="draft-tag" data-q="' + qid + '">添加</button></div></div>' +
      '<div class="btn-row"><button class="btn primary" data-act="draft-save" data-q="' + qid + '">保存这一条</button>' +
        (qid !== 'free' ? '<button class="btn" data-act="q-skip" data-q="' + qid + '">' + (state.journal.skipped[qid] ? '取消跳过' : '暂时跳过') + '</button>' : '') + '</div>' +
      '<hr class="hr"><div class="section-title"><h2 style="font-size:1.1rem">历史记录</h2><span class="muted small">' + es.length + ' 条</span></div>' +
      (es.length ? es.map(e => { const b = 'journal.entries#' + e.id;
        return '<div class="j-entry"><div class="m"><input class="input" type="date" style="width:auto;padding:4px 8px" id="jd-' + e.id + '" aria-label="日期" data-bind="' + b + '.date" data-stamp="' + b + '.updatedAt" value="' + esc(e.date || '') + '">' + privSwitch(b + '.privacy', 'jp-' + e.id) +
          '<span>创建 ' + fmtDT(e.createdAt) + (e.updatedAt !== e.createdAt ? ' · 修改 ' + fmtDT(e.updatedAt) : '') + '</span><button class="btn xs danger" data-act="j-del" data-id="' + e.id + '">删除</button></div>' +
          '<textarea class="input auto writing" style="min-height:90px" id="jc-' + e.id + '" data-bind="' + b + '.content" data-stamp="' + b + '.updatedAt">' + esc(e.content) + '</textarea>' +
          ((e.tags || []).length ? '<div class="chips">' + e.tags.map(t => '<span class="tag">' + esc(t) + '</span>').join('') + '</div>' : '') + '</div>'; }).join('') :
        '<p class="muted small">这个问题还没有记录，仍是待探索。</p>') +
      '</div>';
  };
}
ACT['desk'] = el => { const q = el.dataset.q; if (!state.journal.drafts[q]) state.journal.drafts[q] = {content: '', date: today(), tags: [], privacy: 'private'}; openSheet(deskSheet(q)); };
ACT['draft-save'] = el => {
  const q = el.dataset.q, d = state.journal.drafts[q] || {};
  if (blank(d.content)) { toast('先写点什么再保存'); return; }
  const t = nowISO();
  state.journal.entries.push({id: uid('j'), questionId: q, content: d.content, date: d.date || today(), createdAt: t, updatedAt: t, tags: d.tags || [], privacy: d.privacy || 'private'});
  state.journal.drafts[q] = {content: '', date: today(), tags: [], privacy: d.privacy || 'private'};
  delete state.journal.skipped[q];
  touch(); refreshSheet(); toast('已保存到历史记录');
};
ACT['draft-tag'] = el => { const v = $('#draft-newtag').value.trim(); if (!v) return; const p = 'journal.drafts.' + el.dataset.q + '.tags'; const cur = getP(p, []) || []; if (!cur.includes(v)) setP(p, cur.concat([v])); refreshSheet(); };
ACT['q-skip'] = el => { const q = el.dataset.q; if (state.journal.skipped[q]) delete state.journal.skipped[q]; else state.journal.skipped[q] = true; touch(); refreshSheet(); };
ACT['j-del'] = async el => { if (await confirmBox('删除这条手记？', {danger: true, ok: '删除'})) { state.journal.entries = state.journal.entries.filter(e => e.id !== el.dataset.id); touch(); refreshSheet(); } };
ACT['sum-copy'] = () => copyText(annualSummary(ui.summaryScope), '年度复盘已复制');
ACT['sum-dl'] = () => download('我的年度复盘-' + stamp() + '.md', annualSummary(ui.summaryScope), 'text/markdown');

/* ================= MANIFESTO ================= */
VIEWS.manifesto = () => {
  const M = state.manifesto;
  const lines = M.lines.map((l, i) => '<div class="mf-line"><textarea class="auto" rows="1" id="mf-' + l.id + '" data-bind="manifesto.lines#' + l.id + '.text" aria-label="宣言第 ' + (i + 1) + ' 句">' + esc(l.text) + '</textarea>' +
    '<div class="ops"><button class="icon-btn" data-act="mf-move" data-id="' + l.id + '" data-d="-1" aria-label="上移"' + (i === 0 ? ' disabled' : '') + '>↑</button><button class="icon-btn" data-act="mf-move" data-id="' + l.id + '" data-d="1" aria-label="下移"' + (i === M.lines.length - 1 ? ' disabled' : '') + '>↓</button><button class="icon-btn" data-act="mf-del" data-id="' + l.id + '" aria-label="删除这一句">✕</button></div></div>').join('');
  return chapHead('manifesto', '我的 ' + YB() + ' 自我宣言', 'A definition I can revise', '下面是一份可编辑的候选宣言，不是已签署的承诺。可以逐句修改、删除、重新排序，或写下全新的句子。') +
  '<section class="wrap section"><div class="panel pad" style="padding-block:44px"><div class="mf">' +
    '<textarea class="auto" rows="1" id="mf-title" data-bind="manifesto.title" aria-label="宣言标题" style="font-family:var(--f-serif);font-weight:600;font-size:clamp(1.7rem,4.6vw,2.8rem);text-align:center;border:0;background:transparent;resize:none;width:100%;line-height:1.3;margin-bottom:22px">' + esc(M.title) + '</textarea>' +
    lines +
    '<div class="btn-row" style="justify-content:center;margin-top:18px"><button class="btn sm" data-act="mf-add">＋ 添加一句</button>' + (P.manifesto.length ? '<button class="btn sm ghost" data-act="mf-reset">恢复候选稿</button>' : '') + '</div>' +
    (C('quote') ? '<blockquote class="quote" style="margin:30px auto 0;max-width:30em">' + esc(C('quoteEn') || C('quote')) + (C('quoteEn') ? '<span class="en" style="font-family:var(--f-serif);font-style:normal">' + esc(C('quote')) + '</span>' : '') + '</blockquote>' : '') +
    '<div style="text-align:center;margin-top:26px;display:grid;gap:10px;justify-items:center">' +
      (M.confirmedAt ? '<span class="pill share">已确认 · ' + fmtDT(M.confirmedAt) + '</span><span class="small muted">之后再修改，需要重新确认才会更新年度复盘里的版本。</span>' : '<span class="pill">候选稿 · 尚未确认</span>') +
      '<div class="btn-row" style="justify-content:center"><button class="btn sm primary" data-act="mf-confirm">这是我现在的宣言</button><button class="btn sm" data-act="mf-ver">只保存一个版本</button></div></div>' +
    (M.versions.length ? '<details style="margin-top:20px"><summary class="small" style="cursor:pointer;text-align:center">历史版本（' + M.versions.length + '）</summary><ul class="ver-list" style="margin-top:10px">' + M.versions.slice().reverse().map(v => '<li><span>' + fmtDT(v.at) + (v.confirmed ? ' · 确认版' : '') + '</span><span class="btn-row"><button class="btn xs" data-act="mf-ver-view" data-v="' + v.id + '">查看</button><button class="btn xs" data-act="mf-ver-restore" data-v="' + v.id + '">恢复</button></span></li>').join('') + '</ul></details>' : '') +
  '</div></div></section>' +
  '<section class="wrap section"><div class="closing"><span class="eyebrow">Closing question</span>' +
    (C('closingQuote') ? '<blockquote class="quote" style="text-align:left">' + esc(C('closingQuote')) + (C('closingQuoteNote') ? '<span class="en">' + esc(C('closingQuoteNote')) + '</span>' : '') + '</blockquote>' : '') +
    (C('closingProse') ? '<p class="prose" style="text-align:left">' + esc(C('closingProse')) + '</p>' : '') +
    '<p class="big">' + esc(C('closingQuestion')) + '</p>' +
    '<textarea class="input auto writing" id="mf-closing" data-bind="manifesto.closing" placeholder="这里没有预设答案。" style="max-width:720px">' + esc(M.closing) + '</textarea></div></section>' +
  '<section class="wrap section narrow" style="margin:0 auto"><div class="field"><label for="mf-sum">我的年度总结（用自己的话，一句或几句）</label>' + ta('manifesto.summary', 'mf-sum', YA() + ' 对我来说是……', 'tall writing') + '</div>' +
    '<p class="small muted" style="margin-top:8px">在「自我探索手记 → 我的年度复盘」里可以看到汇总了全部亲自填写内容的完整版本。</p></section>' +
  '<section class="wrap section"><div class="section-title"><h2>脱敏分享</h2><span class="en">Share only what you choose</span></div>' + shareStudio() + '</section>';
};
ACT['mf-add'] = () => { const id = uid('m'); state.manifesto.lines.push({id, text: ''}); touch(); rerender(); setTimeout(() => { const f = document.getElementById('mf-' + id); f && f.focus(); }, 40); };
ACT['mf-del'] = el => { state.manifesto.lines = state.manifesto.lines.filter(l => l.id !== el.dataset.id); touch(); rerender(); };
ACT['mf-move'] = el => { const a = state.manifesto.lines, i = a.findIndex(l => l.id === el.dataset.id), j = i + Number(el.dataset.d); if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; touch(); rerender(); };
ACT['mf-reset'] = async () => { if (await confirmBox('把宣言恢复为候选稿？当前内容会先自动存为一个版本。', {ok: '恢复'})) { mfSnapshot(false); state.manifesto.title = C('manifestoTitle'); state.manifesto.lines = P.manifesto.map((t, i) => ({id: uid('m'), text: t})); touch(); rerender(); } };
function mfSnapshot(confirmed) { const M = state.manifesto; M.versions.push({id: uid('mv'), at: nowISO(), confirmed, title: M.title, lines: M.lines.map(l => l.text)}); }
ACT['mf-ver'] = () => { mfSnapshot(false); touch(); rerender(); toast('已保存一个版本'); };
ACT['mf-confirm'] = () => { mfSnapshot(true); state.manifesto.confirmedAt = nowISO(); state.manifesto.confirmedText = {title: state.manifesto.title, lines: state.manifesto.lines.map(l => l.text).filter(t => t.trim())}; touch(); rerender(); toast('已确认，这一版会出现在年度复盘里'); };
ACT['mf-ver-view'] = el => { const v = state.manifesto.versions.find(x => x.id === el.dataset.v); openSheet(() => sheetHead('Version · ' + fmtDT(v.at), esc(v.title || '')) + '<div class="preview-box" style="max-height:none">' + esc(v.lines.join('\n\n')) + '</div>'); };
ACT['mf-ver-restore'] = async el => { const v = state.manifesto.versions.find(x => x.id === el.dataset.v); if (!(await confirmBox('用这个版本替换当前宣言？当前内容会先自动存为一个版本。', {ok: '恢复'}))) return; mfSnapshot(false); state.manifesto.title = v.title; state.manifesto.lines = v.lines.map(t => ({id: uid('m'), text: t})); touch(); rerender(); };

/* ================= SHARE (sanitized) ================= */
function sharePool() {
  const pool = [];
  const M = state.manifesto;
  pool.push({key: 'mf-title', group: '宣言', label: M.title, text: () => M.title, kind: 'title'});
  M.lines.forEach(l => l.text.trim() && pool.push({key: 'mf-' + l.id, group: '宣言', label: l.text, text: () => l.text}));
  if (M.closing.trim()) pool.push({key: 'closing', group: '收尾回答', label: M.closing.slice(0, 60), text: () => M.closing});
  if (M.summary.trim()) pool.push({key: 'summary', group: '年度总结', label: M.summary.slice(0, 60), text: () => M.summary});
  allTimelineEntries().forEach(e => {
    if (tlEntryPrivacy(e) !== 'shareable') return; if (!e.custom && tlOv(e.id).hidden) return;
    const txt = e.custom ? [e.title, e.content].filter(Boolean).join('：') : e.text;
    if (!txt) return;
    pool.push({key: 'tl-' + e.id, group: '时间长廊', label: (e.dateLabel || '') + ' · ' + txt.slice(0, 50), text: () => '[' + kindLabel(e) + '] ' + (e.dateLabel ? e.dateLabel + ' · ' : '') + txt});
  });
  visibleNodes().forEach(n => pool.push({key: 'node-' + n.id, group: '价值维度（只含名称与当前关注）', label: n.name + ' · ' + ((P.focusModes.find(f => f.id === n.focus) || {}).name || '尚未决定'), text: () => n.name + '（' + ((P.focusModes.find(f => f.id === n.focus) || {}).name || '尚未决定') + '）'}));
  state.journal.entries.forEach(e => { if (e.privacy === 'shareable' && e.content.trim()) pool.push({key: 'j-' + e.id, group: '手记（已标为可分享）', label: e.content.slice(0, 50), text: () => qById(e.questionId).q + '\n' + e.content}); });
  state.goals.forEach(g => { if (g.confirmed && g.privacy === 'shareable' && g.title.trim()) pool.push({key: 'g-' + g.id, group: '已确认的目标（只含名称）', label: g.title, text: () => g.title}); });
  return pool;
}
function privateCount() {
  let n = 0;
  allTimelineEntries().forEach(e => { if (tlEntryPrivacy(e) === 'private') n++; });
  n += state.journal.entries.filter(e => e.privacy !== 'shareable').length;
  n += state.wishes.length + state.goals.filter(g => !(g.confirmed && g.privacy === 'shareable')).length;
  return n;
}
function shareSelection() { const pool = sharePool(); return pool.filter(p => state.share.selected[p.key]); }
function shareText() {
  const sel = shareSelection(); if (!sel.length) return '';
  const groups = {}; sel.forEach(p => { (groups[p.group] = groups[p.group] || []).push(p); });
  const L = [siteTitle(), YA() + ' → ' + YB(), ''];
  Object.keys(groups).forEach(g => { L.push('— ' + g.replace(/（.*）/, '') + ' —'); groups[g].forEach(p => L.push(p.text())); L.push(''); });
  return L.join('\n').trim() + '\n';
}
function shareHTML() {
  const sel = shareSelection();
  const groups = {}; sel.forEach(p => { (groups[p.group] = groups[p.group] || []).push(p); });
  const body = Object.keys(groups).map(g => '<section><h2>' + esc(g.replace(/（.*）/, '')) + '</h2>' + groups[g].map(p => '<p>' + esc(p.text()).replace(/\n/g, '<br>') + '</p>').join('') + '</section>').join('');
  return '<!doctype html>\n<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(siteTitle()) + ' · ' + YA() + ' → ' + YB() + '</title>' +
    '<style>body{margin:0;background:#F4F1F3;color:#1E1B26;font:16px/1.9 "Noto Serif SC","Songti SC",serif;padding:56px 20px}main{max-width:680px;margin:0 auto}' +
    'h1{font:400 2.2rem/1.1 "Bodoni Moda",Didot,Georgia,serif;letter-spacing:.06em;margin:0 0 6px}h1 i{color:#6A57A2}.s{font:italic 1rem Didot,Georgia,serif;color:#6B6579;margin-bottom:40px}' +
    'h2{font:500 .78rem/1 Menlo,monospace;letter-spacing:.16em;color:#6B6579;margin:36px 0 12px;text-transform:uppercase}p{margin:0 0 14px}footer{margin-top:50px;font:12px/1.6 Menlo,monospace;color:#6B6579}' +
    '@media(prefers-color-scheme:dark){body{background:#121017;color:#EEE9F2}h1 i{color:#C9B9F2}.s,h2,footer{color:#9A93A8}}</style></head>' +
    '<body><main><h1>' + mastheadHTML() + '</h1><p class="s">' + YA() + ' → ' + YB() + ' · A personal journey of self-discovery</p>' + body +
    '<footer>只包含作者主动选择分享的内容。</footer></main></body></html>\n';
}
function shareStudio() {
  const pool = sharePool();
  const groups = {}; pool.forEach(p => { (groups[p.group] = groups[p.group] || []).push(p); });
  const sel = pool.filter(p => state.share.selected[p.key]);
  return '<div class="grid2" style="align-items:start"><div class="panel pad" style="display:grid;gap:12px"><p class="small">只有你在这里勾选的内容会进入分享版本。标记为私人的条目、愿望档案、未确认或私人的目标、以及所有私人手记都不会出现在这个列表里（当前排除了 <b>' + privateCount() + '</b> 项私人内容）。生成的文本和静态页只包含勾选内容本身，不会附带隐藏数据。</p>' +
    '<div class="btn-row"><button class="btn xs" data-act="share-all">全选宣言</button><button class="btn xs ghost" data-act="share-none">全部取消</button></div>' +
    '<div class="share-list">' + Object.keys(groups).map(g => '<p class="lbl" style="margin:8px 8px 2px">' + esc(g) + '</p>' + groups[g].map(p => '<label><input type="checkbox" data-act-share="' + esc(p.key) + '"' + (state.share.selected[p.key] ? ' checked' : '') + '><span>' + esc(p.label) + '</span></label>').join('')).join('') + '</div></div>' +
    '<div style="display:grid;gap:10px"><span class="lbl">预览（已选 ' + sel.length + ' 项）</span><div class="preview-box" id="sharePreview" tabindex="0">' + (sel.length ? esc(shareText()) : '<span class="muted">还没有选择任何内容。</span>') + '</div>' +
    '<div class="btn-row"><button class="btn sm primary" data-act="share-copy"' + (sel.length ? '' : ' disabled') + '>复制分享文本</button><button class="btn sm" data-act="share-html"' + (sel.length ? '' : ' disabled') + '>下载静态分享页</button><button class="btn sm ghost" data-act="share-html-copy"' + (sel.length ? '' : ' disabled') + '>复制分享页 HTML</button></div>' +
    '<p class="small muted">分享页是一个独立的 HTML 文件，可以单独部署。请不要公开部署这个私人工作台本身。</p></div></div>';
}
document.addEventListener('change', e => { const k = e.target.dataset && e.target.dataset.actShare; if (k == null) return; if (e.target.checked) state.share.selected[k] = true; else delete state.share.selected[k]; touch(); const pv = $('#sharePreview'); rerender(); });
ACT['share-all'] = () => { sharePool().filter(p => p.group === '宣言').forEach(p => state.share.selected[p.key] = true); touch(); rerender(); };
ACT['share-none'] = () => { state.share.selected = {}; touch(); rerender(); };
ACT['share-copy'] = () => copyText(shareText(), '分享文本已复制');
ACT['share-html'] = () => download('my-definition-share-' + stamp() + '.html', shareHTML(), 'text/html');
ACT['share-html-copy'] = () => copyText(shareHTML(), '分享页 HTML 已复制');

/* ================= EXPORTS ================= */
const ynZh = a => ({yes: '是', no: '否', uncertain: '不确定'}[a] || '未回答');
function annualSummary(scope) {
  const shareOnly = scope === 'shareable';
  const ok = p => !shareOnly || p === 'shareable';
  const L = ['# ' + (state.profile.name ? state.profile.name + '的 ' : '我的 ') + YA() + ' 年度复盘', '', '> 只包含我亲自填写的内容、我主动保留的历史材料，以及我确认过的目标与宣言。' + (shareOnly ? '本版本只含标记为可分享的内容。' : '本版本为私人完整版。'), '', '生成时间：' + fmtDT(nowISO()), ''];
  const M = state.manifesto;
  if (M.summary.trim() && !shareOnly) L.push('## 一句话总结', '', M.summary.trim(), '');
  // journal
  const answered = [], pending = [];
  ALLQ.forEach(q => { const es = entriesFor(q.id).filter(e => ok(e.privacy)); if (es.length) answered.push([q, es]); else if (q.group === 'core') pending.push(q); });
  L.push('## 手记');
  if (!answered.length) L.push('', '（还没有' + (shareOnly ? '可分享的' : '') + '手记。）');
  answered.forEach(([q, es]) => { L.push('', '### ' + (q.k ? q.k + '：' : '') + q.q); es.slice().reverse().forEach(e => L.push('', '*' + fmtD(e.date) + '*', '', e.content.trim())); });
  if (pending.length) { L.push('', '**仍待探索：**'); pending.forEach(q => L.push('- ' + q.k + '：' + q.q)); }
  L.push('');
  // timeline
  const tl = allTimelineEntries().filter(e => ok(tlEntryPrivacy(e)) && (e.custom ? !(blank(e.title) && blank(e.content)) : (tlOv(e.id).kept && !tlOv(e.id).hidden)));
  const chv = P.chapters.filter(c => { const cs = state.timeline.chapters[c.id] || {}; return !shareOnly && (cs.view || cs.answer || promptAnswers(c.id).length); });
  if (tl.length || chv.length) {
    L.push('## 时间长廊：我保留的材料与我的看法');
    P.chapters.forEach(c => {
      const items = tl.filter(e => e.chapter === c.id); const cs = state.timeline.chapters[c.id] || {};
      const pa = shareOnly ? [] : promptAnswers(c.id);
      if (!items.length && !(cs.view && !shareOnly) && !(cs.answer && !shareOnly) && !pa.length) return;
      L.push('', '### ' + c.period + ' · ' + c.title);
      items.forEach(e => { const ov = tlOv(e.id);
        if (e.custom) L.push('- ' + (e.dateLabel || '日期未填') + ' · ' + [e.title, e.content].filter(Boolean).join('：').replace(/\n/g, ' '));
        else { L.push('- ' + e.dateLabel + '［' + kindLabel(e) + '］' + e.text); if (ov.correction && !shareOnly) L.push('  - 我的修正：' + ov.correction); if (ov.note && !shareOnly) L.push('  - 我的看法：' + ov.note); } });
      if (!shareOnly && cs.view) L.push('', '我现在的看法：' + cs.view.trim());
      if (!shareOnly && cs.answer) L.push('', c.question, '', cs.answer.trim());
      pa.forEach(([q, a]) => L.push('', q, '', a));
    });
    L.push('');
  }
  // self map
  const ns = visibleNodes();
  const touched = ns.filter(n => (n.focus && n.focus !== 'undecided') || (!shareOnly && ((n.items || []).length || n.reflection || (n.questions || []).length)));
  if (touched.length) {
    L.push('## 真实自我');
    touched.forEach(n => { L.push('', '### ' + n.name + (n.focus ? '（' + ((P.focusModes.find(f => f.id === n.focus) || {}).name) + '）' : ''));
      if (!shareOnly) { (n.items || []).forEach(it => L.push('- 证据：' + it.text + (it.date ? '（' + it.date + '）' : ''))); if (n.reflection) L.push('- 此刻：' + n.reflection.replace(/\n/g, ' ')); (n.questions || []).forEach(q => L.push('- 尚未回答：' + q.text)); } });
    L.push('');
  }
  // wishes
  const ws = state.wishes.filter(w => ok(w.privacy || 'private') && !wishEmpty(w));
  if (ws.length) { L.push('## 过去的愿望'); ws.forEach(w => { L.push('', '- ' + (w.year || '年份未填') + '：' + (w.originalWish || '（未写原文）') + (w.status ? '｜' + w.status : '') + (w.nextDecision ? '｜新一年：' + w.nextDecision : '')); if (!shareOnly && w.underlyingNeed) L.push('  - 想满足的需求：' + w.underlyingNeed); }); L.push(''); }
  // life design
  const L2 = state.life; const dirs = P.directions.concat(L2.customDirections).filter(d => (L2.directions[d.id] || {}).mode);
  if (dirs.length || L2.notToDo.length) {
    L.push('## ' + YB() + ' 生活设计');
    dirs.forEach(d => { const st = L2.directions[d.id]; L.push('- ' + (d.name || '未命名方向') + '：' + ((P.modes.find(m => m.id === st.mode) || {}).name || '') + (st.minAction && !shareOnly ? '｜最低可持续行动：' + st.minAction : '')); });
    if (L2.notToDo.length && !shareOnly) { L.push('', '**Not-to-do：**'); L2.notToDo.forEach(x => x.text.trim() && L.push('- ' + x.text)); }
    L.push('');
  }
  // goals
  const gs = state.goals.filter(g => g.confirmed && ok(g.privacy));
  if (gs.length) { L.push('## 已确认的目标'); gs.forEach(g => { L.push('', '### ' + (g.title || '未命名'), '', '状态：' + goalStatusName(g.status)); if (!shareOnly) { if (g.underlyingNeed) L.push('', '想满足的需要：' + g.underlyingNeed); if (g.experiment) L.push('', '最小可行实验：' + g.experiment); } }); L.push(''); }
  // manifesto
  if (M.confirmedText) { L.push('## 我的宣言（' + fmtDT(M.confirmedAt) + ' 确认）', '', '**' + M.confirmedText.title + '**', ''); M.confirmedText.lines.forEach(t => L.push(t, '')); }
  else L.push('## 我的宣言', '', '（宣言还没有确认，候选稿不纳入复盘。）', '');
  if (M.closing.trim() && !shareOnly) L.push('## ' + C('closingQuestion'), '', M.closing.trim(), '');
  return L.join('\n');
}
function fullMarkdown(scope) {
  const shareOnly = scope === 'shareable', ok = p => !shareOnly || p === 'shareable';
  const L = ['# ' + siteTitle() + ' · ' + YA() + ' Personal Review', '', '导出时间：' + fmtDT(nowISO()) + '｜范围：' + (shareOnly ? '仅可分享内容' : '私人完整版'), ''];
  if (!shareOnly) (state.packs || []).forEach(k => { if (k.note) L.push('> ' + (k.from ? '来自 ' + k.from + ' 的寄语：' : '寄语：') + k.note.replace(/\n/g, ' '), ''); });
  L.push('## 01 时间长廊', '');
  P.chapters.forEach(c => {
    const es = allTimelineEntries().filter(e => e.chapter === c.id && ok(tlEntryPrivacy(e)) && !(!e.custom && tlOv(e.id).hidden));
    const cs = state.timeline.chapters[c.id] || {};
    L.push('### ' + c.period + ' · ' + c.title, '');
    es.forEach(e => { const ov = e.custom ? {} : tlOv(e.id);
      L.push('- **' + (e.dateLabel || '日期未填') + '**［' + kindLabel(e) + '］' + (e.custom ? [e.title, e.content].filter(Boolean).join('：').replace(/\n/g, ' ') : e.text) + ((e.tags || []).length ? ' `' + e.tags.join(' ') + '`' : ''));
      if (ov.correction && !shareOnly) L.push('  - 我的修正：' + ov.correction); if (ov.note && !shareOnly) L.push('  - 我的看法：' + ov.note); });
    if (!es.length) L.push('（无）');
    if (!shareOnly && cs.view) L.push('', '> 我现在的看法：' + cs.view.replace(/\n/g, ' '));
    L.push('', '回望问题：' + c.question, '', (!shareOnly && cs.answer) ? cs.answer : '（待回答）', '');
    if (!shareOnly) promptAnswers(c.id).forEach(([q, a]) => L.push('回想提示：' + q, '', a, ''));
  });
  L.push('## 02 真实自我', '');
  visibleNodes().forEach(n => { L.push('### ' + n.name + (n.en ? ' / ' + n.en : '') + '｜' + ((P.focusModes.find(f => f.id === n.focus) || {}).name || '尚未决定'), '');
    if (!shareOnly) { L.push('- 内在需求：' + (n.need || ''), '- 过去的生活证据：' + (n.evidence || ''), '- 需要保护的东西：' + (n.protect || '')); (n.items || []).forEach(it => L.push('- 我补充的证据：' + it.text)); if (n.reflection) L.push('- 此刻：' + n.reflection.replace(/\n/g, ' ')); (n.questions || []).forEach(q => L.push('- 尚未回答：' + q.text)); }
    L.push(''); });
  if (!shareOnly) { P.essays.forEach(e => { const st = state.selfMap.essays[e.id] || {}; if (st.stance || st.note) L.push('- ' + e.n + ' ' + e.title + '：' + ({yes: '像我', partly: '部分像', no: '不像我'}[st.stance] || '未回应') + (st.note ? '｜' + st.note.replace(/\n/g, ' ') : '')); }); L.push(''); }
  L.push('## 03 历年愿望档案', '');
  const ws = state.wishes.filter(w => ok(w.privacy || 'private') && !wishEmpty(w));
  if (!ws.length) L.push('（没有' + (shareOnly ? '可分享的' : '') + '记录）', '');
  ws.forEach(w => { L.push('### ' + (w.year || '年份未填') + '｜' + (w.originalWish || '未写原文'), '');
    [['来源', (w.origin || []).join('、')], ['想满足的需求', w.underlyingNeed], ['想象中的结果', w.expectedOutcome], ['真实需要的日常过程', w.dailyProcess], ['需要的资源', w.resources], ['实际行动与证据', w.actionEvidence], ['遇到的困难', w.constraints], ['不可控因素', w.uncontrollableFactors], ['现在是否还想要', w.stillWanted ? ynZh(w.stillWanted) : ''], ['当前状态', w.status],
      ['原因假设', (w.reasonHypotheses || []).map(h => (P.hypotheses.find(x => x.id === h) || {}).short).concat(w.customReason ? [w.customReason] : []).join('、')], ['支持的证据', w.reasonEvidence], ['反例或其他原因', w.counterEvidence], ['新一年的处理', w.nextDecision]]
      .forEach(([k, v]) => { if (!blank(v)) L.push('- ' + k + '：' + String(v).replace(/\n/g, ' ')); }); L.push(''); });
  L.push('## 04 ' + YB() + ' 生活设计', '');
  const LD = state.life;
  if (!shareOnly) P.loopSteps.forEach(s => { if (LD.loopNotes[s.id]) L.push('- ' + s.name + '：' + LD.loopNotes[s.id].replace(/\n/g, ' ')); });
  P.directions.concat(LD.customDirections).forEach(d => { const st = LD.directions[d.id] || {}; L.push('', '### ' + (d.name || '未命名方向') + '｜' + ((P.modes.find(m => m.id === st.mode) || {}).name || '尚未决定'));
    if (!shareOnly) [['为什么重要', st.why], ['最低可持续行动', st.minAction], ['需要的资源', st.resources], ['为了它愿意不做什么', st.giveUp], ['什么情况下会调整', st.adjustWhen]].forEach(([k, v]) => { if (!blank(v)) L.push('- ' + k + '：' + v.replace(/\n/g, ' ')); }); });
  if (!shareOnly) {
    L.push('', '### Not-to-do List'); LD.notToDo.forEach(x => x.text.trim() && L.push('- ' + x.text)); if (!LD.notToDo.length) L.push('（空）');
    ['workday', 'weekend'].forEach(k => ['ideal', 'real'].forEach(v => { const bl = LD.days[k][v]; if (!bl.length) return; L.push('', '### ' + (k === 'workday' ? '普通工作日' : '普通周末') + '·' + (v === 'ideal' ? '理想版' : '现实版'));
      bl.slice().sort((a, b) => (a.start || '99').localeCompare(b.start || '99')).forEach(b => L.push('- ' + (b.start && b.end ? b.start + '–' + b.end : (b.estimate != null ? '约 ' + b.estimate + ' h' : '时间未填')) + ' ' + catOf(b.cat).name + (b.note ? '：' + b.note : ''))); }));
    const bud = v => P.dayCats.filter(c => LD.budget[v][c.id] != null && LD.budget[v][c.id] !== '').map(c => c.name + ' ' + LD.budget[v][c.id] + 'h').join('、');
    if (bud('ideal') || bud('real')) L.push('', '### 每周时间预算', '- 理想：' + (bud('ideal') || '未填'), '- 现实：' + (bud('real') || '未填'));
    P.dayQuestions.forEach(q => { if (LD.answers[q.id]) L.push('', '**' + q.q + '** ' + LD.answers[q.id]); });
  }
  L.push('', '## 05 真实目标实验室', '');
  const gs = state.goals.filter(g => ok(g.privacy));
  if (!gs.length) L.push('（没有' + (shareOnly ? '可分享的' : '') + '目标）');
  gs.forEach(g => { L.push('### ' + (g.title || '未命名') + '｜' + goalStatusName(g.status) + (g.confirmed ? '｜已确认' : ''), '');
    if (shareOnly) return; P.tests.forEach((t, i) => L.push('- ' + t.name + '：' + ynZh(g.testAnswers[i]) + (g.testNotes[i] ? '（' + g.testNotes[i] + '）' : '')));
    P.xfields.forEach(([k, l]) => { if (!blank(g[k])) L.push('- ' + l.replace(/（.*?）/, '') + '：' + String(g[k]).replace(/\n/g, ' ')); }); L.push(''); });
  L.push('', '## 06 手记', '');
  ALLQ.forEach(q => { const es = entriesFor(q.id).filter(e => ok(e.privacy)); L.push('### ' + (q.k ? q.k + '：' : '') + q.q, ''); if (!es.length) L.push(state.journal.skipped[q.id] ? '（已跳过）' : '（待探索）', '');
    es.slice().reverse().forEach(e => L.push('*' + fmtD(e.date) + '*' + ((e.tags || []).length ? ' `' + e.tags.join(' ') + '`' : ''), '', e.content.trim(), '')); });
  L.push('## 07 宣言', '', '**' + state.manifesto.title + '**', '');
  state.manifesto.lines.forEach(l => l.text.trim() && L.push(l.text, ''));
  L.push(state.manifesto.confirmedAt ? '（' + fmtDT(state.manifesto.confirmedAt) + ' 确认过一版）' : '（候选稿，尚未确认）', '');
  if (!shareOnly && state.manifesto.closing) L.push('**' + C('closingQuestion') + '**', '', state.manifesto.closing, '');
  if (!shareOnly && state.manifesto.summary) L.push('**年度总结**', '', state.manifesto.summary, '');
  return L.join('\n');
}

/* ================= DATA DRAWER ================= */
/* The backup carries the preset content too, so a backup made in the private build restores everything in the blank public build. */
function backupJSON() { const content = state.content || (BUILD_KIND === 'private' ? BUILD_CONTENT : undefined); return JSON.stringify({app: APP_ID, version: DATA_VERSION, exportedAt: nowISO(), data: content ? {...state, content} : state}, null, 2); }
function validateBackup(text) {
  let o; try { o = JSON.parse(text); } catch (e) { return {error: '不是有效的 JSON 文件。'}; }
  if (isObj(o) && o.kind === 'friend-pack') return validatePack(o);
  if (!isObj(o) || o.app !== APP_ID || !isObj(o.data)) return {error: '这不是本工作台导出的备份（缺少标识或数据）。'};
  if (typeof o.version !== 'number' || o.version > DATA_VERSION) return {error: '备份版本是 ' + o.version + '，比当前工作台更新，无法导入。'};
  const d = o.data;
  const checks = [['timeline', isObj], ['selfMap', isObj], ['wishes', Array.isArray], ['life', isObj], ['goals', Array.isArray], ['journal', isObj], ['manifesto', isObj]];
  for (const [k, f] of checks) if (d[k] != null && !f(d[k])) return {error: '备份里的「' + k + '」格式不正确。'};
  if (d.journal && d.journal.entries && !Array.isArray(d.journal.entries)) return {error: '手记数据格式不正确。'};
  if (d.content != null && !cleanContent(d.content)) return {error: '内容文件里的预置内容格式不正确。'};
  return {ok: true, obj: o, summary: {exportedAt: o.exportedAt, journal: (d.journal && d.journal.entries || []).length, content: d.content ? ((d.content.chapters || []).reduce((n, c) => n + ((c && c.entries) || []).length, 0)) : 0, timeline: (d.timeline && d.timeline.custom || []).length, wishes: (d.wishes || []).length, goals: (d.goals || []).length}};
}
function dataSheet() {
  const size = (() => { try { return Math.round(new Blob([JSON.stringify(state)]).size / 1024 * 10) / 10; } catch (e) { return '?'; } })();
  const ip = ui.importPreview;
  return sheetHead('Data & privacy', '数据与隐私') + '<div style="display:grid;gap:26px">' +
    '<div class="note-box"><strong>只在这台设备的这个浏览器里。</strong>所有内容保存在浏览器本地存储（localStorage）中，不上传任何服务器，没有第三方分析或 AI 服务。它不是加密保险箱：同一浏览器的其他人可以看到；清理浏览器数据、使用无痕窗口或更换设备都会看不到这些内容；也没有跨设备同步。请定期备份。' +
      '<br><span class="mono">状态：' + (storageOK ? '可保存' : '不可保存（' + esc(storageMsg) + '）') + ' · 约 ' + size + ' KB · 最后保存 ' + (lastSaved ? fmtDT(lastSaved) : '尚无修改') + '</span></div>' +
    '<div class="field"><span class="lbl">完整备份（JSON，包含私人内容，请妥善保管）</span><div class="btn-row"><button class="btn sm primary" data-act="bk-copy">复制备份</button><button class="btn sm" data-act="bk-dl">下载 .json</button></div></div>' +
    '<div class="field"><span class="lbl">我的称呼与年份</span><div class="btn-row"><button class="btn sm" data-act="setup">修改称呼、年份和标题</button></div></div>' +
    '<div class="field"><span class="lbl">导入备份或朋友导入包</span><div class="btn-row"><label class="btn sm" for="bk-file">选择 .json 文件</label><input type="file" id="bk-file" accept="application/json,.json" class="sr"></div>' +
      '<textarea class="input" id="bk-paste" placeholder="或者把备份内容粘贴到这里" style="min-height:70px"></textarea><div class="btn-row"><button class="btn sm" data-act="bk-check">检查备份</button></div>' +
      (ip && ip.pack ? packPreviewHTML(ip) : '') + (ip && !ip.pack ? (ip.error ? '<p class="hint" style="color:var(--rose-deep)">' + esc(ip.error) + '</p>' :
        '<div class="note-box">备份导出于 ' + esc(fmtDT(ip.summary.exportedAt)) + '：手记 ' + ip.summary.journal + ' 条、我的时间长廊记录 ' + ip.summary.timeline + ' 条、愿望 ' + ip.summary.wishes + ' 条、目标 ' + ip.summary.goals + ' 个' + (ip.summary.content ? '，另含复盘稿预置材料 ' + ip.summary.content + ' 条' : '') + '。<div class="btn-row" style="margin-top:8px"><button class="btn sm danger" data-act="bk-apply">用此备份覆盖当前数据</button></div></div>') : '') + '</div>' +
    '<div class="field"><span class="lbl">导出 Markdown（全部章节）</span>' + uiSeg('exportScope', [{id: 'private', name: '私人完整版'}, {id: 'shareable', name: '仅可分享内容'}], '导出范围') +
      '<div class="btn-row"><button class="btn sm" data-act="md-copy">复制 Markdown</button><button class="btn sm ghost" data-act="md-dl">下载 .md</button></div>' +
      '<p class="small muted">「仅可分享内容」只包含标记为可分享的条目，不含任何补充笔记、愿望细节、目标细节与私人手记。</p></div>' +
    '<div class="field"><span class="lbl">显示</span><div class="btn-row">' +
      '<div class="seg" role="group" aria-label="主题">' + [['system', '跟随系统'], ['light', '浅色'], ['dark', '深色']].map(([k, n]) => '<button data-act="pref-theme" data-v="' + k + '" aria-pressed="' + (prefs.theme === k) + '">' + n + '</button>').join('') + '</div>' +
      '<label class="switch"><input type="checkbox" id="pref-calm" data-act="pref-calm"' + (prefs.calm ? ' checked' : '') + '> 减少动效</label></div></div>' +
    '<div class="field"><span class="lbl">给朋友准备导入包</span><div class="btn-row"><button class="btn sm" data-act="maker">打开导入包制作页</button></div><p class="small muted">写一段寄语，挑好维度和问题，生成一个链接或 .json 文件发给朋友。</p></div>' +
    '<div class="field"><span class="lbl">清空</span><div class="btn-row"><button class="btn sm danger" data-act="wipe-private">清空私人内容</button><button class="btn sm danger" data-act="wipe-all">清空全部本地数据</button></div>' +
      '<p class="small muted">「清空私人内容」会删除：标记为私人的手记、时间长廊记录、愿望和目标；你对时间长廊条目的修正与看法、回望回答；价值地图里补充的证据、感受和问题。同时隐藏预置的私人条目。宣言、生活设计和分享选择会保留。两种操作都无法撤销，建议先备份。</p></div>' +
    '<div class="field"><span class="lbl">关于这个版本</span><p class="small muted">数据版本 v' + DATA_VERSION + '。' + (BUILD_KIND === 'public' ? '这是给朋友用的通用版：网址本身不含任何人的个人内容，每个人写下的东西只保存在自己的浏览器里。' + (state.content ? '当前浏览器里另外导入了一份内容文件，它也只保存在这里。' : '') : '预置的时间长廊、价值地图、假设与宣言候选稿来自你的复盘文档，与你填写的内容分开存储；修改预置内容只会记录在你的版本里，原文随时可以恢复。请不要公开部署这个版本。') + '</p></div>' +
    '</div>';
}
ACT['data'] = () => { ui.importPreview = null; openSheet(dataSheet); };
ACT['bk-copy'] = () => copyText(backupJSON(), '备份已复制，请粘贴到安全的地方');
ACT['bk-dl'] = () => download('mlmd-backup-' + stamp() + '.json', backupJSON(), 'application/json');
ACT['bk-check'] = () => { const t = $('#bk-paste').value.trim(); ui.importPreview = t ? validateBackup(t) : {error: '请先粘贴备份内容或选择文件。'}; refreshSheet(); };
document.addEventListener('change', e => { if (e.target.id !== 'bk-file' || !e.target.files[0]) return; const f = e.target.files[0]; const r = new FileReader(); r.onload = () => { ui.importPreview = validateBackup(String(r.result)); refreshSheet(); }; r.onerror = () => { ui.importPreview = {error: '无法读取这个文件。'}; refreshSheet(); }; r.readAsText(f); });
ACT['bk-apply'] = async () => {
  const ip = ui.importPreview; if (!ip || !ip.ok) return;
  if (!(await confirmBox('导入会覆盖这个浏览器里现在的全部内容。确定继续？', {danger: true, ok: '覆盖并导入'}))) return;
  const data = ip.obj.data; applyContent(data.content); state = deepFill(freshState(), data); if (data.content) state.content = cleanContent(data.content); state.version = DATA_VERSION; syncExtraQs(); touch(); persist(); ui.importPreview = null; closeSheet(); render(true); toast('已从备份恢复');
};
ACT['md-copy'] = () => copyText(fullMarkdown(ui.exportScope), 'Markdown 已复制');
ACT['md-dl'] = () => download('my-life-my-definition-' + (ui.exportScope === 'shareable' ? 'share-' : '') + stamp() + '.md', fullMarkdown(ui.exportScope), 'text/markdown');
ACT['pref-theme'] = el => { prefs.theme = el.dataset.v; savePrefs(); applyTheme(); refreshSheet(); };
ACT['pref-calm'] = () => { prefs.calm = !prefs.calm; savePrefs(); applyTheme(); refreshSheet(); rerender(); };
ACT['wipe-private'] = async () => {
  if (!(await confirmBox('清空所有私人内容？此操作无法撤销。', {danger: true, ok: '清空私人内容', type: '清空'}))) return;
  state.journal.entries = state.journal.entries.filter(e => e.privacy === 'shareable'); state.journal.drafts = {};
  state.timeline.custom = state.timeline.custom.filter(e => e.privacy === 'shareable');
  Object.keys(state.timeline.overrides).forEach(id => { const o = state.timeline.overrides[id]; delete o.correction; delete o.note; });
  P.chapters.forEach(c => c.entries.forEach(e => { if ((tlOv(e.id).privacy || e.privacy) === 'private') { state.timeline.overrides[e.id] = {...(state.timeline.overrides[e.id] || {}), hidden: true, kept: false}; } }));
  state.timeline.chapters = {};
  Object.values(state.selfMap.overrides).forEach(o => { o.items = []; o.questions = []; o.reflection = ''; o.links = []; });
  state.selfMap.custom.forEach(o => { o.items = []; o.questions = []; o.reflection = ''; o.links = []; });
  state.selfMap.essays = {};
  state.wishes = state.wishes.filter(w => w.privacy === 'shareable');
  state.goals = state.goals.filter(g => g.privacy === 'shareable');
  touch(); persist(); closeSheet(); toast('私人内容已清空');
};
ACT['wipe-all'] = async () => {
  if (!(await confirmBox('清空这个浏览器里的全部内容，恢复到初始状态？此操作无法撤销。', {danger: true, ok: '全部清空', type: '清空'}))) return;
  applyContent(null); state = freshState(); try { localStorage.removeItem(KEY); } catch (e) {} resetMaker(); syncExtraQs(); lastSaved = null; closeSheet(); render(true); setSaveDot('ok'); toast('已恢复初始状态');
};

/* ================= BOOT ================= */
function boot() {
  applyTheme();
  $('#menuList').innerHTML = ROUTES.map((r, i) => '<li style="animation-delay:' + (i * 40) + 'ms"><a href="#' + r.id + '" data-route="' + r.id + '"><span class="n">' + r.n + '</span><span class="t">' + r.t + '</span><span class="e">' + r.e + '</span><span class="d">' + r.d + '</span></a></li>').join('');
  $('#menu').addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
  render(true);
  setSaveDot('ok');
  showBanner();
  startAurora();
  startGlow();
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (ui.route === 'self-map') rerender(); }, 250); });
}

