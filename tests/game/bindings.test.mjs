// Sim → renderer / audio bindings: pure mappers, a fake renderer and audio device, fog-of-war discipline.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LAYER_IDS, layerValues, baseRoutes, flightList, labSites, markerList, hotspotList, glowCities, cityGlowList, dayOfYear, sunTime, transitSeconds, pulseFor, moodGrade } from '../../src/game/bindings/mappers.js';
import { nextMusic, nextScore, deathMark, sfxFor, calloutFor, createAudioBinding } from '../../src/game/bindings/audio.js';
import { createRenderBinding } from '../../src/game/bindings/render.js';
import { createClock } from '../../src/game/clock.js';
import { tensionOf, threatLevel, isReceding } from '../../src/game/threat.js';
import { sitrepDue, sitrepData, snapshot, memorableStat, nextStep, SITREP_INTERVAL } from '../../src/game/pacing.js';

// ---- a small hand-made world and view (bindings must not need the real sim)
const C = (id, lat, lon, extra = {}) => ({ id, name: { zh: id, en: id, ja: id }, lat, lon, pop: 5e7, ghs: 50, region: 'r1', ...extra });
const world = { countries: [C('AAA', 10, 10, { ghs: 80 }), C('BBB', -20, 40), C('CCC', 50, -100, { region: 'r2', ghs: 70 }), C('DDD', 0, 120, { region: 'r2' })], byId: { AAA: 0, BBB: 1, CCC: 2, DDD: 3 },
  regions: { r1: { name: { en: 'R1' }, members: [0, 1] }, r2: { name: { en: 'R2' }, members: [2, 3] } },
  links: { air: [[0, 1, 100], [1, 2, 50], [2, 3, 25], [0, 3, 5]] },
  cities: [{ ci: 0, lat: 10, lon: 10, pop: 2e7 }, { ci: 1, lat: -20, lon: 40, pop: 5e6 }, { ci: 9, lat: 0, lon: 0, pop: 9e9 }, { ci: 2, lat: 50, lon: -100, pop: 1e6 }] };
const country = (ci, o = {}) => ({ id: world.countries[ci].id, ci, intel: 2, authority: 'recommend', status: 'none', repCases: 0, newCases7: 0, vaxCoverage: 0, npi: { border: 0 }, layers: { infection: 0, reported: 0, deaths: 0, immunity: 0.1, policy: 0.2, trust: 0.6, alert: 0 }, ...o });
const mkView = (o = {}) => ({ day: 40, startISO: '2027-01-01', phase: 'response', ended: null, blocked: false,
  global: { detected: true, repCases: 5000, repDeaths: 60, newCases7: 900, newDeaths7: 12, countriesAffected: 2, hospitalsOverloaded: 0, rt: { est: 1.4, lo: 1.1, hi: 1.7 }, doubling: { est: 9, lo: 6, hi: 14 }, travelAdvisory: 0, vaccine: { ready: false }, livesSaved: null },
  meters: { trust: 0.6, economy: 0.9, confidence: 0.7, infodemic: 0.1 },
  countries: [country(0, { status: 'outbreak', repCases: 4000, newCases7: 800, intel: 3, layers: { infection: 0.6, reported: 0.5, deaths: 0.2, immunity: 0.1, policy: 0.4, trust: 0.5, alert: 0.7 } }), country(1, { status: 'cases', repCases: 1000, newCases7: 100, intel: 0, layers: { infection: 0.6, reported: 0.3, deaths: 0.1, immunity: 0, policy: 0.1, trust: 0.7, alert: 0.2 } }), country(2), country(3)],
  signals: [], teams: [{ id: 1, status: 'active', ci: 0, country: 'AAA', lat: 10, lon: 10 }, { id: 2, status: 'active', ci: 0, country: 'AAA', lat: 10, lon: 10 }, { id: 3, status: 'idle', ci: 2, country: 'CCC', lat: 50, lon: -100 }],
  hq: { country: 'CCC', lat: 50, lon: -100 }, surveillance: { labnet: { level: 1, building: null }, ebs: { level: 1, building: null } },
  flights: [{ id: 'AAA-BBB', fromId: 'AAA', toId: 'BBB', from: [10, 10], to: [-20, 40], load: 0.9, infected: 0.7 }, { id: 'BBB-DDD', fromId: 'BBB', toId: 'DDD', from: [-20, 40], to: [0, 120], load: 0.05, infected: 0.2 }],
  hotspots: [{ id: 'h1', lat: 10, lon: 10, intensity: 1.7, kind: 'outbreak' }], strains: [{ id: 0 }, { id: 2, detectedDay: 30, country: 'BBB' }, { id: 3, detectedDay: -100, country: 'AAA' }],
  sevenOneSeven: { detected: 5 }, objectivesDone: 1, objectivesFailed: 0, resources: { teamsIdle: 1, researchActive: 0, researchSlots: 2 }, pathogen: { identified: true }, ...o });

