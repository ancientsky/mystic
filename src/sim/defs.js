// Declarative content definitions accepted through config (since round 2): ScenarioDef, ActionDef, EndingDef,
// ObjectiveDef, EraDef, calendar and custom meters. Everything is validated structurally and copied (never executed,
// never merged by key into engine objects). See docs/SIM_API.md §14–§18.
import { SCENARIOS, ROUTES, resolveScenario, X_ARCHETYPE_TAGS } from './scenarios.js';
import { SURV_IDS } from './catalogs.js';
import { PROCESS_KINDS } from './process.js';
import { validateCondition, validateEffects } from './events.js';

const BAD = new Set(['__proto__', 'constructor', 'prototype']);
const ID_RE = /^[a-z0-9][a-z0-9_.-]{1,63}$/i;
const LANGS = ['zh', 'en', 'ja'];
const TONES = ['triumphant', 'bittersweet', 'pyrrhic', 'grim', 'catastrophic'];
const OUTCOMES = ['contained', 'endemic', 'mandate_lost', 'catastrophe'];
const MODES = ['global', 'national'];
const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const isNum = (x) => typeof x === 'number' && Number.isFinite(x);
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const clone = (x) => JSON.parse(JSON.stringify(x));
const res = (errors, key, value) => (errors.length ? { ok: false, errors } : { ok: true, errors, [key]: value });

function noBadKeys(v, errs, path, depth = 0) {
  if (depth > 10) { errs.push(`${path}: nesting too deep`); return; }
  if (Array.isArray(v)) { v.forEach((x, i) => noBadKeys(x, errs, `${path}[${i}]`, depth + 1)); return; }
  if (!isObj(v)) { if (typeof v === 'function' || typeof v === 'symbol' || typeof v === 'bigint' || (typeof v === 'number' && !Number.isFinite(v))) errs.push(`${path}: unsupported value`); return; }
  for (const k of Object.keys(v)) { if (BAD.has(k)) errs.push(`${path}: forbidden key ${k}`); else noBadKeys(v[k], errs, `${path}.${k}`, depth + 1); }
}
/** Inline trilingual text {zh,en,ja} (each ≤ max chars) — the alternative to an i18n key. */
export function isText(t, max = 6000) { return isObj(t) && LANGS.every((l) => typeof t[l] === 'string' && t[l].length > 0 && t[l].length <= max) && Object.keys(t).every((k) => LANGS.includes(k)); }
function textOrKey(def, keyName, textName, errs, required) {
  const k = def[keyName], t = def[textName];
  if (k !== undefined && (typeof k !== 'string' || k.length > 160)) errs.push(`${keyName} must be a string`);
  if (t !== undefined && !isText(t)) errs.push(`${textName} must be {zh,en,ja} text`);
  if (required && k === undefined && t === undefined) errs.push(`${keyName} or ${textName} required`);
}
const idOk = (id) => typeof id === 'string' && ID_RE.test(id) && !BAD.has(id);
const modesOk = (m) => m === undefined || (Array.isArray(m) && m.length > 0 && m.every((x) => MODES.includes(x)));
const numIn = (def, k, lo, hi, errs, path = '') => { if (def[k] !== undefined && !(isNum(def[k]) && def[k] >= lo && def[k] <= hi)) errs.push(`${path}${k} must be a number in [${lo}, ${hi}]`); };
/** Conditions may be written as a single node or as an array of nodes (implicitly ANDed). */
export const condOf = (c) => (Array.isArray(c) ? { all: c } : c);

// ------------------------------------------------------------------------------------------------ ActionDef
/**
 * ActionDef: { id, cat, nameKey|name, descKey|desc, modes?, cooldown?, cost?:{funds,pc}, costScale?:'none'|'node',
 *   target?:'none'|'node'|'region'|'home', requires?:Condition, effects:Effect[], maxUses?, tool?, unlock?:{axis,option},
 *   tags?:string[] }
 */
const DRAFT_TARGET = { national: 'home', port: 'home', county: 'node', region: 'region', node: 'node', home: 'home', none: 'none' };
const PHASE_NAMES = ['pre-arrival', 'first-imported', 'first-cluster', 'community', 'peak', 'vaccine-era', 'recovery', 'aftermath'];
const NEEDS_NODE = ['npi', 'posture', 'seed', 'grant', 'vax', 'surv', 'reveal', 'conceal'];
function homeScoped(list) {
  return list.map((x) => {
    if (!isObj(x)) return x;
    if (x.op === 'chance') return { ...x, then: Array.isArray(x.then) ? homeScoped(x.then) : x.then, else: Array.isArray(x.else) ? homeScoped(x.else) : x.else };
    return x.scope === undefined && (NEEDS_NODE.includes(x.op) || (typeof x.v === 'string' && x.v.startsWith('t.'))) ? { ...x, scope: 'home' } : x;
  });
}
/**
 * Content-pack "draft" action shape → ActionDef (pure). Recognised by `category` (no `cat`):
 *   { id:'<pfx>.act.<name>', category, scope: national|port|county|region, phases?: [phase ids], pathogens?: ['any'|tag…],
 *     requires?: [action ids], excludes?: [action ids], sets?: flagSuffix, cost:{funds,pc,…}, cooldown, effects, name, desc, … }
 * Using the action sets the flag `<pfx>.f.<sets>`; requires/excludes test those flags of the named actions.
 */
