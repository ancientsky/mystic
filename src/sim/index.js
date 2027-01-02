// MYSTIC simulation engine — public API (see docs/SIM_API.md). Pure JS, deterministic, no DOM, no Date, no Math.random.
import { revealBoard as revealBoardImpl } from './board.js';
import { rngSeed, rndPick, rndInt } from './rng.js';
import { SCENARIOS, resolveScenario } from './scenarios.js';
import { DOCTRINES, DIFFICULTIES, PERKS, NPIS, SURV_PROGRAMS, POSTURES, TEAM_TASKS, VAX_POLICIES, buildMods } from './catalogs.js';
import { wcache, scTables, isoDayOfYear } from './worldcache.js';
import { createCore, stepCore, corePopulation } from './core.js';
import { stepSociety } from './gov.js';
import { TECH_TREE, stepResearch, grantTech } from './tech.js';
import { ACTION_CATALOG, applyAction as applyActionImpl, listActions as listActionsImpl, previewAction as previewImpl } from './actions.js';
import { recomputeEffects, stepTeams, stepSignals, stepKnowledge, stepResources, stepBaseline, rollBiases } from './player.js';
import { stepNews, newHistory, recordHistory } from './news.js';
import { stepObjectives, OBJECTIVE_IDS } from './objectives.js';
import { stepEvents, noteReason, resolveDecision as resolveImpl, validateEventDef, evalCondition, authority,
  EVENT_GLOBAL_VARS, EVENT_TARGET_VARS, EVENT_WRITE_GLOBAL, EVENT_WRITE_TARGET, EVENT_EFFECT_OPS } from './events.js';
import { CORE_EVENTS } from './events-core.js';
import { checkEnd, summarize as summarizeImpl, classifyEnding, ENDINGS, INFO_ENDINGS, CODAS, MEDAL_IDS } from './endings.js';
import { getView, getTruth } from './view.js';
import { serialize, deserialize as deserializeImpl, SAVE_VERSION } from './save.js';
import { emit, logT, clamp } from './util.js';
import { unforked, forkShadow, stepCf, counterfactual } from './cf.js';
import { calibrate, HISTORY_CALIBRATION } from './calibration.js';
export { HISTORY_CALIBRATION };
export { ERA_TERMS, eraTerms, NAT_STAGES, OVERSEAS_KEYS, OVERSEAS_GAP } from './voice.js';
// --- since round 2
import { validateInfoConfig, initInfo, stepInfo, openIncident, INFO_ACTIONS, FEED_ROLES, INCIDENT_KINDS, INTEGRITY_EVENTS, NARRATIVE_KEYS, STATEMENT_STANCES, PHANTOM_MODES, ASSESSED, FEED_DEFAULT_ROLE } from './infosec.js';
import { validateActionDef, validateEndingDef, validateObjectiveDef, validateEraDef, validateScenarioDef, validateCalendar, validateMeters } from './defs.js';
import { composeNationalWorld, createNational, stepNational, stepCalendar, NAT_METER_DEFAULTS, ALERT_PRESETS, BORDER_TIERS, BRIEF_STANCES, VAX_SOURCES, PHASE_IDS, addMeter } from './national.js';
import { NATIONAL_ACTIONS, NATIONAL_ENDINGS, NATIONAL_OBJECTIVES, NATIONAL_EVENTS, NATIONAL_CORE_EVENTS, stepNationalFlags } from './national-core.js';
import { CORE_ALL } from './corelist.js';
import { buildX, eraX, stepEra, prePulses } from './xmods.js';
import { validateBoardDef, createBoard, stepBoard, BOARD_ACTIONS, TOOL_MECHANISMS, BOARD_DEFAULT_RULES } from './board.js';
import { buildContent, attachContent as attachImpl, contentStatus } from './content.js';
import { setContent } from './registry.js';
import { stepMilestones, MILESTONE_IDS, ANOMALY_IDS } from './milestones.js';
import { resolveNode, PROCESS_KINDS } from './process.js';
import { contentOf } from './registry.js';
import { validateCondition, validateEffects, EVENT_HOME_VARS, EVENT_NAT_VARS, EVENT_WORLD_VARS, EVENT_CAL_VARS, EVENT_NAT_KEYS, EVENT_SIM_HOOKS, EVENT_TEXT_PARAMS, HOOKS, FUNDS_FLOOR } from './events.js';
import { withVars, fireNow, applyEffectsFrom, pace } from './events.js';

export { SCENARIOS, DOCTRINES, DIFFICULTIES, PERKS, ACTION_CATALOG, TECH_TREE, NPIS, SURV_PROGRAMS, POSTURES, TEAM_TASKS, VAX_POLICIES,
  noteReason, ENDINGS, INFO_ENDINGS, CODAS, MEDAL_IDS, OBJECTIVE_IDS, CORE_EVENTS, EVENT_GLOBAL_VARS, EVENT_TARGET_VARS, EVENT_WRITE_GLOBAL, EVENT_WRITE_TARGET, EVENT_EFFECT_OPS,
  validateEventDef, evalCondition, authority, classifyEnding, getView, getTruth, serialize, SAVE_VERSION, corePopulation,
  // since round 2
  validateInfoConfig, openIncident, INFO_ACTIONS, FEED_ROLES, INCIDENT_KINDS, INTEGRITY_EVENTS, NARRATIVE_KEYS, STATEMENT_STANCES, PHANTOM_MODES, ASSESSED, FEED_DEFAULT_ROLE,
  composeNationalWorld, validateActionDef, validateEndingDef, validateObjectiveDef, validateEraDef, validateScenarioDef, validateCalendar, validateMeters, validateBoardDef,
  validateCondition, validateEffects, NATIONAL_ACTIONS, NATIONAL_ENDINGS, NATIONAL_OBJECTIVES, NATIONAL_EVENTS, NATIONAL_CORE_EVENTS, NAT_METER_DEFAULTS, ALERT_PRESETS, BORDER_TIERS,
  BRIEF_STANCES, VAX_SOURCES, PHASE_IDS, BOARD_ACTIONS, TOOL_MECHANISMS, BOARD_DEFAULT_RULES, MILESTONE_IDS, PROCESS_KINDS, contentStatus,
  EVENT_HOME_VARS, EVENT_NAT_VARS, EVENT_WORLD_VARS, EVENT_CAL_VARS, EVENT_NAT_KEYS, EVENT_SIM_HOOKS, EVENT_TEXT_PARAMS, ANOMALY_IDS, FUNDS_FLOOR };

