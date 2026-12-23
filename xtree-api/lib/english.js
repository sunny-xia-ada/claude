// Share page of the English edition (english.html). Used only by functions/e/; the Chinese edition has its own s.js and c/.
// A small page whose title and og/twitter tags name sender and recipient, so the link shows an English
// preview card on X, LinkedIn and in messaging apps. It then sends the visitor on to the tree.
const TREE = 'https://xylabai.com/christmas-tree/english.html';
const IMAGE = 'https://xylabai.com/christmas-tree/christmas-og-en.jpg';
const ALT = 'Merry Christmas: Santa waves from a carved golden sleigh pulled by two spotted deer, painted in a classical Chinese style.';
const DESC = 'Songbirds on the plum branches, lamplight in the pines. Tap a red ornament to open a Christmas wish.';
const MSG_MAX = 240;

const clip = (v) => String(v || '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/g, '').trim().slice(0, 20);
const clipMsg = (v) => {
  const t = String(v || '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/g, '')
    .split('\n').slice(0, 6).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  return Array.from(t).slice(0, MSG_MAX).join('').trim();
};
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// self: the address of this page without a query; fields: to, from, msg, c (all optional)
export function englishPage(self, fields = {}, keepQuery = true) {
  const to = clip(fields.to), from = clip(fields.from), msg = clipMsg(fields.msg);
  const colour = /^[A-Za-z]{1,24}$/.test(fields.c || '') ? fields.c : '';
  const dest = new URL(TREE), own = new URL(self);
  for (const [k, v] of [['to', to], ['from', from], ['msg', msg]]) if (v) { dest.searchParams.set(k, v); if (keepQuery) own.searchParams.set(k, v); }
  if (colour) { dest.hash = colour; if (keepQuery) own.searchParams.set('c', colour); }
  const title = `A Christmas wish${to ? ' for ' + to : from ? '' : ' for you'}${from ? ' from ' + from : ''} 🎄`;
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(DESC)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="XYLab">
<meta property="og:locale" content="en_US">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(DESC)}">
<meta property="og:url" content="${esc(own.href)}">
<meta property="og:image" content="${IMAGE}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(ALT)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(DESC)}">
<meta name="twitter:image" content="${IMAGE}">
<meta name="twitter:image:alt" content="${esc(ALT)}">
<style>
html,body{margin:0;min-height:100%;background:#85654f;color:#553529;font:17px/1.5 Georgia,"Times New Roman",serif}
main{max-width:420px;margin:0 auto;padding:max(28px,env(safe-area-inset-top)) 20px 32px;text-align:center}
.card{background:#faefdb;border:1px solid #976b43;box-shadow:0 0 0 4px #faefdb,0 0 0 5px #b48a5f;padding:20px 18px 22px}
img{display:block;width:100%;height:auto;margin:0 0 14px}
h1{margin:0 0 6px;font-size:22px;color:#8e2b20}
p{margin:0 0 14px;font-size:15px;color:#774d39}
a{display:inline-block;background:#aa3a29;color:#fff3db;text-decoration:none;padding:10px 26px;border:1px solid #a13123}
</style>
</head>
<body>
<main><div class="card"><img src="${IMAGE}" alt="${esc(ALT)}"><h1>${esc(title)}</h1><p>${esc(DESC)}</p><a href="${esc(dest.href)}">Open the tree</a></div></main>
<script>location.replace(${JSON.stringify(dest.href).replace(/</g, '\\u003c')});</script>
</body>
</html>`;
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=300', 'Referrer-Policy': 'no-referrer' } });
}
