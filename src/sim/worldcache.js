// Derived, read-only per-world lookup tables (never stored in the game state; rebuilt on demand).
import { hash01 } from './rng.js';
import { NPIS, NPI_COUNT } from './catalogs.js';
import { ROUTES } from './scenarios.js';

const CACHE = new WeakMap();
const num = (v, d) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);

function haversineKm(la1, lo1, la2, lo2) {
  const r = Math.PI / 180, dLa = (la2 - la1) * r, dLo = (lo2 - lo1) * r;
  const a = Math.sin(dLa / 2) ** 2 + Math.cos(la1 * r) * Math.cos(la2 * r) * Math.sin(dLo / 2) ** 2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(a)));
}

export function wcache(world) {
  let wc = CACHE.get(world);
  if (wc) return wc;
  const cs = world.countries, n = cs.length;
  wc = {
    n, pop: new Array(n), gdp: new Array(n), ghs: new Array(n), careQ: new Array(n), txAcc: new Array(n), ipc: new Array(n),
    stance: new Array(n), resp: new Array(n), seasPhase: new Array(n), seasAmp: new Array(n), rainPhase: new Array(n),
    contact: new Array(n), air: new Array(n), land: new Array(n), nbr: new Array(n), regionOf: new Array(n),
    capTrace: new Array(n), capTest: new Array(n), delay: new Array(n), ascBase: new Array(n), ttiBase: new Array(n),
    bedCap: new Array(n), ageDev: new Array(n), vaxCap: new Array(n), totalPop: 0, totalGdp: 0, regionIds: Object.keys(world.regions || {}),
  };
  const airSum = new Array(n).fill(0);
  for (const [a, b, w] of world.links?.air || []) { airSum[a] += w; airSum[b] += w; }
  for (let i = 0; i < n; i++) {
    const c = cs[i];
    const pop = Math.max(1000, Math.round(num(c.pop, 1e6)));
    const ghs = clamp(num(c.ghs, 40), 5, 95) / 100;
    const income = clamp(num(c.income, 3), 1, 5);
    wc.pop[i] = pop; wc.totalPop += pop;
    wc.gdp[i] = Math.max(1, num(c.gdp, pop * 0.005)); wc.totalGdp += wc.gdp[i];
    wc.ghs[i] = ghs;
    const docs = clamp(num(c.docs, 1.5) / 4, 0, 1);
    wc.careQ[i] = clamp(0.95 - (income - 1) * 0.17 + (docs - 0.4) * 0.15, 0.12, 0.97);
    wc.txAcc[i] = clamp(0.92 - (income - 1) * 0.17, 0.15, 0.95);
    wc.ipc[i] = 0.2 + 0.6 * ghs;
    wc.stance[i] = 0.72 + 0.5 * hash01('stance:' + c.id);
    wc.resp[i] = 0.5 + 0.5 * clamp(num(c.gov, 0.5), 0, 1);
    const hemi = c.hemi || (num(c.lat, 0) > 15 ? 'N' : num(c.lat, 0) < -15 ? 'S' : 'T');
    wc.seasPhase[i] = hemi === 'S' ? 197 : 15;                 // day-of-year of the winter peak
    wc.seasAmp[i] = hemi === 'T' ? 0.3 : 1;
    wc.rainPhase[i] = hemi === 'S' ? 30 : hemi === 'N' ? 213 : 150; // peak of the warm/rainy season
    wc.contact[i] = 0.82 + 0.3 * clamp(num(c.urban, 0.55), 0, 1);
    wc.ageDev[i] = num(c.medAge, 30) - 30;
    wc.capTrace[i] = pop * 2e-6 * (0.4 + 2.2 * ghs) + 3;
    wc.capTest[i] = pop * (2e-5 + 5e-4 * ghs) + 5;
    wc.delay[i] = 2.5 + 7 * (1 - ghs);
    wc.ascBase[i] = 0.1 + 0.5 * ghs;
    wc.ttiBase[i] = 0.15 + 0.6 * ghs;
    wc.bedCap[i] = Math.max(20, pop * num(c.beds, 2) / 1000 * 0.3 + pop * num(c.icu, 5) / 1e5 * 2);
    wc.vaxCap[i] = pop * (0.0015 + 0.0075 * clamp(num(c.vaxInfra, 0.6), 0, 1));
    wc.air[i] = []; wc.land[i] = []; wc.nbr[i] = [];
    wc.regionOf[i] = c.region || null;
  }
  // Air: annual passengers → daily international departures, split across links by weight.
  for (const [a, b, w] of world.links?.air || []) {
    if (!(w > 0) || a === b) continue;
    const outA = num(cs[a].airPax, 1) * 1e6 / 365 * 0.22, outB = num(cs[b].airPax, 1) * 1e6 / 365 * 0.22;
    const t = 0.5 * (outA * w / airSum[a] + outB * w / airSum[b]);
    wc.air[a].push(b, t); wc.air[b].push(a, t);
  }
  for (const [a, b, w] of world.links?.land || []) {
    if (!(w > 0) || a === b) continue;
    const t = Math.min(60000, w * 1.5e-4 * Math.min(wc.pop[a], wc.pop[b]));
    wc.land[a].push(b, t); wc.land[b].push(a, t);
  }
  // Domestic links of a composed national world (since round 2): absolute effective travellers per day, no border in between.
  if (Array.isArray(world.links?.dom) && world.links.dom.length) {
    wc.dom = Array.from({ length: n }, () => []);
    for (const [a, b, t] of world.links.dom) { if (!(t > 0) || a === b || !wc.dom[a] || !wc.dom[b]) continue; wc.dom[a].push(b, t); wc.dom[b].push(a, t); }
  }
  for (let i = 0; i < n; i++) {
    const seen = new Set();
    for (const id of cs[i].neighbors || []) { const j = world.byId[id]; if (j != null && j !== i) seen.add(j); }
    for (let k = 0; k < wc.land[i].length; k += 2) seen.add(wc.land[i][k]);
    if (wc.dom) for (let k = 0; k < wc.dom[i].length; k += 2) if (wc.dom[i][k + 1] >= 1500) seen.add(wc.dom[i][k]);
    wc.nbr[i] = [...seen];
  }
  CACHE.set(world, wc);
  return wc;
}

