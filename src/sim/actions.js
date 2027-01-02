// Player actions: static ACTION_CATALOG (data) + handlers (check / cost / run), listActions and applyAction.
import { rnd } from './rng.js';
import { SURV_PROGRAMS, SURV_IDS, TASK_IDS, POSTURES, NPI_IDS, NPI_INDEX, NPI_COUNT, VAX_POLICIES, NPIS } from './catalogs.js';
import { TECH_TREE, TECH_BY_ID, techBlocked, techStartCost, researchSlots, activeResearch, inEra, techInEra } from './tech.js';
import { wcache } from './worldcache.js';
import { clamp, clamp01, closesBorders, emit, logT, countryParam } from './util.js';
import { forkShadow } from './cf.js';
import { travelDays, resolveSignal } from './player.js';
import { authority, HOOKS, evalCondition, applyEffects } from './events.js';
// --- since round 2
import { NATIONAL_ACTIONS, NATIONAL_HANDLERS, NATIONAL_HIDDEN, nationalOptions } from './national-core.js';
import { BOARD_ACTIONS, BOARD_HANDLERS } from './board.js';
import { RESERVOIR_ACTIONS, RESERVOIR_HANDLERS, reservoirOptions } from './reservoir.js';
import { INFO_ACTIONS, INFO_HANDLERS, infoOptions } from './infosec.js';
import { GENOMICS_ACTIONS, GENOMICS_HANDLERS, genomicsOptions } from './genomics.js';
import { contentOf } from './registry.js';
import { denied } from './defs.js';

const BOTH = Object.freeze(['global', 'national']), GLOBAL_ONLY = Object.freeze(['global']);
// Levers that need the host government's consent; in national mode they only work inside the player's own jurisdiction.
const DOMESTIC = new Set(['team.deploy', 'npi.fund', 'hs.ppe', 'hs.oxygen', 'hs.surge', 'hs.treat', 'vax.campaign', 'comms.community', 'surv.support']);
const A = (id, cat, params = [], extra = {}) => Object.freeze({
  id, cat, nameKey: `sim.action.${id}.name`, descKey: `sim.action.${id}.desc`, params: Object.freeze(params), cooldown: 0, modes: BOTH, ...extra,
});
/** Static catalog. `params[].type`: program | country | scope | team | task | tech | signal | posture | npi | level | policy | advisory. */
export const ACTION_CATALOG = Object.freeze([
  A('surv.upgrade', 'surveillance', [{ name: 'program', type: 'program' }]),
  A('surv.support', 'surveillance', [{ name: 'country', type: 'country' }], { cooldown: 60 }),
  A('intel.verify', 'surveillance', [{ name: 'signal', type: 'signal' }]),
  A('team.deploy', 'field', [{ name: 'team', type: 'team' }, { name: 'country', type: 'country' }, { name: 'task', type: 'task' }]),
  A('team.recall', 'field', [{ name: 'team', type: 'team' }]),
  A('team.hire', 'field', []),
  A('npi.posture', 'npi', [{ name: 'scope', type: 'scope' }, { name: 'posture', type: 'posture' }], { cooldown: 14 }),
  A('npi.recommend', 'npi', [{ name: 'scope', type: 'scope' }, { name: 'npi', type: 'npi' }, { name: 'level', type: 'level' }], { cooldown: 7 }),
  A('npi.coordinate', 'npi', [{ name: 'scope', type: 'scope' }, { name: 'posture', type: 'posture' }], { cooldown: 21, modes: GLOBAL_ONLY }),
  A('npi.fund', 'npi', [{ name: 'country', type: 'country' }], { cooldown: 60 }),
  A('travel.advisory', 'npi', [{ name: 'level', type: 'advisory' }], { cooldown: 14 }),
  A('hs.ppe', 'health', [{ name: 'country', type: 'country' }], { cooldown: 60 }),
  A('hs.oxygen', 'health', [{ name: 'country', type: 'country' }], { cooldown: 60 }),
  A('hs.surge', 'health', [{ name: 'country', type: 'country' }], { cooldown: 60 }),
  A('hs.treat', 'health', [{ name: 'country', type: 'country' }], { cooldown: 60 }),
  A('rd.start', 'research', [{ name: 'tech', type: 'tech' }]),
  A('rd.boost', 'research', [{ name: 'tech', type: 'tech' }]),
  A('rd.cancel', 'research', [{ name: 'tech', type: 'tech' }]),
  A('vax.policy', 'vaccine', [{ name: 'policy', type: 'policy' }], { cooldown: 30 }),
  A('vax.campaign', 'vaccine', [{ name: 'country', type: 'country' }], { cooldown: 60 }),
  A('comms.briefing', 'comms', [], { cooldown: 10 }),
  A('comms.rumor', 'comms', []),
  A('comms.community', 'comms', [{ name: 'country', type: 'country' }], { cooldown: 90 }),
  A('comms.transparency', 'comms', []),
  A('gov.committee', 'governance', [], { cooldown: 30, modes: GLOBAL_ONLY }),
  A('gov.pheic', 'governance', [], { modes: GLOBAL_ONLY }),
  A('gov.endpheic', 'governance', [], { modes: GLOBAL_ONLY }),
  A('gov.donor', 'governance', [], { cooldown: 120 }),
  A('gov.ihr', 'governance', [{ name: 'country', type: 'country' }], { cooldown: 20 }),
  A('gov.pressure', 'governance', [{ name: 'country', type: 'country' }], { cooldown: 45 }),
  A('gov.incentive', 'governance', [{ name: 'country', type: 'country' }], { cooldown: 45 }),
]);
const CAT_BY_ID = Object.fromEntries(ACTION_CATALOG.map((a) => [a.id, a]));
const RUMOR = { cost: [20, 45, 90], days: [7, 14, 21] };
const POSTURE_PC = [1, 1, 2, 4, 6];
const SCOPE_MUL = { country: 1, region: 3, global: 7, home: 4 };
const R = (k) => 'sim.reason.' + k;

