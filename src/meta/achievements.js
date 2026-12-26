// Achievements: pure predicates over ({ s: Summary, m: career after this run, live: per-run tracker, ctx }).
import { bordersUsed } from './daily.js';
import { rankOf } from './progression.js';
import { levelOf } from './abilities.js';

const scores = (ctx) => Object.values(ctx?.abilities ?? {}).map((x) => x.score).filter(Number.isFinite);
export const modesPlayed = (m) => [...new Set([...m.runs.filter((r) => !r.meme).map((r) => r.camp || 'global'), ...(m.cases?.length ? ['casefile'] : [])])];
/** How far it got on the player's own map. In a national campaign `maxAffected` is the rest of the world, so the size of the home epidemic speaks instead. */
const reach = (s) => { const n = s.national; if (!n) return s.stats.maxAffected ?? 0; const c = n.reportedCases ?? 0; return n.countiesAffected ?? (c >= 200 ? 10 : c >= 20 ? 2 : 0); };
/** How a run is judged: the tone of the ending the player saw (a campaign's own ending replaces the engine's). */
export const isGrimEnd = (s) => ['grim', 'catastrophic'].includes(s?.override?.tone ?? s?.tone);
/** Did the mission succeed? Never when its ending mourns, whatever the engine made of the epidemic. */
export const succeeded = (s) => !!s?.won && !isGrimEnd(s);
/** The grade from which a success counts as a victory for medals. */
export const VICTORY_GRADES = 'SABC';
/** A victory in the sense of every "…and win" medal: a success with at least a C. */
export const victory = (s) => succeeded(s) && typeof s.grade === 'string' && s.grade.length === 1 && VICTORY_GRADES.includes(s.grade);
const win = victory; const count = (o) => Object.keys(o).length; const contained = (s) => win(s) && s.outcome === 'contained';
const catastrophic = (s) => (s?.override?.tone ?? s?.tone) === 'catastrophic'; const saves = (n) => ({ s }) => s.livesSaved >= n && !catastrophic(s);
const top = (s) => 'AS'.includes(s.grade) && !isGrimEnd(s); const hard = (s) => ['commander', 'legend'].includes(s.config?.difficulty); const beat = (id) => ({ s }) => win(s) && s.config?.scenarioId === id;
const novel = (s) => ['sarsx', 'fluh5', 'diseasex'].includes(s.config?.scenarioId); const saw = (id) => ({ s }) => s.endingId === id;
export const GLOBAL_ENDINGS = ['forgotten', 'eradicated', 'hard_won', 'pyrrhic', 'coexistence', 'vaccine_apartheid', 'iron_fist', 'fractured', 'vindicated', 'dismissed', 'treadmill', 'stalemate', 'economic_ruin', 'system_collapse', 'catastrophe'];
const seenGlobal = (m) => GLOBAL_ENDINGS.filter((id) => m.endings[id]).length;

