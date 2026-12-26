// Campaign handoff (since round 5): an outbreak that was played abroad arrives at another country's border. `exportHandoff`
// condenses a running or finished game into a small, plain, validated object; `createGame(world, { handoff })` starts the
// next game from it: the world continues from the summary and the agent enters by the described route.
import { rngSeed, rnd, rndPoisson } from './rng.js';
import { wcache } from './worldcache.js';
import { calDate, emit, logT, countryParam } from './util.js';
import { validateScenarioDef } from './defs.js';
import { SCENARIOS } from './scenarios.js';
import { resolveNode } from './process.js';

export const HANDOFF_FORMAT = 'mystic-handoff';
export const HANDOFF_VERSION = 1;
export const ROUTE_KINDS = Object.freeze(['air', 'sea', 'fishing', 'coldchain', 'product', 'mixed']);
export const ENTRY_KINDS = Object.freeze(['airport', 'seaport', 'fishing', 'coldchain']);
const ROUTE_WEIGHTS = { air: { airport: 0.9, seaport: 0.08, fishing: 0.02, coldchain: 0 }, sea: { airport: 0, seaport: 0.7, fishing: 0.3, coldchain: 0 }, fishing: { airport: 0, seaport: 0.15, fishing: 0.85, coldchain: 0 },
  coldchain: { airport: 0.1, seaport: 0.3, fishing: 0, coldchain: 0.6 }, product: { airport: 0.15, seaport: 0.45, fishing: 0, coldchain: 0.4 }, mixed: { airport: 0.5, seaport: 0.25, fishing: 0.1, coldchain: 0.15 } };
export const UNKNOWNS = Object.freeze(['agent', 'r0', 'incubation', 'cfr', 'routes', 'diagnostic', 'vaccine', 'treatment', 'reservoir', 'iatrogenic']);
const SUMMARY_FIELDS = ['cum', 'E', 'I', 'H', 'R', 'D', 'rc', 'rd', 'V', 'r7', 'd7', 't7'];     // per-country row layout
const BAD = new Set(['__proto__', 'constructor', 'prototype']);
const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const isNum = (x) => typeof x === 'number' && Number.isFinite(x);
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const r3 = (x) => Math.round(x * 1000) / 1000;
const isoOf = (d) => String(d.year).padStart(4, '0') + '-' + String(d.month).padStart(2, '0') + '-' + String(d.dom).padStart(2, '0');
const FLAG_RE = /^[a-z][A-Za-z0-9_.-]{0,47}$/, ID_RE = /^[A-Za-z][A-Za-z0-9_.-]{0,39}$/, DEF_KEYS = ['difficulty', 'novel', 'tags', 'r0', 'latent', 'incub', 'infectious', 'serial', 'presym', 'asymp', 'hosp', 'hospDays', 'ifr', 'ifrPoor',
  'ageSkew', 'disp', 'season', 'waning', 'routes', 'noso', 'spill', 'susc', 'mut', 'counter', 'catDeaths', 'deathRef', 'processes', 'reportLag', 'id', 'nameKey', 'descKey', 'agentKey', 'originKey', 'syndromeKey', 'strategyKey', 'catK'];

