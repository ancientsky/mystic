// Declarative decision-event engine. Event content is pure JSON (conditions + effects DSL, no functions),
// so it can be authored as data (see docs/SIM_API.md §Events). Built-ins live in events-core.js; more arrive
// through config.extraEvents.
import { rnd, rndInt, rndPick } from './rng.js';
import { NPI_INDEX, NPI_COUNT, SURV_IDS, DIFFICULTIES } from './catalogs.js';
import { TECH_BY_ID, grantTech } from './tech.js';
import { wcache } from './worldcache.js';
import { clamp, clamp01, emit, logT, countryParam, calDate } from './util.js';
import { forkShadow } from './cf.js';
import { contentOf } from './registry.js';

const OPS = ['==', '!=', '>', '>=', '<', '<='];
export const EVENT_GLOBAL_VARS = ['day', 'daysSinceDetection', 'detected', 'identified', 'pheic', 'funds', 'pc', 'teams', 'teamsIdle', 'trust', 'economy',
  'confidence', 'credibility', 'solidarity', 'infodemic', 'repCases', 'repDeaths', 'cases7', 'deaths7', 'countriesAffected', 'rt', 'variants',
  'vaxReady', 'vaxCoverage', 'overloaded', 'stringency', 'difficulty', 'doctrine', 'scenario', 'mode', 'vaxPolicy', 'sc.r0', 'sc.ifr', 'sc.novel',
  'surv.ebs', 'surv.sentinel', 'surv.labnet', 'surv.genomics', 'surv.wastewater', 'surv.border', 'surv.rumor', 'coercion', 'objectivesDone', 'objectivesFailed'];
export const EVENT_TARGET_VARS = ['t.pop', 't.income', 't.gov', 't.transp', 't.trust', 't.compliance', 't.fatigue', 't.econ', 't.concealing', 't.repCases',
  't.cases7', 't.deaths7', 't.incidence', 't.stringency', 't.alert', 't.infodemic', 't.hospLoad', 't.vaxCov', 't.hasTeam', 't.isOrigin', 't.tourism',
  't.airPax', 't.wash', 't.region', 't.climate', 't.rel', 't.id', 't.hcw', 't.own', ...Object.keys(NPI_INDEX).map((k) => 't.npi.' + k)];
export const EVENT_WRITE_GLOBAL = ['funds', 'pc', 'confidence', 'credibility', 'solidarity', 'trust', 'infodemic', 'fatigue'];
export const EVENT_WRITE_TARGET = ['t.trust', 't.fatigue', 't.econ', 't.infodemic', 't.alert', 't.rel', 't.hcw'];
export const EVENT_EFFECT_OPS = ['add', 'set', 'mul', 'flag', 'news', 'npi', 'posture', 'seed', 'tech', 'team', 'grant', 'income', 'vax', 'surv', 'chance', 'trigger', 'reveal', 'conceal',
  'meter', 'nat', 'evidence', 'tool', 'process', 'sim', 'cast', 'pheic', 'incident', 'integrity', 'narrative', 'statement'];                     // since round 2
// --- since round 2 -------------------------------------------------------------------------------------------
/** Variables computed over the player's own territory (national mode; in global mode they equal the world figures). */
export const EVENT_HOME_VARS = ['home.pop', 'home.repCases', 'home.repDeaths', 'home.deaths', 'home.deathsTrue', 'home.deathsPerMillion', 'home.casesPerMillion', 'home.cases7', 'home.deaths7',
  'home.cases60', 'home.incidence', 'home.rt', 'home.hospLoad', 'home.hospOverloadDays', 'home.trust', 'home.economy', 'home.infodemic', 'home.fatigue', 'home.compliance', 'home.vaxCoverage',
  'home.nodesAffected', 'home.stringency', 'home.zeroDays', 'home.local7', 'home.imported7'];
export const EVENT_NAT_VARS = ['nat.alert', 'nat.alertSuggested', 'nat.phase', 'nat.friction', 'nat.strategy', 'nat.traceLoad', 'nat.isoLoad', 'nat.quarLoad', 'nat.border.maxTier', 'nat.border.minTier',
  'nat.vaxStock', 'nat.vaxOrdered', 'nat.masksDays', 'nat.staffFree', 'nat.untraced', 'nat.vaxLagDays', 'nat.peakBurn', 'nat.closedDays', 'nat.rationing', 'nat.briefings', 'nat.importedCaught'];
export const EVENT_WORLD_VARS = ['world.repCases', 'world.repDeaths', 'world.cases7', 'world.deaths7', 'world.trust', 'world.economy', 'world.rt', 'world.vaxCoverage', 'world.countriesAffected', 'world.infodemic'];
export const EVENT_CAL_VARS = ['month', 'year', 'dayOfMonth', 'dayOfYear', 'era.year', 'festivalNow', 'trigger', 'act', 'aftermath', 'aftermathDay'];
/** Variable name prefixes with an open-ended suffix: `meter.<id>` (custom meters), `board.<axis>` (committed option id or ''). */
export const EVENT_VAR_PREFIXES = ['meter.', 'board.'];
/** Late-bound providers registered by national.js / board.js (keeps this module free of import cycles). */
export const HOOKS = { natVar: null, natOp: null, evidence: null, tool: null, festival: null, homeList: null, sim: null };
/** Levers of the `nat` effect op (national mode). */
export const EVENT_NAT_KEYS = ['alert', 'tier', 'test', 'crew', 'hotel', 'facility', 'isoBeds', 'traceStaff', 'tests', 'antivirals', 'vaxStock', 'vaxSlip', 'strategy', 'wards', 'maskProd', 'ration'];
/** Hooks of the `sim` effect op: direct nudges of the epidemic model (see SIM_API §19). */
export const EVENT_SIM_HOOKS = ['source', 'exposure', 'env', 'ipc', 'trace', 'ascertain', 'lockdown', 'quarantine_fix', 'panic', 'alert', 'misalloc', 'solidarity', 'steroids', 'care', 'theatre'];
let EXTRA_VARS = null;                                   // flag names of config-declared meters, valid as variables while validating
const SCOPES = ['target', 'region', 'neighbors', 'all', 'home'];
const GRANTS = ['asc', 'ppe', 'oxy', 'surge', 'tx', 'uptake', 'comms'];
const MODES = ['global', 'national'];
const BAD_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/** Player authority over node ci: 'recommend' (global mode), 'direct' (own jurisdiction, national mode) or 'foreign'. */
export function authority(state, world, ci) {
  if ((state.config.mode || 'global') !== 'national') return 'recommend';
  const c = world.countries[ci], home = state.config.home;
  return home && (c.id === home || c.parent === home) ? 'direct' : 'foreign';
}

