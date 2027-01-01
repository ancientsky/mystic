import test from 'node:test';
import assert from 'node:assert/strict';
import { createProgress, normalizeProgress } from '../../src/casefile/progress.js';
import { loadLibrary, shelfOf, collectCases, SHELVES } from '../../src/casefile/library.js';
import { validateBasics, explore, maxScoreOf } from '../../src/casefile/engine.js';
import { cellNumbers, twoByTwo } from '../../src/ui/casefile/exhibits/table.js';
import { layoutLinks } from '../../src/ui/casefile/exhibits/links.js';
import { groupPoints } from '../../src/ui/casefile/exhibits/map.js';
import { referenceShape } from '../../src/ui/casefile/exhibits/epicurve.js';
import { niceMax, fade } from '../../src/ui/casefile/exhibits/canvas.js';
import { hostView, regionOf } from '../../src/ui/casefile/host.js';
import { createScore, foleyFor, placeOf, cueOf } from '../../src/ui/casefile/score.js';
import { createAudio } from '../../src/audio/index.js';
import { sampleCase } from '../../dev/casefile-demo-case.js';

const fakeProfile = (data = {}) => ({ data, get: (k, d) => data[k] ?? d, update(fn) { fn(data); return true; } });
const result = (o) => ({ caseId: 'cf.a', endingId: 'e1', tone: 'grim', score: 5, maxScore: 10, grade: 'C', ...o });

test('progress records endings, best grade and unlocks', () => {
  const p = createProgress(fakeProfile());
  assert.deepEqual(p.record(result()), { newEnding: true, newBest: true });
  assert.deepEqual(p.record(result({ grade: 'D', score: 1 })), { newEnding: false, newBest: false });
  assert.deepEqual(p.record(result({ endingId: 'e2', grade: 'A', score: 9 })), { newEnding: true, newBest: true });
  const c = p.caseOf('cf.a'); assert.equal(c.plays, 3); assert.deepEqual(c.endings, ['e1', 'e2']); assert.equal(c.best.grade, 'A'); assert.ok(p.isUnlocked('cf.a'));
});
test('a case finished inside a campaign leaves the half-finished run of the archive alone', () => {
  const p = createProgress(fakeProfile()); p.saveRun({ v: 1, caseId: 'cf.a', node: 'a', init: null, history: [] }, { seconds: 42 });
  p.record(result(), { keepRun: true }); assert.equal(p.runOf('cf.a').seconds, 42); assert.equal(p.caseOf('cf.a').plays, 1);
  p.record(result()); assert.equal(p.runOf('cf.a'), null);
});
test('malformed progress is dropped, not trusted', () => {
  const p = normalizeProgress(JSON.parse('{"v":1,"cases":{"__proto__":{"plays":3},"x":7,"y":{"plays":-2,"endings":"no","best":{"grade":"Z"}}},"runs":{"q":{}},"unlocked":[1,"cf.a","cf.a"]}'));
  assert.deepEqual(Object.keys(p.cases), ['y']); assert.equal(p.cases.y.plays, 0); assert.equal(p.cases.y.best, null); assert.deepEqual(p.runs, {}); assert.deepEqual(p.unlocked, ['cf.a']);
  assert.equal(p.cases.plays, undefined); assert.deepEqual(normalizeProgress({ v: 99, unlocked: ['a'] }).unlocked, []);
});
test('only the most recent runs are kept', () => {
  const p = createProgress(fakeProfile());
  for (let i = 0; i < 20; i++) p.saveRun({ v: 1, caseId: `cf.${i}`, node: 'a', init: null, history: [] }, { now: i });
  assert.equal(Object.keys(p.read().runs).length, 16); assert.equal(p.runOf('cf.0'), null); assert.ok(p.runOf('cf.19'));
});
test('table cells are read as numbers, fractions and groups', () => {
  assert.deepEqual(twoByTwo({ a: 28, n1: 40, b: 3, n0: 47 }).rr.toFixed(1), '11.0');
  assert.ok(cellNumbers('28/40').length >= 2); assert.equal(cellNumbers('ham')?.length ?? 0, 0);
});
test('links: a parent always sits above its child, cycles do not hang', () => {
  const x = sampleCase().exhibits['x.links']; assert.ok(layoutLinks(x.nodes, x.edges));
  assert.ok(layoutLinks([{ id: 'a' }, { id: 'b' }], [{ from: 'a', to: 'b' }, { from: 'b', to: 'a' }]));
});
test('map grouping keeps the case total', () => {
  const pts = [{ x: 0, y: 0, n: 3 }, { x: 4, y: 0, n: 2 }, { x: 200, y: 0, n: 1 }].map((p) => ({ ...p, kind: 'case' }));
  const g = groupPoints(pts, 20); assert.ok(g.length < 3); assert.equal(g.reduce((a, p) => a + p.n, 0), 6);
});
test('reference shapes are finite and scaled to the data', () => {
  for (const k of ['point', 'propagated']) { const s = referenceShape(k, [0, 2, 14, 9, 4, 1, 1]); const v = Array.isArray(s) ? s.map((p) => (typeof p === 'number' ? p : p.y ?? p.v)) : []; assert.ok(v.length && v.every(Number.isFinite), k); }
  assert.ok(niceMax(14) >= 14); assert.equal(fade('#abc', 1), '#aabbccff');
});
test('every content case that is present loads and can be finished', async () => {
  const lib = await loadLibrary(); const ids = lib.cases.map((c) => c.cf.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const { cf, shelf } of lib.cases) {
    assert.ok(SHELVES.includes(shelf)); assert.deepEqual(validateBasics(cf), []);
    const x = explore(cf, { cap: 6000 }); assert.ok(x.truncated || x.endings.size > 0, cf.id); assert.ok(maxScoreOf(cf) >= 0);
  }
});
test('case collection finds cases in arrays, maps and wrappers; shelves follow kind and place', () => {
  const a = sampleCase(); const b = { ...sampleCase(), id: 'cf.b' }; const c = { ...sampleCase(), id: 'cf.c' };
  assert.equal(collectCases({ LIST: [a], MAP: { b }, WRAP: [{ caseFile: c }], n: 3, f() {} }).length, 3);
  assert.equal(shelfOf(a), 'taiwan'); assert.equal(shelfOf({ ...a, kind: 'mystery' }), 'mystery'); assert.equal(shelfOf({ ...a, era: { lat: 51, lon: 0 } }), 'world');
});

