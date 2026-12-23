/* Guestbook (visitors can reply to each other), private feedback form and tip QR codes.
   Comments and feedback are stored by a Cloudflare Pages Function at tree.xylabai.com (see the
   claude repo, xtree-api/). Tip QR codes are plain images in this folder. */
(() => {
  const API = 'https://tree.xylabai.com/api/xtree';
  const TIPS = [['tip-wechat.webp', 'wechat'], ['tip-alipay.webp', 'alipay']];
  const T = {
    zh: { board: '留言板', feedback: '反馈', tip: '打赏', close: '关闭', name: '名字（可不填）', guest: '访客',
      say: '写下想说的话…', send: '留言', sending: '发送中…', reply: '回复', replyTo: '回复 {n}', cancel: '取消',
      empty: '还没有留言，来写第一条吧。', loading: '正在载入留言…', notReady: '留言板还没开通，稍后再来看看。',
      offline: '暂时连不上留言板，请稍后再试。', tooSoon: '发得太快了，稍等十几秒再试。', links: '留言里最多放一个链接。',
      sent: '已留言，其他人一分钟左右能看到。', fbNote: '你的反馈只有作者能看到。', fbSay: '想对作者说的话、建议或遇到的问题…',
      contact: '联系方式（可不填）', submit: '提交', fbSent: '收到了，谢谢你的反馈！', tipNote: '喜欢这棵树的话，可以请作者喝杯茶。',
      wechat: '微信', alipay: '支付宝', now: '刚刚', min: '{n} 分钟前', hr: '{n} 小时前' },
    en: { board: 'Guestbook', feedback: 'Feedback', tip: 'Tip', close: 'Close', name: 'Name (optional)', guest: 'Guest',
      say: 'Leave a message…', send: 'Post', sending: 'Sending…', reply: 'Reply', replyTo: 'Replying to {n}', cancel: 'Cancel',
      empty: 'No messages yet. Be the first!', loading: 'Loading messages…', notReady: 'The guestbook is not open yet. Please check back soon.',
      offline: 'Could not reach the guestbook. Please try again later.', tooSoon: 'Too fast. Please wait a few seconds.', links: 'Please include at most one link.',
      sent: 'Posted. Others will see it within about a minute.', fbNote: 'Only the creator can read your feedback.', fbSay: 'Ideas, suggestions or problems you ran into…',
      contact: 'Contact (optional)', submit: 'Send', fbSent: 'Thank you for the feedback!', tipNote: 'If you enjoyed the tree, you can buy the creator a cup of tea.',
      wechat: 'WeChat Pay', alipay: 'Alipay', now: 'just now', min: '{n} min ago', hr: '{n} h ago' },
  };
  const L = () => (document.documentElement.lang === 'en' ? 'en' : 'zh');
  const t = (k, n) => T[L()][k].replace('{n}', n);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };

  async function call(path, body) {
    const r = await fetch(API + path, body ? { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: JSON.stringify(body) } : { cache: 'no-store' });
    let data = {}; try { data = await r.json(); } catch { /* not json */ }
    if (!r.ok) { const e = new Error(data.error || 'http'); e.code = data.error || (r.status === 503 ? 'storage_not_ready' : 'http'); throw e; }
    return data;
  }
  const errText = (e) => ({ storage_not_ready: t('notReady'), too_soon: t('tooSoon'), links: t('links') }[e.code] || t('offline'));
  function ago(ms) {
    const d = (Date.now() - ms) / 60000;
    if (d < 1) return t('now'); if (d < 60) return t('min', Math.floor(d)); if (d < 1440) return t('hr', Math.floor(d / 60));
    const x = new Date(ms); return (x.getMonth() + 1) + '/' + x.getDate();
  }

  // one modal shell shared by the three panels
  const wrap = el('div', 'gb-wrap'); wrap.hidden = true;
  const box = el('div', 'gb'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
  const head = el('header'); const h2 = el('h2'); h2.id = 'gbTitle'; box.setAttribute('aria-labelledby', 'gbTitle');
  const x = el('button', 'gb-x', '×'); x.type = 'button';
  head.append(h2, x);
  const body = el('div', 'gb-body'); const foot = el('div', 'gb-foot');
  box.append(head, body, foot); wrap.append(box); document.body.append(wrap);
  let current = null, replyTo = null, cache = null;
  const close = () => { wrap.hidden = true; current = null; replyTo = null; };
  x.addEventListener('click', close);
  wrap.addEventListener('click', (e) => { if (e.target === wrap) close(); });
  // keep typing (space, s, f) from reaching the tree's keyboard shortcuts
  wrap.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); e.stopPropagation(); });
  ['pointerdown', 'touchstart', 'wheel'].forEach((ev) => wrap.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));

  function field(tag, ph, max) { const f = el(tag); f.placeholder = ph; f.maxLength = max; if (tag === 'textarea') f.rows = 3; return f; }
  function honeypot() { const h = el('input', 'gb-hp'); h.tabIndex = -1; h.autocomplete = 'off'; h.setAttribute('aria-hidden', 'true'); h.name = 'website'; return h; }

  // ---------- guestbook ----------
  function item(c, kids) {
    const it = el('div', 'gb-item');
    const meta = el('div', 'gb-meta'); meta.append(el('b', '', c.name || t('guest')), el('span', '', ago(c.t)));
    if (!c.parent) { const rb = el('button', 'gb-reply', t('reply')); rb.type = 'button'; rb.addEventListener('click', () => setReply(c)); meta.append(rb); }
    it.append(meta, el('p', 'gb-text', c.text));
    if (kids && kids.length) { const k = el('div', 'gb-kids'); kids.forEach((r) => k.append(item(r))); it.append(k); }
    return it;
  }
  function renderList() {
    body.textContent = '';
    if (!cache) { body.append(el('p', 'gb-empty', t('loading'))); return; }
    if (cache.error) { body.append(el('p', 'gb-empty', cache.error)); return; }
    const tops = cache.list.filter((c) => !c.parent || !cache.list.some((p) => p.id === c.parent));
    if (!tops.length) { body.append(el('p', 'gb-empty', t('empty'))); return; }
    tops.forEach((c) => body.append(item(c, cache.list.filter((r) => r.parent === c.id).sort((a, b) => a.t - b.t))));
  }
  let toLine, nameIn, textIn, sendBtn, msg;
  function setReply(c) { replyTo = c; toLine.hidden = false; toLine.firstChild.textContent = t('replyTo', c.name || t('guest')); textIn.focus(); }
  async function loadBoard() {
    cache = null; renderList();
    try { const d = await call('/comments'); cache = { list: d.comments || [] }; } catch (e) { cache = { list: [], error: errText(e) }; }
    if (current === 'board') renderList();
  }
  function openBoard() {
    foot.textContent = ''; replyTo = null;
    toLine = el('div', 'gb-to'); toLine.hidden = true; const cx = el('button', '', t('cancel')); cx.type = 'button';
    cx.addEventListener('click', () => { replyTo = null; toLine.hidden = true; }); toLine.append(el('span'), cx);
    nameIn = field('input', t('name'), 16); nameIn.value = store.get('xtree.gbname') || '';
    textIn = field('textarea', t('say'), 300);
    sendBtn = el('button', 'gb-send', t('send')); sendBtn.type = 'button';
    msg = el('p', 'gb-msg'); const hp = honeypot();
    const row = el('div', 'gb-row'); row.append(nameIn, sendBtn);
    foot.append(toLine, textIn, row, hp, msg);
    sendBtn.addEventListener('click', async () => {
      const text = textIn.value.trim(); if (!text) { textIn.focus(); return; }
      sendBtn.disabled = true; sendBtn.textContent = t('sending'); msg.textContent = '';
      try {
        store.set('xtree.gbname', nameIn.value.trim());
        const d = await call('/comments', { name: nameIn.value, text, parent: replyTo ? replyTo.id : '', website: hp.value });
        if (d.comment && cache && !cache.error) cache.list.unshift(d.comment);
        textIn.value = ''; replyTo = null; toLine.hidden = true; msg.textContent = t('sent'); renderList();
      } catch (e) { msg.textContent = errText(e); }
      sendBtn.disabled = false; sendBtn.textContent = t('send');
    });
    loadBoard();
  }

  // ---------- feedback ----------
  function openFeedback() {
    body.textContent = ''; foot.textContent = '';
    body.append(el('p', 'gb-note', t('fbNote')));
    const textIn2 = field('textarea', t('fbSay'), 1000); textIn2.rows = 5;
    const contact = field('input', t('contact'), 60);
    const btn = el('button', 'gb-send', t('submit')); btn.type = 'button';
    const m = el('p', 'gb-msg'); const hp = honeypot();
    const row = el('div', 'gb-row'); row.append(contact, btn);
    body.append(textIn2, row, hp, m);
    btn.addEventListener('click', async () => {
      const text = textIn2.value.trim(); if (!text) { textIn2.focus(); return; }
      btn.disabled = true; m.textContent = '';
      try { await call('/feedback', { text, contact: contact.value, page: location.pathname, website: hp.value }); textIn2.value = ''; contact.value = ''; m.textContent = t('fbSent'); } catch (e) { m.textContent = errText(e); }
      btn.disabled = false;
    });
  }

  // ---------- tip ----------
  const tipImgs = [];
  function openTip() {
    body.textContent = ''; foot.textContent = '';
    body.append(el('p', 'gb-note', t('tipNote')));
    const g = el('div', 'gb-qr');
    tipImgs.forEach(([src, key]) => { const f = el('figure'); const im = el('img'); im.src = src; im.alt = t(key); f.append(im, el('figcaption', '', t(key))); g.append(f); });
    body.append(g);
  }

  const panels = { board: openBoard, feedback: openFeedback, tip: openTip };
  function open(which) {
    current = which; h2.textContent = t(which); x.setAttribute('aria-label', t('close'));
    panels[which](); wrap.hidden = false;
    const more = document.getElementById('more'); if (more) { more.hidden = true; const mb = document.getElementById('moreBtn'); if (mb) mb.setAttribute('aria-expanded', 'false'); }
  }

  // buttons in the "more" sheet
  const more = document.getElementById('more');
  const anchor = document.getElementById('lang');
  const buttons = {};
  ['board', 'feedback', 'tip'].forEach((k) => {
    const b = el('button', '', t(k)); b.type = 'button'; b.id = 'gb-' + k; buttons[k] = b;
    b.addEventListener('click', () => open(k));
    if (more) more.insertBefore(b, anchor || more.firstChild);
  });
  buttons.tip.hidden = true; // shown once a QR image exists
  TIPS.forEach(([src, key]) => { const im = new Image(); im.onload = () => { tipImgs.push([src, key]); tipImgs.sort((a, b) => TIPS.findIndex((v) => v[0] === a[0]) - TIPS.findIndex((v) => v[0] === b[0])); buttons.tip.hidden = false; }; im.src = src; });

  // follow the page's 中文/EN switch
  new MutationObserver(() => {
    Object.keys(buttons).forEach((k) => { buttons[k].textContent = t(k); });
    if (current) { const c = current; open(c); }
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  window.XTreeGuestbook = { open };
})();
