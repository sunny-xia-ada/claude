const ease = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
export const CAPS = {
  a0: ['送你一棵<b>会发光的圣诞树</b>', '来看看怎么玩'],
  a1: ['点开朋友送的树\n会先看到<b>一封信</b>', '点「<b>点亮松枝</b>」', '树就亮了'],
  b1: ['先用手指玩', '<b>左右拖动</b>，树会转'],
  b2: ['点树上的<b>红挂饰</b>', '读一句祝福', '再点一下收起来'],
  b3: ['点一下<b>空白处</b>，放礼花'],
  b4: ['<b>再点一下</b>', '圣诞老人驾着雪橇来了', '还会落下礼物\n<b>点开看看</b>'],
  b5: ['<b>双击空白处</b>\n树散成一片星河', '再双击，就回来'],
  c0: ['还能<b>隔空指挥</b>', '点「<b>开启手势</b>」，允许摄像头', '再把一只手举起来'],
  c1: ['<b>张开手掌</b>，停一下', '树散成星河'],
  c5: ['<b>拇指和食指捏住</b>', '抓起一张卡片', '松开，就放回去'],
  c2: ['<b>握拳</b>，又聚回一棵树'],
  c3: ['<b>比个耶</b>，树换一种颜色'],
  c4: ['<b>左右挥挥手</b>', '树会转起来'],
  c6: ['<b>五指捏拢，再张开</b>，放礼花', '再做一次\n<b>圣诞老人</b>就来了'],
  d1: ['点「<b>换色</b>」，有四种颜色'],
  d2: ['点「<b>更多</b>」，可以换音乐', '也能把自己的<b>照片</b>挂上树', '照片只留在你的手机里'],
  e1: ['想留个纪念', '点「<b>更多</b>」，再点「<b>录视频</b>」', '把你和圣诞树一起录下来', '还能开美颜'],
  e2: ['录完能<b>保存到相册</b>', '微信里存不了\n要先<b>用浏览器打开</b>'],
  f1: ['想送给朋友，点「<b>分享</b>」', '填上名字，写一句祝福', '也可以点「<b>换一句</b>」'],
  f2: ['在微信里\n点「<b>生成贺卡图片</b>」', '还可以<b>换一张画</b>'],
  f3: ['<b>长按图片</b>，发给朋友', '朋友识别二维码', '就能打开\n<b>写着名字的树</b>'],
  g1: ['「更多」里还有<b>留言板</b>', '来写一句吧'],
  g2: ['去玩玩看，<b>圣诞快乐！</b>'],
};
const CAPS_ALL = new Set(Object.values(CAPS).flat());
const plain = (s) => s.replace(/<[^>]+>|\n/g, '').length;
export function capSpans(id, c) { const w = CAPS[id].map(plain).map((n) => n + 1.4), sum = w.reduce((a, b) => a + b); let t = c.t; return CAPS[id].map((x, i) => { const s = t; t += c.d * w[i] / sum; return { s, e: t, x }; }); }
function track(at, o) {
  const caps = Object.entries(at).flatMap(([id, c]) => capSpans(id, c)); caps.push(...(o.extra || [])); caps.sort((a, b) => a.s - b.s); caps.forEach((c, i) => { if (!CAPS_ALL.has(c.x)) return; const n = caps[i + 1]; c.e = n ? Math.min(n.s, c.e + 1.2) : c.e + 1; });
  const step = (list, t) => { let r = list[0]; for (const x of list) if (t >= x.t) r = x; return r; };
  return (t) => {
    const c = caps.find((c) => t >= c.s && t < c.e), z = o.zoom || [{ t: 0, z: [195, 350, 1] }]; let zoom = z[0].z;
    for (const k of z) if (t >= k.t) { const m = ease((t - k.t) / (k.d || .7)), pr = z[z.indexOf(k) - 1]; zoom = pr ? k.z.map((v, i) => pr.z[i] + (v - pr.z[i]) * m) : k.z; }
    const h = step(o.titles, t), st = { zoom, seal: h.seal ?? o.seal, title: h.title, sub: h.sub || '', titleA: h.t > 0 ? ease((t - h.t) / .25) : 1, cap: c ? c.x.replace(/\n/g, '<br>') : '', capA: c ? Math.min(1, ease((t - c.s) / .12) + .2) : 1 };
    const n = (o.notes || []).find((n) => t >= n.t && t < n.e); if (n) { st.note = n.x; st.noteA = Math.min(ease((t - n.t) / .3), ease((n.e - t) / .3)); }
    o.more && o.more(t, st); return st;
  };
}
// a hand held up to the camera: pose changes over time, shown large in a disc and small in the page's own camera picture
const PH = (keys, t) => { let k = 0; while (k + 1 < keys.length && t >= keys[k + 1].t) k++; const a = keys[k], q = keys[k - 1]; return { pose: [q ? q.p : a.p, a.p, q ? Math.min(1, (t - a.t) / (a.d || .28)) : 1], a }; };
const handUp = (keys, wave, o = {}) => (t, st) => {
  const { pose, a } = PH(keys, t), up = keys[0].t; const vis = keys.filter((k) => k.show != null); let h = 0; for (const v of vis) if (t >= v.t) h = v.show ? ease((t - v.t) / .45) : 1 - ease((t - v.t) / .35);
  const sway = Math.sin(t * 2.1) * 5, wv = wave ? wave(t) : { x: 0, r: 0 };
  st.person = { hand: h > .02 ? pose : null, seen: h > .75, x: 505 + sway * .6 + wv.x * 150, y: 400 + (1 - h) * 330 + Math.cos(t * 1.7) * 3, s: 122, blink: (t % 3.1) < .12 };
  if (o.disc !== false) { const d = o.discA ? o.discA(t) : ease((t - up + .1) / .4); if (d > .01) st.hand = { disc: true, a: d, cx: 806, cy: 1420, R: 246, x: 806 + sway + wv.x * 88, y: 1548 + (1 - h) * 420 + Math.cos(t * 1.7) * 4, s: 158, rot: wv.r * .22, pose, arrow: wv.on } }
};
const files = [1, 2, 3, 4].map((i) => `/home/claude/tut/src/photos/p${i}.jpg`);
const EMPTY = [28, 330];
const GO = (at) => at.f3.t + at.f3.d * .62;
export const scenes = {
  intro: { url: '', pre: 95, lead: .7, tail: .5, acts: () => [], state: (at) => track(at, { titles: [{ t: 0, title: '圣诞树玩法教程', sub: '手指能玩，隔空也能玩', seal: '玩' }], zoom: [{ t: 0, z: [195, 350, 1.12] }, { t: .1, z: [195, 350, 1], d: 4.5 }] }) },
  open: { url: '?to=小满&from=阿树', lead: .35, tail: .6, seal: '一',
    acts: (at) => [{ t: at.a1.t + at.a1.d * .70, on: '#unfold' }],
    state: (at) => track(at, { seal: '一', titles: [{ t: 0, title: '先拆一封信', sub: '没写名字的链接，会直接看到树' }] }) },
  touch: { url: '', lead: .35, after: { b1: .3, b2: .35, b3: 1.2, b4: 1.7, b5: .7 },
    acts: (at) => { const c = at; return [
      { t: c.b1.t + .9, on: [215, 420], drag: (u) => [215 + 125 * Math.sin(u * Math.PI * 2), 420], dur: 2.9 },
      { t: c.b2.t + 1.15, on: [151, 208] }, { t: c.b2.t + 4.55, on: [195, 420] },
      { t: c.b3.t + 1.0, on: EMPTY }, { t: c.b4.t + .45, on: EMPTY }, { t: c.b4.t + 6.35, on: [88, 572] },
      { t: c.b5.t + .55, on: EMPTY }, { t: c.b5.t + .8, on: EMPTY, lead: .2 }, { t: c.b5.t + 4.25, on: EMPTY }, { t: c.b5.t + 4.5, on: EMPTY, lead: .2 }]; },
    state: (at) => track(at, { seal: '二', titles: [{ t: 0, title: '用手指玩', sub: '左右拖动 → 转动圣诞树' }, { t: at.b2.t - .1, title: '用手指玩', sub: '点红挂饰 → 读祝福' }, { t: at.b3.t - .1, title: '用手指玩', sub: '点空白处 → 礼花' }, { t: at.b4.t - .1, title: '用手指玩', sub: '再点一下 → 圣诞老人和礼物' }, { t: at.b5.t - .1, title: '用手指玩', sub: '双击空白处 → 散开 / 聚拢' }] }) },
  hand: { url: '', lead: .35, store: { 'xtree.beauty': 'off' }, after: { c0: .3, c1: .7, c5: .4, c2: .6, c3: .5, c4: 1.1, c6: 2.5 },
    acts: (at) => [{ t: at.c0.t + at.c0.d * .47, on: '#cam', wait: 400 }],
    state: (at) => { const c = at, W0 = c.c4.t + .6, W1 = W0 + 1.75;
      const wave = (t) => { if (t < c.c3.t + c.c3.d + .5 || t > W1 + 1.1) return { x: 0, r: 0 }; const u = t < W0 + 1 ? W0 : W1, x = -1 + 2 * ease((t - u) / .36); return { x, r: x, on: t < W1 + .5 }; };
      const r = c.c0.t + c.c0.d * .72;
      const keys = [{ t: r, p: 'fist', show: 1 }, { t: c.c1.t + .1, p: 'open' }, { t: c.c5.t + .15, p: 'pinch', d: .35 }, { t: c.c5.t + c.c5.d * .72, p: 'unpinch', d: .22 }, { t: c.c2.t + .05, p: 'fist' }, { t: c.c3.t + .05, p: 'peace' }, { t: c.c3.t + c.c3.d - .1, p: 'peace', show: 0 }, { t: W0 - .75, p: 'fist', show: 1, d: .05 }, { t: W0 - .08, p: 'open', d: .15 }, { t: W0 + .4, p: 'open', show: 0 }, { t: W1 - .75, p: 'fist', show: 1, d: .05 }, { t: W1 - .08, p: 'open', d: .15 }, { t: W1 + .4, p: 'open', show: 0 }, { t: c.c6.t - .15, p: 'bunch', show: 1, d: .05 }, { t: c.c6.t + 1.15, p: 'open', d: .16 }, { t: c.c6.t + 1.95, p: 'bunch', d: .22 }, { t: c.c6.t + 3.6, p: 'open', d: .16 }, { t: c.c6.t + 4.3, p: 'open', show: 0 }];
      return track(at, { seal: '三', zoom: [{ t: 0, z: [195, 350, 1] }, { t: c.c0.t + c.c0.d * .16, z: [263, 227, 1.55] }, { t: c.c0.t + c.c0.d * .64, z: [195, 350, 1] }], more: handUp(keys, wave, { discA: (t) => ease((t - r + .1) / .4) * (1 - ease((t - c.c6.t - 4.5) / .4)) }),
        titles: [{ t: 0, title: '隔空指挥', sub: '点「开启手势」，允许摄像头' }, { t: c.c1.t - .1, title: '张开手掌', sub: '树散成星河' }, { t: c.c5.t - .1, title: '捏住 / 松开', sub: '抓起一张卡片 / 放回去' }, { t: c.c2.t - .1, title: '握拳', sub: '聚回圣诞树' }, { t: c.c3.t - .1, title: '比个耶', sub: '换一种颜色' }, { t: c.c4.t - .1, title: '挥挥手', sub: '挥一下，树就转 · 挥完把手放下' }, { t: c.c6.t - .1, title: '捏拢再张开', sub: '第一次放礼花，第二次来圣诞老人' }] }); } },
  dress: { url: '', files, lead: .35, after: { d1: 1.3, d2: 2.4 },
    acts: (at) => [{ t: at.d1.t + .55, on: '#colorBtn' }, { t: at.d1.t + 1.6, on: '#swatches button', nth: 3 }, { t: at.d1.t + 2.7, on: '#swatches button', nth: 2 }, { t: at.d1.t + 3.4, on: '#colorBtn' },
      { t: at.d2.t + .5, on: '#moreBtn' }, { t: at.d2.t + 1.4, on: '[data-score=year]' }, { t: at.d2.t + 2.35, on: '#photoBtn' }, { t: at.d2.t + 3.2, on: '#photoSheet label', wait: 900 }, { t: at.d2.t + 3.9, on: '#photoBtn', silent: true, nofire: true, js: () => { document.getElementById('photoSheet').hidden = true; } }, { t: at.d2.t + 7.5, on: [151, 197] }],
    state: (at) => track(at, { seal: '四', titles: [{ t: 0, title: '换个打扮', sub: '四种颜色：墨绿松、青绿、雪松、桃花粉' }, { t: at.d2.t - .1, title: '音乐和照片', sub: '更多 → 配乐 / 我的照片' }] }) },
  rec: { url: '', lead: .35, after: { e1: 4.1, e2: .7 },
    acts: (at) => [{ t: at.e1.t + 1.35, on: '#moreBtn' }, { t: at.e1.t + 2.6, on: '#recBtn' }, { t: at.e1.t + at.e1.d - .1, on: '#recGo', wait: 500 }, { t: at.e2.t - .75, on: '#stopTape', wait: 400 }, { t: at.e2.t + 1.1, on: '#recShare' }],
    state: (at) => { const c = at, g = c.e1.t + c.e1.d; const keys = [{ t: g + .3, p: 'fist', show: 1 }, { t: g + .9, p: 'open' }, { t: g + 2.3, p: 'fist' }, { t: g + 3.3, p: 'fist', show: 0 }];
      return track(at, { seal: '五', titles: [{ t: 0, title: '录一段视频', sub: '更多 → 录视频，最长 60 秒' }, { t: g, title: '录一段视频', sub: '录的时候，手势照样能玩' }, { t: c.e2.t - .3, title: '录一段视频', sub: '不满意可以重新录制' }], more: (t, st) => { handUp(keys, null, { disc: false })(t, st); st.rec = t > g && t < c.e2.t - .75; },
        extra: [{ s: g + .9, e: c.e2.t - .9, x: '正在录：成片上面是你，下面是树' }], notes: [{ t: c.e2.t + .25, e: c.e2.t + 2.3, x: '点这里：保存到相册' }, { t: c.e2.t + c.e2.d * .42, e: c.e2.t + c.e2.d + .6, x: '在微信里：先点右上角「⋯」\n选「在浏览器打开」再录' }] }); } },
  card: { url: '', wechat: true, lead: .35, after: { f1: .5, f2: .9 }, tail: 1.0,
    type: (at) => [{ on: '#shareTo', t: at.f1.t + at.f1.d * .42, text: '小满' }, { on: '#shareFrom', t: at.f1.t + at.f1.d * .56, text: '阿树' }],
    acts: (at) => [{ t: at.f1.t + 1.45, on: '#share' }, { t: at.f1.t + at.f1.d - .55, on: '.share-shuffle' }, { t: at.f1.t + at.f1.d + .3, on: '.share-shuffle' }, { t: at.f2.t + 1.6, on: '#shareImage', wait: 1500 }, { t: at.f2.t + 3.6, on: '.xrow button', nth: 0, wait: 1200 }, { t: at.f3.t + .35, on: '.xcard img', hold: 1.0, nofire: true }, { t: GO(at), goto: '?to=小满&from=阿树&msg=' + encodeURIComponent('松间灯火常明，愿你新年万事顺意。'), pre: 45 }],
    state: (at) => track(at, { seal: '六', titles: [{ t: 0, title: '送给朋友', sub: '分享 → 写名字和祝福' }, { t: at.f2.t - .1, title: '送给朋友', sub: '生成贺卡图片 → 换一张画' }, { t: at.f3.t - .1, title: '送给朋友', sub: '长按图片 → 发送给朋友' }, { t: at.f3.t + at.f3.d * .36, title: '送给朋友', sub: '朋友长按图片 → 识别图中二维码' }, { t: GO(at), title: '朋友打开', sub: '信上写着名字和你的祝福' }], more: (t, st) => { st.veil = Math.max(0, 1 - Math.abs(t - GO(at)) / .25); }, zoom: [{ t: 0, z: [195, 350, 1] }, { t: at.f3.t + at.f3.d * .36, z: [270, 470, 1.8], d: .6 }, { t: GO(at) - .02, z: [195, 350, 1], d: .01 }] }) },
  end: { url: '', lead: .35, after: { g1: 1.7 }, tail: 2.4,
    type: (at) => [{ on: '.gb-foot input', t: at.g1.t + 2.0, text: '小满' }, { on: '.gb-foot textarea', t: at.g1.t + 2.4, text: '圣诞快乐！树真好看🎄', per: .1 }],
    acts: (at) => [{ t: at.g1.t + .45, on: '#moreBtn' }, { t: at.g1.t + 1.3, on: '#gb-board' }, { t: at.g1.t + 4.1, on: '.gb-send', wait: 300 }],
    state: (at) => track(at, { seal: '七', titles: [{ t: 0, title: '留一句话', sub: '更多 → 留言板' }], more: (t, st) => { st.end = ease((t - at.g2.t + .35) / .5); if (st.end > .5) st.capA = 1; } }) },
};
