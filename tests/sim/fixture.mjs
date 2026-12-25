// Synthetic world following DESIGN §5.1 (used until / alongside the real src/data/world).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
function h01(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return (h >>> 0) / 4294967296; }
const REGION_OF = (c) => (c.continent === 'Africa' ? (c.lat > 18 ? 'emro' : 'afro') : c.continent === 'Europe' ? 'euro' : c.continent === 'North America' ? (c.lat > 25 ? 'namr' : 'lac') : c.continent === 'South America' ? 'lac'
  : c.continent === 'Oceania' ? 'wpro' : c.lon < 60 ? 'emro' : c.lon < 95 && c.lat < 38 ? 'searo' : c.lat > 45 ? 'euro' : 'wpro');
function dist(a, b) { const r = Math.PI / 180, x = Math.sin((b.lat - a.lat) * r / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin((b.lon - a.lon) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); }

/** Build a schema-complete synthetic world from assets/geo/countries.json (real pop / gdp / income; derived profiles). */
export function makeSyntheticWorld() {
  const raw = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/geo/countries.json'), 'utf8'));
  const cs = raw.map((c) => {
    const inc = c.income, q = (5 - inc) / 4, j = (k) => h01(c.id + k) - 0.5, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
    const gdpPc = c.gdp * 1e6 / Math.max(1, c.pop);
    const lat = Math.abs(c.lat);
    return { id: c.id, name: { zh: c.zh, en: c.en, ja: c.ja }, pop: Math.max(1000, c.pop), gdp: Math.max(1, c.gdp), gdpPc, income: inc, continent: c.continent, subregion: c.subregion, region: REGION_OF(c), lat: c.lat, lon: c.lon,
      beds: cl(0.6 + 4.5 * q + 3 * j('b'), 0.3, 13), icu: cl(1 + 22 * q + 8 * j('i'), 0.3, 40), docs: cl(0.2 + 3.4 * q + j('d'), 0.05, 6), medAge: cl(18 + 24 * q + 6 * j('m'), 15, 48),
      urban: cl(0.35 + 0.45 * q + 0.2 * j('u')), density: 30 + 400 * h01(c.id + 'den'), ghs: cl(22 + 50 * q + 16 * j('g'), 10, 90), gov: cl(0.25 + 0.6 * q + 0.2 * j('gv')), transp: cl(0.3 + 0.5 * q + 0.5 * j('t')),
      wash: cl(0.4 + 0.58 * q + 0.15 * j('w')), trust: cl(0.4 + 0.2 * q + 0.3 * j('tr'), 0.15, 0.85), vaxInfra: cl(0.55 + 0.4 * q + 0.25 * j('v')), airPax: Math.max(0.05, c.pop / 1e6 * (0.1 + 2.5 * q * q) * (0.6 + h01(c.id + 'a'))), tourism: cl(0.2 + 0.5 * h01(c.id + 'to')),
      climate: lat < 23 ? (h01(c.id + 'c') < 0.25 ? 'arid' : 'tropical') : lat < 35 ? (h01(c.id + 'c') < 0.5 ? 'arid' : 'temperate') : lat < 55 ? 'temperate' : lat < 66 ? 'continental' : 'polar',
      hemi: c.lat > 20 ? 'N' : c.lat < -20 ? 'S' : 'T', neighbors: [] };
  }).sort((a, b) => b.pop - a.pop);
  const byId = Object.create(null); cs.forEach((c, i) => { byId[c.id] = i; });
  const air = [], land = [], n = cs.length;
  for (let i = 0; i < n; i++) {
    const near = [];
    for (let j = 0; j < n; j++) if (j !== i) near.push([dist(cs[i], cs[j]), j]);
    near.sort((a, b) => a[0] - b[0]);
    for (const [d, j] of near.slice(0, 3)) if (d < 1800 && cs[i].continent === cs[j].continent && i < j || (d < 900 && i < j)) { land.push([i, j, Math.min(1, 400 / (d + 200))]); cs[i].neighbors.push(cs[j].id); cs[j].neighbors.push(cs[i].id); }
  }
  let mx = 0; const tmp = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const d = dist(cs[i], cs[j]), w = cs[i].airPax * cs[j].airPax / Math.pow(d + 300, 1.3);
    if (i < 25 || j < 60 ? w > 0.0008 : d < 2500 && w > 0.0004) tmp.push([i, j, w]);
    if (w > mx) mx = w;
  }
  for (const [i, j, w] of tmp) air.push([i, j, Math.min(1, w / mx)]);
  const regions = {};
  cs.forEach((c, i) => { (regions[c.region] ||= { name: { zh: c.region, en: c.region, ja: c.region }, members: [] }).members.push(i); });
  return { countries: cs, byId, cities: [], airports: [], links: { air, land }, regions };
}

/** Real world from src/data/world (null if that module does not exist yet). */
export async function loadRealWorld() {
  const mod = path.join(ROOT, 'src/data/world/index.js');
  if (!fs.existsSync(mod)) return null;
  const { buildWorld } = await import(pathToFileURL(mod).href);
  const rd = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/geo', f), 'utf8'));
  return buildWorld({ countries: rd('countries.json'), cities: rd('cities.json'), airports: rd('airports.json') });
}

let cached = null;
/** Preferred world for balance tests: the real one when available, else the synthetic fixture. */
export async function bestWorld() { if (!cached) cached = (await loadRealWorld()) || makeSyntheticWorld(); return cached; }
