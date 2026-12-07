/* Background music.
   Melody: "Jingle Bells" by James Lord Pierpont (1857), public domain.
   Everything is synthesized live with the Web Audio API; no audio recording is used. */
(function () {
  'use strict';
  const BPM = 150, BEAT = 60 / BPM;
  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const hz = (n) => {
    const m = /^([A-G])(#|b)?(\d)$/.exec(n);
    const s = SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12;
    return 440 * Math.pow(2, (s - 69) / 12);
  };
  const parse = (s) => s.split(',').map((x) => { const [n, b] = x.trim().split(' '); return [n, +b]; });
  // 16 bars each, 4 beats per bar
  const VERSE = parse('D4 1,B4 1,A4 1,G4 1,D4 3,D4 .5,D4 .5,D4 1,B4 1,A4 1,G4 1,E4 4,E4 1,C5 1,B4 1,A4 1,F#4 4,D5 1,D5 1,C5 1,A4 1,B4 4,' +
    'D4 1,B4 1,A4 1,G4 1,D4 4,D4 1,B4 1,A4 1,G4 1,E4 3,E4 1,E4 1,C5 1,B4 1,A4 1,D5 1,D5 1,D5 1,D5 1,E5 1,D5 1,C5 1,A4 1,G4 2,D5 2');
  const CHORUS = parse('B4 1,B4 1,B4 2,B4 1,B4 1,B4 2,B4 1,D5 1,G4 1.5,A4 .5,B4 4,C5 1,C5 1,C5 1.5,C5 .5,C5 1,B4 1,B4 1,B4 .5,B4 .5,B4 1,A4 1,A4 1,B4 1,A4 2,D5 2,' +
    'B4 1,B4 1,B4 2,B4 1,B4 1,B4 2,B4 1,D5 1,G4 1.5,A4 .5,B4 4,C5 1,C5 1,C5 1.5,C5 .5,C5 1,B4 1,B4 1,B4 .5,B4 .5,D5 1,D5 1,C5 1,A4 1,G4 4');
  const CH = { G: ['G2', 'B3', 'D4', 'D3'], C: ['C3', 'E3', 'G3', 'G2'], D: ['D3', 'F#3', 'A3', 'A2'], Am: ['A2', 'C4', 'E4', 'E3'], A: ['A2', 'C#4', 'E4', 'E3'] };
  const VERSE_CH = 'G G G C C D D G G G G C Am D D G'.split(' ');
  const CHORUS_CH = 'G G G G C G A D G G G G C G D G'.split(' ');

  // flatten the song into timed events: verse, chorus, chorus, then loop
  const events = [];
  let beat = 0;
  const addPart = (mel, chords) => {
    const start = beat;
    let b = start;
    mel.forEach(([n, d]) => { events.push({ t: b, k: 'mel', f: hz(n), d }); b += d; });
    chords.forEach((c, i) => {
      const [root, t1, t2, fifth] = CH[c].map(hz), bar = start + i * 4;
      events.push({ t: bar, k: 'bass', f: root }, { t: bar + 2, k: 'bass', f: fifth });
      [1, 3].forEach((o) => events.push({ t: bar + o, k: 'pad', f: [t1, t2] }));
      for (let e = 0; e < 8; e++) events.push({ t: bar + e / 2, k: 'bell', a: e % 2 === 0 });
    });
    beat = start + chords.length * 4;
  };
  addPart(VERSE, VERSE_CH); addPart(CHORUS, CHORUS_CH); addPart(CHORUS, CHORUS_CH);
  events.sort((a, b) => a.t - b.t);
  const LOOP = beat;

  let ctx = null, master = null, dest = null, noise = null, timer = 0, idx = 0, loopAt = 0, on = false;

  function build() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp); comp.connect(ctx.destination);
    if (ctx.createMediaStreamDestination) { dest = ctx.createMediaStreamDestination(); comp.connect(dest); }
    // small room reverb from a decaying noise impulse
    const len = Math.floor(ctx.sampleRate * 1.8), ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    const verb = ctx.createConvolver(); verb.buffer = ir;
    const wet = ctx.createGain(); wet.gain.value = 0.28;
    master.wet = ctx.createGain(); master.wet.connect(verb); verb.connect(wet); wet.connect(master);
    noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.25), ctx.sampleRate);
    const nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    return true;
  }
  function voice(t, gain, decay, send) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    g.connect(master); if (send) g.connect(master.wet);
    return g;
  }
  function osc(type, f, t, end, out) {
    const o = ctx.createOscillator(); o.type = type; o.frequency.value = f;
    o.connect(out); o.start(t); o.stop(end + 0.05);
  }
  function play(e, t) {
    if (e.k === 'mel') { // music-box / celesta style
      const dec = Math.max(0.7, e.d * BEAT * 1.6), g = voice(t, 0.16, dec, true);
      osc('sine', e.f, t, t + dec, g); osc('triangle', e.f * 2, t, t + dec * 0.5, voice(t, 0.03, dec * 0.5, true));
      osc('sine', e.f * 4.01, t, t + 0.25, voice(t, 0.02, 0.25, true));
    } else if (e.k === 'bass') {
      osc('triangle', e.f, t, t + 0.4, voice(t, 0.16, 0.4, false));
    } else if (e.k === 'pad') {
      const g = voice(t, 0.035, 0.3, true); e.f.forEach((f) => osc('sine', f, t, t + 0.3, g));
    } else if (e.k === 'bell') { // sleigh bells: short filtered noise
      const s = ctx.createBufferSource(); s.buffer = noise;
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 7000;
      s.connect(hp); hp.connect(voice(t, e.a ? 0.045 : 0.025, 0.09, false));
      s.start(t, Math.random() * 0.1, 0.1);
    }
  }
  function tick() {
    const ahead = ctx.currentTime + 0.3;
    for (;;) {
      if (idx >= events.length) { idx = 0; loopAt += LOOP * BEAT; }
      const e = events[idx], at = loopAt + e.t * BEAT;
      if (at > ahead) break;
      if (at >= ctx.currentTime - 0.02) play(e, at);
      idx++;
    }
  }
  // A tiny silent WAV played through an <audio> element puts iPhone into "playback" mode,
  // so the music is heard even with the silent switch on (older iOS); newer Safari has audioSession.
  let keep = null;
  function silentWav() {
    const n = 4000, b = new ArrayBuffer(44 + n), v = new DataView(b);
    const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVE'); w(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true);
    w(36, 'data'); v.setUint32(40, n, true);
    for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
    return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
  }
  function unlock() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    if (!keep) {
      keep = document.createElement('audio');
      keep.src = silentWav(); keep.loop = true; keep.setAttribute('playsinline', ''); keep.preload = 'auto';
    }
    if (keep.paused) keep.play().catch(() => {});
    if (ctx) {
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
      // playing a one-sample buffer inside the tap is what actually unlocks Web Audio on iPhone
      const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, ctx.sampleRate); s.connect(ctx.destination); s.start(0);
    }
  }
  function start() {
    if (on) { unlock(); return true; }
    if (!ctx && !build()) return false;
    unlock();
    on = true;
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now); master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(0.85, now + 1.2);
    idx = 0; loopAt = now + 0.1;
    clearInterval(timer); timer = setInterval(tick, 60); tick();
    return true;
  }
  function stop() {
    if (!on) return;
    on = false;
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now); master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(0, now + 0.4);
    if (keep) keep.pause();
    setTimeout(() => { if (!on) clearInterval(timer); }, 450);
  }
  window.XMusic = {
    start, stop, unlock,
    get on() { return on; },
    // audio track for the video recorder, or null when there is no music
    track() { return on && dest ? dest.stream.getAudioTracks()[0] || null : null; },
  };
})();
