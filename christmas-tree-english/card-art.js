/* Greeting-picture paintings for the Chinese tree's share card.
   Each scene is painted once on a 2-D canvas from the page's own gongbi artwork
   (pine sprigs, Chinese knots, plum branches, presents, sika deer, the flying sleigh):
   a pine built from whorls of sprigs, warm lights, keepsakes and a silk ground. */
(() => {
  'use strict';
  const TAU = Math.PI * 2, { sin, cos, max, min, pow, floor, round } = Math;
  const clamp = (t) => max(0, min(1, t));
  const smooth = (t) => (t = clamp(t), t * t * (3 - 2 * t));
  const rng = (seed) => () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = round(w); c.height = round(h); return c; };
  const loaded = {};
  const img = (src) => loaded[src] || (loaded[src] = new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }));
  const crop = (im, x, y, w, h, s = 1) => { const c = canvas(w * s, h * s), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, x, y, w, h, 0, 0, c.width, c.height); return c; };
  const flip = (src) => { const c = canvas(src.width, src.height), g = c.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(src, 0, 0); return c; };

  // Recolour the pine sprigs; outlines and gilt highlights keep their value.
  const LUT = {
    pine: [[24, 30, 27], [89, 94, 78], [249, 234, 208]],
    jade: [[8, 29, 32], [53, 121, 110], [232, 239, 204]],
    snow: [[42, 53, 54], [157, 170, 165], [255, 249, 232]],
    peach: [[82, 32, 31], [191, 106, 107], [255, 233, 205]],
  };
  function pigment(c, key) {
    const g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height), a = d.data;
    const [lo, mid, hi] = LUT[key] || LUT.pine;
    for (let i = 0; i < a.length; i += 4) if (a[i + 3]) {
      const z = (a[i] * .29 + a[i + 1] * .58 + a[i + 2] * .13) / 255, light = clamp((z - .39) / .52);
      for (let j = 0; j < 3; j++) {
        const t = z < .39 ? lo[j] + (mid[j] - lo[j]) * clamp((z - .13) / .26) : mid[j] + (hi[j] - mid[j]) * light;
        a[i + j] = t * .9 + a[i + j] * .1;
      }
    }
    g.putImageData(d, 0, 0); return c;
  }
  // Six light values per sprig, from the shaded back of the crown to the lit front.
  function shades(src) {
    return Array.from({ length: 6 }, (_, j) => {
      const c = canvas(src.width, src.height), g = c.getContext('2d'); g.drawImage(src, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height), a = d.data;
      for (let i = 0; i < a.length; i += 4) {
        const v = 1 - (i / 4 / c.width | 0) / c.height, k = .47 + .096 * j + .18 * v + .155 * smooth((v - .54) * 2.3);
        a[i] = a[i] * k + .82 * j; a[i + 1] = a[i + 1] * k + 1.95; a[i + 2] = a[i + 2] * k + 3.7;
      }
      g.putImageData(d, 0, 0); return c;
    });
  }
  // Whorls of sprigs, lights and hanging points (unit space: y up, radius 3.9 at the base).
  function grow(seed) {
    const r = rng(seed), leaves = [], lamps = [];
    for (let k = 0; k < 10; k++) {
      const t = k / 10, n = 13 - k, y0 = -3.55 + t * 8.35, radius = 3.88 * pow(1 - t, 1.04), off = k * 2.39996 + r() * .15;
      for (let j = 0; j < n; j++) {
        const a = off + (j + (r() - .5) * .42) * TAU / n, len = radius * (.91 + .17 * r()), yy = y0 + (r() - .5) * .53;
        const m = 2 + round(len * 1.13), up = .22 + r() * .52 + t * .44;
        for (let z = 0; z < m; z++) {
          const f = (z + .35) / m, root = len * f, lift = (f * f - .75 * f) * .52, sy = yy + lift + .28 * (r() - .5);
          const h = (1.08 + r() * .55) * (1 - .24 * t) * (1 - .12 * f), aa = a + (r() - .5) * .46;
          leaves.push({ a: aa, y: sy, rad: root, h, angle: 1.64 - up + (r() - .5) * .8, depth: f, n: r(), img: r() > .5 ? 0 : 1 });
          if (z === m - 1 || r() < .25) leaves.push({ a: aa + .14, y: sy - .18, rad: root - .15, h: h * .76, angle: 1.72 - up + r() * .66, depth: f, n: r(), img: r() > .5 ? 0 : 1 });
          for (let l = 0; l < 3; l++) lamps.push({ a: aa + (r() - .5) * .48, rad: root + h * (.05 + r() * .63), y: sy + h * (r() * .91 - .18), size: .011 + pow(r(), 2) * .021, b: r() });
        }
      }
    }
    leaves.push({ a: 0, y: 4.12, rad: 0, h: 1.15, angle: 0, depth: 1, n: .5, img: 0 });
    return { leaves, lamps, r };
  }
  function flare(g, x, y, s, star, alpha) {
    const f = g.createRadialGradient(x, y, 0, x, y, s);
    [[0, '#fffffa'], [.09, '#fffdeb'], [.14, '#fff6cddd'], [.26, '#ffe59477'], [.5, '#ffcf6233'], [1, '#ffc54a00']].forEach(([k, v]) => f.addColorStop(k, v));
    g.globalAlpha = alpha; g.fillStyle = f; g.fillRect(x - s, y - s, s * 2, s * 2);
    if (star) {
      g.save(); g.translate(x, y);
      for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.fillStyle = i % 2 ? '#fff9dcf5' : '#fff2bba0'; g.beginPath(); g.moveTo(-s * .053, 0); g.lineTo(0, -s * (i % 2 ? .89 : .55)); g.lineTo(s * .053, 0); g.fill(); }
      g.restore();
    }
    g.globalAlpha = 1;
  }
  function paintTree(g, art, o) {
    const { cx, cy, u, palette, seed = 1529, spin = .6, lights = 1, keepsakes = 1 } = o;
    const pine = art.pine[palette], world = grow(seed), dist = 26;
    // halo and trunk
    const halo = g.createRadialGradient(cx, cy, 0, cx, cy, 5.9 * u);
    halo.addColorStop(0, '#ffd3837a'); halo.addColorStop(.58, '#ffdd9c35'); halo.addColorStop(1, '#ffdeae00');
    g.globalAlpha = .55 * min(1, lights); g.fillStyle = halo; g.fillRect(cx - 6 * u, cy - 6 * u, 12 * u, 12 * u); g.globalAlpha = 1;
    g.save(); g.translate(cx, cy); g.scale(u, u);
    for (let j = 0; j < 21; j++) {
      g.strokeStyle = ['#33281c', '#4d3c2c', '#382d21', '#967657', '#3c342a'][j % 5]; g.lineWidth = j % 5 === 3 ? .009 : .042;
      g.beginPath(); g.moveTo((j - 10) * .021, 5.4); g.bezierCurveTo((j - 10) * .01, 4.56, .27 + (j - 10) * .018, 4.36, (j - 10) * .014, 2.64); g.stroke();
    }
    g.restore();
    const items = world.leaves.map((b) => ({ b, z: sin(b.a - spin) * b.rad, side: cos(b.a - spin) })).sort((p, q) => p.z - q.z);
    const front = [];
    for (const { b, z, side } of items) {
      const s = dist / (dist - z), x = cx + side * b.rad * u * s, y = cy - u * b.y * s, sy = b.h * s * u;
      const angle = side * b.angle + (b.n - .5) * .65, lit = .26 + .27 * sin(b.a - spin) + .385 * b.depth - .215 * side + .12 * b.n;
      const v = min(5, max(0, round(5 * lit))), p = sy * .85 * (.85 + .3 * b.n);
      g.setTransform(cos(angle), sin(angle), -sin(angle), cos(angle), x, y);
      g.globalAlpha = .82 + .18 * b.n;
      g.drawImage(pine[b.img][v], -p * .5, -sy * .94, p, sy);
      if (z > b.rad * .55 && b.y < 3.4 && b.y > -3.2 && b.rad > .8) front.push({ x, y, s });
    }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
    // keepsakes: a few red knots and drops on the lit front, spread out
    if (keepsakes) {
      const r = rng(seed * 7 + 3), picked = [];
      for (let tries = 0; tries < 400 && picked.length < 9; tries++) {
        const f = front[floor(r() * front.length)];
        if (f && picked.every((q) => Math.hypot(q.x - f.x, q.y - f.y) > u * 1.55)) picked.push(f);
      }
      picked.forEach((f, i) => {
        const im = i % 3 === 1 ? art.drop : art.knot, h = u * (im === art.knot ? 1.25 : .95) * f.s, w = h * im.width / im.height;
        g.drawImage(im, f.x - w / 2, f.y - h * .08, w, h);
      });
    }
    // lights
    if (lights) {
      g.globalCompositeOperation = 'lighter';
      world.lamps.forEach((l, i) => {
        if (i % 3) return; // a sparing string of lights, so the brushwork still shows
        const z = sin(l.a - spin) * l.rad, s = dist / (dist - z);
        if (z < -l.rad * .1) return;
        const x = cx + cos(l.a - spin) * l.rad * u * s, y = cy - u * l.y * s;
        flare(g, x, y, u * (l.size * 6 + .07) * s, l.b > .97, min(1, (.3 + .5 * l.b) * lights));
      });
      g.globalCompositeOperation = 'source-over';
      flare(g, cx, cy - u * 5.05, u * 1.25, true, 1);
    }
  }
  // Silk ground: soft washes, a darker edge, warp and weft.
  function silk(g, W, H, base, edge, seed) {
    g.fillStyle = base; g.fillRect(0, 0, W, H);
    const r = rng(seed);
    for (let i = 0; i < 26; i++) {
      const x = r() * W, y = r() * H, s = (.15 + r() * .35) * max(W, H);
      const f = g.createRadialGradient(x, y, 0, x, y, s);
      f.addColorStop(0, r() > .5 ? 'rgba(255,248,230,.10)' : 'rgba(90,60,35,.08)'); f.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = f; g.fillRect(x - s, y - s, s * 2, s * 2);
    }
    const v = g.createRadialGradient(W / 2, H * .3, min(W, H) * .45, W / 2, H * .4, max(W, H) * .85);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, edge); g.fillStyle = v; g.fillRect(0, 0, W, H);
    g.globalAlpha = .05; g.fillStyle = '#3c2a1a';
    for (let x = 0; x < W; x += 3) g.fillRect(x, 0, 1, H);
    for (let y = 0; y < H; y += 3) g.fillRect(0, y, W, 1);
    g.globalAlpha = 1;
  }
  function snow(g, W, H, seed, n) {
    const r = rng(seed); g.fillStyle = '#fffdf6';
    for (let i = 0; i < n; i++) { const s = 1.2 + r() * 3.6; g.globalAlpha = .35 + r() * .55; g.beginPath(); g.arc(r() * W, r() * H, s, 0, TAU); g.fill(); }
    g.globalAlpha = 1;
  }
  async function assets() {
    if (assets.done) return assets.done;
    const [ever, fauna, stag, fly] = await Promise.all(['pine-knot.webp', 'plum-deer.webp', 'stag-sleigh.webp', 'sleigh-gongbi.webp'].map(img));
    const sprig = [crop(ever, 0, 0, 627, 556, .55), crop(ever, 627, 0, 627, 556, .55)];
    const pine = {};
    for (const k of Object.keys(LUT)) pine[k] = sprig.map((c) => shades(pigment(crop(c, 0, 0, c.width, c.height), k)));
    assets.done = {
      pine, knot: crop(ever, 155, 558, 344, 690, .5), drop: crop(ever, 828, 580, 204, 590, .5),
      plumL: crop(fauna, 0, 0, 604, 625), plumR: crop(fauna, 666, 0, 588, 633),
      gifts: crop(fauna, 0, 737, 638, 483), deer: crop(fauna, 636, 610, 618, 644),
      stag: stag, santa: crop(fly, 0, 0, 640, 704), flyers: crop(fly, 640, 60, 416, 600),
    };
    return assets.done;
  }
  const put = (g, im, x, y, w, alpha = 1) => { g.globalAlpha = alpha; g.drawImage(im, x, y, w, w * im.height / im.width); g.globalAlpha = 1; };

  // Each scene paints a W×H picture and says where the corner for the QR code is kept clear.
  const SCENES = [
    { name: '松间灯火', base: '#b08a66', title: '#8e2b20', ink: '#3f2a1c', paint(g, a, W, H) {
      silk(g, W, H, '#b08a66', 'rgba(70,45,28,.55)', 913);
      put(g, a.plumL, -W * .02, -H * .01, W * .44); put(g, a.plumR, W * .6, -H * .005, W * .42);
      paintTree(g, a, { cx: W * .5, cy: H * .52, u: H * .068, palette: 'pine', seed: 1529 });
      put(g, a.gifts, -W * .03, H * .74, W * .44);
    } },
    { name: '瑞雪', base: '#c9cdc7', title: '#8e2b20', ink: '#33393a', paint(g, a, W, H) {
      silk(g, W, H, '#c9cdc7', 'rgba(70,80,86,.5)', 311);
      put(g, a.santa, W * .01, H * .03, W * .32); put(g, a.flyers, W * .31, H * .05, W * .17);
      paintTree(g, a, { cx: W * .56, cy: H * .56, u: H * .062, palette: 'snow', seed: 2203, spin: 1.7 });
      put(g, a.gifts, W * .0, H * .78, W * .36);
      snow(g, W, H, 77, 260);
    } },
    { name: '碧玉', base: '#e2d3b2', title: '#8e2b20', ink: '#3f2a1c', paint(g, a, W, H) {
      silk(g, W, H, '#e2d3b2', 'rgba(110,80,48,.45)', 523);
      put(g, a.plumR, W * .58, -H * .01, W * .44);
      paintTree(g, a, { cx: W * .37, cy: H * .52, u: H * .066, palette: 'jade', seed: 881, spin: 2.6 });
      put(g, a.stag, W * .4, H * .62, W * .38);
    } },
    { name: '桃夭', base: '#e9cfc0', title: '#8e2b20', ink: '#4a2a26', paint(g, a, W, H) {
      silk(g, W, H, '#e9cfc0', 'rgba(120,70,60,.42)', 1201);
      put(g, a.plumL, -W * .04, -H * .02, W * .5); put(g, a.plumR, W * .55, -H * .015, W * .48);
      paintTree(g, a, { cx: W * .5, cy: H * .53, u: H * .066, palette: 'peach', seed: 4441, spin: 4.1 });
      put(g, a.gifts, -W * .02, H * .76, W * .4); put(g, flip(a.gifts), W * .5, H * .8, W * .27);
    } },
    { name: '灯夜', base: '#3a3134', title: '#f2cf86', ink: '#f3e4c6', paint(g, a, W, H) {
      silk(g, W, H, '#3a3134', 'rgba(10,8,12,.6)', 77);
      const moon = g.createRadialGradient(W * .78, H * .13, 0, W * .78, H * .13, W * .13);
      moon.addColorStop(0, '#fff4d6'); moon.addColorStop(.55, '#f5dfae'); moon.addColorStop(.62, 'rgba(245,223,174,.25)'); moon.addColorStop(1, 'rgba(245,223,174,0)');
      g.fillStyle = moon; g.fillRect(0, 0, W, H * .4);
      put(g, a.santa, W * .06, H * .1, W * .26, .95); put(g, a.flyers, W * .3, H * .12, W * .15, .95);
      paintTree(g, a, { cx: W * .5, cy: H * .55, u: H * .066, palette: 'pine', seed: 3177, spin: 5.2, lights: 1.25 });
      put(g, a.deer, -W * .02, H * .7, W * .42);
      snow(g, W, H, 19, 120);
    } },
  ];

  async function paint(index, W, H) {
    const a = await assets(), s = SCENES[((index % SCENES.length) + SCENES.length) % SCENES.length];
    const c = canvas(W, H), g = c.getContext('2d');
    s.paint(g, a, W, H);
    return c;
  }
  window.XCardArt = { paint, count: SCENES.length, scenes: SCENES.map(({ name, base, title, ink }) => ({ name, base, title, ink })) };
})();
