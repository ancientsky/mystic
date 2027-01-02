// Fog-of-war view for UI / renderer (reported data, estimates with intervals, knowable facts only) and the
// unfiltered truth for the AAR / debugging.
import { infoView } from './infosec.js';
import { NPI_IDS, NPI_COUNT, SURV_PROGRAMS, DIFFICULTIES } from './catalogs.js';
import { TECH_TREE, techInEra, gameYear, techBlocked, researchSlots, activeResearch, techStartCost } from './tech.js';
import { wcache } from './worldcache.js';
import { clamp, clamp01, calDate } from './util.js';
import { natStage, eraTerms } from './voice.js';
import { estimate, teamStrength } from './player.js';
import { rtFromEmas, mainRoute } from './news.js';
import { describeDecision, authority } from './events.js';
import { CORE_EVENTS } from './events-core.js';
import { ROUTES } from './scenarios.js';
// --- since round 2
import { CORE_ALL } from './corelist.js';
import { nationalView } from './national.js';
import { boardView } from './board.js';
import { contentOf } from './registry.js';
import { reservoirView } from './reservoir.js';
import { genomicsView } from './genomics.js';
import { handoffView } from './handoff.js';
import { counterfactual } from './cf.js';
import { deathLimit } from './endings.js';

/** Is the gap to the no-response line more than chance? (HUD: show a neutral readout when `significant` is false.) */
function cfView(state) {
  const nat = state.nat, c = counterfactual(state, nat ? nat.agg.dead : state.main.tot.dead, nat ? nat.agg.shDead : state.shadow.tot.dead);
  return { verdict: c.verdict, significant: c.significant, readoutKey: c.readoutKey, tolerance: c.tolerance, forked: c.fork >= 0 };
}

const r2 = (x) => Math.round(x * 100) / 100;
const logN = (x, top) => (x <= 0 ? 0 : clamp01(Math.log10(1 + x) / Math.log10(1 + top)));
const VIEW_CACHE = new WeakMap();

function ci3(est, relWidth) { return est == null ? null : { est: r2(est), lo: r2(Math.max(0, est * (1 - relWidth))), hi: r2(est * (1 + relWidth)) }; }

/** Interval width shrinks with case counts and surveillance investment. */
function widthFor(state, count) {
  const s = state.surv;
  return clamp((0.9 / Math.sqrt(1 + count / 8) + 0.12) * state.mods.ciWidth * (1 - 0.08 * s.sentinel - 0.06 * s.wastewater - 0.04 * s.labnet), 0.04, 1.2);
}

function buildPathogen(state) {
  const sc = state.path, kn = state.know;
  if (state.detect.detectDay < 0) return { identified: false, nameKey: null, syndromeKey: null };
  const p = { identified: !!kn.identified, novel: kn.identified ? !!sc.novel : null, nameKey: kn.identified ? sc.agentKey : 'sim.pathogen.unknown', syndromeKey: sc.syndromeKey,
    sequenced: kn.seq >= 0, knowledge: { r0: r2(kn.r0), incubation: r2(kn.inc), cfr: r2(kn.cfr), routes: r2(kn.routes) } };
  p.r0 = kn.r0 > (sc.hidden ? 0.8 : 0.05) ? estimate(state, sc.r0, kn.r0, 'r0') : null;
  if (sc.agentName && kn.identified) p.name = sc.agentName;
  if (sc.syndrome) p.syndrome = sc.syndrome;
  p.incubation = kn.inc > 0.05 ? estimate(state, sc.incub, kn.inc, 'inc', 1) : null;
  p.serial = kn.inc > 0.15 ? estimate(state, sc.serial, kn.inc, 'ser', 1) : null;
  p.ifr = kn.cfr > 0.25 ? estimate(state, sc.ifr, kn.cfr * (state.flags.sero ? 1 : 0.7), 'cfr', 4) : null;
  if (sc.hidden) p.routes = null;                           // the transmission route is the Evidence Board's question, not a research unlock
  else if (kn.routes >= 0.6) { p.routes = {}; for (const r of ROUTES) if (sc.routes[r] > 0) p.routes[r] = Math.round(sc.routes[r] * 20) / 20; p.routesConfirmed = true; }
  else if (kn.routes >= 0.3) { p.routes = { [mainRoute(sc)]: null }; p.routesConfirmed = false; }
  else p.routes = null;
  p.asymptomatic = kn.r0 > 0.5 ? r2(sc.asymp) : null;
  p.countermeasures = kn.identified ? { diagnostics: !!state.main.dx, vaccineLicensed: !!sc.counter.vax, therapeutic: !!state.main.tx.ready } : null;
  return p;
}

