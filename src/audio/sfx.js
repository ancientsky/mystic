// Sound effects: one recipe per contract name, synthesised on demand.

import { createKit } from './synth.js';
import { clamp, crushCurve, db, tanhCurve } from './util.js';

const CRUSH = crushCurve(9);
const DRIVE = tanhCurve(3);
const D5 = 587.33, A5 = 880, D6 = 1174.66;

// peak: loudness target in dBFS with every volume at 1 · min: re-trigger guard (s)
// room/plate: reverb sends · duck: [dB, seconds] dip applied to the score
const META = {
  'ui.hover': { peak: -30, min: 0.045, room: 0.1 },
  'ui.click': { peak: -19, min: 0.03, room: 0.15 },
  'ui.open': { peak: -19, min: 0.08, room: 0.2, plate: 0.12 },
  'ui.close': { peak: -21, min: 0.08, room: 0.2, plate: 0.08 },
  'ui.error': { peak: -16, min: 0.15, room: 0.15 },
  'alert.minor': { peak: -15, min: 0.25, plate: 0.25 },
  'alert.major': { peak: -10, min: 0.5, plate: 0.3, duck: [3, 0.9] },
  'alert.critical': { peak: -7, min: 1.2, plate: 0.3, duck: [6, 2] },
  'decision.open': { peak: -9, min: 0.5, plate: 0.45, duck: [5, 1.2] },
  'decision.choose': { peak: -11, min: 0.15, room: 0.2, plate: 0.25 },
  deploy: { peak: -13, min: 0.12, room: 0.15, plate: 0.2 },
  arrive: { peak: -15, min: 0.12, room: 0.15, plate: 0.25 },
  'research.done': { peak: -11, min: 0.4, plate: 0.45, duck: [3, 1.2] },
  variant: { peak: -9, min: 0.8, plate: 0.5, duck: [6, 1.8] },
  pheic: { peak: -6.5, min: 3, plate: 0.5, duck: [9, 3.5] },
  milestone: { peak: -10, min: 0.5, plate: 0.45, duck: [4, 1.5] },
  tick: { peak: -26, min: 0.05, room: 0.15 },
  save: { peak: -18, min: 0.3, room: 0.1, plate: 0.2 },
  typewriter: { peak: -26, min: 0.028, room: 0.25 },
  whoosh: { peak: -14, min: 0.12, plate: 0.2 },
  impact: { peak: -6.5, min: 0.2, plate: 0.35, duck: [6, 0.9] },
  heartbeat: { peak: -9, min: 0.3, room: 0.1 },
  geiger: { peak: -20, min: 0.06, room: 0.2 },
  radio: { peak: -16, min: 0.25, room: 0.15 },
};

// Measured peak of each recipe before levelling (dBFS).
const RAW = {
  'ui.hover': -10, 'ui.click': -7.1, 'ui.open': -10.9, 'ui.close': -11.9, 'ui.error': -7.7,
  'alert.minor': -9.4, 'alert.major': -5.5, 'alert.critical': -3, 'decision.open': -3.8, 'decision.choose': -7.6,
  deploy: -7.3, arrive: -7.9, 'research.done': -6.8, variant: -5.4, pheic: -3.4, milestone: -4.8,
  tick: -11.4, save: -11.3, typewriter: -10.8, whoosh: -11.4, impact: -4.6, heartbeat: -7.7, geiger: -4, radio: -11,
};