// ------------------------------------------------------------------------------------------------ variables
const HOME_ALIAS = { trust: 'home.trust', economy: 'home.economy', infodemic: 'home.infodemic', repCases: 'home.repCases', repDeaths: 'home.repDeaths', cases7: 'home.cases7', deaths7: 'home.deaths7',
  rt: 'home.rt', vaxCoverage: 'home.vaxCoverage', stringency: 'home.stringency' };
function gvar(state, world, name) {
  const m = state.main, me = state.meters;
  // in national mode the unprefixed epidemic / society globals describe the player's own territory (world.* = the planet)
  if (state.nat && HOOKS.natVar && Object.prototype.hasOwnProperty.call(HOME_ALIAS, name)) return HOOKS.natVar(state, world, HOME_ALIAS[name]);
  switch (name) {
    case 'day': return state.day;
    case 'daysSinceDetection': return state.detect.detectDay < 0 ? -1 : state.day - state.detect.detectDay;
    case 'detected': return state.detect.detectDay >= 0 ? 1 : 0;
    case 'identified': return state.know.identified ? 1 : 0;
    case 'pheic': return m.g.pheic ? 1 : 0;
    case 'funds': return state.res.funds;
    case 'pc': return state.res.pc;
    case 'teams': return state.teams.length;
    case 'teamsIdle': return state.teams.filter((t) => t.st === 'idle').length;
    case 'trust': return m.trust;
    case 'economy': return m.econ;
    case 'confidence': return me.conf;
    case 'credibility': return me.cred;
    case 'solidarity': return me.sol;
    case 'infodemic': return m.infodemic;
    case 'repCases': return m.tot.rep;
    case 'repDeaths': return m.tot.repD;
    case 'cases7': return m.tot.r7 * 7;
    case 'deaths7': return m.tot.d7 * 7;
    case 'countriesAffected': return m.tot.affected;
    case 'rt': return state.rtEst ?? 1;
    case 'variants': return m.strains.filter((s) => s.id > 0 && s.det).length;
    case 'vaxReady': return m.vax.ready ? 1 : 0;
    case 'vaxCoverage': return m.tot.vaxed;
    case 'overloaded': return m.tot.overload;
    case 'stringency': return m.tot.str;
    case 'difficulty': return DIFFICULTIES[state.config.difficulty].level;
    case 'doctrine': return state.config.doctrine;
    case 'scenario': return state.config.scenarioId;
    case 'mode': return state.config.mode || 'global';
    case 'vaxPolicy': return m.vax.policy;
    case 'sc.r0': return state.path.r0;
    case 'sc.ifr': return state.path.ifr;
    case 'sc.novel': return state.path.novel ? 1 : 0;
    case 'coercion': return state.stats.coercion;
    case 'objectivesDone': return state.objectives.done;
    case 'objectivesFailed': return state.objectives.failed;
    case 'month': return calDate(state.config.startISO, state.day).month;
    case 'year': return calDate(state.config.startISO, state.day).year;
    case 'dayOfMonth': return calDate(state.config.startISO, state.day).dom;
    case 'dayOfYear': return calDate(state.config.startISO, state.day).doy;
    case 'era.year': return state.era ? state.era.year : calDate(state.config.startISO, state.day).year;
    case 'festivalNow': return state.calNow && Object.keys(state.calNow.fest).length ? 1 : 0;
    case 'trigger': return state.endTrigger || (state.ended ? state.ended.trigger : '');
    case 'act': return state.board ? state.board.act : 0;
    case 'aftermath': return state.after ? 1 : 0;
    case 'aftermathDay': return state.after ? state.day - state.after.day : -1;
    default:
      if (name.startsWith('surv.')) return state.surv[name.slice(5)] ?? 0;
      if (state.mdefs) { const d = state.mdefs.find((x) => x.flag === name); if (d) return state.flags[d.flag] ?? d.init; }
      if (name.startsWith('meter.')) { const d = (state.mdefs || []).find((x) => x.id === name.slice(6)); return d ? (state.flags[d.flag] ?? d.init) : undefined; }
      if (name.startsWith('board.')) { const c = state.board?.committed?.[name.slice(6)]; return c ? c.opt : ''; }
      if (HOOKS.natVar && (name.startsWith('home.') || name.startsWith('nat.') || name.startsWith('world.'))) return HOOKS.natVar(state, world, name);
      return undefined;
  }
}
function tvar(state, world, ci, name) {
  if (ci < 0) return undefined;
  const m = state.main, c = world.countries[ci], wc = wcache(world);
  switch (name) {
    case 't.id': return c.id;
    case 't.pop': return wc.pop[ci];
    case 't.income': return c.income;
    case 't.gov': return c.gov;
    case 't.transp': return c.transp;
    case 't.trust': return m.tru[ci];
    case 't.compliance': return m.comp[ci];
    case 't.fatigue': return m.fat[ci];
    case 't.econ': return m.eco[ci];
    case 't.concealing': return m.con[ci];
    case 't.repCases': return m.rc[ci];
    case 't.cases7': return m.r7[ci] * 7;
    case 't.deaths7': return m.d7[ci] * 7;
    case 't.incidence': return m.r7[ci] * 7e5 / wc.pop[ci];
    case 't.stringency': return m.str[ci];
    case 't.alert': return m.alert[ci];
    case 't.infodemic': return m.info[ci];
    case 't.hospLoad': return m.occ[ci];
    case 't.vaxCov': return m.vax.doses[ci] / Math.max(1, wc.pop[ci] - m.NS[ci]);
    case 't.hasTeam': return state.teams.some((t) => t.st === 'active' && t.ci === ci) ? 1 : 0;
    case 't.isOrigin': return ci === m.origin ? 1 : 0;
    case 't.tourism': return c.tourism;
    case 't.airPax': return c.airPax;
    case 't.wash': return c.wash;
    case 't.region': return c.region;
    case 't.climate': return c.climate;
    case 't.rel': return state.rel[ci] || 0;
    case 't.hcw': return m.hcw[ci];
    case 't.own': return authority(state, world, ci) === 'direct' ? 1 : 0;
    default:
      if (name.startsWith('t.npi.')) { const k = NPI_INDEX[name.slice(6)]; return k === undefined ? undefined : m.npi[ci * NPI_COUNT + k]; }
      return undefined;
  }
}
export const readVar = (state, world, ci, name) => (name.startsWith('t.') ? tvar(state, world, ci, name) : gvar(state, world, name));

function cmp(a, op, b) {
  switch (op) { case '==': return a === b; case '!=': return a !== b; case '>': return a > b; case '>=': return a >= b; case '<': return a < b; case '<=': return a <= b; default: return false; }
}