export function actionFromDraft(def) {
  if (!isObj(def) || def.category === undefined || def.cat !== undefined) return def;
  const pfx = typeof def.id === 'string' && def.id.includes('.') ? def.id.split('.')[0] : 'x';
  const usedFlag = (id) => `${pfx}.f.act_${String(id).split('.').pop()}`;
  const all = [];
  if (Array.isArray(def.phases) && def.phases.length && def.phases.length < PHASE_NAMES.length) {
    const idx = def.phases.map((p) => PHASE_NAMES.indexOf(p)).filter((i) => i >= 0);
    if (idx.length) all.push({ v: 'nat.phase', op: '>=', x: Math.min(...idx) }, { v: 'nat.phase', op: '<=', x: Math.max(...idx) });
  }
  if (Array.isArray(def.pathogens) && def.pathogens.length && !def.pathogens.includes('any')) all.push({ any: def.pathogens.map((t) => ({ tag: String(t) })) });
  if (Array.isArray(def.requires)) for (const r of def.requires) all.push(typeof r === 'string' ? { flag: usedFlag(r) } : r);
  else if (def.requires !== undefined) all.push(def.requires);
  if (Array.isArray(def.excludes)) for (const r of def.excludes) all.push({ not: { flag: usedFlag(r) } });
  const effects = Array.isArray(def.effects) ? def.effects.slice() : def.effects;
  if (Array.isArray(effects) && typeof def.sets === 'string' && def.sets) effects.push({ op: 'flag', name: `${pfx}.f.${def.sets}`, x: 1, add: true });
  const out = { id: def.id, cat: String(def.category), target: DRAFT_TARGET[def.scope] ?? def.scope, modes: def.modes || ['national'], cooldown: def.cooldown,
    cost: isObj(def.cost) ? { funds: def.cost.funds, pc: def.cost.pc } : def.cost, effects };
  for (const k of ['era', 'name', 'nameKey', 'desc', 'descKey', 'note', 'tags', 'tool', 'unlock', 'maxUses', 'costScale', 'duration', 'model']) if (def[k] !== undefined) out[k] = def[k];
  if (all.length) out.requires = { all };
  return out;
}

export function validateActionDef(def0) {
  const e = [];
  if (!isObj(def0)) return { ok: false, errors: ['action must be an object'] };
  let def = actionFromDraft(def0);
  if (def.target === 'home' && Array.isArray(def.effects)) def = { ...def, effects: homeScoped(def.effects) };   // "everywhere at home" unless an effect says otherwise
  noBadKeys(def, e, 'action');
  if (!idOk(def.id)) e.push('id must match [a-z0-9][a-z0-9_.-]{1,63}');
  if (typeof def.cat !== 'string' || !def.cat || def.cat.length > 32) e.push('cat must be a short string');
  textOrKey(def, 'nameKey', 'name', e, true); textOrKey(def, 'descKey', 'desc', e, false);
  if (!modesOk(def.modes)) e.push('modes must be an array of global|national');
  if (def.era !== undefined && !(isObj(def.era) && Object.keys(def.era).every((k) => k === 'from' || k === 'to') && ['from', 'to'].every((k) => def.era[k] === undefined || (Number.isInteger(def.era[k]) && def.era[k] >= 1000 && def.era[k] <= 2200)) && !(def.era.from > def.era.to))) e.push('era must be {from?, to?} with calendar years 1000..2200');
  numIn(def, 'cooldown', 0, 3650, e); numIn(def, 'maxUses', 1, 1e6, e);
  if (def.hidden !== undefined && typeof def.hidden !== 'boolean') e.push('hidden must be boolean');
  if (def.cost !== undefined && (!isObj(def.cost) || [def.cost.funds, def.cost.pc].some((x) => x !== undefined && !(isNum(x) && x >= 0 && x <= 1e6)))) e.push('cost must be {funds?, pc?}');
  if (def.costScale !== undefined && !['none', 'node'].includes(def.costScale)) e.push('costScale must be none|node');
  const target = def.target ?? 'none';
  if (!['none', 'node', 'region', 'home'].includes(target)) e.push('target must be none|node|region|home');
  const hasT = target !== 'none';
  const cond = condOf(def.requires);
  if (cond !== undefined) e.push(...validateCondition(cond, 'requires', hasT));
  if (!Array.isArray(def.effects) || !def.effects.length || def.effects.length > 40) e.push('effects must be a non-empty array (max 40)');
  else e.push(...validateEffects(def.effects, 'effects', hasT));
  if (def.tool !== undefined && !idOk(def.tool)) e.push('tool must be an id');
  if (def.unlock !== undefined && (!isObj(def.unlock) || !idOk(def.unlock.axis) || !idOk(def.unlock.option))) e.push('unlock must be {axis, option}');
  if (def.tags !== undefined && !(Array.isArray(def.tags) && def.tags.every((t) => typeof t === 'string' && t.length <= 40))) e.push('tags must be strings');
  if (e.length) return { ok: false, errors: e };
  const a = clone(def);
  a.target = target; a.cooldown = def.cooldown || 0; a.cost = { funds: def.cost?.funds || 0, pc: def.cost?.pc || 0 };
  if (cond !== undefined) a.requires = clone(cond);
  return { ok: true, errors: e, action: a };
}

// ------------------------------------------------------------------------------------------------ EndingDef
/**
 * EndingDef: { id, tone, outcome?, priority?, when: Condition|Condition[], immediate?, triggers?:string[],
 *   titleKey|title, epilogueKey|epilogue|text, hintKey|hint, modes?, roads?:string[] }
 */
export function validateEndingDef(def) {
  const e = [];
  if (!isObj(def)) return { ok: false, errors: ['ending must be an object'] };
  noBadKeys(def, e, 'ending');
  if (!idOk(def.id)) e.push('id must match [a-z0-9][a-z0-9_.-]{1,63}');
  if (!TONES.includes(def.tone)) e.push('tone must be one of ' + TONES.join('|'));
  if (def.outcome !== undefined && !OUTCOMES.includes(def.outcome)) e.push('outcome must be one of ' + OUTCOMES.join('|'));
  numIn(def, 'priority', -1e6, 1e6, e);
  const cond = condOf(def.when);
  if (cond === undefined || cond === null) e.push('when is required'); else e.push(...validateCondition(cond, 'when', false));
  textOrKey(def, 'titleKey', 'title', e, true);
  if (def.text !== undefined && !isText(def.text, 20000)) e.push('text must be {zh,en,ja} text');
  if (def.epilogue !== undefined && !isText(def.epilogue, 20000)) e.push('epilogue must be {zh,en,ja} text');
  if (def.epilogueKey !== undefined && typeof def.epilogueKey !== 'string') e.push('epilogueKey must be a string');
  textOrKey(def, 'hintKey', 'hint', e, false);
  if (!modesOk(def.modes)) e.push('modes must be an array of global|national');
  if (def.triggers !== undefined && !(Array.isArray(def.triggers) && def.triggers.every((t) => typeof t === 'string'))) e.push('triggers must be strings');
  if (def.roads !== undefined && !(Array.isArray(def.roads) && def.roads.length <= 6 && def.roads.every((t) => typeof t === 'string'))) e.push('roads must be ending ids');
  if (e.length) return { ok: false, errors: e };
  const d = clone(def);
  d.when = clone(cond); d.priority = def.priority ?? 0; d.immediate = !!def.immediate;
  d.outcome = def.outcome || (def.tone === 'catastrophic' ? 'catastrophe' : 'endemic');
  if (d.text && !d.epilogue) d.epilogue = d.text;
  delete d.text;
  return { ok: true, errors: e, ending: d };
}