/** [id, tier 1–3, icon, test, { secret }] in display order. */
const LIST = [
  ['first_watch', 1, 'check', ({ m }) => m.totals.runs >= 1], ['contained', 1, 'shield', ({ s }) => contained(s)],
  ['before1000', 2, 'target', ({ s }) => contained(s) && s.infections.actual < 1000], ['before100', 3, 'target', ({ s }) => contained(s) && s.infections.reported <= 100 && s.infections.reported > 0], ['one_country', 2, 'flag', ({ s }) => contained(s) && s.stats.countriesAffectedTrue === 1],
  ['no_borders', 2, 'globe', ({ s }) => win(s) && reach(s) > 1 && !bordersUsed(s)], ['light', 2, 'heart', ({ s }) => win(s) && s.stats.coercion === 0 && reach(s) > 1],
  ['detect7', 2, 'radar', ({ s }) => !!s.sevenOneSeven?.met?.detect], ['perfect717', 3, 'award', ({ s }) => { const x = s.sevenOneSeven?.met; return !!(x?.detect && x.notify && x.respond); }], ['fast_id', 1, 'microscope', ({ live }) => live?.identifiedDay != null && live.identifiedDay <= 21],
  ['early_pheic', 2, 'warning', ({ s }) => !s.national && s.stats.pheicDay != null && s.stats.pheicDay <= 14], ['no_pheic', 1, 'mute', ({ s }) => contained(s) && s.stats.pheicDay == null && !s.national && s.stats.maxAffected > 1],
  ['no_overload', 2, 'hospital', ({ s }) => win(s) && !s.national && s.stats.peakOverload === 0 && reach(s) >= 10], ['comeback', 3, 'refresh', ({ s }) => win(s) && !s.national && s.stats.peakOverload >= 10],
  ['variants4', 2, 'virus', ({ s }) => win(s) && s.stats.variants >= 4], ['long_haul', 2, 'calendar', ({ s }) => s.days >= 900], ['clear5', 2, 'check', ({ live }) => (live?.cleared ?? 0) >= 5],
  ['vax300', 2, 'syringe', ({ s }) => novel(s) && s.stats.vaxDay != null && s.stats.vaxDay > 0 && s.stats.vaxDay < 300], ['no_vax', 3, 'shield', ({ s }) => win(s) && novel(s) && s.stats.vaxDay == null], ['trials', 1, 'microscope', ({ s }) => win(s) && s.stats.trialsFailed >= 5],
  ['equity', 2, 'handshake', ({ s }) => s.stats.vaccineCoverage >= 0.3 && s.stats.coverageLowIncome >= s.stats.coverageHighIncome * 0.995], ['truth', 2, 'eye', ({ s }) => s.infections.actual >= 1000 && s.infections.reported / s.infections.actual >= 0.5],
  ['trust80', 2, 'heart', ({ s }) => !isGrimEnd(s) && s.meters.trust >= 0.75], ['economy', 2, 'chart', ({ s }) => win(s) && s.stats.minEcon >= 0.98 && reach(s) >= 5], ['frugal', 2, 'coins', ({ s }) => win(s) && s.stats.spent < 600], ['boots', 1, 'users', ({ s }) => s.stats.deployments >= 40], ['no_teams', 3, 'mic', ({ s }) => win(s) && s.stats.deployments === 0],
  ['objectives', 2, 'target', ({ s }) => !isGrimEnd(s) && s.stats.objectivesDone >= 8 && s.stats.objectivesFailed === 0], ['medals6', 3, 'award', ({ s }) => !isGrimEnd(s) && (s.medals?.length ?? 0) >= 6],
  ['save_10k', 1, 'users', saves(1e4)], ['save_1m', 2, 'users', saves(1e6)], ['save_10m', 3, 'users', saves(1e7)], ['save_100m', 3, 'globe', saves(1e8)], ['career_100m', 3, 'award', ({ m }) => m.totals.saved >= 1e8],
  ['grade_a', 1, 'star', ({ s }) => top(s)], ['grade_s', 3, 'star', ({ s }) => top(s) && s.grade === 'S'], ['grade_a_cmd', 2, 'star', ({ s }) => top(s) && hard(s)], ['win_commander', 2, 'flag', ({ s }) => win(s) && hard(s)], ['win_legend', 3, 'flag', ({ s }) => win(s) && s.config?.difficulty === 'legend'], ['legend3', 3, 'award', ({ m }) => count(m.legendWins) >= 3],
  ['win_ebola', 1, 'virus', beat('ebola')], ['win_measles', 1, 'virus', beat('measles')], ['win_x', 3, 'virus', beat('diseasex')], ['scen3', 1, 'folder', ({ m }) => count(m.wins) >= 3], ['scen6', 2, 'folder', ({ m }) => count(m.wins) >= 6], ['scen12', 3, 'folder', ({ m }) => count(m.wins) >= 12], ['doctrines', 2, 'home', ({ m }) => count(m.docWins) >= 5],
  ['end5', 1, 'film', ({ m }) => seenGlobal(m) >= 5], ['end10', 2, 'film', ({ m }) => seenGlobal(m) >= 10], ['end_all', 3, 'film', ({ m }) => seenGlobal(m) >= GLOBAL_ENDINGS.length], ['coda', 1, 'book', ({ m }) => count(m.codas) >= 1],
  ['end_forgotten', 3, 'clock', saw('forgotten'), { secret: true }], ['end_vindicated', 2, 'handshake', saw('vindicated'), { secret: true }], ['end_iron', 2, 'lock', saw('iron_fist'), { secret: true }], ['end_treadmill', 2, 'refresh', saw('treadmill'), { secret: true }], ['end_catastrophe', 1, 'warning', saw('catastrophe'), { secret: true }],
  ['fired100', 1, 'close', ({ s }) => s.trigger === 'mandate' && s.days < 100, { secret: true }], ['worse', 1, 'warning', ({ s }) => s.livesSaved < -100, { secret: true }], ['million_lost', 1, 'users', ({ s }) => s.deaths.actual >= 1e6, { secret: true }],
  ['runs10', 1, 'calendar', ({ m }) => m.totals.runs >= 10], ['runs25', 2, 'calendar', ({ m }) => m.totals.runs >= 25], ['runs50', 3, 'calendar', ({ m }) => m.totals.runs >= 50], ['days5000', 2, 'calendar', ({ m }) => m.totals.days >= 5000], ['better', 1, 'refresh', ({ ctx }) => ctx?.improvedBy >= 10],
  ['daily1', 1, 'calendar', ({ m }) => count(m.daily) >= 1], ['daily7', 2, 'calendar', ({ ctx }) => (ctx?.streak ?? 0) >= 7], ['daily30', 3, 'calendar', ({ m }) => count(m.daily) >= 30], ['oath', 1, 'handshake', ({ m }) => Object.values(m.daily).some((d) => d.oath)],
  ['night', 1, 'clock', ({ ctx }) => ctx?.hour >= 2 && ctx.hour < 4, { secret: true }], ['credits', 1, 'film', ({ ctx }) => !!ctx?.creditsSeen, { secret: true }],
  // the office, in all its glory
  ['forms50', 1, 'check', ({ s }) => (s.stats.actions ?? 0) + (s.stats.decisions ?? 0) >= 50], ['call300', 2, 'users', ({ s }) => !s.national && s.stats.maxAffected >= 150], ['zero_pc', 2, 'scales', ({ live }) => live?.pc != null && Math.round(live.pc) === 0],
  ['podium', 1, 'mic', ({ s }) => s.stats.briefings >= 30], ['deskless', 1, 'folder', ({ live, s }) => live?.unreadMax >= 99 && s.days >= 60], ['rerun5', 1, 'refresh', ({ m }) => { const c = {}; return m.runs.some((r) => !r.meme && (c[r.seed] = (c[r.seed] ?? 0) + 1) >= 5); }],
  ['stare', 1, 'globe', ({ ctx }) => !!ctx?.stared, { secret: true }], ['coffee', 1, 'clock', ({ ctx }) => !!ctx?.tutorialDone, { secret: true }], ['forms500', 2, 'check', ({ s }) => s.stats.actions >= 300, { secret: true }], ['score42', 2, 'target', ({ s }) => Math.round(s.score) === 42, { secret: true }],
  ['lunch', 1, 'clock', ({ ctx }) => ctx?.hour === 12, { secret: true }], ['friday13', 1, 'calendar', ({ ctx }) => !!ctx?.friday13, { secret: true }], ['crt', 1, 'film', ({ ctx }) => !!ctx?.crt, { secret: true }], ['wordmark', 1, 'info', ({ ctx }) => !!ctx?.wordmark, { secret: true }],
  // abilities, case files and variety
  ['abil85', 2, 'chart', ({ ctx }) => scores(ctx).some((x) => x >= 85)], ['round', 3, 'globe', ({ ctx }) => { const a = scores(ctx); return a.length >= 7 && Math.min(...a) >= 55; }], ['improve', 1, 'arrowUp', ({ ctx }) => Object.entries(ctx?.abilities ?? {}).some(([id, x]) => ctx.abilBefore?.[id]?.n >= 2 && x.score != null && x.score >= ctx.abilBefore[id].a + 15)], ['level7', 3, 'award', ({ m }) => Object.values(m.abil ?? {}).some((x) => levelOf(x.a, x.n) >= 7)],
  ['case1', 1, 'search', ({ m }) => m.cases?.length >= 1], ['case_s', 2, 'search', ({ ctx }) => ctx?.caseRun?.grade === 'S'], ['case10', 2, 'folder', ({ m }) => new Set(m.cases?.map((x) => x.id)).size >= 10], ['case25', 3, 'folder', ({ m }) => new Set(m.cases?.map((x) => x.id)).size >= 25],
  ['goals10', 1, 'target', ({ m }) => m.goals?.done >= 10], ['goals100', 2, 'target', ({ m }) => m.goals?.done >= 100], ['desks8', 1, 'layers', ({ live }) => count(live?.panels ?? {}) >= 8], ['modes4', 2, 'home', ({ m }) => modesPlayed(m).length >= 4],
  // meme mode: earned there and nowhere else
  ['meme_first', 1, 'star', ({ s, ctx }) => !!ctx?.meme && s.days > 0, { meme: true }], ['meme_win', 2, 'star', ({ s, ctx }) => !!ctx?.meme && win(s), { meme: true }], ['meme_5', 2, 'refresh', ({ m }) => m.runs.filter((r) => r.meme).length >= 5, { meme: true }], ['meme_daily', 2, 'calendar', ({ ctx }) => !!ctx?.meme && !!ctx.daily, { meme: true }], ['meme_card', 1, 'download', ({ ctx }) => !!ctx?.memeCard, { meme: true }],
  ['rank5', 1, 'award', ({ m }) => rankOf(m.xp) >= 5], ['rank10', 2, 'award', ({ m }) => rankOf(m.xp) >= 10], ['rank14', 3, 'award', ({ m }) => rankOf(m.xp) >= 14],
];
export const ACHIEVEMENTS = LIST.map(([id, tier, icon, test, o]) => ({ id, tier, icon, test, secret: !!o?.secret, meme: !!o?.meme }));
export const TIER_XP = [0, 50, 120, 250];
/** Ids newly earned. A predicate that throws (missing field in a foreign campaign's Summary) simply does not fire. */
export function evaluate({ s = null, m, live = null, ctx = {} }) {
  const out = [];
  // A meme run can only earn meme medals.
  for (const a of ACHIEVEMENTS) { if (m.ach[a.id] || (ctx.meme && !a.meme)) continue; let ok = false; try { ok = !!a.test({ s: s ?? NONE, m, live, ctx }); } catch { ok = false; } if (ok) out.push(a.id); }
  return out;
}
/** Stand-in while no run has just ended: every numeric comparison with undefined is false. */
const NONE = Object.freeze({ won: false, stats: {}, meters: {}, infections: {}, deaths: {}, config: {}, grade: '-', medals: [] });

