// Information integrity, narrative epidemics and security incidents (since round 2).
//
// DEFENDER-SIDE ONLY. This module models what a hybrid threat does to a health system's *picture* of an outbreak and to
// the public, and what the defenders can do about it. An incident is a timed loss of a capability (a feed that lies, a
// system that is down, a rumour that spreads); the module contains no attack technique of any kind.
//
// Three coupled parts, all plain JSON under `state.info` (absent unless the game was created with `config.info` or an
// event effect opened it):
//   feeds      reporting / laboratory / public / hotline / care systems with a hidden integrity state
//   narrative  belief in a (possibly false) outbreak as its own contagion per node, with real harm channels
//   incidents  time-boxed objects with defender levers
// The truth about feeds and fabricated records never reaches getView(); getSummary() reveals it after the game.

import { rnd, rndPoisson } from './rng.js';
import { clamp, clamp01, emit, logT } from './util.js';
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
import { HOOKS } from './events.js';
import { resolveNode } from './process.js';

export const FEED_ROLES = ['report', 'lab', 'public', 'hotline', 'care', 'intel'];
/** Default role of the feed ids used by the content packs (any other id needs an explicit role). */
export const FEED_DEFAULT_ROLE = Object.freeze({ nndss: 'report', syndromic: 'report', claims: 'report', lis: 'lab', web: 'public', social: 'public', alerting: 'public', hotline: 'hotline', his: 'care', ebs: 'intel', intl: 'intel', human: 'intel' });
export const INTEGRITY_EVENTS = ['attack', 'outage', 'downtime', 'contain', 'restore', 'verify', 'alarm', 'assume', 'age', 'hold'];
/** What the commander believes about a feed (the only thing the view shows): index into ASSESSED. */
export const ASSESSED = ['unverified', 'trusted', 'degraded', 'compromised'];
const TRUST_TTL = 30;
export const INCIDENT_KINDS = ['site_hijack', 'outage', 'ransomware', 'lab_tamper', 'hotline_ddos', 'deepfake', 'botnet', 'data_leak'];
export const NARRATIVE_KEYS = ['seed', 'counter', 'prebunk', 'amp', 'takedown', 'blame', 'calm'];
export const STATEMENT_STANCES = ['confirm', 'deny', 'verifying', 'silent'];
export const PHANTOM_MODES = ['follow-narrative', 'batch-injected', 'suppress-true', 'lab-false-positive'];
export const INFO_STATUS = ['trusted', 'degraded', 'compromised'];
const BAD = new Set(['__proto__', 'constructor', 'prototype']);
const R = (r) => 'sim.reason.' + r;
const VERIFY_DAYS = 3, VERIFY_SLOTS = 2, TAKEDOWN_LAG = 5;
const NAR_DEFAULT = { r: 2.2, gen: 3, sat: 0.55, decay: 0.035 };

// ------------------------------------------------------------------------------------------------ validation / creation
/** Validate the optional `config.info` block. Returns `{ ok, errors }`. */
export function validateInfoConfig(c) {
  const errs = [];
  if (!isObj(c)) return { ok: false, errors: ['info must be an object'] };
  const idOk = (s) => typeof s === 'string' && /^[a-z][\w.-]{0,39}$/i.test(s) && !BAD.has(s);
  const num = (v, lo, hi) => typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi;
  if (c.phantom !== undefined && c.phantom !== null && !PHANTOM_MODES.includes(c.phantom)) errs.push('info.phantom unknown');
  if (c.feeds !== undefined) {
    if (!Array.isArray(c.feeds) || c.feeds.length > 24) errs.push('info.feeds must be an array (≤ 24)');
    else c.feeds.forEach((f, i) => {
      const id = typeof f === 'string' ? f : f && f.id;
      if (!idOk(id)) errs.push(`info.feeds[${i}]: bad id`);
      else if (!(isObj(f) && FEED_ROLES.includes(f.role)) && !FEED_DEFAULT_ROLE[id]) errs.push(`info.feeds[${i}]: role required for "${id}"`);
      if (isObj(f) && f.status !== undefined && !INFO_STATUS.includes(f.status)) errs.push(`info.feeds[${i}]: bad status`);
      if (isObj(f)) { if (f.fab !== undefined && !num(f.fab, 0, 1e5)) errs.push(`info.feeds[${i}]: fab`); if (f.sup !== undefined && !num(f.sup, 0, 1)) errs.push(`info.feeds[${i}]: sup`); }
    });
  }
  if (c.narrative !== undefined) {
    if (!isObj(c.narrative)) errs.push('info.narrative must be an object');
    else { const a = c.narrative; if (a.r !== undefined && !num(a.r, 0, 12)) errs.push('info.narrative.r'); if (a.gen !== undefined && !num(a.gen, 0.5, 30)) errs.push('info.narrative.gen');
      if (a.sat !== undefined && !num(a.sat, 0.01, 1)) errs.push('info.narrative.sat'); if (a.decay !== undefined && !num(a.decay, 0, 1)) errs.push('info.narrative.decay');
      if (a.seed !== undefined && !num(a.seed, 0, 1)) errs.push('info.narrative.seed'); if (a.half !== undefined && !num(a.half, 3, 1000)) errs.push('info.narrative.half'); if (a.amp !== undefined && !num(a.amp, 0.1, 6)) errs.push('info.narrative.amp'); }
  }
  for (const k of ['incidents', 'batches']) {
    if (c[k] === undefined) continue;
    if (!Array.isArray(c[k]) || c[k].length > 60) { errs.push(`info.${k} must be an array (≤ 60)`); continue; }
    c[k].forEach((x, i) => {
      if (!isObj(x) || !Number.isInteger(x.day) || x.day < 0 || x.day > 5000) { errs.push(`info.${k}[${i}]: day`); return; }
      if (k === 'incidents') { if (!INCIDENT_KINDS.includes(x.kind)) errs.push(`info.incidents[${i}]: unknown kind`); if (x.days !== undefined && !num(x.days, 1, 400)) errs.push(`info.incidents[${i}]: days`); if (x.sev !== undefined && !num(x.sev, 0, 3)) errs.push(`info.incidents[${i}]: sev`); }
      else if (!num(x.n, 1, 1e6)) errs.push(`info.batches[${i}]: n`);
    });
  }
  return { ok: errs.length === 0, errors: errs };
}