/** Move a process list to a new day zero, drop what is over, and fold sub-national node ids into their country. */
function rebase(procs, day, fold, prevOf) {
  const node = (x) => (typeof x === 'string' ? fold(x) : isObj(x) ? { ...x, id: fold(x.id) } : x), out = [];
  procs.forEach((p, k) => {
    const q = JSON.parse(JSON.stringify(p));
    if (q.nodes) q.nodes = q.nodes.map(node);
    if (q.kind === 'point') { q.releases = q.releases.filter((r) => r.day + (r.days || 1) > day).map((r) => ({ ...r, day: r.day - day, ...(r.node ? { node: fold(r.node) } : {}) })); if (!q.releases.length) return; }
    else if (q.kind === 'vehicle') { if (q.end <= day) return; q.start -= day; q.end -= day; }
    else if (q.kind === 'mimic') { if (q.waves) q.waves = q.waves.filter((x) => x.day + (x.days || 1) > day).map((x) => ({ ...x, day: x.day - day })); }
    else { if (q.until !== undefined) { if (q.until <= day) return; q.until -= day; } if (q.from !== undefined) q.from = Math.max(-400, q.from - day); }
    if (q.kind === 'reservoir') {                        // carry today's prevalence; sub-national herds merge into their country
      const acc = new Map();
      for (const [id, w, pv] of prevOf(k)) { const f = fold(id), a = acc.get(f) || { w: 0, pw: 0 }; a.w += w; a.pw += w * pv; acc.set(f, a); }
      q.nodes = [...acc.keys()].sort().map((id) => ({ id, w: r3(acc.get(id).w) }));
      q.prev0 = Object.fromEntries(q.nodes.map((x) => [x.id, Math.round(acc.get(x.id).pw / acc.get(x.id).w * 1e5) / 1e5]));
    }
    out.push(q);
  });
  return out;
}

/**
 * Condense `state` into a handoff. `opts`:
 *   target      id of the country that will play next (default 'TWN'): used to size the expected importations
 *   route       'air'|'sea'|'fishing'|'coldchain'|'mixed' or { kind, weights: {airport, seaport, fishing, coldchain} }
 *   seeds       { arrivals?, mean?, k?, max?, window?: [from, to] } overrides of the derived importation pattern
 *   quality     0..1 information quality (default: derived from what the exporting game established and how openly)
 *   flags       extra numeric flags to carry, { name: number }; story flags of the game's `flagPrefix` are carried automatically
 */
