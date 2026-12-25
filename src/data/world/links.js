// Mobility graph: air (hub-weighted doubly-constrained gravity model) and land (border gravity model).
import { INTL_SHARE, INTL_DEFAULT } from './profiles.js';
import { parseBorders } from './borders.js';

const RAD = Math.PI / 180;
const EARTH_KM = 6371;
const GAMMA = 1.15;          // distance decay
const MIN_KM = 400;          // short hops go by road/rail, so decay is flat below this
const TOP_K = 12;            // partners each country keeps (union of both sides)
const SINKHORN_ITERS = 12;

// Affinity multipliers: diaspora, language, labour, pilgrimage and tourism corridors that distance alone misses.
const TIES = `
  FRA:DZA*8 MAR*7 TUN*7 SEN*7 CIV*7 CMR*6 MLI*7 BEN*7 GAB*7 COG*6 MDG*7 TGO*5 BFA*6 NER*5 GIN*5 TCD*5 CAF*7 DJI*4 LBN*4 NCL*3 ATF*9 VUT*2
  GBR:IRL*3 IND*4 PAK*7 BGD*4 NGA*6 GHA*7 KEN*4 ZAF*4 AUS*2 USA*5 CYP*3 JAM*4 SLE*8 GMB*6 ZWE*5 CAN*1.5 FLK*20 CYN*3
  ESP:ARG*4 COL*4 PER*4 ECU*5 VEN*5 CUB*5 DOM*3 BOL*5 GNQ*9 MAR*2 GBR*2 DEU*1.5 URY*4 PRY*4 SAH*6
  PRT:BRA*6 AGO*12 MOZ*8 GNB*12 FRA*2 LUX*2 CHE*1.5 TLS*2
  BEL:COD*10 RWA*6 BDI*8 MAR*3
  DEU:TUR*3 KOS*3 POL*1.5 KAZ*2 AFG*2
  ITA:ALB*4 ROU*2 ERI*4 ETH*2 SOM*2 LBY*2
  RUS:KAZ*4 UZB*6 TJK*10 KGZ*8 ARM*6 AZE*3 BLR*4 TKM*3 MDA*3 TUR*2 CYP*3 PRK*8 MNG*2 THA*1.5
  USA:MEX*2 CAN*1.5 DOM*3 JAM*3 HTI*5 SLV*4 GTM*3 HND*4 PRI*4 PHL*4 IND*3 KOR*3 JPN*5 DEU*4 FRA*4 NLD*3 TWN*3 CHN*4 ISR*3 LBR*8 GUY*4 BHS*3 NIC*2 CUB*0.6 NGA*3 ETH*3 VNM*3 BLZ*4 CRI*2
  SAU:EGY*3 PAK*4 IND*3 BGD*7 IDN*5 JOR*2 SDN*5 YEM*6 PHL*5 MAR*2 TUR*2 NGA*4 ETH*2 MYS*2 ISR*0.01
  ARE:IND*3 PAK*4 BGD*4 PHL*3 EGY*2 LKA*3 NPL*4 AFG*5 SDN*3 SOM*6 SOL*8 KEN*2 GBR*2 IRN*2 ETH*3 UGA*3 QAT*0.7 ZAF*2 IRQ*2 SYR*3
  QAT:NPL*8 IND*3 BGD*4 PHL*3 LKA*3 SDN*2 PAK*2 GBR*1.5
  KWT:EGY*4 IND*3 BGD*4 PHL*2
  OMN:IND*3 BGD*4 PAK*3 TZA*2
  TUR:CYN*15 AZE*3 UZB*2 IRQ*2 SOM*6 LBY*4 TKM*5 GEO*2 PSX*2 SEN*1.5 NER*2 SYR*0.5
  ETH:DJI*4 SOM*4 SOL*8 SDS*6 ERI*4 TCD*3 COD*2.5 UGA*2 TZA*2 KEN*1.5 BDI*3 RWA*2 NGA*2 MWI*4 ZMB*2 ZWE*2 CAF*3 NER*2 COG*2 MDG*2
  KEN:UGA*2 TZA*2 RWA*2 SDS*4 SOM*3 BDI*3 COD*2
  ZAF:ZWE*3 ZMB*3 MOZ*3 NAM*4 BWA*4 LSO*9 SWZ*9 MWI*3 AGO*2 MDG*2 NGA*2 COD*2
  CIV:BFA*2 MLI*2 SEN*2 GIN*2 LBR*3 SLE*2 BEN*2 TGO*2
  TGO:GAB*2 COD*2 NER*3 MLI*2
  MAR:SAH*12 SEN*2 MRT*4 MLI*2 GIN*2
  CHN:MYS*3 THA*2.5 JPN*2 KOR*2 VNM*2 TWN*2.5 KHM*3 MMR*3 LAO*3 PRK*30 AUS*2 MNG*3 ETH*2 AGO*2 BRA*2 IDN*1.5
  JPN:TWN*3 KOR*2 THA*2 VNM*1.5 MNG*2
  KOR:VNM*3 PHL*2 MNG*4 THA*1.5 UZB*3 PRK*0
  TWN:VNM*2.5 THA*1.5 MYS*1.5 PHL*1.5 KHM*1.5 MMR*1.5 PRK*0
  MYS:IDN*4 IND*2 BGD*3 BRN*8 AUS*3 LKA*2 NPL*3 VNM*2 PHL*2 MMR*2 GBR*1.5 TLS*2
  THA:MMR*3 LAO*4 KHM*3 IND*1.5 BTN*5 NPL*1.5
  IND:NPL*4 BTN*12 LKA*3 BGD*3 PAK*0.01 AFG*3
  AUS:NZL*5 FJI*7 VUT*12 SLB*15 PNG*10 NCL*8 IDN*3 TLS*8 IND*2 USA*2 LKA*1.5
  NZL:FJI*5 VUT*4 NCL*2
  FJI:VUT*4 SLB*4
  PAN:COL*2 VEN*4 CUB*3 CRI*2 HTI*3 NIC*2 ECU*2 DOM*2 GUY*3
  CUB:CAN*4 VEN*2 NIC*2
  TTO:GUY*8 SUR*5 JAM*2 VEN*2
  NLD:SUR*20 IDN*1.5
  DNK:GRL*60 ISL*4 NOR*2 SWE*2
  ISL:GRL*20
  BRA:ARG*2 PRY*3 URY*3 BOL*2 AGO*2
  CHL:FLK*30 ARG*2 PER*2 BOL*2
  ISR:EGY*0.1 IRN*0 IRQ*0 LBN*0 SYR*0 YEM*0 KWT*0 PSX*0.2 LBY*0 DZA*0 PAK*0 AFG*0
  EGY:PSX*10 SDN*4 LBY*3 JOR*2 SYR*3
  JOR:PSX*10 IRQ*2 SYR*2
  PRK:USA*0 JPN*0
  RUS:UKR*0.02 GEO*0.4
  ARM:AZE*0 TUR*0.2
  CYP:CYN*0 TUR*0.01 GRC*4
  MDG:ATF*4
  IRN:IRQ*4 AFG*4 SYR*4`;

