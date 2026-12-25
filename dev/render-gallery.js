// Look gallery: one "plate" per mood / effect / shot for human art review. Not shipped with the game.
// ?plate=<n> starts on a plate, &clean hides the caption, &q=<tier>, &auto cycles every 9 s.
import { createRenderer, QUALITY_ORDER } from '../src/render/index.js';
import { CITY, TW_CITY, TW_ALIASES, TW_MARKERS, fakeValues, fakeFlights, fakeGlows, twLinks, rnd } from './render-demo-data.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
if (params.has('clean')) document.body.classList.add('clean');
const r = await createRenderer($('globe'), { quality: params.get('q') || 'high', assetsBase: '../assets/' });
window.__r = r; window.__frames = 0;
const ids = r.getCountryIds();
const onLand = (la, lo) => !!r.countryAt(la, lo);
const centres = Object.values(CITY);
const embers = (stage, c = centres) => fakeGlows(c, 1200, 7, onLand, stage, [25, 110]);
const handsets = (c, n, spread) => fakeGlows(c, n, spread, onLand, 1, [1, 1]).map(g => ({ lat: g.lat, lon: g.lon, intensity: 0.4 + 0.6 * g.intensity }));
const infection = fakeValues(ids, 0.55);
const some = (list, v) => Object.fromEntries(list.map((id, i) => [id, typeof v === 'function' ? v(i) : v]));
const EU = ['FRA', 'DEU', 'ITA', 'ESP', 'GBR', 'POL', 'NLD', 'BEL', 'AUT', 'CHE', 'CZE', 'PRT'];
const ASIA = ['CHN', 'IND', 'THA', 'VNM', 'MMR', 'BGD', 'IDN', 'PHL', 'MYS', 'KOR', 'JPN'];