/** Evaluate a condition tree. `ci` is the target country index or -1. Unknown / missing → false. */
export function evalCondition(state, world, cond, ci = -1) {
  if (cond == null) return true;
  if (typeof cond !== 'object') return false;
  if (Array.isArray(cond.all)) return cond.all.every((c) => evalCondition(state, world, c, ci));
  if (Array.isArray(cond.any)) return cond.any.some((c) => evalCondition(state, world, c, ci));
  if (cond.not !== undefined) return !evalCondition(state, world, cond.not, ci);
  if (typeof cond.v === 'string') { const a = readVar(state, world, ci, cond.v); return a === undefined ? false : cmp(a, cond.op, cond.x); }
  if (typeof cond.flag === 'string') { const f = Object.prototype.hasOwnProperty.call(state.flags, cond.flag) ? state.flags[cond.flag] : 0; return cond.op ? cmp(f, cond.op, cond.x) : !!f; }
  if (typeof cond.tech === 'string') return state.tech[cond.tech]?.st === (cond.st || 'done');
  if (typeof cond.tag === 'string') return state.path.tags.includes(cond.tag) || (state.xtags ? state.xtags.includes(cond.tag) : false);
  if (typeof cond.festival === 'string') return HOOKS.festival ? HOOKS.festival(state, cond.festival) : false;
  if (typeof cond.chance === 'number') return rnd(state.rng) < cond.chance;
  if (typeof cond.event === 'string') return ((state.events.count[cond.event] || 0) > 0) === (cond.fired !== false);
  if (typeof cond.choice === 'string') return state.events.choices[cond.choice] === cond.is;
  return false;
}

// ------------------------------------------------------------------------------------------------ validation
const knownGlobal = (v) => (EXTRA_VARS && EXTRA_VARS.has(v)) || EVENT_GLOBAL_VARS.includes(v) || EVENT_HOME_VARS.includes(v) || EVENT_NAT_VARS.includes(v) || EVENT_WORLD_VARS.includes(v) || EVENT_CAL_VARS.includes(v)
  || EVENT_VAR_PREFIXES.some((p) => v.startsWith(p) && v.length > p.length && v.length < 80);
function vCond(c, errs, path, allowTarget, depth = 0) {
  if (c == null) return;
  if (typeof c !== 'object' || Array.isArray(c)) { errs.push(`${path}: condition must be an object`); return; }
  if (depth > 6) { errs.push(`${path}: nesting too deep`); return; }
  for (const k of Object.keys(c)) if (BAD_KEYS.has(k)) errs.push(`${path}: forbidden key ${k}`);
  if (Array.isArray(c.all)) c.all.forEach((x, i) => vCond(x, errs, `${path}.all[${i}]`, allowTarget, depth + 1));
  else if (Array.isArray(c.any)) c.any.forEach((x, i) => vCond(x, errs, `${path}.any[${i}]`, allowTarget, depth + 1));
  else if (c.not !== undefined) vCond(c.not, errs, `${path}.not`, allowTarget, depth + 1);
  else if (typeof c.v === 'string') {
    const isT = c.v.startsWith('t.');
    if (isT ? !EVENT_TARGET_VARS.includes(c.v) : !knownGlobal(c.v)) errs.push(`${path}: unknown variable "${c.v}"`);
    if (isT && !allowTarget) errs.push(`${path}: target variable "${c.v}" used without a target`);
    if (!OPS.includes(c.op)) errs.push(`${path}: bad op "${c.op}"`);
    if (!['number', 'string', 'boolean'].includes(typeof c.x)) errs.push(`${path}: x must be number|string|boolean`);
  } else if (typeof c.flag === 'string') { if (c.op !== undefined && !OPS.includes(c.op)) errs.push(`${path}: bad op`); }
  else if (typeof c.tech === 'string') { if (!TECH_BY_ID[c.tech]) errs.push(`${path}: unknown tech "${c.tech}"`); }
  else if (typeof c.tag === 'string' || typeof c.event === 'string' || typeof c.festival === 'string') { /* ok */ }
  else if (typeof c.choice === 'string') { if (typeof c.is !== 'string') errs.push(`${path}: choice condition needs "is"`); }
  else if (typeof c.chance === 'number') { if (!(c.chance >= 0 && c.chance <= 1)) errs.push(`${path}: chance must be 0..1`); }
  else errs.push(`${path}: unrecognised condition`);
}
function vEffects(list, errs, path, hasTarget, depth = 0) {
  if (list === undefined) return;
  if (!Array.isArray(list)) { errs.push(`${path}: effects must be an array`); return; }
  if (depth > 3) { errs.push(`${path}: nesting too deep`); return; }
  list.forEach((e, i) => {
    const p = `${path}[${i}]`;
    if (!e || typeof e !== 'object' || Array.isArray(e)) { errs.push(`${p}: effect must be an object`); return; }
    for (const k of Object.keys(e)) if (BAD_KEYS.has(k)) errs.push(`${p}: forbidden key ${k}`);
    if (!EVENT_EFFECT_OPS.includes(e.op)) { errs.push(`${p}: unknown op "${e.op}"`); return; }
    if (e.when !== undefined) errs.push(...validateCondition(e.when, `${p}.when`, hasTarget));   // since round 2: conditional effect
    if (e.scope !== undefined && !SCOPES.includes(e.scope)) errs.push(`${p}: bad scope "${e.scope}"`);
    const needsT = e.scope !== 'all' && e.scope !== 'home';
    const num = (k) => { if (typeof e[k] !== 'number' || !Number.isFinite(e[k])) errs.push(`${p}: "${k}" must be a finite number`); };
    switch (e.op) {
      case 'add': case 'set': case 'mul':
        if (typeof e.v !== 'string') { errs.push(`${p}: missing v`); break; }
        if (e.v.startsWith('t.')) { if (!EVENT_WRITE_TARGET.includes(e.v)) errs.push(`${p}: "${e.v}" is not writable`); if (needsT && !hasTarget) errs.push(`${p}: needs a target`); }
        else if (!EVENT_WRITE_GLOBAL.includes(e.v) && !(EXTRA_VARS && EXTRA_VARS.has(e.v)) && !(e.v.startsWith('meter.') && e.v.length > 6)) errs.push(`${p}: "${e.v}" is not writable`);
        num('x'); break;
      case 'flag': if (typeof e.name !== 'string' || BAD_KEYS.has(e.name)) errs.push(`${p}: flag needs a name`); if (e.x !== undefined) num('x'); break;
      case 'news': if (typeof e.key !== 'string') errs.push(`${p}: news needs key`); break;
      case 'npi': if (!Object.prototype.hasOwnProperty.call(NPI_INDEX, e.npi)) errs.push(`${p}: unknown npi`); num('level'); num('days'); if (needsT && !hasTarget) errs.push(`${p}: needs a target`); break;
      case 'posture': num('floor'); num('days'); if (needsT && !hasTarget) errs.push(`${p}: needs a target`); break;
      case 'seed': num('x'); if (e.scope === 'all' || (!hasTarget && e.scope !== 'home')) errs.push(`${p}: seed needs a target scope`); break;
      case 'tech': if (!TECH_BY_ID[e.id]) errs.push(`${p}: unknown tech`); if (!['grant', 'progress', 'setback'].includes(e.do)) errs.push(`${p}: tech.do must be grant|progress|setback`); break;
      case 'team': num('x'); break;
      case 'grant': if (!GRANTS.includes(e.k)) errs.push(`${p}: unknown grant kind`); num('days'); if (e.scope === 'all' || (!hasTarget && e.scope !== 'home')) errs.push(`${p}: grant needs a target scope`); break;
      case 'income': if (!['boost', 'cut'].includes(e.mode)) errs.push(`${p}: income.mode must be boost|cut`); num('days'); break;
      case 'vax': break;
      case 'surv': if (![...SURV_IDS, 'rumor'].includes(e.id)) errs.push(`${p}: unknown programme`); num('x'); break;
      case 'pheic': break;
      case 'incident': case 'integrity': case 'narrative': case 'statement': if (HOOKS.cyberCheck) errs.push(...HOOKS.cyberCheck(e, p)); break;
      case 'chance': num('p'); vEffects(e.then || [], errs, `${p}.then`, hasTarget, depth + 1); vEffects(e.else || [], errs, `${p}.else`, hasTarget, depth + 1); break;
      case 'trigger': if (typeof e.id !== 'string') errs.push(`${p}: trigger needs id`); if (e.delay !== undefined) num('delay'); break;
      case 'reveal': case 'conceal': if (!hasTarget) errs.push(`${p}: needs a target`); break;
      case 'meter': if (typeof e.id !== 'string' || BAD_KEYS.has(e.id)) errs.push(`${p}: meter needs id`); num('x'); break;
      case 'nat': if (!EVENT_NAT_KEYS.includes(e.k)) errs.push(`${p}: unknown national lever "${e.k}"`); num('x'); if (e.mode !== undefined && !['add', 'set'].includes(e.mode)) errs.push(`${p}: mode must be add|set`); break;
      case 'evidence': if (typeof e.id !== 'string') errs.push(`${p}: evidence needs id`); break;
      case 'sim': if (!EVENT_SIM_HOOKS.includes(e.hook)) errs.push(`${p}: unknown sim hook "${e.hook}"`); num('x'); break;
      case 'cast': if (typeof e.who !== 'string' || typeof e.to !== 'string' || e.who.length > 64 || e.to.length > 64) errs.push(`${p}: cast needs who, to`); break;
      case 'tool': if (typeof e.id !== 'string' || BAD_KEYS.has(e.id)) errs.push(`${p}: tool needs id`); if (e.x !== undefined) num('x'); break;
      case 'process': if (!Number.isInteger(e.k) || e.k < 0 || e.k > 11) errs.push(`${p}: process needs index k`); num('mul'); break;
      default: break;
    }
  });
}

