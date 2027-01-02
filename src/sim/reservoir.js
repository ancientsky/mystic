// Animal reservoir command layer (since round 5): the commander's One Health levers over `reservoir` processes (process.js),
// what surveillance lets them know about prevalence in animals, look-back case finding for agents whose incubation runs to
// months or years, and the iatrogenic-route controls. Abstract and host-agnostic: cervid, avian and swine reservoirs differ only
// in the numbers the scenario supplies. The levers act on the main world line only; the shadow line is "nobody intervened".
import { rnd } from './rng.js';
import { clamp, clamp01, emit, logT } from './util.js';

const R = (k) => 'sim.reason.' + k;
/** Lever → highest level. */
export const RSV_LEVERS = Object.freeze({ test: 3, cull: 2, move: 1, advise: 2, ban: 1, iatro: 2, vax: 1 });
export const RSV_HOSTS = Object.freeze(['cervid', 'avian', 'swine', 'bovine', 'bat', 'rodent', 'camelid', 'mink']);
const CULL = [0, 0.9, 1.8], ADV_HUNT = [0, 0.25, 0.45], ADV_FOOD = [0, 0.3, 0.5], ADV_OCC = [0, 0.3, 0.6], IATRO = [1, 0.4, 0.08], TEST_SD = [0.8, 0.5, 0.25, 0.1];

export const hasReservoir = (sc) => !!(sc && sc.processes && sc.processes.some((p) => p.kind === 'reservoir'));
export function newReservoir() {
  return { test: 0, cull: 0, move: 0, advise: 0, ban: 0, iatro: 0, vax: 0, est: [], found: -1, look: { day: -1, runs: 0, cases: 0, deaths: 0, first: null }, since: {}, nodes: null };
}

/** Per-process lever multipliers for the main line (null entries for other process kinds). */
export function reservoirX(state, shadow) {
  const r = shadow ? { ...state.rsv, iatro: 0 } : state.rsv, sc = state.path, trust = clamp01(state.main.trust ?? 0.5), c = 0.35 + 0.65 * trust;
  return sc.processes.map((p) => {
    if (p.kind !== 'reservoir') return null;
    const vax = r.vax && p.vaccine ? 1 : 0;
    return {
      grow: (vax ? 0.4 : 1) * (r.ban && !r.cull ? 1 + (p.harvest ?? 0) : 1),            // closing the season removes the hunters who thin the herd
      remove: CULL[r.cull] * (r.test >= 2 ? 1.3 : 1),                                    // test-and-remove beats blind culling
      spread: (r.move ? 0.15 : 1) * (r.cull && r.test < 2 && !r.move ? 1.3 : 1),         // perturbation: disturbed animals disperse
      exp: { hunt: (1 - ADV_HUNT[r.advise] * c) * (r.ban ? 0.35 : 1), food: (1 - ADV_FOOD[r.advise] * c) * (r.ban ? 0.15 : 1), occ: 1 - ADV_OCC[r.advise], env: r.cull >= 2 ? 0.7 : 1 },
      iatro: IATRO[r.iatro], own: state.nat ? state.nat.hm : null,
    };
  });
}

