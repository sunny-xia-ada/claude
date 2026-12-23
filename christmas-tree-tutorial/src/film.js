// Runs inside the filmed page: phone pixel density, a camera that shows our illustration, a phone-like share sheet.
(() => {
  const def = (o, k, v) => Object.defineProperty(o, k, { configurable: true, get: () => v });
  def(window, 'devicePixelRatio', 2.5);
  const cam = () => window.top.__cam;
  const isVid = (e) => e && e.id === 'video' && e.tagName === 'VIDEO';
  const stream = { getTracks: () => [], getVideoTracks: () => [], getAudioTracks: () => [] };
  Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { getUserMedia: async () => stream } });
  const VP = HTMLVideoElement.prototype, MP = HTMLMediaElement.prototype;
  const so = Object.getOwnPropertyDescriptor(MP, 'srcObject');
  Object.defineProperty(MP, 'srcObject', { configurable: true, get() { return isVid(this) ? this.__s || null : so.get.call(this); }, set(v) { if (isVid(this)) this.__s = v; else so.set.call(this, v); } });
  for (const [P, k, f] of [[MP, 'readyState', () => 4], [MP, 'currentTime', () => window.__clock.now / 1000], [VP, 'videoWidth', () => 640], [VP, 'videoHeight', () => 480]]) {
    const d = Object.getOwnPropertyDescriptor(P, k);
    Object.defineProperty(P, k, { configurable: true, get() { return isVid(this) ? f() : d.get.call(this); }, set(v) { if (d.set && !isVid(this)) d.set.call(this, v); } });
  }
  const play = MP.play; MP.play = function () { return this.tagName === 'AUDIO' || isVid(this) ? Promise.resolve() : play.call(this); };
  const di = CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage = function (im, ...a) { return di.call(this, isVid(im) ? cam() : im, ...a); };
  for (const C of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) if (C) { const t = C.prototype.texImage2D; C.prototype.texImage2D = function (...a) { if (isVid(a[a.length - 1])) a[a.length - 1] = cam(); return t.apply(this, a); }; }
  // recording: keep the page's own composite canvas reachable, hand back a clip we rendered from it
  const cs = HTMLCanvasElement.prototype.captureStream;
  HTMLCanvasElement.prototype.captureStream = function () { window.top.__recCanvas = this; return new MediaStream(); };
  window.MediaRecorder = class { constructor(s, o) { this.state = 'inactive'; this.o = o; } static isTypeSupported(t) { return /mp4a/.test(t); } start() { this.state = 'recording'; } stop() { this.state = 'inactive'; Promise.resolve().then(() => { this.ondataavailable && this.ondataavailable({ data: new Blob(['x'], { type: 'video/mp4' }) }); this.onstop && this.onstop(); }); } };
  if (window.top.__share) { navigator.share = async () => {}; navigator.canShare = () => true; } else { try { delete Navigator.prototype.share; } catch (_) {} }
  document.addEventListener('DOMContentLoaded', () => {
    const p = document.getElementById('preview'); if (!p) return;
    const c = document.createElement('canvas'); c.width = 640; c.height = 480; c.id = 'camcopy';
    p.insertBefore(c, document.getElementById('overlay'));
    window.__film = () => { const s = cam(); if (s && !p.hidden) di.call(c.getContext('2d'), s, 0, 0); };
  });
})();
