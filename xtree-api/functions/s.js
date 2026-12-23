// Share address for the Chinese Christmas tree: /s?to=<recipient>&from=<sender>&msg=<blessing>&c=<colour>
// (or /s?p=<base64url> with the same fields, a shorter form for QR codes)
// Answers with a small page whose title (and og/twitter title) names sender and recipient, so a
// WeChat link card reads <sender>送<recipient>一个圣诞🎄祝福, then sends the visitor on to the tree.
// With l=en the same page is written in English and leads to english.html, the English edition.
// The destination is fixed; names and the blessing are cleaned, shortened, escaped and never stored.

const ZH = {
  lang: 'zh-CN',
  tree: 'https://xylabai.com/christmas-tree/chinese.html',
  image: 'https://xylabai.com/christmas-tree/christmas-og.jpg',
  desc: '梅梢栖雀，松间灯火。轻触树上的中国结，拆开一份圣诞祝福。',
  title: (to, from) => `${from}送${to || '你'}一个圣诞🎄祝福`, // e.g. Yidan送小明一个圣诞🎄祝福
  by: (from) => (from ? `来自 ${from} · ` : ''),
  open: '打开圣诞树',
  font: '"Songti SC","STSong","Noto Serif CJK SC",serif',
  spacing: '.08em',
  msgMax: 120,
};
const ENGLISH = {
  lang: 'en',
  tree: 'https://xylabai.com/christmas-tree/english.html',
  image: 'https://xylabai.com/christmas-tree/christmas-og-en.jpg',
  desc: 'Songbirds on the plum branches, lamplight in the pines. Tap a red ornament to open a Christmas wish.',
  title: (to, from) => `A Christmas wish${to ? ' for ' + to : from ? '' : ' for you'}${from ? ' from ' + from : ''} 🎄`, // same words as cardTitle in english.js
  by: () => '',
  open: 'Open the tree',
  font: 'Georgia,"Times New Roman",serif',
  spacing: '0',
  msgMax: 240,
};