test('layer values respect the fog: no data is omitted, weak intel is fainter, all in 0..1', () => {
  const v = mkView();
  const inf = layerValues(v, 'infection');
  assert.deepEqual(Object.keys(inf).sort(), ['AAA', 'BBB'], 'countries with nothing reported carry no value');
  assert.ok(inf.AAA > inf.BBB, 'same incidence, weaker intel → drawn fainter');
  for (const id of LAYER_IDS) for (const x of Object.values(layerValues(v, id))) assert.ok(x >= 0 && x <= 1);
  assert.equal(Object.keys(layerValues(v, 'trust')).length, 4, 'context layers cover every country');
  assert.deepEqual(layerValues(v, 'truth'), {}); assert.deepEqual(layerValues(null, 'infection'), {});
});

test('flight arcs follow link weights, border measures and travel advice', () => {
  const routes = baseRoutes(world, 3);
  assert.equal(routes.length, 3); assert.equal(routes[0].id, 'AAA-BBB'); assert.ok(routes[0].w >= routes[1].w && routes[1].w >= routes[2].w);
  const open = flightList(mkView(), world, routes);
  const hit = open.find((f) => f.id === 'AAA-BBB'); assert.equal(hit.infected, 0.7, 'suspected importation tints the standing route');
  assert.ok(open.some((f) => f.id === 'BBB-DDD'), 'routes only the view knows about are added');
  assert.ok(open.find((f) => f.id === 'BBB-CCC').load > open.find((f) => f.id === 'CCC-DDD').load);
  const shut = mkView(); shut.countries[2].npi.border = 3; shut.flights = [];
  const closed = flightList(shut, world, routes);
  assert.ok(!closed.some((f) => f.id === 'BBB-CCC' || f.id === 'CCC-DDD'), 'closed borders remove arcs');
  const adv = mkView({ flights: [] }); adv.global.travelAdvisory = 2;
  assert.ok(flightList(adv, world, routes)[0].load < flightList(mkView({ flights: [] }), world, routes)[0].load);
  for (const f of open) { assert.ok(f.load > 0 && f.load <= 1); assert.equal(f.from.length, 2); }
});

test('markers, hotspots and city glows', () => {
  const v = mkView(); const labs = labSites(world);
  assert.deepEqual(labs, [0, 2], 'best-prepared member of each region, strongest first');
  const m = markerList(v, world, { labs, originCi: 1 });
  assert.deepEqual(m.map((x) => x.kind).sort(), ['hq', 'lab', 'lab', 'origin', 'team', 'team']);
  const teams = m.filter((x) => x.kind === 'team'); assert.ok(teams[0].lat !== teams[1].lat || teams[0].lon !== teams[1].lon, 'teams in one country do not overlap');
  assert.equal(markerList(mkView({ surveillance: {} }), world, { labs }).filter((x) => x.kind === 'lab').length, 0, 'labs appear with the lab network');
  const h = hotspotList(v, world); assert.equal(h[0].intensity, 1); assert.deepEqual(h.map((x) => x.kind), ['outbreak', 'variant'], 'recent variants get a ring, old ones do not');
  const cities = glowCities(world); assert.equal(cities.length, 3, 'cities of unknown countries are dropped'); assert.equal(cities[0].ci, 0);
  const out = []; const g1 = cityGlowList(v, cities, out); const first = g1[0];
  assert.equal(g1.length, 3); assert.ok(g1[0].intensity > 0 && g1[0].intensity <= 1); assert.equal(g1[2].intensity, 0);
  const g2 = cityGlowList(v, cities, out); assert.equal(g2, out); assert.equal(g2[0], first, 'objects are reused: no per-update garbage');
});

