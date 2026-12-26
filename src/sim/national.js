// National mode (since round 2): the player commands one country's response (e.g. Taiwan's CECC) over its subnational nodes
// while the rest of the world runs autonomously. This module owns: world composition, the national state block
// (`state.nat`), the per-day exogenous modifiers handed to the epidemic core, the daily national step (alert levels,
// central–local friction, border, tracing, isolation, beds, supplies, vaccines, press briefing, phases, meters) and the
// `view.national` block. Pure: no DOM, no Date, no Math.random.
import { rnd, rndPoisson, hash01 } from './rng.js';
import { NPI_COUNT, NPI_INDEX, NPI_IDS, DIFFICULTIES } from './catalogs.js';
import { wcache } from './worldcache.js';
import { clamp, clamp01, emit, logT, countryParam, calDate, dayDiff } from './util.js';
import { HOOKS } from './events.js';
import { rtFromEmas } from './news.js';
import { natStage, natThreat } from './voice.js';
import { GOVERNANCE, govOf, requestAlert, stepGovernance } from './governance.js';

const TRAVEL_K = 1.6;
/** Cases a contact tracer can work up per day. */
export const TRACER_RATE = 0.1;
export const NAT_METER_DEFAULTS = [
  { id: 'ly', init: 55, good: 'high' }, { id: 'local', init: 60, good: 'high' }, { id: 'intl', init: 40, good: 'high' }, { id: 'supply', init: 50, good: 'high' },
  { id: 'data', init: 55, good: 'high' }, { id: 'burn', init: 20, good: 'low' }, { id: 'priv', init: 15, good: 'low' },
];
/** NPI presets of alert levels 1–4 (index 0 = no alert). */
export const ALERT_PRESETS = [
  {}, { hygiene: 1, masks: 1 }, { hygiene: 1, masks: 2, gatherings: 1 }, { hygiene: 2, masks: 3, gatherings: 3, schools: 3, work: 1 },
  { hygiene: 2, masks: 3, gatherings: 3, schools: 3, work: 3, stayhome: 3 },
];
const PRESET_LV = ALERT_PRESETS.map((p) => NPI_IDS.map((id) => p[id] || 0));
/** Border risk tiers per origin region: share of normal traveller volume admitted, and quarantine days on arrival. */
/** Extra contact reduction of a formally ordered alert level (on top of the NPI preset), at full central–local cooperation. */
export const ALERT_ENFORCE = [0, 0.05, 0.2, 0.35, 0.55];
const ISO_MAX = 0.42;
/** Since round 4: `border.q` days of quarantine for every arrival at FULL volume (tier 0 only) — quarantine without cutting travel. */
export const tierOf = (b, id) => (id === 0 && b.q > 0 ? { id: 0, vol: 1, qDays: b.q } : BORDER_TIERS[id]);
export const BORDER_TIERS = [
  { id: 0, vol: 1, qDays: 0 }, { id: 1, vol: 0.3, qDays: 7 }, { id: 2, vol: 0.1, qDays: 14 }, { id: 3, vol: 0.03, qDays: 14 },
];
export const BRIEF_STANCES = ['candid', 'reassure', 'warn'];
export const VAX_SOURCES = {
  a: { share: 0.3, cost: 0.9, lead: 100, slip: 0.3, ve: 1 }, b: { share: 0.25, cost: 0.45, lead: 70, slip: 0.18, ve: 0.8 },
  pool: { share: 0.08, cost: 0.12, lead: 130, slip: 0.4, ve: 0.9 }, domestic: { share: 0.2, cost: 0.6, lead: 200, slip: 0.1, ve: 0.75 },
};
export const VAX_PRIORITIES = ['risk', 'spread', 'even'];
export const PHASE_IDS = ['pre-arrival', 'first-imported', 'first-cluster', 'community', 'peak', 'vaccine-era', 'recovery', 'aftermath'];

const WCACHE = new WeakMap();
const mflag = (state, id) => state.natBind[id];
export const meter = (state, id) => { const f = state.natBind[id]; return f === undefined ? 50 : (state.flags[f] ?? 50); };
export function addMeter(state, id, x) { const f = state.natBind[id]; if (x < 0 && state.nat && state.nat.gov) x *= GOVERNANCE[state.nat.gov]?.meter[id] ?? 1; if (f !== undefined) state.flags[f] = clamp((state.flags[f] ?? 50) + x, 0, 100); }

// ------------------------------------------------------------------------------------------------ world composition
/**
 * Replace the node `sub.parent` (default: the `parent` of the first subnational node) with its subnational nodes.
 * sub = { nodes, links?: {commute, rail, air, sea} as [i, j, w] over sub.nodes, regions?: {id: {name, members}}, ports?, venues? }.
 * Pure: returns a new world; the inputs are not modified. Domestic links become `links.dom` (effective travellers/day);
 * the parent's international links are shared out over the ports of entry in proportion to `ports[].arrivals`.
 */
export function composeNationalWorld(world, sub, opts = {}) {
  if (!world || !Array.isArray(world.countries) || !sub || !Array.isArray(sub.nodes) || sub.nodes.length < 1) throw new Error('sim.error.bad_world');
  const home = String(opts.home || sub.parent || sub.nodes[0].parent || '');
  if (!Object.prototype.hasOwnProperty.call(world.byId, home)) throw new Error('sim.error.bad_world');
  const cut = world.byId[home], parent = world.countries[cut], base = world.countries.length - 1, at = (i) => (i > cut ? i - 1 : i);
  const subIds = new Set(sub.nodes.map((c) => c.id));
  const share = new Array(sub.nodes.length).fill(0);
  for (const p of sub.ports || []) { const k = Number.isInteger(p.ci) ? p.ci : sub.nodes.findIndex((c) => c.id === p.county); if (k >= 0 && k < share.length && p.arrivals > 0) share[k] += p.arrivals; }
  let tot = share.reduce((a, b) => a + b, 0);
  if (!(tot > 0)) { sub.nodes.forEach((c, k) => { share[k] = c.pop; }); tot = share.reduce((a, b) => a + b, 0); }
  for (let k = 0; k < share.length; k++) share[k] = share[k] / tot < 0.004 ? 0 : share[k];        // drop negligible gateways
  tot = share.reduce((a, b) => a + b, 0);
  for (let k = 0; k < share.length; k++) share[k] /= tot;
  const countries = [
    ...world.countries.filter((_, i) => i !== cut).map((c) => ({ ...c, neighbors: (c.neighbors || []).filter((n) => n !== home) })),
    ...sub.nodes.map((c, k) => ({ ...c, parent: home, airPax: (parent.airPax ?? 1) * share[k], income: c.income ?? parent.income, ghs: c.ghs ?? parent.ghs, gov: c.gov ?? parent.gov,
      transp: c.transp ?? parent.transp, continent: c.continent ?? parent.continent, subregion: c.subregion ?? parent.subregion, hemi: c.hemi ?? parent.hemi,
      neighbors: (c.neighbors || []).filter((n) => subIds.has(n)) })),
  ];
  const byId = Object.create(null); countries.forEach((c, i) => { byId[c.id] = i; });
  const split = (list) => {
    const out = [];
    for (const [a, b, w] of list || []) {
      if (a !== cut && b !== cut) { out.push([at(a), at(b), w]); continue; }
      const o = at(a === cut ? b : a);
      for (let k = 0; k < share.length; k++) if (share[k] > 0) out.push([o, base + k, w * share[k]]);
    }
    return out;
  };
  const K = opts.domesticScale ?? 100000, dom = new Map();
  for (const kind of ['commute', 'rail', 'air', 'sea']) for (const [a, b, w] of sub.links?.[kind] || []) {
    if (!(w > 0) || a === b) continue;
    const key = a < b ? a + ':' + b : b + ':' + a; dom.set(key, (dom.get(key) || 0) + w * K);
  }
  const regions = {};
  for (const [k, r] of Object.entries(world.regions || {})) regions[k] = { ...r, members: r.members.filter((i) => i !== cut).map(at) };
  const natRegions = [];
  for (const [k, r] of Object.entries(sub.regions || {})) { regions[k] = { ...r, members: r.members.map((i) => i + base) }; natRegions.push(k); }
  if (!natRegions.length) { const k = 'home_' + home.toLowerCase(); regions[k] = { name: parent.name, members: sub.nodes.map((_, i) => i + base) }; natRegions.push(k); countries.slice(base).forEach((c) => { c.region = k; }); }
  return {
    ...world, countries, byId, regions,
    links: { ...world.links, air: split(world.links?.air), land: split(world.links?.land), dom: [...dom.entries()].map(([key, t]) => { const [a, b] = key.split(':').map(Number); return [a + base, b + base, Math.round(t)]; }) },
    national: { home, parent: { ...parent }, nodes: sub.nodes.map((_, i) => i + base), regions: natRegions, gateways: share.map((s) => Math.round(s * 1000) / 1000),
      ports: (sub.ports || []).map((p) => ({ ...p, ci: (Number.isInteger(p.ci) ? p.ci : sub.nodes.findIndex((c) => c.id === p.county)) + base })),
      venues: (sub.venues || []).map((v) => ({ ...v, ci: (Number.isInteger(v.ci) ? v.ci : sub.nodes.findIndex((c) => c.id === v.county)) + base })),
      domestic: Object.fromEntries(['commute', 'rail', 'air', 'sea'].map((kind) => [kind, (sub.links?.[kind] || []).map(([a, b, w]) => [a + base, b + base, w])])) },
  };
}

