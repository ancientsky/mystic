// The orchestra. Each layer is a persistent stem (tone filter, level, sends);
// notes are transient voices played into it.

import { DRUM_INDEX, playSample } from './bank.js';
import { glide, mtof, perc, swell, tanhCurve } from './util.js';

// trim: static balance between layers · hall/delay: send amounts · lp: tone filter
const STEMS = {
  pad: { trim: 0.6, hall: 0.4, delay: 0 },
  choir: { trim: 0.75, hall: 0.6, delay: 0 },
  cluster: { trim: 0.4, hall: 0.55, delay: 0.1 },
  sub: { trim: 0.33, hall: 0, delay: 0 },
  pulse: { trim: 0.36, hall: 0.03, delay: 0 },
  arp: { trim: 0.5, hall: 0.2, delay: 0.42, lp: 2600 },
  strings: { trim: 0.5, hall: 0.3, delay: 0.08, lp: 5000 },
  piano: { trim: 0.62, hall: 0.42, delay: 0.16 },
  bell: { trim: 0.3, hall: 0.6, delay: 0.4 },
  lead: { trim: 0.5, hall: 0.45, delay: 0.08 },
  drums: { trim: 0.6, hall: 0.28, delay: 0 },
  tick: { trim: 0.42, hall: 0.12, delay: 0.14 },
  braam: { trim: 0.62, hall: 0.4, delay: 0 },
  riser: { trim: 0.32, hall: 0.35, delay: 0 },
};