export function exportHandoff(state, world, opts = {}) {
  const m = state.main, sc = state.path, wc = wcache(world), n = wc.n, kn = state.know;
  const homeOf = (i) => world.countries[i].parent || world.countries[i].id;
  const rows = Object.create(null), totals = { cum: 0, active: 0, dead: 0, rep: 0, repD: 0 };
  let affected = 0;
  for (let i = 0; i < n; i++) {
    let e = 0, inf = 0; for (let k = 0; k < m.E.length; k++) { e += m.E[k][i]; inf += m.I[k][i]; }
    if (!(m.cum[i] > 0 || m.rc[i] > 0 || m.V[i] > 0)) continue;
    const id = homeOf(i), row = rows[id] || (rows[id] = new Array(SUMMARY_FIELDS.length).fill(0));
    const v = [m.cum[i], e, inf, m.H[i] + m.Hd[i], m.R[i], m.D[i], m.rc[i], m.rd[i], m.V[i], m.r7[i], m.d7[i], m.t7[i]];
    for (let k = 0; k < v.length; k++) row[k] += v[k];
    totals.cum += m.cum[i]; totals.active += e + inf; totals.dead += m.D[i]; totals.rep += m.rc[i]; totals.repD += m.rd[i];
  }
  const ids = Object.keys(rows).sort((a, b) => rows[b][0] - rows[a][0] || (a < b ? -1 : 1)).slice(0, 320), countries = {};
  for (const id of ids) { countries[id] = rows[id].map((x, k) => (k >= 9 ? r3(x) : Math.round(x))); if (rows[id][0] > 0) affected++; }
  // expected infected travellers a day towards the target, on today's prevalence and links
  const target = typeof opts.target === 'string' ? opts.target : 'TWN';
  let lam = 0;
  if (has(world.byId, target)) {
    const t = world.byId[target];
    for (let i = 0; i < n; i++) {
      if (i === t) continue;
      let act = 0; for (let k = 0; k < m.E.length; k++) act += m.E[k][i] + m.I[k][i];
      if (!(act > 0)) continue;
      for (const lk of [wc.air[i], wc.land[i]]) for (let a = 0; a < lk.length; a += 2) if (lk[a] === t) lam += lk[a + 1] * act / wc.pop[i];
    }
  }
  const o = isObj(opts.seeds) ? opts.seeds : {};
  const win = Array.isArray(o.window) && o.window.length === 2 ? [Math.round(o.window[0]), Math.round(o.window[1])] : [2, 16];
  const span = Math.max(1, win[1] - win[0] + 1);
  const arrivals = Math.round(clamp(o.arrivals ?? Math.round(lam * span) + 1, 1, 24));
  const fixed = Array.isArray(o.fixed) ? o.fixed.filter((x) => isObj(x) && typeof (x.node ?? x.county) === 'string' && x.n >= 1).slice(0, 24).map((x) => ({ node: x.node ?? x.county, n: Math.round(clamp(x.n, 1, 5000)), ...(isNum(x.day) ? { day: Math.round(clamp(x.day, 0, 365)) } : {}) })) : [];
  const seeds = { arrivals: fixed.length || arrivals, mean: r3(clamp(o.mean ?? Math.max(1, lam * span / arrivals), 1, 500)), k: r3(clamp(o.k ?? (sc.disp > 0 ? sc.disp : 0.5), 0.05, 10)), max: Math.round(clamp(o.max ?? 60, 1, 5000)), window: [clamp(win[0], 0, 365), clamp(Math.max(win[0], win[1]), 0, 365)],
    jitter: Math.round(clamp(o.jitter ?? 2, 0, 30)), ...(fixed.length ? { fixed } : {}) };
  const hasRsv = !!(sc.processes && sc.processes.some((p) => p.kind === 'reservoir'));
  const rk = typeof opts.route === 'string' ? opts.route : isObj(opts.route) && typeof opts.route.kind === 'string' ? opts.route.kind : hasRsv ? 'coldchain' : 'air';
  const kind = ROUTE_KINDS.includes(rk) ? rk : 'air', weights = { ...ROUTE_WEIGHTS[kind] };
  if (isObj(opts.route) && isObj(opts.route.weights)) for (const k of ENTRY_KINDS) if (isNum(opts.route.weights[k]) && opts.route.weights[k] >= 0) weights[k] = opts.route.weights[k];
  let ws = 0; for (const k of ENTRY_KINDS) ws += weights[k];
  for (const k of ENTRY_KINDS) weights[k] = ws > 0 ? r3(weights[k] / ws) : ROUTE_WEIGHTS.air[k];
  const detected = state.detect.detectDay >= 0, oc = world.countries[m.origin];
  const quality = isNum(opts.quality) ? clamp(opts.quality, 0, 1) : clamp((detected ? 0.3 : 0.05) + (m.dx ? 0.2 : 0) + (kn.identified ? 0.1 : 0) + 0.15 * (state.meters.cred ?? 0.5) + 0.15 * (kn.routes || 0) + 0.1 * ((oc && oc.transp) ?? 0.6), 0, 1);
  const known = { identified: !!kn.identified, dx: !!m.dx, vaccine: !!m.vax.ready, treatment: !!m.tx.ready, r0: r3(kn.r0 || 0), incubation: r3(kn.inc || 0), cfr: r3(kn.cfr || 0), routes: r3(kn.routes || 0) };
  const unknown = [];
  if (!known.identified) unknown.push('agent');
  for (const k of ['r0', 'incubation', 'cfr', 'routes']) if (known[k] < 0.5) unknown.push(k);
  if (!known.dx) unknown.push('diagnostic'); if (!known.vaccine) unknown.push('vaccine'); if (!known.treatment) unknown.push('treatment');
  if (hasRsv && !(state.rsv && state.rsv.found >= 0)) unknown.push('reservoir');
  if (hasRsv && sc.processes.some((p) => p.iatrogenic > 0) && !(state.rsv && state.rsv.iatro > 0)) unknown.push('iatrogenic');
  const flags = {}, pre = state.flagPrefix ? state.flagPrefix + '.' : null;
  for (const k of Object.keys(state.flags).sort()) if (((pre && k.startsWith(pre)) || k.startsWith('rsv.') || k.startsWith('gov.')) && FLAG_RE.test(k) && Object.keys(flags).length < 96) flags[k] = state.flags[k];
  if (isObj(opts.flags)) for (const k of Object.keys(opts.flags)) if (FLAG_RE.test(k) && isNum(opts.flags[k]) && Object.keys(flags).length < 120) flags[k] = opts.flags[k];
  let def = null;
  if (sc.custom || !has(SCENARIOS, sc.id)) {
    def = {}; for (const k of DEF_KEYS) if (sc[k] !== undefined) def[k] = JSON.parse(JSON.stringify(sc[k]));
    def.origins = [[homeOf(m.origin), null]]; def.seedInf = 0; def.preDays = 0;
    const home = new Set(); for (let i = 0; i < n; i++) if (world.countries[i].parent) home.add(world.countries[i].id);
    if (def.processes) {
      // [node id, weight, prevalence] in the engine's own node order (process.js nodesOf: by resolved node, ascending index)
      const prevOf = (k) => {
        const acc = new Map(), st = m.proc ? m.proc[k] : null;
        for (const x of sc.processes[k].nodes || ['origin']) { const id = typeof x === 'string' ? x : x.id, i = id === 'origin' ? m.origin : resolveNode(world, id, x.city); if (i >= 0) acc.set(i, (acc.get(i) || 0) + (typeof x === 'string' ? 1 : x.w ?? 1)); }
        return [...acc.entries()].sort((a, b) => a[0] - b[0]).map(([i, w], q) => [world.countries[i].id, w, st && st.p ? st.p[q] || 0 : 0]);
      };
      def.processes = rebase(sc.processes, state.day, (id) => (id === 'origin' ? homeOf(m.origin) : home.has(id) ? world.countries[world.byId[id]].parent : id), prevOf);
      if (!def.processes.length) delete def.processes;
    }
  }
  return {
    format: HANDOFF_FORMAT, version: HANDOFF_VERSION, seed: String(state.config.seed).slice(0, 64), from: homeOf(state.nat ? world.byId[state.nat.home] ?? m.origin : m.origin), origin: homeOf(m.origin),
    day: state.day, dateISO: isoOf(calDate(state.config.startISO, state.day)),
    pathogen: { scenarioId: sc.id, def, known, unknown },
    world: { fields: SUMMARY_FIELDS.slice(), countries, totals: Object.fromEntries(Object.keys(totals).map((k) => [k, Math.round(totals[k])])), affected },
    route: { kind, weights }, seeds, info: { quality: r3(quality), detected, importsPerDay: r3(lam) },
    reservoir: state.rsv ? { levers: Object.fromEntries(['test', 'cull', 'move', 'advise', 'ban', 'iatro', 'vax'].map((k) => [k, state.rsv[k]])), found: state.rsv.found >= 0 } : null,
    flags, ending: state.ended ? String(state.ended.endingId).slice(0, 64) : null,
  };
}

