// Instruments rendered once, off the main thread, into sample buffers with
// OfflineAudioContext. This affords far denser synthesis (dozens of partials,
// drive, body resonances) than would be sane to run per note during play.

import { makeRng, mtof, noiseBuffer, perc, tanhCurve } from './util.js';

const range = (lo, hi, step) => {
  const out = [];
  for (let m = lo; m <= hi; m += step) out.push(m);
  return out;
};

/** Minimal node helpers for offline building; the whole context is discarded after. */
function rig(ctx, dest, rnd, noise) {
  const amp = (t, a, peak, d, to = dest) => {
    const g = ctx.createGain();
    g.gain.value = 0;
    perc(g.gain, t, a, peak, d);
    g.connect(to);
    return g;
  };
  const node = (v, to) => { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; };
  const filt = (type, f, q, to, gain) => {
    const n = ctx.createBiquadFilter();
    n.type = type; n.frequency.value = f; n.Q.value = q;
    if (gain !== undefined) n.gain.value = gain;
    n.connect(to);
    return n;
  };
  const osc = (type, f, t, dur, to, det = 0) => {
    const o = ctx.createOscillator();
    o.type = type; o.frequency.value = f; o.detune.value = det;
    o.connect(to); o.start(t); o.stop(t + dur);
    return o;
  };
  const hiss = (t, dur, to) => {
    const s = ctx.createBufferSource();
    s.buffer = noise; s.loop = true;
    s.connect(to); s.start(t, rnd() * 1.5); s.stop(t + dur);
    return s;
  };
  const pan = (p, to) => {
    if (!ctx.createStereoPanner) return node(1, to);
    const n = ctx.createStereoPanner();
    n.pan.value = p; n.connect(to);
    return n;
  };
  const drive = (amount, to) => {
    const s = ctx.createWaveShaper();
    s.curve = tanhCurve(amount); s.connect(to);
    return s;
  };
  return { ctx, dest, rnd, amp, node, filt, osc, hiss, pan, drive };
}

/** Felt piano: stretched partials, paired detuned strings, two-stage decay, hammer knock. */
function piano(r, t, m) {
  const f = mtof(m);
  const inharm = 0.00025 * 2 ** ((m - 48) / 14);
  const tau = 3.4 * 2 ** (-(m - 40) / 20);
  const tone = r.filt('lowpass', 3600 + m * 30, 0.5, r.dest);
  for (let n = 1; n <= 14; n++) {
    const fn = f * n * Math.sqrt(1 + inharm * n * n);
    if (fn > 7500) break;
    const a = n ** -1.25 * (0.25 + Math.abs(Math.sin((Math.PI * n) / 7.4))) * Math.exp(-fn / 4200);
    const d = Math.min(4.2, (tau * 1.6) / (1 + 0.28 * (n - 1)));
    const body = r.amp(t, 0.003, a * 0.6, d, tone);
    const hit = r.amp(t, 0.002, a * 0.7, d * 0.22, tone); // fast first stage
    const det = 0.5 + r.rnd() * 0.8;
    for (const s of [-1, 1]) {
      const o = r.osc('sine', fn, t, 4.4, body, s * det);
      o.connect(hit);
    }
  }
  r.hiss(t, 0.09, r.filt('lowpass', 500 + f, 0.8, r.amp(t, 0.001, 0.22, 0.05)));
}

/** Short bowed ensemble note: six players, bow noise, wooden body resonances. */
function spiccato(r, t, m) {
  const f = mtof(m);
  const out = r.filt('highpass', f * 0.7, 0.5, r.dest);
  const b1 = r.filt('peaking', 280, 1.4, out, 4);
  const b2 = r.filt('peaking', 1150, 1.2, b1, 3);
  const lp = r.filt('lowpass', 4500, 0.6, b2);
  lp.frequency.setValueAtTime(5200, t);
  lp.frequency.exponentialRampToValueAtTime(900, t + 0.35);
  for (let i = 0; i < 6; i++) {
    const late = r.rnd() * 0.012;
    const env = r.amp(t + late, 0.012, 0.3, 0.42, r.pan(-0.75 + i * 0.3, lp));
    r.osc('sawtooth', f, t, 0.6, env, (r.rnd() * 2 - 1) * 13);
  }
  r.hiss(t, 0.1, r.filt('bandpass', 2400, 0.8, r.amp(t, 0.004, 0.35, 0.07, out)));
}