const RECIPES = {
  'ui.hover'(k) {
    k.tone({ f: 2100, f2: 2500, d: 0.03, g: 0.5 });
    k.noise({ ft: 'highpass', f: 6000, d: 0.008, g: 0.2, a: 0.001 });
  },
  'ui.click'(k) {
    k.tone({ f: 1500, f2: 820, d: 0.045, g: 0.5, a: 0.001 });
    k.tone({ f: 330, f2: 210, d: 0.05, g: 0.4, a: 0.001 });
    k.noise({ ft: 'highpass', f: 3200, d: 0.01, g: 0.5, a: 0.0008 });
  },
  'ui.open'(k) {
    k.noise({ f: 500, f2: 3600, q: 1.2, a: 0.1, d: 0.12, g: 0.5 });
    k.tone({ at: 0.03, f: D5, d: 0.14, g: 0.3 });
    k.tone({ at: 0.09, f: A5, d: 0.22, g: 0.35 });
  },
  'ui.close'(k) {
    k.noise({ f: 3000, f2: 420, q: 1.2, a: 0.02, d: 0.16, g: 0.45 });
    k.tone({ f: A5, d: 0.1, g: 0.3 });
    k.tone({ at: 0.06, f: D5, d: 0.16, g: 0.3 });
  },
  'ui.error'(k) {
    for (const at of [0, 0.12]) {
      k.tone({ at, type: 'square', f: 185, hold: 0.05, d: 0.05, g: 0.4, lp: 1100 });
      k.tone({ at, type: 'square', f: 196, hold: 0.05, d: 0.05, g: 0.3, lp: 1100 });
    }
  },
  'alert.minor'(k) {
    k.fm({ f: A5, ratio: 2, index: 0.8, d: 0.35, g: 0.5 });
    k.fm({ at: 0.13, f: D6, ratio: 2, index: 0.7, d: 0.6, g: 0.5 });
  },
  'alert.major'(k) {
    k.boom({ f: 90, f2: 42, d: 0.7, g: 0.5, crack: 0.15 });
    for (let i = 0; i < 3; i++) {
      k.tone({ at: i * 0.17, type: 'sawtooth', f: 698.5, hold: 0.07, d: 0.07, g: 0.35, lp: 2400 });
      k.tone({ at: i * 0.17, type: 'square', f: 740, hold: 0.07, d: 0.07, g: 0.22, lp: 2000 });
    }
  },
  'alert.critical'(k) {
    k.boom({ f: 105, f2: 36, d: 1.6, g: 0.75, crack: 0.35 });
    for (let i = 0; i < 3; i++) {
      for (const [f, det, pan] of [[415.3, -8, -0.4], [415.3, 8, 0.4], [622.25, 0, 0]]) {
        k.tone({ at: i * 0.5, type: 'sawtooth', f, f2: f * 1.335, glide: 0.34, det, pan, a: 0.015, hold: 0.3, d: 0.12, g: 0.24, lp: 900, lp2: 2600, q: 1.4, curve: DRIVE });
      }
    }
  },
  'decision.open'(k) {
    k.noise({ f: 260, f2: 4200, q: 1, a: 0.42, d: 0.06, g: 0.3 });
    k.boom({ at: 0.45, f: 98, f2: 36.7, d: 1.7, g: 0.8, crack: 0.25 });
    for (const [f, d] of [[73.4, -9], [73.4, 9], [110, 4], [146.8, -5]]) {
      k.tone({ at: 0.45, type: 'sawtooth', f, det: d, a: 0.03, hold: 0.25, d: 1.3, g: 0.22, lp: 1500, lp2: 160, glide: 1.4 });
    }
    k.fm({ at: 0.5, f: D5, ratio: 3.51, index: 0.8, d: 1.6, g: 0.16, pan: -0.3 });
    k.fm({ at: 0.62, f: A5, ratio: 3.51, index: 0.8, d: 1.8, g: 0.16, pan: 0.3 });
  },
  'decision.choose'(k) {
    k.boom({ f: 150, f2: 55, d: 0.32, g: 0.7, crack: 0.3 });
    k.fm({ at: 0.05, f: D5, ratio: 2, index: 0.6, d: 0.3, g: 0.25 });
    k.fm({ at: 0.13, f: A5, ratio: 2, index: 0.6, d: 0.55, g: 0.28 });
  },
  deploy(k) {
    k.noise({ f: 280, f1: 2200, f2: 700, q: 1.1, a: 0.16, d: 0.38, g: 0.5, pan: -0.6, panTo: 0.6 });
    k.tone({ type: 'sawtooth', f: 90, f2: 210, glide: 0.4, a: 0.06, hold: 0.2, d: 0.25, g: 0.22, lp: 700 });
    [D5, 698.5, A5].forEach((f, i) => k.fm({ at: 0.08 + i * 0.08, f, ratio: 1, index: 0.9, d: 0.12, g: 0.3 }));
  },
  arrive(k) {
    k.fm({ f: A5, ratio: 1, index: 0.7, d: 0.14, g: 0.35 });
    k.fm({ at: 0.1, f: D5, ratio: 1, index: 0.7, d: 0.35, g: 0.4 });
    k.boom({ at: 0.1, f: 120, f2: 60, d: 0.25, g: 0.4, crack: 0.12 });
  },
  'research.done'(k) {
    [D5, 739.99, A5, D6, 1479.98].forEach((f, i) =>
      k.fm({ at: i * 0.075, f, ratio: 3.51, index: 0.55, indexDecay: 0.25, d: 0.9 + i * 0.2, g: 0.3, pan: -0.4 + i * 0.2 }));
    k.noise({ at: 0.28, ft: 'highpass', f: 6500, a: 0.12, d: 0.9, g: 0.05 });
    for (const f of [146.8, 220, 293.7]) k.tone({ at: 0.3, type: 'triangle', f, a: 0.12, d: 1.5, g: 0.16 });
  },
  variant(k) {
    k.boom({ f: 80, f2: 38, d: 1.4, g: 0.5, crack: 0 });
    // Tritone pair sliding against each other, then a burst of broken data.
    [[622.25, 415.3, -0.6], [440, 466.16, 0.6], [880, 587, 0]].forEach(([f, f2, pan], i) =>
      k.tone({ at: i * 0.05, f, f2, glide: 1.5, a: 0.2, hold: 0.7, d: 0.8, g: 0.2, pan, vib: [6.3, 45] }));
    k.fm({ f: 207.65, f2: 196, ratio: 1.414, index: 2.6, indexDecay: 1.4, a: 0.05, d: 1.7, g: 0.24 });
    for (let i = 0; i < 9; i++) {
      k.tone({ at: 0.15 + k.rnd() * 0.75, type: 'square', f: k.rnd.range(500, 3200), hold: 0.012, d: 0.02, g: 0.09, lp: 4000, pan: k.rnd.range(-0.8, 0.8) });
    }
  },
  pheic(k) {
    k.boom({ f: 120, f2: 30, d: 3, g: 0.75, crack: 0.45 });
    k.boom({ at: 1.5, f: 100, f2: 30, d: 2.6, g: 0.6, crack: 0.3 });
    for (const [f, d] of [[36.7, -6], [73.4, 8], [73.4, -8], [110, 3], [146.8, -4]]) {
      k.tone({ type: 'sawtooth', f, det: d, a: 0.05, hold: 1.4, d: 2.2, g: 0.15, lp: 1700, lp2: 260, glide: 3, curve: DRIVE });
    }
    for (const at of [0.1, 1.6]) for (const [f, pan] of [[293.66, -0.5], [349.23, 0.5], [440, 0]]) {
      k.tone({ at, type: 'sawtooth', f, f2: f * 1.5, glide: 0.9, a: 0.3, hold: 0.5, d: 0.7, g: 0.085, lp: 2000, pan }); // siren in chorus
    }
    k.noise({ at: 0.05, f: 900, f2: 180, q: 0.7, a: 0.03, d: 2.4, g: 0.2, color: 'pink' });
  },
  milestone(k) {
    k.boom({ f: 110, f2: 73.4, d: 0.9, g: 0.45, crack: 0.1 });
    [293.66, 440, 587.33, 739.99, 880].forEach((f, i) =>
      k.fm({ at: 0.02 * i, f, ratio: 2, index: 0.7, indexDecay: 0.5, d: 1.8, g: 0.2, pan: -0.5 + i * 0.25 }));
    k.fm({ at: 0.22, f: D6, ratio: 3.51, index: 0.5, d: 1.8, g: 0.18 });
  },
  tick(k) {
    k.tone({ f: 1900, f2: 1500, d: 0.02, g: 0.4, a: 0.0008 });
    k.noise({ f: 3600, q: 5, d: 0.018, g: 0.6, a: 0.0008 });
  },
  save(k) {
    [D5, A5, D6].forEach((f, i) => k.tone({ at: i * 0.055, type: 'triangle', f, d: 0.11, g: 0.4 }));
    k.tone({ at: 0.18, f: 180, f2: 95, d: 0.12, g: 0.4 });
    k.noise({ at: 0.18, ft: 'lowpass', f: 1500, d: 0.03, g: 0.3, a: 0.001 });
  },
  typewriter(k) {
    const p = k.rnd.range(0.82, 1.22);
    k.noise({ f: 2600 * p, q: 2.5, d: 0.016, g: 0.8, a: 0.0008 });
    k.tone({ f: 420 * p, f2: 240 * p, d: 0.028, g: 0.35, a: 0.001 });
  },
  whoosh(k) {
    k.noise({ f: 180, f1: 2600, f2: 260, q: 0.9, a: 0.28, d: 0.5, g: 0.8, pan: -0.8, panTo: 0.8, color: 'pink' });
    k.noise({ f: 90, f1: 420, f2: 80, q: 0.8, a: 0.26, d: 0.45, g: 0.5, color: 'brown' });
  },
  impact(k) {
    k.boom({ f: 130, f2: 32, d: 2, g: 0.95, crack: 0.6 });
    k.noise({ f: 3200, f2: 500, q: 0.6, d: 0.12, g: 0.4, a: 0.001 });
    [372, 547, 778].forEach((f, i) => k.tone({ f, d: 0.9 - i * 0.2, g: 0.045, det: k.rnd.range(-10, 10) }));
  },
  heartbeat(k) {
    // S1 "lub" is lower and longer than S2 "dub". The upper layer is for small speakers.
    for (const [at, f, d, g] of [[0, 62, 0.2, 0.9], [0.27, 74, 0.13, 0.6]]) {
      k.tone({ at, f: f * 1.35, f2: f * 0.75, glide: 0.09, d, g, a: 0.008 });
      k.tone({ at, type: 'triangle', f: f * 2.7, f2: f * 1.5, glide: 0.08, d: d * 0.6, g: g * 0.3, a: 0.006, lp: 420 });
      k.noise({ at, ft: 'lowpass', f: 240, d: 0.06, g: g * 0.35, a: 0.006 });
    }
  },
  geiger(k) {
    let at = 0;
    const n = 3 + Math.floor(k.rnd() * 6);
    for (let i = 0; i < n; i++) {
      k.noise({ at, ft: 'highpass', f: 2200, d: 0.004, g: k.rnd.range(0.5, 1), a: 0.0004 });
      k.tone({ at, f: 3100, f2: 1500, d: 0.007, g: 0.4, a: 0.0004 });
      at += -Math.log(1 - k.rnd() * 0.95) * 0.055 + 0.008; // Poisson arrivals, like decay counts
    }
  },
  radio(k) { k.radio({ d: k.rnd.range(0.45, 0.8), g: 0.5, crush: CRUSH }); },
};

