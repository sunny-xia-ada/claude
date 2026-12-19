/*
 * Painted art for the Year of the Goat card.
 * Everything here is drawn in code (no images): a glittery rose-pink ground,
 * an original long-haired white goat with curled jewelled horns, orchid sprays,
 * gold leaf, pearls and crystals, silk lanterns and a 福 charm.
 * Works in browsers and in Node (@napi-rs/canvas) for test renders.
 */
(function (root) {
  'use strict';

  // ---------- small helpers ----------
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const TAU = Math.PI * 2;
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function inPoly(poly, x, y) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  // smooth closed path through points (Catmull-Rom)
  function smoothPath(ctx, pts, closed) {
    const n = pts.length;
    const P = (i) => pts[closed ? (i + n) % n : clamp(i, 0, n - 1)];
    ctx.moveTo(pts[0][0], pts[0][1]);
    const last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      ctx.bezierCurveTo(
        p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6,
        p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6,
        p2[0], p2[1]);
    }
    if (closed) ctx.closePath();
  }
  function bbox(poly) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    poly.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); });
    return [x0, y0, x1, y1];
  }
  function randIn(poly, r, box) {
    const b = box || bbox(poly);
    for (let k = 0; k < 60; k++) {
      const x = lerp(b[0], b[2], r()), y = lerp(b[1], b[3], r());
      if (inPoly(poly, x, y)) return [x, y];
    }
    return null;
  }
  // tapered stroke along a polyline: width w0 at start to w1 at end
  function taper(ctx, pts, w0, w1) {
    const L = [], R = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      let dx = b[0] - a[0], dy = b[1] - a[1];
      const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
      const t = i / (pts.length - 1);
      const w = lerp(w0, w1, t) * (t < 0.2 ? Math.sin((t / 0.2) * Math.PI / 2) : 1) / 2;
      L.push([pts[i][0] - dy * w, pts[i][1] + dx * w]);
      R.push([pts[i][0] + dy * w, pts[i][1] - dx * w]);
    }
    ctx.beginPath();
    ctx.moveTo(L[0][0], L[0][1]);
    for (let i = 1; i < L.length; i++) ctx.lineTo(L[i][0], L[i][1]);
    for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
    ctx.closePath();
    ctx.fill();
  }
  // a hair: walk a flow field from (x,y)
  function strand(ctx, x, y, flow, len, w, r, steps, wobble) {
    const pts = [[x, y]];
    const st = len / steps;
    let a = flow(x, y);
    for (let i = 0; i < steps; i++) {
      a = lerp(a, flow(x, y), 0.6) + (r() - 0.5) * (wobble || 0.18);
      x += Math.cos(a) * st; y += Math.sin(a) * st;
      pts.push([x, y]);
    }
    taper(ctx, pts, w, w * 0.08);
  }

  // ---------- goat geometry (design units 1000 x 1300) ----------
  const G = {
    w: 1000, h: 1900,
    face: [[588, 398], [652, 428], [706, 494], [722, 572], [700, 652], [652, 734], [590, 806], [530, 864], [476, 896], [430, 890], [394, 862], [368, 822], [364, 778], [380, 722], [408, 652], [436, 566], [466, 484], [520, 422]],
    earL: [[468, 502], [402, 498], [322, 516], [246, 556], [232, 578], [296, 592], [376, 588], [452, 566]],
    earR: [[694, 508], [758, 470], [842, 452], [906, 468], [888, 504], [826, 540], [760, 566], [704, 570]],
    mane: [[560, 372], [680, 392], [790, 470], [880, 590], [960, 760], [1020, 980], [1060, 1940], [-60, 1940], [-50, 1180], [0, 1000], [70, 850], [160, 720], [250, 640], [330, 600], [420, 560], [520, 600], [640, 640], [700, 580], [690, 480], [640, 420]],
    beard: [[392, 858], [446, 896], [494, 904], [500, 990], [482, 1090], [444, 1170], [418, 1086], [398, 980]],
    eyeNear: [562, 600], eyeFar: [432, 590],
    nose: [382, 818],
    mouth: [430, 872],
    jewel: [508, 470],
    hornL: [[480, 446], [452, 334], [398, 238], [318, 188], [234, 198], [182, 258], [184, 334], [226, 374], [268, 356]],
    hornR: [[624, 428], [654, 318], [716, 228], [800, 188], [882, 204], [928, 268], [922, 344], [876, 380], [838, 356]],
  };

  // ---------- jewels ----------
  function pearl(ctx, x, y, rad, tint) {
    const g = ctx.createRadialGradient(x - rad * 0.35, y - rad * 0.4, rad * 0.1, x, y, rad);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.45, tint || '#fde9ef');
    g.addColorStop(1, '#d9a9b8');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, rad, 0, TAU); ctx.fill();
  }
  function star(ctx, x, y, s, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    const g = ctx.createRadialGradient(x, y, 0, x, y, s * 0.9);
    g.addColorStop(0, 'rgba(255,255,255,.95)');
    g.addColorStop(1, 'rgba(255,240,245,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, s * 0.9, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    const k = s * 0.13;
    ctx.moveTo(x, y - s * 1.6); ctx.lineTo(x + k, y - k); ctx.lineTo(x + s * 1.6, y); ctx.lineTo(x + k, y + k);
    ctx.lineTo(x, y + s * 1.6); ctx.lineTo(x - k, y + k); ctx.lineTo(x - s * 1.6, y); ctx.lineTo(x - k, y - k);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  const IRIS = ['#ffd3e6', '#d8d4ff', '#c9f1ff', '#fff3c4', '#e0ffe9', '#ffe0d0'];
  function crystal(ctx, x, y, s, rot, r) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot);
    const kind = r() < 0.5 ? 'drop' : 'oct';
    ctx.beginPath();
    if (kind === 'drop') {
      ctx.moveTo(0, -s * 1.3);
      ctx.bezierCurveTo(s * 0.9, -s * 0.2, s * 0.8, s * 0.9, 0, s);
      ctx.bezierCurveTo(-s * 0.8, s * 0.9, -s * 0.9, -s * 0.2, 0, -s * 1.3);
    } else {
      for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; ctx.lineTo(Math.cos(a) * s, Math.sin(a) * s); }
      ctx.closePath();
    }
    const g = ctx.createLinearGradient(-s, -s, s, s);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.35, IRIS[(r() * IRIS.length) | 0]);
    g.addColorStop(0.65, IRIS[(r() * IRIS.length) | 0]);
    g.addColorStop(1, '#b9a6c9');
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = Math.max(0.6, s * 0.12); ctx.stroke();
    // facets
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = Math.max(0.4, s * 0.06);
    ctx.beginPath(); ctx.moveTo(-s * 0.5, -s * 0.2); ctx.lineTo(0, s * 0.4); ctx.lineTo(s * 0.5, -s * 0.2); ctx.moveTo(0, s * 0.4); ctx.lineTo(0, -s * 0.9); ctx.stroke();
    ctx.restore();
    if (r() < 0.35) star(ctx, x - s * 0.3, y - s * 0.4, s * 0.55, 0.9);
  }
  function goldLeaf(ctx, x, y, s, r) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(r() * TAU);
    const n = 5 + ((r() * 4) | 0);
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + r() * 0.5, d = s * (0.45 + r() * 0.75);
      ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d * (0.6 + r() * 0.5));
    }
    ctx.closePath();
    const g = ctx.createLinearGradient(-s, -s, s, s);
    g.addColorStop(0, '#fff1b8'); g.addColorStop(0.35, '#e6b94e'); g.addColorStop(0.7, '#b7842a'); g.addColorStop(1, '#f6d77a');
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(255,247,210,.7)'; ctx.lineWidth = Math.max(0.4, s * 0.06);
    ctx.beginPath(); ctx.moveTo(-s * 0.4, -s * 0.1); ctx.lineTo(s * 0.1, s * 0.15); ctx.lineTo(s * 0.35, -s * 0.2); ctx.stroke();
    ctx.restore();
  }
  function glitterDots(ctx, cx, cy, rad, count, r, palette, size) {
    for (let i = 0; i < count; i++) {
      const a = r() * TAU, d = Math.sqrt(r()) * rad;
      ctx.fillStyle = palette[(r() * palette.length) | 0];
      ctx.globalAlpha = 0.5 + r() * 0.5;
      const s = (size || 1.4) * (0.5 + r());
      ctx.fillRect(cx + Math.cos(a) * d, cy + Math.sin(a) * d, s, s);
    }
    ctx.globalAlpha = 1;
  }

  // ---------- orchid ----------
  function petal(ctx, len, wid, bend) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(wid * 0.9, -len * 0.25 + bend, wid * 0.75, -len * 0.95, 0, -len);
    ctx.bezierCurveTo(-wid * 0.75, -len * 0.95, -wid * 0.9, -len * 0.25 - bend, 0, 0);
    ctx.closePath();
  }
  function orchid(ctx, x, y, s, rot, r, tone) {
    const pal = tone === 'blue'
      ? ['#fdfbff', '#e6e2fb', '#b7b5ea']
      : ['#fffafb', '#fbd9e4', '#eda3bd'];
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot);
    const fillPetal = (len, wid, ang, bend) => {
      ctx.save(); ctx.rotate(ang);
      petal(ctx, len, wid, bend);
      const g = ctx.createLinearGradient(0, 0, 0, -len);
      g.addColorStop(0, pal[2]); g.addColorStop(0.35, pal[1]); g.addColorStop(1, pal[0]);
      ctx.fillStyle = g; ctx.globalAlpha = 0.93; ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = s * 0.03; ctx.stroke();
      // faint lilac edge tint, like watercolour pooling
      ctx.strokeStyle = 'rgba(176,170,232,.12)'; ctx.lineWidth = s * 0.06; ctx.stroke();
      // veins
      ctx.strokeStyle = 'rgba(214,120,150,.22)'; ctx.lineWidth = s * 0.018;
      for (let v = -1; v <= 1; v++) { ctx.beginPath(); ctx.moveTo(0, -len * 0.12); ctx.quadraticCurveTo(v * wid * 0.3, -len * 0.5, v * wid * 0.22, -len * 0.85); ctx.stroke(); }
      // glossy highlight
      ctx.fillStyle = 'rgba(255,255,255,.45)';
      ctx.beginPath(); ctx.ellipse(-wid * 0.18, -len * 0.62, wid * 0.16, len * 0.18, -0.2, 0, TAU); ctx.fill();
      ctx.restore();
    };
    // sepals (top, lower left, lower right)
    fillPetal(s * 1.0, s * 0.42, 0, 0);
    fillPetal(s * 0.95, s * 0.4, Math.PI * 0.78, 0);
    fillPetal(s * 0.95, s * 0.4, -Math.PI * 0.78, 0);
    // wide petals
    fillPetal(s * 0.95, s * 0.95, -Math.PI * 0.42, s * 0.1);
    fillPetal(s * 0.95, s * 0.95, Math.PI * 0.42, -s * 0.1);
    // lip
    ctx.save();
    ctx.translate(0, s * 0.14); ctx.scale(0.62, 0.62);
    const lg = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 0.42);
    lg.addColorStop(0, '#f8cf63'); lg.addColorStop(0.4, '#f6928e'); lg.addColorStop(1, '#ec7f98');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(-s * 0.28, -s * 0.12);
    ctx.bezierCurveTo(-s * 0.36, s * 0.22, -s * 0.12, s * 0.42, 0, s * 0.42);
    ctx.bezierCurveTo(s * 0.12, s * 0.42, s * 0.36, s * 0.22, s * 0.28, -s * 0.12);
    ctx.quadraticCurveTo(0, s * 0.04, -s * 0.28, -s * 0.12);
    ctx.fill();
    ctx.restore();
    // column + glitter heart
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath(); ctx.ellipse(0, -s * 0.02, s * 0.11, s * 0.16, 0, 0, TAU); ctx.fill();
    glitterDots(ctx, 0, s * 0.05, s * 0.22, 14, r, ['#f7d36b', '#ffe9a3', '#d9a33c', '#ffffff'], s * 0.06);
    ctx.restore();
  }
  function bud(ctx, x, y, s) {
    const g = ctx.createRadialGradient(x - s * 0.3, y - s * 0.3, 0, x, y, s);
    g.addColorStop(0, '#fff0f4'); g.addColorStop(1, '#ee9fb8');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(x, y, s * 0.75, s, 0, 0, TAU); ctx.fill();
  }
  function leaf(ctx, x, y, len, wid, ang, r) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.5, -wid, len, 0);
    ctx.quadraticCurveTo(len * 0.5, wid * 0.6, 0, 0);
    const g = ctx.createLinearGradient(0, -wid, 0, wid);
    g.addColorStop(0, '#a9cf7c'); g.addColorStop(0.5, '#6aa557'); g.addColorStop(1, '#4b7f45');
    ctx.fillStyle = g; ctx.globalAlpha = 0.92; ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(230,255,190,.5)'; ctx.lineWidth = Math.max(0.6, wid * 0.08);
    ctx.beginPath(); ctx.moveTo(len * 0.05, 0); ctx.quadraticCurveTo(len * 0.5, -wid * 0.35, len * 0.95, 0); ctx.stroke();
    // glitter on leaves
    for (let i = 0; i < len / 3; i++) {
      const t = r();
      ctx.fillStyle = r() < 0.5 ? '#f3e7a0' : '#dfffd0';
      ctx.globalAlpha = 0.6;
      ctx.fillRect(len * t, (r() - 0.6) * wid * 0.8 * Math.sin(Math.PI * t), 1.3, 1.3);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }
  // a spray: an arching stem with flowers and buds
  function orchidSpray(ctx, x, y, s, ang, seed, opts) {
    const r = rng(seed);
    const o = opts || {};
    const n = o.flowers || 5;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    const pts = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      pts.push([t * s * 6, Math.sin(t * Math.PI * 0.9) * -s * 1.2 + t * t * s * 1.6]);
    }
    // leaves at base
    if (o.leaves !== false) {
      leaf(ctx, -s * 0.2, s * 0.2, s * 3.2, s * 0.55, -2.6 + r() * 0.3, r);
      leaf(ctx, 0, s * 0.1, s * 2.6, s * 0.5, -0.4 + r() * 0.3, r);
    }
    ctx.strokeStyle = '#7d9a5a'; ctx.lineWidth = s * 0.08; ctx.lineCap = 'round';
    ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
    for (let i = 0; i < n; i++) {
      const t = 0.12 + (i / n) * 0.78;
      const p = pts[Math.round(t * 20)];
      const sz = s * lerp(1.15, 0.8, i / n);
      orchid(ctx, p[0] + (r() - 0.5) * s * 0.3, p[1] + s * 0.35 + (r() - 0.5) * s * 0.3, sz, -ang + (r() - 0.5) * 0.7, r, o.tone && r() < 0.5 ? o.tone : 'pink');
    }
    const tip = pts[20];
    bud(ctx, tip[0], tip[1] + s * 0.25, s * 0.32);
    bud(ctx, tip[0] - s * 0.5, tip[1] + s * 0.45, s * 0.26);
    ctx.restore();
  }

  // ---------- horn ----------
  function horn(ctx, path, base, tip, r) {
    // sample the centreline
    const pts = [];
    const N = 90;
    const tmp = [];
    for (let i = 0; i < path.length - 1; i++) {
      const p0 = path[Math.max(0, i - 1)], p1 = path[i], p2 = path[i + 1], p3 = path[Math.min(path.length - 1, i + 2)];
      for (let k = 0; k < 20; k++) {
        const t = k / 20, t2 = t * t, t3 = t2 * t;
        tmp.push([
          0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
      }
    }
    tmp.push(path[path.length - 1]);
    for (let i = 0; i <= N; i++) pts.push(tmp[Math.round((i / N) * (tmp.length - 1))]);
    const W = (t) => lerp(base, tip, Math.pow(t, 0.8));
    const norm = (i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
      return [-dy / d, dx / d];
    };
    // body
    const L = [], R = [];
    for (let i = 0; i <= N; i++) {
      const [nx, ny] = norm(i), w = W(i / N) / 2;
      L.push([pts[i][0] + nx * w, pts[i][1] + ny * w]);
      R.push([pts[i][0] - nx * w, pts[i][1] - ny * w]);
    }
    ctx.save();
    ctx.beginPath();
    L.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
    ctx.closePath();
    const hg = ctx.createLinearGradient(pts[0][0], pts[0][1], pts[N][0], pts[N][1]);
    hg.addColorStop(0, '#b48d63'); hg.addColorStop(0.35, '#d2b183'); hg.addColorStop(0.75, '#e9d2ad'); hg.addColorStop(1, '#f6e6cf');
    ctx.fillStyle = hg; ctx.fill();
    ctx.clip();
    // fine ridges: soft shadow then a thin glint, like ribbed resin
    for (let j = 0; j <= N * 2; j++) {
      const i = j / 2, k = Math.round(i);
      const [nx, ny] = norm(k), w = W(i / N) / 2 + 2;
      const p = pts[k];
      const bow = W(i / N) * 0.25;
      const [tx, ty] = [ny, -nx];
      const off = (j % 2) * 0.5;
      ctx.strokeStyle = j % 2 ? 'rgba(255,247,232,.55)' : 'rgba(125,86,58,.22)';
      ctx.lineWidth = W(i / N) * (j % 2 ? 0.05 : 0.08);
      ctx.beginPath();
      ctx.moveTo(p[0] + nx * w + tx * off, p[1] + ny * w + ty * off);
      ctx.quadraticCurveTo(p[0] + tx * (bow + off), p[1] + ty * (bow + off), p[0] - nx * w + tx * off, p[1] - ny * w + ty * off);
      ctx.stroke();
    }
    // inner shadow along one side, glossy line on the other
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(120,80,55,.22)';
    ctx.lineWidth = base * 0.28;
    ctx.beginPath(); R.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,250,235,.55)';
    ctx.lineWidth = base * 0.12;
    ctx.beginPath();
    for (let i = 0; i <= N; i++) { const [nx, ny] = norm(i), w = W(i / N) * 0.22; const q = [pts[i][0] + nx * w, pts[i][1] + ny * w]; i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }
    ctx.stroke();
    // iridescent and gold glitter through the horn, densest along the lit side
    const HG = ['#fff6d6', '#f5d77c', '#e8b94c', '#ffffff', '#ffd3e6', '#d8d4ff', '#c9f1ff'];
    for (let i = 0; i < 1500; i++) {
      const t = r(), k = Math.round(t * N), [nx, ny] = norm(k), w = W(t) / 2;
      const o = (Math.pow(r(), 0.7) * 2 - 1) * w;
      ctx.fillStyle = HG[(r() * HG.length) | 0];
      ctx.globalAlpha = 0.35 + r() * 0.6;
      const sz = 0.8 + r() * 1.8;
      ctx.fillRect(pts[k][0] + nx * o, pts[k][1] + ny * o, sz, sz);
    }
    // patches of gold leaf pressed into the horn
    for (let i = 0; i < 9; i++) {
      const t = 0.1 + r() * 0.8, k = Math.round(t * N), [nx, ny] = norm(k), w = W(t) / 2;
      ctx.globalAlpha = 0.85;
      goldLeaf(ctx, pts[k][0] + nx * w * 0.3, pts[k][1] + ny * w * 0.3, w * (0.35 + r() * 0.3), r);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    // gold leaf, pearls and crystals set along the outer edge
    for (let i = 3; i < N - 3; i += 2) {
      const t = i / N, [nx, ny] = norm(i), w = W(t) / 2;
      const p = pts[i];
      const roll = r();
      if (roll < 0.3) pearl(ctx, p[0] + nx * w * 0.8, p[1] + ny * w * 0.8, 2 + r() * 2.6, r() < 0.3 ? '#ece6ff' : '#fde9ef');
      else if (roll < 0.42) crystal(ctx, p[0] + nx * w * 0.45, p[1] + ny * w * 0.45, 3 + r() * 4, r() * TAU, r);
    }
    star(ctx, pts[(N * 0.32) | 0][0], pts[(N * 0.32) | 0][1], 9, 0.95);
    return pts;
  }

  // ---------- the goat ----------
  function paintGoat(ctx, seed, noFilter) {
    const r = rng(seed || 2027);
    ctx.save();
    ctx.lineJoin = 'round';

    const M = G.nose;
    const faceFlow = (x, y) => {
      const a = Math.atan2(y - M[1] - 30, x - M[0] + 20);
      return a + 0.12 * Math.sin(y / 40);
    };
    const maneFlow = (x, y) => {
      const spread = (x - 560) / 520;
      let a = Math.PI / 2 - spread * 0.55 + 0.32 * Math.sin(y / 110 + x / 170) + 0.12 * Math.sin(x / 47);
      // near the head, hair sweeps out from behind it
      const dx = x - 560, dy = y - 560, d = Math.hypot(dx, dy);
      if (d < 330) {
        const out = Math.atan2(dy, dx);
        let da = a - out; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
        a = out + da * clamp((d - 150) / 180, 0, 1);
      }
      return a;
    };
    const beardFlow = (x, y) => Math.PI / 2 + 0.18 + 0.12 * Math.sin(y / 35);

    // 1. soft glow behind the goat
    let g = ctx.createRadialGradient(520, 700, 80, 520, 760, 620);
    g.addColorStop(0, 'rgba(255,240,243,.55)'); g.addColorStop(1, 'rgba(255,220,228,0)');
    ctx.fillStyle = g; ctx.fillRect(-100, 0, 1200, 1900);

    // 2. horns (behind the head)
    horn(ctx, G.hornL, 64, 14, r);
    horn(ctx, G.hornR, 62, 14, r);

    // 3. mane base mass, blurred
    // soft blur: canvas filter where supported, otherwise a shadow-only trick (older Safari / WeChat)
    const fb = noFilter || !('filter' in ctx);
    const OFF = 20000;
    const blurOn = (px, col) => {
      if (!fb) { ctx.filter = `blur(${px}px)`; return; }
      const m = ctx.getTransform ? ctx.getTransform() : { a: 1 };
      ctx.translate(OFF, 0);
      ctx.shadowColor = col || 'rgba(255,240,244,1)';
      ctx.shadowBlur = px * 2 * m.a; ctx.shadowOffsetX = -OFF * m.a; ctx.shadowOffsetY = 0;
    };
    const bf = () => { if (fb && typeof ctx.fillStyle === 'string') ctx.shadowColor = ctx.fillStyle; ctx.fill(); };
    ctx.save();
    blurOn(14, '#fbe2e8');
    ctx.beginPath(); smoothPath(ctx, G.mane, true);
    g = ctx.createLinearGradient(0, 380, 0, 1900);
    g.addColorStop(0, '#fff5f6'); g.addColorStop(0.5, '#fbe0e6'); g.addColorStop(1, '#f6c9d3');
    ctx.fillStyle = g; bf();
    ctx.restore();
    // shading under the face
    ctx.save();
    blurOn(30);
    ctx.fillStyle = 'rgba(232,150,170,.35)';
    ctx.beginPath(); ctx.ellipse(520, 930, 210, 90, -0.2, 0, TAU); bf();
    ctx.restore();

    // 4. mane strands: shadow, body, highlight
    const maneBox = bbox(G.mane);
    const maneLayer = (count, len0, len1, w0, w1, color, alpha) => {
      ctx.fillStyle = color;
      for (let i = 0; i < count; i++) {
        const p = randIn(G.mane, r, maneBox); if (!p) continue;
        ctx.globalAlpha = alpha * (0.5 + r() * 0.5);
        strand(ctx, p[0], p[1], maneFlow, lerp(len0, len1, r()), lerp(w0, w1, r()), r, 9, 0.12);
      }
      ctx.globalAlpha = 1;
    };
    maneLayer(900, 80, 220, 6, 12, '#e8a3b3', 0.14);
    maneLayer(1500, 70, 200, 3, 7, '#fbe4ea', 0.3);
    // locks: clumps of strands that share one flowing path, shadow side pink, lit side white
    const lock = (x, y, len, wid, phase) => {
      const steps = 16, st = len / steps, cl = [[x, y]];
      let a = maneFlow(x, y);
      for (let i = 0; i < steps; i++) {
        a = lerp(a, maneFlow(x, y) + 0.28 * Math.sin(i / 3 + phase), 0.5);
        x += Math.cos(a) * st; y += Math.sin(a) * st; cl.push([x, y]);
      }
      const nrm = cl.map((p, i) => {
        const q0 = cl[Math.max(0, i - 1)], q1 = cl[Math.min(steps, i + 1)];
        const dx = q1[0] - q0[0], dy = q1[1] - q0[1], d = Math.hypot(dx, dy) || 1;
        return [-dy / d, dx / d];
      });
      const n = Math.round(wid * 1.7);
      for (let s2 = 0; s2 < n; s2++) {
        const u = s2 / (n - 1) * 2 - 1; // -1 shadow side .. 1 lit side
        const jit = (r() - 0.5) * 0.25;
        const pts = cl.map((p, i) => {
          const t = i / steps, w = wid * 0.5 * (1 - t * 0.75) * (u + jit);
          return [p[0] + nrm[i][0] * w + (r() - 0.5) * 1.2, p[1] + nrm[i][1] * w + (r() - 0.5) * 1.2];
        }).slice((r() * 5) | 0, Math.max(7, Math.round(steps * (0.6 + r() * 0.4))));
        const lit = (u + 1) / 2;
        ctx.fillStyle = lit < 0.3 ? '#e597ab' : lit < 0.6 ? '#fbe3ea' : '#ffffff';
        ctx.globalAlpha = lit < 0.3 ? 0.16 : 0.16 + lit * 0.42;
        taper(ctx, pts, 0.6 + r() * 1.1, 0.1);
      }
      ctx.globalAlpha = 1;
      // a bright glint line down the lock
      ctx.fillStyle = '#ffffff'; ctx.globalAlpha = 0.7;
      taper(ctx, cl.slice(2, 12).map((p, i) => [p[0] + nrm[i + 2][0] * wid * 0.2, p[1] + nrm[i + 2][1] * wid * 0.2]), 1.6, 0.3);
      ctx.globalAlpha = 1;
    };
    for (let i = 0; i < 380; i++) {
      const p = randIn(G.mane, r, maneBox); if (!p) continue;
      if (inPoly(G.face, p[0], p[1]) && p[1] < 820) continue;
      lock(p[0], p[1], 150 + r() * 320, 14 + r() * 24, r() * TAU);
    }
    maneLayer(500, 90, 240, 1.1, 2, '#ffffff', 0.7);
    // wisps escaping the outline
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 380; i++) {
      const k = (r() * G.mane.length) | 0;
      const a = G.mane[k], b = G.mane[(k + 1) % G.mane.length];
      const t = r();
      const x = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t);
      if (y > 1800) continue;
      ctx.globalAlpha = 0.25 + r() * 0.45;
      strand(ctx, x + (r() - 0.5) * 30, y + (r() - 0.5) * 30, (xx, yy) => maneFlow(xx, yy) + (x < 500 ? 0.35 : -0.35), 60 + r() * 160, 1 + r() * 2.2, r, 10, 0.2);
    }
    ctx.globalAlpha = 1;

    // 5. ears
    const ear = (poly, base, tipP) => {
      ctx.save();
      ctx.beginPath(); smoothPath(ctx, poly, true);
      const eg = ctx.createLinearGradient(base[0], base[1], tipP[0], tipP[1]);
      eg.addColorStop(0, '#fbe6ea'); eg.addColorStop(1, '#fff7f8');
      ctx.fillStyle = eg; ctx.fill();
      ctx.clip();
      // pink inner ear
      ctx.save();
      blurOn(6);
      ctx.fillStyle = 'rgba(241,140,160,.55)';
      ctx.beginPath(); ctx.ellipse(lerp(base[0], tipP[0], 0.5), lerp(base[1], tipP[1], 0.5) + 6, Math.hypot(tipP[0] - base[0], tipP[1] - base[1]) * 0.32, 14, Math.atan2(tipP[1] - base[1], tipP[0] - base[0]), 0, TAU); bf();
      ctx.restore();
      const ang = Math.atan2(tipP[1] - base[1], tipP[0] - base[0]);
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 160; i++) {
        const p = randIn(poly, r); if (!p) continue;
        ctx.globalAlpha = 0.25 + r() * 0.4;
        strand(ctx, p[0], p[1], () => ang + (r() - 0.5) * 0.3, 14 + r() * 26, 1.2 + r() * 1.6, r, 5, 0.1);
      }
      ctx.globalAlpha = 1;
      ctx.restore();
      // fluffy rim
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 70; i++) {
        const k = (r() * poly.length) | 0, a = poly[k], b = poly[(k + 1) % poly.length], t = r();
        ctx.globalAlpha = 0.35 + r() * 0.4;
        strand(ctx, lerp(a[0], b[0], t), lerp(a[1], b[1], t), () => ang + (r() - 0.5) * 1.2, 10 + r() * 22, 1 + r(), r, 5, 0.2);
      }
      ctx.globalAlpha = 1;
    };
    ear(G.earL, [462, 540], [240, 570]);
    ear(G.earR, [700, 540], [900, 480]);

    // 6. face mass
    ctx.save();
    blurOn(5, '#fff3f5');
    ctx.beginPath(); smoothPath(ctx, G.face, true);
    g = ctx.createRadialGradient(540, 560, 30, 520, 660, 330);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.6, '#fff1f3'); g.addColorStop(1, '#f5cdd5');
    ctx.fillStyle = g; bf();
    ctx.restore();
    // soft modelling: shadow down the far side of the face, blush on cheek
    ctx.save();
    ctx.beginPath(); smoothPath(ctx, G.face, true); ctx.clip();
    blurOn(18);
    ctx.fillStyle = 'rgba(226,150,168,.32)';
    ctx.beginPath(); ctx.ellipse(400, 700, 50, 170, 0.35, 0, TAU); bf();
    ctx.fillStyle = 'rgba(246,160,176,.30)';
    ctx.beginPath(); ctx.ellipse(610, 700, 70, 50, -0.4, 0, TAU); bf();
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    ctx.beginPath(); ctx.ellipse(520, 520, 70, 90, 0.4, 0, TAU); bf();
    ctx.restore();
    // face hair
    const faceBox = bbox(G.face);
    const faceLayer = (count, l0, l1, w0, w1, col, al) => {
      ctx.fillStyle = col;
      for (let i = 0; i < count; i++) {
        const p = randIn(G.face, r, faceBox); if (!p) continue;
        if (Math.hypot(p[0] - M[0], p[1] - M[1]) < 34) continue;
        ctx.globalAlpha = al * (0.5 + r() * 0.5);
        strand(ctx, p[0], p[1], faceFlow, lerp(l0, l1, r()), lerp(w0, w1, r()), r, 5, 0.1);
      }
      ctx.globalAlpha = 1;
    };
    faceLayer(500, 14, 30, 2.5, 4, '#efc2cb', 0.25);
    faceLayer(1400, 12, 28, 1.4, 2.6, '#ffffff', 0.45);
    // fringe of hair on the forehead falling between the horns
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 260; i++) {
      const x = lerp(470, 690, r()), y = lerp(380, 470, r());
      ctx.globalAlpha = 0.3 + r() * 0.5;
      strand(ctx, x, y, (xx, yy) => -Math.PI / 2 + (xx - 580) / 160 + 0.3 * Math.sin(yy / 20), 25 + r() * 50, 1.2 + r() * 2, r, 6, 0.25);
    }
    ctx.globalAlpha = 1;
    // cheek fluff flowing back into the mane
    for (let i = 0; i < 320; i++) {
      const x = lerp(560, 720, r()), y = lerp(600, 820, r());
      if (!inPoly(G.face, x, y)) continue;
      ctx.globalAlpha = 0.3 + r() * 0.5;
      strand(ctx, x, y, () => 0.6 + r() * 0.5, 30 + r() * 50, 1.2 + r() * 1.8, r, 6, 0.2);
    }
    ctx.globalAlpha = 1;

    // 7. beard
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 520; i++) {
      const p = randIn(G.beard, r); if (!p) continue;
      ctx.globalAlpha = 0.25 + r() * 0.55;
      strand(ctx, p[0], p[1], beardFlow, 40 + r() * 120, 1.4 + r() * 2.6, r, 8, 0.1);
    }
    ctx.globalAlpha = 1;

    // 8. muzzle, nose, mouth
    ctx.save();
    blurOn(6);
    ctx.fillStyle = 'rgba(255,214,222,.8)';
    ctx.beginPath(); ctx.ellipse(398, 830, 36, 30, -0.4, 0, TAU); bf();
    ctx.restore();
    g = ctx.createRadialGradient(M[0] - 4, M[1] - 6, 2, M[0], M[1], 22);
    g.addColorStop(0, '#ffc6cf'); g.addColorStop(0.6, '#f08f9f'); g.addColorStop(1, 'rgba(232,128,146,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(M[0], M[1], 22, 16, -0.35, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(176,70,92,.75)';
    ctx.beginPath(); ctx.ellipse(M[0] - 7, M[1] + 3, 4.5, 2.6, 0.6, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(M[0] + 9, M[1] - 1, 4.5, 2.4, -0.2, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.8)';
    ctx.beginPath(); ctx.ellipse(M[0] - 2, M[1] - 9, 6, 2.6, -0.3, 0, TAU); ctx.fill();
    // gentle smile
    ctx.strokeStyle = 'rgba(196,92,110,.75)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(M[0] + 2, M[1] + 22); ctx.quadraticCurveTo(M[0] + 6, M[1] + 40, M[0] + 30, M[1] + 46); ctx.quadraticCurveTo(M[0] + 46, M[1] + 46, M[0] + 54, M[1] + 36); ctx.stroke();

    // 9. eyes
    eye(ctx, G.eyeNear[0], G.eyeNear[1], 32, 0.16, r, true);
    eye(ctx, G.eyeFar[0], G.eyeFar[1], 19, 0.08, r, false);

    // 10. forehead jewel: crystals and gold beads in a starburst
    const J = G.jewel;
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU - Math.PI / 2;
      for (let d = 18; d < 62; d += 9) {
        const x = J[0] + Math.cos(a) * d * (k % 2 ? 0.7 : 1), y = J[1] + Math.sin(a) * d * (k % 2 ? 0.7 : 1);
        if (d > 50 && k % 2) continue;
        ctx.fillStyle = d % 2 ? '#e9bd4f' : '#f7dc8a';
        ctx.beginPath(); ctx.arc(x, y, 3.4 - d / 30, 0, TAU); ctx.fill();
      }
    }
    for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; crystal(ctx, J[0] + Math.cos(a) * 18, J[1] + Math.sin(a) * 18, 5, a + Math.PI / 2, r); }
    crystal(ctx, J[0], J[1] + 34, 8, 0, r);
    pearl(ctx, J[0], J[1], 9, '#fff4f8');
    star(ctx, J[0] + 3, J[1] - 3, 12, 1);

    // 11. orchid crown over the near ear, trailing down the mane
    leaf(ctx, 640, 470, 120, 20, -0.9, r);
    leaf(ctx, 680, 520, 110, 18, -0.2, r);
    leaf(ctx, 700, 600, 100, 16, 0.4, r);
    const crown = [[600, 448, 40], [664, 470, 46], [618, 520, 38], [708, 540, 42], [690, 610, 38], [742, 640, 34], [720, 710, 32], [770, 760, 28], [752, 830, 26]];
    crown.forEach(([x, y, s], i) => orchid(ctx, x, y, s, (r() - 0.5) * 0.9, r, i % 3 === 2 ? 'blue' : 'pink'));
    bud(ctx, 792, 880, 10); bud(ctx, 770, 904, 8); bud(ctx, 806, 918, 7);
    // a small spray tucked by the far ear
    orchid(ctx, 432, 486, 24, 0.3, r, 'blue');
    orchid(ctx, 404, 518, 20, -0.4, r, 'pink');

    // 12. strings of pearls and crystals hanging from the horns into the mane
    const swag = (pts, n, rad) => {
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1);
        const x = lerp(pts[0][0], pts[2][0], t), yb = lerp(pts[0][1], pts[2][1], t);
        const y = yb + Math.sin(t * Math.PI) * pts[1][1];
        if (i % 5 === 2) crystal(ctx, x, y, rad * 1.3, 0, r); else pearl(ctx, x, y, rad, i % 3 ? '#fde9ef' : '#efe6ff');
      }
    };
    swag([[226, 390], [0, 90], [300, 540]], 16, 3.6);
    swag([[866, 384], [0, 110], [826, 560]], 18, 3.6);
    // drops on fine threads
    [[250, 420], [884, 400], [300, 600], [840, 640]].forEach(([x, y]) => {
      ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 60); ctx.stroke();
      for (let k = 0; k < 4; k++) pearl(ctx, x, y + 12 + k * 14, 2.6);
      crystal(ctx, x, y + 74, 6, 0, r);
    });

    // 13. glitter, gold leaf and gems scattered through the mane
    for (let i = 0; i < 2200; i++) {
      const p = randIn(G.mane, r, maneBox); if (!p) continue;
      ctx.fillStyle = IRIS[(r() * IRIS.length) | 0];
      ctx.globalAlpha = 0.4 + r() * 0.6;
      const s = 1 + r() * 1.8; ctx.fillRect(p[0], p[1], s, s);
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 42; i++) { const p = randIn(G.mane, r, maneBox); if (p) goldLeaf(ctx, p[0], p[1], 3 + r() * 7, r); }
    for (let i = 0; i < 26; i++) { const p = randIn(G.mane, r, maneBox); if (p && p[1] > 860) crystal(ctx, p[0], p[1], 3 + r() * 4, r() * TAU, r); }
    // flowing lines of tiny beads following the hair
    for (let k = 0; k < 9; k++) {
      let p = randIn(G.mane, r, maneBox); if (!p || p[1] < 700) continue;
      let [x, y] = p;
      for (let i = 0; i < 16; i++) {
        const a = maneFlow(x, y); x += Math.cos(a) * 15; y += Math.sin(a) * 15;
        if (y > 1880) break;
        if (r() < 0.75) pearl(ctx, x, y, 1.6 + r() * 1.8, r() < 0.3 ? '#e8e2ff' : '#ffe7ef');
      }
    }
    for (let i = 0; i < 14; i++) { const p = randIn(G.mane, r, maneBox); if (p) star(ctx, p[0], p[1], 3 + r() * 5, 0.9); }
    // 14. pearly sheen: soft light and faint holographic tints laid over the fur
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    [[560, 640, 240, '255,255,255', 0.18], [300, 1000, 300, '214,206,255', 0.16], [760, 1100, 320, '206,244,255', 0.12], [560, 1350, 360, '255,236,214', 0.14]].forEach(([x, y, rad, c, a]) => {
      const sg = ctx.createRadialGradient(x, y, 0, x, y, rad);
      sg.addColorStop(0, `rgba(${c},${a})`); sg.addColorStop(1, `rgba(${c},0)`);
      ctx.fillStyle = sg; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    });
    ctx.restore();
    ctx.restore();
  }

  function eye(ctx, x, y, s, tilt, r, near) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(tilt);
    // soft shadow socket
    ctx.fillStyle = 'rgba(225,160,176,.16)';
    ctx.beginPath(); ctx.ellipse(0, 1, s * 1.2, s * 0.75, 0, 0, TAU); ctx.fill();
    // almond shape
    ctx.beginPath();
    ctx.moveTo(-s, 0);
    ctx.bezierCurveTo(-s * 0.5, -s * 0.72, s * 0.5, -s * 0.72, s, -s * 0.05);
    ctx.bezierCurveTo(s * 0.5, s * 0.55, -s * 0.5, s * 0.55, -s, 0);
    ctx.closePath();
    ctx.save(); ctx.clip();
    const g = ctx.createRadialGradient(-s * 0.05, -s * 0.05, s * 0.05, 0, 0, s * 0.75);
    g.addColorStop(0, '#2b2a4a'); g.addColorStop(0.45, '#55618f'); g.addColorStop(0.8, '#8f9cc6'); g.addColorStop(1, '#6b5a72');
    ctx.fillStyle = g; ctx.fillRect(-s, -s, s * 2, s * 2);
    ctx.fillStyle = '#1b1528';
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.42, s * 0.24, 0, 0, TAU); ctx.fill();
    // upper lid shadow
    ctx.fillStyle = 'rgba(80,40,60,.35)'; ctx.fillRect(-s, -s, s * 2, s * 0.45);
    ctx.restore();
    // catch lights
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(-s * 0.28, -s * 0.18, s * 0.17, s * 0.12, -0.4, 0, TAU); ctx.fill();
    ctx.globalAlpha = 0.7;
    ctx.beginPath(); ctx.arc(s * 0.3, s * 0.12, s * 0.07, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
    // lid line
    ctx.strokeStyle = '#5b3646'; ctx.lineWidth = Math.max(1.4, s * 0.1); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-s * 1.02, 0.5); ctx.bezierCurveTo(-s * 0.5, -s * 0.74, s * 0.5, -s * 0.74, s * 1.02, -s * 0.06); ctx.stroke();
    // lashes
    ctx.lineWidth = Math.max(1, s * 0.05);
    const n = near ? 11 : 6;
    for (let i = 0; i < n; i++) {
      const t = 0.15 + (i / (n - 1)) * 0.8;
      const px = lerp(-s, s, t), py = -Math.sin(t * Math.PI) * s * 0.55;
      ctx.beginPath(); ctx.moveTo(px, py);
      ctx.quadraticCurveTo(px + s * 0.2, py - s * 0.25, px + s * (0.32 + t * 0.2), py - s * (0.22 + 0.25 * Math.sin(t * Math.PI)));
      ctx.stroke();
    }
    // tiny sparkle on the lower lash line
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    for (let i = 0; i < 6; i++) ctx.fillRect(lerp(-s * 0.6, s * 0.6, i / 5), s * 0.42 + (i % 2) * 2, 1.4, 1.4);
    ctx.restore();
  }

  // eyelid used for the blink (drawn over the eye in fur colour)
  function eyelid(ctx, x, y, s, tilt, amount) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(tilt);
    ctx.beginPath();
    const yb = lerp(-s * 0.72, s * 0.5, amount);
    ctx.moveTo(-s * 1.15, 0);
    ctx.bezierCurveTo(-s * 0.5, -s * 0.85, s * 0.5, -s * 0.85, s * 1.15, -s * 0.05);
    ctx.bezierCurveTo(s * 0.5, yb, -s * 0.5, yb, -s * 1.15, 0);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, -s, 0, s * 0.5);
    g.addColorStop(0, '#fff6f7'); g.addColorStop(1, '#f6d4db');
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = '#5b3646'; ctx.lineWidth = Math.max(1.4, s * 0.1); ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-s * 1.02, 0.5);
    ctx.bezierCurveTo(-s * 0.5, yb * 0.9, s * 0.5, yb * 0.9, s * 1.02, -s * 0.06);
    ctx.stroke();
    ctx.restore();
  }

  // ---------- background ----------
  function paintBackground(ctx, W, H, seed, opts) {
    const r = rng(seed || 7);
    const o = opts || {};
    const S = Math.min(W, H) / 400; // scale for details
    let g = ctx.createLinearGradient(0, 0, W * 0.3, H);
    g.addColorStop(0, '#f6c1c6'); g.addColorStop(0.45, '#ec9aa6'); g.addColorStop(1, '#e48896');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // watercolour blooms
    for (let i = 0; i < 14; i++) {
      const x = r() * W, y = r() * H, rad = (80 + r() * 200) * S;
      g = ctx.createRadialGradient(x, y, 0, x, y, rad);
      const c = r() < 0.5 ? '255,214,222' : r() < 0.5 ? '214,140,170' : '232,180,220';
      g.addColorStop(0, `rgba(${c},.28)`); g.addColorStop(1, `rgba(${c},0)`);
      ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    // faint misty mountains in pale mauve (a nod to the ink landscape)
    const ridge = (base, amp, col, alpha, wave) => {
      ctx.beginPath(); ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 6) {
        const t = x / W;
        const y = base - amp * (Math.sin(t * Math.PI * wave + 1.3) * 0.5 + 0.5) * (0.6 + 0.4 * Math.sin(t * 13 + wave)) - amp * 0.18 * Math.sin(t * 41);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H); ctx.closePath();
      const mg = ctx.createLinearGradient(0, base - amp, 0, H);
      mg.addColorStop(0, `rgba(${col},${alpha})`); mg.addColorStop(0.5, `rgba(${col},${alpha * 0.45})`); mg.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = mg; ctx.fill();
    };
    ridge(H * 0.74, H * 0.16, '196,120,150', 0.22, 2.2);
    ridge(H * 0.84, H * 0.13, '176,100,135', 0.2, 3.1);
    // glitter grain (every pixel a little different, like glitter paper)
    try {
      const sw = Math.max(1, Math.round(W)), sh = Math.max(1, Math.round(H));
      const img = ctx.getImageData(0, 0, sw, sh), d = img.data;
      for (let i = 0; i < d.length; i += 4) {
        const n = r();
        let k = (n - 0.5) * 26;
        if (n > 0.993) k = 50 + r() * 60; // bright specks
        d[i] = clamp(d[i] + k, 0, 255); d[i + 1] = clamp(d[i + 1] + k * 0.9, 0, 255); d[i + 2] = clamp(d[i + 2] + k * 0.95, 0, 255);
      }
      ctx.putImageData(img, 0, 0);
    } catch (e) { /* tainted or unsupported: skip grain */ }
    // iridescent glitter
    for (let i = 0; i < W * H * 0.0022; i++) {
      ctx.fillStyle = IRIS[(r() * IRIS.length) | 0];
      ctx.globalAlpha = 0.3 + r() * 0.6;
      const s = (0.5 + r() * 1.1) * S;
      ctx.fillRect(r() * W, r() * H, s, s);
    }
    ctx.globalAlpha = 1;
    // gold leaf flakes
    for (let i = 0; i < (o.leaf || 22); i++) goldLeaf(ctx, r() * W, r() * H, (1.5 + r() * 4.5) * S, r);
    for (let i = 0; i < 16; i++) star(ctx, r() * W, r() * H, (1.5 + r() * 3) * S, 0.85);
    // tiny crystals
    for (let i = 0; i < 18; i++) crystal(ctx, r() * W, r() * H, (2 + r() * 3) * S, r() * TAU, r);
  }

  // ---------- warm gold oil-paint ground (matches the XYLab paintings) ----------
  function paintGoldBackground(ctx, W, H, seed) {
    const r = rng(seed || 8);
    const S = Math.min(W, H) / 400;
    let g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#e2c286'); g.addColorStop(0.45, '#d8b473'); g.addColorStop(0.8, '#c99f63'); g.addColorStop(1, '#b58856');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // loose oil-paint strokes
    for (let i = 0; i < 520; i++) {
      const x = r() * W, y = r() * H, len = (20 + r() * 70) * S, a = -0.5 + (r() - 0.5) * 0.9;
      const light = r() < 0.55;
      ctx.strokeStyle = light ? `rgba(250,226,170,${0.06 + r() * 0.1})` : `rgba(150,105,55,${0.04 + r() * 0.07})`;
      ctx.lineWidth = (3 + r() * 9) * S; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + Math.cos(a) * len * 0.5 + (r() - 0.5) * 10 * S, y + Math.sin(a) * len * 0.5 + (r() - 0.5) * 10 * S, x + Math.cos(a) * len, y + Math.sin(a) * len);
      ctx.stroke();
    }
    // light rays from the upper left
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 5; i++) {
      const a0 = 0.4 + i * 0.19 + r() * 0.08, a1 = a0 + 0.05 + r() * 0.08;
      const ox = W * (0.05 + r() * 0.15), oy = -H * 0.05, R = Math.hypot(W, H) * 1.1;
      const rg = ctx.createLinearGradient(ox, oy, ox + Math.cos(a0) * R * 0.7, oy + Math.sin(a0) * R * 0.7);
      rg.addColorStop(0, 'rgba(255,246,214,.2)'); rg.addColorStop(1, 'rgba(255,246,214,0)');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + Math.cos(a0) * R, oy + Math.sin(a0) * R); ctx.lineTo(ox + Math.cos(a1) * R, oy + Math.sin(a1) * R); ctx.closePath(); ctx.fill();
    }
    g = ctx.createRadialGradient(W * 0.2, 0, 0, W * 0.2, 0, Math.max(W, H) * 0.7);
    g.addColorStop(0, 'rgba(255,240,200,.45)'); g.addColorStop(1, 'rgba(255,240,200,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.restore();
    // canvas grain
    try {
      const img = ctx.getImageData(0, 0, Math.round(W), Math.round(H)), d = img.data;
      for (let i = 0; i < d.length; i += 4) { const k = (r() - 0.5) * 12; d[i] += k; d[i + 1] += k; d[i + 2] += k * 0.8; }
      ctx.putImageData(img, 0, 0);
    } catch (e) { /* skip */ }
    // floating gold dust and a few pink petals
    for (let i = 0; i < 160; i++) {
      const x = r() * W, y = r() * H * 0.85, s = (0.6 + r() * 1.8) * S;
      const dg = ctx.createRadialGradient(x, y, 0, x, y, s * 2.2);
      dg.addColorStop(0, `rgba(255,244,200,${0.5 + r() * 0.5})`); dg.addColorStop(1, 'rgba(255,244,200,0)');
      ctx.fillStyle = dg; ctx.fillRect(x - s * 2.2, y - s * 2.2, s * 4.4, s * 4.4);
    }
    for (let i = 0; i < 9; i++) {
      const x = r() * W, y = r() * H * 0.6, s = (4 + r() * 4) * S;
      ctx.save(); ctx.translate(x, y); ctx.rotate(r() * TAU);
      const pg = ctx.createLinearGradient(-s, 0, s, 0); pg.addColorStop(0, '#f7c9cf'); pg.addColorStop(1, '#e898a6');
      ctx.fillStyle = pg; ctx.globalAlpha = 0.85;
      ctx.beginPath(); ctx.ellipse(0, 0, s, s * 0.55, 0, 0, TAU); ctx.fill();
      ctx.restore();
    }
  }

  // ---------- lantern and 福 charm ----------
  function lantern(ctx, x, y, s, r) {
    ctx.save(); ctx.translate(x, y);
    // cord
    ctx.strokeStyle = '#c99a3f'; ctx.lineWidth = s * 0.05;
    ctx.beginPath(); ctx.moveTo(0, -s * 2.6); ctx.lineTo(0, -s * 0.95); ctx.stroke();
    // caps
    const cap = (yy) => {
      const cg = ctx.createLinearGradient(-s * 0.45, 0, s * 0.45, 0);
      cg.addColorStop(0, '#9a6a1f'); cg.addColorStop(0.5, '#f7d57a'); cg.addColorStop(1, '#9a6a1f');
      ctx.fillStyle = cg; ctx.fillRect(-s * 0.45, yy, s * 0.9, s * 0.16);
    };
    // body
    ctx.beginPath(); ctx.ellipse(0, 0, s, s * 0.88, 0, 0, TAU);
    const g = ctx.createRadialGradient(-s * 0.3, -s * 0.25, s * 0.1, 0, 0, s);
    g.addColorStop(0, '#ffc2b8'); g.addColorStop(0.45, '#ef6a72'); g.addColorStop(1, '#b8344c');
    ctx.fillStyle = g; ctx.fill();
    // ribs
    ctx.save(); ctx.clip();
    ctx.strokeStyle = 'rgba(255,214,140,.55)'; ctx.lineWidth = s * 0.035;
    for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.ellipse(0, 0, Math.abs(k) * s * 0.3 + 0.01, s * 0.88, 0, 0, TAU); ctx.stroke(); }
    // glow
    const gl = ctx.createRadialGradient(0, s * 0.1, 0, 0, 0, s);
    gl.addColorStop(0, 'rgba(255,236,170,.55)'); gl.addColorStop(1, 'rgba(255,236,170,0)');
    ctx.fillStyle = gl; ctx.fillRect(-s, -s, s * 2, s * 2);
    ctx.restore();
    cap(-s * 0.96); cap(s * 0.8);
    // tassel
    for (let k = 0; k < 14; k++) {
      ctx.strokeStyle = k % 2 ? '#f0c75e' : '#d6513e'; ctx.lineWidth = s * 0.04;
      ctx.beginPath(); ctx.moveTo((k - 7) * s * 0.025, s * 1.0); ctx.lineTo((k - 7) * s * 0.04, s * 1.75); ctx.stroke();
    }
    ctx.fillStyle = '#f0c75e'; ctx.beginPath(); ctx.arc(0, s * 1.0, s * 0.1, 0, TAU); ctx.fill();
    glitterDots(ctx, 0, 0, s * 0.9, 40, r || rng(3), ['#fff1c0', '#ffd27a', '#ffffff'], s * 0.04);
    ctx.restore();
  }
  function fuCharm(ctx, x, y, s, font) {
    ctx.save(); ctx.translate(x, y);
    ctx.strokeStyle = '#c99a3f'; ctx.lineWidth = s * 0.05;
    ctx.beginPath(); ctx.moveTo(0, -s * 2.2); ctx.lineTo(0, -s * 0.95); ctx.stroke();
    ctx.rotate(Math.PI / 4);
    const g = ctx.createLinearGradient(-s, -s, s, s);
    g.addColorStop(0, '#f2647a'); g.addColorStop(1, '#a8233b');
    ctx.fillStyle = g; ctx.fillRect(-s * 0.68, -s * 0.68, s * 1.36, s * 1.36);
    ctx.strokeStyle = '#f3cd72'; ctx.lineWidth = s * 0.05; ctx.strokeRect(-s * 0.6, -s * 0.6, s * 1.2, s * 1.2);
    ctx.rotate(-Math.PI / 4 + Math.PI); // the 福 is hung upside down: 福到了
    const tg = ctx.createLinearGradient(0, -s * 0.5, 0, s * 0.5);
    tg.addColorStop(0, '#fff2b8'); tg.addColorStop(1, '#e0aa3e');
    ctx.fillStyle = tg;
    ctx.font = `${s * 0.95}px ${font || '"Ma Shan Zheng", "STKaiti", serif'}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('福', 0, s * 0.04);
    ctx.restore();
  }

  root.GoatArt = { G, rng, paintGoat, paintBackground, paintGoldBackground, orchidSpray, lantern, fuCharm, eyelid, star, goldLeaf, crystal, pearl };
})(typeof window !== 'undefined' ? window : globalThis);
