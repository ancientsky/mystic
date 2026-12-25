// Taiwan national-mode node set (22 counties/cities). Pure JS: no DOM, fs, Date or randomness.
// Nodes extend the DESIGN.md §5.1 Country shape. See docs/TAIWAN_BIBLE.md for provenance and integration notes.
import { COUNTY_COLUMNS, COUNTY_ROWS, COUNTY_META, TW_REGIONS } from './counties.js';
import { COMMUTE, RAIL, AIR, SEA } from './links.js';
import { PORTS, VENUES } from './ports.js';

export { PORTS, VENUES } from './ports.js';
export const NTD_PER_USD = 32;

function buildNode(key, geoIds) {
  const p = {};
  COUNTY_COLUMNS.forEach((k, i) => { p[k] = COUNTY_ROWS[key][i]; });
  const m = COUNTY_META[key];
  if (geoIds && !geoIds.has(m.code)) throw new Error(`taiwan geo: missing county code ${m.code}`);
  return {
    id: `TW-${key}`, code: m.code, parent: 'TWN', name: { ...m.name },
    pop: p.pop, gdp: Math.round((p.gdpPc * p.pop) / 1e6), gdpPc: p.gdpPc, income: 2,          // 2 = parent TWN in countries.json
    continent: 'Asia', subregion: 'Eastern Asia', region: `tw_${p.region}`,
    lat: p.lat, lon: p.lon, area: p.area, density: Math.round(p.pop / p.area),
    beds: p.beds, icu: p.icu, docs: p.docs, medAge: p.medAge, urban: p.urban, elderly: p.elderly,
    ghs: 63, gov: 0.84, transp: 0.78, wash: p.wash, trust: p.trust, vaxInfra: p.vaxInfra,
    airPax: m.airPax, tourism: p.tourism, climate: p.climate, hemi: 'N',                      // winter respiratory season island-wide
    neighbors: [],
    tw: {
      region: p.region, townships: p.townships, indigTownships: p.indigTownships,
      indigShare: Number((p.indigTownships / p.townships).toFixed(3)),
      migrants: p.migrants, respHosp: p.respHosp, isoHosp: p.isoHosp, aiir: p.aiir, medCentres: p.medCentres,
      offshore: m.offshore, hsr: m.hsr, tra: m.tra, park: m.park, aegypti: m.aegypti,
      nightMarkets: p.nightMarkets, temples: p.temples,
    },
  };
}

/**
 * Build the 22-node Taiwan set.
 * @param {{id: string}[]|null} taiwanGeo parsed assets/geo/taiwan.json; used only to verify that every node has geometry
 */
export function buildTaiwan(taiwanGeo) {
  const geoIds = taiwanGeo ? new Set(Object.values(taiwanGeo).map((g) => g.id)) : null;
  const keys = Object.keys(COUNTY_ROWS).sort((a, b) => COUNTY_ROWS[b][0] - COUNTY_ROWS[a][0] || (a < b ? -1 : 1));
  const nodes = keys.map((k) => buildNode(k, geoIds));
  const byId = {}, byCode = {}, ix = {};
  nodes.forEach((n, i) => { byId[n.id] = i; byCode[n.code] = i; ix[keys[i]] = i; });

  const conv = (list) => list.map(([a, b, w]) => {
    const i = ix[a], j = ix[b];
    if (i === undefined || j === undefined || i === j) throw new Error(`taiwan links: bad pair ${a}-${b}`);
    return i < j ? [i, j, w] : [j, i, w];
  }).sort((x, y) => y[2] - x[2]);
  const links = { commute: conv(COMMUTE), rail: conv(RAIL), air: conv(AIR), sea: conv(SEA) };

  // Every commuting pair is a land neighbour (or shares a direct mountain/tunnel road).
  const nb = nodes.map(() => new Set());
  for (const [i, j] of links.commute) { nb[i].add(nodes[j].id); nb[j].add(nodes[i].id); }
  nodes.forEach((n, i) => { n.neighbors = [...nb[i]].sort(); });

  const regions = {};
  for (const [rid, r] of Object.entries(TW_REGIONS)) {
    regions[`tw_${rid}`] = { name: { ...r.name }, centre: { ...r.centre }, seat: `TW-${r.seat}`, members: [] };
  }
  nodes.forEach((n, i) => regions[n.region].members.push(i));

  return {
    nodes, byId, byCode, links, regions,
    ports: PORTS.map((p) => ({ ...p, name: { ...p.name }, ci: byId[p.county] })),
    venues: VENUES.map((v) => ({ ...v, name: { ...v.name }, ci: byId[v.county] })),
  };
}