/** Static per-world tables for the home territory. */
function ncache(state, world) {
  let c = WCACHE.get(world);
  if (c && c.home === state.config.home) return c;
  const wc = wcache(world), n = wc.n, hm = new Array(n).fill(0), nodes = [];
  for (let i = 0; i < n; i++) { const x = world.countries[i]; if (x.id === state.config.home || x.parent === state.config.home) { hm[i] = 1; nodes.push(i); } }
  const flowHome = new Array(n).fill(0);            // travellers/day from foreign node i into the home territory (all gateways)
  for (let i = 0; i < n; i++) {
    if (hm[i]) continue;
    for (const lk of [wc.air[i], wc.land[i]]) for (let a = 0; a < lk.length; a += 2) if (hm[lk[a]]) flowHome[i] += lk[a + 1];
  }
  const regOf = wc.regionOf, fRegions = [], arrivals = {};
  for (let i = 0; i < n; i++) { if (hm[i] || !(flowHome[i] > 0) || !regOf[i]) continue; if (arrivals[regOf[i]] === undefined) { arrivals[regOf[i]] = 0; fRegions.push(regOf[i]); } arrivals[regOf[i]] += flowHome[i]; }
  fRegions.sort();
  const fMembers = {}; for (const r of fRegions) fMembers[r] = [];
  for (let i = 0; i < n; i++) if (!hm[i] && fMembers[regOf[i]]) fMembers[regOf[i]].push(i);
  const hRegions = [...new Set(nodes.map((i) => regOf[i]).filter(Boolean))].sort();
  let pop = 0, gdp = 0; for (const i of nodes) { pop += wc.pop[i]; gdp += wc.gdp[i]; }
  c = { home: state.config.home, hm, nodes, flowHome, fRegions, fMembers, hRegions, arrivals, pop, gdp, align: nodes.map((i) => (typeof world.countries[i].align === 'number' ? clamp01(world.countries[i].align) : hash01('align:' + world.countries[i].id))) };
  WCACHE.set(world, c);
  return c;
}
HOOKS.homeList = (state, world) => (state.nat ? ncache(state, world).nodes : null);

// ------------------------------------------------------------------------------------------------ state
export function createNational(state, world, cfg) {
  const nc = ncache(state, world), wc = wcache(world), sc = state.path;
  if (!nc.nodes.length) return null;
  let capT = 0; for (const i of nc.nodes) capT += wc.capTrace[i];
  const share = nc.pop / wc.totalPop;
  // round 6: losing command over the death toll takes at least a SERIOUS toll (100 per million, see DEATH_BANDS in endings.js)
  const catDeaths = Math.max(500, Math.round(nc.pop * 1e-4), Math.round(sc.catDeaths * share * 1.5));
  const tiers = {}; for (const r of nc.fRegions) tiers[r] = 0;
  const wards = {}; for (const r of nc.hRegions) wards[r] = 0;
  return {
    home: nc.home, hm: nc.hm.slice(), n: nc.nodes.length, pop: nc.pop, catDeaths, deathRef: Math.max(2, Math.round(catDeaths / 1800)),
    agg: { rep: 0, repD: 0, dead: 0, cum: 0, r7: 0, r21: 0, d7: 0, t7: 0, hosp: 0, hospMax: 0, occ: 0, over: 0, overPop: 0, trust: 0.5, econ: 1, info: 0, fat: 0, comp: 0.5, vax: 0, str: 0, affected: 0, act: 0,
      shDead: 0, shEcon: 1, imp7: 0 },
    ring: new Array(60).fill(0), c60: 0, overDays: 0, zeroDays: 0, quiet: 0, seen: 0, peakR7: 0, peakDay: -1, seeded: 0, phase: 0, phaseDay: 0, dTrue7: 0, savedFrac: 0, impRep: 0, closedDays: 0, minEcon: 2, peakBurn: 0,
    comDay: -1, vaxDay: -1, lyLow: 0, localLow: 0, collapse: 0, ruin: 0, endemic: 0,
    alert: { lv: new Array(nc.nodes.length).fill(0), eff: new Array(nc.nodes.length).fill(0), own: new Array(nc.nodes.length).fill(0), ownUntil: new Array(nc.nodes.length).fill(0), lax: new Array(nc.nodes.length).fill(0),
      suggested: 0, under: 0, over: 0, last: -99 },
    strategy: 'none', strategyDay: -1,
    border: { tiers, test: 0, crew: 0, hotel: Math.round(nc.pop * 0.0012), facility: Math.round(nc.pop * 0.0002), need: 0, home: 0, leak: 0, caught: 0, pressure: 0, comp: 0.8 },
    trace: { staff: Math.max(20, Math.round(capT / TRACER_RATE)), train: [], lent: 0, lentUntil: 0, cap: capT, load: 0, untraced: 0 },
    iso: { beds: Math.round(nc.pop * 0.0003), comp: 0.7, share: 1, pay: 0, pool: 0, wards },
    sup: { prod: 1, ration: 0, tests: 0, antiv: 0 },
    vx: { stock: 0, ve: 0, given: 0, orders: [], next: 1, priority: 'risk', domestic: 0 },
    brief: { due: 7, last: '', streak: 0, def: 'candid', watch: -1, base: 0, held: 0, missed: 0 },
    session: 90,
  };
}

