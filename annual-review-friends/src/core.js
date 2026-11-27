'use strict';
/* ============ constants ============ */
const P = PRESET;
const KEY = 'mlmd-studio-v1';
const PREF_KEY = 'mlmd-studio-prefs';
const APP_ID = 'mlmd-studio';
const DATA_VERSION = 1;
const ROUTES = [
  {id:'home',n:'00',t:'序章',e:'Prologue',d:'从改造自己，到理解自己'},
  {id:'timeline',n:'01',t:'2026 时间长廊',e:'Timeline',d:'回看事件、原话、理解与变化'},
  {id:'self-map',n:'02',t:'真实自我',e:'Self Map',d:'价值地图、证据与需求'},
  {id:'autopsy',n:'03',t:'过去的愿望',e:'Goal Autopsy',d:'愿望档案与原因假设'},
  {id:'life-design',n:'04',t:'2027 生活设计',e:'Life Design',d:'理想普通日、年度主线与取舍'},
  {id:'goal-lab',n:'05',t:'真实目标实验室',e:'Goal Lab',d:'目标检验与短周期实验'},
  {id:'journal',n:'06',t:'自我探索手记',e:'Journal',d:'自由记录、回看与年度复盘'},
  {id:'manifesto',n:'07',t:'我的定义',e:'Manifesto',d:'宣言、年度总结与脱敏分享'}
];

/* ============ utils ============ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = (p = 'x') => p + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = n => String(n).padStart(2, '0');
const nowISO = () => new Date().toISOString();
const today = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const fmtDT = iso => { if (!iso) return ''; const d = new Date(iso); if (isNaN(d)) return ''; return d.getFullYear() + '.' + pad(d.getMonth() + 1) + '.' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const fmtD = s => s ? String(s).replace(/-/g, '.') : '';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
const reducedMotion = () => (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || prefs.calm;
const blank = v => v == null || (typeof v === 'string' && v.trim() === '') || (Array.isArray(v) && v.length === 0);

/* ============ state ============ */
function freshState() {
  return {
    app: APP_ID, version: DATA_VERSION, createdAt: nowISO(), updatedAt: null,
    progress: {route: null, at: null},
    timeline: {overrides: {}, chapters: {}, custom: []},
    selfMap: {overrides: {}, custom: [], essays: {}},
    wishes: [],
    life: {loopNotes: {}, directions: {}, customDirections: [], notToDo: [],
      days: {workday: {ideal: [], real: []}, weekend: {ideal: [], real: []}},
      budget: {ideal: {}, real: {}}, answers: {}},
    goals: [],
    journal: {entries: [], skipped: {}, drafts: {}, extraQs: []},
    manifesto: {title: P.copy.manifestoTitle, lines: P.manifesto.map((t, i) => ({id: 'm' + (i + 1), text: t})),
      closing: '', summary: '', versions: [], confirmedAt: null},
    share: {selected: {}},
    profile: {name: '', yearA: null, yearB: null, headline: '', masthead: '', setupAt: null},
    starter: {prompts: [], customPrompts: []},
    packs: []
  };
}
function deepFill(base, data) {
  if (!isObj(data)) return base;
  const out = Array.isArray(base) ? [] : {...base};
  for (const k of Object.keys(data)) {
    if (isObj(base[k]) && isObj(data[k])) out[k] = deepFill(base[k], data[k]);
    else out[k] = data[k];
  }
  return out;
}
let storageOK = true, storageMsg = '';
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { storageOK = false; storageMsg = '浏览器不允许本地存储'; return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { storageOK = false; storageMsg = (e && e.name === 'QuotaExceededError') ? '浏览器存储空间已满' : '浏览器不允许本地存储'; return false; } }
function loadState() {
  const raw = lsGet(KEY);
  if (!raw) return freshState();
  try { const d = JSON.parse(raw); if (!isObj(d)) return freshState(); return deepFill(freshState(), d); }
  catch (e) { storageMsg = '本地数据无法读取，已从空白开始，原数据仍保留在浏览器中'; return freshState(); }
}
let prefs = {theme: 'system', calm: false};
try { const p = JSON.parse(lsGet(PREF_KEY) || 'null'); if (isObj(p)) prefs = {...prefs, ...p}; } catch (e) {}
function savePrefs() { lsSet(PREF_KEY, JSON.stringify(prefs)); }