// ------------------------------------------------------------------------------------------------ ObjectiveDef
/**
 * ObjectiveDef: { id, weight?, days, cooldown?, offer?: Condition, target?: {where, pick?, by?}, done: Condition, hold?: days, fixed?: boolean,
 *   fail?: Condition, atDeadline?: 'done'|'fail', reward?: {funds, pc, conf, cred}, titleKey|title, descKey|desc, modes? }
 */
export function validateObjectiveDef(def) {
  const e = [];
  if (!isObj(def)) return { ok: false, errors: ['objective must be an object'] };
  noBadKeys(def, e, 'objective');
  if (!idOk(def.id)) e.push('id must match [a-z0-9][a-z0-9_.-]{1,63}');
  numIn(def, 'weight', 0, 1000, e); numIn(def, 'cooldown', 0, 3650, e);
  if (def.fixed !== undefined && typeof def.fixed !== 'boolean') e.push('fixed must be boolean');
  if (!(def.fixed && def.days === undefined) && !(isNum(def.days) && def.days >= 2 && def.days <= 5000)) e.push('days must be 2..5000 (optional for fixed objectives)');
  numIn(def, 'hold', 1, 1000, e);
  const hasT = def.target !== undefined;
  if (hasT) {
    if (!isObj(def.target)) e.push('target must be {where, pick?, by?}');
    else {
      e.push(...validateCondition(condOf(def.target.where), 'target.where', true));
      if (def.target.pick !== undefined && !['random', 'max', 'min'].includes(def.target.pick)) e.push('target.pick must be random|max|min');
      if ((def.target.pick === 'max' || def.target.pick === 'min') && typeof def.target.by !== 'string') e.push('target.by required');
    }
  }
  if (def.offer !== undefined) e.push(...validateCondition(condOf(def.offer), 'offer', false));
  if (def.done === undefined) e.push('done is required'); else e.push(...validateCondition(condOf(def.done), 'done', hasT));
  if (def.fail !== undefined) e.push(...validateCondition(condOf(def.fail), 'fail', hasT));
  if (def.atDeadline !== undefined && !['done', 'fail'].includes(def.atDeadline)) e.push('atDeadline must be done|fail');
  if (def.reward !== undefined && (!isObj(def.reward) || Object.keys(def.reward).some((k) => !['funds', 'pc', 'conf', 'cred'].includes(k) || !isNum(def.reward[k])))) e.push('reward must be {funds?, pc?, conf?, cred?}');
  textOrKey(def, 'titleKey', 'title', e, true); textOrKey(def, 'descKey', 'desc', e, false);
  if (!modesOk(def.modes)) e.push('modes must be an array of global|national');
  if (e.length) return { ok: false, errors: e };
  const d = clone(def);
  for (const k of ['offer', 'done', 'fail']) if (def[k] !== undefined) d[k] = clone(condOf(def[k]));
  if (hasT) d.target.where = clone(condOf(def.target.where));
  d.weight = def.weight ?? 3; d.reward = def.reward || {};
  return { ok: true, errors: e, objective: d };
}

// ------------------------------------------------------------------------------------------------ EraDef
const ERA_HEALTH = ['beds', 'care', 'ipc', 'trace', 'vaxCap'];
/**
 * EraDef: { year, label?, tech?: {deny?: string[], speed?, cost?}, actions?: {deny?: string[], costMul?},
 *   surveillance?: {max?: {program: level}}, travel?: {air?, land?}, info?: {delay?, asc?, censor?},
 *   health?: {beds?, care?, ipc?, trace?, vaxCap?}, baseline?: {vaccine?: false|day, therapeutic?: false|day, diagnostics?: bool},
 *   pulses?: [{day, to, x, days?, city?}], scriptedBeats?: [{id, day?|when?, at?, effects?, titleKey|title, bodyKey|body, sev?, cine?}],
 *   historicalOutcome?: {deaths?, cases?, days?, note?, source?}, maxDays?, replay?: boolean, detectDay?: day }   (also accepted as { year, rules: {...} })
 * `deny` entries are exact ids or prefixes ending in '*' ("vx.*", "surv.upgrade:genomics", "cat:research", "npi:masks").
 */
