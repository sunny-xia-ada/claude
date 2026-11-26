'use strict';
/* ================= FRIENDS BUILD: profile, years, starter library, friend packs ================= */
const DEFAULT_MAST = 'MY LIFE, MY DEFINITION';
const MAKER_KEY = 'mlmd-pack-maker';
const PACK_VERSION = 1;

/* ---------- profile & years ---------- */
function defaultYearA() { const d = new Date(); return d.getMonth() >= 8 ? d.getFullYear() : d.getFullYear() - 1; }
const yearOK = v => Number.isInteger(v) && v >= 1900 && v <= 2200;
function YA() { const v = Number(state.profile && state.profile.yearA); return yearOK(v) ? v : defaultYearA(); }
function YB() { const v = Number(state.profile && state.profile.yearB); return yearOK(v) ? v : YA() + 1; }
function siteTitle() { return String((state.profile && state.profile.masthead) || '').trim() || DEFAULT_MAST; }
function mastheadHTML() {
  const t = siteTitle(), m = t.match(/^(.+?[,，])\s*(.+)$/);
  return m ? esc(m[1]) + ' <i>' + esc(m[2]) + '</i>' : esc(t);
}
function defaultHeadline() { const n = String(state.profile.name || '').trim(); return (n ? n + '的 ' : '我的 ') + YA() + ' 年度复盘'; }
function heroTitle() { return String(state.profile.headline || '').trim() || defaultHeadline(); }
function profileLine() {
  if (!state.profile.setupAt) return '';
  return '<p class="profile-line"><button type="button" class="btn xs ghost" data-act="setup">修改称呼、年份和标题</button></p>';
}
let yearsKey = '';
function buildMenu() {
  $('#menuList').innerHTML = ROUTES.map((r, i) => '<li style="animation-delay:' + (i * 40) + 'ms"><a href="#' + r.id + '" data-route="' + r.id + '"><span class="n">' + r.n + '</span><span class="t">' + esc(r.t) + '</span><span class="e">' + r.e + '</span><span class="d">' + r.d + '</span></a></li>').join('');
}
function applyYears() {
  const key = YA() + '|' + YB() + '|' + siteTitle();
  if (key === yearsKey) return;
  yearsKey = key;
  ROUTES.find(r => r.id === 'timeline').t = YA() + ' 时间长廊';
  ROUTES.find(r => r.id === 'life-design').t = YB() + ' 生活设计';
  const q7 = '如果 ' + YB() + ' 年不需要向任何人交代成绩，我最想怎样度过这一年？';
  P.journalCore.forEach(q => { if (q.id === 'q7') q.q = q7; });
  ALLQ.forEach(q => { if (q.id === 'q7') q.q = q7; });
  if ($('#menuList')) buildMenu();
  const mk = $('.mark span'); if (mk) mk.textContent = siteTitle();
}
const _coreRender = render;
render = function (navigated) { applyYears(); _coreRender(navigated); };