function newFeed(id, role) { return { id, role: role || FEED_DEFAULT_ROLE[id] || 'report', st: 0, as: 1, seen: 0, out: -1, fab: 0, sup: 0, nodes: null, verify: -1, paper: 0, held: 0 }; }
/** The info layer of this game, created on first use. */
export function infoOf(state) {
  if (state.info) return state.info;
  const n = state.main.tru.length;
  state.info = { feeds: [], fab: new Array(n).fill(0), back: new Array(n).fill(0), fabTot: 0, purged: 0,
    nar: { b: new Array(n).fill(0), ...NAR_DEFAULT, counter: 0, prebunk: 0, amp: 1, blame: 0, td: [], peak: 0, age: 0 },
    inc: [], nextInc: 1, sched: [], batches: [], phantom: null, st: [], quiet: 0,
    harm: { deaths: 0, visits: 0, stock: 0, violence: 0, attrition: 0 } };
  return state.info;
}
const feedOf = (info, id, make) => { let f = info.feeds.find((x) => x.id === id); if (!f && make && typeof id === 'string' && !BAD.has(id) && info.feeds.length < 24) { f = newFeed(id); info.feeds.push(f); } return f || null; };
const nodesOf = (state, world, f) => (f && f.nodes) || (state.nat ? HOOKS.homeList(state, world) : null);
const eachNode = (state, world, f, fn) => { const l = nodesOf(state, world, f); if (l) for (const i of l) fn(i); else for (let i = 0; i < state.main.tru.length; i++) fn(i); };

/** Build `state.info` from a validated `config.info`. */
export function initInfo(state, world, c) {
  const info = infoOf(state);
  for (const f0 of c.feeds || []) {
    const id = typeof f0 === 'string' ? f0 : f0.id, f = feedOf(info, id, true); if (!f) continue;
    if (isObj(f0)) {
      if (f0.role) f.role = f0.role;
      if (f0.status) f.st = INFO_STATUS.indexOf(f0.status);   // the truth; the assessment stays "trusted" until somebody checks
      f.fab = f0.fab || 0; f.sup = f0.sup || 0;
      if (Array.isArray(f0.nodes)) { const l = f0.nodes.map((x) => resolveNode(world, x)).filter((i) => i >= 0); if (l.length) f.nodes = l; }
    }
  }
  if (c.narrative) { const a = c.narrative, nar = info.nar; for (const k of ['r', 'gen', 'sat', 'decay', 'amp', 'half']) if (a[k] !== undefined) nar[k] = a[k]; if (a.blame) nar.blame = 1; if (a.seed) seedBelief(state, world, -1, a.seed); }
  info.phantom = c.phantom || null;
  { const l = nodesOf(state, world, null), pop = world.countries; let t = 0; if (l) for (const i of l) t += pop[i].pop || 0; else for (const c0 of pop) t += c0.pop || 0; info.popM = t / 1e6; }
  for (const x of c.incidents || []) info.sched.push({ day: x.day, kind: x.kind, days: x.days || 14, sev: x.sev ?? 1, feed: typeof x.feed === 'string' ? x.feed : null, node: resolveNode(world, x.node) });
  for (const x of c.batches || []) info.batches.push({ day: x.day, n: Math.round(x.n), node: resolveNode(world, x.node), feed: typeof x.feed === 'string' ? x.feed : null });
}