export const SFX_NAMES = Object.keys(RECIPES);

export function createSfx(ctx, mixer, pool, noise, rnd) {
  const last = new Map();

  /** Build one recipe into `dests` at time `t`. */
  function render(name, t, gain, pan, pitch, dests, raw) {
    const m = META[name];
    const v = pool.voice(dests.dry);
    const p = v.pan(pan);
    const g = v.gain(gain * (raw ? 1 : db(m.peak - (RAW[name] ?? -6))));
    g.connect(p);
    p.connect(v.out);
    for (const send of ['room', 'plate']) {
      if (!m[send] || !dests[send]) continue;
      const s = v.gain(m[send]);
      p.connect(s);
      s.connect(dests[send]);
    }
    RECIPES[name](createKit(v, noise, rnd, t, g, pitch));
  }

  return {
    trigger(name, { pan = 0, gain = 1, pitch = 1, raw = false } = {}) {
      if (!Object.hasOwn(RECIPES, name)) return false;
      const m = META[name];
      const now = ctx.currentTime;
      if (now - (last.get(name) ?? -Infinity) < m.min) return false;
      last.set(name, now);
      const { sfx, room, plate } = mixer.inputs;
      const vary = raw ? 1 : db(rnd.range(-1.2, 0));
      const tune = (Number.isFinite(pitch) ? clamp(pitch, 0.25, 4) : 1) * (raw ? 1 : rnd.range(0.985, 1.015));
      render(name, now + 0.005, clamp(Number.isFinite(gain) ? gain : 1, 0, 2) * vary, clamp(Number.isFinite(pan) ? pan : 0, -1, 1), tune, { dry: sfx, room, plate }, raw);
      if (m.duck && gain > 0.3) mixer.duckForHit(...m.duck);
      return true;
    },
    /** Push-to-talk clicks around radio-style speech, on the voice bus. */
    squelch(open) {
      const v = pool.voice(mixer.inputs.voice);
      const k = createKit(v, noise, rnd, ctx.currentTime + 0.005, v.out);
      if (open) k.radio({ d: 0.14, g: 0.2, talk: false, crush: CRUSH });
      else {
        k.noise({ f: 1900, q: 1.5, a: 0.002, hold: 0.06, d: 0.09, g: 0.14, curve: CRUSH });
        k.tone({ at: 0.03, f: 1250, d: 0.07, g: 0.05 }); // roger tone
      }
    },
  };
}