/* ---------- setup ---------- */
function setupSheet() {
  const pr = state.profile;
  return sheetHead('Welcome · 开场设置', '这一份复盘属于你') +
    '<div style="display:grid;gap:18px">' +
    '<p class="small muted">这些信息只用来显示标题，只保存在这个浏览器里，之后随时可以改。</p>' +
    '<div class="field"><label for="su-name">怎么称呼你</label>' + inp('profile.name', 'su-name', '例如：小林', 'autocomplete="off" maxlength="20" data-live="setup" data-autofocus') + '</div>' +
    '<div class="grid2"><div class="field"><label for="su-ya">回看哪一年</label>' + inp('profile.yearA', 'su-ya', String(defaultYearA()), 'data-type="num" inputmode="numeric" maxlength="4" data-live="setup"') + '</div>' +
      '<div class="field"><label for="su-yb">展望哪一年</label>' + inp('profile.yearB', 'su-yb', String(YA() + 1), 'data-type="num" inputmode="numeric" maxlength="4" data-live="setup"') + '</div></div>' +
    '<details class="fold" style="border-top:1px solid var(--line)"' + (pr.headline || pr.masthead ? ' open' : '') + '><summary><span class="n">+</span><h3>自定义标题（可选）</h3></summary><div class="fold-body" style="display:grid;gap:14px">' +
      '<div class="field"><label for="su-hl">首页大标题</label>' + inp('profile.headline', 'su-hl', defaultHeadline(), 'maxlength="24" data-live="setup"') + '</div>' +
      '<div class="field"><label for="su-mh">英文刊头</label>' + inp('profile.masthead', 'su-mh', DEFAULT_MAST, 'maxlength="40" data-live="setup"') + '<span class="hint">用逗号分开，后半句会显示成斜体。</span></div>' +
    '</div></details>' +
    '<div class="note-box setup-preview" aria-live="polite"><span class="eyebrow" id="su-pv-y">' + YA() + ' → ' + YB() + '</span><b id="su-pv-t">' + esc(heroTitle()) + '</b><span id="su-pv-m">' + mastheadHTML() + '</span></div>' +
    '<div class="btn-row"><button class="btn primary" data-act="setup-done">完成</button><button class="btn ghost" data-act="data">我有备份或导入包</button></div>' +
    '</div>';
}
LIVE.setup = () => {
  const y = $('#su-pv-y'), t = $('#su-pv-t'), m = $('#su-pv-m');
  if (y) y.textContent = YA() + ' → ' + YB();
  if (t) t.textContent = heroTitle();
  if (m) m.innerHTML = mastheadHTML();
  const hl = $('#su-hl'); if (hl) hl.placeholder = defaultHeadline();
  const yb = $('#su-yb'); if (yb) yb.placeholder = String(YA() + 1);
};
function markSetup() { if (!state.profile.setupAt) { state.profile.setupAt = nowISO(); touch(); } }
ACT['setup'] = () => openSheet(setupSheet, markSetup);
ACT['setup-done'] = () => closeSheet();
ACT['starter-dismiss'] = () => { prefs.starterDismissed = true; savePrefs(); rerender(); };

function friendsStart() {
  if (!state.profile.setupAt) {
    return '<div class="note-box first-run" style="margin-top:22px;max-width:640px"><strong>先认识一下。</strong>告诉我怎么称呼你、想回看哪一年，这里的标题就会变成你的。你写下的所有内容只保存在你自己的浏览器里，这个网址不包含任何人的个人内容。' +
      '<div class="btn-row" style="margin-top:10px"><button class="btn sm primary" data-act="setup">开始</button><button class="btn sm ghost" data-act="data">我有备份或导入包</button></div></div>';
  }
  if (!prefs.starterDismissed && !visibleNodes().length && !state.starter.prompts.length && !hasDocContent()) {
    return '<div class="note-box first-run" style="margin-top:22px;max-width:640px"><strong>不知道从哪开始？</strong>挑几个你在意的生活维度，再挑几个回想提示。选了才会出现，随时可以换。' +
      '<div class="btn-row" style="margin-top:10px"><button class="btn sm primary" data-act="lib-dims">挑价值维度</button><button class="btn sm" data-act="lib-prompts">挑回想提示</button><button class="btn sm ghost" data-act="starter-dismiss">先随便看看</button></div></div>';
  }
  return '';
}

