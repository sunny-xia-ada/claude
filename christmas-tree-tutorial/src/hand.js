/* An original drawn hand (palm view), posed by the same 21 points the page's gesture code reads.
   Units: wrist at (0,0), y up, palm height 1. Thumb on the left, as you see your own right hand in a mirror. */
(() => {
  const MCP = [[-.33, .93], [-.10, 1.0], [.13, .95], [.34, .82]], L = [[.44, .27, .21], [.5, .3, .22], [.45, .28, .21], [.34, .21, .18]];
  const rad = (d) => d * Math.PI / 180;
  function finger(k, ang, fold) { // fold 0 straight .. 1 curled into the palm
    const [bx, by] = MCP[k], l = L[k], a = rad(ang), dx = Math.sin(a), dy = Math.cos(a);
    const open = [l[0], l[0] + l[1], l[0] + l[1] + l[2]], shut = [.24, .06, -.17];
    const p = [[bx, by]];
    for (let j = 0; j < 3; j++) { const d = open[j] + (shut[j] - open[j]) * fold; p.push([bx + dx * d * (1 - fold * .5), by + dy * d]); }
    return p;
  }
  const pose = (thumb, f) => [[0, 0], ...thumb, ...f.flatMap((x, k) => Array.isArray(x[0]) ? [MCP[k], ...x] : finger(k, x[0], x[1]))];
  const T = {
    open: [[-.27, .24], [-.52, .5], [-.72, .74], [-.88, .97]], fist: [[-.27, .24], [-.44, .5], [-.27, .69], [-.02, .7]],
    peace: [[-.27, .24], [-.43, .48], [-.22, .62], [.06, .66]], pinch: [[-.27, .24], [-.52, .52], [-.68, .84], [-.66, 1.14]],
    bunch: [[-.25, .26], [-.42, .58], [-.36, .98], [-.2, 1.34]],
  };
  const POSES = {
    open: pose(T.open, [[-15, 0], [-3, 0], [9, 0], [23, 0]]),
    rest: pose([[-.27, .24], [-.48, .52], [-.6, .78], [-.66, 1.0]], [[-6, .22], [0, .2], [6, .24], [14, .28]]),
    fist: pose(T.fist, [[-2, 1], [0, 1], [2, 1], [5, 1]]),
    peace: pose(T.peace, [[-14, 0], [12, 0], [3, 1], [6, 1]]),
    point: pose(T.peace, [[-4, 0], [0, 1], [2, 1], [5, 1]]),
    pinch: pose(T.pinch, [[[-.52, 1.3], [-.66, 1.36], [-.7, 1.19]], [0, .04], [10, 0], [22, 0]]),
    unpinch: pose(T.open, [[-13, .1], [-1, .02], [10, 0], [22, 0]]),
    bunch: pose(T.bunch, [[[-.34, 1.28], [-.25, 1.5], [-.15, 1.62]], [[-.12, 1.36], [-.1, 1.58], [-.08, 1.7]], [[.08, 1.3], [.04, 1.52], [-.01, 1.65]], [[.24, 1.12], [.16, 1.36], [.07, 1.52]]]),
  };
  const FOLD = { open: [0, 0, 0, 0, 0], rest: [0, 0, 0, 0, 0], fist: [1, 1, 1, 1, 1], peace: [1, 0, 0, 1, 1], point: [1, 0, 1, 1, 1], pinch: [.0, 0, 0, 0, 0], unpinch: [0, 0, 0, 0, 0], bunch: [1, 0, 0, 0, 0] };
  const mix = (a, b, t) => a + (b - a) * t, ease = (t) => (t = Math.max(0, Math.min(1, t)), t * t * (3 - 2 * t));
  function blend(a, b, t) { t = ease(t); return { p: POSES[a].map((q, i) => [mix(q[0], POSES[b][i][0], t), mix(q[1], POSES[b][i][1], t)]), f: FOLD[a].map((v, i) => mix(v, FOLD[b][i], t)) }; }
  const CH = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]], W = [[.3, .25, .215, .19], [.25, .225, .205, .18], [.255, .23, .21, .185], [.245, .22, .2, .175], [.215, .19, .175, .155]];
  const INK = '#4d2c20', SK = '#f4d2b4';
  let tmp = null;
  function draw(g, h, x, y, s, o = {}) { // wrist at x,y; s = pixels per unit
    const S = Math.ceil(s * 4.2), D = o.res || 1; tmp = tmp || document.createElement('canvas');
    tmp.width = tmp.height = S * D; const c = tmp.getContext('2d'); c.scale(D, D); c.translate(S / 2, S * .72); c.scale(s, -s); c.lineCap = c.lineJoin = 'round';
    const P = h.p, ow = o.ow || .055;
    const seg = (k, grow, col) => { const id = CH[k], w = W[k]; c.strokeStyle = c.fillStyle = col;
      for (let j = 0; j < 3; j++) { const a = P[id[j]], b = P[id[j + 1]], ra = w[j] / 2 + grow, rb = w[j + 1] / 2 + grow, d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-3, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d;
        c.beginPath(); c.arc(a[0], a[1], ra, 0, 7); c.fill(); c.beginPath(); c.arc(b[0], b[1], rb, 0, 7); c.fill();
        c.beginPath(); c.moveTo(a[0] + nx * ra, a[1] + ny * ra); c.lineTo(b[0] + nx * rb, b[1] + ny * rb); c.lineTo(b[0] - nx * rb, b[1] - ny * rb); c.lineTo(a[0] - nx * ra, a[1] - ny * ra); c.fill(); } };
    const palm = (grow, col) => { c.fillStyle = c.strokeStyle = col; c.lineWidth = .16 + grow * 2; c.beginPath(); c.moveTo(-.17, -.02); c.bezierCurveTo(-.3, .2, -.4, .5, -.37, .86); c.quadraticCurveTo(-.1, 1.02, .16, .95); c.quadraticCurveTo(.38, .86, .37, .72); c.bezierCurveTo(.42, .45, .28, .2, .19, -.02); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.lineWidth = .46 + grow * 2; c.moveTo(0, .1); c.lineTo(0, -.5); c.stroke(); };
    const groups = [0, 1, 2, 3, 4];
    palm(ow, INK); groups.forEach((k) => seg(k, ow, INK)); palm(0, SK); groups.forEach((k) => seg(k, 0, SK));
    c.globalCompositeOperation = 'source-atop'; // soft colour, kept inside the ink line
    const blush = (px, py, r, col) => { const q = c.createRadialGradient(px, py, 0, px, py, r); q.addColorStop(0, col); q.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); c.fillStyle = q; c.fillRect(px - r, py - r, 2 * r, 2 * r); };
    blush(-.24, .4, .3, 'rgba(226,140,110,.30)'); blush(.22, .3, .28, 'rgba(226,140,110,.22)'); blush(0, .85, .3, 'rgba(226,140,110,.16)');
    [8, 12, 16, 20, 4].forEach((i) => blush(P[i][0], P[i][1], .16, 'rgba(226,125,100,.42)'));
    c.strokeStyle = 'rgba(150,84,60,.55)'; c.lineWidth = .022; const palmOpen = 1 - Math.max(h.f[2], h.f[3]);
    if (palmOpen > .4) { c.globalAlpha = palmOpen; c.beginPath(); c.moveTo(-.33, .72); c.quadraticCurveTo(-.05, .66, .06, .3); c.stroke(); c.beginPath(); c.moveTo(-.33, .7); c.quadraticCurveTo(.02, .62, .3, .46); c.stroke(); c.beginPath(); c.moveTo(-.16, .82); c.quadraticCurveTo(.1, .66, .36, .68); c.stroke(); c.globalAlpha = 1; }
    for (let k = 1; k < 5; k++) if (h.f[k] < .5) [1, 2].forEach((j) => { const a = P[CH[k][j - 1]], b = P[CH[k][j]], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, w = W[k][j] * .3; c.beginPath(); c.moveTo(b[0] - nx * w, b[1] - ny * w); c.lineTo(b[0] + nx * w, b[1] + ny * w); c.stroke(); });
    c.globalCompositeOperation = 'source-over';
    [4, 3, 2, 1, 0].forEach((k) => { if (h.f[k] < .05) return; c.globalAlpha = Math.min(1, h.f[k] * 1.4); seg(k, ow * .8, INK); seg(k, 0, SK); if (!k) { c.fillStyle = SK; c.beginPath(); c.arc(P[1][0] + .03, P[1][1], W[0][0] / 2 + .045, 0, 7); c.fill(); } c.save(); const t = P[CH[k][3]]; c.globalAlpha *= .6; blush(t[0], t[1], .11, 'rgba(226,125,100,.55)'); c.restore(); }); c.globalAlpha = 1;
    // sleeve: red brocade with a white cuff
    if (!o.bare) { c.fillStyle = INK; c.beginPath(); c.roundRect(-.4, -1.35, .8, 1.12, .1); c.fill(); c.fillStyle = '#a93525'; c.beginPath(); c.roundRect(-.35, -1.4, .7, 1.1, .06); c.fill();
      c.strokeStyle = 'rgba(236,196,120,.75)'; c.lineWidth = .025; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { c.beginPath(); c.arc(-.22 + i * .22 + (j % 2) * .11, -.66 - j * .2, .06, 0, 7); c.stroke(); }
      c.fillStyle = INK; c.beginPath(); c.roundRect(-.47, -.5, .94, .34, .17); c.fill(); c.fillStyle = '#fff6e6'; c.beginPath(); c.roundRect(-.42, -.45, .84, .24, .12); c.fill(); }
    g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); if (o.shadow) { g.shadowColor = 'rgba(50,25,12,.35)'; g.shadowBlur = s * .12; g.shadowOffsetY = s * .05; } g.drawImage(tmp, -S / 2, -S * .72, S, S); g.restore();
  }
  // an original illustrated friend in front of the camera (camera picture, before the page mirrors it)
  function person(g, w, h, hand, hx, hy, hs, blink) {
    const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#e9d3b4'); bg.addColorStop(1, '#d8b48f'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.save(); g.scale(-1, 1); g.translate(-w, 0); // drawn as seen in the mirror
    const u = h / 480; g.lineJoin = g.lineCap = 'round'; const ln = (c, k) => { g.strokeStyle = c; g.lineWidth = k * u; };
    g.fillStyle = '#f7ead2'; g.fillRect(36 * u, 40 * u, 150 * u, 190 * u); ln('#8f6a4c', 6); g.strokeRect(36 * u, 40 * u, 150 * u, 190 * u); // window with snow
    g.fillStyle = '#7e95a3'; g.fillRect(46 * u, 50 * u, 130 * u, 170 * u); g.fillStyle = '#fff'; for (let i = 0; i < 16; i++) { g.beginPath(); g.arc((52 + (i * 47) % 120) * u, (58 + (i * 71) % 156) * u, (2 + i % 3) * u, 0, 7); g.fill(); } g.beginPath(); g.moveTo(111 * u, 50 * u); g.lineTo(111 * u, 220 * u); g.moveTo(46 * u, 135 * u); g.lineTo(176 * u, 135 * u); g.stroke();
    const X = 250 * u, Y = 235 * u, S = '#f4d2b4', I = '#4d2c20';
    g.fillStyle = '#3a2620'; g.beginPath(); g.ellipse(X, Y - 8 * u, 112 * u, 122 * u, 0, 0, 7); g.fill(); g.beginPath(); g.roundRect(X - 112 * u, Y - 10 * u, 224 * u, 122 * u, 40 * u); g.fill(); // hair
    ln(I, 5); g.fillStyle = '#a93525'; g.beginPath(); g.moveTo(X - 190 * u, h + 10); g.bezierCurveTo(X - 180 * u, 380 * u, X - 90 * u, 356 * u, X, 356 * u); g.bezierCurveTo(X + 90 * u, 356 * u, X + 180 * u, 380 * u, X + 190 * u, h + 10); g.fill(); g.stroke(); // sweater
    g.fillStyle = S; g.beginPath(); g.ellipse(X, Y + 8 * u, 86 * u, 94 * u, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#3a2620'; g.beginPath(); g.moveTo(X - 90 * u, Y + 2 * u); g.bezierCurveTo(X - 96 * u, Y - 92 * u, X - 30 * u, Y - 104 * u, X, Y - 102 * u); g.bezierCurveTo(X + 40 * u, Y - 104 * u, X + 96 * u, Y - 88 * u, X + 90 * u, Y + 2 * u); g.bezierCurveTo(X + 70 * u, Y - 34 * u, X + 20 * u, Y - 40 * u, X - 10 * u, Y - 62 * u); g.bezierCurveTo(X - 26 * u, Y - 36 * u, X - 70 * u, Y - 30 * u, X - 90 * u, Y + 2 * u); g.fill();
    g.fillStyle = '#a93525'; g.beginPath(); g.moveTo(X - 100 * u, Y - 62 * u); g.bezierCurveTo(X - 70 * u, Y - 165 * u, X + 70 * u, Y - 165 * u, X + 100 * u, Y - 62 * u); g.bezierCurveTo(X + 50 * u, Y - 92 * u, X - 50 * u, Y - 92 * u, X - 100 * u, Y - 62 * u); g.fill(); g.stroke(); g.fillStyle = '#fff6e6'; g.beginPath(); g.arc(X, Y - 146 * u, 19 * u, 0, 7); g.fill(); g.stroke(); // knitted hat
    ln('#fff6e6', 22); g.beginPath(); g.moveTo(X - 98 * u, Y - 62 * u); g.quadraticCurveTo(X, Y - 102 * u, X + 98 * u, Y - 62 * u); g.stroke();
    g.fillStyle = '#3a2620'; ln('#3a2620', 5); for (const e of [-34, 34]) { if (blink) { g.beginPath(); g.arc(X + e * u, Y + 6 * u, 11 * u, Math.PI, 0); g.stroke(); } else { g.beginPath(); g.ellipse(X + e * u, Y + 6 * u, 8 * u, 11 * u, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(X + (e + 3) * u, Y + 2 * u, 3 * u, 0, 7); g.fill(); g.fillStyle = '#3a2620'; } }
    g.fillStyle = 'rgba(226,125,100,.45)'; for (const e of [-54, 54]) { g.beginPath(); g.ellipse(X + e * u, Y + 32 * u, 16 * u, 10 * u, 0, 0, 7); g.fill(); }
    ln('#9c3f30', 5); g.beginPath(); g.arc(X, Y + 28 * u, 20 * u, .25, Math.PI - .25); g.stroke();
    ln(I, 5); g.fillStyle = '#f3e6cf'; g.beginPath(); g.roundRect(X - 84 * u, Y + 96 * u, 168 * u, 40 * u, 20 * u); g.fill(); g.stroke(); // scarf
    if (hand) draw(g, hand, hx, hy, hs);
    g.restore();
  }
  // the 21 points as the page expects them: camera picture, not mirrored, 0..1
  const landmarks = (hand, hx, hy, hs, w, h) => hand.p.map(([a, b]) => ({ x: 1 - (hx + a * hs) / w, y: (hy - b * hs) / h, z: 0 }));
  window.Hand = { POSES, blend, draw, person, landmarks, ease };
})();
