// Applies a finished run to the career. Pure: (career, summary, context) → { m, result }.
import { xpForRun, rankOf } from './progression.js';
import { cleanRun, cleanCase, MAX_RUNS, MAX_CASES } from './schema.js';
import { evaluate, succeeded, victory, ACHIEVEMENTS, TIER_XP } from './achievements.js';
import { newlyOpen } from './unlocks.js';
import { isMemeSeed } from './meme.js';
import { challengeFor, dailyDateOf, mergeDaily, oathKept, streaks, isoOf } from './daily.js';

import { scoreAbilities, scoreCase, foldAbilities, packScores, ALPHA_CASE } from './abilities.js';
import { modeOf } from './modes.js';

/** What good play during a run may add, however long the run. */
export const MAX_FIELD_XP = 400;
const bump = (o, k, n = 1) => ({ ...o, [k]: (o[k] ?? 0) + n });
/** Award achievements and their XP; repeats once because XP can itself raise a rank achievement. */
export function award(m, args) {
  const got = []; let xp = 0; let cur = m;
  for (let i = 0; i < 3; i++) { const ids = evaluate({ ...args, m: cur }); if (!ids.length) break; const ach = { ...cur.ach }; let add = 0; for (const id of ids) { ach[id] = args.now ?? 1; add += TIER_XP[ACHIEVEMENTS.find((a) => a.id === id).tier]; got.push(id); } xp += add; cur = { ...cur, ach, xp: cur.xp + add }; }
  return { m: cur, ids: got, xp };
}
/**
 * A mission played in phases (a campaign whose earlier sessions ended with `record: false`) is scored over all of them:
 * `override.phases` = [{ days, ab: { [ability]: 0–100 | null } }]. Each ability becomes the mean over the phases that
 * tested it, weighted by their length; the parts and the loss stay those of the last phase.
 */
function withPhases(scores, phases, days) {
  const list = (Array.isArray(phases) ? phases : []).filter((p) => p && typeof p === 'object' && p.ab && typeof p.ab === 'object').slice(0, 4); if (!list.length) return scores;
  const out = {}; const w0 = Math.max(1, Number(days) || 0);
  for (const [id, x] of Object.entries(scores)) {
    let sum = Number.isFinite(x.score) ? x.score * w0 : 0; let w = Number.isFinite(x.score) ? w0 : 0;
    for (const p of list) { const v = p.ab[id]; if (Number.isFinite(v)) { const pw = Math.max(1, Number(p.days) || 0); sum += Math.min(100, Math.max(0, v)) * pw; w += pw; } }
    out[id] = w ? { ...x, score: Math.round(sum / w), last: x.score } : x;
  }
  return out;
}
/** Days and deaths of a mission over all its phases; those of the run when it had only one. */
export function spanOf(s) {
  const list = (Array.isArray(s.override?.phases) ? s.override.phases : []).filter((p) => p && typeof p === 'object').slice(0, 4); const a = s.override?.model?.abroad?.record; const n = (v) => (Number.isFinite(v) && v > 0 ? v : 0); const k = s.override?.model?.abroad?.weekly ? 7 : 1;   // a weekly scenario counts its steps in weeks
  const days = k * (list.length ? list.reduce((x, p) => x + n(p.days), 0) : n(a?.days)); const dead = list.some((p) => Number.isFinite(p.deaths)) ? list.reduce((x, p) => x + n(p.deaths), 0) : n(a?.deaths);
  return { before: { days, dead }, days: (s.days || 0) + days, dead: (s.deaths?.actual || 0) + dead };
}
export function applyRun(m0, s0, { live = null, now = Date.now(), catalogs, today = isoOf(now), hour = new Date(now).getHours(), memeOn = false, cases = [], bonus = 0, goals = null } = {}) {
  const s = { ...s0, won: succeeded(s0) }; const earned = victory(s0); const span = spanOf(s0);   // the career remembers the ending the player saw
  const c = s.config ?? {}; const iso = catalogs ? dailyDateOf(c, catalogs) : null; const oath = iso ? challengeFor(iso, catalogs).oath : null; const kept = !!oath && !!s.ended && oathKept(oath, s);
  const meme = isMemeSeed(c.seed) && !!memeOn; if (meme) return applyMeme(m0, s, { live, now, iso, today });
  const firstEnding = !Object.hasOwn(m0.endings, s.endingId); const gain = xpForRun(s, { firstEnding, daily: !!iso && !m0.daily[iso], oathKept: kept && !m0.daily[iso]?.oath });
  const abilities = withPhases(scoreAbilities(s, { cases }), s.override?.phases, s.days); const camp = modeOf(s);
  if (bonus > 0) { const b = Math.min(MAX_FIELD_XP, Math.round(bonus)); gain.items.push({ id: 'field', xp: b }); gain.total += b; }
  const before = m0.runs.filter((r) => !r.meme && r.seed === c.seed && r.sc === c.scenarioId && r.diff === c.difficulty); const improvedBy = before.length ? s.score - Math.max(...before.map((r) => r.score)) : 0;
  const run = cleanRun({ t: now, seed: c.seed, sc: c.scenarioId ?? 'unknown', diff: c.difficulty, doc: c.doctrine, mode: c.mode, end: s.endingId, tone: s.tone, won: s.won, grade: s.grade, score: s.score, days: span.days, dead: span.dead, saved: s.livesSaved, det: s.sevenOneSeven?.detectDays ?? null, xp: gain.total, daily: !!iso, camp, ab: packScores(abilities) });
  const T = m0.totals; const det = s.sevenOneSeven?.detectDays;
  let m = { ...m0, xp: m0.xp + gain.total, abil: foldAbilities(m0.abil, abilities), goals: { done: m0.goals.done + (goals?.done ?? 0), variety: m0.goals.variety + (goals?.variety ?? 0) }, runs: [...m0.runs, run].filter(Boolean).slice(-MAX_RUNS), endings: { ...m0.endings, [s.endingId]: { n: (m0.endings[s.endingId]?.n ?? 0) + 1, t: m0.endings[s.endingId]?.t || now } },
    codas: s.coda?.id ? bump(m0.codas, s.coda.id) : m0.codas, wins: earned ? bump(m0.wins, c.scenarioId) : m0.wins, docWins: earned && c.doctrine ? bump(m0.docWins, c.doctrine) : m0.docWins, legendWins: earned && c.difficulty === 'legend' ? bump(m0.legendWins, c.scenarioId) : m0.legendWins,
    medals: (s.medals ?? []).reduce((o, k) => bump(o, k), m0.medals), daily: iso ? mergeDaily(m0.daily, iso, { ...s, oath: kept }) : m0.daily,
    totals: { runs: T.runs + 1, wins: T.wins + (s.won ? 1 : 0), saved: T.saved + Math.max(0, s.livesSaved || 0), deaths: T.deaths + span.dead, days: T.days + span.days, actions: T.actions + (s.stats?.actions || 0), detectSum: T.detectSum + (det ?? 0), detectN: T.detectN + (det == null ? 0 : 1), best: Math.max(T.best, s.score || 0), memeRuns: T.memeRuns ?? 0 } };
  const a = award(m, { s, live, now, ctx: { abilities, abilBefore: m0.abil, improvedBy, hour, friday13: new Date(now).getDay() === 5 && new Date(now).getDate() === 13, streak: streaks(m.daily, today).best } }); m = a.m;
  const items = a.xp ? [...gain.items, { id: 'ach', xp: a.xp }] : gain.items;
  return { m, result: { xp: gain.total + a.xp, items, xpBefore: m0.xp, xpAfter: m.xp, rankBefore: rankOf(m0.xp), rank: rankOf(m.xp), achievements: a.ids, unlocks: newlyOpen(m0, m), daily: iso ? { date: iso, oath, kept } : null, abilities, firstEnding, camp } };
}
/**
 * A meme run is logged and marked, and pays a small flat XP. It counts in `memeRuns`, never in the number of operations, and never touches endings,
 * victories, best score, the run-count medals or the boards; the one exception is a meme daily, which counts for the daily calendar and its streak.
 */