/** Strict validation of an untrusted handoff. Returns { ok, errors, handoff } with a clean copy; never executes anything. */
export function validateHandoff(h) {
  const e = [], F = (m) => { e.push(m); return { ok: false, errors: e }; };
  let size = 0; try { size = JSON.stringify(h).length; } catch { return F('handoff is not plain data'); }
  if (!isObj(h) || h.format !== HANDOFF_FORMAT || h.version !== HANDOFF_VERSION) return F('handoff: unknown format or version');
  if (size > 400000) return F('handoff too large');
  const walk = (v, d) => { if (d > 10) return false; if (v === null || ['string', 'boolean'].includes(typeof v)) return true; if (typeof v === 'number') return Number.isFinite(v); if (Array.isArray(v)) return v.every((x) => walk(x, d + 1)); if (isObj(v)) return Object.keys(v).every((k) => !BAD.has(k) && walk(v[k], d + 1)); return false; };
  if (!walk(h, 0)) return F('handoff: forbidden key or value');
  if (typeof h.seed !== 'string' || h.seed.length > 64) e.push('seed');
  for (const k of ['from', 'origin']) if (typeof h[k] !== 'string' || !ID_RE.test(h[k])) e.push(k);
  if (!Number.isInteger(h.day) || h.day < 0 || h.day > 6000) e.push('day');
  if (typeof h.dateISO !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(h.dateISO)) e.push('dateISO');
  const p = h.pathogen, out = { format: HANDOFF_FORMAT, version: HANDOFF_VERSION, seed: h.seed, from: h.from, origin: h.origin, day: h.day, dateISO: h.dateISO };
  if (!isObj(p) || typeof p.scenarioId !== 'string' || !ID_RE.test(p.scenarioId) || !isObj(p.known) || !Array.isArray(p.unknown)) return F('pathogen');
  let def = null;
  if (p.def !== null && p.def !== undefined) { const r = validateScenarioDef(p.def, rngSeed('handoff', 'check')); if (!r.ok) return F('pathogen.def: ' + r.errors.slice(0, 3).join('; ')); def = JSON.parse(JSON.stringify(p.def)); }
  else if (!has(SCENARIOS, p.scenarioId)) e.push('pathogen.scenarioId is not a stock scenario and no def was given');
  const known = {};
  for (const k of ['identified', 'dx', 'vaccine', 'treatment']) known[k] = p.known[k] === true;
  for (const k of ['r0', 'incubation', 'cfr', 'routes']) { if (!isNum(p.known[k]) || p.known[k] < 0 || p.known[k] > 1) e.push('pathogen.known.' + k); known[k] = p.known[k]; }
  if (p.unknown.length > UNKNOWNS.length || !p.unknown.every((x) => UNKNOWNS.includes(x))) e.push('pathogen.unknown');
  out.pathogen = { scenarioId: p.scenarioId, def, known, unknown: [...new Set(p.unknown)] };
  const w = h.world;
  if (!isObj(w) || !isObj(w.countries) || Object.keys(w.countries).length > 320 || !isObj(w.totals)) return F('world');
  const countries = {};
  for (const id of Object.keys(w.countries)) {
    const row = w.countries[id];
    if (!ID_RE.test(id) || !Array.isArray(row) || row.length !== SUMMARY_FIELDS.length || !row.every((x) => isNum(x) && x >= 0 && x <= 2e10)) { e.push('world.countries.' + id.slice(0, 20)); continue; }
    countries[id] = row.slice();
  }
  const totals = {}; for (const k of ['cum', 'active', 'dead', 'rep', 'repD']) { if (!isNum(w.totals[k]) || w.totals[k] < 0) e.push('world.totals.' + k); totals[k] = w.totals[k]; }
  out.world = { fields: SUMMARY_FIELDS.slice(), countries, totals, affected: Number.isInteger(w.affected) && w.affected >= 0 ? w.affected : Object.keys(countries).length };
  const r = h.route;
  if (!isObj(r) || !ROUTE_KINDS.includes(r.kind) || !isObj(r.weights) || !ENTRY_KINDS.every((k) => isNum(r.weights[k]) && r.weights[k] >= 0 && r.weights[k] <= 1)) e.push('route');
  else out.route = { kind: r.kind, weights: Object.fromEntries(ENTRY_KINDS.map((k) => [k, r.weights[k]])) };
  const s = h.seeds;
  if (!isObj(s) || !Number.isInteger(s.arrivals) || s.arrivals < 1 || s.arrivals > 24 || !isNum(s.mean) || s.mean < 1 || s.mean > 500 || !isNum(s.k) || s.k < 0.05 || s.k > 10 || !Number.isInteger(s.max) || s.max < 1 || s.max > 5000
    || !Array.isArray(s.window) || s.window.length !== 2 || !s.window.every((x) => Number.isInteger(x) && x >= 0 && x <= 365) || s.window[1] < s.window[0]) e.push('seeds');
  else {
    out.seeds = { arrivals: s.arrivals, mean: s.mean, k: s.k, max: s.max, window: s.window.slice(), jitter: Number.isInteger(s.jitter) && s.jitter >= 0 && s.jitter <= 30 ? s.jitter : 2 };
    if (s.fixed !== undefined) {
      if (!Array.isArray(s.fixed) || s.fixed.length < 1 || s.fixed.length > 24 || !s.fixed.every((x) => isObj(x) && typeof x.node === 'string' && ID_RE.test(x.node) && Number.isInteger(x.n) && x.n >= 1 && x.n <= 5000 && (x.day === undefined || (Number.isInteger(x.day) && x.day >= 0 && x.day <= 365)))) e.push('seeds.fixed');
      else out.seeds.fixed = s.fixed.map((x) => ({ node: x.node, n: x.n, ...(x.day !== undefined ? { day: x.day } : {}) }));
    }
  }
  const inf = h.info;
  if (!isObj(inf) || !isNum(inf.quality) || inf.quality < 0 || inf.quality > 1 || typeof inf.detected !== 'boolean') e.push('info');
  else out.info = { quality: inf.quality, detected: inf.detected, importsPerDay: isNum(inf.importsPerDay) && inf.importsPerDay >= 0 ? inf.importsPerDay : 0 };
  out.reservoir = null;
  if (h.reservoir !== null && h.reservoir !== undefined) {
    const lv = h.reservoir.levers;
    if (!isObj(h.reservoir) || !isObj(lv) || !['test', 'cull', 'move', 'advise', 'ban', 'iatro', 'vax'].every((k) => Number.isInteger(lv[k]) && lv[k] >= 0 && lv[k] <= 3)) e.push('reservoir');
    else out.reservoir = { levers: { ...lv }, found: h.reservoir.found === true };
  }
  out.flags = {};
  if (h.flags !== undefined) {
    if (!isObj(h.flags) || Object.keys(h.flags).length > 120) e.push('flags');
    else for (const k of Object.keys(h.flags)) { if (!FLAG_RE.test(k) || !isNum(h.flags[k])) { e.push('flags.' + k.slice(0, 20)); break; } out.flags[k] = h.flags[k]; }
  }
  out.ending = typeof h.ending === 'string' && ID_RE.test(h.ending) ? h.ending : null;
  return e.length ? { ok: false, errors: e.map((x) => 'handoff: ' + x) } : { ok: true, errors: [], handoff: out };
}

