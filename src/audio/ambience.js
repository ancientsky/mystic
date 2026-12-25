// Background beds. Continuous layers fade in and out as a unit; sparse details
// (keys, data blips, distant radio) are scattered on top at random intervals.

import { createKit } from './synth.js';
import { crushCurve, glide } from './util.js';
import { Voice } from './voice.js';

const CRUSH = crushCurve(7);
export const AMBIENCES = ['ops-room', 'space', 'none'];

export function createAmbience(ctx, mixer, pool, noise, rnd) {
  // Beds live outside the pool limit, so they are never stolen by one-shots.
  const bedPool = { ctx, live: new Set() };
  let bed = null;
  let kind = 'none';
  let level = 0;
  let nextEvent = 0;

  function make(which) {
    const v = new Voice(bedPool);
    bedPool.live.add(v);
    v.out.gain.value = 0;
    v.out.connect(mixer.inputs.ambience);
    const now = ctx.currentTime;
    const forever = (src, offset) => {
      v.pending++;
      v.sources.push(src);
      v.end = Infinity;
      src.onended = () => { if (--v.pending <= 0) v.free(); };
      if (offset === undefined) src.start(now); else src.start(now, offset);
    };
    const loop = (buf, rate, stages, g, pan) => {
      const s = v.buffer(buf, { loop: true, rate });
      let n = s;
      for (const [type, f, q] of stages) { const flt = v.filter(type, f, q); n.connect(flt); n = flt; }
      const a = v.gain(g);
      const p = v.pan(pan);
      n.connect(a); a.connect(p); p.connect(v.out);
      forever(s, rnd() * 3);
      return a;
    };
    const hum = (type, f, g, pan = 0, det = 0) => {
      const o = v.osc(type, f, det);
      const a = v.gain(g);
      const p = v.pan(pan);
      o.connect(a); a.connect(p); p.connect(v.out);
      forever(o);
      return a;
    };
    const drift = (param, hz, depth) => {
      const o = v.osc('sine', hz);
      const a = v.gain(depth);
      o.connect(a); a.connect(param);
      forever(o);
    };
    if (which === 'ops-room') {
      // Two uncorrelated reads of one buffer make a wide room from a mono source.
      drift(loop(noise.brown, 1, [['lowpass', 320, 0.4], ['highpass', 45, 0.5]], 0.2, -0.7).gain, 0.07, 0.04);
      loop(noise.brown, 0.93, [['lowpass', 320, 0.4], ['highpass', 45, 0.5]], 0.2, 0.7);
      drift(loop(noise.pink, 1, [['bandpass', 900, 0.35]], 0.04, 0).gain, 0.11, 0.012); // vents
      hum('sine', 60, 0.03, -0.3);
      hum('sine', 120, 0.018, 0.4, 5);
      hum('triangle', 180.5, 0.005, 0.6);
      hum('sine', 7900, 0.0006, -0.5); // monitor whine, barely there
    } else {
      drift(hum('sine', 36.7, 0.06).gain, 0.05, 0.02);
      hum('sine', 36.95, 0.045); // beats against the first about every four seconds
      hum('triangle', 73.4, 0.02);
      [1174.66, 1760, 2349.3, 2637].forEach((f, i) => {
        const a = hum('sine', f, 0.011 / (1 + i * 0.4), -0.7 + i * 0.45, rnd.range(-8, 8));
        drift(a.gain, 0.05 + i * 0.037, 0.009 / (1 + i * 0.4));
      });
      drift(loop(noise.pink, 1, [['bandpass', 5200, 0.6]], 0.02, 0.5).gain, 0.06, 0.012);
      drift(loop(noise.pink, 0.8, [['bandpass', 3400, 0.6]], 0.02, -0.5).gain, 0.045, 0.012);
      loop(noise.brown, 0.6, [['lowpass', 140, 0.5]], 0.14, 0);
    }
    return v;
  }

  function detail(t) {
    const v = pool.voice(mixer.inputs.ambience);
    const p = v.pan(rnd.range(-0.9, 0.9));
    const far = v.filter('lowpass', rnd.range(1100, 2600), 0.5); // distance
    const g = v.gain(level);
    const wet = v.gain(0.35 * level);
    far.connect(g); g.connect(p); p.connect(v.out);
    far.connect(wet); wet.connect(mixer.inputs.room);
    const k = createKit(v, noise, rnd, t, far);
    const dice = rnd();
    if (kind === 'space') {
      const f = rnd.pick([1174.66, 1760, 2349.3]);
      k.tone({ f, a: 0.9, d: 2.6, g: 0.02, vib: [4.5, 6] });
      return rnd.range(7, 18);
    }
    if (dice < 0.42) { // someone typing
      let at = 0;
      for (let i = 0, n = 4 + Math.floor(rnd() * 12); i < n; i++) {
        k.noise({ at, f: rnd.range(1500, 2600), q: 2, d: 0.018, g: rnd.range(0.05, 0.11), a: 0.001 });
        at += rnd.range(0.07, 0.22);
      }
    } else if (dice < 0.74) { // terminal blips
      const f = rnd.pick([880, 1046.5, 1174.66, 1396.9]);
      for (let i = 0, n = 1 + Math.floor(rnd() * 4); i < n; i++) {
        k.tone({ at: i * 0.09, f: f * (i % 2 ? 1.335 : 1), hold: 0.03, d: 0.04, g: 0.035 });
      }
    } else if (dice < 0.93) k.radio({ d: rnd.range(0.5, 1.6), g: 0.075, crush: CRUSH });
    else k.boom({ f: 85, f2: 55, d: 0.3, g: 0.12, crack: 0.02 }); // a door, down the hall
    return rnd.range(2.5, 9);
  }

  return {
    set(nextKind, nextLevel) {
      const t = ctx.currentTime;
      level = nextLevel;
      if (nextKind !== kind) {
        kind = nextKind;
        if (bed) { glide(bed.out.gain, 0, t, 0.7); stop(bed, t + 5); }
        bed = kind === 'none' ? null : make(kind);
        nextEvent = t + rnd.range(2, 5);
      }
      if (bed) glide(bed.out.gain, level, t, 0.8);
    },
    tick(now, horizon) {
      if (!bed || level <= 0) return;
      if (nextEvent < now) nextEvent = now + 0.05;
      if (nextEvent < now + horizon) nextEvent += detail(nextEvent);
    },
    info: () => ({ kind, level, beds: bedPool.live.size }),
    dispose() { for (const v of [...bedPool.live]) { stop(v, ctx.currentTime); v.free(); } },
  };

  function stop(v, t) { for (const s of v.sources) try { s.stop(t); } catch { /* not running */ } }
}