// ------------------------------------------------------------------------------------------------ levers
function seedBelief(state, world, ci, x) {
  const info = infoOf(state), b = info.nar.b;
  if (ci >= 0) b[ci] = clamp01(b[ci] + x); else eachNode(state, world, null, (i) => { b[i] = clamp01(b[i] + x); });
}
/** Open an incident (kinds: INCIDENT_KINDS). Returns its id. */
export function openIncident(state, world, { kind, days = 14, sev = 1, feed = null, node = -1 }) {
  if (!INCIDENT_KINDS.includes(kind)) return 0;
  const info = infoOf(state);
  if (info.inc.length >= 80) return 0;
  const inc = { id: info.nextInc++, kind, node, feed, start: state.day, until: state.day + Math.round(clamp(days, 1, 400)), sev: clamp(sev, 0, 3), st: 0, seen: 1 };
  const f = feed ? feedOf(info, feed, true) : null;
  switch (kind) {
    case 'outage': case 'hotline_ddos': { const g = f || feedOf(info, kind === 'outage' ? 'nndss' : 'hotline', true); if (g) { g.out = inc.until; inc.feed = g.id; } break; }
    case 'lab_tamper': { const g = f || feedOf(info, 'lis', true); if (g) { g.st = 2; if (!g.fab && !g.sup) g.sup = 0.5 * inc.sev; inc.feed = g.id; } inc.seen = 0; break; }   // silent until verified or noticed
    case 'site_hijack': { const g = f || feedOf(info, 'web', true); if (g) { g.st = 2; g.as = 3; inc.feed = g.id; } seedBelief(state, world, node, 0.04 * inc.sev); break; }
    case 'deepfake': seedBelief(state, world, node, 0.03 * inc.sev); break;
    case 'botnet': info.nar.amp = clamp(info.nar.amp + 0.5 * inc.sev, 0.1, 6); inc.seen = 0; break;
    default: break;
  }
  info.inc.push(inc); info.nar.age = Math.max(0, info.nar.age - 12 * inc.sev);
  if (inc.seen) emit(state, { type: 'incident', key: 'sim.info.incident.' + kind, params: {}, incident: inc.id, kind, sev: 'critical', ci: node >= 0 ? node : undefined });
  logT(state, 'incident', { kind, id: inc.id });
  return inc.id;
}
function purge(state, f, world) {                               // remove fabricated records from the official counts
  const info = state.info, m = state.main; let k = 0;
  eachNode(state, world, f, (i) => { const x = Math.min(info.fab[i], m.rc[i]); if (x > 0) { m.rc[i] -= x; info.fab[i] -= x; k += x; } });
  info.purged += k; return k;
}
function finishVerify(state, world, f) {
  const info = state.info; f.verify = -1; f.as = f.st + 1; f.seen = state.day; f.sweep = 1;   // records still in the reporting queue are caught as they land
  const k = f.st === 2 || f.role === 'report' || f.role === 'lab' ? purge(state, f, world) : 0;
  for (const inc of info.inc) if (inc.feed === f.id && !inc.seen) inc.seen = 1;
  emit(state, { type: 'infoVerified', key: 'sim.info.news.verified.' + INFO_STATUS[f.st], params: { n: k }, feed: f.id, status: INFO_STATUS[f.st], purged: k, sev: f.st ? 'warn' : 'good' });
  logT(state, 'verified', { feed: f.id, st: f.st, purged: k });
}
function integrity(state, world, sys, event, x) {
  const info = infoOf(state), f = feedOf(info, sys, true); if (!f) return false;
  switch (event) {
    case 'attack': f.st = 2; if (f.role === 'report' || f.role === 'lab') { if (info.phantom === 'suppress-true') f.sup = Math.max(f.sup, 0.6); else if (!f.fab) f.fab = x > 0 ? x : 40; } break;
    case 'outage': f.out = state.day + Math.round(clamp(x > 0 ? x : 7, 1, 120)); break;
    case 'downtime': f.paper = 1; break;                       // paper / downtime procedures: slower, but nothing new is lost
    case 'contain': if (f.st === 2) f.st = 1; f.as = 2; f.held = 1; for (const inc of info.inc) if (inc.feed === f.id && inc.st === 0) { inc.st = 1; inc.until = Math.min(inc.until, state.day + 5); } break;
    case 'restore': f.st = 0; f.as = 1; f.seen = state.day; f.out = -1; f.paper = 0; f.held = 0; f.fab = 0; f.sup = 0; releaseBacklog(state, world, f); break;
    case 'verify': if (f.verify < 0) f.verify = state.day + VERIFY_DAYS; break;
    case 'alarm': f.as = 3; for (const inc of info.inc) if (inc.feed === f.id) inc.seen = 1; break;
    case 'assume': f.as = 1; f.seen = state.day; break;        // the commander chooses to trust it without testing
    case 'hold': f.held = 1; break;                            // treat the feed as untrusted: its new records are quarantined
    case 'age': if (f.as === 1) f.as = 0; break;               // an old "trusted" is no longer worth much
    default: return false;
  }
  return true;
}
function releaseBacklog(state, world, f) { const info = state.info, m = state.main; eachNode(state, world, f, (i) => { if (info.back[i] > 0) { m.rc[i] += info.back[i]; info.back[i] = 0; } }); }
function narrative(state, world, k, x, ci) {
  const nar = infoOf(state).nar; x = Number.isFinite(x) ? x : 1;
  switch (k || 'seed') {
    case 'seed': seedBelief(state, world, ci, clamp(0.02 * x, -1, 1)); break;
    case 'calm': seedBelief(state, world, ci, -clamp(0.03 * x, 0, 1)); break;
    case 'counter': nar.counter = clamp01(nar.counter + 0.15 * x); break;
    case 'prebunk': nar.prebunk = clamp01(nar.prebunk + 0.15 * x); break;
    case 'amp': nar.amp = clamp(nar.amp + 0.25 * x, 0.1, 6); break;
    case 'takedown': if (nar.td.length < 20) nar.td.push({ day: state.day + TAKEDOWN_LAG, x: clamp(0.2 * x, 0, 1) }); break;
    case 'blame': nar.blame = x > 0 ? 1 : 0; break;
    default: return false;
  }
  return true;
}
/** Confidence of a statement as a probability 0.5–1: accepts 50–100 (percent) or 0.5–1; anything else means "not stated" (0.75). */
const confOf = (c) => (typeof c === 'number' && Number.isFinite(c) ? clamp(c > 1 ? c / 100 : c, 0.5, 1) : 0.75);
function statement(state, world, stance, conf) {
  if (!STATEMENT_STANCES.includes(stance)) return false;
  const info = infoOf(state), me = state.meters, absent = !!state.path.absent, real = !absent && state.main.tot.cum > 0;
  const p = confOf(conf), k = (p - 0.5) * 4;                 // 0 at "50 %", 1 at the old fixed strength (75 %), 2 at "certain"
  if (info.st.length < 200) info.st.push({ day: state.day, stance, conf: Math.round(p * 100) / 100, real: real ? 1 : 0 });
  // A statement moves the narrative at once, in proportion to how firmly it is made; a firm statement that the facts
  // contradict costs credibility in the same proportion (quadratic scoring: see getSummary().info.statements).
  if (stance === 'deny') { info.nar.counter = clamp01(info.nar.counter + 0.2 * k * me.cred); if (real) me.cred = clamp01(me.cred - 0.06 * k * k); }
  else if (stance === 'confirm') { seedBelief(state, world, -1, 0.05 * k); me.cred = clamp01(me.cred + (real ? 0.02 * k : -0.05 * k * k)); }
  else if (stance === 'verifying') { info.nar.counter = clamp01(info.nar.counter + 0.06); me.cred = clamp01(me.cred + 0.01); }
  else { seedBelief(state, world, -1, 0.01); me.cred = clamp01(me.cred - 0.01); }
  return true;
}
/** Event effects `integrity`, `narrative`, `incident`, `statement` (see docs/SIM_API.md). */
HOOKS.cyber = (state, world, e, ci) => {
  switch (e.op) {
    case 'integrity': return integrity(state, world, e.sys, e.event, e.x);
    case 'narrative': return narrative(state, world, e.k, e.x, e.scope === 'all' ? -1 : ci);
    case 'incident': return !!openIncident(state, world, { kind: e.kind, days: e.days, sev: e.sev, feed: e.feed || e.sys || null, node: e.scope === 'all' ? -1 : ci });
    case 'statement': return statement(state, world, e.stance, e.conf);
    default: return false;
  }
};