/** Weekly: surveillance estimate, the political price of each lever, flags for story content. */
export function stepReservoir(state, world, homeMeter) {
  const r = state.rsv, m = state.main, sc = state.path, day = state.day;
  if (!r || !m.proc || day % 7 !== 2) return;
  let truth = 0, spill = 0, iat = 0, known = null;
  sc.processes.forEach((p, k) => {
    if (p.kind !== 'reservoir') return;
    const st = m.proc[k]; if (!st) return;
    truth = Math.max(truth, st.a); spill += st.sp || 0; iat += st.iat || 0;
    const vax = r.vax && p.vaccine ? 1 : 0, passive = r.test === 0;
    if (passive && st.a < 0.12) { if (r.est[k] && day - r.est[k].day > 120) r.est[k] = null; else if (r.est[k] === undefined) r.est[k] = null; return; }   // nobody is looking; only die-offs get noticed
    // a correct reading of the sequences tells the animal teams where to look (genomics.js)
    const sd = TEST_SD[Math.min(3, r.test + (state.flags['gen.oneHealth'] ? 1 : 0))] * (vax ? 1.8 : 1), u = rnd(state.rng) * 2 - 1;
    const est = clamp01(st.a * Math.exp(sd * u) * (vax ? 0.75 : 1));                     // vaccinated animals shed quietly: surveillance reads low
    r.est[k] = { p: Math.round(est * 1e4) / 1e4, lo: Math.round(est * Math.exp(-1.3 * sd) * 1e4) / 1e4, hi: Math.round(Math.min(1, est * Math.exp(1.3 * sd)) * 1e4) / 1e4, day };
    if (!known || r.est[k].p > known.p) known = r.est[k];
    if (r.found < 0 && est >= 0.002) {
      r.found = day; state.flags['rsv.found'] = 1;
      emit(state, { type: 'alert', key: 'sim.rsv.news.found', params: { pct: Math.round(est * 1000) / 10, host: '@sim.rsv.host.' + hostOf(p) }, sev: 'warn', pulse: 'alert' });
      logT(state, 'reservoir_found', { k });
    }
    const band = est >= 0.3 ? 3 : est >= 0.15 ? 2 : est >= 0.05 ? 1 : 0, last = r.since['b' + k] || 0;
    if (band > last) { r.since['b' + k] = band; emit(state, { type: 'news', key: 'sim.rsv.news.rising', params: { pct: Math.round(est * 100), host: '@sim.rsv.host.' + hostOf(p) }, sev: band >= 2 ? 'critical' : 'warn' }); }
    if (r.found >= 0 && st.peak > 0.01 && st.a < 1e-4 && !r.since['c' + k] && r.test >= 1) { r.since['c' + k] = day; state.flags['rsv.cleared'] = 1; emit(state, { type: 'milestone', key: 'sim.rsv.news.cleared', params: { host: '@sim.rsv.host.' + hostOf(p) }, sev: 'good' }); }
  });
  // the price of each lever: rural consent, trade, blood supply
  const me = state.meters;
  if (r.cull) { me.conf = clamp01(me.conf - 0.0015 * r.cull); if (homeMeter) homeMeter('local', -0.35 * r.cull); }
  if (r.move) { for (let i = 0; i < m.eco.length; i++) if (touches(state, i)) m.eco[i] = clamp(m.eco[i] - 0.002, 0.2, 1); if (homeMeter) homeMeter('local', -0.2); }
  if (r.ban) { me.conf = clamp01(me.conf - 0.002); for (let i = 0; i < m.tru.length; i++) if (touches(state, i)) m.tru[i] = clamp(m.tru[i] - 0.0015, 0.05, 0.95); }
  if (r.iatro >= 2 && homeMeter) homeMeter('supply', -0.3);
  if (r.vax) me.sol = clamp01(me.sol - 0.001);                                           // trading partners distrust vaccinated herds and flocks
  const f = state.flags;
  for (const k of Object.keys(RSV_LEVERS)) f['rsv.' + k] = r[k];
  f['rsv.prev'] = known ? Math.round(known.p * 1000) / 10 : 0; f['rsv.truth'] = Math.round(truth * 1000) / 10; f['rsv.spill'] = spill; f['rsv.iat'] = iat; f['rsv.look'] = r.look.runs;
}

const touches = (state, i) => !state.rsv.nodes || state.rsv.nodes.includes(i);
const hostOf = (p) => (RSV_HOSTS.includes(p.host) ? p.host : 'animal');

/**
 * Look-back: re-read past records (charts, death certificates, stored samples) for cases that were never recognised.
 * A share of the unrecognised symptomatic cases and deaths enters the reported series at once.
 */
function lookback(state, world) {
  const r = state.rsv, m = state.main, sc = state.path, n = m.S.length;
  const f = clamp(0.4 + 0.1 * r.test + (m.dx ? 0.15 : 0), 0.2, 0.9);
  let cases = 0, deaths = 0, best = -1, bestN = 0;
  for (let i = 0; i < n; i++) {
    let e = 0; for (let k = 0; k < m.E.length; k++) e += m.E[k][i];
    const gapC = Math.max(0, (m.cum[i] - e) * (1 - sc.asymp) - m.rc[i]), gapD = Math.max(0, m.D[i] - m.rd[i]);
    if (gapC < 0.5 && gapD < 0.5) continue;
    const y = Math.min(Math.round(gapD), Math.floor(gapD * f + rnd(state.rng)));
    const x = Math.max(y, Math.min(Math.round(gapC), Math.floor(gapC * f + rnd(state.rng))));
    if (x <= 0 && y <= 0) continue;
    m.rc[i] += x; m.rd[i] += y; m.tot.rep += x; m.tot.repD += y; cases += x; deaths += y;
    if (m.det[i] < 0) m.det[i] = state.day;
    if (x > bestN) { bestN = x; best = i; }
  }
  r.look.day = state.day; r.look.runs++; r.look.cases += cases; r.look.deaths += deaths;
  if (cases > 0) {
    let first = null; (m.proc || []).forEach((st) => { if (st && st.sp > 0 && (first === null || st.first < first)) first = st.first; });
    r.look.first = first;
    if (m.detDay < 0) m.detDay = state.day;
    emit(state, { type: 'alert', key: 'sim.rsv.news.lookback', params: { cases, deaths, days: first === null ? 0 : Math.max(0, state.day - first) }, ci: best >= 0 ? best : undefined, sev: 'critical', pulse: 'alert' });
  } else emit(state, { type: 'news', key: 'sim.rsv.news.lookback_none', params: {}, sev: 'info' });
  state.flags['rsv.look'] = r.look.runs; state.flags['rsv.look_cases'] = r.look.cases;
  logT(state, 'lookback', { cases, deaths });
  return { cases, deaths };
}

