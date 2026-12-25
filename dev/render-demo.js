// Renderer test bench: exercises every public method with fake data. Not shipped with the game.
import { createRenderer, LAYERS, QUALITY_ORDER } from '../src/render/index.js';

const $ = (id) => document.getElementById(id);
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
const params = new URLSearchParams(location.search);
const canvas = $('globe'), panel = $('panel'), status = $('status');
if (params.has('clean')) { panel.classList.add('hidden'); status.classList.add('hidden'); }

const CITY = {
  taipei: [25.03, 121.56], tokyo: [35.68, 139.69], geneva: [46.2, 6.14], atlanta: [33.75, -84.39], stockholm: [59.33, 18.07],
  kinshasa: [-4.32, 15.31], wuhan: [30.59, 114.3], saoPaulo: [-23.55, -46.63], london: [51.5, -0.12], dubai: [25.25, 55.3],
  sydney: [-33.87, 151.2], lagos: [6.52, 3.37], delhi: [28.61, 77.2], nyc: [40.71, -74.0], la: [34.05, -118.24],
  singapore: [1.35, 103.82], joburg: [-26.2, 28.04], mexico: [19.43, -99.13], fiji: [-17.7, 178.0], anchorage: [61.2, -149.9],
};

const r = await createRenderer(canvas, {
  quality: params.get('q') || 'high', assetsBase: '../assets/',
  onProgress(p, key) { $('loading-bar').style.width = `${Math.round(p * 100)}%`; $('loading-text').textContent = `${key || ''} ${Math.round(p * 100)}%`; },
});
$('loading').classList.add('done');
window.__r = r;
const log = { pick: null, hover: null, events: [] };
window.__log = log;
r.on('pick', (p) => { log.pick = p; r.setSelected(p.countryId); });
r.on('hover', (p) => { log.hover = p; });
for (const t of ['ready', 'contextlost', 'contextrestored', 'quality']) r.on(t, (p) => log.events.push([t, p]));

// ---------- fake data ----------
const ids = r.getCountryIds();
let seed = 7;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
function fakeValues(bias = 0.5) { const v = {}; for (const id of ids) { const x = rnd(); if (x < bias) v[id] = Math.pow(rnd(), 2.2); } return v; }
function seedAll() { for (const l of LAYERS) r.setCountryValues(l, fakeValues(l === 'trust' ? 1 : l === 'alert' ? 0.15 : 0.6)); }
seedAll();
window.__fakeValues = fakeValues;

function fakeFlights(n) {
  const keys = Object.keys(CITY), out = [];
  for (let i = 0; i < n; i++) {
    const a = keys[Math.floor(rnd() * keys.length)]; let b = keys[Math.floor(rnd() * keys.length)];
    if (a === b) b = keys[(keys.indexOf(a) + 1) % keys.length];
    const jit = () => (rnd() - 0.5) * 14;
    out.push({ id: `f${i}`, from: [CITY[a][0] + jit(), CITY[a][1] + jit()], to: [CITY[b][0] + jit(), CITY[b][1] + jit()], load: rnd(), infected: rnd() < 0.25 ? rnd() : 0 });
  }
  return out;
}
function fakeHotspots() {
  const kinds = ['outbreak', 'cluster', 'variant', 'contained'];
  return Object.entries(CITY).slice(0, 14).map(([k, ll], i) => ({ id: k, lat: ll[0], lon: ll[1], intensity: 0.2 + 0.8 * rnd(), kind: kinds[i % 4] }));
}
const MARKERS = [
  { id: 'hq', lat: CITY.geneva[0], lon: CITY.geneva[1], kind: 'hq', label: 'MYSTIC HQ' },
  { id: 't1', lat: CITY.kinshasa[0], lon: CITY.kinshasa[1], kind: 'team', label: 'RRT-1' },
  { id: 'l1', lat: CITY.tokyo[0], lon: CITY.tokyo[1], kind: 'lab', label: 'BSL-4' },
  { id: 'o1', lat: CITY.wuhan[0], lon: CITY.wuhan[1], kind: 'origin', label: 'INDEX CASE' },
  { id: 't2', lat: CITY.taipei[0], lon: CITY.taipei[1], kind: 'team', label: 'FETP TPE' },
];

// ---------- DOM labels via getScreenPosition ----------
const labelEls = new Map();
let labelled = [];
function setLabels(list) {
  labelled = list;
  for (const e of labelEls.values()) e.remove(); labelEls.clear();
  for (const m of list) { const e = el('div', m.label, 'lbl off'); $('labels').append(e); labelEls.set(m.id, e); }
}
const sp = { x: 0, y: 0, visible: false };
function updateLabels() {
  for (const m of labelled) {
    const e = labelEls.get(m.id); r.getScreenPosition(m.lat, m.lon, sp);
    e.classList.toggle('off', !sp.visible);
    if (sp.visible) e.style.transform = `translate(${Math.round(sp.x + 16)}px, ${Math.round(sp.y - 8)}px)`;
  }
}