// Holiday destinations: huge volumes from rich origins, little traffic with low-income countries.
const LEISURE = new Set(['ESP', 'GRC', 'PRT', 'HRV', 'CYP', 'MEX', 'DOM', 'ITA']);

/** Haversine-equivalent great-circle distance in km. */
export function distanceKm(a, b) {
  const c = Math.sin(a.lat * RAD) * Math.sin(b.lat * RAD)
    + Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.cos((a.lon - b.lon) * RAD);
  return EARTH_KM * Math.acos(Math.max(-1, Math.min(1, c)));
}

/** Population-weighted centre of the major cities (so Canada or Russia are not placed in the tundra). */
function travelCentres(countries, cities) {
  const acc = countries.map(() => [0, 0, 0]);
  for (const t of cities) {
    const v = acc[t.ci], k = Math.cos(t.lat * RAD) * t.pop;
    v[0] += k * Math.cos(t.lon * RAD);
    v[1] += k * Math.sin(t.lon * RAD);
    v[2] += Math.sin(t.lat * RAD) * t.pop;
  }
  return acc.map((v, i) => {
    const n = Math.hypot(...v);
    if (n > 0) return v.map((x) => x / n);
    const { lat, lon } = countries[i], k = Math.cos(lat * RAD);
    return [k * Math.cos(lon * RAD), k * Math.sin(lon * RAD), Math.sin(lat * RAD)];
  });
}

