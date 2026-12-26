/* Year of the Goat card, 3D version: the same card as ../card.js, with the painted goat replaced by a 3D goat
   (goat3d.js) that wakes up, stretches, stands and walks. If WebGL is missing, window.G3D is null and the card
   falls back to the painted scenes, exactly like the original. */
(function () {
  'use strict';
  const A = window.GoatArt;
  const G = window.G3D || null; // the 3D goat stage, or null for the painted fallback
  const $ = (s) => document.querySelector(s);

  // ---------- settings ----------
  const CONFIG = {
    // Main art: Yidan's own XYLab paintings (square). Swap a file here to change a scene.
    art: {
      enter: '../art/leap.jpg',      // leaps in from the side
      friend: '../art/dance.jpg',    // friend version, waiting with the scroll
      client: '../art/portrait.jpg', // client version, waiting with the scroll
      open: '../art/bloom.jpg',      // while the scroll is open
      end: '../art/sleep.jpg',       // after the scroll is rolled up again
    },
    orchidSpot: [0.5, 0.52, 0.3], // where the orchid is in the "open" painting (x, y, radius as parts of its width)
    api: '/api/xcard', // guestbook endpoint when the card is hosted with its edge function
    defaultSeal: 'XYLab',
  };

  // ---------- couplets ----------
  // Each line is a head character plus six. The head is a character of the recipient's name when there is one
  // (鹤顶格 style), otherwise the alternative head. Upper lines end on a falling tone, lower lines on a level one.
  const COUPLETS = {
    friend: [
      { up: '事顺心财入袋', down: '年得意喜洋洋', a: '万', b: '羊', hp: '羊羊得意' },
      { up: '吃不胖心情好', down: '笑常开福气多', a: '多', b: '爱', hp: '喜气羊羊' },
      { up: '年有余钱包鼓', down: '日无忧笑开颜', a: '年', b: '日', hp: '钱包鼓鼓' },
      { up: '步青云财运旺', down: '心如意乐无边', a: '平', b: '称', hp: '丁未大吉' },
    ],
    client: [
      { up: '业兴隆迎瑞岁', down: '门纳福贺新春', a: '百', b: '千', hp: '丁未纳福' },
      { up: '图大展三阳泰', down: '业长兴万事亨', a: '宏', b: '伟', hp: '万事亨通' },
      { up: '运亨通财广进', down: '程锦绣福长临', a: '鸿', b: '前', hp: '丁未大吉' },
      { up: '德载物恒昌盛', down: '信立身永泰和', a: '厚', b: '诚', hp: '生意兴隆' },
    ],
  };
  const BLESS = {
    friend: {
      lantern: ['{to}，新的一年日子亮堂堂，心里暖洋洋。', '灯笼一照，烦恼全跑。', '愿你今年想见的人都见到，想去的地方都去成。'],
      orchid: ['愿你像兰花一样，安安静静地好看，热热闹闹地开心。', '今年也要被温柔对待呀。', '花开有时，好运常在。'],
      fu: ['福到了！{to}，福气已送达，请查收。', '羊年咩咩，好运连连。', '吃好睡好，暴富也好。'],
    },
    client: {
      lantern: ['前程似锦，事业灯火常明。', '愿新岁所行皆坦途。', '{to}，新春大吉，前路光明。'],
      orchid: ['如兰之馨，合作长久。', '感谢一路信任，新年继续同行。', '春风送暖，万象更新。'],
      fu: ['福至丁未，万事亨通。', '{to}，祝新年鸿运当头，生意兴隆。', '岁岁平安，事事顺遂。'],
    },
  };
  const HONORIFIC = /(小姐姐|小哥哥|先生|女士|小姐|老师|同学|总|董|姐姐|哥哥|姐|哥|宝宝|宝|亲)$/;
  const isHan = (ch) => /\p{Script=Han}/u.test(ch);
  function nameChars(to, k) {
    const pick = (s) => Array.from(s || '').filter(isHan);
    if (k) return pick(k).slice(0, 2);
    let s = String(to || '').trim();
    for (let i = 0; i < 2; i++) s = s.replace(HONORIFIC, '');
    const h = pick(s);
    return h.length >= 2 ? h.slice(-2) : h;
  }
  function hash(s) { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.codePointAt(0)) >>> 0; return h; }
  function couplet(st) {
    const list = COUPLETS[st.type];
    const idx = Number.isInteger(st.c) && st.c >= 0 ? st.c % list.length : hash(st.to || '') % list.length;
    const t = list[idx];
    const [a, b] = nameChars(st.to, st.k);
    return { idx, hp: t.hp, up: [a || t.a, t.up, !!a], down: [b || t.b, t.down, !!b] };
  }

  // ---------- state from the link ----------
  function readParams() {
    const q = new URLSearchParams(location.search);
    const h = new URLSearchParams(location.hash.replace(/^#/, ''));
    const g = (k) => (h.get(k) != null ? h.get(k) : q.get(k));
    const clip = (s, n) => (s == null ? '' : Array.from(String(s).replace(/[\u0000-\u001f<>]/g, '').trim()).slice(0, n).join(''));
    const c = parseInt(g('c'), 10);
    return {
      to: clip(g('to'), 12),
      k: clip(g('k'), 2),
      from: clip(g('from'), 8),
      w: clip(g('w'), 40),
      type: g('type') === 'client' ? 'client' : 'friend',
      c: Number.isNaN(c) ? null : c,
    };
  }
  let st = readParams();
  const isMaker = () => !st.to;

  // ---------- layout ----------
  const bg = $('#bg'), artBox = $('#art'), fx = $('#fx');
  let W = 0, H = 0, dpr = 1, L = null;
  function layout() {
    W = window.innerWidth; H = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    // the painting sits on the bottom edge, full width on phones
    // wide screens: painting on the right, scroll on the left
    const wide = W >= 860 && W > H * 1.2;
    let a, ax, ay, sw, sx;
    if (wide) {
      a = Math.min(H * 0.82, W * 0.46); ax = W * 0.5 + (W * 0.5 - a) / 2; ay = H - a;
      sw = Math.min(W * 0.3, 360, H * 0.46); sx = W * 0.27 - sw / 2;
    } else {
      a = Math.min(W, H * 0.62); ax = (W - a) / 2; ay = H - a;
      sw = Math.min(W * 0.62, 300, H * 0.36); sx = (W - sw) / 2;
    }
    L = { wide, a, ax, ay, sw, sx, at: (u, v) => [ax + u * a, ay + v * a] };
    const u = Math.min(W, H * 0.6) / 400;
    L.deco = {
      lanterns: [[W * 0.1, H * 0.085 + 30 * u, 19 * u], [W * 0.21, H * 0.06 + 26 * u, 14 * u]],
      fu: [W * 0.87, H * 0.07 + 34 * u, 22 * u],
    };
    Object.assign(artBox.style, { left: ax + 'px', top: ay + 'px', width: a + 'px', height: a + 'px' });
    if (G) {
      // the goat stands where the painting would be: centre of the painting, a little below its middle
      G.setSize(W, H, [Math.min(dpr, 1.75), 1.3, 1][perf.q]);
      const ppu = a * (L.wide ? 0.5 : 0.56);
      G.setFrame(ax + a / 2, ay + a * 0.5, ppu);
      // keep the walk loop on screen: the loop reaches 0.75 units out, plus room for the goat's half-length and perspective
      G.setRoam((Math.min(W / 2, a * 0.62) - 0.5 * ppu) / (0.85 * ppu));
    }
    artBox.classList.toggle('narrow', a < W - 2);
  }

  // ---------- painting ----------
  function paintBg() {
    bg.width = Math.round(W * dpr); bg.height = Math.round(H * dpr);
    const c = bg.getContext('2d');
    A.paintGoldBackground(c, bg.width, bg.height, 8);
    c.save(); c.scale(dpr, dpr);
    const d = L.deco;
    d.lanterns.forEach(([x, y, s], i) => A.lantern(c, x, y, s, A.rng(30 + i)));
    A.fuCharm(c, d.fu[0], d.fu[1], d.fu[2]);
    c.restore();
  }
  // one <img> per scene, cross-faded
  const scenes = {};
  function makeScenes() {
    if (G) return; // the 3D goat replaces the painted scenes
    Object.entries(CONFIG.art).forEach(([k, src]) => {
      const im = new Image(); im.alt = ''; im.decoding = 'async'; im.src = src; im.dataset.scene = k;
      artBox.appendChild(im); scenes[k] = im;
    });
  }
  const loaded = (im) => new Promise((res) => { if (im.complete && im.naturalWidth) res(); else { im.onload = res; im.onerror = res; } });
  function showScene(k) {
    if (G) { if (k === 'open') G.lookUp(); else if (k === 'end') G.lieDown(); return; }
    Object.entries(scenes).forEach(([n, im]) => im.classList.toggle('on', n === k)); }

  // ---------- tap targets ----------
  function placeSpots() {
    const box = $('#spots'); box.innerHTML = '';
    const add = (kind, x, y, r, label) => {
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.kind = kind; b.setAttribute('aria-label', label);
      Object.assign(b.style, { left: x - r + 'px', top: y - r + 'px', width: r * 2 + 'px', height: r * 2 + 'px' });
      b.addEventListener('click', (e) => { e.stopPropagation(); bless(kind, x, y); });
      box.appendChild(b);
    };
    const d = L.deco;
    d.lanterns.forEach(([x, y, s]) => add('lantern', x, y + s * 0.3, Math.max(s * 1.5, 24), '灯笼'));
    add('fu', d.fu[0], d.fu[1], Math.max(d.fu[2] * 1.2, 26), '福字');
    const [ou, ov, orr] = CONFIG.orchidSpot;
    const o = L.at(ou, ov);
    add('orchid', o[0], o[1], orr * L.a, '兰花');
  }
  const blessTurn = { lantern: 0, orchid: 0, fu: 0 };
  let popTimer = 0;
  function bless(kind, x, y) {
    const list = BLESS[st.type][kind];
    const text = list[blessTurn[kind]++ % list.length].replace('{to}', st.to || '新年');
    const pop = $('#pop');
    pop.textContent = text;
    const py = clamp(y < H * 0.4 ? y + 120 : y - 110, 90, H - 120);
    pop.style.top = py + 'px';
    pop.classList.remove('show'); void pop.offsetWidth; pop.classList.add('show');
    burst(x, y);
    clearTimeout(popTimer); popTimer = setTimeout(() => pop.classList.remove('show'), 3600);
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---------- the scroll ----------
  const scroll = $('#scroll');
  function fillScroll() {
    const cp = couplet(st);
    const col = (el, [head, rest, isName]) => {
      el.innerHTML = '';
      const h = document.createElement('span'); h.textContent = head; if (isName) h.className = 'name';
      el.append(h, document.createTextNode(rest));
    };
    $('#hp').textContent = cp.hp;
    col($('#up'), cp.up); col($('#down'), cp.down);
    const toLine = $('#toLine'); toLine.innerHTML = '';
    const part = (txt, cls) => { const sp = document.createElement('span'); sp.className = cls; sp.textContent = txt; toLine.appendChild(sp); };
    if (st.to) { part('致', 'zhi'); part(st.to, 'who'); } else part('恭贺新禧', 'zhi');
    $('#midWish').textContent = st.type === 'client' ? '鸿运当头' : '万事胜意';
    const sealText = st.type === 'client' ? CONFIG.defaultSeal : (st.from || CONFIG.defaultSeal);
    const sign = $('#sign'); sign.textContent = '';
    const who = document.createElement('span'); who.textContent = (st.type === 'client' ? 'XYLab' : (st.from || 'XYLab')) + ' 敬贺';
    const when = document.createElement('small'); when.textContent = '丁未新春';
    sign.append(who, when);
    const seal = $('#seal'); seal.className = 'seal'; seal.innerHTML = '';
    const han = Array.from(sealText).filter(isHan);
    if (han.length >= 2 && han.length === Array.from(sealText).length && han.length <= 4) {
      const chars = han.length === 3 ? han.concat('印') : han.length === 2 ? han.concat(['之', '印']) : han;
      seal.classList.add('grid');
      chars.forEach((ch) => { const s = document.createElement('span'); s.textContent = ch; seal.appendChild(s); });
    } else {
      seal.classList.add(han.length ? 'grid' : 'latin');
      seal.textContent = sealText;
      if (han.length === 1) { seal.classList.remove('grid'); seal.style.fontSize = 'calc(var(--fs) * .8)'; }
    }
    return cp;
  }
  function sizeScroll() {
    const sw = L.sw;
    // keep the lanterns and the 福 above the scroll and the buttons below it
    const top = Math.max(L.deco.lanterns[0][1] + L.deco.lanterns[0][2] * 1.9 + 10, 70);
    // leave the goat in the painting visible below the scroll (its top quarter is sky)
    const avail = L.wide ? H - top - 112 : Math.max(Math.min(H - 112, L.ay + L.a * 0.26) - top, 300);
    let fs = Math.min(sw * 0.17, (avail - 34 - 30 - 16) / 11.8);
    fs = Math.max(fs, 18);
    const paperH = fs * 11.8 + 16;
    const sh = paperH + 30;
    scroll.style.setProperty('--sw', sw + 'px');
    scroll.style.setProperty('--fs', fs + 'px');
    scroll.style.setProperty('--sh', sh + 'px');
    L.sh = sh; L.stop = top;
  }
  function placeScroll(state) {
    const sw = L.sw;
    let x, y, s, rot;
    if (state === 'float') {
      // the rolled scroll hovers above the goat's head
      s = (L.a * 0.5) / sw; rot = -5 + Math.sin(bob.t * 0.9) * 2;
      x = L.ax + L.a / 2 - sw / 2 + bob.x * 0.6; y = L.ay - 26 * s + bob.y;
      if (G) {
        // hovers above the 3D goat's head and follows it around
        s = (L.a * 0.36) / sw;
        const [hx, hy] = G.headPoint();
        x = hx - sw / 2; y = Math.min(hy - L.a * 0.2, L.ay + L.a * 0.12) - 40 * s + bob.y;
      }
    } else {
      s = 1; rot = 0;
      x = L.sx;
      const total = L.sh + 34;
      y = L.stop;
    }
    scroll.style.setProperty('--sx', x + 'px');
    scroll.style.setProperty('--sy', y + 'px');
    scroll.style.setProperty('--ss', s);
    scroll.style.setProperty('--sr', rot + 'deg');
  }

  let phase = 'enter'; // enter -> idle -> opening -> open
  function openScroll() {
    if (phase !== 'idle' && phase !== 'closed') return;
    phase = 'opening';
    hint(''); $('#whisper').hidden = true;
    document.body.classList.add('open');
    showScene('open');
    scroll.style.transition = '';
    placeScroll('center');
    setTimeout(() => {
      scroll.classList.add('unrolled', 'open');
      burst(W / 2, H * 0.2);
    }, 1000);
    setTimeout(() => {
      $('#seal').classList.add('stamped');
      phase = 'open';
      hint('点点灯笼、兰花和福字，有新年祝福');
      $('#rollBtn').hidden = false;
      if (st.type === 'friend' && !isMaker()) $('#replyBtn').hidden = false;
      if (isMaker()) $('#makeBtn').hidden = false;
    }, 2900);
  }
  function closeScroll() {
    if (phase !== 'open') return;
    phase = 'closing';
    scroll.classList.remove('unrolled', 'open');
    $('#rollBtn').hidden = true; $('#replyBtn').hidden = true;
    setTimeout(() => {
      document.body.classList.remove('open');
      placeScroll('float');
      $('#seal').classList.remove('stamped');
      showScene('end');
      setTimeout(() => { phase = 'closed'; sheep.reset(); hint(st.type === 'friend' ? '小羊睡着啦，点它数羊；点空白处再打开卷轴' : '小羊睡着啦，轻点再打开卷轴'); }, 1100);
    }, 1500);
  }
  $('#rollBtn').addEventListener('click', closeScroll);

  // tap or swipe down to open
  let down = null;
  const blocked = (el) => el && el.closest && el.closest('button,.sheet,input,textarea,a,#scroll.open');
  window.addEventListener('pointerdown', (e) => {
    down = { x: e.clientX, y: e.clientY, t: Date.now(), pulled: false, ok: !blocked(e.target) };
  }, { passive: true });
  window.addEventListener('pointermove', (e) => {
    // friend version: a quick swipe across the goat pulls a tuft of wool (薅羊毛)
    if (!down || !down.ok || down.pulled || !needsWool()) return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    if (Math.hypot(dx, dy) > 26 && onGoat(down.x, down.y)) { down.pulled = true; pullWool(e.clientX, e.clientY, dx, dy); }
  }, { passive: true });
  window.addEventListener('pointerup', (e) => {
    if (!down) return;
    const dy = e.clientY - down.y, dx = Math.abs(e.clientX - down.x);
    const d = down; down = null;
    if (!d.ok || blocked(e.target) || d.pulled) return;
    if (G && phase === 'enter') { wakeGoat(); return; }
    if (phase !== 'idle' && phase !== 'closed') return;
    if (needsWool()) {
      // a plain tap on the goat also pulls, so nobody gets stuck
      if (onGoat(d.x, d.y) && Math.abs(dy) < 14 && dx < 14) pullWool(d.x, d.y, 0, -1);
      else nudgeHint();
      return;
    }
    if (phase === 'closed' && st.type === 'friend' && Math.abs(dy) < 14 && dx < 14 && sheep.hit(d.x, d.y)) { sheep.count(); return; }
    if (dy > 40 || (Math.abs(dy) < 12 && dx < 12)) openScroll();
  }, { passive: true });

  // ---------- 数羊 easter egg (friend version): beside the sleeping goat, each tap sends a lamb over a fence ----------
  const SHEEP_NEED = 8;
  const sheep = (() => {
    let n = 0, lambs = [], fenceIn = 0, lambSprite = null, shown = false;
    const fence = () => {
      // in the empty sky above the sleeping goat (left half on wide screens)
      const u = Math.max(1, Math.min(L.a, 520) / 330);
      return L.wide ? { x: W * 0.27, y: H * 0.55, u } : { x: W / 2, y: Math.max(L.ay - L.a * 0.3, 170), u };
    };
    function whisperText() {
      if (st.w) return st.w;
      return (st.to ? st.to + '，' : '') + '悄悄告诉你：新的一年，也要睡个好觉、做个好梦。';
    }
    function makeLamb() {
      // a little pink curly lamb, side view facing right, drawn in code
      const c = document.createElement('canvas'); c.width = 240; c.height = 200;
      const x = c.getContext('2d'), r = A.rng(31); x.scale(2, 2); x.lineCap = 'round';
      x.strokeStyle = '#8a5a3c'; x.lineWidth = 3.2;
      [[40, 62], [52, 64], [74, 64], [86, 62]].forEach(([lx, ly]) => { x.beginPath(); x.moveTo(lx, ly - 8); x.lineTo(lx + 1, ly + 14); x.stroke(); });
      for (let i = 0; i < 22; i++) {
        const a = r() * 6.28, d = Math.sqrt(r()), px = 62 + Math.cos(a) * d * 30, py = 50 + Math.sin(a) * d * 17, rad = 8 + r() * 7;
        const g = x.createRadialGradient(px - 2, py - 3, 1, px, py, rad);
        g.addColorStop(0, '#fffafb'); g.addColorStop(0.6, '#f8d0da'); g.addColorStop(1, 'rgba(236,160,178,0)');
        x.fillStyle = g; x.beginPath(); x.arc(px, py, rad, 0, 6.28); x.fill();
      }
      for (let i = 0; i < 18; i++) {
        const a = r() * 6.28, d = Math.sqrt(r()), px = 62 + Math.cos(a) * d * 26, py = 48 + Math.sin(a) * d * 14, rad = 3 + r() * 3, rot = r() * 6.28;
        x.strokeStyle = r() < 0.6 ? '#ffffff' : 'rgba(214,120,146,.6)'; x.lineWidth = 1.4; x.beginPath();
        for (let k = 0; k <= 14; k++) { const t = k / 14, ang = rot + t * 5, rr = rad * (1 - t * 0.7); const qx = px + Math.cos(ang) * rr, qy = py + Math.sin(ang) * rr; k ? x.lineTo(qx, qy) : x.moveTo(qx, qy); }
        x.stroke();
      }
      // head
      x.fillStyle = '#fff3f4'; x.beginPath(); x.ellipse(98, 40, 11, 13, 0.5, 0, 6.28); x.fill();
      x.fillStyle = '#f2b6c2'; x.beginPath(); x.ellipse(86, 36, 8, 4, -0.5, 0, 6.28); x.fill();
      x.strokeStyle = '#c99a3f'; x.lineWidth = 3; x.beginPath(); x.arc(96, 28, 6, 3.4, 6.6); x.stroke();
      x.fillStyle = '#2b1d24'; x.beginPath(); x.arc(101, 38, 1.8, 0, 6.28); x.fill();
      x.fillStyle = '#ef8fa1'; x.beginPath(); x.ellipse(107, 46, 2.6, 2, 0, 0, 6.28); x.fill();
      x.fillStyle = 'rgba(244,150,170,.5)'; x.beginPath(); x.arc(99, 45, 3, 0, 6.28); x.fill();
      return c;
    }
    function drawFence(c, a) {
      const { x, y, u } = fence();
      c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(u * 1.25, u * 1.25);
      c.fillStyle = 'rgba(90,50,30,.18)'; c.beginPath(); c.ellipse(0, 24, 40, 5, 0, 0, 6.28); c.fill();
      const wood = (wx, wy, ww, wh) => { const g = c.createLinearGradient(wx, wy, wx + ww, wy + wh); g.addColorStop(0, '#c99a6a'); g.addColorStop(1, '#8a5a3c'); c.fillStyle = g; c.fillRect(wx, wy, ww, wh); c.fillStyle = 'rgba(255,236,200,.5)'; c.fillRect(wx, wy, ww, 1.2); };
      wood(-30, -6, 6, 30); wood(24, -6, 6, 30); wood(-38, 2, 76, 5); wood(-38, 13, 76, 5);
      c.restore();
    }
    return {
      reset() { n = 0; lambs = []; fenceIn = 0; shown = false; $('#whisper').hidden = true; },
      hit(px, py) {
        const f = fence();
        const nearFence = Math.hypot(px - f.x, py - f.y) < 90 * f.u;
        const u = (px - L.ax) / L.a, v = (py - L.ay) / L.a;
        const onSleeper = G ? G.hit(px, py) : ((u - 0.48) / 0.4) ** 2 + ((v - 0.6) / 0.32) ** 2 <= 1;
        return nearFence || onSleeper;
      },
      count() {
        n++;
        lambs.push({ t0: performance.now(), n });
        if (n < SHEEP_NEED) hint(`数到第 ${n} 只羊了…`);
        else if (!shown) {
          shown = true;
          setTimeout(() => {
            if (phase !== 'closed') return;
            const w = $('#whisper'); $('#whisperText').textContent = whisperText();
            const f = fence(), p = [f.x, f.y - 74 * f.u];
            w.style.left = clamp(p[0], 160, W - 160) + 'px'; w.style.top = Math.max(150, p[1]) + 'px';
            w.hidden = false;
            hint('小羊说了一句悄悄话。点空白处再打开卷轴');
            burst(p[0], p[1]);
          }, 900);
        }
      },
      draw(c) {
        if (phase !== 'closed' || st.type !== 'friend') return;
        fenceIn = Math.min(1, fenceIn + 0.04);
        drawFence(c, fenceIn);
        if (!lambSprite) lambSprite = makeLamb();
        const { x, y, u } = fence();
        lambs = lambs.filter((l) => {
          const k = (performance.now() - l.t0) / 900;
          if (k > 1.25) return false;
          const t = Math.min(1, k);
          const lx = x + (t - 0.5) * 190 * u, ly = y + 4 * u - Math.sin(t * Math.PI) * 70 * u;
          const s = 84 * u;
          c.save(); c.globalAlpha = k > 1 ? 1 - (k - 1) * 4 : Math.min(1, k * 5);
          c.translate(lx, ly); c.rotate((t - 0.5) * 0.5);
          c.drawImage(lambSprite, -s / 2, -s * 0.5, s, s * 200 / 240);
          c.restore();
          if (l.n <= SHEEP_NEED && t > 0.3) {
            c.save(); c.globalAlpha = Math.max(0, 1 - Math.max(0, k - 0.8) * 3);
            c.font = `${Math.round(26 * u)}px "Ma Shan Zheng", serif`; c.textAlign = 'center';
            c.fillStyle = '#7b1d2a'; c.fillText(String(l.n), x, y - 84 * u - (t - 0.3) * 14 * u);
            c.restore();
          }
          return true;
        });
      },
    };
  })();

  // ---------- 薅羊毛 (friend version): three tufts of wool, then the scroll drops ----------
  const WOOL_NEED = 3;
  const LUCK = ['薅到一整年不加班', '薅到钱包鼓鼓', '薅到吃不胖', '薅到天天睡到自然醒', '薅到好运连连', '薅到桃花朵朵', '薅到心想事成', '薅到暴富体质', '薅到假期多多', '薅到烦恼全跑光'];
  let pulls = 0, luckBag = [], tufts = [], dropAt = 0;
  const needsWool = () => st.type === 'friend' && pulls < WOOL_NEED && phase === 'idle';
  function onGoat(x, y) {
    // the curly body and head in the waiting painting: an ellipse in the picture's own coordinates
    if (G) return G.hit(x, y);
    const u = (x - L.ax) / L.a, v = (y - L.ay) / L.a;
    return ((u - 0.52) / 0.32) ** 2 + ((v - 0.58) / 0.4) ** 2 <= 1;
  }
  function woolHint() {
    const left = WOOL_NEED - pulls;
    hint(pulls === 0 ? '在小羊身上薅一把羊毛' : `再薅 ${left} 把，卷轴就掉下来`);
    $('#hint').dataset.wool = '●'.repeat(pulls) + '○'.repeat(left);
  }
  function idleHint() {
    if (needsWool()) woolHint();
    else { delete $('#hint').dataset.wool; hint('轻点或向下滑，打开卷轴'); }
  }
  function nudgeHint() { const h = $('#hint'); h.classList.remove('nudge'); void h.offsetWidth; h.classList.add('nudge'); }
  let woolSprite = null;
  function makeWoolSprite() {
    // a curly pink tuft in the spirit of the painting's wool: soft body, then little spiral curls on top
    const S = 120, c = document.createElement('canvas'); c.width = c.height = S * 2;
    const x = c.getContext('2d'), r = A.rng(77);
    x.scale(2, 2);
    const cx = 60, cy = 60;
    for (let i = 0; i < 14; i++) {
      const a = r() * 6.28, d = Math.sqrt(r()) * 24, px = cx + Math.cos(a) * d, py = cy + Math.sin(a) * d * 0.75, rad = 12 + r() * 10;
      const g = x.createRadialGradient(px, py, 0, px, py, rad);
      g.addColorStop(0, 'rgba(250,214,222,.95)'); g.addColorStop(0.7, 'rgba(240,180,195,.6)'); g.addColorStop(1, 'rgba(236,160,178,0)');
      x.fillStyle = g; x.beginPath(); x.arc(px, py, rad, 0, 6.28); x.fill();
    }
    x.lineCap = 'round';
    const curl = (px, py, rad, rot, col, w) => {
      x.strokeStyle = col; x.lineWidth = w; x.beginPath();
      for (let k = 0; k <= 22; k++) {
        const t = k / 22, ang = rot + t * 5.2, rr = rad * (1 - t * 0.75);
        const qx = px + Math.cos(ang) * rr, qy = py + Math.sin(ang) * rr * 0.85;
        k ? x.lineTo(qx, qy) : x.moveTo(qx, qy);
      }
      x.stroke();
    };
    for (let i = 0; i < 34; i++) {
      const a = r() * 6.28, d = Math.sqrt(r()) * 30, px = cx + Math.cos(a) * d, py = cy + Math.sin(a) * d * 0.75;
      const rad = 4 + r() * 5, rot = r() * 6.28;
      curl(px + 0.8, py + 1.2, rad, rot, 'rgba(196,96,122,.45)', 2.2); // shadow
      curl(px, py, rad, rot, r() < 0.7 ? '#fffafb' : '#fde4ea', 1.8);
    }
    // a few loose fibres at the edge
    for (let i = 0; i < 12; i++) {
      const a = r() * 6.28, d0 = 26 + r() * 6, d1 = d0 + 8 + r() * 10;
      x.strokeStyle = 'rgba(255,245,248,.8)'; x.lineWidth = 1;
      x.beginPath(); x.moveTo(cx + Math.cos(a) * d0, cy + Math.sin(a) * d0 * 0.75);
      x.quadraticCurveTo(cx + Math.cos(a + 0.2) * (d0 + d1) / 2, cy + Math.sin(a + 0.2) * (d0 + d1) / 2 * 0.75, cx + Math.cos(a + 0.35) * d1, cy + Math.sin(a + 0.35) * d1 * 0.75);
      x.stroke();
    }
    return c;
  }
  function pullWool(x, y, dx, dy) {
    if (!needsWool()) return;
    pulls++;
    if (G) G.react();
    if (!luckBag.length) luckBag = LUCK.slice().sort(() => Math.random() - 0.5);
    const text = luckBag.pop();
    const len = Math.hypot(dx, dy) || 1;
    const sp = 260;
    tufts.push({ x, y, vx: (dx / len) * sp * 0.6, vy: Math.min(-180, (dy / len) * sp * 0.6 - 160), rot: 0, vr: (Math.random() - 0.5) * 6, t0: performance.now(), text, said: false });
    for (let i = 0; i < 8; i++) { const a = Math.random() * 6.28, v = 30 + Math.random() * 70; bursts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: 0.8, s: 1.6 + Math.random() * 2 }); }
    if (navigator.vibrate) try { navigator.vibrate(12); } catch (e) { /* not allowed */ }
    if (pulls >= WOOL_NEED) { hint(''); delete $('#hint').dataset.wool; dropAt = performance.now() + 1500; }
    else woolHint();
  }
  function showLuck(x, y, text) {
    const el = document.createElement('div');
    el.className = 'luck'; el.textContent = text;
    el.style.left = clamp(x, 90, W - 90) + 'px'; el.style.top = clamp(y, 80, H - 140) + 'px';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2700);
  }
  function drawTufts(c, dt) {
    if (!tufts.length) return;
    if (!woolSprite) woolSprite = makeWoolSprite();
    tufts = tufts.filter((f) => {
      f.vy += 40 * dt; f.vx *= 1 - dt * 1.2; f.vy *= 1 - dt * 0.9;
      f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.vr * dt;
      const k = (performance.now() - f.t0) / 1000;
      // the tuft puffs up, floats, then turns into a line of luck
      if (k > 0.75 && !f.said) { f.said = true; showLuck(f.x, f.y, f.text); burst(f.x, f.y); }
      const sc = (0.45 + Math.min(1, k * 2.2) * 0.55) * (k > 0.75 ? Math.max(0, 1 - (k - 0.75) * 3) : 1);
      if (sc <= 0.01) return false;
      const size = Math.max(84, L.a * 0.26) * sc;
      c.save(); c.translate(f.x, f.y); c.rotate(f.rot);
      c.globalAlpha = Math.min(1, sc * 1.4);
      c.drawImage(woolSprite, -size / 2, -size / 2, size, size);
      c.restore();
      return true;
    });
  }

  // ---------- hint ----------
  function hint(t) { const h = $('#hint'); h.textContent = t; h.classList.toggle('show', !!t); }

  // ---------- motion: entrance, breathing, blink, sparkles ----------
  const bob = { x: 0, y: 0, t: 0 };
  let t0 = 0, sparkles = [], flakes = [], bursts = [];
  function seedSparkles() {
    const r = A.rng(99);
    sparkles = [];
    for (let i = 0; i < 34; i++) sparkles.push({ g: false, x: r() * W, y: r() * H, s: 1.5 + r() * 3, ph: r() * 6.28, sp: 0.6 + r() * 1.4 });
    flakes = [];
    for (let i = 0; i < 10; i++) flakes.push({ x: r() * W, y: r() * H, s: 2 + r() * 3.5, v: 6 + r() * 10, ph: r() * 6.28, seed: (r() * 1e6) | 0 });
  }
  function burst(x, y) { for (let i = 0; i < 14; i++) { const a = Math.random() * 6.28, v = 40 + Math.random() * 90; bursts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, life: 1, s: 2 + Math.random() * 3 }); } }

  // 3D goat state
  const g3 = { woke: false, standing: false };
  const perf = { n: 0, sum: 0, q: 0 };
  function wakeGoat() {
    if (!G || g3.woke) return;
    g3.woke = true; hint('');
    G.wake(true);
  }
  if (G) G.on('standing', () => { g3.standing = true; });

  let last = 0;
  function frame(now) {
    const t = (now - t0) / 1000;
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    bob.t = t;
    // entrance: the leaping goat bounds in from the right, then the waiting goat fades in
    const enterDur = 2.4;
    let ox = 0;
    if (G) {
      // 3D: the goat starts asleep; a tap (or a short wait) wakes it, and the card unlocks once it stands
      if (phase === 'enter') {
        if (!g3.woke && t > 3.2) wakeGoat();
        if (g3.standing) {
          phase = 'idle';
          idleHint(); if (isMaker()) $('#makeBtn').hidden = false;
        }
      }
      bob.y = Math.sin(t * 1.4) * 4;
      if (dropAt && phase === 'idle') {
        const k = (now - (dropAt - 1500)) / 1000;
        if (k > 0.9) { const f = Math.min(1, (k - 0.9) / 0.45); bob.y = f * f * L.a * 0.1; }
        if (now >= dropAt) { dropAt = 0; openScroll(); }
      }
      G.render(now);
      // phones: if frames come slowly, draw the 3D goat at a lower resolution (two steps at most)
      perf.n++; perf.sum += dt;
      if (perf.n >= 60) {
        const avg = perf.sum / perf.n; perf.n = 0; perf.sum = 0;
        if (avg > 0.024 && perf.q < 2 && document.visibilityState === 'visible') { perf.q++; G.setSize(W, H, [Math.min(dpr, 1.75), 1.3, 1][perf.q]); }
      }
    } else if (t < enterDur) {
      const k = t / enterDur, e = 1 - Math.pow(1 - k, 3);
      ox = (1 - e) * W * 0.7;
      const hop = -Math.abs(Math.sin(t * 5.2)) * 18 * (1 - e);
      artBox.style.transform = `translate(${ox}px, ${hop}px)`;
      artBox.style.opacity = Math.min(1, k * 2.5);
      bob.y = -30 * (1 - e);
    } else {
      if (phase === 'enter') {
        phase = 'idle'; artBox.style.transform = 'none'; artBox.style.opacity = 1;
        showScene(st.type);
        idleHint(); if (isMaker()) $('#makeBtn').hidden = false;
      }
      bob.y = Math.sin(t * 1.4) * 5;
      if (dropAt && phase === 'idle') {
        const k = (now - (dropAt - 1500)) / 1000; // seconds since the third pull
        if (k > 0.9) {
          // falls onto the goat with a small bounce
          const f = Math.min(1, (k - 0.9) / 0.45);
          const fall = f < 1 ? f * f : 1 + Math.sin(Math.min(1, (k - 1.35) / 0.3) * Math.PI) * -0.12;
          bob.y = fall * L.a * 0.16;
        }
        if (now >= dropAt) { dropAt = 0; openScroll(); }
      }
    }
    bob.x = ox;
    if (phase === 'enter' || phase === 'idle' || phase === 'closed') {
      scroll.style.transition = 'none';
      placeScroll('float');
    }
    const c = fx.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, W, H);
    // twinkles
    sparkles.forEach((p) => {
      const a = Math.pow(Math.max(0, Math.sin(t * p.sp + p.ph)), 6);
      if (a < 0.05) return;
      const x = p.x, y = p.y;
      A.star(c, x, y, p.s * (0.6 + a * 0.6), a);
    });
    // drifting gold flakes
    flakes.forEach((f) => {
      f.y += f.v * dt; f.x += Math.sin(t * 0.7 + f.ph) * 8 * dt;
      if (f.y > H + 10) { f.y = -10; f.x = Math.random() * W; }
      A.goldLeaf(c, f.x, f.y, f.s, A.rng(f.seed));
    });
    // bursts
    bursts = bursts.filter((b) => (b.life -= dt * 1.1) > 0);
    bursts.forEach((b) => {
      b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 60 * dt;
      A.star(c, b.x, b.y, b.s * b.life + 0.5, b.life);
    });
    drawTufts(c, dt);
    sheep.draw(c);
    requestAnimationFrame(frame);
  }

  // ---------- guestbook ----------
  const guest = $('#guest');
  function openSheet(el) { el.hidden = false; }
  document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => { b.closest('.sheet').hidden = true; }));
  $('#replyBtn').addEventListener('click', () => {
    $('#guestTitle').textContent = '回一句祝福给 ' + (st.from || 'XYLab');
    openSheet(guest); loadGuest();
  });
  const fmt = (ms) => { const d = new Date(ms); return `${d.getMonth() + 1}月${d.getDate()}日 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  async function loadGuest() {
    const ul = $('#gList'), note = $('#gNote');
    ul.innerHTML = ''; note.textContent = '';
    try {
      const res = await fetch(CONFIG.api + '/comments', { cache: 'no-store' });
      if (!res.ok) throw new Error(res.status);
      const j = await res.json();
      (j.comments || []).slice(0, 60).forEach((m) => {
        const li = document.createElement('li');
        const b = document.createElement('b'); b.textContent = m.name || '朋友';
        const tm = document.createElement('time'); tm.textContent = fmt(m.t);
        li.append(b, document.createTextNode(m.text), tm); ul.appendChild(li);
      });
      if (!(j.comments || []).length) note.textContent = '还没有人留言，你来写第一句吧。';
    } catch (e) {
      note.textContent = '留言板暂时还没开通，等贺卡放上网站后就能留言了。';
    }
  }
  $('#guestForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = $('#gText').value.trim(); const note = $('#gNote');
    if (!text) { note.textContent = '先写一句祝福吧。'; return; }
    note.textContent = '送出中…';
    try {
      const res = await fetch(CONFIG.api + '/comments', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: $('#gName').value.trim(), text, website: e.target.website.value }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || res.status);
      $('#gText').value = ''; note.textContent = '收到啦，谢谢你的祝福！';
      burst(W / 2, H * 0.7); loadGuest().then(() => { $('#gNote').textContent = '收到啦，谢谢你的祝福！'; });
    } catch (err) {
      note.textContent = String(err.message) === 'too_soon' ? '刚刚已经送出一句啦，过一会儿再写。' : '留言板暂时还没开通，等贺卡放上网站后就能留言了。';
    }
  });

  // ---------- maker ----------
  const maker = $('#maker');
  const mk = { type: 'friend', c: null };
  function makerState() {
    return { to: $('#mTo').value.trim().slice(0, 12), k: $('#mK').value.trim().slice(0, 2), from: $('#mFrom').value.trim().slice(0, 8), w: $('#mW').value.trim().slice(0, 40), type: mk.type, c: mk.c };
  }
  function makerLink(s) {
    const p = new URLSearchParams();
    if (s.to) p.set('to', s.to);
    if (s.k) p.set('k', s.k);
    p.set('type', s.type);
    if (s.type === 'friend' && s.from) p.set('from', s.from);
    if (s.type === 'friend' && s.w) p.set('w', s.w);
    if (s.c != null) p.set('c', String(s.c));
    return location.href.split(/[?#]/)[0] + '?' + p.toString();
  }
  function refreshMaker() {
    const s = makerState();
    const cp = couplet(s);
    if (mk.c == null) mk.c = cp.idx;
    const show = ([head, rest, isName]) => `${isName ? `<b>${head}</b>` : head}${rest}`;
    const prev = $('#mPrev');
    prev.innerHTML = '';
    const mkLine = (txt) => { const d = document.createElement('div'); d.innerHTML = txt; return d; };
    const esc = (x) => x.replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
    prev.append(mkLine(`<small>横批</small>${esc(cp.hp)}`), mkLine(`<small>上联</small>${show([esc(cp.up[0]), esc(cp.up[1]), cp.up[2]])}`), mkLine(`<small>下联</small>${show([esc(cp.down[0]), esc(cp.down[1]), cp.down[2]])}`));
    $('#mFromRow').hidden = s.type !== 'friend';
    $('#mWRow').hidden = s.type !== 'friend';
    $('#mLink').value = s.to ? makerLink(s) : '';
    $('#mNote').textContent = s.to ? '对方打开链接，看到的就是写着自己名字的卷轴。' : '先填对方的称呼，就会生成专属链接。';
    try { localStorage.setItem('nyc-from', s.from); } catch (e) { /* private mode */ }
  }
  $('#makeBtn').addEventListener('click', () => { openSheet(maker); refreshMaker(); });
  ['#mTo', '#mK', '#mFrom', '#mW'].forEach((id) => $(id).addEventListener('input', () => { if (id === '#mTo' || id === '#mK') mk.c = null; refreshMaker(); }));
  maker.querySelectorAll('.seg button').forEach((b) => b.addEventListener('click', () => {
    mk.type = b.dataset.type; mk.c = null;
    maker.querySelectorAll('.seg button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    refreshMaker();
  }));
  $('#mSwap').addEventListener('click', () => { const n = COUPLETS[mk.type].length; mk.c = ((mk.c == null ? 0 : mk.c) + 1) % n; refreshMaker(); });
  $('#mCopy').addEventListener('click', async () => {
    const v = $('#mLink').value; if (!v) return;
    try { await navigator.clipboard.writeText(v); $('#mNote').textContent = '链接已复制，可以发给对方了。'; }
    catch (e) { $('#mLink').select(); document.execCommand && document.execCommand('copy'); $('#mNote').textContent = '已选中链接，长按复制。'; }
  });
  $('#mShow').addEventListener('click', () => {
    const s = makerState(); if (!s.to) { $('#mNote').textContent = '先填对方的称呼。'; return; }
    maker.hidden = true;
    try { history.replaceState(null, '', makerLink(s)); } catch (e) { /* sandboxed preview */ }
    st = { ...s, c: mk.c };
    restartCard();
  });
  try { $('#mFrom').value = localStorage.getItem('nyc-from') || ''; } catch (e) { /* ignore */ }

  function restartCard() {
    scroll.classList.remove('unrolled', 'open');
    $('#seal').classList.remove('stamped');
    document.body.classList.remove('open');
    ['#rollBtn', '#replyBtn', '#makeBtn'].forEach((id) => { $(id).hidden = true; });
    fillScroll();
    showScene(st.type);
    if (G) { G.standIdle(); g3.woke = g3.standing = true; }
    phase = 'idle';
    pulls = 0; tufts = []; dropAt = 0; sheep.reset();
    idleHint();
    if (isMaker()) $('#makeBtn').hidden = false;
  }

  // ---------- start ----------
  function build() {
    layout();
    fx.width = Math.round(W * dpr); fx.height = Math.round(H * dpr);
    paintBg(); placeSpots(); sizeScroll(); seedSparkles();
    if (phase === 'open' || phase === 'opening') placeScroll('center'); else placeScroll('float');
  }
  async function start() {
    document.title = st.to ? `${st.to}，羊年大吉` : '丁未新春 · 羊年贺卡';
    fillScroll();
    // paper texture: cream rice paper with gold flecks
    const pc = document.createElement('canvas'); pc.width = pc.height = 220;
    const px = pc.getContext('2d'); const r = A.rng(5);
    px.fillStyle = '#fbf3e3'; px.fillRect(0, 0, 220, 220);
    for (let i = 0; i < 900; i++) { px.fillStyle = `rgba(150,110,70,${r() * 0.06})`; px.fillRect(r() * 220, r() * 220, 1 + r() * 2, 1); }
    for (let i = 0; i < 26; i++) A.goldLeaf(px, r() * 220, r() * 220, 1 + r() * 3.2, r);
    document.documentElement.style.setProperty('--paper', `url(${pc.toDataURL()})`);
    // wait (briefly) for the brush font so the couplet and 福 draw in calligraphy
    const text = Array.from(new Set($('#scroll').textContent + '福丁未羊年大吉')).join('');
    try { await Promise.race([document.fonts.load('40px "Ma Shan Zheng"', text), new Promise((res) => setTimeout(res, 2500))]); } catch (e) { /* fall back to system fonts */ }
    makeScenes();
    if (!G) {
      await Promise.race([Promise.all([loaded(scenes.enter), loaded(scenes[st.type])]), new Promise((res) => setTimeout(res, 6000))]);
      showScene('enter');
    } else {
      G.sleep();
      setTimeout(() => { if (phase === 'enter' && !g3.woke) hint('小羊在打盹，轻点叫醒它'); }, 600);
    }
    await new Promise((res) => requestAnimationFrame(() => setTimeout(res, 30)));
    build();
    document.body.classList.remove('loading');
    document.body.classList.add('ready');
    t0 = performance.now();
    requestAnimationFrame(frame);
  }
  let rt = 0;
  window.addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => { const w = window.innerWidth, h = window.innerHeight; if (Math.abs(w - W) > 40 || Math.abs(h - H) > 120) build(); }, 250);
  });
  start();
})();
