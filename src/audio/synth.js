// One-shot synthesis primitives shared by sound effects and ambience.
// All times are relative to the owning kit's start time.

import { clamp, perc } from './util.js';

export function createKit(v, noise, rnd, t0, dest, pitch = 1, { bank, harmony } = {}) {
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
    /** A recorded note or hit. `key` selects a percussion sample. Silent until its file has loaded. */
    smp(name, m, { at = 0, d = 2, g = 0.5, a = 0.002, r = 0.3, lp, pan, key, rate = 1, from = 0, cresc, out }) {
      const inst = bank?.get(name);
      if (!inst) { bank?.want(name, true); return; }
      let zone = key ? inst.zones[inst.keys.indexOf(key)] : inst.zones[0];
      if (!key) for (const z of inst.zones) if (Math.abs(z.m - m) < Math.abs(zone.m - m)) zone = z;
      const speed = (key ? rate : 2 ** ((m - zone.m) / 12)) * (key ? pitch : 1);
      const src = v.buffer(inst.buffer, { rate: speed });
      const t = t0 + at;
      let end = t + d + r;
      if (zone.loop) { src.loop = true; src.loopStart = zone.ls; src.loopEnd = zone.le; }
      else end = Math.min(end, t + (zone.len - from - 0.02) / speed);
      const env = v.gain(0);
      env.gain.setValueAtTime(0, t);
      if (cresc) {
        env.gain.linearRampToValueAtTime(g * 0.05, t + 0.05);
        env.gain.exponentialRampToValueAtTime(g, t + d);
      } else env.gain.linearRampToValueAtTime(g, t + a);
      env.gain.setTargetAtTime(0, Math.max(t + a, Math.min(t + d, end - 0.06)), Math.min(r, 0.2 + r * 0.2) / 3);
      chain(src, [lp && v.filter('lowpass', lp), env]).connect(placed({ at, d, a, pan, out }));
      v.play(src, t, end, zone.start + from);
    },
    hit: (key, o) => kit.smp('perc', 0, { ...o, key }),
    /** Notes of the chord the score is playing now (D minor if silent), upwards from `base`. */
    chord(base, count) {
      const pcs = harmony?.()?.pcs ?? [2, 9, 5];
      const out = [];
      for (let m = base; out.length < count && m < base + 60; m++) if (pcs.includes(((m % 12) + 12) % 12)) out.push(m);
      return out;
    },
    /** Someone talking in the next room: pitch, rhythm and vowels of speech, but no words. */
    murmur({ at = 0, d = 4, g = 0.2, f = 130, lp = 900, pan, out }) {
      const t = t0 + at;
      const src = v.osc('sawtooth', f);
      const f1 = v.filter('bandpass', 500, 4);
      const f2 = v.filter('bandpass', 1400, 6);
      const mix = v.gain(0);
      const far = v.filter('lowpass', lp);
      src.connect(f1); src.connect(f2); f1.connect(mix); f2.connect(mix); mix.connect(far);
      far.connect(placed({ at, d, pan, out }));
      let x = t;
      mix.gain.setValueAtTime(0, t);
      while (x < t + d - 0.3) {
        const phrase = Math.min(t + d - 0.3, x + rnd.range(0.7, 2.2));
        const top = f * rnd.range(1.05, 1.3);
        for (const start = x; x < phrase;) {
          const len = rnd.range(0.11, 0.24);
          src.frequency.setTargetAtTime(top - (top - f * 0.86) * ((x - start) / (phrase - start)) + rnd.range(-6, 6), x, 0.04);
          f1.frequency.setTargetAtTime(rnd.range(300, 780), x, 0.03);
          f2.frequency.setTargetAtTime(rnd.range(900, 2200), x, 0.03);
          mix.gain.setTargetAtTime(g * rnd.range(0.5, 1), x, 0.02);
          mix.gain.setTargetAtTime(g * 0.08, x + len * 0.65, 0.025);
          x += len;
        }
        mix.gain.setTargetAtTime(0, x, 0.05);
        x += rnd.range(0.3, 1.1);
      }
      mix.gain.setTargetAtTime(0, t + d - 0.25, 0.04);
      v.play(src, t, t + d + 0.05);
    },
    /** Electromechanical telephone bell: a clapper between two brass gongs. */
    ring({ at = 0, d = 1.8, g = 0.3, rate = 21 }) {
      const n = Math.floor(d * rate);
      const env = v.gain(0);
      const out = placed({ at, d });
      env.connect(out);
      const t = t0 + at;
      env.gain.setValueAtTime(0, t);
      for (let i = 0; i < n; i++) {
        env.gain.setTargetAtTime(g * (i % 2 ? 0.85 : 1), t + i / rate, 0.0015);
        env.gain.setTargetAtTime(g * 0.5, t + (i + 0.3) / rate, 0.012);
      }
      env.gain.setTargetAtTime(0, t + n / rate, 0.18);
      [[1180, 0.5], [1412, 0.45], [2960, 0.22], [3610, 0.18], [5230, 0.08], [6340, 0.05]].forEach(([f, a]) => {
        const o = v.osc('sine', f * pitch);
        const m = v.gain(a);
        o.connect(m); m.connect(env);
        v.play(o, t, t + d + 1.2);
      });
      kit.noise({ at, ft: 'highpass', f: 5000, a: 0.01, hold: d - 0.05, d: 0.05, g: g * 0.05 });
    },
  };
  return kit;
}
