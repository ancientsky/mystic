// Slow cinematic camera loop behind the menus.
const SHOTS = [
  { lat: 18, lon: 118, distance: 2.9, seconds: 16 }, { lat: 30, lon: 60, distance: 2.6, seconds: 18 },
  { lat: 8, lon: 14, distance: 2.8, seconds: 18 }, { lat: 34, lon: -58, distance: 2.55, seconds: 20 },
  { lat: -12, lon: -78, distance: 2.9, seconds: 18 }, { lat: 26, lon: -172, distance: 3, seconds: 20 },
];
/** startAttract(app) → stop(). Loops until stopped; with reduced motion the globe just holds one framing. */
export function startAttract(app) {
  const r = app.renderer; let live = true;
  r.setInteractive?.(false); r.setAutoRotate?.(false);
  (async () => {
    if (app.settings.isReducedMotion()) { await r.flyTo?.({ ...SHOTS[0], seconds: 0.01 }); return; }
    while (live) {
      const t0 = performance.now();
      try { await r.playShots(SHOTS, { loop: true }); } catch (e) { console.warn('[attract]', e); return; }
      // A renderer that resolves instantly must not spin this loop.
      if (live && performance.now() - t0 < 1000) await new Promise((ok) => { setTimeout(ok, 5000); });
    }
  })();
  return () => { live = false; r.stopShots?.(); frame(app, null); };
}

/** Place the globe for a screen: right of the title column on wide windows, upper half on phones, centred elsewhere. */
export function frame(app, screen) {
  const r = app.renderer; if (typeof r?.setViewOffset !== 'function') return;
  if (screen === 'title' && innerWidth > 760) r.setViewOffset(0.17, 0);
  else if (screen === 'title') r.setViewOffset(0, 0.2);
  else r.setViewOffset(0, 0);
}