export function validateEraDef(def) {
  const e = [];
  if (!isObj(def)) return { ok: false, errors: ['era must be an object'] };
  noBadKeys(def, e, 'era');
  const rules = isObj(def.rules) ? { ...def.rules, year: def.year, label: def.label, historicalOutcome: def.historicalOutcome ?? def.rules.historicalOutcome,
    scriptedBeats: def.scriptedBeats ?? def.rules.scriptedBeats, pulses: def.pulses ?? def.rules.pulses } : def;
  if (!(Number.isInteger(rules.year) && rules.year >= 1000 && rules.year <= 2200)) e.push('year must be an integer 1000..2200');
  if (rules.label !== undefined && !isText(rules.label, 200)) e.push('label must be {zh,en,ja}');
  const strList = (x, name) => { if (x !== undefined && !(Array.isArray(x) && x.length <= 200 && x.every((s) => typeof s === 'string' && s.length <= 80))) e.push(`${name} must be an array of strings`); };
  for (const blk of ['tech', 'actions', 'surveillance', 'travel', 'info', 'health', 'baseline', 'historicalOutcome']) if (rules[blk] !== undefined && !isObj(rules[blk])) e.push(`${blk} must be an object`);
  if (e.length) return { ok: false, errors: e };
  const t = rules.tech || {}, a = rules.actions || {}, sv = rules.surveillance || {}, tr = rules.travel || {}, inf = rules.info || {}, h = rules.health || {}, b = rules.baseline || {};
  strList(t.deny, 'tech.deny'); strList(a.deny, 'actions.deny');
  numIn(t, 'speed', 0.05, 5, e, 'tech.'); numIn(t, 'cost', 0.1, 20, e, 'tech.'); numIn(a, 'costMul', 0.1, 20, e, 'actions.');
  if (sv.max !== undefined) { if (!isObj(sv.max)) e.push('surveillance.max must be an object'); else for (const k of Object.keys(sv.max)) if (![...SURV_IDS, 'rumor'].includes(k) || ![0, 1, 2, 3].includes(sv.max[k])) e.push(`surveillance.max.${k} invalid`); }
  numIn(tr, 'air', 0, 5, e, 'travel.'); numIn(tr, 'land', 0, 5, e, 'travel.');
  numIn(inf, 'delay', 0, 60, e, 'info.'); numIn(inf, 'asc', 0.02, 3, e, 'info.'); numIn(inf, 'censor', 0, 0.98, e, 'info.');
  for (const k of ERA_HEALTH) numIn(h, k, 0.02, 5, e, 'health.');
  for (const k of ['vaccine', 'therapeutic']) if (b[k] !== undefined && b[k] !== false && !(isNum(b[k]) && b[k] >= 0 && b[k] <= 5000)) e.push(`baseline.${k} must be false or a day number`);
  if (b.diagnostics !== undefined && typeof b.diagnostics !== 'boolean') e.push('baseline.diagnostics must be boolean');
  numIn(rules, 'maxDays', 30, 5000, e);
  if (rules.pulses !== undefined) {
    if (!Array.isArray(rules.pulses) || rules.pulses.length > 200) e.push('pulses must be an array (max 200)');
    else rules.pulses.forEach((p, i) => { if (!isObj(p) || !Number.isInteger(p.day) || typeof p.to !== 'string' || !(isNum(p.x) && p.x > 0 && p.x <= 1e6) || (p.days !== undefined && !(Number.isInteger(p.days) && p.days >= 1 && p.days <= 365)) || (p.by !== undefined && !(typeof p.by === 'string' && /^[a-z][a-z0-9_.]{0,39}$/.test(p.by)))) e.push(`pulses[${i}] must be {day, to, x, days?, city?, by?}`); });
  }
  const beats = [];
  if (rules.scriptedBeats !== undefined) {
    if (!Array.isArray(rules.scriptedBeats) || rules.scriptedBeats.length > 300) e.push('scriptedBeats must be an array (max 300)');
    else rules.scriptedBeats.forEach((x, i) => {
      const p = `scriptedBeats[${i}]`;
      if (!isObj(x) || !idOk(x.id)) { e.push(`${p}: id required`); return; }
      if (x.day === undefined && x.when === undefined) e.push(`${p}: day or when required`);
      if (x.day !== undefined && !Number.isInteger(x.day)) e.push(`${p}: day must be an integer`);
      if (x.when !== undefined) e.push(...validateCondition(condOf(x.when), `${p}.when`, false));
      if (x.effects !== undefined) e.push(...validateEffects(x.effects, `${p}.effects`, typeof x.at === 'string'));
      const te = []; textOrKey(x, 'titleKey', 'title', te, true); textOrKey(x, 'bodyKey', 'body', te, false);
      e.push(...te.map((m) => `${p}: ${m}`));
      if (x.at !== undefined && typeof x.at !== 'string') e.push(`${p}: at must be a node id`);
      beats.push({ ...clone(x), ...(x.when !== undefined ? { when: clone(condOf(x.when)) } : {}) });
    });
  }
  const ho = rules.historicalOutcome;
  if (ho !== undefined) { for (const k of ['deaths', 'cases', 'days']) numIn(ho, k, 0, 1e12, e, 'historicalOutcome.'); if (ho.note !== undefined && !isText(ho.note)) e.push('historicalOutcome.note must be {zh,en,ja}'); }
  if (e.length) return { ok: false, errors: e };
  const era = { year: rules.year, tech: { deny: (t.deny || []).slice(), speed: t.speed ?? 1, cost: t.cost ?? 1 }, actions: { deny: (a.deny || []).slice(), costMul: a.costMul ?? 1 },
    survMax: sv.max ? clone(sv.max) : {}, travel: { air: tr.air ?? 1, land: tr.land ?? 1 }, info: { delay: inf.delay ?? 0, asc: inf.asc ?? 1, censor: inf.censor ?? 0 },
    health: Object.fromEntries(ERA_HEALTH.map((k) => [k, h[k] ?? 1])), baseline: { vaccine: b.vaccine ?? null, therapeutic: b.therapeutic ?? null, diagnostics: b.diagnostics ?? null },
    pulses: clone(rules.pulses || []), scriptedBeats: beats, historicalOutcome: ho ? clone(ho) : null };
  if (rules.replay !== undefined && typeof rules.replay !== 'boolean') return { ok: false, errors: ['replay must be a boolean'] };
  if (rules.detectDay !== undefined) { if (!(Number.isInteger(rules.detectDay) && rules.detectDay >= 0 && rules.detectDay <= 5000)) return { ok: false, errors: ['detectDay must be a day number'] }; era.detectDay = rules.detectDay; }
  if ((rules.replay ?? true) && ho && ho.days > 0) era.replay = Math.round(ho.days);   // loss rules are held until the recorded span is over
  if (rules.label) era.label = clone(rules.label);
  if (rules.maxDays) era.maxDays = rules.maxDays;
  return { ok: true, errors: e, era };
}
/** Does a deny list (exact ids, 'prefix*' globs) cover `id`? */
export function denied(list, id) {
  if (!list) return false;
  for (const d of list) { if (d === id || (d.endsWith('*') && id.startsWith(d.slice(0, -1)))) return true; }
  return false;
}