// ------------------------------------------------------------------------------------------------ core modifiers
/** Per-day modifiers of the main world line in national mode (see core.js `X`). */
export function nationalX(state, world, env, X) {
  const nat = state.nat, nc = ncache(state, world), wc = env.wc, m = state.main, sc = state.path, n = wc.n;
  const arr = (k, v) => { if (!X[k]) X[k] = new Array(n).fill(v); return X[k]; };
  X.home = nat.hm;
  const iso = arr('iso', 0), red = arr('red', 1);
  const src = arr('src', 1), capT = arr('capTrace', 1), tti = arr('tti', 1), beds = arr('beds', 1), ifr = arr('ifr', 1), asc = arr('asc', 0), ipc = arr('ipc', 0), dom = arr('dom', 1), skip = arr('vaxSkip', 0);
  // --- border: origin tiers → share of infected arrivals that still seed transmission
  const b = nat.border, dx = m.dx ? 1 : 0.3;
  const span = 0.35 * (sc.latent + sc.infectious);          // e-folding time of "still infectious after q days"
  const testCatch = b.test >= 1 ? Math.min(0.6, (0.28 + 0.07 * state.surv.border) * dx * state.mods.borderEff) : 0;
  const crewLeak = b.crew === 0 ? 0.02 : b.crew === 1 ? 0.006 : 0;   // share of arrivals who are exempt crew
  const hotelShare = b.need > 0 ? Math.min(1, (b.hotel + b.facility) / b.need) : 1;
  const comp = hotelShare * 0.985 + (1 - hotelShare) * (0.5 + 0.5 * b.comp);   // a broken home quarantine is still half a quarantine
  const mulOf = [];
  for (const t of BORDER_TIERS) {
    const tier = Math.max(t.id, state.natPin ? state.natPin.tier : 0) > t.id ? BORDER_TIERS[state.natPin.tier] : tierOf(b, t.id);
    let prev = tier.qDays > 0 ? Math.min(0.985, 1 - Math.exp(-tier.qDays / span)) * comp : 0;
    if (b.test >= 2 && tier.qDays > 0) prev = 1 - (1 - prev) * 0.45;                       // release test
    prev = 1 - (1 - prev) * (1 - testCatch);
    mulOf.push(tier.vol * ((1 - crewLeak) * (1 - prev) + crewLeak * (tier.qDays > 0 ? 1 : 1 - prev)));
  }
  for (let i = 0; i < n; i++) if (!nat.hm[i]) src[i] = mulOf[b.tiers[wc.regionOf[i]] || 0];
  // --- tracing, isolation, beds, supplies, vaccines, mobility
  const burn = meter(state, 'burn'), priv = meter(state, 'priv'), supply = meter(state, 'supply'), data = meter(state, 'data');
  const tr = nat.trace, sat = tr.cap / (nat.agg.r7 + nat.n);
  const isoQ = nat.iso.share + (1 - nat.iso.share) * nat.iso.comp;
  const ttiMul = clamp(0.6 + 0.6 * isoQ, 0.6, 1.2) * (nat.strategy === 'zero' ? 1.1 : 1) * (priv > 50 ? 1 - 0.4 * (priv - 50) / 50 : 1);
  const fest = state.calNow ? state.calNow.mob : 1;
  const cov = nat.agg.vax, pr = nat.vx.priority, veS = Math.min(0.95, (nat.vx.ve || m.vax.ve || 0) + 0.25);
  const sevCut = nat.vx.given > 0 ? 0.8 * veS * Math.min(1, cov / (pr === 'risk' ? 0.3 : pr === 'spread' ? 0.85 : 0.7)) : 0;
  const antiv = nat.sup.antiv > 0 && m.tx.ready ? 0.85 : 1;
  // Case isolation and contact quarantine run by the centre: strong while tracers keep up, fading fast once they do not.
  // Scaled by how traceable the pathogen is (pre-/asymptomatic spread escapes it) and by how many cases are found at all.
  const tb = env.tb, keepUp = tr.load <= 1 ? 1 : 1 / (tr.load * Math.sqrt(tr.load));
  const isoBase = ISO_MAX * clamp(tb.traceability / 0.32, 0.35, 1.5) * isoQ * keepUp * (m.dx ? 1 : 0.45) * (nat.strategy === 'zero' ? 1.1 : 1) * (priv > 50 ? 1 - 0.4 * (priv - 50) / 50 : 1);
  const coop = 0.6 + 0.4 * meter(state, 'local') / 100, G = govOf(state);
  for (let k = 0; k < nc.nodes.length; k++) {
    const i = nc.nodes[k], lv = Math.max(nat.alert.eff[k], nat.alert.own[k]);
    iso[i] = Math.min(0.6, isoBase * Math.min(1, 0.55 + m.asc[i] * 1.5));
    red[i] = 1 - Math.min(0.9, ALERT_ENFORCE[lv] * G.enforce) * coop * (1 - 0.45 * m.fat[i]);          // a legal order with fines binds more than advice
    capT[i] = (sat * (m.r7[i] + 1)) / wc.capTrace[i];
    tti[i] = ttiMul;
    beds[i] = (nat.bedMul ? nat.bedMul[k] : 1) * (burn > 60 ? 1 - 0.25 * Math.min(1, (burn - 60) / 40) : 1);
    ifr[i] = (1 - sevCut) * antiv;
    asc[i] = (data - 55) * 0.0012 + (nat.sup.tests > 0 ? 0.1 : 0);
    ipc[i] = supply < 30 ? -0.2 * (30 - supply) / 30 : 0;
    dom[i] = fest * (nat.alert.eff[k] >= 4 ? 0.3 : nat.alert.eff[k] === 3 ? 0.6 : 1);
    skip[i] = 1;
  }
}
/** Festival travel also happens in the counterfactual world. */
export function nationalXShadow(state, world, env, X) {
  const fest = state.calNow ? state.calNow.mob : 1;
  if (fest === 1 && !X.dom) return;
  const nc = ncache(state, world);
  if (!X.dom) X.dom = new Array(env.wc.n).fill(1);
  for (const i of nc.nodes) X.dom[i] = fest;
}

// ------------------------------------------------------------------------------------------------ calendar
/** state.calNow = { month, year, fest: {id: 1}, mob } — refreshed daily (any mode) when config.calendar is given. */
export function stepCalendar(state) {
  const d = calDate(state.config.startISO, state.day), fest = {}; let mob = 1;
  for (const f of state.cal || []) {
    let on = false;
    for (const y of [d.year - 1, d.year, d.year + 1]) {
      const md = f.dates[y] || f.solar; if (!md) continue;
      const k = dayDiff(y, md[0], md[1], d.year, d.month, d.dom);
      if (k >= -f.before && k <= f.after) { on = true; break; }
    }
    if (on) { fest[f.id] = 1; if (f.mobility > mob || (f.mobility < 1 && mob === 1)) mob = f.mobility; }
  }
  state.calNow = { month: d.month, year: d.year, fest, mob };
  const p = state.flagPrefix;
  if (p) { state.flags[p + '.month'] = d.month; for (const f of state.cal || []) state.flags[p + '.fest.' + f.id] = fest[f.id] ? 1 : 0; }
}
HOOKS.festival = (state, id) => !!(state.calNow && state.calNow.fest[id]);

// ------------------------------------------------------------------------------------------------ daily step
function aggregate(state, world, nc, wc) {
  const nat = state.nat, m = state.main, sh = state.shadow, a = nat.agg;
  let rep = 0, repD = 0, dead = 0, cum = 0, r7 = 0, r21 = 0, d7 = 0, t7 = 0, hosp = 0, hospMax = 0, over = 0, overPop = 0, tru = 0, eco = 0, info = 0, fat = 0, comp = 0, vax = 0, str = 0, aff = 0, act = 0, shD = 0, shE = 0,
    newRep = 0, newD = 0, big = 0, occW = 0;
  for (const i of nc.nodes) {
    const p = wc.pop[i];
    rep += m.rc[i]; repD += m.rd[i]; dead += m.D[i]; cum += m.cum[i]; r7 += m.r7[i]; r21 += m.r21[i]; d7 += m.d7[i]; t7 += m.t7[i]; hosp += m.H[i] + m.Hd[i]; newRep += m.nr[i]; newD += m.nD[i];
    if (m.occ[i] > hospMax && p > 2e5) hospMax = m.occ[i];
    if (m.occ[i] > 0.95) { over++; overPop += p; if (p > 2e5) big = 1; }
    tru += m.tru[i] * p; info += m.info[i] * p; fat += m.fat[i] * p; comp += m.comp[i] * p; str += m.str[i] * p; eco += m.eco[i] * wc.gdp[i]; occW += m.occ[i] * p;
    vax += m.vax.doses[i]; if (m.rc[i] > 0) aff++;
    for (let k = 0; k < m.strains.length; k++) act += m.E[k][i] + m.I[k][i];
    shD += sh.D[i]; shE += sh.eco[i] * wc.gdp[i];
  }
  Object.assign(a, { rep, repD, dead, cum, r7, r21, d7, t7, hosp, hospMax, occ: occW / nc.pop, over, overPop: overPop / nc.pop, trust: tru / nc.pop, econ: eco / nc.gdp, info: info / nc.pop, fat: fat / nc.pop, comp: comp / nc.pop,
    vax: vax / nc.pop, str: str / nc.pop, affected: aff, act, shDead: shD, shEcon: shE / nc.gdp });
  const slot = state.day % 60; nat.c60 += newRep - nat.ring[slot]; nat.ring[slot] = newRep;
  if (big) nat.overDays++;
  nat.dTrue7 += (newD - nat.dTrue7) / 7;
  if (rep > 0) nat.seen = 1;
  nat.zeroDays = newRep > 0 || !nat.seen ? 0 : nat.zeroDays + 1;
  if (r7 > nat.peakR7) { nat.peakR7 = r7; nat.peakDay = state.day; }
  if (a.econ < nat.minEcon) nat.minEcon = a.econ;
  nat.savedFrac = shD > 50 ? clamp(1 - dead / shD, -0.5, 1) : 0;
}

/** Suggested alert level from the published criteria, on reported data scaled to the home population. */
function suggestAlert(nat, nc, m) {
  const s = nat.pop / 23.4e6, daily = nat.agg.r7, untr = daily * nat.trace.untraced;
  let clusters = 0; for (const i of nc.nodes) if (m.r7[i] * 7 >= 3) clusters++;
  if (daily >= 100 * s && nat.agg.r21 >= 70 * s && nat.trace.untraced > 0.5) return 4;
  if (clusters >= 3 || untr >= 10 * s) return 3;
  if (untr >= 0.3 || daily * 7 >= 3) return 2;
  return nat.agg.rep > 0 || nat.agg.imp7 > 0.05 ? 1 : 0;
}