/** Validate a condition tree / an effect list on their own (since round 2). Return error strings ([] = valid). */
export function validateCondition(cond, path = 'cond', allowTarget = false) { const errs = []; vCond(cond, errs, path, allowTarget); return errs; }
export function validateEffects(list, path = 'effects', hasTarget = false) { const errs = []; vEffects(list, errs, path, hasTarget); return errs; }
/** Run `fn` with extra variable names (flag names of declared meters) accepted by the validators. */
export function withVars(vars, fn) { const prev = EXTRA_VARS; EXTRA_VARS = vars && vars.length ? new Set(vars) : null; try { return fn(); } finally { EXTRA_VARS = prev; } }

/** Strict structural validation of an EventDef. Returns { ok, errors[] }. */
export function validateEventDef(def) {
  const errs = [];
  if (!def || typeof def !== 'object' || Array.isArray(def)) return { ok: false, errors: ['event must be an object'] };
  for (const k of Object.keys(def)) if (BAD_KEYS.has(k)) errs.push(`forbidden key ${k}`);
  if (typeof def.id !== 'string' || !/^[a-z0-9_.-]{2,64}$/i.test(def.id)) errs.push('id must be a short string [a-z0-9_.-]');
  else if (BAD_KEYS.has(def.id)) errs.push('forbidden id');
  if (def.onTime !== undefined && typeof def.onTime !== 'boolean') errs.push('onTime must be a boolean');
  if (typeof def.titleKey !== 'string') errs.push('titleKey required');
  if (typeof def.bodyKey !== 'string') errs.push('bodyKey required');
  for (const k of ['weight', 'cooldown', 'minDay', 'maxDay']) if (def[k] !== undefined && !(typeof def[k] === 'number' && def[k] >= 0)) errs.push(`${k} must be a non-negative number`);
  if (def.modes !== undefined && !(Array.isArray(def.modes) && def.modes.every((x) => MODES.includes(x)))) errs.push('modes must be an array of global|national');
  const hasTarget = !!def.target;
  if (def.target) {
    if (typeof def.target !== 'object' || def.target.kind !== 'country') errs.push('target.kind must be "country"');
    else {
      vCond(def.target.where, errs, 'target.where', true);
      if (def.target.pick !== undefined && !['random', 'max', 'min'].includes(def.target.pick)) errs.push('target.pick must be random|max|min');
      if ((def.target.pick === 'max' || def.target.pick === 'min') && !EVENT_TARGET_VARS.includes(def.target.by)) errs.push('target.by must be a target variable');
    }
  }
  vCond(def.when, errs, 'when', false);
  vEffects(def.effects, errs, 'effects', hasTarget);
  if (!Array.isArray(def.choices)) errs.push('choices must be an array (may be empty for automatic events)');
  else {
    if (def.choices.length > 4) errs.push('at most 4 choices');
    const ids = new Set();
    def.choices.forEach((c, i) => {
      const p = `choices[${i}]`;
      if (!c || typeof c !== 'object') { errs.push(`${p}: must be an object`); return; }
      if (typeof c.id !== 'string' || ids.has(c.id)) errs.push(`${p}: unique string id required`); ids.add(c.id);
      if (typeof c.labelKey !== 'string') errs.push(`${p}: labelKey required`);
      vCond(c.requires, errs, `${p}.requires`, hasTarget);
      if (c.cost !== undefined && (!c.cost || typeof c.cost !== 'object' || [c.cost.funds, c.cost.pc].some((x) => x !== undefined && !(typeof x === 'number' && x >= 0)))) errs.push(`${p}: cost must be {funds?, pc?}`);
      vEffects(c.effects || [], errs, `${p}.effects`, hasTarget);
      if (c.followUp !== undefined && (!c.followUp || typeof c.followUp !== 'object' || typeof c.followUp.id !== 'string')) errs.push(`${p}: followUp must be {id, delay?}`);
    });
    if (def.choices.length && !def.choices.some((c) => c && !c.requires && !c.cost)) errs.push('at least one choice must be unconditional (no requires / cost)');
  }
  return { ok: errs.length === 0, errors: errs };
}

