// Musical time for the edit: tempo helpers for writing scenes in bars, and a clock that knows when the score turns a bar.

/** Beats per bar and nominal tempo of each theme (docs/AUDIO_API.md). */
const METER = { main: [4, 66], responders: [4, 74], outbreak: [5, 92], loss: [4, 50], investigator: [3, 88], taiwan: [4, 60], unknown: [4, 56], phantom: [4, 96] };
/** Seconds taken by `n` bars of a theme: shot lengths are written with this. */
export const bars = (theme, n = 1) => { const [beats, bpm] = METER[theme] ?? METER.main; return (n * beats * 60) / bpm; };

/**
 * createBarClock(stats, now) → { follow(), onBar() }. `stats` is audio._debug.stats: { mood, theme, bar, bpm, resting, horizon }.
 * follow() is called every frame. onBar() is polled while a cut is due: true as soon as a bar or, in slow music, a half
 * bar begins, and at once when nothing is playing. The score is written ahead by `horizon`, so bars are heard that much later.
 */
export function createBarClock(stats, now = () => performance.now() / 1000) {
  let bar = 0; let at = null; let asked = null; let last = -9; let playing = false; let step = 2;
  function follow() {
    let s; try { s = stats(); } catch { s = null; }
    playing = !!s && !!s.mood && s.mood !== 'none' && !s.resting && s.bar > 0 && s.bpm > 0 && s.state !== 'locked';
    if (!playing) { bar = 0; at = null; return; }
    const beats = METER[s.theme]?.[0] ?? 4; const len = (beats * 60) / s.bpm; step = len > 3 && beats === 4 ? len / 2 : len;
    if (s.bar !== bar) { if (bar) at = now() + Math.min(0.6, s.horizon || 0); bar = s.bar; }
  }
  return {
    follow,
    onBar() {
      follow(); if (!playing) return true;
      const n = now(); if (n - last > 0.5) asked = null; last = n; // a new cut is being asked about
      if (at == null) { asked = null; return false; }
      const tick = Math.floor((n - at) / step + 1e-6); if (asked == null) { asked = tick; return false; }
      return tick !== asked;
    },
  };
}
