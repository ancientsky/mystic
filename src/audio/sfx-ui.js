// Interface and event cues. Tuned elements take their notes from the chord the
// score is playing, so a notification is never out of key.

import { playCbs } from './cbs.js';
import { crushCurve, mtof, tanhCurve } from './util.js';

export const CRUSH = crushCurve(9);
const DRIVE = tanhCurve(3);

/** A braam built like a session: low brass, basses, sub and metal, with the attack folded over. */
function braam(k, { at = 0, d = 2.4, g = 0.8, root = 38 }) {
  [[root - 12, -0.2], [root, 0.25], [root + 7, -0.3], [root + 12, 0.3]].forEach(([m, pan], i) =>
    k.smp('trombone_f', m, { at: at + i * 0.006, d, g: g * (i > 1 ? 0.5 : 1), pan, a: 0.02, r: 0.7 }));
  k.smp('tuba', root - 12, { at, d, g: g * 0.9, a: 0.02, r: 0.8 });
  k.smp('horn_f', root + 12, { at, d: d * 0.8, g: g * 0.5, a: 0.03, r: 0.8, pan: -0.5 });
  for (const det of [-9, 8]) k.tone({ at, type: 'sawtooth', f: mtof(root - 12), det, a: 0.02, hold: d * 0.5, d: d * 0.7, g: g * 0.22, lp: 1100, lp2: 170, glide: d, curve: DRIVE });
  k.tone({ at, f: mtof(root - 12) * 1.04, f2: mtof(root - 12), a: 0.01, hold: d * 0.4, d, g: g * 0.5 });
}