function buildCountries(state, world, wc) {
  const m = state.main, n = wc.n, out = new Array(n), s = state.surv, serial = state.path.serial;
  const teamAt = new Array(n).fill(0), sig = new Array(n).fill(0);
  for (const t of state.teams) if (t.st === 'active') teamAt[t.ci]++;
  for (const g of state.signals) if (g.st === 'new' || g.st === 'verifying') sig[g.ci] = Math.max(sig[g.ci], g.str);
  const detected = state.detect.detectDay >= 0, sero = !!state.flags.sero;
  for (let i = 0; i < n; i++) {
    const pop = wc.pop[i], rc = m.rc[i], b = i * NPI_COUNT;
    const known = rc > 0;
    let intel = 0;
    if (known || sig[i]) intel = 1 + (wc.ghs[i] > 0.6 ? 1 : 0) + (teamAt[i] || m.xAsc[i] > 0 ? 1 : 0) + (s.sentinel >= 2 ? 1 : 0);
    else if (s.ebs >= 2 || s.wastewater >= 2) intel = 1;
    if (intel > 3) intel = 3;
    const inc = m.r7[i] * 7e5 / pop;
    const rt = known ? rtFromEmas(m.r7[i], m.r21[i], serial) : null;
    let status = 'none';
    if (state.cn[i] & 64) status = 'cleared';
    else if (known) status = inc > 20 ? 'epidemic' : inc > 1 ? 'outbreak' : (m.r7[i] < m.r21[i] * 0.7 && rc > 20 ? 'declining' : 'cases');
    else if (sig[i]) status = 'rumour';
    const npi = {};
    for (let k = 0; k < NPI_COUNT; k++) npi[NPI_IDS[k]] = m.npi[b + k];
    const atRisk = Math.max(1, pop - m.NS[i]);
    const vaxCov = clamp01(m.vax.doses[i] / atRisk);
    out[i] = {
      id: world.countries[i].id, ci: i, intel, status, authority: authority(state, world, i),
      repCases: rc, repDeaths: m.rd[i], newCases7: Math.round(m.r7[i] * 7), newDeaths7: Math.round(m.d7[i] * 7), incidence: r2(inc),
      trend: !known ? 0 : m.r7[i] > m.r21[i] * 1.15 ? 1 : m.r7[i] < m.r21[i] * 0.85 ? -1 : 0,
      rt: rt == null ? null : ci3(rt, widthFor(state, m.r7[i] * 7) * (intel >= 3 ? 0.7 : 1)),
      hospLoad: intel >= 2 ? r2(m.occ[i]) : null,
      npi, stringency: r2(m.str[i]), posture: m.floorUntil[i] > state.day ? r2(m.floor[i]) : 0, subsidised: m.sub[i] > state.day,
      trust: r2(m.tru[i]), compliance: intel >= 2 ? r2(m.comp[i]) : null, fatigue: intel >= 2 ? r2(m.fat[i]) : null, econ: r2(m.eco[i]),
      infodemic: r2(m.info[i]), alert: r2(m.alert[i]), vaxCoverage: r2(vaxCov), relation: r2(state.rel[i] || 0), teams: teamAt[i],
      attackRate: sero && known ? r2(m.cum[i] / pop) : null,
      layers: {
        infection: detected ? logN(inc, 500) : sig[i] * 0.3, reported: logN(rc * 1e5 / pop, 2e4), deaths: logN(m.rd[i] * 1e6 / pop, 5000),
        immunity: sero ? clamp01((m.V[i] + m.R[i]) / pop) : vaxCov * atRisk / pop, policy: clamp01(m.str[i] * 1.6), trust: m.tru[i], alert: Math.max(m.alert[i], sig[i] * 0.5),
      },
    };
  }
  return out;
}