test('sun, transit and pulse helpers', () => {
  assert.equal(dayOfYear('2027-01-01'), 0); assert.equal(dayOfYear('2027-03-01'), 59); assert.equal(dayOfYear('garbage'), 0);
  const a = sunTime(0, 10, 0); const b = sunTime(0, 10, 0.5); assert.equal(Math.floor(a), 10); assert.ok(b > a && b - a < 0.01, 'the terminator drifts, it does not strobe');
  assert.equal(transitSeconds(1, 4), 2.4); assert.equal(transitSeconds(100, 1), 9); assert.equal(transitSeconds(4, 1), 6);
  assert.equal(pulseFor({ type: 'alert', sev: 'critical', ci: 2 }).kind, 'spillover'); assert.equal(pulseFor({ type: 'alert', ci: -1 }), null); assert.equal(pulseFor({ type: 'news', key: 'x', ci: 1 }), null);
  assert.equal(pulseFor({ type: 'news', key: 'sim.news.country_cleared', ci: 1 }).kind, 'success');
});

test('grading and music use hysteresis so the mood does not flicker', () => {
  let g = { grade: 'neutral' }; const seq = [];
  for (const tension of [0.5, 0.73, 0.65, 0.6, 0.57, 0.6, 0.71]) { g = moodGrade(g, { tension, detected: true }); seq.push(g.grade); }
  assert.deepEqual(seq, ['neutral', 'crisis', 'crisis', 'crisis', 'neutral', 'neutral', 'neutral']);
  assert.equal(moodGrade({}, { tension: 0.05 }).grade, 'cold'); assert.equal(moodGrade({ grade: 'neutral' }, { tension: 0.3, detected: true, receding: true }).grade, 'hope');
  assert.equal(moodGrade({}, { ended: { tone: 'grim' } }).grade, 'elegy'); assert.equal(moodGrade({}, { ended: { tone: 'triumphant' } }).grade, 'hope');
  let m = { mood: 'calm', intensity: 0 }; const moods = [];
  for (const tension of [0.1, 0.31, 0.25, 0.21, 0.72, 0.6, 0.56, 0.5]) { m = nextMusic(m, { tension, detected: true }); moods.push(m.mood); assert.ok(m.intensity >= 0 && m.intensity <= 1); assert.equal(Math.round(m.intensity * 20), m.intensity * 20 | 0 || Math.round(m.intensity * 20)); }
  assert.deepEqual(moods, ['calm', 'tension', 'tension', 'calm', 'crisis', 'crisis', 'crisis', 'tension']);
  assert.equal(nextMusic({ mood: 'tension' }, { tension: 0.2, detected: true, receding: true }).mood, 'hope');
  assert.equal(nextMusic({ mood: 'calm' }, { tension: 0, pending: true }).mood, 'tension', 'a pending decision raises the score');
});