HOOKS.cyberCheck = (e, p) => {
  const errs = [];
  if (e.op === 'integrity') { if (typeof e.sys !== 'string' || BAD.has(e.sys) || e.sys.length > 40) errs.push(`${p}: integrity needs sys`); if (!INTEGRITY_EVENTS.includes(e.event)) errs.push(`${p}: unknown integrity event`); }
  else if (e.op === 'narrative') { if (e.k !== undefined && e.k !== '' && !NARRATIVE_KEYS.includes(e.k)) errs.push(`${p}: unknown narrative key`); }
  else if (e.op === 'incident') { if (!INCIDENT_KINDS.includes(e.kind)) errs.push(`${p}: unknown incident kind`); }
  else if (e.op === 'statement') { if (!STATEMENT_STANCES.includes(e.stance)) errs.push(`${p}: unknown stance`); }
  if (e.x !== undefined && !Number.isFinite(e.x)) errs.push(`${p}: x must be a number`);
  return errs;
};

// ------------------------------------------------------------------------------------------------ daily step
/** Advance feeds, the narrative and incidents by one day (called before the exogenous modifiers are built). */
export function stepInfo(state, world, env) {
  const info = state.info, m = state.main, n = m.tru.length, nar = info.nar, b = nar.b, pop = env.wc.pop, day = state.day, rng = state.rng;
  // scheduled incidents and injected batches
  for (let k = info.sched.length - 1; k >= 0; k--) if (info.sched[k].day <= day) { const s = info.sched.splice(k, 1)[0]; openIncident(state, world, s); }
  info.inj = null;
  const inject = (i, x, fake) => { if (x <= 0) return; (info.inj || (info.inj = new Array(n).fill(0)))[i] += x; if (fake) { info.fab[i] += x; info.fabTot += x; } };
  const home = nodesOf(state, world, null);
  for (let k = info.batches.length - 1; k >= 0; k--) if (info.batches[k].day <= day) {
    const s = info.batches.splice(k, 1)[0], f = s.feed ? feedOf(info, s.feed, true) : null;
    if (f && f.held) continue;                                 // a quarantined feed does not write into the official count
    if (f) f.st = 2;
    const i = s.node >= 0 ? s.node : home ? home[Math.floor(rnd(rng) * home.length)] : m.origin;
    inject(i, s.n, true);
  }
  // feeds
  for (const f of info.feeds) {
    if (f.verify >= 0 && day >= f.verify) finishVerify(state, world, f);
    else if (f.as === 1 && day - f.seen > TRUST_TTL) f.as = 0;
    if (f.sweep) purge(state, f, world);
    else if (f.st === 2 && f.as !== 3 && rnd(rng) < 0.012) { f.as = 3; emit(state, { type: 'alert', key: 'sim.info.news.noticed', params: {}, feed: f.id, sev: 'critical' }); }   // sooner or later somebody notices
    if (f.st === 2 && !f.held) { state.meters.cred = clamp01(state.meters.cred - 0.0008); state.meters.conf = clamp01(state.meters.conf - 0.002); }   // an unresolved compromise is a standing liability
    if (f.out >= 0 && day >= f.out) { f.out = -1; releaseBacklog(state, world, f); emit(state, { type: 'news', key: 'sim.info.news.restored', params: {}, feed: f.id, sev: 'good' }); }
    if (f.st === 2 && f.fab > 0 && !f.held && (f.role === 'report' || f.role === 'lab')) eachNode(state, world, f, (i) => inject(i, rndPoisson(rng, f.fab * (f.nodes ? 1 / f.nodes.length : pop[i] / env.wc.totalPop)), true));
    if (f.out >= 0 && f.role === 'report' && !f.paper) eachNode(state, world, f, (i) => { info.back[i] += Math.round(0.85 * m.asc[i] * (m.nI ? m.nI[i] : 0)); });
  }
  // takedowns land after a lag and strip part of the amplification
  for (let k = nar.td.length - 1; k >= 0; k--) if (nar.td[k].day <= day) { nar.amp = Math.max(1, nar.amp * (1 - nar.td[k].x)); nar.td.splice(k, 1); }
  // incidents
  let hijack = 0, fake = 0;
  for (const inc of info.inc) {
    if (inc.st === 2) continue;
    if (day >= inc.until) { inc.st = 2; if (inc.kind === 'botnet') nar.amp = Math.max(1, nar.amp - 0.5 * inc.sev); emit(state, { type: 'news', key: 'sim.info.news.incident_over', params: {}, incident: inc.id, kind: inc.kind, sev: 'info' }); continue; }
    if (inc.st === 0) { if (inc.kind === 'site_hijack') hijack += inc.sev; if (inc.kind === 'deepfake') fake += inc.sev; }
  }
  if (hijack + fake > 0) { state.meters.cred = clamp01(state.meters.cred - 0.003 * (hijack + fake)); seedBelief(state, world, -1, 0.004 * (hijack + fake)); }
  // the narrative epidemic: logistic growth of belief per node, coupled through the national / world conversation
  const pub = info.feeds.some((f) => f.role === 'public' && (f.out >= 0 || (f.st === 2 && !f.held))) ? 0.4 : 1;     // can the authorities be heard?
  const counter = nar.counter * pub * (0.5 + 0.5 * state.meters.cred), sat = nar.sat * (1 - 0.5 * nar.prebunk) * (1 - 0.5 * counter);
  // a story loses its novelty: the reproduction number halves about every `half` days it has been running, and every new
  // incident makes it news again
  const nov = Math.pow(0.5, nar.age / (nar.half || 40));
  const beta = (nar.r * nar.amp * nov * (1 - 0.6 * counter) * (1 - 0.3 * nar.prebunk)) / nar.gen;
  let mean = 0, wsum = 0, peak = 0;
  const list = home || null, each = (fn) => { if (list) for (const i of list) fn(i); else for (let i = 0; i < n; i++) fn(i); };
  each((i) => { mean += b[i] * pop[i]; wsum += pop[i]; }); mean = wsum > 0 ? mean / wsum : 0; info.popM = wsum / 1e6;
  const h = info.harm, real = m.tot.r7 > 0 ? 0.004 : 0;
  each((i) => {
    const x = b[i], mix = 0.85 * x + 0.15 * mean;
    let y = x + beta * mix * Math.max(0, 1 - x / sat) - (nar.decay + 0.12 * counter) * x + real * (1 - x);
    y = clamp01(y); b[i] = y < 1e-5 ? 0 : y; if (y > peak) peak = y;
    if (y <= 0.01) return;
    // harm channels: they need no pathogen at all
    const pm = pop[i] / 1e6;
    h.visits += Math.round(pm * 900 * y);                                              // worried-well visits to emergency departments
    const tox = rndPoisson(rng, pm * 0.03 * y * y * (1 - 0.7 * counter)); h.deaths += tox;   // toxic self-treatment
    if (y > 0.3) h.stock += pm * (y - 0.3);                                            // stock-out pressure (person-million-days)
    if (nar.blame) h.violence += rndPoisson(rng, pm * 0.02 * y * y);
    m.tru[i] = clamp(m.tru[i] - 0.0025 * y * (1 - counter), 0.05, 0.95);
    m.eco[i] = clamp(m.eco[i] - 0.0012 * y, 0.2, 1);
  });
  h.attrition = clamp(h.attrition + 0.0006 * mean - 0.0002, 0, 0.2);                    // health-worker attrition (fraction of capacity)
  if (peak > nar.peak) nar.peak = peak;
  if (mean > 0.01) nar.age++;
  nar.mean = mean; nar.max = peak;
  nar.counter *= 0.97;                                                                  // messages fade unless repeated
  if (info.phantom === 'follow-narrative' && mean > 0.01) each((i) => { const f = info.feeds.find((q) => q.role === 'report'); if (!f || !f.held) inject(i, rndPoisson(rng, (pop[i] / 1e6) * 6 * b[i]), true); });
  if (info.phantom === 'lab-false-positive') {                 // a faulty assay keeps producing positives until the laboratory feed is checked
    const f = info.feeds.find((q) => q.role === 'lab');
    if (!f || (!f.held && !f.sweep)) each((i) => inject(i, rndPoisson(rng, (pop[i] / 1e6) * 1.2), true));
  }
  state.meters.conf = clamp01(state.meters.conf - 0.0015 * mean);
  // is anything still live?
  const labFault = info.phantom === 'lab-false-positive' && !info.feeds.some((q) => q.role === 'lab' && (q.held || q.sweep));
  const live = labFault || peak > 0.04 || info.sched.length > 0 || info.batches.length > 0 || info.inc.some((q) => q.st !== 2) || info.feeds.some((f) => f.st === 2 || f.out >= 0);
  info.quiet = live ? 0 : info.quiet + 1;
}

