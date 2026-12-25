// Non person-to-person infection processes (since round 2): environmental exposure, point-source releases, common-vehicle
// (product / food-chain / iatrogenic) exposure and animal-reservoir spillover with an amplifier host.
// A scenario lists them in `sc.processes`; they run identically on both world lines (they are facts of nature), except
// that source control achieved by the player (`X.procMul[k]`) only exists on the main line.
// Per-process state lives in `core.proc[k]` (plain JSON). Pure: no DOM, no Date, no Math.random.
import { rndPoisson } from './rng.js';

export const PROCESS_KINDS = ['environmental', 'point', 'vehicle', 'spillover', 'mimic', 'reservoir'];
const TWO_PI = 6.283185307179586;
const NODE_CACHE = new WeakMap();

/** Resolve a node reference (id, optional city/name hint) to an index; understands composed national worlds. -1 = absent. */
export function resolveNode(world, id, hint) {
  if (typeof id !== 'string') return -1;
  if (Object.prototype.hasOwnProperty.call(world.byId, id)) return world.byId[id];
  const nat = world.national;
  if (!nat || nat.home !== id) return -1;
  if (typeof hint === 'string' && hint) {
    const h = hint.toLowerCase();
    for (const ci of nat.nodes) { const nm = world.countries[ci].name; if (nm && typeof nm.en === 'string' && nm.en.toLowerCase().includes(h)) return ci; }
  }
  let best = nat.nodes[0];
  for (const ci of nat.nodes) if (world.countries[ci].pop > world.countries[best].pop) best = ci;
  return best;
}

/** Expand a process's `nodes` spec into [[ci, share], …] (shares sum to 1). Cached per (world, scenario). */
function nodesOf(world, wc, sc, k, origin) {
  let byWorld = NODE_CACHE.get(sc);
  if (!byWorld) { byWorld = new WeakMap(); NODE_CACHE.set(sc, byWorld); }
  let list = byWorld.get(world);
  if (!list) { list = []; byWorld.set(world, list); }
  if (list[k]) return list[k];
  const p = sc.processes[k], out = new Map();
  const add = (ci, w) => { if (ci >= 0 && w > 0) out.set(ci, (out.get(ci) || 0) + w); };
  const spec = Array.isArray(p.nodes) && p.nodes.length ? p.nodes : ['origin'];
  for (const s of spec) {
    if (s === 'origin') { add(origin, 1); continue; }
    if (typeof s === 'string') { add(resolveNode(world, s), 1); continue; }
    if (!s || typeof s !== 'object') continue;
    const base = s.id === 'origin' ? origin : resolveNode(world, s.id, s.city);
    if (s.along) {                                    // distribution chain: the strongest link partners of a hub
      const links = s.along === 'land' ? wc.land[base] : s.along === 'dom' ? (wc.dom ? wc.dom[base] : []) : wc.air[base];
      const part = [];
      if (base >= 0 && links) for (let a = 0; a < links.length; a += 2) part.push([links[a], links[a + 1]]);
      part.sort((x, y) => y[1] - x[1] || x[0] - y[0]);
      const top = part.slice(0, Math.max(1, Math.min(40, s.n || 8)));
      let tot = 0; for (const q of top) tot += q[1];
      for (const q of top) add(q[0], (s.w ?? 1) * q[1] / (tot || 1));
    } else add(base, s.w ?? 1);
  }
  let tot = 0; for (const w of out.values()) tot += w;
  const res = [...out.entries()].sort((a, b) => a[0] - b[0]).map(([ci, w]) => [ci, w / (tot || 1)]);
  list[k] = res;
  return res;
}

export function newProcState(sc) {
  return (sc.processes || []).map((p) => (p.kind === 'reservoir' ? { a: 0, n: 0, sp: 0, iat: 0, first: null, peak: 0 } : { a: p.kind === 'spillover' ? (p.amp0 ?? 0.02) : 0, n: 0 }));
}