const ENV = new WeakMap();
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const BAD = new Set(['__proto__', 'constructor', 'prototype']);
import { hasReservoir, newReservoir, stepReservoir, reservoirView, reservoirSummary, RESERVOIR_ACTIONS, RSV_LEVERS, RSV_HOSTS } from './reservoir.js';
import { newGenomics, stepGenomics, genomicsSummary, GENOMICS_ACTIONS, GEN_CALLS, GEN_SOURCES, CLOCKS, clockFor } from './genomics.js';
import { GOVERNANCE, GOVERNANCE_IDS } from './governance.js';
import { composeFocusWorld, validateFocusDef, validateKeyMap, withCountry, HUB_KINDS } from './focus.js';
import { exportHandoff as exportHandoffRaw, validateHandoff, planArrivals, seedWorldFrom, initHandoff, stepHandoff, HANDOFF_FORMAT, HANDOFF_VERSION, ROUTE_KINDS, ENTRY_KINDS, UNKNOWNS } from './handoff.js';
const RESERVED_ACTIONS = [...ACTION_CATALOG, ...NATIONAL_ACTIONS, ...BOARD_ACTIONS, ...RESERVOIR_ACTIONS, ...GENOMICS_ACTIONS].map((a) => a.id);
const badConfig = (details) => { const e = new Error('sim.error.bad_config'); e.details = details; return e; };
/** Per-node flag (1 = the player holds direct authority there); null in global mode. */
function directNodes(state, world) {
  if ((state.config.mode || 'global') !== 'national') return null;
  return world.countries.map((_, i) => (authority(state, world, i) === 'direct' ? 1 : 0));
}
function envOf(state, world) {
  let e = ENV.get(state);
  if (e && e.world === world) return e;
  const diff = DIFFICULTIES[state.config.difficulty];
  e = { world, sc: state.path, wc: wcache(world), tb: scTables(state.path), doy0: isoDayOfYear(state.config.startISO), r0Mult: diff.r0, mutMult: diff.mut };
  e.direct = directNodes(state, world);
  e.own = state.nat ? state.nat.hm : null;
  ENV.set(state, e);
  return e;
}

/** config.start: scenario-specific opening (all optional). Returns a normalised copy or throws bad_config. */
function normStart(st) {
  if (st === undefined || st === null) return null;
  const isNum = (x) => typeof x === 'number' && Number.isFinite(x), e = [];
  if (typeof st !== 'object' || Array.isArray(st)) throw badConfig(['start must be an object']);
  const out = {};
  for (const k of ['funds', 'pc', 'maxDays', 'preDays', 'alert', 'conf', 'cred']) if (st[k] !== undefined) { if (!isNum(st[k]) || st[k] < 0 || st[k] > 1e6) e.push(`start.${k} invalid`); else out[k] = st[k]; }
  for (const k of ['meters', 'surv']) if (st[k] !== undefined) {
    if (typeof st[k] !== 'object' || st[k] === null || Object.keys(st[k]).some((x) => BAD.has(x) || !isNum(st[k][x]))) e.push(`start.${k} must be {id: number}`); else out[k] = { ...st[k] };
  }
  if (st.seeds !== undefined) {
    if (!Array.isArray(st.seeds) || st.seeds.length > 100) e.push('start.seeds must be an array');
    else out.seeds = st.seeds.map((x) => { const node = x && (x.node ?? x.county ?? x.id); if (typeof node !== 'string' || !isNum(x.n) || x.n < 0 || x.n > 1e6) { e.push('start.seeds[] must be {node, n}'); return null; } return { node, n: Math.round(x.n), city: typeof x.city === 'string' ? x.city : undefined }; });
  }
  if (st.abroad !== undefined) { if (st.abroad !== null && typeof st.abroad !== 'string') e.push('start.abroad must be a region id, a node id or null'); else out.abroad = st.abroad; }
  if (st.flags !== undefined) {
    const f = {};
    if (Array.isArray(st.flags)) { for (const k of st.flags) if (typeof k === 'string' && !BAD.has(k)) f[k] = 1; else e.push('start.flags invalid'); }
    else if (st.flags && typeof st.flags === 'object') { for (const k of Object.keys(st.flags)) if (!BAD.has(k) && isNum(st.flags[k])) f[k] = st.flags[k]; else e.push('start.flags invalid'); }
    else e.push('start.flags invalid');
    out.flags = f;
  }
  if (st.phase !== undefined) { const p = typeof st.phase === 'string' ? PHASE_IDS.indexOf(st.phase) : st.phase; if (!Number.isInteger(p) || p < 0 || p > 7) e.push('start.phase invalid'); else out.phase = p; }
  if (st.strategy !== undefined) { if (!['zero', 'none'].includes(st.strategy)) e.push('start.strategy must be zero|none'); else out.strategy = st.strategy; }
  if (e.length) throw badConfig(e);
  return out;
}
function seedInto(core, i, x) {
  x = Math.min(x, Math.max(0, core.S[i] - core.NS[i]));
  if (x > 0) { core.S[i] -= x; core.E[0][i] += x; core.C[0][i] += x; core.cum[i] += x; }
  return x;
}