/** Contribution of the info layer to the exogenous modifier object X of the main world line. */
export function infoX(state, world, env, X) {
  const info = state.info, n = state.main.tru.length, b = info.nar.b;
  const arr = (k, v) => X[k] || (X[k] = new Array(n).fill(v));
  if (info.inj) X.inject = info.inj;
  for (const f of info.feeds) {
    const down = f.out >= 0, bad = f.st === 2 && !f.held;
    if (!down && !bad && !f.held) continue;
    if (f.role === 'report') { const c = arr('censor', 1), k = down ? (f.paper ? 0.6 : 0.1) : f.held ? 0.8 : 1 - f.sup; eachNode(state, world, f, (i) => { c[i] *= k; }); }
    else if (f.role === 'lab') { const a = arr('asc', 0), c = bad && f.sup ? arr('censor', 1) : null; eachNode(state, world, f, (i) => { a[i] -= down ? (f.paper ? 0.03 : 0.08) : 0.02; if (c) c[i] *= 1 - f.sup; }); }
    else if (f.role === 'hotline' && down) { const a = arr('asc', 0); eachNode(state, world, f, (i) => { a[i] -= 0.04; }); }
    else if (f.role === 'care' && (down || bad)) { const c = arr('beds', 1); eachNode(state, world, f, (i) => { c[i] *= f.paper ? 0.88 : 0.7; }); }
  }
  for (const inc of info.inc) if (inc.st !== 2 && inc.kind === 'ransomware') {
    const c = arr('beds', 1), k = 1 - clamp((inc.st === 1 ? 0.15 : 0.35) * inc.sev, 0, 0.8);
    if (inc.node >= 0) c[inc.node] *= k; else eachNode(state, world, null, (i) => { c[i] *= k; });
  }
  let any = info.harm.attrition > 0.001;
  for (let i = 0; i < n && !any; i++) if (b[i] > 0.02) any = true;
  if (any) { const c = arr('beds', 1), a = info.harm.attrition; for (let i = 0; i < n; i++) c[i] *= (1 - 0.25 * b[i]) * (1 - a); }   // crowding by the worried well + attrition
}

