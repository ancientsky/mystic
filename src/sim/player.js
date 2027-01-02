// Player layer (main world line only): field teams, grants, surveillance programmes → engine modifiers;
// pathogen knowledge, signals & detection (7-1-7), resources and the global meters.
import { rnd, rndNorm, rndWeighted } from './rng.js';
import { SURV_PROGRAMS, DIFFICULTIES, NPI_COUNT, NPI_INDEX } from './catalogs.js';
import { clamp, clamp01, emit, logT, por, countryParam } from './util.js';
import { distanceKm } from './worldcache.js';
import { applyGenomicsX } from './genomics.js';

const X_KEYS = ['xAsc', 'xTrace', 'xIpc', 'xBur', 'xVec', 'xRing', 'xCare', 'xBeds', 'xTx', 'xUptake', 'xComms'];
const GRANT_FX = { asc: ['xAsc', 0.12], ppe: ['xIpc', 0.3], oxy: ['xCare', 0.22], surge: ['xBeds', 0.35], tx: ['xTx', 0.5], uptake: ['xUptake', 0.6], comms: ['xComms', 0.5] };

/** Team effectiveness in a country: dilutes once the outbreak outgrows what a team can handle. */
export function teamStrength(state, ci, since) {
  const m = state.main, weekly = m.r7[ci] * 7;
  const ramp = since === undefined ? 1 : Math.min(1, 0.3 + (state.day - since) / 30);          // community entry takes weeks
  const access = Math.min(1, 0.4 + m.tru[ci]) * (1 - 0.5 * m.info[ci]);                           // resistance where trust is low
  return Math.min(1, 300 / (weekly + 50)) * state.mods.teamPower * ramp * access;
}

/** Rebuild every engine modifier that derives from player assets. Called each day before the epidemic step. */
export function recomputeEffects(state, world) {
  const m = state.main, g = m.g, s = state.surv, day = state.day;
  for (const k of X_KEYS) m[k].fill(0);
  for (let i = state.grants.length - 1; i >= 0; i--) {
    const gr = state.grants[i];
    if (gr.until <= day) { state.grants.splice(i, 1); continue; }
    const fx = GRANT_FX[gr.k];
    m[fx[0]][gr.ci] = por(m[fx[0]][gr.ci], fx[1]);
  }
  let ringUse = 0;
  for (const t of state.teams) {
    if (t.st !== 'active') continue;
    const ci = t.ci, e = Math.min(1, teamStrength(state, ci, t.since));
    switch (t.task) {
      case 'investigate': m.xAsc[ci] = por(m.xAsc[ci], 0.15 * e); break;
      case 'trace': m.xTrace[ci] = por(m.xTrace[ci], Math.min(0.5, 0.24 * e * state.mods.traceEff)); break;
      case 'ipc': m.xIpc[ci] = por(m.xIpc[ci], 0.4 * e); m.xCare[ci] = por(m.xCare[ci], 0.1 * e); break;
      case 'burial': m.xBur[ci] = por(m.xBur[ci], 0.36 * e); break;
      case 'vector': m.xVec[ci] = por(m.xVec[ci], 0.35 * e); break;
      case 'ring':
        if (m.vax.ready && m.vax.stock > 200) { m.xRing[ci] = por(m.xRing[ci], m.vax.ve * 0.28 * e); ringUse += 60 + 120 * m.r7[ci]; }
        break;
      case 'comms': m.xComms[ci] = por(m.xComms[ci], 0.6 * e); break;
      default: break;
    }
  }
  if (ringUse > 0) m.vax.stock = Math.max(0, m.vax.stock - Math.min(ringUse, m.vax.stock * 0.2));
  g.asc = 0.04 * s.sentinel + 0.05 * s.labnet + 0.015 * s.wastewater + state.gAscTech;
  g.delay = 0.5 * s.labnet + 0.4 * s.sentinel + state.gDelayTech;
  if (state.gen) applyGenomicsX(state, m, g);
  g.seq = s.genomics; g.ww = s.wastewater; g.border = s.border; g.ebs = s.ebs; g.rumor = s.rumor;
  g.pheic = state.pheic.declared >= 0 && state.pheic.ended < 0 ? 1 : 0;
  g.coop = (0.6 + 0.7 * state.meters.sol) * DIFFICULTIES[state.config.difficulty].coop;
  if (m.vax.ready && state.vaxBaseVe > 0) m.vax.ve = state.vaxBaseVe * (1 - 0.7 * state.vaxEscape);
}

