// The camera behind the menus: one hero shot, then a slow low orbit. Also frames the globe for each screen and flies
// to the place of a story when the title is left alone (idle.js).
const ORBIT = [
  { lat: 16, lon: 128, distance: 2.62, tilt: 10, roll: -4, seconds: 26 }, { lat: 28, lon: 72, distance: 2.4, tilt: 14, roll: -6, seconds: 28 },
  { lat: 6, lon: 18, distance: 2.7, tilt: 8, roll: -3, seconds: 28 }, { lat: 32, lon: -52, distance: 2.45, tilt: 14, roll: -6, seconds: 30 },
  { lat: -10, lon: -84, distance: 2.75, tilt: 8, roll: -3, seconds: 28 }, { lat: 22, lon: -168, distance: 2.6, tilt: 12, roll: -5, seconds: 30 },
];
// Screens that leave the camera to us. Archives, campaigns and cutscenes fly it themselves and must not be interrupted.
const OURS = new Set(['title', 'newgame', 'saves', 'settings', 'codex', 'credits', 'calibrate', 'daily', 'career', 'theatre', 'missing']);
const wait = (ms) => new Promise((ok) => { setTimeout(ok, ms); });
let holding = false; let heroDone = false;

/** startAttract(app) → stop(). With reduced motion the globe holds one framing. */
export function startAttract(app) {
  const r = app.renderer; let live = true;
  const free = () => !holding && !app.session && document.documentElement.dataset.cine !== 'on' && OURS.has(app.ui.router.current() ?? 'title');
  r.setInteractive?.(false); r.setAutoRotate?.(false);
  (async () => {
    if (app.settings.isReducedMotion()) { r.setMood?.({ grade: 'cold', amount: 0.35 }); await r.flyTo?.({ ...ORBIT[0], roll: 0, seconds: 0.01 }); return; }
    while (live) {
      if (!free()) { await wait(500); continue; }
      frame(app, app.ui.router.current()); // a cutscene or another screen may have moved the frame
      r.setMood?.({ grade: 'cold', amount: 0.35, seconds: 3 }); r.setHandheld?.(0.5);
      const t0 = performance.now();
      try { await r.playShots(ORBIT, { loop: true }); } catch (e) { console.warn('[attract]', e); return; }
      if (performance.now() - t0 < 1000) await wait(5000); else await wait(300); // someone else took the camera
    }
  })();
  return () => { live = false; holding = false; r.stopShots?.(); r.setHandheld?.(0); r.setMood?.({ grade: 'neutral', amount: 0 }); frame(app, null); };
}

/** Opening of the title, once per visit: the globe turns out of the night towards the western Pacific. */
export async function hero(app) {
  const r = app.renderer; if (heroDone || app.settings.isReducedMotion() || !r.playEstablishing) return;
  heroDone = true; holding = true;
  try { await r.playEstablishing({ lat: 20, lon: 121, distance: 2.55, seconds: 15 }); } catch (e) { console.warn('[attract] hero', e); }
  holding = false; r.setSunMode?.('camera');
}

/** Film stock for the year of a story. */
export const gradeFor = (year) => (year < 1935 ? ['archive', 0.8] : year < 1980 ? ['kodachrome', 0.85] : year < 2004 ? ['videotape', 0.85] : ['cold', 0.45]);
/** Leave the orbit and pass slowly over one place. */
export function visit(app, { lat, lon, year }) {
  const r = app.renderer; const [grade, amount] = gradeFor(year);
  holding = true; r.setMood?.({ grade, amount, seconds: 3.5 });
  if (r.setSafeArea) r.setSafeArea({ top: 0.11, bottom: 0.32, anchor: [0.6, 0.5], fit: false });
  Promise.resolve(r.playShots?.([
    { lat, lon: lon - 5, distance: 2.15, tilt: 16, seconds: 5, ease: 'inOutSine' },
    { lat, lon: lon + 3, distance: 1.72, tilt: 32, heading: 10, dof: 0.35, seconds: 14, ease: 'outCubic' },
  ])).catch(() => {});
}
/** Back to the title orbit after visit(). */
export function leave(app) { holding = false; app.renderer.stopShots?.(); frame(app, app.ui.router.current()); }

/** Place the globe for a screen: right of the title column on wide windows, upper half on phones, centred elsewhere. */
export function frame(app, screen) {
  const r = app.renderer;
  if (r?.setSafeArea) {
    if (screen === 'title' && innerWidth > 760) r.setSafeArea({ left: 0.4, anchor: [0.56, 0.56], fit: false });
    else if (screen === 'title') r.setSafeArea({ bottom: 0.45, anchor: [0.5, 0.5] });
    else r.setSafeArea(null);
  } else if (screen === 'title' && innerWidth > 760) r?.setViewOffset?.(0.17, 0);
  else r?.setViewOffset?.(0, screen === 'title' ? 0.2 : 0);
}
