'use strict';
/* ================= GOAL AUTOPSY ================= */
VIEWS.autopsy = () => {
  const hyp = P.hypotheses.map((h, i) => {
    let extra = '';
    if (h.table) extra += '<div class="tbl-wrap"><table class="tbl"><thead><tr>' + h.table.head.map(x => '<th>' + esc(x) + '</th>').join('') + '</tr></thead><tbody>' +
      h.table.rows.map(r => '<tr>' + r.map(c => '<td>' + esc(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>' + (h.table.foot ? '<p class="small muted">' + esc(h.table.foot) + '</p>' : '');
    if (h.paths) extra += '<div class="field"><span class="lbl">传统路径</span><div class="path">' + h.paths[0].map(s => '<span>' + esc(s) + '</span>').join('<em>→</em>') + '</div></div>' +
      '<div class="field"><span class="lbl">另一种路径</span><div class="path b">' + h.paths[1].map(s => '<span>' + esc(s) + '</span>').join('<em>→</em>') + '</div></div>';
    return '<details class="fold"><summary><span class="n">' + ['i', 'ii', 'iii', 'iv', 'v'][i] + '.</span><h3>假设' + '一二三四五'[i] + '：' + esc(h.title) + '</h3></summary><div class="fold-body"><p>' + esc(h.body) + '</p>' + extra +
      '<p class="hint">可以问自己：' + esc(h.prompt) + '</p></div></details>';
  }).join('');
  const W = state.wishes;
  const years = Array.from(new Set(W.map(w => w.year == null || w.year === '' ? 'none' : String(w.year)))).sort();
  let list = W.slice();
  if (ui.wishYear !== 'all') list = list.filter(w => (w.year == null || w.year === '' ? 'none' : String(w.year)) === ui.wishYear);
  if (ui.wishStatus !== 'all') list = list.filter(w => (w.status || 'none') === ui.wishStatus);
  list.sort((a, b) => (Number(b.year) || 0) - (Number(a.year) || 0));
  const counts = {}; W.forEach(w => { const s = w.status || '未填写状态'; counts[s] = (counts[s] || 0) + 1; });
  const stats = W.length ? '<div class="stats">' + '<div class="s"><b>' + W.length + '</b>条已补录</div>' + Object.keys(counts).map(k => '<div class="s"><b>' + counts[k] + '</b>' + esc(k) + '</div>').join('') + '</div>' +
    '<p class="small muted">数字只来自你填写的内容；未填写的字段不会被猜测。失败次数不衡量你的价值。</p>' : '';
  const archive = W.length ? '<div class="btn-row" style="margin-bottom:12px">' +
      '<label class="lbl" for="wy">年份</label><select class="input" id="wy" style="width:auto" data-act-change="wishYear">' + '<option value="all">全部</option>' + years.map(y => '<option value="' + y + '"' + (ui.wishYear === y ? ' selected' : '') + '>' + (y === 'none' ? '未填年份' : y) + '</option>').join('') + '</select>' +
      '<label class="lbl" for="ws">状态</label><select class="input" id="ws" style="width:auto" data-act-change="wishStatus"><option value="all">全部</option>' + P.wishStatuses.concat(['none']).map(s => '<option value="' + s + '"' + (ui.wishStatus === s ? ' selected' : '') + '>' + (s === 'none' ? '未填写状态' : s) + '</option>').join('') + '</select></div>' +
      stats + '<div class="wish-list" style="margin-top:14px">' + (list.length ? list.map(w => '<button type="button" class="wish" data-act="wish-open" data-id="' + w.id + '"><span class="y">' + esc(w.year || '—') + '</span><span><span class="w">' + esc(w.originalWish || '（还没写愿望原文）') + '</span><br><span class="small muted">' +
        esc([(w.origin || []).join('、'), w.nextDecision ? '新一年：' + w.nextDecision : ''].filter(Boolean).join(' · ')) + '</span></span><span class="st">' + (w.status ? '<span class="pill">' + esc(w.status) + '</span>' : '<span class="pill">未填写状态</span>') + ' ' + privPill(w.privacy || 'private') + '</span></button>').join('') : '<p class="muted">这个筛选下没有愿望。</p>') + '</div>'
    : '<div class="empty"><b>档案是空的，这是有意的</b><span>这里不预填任何旧愿望。想起一个，就补录一个；记不清的部分可以写「信息不足」。</span><button class="btn sm primary" data-act="wish-new">＋ 补录第一个愿望</button></div>';
  return chapHead('autopsy', '为什么过去的新年愿望难以实现？', 'An autopsy, not a verdict', '') +
  (P.hypotheses.length ? '<section class="wrap"><p class="boundary"><strong>重要边界：</strong>' + esc(C('autopsyBoundary')) + '</p></section>' +
  '<section class="wrap section"><div class="section-title"><h2>' + esc(C('hypothesesTitle')) + '</h2><span class="en">Hypotheses to test</span></div><div class="essays">' + hyp + '</div></section>' : '') +
  '<section class="wrap section"><div class="section-title" style="justify-content:space-between"><div style="display:flex;gap:14px;align-items:baseline;flex-wrap:wrap"><h2>历年愿望档案</h2><span class="en">The archive of wishes</span></div>' +
    (W.length ? '<button class="btn sm primary" data-act="wish-new">＋ 补录一个愿望</button>' : '') + '</div>' + archive + '</section>';
};
document.addEventListener('change', e => { const k = e.target.dataset && e.target.dataset.actChange; if (k) { ui[k] = e.target.value; rerender(); } });
function wishSheet(id) {
  return () => {
    const w = state.wishes.find(x => x.id === id); if (!w) return sheetHead('Wish', '已删除');
    const b = 'wishes#' + id;
    const yn = [{id: 'yes', name: '还想要'}, {id: 'no', name: '不想要了'}, {id: 'uncertain', name: '不确定'}];
    const hints = (w.reasonHypotheses || []).map(h => P.hypotheses.find(x => x.id === h)).filter(Boolean);
    const F = (k, label, ph, cls = '') => '<div class="field"><label for="w-' + k + '">' + label + '</label>' + ta(b + '.' + k, 'w-' + k, ph, cls) + '</div>';
    return sheetHead('Wish archive', '补录一个愿望') +
      '<div style="display:grid;gap:18px">' +
      '<div class="grid2" style="grid-template-columns:8em minmax(0,1fr)"><div class="field"><label for="w-year">年份</label><input class="input" id="w-year" type="number" inputmode="numeric" min="1950" max="2100" data-type="num" data-bind="' + b + '.year" value="' + esc(w.year ?? '') + '" placeholder="不确定可空着" data-autofocus></div>' +
        F('originalWish', '当时的愿望原文', '尽量写当时的说法，而不是现在的改写') + '</div>' +
      '<div class="field"><span class="lbl">目标来源（可多选）</span>' + chipsMulti(b + '.origin', P.wishOrigins) + '</div>' +
      F('underlyingNeed', '当时想满足的需求', '') + F('expectedOutcome', '想象中的结果', '') + F('dailyProcess', '真实需要的日常过程', '实现它，每天/每周要做什么？') + F('resources', '需要的资源', '时间、金钱、精力、支持') +
      F('actionEvidence', '实际采取的行动与证据', '') + F('constraints', '遇到的困难', '') + F('uncontrollableFactors', '不可控因素', '') +
      '<div class="field"><span class="lbl">现在是否还想要</span>' + seg(b + '.stillWanted', yn, 'yn') + '</div>' +
      '<div class="field"><label for="w-status">当前状态</label><select class="input" id="w-status" data-bind="' + b + '.status" data-rerender><option value="">未填写</option>' + P.wishStatuses.map(s => '<option' + (w.status === s ? ' selected' : '') + '>' + s + '</option>').join('') + '</select></div>' +
      '<div class="field"><span class="lbl">原因假设（可多选，也可自定义；这里不会自动认定原因）</span>' +
        '<div class="chips">' + P.hypotheses.map(h => '<button type="button" class="chip" data-act="toggle-in" data-path="' + b + '.reasonHypotheses" data-v="' + h.id + '" aria-pressed="' + (w.reasonHypotheses || []).includes(h.id) + '">' + esc(h.short) + '</button>').join('') + '</div>' +
        hints.map(h => '<p class="hint">' + esc(h.short) + '：' + esc(h.prompt) + '</p>').join('') +
        inp(b + '.customReason', 'w-customReason', '自定义原因（可选）') + '</div>' +
      F('reasonEvidence', '支持该解释的证据', '') + F('counterEvidence', '反例或其他可能原因', '') +
      '<div class="field"><label for="w-next">新一年的处理</label><select class="input" id="w-next" data-bind="' + b + '.nextDecision" data-rerender><option value="">未决定</option>' + P.wishNext.map(s => '<option' + (w.nextDecision === s ? ' selected' : '') + '>' + s + '</option>').join('') + '</select></div>' +
      '<div class="btn-row" style="justify-content:space-between">' + privSwitch(b + '.privacy', 'w-priv') + '<button class="btn sm danger" data-act="wish-del" data-id="' + id + '">删除这条</button></div>' +
      '</div>';
  };
}
function wishEmpty(w) { return ['originalWish', 'underlyingNeed', 'expectedOutcome', 'dailyProcess', 'resources', 'actionEvidence', 'constraints', 'uncontrollableFactors', 'reasonEvidence', 'counterEvidence', 'customReason', 'status', 'nextDecision'].every(k => blank(w[k])) && blank(w.origin) && blank(w.reasonHypotheses) && w.year == null && w.stillWanted == null; }
function cleanupWish(id) { const w = state.wishes.find(x => x.id === id); if (w && wishEmpty(w)) { state.wishes = state.wishes.filter(x => x.id !== id); touch(); } }
ACT['wish-new'] = () => { const id = uid('wish'); state.wishes.push({id, year: null, originalWish: '', origin: [], underlyingNeed: '', expectedOutcome: '', dailyProcess: '', resources: '', actionEvidence: '', constraints: '', uncontrollableFactors: '', status: '', reasonHypotheses: [], customReason: '', reasonEvidence: '', counterEvidence: '', stillWanted: null, nextDecision: '', privacy: 'private', createdAt: nowISO()}); touch(); openSheet(wishSheet(id), () => cleanupWish(id)); };
ACT['wish-open'] = el => openSheet(wishSheet(el.dataset.id), () => cleanupWish(el.dataset.id));
ACT['wish-del'] = async el => { if (await confirmBox('删除这条愿望档案？', {danger: true, ok: '删除'})) { state.wishes = state.wishes.filter(x => x.id !== el.dataset.id); touch(); closeSheet(); } };

/* ================= LIFE DESIGN ================= */
function minutesOf(t) { if (!t || !/^\d{1,2}:\d{2}$/.test(t)) return null; const [h, m] = t.split(':').map(Number); return h * 60 + m; }
function blockHours(b) {
  const s = minutesOf(b.start), e = minutesOf(b.end);
  if (s != null && e != null) { let d = e - s; if (d <= 0) d += 1440; return d / 60; }
  return (b.estimate != null && b.estimate !== '' && isFinite(b.estimate)) ? Number(b.estimate) : null;
}
const catOf = id => P.dayCats.find(c => c.id === id) || P.dayCats[P.dayCats.length - 1];
function ribbon(blocks) {
  const segs = [];
  blocks.forEach(b => { const s = minutesOf(b.start), e = minutesOf(b.end); if (s == null || e == null) return;
    const c = catOf(b.cat), label = esc(c.name + (b.note ? ' · ' + b.note : ''));
    if (e > s) segs.push([s, e, c, label]); else { segs.push([s, 1440, c, label]); if (e > 0) segs.push([0, e, c, label]); } });
  return '<div class="ribbon" role="img" aria-label="时间分布示意">' + segs.map(([s, e, c, l]) => '<span class="blk" style="left:' + (s / 14.4) + '%;width:' + ((e - s) / 14.4) + '%;background:' + c.c + '" title="' + l + '">' + l + '</span>').join('') + '</div>' +
    '<div class="ribbon-scale"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div>';
}
function overlaps(blocks) {
  const iv = []; blocks.forEach(b => { const s = minutesOf(b.start), e = minutesOf(b.end); if (s == null || e == null) return; if (e > s) iv.push([s, e]); else { iv.push([s, 1440]); iv.push([0, e]); } });
  iv.sort((a, b) => a[0] - b[0]); for (let i = 1; i < iv.length; i++) if (iv[i][0] < iv[i - 1][1]) return true; return false;
}
function catTotals(blocks) { const t = {}; blocks.forEach(b => { const h = blockHours(b); if (h == null) return; t[b.cat] = (t[b.cat] || 0) + h; }); return t; }
const fh = h => (Math.round(h * 10) / 10) + ' h';
VIEWS['life-design'] = () => {
  const L = state.life;
  const steps = P.loopSteps, cx = 150, cy = 150, R = 108;
  const pts = steps.map((s, i) => { const a = (-90 + i * 72) * Math.PI / 180; return {s, x: cx + R * Math.cos(a), y: cy + R * Math.sin(a), a}; });
  const cur = steps.find(s => s.id === ui.loopStep) || steps[0];
  const loop = '<svg class="loop-svg" viewBox="-40 -10 380 320" role="group" aria-label="Personal Life Design Model 循环">' +
    '<circle class="ring" cx="' + cx + '" cy="' + cy + '" r="' + R + '" stroke-dasharray="3 5"/>' +
    (reducedMotion() ? '' : '<g style="transform-origin:150px 150px;animation:spin 30s linear infinite"><circle class="runner" cx="' + cx + '" cy="' + (cy - R) + '" r="3.5"/></g>') +
    pts.map(p => { const lx = cx + (R + 34) * Math.cos(p.a), ly = cy + (R + 30) * Math.sin(p.a); const anchor = Math.abs(lx - cx) < 10 ? 'middle' : lx > cx ? 'start' : 'end';
      return '<g class="stepdot' + (p.s.id === cur.id ? ' on' : '') + '" data-act="ui" data-k="loopStep" data-v="' + p.s.id + '" tabindex="0" role="button" aria-label="' + esc(p.s.name) + '"><circle cx="' + p.x + '" cy="' + p.y + '" r="9"/>' +
        '<text x="' + (lx + (anchor === 'start' ? -14 : anchor === 'end' ? 14 : 0)) + '" y="' + ly + '" text-anchor="' + anchor + '">' + esc(p.s.name) + '</text><text class="en3" x="' + (lx + (anchor === 'start' ? -14 : anchor === 'end' ? 14 : 0)) + '" y="' + (ly + 14) + '" text-anchor="' + anchor + '">' + esc(p.s.en) + '</text></g>'; }).join('') +
    '<text x="150" y="146" text-anchor="middle" style="font-family:var(--f-serif);font-size:15px">生活设计</text><text class="en3" x="150" y="164" text-anchor="middle">a loop, not a ladder</text></svg>';
  const dirs = P.directions.map(d => ({...d, preset: true})).concat(L.customDirections.map(d => ({...d, preset: false})));
  const focusN = dirs.filter(d => (L.directions[d.id] || {}).mode === 'focus').length;
  const dirCards = dirs.map(d => {
    const st = L.directions[d.id] || {}; const b = 'life.directions.' + d.id;
    const filled = ['why', 'minAction', 'resources', 'giveUp', 'adjustWhen'].some(k => !blank(st[k]));
    const cb = d.preset ? null : 'life.customDirections#' + d.id;
    return '<article class="panel pad dir m-' + (st.mode || 'undecided') + '">' +
      (d.preset ? '<h3>' + esc(d.name) + '</h3><p class="small">' + esc(d.goal) + '</p><p class="small muted">衡量问题：' + esc(d.question) + '</p>' :
        '<div class="field"><label for="cd-n-' + d.id + '">方向名称</label>' + inp(cb + '.name', 'cd-n-' + d.id, '方向名称') + '</div><div class="field"><label for="cd-g-' + d.id + '">可能的目标</label>' + ta(cb + '.goal', 'cd-g-' + d.id, '') + '</div><div class="field"><label for="cd-q-' + d.id + '">衡量问题</label>' + inp(cb + '.question', 'cd-q-' + d.id, '我怎样知道它是否适合我？') + '</div>') +
      seg(b + '.mode', P.modes, '', '设定', 'undecided') +
      '<details' + (filled ? ' open' : '') + '><summary class="small" style="cursor:pointer;color:var(--ink-2)">写下取舍</summary><div style="display:grid;gap:10px;margin-top:10px">' +
        [['why', '为什么重要'], ['minAction', '最低可持续行动'], ['resources', '需要的资源'], ['giveUp', '为了它愿意不做什么'], ['adjustWhen', '什么情况下会调整']].map(([k, l]) => '<div class="field"><label for="dr-' + d.id + k + '">' + l + '</label>' + ta(b + '.' + k, 'dr-' + d.id + k, '') + '</div>').join('') +
      '</div></details>' + (d.preset ? '' : '<button class="btn xs danger" data-act="dir-del" data-id="' + d.id + '">删除这个方向</button>') + '</article>';
  }).join('');
  const kind = ui.dayKind, ver = ui.dayVer;
  let dayBody = '';
  if (ver === 'compare') {
    const I = L.days[kind].ideal, Rl = L.days[kind].real, ti = catTotals(I), tr = catTotals(Rl);
    const cats = P.dayCats.filter(c => ti[c.id] != null || tr[c.id] != null);
    dayBody = '<div class="field"><span class="lbl">理想版</span>' + ribbon(I) + '</div><div class="field"><span class="lbl">现实版</span>' + ribbon(Rl) + '</div>' +
      (cats.length ? '<div class="budget"><div class="budget-row head"><span>类别</span><span>理想</span><span>现实</span><span style="text-align:right">差距</span></div>' + cats.map(c => '<div class="budget-row"><span>' + c.name + '</span><span>' + (ti[c.id] != null ? fh(ti[c.id]) : '—') + '</span><span>' + (tr[c.id] != null ? fh(tr[c.id]) : '—') + '</span><span class="diff">' + (ti[c.id] != null && tr[c.id] != null ? ((tr[c.id] - ti[c.id]) >= 0 ? '现实多 ' : '现实少 ') + fh(Math.abs(tr[c.id] - ti[c.id])) : '一边未填') + '</span></div>').join('') + '</div>' +
        '<p class="small muted">只比较差距，不打分。差距本身也是信息：可能是理想需要调整，也可能是现实值得改变。</p>' : '<div class="empty"><b>还没有可比较的日程</b><span>先在理想版和现实版里各写几个时间块。</span></div>');
  } else {
    const blocks = L.days[kind][ver];
    const bp = 'life.days.' + kind + '.' + ver;
    dayBody = ribbon(blocks) + (overlaps(blocks) ? '<p class="hint">有时间块重叠了。可以是有意的（比如通勤时听书），也可以调整一下。</p>' : '') +
      '<div class="blocks">' + (blocks.length ? blocks.map(b => { const c = catOf(b.cat); const h = blockHours(b); const p = bp + '#' + b.id;
        return '<div class="block-row"><span class="sw" style="background:' + c.c + '"></span>' +
          '<input class="input" type="time" id="bs-' + b.id + '" aria-label="开始" data-bind="' + p + '.start" value="' + esc(b.start || '') + '" data-rerender>' +
          '<input class="input" type="time" id="be-' + b.id + '" aria-label="结束" data-bind="' + p + '.end" value="' + esc(b.end || '') + '" data-rerender>' +
          (minutesOf(b.start) != null && minutesOf(b.end) != null ? '<span class="mono muted best">' + fh(h) + '</span>' : '<input class="input best" type="number" min="0" max="24" step="0.25" id="bh-' + b.id + '" aria-label="估算小时" placeholder="估算 h" data-type="num" data-bind="' + p + '.estimate" value="' + esc(b.estimate ?? '') + '" data-rerender>') +
          '<div class="bnote" style="display:flex;gap:8px;min-width:0"><select class="input bcat" id="bc-' + b.id + '" aria-label="类别" data-bind="' + p + '.cat" data-rerender style="max-width:8.5em">' + P.dayCats.map(x => '<option value="' + x.id + '"' + (x.id === b.cat ? ' selected' : '') + '>' + x.name + '</option>').join('') + '</select>' +
          '<input class="input" id="bn-' + b.id + '" aria-label="备注" placeholder="备注" data-bind="' + p + '.note" value="' + esc(b.note || '') + '"></div>' +
          '<button class="icon-btn bdel" data-act="blk-del" data-id="' + b.id + '" aria-label="删除时间块">✕</button></div>'; }).join('') :
        '<div class="empty"><b>这一天还是空白</b><span>不自动生成计划。从下面挑一个类别开始，写你真正想要、或真实发生的样子。</span></div>') + '</div>' +
      '<div class="field"><span class="lbl">添加时间块</span><div class="chips">' + P.dayCats.map(c => '<button type="button" class="chip" data-act="blk-add" data-cat="' + c.id + '"><span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:' + c.c + ';margin-right:6px"></span>' + c.name + '</button>').join('') + '</div></div>';
  }
  const budgetBlock = v => {
    const B = L.budget[v]; let sum = 0, unknown = 0;
    P.dayCats.forEach(c => { const x = B[c.id]; if (x == null || x === '') unknown++; else sum += Number(x); });
    return {sum, unknown};
  };
  const bi = budgetBlock('ideal'), br = budgetBlock('real');
  const budget = '<div class="budget" id="budget"><div class="budget-row head"><span>类别（每周小时，互不重叠）</span><span>理想</span><span>现实</span><span style="text-align:right">差距</span></div>' +
    P.dayCats.map(c => { const a = L.budget.ideal[c.id], r = L.budget.real[c.id];
      return '<div class="budget-row"><span>' + c.name + '</span>' +
        '<input class="input" type="number" min="0" max="168" step="0.5" inputmode="decimal" id="bud-i-' + c.id + '" aria-label="' + c.name + ' 理想小时" placeholder="未知" data-type="num" data-bind="life.budget.ideal.' + c.id + '" value="' + esc(a ?? '') + '" data-live="budget">' +
        '<input class="input" type="number" min="0" max="168" step="0.5" inputmode="decimal" id="bud-r-' + c.id + '" aria-label="' + c.name + ' 现实小时" placeholder="未知" data-type="num" data-bind="life.budget.real.' + c.id + '" value="' + esc(r ?? '') + '" data-live="budget">' +
        '<span class="diff" id="bud-d-' + c.id + '">' + budgetDiff(a, r) + '</span></div>'; }).join('') + '</div>' +
    '<div class="budget-sum" id="budgetSum">' + budgetSum(bi, '理想') + budgetSum(br, '现实') + '</div>';
  const ntd = L.notToDo;
  return chapHead('life-design', '先设计想过的生活，再定义目标', 'Design the ordinary day first', C('lifeLede')) +
  '<section class="wrap section"><div class="loop">' + loop + '<div class="loop-q"><span class="eyebrow">' + esc(cur.en) + '</span><p class="big">' + esc(cur.q) + '</p>' +
    '<div class="field"><label for="loop-' + cur.id + '">我的回答</label>' + ta('life.loopNotes.' + cur.id, 'loop-' + cur.id, '点击环上的节点切换问题。可以只写一句。', 'tall') + '</div>' +
    '<div class="btn-row">' + steps.map(s => '<button class="btn xs' + (s.id === cur.id ? ' primary' : '') + '" data-act="ui" data-k="loopStep" data-v="' + s.id + '">' + esc(s.name) + (blank(L.loopNotes[s.id]) ? '' : ' ·') + '</button>').join('') + '</div></div></div></section>' +
  '<section class="wrap section"><div class="section-title"><h2>' + YB() + ' 候选方向</h2><span class="en">Candidates, not commitments</span></div>' +
    '<p class="note-box" style="margin-bottom:14px">这些是候选方向，不是已经确定的年度目标。当前设为「重点探索」的有 <b>' + focusN + '</b> 项；建议只留少量真正需要推进的主线，数量由你决定。也可以不以亲密关系、创业、职位或收入作为年度目标。</p>' +
    '<div class="dir-grid">' + dirCards + '</div><div style="margin-top:12px"><button class="btn sm" data-act="dir-add">＋ 添加一个方向</button></div></section>' +
  '<section class="wrap section"><div class="section-title"><h2>Not-to-do List</h2><span class="en">What I’ll protect by not doing</span></div>' +
    '<p class="prose" style="margin-bottom:12px"><strong>为了保护真正重要的事，我愿意暂时不做什么？</strong>可以只保留一句清晰的边界。</p>' +
    '<ul class="ntd">' + ntd.map(x => '<li><input class="inline-input" id="ntd-' + x.id + '" data-bind="life.notToDo#' + x.id + '.text" value="' + esc(x.text) + '" aria-label="边界"><button class="icon-btn" data-act="ntd-del" data-id="' + x.id + '" aria-label="删除">✕</button></li>').join('') + '</ul>' +
    '<div class="btn-row" style="margin-top:10px"><input class="input" id="ntd-new" placeholder="例如：工作日晚上不再接新的项目" style="max-width:420px"><button class="btn sm" data-act="ntd-add">添加</button></div></section>' +
  '<section class="wrap section"><div class="section-title"><h2>理想的普通一天</h2><span class="en">An ordinary day, designed</span></div>' +
    '<p class="muted small" style="margin-bottom:12px">普通工作日和普通周末，不是理想化的度假日。可以同时保留理想版和现实版，比较差距，但不打分。</p>' +
    '<div class="panel pad dayboard"><div class="btn-row" style="justify-content:space-between">' + uiSeg('dayKind', [{id: 'workday', name: '普通工作日'}, {id: 'weekend', name: '普通周末'}], '日子') + uiSeg('dayVer', [{id: 'ideal', name: '理想版'}, {id: 'real', name: '现实版'}, {id: 'compare', name: '对比'}], '版本') + '</div>' +
    dayBody + '</div>' +
    '<details class="fold" style="margin-top:14px;border-top:1px solid var(--line)"><summary><span class="n">?</span><h3>引导问题</h3></summary><div class="fold-body">' +
      P.dayQuestions.map(q => '<div class="field"><label for="dq-' + q.id + '">' + esc(q.q) + '</label>' + ta('life.answers.' + q.id, 'dq-' + q.id, '') + '</div>').join('') + '</div></details></section>' +
  '<section class="wrap section"><div class="section-title"><h2>每周时间预算</h2><span class="en">168 hours</span></div>' +
    '<p class="muted small" style="margin-bottom:12px">每类填写互不重叠的小时数。没填的显示为「未知」，不会被当作有效时间。</p><div class="panel pad">' + budget + '</div></section>';
};
function budgetDiff(a, r) { if (a == null || a === '' || r == null || r === '') return '—'; const d = Number(r) - Number(a); return d === 0 ? '一致' : (d > 0 ? '现实多 ' : '现实少 ') + Math.abs(Math.round(d * 10) / 10) + 'h'; }
function budgetSum(x, name) {
  const rem = 168 - x.sum;
  const all = x.unknown === P.dayCats.length;
  if (all) return '<span class="s">' + name + '：还没有填写</span>';
  return '<span class="s' + (rem < 0 ? ' over' : '') + '">' + name + '：已分配 ' + (Math.round(x.sum * 10) / 10) + ' h · ' + (rem < 0 ? '超出 ' + (Math.round(-rem * 10) / 10) + ' h，一周只有 168 小时' : '剩余 ' + (Math.round(rem * 10) / 10) + ' h') + (x.unknown ? ' · ' + x.unknown + ' 类未知' : '') + '</span>';
}
LIVE.budget = () => {
  const L = state.life;
  P.dayCats.forEach(c => { const el = document.getElementById('bud-d-' + c.id); if (el) el.textContent = budgetDiff(L.budget.ideal[c.id], L.budget.real[c.id]); });
  const calc = v => { let sum = 0, unknown = 0; P.dayCats.forEach(c => { const x = L.budget[v][c.id]; if (x == null || x === '') unknown++; else sum += Number(x); }); return {sum, unknown}; };
  const s = $('#budgetSum'); if (s) s.innerHTML = budgetSum(calc('ideal'), '理想') + budgetSum(calc('real'), '现实');
};
ACT['blk-add'] = el => { const arr = state.life.days[ui.dayKind][ui.dayVer]; const id = uid('blk'); arr.push({id, cat: el.dataset.cat, start: '', end: '', estimate: null, note: ''}); touch(); rerender(); setTimeout(() => { const f = document.getElementById('bs-' + id); f && f.focus(); }, 50); };
ACT['blk-del'] = el => { const d = state.life.days[ui.dayKind]; d[ui.dayVer] = d[ui.dayVer].filter(b => b.id !== el.dataset.id); touch(); rerender(); };
ACT['ntd-add'] = () => { const v = $('#ntd-new').value.trim(); if (!v) return; state.life.notToDo.push({id: uid('ntd'), text: v}); touch(); rerender(); setTimeout(() => { const f = $('#ntd-new'); f && f.focus(); }, 30); };
ACT['ntd-del'] = el => { state.life.notToDo = state.life.notToDo.filter(x => x.id !== el.dataset.id); touch(); rerender(); };
ACT['dir-add'] = () => { const id = uid('dir'); state.life.customDirections.push({id, name: '', goal: '', question: ''}); touch(); rerender(); setTimeout(() => { const f = document.getElementById('cd-n-' + id); f && f.focus(); }, 50); };
ACT['dir-del'] = async el => { if (await confirmBox('删除这个自定义方向？', {danger: true, ok: '删除'})) { state.life.customDirections = state.life.customDirections.filter(x => x.id !== el.dataset.id); delete state.life.directions[el.dataset.id]; touch(); rerender(); } };

/* ================= GOAL LAB ================= */
function newGoal(title, need) {
  return {id: uid('goal'), title: title || '', valueIds: [], underlyingNeed: need || '', testAnswers: P.tests.map(() => null), testNotes: P.tests.map(() => ''),
    evidence: '', dailyProcess: '', controllableActions: '', externalDependencies: '', experiment: '', resources: '', tradeoffs: '', feedbackPlan: '',
    reviewDate: null, decisionRules: '', actualFeedback: '', nextAction: '', status: 'draft', confirmed: false, privacy: 'private', versions: [], createdAt: nowISO(), updatedAt: nowISO()};
}
function goalStatusName(id) { return (P.goalStatuses.find(s => s.id === id) || {}).name || '草稿'; }
function goalAsText(g) {
  const L = ['目标名称：' + (g.title || '')];
  P.xfields.forEach(([k, l]) => L.push(l.replace(/（.*?）/, '') + '：' + (g[k] || '')));
  L.push('状态：' + goalStatusName(g.status));
  L.push('', '七个检验：'); P.tests.forEach((t, i) => L.push('- ' + t.name + '：' + ({yes: '是', no: '否', uncertain: '不确定'}[g.testAnswers[i]] || '未回答') + (g.testNotes[i] ? '（' + g.testNotes[i] + '）' : '')));
  return L.join('\n');
}
VIEWS['goal-lab'] = () => {
  const G = state.goals;
  if (ui.goalId && !G.find(g => g.id === ui.goalId)) ui.goalId = null;
  if (!ui.goalId && G.length) ui.goalId = G[0].id;
  const g = G.find(x => x.id === ui.goalId);
  const tabs = G.length ? '<div class="goal-tabs">' + G.map(x => '<button class="chip" data-act="ui" data-k="goalId" data-v="' + x.id + '" aria-pressed="' + (x.id === ui.goalId) + '">' + esc(x.title || '未命名目标') + ' · ' + goalStatusName(x.status) + '</button>').join('') + '</div>' : '';
  const examples = !P.goalExamples.length ? '' : '<details class="fold" style="border-top:1px solid var(--line)"' + (G.length ? '' : ' open') + '><summary><span class="n">e.g.</span><h3>示例（仅用于说明功能，不是你的目标）</h3></summary><div class="fold-body">' +
    P.goalExamples.map((e, i) => '<div class="ev-list" style="display:block"><p><strong>' + esc(e.title) + '</strong></p><p class="small muted">' + esc(e.text) + '</p><button class="btn xs" data-act="goal-from-ex" data-i="' + i + '" style="margin-top:6px">以此为起点新建草稿</button></div>').join('') + '</div></details>';
  let panel = '';
  if (g) {
    const b = 'goals#' + g.id;
    const answered = g.testAnswers.filter(a => a === 'yes' || a === 'no').length, open = P.tests.length - answered;
    const anyNo = g.testAnswers.includes('no');
    const nodes = visibleNodes();
    panel = '<div class="panel pad" style="display:grid;gap:22px">' +
      '<div class="grid2" style="grid-template-columns:minmax(0,1fr) 12em"><div class="field"><label for="g-title">目标名称</label><input class="input" id="g-title" style="font-family:var(--f-serif);font-size:1.25rem" data-bind="' + b + '.title" data-stamp="' + b + '.updatedAt" value="' + esc(g.title) + '" placeholder="用你自己的话写"></div>' +
        '<div class="field"><label for="g-status">状态</label><select class="input" id="g-status" data-bind="' + b + '.status" data-rerender>' + P.goalStatuses.map(s => '<option value="' + s.id + '"' + (g.status === s.id ? ' selected' : '') + '>' + s.name + '</option>').join('') + '</select></div></div>' +
      '<div class="btn-row" style="gap:18px"><label class="switch"><input type="checkbox" id="g-conf" data-bind="' + b + '.confirmed" data-rerender' + (g.confirmed ? ' checked' : '') + '> 我确认这是我的目标（只有确认的目标会进入年度复盘）</label>' + privSwitch(b + '.privacy', 'g-priv') + '</div>' +
      (nodes.length ? '<div class="field"><span class="lbl">关联的价值维度</span><div class="chips">' + nodes.map(n => '<button type="button" class="chip" data-act="toggle-in" data-path="' + b + '.valueIds" data-v="' + n.id + '" aria-pressed="' + (g.valueIds || []).includes(n.id) + '">' + esc(n.name) + '</button>').join('') + '</div></div>' : '') +
      '<div><div class="section-title" style="margin-bottom:6px"><h2 style="font-size:1.2rem">七个检验问题</h2></div>' +
        '<div class="clarity" aria-label="检验状态">' + g.testAnswers.map(a => '<i class="' + (a || '') + '"></i>').join('') + '<span class="small muted" style="margin-left:8px">已澄清 ' + answered + ' 项（是或否）· 仍需探索 ' + open + ' 项（不确定或未回答）</span></div>' +
        (anyNo ? '<p class="hint" style="margin-top:10px">「否」不等于放弃：可能说明需要重写目标、接受代价，或寻找替代路径。</p>' : '') +
        '<div class="tests" style="margin-top:12px">' + P.tests.map((t, i) => '<div class="test"><span class="nm">' + t.name + '</span><span class="q">' + esc(t.q) + '</span>' +
          seg(b + '.testAnswers.' + i, [{id: 'yes', name: '是'}, {id: 'no', name: '否'}, {id: 'uncertain', name: '不确定'}], 'yn', t.name) +
          '<div class="tn">' + ta(b + '.testNotes.' + i, 'tn-' + i, '原因（可选）', '', 'rows="1" style="min-height:44px"') + '</div></div>').join('') + '</div>' +
        '<p class="small muted" style="margin-top:8px">再次点击已选答案可以清除，回到未回答。这里不计算分数。</p></div>' +
      '<div><div class="section-title" style="margin-bottom:10px"><h2 style="font-size:1.2rem">实验卡</h2><span class="en">A life experiment</span></div><div class="xcard">' +
        P.xfields.map(([k, l]) => '<div class="xr"><label for="x-' + k + '">' + esc(l) + '</label>' + (k === 'reviewDate' ? '<input class="input" type="date" id="x-' + k + '" data-bind="' + b + '.' + k + '" data-stamp="' + b + '.updatedAt" value="' + esc(g[k] || '') + '">' :
          '<textarea class="input auto" id="x-' + k + '" data-bind="' + b + '.' + k + '" data-stamp="' + b + '.updatedAt" rows="1">' + esc(g[k] || '') + '</textarea>') + '</div>').join('') + '</div></div>' +
      '<div class="grid2"><div class="field"><span class="lbl">版本</span><div class="btn-row"><button class="btn sm" data-act="goal-ver">保存当前版本</button></div>' +
        (g.versions.length ? '<ul class="ver-list">' + g.versions.slice().reverse().map(v => '<li><span>' + fmtDT(v.at) + ' · ' + esc(v.data.title || '未命名') + ' · ' + goalStatusName(v.data.status) + '</span><span class="btn-row"><button class="btn xs" data-act="goal-ver-view" data-v="' + v.id + '">查看</button><button class="btn xs" data-act="goal-ver-restore" data-v="' + v.id + '">恢复</button></span></li>').join('') + '</ul>' : '<p class="small muted">还没有保存过版本。改变主意之前，可以先存一版。</p>') + '</div>' +
        '<div class="field"><span class="lbl">其他</span><div class="btn-row"><button class="btn sm" data-act="goal-copy">复制实验卡文字</button><button class="btn sm danger" data-act="goal-del">删除这个目标</button></div><p class="small muted">最后修改 ' + fmtDT(g.updatedAt) + '</p></div></div>' +
      '</div>';
  } else {
    panel = '<div class="empty"><b>还没有目标</b><span>不预设任何 ' + YB() + ' 目标。写下一个你正在考虑的，再用七个问题检验它。</span></div>';
  }
  return chapHead('goal-lab', '真实目标实验室', 'Test before you commit', '输入目标，逐项回答「是 / 否 / 不确定」。显示哪些已经澄清、哪些仍需探索，而不是给目标打分。每个目标都可以展开成一份短周期的生活实验。') +
  '<section class="wrap section"><div class="btn-row" style="margin-bottom:14px"><input class="input" id="g-new" placeholder="一个正在考虑的目标" style="max-width:420px"><button class="btn sm primary" data-act="goal-new">新建目标</button></div>' + tabs + '</section>' +
  '<section class="wrap">' + panel + '</section>' +
  '<section class="wrap section">' + examples + '</section>';
};
ACT['goal-new'] = () => { const t = $('#g-new').value.trim(); const g = newGoal(t); state.goals.push(g); touch(); ui.goalId = g.id; rerender(); setTimeout(() => { const f = $('#g-title'); f && f.focus(); }, 40); };
ACT['goal-from-ex'] = el => { const e = P.goalExamples[Number(el.dataset.i)]; const g = newGoal(e.title); g.experiment = ''; state.goals.push(g); touch(); ui.goalId = g.id; rerender(); toast('已新建草稿，内容请用你自己的话写'); };
ACT['goal-del'] = async () => { if (await confirmBox('删除这个目标和它的所有版本？', {danger: true, ok: '删除'})) { state.goals = state.goals.filter(g => g.id !== ui.goalId); ui.goalId = null; touch(); rerender(); } };
ACT['goal-ver'] = () => { const g = state.goals.find(x => x.id === ui.goalId); const snap = JSON.parse(JSON.stringify(g)); delete snap.versions; g.versions.push({id: uid('v'), at: nowISO(), data: snap}); touch(); rerender(); toast('已保存一个版本'); };
ACT['goal-ver-view'] = el => { const g = state.goals.find(x => x.id === ui.goalId); const v = g.versions.find(x => x.id === el.dataset.v); openSheet(() => sheetHead('Version · ' + fmtDT(v.at), esc(v.data.title || '未命名')) + '<pre class="code" style="max-height:none">' + esc(goalAsText(v.data)) + '</pre>'); };
ACT['goal-ver-restore'] = async el => { const g = state.goals.find(x => x.id === ui.goalId); const v = g.versions.find(x => x.id === el.dataset.v); if (!(await confirmBox('用 ' + fmtDT(v.at) + ' 的版本覆盖当前内容？当前内容会先自动存为一个新版本。', {ok: '恢复'}))) return;
  const cur = JSON.parse(JSON.stringify(g)); delete cur.versions; const versions = g.versions.concat([{id: uid('v'), at: nowISO(), data: cur}]);
  Object.assign(g, JSON.parse(JSON.stringify(v.data)), {id: g.id, versions, updatedAt: nowISO()}); touch(); rerender(); };
ACT['goal-copy'] = () => { const g = state.goals.find(x => x.id === ui.goalId); copyText(goalAsText(g), '实验卡已复制'); };
