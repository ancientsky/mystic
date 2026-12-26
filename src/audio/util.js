// Shared maths, seeded randomness, parameter ramps and buffer/curve generators.

export const clamp = (v, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v);
export const lerp = (a, b, x) => a + (b - a) * x;
export const mtof = (m) => 440 * 2 ** ((m - 69) / 12);
export const db = (d) => 10 ** (d / 20);

/** Coerce any caller value into 0..1; non-numbers fall back to `dflt`. */
export const unit = (v, dflt) => {
  const n = typeof v === 'number' ? v : NaN;
  return Number.isFinite(n) ? clamp(n) : dflt;
};

/** mulberry32: a function returning floats in [0, 1), with small helpers attached. */
export function makeRng(seed) {
  let a = seed >>> 0;
  const r = () => {
    a = (a + 0x6d2b79f5) | 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
  r.range = (lo, hi) => lo + (hi - lo) * r();
  r.pick = (arr) => arr[Math.floor(r() * arr.length)];
  r.chance = (p) => r() < p;
  return r;
}

/**
 * The earliest time that is certainly still ahead of the audio thread. A sound asked for "now" is rendered one
 * buffer later: its attack would already be over, and it would start with a click.
 */
export const soon = (ctx, extra = 0) => ctx.currentTime + Math.max(0.012, (ctx.baseLatency ?? 0) + 0.005) + extra;

/** Click-free move of an AudioParam towards `value` starting at `t`. */
export function glide(param, value, t, tc = 0.03) {
  param.cancelScheduledValues(t);
  param.setTargetAtTime(value, t, tc);
}

/** Percussive envelope: linear attack, exponential decay, guaranteed zero at the end. */
export function perc(param, t, attack, peak, decay) {
  const p = Math.max(peak, 1e-5);
  param.setValueAtTime(0, t);
  param.linearRampToValueAtTime(p, t + attack);
  param.exponentialRampToValueAtTime(p * 0.001, t + attack + decay);
  param.linearRampToValueAtTime(0, t + attack + decay + 0.008);
}

/** Sustained envelope; returns the time at which the tail has died away. */
export function swell(param, t, attack, peak, end, release) {
  const top = Math.max(t + attack, t + 0.005);
  param.setValueAtTime(0, t);
  param.linearRampToValueAtTime(peak, top);
  param.setTargetAtTime(0, Math.max(top, end), release / 4);
  return Math.max(top, end) + release * 1.75;
}

/** Looping noise. Tail is cross-faded into the head so the loop has no seam. */
export function noiseBuffer(ctx, seconds, color, rnd) {
  const sr = ctx.sampleRate;
  const n = Math.floor(seconds * sr);
  const x = Math.floor(0.25 * sr);
  const raw = new Float32Array(n + x);
  let b = 0, p0 = 0, p1 = 0, p2 = 0;
  for (let i = 0; i < raw.length; i++) {
    const w = rnd() * 2 - 1;
    if (color === 'brown') {
      b = (b + 0.02 * w) / 1.02;
      raw[i] = b * 3.5;
    } else if (color === 'pink') {
      p0 = 0.99765 * p0 + w * 0.099046;
      p1 = 0.963 * p1 + w * 0.2965164;
      p2 = 0.57 * p2 + w * 1.0526913;
      raw[i] = (p0 + p1 + p2 + w * 0.1848) * 0.2;
    } else raw[i] = w;
  }
  const buf = ctx.createBuffer(1, n, sr);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) {
    if (i < x) {
      const k = i / x;
      d[i] = raw[i] * Math.sqrt(k) + raw[n + i] * Math.sqrt(1 - k);
    } else d[i] = raw[i];
  }
  return buf;
}

/**
 * Procedural stereo impulse response: sparse early reflections, then a diffuse
 * tail whose high frequencies die faster than the lows, as in a real hall.
 */
export function impulseResponse(ctx, rnd, { seconds, t60, predelay = 0.01, bloom = 0.02, bright = 0.7, dark = 0.06, early = 8 }) {
  const sr = ctx.sampleRate;
  const n = Math.floor(seconds * sr);
  const pre = Math.floor(predelay * sr);
  const rise = Math.max(1, Math.floor(bloom * sr));
  const fade = Math.floor(0.15 * seconds * sr);
  const buf = ctx.createBuffer(2, n, sr);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    let y = 0, env = 1, a = bright;
    const ke = 10 ** (-3 / (t60 * sr));
    const ka = (dark / bright) ** (1 / n);
    for (let i = pre; i < n; i++) {
      const j = i - pre;
      y += a * (rnd() * 2 - 1 - y);
      // Undo the level lost to the closing low-pass so t60 stays honest.
      d[i] = (y / Math.sqrt(a)) * env * (j < rise ? j / rise : 1) * (i > n - fade ? (n - i) / fade : 1);
      env *= ke;
      a *= ka;
    }
    for (let e = 0; e < early; e++) {
      const at = Math.floor((predelay * 0.4 + rnd() * (0.02 + bloom * 1.5)) * sr);
      if (at < n) d[at] += (rnd() < 0.5 ? -1 : 1) * (0.9 - (e / early) * 0.6);
    }
  }
  return buf;
}

export function tanhCurve(drive, size = 1025) {
  const c = new Float32Array(size);
  const k = Math.tanh(drive);
  for (let i = 0; i < size; i++) c[i] = Math.tanh(((i / (size - 1)) * 2 - 1) * drive) / k;
  return c;
}

/** Linear up to `knee`, then bends smoothly to a hard ceiling. */
export function ceilingCurve(knee = 0.8, ceiling = 0.97, size = 4097) {
  const c = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    const x = (i / (size - 1)) * 2 - 1;
    const m = Math.abs(x);
    const y = m <= knee ? m : knee + (ceiling - knee) * Math.tanh((m - knee) / (ceiling - knee));
    c[i] = Math.sign(x) * y;
  }
  return c;
}

/** Amplitude quantiser: the gritty, low-bit radio sound. */
export function crushCurve(levels = 9, size = 4096) {
  const c = new Float32Array(size);
  for (let i = 0; i < size; i++) c[i] = Math.round(((i / (size - 1)) * 2 - 1) * levels) / levels;
  return c;
}

/** Tiny emitter used for speech events. A throwing listener never breaks audio. */
export function emitter() {
  const map = new Map();
  return {
    on(type, fn) {
      if (typeof fn !== 'function') return () => {};
      if (!map.has(type)) map.set(type, new Set());
      map.get(type).add(fn);
      return () => map.get(type)?.delete(fn);
    },
    emit(type, payload) {
      for (const fn of [...(map.get(type) ?? [])]) {
        try { fn(payload); } catch (err) { console.error('[audio] listener failed', err); }
      }
    },
    clear() { map.clear(); },
  };
}
