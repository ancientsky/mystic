// Places. A bed is a few continuous layers whose levels and colours wander at
// random (never on a cycle), plus events placed in the space around the listener.

import { beep, breath, door, gust, keys, paper, scooter, shutter, steps } from './sfx-foley.js';
import { CRUSH } from './sfx-ui.js';
import { createKit } from './synth.js';
import { glide, noiseBuffer, soon } from './util.js';
import { Voice } from './voice.js';

// layer: [source, filters[[type, f, q]], gain, pan, wander 0..1]; source = noise colour or an oscillator frequency
const air = (f, g) => [['brown', [['lowpass', f], ['highpass', 45]], g, -0.7, 0.3], ['brown', [['lowpass', f * 0.94], ['highpass', 45]], g, 0.7, 0.3]];

// events: [weight, builder(k, rnd)] · every: seconds between events · clock: strict repeating events
const PLACES = {
  'ops-room': {
    layers: [...air(300, 0.2), ['pink', [['bandpass', 850, 0.4]], 0.04, 0, 0.4], [60, [], 0.022, -0.3, 0.1], [120, [], 0.012, 0.4, 0.2]],
    every: [2.5, 9],
    events: [
      [5, (k, r) => keys(k, { n: 4 + Math.floor(r() * 12), g: 0.1 })],
      [3, (k, r) => k.murmur({ d: r.range(2.5, 6), f: r.pick([105, 122, 178, 205]), g: 0.075, lp: 800 })],
      [2, (k, r) => k.radio({ d: r.range(0.5, 1.5), g: 0.07, crush: CRUSH })],
      [2, (k) => paper(k, { g: 0.09, d: 0.6 })],
      [1.4, (k, r) => { for (let i = 0; i < 1 + r() * 2; i++) k.ring({ at: i * 3, d: 1.1, g: 0.028 }); }],
      [1, (k) => door(k, { g: 0.14 })],
      [1, (k) => steps(k, { n: 7, g: 0.1 })],
      [1.5, (k, r) => beep(k, { f: r.pick([740, 880, 988]), g: 0.02, d: 0.05 })],
    ] },
  space: {
    layers: [['brown', [['lowpass', 140]], 0.14, 0, 0.5], [36.7, [], 0.06, 0, 0.4], [36.95, [], 0.045, 0, 0.3], [73.4, [], 0.018, 0, 0.6],
      ['pink', [['bandpass', 5200, 0.6]], 0.018, 0.5, 0.9], ['pink', [['bandpass', 3400, 0.6]], 0.018, -0.5, 0.9]],
    every: [6, 16], wet: 0.8,
    events: [
      [3, (k, r) => k.smp('glass', r.pick([69, 74, 76, 81]), { d: 3, g: 0.05, a: 1.2, r: 2.5 })],
      [2, (k, r) => k.smp('vibes_bow', r.pick([62, 69, 74, 76]), { d: 3, g: 0.05, a: 0.8, r: 2 })],
      [1, (k, r) => { for (let i = 0; i < 4; i++) k.tone({ at: i * 0.21, f: r.pick([1174.7, 1760]), d: 0.05, g: 0.012 }); }],
    ] },
  'hospital-night': {
    layers: [...air(240, 0.15), ['pink', [['bandpass', 520, 0.5]], 0.05, 0.2, 0.2], [100, [], 0.007, 0.5, 0.2], [300, [], 0.0016, 0.5, 0.4]],
    every: [5, 15],
    clocks: [[0.93, (k) => beep(k, { f: 905, g: 0.035 }), 0.55], [1.17, (k) => beep(k, { f: 830, g: 0.016 }), -0.7], [3.9, (k) => breath(k, { g: 0.07, d: 3.6 }), 0.25]],
    events: [
      [4, (k, r) => steps(k, { n: 8, g: 0.13, gap: r.range(0.5, 0.62), pan: -0.9, panTo: 0.9 })],
      [2, (k) => { k.noise({ f: 480, q: 1, a: 1.6, d: 2, g: 0.07, pan: -0.8, panTo: 0.8 }); for (let i = 0; i < 14; i++) k.noise({ at: 0.4 + i * 0.19, f: 1900, q: 5, d: 0.02, g: 0.04 }); }], // a trolley
      [1.5, (k) => door(k, { g: 0.12 })],
      [2, (k, r) => k.murmur({ d: r.range(2, 4), f: r.pick([115, 190]), g: 0.045, lp: 600 })],
      [1, (k) => { k.smp('chime', 76, { d: 1.5, g: 0.035 }); k.smp('chime', 72, { at: 0.5, d: 1.5, g: 0.035 }); }],
    ] },
  'field-rain': {
    layers: [['white', [['highpass', 1800], ['lowpass', 7500]], 0.05, -0.6, 0.5], ['pink', [['highpass', 900], ['lowpass', 5200]], 0.1, 0.6, 0.5], ['pink', [['bandpass', 420, 0.6]], 0.16, 0, 0.5], ['brown', [['lowpass', 160]], 0.12, 0, 0.6]],
    every: [0.3, 1.1],
    events: [
      [30, (k, r) => { for (let i = 0; i < 9; i++) { const f = r.range(500, 1500); k.tone({ at: r() * 1.1, f, f2: f * 0.6, d: r.range(0.02, 0.05), g: r.range(0.02, 0.09), a: 0.001, pan: r.range(-1, 1) }); } }], // canvas and tin
      [0.5, (k, r) => k.noise({ ft: 'lowpass', f: 220, f2: 60, a: 0.5, d: r.range(3, 6), g: 0.42, color: 'brown' })],
      [1, (k) => gust(k, { g: 0.22, d: 5 })],
      [0.5, (k, r) => k.radio({ d: r.range(0.5, 1), g: 0.05, crush: CRUSH })],
      [0.5, (k) => { for (let i = 0; i < 6; i++) k.noise({ at: i * 0.55, f: 760, f2: 420, q: 1.2, a: 0.05, d: 0.16, g: 0.1, color: 'pink', pan: -0.7 + i * 0.25 }); }], // boots in mud
    ] },
  harbour: {
    layers: [['brown', [['lowpass', 260]], 0.24, 0, 0.6], ['pink', [['bandpass', 640, 0.7]], 0.06, -0.5, 0.9], ['pink', [['bandpass', 1300, 0.8]], 0.03, 0.5, 0.9], [55, [['lowpass', 200]], 0.02, 0.6, 0.5]],
    every: [1.2, 4],
    events: [
      [9, (k, r) => k.noise({ f: r.range(280, 460), f2: r.range(500, 900), q: 1, a: r.range(0.4, 0.9), d: r.range(0.7, 1.5), g: r.range(0.1, 0.2), color: 'pink' })], // water on stone
      [2, (k, r) => { for (let i = 0; i < 2 + r() * 3; i++) k.tone({ at: i * 0.42, type: 'triangle', f: r.range(1150, 1350), f2: 820, glide: 0.24, a: 0.03, d: 0.26, g: 0.035, vib: [23, 40], lp: 2600 }); }], // gulls
      [1.6, (k, r) => k.tone({ type: 'sawtooth', f: r.range(150, 210), f2: r.range(110, 145), a: 0.3, d: 0.6, g: 0.03, lp: 700, q: 6 })], // rope
      [1.6, (k) => k.smp('bell', 65, { d: 3, g: 0.035, r: 1, lp: 1300 })],
      [0.5, (k) => { for (const f of [98, 123.5]) k.tone({ type: 'sawtooth', f, a: 0.35, hold: 2.4, d: 1.2, g: 0.07, lp: 420 }); }], // a ship, leaving
    ] },
  'night-market': { // heard from two streets away
    layers: [['pink', [['bandpass', 520, 0.6]], 0.15, -0.4, 0.4], ['pink', [['bandpass', 900, 0.8]], 0.07, 0.5, 0.6], ['brown', [['lowpass', 200]], 0.12, 0, 0.4], [120, [['lowpass', 500]], 0.008, 0.3, 0.3]],
    every: [0.5, 1.8],
    events: [
      [12, (k, r) => k.murmur({ d: r.range(3, 7), f: r.pick([110, 135, 185, 215, 240]), g: 0.09, lp: r.range(700, 1300) })],
      [3, (k, r) => k.noise({ f: 3200, q: 0.6, a: 0.1, d: r.range(0.8, 2.2), g: 0.05, lp: 5200 })], // the wok
      [2, (k, r) => { for (let i = 0; i < 3; i++) k.tone({ at: i * r.range(0.14, 0.2), f: r.range(2200, 3300), d: 0.12, g: 0.022, a: 0.001 }); }], // spatula, cups
      [2, (k) => scooter(k, { g: 0.12, d: 5 })],
      [1, (k, r) => { const f = r.range(260, 330); k.tone({ type: 'sawtooth', f, f2: f * 1.25, glide: 0.4, a: 0.05, hold: 0.25, d: 0.2, g: 0.05, lp: 1000, q: 4 }); }], // a stallholder's call
    ] },
  'server-room': {
    layers: [['pink', [['bandpass', 340, 0.8]], 0.24, -0.6, 0.15], ['pink', [['bandpass', 1150, 0.7]], 0.1, 0.6, 0.15], ['white', [['highpass', 2600], ['lowpass', 7000]], 0.014, 0, 0.2], [118, [], 0.035, -0.4, 0.15], [236.6, [], 0.014, 0.4, 0.3], [471, [], 0.005, 0.2, 0.4]],
    every: [1.5, 6],
    events: [
      [6, (k, r) => { for (let i = 0; i < 5 + r() * 14; i++) k.noise({ at: r() * 1.3, f: r.range(1800, 2600), q: 3, d: 0.006, g: 0.08, a: 0.0006 }); }],
      [2, (k, r) => beep(k, { f: r.pick([880, 1318]), g: 0.014, d: 0.05 })],
      [2, (k) => { k.tone({ f: 420, f2: 160, d: 0.03, g: 0.08, a: 0.001 }); k.noise({ f: 1700, q: 1, d: 0.01, g: 0.08, a: 0.0006 }); }], // relay
      [1, (k, r) => k.noise({ f: 380, f2: 760, q: 2, a: 2, d: 3, g: 0.09 * r.range(0.6, 1), color: 'pink' })], // a fan spins up
    ] },
  'press-room': {
    layers: [...air(280, 0.14), ['pink', [['bandpass', 560, 0.7]], 0.09, 0, 0.5]],
    every: [0.4, 1.7],
    events: [
      [12, (k, r) => k.murmur({ d: r.range(2.5, 6), f: r.pick([98, 118, 140, 190, 220]), g: 0.1, lp: r.range(800, 1500) })],
      [4, (k, r) => { for (let i = 0; i < 1 + r() * 5; i++) shutter(k, { at: i * r.range(0.1, 0.3), g: 0.07, pan: r.range(-1, 1) }); }],
      [2, (k) => paper(k, { g: 0.08 })],
      [1.5, (k) => { k.tone({ f: 170, f2: 90, d: 0.12, g: 0.14 }); k.noise({ f: 700, q: 1, d: 0.06, g: 0.06 }); }], // a chair
      [0.8, (k) => { k.noise({ ft: 'lowpass', f: 300, d: 0.12, g: 0.2, a: 0.002 }); k.tone({ at: 0.2, f: 1050, a: 0.3, hold: 0.2, d: 0.25, g: 0.012 }); }], // someone taps the microphone
    ] },
  street: { // On Foot: wind, a scooter, somebody's door
    layers: [['brown', [['lowpass', 220]], 0.2, -0.4, 0.5], ['pink', [['bandpass', 380, 0.9]], 0.08, 0.4, 0.9], ['pink', [['bandpass', 1500, 1.2]], 0.014, 0, 1]],
    every: [3, 9],
    events: [
      [5, (k, r) => gust(k, { g: 0.2, d: r.range(3, 6) })],
      [3, (k, r) => scooter(k, { g: 0.22, d: r.range(4, 6.5), from: r.pick([-0.9, 0.9]) })],
      [1, (k) => { k.smp('chime', 76, { d: 1.4, g: 0.05, lp: 2000 }); k.smp('chime', 72, { at: 0.55, d: 1.4, g: 0.05, lp: 2000 }); }],
      [1.5, (k, r) => { for (let i = 0; i < 2 + r() * 2; i++) k.tone({ at: i * 0.36, type: 'sawtooth', f: 340, f2: 210, glide: 0.1, a: 0.01, d: 0.11, g: 0.05, lp: 850 }); }], // a dog, far off
      [1.5, (k, r) => { for (let i = 0; i < 4; i++) { const f = r.range(2300, 3100); k.tone({ at: i * r.range(0.12, 0.2), f, f2: f * r.range(0.8, 1.2), d: 0.07, g: 0.018 }); } }], // bulbuls on a wire
      [1.2, (k) => door(k, { g: 0.1 })],
    ] },
  'wind-coast': {
    layers: [['brown', [['lowpass', 240]], 0.3, 0, 0.7], ['pink', [['bandpass', 460, 1.4]], 0.16, -0.5, 1], ['pink', [['bandpass', 980, 2.4]], 0.05, 0.5, 1]],
    every: [2, 6],
    events: [
      [5, (k, r) => gust(k, { g: 0.36, d: r.range(4, 8) })],
      [4, (k, r) => k.noise({ f: 300, f1: 820, f2: 260, q: 0.6, a: 2, d: r.range(3, 4.5), g: 0.24, color: 'pink' })], // surf
      [1, (k) => k.tone({ type: 'triangle', f: 1240, f2: 860, glide: 0.3, a: 0.04, d: 0.32, g: 0.025, vib: [21, 40] })],
    ] },
  archive: {
    layers: [...air(200, 0.11), [100, [], 0.004, 0.6, 0.2]],
    clocks: [[1, (k) => k.noise({ f: 2300, q: 4, d: 0.012, g: 0.03, a: 0.0008 }), -0.5]],
    every: [6, 16],
    events: [[4, (k) => paper(k, { g: 0.12, d: 0.7 })], [1, (k) => k.tone({ f: 120, f2: 70, d: 0.2, g: 0.06 })], [1, (k) => steps(k, { n: 4, g: 0.08 })], [1, (k) => door(k, { g: 0.08 })]] },
  'empty-room': { // day 56: everyone has gone home, and one telephone has not been told
    layers: [...air(170, 0.09), [60, [], 0.008, -0.3, 0.1]],
    clocks: [[6, (k) => k.ring({ d: 2, g: 0.2 }), 0.35]], wet: 1.1,
    every: [60, 120], events: [[1, (k) => k.tone({ f: 90, f2: 60, d: 0.2, g: 0.03 })]] },
};
export const AMBIENCES = [...Object.keys(PLACES), 'none'];