/* ============ content (presets) ============ */
const DEFAULT_CONTENT = JSON.parse(JSON.stringify(BUILD_CONTENT));
const CONTENT_KEYS = Object.keys(DEFAULT_CONTENT);
const C = k => (P.copy && P.copy[k] != null ? P.copy[k] : DEFAULT_CONTENT.copy[k]);
function cleanContent(c) {
  if (!isObj(c)) return null;
  const out = {};
  for (const k of CONTENT_KEYS) {
    const d = DEFAULT_CONTENT[k], v = c[k];
    if (v === undefined) continue;
    if (Array.isArray(d) ? Array.isArray(v) : typeof d === 'string' ? typeof v === 'string' : isObj(v)) out[k] = v;
  }
  ['nodes', 'essays', 'hypotheses', 'directions', 'goalExamples'].forEach(k => { if (out[k]) out[k] = out[k].filter(x => isObj(x) && (k === 'goalExamples' || typeof x.id === 'string')); });
  if (out.chapters) out.chapters = out.chapters.filter(x => isObj(x) && typeof x.id === 'string').map(ch => ({...ch, entries: Array.isArray(ch.entries) ? ch.entries.filter(e => isObj(e) && typeof e.id === 'string') : []}));
  if (out.manifesto) out.manifesto = out.manifesto.filter(t => typeof t === 'string');
  if (out.copy) { const cp = {...DEFAULT_CONTENT.copy}; Object.keys(cp).forEach(k => { const v = out.copy[k]; if (typeof v === 'string' || (Array.isArray(v) && v.every(x => typeof x === 'string'))) cp[k] = v; }); out.copy = cp; }
  return out;
}
function applyContent(c) { const cc = cleanContent(c) || {}; CONTENT_KEYS.forEach(k => { P[k] = JSON.parse(JSON.stringify(k in cc ? cc[k] : DEFAULT_CONTENT[k])); }); }
const hasDocContent = () => P.chapters.some(c => (c.entries || []).length) || P.nodes.length > 0;

let state = loadState();
applyContent(state.content);
let lastSaved = state.updatedAt;
let saveTimer = null;
function touch() {
  state.updatedAt = nowISO();
  setSaveDot('pending');
  clearTimeout(saveTimer);
  saveTimer = setTimeout(persist, 350);
}
function persist() {
  const ok = lsSet(KEY, JSON.stringify(state));
  if (ok) { lastSaved = state.updatedAt; setSaveDot('ok'); }
  else { setSaveDot('err'); showBanner(); }
}
window.addEventListener('pagehide', () => { if (saveTimer) { clearTimeout(saveTimer); persist(); } });
function hasUserData() { return !!state.updatedAt; }
function setSaveDot(s) {
  const el = $('#saveDot'); if (!el) return;
  el.className = 'save-dot' + (s === 'pending' ? ' pending' : s === 'err' ? ' err' : '');
  const t = el.querySelector('em');
  if (t) t.textContent = s === 'err' ? '未能保存' : s === 'pending' ? '保存中' : (lastSaved ? '已保存 ' + fmtDT(lastSaved).slice(11) : '本地保存');
}
function showBanner() {
  const b = $('#banner'); if (!b) return;
  if (!storageOK || storageMsg) {
    b.hidden = false;
    b.textContent = (storageMsg || '本地存储不可用') + '。本次修改只保留到关闭页面为止，请及时在「数据」里复制 JSON 备份。';
  }
}