// ------------------------------------------------------------------------------------------------ actions
const P = (name, type) => ({ name, type });
export const INFO_ACTIONS = [
  { id: 'info.verify', cat: 'info', params: [P('feed', 'feed')] },
  { id: 'info.contain', cat: 'info', params: [P('feed', 'feed')] },
  { id: 'info.restore', cat: 'info', params: [P('feed', 'feed')] },
  { id: 'info.downtime', cat: 'info', params: [P('feed', 'feed')] },
  { id: 'info.quarantine', cat: 'info', params: [P('feed', 'feed')] },
  { id: 'info.counter', cat: 'info', params: [] },
  { id: 'info.prebunk', cat: 'info', params: [] },
  { id: 'info.takedown', cat: 'info', params: [] },
  { id: 'info.rebut', cat: 'info', params: [P('incident', 'incident')] },
  { id: 'info.statement', cat: 'info', params: [P('stance', 'stance')] },
];
const fd = (s, a) => (s.info ? s.info.feeds.find((f) => f.id === a.feed) : null);
const feedAct = (event, funds, pc, extra) => ({
  check: (s, w, a) => { const f = fd(s, a); return !f ? R('bad_params') : extra ? extra(s, f) : null; },
  cost: () => ({ funds, pc }),
  run: (s, w, a) => { integrity(s, w, a.feed, event); },
});
export const INFO_HANDLERS = {
  // out-of-band verification: phone the laboratories and hospitals, compare against paper line lists. Slow, and only
  // VERIFY_SLOTS can run at once, but it is the only thing that tells a true record from a fabricated one.
  'info.verify': feedAct('verify', 1, 1, (s, f) => (f.verify >= 0 ? R('already_set') : s.info.feeds.filter((q) => q.verify >= 0).length >= VERIFY_SLOTS ? R('verify_busy') : null)),
  'info.contain': feedAct('contain', 2, 1, (s, f) => (f.as !== 3 && !s.info.inc.some((q) => q.feed === f.id && q.st === 0 && q.seen) ? R('nothing_to_contain') : null)),
  'info.restore': feedAct('restore', 4, 1, (s, f) => (f.as <= 1 && f.out < 0 && !f.held && !f.paper ? R('not_verified') : null)),
  'info.downtime': feedAct('downtime', 1, 0, (s, f) => (f.paper ? R('already_set') : null)),
  'info.quarantine': feedAct('hold', 0, 2, (s, f) => (f.held ? R('already_set') : null)),
  'info.counter': { check: () => null, cost: () => ({ funds: 2, pc: 1 }), run: (s, w) => { narrative(s, w, 'counter', 2, -1); } },
  'info.prebunk': { check: (s) => (s.info.nar.prebunk >= 0.9 ? R('already_set') : null), cost: () => ({ funds: 3, pc: 1 }), run: (s, w) => { narrative(s, w, 'prebunk', 2, -1); } },
  'info.takedown': { check: (s) => (s.info.nar.amp <= 1.01 && !s.info.inc.some((q) => q.kind === 'botnet' && q.st !== 2) ? R('nothing_to_contain') : s.info.nar.td.length >= 3 ? R('verify_busy') : null), cost: () => ({ funds: 0, pc: 3 }),
    run: (s, w) => { narrative(s, w, 'takedown', 2, -1); for (const q of s.info.inc) if (q.kind === 'botnet' && q.st === 0) { q.st = 1; q.seen = 1; q.until = Math.min(q.until, s.day + TAKEDOWN_LAG); } } },
  'info.rebut': {
    check: (s, w, a) => { const q = s.info.inc.find((x) => x.id === a.incident); return !q || !q.seen || q.st !== 0 || !['deepfake', 'site_hijack', 'data_leak'].includes(q.kind) ? R('bad_params') : null; },
    cost: () => ({ funds: 0, pc: 2 }),
    run: (s, w, a) => { const q = s.info.inc.find((x) => x.id === a.incident); q.st = 1; q.until = Math.min(q.until, s.day + 3); narrative(s, w, 'counter', 1, -1); },
  },
  'info.statement': { check: (s, w, a) => (STATEMENT_STANCES.includes(a.stance) && (a.conf === undefined || (typeof a.conf === 'number' && a.conf >= 50 && a.conf <= 100)) ? null : R('bad_params')), cost: () => ({ funds: 0, pc: 1 }),
    run: (s, w, a) => { statement(s, w, a.stance, a.conf); } },   // conf: optional 50–100 (%), default 75
};
export function infoOptions(state, type) {
  const info = state.info; if (!info) return null;
  if (type === 'feed') return info.feeds.map((f) => ({ value: f.id, labelKey: 'sim.info.feed.' + (FEED_DEFAULT_ROLE[f.id] ? f.id : 'other'), id: f.id, role: f.role }));
  if (type === 'incident') return info.inc.filter((q) => q.seen && q.st !== 2).map((q) => ({ value: q.id, labelKey: 'sim.info.incident.' + q.kind, kind: q.kind }));
  if (type === 'stance') return STATEMENT_STANCES.map((v) => ({ value: v, labelKey: 'sim.info.stance.' + v }));
  return null;
}

