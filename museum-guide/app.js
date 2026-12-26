{
const $ = id => document.getElementById(id);
const G = window.GUIDE;                         // content lives in guide.js
const home = $('home'), view = $('view'), au = $('au');
const quick = {ago: false, rom: false};
const store = {};                               // path -> blob: URL, so sound and pictures survive a lost signal
const url = p => store[p] || p;
const clip = (m, s, l) => `audio/${m.id}-${s.id}-${l}.mp3`;
let now = null;                                 // what the player holds: {m, s, l}
let scrollBack = 0;

/* ---------- keep one museum's files in memory ---------- */
const jobs = {};
function keep(m) {
  if (jobs[m.id]) return showKept(m);
  const list = [m.hero, ...m.stops.filter(s => s.img).map(s => s.img), ...m.stops.flatMap(s => [clip(m, s, 'zh'), clip(m, s, 'en')])];
  const job = jobs[m.id] = {list: [...new Set(list)], done: 0, failed: false, running: false};
  run(m, job);
}
async function run(m, job) {
  if (job.running) return;
  job.running = true; job.failed = false; showKept(m);
  for (const p of job.list) {
    if (store[p]) continue;
    try {
      const r = await fetch(p);
      if (!r.ok) throw new Error(r.status);
      store[p] = URL.createObjectURL(await r.blob());
      job.done++; showKept(m);
    } catch { job.failed = true; break; }
  }
  job.running = false; showKept(m);
}
function showKept(m) {
  const el = $('kept'), job = jobs[m.id];
  if (!el || !job || el.dataset.id !== m.id) return;
  const all = job.list.length;
  el.querySelector('p').textContent = job.done === all
    ? '语音和图片都存好了。这个页面别关，馆里没信号也能听。'
    : job.failed ? `存到 ${job.done}/${all} 断了，没存到的需要网络。`
    : `正在存语音和图片，${job.done}/${all}。存完以后，馆里没信号也能听。`;
  el.querySelector('button').hidden = !(job.failed && job.done < all);
}
addEventListener('online', () => { for (const m of G) if (jobs[m.id]?.failed) run(m, jobs[m.id]); });

/* ---------- search ---------- */
const norm = t => t.toLowerCase().replace(/[\s·・,，.。'’()（）-]/g, '');
function search() {
  const raw = $('q').value.trim(), q = norm(raw);
  let hits = 0;
  for (const t of document.querySelectorAll('.tile')) {
    const m = G.find(x => x.id === t.dataset.id);
    const words = raw.toLowerCase().split(/[^a-z]+/);
    // Part of a name is enough; a longer phrase counts only if it holds a whole museum name ("大英博物馆" must not find ROM).
    const ok = !q || words.includes(m.code.toLowerCase()) || [m.code, m.zh, m.en, ...m.alias].some(a => {
      a = norm(a);
      return a.includes(q) && q !== '馆' || (a.length > 5 && /馆|museum|gallery/.test(a) && q.includes(a));
    });
    t.hidden = !ok; hits += ok;
  }
  $('none').hidden = !!hits;
  if (!hits) {
    $('none').textContent = `「${raw}」还没有做进来。现在只有 AGO 和 ROM 这两座。`;
  }
}
$('q').addEventListener('input', search);
$('q').addEventListener('keydown', e => {
  if (e.key !== 'Enter' || e.isComposing) return;
  const left = [...document.querySelectorAll('.tile')].filter(t => !t.hidden);
  if (left.length === 1) location.hash = left[0].getAttribute('href'); else $('q').blur();
});

/* ---------- figures: each one helps you look, none copies the work ---------- */
const FIG = {
  height: () => `<svg viewBox="0 0 400 250" role="img" aria-label="雕像高 2.74 米，旁边是 1.7 米的人">
    <path d="M10 225H390" stroke="var(--line)" stroke-width="3"/>
    <path d="M110 225V45a28 28 0 0 1 56 0V225Z" fill="var(--wood,var(--acc))"/><path d="M250 225V111a22 22 0 0 1 44 0V225Z" fill="var(--acc)"/>
    <path d="M60 17H345" stroke="var(--soft)" stroke-dasharray="4 5"/><path d="M200 89H345" stroke="var(--soft)" stroke-dasharray="4 5"/>
    <text x="138" y="244" text-anchor="middle">雕像 2.74 米</text><text x="272" y="244" text-anchor="middle">1.7 米的人</text></svg>`,
  size: () => `<svg viewBox="0 0 400 270" role="img" aria-label="画的实际尺寸和 A4 纸对比">
    <rect x="51" y="18" width="297" height="210" fill="var(--bg)" stroke="var(--soft)" stroke-dasharray="5 5"/>
    <rect x="73" y="36" width="253" height="173" fill="var(--wood,var(--acc))"/>
    <text x="200" y="118" text-anchor="middle" style="fill:#fff;font-size:17px;font-weight:700">画，25.3 × 17.3 厘米</text>
    <text x="200" y="254" text-anchor="middle">外框是一张 A4 纸</text></svg>`,
  panels: () => { const c = ['#e9c23f', '#dda83c', '#cc8a36', '#b46a34', '#b0632f', '#a85a2b'];
    return `<svg viewBox="0 0 400 150" role="img" aria-label="六块画板的底色从黄变到铜色">${c.map((f, i) => `<rect x="${8 + i * 65}" y="18" width="59" height="72" fill="${f}"/><text x="${37.5 + i * 65}" y="112" text-anchor="middle">${i + 1}</text>`).join('')}<text x="200" y="140" text-anchor="middle">底色从黄走到铜，颜色为示意</text></svg>`; },
  orbit: () => `<svg viewBox="0 0 400 270" role="img" aria-label="绕着雕塑走一圈">
    <ellipse cx="200" cy="122" rx="150" ry="92" fill="none" stroke="var(--acc)" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round"/>
    ${[...Array(8)].map((_, i) => { const a = i * Math.PI / 4 - .4; return `<circle cx="${200 + 150 * Math.cos(a)}" cy="${122 + 92 * Math.sin(a)}" r="${i ? 8 : 13}" fill="${i ? 'var(--acc)' : 'var(--wood,var(--ink))'}"/>`; }).join('')}
    <path d="M150 150c-10-46 22-72 52-66 34 6 60 26 50 62-8 26-90 34-102 4Z" fill="var(--bg)" stroke="var(--soft)" stroke-width="2"/><ellipse cx="204" cy="126" rx="19" ry="15" fill="var(--field)" stroke="var(--soft)" stroke-width="2"/>
    <text x="200" y="256" text-anchor="middle">绕一圈，至少停八次</text></svg>`,
  crest: () => `<svg viewBox="0 0 400 250" role="img" aria-label="副栉龙头冠里的空气路线：从鼻孔到冠顶再折回">
    <path d="M28 176c18-28 44-40 78-52 40-14 66-28 108-54 44-28 92-50 126-48 22 2 24 18 4 28-40 18-78 44-108 74-14 14-14 34-22 50-10 20-34 24-58 20-36-6-76 6-104 6-20 0-32-10-24-24Z" fill="var(--soft)" opacity=".38"/>
    <circle cx="176" cy="142" r="13" fill="var(--bg)"/>
    <path d="M52 166C120 126 210 100 330 38c14-6 14 6 2 13C250 92 214 116 196 172" fill="none" stroke="var(--acc)" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 11"/>
    <path d="M190 160l5 20 12-16Z" fill="var(--acc)"/>
    <text x="26" y="152">鼻孔</text><text x="392" y="118" text-anchor="end">冠顶，气在这里折回</text><text x="200" y="238" text-anchor="middle">点线是空气走的路，示意图</text></svg>`,
  gem: () => `<svg viewBox="0 0 400 260" role="img" aria-label="白光穿过宝石后散成彩虹色">
    <path d="M10 62L150 106" stroke="#fff" stroke-width="7"/>
    <path d="M150 62h104l40 46-92 104-92-104Z" fill="#8f979f"/><path d="M150 62h104l-22 46h-60Z" fill="#eef2f5"/><path d="M110 108l40-46 22 46ZM294 108l-40-46-22 46Z" fill="#c4ccd3"/><path d="M172 108h60l-30 104Z" fill="#d9dfe4"/><path d="M110 108h62l30 104Z" fill="#a8b1b9"/>
    ${['#ff5b45', '#ff9a3d', '#ffd84a', '#69c98a', '#4fa9e8', '#8d7be0'].map((c, i) => `<path d="M${246 + i * 2} ${150 + i * 3}L392 ${132 + i * 20}" stroke="${c}" stroke-width="7"/>`).join('')}
    <text x="14" y="50">白光</text><text x="200" y="246" text-anchor="middle">挪半步，跳出来的颜色就不一样</text></svg>`
};

/* ---------- museum page ---------- */
const route = m => quick[m.id] ? m.stops.filter(s => m.quick.includes(s.id)) : m.stops;
function plan(m) {
  const H = 62, top = 12, L = m.levels, W = 360, X = x => 62 + x / 100 * 284;
  const Y = l => top + L.findIndex(a => a[0] === l) * H + 34;
  const on = route(m), pts = on.map(s => [X(s.x), Y(s.level)]);
  const line = pts.map((p, i) => {
    if (!i) return `M${p}`;
    if (m.id === 'rom') return `L${p}`;
    const o = pts[i - 1], mid = (o[1] + p[1]) / 2, bend = o[1] === p[1] ? -20 : 0;
    return `C${o[0]} ${mid + bend} ${p[0]} ${mid + bend} ${p}`;
  }).join('');
  return `<svg viewBox="0 0 ${W} ${top + L.length * H + 24}" role="img" aria-label="参观路线示意图，分楼层">
   ${L.map((l, i) => { const y = top + i * H; return (m.id === 'rom' ? `<path d="M52 ${y + 6}L${W - 4} ${y}V${y + H - 10}L52 ${y + H - 6}Z" fill="var(--field)"/>` : `<rect x="52" y="${y}" width="${W - 56}" height="${H - 8}" rx="26" fill="var(--field)"/>`) + `<text x="0" y="${y + 36}" style="font-size:14px;fill:var(--ink)">${l[1]}</text>`; }).join('')}
   <path d="${line}" fill="none" stroke="${m.id === 'ago' ? 'var(--wood)' : 'var(--ink)'}" stroke-width="3" stroke-linejoin="round"/>
   ${on.map((s, i) => `<g><circle cx="${pts[i][0]}" cy="${pts[i][1]}" r="13" fill="var(--acc)"/><text class="n" x="${pts[i][0]}" y="${pts[i][1] + 5}">${i + 1}</text></g>`).join('')}
   <text x="56" y="${top + L.length * H + 14}">${m.ends[0]}</text><text x="${W - 4}" y="${top + L.length * H + 14}" text-anchor="end">${m.ends[1]}</text></svg>`;
}
const wk = '日一二三四五六';
const dayName = d => { const [y, mo, da] = d.split('-').map(Number); return `${mo}月${da}日 周${wk[new Date(y, mo - 1, da).getDay()]}`; };
function toronto() {
  try {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {timeZone: 'America/Toronto', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'}).formatToParts(new Date()).map(a => [a.type, a.value]));
    return {d: `${p.year}-${p.month}-${p.day}`, t: `${p.hour}:${p.minute}`};
  } catch { return {d: '', t: ''}; }
}
function hours(m) {
  const n = toronto(), day = m.hours.find(h => h[0] === n.d && n.t < h[2]) || m.hours.find(h => h[0] > n.d);
  if (!day) return `<p>假期时间表已经过期，请以官网为准。</p>`;
  const today = day[0] === n.d;
  return `<p>${today ? '今天' : dayName(day[0])}开放</p><p class="now">${day[1]} – ${day[2]}</p>
   <ul class="days">${m.hours.map(h => `<li${h === day ? ' class="on"' : ''}><span>${dayName(h[0])}</span><span>${h[1]}–${h[2]}</span></li>`).join('')}</ul>`;
}
function museum(m) {
  view.innerHTML = `<div class="hero"><img src="${url(m.hero)}" alt="${m.heroAlt}"></div><div class="ribs"></div>
  <div class="wrap name"><h1>${m.zh}</h1><p lang="en">${m.en}</p><p class="q">${m.line.zh}<br><span lang="en" class="small">${m.line.en}</span></p></div>
  <section class="facts"><div class="wrap">${hours(m)}<p class="small">${m.hoursNote}</p>
   <ul class="warn">${m.warn.map(w => `<li>${w}</li>`).join('')}</ul>
   <p style="margin-top:18px"><b lang="en">${m.addr}</b><br>${m.addrNote}</p></div></section>
  <section class="wrap"><h2>参观路线</h2>
   <div class="pick"><button type="button" id="p-all">全部 ${m.stops.length} 件，约 1 个半小时</button><button type="button" id="p-quick">只看 ${m.quick.length} 件，约 40 分钟</button></div>
   <div id="kept" data-id="${m.id}" class="small" role="status"><p></p><button type="button" hidden style="min-height:44px;border:1px solid;background:none;padding:0 16px;margin:6px 0">接着存</button></div>
   <div id="plan" style="margin-top:14px"></div><p class="small">位置是示意，不按比例。时间是估算。</p><ol class="steps" id="steps"></ol></section>
  <section class="wrap"><h2>进门之前</h2><dl class="tips">${m.tips.map(t => `<div><dt>${t[0]}</dt><dd>${t[1]}</dd></div>`).join('')}</dl></section>
  <div class="wrap small"><p>这是个人做的导览，不是 ${m.code} 官方产品。讲解是原创的，语音是电脑合成的。展品会换位置，以现场为准。</p></div>`;
  const draw = () => {
    $('p-all').setAttribute('aria-pressed', !quick[m.id]); $('p-quick').setAttribute('aria-pressed', quick[m.id]);
    $('plan').innerHTML = plan(m);
    $('steps').innerHTML = route(m).map((s, i) => `<li class="step"><span class="num">${i + 1}</span><p class="way">${quick[m.id] ? s.room : s.go}</p><a href="#${m.id}-${s.id}"><h3>${s.zh}</h3><span lang="en">${s.en}</span></a><p class="small">${quick[m.id] ? s.look.zh : s.room}</p></li>`).join('');
  };
  $('p-all').onclick = () => { quick[m.id] = false; draw(); };
  $('p-quick').onclick = () => { quick[m.id] = true; draw(); };
  $('kept').querySelector('button').onclick = () => run(m, jobs[m.id]);
  draw(); keep(m);
}

/* ---------- one work ---------- */
function work(m, s) {
  const r = route(m).includes(s) ? route(m) : m.stops, i = r.indexOf(s), a = r[i - 1], b = r[i + 1];
  view.innerHTML = `<article class="work"><figure class="pic">${s.img ? `<img src="${url(s.img)}" alt="${s.alt}">` : FIG[s.fig]()}</figure>
  <div class="wrap">${s.credit ? `<p class="small cred">${s.credit}</p>` : ''}
   <h1>${s.zh}</h1><p class="sub" lang="en">${s.en}</p>
   <p class="room">${s.room}<br><span lang="en">${s.roomEn}</span></p>
   <p class="meta">${s.by}<br>${s.meta}</p>
   <div class="look"><b>${s.look.zh}</b><span lang="en">${s.look.en}</span></div>
   <div class="hear"><button type="button" id="h-zh">听中文<small>${s.sec.zh}</small></button><button type="button" id="h-en" lang="en">Listen in English<small>${s.sec.en}</small></button></div>
   <p id="err" class="note" role="alert" hidden></p>
   <div class="duo">${s.text.map(p => `<div><p>${p.zh}</p><p lang="en">${p.en}</p></div>`).join('')}</div>
   ${s.check ? `<p class="note">${s.check}</p>` : ''}
   <nav class="turn" aria-label="前后展品">${a ? `<a href="#${m.id}-${a.id}"><small>上一件</small>${a.zh}</a>` : ''}${b ? `<a class="r" href="#${m.id}-${b.id}"><small>下一件</small>${b.zh}</a>` : `<a class="r" href="#${m.id}"><small>看完了</small>回到路线</a>`}</nav>
   ${b ? `<p class="small" style="margin-top:10px">去下一件：${r === m.stops ? b.go : b.room}</p>` : ''}
  </div></article>`;
  for (const l of ['zh', 'en']) $('h-' + l).onclick = () => {
    if (now && now.s === s && now.l === l) toggle(); else start(m, s, l);
  };
  keep(m); paint();
}

/* ---------- player ---------- */
const mmss = t => { t = Math.max(0, Math.round(t || 0)); return `${t / 60 | 0}:${String(t % 60).padStart(2, '0')}`; };
function start(m, s, l) {
  now = {m, s, l};
  au.src = url(clip(m, s, l));
  $('player').hidden = false; document.body.classList.add('playing');
  $('ptitle').textContent = l === 'zh' ? s.zh : s.en;
  $('seek').value = 0; $('time').textContent = '0:00';
  if ($('err')) $('err').hidden = true;
  if ('mediaSession' in navigator && window.MediaMetadata) navigator.mediaSession.metadata = new MediaMetadata({title: l === 'zh' ? s.zh : s.en, artist: m.code});
  go();
}
function go() { au.play().catch(e => { if (e.name !== 'AbortError') fail(); }); }
function fail() {
  paint();
  if (!$('err')) return;
  $('err').textContent = '这段语音没放出来，可能是没信号。先看下面的文字，有网以后再点一次。';
  $('err').hidden = false;
}
function toggle() { au.paused ? go() : au.pause(); }
function paint() {
  const run = !au.paused && !au.ended;
  $('play').textContent = run ? '暂停' : '播放';
  for (const l of ['zh', 'en']) $('h-' + l)?.classList.toggle('on', !!(run && now && location.hash === `#${now.m.id}-${now.s.id}` && now.l === l));
}
let drag = false;
$('play').onclick = toggle;
$('back10').onclick = () => { au.currentTime = Math.max(0, au.currentTime - 10); };
$('seek').addEventListener('input', () => { drag = true; if (au.duration) $('time').textContent = mmss($('seek').value / 1000 * au.duration); });
$('seek').addEventListener('change', () => { if (au.duration) au.currentTime = $('seek').value / 1000 * au.duration; drag = false; });
for (const e of ['play', 'pause', 'ended']) au.addEventListener(e, paint);
au.addEventListener('timeupdate', () => { if (!drag && au.duration) { $('seek').value = au.currentTime / au.duration * 1000; $('time').textContent = `${mmss(au.currentTime)} / ${mmss(au.duration)}`; } });

/* ---------- views ---------- */
let last = '';
function show() {
  const [id, ...rest] = location.hash.slice(1).split('-'), m = G.find(x => x.id === id), s = m?.stops.find(x => x.id === rest.join('-'));
  const key = m ? (s ? 'work' : 'museum') : 'home';
  if (last === 'museum' && key === 'work') scrollBack = scrollY;
  document.body.dataset.m = m ? m.id : 'home';
  home.hidden = !!m; view.hidden = !m; $('bar').hidden = !m;
  if (m) { $('where').textContent = s ? `${m.code}，第 ${m.stops.indexOf(s) + 1} 件` : m.code; s ? work(m, s) : museum(m); }
  scrollTo(0, last === 'work' && key === 'museum' ? scrollBack : 0);
  last = key; paint();
}
$('back').onclick = () => { const h = location.hash.slice(1); location.hash = h.includes('-') ? h.split('-')[0] : ''; };
addEventListener('hashchange', show);
show();
}
