// World data builder (contract: docs/DESIGN.md §5.1). Pure: no DOM, fs, Date or randomness in buildWorld.
import {
  PROFILES, PROFILE_COLUMNS, CLIMATE_CODES, INCOME_FALLBACK, AIRPAX_PER_CAPITA,
} from './profiles.js';
import { NAME_OVERRIDES } from './names.js';
import { REGIONS, fallbackRegion } from './regions.js';
import { parseAirportCountry, HUB_PAX, SCALE_PAX, EXTRA_AIRPORTS, EXTRA_CITIES } from './airports.js';
import { buildAirLinks, buildLandLinks, distanceKm } from './links.js';

export { HQ_SITES } from './hq.js';
export { distanceKm };

const HEMI_OVERRIDES = { PRY: 'S', BGD: 'T' };   // population centre / seasonality differs from the label point

function hemisphere(id, lat, climate) {
  if (HEMI_OVERRIDES[id]) return HEMI_OVERRIDES[id];
  const limit = climate === 'arid' ? 20 : 23.45;   // subtropical deserts have a real cool season
  if (lat > limit) return 'N';
  if (lat < -limit) return 'S';
  return 'T';
}

function fallbackProfile(c) {
  const row = [...(INCOME_FALLBACK[c.income] || INCOME_FALLBACK[4])];
  row[PROFILE_COLUMNS.indexOf('airPax')] = (c.pop / 1e6) * (AIRPAX_PER_CAPITA[c.income] ?? 0.12);
  const lat = Math.abs(c.lat);
  row[PROFILE_COLUMNS.indexOf('climate')] = lat < 23.5 ? 'T' : lat < 50 ? 'M' : lat < 66 ? 'C' : 'P';
  return row;
}

function buildCountry(c, regionOf) {
  const row = PROFILES[c.id] || fallbackProfile(c);
  const p = {};
  PROFILE_COLUMNS.forEach((k, i) => { p[k] = row[i]; });
  const climate = CLIMATE_CODES[p.climate];
  return {
    id: c.id,
    name: {
      zh: NAME_OVERRIDES.zh[c.id] || c.zh, en: NAME_OVERRIDES.en[c.id] || c.en, ja: NAME_OVERRIDES.ja[c.id] || c.ja,
    },
    pop: c.pop,
    gdp: c.gdp,
    gdpPc: Math.round((c.gdp * 1e6) / Math.max(1, c.pop)),
    income: c.income,
    continent: c.continent,
    subregion: c.subregion,
    region: regionOf[c.id] || fallbackRegion(c),
    lat: c.lat,
    lon: c.lon,
    beds: p.beds,
    icu: p.icu,
    docs: p.docs,
    medAge: p.medAge,
    urban: p.urbanPct / 100,
    density: p.density,
    ghs: p.ghs,
    gov: p.gov,
    transp: p.transp,
    wash: p.wash,
    trust: p.trust,
    vaxInfra: p.vaxInfra,
    airPax: p.airPax,
    tourism: p.tourism,
    climate,
    hemi: hemisphere(c.id, c.lat, climate),
    neighbors: [],
  };
}

function buildAirports(source, countries, byId) {
  const lookup = parseAirportCountry();
  const nearest = (a) => {
    let best = 0, d = Infinity;
    countries.forEach((c, i) => { const k = distanceKm(a, c); if (k < d) { d = k; best = i; } });
    return best;
  };
  const out = [], seen = new Set();
  const add = (iata, ci, lat, lon, pax) => {
    if (seen.has(iata)) return;
    seen.add(iata);
    out.push({ iata, ci, lat, lon, weight: Number(Math.min(1, pax / HUB_PAX.ATL).toPrecision(4)) });
  };
  for (const a of source) {
    add(a.iata, byId[lookup[a.iata]] ?? nearest(a), a.lat, a.lon, HUB_PAX[a.iata] ?? SCALE_PAX[a.scale] ?? 1.5);
  }
  for (const [iata, id, lat, lon, pax] of EXTRA_AIRPORTS) {
    if (byId[id] !== undefined) add(iata, byId[id], lat, lon, HUB_PAX[iata] ?? pax ?? 1);
  }
  // An unlisted regional field must not outweigh the whole country's traffic.
  for (const a of out) {
    if (HUB_PAX[a.iata] === undefined) a.weight = Math.min(a.weight, Number((countries[a.ci].airPax / HUB_PAX.ATL).toPrecision(4)));
  }
  return out;
}

/**
 * Build the immutable World from parsed assets/geo/*.json.
 * @param {{countries: object[], cities: object[], airports: object[]}} geo
 */
export function buildWorld({ countries: geoCountries, cities: geoCities, airports: geoAirports }) {
  const regionOf = {};
  for (const [rid, r] of Object.entries(REGIONS)) for (const id of r.ids.split(' ')) regionOf[id] = rid;

  const countries = [...geoCountries]
    .sort((a, b) => b.pop - a.pop || (a.id < b.id ? -1 : 1))
    .map((c) => buildCountry(c, regionOf));
  const byId = {};
  countries.forEach((c, i) => { byId[c.id] = i; });

  const cities = [];
  for (const t of geoCities) {
    if (byId[t.c] !== undefined) cities.push({ name: t.name, ci: byId[t.c], lat: t.lat, lon: t.lon, pop: t.pop, cap: t.cap });
  }
  const covered = new Set(cities.map((t) => t.ci));
  for (const [name, id, lat, lon, pop, cap] of EXTRA_CITIES) {
    const ci = byId[id];
    if (ci !== undefined && !covered.has(ci)) cities.push({ name, ci, lat, lon, pop, cap });
  }

  const airports = buildAirports(geoAirports, countries, byId);
  const land = buildLandLinks(countries, byId);
  countries.forEach((c, i) => { c.neighbors = land.neighbors[i]; });
  const air = buildAirLinks(countries, cities, airports, byId);

  const regions = {};
  for (const [rid, r] of Object.entries(REGIONS)) regions[rid] = { name: { ...r.name }, members: [] };
  countries.forEach((c, i) => regions[c.region].members.push(i));

  return { countries, byId, cities, airports, links: { air, land: land.links }, regions };
}

/** Browser loader: fetches the three geodata files (same origin) and builds the World. */
export async function loadWorld(baseUrl = './') {
  const base = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const get = async (name) => {
    const res = await fetch(`${base}assets/geo/${name}.json`);
    if (!res.ok) throw new Error(`Failed to load ${name}.json (HTTP ${res.status})`);
    return res.json();
  };
  const [countries, cities, airports] = await Promise.all(['countries', 'cities', 'airports'].map(get));
  return buildWorld({ countries, cities, airports });
}