test('the cue sheet: silence, mourning, a broken theme, and triumph only when earned', () => {
  const base = { tension: 0.2, detected: true, day: 50 };
  assert.deepEqual(nextScore({}, { ...base, base: { silent: true } }), { mood: 'none', intensity: 0, theme: null });
  assert.equal(nextScore({}, { ...base, mournUntil: 55 }).mood, 'elegy', 'a death milestone is mourned');
  assert.equal(nextScore({}, { ...base, tension: 0.9, mournUntil: 55 }).mood, 'crisis', 'but not while the house is on fire');
  const broken = nextScore({}, { ...base, confidence: 0.1 }); assert.equal(broken.mood, 'tension'); assert.equal(broken.theme, 'main', 'credibility collapsed: the commander\'s theme, broken');
  assert.equal(nextScore({}, { ...base, tension: 0.9, confidence: 0.1 }).theme, 'main');
  const relief = nextScore({}, { ...base, receding: true }); const earned = nextScore({}, { ...base, receding: true, earnedUntil: 60 });
  assert.equal(relief.mood, 'hope'); assert.ok(relief.intensity < 0.3, 'relief is chamber-sized'); assert.equal(relief.theme, 'responders');
  assert.equal(earned.mood, 'hope'); assert.ok(earned.intensity >= 0.5, 'a turning point opens the full orchestra'); assert.equal(earned.theme, null);
  const quiet = nextScore({}, { tension: 0.05, base: { mood: 'mystery', theme: 'unknown', intensity: 0.12 } }); assert.equal(quiet.mood, 'mystery'); assert.equal(quiet.theme, 'unknown'); assert.ok(quiet.intensity <= 0.2, 'solo on quiet days');
  assert.equal(nextScore({}, { tension: 0.4, base: { mood: 'phantom', theme: 'phantom' } }).mood, 'phantom', 'a campaign keeps its colour under moderate pressure');
  const pushed = nextScore({}, { tension: 0.6, base: { mood: 'phantom', theme: 'phantom' } }); assert.equal(pushed.mood, 'tension'); assert.equal(pushed.theme, 'phantom');
  assert.equal(deathMark(99), 0); assert.equal(deathMark(1000), 2); assert.equal(deathMark(5e7), 6);
});

test('effects and radio call-outs carry sim data only', () => {
  assert.equal(sfxFor({ type: 'alert', sev: 'critical' }).name, 'alert.critical'); assert.equal(sfxFor({ type: 'variant' }).name, 'variant');
  assert.equal(sfxFor({ type: 'milestone', key: 'sim.news.pheic_declared' }).name, 'pheic'); assert.equal(sfxFor({ type: 'news', sev: 'info' }), null); assert.equal(sfxFor(null), null);
  const c = calloutFor({ key: 'sim.news.outbreak_detected', params: { country: { zh: '甲', en: 'A', ja: 'ア' }, commander: 'PLAYER TEXT', extra: 1 } });
  assert.equal(c.key, 'hud.radio.detected'); assert.deepEqual(Object.keys(c.params), ['country'], 'only whitelisted params are spoken');
  assert.equal(calloutFor({ key: 'sim.news.something_else' }), null);
});

test('radio call-outs never leave a placeholder: a whole game of events, three languages', async () => {
  const i18n = await import('../../src/i18n/index.js'); const simApi = await import('../../src/sim/index.js'); const { bestWorld } = await import('../sim/fixture.mjs'); const { sensibleBot } = await import('../sim/bot.mjs');
  assert.equal(calloutFor({ key: 'sim.news.tech_failed', params: {} }), null, 'no name, no line');
  assert.equal(calloutFor({ key: 'sim.news.tech_failed', params: { tech: '<b>x</b>' } }), null);
  assert.deepEqual(calloutFor({ key: 'sim.news.tech_failed', params: { tech: '@sim.tech.ops.protocol.name' } }).params, { tech: '@sim.tech.ops.protocol.name' });
  const w = await bestWorld(); const st = simApi.createGame(w, { scenarioId: 'sarsx', seed: 'radio' }); const bot = sensibleBot(); const lines = new Map();
  for (let i = 0; i < 700 && !st.ended; i++) { bot(st, w); simApi.step(st, w); for (const e of simApi.drainOutbox(st)) { const c = calloutFor(e); if (c) lines.set(c.key, c); } }
  assert.ok(lines.has('hud.radio.novel') || lines.has('hud.radio.identified'), 'the game named its pathogen');
  const before = i18n.getLang();
  for (const l of ['zh-TW', 'en', 'ja']) { i18n.setLang(l); for (const c of lines.values()) { const text = i18n.t(c.key, c.params); assert.doesNotMatch(text, /[{}@]|sim\./, `${l} ${c.key}: ${text}`); } }
  i18n.setLang(before);
});

