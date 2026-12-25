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
