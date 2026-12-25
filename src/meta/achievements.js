// Achievements: pure predicates over ({ s: Summary, m: career after this run, live: per-run tracker, ctx }).
import { bordersUsed } from './daily.js';
import { rankOf } from './progression.js';

const win = (s) => !!s.won; const count = (o) => Object.keys(o).length; const contained = (s) => win(s) && s.outcome === 'contained';
const hard = (s) => ['commander', 'legend'].includes(s.config?.difficulty); const beat = (id) => ({ s }) => win(s) && s.config?.scenarioId === id;
const novel = (s) => ['sarsx', 'fluh5', 'diseasex'].includes(s.config?.scenarioId); const saw = (id) => ({ s }) => s.endingId === id;
export const GLOBAL_ENDINGS = ['forgotten', 'eradicated', 'hard_won', 'pyrrhic', 'coexistence', 'vaccine_apartheid', 'iron_fist', 'fractured', 'vindicated', 'dismissed', 'treadmill', 'stalemate', 'economic_ruin', 'system_collapse', 'catastrophe'];
const seenGlobal = (m) => GLOBAL_ENDINGS.filter((id) => m.endings[id]).length;

/** [id, tier 1–3, icon, test, { secret }] in display order. */
const LIST = [
  ['first_watch', 1, 'check', ({ m }) => m.totals.runs >= 1], ['contained', 1, 'shield', ({ s }) => contained(s)],
  ['before1000', 2, 'target', ({ s }) => contained(s) && s.infections.actual < 1000], ['before100', 3, 'target', ({ s }) => contained(s) && s.infections.reported <= 100 && s.infections.reported > 0], ['one_country', 2, 'flag', ({ s }) => contained(s) && s.stats.countriesAffectedTrue === 1],
  ['no_borders', 2, 'globe', ({ s }) => win(s) && s.stats.maxAffected > 1 && !bordersUsed(s)], ['light', 2, 'heart', ({ s }) => win(s) && s.stats.coercion === 0 && s.stats.maxAffected > 1],
  ['detect7', 2, 'radar', ({ s }) => !!s.sevenOneSeven?.met?.detect], ['perfect717', 3, 'award', ({ s }) => { const x = s.sevenOneSeven?.met; return !!(x?.detect && x.notify && x.respond); }], ['fast_id', 1, 'microscope', ({ live }) => live?.identifiedDay != null && live.identifiedDay <= 21],
  ['early_pheic', 2, 'warning', ({ s }) => s.stats.pheicDay != null && s.stats.pheicDay <= 14], ['no_pheic', 1, 'mute', ({ s }) => contained(s) && s.stats.pheicDay == null && s.stats.maxAffected > 1],
  ['no_overload', 2, 'hospital', ({ s }) => win(s) && s.stats.peakOverload === 0 && s.stats.maxAffected >= 10], ['comeback', 3, 'refresh', ({ s }) => win(s) && s.stats.peakOverload >= 10],
  ['variants4', 2, 'virus', ({ s }) => win(s) && s.stats.variants >= 4], ['long_haul', 2, 'calendar', ({ s }) => s.days >= 900], ['clear5', 2, 'check', ({ live }) => (live?.cleared ?? 0) >= 5],
  ['vax300', 2, 'syringe', ({ s }) => novel(s) && s.stats.vaxDay != null && s.stats.vaxDay > 0 && s.stats.vaxDay < 300], ['no_vax', 3, 'shield', ({ s }) => win(s) && novel(s) && s.stats.vaxDay == null], ['trials', 1, 'microscope', ({ s }) => win(s) && s.stats.trialsFailed >= 5],
  ['equity', 2, 'handshake', ({ s }) => s.stats.vaccineCoverage >= 0.3 && s.stats.coverageLowIncome >= s.stats.coverageHighIncome * 0.995], ['truth', 2, 'eye', ({ s }) => s.infections.actual >= 1000 && s.infections.reported / s.infections.actual >= 0.5],
  ['trust80', 2, 'heart', ({ s }) => s.meters.trust >= 0.75], ['economy', 2, 'chart', ({ s }) => win(s) && s.stats.minEcon >= 0.98 && s.stats.maxAffected >= 5], ['frugal', 2, 'coins', ({ s }) => win(s) && s.stats.spent < 600], ['boots', 1, 'users', ({ s }) => s.stats.deployments >= 40], ['no_teams', 3, 'mic', ({ s }) => win(s) && s.stats.deployments === 0],
  ['objectives', 2, 'target', ({ s }) => s.stats.objectivesDone >= 8 && s.stats.objectivesFailed === 0], ['medals6', 3, 'award', ({ s }) => (s.medals?.length ?? 0) >= 6],
  ['save_10k', 1, 'users', ({ s }) => s.livesSaved >= 1e4], ['save_1m', 2, 'users', ({ s }) => s.livesSaved >= 1e6], ['save_10m', 3, 'users', ({ s }) => s.livesSaved >= 1e7], ['save_100m', 3, 'globe', ({ s }) => s.livesSaved >= 1e8], ['career_100m', 3, 'award', ({ m }) => m.totals.saved >= 1e8],
  ['grade_a', 1, 'star', ({ s }) => 'AS'.includes(s.grade)], ['grade_s', 3, 'star', ({ s }) => s.grade === 'S'], ['grade_a_cmd', 2, 'star', ({ s }) => 'AS'.includes(s.grade) && hard(s)], ['win_commander', 2, 'flag', ({ s }) => win(s) && hard(s)], ['win_legend', 3, 'flag', ({ s }) => win(s) && s.config?.difficulty === 'legend'], ['legend3', 3, 'award', ({ m }) => count(m.legendWins) >= 3],
  ['win_ebola', 1, 'virus', beat('ebola')], ['win_measles', 1, 'virus', beat('measles')], ['win_x', 3, 'virus', beat('diseasex')], ['scen3', 1, 'folder', ({ m }) => count(m.wins) >= 3], ['scen6', 2, 'folder', ({ m }) => count(m.wins) >= 6], ['scen12', 3, 'folder', ({ m }) => count(m.wins) >= 12], ['doctrines', 2, 'home', ({ m }) => count(m.docWins) >= 5],
  ['end5', 1, 'film', ({ m }) => seenGlobal(m) >= 5], ['end10', 2, 'film', ({ m }) => seenGlobal(m) >= 10], ['end_all', 3, 'film', ({ m }) => seenGlobal(m) >= GLOBAL_ENDINGS.length], ['coda', 1, 'book', ({ m }) => count(m.codas) >= 1],
  ['end_forgotten', 3, 'clock', saw('forgotten'), { secret: true }], ['end_vindicated', 2, 'handshake', saw('vindicated'), { secret: true }], ['end_iron', 2, 'lock', saw('iron_fist'), { secret: true }], ['end_treadmill', 2, 'refresh', saw('treadmill'), { secret: true }], ['end_catastrophe', 1, 'warning', saw('catastrophe'), { secret: true }],
  ['fired100', 1, 'close', ({ s }) => s.trigger === 'mandate' && s.days < 100, { secret: true }], ['worse', 1, 'warning', ({ s }) => s.livesSaved < -100, { secret: true }], ['million_lost', 1, 'users', ({ s }) => s.deaths.actual >= 1e6, { secret: true }],
  ['runs10', 1, 'calendar', ({ m }) => m.totals.runs >= 10], ['runs25', 2, 'calendar', ({ m }) => m.totals.runs >= 25], ['runs50', 3, 'calendar', ({ m }) => m.totals.runs >= 50], ['days5000', 2, 'calendar', ({ m }) => m.totals.days >= 5000], ['better', 1, 'refresh', ({ ctx }) => ctx?.improvedBy >= 10],
  ['daily1', 1, 'calendar', ({ m }) => count(m.daily) >= 1], ['daily7', 2, 'calendar', ({ ctx }) => (ctx?.streak ?? 0) >= 7], ['daily30', 3, 'calendar', ({ m }) => count(m.daily) >= 30], ['oath', 1, 'handshake', ({ m }) => Object.values(m.daily).some((d) => d.oath)],
  ['night', 1, 'clock', ({ ctx }) => ctx?.hour >= 2 && ctx.hour < 4, { secret: true }], ['credits', 1, 'film', ({ ctx }) => !!ctx?.creditsSeen, { secret: true }],
  // the office, in all its glory
  ['forms50', 1, 'check', ({ s }) => (s.stats.actions ?? 0) + (s.stats.decisions ?? 0) >= 50], ['call300', 2, 'users', ({ s }) => s.stats.maxAffected >= 150], ['zero_pc', 2, 'scales', ({ live }) => live?.pc != null && Math.round(live.pc) === 0],
  ['podium', 1, 'mic', ({ s }) => s.stats.briefings >= 30], ['deskless', 1, 'folder', ({ live, s }) => live?.unreadMax >= 99 && s.days >= 60], ['rerun5', 1, 'refresh', ({ m }) => { const c = {}; return m.runs.some((r) => !r.meme && (c[r.seed] = (c[r.seed] ?? 0) + 1) >= 5); }],
  ['stare', 1, 'globe', ({ ctx }) => !!ctx?.stared, { secret: true }], ['coffee', 1, 'clock', ({ ctx }) => !!ctx?.tutorialDone, { secret: true }], ['forms500', 2, 'check', ({ s }) => s.stats.actions >= 300, { secret: true }], ['score42', 2, 'target', ({ s }) => Math.round(s.score) === 42, { secret: true }],
  ['lunch', 1, 'clock', ({ ctx }) => ctx?.hour === 12, { secret: true }], ['friday13', 1, 'calendar', ({ ctx }) => !!ctx?.friday13, { secret: true }], ['crt', 1, 'film', ({ ctx }) => !!ctx?.crt, { secret: true }], ['wordmark', 1, 'info', ({ ctx }) => !!ctx?.wordmark, { secret: true }],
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