/**
 * Plan the arrivals at the receiving country: deterministic by (game seed, handoff).
 * Returns [{ day, node (id), ci, port, kind, n, caught, leak }] — `caught` arrivals are found at entry (isolated, reported),
 * `leak` is what still seeds transmission. Entry points come from `world.national.ports` / `venues` (kind by route).
 */
export function planArrivals(h, world, seed, homeNodes) {
  const rng = rngSeed(String(seed) + '|' + h.seed + '|' + h.day + '|' + h.from, 'handoff');
  const nat = world.national || {}, ports = nat.ports || [], venues = nat.venues || [];
  const byKind = (k) => { const a = ports.filter((p) => p.kind === k); if (a.length || k !== 'coldchain') return a; const v = venues.filter((x) => x.kind === 'coldchain' || x.kind === 'market'); return v.length ? v : ports.filter((p) => p.kind === 'seaport'); };
  let big = homeNodes[0]; for (const i of homeNodes) if (world.countries[i].pop > world.countries[big].pop) big = i;
  const pDetect = clamp((0.08 + 0.75 * h.info.quality) * (h.pathogen.known.dx ? 1 : 0.55), 0, 0.95);
  const out = [], s = h.seeds, span = s.window[1] - s.window[0] + 1;
  for (const f of s.fixed || []) {                       // the pack named the places and sizes: only the day wobbles
    const ci = has(world.byId, f.node) && homeNodes.includes(world.byId[f.node]) ? world.byId[f.node] : big;
    const base = f.day !== undefined ? f.day : s.window[0] + Math.floor(rnd(rng) * span);
    const day = Math.max(0, base + Math.round((rnd(rng) * 2 - 1) * s.jitter));
    let kind = ENTRY_KINDS[0], port = null, bw = -1;
    for (const k of ENTRY_KINDS) if (h.route.weights[k] > bw) { bw = h.route.weights[k]; kind = k; }
    const here = ports.filter((p) => p.ci === ci).sort((x, y) => h.route.weights[y.kind] - h.route.weights[x.kind] || (y.arrivals || 0) - (x.arrivals || 0))[0];
    if (here && ENTRY_KINDS.includes(here.kind)) { kind = here.kind; port = here.id || null; }
    const caught = rnd(rng) < pDetect ? 1 : 0;
    out.push({ day, node: world.countries[ci].id, ci, port, kind, n: f.n, caught, leak: caught ? Math.floor(f.n * 0.15) : f.n });
  }
  for (let a = 0; a < (s.fixed ? 0 : s.arrivals); a++) {
    const day = s.window[0] + Math.floor(rnd(rng) * span);
    let u = rnd(rng), kind = ENTRY_KINDS[0];
    for (const k of ENTRY_KINDS) { kind = k; u -= h.route.weights[k]; if (u < 0) break; }
    let list = byKind(kind); if (!list.length) list = ports;
    let ci = big, port = null;
    if (list.length) {
      let tot = 0; for (const p of list) tot += p.arrivals > 0 ? p.arrivals : 1;
      let v = rnd(rng) * tot, pick = list[list.length - 1];
      for (const p of list) { v -= p.arrivals > 0 ? p.arrivals : 1; if (v < 0) { pick = p; break; } }
      if (Number.isInteger(pick.ci) && homeNodes.includes(pick.ci)) { ci = pick.ci; port = pick.id || null; }
    } else rnd(rng);
    const mult = s.k >= 2 ? 0.75 + 0.5 * rnd(rng) : -Math.log(1 - rnd(rng) * 0.999);     // low k: most introductions are small, a few are large
    const n = Math.round(clamp(1 + rndPoisson(rng, Math.max(0, s.mean - 1) * mult), 1, s.max));
    const caught = rnd(rng) < pDetect ? 1 : 0;
    out.push({ day, node: world.countries[ci].id, ci, port, kind, n, caught, leak: caught ? Math.floor(n * 0.15) : n });
  }
  return out.sort((x, y) => x.day - y.day || x.ci - y.ci);
}