// ------------------------------------------------------------------------------------------------ helpers
const ci = (world, id) => (typeof id === 'string' && Object.prototype.hasOwnProperty.call(world.byId, id) ? world.byId[id] : -1);
function scopeCountries(world, scope, state) {
  if (!scope || typeof scope !== 'object') return null;
  if (scope.kind === 'home' && state && state.nat) return HOOKS.homeList(state, world).slice();
  if (scope.kind === 'global') return state && state.nat ? HOOKS.homeList(state, world).slice() : world.countries.map((_, i) => i);   // a national commander's "everywhere" is the home territory
  if (scope.kind === 'country') { const i = ci(world, scope.id); return i < 0 ? null : [i]; }
  if (scope.kind === 'region' && typeof scope.id === 'string' && Object.prototype.hasOwnProperty.call(world.regions || {}, scope.id)) return world.regions[scope.id].members.slice();
  return null;
}
const scopeKey = (s) => (s.kind === 'global' || s.kind === 'home' ? s.kind : s.kind + ':' + s.id);
function scale(state, world, i) { return clamp(Math.sqrt(wcache(world).pop[i] / 2e7), 0.4, 4) * state.mods.supportCost; }
const detected = (state) => state.detect.detectDay >= 0;
const pheicOn = (state) => state.pheic.declared >= 0 && state.pheic.ended < 0;
const team = (state, id) => state.teams.find((t) => t.id === id);

/** Probability that government i adopts a recommended stringency floor. */
export function adoptionProb(state, world, i, floor, bonus = 0) {
  const m = state.main, c = world.countries[i], auth = authority(state, world, i);
  if (auth === 'direct') return 0.97;                      // own jurisdiction: an order, not advice
  const fit = clamp(1.15 - 2.2 * Math.max(0, floor - m.alert[i] - 0.08), 0.08, 1.15);
  const p = Math.pow(state.meters.cred, 0.7) * state.mods.persuasion * m.g.coop * (0.5 + 0.5 * (c.gov ?? 0.5)) * (1 + (state.rel[i] || 0)) * fit
    + (m.sub[i] > state.day ? 0.2 : 0) + (pheicOn(state) ? 0.12 : 0) + bonus;
  return clamp(auth === 'foreign' ? p * 0.25 : p, 0.03, 0.97);
}

function grant(state, k, i, days) {
  const g = state.grants.find((x) => x.k === k && x.ci === i);
  if (g) g.until = Math.max(g.until, state.day + days); else state.grants.push({ k, ci: i, until: state.day + days });
}
function markCoord(state) { if (detected(state) && state.detect.chk.coord < 0) state.detect.chk.coord = state.day; }
function reveal(state, world, i) {
  const m = state.main;
  if (!m.con[i]) return false;
  m.con[i] = 0; m.conX[i] = state.day;
  emit(state, { type: 'news', key: 'sim.news.coverup_found', params: { country: countryParam(world, i) }, ci: i, sev: 'warn' });
  return true;
}
function countryAction(k, baseCost, days, need) {
  return {
    check: (s, w, a) => (ci(w, a.country) < 0 ? R('bad_params') : need ? need(s, w, a) : null),
    cost: (s, w, a) => ({ funds: Math.round(baseCost * scale(s, w, ci(w, a.country))), pc: 0 }),
    key: (a) => a.country,
    run: (s, w, a) => { grant(s, k, ci(w, a.country), days); markCoord(s); },
  };
}

function runPosture(state, world, a, coordinated) {
  const list = scopeCountries(world, a.scope, state), m = state.main, wc = wcache(world);
  const p = POSTURES.find((x) => x.id === a.posture), days = coordinated ? 70 : 45;
  let ok = 0, wolf = 0, popOk = 0;
  for (const i of list) {
    if (p.floor === 0) { m.floor[i] = 0; m.floorUntil[i] = 0; m.ease[i] = state.day + 45; ok++; continue; }
    const prob = coordinated ? clamp(0.55 + 0.45 * m.g.coop * (0.6 + 0.4 * (world.countries[i].gov ?? 0.5)), 0.3, 0.97) : adoptionProb(state, world, i, p.floor);
    if (rnd(state.rng) < prob) {
      m.floor[i] = Math.max(m.floorUntil[i] > state.day ? m.floor[i] : 0, p.floor); m.floorUntil[i] = state.day + days; m.ease[i] = 0; ok++; popOk += wc.pop[i];
      m.rungDay[i] = Math.min(m.rungDay[i], state.day - 7);
      if (coordinated && p.floor >= 0.6) m.tru[i] = clamp(m.tru[i] - 0.05 * (1.2 - m.alert[i]), 0.02, 1);   // imposed from outside: it works, and it is resented
    }
    if (p.floor >= 0.6 && m.alert[i] < 0.12 && m.rc[i] === 0) wolf++;
  }
  if (wolf > 0) state.meters.cred = clamp01(state.meters.cred - Math.min(0.05, 0.012 * wolf));
  if (coordinated && p.floor >= 0.6) { state.stats.coercion += (popOk / wc.totalPop) * p.floor; state.flags.coerced = (state.flags.coerced || 0) + 1; }
  markCoord(state);
  const params = { adopted: ok, total: list.length, posture: '@' + p.nameKey };
  if (list.length === 1) params.country = countryParam(world, list[0]);
  emit(state, { type: 'news', key: list.length === 1 ? (ok ? 'sim.news.posture_adopted_one' : 'sim.news.posture_declined_one') : 'sim.news.posture_result', params, sev: ok ? 'info' : 'warn', ci: list.length === 1 ? list[0] : undefined });
  return { adopted: ok, total: list.length };
}

