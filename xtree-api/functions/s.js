// Share address for the Chinese Christmas tree: /s?to=<recipient>&from=<sender>&msg=<blessing>&c=<colour>
// Answers with a small page whose title (and og/twitter title) names sender and recipient, so a
// WeChat link card reads <sender>送<recipient>一个圣诞🎄祝福, then sends the visitor on to the tree.
// The destination is fixed; names and the blessing are cleaned, shortened, escaped and never stored.

const TREE = 'https://xylabai.com/christmas-tree/chinese.html';
const IMAGE = 'https://xylabai.com/christmas-tree/christmas-og.jpg';
const DESC = '梅梢栖雀，松间灯火。轻触树上的中国结，拆开一份圣诞祝福。';

const clip = (v) => String(v || '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/g, '').trim().slice(0, 20);
// The sender's own blessing: line breaks and emoji kept, at most 120 characters and 6 lines.
const MSG_MAX = 120;
const clipMsg = (v) => {
  const t = String(v || '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/g, '')
    .split('\n').slice(0, 6).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  return Array.from(t).slice(0, MSG_MAX).join('').trim();
};
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export async function onRequestGet({ request }) {
  const q = new URL(request.url).searchParams;
  const to = clip(q.get('to')), from = clip(q.get('from')), msg = clipMsg(q.get('msg'));
  const colour = /^[A-Za-z]{1,24}$/.test(q.get('c') || '') ? q.get('c') : '';
  const hold = q.get('hold') === '1'; // the sender's own copy: stay here so WeChat's ⋯ forward carries this title

  const dest = new URL(TREE);
  if (to) dest.searchParams.set('to', to);
  if (from) dest.searchParams.set('from', from);
  if (msg) dest.searchParams.set('msg', msg);
  if (colour) dest.hash = colour;
  const self = new URL('/s', request.url);
  if (to) self.searchParams.set('to', to);
  if (from) self.searchParams.set('from', from);
  if (msg) self.searchParams.set('msg', msg);
  if (colour) self.searchParams.set('c', colour);

  const title = `${from}送${to || '你'}一个圣诞🎄祝福`; // e.g. Yidan送小明一个圣诞🎄祝福
  const by = from ? `来自 ${from} · ` : '';
  const go = JSON.stringify(dest.href).replace(/</g, '\\u003c');
  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<title>${esc(title)}</title>
<meta name="description" content="${esc(DESC)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="XYLab">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(DESC)}">
<meta property="og:url" content="${esc(self.href)}">
<meta property="og:image" content="${IMAGE}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(DESC)}">
<meta name="twitter:image" content="${IMAGE}">
<style>
html,body{margin:0;min-height:100%;background:#85654f;color:#553529;font:16px/1.6 "Songti SC","STSong","Noto Serif CJK SC",serif}
main{max-width:420px;margin:0 auto;padding:max(28px,env(safe-area-inset-top)) 20px 32px;text-align:center}
.card{background:#faefdb;border:1px solid #976b43;box-shadow:0 0 0 4px #faefdb,0 0 0 5px #b48a5f;padding:20px 18px 22px}
img{display:block;width:100%;height:auto;margin:0 0 14px}
h1{margin:0 0 4px;font-size:22px;color:#8e2b20;letter-spacing:.08em}
p{margin:0 0 14px;font-size:14px;color:#774d39}
a.go{display:inline-block;background:#aa3a29;color:#fff3db;text-decoration:none;padding:10px 26px;letter-spacing:.12em;border:1px solid #a13123}
.tip{margin:16px 0 0;font-size:13px;color:#fdf1dd}
</style>
</head>
<body>
<main>
  <div class="card">
    <img src="${IMAGE}" alt="">
    <h1>${esc(title)}</h1>
    <p>${esc(by)}${esc(DESC)}</p>
    <a class="go" href="${esc(dest.href)}">打开圣诞树</a>
  </div>
  ${hold ? '<p class="tip">要发给朋友：点右上角「⋯」，选「转发给朋友」，对方收到的就是这张卡片。</p>' : ''}
</main>
<script>
(function () {
  var hold = ${hold ? 'true' : 'false'};
  if (hold) { try { history.replaceState(null, '', ${JSON.stringify(self.href).replace(/</g, '\\u003c')}); } catch (e) {} return; }
  location.replace(${go});
})();
</script>
</body>
</html>`;
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=300', 'Referrer-Policy': 'no-referrer' } });
}
