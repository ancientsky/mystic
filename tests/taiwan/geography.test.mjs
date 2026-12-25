import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildTaiwan } from '../../src/data/taiwan/index.js';
import { checkText } from '../../src/data/history/validate.js';

const geo = JSON.parse(readFileSync(new URL('../../assets/geo/taiwan.json', import.meta.url), 'utf8'));
const tw = buildTaiwan(geo);
const sum = (f) => tw.nodes.reduce((a, n) => a + f(n), 0);

test('22 nodes match the geometry one to one', () => {
  assert.equal(tw.nodes.length, 22);
  const geoIds = Object.values(geo).map((g) => g.id).sort();
  assert.deepEqual(tw.nodes.map((n) => n.code).sort(), geoIds);
  tw.nodes.forEach((n, i) => { assert.equal(tw.byId[n.id], i); assert.equal(n.parent, 'TWN'); });
});

test('node values are complete and in sane ranges', () => {
  const range = { pop: [1e4, 5e6], gdpPc: [1e4, 9e4], lat: [21.5, 26.5], lon: [118, 122.2], area: [20, 5000], beds: [1, 20], icu: [1, 60], docs: [0.5, 6],
    medAge: [35, 52], urban: [0.2, 1], elderly: [0.1, 0.27], trust: [0.5, 0.9], wash: [0.8, 1], vaxInfra: [0.9, 1], tourism: [0, 1], airPax: [0, 60] };
  for (const n of tw.nodes) {
    for (const [k, [lo, hi]] of Object.entries(range)) assert.ok(Number.isFinite(n[k]) && n[k] >= lo && n[k] <= hi, `${n.id}.${k}=${n[k]}`);
    const e = []; checkText(n.name, n.id, e); assert.deepEqual(e, []);
    assert.ok(!n.name.zh.includes('臺'), n.id);
    for (const [k, v] of Object.entries(n.tw)) assert.ok(v !== undefined && !Number.isNaN(v), `${n.id}.tw.${k}`);
  }
});

test('national totals are close to published figures', () => {
  const pop = sum((n) => n.pop), w = (k) => sum((n) => n[k] * n.pop) / pop;
  assert.ok(pop > 23.3e6 && pop < 23.6e6, `pop ${pop}`);
  assert.ok(Math.abs(w('beds') - 7.3) < 0.4, `beds ${w('beds')}`);
  assert.ok(Math.abs(w('elderly') - 0.183) < 0.01, `65+ ${w('elderly')}`);
  assert.equal(sum((n) => n.tw.townships), 368);
  assert.equal(sum((n) => n.tw.indigTownships), 55);
});

test('links are valid, neighbours symmetric, and the graph is connected', () => {
  const adj = tw.nodes.map(() => new Set());
  for (const [kind, list] of Object.entries(tw.links)) {
    const seen = new Set();
    for (const [i, j, x] of list) {
      assert.ok(i < j && tw.nodes[j] && x > 0, `${kind} ${i}-${j}`);
      assert.ok(!seen.has(`${i}-${j}`), `${kind} duplicate ${i}-${j}`); seen.add(`${i}-${j}`);
      adj[i].add(j); adj[j].add(i);
      if (kind === 'commute' || kind === 'rail') assert.ok(!tw.nodes[i].tw.offshore && !tw.nodes[j].tw.offshore, `${kind} reaches an island`);
    }
  }
  const seen = new Set([0]), q = [0];
  while (q.length) for (const j of adj[q.pop()]) if (!seen.has(j)) { seen.add(j); q.push(j); }
  assert.equal(seen.size, 22);
  for (const n of tw.nodes) for (const id of n.neighbors) assert.ok(tw.nodes[tw.byId[id]].neighbors.includes(n.id));
  for (const n of tw.nodes.filter((x) => x.tw.offshore)) assert.ok([...tw.links.air, ...tw.links.sea].some((l) => l.includes(tw.byId[n.id])), n.id);
});

test('six regions partition the nodes; ports and venues resolve', () => {
  const all = Object.values(tw.regions).flatMap((r) => r.members);
  assert.equal(Object.keys(tw.regions).length, 6);
  assert.deepEqual([...all].sort((a, b) => a - b), tw.nodes.map((_, i) => i));
  for (const r of Object.values(tw.regions)) assert.ok(r.members.includes(tw.byId[r.seat]));
  for (const p of [...tw.ports, ...tw.venues]) { assert.ok(Number.isInteger(p.ci), p.id); const e = []; checkText(p.name, p.id, e); assert.deepEqual(e, []); }
});

test('building twice gives equal, independent data', () => {
  const b = buildTaiwan(geo); assert.deepEqual(b, tw); b.nodes[0].name.zh = 'x'; assert.notEqual(tw.nodes[0].name.zh, 'x');
});
