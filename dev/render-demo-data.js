// Fake data for the renderer test bench (deterministic).
export const CITY = {
  taipei: [25.03, 121.56], tokyo: [35.68, 139.69], geneva: [46.2, 6.14], atlanta: [33.75, -84.39], stockholm: [59.33, 18.07],
  kinshasa: [-4.32, 15.31], wuhan: [30.59, 114.3], saoPaulo: [-23.55, -46.63], london: [51.5, -0.12], dubai: [25.25, 55.3],
  sydney: [-33.87, 151.2], lagos: [6.52, 3.37], delhi: [28.61, 77.2], nyc: [40.71, -74.0], la: [34.05, -118.24],
  singapore: [1.35, 103.82], joburg: [-26.2, 28.04], mexico: [19.43, -99.13], fiji: [-17.7, 178.0], anchorage: [61.2, -149.9],
};
// Taiwan: [lat, lon, ISO 3166-2:TW, COUNTYCODE]
export const TW_CITY = {
  taipei: [25.04, 121.56, 'TW-TPE', '63000'], newTaipei: [25.01, 121.46, 'TW-NWT', '65000'], keelung: [25.13, 121.74, 'TW-KEE', '10017'],
  taoyuan: [24.99, 121.3, 'TW-TAO', '68000'], hsinchuCity: [24.8, 120.97, 'TW-HSZ', '10018'], hsinchu: [24.7, 121.2, 'TW-HSQ', '10004'],
  miaoli: [24.56, 120.82, 'TW-MIA', '10005'], taichung: [24.15, 120.67, 'TW-TXG', '66000'], changhua: [24.07, 120.54, 'TW-CHA', '10007'],
  nantou: [23.9, 120.95, 'TW-NAN', '10008'], yunlin: [23.7, 120.43, 'TW-YUN', '10009'], chiayiCity: [23.48, 120.45, 'TW-CYI', '10020'],
  chiayi: [23.45, 120.6, 'TW-CYQ', '10010'], tainan: [23.0, 120.2, 'TW-TNN', '67000'], kaohsiung: [22.63, 120.3, 'TW-KHH', '64000'],
  pingtung: [22.55, 120.55, 'TW-PIF', '10013'], taitung: [22.76, 121.14, 'TW-TTT', '10014'], hualien: [23.98, 121.6, 'TW-HUA', '10015'],
  yilan: [24.75, 121.75, 'TW-ILA', '10002'], penghu: [23.57, 119.58, 'TW-PEN', '10016'], kinmen: [24.44, 118.33, 'TW-KIN', '09020'],
  lienchiang: [26.16, 119.95, 'TW-LIE', '09007'],
};
export const TW_ALIASES = Object.fromEntries(Object.values(TW_CITY).map(c => [c[2], c[3]]));

let seed = 7;
export const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) * 0.85;

