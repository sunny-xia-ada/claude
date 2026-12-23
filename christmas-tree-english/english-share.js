/* English edition only (english.html): share the tree as a link.
   The address is tree.xylabai.com/e?to=&from=&msg=&c=. Its preview card names both people, and it opens
   the tree on a letter addressed to the friend. Phones get their own share sheet; everyone can copy the link. */
(() => {
  const EN = window.XTREE_EN, t = (k) => EN.share[k];
  const LINK = 'https://tree.xylabai.com/e', MSG_MAX = 240;
  const $ = (id) => document.getElementById(id);
  const sheet = $('shareSheet'), url = $('shareUrl'), to = $('shareTo'), from = $('shareFrom');
  const box = sheet.querySelector('.linkbox'), row = $('shareSend').closest('.row');
  const canShare = typeof navigator.share === 'function';

  // Fresh buttons, so the tree script's own send and copy handlers (which share the plain page) don't run here.
  const fresh = (id, text) => { const old = $(id), b = old.cloneNode(false); b.removeAttribute('data-i18n'); b.textContent = text; old.replaceWith(b); return b; };
  const send = fresh('shareSend', t('send')), copy = fresh('copyUrl', t('copy'));
  send.hidden = !canShare; row.classList.add('send-row'); box.before(row);
  const head = sheet.querySelector('h3'); head.removeAttribute('data-i18n'); head.textContent = t('head');
  const tip = document.createElement('p'); tip.className = 'note share-tip'; tip.textContent = t('tip');
  const msg = document.createElement('p'); msg.className = 'note share-msg'; msg.setAttribute('role', 'status');
  box.after(tip, msg);

  // the message, with suggestions to shuffle through; the sender's own words stay in the cycle
  const chars = (v) => Array.from(v || '');
  const cleanMsg = (v) => chars(String(v || '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/g, '')
    .split('\n').slice(0, 6).join('\n').replace(/\n{3,}/g, '\n\n').trim()).slice(0, MSG_MAX).join('').trim();
  const cleanName = (v) => (v || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 20);
  const wrap = document.createElement('div'); wrap.className = 'share-msgbox';
  const cap = document.createElement('label'); cap.htmlFor = 'shareMsg'; cap.textContent = t('msg');
  const suggest = document.createElement('button'); suggest.type = 'button'; suggest.className = 'share-shuffle'; suggest.textContent = t('shuffle');
  const capRow = document.createElement('span'); capRow.className = 'share-caprow'; capRow.append(cap, suggest);
  const area = document.createElement('textarea'); area.id = 'shareMsg'; area.rows = 3; area.autocomplete = 'off';
  const count = document.createElement('small'); count.className = 'share-count';
  wrap.append(capRow, area, count); sheet.querySelector('.names').after(wrap);

  // the friend's side: show the sender's own message in the letter, if the link carries one
  const here = new URLSearchParams(location.search), body = document.querySelector('#letter .lbody');
  const theirs = cleanMsg(here.get('msg'));
  area.placeholder = EN.ui.letter;
  if (theirs) { body.removeAttribute('data-i18n'); body.textContent = theirs; }

  const sync = () => {
    const u = new URL(LINK), a = cleanName(to.value), b = cleanName(from.value), m = cleanMsg(area.value), c = location.hash.slice(1);
    if (a) u.searchParams.set('to', a);
    if (b) u.searchParams.set('from', b);
    if (m) u.searchParams.set('msg', m);
    if (/^[A-Za-z]{1,24}$/.test(c)) u.searchParams.set('c', c);
    url.value = u.href;
    count.textContent = chars(area.value).length + ' / ' + MSG_MAX;
  };
  let own = '', turn = -1;
  suggest.addEventListener('click', () => {
    const cycle = own ? [own, ...EN.presets] : EN.presets;
    turn = (turn + 1) % cycle.length;
    if (cycle[turn] === area.value) turn = (turn + 1) % cycle.length;
    area.value = cycle[turn]; sync();
    msg.textContent = own && area.value === own ? t('backToMine') : '';
  });
  area.addEventListener('input', () => {
    const a = chars(area.value); if (a.length > MSG_MAX) area.value = a.slice(0, MSG_MAX).join('');
    own = area.value.trim() ? area.value : ''; turn = -1; msg.textContent = ''; sync();
  });
  [to, from].forEach((f) => f.addEventListener('input', () => setTimeout(() => { msg.textContent = ''; sync(); }, 0)));

  async function copyLink() {
    sync(); const link = url.value; let ok = false;
    try { await navigator.clipboard.writeText(link); ok = true; } catch (_) { /* older browser: try the selection way */ }
    if (!ok) { url.focus(); url.select(); url.setSelectionRange(0, link.length); try { ok = document.execCommand('copy'); } catch (_) {} }
    msg.textContent = t(ok ? 'copied' : 'manual');
  }
  copy.addEventListener('click', copyLink);
  send.addEventListener('click', async () => {
    sync();
    try { await navigator.share({ url: url.value }); msg.textContent = ''; }
    catch (err) { if (err && err.name === 'AbortError') msg.textContent = t('cancel'); else await copyLink(); }
  });

  // Opened from someone's link: whoever passes it on is that link's recipient, never its sender.
  let nameFixed = false;
  $('share').addEventListener('click', () => {
    if (!nameFixed && (here.has('to') || here.has('from'))) {
      nameFixed = true;
      let saved = ''; try { saved = localStorage.getItem('xtree.from') || ''; } catch (_) {}
      if (!saved && (!from.value || from.value === cleanName(here.get('from')))) from.value = cleanName(here.get('to'));
    }
    send.hidden = !canShare;
    setTimeout(() => { msg.textContent = ''; sync(); }, 0);
  });
  sync();
})();
