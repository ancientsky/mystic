// Renderer test bench: exercises every public method with fake data. Not shipped with the game.
// URL flags: ?q=low|medium|high|ultra  &clean (no panel)  &bare (no fake overlays)  &layer=<name>  &theater (start on the table)
import { createRenderer, LAYERS, QUALITY_ORDER, MOOD_GRADES } from '../src/render/index.js';
import { CITY, TW_CITY, TW_ALIASES, TW_MARKERS, MARKERS, rnd, fakeValues, fakeFlights, fakeHotspots, fakeGlows, twLinks } from './render-demo-data.js';

const $ = (id) => document.getElementById(id);
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
const params = new URLSearchParams(location.search);
const canvas = $('globe'), panel = $('panel'), status = $('status');
if (params.has('clean')) { panel.classList.add('hidden'); status.classList.add('hidden'); }

const r = await createRenderer(canvas, {
  quality: params.get('q') || 'high', assetsBase: '../assets/',
  onProgress(p, key) { $('loading-bar').style.width = `${Math.round(p * 100)}%`; $('loading-text').textContent = `${key || ''} ${Math.round(p * 100)}%`; },
});
$('loading').classList.add('done');
window.__r = r;
const log = { pick: null, hover: null, events: [] };
window.__log = log;
r.on('pick', (p) => { log.pick = p; if (r.isTheater()) r.setTheaterSelected(p.countyId); else r.setSelected(p.countryId); });
r.on('hover', (p) => { log.hover = p; });
for (const t of ['ready', 'contextlost', 'contextrestored', 'quality']) r.on(t, (p) => log.events.push([t, p]));

// ---------- fake data ----------
const ids = r.getCountryIds();
function seedAll() { for (const l of LAYERS) r.setCountryValues(l, fakeValues(ids, l === 'trust' ? 1 : l === 'alert' ? 0.15 : 0.6)); }
seedAll();
window.__fakeValues = (bias) => fakeValues(ids, bias);
const glowCentres = Object.values(CITY).filter((c, i) => i % 2 === 0 || i < 8);
const worldGlows = (stage) => fakeGlows(glowCentres, 1400, 7, (la, lo) => !!r.countryAt(la, lo), stage, [25, 110]);
const twCentres = Object.values(TW_CITY).slice(0, 17);
const twGlows = (stage) => fakeGlows(twCentres, 700, 0.11, (la, lo) => !!r.countyAt(la, lo), stage, [1.5, 5]);
function seedTheater() {
  r.setTheaterKeyAliases(TW_ALIASES);
  for (const l of LAYERS) {
    const v = {};
    for (const c of Object.values(TW_CITY)) if (l !== 'alert' || rnd() < 0.2) v[c[2]] = l === 'infection' ? Math.pow(rnd(), 1.6) * (c[0] > 24.6 ? 1 : 0.6) : Math.pow(rnd(), 1.4);
    r.setTheaterValues(l, v);
  }
}
window.__demo = { worldGlows, twGlows, seedTheater, TW_CITY, TW_MARKERS, twLinks, CITY };