/**
 * Create a new game. config: { seed, scenarioId, difficulty, doctrine, startISO?, perks?, extraEvents?, mode?, home? } and, since round 2:
 * { scenario?, era?, calendar?, meters?, flagPrefix?, start?, pacing?, board?, extraActions?, extraEndings?, extraObjectives?, nationalCore?, maxDays? }.
 * Throws Error('sim.error.bad_config') (with `.details`) on unknown scenario / difficulty / doctrine or an invalid definition block.
 */
export function createGame(world, config) {
  const cfg = config || {};
  const difficulty = cfg.difficulty || 'officer', doctrine = cfg.doctrine || 'geneva';
  let scenarioId = String(cfg.scenarioId || '');
  if (!world || !Array.isArray(world.countries) || world.countries.length < 2) throw new Error('sim.error.bad_world');
  if (!has(DIFFICULTIES, difficulty) || !has(DOCTRINES, doctrine)) throw badConfig(['unknown difficulty or doctrine']);
  const seed = String(cfg.seed ?? '0').slice(0, 64);
  let path, ho = null;
  if (cfg.handoff !== undefined && cfg.handoff !== null) {   // since round 5: continue an outbreak that was played elsewhere (handoff.js)
    const r = validateHandoff(cfg.handoff); if (!r.ok) throw badConfig(r.errors);
    ho = r.handoff; if (!scenarioId && !ho.pathogen.def) scenarioId = ho.pathogen.scenarioId;
  }
  let scDef = cfg.scenario !== undefined && cfg.scenario !== null ? cfg.scenario : ho && ho.pathogen.def && !cfg.scenarioId ? ho.pathogen.def : null;
  let eraCfg = cfg.era;
  if (scDef && typeof scDef === 'object' && cfg.calibrate !== false) { const c = calibrate(scDef, cfg.era); scDef = c.scenario; eraCfg = c.era; }   // history campaigns: see calibration.js
  // no pathogen at all (a phantom outbreak): scenario 'null' or scenarioId 'null'
  if (scDef === 'null' || (!scDef && scenarioId === 'null')) scDef = { id: 'null', base: 'sarsx', hidden: true, publicId: 'diseasex', absent: true };
  if (cfg.info !== undefined && cfg.info !== null) { const r = validateInfoConfig(cfg.info); if (!r.ok) throw badConfig(r.errors); }
  // shorthand used by the mystery campaign: a hidden parameter override on a stock scenario (+ optional scheduled exposures)
  if (!scDef && (cfg.pathogen !== undefined || cfg.exposures !== undefined || cfg.process !== undefined)) {
    if (cfg.pathogen !== undefined && (typeof cfg.pathogen !== 'object' || cfg.pathogen === null || Array.isArray(cfg.pathogen))) throw badConfig(['pathogen must be an object']);
    scDef = { id: scenarioId + '.x', base: scenarioId, hidden: true, publicId: scenarioId, over: cfg.pathogen || {}, ...(cfg.process && typeof cfg.process === 'object' && !Array.isArray(cfg.process) ? cfg.process : {}) };
    if (typeof cfg.archetype === 'string') scDef.archetype = cfg.archetype;
    if (cfg.truth !== undefined) scDef.truth = cfg.truth;
    if (cfg.tools !== undefined) scDef.tools = cfg.tools;
  }
  if (scDef && cfg.exposures !== undefined) {
    if (!Array.isArray(cfg.exposures) || cfg.exposures.length > 400) throw badConfig(['exposures must be an array of at most 400 entries']);
    const releases = [];
    for (const x of cfg.exposures) {
      const node = x && (x.nodeId ?? x.node), n = x && (x.infections ?? x.n);
      if (!x || typeof x !== 'object' || !Number.isFinite(x.day) || !(n > 0) || n > 1e7 || (node !== undefined && typeof node !== 'string')) throw badConfig(['exposures[] entries are { day, nodeId?, infections }']);
      releases.push({ day: Math.round(x.day), size: Math.round(n), days: Math.max(1, Math.min(60, Math.round(x.days || 1))), exact: true, ...(node ? { node, ...(typeof x.city === 'string' ? { city: x.city } : {}) } : {}) });
    }
    scDef = { ...scDef, processes: [...(Array.isArray(scDef.processes) ? scDef.processes : []), { kind: 'point', nodes: ['origin'], releases }] };
  }
  if (scDef && typeof cfg.origin === 'string' && scDef.origin === undefined && scDef.origins === undefined) scDef = { ...scDef, origin: [cfg.origin, typeof cfg.originCity === 'string' ? cfg.originCity : ''] };
  if (scDef) {
    const r = validateScenarioDef(scDef, rngSeed(seed, 'scenario'));
    if (!r.ok) throw badConfig(r.errors.map((m) => 'scenario: ' + m));
    path = r.scenario; scenarioId = path.id;
  } else {
    if (!has(SCENARIOS, scenarioId)) throw badConfig(['unknown scenario']);
    path = resolveScenario(scenarioId, rngSeed(seed, 'scenario'));
  }
  let era = path.era || null; delete path.era;
  if (cfg.era !== undefined && cfg.era !== null) { const r = validateEraDef(eraCfg); if (!r.ok) throw badConfig(r.errors.map((m) => 'era: ' + m)); era = r.era; }
  let cal = null;
  if (cfg.calendar !== undefined && cfg.calendar !== null) { const r = validateCalendar(cfg.calendar); if (!r.ok) throw badConfig(r.errors); cal = r.calendar; }
  const start = normStart(cfg.start);
  const startISO = /^\d{4}-\d{2}-\d{2}$/.test(cfg.startISO || '') ? cfg.startISO : ho ? ho.dateISO : '2027-01-01';
  const perks = (Array.isArray(cfg.perks) ? cfg.perks : []).filter((p) => typeof p === 'string' && has(PERKS, p)).slice(0, 8);
  // since round 5: `focus: iso3` = the national command game from that country (focus.js); the world may carry its FocusDef
  const focus = typeof cfg.focus === 'string' && has(world.byId, cfg.focus) || (typeof cfg.focus === 'string' && world.national && world.national.home === cfg.focus) ? cfg.focus : null;
  if (cfg.focus !== undefined && cfg.focus !== null && !focus) throw badConfig(['focus must be a country of the world']);
  const mode = cfg.mode === 'national' || focus ? 'national' : 'global';
  const home = mode === 'national' ? (focus || (typeof cfg.home === 'string' ? cfg.home : null)) : null;
  const fmeta = world.national && world.national.focus && world.national.home === home ? world.national.focus : null;
  if (cfg.governance !== undefined && cfg.governance !== null && !GOVERNANCE_IDS.includes(cfg.governance)) throw badConfig(['governance must be one of ' + GOVERNANCE_IDS.join('|')]);
  const governance = mode === 'national' ? (cfg.governance || (fmeta && fmeta.governance) || null) : null;
  let keyMap = fmeta && Object.keys(fmeta.keyMap || {}).length ? fmeta.keyMap : null;
  if (cfg.keyMap !== undefined && cfg.keyMap !== null) { const r = validateKeyMap(cfg.keyMap); if (!r.ok) throw badConfig(r.errors); keyMap = { ...(keyMap || {}), ...r.keyMap }; }
  const flagPrefix = typeof cfg.flagPrefix === 'string' && /^[a-z][a-z0-9_]{0,15}$/.test(cfg.flagPrefix) ? cfg.flagPrefix : null;
  // custom meters (stored as numeric story flags, clamped 0–100); national mode always has its seven standard gauges
  let mdefs = null;
  if (cfg.meters !== undefined && cfg.meters !== null) { const r = validateMeters(cfg.meters, (flagPrefix || (mode === 'national' ? 'nat' : 'meter')) + '.m.'); if (!r.ok) throw badConfig(r.errors); mdefs = r.meters; }
  if (mode === 'national') { mdefs = mdefs || []; for (const d of NAT_METER_DEFAULTS) if (!mdefs.some((x) => x.id === d.id)) mdefs.push({ id: d.id, init: d.init, good: d.good, flag: (flagPrefix || 'nat') + '.m.' + d.id }); }
  const diff = DIFFICULTIES[difficulty], doc = DOCTRINES[doctrine], wc = wcache(world);
  if (era) {                                             // what the era's science can and cannot deliver
    const b = era.baseline, c = path.counter;
    if (b.vaccine === false) { c.vax = null; c.vaxBaseDay = null; } else if (typeof b.vaccine === 'number') { c.vax = null; c.vaxBaseDay = b.vaccine; }
    if (b.therapeutic === false) { c.tx = null; c.txBaseDay = null; } else if (typeof b.therapeutic === 'number') c.txBaseDay = b.therapeutic;
    if (b.diagnostics === false) { c.dx = false; path.noDx = 1; } else if (b.diagnostics === true) c.dx = true;
  }
  const rng = rngSeed(seed, 'game');
  // origin: a listed origin present in this world, else a deterministic fallback
  let origins = path.origins.map(([id, city]) => [resolveNode(world, id, city), city]).filter(([i]) => i >= 0);
  if (start && typeof start.abroad === 'string') {
    const reg = has(world.regions || {}, start.abroad) ? world.regions[start.abroad].members : null;
    const one = resolveNode(world, start.abroad);
    if (reg) { const inReg = origins.filter(([i]) => reg.includes(i)); if (inReg.length) origins = inReg; else { let b = reg[0]; for (const i of reg) if ((world.countries[i].airPax || 0) > (world.countries[b].airPax || 0)) b = i; if (b !== undefined) origins = [[b, null]]; } }
    else if (one >= 0) origins = [[one, null]];
  }
  let originCi, originCity = null;
  if (origins.length) { const o = rndPick(rng, origins); originCi = o[0]; originCity = o[1]; } else originCi = rndInt(rng, Math.min(wc.n, 60));
  const seeds = start && start.seeds ? start.seeds.filter(Boolean).map((x) => ({ ci: resolveNode(world, x.node, x.city), n: x.n })).filter((x) => x.ci >= 0 && x.n > 0) : [];
  if (start && start.abroad === null && seeds.length) { originCi = seeds[0].ci; originCity = null; path.seedInf = 0; path.preDays = 0; }   // the outbreak starts at home: nothing smoulders abroad
  if (start && start.preDays !== undefined) path.preDays = Math.round(start.preDays);
  let hoPlan = null, homeSet = null;
  if (ho) {                                              // the world's history comes from the summary, not from a fresh emergence
    const o = resolveNode(world, ho.origin); if (o >= 0) { originCi = o; originCity = null; }
    path.seedInf = 0; path.preDays = 0;
    homeSet = new Set(); world.countries.forEach((c, i) => { if (home && (c.id === home || c.parent === home)) homeSet.add(i); });
    if (homeSet.size) {
      hoPlan = planArrivals(ho, world, seed, [...homeSet]);
      const releases = hoPlan.filter((a) => a.leak > 0).map((a) => ({ day: a.day, size: a.leak, days: 1, exact: true, node: a.node }));
      if (releases.length) path.processes = [...(path.processes || []), { kind: 'point', nodes: ['origin'], releases }];
    }
  }
  path.originId = world.countries[originCi].id; path.originCity = originCity;
  const tb = scTables(path);
  if (!(path.catDeaths > 0)) {
    let atRisk = 0; const probe = createCore(world, wc, path, rng, originCi);
    for (let i = 0; i < wc.n; i++) atRisk += wc.pop[i] - probe.NS[i];
    path.catDeaths = Math.max(2e4, Math.round(atRisk * (path.ifr + path.ifrPoor) / 2 * (path.catK || 0.2) / 1e3) * 1e3);
    path.deathRef = Math.max(20, Math.round(path.catDeaths / 1800));
  }
  if (!(path.deathRef > 0)) path.deathRef = Math.max(20, Math.round(path.catDeaths / 1800));   // a def may give catDeaths alone
  const config2 = { seed, scenarioId, difficulty, doctrine, startISO, perks, mode, home };
  if (focus) config2.focus = focus;
  if (flagPrefix) config2.flagPrefix = flagPrefix;
  // an epilogue phase after containment (inquiry, memorial, funding cliff): opt-in, 30–90 days
  const afterDays = cfg.aftermath === true ? 60 : cfg.aftermath && Number.isFinite(cfg.aftermath.days) ? Math.max(0, Math.min(180, Math.round(cfg.aftermath.days))) : 0;
  const env = { world, sc: path, wc, tb, doy0: isoDayOfYear(startISO), r0Mult: diff.r0, mutMult: diff.mut };
  if (era) { env.xm = eraX(era, wc, {}); env.xs = env.xm; }
  // --- silent pre-history: the outbreak has been smouldering for `preDays` before the commander's day 0
  const main = createCore(world, wc, path, rngSeed(seed, 'epi'), originCi);
  main.mute = 1; main.day = -path.preDays;
  for (let d = 0; d < path.preDays; d++) { stepCore(main, world, env); stepSociety(main, world, env); if (era) prePulses(main, world, wc, era, main.day); }
  main.mute = 0;
  for (const sd of seeds) seedInto(main, sd.ci, sd.n);
  if (ho) seedWorldFrom(ho, main, world, (i) => homeSet.has(i));
  const shadow = main;                                   // one line until the player first acts (cf.js: forkShadow)
  const mods = buildMods(doctrine, perks);
  const hqCi = has(world.byId, home || doc.hq) ? world.byId[home || doc.hq] : (home ? Math.max(0, resolveNode(world, home, world.national?.parent?.capital)) : 0);
  const state = {
    v: SAVE_VERSION, config: config2, path, mods, day: 0, seq: 0, rng, main, shadow, hqCi,
    cf: { fork: -1, n: 0, strM: 0, strS: 0, compM: 0, compS: 0, overM: 0, overS: 0 },
    res: { funds: diff.funds, pc: diff.pc, income: 0 },
    meters: { conf: 0.72, cred: 0.6, sol: 0.6 },
    surv: { ebs: 0, sentinel: 0, labnet: 0, genomics: 0, wastewater: 0, border: 0, rumor: 0 }, builds: [],
    teams: [], nextTeam: 1, grants: [], tech: {}, gAscTech: 0, gDelayTech: 0, vaxRateMul: 1, vaxBaseVe: 0, vaxEscape: 0, vaxPolicySet: null,
    know: { identified: 0, idProg: 0, idDay: -1, seq: -1, r0: 0, inc: 0, cfr: 0, routes: 0, bias: rollBiases(rng) },
    detect: { emergeDay: Math.min(0, -path.preDays + Math.round(path.incub)), signalDay: -1, detectDay: -1, notifyDay: -1, notifyDue: 999999, respondDay: -1, originSeen: -1, chk: { team: -1, lab: -1, comms: -1, coord: -1 } },
    signals: [], nextSignal: 1, pheic: { committee: -1, declared: -1, ended: -1 }, rel: {},
    events: { last: {}, count: {}, choices: {}, queue: [], nextAt: 6 + rndInt(rng, 6) }, pendingDecisions: [], nextDecision: 1,
    objectives: { active: [], done: 0, failed: 0, nextId: 1, last: {}, nextAt: 1 },
    outbox: [], timeline: [], flags: {}, cd: {}, annStrains: [],
    stats: { actions: 0, decisions: 0, spent: 0, pcSpent: 0, survSpend: 0, rdSpend: 0, donorFunds: 0, deployments: 0, teamsHired: 0, teamsLost: 0, briefings: 0, techDone: 0, trialsFailed: 0,
      signalsConfirmed: 0, signalsVerified: 0, signalsMissed: 0, variants: 0, waves: 0, waveUp: 0, waveRef: 0, coercion: 0, minTrust: 2, minEcon: 2, minEconShadow: 2, minSol: 2, peakOverload: 0, peakOverPop: 0, overloadDays: 0,
      maxAffected: 0, peakD7: 0, peakR7: 0, peakT7: 0, strDays: 0, daysDetected: 0, policyDays: {}, pheicDay: null, vaxDay: null },
    endc: { quiet: 0, collapse: 0, ruin: 0, frac: 0, endemic: 0 },
    hist: newHistory(), chist: { step: 7, len: 0, c: Array.from({ length: wc.n }, () => []), last: new Array(wc.n).fill(0) },
    cn: new Array(wc.n).fill(0), gm: { c: 0, d: 0, v: 0 },
    dTrue7: 0, rtTrue: 0, prevT7: 0, rtEst: null, r21: 0, savedFrac: 0, lastActionDay: 0, ended: null,
  };
  // --- since round 2: optional blocks (absent in a plain game, so old saves and new plain saves look alike)
  if (era) { state.era = era; state.mods.rdSpeed *= era.tech.speed; if (era.maxDays) state.maxDays = era.maxDays; }
  if (cal) state.cal = cal;
  if (flagPrefix) state.flagPrefix = flagPrefix;
  if (mdefs) { state.mdefs = mdefs; for (const d of mdefs) state.flags[d.flag] = d.init; }
  if (cfg.pacing !== undefined && cfg.pacing !== null) {
    const p = cfg.pacing, g = p && p.gap;
    if (!p || typeof p !== 'object' || (g !== undefined && (!Array.isArray(g) || g.length !== 2 || !g.every((x) => Number.isInteger(x) && x >= 1 && x <= 365) || g[1] < g[0]))) throw badConfig(['pacing must be {gap?: [min, max], idle?, maxEventsPerDay?, overlap?}']);
    if (p.maxEventsPerDay !== undefined && !(Number.isInteger(p.maxEventsPerDay) && p.maxEventsPerDay >= 1 && p.maxEventsPerDay <= 20)) throw badConfig(['pacing.maxEventsPerDay must be 1..20']);
    if (g) {
      state.pace = { gap: [g[0], g[1]], idle: Number.isInteger(p.idle) && p.idle >= 1 && p.idle <= 60 ? p.idle : 2 };
      // since round 3: with `pacing.first` (or `coreEvents: false`) the first random slot honours the gap too (same random draw,
      // rescaled: the stream is unchanged). Opt-in, because moving that slot changes the course of existing campaigns.
      if (p.first === true || cfg.coreEvents === false) state.events.nextAt = g[0] + (state.events.nextAt - 6) % (g[1] - g[0] + 1);
    } else if (mode === 'national') state.pace = { gap: [4, 7], idle: 2 };
    if ((p.maxEventsPerDay || 1) > 1 || p.overlap) state.evOpt = { max: p.maxEventsPerDay || 1, overlap: p.overlap ? 1 : 0 };
  } else if (mode === 'national') state.pace = { gap: [4, 7], idle: 2 };
  if (typeof cfg.maxDays === 'number' && cfg.maxDays >= 20 && cfg.maxDays <= 5000) state.maxDays = Math.round(cfg.maxDays);
  if (start && start.maxDays) state.maxDays = Math.round(clamp(start.maxDays, 20, 5000));
  if (afterDays) state.afterDays = afterDays;
  if (mode === 'national') {
    state.natBind = {}; for (const d of mdefs) state.natBind[d.id] = d.flag;
    state.nat = createNational(state, world, cfg);
    if (state.nat) {
      if (cfg.nationalCore !== false) state.natCore = 1;
      state.coreEv = [...NATIONAL_CORE_EVENTS, ...(state.natCore ? NATIONAL_EVENTS.map((e) => e.id) : [])];
      for (const sd of seeds) if (state.nat.hm[sd.ci]) state.nat.seeded += sd.n;
      state.meters.conf = 0.7; state.natPin = { tier: 0, test: 0 };
      if (governance && governance !== 'central') state.nat.gov = governance;
    } else { delete state.nat; delete state.natBind; }
  }
  if (cfg.info) initInfo(state, world, cfg.info);
  if (cfg.recentEvents !== undefined && cfg.recentEvents !== null) {   // since round 6: decisions the player met in recent runs are less likely to come up again
    if (!Array.isArray(cfg.recentEvents) || cfg.recentEvents.length > 400 || !cfg.recentEvents.every((x) => typeof x === 'string' && /^[A-Za-z][A-Za-z0-9_.:-]{0,79}$/.test(x))) throw badConfig(['recentEvents must be an array of at most 400 event ids']);
    if (cfg.recentEvents.length) state.events.recent = cfg.recentEvents.slice();
  }
  if (keyMap && Object.keys(keyMap).length) state.keyMap = keyMap;
  if (ho) initHandoff(state, world, ho, hoPlan);
  if (cfg.genomics !== false) state.gen = newGenomics(state, world);   // since round 7: sequencing, SNP distances and what they do not prove
  if (hasReservoir(path)) {                               // since round 5: One Health levers over animal reservoirs
    state.rsv = newReservoir(); const set = new Set();
    for (const p of path.processes) if (p.kind === 'reservoir') for (const x of p.nodes || ['origin']) { const i = x === 'origin' || x.id === 'origin' ? originCi : resolveNode(world, typeof x === 'string' ? x : x.id, x.city); if (i >= 0) set.add(i); }
    state.rsv.nodes = [...set].sort((x, y) => x - y);
    if (state.nat && !state.rsv.nodes.some((i) => state.nat.hm[i])) {   // somebody else's animals: their measures stand, ours are out of reach
      state.rsv.abroad = 1;
      if (ho && ho.reservoir) for (const k of ['test', 'cull', 'move', 'advise', 'ban', 'vax']) state.rsv[k] = Math.min(RSV_LEVERS[k], ho.reservoir.levers[k]);
    }
  }
  // since round 6: `coreObjectives: false` = no built-in rolling goals (a pack sets its own). An investigation pack (a board and no
  // built-in events) gets this by default: its player has no headquarters menu to meet them with.
  if (cfg.coreObjectives !== undefined && typeof cfg.coreObjectives !== 'boolean') throw badConfig(['coreObjectives must be boolean']);
  if (cfg.coreEvents === false) { state.coreEv = []; delete state.natCore; }   // since round 3: no built-in events at all (a pack drives the story)
  const built = buildContent(cfg, RESERVED_ACTIONS, mdefs ? mdefs.map((d) => d.flag) : null);
  if (built.boardErrors) throw badConfig(built.boardErrors.map((m) => 'board: ' + m));
  if (built.boardDef) state.board = createBoard(built.boardDef);
  if (cfg.coreObjectives === false || (cfg.coreObjectives === undefined && cfg.coreEvents === false && state.board)) state.objectives.core = 0;
  if (built.info.hash) { state.content = built.info; setContent(state, built.content); }
  if (Array.isArray(cfg.extraEvents) && cfg.extraEvents.length) state.xevSkipped = built.skipped.events;
  if (built.skipped.actions.length || built.skipped.endings.length || built.skipped.objectives.length) state.contentSkipped = { actions: built.skipped.actions, endings: built.skipped.endings, objectives: built.skipped.objectives };
  // --- starting kit: difficulty, doctrine, perks
  let teams = diff.teams;
  const kits = [doc.kit, ...perks.map((p) => PERKS[p].kit)];
  main.g.traceMul = mods.traceEff; main.g.borderEff = mods.borderEff; main.g.infoMul = mods.infodemic;
  for (const kit of kits) {
    if (kit.funds) state.res.funds += kit.funds;
    if (kit.pc) state.res.pc = Math.min(100, state.res.pc + kit.pc);
    if (kit.teams) teams += kit.teams;
    if (kit.cred) state.meters.cred = Math.min(1, state.meters.cred + kit.cred);
    if (kit.surv) for (const k of Object.keys(kit.surv)) state.surv[k] = Math.min(3, state.surv[k] + kit.surv[k]);
  }
  if (start) {
    if (start.funds !== undefined) state.res.funds = start.funds;
    if (start.pc !== undefined) state.res.pc = Math.min(100, start.pc);
    if (start.conf !== undefined) state.meters.conf = clamp(start.conf, 0.05, 1);
    if (start.cred !== undefined) state.meters.cred = clamp(start.cred, 0, 1);
    if (start.surv) for (const k of Object.keys(start.surv)) if (has(state.surv, k)) state.surv[k] = clamp(Math.round(Math.max(state.surv[k], start.surv[k])), 0, 3);
    if (start.meters && mdefs) for (const k of Object.keys(start.meters)) { const d = mdefs.find((x) => x.id === k); if (d) state.flags[d.flag] = clamp(d.init + start.meters[k], 0, 100); }
    if (start.flags) for (const k of Object.keys(start.flags)) state.flags[k] = start.flags[k];
    if (state.nat) {
      if (start.phase !== undefined) { state.nat.phase = start.phase; if (start.phase >= 1) state.nat.seen = 1; }
      if (start.alert !== undefined) { const lv = clamp(Math.round(start.alert), 0, 4); state.nat.alert.lv.fill(lv); state.nat.alert.eff.fill(lv); }
      if (start.strategy === 'zero') { state.nat.strategy = 'zero'; state.flags['nat.zero'] = 1; }
    }
  }
  if (era) for (const k of Object.keys(era.survMax)) if (state.surv[k] > era.survMax[k]) state.surv[k] = era.survMax[k];
  for (let i = 0; i < teams; i++) state.teams.push({ id: state.nextTeam++, st: 'idle', ci: hqCi, task: null, eta: 0, from: hqCi, since: 0 });
  for (const kit of kits) for (const id of kit.tech || []) grantTech(state, id);
  recomputeEffects(state, world);
  env.direct = directNodes(state, world); env.own = state.nat ? state.nat.hm : null; env.xm = null; env.xs = null;
  ENV.set(state, env);
  if (state.cal || state.nat) stepCalendar(state);
  if (state.nat && state.flagPrefix) state.flags[state.flagPrefix + '.phase'] = state.nat.phase;
  emit(state, { type: 'milestone', key: state.nat ? 'sim.nat.news.operation_start' : 'sim.news.operation_start', params: { doctrine: '@' + doc.nameKey }, sev: 'info', cine: 'start' });
  logT(state, 'start', {});
  return state;
}

