// The demo's rules (src/demo/brain.js): legal orders only, a reason for each, and a result worth showing to people.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../../src/sim/index.js';
import { bestWorld } from '../sim/fixture.mjs';
import { taiwanConfig, taiwanWorld } from '../sim/natbot.mjs';
import { chooseCourse, chooseInCase, createMemo, given, nextOrder } from '../../src/demo/brain.js';
import { DEMO_STRINGS } from '../../src/demo/strings.js';

/** Plays like the demo does on screen: at most one order every `every` days. */
function play(world, config, { every = 4, maxDays = 1200 } = {}) {
  const state = sim.createGame(world, config); const memo = createMemo(); const used = {}; const whys = new Set(); let refused = 0; let decisions = 0;
  for (let d = 0; d < maxDays && !state.ended; d++) {
    for (let k = 0; k < 8 && state.pendingDecisions.length; k++) {
      const v = sim.getView(state, world); const dec = v.pendingDecisions[0]; const pick = chooseCourse(dec, v.resources) ?? { choice: dec.choices[0], why: 'demo.why.onlyWay' };
      whys.add(pick.why); assert.ok(sim.resolveDecision(state, world, dec.id, pick.choice.id).ok, `${dec.eventId}: ${pick.choice.id}`); decisions++;
    }
    if (d % every === 0) {
      const v = sim.getView(state, world); const o = nextOrder(v, memo, (a) => sim.previewAction(state, world, a).ok);
      if (o) { whys.add(o.why); const r = sim.applyAction(state, world, o.action); if (r.ok) { given(memo, o, v.day); used[o.action.type] = (used[o.action.type] ?? 0) + 1; } else refused++; }
    }
    sim.step(state, world); sim.drainOutbox(state);
  }
  return { state, used, whys, refused, decisions, summary: sim.summarize(state, world) };
}
const checkWords = (whys) => { for (const w of whys) for (const l of ['zh-TW', 'en', 'ja']) assert.ok(DEMO_STRINGS[l][w], `${l}: ${w}`); };

test('world mission: every order is legal and explained, and the run ends with lives saved', async () => {
  const world = await bestWorld();
  const r = play(world, { seed: 'demo-1', scenarioId: 'fluh5', difficulty: 'officer' }, { every: 2 });
  assert.equal(r.refused, 0); assert.ok(r.state.ended, 'the run ends'); checkWords(r.whys);
  assert.ok(Object.keys(r.used).length >= 8, `variety: ${JSON.stringify(r.used)}`);
  assert.ok(r.summary.savedFrac > 0.5, `lives saved ${r.summary.savedFrac}`); assert.ok('SAB'.includes(r.summary.grade), `grade ${r.summary.grade}`);
});

test('Taiwan Command: every order is legal and explained', async () => {
  const { world } = await taiwanWorld(); const { config } = await taiwanConfig('tw.sc.first_flight');
  const r = play(world, { seed: 'demo-2', difficulty: 'officer', ...config }, { every: 3, maxDays: 400 });
  assert.equal(r.refused, 0); checkWords(r.whys);
  assert.ok(Object.keys(r.used).length >= 6, `variety: ${JSON.stringify(r.used)}`);
});

test('a dilemma in a campaign is not read with the words of the global pack', () => {
  const d = { eventId: 'tw.h5_farm', choices: [{ id: 'joint', available: true }, { id: 'pay', available: true }, { id: 'quiet', available: true }] };
  assert.equal(chooseCourse(d, {}).choice.id, 'joint'); assert.equal(chooseCourse(d, {}).why, 'demo.why.steady');
});

test('a dilemma: closed courses are never picked, ruinous ones are avoided', () => {
  const d = { choices: [{ id: 'a', available: false }, { id: 'b', available: true, cost: { funds: 95 } }, { id: 'c', available: true, cost: { funds: 5 } }] };
  assert.equal(chooseCourse(d, { funds: 100, pc: 50 }).choice.id, 'c');
  assert.equal(chooseCourse({ choices: [{ id: 'ignore', available: true }, { id: 'publish', available: true }] }, {}).choice.id, 'publish');
  assert.equal(chooseCourse({ choices: [{ id: 'a', available: false }] }), null);
});

test('a case file: the teaching answer, and the road worth most among those offered', () => {
  assert.deepEqual(chooseInCase({ type: 'deduce', answer: ['x', 'y'] }, []).answer, ['x', 'y']);
  assert.equal(chooseInCase({ type: 'scene', choices: [{ id: 'p', points: 1 }, { id: 'q', points: 5 }, { id: 'r', points: 9 }] }, ['p', 'q']).choice, 'q');
});

test('dengue in the south: breeding sites, not quarantine hotels and vaccines', async () => {
  const { world } = await taiwanWorld(); const { config } = await taiwanConfig('tw.sc.southern_summer');
  const r = play(world, { seed: 'demo-3', difficulty: 'officer', ...config }, { every: 2, maxDays: 400 });
  assert.equal(r.refused, 0); checkWords(r.whys); assert.ok(r.used['tw.act.source_clear'] >= 3, JSON.stringify(r.used));
  for (const id of ['nat.border.hotels', 'nat.vax.order', 'nat.supply.production']) assert.ok(!r.used[id], `${id} makes no sense against mosquitoes`);
});