/* ---------- dimension library ---------- */
function newNode(o) { return {id: uid('node'), name: o.name, en: o.en || '', hint: o.hint || '', libId: o.libId || null, need: '', evidence: '', protect: '', reflection: '', focus: 'undecided', items: [], links: [], questions: []}; }
const libNode = id => state.selfMap.custom.find(n => n.libId === id);
function nodeHasContent(n) { return ['need', 'evidence', 'protect', 'reflection'].some(k => !blank(n[k])) || (n.items || []).length > 0 || (n.questions || []).length > 0 || (n.links || []).length > 0; }
function addLibDim(id) {
  const d = DIM_LIB.find(x => x.id === id); if (!d) return;
  const ex = libNode(id);
  if (ex) { ex.hidden = false; ex.mergedInto = null; return; }
  state.selfMap.custom.push(newNode({name: d.name, en: d.en, hint: d.hint, libId: d.id}));
}
function libDimsSheet() {
  const n = DIM_LIB.filter(d => { const x = libNode(d.id); return x && !x.hidden; }).length;
  return sheetHead('Library · 维度库', '挑几个你在意的方面') +
    '<p class="small muted" style="margin-bottom:14px">选了才会出现在你的价值地图里。没有标准答案，三到六个通常就够；名称和内容之后都能改。已选 ' + n + ' 个。</p>' +
    '<div class="lib-grid">' + DIM_LIB.map(d => { const x = libNode(d.id), on = !!(x && !x.hidden);
      return '<button type="button" class="lib-card" data-act="lib-dim" data-id="' + d.id + '" aria-pressed="' + on + '" id="ld-' + d.id + '"><span class="eyebrow">' + esc(d.en) + '</span><b>' + esc(d.name) + '</b><span class="small muted">' + esc(d.hint) + '</span></button>'; }).join('') + '</div>' +
    '<div class="btn-row" style="margin-top:16px"><button class="btn sm primary" data-act="close-sheet">完成</button><button class="btn sm ghost" data-act="lib-own">自己新增一个</button></div>';
}
ACT['lib-dims'] = () => openSheet(libDimsSheet);
ACT['lib-own'] = () => { closeSheet(true); go('self-map'); setTimeout(() => ACT['map-add'](), 80); };
ACT['lib-dim'] = async el => {
  const id = el.dataset.id, x = libNode(id);
  if (x && !x.hidden) {
    if (nodeHasContent(x) && !(await confirmBox('「' + esc(x.name) + '」里已经写了内容。移除这个维度会一起删除这些内容，确定吗？', {danger: true, ok: '移除'}))) return;
    state.selfMap.custom = state.selfMap.custom.filter(n => n !== x);
    if (ui.mapNode === x.id) ui.mapNode = null;
  } else addLibDim(id);
  touch(); refreshSheet();
};