/**
 * Apply one named simulation hook (since round 2): the same effect as the event op { op:'sim', hook, x }.
 * `strength` is signed (-2..+2 typical); `target` is a node id (default: the home territory in national mode, else the origin).
 * Returns { ok } / { ok:false, reason }.
 */
export function applyHook(state, world, h) {
  if (!h || typeof h !== 'object' || !EVENT_SIM_HOOKS.includes(h.hook) || !Number.isFinite(h.strength ?? h.x)) return { ok: false, reason: 'sim.reason.bad_params' };
  if (state.ended) return { ok: false, reason: 'sim.reason.game_over' };
  envOf(state, world);
  const ci = typeof h.target === 'string' ? resolveNode(world, h.target, h.city) : -1;
  HOOKS.sim(state, world, { hook: h.hook, x: Math.max(-5, Math.min(5, h.strength ?? h.x)) }, ci);
  state.seq++;
  return { ok: true };
}

/**
 * Queue a known event (built-in or attached content, typically one with weight 0) to fire on a coming day (since round 2).
 * opts: { delay?: days >= 0 (default 0 = at the next step), target?: node id }. The event's own `when` / mode / once rules still apply.
 */
export function triggerEvent(state, world, id, opts) {
  const o = opts || {};
  if (state.ended) return { ok: false, reason: 'sim.reason.game_over' };
  if (typeof id !== 'string' || !(CORE_ALL.some((d) => d.id === id) || contentOf(state).xev.some((d) => d.id === id))) return { ok: false, reason: 'sim.reason.unknown_event' };
  if (state.events.queue.length >= 64) return { ok: false, reason: 'sim.reason.busy' };
  const ci = typeof o.target === 'string' ? resolveNode(world, o.target, o.city) : -1;
  if (o.now) {                                             // since round 3: fire at once, even while another decision is pending (needs pacing.overlap)
    if (!state.evOpt || !state.evOpt.overlap) return { ok: false, reason: 'sim.reason.wrong_mode' };
    envOf(state, world);
    const fired = fireNow(state, world, id, ci, CORE_ALL);
    if (fired) state.seq++;
    return fired ? { ok: true, fired: true } : { ok: false, reason: 'sim.reason.not_applicable' };
  }
  state.events.queue.push({ id, day: state.day + Math.max(0, Math.min(2000, Math.round(o.delay || 0))), ci });
  state.seq++;
  return { ok: true };
}