/* ============ path binding ============ */
function step(o, seg, create) {
  if (o == null) return null;
  const m = seg.match(/^(.+?)#(.+)$/);
  if (m) { const arr = o[m[1]]; return Array.isArray(arr) ? (arr.find(x => x && x.id === m[2]) || null) : null; }
  if (o[seg] == null && create) o[seg] = {};
  return o[seg];
}
function walk(path, create) {
  const segs = path.split('.');
  let o = state;
  for (let i = 0; i < segs.length - 1; i++) { o = step(o, segs[i], create); if (o == null) return null; }
  return {o, k: segs[segs.length - 1]};
}
function getP(path, dflt) { const w = walk(path, false); if (!w) return dflt; const v = w.o[w.k]; return v === undefined ? dflt : v; }
function setP(path, val) { const w = walk(path, true); if (!w) return; w.o[w.k] = val; touch(); }
function readVal(el) {
  if (el.type === 'checkbox') return el.dataset.on ? (el.checked ? el.dataset.on : el.dataset.off) : el.checked;
  if (el.dataset.type === 'num') { if (el.value === '') return null; const n = Number(el.value); return isFinite(n) ? n : null; }
  return el.value;
}

/* ============ UI state (not persisted) ============ */
const ui = {
  route: 'home', tlChapter: 'c1', tlTab: 'all', tlTags: [], tlShowHidden: false, tlMine: false, tlEditing: null,
  mapNode: null, mapTab: 'evidence', showHiddenNodes: false,
  wishYear: 'all', wishStatus: 'all', loopStep: 's1', dayKind: 'workday', dayVer: 'ideal',
  goalId: null, jTab: 'questions', jTag: 'all', jPriv: 'all', jSearch: '', summaryScope: 'private', exportScope: 'private',
  importPreview: null
};

/* ============ routing ============ */
function routeFromHash() { const h = (location.hash || '').replace(/^#/, ''); return ROUTES.some(r => r.id === h) ? h : 'home'; }
function go(id) { if (location.hash.replace('#', '') === id) { render(true); } else location.hash = id; }
window.addEventListener('hashchange', () => { closeMenu(); render(true); });

/* ============ render loop ============ */
let afterFns = [];
function after(fn) { afterFns.push(fn); }
function render(navigated) {
  const r = routeFromHash();
  const changed = r !== ui.route;
  ui.route = r;
  const focusId = !navigated && document.activeElement && document.activeElement.id;
  const selStart = focusId && document.activeElement.selectionStart;
  const scrollY = window.scrollY;
  afterFns = [];
  stopCorridor();
  const view = $('#view');
  view.innerHTML = '<div class="view' + (navigated && changed ? '' : '" style="animation:none') + '">' + VIEWS[r]() + chapterFoot(r) + '</div>';
  $('#here').textContent = ROUTES.find(x => x.id === r).n + ' · ' + ROUTES.find(x => x.id === r).e;
  $$('.menu li a').forEach(a => a.setAttribute('aria-current', a.dataset.route === r ? 'page' : 'false'));
  document.title = r === 'home' ? siteTitle() : ROUTES.find(x => x.id === r).t + ' · ' + siteTitle();
  if (navigated && changed) { window.scrollTo(0, 0); if (r !== 'home') { state.progress = {route: r, at: nowISO()}; persistQuiet(); } }
  else window.scrollTo(0, scrollY);
  afterFns.forEach(f => { try { f(); } catch (e) { console.error(e); } });
  autosizeAll(view);
  if (focusId) { const el = document.getElementById(focusId); if (el) { el.focus({preventScroll: true}); try { if (selStart != null && el.setSelectionRange) el.setSelectionRange(selStart, selStart); } catch (e) {} } }
}
function persistQuiet() { if (state.updatedAt) lsSet(KEY, JSON.stringify(state)); }
function rerender() { render(false); }
function chapterFoot(r) {
  const i = ROUTES.findIndex(x => x.id === r);
  const prev = ROUTES[i - 1], next = ROUTES[i + 1];
  if (r === 'home') return '';
  return '<nav class="wrap" aria-label="章节翻页"><div class="chap-foot">' +
    (prev ? '<a href="#' + prev.id + '"><span class="e">← ' + prev.e + '</span><span class="t">' + prev.t + '</span></a>' : '') +
    (next ? '<a class="next" href="#' + next.id + '"><span class="e">' + next.e + ' →</span><span class="t">' + next.t + '</span></a>' :
      '<a class="next" href="#home"><span class="e">Prologue →</span><span class="t">回到序章</span></a>') + '</div></nav>';
}
function chapHead(r, title, enTitle, lede) {
  const R = ROUTES.find(x => x.id === r);
  return '<header class="wrap chap-head"><span class="eyebrow">Chapter ' + R.n + ' · ' + R.e + '</span><h1>' + esc(title) + '</h1>' +
    (enTitle ? '<p class="en-title">' + esc(enTitle) + '</p>' : '') + (lede ? '<p class="lede">' + esc(lede) + '</p>' : '') + '</header>';
}

/* ============ events ============ */
const ACT = {};
const LIVE = {};
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act]');
  if (!t) return;
  const fn = ACT[t.dataset.act];
  if (fn) { e.preventDefault(); fn(t, e); }
});
document.addEventListener('input', e => {
  const el = e.target;
  if (el.matches('textarea')) autosize(el);
  if (!el.dataset || !el.dataset.bind) return;
  if (el.type === 'checkbox' || el.tagName === 'SELECT') return;
  setP(el.dataset.bind, readVal(el));
  if (el.dataset.stamp) setP(el.dataset.stamp, nowISO());
  if (el.dataset.live && LIVE[el.dataset.live]) LIVE[el.dataset.live](el);
});
document.addEventListener('change', e => {
  const el = e.target;
  if (!el.dataset || !el.dataset.bind) return;
  setP(el.dataset.bind, readVal(el));
  if (el.dataset.stamp) setP(el.dataset.stamp, nowISO());
  if (el.dataset.live && LIVE[el.dataset.live]) LIVE[el.dataset.live](el);
  if (el.dataset.rerender !== undefined) { if (sheetRender) refreshSheet(); rerender(); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if ($('.dialog-back')) { closeDialog(false); return; }
    if (sheetRender) { closeSheet(); return; }
    if ($('#menu').classList.contains('open')) closeMenu();
  }
});
function autosize(el) { if (!el.classList.contains('auto')) return; el.style.height = 'auto'; el.style.height = el.scrollHeight + 'px'; }
function autosizeAll(root) { $$('textarea.auto', root).forEach(autosize); }