// ---------- DOM labels via getScreenPosition ----------
const labelEls = new Map();
let labelled = [];
function setLabels(list) {
  labelled = list.filter(m => m.label);
  for (const e of labelEls.values()) e.remove(); labelEls.clear();
  for (const m of labelled) { const e = el('div', m.label, 'lbl off'); $('labels').append(e); labelEls.set(m.id, e); }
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
const toggle = (b) => { b.classList.toggle('on'); return b.classList.contains('on'); };
function section(title, buttons) {
  panel.append(el('h4', title));
  for (const [name, fn] of buttons) { const b = el('button', name); b.type = 'button'; b.addEventListener('click', () => fn(b)); panel.append(b); }
}
section('Quality', QUALITY_ORDER.map(q => [q, () => r.setQuality(q)]));
section('Layer', [...LAYERS, 'none'].map(l => [l, () => r.setActiveLayer(l)]).concat([['reshuffle', () => { seedAll(); seedTheater(); }]]));
section('Data (active space)', [
  ['hotspots', () => r.setHotspots(r.isTheater() ? Object.entries(TW_CITY).slice(0, 9).map(([k, c], i) => ({ id: k, lat: c[0], lon: c[1], intensity: 0.2 + 0.8 * rnd(), kind: ['outbreak', 'cluster', 'variant', 'contained'][i % 4] })) : fakeHotspots())],
  ['clear hs', () => r.setHotspots([])],
  ['flights 60', () => r.setFlights(fakeFlights(60))], ['flights 600', () => r.setFlights(fakeFlights(600))], ['clear fl', () => r.setFlights([])],
  ['markers', () => { const m = r.isTheater() ? TW_MARKERS : MARKERS; r.setMarkers(m); setLabels(m); }], ['clear mk', () => { r.setMarkers([]); setLabels([]); }],
  ['highlight', () => r.setHighlighted(['FRA', 'DEU', 'ITA', 'ESP'])], ['clear hl', () => r.setHighlighted([])],
  ['glows 30%', () => r.setCityGlows(r.isTheater() ? twGlows(0.3) : worldGlows(0.3))], ['glows 100%', () => r.setCityGlows(r.isTheater() ? twGlows(1) : worldGlows(1))],
  ['clear glows', () => r.setCityGlows([])],
]);
section('Pulses', ['alert', 'spillover', 'success', 'nuke-level-bad'].map(k => [k, () => { const p = r.getCameraPose(); r.spawnPulse({ lat: p.lat, lon: p.lon, kind: k }); }]));
section('Transits', ['team', 'vaccine', 'supply', 'sample'].map((k, i) => [k, async (b) => {
  const T = r.isTheater(), from = T ? TW_CITY.taipei : CITY.geneva;
  const dest = T ? [TW_CITY.hualien, TW_CITY.kaohsiung, TW_CITY.kinmen, TW_CITY.taichung][i] : [CITY.kinshasa, CITY.delhi, CITY.saoPaulo, CITY.tokyo][i];
  b.classList.add('on'); await r.spawnTransit({ id: k, kind: k, from: [from[0], from[1]], to: [dest[0], dest[1]], seconds: 5 }); b.classList.remove('on');
}]));
section('Camera', [
  ...['taipei', 'geneva', 'atlanta', 'kinshasa', 'fiji'].map(c => [c, () => r.flyTo({ lat: CITY[c][0], lon: CITY[c][1], distance: r.isTheater() ? 1.2 : 1.7, seconds: 2.2 })]),
  ['→TWN', () => { r.setSelected('TWN'); r.flyToCountry('TWN'); }], ['→BRA', () => { r.setSelected('BRA'); r.flyToCountry('BRA'); }],
  ['far', () => r.flyTo({ distance: 4.2 })],
  ['title shots', () => r.playShots([
    { from: { lat: 8, lon: 60, distance: 1.45, tilt: 58, dof: 0.6 }, lat: 22, lon: 105, distance: 1.6, tilt: 52, dof: 0.6, seconds: 9 },
    { lat: 35, lon: 140, distance: 2.6, tilt: 20, seconds: 7 },
    { lat: 20, lon: -160, distance: 3.6, tilt: 0, roll: 0, seconds: 8, orbit: 4 },
  ])],
  ['dolly zoom', () => r.playShots([{ from: { lat: 23.7, lon: 121, distance: 2.6, fov: 36 }, dollyZoom: 14, seconds: 4 }, { dollyZoom: 36, seconds: 3, shake: 0.4 }])],
  ['orbit loop', () => r.playShots([{ from: { lat: 15, lon: 0, distance: 3.2, tilt: 8 }, lat: 15, lon: 0, distance: 3.2, tilt: 8, seconds: 60, orbit: 6, ease: 'linear' }], { loop: true })],
  ['stop shots', () => r.stopShots()],
  ['autorotate', (b) => r.setAutoRotate(toggle(b))],
  ['interactive', (b) => r.setInteractive(!toggle(b))],
  ['offset', (b) => r.setViewOffset(toggle(b) ? 0.18 : 0, 0)],
  ['handheld', (b) => r.setHandheld(toggle(b) ? 1 : 0)], ['shake', () => r.shake(1, 0.8)],
]);
let sunDay = 80.5, sunRun = false;
section('Look', [
  ['sun: camera', () => { sunRun = false; r.setSunMode('camera'); }], ['sun: noon UTC', () => { sunRun = false; r.setSunTime(sunDay = 172.5); }],
  ['sun: run', () => { sunRun = true; }],
  ['palette cvd', (b) => r.setPalette(toggle(b) ? 'cvd' : 'default')],
  ['fx off', (b) => r.setFx(toggle(b) ? { vignette: 0, grain: 0, ca: 0, dirt: 0, sharpen: 0, streak: 0, rays: 0 } : { vignette: 0.6, grain: 0.035, sharpen: 0.3, streak: 0.55, rays: 0.5 })],
  ['tilt-shift', (b) => r.setFx({ dof: toggle(b) ? 0.8 : 0 })],
  ['hide ui', () => { panel.classList.add('hidden'); status.classList.add('hidden'); }],
]);
section('Mood', MOOD_GRADES.map(g => [g, () => r.setMood({ grade: g, amount: 1 })]));
{
  const pick = (n) => Object.fromEntries(ids.filter(() => rnd() < 0.18).slice(0, n).map(id => [id, 0.5 + 0.5 * rnd()]));
  let lab = 0;
  section('Round 3', [
    ['establishing', () => r.playEstablishing({ lat: 30, lon: 112 })],
    ['safe area →', () => r.setSafeArea({ right: 0.42, anchor: [0.5, 0.47] })],
    ['safe area off', () => r.setSafeArea(null)],
    ['lockdown', () => r.setCountryChannel('lights', pick(40))],
    ['belief', () => r.setCountryChannel('belief', pick(30))],
    ['fog', () => r.setCountryChannel('fog', pick(30))],
    ['clear channels', () => { for (const c of ['lights', 'belief', 'fog']) { r.setCountryChannel(c, {}); r.setTheaterChannel(c, {}); } r.setHandsets([]); }],
    ['handsets', () => r.setHandsets((r.isTheater() ? twGlows(1) : worldGlows(1)).map(g => ({ lat: g.lat, lon: g.lon, intensity: 0.5 + 0.5 * g.intensity })))],
    ['glitch', () => r.glitch(1, 0.14)],
    ['sun assist', () => r.setFraming({ sunAssist: 0.6 })],
    ['tw labels', () => r.setTheaterLabels(['zh', 'en', null][lab++ % 3])],
    ['tw belief', () => r.setTheaterChannel('belief', { 'TW-CHA': 1, 'TW-YUN': 0.8, 'TW-TXG': 0.5 })],
  ]);
}
section('Taiwan theatre', [
  ['enter', async (b) => { b.classList.add('on'); seedTheater(); await r.enterTheater('TWN'); b.classList.remove('on'); r.setMarkers(TW_MARKERS); setLabels(TW_MARKERS); r.setTheaterLinks(twLinks()); }],
  ['exit', async () => { await r.exitTheater(); setLabels(MARKERS); }],
  ['links', () => r.setTheaterLinks(twLinks())], ['clear links', () => r.setTheaterLinks([])],
  ['beacons', (b) => r.setTheaterBeacons(!toggle(b))],
  ['hl north', () => r.setTheaterHighlighted(['TW-TPE', 'TW-NWT', 'TW-KEE', 'TW-TAO'])], ['clear hl', () => r.setTheaterHighlighted([])],
  ...['taipei', 'kaohsiung', 'hualien', 'kinmen', 'lienchiang', 'penghu'].map(k => [`→${k}`, () => { r.setTheaterSelected(TW_CITY[k][2]); r.flyToCounty(TW_CITY[k][2], { seconds: 1.6 }); }]),
  ['table shots', () => r.playShots([
    { from: { lat: 25.3, lon: 121.9, distance: 1.1, tilt: 74, heading: 215, dof: 0.7 }, lat: 24.6, lon: 121.2, distance: 1.3, tilt: 70, heading: 200, dof: 0.7, seconds: 7 },
    { lat: 23.6, lon: 120.9, distance: 2.4, tilt: 55, heading: 150, dof: 0.3, seconds: 7 },
    { lat: 23.7, lon: 120.7, distance: 3.5, tilt: 44, heading: 0, seconds: 6 },
  ])],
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
      + `${s.touch ? 'touch' : 'mouse'} · drawn ${s.drawn} skipped ${s.skipped} · frame ${s.frameMs.toFixed(1)} / ${s.budgetMs.toFixed(1)} ms · gpu ${s.gpuMs === null ? 'n/a' : s.gpuMs.toFixed(1) + ' ms'} · ${(s.pixels / 1e6).toFixed(2)} Mpx ×${s.scale.toFixed(2)}\n`
      + `cam ${p.lat.toFixed(2)}, ${p.lon.toFixed(2)} d${p.distance.toFixed(2)} tilt ${p.tilt.toFixed(0)} hdg ${p.heading.toFixed(0)}\n`
      + `hover ${log.hover?.countyId ?? log.hover?.countryId ?? '—'} · pick ${log.pick?.countyId ?? log.pick?.countryId ?? '—'}`;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
r.setActiveLayer(params.get('layer') || 'infection');
if (!params.has('bare')) { r.setHotspots(fakeHotspots()); r.setFlights(fakeFlights(36)); r.setMarkers(MARKERS); setLabels(MARKERS); }
if (params.has('theater')) { seedTheater(); await r.enterTheater('TWN', { seconds: 0 }); if (!params.has('bare')) { r.setMarkers(TW_MARKERS); setLabels(TW_MARKERS); r.setTheaterLinks(twLinks()); } }