export function fakeValues(ids, bias = 0.5) { const v = {}; for (const id of ids) if (rnd() < bias) v[id] = Math.pow(rnd(), 2.2); return v; }
export function fakeFlights(n) {
  const keys = Object.keys(CITY), out = [];
  for (let i = 0; i < n; i++) {
    const a = keys[Math.floor(rnd() * keys.length)]; let b = keys[Math.floor(rnd() * keys.length)];
    if (a === b) b = keys[(keys.indexOf(a) + 1) % keys.length];
    const jit = () => (rnd() - 0.5) * 14;
    out.push({ id: `f${i}`, from: [CITY[a][0] + jit(), CITY[a][1] + jit()], to: [CITY[b][0] + jit(), CITY[b][1] + jit()], load: rnd(), infected: rnd() < 0.25 ? rnd() : 0 });
  }
  return out;
}
export function fakeHotspots() {
  const kinds = ['outbreak', 'cluster', 'variant', 'contained'];
  return Object.entries(CITY).slice(0, 14).map(([k, ll], i) => ({ id: k, lat: ll[0], lon: ll[1], intensity: 0.2 + 0.8 * rnd(), kind: kinds[i % 4] }));
}
export const MARKERS = [
  { id: 'hq', lat: CITY.geneva[0], lon: CITY.geneva[1], kind: 'hq', label: 'MYSTIC HQ' },
  { id: 't1', lat: CITY.kinshasa[0], lon: CITY.kinshasa[1], kind: 'team', label: 'RRT-1' },
  { id: 'l1', lat: CITY.tokyo[0], lon: CITY.tokyo[1], kind: 'lab', label: 'BSL-4' },
  { id: 'o1', lat: CITY.wuhan[0], lon: CITY.wuhan[1], kind: 'origin', label: 'INDEX CASE' },
  { id: 't2', lat: CITY.taipei[0], lon: CITY.taipei[1], kind: 'team', label: 'FETP TPE' },
];
/** Embers: clusters around cities, kept on land with `onLand(lat, lon)`. `spread` in degrees, `stage` 0..1 grows the outbreak. */
export function fakeGlows(centres, n, spread, onLand, stage = 1, radiusKm = [18, 70]) {
  const out = [], save = seed; seed = 1234;
  for (let i = 0, guard = 0; i < n && guard < n * 12; guard++) {
    const c = centres[Math.floor(rnd() * centres.length)];
    const k = Math.abs(gauss());
    const lat = c[0] + gauss() * spread * (0.3 + k), lon = c[1] + gauss() * spread * (0.3 + k) * 1.2;
    if (!onLand(lat, lon)) continue;
    const order = i / n;                                        // earlier points ignite first
    const heat = Math.max(0, Math.min(1, (stage * 1.25 - order) * 3)) * (0.25 + 0.75 * Math.exp(-k * 1.5));
    out.push({ lat, lon, intensity: heat, radiusKm: radiusKm[0] + (radiusKm[1] - radiusKm[0]) * rnd() * (0.4 + 0.6 * heat) });
    i++;
  }
  seed = save;
  return out;
}
export const TW_MARKERS = [
  { id: 'cecc', lat: 25.043, lon: 121.52, kind: 'hq', label: 'CECC 指揮中心' },
  { id: 'lab', lat: 25.062, lon: 121.615, kind: 'lab', label: '昆陽實驗室' },
  { id: 'rc-c', lat: 24.15, lon: 120.68, kind: 'team', label: '中區管制中心' },
  { id: 'rc-s', lat: 22.99, lon: 120.21, kind: 'team', label: '南區管制中心' },
  { id: 'rc-k', lat: 22.63, lon: 120.32, kind: 'team', label: '高屏區管制中心' },
  { id: 'rc-e', lat: 23.99, lon: 121.6, kind: 'team', label: '東區管制中心' },
  { id: 'hosp', lat: 25.04, lon: 121.52, kind: 'hospital', label: '' },
  { id: 'cp', lat: 25.08, lon: 121.235, kind: 'checkpoint', label: '機場檢疫' },
];
export function twLinks() {
  const c = TW_CITY, L = (a, b, load, infected) => ({ id: `${a}-${b}`, from: [c[a][0], c[a][1]], to: [c[b][0], c[b][1]], load, infected });
  return [L('taipei', 'taoyuan', 1, 0.5), L('taipei', 'taichung', 0.9, 0.35), L('taichung', 'kaohsiung', 0.8, 0.1), L('taipei', 'kaohsiung', 0.7, 0.6),
    L('taipei', 'hualien', 0.4, 0), L('taipei', 'yilan', 0.6, 0.2), L('taichung', 'tainan', 0.5, 0), L('kaohsiung', 'pingtung', 0.5, 0),
    L('kaohsiung', 'penghu', 0.25, 0), L('taipei', 'kinmen', 0.3, 0.4), L('taipei', 'lienchiang', 0.15, 0), L('hualien', 'taitung', 0.3, 0),
    L('taoyuan', 'hsinchuCity', 0.8, 0.3), L('tainan', 'kaohsiung', 0.9, 0.15), L('taichung', 'nantou', 0.4, 0), L('chiayiCity', 'tainan', 0.5, 0.25)];
}