export const UI = {
  // Interface: small, dry, made of felt, wood and paper rather than beeps
  'ui.hover'(k) {
    k.noise({ f: 2400, q: 1.4, d: 0.018, g: 0.35, a: 0.002 });
    k.tone({ f: 620, f2: 540, d: 0.022, g: 0.25, a: 0.002 });
  },
  'ui.click'(k) {
    k.noise({ f: 1900, q: 1, d: 0.012, g: 0.6, a: 0.0008 });
    k.tone({ f: 260, f2: 150, d: 0.05, g: 0.55, a: 0.001 });
    k.noise({ at: 0.035, f: 3100, q: 2, d: 0.008, g: 0.14, a: 0.0008 }); // the key coming back up
  },
  'ui.open'(k) {
    k.noise({ f: 420, f2: 2400, q: 0.8, a: 0.09, d: 0.14, g: 0.4, color: 'pink' });
    k.tone({ at: 0.02, f: 190, f2: 260, d: 0.09, g: 0.25 });
    k.chord(74, 2).forEach((m, i) => k.smp('glock', m + 12, { at: 0.05 + i * 0.05, d: 0.5, g: 0.1, lp: 5000 }));
  },
  'ui.close'(k) {
    k.noise({ f: 2200, f2: 320, q: 0.8, a: 0.02, d: 0.17, g: 0.4, color: 'pink' });
    k.tone({ at: 0.07, f: 170, f2: 95, d: 0.08, g: 0.45, a: 0.002 });
  },
  'ui.error'(k) {
    for (const at of [0, 0.13]) {
      k.tone({ at, f: 132, f2: 118, hold: 0.03, d: 0.08, g: 0.6, a: 0.003 });
      k.tone({ at, type: 'triangle', f: 187, hold: 0.03, d: 0.06, g: 0.3, a: 0.003 });
      k.noise({ at, f: 900, q: 1, d: 0.02, g: 0.3, a: 0.001 });
    }
  },
  save(k) {
    k.noise({ f: 1500, q: 1.2, d: 0.014, g: 0.4, a: 0.001 });
    k.tone({ at: 0.05, f: 180, f2: 92, d: 0.12, g: 0.5, a: 0.002 });
    k.chord(74, 2).forEach((m, i) => k.smp('chime', m, { at: 0.09 + i * 0.09, d: 0.9, g: 0.16 }));
  },
  tick(k) {
    k.noise({ f: 3300, q: 4, d: 0.012, g: 0.6, a: 0.0006 });
    k.tone({ f: 1250, f2: 900, d: 0.018, g: 0.25, a: 0.0008 });
  },
  typewriter(k) {
    const p = k.rnd.range(0.84, 1.18);
    k.noise({ f: 2500 * p, q: 2.2, d: 0.012, g: 0.8, a: 0.0006 });
    k.noise({ at: 0.004, f: 900 * p, q: 1.2, d: 0.03, g: 0.4, a: 0.001 });
    k.tone({ f: 210 * p, f2: 130 * p, d: 0.035, g: 0.35, a: 0.001 });
  },
  notify(k) {
    const [a, b] = k.chord(76, 2);
    k.tone({ f: mtof(a), d: 0.22, g: 0.3 }); k.fm({ f: mtof(a), ratio: 3, index: 0.5, d: 0.16, g: 0.16 });
    k.tone({ at: 0.09, f: mtof(b), d: 0.38, g: 0.3 }); k.fm({ at: 0.09, f: mtof(b), ratio: 3, index: 0.5, d: 0.25, g: 0.16 });
  },
  'notify.swarm'(k) { // one phone, then a table of them, then a city
    const notes = k.chord(74, 6);
    let at = 0;
    for (let i = 0; i < 70 && at < 6.4; i++) {
      const far = Math.min(1, i / 26);
      const m = k.rnd.pick(notes) + (k.rnd.chance(0.18) ? 1 : 0);
      const pan = k.rnd.range(-1, 1) * Math.min(1, 0.15 + far);
      k.tone({ at, f: mtof(m), d: 0.2, g: 0.3 * (1 - far * 0.55), pan, lp: 6000 - far * 3400 });
      if (i < 24) k.tone({ at: at + 0.08, f: mtof(m) * 1.335, d: 0.26, g: 0.26 * (1 - far * 0.55), pan });
      at += Math.max(0.035, 0.75 * 0.84 ** i);
    }
    k.noise({ at: 2.4, f: 900, f2: 2600, q: 0.6, a: 3.4, d: 0.5, g: 0.1, color: 'pink' });
  },
  'phone.buzz'(k) { // our own alert: a handset shivering on a wooden desk
    for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) {
      const at = r * 0.62 + i * 0.032;
      k.tone({ at, type: 'triangle', f: 158, d: 0.026, g: 0.5, a: 0.003, pan: 0.1 });
      k.noise({ at, f: 640, q: 2, d: 0.016, g: 0.3, a: 0.001 });
    }
  },

  'alert.cbs'(k, opts) { playCbs(k, opts); },

  // Alerts and decisions
  'alert.minor'(k) {
    k.chord(74, 2).forEach((m, i) => { k.smp('chime', m, { at: i * 0.13, d: 1.2, g: 0.3 }); k.tone({ at: i * 0.13, f: mtof(m), d: 0.4, g: 0.12 }); });
  },
  'alert.major'(k) {
    const [r, , s] = k.chord(38, 3);
    k.hit('bass1', { g: 0.6, d: 2 });
    for (let i = 0; i < 3; i++) {
      k.smp('horn_f', r + 24, { at: i * 0.19, d: 0.1, g: 0.5 - i * 0.06, a: 0.008, r: 0.25, pan: -0.3 });
      k.smp('mute_tpt', s + 24, { at: i * 0.19, d: 0.09, g: 0.36 - i * 0.05, a: 0.006, r: 0.2, pan: 0.25 });
    }
    k.smp('cb', r - 12 < 28 ? r : r - 12, { d: 1.2, g: 0.5, a: 0.04, r: 0.8 });
  },
  'alert.critical'(k) {
    const [r] = k.chord(36, 1);
    k.boom({ f: 95, f2: 33, d: 1.8, g: 0.6, crack: 0.2 });
    k.hit('giant1', { g: 0.8, d: 3, rate: 0.8 });
    for (let i = 0; i < 3; i++) for (const [m, pan] of [[r + 12, 0.3], [r + 13, -0.3], [r + 18, 0]]) {
      k.smp('trombone_f', m, { at: i * 0.52, d: 0.28, g: 0.42 - i * 0.08, a: 0.015, r: 0.4, pan });
    }
    k.smp('vn_trem', r + 43, { at: 0.02, d: 1.9, g: 0.25, a: 0.4, r: 0.8 });
  },
  'decision.open'(k) {
    const [r, f] = k.chord(36, 2);
    k.hit('swell', { d: 0.45, g: 0.3, cresc: true, r: 0.05, from: 0.6 });
    k.noise({ f: 260, f2: 3200, q: 0.9, a: 0.42, d: 0.05, g: 0.12, color: 'pink' });
    k.hit('bass2', { at: 0.45, g: 0.85, d: 3 });
    k.boom({ at: 0.45, f: 88, f2: 36.7, d: 1.8, g: 0.5, crack: 0.05 });
    k.smp('piano_f', r, { at: 0.45, d: 3, g: 0.6, r: 1 });
    k.smp('piano_f', r > 37 ? r - 12 : r + 12, { at: 0.455, d: 3, g: 0.5, r: 1 });
    k.smp('vc_f', f + 12, { at: 0.42, d: 1.4, g: 0.3, a: 0.15, r: 1 });
    k.smp('chime', r + 48, { at: 0.6, d: 2, g: 0.14, pan: 0.3 });
  },
  'decision.choose'(k) {
    const [r, , f] = k.chord(48, 3);
    k.noise({ f: 1200, q: 0.8, d: 0.025, g: 0.5, a: 0.001 });
    k.boom({ f: 140, f2: 52, d: 0.35, g: 0.5, crack: 0.15 });
    k.smp('timp', Math.max(40, r - 12), { d: 0.9, g: 0.5, r: 0.5 });
    k.smp('vc_pizz', r, { at: 0.01, d: 0.8, g: 0.4 });
    k.smp('chime', f + 24, { at: 0.07, d: 1.3, g: 0.2 });
  },

  // Operations
  deploy(k) {
    k.noise({ f: 240, f1: 1700, f2: 520, q: 0.9, a: 0.18, d: 0.5, g: 0.5, pan: -0.6, panTo: 0.6, color: 'pink' });
    k.tone({ type: 'sawtooth', f: 62, f2: 118, glide: 0.5, a: 0.08, hold: 0.25, d: 0.35, g: 0.2, lp: 420 });
    k.hit('frame1', { at: 0.02, g: 0.4, d: 0.8 }); k.hit('frame2', { at: 0.2, g: 0.28, d: 0.8 });
    k.radio({ at: 0.32, d: 0.2, g: 0.09, crush: CRUSH });
  },
  arrive(k) {
    k.tone({ f: 120, f2: 55, d: 0.28, g: 0.55, a: 0.002 });
    k.noise({ f: 700, q: 0.8, d: 0.06, g: 0.4, a: 0.001 });
    k.noise({ at: 0.07, f: 1600, f2: 500, q: 0.8, a: 0.02, d: 0.35, g: 0.18, color: 'pink' });
    k.chord(72, 2).reverse().forEach((m, i) => k.smp('chime', m, { at: 0.1 + i * 0.1, d: 0.8, g: 0.14 }));
  },
  'research.done'(k) {
    k.chord(62, 6).forEach((m, i) => k.smp(i < 3 ? 'harp' : 'glock', i < 3 ? m : m + 12, { at: i * 0.075, d: 2, g: i < 3 ? 0.4 : 0.15, pan: -0.5 + i * 0.2, r: 1 }));
    k.chord(50, 3).forEach((m, i) => k.smp(i ? 'va' : 'vc_p', m, { at: 0.25, d: 1.2, g: 0.28, a: 0.35, r: 0.9, pan: i * 0.3 - 0.3 }));
  },
  radio(k) { k.radio({ d: k.rnd.range(0.45, 0.8), g: 0.5, crush: CRUSH }); },
  milestone(k) {
    const c = k.chord(48, 5);
    k.smp('timp', Math.min(57, Math.max(40, c[0] - 12)), { d: 1.4, g: 0.7, r: 0.8 });
    c.slice(0, 3).forEach((m, i) => k.smp('horn_p', m, { at: 0.02 + i * 0.05, d: 1.3, g: 0.45, a: 0.05, r: 0.9, pan: -0.4 }));
    k.chord(74, 4).forEach((m, i) => k.smp('glock', m + 12, { at: 0.12 + i * 0.07, d: 1.8, g: 0.14, pan: -0.3 + i * 0.25 }));
    c.slice(1, 4).forEach((m, i) => k.smp('vn_p', m + 12, { at: 0.05, d: 1.5, g: 0.28, a: 0.3, r: 1, pan: i * 0.3 - 0.4 }));
  },

  // Drama
  variant(k) {
    const [r] = k.chord(57, 1);
    k.hit('gong_scrape', { g: 0.5, d: 3, r: 0.8 });
    k.boom({ at: 0.35, f: 70, f2: 32, d: 1.8, g: 0.5, crack: 0 });
    [[r, r - 1, -0.6], [r + 6, r + 7, 0.6]].forEach(([a, b, pan]) =>
      k.tone({ at: 0.2, f: mtof(a), f2: mtof(b), glide: 1.8, a: 0.5, hold: 0.6, d: 1, g: 0.1, pan, vib: [5.7, 30] }));
    k.smp('vn_trem', r + 13, { at: 0.2, d: 1.6, g: 0.3, a: 0.6, r: 0.9, pan: -0.3 });
    k.smp('vibes_bow', r + 18, { at: 0.4, d: 2, g: 0.2, a: 0.3, r: 1, pan: 0.4 });
  },
  pheic(k) { // the only full braam in the game
    const [r] = k.chord(36, 1);
    k.hit('giant2', { g: 0.95, d: 4, rate: 0.7 }); k.hit('gong', { g: 0.45, d: 6, r: 1.5 });
    k.boom({ f: 105, f2: 29, d: 3, g: 0.6, crack: 0.2 });
    braam(k, { d: 2, g: 0.55, root: r });
    k.hit('giant1', { at: 2.6, g: 0.75, d: 4, rate: 0.7 });
    braam(k, { at: 2.6, d: 2.2, g: 0.42, root: r });
    k.smp('vn_trem', r + 49, { at: 0.3, d: 4.2, g: 0.18, a: 1.8, r: 1.4 });
  },
  impact(k) {
    k.hit('bass1', { g: 0.95, d: 4, rate: 0.8 }); k.hit('giant3', { at: 0.004, g: 0.5, d: 3, rate: 0.75 });
    k.boom({ f: 120, f2: 30, d: 2.2, g: 0.6, crack: 0.28 });
    k.noise({ at: 0.03, f: 900, f2: 160, q: 0.5, a: 0.02, d: 1.6, g: 0.12, color: 'pink' });
  },
  braam(k) { braam(k, { root: k.chord(36, 1)[0] }); },
  'sub.drop'(k) {
    k.tone({ f: 92, f2: 24, glide: 2.4, a: 0.03, hold: 1, d: 1.8, g: 0.85 });
    k.tone({ type: 'triangle', f: 184, f2: 48, glide: 2.4, a: 0.03, hold: 0.8, d: 1.4, g: 0.14, lp: 300 });
  },
  riser(k) {
    k.noise({ f: 260, f2: 5200, q: 1, a: 2.8, d: 0.06, g: 0.35 });
    k.hit('swell', { at: 0, d: 2.85, g: 0.45, cresc: true, r: 0.08 });
    k.smp('vn_trem', k.chord(69, 1)[0], { d: 2.85, g: 0.5, cresc: true, r: 0.08 });
  },
  whoosh(k) {
    k.noise({ f: 180, f1: 2100, f2: 240, q: 0.7, a: 0.3, d: 0.55, g: 0.8, pan: -0.8, panTo: 0.8, color: 'pink' });
    k.noise({ f: 80, f1: 380, f2: 70, q: 0.7, a: 0.28, d: 0.5, g: 0.6, color: 'brown', pan: -0.5, panTo: 0.5 });
  },
  heartbeat(k) {
    for (const [at, f, d, g] of [[0, 60, 0.22, 0.95], [0.29, 72, 0.14, 0.6]]) {
      k.tone({ at, f: f * 1.35, f2: f * 0.72, glide: 0.1, d, g, a: 0.01 });
      k.tone({ at, type: 'triangle', f: f * 2.6, f2: f * 1.5, glide: 0.08, d: d * 0.6, g: g * 0.22, a: 0.008, lp: 380 });
      k.noise({ at, ft: 'lowpass', f: 200, d: 0.07, g: g * 0.35, a: 0.008, color: 'brown' });
    }
  },
  geiger(k) {
    let at = 0;
    for (let i = 0, n = 3 + Math.floor(k.rnd() * 6); i < n; i++) {
      k.noise({ at, ft: 'highpass', f: 1800, lp: 7000, d: 0.004, g: k.rnd.range(0.5, 1), a: 0.0004 });
      k.tone({ at, f: 2600, f2: 1300, d: 0.007, g: 0.4, a: 0.0004 });
      at += -Math.log(1 - k.rnd() * 0.95) * 0.055 + 0.008; // Poisson arrivals, like decay counts
    }
  },

  // Case-file checkpoints: the verdict should be audible with the eyes shut
  'checkpoint.decisive'(k) { // opens: a full, rooted chord, brass and light on top
    const c = [38, 50, 57, 62, 66, 69];
    k.smp('timp', 50, { d: 1.2, g: 0.6, r: 0.6 });
    c.forEach((m, i) => k.smp(i < 2 ? 'vc_f' : i < 4 ? 'horn_p' : 'vn_f', m, { at: i * 0.03, d: 1.8, g: 0.36, a: 0.06, r: 1, pan: [0.4, 0.3, -0.4, -0.3, -0.5, -0.3][i] }));
    [86, 90, 93].forEach((m, i) => k.smp('glock', m, { at: 0.25 + i * 0.1, d: 1.6, g: 0.14 }));
  },
  'checkpoint.helped'(k) { // half a cadence: warm, not finished
    [55, 62, 67, 69].forEach((m, i) => k.smp(i < 1 ? 'vc_p' : i < 3 ? 'va' : 'clarinet', m, { at: i * 0.05, d: 1.3, g: 0.34, a: 0.1, r: 0.9, pan: i * 0.2 - 0.3 }));
    k.smp('harp', 74, { at: 0.2, d: 1.6, g: 0.3 });
  },
  'checkpoint.theatre'(k) { // looks like a fanfare; nothing underneath
    [62, 66, 69].forEach((m, i) => k.smp('mute_tpt', m, { at: i * 0.12, d: i === 2 ? 0.5 : 0.09, g: 0.36, a: 0.008, r: 0.15 }));
    k.hit('field1', { at: 0, g: 0.3, d: 0.4 }); k.hit('field2', { at: 0.24, g: 0.3, d: 0.4 });
    k.smp('vn_pizz', 57, { at: 0.95, d: 0.5, g: 0.35 }); k.smp('vc_pizz', 44, { at: 1.15, d: 0.6, g: 0.4 }); // and it falls off the table
  },
  'checkpoint.backfired'(k) { // the chord turns over and sinks
    [[45, 44], [57, 56], [60, 59], [64, 63]].forEach(([a, b], i) => {
      k.smp(i < 1 ? 'cb' : 'va', a, { d: 0.55, g: 0.34, a: 0.05, r: 0.3, pan: i * 0.2 - 0.3 });
      k.smp(i < 1 ? 'cb' : 'va', b, { at: 0.6, d: 1.6, g: 0.38, a: 0.05, r: 1, pan: i * 0.2 - 0.3 });
    });
    k.hit('gong_soft', { at: 0.6, g: 0.5, d: 3, r: 1 });
    k.smp('trombone', 38, { at: 0.6, d: 1.6, g: 0.4, a: 0.08, r: 0.9 });
  },
};