function buildFlights(state, world, wc, countries) {
  const m = state.main, cand = [];
  for (let i = 0; i < wc.n; i++) {
    if (m.r7[i] <= 0) continue;
    const inc = m.r7[i] / wc.pop[i], air = wc.air[i], open = 1 - (m.npi[i * NPI_COUNT + 9] / 3) * 0.92;
    for (let a = 0; a < air.length; a += 2) { const sc = air[a + 1] * inc * open; if (sc > 1e-7) cand.push([sc, i, air[a], air[a + 1]]); }
  }
  cand.sort((x, y) => y[0] - x[0]);
  const top = cand.slice(0, 24), mx = top.length ? top[0][0] : 1;
  return top.map(([sc, i, j, trav]) => ({ id: countries[i].id + '-' + countries[j].id, fromId: countries[i].id, toId: countries[j].id,
    from: [world.countries[i].lat, world.countries[i].lon], to: [world.countries[j].lat, world.countries[j].lon], load: clamp01(Math.log10(1 + trav) / 5), infected: clamp01(Math.sqrt(sc / mx)) }));
}

function buildTech(state) {
  const out = {};
  for (const t of TECH_TREE) {
    const rs = state.tech[t.id], blocked = techBlocked(state, t);
    if ((blocked === 'sim.reason.not_applicable' || !techInEra(state, t.id)) && !rs) continue;   // round 6: nothing the year cannot have
    let need = rs?.need || (t.stages ? t.stages[rs?.stage || 0].days : t.days);
    out[t.id] = { id: t.id, branch: t.branch, nameKey: t.nameKey, descKey: t.descKey, status: rs ? rs.st : (blocked ? 'locked' : 'available'), reason: blocked || undefined,
      progress: rs && rs.st === 'active' ? r2(clamp01(rs.p / need)) : rs?.st === 'done' ? 1 : 0, daysLeft: rs && rs.st === 'active' ? Math.max(1, Math.ceil((need - rs.p) / Math.max(0.1, state.mods.rdSpeed * (rs.boost ? 1.5 : 1)))) : null,
      stage: t.stages ? (rs ? t.stages[Math.min(rs.stage, t.stages.length - 1)].id : t.stages[0].id) : null, stageIndex: rs?.stage || 0, stages: t.stages ? t.stages.map((x) => x.id) : null,
      boosted: !!rs?.boost, cost: techStartCost(state, t), totalCost: t.cost, days: t.days, requires: t.requires, timesDone: rs?.n || 0 };
  }
  return out;
}