/** Initialise a freshly created core from the handoff's world summary (foreign nodes only). */
export function seedWorldFrom(h, core, world, isHome) {
  const rows = h.world.countries;
  for (const id of Object.keys(rows)) {
    if (!has(world.byId, id)) continue;
    const i = world.byId[id]; if (isHome(i)) continue;
    const [cum, e, inf, hosp, rec, dead, rc, rd, vax, r7, d7, t7] = rows[id];
    const room = Math.max(0, core.S[i] - core.NS[i]);
    let need = e + inf + hosp + rec + dead + vax, f = need > room ? room / need : 1;      // never more people than the country has
    const E = Math.floor(e * f), I = Math.floor(inf * f), H = Math.floor(hosp * f), R = Math.floor(rec * f), D = Math.floor(dead * f), V = Math.floor(vax * f);
    core.S[i] -= E + I + H + R + D + V;
    core.E[0][i] += E; core.I[0][i] += I; core.H[i] += H; core.R[i] += R; core.D[i] += D; core.V[i] += V; core.vax.doses[i] += V;
    const c = Math.max(Math.floor(cum * f), E + I + H + R + D); core.cum[i] += c; core.C[0][i] += c; core.strains[0].tot += c;
    core.rc[i] += Math.min(rc, c); core.rd[i] += Math.min(rd, D); core.r7[i] = r7; core.r21[i] = r7; core.d7[i] = d7; core.t7[i] = t7;
    if (rc > 0) core.det[i] = 0;
  }
  if (h.info.detected) core.detDay = 0;
  if (h.pathogen.known.dx) core.dx = 1;
}

