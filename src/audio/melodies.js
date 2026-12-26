// Small tunes on one voice, usually heard from the far end of the street.
// Notes: [midi or null for a rest, beats].

import { ceilingCurve, clamp, mtof, soon } from './util.js';

const N = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
const line = (s) => s.split(/\s+/).map((x) => {
  const [p, beats] = x.split(':');
  const m = /^([A-G]#?)(\d)$/.exec(p);
  return [m ? N[m[1]] + 12 * (Number(m[2]) + 1) : null, Number(beats ?? 0.25)];
});

/** Public-domain melodies. */
export const MELODIES = {
  // Beethoven, WoO 59 (c. 1810), first eight bars, upper line. Checked against the Mutopia edition (CC0).
  furElise: { tempo: 72, notes: line('E5 D#5 E5 D#5 E5 B4 D5 C5 A4:.5 r C4 E4 A4 B4:.5 r E4 G#4 B4 C5:.5 r E4 E5 D#5 E5 D#5 E5 B4 D5 C5 A4:.5 r C4 E4 A4 B4:.5 r E4 C5 B4 A4:1') },
  // Badarzewska, "A Maiden's Prayer" (1856): theme, bars 5-8, upper line, flats written as sharps. Read by eye from a
  // scan of the first edition (docs/FACTCHECK_ABROAD.md); the octave of the arpeggio in the third bar is a best guess.
  maidensPrayer: { tempo: 72, notes: line(
    'r:.333 A#4:.333 D#5:.333 G5:.333 A#5:.333 D#6:.333 G6:1.5 F6:.5 F6:.75 D#6:.25 D#6:.333 D6:.333 C6:.333 C6:1 r:1 '
    + 'r:.333 D4:.333 F4:.333 A#4:.333 D5:.333 F5:.333 D6:1.5 C6:.5 C6:.75 A#5:.25 A#5:.333 G#5:.333 G5:.333 G5:1') },
};
export const MELODY_VOICES = ['musicbox', 'chime'];
const MAX_NOTES = 64;
const MAX_SECONDS = 30;
/** Loudest one note may be, before volumes. */
export const MELODY_PEAK = 0.16;

/** Pure: absolute times for a line. Unplayable entries become rests; the line is cut at 64 notes or 30 s. */
export function melodySchedule(notes, tempo = 90) {
  const beat = 60 / clamp(Number.isFinite(tempo) ? tempo : 90, 30, 240);
  const out = [];
  let t = 0;
  for (const n of (Array.isArray(notes) ? notes : []).slice(0, MAX_NOTES)) {
    if (!Array.isArray(n) || !Number.isFinite(n[1])) continue;
    const d = clamp(n[1], 0.05, 16) * beat;
    if (t + d > MAX_SECONDS) break;
    if (Number.isFinite(n[0]) && n[0] >= 36 && n[0] <= 108) out.push({ at: t, d, m: n[0] });
    t += d;
  }
  return { events: out, seconds: t };
}

/** distance 0 = in the room, 1 = streets away: quieter, duller, more echo. */
export function melodyTone(distance = 0.7, gain = 1) {
  const x = clamp(Number.isFinite(distance) ? distance : 0.7);
  return { level: MELODY_PEAK * clamp(Number.isFinite(gain) ? gain : 1) * (1 - 0.75 * x), cutoff: 7000 * (0.11 ** x), wet: 0.2 + 0.8 * x };
}

export function createMelodyPlayer(ctx, mixer, pool, { light = false } = {}) {
  let live = null;
  return {
    /** Returns its length in seconds, or 0 if nothing was started. */
    play(notes, { voice = 'musicbox', tempo, gain, distance } = {}) {
      if (live && !live.freed && live.end > ctx.currentTime) return 0;
      const known = typeof notes === 'string' && Object.hasOwn(MELODIES, notes) ? MELODIES[notes] : null;
      const { events, seconds } = melodySchedule(known?.notes ?? notes, tempo ?? known?.tempo);
      if (!events.length) return 0;
      const { level, cutoff, wet } = melodyTone(distance, gain);
      const v = (live = pool.voice(mixer.inputs.ambience));
      const t0 = soon(ctx, 0.04);
      const far = v.filter('lowpass', cutoff, 0.5);
      const thin = v.filter('highpass', 280, 0.5); // a horn loudspeaker has no bass
      const cap = v.shaper(ceilingCurve(0.6, 1));
      const pass = v.gain(0);
      const pan = v.pan(-0.4);
      const send = v.gain(wet);
      far.connect(thin); thin.connect(cap); cap.connect(pass); pass.connect(pan); pan.connect(v.out);
      pan.connect(send); send.connect(mixer.inputs.ambroom);
      // It comes nearer and goes away again.
      pass.gain.setValueAtTime(level * 0.35, t0);
      pass.gain.linearRampToValueAtTime(level, t0 + seconds * 0.5);
      pass.gain.linearRampToValueAtTime(level * 0.3, t0 + seconds + 1.2);
      if (pan.pan) { pan.pan.setValueAtTime(-0.4, t0); pan.pan.linearRampToValueAtTime(0.4, t0 + seconds); }
      const partials = voice === 'chime' ? [['triangle', 1, 0.6, 1], ['sine', 3, 0.12, 0.6]] : [['sine', 1, 0.62, 1], ['sine', 4.07, 0.16, 0.28]];
      if (light) partials.pop(); // streets away, nobody hears the second one
      for (const e of events) {
        const ring = voice === 'chime' ? Math.min(1.1, e.d + 0.25) : 1.3;
        for (const [type, ratio, amp, life] of partials) {
          const o = v.osc(type, mtof(e.m) * ratio);
          const g = v.gain(0);
          const t = t0 + e.at;
          g.gain.setValueAtTime(0, t);
          g.gain.linearRampToValueAtTime(amp, t + 0.006);
          g.gain.exponentialRampToValueAtTime(amp * 0.001, t + ring * life);
          g.gain.linearRampToValueAtTime(0, t + ring * life + 0.01);
          o.connect(g); g.connect(far);
          v.play(o, t, t + ring * life + 0.02);
        }
      }
      return seconds;
    },
    stop() { live?.release(soon(ctx), 0.25); live = null; },
  };
}