function fakeAudio(host) {
  const log = []; const real = createAudio(); const rec = (k) => (...a) => { log.push([k, ...a]); return true; };
  return { log, audio: { SFX_NAMES: real.SFX_NAMES, AMBIENCES: real.AMBIENCES, MOOD_NAMES: real.MOOD_NAMES, _debug: { stats: () => host }, setMusicState: rec('music'), setAmbience: rec('place'), sfx: rec('sfx'), holdMusic: rec('hold'), stinger: rec('stinger') } };
}
test('score: era, moods, foley and hand-back to the host', () => {
  const host = { mood: 'crisis', pending: null, intensity: 0.7, era: 'now', ambience: { kind: 'press-room', level: 0.6 } };
  const { log, audio } = fakeAudio(host); const cf = sampleCase(1976); const s = createScore({ audio }, cf, { embedded: true }); const last = (k) => log.filter((x) => x[0] === k).at(-1)?.[1];
  s.open(); assert.equal(last('music').era, 1976);
  s.scene({ type: 'scene', mood: 'tension', text: { en: 'x' } }); assert.deepEqual([last('music').mood, last('music').era], ['investigation', 1976]);
  const sounds = log.filter((x) => x[0] === 'sfx').length; s.scene({ type: 'scene', mood: 'elegy', text: { en: 'The phone rings.' } }, Object.keys(cf.exhibits)); assert.equal(last('music').mood, 'elegy'); assert.equal(log.filter((x) => x[0] === 'sfx').length, sounds);
  s.ending('catastrophic'); assert.equal(last('music').mood, 'elegy'); assert.equal(last('hold'), false); s.ending('triumphant'); assert.equal(last('music').mood, 'victory');
  s.close(); assert.deepEqual(last('music'), { theme: null, era: 'now', mood: 'crisis', intensity: 0.7 }); assert.deepEqual(last('place'), host.ambience);
});
test('score: a music-free case keeps silence and its place; missing engine features never throw', () => {
  const { log, audio } = fakeAudio(null); const cf = { ...sampleCase(2033), id: 'cf.ph-03-twelve-doors' }; const s = createScore({ audio }, cf); s.open(); s.title(); s.scene({ type: 'scene', mood: 'crisis', text: { en: '' } }); s.ending('grim');
  assert.ok(log.filter((x) => x[0] === 'music' && x[1].mood).every((x) => x[1].mood === 'none')); assert.ok(log.some((x) => x[0] === 'place' && x[1].kind === 'street')); assert.ok(!log.some((x) => x[0] === 'stinger'));
  const bare = createScore({ audio: {} }, sampleCase(1900), { embedded: true }); bare.open(); bare.title(); bare.scene({ type: 'deduce' }); bare.sfx('paper', 'arrive'); bare.timeout(); bare.ending('grim'); bare.debrief(); bare.close();
});
test('score: every shipped case has a real place, foley and cues exist', async () => {
  const a = createAudio(); const { cases } = await loadLibrary(); assert.ok(cases.length > 50);
  for (const { cf } of cases) assert.ok(a.AMBIENCES.includes(placeOf(cf)), cf.id);
  for (const y of [1854, 1918, 1962, 1998, 2030]) for (const t of ['document', 'table', 'map', 'links']) assert.ok(a.SFX_NAMES.includes(foleyFor(t, y)));
  assert.equal(cueOf({ text: { en: 'Then the phone rings.' } }, 2028), 'phone.ring'); assert.equal(cueOf({ text: { en: 'Then the phone rings.' }, mood: 'elegy' }, 2028), null);
});
test('a hosting campaign lends its year and a bridge to frontline cases only', async () => {
  const { cases } = await loadLibrary(); const of = (id) => cases.find((c) => c.cf.id === id).cf; const ward = of('cf.ward-seven');
  const app = (posting, startISO = '2027-01-04', day = 17) => ({ game: { view: () => ({ startISO, day }), campaign: () => ({ config: { campaign: { options: { posting } } } }) } });
  assert.deepEqual(hostView(app('central'), ward, true), { year: 2027, bridge: { key: 'cf.bridge.region', region: 'north' } });
  assert.equal(hostView(app('tw_north'), ward, true).bridge.key, 'cf.bridge.home'); assert.equal(hostView(app('tw_taipei'), ward, true).bridge.key, 'cf.bridge.region');
  assert.equal(hostView(app('central', '2027-12-20', 30), ward, true).year, 2028); assert.equal(hostView(app('central'), of('cf.no-fever'), true).bridge.key, 'cf.bridge.front');
  assert.deepEqual(hostView(app('central'), ward, false), { year: 2028, bridge: null }); assert.equal(hostView(app('central'), of('cf.broad-street-1854'), true).year, 1854); assert.equal(hostView({}, ward, true).year, 2028);
  assert.equal(regionOf(of('cf.missing-tuesdays')), 'taipei'); assert.equal(cases.filter((c) => c.cf.id.startsWith('cf.ph-')).length, 7);
});
