import test from 'node:test';
import assert from 'node:assert/strict';
import { COORDINATION_EVENTS, COORDINATION_BY_REGION, COUNTERPART_CAST, RELATION_TIERS, relationTier, counterpartEpilogues } from '../../src/data/taiwan/events-coordination/index.js';
import { REGION_CAST } from '../../src/data/taiwan/events-regional/index.js';
import { POV_ROLES } from '../../src/data/taiwan/events-frontline.js';
import { ALL_TAIWAN_EVENTS } from '../../src/data/taiwan/events-all.js';
import { buildTaiwan } from '../../src/data/taiwan/index.js';
import { toEventDefs } from '../../src/data/taiwan/adapter.js';
import { TAIWAN_CASEFILES } from '../../src/data/taiwan/casefiles/index.js';
import { checkText } from '../../src/data/history/validate.js';

const tw = buildTaiwan(null), short = (r) => r.slice(3);
const members = Object.fromEntries(Object.entries(tw.regions).map(([k, r]) => [k, new Set(r.members.map((i) => tw.nodes[i].id))]));
const walk = (n, f) => { if (Array.isArray(n)) n.forEach((x) => walk(x, f)); else if (n && typeof n === 'object') { f(n); Object.values(n).forEach((x) => walk(x, f)); } };
const relMoves = (e) => { const out = []; walk(e.choices.map((c) => c.effects), (n) => { if (n.op === 'flag' && n.name?.startsWith('tw.rel.')) out.push(n); }); return out; };
const relReads = (e) => { const out = []; walk([e.trigger.conditions, e.choices.map((c) => c.requires)], (n) => { if (n.flag?.startsWith?.('tw.rel.')) out.push(n); }); return out; };

test('at least 8 coordination events per region, own counties, known point of view and cast', () => {
  const cast = new Map([...REGION_CAST, ...COUNTERPART_CAST].map((c) => [c.id, c]));
  assert.ok(COORDINATION_EVENTS.length >= 48);
  for (const r of Object.keys(tw.regions)) {
    const list = COORDINATION_BY_REGION[r];
    assert.ok(list.length >= 8, `${r}: ${list.length}`);
    for (const e of list) {
      assert.equal(e.region, r); assert.ok(POV_ROLES[e.pov], e.id);
      for (const c of e.trigger.counties) assert.ok(members[r].has(c), `${e.id}: ${c}`);
      for (const c of e.cast ?? []) assert.equal(cast.get(c)?.region, r, `${e.id}: ${c}`);
    }
    assert.ok(list.some((e) => ['bureau_chief', 'health_nurse'].includes(e.pov)), `${r}: no event from the local side`);
  }
  assert.ok(ALL_TAIWAN_EVENTS.includes(COORDINATION_EVENTS[0]));
});

test('the relationship counter moves both ways, is read by later events and stays in its region', () => {
  for (const [r, list] of Object.entries(COORDINATION_BY_REGION)) {
    const moves = list.flatMap(relMoves), reads = list.flatMap(relReads);
    for (const m of [...moves.map((x) => x.name), ...reads.map((x) => x.flag)]) assert.equal(m, `tw.rel.${short(r)}`);
    assert.ok(moves.some((m) => m.x > 0) && moves.some((m) => m.x < 0), r);
    const warm = list.filter((e) => relReads(e).some((c) => c.op === '>=')), cold = list.filter((e) => relReads(e).some((c) => c.op === '<='));
    assert.ok(warm.length && cold.length, `${r}: needs a warm and a cold event`);
    // reachable without the gated events themselves, and a cold relationship can be mended
    const free = list.filter((e) => !relReads(e).length);
    const best = free.reduce((a, e) => a + Math.max(0, ...relMoves(e).map((m) => m.x)), 0), worst = free.reduce((a, e) => a + Math.min(0, ...relMoves(e).map((m) => m.x)), 0);
    assert.ok(best >= 3 && worst <= -2, `${r}: ${best}/${worst}`);
    assert.ok(cold.every((e) => relMoves(e).some((m) => m.x >= 2)), `${r}: cold event cannot be mended`);
  }
  let up = 0, down = 0;
  walk(COORDINATION_EVENTS.map((e) => e.choices), (n) => { if (n.name === 'tw.m.local') n.x > 0 ? up++ : down++; });
  assert.ok(up > 20 && down > 20, `local meter: ${up}/${down}`);
});

test('no choice is effect-free and agreements are called back', () => {
  const read = new Set(); walk(COORDINATION_EVENTS.map((e) => e.trigger.conditions), (n) => { if (n.flag?.startsWith?.('tw.f.')) read.add(n.flag); });
  assert.ok(read.size >= 4);
  assert.ok(toEventDefs(COORDINATION_EVENTS).defs.every((d) => d.choices.every((c) => c.effects.length)));
});

test('counterparts and tiers', () => {
  const err = [];
  assert.deepEqual(COUNTERPART_CAST.map((c) => c.region).sort(), Object.keys(tw.regions).sort());
  for (const c of COUNTERPART_CAST) {
    for (const k of ['name', 'role', 'voice']) checkText(c[k], c.id, err);
    for (const k of ['good', 'bad', 'open']) checkText(c.epilogue[k], c.id, err);
    assert.ok(COORDINATION_EVENTS.filter((e) => e.cast?.includes(c.id)).length >= 2, c.id);
  }
  for (const t of RELATION_TIERS) checkText(t.name, t.id, err);
  assert.deepEqual(err, []);
  assert.equal(relationTier({}, 'tw_east').id, 'working');
  assert.equal(relationTier({ 'tw.rel.east': 9 }, 'east').id, 'trusted');
  assert.equal(counterpartEpilogues({ 'tw.rel.east': -3 }, 'tw_east')[0].outcome, 'bad');
});

test('three joint-investigation case files', () => {
  assert.ok(TAIWAN_CASEFILES.filter((c) => c.tags.includes('joint-investigation')).length >= 3);
});
