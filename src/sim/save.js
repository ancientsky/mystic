// serialize / deserialize: versioned, strictly validated, never executes anything from the input.
import { SCENARIOS } from './scenarios.js';
import { DOCTRINES, DIFFICULTIES, NPI_COUNT, SURV_IDS, TASK_IDS } from './catalogs.js';
import { TECH_BY_ID } from './tech.js';
import { MAX_STRAINS } from './core.js';
import { ENDINGS } from './endings.js';
import { validateEventDef } from './events.js';

export const SAVE_FORMAT = 'mystic-sim';
export const SAVE_VERSION = 1;
const MAX_BYTES = 8 * 1024 * 1024;
const BAD = new Set(['__proto__', 'constructor', 'prototype']);
const PER_NODE = ['S', 'NS', 'V', 'R', 'H', 'Hd', 'D', 'cum', 'nI', 'nD', 'on', 'asc', 'occ', 'rc', 'rd', 'nr', 'nrd', 'pq', 'dq', 'r7', 'r21', 'd7', 't7', 'det',
  'rung', 'rungDay', 'floor', 'floorUntil', 'ease', 'sub', 'comp', 'fat', 'tru', 'eco', 'fear', 'info', 'alert', 'str', 'con', 'conX', 'hcw',
  'xAsc', 'xTrace', 'xIpc', 'xBur', 'xVec', 'xRing', 'xCare', 'xBeds', 'xTx', 'xUptake', 'xComms'];
const NON_NEG = ['S', 'NS', 'V', 'R', 'H', 'Hd', 'D', 'cum', 'rc', 'rd', 'pq', 'dq'];

class SaveError extends Error { constructor(msg) { super('sim.save.invalid: ' + msg); this.name = 'SaveError'; this.code = 'sim.save.invalid'; } }
const fail = (msg) => { throw new SaveError(msg); };
const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const isNum = (x) => typeof x === 'number' && Number.isFinite(x);
const isInt = (x) => Number.isInteger(x);

export function serialize(state) {
  return JSON.stringify({ format: SAVE_FORMAT, version: SAVE_VERSION, state });
}

/** Generic sanity walk: plain JSON only, finite numbers, bounded depth, no prototype-polluting keys. */
function walk(v, depth, path) {
  if (depth > 12) fail('too deep at ' + path);
  if (v === null || typeof v === 'string' || typeof v === 'boolean') return;
  if (typeof v === 'number') { if (!Number.isFinite(v)) fail('non-finite number at ' + path); return; }
  if (Array.isArray(v)) { for (let i = 0; i < v.length; i++) walk(v[i], depth + 1, path); return; }
  if (typeof v === 'object') { for (const k of Object.keys(v)) { if (BAD.has(k)) fail('forbidden key at ' + path); walk(v[k], depth + 1, path + '.' + k); } return; }
  fail('unsupported value at ' + path);
}
function numArr(a, len, name, { int = false, min = -Infinity } = {}) {
  if (!Array.isArray(a) || a.length !== len) fail(name + ' must be an array of length ' + len);
  for (let i = 0; i < len; i++) { const x = a[i]; if (!isNum(x) || (int && !isInt(x)) || x < min) fail(name + '[' + i + '] invalid'); }
}
function rngOk(r, name) { if (!Array.isArray(r) || r.length !== 4 || !r.every(isInt)) fail(name + ' rng invalid'); }

function checkCore(c, name, n) {
  if (!isObj(c)) fail(name + ' missing');
  rngOk(c.rng, name);
  if (!isInt(c.day) || !isInt(c.origin) || c.origin < 0 || c.origin >= n) fail(name + ' header invalid');
  for (const k of PER_NODE) numArr(c[k], n, name + '.' + k, NON_NEG.includes(k) ? { int: true, min: 0 } : {});
  for (const k of ['npi', 'pinLv', 'pinUntil']) numArr(c[k], n * NPI_COUNT, name + '.' + k, { int: true, min: 0 });
  for (let i = 0; i < c.npi.length; i++) if (c.npi[i] > 3 || c.pinLv[i] > 3) fail(name + '.npi level out of range');
  if (!Array.isArray(c.strains) || c.strains.length < 1 || c.strains.length > MAX_STRAINS) fail(name + '.strains invalid');
  for (const k of ['E', 'I', 'C']) {
    if (!Array.isArray(c[k]) || c[k].length !== c.strains.length) fail(name + '.' + k + ' invalid');
    for (const a of c[k]) numArr(a, n, name + '.' + k, { int: true, min: 0 });
  }
  for (const s of c.strains) if (!isObj(s) || !isInt(s.id) || !isNum(s.tr) || !isNum(s.esc) || !isNum(s.sev) || !isInt(s.ci) || s.ci < 0 || s.ci >= n || !(s.tr > 0) || s.esc < 0 || s.esc > 1 || !(s.sev > 0)) fail(name + ' strain invalid');
  if (!isObj(c.g) || !isObj(c.tot) || !isObj(c.vax) || !isObj(c.tx)) fail(name + ' blocks missing');
  for (const k of Object.keys(c.g)) if (!isNum(c.g[k])) fail(name + '.g invalid');
  for (const k of Object.keys(c.tot)) if (!isNum(c.tot[k])) fail(name + '.tot invalid');
  numArr(c.vax.doses, n, name + '.vax.doses', { min: 0 }); numArr(c.vax.base, n, name + '.vax.base', { min: 0 });
  if (!isNum(c.vax.ve) || !isNum(c.vax.stock) || !isNum(c.vax.rate) || c.vax.ve < 0 || c.vax.ve > 1 || c.vax.stock < 0 || c.vax.rate < 0 || typeof c.vax.policy !== 'string') fail(name + '.vax invalid');
  if (!isNum(c.tx.eff) || c.tx.eff <= 0 || c.tx.eff > 1) fail(name + '.tx invalid');
  for (const k of ['econ', 'trust', 'infodemic', 'detDay']) if (!isNum(c[k])) fail(name + '.' + k + ' invalid');
}

