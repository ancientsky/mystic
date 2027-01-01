// Looking back at a decision: what the reported figures pointed to on that day, what was reported four weeks later, and how
// the thing the player said mattered most went. Pure. A trend carried forward is not a forecast, and a difference between the
// two figures does not show that the decision caused it; the screen that uses this says so.
import { perDay } from '../cine/days.js';

export const AHEAD = 28;
/** What a player may name as the reason for a decision, and the daily series that shows how it went. */
export const WHYS = Object.freeze({ lives: 'rep', trust: 'tru', economy: 'eco', partners: 'conf' });
const fin = Number.isFinite; const cap = (x) => Math.max(-0.12, Math.min(0.2, x));   // the same limits as the dashed line on the epidemic curve (ui/hud/charts.js)
const mean = (a, from, to) => { let s = 0; let n = 0; for (let i = Math.max(0, from); i <= to && i < a.length; i++) if (fin(a[i])) { s += a[i]; n++; } return n ? s / n : null; };

/** → { expected, actual } reported cases a day, or null when there was no trend to read or the mission ended before. */
export function outlook(hist, day, days) {
  if (!fin(day) || !(day + AHEAD <= days)) return null;
  const a = perDay(hist, hist?.hRep ? 'hRep' : 'rep'); const i = day - (hist?.d?.[0] ?? 0); if (i < 13 || i + AHEAD >= a.length + 3) return null;
  const now = mean(a, i - 6, i); const before = mean(a, i - 13, i - 7); const actual = mean(a, i + AHEAD - 3, i + AHEAD + 3); if (!(now >= 1 && before >= 1) || actual == null) return null;
  return { expected: now * Math.exp(cap(Math.log(now / before) / 7) * AHEAD), actual };
}
/** → { from, to } of the series behind the reason, a week's mean each; null when it cannot be read. */
export function reasonOutcome(hist, day, days, why) {
  const key = Object.hasOwn(WHYS, why ?? '') ? (why === 'lives' && hist?.hRep ? 'hRep' : WHYS[why]) : null; if (!key || !fin(day) || !(day + AHEAD <= days)) return null;
  const a = perDay(hist, key); const i = day - (hist?.d?.[0] ?? 0); const from = mean(a, i - 6, i); const to = mean(a, i + AHEAD - 3, i + AHEAD + 3); return from == null || to == null ? null : { from, to };
}