/**
 * Apply an effect list directly (since round 3): the controller-side counterpart of an event's `effects`.
 * Validated with the EventDef effect validator; deterministic (a `chance` draws from the game's own generator) and
 * recorded in the timeline. opts: { source?: string (shown on `outcome` events and in the timeline), target?: node id, city? }.
 * Returns { ok } or { ok: false, reason, errors }.
 */
export function applyEffects(state, world, effects, opts) {
  const o = opts || {};
  if (state.ended) return { ok: false, reason: 'sim.reason.game_over' };
  if (!Array.isArray(effects) || effects.length > 40) return { ok: false, reason: 'sim.reason.bad_params', errors: ['effects must be an array of at most 40 effects'] };
  const ci = typeof o.target === 'string' ? resolveNode(world, o.target, o.city) : -1;
  if (typeof o.target === 'string' && ci < 0) return { ok: false, reason: 'sim.reason.bad_params', errors: ['unknown target'] };
  const vars = state.mdefs ? state.mdefs.map((d) => d.flag) : null;
  const errors = withVars(vars, () => validateEffects(effects, 'effects', ci >= 0));
  if (errors.length) return { ok: false, reason: 'sim.reason.bad_params', errors };
  envOf(state, world); forkShadow(state);
  const source = typeof o.source === 'string' ? o.source.slice(0, 80) : 'controller';
  applyEffectsFrom(state, world, effects, ci, source);
  logT(state, 'effects', { source, n: effects.length });
  state.seq++;
  return { ok: true };
}

