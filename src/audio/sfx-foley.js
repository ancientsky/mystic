// Foley: the objects in the room. Paper, telephones, machines, doors, streets.

import { CRUSH } from './sfx-ui.js';

export function paper(k, { at = 0, g = 0.5, d = 0.45 } = {}) {
  k.noise({ at, f: 2600, f2: 4200, q: 0.7, a: d * 0.3, d: d * 0.6, g: g * 0.5 });
  for (let i = 0, n = 9 + Math.floor(k.rnd() * 7); i < n; i++) { // crackle: fibres letting go
    k.noise({ at: at + k.rnd() * d, f: k.rnd.range(1800, 6500), q: 1.5, d: k.rnd.range(0.004, 0.02), g: g * k.rnd.range(0.2, 0.9), a: 0.0008 });
  }
}
export function keys(k, { n = 9, g = 0.5, at = 0 } = {}) {
  let x = at;
  for (let i = 0; i < n; i++) {
    const p = k.rnd.range(0.85, 1.15);
    k.noise({ at: x, f: 1700 * p, q: 1.6, d: 0.014, g: g * k.rnd.range(0.5, 1), a: 0.001 });
    k.tone({ at: x, f: 210 * p, f2: 140, d: 0.025, g: g * 0.35, a: 0.001 });
    x += k.rnd.chance(0.12) ? k.rnd.range(0.2, 0.5) : k.rnd.range(0.055, 0.15);
  }
  return x;
}
export function steps(k, { n = 6, g = 0.5, at = 0, pan = -0.6, panTo = 0.6, gap = 0.54 } = {}) {
  for (let i = 0; i < n; i++) {
    const x = at + i * gap + k.rnd.range(-0.015, 0.015);
    const p = pan + (panTo - pan) * (i / Math.max(1, n - 1));
    k.tone({ at: x, f: 110, f2: 62, d: 0.07, g: g * 0.8, a: 0.003, pan: p });
    k.noise({ at: x, f: 620, q: 0.8, d: 0.035, g: g * 0.6, a: 0.002, pan: p });
    k.noise({ at: x + 0.07, f: 1500, q: 0.9, d: 0.03, g: g * 0.25, a: 0.004, pan: p });
  }
}
export function scooter(k, { at = 0, d = 4.5, g = 0.5, from = -0.9 } = {}) {
  // A 125 cc single: firing rate, its half order, exhaust noise; Doppler as it passes.
  const mid = d * 0.5;
  for (const [f, a, lp] of [[86, 0.5, 700], [43, 0.4, 260], [172, 0.2, 1500]]) {
    k.tone({ at, type: 'sawtooth', f: f * 1.06, f2: f * 0.9, glide: d, a: mid, d: d * 0.55, g: g * a, lp, pan: from, panTo: -from });
  }
  k.noise({ at, f: 520, f2: 380, q: 0.7, a: mid, d: d * 0.5, g: g * 0.35, color: 'pink', pan: from, panTo: -from });
}
export function gust(k, { at = 0, d = 4, g = 0.6 } = {}) {
  k.noise({ at, f: 220, f1: 620, f2: 200, q: 1.4, a: d * 0.45, d: d * 0.55, g, color: 'pink', pan: -0.5, panTo: 0.4 });
  k.noise({ at: at + d * 0.1, f: 900, f1: 1900, f2: 700, q: 3, a: d * 0.4, d: d * 0.4, g: g * 0.16, color: 'pink', pan: 0.3, panTo: -0.4 });
}
export function beep(k, { at = 0, f = 930, g = 0.4, d = 0.09, pan } = {}) {
  k.tone({ at, f, hold: d, d: 0.04, g, a: 0.004, pan });
  k.tone({ at, f: f * 3, hold: d, d: 0.03, g: g * 0.1, a: 0.004, pan });
}
/** One breath of a ventilator: valve, inspiration, valve, expiration. */
export function breath(k, { at = 0, g = 0.5, d = 3.2 } = {}) {
  k.noise({ at, f: 1500, q: 1, d: 0.03, g: g * 0.4, a: 0.001 });
  k.noise({ at: at + 0.03, f: 500, f2: 950, q: 0.9, a: 0.25, hold: d * 0.18, d: 0.2, g: g * 0.5, color: 'pink' });
  k.noise({ at: at + d * 0.4, f: 1100, q: 1, d: 0.03, g: g * 0.4, a: 0.001 });
  k.noise({ at: at + d * 0.42, f: 800, f2: 260, q: 0.7, a: 0.05, d: d * 0.45, g: g * 0.55, color: 'pink' });
}
export function shutter(k, { at = 0, g = 0.5, pan } = {}) {
  k.noise({ at, f: 2300, q: 1.1, d: 0.012, g, a: 0.0006, pan });
  k.noise({ at: at + 0.045, f: 1500, q: 1, d: 0.02, g: g * 0.8, a: 0.0008, pan });
  k.tone({ at: at + 0.045, f: 300, f2: 180, d: 0.03, g: g * 0.3, a: 0.001, pan });
}
export function door(k, { at = 0, g = 0.6 } = {}) {
  k.noise({ at, f: 1800, q: 2, d: 0.02, g: g * 0.4, a: 0.001 });
  k.noise({ at: at + 0.05, f: 420, f2: 260, q: 5, a: 0.3, d: 0.35, g: g * 0.12, color: 'pink' });
  k.tone({ at: at + 0.75, f: 98, f2: 48, d: 0.3, g, a: 0.002 });
  k.noise({ at: at + 0.75, ft: 'lowpass', f: 900, f2: 200, d: 0.16, g: g * 0.7, a: 0.001 });
  k.noise({ at: at + 0.79, f: 2100, q: 2, d: 0.018, g: g * 0.35, a: 0.001 });
}
const line = (k, fs, at, hold, g) => { for (const f of fs) k.tone({ at, f, hold, d: 0.012, g, a: 0.006, lp: 3000 }); };
const pickup = (k, at) => {
  k.noise({ at, f: 1300, q: 0.9, d: 0.03, g: 0.7, a: 0.001 });
  k.tone({ at: at + 0.01, f: 420, f2: 200, d: 0.05, g: 0.5, a: 0.001 });
  k.noise({ at: at + 0.09, f: 2200, q: 1.2, d: 0.02, g: 0.35, a: 0.001 });
};

