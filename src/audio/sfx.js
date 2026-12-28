// Effect playback: levels, sends, rate limits and ducking around the recipes.

import { FOLEY, FOLEY_META } from './sfx-foley.js';
import { CRUSH, UI, UI_META } from './sfx-ui.js';
import { RAW } from './sfx-levels.js';
import { createKit } from './synth.js';
import { clamp, db, soon } from './util.js';

export const RECIPES = { ...UI, ...FOLEY };
const META = { ...UI_META, ...FOLEY_META };
/** Too much for calm mode: replaced by something gentler, or by nothing. */
const CALM = { 'alert.critical': 'alert.minor', 'alert.major': 'alert.minor', pheic: 'decision.open', braam: 'sub.drop', impact: 'arrive', riser: null, variant: 'alert.minor', heartbeat: null, geiger: null, 'notify.swarm': 'notify', 'monitor.flat': null, thunder: null, 'siren.distant': null };
export const SFX_NAMES = Object.keys(RECIPES);

export function createSfx(ctx, mixer, pool, noise, rnd, { bank, harmony, light = false } = {}) {
  const last = new Map();
  const tools = { bank, harmony };
  let calm = false;
  let line = null; // the open channel's background noise

  return {
    trigger(name, { pan = 0, gain = 1, pitch = 1, raw = false, duck, phones, straggler, vibrateOnly } = {}) {
      if (!Object.hasOwn(RECIPES, name)) return false;
      if (calm && Object.hasOwn(CALM, name)) { name = CALM[name]; if (!name) return false; }
      const m = META[name];
      const now = ctx.currentTime;
      if (now - (last.get(name) ?? -Infinity) < m.min) return false;
      last.set(name, now);
      const level = clamp(Number.isFinite(gain) ? gain : 1, 0, 2) * (raw ? 1 : db(rnd.range(-1.2, 0) + m.peak - (RAW[name] ?? 0)));
      const tune = (Number.isFinite(pitch) ? clamp(pitch, 0.25, 4) : 1) * (raw ? 1 : rnd.range(0.99, 1.01));
      const v = pool.voice(mixer.inputs.sfx);
      const p = v.pan(clamp(Number.isFinite(pan) ? pan : 0, -1, 1));
      const g = v.gain(level);
      g.connect(p);
      p.connect(v.out);
      if (!raw) for (const send of ['room', 'plate']) {
        if (!m[send]) continue;
        const s = v.gain(m[send]);
        p.connect(s);
        s.connect(mixer.inputs[send]);
      }
      const frozen = light ? bank?.get(`baked.${name}`) : null;
      if (frozen) {
        const src = v.buffer(frozen.buffer, { rate: tune });
        src.connect(g);
        const t = soon(ctx);
        v.play(src, t, t + frozen.buffer.duration / tune);
      } else RECIPES[name](createKit(v, noise, rnd, soon(ctx), g, tune, tools), { phones, straggler: !!straggler, calm: calm || !!vibrateOnly, limit: light ? 5 : 24 });
      if (!v.pending) v.free(); // its samples had not arrived yet
      const dip = duck ?? m.duck;
      if (dip && gain > 0.3) mixer.duckForHit(...dip);
      return true;
    },
    setCalm(v) { calm = v; },
    /** The sound of the channel a voice arrives through. The voice itself cannot be routed here. */
    channel(kind, on) {
      if (line) { line.release(soon(ctx), 0.04); line = null; }
      if (on && (kind === 'radio' || kind === 'phone')) {
        line = pool.voice(mixer.inputs.voice);
        createKit(line, noise, rnd, soon(ctx, 0.09), line.out).noise(kind === 'radio'
          ? { f: 1700, q: 0.9, a: 0.05, hold: 90, d: 0.1, g: 0.022, lp: 3300 }
          : { f: 900, q: 0.5, a: 0.2, hold: 90, d: 0.1, g: 0.014, lp: 3000, color: 'pink' });
      }
      const v = pool.voice(mixer.inputs.voice);
      const k = createKit(v, noise, rnd, soon(ctx), v.out, 1, tools);
      if (kind === 'radio') {
        if (on) k.radio({ d: 0.14, g: 0.2, talk: false, crush: CRUSH });
        else {
          k.noise({ f: 1900, q: 1.5, a: 0.002, hold: 0.06, d: 0.09, g: 0.14, curve: CRUSH });
          k.tone({ at: 0.03, f: 1250, d: 0.07, g: 0.05 }); // roger tone
        }
      } else if (kind === 'phone') {
        k.noise({ f: 1300, q: 0.9, d: 0.03, g: 0.22, a: 0.001 });
        k.noise({ at: 0.09, f: 2200, q: 1.2, d: 0.02, g: 0.12, a: 0.001 });
      } else if (kind === 'pa' && on) {
        [[79, 0], [76, 0.32], [72, 0.64]].forEach(([m, at]) => k.smp('chime', m, { at, d: 1.4, g: 0.16 }));
        k.noise({ at: 1.05, f: 900, q: 0.8, d: 0.03, g: 0.05, a: 0.002 });
      }
      if (!v.pending) v.free();
    },
  };
}