// ------------------------------------------------------------------------------------------------ effects
function scopeList(state, world, ci, scope) {
  if (scope === 'all') return null;                                 // null = every country
  if (scope === 'home') { const h = HOOKS.homeList ? HOOKS.homeList(state, world) : null; return h || (ci >= 0 ? [ci] : []); }   // own territory; global mode: the target
  if (ci < 0) return [];
  if (scope === 'region') { const r = world.countries[ci].region; return world.regions?.[r]?.members || [ci]; }
  if (scope === 'neighbors') return [ci, ...wcache(world).nbr[ci]];
  return [ci];
}
const W_ARR = { 't.trust': ['tru', 0.05, 0.95], 't.fatigue': ['fat', 0, 1], 't.econ': ['eco', 0.2, 1], 't.infodemic': ['info', 0.01, 0.98], 't.alert': ['alert', 0, 1], 't.hcw': ['hcw', 0.3, 1] };
function writeCountry(m, name, op, x, i) {
  const d = W_ARR[name]; if (!d) return;
  const arr = m[d[0]];
  arr[i] = clamp(op === 'add' ? arr[i] + x : op === 'mul' ? arr[i] * x : x, d[1], d[2]);
}
const each = (list, n, fn) => { if (list) for (const i of list) fn(i); else for (let i = 0; i < n; i++) fn(i); };
const GOOD_UP = { 't.trust': 1, 't.econ': 1, 't.hcw': 1, 't.rel': 1, funds: 1, pc: 1, confidence: 1, credibility: 1, solidarity: 1, trust: 1 };

export function applyEffects(state, world, effects, ci = -1, depth = 0) {
  if (!Array.isArray(effects) || depth > 4) return;
  const m = state.main, n = m.tru.length, harsh = DIFFICULTIES[state.config.difficulty].eventHarsh;
  // harsher difficulties amplify adverse additive effects only
  const adj = (e) => (e.op === 'add' && ((GOOD_UP[e.v] ? e.x < 0 : e.x > 0)) ? e.x * harsh : e.x);
  const num = (op, cur, x) => (op === 'add' ? cur + x : op === 'mul' ? cur * x : x);
  for (const e of effects) {
    if (e.when !== undefined && !evalCondition(state, world, e.when, ci)) continue;
    if (!e || typeof e !== 'object') continue;
    switch (e.op) {
      case 'add': case 'set': case 'mul': {
        const x = adj(e);
        if (e.v.startsWith('t.')) {
          const list = scopeList(state, world, ci, e.scope || 'target');
          if (e.v === 't.rel') each(list, n, (i) => { state.rel[i] = clamp(num(e.op, state.rel[i] || 0, x), -0.6, 0.6); });
          else each(list, n, (i) => writeCountry(m, e.v, e.op, x, i));
        } else if (e.v === 'funds') state.res.funds = Math.max(FUNDS_FLOOR, num(e.op, state.res.funds, x));
        else if (e.v === 'pc') state.res.pc = clamp(num(e.op, state.res.pc, x), 0, 100);
        else if (e.v === 'confidence') state.meters.conf = clamp01(num(e.op, state.meters.conf, x));
        else if (e.v === 'credibility') state.meters.cred = clamp01(num(e.op, state.meters.cred, x));
        else if (e.v === 'solidarity') state.meters.sol = clamp01(num(e.op, state.meters.sol, x));
        else if (e.v === 'trust' || e.v === 'infodemic' || e.v === 'fatigue') each(state.nat && HOOKS.homeList ? HOOKS.homeList(state, world) : null, n, (i) => writeCountry(m, 't.' + e.v, e.op, x, i));
        else if (state.mdefs) {                              // a declared meter, by flag name or as meter.<id>
          const md = state.mdefs.find((d) => d.flag === e.v || 'meter.' + d.id === e.v);
          if (md) state.flags[md.flag] = clamp(num(e.op, state.flags[md.flag] ?? md.init, e.x), 0, 100);
        }
        break;
      }
      case 'flag': if (!BAD_KEYS.has(e.name)) { const md = state.mdefs ? state.mdefs.find((d) => d.flag === e.name) : null; const v = e.add ? (state.flags[e.name] ?? (md ? md.init : 0)) + (e.x ?? 1) : (e.x ?? 1); state.flags[e.name] = md ? clamp(v, 0, 100) : v; } break;
      case 'meter': { const md = state.mdefs ? state.mdefs.find((d) => d.id === e.id) : null; if (md) state.flags[md.flag] = clamp(e.set ? e.x : (state.flags[md.flag] ?? md.init) + e.x, 0, 100); break; }
      case 'nat': if (HOOKS.natOp && state.nat) HOOKS.natOp(state, world, e, ci); break;
      case 'sim': if (HOOKS.sim) HOOKS.sim(state, world, e, ci); break;
      case 'cast': emit(state, { type: 'cast', key: 'sim.news.cast', who: e.who, to: e.to, sev: 'info' }); break;
      case 'evidence': if (HOOKS.evidence && state.board) HOOKS.evidence(state, world, e.id, 'event'); break;
      case 'tool': if (HOOKS.tool && state.board) HOOKS.tool(state, world, e.id, e.x ?? 1); break;
      case 'process': if (!state.procCtl && state.path.processes) state.procCtl = []; if (state.procCtl) { while (state.procCtl.length <= e.k) state.procCtl.push(1); state.procCtl[e.k] = clamp(state.procCtl[e.k] * e.mul, 0, 3); } break;
      case 'news': emit(state, { type: 'news', key: e.key, params: textParams(state, world, ci), sev: e.sev || 'info', ci: ci >= 0 ? ci : undefined }); break;
      case 'npi': each(scopeList(state, world, ci, e.scope || 'target'), n, (i) => { const idx = i * NPI_COUNT + NPI_INDEX[e.npi]; m.pinLv[idx] = clamp(Math.round(e.level), 0, 3); m.pinUntil[idx] = state.day + e.days; if (e.level === 0) m.npi[idx] = 0; }); break;
      case 'posture': each(scopeList(state, world, ci, e.scope || 'target'), n, (i) => { m.floor[i] = clamp01(e.floor); m.floorUntil[i] = state.day + e.days; if (e.floor === 0) m.ease[i] = state.day + e.days; }); break;
      case 'seed': {
        if (state.path.absent) break;                      // there is no pathogen to seed
        const list = scopeList(state, world, ci, e.scope || 'target') || [], wcp = wcache(world).pop;
        let tot = 0; if (e.scope === 'home') for (const i of list) tot += wcp[i];       // 'home': x in total, spread by population
        each(list, n, (i) => {
          let k = 0; for (let q = 1; q < m.strains.length; q++) if (m.strains[q].tot > m.strains[k].tot && !m.strains[q].agent) k = q;
          let want = e.x * harsh;
          if (e.scope === 'home') { want = want * wcp[i] / (tot || 1); const fl = Math.floor(want); want = fl + (rnd(state.rng) < want - fl ? 1 : 0); }
          const x = Math.min(Math.round(want), Math.max(0, m.S[i] - m.NS[i]));
          if (x > 0) { m.S[i] -= x; m.E[k][i] += x; m.C[k][i] += x; m.cum[i] += x; if (state.nat && state.nat.hm[i]) state.nat.seeded += x; }
        });
        break;
      }
      case 'tech': {
        const rs = state.tech[e.id];
        if (e.do === 'grant') grantTech(state, e.id, (ev) => emit(state, ev));
        else if (rs && rs.st === 'active') rs.p = Math.max(0, rs.p + (e.do === 'progress' ? 1 : -1) * (e.x ?? 15));
        break;
      }
      case 'team': {
        if (e.x > 0) for (let k = 0; k < e.x && state.teams.length < 12; k++) state.teams.push({ id: state.nextTeam++, st: 'idle', ci: state.hqCi, task: null, eta: 0, from: state.hqCi, since: 0 });
        else for (let k = 0; k < -e.x && state.teams.length > 1; k++) { const idx = Math.max(0, state.teams.findIndex((t) => t.st === 'active' && (ci < 0 || t.ci === ci))); state.teams.splice(idx, 1); state.stats.teamsLost++; }
        break;
      }
      case 'grant': each(scopeList(state, world, ci, e.scope || 'target') || [], n, (i) => state.grants.push({ k: e.k, ci: i, until: state.day + e.days })); break;
      case 'income': state.flags[e.mode === 'boost' ? 'incomeBoost' : 'incomeCut'] = state.day + e.days; break;
      case 'vax': {
        const vx = m.vax;
        if (typeof e.stock === 'number') vx.stock = Math.max(0, vx.stock + e.stock);
        if (typeof e.stockMul === 'number') vx.stock *= Math.max(0, e.stockMul);
        if (typeof e.rateMul === 'number' && e.rateMul > 0) { vx.rate *= e.rateMul; state.vaxRateMul *= e.rateMul; }
        break;
      }
      case 'surv': state.surv[e.id] = clamp(Math.round((state.surv[e.id] || 0) + e.x), 0, 3); break;
      case 'chance': {                                     // the roll is surfaced so the UI can show how the gamble came out
        const hit = rnd(state.rng) < e.p;
        emit(state, { type: 'outcome', key: (hit ? e.thenKey : e.elseKey) || (hit ? 'sim.outcome.roll.then' : 'sim.outcome.roll.else'), branch: hit ? 'then' : 'else', p: e.p, event: CTX.event, choice: CTX.choice, id: e.id,
          params: ci >= 0 ? { country: countryParam(world, ci) } : {}, sev: 'info', ci: ci >= 0 ? ci : undefined });
        applyEffects(state, world, hit ? e.then : e.else, ci, depth + 1); break;
      }
      case 'pheic': if (HOOKS.pheic) HOOKS.pheic(state, world, e); break;
      case 'incident': case 'integrity': case 'narrative': case 'statement': if (HOOKS.cyber) HOOKS.cyber(state, world, e, ci); break;
      case 'trigger': state.events.queue.push({ id: e.id, day: state.day + Math.max(1, Math.round(e.delay ?? 7)), ci }); break;
      case 'reveal': if (ci >= 0 && m.con[ci]) { m.con[ci] = 0; m.conX[ci] = state.day; } break;
      case 'conceal': if (ci >= 0) m.con[ci] = 1; break;
      default: break;
    }
  }
}