// peak: loudness target in dBFS with every volume at 1 · min: re-trigger guard (s)
// room/plate: reverb sends · duck: [dB, seconds] dip applied to the score
export const UI_META = {
  'ui.hover': { peak: -32, min: 0.045, room: 0.1 }, 'ui.click': { peak: -21, min: 0.03, room: 0.15 },
  'ui.open': { peak: -22, min: 0.08, room: 0.2, plate: 0.12 }, 'ui.close': { peak: -23, min: 0.08, room: 0.2 },
  'ui.error': { peak: -17, min: 0.15, room: 0.2 }, save: { peak: -20, min: 0.3, room: 0.1, plate: 0.2 },
  tick: { peak: -27, min: 0.05, room: 0.15 }, typewriter: { peak: -26, min: 0.028, room: 0.25 },
  notify: { peak: -18, min: 0.1, room: 0.3 }, 'notify.swarm': { peak: -11, min: 5, room: 0.3, plate: 0.15, duck: [4, 5] },
  'alert.cbs': { peak: -16.5, min: 90, room: 0.12, duck: [3, 1.6] },
  'phone.buzz': { peak: -16, min: 1.5, room: 0.3 },
  'alert.minor': { peak: -16, min: 0.25, plate: 0.3 }, 'alert.major': { peak: -10, min: 0.5, plate: 0.35, duck: [3, 0.9] },
  'alert.critical': { peak: -7, min: 1.2, plate: 0.35, duck: [6, 2] },
  'decision.open': { peak: -9, min: 0.5, plate: 0.4, duck: [5, 1.2] }, 'decision.choose': { peak: -12, min: 0.15, room: 0.2, plate: 0.25 },
  deploy: { peak: -13, min: 0.12, room: 0.15, plate: 0.2 }, arrive: { peak: -15, min: 0.12, room: 0.15, plate: 0.25 },
  'research.done': { peak: -12, min: 0.4, plate: 0.5, duck: [3, 1.2] }, radio: { peak: -17, min: 0.25, room: 0.15 },
  milestone: { peak: -10, min: 0.5, plate: 0.5, duck: [4, 1.5] },
  variant: { peak: -10, min: 0.8, plate: 0.5, duck: [6, 1.8] }, pheic: { peak: -6.5, min: 3, plate: 0.45, duck: [9, 4.5] },
  impact: { peak: -6.5, min: 0.2, plate: 0.35, duck: [6, 0.9] }, braam: { peak: -7, min: 1.5, plate: 0.45, duck: [7, 2.2] },
  'sub.drop': { peak: -8, min: 1.5, duck: [4, 2] }, riser: { peak: -12, min: 1.5, plate: 0.3 }, whoosh: { peak: -14, min: 0.12, plate: 0.2 },
  heartbeat: { peak: -10, min: 0.3, room: 0.1 }, geiger: { peak: -22, min: 0.06, room: 0.25 },
  'checkpoint.decisive': { peak: -10, min: 1, plate: 0.5, duck: [5, 1.8] }, 'checkpoint.helped': { peak: -13, min: 1, plate: 0.5, duck: [4, 1.4] },
  'checkpoint.theatre': { peak: -12, min: 1, room: 0.4, duck: [5, 1.6] }, 'checkpoint.backfired': { peak: -10, min: 1, plate: 0.5, duck: [6, 2] },
};