/* toggling helpers for arrays of strings */
function toggleIn(path, v) {
  const arr = getP(path, []) || [];
  const i = arr.indexOf(v);
  const next = i >= 0 ? arr.filter(x => x !== v) : arr.concat([v]);
  setP(path, next);
}
ACT['toggle-in'] = el => { toggleIn(el.dataset.path, el.dataset.v); if (sheetRender) refreshSheet(); if (!el.closest('.sheet')) rerender(); };
ACT['set'] = el => {
  let v = el.dataset.v; if (v === '__null') v = null;
  const cur = getP(el.dataset.path, null);
  setP(el.dataset.path, (el.dataset.toggle !== undefined && cur === v) ? null : v);
  if (el.closest('.sheet')) refreshSheet(); else rerender();
};
ACT['ui'] = el => {
  let v = el.dataset.v; if (v === 'true') v = true; else if (v === 'false') v = false;
  ui[el.dataset.k] = v;
  if (el.closest('.sheet')) refreshSheet(); else rerender();
};
ACT['goto'] = el => { if (el.dataset.node) ui.mapNode = el.dataset.node; if (el.dataset.chapter) ui.tlChapter = el.dataset.chapter; go(el.dataset.route); };

/* ============ chips / seg markup ============ */
function seg(path, options, cls = '', label = '', dflt = null) {
  const cur = getP(path, null) ?? dflt;
  return '<div class="seg ' + cls + '" role="group"' + (label ? ' aria-label="' + esc(label) + '"' : '') + '>' + options.map(o =>
    '<button type="button" data-act="set" data-path="' + path + '" data-v="' + esc(o.id) + '" aria-pressed="' + (cur === o.id) + '">' + esc(o.name) + '</button>').join('') + '</div>';
}
function uiSeg(k, options, label = '') {
  return '<div class="seg" role="group"' + (label ? ' aria-label="' + esc(label) + '"' : '') + '>' + options.map(o =>
    '<button type="button" data-act="ui" data-k="' + k + '" data-v="' + esc(o.id) + '" aria-pressed="' + (String(ui[k]) === String(o.id)) + '">' + esc(o.name) + '</button>').join('') + '</div>';
}
function chipsMulti(path, options) {
  const cur = getP(path, []) || [];
  return '<div class="chips">' + options.map(o => '<button type="button" class="chip" data-act="toggle-in" data-path="' + path + '" data-v="' + esc(o) + '" aria-pressed="' + cur.includes(o) + '">' + esc(o) + '</button>').join('') + '</div>';
}
function privSwitch(path, id) {
  const v = getP(path, 'private');
  return '<label class="switch"><input type="checkbox" id="' + id + '" data-bind="' + path + '" data-on="private" data-off="shareable" data-rerender' + (v === 'private' ? ' checked' : '') + '> ' +
    (v === 'private' ? '<span class="pill private">私人 · 不进入分享</span>' : '<span class="pill share">可分享</span>') + '</label>';
}
function ta(path, id, ph = '', cls = '', extra = '', dflt = '') {
  return '<textarea class="input auto ' + cls + '" id="' + id + '" data-bind="' + path + '" placeholder="' + esc(ph) + '" ' + extra + '>' + esc(getP(path, dflt) ?? '') + '</textarea>';
}
function inp(path, id, ph = '', extra = '', cls = 'input', dflt = '') {
  return '<input class="' + cls + '" id="' + id + '" data-bind="' + path + '" placeholder="' + esc(ph) + '" value="' + esc(getP(path, dflt) ?? '') + '" ' + extra + '>';
}
function privPill(p) { return p === 'private' ? '<span class="pill private">私人</span>' : '<span class="pill share">可分享</span>'; }