function stepAlert(state, world, nc, wc) {
  const nat = state.nat, al = nat.alert, m = state.main, day = state.day, local = meter(state, 'local');
  al.suggested = suggestAlert(nat, nc, m);
  const G = govOf(state);
  let mx = 0; for (let k = 0; k < nat.n; k++) { const v = Math.max(al.lv[k], al.ask ? al.ask[k] : 0); if (v > mx) mx = v; }   // what the centre has asked for counts as its position
  if (G.trust) for (let k = 0; k < nat.n; k++) if (Math.max(al.eff[k], al.own[k]) >= 2) { const i = nc.nodes[k]; m.tru[i] = clamp(m.tru[i] + G.trust, 0.05, 0.95); }
  // pending orders reach each county after its acknowledgement delay
  for (let k = 0; k < nat.n; k++) {
    if (al.eff[k] !== al.lv[k] && day >= al.lax[k]) al.eff[k] = al.lv[k];
    if (al.ownUntil[k] <= day) al.own[k] = 0;
  }
  // the centre lags or overshoots its own criteria
  if (mx < al.suggested) { al.under++; if (al.under > 7) { state.meters.cred = clamp01(state.meters.cred - 0.0025 * (al.suggested - mx)); addMeter(state, 'ly', -0.25); } } else al.under = 0;
  if (mx >= al.suggested + 2) { al.over++; state.meters.conf = clamp01(state.meters.conf - 0.0012 * G.over * (mx - al.suggested - 1)); addMeter(state, 'local', -0.12 * G.over); } else al.over = 0;
  // counties: pre-empt when the centre lags and cooperation is poor; drag their feet on orders they see no reason for
  if (day % 7 === 3 && state.detect.detectDay >= 0 && G.adopt !== 'order') {
    stepGovernance(state, G, al, local, (k) => nc.align[k], (k) => wantLv(m, wc, nc.nodes[k]), (k, lv, kind) => {
      al.lv[k] = lv; al.eff[k] = lv; al.lax[k] = day;
      state.flags['gov.' + kind] = (state.flags['gov.' + kind] || 0) + 1;
      emit(state, { type: 'news', key: 'sim.gov.news.' + kind, params: { country: countryParam(world, nc.nodes[k]), level: lv }, ci: nc.nodes[k], sev: kind === 'ease' ? 'warn' : 'info', pulse: 'alert' });
    });
  }
  if (day % 7 === 3 && state.detect.detectDay >= 0 && G.preempt > 0) {
    for (let k = 0; k < nat.n; k++) {
      const i = nc.nodes[k];
      const want = wantLv(m, wc, i), cur = Math.max(al.eff[k], al.own[k]);
      // a county acts on its own when the centre is behind its own criteria, or sooner when relations are poor
      const p = local < 40 ? (45 - local) / 60 + 0.4 * nc.align[k] : al.under > 7 || want >= cur + 2 ? 0.3 + 0.4 * nc.align[k] : 0;
      if (want > cur && p > 0 && rnd(state.rng) < p) {
        al.own[k] = cur + 1; al.ownUntil[k] = day + 21;
        const wgt = Math.max(0.15, Math.min(1.5, 10 * wc.pop[i] / nc.pop));               // a rebuke from a big city weighs more
        const wg = wgt * G.preempt; addMeter(state, 'local', (local < 40 ? -2 : -1.2) * wg); addMeter(state, 'ly', -0.5 * wg); state.meters.conf = clamp01(state.meters.conf - 0.006 * wg); state.meters.cred = clamp01(state.meters.cred - 0.003 * wg);
        state.flags['nat.preempt'] = (state.flags['nat.preempt'] || 0) + 1;
        emit(state, { type: 'news', key: 'sim.nat.news.county_preempt', params: { country: countryParam(world, i), level: al.own[k] }, ci: i, sev: 'warn', pulse: 'alert' });
      }
    }
  }
}

const wantLv = (m, wc, i) => { const inc = m.r7[i] * 7e5 / wc.pop[i]; return inc > 12 ? 3 : inc > 1.5 ? 2 : m.r7[i] * 7 >= 1 ? 1 : 0; };

/** Overwrite the measures in force at home: alert presets, county pre-emption and pinned orders; the border is run by tiers. */
function enforce(state, nc) {
  const nat = state.nat, m = state.main, day = state.day, al = nat.alert, supply = meter(state, 'supply');
  let pinTier = 0, pinTest = 0;
  for (let k = 0; k < nat.n; k++) {
    const i = nc.nodes[k], b = i * NPI_COUNT, lv = Math.max(al.eff[k], al.own[k]), pre = PRESET_LV[lv];
    for (let q = 0; q < NPI_COUNT; q++) {
      const pin = m.pinUntil[b + q] > day ? m.pinLv[b + q] : 0;
      if (q === NPI_INDEX.border) { if (pin > pinTier) pinTier = pin; m.npi[b + q] = 0; continue; }
      if (q === NPI_INDEX.screening) { if (pin > pinTest) pinTest = pin; m.npi[b + q] = 0; continue; }
      let v = pre[q] > pin ? pre[q] : pin;
      if (q === NPI_INDEX.masks && supply < 30 && v > (supply < 15 ? 1 : 2)) v = supply < 15 ? 1 : 2;   // you cannot mandate what people cannot buy
      m.npi[b + q] = v;
    }
    m.rung[i] = 0;
  }
  state.natPin = { tier: pinTier, test: pinTest };
}

function stepBorder(state, world, nc, wc, X) {
  const nat = state.nat, b = nat.border, m = state.main, a = nat.agg, pin = state.natPin || { tier: 0, test: 0 };
  if (pin.test > 0 && b.test < 1) b.testPin = 1; else b.testPin = 0;
  let need = 0, closed = 0, volLoss = 0, totArr = 0, pressure = 0, leak = 0;
  for (const r of nc.fRegions) {
    const t = tierOf(b, Math.max(b.tiers[r] || 0, pin.tier)), arr = nc.arrivals[r];
    need += arr * t.vol * t.qDays; volLoss += arr * (1 - t.vol); totArr += arr; if (t.id >= 3) closed += arr;
  }
  const n = wc.n;
  for (let i = 0; i < n; i++) {
    if (nat.hm[i] || !(nc.flowHome[i] > 0)) continue;
    let mob = 0; for (let k = 0; k < m.strains.length; k++) mob += m.E[k][i] + m.I[k][i] * 0.6;
    if (mob <= 0) continue;
    const brd = (m.npi[i * NPI_COUNT + 9] / 3) * 0.92, raw = (mob / wc.pop[i]) * nc.flowHome[i] * TRAVEL_K * (1 - brd) * (1 - m.g.travelAdv);
    const t = tierOf(b, Math.max(b.tiers[wc.regionOf[i]] || 0, pin.tier));
    pressure += raw; leak += raw * (X && X.src ? X.src[i] : 1);
    if (t.qDays > 0 || b.test > 0) { const c = raw * t.vol - raw * (X && X.src ? X.src[i] : 1); if (c > 0) b.caughtAcc = (b.caughtAcc || 0) + c * (m.dx ? 0.8 : 0.3); }
  }
  let caught = 0;
  if (b.caughtAcc > 0) { caught = rndPoisson(state.rng, b.caughtAcc); b.caughtAcc = 0; }
  nat.impRep += caught; a.imp7 += (caught - a.imp7) / 7;
  b.need = Math.round(need); b.home = Math.max(0, Math.round(need - b.hotel - b.facility));
  b.pressure = Math.round(pressure * 1000) / 1000; b.leak = Math.round(leak * 1000) / 1000; b.caught = caught;
  b.comp = clamp(0.55 + 0.35 * a.trust - 0.25 * a.fat + (state.tech['dig.tracing']?.st === 'done' ? 0.1 : 0) + (nat.iso.pay ? 0.08 : 0), 0.3, 0.95);
  const lossShare = totArr > 0 ? volLoss / totArr : 0;
  b.closedShare = totArr > 0 ? closed / totArr : 0;
  if (lossShare > 0.8) nat.closedDays++;
  if (lossShare > 0.3) addMeter(state, 'intl', -0.03 * lossShare);
  // economic drag of thinner borders (tourism and trade), softer once coexistence is declared
  const drag = lossShare * (nat.strategy === 'coexist' ? 0.5 : 1) + (b.crew === 2 ? 0.25 : 0);
  if (drag > 0) for (const i of nc.nodes) m.eco[i] = Math.max(0.2, m.eco[i] - 0.06 * drag * (0.012 + 0.03 * (world.countries[i].tourism ?? 0.4)));
  if (b.crew === 2) addMeter(state, 'supply', -0.05);
}

