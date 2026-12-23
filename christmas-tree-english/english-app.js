/* Gesture-controlled particle Christmas tree. Three.js r149 + MediaPipe Hand Landmarker. */
// English edition only (english.html): a copy of app.js that uses the words and typefaces in english.js.
{
const $ = (s) => document.querySelector(s);
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} },
};

/* ---------- text ---------- */
const T = {
  zh: {
    sub: '张开手，送你一颗圣诞树🎄和一片星河', cam: '开启手势', camOn: '关闭手势', scatter: '散开', gather: '聚拢',
    color: '换颜色', photos: '我的照片', share: '分享', pickColor: '圣诞树颜色',
    photoNote: '照片只保存在你这台设备的浏览器里，不会上传', addPhotos: '添加照片', clearPhotos: '换回祝福卡片',
    copyHint: '复制这个链接发给朋友', copy: '复制链接', shareManual: '没能自动复制。请长按链接，选「复制」，再粘贴到微信或其他聊天。', sharePaste: '链接已复制。打开微信或其他聊天，粘贴发送即可。', shareCancel: '未发送。也可以点「复制链接」，再粘贴到聊天里。',
    gOpen: '张开手掌', gOpenD: '炸成星河', gFist: '握拳', gFistD: '聚回圣诞树',
    gPeace: '比耶', gPeaceD: '换颜色', gPinch: '捏合拇指和食指', gPinchD: '抓起照片', gRelease: '松开手指', gReleaseD: '放回照片',
    fallback: '没有摄像头也能玩：点信封打开 · 点空白处 放礼花和圣诞老人 · 点礼物盒 拆礼物 · 空格或双击 散开/聚拢 · 点照片 放大 · 拖动 旋转',
    loading: '正在加载手势模型…', starting: '正在打开摄像头…', tracking: '手势识别中', hands: (n) => n ? `看到 ${n} 只手` : '把手举到摄像头前',
    camFail: '摄像头没有打开。你可以用鼠标、键盘或下方按钮来玩。',
    camBlocked: '这个预览窗口不允许使用摄像头。部署到自己的网址后再试手势，现在先用鼠标或键盘玩。',
    modelFail: '手势模型没有加载成功，先用鼠标或键盘玩吧。',
    rec: '录视频', recStop: '停止', recSplit: '分镜：自拍 + 圣诞树', recTree: '只录圣诞树', beauty: '自拍美颜', recSplitNote: '分镜会打开前置摄像头，拍下你的手势。手机竖屏是上下分镜，电脑横屏是左右分镜。背景音乐开着的话会一起录进去。', recGo: '开始录制',
    music: '开音乐', musicOn: '关音乐', recCamWait: '正在打开摄像头，准备分镜…', recTitle: '录一段互动小视频，最长 60 秒',
    recDone: '录好了', recAgain: '重新录制', recCancel: '不要了', recDiscarded: '这段视频已删掉', recSave: '保存视频', recShare: '保存到相册', recFile: '下载文件', recAlbumHint: '点「保存到相册」，在弹出的菜单里选「存储视频」，视频就进相册了。', recNo: '这个浏览器不支持录视频',
    recWebm: '这个浏览器只能录成 WebM 格式，手机相册和小红书可能不认。用新版电脑 Chrome 或 iPhone Safari 能录成 MP4。',
    recMp4: 'MP4 格式，可以直接发小红书、朋友圈。', beautyOn: '自拍美颜', bSmooth: '磨皮', bWhite: '美白', recWhereIOS: '已下载：视频在「文件」App 的「下载」文件夹里，不在相册。想进相册请点「保存到相册」。', recWhereAndroid: '已下载：视频在「文件管理」的「Download / 下载」文件夹里，相册里可能要等一会儿才出现。', recWhereDesk: '已下载：视频在电脑的「下载」文件夹里。', recInApp: '微信、QQ 等 App 里打开的网页不能保存视频。请点右上角「…」，选「在浏览器打开」，再录一次。', recFrame: '预览页里不能下载，部署到自己的网址后就能保存。',
    copied: '链接已复制，发给朋友吧', photosAdded: (n) => `已添加 ${n} 张照片`, photosTemp: '浏览器存储满了，这些照片只在本次打开时有效',
    photosCleared: '已换回祝福卡片', shareText: '给你看一棵会变成星河的圣诞树',
    gWave: '挥手', gWaveD: '转圣诞树 / 停住照片', gBloom: '五指合拢再张开', gBloomD: '礼花 / 圣诞老人',
    dear: (n) => `亲爱的${n || '你'}：`, letter: '圣诞快乐！这棵会发光的圣诞树是送给你的。挥挥手，看它从地上长出来吧。', sign: (n) => `—— ${n}`, letterGo: '挥挥手，或点一下打开',
    shareTo: '收信人的名字', shareFrom: '你的名字', shareSend: '发给朋友', caption: (a, b) => [a && `给 ${a}`, b && `来自 ${b}`].filter(Boolean).join(' · '),
    colors: { green: '经典绿', white: '白', pink: '粉', purple: '紫', blue: '蓝', neonGreen: '荧光绿', neonPink: '荧光粉', neonCyan: '荧光蓝', neonYellow: '荧光黄', neonOrange: '荧光橙' },
  },
  en: {
    sub: 'Open your hand for a Christmas tree 🎄 and a sky full of stars', cam: 'Gestures', camOn: 'Stop gestures', scatter: 'Scatter', gather: 'Gather',
    color: 'Colour', photos: 'My photos', share: 'Share', pickColor: 'Tree colour',
    photoNote: 'Photos stay in this browser on your device. Nothing is uploaded.', addPhotos: 'Add photos', clearPhotos: 'Back to wish cards',
    copyHint: 'Copy this link and send it to a friend', copy: 'Copy link', shareManual: 'Could not copy automatically. Press and hold the link to copy it, then paste it into your chat.', sharePaste: 'Link copied. Paste it into a chat to send it.', shareCancel: 'Not sent. You can also copy the link and paste it into a chat.',
    gOpen: 'Open palm', gOpenD: 'burst into a galaxy', gFist: 'Fist', gFistD: 'rebuild the tree',
    gPeace: 'Peace sign', gPeaceD: 'next colour', gPinch: 'Pinch thumb and index', gPinchD: 'grab a photo', gRelease: 'Release', gReleaseD: 'put it back',
    fallback: 'No camera? Tap the letter to open · tap empty space for fireworks and Santa · tap a present to open it · Space or double-click to scatter/gather · click a photo to enlarge · drag to rotate',
    loading: 'Loading hand model…', starting: 'Starting camera…', tracking: 'Tracking', hands: (n) => n ? `${n} hand${n > 1 ? 's' : ''} in view` : 'Raise a hand to the camera',
    camFail: 'The camera did not start. You can still play with the mouse, keyboard or the buttons.',
    camBlocked: 'This preview window does not allow the camera. Try gestures on your own deployed link; use mouse or keyboard for now.',
    modelFail: 'The hand model did not load. Use mouse or keyboard for now.',
    rec: 'Record', recStop: 'Stop', recSplit: 'Split: selfie + tree', recTree: 'Tree only', beauty: 'Selfie beauty (smooth skin, brighten, slim face)', recSplitNote: 'Split view turns on the front camera to show your gestures. Portrait screens stack top and bottom; wide screens go side by side. Background music is recorded too when it is on.', recGo: 'Start recording',
    music: 'Music', musicOn: 'Mute', recCamWait: 'Starting the camera for split view…', recTitle: 'Record a short interactive video, up to 60 seconds',
    recDone: 'Your video is ready', recAgain: 'Record again', recCancel: 'Discard', recDiscarded: 'That video was deleted', recSave: 'Save video', recShare: 'Save to Photos', recFile: 'Download file', recAlbumHint: 'Tap Save to Photos, then choose Save Video in the menu to put it in your photo album.', recNo: 'This browser cannot record video',
    recWebm: 'This browser records WebM only, which phone galleries and some apps may not accept. Recent desktop Chrome or iPhone Safari record MP4.',
    recMp4: 'MP4, ready to post.', beautyOn: 'Selfie beauty', bSmooth: 'Smooth', bWhite: 'Brighten', recWhereIOS: 'Downloaded: the video is in the Files app, in Downloads, not in Photos. Tap Save to Photos to put it in your album.', recWhereAndroid: 'Downloaded: the video is in your Files app, in the Download folder. It may take a moment to show up in your gallery.', recWhereDesk: 'Downloaded: the video is in your Downloads folder.', recInApp: 'Pages opened inside WeChat, QQ and similar apps cannot save videos. Tap the ... menu at the top right, choose Open in browser, and record again.', recFrame: 'Downloads are blocked in this preview. They work on your own deployed link.',
    copied: 'Link copied. Send it to a friend!', photosAdded: (n) => `Added ${n} photo${n > 1 ? 's' : ''}`, photosTemp: 'Browser storage is full, so these photos last only until you close the page',
    photosCleared: 'Back to the wish cards', shareText: 'A Christmas tree that turns into a galaxy',
    gWave: 'Wave', gWaveD: 'spin the tree / stop a photo', gBloom: 'Bunch fingertips, then open', gBloomD: 'fireworks / Santa',
    dear: (n) => `Dear ${n || 'you'},`, letter: 'Merry Christmas! This glowing tree is for you. Wave your hand and watch it grow from the ground.', sign: (n) => `— ${n}`, letterGo: 'Wave, or tap to open',
    shareTo: "Friend's name", shareFrom: 'Your name', shareSend: 'Send', caption: (a, b) => [a && `To ${a}`, b && `From ${b}`].filter(Boolean).join(' · '),
    colors: { green: 'Classic', white: 'White', pink: 'Pink', purple: 'Purple', blue: 'Blue', neonGreen: 'Neon green', neonPink: 'Neon pink', neonCyan: 'Neon blue', neonYellow: 'Neon yellow', neonOrange: 'Neon orange' },
  },
};
const EN_PAGE = window.XTREE_EN || null; // english.html: its own words and typefaces (english.js), always in English
let lang = EN_PAGE || store.get('xtree.lang') === 'en' ? 'en' : 'zh';
const t = (k) => T[lang][k];
// names for the opening letter and the cards, carried in the shared link (?to=…&from=…)
const clipName = (v) => (v || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 20);
const qs = new URLSearchParams(location.search);
const toName = clipName(qs.get('to')), fromName = clipName(qs.get('from'));

/* ---------- tree colours ---------- */
const THEMES = {
  green: { a: '#b7cda8', b: '#55805c', garland: '#e58fab', sw: '#7fa37a' },
  white: { a: '#e3e8ee', b: '#a9b9d4', garland: '#e58fab', sw: '#ffffff' },
  pink: { a: '#ffa3cf', b: '#ff4f9a', garland: '#fff0f6', sw: '#ff8fc4' },
  purple: { a: '#c4a1ff', b: '#6a35e0', garland: '#ffe2a8', sw: '#a57bff' },
  blue: { a: '#86c4ff', b: '#1f58d6', garland: '#e8f4ff', sw: '#5aa8ff' },
  neonGreen: { a: '#5cff2e', b: '#00d26a', garland: '#eaffd0', sw: '#39ff14', neon: true },
  neonPink: { a: '#ff3fdc', b: '#ff0a78', garland: '#ffd6f6', sw: '#ff2bd6', neon: true },
  neonCyan: { a: '#2ef4ff', b: '#0066ff', garland: '#d6fbff', sw: '#00f0ff', neon: true },
  neonYellow: { a: '#f8ff2a', b: '#ffb300', garland: '#ffffff', sw: '#f6ff00', neon: true },
  neonOrange: { a: '#ff8a1a', b: '#ff2d00', garland: '#ffe7c4', sw: '#ff7a00', neon: true },
};
// the dreamy pastel version (dreamy.html) swaps in its own feathery palettes
// the Chinese gongbi version (chinese.html) reuses the layered-tree build with its own pine, silk and red knots
const CN2 = window.XTREE_STYLE === 'chinese2'; // chinese2.html: the same gongbi idea, painted closer to the reference (warm silk, silvery pine, pink and white presents)
const CHINESE = window.XTREE_STYLE === 'chinese' || CN2;
const DREAMY = window.XTREE_STYLE === 'dreamy' || CHINESE;
if (DREAMY && !CHINESE) {
  Object.keys(THEMES).forEach((k) => delete THEMES[k]);
  Object.assign(THEMES, { // foot to tip: foot, low, mid (band), pink (upper), glow (inner light), top; bow colour; background
    dream: { top: '#fbe4ea', pink: '#f09aa6', glow: '#f7a76c', mid: '#9fb4cb', low: '#f3a7b4', foot: '#f8d8d0', bow: '#d0182f', snow: 1, side: 0.65, sw: '#f5a3ae', halo: 0xffc27a, bg: ['#f4dccd', '#f7e3d9', '#f7dedb', '244,146,150'] },
    lavender: { top: '#f1e6fb', pink: '#b6a0ee', glow: '#f3b5dd', mid: '#a597e8', low: '#d4a6ea', foot: '#f7e0f4', bow: '#dc9ae6', snow: 0.55, side: 0.3, sw: '#b9a3ee', halo: 0xf0b8ff, bg: ['#e7d9f2', '#eee3f5', '#f3e8f6', '214,170,236'] },
    frost: { top: '#f4effb', pink: '#b99de6', glow: '#f7e7cb', mid: '#a7c5ea', low: '#e2b2e2', foot: '#f8f0e2', bow: '#a6dcc2', snow: 1.35, side: 0.2, sw: '#a9c6ea', halo: 0xfff0d0, bg: ['#d8dbef', '#e3e2f2', '#f2eef6', '170,180,230'] },
    classic: { top: '#e9efe4', pink: '#5d8a58', glow: '#f2cf78', mid: '#4b7a4f', low: '#679261', foot: '#77a06d', bow: '#c8102e', snow: 1.35, side: 0.3, sw: '#5d8a58', halo: 0xffd27a, bg: ['#eee3d0', '#f3e9d8', '#f6efe6', '240,200,140'] },
    pastel: { top: '#f7c1d5', pink: '#f4b1c9', glow: '#f8d39a', mid: '#a9c4ea', low: '#f6c79c', foot: '#a6dcc4', bow: '#f39fbd', snow: 0.5, side: 0.25, sw: '#f4b6cc', halo: 0xffd9a8, bg: ['#f6e8df', '#f7e9e6', '#efe7f2', '244,170,200'] },
  });
  Object.assign(T.zh.colors, { dream: '粉橘蓝', lavender: '薰衣草紫', frost: '紫蓝奶白', classic: '经典绿', pastel: '粉蓝桃绿' });
  Object.assign(T.en.colors, { dream: 'Peach & blue', lavender: 'Lavender', frost: 'Frosty lilac', classic: 'Classic green', pastel: 'Pastel rainbow' });
}
if (CHINESE) {
  Object.keys(THEMES).forEach((k) => delete THEMES[k]);
  Object.assign(THEMES, { // pine needles from the dark heart out to the lit tips; frost on the tips; silk background top, middle, bottom, stain
    pine: { dark: '#1c2721', needle: '#33473b', tip: '#6c8170', frost: 0.04, sw: '#3d5244', halo: 0xffd79a, bg: ['#6d4c33', '#7b583b', '#5b3d28', '60,36,20'] },
    jade: { dark: '#163330', needle: '#2b5b57', tip: '#7fa999', frost: 0.03, sw: '#2f6460', halo: 0xffe2a8, bg: ['#7a5a3c', '#876543', '#634630', '60,38,22'] },
    snow: { dark: '#26302c', needle: '#4b5c54', tip: '#b9c4bb', frost: 0.55, sw: '#a9b6ad', halo: 0xfff0d2, bg: ['#5f4a3a', '#6c5544', '#4e3b2e', '40,28,20'] },
    peach: { dark: '#7a3c43', needle: '#c9737c', tip: '#f3c6c4', frost: 0.05, sw: '#d98a92', halo: 0xffd7b0, bg: ['#6a4632', '#79533b', '#583a28', '64,34,22'] },
  });
  Object.assign(T.zh.colors, { pine: '墨绿松', jade: '青绿', snow: '雪松', peach: '桃花粉' });
  Object.assign(T.en.colors, { pine: 'Ink pine', jade: 'Jade green', snow: 'Snowy pine', peach: 'Peach blossom' });
}
if (CN2) {
  Object.assign(THEMES, { // silvery sage pine on warm, mottled silk
    pine: { dark: '#3a4640', needle: '#74857b', tip: '#d6ddd3', frost: 0.14, sw: '#8d9c92', halo: 0xffe4b4, bg: ['#8e6e54', '#94745a', '#7b5d45', '72,46,30'] },
    jade: { dark: '#28423e', needle: '#5c867e', tip: '#c3dbd1', frost: 0.08, sw: '#5f8a82', halo: 0xffe6b8, bg: ['#8e6e54', '#94745a', '#7b5d45', '72,46,30'] },
    snow: { dark: '#48524d', needle: '#9aa7a0', tip: '#f1f3ee', frost: 0.5, sw: '#c6cec8', halo: 0xfff0d6, bg: ['#8a6c55', '#917360', '#775b47', '66,44,30'] },
    peach: { dark: '#86505a', needle: '#d0919a', tip: '#f9e0dc', frost: 0.1, sw: '#e0a2a8', halo: 0xffdcc0, bg: ['#8e6e54', '#94745a', '#7b5d45', '72,46,30'] },
  });
  T.zh.colors.pine = '银松'; T.en.colors.pine = 'Silver pine';
}
const THEME_KEY = CN2 ? 'xtree.c2theme' : CHINESE ? 'xtree.ctheme' : DREAMY ? 'xtree.dtheme' : 'xtree.theme';
const fromHash = () => { const h = decodeURIComponent(location.hash.slice(1)); return THEMES[h] ? h : null; };
let theme = fromHash() || (THEMES[store.get(THEME_KEY)] ? store.get(THEME_KEY) : (CHINESE ? 'pine' : DREAMY ? 'dream' : 'green'));

/* ---------- three.js scene ---------- */
const stage = $('#stage');
const DPR = window.devicePixelRatio || 1, PHONE = matchMedia('(pointer: coarse)').matches || Math.min(screen.width, screen.height) < 700;
// soft particles need no anti-aliasing on sharp screens, and it costs a lot on phones
const silk = CHINESE && window.Gongbi ? window.Gongbi.init() : null;
const renderer = silk || new THREE.WebGLRenderer({ antialias: DPR < 1.5 && !PHONE, alpha: true, powerPreference: 'high-performance' });
const PR_MAX = silk ? Math.min(DPR, 2.5) : Math.min(DPR, PHONE ? 1.5 : 2);
let PR = PR_MAX;
renderer.setPixelRatio(PR);
stage.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 300);
const group = new THREE.Group();
group.position.y = -0.7;
scene.add(group);

const glowTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,240,200,.65)'); r.addColorStop(1, 'rgba(255,220,150,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
})();

