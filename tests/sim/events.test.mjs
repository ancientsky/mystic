// Declarative decision-event engine: validation, conditions, effects, extraEvents plumbing.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../../src/sim/index.js';
import { makeSyntheticWorld } from './fixture.mjs';
import { resolveAll } from './bot.mjs';

const world = makeSyntheticWorld();
const base = (o = {}) => ({ id: 'test_event', titleKey: 'events.test.title', bodyKey: 'events.test.body', when: { v: 'day', op: '>=', x: 0 },
  choices: [{ id: 'a', labelKey: 'events.test.a', effects: [{ op: 'add', v: 'funds', x: 10 }] }], ...o });

test('all built-in events validate and are plain frozen data', () => {
  assert.ok(sim.CORE_EVENTS.length >= 15);
  const ids = new Set();
  for (const def of sim.CORE_EVENTS) {
    const r = sim.validateEventDef(def);
    assert.ok(r.ok, def.id + ': ' + r.errors.join('; '));
    assert.ok(!ids.has(def.id)); ids.add(def.id);
    assert.deepEqual(JSON.parse(JSON.stringify(def)), def, def.id + ' is JSON');
  }
});

test('validateEventDef accepts a well-formed definition', () => {
  const r = sim.validateEventDef(base({
    weight: 2, cooldown: 30, once: true, minDay: 10, maxDay: 400, modes: ['global'], category: 'science', speaker: 'epidemiologist',
    target: { kind: 'country', where: { all: [{ v: 't.repCases', op: '>', x: 100 }, { not: { tag: 'vector' } }] }, pick: 'max', by: 't.repCases' },
    when: { any: [{ flag: 'x', op: '>=', x: 1 }, { all: [{ v: 'detected', op: '==', x: 1 }, { tech: 'dx.pcr' }, { chance: 0.5 }] }] },
    effects: [{ op: 'news', key: 'events.test.news', sev: 'warn' }],
    choices: [
      { id: 'a', labelKey: 'events.test.a', effects: [{ op: 'add', v: 't.trust', x: -0.05, scope: 'neighbors' }, { op: 'flag', name: 'did_a' }, { op: 'chance', p: 0.3, then: [{ op: 'reveal' }], else: [{ op: 'conceal', days: 30 }] }] },
      { id: 'b', labelKey: 'events.test.b', cost: { funds: 20, pc: 2 }, requires: { v: 'funds', op: '>=', x: 20 }, effects: [{ op: 'npi', npi: 'masks', level: 2, days: 40 }, { op: 'posture', floor: 0.68, days: 30 }, { op: 'grant', k: 'ppe', days: 60 }], followUp: { id: 'voc', delay: 10 } },
    ],
  }));
  assert.ok(r.ok, r.errors.join('; '));
});

test('validateEventDef rejects malformed definitions with explanations', () => {
  const bad = [
    null, [], 'x', {},
    base({ id: 'bad id!' }),
    base({ titleKey: 5 }),
    base({ when: { v: 'no_such_var', op: '>', x: 1 } }),
    base({ when: { v: 'day', op: '~~', x: 1 } }),
    base({ when: { v: 'day', op: '>', x: { a: 1 } } }),
    base({ choices: [{ id: 'a', labelKey: 'k', effects: [{ op: 'npi', npi: 'constructor', level: 1, days: 5 }] }], target: { kind: 'country' } }),
    base({ when: { v: 't.trust', op: '>', x: 0.1 } }),                                   // target var without a target
    base({ when: { all: 'nope' } }),
    base({ when: () => true }),
    base({ weight: -1 }),
    base({ modes: ['galactic'] }),
    base({ choices: 'none' }),
    base({ choices: [{ id: 'a', labelKey: 'k', effects: [{ op: 'explode' }] }] }),
    base({ choices: [{ id: 'a', labelKey: 'k', effects: [{ op: 'add', v: 'catDeaths', x: 1 }] }] }),
    base({ choices: [{ id: 'a', labelKey: 'k', effects: [{ op: 'add', v: 'funds', x: NaN }] }] }),
    base({ choices: [{ id: 'a', labelKey: 'k', effects: [{ op: 'add', v: 't.trust', x: 0.1 }] }] }),   // target write without a target
    base({ choices: [{ id: 'a', labelKey: 'k', effects: [{ op: 'flag', name: '__proto__' }] }] }),
    base({ choices: [{ id: 'a', labelKey: 'k', effects: [{ op: 'tech', id: 'no.such' }] }] }),
    base({ choices: [{ id: 'a', labelKey: 'k', effects: [] }, { id: 'a', labelKey: 'k', effects: [] }] }),
    base({ choices: [{ id: 'a', labelKey: 'k', cost: { funds: 5 }, effects: [] }] }),            // no unconditional choice
    base({ choices: [1, 2, 3, 4, 5].map((i) => ({ id: 'c' + i, labelKey: 'k', effects: [] })) }),
    base({ target: { kind: 'planet' } }),
    JSON.parse('{"id":"pp","titleKey":"a","bodyKey":"b","choices":[],"__proto__":{"x":1}}'),
  ];
  bad.forEach((def, i) => { const r = sim.validateEventDef(def); assert.equal(r.ok, false, 'case ' + i + ' should fail'); assert.ok(r.errors.length > 0); });
});

