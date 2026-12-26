// "Every phone in the room at once." An ORIGINAL alert, written not to be mistaken for a real one.
//
// Real public-warning signals (Taiwan PWS and US WEA/EAS: 853 + 960 Hz together; Japan's earthquake chime;
// Korea's and the UK's) are deliberately not reproduced: hearing them has to go on meaning danger, and
// broadcasting them without cause is an offence in several countries. Do not "correct" this towards the real thing.
// Ours: one tone at a time, falling a tritone, short-short-long, chopped like a cheap buzzer.

import { ceilingCurve, clamp, makeRng } from './util.js';

export const CBS = { hi: 554.37, lo: 392, max: 2.5, late: 4, fade: 0.035, firstAfter: 60, every: 90, maxPhones: 24, spread: 0.12 };
/** Hard limit applied to the summed handsets, before the effect's own level. */
export const CBS_CEILING = 0.7;
const MOTIF = [[0, 0.17, 'hi'], [0.27, 0.17, 'hi'], [0.54, 0.56, 'lo']]; // start, length, pitch
const BODY = 1.1;

/** Pure: what each handset does and when. Times in seconds from the start. */
export function cbsPlan({ phones = 14, straggler = false, calm = false, limit = CBS.maxPhones, rnd = makeRng(1) } = {}) {
  const n = Math.round(clamp(Number.isFinite(phones) ? phones : 14, 1, Math.min(limit, CBS.maxPhones)));
  const tones = [];
  const buzzes = [];
  const handset = (at, i, g) => {
    const pan = n === 1 ? 0 : clamp((i / (n - 1)) * 1.8 - 0.9 + (rnd() - 0.5) * 0.2, -1, 1);
    const tune = 2 ** (((rnd() - 0.5) * 44) / 1200); // ±22 cents: no two handsets agree
    if (!calm) for (const [t, d, p] of MOTIF) tones.push({ at: at + t, d, f: CBS[p] * tune, pan, g });
    return pan;
  };
  for (let i = 0; i < n; i++) {
    const at = i ? rnd() * CBS.spread : 0;
    const pan = handset(at, i, 1 / Math.sqrt(n));
    if (i < 4) for (const [t, d] of MOTIF) buzzes.push({ at: at + t, d, pan, f: 148 + rnd() * 26, g: 0.5 / Math.sqrt(Math.min(4, n)) });
  }
  if (straggler) { // long enough for everyone to have put theirs away
    const at = CBS.late;
    const pan = handset(at, n - 1, 0.45);
    for (const [t, d] of MOTIF) buzzes.push({ at: at + t, d: Math.min(d, 0.5), pan, f: 151, g: 0.3 });
  }
  const end = Math.max(...[...tones, ...buzzes].map((e) => e.at + e.d));
  return { phones: n, tones, buzzes, duration: end };
}

/** Never in the first minute after loading, never twice within ninety seconds. now() in seconds. */
export function createCbsGuard(now) {
  const loaded = now();
  let last = -Infinity;
  return {
    ready: () => now() - loaded >= CBS.firstAfter && now() - last >= CBS.every,
    mark() { last = now(); },
  };
}

/** Recipe body: one oscillator and one gain per handset event, all through a small loudspeaker and a limiter. */
export function playCbs(k, opts) {
  const { v, t0, dest, noise } = k;
  const plan = cbsPlan({ ...opts, rnd: k.rnd });
  const cap = v.shaper(ceilingCurve(CBS_CEILING * 0.6, CBS_CEILING));
  cap.connect(dest);
  const hp = v.filter('highpass', 300);
  const lp = v.filter('lowpass', 3600);
  hp.connect(lp); lp.connect(cap);
  const part = (e, type, rate, depth, peak, out) => {
    const t = t0 + e.at;
    const end = t + e.d;
    const env = v.gain(0);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(peak * e.g, t + CBS.fade);
    env.gain.setValueAtTime(peak * e.g, end - 0.03);
    env.gain.linearRampToValueAtTime(0, end);
    const chop = v.gain(1 - depth); // the rattle: amplitude shaken by a slow oscillator
    const lfo = v.osc('triangle', rate);
    const amount = v.gain(depth);
    lfo.connect(amount); amount.connect(chop.gain);
    const osc = v.osc(type, e.f);
    const pan = v.pan(e.pan);
    osc.connect(chop); chop.connect(env); env.connect(pan); pan.connect(out);
    v.play(osc, t, end + 0.005); v.play(lfo, t, end + 0.005);
  };
  for (const e of plan.tones) part(e, 'square', 27, 0.4, 0.34, hp);
  for (const e of plan.buzzes) {
    part(e, 'triangle', 31, 0.5, 0.8, cap);
    noise({ at: e.at, f: 620, q: 1.6, a: CBS.fade, hold: Math.max(0.02, e.d - 0.09), d: 0.04, g: e.g * 0.35, pan: e.pan, out: cap });
  }
  return plan;
}
