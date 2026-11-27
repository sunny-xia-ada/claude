'use strict';
const VIEWS = {};

/* ================= HOME ================= */
function firstRun() {
  if (BUILD_KIND !== 'public' || state.content || prefs.blankDismissed) return '';
  return '<div class="note-box first-run" style="margin-top:22px;max-width:640px"><strong>这是空白版。</strong>这个网址里没有任何个人内容。如果你有自己的内容文件（.json），导入后内容只保存在这台设备的这个浏览器里；也可以直接从空白开始写。' +
    '<div class="btn-row" style="margin-top:10px"><button class="btn sm primary" data-act="data">导入我的内容</button><button class="btn sm ghost" data-act="blank-dismiss">从空白开始</button></div></div>';
}
ACT['blank-dismiss'] = () => { prefs.blankDismissed = true; savePrefs(); rerender(); };
VIEWS.home = () => {
  const head = I18N.t(heroTitle());
  const chars = Array.from(head).map((c, i) => '<span class="ch" aria-hidden="true" style="animation-delay:' + (i * 45) + 'ms">' + esc(c) + '</span>').join('');
  const last = state.progress && state.progress.route && ROUTES.find(r => r.id === state.progress.route);
  const cont = hasUserData() ? '<a class="btn soft" href="#' + (last ? last.id : 'journal') + '">继续上次手记' + (last ? ' · ' + last.t : '') + '</a>' : '';
  const firstQuote = ch => { const q = ch.entries.find(e => e.kind === 'user_quote' && e.privacy !== 'private') || ch.entries.find(e => e.kind === 'interpretation'); return q ? q.text.replace(/^「|」.*$/g, '').slice(0, 46) : ''; };
  const frames = P.chapters.map((ch, i) =>
    '<a class="frame3d" href="#timeline" data-act="goto" data-route="timeline" data-chapter="' + ch.id + '" style="z-index:' + (20 - i) + '">' +
      '<span class="p">' + esc(ch.period) + '</span><h3>' + esc(ch.title) + '</h3>' +
      (ch.future ? '<q>还没有发生。留给你写。</q>' : '<q>' + esc(firstQuote(ch) || '还没有材料，等你写下第一条。') + '</q>') +
      '<span class="go">进入这一段 →</span></a>').join('');
  const nodes = visibleNodes().slice(0, 8);
  const mm = nodes.map((n, i) => { const a = (-90 + i * 360 / nodes.length) * Math.PI / 180; const x = 50 + 40 * Math.cos(a), y = 50 + 40 * Math.sin(a);
    return {n, x, y}; });
  return '<div class="home">' +
  '<section class="hero"><div class="hero-orb" aria-hidden="true"></div><div class="wrap">' +
    '<div class="hero-k"><span class="eyebrow">' + YA() + ' → ' + YB() + ' · Personal Review</span><span class="pill">私人手记 · 只保存在这个浏览器</span></div>' +
    '<h1 aria-label="' + esc(head) + '">' + chars + '</h1>' +
    '<p class="masthead">' + mastheadHTML() + '</p>' + profileLine() +
    '<p class="sub">' + YA() + ' → ' + YB() + ' · A personal journey of self-discovery</p>' +
    (C('quote') ? '<blockquote class="quote">' + esc(C('quote')) + (C('quoteEn') ? '<span class="en">' + esc(C('quoteEn')) + '</span>' : '') + '</blockquote>' : '') + friendsStart() +
    '<div class="cta"><a class="btn primary" href="#timeline">回到我的 ' + YA() + '</a><a class="btn" href="#life-design">开始设计 ' + YB() + '</a>' + cont + '</div>' +
  '</div></section>' + packLetter() +
  '<section class="wrap section"><div class="prose">' +
    C('intro').map(t => '<p>' + esc(t) + '</p>').join('') +
    (C('introFold') ? '<details class="fold" style="border-top:1px solid var(--line)"><summary><span class="n">+</span><h3>' + esc(C('introFoldTitle')) + '</h3></summary><div class="fold-body"><p>' + esc(C('introFold')) + '</p></div></details>' : '') +
    (C('introAsk') ? '<p style="margin-top:10px">' + esc(C('introAsk')) + '</p>' : '') + '</div>' +
    (C('threeQ').length ? '<div class="three-q" style="margin-top:18px">' + C('threeQ').map((q, i) => '<div><span class="n">' + ['i.', 'ii.', 'iii.', 'iv.', 'v.'][i] + '</span><p>' + esc(q) + '</p></div>').join('') + '</div>' : '') +
    '</section>' +
  '<section class="corridor-scene" id="corridor" aria-label="时间长廊预览"><div class="corridor-sticky">' +
    '<div class="corridor-head"><span class="eyebrow">Scroll · 时间长廊</span><h2>' + (P.chapters.length) + ' 段时间</h2></div>' +
    '<div class="corridor-world"><div class="floor-lines" aria-hidden="true"></div>' + frames + '</div>' +
    '<div class="corridor-progress" aria-hidden="true">' + P.chapters.map(() => '<i></i>').join('') + '</div>' +
  '</div></section>' +
  '<section class="wrap section"><div class="home-split">' +
    '<div class="prose"><span class="eyebrow">Self Map · ' + (nodes.length ? nodes.length + ' 个价值节点' : '价值地图') + '</span><h2 style="font-size:1.8rem;color:var(--ink)">' + esc(C('homeMapTitle')) + '</h2>' +
    '<p>' + esc(C('homeMapLede')) + '</p>' +
    '<p class="muted small">' + (nodes.length ? '点任意节点，进入它的证据、需求与想保护的东西。' : '还没有节点。<a href="#self-map">去新增第一个</a>。') + '</p></div>' +
    '<div class="mini-map"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
      mm.map(o => '<line x1="50" y1="50" x2="' + o.x.toFixed(2) + '" y2="' + o.y.toFixed(2) + '" stroke="var(--line-2)" stroke-width=".25"/>').join('') +
      '<circle cx="50" cy="50" r="40" fill="none" stroke="var(--line)" stroke-width=".25" stroke-dasharray="1 2"/></svg>' +
      '<div class="mm-center"><b>真实的我</b><span class="en small">Multiple needs can coexist</span></div>' +
      mm.map((o, i) => '<a class="mm-node" href="#self-map" data-act="goto" data-route="self-map" data-node="' + o.n.id + '" style="left:' + o.x + '%;top:' + o.y + '%;animation-delay:' + (i * -1.1) + 's"><i></i>' + esc(o.n.name) + '</a>').join('') +
    '</div></div></section>' +
  '<section class="wrap section"><div class="section-title"><h2>目录</h2><span class="en">Eight doors into one year</span></div><ol class="index-list">' +
    ROUTES.map(r => '<li><a href="#' + r.id + '"><span class="n">' + r.n + '</span><span class="t">' + r.t + '</span><span class="e">' + r.e + '</span><span class="d">' + r.d + '</span></a></li>').join('') +
  '</ol><p class="muted small" style="margin-top:16px">所有内容只保存在这台设备的这个浏览器中。右上角「数据」里可以备份、导入、导出 Markdown，或清空私人内容。</p>' + makerLink() + '</section>' +
  '</div>';
};
const _homeAfter = () => after(startCorridor);
const _homeView = VIEWS.home;
VIEWS.home = () => { _homeAfter(); return _homeView(); };

