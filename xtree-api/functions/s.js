// Share address for the Chinese Christmas tree: /s?to=<recipient>&from=<sender>&msg=<blessing>&c=<colour>
// (or /s?p=<base64url> with the same fields, a shorter form for QR codes)
// Answers with a small page whose title (and og/twitter title) names sender and recipient, so a
// WeChat link card reads <sender>送<recipient>一个圣诞🎄祝福, then sends the visitor on to the tree.
// The sender, coming from the code in the tree's share form inside WeChat, stays on this page instead and sees an arrow to
// WeChat's own forward menu. The form marks the sender with a short-lived cookie (xshare), never in the address,
// because WeChat on iPhone forwards the address exactly as the page was opened.
// The destination is fixed; names and the blessing are cleaned, shortened, escaped and never stored.

const TREE = 'https://xylabai.com/christmas-tree/chinese.html';
const IMAGE = 'https://xylabai.com/christmas-tree/christmas-og.jpg';
const THUMB = 'https://xylabai.com/christmas-tree/card-thumb.jpg'; // square, for WeChat's small card picture
const DESC = '梅梢栖雀，松间灯火。轻触树上的中国结，拆开一份圣诞祝福。';

const clip = (v) => String(v || '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/g, '').trim().slice(0, 20);
// The sender's own blessing: line breaks and emoji kept, at most 120 characters and 6 lines.
const MSG_MAX = 120;
const clipMsg = (v) => {
  const t = String(v || '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/g, '')
    .split('\n').slice(0, 6).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  return Array.from(t).slice(0, MSG_MAX).join('').trim();
};
// Shown only to the sender (the address carries hold=1, which the forwarded card's address doesn't).
const HOLD_TIP = `<div class="wx" aria-hidden="true"><svg viewBox="0 0 92 110" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 104 C 20 60, 44 30, 74 12"/><path d="M52 10 L 76 10 L 72 34"/></svg><b>转发给朋友</b><small>点右上角「⋯」</small></div>
  <p class="tip">要发给朋友：点右上角「⋯」，选「转发给朋友」，对方收到的就是这张卡片，点开直接看到圣诞树。</p>
  <p class="not-wx">这一步要在微信里做：把这个链接发到微信「文件传输助手」，在微信里点开，再点右上角「⋯」→「转发给朋友」。</p>`;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export async function onRequestGet({ request }) {
  const q = new URL(request.url).searchParams;
  // Short form for QR codes: p = base64url(UTF-8 of to␟from␟msg␟colour), same fields, nothing stored.
  // WeChat may add from=singlemessage and the like to an address it forwards: that is never a sender's name.
  if (/^(singlemessage|groupmessage|timeline)$/.test(q.get('from') || '')) q.delete('from');
  if (q.get('p') && !q.get('to') && !q.get('from') && !q.get('msg')) {
    try {
      const b = atob(q.get('p').replace(/-/g, '+').replace(/_/g, '/').replace(/[^A-Za-z0-9+/]/g, ''));
      const parts = new TextDecoder().decode(Uint8Array.from(b, (c) => c.charCodeAt(0))).split('\u001f');
      ['to', 'from', 'msg', 'c'].forEach((k, i) => { if (parts[i]) q.set(k, parts[i]); });
    } catch (_) { /* a broken code opens the tree without names */ }
  }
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
<meta property="og:image" content="${THUMB}">
<meta property="og:image:width" content="500">
<meta property="og:image:height" content="500">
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
.wx{position:fixed;top:0;right:8px;z-index:9;display:none;flex-direction:column;align-items:flex-end;pointer-events:none;color:#fff3db;text-align:right}
.wx svg{width:92px;height:110px;margin-right:6px;filter:drop-shadow(0 2px 6px rgba(40,20,10,.6))}
.wx b{display:block;font-size:24px;letter-spacing:.08em;margin:-6px 10px 0 0;text-shadow:0 2px 8px rgba(40,20,10,.7)}
.wx small{display:block;font-size:14px;margin:4px 10px 0 0;text-shadow:0 1px 6px rgba(40,20,10,.7)}
.in-wx .wx{display:flex}
.in-wx main{padding-top:150px}
.not-wx{display:none;margin:16px 0 0;font-size:13px;color:#fdf1dd}
.out-wx .not-wx{display:block}
.first{height:0;overflow:hidden}
.send{display:none}
.is-sender{height:100%;background:#bb9169}
.is-sender body{height:100%;background:linear-gradient(#4b3020 0,#5d3f2a 42%,#bb9169 74%)}
.is-sender main{display:none}
.is-sender .send{display:flex;flex-direction:column;box-sizing:border-box;min-height:100%;max-width:480px;margin:0 auto;padding:max(8px,env(safe-area-inset-top)) 20px max(20px,env(safe-area-inset-bottom));color:#fff3db}
.send .arrow{align-self:flex-end;width:120px;height:128px;margin-right:2px;color:#ffd98c;animation:nudge 1.3s ease-in-out infinite}
@keyframes nudge{50%{transform:translate(7px,-9px)}}
@media(prefers-reduced-motion:reduce){.send .arrow{animation:none}}
.send ol{list-style:none;margin:2px 0 0;padding:0;font-size:25px;line-height:1.35;letter-spacing:.04em}
.send li{display:flex;align-items:center;gap:12px;margin:0 0 16px}
.send li i{flex:none;width:36px;height:36px;border-radius:50%;background:#aa3a29;font:600 20px/36px "Songti SC","STSong",serif;text-align:center}
.send .dots{display:inline-flex;gap:5px;vertical-align:middle;margin:0 4px;padding:9px 11px;border:1.5px solid currentColor;border-radius:99px}
.send .dots u{width:6px;height:6px;border-radius:50%;background:currentColor}
.send .cap{margin:26px 0 8px;font-size:14px;color:#e5c9a4}
.send .mock{display:flex;gap:12px;background:#fffaf1;color:#3d271c;padding:14px;border-radius:6px;text-align:left}
.send .mock div{flex:1;min-width:0}
.send .mock b{display:block;font-size:17px;line-height:1.4;font-weight:600;overflow-wrap:anywhere}
.send .mock small{display:block;margin-top:4px;font-size:12px;line-height:1.5;color:#8a6a55}
.send .mock img{flex:none;width:60px;height:60px;margin:0;align-self:flex-end}
.send .art{display:block;width:100%;max-width:400px;margin:auto auto 0;padding-top:28px}
.send .back{margin:4px auto 0;padding:14px 18px;color:#553529;font-size:14px;text-decoration:none}
</style>
<script>
// Is this the sender (just came from the share form), or a friend opening the card?
(function () {
  var s = false;
  var mine = (document.cookie.match(/(?:^|; )xshare=([^;]*)/) || [])[1], p = (location.href.match(/(?:[?&]p=|\\/c\\/)([\\w-]+)/) || [])[1];
  try { if (mine && (mine === '1' || mine === p)) { s = true; document.cookie = 'xshare=; Path=/; Max-Age=0; SameSite=Lax; Domain=.xylabai.com; Secure'; document.cookie = 'xshare=; Path=/; Max-Age=0; SameSite=Lax'; } } catch (e) {}
  if (/^https:\\/\\/(www\\.)?xylabai\\.com(\\/|$)/.test(document.referrer)) s = true;
  try { if (s) sessionStorage.setItem('xshare', location.href); else s = sessionStorage.getItem('xshare') === location.href; } catch (e) {} // still the sender after a reload
  if (s && !${hold}) document.documentElement.className = 'is-sender';
})();
</script>
</head>
<body>
<div class="first" aria-hidden="true"><img src="${THUMB}" width="300" height="300" alt=""></div>
<section class="send">
  <svg class="arrow" viewBox="0 0 120 128" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 120C18 74 46 36 98 16"/><path d="M66 10l36 4-14 34"/></svg>
  <ol>
    <li><i>1</i><span>点右上角<span class="dots" role="img" aria-label="⋯"><u></u><u></u><u></u></span></span></li>
    <li><i>2</i><span>选「转发给朋友」</span></li>
  </ol>
  <p class="cap">${esc(to || '朋友')}会收到这张卡片，点开就是圣诞树</p>
  <div class="mock"><div><b>${esc(title)}</b><small>${esc(DESC)}</small></div><img src="${THUMB}" alt=""></div>
  <img class="art" src="https://xylabai.com/christmas-tree/sleigh-gongbi.webp" alt="">
  <a class="back" href="${TREE}">返回圣诞树</a>
</section>
<main>
  <div class="card">
    <img src="${IMAGE}" alt="">
    <h1>${esc(title)}</h1>
    <p>${esc(by)}${esc(DESC)}</p>
    <a class="go" href="${esc(dest.href)}">打开圣诞树</a>
  </div>
  ${hold ? HOLD_TIP : ''}
</main>
<script>
(function () {
  var hold = ${hold ? 'true' : 'false'};
  if (document.documentElement.className === 'is-sender') {
    document.querySelector('.back').addEventListener('click', function (e) { if (history.length > 1) { e.preventDefault(); history.back(); } });
    return;
  }
  if (hold) { document.documentElement.className = /MicroMessenger/i.test(navigator.userAgent) ? 'in-wx' : 'out-wx'; try { history.replaceState(null, '', ${JSON.stringify(self.href).replace(/</g, '\\u003c')}); } catch (e) {} return; }
  location.replace(${go});
})();
</script>
</body>
</html>`;
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=300', 'Referrer-Policy': 'no-referrer' } });
}