function stepCapacity(state, world, nc, wc) {
  const nat = state.nat, m = state.main, a = nat.agg, tr = nat.trace, day = state.day;
  const burn = meter(state, 'burn');
  for (let k = tr.train.length - 1; k >= 0; k--) if (day >= tr.train[k].day) { tr.staff += tr.train[k].n; tr.train.splice(k, 1); emit(state, { type: 'news', key: 'sim.nat.news.tracers_ready', params: { n: tr.staff }, sev: 'good' }); }
  if (tr.lent && day >= tr.lentUntil) tr.lent = 0;
  const digital = state.tech['dig.tracing']?.st === 'done' ? 1.5 : 1;
  tr.cap = (tr.staff + 0.6 * tr.lent) * TRACER_RATE * digital * (burn > 60 ? 1 - 0.4 * Math.min(1, (burn - 60) / 40) : 1) * state.mods.traceEff;
  tr.load = a.r7 / Math.max(1, tr.cap);
  tr.untraced = clamp01(1 - (tr.cap / (a.r7 + 1)) * 0.85 * (0.5 + 0.5 * Math.min(1, m.asc[nc.nodes[0]] * 2)));
  // isolation places for confirmed cases and compliance of those isolating at home
  const need = a.r7 * 10;
  nat.iso.share = need > 0 ? Math.min(1, nat.iso.beds / need) : 1;
  nat.iso.comp = clamp(0.5 + 0.35 * a.trust - 0.25 * a.fat + (nat.iso.pay ? 0.12 : 0), 0.25, 0.95);
  if (nat.iso.pay) state.res.funds -= 0.00004 * (need + nat.border.need * 0.02);
  // hospital beds: regional pooling (intra-region transfers), optional national pooling, dedicated wards
  const bm = nat.bedMul || (nat.bedMul = new Array(nat.n).fill(1));
  const pooled = nat.iso.pool > day;
  let capAll = 0, needAll = 0;
  const reg = {};
  for (let k = 0; k < nat.n; k++) {
    const i = nc.nodes[k], r = wc.regionOf[i] || '-', own = wc.bedCap[i] * (1 + 0.25 * (nat.iso.wards[r] || 0)), nd = m.H[i] + m.Hd[i] + own * 0.05;
    (reg[r] || (reg[r] = { cap: 0, need: 0 })).cap += own; reg[r].need += nd; capAll += own; needAll += nd;
  }
  for (let k = 0; k < nat.n; k++) {
    const i = nc.nodes[k], r = wc.regionOf[i] || '-', own = wc.bedCap[i] * (1 + 0.25 * (nat.iso.wards[r] || 0)), nd = m.H[i] + m.Hd[i] + own * 0.05;
    let eff = 0.45 * own + 0.55 * reg[r].cap * nd / reg[r].need;
    if (pooled) eff = 0.5 * eff + 0.5 * capAll * nd / needAll;
    bm[k] = eff / wc.bedCap[i];
  }
  // supplies: one gauge (0–100) driven by production and by what the response burns through
  const s = nat.sup;
  let maskUse = 0; for (const i of nc.nodes) maskUse += m.npi[i * NPI_COUNT + NPI_INDEX.masks] * wc.pop[i];
  maskUse /= 3 * nc.pop;
  const demand = (0.08 + 0.45 * maskUse + 0.5 * Math.min(1.5, a.occ) + 0.15 * Math.min(2, tr.load)) * (s.ration ? 0.7 : 1);
  addMeter(state, 'supply', 0.22 * s.prod - demand * 0.5 + 0.004 * (50 - meter(state, 'supply')));
  if (s.tests > 0) s.tests = Math.max(0, s.tests - (a.r7 * 12 + nc.pop * 2e-5));
  if (s.antiv > 0 && m.tx.ready) s.antiv = Math.max(0, s.antiv - a.r7 * 0.25);
  // frontline burnout
  const hot = tr.load > 1 || a.hospMax > 0.8;
  addMeter(state, 'burn', hot ? 0.15 + 0.1 * Math.min(2, tr.load - 1 > 0 ? tr.load - 1 : 0) : (a.r7 < nat.peakR7 * 0.2 ? -0.1 : 0));
  if (meter(state, 'burn') > nat.peakBurn) nat.peakBurn = meter(state, 'burn');
}

function stepVaccines(state, world, nc, wc) {
  const nat = state.nat, vx = nat.vx, m = state.main, day = state.day, intl = meter(state, 'intl');
  const worldReady = !!m.vax.ready;
  for (const o of vx.orders) {
    if (o.done) continue;
    if (!worldReady && o.kind !== 'domestic') { if (o.eta - day < 30) o.eta = day + 30; continue; }       // nothing to ship before a product exists
    if (o.kind === 'domestic' && !o.eua) { if (day >= o.eta) { o.ready = 1; } continue; }
    if (day % 30 === o.id % 30 && o.eta - day > 5 && o.eta - day < 150) {
      const p = VAX_SOURCES[o.kind].slip * (1 - Math.min(0.9, m.tot.vaxed * 1.4)) * (1.3 - intl / 100);
      if (rnd(state.rng) < p) { const d = 20 + Math.floor(rnd(state.rng) * 30); o.eta += d; o.slips = (o.slips || 0) + 1; addMeter(state, 'ly', -2);
        emit(state, { type: 'news', key: 'sim.nat.news.delivery_slip', params: { days: d, doses: o.doses }, sev: 'warn', order: o.id }); }
    }
    if (day >= o.eta) {
      const part = Math.min(o.left, Math.ceil(o.doses / 4)); o.left -= part; o.eta = day + 25;
      const ve = (m.vax.ve || state.vaxBaseVe || 0.65) * VAX_SOURCES[o.kind].ve;
      vx.ve = (vx.ve * (vx.stock + vx.given) + ve * part) / Math.max(1, vx.stock + vx.given + part); vx.stock += part;
      if (o.left <= 0) o.done = 1;
      emit(state, { type: 'milestone', key: 'sim.nat.news.doses_arrived', params: { doses: part }, sev: 'good', order: o.id, cine: vx.given === 0 && vx.stock === part ? 'first_doses' : undefined });
    }
  }
  // friendly donations when the shelves are empty and the diplomacy has been done
  if (worldReady && day % 14 === 5 && nat.agg.vax < 0.2 && vx.stock < nc.pop * 0.01 && nat.agg.r7 * 7e5 / nc.pop > 3 && rnd(state.rng) < (intl - 30) / 120) {
    const d = Math.round(nc.pop * (0.03 + 0.03 * rnd(state.rng)));
    vx.ve = (vx.ve * (vx.stock + vx.given) + (m.vax.ve || 0.65) * d) / Math.max(1, vx.stock + vx.given + d); vx.stock += d;
    state.flags['nat.donated'] = (state.flags['nat.donated'] || 0) + 1;
    emit(state, { type: 'milestone', key: 'sim.nat.news.doses_donated', params: { doses: d }, sev: 'good', cine: 'donation' });
  }
  if (vx.stock < 1) return;
  // rollout: by clinic capacity and demand, in the chosen priority order
  let capSum = 0; const give = [];
  for (const i of nc.nodes) {
    const atRisk = wc.pop[i] - m.NS[i] - m.D[i];
    const uptake = Math.min(0.97, (0.45 + 0.5 * m.tru[i]) * (1 - 0.5 * m.info[i]) + m.xUptake[i] * 0.2) * (vx.euaEarly ? 0.92 : 1);
    const dem = Math.max(0, uptake * (atRisk - m.vax.base[i]) - (m.vax.doses[i] - m.vax.base[i]));
    const c = Math.min(dem, wc.vaxCap[i] * (0.35 + 0.65 * Math.max(m.vax.cold, wc.ghs[i])) * (1 + m.xUptake[i]));
    give.push(c); capSum += c;
  }
  if (!(capSum > 0)) return;
  const f = Math.min(1, vx.stock / capSum), ve = vx.ve || 0.6, boost = vx.priority === 'spread' ? 1.15 : 1;
  let used = 0;
  for (let k = 0; k < nc.nodes.length; k++) {
    const i = nc.nodes[k], g = Math.floor(give[k] * f); if (g <= 0) continue;
    const sx = m.S[i] - m.NS[i], pool = sx + m.R[i] + 1;
    let prot = Math.round(g * Math.min(0.97, ve * boost * (1 - 0.7 * state.vaxEscape)) * (sx > 0 ? sx / pool : 0)); if (prot > sx) prot = sx > 0 ? sx : 0;
    m.S[i] -= prot; m.V[i] += prot; m.vax.doses[i] += g; used += g;
  }
  vx.stock -= used; vx.given += used;
  if (used > 0 && nat.vaxDay < 0) { nat.vaxDay = day; emit(state, { type: 'milestone', key: 'sim.nat.news.rollout_begins', sev: 'good', cine: 'rollout' }); }
}