function applyMeme(m0, s, { live, now, iso, today }) {
  const c = s.config ?? {}; const xp = Math.round(Math.min(150, (s.days || 0) * 0.5)) + (iso && !m0.daily[iso] ? 200 : 0);
  const run = cleanRun({ t: now, seed: c.seed, sc: c.scenarioId ?? 'unknown', diff: c.difficulty, doc: c.doctrine, mode: c.mode, end: s.endingId, tone: s.tone, won: s.won, grade: s.grade, score: s.score, days: s.days, dead: s.deaths.actual, saved: s.livesSaved, det: s.sevenOneSeven?.detectDays ?? null, xp, daily: !!iso, meme: 1, camp: modeOf(s) });
  let m = { ...m0, xp: m0.xp + xp, runs: [...m0.runs, run].filter(Boolean).slice(-MAX_RUNS), daily: iso ? mergeDaily(m0.daily, iso, { ...s, oath: false, meme: 1 }) : m0.daily, totals: { ...m0.totals, memeRuns: (m0.totals.memeRuns ?? 0) + 1 } };
  const a = award(m, { s, live, now, ctx: { meme: true, daily: !!iso, streak: streaks(m.daily, today).best } }); m = a.m;
  const items = [{ id: 'meme', xp }, ...(a.xp ? [{ id: 'ach', xp: a.xp }] : [])];
  return { m, result: { xp: xp + a.xp, items, xpBefore: m0.xp, xpAfter: m.xp, rankBefore: rankOf(m0.xp), rank: rankOf(m.xp), achievements: a.ids, unlocks: newlyOpen(m0, m), daily: iso ? { date: iso, oath: null, kept: false } : null, meme: true } };
}
/** A case file finished on its own: a line in the log, the two or three abilities it tests, and XP that rewards new endings over repeats. */
export function applyCase(m0, c, { now = Date.now(), newEnding = false } = {}) {
  const pct = c.maxScore > 0 ? Math.min(1, Math.max(0, c.score / c.maxScore)) : 0; const abilities = scoreCase(c); const plays = m0.cases.filter((x) => x.id === c.caseId).length;
  const items = [{ id: 'case', xp: Math.round((60 + 140 * pct) / (1 + plays)) }]; if (newEnding) items.push({ id: 'ending', xp: 80 }); const total = items.reduce((a, x) => a + x.xp, 0);
  const row = cleanCase({ t: now, id: c.caseId, end: c.endingId ?? '', tone: c.tone, grade: c.grade, pct, secs: c.seconds, xp: total, ab: packScores(abilities) });
  let m = { ...m0, xp: m0.xp + total, cases: [...m0.cases, row].filter(Boolean).slice(-MAX_CASES), abil: foldAbilities(m0.abil, abilities, { alpha: ALPHA_CASE }) };
  const a = award(m, { now, ctx: { abilities, abilBefore: m0.abil, caseRun: { ...c, pct } } }); m = a.m;
  return { m, result: { xp: total + a.xp, items: a.xp ? [...items, { id: 'ach', xp: a.xp }] : items, xpBefore: m0.xp, xpAfter: m.xp, rankBefore: rankOf(m0.xp), rank: rankOf(m.xp), achievements: a.ids, unlocks: newlyOpen(m0, m), daily: null, abilities, firstEnding: newEnding, camp: 'casefile' } };
}
