// The players. Every part has a seat on the stage (pan, depth), one or two
// recorded layers, and a bowing or breathing envelope. A few parts are
// synthesised: choir, sub, pulse, sequence, riser and granular dust.

import { ERAS } from './cues.js';
import { BAKED } from './baked.js';
import { mtof, perc, swell, soon, tanhCurve } from './util.js';

const STR = { att: 0.09, rel: 0.38, lead: 0.13, sus: true, hall: 0.32, stage: 0.4 };
const WW = { att: 0.05, rel: 0.2, lead: 0.05, sus: true, hall: 0.34, stage: 0.4 };
const BR = { att: 0.05, rel: 0.24, lead: 0.05, sus: true, hall: 0.36, stage: 0.35 };
const HIT = { att: 0.001, rel: 0.5, lead: 0.004, sus: false, hall: 0.3, stage: 0.25 };
const SHORT = { att: 0.001, rel: 0.12, lead: 0.05, sus: false, hall: 0.22, stage: 0.4 };

// p / f: sample layers · lo, hi: playable range · pan: seat from the listener's point of view
export const PARTS = {
  vn1: { ...STR, p: 'vn_p', f: 'vn_f', lo: 55, hi: 98, pan: -0.55, trim: 0.82 },
  vn2: { ...STR, p: 'vn_p', f: 'vn_f', lo: 55, hi: 90, pan: -0.22, trim: 0.62, shift: 1 },
  va: { ...STR, p: 'va', f: 'va_f', lo: 48, hi: 82, pan: 0.24, trim: 0.7 },
  vc: { ...STR, p: 'vc_p', f: 'vc_f', lead: 0.09, lo: 36, hi: 74, pan: 0.46, trim: 0.76 },
  cb: { ...STR, p: 'cb', lead: 0.07, lo: 28, hi: 55, pan: 0.6, trim: 0.8, hall: 0.12 },
  trem: { ...STR, p: 'vn_trem', low: 'vc_trem', lo: 40, hi: 90, pan: -0.1, trim: 0.55, hall: 0.4 },
  violin: { ...STR, p: 'violin', f: 'violin_f', lo: 55, hi: 96, pan: -0.16, trim: 0.72, att: 0.08, rel: 0.28, hall: 0.4, stage: 0.3 },
  // The libraries have no solo cello: this is the cello section, close and quiet, which reads as chamber playing.
  cello: { ...STR, p: 'vc_p', f: 'vc_f', lead: 0.09, lo: 36, hi: 76, pan: 0.14, trim: 0.95, stage: 0.25 },
  spic: { ...SHORT, p: 'vn_spic', low: 'va_spic', lo: 48, hi: 90, pan: -0.32, trim: 0.85, rr: true },
  spiclow: { ...SHORT, p: 'vc_spic', low: 'cb_spic', lo: 28, hi: 66, pan: 0.42, trim: 0.92, rr: true },
  pizz: { ...SHORT, p: 'vn_pizz', low: 'vc_pizz', lo: 36, hi: 88, pan: -0.2, trim: 0.55, hall: 0.3 },
  pizzlow: { ...SHORT, p: 'vc_pizz', lo: 36, hi: 64, pan: 0.45, trim: 0.7 },
  flute: { ...WW, p: 'flute', lo: 60, hi: 94, pan: -0.12, trim: 0.5 },
  oboe: { ...WW, p: 'oboe', lo: 58, hi: 88, pan: 0.08, trim: 0.4 },
  clarinet: { ...WW, p: 'clarinet', lo: 50, hi: 88, pan: -0.18, trim: 0.55 },
  bassoon: { ...WW, p: 'bassoon', lo: 34, hi: 72, pan: 0.18, trim: 0.55 },
  horn: { ...BR, p: 'horn_p', f: 'horn_f', lo: 36, hi: 77, pan: -0.36, trim: 0.74, hall: 0.5, stage: 0.2 },
  trumpet: { ...BR, p: 'trumpet', f: 'trumpet_f', lo: 55, hi: 86, pan: 0.16, trim: 0.5 },
  trombone: { ...BR, p: 'trombone', f: 'trombone_f', lo: 34, hi: 70, pan: 0.36, trim: 0.55 },
  tuba: { ...BR, p: 'tuba', lo: 26, hi: 55, pan: 0.5, trim: 0.6, hall: 0.15 },
  mute: { ...BR, p: 'mute_tpt', lo: 55, hi: 84, pan: 0.05, trim: 0.55 },
  reed: { ...WW, p: 'reed', lo: 48, hi: 92, pan: 0.1, trim: 0.42, hall: 0.1, stage: 0.6 },
  piano: { ...HIT, p: 'piano', f: 'piano_f', lo: 26, hi: 102, pan: -0.08, trim: 0.98, hall: 0.3, rel: 0.7, tilt: 0.004 },
  parlour: { ...HIT, p: 'parlour', lo: 36, hi: 94, pan: -0.1, trim: 0.8, hall: 0.06, stage: 0.6, tilt: 0.004 },
  fm: { ...HIT, p: 'fm', lo: 36, hi: 96, pan: 0, trim: 0.5, delay: 0.25 },
  harp: { ...HIT, p: 'harp', lo: 28, hi: 98, pan: -0.6, trim: 0.7, hall: 0.4, rel: 1.4 },
  pluck: { ...HIT, p: 'pluck', lo: 36, hi: 90, pan: -0.34, trim: 0.7, hall: 0.36, rel: 1.6 },
  bamboo: { ...WW, p: 'bamboo', lo: 65, hi: 91, pan: 0.06, trim: 0.44, hall: 0.5, stage: 0.2, att: 0.08 },
  celesta: { ...HIT, p: 'chime', lo: 60, hi: 98, pan: 0.3, trim: 0.5, hall: 0.5, rel: 2 },
  glock: { ...HIT, p: 'glock', lo: 74, hi: 108, pan: 0.34, trim: 0.26, hall: 0.5, rel: 2 },
  vibes: { ...HIT, p: 'vibes_bow', lo: 55, hi: 92, pan: 0.26, trim: 0.4, hall: 0.55, rel: 1.5 },
  glass: { ...STR, p: 'glass', lead: 0, lo: 66, hi: 92, pan: -0.3, trim: 0.32, att: 0.8, rel: 1.6, hall: 0.6 },
  bell: { ...HIT, p: 'bell', lo: 60, hi: 92, pan: 0.4, trim: 0.4, hall: 0.6, rel: 3 },
  timp: { ...HIT, p: 'timp', lo: 38, hi: 59, pan: 0.1, trim: 0.85, hall: 0.34, stage: 0.4, rel: 1 },
  roll: { ...BR, p: 'timp_roll', lo: 38, hi: 57, pan: 0.1, trim: 0.85, cresc: true },
};
// Unpitched: key(s) inside the percussion sprite, chosen in turn
const PERC = {
  bass: { keys: ['bass1', 'bass2', 'bass3'], trim: 0.95, hall: 0.35 },
  giant: { keys: ['giant1', 'giant2', 'giant3'], trim: 0.85, hall: 0.4, rate: 0.72 },
  frame: { keys: ['frame1', 'frame2', 'frame3'], trim: 0.62, hall: 0.3, pan: 0.2 },
  field: { keys: ['field1', 'field2', 'field3', 'field4'], trim: 0.42, hall: 0.25, pan: -0.15 },
  tick: { keys: ['click', 'wood'], trim: 0.2, hall: 0.2, pan: 0.3 },
  wood: { keys: ['wood'], trim: 0.2, hall: 0.3, pan: -0.3 },
  cymbal: { keys: ['cymbal'], trim: 0.5, hall: 0.3, pan: 0.25 },
  swell: { keys: ['swell'], trim: 0.62, hall: 0.3, pan: 0.2, cresc: true },
  gong: { keys: ['gong'], trim: 0.6, hall: 0.4, pan: -0.2 },
  gongsoft: { keys: ['gong_soft'], trim: 0.6, hall: 0.5, pan: -0.25 },
  scrape: { keys: ['scrape', 'gong_scrape'], trim: 0.4, hall: 0.5, pan: 0.3 },
  anvil: { keys: ['anvil'], trim: 0.3, hall: 0.5, pan: 0.3 },
};
const SYNTH = {
  choir: { trim: 0.62, hall: 0.6, stage: 0.2 }, sub: { trim: 0.4 }, pulse: { trim: 0.3, hall: 0.04 },
  arp: { trim: 0.26, hall: 0.22, delay: 0.4 }, riser: { trim: 0.26, hall: 0.35 }, dust: { trim: 0.4, hall: 0.7, delay: 0.3 },
};
/** Colour the light profile does without. The tune, bass, inner voices and drums all stay. */
const LIGHT_OFF = new Set(['arp', 'riser', 'dust', 'trem', 'tick', 'anvil', 'glass', 'oboe', 'tuba', 'scrape']);
const CALM_OFF = new Set(['riser', 'giant', 'anvil', 'cymbal', 'scrape', 'gong']);