export function distanceKm(world, ci, cj) {
  const a = world.countries[ci], b = world.countries[cj];
  return haversineKm(a.lat, a.lon, b.lat, b.lon);
}

// --- Scenario-derived tables (cached per resolved scenario object) -------------------------------------------
const SC_CACHE = new WeakMap();
const GENERIC_LADDER = [[0, 1], [8, 1], [0, 2], [1, 1], [5, 1], [8, 2], [4, 1], [1, 2], [5, 2], [6, 1], [4, 2], [9, 1], [6, 2],
  [7, 1], [1, 3], [5, 3], [4, 3], [9, 2], [7, 2], [6, 3], [7, 3], [9, 3]];

/** effW[n] = route-weighted efficacy of NPI n at level 3; ladders = ordered [npiIdx, level] rungs governments climb. */
export function scTables(sc) {
  let t = SC_CACHE.get(sc);
  if (t) return t;
  const effW = new Array(NPI_COUNT).fill(0);
  for (let k = 0; k < NPI_COUNT; k++) for (let r = 0; r < ROUTES.length; r++) effW[k] += (sc.routes[ROUTES[r]] || 0) * NPIS[k].eff[r];
  if (sc.npiBoost) for (let k = 0; k < NPI_COUNT; k++) { const b = sc.npiBoost[NPIS[k].id]; if (typeof b === 'number' && b >= 0) effW[k] = Math.min(0.85, effW[k] * b); }   // setting-driven spread (e.g. schools)
  const rungs = [];
  for (let k = 0; k < NPI_COUNT; k++) {
    const benefit = NPIS[k].imp ? (k === 8 ? 0.08 : 0.2) : effW[k];
    if (benefit < 0.03) continue;
    for (let l = 1; l <= 3; l++) rungs.push([k, l, benefit / ((NPIS[k].econ + 0.004 + NPIS[k].fat * 0.01) * l ** 1.4)]);
  }
  rungs.sort((a, b) => b[2] - a[2] || a[0] - b[0] || a[1] - b[1]);
  const lv = Math.min(1, Math.sqrt(sc.ifr * 8));
  t = {
    effW, specific: rungs.map((r) => [r[0], r[1]]), generic: GENERIC_LADDER,
    lethality: lv, fearMax: 0.12 + 0.36 * lv,
    traceability: (1 - sc.asymp) * (1 - sc.presym * 0.7) * Math.min(1, Math.max(0.3, sc.serial / 8)),
    visible: 1 - sc.asymp * 0.85,
  };
  SC_CACHE.set(sc, t);
  return t;
}

/** Day-of-year (0..364) of game day 0 from an ISO date string, without using Date. */
export function isoDayOfYear(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
  if (!m) return 0;
  const cum = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  return (cum[clamp(+m[2], 1, 12) - 1] + clamp(+m[3], 1, 31) - 1) % 365;
}
