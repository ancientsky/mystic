// Coach's notes: transparent rules over the Summary. Each note names a number and one thing to do differently.
import { fmtNum, fmtPct } from '../i18n/index.js';

const pct = (v) => fmtPct(v, v > 0 && v < 0.01 ? 2 : 0);
/** [id, tone, weight(s) (0 = does not apply), params(s)] */
const RULES = [
  ['harm', 'bad', (s) => (s.livesSaved < -100 && s.deaths.actual > 1.02 * s.deaths.counterfactual ? 95 : 0), (s) => ({ n: fmtNum(-s.livesSaved) })],
  ['detect_never', 'bad', (s) => (s.sevenOneSeven.detectDays == null && s.infections.actual > 0 ? 100 : 0), () => ({})],
  ['detect_slow', 'bad', (s) => (s.sevenOneSeven.detectDays > 7 ? 45 + Math.min(40, s.sevenOneSeven.detectDays) : 0), (s) => ({ n: fmtNum(s.sevenOneSeven.detectDays) })],
  ['respond_slow', 'bad', (s) => (s.sevenOneSeven.respondDays > 7 ? 50 + Math.min(30, s.sevenOneSeven.respondDays) : 0), (s) => ({ n: fmtNum(s.sevenOneSeven.respondDays) })],
  ['overload', 'bad', (s) => (s.stats.overloadDays > 14 ? 55 + Math.min(30, s.stats.peakOverload) : 0), (s) => ({ n: fmtNum(s.stats.overloadDays) })],
  ['trust_low', 'bad', (s) => (s.stats.minTrust < 0.4 ? 90 - 100 * s.stats.minTrust : 0), (s) => ({ n: pct(s.stats.minTrust) })],
  ['economy', 'bad', (s) => (s.stats.minEcon < 0.88 ? 50 + 200 * (0.88 - s.stats.minEcon) : 0), (s) => ({ n: pct(s.stats.minEcon) })],
  ['equity', 'bad', (s) => (s.stats.coverageHighIncome > 0.1 && s.stats.coverageLowIncome < 0.6 * s.stats.coverageHighIncome ? 72 : 0), (s) => ({ hi: pct(s.stats.coverageHighIncome), lo: pct(s.stats.coverageLowIncome) })],
  ['idle', 'bad', (s) => (s.stats.actions < 15 && s.days > 40 ? 85 : 0), (s) => ({ n: fmtNum(s.stats.actions) })],
  ['no_teams', 'bad', (s) => (s.stats.deployments < 4 && s.stats.actions >= 15 && s.days > 40 && s.stats.maxAffected > 1 ? 58 : 0), (s) => ({ n: fmtNum(s.stats.deployments) })],
  ['hidden', 'bad', (s) => (s.infections.actual > 1000 && s.infections.reported / s.infections.actual < 0.12 ? 60 : 0), (s) => ({ n: pct(s.infections.reported / s.infections.actual) })],
  ['infodemic', 'bad', (s) => (s.meters.infodemic > 0.35 ? 40 + 60 * s.meters.infodemic : 0), (s) => ({ n: pct(s.meters.infodemic) })],
  ['coercion', 'bad', (s) => (s.stats.coercion > 0.35 ? 57 : 0), () => ({})],
  ['vax_late', 'bad', (s) => (s.stats.vaxDay > 420 && s.infections.actual > 1e5 ? 52 : 0), (s) => ({ n: fmtNum(s.stats.vaxDay) })],
  ['objectives', 'bad', (s) => (s.stats.objectivesFailed >= 3 ? 30 + 3 * s.stats.objectivesFailed : 0), (s) => ({ n: fmtNum(s.stats.objectivesFailed) })],
  ['trials', 'info', (s) => (s.stats.trialsFailed >= 3 ? 38 : 0), (s) => ({ n: fmtNum(s.stats.trialsFailed) })],
  ['detect_good', 'good', (s) => (s.sevenOneSeven.met?.detect ? 90 : 0), (s) => ({ n: fmtNum(s.sevenOneSeven.detectDays) })],
  ['saved', 'good', (s) => (s.livesSaved > 100 && s.deaths.counterfactual > 0 && s.livesSaved / s.deaths.counterfactual > 0.5 ? 85 : 0), (s) => ({ n: pct(s.livesSaved / s.deaths.counterfactual) })],
  ['no_overload', 'good', (s) => (s.stats.peakOverload === 0 && s.stats.maxAffected >= 5 ? 80 : 0), (s) => ({ n: fmtNum(s.stats.maxAffected) })],
  ['equity_good', 'good', (s) => (s.stats.vaccineCoverage > 0.15 && s.stats.coverageLowIncome >= 0.85 * s.stats.coverageHighIncome ? 75 : 0), (s) => ({ hi: pct(s.stats.coverageHighIncome), lo: pct(s.stats.coverageLowIncome) })],
  ['trust_good', 'good', (s) => (s.meters.trust >= 0.62 ? 70 : 0), (s) => ({ n: pct(s.meters.trust) })],
  ['economy_good', 'good', (s) => (s.stats.minEcon >= 0.95 && s.stats.maxAffected >= 3 && s.days > 60 ? 55 : 0), (s) => ({ n: pct(s.stats.minEcon) })],
];
/** Rules that judge the whole world, which a national command centre does not run. */
const GLOBAL_ONLY = new Set(['respond_slow', 'economy', 'economy_good', 'equity', 'equity_good', 'no_teams', 'idle', 'hidden']);
/** → [{ id, tone, key, params }]: up to `good` strengths first, then up to `bad` lessons, strongest first. */
export function coachNotes(s, { good = 2, bad = 3 } = {}) {
  const hit = [];
  for (const [id, tone, weight, params] of RULES) { if (s.national && GLOBAL_ONLY.has(id)) continue; let w = 0; let p = {}; try { w = weight(s) || 0; if (w > 0) p = params(s); } catch { w = 0; } if (w > 0) hit.push({ id, tone, w, key: `meta.coach.${id}`, params: p }); }
  hit.sort((a, b) => b.w - a.w); const pick = (test, n) => hit.filter(test).slice(0, n);
  return [...pick((x) => x.tone === 'good', good), ...pick((x) => x.tone !== 'good', bad)].map(({ w, ...x }) => x);
}