export const FOLEY = {
  paper(k) { paper(k); },
  stamp(k) { // rubber on ink pad, a pause, then the page
    k.noise({ f: 700, q: 0.8, d: 0.03, g: 0.18, a: 0.004 });
    k.tone({ at: 0.24, f: 150, f2: 58, d: 0.16, g: 0.95, a: 0.001 });
    k.noise({ at: 0.24, ft: 'lowpass', f: 1800, f2: 300, d: 0.05, g: 0.8, a: 0.0008 });
    k.tone({ at: 0.243, type: 'triangle', f: 340, f2: 210, d: 0.05, g: 0.25, a: 0.001 }); // the desk answers
    k.noise({ at: 0.36, f: 2400, q: 1.4, a: 0.02, d: 0.05, g: 0.12 }); // peeling off
  },
  fax(k) {
    line(k, [1100], 0, 0.45, 0.32);
    line(k, [2100], 0.75, 0.6, 0.3);
    line(k, [1650, 1850], 1.5, 0.35, 0.18);
    for (let i = 0; i < 26; i++) k.tone({ at: 1.95 + i * 0.024, type: 'sine', f: k.rnd.chance(0.5) ? 1650 : 1850, hold: 0.018, d: 0.006, g: 0.3, a: 0.002, lp: 3000 });
    k.noise({ at: 2.65, f: 1800, q: 0.7, a: 0.01, hold: 1.3, d: 0.03, g: 0.42, lp: 3200 });
    line(k, [1700], 2.65, 1.3, 0.08);
    for (let i = 0; i < 24; i++) k.noise({ at: 4.15 + i * 0.055, f: 1300, q: 3, d: 0.02, g: 0.2, a: 0.002 }); // paper feed
  },
  teleprinter(k) {
    for (let i = 0; i < 34; i++) {
      if (k.rnd.chance(0.12)) continue;
      const at = i * 0.066;
      k.noise({ at, f: k.rnd.range(1600, 2300), q: 1.6, d: 0.02, g: k.rnd.range(0.5, 0.9), a: 0.0008 });
      k.tone({ at, f: 190, f2: 120, d: 0.03, g: 0.4, a: 0.001 });
    }
    k.smp('glock', 91, { at: 2.35, d: 0.8, g: 0.3 }); // end-of-line bell
    k.noise({ at: 2.45, f: 900, f2: 1700, q: 1.2, a: 0.14, d: 0.05, g: 0.5 });
    k.tone({ at: 2.62, f: 140, f2: 70, d: 0.1, g: 0.6, a: 0.001 });
  },
  'phone.ring'(k) { k.ring({ d: 1.8, g: 0.5 }); },
  'phone.dial'(k) { // off-hook, dial tone, seven keys
    pickup(k, 0);
    line(k, [350, 440], 0.25, 0.95, 0.16);
    const lo = [697, 770, 852], hi = [1209, 1336, 1477];
    for (let i = 0; i < 7; i++) line(k, [k.rnd.pick(lo), k.rnd.pick(hi)], 1.45 + i * k.rnd.range(0.17, 0.19), 0.085, 0.2);
  },
  'phone.answered'(k) { // one ring, and somebody is there
    line(k, [440, 480], 0, 1, 0.2);
    pickup(k, 1.7);
    k.noise({ at: 1.8, f: 700, q: 0.4, a: 0.15, hold: 0.9, d: 0.5, g: 0.06, color: 'pink' });
    k.noise({ at: 2.05, f: 900, f2: 1500, q: 1, a: 0.16, d: 0.12, g: 0.1 }); // a breath before "hello"
  },
  'phone.unanswered'(k) { // it rings out; the line goes back to nothing
    for (let i = 0; i < 4; i++) line(k, [440, 480], i * 2.6, 1, 0.2 - i * 0.02);
    k.noise({ at: 10.6, f: 1700, q: 1, d: 0.02, g: 0.4, a: 0.001 });
    for (let i = 0; i < 4; i++) line(k, [480, 620], 11 + i * 0.5, 0.25, 0.1);
  },
  monitor(k) { for (let i = 0; i < 4; i++) beep(k, { at: i * 0.86 }); },
  'monitor.flat'(k) { // two beats, then a missed one. Never the film cliché of a long tone.
    beep(k, {}); beep(k, { at: 0.95 }); beep(k, { at: 2.4, f: 820, g: 0.3 });
  },
  ventilator(k) { breath(k, { g: 0.7 }); },
  'siren.distant'(k) { // blocks away and leaving; an invented two-tone, not a real service's signal
    for (let i = 0; i < 9; i++) {
      const g = 0.34 * Math.sin(((i + 1) / 10) * Math.PI);
      k.tone({ at: i * 0.62, type: 'triangle', f: (i % 2 ? 585 : 742) * (1.02 - i * 0.006), hold: 0.5, d: 0.12, g, a: 0.05, lp: 900, pan: -0.8 + i * 0.12 });
    }
  },
  camera(k) { for (let i = 0; i < 5; i++) shutter(k, { at: i * 0.12 + k.rnd.range(0, 0.04), pan: k.rnd.range(-0.5, 0.5) }); },
  door(k) { door(k); },
  doorbell(k) { // two struck bars in a flat
    [[76, 0], [72, 0.55]].forEach(([m, at]) => { k.smp('chime', m, { at, d: 1.6, g: 0.5 }); k.noise({ at, f: 1200, q: 1.5, d: 0.012, g: 0.25, a: 0.001 }); });
  },
  knock(k) { [0, 0.19, 0.4].forEach((at) => { k.tone({ at, f: 230, f2: 130, d: 0.06, g: 0.7, a: 0.001 }); k.noise({ at, f: 900, q: 1, d: 0.02, g: 0.5, a: 0.001 }); }); },
  scooter(k) { scooter(k); },
  keyboard(k) { keys(k, { n: 12 }); },
  footsteps(k) { steps(k); },
  projector(k) {
    for (let i = 0; i < 60; i++) k.noise({ at: i / 18, f: 1500, q: 1.6, d: 0.014, g: 0.4 * Math.min(1, i / 8, (60 - i) / 8), a: 0.001 });
    k.tone({ type: 'triangle', f: 96, a: 0.4, hold: 2.4, d: 0.5, g: 0.14, lp: 300 });
  },
  bell(k) { k.smp('bell', 65, { d: 5, g: 0.7, r: 1.5 }); k.smp('bell', 53 + 12, { at: 0.01, d: 5, g: 0.25, lp: 700 }); },
  gust(k) { gust(k); },
  thunder(k) {
    k.noise({ ft: 'lowpass', f: 260, f2: 60, a: 0.25, d: 4.2, g: 0.9, color: 'brown' });
    for (let i = 0; i < 6; i++) k.noise({ at: 0.1 + k.rnd() * 1.8, ft: 'lowpass', f: 190, a: 0.08, d: k.rnd.range(0.5, 1.4), g: k.rnd.range(0.3, 0.7), color: 'brown' });
  },
  centrifuge(k) {
    k.tone({ type: 'triangle', f: 90, f2: 620, glide: 2.2, a: 0.4, hold: 2.6, d: 0.9, g: 0.22, lp: 1800 });
    k.noise({ f: 300, f2: 1700, q: 1.5, a: 1.8, hold: 1.2, d: 0.9, g: 0.25, color: 'pink' });
  },
  glass(k) { k.tone({ f: 3150, d: 0.5, g: 0.3, a: 0.001 }); k.tone({ f: 5290, d: 0.3, g: 0.16, a: 0.001 }); k.noise({ f: 4200, q: 1, d: 0.01, g: 0.4, a: 0.0006 }); },
  static(k) { k.radio({ d: 1.6, g: 0.4, crush: CRUSH }); },
};