// ------------------------------------------------------------------------------------------------ handlers
const H = {
  'surv.upgrade': {
    check: (s, w, a) => {
      if (!SURV_IDS.includes(a.program)) return R('bad_params');
      if (s.surv[a.program] >= 3) return R('max_level');
      if (s.builds.some((b) => b.id === a.program)) return R('in_progress');
      return null;
    },
    cost: (s, w, a) => ({ funds: SURV_PROGRAMS.find((p) => p.id === a.program).cost[s.surv[a.program]], pc: 0 }),
    run: (s, w, a) => { const p = SURV_PROGRAMS.find((x) => x.id === a.program), l = s.surv[a.program]; s.builds.push({ id: p.id, level: l + 1, until: s.day + p.days[l] }); s.stats.survSpend += p.cost[l]; },
  },
  'surv.support': countryAction('asc', 6, 180),
  'intel.verify': {
    check: (s, w, a) => { const sg = s.signals.find((x) => x.id === a.signal); return !sg ? R('bad_params') : sg.st !== 'new' ? R('signal_closed') : null; },
    cost: () => ({ funds: 1, pc: 0 }),
    run: (s, w, a) => {
      const sg = s.signals.find((x) => x.id === a.signal);
      if (s.teams.some((t) => t.st === 'active' && t.ci === sg.ci && t.task === 'investigate')) { resolveSignal(s, w, sg); return; }
      sg.st = 'verifying'; sg.eta = s.day + (s.surv.ebs >= 2 ? 2 : 3);
    },
  },
  'team.deploy': {
    check: (s, w, a) => {
      const t = team(s, a.team), i = ci(w, a.country);
      if (!t || i < 0 || !TASK_IDS.includes(a.task)) return R('bad_params');
      if (t.st === 'transit' || t.st === 'returning') return R('team_busy');
      if (t.st === 'active' && t.ci === i && t.task === a.task) return R('already_there');
      if (a.task === 'ring' && !s.main.vax.ready) return R('need_vaccine');
      return null;
    },
    cost: (s, w, a) => { const t = team(s, a.team); return { funds: t && t.st === 'active' && t.ci === ci(w, a.country) ? 0 : 2, pc: 0 }; },
    run: (s, w, a) => {
      const t = team(s, a.team), i = ci(w, a.country);
      if (t.st === 'active' && t.ci === i) { t.task = a.task; t.since = s.day; return; }
      t.from = t.ci; t.eta = s.day + travelDays(s, w, t.ci, i); t.ci = i; t.task = a.task; t.st = 'transit';
      s.stats.deployments++;
      emit(s, { type: 'team', key: 'sim.news.team_dispatched', params: { team: t.id, country: countryParam(w, i), days: t.eta - s.day }, ci: i, team: t.id, from: t.from, eta: t.eta, sev: 'info' });
    },
  },
  'team.recall': {
    check: (s, w, a) => { const t = team(s, a.team); return !t ? R('bad_params') : t.st === 'idle' || t.st === 'returning' ? R('team_idle') : null; },
    cost: () => ({ funds: 0, pc: 0 }),
    run: (s, w, a) => { const t = team(s, a.team); t.from = t.ci; t.eta = s.day + travelDays(s, w, t.ci, s.hqCi); t.st = 'returning'; t.task = null; },
  },
  'team.hire': {
    check: (s) => (s.teams.length >= 10 ? R('max_teams') : null),
    cost: (s) => ({ funds: 30 + 10 * s.stats.teamsHired, pc: 0 }),
    run: (s) => { s.teams.push({ id: s.nextTeam++, st: 'idle', ci: s.hqCi, task: null, eta: 0, from: s.hqCi, since: 0 }); s.stats.teamsHired++; },
  },
  'npi.posture': {
    check: (s, w, a) => (!scopeCountries(w, a.scope, s) || !POSTURES.some((p) => p.id === a.posture) ? R('bad_params') : !detected(s) ? R('need_detection') : null),
    cost: (s, w, a) => ({ funds: 0, pc: POSTURE_PC[POSTURES.findIndex((p) => p.id === a.posture)] * SCOPE_MUL[a.scope.kind] }),
    key: (a) => scopeKey(a.scope),
    run: (s, w, a) => runPosture(s, w, a, false),
  },
  'npi.coordinate': {
    check: (s, w, a) => (!scopeCountries(w, a.scope, s) || a.scope.kind === 'global' || !POSTURES.some((p) => p.id === a.posture && p.floor > 0) ? R('bad_params') : !pheicOn(s) ? R('need_pheic') : null),
    cost: (s, w, a) => ({ funds: 0, pc: Math.round(POSTURE_PC[POSTURES.findIndex((p) => p.id === a.posture)] * SCOPE_MUL[a.scope.kind] * 1.4) }),
    key: (a) => scopeKey(a.scope),
    run: (s, w, a) => runPosture(s, w, a, true),
  },
  'npi.recommend': {
    check: (s, w, a) => (!scopeCountries(w, a.scope, s) || !Object.prototype.hasOwnProperty.call(NPI_INDEX, a.npi) || ![0, 1, 2, 3].includes(a.level) ? R('bad_params') : !detected(s) ? R('need_detection') : null),
    cost: (s, w, a) => ({ funds: 0, pc: SCOPE_MUL[a.scope.kind] }),
    key: (a) => scopeKey(a.scope) + ':' + a.npi,
    run: (s, w, a) => {
      const list = scopeCountries(w, a.scope, s), m = s.main, k = NPI_INDEX[a.npi]; let ok = 0;
      const floor = 0.15 + (a.level / 3) * (NPIS[k].econ + NPIS[k].fat * 0.05) * 6;
      for (const i of list) {
        const idx = i * NPI_COUNT + k;
        if (a.level === 0) { m.pinLv[idx] = 0; m.pinUntil[idx] = 0; ok++; continue; }
        if (rnd(s.rng) < adoptionProb(s, w, i, Math.min(0.95, floor), 0.1)) { m.pinLv[idx] = a.level; m.pinUntil[idx] = s.day + 60; ok++; }
      }
      markCoord(s);
      emit(s, { type: 'news', key: 'sim.news.npi_result', params: { adopted: ok, total: list.length, npi: '@' + NPIS[k].nameKey }, sev: ok ? 'info' : 'warn' });
    },
  },
  'npi.fund': {
    check: (s, w, a) => (ci(w, a.country) < 0 ? R('bad_params') : null),
    cost: (s, w, a) => ({ funds: Math.round(clamp(wcache(w).gdp[ci(w, a.country)] * 2e-5, 4, 400) * s.mods.supportCost), pc: 0 }),
    key: (a) => a.country,
    run: (s, w, a) => { const i = ci(w, a.country); s.main.sub[i] = s.day + 90; s.rel[i] = clamp((s.rel[i] || 0) + 0.1, -0.6, 0.6); markCoord(s); },
  },
  'travel.advisory': {
    check: (s, w, a) => (![0, 1, 2].includes(a.level) ? R('bad_params') : !detected(s) ? R('need_detection') : [0, 0.15, 0.3][a.level] === s.main.g.travelAdv ? R('already_set') : null),
    cost: (s, w, a) => ({ funds: 0, pc: a.level ? 3 : 0 }),
    run: (s, w, a) => { s.main.g.travelAdv = [0, 0.15, 0.3][a.level]; s.meters.sol = clamp01(s.meters.sol - 0.015 * a.level); s.flags.travelAdv = a.level; },
  },
  'hs.ppe': countryAction('ppe', 8, 120),
  'hs.oxygen': countryAction('oxy', 10, 120),
  'hs.surge': countryAction('surge', 14, 120),
  'hs.treat': countryAction('tx', 10, 120, (s) => (s.main.tx.ready ? null : R('need_therapeutic'))),
  'rd.start': {
    check: (s, w, a) => {
      const t = TECH_BY_ID[a.tech]; if (!t) return R('bad_params');
      const b = techBlocked(s, t); if (b) return b;
      return activeResearch(s).length >= researchSlots(s) ? R('no_slot') : null;
    },
    cost: (s, w, a) => {
      const t = TECH_BY_ID[a.tech], rs = s.tech[a.tech];
      return { funds: rs && rs.st === 'stalled' ? t.stages[rs.stage].cost : techStartCost(s, t), pc: 0 };
    },
    run: (s, w, a) => {
      const rs = s.tech[a.tech];
      if (rs && rs.st === 'stalled') { rs.st = 'active'; return; }
      s.tech[a.tech] = { st: 'active', p: 0, stage: 0, boost: 0, startDay: s.day, doneDay: -1, n: rs?.n || 0 };
      s.stats.rdSpend += techStartCost(s, TECH_BY_ID[a.tech]);
    },
  },
  'rd.boost': {
    check: (s, w, a) => { const rs = s.tech[a.tech]; return !TECH_BY_ID[a.tech] ? R('bad_params') : !rs || rs.st !== 'active' ? R('tech_inactive') : rs.boost ? R('already_set') : null; },
    cost: (s, w, a) => ({ funds: Math.round(TECH_BY_ID[a.tech].cost * 0.3), pc: 0 }),
    run: (s, w, a) => { s.tech[a.tech].boost = 1; },
  },
  'rd.cancel': {
    check: (s, w, a) => { const rs = s.tech[a.tech]; return !TECH_BY_ID[a.tech] ? R('bad_params') : !rs || (rs.st !== 'active' && rs.st !== 'stalled') ? R('tech_inactive') : null; },
    cost: () => ({ funds: 0, pc: 0 }),
    run: (s, w, a) => { delete s.tech[a.tech]; },
  },
  'vax.policy': {
    check: (s, w, a) => (!VAX_POLICIES.some((p) => p.id === a.policy) ? R('bad_params') : (s.vaxPolicySet || 'donor') === a.policy && s.vaxPolicySet ? R('already_set') : null),
    cost: (s) => ({ funds: 0, pc: s.vaxPolicySet ? 4 : 0 }),
    run: (s, w, a) => {
      s.vaxPolicySet = a.policy; s.main.vax.policy = a.policy;
      s.meters.sol = clamp01(s.meters.sol + (a.policy === 'equity' ? 0.04 : a.policy === 'donor' ? -0.05 : 0));
      s.flags['policy_' + a.policy] = 1;
    },
  },
  'vax.campaign': (() => {                                 // since round 4: country 'home' (or the home country's id) = every home node at once
    const one = countryAction('uptake', 8, 90, (s) => (s.main.vax.ready ? null : R('need_vaccine')));
    const all = (s, a) => !!s.nat && (a.country === 'home' || a.country === s.nat.home);
    const homes = (s) => { const out = []; for (let i = 0; i < s.nat.hm.length; i++) if (s.nat.hm[i]) out.push(i); return out; };
    return {
      check: (s, w, a) => (all(s, a) ? (s.main.vax.ready ? null : R('need_vaccine')) : one.check(s, w, a)),
      cost: (s, w, a) => (all(s, a) ? { funds: Math.round(0.7 * homes(s).reduce((x, i) => x + 8 * scale(s, w, i), 0)), pc: 0 } : one.cost(s, w, a)),
      key: (a) => a.country,
      run: (s, w, a) => { if (all(s, a)) { for (const i of homes(s)) grant(s, 'uptake', i, 90); markCoord(s); } else one.run(s, w, a); },
    };
  })(),
  'comms.briefing': {
    check: () => null, cost: () => ({ funds: 1, pc: 0 }),
    run: (s, w) => {
      const m = s.main, n = m.tru.length, cr = s.meters.cred;
      for (let i = 0; i < n; i++) { m.tru[i] = clamp(m.tru[i] + 0.006 * cr, 0.05, 0.95); m.info[i] = Math.max(0.01, m.info[i] * (1 - 0.04 * cr)); }
      if (detected(s)) { s.meters.conf = clamp01(s.meters.conf + 0.006); if (s.detect.chk.comms < 0) s.detect.chk.comms = s.day; }
      s.stats.briefings++;
    },
  },
  'comms.rumor': {
    check: (s) => (s.surv.rumor >= 3 ? R('max_level') : s.builds.some((b) => b.id === 'rumor') ? R('in_progress') : null),
    cost: (s) => ({ funds: RUMOR.cost[s.surv.rumor], pc: 0 }),
    run: (s) => { s.builds.push({ id: 'rumor', level: s.surv.rumor + 1, until: s.day + RUMOR.days[s.surv.rumor] }); },
  },
  'comms.community': countryAction('comms', 5, 120),
  'comms.transparency': {
    check: (s) => (s.flags.openData ? R('already_set') : null), cost: () => ({ funds: 15, pc: 5 }),
    run: (s) => { s.flags.openData = 1; s.meters.cred = clamp01(s.meters.cred + 0.08); s.meters.sol = clamp01(s.meters.sol + 0.03); },
  },
  'gov.committee': {
    check: (s) => (!detected(s) ? R('need_detection') : null), cost: () => ({ funds: 2, pc: 5 }),
    run: (s) => { s.pheic.committee = s.day; s.meters.sol = clamp01(s.meters.sol + 0.015); },
  },
  'gov.pheic': {
    check: (s) => (pheicOn(s) ? R('already_set') : s.pheic.committee < 0 || s.day - s.pheic.committee > 60 ? R('need_committee') : null),
    cost: (s) => ({ funds: 0, pc: Math.round(18 * s.mods.pheicCost) }),
    run: (s, w) => { declarePheic(s, w); },
  },
  'gov.endpheic': {
    check: (s) => (!pheicOn(s) ? R('need_pheic') : s.day - s.pheic.declared < 30 ? R('too_soon') : null), cost: () => ({ funds: 0, pc: 2 }),
    run: (s) => {
      s.pheic.ended = s.day;
      if (s.main.tot.r7 * 7 < 200 || s.main.tot.d7 < s.stats.peakD7 * 0.1) s.meters.conf = clamp01(s.meters.conf + 0.03);
      else { s.meters.cred = clamp01(s.meters.cred - 0.1); s.flags.pheicEndedEarly = 1; }
      emit(s, { type: 'milestone', key: 'sim.news.pheic_ended', sev: 'info' });
    },
  },
  'gov.donor': {
    check: (s) => (!detected(s) ? R('need_detection') : null), cost: () => ({ funds: 0, pc: 8 }),
    run: (s) => {
      const m = s.main, th = clamp01(Math.log10(1 + m.tot.r7 * 7) / 5);
      const amt = Math.round((110 + 520 * th * (pheicOn(s) ? 1.4 : 1)) * (0.4 + 0.8 * s.meters.conf) * s.mods.donor * (0.6 + 0.7 * s.meters.sol));
      s.res.funds += amt; s.stats.donorFunds += amt; s.meters.sol = clamp01(s.meters.sol + 0.02);
      emit(s, { type: 'news', key: 'sim.news.donor_pledges', params: { amount: amt }, sev: 'good' });
    },
  },
  'gov.ihr': {
    check: (s, w, a) => (ci(w, a.country) < 0 ? R('bad_params') : null), cost: () => ({ funds: 0, pc: 3 }), key: (a) => a.country,
    run: (s, w, a) => {
      const i = ci(w, a.country);
      if (s.main.con[i]) { if (rnd(s.rng) < 0.35 + 0.45 * s.meters.cred) reveal(s, w, i); else emit(s, { type: 'news', key: 'sim.news.ihr_stonewalled', params: { country: countryParam(w, i) }, ci: i, sev: 'warn' }); }
      else { grant(s, 'asc', i, 30); if (s.detect.detectDay >= 0 && s.detect.notifyDay < 0) s.detect.notifyDue = s.day + 1; emit(s, { type: 'news', key: 'sim.news.ihr_cooperated', params: { country: countryParam(w, i) }, ci: i, sev: 'info' }); }
    },
  },
  'gov.pressure': {
    check: (s, w, a) => (ci(w, a.country) < 0 ? R('bad_params') : null), cost: () => ({ funds: 0, pc: 6 }), key: (a) => a.country,
    run: (s, w, a) => {
      const i = ci(w, a.country);
      if (s.main.con[i] && rnd(s.rng) < 0.85) reveal(s, w, i);
      s.rel[i] = clamp((s.rel[i] || 0) - 0.3, -0.6, 0.6); s.meters.sol = clamp01(s.meters.sol - 0.03); s.flags.pressured = (s.flags.pressured || 0) + 1;
    },
  },
  'gov.incentive': {
    check: (s, w, a) => (ci(w, a.country) < 0 ? R('bad_params') : null),
    cost: (s, w, a) => ({ funds: Math.round(15 * scale(s, w, ci(w, a.country))), pc: 0 }), key: (a) => a.country,
    run: (s, w, a) => {
      const i = ci(w, a.country);
      if (s.main.con[i] && rnd(s.rng) < 0.7) reveal(s, w, i);
      s.rel[i] = clamp((s.rel[i] || 0) + 0.3, -0.6, 0.6); s.meters.sol = clamp01(s.meters.sol + 0.01);
    },
  },
};