// ------------------------------------------------------------------------------------------------ ScenarioDef
const SC_NUM = { r0: [0, 40], latent: [0, 2000], incub: [0, 2000], infectious: [0, 2000], serial: [0, 2000], presym: [0, 1], asymp: [0, 1], hosp: [0, 1], hospDays: [1, 200],
  ifr: [0, 1], ifrPoor: [0, 1], ageSkew: [-2, 2], disp: [0, 3], waning: [0, 1e5], noso: [0, 1], spill: [0, 1e4], mut: [0, 10], seedInf: [0, 1e6], preDays: [0, 1500],
  catDeaths: [0, 1e10], deathRef: [0, 1e8], reportLag: [0, 120], catK: [0, 1], difficulty: [1, 5] };
const SHORTHAND = ['propagated', 'spillover', 'environmental', 'vehicle', 'point-source', 'propagated+overlay'];
const TEMPLATE = { difficulty: 3, novel: true, tags: ['novel'], r0: 2, latent: 4, incub: 5, infectious: 6, serial: 6, presym: 0.2, asymp: 0.3, hosp: 0.05, hospDays: 9, ifr: 0.005, ifrPoor: 0.012,
  ageSkew: 0.5, disp: 0.5, season: { amp: 0, mode: 'none' }, waning: 0, routes: { resp: 0.5, air: 0.3, contact: 0.2, fecal: 0, vector: 0, fluid: 0 }, noso: 0.1, spill: 0, susc: { mode: 'all' }, mut: 0.3,
  counter: { dx: false, vax: null, tx: null, vaxBaseDay: null, txBaseDay: null }, origins: [], seedInf: 12, preDays: 20, catDeaths: 0, deathRef: 0 };

function vProcess(p, i, errs) {
  const w = `processes[${i}]`;
  if (!isObj(p) || !PROCESS_KINDS.includes(p.kind)) { errs.push(`${w}: kind must be one of ${PROCESS_KINDS.join('|')}`); return; }
  if (p.nodes !== undefined) {
    if (!Array.isArray(p.nodes) || p.nodes.length > 60) errs.push(`${w}.nodes must be an array (max 60)`);
    else p.nodes.forEach((s, k) => { if (typeof s !== 'string' && !(isObj(s) && typeof s.id === 'string' && (s.w === undefined || (isNum(s.w) && s.w > 0)) && (s.along === undefined || ['air', 'land', 'dom'].includes(s.along)))) errs.push(`${w}.nodes[${k}] invalid`); });
  }
  numIn(p, 'strain', 0, 3, errs, w + '.');
  const need = (k, lo, hi) => { if (!(isNum(p[k]) && p[k] >= lo && p[k] <= hi)) errs.push(`${w}.${k} must be a number in [${lo}, ${hi}]`); };
  if (p.kind === 'environmental' || p.kind === 'spillover' || p.kind === 'reservoir') {
    need('rate', 0, 1e5); numIn(p, 'from', -400, 5000, errs, w + '.'); numIn(p, 'until', -400, 5000, errs, w + '.');
    if (p.season !== undefined && !(isObj(p.season) && isNum(p.season.amp) && p.season.amp >= 0 && p.season.amp <= 1 && (p.season.peak === undefined || (isNum(p.season.peak) && p.season.peak >= 0 && p.season.peak < 366)))) errs.push(`${w}.season must be {amp 0..1, peak day-of-year}`);
    if (p.kind === 'spillover') { numIn(p, 'amp', 0, 200, errs, w + '.'); numIn(p, 'growth', 0, 0.5, errs, w + '.'); numIn(p, 'amp0', 0.001, 1, errs, w + '.'); }
    if (p.kind === 'reservoir') {
      numIn(p, 'growth', 0, 0.5, errs, w + '.'); numIn(p, 'cap', 0.001, 1, errs, w + '.'); numIn(p, 'spread', 0, 0.5, errs, w + '.'); numIn(p, 'iatrogenic', 0, 0.05, errs, w + '.'); numIn(p, 'harvest', 0, 1, errs, w + '.');
      if (p.prev0 !== undefined && !(isNum(p.prev0) ? p.prev0 >= 0 && p.prev0 <= 1 : Array.isArray(p.prev0) ? p.prev0.length <= 60 && p.prev0.every((x) => isNum(x) && x >= 0 && x <= 1) : isObj(p.prev0) && Object.keys(p.prev0).length <= 60 && Object.keys(p.prev0).every((x) => isNum(p.prev0[x]) && p.prev0[x] >= 0 && p.prev0[x] <= 1))) errs.push(`${w}.prev0 must be a number, an array of numbers or {nodeId: number} in [0, 1]`);
      if (p.host !== undefined && !(typeof p.host === 'string' && /^[a-z][a-z0-9_]{0,23}$/.test(p.host))) errs.push(`${w}.host must be a short id`);
      if (p.vaccine !== undefined && typeof p.vaccine !== 'boolean') errs.push(`${w}.vaccine must be a boolean`);
      if (p.exposure !== undefined && !(isObj(p.exposure) && Object.keys(p.exposure).every((c) => ['hunt', 'food', 'occ', 'env'].includes(c) && isNum(p.exposure[c]) && p.exposure[c] >= 0 && p.exposure[c] <= 100))) errs.push(`${w}.exposure must be {hunt?, food?, occ?, env?} weights`);
    }
  } else if (p.kind === 'point') {
    if (!Array.isArray(p.releases) || !p.releases.length || p.releases.length > 400) errs.push(`${w}.releases must be a non-empty array (max 400)`);
    else p.releases.forEach((r, k) => { if (!isObj(r) || !Number.isInteger(r.day) || !(isNum(r.size) && r.size > 0 && r.size <= 1e7) || (r.days !== undefined && !(Number.isInteger(r.days) && r.days >= 1 && r.days <= 400)) || (r.node !== undefined && typeof r.node !== 'string') || (r.exact !== undefined && typeof r.exact !== 'boolean') || (r.controllable !== undefined && typeof r.controllable !== 'boolean')) errs.push(`${w}.releases[${k}] must be {day, size, days?, node?, city?, exact?, controllable?}`); });
  } else if (p.kind === 'vehicle') {
    need('exposed', 1, 1e9); need('attack', 0, 1);
    if (!(Number.isInteger(p.start) && Number.isInteger(p.end) && p.end > p.start)) errs.push(`${w}: start/end must be integer days with end > start`);
  } else if (p.kind === 'mimic') {
    numIn(p, 'rate', 0, 1e5, errs, w + '.'); numIn(p, 'media', 0, 20, errs, w + '.');
    if (p.waves !== undefined && !(Array.isArray(p.waves) && p.waves.length <= 40 && p.waves.every((x) => isObj(x) && Number.isInteger(x.day) && isNum(x.size) && x.size > 0 && x.size <= 1e7))) errs.push(`${w}.waves must be [{day, size, days?}]`);
  }
}