const clip = (v) => String(v || '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/g, '').trim().slice(0, 20);
// The sender's own blessing: line breaks and emoji kept, at most 120 characters (240 in English) and 6 lines.
const clipMsg = (v, max) => {
  const t = String(v || '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/g, '')
    .split('\n').slice(0, 6).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  return Array.from(t).slice(0, max).join('').trim();
};
// Shown only to the sender (the address carries hold=1, which the forwarded card's address doesn't).
const HOLD_TIP = `<div class="wx" aria-hidden="true"><svg viewBox="0 0 92 110" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 104 C 20 60, 44 30, 74 12"/><path d="M52 10 L 76 10 L 72 34"/></svg><b>转发给朋友</b><small>点右上角「⋯」</small></div>
  <p class="tip">要发给朋友：点右上角「⋯」，选「转发给朋友」，对方收到的就是这张卡片，点开直接看到圣诞树。</p>
  <p class="not-wx">这一步要在微信里做：把这个链接发到微信「文件传输助手」，在微信里点开，再点右上角「⋯」→「转发给朋友」。</p>`;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export async function onRequestGet({ request }) {
  const q = new URL(request.url).searchParams;
  // Short form for QR codes: p = base64url(UTF-8 of to␟from␟msg␟colour), same fields, nothing stored.
  if (q.get('p') && !q.get('to') && !q.get('from') && !q.get('msg')) {
    try {
      const b = atob(q.get('p').replace(/-/g, '+').replace(/_/g, '/').replace(/[^A-Za-z0-9+/]/g, ''));
      const parts = new TextDecoder().decode(Uint8Array.from(b, (c) => c.charCodeAt(0))).split('\u001f');
      ['to', 'from', 'msg', 'c'].forEach((k, i) => { if (parts[i]) q.set(k, parts[i]); });
    } catch (_) { /* a broken code opens the tree without names */ }
  }
  const en = q.get('l') === 'en', E = en ? ENGLISH : ZH;
  const to = clip(q.get('to')), from = clip(q.get('from')), msg = clipMsg(q.get('msg'), E.msgMax);
  const colour = /^[A-Za-z]{1,24}$/.test(q.get('c') || '') ? q.get('c') : '';
  const hold = !en && q.get('hold') === '1'; // the sender's own copy: stay here so WeChat's ⋯ forward carries this title

  const dest = new URL(E.tree);
  if (to) dest.searchParams.set('to', to);
  if (from) dest.searchParams.set('from', from);
  if (msg) dest.searchParams.set('msg', msg);
  if (colour) dest.hash = colour;
  const self = new URL('/s', request.url);
  if (to) self.searchParams.set('to', to);
  if (from) self.searchParams.set('from', from);
  if (msg) self.searchParams.set('msg', msg);
  if (colour) self.searchParams.set('c', colour);
  if (en) self.searchParams.set('l', 'en');

  const title = E.title(to, from);
  const by = E.by(from);
  const go = JSON.stringify(dest.href).replace(/</g, '\\u003c');
  const html = `<!DOCTYPE html>
<html lang="${E.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<title>${esc(title)}</title>
<meta name="description" content="${esc(E.desc)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="XYLab">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(E.desc)}">
<meta property="og:url" content="${esc(self.href)}">
<meta property="og:image" content="${E.image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(E.desc)}">
<meta name="twitter:image" content="${E.image}">
<style>
html,body{margin:0;min-height:100%;background:#85654f;color:#553529;font:16px/1.6 ${E.font}}
main{max-width:420px;margin:0 auto;padding:max(28px,env(safe-area-inset-top)) 20px 32px;text-align:center}
.card{background:#faefdb;border:1px solid #976b43;box-shadow:0 0 0 4px #faefdb,0 0 0 5px #b48a5f;padding:20px 18px 22px}
img{display:block;width:100%;height:auto;margin:0 0 14px}
h1{margin:0 0 4px;font-size:22px;color:#8e2b20;letter-spacing:${E.spacing}}
p{margin:0 0 14px;font-size:14px;color:#774d39}
a.go{display:inline-block;background:#aa3a29;color:#fff3db;text-decoration:none;padding:10px 26px;letter-spacing:${en ? '.02em' : '.12em'};border:1px solid #a13123}
.tip{margin:16px 0 0;font-size:13px;color:#fdf1dd}
.wx{position:fixed;top:0;right:8px;z-index:9;display:none;flex-direction:column;align-items:flex-end;pointer-events:none;color:#fff3db;text-align:right}
.wx svg{width:92px;height:110px;margin-right:6px;filter:drop-shadow(0 2px 6px rgba(40,20,10,.6))}
.wx b{display:block;font-size:24px;letter-spacing:.08em;margin:-6px 10px 0 0;text-shadow:0 2px 8px rgba(40,20,10,.7)}
.wx small{display:block;font-size:14px;margin:4px 10px 0 0;text-shadow:0 1px 6px rgba(40,20,10,.7)}
.in-wx .wx{display:flex}
.in-wx main{padding-top:150px}
.not-wx{display:none;margin:16px 0 0;font-size:13px;color:#fdf1dd}
.out-wx .not-wx{display:block}
</style>
</head>
<body>
<main>
  <div class="card">
    <img src="${E.image}" alt="">
    <h1>${esc(title)}</h1>
    <p>${esc(by)}${esc(E.desc)}</p>
    <a class="go" href="${esc(dest.href)}">${E.open}</a>
  </div>
  ${hold ? HOLD_TIP : ''}
</main>
<script>
(function () {
  var hold = ${hold ? 'true' : 'false'};
  if (hold) { document.documentElement.className = /MicroMessenger/i.test(navigator.userAgent) ? 'in-wx' : 'out-wx'; try { history.replaceState(null, '', ${JSON.stringify(self.href).replace(/</g, '\\u003c')}); } catch (e) {} return; }
  location.replace(${go});
})();
</script>
</body>
</html>`;
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=300', 'Referrer-Policy': 'no-referrer' } });
}