/** Fog-of-war filtered snapshot. Cached until the state changes. */
export function getView(state, world, opts) {
  if (opts && opts.debug) { const v = { ...getView(state, world) }; if (state.board) v.board = boardView(state, true); return v; }   // since round 3: evidence weights only on request
  const stamp = state.day + ':' + state.seq + ':' + state.stats.actions + ':' + state.stats.decisions + ':' + state.pendingDecisions.length + ':' + (contentOf(state).empty ? 0 : 1);
  const hit = VIEW_CACHE.get(state);
  if (hit && hit.stamp === stamp) return hit.view;
  const wc = wcache(world), m = state.main, sc = state.path, d = state.detect, me = state.meters, kn = state.know;
  const detected = d.detectDay >= 0;
  const countries = buildCountries(state, world, wc);
  const rtG = detected ? rtFromEmas(m.tot.r7, state.r21 || 0, sc.serial) : null;
  const wG = widthFor(state, m.tot.r7 * 7);
  let cfr = null;
  if (m.tot.rep >= 20) { const raw = m.tot.repD / m.tot.rep; const w = clamp(1.5 / Math.sqrt(1 + m.tot.repD) + 0.1, 0.08, 1); cfr = { est: Math.round(raw * 1e4) / 1e4, lo: Math.round(raw * (1 - w) * 1e4) / 1e4, hi: Math.round(Math.min(1, raw * (1 + w)) * 1e4) / 1e4 }; }
  let doubling = null;
  if (rtG != null && state.r21 > 0.05) { const ratio = Math.min(2.6, m.tot.r7 / state.r21), g = (ratio - 1) / (21 - 7 * ratio); if (Math.abs(g) > 0.003) { const t = Math.LN2 / g; doubling = { est: r2(clamp(t, -999, 999)), lo: r2(clamp(t * (1 - wG * 0.6), -999, 999)), hi: r2(clamp(t * (1 + wG * 0.6), -999, 999)) }; } }
  const savedTrue = state.shadow.tot.dead - m.tot.dead, kS = clamp01(0.25 + 0.5 * kn.cfr + 0.08 * state.surv.sentinel);
  const savedEst = savedTrue * Math.exp((kn.bias.ser || 0) * 0.25 * (1 - kS));
  const sig2 = (x) => { if (!x) return 0; const p = 10 ** Math.max(0, Math.floor(Math.log10(Math.abs(x))) - 1); return Math.round(x / p) * p; };
  const phase = state.ended ? 'ended' : !detected ? (state.signals.some((g) => g.st === 'new' || g.st === 'verifying') ? 'signals' : 'silent') : !kn.identified ? 'investigation' : m.tot.affected >= 12 ? 'pandemic' : 'response';
  const strains = m.strains.filter((s) => s.id === 0 || s.det).map((s) => ({ id: s.id, parent: s.parent, detectedDay: s.detDay, country: world.countries[s.ci]?.id || null,
    transmissibility: s.id === 0 ? 1 : (state.surv.genomics >= 2 || state.day - s.detDay > 30 ? r2(s.tr) : null), immuneEscape: s.id === 0 ? 0 : (state.day - s.detDay > 20 ? r2(s.esc) : null), severity: s.id === 0 ? 1 : (state.day - s.detDay > 40 ? r2(s.sev) : null) }));
  const hist = state.hist;
  const view = {
    day: state.day, startISO: state.config.startISO, phase, phaseKey: state.nat && !state.ended ? 'sim.nat.stage.' + natStage(state.nat) : 'sim.phase.' + phase, mode: state.config.mode || 'global', ended: state.ended ? { ...state.ended } : null, blocked: state.pendingDecisions.length > 0,
    scenario: sc.custom
      ? { id: sc.hidden ? (sc.publicId || 'unknown') : sc.id, nameKey: sc.nameKey, name: sc.name || null, custom: true, hidden: !!sc.hidden, difficulty: state.config.difficulty, doctrine: state.config.doctrine }
      : { id: state.config.scenarioId, nameKey: kn.identified || !sc.novel || state.config.scenarioId !== 'diseasex' ? `sim.sc.${state.config.scenarioId}.name` : 'sim.sc.diseasex.name', difficulty: state.config.difficulty, doctrine: state.config.doctrine },
    resources: { funds: Math.round(state.res.funds * 10) / 10, income: state.res.income, pc: Math.round(state.res.pc * 10) / 10, teamsTotal: state.teams.length, teamsIdle: state.teams.filter((t) => t.st === 'idle').length,
      researchSlots: researchSlots(state), researchActive: activeResearch(state).length },
    meters: { trust: r2(m.trust), economy: r2(m.econ), confidence: r2(me.conf), infodemic: r2(m.infodemic), credibility: r2(me.cred), solidarity: r2(me.sol) },
    pathogen: buildPathogen(state),
    global: {
      detected, repCases: m.tot.rep, repDeaths: m.tot.repD, newCases: m.tot.newRep, newDeaths: m.tot.newRepD, newCases7: Math.round(m.tot.r7 * 7), newDeaths7: Math.round(m.tot.d7 * 7),
      countriesAffected: m.tot.affected, rt: rtG == null ? null : ci3(rtG, wG), cfr, doubling, stringency: r2(m.tot.str),
      hospitalsOverloaded: countries.reduce((a, c) => a + (c.hospLoad != null && c.hospLoad > 0.95 ? 1 : 0), 0),
      vaccine: { ready: !!m.vax.ready, efficacy: m.vax.ready ? r2(m.vax.ve) : null, coverage: Math.round(m.tot.vaxed * 1000) / 1000, dosesPerDay: Math.round(m.vax.ready ? m.vax.rate : 0), stock: Math.round(m.vax.stock), policy: state.vaxPolicySet || m.vax.policy, coldChain: r2(m.vax.cold), escape: r2(state.vaxEscape) },
      therapeutic: { ready: !!m.tx.ready, mortalityReduction: m.tx.ready ? r2(1 - m.tx.eff) : null },
      livesSaved: detected && state.shadow.tot.dead > 50 ? { est: sig2(savedEst), lo: sig2(savedEst * (1 - 0.5 * (1 - kS)) - Math.abs(savedEst) * 0.05), hi: sig2(savedEst * (1 + 0.5 * (1 - kS)) + Math.abs(savedEst) * 0.05) } : null,
      pheic: { committeeDay: state.pheic.committee, declaredDay: state.pheic.declared, endedDay: state.pheic.ended, active: !!m.g.pheic }, travelAdvisory: state.flags.travelAdv || 0,
    },
    surveillance: Object.fromEntries([...SURV_PROGRAMS.map((p) => p.id), 'rumor'].map((id) => [id, { level: state.surv[id], building: state.builds.find((b) => b.id === id)?.until ?? null }])),
    countries,
    signals: state.signals.filter((g) => g.st !== 'expired' || state.day - g.day < 20).map((g) => ({ id: g.id, day: g.day, country: world.countries[g.ci].id, ci: g.ci, kind: g.kind, key: 'sim.signal.' + g.kind, strength: g.str, status: g.st, expires: g.until, eta: g.st === 'verifying' ? g.eta : null })),
    teams: state.teams.map((t) => ({ id: t.id, status: t.st, country: world.countries[t.ci].id, ci: t.ci, task: t.task, eta: t.st === 'transit' || t.st === 'returning' ? t.eta : null, from: world.countries[t.from]?.id ?? null,
      effectiveness: t.st === 'active' ? r2(Math.min(1, teamStrength(state, t.ci, t.since))) : null, lat: world.countries[t.ci].lat, lon: world.countries[t.ci].lon })),
    hq: { country: world.countries[state.hqCi].id, lat: world.countries[state.hqCi].lat, lon: world.countries[state.hqCi].lon },
    grants: state.grants.map((g) => ({ kind: g.k, country: world.countries[g.ci].id, until: g.until })),
    tech: buildTech(state),
    strains,
    objectives: state.objectives.active.map((o) => ({ id: o.id, tpl: o.tpl, titleKey: o.titleKey, descKey: o.descKey, country: o.ci >= 0 ? world.countries[o.ci].id : null, daysLeft: o.deadline - state.day, deadline: o.deadline,
      params: { ...(o.params || {}), days: o.deadline - o.start, ...(o.ci >= 0 ? { country: world.countries[o.ci].name } : {}) }, reward: o.reward })),
    objectivesDone: state.objectives.done, objectivesFailed: state.objectives.failed,
    pendingDecisions: state.pendingDecisions.map((x) => describeDecision(state, world, x, CORE_ALL)),
    sevenOneSeven: { detected: d.detectDay >= 0 ? d.detectDay : null, notified: d.notifyDay >= 0 ? d.notifyDay : null, responded: d.respondDay >= 0 ? d.respondDay : null,
      checklist: { team: d.chk.team >= 0, lab: d.chk.lab >= 0, comms: d.chk.comms >= 0, coord: d.chk.coord >= 0 }, notifyDays: d.notifyDay >= 0 ? d.notifyDay - d.detectDay : null, respondDays: d.respondDay >= 0 ? d.respondDay - d.detectDay : null },
    flights: detected ? buildFlights(state, world, wc, countries) : [],
    hotspots: countries.filter((c) => c.status === 'epidemic' || c.status === 'outbreak' || c.status === 'cases' || c.status === 'rumour' || c.status === 'cleared').sort((a, b) => b.newCases7 - a.newCases7).slice(0, 40)
      .map((c) => ({ id: c.id, lat: world.countries[c.ci].lat, lon: world.countries[c.ci].lon, intensity: c.layers.infection, kind: c.status === 'cleared' ? 'contained' : c.status === 'rumour' || c.status === 'cases' ? 'cluster' : 'outbreak' })),
    history: { days: hist.d, width: hist.w, repCases: hist.rep, repDeaths: hist.repD, stringency: hist.str, trust: hist.tru, economy: hist.eco, confidence: hist.conf, infodemic: hist.info, vaccinated: hist.vax },
    countryHistory: { stepDays: state.chist.step, series: state.chist.c },
    flags: { ...state.flags },
    limits: { maxDays: state.maxDays || DIFFICULTIES[state.config.difficulty].maxDays, deathLimit: state.era && state.era.replay ? null : deathLimit(state), year: gameYear(state) },
    // since round 2 (null when the feature is not in play)
    national: state.nat ? nationalView(state, world) : null,
    // since round 5 (null when the feature is not in play)
    reservoir: state.rsv ? reservoirView(state, world) : null,
    genomics: state.gen ? genomicsView(state, world) : null,
    handoff: state.handoff ? handoffView(state, world) : null,
    keyMap: state.keyMap ? { ...state.keyMap } : null,
    counterfactual: cfView(state),
    board: state.board ? boardView(state) : null,
    info: state.info ? infoView(state) : null,
    terms: eraTerms(state.era ? state.era.year : calDate(state.config.startISO, state.day).year),
    era: state.era ? { year: state.era.year, label: state.era.label || null, techDenied: state.era.tech.deny.slice(), actionsDenied: state.era.actions.deny.slice(), surveillanceMax: { ...state.era.survMax },
      travel: { ...state.era.travel }, info: { ...state.era.info }, health: { ...state.era.health }, historicalOutcome: state.era.historicalOutcome, replayUntil: state.era.replay || null, censures: { ...(state.stats.censure || {}) }, beatsFired: Object.keys(state.eraBeats || {}) } : null,
    customMeters: state.mdefs ? state.mdefs.map((d) => ({ id: d.id, value: Math.round(state.flags[d.flag] ?? d.init), good: d.good, flag: d.flag, name: d.name || null, nameKey: d.nameKey || null })) : null,
    calendar: state.calNow ? { month: state.calNow.month, year: state.calNow.year, festivals: Object.keys(state.calNow.fest), mobility: state.calNow.mob } : null,
    content: state.content ? { hash: state.content.hash, attached: !contentOf(state).empty } : null,
  };
  VIEW_CACHE.set(state, { stamp, view });
  return view;
}

/** Unfiltered ground truth (AAR / debug / tests). */
export function getTruth(state, world) {
  const m = state.main, sh = state.shadow, wc = wcache(world);
  return {
    day: state.day, scenario: state.path, origin: world.countries[m.origin].id, emergeDay: state.detect.emergeDay,
    totals: { ...m.tot }, shadowTotals: { ...sh.tot }, rt: state.rtTrue, savedFrac: state.savedFrac || 0, livesSaved: sh.tot.dead - m.tot.dead,
    strains: m.strains.map((s) => ({ ...s })),
    countries: world.countries.map((c, i) => {
      let e = 0, inf = 0; for (let k = 0; k < m.strains.length; k++) { e += m.E[k][i]; inf += m.I[k][i]; }
      return { id: c.id, S: m.S[i], E: e, I: inf, H: m.H[i] + m.Hd[i], R: m.R[i], V: m.V[i], D: m.D[i], cumInfections: m.cum[i], ascertainment: m.asc[i], concealing: !!m.con[i], hospLoad: m.occ[i], atRisk: wc.pop[i] - m.NS[i], shadowDeaths: sh.D[i], shadowInfections: sh.cum[i] };
    }),
    history: state.hist,
    signals: state.signals.map((g) => ({ ...g })),
  };
}