/** Expand the compact `process` shorthand used by hidden truth packages into explicit `processes` / seeding. */
function expandShorthand(def, sc, errs) {
  const kind = def.process;
  if (kind === undefined) return;
  if (!SHORTHAND.includes(kind)) { errs.push('process must be one of ' + SHORTHAND.join('|')); return; }
  const site = (x) => (Array.isArray(x) && typeof x[0] === 'string' ? { id: x[0], ...(typeof x[1] === 'string' ? { city: x[1] } : {}) } : null);
  const o = site(def.origin), o2 = site(def.second), o3 = site(def.third);
  if (o) sc.origins = [[o.id, o.city || null]];
  const sites = [o2, o3].filter(Boolean);
  const procs = sc.processes, pre = sc.preDays;
  if (kind === 'propagated' || kind === 'propagated+overlay') {
    sites.forEach((s, k) => procs.push({ kind: 'point', nodes: [s], releases: [{ day: Math.round(-pre * 0.4) + 14 * k, size: 6, days: 10 }] }));
    if (kind === 'propagated+overlay') {
      const ov = isObj(def.overlay) ? def.overlay : {}, n = Math.min(12, Math.max(1, ov.waves | 0 || 3));
      const lo = isNum(ov.casesPerWave?.[0]) ? ov.casesPerWave[0] : 40, hi = isNum(ov.casesPerWave?.[1]) ? ov.casesPerWave[1] : 200;
      const waves = []; for (let k = 0; k < n; k++) waves.push({ day: 6 + 24 * k, size: Math.round(lo + (hi - lo) * (n > 1 ? k / (n - 1) : 0.5)), days: 9 });
      procs.push({ kind: 'mimic', nodes: o ? [o, ...sites.map((s) => ({ ...s, w: 0.4 }))] : ['origin'], waves, media: 3 });
    }
  } else if (kind === 'spillover') {
    const rate = sc.spill > 0 ? sc.spill : 0.5;
    sc.spill = 0;                                           // carried by an explicit, amplifier-driven process instead
    procs.push({ kind: 'spillover', nodes: [o || 'origin', ...sites.map((s) => ({ ...s, w: 0.25 }))], rate, amp: 3, growth: 0.035 });
  } else if (kind === 'environmental') {
    procs.push({ kind: 'environmental', nodes: [o ? { ...o, w: 1 } : 'origin', ...sites.map((s) => ({ ...s, w: 0.4 }))], rate: isNum(def.rate) ? def.rate : 14, from: -pre, season: { amp: 0.5, peak: 60 } });
  } else if (kind === 'vehicle') {
    const hub = o ? { ...o } : { id: 'origin' };
    procs.push({ kind: 'vehicle', exposed: isNum(def.exposed) ? def.exposed : 20000, attack: isNum(def.attack) ? def.attack : 0.05, start: -pre, end: 240,
      nodes: [{ ...hub, w: 0.4 }, ...sites.map((s) => ({ ...s, w: 0.15 })), { ...hub, along: 'air', n: 10, w: 0.3 }] });
  } else if (kind === 'point-source') {
    const n = Math.min(20, Math.max(1, def.sources | 0 || 1)), all = [o || { id: 'origin' }, ...sites];
    const releases = [];
    for (let k = 0; k < n; k++) { const s = all[k % all.length]; releases.push({ day: def.simultaneous ? -4 : -Math.min(pre, 6) + 9 * k, size: 60, days: def.simultaneous ? 1 : 3, ...(s.id === 'origin' ? {} : { node: s.id, ...(s.city ? { city: s.city } : {}) }) }); }
    procs.push({ kind: 'point', nodes: ['origin'], releases });
  }
}

/**
 * Validate + normalise an inline ScenarioDef. Returns { ok, errors, scenario } where `scenario` is a complete, engine-ready
 * parameter set. `rng` (a state array from rngSeed) is only used when `base` is the randomised 'diseasex'.
 * Shapes: a full parameter set, or { id, base?: scenarioId, archetype?, over?: {...} } (+ optional process shorthand).
 */