export function travelDays(state, world, from, to) {
  if (from === to) return 1;
  return Math.max(1, 1 + Math.round(distanceKm(world, from, to) / 6500) - (state.mods.teamSpeed || 0));
}

export function stepTeams(state, world) {
  for (const t of state.teams) {
    if (t.st === 'transit' && state.day >= t.eta) {
      t.st = 'active'; t.since = state.day;
      emit(state, { type: 'team', key: 'sim.news.team_arrived', params: { team: t.id, country: countryParam(world, t.ci), task: '@sim.task.' + t.task + '.name' }, ci: t.ci, team: t.id, sev: 'info' });
      if (state.detect.chk.team < 0 && state.main.rc[t.ci] > 0) state.detect.chk.team = state.day;
      if (t.task === 'investigate' && state.main.con[t.ci]) {
        state.main.con[t.ci] = 0; state.main.conX[t.ci] = state.day;
        emit(state, { type: 'news', key: 'sim.news.coverup_found', params: { country: countryParam(world, t.ci) }, ci: t.ci, sev: 'warn' });
      }
      for (const sg of state.signals) if (sg.ci === t.ci && (sg.st === 'new' || sg.st === 'verifying') && t.task === 'investigate') resolveSignal(state, world, sg);
    } else if (t.st === 'returning' && state.day >= t.eta) { t.st = 'idle'; t.ci = state.hqCi; t.task = null; }
    if (t.st === 'active') state.res.funds -= 0.1;
  }
  for (let i = state.builds.length - 1; i >= 0; i--) {
    const b = state.builds[i];
    if (state.day < b.until) continue;
    state.builds.splice(i, 1);
    state.surv[b.id] = b.level;
    const nameKey = b.id === 'rumor' ? 'sim.action.comms.rumor.name' : SURV_PROGRAMS.find((p) => p.id === b.id).nameKey;
    emit(state, { type: 'milestone', key: 'sim.news.program_ready', params: { program: '@' + nameKey, level: b.level }, sev: 'good' });
  }
}

// ---------------------------------------------------------------------------------------------- signals & detection
export function resolveSignal(state, world, sg) {
  const m = state.main;
  state.stats.signalsVerified++;
  if (sg.real) {
    sg.st = 'confirmed';
    state.stats.signalsConfirmed++;
    emit(state, { type: 'alert', key: 'sim.news.signal_confirmed', params: { country: countryParam(world, sg.ci) }, ci: sg.ci, sev: 'warn', signal: sg.id });
    if (m.detDay < 0) m.detDay = state.day;
    if (m.det[sg.ci] < 0) { m.det[sg.ci] = state.day; if (m.rc[sg.ci] === 0) { const c = Math.max(1, Math.min(m.pq[sg.ci] || 1, 5)); m.rc[sg.ci] += c; m.pq[sg.ci] = Math.max(0, m.pq[sg.ci] - c); } }
    state.grants.push({ k: 'asc', ci: sg.ci, until: state.day + 45 });
    state.meters.cred = clamp01(state.meters.cred + 0.01);
  } else {
    sg.st = 'dismissed';
    emit(state, { type: 'news', key: 'sim.news.signal_false', params: { country: countryParam(world, sg.ci) }, ci: sg.ci, sev: 'info', signal: sg.id });
  }
}