/* ============ menu ============ */
function openMenu() { const m = $('#menu'); m.classList.add('open'); m.setAttribute('aria-hidden', 'false'); $('#menuBtn').setAttribute('aria-expanded', 'true'); setTimeout(() => { const a = $('.menu li a'); a && a.focus(); }, 60); }
function closeMenu() { const m = $('#menu'); if (!m.classList.contains('open')) return; m.classList.remove('open'); m.setAttribute('aria-hidden', 'true'); $('#menuBtn').setAttribute('aria-expanded', 'false'); }
ACT['menu'] = () => { $('#menu').classList.contains('open') ? closeMenu() : openMenu(); };

/* ============ sheet ============ */
let sheetRender = null, sheetOnClose = null, sheetReturn = null;
function openSheet(renderFn, onClose) {
  closeSheet(true);
  sheetRender = renderFn; sheetOnClose = onClose || null; sheetReturn = document.activeElement;
  const back = document.createElement('div');
  back.className = 'sheet-back'; back.id = 'sheetBack';
  back.innerHTML = '<div class="sheet" role="dialog" aria-modal="true" tabindex="-1"></div>';
  back.addEventListener('mousedown', e => { if (e.target === back) closeSheet(); });
  document.body.appendChild(back);
  refreshSheet();
  requestAnimationFrame(() => back.classList.add('open'));
  setTimeout(() => { const f = back.querySelector('[data-autofocus]') || back.querySelector('.sheet'); f && f.focus({preventScroll: true}); }, 80);
  document.body.style.overflow = 'hidden';
}
function refreshSheet() {
  const s = $('#sheetBack .sheet'); if (!s || !sheetRender) return;
  const focusId = document.activeElement && s.contains(document.activeElement) && document.activeElement.id;
  const st = s.scrollTop;
  s.innerHTML = sheetRender();
  s.scrollTop = st;
  autosizeAll(s);
  if (focusId) { const el = document.getElementById(focusId); el && el.focus({preventScroll: true}); }
}
function closeSheet(silent) {
  const b = $('#sheetBack'); if (!b) return;
  const cb = sheetOnClose; sheetRender = null; sheetOnClose = null;
  b.remove(); document.body.style.overflow = '';
  if (!silent) { if (cb) cb(); rerender(); if (sheetReturn && document.contains(sheetReturn)) sheetReturn.focus({preventScroll: true}); }
}
ACT['close-sheet'] = () => closeSheet();
function sheetHead(eyebrow, title) {
  return '<div class="sheet-head"><div><span class="eyebrow">' + esc(eyebrow) + '</span><h2>' + title + '</h2></div><button class="btn sm" data-act="close-sheet">完成</button></div>';
}