/** Advance exactly one day. No-op (returns false) while a decision is pending or after the game has ended. */
export function step(state, world) {
  if (state.ended || state.pendingDecisions.length) return false;
  const env = envOf(state, world); env.mainCore = state.main;
  const solo = unforked(state);
  if (solo && state.shadow !== state.main) state.shadow = state.main;      // a restored save: re-join the two copies
  recomputeEffects(state, world);
  if (state.cal || state.nat) stepCalendar(state);
  if (state.info) stepInfo(state, world, env);
  const X = buildX(state, world, env); env.xm = X.xm; env.xs = X.xs;
  stepCore(state.main, world, env); stepSociety(state.main, world, env);
  if (!solo) { stepCore(state.shadow, world, env); stepSociety(state.shadow, world, env); }
  state.day = state.main.day;
  stepBaseline(state.main, state.path, true, state); if (!solo) { stepBaseline(state.shadow, state.path, false, state); stepCf(state, env.wc); }
  if (state.era) stepEra(state, world, env);
  stepTeams(state, world);
  stepResearch(state, (ev) => emit(state, ev), (kind, data) => logT(state, kind, data));
  stepKnowledge(state, world);
  stepSignals(state, world, env);
  if (state.nat) { const conf = state.meters.conf; stepResources(state, world, env); state.meters.conf = conf; stepNational(state, world, env); stepNationalFlags(state); }
  else stepResources(state, world, env);
  if (state.rsv) stepReservoir(state, world, state.nat ? (id, x) => addMeter(state, id, x) : null);
  if (state.gen) stepGenomics(state, world);
  if (state.handoff) stepHandoff(state, world);
  if (state.board) stepBoard(state, world);
  stepNews(state, world, env);
  stepMilestones(state, world, env);
  stepObjectives(state, world);
  stepEvents(state, world, CORE_ALL);
  recordHistory(state, world, env);
  checkEnd(state, world, env);
  return true;
}