const STANCE_FX = { candid: { cred: 0.02, info: -0.03, conf: -0.01 }, reassure: { conf: 0.02, alert: -0.02 }, warn: { alert: 0.04, fat: 0.01, econ: -0.003 } };
/** Apply a press-briefing stance (player's choice or the default when the slot passes). */
export function holdBriefing(state, world, stance, auto) {
  const nat = state.nat, br = nat.brief, nc = ncache(state, world), m = state.main, fx = STANCE_FX[stance];
  if (!fx) return false;
  const k = (br.last === stance ? 0.5 : 1) * (auto ? 0.6 : 1);                         // a repeated line yields half as much
  state.meters.cred = clamp01(state.meters.cred + (fx.cred || 0) * k); const ag = nat.agg, bad = ag.r7 > 1 && ag.r7 > 1.15 * ag.r21 ? 1 : ag.d7 > 0.5 ? 0.5 : 0.1;   // candour only stings when the news is bad
  state.meters.conf = clamp01(state.meters.conf + (fx.conf || 0) * k * (fx.conf < 0 ? bad : 1));
  for (const i of nc.nodes) {
    if (fx.info) m.info[i] = clamp(m.info[i] + fx.info * k, 0.01, 0.98);
    if (fx.alert) m.alert[i] = clamp01(m.alert[i] + fx.alert * k);
    if (fx.fat) m.fat[i] = clamp01(m.fat[i] + fx.fat * k);
    if (fx.econ) m.eco[i] = clamp(m.eco[i] + fx.econ * k, 0.2, 1);
    m.tru[i] = clamp(m.tru[i] + 0.004 * state.meters.cred * k, 0.05, 0.95);
  }
  if (stance === 'reassure') { br.watch = state.day + 14; br.base = Math.max(3, nat.agg.r7); }
  br.streak = br.last === stance ? br.streak + 1 : 1; br.last = stance; br.held++;
  br.due = state.day + (nat.phase >= 3 && nat.phase <= 4 ? 3 : 7);
  if (state.detect.detectDay >= 0 && state.detect.chk.comms < 0) state.detect.chk.comms = state.day;
  state.stats.briefings++;
  if (!auto) emit(state, { type: 'news', key: 'sim.nat.news.briefing.' + stance, sev: 'info' });
  return true;
}
function stepBriefing(state, world) {
  const br = state.nat.brief;
  if (br.watch >= 0) {
    if (state.nat.agg.r7 >= br.base * 2) { br.watch = -1; state.meters.cred = clamp01(state.meters.cred - 0.05); state.flags['nat.false_calm'] = (state.flags['nat.false_calm'] || 0) + 1;
      emit(state, { type: 'news', key: 'sim.nat.news.reassurance_backfired', sev: 'warn' }); } else if (state.day >= br.watch) br.watch = -1;
  }
  if (state.detect.detectDay < 0) { br.due = state.day + 3; return; }
  if (state.day > br.due) { br.missed++; holdBriefing(state, world, br.def, true); }          // the slot passed: the default line goes out
}

function stepPhase(state, world, nc) {
  const nat = state.nat, a = nat.agg, inc7 = a.r7 * 7e5 / nc.pop;
  let p = nat.phase;
  if (p < 1 && (a.rep > 0 || nat.impRep > 0)) p = 1;
  if (p < 2 && (a.rep >= 5 || a.r7 * 7 >= 3)) p = 2;
  if (p < 3 && inc7 > 0.5) p = 3;
  if (p === 3 && a.hospMax > 0.6) p = 4; else if (p === 4 && a.hospMax < 0.45 && a.r7 < nat.peakR7 * 0.6) p = 3;
  if (p >= 2 && p < 5 && nat.vx.given > nc.pop * 0.02) p = 5;
  if (p >= 3 && p < 6 && a.r7 < nat.peakR7 * 0.2 && (a.vax > 0.6 || state.day - nat.peakDay > 60)) p = 6;
  if (p >= 2 && p < 7 && nat.zeroDays >= 30) p = 7; else if (p === 7 && a.r7 * 7 >= 3) p = 6;
  if (p !== nat.phase) {
    if (p === 3 && nat.comDay < 0) nat.comDay = state.day;
    nat.phase = p; nat.phaseDay = state.day;
    emit(state, { type: 'milestone', key: 'sim.nat.phase.' + p, params: { phase: p }, phase: PHASE_IDS[p], sev: p === 3 || p === 4 ? 'critical' : 'info', cine: 'phase' });
    logT(state, 'phase', { phase: p });
  }
  if (state.flagPrefix) state.flags[state.flagPrefix + '.phase'] = nat.phase;
}

/** Mandate (commander confidence) driven by what happens at home, replacing the worldwide formula. */
function stepMandate(state, nc) {
  const nat = state.nat, a = nat.agg, me = state.meters, diff = DIFFICULTIES[state.config.difficulty];
  if (state.detect.detectDay < 0) return;
  const perceived = a.d7 + 0.3 * Math.max(0, nat.dTrue7 - a.d7);
  const sev = clamp(Math.log10(1 + perceived) / Math.log10(1 + nat.deathRef), 0, 1.3), saved = nat.savedFrac;
  let d = -0.0034 * diff.confLoss * sev * Math.max(0.05, 1 - Math.max(0, saved)) * (saved < 0 ? 1 - saved : 1) * (nat.strategy === 'coexist' ? 0.7 : 1);
  d -= 0.006 * Math.max(0, a.shEcon - 0.03 - a.econ) + 0.002 * Math.max(0, 0.8 - a.econ) + 0.004 * Math.max(0, 0.42 - a.trust) + 0.0015 * a.info * diff.confLoss;
  if (nat.strategy === 'zero' && a.r7 > 0.5) d -= 0.0006 * Math.log10(1 + a.r7 * 7) * diff.confLoss;       // a promise of zero is judged by every case
  if (sev < 0.25 && me.conf < 0.75) d += 0.0012;
  if (state.day - state.lastActionDay > 25 && a.act > 50) d -= 0.0016 * diff.confLoss;
  if (a.over > 0) d -= 0.0012 * Math.min(1, a.overPop * 3) * diff.confLoss;
  me.conf = clamp01(me.conf + d);
  // legislature: follows results and candour, punishes surprises; it also holds the purse
  const ly = meter(state, 'ly');
  addMeter(state, 'ly', 0.02 * (55 - ly) + 0.08 * (me.conf - 0.55) + 0.05 * (me.cred - 0.6) - 0.15 * Math.min(1, a.overPop * 3));
  state.res.funds += state.res.income * clamp((ly - 50) / 100, -0.4, 0.4);
  // cooperation recovers slowly on its own; strategy side effects
  addMeter(state, 'local', 0.012 * (58 - meter(state, 'local')));
  addMeter(state, 'priv', -0.03); addMeter(state, 'data', 0.01 * (55 - meter(state, 'data')));
  if (nat.strategy === 'zero') for (const i of nc.nodes) state.main.fat[i] = clamp01(state.main.fat[i] + 0.0006);
  else if (nat.strategy === 'coexist') for (const i of nc.nodes) state.main.fat[i] = clamp01(state.main.fat[i] - 0.001);
  state.savedFrac = saved;
}

/** Daily national step: runs after both epidemic lines and societies have advanced. */
export function stepNational(state, world, env) {
  const nat = state.nat, nc = ncache(state, world), wc = env.wc;
  aggregate(state, world, nc, wc);
  stepAlert(state, world, nc, wc);
  enforce(state, nc);
  stepBorder(state, world, nc, wc, env.xm || null);
  stepCapacity(state, world, nc, wc);
  stepVaccines(state, world, nc, wc);
  stepBriefing(state, world);
  stepPhase(state, world, nc);
  stepMandate(state, nc);
  // session of the legislature every ~90 days: a visible checkpoint for the HUD and for events
  if (state.day >= nat.session) { nat.session = state.day + 90; state.flags['nat.session'] = (state.flags['nat.session'] || 0) + 1; emit(state, { type: 'news', key: 'sim.nat.news.session', params: { ly: Math.round(meter(state, 'ly')) }, sev: 'info' }); }
}