// ------------------------------------------------------------------------------------------------ public API
/** Declare a public health emergency of international concern (the gov.pheic action and the `pheic` event effect). */
function declarePheic(s, w) {
  if (pheicOn(s) || s.detect.detectDay < 0) return;
      const m = s.main, since = s.day - s.detect.detectDay;
      const justified = m.tot.affected >= 3 || m.tot.rep >= 500 || (s.path.ifr > 0.1 && m.tot.rep >= 40);
      const late = m.tot.affected > 30 && since > 90;
      s.pheic.declared = s.day; s.pheic.ended = -1; s.stats.pheicDay = s.stats.pheicDay ?? s.day;
      if (!justified) { s.meters.cred = clamp01(s.meters.cred - 0.08); s.meters.conf = clamp01(s.meters.conf - 0.03); s.flags.pheicPremature = 1; }
      else { s.meters.cred = clamp01(s.meters.cred + (late ? 0.01 : 0.06)); s.meters.conf = clamp01(s.meters.conf + (late ? -0.02 : 0.04)); if (late) s.flags.pheicLate = 1; else s.flags.pheicTimely = 1; }
      s.meters.sol = clamp01(s.meters.sol + 0.05);
      emit(s, { type: 'milestone', key: 'sim.news.pheic_declared', params: { countries: m.tot.affected }, sev: 'critical', cine: 'pheic' });
}
HOOKS.pheic = (state, world) => declarePheic(state, world);