/* ================= TIMELINE ================= */
function tlOv(id) { return (state.timeline.overrides[id]) || {}; }
function tlEntryPrivacy(e) { return e.custom ? e.privacy : (tlOv(e.id).privacy || e.privacy); }
function allTimelineEntries() {
  const out = [];
  P.chapters.forEach(ch => {
    ch.entries.forEach(e => out.push({...e, chapter: ch.id, custom: false}));
    state.timeline.custom.filter(c => c.chapter === ch.id).forEach(c => out.push({...c, custom: true}));
  });
  return out;
}
function kindLabel(e) { return e.label || P.KIND[e.kind].label; }
function allTags() { const picked = visibleNodes().map(n => n.name).filter(Boolean); const s = new Set(picked.length ? picked : P.TAGS); state.timeline.custom.forEach(c => (c.tags || []).forEach(t => s.add(t))); return Array.from(s); }

VIEWS.timeline = () => {
  const ch = P.chapters.find(c => c.id === ui.tlChapter) || P.chapters[0];
  const entries = allTimelineEntries();
  const frames = P.chapters.map(c => {
    const n = entries.filter(e => e.chapter === c.id && !e.custom).length;
    const m = entries.filter(e => e.chapter === c.id && e.custom).length;
    return '<button type="button" class="tframe' + (c.future ? ' future' : '') + '" data-act="tl-ch" data-id="' + c.id + '" aria-pressed="' + (c.id === ch.id) + '" id="tf-' + c.id + '">' +
      '<span class="p">' + esc(c.period) + '</span><h3>' + esc(c.title) + '</h3><span class="en small muted">' + esc(c.en) + '</span>' +
      '<span class="meta">' + (c.future ? '尚未发生' : n + ' 条材料') + (m ? ' · 我写了 ' + m + ' 条' : '') + '</span></button>';
  }).join('');
  const tags = allTags();
  let list = entries.filter(e => e.chapter === ch.id);
  if (ui.tlMine) list = list.filter(e => e.custom);
  if (ui.tlTags.length) list = list.filter(e => (e.tags || []).some(t => ui.tlTags.includes(t)));
  const hiddenCount = list.filter(e => !e.custom && tlOv(e.id).hidden).length;
  if (!ui.tlShowHidden) list = list.filter(e => e.custom || !tlOv(e.id).hidden);
  const tabMap = {all: null, fact: ['conversation_fact', 'self_entry'], quote: ['user_quote'], interp: ['interpretation', 'assistant_summary']};
  const tabList = tabMap[ui.tlTab] ? list.filter(e => tabMap[ui.tlTab].includes(e.kind)) : list;
  const tabs = [['all', '全部'], ['fact', '事实'], ['quote', '原话'], ['interp', '解读'], ['view', '我现在的看法']];
  const chs = state.timeline.chapters[ch.id] || {};
  let body;
  if (ui.tlTab === 'view') {
    const notes = entries.filter(e => e.chapter === ch.id && !e.custom && (tlOv(e.id).note || tlOv(e.id).correction));
    body = '<div class="field"><label for="tlview-' + ch.id + '">我现在怎么看这一段（不必同意上面的解读）</label>' +
      ta('timeline.chapters.' + ch.id + '.view', 'tlview-' + ch.id, '写下此刻的理解、修正，或「还没有答案」也可以。', 'tall') + '</div>' +
      (notes.length ? '<div class="field"><span class="lbl">我对单条材料的补充与修正</span><div class="entries">' + notes.map(e =>
        '<div class="entry"><div class="when">' + esc(e.dateLabel) + '</div><div class="body">' +
        (tlOv(e.id).correction ? '<p class="correction">修正：' + esc(tlOv(e.id).correction) + '</p>' : '') +
        (tlOv(e.id).note ? '<p class="note">' + esc(tlOv(e.id).note) + '</p>' : '') + '</div></div>').join('') + '</div></div>' : '');
  } else {
    body = tabList.length ? '<div class="entries">' + tabList.map(renderEntry).join('') + '</div>' :
      '<div class="empty"><b>' + (ch.future ? '这一章还没有发生' : '这个筛选下没有条目') + '</b><span>' + (ch.future ? '12 月不预填任何事件。新发现、新目标、改变主意的时刻，都可以写在这里。' : '换一个标签，或切回「全部」。') + '</span>' +
      '<button class="btn sm" data-act="tl-add">＋ 添加我的事件</button></div>';
  }
  return chapHead('timeline', YA() + ' 时间长廊', 'Twelve months, held gently',
    C('timelineLede')) +
  '<section class="wrap">' +
    '<details class="fold" style="border-top:1px solid var(--line)"><summary><span class="n">i.</span><h3>内容真实性说明</h3></summary><div class="fold-body">' +
      '<p class="small">' + esc(P.authenticity) + '</p>' +
      '<div class="chips" style="gap:14px">' + Object.keys(P.KIND).map(k => '<span class="kind k-' + k + '">' + P.KIND[k].label + '</span>').join('') + '</div>' +
      '<p class="small muted">预置内容可以隐藏、修正或补充；修改只记录在你的版本里，原文保留，随时可恢复。日期不明确的条目只显示月份或区间。</p></div></details>' +
  '</section>' +
  '<section class="wrap"><div class="strip-wrap"><div class="strip" id="strip" role="group" aria-label="选择时间段">' + frames + '</div></div>' +
    '<div class="strip-nav"><button class="btn xs ghost" data-act="tl-step" data-d="-1" aria-label="上一段">←</button><button class="btn xs ghost" data-act="tl-step" data-d="1" aria-label="下一段">→</button></div></section>' +
  '<section class="wrap section"><div class="panel pad chapter-panel">' +
    '<div class="ch-top"><div><span class="eyebrow">' + esc(ch.period) + '</span><h2>' + esc(ch.title) + '</h2><span class="en muted">' + esc(ch.en) + '</span></div>' +
      '<div class="btn-row"><button class="btn sm" data-act="lib-prompts">回想提示库</button><button class="btn sm primary" data-act="tl-add">＋ 添加我的事件</button></div></div>' +
    '<div class="tl-filters"><span class="lbl">标签（可多选）</span><div class="chips">' + tags.map(t => '<button type="button" class="chip" data-act="tl-tag" data-v="' + esc(t) + '" aria-pressed="' + ui.tlTags.includes(t) + '">' + esc(t) + '</button>').join('') +
      (ui.tlTags.length ? '<button class="btn xs ghost" data-act="tl-tag-clear">清除</button>' : '') + '</div>' +
      '<label class="switch"><input type="checkbox" id="tlHid" data-act="tl-flag" data-k="tlShowHidden"' + (ui.tlShowHidden ? ' checked' : '') + '> 显示已隐藏' + (hiddenCount ? '（' + hiddenCount + '）' : '') + '</label>' +
      '<label class="switch"><input type="checkbox" id="tlMine" data-act="tl-flag" data-k="tlMine"' + (ui.tlMine ? ' checked' : '') + '> 只看我的记录</label></div>' +
    '<div class="tabs" role="tablist">' + tabs.map(([k, n]) => '<button role="tab" data-act="ui" data-k="tlTab" data-v="' + k + '" aria-selected="' + (ui.tlTab === k) + '">' + n + '</button>').join('') + '</div>' +
    body +
    '<div class="lookback"><span class="eyebrow">回望问题</span><p class="q">' + esc(ch.question) + '</p>' +
      ta('timeline.chapters.' + ch.id + '.answer', 'tlans-' + ch.id, '可以先空着。') + '</div>' + promptBlock(ch) +
  '</div></section>';
};
function renderEntry(e) {
  const ov = e.custom ? {} : tlOv(e.id);
  const priv = tlEntryPrivacy(e);
  const editing = ui.tlEditing === e.id;
  const base = e.custom ? 'timeline.custom#' + e.id : 'timeline.overrides.' + e.id;
  const head = '<div class="row"><span class="kind k-' + e.kind + '">' + esc(kindLabel(e)) + '</span>' +
    (e.tags || []).map(t => '<span class="tag">' + esc(t) + '</span>').join('') + privPill(priv) +
    (ov.kept ? '<span class="pill">已收入我的复盘</span>' : '') + (ov.hidden ? '<span class="pill">已隐藏</span>' : '') + '</div>';
  let content = e.custom ? (e.title ? '<p class="text" style="font-weight:600">' + esc(e.title) + '</p>' : '') + (e.content ? '<p class="text" style="white-space:pre-wrap">' + esc(e.content) + '</p>' : (e.title ? '' : '<p class="muted">（空白记录）</p>')) :
    '<p class="text">' + esc(e.text) + '</p>' + (e.note ? '<p class="small muted">' + esc(e.note) + '</p>' : '');
  if (!e.custom && ov.correction) content += '<p class="correction">我的修正：' + esc(ov.correction) + '</p>';
  if (!e.custom && ov.note) content += '<p class="note">我的补充：' + esc(ov.note) + '</p>';
  let actions = '';
  if (e.custom) {
    actions = '<button class="btn xs" data-act="tl-edit" data-id="' + e.id + '">' + (editing ? '收起' : '编辑') + '</button>' +
      '<button class="btn xs danger" data-act="tl-del" data-id="' + e.id + '">删除</button>';
  } else {
    actions = '<button class="btn xs" data-act="tl-edit" data-id="' + e.id + '">' + (editing ? '收起' : '补充或修正') + '</button>' +
      '<button class="btn xs" data-act="tl-ov" data-id="' + e.id + '" data-f="kept">' + (ov.kept ? '移出我的复盘' : '收入我的复盘') + '</button>' +
      '<button class="btn xs ghost" data-act="tl-ov" data-id="' + e.id + '" data-f="hidden">' + (ov.hidden ? '恢复显示' : '隐藏') + '</button>' +
      '<button class="btn xs ghost" data-act="tl-priv" data-id="' + e.id + '">' + (priv === 'private' ? '设为可分享' : '设为私人') + '</button>';
  }
  let zone = '';
  if (editing) {
    if (e.custom) {
      zone = '<div class="edit-zone"><div class="grid2">' +
        '<div class="field"><label for="ce-d-' + e.id + '">日期（可以写到月、区间，或不确定）</label>' + inp(base + '.dateLabel', 'ce-d-' + e.id, '例如 ' + YA() + '.12 / ' + YA() + '.12.03 / 年末') + '</div>' +
        '<div class="field"><label for="ce-c-' + e.id + '">所在章节</label><select class="input" id="ce-c-' + e.id + '" data-bind="' + base + '.chapter" data-rerender>' +
          P.chapters.map(c => '<option value="' + c.id + '"' + (c.id === e.chapter ? ' selected' : '') + '>' + esc(c.period + ' · ' + c.title) + '</option>').join('') + '</select></div></div>' +
        '<div class="field"><label for="ce-t-' + e.id + '">标题</label>' + inp(base + '.title', 'ce-t-' + e.id, '一句话说说发生了什么') + '</div>' +
        '<div class="field"><label for="ce-x-' + e.id + '">内容</label>' + ta(base + '.content', 'ce-x-' + e.id, '事实、原话、感受都可以；写清楚哪些是事实，哪些是现在的理解。', 'tall') + '</div>' +
        '<div class="field"><span class="lbl">标签</span>' + chipsMulti(base + '.tags', allTags()) +
          '<div class="btn-row"><input class="input" style="max-width:220px" id="ce-nt-' + e.id + '" placeholder="新标签"><button class="btn xs" data-act="tl-newtag" data-id="' + e.id + '">添加标签</button></div></div>' +
        '<div class="btn-row" style="justify-content:space-between">' + privSwitch(base + '.privacy', 'ce-p-' + e.id) + '<button class="btn sm primary" data-act="tl-edit" data-id="' + e.id + '">完成</button></div></div>';
    } else {
      zone = '<div class="edit-zone">' +
        '<div class="field"><label for="po-c-' + e.id + '">修正（原文哪里不准确？原文会保留）</label>' + ta(base + '.correction', 'po-c-' + e.id, '例如：日期其实是月底；这不是我的原话。') + '</div>' +
        '<div class="field"><label for="po-n-' + e.id + '">我现在的看法</label>' + ta(base + '.note', 'po-n-' + e.id, '我同意、部分同意，还是不认同这个理解？') + '</div>' +
        '<div class="btn-row" style="justify-content:flex-end"><button class="btn sm primary" data-act="tl-edit" data-id="' + e.id + '">完成</button></div></div>';
    }
  }
  return '<article class="entry kind-' + e.kind + (ov.hidden ? ' is-hidden' : '') + '" id="en-' + e.id + '"><div class="when">' + esc(e.dateLabel || '日期未填') + '</div><div class="body">' + head + content +
    '<div class="actions">' + actions + '</div>' + zone + '</div></article>';
}
ACT['tl-ch'] = el => { ui.tlChapter = el.dataset.id; ui.tlEditing = null; rerender(); };
ACT['tl-step'] = el => { const i = P.chapters.findIndex(c => c.id === ui.tlChapter); const n = clamp(i + Number(el.dataset.d), 0, P.chapters.length - 1); ui.tlChapter = P.chapters[n].id; rerender(); };
ACT['tl-tag'] = el => { const v = el.dataset.v; ui.tlTags = ui.tlTags.includes(v) ? ui.tlTags.filter(x => x !== v) : ui.tlTags.concat([v]); rerender(); };
ACT['tl-tag-clear'] = () => { ui.tlTags = []; rerender(); };
ACT['tl-flag'] = el => { ui[el.dataset.k] = !ui[el.dataset.k]; rerender(); };
ACT['tl-add'] = () => {
  const id = uid('te');
  state.timeline.custom.push({id, chapter: ui.tlChapter, dateLabel: '', title: '', content: '', kind: 'self_entry', tags: [], privacy: 'private', createdAt: nowISO()});
  touch(); ui.tlEditing = id; ui.tlTab = 'all'; ui.tlMine = false; rerender();
  setTimeout(() => { const f = document.getElementById('ce-d-' + id); if (f) { f.focus(); f.scrollIntoView({block: 'center'}); } }, 60);
};
ACT['tl-edit'] = el => {
  const id = el.dataset.id;
  if (ui.tlEditing === id) {
    const c = state.timeline.custom.find(x => x.id === id);
    if (c && blank(c.title) && blank(c.content) && blank(c.dateLabel)) { state.timeline.custom = state.timeline.custom.filter(x => x.id !== id); touch(); }
    if (c && c.chapter !== ui.tlChapter) ui.tlChapter = c.chapter;
    ui.tlEditing = null;
  } else ui.tlEditing = id;
  rerender();
};
ACT['tl-del'] = async el => { if (await confirmBox('删除这条你写下的记录？删除后无法恢复（除非你有备份）。', {danger: true, ok: '删除'})) { state.timeline.custom = state.timeline.custom.filter(x => x.id !== el.dataset.id); touch(); rerender(); } };
ACT['tl-ov'] = el => { const p = 'timeline.overrides.' + el.dataset.id + '.' + el.dataset.f; setP(p, !getP(p, false)); rerender(); };
ACT['tl-priv'] = el => { const e = allTimelineEntries().find(x => x.id === el.dataset.id); setP('timeline.overrides.' + e.id + '.privacy', tlEntryPrivacy(e) === 'private' ? 'shareable' : 'private'); rerender(); };
ACT['tl-newtag'] = el => { const i = document.getElementById('ce-nt-' + el.dataset.id); const v = i && i.value.trim(); if (!v) return; const c = state.timeline.custom.find(x => x.id === el.dataset.id); if (!c.tags.includes(v)) c.tags.push(v); touch(); rerender(); };
function startStripTilt() {
  const strip = $('#strip'); if (!strip) return;
  const sel = document.getElementById('tf-' + ui.tlChapter);
  if (sel) { const target = sel.offsetLeft - strip.clientWidth / 2 + sel.clientWidth / 2; strip.scrollLeft = target; }
  if (reducedMotion()) return;
  const frames = $$('.tframe', strip);
  const upd = () => { const c = strip.scrollLeft + strip.clientWidth / 2; frames.forEach(f => { const d = clamp((f.offsetLeft + f.clientWidth / 2 - c) / strip.clientWidth, -1, 1); f.style.transform = 'rotateY(' + (d * -22).toFixed(2) + 'deg) translateZ(' + (-Math.abs(d) * 70).toFixed(1) + 'px)'; f.style.opacity = (1 - Math.abs(d) * .45).toFixed(2); }); };
  strip.addEventListener('scroll', () => requestAnimationFrame(upd), {passive: true});
  upd();
}
const _tlView = VIEWS.timeline;
VIEWS.timeline = () => { after(startStripTilt); return _tlView(); };