// ---- cabinet: categories, progress and near misses ---------------------------------------------------------------------
const CATS = {
  contain: 'contained before1000 before100 one_country no_borders light comeback variants4 long_haul clear5 win_commander win_legend legend3 no_teams', speed: 'detect7 perfect717 fast_id early_pheic no_pheic vax300 no_vax trials',
  people: 'no_overload equity truth trust80 save_10k save_1m save_10m save_100m career_100m million_lost worse', skill: 'grade_a grade_s grade_a_cmd objectives medals6 economy frugal boots abil85 round improve level7 better goals10 goals100',
  world: 'win_ebola win_measles win_x scen3 scen6 scen12 doctrines modes4 end5 end10 end_all coda end_forgotten end_vindicated end_iron end_treadmill end_catastrophe fired100', cases: 'case1 case_s case10 case25',
  duty: 'first_watch runs10 runs25 runs50 days5000 daily1 daily7 daily30 oath rank5 rank10 rank14 desks8', office: 'night credits forms50 call300 zero_pc podium deskless rerun5 stare coffee forms500 score42 lunch friday13 crt wordmark', meme: 'meme_first meme_win meme_5 meme_daily meme_card',
};
const CAT_OF = Object.fromEntries(Object.entries(CATS).flatMap(([c, ids]) => ids.split(' ').map((id) => [id, c])));
export const CATEGORIES = Object.keys(CATS);
export const categoryOf = (id) => CAT_OF[id] ?? 'duty';
/** Counters that run across a career: id → (career) → [have, need]. */
const PROGRESS = {
  career_100m: (m) => [m.totals.saved, 1e8], legend3: (m) => [count(m.legendWins), 3], scen3: (m) => [count(m.wins), 3], scen6: (m) => [count(m.wins), 6], scen12: (m) => [count(m.wins), 12], doctrines: (m) => [count(m.docWins), 5], modes4: (m) => [modesPlayed(m).length, 4],
  end5: (m) => [seenGlobal(m), 5], end10: (m) => [seenGlobal(m), 10], end_all: (m) => [seenGlobal(m), GLOBAL_ENDINGS.length], runs10: (m) => [m.totals.runs, 10], runs25: (m) => [m.totals.runs, 25], runs50: (m) => [m.totals.runs, 50], days5000: (m) => [m.totals.days, 5000],
  daily7: (m, x) => [x?.streak ?? 0, 7], daily30: (m) => [count(m.daily), 30], case10: (m) => [new Set(m.cases.map((c) => c.id)).size, 10], case25: (m) => [new Set(m.cases.map((c) => c.id)).size, 25], goals10: (m) => [m.goals.done, 10], goals100: (m) => [m.goals.done, 100], meme_5: (m) => [m.runs.filter((r) => r.meme).length, 5],
  rank5: (m) => [rankOf(m.xp), 5], rank10: (m) => [rankOf(m.xp), 10], rank14: (m) => [rankOf(m.xp), 14], level7: (m) => [Math.max(0, ...Object.values(m.abil).map((x) => levelOf(x.a, x.n))), 7],
};
export function progressOf(id, m, x) { const f = PROGRESS[id]; if (!f) return null; const [have, need] = f(m, x); return { have: Math.min(have, need), need, frac: Math.min(1, have / need) }; }
/** One run's distance to a medal it almost earned: id → (summary) → [missing amount, unit, how close 0..1] or null. */
const over = (v, limit, slack, unit) => (Number.isFinite(v) && v > limit && v <= limit + slack ? [Math.ceil(v - limit), unit, 1 - (v - limit) / slack] : null);
const under = (v, need, from, unit) => (Number.isFinite(v) && v < need && v >= from ? [need - v, unit, (v - from) / (need - from)] : null);
const NEAR = {
  detect7: (s) => over(s.sevenOneSeven?.detectDays, 7, 6, 'day'), fast_id: (s, l) => over(l?.identifiedDay, 21, 12, 'day'), early_pheic: (s) => over(s.stats.pheicDay, 14, 10, 'day'), vax300: (s) => (novel(s) ? over(s.stats.vaxDay, 299, 60, 'day') : null), long_haul: (s) => under(s.days, 900, 780, 'day'),
  before1000: (s) => (contained(s) ? over(Math.round(s.infections.actual), 999, 1500, 'case') : null), before100: (s) => (contained(s) ? over(s.infections.reported, 100, 150, 'case') : null),
  grade_a: (s) => isGrimEnd(s) ? null : under(Math.round(s.score), 76, 68, 'point'), grade_s: (s) => isGrimEnd(s) ? null : under(Math.round(s.score), 88, 80, 'point'), trust80: (s) => { const v = isGrimEnd(s) ? null : under(Math.round((s.meters?.trust ?? 0) * 100), 75, 66, 'pct'); return v; },
  objectives: (s) => (isGrimEnd(s) ? null : s.stats.objectivesDone >= 8 && s.stats.objectivesFailed <= 2 && s.stats.objectivesFailed > 0 ? [s.stats.objectivesFailed, 'failed', 0.8 - 0.2 * s.stats.objectivesFailed] : s.stats.objectivesFailed === 0 ? under(s.stats.objectivesDone, 8, 5, 'more') : null), medals6: (s) => isGrimEnd(s) ? null : under(s.medals?.length, 6, 4, 'more'),
  boots: (s) => under(s.stats.deployments, 40, 28, 'more'), podium: (s) => under(s.stats.briefings, 30, 20, 'more'), forms50: (s) => under((s.stats.actions ?? 0) + (s.stats.decisions ?? 0), 50, 35, 'more'), frugal: (s) => (win(s) ? over(Math.round(s.stats.spent), 599, 200, 'fund') : null),
  save_10k: (s) => catastrophic(s) ? null : under(Math.round(s.livesSaved), 1e4, 5e3, 'life'), save_1m: (s) => catastrophic(s) ? null : under(Math.round(s.livesSaved), 1e6, 6e5, 'life'), save_10m: (s) => catastrophic(s) ? null : under(Math.round(s.livesSaved), 1e7, 6e6, 'life'), save_100m: (s) => catastrophic(s) ? null : under(Math.round(s.livesSaved), 1e8, 7e7, 'life'),
};
/** Up to `n` near misses: this run's distance first, then career counters that are at least 60% there. Secrets are never hinted at. */
export function nearMisses(s, m, { live = null, streak = 0, n = 3 } = {}) {
  const out = []; const open = ACHIEVEMENTS.filter((a) => !a.secret && !a.meme && !m.ach[a.id]);
  for (const a of open) { let x = null; try { x = s && NEAR[a.id]?.(s, live); } catch { x = null; } if (x) out.push({ id: a.id, icon: a.icon, tier: a.tier, left: x[0], unit: x[1], close: 1 + x[2] }); }
  for (const a of open) { const p = progressOf(a.id, m, { streak }); if (p && p.frac >= 0.6 && p.frac < 1 && !out.some((x) => x.id === a.id)) out.push({ id: a.id, icon: a.icon, tier: a.tier, have: p.have, need: p.need, unit: 'career', close: p.frac }); }
  return out.sort((a, b) => b.close - a.close).slice(0, n);
}