export function createOrchestra(ctx, mixer, pool, bank, noise, rnd, { flat = false } = {}) {
  const stems = {};
  function stem(name) {
    if (stems[name]) return stems[name];
    const s = PARTS[name] ?? (PERC[name] && { ...PERC[name], stage: 0.35 }) ?? SYNTH[name];
    const level = ctx.createGain();
    level.gain.value = flat ? 1 : s.trim;
    let out = level;
    if (s.pan && ctx.createStereoPanner) {
      out = ctx.createStereoPanner();
      out.pan.value = s.pan;
      level.connect(out);
    }
    out.connect(mixer.inputs.music);
    // Light: one room, so one send, and no echo.
    const sends = low ? { stage: (s.stage ?? 0) + (s.hall ?? 0) } : s;
    for (const send of ['stage', 'hall', 'delay']) {
      if (!sends[send]) continue;
      const g = ctx.createGain();
      g.gain.value = sends[send];
      out.connect(g);
      g.connect(mixer.inputs[send]);
    }
    return (stems[name] = { input: level, spec: s });
  }

  const n = 28;
  const im = new Float32Array(n);
  for (let i = 1; i < n; i++) im[i] = (i % 2 ? 1 : 0.8) / i ** 1.25;
  const warm = ctx.createPeriodicWave(new Float32Array(n), im);
  const drive = tanhCurve(1.6);
  const turn = {};
  let era = ERAS.now;
  let calm = false;
  let low = false;
  let lift = 1;                  // per-cue level trim, so a solo and a tutti sit in one mix

  /** Octave-fold a note into a player's range. */
  const fold = (m, s) => { let x = m; while (x < s.lo) x += 12; while (x > s.hi) x -= 12; return x; };

  function sampleSource(v, inst, zone, m, t, dur) {
    const rate = 2 ** ((m - zone.m) / 12 + (rnd() - 0.5) * 0.004);
    const src = v.buffer(inst.buffer, { rate });
    const body = (zone.len - 0.02) / rate;
    let end = t + dur;
    if (zone.loop && dur > (zone.le - zone.start) / rate) {
      src.loop = true;
      src.loopStart = zone.ls;
      src.loopEnd = zone.le;
    } else end = t + Math.min(dur, body);
    v.play(src, t, end, zone.start);
    return { src, end };
  }

  function pitched(part, spec, m0, t0, dur, vel, opts) {
    const m = fold(m0, spec);
    const loud = spec.f && !low && vel > 0.56;
    const inst = bank.get(spec.low && m < (part === 'spiclow' ? 36 : 55) ? spec.low : loud ? spec.f : spec.p) ?? bank.get(spec.p);
    if (!inst) { bank.want(spec.p); return stand(part, spec, m, t0, dur, vel); }
    if (loud) bank.want(spec.f);
    const zones = inst.zones;
    let zi = 0;
    for (let i = 1; i < zones.length; i++) if (Math.abs(zones[i].m - m) < Math.abs(zones[zi].m - m)) zi = i;
    if (spec.rr) { // round robin between the two recorded takes of a note
      const twin = [zi + 1, zi - 1].find((i) => zones[i] && Math.abs(zones[i].m - zones[zi].m) < 0.5);
      if (twin !== undefined && (turn[part] = !turn[part])) zi = twin;
    }
    // Second violins borrow the neighbouring zone: same players on paper, never the same waveform.
    if (spec.shift) zi = Math.min(zones.length - 1, zi + 1);
    const zone = zones[zi];
    const t = Math.max(soon(ctx), t0 - spec.lead + rnd() * 0.008);
    const v = pool.voice(stem(part).input);
    const g = v.gain(0);
    const peak = vel ** 1.45 * lift;
    const len = dur + spec.rel;
    const { src, end } = sampleSource(v, inst, zone, m, t, spec.sus || spec.cresc ? len : Math.min(len, 6));
    const a = Math.min(spec.att * (vel < 0.35 && spec.sus ? 1.9 : 1), dur * 0.4);
    const p = g.gain;
    const off = Math.max(t + a + 0.01, Math.min(end - 0.05, t + dur));
    p.setValueAtTime(0, t);
    if (spec.cresc) {
      p.linearRampToValueAtTime(peak * 0.12, t + 0.1);
      p.linearRampToValueAtTime(peak, off);
    } else if (opts?.sw) { // messa di voce over the whole note
      p.linearRampToValueAtTime(peak, t + dur * 0.5);
      p.linearRampToValueAtTime(peak * 0.25, off);
    } else if (spec.sus && off - t > 1.6) { // held notes lean in and relax
      p.linearRampToValueAtTime(peak * 0.82, t + a);
      p.linearRampToValueAtTime(peak * 1.06, t + (off - t) * 0.55);
      p.linearRampToValueAtTime(peak * 0.86, off);
    } else p.linearRampToValueAtTime(peak, t + a);
    p.setTargetAtTime(0, off, Math.min(spec.rel, Math.max(0.05, end - off)) / 6.5); // down to -56 dB before the source stops: no tick
    p.setValueAtTime(0, end + 0.001);
    if (low || vel > 0.85) src.connect(g);
    else { // softer playing is darker, not just quieter
      const lp = v.filter('lowpass', 1100 + 8200 * vel ** 1.2 + Math.max(0, m - 55) * (spec.sus ? 55 : 90), 0.4);
      src.connect(lp); lp.connect(g);
    }
    if (spec.tilt && !low && ctx.createStereoPanner) { // keyboard spread, bass to the left
      const pan = v.pan((m - 62) * spec.tilt * 3);
      g.connect(pan); pan.connect(v.out);
    } else g.connect(v.out);
    return v;
  }

  /** Synthesised stand-in used until (or unless) the recording is available. */
  function stand(part, spec, m, t, dur, vel) {
    const v = pool.voice(stem(part).input);
    const g = v.gain(0);
    g.connect(v.out);
    if (spec.sus) {
      const end = swell(g.gain, t, 0.25, 0.12 * vel, t + dur, 0.9);
      const lp = v.filter('lowpass', 500 + 1800 * vel, 0.6);
      lp.connect(g);
      for (const d of [-7, 6]) { const o = v.osc(warm, mtof(m), d); o.connect(lp); v.play(o, t, end); }
    } else {
      const d = Math.min(2.4, dur + 0.8);
      perc(g.gain, t, 0.004, 0.3 * vel, d);
      const o = v.osc('triangle', mtof(m));
      o.connect(g);
      v.play(o, t, t + d + 0.02);
    }
    return v;
  }

  function unpitched(part, spec, t, dur, vel) {
    const inst = bank.get('perc');
    if (!inst) { bank.want('perc'); return null; }
    const k = (turn[part] = ((turn[part] ?? -1) + 1 + (rnd() < 0.3 ? 1 : 0)) % spec.keys.length);
    const zone = inst.zones[inst.keys.indexOf(spec.keys[k])];
    if (!zone) return null;
    const v = pool.voice(stem(part).input);
    const g = v.gain(0);
    const rate = (spec.rate ?? 1) * (0.985 + rnd() * 0.03);
    const src = v.buffer(inst.buffer, { rate });
    const peak = vel ** 1.4 * lift;
    if (spec.cresc) { // a roll that grows into the downbeat and is caught
      const len = Math.min(dur, 4.6);
      const from = Math.max(soon(ctx), t + dur - len);
      const stop = t + dur + 0.5;
      g.gain.setValueAtTime(0, from);
      g.gain.linearRampToValueAtTime(peak * 0.08, from + 0.15);
      g.gain.exponentialRampToValueAtTime(Math.max(1e-3, peak), t + dur);
      g.gain.setTargetAtTime(0, t + dur, 0.12);
      v.play(src, from, stop, zone.start);
    } else {
      const len = (zone.len - 0.01) / rate;
      g.gain.setValueAtTime(peak, t);
      v.play(src, t, t + len, zone.start);
    }
    if (vel < 0.6) { const lp = v.filter('lowpass', 900 + 9000 * vel, 0.4); src.connect(lp); lp.connect(g); } else src.connect(g);
    g.connect(v.out);
    return v;
  }

  const lfo = (v, param, hz, depth, t, end) => {
    const o = v.osc('sine', hz * (0.88 + rnd() * 0.24));
    const g = v.gain(0);
    g.gain.setValueAtTime(0, t);
    g.gain.setValueAtTime(0, t + 0.3); // singers settle before they vibrate
    g.gain.linearRampToValueAtTime(depth, t + 1.1);
    o.connect(g); g.connect(param);
    v.play(o, t, end);
  };

  const synth = {
    /** Wordless voices: glottal source through "ah" formants, two singers a note. */
    choir(m, t, dur, vel) {
      const v = pool.voice(stem('choir').input);
      const amp = v.gain(0);
      const end = swell(amp.gain, t, Math.min(1.1, dur * 0.4), 0.42 * vel ** 1.3, t + dur, 1.4);
      amp.connect(v.out);
      const src = v.gain(0.5);
      const female = m > 59;
      (female ? [[800, 6, 1], [1180, 8, 0.6], [2850, 10, 0.16]] : [[620, 6, 1], [1050, 8, 0.5], [2550, 10, 0.12]]).forEach(([f, q, a]) => {
        const bp = v.filter('bandpass', f * (0.97 + rnd() * 0.06), q);
        const g = v.gain(a);
        src.connect(bp); bp.connect(g); g.connect(amp);
      });
      const body = v.filter('lowpass', 480, 0.5);
      const bg = v.gain(0.4);
      src.connect(body); body.connect(bg); bg.connect(amp);
      for (const d of [-9, 8]) {
        const o = v.osc(warm, mtof(m), d + rnd() * 5);
        o.connect(src);
        lfo(v, o.detune, 5, 13, t, end);
        v.play(o, t + rnd() * 0.05, end);
      }
      return v;
    },
    pulse(m, t, dur, vel) {
      const v = pool.voice(stem('pulse').input);
      const amp = v.gain(0);
      perc(amp.gain, t, 0.006, vel * 0.7, 0.3);
      amp.connect(v.out);
      const lp = v.filter('lowpass', 300 + 700 * vel, 2.4);
      lp.frequency.setValueAtTime(300 + 700 * vel, t);
      lp.frequency.exponentialRampToValueAtTime(100, t + 0.22);
      const sat = v.shaper(drive);
      lp.connect(sat); sat.connect(amp);
      [['sine', 0, 0.5], ['sawtooth', 12, 0.3]].forEach(([type, up, a]) => {
        const o = v.osc(type, mtof(m + up));
        const g = v.gain(a);
        o.connect(g); g.connect(lp);
        v.play(o, t, t + 0.33);
      });
      return v;
    },
    arp(m, t, dur, vel) {
      const v = pool.voice(stem('arp').input);
      const amp = v.gain(0);
      perc(amp.gain, t, 0.004, vel * 0.7, 0.2);
      const p = v.pan(Math.sin(t * 1.7) * 0.65);
      amp.connect(p); p.connect(v.out);
      const lp = v.filter('lowpass', 2200, 4);
      lp.frequency.setValueAtTime(700 + 3600 * vel, t);
      lp.frequency.exponentialRampToValueAtTime(380, t + 0.16);
      lp.connect(amp);
      const o = v.osc('sawtooth', mtof(m));
      o.connect(lp);
      v.play(o, t, t + 0.23);
      return v;
    },
    riser(m, t, dur, vel) {
      const v = pool.voice(stem('riser').input);
      const amp = v.gain(0);
      amp.gain.setValueAtTime(0.0008, t);
      amp.gain.exponentialRampToValueAtTime(vel, t + dur - 0.03);
      amp.gain.linearRampToValueAtTime(0, t + dur);
      amp.connect(v.out);
      const bp = v.filter('bandpass', 400, 1.1);
      bp.frequency.setValueAtTime(240, t);
      bp.frequency.exponentialRampToValueAtTime(5200, t + dur);
      bp.connect(amp);
      const nz = v.buffer(noise.white, { loop: true });
      nz.connect(bp);
      v.play(nz, t, t + dur + 0.01, rnd() * 2);
      return v;
    },
    /** Granular dust: overlapping slivers of bowed metal, for the machine that is listening. */
    dust(m, t, dur, vel) {
      const inst = bank.get('vibes_bow') ?? bank.get('chime');
      if (!inst) { bank.want('vibes_bow'); return null; }
      const v = pool.voice(stem('dust').input);
      const count = Math.min(10, Math.ceil(dur * 3));
      for (let i = 0; i < count; i++) {
        const z = inst.zones[Math.floor(rnd() * inst.zones.length)];
        const want = m + [0, 7, 12, 19, 24][Math.floor(rnd() * 5)];
        const at = t + rnd() * dur;
        const len = 0.09 + rnd() * 0.22;
        const s = v.buffer(inst.buffer, { rate: 2 ** ((want - z.m) / 12) });
        const g = v.gain(0);
        const p = v.pan(rnd() * 1.8 - 0.9);
        g.gain.setValueAtTime(0, at);
        g.gain.linearRampToValueAtTime(vel * (0.3 + rnd() * 0.5), at + len * 0.4);
        g.gain.linearRampToValueAtTime(0, at + len);
        s.connect(g); g.connect(p); p.connect(v.out);
        v.play(s, at, at + len + 0.01, z.start + 0.2 + rnd() * Math.max(0.1, z.len - 1.2));
      }
      return v;
    },
  };

  /** A frozen synth note: one buffer, one envelope. */
  function frozen(name, m, t, dur, vel) {
    const inst = bank?.get(`baked.${name}`);
    if (!inst) return null;
    const s = BAKED[name];
    let zone = inst.zones[0];
    for (const z of inst.zones) if (Math.abs(z.m - m) < Math.abs(zone.m - m)) zone = z;
    const rate = 2 ** ((m - zone.m) / 12);
    const v = pool.voice(stem(name).input);
    const g = v.gain(0);
    const src = v.buffer(inst.buffer, { rate });
    const end = Math.min(t + dur + s.rel, t + zone.len / rate - 0.01);
    const peak = (vel / s.vel) ** s.curve;
    const off = Math.max(t + 0.01, Math.min(t + dur, end - s.rel * 0.8));
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.004);
    g.gain.setTargetAtTime(0, off, (end - off) / 6.5);
    src.connect(g); g.connect(v.out);
    v.play(src, t, end, zone.start);
    return v;
  }

  return {
    /** Play one note. dur in seconds; m is ignored by unpitched parts. Returns its voice or null. */
    play(part, m, t, dur, vel, opts) {
      let name = part;
      if (Object.hasOwn(era.swap, name)) { name = era.swap[name]; if (!name) return null; }
      if (calm && CALM_OFF.has(name)) return null;
      if (low && LIGHT_OFF.has(name)) return null;
      t = Math.max(t, soon(ctx)); // late is better than clicking
      pool.at = t;
      const v = calm ? Math.min(vel, 0.68) : vel;
      if (PARTS[name]) return pitched(name, PARTS[name], m, t, dur, v, opts);
      if (PERC[name]) return unpitched(name, PERC[name], t, dur, v);
      if (synth[name]) return low && BAKED[name] ? frozen(name, m, t, dur, v) : synth[name](m, t, dur, v);
      return null;
    },
    /** Preload what a list of parts will need. */
    prepare(parts) {
      for (const p of parts) {
        const name = Object.hasOwn(era.swap, p) ? era.swap[p] : p;
        const s = PARTS[name];
        if (low && LIGHT_OFF.has(name)) continue;
        if (s) { bank.want(s.p, true); if (s.low) bank.want(s.low, true); } else if (PERC[name]) bank.want('perc', true);
      }
    },
    setEra(name) {
      era = ERAS[name] ?? ERAS.now;
      mixer.setBand(era.band);
    },
    setCalm(v) { calm = v; },
    setLow(v) { low = v; },
    setLift(g) { lift = g; },
  };
}