// ------------------------------------------------------------------------------------------------ engine
function pickTarget(state, world, def) {
  if (!def.target) return -1;
  const n = world.countries.length, cand = [];
  // built-in events in national mode happen at home (the commander has no say abroad)
  const hm = state.nat && state.coreEv && state.coreEv.includes(def.id) ? state.nat.hm : null;
  for (let i = 0; i < n; i++) if ((!hm || hm[i]) && evalCondition(state, world, def.target.where, i)) cand.push(i);
  if (!cand.length) return -2;
  if (def.target.pick === 'max' || def.target.pick === 'min') {
    const sgn = def.target.pick === 'max' ? 1 : -1; let best = cand[0], bv = -Infinity;
    for (const i of cand) { const v = sgn * (Number(tvar(state, world, i, def.target.by)) || 0); if (v > bv) { bv = v; best = i; } }
    return best;
  }
  return rndPick(state.rng, cand);
}

const CTX = { event: undefined, choice: undefined };
/** Live figures an event text may quote as {placeholders} besides {country} (raw numbers: the UI formats them). */
export const EVENT_TEXT_PARAMS = ['country', 'day', 'cases', 'deaths', 'newCases', 'newDeaths', 'affected', 'funds', 'trustPct', 'coveragePct', 'hospPct'];
function textParams(state, world, ci) {
  const m = state.main, a = state.nat ? state.nat.agg : null, p = ci >= 0 ? { country: countryParam(world, ci) } : {};
  p.day = state.day; p.funds = Math.round(state.res.funds);
  if (ci >= 0) { p.cases = m.rc[ci]; p.deaths = m.rd[ci]; p.newCases = Math.round(m.r7[ci]); p.newDeaths = Math.round(m.d7[ci]); p.trustPct = Math.round(m.tru[ci] * 100); p.hospPct = Math.round(m.occ[ci] * 100); }
  else if (a) { p.cases = a.rep; p.deaths = a.repD; p.newCases = Math.round(a.r7); p.newDeaths = Math.round(a.d7); p.trustPct = Math.round(a.trust * 100); p.hospPct = Math.round(a.occ * 100); p.coveragePct = Math.round(a.vax * 100); }
  else { p.cases = m.tot.rep; p.deaths = m.tot.repD; p.newCases = Math.round(m.tot.r7); p.newDeaths = Math.round(m.tot.d7 || 0); p.trustPct = Math.round(m.trust * 100); p.coveragePct = Math.round(m.tot.vaxed * 100); }
  p.affected = a ? a.affected : m.tot.affected;
  return p;
}
function fire(state, world, def, ci) {
  const ev = state.events;
  ev.last[def.id] = state.day; ev.count[def.id] = (ev.count[def.id] || 0) + 1;
  const params = textParams(state, world, ci);
  CTX.event = def.id; CTX.choice = undefined;
  if (def.effects) applyEffects(state, world, def.effects, ci);
  if (!def.choices || !def.choices.length) {
    emit(state, { type: 'news', key: def.titleKey, bodyKey: def.bodyKey, params, sev: def.sev || 'warn', ci: ci >= 0 ? ci : undefined, event: def.id });
    logT(state, 'event', { event: def.id, ci });
    return;
  }
  const dec = { id: state.nextDecision++, eventId: def.id, day: state.day, ci, titleKey: def.titleKey, bodyKey: def.bodyKey, params, speaker: def.speaker || null, category: def.category || null, urgent: !!def.urgent };
  state.pendingDecisions.push(dec);
  emit(state, { type: 'decision', key: def.titleKey, params, sev: 'critical', decision: dec.id, event: def.id, ci: ci >= 0 ? ci : undefined });
}