/* ============ dialog (confirm), toast ============ */
let dialogResolve = null;
function confirmBox(msg, opts = {}) {
  return new Promise(res => {
    closeDialog(false);
    dialogResolve = res;
    const d = document.createElement('div');
    d.className = 'dialog-back';
    d.innerHTML = '<div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="dlgMsg"><p id="dlgMsg">' + msg + '</p>' +
      (opts.type ? '<div class="field"><label for="dlgType">请输入「' + esc(opts.type) + '」确认</label><input class="input" id="dlgType" autocomplete="off"></div>' : '') +
      '<div class="btn-row" style="justify-content:flex-end"><button class="btn sm" data-act="dlg-no">取消</button><button class="btn sm ' + (opts.danger ? 'danger' : 'primary') + '" data-act="dlg-yes"' + (opts.type ? ' disabled' : '') + '>' + esc(opts.ok || '确认') + '</button></div></div>';
    document.body.appendChild(d);
    const ti = d.querySelector('#dlgType');
    if (ti) { ti.addEventListener('input', () => { const v = ti.value.trim(); d.querySelector('[data-act="dlg-yes"]').disabled = v !== opts.type && v.toLowerCase() !== String(I18N.t(opts.type)).toLowerCase(); }); ti.focus(); }
    else d.querySelector('[data-act="dlg-no"]').focus();
  });
}
function closeDialog(v) { const d = $('.dialog-back'); if (d) d.remove(); if (dialogResolve) { const r = dialogResolve; dialogResolve = null; r(v); } }
ACT['dlg-yes'] = () => closeDialog(true);
ACT['dlg-no'] = () => closeDialog(false);
function toast(msg) { $$('.toast').forEach(t => t.remove()); const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2600); }

/* ============ copy / download ============ */
function copyText(text, label = '已复制') {
  const fallback = () => {
    openSheet(() => sheetHead('Copy', '手动复制') + '<p class="muted small" style="margin-bottom:10px">此页面不允许自动写入剪贴板。内容已全选，请用系统的复制操作。</p><textarea class="input tall" id="copyFallback" readonly style="min-height:50vh">' + esc(text) + '</textarea>');
    setTimeout(() => { const t = $('#copyFallback'); if (t) { t.focus(); t.select(); } }, 120);
  };
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => toast(label), fallback);
    else fallback();
  } catch (e) { fallback(); }
}
/* Inside a claude.ai Artifact, plain downloads are blocked, so use the viewer's downloads capability when it exists. */
let dlCap; // undefined = not asked yet, null = unavailable
try { if (window.claude && typeof window.claude.use === 'function') window.claude.use('downloads').then(n => { dlCap = n; }, () => { dlCap = null; }); else dlCap = null; } catch (e) { dlCap = null; }
function download(name, text, mime) {
  if (dlCap) {
    dlCap.save({filename: name, data: new Blob([text], {type: mime + ';charset=utf-8'})}).then(() => toast('已保存 ' + name),
      err => { const c = err && err.code; toast(c === 'declined' ? '已取消保存' : c === 'rate_limited' ? '请稍等片刻再试' : '这里无法保存文件，请改用「复制」'); });
    return;
  }
  try {
    const blob = new Blob([text], {type: mime + ';charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 1500);
    toast('已开始下载 ' + name + '。如果没有反应，请改用「复制」');
  } catch (e) { toast('当前环境不允许下载，请改用「复制」'); }
}
const stamp = () => { const d = new Date(); return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + '-' + pad(d.getHours()) + pad(d.getMinutes()); };

/* ============ theme & ambient ============ */
let themeSetByUs = false;
function applyTheme() {
  const root = document.documentElement;
  if (prefs.theme === 'light' || prefs.theme === 'dark') { root.setAttribute('data-theme', prefs.theme); themeSetByUs = true; }
  else if (themeSetByUs) { root.removeAttribute('data-theme'); themeSetByUs = false; }
  document.body.classList.toggle('calm', !!prefs.calm);
  auroraColors = null;
}
let auroraColors = null, auroraRaf = null, auroraLast = 0;
function readColors() { const cs = getComputedStyle(document.documentElement); return ['--lilac', '--rose', '--silver', '--paper'].map(v => cs.getPropertyValue(v).trim() || '#ccc'); }
function startAurora() {
  const c = $('#aurora'); if (!c) return;
  const ctx = c.getContext('2d'); if (!ctx) return;
  const size = () => { const s = .35; c.width = Math.max(1, Math.round(innerWidth * s)); c.height = Math.max(1, Math.round(innerHeight * s)); };
  size(); addEventListener('resize', size);
  const draw = t => {
    auroraRaf = requestAnimationFrame(draw);
    if (document.hidden) return;
    const still = reducedMotion();
    if (!still && t - auroraLast < 50) return;
    if (still && auroraLast) return;
    auroraLast = t || 1;
    if (!auroraColors) auroraColors = readColors();
    const [l, r, s, p] = auroraColors, w = c.width, h = c.height, k = (t || 0) / 1000;
    ctx.fillStyle = p; ctx.fillRect(0, 0, w, h);
    const blob = (x, y, rad, col, a) => { const g = ctx.createRadialGradient(x, y, 0, x, y, rad); g.addColorStop(0, col); g.addColorStop(1, 'transparent'); ctx.globalAlpha = a; ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); };
    blob(w * (.78 + .06 * Math.sin(k * .07)), h * (.18 + .05 * Math.cos(k * .09)), Math.max(w, h) * .55, l, .75);
    blob(w * (.12 + .05 * Math.cos(k * .05)), h * (.72 + .06 * Math.sin(k * .06)), Math.max(w, h) * .5, r, .6);
    blob(w * (.5 + .18 * Math.sin(k * .03)), h * (.5 + .12 * Math.cos(k * .04)), Math.max(w, h) * .35, s, .35);
    ctx.globalAlpha = 1;
  };
  cancelAnimationFrame(auroraRaf); auroraRaf = requestAnimationFrame(draw);
  if (window.matchMedia) matchMedia('(prefers-color-scheme: dark)').addEventListener && matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { auroraColors = null; auroraLast = 0; });
  new MutationObserver(() => { auroraColors = null; auroraLast = 0; }).observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']});
}
function startGlow() {
  const g = $('#glow'); if (!g || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  let x = 0, y = 0, raf = null;
  addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; g.classList.toggle('on', !reducedMotion()); if (!raf) raf = requestAnimationFrame(() => { raf = null; g.style.transform = 'translate(' + (x - 260) + 'px,' + (y - 260) + 'px)'; }); }, {passive: true});
  document.addEventListener('pointerleave', () => g.classList.remove('on'));
}

