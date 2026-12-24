/* Chinese tree only: help the sender get the tree to a friend in WeChat with names and blessing.
   The card address is tree.xylabai.com/s; its page title reads <sender>送<recipient>一个圣诞🎄祝福.
   Inside WeChat: type the friend's name, tap once, and the named address opens as a real page with
   an arrow to WeChat's ⋯ menu, from where "forward to a friend" sends a card. It has to be a real
   page load: on iPhone WeChat forwards the address a page was opened with, not one changed by script.
   The xshare cookie tells that page this visitor is the sender; it is not in the address, so the
   friend who taps the card goes straight on to the tree.
   Phone browsers use the share sheet; elsewhere the link is copied. Both also offer a greeting
   picture with a QR code. */
(() => {
  const CARD = 'https://tree.xylabai.com/s';
  const $ = (id) => document.getElementById(id);
  const sheet = $('shareSheet'), url = $('shareUrl'), to = $('shareTo'), from = $('shareFrom');
  const oldSend = $('shareSend'), oldCopy = $('copyUrl');
  const box = sheet && sheet.querySelector('.linkbox');
  if (!sheet || !url || !oldSend || !oldCopy || !box) return;
  const ua = navigator.userAgent;
  const inWeChat = /MicroMessenger/i.test(ua);
  const canShare = typeof navigator.share === 'function' && !inWeChat && !/\bQQ\//i.test(ua);
  // wechat: open the named address, whose page points at WeChat's own forward menu.
  // share: the phone's share sheet, with the picture as a second way. copy: desktop, copy plus the picture.
  const mode = inWeChat ? 'wechat' : canShare ? 'share' : 'copy';
  const T = {
    zh: {
      head: '把圣诞树发给朋友', send: '发给朋友', image: '生成贺卡图片', copy: '复制链接',
      wechat: '', wxTo: '朋友的名字', wxFrom: '你的名字', wxGo: '发给朋友', wxSign: '落款', wxWords: '祝福', edit: '改',
      needTo: '写上朋友的名字吧。发到群里可以空着，再点一次就行。', needFrom: '写上你的名字，朋友才知道是谁送的。不想写就再点一次。',
      share: '点「发给朋友」，在分享菜单里选微信。要是对方收到的只是一行网址，就点「生成贺卡图片」，保存后发到微信。',
      copyNote: '复制的链接粘贴到微信只会显示一行网址。也可以点「生成贺卡图片」，保存后发到微信。',
      copied: '链接已复制。', manual: '没能自动复制，请长按链接选「复制」。', cancel: '未发送。',
      msg: '祝福语（可不填，不填就用默认的）',
      cardTip: '长按图片 →「发送给朋友」，朋友长按图片识别二维码就能打开圣诞树。',
      cardTipSave: '长按图片保存到相册，再在微信里发给朋友，朋友长按图片识别二维码就能打开圣诞树。',
      cardTip2: '也可以长按图片选「识别图中二维码」，圣诞树打开后点右上角「⋯」→「转发给朋友」，有时能发成卡片（卡片标题不带名字，点开有名字和祝福）。',
      scan: '长按识别', making: '正在生成…', close: '关闭', nextArt: '换一张画', nextWords: '换一句祝福', shuffle: '换一句', backToMine: '已换回你写的那句。',
    },
    en: {
      head: 'Send the tree to a friend', send: 'Send', image: 'Make a greeting picture', copy: 'Copy link',
      wechat: '', wxTo: "Your friend's name", wxFrom: 'Your name', wxGo: 'Send to a friend', wxSign: 'From', wxWords: 'Blessing', edit: 'Edit',
      needTo: "Add your friend's name. For a group, leave it empty and tap again.", needFrom: 'Add your name so your friend knows who sent it, or tap again to skip.',
      share: 'Tap Send and pick WeChat. If it arrives as a plain link, tap Make a greeting picture, save it and send it in WeChat.',
      copyNote: 'A copied link pasted into WeChat shows as a plain link. You can also make a greeting picture, save it and send it in WeChat.',
      copied: 'Link copied.', manual: 'Could not copy automatically. Press and hold the link to copy it.', cancel: 'Not sent.',
      msg: 'Your blessing (optional; leave it empty to keep the default)',
      cardTip: 'Press and hold the picture → Send to Chat. Your friend presses and holds it to scan the QR code and open the tree.',
      cardTipSave: 'Press and hold the picture to save it, then send it in WeChat. Your friend presses and holds it to scan the QR code.',
      cardTip2: 'Or press and hold → Scan QR code; once the tree opens, tap ⋯ → Send to Chat. This sometimes sends a card (its title has no names; the tree inside does).',
      scan: 'Scan me', making: 'Making…', close: 'Close', nextArt: 'Another painting', nextWords: 'Another blessing', shuffle: 'Shuffle', backToMine: 'Back to the one you wrote.',
    },
  };
  const L = () => (document.documentElement.lang === 'en' ? 'en' : 'zh');
  const t = (k) => T[L()][k];

  // Fresh buttons, so the shared tree script's own send/copy handlers (which share the page link) don't run here.
  const send = oldSend.cloneNode(false); send.removeAttribute('data-i18n'); oldSend.replaceWith(send);
  const copy = oldCopy.cloneNode(false); copy.removeAttribute('data-i18n'); oldCopy.replaceWith(copy);
  const tip = document.createElement('p'); tip.className = 'note share-tip';
  const msg = document.createElement('p'); msg.className = 'note share-msg'; msg.setAttribute('role', 'status');
  const css = document.createElement('style');
  css.textContent = '#shareSheet .share-tip{margin:8px 0 0;color:var(--ink);white-space:pre-line}#shareSheet .share-msg{margin:4px 0 0;min-height:1.2em}#shareSheet .send-row{margin:6px 0 8px}#shareSheet .send-row button{width:100%;justify-content:center;font-size:15px;padding:9px 14px}#shareSheet .linkbox[hidden]{display:none}#shareSheet .img-row{margin:6px 0 0}#shareSheet .img-row button{width:100%;justify-content:center;background:none;color:var(--ink);border:1px solid var(--line)}#shareSheet.wechat .img-row button{background:#aa3a29;color:#fff3db;border-color:#a13123;font-size:15px;padding:9px 14px}.xcard{position:fixed;inset:0;z-index:30;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:max(14px,env(safe-area-inset-top)) 14px max(14px,env(safe-area-inset-bottom));background:rgba(36,22,13,.97);color:#fdf1dd;text-align:center;font:14px/1.6 var(--song,serif)}.xcard[hidden]{display:none}.xcard img{max-width:min(92vw,460px);max-height:70vh;width:auto;height:auto;box-shadow:0 8px 30px rgba(0,0,0,.4);-webkit-touch-callout:default;user-select:auto}.xcard p{margin:0;max-width:460px}.xcard small{opacity:.8;max-width:460px}.xcard button{border:1px solid #ecc990;background:none;color:#fdf1dd;font:14px var(--song,serif);padding:6px 18px;cursor:pointer}#shareSheet .share-msgbox{display:flex;flex-direction:column;gap:3px;font-size:12px;color:var(--muted);margin:4px 0 6px}#shareSheet .share-msgbox textarea{font:inherit;font-size:16px;line-height:1.5;padding:6px 8px;border-radius:2px;border:1px solid var(--line);background:#fffaf3;color:var(--ink);resize:vertical;min-height:4.6em}#shareSheet .share-count{align-self:flex-end;font-size:11px}#shareSheet .share-caprow{display:flex;justify-content:space-between;align-items:center;gap:8px}#shareSheet .share-shuffle{border:1px solid var(--line);background:none;color:var(--ink);font:12px var(--song,serif);padding:2px 10px;border-radius:2px;cursor:pointer;min-height:0}.xcard .xrow{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}';
  css.textContent += '#shareSheet.wechat{top:calc(max(12px,env(safe-area-inset-top)) + 40px);bottom:auto;padding:20px 20px 18px}#shareSheet.wechat h3{font-size:17px;color:#8e2b20;letter-spacing:.08em;text-align:center;margin:0 0 12px}#shareSheet.wechat :is(.names,.linkbox,.share-msgbox:not(.open),.note:not(.share-msg)){display:none}#shareSheet .wx-form{display:flex;flex-direction:column;gap:10px}#shareSheet .wx-form input{width:100%;font:18px/1.4 var(--song,serif);padding:11px 12px;border:1px solid #b89462;background:#fffaf3;color:var(--ink);text-align:center}#shareSheet .wx-form :is(input,textarea):focus{outline:2px solid #aa3a29;outline-offset:0}#shareSheet .wx-form input::placeholder{color:#a58468}#shareSheet .wx-line{display:flex;align-items:center;gap:4px;margin:0;font-size:14px;line-height:1.5;color:var(--ink)}#shareSheet .wx-line span{flex:1;min-width:0;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}#shareSheet .wx-line button{flex:none;border:0;background:none;box-shadow:none;color:#a13123;font:14px var(--song,serif);padding:8px 7px;min-height:36px;cursor:pointer}#shareSheet .wx-go{width:100%;justify-content:center;background:#aa3a29;color:#fff3db;border:1px solid #a13123;font:600 18px var(--song,serif);letter-spacing:.12em;padding:13px;min-height:50px;cursor:pointer}#shareSheet.wechat .share-msg{text-align:center;min-height:0;margin:8px 0 0}#shareSheet.wechat .share-msg:empty{display:none}#shareSheet.wechat .share-caprow label{display:none}';
  document.head.append(css);

  const MSG_MAX = 120;
  const chars = (v) => Array.from(v || '');
  const cleanMsg = (v) => {
    const s = String(v || '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/g, '')
      .split('\n').slice(0, 6).join('\n').replace(/\n{3,}/g, '\n\n').trim();
    return chars(s).slice(0, MSG_MAX).join('').trim();
  };
  const wrap = document.createElement('div'); wrap.className = 'share-msgbox';
  const cap = document.createElement('label'); cap.htmlFor = 'shareMsg';
  const area = document.createElement('textarea'); area.id = 'shareMsg'; area.rows = 3; area.autocomplete = 'off';
  const count = document.createElement('small'); count.className = 'share-count';
  // Blessings to shuffle through. The sender's own words stay in the cycle, so they can always come back.
  const PRESETS = [
    '愿你被温柔以待，圣诞快乐，岁岁平安。',
    '松间灯火常明，愿你新年万事顺意。',
    '雪落无声，愿你心里一直有光。',
    '圣诞快乐！愿所求皆如愿，所行皆坦途。',
    '一棵会发光的树送给你，愿你的冬天暖暖的。',
    '梅开雪里，灯亮松间，愿你平安喜乐。',
    '愿这一年的辛苦都被看见，新的一年轻松一点。',
    '今夜灯火可亲，愿你和想见的人都能相见。',
    '圣诞快乐，愿你永远有热爱，也永远被爱。',
    '岁末安康，愿你健康快乐，常有好消息。',
  ];
  let own = '', turn = -1;
  const shuffleBtn = document.createElement('button'); shuffleBtn.type = 'button'; shuffleBtn.className = 'share-shuffle';
  function nextWords() {
    const ready = mode === 'wechat' ? ['', ...PRESETS] : PRESETS; // '' is the tree's own dedication
    const cycle = own ? [own, ...ready] : ready;
    turn = (turn + 1) % cycle.length;
    if ((own || mode === 'wechat') && cycle[turn] === area.value && cycle.length > 1) turn = (turn + 1) % cycle.length;
    area.value = cycle[turn];
    countUp(); sync();
    msg.textContent = own && area.value === own ? t('backToMine') : '';
  }
  shuffleBtn.addEventListener('click', nextWords);
  const capRow = document.createElement('span'); capRow.className = 'share-caprow';
  capRow.append(cap, shuffleBtn);
  wrap.append(capRow, area, count);
  const names = sheet.querySelector('.names'); (names || box).after(wrap);
  const body = document.querySelector('#letter .lbody');
  const countUp = () => {
    let a = chars(area.value);
    if (a.length > MSG_MAX) { area.value = a.slice(0, MSG_MAX).join(''); a = chars(area.value); }
    count.textContent = a.length + ' / ' + MSG_MAX;
    if (wx) wx.words.textContent = t('wxWords') + '：' + (area.value.trim() || defaultWords()).replace(/\s*\n\s*/g, ' ');
  };
  let wx = null; // the short form inside WeChat

  const row = send.closest('.row');
  if (row) { row.classList.add('send-row'); box.before(row); }
  const imgRow = document.createElement('div'); imgRow.className = 'row img-row';
  const imgBtn = document.createElement('button'); imgBtn.type = 'button'; imgBtn.id = 'shareImage'; imgRow.append(imgBtn);
  sheet.classList.add(mode);
  if (mode === 'wechat') { box.hidden = true; if (row) row.hidden = true; box.after(tip, msg); } // no link or picture to handle here
  else { box.after(imgRow); imgRow.after(tip, msg); }

  const cardLink = (hold) => {
    let colour = '';
    try { colour = new URL(location.href).hash.slice(1); } catch (_) {}
    const u = new URL(CARD);
    const a = (to.value || '').trim().slice(0, 20), b = (from.value || '').trim().slice(0, 20);
    if (a) u.searchParams.set('to', a);
    if (b) u.searchParams.set('from', b);
    const m = cleanMsg(area.value);
    if (m) u.searchParams.set('msg', m);
    if (/^[A-Za-z]{1,24}$/.test(colour)) u.searchParams.set('c', colour);
    if (hold) u.searchParams.set('hold', '1');
    return u.href;
  };
  // The friend's side: show the sender's own blessing, if the link carries one.
  let theirs = '';
  try { theirs = cleanMsg(new URL(location.href).searchParams.get('msg')); } catch (_) {}
  let stockText = body ? body.textContent : '';
  if (body && theirs) { body.removeAttribute('data-i18n'); body.textContent = theirs; }

  const head = sheet.querySelector('h3'); if (head) head.removeAttribute('data-i18n');
  const render = () => {
    if (head) head.textContent = t('head');
    cap.textContent = t('msg');
    shuffleBtn.textContent = t('shuffle');
    area.placeholder = stockText;
    countUp();
    send.hidden = mode !== 'share';
    send.textContent = t('send');
    copy.textContent = t('copy');
    imgBtn.textContent = t('image');
    tip.textContent = t(mode === 'copy' ? 'copyNote' : mode);
    if (wx) wx.render();
  };
  const sync = () => { url.value = cardLink(false); };

  // ---------- greeting picture with a QR code ----------
  const b64u = (str) => { const bytes = new TextEncoder().encode(str); let bin = ''; bytes.forEach((x) => { bin += String.fromCharCode(x); }); return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const fields = () => {
    let colour = ''; try { colour = new URL(location.href).hash.slice(1); } catch (_) {}
    return { a: (to.value || '').trim().slice(0, 20), b: (from.value || '').trim().slice(0, 20), m: cleanMsg(area.value), c: /^[A-Za-z]{1,24}$/.test(colour) ? colour : '' };
  };
  const qrLink = () => { const f = fields(); return CARD + '?p=' + b64u([f.a, f.b, f.m, f.c].join('\u001f').replace(/\u001f+$/, '')); };
  const loadImg = (src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });
  function wrapLines(g, text, width) {
    const out = [];
    String(text).split('\n').forEach((para) => {
      let line = '';
      for (const ch of Array.from(para)) {
        if (g.measureText(line + ch).width > width && line) { out.push(line); line = ch; } else line += ch;
      }
      out.push(line);
    });
    return out;
  }
  // The QR code holds a short address (/c/<id>) for these names and words, so it can sit small in a corner.
  const CARD_API = 'https://tree.xylabai.com/api/xtree/card';
  const ids = new Map();
  async function cardAddress() {
    const f = fields(), key = JSON.stringify(f);
    if (ids.has(key)) return ids.get(key);
    try {
      const r = await fetch(CARD_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: JSON.stringify({ to: f.a, from: f.b, msg: f.m, c: f.c }) });
      const d = await r.json();
      if (r.ok && d.id && /^[A-Za-z0-9]{8}$/.test(d.id)) { const link = 'https://tree.xylabai.com/c/' + d.id; ids.set(key, link); return link; }
    } catch (_) { /* offline or blocked: fall back to the long self-contained address */ }
    return qrLink();
  }
  let scene = Math.floor(Math.random() * (window.XCardArt ? window.XCardArt.count : 1));
  const defaultWords = () => stockText.split('\n').map((l) => l.trim()).filter((l) => /[\u4e00-\u9fff]/.test(l)).slice(0, 3).join('\n') || '圣诞快乐';
  async function makeCard() {
    const f = fields(), art = window.XCardArt, meta = art.scenes[scene % art.count];
    const W = 1080, AH = 1200, pad = 70, serif = '"Songti SC","STSong","Noto Serif CJK SC","SimSun",serif';
    const title = `${f.b}送${f.a || '你'}一个圣诞🎄祝福`;
    const words = f.m || defaultWords();
    const m0 = document.createElement('canvas').getContext('2d');
    m0.font = `600 56px ${serif}`; const tl = wrapLines(m0, title, W - pad * 2);
    m0.font = `38px ${serif}`; const wl = wrapLines(m0, words, W - pad * 2 - 40);
    const band = 70 + tl.length * 72 + 18 + wl.length * 56 + 40;
    const [picture, link] = await Promise.all([art.paint(scene, W, AH), cardAddress()]);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = band + AH;
    const g = cv.getContext('2d');
    // paper band in the painting's own tone, melting into the painting
    g.fillStyle = meta.base; g.fillRect(0, 0, W, band + 40);
    g.drawImage(picture, 0, band);
    const fade = g.createLinearGradient(0, band - 2, 0, band + 320);
    fade.addColorStop(0, meta.base); fade.addColorStop(.35, meta.base + 'b0'); fade.addColorStop(1, meta.base + '00');
    g.fillStyle = fade; g.fillRect(0, band - 2, W, 322);
    g.textAlign = 'center'; g.textBaseline = 'top';
    let y = 70;
    g.fillStyle = meta.title; g.font = `600 56px ${serif}`; tl.forEach((l) => { g.fillText(l, W / 2, y); y += 72; });
    y += 18; g.fillStyle = meta.ink; g.font = `38px ${serif}`; wl.forEach((l) => { g.fillText(l, W / 2, y); y += 56; });
    // small QR label in the lower right corner
    let q = window.qrcode(0, 'M'); q.addData(link); q.make();
    if (q.getModuleCount() > 41) { q = window.qrcode(0, 'L'); q.addData(link); q.make(); }
    const n = q.getModuleCount(), size = n > 41 ? 300 : 196, cell = Math.floor(size / (n + 4)), qs = cell * (n + 4);
    const lw = qs + 28, lh = qs + 74, lx = W - lw - 34, ly = cv.height - lh - 34;
    g.fillStyle = 'rgba(250,242,226,.96)'; g.fillRect(lx, ly, lw, lh);
    g.strokeStyle = '#9c6b45'; g.lineWidth = 2; g.strokeRect(lx + 5, ly + 5, lw - 10, lh - 10);
    const qx = lx + 14, qy = ly + 14;
    g.fillStyle = '#ffffff'; g.fillRect(qx, qy, qs, qs); g.fillStyle = '#1d120c';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) g.fillRect(qx + (c + 2) * cell, qy + (r + 2) * cell, cell, cell);
    g.fillStyle = '#6b4530'; g.font = `26px ${serif}`; g.fillText(t('scan'), lx + lw / 2, qy + qs + 14);
    return cv.toDataURL('image/png');
  }
  const over = document.createElement('div'); over.className = 'xcard'; over.hidden = true;
  const pic = document.createElement('img'); pic.alt = '';
  const p1 = document.createElement('p'); const p2 = document.createElement('small');
  const shut = document.createElement('button'); shut.type = 'button';
  const artBtn = document.createElement('button'); artBtn.type = 'button';
  const wordBtn = document.createElement('button'); wordBtn.type = 'button';
  const xrow = document.createElement('div'); xrow.className = 'xrow'; xrow.append(artBtn, wordBtn, shut);
  over.append(pic, p1, p2, xrow); document.body.append(over);
  async function redraw() { artBtn.disabled = wordBtn.disabled = true; try { pic.src = await makeCard(); } catch (_) {} artBtn.disabled = wordBtn.disabled = false; }
  artBtn.addEventListener('click', () => { scene = (scene + 1) % window.XCardArt.count; redraw(); });
  wordBtn.addEventListener('click', () => { nextWords(); redraw(); });
  shut.addEventListener('click', () => { over.hidden = true; });
  over.addEventListener('click', (e) => { if (e.target === over) over.hidden = true; });
  ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach((ev) => over.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  imgBtn.addEventListener('click', async () => {
    imgBtn.disabled = true; imgBtn.textContent = t('making');
    try {
      pic.src = await makeCard();
      pic.alt = t('image');
      p1.textContent = t(mode === 'wechat' ? 'cardTip' : 'cardTipSave');
      p2.textContent = mode === 'wechat' ? t('cardTip2') : '';
      shut.textContent = t('close'); artBtn.textContent = t('nextArt'); wordBtn.textContent = t('nextWords');
      over.hidden = false;
    } catch (_) { msg.textContent = t('manual'); }
    imgBtn.disabled = false; imgBtn.textContent = t('image');
  });

  async function copyLink() {
    sync(); const link = url.value; let ok = false;
    try { if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(link); ok = true; } } catch (_) {}
    if (!ok) { url.focus(); url.select(); url.setSelectionRange(0, link.length); try { ok = document.execCommand('copy'); } catch (_) {} }
    msg.textContent = t(ok ? 'copied' : 'manual');
  }
  send.addEventListener('click', async () => {
    sync();
    try { await navigator.share({ url: url.value }); msg.textContent = ''; } // the address only
    catch (err) { if (err && err.name === 'AbortError') msg.textContent = t('cancel'); else await copyLink(); }
  });
  copy.addEventListener('click', copyLink);
  area.addEventListener('input', () => { countUp(); sync(); own = area.value.trim() ? area.value : ''; turn = -1; });
  area.addEventListener('keydown', (e) => { if (e.key !== 'Escape') e.stopPropagation(); }); // the tree's own keys (space, F, S) stay out of the text
  // Opened from someone's share link: whoever passes it on is that link's recipient, never its sender.
  const here = new URLSearchParams(location.search);
  const linkTo = (here.get('to') || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 20);
  const linkFrom = (here.get('from') || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 20);
  const ownName = () => { try { return localStorage.getItem('xtree.from') || ''; } catch (_) { return ''; } };
  let nameFixed = false;
  $('share').addEventListener('click', () => {
    if (nameFixed || !(here.has('to') || here.has('from'))) return;
    nameFixed = true;
    if (!ownName() && (from.value === linkFrom || !from.value)) from.value = linkTo;
  });
  $('share').addEventListener('click', () => { render(); setTimeout(() => { sync(); msg.textContent = ''; }, 0); });
  [to, from].forEach((f) => f && f.addEventListener('input', () => setTimeout(sync, 0)));

  // ---------- inside WeChat: friend's name, one tap, then WeChat's own forward menu ----------
  if (mode === 'wechat') {
    const el = (tag, cls) => { const n = document.createElement(tag); if (cls) n.className = cls; if (tag === 'button') n.type = 'button'; return n; };
    const form = el('div', 'wx-form'), go = el('button', 'wx-go');
    const signLine = el('p', 'wx-line'), sign = el('span'), signEdit = el('button');
    const wordLine = el('p', 'wx-line'), words = el('span'), wordNext = el('button'), wordEdit = el('button');
    signLine.append(sign, signEdit); wordLine.append(words, wordNext, wordEdit);
    [to, from].forEach((f) => { f.enterKeyHint = 'send'; });
    form.append(to, from, signLine, wordLine, wrap, go);
    (head || box).after(form);
    let editing = false;
    const asked = new Set(); // an empty name is pointed out once, then respected
    wx = { words, render() {
      to.placeholder = t('wxTo'); from.placeholder = t('wxFrom'); to.setAttribute('aria-label', t('wxTo')); from.setAttribute('aria-label', t('wxFrom'));
      from.hidden = !editing; signLine.hidden = editing;
      sign.textContent = t('wxSign') + '：' + from.value.trim();
      signEdit.textContent = wordEdit.textContent = t('edit'); wordNext.textContent = t('shuffle'); go.textContent = t('wxGo');
      wordLine.hidden = wrap.classList.contains('open');
    } };
    signEdit.addEventListener('click', () => { editing = true; wx.render(); from.focus(); from.select(); });
    wordNext.addEventListener('click', nextWords);
    wordEdit.addEventListener('click', () => { wrap.classList.add('open'); wx.render(); area.focus(); });
    const leave = () => {
      if (!to.value.trim() && !asked.has('to')) { asked.add('to'); msg.textContent = t('needTo'); to.focus(); return; }
      if (!from.value.trim() && !asked.has('from')) { asked.add('from'); msg.textContent = t('needFrom'); editing = true; wx.render(); from.focus(); return; }
      try { document.cookie = 'xshare=1; Path=/; Max-Age=120; SameSite=Lax' + (/(^|\.)xylabai\.com$/.test(location.hostname) ? '; Domain=.xylabai.com; Secure' : ''); } catch (_) {}
      location.href = cardLink(false); // a real page load, so the card carries this address and title
    };
    go.addEventListener('click', leave);
    [to, from].forEach((f) => f.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); leave(); } }));
    $('share').addEventListener('click', () => {
      if (sheet.hidden) return;
      asked.clear();
      editing = !from.value.trim();
      render();
      to.focus({ preventScroll: true });
    });
  }
  new MutationObserver(() => { if (body && !theirs) stockText = body.textContent; render(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  render();
})();