export function stepSignals(state, world, env) {
  const m = state.main, n = env.wc.n, tb = env.tb, sc = state.path, rng = state.rng, day = state.day;
  const ebs = state.surv.ebs, ww = state.surv.wastewater;
  const has = new Set();
  for (let i = state.signals.length - 1; i >= 0; i--) {
    const sg = state.signals[i];
    if (sg.st === 'verifying' && day >= sg.eta) resolveSignal(state, world, sg);
    if (sg.st === 'new' && day >= sg.until) { sg.st = 'expired'; if (sg.real) state.stats.signalsMissed++; }
    if (sg.st === 'new' || sg.st === 'verifying') has.add(sg.ci);
    else if (day - sg.day > 60) state.signals.splice(i, 1);
  }
  const sevF = Math.min(1, sc.hosp * 3 + 0.1) * tb.visible;
  let live = 0; for (const sg of state.signals) if (sg.st === 'new') live++;
  for (let i = 0; i < n && live < 6; i++) {
    if (m.det[i] >= 0 || has.has(i)) continue;
    const act = m.t7[i]; if (act < 0.2) continue;
    const tr = world.countries[i].transp ?? 0.6;
    const p = Math.min(0.5, (0.012 + 0.035 * ebs + 0.015 * ww) * state.mods.signal * Math.log2(1 + act * sevF * 4) * (0.4 + 0.6 * tr));
    if (rnd(rng) < p) { pushSignal(state, world, i, true, ww > 0 && rnd(rng) < 0.3 ? 'ww' : rnd(rng) < 0.5 ? 'cluster' : 'rumor', clamp01(0.3 + 0.12 * Math.log10(1 + act * 10) + 0.1 * ebs)); live++; }
  }
  // noise: unrelated clusters, hoaxes, seasonal bumps
  if (live < 6 && rnd(rng) < 0.02 * (1 - 0.22 * ebs) * (m.detDay >= 0 ? 1.4 : 1)) {
    const ci = rndWeighted(rng, env.wc.pop);
    if (ci >= 0 && m.det[ci] < 0 && !has.has(ci)) pushSignal(state, world, ci, m.t7[ci] > 0.2, rnd(rng) < 0.5 ? 'rumor' : 'media', clamp01(0.15 + 0.3 * rnd(rng)));
  }
  // --- 7-1-7 bookkeeping
  const d = state.detect;
  if (d.detectDay < 0 && m.detDay < 0 && state.era && state.era.detectDay !== undefined && day >= state.era.detectDay) { m.detDay = day; if (state.shadow.detDay < 0) state.shadow.detDay = day; }   // since round 4: a scripted recognition date
  if (d.detectDay < 0 && m.detDay >= 0) {
    d.detectDay = day; d.originSeen = firstDetected(m, n);
    const oc = d.originSeen >= 0 ? d.originSeen : m.origin;
    emit(state, { type: 'alert', key: 'sim.news.outbreak_detected', params: { country: countryParam(world, oc), syndrome: '@' + sc.syndromeKey }, ci: oc, sev: 'critical', cine: 'detection' });
    logT(state, 'detected', { ci: oc });
    const tr = world.countries[oc].transp ?? 0.6;
    d.notifyDue = day + (m.con[oc] ? 999 : Math.round((1 - tr) * 4));
  }
  if (d.detectDay >= 0 && d.notifyDay < 0) {
    const oc = d.originSeen >= 0 ? d.originSeen : m.origin;
    if (m.con[oc]) d.notifyDue = 999999; else if (d.notifyDue > day + 10) d.notifyDue = day + 1;
    if (day >= d.notifyDue) {
      d.notifyDay = day;
      if (!(state.nat && state.nat.hm[oc])) emit(state, { type: 'news', key: 'sim.news.ihr_notified', params: { country: countryParam(world, oc) }, ci: oc, sev: 'info' });
    }
  }
  if (d.detectDay >= 0 && d.respondDay < 0) {
    const c = d.chk; let k = 0;
    if (c.team >= 0) k++; if (c.lab >= 0) k++; if (c.comms >= 0) k++; if (c.coord >= 0) k++;
    if (k >= 3) { d.respondDay = day; emit(state, { type: 'milestone', key: 'sim.news.early_response_complete', params: { days: day - d.detectDay }, sev: 'good' }); }
  }
}