// ------------------------------------------------------------------------------------------------ DSL providers
HOOKS.natVar = (state, world, name) => {
  const m = state.main, nat = state.nat;
  if (name.startsWith('world.')) {
    switch (name) {
      case 'world.repCases': return m.tot.rep; case 'world.repDeaths': return m.tot.repD; case 'world.cases7': return m.tot.r7 * 7; case 'world.deaths7': return m.tot.d7 * 7;
      case 'world.trust': return m.trust; case 'world.economy': return m.econ; case 'world.rt': return state.rtEst ?? 1; case 'world.vaxCoverage': return m.tot.vaxed;
      case 'world.countriesAffected': return m.tot.affected; case 'world.infodemic': return m.infodemic; default: return undefined;
    }
  }
  if (!nat) {                                           // global mode: "home" is the whole world
    const wc = wcache(world);
    switch (name) {
      case 'home.pop': return wc.totalPop; case 'home.repCases': return m.tot.rep; case 'home.repDeaths': case 'home.deaths': return m.tot.repD; case 'home.deathsTrue': return m.tot.dead;
      case 'home.deathsPerMillion': return m.tot.dead * 1e6 / wc.totalPop; case 'home.casesPerMillion': return m.tot.rep * 1e6 / wc.totalPop; case 'home.cases7': return m.tot.r7 * 7;
      case 'home.deaths7': return m.tot.d7 * 7; case 'home.incidence': return m.tot.r7 * 7e5 / wc.totalPop; case 'home.rt': return state.rtEst ?? 1; case 'home.trust': return m.trust;
      case 'home.economy': return m.econ; case 'home.infodemic': return m.infodemic; case 'home.vaxCoverage': return m.tot.vaxed; case 'home.nodesAffected': return m.tot.affected;
      case 'home.stringency': return m.tot.str; case 'home.hospOverloadDays': return state.stats.overloadDays; default: return name.startsWith('nat.') ? undefined : 0;
    }
  }
  const a = nat.agg;
  switch (name) {
    case 'home.pop': return nat.pop; case 'home.repCases': return a.rep; case 'home.repDeaths': case 'home.deaths': return a.repD; case 'home.deathsTrue': return a.dead;
    case 'home.deathsPerMillion': return a.dead * 1e6 / nat.pop; case 'home.casesPerMillion': return a.rep * 1e6 / nat.pop; case 'home.cases7': case 'home.local7': return a.r7 * 7;
    case 'home.deaths7': return a.d7 * 7; case 'home.cases60': return nat.c60; case 'home.incidence': return a.r7 * 7e5 / nat.pop; case 'home.imported7': return a.imp7 * 7;
    case 'home.rt': return rtFromEmas(a.r7, a.r21, state.path.serial) ?? (a.r7 > 0 ? 1 : 0);
    case 'home.hospLoad': return a.hospMax; case 'home.hospOverloadDays': return nat.overDays; case 'home.trust': return a.trust; case 'home.economy': return a.econ;
    case 'home.infodemic': return a.info; case 'home.fatigue': return a.fat; case 'home.compliance': return a.comp; case 'home.vaxCoverage': return a.vax; case 'home.nodesAffected': return a.affected;
    case 'home.stringency': return a.str; case 'home.zeroDays': return nat.zeroDays;
    case 'nat.alert': { let x = 0; for (const v of nat.alert.lv) if (v > x) x = v; return x; }
    case 'nat.alertSuggested': return nat.alert.suggested; case 'nat.phase': return nat.phase; case 'nat.friction': return 100 - meter(state, 'local'); case 'nat.strategy': return nat.strategy;
    case 'nat.traceLoad': return nat.trace.load; case 'nat.untraced': return nat.trace.untraced; case 'nat.isoLoad': return 1 - nat.iso.share;
    case 'nat.quarLoad': return nat.border.need / Math.max(1, nat.border.hotel + nat.border.facility);
    case 'nat.border.maxTier': { let x = 0; for (const k of Object.keys(nat.border.tiers)) if (nat.border.tiers[k] > x) x = nat.border.tiers[k]; return x; }
    case 'nat.border.minTier': { let x = 3; for (const k of Object.keys(nat.border.tiers)) if (nat.border.tiers[k] < x) x = nat.border.tiers[k]; return x; }
    case 'nat.vaxStock': return nat.vx.stock; case 'nat.vaxOrdered': { let x = 0; for (const o of nat.vx.orders) x += o.left; return x; }
    case 'nat.masksDays': return meter(state, 'supply');
    case 'nat.vaxLagDays': return nat.vaxLag || 0; case 'nat.peakBurn': return nat.peakBurn; case 'nat.closedDays': return nat.closedDays; case 'nat.rationing': return nat.sup.ration ? 1 : 0;
    case 'nat.briefings': return nat.brief.held; case 'nat.importedCaught': return nat.impRep; case 'nat.staffFree': return Math.max(0, nat.trace.cap - a.r7);
    default: return undefined;
  }
};

/** Set the alert level over a list of home-node slots; each county acknowledges after a friction-dependent delay. */
export function orderAlert(state, world, slots, level) {
  const nat = state.nat, nc = ncache(state, world), al = nat.alert, local = meter(state, 'local');
  const G = govOf(state), wc = wcache(world);
  const base = (local >= 80 ? 0 : local >= 50 ? 2 * (80 - local) / 30 : 2 + 4 * (50 - Math.max(20, local)) / 30) * G.delay;
  let last = 0, lastK = -1, declined = null;
  if (G.adopt !== 'order') {                             // the centre can only ask: each region answers for itself
    const r = requestAlert(state, G, al, slots, level, local, (k) => nc.align[k], (k) => wantLv(state.main, wc, nc.nodes[k]));
    slots = r.yes; declined = r.no.map((k) => world.countries[nc.nodes[k]].id);
    if (r.no.length) { state.flags['gov.declined'] = (state.flags['gov.declined'] || 0) + r.no.length; emit(state, { type: 'news', key: 'sim.gov.news.declined', params: { n: r.no.length, total: r.yes.length + r.no.length, level }, sev: 'warn' }); }
  }
  for (const k of slots) {
    const up = level > al.lv[k];
    al.lv[k] = level;
    const d = up ? Math.round(base * (0.4 + 1.2 * nc.align[k])) : 0;                     // easing is obeyed at once
    al.lax[k] = state.day + d; if (d === 0) al.eff[k] = level;
    if (d > last) { last = d; lastK = k; }
  }
  al.last = state.day;
  return { delay: last, lastNode: lastK >= 0 ? world.countries[nc.nodes[lastK]].id : null, ...(declined ? { adopted: slots.length, declined } : {}) };
}
export function homeSlots(state, world, scope) {
  const nc = ncache(state, world), wc = wcache(world);
  if (!scope || scope.kind === 'home' || scope.kind === 'global') return nc.nodes.map((_, k) => k);
  if (scope.kind === 'region') return nc.nodes.map((i, k) => (wc.regionOf[i] === scope.id ? k : -1)).filter((k) => k >= 0);
  if (scope.kind === 'country') { const k = nc.nodes.indexOf(Object.prototype.hasOwnProperty.call(world.byId, scope.id) ? world.byId[scope.id] : -1); return k >= 0 ? [k] : []; }
  return [];
}

HOOKS.natOp = (state, world, e, ci) => {
  const nat = state.nat, nc = ncache(state, world), set = e.mode === 'set', num = (cur) => (set ? e.x : cur + e.x);
  switch (e.k) {
    case 'alert': {
      const slots = e.scope === 'target' && ci >= 0 ? homeSlots(state, world, { kind: 'country', id: world.countries[ci].id }) : e.scope === 'region' && ci >= 0 ? homeSlots(state, world, { kind: 'region', id: world.countries[ci].region }) : homeSlots(state, world, null);
      orderAlert(state, world, slots, clamp(Math.round(set || e.mode === undefined ? e.x : (nat.alert.lv[slots[0]] || 0) + e.x), 0, 4)); break;
    }
    case 'tier': for (const r of nc.fRegions) nat.border.tiers[r] = clamp(Math.round(num(nat.border.tiers[r])), 0, 3); break;
    case 'test': nat.border.test = clamp(Math.round(num(nat.border.test)), 0, 2); break;
    case 'crew': nat.border.crew = clamp(Math.round(num(nat.border.crew)), 0, 2); break;
    case 'hotel': nat.border.hotel = Math.max(0, Math.round(num(nat.border.hotel))); break;
    case 'facility': nat.border.facility = Math.max(0, Math.round(num(nat.border.facility))); break;
    case 'isoBeds': nat.iso.beds = Math.max(0, Math.round(num(nat.iso.beds))); break;
    case 'traceStaff': nat.trace.staff = Math.max(10, Math.round(num(nat.trace.staff))); break;
    case 'tests': nat.sup.tests = Math.max(0, num(nat.sup.tests)); break;
    case 'antivirals': nat.sup.antiv = Math.max(0, num(nat.sup.antiv)); break;
    case 'vaxStock': if (e.x > 0 || set) { const add = set ? Math.max(0, e.x - nat.vx.stock) : e.x; nat.vx.ve = (nat.vx.ve * (nat.vx.stock + nat.vx.given) + (state.main.vax.ve || 0.65) * add) / Math.max(1, nat.vx.stock + nat.vx.given + add); }
      nat.vx.stock = Math.max(0, num(nat.vx.stock)); break;
    case 'vaxSlip': for (const o of nat.vx.orders) if (!o.done) o.eta += Math.round(e.x); break;
    case 'strategy': if (nat.strategy !== 'coexist') setStrategy(state, world, e.x >= 2 ? 'coexist' : e.x >= 1 ? 'zero' : 'none'); break;
    case 'wards': for (const r of Object.keys(nat.iso.wards)) nat.iso.wards[r] = clamp(Math.round(num(nat.iso.wards[r])), 0, 2); break;
    case 'maskProd': nat.sup.prod = clamp(num(nat.sup.prod), 0.2, 4); break;
    case 'ration': nat.sup.ration = e.x > 0 ? 1 : 0; break;
    default: break;
  }
};

export function setStrategy(state, world, s) {
  const nat = state.nat, p = state.flagPrefix || 'nat';
  nat.strategy = s; nat.strategyDay = state.day;
  state.flags['nat.zero'] = s === 'zero' ? 1 : 0; state.flags['nat.coexist'] = s === 'coexist' ? 1 : 0;
  state.flags[p + '.f.policy_zero'] = s === 'zero' ? 1 : 0; if (s === 'coexist') state.flags[p + '.f.policy_coexist'] = 1;
  emit(state, { type: 'milestone', key: 'sim.nat.news.strategy.' + s, sev: s === 'coexist' ? 'critical' : 'info', cine: s === 'coexist' ? 'coexist' : undefined });
}