const BOARD_DEFS = BOARD_ACTIONS.map((a) => Object.freeze({ ...a, nameKey: `sim.action.${a.id}.name`, descKey: `sim.action.${a.id}.desc`, params: Object.freeze(a.params), cooldown: 0, modes: BOTH }));
const INFO_DEFS = INFO_ACTIONS.map((a) => Object.freeze({ ...a, nameKey: `sim.action.${a.id}.name`, descKey: `sim.action.${a.id}.desc`, params: Object.freeze(a.params), cooldown: 0, modes: BOTH }));
const GEN_DEFS = GENOMICS_ACTIONS.map((a) => Object.freeze({ ...a, nameKey: `sim.action.${a.id}.name`, descKey: `sim.action.${a.id}.desc`, params: Object.freeze(a.params), modes: BOTH }));
const RSV_DEFS = RESERVOIR_ACTIONS.map((a) => Object.freeze({ ...a, nameKey: `sim.action.${a.id}.name`, descKey: `sim.action.${a.id}.desc`, params: Object.freeze(a.params), modes: BOTH }));
const EXT_BY_ID = Object.fromEntries([...NATIONAL_ACTIONS, ...BOARD_DEFS, ...INFO_DEFS, ...RSV_DEFS, ...GEN_DEFS].map((a) => [a.id, a]));
const EXT_H = { ...NATIONAL_HANDLERS, ...BOARD_HANDLERS, ...INFO_HANDLERS, ...RESERVOIR_HANDLERS, ...GENOMICS_HANDLERS };
const CUSTOM_PARAMS = { none: Object.freeze([]), home: Object.freeze([]), node: Object.freeze([{ name: 'country', type: 'country' }]), region: Object.freeze([{ name: 'scope', type: 'scope' }]) };
/** Handler for a declarative ActionDef (config.extraActions). */
function customHandler(def) {
  const tci = (s, w, a) => (def.target === 'node' ? ci(w, a.country) : def.target === 'region' ? ((scopeCountries(w, a.scope, s) || [])[0] ?? -1) : def.target === 'home' ? (s.nat ? HOOKS.homeList(s, w)[0] : s.hqCi) : -1);
  return {
    check: (s, w, a) => {
      const i = tci(s, w, a);
      if ((def.target === 'node' || def.target === 'region') && i < 0) return R('bad_params');
      if (def.target === 'region' && a.scope.kind !== 'region') return R('bad_params');
      if (def.target === 'node' && s.nat && authority(s, w, i) === 'foreign') return R('no_authority');
      if (def.maxUses && (s.uses?.[def.id] || 0) >= def.maxUses) return R('max_uses');
      if (def.unlock) { const c = s.board?.committed?.[def.unlock.axis]; if (!c || c.opt !== def.unlock.option) return R('need_commitment'); }
      if (def.requires && !evalCondition(s, w, def.requires, i)) return R('requirements');
      return null;
    },
    cost: (s, w, a) => { const i = tci(s, w, a); const k = def.costScale === 'node' && i >= 0 ? scale(s, w, i) : 1; return { funds: Math.round(def.cost.funds * k), pc: def.cost.pc }; },
    key: (a) => (def.target === 'node' ? a.country : def.target === 'region' ? scopeKey(a.scope) : ''),
    run: (s, w, a) => {
      const i = tci(s, w, a);
      (s.uses || (s.uses = {}))[def.id] = (s.uses[def.id] || 0) + 1;
      applyEffects(s, w, def.effects, i);
      if (def.tool && HOOKS.tool) HOOKS.tool(s, w, def.tool, 1);
      markCoord(s);
    },
  };
}
const CUSTOM = new WeakMap();
function customOf(state) {
  const list = contentOf(state).xact;
  if (!list.length) return null;
  let c = CUSTOM.get(list);
  if (!c) { c = { defs: {}, h: {} }; for (const d of list) { c.defs[d.id] = Object.freeze({ ...d, params: CUSTOM_PARAMS[d.target], modes: d.modes || BOTH, custom: true, nameKey: d.nameKey || null, descKey: d.descKey || null }); c.h[d.id] = customHandler(d); } CUSTOM.set(list, c); }
  return c;
}
function lookup(state, type) {
  if (typeof type !== 'string') return [null, null];
  if (Object.prototype.hasOwnProperty.call(CAT_BY_ID, type)) return [CAT_BY_ID[type], H[type]];
  if (Object.prototype.hasOwnProperty.call(EXT_BY_ID, type)) return [EXT_BY_ID[type], EXT_H[type]];
  const c = customOf(state);
  return c && Object.prototype.hasOwnProperty.call(c.defs, type) ? [c.defs[type], c.h[type]] : [null, null];
}
/**
 * Calendar years an action exists in (round 6): `def.era = {from?, to?}`. Pack actions that do not say so yet fall back on this
 * table, keyed by the last segment of their id (2020-era instruments that no earlier replay may offer).
 */