/** Extra event definitions of this game: attached content (since round 2) or, in old saves, embedded in the state. */
export const xevOf = (state) => { const c = contentOf(state).xev; return c.length ? c : (state.xev || c); };
export function getEventDef(state, id, coreDefs) {
  return coreDefs.find((d) => d.id === id) || xevOf(state).find((d) => d.id === id) || null;
}

function eligible(state, world, def, ignoreCooldown) {
  const ev = state.events, d = state.day;
  if (def.modes && !def.modes.includes(state.config.mode || 'global')) return false;
  if (def.minDay !== undefined && d < def.minDay) return false;
  if (def.maxDay !== undefined && d > def.maxDay) return false;
  if (!ignoreCooldown) {
    if (def.once && ev.count[def.id]) return false;
    const last = ev.last[def.id];
    if (last !== undefined && d - last < (def.cooldown ?? 90)) return false;
  }
  return evalCondition(state, world, def.when, -1);
}

/** Daily tick: follow-ups first, then at most one new event when the pacing timer allows. */
export function stepEvents(state, world, coreDefs) {
  const ev = state.events, opt = state.evOpt || null, max = opt ? opt.max : 1;
  if (state.pendingDecisions.length && !(opt && opt.overlap)) return;
  const held = state.day < (ev.holdUntil || 0);           // round 6: pace.hold — due follow-ups wait, nothing is lost
  let fired = 0;
  for (let i = 0; i < ev.queue.length; i++) {
    const q = ev.queue[i];
    if (q.day > state.day) continue;
    const def = getEventDef(state, q.id, coreDefs);
    if (held && !(def && def.onTime)) continue;            // `onTime`: a dated chapter keeps its day (the UI's gate then holds the clock)
    ev.queue.splice(i, 1);
    if (def && eligible(state, world, def, true)) {
      let ci = -1;
      if (def.target) {                                     // keep the inherited target unless it fails this event's own filter
        if (q.ci >= 0 && evalCondition(state, world, def.target.where, q.ci)) ci = q.ci;
        else { ci = pickTarget(state, world, def); if (ci === -2 && q.ci >= 0) ci = q.ci; }
      }
      if (ci !== -2) { fire(state, world, def, ci); if (++fired >= max) return; }
    }
    i--;
  }
  if (held || fired || state.pendingDecisions.length || state.day < ev.nextAt) return;
  const core = state.coreEv ? coreDefs.filter((d) => state.coreEv.includes(d.id)) : coreDefs;
  const xev = xevOf(state);
  const defs = xev.length ? core.concat(xev) : core;
  const pool = [], w = [], tg = []; let tot = 0;
  for (const def of defs) {
    if (def.weight === 0 || !eligible(state, world, def, false)) continue;
    const ci = pickTarget(state, world, def);
    if (ci === -2) continue;
    pool.push(def); tg.push(ci); tot += def.weight ?? 1; w.push(def.weight ?? 1);
  }
  const pace = state.pace;
  ev.nextAt = state.day + (pace ? pace.idle : 3);
  if (!pool.length) return;
  // with a content pack attached the built-in beats share slots with it: every other slot is reserved for them (when one is eligible)
  if (xev.length) {
    const isCore = (d) => core.includes(d);
    if ((ev.sinceCore || 0) >= 1 && pool.some(isCore)) { tot = 0; for (let q = 0; q < pool.length; q++) { if (!isCore(pool[q])) w[q] = 0; tot += w[q]; } }
  }
  tot = rotate(ev, pool, w, tot);
  let r = rnd(state.rng) * tot, k = 0;
  for (; k < pool.length - 1; k++) { r -= w[k]; if (r < 0) break; }
  while (w[k] === 0 && k > 0) k--;                         // never land on an entry the rules have ruled out
  if (xev.length) ev.sinceCore = core.includes(pool[k]) ? 0 : (ev.sinceCore || 0) + 1;
  ev.lastCat = pool[k].category || null;
  fire(state, world, pool[k], tg[k]);
  ev.nextAt = state.day + (pace ? pace.gap[0] + rndInt(state.rng, pace.gap[1] - pace.gap[0] + 1) : xev.length ? 7 + rndInt(state.rng, 8) : 11 + rndInt(state.rng, 12));
}

/**
 * Variety rules for the optional slot (round 6). Only entries that still have weight are considered.
 *  - never the same category twice in a row while an entry of another category (or without one) is eligible;
 *  - no category holds more than a third of the draw (half when only two are eligible), however many entries it has;
 *  - decisions the host says the player met recently (`config.recentEvents`) are a quarter as likely while fresh ones are eligible.
 * Returns the new total weight.
 */
/** Largest share of one draw a single category may hold when at least three categories are eligible. */
export const CATEGORY_CAP = 1 / 3;
function rotate(ev, pool, w, tot) {
  const n = pool.length, last = ev.lastCat || null, cat = (q) => pool[q].category || '';
  const sums = () => { const m = new Map(); for (let q = 0; q < n; q++) if (w[q] > 0) m.set(cat(q), (m.get(cat(q)) || 0) + w[q]); return m; };
  let cats = sums();
  if (cats.size > 1) {
    if (last && cats.has(last)) { for (let q = 0; q < n; q++) if (cat(q) === last) w[q] = 0; cats = sums(); }
    const cap = cats.size >= 3 ? CATEGORY_CAP : 0.5;
    for (let pass = 0; pass < 3 && cats.size > 1; pass++) {
      let all = 0; for (const v of cats.values()) all += v;
      let changed = false;
      for (const [c, t] of cats) {
        if (!c || t <= cap * all + 1e-9) continue;
        const k = cap * (all - t) / ((1 - cap) * t);        // bring this category down to exactly its cap
        for (let q = 0; q < n; q++) if (cat(q) === c) w[q] *= k;
        changed = true;
      }
      if (!changed) break;
      cats = sums();
    }
  }
  const seen = ev.recent;
  if (seen && seen.length && pool.some((d, q) => w[q] > 0 && !seen.includes(d.id))) for (let q = 0; q < n; q++) if (seen.includes(pool[q].id)) w[q] *= 0.25;
  let t = 0; for (let q = 0; q < n; q++) t += w[q];
  return t;
}
/** Pacing hooks for a director (round 6): move the next optional event closer or further away. No randomness is consumed. */
export const pace = Object.freeze({
  /** The next optional event may come `days` sooner (never before tomorrow). */
  hasten(state, days = 1) { const ev = state.events, n = Math.max(0, Math.min(60, Math.round(Number(days) || 0))); ev.nextAt = Math.max(state.day + 1, ev.nextAt - n); return pace.next(state); },
  /** The next optional event comes `days` later (at most 90 days from now). */
  defer(state, days = 1) { const ev = state.events, n = Math.max(0, Math.min(60, Math.round(Number(days) || 0))); ev.nextAt = Math.min(state.day + 90, Math.max(ev.nextAt, state.day) + n); return pace.next(state); },
  /** Nothing new is raised for `days` (1..14): due follow-ups and the optional slot both wait. For the breather after a blocking screen. */
  hold(state, days = 1) { const ev = state.events, n = Math.max(0, Math.min(14, Math.round(Number(days) || 0))); ev.holdUntil = Math.max(ev.holdUntil || 0, state.day + 1 + n); return pace.next(state); },
  /** When the next optional slot opens: { day, inDays, lastCategory }. */
  next(state) { const ev = state.events; return { day: ev.nextAt, inDays: Math.max(0, ev.nextAt - state.day), lastCategory: ev.lastCat || null, heldUntil: ev.holdUntil > state.day ? ev.holdUntil : null }; },
});