// ------------------------------------------------------------------------------------------------ view
const r2 = (x) => Math.round(x * 100) / 100;
export function nationalView(state, world) {
  const nat = state.nat, nc = ncache(state, world), wc = wcache(world), m = state.main, a = nat.agg, b = nat.border, al = nat.alert, pin = state.natPin || { tier: 0, test: 0 };
  const G = govOf(state);
  let mx = 0; for (const v of al.lv) if (v > mx) mx = v;
  const s = nat.pop / 23.4e6; let clusters = 0; for (const i of nc.nodes) if (m.r7[i] * 7 >= 3) clusters++;
  const untr = a.r7 * nat.trace.untraced;
  const regionRisk = nc.fRegions.map((r) => {
    let cases = 0, pop = 0; for (const i of nc.fMembers[r]) { cases += m.r7[i] * 7; pop += wc.pop[i]; }
    const inc = cases * 1e5 / Math.max(1, pop);
    return { region: r, name: world.regions[r]?.name || null, tier: Math.max(b.tiers[r] || 0, pin.tier), setTier: b.tiers[r] || 0, arrivalsPerDay: Math.round(nc.arrivals[r] * BORDER_TIERS[Math.max(b.tiers[r] || 0, pin.tier)].vol),
      incidence: r2(inc), suggestedTier: inc > 80 ? 3 : inc > 15 ? 2 : inc > 1.5 ? 1 : 0 };
  });
  return {
    focus: focusView(state, world, nat, nc), governance: { id: G.id, adopt: G.adopt, enforce: G.enforce, binding: G.adopt === 'order' && G.enforce >= 1 },
    per100k: { cases: r2(a.rep * 1e5 / nat.pop), deaths: r2(a.repD * 1e5 / nat.pop), newCases7: r2(a.r7 * 7e5 / nat.pop), newDeaths7: r2(a.d7 * 7e5 / nat.pop), hospitalised: r2(a.hosp * 1e5 / nat.pop) },
    home: nat.home, population: nat.pop, phase: nat.phase, phaseId: PHASE_IDS[nat.phase], phaseDay: nat.phaseDay, strategy: nat.strategy,
    stage: natStage(nat), phaseKey: 'sim.nat.stage.' + natStage(nat), threat: natThreat(state, rtFromEmas(a.r7, a.r21, state.path.serial)),
    totals: { repCases: a.rep, repDeaths: a.repD, newCases7: Math.round(a.r7 * 7), newDeaths7: Math.round(a.d7 * 7), cases60: nat.c60, importedCaught: nat.impRep, importedCaught7: Math.round(a.imp7 * 7),
      incidence: r2(a.r7 * 7e5 / nat.pop), rt: rtFromEmas(a.r7, a.r21, state.path.serial), hospLoad: r2(a.hospMax), hospOverloadDays: nat.overDays, zeroDays: nat.zeroDays, countiesAffected: a.affected,
      vaxCoverage: r2(a.vax), trust: r2(a.trust), economy: r2(a.econ), infodemic: r2(a.info), fatigue: r2(a.fat), compliance: r2(a.comp) },
    meters: (state.mdefs || []).map((d) => ({ id: d.id, value: Math.round(state.flags[d.flag] ?? d.init), good: d.good, name: d.name || null, nameKey: d.nameKey || 'sim.nat.meter.' + d.id, flag: d.flag })),
    friction: Math.round(100 - meter(state, 'local')),
    alert: { level: mx, suggested: al.suggested, underDays: al.under, overDays: al.over,
      criteria: { clusters, untracedPerDay: r2(untr), untracedShare: r2(nat.trace.untraced), casesPerDay: r2(a.r7), level2: untr >= 0.3 || a.r7 * 7 >= 3, level3: clusters >= 3 || untr >= 10 * s, level4: a.r7 >= 100 * s && nat.trace.untraced > 0.5 },
      presets: ALERT_PRESETS },
    counties: nc.nodes.map((i, k) => ({ id: world.countries[i].id, ci: i, region: wc.regionOf[i], alert: al.lv[k], asked: al.ask ? al.ask[k] : 0, alertInForce: Math.max(al.eff[k], al.own[k]), ownAlert: al.own[k], pendingDays: al.eff[k] !== al.lv[k] ? Math.max(0, al.lax[k] - state.day) : 0,
      repCases: m.rc[i], repDeaths: m.rd[i], newCases7: Math.round(m.r7[i] * 7), incidence: r2(m.r7[i] * 7e5 / wc.pop[i]), hospLoad: r2(m.occ[i]), beds: Math.round(wc.bedCap[i] * (nat.bedMul ? nat.bedMul[k] : 1)),
      trust: r2(m.tru[i]), compliance: r2(m.comp[i]), fatigue: r2(m.fat[i]), vaxCoverage: r2(clamp01(m.vax.doses[i] / Math.max(1, wc.pop[i] - m.NS[i]))), alignment: r2(nc.align[k]) })),
    border: { test: Math.max(b.test, pin.test > 0 ? 1 : 0), crew: b.crew, arrivalQuarantineDays: b.q || 0, tiers: regionRisk, tierDefs: BORDER_TIERS, pinnedTier: pin.tier, hotelRooms: b.hotel, facilityBeds: b.facility, quarantineNeed: b.need, homeQuarantine: b.home,
      load: r2(b.need / Math.max(1, b.hotel + b.facility)), compliance: r2(b.comp), caughtToday: b.caught, closedShare: r2(b.closedShare || 0), closedDays: nat.closedDays,
      gateways: (world.national?.ports || []).map((p) => ({ id: p.id, ci: p.ci, kind: p.kind, lat: p.lat, lon: p.lon, name: p.name || null })) },
    tracing: { staff: nat.trace.staff, lent: nat.trace.lent, training: nat.trace.train.reduce((x, t) => x + t.n, 0), capacityPerDay: r2(nat.trace.cap), load: r2(nat.trace.load), untracedShare: r2(nat.trace.untraced) },
    isolation: { beds: nat.iso.beds, facilityShare: r2(nat.iso.share), homeCompliance: r2(nat.iso.comp), compensation: !!nat.iso.pay, pooledUntil: nat.iso.pool > state.day ? nat.iso.pool : null,
      wards: nc.hRegions.map((r) => { let cap = 0, used = 0; nc.nodes.forEach((i, k) => { if (wc.regionOf[i] === r) { cap += wc.bedCap[i] * (nat.bedMul ? nat.bedMul[k] : 1); used += m.H[i] + m.Hd[i]; } }); return { region: r, name: world.regions[r]?.name || null, level: nat.iso.wards[r] || 0, beds: Math.round(cap), occupied: used, load: r2(used / Math.max(1, cap)) }; }) },
    supplies: { gauge: Math.round(meter(state, 'supply')), production: r2(nat.sup.prod), rationing: !!nat.sup.ration, rapidTests: Math.round(nat.sup.tests), antivirals: Math.round(nat.sup.antiv) },
    vaccines: { worldReady: !!m.vax.ready, stock: Math.round(nat.vx.stock), given: Math.round(nat.vx.given), coverage: r2(a.vax), efficacy: nat.vx.ve ? r2(nat.vx.ve) : null, priority: nat.vx.priority, firstDoseDay: nat.vaxDay >= 0 ? nat.vaxDay : null,
      orders: nat.vx.orders.map((o) => ({ id: o.id, source: o.kind, doses: o.doses, remaining: o.left, eta: o.done ? null : o.eta, slips: o.slips || 0, done: !!o.done, awaitingApproval: o.kind === 'domestic' && !!o.ready && !o.eua })) },
    briefing: { dueDay: nat.brief.due, dueIn: Math.max(0, nat.brief.due - state.day), last: nat.brief.last || null, streak: nat.brief.streak, default: nat.brief.def, stances: BRIEF_STANCES, total: nat.brief.held, inPerson: nat.brief.held - nat.brief.missed, delegated: nat.brief.missed, held: nat.brief.held, missed: nat.brief.missed },
    legislature: { confidence: Math.round(meter(state, 'ly')), nextSession: nat.session },
    calendar: state.calNow ? { month: state.calNow.month, year: state.calNow.year, festivals: Object.keys(state.calNow.fest), mobility: state.calNow.mob } : null,
    counterfactual: state.detect.detectDay >= 0 && a.shDead > 20 ? { savedFrac: r2(nat.savedFrac) } : null,
  };
}
/** Focus-country meta for the HUD: whose game this is, its labels and how many units it has (since round 5). */
function focusView(state, world, nat, nc) {
  const f = world.national && world.national.focus && world.national.home === nat.home ? world.national.focus : null;
  return { id: nat.home, name: (world.national && world.national.home === nat.home && world.national.parent ? world.national.parent.name : world.countries[nc.nodes[0]].name) || null, units: nat.n, labels: f ? f.labels : {}, pack: !!f };
}
export { ncache as nationalCache, mflag };