/* ============ corridor (home) ============ */
let corridorHandler = null;
function stopCorridor() { if (corridorHandler) { removeEventListener('scroll', corridorHandler); removeEventListener('resize', corridorHandler); corridorHandler = null; } }
function startCorridor() {
  const scene = $('#corridor'); if (!scene) return;
  const host = scene.closest('.home');
  if (reducedMotion()) { host.classList.add('flat'); return; }
  host.classList.remove('flat');
  const frames = $$('.frame3d', scene), dots = $$('.corridor-progress i', scene);
  const n = frames.length, D = 560;
  const update = () => {
    const rect = scene.getBoundingClientRect();
    const total = scene.offsetHeight - scene.firstElementChild.offsetHeight;
    const p = clamp((58 - rect.top) / Math.max(1, total), 0, 1);
    const cam = p * (n - 1);
    const spread = Math.min(innerWidth * .2, 240);
    frames.forEach((f, i) => {
      const d = cam - i;
      const z = d * D;
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * spread * Math.min(1, Math.abs(d) * .9 + .15) * (innerWidth < 700 ? .35 : 1);
      const op = z > 0 ? clamp(1 - z / 420, 0, 1) : clamp(1 + z / (D * 3.6), 0, 1);
      f.style.transform = 'translate(-50%,-50%) translate3d(' + x.toFixed(1) + 'px,0,' + z.toFixed(1) + 'px) rotateY(' + (side * -10 * clamp(-d, 0, 1)).toFixed(2) + 'deg)';
      f.style.opacity = op.toFixed(3);
      f.style.pointerEvents = op > .35 ? 'auto' : 'none';
      f.tabIndex = 0;
    });
    const act = Math.round(cam);
    dots.forEach((d, i) => d.classList.toggle('on', i === act));
  };
  corridorHandler = () => requestAnimationFrame(update);
  addEventListener('scroll', corridorHandler, {passive: true});
  addEventListener('resize', corridorHandler);
  update();
  frames.forEach((f, i) => f.addEventListener('focus', () => {
    const total = scene.offsetHeight - scene.firstElementChild.offsetHeight;
    const top = scene.getBoundingClientRect().top + scrollY - 58 + (i / (n - 1)) * total;
    window.scrollTo({top, behavior: 'auto'});
  }));
}