/** Fire one event immediately (controller request). Returns false when it is unknown or not eligible now. */
export function fireNow(state, world, id, qci, coreDefs) {
  const def = getEventDef(state, id, coreDefs);
  if (!def || !eligible(state, world, def, true)) return false;
  let ci = -1;
  if (def.target) { if (qci >= 0 && evalCondition(state, world, def.target.where, qci)) ci = qci; else { ci = pickTarget(state, world, def); if (ci === -2 && qci >= 0) ci = qci; } }
  if (ci === -2) return false;
  fire(state, world, def, ci);
  return true;
}
/** applyEffects with a named source for the `outcome` events it may emit. */
export function applyEffectsFrom(state, world, effects, ci, source) {
  CTX.event = source; CTX.choice = undefined;
  applyEffects(state, world, effects, ci);
  CTX.event = undefined;
}

/** Effects and forced choices cannot push funds below this debt floor. */
export const FUNDS_FLOOR = -50;
/** Why a choice cannot be taken now (null = it can). A choice that costs nothing is never blocked by an empty purse. */
function choiceBlock(state, world, dec, c) {
  if (c.requires && !evalCondition(state, world, c.requires, dec.ci)) return 'sim.reason.choice_locked';
  if ((c.cost?.funds || 0) > 0 && c.cost.funds > state.res.funds) return 'sim.reason.no_funds';
  if ((c.cost?.pc || 0) > 0 && c.cost.pc > state.res.pc) return 'sim.reason.no_pc';
  return null;
}
/** If every choice is blocked, one is still open so that the game can go on: the cheapest unlocked one, else the cheapest. null otherwise. */
function fallbackChoice(state, world, dec, def) {
  const cs = def.choices; if (!cs.length || cs.some((c) => !choiceBlock(state, world, dec, c))) return null;
  const cost = (c) => (c.cost?.funds || 0) + (c.cost?.pc || 0);
  const open = cs.filter((c) => !(c.requires && !evalCondition(state, world, c.requires, dec.ci)));
  return (open.length ? open : cs).reduce((a, c) => (cost(c) < cost(a) ? c : a)).id;
}

/** Decision as presented to the UI: choices with availability. */
export function describeDecision(state, world, dec, coreDefs) {
  const def = getEventDef(state, dec.eventId, coreDefs);
  const fb = def ? fallbackChoice(state, world, dec, def) : null;
  const choices = (def?.choices || []).map((c) => {
    const reason = c.id === fb ? undefined : choiceBlock(state, world, dec, c) || undefined;
    return { ...(c.id === fb && choiceBlock(state, world, dec, c) ? { fallback: true } : {}), id: c.id, labelKey: c.labelKey, hintKey: c.hintKey || null, cost: { funds: c.cost?.funds || 0, pc: c.cost?.pc || 0 }, available: !reason, reason };
  });
  return { ...dec, major: !!def?.major, country: dec.ci >= 0 ? world.countries[dec.ci].id : null, choices };
}

export const REASONS = Object.freeze(['lives', 'trust', 'economy', 'partners']);
/** What the player says mattered most in the decision just taken. Kept with it for the review; it changes nothing in the model. */
export function noteReason(state, eventId, why) {
  if (!REASONS.includes(why)) return false;
  for (let i = state.timeline.length - 1; i >= 0; i--) { const e = state.timeline[i]; if (e.kind === 'decision' && e.event === eventId) { if (e.day !== state.day) return false; e.why = why; return true; } }
  return false;
}

export function resolveDecision(state, world, decisionId, choiceId, coreDefs) {
  const idx = state.pendingDecisions.findIndex((d) => d.id === decisionId);
  if (idx < 0) return { ok: false, reason: 'sim.reason.no_decision' };
  const dec = state.pendingDecisions[idx], def = getEventDef(state, dec.eventId, coreDefs);
  if (!def) { state.pendingDecisions.splice(idx, 1); return { ok: true, dismissed: true }; }   // content pack not attached: never block the game
  const ch = def?.choices.find((c) => c.id === choiceId);
  if (!ch) return { ok: false, reason: 'sim.reason.bad_params' };
  forkShadow(state);
  const block = choiceBlock(state, world, dec, ch), forced = block && fallbackChoice(state, world, dec, def) === ch.id;
  if (block && !forced) return { ok: false, reason: block };
  state.pendingDecisions.splice(idx, 1);
  // the fallback choice of a decision nobody can otherwise answer is taken on credit, down to the debt floor
  state.res.funds = Math.max(FUNDS_FLOOR, state.res.funds - (ch.cost?.funds || 0)); state.res.pc = Math.max(0, state.res.pc - (ch.cost?.pc || 0));
  CTX.event = dec.eventId; CTX.choice = choiceId;
  applyEffects(state, world, ch.effects || [], dec.ci);
  CTX.event = undefined; CTX.choice = undefined;
  if (ch.followUp) state.events.queue.push({ id: ch.followUp.id, day: state.day + Math.max(1, Math.round(ch.followUp.delay ?? 10)), ci: dec.ci });
  state.events.choices[dec.eventId] = choiceId;
  state.stats.decisions++;
  state.lastActionDay = state.day;
  logT(state, 'decision', { event: dec.eventId, choice: choiceId, ci: dec.ci, titleKey: def.titleKey, labelKey: ch.labelKey, ...(ch.hintKey ? { hintKey: ch.hintKey } : {}), major: def.major ? 1 : 0 });
  emit(state, { type: 'decisionResult', key: ch.resultKey || ch.labelKey, params: dec.params, event: dec.eventId, choice: choiceId, sev: 'info' });
  return { ok: true };
}