function infect(core, ci, x, strain) {
  const room = core.S[ci] - core.NS[ci];
  if (x > room) x = room;
  if (x <= 0) return 0;
  const k = strain < core.strains.length ? strain : 0;
  core.S[ci] -= x; core.E[k][ci] += x; core.C[k][ci] += x; core.cum[ci] += x; core.nI[ci] += x;
  core.tot.newInf += x; core.strains[k].tot += x;
  return x;
}

export const EXPOSURE_CHANNELS = ['hunt', 'food', 'occ', 'env'];
const EXPO_DEFAULT = { hunt: 0.4, food: 0.4, occ: 0.15, env: 0.05 };

/**
 * Animal reservoir (since round 5): a prevalence per listed node with logistic growth, removal (culling / zone management) and
 * slow geographic spread; spillover to people scales with prevalence and with the open exposure channels; an optional
 * iatrogenic route seeds a few secondary infections from people who are infected but not yet recognised.
 * `L` = the commander's levers for this process (main line only; see reservoir.js), null = nobody intervenes.
 */
function stepReservoir(core, world, p, st, nodes, L, mul, strain) {
  const n = nodes.length, rng = core.rng, cap = p.cap ?? 0.5, g0 = p.growth ?? 0.003;
  if (!st.p || st.p.length !== n) {
    st.p = new Array(n).fill(0);
    if (Array.isArray(p.prev0)) for (let q = 0; q < n; q++) st.p[q] = Math.min(cap, p.prev0[q] ?? 0);
    else if (p.prev0 && typeof p.prev0 === 'object') for (let q = 0; q < n; q++) st.p[q] = Math.min(cap, p.prev0[world.countries[nodes[q][0]].id] ?? 0);   // by node id
    else if (n) { let b = 0; for (let q = 1; q < n; q++) if (nodes[q][1] > nodes[b][1]) b = q; st.p[b] = Math.min(cap, p.prev0 ?? 0.01); }
  }
  const g = g0 * (L ? L.grow : 1), rem = g0 * (L ? L.remove : 0), sp = (p.spread ?? 0.0004) * (L ? L.spread : 1);
  let avg = 0; for (let q = 0; q < n; q++) avg += st.p[q] * nodes[q][1];
  let expo = 0, sh = 0; const share = p.exposure || EXPO_DEFAULT;
  for (const c of EXPOSURE_CHANNELS) { const w = share[c] || 0; sh += w; expo += w * (L ? L.exp[c] : 1); }
  expo = sh > 0 ? expo / sh : 1;
  let got = 0, mean = 0;
  for (let q = 0; q < n; q++) {
    const x = st.p[q];
    let y = x + g * x * (1 - x / cap) - rem * x + (avg > x ? sp * (avg - x) * (1 - x / cap) : 0);
    if (y < 2e-5 && rem > 0) y = 0; else if (y > cap) y = cap; else if (y < 0) y = 0;   // local elimination is possible only under active removal
    st.p[q] = y; mean += y * nodes[q][1];
    const lam = p.rate * y * nodes[q][1] * expo * mul;
    if (lam > 0) { const k = infect(core, nodes[q][0], rndPoisson(rng, lam), strain); if (k > 0) { got += k; st.sp += k; if (st.first === null || st.first === undefined) st.first = core.day; } }
  }
  if (p.iatrogenic > 0) {                                  // instruments, blood and tissue from people not yet known to be infected
    const E = core.E[strain < core.E.length ? strain : 0], I = core.I[strain < core.I.length ? strain : 0], f0 = p.iatrogenic, cut = L ? L.iatro : 1, own = L ? L.own : null;
    for (let i = 0; i < E.length; i++) {
      const src = E[i] + I[i], f = f0 * (own && !own[i] ? 1 : cut);          // controls reach only the commander's own health system
      if (src > 0 && f > 0) { const k = infect(core, i, rndPoisson(rng, f * src), strain); if (k > 0) { got += k; st.iat += k; } }
    }
  }
  st.a = mean; if (mean > st.peak) st.peak = mean;
  st.n += got;
  return got;
}