export function createOrchestra(ctx, mixer, pool, bank, noise, rnd) {
  const stems = {};
  for (const [name, s] of Object.entries(STEMS)) {
    const level = ctx.createGain();
    level.gain.value = 0;
    const trim = ctx.createGain();
    trim.gain.value = s.trim;
    level.connect(trim);
    trim.connect(mixer.inputs.music);
    for (const send of ['hall', 'delay']) {
      if (!s[send]) continue;
      const g = ctx.createGain();
      g.gain.value = s[send];
      trim.connect(g);
      g.connect(mixer.inputs[send]);
    }
    let input = level;
    let tone = null;
    if (s.lp) {
      tone = ctx.createBiquadFilter();
      tone.type = 'lowpass';
      tone.frequency.value = s.lp;
      tone.Q.value = 0.5;
      tone.connect(level);
      input = tone;
    }
    stems[name] = { input, level, tone, value: 0 };
  }

  // Saw-like spectrum with softened highs: rich, never buzzy.
  const n = 28;
  const re = new Float32Array(n);
  const im = new Float32Array(n);
  for (let i = 1; i < n; i++) im[i] = (i % 2 ? 1 : 0.8) / i ** 1.2;
  const warm = ctx.createPeriodicWave(re, im);
  const drive = tanhCurve(1.6);

  /** Low-frequency oscillator on a parameter for the voice's lifetime. */
  const lfo = (v, param, hz, depth, t, end) => {
    const o = v.osc('sine', hz * (0.85 + rnd() * 0.3));
    const g = v.gain(depth);
    o.connect(g);
    g.connect(param);
    v.play(o, t, end);
  };

  return {
    stems,
    setLevel(name, value, t, tc) {
      const s = stems[name];
      if (Math.abs(s.value - value) < 0.004) return;
      s.value = value;
      glide(s.level.gain, value, t, tc);
    },
    setTone(name, hz, t) { glide(stems[name].tone.frequency, hz, t, 0.8); },
    audible: (name) => stems[name].value > 0.01,

    /** Evolving bed: per note, two detuned warm saws panned apart plus a triangle core. */
    pad(notes, t, dur, cutoff, attack) {
      const v = pool.voice(stems.pad.input);
      const amp = v.gain(0);
      const end = swell(amp.gain, t, attack, 0.22, t + dur, 2.6);
      amp.connect(v.out);
      const sides = [-0.65, 0.65].map((p, i) => {
        const f = v.filter('lowpass', cutoff, 0.9, true);
        f.frequency.setValueAtTime(cutoff * 0.55, t);
        f.frequency.linearRampToValueAtTime(cutoff, t + Math.min(dur, attack * 1.6));
        lfo(v, f.detune, 0.09 + i * 0.05, 420, t, end); // cents, so depth tracks the cutoff
        const pan = v.pan(p);
        f.connect(pan);
        pan.connect(amp);
        return f;
      });
      for (const m of notes) {
        const f = mtof(m);
        const lvl = v.gain(0.9 / Math.sqrt(notes.length));
        sides.forEach((side, i) => {
          const o = v.osc(warm, f, (i ? 1 : -1) * (4 + rnd() * 5));
          const g = v.gain(0.55 / Math.sqrt(notes.length));
          o.connect(g);
          g.connect(side);
          v.play(o, t + rnd() * 0.03, end);
        });
        const core = v.osc('triangle', f, rnd() * 4 - 2);
        core.connect(lvl);
        lvl.connect(sides[m % 2]);
        v.play(core, t, end);
      }
      return v;
    },

    /** Wordless choir: vibrato saws through "ah" formants. */
    choir(notes, t, dur, attack) {
      const v = pool.voice(stems.choir.input);
      const amp = v.gain(0);
      const end = swell(amp.gain, t, attack, 0.3, t + dur, 2.4);
      amp.connect(v.out);
      const src = v.gain(0.5);
      [[640, 5, 1], [1090, 8, 0.55], [2500, 9, 0.2], [3300, 9, 0.12]].forEach(([f, q, a], i) => {
        const bp = v.filter('bandpass', f, q, true);
        const g = v.gain(a);
        const p = v.pan([-0.3, 0.3, -0.5, 0.5][i]);
        src.connect(bp); bp.connect(g); g.connect(p); p.connect(amp);
      });
      const body = v.filter('lowpass', 520, 0.5);
      const bg = v.gain(0.35);
      src.connect(body); body.connect(bg); bg.connect(amp);
      for (const m of notes) for (const d of [-8, 7]) {
        const o = v.osc(warm, mtof(m), d + rnd() * 4);
        o.connect(src);
        lfo(v, o.detune, 5.1, 9, t, end);
        v.play(o, t + rnd() * 0.04, end);
      }
      return v;
    },

    /** Dissonant tremolo strings swelling up out of nothing. */
    cluster(root, t, dur) {
      const v = pool.voice(stems.cluster.input);
      const amp = v.gain(0);
      amp.gain.setValueAtTime(0, t);
      amp.gain.linearRampToValueAtTime(0.26, t + dur * 0.8);
      amp.gain.linearRampToValueAtTime(0, t + dur);
      amp.connect(v.out);
      const trem = v.gain(0.65);
      trem.connect(amp);
      lfo(v, trem.gain, 8.5, 0.35, t, t + dur);
      const bp = v.filter('bandpass', 1700, 0.6, true);
      bp.frequency.setValueAtTime(900, t);
      bp.frequency.linearRampToValueAtTime(2300, t + dur);
      bp.connect(trem);
      [0, 1, 6, 7].forEach((k, i) => {
        const o = v.osc(warm, mtof(root + k), rnd() * 12 - 6);
        const p = v.pan(-0.6 + i * 0.4);
        o.detune.setValueAtTime(o.detune.value, t);
        o.detune.linearRampToValueAtTime(o.detune.value + (i % 2 ? 35 : -35), t + dur); // slow smear
        o.connect(p); p.connect(bp);
        v.play(o, t, t + dur + 0.02);
      });
      return v;
    },

    /** Fundamental plus an octave of harmonics, so small speakers still hear it. */
    sub(m, t, dur) {
      const v = pool.voice(stems.sub.input);
      const amp = v.gain(0);
      const end = swell(amp.gain, t, 0.35, 0.42, t + dur - 0.1, 0.9);
      amp.connect(v.out);
      const lp = v.filter('lowpass', 210, 0.5);
      lp.connect(amp);
      [['sine', 0, 0.75], ['triangle', 12, 0.4], ['sawtooth', 12, 0.1]].forEach(([type, up, a]) => {
        const o = v.osc(type, mtof(m + up));
        const g = v.gain(a);
        o.connect(g); g.connect(lp);
        v.play(o, t, end);
      });
      return v;
    },

    pulse(m, t, vel, cutoff) {
      const v = pool.voice(stems.pulse.input);
      const amp = v.gain(0);
      perc(amp.gain, t, 0.006, vel * 0.6, 0.34);
      amp.connect(v.out);
      const lp = v.filter('lowpass', cutoff, 2.2);
      lp.frequency.setValueAtTime(cutoff, t);
      lp.frequency.exponentialRampToValueAtTime(95, t + 0.24);
      const sat = v.shaper(drive);
      lp.connect(sat); sat.connect(amp);
      [['sine', 0, 0.55], ['sawtooth', 0, 0.32], ['sawtooth', 12, 0.2]].forEach(([type, up, a]) => {
        const o = v.osc(type, mtof(m + up), up ? 6 : 0);
        const g = v.gain(a);
        o.connect(g); g.connect(lp);
        v.play(o, t, t + 0.37);
      });
    },

    arp(m, t, vel, pan) {
      const v = pool.voice(stems.arp.input);
      const amp = v.gain(0);
      perc(amp.gain, t, 0.004, vel * 0.42, 0.26);
      const p = v.pan(pan);
      amp.connect(p); p.connect(v.out);
      const lp = v.filter('lowpass', 2400, 5);
      lp.frequency.setValueAtTime(500 + 2600 * vel, t);
      lp.frequency.exponentialRampToValueAtTime(320, t + 0.2);
      lp.connect(amp);
      for (const d of [-6, 6]) {
        const o = v.osc(d < 0 ? 'square' : 'sawtooth', mtof(m), d);
        const g = v.gain(0.3);
        o.connect(g); g.connect(lp);
        v.play(o, t, t + 0.29);
      }
    },

    /** Horn-section lead for the theme. `low` adds the octave below. */
    lead(m, t, dur, vel, low) {
      const v = pool.voice(stems.lead.input);
      const amp = v.gain(0);
      const end = swell(amp.gain, t, 0.09, vel * 0.3, t + dur * 0.94, 0.7);
      amp.connect(v.out);
      const lp = v.filter('lowpass', 900, 0.8);
      const bright = 700 + 1500 * vel;
      lp.frequency.setValueAtTime(260, t);
      lp.frequency.linearRampToValueAtTime(bright, t + 0.16);
      lp.frequency.setTargetAtTime(bright * 0.6, t + 0.2, 0.6);
      const sat = v.shaper(drive);
      lp.connect(sat); sat.connect(amp);
      for (const [up, d, a] of low ? [[0, -5, 0.3], [0, 6, 0.3], [-12, 0, 0.35]] : [[0, -7, 0.26], [0, 0, 0.26], [0, 8, 0.26]]) {
        const o = v.osc(warm, mtof(m + up), d);
        o.detune.setValueAtTime(d - 45, t);
        o.detune.linearRampToValueAtTime(d, t + 0.08);
        const g = v.gain(a);
        o.connect(g); g.connect(lp);
        v.play(o, t, end);
      }
      return v;
    },

    /** Glassy FM bell. */
    bell(m, t, vel, pan) {
      const v = pool.voice(stems.bell.input);
      const f = mtof(m);
      const amp = v.gain(0);
      perc(amp.gain, t, 0.004, vel * 0.3, 2.4);
      const p = v.pan(pan);
      amp.connect(p); p.connect(v.out);
      const car = v.osc('sine', f);
      const mod = v.osc('sine', f * 3.51);
      const idx = v.gain(0);
      perc(idx.gain, t, 0.002, f * 1.3 * vel, 0.7);
      mod.connect(idx); idx.connect(car.frequency); car.connect(amp);
      v.play(car, t, t + 2.45);
      v.play(mod, t, t + 2.45);
    },

    /** Noise and rising tones that open up, then cut dead on the downbeat. */
    riser(root, t, dur) {
      const v = pool.voice(stems.riser.input);
      const amp = v.gain(0);
      amp.gain.setValueAtTime(0.0008, t);
      amp.gain.exponentialRampToValueAtTime(0.5, t + dur - 0.03);
      amp.gain.linearRampToValueAtTime(0, t + dur);
      amp.connect(v.out);
      const bp = v.filter('bandpass', 400, 1.1);
      bp.frequency.setValueAtTime(260, t);
      bp.frequency.exponentialRampToValueAtTime(5200, t + dur);
      bp.connect(amp);
      const nz = v.buffer(noise.white, { loop: true });
      nz.connect(bp);
      v.play(nz, t, t + dur + 0.01, rnd() * 2);
      const g = v.gain(0.22);
      const lp = v.filter('lowpass', 1800, 0.7);
      g.connect(lp); lp.connect(amp);
      for (const d of [-14, 14]) {
        const o = v.osc('sawtooth', mtof(root), d);
        o.frequency.setValueAtTime(mtof(root), t);
        o.frequency.exponentialRampToValueAtTime(mtof(root + 12), t + dur);
        o.connect(g);
        v.play(o, t, t + dur + 0.01);
      }
      return v;
    },

    piano(m, t, vel, pan) {
      if (!bank.piano) return;
      const v = pool.voice(stems.piano.input);
      const p = v.pan(pan);
      // Softer strokes are darker, not just quieter.
      const lp = v.filter('lowpass', 1200 + 7000 * vel, 0.4);
      lp.connect(p); p.connect(v.out);
      playSample(v, bank, 'piano', m, t, vel * 0.5, { out: lp });
    },

    strings(m, t, vel) {
      if (!bank.strings) return;
      playSample(pool.voice(stems.strings.input), bank, 'strings', m, t, vel * 0.5);
    },

    drum(kind, t, vel, pan = 0) {
      if (!bank.drums) return;
      const v = pool.voice(stems[kind === 'hat' || kind === 'tick' || kind === 'shaker' ? 'tick' : 'drums'].input);
      const p = v.pan(pan);
      p.connect(v.out);
      const dur = { hat: 0.1, tick: 0.08, shaker: 0.16, high: 0.6, mid: 1.1 }[kind];
      playSample(v, bank, 'drums', DRUM_INDEX[kind], t, vel, { out: p, dur, exact: true });
    },

    braam(m, t, vel) {
      if (!bank.braam) return null;
      const v = pool.voice(stems.braam.input);
      playSample(v, bank, 'braam', m, t, vel * 0.75);
      return v;
    },
  };
}