// ------------------------------------------------------------------------------------------------ view / summary
/** What the player may know: outages and announced incidents are visible, integrity only once verified. */
export function infoView(state) {
  const info = state.info; if (!info) return null;
  return {
    feeds: info.feeds.map((f) => ({ id: f.id, role: f.role, status: ASSESSED[f.as], verifiedDay: f.as ? f.seen : null, outage: f.out >= 0, outageUntil: f.out >= 0 ? f.out : null,
      verifying: f.verify >= 0, verifyDue: f.verify >= 0 ? f.verify : null, downtime: !!f.paper, quarantined: !!f.held })),
    incidents: info.inc.filter((q) => q.seen).map((q) => ({ id: q.id, kind: q.kind, labelKey: 'sim.info.incident.' + q.kind, node: q.node, feed: q.feed, start: q.start, until: q.st === 2 ? q.until : null, status: ['active', 'contained', 'resolved'][q.st] })),
    narrative: { belief: info.nar.b.map((x) => +x.toFixed(3)), mean: +(info.nar.mean || 0).toFixed(3), max: +(info.nar.max || 0).toFixed(3), counter: +info.nar.counter.toFixed(2), prebunk: +info.nar.prebunk.toFixed(2), takedownsPending: info.nar.td.length, blame: !!info.nar.blame },
    harm: { deaths: info.harm.deaths, visits: info.harm.visits, stockout: +info.harm.stock.toFixed(1), violence: info.harm.violence, attrition: +info.harm.attrition.toFixed(3) },
    purged: info.purged, verifySlots: VERIFY_SLOTS - info.feeds.filter((f) => f.verify >= 0).length,
  };
}
/** The truth, for the after-action review. */
export function infoSummary(state) {
  const info = state.info; if (!info) return null;
  const real = !state.path.absent && state.main.tot.cum > 0;
  // quadratic (Brier) scoring of confirm / deny: score = 1 − (outcome − conf)², so 0.75 for a coin-flip claim either way,
  // 1 for a certain claim that was right and 0 for a certain claim that was wrong
  const st = info.st.map((s) => { const correct = s.stance === 'confirm' ? !!s.real : s.stance === 'deny' ? !s.real : null;
    return { day: s.day, stance: s.stance, conf: s.conf, correct, score: correct === null ? null : Math.round((1 - Math.pow((correct ? 1 : 0) - s.conf, 2)) * 1000) / 1000 }; });
  const scored = st.filter((x) => x.score !== null), popM = info.popM || 0, pm = (x) => (popM > 0 ? Math.round(x / popM * 100) / 100 : null);
  return {
    pathogenPresent: real, phantom: info.phantom,
    fabricated: info.fabTot, purged: info.purged, stillInCounts: info.fab.reduce((a, x) => a + x, 0),
    feeds: info.feeds.map((f) => ({ id: f.id, role: f.role, status: INFO_STATUS[f.st], assessed: ASSESSED[f.as], assessedCorrectly: f.as === f.st + 1 })),
    incidents: info.inc.map((q) => ({ id: q.id, kind: q.kind, start: q.start, end: q.until, seen: !!q.seen, status: ['active', 'contained', 'resolved'][q.st] })),
    narrative: { peak: +info.nar.peak.toFixed(3), final: +(info.nar.mean || 0).toFixed(3) },
    harm: { ...info.harm, stock: +info.harm.stock.toFixed(1), attrition: +info.harm.attrition.toFixed(3) },
    statements: st, calibration: scored.length ? Math.round(scored.reduce((a, x) => a + x.score, 0) / scored.length * 100) : null,
    popM: Math.round(popM * 1000) / 1000, population: Math.round(popM * 1e6),   // the people the narrative could reach: the home country, or the world
    harmPerMillion: { deaths: pm(info.harm.deaths), visits: pm(info.harm.visits), violence: pm(info.harm.violence) },
  };
}