// ---------- panel ----------
function section(title, buttons) {
  panel.append(el('h4', title));
  for (const [name, fn] of buttons) { const b = el('button', name); b.type = 'button'; b.addEventListener('click', () => fn(b)); panel.append(b); }
}
section('Quality', QUALITY_ORDER.map(q => [q, () => r.setQuality(q)]));
section('Layer', [...LAYERS, 'none'].map(l => [l, () => r.setActiveLayer(l)]).concat([['reshuffle', seedAll]]));
section('Data', [
  ['hotspots', () => r.setHotspots(fakeHotspots())], ['clear hs', () => r.setHotspots([])],
  ['flights 60', () => r.setFlights(fakeFlights(60))], ['flights 600', () => r.setFlights(fakeFlights(600))], ['clear fl', () => r.setFlights([])],
  ['markers', () => { r.setMarkers(MARKERS); setLabels(MARKERS); }], ['clear mk', () => { r.setMarkers([]); setLabels([]); }],
  ['highlight', () => r.setHighlighted(['FRA', 'DEU', 'ITA', 'ESP'])], ['clear hl', () => r.setHighlighted([])],
]);
section('Pulses', ['alert', 'spillover', 'success', 'nuke-level-bad'].map(k => [k, () => { const p = r.getCameraPose(); r.spawnPulse({ lat: p.lat, lon: p.lon, kind: k }); }]));
section('Transits', ['team', 'vaccine', 'supply', 'sample'].map((k, i) => [k, async (b) => {
  const dest = [CITY.kinshasa, CITY.delhi, CITY.saoPaulo, CITY.tokyo][i];
  b.classList.add('on'); await r.spawnTransit({ id: k, kind: k, from: CITY.geneva, to: dest, seconds: 5 }); b.classList.remove('on');
}]));
section('Camera', [
  ...['taipei', 'geneva', 'atlanta', 'kinshasa', 'fiji'].map(c => [c, () => r.flyTo({ lat: CITY[c][0], lon: CITY[c][1], distance: 1.7, seconds: 2.2 })]),
  ['→TWN', () => { r.setSelected('TWN'); r.flyToCountry('TWN'); }], ['→BRA', () => { r.setSelected('BRA'); r.flyToCountry('BRA'); }],
  ['far', () => r.flyTo({ distance: 4.2 })],
  ['title shots', () => r.playShots([
    { from: { lat: 8, lon: 60, distance: 1.45, tilt: 58 }, lat: 22, lon: 105, distance: 1.6, tilt: 52, seconds: 9 },
    { lat: 35, lon: 140, distance: 2.6, tilt: 20, seconds: 7 },
    { lat: 20, lon: -160, distance: 3.6, tilt: 0, roll: 0, seconds: 8, orbit: 4 },
  ])],
  ['orbit loop', () => r.playShots([{ from: { lat: 15, lon: 0, distance: 3.2, tilt: 8 }, lat: 15, lon: 0, distance: 3.2, tilt: 8, seconds: 60, orbit: 6, ease: 'linear' }], { loop: true })],
  ['stop shots', () => r.stopShots()],
  ['autorotate', (b) => { b.classList.toggle('on'); r.setAutoRotate(b.classList.contains('on')); }],
  ['interactive', (b) => { b.classList.toggle('on'); r.setInteractive(!b.classList.contains('on')); }],
  ['offset', (b) => { b.classList.toggle('on'); r.setViewOffset(b.classList.contains('on') ? 0.18 : 0, 0); }],
]);
let sunDay = 80.5, sunRun = false;
section('Look', [
  ['sun: camera', () => { sunRun = false; r.setSunMode('camera'); }], ['sun: noon UTC', () => { sunRun = false; r.setSunTime(sunDay = 172.5); }],
  ['sun: run', () => { sunRun = true; }],
  ['palette cvd', (b) => { b.classList.toggle('on'); r.setPalette(b.classList.contains('on') ? 'cvd' : 'default'); }],
  ['fx off', (b) => { b.classList.toggle('on'); r.setFx(b.classList.contains('on') ? { vignette: 0, grain: 0, ca: 0, dirt: 0 } : { vignette: 0.6, grain: 0.035 }); }],
  ['hide ui', () => { panel.classList.add('hidden'); status.classList.add('hidden'); }],
]);

// ---------- loop ----------
function fit() { r.resize(window.innerWidth, window.innerHeight, window.devicePixelRatio); }
window.addEventListener('resize', fit); fit();
let last = performance.now(), acc = 0, frames = 0, fps = 0;
window.__frames = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (sunRun) { sunDay += dt * 0.05; r.setSunTime(sunDay); }
  r.render(dt);
  updateLabels();
  window.__frames++;
  acc += dt; frames++;
  if (acc >= 0.5) {
    fps = frames / acc; acc = 0; frames = 0;
    const s = r.getStats(), p = r.getCameraPose();
    status.textContent = `${fps.toFixed(0)} fps · ${s.quality} · dpr ${s.pixelRatio.toFixed(2)} · ${s.drawCalls} calls · ${(s.triangles / 1000).toFixed(0)}k tris\n`
      + `cam ${p.lat.toFixed(1)}, ${p.lon.toFixed(1)} d${p.distance.toFixed(2)} tilt ${p.tilt.toFixed(0)}\n`
      + `hover ${log.hover?.countryId ?? '—'} · pick ${log.pick?.countryId ?? '—'}`;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
r.setActiveLayer(params.get('layer') || 'infection');
if (!params.has('bare')) { r.setHotspots(fakeHotspots()); r.setFlights(fakeFlights(36)); r.setMarkers(MARKERS); setLabels(MARKERS); }