function firstDetected(m, n) { let best = -1; for (let i = 0; i < n; i++) if (m.det[i] >= 0 && (best < 0 || m.rc[i] > m.rc[best])) best = i; return best; }

function pushSignal(state, world, ci, real, kind, str) {
  const sg = { id: state.nextSignal++, day: state.day, ci, kind, str: Math.round(str * 100) / 100, real: real ? 1 : 0, st: 'new', until: state.day + 14, eta: -1 };
  state.signals.push(sg);
  if (state.detect.signalDay < 0 && real) state.detect.signalDay = state.day;
  emit(state, { type: 'signal', key: 'sim.signal.' + kind, params: { country: countryParam(world, ci) }, ci, sev: 'info', signal: sg.id, strength: sg.str });
}

// ---------------------------------------------------------------------------------------------- knowledge
export function stepKnowledge(state, world) {
  const kn = state.know, m = state.main, sc = state.path, s = state.surv;
  if (state.detect.detectDay < 0) return;
  let inv = 0, trc = 0;
  for (const t of state.teams) if (t.st === 'active' && m.rc[t.ci] > 0) { if (t.task === 'investigate') inv++; else if (t.task === 'trace') trc++; }
  inv = Math.min(3, inv) * state.mods.investigate;
  if (!kn.identified) {
    kn.idProg += (1 + 0.5 * s.labnet + 0.4 * s.genomics + 1.5 * Math.min(1, inv) + (kn.seq >= 0 ? 2 : 0)) / (sc.novel ? 16 : 8);
    if (kn.idProg >= 1) identify(state, world);
  }
  const base = 0.0035 * Math.log10(1 + m.tot.rep) * (1 + 0.3 * s.sentinel + 0.3 * s.labnet) * state.mods.knowledge * (kn.identified ? 1.3 : 0.6);
  kn.r0 = Math.min(1, kn.r0 + base * (1 + 0.4 * trc + 0.2 * s.wastewater));
  kn.inc = Math.min(1, kn.inc + base * (1 + 0.8 * trc + 0.4 * inv));
  kn.cfr = Math.min(1, kn.cfr + 0.004 * Math.log10(1 + m.tot.repD) * (1 + 0.3 * s.sentinel + (state.flags.sero ? 1 : 0)) * state.mods.knowledge);
  const before = kn.routes;
  kn.routes = Math.min(1, kn.routes + base * (0.8 + 1.2 * inv));
  if (before < 0.6 && kn.routes >= 0.6) {
    m.known = 1;
    emit(state, { type: 'milestone', key: 'sim.news.routes_established', sev: 'good' });
  }
}

function identify(state, world) {
  const kn = state.know, m = state.main, sc = state.path;
  kn.identified = 1; kn.idDay = state.day;
  if (state.detect.chk.lab < 0) state.detect.chk.lab = state.day;
  if (!sc.novel) { for (const k of ['r0', 'inc', 'cfr', 'routes']) kn[k] = Math.max(kn[k], 0.85); m.known = 1; }
  else for (const k of ['r0', 'inc', 'cfr', 'routes']) kn[k] = Math.max(kn[k], 0.2);
  if (sc.counter.vax && !m.vax.ready) { m.vax.ready = 1; state.vaxBaseVe = m.vax.ve; if (state.vaxPolicySet) m.vax.policy = state.vaxPolicySet; }
  if (sc.counter.tx && !m.tx.ready) m.tx.ready = 1;
  emit(state, { type: 'milestone', key: sc.novel ? 'sim.news.pathogen_identified_novel' : 'sim.news.pathogen_identified', params: { agent: '@' + sc.agentKey, country: countryParam(world, state.detect.originSeen >= 0 ? state.detect.originSeen : m.origin) }, sev: 'critical', cine: 'identified' });
  logT(state, 'identified', {});
}

