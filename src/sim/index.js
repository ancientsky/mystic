// MYSTIC simulation engine — public API (see docs/SIM_API.md). Pure JS, deterministic, no DOM, no Date, no Math.random.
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
import { stepEvents, resolveDecision as resolveImpl, validateEventDef, evalCondition, authority,
  EVENT_GLOBAL_VARS, EVENT_TARGET_VARS, EVENT_WRITE_GLOBAL, EVENT_WRITE_TARGET, EVENT_EFFECT_OPS } from './events.js';
import { CORE_EVENTS } from './events-core.js';
import { checkEnd, summarize as summarizeImpl, classifyEnding, ENDINGS, CODAS, MEDAL_IDS } from './endings.js';
import { getView, getTruth } from './view.js';
import { serialize, deserialize, SAVE_VERSION } from './save.js';
import { emit, logT } from './util.js';

export { SCENARIOS, DOCTRINES, DIFFICULTIES, PERKS, ACTION_CATALOG, TECH_TREE, NPIS, SURV_PROGRAMS, POSTURES, TEAM_TASKS, VAX_POLICIES,
  ENDINGS, CODAS, MEDAL_IDS, OBJECTIVE_IDS, CORE_EVENTS, EVENT_GLOBAL_VARS, EVENT_TARGET_VARS, EVENT_WRITE_GLOBAL, EVENT_WRITE_TARGET, EVENT_EFFECT_OPS,
  validateEventDef, evalCondition, authority, classifyEnding, getView, getTruth, serialize, deserialize, SAVE_VERSION, corePopulation };

const ENV = new WeakMap();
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
  ENV.set(state, e);
  return e;
}

/**
 * Create a new game. config: { seed, scenarioId, difficulty, doctrine, startISO?, perks?, extraEvents?, mode?, home? }.
 * Throws Error('sim.error.bad_config') on unknown scenario / difficulty / doctrine.
 */