/**
 * Parse + validate a save. Content definitions (extra events / actions / endings / objectives, board evidence) are not
 * stored in saves: pass the same arrays again as `content` ({ extraEvents, extraActions, extraEndings, extraObjectives, board })
 * or call attachContent later. Old saves that embed their extra events keep working without it.
 */
export function deserialize(str, content) {
  const state = deserializeImpl(str);
  if (content) attachImpl(state, content, RESERVED_ACTIONS);
  return state;
}
/** Attach content definitions to a state (see deserialize). Returns { ok, hashMatch, expected, actual, skipped }. */
export function attachContent(state, content) { return attachImpl(state, content, RESERVED_ACTIONS); }

export function applyAction(state, world, action) { return applyActionImpl(state, world, action); }
export function listActions(state, world, scope, opts) { return listActionsImpl(state, world, scope, opts); }
export function previewAction(state, world, action) { return previewImpl(state, world, action); }
export function resolveDecision(state, world, decisionId, choiceId) { return resolveImpl(state, world, decisionId, choiceId, CORE_ALL); }
export function summarize(state, world) { return summarizeImpl(state, world); }
/** Judge all standing board commitments now (the reveal of a `deferVerdicts` board). Returns { ok, verdicts }. */
export function revealBoard(state, world) { if (!state.board || state.ended) return { ok: false, reason: 'sim.reason.wrong_mode' }; const n = revealBoardImpl(state, world); state.seq++; return { ok: true, verdicts: n }; }