function applyTies(f, byId, n) {
  for (const line of TIES.trim().split('\n')) {
    const [a, list] = line.trim().split(':');
    const i = byId[a];
    if (i === undefined) continue;
    for (const item of list.split(' ')) {
      const [b, k] = item.split('*');
      const j = byId[b];
      if (j === undefined) continue;
      f[i * n + j] *= +k;
      f[j * n + i] *= +k;
    }
  }
}

/** Scale links so the largest weight is 1; round to 6 significant digits; sort strongest first. */
function normalise(links) {
  let max = 0;
  for (const l of links) if (l[2] > max) max = l[2];
  return links
    .map(([i, j, w]) => [i, j, Number((w / max).toPrecision(6))])
    .sort((a, b) => b[2] - a[2] || a[0] - b[0] || a[1] - b[1]);
}

export function buildAirLinks(countries, cities, airports, byId) {
  const n = countries.length;
  const centre = travelCentres(countries, cities);
  // Hub strength 0..1 from the country's largest airport: transfers favour hub-to-hub routes.
  const hub = new Float64Array(n);
  for (const a of airports) if (a.weight > hub[a.ci]) hub[a.ci] = a.weight;
  const target = countries.map((c) => Math.max(1e-4, c.airPax * (INTL_SHARE[c.id] ?? INTL_DEFAULT)));

  const f = new Float64Array(n * n);
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const a = centre[i], b = centre[j];
      const km = EARTH_KM * Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
      const leisure = (LEISURE.has(countries[i].id) && countries[j].income >= 4)
        || (LEISURE.has(countries[j].id) && countries[i].income >= 4) ? 0.15 : 1;
      const same = countries[i].region === countries[j].region ? 1.4 : 1;
      const w = (leisure * same * (1 + 1.5 * Math.sqrt(hub[i] * hub[j]))) / Math.max(MIN_KM, km) ** GAMMA;
      f[i * n + j] = f[j * n + i] = w;
    }
  }
  applyTies(f, byId, n);

  // Symmetric Sinkhorn balancing: each country's total flow approaches its international passenger volume.
  const x = target.map((t) => Math.sqrt(t));
  const next = new Float64Array(n);
  for (let it = 0; it < SINKHORN_ITERS; it++) {
    for (let i = 0; i < n; i++) {
      let s = 0;
      for (let j = 0, o = i * n; j < n; j++) s += f[o + j] * x[j];
      next[i] = Math.sqrt(x[i] * (target[i] / s));
    }
    for (let i = 0; i < n; i++) x[i] = next[i];
  }

  const keep = new Uint8Array(n * n);
  const flow = (i, j) => f[i * n + j] * x[i] * x[j];
  const row = [];
  for (let i = 0; i < n; i++) {
    row.length = 0;
    for (let j = 0; j < n; j++) if (j !== i && f[i * n + j] > 0) row.push([j, flow(i, j)]);
    row.sort((a, b) => b[1] - a[1] || a[0] - b[0]);
    for (let k = 0; k < TOP_K && k < row.length; k++) keep[Math.min(i, row[k][0]) * n + Math.max(i, row[k][0])] = 1;
  }
  const links = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (keep[i * n + j]) links.push([i, j, flow(i, j)]);
  return normalise(links);
}

/** Returns { links, neighbors } where neighbors maps ci → sorted id[]. */
export function buildLandLinks(countries, byId) {
  const { pairs, neighbors } = parseBorders();
  const links = [];
  for (const [a, b, factor] of pairs) {
    const i = byId[a], j = byId[b];
    if (i === undefined || j === undefined) continue;
    const A = countries[i], B = countries[j];
    // The smaller side limits crossings; dense border belts and wealth raise them.
    const w = factor * Math.min(A.pop, B.pop) ** 0.7 * Math.max(A.pop, B.pop) ** 0.2
      * (Math.min(A.density, 400) * Math.min(B.density, 400)) ** 0.15 * (A.gdpPc * B.gdpPc) ** 0.1;
    links.push([Math.min(i, j), Math.max(i, j), w]);
  }
  return {
    links: normalise(links),
    neighbors: countries.map((c) => (neighbors[c.id] || []).filter((id) => byId[id] !== undefined).sort()),
  };
}