/* ---------- reflection prompts (shown in every period of the timeline) ---------- */
const promptText = id => { const a = PROMPT_LIB.find(p => p.id === id) || state.starter.customPrompts.find(p => p.id === id); return a ? a.text : ''; };
const pickedPrompts = () => state.starter.prompts.map(id => ({id, text: promptText(id)})).filter(p => p.text);
function promptAnswers(chId) {
  const cs = (state.timeline.chapters[chId] || {}).prompts || {};
  return Object.keys(cs).filter(id => typeof cs[id] === 'string' && cs[id].trim()).map(id => [promptText(id) || '回想提示', cs[id].trim()]);
}
function promptBlock(ch) {
  const ps = pickedPrompts();
  if (!ps.length) return '<div class="prompt-stack"><button class="btn xs ghost" data-act="lib-prompts">＋ 挑几个回想提示，帮自己想起这段时间</button></div>';
  return '<div class="prompt-stack">' + ps.map(p => '<div class="lookback"><span class="eyebrow">回想提示</span><p class="q">' + esc(p.text) + '</p>' +
    ta('timeline.chapters.' + ch.id + '.prompts.' + p.id, 'tlp-' + ch.id + '-' + p.id, '可以先空着。') + '</div>').join('') +
    '<div><button class="btn xs ghost" data-act="lib-prompts">调整回想提示</button></div></div>';
}
function libPromptsSheet() {
  const on = id => state.starter.prompts.includes(id);
  const chip = p => '<button type="button" class="chip" data-act="lib-prompt" data-id="' + p.id + '" aria-pressed="' + on(p.id) + '" id="lp-' + p.id + '">' + esc(p.text) + '</button>';
  const own = state.starter.customPrompts;
  return sheetHead('Library · 回想提示', '帮自己想起这一年') +
    '<p class="small muted" style="margin-bottom:14px">选中的提示会出现在时间长廊的每一段时间里，每段各写各的。挑两三个就好，已选 ' + pickedPrompts().length + ' 个。</p>' +
    '<div class="chips lib-chips">' + PROMPT_LIB.map(chip).join('') + '</div>' +
    (own.length ? '<div class="field" style="margin-top:18px"><span class="lbl">我自己的提示</span><div class="chips lib-chips">' + own.map(p => chip(p) + '<button class="icon-btn" data-act="lib-prompt-del" data-id="' + p.id + '" aria-label="删除这个提示">✕</button>').join('') + '</div></div>' : '') +
    '<div class="field" style="margin-top:18px"><label for="lp-new">加一个自己的提示</label><input class="input" id="lp-new" maxlength="80" placeholder="例如：这段时间最常听的一首歌是什么？"><div><button class="btn sm" data-act="lib-prompt-add">添加</button></div></div>' +
    '<div class="btn-row" style="margin-top:16px"><button class="btn sm primary" data-act="close-sheet">完成</button></div>';
}
ACT['lib-prompts'] = () => openSheet(libPromptsSheet);
ACT['lib-prompt'] = el => { toggleIn('starter.prompts', el.dataset.id); refreshSheet(); };
ACT['lib-prompt-add'] = () => {
  const i = $('#lp-new'), v = i && i.value.trim(); if (!v) return;
  let c = state.starter.customPrompts.find(p => p.text === v);
  if (!c) { c = {id: uid('cp'), text: v}; state.starter.customPrompts.push(c); }
  if (!state.starter.prompts.includes(c.id)) state.starter.prompts.push(c.id);
  touch(); refreshSheet(); setTimeout(() => { const f = $('#lp-new'); f && f.focus(); }, 30);
};
ACT['lib-prompt-del'] = async el => {
  const id = el.dataset.id;
  const used = P.chapters.some(c => { const a = ((state.timeline.chapters[c.id] || {}).prompts || {})[id]; return a && a.trim(); });
  if (used && !(await confirmBox('这个提示下已经写了回答。删除提示会一起删除这些回答，确定吗？', {danger: true, ok: '删除'}))) return;
  state.starter.customPrompts = state.starter.customPrompts.filter(p => p.id !== id);
  state.starter.prompts = state.starter.prompts.filter(x => x !== id);
  P.chapters.forEach(c => { const pr = (state.timeline.chapters[c.id] || {}).prompts; if (pr) delete pr[id]; });
  touch(); refreshSheet();
};

/* ---------- journal questions that came with a pack ---------- */
function syncExtraQs() {
  for (let i = ALLQ.length - 1; i >= 0; i--) if (ALLQ[i].group === 'pack') ALLQ.splice(i, 1);
  (state.journal.extraQs || []).forEach(x => { if (isObj(x) && typeof x.id === 'string' && typeof x.q === 'string') ALLQ.push({id: x.id, k: x.from ? '来自 ' + x.from : '朋友的问题', q: x.q, group: 'pack'}); });
}

/* ---------- friend packs: format, validation, import ---------- */
/* {app:'mlmd-studio', kind:'friend-pack', version:1, from, to, note, reviewYear, nextYear,
    dimensions:[library id | name | {name,en,hint}], prompts:[library id | text], questions:[text]} */