function checkScenario(p) {
  if (!isObj(p) || typeof p.id !== 'string' || !SCENARIOS[p.id]) fail('scenario invalid');
  for (const k of ['r0', 'latent', 'incub', 'infectious', 'serial', 'hosp', 'hospDays', 'ifr', 'ifrPoor', 'catDeaths', 'deathRef']) if (!isNum(p[k]) || !(p[k] > 0)) fail('scenario.' + k + ' invalid');
  for (const k of ['presym', 'asymp', 'ageSkew', 'disp', 'waning', 'noso', 'spill', 'mut']) if (!isNum(p[k]) || p[k] < 0) fail('scenario.' + k + ' invalid');
  if (p.hosp > 1 || p.ifr > 1 || p.asymp > 1 || p.presym > 1 || p.r0 > 40 || p.latent < 0.3 || p.infectious < 0.3) fail('scenario range');
  if (!isObj(p.routes) || !isObj(p.counter) || !Array.isArray(p.tags) || !p.tags.every((t) => typeof t === 'string')) fail('scenario blocks');
  for (const r of ['resp', 'air', 'contact', 'fecal', 'vector', 'fluid']) if (!isNum(p.routes[r]) || p.routes[r] < 0 || p.routes[r] > 1) fail('scenario.routes');
  if (p.counter.vax !== null && !isObj(p.counter.vax)) fail('scenario.counter');
  if (p.season != null && (!isObj(p.season) || !isNum(p.season.amp))) fail('scenario.season');
}