export function createGame(world, config) {
  const cfg = config || {};
  const scenarioId = String(cfg.scenarioId || ''), difficulty = cfg.difficulty || 'officer', doctrine = cfg.doctrine || 'geneva';
  if (!Object.prototype.hasOwnProperty.call(SCENARIOS, scenarioId) || !Object.prototype.hasOwnProperty.call(DIFFICULTIES, difficulty) || !Object.prototype.hasOwnProperty.call(DOCTRINES, doctrine)) throw new Error('sim.error.bad_config');
  if (!world || !Array.isArray(world.countries) || world.countries.length < 2) throw new Error('sim.error.bad_world');
  const seed = String(cfg.seed ?? '0').slice(0, 64);
  const startISO = /^\d{4}-\d{2}-\d{2}$/.test(cfg.startISO || '') ? cfg.startISO : '2027-01-01';
  const perks = (Array.isArray(cfg.perks) ? cfg.perks : []).filter((p) => typeof p === 'string' && Object.prototype.hasOwnProperty.call(PERKS, p)).slice(0, 8);
  const mode = cfg.mode === 'national' ? 'national' : 'global';
  const home = mode === 'national' && typeof cfg.home === 'string' ? cfg.home : null;
  const diff = DIFFICULTIES[difficulty], doc = DOCTRINES[doctrine], wc = wcache(world);
  const path = resolveScenario(scenarioId, rngSeed(seed, 'scenario'));
  const rng = rngSeed(seed, 'game');
  // origin: a listed origin present in this world, else a deterministic fallback
  const origins = path.origins.filter(([id]) => Object.prototype.hasOwnProperty.call(world.byId, id));
  let originCi, originCity = null;
  if (origins.length) { const o = rndPick(rng, origins); originCi = world.byId[o[0]]; originCity = o[1]; } else originCi = rndInt(rng, Math.min(wc.n, 60));
  path.originId = world.countries[originCi].id; path.originCity = originCity;
  const tb = scTables(path);
  if (!(path.catDeaths > 0)) {
    let atRisk = 0; const probe = createCore(world, wc, path, rng, originCi);
    for (let i = 0; i < wc.n; i++) atRisk += wc.pop[i] - probe.NS[i];
    path.catDeaths = Math.max(2e4, Math.round(atRisk * (path.ifr + path.ifrPoor) / 2 * (path.catK || 0.2) / 1e3) * 1e3);
    path.deathRef = Math.max(20, Math.round(path.catDeaths / 1800));
  }
  const config2 = { seed, scenarioId, difficulty, doctrine, startISO, perks, mode, home };
  const env = { world, sc: path, wc, tb, doy0: isoDayOfYear(startISO), r0Mult: diff.r0, mutMult: diff.mut };
  // --- silent pre-history: the outbreak has been smouldering for `preDays` before the commander's day 0
  const main = createCore(world, wc, path, rngSeed(seed, 'epi'), originCi);
  main.mute = 1; main.day = -path.preDays;
  for (let d = 0; d < path.preDays; d++) { stepCore(main, world, env); stepSociety(main, world, env); }
  main.mute = 0;
  const shadow = JSON.parse(JSON.stringify(main));
  const mods = buildMods(doctrine, perks);
  const hqCi = Object.prototype.hasOwnProperty.call(world.byId, home || doc.hq) ? world.byId[home || doc.hq] : 0;
  const state = {
    v: SAVE_VERSION, config: config2, path, mods, day: 0, seq: 0, rng, main, shadow, hqCi,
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
  if (Array.isArray(cfg.extraEvents) && cfg.extraEvents.length) {
    const seen = new Set(CORE_EVENTS.map((e) => e.id));
    state.xev = []; state.xevSkipped = [];     // invalid or duplicate definitions are skipped, never executed
    for (const def of cfg.extraEvents.slice(0, 2000)) {
      if (!validateEventDef(def).ok || seen.has(def.id)) { if (state.xevSkipped.length < 50) state.xevSkipped.push(String(def && def.id).slice(0, 64)); continue; }
      seen.add(def.id); state.xev.push(JSON.parse(JSON.stringify(def)));
    }
  }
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
  for (let i = 0; i < teams; i++) state.teams.push({ id: state.nextTeam++, st: 'idle', ci: hqCi, task: null, eta: 0, from: hqCi, since: 0 });
  for (const kit of kits) for (const id of kit.tech || []) grantTech(state, id);
  recomputeEffects(state, world);
  env.direct = directNodes(state, world);
  ENV.set(state, env);
  emit(state, { type: 'milestone', key: 'sim.news.operation_start', params: { doctrine: '@' + doc.nameKey }, sev: 'info', cine: 'start' });
  logT(state, 'start', {});
  return state;
}

/** Advance exactly one day. No-op (returns false) while a decision is pending or after the game has ended. */
export function step(state, world) {
  if (state.ended || state.pendingDecisions.length) return false;
  const env = envOf(state, world); env.mainCore = state.main;
  recomputeEffects(state, world);
  stepCore(state.main, world, env); stepSociety(state.main, world, env);
  stepCore(state.shadow, world, env); stepSociety(state.shadow, world, env);
  state.day = state.main.day;
  stepBaseline(state.main, state.path, true, state); stepBaseline(state.shadow, state.path, false, state);
  stepTeams(state, world);
  stepResearch(state, (ev) => emit(state, ev), (kind, data) => logT(state, kind, data));
  stepKnowledge(state, world);
  stepSignals(state, world, env);
  stepResources(state, world, env);
  stepNews(state, world, env);
  stepObjectives(state, world);
  stepEvents(state, world, CORE_EVENTS);
  recordHistory(state, world, env);
  checkEnd(state, world, env);
  return true;
}

export function applyAction(state, world, action) { return applyActionImpl(state, world, action); }
export function listActions(state, world, scope) { return listActionsImpl(state, world, scope); }
export function previewAction(state, world, action) { return previewImpl(state, world, action); }
export function resolveDecision(state, world, decisionId, choiceId) { return resolveImpl(state, world, decisionId, choiceId, CORE_EVENTS); }
export function summarize(state, world) { return summarizeImpl(state, world); }

/** Return and clear queued SimEvents (news, alerts, decisions, milestones…). */
export function drainOutbox(state) { const out = state.outbox; state.outbox = []; return out; }

/** Force the run to end now (player resigns). */
export function resign(state, world) {
  if (state.ended) return { ok: false };
  state.meters.conf = 0; checkEnd(state, world, envOf(state, world));
  return { ok: true };
}