const band = (q) => (q >= 0.66 ? 'high' : q >= 0.33 ? 'mid' : 'low');

/** Attach the handoff to a new game: what was passed on, the planned arrivals, carried flags and inherited knowledge. */
export function initHandoff(state, world, h, plan) {
  const q = h.info.quality, kn = state.know, k = h.pathogen.known;
  state.handoff = { from: h.from, origin: h.origin, day: h.day, dateISO: h.dateISO, sourceSeed: h.seed, route: h.route, quality: q, detected: h.info.detected ? 1 : 0, known: { ...k }, unknown: h.pathogen.unknown.slice(),
    totals: { ...h.world.totals }, affected: h.world.affected, arrivals: (plan || []).map((a) => ({ day: a.day, ci: a.ci, port: a.port, kind: a.kind, n: a.n, caught: a.caught, leak: a.leak })), next: 0, caught: 0, missed: 0, ending: h.ending };
  kn.r0 = Math.min(1, k.r0 * q); kn.inc = Math.min(1, k.incubation * q); kn.cfr = Math.min(1, k.cfr * q); kn.routes = Math.min(0.59, k.routes * q);   // route knowledge is confirmed locally
  if (k.identified && q >= 0.4) kn.idProg = 0.9;
  const f = state.flags;
  for (const key of Object.keys(h.flags)) f['ho.' + key] = h.flags[key];
  f['ho.active'] = 1; f['ho.day'] = h.day; f['ho.quality'] = Math.round(q * 100); f['ho.route.' + h.route.kind] = 1; f['ho.detected'] = h.info.detected ? 1 : 0;
  for (const u of h.pathogen.unknown) f['ho.unknown.' + u] = 1;
  if (state.nat) emit(state, { type: 'alert', key: 'sim.ho.news.briefing', params: { from: countryParam(world, world.byId[h.from] ?? state.main.origin), cases: Math.round(h.world.totals.rep), deaths: Math.round(h.world.totals.repD), countries: h.world.affected, quality: '@sim.ho.quality.' + band(q) }, sev: 'critical', ho: 1 });
}

