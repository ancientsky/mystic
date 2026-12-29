// Everything a case does to the shared stage: camera, colour grade, and the pin that marks the place.
import { h, setText } from '../kit/dom.js';
import { L } from './text.js';

const GRADE = { calm: ['neutral', 0.6], tension: ['cold', 0.8], crisis: ['crisis', 0.75], hope: ['hope', 0.75], elegy: ['elegy', 0.8] };
const TONE = { triumphant: 'hope', bittersweet: 'hope', pyrrhic: 'cold', grim: 'elegy', catastrophic: 'crisis' };
const call = (fn) => { try { const r = fn(); r?.catch?.(() => {}); return r; } catch (e) { console.warn('[casefile] stage', e); return undefined; } };

/**
 * The title screen keeps re-issuing a looping camera sequence. While a case (or the archive) directs the camera those
 * requests wait here, and run again once the lease is released. Leases nest.
 */
let leases = 0; let original = null; let owner = null; let waiting = [];
export function leaseCamera(app) {
  const r = app.renderer; if (!r?.playShots) return () => {};
  if (leases++ === 0) {
    owner = r; original = r.playShots;
    r.playShots = (shots, opts) => (opts?.loop && !opts.casefile ? new Promise((ok) => { waiting.push(ok); }) : original.call(r, shots, opts));
    call(() => r.stopShots?.());
  }
  let open = true;
  return () => {
    if (!open) return; open = false;
    if (--leases === 0) { owner.playShots = original; owner = null; const list = waiting; waiting = []; list.forEach((ok) => ok(false)); }
  };
}

export const inTaiwan = (e) => e.lat > 21.7 && e.lat < 26.5 && e.lon > 118 && e.lon < 122.3;

export function createStage(app, cf, { embedded, score }) {
  const r = () => app.renderer; const still = app.settings.isReducedMotion();
  const release = leaseCamera(app); const before = call(() => r().getCameraPose?.());
  const wasTheater = !!call(() => r().isTheater?.()); let theater = wasTheater; let entered = false; let closed = false; let shift = 0; let opening = null; let here = cf.era; let legs = 0; const trail = [];
  const label = h('span', null, L(cf.era.place)); const reticle = h('div', { class: 'cf-reticle', hidden: true, 'aria-hidden': 'true' }, h('i'), h('b'), label);
  const pos = { x: 0, y: 0, visible: false };
  const offFrame = app.onFrame(() => {
    const p = call(() => r().getScreenPosition(here.lat, here.lon, pos)) ?? pos;
    reticle.hidden = !p.visible;
    reticle.classList.toggle('is-flip', p.x > innerWidth * 0.8);
    if (p.visible) reticle.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
  });
  const pose = (close) => (theater
    ? { lat: here.lat, lon: here.lon, distance: close ? 1.25 : 1.9, tilt: close ? 52 : 44 }
    : { lat: here.lat, lon: here.lon, distance: close ? 1.62 : 2.15, tilt: close ? 40 : 24 });
  const drift = () => {
    if (still || closed) return;
    const p = pose(true);
    call(() => r().playShots([{ ...p, distance: p.distance * 0.93, heading: theater ? 10 : 5, seconds: 90, ease: 'linear' }], { casefile: true }));
  };

  return {
    reticle,
    open() { return (opening ??= this._open()); },
    async _open() {
      call(() => r().setInteractive(false)); call(() => r().setAutoRotate(false));
      if (!wasTheater && cf.kind === 'frontline' && inTaiwan(cf.era) && !still && r().enterTheater && app.settings.get('quality') !== 'low') {
        try { entered = theater = await r().enterTheater('TWN', { seconds: 2.6 }); } catch (e) { console.warn('[casefile] theatre unavailable', e); }
        if (closed) return;
      }
      call(() => r().flyTo({ ...pose(false), seconds: still ? 0 : 4.5 }));
    },
    /** Push in once the title card is gone. */
    async approach() {
      const leg = ++legs; await opening; if (closed || leg !== legs) return;
      if (!still) score.sfx('whoosh');
      const done = await call(() => r().flyTo({ ...pose(true), seconds: still ? 0 : 3.6 }));
      if (closed || leg !== legs) return; call(() => r().spawnPulse({ lat: here.lat, lon: here.lon, kind: 'alert', scale: 0.7 }));
      if (done !== false) drift();
    },
    /** A case that travels: the camera, the pin and a trail of the legs so far follow the scene's own `at`. */
    travel(places) {
      const next = places.at(-1); if (!next || next === here) return;
      here = next; setText(label, L(here.place));
      // The arcs belong to the host's own map inside a campaign, so only the archive draws them.
      if (!embedded && !theater) {
        trail.length = 0; for (let i = 1; i < places.length; i++) trail.push({ id: `cf-leg-${i}`, from: [places[i - 1].lat, places[i - 1].lon], to: [places[i].lat, places[i].lon], load: 0.35, infected: 0.55 });
        call(() => r().setFlights?.(trail));
      }
      this.approach();
    },
    /** Slide the globe out from under the text column; `x` is a fraction of the viewport width. */
    shift(x, force) { if (force || x !== shift) { shift = x; call(() => r().setViewOffset?.(x, x ? 0.04 : 0)); } },
    mood(m = 'calm') {
      const [grade, amount] = GRADE[m] ?? GRADE.calm;
      call(() => r().setMood?.({ grade, amount }));
    },
    title() { call(() => r().setMood?.({ grade: 'cold', amount: 0.7 })); },
    ending(tone) {
      call(() => r().setMood?.({ grade: TONE[tone] ?? TONE.bittersweet, amount: 0.9 }));
      const p = pose(false); if (!still) call(() => r().flyTo({ ...p, distance: theater ? 2.6 : 2.7, tilt: 12, seconds: 9 }));
    },
    async close() {
      if (closed) return; closed = true; offFrame(); reticle.remove();
      if (trail.length) call(() => r().setFlights?.([]));
      call(() => r().stopShots?.()); call(() => r().setMood?.({ grade: 'neutral' })); call(() => r().setViewOffset?.(0, 0));
      // Leaving during the fly-in: let the theatre finish opening first, or it would open again over the caller's view.
      await opening; if (entered) await call(() => r().exitTheater({ seconds: 1.4 }));
      release();
      if (embedded) { if (before) call(() => r().flyTo({ ...before, seconds: still ? 0 : 1.6 })); call(() => r().setInteractive(true)); }
    },
  };
}