export function validateScenarioDef(def, rng) {
  const e = [];
  if (!isObj(def)) return { ok: false, errors: ['scenario must be an object'] };
  noBadKeys(def, e, 'scenario');
  if (!idOk(def.id)) e.push('id must match [a-z0-9][a-z0-9_.-]{1,63}');
  let sc;
  if (def.base !== undefined) {
    if (typeof def.base !== 'string' || !has(SCENARIOS, def.base)) e.push('base must be a built-in scenario id');
    else if (def.archetype !== undefined && !X_ARCHETYPE_TAGS.includes(def.archetype)) e.push('archetype must be one of ' + X_ARCHETYPE_TAGS.join('|'));
    else sc = resolveScenario(def.base, rng ? rng.slice() : [1, 2, 3, 4], def.archetype);
  } else sc = clone(TEMPLATE);
  if (e.length) return { ok: false, errors: e };
  const over = { ...(isObj(def.over) ? def.over : {}) };
  for (const k of Object.keys(def)) if (!['id', 'base', 'archetype', 'over', 'process', 'origin', 'second', 'third'].includes(k) && def[k] !== undefined) over[k] = def[k];
  for (const k of Object.keys(SC_NUM)) {
    if (over[k] === undefined) continue;
    const [lo, hi] = SC_NUM[k];
    if (!(isNum(over[k]) && over[k] >= lo && over[k] <= hi)) e.push(`${k} must be a number in [${lo}, ${hi}]`); else sc[k] = over[k];
  }
  if (over.routes !== undefined) {
    if (!isObj(over.routes) || ROUTES.some((r) => over.routes[r] !== undefined && !(isNum(over.routes[r]) && over.routes[r] >= 0 && over.routes[r] <= 1))) e.push('routes must be {resp, air, contact, fecal, vector, fluid} in 0..1');
    else { sc.routes = {}; for (const r of ROUTES) sc.routes[r] = over.routes[r] || 0; }
  }
  if (over.tags !== undefined) { if (!(Array.isArray(over.tags) && over.tags.length <= 24 && over.tags.every((t) => typeof t === 'string' && t.length <= 40))) e.push('tags must be strings'); else sc.tags = over.tags.slice(); }
  if (over.origins !== undefined) { if (!(Array.isArray(over.origins) && over.origins.length <= 40 && over.origins.every((o) => Array.isArray(o) && typeof o[0] === 'string'))) e.push('origins must be [[nodeId, city?], …]'); else sc.origins = over.origins.map((o) => [o[0], typeof o[1] === 'string' ? o[1] : null]); }
  if (over.season !== undefined) { if (!(isObj(over.season) && isNum(over.season.amp) && over.season.amp >= 0 && over.season.amp <= 1 && ['winter', 'rain', 'rainy', 'summer', 'none', undefined].includes(over.season.mode))) e.push('season must be {amp, mode: winter|rainy|summer|none}'); else sc.season = { amp: over.season.amp, mode: over.season.mode || 'none' }; }
  if (over.susc !== undefined) { if (!(isObj(over.susc) && ['all', 'network', 'wash', 'climate', 'immune'].includes(over.susc.mode))) e.push('susc.mode must be all|network|wash|climate|immune'); else sc.susc = clone(over.susc); }
  if (over.counter !== undefined) {
    const c = over.counter;
    if (!isObj(c) || (c.vax != null && !(isObj(c.vax) && isNum(c.vax.ve) && c.vax.ve >= 0 && c.vax.ve <= 1 && isNum(c.vax.stock) && c.vax.stock >= 0 && isNum(c.vax.rate) && c.vax.rate >= 0))
      || (c.tx != null && !(isObj(c.tx) && isNum(c.tx.eff) && c.tx.eff > 0 && c.tx.eff <= 1))) e.push('counter must be {dx, vax:{ve,stock,rate}|null, tx:{eff,pep?}|null, vaxBaseDay, txBaseDay}');
    else sc.counter = { dx: !!c.dx, vax: c.vax ? clone(c.vax) : null, tx: c.tx ? clone(c.tx) : null, vaxBaseDay: isNum(c.vaxBaseDay) ? c.vaxBaseDay : null, txBaseDay: isNum(c.txBaseDay) ? c.txBaseDay : null };
  }
  if (over.novel !== undefined) sc.novel = !!over.novel;
  if (over.setting !== undefined) { if (!['community', 'hospital'].includes(over.setting)) e.push('setting must be community|hospital'); else if (over.setting === 'hospital') sc.setting = 'hospital'; }
  sc.processes = [];
  if (over.processes !== undefined) {
    if (!Array.isArray(over.processes) || over.processes.length > 12) e.push('processes must be an array (max 12)');
    else { const n0 = e.length; over.processes.forEach((p, i) => vProcess(p, i, e)); if (e.length === n0) sc.processes = clone(over.processes); }
  }
  if (over.agents !== undefined) {
    if (!Array.isArray(over.agents) || over.agents.length > 2 || !over.agents.every((a) => isObj(a) && isNum(a.tr) && a.tr > 0 && a.tr <= 20 && isNum(a.sev) && a.sev > 0 && a.sev <= 50 && typeof a.node === 'string' && isNum(a.seed) && a.seed >= 1 && a.seed <= 1e5 && (a.day === undefined || Number.isInteger(a.day))))
      e.push('agents must be [{tr, sev, node, city?, seed, day?}] (max 2)');
    else sc.agents = clone(over.agents);
  }
  for (const k of ['name', 'agentName', 'syndrome', 'desc']) if (over[k] !== undefined) { if (!isText(over[k])) e.push(`${k} must be {zh,en,ja}`); else sc[k] = clone(over[k]); }
  for (const k of ['nameKey', 'descKey', 'agentKey', 'syndromeKey', 'originKey', 'strategyKey', 'publicId']) if (over[k] !== undefined) { if (typeof over[k] !== 'string' || over[k].length > 160) e.push(`${k} must be a string`); else sc[k] = over[k]; }
  if (over.hidden !== undefined) sc.hidden = !!over.hidden;
  if (over.absent) { sc.absent = true; sc.r0 = 0; sc.seedInf = 0; sc.spill = 0; sc.preDays = 0; }   // no pathogen at all: only reports, rumours and their harm
  if (over.truth !== undefined) { if (!isObj(over.truth) || Object.keys(over.truth).some((k) => !idOk(k) || typeof over.truth[k] !== 'string')) e.push('truth must be {axis: option}'); else sc.truth = clone(over.truth); }
  if (over.tools !== undefined) { if (!isObj(over.tools) || Object.keys(over.tools).some((k) => !idOk(k) || !(isNum(over.tools[k]) && over.tools[k] >= -3 && over.tools[k] <= 3))) e.push('tools must be {toolClass: -3..3}'); else sc.tools = clone(over.tools); }
  let era = null;
  if (over.era !== undefined) { const r = validateEraDef(over.era); if (!r.ok) e.push(...r.errors.map((m) => 'era: ' + m)); else era = r.era; }
  if (e.length) return { ok: false, errors: e };
  // --- normalise: an agent without person-to-person spread still needs finite stage durations
  if (sc.latent < 0.5) sc.latent = 0.5;
  if (sc.infectious < 0.5) sc.infectious = 0.5;
  if (sc.incub < 0.5) sc.incub = Math.max(0.5, sc.latent);
  if (sc.serial < 0.5) sc.serial = Math.max(0.5, sc.latent + sc.infectious * 0.5);
  if (!(sc.hosp > 0)) sc.hosp = 0.001;
  if (sc.ifr > sc.hosp) sc.ifr = sc.hosp;
  if (over.ifrPoor === undefined && over.ifr !== undefined) sc.ifrPoor = Math.min(sc.hosp, Math.max(sc.ifr, sc.ifr * 1.8));
  if (sc.ifrPoor < sc.ifr) sc.ifrPoor = sc.ifr;
  if (!(sc.ifr > 0)) { sc.ifr = 1e-6; if (!(sc.ifrPoor > 0)) sc.ifrPoor = 1e-6; }
  if (over.reportLag === undefined && sc.incub - sc.latent > 3) sc.reportLag = Math.round((sc.incub - sc.latent) * 10) / 10;   // symptoms (and reports) trail infectiousness
  if (isNum(def.reportLagExtra) && def.reportLagExtra >= 0 && def.reportLagExtra <= 120) sc.reportLag = (sc.reportLag || 0) + def.reportLagExtra;
  expandShorthand(def, sc, e);
  sc.processes.forEach((p, i) => vProcess(p, i, e));
  if (e.length) return { ok: false, errors: e };
  if (!sc.processes.length) delete sc.processes;
  sc.id = def.id; sc.custom = true; delete sc.randomized;
  for (const k of ['nameKey', 'descKey', 'agentKey', 'originKey', 'syndromeKey', 'strategyKey']) if (typeof sc[k] !== 'string') sc[k] = k === 'nameKey' ? 'sim.sc.custom.name' : `sim.sc.generic.${k.slice(0, -3)}`;   // generic wording ships in the three locales; a def may name its own keys
  if (!Array.isArray(sc.tags)) sc.tags = [];
  if (!has(sc, 'r0Range')) sc.r0Range = [sc.r0, sc.r0];
  if (era) sc.era = era;
  return { ok: true, errors: e, scenario: clone(sc) };
}