export const ACTION_ERA = Object.freeze({
  hotels: { from: 2020 }, arrival_pcr: { from: 2020 }, cold_chain: { from: 2020 }, efence: { from: 2020 }, footprints: { from: 2020 }, sms_checkin: { from: 2020 },
  rapid_mass: { from: 2020 }, wastewater: { from: 2015 }, cell_broadcast: { from: 2016 }, meme_team: { from: 2010 }, mask_ration: { from: 2020 },
});
export const eraOfAction = (def) => def.era || (def.custom ? ACTION_ERA[def.id.split('.').pop()] || null : null);
/** Why the current mode / era / game set-up rules this action out (null = allowed). */
function gate(state, def, a) {
  const mode = state.config.mode || 'global';
  if (!def.modes.includes(mode)) return R('wrong_mode');
  if (state.nat ? NATIONAL_HIDDEN.has(def.id) : def.id.startsWith('nat.')) return R('wrong_mode');
  if (def.cat === 'board' && !def.custom && !state.board) return R('wrong_mode');
  if (def.cat === 'info' && !def.custom && !state.info) return R('wrong_mode');
  if (def.cat === 'reservoir' && !def.custom && !state.rsv) return R('wrong_mode');
  if (def.cat === 'genomics' && !def.custom && !state.gen) return R('wrong_mode');
  if (!inEra(state, eraOfAction(def))) return R('era_unavailable');
  if (a && (def.id === 'rd.start' || def.id === 'rd.boost') && typeof a.tech === 'string' && !techInEra(state, a.tech)) return R('era_unavailable');
  const era = state.era;
  if (era) {
    if (denied(era.actions.deny, def.id) || denied(era.actions.deny, 'cat:' + def.cat)) return R('era_unavailable');
    if (a) {
      if (def.id === 'surv.upgrade' && typeof a.program === 'string' && (denied(era.actions.deny, 'surv.upgrade:' + a.program) || (era.survMax[a.program] !== undefined && state.surv[a.program] >= era.survMax[a.program]))) return R('era_unavailable');
      if ((def.id === 'npi.recommend') && typeof a.npi === 'string' && denied(era.actions.deny, 'npi:' + a.npi)) return R('era_unavailable');
      if (def.id === 'team.deploy' && typeof a.task === 'string' && denied(era.actions.deny, 'task:' + a.task)) return R('era_unavailable');
      if ((def.id === 'rd.start' || def.id === 'rd.boost') && typeof a.tech === 'string' && denied(era.tech.deny, a.tech)) return R('era_unavailable');
    }
  }
  return null;
}
function evaluate(state, world, a) {
  const [def, h] = lookup(state, a?.type);
  if (!h) return { reason: R('unknown_action') };
  if (state.ended) return { reason: R('game_over') };
  const g = gate(state, def, a);
  if (g) return { reason: g, cost: { funds: 0, pc: 0 } };
  if (DOMESTIC.has(def.id) && ci(world, a.country) >= 0 && authority(state, world, ci(world, a.country)) === 'foreign') return { reason: R('no_authority'), cost: { funds: 0, pc: 0 } };
  let reason = null, cost = { funds: 0, pc: 0 };
  try { reason = h.check(state, world, a); } catch { reason = R('bad_params'); }
  try { const c = h.cost(state, world, a); if (c && Number.isFinite(c.funds) && Number.isFinite(c.pc)) cost = c; else if (!reason) reason = R('bad_params'); } catch { if (!reason) reason = R('bad_params'); }
  if (state.era) { const k = (state.era.actions.costMul || 1) * (def.cat === 'research' ? state.era.tech.cost : 1); if (k !== 1) cost = { funds: Math.round(cost.funds * k), pc: cost.pc }; }
  let cooldown = 0; const cdKey = 'a:' + def.id + (h.key && !reason ? ':' + h.key(a) : '');
  if (!reason && def.cooldown) { const last = state.cd[cdKey]; if (last !== undefined && state.day - last < def.cooldown) { cooldown = def.cooldown - (state.day - last); reason = R('cooldown'); } }
  if (!reason && state.res.funds < cost.funds) reason = R('no_funds');
  if (!reason && state.res.pc < cost.pc) reason = R('no_pc');
  return { reason, cost, cooldown, def, h, cdKey };
}