test('createGame rejects invalid extraEvents and accepts valid ones; effects apply; flags persist', () => {
  const skipped = sim.createGame(world, { scenarioId: 'ebola', extraEvents: [base({ id: 'broken', when: { v: 'bogus', op: '>', x: 1 } }), base({ id: 'voc' })] });
  assert.deepEqual(skipped.xevSkipped, ['broken', 'voc']); assert.equal(skipped.xev, undefined); assert.equal((sim.contentStatus(skipped).counts?.events ?? 0), 0);
  const def = base({ id: 'content_gift', weight: 1e6, once: true, choices: [
    { id: 'take', labelKey: 'events.test.a', effects: [{ op: 'add', v: 'funds', x: 123 }, { op: 'flag', name: 'took_gift' }, { op: 'flag', name: 'gifts', x: 2, add: true }] },
    { id: 'refuse', labelKey: 'events.test.b', effects: [{ op: 'add', v: 'credibility', x: 0.05 }] }] });
  const follow = base({ id: 'content_follow', weight: 1e6, once: true, when: { flag: 'took_gift' }, choices: [], effects: [{ op: 'flag', name: 'follow_ran' }] });
  const st = sim.createGame(world, { seed: 'ev', scenarioId: 'ebola', extraEvents: [def, follow] });
  let seen = false;
  for (let d = 0; d < 200 && !st.flags.follow_ran; d++) {
    const dec = st.pendingDecisions[0];
    if (dec && dec.eventId === 'content_gift') {
      seen = true; const f0 = st.res.funds;
      const view = sim.getView(st, world).pendingDecisions[0];
      assert.equal(view.titleKey, 'events.test.title'); assert.equal(view.choices.length, 2);
      assert.equal(sim.resolveDecision(st, world, dec.id, 'nope').ok, false);
      assert.ok(sim.resolveDecision(st, world, dec.id, 'take').ok);
      assert.equal(st.res.funds, f0 + 123); assert.equal(st.flags.took_gift, 1); assert.equal(st.flags.gifts, 2);
    } else resolveAll(st, world);
    sim.step(st, world);
  }
  assert.ok(seen, 'extra event fired'); assert.equal(st.flags.follow_ran, 1);
  assert.equal(sim.getView(st, world).flags.took_gift, 1);
  const s = sim.summarize(st, world);
  assert.ok(s.timeline.some((t) => t.kind === 'decision' && t.event === 'content_gift' && t.choice === 'take'));
  // survives a save
  const again = sim.deserialize(sim.serialize(st)); assert.equal(again.flags.gifts, 2);
});

test('mode filter: national-only events never fire in global mode', () => {
  const def = base({ id: 'national_only', weight: 1e6, modes: ['national'], choices: [], effects: [{ op: 'flag', name: 'national_fired' }] });
  const st = sim.createGame(world, { seed: 'mode', scenarioId: 'ebola', extraEvents: [def] });
  for (let d = 0; d < 120; d++) { resolveAll(st, world); sim.step(st, world); }
  assert.equal(st.flags.national_fired, undefined);
  const nat = sim.createGame(world, { seed: 'mode', scenarioId: 'ebola', extraEvents: [def], mode: 'national', home: 'TWN', doctrine: 'taipei' });
  for (let d = 0; d < 120 && !nat.flags.national_fired; d++) { resolveAll(nat, world); sim.step(nat, world); }
  assert.equal(nat.flags.national_fired, 1);
  const acts = sim.listActions(nat, world, { kind: 'country', id: 'TWN' }).map((a) => a.id);
  assert.ok(!acts.includes('gov.pheic') && !acts.includes('npi.posture') && acts.includes('nat.alert'));   // since round 2: alert levels replace postures at home
  assert.equal(sim.applyAction(nat, world, { type: 'gov.pheic' }).reason, 'sim.reason.wrong_mode');
  assert.equal(sim.applyAction(nat, world, { type: 'hs.ppe', country: 'USA' }).reason, 'sim.reason.no_authority');
});

test('evalCondition is total: unknown input is false, never throws', () => {
  const st = sim.createGame(world, { scenarioId: 'ebola' });
  for (const c of [null, 5, 'x', {}, { v: 'nope', op: '>', x: 1 }, { all: [{ any: [] }] }, { not: null }]) assert.doesNotThrow(() => sim.evalCondition(st, world, c, -1));
  assert.equal(sim.evalCondition(st, world, { v: 'day', op: '>=', x: 0 }, -1), true);
  assert.equal(sim.evalCondition(st, world, { tag: 'hemorrhagic' }, -1), true);
});