const DRUM = ['low', 'mid', 'high', 'metal', 'hat', 'tick', 'shaker'];
function percussion(r, t, i) {
  const kind = DRUM[i];
  if (kind === 'low' || kind === 'mid' || kind === 'high') {
    const [f0, d, slap] = { low: [54, 1.7, 0.35], mid: [88, 0.9, 0.5], high: [150, 0.45, 0.7] }[kind];
    const bus = r.drive(1.8, r.dest);
    // Circular-membrane mode ratios; upper modes die fastest.
    [[1, 1, 1], [1.59, 0.45, 0.5], [2.14, 0.28, 0.35], [2.65, 0.16, 0.25]].forEach(([k, a, dk]) => {
      const o = r.osc('sine', f0 * k, t, 2, r.amp(t, 0.002, a * 0.6, d * dk, bus));
      o.frequency.setValueAtTime(f0 * k * 1.75, t);
      o.frequency.exponentialRampToValueAtTime(f0 * k, t + 0.07);
    });
    r.hiss(t, 0.2, r.filt('lowpass', 1400 + i * 900, 0.7, r.amp(t, 0.001, slap, 0.09, bus)));
    r.hiss(t, 0.05, r.filt('bandpass', 2600, 1.5, r.amp(t, 0.001, slap * 0.5, 0.018, bus)));
  } else if (kind === 'metal') {
    [[1, 1.6], [1.47, 1.3], [2.09, 1], [2.56, 0.8], [3.39, 0.6], [4.08, 0.4], [5.27, 0.25]].forEach(([k, d], n) =>
      r.osc('sine', 372 * k, t, 2, r.amp(t, 0.001, 0.4 / (1 + n * 0.35), d), r.rnd() * 10));
    r.hiss(t, 0.05, r.filt('highpass', 3500, 0.7, r.amp(t, 0.001, 0.5, 0.03)));
  } else if (kind === 'hat') {
    r.hiss(t, 0.1, r.filt('highpass', 7200, 0.9, r.filt('peaking', 9500, 1, r.amp(t, 0.001, 0.8, 0.06), 5)));
  } else if (kind === 'tick') {
    r.hiss(t, 0.05, r.filt('bandpass', 2900, 9, r.amp(t, 0.0008, 3, 0.03)));
    r.osc('sine', 1750, t, 0.05, r.amp(t, 0.0008, 0.35, 0.022));
  } else {
    r.hiss(t, 0.15, r.filt('bandpass', 5600, 1.2, r.amp(t, 0.03, 0.8, 0.07)));
  }
}

/** The trailer "braam": massed detuned brass through drive and an opening filter. */
function braam(r, t, m) {
  const f = mtof(m);
  const out = r.filt('peaking', 220, 0.9, r.dest, 3);
  const amp = r.node(0, out);
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(1, t + 0.06);
  amp.gain.setTargetAtTime(0.55, t + 0.1, 0.5);
  amp.gain.setTargetAtTime(0, t + 2.2, 0.75);
  const lp = r.filt('lowpass', 150, 1.4, amp);
  lp.frequency.setValueAtTime(140, t);
  lp.frequency.exponentialRampToValueAtTime(2100, t + 0.16);
  lp.frequency.exponentialRampToValueAtTime(620, t + 1.3);
  lp.frequency.exponentialRampToValueAtTime(130, t + 5);
  const bus = r.drive(2.6, lp);
  [[1, 0.24], [2, 0.2], [3, 0.09], [4, 0.09]].forEach(([k, a]) => {
    for (const s of [-1, 0, 1]) {
      const o = r.osc('sawtooth', f * k, t, 6, r.node(a, r.pan(s * 0.7, bus)), s * 9 + r.rnd() * 5);
      o.detune.setValueAtTime(o.detune.value + 40, t); // pitch sags into place
      o.detune.linearRampToValueAtTime(s * 9, t + 0.12);
    }
  });
  r.osc('sine', f, t, 6, r.amp(t, 0.02, 0.7, 4, r.dest));
  r.osc('sine', f * 2, t, 6, r.amp(t, 0.02, 0.3, 2.5, r.dest));
}