export function createAmbience(ctx, mixer, pool, noise, rnd, { bank, harmony, light = false } = {}) {
  const beds = { ctx, live: new Set() }; // outside the voice limit: one-shots can never steal a place
  let long = null;
  let bed = null;
  let layers = [];
  let kind = 'none';
  let level = 0;
  let nextEvent = 0;
  let nextWander = 0;
  let clocks = [];

  function make(place) {
    // Half-minute noise read at unrelated speeds: no pattern to recognise.
    long ??= { white: noise.white, pink: noiseBuffer(ctx, light ? 11 : 29, 'pink', rnd), brown: noiseBuffer(ctx, light ? 9 : 23, 'brown', rnd) };
    const v = new Voice(beds);
    beds.live.add(v);
    v.out.gain.value = 0;
    v.out.connect(mixer.inputs.ambience);
    const now = soon(ctx);
    layers = (light ? place.layers.slice(0, 3) : place.layers).map(([source, filters, gain, pan, wander]) => {
      const src = typeof source === 'string' ? v.buffer(long[source], { loop: true, rate: rnd.range(0.88, 1.06) }) : v.osc('sine', source);
      let n = src;
      const flt = filters.map(([type, f, q = 0.7]) => { const b = v.filter(type, f, q); n.connect(b); n = b; return { p: b.frequency, f }; });
      const a = v.gain(gain);
      const p = v.pan(pan);
      n.connect(a); a.connect(p); p.connect(v.out);
      v.pending++;
      v.sources.push(src);
      v.end = Infinity;
      src.onended = () => { if (--v.pending <= 0) v.free(); };
      if (typeof source === 'string') src.start(now, rnd() * (source === 'white' ? 3 : 8)); else src.start(now);
      return { gain: a.gain, base: gain, wander, flt };
    });
    return v;
  }

  /** Every few seconds each layer picks somewhere new to drift to. */
  function drift(t) {
    for (const l of layers) {
      const tc = rnd.range(1.5, 4);
      l.gain.setTargetAtTime(l.base * (1 + l.wander * rnd.range(-0.75, 0.6)), t, tc);
      for (const { p, f } of l.flt) p.setTargetAtTime(f * (1 + l.wander * rnd.range(-0.25, 0.3)), t, tc);
    }
  }

  function put(build, t, pan) {
    const place = PLACES[kind];
    const v = pool.voice(mixer.inputs.ambience);
    const p = v.pan(pan ?? rnd.range(-0.9, 0.9));
    const far = v.filter('lowpass', pan === undefined ? rnd.range(1300, 4200) : 5200, 0.5); // distance
    const g = v.gain(level);
    const wet = v.gain((place.wet ?? 0.4) * level);
    far.connect(g); g.connect(p); p.connect(v.out);
    p.connect(wet); wet.connect(mixer.inputs.ambroom);
    build(createKit(v, noise, rnd, t, far, 1, { bank, harmony }), rnd);
    if (!v.pending) v.free();
  }

  const stop = (v, t) => { for (const s of v.sources) try { s.stop(t); } catch { /* not running */ } };

  return {
    set(nextKind, nextLevel) {
      const t = soon(ctx);
      level = nextLevel;
      if (nextKind !== kind) {
        kind = nextKind;
        if (bed) { glide(bed.out.gain, 0, t, 0.7); stop(bed, t + 5); }
        layers = [];
        bed = kind === 'none' ? null : make(PLACES[kind]);
        nextEvent = t + rnd.range(1.5, 4);
        nextWander = t + 2;
        clocks = (PLACES[kind]?.clocks ?? []).map(([period, build, pan]) => ({ period, build, pan, at: t + 2 + rnd() * Math.min(1.5, period) }));
      }
      if (bed) glide(bed.out.gain, level, t, 0.8);
    },
    tick(now, horizon) {
      if (!bed || level <= 0) return;
      if (nextWander < now + horizon) { drift(Math.max(soon(ctx), nextWander)); nextWander = now + rnd.range(3, 7); }
      for (const c of clocks) {
        if (c.at < now) c.at = soon(ctx, 0.03);
        while (c.at < now + horizon) { put(c.build, c.at, c.pan); c.at += c.period * rnd.range(0.985, 1.015); }
      }
      if (nextEvent < now) nextEvent = soon(ctx, 0.03);
      if (nextEvent < now + horizon) {
        const place = PLACES[kind];
        let r = rnd() * place.events.reduce((n, e) => n + e[0], 0);
        const chosen = place.events.find((e) => (r -= e[0]) <= 0) ?? place.events[0];
        put(chosen[1], nextEvent);
        nextEvent += rnd.range(...place.every);
      }
    },
    info: () => ({ kind, level, beds: beds.live.size }),
    dispose() { for (const v of [...beds.live]) { stop(v, ctx.currentTime); v.free(); } },
  };
}