test('audio binding: prioritised effects, rate-limited radio, toggle respected', () => {
  const played = []; const said = []; const states = []; const resets = []; const holds = []; let radio = true; let clockMs = 0;
  const app = { audio: { sfx: (name, o) => played.push([name, o]), setMusicState: (s) => { if (s.mood) states.push(s); else resets.push(s); }, setAmbience() {}, holdMusic: (v) => holds.push(v) }, say: (line, opts) => { said.push([line.key, line.params, opts]); return Promise.resolve(); } };
  const a = createAudioBinding({ app, world, screen: (lat, lon, out) => { out.x = 100; out.y = 100; out.visible = true; return out; }, enabled: () => radio, now: () => clockMs });
  a.start();
  a.onEvent({ type: 'news', sev: 'warn', key: 'x', ci: 0 }, 1); a.onEvent({ type: 'alert', sev: 'critical', key: 'sim.news.outbreak_detected', params: { country: world.countries[0].name }, ci: 0 }, 1); a.onEvent({ type: 'team', key: 'sim.news.team_arrived', ci: 1 }, 1);
  a.flushDay();
  assert.deepEqual(played.map((p) => p[0]), ['alert.critical'], 'one large effect per moment');
  assert.equal(said.length, 1); assert.equal(said[0][0], 'hud.radio.detected'); assert.equal(said[0][2].role, 'ops');
  clockMs = 1000; a.onEvent({ type: 'news', key: 'sim.news.hospital_overload', params: { country: world.countries[1].name }, ci: 1 }, 2);
  assert.equal(said.length, 1, 'low-priority call-outs wait their turn');
  clockMs = 9000; a.onEvent({ type: 'news', key: 'sim.news.hospital_overload', params: { country: world.countries[1].name }, ci: 1 }, 3); assert.equal(said.length, 2);
  clockMs = 20000; a.onEvent({ type: 'news', key: 'sim.news.hospital_overload', params: { country: world.countries[1].name }, ci: 1 }, 10); assert.equal(said.length, 2, 'the same call-out is not repeated for weeks');
  radio = false; clockMs = 90000; a.onEvent({ type: 'milestone', key: 'sim.news.pheic_declared' }, 80); assert.equal(said.length, 2, 'radio off → silent');
  const v = mkView(); a.syncDay(v, 0.75, { ticking: true, speed: 1 }); a.syncDay(v, 0.75, { ticking: false });
  assert.equal(states.length, 1, 'music state is only sent when it changes'); assert.equal(states[0].mood, 'crisis');
  a.lock(true); a.syncDay(v, 0.1, {}); assert.equal(states.length, 1, 'cutscenes own the score while locked');
  a.lock(false); a.syncDay(v, 0.1, {}); assert.equal(states.length, 2);
  assert.deepEqual(resets.at(-1), { theme: null, era: 'now' }, 'leaving a cutscene clears its theme and period sound'); assert.equal(holds.at(-1), false, 'and releases any held chord');
  a.release(); assert.equal(holds.at(-1), false);
});

test('render binding drives a fake renderer and never throws on a minimal one', () => {
  const calls = []; const handlers = {};
  const rec = (name) => (...args) => { calls.push([name, ...args]); return name === 'flyTo' ? Promise.resolve(true) : undefined; };
  const renderer = {}; for (const n of ['setCountryValues', 'setActiveLayer', 'setSelected', 'setHighlighted', 'setHotspots', 'setFlights', 'setCityGlows', 'spawnPulse', 'setMarkers', 'flyTo', 'setViewOffset', 'setMood', 'setSunTime', 'setInteractive', 'setAutoRotate', 'stopShots']) renderer[n] = rec(n);
  renderer.spawnTransit = (o) => { calls.push(['spawnTransit', o]); return Promise.resolve(); };
  renderer.on = (type, fn) => { handlers[type] = fn; return () => { delete handlers[type]; }; };
  const bus = { on: () => () => {} }; const app = { renderer, bus }; const clock = createClock();
  const b = createRenderBinding({ app, world, clock });
  const v = mkView(); b.start(v); const of = (n) => calls.filter((c) => c[0] === n);
  assert.deepEqual(of('setActiveLayer')[0][1], 'infection'); assert.deepEqual(Object.keys(of('setCountryValues')[0][2]).sort(), ['AAA', 'BBB']);
  assert.equal(of('setInteractive')[0][1], true); assert.ok(of('setMarkers').length === 1 && of('setFlights').length === 1 && of('setCityGlows').length === 1);
  const before = calls.length; b.syncDay({ ...v, day: 41 }, 0.5); assert.equal(of('setMarkers').length, 1, 'markers are only re-sent when they change');
  assert.ok(calls.length - before <= 3, 'a quiet day costs a handful of renderer calls');
  assert.ok(b.setLayer('trust', v)); assert.equal(b.getLayer(), 'trust'); assert.equal(b.setLayer('truth', v), false);
  b.onEvent({ type: 'alert', key: 'sim.news.outbreak_detected', ci: 1, sev: 'critical' }, v); assert.equal(b.getOrigin(), 1); assert.equal(of('spawnPulse').length, 1);
  b.onEvent({ type: 'team', key: 'sim.news.team_dispatched', ci: 0, from: 2, team: 1, eta: 44 }, v); assert.equal(of('spawnTransit')[0][1].kind, 'team');
  let picked = null; b.onPick((p) => { picked = p.countryId; }); handlers.pick({ countryId: 'BBB' }); assert.equal(picked, 'BBB');
  b.select('BBB'); assert.equal(of('setSelected').at(-1)[1], 'BBB'); b.frame(); assert.ok(of('setSunTime').length >= 1);
  b.destroy(); assert.equal(handlers.pick, undefined, 'listeners are removed'); assert.equal(of('setInteractive').at(-1)[1], false);
  const bare = createRenderBinding({ app: { renderer: { on: () => () => {} }, bus }, world, clock });
  assert.doesNotThrow(() => { bare.start(v); bare.syncDay(v, 0.9); bare.onEvent({ type: 'alert', ci: 0 }, v); bare.select('AAA'); bare.focus('AAA'); bare.frame(); bare.destroy(); });
});