/** Daily: arrivals found at the border become reported imported cases; the others stay silent. */
export function stepHandoff(state, world) {
  const ho = state.handoff, m = state.main;
  while (ho.next < ho.arrivals.length && ho.arrivals[ho.next].day < state.day) {
    const a = ho.arrivals[ho.next++];
    if (!a.caught) { ho.missed++; state.flags['ho.missed'] = ho.missed; continue; }
    const x = a.n - a.leak;
    ho.caught++; state.flags['ho.caught'] = ho.caught;
    m.rc[a.ci] += x; m.tot.rep += x;
    if (m.det[a.ci] < 0) m.det[a.ci] = state.day; if (m.detDay < 0) m.detDay = state.day;
    if (state.nat) state.nat.impRep += x;
    emit(state, { type: 'alert', key: 'sim.ho.news.caught', params: { country: countryParam(world, a.ci), n: a.n, entry: '@sim.ho.entry.' + a.kind }, ci: a.ci, sev: 'warn', pulse: 'alert', ho: 1 });
    logT(state, 'import_caught', { ci: a.ci, n: a.n });
  }
}

/** What the receiving commander is told (never the silent arrivals). */
export function handoffView(state, world) {
  const ho = state.handoff;
  if (!ho) return null;
  return { from: ho.from, origin: ho.origin, sourceDay: ho.day, dateISO: ho.dateISO, route: { kind: ho.route.kind, key: 'sim.ho.route.' + ho.route.kind, weights: { ...ho.route.weights } },
    information: { quality: ho.quality, band: band(ho.quality), key: 'sim.ho.quality.' + band(ho.quality), detectedAbroad: !!ho.detected },
    known: { ...ho.known }, unknown: ho.unknown.map((u) => ({ id: u, key: 'sim.ho.unknown.' + u })), worldAtHandoff: { ...ho.totals, affected: ho.affected },
    intercepted: ho.arrivals.slice(0, ho.next).filter((a) => a.caught).map((a) => ({ day: a.day, node: world.countries[a.ci].id, ci: a.ci, port: a.port, kind: a.kind, n: a.n })), interceptedCount: ho.caught, endingAbroad: ho.ending };
}
/** The whole plan, for the debrief. */
export function handoffSummary(state, world) {
  const ho = state.handoff;
  if (!ho) return null;
  return { from: ho.from, route: ho.route.kind, quality: ho.quality, arrivals: ho.arrivals.map((a) => ({ day: a.day, node: world.countries[a.ci].id, port: a.port, kind: a.kind, n: a.n, caught: !!a.caught })), caught: ho.caught, missed: ho.arrivals.length - ho.arrivals.filter((a) => a.caught).length };
}
