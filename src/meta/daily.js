// Daily challenge: everyone gets the same operation on the same UTC date. Pure except for the profile passed in.
import { dailyChallenge } from '../ui/screens/newgame.js';
import { closesBorders } from '../sim/util.js';

export const OATHS = ['no_border', 'trust', 'economy', 'open', 'beds', 'equity', 'gentle', 'early', 'thrift', 'tidy'];
/** Two words that make up the day's operation name, e.g. "Damp Umbrella". Indices into meta.code.a* / meta.code.b*. */
export const CODE_WORDS = 20;
export const codeFor = (iso) => ({ a: 1 + (hash(`code-a:${iso}`) % CODE_WORDS), b: 1 + (hash(`code-b:${iso}`) % CODE_WORDS) });
const DAY = 86400000;
export const isoOf = (d = new Date()) => new Date(d).toISOString().slice(0, 10);
const asDate = (iso) => new Date(`${iso}T12:00:00Z`);
const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };

/** → { day, seed, scenarioId, difficulty, oath } (same formula as the New Operation screen). */
export function challengeFor(iso, catalogs) { return { ...dailyChallenge(catalogs, asDate(iso)), oath: OATHS[hash(`oath:${iso}`) % OATHS.length], code: codeFor(iso) }; }
/** Which date's challenge does this config belong to? null when it is not a daily run. */
export function dailyDateOf(config, catalogs) {
  const m = /^DAILY-(\d{4})(\d{2})(\d{2})$/.exec(config?.seed ?? ''); if (!m) return null; const iso = `${m[1]}-${m[2]}-${m[3]}`;
  if (Number.isNaN(asDate(iso).getTime())) return null; const c = challengeFor(iso, catalogs); return c.scenarioId === config.scenarioId && c.difficulty === config.difficulty ? iso : null;
}
/** The counter covers the whole mission; the timeline answers for saves made before there was one. */
export const bordersUsed = (s) => s.stats?.borders > 0 || (s.timeline ?? []).some((x) => x.kind === 'action' && closesBorders(x));
export function oathKept(id, s) {
  const st = s.stats ?? {}; const m = s.meters ?? {};
  switch (id) {
    case 'no_border': return !bordersUsed(s); case 'trust': return m.trust >= 0.55; case 'economy': return st.minEcon >= 0.95; case 'open': return !!s.flags?.openData;
    case 'beds': return (st.peakOverload ?? 0) <= 5; case 'gentle': return st.coercion === 0; case 'early': return s.sevenOneSeven?.detectDays <= 7 && s.sevenOneSeven.detectDays != null; case 'thrift': return st.spent <= 1000; case 'tidy': return st.objectivesDone >= 3 && st.objectivesFailed === 0;
    case 'equity': return st.coverageLowIncome >= 0.8 * (st.coverageHighIncome ?? 0); default: return false;
  }
}
/** Consecutive days ending today or yesterday, and the longest run ever. `days` = object keyed by ISO date. */
export function streaks(days, today = isoOf()) {
  const has = (iso) => Object.hasOwn(days, iso); const prev = (iso) => isoOf(asDate(iso).getTime() - DAY); let now = 0; let d = has(today) ? today : prev(today); while (has(d)) { now++; d = prev(d); }
  let best = 0; for (const iso of Object.keys(days)) { if (has(isoOf(asDate(iso).getTime() + DAY))) continue; let n = 0; let c = iso; while (has(c)) { n++; c = prev(c); } best = Math.max(best, n); }
  return { now, best };
}
/** Keep the best result per date, with the mode it was played in; count attempts. */
export function mergeDaily(days, iso, r) {
  const old = days[iso]; const better = !old || r.score > old.score; const base = better ? { score: r.score, grade: r.grade, end: r.endingId ?? r.end, ...(r.meme ? { meme: 1 } : {}) } : { score: old.score, grade: old.grade, end: old.end, ...(old.meme ? { meme: 1 } : {}) };
  return { ...days, [iso]: { ...base, oath: old?.oath || r.oath ? 1 : 0, n: (old?.n ?? 0) + 1 } };
}