/** Return and clear queued SimEvents (news, alerts, decisions, milestones…). */
export function drainOutbox(state) { const out = state.outbox; state.outbox = []; return out; }

/** Force the run to end now (player resigns). */
export function resign(state, world) {
  if (state.ended) return { ok: false };
  state.meters.conf = 0; checkEnd(state, world, envOf(state, world));
  return { ok: true };
}

// ------------------------------------------------------------------------------------------------ since round 5
/** Condense a game into a handoff for the next country (see handoff.js / SIM_API §17.3). */
export function exportHandoff(state, world, opts) { return exportHandoffRaw(state, world, opts); }
export { newGenomics, stepGenomics, genomicsSummary, GENOMICS_ACTIONS, GEN_CALLS, GEN_SOURCES, CLOCKS, clockFor };
export { composeFocusWorld, validateFocusDef, validateKeyMap, withCountry, validateHandoff, GOVERNANCE, GOVERNANCE_IDS, HUB_KINDS, HANDOFF_FORMAT, HANDOFF_VERSION, ROUTE_KINDS, ENTRY_KINDS, UNKNOWNS, RESERVOIR_ACTIONS, RSV_LEVERS, RSV_HOSTS };

// ------------------------------------------------------------------------------------------------ since round 6
export { pace };
export { DEATH_BANDS, deathBand, endingAllowed, allowedEndings, magnitude, deathLimit, endTrigger, TRIGGER_KEYS, GRADE_WEIGHTS } from './endings.js';
export { ACTION_ERA } from './actions.js';
export { TECH_ERA, gameYear } from './tech.js';