export const FOLEY_META = {
  paper: { peak: -20, min: 0.15, room: 0.25 }, stamp: { peak: -10, min: 0.4, room: 0.45 }, fax: { peak: -17, min: 4, room: 0.3 },
  teleprinter: { peak: -17, min: 1.5, room: 0.4 }, 'phone.ring': { peak: -13, min: 1.6, room: 0.5 }, 'phone.dial': { peak: -17, min: 1.5, room: 0.08 },
  'phone.answered': { peak: -17, min: 1.5, room: 0.08 }, 'phone.unanswered': { peak: -17, min: 4, room: 0.08 },
  monitor: { peak: -22, min: 2, room: 0.4 }, 'monitor.flat': { peak: -21, min: 2, room: 0.4 }, ventilator: { peak: -22, min: 2, room: 0.4 },
  'siren.distant': { peak: -24, min: 4, plate: 0.8 }, camera: { peak: -18, min: 0.3, room: 0.4 }, door: { peak: -15, min: 0.6, room: 0.5, plate: 0.2 },
  doorbell: { peak: -16, min: 1, room: 0.5 }, knock: { peak: -14, min: 0.6, room: 0.45 }, scooter: { peak: -18, min: 2, room: 0.2 },
  keyboard: { peak: -24, min: 0.8, room: 0.35 }, footsteps: { peak: -20, min: 1.5, room: 0.6 }, projector: { peak: -23, min: 2, room: 0.35 },
  bell: { peak: -13, min: 1.5, plate: 0.7 }, gust: { peak: -19, min: 2 }, thunder: { peak: -12, min: 2, plate: 0.5 },
  centrifuge: { peak: -21, min: 3, room: 0.3 }, glass: { peak: -22, min: 0.2, room: 0.5 }, static: { peak: -19, min: 1, room: 0.1 },
};