// ------------------------------------------------------------------------------------------------ actions
const A = (id, params, cooldown) => ({ id, cat: 'reservoir', params, cooldown });
export const RESERVOIR_ACTIONS = Object.freeze([
  A('rsv.test', [{ name: 'level', type: 'rsvtest' }], 14), A('rsv.cull', [{ name: 'level', type: 'rsvcull' }], 14), A('rsv.move', [{ name: 'on', type: 'rsvtoggle' }], 14),
  A('rsv.advise', [{ name: 'level', type: 'rsvadvise' }], 7), A('rsv.ban', [{ name: 'on', type: 'rsvtoggle' }], 21), A('rsv.iatro', [{ name: 'level', type: 'rsviatro' }], 14),
  A('rsv.vax', [{ name: 'on', type: 'rsvtoggle' }], 30), A('rsv.lookback', [], 45),
]);
const lever = (key, max, funds, pc) => ({
  check: (s, w, a) => { if (s.rsv.abroad && key !== 'iatro') return R('no_authority'); const v = key === 'move' || key === 'ban' || key === 'vax' ? ([0, 1, true, false].includes(a.on) ? (a.on ? 1 : 0) : -1) : a.level; return !Number.isInteger(v) || v < 0 || v > max ? R('bad_params') : s.rsv[key] === v ? R('already_set') : null; },
  cost: (s, w, a) => { const v = a.level ?? (a.on ? 1 : 0), up = Math.max(0, v - s.rsv[key]); return { funds: funds * up, pc: up > 0 ? pc : 0 }; },
  run: (s, w, a) => { const v = a.level ?? (a.on ? 1 : 0); s.rsv[key] = v; s.flags['rsv.' + key] = v; return { [key]: v }; },
});
export const RESERVOIR_HANDLERS = {
  'rsv.test': lever('test', 3, 12, 1), 'rsv.cull': lever('cull', 2, 25, 3), 'rsv.move': lever('move', 1, 10, 2), 'rsv.advise': lever('advise', 2, 6, 1),
  'rsv.ban': lever('ban', 1, 5, 4), 'rsv.iatro': lever('iatro', 2, 20, 1),
  'rsv.vax': { ...lever('vax', 1, 40, 2), check: (s, w, a) => (s.rsv.abroad ? R('no_authority') : !s.path.processes.some((p) => p.kind === 'reservoir' && p.vaccine) ? R('not_applicable') : ![0, 1, true, false].includes(a.on) ? R('bad_params') : s.rsv.vax === (a.on ? 1 : 0) ? R('already_set') : null) },
  'rsv.lookback': { check: () => null, cost: () => ({ funds: 15, pc: 1 }), run: (s, w) => lookback(s, w) },
};
export function reservoirOptions(type) {
  const lv = (n, k) => Array.from({ length: n + 1 }, (_, v) => ({ value: v, labelKey: `sim.rsv.${k}.${v}` }));
  switch (type) {
    case 'rsvtest': return lv(3, 'test');
    case 'rsvcull': return lv(2, 'cull');
    case 'rsvadvise': return lv(2, 'advise');
    case 'rsviatro': return lv(2, 'iatro');
    case 'rsvtoggle': return [1, 0].map((v) => ({ value: v, labelKey: 'sim.toggle.' + v }));
    default: return null;
  }
}

// ------------------------------------------------------------------------------------------------ view / summary
/** What the commander may see: levers, the surveillance estimate (never the truth) and look-back findings. */
export function reservoirView(state, world) {
  const r = state.rsv, sc = state.path;
  if (!r) return null;
  const items = [];
  sc.processes.forEach((p, k) => {
    if (p.kind !== 'reservoir') return;
    const e = r.est[k] || null;
    items.push({ k, host: hostOf(p), hostKey: 'sim.rsv.host.' + hostOf(p), animalVaccine: !!p.vaccine, iatrogenicRoute: p.iatrogenic > 0,
      estimate: e ? { prevalence: e.p, low: e.lo, high: e.hi, day: e.day, ageDays: state.day - e.day } : null });
  });
  return { items, levers: Object.fromEntries(Object.keys(RSV_LEVERS).map((k) => [k, r[k]])), leverMax: RSV_LEVERS, foundDay: r.found >= 0 ? r.found : null,
    lookback: r.look.runs ? { day: r.look.day, runs: r.look.runs, cases: r.look.cases, deaths: r.look.deaths, earliestInfectionDay: r.look.cases > 0 ? r.look.first : null } : null };
}
/** The truth, for the debrief only. */
export function reservoirSummary(state) {
  if (!state.rsv) return null;
  const pick = (core) => { let peak = 0, fin = 0, sp = 0, iat = 0; (core.proc || []).forEach((st, k) => { if (state.path.processes[k].kind !== 'reservoir' || !st) return; peak = Math.max(peak, st.peak || 0); fin = Math.max(fin, st.a || 0); sp += st.sp || 0; iat += st.iat || 0; }); return { peakPrevalence: Math.round(peak * 1e4) / 1e4, finalPrevalence: Math.round(fin * 1e4) / 1e4, spillover: sp, iatrogenic: iat }; };
  return { actual: pick(state.main), counterfactual: pick(state.shadow), lookback: { runs: state.rsv.look.runs, cases: state.rsv.look.cases, deaths: state.rsv.look.deaths }, foundDay: state.rsv.found };
}
