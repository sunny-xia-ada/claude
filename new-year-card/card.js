/* Year of the Goat card: layout, scroll, couplets, blessings, seal, guestbook and the link maker. */
(function () {
  'use strict';
  const A = window.GoatArt;
  const $ = (s) => document.querySelector(s);

  // ---------- settings ----------
  const CONFIG = {
    // Main art: Yidan's own XYLab paintings (square). Swap a file here to change a scene.
    art: {
      enter: 'art/leap.jpg',      // leaps in from the side
      friend: 'art/dance.jpg',    // friend version, waiting with the scroll
      client: 'art/portrait.jpg', // client version, waiting with the scroll
      open: 'art/bloom.jpg',      // while the scroll is open
      end: 'art/sleep.jpg',       // after the scroll is rolled up again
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
  const HONORIFIC = /(先生|女士|小姐|老师|同学|总|董|姐姐|哥哥|姐|哥|宝宝|宝|亲)$/;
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
    Object.entries(CONFIG.art).forEach(([k, src]) => {
      const im = new Image(); im.alt = ''; im.decoding = 'async'; im.src = src; im.dataset.scene = k;
      artBox.appendChild(im); scenes[k] = im;
    });
  }
  const loaded = (im) => new Promise((res) => { if (im.complete && im.naturalWidth) res(); else { im.onload = res; im.onerror = res; } });
  function showScene(k) { Object.entries(scenes).forEach(([n, im]) => im.classList.toggle('on', n === k)); }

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
    const stack = (txt, cls) => {
      const box = document.createElement('span'); box.className = cls;
      if (Array.from(txt).every(isHan)) Array.from(txt).forEach((ch) => { const i = document.createElement('i'); i.textContent = ch; box.appendChild(i); });
      else { box.classList.add('vert'); box.textContent = txt; }
      toLine.appendChild(box);
    };
    if (st.to) { stack('致', 'zhi'); stack(st.to, 'who'); } else stack('恭贺新禧', 'zhi');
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
    hint('');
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
      setTimeout(() => { phase = 'closed'; hint('小羊睡着啦，轻点再打开卷轴'); }, 1100);
    }, 1500);
  }
  $('#rollBtn').addEventListener('click', closeScroll);

  // tap or swipe down to open
  let down = null;
  window.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: Date.now() }; }, { passive: true });
  window.addEventListener('pointerup', (e) => {
    if (!down) return;
    const dy = e.clientY - down.y, dx = Math.abs(e.clientX - down.x);
    const target = e.target;
    down = null;
    if (target.closest && target.closest('button,.sheet,input,textarea,a,#scroll.open')) return;
    if ((phase === 'idle' || phase === 'closed') && (dy > 40 || (Math.abs(dy) < 12 && dx < 12))) openScroll();
  }, { passive: true });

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

  let last = 0;
  function frame(now) {
    const t = (now - t0) / 1000;
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    bob.t = t;
    // entrance: the leaping goat bounds in from the right, then the waiting goat fades in
    const enterDur = 2.4;
    let ox = 0;
    if (t < enterDur) {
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
        hint('轻点或向下滑，打开卷轴'); if (isMaker()) $('#makeBtn').hidden = false;
      }
      bob.y = Math.sin(t * 1.4) * 5;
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
    return { to: $('#mTo').value.trim().slice(0, 12), k: $('#mK').value.trim().slice(0, 2), from: $('#mFrom').value.trim().slice(0, 8), type: mk.type, c: mk.c };
  }
  function makerLink(s) {
    const p = new URLSearchParams();
    if (s.to) p.set('to', s.to);
    if (s.k) p.set('k', s.k);
    p.set('type', s.type);
    if (s.type === 'friend' && s.from) p.set('from', s.from);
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
    $('#mLink').value = s.to ? makerLink(s) : '';
    $('#mNote').textContent = s.to ? '对方打开链接，看到的就是写着自己名字的卷轴。' : '先填对方的称呼，就会生成专属链接。';
    try { localStorage.setItem('nyc-from', s.from); } catch (e) { /* private mode */ }
  }
  $('#makeBtn').addEventListener('click', () => { openSheet(maker); refreshMaker(); });
  ['#mTo', '#mK', '#mFrom'].forEach((id) => $(id).addEventListener('input', () => { if (id !== '#mFrom') mk.c = null; refreshMaker(); }));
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
    phase = 'idle';
    hint('轻点或向下滑，打开卷轴');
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
    await Promise.race([Promise.all([loaded(scenes.enter), loaded(scenes[st.type])]), new Promise((res) => setTimeout(res, 6000))]);
    showScene('enter');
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