/** Execute a player action. Returns { ok, reason?, result? }. Never throws on malformed input. */
export function applyAction(state, world, action) {
  if (!action || typeof action !== 'object') return { ok: false, reason: R('bad_params') };
  const ev = evaluate(state, world, action);
  if (ev.reason) return { ok: false, reason: ev.reason, cooldown: ev.cooldown || undefined };
  forkShadow(state);
  state.res.funds -= ev.cost.funds; state.res.pc -= ev.cost.pc;
  state.stats.spent += ev.cost.funds; state.stats.pcSpent += ev.cost.pc;
  if (ev.def.cooldown) state.cd[ev.cdKey] = state.day;
  const result = ev.h.run(state, world, action);
  if (ev.h.quiet) { state.seq++; return { ok: true, result }; }           // bookkeeping moves (chips, defaults) are not "actions"
  state.lastActionDay = state.day; state.stats.actions++;
  const entry = { type: action.type };
  for (const p of ev.def.params) { const v = p.type === 'scope' ? scopeKey(action.scope) : action[p.name]; if (v === null || ['string', 'number', 'boolean'].includes(typeof v)) entry[p.name] = v; }
  logT(state, 'action', entry);
  if (closesBorders(entry)) state.stats.borders = (state.stats.borders || 0) + 1;   // the timeline drops its middle in a long mission; this does not
  if (state.flagPrefix) state.flags[state.flagPrefix + '.f.act_' + action.type] = (state.flags[state.flagPrefix + '.f.act_' + action.type] || 0) + 1;
  return { ok: true, result };
}