/** Fog-of-war estimate of a pathogen parameter: biased while knowledge k is low, with a confidence interval. */
export function estimate(state, truth, k, biasKey, digits = 2) {
  const u = Math.pow(1 - k, 1.5), w = (1 - k) * 0.6 * state.mods.ciWidth + 0.03;
  const est = truth * Math.exp((state.know.bias[biasKey] || 0) * u * 0.45);
  const r = (x) => { const mm = 10 ** digits; return Math.round(x * mm) / mm; };
  return { est: r(est), lo: r(est * Math.exp(-w)), hi: r(est * Math.exp(w)), conf: Math.round(k * 100) / 100 };
}

export function rollBiases(rng) { return { r0: rndNorm(rng), inc: rndNorm(rng), cfr: rndNorm(rng), ser: rndNorm(rng) }; }

// ---------------------------------------------------------------------------------------------- resources & meters
export function stepResources(state, world, env) {
  const m = state.main, sh = state.shadow, diff = DIFFICULTIES[state.config.difficulty], me = state.meters, res = state.res;
  const detected = state.detect.detectDay >= 0;
  const gThreat = detected ? clamp01(Math.log10(1 + m.tot.r7 * 7) / 5) : 0;
  const pheic = m.g.pheic;
  const rate = 1.5 * diff.income * state.mods.donor * (0.35 + 0.9 * me.conf) * (1 + 1.3 * gThreat + 0.5 * pheic) * (0.7 + 0.5 * me.sol)
    * (m.vax.ready && m.vax.policy === 'donor' && state.vaxPolicySet === 'donor' ? 1.25 : 1) * (state.flags.incomeBoost > state.day ? 1.5 : 1) * (state.flags.incomeCut > state.day ? 0.6 : 1);
  res.income = Math.round(rate * 100) / 100;
  res.funds += rate;
  if (res.funds < -50) res.funds = -50;
  res.pc = Math.min(100, res.pc + 0.11 * state.mods.pcRegen * (0.5 + me.conf));

  // --- solidarity (multilateral cooperation)
  let closed = 0; const n = env.wc.n;
  for (let i = 0; i < n; i++) if (m.npi[i * NPI_COUNT + NPI_INDEX.border] >= 2) closed++;
  let dS = 0.001 * (0.58 - me.sol) - 0.002 * Math.max(0, closed / n - 0.2) * me.sol;
  if (m.vax.ready && m.vax.given > 0) dS += m.vax.policy === 'donor' ? -0.0016 : m.vax.policy === 'equity' ? 0.0012 : 0.0003;
  if (pheic) dS += 0.0004;
  me.sol = clamp01(me.sol + dS);

  // --- commander confidence (mandate)
  state.dTrue7 += (m.tot.newD - state.dTrue7) / 7;
  if (detected) {
    const perceived = m.tot.d7 + 0.3 * Math.max(0, state.dTrue7 - m.tot.d7);
    const sev = clamp(Math.log10(1 + perceived) / Math.log10(1 + state.path.deathRef), 0, 1.3);
    const saved = sh.tot.dead > 200 ? clamp(1 - m.tot.dead / sh.tot.dead, -0.5, 1) : 0;
    state.savedFrac = saved;
    let d = -0.0034 * diff.confLoss * sev * Math.max(0.05, 1 - Math.max(0, saved)) * (saved < 0 ? 1 - saved : 1);
    d -= 0.006 * Math.max(0, sh.econ - 0.03 - m.econ) + 0.002 * Math.max(0, 0.8 - m.econ) + 0.004 * Math.max(0, 0.42 - m.trust) + 0.0015 * m.infodemic * diff.confLoss;
    if (sev < 0.25 && me.conf < 0.75) d += 0.0012;
    if (state.day - state.lastActionDay > 25 && m.tot.act > 50) d -= 0.0016 * diff.confLoss;
    if (m.tot.overload > 0) d -= 0.0004 * Math.min(10, m.tot.overload) * diff.confLoss;
    me.conf = clamp01(me.conf + d);
    me.cred = clamp01(me.cred + 0.0004 * (0.6 - me.cred));
  }
  // --- vaccine escape by circulating variants (prevalence-weighted)
  let tot = 0, esc = 0;
  for (const st of m.strains) { tot += st.tot; esc += st.tot * st.esc; }
  state.vaxEscape = tot > 0 ? esc / tot : 0;
  // --- true Rt proxy (for truth/history only)
  const cur = m.tot.t7, prev = state.prevT7;
  if (cur > 5 && prev > 5) { const r = Math.log(cur / prev); state.rtTrue += (clamp(1 + r * state.path.serial, 0, 12) - state.rtTrue) * 0.15; }
  else if (cur <= 5) state.rtTrue += (0 - state.rtTrue) * 0.05;
  state.prevT7 = cur;
  // --- trajectory statistics for endings
  const st = state.stats;
  if (detected) {
    if (m.trust < st.minTrust) st.minTrust = m.trust;
    if (m.econ < st.minEcon) st.minEcon = m.econ;
    if (sh.econ < st.minEconShadow) st.minEconShadow = sh.econ;
    if (me.sol < st.minSol) st.minSol = me.sol;
    if (m.tot.overload > st.peakOverload) st.peakOverload = m.tot.overload;
    st.overloadDays += m.tot.overload;
    if (m.tot.affected > st.maxAffected) st.maxAffected = m.tot.affected;
    if (m.tot.d7 > st.peakD7) st.peakD7 = m.tot.d7;
    if (m.tot.r7 > st.peakR7) st.peakR7 = m.tot.r7;
    st.strDays += m.tot.str; st.daysDetected++;
    if (m.vax.ready) st.policyDays[m.vax.policy] = (st.policyDays[m.vax.policy] || 0) + 1;
    // wave counting on the reported curve (hysteresis)
    if (st.waveUp) { if (m.tot.r7 < st.waveRef * 0.4) { st.waveUp = 0; st.waveRef = m.tot.r7; } else if (m.tot.r7 > st.waveRef) st.waveRef = m.tot.r7; }
    else if (m.tot.r7 > Math.max(30, st.waveRef * 2.2)) { st.waveUp = 1; st.waves++; st.waveRef = m.tot.r7; }
    else if (m.tot.r7 < st.waveRef) st.waveRef = m.tot.r7;
  }
}

