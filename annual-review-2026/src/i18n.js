/* Language layer: English by default, Chinese one tap away (the EN / 中文 button in the top bar).
   The studio keeps its own labels and all saved data in Chinese, so switching language never changes
   what is stored, and backups and content files work the same in both languages.
   In English mode every Chinese UI string that reaches the page is swapped for its entry in I18N_EN
   as it renders. What you write yourself is left as you wrote it: a line is only translated when it is
   a known UI string, or is made entirely of known UI strings plus numbers and punctuation. */
const I18N = (() => {
  const KEY = 'mlmd-lang';
  const HAN = /[㐀-鿿]/;
  const norm = s => s.replace(/\s+/g, ' ').trim();
  // Default language: English, unless a build sets I18N_DEFAULT (the private build defaults to Chinese).
  let lang = typeof I18N_DEFAULT === 'string' && I18N_DEFAULT === 'zh' ? 'zh' : 'en';
  try { const v = localStorage.getItem(KEY); if (v === 'zh' || v === 'en') lang = v; } catch (e) { /* storage blocked: stay on English */ }

  const dict = new Map(Object.entries(I18N_EN).map(([k, v]) => [norm(k), v]));
  const byFirst = new Map();
  for (const k of dict.keys()) { if (!byFirst.has(k[0])) byFirst.set(k[0], []); byFirst.get(k[0]).push(k); }
  for (const list of byFirst.values()) list.sort((a, b) => b.length - a.length);
  const PUNCT = {'：': ': ', '，': ', ', '。': '. ', '；': '; ', '、': ', ', '（': ' (', '）': ') ', '？': '? ', '！': '! ',
    '「': '“', '」': '”', '『': '“', '』': '”', '《': '“', '》': '”', '　': ' ', '…': '…'};
  const piece = s => { const t = translate(s); return t == null ? s : t; };
  // Lines whose word order changes in English.
  const PATTERNS = [
    [/^请输入「(.+)」确认$/, m => 'Type “' + piece(m[1]) + '” to confirm'],
    [/^宣言第 ?(\d+) ?句$/, m => 'Manifesto line ' + m[1]],
    [/^假设([一二三四五])：(.*)$/, m => 'Hypothesis ' + ('一二三四五'.indexOf(m[1]) + 1) + ': ' + piece(m[2])],
    [/^我的 ?(\d{4}) ?年度复盘$/, m => 'My ' + m[1] + ' annual review'],
    [/^(.+)的 ?(\d{4}) ?年度复盘$/, m => piece(m[1]) + '’s ' + m[2] + ' annual review'],
    [/^我的 ?(\d{4}) ?自我宣言$/, m => 'My ' + m[1] + ' self manifesto'],
    [/^(\d{4}) ?时间长廊$/, m => m[1] + ' Timeline'],
    [/^(\d{4}) ?生活设计$/, m => m[1] + ' Life design'],
    [/^(\d{4}) ?候选方向$/, m => m[1] + ' Candidate directions'],
    [/^(\d{4}) ?对我来说是……$/, m => m[1] + ', to me, was…'],
    [/^(\d{4}) ?→ ?(\d{4}) ?自我探索手记$/, m => m[1] + ' → ' + m[2] + ' Self-discovery journal'],
    [/^如果 ?(\d{4}) ?年不需要向任何人交代成绩，我最想怎样度过这一年？$/, m => 'If ' + m[1] + ' didn’t have to show results to anyone, how would I most want to spend it?'],
    [/^不预设任何 ?(\d{4}) ?目标。写下一个你正在考虑的，再用七个问题检验它。$/, m => 'No preset ' + m[1] + ' goals. Write down one you’re considering, then test it with seven questions.'],
    [/^例如 ?(\d{4})\.12 \/ (\d{4})\.12\.03 \/ 年末$/, m => 'e.g. ' + m[1] + '.12 / ' + m[2] + '.12.03 / end of year'],
    [/^用 (.+) 的版本覆盖当前内容？当前内容会先自动存为一个新版本。$/, m => 'Restore the version from ' + m[1] + '? Your current content will be saved as a new version first.'],
    [/^（已合并到 (.*)）$/, m => '(merged into ' + piece(m[1]) + ')'],
    [/^(.*?)来自 (.+)$/, m => (m[1] ? piece(m[1]) + ' ' : '') + 'From ' + piece(m[2])],
    [/^会加入：(.+)。$/, m => 'Will add: ' + m[1].split('，').map(p => {
      const q = p.match(/^(\d+) ?个价值维度（(.*)）$/);
      return q ? q[1] + ' value dimensions (' + q[2].split('、').map(piece).join(', ') + ')' : piece(p);
    }).join(', ') + '.'],
    [/^给 (.+)$/, m => 'To ' + piece(m[1])]
  ];
  const tidy = s => s.replace(/\s+/g, ' ').replace(/ ([,.;:!?)”’])/g, '$1').replace(/([(“‘]) /g, '$1')
    .replace(/ ’s/g, '’s').replace(/\.\./g, '.').replace(/: :/g, ':').trim();
  function segment(s) {
    const out = [];
    for (let i = 0; i < s.length;) {
      const c = s[i];
      const list = byFirst.get(c);
      let hit = null;
      if (list) for (const k of list) if (s.startsWith(k, i)) { hit = k; break; }
      if (hit) { out.push(' ' + dict.get(hit) + ' '); i += hit.length; continue; }
      if (c === '「') { // a quoted name, often something the person wrote: translate it if it is a UI word, else keep it
        const j = s.indexOf('」', i + 1);
        if (j > i) { out.push(' “' + piece(s.slice(i + 1, j)) + '” '); i = j + 1; continue; }
      }
      if (HAN.test(c)) return null;
      out.push(PUNCT[c] || c); i++;
    }
    return tidy(out.join(''));
  }
  const cache = new Map();
  function translate(s) {
    if (!HAN.test(s)) return s;
    const k = norm(s);
    if (cache.has(k)) return cache.get(k);
    let t = dict.has(k) ? dict.get(k) : null;
    if (t == null) for (const [re, fn] of PATTERNS) { const m = k.match(re); if (m) { t = fn(m); break; } }
    if (t == null) t = segment(k);
    if (cache.size > 5000) cache.clear();
    cache.set(k, t);
    return t;
  }
  // t(s): the English for a UI string in English mode, the string itself otherwise.
  const t = s => { if (lang !== 'en' || typeof s !== 'string') return s; const r = translate(s); return r == null ? s : r; };

  /* ---- page ---- */
  const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
  const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'NOSCRIPT']);
  const origText = new WeakMap(), origAttr = new WeakMap();
  const skipped = el => !el || SKIP.has(el.nodeName) || el.isContentEditable || (el.closest && el.closest('[data-i18n-skip]'));
  function doText(n) {
    const v = n.data;
    if (!HAN.test(v) || skipped(n.parentNode)) return;
    const r = t(v);
    if (r === v) return;
    origText.set(n, v);
    n.data = (v.match(/^\s*/)[0]) + r + (v.match(/\s*$/)[0]);
  }
  function doAttr(el, a) {
    const v = el.getAttribute(a);
    if (!v || !HAN.test(v) || el.isContentEditable || el.closest('[data-i18n-skip]')) return;
    const r = t(v);
    if (r === v) return;
    const o = origAttr.get(el) || {}; o[a] = v; origAttr.set(el, o);
    el.setAttribute(a, r);
  }
  function apply(root) {
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    for (let n = root; n; n = w.nextNode()) {
      if (n.nodeType === 3) doText(n);
      else { for (const a of ATTRS) if (n.hasAttribute(a)) doAttr(n, a); if (n.nodeName === 'META' && n.getAttribute('name') === 'description') doAttr(n, 'content'); }
    }
  }
  function restore() {
    const w = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    for (let n = w.currentNode; n; n = w.nextNode()) {
      if (n.nodeType === 3) { if (origText.has(n)) { n.data = origText.get(n); origText.delete(n); } }
      else if (origAttr.has(n)) { const o = origAttr.get(n); for (const a in o) n.setAttribute(a, o[a]); origAttr.delete(n); }
    }
  }
  const obs = new MutationObserver(muts => {
    if (lang !== 'en') return;
    for (const m of muts) {
      if (m.type === 'childList') m.addedNodes.forEach(apply);
      else if (m.type === 'characterData') doText(m.target);
      else if (m.type === 'attributes') doAttr(m.target, m.attributeName);
    }
  });
  function paintButton() {
    const b = document.getElementById('langBtn');
    if (!b) return;
    b.textContent = lang === 'en' ? '中文' : 'EN';
    b.setAttribute('lang', lang === 'en' ? 'zh-CN' : 'en');
    b.setAttribute('aria-label', lang === 'en' ? '切换到中文' : 'Switch to English');
  }
  function setLang(l) {
    if (l !== 'en' && l !== 'zh') return;
    lang = l;
    try { localStorage.setItem(KEY, l); } catch (e) { /* not remembered, still switches for this visit */ }
    document.documentElement.lang = l === 'en' ? 'en' : 'zh-CN';
    if (l === 'en') apply(document.documentElement); else restore();
    paintButton();
    if (typeof rerender === 'function') try { rerender(); } catch (e) { /* page not ready yet */ }
  }
  document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
  if (lang === 'en') apply(document.documentElement);
  obs.observe(document.documentElement, {subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS});
  paintButton();
  const btn = document.getElementById('langBtn');
  if (btn) btn.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); setLang(lang === 'en' ? 'zh' : 'en'); });
  return {t, setLang, get lang() { return lang; }};
})();
