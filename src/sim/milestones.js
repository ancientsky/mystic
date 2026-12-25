// Milestone SimEvents for cut-scenes (since round 2). Each fires once (per node where noted) with a `cine` tag the HUD
// can key a cinematic on; nothing here changes the simulation.
import { emit, logT, countryParam } from './util.js';

export const MILESTONE_IDS = ['first_case', 'first_death', 'first_international', 'first_home_case', 'first_local_case', 'deaths_1e3', 'deaths_1e4', 'deaths_1e5', 'deaths_1e6', 'deaths_1e7',
  'health_collapse', 'country_contained', 'anniversary', 'second_agent', 'all_continents'];
const HOME_DEATH_STEPS = [[10, 'deaths_10'], [100, 'deaths_100']];
const DEATH_STEPS = [[1e3, 'deaths_1e3'], [1e4, 'deaths_1e4'], [1e5, 'deaths_1e5'], [1e6, 'deaths_1e6'], [1e7, 'deaths_1e7']];

export function stepMilestones(state, world, env) {
  const ms = state.ms || (state.ms = { f: {}, col: [], con: [] }), m = state.main, wc = env.wc, n = wc.n, day = state.day;
  const once = (id, ev) => { if (ms.f[id] !== undefined) return false; ms.f[id] = day; emit(state, { type: 'milestone', sev: 'critical', ...ev, milestone: id, cine: ev.cine || id }); logT(state, 'milestone', { id }); return true; };
  const hm = state.nat ? state.nat.hm : null;
  if (m.tot.rep > 0 && ms.f.first_case === undefined) {
    let b = -1; for (let i = 0; i < n; i++) if (m.rc[i] > 0 && (b < 0 || m.rc[i] > m.rc[b])) b = i;
    if (b >= 0) { once('first_case', { key: 'sim.ms.first_case', params: { country: countryParam(world, b) }, ci: b }); ms.first = b; }
  }
  if (m.tot.repD > 0 && ms.f.first_death === undefined) {
    let b = -1; for (let i = 0; i < n; i++) if (m.rd[i] > 0 && (b < 0 || m.rd[i] > m.rd[b])) b = i;
    if (b >= 0) once('first_death', { key: 'sim.ms.first_death', params: { country: countryParam(world, b) }, ci: b });
  }
  if (ms.f.first_international === undefined && ms.first !== undefined && m.tot.affected >= 2) {
    const base = world.countries[ms.first], bp = base.parent || base.id;
    for (let i = 0; i < n; i++) { const c = world.countries[i]; if (m.rc[i] > 0 && (c.parent || c.id) !== bp) { once('first_international', { key: 'sim.ms.first_international', params: { country: countryParam(world, i), from: countryParam(world, ms.first) }, ci: i, from: ms.first }); break; } }
  }
  if (hm) {
    if (ms.f.first_home_case === undefined && (state.nat.agg.rep > 0 || state.nat.impRep > 0)) {
      let b = -1; for (let i = 0; i < n; i++) if (hm[i] && m.rc[i] > 0 && (b < 0 || m.rc[i] > m.rc[b])) b = i;
      once('first_home_case', { key: b >= 0 ? 'sim.ms.first_home_case' : 'sim.ms.first_imported_case', params: b >= 0 ? { country: countryParam(world, b) } : {}, ci: b >= 0 ? b : undefined });
    }
    if (ms.f.first_local_case === undefined && state.nat.phase >= 2) once('first_local_case', { key: 'sim.ms.first_local_case' });
  }
  const repD = hm ? state.nat.agg.repD : m.tot.repD;       // national mode: the toll at home (the world's is an overseas news item)
  if (hm) for (const [x, id] of HOME_DEATH_STEPS) if (repD >= x && ms.f[id] === undefined) once(id, { key: 'sim.nat.ms.deaths', params: { n: x }, deaths: x, sev: 'warn' });
  for (const [x, id] of DEATH_STEPS) if (repD >= x && ms.f[id] === undefined) once(id, { key: hm ? 'sim.nat.ms.deaths' : 'sim.ms.deaths', params: { n: x }, deaths: x });
  // a health system going under: three consecutive days above capacity (large nodes, or any node at home)
  if (m.tot.overload > 0 && ms.col.length < 40) {
    const run = ms.run || (ms.run = {});
    for (let i = 0; i < n; i++) {
      if (m.occ[i] > 0.97 && (wc.pop[i] > 3e6 || (hm && hm[i] && wc.pop[i] > 2e5))) {
        run[i] = (run[i] || 0) + 1;
        if (run[i] === 3 && !ms.col.includes(i)) { ms.col.push(i); emit(state, { type: 'milestone', key: 'sim.ms.health_collapse', params: { country: countryParam(world, i) }, ci: i, milestone: 'health_collapse', sev: 'critical', cine: 'health_collapse', first: ms.col.length === 1 }); logT(state, 'milestone', { id: 'health_collapse', ci: i }); }
      } else if (run[i]) delete run[i];
    }
  }
  // a country that had a real outbreak and brought it to (reported) zero
  if (day % 3 === 0 && ms.con.length < 60) {
    for (let i = 0; i < n; i++) {
      if (m.rc[i] >= 100 && m.r7[i] < 0.03 && m.r21[i] < 0.12 && !ms.con.includes(i) && wc.pop[i] > 5e5) {
        ms.con.push(i); emit(state, { type: 'milestone', key: 'sim.ms.country_contained', params: { country: countryParam(world, i) }, ci: i, milestone: 'country_contained', sev: 'good', cine: 'country_contained', first: ms.con.length === 1 });
      }
    }
  }
  if (day > 0 && day % 365 === 0) emit(state, { type: 'milestone', key: 'sim.ms.anniversary', params: { years: day / 365, deaths: m.tot.repD }, milestone: 'anniversary', years: day / 365, sev: 'info', cine: 'anniversary' });
  // a second, unrelated agent recognised among the cases (needs sequencing capacity or sheer numbers)
  for (const st of m.strains) {
    if (!st.agent || ms.f['agent' + st.id] !== undefined) continue;
    if (st.tot > 30 && (state.know.seq >= 0 || state.surv.genomics >= 1 || st.tot > 2000)) {
      ms.f['agent' + st.id] = day; st.det = 1; st.detDay = day;
      emit(state, { type: 'milestone', key: 'sim.ms.second_agent', params: { country: countryParam(world, st.ci) }, ci: st.ci, strain: st.id, milestone: 'second_agent', sev: 'critical', cine: 'second_agent' });
    }
  }
  if (state.detect.detectDay >= 0 && day % 3 === 1) stepAnomalies(state, world, env, ms);
}