/** World progress that happens with or without MYSTIC (applies to both world lines). */
export function stepBaseline(core, sc, isMain, state) {
  if (core.detDay < 0) return;
  const since = core.day - core.detDay, c = sc.counter;
  const eraK = state.era && state.cf ? state.era.health.vaxCap : 1;
  if (!core.dx && since >= 40 && !sc.noDx) core.dx = 1;
  if (!core.known && since >= 50) core.known = 1;
  if (!core.srcCtl && since >= 180) core.srcCtl = 1;
  if (!core.tx.ready && c.txBaseDay != null && since >= Math.max(30, c.txBaseDay)) { core.tx.ready = 1; if (!c.tx) { core.tx.eff = 0.85; } }
  if (!core.vax.ready) {
    if (c.vax && since >= 35) { core.vax.ready = 1; if (isMain) state.vaxBaseVe = core.vax.ve; }
    else if (!c.vax && c.vaxBaseDay != null && core.day >= c.vaxBaseDay) {
      core.vax.ready = 1; core.vax.ve = 0.65; core.vax.rate = 2.5e6 * eraK; core.vax.stock = 2e7 * eraK;   // an era's industry (round 4): 1957 made about a tenth of today's doses
      if (isMain) { state.vaxBaseVe = 0.65; core.vax.rate *= state.vaxRateMul; emit(state, { type: 'news', key: 'sim.news.vaccine_world', sev: 'good' }); }
    }
  } else if (!c.vax && (!isMain || state.cf) && core.day % 30 === 0 && core.vax.rate < 1.2e7 * eraK * eraK) core.vax.rate *= 1.15; // slow commercial scale-up (since round 4 in both world lines: manufacturers do not wait for the player)
}