/** Parse + validate a save string. Throws SaveError (code 'sim.save.invalid') on anything malformed. */
export function deserialize(str) {
  if (typeof str !== 'string') fail('not a string');
  if (str.length > MAX_BYTES) fail('too large');
  let doc;
  try { doc = JSON.parse(str, (k, v) => { if (BAD.has(k)) throw new Error('forbidden key'); return v; }); } catch (e) { fail('parse error'); }
  if (!isObj(doc) || doc.format !== SAVE_FORMAT) fail('unknown format');
  if (doc.version !== SAVE_VERSION) fail('unsupported version ' + doc.version);
  const s = doc.state;
  if (!isObj(s)) fail('state missing');
  walk(s, 0, 'state');
  const cfg = s.config;
  if (!isObj(cfg) || !SCENARIOS[cfg.scenarioId] || !DIFFICULTIES[cfg.difficulty] || !DOCTRINES[cfg.doctrine]) fail('config invalid');
  if (typeof cfg.startISO !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(cfg.startISO)) fail('config.startISO');
  if (!['global', 'national'].includes(cfg.mode)) fail('config.mode');
  checkScenario(s.path);
  if (s.path.id !== cfg.scenarioId) fail('scenario mismatch');
  if (!isObj(s.main) || !Array.isArray(s.main.S)) fail('main missing');
  const n = s.main.S.length;
  if (n < 2 || n > 5000) fail('node count');
  checkCore(s.main, 'main', n); checkCore(s.shadow, 'shadow', n);
  rngOk(s.rng, 'state');
  for (const k of ['day', 'seq', 'nextTeam', 'nextSignal', 'nextDecision', 'hqCi', 'lastActionDay']) if (!isInt(s[k])) fail(k + ' invalid');
  if (s.day !== s.main.day || s.day !== s.shadow.day) fail('day mismatch');
  if (s.hqCi < 0 || s.hqCi >= n) fail('hq invalid');
  if (!isObj(s.res) || !isNum(s.res.funds) || !isNum(s.res.pc)) fail('res invalid');
  if (!isObj(s.meters) || !['conf', 'cred', 'sol'].every((k) => isNum(s.meters[k]) && s.meters[k] >= 0 && s.meters[k] <= 1)) fail('meters invalid');
  if (!isObj(s.mods) || !Object.values(s.mods).every(isNum)) fail('mods invalid');
  if (!isObj(s.surv) || ![...SURV_IDS, 'rumor'].every((k) => isInt(s.surv[k]) && s.surv[k] >= 0 && s.surv[k] <= 3)) fail('surv invalid');
  if (!Array.isArray(s.teams) || s.teams.length > 16) fail('teams invalid');
  for (const t of s.teams) if (!isObj(t) || !isInt(t.id) || !isInt(t.ci) || t.ci < 0 || t.ci >= n || !isInt(t.from) || t.from < 0 || t.from >= n || !['idle', 'transit', 'active', 'returning'].includes(t.st) || (t.task !== null && !TASK_IDS.includes(t.task))) fail('team invalid');
  if (!Array.isArray(s.grants) || !s.grants.every((g) => isObj(g) && typeof g.k === 'string' && isInt(g.ci) && g.ci >= 0 && g.ci < n && isNum(g.until))) fail('grants invalid');
  if (!Array.isArray(s.builds) || !s.builds.every((b) => isObj(b) && [...SURV_IDS, 'rumor'].includes(b.id) && isInt(b.level) && b.level >= 1 && b.level <= 3 && isNum(b.until))) fail('builds invalid');
  if (!Array.isArray(s.signals) || !s.signals.every((g) => isObj(g) && isInt(g.id) && isInt(g.ci) && g.ci >= 0 && g.ci < n && typeof g.kind === 'string' && typeof g.st === 'string')) fail('signals invalid');
  if (!isObj(s.tech)) fail('tech invalid');
  for (const id of Object.keys(s.tech)) { const r = s.tech[id], t = TECH_BY_ID[id]; if (!t || !isObj(r) || !['active', 'done', 'failed', 'stalled'].includes(r.st) || !isNum(r.p) || !isInt(r.stage) || r.stage < 0 || (t.stages ? r.stage >= t.stages.length : r.stage !== 0)) fail('tech entry invalid'); }
  if (!isObj(s.know) || !isObj(s.know.bias) || !['r0', 'inc', 'cfr', 'routes', 'idProg'].every((k) => isNum(s.know[k]))) fail('know invalid');
  if (!isObj(s.detect) || !isObj(s.detect.chk)) fail('detect invalid');
  if (!isObj(s.pheic) || !isObj(s.flags) || !isObj(s.cd) || !isObj(s.rel) || !isObj(s.stats) || !isObj(s.stats.policyDays) || !isObj(s.endc)) fail('blocks invalid');
  for (const k of Object.keys(s.flags)) if (!isNum(s.flags[k])) fail('flag invalid');
  for (const k of Object.keys(s.rel)) { const i = Number(k); if (!isInt(i) || i < 0 || i >= n || !isNum(s.rel[k])) fail('rel invalid'); }
  if (!isObj(s.events) || !isObj(s.events.last) || !isObj(s.events.count) || !isObj(s.events.choices) || !Array.isArray(s.events.queue)) fail('events invalid');
  if (!s.events.queue.every((q) => isObj(q) && typeof q.id === 'string' && isNum(q.day) && isInt(q.ci) && q.ci >= -1 && q.ci < n)) fail('event queue invalid');
  if (!Array.isArray(s.pendingDecisions) || !s.pendingDecisions.every((d) => isObj(d) && isInt(d.id) && typeof d.eventId === 'string' && isInt(d.ci) && d.ci >= -1 && d.ci < n)) fail('decisions invalid');
  if (!isObj(s.objectives) || !Array.isArray(s.objectives.active) || !s.objectives.active.every((o) => isObj(o) && typeof o.tpl === 'string' && isInt(o.ci) && o.ci >= -1 && o.ci < n && isNum(o.deadline))) fail('objectives invalid');
  if (!Array.isArray(s.outbox) || !Array.isArray(s.timeline) || !Array.isArray(s.annStrains)) fail('lists invalid');
  if (!isObj(s.hist) || !Array.isArray(s.hist.d) || !Array.isArray(s.hist.w)) fail('history invalid');
  for (const k of Object.keys(s.hist)) if (!Array.isArray(s.hist[k]) || s.hist[k].length !== s.hist.d.length || !s.hist[k].every(isNum)) fail('history series invalid');
  if (!isObj(s.chist) || !Array.isArray(s.chist.c) || s.chist.c.length !== n || !Array.isArray(s.chist.last) || s.chist.last.length !== n || !isInt(s.chist.step) || s.chist.step < 1) fail('country history invalid');
  numArr(s.cn, n, 'cn', { int: true, min: 0 });
  if (!isObj(s.gm)) fail('gm invalid');
  if (s.xev !== undefined) { if (!Array.isArray(s.xev) || s.xev.length > 2000) fail('extra events invalid'); for (const d of s.xev) if (!validateEventDef(d).ok) fail('extra event invalid'); }
  if (s.ended !== null && (!isObj(s.ended) || !ENDINGS[s.ended.endingId])) fail('ended invalid');
  return s;
}