function validatePack(o) {
  if (!isObj(o) || o.app !== APP_ID || o.kind !== 'friend-pack') return {pack: true, error: '这不是导入包。'};
  if (typeof o.version !== 'number' || o.version > PACK_VERSION) return {pack: true, error: '这个导入包的版本比网站新，暂时无法导入。'};
  const str = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, n) : '';
  const list = v => Array.isArray(v) ? v.slice(0, 30) : [];
  const yr = v => yearOK(Number(v)) ? Number(v) : null;
  const dims = list(o.dimensions).map(d => {
    if (typeof d === 'string') { if (DIM_LIB.some(x => x.id === d)) return {lib: d}; const nm = str(d, 20); return nm ? {name: nm} : null; }
    if (isObj(d) && str(d.name, 20)) return {name: str(d.name, 20), en: str(d.en, 30), hint: str(d.hint, 80)};
    return null;
  }).filter(Boolean);
  const prompts = list(o.prompts).map(p => typeof p !== 'string' ? null : PROMPT_LIB.some(x => x.id === p) ? {lib: p} : (str(p, 80) ? {text: str(p, 80)} : null)).filter(Boolean);
  const questions = list(o.questions).map(q => str(q, 120)).filter(Boolean);
  const data = {from: str(o.from, 20), to: str(o.to, 20), note: str(o.note, 2000), yearA: yr(o.reviewYear), yearB: yr(o.nextYear), dims, prompts, questions};
  if (!data.note && !dims.length && !prompts.length && !questions.length) return {pack: true, error: '这个导入包是空的。'};
  return {pack: true, ok: true, data};
}
function packPreviewHTML(ip) {
  if (!ip) return '';
  if (ip.error) return '<p class="hint" style="color:var(--rose-deep)">' + esc(ip.error) + '</p>';
  const d = ip.data;
  const dn = d.dims.map(x => x.lib ? DIM_LIB.find(l => l.id === x.lib).name : x.name);
  const parts = [];
  if (dn.length) parts.push(dn.length + ' 个价值维度（' + dn.join('、') + '）');
  if (d.prompts.length) parts.push(d.prompts.length + ' 个回想提示');
  if (d.questions.length) parts.push(d.questions.length + ' 个手记问题');
  return '<div class="note-box pack-preview"><span class="eyebrow">Friend pack' + (d.from ? ' · 来自 ' + esc(d.from) : '') + '</span>' +
    (d.to ? '<p style="margin:6px 0 0">给 ' + esc(d.to) + '</p>' : '') +
    (d.note ? '<p class="letter-text">' + esc(d.note) + '</p>' : '') +
    (parts.length ? '<p class="small">会加入：' + parts.join('，') + '。</p>' : '') +
    '<p class="small muted">只会添加，不会覆盖或删除你已经写下的任何内容。加入后每一项都可以修改或移除。</p>' +
    '<div class="btn-row" style="margin-top:8px"><button class="btn sm primary" data-act="pack-apply">加入这份导入包</button></div></div>';
}
function applyPack(d) {
  const pr = state.profile;
  if (!String(pr.name || '').trim() && d.to) pr.name = d.to;
  if (!pr.setupAt) { if (d.yearA) pr.yearA = d.yearA; if (d.yearB) pr.yearB = d.yearB; }
  if (d.note) { state.packs = (state.packs || []).filter(k => k.note !== d.note); state.packs.push({id: uid('pk'), from: d.from, to: d.to, note: d.note, receivedAt: nowISO()}); }
  d.dims.forEach(x => {
    if (x.lib) addLibDim(x.lib);
    else if (!state.selfMap.custom.some(n => n.name === x.name)) state.selfMap.custom.push(newNode({name: x.name, en: x.en, hint: x.hint}));
  });
  d.prompts.forEach(x => {
    let id = x.lib;
    if (!id) { let c = state.starter.customPrompts.find(p => p.text === x.text); if (!c) { c = {id: uid('cp'), text: x.text}; state.starter.customPrompts.push(c); } id = c.id; }
    if (!state.starter.prompts.includes(id)) state.starter.prompts.push(id);
  });
  d.questions.forEach(q => { if (!state.journal.extraQs.some(e => e.q === q)) state.journal.extraQs.push({id: uid('pq'), q, from: d.from}); });
  touch(); persist(); syncExtraQs();
}
ACT['pack-apply'] = () => {
  const ip = ui.importPreview; if (!ip || !ip.ok || !ip.pack) return;
  applyPack(ip.data); ui.importPreview = null;
  const needSetup = !state.profile.setupAt;
  closeSheet(); toast('已加入导入包');
  if (needSetup) setTimeout(() => ACT['setup'](), 350);
};
function packSheet() {
  return sheetHead('Friend pack · 导入包', '有人为你准备了一份复盘') +
    '<p class="small muted" style="margin-bottom:12px">导入包只会存进这个浏览器，网站本身不保存任何内容。</p>' + packPreviewHTML(ui.importPreview);
}
function b64urlEncode(str) { const b = new TextEncoder().encode(str); let s = ''; for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function b64urlDecode(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; const bin = atob(s); const b = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i); return new TextDecoder('utf-8', {fatal: true}).decode(b); }
function checkPackHash() {
  const m = (location.hash || '').match(/^#pack=([A-Za-z0-9_-]*)$/);
  if (!m) return false;
  let res;
  try { const o = JSON.parse(b64urlDecode(m[1])); res = validatePack(o); } catch (e) { res = {pack: true, error: '这个导入链接不完整，可能在复制时被截断了。可以请对方改发 .json 文件。'}; }
  try { history.replaceState(null, '', location.pathname + location.search + '#home'); } catch (e) { location.hash = 'home'; }
  ui.importPreview = res;
  openSheet(packSheet);
  return true;
}
addEventListener('hashchange', checkPackHash);

/* ---------- pack maker (draft kept under its own key, never inside the personal backup) ---------- */
function makerBlank() { return {from: '', to: '', note: '', yearA: '', yearB: '', dims: [], prompts: [], customDims: '', customPrompts: '', questions: '', siteUrl: ''}; }
let maker = (() => { try { const m = JSON.parse(lsGet(MAKER_KEY) || 'null'); if (isObj(m)) return {...makerBlank(), ...m}; } catch (e) {} return makerBlank(); })();
function saveMaker() { lsSet(MAKER_KEY, JSON.stringify(maker)); }
function resetMaker() { maker = makerBlank(); try { localStorage.removeItem(MAKER_KEY); } catch (e) {} }
const lines = t => String(t || '').split(/\n+/).map(x => x.trim()).filter(Boolean);
function guessSiteUrl() {
  try { if (/^https?:$/.test(location.protocol) && !/claude|anthropic|usercontent|localhost|127\.0\.0\.1/i.test(location.host)) return location.origin + location.pathname; } catch (e) {}
  return '';
}
function makerPack() {
  const o = {app: APP_ID, kind: 'friend-pack', version: PACK_VERSION};
  if (maker.from.trim()) o.from = maker.from.trim();
  if (maker.to.trim()) o.to = maker.to.trim();
  if (maker.note.trim()) o.note = maker.note.trim();
  const ya = Number(maker.yearA), yb = Number(maker.yearB);
  if (yearOK(ya)) o.reviewYear = ya;
  if (yearOK(yb)) o.nextYear = yb;
  const dims = maker.dims.filter(id => DIM_LIB.some(d => d.id === id)).concat(lines(maker.customDims));
  const prompts = maker.prompts.filter(id => PROMPT_LIB.some(p => p.id === id)).concat(lines(maker.customPrompts));
  const qs = lines(maker.questions);
  if (dims.length) o.dimensions = dims;
  if (prompts.length) o.prompts = prompts;
  if (qs.length) o.questions = qs;
  return o;
}
const makerEmpty = () => { const o = makerPack(); return !o.note && !o.dimensions && !o.prompts && !o.questions; };
function makerUrl() {
  const base = (maker.siteUrl.trim() || guessSiteUrl()).replace(/#.*$/, '');
  return /^https?:\/\/[^\s]+$/i.test(base) ? base + '#pack=' + b64urlEncode(JSON.stringify(makerPack())) : '';
}
function makerInfo() {
  if (makerEmpty()) return '先写寄语，或挑几个维度和问题。';
  const u = makerUrl();
  if (!u) return '填上网站部署后的网址，就能生成链接；也可以直接下载 .json 文件发给朋友。';
  return '链接约 ' + u.length + ' 个字符。' + (u.length > 1800 ? '有点长，有的聊天软件可能会截断，可以改发 .json 文件。' : '');
}
function mkField(k, label, ph, opts = {}) {
  const v = esc(maker[k] || ''), id = 'mk-' + k;
  return '<div class="field"><label for="' + id + '">' + label + '</label>' + (opts.area ?
    '<textarea class="input auto' + (opts.tall ? ' tall' : '') + '" id="' + id + '" data-mk="' + k + '" placeholder="' + esc(ph) + '" maxlength="' + (opts.max || 2000) + '">' + v + '</textarea>' :
    '<input class="input" id="' + id + '" data-mk="' + k + '" placeholder="' + esc(ph) + '" value="' + v + '" maxlength="' + (opts.max || 80) + '"' + (opts.extra || '') + '>') + (opts.hint ? '<span class="hint">' + opts.hint + '</span>' : '') + '</div>';
}
function makerSheet() {
  const chip = (k, id, text) => '<button type="button" class="chip" data-act="mk-toggle" data-k="' + k + '" data-v="' + id + '" aria-pressed="' + maker[k].includes(id) + '" id="mkc-' + k + '-' + id + '">' + esc(text) + '</button>';
  const off = makerEmpty() ? ' disabled' : '';
  return sheetHead('Friend pack maker · 导入包制作', '给一位朋友准备复盘') +
    '<div style="display:grid;gap:20px">' +
    '<div class="note-box">导入包只带你在这一页写的东西，不会带上你自己的任何复盘内容。朋友打开后，内容只存进他们自己的浏览器。这份草稿只保存在你这台设备上。</div>' +
    '<div class="grid2">' + mkField('from', '你的名字', '会显示为「来自 …」', {max: 20}) + mkField('to', '朋友的称呼', '会预填为朋友的称呼', {max: 20}) + '</div>' +
    mkField('note', '寄语', '想对这位朋友说的话', {area: true, tall: true, max: 2000}) +
    '<div class="grid2">' + mkField('yearA', '回看哪一年（可选）', '留空则由朋友自己填', {max: 4, extra: ' inputmode="numeric"'}) + mkField('yearB', '展望哪一年（可选）', '留空则自动是下一年', {max: 4, extra: ' inputmode="numeric"'}) + '</div>' +
    '<div class="field"><span class="lbl">预先选好的价值维度</span><div class="chips">' + DIM_LIB.map(d => chip('dims', d.id, d.name)).join('') + '</div></div>' +
    mkField('customDims', '自己写的维度（一行一个）', '例如：做饭', {area: true, max: 600}) +
    '<div class="field"><span class="lbl">预先选好的回想提示</span><div class="chips">' + PROMPT_LIB.map(p => chip('prompts', p.id, p.text)).join('') + '</div></div>' +
    mkField('customPrompts', '自己写的回想提示（一行一个）', '例如：这段时间我们一起做过的一件事', {area: true, max: 1200}) +
    mkField('questions', '想请朋友回答的手记问题（一行一个）', '例如：明年你最想被谁更了解？', {area: true, max: 1500}) +
    mkField('siteUrl', '网站网址', guessSiteUrl() || 'https://你的网站.netlify.app/', {max: 300, hint: '部署后的网址。链接里会带着寄语原文，拿到链接的人都能看到，请只发给这位朋友。'}) +
    '<p class="small muted" id="mk-info" aria-live="polite">' + esc(makerInfo()) + '</p>' +
    '<div class="btn-row"><button class="btn sm primary" data-act="mk-link"' + off + '>复制链接</button><button class="btn sm" data-act="mk-dl"' + off + '>下载 .json</button><button class="btn sm ghost" data-act="mk-copy"' + off + '>复制 JSON</button><button class="btn sm ghost" data-act="mk-reset">清空草稿</button></div>' +
    '<details class="fold" style="border-top:1px solid var(--line)"><summary><span class="n">i.</span><h3>导入包格式说明</h3></summary><div class="fold-body"><p class="small">导入包是一个 JSON 文件，也可以手写。朋友在「数据 → 导入备份或朋友导入包」里选择文件，或者直接打开链接。导入只会添加内容，不会覆盖。</p>' +
      '<pre class="code">' + esc(JSON.stringify({app: APP_ID, kind: 'friend-pack', version: PACK_VERSION, from: '你的名字', to: '朋友的称呼', note: '寄语', reviewYear: defaultYearA(), nextYear: defaultYearA() + 1, dimensions: ['health', 'friends', '自己写的维度'], prompts: ['photos', '自己写的提示'], questions: ['想请朋友回答的问题']}, null, 2)) + '</pre>' +
      '<p class="small muted">dimensions 和 prompts 里可以写维度库或提示库的编号，也可以直接写文字。编号：' + DIM_LIB.map(d => d.id + ' ' + d.name).join('、') + '；' + PROMPT_LIB.map(p => p.id).join('、') + '。</p></div></details>' +
    '</div>';
}
let mkTimer = null;
document.addEventListener('input', e => {
  const k = e.target.dataset && e.target.dataset.mk; if (!k) return;
  maker[k] = e.target.value; saveMaker();
  clearTimeout(mkTimer);
  mkTimer = setTimeout(() => {
    const info = $('#mk-info'); if (info) info.textContent = makerInfo();
    const off = makerEmpty(); $$('[data-act="mk-link"],[data-act="mk-dl"],[data-act="mk-copy"]').forEach(b => { b.disabled = off; });
  }, 160);
});
ACT['maker'] = () => openSheet(makerSheet);
ACT['mk-toggle'] = el => { const k = el.dataset.k, v = el.dataset.v; maker[k] = maker[k].includes(v) ? maker[k].filter(x => x !== v) : maker[k].concat([v]); saveMaker(); refreshSheet(); };
ACT['mk-link'] = () => { const u = makerUrl(); if (!u) { toast('先填写网站部署后的网址'); const f = $('#mk-siteUrl'); f && f.focus(); return; } copyText(u, '链接已复制'); };
ACT['mk-copy'] = () => copyText(JSON.stringify(makerPack(), null, 2), '导入包 JSON 已复制');
ACT['mk-dl'] = () => { const nm = (maker.to.trim() || 'friend').replace(/[\\/:*?"<>|\s]+/g, '-').slice(0, 20); download('friend-pack-' + nm + '.json', JSON.stringify(makerPack(), null, 2), 'application/json'); };
ACT['mk-reset'] = async () => { if (await confirmBox('清空这份导入包草稿？', {ok: '清空'})) { resetMaker(); refreshSheet(); } };
function makerLink() { return '<p class="small" style="margin-top:10px"><button type="button" class="btn xs ghost" data-act="maker">给朋友准备一份导入包 →</button></p>'; }

/* ---------- notes from packs on the home page ---------- */
function packLetter() {
  const ks = (state.packs || []).filter(k => k && k.note);
  if (!ks.length) return '';
  return '<section class="wrap section"><div class="letters">' + ks.map(k =>
    '<article class="panel pad letter"><span class="eyebrow">A note for you' + (k.from ? ' · 来自 ' + esc(k.from) : '') + '</span><p class="letter-text">' + esc(k.note) + '</p>' +
    '<div class="btn-row"><button class="btn xs ghost" data-act="letter-del" data-id="' + esc(k.id) + '">收起这段寄语</button></div></article>').join('') + '</div></section>';
}
ACT['letter-del'] = async el => { if (await confirmBox('从这个浏览器里删除这段寄语？', {ok: '删除'})) { state.packs = (state.packs || []).filter(k => k.id !== el.dataset.id); touch(); rerender(); } };

/* ================= BOOT ================= */
syncExtraQs();
applyYears();
boot();
applyYears();
checkPackHash();
