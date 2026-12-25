// Counterfactual bookkeeping: the lazy fork of the shadow world line and the "why did we do worse" factors.
// Until the player first acts (an action, a decision, a controller effect), the shadow IS the main line (same object),
// so a commander who never does anything matches the counterfactual exactly. The fork copies the main line including
// its PRNG state (common random numbers from that point on).
import { NPI_COUNT } from './catalogs.js';

/** True while the two world lines are still one (new games only; saves from before round 4 are always forked). */
export function unforked(state) { return !!(state.cf && state.cf.fork < 0); }

/** Split the shadow off the main line. Call BEFORE the first mutation caused by the player. */
export function forkShadow(state) {
  if (!unforked(state)) return false;
  state.shadow = JSON.parse(JSON.stringify(state.main));
  state.cf.fork = state.day;
  return true;
}

/** Daily accumulators (after the fork) of what differs between the lines: stringency, compliance, overload. */
export function stepCf(state, wc) {
  const cf = state.cf; if (!cf || cf.fork < 0) return;
  const m = state.main, s = state.shadow, n = wc.n, own = state.nat ? state.nat.nodes : null;
  let pm = 0, ps = 0, cm = 0, cs = 0, w = 0;
  const each = (i) => {
    const p = wc.pop[i], b = i * NPI_COUNT; let a = 0, c = 0;
    for (let k = 0; k < 8; k++) { a += m.npi[b + k]; c += s.npi[b + k]; }
    pm += p * a / 24; ps += p * c / 24; cm += p * m.comp[i]; cs += p * s.comp[i]; w += p;
  };
  if (own) for (const i of own) each(i); else for (let i = 0; i < n; i++) each(i);
  if (w <= 0) return;
  cf.n++; cf.strM += pm / w; cf.strS += ps / w; cf.compM += cm / w; cf.compS += cs / w;
  if (m.tot.overload > s.tot.overload) cf.overM++; else if (s.tot.overload > m.tot.overload) cf.overS++;
}

/**
 * Compare the played line with the shadow. Returns
 * { deaths, shadow, diff, ratio, fork, verdict: 'identical'|'better'|'noise'|'worse', factors: [{id, key, m?, s?}] }.
 * `noise` = within the band two runs of the same policy differ by (10 % of the shadow or 25 deaths, whichever is larger).
 */
export function counterfactual(state, deaths, shadowDeaths) {
  const cf = state.cf || null, diff = deaths - shadowDeaths, tol = Math.max(25, 0.1 * shadowDeaths);
  const out = { deaths, shadow: shadowDeaths, diff, ratio: shadowDeaths > 0 ? deaths / shadowDeaths : null, fork: cf ? cf.fork : 0, tolerance: Math.round(tol), verdict: 'better', significant: true, readoutKey: 'sim.cf.verdict.better', factors: [] };
  if (cf && cf.fork < 0) { out.verdict = 'identical'; out.significant = false; out.readoutKey = 'sim.cf.verdict.identical'; return out; }
  if (Math.abs(diff) <= tol) out.verdict = 'noise'; else if (diff > 0) out.verdict = 'worse';
  out.significant = out.verdict !== 'noise'; out.readoutKey = 'sim.cf.verdict.' + out.verdict;   // since round 5: 'noise' = "on a par with doing nothing"
  if (out.verdict === 'better') return out;
  const F = (id, extra) => out.factors.push({ id, key: 'sim.cf.factor.' + id, ...(extra || {}) });
  if (out.verdict === 'noise') F('noise');
  if (cf && cf.n > 0) {
    const sm = cf.strM / cf.n, ss = cf.strS / cf.n, km = cf.compM / cf.n, ks = cf.compS / cf.n;
    if (sm < ss - 0.02) F('weaker_measures', { m: +sm.toFixed(3), s: +ss.toFixed(3) });
    if (km < ks - 0.03) F('fatigue', { m: +km.toFixed(3), s: +ks.toFixed(3) });
    if (cf.overM > cf.overS + 14) F('overload', { m: cf.overM, s: cf.overS });
  }
  const t = state.meters || {};
  if (t.cred < 0.3) F('trust');
  if (state.info && state.info.harm > 0.25) F('information');
  if (state.stats && state.stats.actions < 5) F('inaction');
  if (out.verdict === 'worse' && !out.factors.length) F('chance');
  return out;
}
