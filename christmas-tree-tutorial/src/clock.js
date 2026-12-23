// Virtual clock: every frame of the film advances the page by exactly 1/30 s, however long it takes to draw.
(() => {
  if (window.__clock) return;
  let now = 1000, id = 1; const base = 1798000000000; // a fixed date
  const timers = new Map(); let raf = [];
  const RD = Date;
  performance.now = () => now;
  class VDate extends RD { constructor(...a) { if (a.length) super(...a); else super(base + now); } static now() { return base + now; } }
  window.Date = VDate;
  window.requestAnimationFrame = (f) => { raf.push([++id, f]); return id; };
  window.cancelAnimationFrame = (i) => { raf = raf.filter((r) => r[0] !== i); };
  window.setTimeout = (f, d = 0, ...a) => { timers.set(++id, { at: now + Math.max(0, +d || 0), f, a }); return id; };
  window.setInterval = (f, d = 0, ...a) => { timers.set(++id, { at: now + Math.max(1, +d || 0), f, a, every: Math.max(1, +d || 0) }); return id; };
  window.clearTimeout = window.clearInterval = (i) => { timers.delete(i); };
  window.__clock = { get now() { return now; }, step(dt) {
    const end = now + dt;
    for (let guard = 0; guard < 5000; guard++) {
      let best = null; for (const [i, t] of timers) if (t.at <= end && (!best || t.at < best[1].at)) best = [i, t];
      if (!best) break;
      const [i, t] = best; now = Math.max(now, t.at);
      if (t.every) t.at += t.every; else timers.delete(i);
      try { typeof t.f === 'function' && t.f(...t.a); } catch (e) { console.error(e); }
    }
    now = end;
    const q = raf; raf = []; for (const [, f] of q) try { f(now); } catch (e) { console.error(e); }
    try { document.getAnimations().forEach((a) => { if (!a.__v) { a.__v = 1; a.pause(); } a.currentTime = (+a.currentTime || 0) + dt; const e = a.effect && a.effect.getComputedTiming().endTime; if (e && a.currentTime >= e && isFinite(e)) a.finish(); }); } catch (_) {}
  } };
})();