/** Surveillance oddities the data itself shows (type 'anomaly', each once): ambient evidence for an Evidence Board. */
export const ANOMALY_IDS = ['no_secondary_cases', 'wastewater_silent', 'presymptomatic_spread', 'cases_follow_event', 'ward_clusters', 'two_patterns', 'npi_no_effect'];
function stepAnomalies(state, world, env, ms) {
  const m = state.main, sc = state.path, wc = env.wc, n = wc.n, day = state.day, since = day - state.detect.detectDay;
  const once = (id, ev) => { if (ms.f['an:' + id] !== undefined) return; ms.f['an:' + id] = day; emit(state, { type: 'anomaly', key: 'sim.anomaly.' + id, anomaly: id, sev: 'info', ...ev }); logT(state, 'anomaly', { id }); };
  let procN = 0; if (m.proc) for (const p of m.proc) procN += p.n || 0;
  const share = m.tot.cum > 0 ? procN / m.tot.cum : 0;
  // traced contacts never fall ill: the cases are not giving it to each other
  if (m.tot.rep >= 25 && since >= 14 && share > 0.85) once('no_secondary_cases', { params: { n: Math.round(m.tot.rep * 6) }, ci: state.detect.originSeen >= 0 ? state.detect.originSeen : m.origin });
  // measures in force, curve indifferent
  if (share > 0.85 && since >= 30 && m.tot.rep >= 40) { let strict = 0; for (let i = 0; i < n; i++) if (m.rc[i] > 5 && m.str[i] > 0.4) strict++; if (strict > 0) once('npi_no_effect', { params: { n: strict } }); }
  if (state.surv.wastewater >= 1) {
    for (let i = 0; i < n; i++) { if (m.rc[i] > 0 || wc.pop[i] < 1e6) continue; let a = 0; for (let k = 0; k < m.strains.length; k++) a += m.E[k][i] + m.I[k][i]; if (a >= 25) { once('wastewater_silent', { params: { country: countryParam(world, i) }, ci: i }); break; } }
  }
  if (sc.presym >= 0.5 && m.tot.rep >= 60 && since >= 21 && share < 0.5) once('presymptomatic_spread', { params: { days: Math.round(sc.incub - sc.serial) } });
  if (sc.processes && m.tot.rep >= 15 && sc.processes.some((p) => p.kind === 'point' || p.kind === 'vehicle') && share > 0.5) once('cases_follow_event', { params: { days: Math.round(sc.incub) } });
  if (sc.noso >= 0.35 && m.tot.rep >= 20 && since >= 10) once('ward_clusters', { ci: state.detect.originSeen >= 0 ? state.detect.originSeen : m.origin });
  for (const st of m.strains) if (st.agent && st.tot > 25 && m.strains[0].tot > 25 && since >= 20) once('two_patterns', { ci: st.ci });
}