// ------------------------------------------------------------------------------------------------ calendar & meters
/** calendar: [{ id, solar?: [month, day], dates?: {year: 'MM-DD'}, before?, after?, mobility?, name? }] */
export function validateCalendar(list) {
  const e = [];
  if (!Array.isArray(list) || list.length > 100) return { ok: false, errors: ['calendar must be an array (max 100)'] };
  const out = [];
  list.forEach((f, i) => {
    const w = `calendar[${i}]`;
    if (!isObj(f) || !idOk(f.id)) { e.push(`${w}: id required`); return; }
    noBadKeys(f, e, w);
    const md = (m, d) => Number.isInteger(m) && m >= 1 && m <= 12 && Number.isInteger(d) && d >= 1 && d <= 31;
    const dates = {};
    if (f.solar != null && !(Array.isArray(f.solar) && md(f.solar[0], f.solar[1]))) e.push(`${w}.solar must be [month, day]`);
    if (f.dates != null) {
      if (!isObj(f.dates)) e.push(`${w}.dates must be {year: 'MM-DD'}`);
      else for (const y of Object.keys(f.dates)) { const m = /^(\d{2})-(\d{2})$/.exec(String(f.dates[y])); if (!/^\d{4}$/.test(y) || !m || !md(+m[1], +m[2])) e.push(`${w}.dates.${y} invalid`); else dates[y] = [+m[1], +m[2]]; }
    }
    if (f.solar == null && f.dates == null) e.push(`${w}: solar or dates required`);
    numIn(f, 'before', 0, 120, e, w + '.'); numIn(f, 'after', 0, 120, e, w + '.'); numIn(f, 'mobility', 0.1, 5, e, w + '.');
    if (f.name !== undefined && !isText(f.name, 200)) e.push(`${w}.name must be {zh,en,ja}`);
    out.push({ id: f.id, solar: f.solar ? [f.solar[0], f.solar[1]] : null, dates, before: f.before ?? 0, after: f.after ?? 0, mobility: f.mobility ?? 1, ...(f.name ? { name: clone(f.name) } : {}) });
  });
  return res(e, 'calendar', out);
}

/** meters: [{ id, init?, good?: 'high'|'low', name?, nameKey?, flag? }] — numeric 0..100 gauges stored as story flags. */
export function validateMeters(list, prefix = 'nat.m.') {
  const e = [];
  if (!Array.isArray(list) || list.length > 40) return { ok: false, errors: ['meters must be an array (max 40)'] };
  const out = [];
  list.forEach((m, i) => {
    if (!isObj(m) || !idOk(m.id)) { e.push(`meters[${i}]: id required`); return; }
    numIn(m, 'init', 0, 100, e, `meters[${i}].`);
    if (m.good !== undefined && !['high', 'low'].includes(m.good)) e.push(`meters[${i}].good must be high|low`);
    if (m.name !== undefined && !isText(m.name, 200)) e.push(`meters[${i}].name must be {zh,en,ja}`);
    if (m.flag !== undefined && (typeof m.flag !== 'string' || BAD.has(m.flag) || m.flag.length > 80)) e.push(`meters[${i}].flag invalid`);
    out.push({ id: m.id, init: m.init ?? 50, good: m.good || 'high', flag: m.flag || prefix + m.id, ...(m.name ? { name: clone(m.name) } : {}), ...(typeof m.nameKey === 'string' ? { nameKey: m.nameKey } : {}) });
  });
  return res(e, 'meters', out);
}