/* ================= SELF MAP ================= */
function nodeBase(id) { return P.nodes.some(n => n.id === id) ? 'selfMap.overrides.' + id : 'selfMap.custom#' + id; }
function getNode(id) {
  const pre = P.nodes.find(n => n.id === id);
  if (pre) { const ov = state.selfMap.overrides[id] || {}; return {...pre, items: [], links: [], questions: [], focus: 'undecided', ...ov, preset: true}; }
  const c = state.selfMap.custom.find(n => n.id === id);
  return c ? {items: [], links: [], questions: [], focus: 'undecided', ...c, preset: false} : null;
}
function allNodes() { return P.nodes.map(n => getNode(n.id)).concat(state.selfMap.custom.map(c => getNode(c.id))); }
function visibleNodes() { return allNodes().filter(n => !n.hidden); }
VIEWS['self-map'] = () => {
  const nodes = visibleNodes();
  if (!nodes.find(n => n.id === ui.mapNode)) ui.mapNode = nodes[0] ? nodes[0].id : null;
  const hidden = allNodes().filter(n => n.hidden);
  const narrow = innerWidth < 700;
  const rx = narrow ? 34 : 38, ry = narrow ? 38 : 36;
  const pos = nodes.map((n, i) => { const a = (-90 + i * 360 / Math.max(1, nodes.length)) * Math.PI / 180; return {n, x: 50 + rx * Math.cos(a), y: 50 + ry * Math.sin(a)}; });
  const fname = id => (P.focusModes.find(f => f.id === id) || {}).name || '尚未决定';
  const svg = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><ellipse class="orbit" cx="50" cy="50" rx="' + rx + '" ry="' + ry + '" vector-effect="non-scaling-stroke" fill="none" stroke="var(--line)" stroke-dasharray="2 6"/>' +
    pos.map(o => '<line x1="50" y1="50" x2="' + o.x.toFixed(2) + '" y2="' + o.y.toFixed(2) + '" vector-effect="non-scaling-stroke"/>').join('') + '</svg>';
  const stage = '<div class="map-stage">' + svg + '<div class="map-center"><b>真实的我</b><span>Multiple needs can coexist</span></div>' +
    pos.map((o, i) => '<button type="button" class="vnode f-' + (o.n.focus || 'undecided') + '" style="left:' + o.x + '%;top:' + o.y + '%;animation-delay:' + (i * -1.3) + 's;' + (narrow ? 'width:7.4em;font-size:.88rem' : '') + '" data-act="map-node" data-id="' + o.n.id + '" aria-pressed="' + (o.n.id === ui.mapNode) + '" aria-label="' + esc(o.n.name + '，' + fname(o.n.focus)) + '">' +
      '<span class="lens">' + esc((o.n.en || o.n.name).split(/[ &]/)[0].slice(0, 9)) + '</span><span class="nm">' + esc(o.n.name) + '</span></button>').join('') + '</div>';
  const legend = '<div class="legend">' + P.focusModes.map(f => '<span class="f-' + f.id + '"><i></i>' + f.name + '</span>').join('') + '</div>';
  const n = ui.mapNode ? getNode(ui.mapNode) : null;
  let detail = '<div class="empty"><b>还没有可见的维度</b><span>从维度库里挑几个你在意的方面，也可以自己新增。</span><div class="btn-row" style="justify-content:center"><button class="btn sm primary" data-act="lib-dims">打开维度库</button><button class="btn sm" data-act="map-add">＋ 自己新增</button></div></div>';
  if (n) {
    const b = nodeBase(n.id);
    const tabs = [['evidence', '证据'], ['need', '当下需求'], ['protect', '我愿意保护什么'], ['open', '尚未回答的问题'], ['manage', '整理']];
    let tb = '';
    if (ui.mapTab === 'evidence') {
      const tl = allTimelineEntries();
      const linked = (n.links || []).map(id => tl.find(e => e.id === id)).filter(Boolean);
      tb = '<div class="field"><span class="lbl">' + (n.preset ? '过去的生活证据（来自复盘稿，可直接修改）' : '过去的生活证据') + '</span>' + ta(b + '.evidence', 'ev-pre-' + n.id, '例如：持续在做的事情、反复出现的选择', '', '', n.evidence) + '</div>' +
        '<div class="field"><span class="lbl">我补充的证据</span>' +
        ((n.items || []).length ? '<ul class="ev-list">' + n.items.map(it => '<li><span class="t">' + esc(it.text) + (it.date ? ' <span class="mono muted">' + esc(it.date) + '</span>' : '') + '</span><button class="icon-btn" data-act="map-item-del" data-id="' + it.id + '" aria-label="删除这条证据">✕</button></li>').join('') + '</ul>' : '<p class="muted small">还没有。写下一件具体发生过的事，比一个形容词更有用。</p>') +
        '<div class="grid2" style="grid-template-columns:minmax(0,1fr) 9em"><input class="input" id="ev-new" placeholder="一件具体的事"><input class="input" id="ev-new-d" placeholder="时间（可选）"></div>' +
        '<div><button class="btn sm" data-act="map-item-add">添加证据</button></div></div>' +
        '<div class="field"><span class="lbl">从时间长廊关联</span>' +
        (linked.length ? '<ul class="ev-list">' + linked.map(e => '<li><span class="t"><span class="kind k-' + e.kind + '">' + esc(kindLabel(e)) + '</span> <span class="mono muted">' + esc(e.dateLabel) + '</span><br>' + esc(e.custom ? (e.title || e.content) : e.text) + '</span><button class="icon-btn" data-act="map-unlink" data-id="' + e.id + '" aria-label="取消关联">✕</button></li>').join('') + '</ul>' : '') +
        '<div class="btn-row"><select class="input" id="ev-link" style="max-width:420px"><option value="">选择一条材料…</option>' +
        tl.filter(e => !(n.links || []).includes(e.id)).map(e => '<option value="' + e.id + '">' + esc((e.dateLabel || '') + ' · ' + (e.custom ? (e.title || e.content || '我的记录') : e.text).slice(0, 38)) + '</option>').join('') +
        '</select><button class="btn sm" data-act="map-link">关联</button></div></div>';
    } else if (ui.mapTab === 'need') {
      tb = '<div class="field"><label for="nd-' + n.id + '">内在需求</label>' + ta(b + '.need', 'nd-' + n.id, n.hint || '这个维度背后，我需要的是什么？', '', '', n.need) + '</div>' +
        '<div class="field"><label for="rf-' + n.id + '">此刻的感受与补充</label>' + ta(b + '.reflection', 'rf-' + n.id, '这个需求现在被满足了吗？最近有什么变化？', 'tall') + '</div>';
    } else if (ui.mapTab === 'protect') {
      tb = '<div class="field"><label for="pr-' + n.id + '">需要保护的东西</label>' + ta(b + '.protect', 'pr-' + n.id, '时间、空间、边界……', 'tall', '', n.protect) + '</div>';
    } else if (ui.mapTab === 'open') {
      tb = '<div class="field"><span class="lbl">尚未回答的问题（可以一直留着）</span>' +
        ((n.questions || []).length ? '<ul class="ev-list">' + n.questions.map(q => '<li><span class="t">' + esc(q.text) + '</span><button class="icon-btn" data-act="map-q-del" data-id="' + q.id + '" aria-label="删除问题">✕</button></li>').join('') + '</ul>' : '<p class="muted small">还没有问题。暂时没有答案，本身也是一种状态。</p>') +
        '<input class="input" id="q-new" placeholder="一个我还没想清楚的问题"><div><button class="btn sm" data-act="map-q-add">添加问题</button></div></div>';
    } else {
      const others = visibleNodes().filter(x => x.id !== n.id);
      tb = '<div class="grid2"><div class="field"><label for="nm-' + n.id + '">名称</label>' + inp(b + '.name', 'nm-' + n.id, '维度名称', 'data-live="mapname"', 'input', n.name) + '</div>' +
        '<div class="field"><label for="ne-' + n.id + '">英文名（可选）</label>' + inp(b + '.en', 'ne-' + n.id, 'English name', '', 'input', n.en) + '</div></div>' +
        '<div class="btn-row"><button class="btn sm" data-act="map-hide" data-id="' + n.id + '">隐藏这个维度</button>' +
        (n.preset ? '<button class="btn sm ghost" data-act="map-restore" data-id="' + n.id + '">恢复复盘稿原文</button>' : '<button class="btn sm danger" data-act="map-del" data-id="' + n.id + '">删除</button>') + '</div>' +
        (others.length ? '<div class="field"><span class="lbl">合并到另一个维度（证据、关联和问题会一并移过去，这个维度被收起，可随时恢复）</span><div class="btn-row"><select class="input" id="merge-to" style="max-width:280px">' +
          others.map(o => '<option value="' + o.id + '">' + esc(o.name) + '</option>').join('') + '</select><button class="btn sm" data-act="map-merge" data-id="' + n.id + '">合并</button></div></div>' : '');
    }
    detail = '<div class="node-detail"><div class="ch-top" style="display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;align-items:flex-end">' +
      '<div><span class="eyebrow">' + esc(n.en || 'Custom') + '</span><h2 style="font-size:1.7rem" id="mapTitle">' + esc(n.name) + '</h2></div>' +
      '<div class="field"><span class="lbl">我现在想给它的关注</span>' + seg(b + '.focus', P.focusModes, '', '关注程度', 'undecided') + '</div></div>' +
      '<div class="tabs" role="tablist">' + tabs.map(([k, nm]) => '<button role="tab" data-act="ui" data-k="mapTab" data-v="' + k + '" aria-selected="' + (ui.mapTab === k) + '">' + nm + '</button>').join('') + '</div>' + tb + '</div>';
  }
  const essays = P.essays.map(e => {
    const st = state.selfMap.essays[e.id] || {};
    return '<details class="fold"' + (st.open ? ' open' : '') + '><summary><span class="n">' + e.n + '</span><h3>' + esc(e.title) + '</h3>' + (st.stance ? '<span class="pill">' + esc({yes: '像我', partly: '部分像', no: '不像我'}[st.stance]) + '</span>' : '') + '</summary><div class="fold-body">' +
      '<p class="prose" style="font-size:1rem">' + esc(e.text) + '</p>' +
      '<div class="field"><span class="lbl">这段像我吗？（不需要同意）</span>' + seg('selfMap.essays.' + e.id + '.stance', [{id: 'yes', name: '像我'}, {id: 'partly', name: '部分像'}, {id: 'no', name: '不像我'}]) + '</div>' +
      '<div class="field"><label for="es-' + e.id + '">我的回应</label>' + ta('selfMap.essays.' + e.id + '.note', 'es-' + e.id, '哪里准确，哪里不对，或者我想换一种说法。') + '</div></div></details>';
  }).join('');
  return chapHead('self-map', C('selfMapTitle'), 'A map of needs that coexist', C('selfMapLede')) +
  '<section class="wrap"><div class="btn-row" style="justify-content:space-between;margin-bottom:8px">' + legend +
    '<div class="btn-row"><button class="btn sm" data-act="lib-dims">维度库</button><button class="btn sm" data-act="map-add">＋ 新增维度</button>' + (hidden.length ? '<button class="btn sm ghost" data-act="ui" data-k="showHiddenNodes" data-v="' + (!ui.showHiddenNodes) + '">已收起的维度（' + hidden.length + '）</button>' : '') + '</div></div>' +
    (ui.showHiddenNodes && hidden.length ? '<div class="note-box" style="margin-bottom:10px"><div class="btn-row">' + hidden.map(h => '<span>' + esc(h.name) + (h.mergedInto ? '（已合并到 ' + esc((getNode(h.mergedInto) || {}).name || '') + '）' : '') + '</span><button class="btn xs" data-act="map-unhide" data-id="' + h.id + '">恢复</button>').join('') + '</div></div>' : '') +
    stage +
    '<p class="muted small" style="text-align:center;margin-top:6px">节点大小不随记录数量变化。这里不做人格测评，也不生成价值排名。</p></section>' +
  '<section class="wrap section"><div class="panel pad">' + detail + '</div></section>' +
  (P.essays.length ? '<section class="wrap section"><div class="section-title"><h2>' + esc(C('essaysTitle')) + '</h2><span class="en">Notes toward a self</span></div>' + (C('essaysNote') ? '<p class="muted small" style="margin-bottom:10px">' + esc(C('essaysNote')) + '</p>' : '') + '<div class="essays">' + essays + '</div></section>' : '');
};
function nodeArr(field) { const b = nodeBase(ui.mapNode); const cur = getP(b + '.' + field, null); if (!Array.isArray(cur)) setP(b + '.' + field, []); return b + '.' + field; }
ACT['map-node'] = el => { ui.mapNode = el.dataset.id; rerender(); };
ACT['map-item-add'] = () => { const t = $('#ev-new').value.trim(); if (!t) return; const p = nodeArr('items'); setP(p, getP(p, []).concat([{id: uid('ev'), text: t, date: $('#ev-new-d').value.trim()}])); rerender(); };
ACT['map-item-del'] = el => { const p = nodeArr('items'); setP(p, getP(p, []).filter(x => x.id !== el.dataset.id)); rerender(); };
ACT['map-link'] = () => { const v = $('#ev-link').value; if (!v) return; const p = nodeArr('links'); setP(p, getP(p, []).concat([v])); rerender(); };
ACT['map-unlink'] = el => { const p = nodeArr('links'); setP(p, getP(p, []).filter(x => x !== el.dataset.id)); rerender(); };
ACT['map-q-add'] = () => { const t = $('#q-new').value.trim(); if (!t) return; const p = nodeArr('questions'); setP(p, getP(p, []).concat([{id: uid('q'), text: t}])); rerender(); };
ACT['map-q-del'] = el => { const p = nodeArr('questions'); setP(p, getP(p, []).filter(x => x.id !== el.dataset.id)); rerender(); };
ACT['map-add'] = () => { const id = uid('node'); state.selfMap.custom.push({id, name: '新的维度', en: '', need: '', evidence: '', protect: '', reflection: '', focus: 'undecided', items: [], links: [], questions: []}); touch(); ui.mapNode = id; ui.mapTab = 'manage'; rerender(); setTimeout(() => { const f = document.getElementById('nm-' + id); f && (f.focus(), f.select()); }, 60); };
ACT['map-hide'] = el => { setP(nodeBase(el.dataset.id) + '.hidden', true); ui.mapNode = null; rerender(); };
ACT['map-unhide'] = el => { const b = nodeBase(el.dataset.id); setP(b + '.hidden', false); setP(b + '.mergedInto', null); ui.mapNode = el.dataset.id; rerender(); };
ACT['map-del'] = async el => { if (await confirmBox('删除这个自定义维度和里面的内容？', {danger: true, ok: '删除'})) { state.selfMap.custom = state.selfMap.custom.filter(x => x.id !== el.dataset.id); touch(); ui.mapNode = null; rerender(); } };
ACT['map-restore'] = async el => { if (await confirmBox('把名称、需求、证据与保护内容恢复为复盘稿原文？你补充的证据、关联和问题会保留。', {ok: '恢复'})) { const ov = state.selfMap.overrides[el.dataset.id] || {}; ['name', 'en', 'need', 'evidence', 'protect'].forEach(k => delete ov[k]); touch(); rerender(); } };
ACT['map-merge'] = async el => {
  const from = getNode(el.dataset.id), toId = $('#merge-to').value, to = getNode(toId);
  if (!to || !(await confirmBox('把「' + esc(from.name) + '」合并到「' + esc(to.name) + '」？', {ok: '合并'}))) return;
  const tb = nodeBase(toId), fb = nodeBase(from.id);
  const extra = [];
  if (from.evidence) extra.push({id: uid('ev'), text: '（来自' + from.name + '）' + from.evidence, date: ''});
  setP(tb + '.items', (to.items || []).concat(extra, from.items || []));
  setP(tb + '.links', Array.from(new Set((to.links || []).concat(from.links || []))));
  setP(tb + '.questions', (to.questions || []).concat(from.questions || []));
  setP(fb + '.hidden', true); setP(fb + '.mergedInto', toId);
  ui.mapNode = toId; ui.mapTab = 'evidence'; rerender();
};
LIVE.mapname = el => { const t = $('#mapTitle'); if (t) t.textContent = el.value; };
