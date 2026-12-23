// Films one scene: steps the page's clock 1/30 s at a time, performs real touches on it, saves every frame.
import { createRequire } from 'module'; import { spawn, execSync } from 'child_process'; import fs from 'fs';
import { serve } from './src/serve.mjs'; import { scenes } from './scenes.mjs';
const { chromium } = createRequire('/opt/node-tools/node_modules/')('playwright');
const name = process.argv[2], stills = process.argv[3] ? process.argv[3].split(',').map(Number) : null, FPS = 30;
const cues = JSON.parse(fs.readFileSync('src/script.json')); const dur = (id) => +execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 out/say_${id}.wav`);
const S = scenes[name]; const at = {}; let T = S.lead ?? .4;
for (const c of cues.filter((c) => c.s === (S.cueScene || name) && (!S.only || S.only.includes(c.id)))) { c.d = dur(c.id); c.t = T; at[c.id] = c; T += c.d + (S.after?.[c.id] ?? .35); }
const LEN = S.len ? S.len(at) : T + (S.tail ?? .3);
fs.writeFileSync(`out/${name}.json`, JSON.stringify({ name, len: LEN, cues: Object.fromEntries(Object.values(at).map((c) => [c.id, { t: c.t, d: c.d }])) }));
const acts = S.acts(at).sort((a, b) => a.t - b.t), track = S.state(at);
const roots = [['/tree/', '/home/claude/tut/site/tree'], ['/', '/home/claude/tut/src']]; roots.stub = '/home/claude/tut/src/vision_stub.js';
const srv = await serve(roots), O = `http://127.0.0.1:${srv.address().port}`;
const b = await chromium.launch({ executablePath: '/home/claude/tut/chrome/chrome-linux64/chrome', args: ['--no-sandbox', '--force-color-profile=srgb'] });
const wx = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 MicroMessenger/8.0.60', sf = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1';
const cx = await b.newContext({ viewport: { width: 1080, height: 1920 }, hasTouch: true, userAgent: S.wechat ? wx : sf, locale: 'zh-CN' });
await cx.addInitScript(`window.__share=${!S.wechat}`);
const inTree = (f) => `if (location.pathname.startsWith('/tree/')) {${fs.readFileSync(f, 'utf8')}\n}`;
await cx.addInitScript(inTree('src/clock.js') + inTree('src/film.js'));
if (S.store) await cx.addInitScript(`if (location.pathname.startsWith('/tree/')) { const s=${JSON.stringify(S.store)}; for (const k in s) if (localStorage.getItem(k)===null) localStorage.setItem(k,s[k]); }`);
await cx.route((u) => u.origin !== O && u.protocol.startsWith('http'), (r) => { // nothing reaches the live back end
  const u = new URL(r.request().url()), post = r.request().method() === 'POST', h = { 'access-control-allow-origin': '*' };
  if (u.pathname.endsWith('/card')) return r.fulfill({ json: { id: 'Tutorial' }, headers: h });
  if (u.pathname.endsWith('/comments')) { if (!post) return r.fulfill({ json: { comments: [] }, headers: h }); const d = JSON.parse(r.request().postData()); return r.fulfill({ json: { comment: { id: 'x', name: d.name, text: d.text, t: 1798000000000 + 20000, parent: '' } }, headers: h }); }
  return r.abort();
});
const p = await cx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('filechooser', async (f) => { await f.setFiles(S.files); });
await p.goto(O + '/film.html'); const cdp = await cx.newCDPSession(p);
const load = async (url) => { await p.evaluate((u) => new Promise((r) => { const f = document.getElementById('f'); f.onload = r; f.src = u; }), O + '/tree/chinese.html' + url); await p.waitForTimeout(900); };
await load(S.url || '');
const at0 = track(-1); for (let i = 0; i < (S.pre ?? 60); i++) await p.evaluate((s) => frameStep(1000 / 30, s), at0);
const fr = () => p.frames().find((f) => f.url().includes('/tree/')); const settle = () => p.waitForTimeout(25);
const locate = async (a) => Array.isArray(a.on) ? a.on : fr().evaluate(([q, i]) => { const e = [...document.querySelectorAll(q)][i || 0], r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, [a.on, a.nth]);
const touch = async (type, xy) => { const pt = xy ? await p.evaluate(([x, y]) => toScreen(x, y), xy) : null; await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pt ? [{ x: pt[0], y: pt[1] }] : [] }); };
const N = Math.round(LEN * FPS); let ff; const t0 = Date.now();
if (!stills) { ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '13', '-pix_fmt', 'yuv420p', `out/${name}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] }); }
const pos = {}; const seen = new Map(); let log = '';
for (let i = 0; i < N; i++) {
  const t = i / FPS, st = track(t); st.taps = []; const ease = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  for (const [k, a] of acts.entries()) {
    const lead = a.lead ?? .6, end = a.t + (a.hold || 0) + (a.drag ? a.dur : 0);
    if (a.on && !a.silent && t >= a.t - lead && t <= end + .55) {
      if (!pos[k] || t < a.t) { try { pos[k] = await locate(a); } catch (e) { } }
      let xy = pos[k]; if (a.drag && t > a.t) xy = a.drag(Math.min(1, (t - a.t) / a.dur)); if (xy) {
        const near = (z) => z && Math.abs(z.t - a.t) < 1.3; const inA = near(acts[k - 1]) ? 1 : ease((t - a.t + lead) / (lead * .7)), outA = near(acts[k + 1]) ? 1 : 1 - ease((t - end - .2) / .3);
        const down = t >= a.t && t <= end + .12; let fx = xy; const q = acts[k + 1]; const mine = !(q && q.on && !q.silent && t >= q.t - (q.lead ?? .6)); if (acts[k - 1]?.t && near(acts[k - 1]) && pos[k - 1] && t < a.t && !a.drag) { const m = ease((t - (acts[k - 1].t + .15)) / Math.max(.1, a.t - acts[k - 1].t - .25)); fx = [pos[k - 1][0] + (xy[0] - pos[k - 1][0]) * m, pos[k - 1][1] + (xy[1] - pos[k - 1][1]) * m]; }
        if (mine && !a.nofinger) st.finger = { x: fx[0], y: fx[1], a: Math.min(inA, outA), lift: down ? 0 : 1 - ease(1 - Math.abs(Math.min(0, t - a.t)) / .25) * (t < a.t ? 1 : 0), down };
        if (t >= a.t && t < end + .5) st.taps.push({ x: xy[0], y: xy[1], ring: (t - end) / .5 < 0 ? .1 : (t - end) / .5, hold: a.hold ? Math.min(1, (t - a.t) / a.hold) * (t < end + .05 ? 1 : 0) : 0 });
      } }
    if (t >= a.t && !seen.has(k)) { seen.set(k, 1);
      if (a.goto != null) { await load(a.goto); for (let j = 0; j < (a.pre ?? 0); j++) await p.evaluate((s) => frameStep(1000 / 30, s), st); }
      if (a.js) await fr().evaluate(a.js);
      if (a.on && !a.nofire) { const xy = pos[k] || await locate(a); await touch('touchStart', xy); if (!a.drag) { await touch('touchEnd'); } await settle(); if (a.wait) await p.waitForTimeout(a.wait); }
    } else if (a.drag && seen.get(k) === 1) { const u = (t - a.t) / a.dur; if (u >= 1) { await touch('touchEnd'); seen.set(k, 2); } else await touch('touchMove', a.drag(u)); await p.waitForTimeout(18); }
  }
  if (S.type) for (const ty of S.type(at)) if (t >= ty.t) { const ch = Array.from(ty.text), n = Math.min(ch.length, Math.floor((t - ty.t) / (ty.per || .16)) + 1); const v = ch.slice(0, n).join(''); if (ty.v !== v && !seen.has('ty' + ty.on + v)) { seen.set('ty' + ty.on + v, 1); await fr().evaluate(([q, v]) => { const e = document.querySelector(q); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, [ty.on, v]); } }
  await p.evaluate((s) => frameStep(1000 / 30, s), st);
  if (process.env.PROBE) { const q = await fr().evaluate(() => document.getElementById('status').textContent + '|' + document.getElementById('toggle').textContent + '|' + document.getElementById('toast').className); if (q !== log) { log = q; console.log(t.toFixed(2), q); } }
  if (stills ? stills.some((x) => Math.abs(x - t) < .5 / FPS) : true) { const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 95 }); const buf = Buffer.from(data, 'base64'); if (stills) fs.writeFileSync(`out/st_${name}_${t.toFixed(1)}.jpg`, buf); else if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r)); }
}
if (ff) { ff.stdin.end(); await new Promise((r) => ff.on('close', r)); }
console.log(name, 'len', LEN.toFixed(2), 'frames', N, 'sec', ((Date.now() - t0) / 1000).toFixed(0), errs.length ? 'ERR ' + [...new Set(errs)].join(' / ') : 'ok'); await b.close(); srv.close();