function reset() {
  r.stopShots(); r.exitTheater({ seconds: 0 });
  r.setMood({ grade: 'neutral', instant: true }); r.setFx({ dof: 0, nightFill: 1 }); r.setHandheld(0.6);
  r.setSafeArea(null, { instant: true }); r.setSunMode('camera'); r.setActiveLayer('infection'); r.setCountryValues('infection', infection);
  for (const ch of ['lights', 'belief', 'fog']) { r.setCountryChannel(ch, {}); r.setTheaterChannel(ch, {}); }
  r.setHotspots([]); r.setFlights([]); r.setMarkers([]); r.setCityGlows([]); r.setHandsets([]); r.setSelected(null);
  $('mock').classList.add('off'); $('bars').classList.remove('on');
}
async function theatre() {
  r.setTheaterKeyAliases(TW_ALIASES);
  r.setTheaterValues('infection', Object.fromEntries(Object.values(TW_CITY).map(c => [c[2], Math.pow(rnd(), 1.5) * (c[0] > 24.5 ? 1 : 0.55)])));
  await r.enterTheater('TWN', { seconds: 0 });
  r.setTheaterLabels('zh'); r.setMood({ grade: 'theatre', instant: true }); r.setMarkers(TW_MARKERS); r.setTheaterLinks(twLinks());
}
const PLATES = [
  ['Establishing shot', 'playEstablishing: the origin region rolls out of the night into low morning light.\nLetterbox-safe, pole-guarded.', async () => { $('bars').classList.add('on'); r.setCountryValues('infection', { CHN: 0.25 }); r.setMood({ grade: 'calm', instant: true }); r.playEstablishing({ lat: 30, lon: 112, seconds: 16 }); }],
  ['Calm — the hero Earth', 'Day side, cirrus, sea glint, three-layer limb. Grade: calm.', () => { r.setActiveLayer('none'); r.setMood({ grade: 'calm', instant: true }); r.setSunDirection(12, 60); r.setCameraPose({ lat: 22, lon: 88, distance: 2.7, tilt: 6 }); }],
  ['The night is not a void', 'Earthshine, moonlit limb, warm city lights. nightFill 1.', () => { r.setActiveLayer('none'); r.setSunDirection(-5, -120); r.setCameraPose({ lat: 38, lon: 15, distance: 2.2, tilt: 10 }); }],
  ['Lockdown: the lights go out', 'setCountryChannel("lights"): France, Italy, Spain, Germany under lockdown — what remains is sparse and cold.', () => { r.setActiveLayer('none'); r.setSunDirection(-5, -120); r.setCameraPose({ lat: 38, lon: 15, distance: 2.2, tilt: 10 }); r.setCountryChannel('lights', some(['FRA', 'ITA', 'ESP', 'DEU'], 1)); r.setMood({ grade: 'tension' }); }],
  ['Tension — heat that breathes', 'Terrain-preserving choropleth, inward isolines, embers, layered flights.', () => { r.setMood({ grade: 'tension', instant: true }); r.setSunDirection(8, 170); r.setCameraPose({ lat: 24, lon: 100, distance: 2.4, tilt: 14 }); r.setCityGlows(embers(0.8)); r.setFlights(fakeFlights(120)); r.setHotspots([{ id: 'a', lat: 30.6, lon: 114.3, intensity: 0.9, kind: 'outbreak' }, { id: 'b', lat: 28.6, lon: 77.2, intensity: 0.6, kind: 'cluster' }, { id: 'c', lat: 13.7, lon: 100.5, intensity: 0.5, kind: 'variant' }]); }],
  ['Crisis', 'Grade: crisis. A nuke-level-bad pulse: anamorphic streak, halation, shake.', () => { r.setMood({ grade: 'crisis', instant: true }); r.setSunDirection(10, 20); r.setCameraPose({ lat: 14, lon: 62, distance: 3.0 }); r.setCityGlows(embers(1)); setTimeout(() => r.spawnPulse({ lat: 20, lon: 78, kind: 'nuke-level-bad' }), 600); }],
  ['Phantom — belief without a virus', 'Amber belief haze over countries with zero infection; handset screens waking on the night side. Grade: phantom.', () => { r.setActiveLayer('none'); r.setMood({ grade: 'phantom', instant: true }); r.setSunDirection(0, -70); r.setCameraPose({ lat: 22, lon: 112, distance: 2.1, tilt: 12 }); r.setCountryChannel('belief', some(ASIA, (i) => 1 - i * 0.07)); r.setHandsets(handsets([CITY.taipei, CITY.wuhan, CITY.tokyo, CITY.singapore, CITY.delhi, [23.1, 113.3], [31.2, 121.5], [14.6, 121], [37.5, 127], [21, 105.8]], 1800, 3.2)); }],
  ['Mystery — fog of war', 'setCountryChannel("fog"): where surveillance is blind, colour drains and the picture breaks into grain.', () => { r.setMood({ grade: 'mystery', instant: true }); r.setSunDirection(5, 40); r.setCameraPose({ lat: 4, lon: 22, distance: 2.3, tilt: 8 }); r.setCountryValues('infection', fakeValues(ids, 0.8)); r.setCountryChannel('fog', some(['COD', 'CAF', 'SSD', 'TCD', 'AGO', 'COG', 'SDN', 'NER', 'MLI', 'SOM', 'ZMB'], 1)); }],
  ['Paper mode', 'Warm, low-contrast grade for the downtime chapters. No embers, no flights — the systems are off.', () => { r.setMood({ grade: 'paper', instant: true }); r.setSunDirection(15, 100); r.setCameraPose({ lat: 24, lon: 121, distance: 1.9, tilt: 18 }); }],
  ['Eras: archive · kodachrome · videotape', 'Three historical grades, cycling every 3 s (1918 newsreel sepia, mid-century reversal film, broadcast tape).', () => { r.setSunDirection(15, 0); r.setCameraPose({ lat: 40, lon: -30, distance: 2.6 }); let i = 0; const g = ['archive', 'kodachrome', 'videotape']; r.setMood({ grade: g[0], instant: true }); timer = setInterval(() => r.setMood({ grade: g[++i % 3], seconds: 1.2 }), 3000); }],
  ['Grief', 'Near-monochrome, lifted cold blacks, heavy vignette.', () => { r.setMood({ grade: 'grief', instant: true }); r.setSunDirection(0, 150); r.setCameraPose({ lat: 10, lon: 20, distance: 3.2 }); r.setCityGlows(embers(0.5)); }],
  ['Triumph', 'Warm highlights, open vignette; immunity layer.', () => { r.setMood({ grade: 'triumph', instant: true }); r.setActiveLayer('immunity'); r.setCountryValues('immunity', fakeValues(ids, 0.9)); r.setSunDirection(15, -60); r.setCameraPose({ lat: 20, lon: -80, distance: 2.6, tilt: 8 }); }],
  ['Decision framing', 'setSafeArea({ right: 0.42, anchor: [0.5, 0.45] }): the subject sits in the space the panel leaves free; the globe shrinks only if it would not fit.', () => { $('mock').classList.remove('off'); r.setMood({ grade: 'tension', instant: true }); r.setSunDirection(10, 60); r.setSafeArea({ right: 0.42, top: 0.06, bottom: 0.08, anchor: [0.5, 0.47] }); r.setSelected('IND'); r.flyTo({ lat: 22, lon: 80, distance: 2.5, seconds: 2.5 }); }],
  ['Rack focus push-in', 'Shot fields dof + focus: the sharp band travels from the horizon down to the subject.', () => { $('bars').classList.add('on'); r.setSunDirection(20, 20); r.setFlights(fakeFlights(60)); r.playShots([{ from: { lat: 6, lon: 58, distance: 1.5, tilt: 60, dof: 0.9, focus: 0.3 }, lat: 14, lon: 74, distance: 1.42, tilt: 56, dof: 0.9, focus: 0.72, seconds: 9 }], { loop: true }); }],
  ['Integrity glitch', 'glitch(): a few scan-line bands tear for ~0.12 s and colour drains. Fires every 2.5 s here.', () => { r.setMood({ grade: 'phantom', instant: true }); r.setSunDirection(0, 90); r.setCameraPose({ lat: 24, lon: 118, distance: 2.3 }); timer = setInterval(() => r.glitch(1, 0.14), 2500); }],
  ['Taiwan theatre', 'Holographic relief, county extrusion by value, name cards, HSR, beacons, the room mirrored in the glass.', async () => { await theatre(); r.setCameraPose({ lat: 23.75, lon: 120.8, distance: 3.1, tilt: 50, heading: -14 }); }],
  ['Theatre — the Central Range', 'Relief exaggerated ≈ 7×; tilt-shift.', async () => { await theatre(); r.setCameraPose({ lat: 23.9, lon: 121.0, distance: 1.25, tilt: 72, heading: 28, dof: 0.6 }); }],
  ['Theatre — offshore', 'Kinmen and Matsu at their true positions off the Fujian coast; Penghu, Lanyu, Green Island.', async () => { await theatre(); r.setTheaterSelected('TW-KIN'); r.setCameraPose({ lat: 24.6, lon: 119.3, distance: 1.9, tilt: 58, heading: -55 }); }],
  ['Theatre — belief haze', 'setTheaterChannel("belief"): a rumour over Changhua and Yunlin with nothing beneath it.', async () => { await theatre(); r.setActiveLayer('none'); r.setMood({ grade: 'phantom', instant: true }); r.setTheaterChannel('belief', { 'TW-CHA': 1, 'TW-YUN': 0.8, 'TW-TXG': 0.5, 'TW-NAN': 0.4 }); r.setCameraPose({ lat: 23.9, lon: 120.6, distance: 1.7, tilt: 58, heading: 20 }); }],
];
window.__plates = PLATES.length;
let cur = 0, timer = 0;
async function show(n) {
  cur = (n + PLATES.length) % PLATES.length;
  clearInterval(timer); reset();
  const [title, note, fn] = PLATES[cur];
  $('cap-title').textContent = `${cur + 1}. ${title}`; $('cap-note').textContent = note; $('count').textContent = `${cur + 1} / ${PLATES.length}`;
  await fn();
}
window.__plate = show;
$('prev').addEventListener('click', () => show(cur - 1)); $('next').addEventListener('click', () => show(cur + 1));
let auto = params.has('auto') ? setInterval(() => show(cur + 1), 9000) : 0;
$('auto').classList.toggle('on', !!auto);
$('auto').addEventListener('click', () => { if (auto) { clearInterval(auto); auto = 0; } else auto = setInterval(() => show(cur + 1), 9000); $('auto').classList.toggle('on', !!auto); });
for (const q of QUALITY_ORDER) { const o = document.createElement('option'); o.value = o.textContent = q; if (q === r.getQuality()) o.selected = true; $('quality').append(o); }
$('quality').addEventListener('change', () => r.setQuality($('quality').value));
window.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') show(cur + 1); else if (e.key === 'ArrowLeft') show(cur - 1); });
function fit() { r.resize(innerWidth, innerHeight, devicePixelRatio); }
window.addEventListener('resize', fit); fit();
let last = performance.now();
(function frame(now) { r.render(Math.min(0.1, (now - last) / 1000)); last = now; window.__frames++; requestAnimationFrame(frame); })(last);
await r.preloadTheater();
await show((+params.get('plate') || 1) - 1);
