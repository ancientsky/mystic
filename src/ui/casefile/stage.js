// Everything a case does to the shared stage: camera, colour grade, score, ambience, and the pin that marks the place.
import { h } from '../kit/dom.js';
import { L } from './text.js';

const GRADE = { calm: ['neutral', 0.6], tension: ['cold', 0.8], crisis: ['crisis', 0.75], hope: ['hope', 0.75], elegy: ['elegy', 0.8] };
const MUSIC = { calm: ['calm', 0.3], tension: ['tension', 0.45], crisis: ['crisis', 0.55], hope: ['hope', 0.45], elegy: ['calm', 0.12] };
const TONE = { triumphant: ['victory', 0.6, 'hope'], bittersweet: ['hope', 0.35, 'hope'], pyrrhic: ['tension', 0.3, 'cold'], grim: ['calm', 0.1, 'elegy'], catastrophic: ['defeat', 0.6, 'crisis'] };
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

export function createStage(app, cf, { embedded, era }) {
  const r = () => app.renderer; const still = app.settings.isReducedMotion();
  const release = leaseCamera(app); const before = call(() => r().getCameraPose?.());
  const wasTheater = !!call(() => r().isTheater?.()); let theater = wasTheater; let entered = false; let closed = false; let shift = 0; let opening = null;
  const reticle = h('div', { class: 'cf-reticle', hidden: true, 'aria-hidden': 'true' }, h('i'), h('b'), h('span', null, L(cf.era.place)));
  const pos = { x: 0, y: 0, visible: false };
  const offFrame = app.onFrame(() => {
    const p = call(() => r().getScreenPosition(cf.era.lat, cf.era.lon, pos)) ?? pos;
    reticle.hidden = !p.visible;
    reticle.classList.toggle('is-flip', p.x > innerWidth * 0.8);
    if (p.visible) reticle.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
  });
  const pose = (close) => (theater
    ? { lat: cf.era.lat, lon: cf.era.lon, distance: close ? 1.25 : 1.9, tilt: close ? 52 : 44 }
    : { lat: cf.era.lat, lon: cf.era.lon, distance: close ? 1.62 : 2.15, tilt: close ? 40 : 24 });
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
      app.audio.setAmbience({ kind: era === 'dash' || era === 'holo' || era === 'fax' ? 'ops-room' : 'none', level: era === 'fax' ? 0.25 : 0.4 });
      if (!wasTheater && cf.kind === 'frontline' && inTaiwan(cf.era) && !still && r().enterTheater && app.settings.get('quality') !== 'low') {
        try { entered = theater = await r().enterTheater('TWN', { seconds: 2.6 }); } catch (e) { console.warn('[casefile] theatre unavailable', e); }
        if (closed) { if (entered) call(() => r().exitTheater({ seconds: 0 })); return; }
      }
      call(() => r().flyTo({ ...pose(false), seconds: still ? 0 : 4.5 }));
    },
    /** Push in once the title card is gone. */
    async approach() {
      await opening; if (closed) return;
      if (!still) app.audio.sfx('whoosh');
      const done = await call(() => r().flyTo({ ...pose(true), seconds: still ? 0 : 3.6 }));
      call(() => r().spawnPulse({ lat: cf.era.lat, lon: cf.era.lon, kind: 'alert', scale: 0.7 }));
      if (done !== false) drift();
    },
    /** Slide the globe out from under the text column; `x` is a fraction of the viewport width. */
    shift(x, force) { if (force || x !== shift) { shift = x; call(() => r().setViewOffset?.(x, x ? 0.04 : 0)); } },
    mood(m = 'calm') {
      const [grade, amount] = GRADE[m] ?? GRADE.calm; const [mood, intensity] = MUSIC[m] ?? MUSIC.calm;
      call(() => r().setMood?.({ grade, amount })); app.audio.setMusicState({ mood, intensity });
    },
    title() { call(() => r().setMood?.({ grade: 'cold', amount: 0.7 })); app.audio.setMusicState({ mood: 'briefing', intensity: 0.35 }); },
    ending(tone) {
      const [mood, intensity, grade] = TONE[tone] ?? TONE.bittersweet;
      call(() => r().setMood?.({ grade, amount: 0.9 })); app.audio.setMusicState({ mood, intensity });
      if (tone === 'catastrophic') { app.audio.sfx('impact'); if (!still) call(() => r().shake?.(0.35, 0.7)); } else if (tone === 'triumphant') app.audio.sfx('milestone');
      const p = pose(false); if (!still) call(() => r().flyTo({ ...p, distance: theater ? 2.6 : 2.7, tilt: 12, seconds: 9 }));
    },
    async close() {
      if (closed) return; closed = true; offFrame(); reticle.remove();
      call(() => r().stopShots?.()); call(() => r().setMood?.({ grade: 'neutral' })); call(() => r().setViewOffset?.(0, 0));
      if (entered) await call(() => r().exitTheater({ seconds: 1.4 }));
      release();
      if (embedded) { if (before) call(() => r().flyTo({ ...before, seconds: still ? 0 : 1.6 })); call(() => r().setInteractive(true)); }
    },
  };
}
