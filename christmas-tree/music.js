/* Background music.
   Melody: "Jingle Bells" by James Lord Pierpont (1857), public domain.
   Arranged for celesta, harp, strings, bass and sleigh bells, all synthesized live with the
   Web Audio API; no audio recording or sample is used. */
(function () {
  'use strict';
  const BPM = 128, BEAT = 60 / BPM;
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
  // chord voicings: [bass root, bass fifth, pad notes...]
  const CH = {
    G: ['G2', 'D3', 'G3', 'B3', 'D4'], C: ['C3', 'G2', 'G3', 'C4', 'E4'], D: ['D3', 'A2', 'F#3', 'A3', 'C4'],
    Am: ['A2', 'E3', 'A3', 'C4', 'E4'], A: ['A2', 'E3', 'G3', 'C#4', 'E4'],
  };
  const VERSE_CH = 'G G G C C D D G G G G C Am D D G'.split(' ');
  const CHORUS_CH = 'G G G G C G A D G G G G C G D G'.split(' ');
  const INTRO_CH = 'G C D G'.split(' ');

  // flatten the song into timed events: a soft intro once, then verse, chorus, chorus (fuller), looping from the verse
  const events = [];
  let beat = 0;
  const addPart = (mel, chords, o) => {
    const start = beat;
    let b = start;
    (mel || []).forEach(([n, d]) => { events.push({ t: b, k: 'mel', f: hz(n), d, glock: o.glock }); b += d; });
    chords.forEach((c, i) => {
      const v = CH[c].map(hz), bar = start + i * 4;
      if (o.bass) events.push({ t: bar, k: 'bass', f: v[0] }, { t: bar + 2, k: 'bass', f: v[1] });
      events.push({ t: bar, k: 'pad', f: v.slice(2), d: 4 });
      // harp arpeggio of the chord, up and back down, in eighth notes
      const up = [v[2], v[3], v[4], v[2] * 2, v[3] * 2, v[2] * 2, v[4], v[3]];
      up.forEach((f, e) => events.push({ t: bar + e / 2, k: 'arp', f, a: o.arp * (e % 2 ? 0.8 : 1) }));
      // sleigh bells: backbeat in the verse, eighths in the chorus
      for (let e = 0; e < 8; e++) {
        if (o.bells === 2 || (o.bells === 1 && (e === 2 || e === 6))) events.push({ t: bar + e / 2, k: 'bell', a: e === 2 || e === 6 });
      }
    });
    beat = start + chords.length * 4;
  };
  addPart(null, INTRO_CH, { arp: 1, bass: false, bells: 0 });
  const LOOP_FROM = beat;
  addPart(VERSE, VERSE_CH, { arp: 0.8, bass: true, bells: 1 });
  addPart(CHORUS, CHORUS_CH, { arp: 0.6, bass: true, bells: 2 });
  addPart(CHORUS, CHORUS_CH, { arp: 0.7, bass: true, bells: 2, glock: true });
  events.sort((a, b) => a.t - b.t);
  const LOOP = beat - LOOP_FROM, FIRST_LOOP = events.findIndex((e) => e.t >= LOOP_FROM);

  let ctx = null, master = null, dest = null, noise = null, busMel = null, busArp = null, timer = 0, idx = 0, loopAt = 0, on = false;

  function build() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0;
    // gentle glue: soft compression, then a little air on top
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -20; comp.knee.value = 12; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.3;
    const air = ctx.createBiquadFilter(); air.type = 'highshelf'; air.frequency.value = 9000; air.gain.value = -3;
    master.connect(comp); comp.connect(air); air.connect(ctx.destination);
    if (ctx.createMediaStreamDestination) { dest = ctx.createMediaStreamDestination(); air.connect(dest); }
    // hall reverb: stereo, slightly darker tail, short pre-delay
    const sec = 2.0, len = Math.floor(ctx.sampleRate * sec), ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c); let lp = 0;
      for (let i = 0; i < len; i++) { lp += ((Math.random() * 2 - 1) - lp) * 0.35; d[i] = lp * Math.pow(1 - i / len, 2.2) * Math.exp(-i / len * 2); }
    }
    const verb = ctx.createConvolver(); verb.buffer = ir;
    const pre = ctx.createDelay(0.1); pre.delayTime.value = 0.025;
    const tone = ctx.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 5000;
    const wet = ctx.createGain(); wet.gain.value = 0.55;
    master.wet = ctx.createGain(); master.wet.connect(pre); pre.connect(verb); verb.connect(tone); tone.connect(wet); wet.connect(master);
    const pan = (x) => { const g = ctx.createGain(); if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = x; g.connect(p); p.connect(master); } else g.connect(master); return g; };
    busMel = pan(-0.12); busArp = pan(0.28);
    noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.25), ctx.sampleRate);
    const nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    return true;
  }
  // amplitude envelope: quick attack, smooth exponential decay
  function env(t, gain, decay, out, send, attack) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + (attack || 0.005));
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    g.connect(out || master); if (send) g.connect(master.wet);
    return g;
  }
  function osc(type, f, t, end, out, detune) {
    const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; if (detune) o.detune.value = detune;
    o.connect(out); o.start(t); o.stop(end + 0.05);
    return o;
  }
  // celesta / music box: FM bell with a bright strike that settles into a pure tone
  function celesta(f, t, dec, gain, out) {
    const g = env(t, gain, dec, out, true);
    const car = osc('sine', f, t, t + dec, g);
    const mod = ctx.createOscillator(); mod.frequency.value = f * 4;
    const mi = ctx.createGain(); mi.gain.setValueAtTime(f * 1.6, t); mi.gain.exponentialRampToValueAtTime(f * 0.02, t + 0.35);
    mod.connect(mi); mi.connect(car.frequency); mod.start(t); mod.stop(t + dec + 0.05);
    osc('sine', f * 2, t, t + dec * 0.6, env(t, gain * 0.18, dec * 0.6, out, true));
  }
  function play(e, t) {
    if (e.k === 'mel') {
      const dec = Math.min(1.8, Math.max(1, e.d * BEAT * 1.8));
      celesta(e.f, t, dec, 0.13, busMel);
      if (e.glock) osc('sine', e.f * 2, t, t + 0.9, env(t, 0.035, 0.9, busMel, true)); // glockenspiel doubling, last chorus
    } else if (e.k === 'arp') { // soft harp pluck
      osc('triangle', e.f, t, t + 0.8, env(t, 0.03 * e.a, 0.8, busArp, true));
    } else if (e.k === 'bass') { // round upright-style bass
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520;
      lp.connect(env(t, 0.2, 0.95, master, false, 0.012));
      osc('sine', e.f, t, t + 0.95, lp); osc('triangle', e.f * 2, t, t + 0.4, env(t, 0.035, 0.4, lp));
    } else if (e.k === 'pad') { // warm string pad across the bar
      const len = e.d * BEAT, lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100; lp.Q.value = 0.4;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.022, t + 0.45);
      g.gain.setValueAtTime(0.022, t + len - 0.1); g.gain.exponentialRampToValueAtTime(0.0001, t + len + 0.7);
      lp.connect(g); g.connect(master); g.connect(master.wet);
      e.f.forEach((f, i) => osc('sawtooth', f, t, t + len + 0.7, lp, i % 2 ? 6 : -6));
    } else if (e.k === 'bell') { // sleigh bells: a few tiny jingles close together
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 7500; bp.Q.value = 2;
      const g = ctx.createGain(); g.gain.value = e.a ? 0.045 : 0.026; bp.connect(g); g.connect(busArp); g.connect(master.wet);
      [0, 0.011, 0.024].forEach((o, i) => {
        const s = ctx.createBufferSource(); s.buffer = noise;
        const eg = env(t + o, 1 - i * 0.3, 0.07, bp);
        s.connect(eg); s.start(t + o, Math.random() * 0.15, 0.08);
      });
    }
  }
  function tick() {
    const ahead = ctx.currentTime + 0.3;
    for (;;) {
      if (idx >= events.length) { idx = FIRST_LOOP; loopAt += LOOP * BEAT; }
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
    master.gain.linearRampToValueAtTime(0.8, now + 1.5);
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
