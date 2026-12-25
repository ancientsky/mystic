// One-shot synthesis primitives shared by sound effects and ambience.
// All times are relative to the owning kit's start time.

import { clamp, perc } from './util.js';

export function createKit(v, noise, rnd, t0, dest, pitch = 1) {
  const chain = (from, stages) => {
    let n = from;
    for (const s of stages) { if (s) { n.connect(s); n = s; } }
    return n;
  };
  const envelope = (o, at) => {
    const g = v.gain(0);
    const a = o.a ?? 0.003;
    if (o.hold) {
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(o.g, at + a);
      g.gain.setValueAtTime(o.g, at + a + o.hold);
      g.gain.exponentialRampToValueAtTime(Math.max(1e-5, o.g * 0.001), at + a + o.hold + o.d);
      g.gain.linearRampToValueAtTime(0, at + a + o.hold + o.d + 0.008);
    } else perc(g.gain, at, a, o.g, o.d);
    return [g, at + a + (o.hold ?? 0) + o.d + 0.02];
  };
  const placed = (o) => {
    if (o.pan === undefined) return o.out ?? dest;
    const p = v.pan(clamp(o.pan, -1, 1));
    p.connect(o.out ?? dest);
    if (o.panTo !== undefined && p.pan) {
      p.pan.setValueAtTime(o.pan, t0 + (o.at ?? 0));
      p.pan.linearRampToValueAtTime(o.panTo, t0 + (o.at ?? 0) + (o.a ?? 0) + o.d);
    }
    return p;
  };
  const sweep = (param, from, to, at, dur) => {
    param.setValueAtTime(from, at);
    if (to !== undefined) param.exponentialRampToValueAtTime(Math.max(1, to), at + dur);
  };

  const kit = {
    v, rnd, t0, dest,
    /** Oscillator: f→f2 over `glide`, optional low-pass lp→lp2, drive curve, vibrato. */
    tone(o) {
      const at = t0 + (o.at ?? 0);
      const [env, end] = envelope(o, at);
      const osc = v.osc(o.type ?? 'sine', o.f * pitch, o.det ?? 0);
      sweep(osc.frequency, o.f * pitch, o.f2 && o.f2 * pitch, at, o.glide ?? o.d);
      const lp = o.lp && v.filter('lowpass', o.lp, o.q ?? 0.7);
      if (o.lp2) sweep(lp.frequency, o.lp, o.lp2, at, o.glide ?? o.d);
      chain(osc, [o.curve && v.shaper(o.curve), lp, env]).connect(placed(o));
      if (o.vib) {
        const l = v.osc('sine', o.vib[0]);
        const g = v.gain(o.vib[1]);
        l.connect(g); g.connect(osc.detune);
        v.play(l, at, end);
      }
      v.play(osc, at, end);
    },
    /** Two-operator FM: ratio, index (modulation depth in carrier multiples). */
    fm(o) {
      const at = t0 + (o.at ?? 0);
      const [env, end] = envelope(o, at);
      const f = o.f * pitch;
      const car = v.osc('sine', f);
      const mod = v.osc('sine', f * o.ratio);
      const idx = v.gain(0);
      sweep(car.frequency, f, o.f2 && o.f2 * pitch, at, o.glide ?? o.d);
      perc(idx.gain, at, 0.002, f * o.index, o.indexDecay ?? o.d * 0.5);
      mod.connect(idx); idx.connect(car.frequency);
      car.connect(env); env.connect(placed(o));
      v.play(car, at, end); v.play(mod, at, end);
    },
    /** Filtered noise: filter `ft` sweeps f→f2 (optionally through a peak at f1). */
    noise(o) {
      const at = t0 + (o.at ?? 0);
      const [env, end] = envelope(o, at);
      const flt = v.filter(o.ft ?? 'bandpass', o.f, o.q ?? 0.8);
      const len = o.glide ?? (o.a ?? 0) + o.d;
      flt.frequency.setValueAtTime(o.f, at);
      if (o.f1) {
        flt.frequency.exponentialRampToValueAtTime(o.f1, at + len * 0.45);
        flt.frequency.exponentialRampToValueAtTime(o.f2, at + len);
      } else if (o.f2) flt.frequency.exponentialRampToValueAtTime(o.f2, at + len);
      const src = v.buffer(noise[o.color ?? 'white'], { loop: true });
      chain(src, [flt, o.curve && v.shaper(o.curve), o.lp && v.filter('lowpass', o.lp), env]).connect(placed(o));
      v.play(src, at, end, rnd() * 2);
    },
    /** Sub impact: a pitched drop with a noise transient. */
    boom({ at = 0, f = 110, f2 = 34, d = 1.4, g = 0.8, crack = 0.3 }) {
      kit.tone({ at, f, f2, glide: 0.16, d, g, a: 0.002 });
      kit.tone({ at, f: f * 2, f2: f2 * 2, glide: 0.12, d: d * 0.5, g: g * 0.4, type: 'triangle', a: 0.002 });
      if (crack) kit.noise({ at, ft: 'lowpass', f: 2600, f2: 160, d: 0.28, g: crack, a: 0.001 });
    },
    /** Radio carrier: band-limited, bit-crushed static with garbled syllables. */
    radio({ at = 0, d = 0.6, g = 0.4, talk = true, crush }) {
      kit.noise({ at, f: 1700, q: 1.1, a: 0.004, hold: d, d: 0.03, g: g * 0.35, curve: crush, lp: 3400 });
      kit.noise({ at, f: 2400, q: 1.4, d: 0.05, g });
      if (talk) {
        for (let x = 0.07; x < d - 0.09; x += rnd.range(0.09, 0.19)) {
          // "Syllables": saw-ish buzz through a wandering formant, never intelligible.
          kit.tone({ at: at + x, type: 'sawtooth', f: rnd.range(105, 165), f2: rnd.range(95, 150), lp: rnd.range(600, 2200), q: 7, a: 0.015, d: rnd.range(0.07, 0.16), g: g * 0.55, curve: crush });
          kit.noise({ at: at + x, f: rnd.range(700, 2300), f2: rnd.range(700, 2300), q: 5, a: 0.015, d: 0.09, g: g * 0.6, curve: crush });
        }
      }
      kit.noise({ at: at + d + 0.02, f: 2000, q: 1.8, a: 0.001, d: 0.07, g: g * 0.9, curve: crush });
    },
  };
  return kit;
}