function optionsFor(state, world, type, ctx) {
  switch (type) {
    case 'program': return SURV_PROGRAMS.map((p) => ({ value: p.id, labelKey: p.nameKey, level: state.surv[p.id] }));
    case 'task': return TASK_IDS.map((id) => ({ value: id, labelKey: `sim.task.${id}.name` }));
    case 'posture': return POSTURES.map((p) => ({ value: p.id, labelKey: p.nameKey }));
    case 'npi': return NPI_IDS.map((id) => ({ value: id, labelKey: `sim.npi.${id}.name` }));
    case 'level': return [0, 1, 2, 3].map((v) => ({ value: v, labelKey: 'sim.level.' + v }));
    case 'advisory': return [0, 1, 2].map((v) => ({ value: v, labelKey: 'sim.advisory.' + v }));
    case 'policy': return VAX_POLICIES.map((p) => ({ value: p.id, labelKey: p.nameKey }));
    case 'team': return state.teams.map((t) => ({ value: t.id, labelKey: 'sim.team.label', params: { n: t.id }, status: t.st }));
    case 'signal': return state.signals.filter((s) => s.st === 'new').map((s) => ({ value: s.id, labelKey: 'sim.signal.' + s.kind, params: { country: countryParam(world, s.ci) } }));
    case 'tech': return TECH_TREE.filter((t) => techInEra(state, t.id) && techBlocked(state, t) !== 'sim.reason.not_applicable').map((t) => ({ value: t.id, labelKey: t.nameKey }));
    case 'axis': return state.board ? state.board.axes.map((a) => ({ value: a.id, labelKey: 'sim.board.axis', id: a.id })) : [];
    case 'targeted': return state.board ? contentOf(state).targeted.map((t) => ({ value: t.id, labelKey: 'sim.board.targeted', id: t.id, axis: t.axis, option: t.option })) : [];
    case 'feed': case 'incident': case 'stance': return infoOptions(state, type) || [];
    case 'gensrc': case 'gencall': return genomicsOptions(type) || [];
    default: return reservoirOptions(type) || (state.nat ? nationalOptions(state, world, type) : null) || (ctx ? null : null);
  }
}

/**
 * What can be done now. `scope` (optional) = { kind:'country'|'region'|'global', id? } pre-fills country / scope params.
 * Each descriptor's first enumerable parameter is expanded into `options[]` with per-option availability and cost.
 */
/** Where the outbreak is as far as the player can know: the first place it was seen, else the most reported node, else a neutral default. */
function knownFocus(state, world) {
  const m = state.main, d = state.detect;
  if (d.originSeen >= 0) return d.originSeen;
  let best = -1; for (let i = 0; i < m.rc.length; i++) if (m.rc[i] > 0 && (best < 0 || m.rc[i] > m.rc[best])) best = i;
  if (best >= 0) return best;
  const home = state.nat ? HOOKS.homeList(state, world) : null;
  return home && home.length ? home[0] : 0;
}
export function listActions(state, world, scope, opts) {
  const out = [];
  const pre = {};
  if (scope && scope.kind === 'country') { pre.country = scope.id; pre.scope = scope; } else if (scope) pre.scope = scope; else pre.scope = { kind: 'global' };
  const custom = customOf(state);
  const all = [...ACTION_CATALOG, ...(state.nat ? NATIONAL_ACTIONS : []), ...(state.board ? BOARD_DEFS : []), ...(state.info ? INFO_DEFS : []), ...(state.rsv ? RSV_DEFS : []), ...(state.gen ? GEN_DEFS : []), ...(custom ? Object.values(custom.defs) : [])];
  const showHidden = !!(opts && opts.includeHidden);
  for (const def of all) {
    if (def.hidden && !showHidden) continue;             // since round 3: director-only actions
    const g = gate(state, def, null);
    if (g === R('wrong_mode')) continue;
    if (g && !showHidden && !inEra(state, eraOfAction(def))) continue;   // since round 6: what the year does not have is not on the menu
    const d = { id: def.id, cat: def.cat, nameKey: def.nameKey, descKey: def.descKey, params: def.params.map((p) => ({ ...p })), cooldownDays: def.cooldown };
    const de = eraOfAction(def); if (de) d.era = { ...de };
    if (def.custom) { d.custom = true; if (def.name) d.name = def.name; if (def.desc) d.desc = def.desc; if (def.tags) d.tags = def.tags; }
    if (g) { d.available = false; d.reason = g; d.cost = { funds: 0, pc: 0 }; out.push(d); continue; }
    const base = { type: def.id };
    const needsCountry = def.params.some((p) => p.type === 'country');
    for (const p of def.params) if (p.type === 'country' && pre.country) base.country = pre.country; else if (p.type === 'scope') base.scope = pre.scope;
    if (state.nat && base.scope && base.scope.kind === 'global') base.scope = { kind: 'home' };
    const enumP = def.params.find((p) => !['country', 'scope', 'chips', 'option'].includes(p.type));
    const second = def.params.filter((p) => !['country', 'scope', 'chips', 'option'].includes(p.type))[1];
    if (enumP) {
      const opts = optionsFor(state, world, enumP.type) || [];
      const fill = {};
      if (second) { const so = optionsFor(state, world, second.type) || []; if (so.length) fill[second.name] = ['level', 'tier', 'alert'].includes(second.type) ? 1 : so[0].value; }
      if (def.id === 'team.deploy' && !base.country) base.country = world.countries[knownFocus(state, world)].id;   // never the hidden true origin
      d.options = opts.map((o) => {
        const ev = evaluate(state, world, { ...base, ...fill, [enumP.name]: o.value });
        return { ...o, available: !ev.reason, reason: ev.reason || undefined, cost: ev.cost, cooldown: ev.cooldown || undefined };
      });
      d.available = d.options.some((o) => o.available);
      const firstBad = d.options.find((o) => !o.available);
      d.reason = d.available ? undefined : (firstBad ? firstBad.reason : R('no_options'));
      d.cost = (d.options.find((o) => o.available) || d.options[0] || { cost: { funds: 0, pc: 0 } }).cost;
    } else if (needsCountry && !base.country) {
      d.available = !state.ended; d.reason = state.ended ? R('game_over') : undefined; d.needsTarget = true; d.cost = { funds: 0, pc: 0 };
    } else {
      const ev = evaluate(state, world, base);
      d.available = !ev.reason; d.reason = ev.reason || undefined; d.cost = ev.cost; d.cooldown = ev.cooldown || undefined;
    }
    out.push(d);
  }
  return out;
}

/** Cost / availability preview for one fully-specified action (no side effects). */
export function previewAction(state, world, action) {
  const ev = evaluate(state, world, action || {});
  return { ok: !ev.reason, reason: ev.reason || undefined, cost: ev.cost, cooldown: ev.cooldown || undefined };
}