/** Advance all processes of one world line by one day. Returns the number of new infections. */
export function stepProcesses(core, world, env, X) {
  const sc = env.sc, procs = sc.processes;
  if (!procs || !procs.length) return 0;
  if (!core.proc || core.proc.length !== procs.length) core.proc = newProcState(sc);
  const rng = core.rng, day = core.day, doy = (env.doy0 + day + 3650) % 365;
  let total = 0;
  for (let k = 0; k < procs.length; k++) {
    const p = procs[k], st = core.proc[k];
    if (p.kind === 'mimic') continue;                                         // reporting artefact: handled by the caller
    const ctl = X && X.procMul && X.procMul[k] !== undefined ? X.procMul[k] : 1; // <1: source control, >1: backfire
    const nodes = nodesOf(world, env.wc, sc, k, core.origin);
    const strain = p.strain || 0;
    let lam = 0;
    if (p.kind === 'environmental' || p.kind === 'spillover' || p.kind === 'reservoir') {
      if (p.from !== undefined && day < p.from) continue;
      if (p.until !== undefined && day >= p.until) continue;
      let season = 1;
      if (p.season && p.season.amp) season = Math.max(0, 1 + p.season.amp * Math.cos(TWO_PI * (doy - (p.season.peak || 0)) / 365));
      if (p.kind === 'reservoir') { total += stepReservoir(core, world, p, st, nodes, X && X.rsv ? X.rsv[k] : null, ctl * season, strain); continue; }
      if (p.kind === 'spillover') {                                          // amplifier host: logistic growth of the animal epidemic
        const g = p.growth ?? 0.04, capA = Math.min(1, ctl);
        st.a += g * st.a * (1 - st.a) - (ctl < 1 ? (1 - ctl) * 0.08 * st.a : 0);
        if (st.a > capA && ctl < 1) st.a = Math.max(0.001, st.a - 0.02);
        if (st.a < 0.001) st.a = 0.001; else if (st.a > 1) st.a = 1;
        lam = p.rate * (1 + (p.amp ?? 0) * st.a) * season * Math.min(1.6, ctl < 1 ? 0.15 + 0.85 * ctl : ctl);
      } else lam = p.rate * season * ctl;
    } else if (p.kind === 'point') {
      for (const r of p.releases) {
        const d0 = r.day, len = Math.max(1, r.days || 1);
        if (day < d0 || day >= d0 + len) continue;
        const ci = r.node === undefined ? -1 : resolveNode(world, r.node, r.city);
        const mean = (r.size / len) * (r.controllable ? ctl : 1);
        const x = r.exact ? Math.floor(mean * (day - d0 + 1)) - Math.floor(mean * (day - d0)) : rndPoisson(rng, mean);   // `exact`: a given series, no noise
        const got = infect(core, ci >= 0 ? ci : (nodes[r.i ?? 0] || nodes[0] || [core.origin])[0], x, strain);
        total += got; st.n += got;
      }
      continue;
    } else if (p.kind === 'vehicle') {
      const a = p.start, b = p.end;
      if (day < a || day >= b) continue;
      lam = (p.exposed * p.attack) / Math.max(1, b - a) * ctl;
    }
    if (!(lam > 0)) continue;
    for (let q = 0; q < nodes.length; q++) {
      const x = rndPoisson(rng, lam * nodes[q][1]);
      if (x > 0) { const got = infect(core, nodes[q][0], x, strain); total += got; st.n += got; }
    }
  }
  return total;
}

/** Expected false-positive "case" reports per node today from mimic processes (main line only). */
export function mimicReports(core, world, env, ctlMul, out) {
  const sc = env.sc, procs = sc.processes; let any = false;
  if (!procs) return false;
  for (let k = 0; k < procs.length; k++) {
    const p = procs[k];
    if (p.kind !== 'mimic') continue;
    const nodes = nodesOf(world, env.wc, sc, k, core.origin), day = core.day;
    let rate = p.rate || 0;
    for (const w of p.waves || []) { const len = Math.max(1, w.days || 7); if (day >= w.day && day < w.day + len) rate += w.size / len; }
    if (!(rate > 0)) continue;
    for (const [ci, share] of nodes) {
      out[ci] += rate * share * (1 + (p.media ?? 2) * core.info[ci]) * ctlMul;   // attention feeds a psychogenic / over-testing signal
      any = true;
    }
  }
  return any;
}