test('threat, pacing and the standing next step', () => {
  const quiet = mkView({ phase: 'silent', global: { detected: false }, signals: [] });
  assert.equal(threatLevel(quiet), 0); assert.ok(tensionOf(quiet) < 0.05); assert.equal(isReceding(quiet), false);
  assert.equal(threatLevel(mkView({ phase: 'signals', global: { detected: false }, signals: [{ status: 'new', strength: 0.9 }] })), 1);
  const v = mkView(); const t = tensionOf(v); assert.ok(t > 0.1 && t < 1); assert.ok(threatLevel(v) >= 2 && threatLevel(v) <= 5);
  const worse = mkView(); worse.global = { ...worse.global, newCases7: 4e6, newDeaths7: 9e4, countriesAffected: 120, hospitalsOverloaded: 30, rt: { est: 2.2 } };
  assert.ok(tensionOf(worse) > t); assert.equal(threatLevel(worse), 5);
  const mandate = mkView(); mandate.meters.confidence = 0.05; assert.ok(tensionOf(mandate) > 0.8, 'a collapsing mandate is a crisis in itself');
  const better = mkView(); better.global = { ...better.global, rt: { est: 0.7 }, doubling: { est: -12 } }; assert.equal(isReceding(better), true);
  assert.equal(sitrepDue(v, -1), true, `${SITREP_INTERVAL} days after detection`); assert.equal(sitrepDue(v, 30), false); assert.equal(sitrepDue({ ...v, blocked: true }, -1), false); assert.equal(sitrepDue(quiet, -1), false);
  const base = snapshot(v); const later = mkView({ day: 70 }); later.global = { ...later.global, repCases: 9000, livesSaved: { est: 2500, lo: 1000, hi: 4000 } };
  const d = sitrepData(later, base); assert.equal(d.delta.cases, 4000); assert.equal(d.from, 40); assert.equal(d.to, 70); assert.equal(d.stat.key, 'hud.sitrep.stat.saved.t1');
  assert.equal(memorableStat(v).key, 'hud.sitrep.stat.doubling'); assert.equal(memorableStat(better).key, 'hud.sitrep.stat.halving');
  assert.equal(nextStep(mkView({ global: { detected: false }, signals: [{ status: 'new' }] })).panel, 'intel');
  assert.equal(nextStep(mkView({ global: { detected: false }, signals: [], surveillance: { ebs: { level: 0, building: null } } })).panel, 'surveillance');
  assert.equal(nextStep(mkView({ pathogen: { identified: false } })).key, 'hud.next.identify'); assert.equal(nextStep(v).key, 'hud.next.deploy');
});