const SPECS = {
  drums: { build: percussion, zones: [0, 1, 2, 3, 4, 5, 6], dur: 2.2, channels: 1 },
  piano: { build: piano, zones: range(34, 94, 4), dur: 4.5, channels: 1 },
  strings: { build: spiccato, zones: range(38, 78, 4), dur: 0.65, channels: 2 },
  braam: { build: braam, zones: [24, 29, 34], dur: 6.2, channels: 2 },
};

export const DRUM_INDEX = Object.fromEntries(DRUM.map((n, i) => [n, i]));

/**
 * Starts rendering straight away and fills `bank` as instruments complete;
 * callers treat a missing instrument as "not in the orchestra yet".
 */
export function createBank({ sampleRate = 44100, seed = 7, Offline } = {}) {
  const bank = { ready: null };
  const OAC = Offline ?? globalThis.OfflineAudioContext;
  bank.ready = (async () => {
    if (!OAC) return bank;
    for (const [name, spec] of Object.entries(SPECS)) {
      try {
        const ctx = new OAC(spec.channels, Math.ceil(spec.zones.length * spec.dur * sampleRate), sampleRate);
        const rnd = makeRng(seed);
        const r = rig(ctx, ctx.destination, rnd, noiseBuffer(ctx, 2, 'white', rnd));
        spec.zones.forEach((z, i) => spec.build(r, i * spec.dur + 0.005, z));
        const buffer = await ctx.startRendering();
        const levels = spec.zones.map((_, i) => 0.8 / Math.max(1e-3, peakOf(buffer, i * spec.dur, spec.dur)));
        bank[name] = { ...spec, buffer, levels };
      } catch (err) {
        console.warn(`[audio] instrument "${name}" unavailable`, err);
      }
    }
    return bank;
  })();
  return bank;
}

function peakOf(buffer, start, dur) {
  let p = 0;
  const from = Math.floor(start * buffer.sampleRate);
  const to = Math.min(buffer.length, from + Math.floor(dur * buffer.sampleRate));
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    const d = buffer.getChannelData(c);
    for (let i = from; i < to; i++) { const a = d[i] < 0 ? -d[i] : d[i]; if (a > p) p = a; }
  }
  return p;
}

/** Play one banked note into voice `v`. Returns false while the bank is still rendering. */
export function playSample(v, bank, name, note, t, gain, { dur, out = v.out, exact = false } = {}) {
  const inst = bank[name];
  if (!inst) return false;
  let zi = 0;
  if (exact) zi = note;
  else inst.zones.forEach((z, i) => { if (Math.abs(z - note) < Math.abs(inst.zones[zi] - note)) zi = i; });
  const rate = exact ? 1 : 2 ** ((note - inst.zones[zi]) / 12);
  const len = Math.min(dur ?? Infinity, (inst.dur - 0.03) / rate);
  const g = v.gain(0);
  const level = gain * inst.levels[zi];
  g.gain.setValueAtTime(level, t);
  g.gain.setValueAtTime(level, t + Math.max(0, len - 0.12));
  g.gain.linearRampToValueAtTime(0, t + len);
  const src = v.buffer(inst.buffer, { rate });
  src.connect(g);
  g.connect(out);
  v.play(src, t, t + len + 0.01, zi * inst.dur);
  return true;
}