/* watercolour look: paper background, blotchy pigment for the tree, gold glitter */
const seeded = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const paperTex = silk ? null : (() => {
  const S = 1024, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d'), R = seeded(11);
  g.fillStyle = '#f6eee2'; g.fillRect(0, 0, S, S);
  const v = g.createRadialGradient(S / 2, S * 0.42, S * 0.08, S / 2, S / 2, S * 0.78);
  v.addColorStop(0, 'rgba(255,252,247,.75)'); v.addColorStop(1, 'rgba(222,203,186,.35)');
  g.fillStyle = v; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 9; i++) { // faint pink blooms in the paper
    const x = R() * S, y = R() * S, r = 90 + R() * 220, b = g.createRadialGradient(x, y, 0, x, y, r);
    b.addColorStop(0, 'rgba(240,180,196,.10)'); b.addColorStop(1, 'rgba(240,180,196,0)'); g.fillStyle = b; g.fillRect(0, 0, S, S);
  }
  const id = g.getImageData(0, 0, S, S), d = id.data;
  for (let i = 0; i < d.length; i += 4) { const n = (R() - 0.5) * 12; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(id, 0, 0);
  g.lineWidth = 1;
  for (let i = 0; i < 420; i++) { // paper fibres
    const x = R() * S, y = R() * S, a = R() * 6.3, l = 6 + R() * 22;
    g.strokeStyle = `rgba(160,135,110,${0.03 + R() * 0.05})`; g.beginPath(); g.moveTo(x, y);
    g.quadraticCurveTo(x + Math.cos(a + 1) * l * 0.5, y + Math.sin(a + 1) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  return new THREE.CanvasTexture(c);
})();
// an irregular watercolour blot: soft body, darker pooled edge, a little granulation
const washTex = (() => {
  const S = 128, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d'), id = g.createImageData(S, S), d = id.data, R = seeded(5);
  const ph = [R() * 6, R() * 6, R() * 6, R() * 6];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = (x - S / 2) / (S / 2), dy = (y - S / 2) / (S / 2) * 1.7, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    const edge = 0.78 + 0.1 * Math.sin(a * 3 + ph[0]) + 0.06 * Math.sin(a * 5 + ph[1]) + 0.04 * Math.sin(a * 9 + ph[2]);
    const t = r / edge;
    let al = t < 1 ? 0.42 + 0.58 * Math.pow(t, 5) : Math.max(0, 1 - (t - 1) * 10);
    al *= 0.82 + 0.18 * Math.sin(x * 0.31 + ph[3]) * Math.sin(y * 0.27) + (R() - 0.5) * 0.12;
    const i = (y * S + x) * 4; d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = Math.max(0, Math.min(255, al * 255));
  }
  g.putImageData(id, 0, 0);
  return new THREE.CanvasTexture(c);
})();
const glitterTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.28, 'rgba(255,255,255,.9)'); r.addColorStop(0.45, 'rgba(255,255,255,.25)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
})();
/* dreamy look: hazy pink-gold background with bokeh and glitter, drawn at the screen's shape so circles stay round */
/* Chinese look: old warm-brown silk with stains, weave and a red seal in the corner */
function cnBgTex(aspect, bg) {
  const H2 = 1024, W2 = Math.round(Math.min(2048, Math.max(420, H2 * aspect)));
  const c = document.createElement('canvas'); c.width = W2; c.height = H2;
  const g = c.getContext('2d'), R = seeded(73);
  const lin = g.createLinearGradient(0, 0, 0, H2);
  lin.addColorStop(0, bg[0]); lin.addColorStop(0.55, bg[1]); lin.addColorStop(1, bg[2]);
  g.fillStyle = lin; g.fillRect(0, 0, W2, H2);
  const blob = (x, y, rx, ry, col, a) => { g.save(); g.translate(x, y); g.scale(1, ry / rx); const b = g.createRadialGradient(0, 0, 0, 0, 0, rx); b.addColorStop(0, `rgba(${col},${a})`); b.addColorStop(1, `rgba(${col},0)`); g.fillStyle = b; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore(); };
  if (CN2) { // plain old silk: big soft stains, no mountains or clouds
  blob(W2 / 2, H2 * 0.42, Math.max(W2, H2) * 0.5, H2 * 0.45, '178,140,106', 0.22);
  for (let i = 0; i < 220; i++) {
    const x = R() * W2, y = R() * H2, r = 30 + Math.pow(R(), 1.6) * 260, dark = R() < 0.6;
    blob(x, y, r, r * (0.35 + R() * 0.9), dark ? bg[3] : '182,146,112', (dark ? 0.06 : 0.05) + R() * 0.09);
  }
  for (let i = 0; i < 60; i++) { const x = R() * W2, y = R() * H2, r = 6 + R() * 26; blob(x, y, r, r * (0.5 + R() * 0.8), R() < 0.6 ? bg[3] : '190,156,120', 0.08 + R() * 0.12); }
  const vg2 = g.createRadialGradient(W2 / 2, H2 * 0.45, Math.min(W2, H2) * 0.35, W2 / 2, H2 * 0.5, Math.max(W2, H2) * 0.9);
  vg2.addColorStop(0, `rgba(${bg[3]},0)`); vg2.addColorStop(1, `rgba(${bg[3]},.35)`); g.fillStyle = vg2; g.fillRect(0, 0, W2, H2);
  } else {
  blob(W2 / 2, H2 * 0.45, Math.max(W2, H2) * 0.55, H2 * 0.5, '170,128,84', 0.28); // the lit middle of the scroll
  for (let i = 0; i < 160; i++) { // water stains and age
    const x = R() * W2, y = R() * H2, r = 20 + Math.pow(R(), 2) * 220, dark = R() < 0.55;
    blob(x, y, r, r * (0.5 + R() * 0.8), dark ? bg[3] : '176,138,96', (dark ? 0.05 : 0.04) + R() * 0.1);
  }
  const vg = g.createRadialGradient(W2 / 2, H2 * 0.45, Math.min(W2, H2) * 0.3, W2 / 2, H2 * 0.5, Math.max(W2, H2) * 0.85);
  vg.addColorStop(0, `rgba(${bg[3]},0)`); vg.addColorStop(1, `rgba(${bg[3]},.55)`); g.fillStyle = vg; g.fillRect(0, 0, W2, H2);
  [[0.5, 0.075, 0.1], [0.6, 0.06, 0.15], [0.7, 0.05, 0.22]].forEach(([base, amp, al], li) => { // faint ink mountains fading into mist
    const ph = [R() * 6, R() * 6, R() * 6], top = H2 * (base - amp * 1.8);
    g.beginPath(); g.moveTo(0, H2);
    for (let x = 0; x <= W2; x += 6) {
      const u = x / H2, ridge = Math.sin(u * 3.1 + ph[0]) * 0.55 + Math.sin(u * 7.3 + ph[1]) * 0.3 + Math.sin(u * 17 + ph[2]) * 0.12 + Math.abs(Math.sin(u * 2.2 + li)) * 0.6;
      g.lineTo(x, H2 * base - ridge * amp * H2);
    }
    g.lineTo(W2, H2); g.closePath();
    const mg = g.createLinearGradient(0, top, 0, H2 * (base + 0.14));
    mg.addColorStop(0, `rgba(28,20,14,${al})`); mg.addColorStop(0.55, `rgba(28,20,14,${al * 0.5})`); mg.addColorStop(1, 'rgba(28,20,14,0)');
    g.fillStyle = mg; g.fill();
  });
  const cloud = (x, y, s, d) => { // auspicious ruyi clouds in faint gold line
    g.save(); g.translate(x, y); g.scale(d * s, s);
    g.beginPath(); g.arc(0, 0, 12, Math.PI * 0.9, Math.PI * 2.1); g.arc(20, 2, 10, Math.PI, Math.PI * 2.2); g.arc(36, 10, 8, Math.PI * 1.2, Math.PI * 2.4);
    g.quadraticCurveTo(20, 22, 0, 14); g.quadraticCurveTo(-18, 12, -12, 2); g.closePath();
    g.fillStyle = 'rgba(232,196,128,.07)'; g.fill(); g.strokeStyle = 'rgba(232,196,128,.28)'; g.lineWidth = 1.6 / s; g.stroke();
    g.beginPath(); g.arc(0, 2, 5, Math.PI, Math.PI * 2.6); g.arc(20, 4, 4, Math.PI, Math.PI * 2.6); g.stroke();
    g.beginPath(); g.moveTo(40, 16); g.bezierCurveTo(70, 30, 110, 18, 150, 24); g.stroke();
    g.restore();
  };
  [[0.1, 0.3, 2.2, 1], [0.86, 0.24, 2.6, -1], [0.78, 0.5, 1.8, -1], [0.2, 0.55, 1.6, 1], [0.6, 0.12, 1.5, 1]].forEach(([x, y, k, d]) => cloud(W2 * x, H2 * y, k * H2 / 1024, d));
  }
  const id = g.getImageData(0, 0, W2, H2), d = id.data;
  for (let i = 0; i < d.length; i += 4) { const n = (R() - 0.5) * 10; d[i] += n; d[i + 1] += n * 0.9; d[i + 2] += n * 0.8; }
  g.putImageData(id, 0, 0);
  const wv = CN2 ? 0.45 : 1;
  for (let y = 0; y < H2; y += 2) { g.fillStyle = y % 4 ? `rgba(255,230,190,${0.025 * wv})` : `rgba(40,24,12,${0.035 * wv})`; g.fillRect(0, y, W2, 1); } // silk weave
  for (let x = 0; x < W2; x += 3) { g.fillStyle = x % 6 ? `rgba(255,230,190,${0.018 * wv})` : `rgba(40,24,12,${0.025 * wv})`; g.fillRect(x, 0, 1, H2); }
  g.lineCap = 'round';
  for (let i = 0; i < (CN2 ? 26 : 7); i++) { // soft folds in the silk
    const x = R() * W2; g.strokeStyle = CN2 ? (R() < 0.5 ? `rgba(210,174,136,${0.015 + R() * 0.03})` : `rgba(${bg[3]},${0.015 + R() * 0.03})`) : `rgba(210,170,120,${0.04 + R() * 0.05})`; g.lineWidth = CN2 ? 6 + R() * 24 : 2 + R() * 4;
    g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (R() - 0.5) * 80, H2 * 0.3, x + (R() - 0.5) * 80, H2 * 0.7, x + (R() - 0.5) * 60, H2); g.stroke();
  }
  for (let i = 0; i < 260; i++) { // fibres and specks
    const x = R() * W2, y = R() * H2, a = R() * 6.3, l = 4 + R() * 18;
    g.strokeStyle = R() < 0.5 ? `rgba(40,24,12,${0.08 + R() * 0.12})` : `rgba(220,186,140,${0.06 + R() * 0.1})`; g.lineWidth = 0.8;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  // a red seal in the lower right corner
  const S = Math.round(H2 * 0.05), sx = W2 - S * 1.5, sy = H2 - S * 1.45, sealC = document.createElement('canvas'); sealC.width = sealC.height = S * 2;
  const g0 = g; { const g = sealC.getContext('2d');
  g.translate(S, S); g.rotate(-0.02);
  g.fillStyle = CN2 ? 'rgba(160,44,40,.55)' : 'rgba(178,34,36,.85)'; g.fillRect(-S / 2, -S / 2, S, S);
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000';
  g.font = `700 ${S * 0.38}px "STKaiti","KaiTi","Kaiti SC","Songti SC","SimSun",serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  [['圣', 0.22, -0.22], ['诞', 0.22, 0.22], ['快', -0.22, -0.22], ['乐', -0.22, 0.22]].forEach(([ch, x, y]) => g.fillText(ch, x * S, y * S));
  g.lineWidth = S * 0.05; g.strokeRect(-S * 0.42, -S * 0.42, S * 0.84, S * 0.84);
  for (let i = 0; i < 90; i++) { g.globalAlpha = 0.3 + R() * 0.6; g.beginPath(); g.arc((R() - 0.5) * S * 1.05, (R() - 0.5) * S * 1.05, 0.5 + R() * S * 0.025, 0, 7); g.fill(); } // worn ink
  }
  g0.drawImage(sealC, sx - S, sy - S);
  const tx = new THREE.CanvasTexture(c); tx.userData = { aspect, bg }; return tx;
}
function dreamBgTex(aspect, bg = (THEMES[theme] || THEMES.dream).bg) {
  if (CHINESE) return cnBgTex(aspect, bg);
  const H2 = 1024, W2 = Math.round(Math.min(2048, Math.max(420, H2 * aspect)));
  const c = document.createElement('canvas'); c.width = W2; c.height = H2;
  const g = c.getContext('2d'), R = seeded(29);
  const lin = g.createLinearGradient(0, 0, 0, H2);
  lin.addColorStop(0, bg[0]); lin.addColorStop(0.5, bg[1]); lin.addColorStop(1, bg[2]);
  g.fillStyle = lin; g.fillRect(0, 0, W2, H2);
  const blob = (x, y, r, col) => { const b = g.createRadialGradient(x, y, 0, x, y, r); b.addColorStop(0, col); b.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); g.fillStyle = b; g.fillRect(0, 0, W2, H2); };
  blob(W2 * 0.95, H2 * 0.5, H2 * 0.55, `rgba(${bg[3]},.42)`);
  blob(W2 * 0.05, H2 * 0.62, H2 * 0.4, `rgba(${bg[3]},.22)`);
  blob(W2 * 0.28, H2 * 0.12, H2 * 0.45, 'rgba(255,238,206,.65)');
  blob(W2 * 0.5, H2 * 0.45, H2 * 0.42, 'rgba(255,226,188,.45)');
  for (let i = 0; i < 70; i++) { // soft bokeh
    const x = R() * W2, y = R() * H2 * 0.9, r = 8 + Math.pow(R(), 2) * 70, t = R();
    const col = t < 0.5 ? '255,255,255' : t < 0.8 ? '255,214,170' : '250,180,200';
    blob(x, y, r, `rgba(${col},${0.08 + R() * 0.2})`);
  }
  const snowG = g.createLinearGradient(0, H2 * 0.8, 0, H2);
  snowG.addColorStop(0, 'rgba(255,247,247,0)'); snowG.addColorStop(1, 'rgba(255,248,248,.9)');
  g.fillStyle = snowG; g.fillRect(0, H2 * 0.8, W2, H2 * 0.2);
  for (let i = 0; i < W2 * 1.1; i++) { // glitter dust
    const x = R() * W2, y = R() * H2, r = 0.5 + Math.pow(R(), 3) * 2.2, t = R();
    g.fillStyle = t < 0.55 ? `rgba(255,255,255,${0.35 + R() * 0.6})` : t < 0.8 ? `rgba(255,206,120,${0.3 + R() * 0.5})` : `rgba(240,150,190,${0.3 + R() * 0.5})`;
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  const tx = new THREE.CanvasTexture(c); tx.userData = { aspect, bg }; return tx;
}
// Chinese look: a fine pine sprig, thin needles in small bundles fanning out from a twig
const pineTex = () => { // gongbi pine: a fan of dark ink needles over a pale wash, drawn from a twig at the top (red channel: 0 ink, 1 wash)
  const S = 128, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d'), R = seeded(83), bx = 64, by = 12;
  g.save(); g.beginPath(); g.moveTo(bx, by); g.arc(bx, by, 106, Math.PI / 2 - 1.25, Math.PI / 2 + 1.25); g.closePath();
  const wg = g.createRadialGradient(bx, by, 10, bx, by, 108); wg.addColorStop(0, 'rgba(255,255,255,.7)'); wg.addColorStop(0.75, 'rgba(255,255,255,.45)'); wg.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = wg; g.fill(); g.restore();
  g.lineCap = 'round';
  g.strokeStyle = 'rgba(0,0,0,.95)'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(bx - 3, 0); g.lineTo(bx, by + 2); g.stroke(); // twig stub
  for (let i = 0; i < 30; i++) {
    const a = Math.PI / 2 + (i / 29 - 0.5) * 2.4 + (R() - 0.5) * 0.05, l = 88 + R() * 18;
    const ex = bx + Math.cos(a) * l, ey = by + Math.sin(a) * l;
    g.fillStyle = `rgba(0,0,0,${0.75 + R() * 0.25})`; // each needle a thin tapered ink stroke
    const nx = -Math.sin(a) * 0.8, ny = Math.cos(a) * 0.8;
    g.beginPath(); g.moveTo(bx + nx, by + ny); g.lineTo(ex, ey); g.lineTo(bx - nx, by - ny); g.closePath(); g.fill();
  }
  g.fillStyle = '#000'; g.beginPath(); g.arc(bx, by + 2, 3, 0, 7); g.fill();
  return new THREE.CanvasTexture(c);
};
const pineTex2 = () => { // chinese2: a gongbi pine tuft, fine light needles radiating over a soft dark wash, all inside a circle (red channel: 0 shade, 1 lit needle)
  const S = 128, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d'), R = seeded(83), cx = 64, cy = 60;
  const wg = g.createRadialGradient(cx, cy + 4, 4, cx, cy + 4, 50); wg.addColorStop(0, 'rgba(0,0,0,.55)'); wg.addColorStop(0.6, 'rgba(0,0,0,.28)'); wg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = wg; g.beginPath(); g.arc(cx, cy + 4, 50, 0, 7); g.fill();
  g.lineCap = 'round';
  for (let i = 0; i < 64; i++) { // needles: longer and drooping on the lower side
    const a = (i / 64) * Math.PI * 2 + (R() - 0.5) * 0.12, down = Math.max(0, Math.sin(a));
    const l = (26 + R() * 14) * (0.75 + 0.45 * down), ex = cx + Math.cos(a) * l, ey = cy + Math.sin(a) * l + down * 4;
    g.strokeStyle = `rgba(${Math.round(150 + R() * 105)},0,0,${0.7 + R() * 0.3})`; g.lineWidth = 1.1 + R() * 0.6;
    g.beginPath(); g.moveTo(cx + Math.cos(a) * 3, cy + Math.sin(a) * 3); g.quadraticCurveTo(cx + Math.cos(a) * l * 0.55, cy + Math.sin(a) * l * 0.55 + down * 1.5, ex, ey); g.stroke();
  }
  for (let i = 0; i < 40; i++) { const a = R() * Math.PI * 2, l = 14 + R() * 16; g.strokeStyle = `rgba(255,0,0,${0.6 + R() * 0.4})`; g.lineWidth = 0.9; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * l, cy + Math.sin(a) * l); g.stroke(); }
  g.fillStyle = 'rgba(30,0,0,.9)'; g.beginPath(); g.arc(cx, cy, 2.6, 0, 7); g.fill();
  return new THREE.CanvasTexture(c);
};
// one fluffy, drooping feather of a branch: a soft rachis with fine barbs angling down
const featherTex = CN2 ? pineTex2() : CHINESE ? pineTex() : (() => {
  const S = 128, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d'), R = seeded(41);
  const core = g.createLinearGradient(0, 0, 0, S);
  core.addColorStop(0, 'rgba(255,255,255,0)'); core.addColorStop(0.15, 'rgba(255,255,255,.85)'); core.addColorStop(0.85, 'rgba(255,255,255,.6)'); core.addColorStop(1, 'rgba(255,255,255,.15)');
  g.fillStyle = core; g.beginPath(); g.moveTo(64, 4); g.bezierCurveTo(78, 40, 88, 84, 72, 124); g.lineTo(56, 124); g.bezierCurveTo(40, 84, 50, 40, 64, 4); g.fill(); // soft body
  g.strokeStyle = core; g.lineCap = 'round';
  g.lineWidth = 3; g.beginPath(); g.moveTo(64, 6); g.quadraticCurveTo(68, 64, 64, 122); g.stroke();
  for (let i = 0; i < 120; i++) {
    const t = 0.06 + R() * 0.9, y0 = 6 + t * 116, x0 = 64 + Math.sin(t * 3) * 2;
    const L = (10 + 30 * Math.sin(Math.PI * (0.12 + 0.8 * t))) * (0.7 + R() * 0.5), d = i % 2 ? 1 : -1;
    g.strokeStyle = `rgba(255,255,255,${0.4 + R() * 0.5})`; g.lineWidth = 0.9 + R() * 1.3;
    g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + d * L * 0.5, y0 + L * 0.15, x0 + d * L * 0.8, y0 + L * 0.7); g.stroke();
  }
  return new THREE.CanvasTexture(c);
})();
// Chinese ornaments in one sheet: red knot with tassel, lantern, red drop, little tassel, gold bell, 福 ball, pearl, old coin
const cnOrnTex = () => {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  const cell = (i, fn) => { g.save(); g.translate((i % 4) * 128 + 64, Math.floor(i / 4) * 128 + 64); fn(); g.restore(); };
  const RED = (x0, y0, x1, y1) => { const l = g.createLinearGradient(x0, y0, x1, y1); l.addColorStop(0, '#f2584f'); l.addColorStop(0.5, '#c8202a'); l.addColorStop(1, '#7e1016'); return l; };
  const GOLD = (x0, y0, x1, y1) => { const l = g.createLinearGradient(x0, y0, x1, y1); l.addColorStop(0, '#fff0b8'); l.addColorStop(0.5, '#e0b04c'); l.addColorStop(1, '#9a6a1f'); return l; };
  const string = (to) => { g.strokeStyle = '#d9a940'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -64); g.lineTo(0, to); g.stroke(); };
  const tassel = (y0, y1, w) => {
    g.fillStyle = GOLD(-6, y0, 6, y0 + 7); g.fillRect(-6, y0, 12, 7);
    for (let j = 0; j < 22; j++) { const u = j / 21 - 0.5; g.strokeStyle = j % 3 ? '#c41e28' : '#8c1218'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(u * 9, y0 + 6); g.quadraticCurveTo(u * w * 0.8, (y0 + y1) / 2, u * w + Math.sin(j) * 1.5, y1 - Math.abs(u) * 6); g.stroke(); }
  };
  const ink = (w = 1.4) => { g.strokeStyle = 'rgba(70,10,12,.75)'; g.lineWidth = w; g.stroke(); };
  cell(0, () => { // Chinese knot
    string(-50); g.fillStyle = GOLD(-5, -52, 5, -44); g.beginPath(); g.arc(0, -48, 4.5, 0, 7); g.fill();
    g.save(); g.translate(0, -16); g.rotate(Math.PI / 4);
    [[-17, -17], [17, -17], [-17, 17], [17, 17]].forEach(([x, y]) => { g.fillStyle = RED(x - 9, y - 9, x + 9, y + 9); g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); ink(1); }); // ear loops
    g.fillStyle = RED(-18, -18, 18, 18); g.fillRect(-18, -18, 36, 36); g.strokeStyle = 'rgba(70,10,12,.75)'; g.lineWidth = 1.4; g.strokeRect(-18, -18, 36, 36);
    g.strokeStyle = 'rgba(255,150,140,.55)'; g.lineWidth = 2.2;
    for (let k = -12; k <= 12; k += 6) { g.beginPath(); g.moveTo(k, -18); g.lineTo(k, 18); g.moveTo(-18, k); g.lineTo(18, k); g.stroke(); } // woven cord
    g.restore();
    tassel(12, 62, 26);
  });
  cell(1, () => { // lantern
    string(-44);
    g.fillStyle = GOLD(-12, -46, 12, -38); g.fillRect(-12, -46, 24, 7);
    g.beginPath(); g.ellipse(0, -14, 28, 25, 0, 0, 7); g.fillStyle = RED(-28, -38, 24, 12); g.fill(); ink(1.5);
    g.strokeStyle = 'rgba(110,12,18,.7)'; g.lineWidth = 1.3;
    [-0.66, -0.33, 0, 0.33, 0.66].forEach((u) => { g.beginPath(); g.ellipse(0, -14, Math.abs(u) * 28 + 0.5, 25, 0, -Math.PI / 2, Math.PI / 2, u < 0); g.stroke(); });
    g.fillStyle = 'rgba(255,220,170,.4)'; g.beginPath(); g.ellipse(-10, -24, 6, 11, -0.3, 0, 7); g.fill();
    g.fillStyle = GOLD(-12, 9, 12, 16); g.fillRect(-12, 9, 24, 7);
    tassel(16, 62, 20);
  });
  cell(2, () => { // red drop charm
    string(-36); g.fillStyle = GOLD(-7, -38, 7, -30); g.fillRect(-7, -38, 14, 8);
    g.beginPath(); g.moveTo(0, -32); g.bezierCurveTo(28, -4, 26, 40, 0, 44); g.bezierCurveTo(-26, 40, -28, -4, 0, -32);
    g.fillStyle = RED(-22, -24, 22, 44); g.fill(); ink(1.4);
    g.fillStyle = 'rgba(255,230,210,.75)'; g.beginPath(); g.ellipse(-8, 6, 4, 13, 0.25, 0, 7); g.fill();
    g.fillStyle = GOLD(-4, 44, 4, 52); g.beginPath(); g.arc(0, 48, 4, 0, 7); g.fill();
  });
  cell(3, () => { // little tassel
    string(-38); g.fillStyle = RED(-10, -40, 10, -20); g.beginPath(); g.arc(0, -30, 10, 0, 7); g.fill(); ink(1.2);
    g.fillStyle = GOLD(-5, -22, 5, -14); g.beginPath(); g.arc(0, -17, 5, 0, 7); g.fill();
    tassel(-12, 58, 22);
  });
  cell(4, () => { // gold bell
    string(-40); g.fillStyle = '#c8202a'; g.beginPath(); g.ellipse(-9, -40, 9, 5, 0.4, 0, 7); g.ellipse(9, -40, 9, 5, -0.4, 0, 7); g.fill();
    g.beginPath(); g.moveTo(-6, -34); g.bezierCurveTo(-26, -30, -22, 10, -32, 22); g.lineTo(32, 22); g.bezierCurveTo(22, 10, 26, -30, 6, -34); g.closePath();
    g.fillStyle = GOLD(-30, -34, 30, 22); g.fill(); ink(1.3);
    g.strokeStyle = 'rgba(120,80,20,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-26, 12); g.lineTo(26, 12); g.stroke();
    g.fillStyle = GOLD(-6, 22, 6, 34); g.beginPath(); g.arc(0, 28, 6, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,250,220,.7)'; g.beginPath(); g.ellipse(-10, -12, 4, 12, 0.15, 0, 7); g.fill();
  });
  cell(5, () => { // red ball with 福
    string(-34); g.fillStyle = GOLD(-6, -38, 6, -30); g.fillRect(-6, -38, 12, 7);
    const rg = g.createRadialGradient(-10, -12, 3, 0, 0, 32); rg.addColorStop(0, '#f6605a'); rg.addColorStop(0.6, '#c41e28'); rg.addColorStop(1, '#7a0f15');
    g.beginPath(); g.arc(0, 0, 30, 0, 7); g.fillStyle = rg; g.fill(); ink(1.4);
    g.font = '700 30px "STKaiti","KaiTi","Kaiti SC","Songti SC",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f3cf6a'; g.fillText('福', 0, 2);
  });
  cell(6, () => { // pearl
    const rg = g.createRadialGradient(-10, -12, 2, 0, 0, 30); rg.addColorStop(0, '#ffffff'); rg.addColorStop(0.5, '#f4ece0'); rg.addColorStop(1, '#c9b8a2');
    g.fillStyle = rg; g.beginPath(); g.arc(0, 0, 28, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,236,210,.35)'; g.beginPath(); g.arc(8, 10, 14, 0, 7); g.fill();
  });
  cell(7, () => { // old gold coin
    string(-36); g.beginPath(); g.arc(0, 0, 30, 0, 7); g.fillStyle = GOLD(-30, -30, 30, 30); g.fill(); ink(1.4);
    g.strokeStyle = 'rgba(140,96,24,.8)'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 24, 0, 7); g.stroke();
    g.globalCompositeOperation = 'destination-out'; g.fillRect(-8, -8, 16, 16); g.globalCompositeOperation = 'source-over';
    g.strokeRect(-9, -9, 18, 18);
  });
  const tx = new THREE.CanvasTexture(c); tx.generateMipmaps = false; tx.minFilter = THREE.LinearFilter; return tx;
};
// ornaments drawn into one sheet: icicle drop, red bow, gold, silver and orange stars, snowflake, pearl, teardrop crystal
const ornTex = CHINESE ? cnOrnTex() : (() => {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  const cell = (i, fn) => { g.save(); g.translate((i % 4) * 128 + 64, Math.floor(i / 4) * 128 + 64); fn(); g.restore(); };
  const starPath = (ro, ri, n = 5) => { g.beginPath(); for (let j = 0; j < n * 2; j++) { const a = -Math.PI / 2 + j * Math.PI / n, r = j % 2 ? ri : ro; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); };
  const facets = (pts, alpha) => { g.strokeStyle = `rgba(255,255,255,${alpha})`; g.lineWidth = 1.4; pts.forEach(([x, y]) => { g.beginPath(); g.moveTo(0, 0); g.lineTo(x, y); g.stroke(); }); };
  const crystal = (top, w, bot, tint) => {
    g.strokeStyle = 'rgba(210,170,90,.8)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -60); g.lineTo(0, top); g.stroke();
    g.beginPath(); g.moveTo(0, top); g.lineTo(w, top + 22); g.lineTo(0, bot); g.lineTo(-w, top + 22); g.closePath();
    const lg = g.createLinearGradient(-w, top, w, bot); lg.addColorStop(0, 'rgba(255,255,255,.95)'); lg.addColorStop(0.5, tint); lg.addColorStop(1, 'rgba(255,255,255,.85)');
    g.fillStyle = lg; g.fill(); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1.5; g.stroke();
    g.beginPath(); g.moveTo(0, top); g.lineTo(0, bot); g.moveTo(-w, top + 22); g.lineTo(w * 0.3, top + 22); g.strokeStyle = 'rgba(255,255,255,.7)'; g.stroke();
  };
  cell(0, () => crystal(-46, 15, 58, 'rgba(190,215,235,.75)'));
  cell(1, () => { // red bow
    const red = (x0, y0, x1, y1) => { const l = g.createLinearGradient(x0, y0, x1, y1); l.addColorStop(0, '#ffffff'); l.addColorStop(0.6, '#c8c8c8'); l.addColorStop(1, '#8a8a8a'); return l; };
    [-1, 1].forEach((d) => {
      g.fillStyle = red(0, -20, d * 40, 20);
      g.beginPath(); g.moveTo(d * 6, 4); g.lineTo(d * 18, 44); g.lineTo(d * 10, 40); g.lineTo(d * 4, 48); g.lineTo(-d * 2, 8); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(d * 18, -36, d * 54, -30, d * 46, -2); g.bezierCurveTo(d * 42, 18, d * 16, 12, 0, 0); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(d * 10, -10); g.quadraticCurveTo(d * 28, -26, d * 40, -10); g.stroke();
    });
    g.fillStyle = '#b4b4b4'; g.beginPath(); g.ellipse(0, 0, 9, 11, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(-2, -4, 3, 4, 0, 0, 7); g.fill();
  });
  const solidStar = (c0, c1, c2, edge) => {
    g.shadowColor = c0; g.shadowBlur = 14; starPath(50, 22);
    const lg = g.createLinearGradient(-30, -40, 30, 45); lg.addColorStop(0, c0); lg.addColorStop(0.5, c1); lg.addColorStop(1, c2);
    g.fillStyle = lg; g.fill(); g.shadowBlur = 0; g.strokeStyle = edge; g.lineWidth = 1.5; g.stroke();
    const pts = []; for (let j = 0; j < 10; j++) { const a = -Math.PI / 2 + j * Math.PI / 5, r = j % 2 ? 22 : 50; pts.push([Math.cos(a) * r, Math.sin(a) * r]); }
    facets(pts, 0.55);
  };
  cell(2, () => solidStar('#fff2b8', '#f2c75a', '#c98d28', 'rgba(255,245,200,.9)'));
  cell(3, () => solidStar('#ffffff', '#e4ebf3', '#b9c6d6', 'rgba(255,255,255,.95)'));
  cell(4, () => solidStar('#ffd0a0', '#f09048', '#c0521f', 'rgba(255,220,180,.9)'));
  cell(5, () => { // crystal snowflake
    g.shadowColor = 'rgba(200,225,255,.9)'; g.shadowBlur = 10; g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineCap = 'round';
    for (let j = 0; j < 6; j++) {
      g.save(); g.rotate(j * Math.PI / 3); g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -54); g.stroke();
      g.lineWidth = 2.5; [[-22, 12], [-38, 10]].forEach(([y, l]) => { g.beginPath(); g.moveTo(-l, y - l); g.lineTo(0, y); g.lineTo(l, y - l); g.stroke(); });
      g.restore();
    }
    g.shadowBlur = 0; g.fillStyle = 'rgba(220,235,255,.9)'; starPath(12, 6, 6); g.fill();
  });
  cell(6, () => { // pearl
    const rg = g.createRadialGradient(-10, -12, 2, 0, 0, 30); rg.addColorStop(0, '#ffffff'); rg.addColorStop(0.5, '#f6ece9'); rg.addColorStop(1, '#d9c3c6');
    g.fillStyle = rg; g.beginPath(); g.arc(0, 0, 28, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,214,230,.35)'; g.beginPath(); g.arc(8, 10, 14, 0, 7); g.fill();
  });
  cell(7, () => { // teardrop crystal with a rainbow sheen
    g.strokeStyle = 'rgba(210,170,90,.8)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -60); g.lineTo(0, -40); g.stroke();
    g.beginPath(); g.moveTo(0, -40); g.bezierCurveTo(26, -6, 26, 48, 0, 50); g.bezierCurveTo(-26, 48, -26, -6, 0, -40);
    const lg = g.createLinearGradient(-20, -30, 22, 50); lg.addColorStop(0, 'rgba(255,255,255,.95)'); lg.addColorStop(0.35, 'rgba(255,200,225,.75)'); lg.addColorStop(0.65, 'rgba(190,220,255,.75)'); lg.addColorStop(1, 'rgba(255,245,200,.85)');
    g.fillStyle = lg; g.fill(); g.strokeStyle = 'rgba(255,255,255,.95)'; g.stroke();
    g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(-7, 6, 4, 12, 0.2, 0, 7); g.fill();
  });
  const tx = new THREE.CanvasTexture(c); tx.generateMipmaps = false; tx.minFilter = THREE.LinearFilter; return tx;
})();
scene.background = silk ? null : DREAMY ? dreamBgTex(innerWidth / Math.max(1, innerHeight)) : paperTex;

const H = 10, BASE = -5, RMAX = 4.2;
const coneR = (y) => Math.max(0.05, (1 - (y - BASE) / H) * RMAX);

/* tree / galaxy particles */
const N = 7600;
const pos = new Float32Array(N * 3), gal = new Float32Array(N * 3), col = new Float32Array(N * 3);
const size = new Float32Array(N), rnd = new Float32Array(N), kind = new Uint8Array(N), tone = new Float32Array(N * 2);
const galaxyPoint = (out, i) => {
  const arm = i % 3, rr = 1.2 + Math.pow(Math.random(), 0.75) * 15;
  const a = arm * (Math.PI * 2 / 3) + rr * 0.38 + (Math.random() - 0.5) * 0.9;
  const spread = (Math.random() - 0.5) * (0.6 + rr * 0.12);
  out[0] = Math.cos(a) * rr + spread; out[2] = Math.sin(a) * rr + spread;
  out[1] = (Math.random() - 0.5) * (3.2 - rr * 0.12) + (Math.random() - 0.5) * 4;
};
const TAU0 = Math.PI * 2;
const tilt = new THREE.Matrix4().makeRotationX(1.05);
const tmpV = new THREE.Vector3(), tmpA = [0, 0, 0];
// dreamy tree: seven drooping, feathery tiers above a visible trunk
const D_BOT = BASE + 1.7, D_H = BASE + H - D_BOT, TIERS = 7;
const F_END = CN2 ? 0.83 : 0.888; // where the feathers end and the lights begin (chinese2 has more lights)
const envR = (h) => (1 - h) * RMAX * 1.02 + 0.08; // h runs 0..1 from the lowest skirt to the tip
const dInfo = new Float32Array(N * 4), oType = new Float32Array(N); // height, tier, how far out, angle; ornament type
const ORN_W = CN2 ? [0.3, 0, 0.4, 0, 0, 0, 0.3, 0] : CHINESE ? [0.27, 0.17, 0.12, 0.1, 0.07, 0.1, 0.12, 0.05] : [0.3, 0.13, 0.1, 0.08, 0.08, 0.14, 0.11, 0.06];
const skirt = (h, f, q, a) => { // a point on a tier's skirt: wide and drooping at its lower edge
  const R = envR(h) * (0.38 + 0.72 * Math.pow(1 - f, 1.6)) * q * (0.93 + Math.random() * 0.14);
  const y = D_BOT + h * D_H - 0.65 * Math.pow(1 - f, 2) * q * q * (0.4 + envR(h) / RMAX * 0.6) + (Math.random() - 0.5) * 0.1;
  return [Math.cos(a) * R, y, Math.sin(a) * R];
};
for (let i = 0; i < N; i++) {
  const r = Math.random();
  let k = 0;
  if (DREAMY) { const u = i / N; k = u < F_END ? 0 : u < 0.988 ? 1 : 3; } // grouped by kind so each layer draws only its own; ribbons are real strips here
  else if (r < 0.11) k = 2; else if (r < 0.22) k = 1; else if (r < 0.25) k = 3;
  kind[i] = k; rnd[i] = Math.random(); tone[i * 2] = Math.random(); tone[i * 2 + 1] = Math.random();
  let x, y, z;
  if (DREAMY) {
    const a = Math.random() * TAU0;
    let h = 1 - Math.sqrt(Math.random()), f = (h * TIERS) % 1, q = Math.pow(Math.random(), 0.25);
    if (k === 2) { // two sheer rainbow ribbons swirling loosely round the tree
      const u = Math.random(), id = i % 2, hh = 0.04 + u * 0.88;
      const aa = u * TAU0 * 1.5 + id * Math.PI + (Math.random() - 0.5) * 0.04;
      const R = envR(hh) * 0.95 + 1.5 + 0.5 * Math.sin(u * 9 + id * 2);
      [x, y, z] = [Math.cos(aa) * R, D_BOT + hh * D_H - 0.4 + (Math.random() - 0.5) * 0.42 + Math.sin(u * 12 + id) * 0.4, Math.sin(aa) * R];
      h = u; f = id;
    } else if (k === 1 && Math.random() < (CHINESE ? 0.06 : 0.3)) { // glitter floating in the air around the tree
      const rr = 1 + Math.random() * 7.5;
      [x, y, z] = [Math.cos(a) * rr, BASE + Math.random() * (H + 1.5), Math.sin(a) * rr]; q = 2;
    } else if (k === 3) { // ornaments hang from the skirt edges
      f = Math.random() * 0.3; q = 0.98;
      [x, y, z] = skirt(h, f, q, a); y -= 0.12;
      let w = Math.random(), t = 0; while (t < 7 && w > ORN_W[t]) { w -= ORN_W[t]; t++; }
      oType[i] = t;
    } else {
      if (k === 1) q = Math.random() * 1.08;
      [x, y, z] = skirt(h, f, q, a);
    }
    dInfo.set([h, f, q, a], i * 4);
  } else if (k === 2) { // one wide, sheer ribbon spiralling down the tree
    const u = Math.random(), turns = 3.4;
    y = BASE + 0.7 + u * (H - 1.9);
    const a = u * turns * Math.PI * 2, R = coneR(y) * (1.04 + Math.random() * 0.06);
    x = Math.cos(a) * R; z = Math.sin(a) * R; y += (Math.random() - 0.5) * 0.5;
  } else {
    y = BASE + (1 - Math.sqrt(Math.random())) * H * 0.98;
    const tier = 0.82 + 0.28 * (((y - BASE) * 0.85) % 1); // layered branches
    const a = Math.random() * Math.PI * 2;
    const R = coneR(y) * tier * (k === 3 ? 1.0 : 0.45 + 0.55 * Math.sqrt(Math.random()));
    x = Math.cos(a) * R; z = Math.sin(a) * R;
  }
  pos.set([x, y, z], i * 3);
  galaxyPoint(tmpA, i);
  tmpV.set(tmpA[0], tmpA[1], tmpA[2]).applyMatrix4(tilt);
  gal.set([tmpV.x, tmpV.y + 0.7, tmpV.z], i * 3);
  if (CN2) size[i] = k === 3 ? (Math.random() < 0.8 ? 0 : oType[i] === 0 ? 0.62 + Math.random() * 0.12 : oType[i] === 6 ? 0.16 : 0.3 + Math.random() * 0.08) : k === 1 ? (Math.random() < 0.12 ? 0.26 + Math.random() * 0.12 : 0.08 + Math.random() * 0.13) : 0.11 + Math.random() * 0.08; // only a few red knots and drops
  else if (CHINESE) size[i] = k === 3 ? (oType[i] === 6 ? 0.24 : 0.44) + Math.random() * 0.16 : k === 1 ? 0.06 + Math.random() * 0.1 : 0.1 + Math.random() * 0.08;
  else if (DREAMY) size[i] = k === 3 ? (oType[i] === 6 ? 0.2 : 0.34) + Math.random() * 0.14 : k === 1 ? 0.05 + Math.random() * 0.09 : k === 2 ? 0.16 + Math.random() * 0.06 : 0.1 + Math.random() * 0.08;
  else size[i] = k === 3 ? 0.3 + Math.random() * 0.16 : k === 1 ? 0.12 + Math.random() * 0.1 : k === 2 ? 0.1 + Math.random() * 0.06 : 0.08 + Math.random() * 0.09;
}
const geo = new THREE.BufferGeometry();
geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
geo.setAttribute('aGal', new THREE.BufferAttribute(gal, 3));
geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
geo.setAttribute('aRand', new THREE.BufferAttribute(rnd, 1));
geo.setAttribute('aKind', new THREE.BufferAttribute(Float32Array.from(kind), 1));
geo.setAttribute('aType', new THREE.BufferAttribute(oType, 1));
const uni = { uMix: { value: 0 }, uTime: { value: 0 }, uPix: { value: PR }, uGlow: { value: 1 }, uTex: { value: glowTex }, uWash: { value: washTex }, uGlit: { value: glitterTex }, uFeather: { value: featherTex }, uOrn: { value: ornTex }, uIntro: { value: 0 }, uBox: { value: new THREE.Vector3(0, -0.7, 0) } };
const TREE_VS = `
    attribute vec3 aGal; attribute float aSize; attribute float aRand; attribute float aKind;
    uniform float uMix, uTime, uPix, uGlow, uIntro; uniform vec3 uBox;
    varying vec3 vColor; varying float vTw, vA, vRot, vKind;
    void main(){
      float d = clamp(uMix * 1.45 - aRand * 0.45, 0.0, 1.0);
      float e = d * d * (3.0 - 2.0 * d);
      vec3 p = mix(position, aGal, e);
      float ang = uTime * 0.06 * e * (0.4 + aRand);
      float c = cos(ang), s = sin(ang);
      p.xz = mat2(c, -s, s, c) * p.xz;
      float hgt = clamp((position.y + 5.0) / 10.0, 0.0, 1.0); // grows up from the ground, bottom first
      float bi = clamp(uIntro * 1.8 - hgt * 0.65 - aRand * 0.15, 0.0, 1.0);
      float be = bi * bi * (3.0 - 2.0 * bi);
      p = mix(vec3(position.x * 0.7, -5.0 + aRand * 0.4, position.z * 0.7), p, be);
      p += 0.035 * vec3(sin(uTime * 1.3 + aRand * 40.0), cos(uTime * 1.1 + aRand * 30.0), sin(uTime * 0.9 + aRand * 20.0));
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      float show = smoothstep(0.0, 0.3, be);
      vTw = (0.45 + 0.55 * pow(0.5 + 0.5 * sin(uTime * 2.6 + aRand * 60.0), 3.0)) * show;
      // brush size per kind: foliage washes, ribbon, glitter, ornaments
      float k = aKind;
      float big = k < 0.5 ? 4.4 : (k < 1.5 ? 0.75 : (k < 2.5 ? 4.0 : 1.3));
      vA = (k < 0.5 ? 0.11 + 0.1 * fract(aRand * 17.0) : (k < 2.5 ? 0.2 : 0.32)) * show * (1.0 - 0.35 * e);
      vRot = (fract(aRand * 23.0) - 0.5) * 0.7 + (k > 1.5 && k < 2.5 ? -0.35 : 0.0); // mostly horizontal strokes
      vKind = k;
      gl_PointSize = aSize * big * (1.0 + 0.5 * e) * uGlow * uPix * (900.0 / -mv.z);
      vColor = color;
    }`;
// pigment layers multiply onto the paper like real watercolour, so overlaps get richer, never neon
const mat = new THREE.ShaderMaterial({
  uniforms: uni, transparent: true, depthWrite: false, blending: THREE.MultiplyBlending, premultipliedAlpha: true, vertexColors: true,
  vertexShader: TREE_VS,
  fragmentShader: `
    uniform sampler2D uWash; varying vec3 vColor; varying float vA, vRot, vKind;
    void main(){
      if (vKind > 0.5 && vKind < 1.5) discard;
      vec2 q = gl_PointCoord - 0.5; float c = cos(vRot), s = sin(vRot);
      q = mat2(c, -s, s, c) * q + 0.5;
      float a = texture2D(uWash, q).a * vA;
      gl_FragColor = vec4(mix(vec3(1.0), vColor, a), 1.0);
    }`,
});
const glitMat = new THREE.ShaderMaterial({
  uniforms: uni, transparent: true, depthWrite: false, vertexColors: true,
  vertexShader: TREE_VS,
  fragmentShader: `
    uniform sampler2D uGlit; varying vec3 vColor; varying float vTw, vKind;
    void main(){
      if (vKind < 0.5 || vKind > 1.5) discard;
      float a = texture2D(uGlit, gl_PointCoord).a;
      vec3 c = mix(vColor, vec3(1.0, 0.97, 0.86), smoothstep(0.75, 1.0, a) * vTw);
      gl_FragColor = vec4(c, a * (0.55 + 0.45 * vTw));
    }`,
});
const DREAM_VS = `
    attribute vec3 aGal; attribute float aSize; attribute float aRand; attribute float aKind; attribute float aType;
    uniform float uMix, uTime, uPix, uGlow, uIntro;
    varying vec3 vColor; varying float vTw, vA, vRot, vKind, vType, vTip;
    void main(){
      float k = aKind;
      float d = clamp(uMix * 1.45 - aRand * 0.45, 0.0, 1.0);
      float e = d * d * (3.0 - 2.0 * d);
      vec3 base = position;
      if (k > 1.5 && k < 2.5) { // ribbons drift slowly round and ripple
        float a2 = uTime * 0.16, c2 = cos(a2), s2 = sin(a2);
        base.xz = mat2(c2, -s2, s2, c2) * base.xz;
        base.y += 0.3 * sin(uTime * 0.9 + atan(position.z, position.x) * 2.0);
      }
      if (k > 2.5) base.x += 0.04 * sin(uTime * 1.7 + aRand * 30.0); // hanging ornaments swing a little
      vec3 p = mix(base, aGal, e);
      float ang = uTime * 0.06 * e * (0.4 + aRand);
      float c = cos(ang), s = sin(ang);
      p.xz = mat2(c, -s, s, c) * p.xz;
      float hgt = clamp((position.y + 5.0) / 10.0, 0.0, 1.0);
      float bi = clamp(uIntro * 1.8 - hgt * 0.65 - aRand * 0.15, 0.0, 1.0);
      float be = bi * bi * (3.0 - 2.0 * bi);
      p = mix(vec3(position.x * 0.7, -5.0 + aRand * 0.4, position.z * 0.7), p, be);
      p += 0.03 * vec3(sin(uTime * 1.3 + aRand * 40.0), cos(uTime * 1.1 + aRand * 30.0), sin(uTime * 0.9 + aRand * 20.0));
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      float show = smoothstep(0.0, 0.3, be);
      vTw = (0.35 + 0.65 * pow(0.5 + 0.5 * sin(uTime * 2.6 + aRand * 60.0), 4.0)) * show;
      // feathers droop outward: tilt each one by which side of the trunk it is on, as the camera sees it
      vec4 ax = modelViewMatrix * vec4(0.0, p.y, 0.0, 1.0);
      float side = clamp((mv.x - ax.x) / 4.2, -1.0, 1.0);
      float big = k < 0.5 ? 4.9 : (k < 1.5 ? 0.9 : (k < 2.5 ? 4.6 : 1.5));
      vA = (k < 0.5 ? 0.75 + 0.25 * fract(aRand * 17.0) : (k < 1.5 ? 1.0 : (k < 2.5 ? 0.16 : 1.0))) * show * (1.0 - (k < 0.5 ? 0.4 : 0.15) * e);
      vRot = k < 0.5 ? -side * 0.9 * (1.0 - e) + (fract(aRand * 23.0) - 0.5) * 0.5 : 0.0;
      vKind = k; vType = aType; vTip = fract(aRand * 7.0);
      gl_PointSize = aSize * big * (1.0 + 0.3 * e) * uGlow * uPix * (900.0 / -mv.z);
      vColor = color;
    }`;
let tree, glitter, ornPts;
const sub = (a, b) => { const g2 = new THREE.BufferGeometry(); Object.entries(geo.attributes).forEach(([n, at]) => g2.setAttribute(n, at)); g2.setDrawRange(a, b - a); g2.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 40); return g2; };
if (!DREAMY) {
  tree = new THREE.Points(geo, mat);
  group.add(tree);
  glitter = new THREE.Points(geo, glitMat); glitter.renderOrder = 2;
  group.add(glitter);
} else {
  tree = new THREE.Points(sub(0, Math.round(N * F_END)), new THREE.ShaderMaterial({ // feathers
    uniforms: uni, transparent: true, depthWrite: false, vertexColors: true, vertexShader: DREAM_VS,
    fragmentShader: `
      uniform sampler2D uFeather, uGlit; varying vec3 vColor; varying float vA, vRot, vKind, vTip;
      void main(){
        if (vKind > 0.5 && vKind < 1.5 || vKind > 2.5) discard;
        if (vKind > 1.5) { // sheer, glossy ribbon
          float a = texture2D(uGlit, gl_PointCoord).a;
          gl_FragColor = vec4(mix(vColor, vec3(1.0), smoothstep(0.6, 1.0, a) * 0.5), a * vA);
          return;
        }
        vec2 q = gl_PointCoord - 0.5; float c = cos(vRot), s = sin(vRot);
        q = mat2(c, -s, s, c) * q + 0.5;
        ${CN2 ? 'if (q.x < 0.0 || q.x > 1.0 || q.y < 0.0 || q.y > 1.0) discard;' : ''}
        vec4 ft = texture2D(uFeather, q); float a = ft.a * vA;
        if (a < 0.01) discard;
        vec3 col = ${CN2 ? 'mix(vColor * 0.42, vColor * 1.2, ft.r)' : CHINESE ? 'mix(vColor * 0.28, vColor * 1.12, ft.r)' : 'mix(vColor, vec3(1.0, 0.98, 0.97), q.y * q.y * 0.35 * vTip)'}; // gongbi ink needles over a wash / lighter, frosty tips
        gl_FragColor = vec4(col, a);
      }`,
  }));
  group.add(tree);
  glitter = new THREE.Points(sub(Math.round(N * F_END), Math.round(N * 0.988)), new THREE.ShaderMaterial({ // sparkling glitter
    uniforms: uni, transparent: true, depthWrite: false, vertexColors: true, blending: THREE.AdditiveBlending, vertexShader: DREAM_VS,
    fragmentShader: `
      uniform sampler2D uGlit; varying vec3 vColor; varying float vTw, vKind, vA;
      void main(){
        if (vKind < 0.5 || vKind > 1.5) discard;
        vec2 q = abs(gl_PointCoord - 0.5) * 2.0;
        float core = smoothstep(0.35, 0.0, length(q));
        float cross = max(0.0, 1.0 - q.x * 9.0) * (1.0 - q.y) + max(0.0, 1.0 - q.y * 9.0) * (1.0 - q.x);
        ${CN2 ? `float halo = pow(max(0.0, 1.0 - length(q)), 2.2) * 0.55; // warm fairy lights: a bright core in a soft glow, twinkling
        float a = max(max(core, halo), cross * vTw * 0.9);
        gl_FragColor = vec4(mix(vColor, vec3(1.0, 0.99, 0.94), core * 0.7) * (0.75 + 0.6 * vTw), a * vA * (0.55 + 0.45 * vTw));` : `float a = max(core * 0.8, cross * vTw);
        gl_FragColor = vec4(vColor * (0.5 + 0.6 * vTw), a * vA * (0.35 + 0.65 * vTw));`}
      }`,
  }));
  glitter.renderOrder = 2; group.add(glitter);
  ornPts = new THREE.Points(sub(Math.round(N * 0.988), N), new THREE.ShaderMaterial({ // crystals, bows, stars, snowflakes, pearls
    uniforms: uni, transparent: true, depthWrite: false, vertexColors: true, vertexShader: DREAM_VS,
    fragmentShader: `
      uniform sampler2D uOrn; varying vec3 vColor; varying float vTw, vKind, vA, vType;
      void main(){
        if (vKind < 2.5) discard;
        float col = mod(vType, 4.0), row = floor(vType / 4.0 + 0.01);
        vec2 uv = vec2((col + clamp(gl_PointCoord.x, 0.02, 0.98)) / 4.0, 1.0 - (row + clamp(gl_PointCoord.y, 0.02, 0.98)) / 2.0);
        vec4 t = texture2D(uOrn, uv);
        if (t.a < 0.02) discard;
        float shine = ${CHINESE ? '0.22' : '(vType < 0.5 || vType > 4.5) && vType != 6.0 ? 1.0 : 0.4'}; // crystals catch the light more
        gl_FragColor = vec4(min(vec3(1.0), t.rgb * vColor + vec3(0.35, 0.3, 0.25) * pow(vTw, 2.0) * shine), t.a * vA);
      }`,
  }));
  ornPts.renderOrder = 3; group.add(ornPts);
}

/* falling snow */
const SN = 900, sPos = new Float32Array(SN * 3), sRnd = new Float32Array(SN);
for (let i = 0; i < SN; i++) { sPos.set([(Math.random() - 0.5) * 44, Math.random() * 26 - 13, (Math.random() - 0.5) * 24], i * 3); sRnd[i] = Math.random(); }
const sGeo = new THREE.BufferGeometry();
sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
sGeo.setAttribute('aRand', new THREE.BufferAttribute(sRnd, 1));
const snow = new THREE.Points(sGeo, new THREE.ShaderMaterial({
  uniforms: { uTime: uni.uTime, uPix: uni.uPix, uTex: uni.uGlit }, transparent: true, depthWrite: false,
  vertexShader: `
    attribute float aRand; uniform float uTime, uPix; varying float vR;
    void main(){
      vR = aRand;
      vec3 p = position;
      p.y = mod(p.y - uTime * (0.3 + aRand * 0.6) + 13.0, 26.0) - 13.0;
      p.x += sin(uTime * 0.6 + aRand * 20.0) * 0.6;
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      gl_PointSize = (0.05 + aRand * 0.08) * uPix * (900.0 / -mv.z);
    }`,
  fragmentShader: `uniform sampler2D uTex; varying float vR; void main(){
    float a = texture2D(uTex, gl_PointCoord).a;
    vec3 c = vR > 0.7 ? vec3(0.86, 0.66, 0.26) : vec3(1.0, 0.995, 0.98);
    gl_FragColor = vec4(c, a * (vR > 0.7 ? 0.85 : 0.95));
  }`,
}));
scene.add(snow);

/* distant stars */
const BN = 1400, bPos = new Float32Array(BN * 3);
for (let i = 0; i < BN; i++) { tmpV.randomDirection().multiplyScalar(70 + Math.random() * 40); bPos.set([tmpV.x, tmpV.y, tmpV.z], i * 3); }
const bGeo = new THREE.BufferGeometry(); bGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3));
// (the night-sky stars are left out of the watercolour paper look)

/* top star */
const starTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'), R = seeded(3);
  const halo = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  halo.addColorStop(0, 'rgba(255,236,170,.55)'); halo.addColorStop(0.35, 'rgba(250,214,130,.18)'); halo.addColorStop(1, 'rgba(250,214,130,0)');
  g.fillStyle = halo; g.fillRect(0, 0, 256, 256);
  const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 26 : 62; pts.push([128 + Math.cos(a) * rr, 132 + Math.sin(a) * rr]); }
  const path = () => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
  const gold = g.createLinearGradient(80, 70, 180, 200);
  gold.addColorStop(0, '#fbe7a6'); gold.addColorStop(0.45, '#e2b24e'); gold.addColorStop(1, '#b07d24');
  path(); g.fillStyle = gold; g.fill();
  g.save(); path(); g.clip();
  for (let i = 0; i < 260; i++) { // glitter
    const x = 60 + R() * 136, y = 64 + R() * 136, r = 0.6 + R() * 1.8;
    g.fillStyle = R() > 0.45 ? `rgba(255,250,225,${0.5 + R() * 0.5})` : `rgba(150,100,30,${0.3 + R() * 0.4})`;
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  g.strokeStyle = 'rgba(255,248,220,.7)'; g.lineWidth = 2;
  pts.forEach(([x, y], i) => { if (i % 2 === 0) { g.beginPath(); g.moveTo(128, 132); g.lineTo(x, y); g.stroke(); } });
  g.restore();
  path(); g.strokeStyle = 'rgba(150,104,32,.55)'; g.lineWidth = 2; g.stroke();
  // little glints around it
  g.fillStyle = '#fff6d8';
  [[52, 70, 5], [204, 96, 4], [190, 200, 3], [70, 190, 3]].forEach(([x, y, r]) => { g.beginPath(); g.moveTo(x, y - r * 3); g.lineTo(x + r * 0.6, y); g.lineTo(x, y + r * 3); g.lineTo(x - r * 0.6, y); g.closePath(); g.fill(); g.beginPath(); g.moveTo(x - r * 3, y); g.lineTo(x, y + r * 0.6); g.lineTo(x + r * 3, y); g.lineTo(x, y - r * 0.6); g.closePath(); g.fill(); });
  return new THREE.CanvasTexture(c);
})();
// Chinese version: a red palace lantern with gold auspicious clouds on the treetop
const cnTopTex = () => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const halo = g.createRadialGradient(128, 120, 0, 128, 120, 128); halo.addColorStop(0, 'rgba(255,214,150,.5)'); halo.addColorStop(0.4, 'rgba(250,180,110,.16)'); halo.addColorStop(1, 'rgba(250,180,110,0)');
  g.fillStyle = halo; g.fillRect(0, 0, 256, 256);
  const GOLD = (y0, y1) => { const l = g.createLinearGradient(0, y0, 0, y1); l.addColorStop(0, '#fff0b8'); l.addColorStop(0.5, '#e0b04c'); l.addColorStop(1, '#9a6a1f'); return l; };
  const ink = (w = 2) => { g.strokeStyle = 'rgba(70,24,10,.85)'; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); };
  const cloud = (x, y, s, d) => { // a ruyi cloud: three curls and a tail
    g.save(); g.translate(x, y); g.scale(d * s, s);
    g.beginPath(); g.arc(0, 0, 12, Math.PI * 0.9, Math.PI * 2.1); g.arc(20, 2, 10, Math.PI, Math.PI * 2.2); g.arc(36, 10, 8, Math.PI * 1.2, Math.PI * 2.4);
    g.quadraticCurveTo(20, 22, 0, 14); g.quadraticCurveTo(-18, 12, -12, 2); g.closePath();
    g.fillStyle = GOLD(-12, 20); g.fill(); ink(1.6);
    g.beginPath(); g.arc(0, 2, 5, Math.PI, Math.PI * 2.6); g.arc(20, 4, 4, Math.PI, Math.PI * 2.6); ink(1.4);
    g.beginPath(); g.moveTo(40, 16); g.quadraticCurveTo(60, 26, 74, 18); g.strokeStyle = '#d9a940'; g.lineWidth = 4; g.lineCap = 'round'; g.stroke();
    g.restore();
  };
  cloud(70, 150, 1.1, -1); cloud(186, 150, 1.1, 1);
  g.fillStyle = GOLD(46, 62); g.fillRect(104, 46, 48, 16); g.beginPath(); g.rect(104, 46, 48, 16); ink(1.6);
  g.beginPath(); g.ellipse(128, 112, 52, 50, 0, 0, 7);
  const rg = g.createRadialGradient(110, 92, 6, 128, 112, 60); rg.addColorStop(0, '#ff7a5e'); rg.addColorStop(0.55, '#c8202a'); rg.addColorStop(1, '#7a0f15');
  g.fillStyle = rg; g.fill(); ink(2.2);
  g.strokeStyle = 'rgba(110,14,18,.75)'; g.lineWidth = 2;
  [0.33, 0.66].forEach((u) => { g.beginPath(); g.ellipse(128, 112, 52 * u, 50, 0, 0, 7); g.stroke(); });
  g.font = '700 40px "STKaiti","KaiTi","Kaiti SC","Songti SC",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f6d47a'; g.fillText('福', 128, 114);
  g.fillStyle = GOLD(160, 176); g.fillRect(104, 160, 48, 14); g.beginPath(); g.rect(104, 160, 48, 14); ink(1.6);
  g.fillStyle = GOLD(174, 184); g.beginPath(); g.arc(128, 180, 6, 0, 7); g.fill();
  for (let j = 0; j < 28; j++) { const u = j / 27 - 0.5; g.strokeStyle = j % 3 ? '#c41e28' : '#8c1218'; g.lineWidth = 2; g.beginPath(); g.moveTo(128 + u * 10, 184); g.quadraticCurveTo(128 + u * 18, 214, 128 + u * 26, 246 - Math.abs(u) * 10); g.stroke(); }
  return new THREE.CanvasTexture(c);
};
// chinese2: a burst of warm light on the treetop, as in the painting
const cnTopTex2 = () => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), R = seeded(19);
  const halo = g.createRadialGradient(128, 128, 0, 128, 128, 128); halo.addColorStop(0, 'rgba(255,246,214,.95)'); halo.addColorStop(0.12, 'rgba(255,228,160,.6)'); halo.addColorStop(0.4, 'rgba(255,214,140,.16)'); halo.addColorStop(1, 'rgba(255,214,140,0)');
  g.fillStyle = halo; g.fillRect(0, 0, 256, 256);
  g.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const a = (i / 46) * Math.PI * 2 + (R() - 0.5) * 0.08, l = (i % 2 ? 40 : 70) + R() * 46;
    const lg = g.createLinearGradient(128, 128, 128 + Math.cos(a) * l, 128 + Math.sin(a) * l); lg.addColorStop(0, 'rgba(255,250,230,.95)'); lg.addColorStop(1, 'rgba(255,220,150,0)');
    g.strokeStyle = lg; g.lineWidth = i % 4 ? 1.4 : 2.6; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * l, 128 + Math.sin(a) * l); g.stroke();
  }
  for (let i = 0; i < 26; i++) { const a = R() * 6.3, r = 20 + R() * 70; g.fillStyle = `rgba(255,${236 + R() * 19},${190 + R() * 50},${0.6 + R() * 0.4})`; g.beginPath(); g.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 1 + R() * 2.2, 0, 7); g.fill(); }
  g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(128, 128, 9, 0, 7); g.fill();
  return new THREE.CanvasTexture(c);
};
const star = new THREE.Sprite(new THREE.SpriteMaterial({ map: CN2 ? cnTopTex2() : CHINESE ? cnTopTex() : starTex, transparent: true, depthWrite: false })); star.renderOrder = 3;
group.add(star);

/* ---------- hand-drawn watercolour friends: bunny, bear, candy cane, present ---------- */
// a wobbly, hand-drawn outline around an ellipse
function wobPath(g, cx, cy, rx, ry, rot = 0, seed = 1, amp = 0.06, n = 48) {
  const r = seeded(seed * 9973 + 17), p0 = r() * 6.28, p1 = r() * 6.28, p2 = r() * 6.28;
  const cr = Math.cos(rot), sr = Math.sin(rot);
  g.beginPath();
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + amp * (Math.sin(a * 3 + p0) * 0.5 + Math.sin(a * 5 + p1) * 0.3 + Math.sin(a * 9 + p2) * 0.2);
    const x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k;
    const X = cx + x * cr - y * sr, Y = cy + x * sr + y * cr;
    if (i) g.lineTo(X, Y); else g.moveTo(X, Y);
  }
  g.closePath();
}
// a watercolour wash: translucent layers, paper glow on the lit side, pigment pooling at the edge
function wash(g, cx, cy, rx, ry, color, o = {}) {
  const { rot = 0, seed = 1, alpha = 0.6, shade = null, light = 0.5, edge = 0.5 } = o;
  g.save();
  for (let L = 0; L < 3; L++) {
    wobPath(g, cx, cy, rx * (1 - L * 0.05), ry * (1 - L * 0.05), rot, seed + L * 7, 0.07);
    g.globalAlpha = alpha * (L ? 0.35 : 0.7); g.fillStyle = color; g.fill();
  }
  if (shade) { // darker pigment settling on the lower right
    wobPath(g, cx, cy, rx, ry, rot, seed, 0.07); g.save(); g.clip();
    const s = g.createRadialGradient(cx - rx * 0.35, cy - ry * 0.4, Math.min(rx, ry) * 0.4, cx, cy, Math.max(rx, ry) * 1.15);
    s.addColorStop(0, 'rgba(0,0,0,0)'); s.addColorStop(1, shade);
    g.globalAlpha = alpha * 0.8; g.fillStyle = s; g.fillRect(cx - rx * 1.3, cy - ry * 1.3, rx * 2.6, ry * 2.6); g.restore();
  }
  if (light) {
    const lx = cx - rx * 0.3, ly = cy - ry * 0.35, gr = g.createRadialGradient(lx, ly, 0, lx, ly, Math.max(rx, ry) * 0.75);
    gr.addColorStop(0, 'rgba(255,252,246,.8)'); gr.addColorStop(1, 'rgba(255,252,246,0)');
    wobPath(g, cx, cy, rx, ry, rot, seed, 0.07); g.globalAlpha = light; g.fillStyle = gr; g.fill();
  }
  if (edge) {
    wobPath(g, cx, cy, rx * 0.985, ry * 0.985, rot, seed, 0.07);
    g.globalAlpha = alpha * edge; g.strokeStyle = shade || color; g.lineWidth = Math.max(2, Math.min(rx, ry) * 0.07); g.stroke();
  }
  g.restore();
}
const INK = 'rgba(104,70,52,.82)';
// a loose brown ink line around a shape, slightly off the wash like a real sketch
function ink(g, cx, cy, rx, ry, rot = 0, seed = 1, w = 3.4, from = 0, to = 1) {
  g.save(); g.strokeStyle = INK; g.lineCap = 'round'; g.lineJoin = 'round';
  const r = seeded(seed * 331 + 5), p0 = r() * 6.28, p1 = r() * 6.28, cr = Math.cos(rot), sr = Math.sin(rot);
  const n = 64, dx = (r() - 0.5) * 3, dy = (r() - 0.5) * 3;
  g.beginPath();
  for (let i = Math.round(from * n); i <= Math.round(to * n); i++) {
    const a = (i / n) * Math.PI * 2, k = 1 + 0.045 * (Math.sin(a * 3 + p0) * 0.6 + Math.sin(a * 7 + p1) * 0.4);
    const x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k, X = cx + dx + x * cr - y * sr, Y = cy + dy + x * sr + y * cr;
    if (i === Math.round(from * n)) g.moveTo(X, Y); else g.lineTo(X, Y);
  }
  g.lineWidth = w; g.setLineDash([w * 22, w * 1.6, w * 9, w * 2.2]); g.stroke();
  g.restore();
}
function inkStroke(g, pts, w = 3.4, color = INK) {
  g.save(); g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; g.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); }
  const l = pts[pts.length - 1]; g.lineTo(l[0], l[1]); g.stroke(); g.restore();
}
// paper grain on everything painted so far
function grain(g, w, h, seed = 3) {
  const r = seeded(seed); g.save(); g.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < w * h / 90; i++) { g.fillStyle = r() < 0.5 ? 'rgba(120,90,70,.06)' : 'rgba(255,255,255,.10)'; g.fillRect(r() * w, r() * h, 1.6, 1.6); }
  g.restore();
}
function wcStar(g, x, y, R, rot = 0) { // a little gold glitter star
  g.save(); g.translate(x, y); g.rotate(rot);
  const path = () => { g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? R * 0.46 : R; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); };
  const gr = g.createLinearGradient(-R, -R, R, R); gr.addColorStop(0, '#f7dd8a'); gr.addColorStop(0.55, '#dcae4a'); gr.addColorStop(1, '#b8862e');
  path(); g.globalAlpha = 0.92; g.fillStyle = gr; g.fill();
  g.globalAlpha = 0.7; g.lineWidth = Math.max(1.5, R * 0.08); g.strokeStyle = '#a9782a'; g.stroke();
  const r = seeded(Math.round(x * 7 + y)); g.globalAlpha = 0.9; g.fillStyle = '#fff6d8';
  for (let i = 0; i < 8; i++) { g.beginPath(); g.arc((r() - 0.5) * R * 0.9, (r() - 0.5) * R * 0.9, R * 0.05 + r() * R * 0.04, 0, 7); g.fill(); }
  g.restore();
}
function wcBox(g, x, y, w, h, color, ribbon, seed = 1) { // a small wrapped present, painted
  const r = seeded(seed), jit = () => (r() - 0.5) * w * 0.03;
  g.save(); g.globalAlpha = 0.78; g.fillStyle = color;
  g.beginPath(); g.moveTo(x + jit(), y + h * 0.22 + jit()); g.lineTo(x + w + jit(), y + h * 0.22 + jit()); g.lineTo(x + w + jit(), y + h + jit()); g.lineTo(x + jit(), y + h + jit()); g.closePath(); g.fill();
  g.globalAlpha = 0.85; g.beginPath(); g.moveTo(x - w * 0.06, y + jit()); g.lineTo(x + w * 1.06, y + jit()); g.lineTo(x + w * 1.06, y + h * 0.26); g.lineTo(x - w * 0.06, y + h * 0.26); g.closePath(); g.fill();
  g.globalAlpha = 0.25; g.fillStyle = '#7a3a4a'; g.fillRect(x + w * 0.62, y + h * 0.26, w * 0.38, h * 0.74);
  g.globalAlpha = 0.9; g.fillStyle = ribbon; g.fillRect(x + w * 0.43, y, w * 0.14, h); g.fillRect(x - w * 0.06, y + h * 0.08, w * 1.12, h * 0.1);
  g.restore();
  wash(g, x + w * 0.36, y - h * 0.08, w * 0.16, h * 0.11, ribbon, { rot: -0.5, seed: seed + 1, alpha: 0.85, light: 0.2, edge: 0.6 });
  wash(g, x + w * 0.64, y - h * 0.08, w * 0.16, h * 0.11, ribbon, { rot: 0.5, seed: seed + 2, alpha: 0.85, light: 0.2, edge: 0.6 });
  inkStroke(g, [[x, y + h * 0.24], [x, y + h], [x + w, y + h], [x + w, y + h * 0.24]], 2.6);
  inkStroke(g, [[x - w * 0.06, y + h * 0.02], [x + w * 1.06, y + h * 0.01], [x + w * 1.06, y + h * 0.25], [x - w * 0.06, y + h * 0.26], [x - w * 0.06, y + h * 0.02]], 2.6);
}
const PAL = { fur: '#fffaf3', furSh: 'rgba(214,180,172,.55)', pink: '#f2a9bd', rose: '#e58fab', roseSh: 'rgba(176,82,112,.9)', sage: '#9fbc92', sageSh: 'rgba(84,122,82,.9)', eye: '#4a3328', tan: '#d8ab7e', tanSh: 'rgba(150,98,58,.9)', cream: '#f8ead6', gold: '#e2b85c' };
function drawBunny(cheer) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 640;
  const g = c.getContext('2d');
  wash(g, 256, 606, 160, 22, '#d9a7b4', { seed: 2, alpha: 0.35, light: 0, edge: 0 }); // ground wash
  // ears
  [[186, -0.2, 3], [328, 0.28, 4]].forEach(([x, rot, s]) => {
    wash(g, x, 124, 42, 100, PAL.fur, { rot, seed: s, shade: PAL.furSh, alpha: 0.85, edge: 0.3 });
    wash(g, x + rot * 8, 134, 20, 70, PAL.pink, { rot, seed: s + 5, alpha: 0.6, light: 0.2, edge: 0.4 });
    ink(g, x, 124, 42, 100, rot, s);
  });
  wash(g, 404, 520, 40, 38, PAL.fur, { seed: 8, shade: PAL.furSh, alpha: 0.85 }); ink(g, 404, 520, 40, 38, 0, 8, 3, 0.85, 1.6); // tail
  wash(g, 256, 476, 140, 122, PAL.fur, { seed: 9, shade: PAL.furSh, alpha: 0.9 }); ink(g, 256, 476, 140, 122, 0, 9);
  [[182, 588, -0.1], [330, 588, 0.1]].forEach(([x, y, r], i) => { // feet
    wash(g, x, y, 54, 28, PAL.fur, { rot: r, seed: 11 + i, shade: PAL.furSh, alpha: 0.9 }); ink(g, x, y, 54, 28, r, 11 + i, 3);
    wash(g, x, y + 4, 18, 10, PAL.pink, { seed: 13 + i, alpha: 0.6, light: 0, edge: 0.3 });
  });
  // sage scarf with a tail
  wash(g, 256, 374, 120, 30, PAL.sage, { seed: 15, shade: PAL.sageSh, alpha: 0.8, light: 0.25 }); ink(g, 256, 374, 120, 30, 0, 15, 3);
  g.save(); g.globalAlpha = 0.8; g.fillStyle = PAL.sage; g.beginPath(); g.moveTo(296, 384); g.quadraticCurveTo(330, 430, 318, 478); g.lineTo(350, 470); g.quadraticCurveTo(352, 420, 324, 380); g.closePath(); g.fill(); g.restore();
  inkStroke(g, [[296, 386], [326, 430], [318, 478], [350, 470], [324, 382]], 3);
  g.save(); g.globalAlpha = 0.35; g.strokeStyle = PAL.sageSh; g.lineWidth = 6; [-70, -20, 30, 80].forEach((d) => { g.beginPath(); g.moveTo(256 + d, 350); g.lineTo(250 + d, 400); g.stroke(); }); g.restore();
  // head
  wash(g, 256, 266, 140, 120, PAL.fur, { seed: 21, shade: PAL.furSh, alpha: 0.92 }); ink(g, 256, 266, 140, 120, 0, 21);
  // face
  [[172, 310], [340, 310]].forEach(([x, y], i) => wash(g, x, y, 30, 18, PAL.pink, { seed: 23 + i, alpha: 0.5, light: 0, edge: 0 }));
  if (cheer) {
    [[200, 272], [312, 272]].forEach(([x, y]) => inkStroke(g, [[x - 18, y + 6], [x, y - 10], [x + 18, y + 6]], 7, PAL.eye));
  } else {
    [[200, 270], [312, 270]].forEach(([x, y], i) => {
      wash(g, x, y, 16, 20, PAL.eye, { seed: 25 + i, alpha: 0.95, light: 0, edge: 0.3 });
      g.fillStyle = 'rgba(255,253,248,.95)'; g.beginPath(); g.arc(x + 5, y - 7, 5.5, 0, 7); g.fill();
    });
  }
  wash(g, 256, 300, 12, 8, PAL.rose, { seed: 27, alpha: 0.9, light: 0.2, edge: 0.4 });
  inkStroke(g, [[256, 306], [256, 314]], 3.2);
  inkStroke(g, [[236, 312], [246, 322], [256, 314]], 3.2); inkStroke(g, [[256, 314], [266, 322], [276, 312]], 3.2);
  if (cheer) wash(g, 256, 330, 12, 8, '#e98a9f', { seed: 28, alpha: 0.85, light: 0, edge: 0.3 });
  // rose hat with a cream trim and pompom, tilted between the ears
  g.save(); g.translate(256, 158); g.rotate(-0.18);
  g.globalAlpha = 0.85; g.fillStyle = PAL.rose;
  g.beginPath(); g.moveTo(-90, 10); g.quadraticCurveTo(-22, -148, 72, -128); g.quadraticCurveTo(42, -80, 90, 10); g.closePath(); g.fill();
  g.globalAlpha = 0.35; g.fillStyle = PAL.roseSh; g.beginPath(); g.moveTo(30, -8); g.quadraticCurveTo(60, -80, 72, -128); g.quadraticCurveTo(42, -80, 90, 10); g.closePath(); g.fill();
  g.globalAlpha = 1;
  inkStroke(g, [[-90, 10], [-40, -100], [20, -140], [72, -128], [52, -80], [90, 10]], 3.4);
  wash(g, 0, 12, 102, 24, PAL.cream, { seed: 29, shade: 'rgba(200,170,140,.8)', alpha: 0.95, light: 0.4 }); ink(g, 0, 12, 102, 24, 0, 29, 3);
  wash(g, 78, -132, 24, 24, PAL.cream, { seed: 30, shade: 'rgba(200,170,140,.8)', alpha: 0.95 }); ink(g, 78, -132, 24, 24, 0, 30, 3);
  g.restore();
  if (cheer) { // arms up, little gold stars popping
    [[106, 396, -0.5, 31], [406, 396, 0.5, 32]].forEach(([x, y, r, s]) => { wash(g, x, y, 34, 44, PAL.fur, { rot: r, seed: s, shade: PAL.furSh, alpha: 0.92 }); ink(g, x, y, 34, 44, r, s, 3); });
    [[70, 326, 18, 0.2], [446, 322, 16, -0.3], [96, 236, 12, 0.5], [424, 240, 13, 0.1]].forEach(([x, y, R, r]) => wcStar(g, x, y, R, r));
  } else { // holding a gold star
    wcStar(g, 256, 446, 46, -0.1);
    [[212, 452, 0.2, 33], [300, 452, -0.2, 34]].forEach(([x, y, r, s]) => { wash(g, x, y, 32, 28, PAL.fur, { rot: r, seed: s, shade: PAL.furSh, alpha: 0.95 }); ink(g, x, y, 32, 28, r, s, 3); });
  }
  grain(g, 512, 640, 41);
  const tx = new THREE.CanvasTexture(c); tx.anisotropy = 4; return tx;
}
function drawBear(cheer) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 640;
  const g = c.getContext('2d');
  wash(g, 256, 606, 160, 22, '#d9a7b4', { seed: 52, alpha: 0.35, light: 0, edge: 0 });
  // round ears
  [[150, 160, 53], [362, 160, 54]].forEach(([x, y, s]) => {
    wash(g, x, y, 50, 48, PAL.tan, { seed: s, shade: PAL.tanSh, alpha: 0.85 }); ink(g, x, y, 50, 48, 0, s);
    wash(g, x, y + 4, 26, 24, '#efc6a6', { seed: s + 4, alpha: 0.7, light: 0.2, edge: 0.3 });
  });
  wash(g, 256, 476, 146, 126, PAL.tan, { seed: 59, shade: PAL.tanSh, alpha: 0.88 }); ink(g, 256, 476, 146, 126, 0, 59);
  wash(g, 256, 500, 84, 82, PAL.cream, { seed: 60, alpha: 0.7, light: 0.3, edge: 0.2 }); // tummy
  [[180, 590, -0.1], [332, 590, 0.1]].forEach(([x, y, r], i) => {
    wash(g, x, y, 56, 30, PAL.tan, { rot: r, seed: 61 + i, shade: PAL.tanSh, alpha: 0.9 }); ink(g, x, y, 56, 30, r, 61 + i, 3);
    wash(g, x, y + 2, 22, 13, '#efc6a6', { seed: 63 + i, alpha: 0.7, light: 0, edge: 0.3 });
  });
  // rose scarf
  wash(g, 256, 372, 124, 30, PAL.rose, { seed: 65, shade: PAL.roseSh, alpha: 0.8, light: 0.25 }); ink(g, 256, 372, 124, 30, 0, 65, 3);
  g.save(); g.globalAlpha = 0.8; g.fillStyle = PAL.rose; g.beginPath(); g.moveTo(206, 384); g.quadraticCurveTo(176, 430, 190, 476); g.lineTo(160, 468); g.quadraticCurveTo(158, 420, 186, 380); g.closePath(); g.fill(); g.restore();
  inkStroke(g, [[206, 386], [180, 430], [190, 476], [160, 468], [186, 382]], 3);
  // head
  wash(g, 256, 270, 142, 122, PAL.tan, { seed: 67, shade: PAL.tanSh, alpha: 0.9 }); ink(g, 256, 270, 142, 122, 0, 67);
  wash(g, 256, 318, 58, 44, PAL.cream, { seed: 68, alpha: 0.9, light: 0.3, edge: 0.3 }); ink(g, 256, 318, 58, 44, 0, 68, 2.8); // muzzle
  [[168, 306], [344, 306]].forEach(([x, y], i) => wash(g, x, y, 26, 16, PAL.pink, { seed: 69 + i, alpha: 0.5, light: 0, edge: 0 }));
  if (cheer) {
    [[198, 262], [314, 262]].forEach(([x, y]) => inkStroke(g, [[x - 17, y + 6], [x, y - 9], [x + 17, y + 6]], 7, PAL.eye));
  } else {
    [[198, 262], [314, 262]].forEach(([x, y], i) => {
      wash(g, x, y, 14, 17, PAL.eye, { seed: 71 + i, alpha: 0.95, light: 0, edge: 0.3 });
      g.fillStyle = 'rgba(255,253,248,.95)'; g.beginPath(); g.arc(x + 4, y - 6, 4.5, 0, 7); g.fill();
    });
  }
  wash(g, 256, 302, 18, 12, PAL.eye, { seed: 73, alpha: 0.9, light: 0.25, edge: 0.3 });
  inkStroke(g, [[256, 312], [256, 326]], 3.2);
  inkStroke(g, [[236, 324], [246, 334], [256, 326]], 3.2); inkStroke(g, [[256, 326], [266, 334], [276, 324]], 3.2);
  if (cheer) {
    [[100, 390, -0.55, 75], [412, 390, 0.55, 76]].forEach(([x, y, r, s]) => { wash(g, x, y, 36, 46, PAL.tan, { rot: r, seed: s, shade: PAL.tanSh, alpha: 0.92 }); ink(g, x, y, 36, 46, r, s, 3); });
    [[66, 316, 15, 0.3], [448, 318, 17, -0.2], [104, 230, 11, 0.6], [418, 232, 12, 0]].forEach(([x, y, R, r]) => wcStar(g, x, y, R, r));
    wcBox(g, 360, 520, 90, 76, PAL.pink, PAL.gold, 77); // present set down at its feet
  } else { // hugging a little present
    wcBox(g, 206, 404, 100, 86, PAL.pink, PAL.gold, 78);
    [[204, 456, 0.25, 79], [308, 456, -0.25, 80]].forEach(([x, y, r, s]) => { wash(g, x, y, 32, 28, PAL.tan, { rot: r, seed: s, shade: PAL.tanSh, alpha: 0.95 }); ink(g, x, y, 32, 28, r, s, 3); });
  }
  grain(g, 512, 640, 81);
  const tx = new THREE.CanvasTexture(c); tx.anisotropy = 4; return tx;
}
function drawLamb() { // an original fluffy lamb with a rose scarf
  const c = document.createElement('canvas'); c.width = 512; c.height = 640;
  const g = c.getContext('2d');
  wash(g, 256, 606, 150, 20, '#d9a7b4', { seed: 701, alpha: 0.35, light: 0, edge: 0 });
  [[196, 596], [316, 596]].forEach(([x, y], i) => { wash(g, x, y - 30, 24, 46, '#b98a76', { seed: 702 + i, shade: 'rgba(120,80,60,.6)', alpha: 0.95, light: 0.15 }); ink(g, x, y - 30, 22, 44, 0, 702 + i, 3); });
  const r = seeded(710);
  for (let k = 0; k < 15; k++) { // woolly body made of puffs
    const a = (k / 15) * TAU, x = 256 + Math.cos(a) * 118, y = 452 + Math.sin(a) * 92;
    wash(g, x, y, 54 + r() * 12, 50 + r() * 10, PAL.fur, { seed: 711 + k, shade: PAL.furSh, alpha: 0.9, light: 0.4, edge: 0.25 });
  }
  wash(g, 256, 452, 120, 96, PAL.fur, { seed: 730, alpha: 0.95, light: 0.5, edge: 0 });
  for (let k = 0; k < 15; k++) { const a = (k / 15) * TAU; ink(g, 256 + Math.cos(a) * 118, 452 + Math.sin(a) * 92, 58, 52, a, 731 + k, 2.6, -0.17, 0.17); } // scalloped outer edge only
  wash(g, 256, 352, 112, 28, PAL.rose, { seed: 750, shade: PAL.roseSh, alpha: 0.8, light: 0.25 }); ink(g, 256, 352, 112, 28, 0, 750, 3);
  g.save(); g.globalAlpha = 0.8; g.fillStyle = PAL.rose; g.beginPath(); g.moveTo(206, 362); g.quadraticCurveTo(186, 410, 196, 456); g.lineTo(226, 450); g.quadraticCurveTo(220, 404, 232, 366); g.closePath(); g.fill(); g.restore();
  [[150, -0.9, 760], [362, 0.9, 761]].forEach(([x, rot, s]) => { // floppy ears
    wash(g, x, 250, 52, 24, '#f0d6c8', { rot, seed: s, shade: 'rgba(190,140,120,.7)', alpha: 0.9 });
    wash(g, x, 252, 28, 11, PAL.pink, { rot, seed: s + 3, alpha: 0.55, light: 0, edge: 0 }); ink(g, x, 250, 52, 24, rot, s, 3);
  });
  wash(g, 256, 262, 98, 92, '#f6e3d6', { seed: 770, shade: 'rgba(196,150,128,.6)', alpha: 0.95 }); ink(g, 256, 262, 98, 92, 0, 770);
  for (let k = 0; k < 7; k++) { // woolly fringe on the head
    const x = 196 + k * 20, y = 178 + Math.abs(k - 3) * 6;
    wash(g, x, y, 26, 24, PAL.fur, { seed: 780 + k, shade: PAL.furSh, alpha: 0.95, light: 0.4, edge: 0.3 });
  }
  [[218, 270], [294, 270]].forEach(([x, y], i) => inkStroke(g, [[x - 14, y + 4], [x, y - 8], [x + 14, y + 4]], 6, PAL.eye));
  [[194, 304], [318, 304]].forEach(([x, y], i) => wash(g, x, y, 22, 13, PAL.pink, { seed: 790 + i, alpha: 0.55, light: 0, edge: 0 }));
  wash(g, 256, 304, 11, 8, '#c98a8a', { seed: 795, alpha: 0.9, light: 0.2 });
  inkStroke(g, [[240, 318], [256, 330], [272, 318]], 3.2);
  [[120, 420, -0.4, 801], [392, 420, 0.4, 802]].forEach(([x, y, rr, s]) => { wash(g, x, y, 30, 40, '#f0d6c8', { rot: rr, seed: s, alpha: 0.9 }); ink(g, x, y, 30, 40, rr, s, 3); });
  [[78, 330, 16, 0.2], [436, 326, 15, -0.3], [100, 236, 11, 0.5], [418, 232, 12, 0.1]].forEach(([x, y, R, rr]) => wcStar(g, x, y, R, rr));
  grain(g, 512, 640, 803);
  const tx = new THREE.CanvasTexture(c); tx.anisotropy = 4; return tx;
}
function drawCane() {
  const c = document.createElement('canvas'); c.width = 160; c.height = 400; const g = c.getContext('2d');
  const path = () => { g.beginPath(); g.moveTo(110, 388); g.lineTo(111, 110); g.arc(80, 110, 30, 0, Math.PI, true); };
  g.lineCap = 'round'; g.lineWidth = 30; g.strokeStyle = 'rgba(253,246,238,.95)'; path(); g.stroke();
  g.lineWidth = 30; g.setLineDash([20, 22]); g.strokeStyle = 'rgba(226,120,146,.8)'; path(); g.stroke();
  g.lineWidth = 22; g.lineDashOffset = 4; g.strokeStyle = 'rgba(226,120,146,.35)'; path(); g.stroke(); g.setLineDash([]);
  g.save(); g.lineWidth = 3; g.strokeStyle = INK; g.setLineDash([60, 5, 30, 6]);
  g.beginPath(); g.moveTo(126, 386); g.lineTo(126, 110); g.arc(80, 110, 46, 0, Math.PI, true); g.lineTo(34, 132); g.arc(49, 132, 15, Math.PI, 0, true); g.lineTo(64, 110); g.arc(80, 110, 16, Math.PI, 0); g.lineTo(96, 386); g.closePath(); g.stroke(); g.restore();
  // sage bow
  wash(g, 82, 204, 26, 14, PAL.sage, { rot: -0.4, seed: 91, shade: PAL.sageSh, alpha: 0.85, light: 0.2 });
  wash(g, 138, 204, 26, 14, PAL.sage, { rot: 0.4, seed: 92, shade: PAL.sageSh, alpha: 0.85, light: 0.2 });
  g.save(); g.globalAlpha = 0.8; g.fillStyle = PAL.sage; g.beginPath(); g.moveTo(104, 208); g.lineTo(88, 258); g.lineTo(100, 254); g.lineTo(110, 214); g.lineTo(122, 254); g.lineTo(134, 258); g.lineTo(116, 208); g.fill(); g.restore();
  wash(g, 110, 205, 11, 10, PAL.sage, { seed: 93, shade: PAL.sageSh, alpha: 0.95, light: 0 });
  ink(g, 82, 204, 26, 14, -0.4, 91, 2.4); ink(g, 138, 204, 26, 14, 0.4, 92, 2.4);
  grain(g, 160, 400, 94);
  return new THREE.CanvasTexture(c);
}
function drawPresent() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
  wash(g, 128, 240, 104, 12, '#d9a7b4', { seed: 95, alpha: 0.35, light: 0, edge: 0 });
  wcBox(g, 44, 90, 168, 146, PAL.rose, PAL.gold, 96);
  grain(g, 256, 256, 97);
  return new THREE.CanvasTexture(c);
}
/* ---------- painted pink trunk and base wash, sheer pink bows on the front ---------- */
const baseTex = (() => {
  const c = document.createElement('canvas'); c.width = 768; c.height = 384; const g = c.getContext('2d');
  const r = seeded(401);
  for (let i = 0; i < 14; i++) { // a loose pink pool of paint under the tree
    const x = 384 + (r() - 0.5) * 460, y = 250 + (r() - 0.5) * 70;
    wash(g, x, y, 90 + r() * 130, 26 + r() * 34, i % 3 ? '#f0b3c4' : '#f6cdd8', { rot: (r() - 0.5) * 0.3, seed: 410 + i, alpha: 0.28, light: 0, edge: 0.55 });
  }
  g.save(); g.globalAlpha = 0.75; // trunk
  const tg = g.createLinearGradient(350, 0, 418, 0); tg.addColorStop(0, '#e9a3b6'); tg.addColorStop(0.6, '#f2bccb'); tg.addColorStop(1, '#d98aa1');
  g.fillStyle = tg; g.beginPath(); g.moveTo(360, 176); g.lineTo(408, 176); g.quadraticCurveTo(412, 220, 424, 252); g.lineTo(344, 252); g.quadraticCurveTo(356, 220, 360, 176); g.closePath(); g.fill(); g.restore();
  inkStroke(g, [[360, 180], [356, 222], [344, 252]], 2.4); inkStroke(g, [[408, 180], [412, 222], [424, 252]], 2.4);
  wash(g, 384, 252, 70, 16, '#e391a8', { seed: 430, alpha: 0.45, light: 0, edge: 0.6 });
  // a few gold flecks settled in the paint
  for (let i = 0; i < 40; i++) { g.fillStyle = i % 4 ? 'rgba(214,166,70,.7)' : 'rgba(255,250,240,.9)'; g.beginPath(); g.arc(384 + (r() - 0.5) * 520, 250 + (r() - 0.5) * 90, 1.2 + r() * 2.2, 0, 7); g.fill(); }
  // fade the edges so it melts into the paper
  g.globalCompositeOperation = 'destination-in';
  const m = g.createRadialGradient(384, 230, 60, 384, 230, 380); m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(0.75, 'rgba(0,0,0,.85)'); m.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = m; g.fillRect(0, 0, 768, 384);
  return new THREE.CanvasTexture(c);
})();
const baseWash = new THREE.Sprite(new THREE.SpriteMaterial({ map: baseTex, transparent: true, depthTest: false, depthWrite: false }));
baseWash.center.set(0.5, 0.35); baseWash.renderOrder = -1; scene.add(baseWash);
const sheerBowTex = (() => {
  const c = document.createElement('canvas'); c.width = 320; c.height = 260; const g = c.getContext('2d');
  [[-1, 441], [1, 442]].forEach(([d, sd]) => { // two sheer loops, painted twice so the overlap reads like organza
    wash(g, 160 + d * 70, 92, 66, 40, '#f0a3b8', { rot: d * 0.42, seed: sd, shade: 'rgba(200,96,128,.8)', alpha: 0.5, light: 0.55, edge: 0.9 });
    wash(g, 160 + d * 62, 96, 34, 18, '#e98aa4', { rot: d * 0.42, seed: sd + 3, alpha: 0.35, light: 0, edge: 0.6 });
  });
  g.save(); g.globalAlpha = 0.5; g.fillStyle = '#f0a3b8';
  g.beginPath(); g.moveTo(146, 108); g.quadraticCurveTo(110, 170, 92, 238); g.lineTo(122, 230); g.quadraticCurveTo(140, 170, 160, 116); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(174, 108); g.quadraticCurveTo(212, 170, 236, 238); g.lineTo(206, 230); g.quadraticCurveTo(184, 170, 160, 116); g.closePath(); g.fill(); g.restore();
  wash(g, 160, 100, 22, 20, '#e58fab', { seed: 445, shade: 'rgba(190,90,120,.8)', alpha: 0.8, light: 0.3, edge: 0.8 });
  grain(g, 320, 260, 446);
  return new THREE.CanvasTexture(c);
})();
const frontBows = [[-0.45, BASE + H - 2.0, 1.0], [0.9, BASE + 3.6, 1.35]].map(([x, y, sc]) => {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: sheerBowTex, transparent: true, depthTest: false, depthWrite: false }));
  sp.renderOrder = 3; sp.userData = { x, y, sc, z: coneR(y) * 0.95 + 0.15 }; scene.add(sp); return sp;
});
// dreamy version: a snowy, glittery mound, a soft pink-brown trunk and a warm glow inside the tree
let trunk = null, treeGlow = null;
if (DREAMY) {
  frontBows.forEach((b) => scene.remove(b)); frontBows.length = 0;
  const cnGround = () => { // a soft ink shadow on the silk, with fallen needles and plum petals
    const c = document.createElement('canvas'); c.width = 768; c.height = 384; const g = c.getContext('2d'), R = seeded(57);
    g.save(); g.translate(384, 220); g.scale(1, 0.32);
    const m = g.createRadialGradient(0, 0, 10, 0, 0, 360);
    m.addColorStop(0, 'rgba(36,22,12,.55)'); m.addColorStop(0.5, 'rgba(36,22,12,.28)'); m.addColorStop(1, 'rgba(36,22,12,0)');
    g.fillStyle = m; g.fillRect(-384, -800, 768, 1600); g.restore();
    g.lineCap = 'round';
    for (let i = 0; i < 70; i++) {
      const a = R() * 6.28, rr = Math.sqrt(R()), x = 384 + Math.cos(a) * rr * 320, y = 220 + Math.sin(a) * rr * 100, b = R() * 6.28, l = 6 + R() * 10;
      g.strokeStyle = `rgba(${R() < 0.5 ? '70,58,40' : '120,92,52'},${0.4 + R() * 0.4})`; g.lineWidth = 1;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(b) * l, y + Math.sin(b) * l * 0.4); g.stroke();
    }
    for (let i = 0; i < 14; i++) {
      const a = R() * 6.28, rr = Math.sqrt(R()), x = 384 + Math.cos(a) * rr * 330, y = 222 + Math.sin(a) * rr * 105;
      g.fillStyle = `rgba(248,${200 + R() * 30},${205 + R() * 30},${0.6 + R() * 0.3})`; g.beginPath(); g.ellipse(x, y, 3.5, 2.2, R() * 3, 0, 7); g.fill();
    }
    return new THREE.CanvasTexture(c);
  };
  const cnTrunk = () => { // dark pine bark in plates
    const c = document.createElement('canvas'); c.width = 256; c.height = 320; const g = c.getContext('2d'), R = seeded(61);
    g.beginPath(); g.moveTo(104, 0); g.lineTo(152, 0); g.bezierCurveTo(150, 160, 160, 240, 214, 296); g.lineTo(42, 296); g.bezierCurveTo(96, 240, 106, 160, 104, 0); g.closePath();
    const lg = g.createLinearGradient(50, 0, 210, 0); lg.addColorStop(0, '#2e2017'); lg.addColorStop(0.45, '#6f4c33'); lg.addColorStop(0.7, '#57392a'); lg.addColorStop(1, '#271a12');
    g.fillStyle = lg; g.fill();
    g.save(); g.clip();
    for (let y = 6; y < 300; y += 14 + R() * 10) for (let x = 70 + R() * 14; x < 200; x += 16 + R() * 12) { // bark plates
      g.strokeStyle = `rgba(28,18,12,${0.5 + R() * 0.3})`; g.lineWidth = 1 + R() * 1.4;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + 8 + R() * 6, y + 2 + R() * 4); g.lineTo(x + 6 + R() * 4, y + 12 + R() * 6); g.stroke();
      if (R() < 0.4) { g.fillStyle = 'rgba(190,140,96,.18)'; g.fillRect(x + 2, y + 3, 6, 5); }
    }
    g.restore();
    g.beginPath(); g.moveTo(104, 0); g.bezierCurveTo(106, 160, 96, 240, 42, 296); g.moveTo(152, 0); g.bezierCurveTo(150, 160, 160, 240, 214, 296);
    g.strokeStyle = 'rgba(30,18,10,.8)'; g.lineWidth = 1.6; g.stroke(); // fine ink outline
    const fade = g.createLinearGradient(0, 0, 0, 60); fade.addColorStop(0, 'rgba(0,0,0,1)'); fade.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = fade; g.fillRect(0, 0, 256, 60); g.globalCompositeOperation = 'source-over';
    return new THREE.CanvasTexture(c);
  };
  baseWash.material.map = CHINESE ? cnGround() : (() => {
    const c = document.createElement('canvas'); c.width = 768; c.height = 384; const g = c.getContext('2d'), R = seeded(57);
    g.save(); g.translate(384, 220); g.scale(1, 0.4);
    const m = g.createRadialGradient(0, 0, 10, 0, 0, 380);
    m.addColorStop(0, 'rgba(255,250,250,1)'); m.addColorStop(0.45, 'rgba(252,238,240,.92)'); m.addColorStop(0.75, 'rgba(248,222,226,.5)'); m.addColorStop(1, 'rgba(248,222,226,0)');
    g.fillStyle = m; g.fillRect(-384, -550, 768, 1100); g.restore();
    const sh = g.createRadialGradient(384, 200, 10, 384, 200, 140); sh.addColorStop(0, 'rgba(226,150,160,.35)'); sh.addColorStop(1, 'rgba(226,150,160,0)');
    g.fillStyle = sh; g.beginPath(); g.ellipse(384, 200, 170, 50, 0, 0, 7); g.fill();
    for (let i = 0; i < 900; i++) {
      const a = R() * 6.28, rr = Math.sqrt(R()), x = 384 + Math.cos(a) * rr * 360, y = 220 + Math.sin(a) * rr * 140, t = R();
      g.fillStyle = t < 0.5 ? `rgba(255,255,255,${0.5 + R() * 0.5})` : t < 0.8 ? `rgba(255,200,110,${0.4 + R() * 0.5})` : `rgba(240,140,180,${0.4 + R() * 0.4})`;
      g.beginPath(); g.arc(x, y, 0.6 + Math.pow(R(), 3) * 2.4, 0, 7); g.fill();
    }
    return new THREE.CanvasTexture(c);
  })();
  baseWash.renderOrder = -2;
  trunk = new THREE.Sprite(new THREE.SpriteMaterial({ map: CHINESE ? cnTrunk() : (() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 320; const g = c.getContext('2d'), R = seeded(61);
    g.beginPath(); g.moveTo(96, 0); g.lineTo(160, 0); g.bezierCurveTo(158, 150, 170, 230, 232, 292); g.lineTo(24, 292); g.bezierCurveTo(86, 230, 98, 150, 96, 0); g.closePath();
    const lg = g.createLinearGradient(40, 0, 220, 0); lg.addColorStop(0, '#8f4e44'); lg.addColorStop(0.45, '#c07a62'); lg.addColorStop(0.7, '#b46a56'); lg.addColorStop(1, '#7f433b');
    g.fillStyle = lg; g.fill();
    g.save(); g.clip();
    for (let i = 0; i < 40; i++) { // bark streaks
      const x = 70 + R() * 120; g.strokeStyle = R() > 0.5 ? 'rgba(240,170,150,.35)' : 'rgba(100,50,45,.35)'; g.lineWidth = 1 + R() * 2;
      g.beginPath(); g.moveTo(x, R() * 80); g.quadraticCurveTo(x + (x - 128) * 0.2, 180, x + (x - 128) * 0.9, 300); g.stroke();
    }
    for (let i = 0; i < 260; i++) { g.fillStyle = R() > 0.4 ? `rgba(255,220,140,${0.4 + R() * 0.6})` : `rgba(255,255,255,${0.4 + R() * 0.6})`; g.beginPath(); g.arc(30 + R() * 200, R() * 300, 0.6 + R() * 1.6, 0, 7); g.fill(); }
    g.restore();
    const fade = g.createLinearGradient(0, 0, 0, 60); fade.addColorStop(0, 'rgba(0,0,0,1)'); fade.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = fade; g.fillRect(0, 0, 256, 60); g.globalCompositeOperation = 'source-over';
    const sn = g.createRadialGradient(128, 300, 10, 128, 300, 130); sn.addColorStop(0, 'rgba(255,252,252,1)'); sn.addColorStop(0.6, 'rgba(253,240,242,.95)'); sn.addColorStop(1, 'rgba(253,240,242,0)');
    g.fillStyle = sn; g.beginPath(); g.ellipse(128, 300, 128, 34, 0, 0, 7); g.fill();
    return new THREE.CanvasTexture(c);
  })(), transparent: true, depthTest: false, depthWrite: false }));
  trunk.center.set(0.5, 0.02); trunk.renderOrder = -1; scene.add(trunk);
  treeGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffc27a, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending }));
  treeGlow.renderOrder = -1.5; scene.add(treeGlow);
}
let ribbons = null;
if (DREAMY && !CHINESE) {
  const RS = 260, rUni = { uTime: uni.uTime, uShow: { value: 0 } };
  ribbons = new THREE.Group();
  [0, 1].forEach((id) => {
    const pos = new Float32Array(RS * 2 * 3), uv = new Float32Array(RS * 2 * 2), idx = [];
    for (let j = 0; j < RS; j++) {
      const u = j / (RS - 1), hh = 0.02 + u * 0.92, a = u * TAU0 * (id ? 1.8 : 1.4) + id * 2.4;
      const R = envR(hh) * 0.9 + (id ? 1.0 : 1.7) + 0.35 * Math.sin(u * 7 + id * 2);
      const y = D_BOT + hh * D_H - 0.6 + Math.sin(u * 10 + id) * 0.35, w = 0.16 + 0.1 * Math.sin(u * 13 + id);
      pos.set([Math.cos(a) * R, y - w, Math.sin(a) * R, Math.cos(a) * R, y + w, Math.sin(a) * R], j * 6);
      uv.set([u, 0, u, 1], j * 4);
      if (j < RS - 1) { const b = j * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
    }
    const g2 = new THREE.BufferGeometry();
    g2.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g2.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g2.setIndex(idx);
    const m = new THREE.Mesh(g2, new THREE.ShaderMaterial({
      uniforms: { ...rUni, uId: { value: id } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: `uniform float uTime, uId; varying vec2 vUv; varying float vZ;
        void main(){ vUv = uv; vec3 p = position; p.y += 0.22 * sin(uTime * 0.9 + uv.x * 14.0 + uId * 2.0);
          vec4 wp = modelMatrix * vec4(p, 1.0); vZ = wp.z; gl_Position = projectionMatrix * viewMatrix * wp; }`,
      fragmentShader: `uniform float uTime, uShow, uId; varying vec2 vUv; varying float vZ;
        vec3 hue(float h){ return clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); }
        void main(){
          float edge = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.75, vUv.y);
          float rim = smoothstep(0.75, 0.95, vUv.y) + smoothstep(0.25, 0.05, vUv.y);
          vec3 c = mix(vec3(1.0), hue(vUv.x * 2.2 + vUv.y * 0.25 - uTime * 0.05 + uId * 0.4), 0.45);
          float ends = smoothstep(0.0, 0.06, vUv.x) * smoothstep(1.0, 0.94, vUv.x);
          float front = mix(0.45, 1.0, smoothstep(-2.0, 2.0, vZ));
          gl_FragColor = vec4(c + rim * 0.25, (0.22 * edge + 0.35 * rim * edge + 0.12) * ends * front * uShow);
        }`,
    }));
    m.renderOrder = 2; ribbons.add(m);
  });
  ribbons.userData.uni = rUni; group.add(ribbons);
}
function updateBase(intro01, mix) {
  const show = ease(Math.min(1, Math.max(0, intro01 * 1.6 - 0.5))) * (1 - ease(Math.min(1, mix * 1.6)));
  if (ribbons) { ribbons.userData.uni.uShow.value = show; ribbons.visible = show > 0.01; ribbons.rotation.y = performance.now() / 1000 * 0.12; }
  if (trunk) {
    const ts = ease(Math.min(1, intro01 * 2));
    trunk.visible = ts * (1 - ease(Math.min(1, mix * 1.6))) > 0.01; trunk.material.opacity = 1 - ease(Math.min(1, mix * 1.6));
    trunk.position.set(0, BASE - 0.7 - 0.3, 0.3); trunk.scale.set(2.5, 3.3 * ts, 1);
    treeGlow.visible = show > 0.01; treeGlow.material.opacity = (CHINESE ? 0.3 : 0.22) * show * (0.9 + 0.1 * Math.sin(performance.now() / 700));
    treeGlow.position.set(0, BASE + 4.8 - 0.7, -1); treeGlow.scale.set(11, 12, 1);
  }
  baseWash.visible = show > 0.01; baseWash.material.opacity = show;
  baseWash.position.set(0, BASE - 0.7 + 0.25, -0.5); baseWash.scale.set(11.5, 5.75, 1);
  frontBows.forEach((b, i) => {
    const u = b.userData; b.visible = show > 0.01; b.material.opacity = show;
    const sway = Math.sin(performance.now() / 900 + i * 2) * 0.04;
    b.position.set(u.x, u.y - 0.7, u.z); b.scale.set(1.5 * u.sc, 1.22 * u.sc, 1); b.material.rotation = sway + (i ? 0.12 : -0.1);
  });
}

const friendMat = (map) => new THREE.SpriteMaterial({ map, transparent: true, depthTest: false, depthWrite: false });
const bunnyTex = { idle: drawBunny(false), cheer: drawBunny(true) };
const bunny = new THREE.Sprite(friendMat(bunnyTex.idle));
bunny.center.set(0.5, 0.04); bunny.renderOrder = 5; scene.add(bunny);
const cane = new THREE.Sprite(friendMat(drawCane())); cane.center.set(0.5, 0.02); cane.renderOrder = 4; scene.add(cane);
const present = new THREE.Sprite(friendMat(drawPresent())); present.center.set(0.5, 0.06); present.renderOrder = 4; scene.add(present);
const bearTex = { idle: drawBear(false), cheer: drawBear(true) };
const bear = new THREE.Sprite(friendMat(bearTex.idle));
bear.center.set(0.5, 0.04); bear.renderOrder = 5; scene.add(bear);
const friend = { hop: 0, cheer: 0, next: 0 };
function bunnyCheer() { friend.hop = 1; friend.cheer = 1.6; }
function updateFriends(dt, time, intro01, mix) {
  const show = ease(Math.min(1, Math.max(0, intro01 * 1.7 - 0.7)));
  [bunny, bear, cane, present].forEach((s) => { s.visible = show > 0.01; });
  if (!bunny.visible) return;
  // keep the friends just inside the left/right edges on narrow screens
  const halfW = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * (camera.position.z - 2.2) * camera.aspect;
  const big = camera.aspect > 1 ? 1.35 : 1; // a bit larger on wide screens
  const lx = -Math.min(5.3, halfW - 1.5), rx = Math.min(5.0, halfW - 0.7);
  if (mix > 0.5 && time > friend.next) { friend.next = time + 2.2; bunnyCheer(); } // happy hops in galaxy mode
  friend.hop = Math.max(0, friend.hop - dt * 1.7);
  friend.cheer = Math.max(0, friend.cheer - dt);
  const hopY = Math.sin(friend.hop * Math.PI) * 1.1;
  const squash = 1 + Math.sin(time * 3) * 0.025;
  if (CHINESE) { // presents on the left, deer and sleigh on the right; they only give a little hop
    cane.visible = present.visible = false;
    bunny.material.map = cnPileTex; bear.material.map = cnDeerTex;
    const narrow = camera.aspect < 1, pw = (narrow ? (CN2 ? 4.1 : 3.5) : (CN2 ? 3.6 : 3.1)) * big * show, dw = (narrow ? (CN2 ? 6.6 : 5.8) : (CN2 ? 5.4 : 4.6)) * big * show;
    bunny.position.set(narrow ? -halfW + pw * 0.46 : lx + 0.3 * big, BASE + 0.1 + hopY * 0.12, 2.2); bunny.scale.set(pw, pw * 420 / 520, 1); bunny.material.rotation = 0;
    bear.position.set(narrow ? halfW - dw * 0.42 : rx - 1.45 * big, BASE + 0.05 + hopY * 0.1, 2.2); bear.scale.set(dw, dw * 520 / 720, 1); bear.material.rotation = 0;
    return;
  }
  bunny.material.map = friend.cheer > 0 ? bunnyTex.cheer : bunnyTex.idle;
  bunny.position.set(lx, BASE + 0.15 + hopY, 2.2);
  bunny.scale.set(2.9 * big * show / squash, 3.625 * big * show * squash, 1);
  bunny.material.rotation = Math.sin(time * 1.6) * 0.05;
  // the bear hops a beat after the bunny
  const hop2 = Math.min(1, Math.max(0, friend.hop * 1.25 - 0.25)), hopY2 = Math.sin(hop2 * Math.PI) * 0.95;
  bear.material.map = friend.cheer > 0.25 ? bearTex.cheer : bearTex.idle;
  bear.position.set(rx - 0.75 * big, BASE + 0.15 + hopY2, 2.2);
  bear.scale.set(2.8 * big * show * squash, 3.5 * big * show / squash, 1);
  bear.material.rotation = Math.sin(time * 1.4 + 1.3) * 0.05;
  cane.position.set(rx + 0.35 * big, BASE + 0.05, 1.6); cane.scale.set(0.8 * big * show, 2.0 * big * show, 1);
  cane.material.rotation = -0.12 + Math.sin(time * 1.2) * 0.03;
  present.position.set(rx - 2.35 * big, BASE + 0.05, 2.0); present.scale.set(1.0 * big * show, 1.0 * big * show, 1);
}

/* Chinese version: a pile of red and pink-white presents on the left, gongbi sika deer and a carved sleigh on the right */
const CN_INK = 'rgba(58,32,20,.85)';
function cnOutline(g, w = 1.6) { g.strokeStyle = CN_INK; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); }
function cnBox(g, x, y, w, h, body, dark, rib, ribDark, pattern, seed) { // a brocade box tied with cord, a little knot and tassels
  const R = seeded(seed), lidH = h * 0.22, cord = rib, cordD = ribDark;
  g.save();
  const bg = g.createLinearGradient(x, 0, x + w, 0); bg.addColorStop(0, body); bg.addColorStop(1, dark);
  g.beginPath(); g.rect(x, y + lidH * 0.8, w, h - lidH * 0.8); g.fillStyle = bg; g.fill();
  g.save(); g.clip();
  if (pattern === 'gold') { // gold cloud scrolls woven into red brocade
    g.strokeStyle = 'rgba(236,196,104,.7)'; g.lineWidth = 1.3;
    for (let yy = y + lidH + 14; yy < y + h; yy += 24) for (let xx = x + 8 + ((yy / 24) % 2) * 13; xx < x + w; xx += 26) { g.beginPath(); g.arc(xx, yy, 5, Math.PI, Math.PI * 2.4); g.arc(xx + 9, yy, 4, Math.PI, Math.PI * 2.4); g.stroke(); }
  } else if (pattern === 'blossom') { // plum flowers on pale silk
    for (let i = 0; i < w * h / 450; i++) { const px = x + R() * w, py = y + lidH + R() * (h - lidH); g.fillStyle = 'rgba(206,104,118,.5)'; for (let k = 0; k < 5; k++) { const an = k * 1.2566; g.beginPath(); g.arc(px + Math.cos(an) * 3, py + Math.sin(an) * 3, 2.1, 0, 7); g.fill(); } g.fillStyle = 'rgba(214,170,70,.8)'; g.beginPath(); g.arc(px, py, 1, 0, 7); g.fill(); }
  }
  g.fillStyle = 'rgba(40,16,10,.14)'; g.fillRect(x + w * 0.66, y, w * 0.34, h);
  g.restore();
  g.beginPath(); g.rect(x, y + lidH * 0.8, w, h - lidH * 0.8); cnOutline(g);
  const lg = g.createLinearGradient(x, 0, x + w, 0); lg.addColorStop(0, body); lg.addColorStop(1, dark);
  g.beginPath(); g.rect(x - w * 0.03, y, w * 1.06, lidH); g.fillStyle = lg; g.fill(); cnOutline(g);
  // a gold key-fret (hui wen) band round the lid
  const bandY = y + lidH * 0.32, bh = lidH * 0.36;
  g.fillStyle = 'rgba(214,166,72,.9)'; g.fillRect(x - w * 0.03, bandY, w * 1.06, bh);
  g.strokeStyle = 'rgba(110,52,20,.85)'; g.lineWidth = 1.1; const u = bh * 0.8;
  for (let xx = x; xx < x + w; xx += u * 1.3) { const t = bandY + bh * 0.1; g.beginPath(); g.moveTo(xx, t + u); g.lineTo(xx, t); g.lineTo(xx + u, t); g.lineTo(xx + u, t + u * 0.75); g.lineTo(xx + u * 0.3, t + u * 0.75); g.lineTo(xx + u * 0.3, t + u * 0.35); g.lineTo(xx + u * 0.65, t + u * 0.35); g.stroke(); }
  // cords crossing the box
  const cs = (x0, y0, x1, y1) => { g.strokeStyle = cordD; g.lineWidth = 4.2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = cord; g.lineWidth = 2.2; g.setLineDash([3, 2]); g.stroke(); g.setLineDash([]); };
  cs(x + w / 2, y, x + w / 2, y + h); cs(x - w * 0.03, y + lidH * 0.6, x + w * 1.03, y + lidH * 0.6);
  // a small Chinese knot where the cords cross, tassels hanging down the front
  const kx = x + w / 2, ky = y + lidH * 0.6, ks = Math.min(14, w * 0.09);
  g.save(); g.translate(kx, ky); g.rotate(Math.PI / 4); g.fillStyle = cord; g.fillRect(-ks, -ks, ks * 2, ks * 2); g.strokeStyle = cordD; g.lineWidth = 1.2; g.strokeRect(-ks, -ks, ks * 2, ks * 2);
  g.beginPath(); g.moveTo(0, -ks); g.lineTo(0, ks); g.moveTo(-ks, 0); g.lineTo(ks, 0); g.stroke(); g.restore();
  [-1, 1].forEach((d) => {
    const tx = kx + d * ks * 0.9, ty = ky + ks * 1.2, L = Math.min(h * 0.45, 60);
    g.fillStyle = 'rgba(224,176,76,1)'; g.beginPath(); g.arc(tx, ty, 2.8, 0, 7); g.fill();
    for (let j = 0; j < 9; j++) { const q = j / 8 - 0.5; g.strokeStyle = j % 3 ? cord : cordD; g.lineWidth = 1.2; g.beginPath(); g.moveTo(tx + q * 3, ty + 2); g.quadraticCurveTo(tx + q * 6 + d * 2, ty + L * 0.5, tx + q * 9 + d * 4, ty + L); g.stroke(); }
  });
  g.restore();
}
function drawGiftPile() {
  const c = document.createElement('canvas'); c.width = 520; c.height = 420; const g = c.getContext('2d');
  const sh = g.createRadialGradient(260, 404, 10, 260, 404, 250); sh.addColorStop(0, 'rgba(30,16,8,.45)'); sh.addColorStop(1, 'rgba(30,16,8,0)');
  g.save(); g.translate(0, 404); g.scale(1, 0.12); g.translate(0, -404); g.fillStyle = sh; g.fillRect(0, 0, 520, 820); g.restore();
  cnBox(g, 176, 132, 196, 268, '#c8262d', '#7e1218', '#f0cc6a', '#9a6a1f', 'gold', 1);
  cnBox(g, 74, 214, 104, 86, '#f6e4e0', '#d8b8b2', '#c8202a', '#7a0f15', 'blossom', 2);
  cnBox(g, 30, 290, 210, 112, '#f3dcd7', '#cfaea8', '#c8202a', '#7a0f15', 'blossom', 3);
  cnBox(g, 300, 296, 176, 106, '#2f5d55', '#173430', '#f0cc6a', '#9a6a1f', 'gold', 4);
  return new THREE.CanvasTexture(c);
}
function cnGift(g, x, y, w, h, body, dark, rib, ribDark, pattern, seed) { // a box seen a little from above, tied with satin ribbon and a bow
  const R = seeded(seed), top = h * 0.2, sk = w * 0.12;
  g.save(); g.lineJoin = 'round';
  // top face
  g.beginPath(); g.moveTo(x, y + top); g.lineTo(x + sk, y); g.lineTo(x + w + sk, y); g.lineTo(x + w, y + top); g.closePath();
  g.fillStyle = body; g.fill(); g.fillStyle = 'rgba(255,255,255,.22)'; g.fill(); cnOutline(g, 1.2);
  // front and side
  g.beginPath(); g.rect(x, y + top, w, h - top); const fg = g.createLinearGradient(x, 0, x + w, 0); fg.addColorStop(0, body); fg.addColorStop(1, dark); g.fillStyle = fg; g.fill();
  g.save(); g.clip();
  if (pattern === 'gold') { g.strokeStyle = 'rgba(236,196,104,.55)'; g.lineWidth = 1.1; for (let i = 0; i < w * h / 260; i++) { const px = x + R() * w, py = y + top + R() * (h - top); g.beginPath(); g.arc(px, py, 3 + R() * 3, R() * 6, R() * 6 + 3.6); g.stroke(); } }
  else if (pattern === 'lace') { g.strokeStyle = 'rgba(190,150,150,.35)'; g.lineWidth = 0.8; for (let i = 0; i < w * h / 300; i++) { const px = x + R() * w, py = y + top + R() * (h - top), r = 3 + R() * 4; g.beginPath(); for (let k = 0; k < 5; k++) { const an = k * 1.2566; g.moveTo(px, py); g.lineTo(px + Math.cos(an) * r, py + Math.sin(an) * r); } g.stroke(); } }
  g.fillStyle = 'rgba(60,30,20,.1)'; g.fillRect(x + w * 0.7, y, w * 0.3, h);
  g.restore();
  g.beginPath(); g.rect(x, y + top, w, h - top); cnOutline(g, 1.2);
  g.beginPath(); g.moveTo(x + w, y + top); g.lineTo(x + w + sk, y); g.lineTo(x + w + sk, y + h - top * 0.9); g.lineTo(x + w, y + h); g.closePath(); g.fillStyle = dark; g.fill(); cnOutline(g, 1.2);
  // ribbon
  const band = (pts, wd) => { g.beginPath(); pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py))); g.strokeStyle = ribDark; g.lineWidth = wd + 2; g.stroke(); g.strokeStyle = rib; g.lineWidth = wd; g.stroke(); };
  const rw = Math.max(5, w * 0.08);
  band([[x + w * 0.5, y + h], [x + w * 0.5, y + top], [x + w * 0.5 + sk, y]], rw);
  band([[x, y + top + (h - top) * 0.45], [x + w, y + top + (h - top) * 0.45], [x + w + sk, y + (h - top) * 0.45 * 0.9]], rw);
  band([[x + sk * 0.5, y + top * 0.5], [x + w + sk * 0.5, y + top * 0.5]], rw * 0.8);
  // bow: two loops and two tails
  const bx = x + w * 0.5 + sk * 0.5, by = y + top * 0.45, L = Math.min(40, w * 0.28);
  [-1, 1].forEach((d) => {
    g.beginPath(); g.moveTo(bx, by); g.bezierCurveTo(bx + d * L * 0.6, by - L * 0.9, bx + d * L * 1.3, by - L * 0.4, bx + d * L * 0.9, by + L * 0.12); g.closePath();
    const lg = g.createLinearGradient(bx, by - L, bx + d * L, by); lg.addColorStop(0, rib); lg.addColorStop(1, ribDark); g.fillStyle = lg; g.fill(); cnOutline(g, 1);
    g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + d * L * 0.4, by + L * 0.6, bx + d * L * 0.6, by + L * 1.05); g.lineTo(bx + d * L * 0.36, by + L * 0.95); g.closePath(); g.fillStyle = rib; g.fill(); cnOutline(g, 0.9);
  });
  g.beginPath(); g.ellipse(bx, by, L * 0.2, L * 0.16, 0, 0, 7); g.fillStyle = ribDark; g.fill(); cnOutline(g, 1);
  g.restore();
}
function drawGiftPile2() {
  const c = document.createElement('canvas'); c.width = 520; c.height = 420; const g = c.getContext('2d');
  const sh = g.createRadialGradient(260, 404, 10, 260, 404, 250); sh.addColorStop(0, 'rgba(30,16,8,.4)'); sh.addColorStop(1, 'rgba(30,16,8,0)');
  g.save(); g.translate(0, 404); g.scale(1, 0.12); g.translate(0, -404); g.fillStyle = sh; g.fillRect(0, 0, 520, 820); g.restore();
  const PINK = ['#f4d9d6', '#d9b4b0'], WHITE = ['#f7f0ea', '#d8ccc2'], RED = ['#c8262d', '#80161b'], CREAM = ['#f6ead2', '#c9b48a'];
  cnGift(g, 18, 150, 140, 120, ...RED, '#f4e6c8', '#bfa676', 'gold', 1);
  cnGift(g, 200, 120, 150, 150, ...PINK, ...CREAM, 'lace', 2);
  cnGift(g, 150, 190, 110, 96, ...WHITE, '#d9b6b2', '#a98480', 'lace', 3);
  cnGift(g, 352, 180, 120, 110, ...WHITE, ...CREAM, 'lace', 4);
  cnGift(g, 4, 268, 128, 132, ...WHITE, ...CREAM, 'lace', 5);
  cnGift(g, 128, 260, 130, 140, ...RED, '#f4e6c8', '#bfa676', 'gold', 6);
  cnGift(g, 262, 272, 136, 128, ...PINK, ...CREAM, 'lace', 7);
  cnGift(g, 396, 290, 106, 110, ...RED, '#f4e6c8', '#bfa676', 'gold', 8);
  return new THREE.CanvasTexture(c);
}
function cnDeer(g, ox, oy, s, pose, antlers, seed) {
  const R = seeded(seed);
  g.save(); g.translate(ox, oy); g.scale(s, s); g.lineCap = 'round';
  const fur = g.createLinearGradient(0, -200, 0, -90); fur.addColorStop(0, CN2 ? '#c29a74' : '#9c6334'); fur.addColorStop(1, CN2 ? '#e6cfb2' : '#cf9a62');
  const leg = (pts, w) => { g.strokeStyle = CN_INK; g.lineWidth = w + 2.4; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.strokeStyle = CN2 ? '#d4b594' : '#b07c4a'; g.lineWidth = w; g.stroke(); const [hx, hy] = pts[pts.length - 1]; g.fillStyle = '#2d1d14'; g.beginPath(); g.ellipse(hx - 1, hy - 2, w * 0.6, 4, 0, 0, 7); g.fill(); };
  const lie = pose === 'lie', by = lie ? 95 : 0; // the lying deer sits lower
  if (!lie) { leg([[52, -112], [60, -62], [50, -4]], 9); leg([[-58, -110], [-62, -58], [-58, -4]], 8); }
  // body
  g.beginPath(); g.moveTo(-85, -175 + by); g.bezierCurveTo(-20, -196 + by, 60, -190 + by, 92, -170 + by); g.bezierCurveTo(116, -152 + by, 110, -114 + by, 86, -104 + by);
  g.bezierCurveTo(40, -96 + by, -30, -98 + by, -72, -108 + by); g.bezierCurveTo(-98, -118 + by, -100, -152 + by, -85, -175 + by); g.closePath();
  g.fillStyle = fur; g.fill();
  g.save(); g.clip();
  const bel = g.createLinearGradient(0, -130 + by, 0, -100 + by); bel.addColorStop(0, 'rgba(246,236,218,0)'); bel.addColorStop(1, 'rgba(246,236,218,.95)'); g.fillStyle = bel; g.fillRect(-110, -140 + by, 230, 45);
  g.strokeStyle = 'rgba(90,52,26,.35)'; g.lineWidth = 0.7;
  for (let i = 0; i < 160; i++) { const x = -90 + R() * 190, y = -188 + by + R() * 80; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 5, y + 2 + R() * 2); g.stroke(); } // fine hair strokes
  g.fillStyle = '#fbf2e2';
  if (CN2) for (let i = 0; i < 60; i++) { const t = (i % 30) / 30, row = Math.floor(i / 30); const x = -66 + t * 160 + (R() - 0.5) * 6, y = -180 + by + row * 16 + Math.sin(t * 3) * 4 + (R() - 0.5) * 8; g.beginPath(); g.ellipse(x, y, 2.6, 2, 0, 0, 7); g.fill(); } // fine white sika spots
  else for (let i = 0; i < 26; i++) { const t = i / 26, row = i % 2; const x = -60 + t * 150, y = -176 + by + row * 18 + Math.sin(t * 3) * 4 + (R() - 0.5) * 6; g.beginPath(); g.ellipse(x, y, 4.2, 3.2, 0, 0, 7); g.fill(); } // white sika spots
  g.restore();
  cnOutline(g);
  if (lie) { // folded legs tucked in front
    g.beginPath(); g.moveTo(-70, -12); g.quadraticCurveTo(-20, -4, 10, -12); g.quadraticCurveTo(-20, -18, -70, -22); g.closePath(); g.fillStyle = CN2 ? '#d9bd9c' : '#b98551'; g.fill(); cnOutline(g, 1.3);
    g.fillStyle = '#2d1d14'; g.beginPath(); g.ellipse(-72, -16, 6, 5, 0, 0, 7); g.fill();
  } else { leg([[78, -114], [96, -60], [84, -4]], 9); leg([[-40, -108], [-40, -56], [-36, -4]], 8); }
  g.beginPath(); g.ellipse(102, -162 + by, 9, 14, 0.5, 0, 7); g.fillStyle = '#fbf3e6'; g.fill(); cnOutline(g, 1.2); // tail
  // neck and head
  const hy = lie ? by - 18 : 0;
  g.beginPath(); g.moveTo(-66, -182 + by); g.bezierCurveTo(-80, -220 + hy, -96, -250 + hy, -112, -262 + hy); g.lineTo(-140, -246 + hy); g.bezierCurveTo(-120, -210 + hy, -106, -170 + by, -98, -140 + by); g.closePath();
  g.fillStyle = fur; g.fill(); cnOutline(g);
  g.beginPath(); g.moveTo(-134, -236 + hy); g.bezierCurveTo(-118, -200 + hy, -108, -170 + by, -100, -146 + by); g.lineTo(-92, -150 + by); if (CN2) g.bezierCurveTo(-90, -190 + hy, -96, -224 + hy, -110, -246 + hy); else g.bezierCurveTo(-104, -190 + hy, -114, -220 + hy, -122, -240 + hy); g.closePath(); g.fillStyle = CN2 ? '#faf4ea' : '#f6ecdc'; g.fill(); // white throat
  g.beginPath(); g.moveTo(-104, -270 + hy); g.bezierCurveTo(-118, -286 + hy, -146, -282 + hy, -156, -264 + hy); g.bezierCurveTo(-166, -256 + hy, -182, -252 + hy, -184, -244 + hy); g.bezierCurveTo(-180, -236 + hy, -160, -236 + hy, -142, -240 + hy); g.bezierCurveTo(-124, -242 + hy, -108, -250 + hy, -104, -270 + hy); g.closePath();
  const hg = g.createLinearGradient(-180, 0, -104, 0); hg.addColorStop(0, CN2 ? '#efdcc4' : '#d7a46c'); hg.addColorStop(1, CN2 ? '#cfab86' : '#a56c3a'); g.fillStyle = hg; g.fill(); cnOutline(g);
  [[-112, -280, -0.9], [-104, -276, -0.5]].forEach(([x, y, r]) => { g.save(); g.translate(x, y + hy); g.rotate(r); g.beginPath(); g.ellipse(0, -12, 7, 15, 0, 0, 7); g.fillStyle = CN2 ? '#d6b48e' : '#b98149'; g.fill(); cnOutline(g, 1.2); g.beginPath(); g.ellipse(0, -11, 3.5, 10, 0, 0, 7); g.fillStyle = CN2 ? '#f6e2d6' : '#f2ddc6'; g.fill(); g.restore(); });
  g.fillStyle = '#20140e'; g.beginPath(); g.ellipse(-140, -262 + hy, 4, 3.4, -0.2, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-141, -263 + hy, 1, 0, 7); g.fill();
  g.fillStyle = '#20140e'; g.beginPath(); g.ellipse(-181, -246 + hy, 4, 3.4, 0, 0, 7); g.fill();
  if (antlers) { // branching antlers, painted in fine strokes
    g.strokeStyle = CN2 ? '#a07a52' : '#4a3222'; g.lineCap = 'round';
    [[-118, -284, 1], [-128, -282, 0.85]].forEach(([x, y, k]) => {
      const br = (x0, y0, a, l, w, d) => {
        if (d > 3 || l < 8) return;
        const x1 = x0 + Math.cos(a) * l, y1 = y0 + Math.sin(a) * l; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + 4, (y0 + y1) / 2, x1, y1); g.stroke();
        br(x1, y1, a + 0.35, l * 0.72, w * 0.7, d + 1); br(x0 + (x1 - x0) * 0.5, y0 + (y1 - y0) * 0.5, a - 0.9, l * 0.5, w * 0.6, d + 2);
      };
      br(x, y + hy, -1.35 - (1 - k) * 0.4, 48 * k, 5, 0);
    });
  }
  g.restore();
}
function cnSleigh(g, ox, oy, s) { // a small carved golden-wood sleigh, front curl on the left
  g.save(); g.translate(ox, oy); g.scale(s, s); g.lineCap = 'round';
  g.beginPath(); g.moveTo(-120, -10); g.lineTo(110, -10); g.quadraticCurveTo(140, -14, 136, -40); g.moveTo(-120, -10); g.quadraticCurveTo(-150, -14, -146, -44); g.quadraticCurveTo(-140, -62, -124, -52);
  g.strokeStyle = CN_INK; g.lineWidth = 9; g.stroke(); g.strokeStyle = CN2 ? '#c09464' : '#c9963f'; g.lineWidth = 6; g.stroke();
  [-80, 0, 80].forEach((x) => { g.beginPath(); g.moveTo(x, -10); g.lineTo(x, -36); g.strokeStyle = '#9a6a2e'; g.lineWidth = 6; g.stroke(); });
  g.beginPath(); g.moveTo(-110, -36); g.lineTo(100, -36); g.quadraticCurveTo(130, -60, 124, -130); g.quadraticCurveTo(100, -140, 80, -118); g.lineTo(70, -84); g.lineTo(-60, -84); g.quadraticCurveTo(-90, -110, -118, -96); g.quadraticCurveTo(-140, -70, -110, -36); g.closePath();
  const wg = g.createLinearGradient(0, -130, 0, -36); wg.addColorStop(0, CN2 ? '#e2c08e' : '#f0cf80'); wg.addColorStop(0.5, CN2 ? '#c09464' : '#d2a352'); wg.addColorStop(1, CN2 ? '#86603a' : '#94642a'); g.fillStyle = wg; g.fill(); cnOutline(g);
  g.strokeStyle = 'rgba(110,70,24,.85)'; g.lineWidth = 2.2;
  [[-86, -62, 14], [-40, -60, 12], [4, -60, 12], [48, -60, 12], [96, -84, 14]].forEach(([x, y, r]) => { g.beginPath(); for (let a = 0; a < 9; a += 0.15) { const rr = r * (1 - a / 10); g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.85); } g.stroke(); }); // carved clouds
  g.beginPath(); g.moveTo(-58, -84); g.quadraticCurveTo(0, -100, 68, -86); g.lineTo(70, -84); g.closePath(); g.fillStyle = CN2 ? '#9c7048' : '#a51d24'; g.fill(); cnOutline(g, 1.2); // red cushion (carved seat on chinese2)
  g.restore();
}
function drawDeerGroup() {
  const c = document.createElement('canvas'); c.width = 720; c.height = 520; const g = c.getContext('2d');
  const sh = g.createRadialGradient(380, 500, 10, 380, 500, 330); sh.addColorStop(0, 'rgba(30,16,8,.42)'); sh.addColorStop(1, 'rgba(30,16,8,0)');
  g.save(); g.translate(0, 500); g.scale(1, 0.1); g.translate(0, -500); g.fillStyle = sh; g.fillRect(0, 0, 720, 1000); g.restore();
  cnSleigh(g, 560, 470, 0.95);
  cnDeer(g, 420, 500, 0.95, 'stand', true, 11);
  cnDeer(g, 250, 506, 0.72, 'stand', false, 12);
  cnDeer(g, 400, 512, 0.62, 'lie', false, 13);
  return new THREE.CanvasTexture(c);
}
const cnPileTex = CHINESE && !silk ? (CN2 ? drawGiftPile2() : drawGiftPile()) : null, cnDeerTex = CHINESE && !silk ? drawDeerGroup() : null;
/* opening gift box */
scene.add(new THREE.AmbientLight(0xffffff, 0.55));
const sun = new THREE.DirectionalLight(0xfff1d0, 0.95); sun.position.set(3, 5, 7); scene.add(sun);
const wrapTex = (lid) => { // pink watercolour paper with a gold ribbon
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = CN2 ? '#f1d6d2' : CHINESE ? '#b8232a' : '#f7dbe2'; g.fillRect(0, 0, 256, 256);
  const r = seeded(lid ? 201 : 202);
  for (let i = 0; i < 26; i++) wash(g, r() * 256, r() * 256, 30 + r() * 50, 18 + r() * 30, CN2 ? (i % 3 ? '#e8bfbb' : '#f8e8e4') : CHINESE ? (i % 3 ? '#a01c22' : '#cf3a36') : i % 3 ? '#eea6bb' : '#f4c1cf', { rot: r() * 3, seed: 210 + i, alpha: 0.22, light: 0, edge: 0.5 });
  g.fillStyle = CN2 ? 'rgba(255,248,240,.7)' : CHINESE ? 'rgba(236,190,90,.75)' : 'rgba(255,250,244,.7)';
  for (let i = 0; i < 18; i++) { const x = r() * 256, y = r() * 256; g.beginPath(); g.arc(x, y, 3 + r() * 3, 0, 7); g.fill(); }
  const rib = (x, y, w, h) => { g.save(); g.globalAlpha = 0.9; const l = g.createLinearGradient(x, y, x + w, y + h); l.addColorStop(0, CN2 ? '#fbf1de' : '#f2d07c'); l.addColorStop(0.5, CN2 ? '#e9d6b2' : '#dcae4a'); l.addColorStop(1, CN2 ? '#f6e8cc' : '#e8c26a'); g.fillStyle = l; g.fillRect(x, y, w, h); g.restore(); };
  rib(110, 0, 36, 256); if (lid) rib(0, 110, 256, 36);
  g.strokeStyle = 'rgba(160,112,40,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(110, 0); g.lineTo(110, 256); g.moveTo(146, 0); g.lineTo(146, 256); g.stroke();
  grain(g, 256, 256, lid ? 221 : 222);
  return new THREE.CanvasTexture(c);
};
const gift = new THREE.Group(); gift.position.set(0, -1.4, 0); scene.add(gift);
const giftMat = (lid) => new THREE.MeshLambertMaterial({ map: wrapTex(lid), transparent: true });
const giftBody = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.2, 2.6), giftMat(false));
const giftLid = new THREE.Group();
const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(2.86, 0.55, 2.86), giftMat(true));
const bowTex = (() => { // a sheer gold-and-pink painted bow
  const c = document.createElement('canvas'); c.width = 256; c.height = 160;
  const g = c.getContext('2d');
  [[-1, 231], [1, 232]].forEach(([d, sd]) => { wash(g, 128 + d * 54, 70, 52, 32, PAL.gold, { rot: d * 0.35, seed: sd, shade: 'rgba(170,120,40,.9)', alpha: 0.9, light: 0.45 }); ink(g, 128 + d * 54, 70, 52, 32, d * 0.35, sd, 3); });
  wash(g, 128, 78, 22, 20, '#dcae4a', { seed: 233, shade: 'rgba(170,120,40,.9)', alpha: 0.95 }); ink(g, 128, 78, 22, 20, 0, 233, 3);
  grain(g, 256, 160, 234);
  return new THREE.CanvasTexture(c);
})();
const cnKnotTex = () => { // Chinese version: a red knot on the lid instead of a bow
  const c = document.createElement('canvas'); c.width = 256; c.height = 160; const g = c.getContext('2d');
  const RED = (x0, y0, x1, y1) => { const l = g.createLinearGradient(x0, y0, x1, y1); l.addColorStop(0, '#f2584f'); l.addColorStop(0.5, '#c8202a'); l.addColorStop(1, '#7e1016'); return l; };
  g.save(); g.translate(128, 84); g.rotate(Math.PI / 4);
  [[-30, -30], [30, -30], [-30, 30], [30, 30]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 15, 0, 7); g.fillStyle = RED(x - 15, y - 15, x + 15, y + 15); g.fill(); g.strokeStyle = 'rgba(70,10,12,.8)'; g.lineWidth = 2; g.stroke(); });
  g.fillStyle = RED(-32, -32, 32, 32); g.fillRect(-32, -32, 64, 64); g.strokeStyle = 'rgba(70,10,12,.8)'; g.lineWidth = 2; g.strokeRect(-32, -32, 64, 64);
  g.strokeStyle = 'rgba(255,160,140,.6)'; g.lineWidth = 3.5; for (let k = -22; k <= 22; k += 11) { g.beginPath(); g.moveTo(k, -32); g.lineTo(k, 32); g.moveTo(-32, k); g.lineTo(32, k); g.stroke(); }
  g.restore();
  return new THREE.CanvasTexture(c);
};
const bow = new THREE.Sprite(new THREE.SpriteMaterial({ map: CHINESE ? cnKnotTex() : bowTex, transparent: true }));
bow.scale.set(1.9, 1.2, 1); bow.position.y = 0.75;
giftLid.add(lidMesh, bow); giftLid.position.y = 1.37;
const giftGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: CHINESE ? 0xffc98a : 0xf6b9c9, transparent: true, opacity: 0.4, depthWrite: false }));
giftGlow.scale.setScalar(8); giftGlow.position.z = -1.6;
gift.add(giftGlow, giftBody, giftLid);
const intro = { opened: false, t: 0 };
function openGift() {
  if (intro.opened) return;
  intro.opened = true;
  $('#toggle').disabled = false;
  const L = $('#letter'); if (L) { L.classList.add('out'); setTimeout(() => { L.hidden = true; }, 700); }
}
$('#toggle').disabled = true;

const hex = (h) => new THREE.Color(h);
function nextTheme() {
  const keys = Object.keys(THEMES), k = keys[(keys.indexOf(theme) + 1) % keys.length];
  applyTheme(k);
  if (location.hash) history.replaceState(null, '', '#' + k);
  toast(T[lang].colors[k]);
  bunnyCheer();
}
function applyCnTheme(key) { // dark pine needles lit at the tips, warm fairy lights, ornaments in their own red and gold
  const th = THEMES[key], c = new THREE.Color(), w = new THREE.Color(0.97, 0.97, 0.94), warm = hex('#d9c07e');
  const [dark, needle, tip] = ['dark', 'needle', 'tip'].map((k) => hex(th[k]));
  if (scene.background && scene.background.userData.bg !== th.bg) { scene.background.dispose(); scene.background = dreamBgTex(camera.aspect || 1, th.bg); }
  if (treeGlow) treeGlow.material.color.setHex(th.halo);
  const GL = ['#fff6e0', '#ffe6b0', '#ffd486', '#fffaf0', '#ffcf7a', '#fff1c9'].map(hex);
  for (let i = 0; i < N; i++) {
    const k = kind[i], h = dInfo[i * 4], f = dInfo[i * 4 + 1], q = dInfo[i * 4 + 2], t0 = tone[i * 2], t1 = tone[i * 2 + 1];
    if (k === 0) {
      const out = Math.min(1, Math.max(0, (q - 0.55) / 0.45));
      c.copy(dark).lerp(needle, 0.3 + 0.7 * out * (0.7 + 0.3 * t0));
      c.lerp(tip, Math.max(0, out - 0.55) * (0.6 + 0.8 * t0) * (0.6 + 0.6 * (1 - f)) + 0.12 * h);
      if (t1 > 0.93) c.lerp(warm, 0.3); // needles catching the fairy lights
      if (f < 0.3 && q > 0.8 && t1 < th.frost) c.lerp(w, 0.55 + 0.3 * t0); // frost on the bough tips
      c.multiplyScalar(0.82 + 0.18 * (1 - f) + 0.06 * t0);
    } else if (k === 1) c.copy(GL[Math.floor(t0 * GL.length)]);
    else c.setRGB(1, 1, 1);
    c.r = Math.min(1, c.r); c.g = Math.min(1, c.g); c.b = Math.min(1, c.b);
    col.set([c.r, c.g, c.b], i * 3);
  }
  geo.attributes.color.needsUpdate = true;
  uni.uGlow.value = 1;
  document.querySelectorAll('#swatches button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === key)));
}
function applyDreamTheme(key) {
  if (CHINESE) return applyCnTheme(key);
  const th = THEMES[key], c = new THREE.Color(), w = new THREE.Color(1, 0.985, 0.98);
  const [top, pink, glow, mid, low, foot, bowC] = ['top', 'pink', 'glow', 'mid', 'low', 'foot', 'bow'].map((k) => hex(th[k]));
  if (scene.background && scene.background.userData.bg !== th.bg) { scene.background.dispose(); scene.background = dreamBgTex(camera.aspect || 1, th.bg); }
  if (treeGlow) treeGlow.material.color.setHex(th.halo);
  const GL = ['#fff6dc', '#ffd27a', '#ffffff', '#ffc2d6', '#d8c8ff', '#bff0ff', '#ffe6a8'].map(hex);
  const band = (lo, hi, h) => Math.min(1, Math.max(0, (h - lo) / (hi - lo)));
  for (let i = 0; i < N; i++) {
    const k = kind[i], h = dInfo[i * 4], f = dInfo[i * 4 + 1], q = dInfo[i * 4 + 2], a = dInfo[i * 4 + 3], t0 = tone[i * 2], t1 = tone[i * 2 + 1];
    if (k === 0) {
      // bands from the foot up: cream, pink, a blue-grey middle (strongest on one side), coral-orange glow, pink, snowy tip
      const side = 0.5 + 0.5 * Math.sin(a + 0.4), mixMid = band(0.3, 0.38, h) * (1 - band(0.52, 0.62, h)) * (1 - th.side + th.side * side);
      c.copy(foot).lerp(low, band(0.06, 0.2, h)).lerp(pink, band(0.42, 0.58, h)).lerp(top, band(0.78, 0.98, h) * 0.85);
      c.lerp(mid, mixMid * (0.75 + t0 * 0.25));
      const inner = Math.max(0, 0.7 - q) * 1.6 * (1 - band(0.85, 1, h)) * band(0.15, 0.4, h);
      c.lerp(glow, Math.min(0.85, inner + (h > 0.55 && h < 0.85 ? 0.25 * t1 : 0)));
      if ((f < 0.17 && q > 0.8 && t1 < 0.45 * th.snow && f < 0.13) || (h > 0.72 && t1 < (0.22 + (h - 0.72)) * th.snow)) c.lerp(w, 0.82); // snow on the tier tips
      else c.multiplyScalar(0.8 + 0.2 * (1 - f) + 0.06 * q);
      c.multiplyScalar(0.95 + t0 * 0.1);
    } else if (k === 1) c.copy(GL[Math.floor(t0 * GL.length)]);
    else if (k === 2) c.setHSL((h * 1.3 + t0 * 0.06 + f * 0.3) % 1, 0.9, 0.8);
    else if (oType[i] === 1) c.copy(bowC).multiplyScalar(1.15); // bows take the palette's ribbon colour
    else c.setRGB(1, 1, 1);
    c.r = Math.min(1, c.r); c.g = Math.min(1, c.g); c.b = Math.min(1, c.b);
    col.set([c.r, c.g, c.b], i * 3);
  }
  geo.attributes.color.needsUpdate = true;
  uni.uGlow.value = 1;
  document.querySelectorAll('#swatches button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === key)));
}
function applyTheme(key) {
  theme = key; store.set(THEME_KEY, key);
  if (DREAMY) return applyDreamTheme(key);
  const th = THEMES[key], A = hex(th.a), B = hex(th.b), G = hex('#eb9bb4'), gold = hex('#d9a441'), blush = hex('#f2bccb'), c = new THREE.Color();
  const orn = [hex('#f0a8bd'), hex('#e3b862'), hex('#f4c7d3'), hex('#f6d6a0'), hex('#e9a3b6')];
  for (let i = 0; i < N; i++) {
    const k = kind[i];
    if (k === 0) { // foliage pigment, with a few pink washes bleeding in like the painting
      if (tone[i * 2 + 1] > 0.86) c.copy(blush);
      else c.copy(A).lerp(B, tone[i * 2]).multiplyScalar(0.95 + tone[i * 2 + 1] * 0.12);
    } else if (k === 1) c.copy(gold).lerp(hex('#f6dc95'), tone[i * 2] * 0.6);
    else if (k === 2) c.copy(G).lerp(blush, tone[i * 2] * 0.5);
    else c.copy(orn[Math.floor(tone[i * 2] * orn.length)]);
    c.r = Math.min(1, c.r); c.g = Math.min(1, c.g); c.b = Math.min(1, c.b);
    col.set([c.r, c.g, c.b], i * 3);
  }
  geo.attributes.color.needsUpdate = true;
  uni.uGlow.value = th.neon ? 1.15 : 1;
  document.querySelectorAll('#swatches button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === key)));
}

/* ---------- photo cards ---------- */
/* default cards: warm wishes */
const WISHES = {
  zh: ['你今年真的很棒啊', '辛苦啦，这一年你超努力', '新的一年，好运都给你', '你值得所有的好事', '慢慢来，一切都来得及',
    '愿你被世界温柔以待', '加油，明年会更好', '今年的你，已经很勇敢了', '记得好好吃饭，好好睡觉', '你的努力，都会被看见',
    '笑一笑，好事正在路上', '你是别人的小确幸', '许的愿望都会实现', '别忘了，你超级可爱', '做自己就很好',
    '明年也要闪闪发光', '谢谢你一直这么好', '今年的礼物：更爱自己一点', '所有的坚持都值得', '平安喜乐，万事胜意'],
  en: ['You did so well this year', 'You worked hard. Rest a little', 'All the luck is yours next year', 'You deserve every good thing', 'Take it slow, there is time',
    'May the world be gentle with you', 'Keep going, next year is brighter', 'You were brave this year', 'Eat well, sleep well', 'Your effort shows',
    'Smile, good news is on its way', 'You make someone\'s day', 'Your wishes will come true', 'Never forget how lovely you are', 'Being you is enough',
    'Shine again next year', 'Thank you for being you', 'This year\'s gift: love yourself more', 'Every step was worth it', 'Peace, joy and all the best'],
};
const SILK_WISHES = [
  [
    "按时吃饭，好好睡觉，身体健康永远是最大的底气！",
    "Eat on time, sleep well—good health is always your greatest strength!"
  ],
  [
    "心中有光，脚下有路，把每一天都过得热气腾腾。",
    "Carry light in your heart and find your path; live every day with warmth and zest."
  ],
  [
    "看清现实依然热爱，记得多笑一笑，好运都在路上！",
    "See reality clearly yet keep loving; smile more—good luck is on its way!"
  ],
  [
    "山海虽远，同心则近。无论身在何处，永远有人在远方牵挂你。",
    "Separated by seas, united in heart. Wherever you are, someone afar always cares for you."
  ],
  [
    "生活或许偶尔忙碌，别忘了给自己留一点阳光、松弛和勇气。",
    "Life gets busy, so don't forget to leave yourself some sunshine, ease, and courage."
  ],
  [
    "不卑不亢，眼中有光，你比自己想象得更有力量！",
    "Neither humble nor arrogant, with light in your eyes—you are stronger than you think!"
  ],
  [
    "天冷记得添衣，天热记得防晒，平安顺遂就是最大的幸福。",
    "Dress warm when it's cold, stay cool in the heat—peace and safety are the greatest joy."
  ],
  [
    "保持清醒，也保持天真，愿你永远有直面风雨的骨气。",
    "Stay clear-headed yet keep your wonder; may you always have the backbone to face any storm."
  ],
  [
    "遇到小烦恼别纠结，深呼吸，把阻力都化作向上的阶梯！",
    "Don't sweat the small stuff—take a deep breath and turn every obstacle into a stepping stone!"
  ],
  [
    "新的一天，能量满格！愿你既有随遇而安的豁达，也有大胆去闯的热爱。",
    "New day, full energy! May you have both the grace to adapt and the passion to go for it."
  ],
  [
    "世界越是喧嚣，内心越要笃定；照顾好自己和家人，便是最大的赢家。",
    "The louder the world gets, the calmer we stay; taking good care of yourself and your family is the greatest win."
  ],
  [
    "愿风吹散所有阴霾，愿阳光洒满前路，每天都有小确幸！",
    "May the wind clear all shadows and sunshine fill your path, bringing little joys every day!"
  ],
  [
    "生而无畏，行而不辍，愿我们都能在时代浪潮中开心且坚定地前行。",
    "Born fearless, moving without pause—may we all stride happily and steadily through the tides of our time."
  ],
  [
    "祝全球华人朋友们：吃嘛嘛香，身体倍儿棒，钱包鼓鼓，万事胜意！",
    "Wishing Chinese friends worldwide: great appetite, strong health, full wallets, and all the best!"
  ],
  [
    "全球华人，彼此守望：愿我们永远平安健康，充满勇气，永远向阳！",
    "Chinese worldwide, standing together: may we always stay safe, healthy, courageous, and hopeful!"
  ]
];
const CARD_BG = [['#fbf3e6', '#f6dfc4', '#a0563f'], ['#fde6ec', '#f6c3d1', '#9c3a5c'], ['#eef3e6', '#cfdfc2', '#4f7350'], ['#fdf1dc', '#f3d79c', '#8a5a1e'],
  ['#f8e9ee', '#ecc9d6', '#7a3d57'], ['#f6efe0', '#e7d6b5', '#5d7a4f'], ['#f2ece6', '#e3d2cb', '#8a4f5c'], ['#fbeee6', '#f2cfc0', '#9a4b3c']];
function wrapText(g, text, maxW) {
  const lines = [];
  text.split(/(?<=[，：,:.])\s*/).forEach((seg) => {
    if (/[\u4e00-\u9fff]/.test(seg)) { // balance Chinese lines
      const ch = [...seg], n = Math.ceil(g.measureText(seg).width / maxW), per = Math.ceil(ch.length / n);
      for (let k = 0; k < ch.length; k += per) lines.push(ch.slice(k, k + per).join(''));
      return;
    }
    let line = '';
    const units = seg.split(/(?<=\s)/);
    units.forEach((u) => {
      if (line && g.measureText(line + u).width > maxW) { lines.push(line.trim()); line = u.trimStart(); } else line += u;
    });
    if (line.trim()) lines.push(line.trim());
  });
  return lines;
}
const drawWish = (i) => (g, w) => {
  const [c1, c2, ink] = silk ? ['#fff8e8','#efddbc','#703421'] : CARD_BG[i % CARD_BG.length];
  sky(g, w, c1, c2);
  const rr = seeded(300 + i); // soft watercolour blooms on the card
  for (let k = 0; k < 7; k++) wash(g, rr() * w, rr() * w, w * (0.12 + rr() * 0.2), w * (0.08 + rr() * 0.14), k % 2 ? c2 : '#fffaf2', { rot: rr() * 3, seed: 310 + i * 9 + k, alpha: 0.35, light: 0, edge: 0.6 });
  g.fillStyle = ink; g.globalAlpha = 0.18;
  for (let k = 0; k < 14; k++) { const x = ((k * 71 + i * 37) % 100) / 100 * w, y = ((k * 43 + i * 19) % 100) / 100 * w; star5(g, x, y, w * (0.012 + (k % 3) * 0.008)); }
  g.globalAlpha = 1;
  if (silk) {
    g.strokeStyle='#ba955e';g.lineWidth=1;g.strokeRect(6,6,w-12,w-12);
    g.fillStyle='#ab3b29';g.fillRect(w*.76,w*.81,32,32);
    g.font='20px serif';g.textAlign='center';g.textBaseline='middle';
    g.fillStyle='#ffeed4';
    if (EN_PAGE) { g.font='18px '+EN_PAGE.script; g.fillText(EN_PAGE.painting.seal,w*.76+16,w*.81+17); }
    else g.fillText('福',w*.76+16,w*.81+16);
  }
  if (silk) {
    const [zh, en] = SILK_WISHES[i % SILK_WISHES.length];
    const kai = '"Tree Kai","Kaiti SC","STKaiti","KaiTi",serif';
    const roman = 'Georgia,"Times New Roman",serif';
    function fit(value, family, size, maxLines, split) {
      let lines;
      for (;;) {
        g.font = size + 'px ' + family;
        lines = []; let line = '';
        for (const part of split(value)) {
          if (line && g.measureText(line + part).width > w * .78) {
            if (/^[，。！？：；、]/.test(part)) { line += part; continue; }
            lines.push(line.trim()); line = '';
          }
          line += line ? part : part.trimStart();
        }
        if (line.trim()) lines.push(line.trim());
        if (lines.length <= maxLines || size < w * .039) return {lines, size, family};
        size *= .92;
      }
    }
    if (EN_PAGE) { // English only: one wish, set larger
      const one = fit(EN_PAGE.wishes[i % EN_PAGE.wishes.length], EN_PAGE.serif, w * .088, 7, value => value.match(/\S+\s*/g) || []);
      const lh = one.size * 1.3, y0 = Math.max(w * .07, (w * .8 - one.lines.length * lh) / 2 + w * .02);
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = ink;
      one.lines.forEach((line, k) => g.fillText(line, w * .5, y0 + lh * (k + .5)));
      return;
    }
    const cn = fit(zh, kai, w * .075, 6, value => [...value]);
    const eng = fit(en, roman, w * .052, 6, value => value.match(/\S+\s*/g) || []);
    const gap = w * .092;
    const total = cn.lines.length * cn.size * 1.34 + eng.lines.length * eng.size * 1.28 + gap;
    let y = Math.max(w*.06, (w * .84 - total) / 2 + w * .034);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const [section, spacing, color] of [[cn,1.34,ink],[eng,1.28,'#694b3b']]) {
      const h = section.size * spacing;
      g.font = section.size + 'px ' + section.family; g.fillStyle = color;
      for (const line of section.lines) { g.fillText(line,w*.5,y+h/2); y += h; }
      if (section === cn) {
        g.strokeStyle='#b99465';g.beginPath();g.moveTo(w*.31,y+gap/2);g.lineTo(w*.69,y+gap/2);g.stroke(); y+=gap;
      }
    }
    return;
  }
  const text = WISHES[lang][i % WISHES[lang].length];
  let fs = lang === 'zh' ? w * 0.13 : w * 0.11, lines;
  for (;;) {
    g.font = lang === 'zh' ? `600 ${fs}px "Kaiti SC","STKaiti","KaiTi","Songti SC","SimSun",serif` : `600 ${fs}px Georgia,"Times New Roman",serif`;
    if (silk) g.font = fs+'px "Songti SC","Noto Serif CJK SC",serif';
    lines = wrapText(g, text, w * 0.8);
    if (lines.length * fs * 1.3 <= w * 0.72 || fs < w * 0.07) break;
    fs *= 0.9;
  }
  g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle';
  const top = w / 2 - (lines.length - 1) * fs * 0.65;
  lines.forEach((ln, k) => g.fillText(ln, w / 2, top + k * fs * 1.3));
};
function sky(g, w, a, b) { const l = g.createLinearGradient(0, 0, 0, w); l.addColorStop(0, a); l.addColorStop(1, b); g.fillStyle = l; g.fillRect(0, 0, w, w); }
function star5(g, x, y, r) {
  g.beginPath();
  for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  g.closePath(); g.fill();
}
function cardTexture(draw) {
  const c = document.createElement('canvas'); c.width = 640; c.height = 768;
  const g = c.getContext('2d'); g.scale(2, 2);
  g.fillStyle = '#f7f2e6'; g.fillRect(0, 0, 320, 384);
  g.save(); g.beginPath(); g.rect(18, 18, 284, 284); g.clip(); g.translate(18, 18); draw(g, 284); g.restore();
  const cap = T[lang].caption(toName, fromName);
  if (cap) { // who it is from and to, on the card's bottom margin
    let fs = 22; const font = () => (lang === 'zh' ? `600 ${fs}px "Kaiti SC","STKaiti","KaiTi",serif` : `italic ${fs}px Georgia,serif`);
    g.font = font(); while (g.measureText(cap).width > 280 && fs > 12) { fs--; g.font = font(); }
    g.fillStyle = silk ? '#922e1c' : '#b0577a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(cap, 160, 343);
  }
  g.strokeStyle = 'rgba(0,0,0,.08)'; g.lineWidth = 2; g.strokeRect(1, 1, 318, 382);
  const tx = new THREE.CanvasTexture(c); tx.anisotropy = 4; return tx;
}
const drawImage = (img) => (g, w) => { // cover-fit
  const s = Math.max(w / img.width, w / img.height), iw = img.width * s, ih = img.height * s;
  g.drawImage(img, (w - iw) / 2, (w - ih) / 2, iw, ih);
};

const CN = silk ? SILK_WISHES.length : 20, cards = [], cardGeo = new THREE.PlaneGeometry(1.2, 1.44);
for (let i = 0; i < CN; i++) {
  const m = new THREE.Mesh(cardGeo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  m.renderOrder = 1;
  const y = silk ? 2.04 - i * 5.377 / (CN - 1) : BASE + 1.0 + (i / (CN - 1)) * (H - 3.2);
  const a = silk ? Math.PI / 2 + i * 2.39996 : i * 2.39996;
  const R = coneR(y) * (silk ? .91 : .95);
  const treeP = new THREE.Vector3(Math.cos(a) * R, y, Math.sin(a) * R);
  galaxyPoint(tmpA, i + 1);
  const gp = new THREE.Vector3(tmpA[0], tmpA[1] * 0.6, tmpA[2]).multiplyScalar(0.62).applyMatrix4(tilt);
  gp.y += 0.7;
  cards.push({ m, treeP, galP: gp, roll: (Math.random() - 0.5) * 0.35, g: 0, local: new THREE.Vector3(), world: new THREE.Vector3() });
  scene.add(m);
}
let userImgs = [];
function setCardImages() {
  cards.forEach((c, i) => {
    const draw = i < userImgs.length ? drawImage(userImgs[i]) : drawWish(i - userImgs.length);
    if (c.m.material.map) c.m.material.map.dispose();
    c.m.material.map = cardTexture(draw); c.m.material.needsUpdate = true;
  });
}
const loadImg = (src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });
async function restorePhotos() {
  let list = [];
  try { list = JSON.parse(store.get('xtree.photos') || '[]'); } catch (e) {}
  userImgs = (await Promise.all(list.map((s) => loadImg(s).catch(() => null)))).filter(Boolean);
  setCardImages();
}

/* ---------- state ---------- */
let target = 0, mix = 0, grabbed = null, spin = 0, spinVel = silk ? (silk.reduce ? 0 : .026) : 0.12, spinBoost = 0, dragging = false;
const front = new THREE.Vector3();
function setScatter(on) {
  if (!intro.opened) { if (on) openGift(); return; }
  if (on && target < 0.5) bunnyCheer();
  target = on ? 1 : 0;
  $('#toggle').textContent = t(on ? 'gather' : 'scatter');
}
function grab(card) {
  if (grabbed === card) return;
  grabbed = card;
  bunnyCheer();
  cards.forEach((c) => {
    const on = c === card;
    c.m.renderOrder = on ? 10 : 1; c.m.material.depthTest = !on; c.m.material.transparent = on; c.m.material.needsUpdate = true;
  });
}
function release() { grabbed = null; if (held.on) held.on = false; }
function nearestCard(nx, ny, maxD) {
  let best = null, bd = maxD;
  cards.forEach((c) => {
    if (silk && !c.m.visible) return;
    tmpV.copy(c.world).project(camera);
    if (tmpV.z > 1) return;
    const d = Math.hypot(tmpV.x - nx, (tmpV.y - ny) * 0.8);
    if (d < bd) { bd = d; best = c; }
  });
  return best;
}

/* ---------- smoothness: draw at a lower resolution when the device can't keep up ---------- */
const perf = { acc: 0, n: 0, next: 3, low: 0 };
function adaptRes(rawDt, time) {
  if (document.hidden || rawDt > 0.5) return; // ignore pauses such as a backgrounded tab
  perf.acc += rawDt; perf.n++;
  if (time < perf.next) return;
  const avg = perf.acc / perf.n; perf.acc = 0; perf.n = 0; perf.next = time + 1.2;
  let v = PR;
  if (silk && PR <= Math.min(1.6, PR_MAX)) return;
  if (avg > (silk ? 1 / 27 : 1 / 45) && PR > 1) v = Math.max(1, PR - 0.25);           // under ~45 fps: fewer pixels
  else if (avg < 1 / 58 && PR < PR_MAX && ++perf.low >= 3) { v = Math.min(PR_MAX, PR + 0.25); perf.low = 0; } // steady 60: sharpen again
  if (v !== PR) { PR = v; renderer.setPixelRatio(PR); uni.uPix.value = PR; resize(); }
}

/* ---------- layout ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  if (DREAMY && scene.background && Math.abs(scene.background.userData.aspect - camera.aspect) / camera.aspect > 0.12) { scene.background.dispose(); scene.background = dreamBgTex(camera.aspect, scene.background.userData.bg); }
  const z = camera.aspect < 0.85 ? 19 * Math.min(1.6, 0.7 / camera.aspect) : 19;
  camera.position.set(0, 0.6, z); camera.lookAt(0, 0, 0);
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(stage);
resize();


/* ---------- hanging ornaments in the top corners (screen and video) ---------- */
const HANG = [
  { x: 0.045, len: 54, kind: 'heart', c: '#ec9ab2' }, { x: 0.115, len: 92, kind: 'ball', c: '#e58fab' },
  { x: 0.885, len: 88, kind: 'ball', c: '#9fbc92' }, { x: 0.955, len: 50, kind: 'star', c: '#e2b85c' },
];
/* Chinese version: plum-blossom branches with a little bird reaching in from the top corners */
const plumCache = {};
function plumBranch(k) {
  const key = k.toFixed(2); if (plumCache[key]) return plumCache[key];
  const W = 300, Hh = 210, c = document.createElement('canvas'); c.width = Math.ceil(W * k * 2); c.height = Math.ceil(Hh * k * 2);
  const g = c.getContext('2d'), R = seeded(97); g.scale(k * 2, k * 2); g.lineCap = 'round'; g.lineJoin = 'round';
  const twig = (pts, w0, w1) => { // tapering dark twig drawn in short pieces
    for (let i = 0; i < pts.length - 1; i++) {
      const t = i / (pts.length - 1), w = w0 + (w1 - w0) * t;
      g.strokeStyle = '#2a1d16'; g.lineWidth = w; g.beginPath(); g.moveTo(pts[i][0], pts[i][1]); g.lineTo(pts[i + 1][0], pts[i + 1][1]); g.stroke();
      if (w > 3) { g.strokeStyle = 'rgba(120,96,80,.45)'; g.lineWidth = w * 0.3; g.beginPath(); g.moveTo(pts[i][0], pts[i][1] - w * 0.25); g.lineTo(pts[i + 1][0], pts[i + 1][1] - w * 0.25); g.stroke(); }
    }
  };
  const path = (x0, y0, x1, y1, bend, n = 8) => { const out = []; for (let i = 0; i <= n; i++) { const t = i / n; out.push([x0 + (x1 - x0) * t + Math.sin(t * Math.PI) * bend + (R() - 0.5) * 3, y0 + (y1 - y0) * t + (R() - 0.5) * 3]); } return out; };
  const main = path(-8, 10, 270, 118, -24, 12), b1 = path(110, 52, 200, 18, -10, 6), b2 = path(170, 80, 190, 170, 14, 6), b3 = path(60, 30, 110, 120, 10, 6), b4 = path(220, 102, 290, 90, 0, 4);
  twig(main, 10, 2); twig(b1, 5, 1.5); twig(b2, 4, 1.5); twig(b3, 4.5, 1.4); twig(b4, 3, 1.2);
  const flower = (x, y, r, rot) => {
    for (let p = 0; p < 5; p++) {
      const a = rot + p * 1.2566, px = x + Math.cos(a) * r * 0.62, py = y + Math.sin(a) * r * 0.62;
      const pg = g.createRadialGradient(x, y, r * 0.1, px, py, r * 0.6); if (CN2) { pg.addColorStop(0, '#e48ea0'); pg.addColorStop(0.45, '#f6c6cf'); pg.addColorStop(1, '#fde9ec'); } else { pg.addColorStop(0, '#e98fa3'); pg.addColorStop(0.5, '#f8dbe0'); pg.addColorStop(1, '#fff8f6'); }
      g.fillStyle = pg; g.beginPath(); g.arc(px, py, r * 0.5, 0, 7); g.fill();
      g.strokeStyle = 'rgba(190,110,120,.55)'; g.lineWidth = 0.7; g.stroke();
    }
    g.strokeStyle = '#c99a3a'; g.lineWidth = 0.6;
    for (let s = 0; s < 9; s++) { const a = s * 0.7 + rot, l = r * (0.42 + R() * 0.2); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); g.fillStyle = '#e8b93c'; g.beginPath(); g.arc(x + Math.cos(a) * l, y + Math.sin(a) * l, 0.9, 0, 7); g.fill(); }
    g.fillStyle = '#9a3a46'; g.beginPath(); g.arc(x, y, r * 0.14, 0, 7); g.fill();
  };
  const bud = (x, y, r) => { const bg = g.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r); bg.addColorStop(0, '#fbd0d6'); bg.addColorStop(1, '#c2465a'); g.fillStyle = bg; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#4a2a20'; g.beginPath(); g.arc(x, y + r * 0.8, r * 0.4, 0, 7); g.fill(); };
  [main, b1, b2, b3, b4].forEach((pts, bi) => pts.forEach(([x, y], i) => {
    if (i < 2 && bi === 0) return;
    const u = R();
    if (u < (CN2 ? 0.7 : 0.55)) { flower(x + (R() - 0.5) * 14, y + (R() - 0.5) * 12, 8 + R() * 4, R() * 6); if (CN2 && R() < 0.5) flower(x + (R() - 0.5) * 26, y + (R() - 0.5) * 22, 6 + R() * 3, R() * 6); }
    else if (u < (CN2 ? 0.92 : 0.85)) bud(x + (R() - 0.5) * 10, y + (R() - 0.5) * 8, 2.6 + R() * 1.6);
  }));
  // a small grey-and-white bird perched on the main branch, looking inward
  const [bx, by] = main[7];
  g.save(); g.translate(bx, by - 2);
  g.fillStyle = '#6f7378'; g.beginPath(); g.moveTo(-6, -8); g.lineTo(-34, -2); g.lineTo(-30, 3); g.closePath(); g.fill(); // tail
  g.beginPath(); g.ellipse(0, -12, 15, 10, -0.15, 0, 7); const bb = g.createLinearGradient(0, -22, 0, -2); bb.addColorStop(0, '#7d828a'); bb.addColorStop(0.55, '#c9ccd0'); bb.addColorStop(1, '#f6f3ee');
  g.fillStyle = bb; g.fill(); g.strokeStyle = 'rgba(40,36,34,.8)'; g.lineWidth = 0.9; g.stroke();
  g.beginPath(); g.ellipse(-2, -15, 10, 6, -0.3, 0, 7); g.fillStyle = '#5e636b'; g.fill(); // wing
  g.strokeStyle = 'rgba(240,240,240,.7)'; g.lineWidth = 0.6; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-8 + i * 3, -13); g.lineTo(-12 + i * 3, -9); g.stroke(); }
  g.beginPath(); g.arc(13, -21, 7.5, 0, 7); g.fillStyle = '#4a4e55'; g.fill(); g.strokeStyle = 'rgba(40,36,34,.8)'; g.stroke(); // head
  g.fillStyle = '#f3f0ea'; g.beginPath(); g.ellipse(14, -17, 4.5, 3, 0, 0, 7); g.fill(); // white cheek
  g.fillStyle = '#111'; g.beginPath(); g.arc(16, -22.5, 1.5, 0, 7); g.fill();
  g.fillStyle = '#3a2f28'; g.beginPath(); g.moveTo(20, -22); g.lineTo(26, -20); g.lineTo(20, -19); g.closePath(); g.fill(); // beak
  g.strokeStyle = '#6a4a3a'; g.lineWidth = 1; g.beginPath(); g.moveTo(-1, -3); g.lineTo(-1, 2); g.moveTo(4, -3); g.lineTo(4, 2); g.stroke();
  g.restore();
  plumCache[key] = c; return c;
}
function drawHang(g, ox, oy, w, k, time, leftOnly, drop = 0) {
  if (CHINESE) {
    oy += drop; // narrow screens: below the buttons, beside the treetop
    const kk = w < 600 ? k * 0.85 : k, img = plumBranch(kk), iw = img.width / 2, ih = img.height / 2;
    [0, 1].forEach((side) => {
      if (side && leftOnly) return;
      g.save(); g.translate(ox + (side ? w : 0), oy); if (side) g.scale(-1, 1);
      g.rotate((drop ? 0.1 : 0) + Math.sin(time * 0.8 + side * 2) * 0.012);
      g.drawImage(img, 0, 0, iw, ih); g.restore();
    });
    return;
  }
  HANG.forEach((o, i) => {
    if (leftOnly && o.x > 0.5) return;
    const a = Math.sin(time * 1.3 + i * 1.7) * 0.12, L = o.len * k, r = 13 * k;
    const px = ox + o.x * w;
    g.save(); g.translate(px, oy); g.rotate(a);
    g.strokeStyle = 'rgba(176,132,60,.75)'; g.lineWidth = 1.2 * k; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, L); g.stroke();
    g.translate(0, L + r);
    if (o.kind === 'ball') {
      g.fillStyle = '#d9a94a'; g.fillRect(-4 * k, -r - 4 * k, 8 * k, 6 * k);
      const gr = g.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r); gr.addColorStop(0, '#fffaf2'); gr.addColorStop(0.3, o.c); gr.addColorStop(1, 'rgba(110,70,60,.3)');
      g.fillStyle = o.c; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.fillStyle = gr; g.globalAlpha = 0.6; g.fill(); g.globalAlpha = 1;
      g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2 * k; g.beginPath(); g.arc(0, 0, r * 0.62, 3.6, 4.4); g.stroke();
    } else if (o.kind === 'heart') {
      g.fillStyle = '#fbf3ea'; g.beginPath(); g.arc(0, 0, r * 1.15, 0, 7); g.fill(); g.strokeStyle = 'rgba(176,132,60,.6)'; g.lineWidth = 1.2 * k; g.stroke();
      g.fillStyle = o.c; g.beginPath(); g.moveTo(0, r * 0.55);
      g.bezierCurveTo(-r * 1.1, -r * 0.1, -r * 0.5, -r * 0.95, 0, -r * 0.35); g.bezierCurveTo(r * 0.5, -r * 0.95, r * 1.1, -r * 0.1, 0, r * 0.55); g.fill();
    } else {
      g.fillStyle = o.c; g.shadowColor = 'rgba(226,184,92,.6)'; g.shadowBlur = 8 * k; g.beginPath();
      for (let j = 0; j < 10; j++) { const b = -Math.PI / 2 + j * Math.PI / 5, rr = j % 2 ? r * 0.5 : r * 1.15; g.lineTo(Math.cos(b) * rr, Math.sin(b) * rr); }
      g.closePath(); g.fill(); g.shadowBlur = 0;
    }
    g.restore();
  });
}
const deco = document.createElement('canvas'); deco.id = 'deco'; document.body.appendChild(deco);
const dctx = deco.getContext('2d');
let decoTick = 0, cnDrop = 0;
function drawDeco(time) {
  if ((decoTick++ & 1) && uni.uIntro.value >= 1) return; // the slow swing looks the same at half the rate
  if (CHINESE && decoTick % 60 === 1) cnDrop = innerWidth < 600 ? Math.min(240, ($('.tools') ? $('.tools').getBoundingClientRect().bottom : 170) + 6) : 0;
  const w = innerWidth, h = CHINESE ? 260 + cnDrop : 170, pr = Math.min(2, devicePixelRatio || 1);
  if (deco.width !== Math.round(w * pr) || deco.height !== Math.round(h * pr)) { deco.width = Math.round(w * pr); deco.height = Math.round(h * pr); deco.style.height = h + 'px'; }
  dctx.setTransform(pr, 0, 0, pr, 0, 0); dctx.clearRect(0, 0, w, h);
  if (uni.uIntro.value > 0.05) { dctx.globalAlpha = Math.min(1, uni.uIntro.value * 1.5); drawHang(dctx, 0, 0, w, w < 600 ? (CN2 ? 0.72 : 0.6) : 1, time, w >= 600, cnDrop); /* wide screens: toolbar sits top right */ dctx.globalAlpha = 1; }
}
/* ---------- friend's additions: lights, fireworks, Santa's sleigh, gift boxes ---------- */
const TAU = Math.PI * 2;
const DOT_FS = `
    varying vec3 vColor; varying float vA, vCore;
    void main(){
      vec2 q = gl_PointCoord - 0.5; float d = length(q) * 2.0;
      if (d > 1.0) discard;
      float halo = pow(1.0 - d, 1.6);
      float core = smoothstep(0.42, 0.0, d) * vCore;
      vec3 c = mix(vColor, vec3(1.0, 0.98, 0.92), core * 0.85);
      gl_FragColor = vec4(c, clamp(halo * vA + core, 0.0, 1.0));
    }`;
const dotMat = (vs, uniforms) => new THREE.ShaderMaterial({ uniforms, vertexShader: vs, fragmentShader: DOT_FS, transparent: true, depthWrite: false, vertexColors: true });

/* lit fairy lights wound round the tree, switched on from the bottom up */
const LN = 190, lPos = new Float32Array(LN * 3), lCol = new Float32Array(LN * 3), lU = new Float32Array(LN), lR = new Float32Array(LN);
const LCOL = (CHINESE ? ['#fff3d6', '#ffe7b0', '#fff9ec', '#ffd98a', '#ffeccc'] : DREAMY ? ['#ffd27a', '#fff1c9', '#ffb867', '#ffe39a', '#fff8e6'] : ['#ffcf5a', '#ff8fb0', '#fff1c9', '#ffb36b', '#9fd7ff', '#ffd27a']).map((h) => new THREE.Color(h));
for (let i = 0; i < LN; i++) {
  const u = i / LN, a = u * TAU * 6.5 + (i % 2) * Math.PI;
  let y = BASE + 0.5 + u * (H - 1.5), R = coneR(y) * 1.02 + 0.06;
  if (DREAMY) { // warm gold strings hanging in swags across the feathery tiers
    const h = 0.03 + u * 0.88; y = D_BOT + h * D_H - 0.35 * Math.abs(Math.sin(a * 2.5)) - 0.25; R = envR(h) * 0.93 + 0.1;
  }
  lPos.set([Math.cos(a) * R, y, Math.sin(a) * R], i * 3);
  const c = LCOL[i % LCOL.length]; lCol.set([c.r, c.g, c.b], i * 3);
  lU[i] = u; lR[i] = Math.random();
}
const lGeo = new THREE.BufferGeometry();
lGeo.setAttribute('position', new THREE.BufferAttribute(lPos, 3));
lGeo.setAttribute('color', new THREE.BufferAttribute(lCol, 3));
lGeo.setAttribute('aU', new THREE.BufferAttribute(lU, 1));
lGeo.setAttribute('aRand', new THREE.BufferAttribute(lR, 1));
const lUni = { uTime: uni.uTime, uPix: uni.uPix, uOn: { value: 0 }, uMix: uni.uMix };
const lights = new THREE.Points(lGeo, dotMat(`
    attribute float aU; attribute float aRand;
    uniform float uTime, uPix, uOn, uMix;
    varying vec3 vColor; varying float vA, vCore;
    void main(){
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vec4 mv = viewMatrix * wp;
      gl_Position = projectionMatrix * mv;
      float lit = clamp(uOn * 1.6 - aU * 0.6, 0.0, 1.0);
      float tw = 0.55 + 0.45 * sin(uTime * (1.6 + aRand * 2.2) + aRand * 40.0);
      float front = mix(0.28, 1.0, smoothstep(-1.5, 1.5, wp.z));
      vA = lit * front * (0.55 + 0.45 * tw) * (1.0 - smoothstep(0.0, 0.5, uMix));
      vCore = vA;
      gl_PointSize = (${DREAMY ? '0.22 + 0.08' : '0.34 + 0.12'} * tw) * uPix * (900.0 / -mv.z);
      vColor = color;
    }`, lUni));
lights.renderOrder = 2;
group.add(lights);

/* sparks: fireworks, confetti and the sleigh's gold trail share one pool */
const FN = 2600, fPos = new Float32Array(FN * 3), fCol = new Float32Array(FN * 3), fSize = new Float32Array(FN), fAlpha = new Float32Array(FN);
const fVel = new Float32Array(FN * 3), fLife = new Float32Array(FN), fMax = new Float32Array(FN), fKind = new Uint8Array(FN);
let fNext = 0;
const fGeo = new THREE.BufferGeometry();
fGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3));
fGeo.setAttribute('color', new THREE.BufferAttribute(fCol, 3));
fGeo.setAttribute('aSize', new THREE.BufferAttribute(fSize, 1));
fGeo.setAttribute('aAlpha', new THREE.BufferAttribute(fAlpha, 1));
const sparks = new THREE.Points(fGeo, dotMat(`
    attribute float aSize; attribute float aAlpha; uniform float uPix;
    varying vec3 vColor; varying float vA, vCore;
    void main(){
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      gl_Position = projectionMatrix * mv;
      vA = aAlpha; vCore = aAlpha * 0.9;
      gl_PointSize = aSize * uPix * (900.0 / -mv.z);
      vColor = color;
    }`, { uPix: uni.uPix }));
sparks.renderOrder = 6; sparks.frustumCulled = false;
scene.add(sparks);
const FW_PAL = [['#ff7aa2', '#ffd0dc'], ['#f5c04a', '#fff0b8'], ['#8fd18a', '#e4f7c8'], ['#78c6ff', '#d6efff'], ['#c79bff', '#efe0ff'], ['#ff9a5c', '#ffe0c4']].map((p) => p.map((h) => new THREE.Color(h)));
function spark(x, y, z, vx, vy, vz, c, size, life, k) {
  const i = fNext; fNext = (fNext + 1) % FN;
  fPos.set([x, y, z], i * 3); fVel.set([vx, vy, vz], i * 3); fCol.set([c.r, c.g, c.b], i * 3);
  fSize[i] = size; fLife[i] = life; fMax[i] = life; fKind[i] = k;
  sparksLive = true; sparks.visible = true;
}
const visHalfW = (z) => Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * (camera.position.z - z) * camera.aspect;
function burst(x, y, z, n = 190) {
  const [a, b] = FW_PAL[Math.floor(Math.random() * FW_PAL.length)], c = new THREE.Color();
  for (let k = 0; k < n; k++) {
    const u = Math.random() * 2 - 1, th = Math.random() * TAU, s = Math.sqrt(1 - u * u), sp = 4 + Math.random() * 1.8;
    c.copy(a).lerp(b, Math.random() * 0.7);
    spark(x, y, z, Math.cos(th) * s * sp, u * sp + 0.6, Math.sin(th) * s * sp * 0.6, c, 0.22 + Math.random() * 0.14, 1.6 + Math.random() * 0.8, 0);
  }
  for (let k = 0; k < 24; k++) spark(x, y, z, (Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 1.2, 0, b, 0.42, 0.5, 0); // the flash
}
const pendingBursts = [];
function fireworks() {
  const hw = Math.min(5.2, visHalfW(1) - 1);
  [0, 0.35, 0.7, 1.05].forEach((d, k) => pendingBursts.push({ at: uni.uTime.value + d, x: (k % 2 ? 1 : -1) * (0.8 + Math.random() * (hw - 0.8)), y: 1.5 + Math.random() * 4, z: 0.5 + Math.random() * 2 }));
  // confetti drifting down all around
  const c = new THREE.Color();
  for (let k = 0; k < 220; k++) {
    const [a, b] = FW_PAL[k % FW_PAL.length]; c.copy(k % 3 ? a : b);
    spark((Math.random() * 2 - 1) * (hw + 1), 7 + Math.random() * 5, (Math.random() - 0.5) * 6 + 1, (Math.random() - 0.5) * 0.6, -0.8 - Math.random() * 0.8, 0, c, 0.13 + Math.random() * 0.08, 5 + Math.random() * 2, 1);
  }
  bunnyCheer();
}
let sparksLive = true;
function updateSparks(dt, time) {
  while (pendingBursts.length && pendingBursts[0].at <= time) { const p = pendingBursts.shift(); burst(p.x, p.y, p.z); }
  if (!sparksLive) return;
  let live = 0;
  for (let i = 0; i < FN; i++) {
    if (fLife[i] <= 0) { fAlpha[i] = 0; continue; }
    live++;
    fLife[i] -= dt;
    const j = i * 3, k = fKind[i];
    if (k === 0) { fVel[j + 1] -= 2.6 * dt; const d = Math.exp(-dt * 1.4); fVel[j] *= d; fVel[j + 1] *= d; fVel[j + 2] *= d; }
    else if (k === 1) { fVel[j] = Math.sin(time * 2 + i) * 0.5; }
    else { fVel[j + 1] -= 0.6 * dt; }
    fPos[j] += fVel[j] * dt; fPos[j + 1] += fVel[j + 1] * dt; fPos[j + 2] += fVel[j + 2] * dt;
    const f = fLife[i] / fMax[i];
    fAlpha[i] = k === 1 ? Math.min(1, f * 4) * 0.9 : Math.pow(f, 0.7) * (0.75 + 0.25 * Math.sin(time * 30 + i));
    if (fLife[i] <= 0) fAlpha[i] = 0;
  }
  fGeo.attributes.position.needsUpdate = true; fGeo.attributes.aAlpha.needsUpdate = true;
  fGeo.attributes.color.needsUpdate = true; fGeo.attributes.aSize.needsUpdate = true;
  sparksLive = live > 0; sparks.visible = sparksLive;
}

/* a starry night sky that fills the screen while Santa flies: drawn in screen space behind everything */
const nightUni = { uNight: { value: 0 }, uTime: uni.uTime, uPix: uni.uPix };
const nightSky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
  uniforms: nightUni, transparent: true, depthWrite: false,
  vertexShader: `varying vec2 vP; void main(){ vP = position.xy; gl_Position = vec4(position.xy, 0.99995, 1.0); }`,
  fragmentShader: `uniform float uNight; varying vec2 vP;
    void main(){
      float h = vP.y * 0.5 + 0.5;
      vec3 top = vec3(${CHINESE ? '0.05, 0.05, 0.09' : DREAMY ? '0.13, 0.07, 0.22' : '0.035, 0.05, 0.16'}), mid = vec3(${CHINESE ? '0.13, 0.10, 0.14' : DREAMY ? '0.30, 0.13, 0.34' : '0.09, 0.08, 0.25'}), low = vec3(${CHINESE ? '0.34, 0.21, 0.14' : DREAMY ? '0.62, 0.32, 0.42' : '0.24, 0.15, 0.33'});
      vec3 c = h > 0.45 ? mix(mid, top, (h - 0.45) / 0.55) : mix(low, mid, h / 0.45);
      float band = exp(-pow((vP.y - vP.x * 0.35 - 0.25) * 3.2, 2.0)) * 0.07; // a faint milky way
      gl_FragColor = vec4(c + vec3(0.55, 0.55, 0.75) * band, uNight * 0.9);
    }`,
}));
nightSky.frustumCulled = false; nightSky.renderOrder = -10; scene.add(nightSky);
const STN = 760, stScr = new Float32Array(STN * 2), stCol = new Float32Array(STN * 3), stSz = new Float32Array(STN), stR = new Float32Array(STN);
const STCOL = ['#ffffff', '#fff3cf', '#ffe08a', '#d6e6ff', '#ffd6e6'].map((h) => new THREE.Color(h));
for (let i = 0; i < STN; i++) {
  stScr.set([Math.random() * 2 - 1, 1 - Math.pow(Math.random(), 1.35) * 2], i * 2);
  const c = STCOL[i % 7 === 0 ? 2 : i % STCOL.length]; stCol.set([c.r, c.g, c.b], i * 3);
  stSz[i] = i % 23 === 0 ? 9 + Math.random() * 4 : 2 + Math.pow(Math.random(), 2.2) * 5; stR[i] = Math.random();
}
const stGeo = new THREE.BufferGeometry();
stGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(STN * 3), 3));
stGeo.setAttribute('aScr', new THREE.BufferAttribute(stScr, 2));
stGeo.setAttribute('color', new THREE.BufferAttribute(stCol, 3));
stGeo.setAttribute('aSize', new THREE.BufferAttribute(stSz, 1));
stGeo.setAttribute('aRand', new THREE.BufferAttribute(stR, 1));
const stars = new THREE.Points(stGeo, dotMat(`
    attribute vec2 aScr; attribute float aSize; attribute float aRand; uniform float uTime, uPix, uNight;
    varying vec3 vColor; varying float vA, vCore;
    void main(){
      float on = clamp(uNight * 1.6 - aRand * 0.6, 0.0, 1.0); // stars come out one by one
      float tw = 0.5 + 0.5 * sin(uTime * (1.3 + aRand * 3.2) + aRand * 60.0);
      gl_Position = vec4(aScr, 0.9999, 1.0);
      vA = on * (0.35 + 0.65 * tw); vCore = vA;
      gl_PointSize = aSize * uPix * (0.75 + 0.45 * tw);
      vColor = color;
    }`, nightUni));
stars.frustumCulled = false; stars.renderOrder = -9; scene.add(stars);
// shooting stars streaking across the night
const MTN = 4, MTD = 26, mtPos = new Float32Array(MTN * MTD * 3), mtCol = new Float32Array(MTN * MTD * 3), mtSz = new Float32Array(MTN * MTD), mtA = new Float32Array(MTN * MTD);
const meteors = Array.from({ length: MTN }, () => ({ t: 1, x: 0, y: 0, life: 1 }));
for (let i = 0; i < MTN * MTD; i++) { const k = (i % MTD) / MTD; mtCol.set([1, 0.95 - k * 0.15, 0.85 - k * 0.2], i * 3); mtSz[i] = (1 - k) * 6 + 1.5; }
const mtGeo = new THREE.BufferGeometry();
mtGeo.setAttribute('position', new THREE.BufferAttribute(mtPos, 3));
mtGeo.setAttribute('color', new THREE.BufferAttribute(mtCol, 3));
mtGeo.setAttribute('aSize', new THREE.BufferAttribute(mtSz, 1));
mtGeo.setAttribute('aAlpha', new THREE.BufferAttribute(mtA, 1));
const meteorDots = new THREE.Points(mtGeo, dotMat(`
    attribute float aSize; attribute float aAlpha; uniform float uPix;
    varying vec3 vColor; varying float vA, vCore;
    void main(){ gl_Position = vec4(position.xy, 0.9998, 1.0); vA = aAlpha; vCore = aAlpha; gl_PointSize = aSize * uPix; vColor = color; }`, { uPix: uni.uPix }));
meteorDots.frustumCulled = false; meteorDots.renderOrder = -8; scene.add(meteorDots);
let nextMeteor = 0;
function updateNight(dt, time) {
  const want = !CN2 && (fly.on || (held.on && held.fromSleigh)) ? 1 : 0; // chinese2: the silk stays as it is
  const n = nightUni.uNight;
  n.value = want ? Math.min(1, n.value + dt * 1.1) : Math.max(0, n.value - dt * 0.55);
  nightSky.visible = stars.visible = meteorDots.visible = n.value > 0.001;
  document.body.classList.toggle('night', n.value > 0.35); // keep the line under the title readable on the night sky
  if (!nightSky.visible) return;
  if (want && n.value > 0.6 && time > nextMeteor) {
    const m = meteors.find((q) => q.t >= q.life);
    if (m) { m.t = 0; m.life = 0.8 + Math.random() * 0.5; m.x = -0.2 + Math.random() * 1.3; m.y = 0.45 + Math.random() * 0.55; m.sp = 2.2 + Math.random() * 1.2; }
    nextMeteor = time + 0.5 + Math.random() * 1.1;
  }
  const ax = 1 / Math.max(0.3, camera.aspect); // same angle on screen whatever the shape of the window
  meteors.forEach((m, mi) => {
    m.t += dt;
    const f = Math.min(1, m.t / m.life), fade = Math.sin(Math.PI * f) * n.value;
    const dx = -ax, dy = -0.55, hx = m.x + dx * m.sp * m.t * 0.5, hy = m.y + dy * m.sp * m.t * 0.5;
    for (let k = 0; k < MTD; k++) {
      const i = mi * MTD + k, back = k * 0.011 * (0.4 + f);
      mtPos[i * 3] = hx - dx * back; mtPos[i * 3 + 1] = hy - dy * back;
      mtA[i] = m.t < m.life ? fade * (1 - k / MTD) : 0;
    }
  });
  mtGeo.attributes.position.needsUpdate = true; mtGeo.attributes.aAlpha.needsUpdate = true;
}

/* Santa on a reindeer sleigh, drawn on a canvas and turned into particles */
const SANTA_DREAM = { '#b67a45': '#e6c3cf', '#cf9158': '#f7e8ec', '#f0d2a8': '#fffaf7', '#e2b07c': '#fbe1e6', '#ff3d4e': '#ff7fa8', '#5b3a26': '#9a7a8e', '#e0b14a': '#f3d384', '#f3e6d4': '#ffffff', '#e2b85c': '#f3d384',
  '#d8354a': '#f39ab6', '#7a9a6a': '#c6a6ef', '#ff8fb0': '#ffc1d6', '#f5c04a': '#fbe3a0', '#78c6ff': '#bfe0ff', '#e0303f': '#ec6d88', '#3a2a22': '#8e5f73', '#fff7ee': '#ffffff', '#f6cdb4': '#fbdcc9', '#ef8a8a': '#f7a0b2' };
// Chinese version: spotted sika deer with dark antlers, a carved golden-wood sleigh, Santa in Chinese red
const SANTA_CN = { '#b67a45': '#a8703c', '#cf9158': '#c58a4e', '#f0d2a8': '#f7eddc', '#e2b07c': '#d9a774', '#ff3d4e': '#3a2a22', '#5b3a26': '#3a2a22', '#e0b14a': '#6e4a2e', '#f3e6d4': '#fffaf0',
  '#d8354a': '#c99a52', '#7a9a6a': '#b3282e', '#ff8fb0': '#f3c9c4', '#f5c04a': '#e8bf58', '#78c6ff': '#c8282e', '#e0303f': '#c4232b' };
const SMAP = CHINESE ? SANTA_CN : DREAMY ? SANTA_DREAM : null;
const sc = (h) => (SMAP && SMAP[h]) || h;
const sleighPts = (() => {
  if (silk && silk.flightArt) return []; // The album paints its own sleigh, including the approach.
  const W = 640, Hh = 260, c = document.createElement('canvas'); c.width = W; c.height = Hh; const g = c.getContext('2d');
  g.lineCap = 'round'; g.lineJoin = 'round';
  const oval = (x, y, rx, ry, col, rot = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fill(); };
  const line = (pts, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
  [[78, 0], [200, 1]].forEach(([x, k]) => { // two galloping reindeer, facing left
    const y = 128 + k * 6;
    line([[x + 30, y + 8], [x + 46, y + 30], [x + 40, y + 52]], 7, sc('#b67a45')); line([[x + 20, y + 10], [x + 26, y + 36], [x + 44, y + 50]], 7, sc('#b67a45'));
    line([[x - 24, y + 8], [x - 44, y + 28], [x - 58, y + 32]], 7, sc('#b67a45')); line([[x - 16, y + 10], [x - 30, y + 34], [x - 26, y + 52]], 7, sc('#b67a45'));
    oval(x, y, 48, 22, sc('#cf9158'), -0.08); oval(x + 4, y + 8, 34, 9, sc('#f0d2a8'), -0.08); // belly
    line([[x - 36, y - 6], [x - 50, y - 34]], 15, sc('#cf9158'));
    oval(x - 58, y - 42, 17, 12, sc('#cf9158'), -0.3); oval(x - 74, y - 38, 9, 7, sc('#e2b07c'));
    oval(x - 82, y - 37, 5.5, 5.5, k ? sc('#5b3a26') : sc('#ff3d4e'));
    line([[x - 52, y - 52], [x - 46, y - 80], [x - 58, y - 96]], 5.5, sc('#e0b14a')); line([[x - 47, y - 74], [x - 34, y - 88]], 5, sc('#e0b14a'));
    line([[x - 62, y - 54], [x - 70, y - 82], [x - 84, y - 92]], 5.5, sc('#e0b14a')); line([[x - 69, y - 76], [x - 82, y - 78]], 5, sc('#e0b14a'));
    oval(x + 48, y - 8, 8, 6, sc('#f3e6d4'));
    oval(x - 30, y - 18, 11, 6, sc('#e2b85c')); // gold collar bell
    if (CHINESE) [[-22, -8], [-6, -13], [10, -11], [26, -7], [-14, 2], [3, -1], [19, 3], [36, -3], [-30, -1]].forEach(([dx, dy]) => oval(x + dx, y + dy, 3.6, 2.8, '#fff4e2')); // sika spots
  });
  line([[60, 112], [180, 116], [300, 122], [348, 120]], 3, sc('#e2b85c')); line([[180, 116], [348, 112]], 3, sc('#e2b85c')); // reins
  // sleigh
  g.fillStyle = sc('#d8354a'); g.beginPath(); g.moveTo(344, 96); g.quadraticCurveTo(352, 182, 420, 186); g.lineTo(588, 186); g.quadraticCurveTo(606, 140, 600, 92); g.lineTo(560, 100); g.lineTo(560, 140); g.lineTo(400, 140); g.quadraticCurveTo(380, 120, 386, 96); g.closePath(); g.fill();
  line([[350, 100], [358, 170], [420, 186], [588, 186], [600, 96]], 6, sc('#e2b85c'));
  line([[330, 206], [600, 206], [624, 196], [632, 180]], 7, sc('#e2b85c')); line([[330, 206], [318, 196], [322, 184]], 7, sc('#e2b85c'));
  line([[420, 186], [416, 206]], 6, sc('#e2b85c')); line([[560, 186], [564, 206]], 6, sc('#e2b85c'));
  if (CHINESE) [[408, 164, 12], [452, 170, 11], [500, 170, 11], [548, 168, 12]].forEach(([x, y, r]) => { // carved scroll clouds on the wooden sleigh
    g.strokeStyle = '#7a4f28'; g.lineWidth = 4; g.beginPath();
    for (let a = 0; a < 9; a += 0.2) { const rr = r * (1 - a / 10); g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.8); }
    g.stroke();
  });
  // gift sack with presents poking out
  oval(560, 74, 40, 34, sc('#7a9a6a')); [[536, 40, sc('#ff8fb0')], [566, 34, sc('#f5c04a')], [590, 48, sc('#78c6ff')]].forEach(([x, y, col]) => { g.fillStyle = col; g.fillRect(x - 12, y - 12, 24, 24); });
  // Santa
  oval(478, 104, 40, 40, sc('#e0303f')); g.fillStyle = sc('#3a2a22'); g.fillRect(442, 112, 72, 9); g.fillStyle = sc('#f5c04a'); g.fillRect(470, 110, 14, 13);
  oval(478, 140, 46, 8, sc('#fff7ee'));
  line([[452, 92], [428, 58], [420, 34]], 14, sc('#e0303f')); oval(420, 28, 10, 10, sc('#fff7ee')); // waving arm
  oval(482, 56, 18, 18, sc('#f6cdb4')); oval(484, 78, 22, 17, sc('#fff7ee')); oval(470, 52, 4, 4, sc('#fff7ee'));
  oval(468, 54, 3.2, 3.2, sc('#3a2a22')); oval(474, 62, 5, 4, sc('#ef8a8a'));
  g.fillStyle = sc('#e0303f'); g.beginPath(); g.moveTo(462, 46); g.quadraticCurveTo(486, 6, 520, 24); g.quadraticCurveTo(508, 34, 504, 46); g.closePath(); g.fill();
  oval(483, 44, 24, 6, sc('#fff7ee')); oval(522, 26, 8, 8, sc('#fff7ee'));
  const d = g.getImageData(0, 0, W, Hh).data, out = [];
  for (let y = 0; y < Hh; y += 4) for (let x = 0; x < W; x += 4) {
    const jx = x + Math.floor(Math.random() * 3), jy = y + Math.floor(Math.random() * 3), o = (jy * W + jx) * 4;
    if (d[o + 3] > 140) out.push([(jx - W / 2) * 0.012, -(jy - Hh / 2) * 0.012, d[o] / 255, d[o + 1] / 255, d[o + 2] / 255]);
  }
  return out;
})();
const SN2 = sleighPts.length, sHome = new Float32Array(SN2 * 3), sFrom = new Float32Array(SN2 * 3), sP = new Float32Array(SN2 * 3), sC = new Float32Array(SN2 * 3), sSz = new Float32Array(SN2), sR = new Float32Array(SN2);
sleighPts.forEach(([x, y, r, gg, b], i) => {
  sHome.set([x, y, (Math.random() - 0.5) * 0.25], i * 3);
  const a = Math.random() * TAU, rr = 3 + Math.random() * 6;
  sFrom.set([Math.cos(a) * rr, Math.sin(a) * rr * 0.7, (Math.random() - 0.5) * 4], i * 3);
  sC.set([Math.min(1, r * 1.05), Math.min(1, gg * 1.05), Math.min(1, b * 1.05)], i * 3);
  sSz[i] = 0.085 + Math.random() * 0.05; sR[i] = Math.random();
});
const slGeo = new THREE.BufferGeometry();
slGeo.setAttribute('position', new THREE.BufferAttribute(sP, 3));
slGeo.setAttribute('color', new THREE.BufferAttribute(sC, 3));
slGeo.setAttribute('aSize', new THREE.BufferAttribute(sSz, 1));
slGeo.setAttribute('aRand', new THREE.BufferAttribute(sR, 1));
const slUni = { uPix: uni.uPix, uTime: uni.uTime, uFade: { value: 1 } };
const sleighDots = new THREE.Points(slGeo, dotMat(`
    attribute float aSize; attribute float aRand; uniform float uPix, uTime, uFade;
    varying vec3 vColor; varying float vA, vCore;
    void main(){
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      gl_Position = projectionMatrix * mv;
      float tw = 0.7 + 0.3 * sin(uTime * 5.0 + aRand * 50.0);
      vA = uFade * (0.75 + 0.25 * tw); vCore = uFade * 0.35 * tw;
      gl_PointSize = aSize * uPix * (900.0 / -mv.z);
      vColor = color;
    }`, slUni));
sleighDots.frustumCulled = false;
const sleigh = new THREE.Group(); sleigh.visible = false; sleigh.renderOrder = 7; sleigh.add(sleighDots); scene.add(sleigh);
// photo, wish card and a present dangling from the sleigh on gold threads
const hangLine = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints([
  new THREE.Vector3(0.6, -1.0, 0), new THREE.Vector3(0.6, -1.75, 0), new THREE.Vector3(2.1, -1.0, 0), new THREE.Vector3(2.1, -2.0, 0), new THREE.Vector3(3.15, -1.0, 0), new THREE.Vector3(3.15, -1.6, 0)]),
  new THREE.LineBasicMaterial({ color: 0xc7962f, transparent: true }));
sleigh.add(hangLine);
const hangPhoto = new THREE.Mesh(cardGeo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true }));
const hangWish = new THREE.Mesh(cardGeo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true }));
hangPhoto.scale.setScalar(0.75); hangPhoto.position.set(2.1, -2.5, 0.05);
hangWish.scale.setScalar(0.6); hangWish.position.set(0.6, -2.18, 0.05);
const giftColors = CN2 ? [['#f4dcd6', '#f6ecda'], ['#f7efe8', '#ead6b4'], ['#c4232b', '#f6ecda'], ['#f0cfcb', '#f6ecda'], ['#f7e6dc', '#e2c79a'], ['#efd2d0', '#fbf3e6']] : CHINESE ? [['#c4232b', '#e8bf58'], ['#f4dcd6', '#f6ecda'], ['#a51d24', '#f6ecda'], ['#f0cfcb', '#e8bf58'], ['#8e1f24', '#e8bf58'], ['#f7e6dc', '#c4232b']] : [['#ef7f9f', '#f5c04a'], ['#7fb37a', '#ef7f9f'], ['#f2b84b', '#d8354a'], ['#7cb8e8', '#fff1c9'], ['#b48be0', '#f5c04a'], ['#ff9a6a', '#7fb37a']];
const giftTex = (silk ? giftColors.slice(0, 4) : giftColors).map(([body, rib], k) => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
  if (CN2) { const red = body === '#c4232b'; cnGift(g, 40, 100, 158, 140, body, red ? '#80161b' : '#d2b2ad', rib, red ? '#bfa676' : '#c2a77c', red ? 'gold' : 'lace', 700 + k); return new THREE.CanvasTexture(c); }
  if (CHINESE) { const red = k % 2 === 0; cnBox(g, 46, 96, 164, 148, body, red ? '#6e0f15' : '#cfaea8', red ? '#f0cc6a' : '#c8202a', red ? '#9a6a1f' : '#7a0f15', red ? 'gold' : 'blossom', 700 + k); return new THREE.CanvasTexture(c); }
  wash(g, 128, 236, 96, 12, '#d9a7b4', { seed: 600 + k, alpha: 0.3, light: 0, edge: 0 });
  wcBox(g, 48, 82, 160, 148, body, rib, 610 + k * 3);
  grain(g, 256, 256, 620 + k);
  return new THREE.CanvasTexture(c);
});
/* Artwork is a same-origin transparent sprite sheet. Only the four parcel
   illustrations are used, never a screenshot or a visitor's personal photos. */
if (silk) {
  const atlas = new Image();
  atlas.onload = () => {
    const cellW = Math.floor(atlas.naturalWidth / 2);
    const cellH = Math.floor(atlas.naturalHeight / 2);
    if (cellW < 100 || cellH < 100) return;
    const tile = document.createElement('canvas');
    tile.width = cellW; tile.height = cellH;
    const ctx = tile.getContext('2d', { willReadFrequently: true });
    [0, 3, 1, 2].forEach((cell, idx) => {
      const sx = (cell % 2) * cellW, sy = Math.floor(cell / 2) * cellH;
      ctx.clearRect(0, 0, cellW, cellH);
      ctx.drawImage(atlas, sx, sy, cellW, cellH, 0, 0, cellW, cellH);
      const rgba = ctx.getImageData(0, 0, cellW, cellH).data;
      let x0 = cellW, y0 = cellH, x1 = 0, y1 = 0;
      for (let y = 0; y < cellH; y++) for (let x = 0; x < cellW; x++) {
        if (rgba[(y * cellW + x) * 4 + 3] > 36) {
          x0 = Math.min(x0,x); y0 = Math.min(y0,y); x1 = Math.max(x1,x); y1 = Math.max(y1,y);
        }
      }
      const sw = x1 - x0 + 1, sh = y1 - y0 + 1;
      if (sw < 25 || sh < 25) return;
      const art = document.createElement('canvas');
      art.width = art.height = 512;
      const pen = art.getContext('2d');
      const s = Math.min(348 / sw, 346 / sh);
      const w = sw * s, h = sh * s;
      pen.imageSmoothingQuality = 'high';
      pen.drawImage(tile, x0, y0, sw, sh, (512 - w) / 2, 478 - h, w, h);
      giftTex[idx].image = art;
      giftTex[idx].needsUpdate = true;
    });
  };
  atlas.src = 'sleigh-parcels-reference.webp?v=1217b';
}
const hangGift = new THREE.Sprite(new THREE.SpriteMaterial({ map: giftTex[0], transparent: true }));
hangGift.center.set(0.5, 0.9); hangGift.scale.setScalar(0.85); hangGift.position.set(3.15, -1.55, 0.05);
sleigh.add(hangPhoto, hangWish, hangGift);
const fly = { on: false, t: 0, dropped: 0, sc: 1, xs: 0 };
const FLY_T = 7.4, FLY_IN = 1.2;
function refreshHangCards() {
  [[hangPhoto, 0], [hangWish, userImgs.length ? 1 : 3]].forEach(([m, i]) => {
    const draw = i < userImgs.length ? drawImage(userImgs[i]) : drawWish(i - userImgs.length);
    if (m.material.map) m.material.map.dispose();
    m.material.map = cardTexture(draw); m.material.needsUpdate = true;
  });
}
async function santa() {
  if (fly.on) return fireworks();
  const art = silk && silk.flightArt;
  if (art && (!art.complete || !art.naturalWidth)) {
    if (fly.waiting) return;
    fly.waiting = true;
    try {
      if (art.complete) art.src = art.src;
      await art.decode();
    } catch {
      toast(lang === 'zh' ? '雪橇暂时未能载入，请再试一次。' : 'The sleigh could not load. Tap to try again.');
      return;
    } finally { fly.waiting = false; }
  }
  refreshHangCards();
  const hw = visHalfW(4);
  fly.on = true; fly.t = 0; fly.dropped = 0;
  fly.sc = Math.min(1, (hw * 1.5) / 8); fly.xs = hw * 0.55;
  hangPhoto.visible = true;
  sleigh.visible = true; bunnyCheer();
}
function sleighAt(u) { // u: 0..1, out of the sky far behind on the right, swooping past the front of the tree, up and away on the left
  if (silk && silk.flightAt) return silk.flightAt(u);
  const hw = visHalfW(4), v = 1 - u;
  const P = [[hw * 1.05, 6.2, -7], [hw * 0.15, -3.4, 11], [-(hw + 6.5 * fly.sc), 5.2, 3]];
  return [0, 1, 2].map((k) => v * v * P[0][k] + 2 * v * u * P[1][k] + u * u * P[2][k]);
}
const tmpW = new THREE.Vector3();
const STDUST = (CHINESE ? ['#ffe2a0', '#fff6e0', '#ffc27a', '#ffb0a0'] : DREAMY ? ['#fff1c4', '#ffffff', '#d8c8ff', '#ffc4dc'] : ['#ffe9a8', '#ffffff', '#cfe3ff', '#ffc4dc']).map((h) => new THREE.Color(h));
function updateSleigh(dt, time) {
  if (!fly.on) return;
  fly.t += dt;
  const as = Math.min(1, fly.t / 1.1), ae = ease(as); // stars far up in the sky gather into Santa first
  const u = Math.max(0, (fly.t - FLY_IN) / (FLY_T - FLY_IN)), ue = u * u * (3 - 2 * u) * 0.35 + u * 0.65;
  const [x, y, z] = sleighAt(Math.min(1, ue));
  sleigh.position.set(x, y + Math.sin(time * 6) * 0.08, z);
  sleigh.scale.setScalar(fly.sc);
  const [x2, y2] = sleighAt(Math.min(1, ue + 0.02));
  const pitch = Math.atan2(y2 - y, x - x2 + 1e-4); // nose up while climbing, down while swooping
  const tilt = silk && silk.flightArt ? Math.max(-.21, Math.min(.21, pitch * .32)) : Math.max(-.42, Math.min(.42, pitch * .7));
  sleigh.rotation.z = tilt + Math.sin(time * 3) * 0.03;
  for (let i = 0; i < SN2; i++) {
    const j = i * 3;
    const lag = ease(Math.min(1, Math.max(0, as * 1.4 - sR[i] * 0.4)));
    sP[j] = sFrom[j] + (sHome[j] - sFrom[j]) * lag + (u > 0 ? Math.sin(time * 9 + i) * 0.015 : 0);
    sP[j + 1] = sFrom[j + 1] + (sHome[j + 1] - sFrom[j + 1]) * lag;
    sP[j + 2] = sFrom[j + 2] + (sHome[j + 2] - sFrom[j + 2]) * lag;
  }
  slGeo.attributes.position.needsUpdate = true;
  const hangOn = ease(Math.min(1, Math.max(0, (fly.t - 0.9) / 0.5)));
  hangLine.material.opacity = hangPhoto.material.opacity = hangWish.material.opacity = hangGift.material.opacity = hangOn;
  hangPhoto.rotation.z = Math.sin(time * 3.1) * 0.12; hangWish.rotation.z = Math.sin(time * 2.7 + 1) * 0.14;
  slUni.uFade.value = u > 0.93 ? Math.max(0, 1 - (u - 0.93) / 0.07) : 1;
  // a trail of gold dust behind the sleigh
  if (fly.t > 0.6 && u < 0.97) {
    sleigh.updateMatrixWorld();
    const trail = silk && silk.flightArt
      ? [[3.5, -.76, 2], [.6, -.95, 1], [-1.65, .81, 1], [-.23, -1.04, 1]]
      : [[3.6, -0.95, 5], [0.6, -0.95, 3], [-2.6, -0.65, 2], [-1.2, -0.6, 2]];
    trail.forEach(([lx, ly, n]) => {
      tmpW.set(lx, ly, 0); sleigh.localToWorld(tmpW);
      for (let k = 0; k < n; k++) {
        const r = Math.random(), c = r < 0.45 ? STDUST[0] : r < 0.75 ? STDUST[1] : r < 0.9 ? STDUST[2] : STDUST[3];
        const big = Math.random() < 0.12;
        spark(tmpW.x + (Math.random() - 0.5) * 0.5, tmpW.y + (Math.random() - 0.5) * 0.4, tmpW.z, (Math.random() - 0.5) * 0.5, -0.15 - Math.random() * 0.35, 0, c, big ? 0.3 : 0.09 + Math.random() * 0.09, 1.4 + Math.random() * 1.1, 2);
      }
    });
  }
  // drop presents onto the ground in front of the tree
  [0.4, 0.5, 0.6].forEach((d, k) => { if (fly.dropped === k && u >= d) { fly.dropped++; dropGift(x + 0.5 * fly.sc, y - 1 * fly.sc, z); } });
  if (u >= 1) { fly.on = false; sleigh.visible = false; }
}

/* colourful presents on the ground; tap or pinch one and a friend pops out */
const lambTex = drawLamb();
function paintSilkReveal(kind) {
  const c = document.createElement('canvas');
  c.width = 320; c.height = 320;
  const g = c.getContext('2d');
  const oval = (x,y,rx,ry,color,a=0) => {g.beginPath();g.ellipse(x,y,rx,ry,a,0,Math.PI*2);g.fillStyle=color;g.fill();};
  const shape = (data,color,stroke='#6c4b39',width=1.4) => {
    const p=new Path2D(data);g.fillStyle=color;g.fill(p);g.strokeStyle=stroke;g.lineWidth=width;g.lineJoin='round';g.stroke(p);
  };
  const line = (data,color,width=1.4) => {g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.stroke(new Path2D(data));};
  const halo=g.createRadialGradient(159,149,34,159,149,153);
  halo.addColorStop(0,'#f7e6c8ec');halo.addColorStop(.78,'#e7c499b3');halo.addColorStop(1,'#e2c19700');
  g.fillStyle=halo;g.fillRect(0,0,320,320);
  if (kind===0) {
    for(let i=0;i<7;i++) {
      const x=68+i*10;line(`M${x} 252 Q${x-33+i*8} 198 ${x+9} ${130+i*17}`,'#617866',2);
      oval(x+9,130+i*17,7,3,i%2?'#b58b9b':'#ebc1bd',-.55);
    }
    for(const [x,y,a] of [[123,195,0],[212,228,1]]) {
      const fur=a?'#d6a181':'#f5e7d3', edge=a?'#9c6f58':'#9b7c64';
      g.save();g.translate(x,y);
      line('M19 35 Q61 31 54 4',edge,10);line('M19 34 Q61 29 54 4',fur,7);
      shape('M-24 35 Q-24 13 -12 1 Q-25-12 -20-36 L-8-24 Q3-28 14-23 L25-36 Q29-15 20-8 Q25 5 15 11 Q30 32 38 37 L22 41 L-21 41Z',fur,edge);
      oval(-8,-14,2,3,'#4e453a',-.1);oval(11,-14,2,3,'#4e453a',-.1);oval(3,-8,3,2,'#b78276');oval(-16,39,8,4,fur);g.restore();
    }
    for(const [x,y,k] of [[160,110,1],[218,79,.72]]) {g.save();g.translate(x,y);g.scale(k,k);shape('M0 2 Q-25-29-32-12 Q-31 10-5 9 Q-23 27-10 24 Q0 18 0 6 Q11 24 21 20 Q28 7 6 4 Q27-1 23-15 Q18-25 0 2Z','#e4b9ae','#936d60');line('M0 15 Q0 1 4-4 M2 0 L-2-9 M3-2 L10-10','#7c594c');g.restore();}
  } else if(kind===1) {
    oval(160,183,111,63,'#a9b7a59c');
    for(const [x,y,theta] of [[107,154,-.52],[203,196,2.77],[178,127,.45]]) {g.save();g.translate(x,y);g.rotate(theta);
      shape('M-32 0 Q-51-19-66-12 L-52 0 -65 14 Q-50 17-32 2 Q-10 20 18 12 Q42 7 40-1 Q37-14 17-15 Q-10-17-32 0Z','#f7dfc0','#9e6b52');
      shape('M-31 0 Q-27 14-9 15 Q1 8-3-8 Q-13-16-24-9Z','#bc402c','#be573f',.7);
      shape('M9-15 Q24-17 33-10 Q29 2 13 1 Q4-6 9-15Z','#ba4931','#bf5b44',.7);oval(30,-2,2.1,2.1,'#6c4234');g.restore();}
    line('M49 175 Q72 167 95 171 M224 159 Q258 165 269 177 M69 213 Q89 225 117 229 M188 239 Q221 236 250 223','#f2e4ce',2);
  } else {
    for(const [x,y,theta] of [[83,198,-.35],[222,202,.34]]){g.save();g.translate(x,y);g.rotate(theta);shape('M-30-43L30-43 31 43H-31Z','#a73726','#743325',2);shape('M-30-43H30L23-28Q0-15-23-28Z','#ba4831','#d1a258',1.4);oval(0,2,13,13,'#d6ad62');oval(0,2,10,10,'#b7442c');g.restore();}
    shape('M130 146 Q125 127 119 110 Q155 99 188 111 Q182 129 175 146 Q216 170 205 213 Q203 244 154 244 Q105 242 102 214 Q96 175 130 146Z','#ac3928','#783e29',2);
    line('M129 144Q156 152 175 144 M175 145Q204 139 209 159 Q206 176 184 163 M183 149Q197 175 188 195','#d6ab5b',3);
    oval(154,193,26,26,'#dcb76f');oval(154,193,22,22,'#b13e2a');g.font=EN_PAGE?'24px '+EN_PAGE.script:'27px "Tree Kai",serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#f1d79f';g.fillText(EN_PAGE?EN_PAGE.painting.seal:'福',154,194);
  }
  return new THREE.CanvasTexture(c);
}
const silkReveals = silk ? [0,1,2].map(paintSilkReveal) : null;
if (silkReveals) {
  const atlas = new Image();
  atlas.onload = () => {
    const cell = atlas.naturalHeight;
    if (!cell || atlas.naturalWidth !== cell * silkReveals.length) return;
    silkReveals.forEach((texture, i) => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = cell;
      canvas.getContext('2d').drawImage(atlas, i * cell, 0, cell, cell, 0, 0, cell, cell);
      texture.image = canvas;
      texture.needsUpdate = true;
    });
  };
  atlas.src = 'gift-gongbi-reveals.webp?v=1217a';
}
const POPS = [() => bunnyTex.cheer, () => bearTex.cheer, () => lambTex];
const gifts = [];
let giftN = 0;
function dropGift(x, y, z) {
  const hw = Math.min(3.4, visHalfW(3.4) - 1.6);
  const slots = DREAMY ? [-0.62, 0.62, -0.4, 0.4].map((f) => Math.sign(f) * Math.max(1.2, Math.abs(f) * hw * 1.1)) // keep the trunk in view
    : (silk ? [-0.64, -0.32, 0, 0.27] : [-0.62, 0.62, 0, -0.31, 0.31]).map((f) => f * hw * 1.1);
  const used = gifts.filter((g) => !g.open).map((g) => g.tx);
  let tx = slots.find((s) => !used.some((u) => Math.abs(u - s) < 0.5));
  if (tx === undefined) tx = (Math.random() - 0.5) * hw * 2;
  while (gifts.filter((g) => !g.open).length >= 4) { const old = gifts.find((g) => !g.open); old.open = true; old.t = 99; }
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: giftTex[(giftN + 1) % giftTex.length], transparent: true, depthTest: false }));
  sp.center.set(0.5, 0.05); sp.renderOrder = 6; scene.add(sp);
  const pop = new THREE.Sprite(new THREE.SpriteMaterial({ map: silkReveals ? silkReveals[giftN % silkReveals.length] : POPS[giftN % POPS.length](), transparent: true, depthTest: false }));
  pop.center.set(0.5, 0.04); pop.renderOrder = 6; pop.visible = false; scene.add(pop);
  giftN++;
  gifts.push({ sp, pop, x, y, z, tx, ty: BASE + 0.05, tz: 3.4, vy: 0, landed: false, open: false, t: 0, sc: 1.35 + Math.random() * 0.2 });
}
function openGiftBox(gb) {
  if (gb.open || !gb.landed) return;
  if (silk) gifts.forEach((g) => { if (g.open) g.t = Math.max(g.t, 4.85); });
  gb.open = true; gb.t = 0; gb.pop.visible = true;
  burst(gb.tx, gb.ty + 0.8, gb.tz, 70);
  bunnyCheer();
}
function giftAt(nx, ny, maxD) {
  let best = null, bd = maxD;
  gifts.forEach((gb) => {
    if (gb.open || !gb.landed) return;
    tmpV.set(gb.tx, gb.ty + 0.55 * gb.sc, gb.tz).project(camera);
    const d = Math.hypot(tmpV.x - nx, (tmpV.y - ny) * 0.8);
    if (d < bd) { bd = d; best = gb; }
  });
  return best;
}
function updateGifts(dt, time) {
  for (let k = gifts.length - 1; k >= 0; k--) {
    const gb = gifts[k];
    if (!gb.landed) { // fall with a little bounce
      gb.vy -= 14 * dt; gb.y += gb.vy * dt; gb.x += (gb.tx - gb.x) * Math.min(1, dt * 2.5); gb.z += (gb.tz - gb.z) * Math.min(1, dt * 2.5);
      if (gb.y <= gb.ty) { gb.y = gb.ty; if (gb.vy < -3) gb.vy *= -0.35; else { gb.vy = 0; gb.landed = true; gb.x = gb.tx; gb.z = gb.tz; } }
      gb.sp.position.set(gb.x, gb.y, gb.z); gb.sp.scale.setScalar(gb.sc);
      gb.sp.material.rotation = Math.sin(time * 8 + k) * 0.15;
      continue;
    }
    if (!gb.open) {
      const wob = Math.sin(time * 2.2 + k * 1.7);
      gb.sp.position.set(gb.tx, gb.ty, gb.tz); gb.sp.material.rotation = wob * 0.04;
      gb.sp.scale.set(gb.sc * (1 + Math.max(0, wob - 0.85) * 0.4), gb.sc * (1 - Math.max(0, wob - 0.85) * 0.3), 1);
      continue;
    }
    gb.t += dt;
    const t = gb.t;
    const jig = t < 0.3 ? Math.sin(t * 60) * 0.12 : 0;
    gb.sp.material.rotation = jig; gb.sp.material.opacity = 1 - Math.min(1, Math.max(0, (t - 0.3) / 0.5));
    const up = ease(Math.min(1, Math.max(0, (t - 0.2) / (silk ? 0.72 : 0.5))));
    const fadeAt = silk ? 4.3 : 3.0, fadeFor = silk ? 0.72 : 0.5;
    const out = ease(Math.min(1, Math.max(0, (t - fadeAt) / fadeFor)));
    const hop = silk ? Math.sin(t * 1.8) * 0.07 * up : Math.abs(Math.sin((t - 0.2) * 3.2)) * 0.35 * (t > 0.7 ? 1 : 0);
    const z = gb.tz + 0.1;
    const maxW = visHalfW(z);
    const size = silk ? Math.min(3.25, maxW * 0.92) : 2.5;
    const xBound = Math.max(0, Math.min(maxW * 0.40, maxW - size * 0.66));
    const x = silk ? THREE.MathUtils.lerp(gb.tx, THREE.MathUtils.clamp(gb.tx, -xBound, xBound), up) : gb.tx;
    const s = up * (silk ? 1 - out * 0.08 : 1 - out) * size;
    gb.pop.position.set(x, gb.ty + up * (silk ? 1.12 : 0.8) + hop, z);
    gb.pop.scale.set(s * (silk ? 1 : 0.8), s, 1);
    gb.pop.material.opacity = silk ? up * (1 - out) : 1;
    gb.pop.material.rotation = Math.sin(t * (silk ? 1.6 : 4)) * (silk ? 0.016 : 0.08);
    if (t > fadeAt + fadeFor + 0.1) { scene.remove(gb.sp, gb.pop); gb.sp.material.dispose(); gb.pop.material.dispose(); gifts.splice(k, 1); }
  }
}

/* a held photo or card: stopped with a wave and brought to the front */
const held = { m: null, from: new THREE.Vector3(), g: 0, on: false, base: 0.75 };
function holdHanging() {
  if (!fly.on || !hangPhoto.visible || hangPhoto.material.opacity < 0.5) return false;
  const m = new THREE.Mesh(cardGeo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, map: hangPhoto.material.map, transparent: true, depthTest: false }));
  m.renderOrder = 11; scene.add(m);
  hangPhoto.getWorldPosition(held.from);
  held.m = m; held.g = 0; held.on = true; held.base = 0.75 * fly.sc; held.fromSleigh = true;
  hangPhoto.visible = false;
  bunnyCheer();
  return true;
}
function updateHeld(dt) {
  if (!held.m) return;
  held.g += ((held.on ? 1 : 0) - held.g) * Math.min(1, dt * 5);
  const e = ease(Math.min(1, held.g));
  held.m.position.lerpVectors(held.from, front, e);
  held.m.quaternion.copy(camera.quaternion);
  held.m.scale.setScalar(held.base + (2.45 - held.base) * e);
  held.m.material.opacity = held.on ? 1 : Math.min(1, held.g * 2);
  if (!held.on && held.g < 0.03) { scene.remove(held.m); held.m.material.dispose(); held.m = null; }
}

/* fireworks and Santa take turns: the bloom gesture or a tap on empty space */
let celebrateN = 0;
function celebrate() {
  if (!intro.opened || uni.uIntro.value < 0.9) return;
  if (celebrateN++ % 2 === 0) fireworks(); else santa();
}
function updateExtras(dt, time, intro01) {
  lUni.uOn.value = ease(Math.min(1, Math.max(0, intro01 * 1.4 - 0.4)));
  updateSparks(dt, time);
  updateSleigh(dt, time);
  updateNight(dt, time);
  updateGifts(dt, time);
  updateHeld(dt);
}

/* ---------- render loop ---------- */
const clock = new THREE.Clock();
const ease = (x) => x * x * (3 - 2 * x);
function frame() {
  const rawDt = clock.getDelta(), dt = Math.min(rawDt, silk ? 0.085 : 0.05), time = clock.elapsedTime;
  adaptRes(rawDt, time);
  uni.uTime.value = time;
  mix += Math.sign(target - mix) * Math.min(Math.abs(target - mix), dt / 1.5);
  uni.uMix.value = mix;
  if (!dragging) spin += (spinVel * (1 - mix * 0.6) + spinBoost) * dt;
  spinBoost *= Math.exp(-dt * 1.1);
  group.rotation.y = spin;
  if (intro.opened) intro.t += dt;
  if (!silk && intro.opened && !intro.santa && intro.t > 0.7) { intro.santa = true; santa(); } // Santa comes out right at the start
  const it = intro.t, intro01 = Math.min(1, Math.max(0, (it - 0.3) / 2.2));
  uni.uIntro.value = intro01;
  if (gift.visible) {
    gift.rotation.y = time * 0.5 * (1 - Math.min(1, it));
    gift.position.y = -1.4 + Math.sin(time * 1.6) * 0.08;
    const lo = ease(Math.min(1, it / 0.8));
    giftLid.position.y = 1.37 + lo * 3.4; giftLid.rotation.set(-lo * 1.1, 0, lo * 0.5);
    const fade = 1 - Math.min(1, Math.max(0, (it - 0.5) / 0.7));
    lidMesh.material.opacity = bow.material.opacity = Math.min(1, fade * 1.6);
    giftBody.material.opacity = fade; giftGlow.material.opacity = 0.4 * fade;
    giftBody.scale.setScalar(1 - (1 - fade) * 0.4);
    if (it > 1.4) gift.visible = false;
  }
  if (silk) silk.compose(camera, group, mix);
  else updateBase(intro01, mix);
  const em = ease(Math.min(1, mix));
  star.position.set(0, (BASE + H + 0.35) * (1 - em), 0);
  star.scale.setScalar((CHINESE ? 1.35 : 1) * (1.7 + em * 1.6 + Math.sin(time * 2) * 0.08) * ease(Math.min(1, Math.max(0, intro01 * 1.6 - 0.6))));
  group.updateMatrixWorld();
  const frontD = silk ? Math.max(7.5, 5.4 / camera.aspect) : 7.5;
  front.set(0, 0.1, camera.position.z - frontD);
  if (silk) {
    front.set(0, 0, 0).unproject(camera).sub(camera.position).normalize();
    front.multiplyScalar(frontD / -front.z).add(camera.position);
  }
  cards.forEach((c, i) => {
    c.g += ((c === grabbed ? 1 : 0) - c.g) * Math.min(1, dt * 6);
    const ce = ease(Math.min(1, Math.max(0, mix * 1.3 - (i / CN) * 0.3)));
    if (silk) {
      // A shallow spiral keeps the cards within reach on portrait screens.
      const a = i * 2.39996 + time * (silk.reduce ? 0 : .026), rad = .13 + .76 * Math.sqrt(i / CN);
      const ux = Math.min(9, visHalfW(0) * .93);
      c.galP.set(ux * rad * Math.cos(a), 6.4 * rad * Math.sin(a), Math.sin(i * 3.2) * 1.2);
      c.galP.applyAxisAngle(tmpV.set(0,1,0), -spin);
    }
    c.local.lerpVectors(c.treeP, c.galP, ce);
    c.local.y += Math.sin(time * 0.8 + i) * 0.06 * ce;
    c.world.copy(c.local).applyMatrix4(group.matrixWorld);
    c.m.position.lerpVectors(c.world, front, c.g);
    c.m.quaternion.copy(camera.quaternion);
    c.m.rotateZ(c.roll * (1 - c.g));
    const s = ((0.5 + ce * (silk && camera.aspect < .67 ? .19 : .45)) * (1 - c.g) + 2.45 * c.g) * ease(Math.min(1, Math.max(0, intro01 * 1.8 - 0.8 + (i / CN) * 0.2)));
    c.m.scale.setScalar(s);
  });
  if (!silk) updateFriends(dt, time, intro01, mix);
  updateExtras(dt, time, intro01);
  if (!silk) drawDeco(time);
  if (hand.active) trackHands();
  if (silk) {
    silk.render({scene, camera, spin, mix, time, gal, theme, cards, photoCount: userImgs.length,
      opening: silk.reduce || !intro.opened ? 1 : Math.min(1, .32 + it * .58),
      sleigh, fly, hangPhoto, hangGift, hangWish, held, gifts, sparks,
      night: nightUni.uNight.value, mtPos, mtA});
  } else renderer.render(scene, camera);
  if (rec.mr) drawComposite();
  requestAnimationFrame(frame);
}

/* ---------- mouse, touch, keyboard ---------- */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
let down = null, lastTap = 0, tapTimer = 0;
stage.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, spin, moved: false }; stage.setPointerCapture(e.pointerId); });
stage.addEventListener('pointermove', (e) => {
  if (!down) return;
  const dx = e.clientX - down.x;
  if (Math.abs(dx) > 6) { down.moved = true; dragging = true; spin = down.spin + dx * 0.008; }
});
if (silk) stage.addEventListener('pointercancel', () => { down = null; dragging = false; });
stage.addEventListener('pointerup', (e) => {
  if (!down) return;
  const moved = down.moved; down = null; dragging = false;
  if (silk && window.Gongbi.dismiss()) return;
  if (moved) return;
  if (!intro.opened) { openGift(); return; }
  if (grabbed || held.on) { release(); return; }
  ndc.set((e.clientX / stage.clientWidth) * 2 - 1, -(e.clientY / stage.clientHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const gb = giftAt(ndc.x, ndc.y, 0.16);
  if (gb) { openGiftBox(gb); return; }
  if (fly.on && hangPhoto.visible && ray.intersectObject(hangPhoto)[0] && holdHanging()) return;
  const hit = ray.intersectObjects(cards.map((c) => c.m).filter(m => !silk || m.visible))[0];
  const card = hit ? cards.find((c) => c.m === hit.object) : nearestCard(ndc.x, ndc.y, 0.08);
  if (card) { grab(card); return; }
  const now = performance.now();
  if (now - lastTap < 350) { clearTimeout(tapTimer); setScatter(target < 0.5); lastTap = 0; }
  else { lastTap = now; clearTimeout(tapTimer); tapTimer = setTimeout(celebrate, 360); } // a single tap: fireworks, then Santa
});
window.addEventListener('keydown', (e) => {
  if (e.target.closest && e.target.closest('input')) return;
  if (silk && e.code === 'Space' && e.target.closest && e.target.closest('button,a')) return;
  if (e.code === 'Space') { e.preventDefault(); setScatter(target < 0.5); }
  if (e.key === 'Escape') { release(); closeSheets(); }
  if (!intro.opened) return;
  if (e.key === 'f' || e.key === 'F') fireworks();
  if (e.key === 's' || e.key === 'S') santa();
});

/* ---------- hand tracking ---------- */
const hand = { active: false, landmarker: null, stream: null, lastT: -1, open: 0, fist: 0, peace: 0, peaceUsed: false, pinchOn: false, pinchT: 0, pinchOut: 0, trail: [], waveCool: 0, bunch: 0, bunchT: 0, bunchSeen: 0, bloomHold: false };
function onWave(dir) {
  if (silk && !$('#letter').hidden) { $('#letter').click(); return; }
  if (!intro.opened) { openGift(); return; }
  if (held.on || grabbed) { release(); return; }
  if (fly.on && holdHanging()) return; // stop the photo hanging from Santa's sleigh
  if (mix > 0.5) { const c = nearestCard(0, 0.1, 0.9); if (c) { grab(c); return; } }
  spinBoost = dir * 5; bunnyCheer();
}
const video = $('#video'), overlay = $('#overlay'), octx = overlay.getContext('2d'), cursor = $('#cursor');
let lastStatus = null;
const status = (s) => { if (s !== lastStatus) { lastStatus = s; $('#status').textContent = s; } };
const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

async function startHands() {
  if (hand.active) return stopHands();
  if (hand.starting) return;
  hand.starting = true;
  $('#cam').disabled = true;
  try { await enableHands(); } finally { hand.starting = false; $('#cam').disabled = false; }
}
async function enableHands() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { toast(t('camBlocked')); return; }
  status(t('starting'));
  try {
    hand.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false });
  } catch (e) {
    status('');
    toast(e && (e.name === 'NotAllowedError' || e.name === 'SecurityError') && window.self !== window.top ? t('camBlocked') : t('camFail'));
    return;
  }
  video.srcObject = hand.stream; await video.play().catch(() => {});
  $('#preview').hidden = false;
  if (!hand.landmarker) {
    status(t('loading'));
    let stage = 'import';
    try {
      const base = new URL('vendor/', location.href).href;
      const vision = await import(base + 'mediapipe/vision_bundle.js');
      stage = 'wasm';
      const files = await vision.FilesetResolver.forVisionTasks(base + 'mediapipe/wasm');
      stage = 'model';
      const opts = (delegate) => ({ baseOptions: { modelAssetPath: base + 'hand_landmarker.task', delegate }, runningMode: 'VIDEO', numHands: 1, minHandDetectionConfidence: 0.6, minTrackingConfidence: 0.5 });
      const preferCPU = /Android|iPhone|iPad|MicroMessenger/i.test(navigator.userAgent);
      hand.landmarker = preferCPU ? await vision.HandLandmarker.createFromOptions(files, opts('CPU')) : await vision.HandLandmarker.createFromOptions(files, opts('GPU')).catch(() => vision.HandLandmarker.createFromOptions(files, opts('CPU')));
      face.vision = vision; face.files = files; face.base = base;
    } catch (e) {
      console.error(e); status(''); toast(t('modelFail') + ' [' + stage + ']'); stopHands(); return;
    }
  }
  hand.active = true;
  loadFace();
  $('#cam').classList.add('on'); $('#cam').textContent = t('camOn');
  status(t('tracking'));
}
function stopHands() {
  hand.active = false;
  if (hand.stream) hand.stream.getTracks().forEach((tr) => tr.stop());
  hand.stream = null; video.srcObject = null;
  $('#preview').hidden = true; cursor.hidden = true; hand.lastLm = []; face.lm = null; XBeauty.ready = false;
  $('#cam').classList.remove('on'); $('#cam').textContent = t('cam');
  status('');
}
function classify(lm) {
  const s = D(lm[0], lm[9]) || 1e-3;
  const up = [[8, 6], [12, 10], [16, 14], [20, 18]].map(([tip, pip]) => D(lm[0], lm[tip]) > D(lm[0], lm[pip]) * 1.08);
  const ext = up.filter(Boolean).length;
  const pinch = D(lm[4], lm[8]) / s;
  // peace sign: index + middle up and spread apart, ring + pinky folded
  const peace = up[0] && up[1] && !up[2] && !up[3] && D(lm[8], lm[12]) / s > 0.3;
  // all fingertips gathered at the thumb, like a closed flower bud
  // a fist also has every tip near the thumb, but its fingers are curled back to the palm:
  // in a bud the middle finger still reaches out past its knuckle
  const bunched = [8, 12, 16, 20].every((k) => D(lm[k], lm[4]) / s < 0.5) && D(lm[0], lm[12]) > D(lm[0], lm[9]) * 1.15;
  // a grab pinch: thumb meets the index tip out in front of the hand, any way the other fingers rest.
  // in a fist the index tip curls back into the palm (no further from the wrist than its knuckle),
  // and in a closing bud the middle tip is at the thumb too, so neither counts
  const midFar = D(lm[12], lm[4]) / s > 0.35 && D(lm[0], lm[8]) > D(lm[0], lm[5]) * 1.1;
  return { ext, pinch, peace, bunched, midFar, size: s, px: lm[9].x, x: (lm[4].x + lm[8].x) / 2, y: (lm[4].y + lm[8].y) / 2 };
}
const toNdc = (x, y) => [Math.max(-1, Math.min(1, -(x - 0.5) * 2.4)), Math.max(-1, Math.min(1, -(y - 0.5) * 2.4))];
function trackHands() {
  if (video.readyState < 2 || video.currentTime === hand.lastT) return;
  hand.lastT = video.currentTime;
  const tNow = performance.now(); if (hand.lastRun) { const gap = Math.min(1500, tNow - hand.lastRun); hand.dt = (hand.dt || 33) * 0.8 + gap * 0.2; hand.gapMax = Math.max(gap, (hand.gapMax || 0) * 0.97); } hand.lastRun = tNow;
  const res = hand.landmarker.detectForVideo(video, performance.now());
  const hands = res.landmarks || [];
  hand.lastLm = hands;
  if (beautyOn()) beautyFrame();
  drawPreview(hands);
  const info = hands.map(classify);
  const now = performance.now();
  let anyOpen = false, anyFist = false, anyPeace = false, anyBunch = false, pinchHand = null;
  info.forEach((h) => {
    if (h.bunched && !hand.pinchOn) anyBunch = true;
    else if (h.pinch < (hand.pinchOn ? 0.6 : 0.42) && (hand.pinchOn || h.midFar)) { if (!pinchHand || h.pinch < pinchHand.pinch) pinchHand = h; }
    else if (h.peace && h.pinch > 0.5) anyPeace = true;
    // open hand: four fingers out, or three with the thumb spread wide (a tilted phone often hides one finger)
    else if ((h.ext >= 4 && h.pinch > 0.45) || (h.ext === 3 && h.pinch > 0.7)) anyOpen = true;
    else if (h.ext === 0) anyFist = true;
  });
  status(`${t('tracking')} · ${t('hands')(hands.length)}${anyOpen ? ' · ✋' : anyFist ? ' · ✊' : anyPeace ? ' · ✌️' : pinchHand ? ' · 🤏' : ''}`);
  // wave: an open hand sweeping sideways
  const wv = pinchHand || hand.pinchOn ? null : info.find((h) => h.ext >= 3 && !h.bunched);
  if (silk) {
    // Chinese page: a slow phone gives only a few readings per wave, and a fast hand often blurs for a frame
    // (lost, or read with fewer fingers). So the window follows the camera's pace, a stray frame no longer wipes
    // the sweep, a far-away hand needs a shorter sweep, and the move must still be quick, not a slow drift.
    const win = Math.min(700, Math.max(320, (hand.dt || 33) * 4.5));
    if (pinchHand || hand.pinchOn || anyBunch) hand.trail = [];
    else { hand.trail = hand.trail.filter((p) => now - p.t < win); if (wv) hand.trail.push({ t: now, x: wv.px }); }
    if (wv && hand.trail.length >= 3 && now > hand.waveCool) {
      const last = hand.trail[hand.trail.length - 1], min = Math.max(0.13, Math.min(0.2, wv.size * 1.3));
      const from = hand.trail.slice(0, -2).find((p) => { const d = Math.abs(last.x - p.x); return d > min && d / Math.max(1, last.t - p.t) > min / 450; });
      if (from) { const dx = last.x - from.x; hand.waveCool = now + 900; hand.trail = []; onWave(dx < 0 ? 1 : -1); }
    }
  } else {
    hand.trail = wv ? hand.trail.filter((p) => now - p.t < 320).concat({ t: now, x: wv.px }) : [];
    if (hand.trail.length > 3 && now > hand.waveCool) {
      const dx = hand.trail[hand.trail.length - 1].x - hand.trail[0].x;
      if (Math.abs(dx) > 0.2) { hand.waveCool = now + 900; hand.trail = []; onWave(dx < 0 ? 1 : -1); }
    }
  }
  const moving = hand.trail.length > 1 && Math.abs(hand.trail[hand.trail.length - 1].x - hand.trail[0].x) > 0.12; // a hand held up always drifts a little
  // bloom: fingertips bunched together, then opened -> fireworks, next time Santa
  if (anyBunch) { hand.bunch++; hand.bunchSeen = now; if (hand.bunch >= 3) hand.bunchT = now; } else hand.bunch = 0;
  if (anyOpen && hand.bunchT && now - hand.bunchT < 900) { hand.bunchT = 0; hand.bloomUntil = now + 1200; celebrate(); }
  hand.bloomHold = now < (hand.bloomUntil || 0); // a bloom opens the hand too: wait a moment, then a still-open hand scatters as usual
  // held for a moment, timed rather than counted in frames: a real hand's reading flickers now and then,
  // and one stray frame no longer starts the count over
  // slower phones get more room between readings, and so do the hiccups when the face model runs for the beauty filter
  const tol = Math.max(450, (hand.dt || 33) * 2.5, (hand.gapMax || 0) * 1.5);
  const hold = (k, on) => {
    const g = hand[k] || (hand[k] = { t0: 0, last: -1e9, n: 0, m: 0, done: false });
    if (on) { if (now - g.last > tol) { g.t0 = now; g.n = 0; g.m = 0; g.done = false; } g.last = now; g.n++; }
    else if (now - g.last > tol) g.done = false;
    else g.m++; // a stray other reading inside the streak
    // mostly this gesture (at least two readings in three), for about a quarter second
    return on && !g.done && g.n >= 2 && g.n >= 2 * g.m && now - g.t0 >= 250 ? g : null;
  };
  const og = hold('openH', anyOpen && !hand.bloomHold);
  if (og && !moving && now > hand.waveCool - 500) { og.done = true; setScatter(true); }
  const fg = hold('fistH', anyFist);
  if (fg) { fg.done = true; release(); setScatter(false); }
  // peace sign: next tree colour, once per gesture
  hand.peace = anyPeace ? hand.peace + 1 : 0;
  if (hand.peace >= 6 && !hand.peaceUsed) { hand.peaceUsed = true; nextTheme(); }
  if (!anyPeace && hand.peace === 0) hand.peaceUsed = false;
  // cursor follows the pinching hand, or the first hand
  const lead = pinchHand || info[0];
  if (lead) {
    const [nx, ny] = toNdc(lead.x, lead.y);
    cursor.hidden = false;
    cursor.style.left = ((nx + 1) / 2 * stage.clientWidth) + 'px';
    cursor.style.top = ((1 - ny) / 2 * stage.clientHeight) + 'px';
  } else cursor.hidden = true;
  // one missed camera frame no longer restarts the count, so a pinch holds on slower phones
  // a pinch streak survives one missed camera frame, so slower phones still hold it
  if (pinchHand) { if (hand.pinchOut > 1 || !hand.pinchT) hand.pinchT = now; hand.pinchOut = 0; } else hand.pinchOut++;
  // held about a quarter second, and no bud just before: a hand closing into a bud passes through a pinch for a moment
  if (!hand.pinchOn && pinchHand && now - hand.pinchT > 250 && now - hand.bunchSeen > 450) {
    hand.pinchOn = true;
    const [nx, ny] = toNdc(pinchHand.x, pinchHand.y);
    const gb = giftAt(nx, ny, 0.3);
    if (gb) openGiftBox(gb);
    else if (fly.on && holdHanging()) {} // the photo hanging from Santa's sleigh
    else { const c = nearestCard(nx, ny, 1.2); if (c && uni.uIntro.value >= 1) grab(c); } // the card nearest the pinch, wherever the dot is
  }
  if (hand.pinchOn && hand.pinchOut >= 4) { hand.pinchOn = false; release(); }
  cursor.classList.toggle('pinch', hand.pinchOn);
}
const BONES = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17]];
function drawPreview(hands) {
  const w = Math.round(overlay.clientWidth * PR), h = Math.round(overlay.clientHeight * PR);
  if (overlay.width !== w || overlay.height !== h) { overlay.width = w; overlay.height = h; } // resizing a canvas every frame is slow
  octx.clearRect(0, 0, w, h);
  octx.strokeStyle = '#f3cf7a'; octx.fillStyle = '#fff'; octx.lineWidth = 1.5 * PR;
  hands.forEach((lm) => {
    BONES.forEach(([a, b]) => { octx.beginPath(); octx.moveTo(lm[a].x * w, lm[a].y * h); octx.lineTo(lm[b].x * w, lm[b].y * h); octx.stroke(); });
    lm.forEach((p) => { octx.beginPath(); octx.arc(p.x * w, p.y * h, 1.8 * PR, 0, 7); octx.fill(); });
  });
}

/* ---------- recording ---------- */
const rec = { mr: null, chunks: [], cv: document.createElement('canvas'), t0: 0, url: '', file: null, tick: 0 };
const rctx = rec.cv.getContext('2d');
const recType = (audio) => (audio
  ? ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4;codecs=avc1.42E01E,opus', 'video/mp4;codecs=avc1,opus', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']
  : ['video/mp4;codecs=avc1.42E01E', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'])
  .find((x) => window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(x)) || '';
const recMode = () => (document.querySelector('input[name=recMode]:checked') || {}).value || 'split';
const projY = new THREE.Vector3();
function bgFill(g, x, y, w, h) {
  const bg = g.createRadialGradient(x + w / 2, y + h * 0.4, 0, x + w / 2, y + h * 0.4, Math.max(w, h) * 0.75);
  if (CHINESE) { bg.addColorStop(0, '#8a6644'); bg.addColorStop(0.6, '#6f4e35'); bg.addColorStop(1, '#4e3423'); }
  else { bg.addColorStop(0, '#fbf5ec'); bg.addColorStop(0.6, '#f6eee2'); bg.addColorStop(1, '#efe2d2'); }
  g.fillStyle = bg; g.fillRect(x, y, w, h);
}
function drawTitle(g, cx, top, fs) {
  g.font = `${fs}px "Great Vibes", "Snell Roundhand", cursive`; g.textAlign = 'center'; g.textBaseline = 'top';
  const tg = g.createLinearGradient(0, top + fs * 0.2, 0, top + fs * 1.3);
  tg.addColorStop(0.1, '#e6bf62'); tg.addColorStop(0.5, '#c7962f'); tg.addColorStop(0.95, '#9a6a1f');
  g.shadowColor = 'rgba(255,250,240,.9)'; g.shadowBlur = fs * 0.12; g.fillStyle = tg;
  if (CHINESE) g.font = `${fs * 0.9}px "Ma Shan Zheng","STKaiti","KaiTi",serif`;
  g.fillText(CHINESE ? '圣诞快乐' : 'Merry Christmas', cx, top + fs * 0.3); g.shadowBlur = 0;
}
// tree panel: crop the 3D canvas around the tree so it fills the panel at any screen shape
function drawTreePanel(g, x, y, w, h) {
  const src = renderer.domElement;
  bgFill(g, x, y, w, h);
  if (silk) {
    const sc = Math.min(w / src.width, h / src.height);
    const dw = src.width * sc, dh = src.height * sc;
    g.drawImage(src, x + (w-dw)/2, y + (h-dh)/2, dw, dh);
    return;
  }
  const py = (wy) => { projY.set(0, wy, 0).project(camera); return (1 - projY.y) / 2 * src.height; };
  const top = py(BASE + H + 1.0), bot = py(BASE - 1.6);
  const s = (h * 0.8) / Math.max(1, bot - top);
  const dw = src.width * s, dh = src.height * s;
  const dx = x + w / 2 - dw / 2, dy = y + h * 0.56 - ((top + bot) / 2) * s;
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.drawImage(src, dx, dy, dw, dh);
  drawHang(g, x, y, w, w / 520, performance.now() / 1000);
  drawTitle(g, x + w / 2, y, Math.min(w * 0.12, h * 0.1));
  g.restore();
}
// selfie panel: mirrored front camera, cropped to fill, with the hand skeleton on top
/* ---------- beauty filter (selfie only; hand tracking keeps the raw camera) ----------
   GPU path (beauty.js): edge-preserving skin smoothing, whitening, face slimming from face landmarks.
   Fallback when WebGL is missing: a soft overlay drawn with 2D canvas. */
const beautyOn = () => $('#beauty').checked;
const face = { landmarker: null, loading: false, lm: null, n: 0 };
$('#preview').insertBefore(XBeauty.canvas, $('#overlay'));
async function loadFace() {
  if (face.landmarker || face.loading || !face.vision || !beautyOn() || !XBeauty.ok) return;
  face.loading = true;
  const opts = (delegate) => ({ baseOptions: { modelAssetPath: face.base + 'face_landmarker.task', delegate }, runningMode: 'VIDEO', numFaces: 1, minFaceDetectionConfidence: 0.5, minTrackingConfidence: 0.5 });
  try {
    face.landmarker = await face.vision.FaceLandmarker.createFromOptions(face.files, opts('GPU')).catch(() => face.vision.FaceLandmarker.createFromOptions(face.files, opts('CPU')));
  } catch (e) { console.warn('face model', e); }
  face.loading = false;
}
// called once per new camera frame while beauty is on
function beautyFrame() {
  if (!XBeauty.ok) return;
  if (face.landmarker && (face.n++ % (rec.mr ? 2 : 4) === 0)) {
    try {
      const r = face.landmarker.detectForVideo(video, performance.now() + 0.5);
      const lm = r.faceLandmarks && r.faceLandmarks[0];
      if (!lm) face.lm = null;
      else if (!face.lm || face.lm.length !== lm.length) face.lm = lm.map((p) => ({ x: p.x, y: p.y }));
      else lm.forEach((p, i) => { const q = face.lm[i]; q.x += (p.x - q.x) * 0.6; q.y += (p.y - q.y) * 0.6; });
    } catch (e) { face.landmarker = null; face.lm = null; }
  }
  XBeauty.render(video, face.lm);
}
const bcv = document.createElement('canvas'), bctx = bcv.getContext('2d');
function beautify(g, sx, sy, sw, sh, w, h) {
  bcv.width = Math.max(32, Math.round(w / 5)); bcv.height = Math.max(32, Math.round(h / 5));
  bctx.imageSmoothingEnabled = true;
  bctx.drawImage(video, sx, sy, sw, sh, 0, 0, bcv.width, bcv.height);
  g.save();
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.globalAlpha = 0.42; g.drawImage(bcv, 0, 0, w, h);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'soft-light'; g.fillStyle = 'rgba(255,186,150,0.38)'; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'screen'; g.fillStyle = 'rgba(255,236,228,0.12)'; g.fillRect(0, 0, w, h);
  g.restore();
}
const beautyGL = () => beautyOn() && XBeauty.ok && XBeauty.ready && hand.active;
function syncBeauty() {
  $('#beautyBox').classList.toggle('off', !beautyOn());
  $('#bSmooth').disabled = $('#bWhite').disabled = !beautyOn();
  $('#preview').classList.toggle('beauty', beautyOn() && !XBeauty.ok);
  $('#preview').classList.toggle('beauty-gl', beautyOn() && XBeauty.ok);
  if (beautyOn()) loadFace();
}
function drawSelfiePanel(g, x, y, w, h) {
  g.fillStyle = '#05060d'; g.fillRect(x, y, w, h);
  const vw = video.videoWidth, vh = video.videoHeight;
  if (!vw || !vh) return;
  const s = Math.max(w / vw, h / vh), sw = w / s, sh = h / s, sx = (vw - sw) / 2, sy = (vh - sh) / 2;
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.translate(x + w, y); g.scale(-1, 1);
  if (beautyGL()) g.drawImage(XBeauty.canvas, sx, sy, sw, sh, 0, 0, w, h);
  else { g.drawImage(video, sx, sy, sw, sh, 0, 0, w, h); if (beautyOn()) beautify(g, sx, sy, sw, sh, w, h); }
  const P = (p) => [(p.x * vw - sx) * s, (p.y * vh - sy) * s];
  g.strokeStyle = '#f3cf7a'; g.fillStyle = '#fff'; g.lineWidth = Math.max(2, w / 260);
  (hand.lastLm || []).forEach((lm) => {
    BONES.forEach(([a, b]) => { const [x1, y1] = P(lm[a]), [x2, y2] = P(lm[b]); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); });
    lm.forEach((p) => { const [px, py2] = P(p); g.beginPath(); g.arc(px, py2, g.lineWidth * 1.4, 0, 7); g.fill(); });
  });
  g.restore();
}
function drawComposite() {
  const w = rec.cv.width, h = rec.cv.height, g = rctx;
  if (rec.mode !== 'split' || !hand.active) { drawTreePanel(g, 0, 0, w, h); return; }
  g.fillStyle = '#e58fab';
  if (h > w) { // portrait: selfie on top, tree below
    const sh = Math.round(h * 0.42);
    drawSelfiePanel(g, 0, 0, w, sh); drawTreePanel(g, 0, sh, w, h - sh);
    g.fillStyle = 'rgba(229,143,171,.85)'; g.fillRect(0, sh - 1, w, 3);
  } else { // landscape: selfie left, tree right
    const sw = Math.round(w * 0.45);
    drawSelfiePanel(g, 0, 0, sw, h); drawTreePanel(g, sw, 0, w - sw, h);
    g.fillStyle = 'rgba(229,143,171,.85)'; g.fillRect(sw - 1, 0, 3, h);
  }
}
async function startRec() {
  closeSheets();
  if (!window.MediaRecorder || !rec.cv.captureStream) { toast(t('recNo')); return; }
  rec.mode = recMode();
  if (rec.mode === 'split' && !hand.active) { toast(t('recCamWait')); await startHands(); }
  const src = renderer.domElement;
  if (rec.mode === 'split' && hand.active) {
    const portrait = stage.clientHeight > stage.clientWidth;
    rec.cv.width = portrait ? 720 : 1280; rec.cv.height = portrait ? 1280 : 720;
  } else {
    const k = Math.min(1, 1280 / Math.max(src.width, src.height));
    rec.cv.width = Math.round(src.width * k / 2) * 2; rec.cv.height = Math.round(src.height * k / 2) * 2;
  }
  drawComposite();
  const stream = rec.cv.captureStream(30);
  const audio = window.XMusic && XMusic.track();
  if (audio) stream.addTrack(audio);
  const type = recType(!!audio);
  try { rec.mr = new MediaRecorder(stream, Object.assign({ videoBitsPerSecond: 6e6 }, type ? { mimeType: type } : {})); }
  catch (e) { rec.mr = null; toast(t('recNo')); return; }
  rec.chunks = [];
  rec.mr.ondataavailable = (e) => { if (e.data && e.data.size) rec.chunks.push(e.data); };
  rec.mr.onstop = finishRec;
  rec.mr.start(500); rec.t0 = performance.now();
  $('#recBtn').classList.add('rec');
  rec.tick = setInterval(() => {
    const sec = Math.floor((performance.now() - rec.t0) / 1000);
    $('#recBtn').textContent = `${t('recStop')} 0:${String(sec).padStart(2, '0')}`;
    if (sec >= 60) stopRec();
  }, 250);
}
function stopRec() {
  if (!rec.mr) return;
  clearInterval(rec.tick);
  const mr = rec.mr; rec.mr = null;
  if (mr.state !== 'inactive') mr.stop();
  $('#recBtn').classList.remove('rec'); $('#recBtn').textContent = t('rec');
}
function finishRec() {
  const type = (rec.chunks[0] && rec.chunks[0].type) || recType() || 'video/webm';
  const blob = new Blob(rec.chunks, { type });
  const mp4 = /mp4/.test(type), d = new Date();
  const name = `merry-christmas-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}.${mp4 ? 'mp4' : 'webm'}`;
  if (rec.url) URL.revokeObjectURL(rec.url);
  rec.url = URL.createObjectURL(blob);
  rec.file = new File([blob], name, { type: mp4 ? 'video/mp4' : 'video/webm' });
  $('#recVideo').src = rec.url;
  $('#recSave').href = rec.url; $('#recSave').download = name;
  // phones: the share sheet is the only way into the photo album ("Save Video")
  let album = false;
  try { album = !!(navigator.share && navigator.canShare && navigator.canShare({ files: [rec.file] })); } catch (_) { album = false; }
  $('#recShare').hidden = !album;
  $('#recSave').textContent = t(album ? 'recFile' : 'recSave');
  $('#recSave').classList.toggle('quiet', album);
  $('#recNote').textContent = (IN_APP ? t('recInApp') + ' ' : '') + (album ? t('recAlbumHint') + ' ' : '') + (mp4 ? t('recMp4') : t('recWebm')) + (window.self !== window.top ? ' ' + t('recFrame') : '');
  $('#recSetup').hidden = true; $('#recResult').hidden = false;
  closeSheets('#recSheet'); $('#recSheet').hidden = false;
}
// in-app browsers (WeChat, QQ, Weibo, DingTalk...) silently drop downloads and file sharing
const IN_APP = /MicroMessenger|QQ\/|MQQBrowser.*QBWebView|Weibo|DingTalk|Lark|FBAN|FBAV|Instagram|Line\//i.test(navigator.userAgent);
// after a download, say where the file went: phones hide it outside the photo album
$('#recSave').addEventListener('click', () => {
  if (IN_APP) { toast(t('recInApp'), 7000); return; }
  if (window.self !== window.top) return;
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  setTimeout(() => toast(t(ios ? 'recWhereIOS' : /Android/i.test(ua) ? 'recWhereAndroid' : 'recWhereDesk'), 7000), 600);
});
function saveToAlbum() {
  if (!rec.file) return;
  const hint = document.documentElement.lang === 'en' ? 'Sharing failed. Use Download file to save a copy, then open it in Files.' : '分享失败，请先点「下载文件」保存副本，再到手机「文件」中打开。';
  try {
    navigator.share({ files: [rec.file] }).catch((err) => {
      if (err && err.name === 'AbortError') return;
      $('#recNote').textContent = hint + (err && err.name ? ' (' + err.name + ')' : '');
      toast(hint, 9000);
    });
  } catch (err) {
    $('#recNote').textContent = hint + (err && err.name ? ' (' + err.name + ')' : '');
    toast(hint, 9000);
  }
}
$('#recBtn').addEventListener('click', (e) => {
  if (rec.mr) { e.stopImmediatePropagation(); stopRec(); return; }
  $('#recSetup').hidden = false; $('#recResult').hidden = true;
}, true);
$('#recGo').addEventListener('click', startRec);
$('#beauty').checked = store.get('xtree.beauty') !== 'off';
$('#beauty').addEventListener('change', () => { store.set('xtree.beauty', beautyOn() ? 'on' : 'off'); syncBeauty(); });
// how much smoothing and brightening, 0-100, kept on this device
XBeauty.strength = XBeauty.strength || { smooth: 1, white: 0.75, slim: 1 };
function setBeautyLevel(key, v, save) {
  v = Math.max(0, Math.min(100, Math.round(+v)));
  if (!isFinite(v)) return;
  $('#' + key).value = v; $('#' + key + 'V').textContent = v;
  if (key === 'bSmooth') XBeauty.strength.smooth = v / 100 * 1.25; else XBeauty.strength.white = v / 100;
  if (save) store.set('xtree.' + key, String(v));
}
['bSmooth', 'bWhite'].forEach((k) => {
  const saved = store.get('xtree.' + k);
  setBeautyLevel(k, saved != null && saved !== '' ? saved : $('#' + k).value, false);
  $('#' + k).addEventListener('input', (e) => setBeautyLevel(k, e.target.value, true));
});
syncBeauty();
// the beauty options only matter when the selfie camera is recorded
const syncBeautyBox = () => { $('#beautyBox').hidden = recMode() !== 'split'; };
document.querySelectorAll('input[name="recMode"]').forEach((r) => r.addEventListener('change', syncBeautyBox));
syncBeautyBox();
$('#recShare').addEventListener('click', saveToAlbum);
// not every take is a keeper: throw it away, or throw it away and record again
function discardRec() {
  $('#recVideo').pause(); $('#recVideo').removeAttribute('src'); $('#recVideo').load();
  if (rec.url) URL.revokeObjectURL(rec.url);
  rec.url = ''; rec.file = null; rec.chunks = [];
  $('#recSheet').hidden = true; closeSheets();
}
$('#recAgain').addEventListener('click', () => { discardRec(); startRec(); });
$('#recCancel').addEventListener('click', () => { discardRec(); toast(t('recDiscarded')); });

/* ---------- UI ---------- */
let toastTimer;
function toast(msg, ms) { const el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), ms || 3800); }
const sheets = { colorBtn: '#colorSheet', photoBtn: '#photoSheet', recBtn: '#recSheet' };
function closeSheets(except) {
  ['#colorSheet', '#photoSheet', '#shareSheet', '#recSheet'].forEach((s) => { if (s !== except) $(s).hidden = true; });
  Object.keys(sheets).forEach((b) => $('#' + b).setAttribute('aria-expanded', String(sheets[b] === except && !$(sheets[b]).hidden)));
}
Object.entries(sheets).forEach(([btn, sel]) => $('#' + btn).addEventListener('click', () => { $(sel).hidden = !$(sel).hidden; closeSheets(sel); }));

function renderSwatches() {
  $('#swatches').innerHTML = Object.keys(THEMES).map((k) => {
    const th = THEMES[k];
    const glow = th.neon ? `box-shadow:0 0 10px ${th.sw},0 0 2px ${th.sw}` : '';
    return `<button type="button" data-k="${k}" aria-pressed="${k === theme}"><i style="background:${th.sw};${glow}"></i>${T[lang].colors[k]}</button>`;
  }).join('');
}
$('#swatches').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  applyTheme(b.dataset.k);
  if (location.hash) history.replaceState(null, '', '#' + b.dataset.k);
});
window.addEventListener('hashchange', () => { const k = fromHash(); if (k) applyTheme(k); });

function applyLang() {
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  document.querySelectorAll('[data-i18n]').forEach((el) => { const v = T[lang][el.dataset.i18n]; if (typeof v === 'string') el.textContent = v; });
  $('#lang').textContent = lang === 'zh' ? 'EN' : '中文';
  $('#toggle').textContent = t(target > 0.5 ? 'gather' : 'scatter');
  $('#cam').textContent = t(hand.active ? 'camOn' : 'cam');
  if (!rec.mr) $('#recBtn').textContent = t('rec');
  if (typeof syncMusic === 'function') syncMusic();
  renderSwatches();
  setCardImages();
  fillLetter();
}
function fillLetter() {
  $('#dear').textContent = t('dear')(toName);
  const sg = $('#sign'); sg.textContent = fromName ? t('sign')(fromName) : ''; sg.hidden = !fromName;
}
if (silk) {
  if (!toName && !fromName && !(qs.get('msg') || '').trim()) { // a link with only a custom blessing still opens on the letter
    $('#letter').hidden = true;
    intro.opened = true;
    $('#toggle').disabled = false;
  }
  window.Gongbi.controls({ T, closeSheets, openGift, intro, release, fireworks, santa });
  if (EN_PAGE) Object.assign(T.en, EN_PAGE.ui);
} else $('#letter').addEventListener('click', openGift);
$('#lang').addEventListener('click', () => { lang = lang === 'zh' ? 'en' : 'zh'; store.set('xtree.lang', lang); applyLang(); });
$('#cam').addEventListener('click', startHands);

/* ---------- background music ---------- */
const musicPref = () => store.get('xtree.music') !== 'off';
function syncMusic() {
  const on = !!(window.XMusic && XMusic.on);
  $('#musicBtn').classList.toggle('on', on); $('#musicBtn').setAttribute('aria-pressed', String(on));
  $('#musicBtn').textContent = t(on ? 'musicOn' : 'music');
}
$('#musicBtn').addEventListener('click', () => {
  if (!window.XMusic) return;
  if (XMusic.on) { XMusic.stop(); store.set('xtree.music', 'off'); } else { XMusic.start(); store.set('xtree.music', 'on'); }
  syncMusic();
});
// browsers only allow sound after a tap or key press, so start on the first one
const firstGesture = (e) => {
  if (e.target && e.target.closest && e.target.closest('#musicBtn')) return;
  GESTURES.forEach((ev) => window.removeEventListener(ev, firstGesture, true));
  if (window.XMusic && musicPref()) { XMusic.start(); syncMusic(); }
};
const GESTURES = ['touchend', 'click', 'keydown'];
GESTURES.forEach((ev) => window.addEventListener(ev, firstGesture, true));
// iPhone may keep audio locked until a tap it accepts; retry on every tap while music should be playing
GESTURES.forEach((ev) => window.addEventListener(ev, () => { if (window.XMusic && XMusic.on) XMusic.unlock(); }, true));
$('#toggle').addEventListener('click', () => setScatter(target < 0.5));

$('#file').addEventListener('change', async (e) => {
  const files = [...e.target.files].slice(0, silk ? CN : 24); e.target.value = '';
  if (!files.length) return;
  const urls = [];
  for (const f of files) {
    try {
      const src = URL.createObjectURL(f), im = await loadImg(src); URL.revokeObjectURL(src);
      const k = Math.min(1, 640 / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      urls.push(c.toDataURL('image/jpeg', 0.82));
    } catch (err) {}
  }
  if (!urls.length) return;
  let saved = [];
  try { saved = JSON.parse(store.get('xtree.photos') || '[]'); } catch (err) {}
  const all = saved.concat(urls).slice(-(silk ? CN : 24));
  const ok = store.set('xtree.photos', JSON.stringify(all));
  userImgs = (await Promise.all(all.map((s) => loadImg(s).catch(() => null)))).filter(Boolean);
  setCardImages();
  toast(ok ? t('photosAdded')(urls.length) : t('photosTemp'));
});
$('#clearPhotos').addEventListener('click', () => { store.del('xtree.photos'); userImgs = []; setCardImages(); toast(t('photosCleared')); });

const shareLink = () => {
  const u = new URL(location.href); u.hash = theme; u.search = '';
  const to = clipName($('#shareTo').value), from = clipName($('#shareFrom').value);
  if (to) u.searchParams.set('to', to);
  if (from) u.searchParams.set('from', from);
  return u.href;
};
const shareStatus = document.createElement('p');
shareStatus.className = 'note';
shareStatus.setAttribute('role', 'status');
$('#shareSheet').append(shareStatus);
const syncShare = () => {
  $('#shareUrl').value = shareLink();
  shareStatus.textContent = '';
};
const deviceShareAvailable = () => typeof navigator.share === 'function' &&
  !/MicroMessenger|\bQQ\//i.test(navigator.userAgent);
$('#share').addEventListener('click', () => {
  const show = $('#shareSheet').hidden; closeSheets();
  if (!show) return;
  if (!$('#shareFrom').value) $('#shareFrom').value = store.get('xtree.from') || fromName || '';
  $('#shareSend').hidden = !deviceShareAvailable();
  syncShare(); $('#shareSheet').hidden = false;
});
$('#shareTo').addEventListener('input', syncShare);
$('#shareFrom').addEventListener('input', () => { store.set('xtree.from', clipName($('#shareFrom').value)); syncShare(); });

const copyShareLink = async () => {
  syncShare();
  const inp = $('#shareUrl');
  const url = inp.value;
  let copied = false;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
      copied = true;
    }
  } catch (_) {}
  if (!copied && inp.value === url) {
    inp.focus();
    inp.select();
    inp.setSelectionRange(0, url.length);
    try { copied = document.execCommand('copy'); } catch (_) {}
  }
  if (inp.value === url) shareStatus.textContent = t(copied ? 'sharePaste' : 'shareManual');
};
$('#shareSend').addEventListener('click', async () => {
  syncShare();
  const data = { url: $('#shareUrl').value };
  try {
    if (deviceShareAvailable() && (!navigator.canShare || navigator.canShare(data))) {
      const pending = navigator.share(data);
      if (pending && typeof pending.then === 'function') {
        await pending;
        return;
      }
    }
  } catch (err) {
    if (err && err.name === 'AbortError') {
      shareStatus.textContent = t('shareCancel');
      return;
    }
  }
  await copyShareLink();
});
$('#copyUrl').addEventListener('click', copyShareLink);

/* ---------- go ---------- */
applyLang();
applyTheme(theme);
restorePhotos();
if (EN_PAGE && document.fonts) Promise.all([document.fonts.load('24px "EB Garamond"'), document.fonts.load('24px "Great Vibes"')]).then(() => { setCardImages(); refreshHangCards(); }).catch(() => {});
else if (silk && document.fonts) document.fonts.load('24px "Tree Kai"', SILK_WISHES.map(([zh]) => zh).join('')).then(() => { setCardImages(); refreshHangCards(); }).catch(() => {});
requestAnimationFrame(frame);
}
