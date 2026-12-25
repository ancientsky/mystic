// No dead ends: a pending decision can always be answered and step() can always be made to advance.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../../src/sim/index.js';
import { bestWorld } from './fixture.mjs';
import { taiwanWorld, taiwanConfig } from './natbot.mjs';

const T = (id) => 'sim.ev.' + id;
/** Proceed by any legal means: step, or answer the first pending decision with its first available choice. Returns false on a deadlock. */
function proceed(st, world, pickLast) {
  if (st.ended) return true;
  if (!st.pendingDecisions.length) return sim.step(st, world) || !!st.ended;
  const d = sim.getView(st, world).pendingDecisions[0], open = d.choices.filter((c) => c.available);
  if (!open.length) return false;
  const c = pickLast ? open[open.length - 1] : open[0];
  return sim.resolveDecision(st, world, d.id, c.id).ok === true;      // what the view offers must be accepted
}
function lcg(seed) { let x = seed >>> 0; return () => ((x = (Math.imul(x, 1664525) + 1013904223) >>> 0) / 4294967296); }

test('zero-cost choices resolve with negative funds; every decision keeps a free way out', async () => {
  const world = await bestWorld();
  const defs = [
    { id: 'sl.a', titleKey: T('a'), bodyKey: T('a'), weight: 0, choices: [{ id: 'pay', labelKey: 'x', cost: { funds: 30 }, effects: [] }, { id: 'free', labelKey: 'x', effects: [{ op: 'flag', name: 'sl_free', x: 1 }] }] },
    { id: 'sl.b', titleKey: T('b'), bodyKey: T('b'), weight: 0, choices: [{ id: 'big', labelKey: 'x', cost: { funds: 80, pc: 10 }, effects: [] }, { id: 'small', labelKey: 'x', cost: { funds: 20 }, effects: [{ op: 'flag', name: 'sl_small', x: 1 }] },
      { id: 'locked', labelKey: 'x', requires: { flag: 'never_set' }, effects: [] }] },
  ];
  const st = sim.createGame(world, { seed: 'sl-1', scenarioId: 'sarsx', coreEvents: false, extraEvents: [defs[0]] });
  assert.equal(sim.applyEffects(st, world, [{ op: 'add', v: 'funds', x: -1e6 }]).ok, true);
  assert.equal(st.res.funds, sim.FUNDS_FLOOR, 'effects stop at the debt floor');
  sim.triggerEvent(st, world, 'sl.a', { delay: 0 }); sim.step(st, world);
  let d = sim.getView(st, world).pendingDecisions[0];
  assert.deepEqual(d.choices.map((c) => [c.id, c.available]), [['pay', false], ['free', true]]);
  assert.equal(sim.resolveDecision(st, world, d.id, 'pay').reason, 'sim.reason.no_funds');
  assert.equal(sim.resolveDecision(st, world, d.id, 'free').ok, true); assert.equal(st.flags.sl_free, 1);
  // content can never define a decision without a free, unconditional way out
  assert.equal(sim.validateEventDef(defs[1]).ok, false);
  assert.ok(st.res.funds < 0 && st.res.funds >= sim.FUNDS_FLOOR); assert.equal(sim.step(st, world), true);
});

test('fuzz: with random (also negative) resources, the listed availability always matches resolveDecision and play never deadlocks', async () => {
  const world = await bestWorld(), { world: tw } = await taiwanWorld();
  const { config } = await taiwanConfig('tw.sc.first_flight', { seed: 'sl-f' });
  const G = await import('../../src/data/events/index.js');
  const setups = [[world, { scenarioId: 'sarsx', extraEvents: G.GLOBAL_EVENTS }], [world, { scenarioId: 'ebola' }], [tw, config], [tw, { scenarioId: 'ev71', mode: 'national', home: 'TWN' }]];
  let decisions = 0;
  for (let k = 0; k < setups.length; k++) for (const seed of [1, 2]) {
    const [w, cfg] = setups[k], rnd = lcg(k * 97 + seed), st = sim.createGame(w, { ...cfg, seed: 'sl-f' + seed });
    for (let i = 0; i < 400 && !st.ended; i++) {
      if (rnd() < 0.25) { st.res.funds = Math.round(rnd() * 160 - 60); st.res.pc = Math.round(rnd() * 40 - 5); st.seq++; }
      if (st.pendingDecisions.length) {
        decisions++;
        const d = sim.getView(st, w).pendingDecisions[0];
        for (const c of d.choices) if (!c.available) { const f = st.res.funds, r = sim.resolveDecision(st, w, d.id, c.id); assert.equal(r.ok, false, `${d.eventId}/${c.id} was listed unavailable`); assert.equal(st.res.funds, f); }
        assert.ok(d.choices.some((c) => c.available), `${d.eventId}: at least one choice is open (funds ${st.res.funds}, pc ${st.res.pc})`);
      }
      assert.equal(proceed(st, w, rnd() < 0.5), true, `deadlock on day ${st.day} (funds ${st.res.funds}, pc ${st.res.pc})`);
    }
  }
  assert.ok(decisions > 60, 'the fuzz met real decisions: ' + decisions);
});

test('invariant: across the scenario matrix, modes and difficulties, there is always a legal way to proceed', async () => {
  const world = await bestWorld(), { world: tw } = await taiwanWorld();
  const diffs = Object.keys(sim.DIFFICULTIES);
  let n = 0;
  for (const id of Object.keys(sim.SCENARIOS)) {
    const sc = sim.SCENARIOS[id], modes = sc.modes;
    for (const mode of modes) {
      const w = mode === 'national' ? tw : world, diff = diffs[n++ % diffs.length];
      const st = sim.createGame(w, { seed: 'inv-' + id, scenarioId: id, difficulty: diff, ...(mode === 'national' ? { mode, home: 'TWN' } : {}) });
      let last = -1, stuck = 0;
      for (let i = 0; i < 1500 && !st.ended && st.day < 420; i++) {
        assert.equal(proceed(st, w, i % 3 === 0), true, `${id}/${mode}/${diff}: deadlock on day ${st.day}`);
        stuck = st.day === last ? stuck + 1 : 0; last = st.day;
        assert.ok(stuck < 40, `${id}/${mode}: the day does not advance`);
      }
      assert.ok(st.ended || st.day >= 420, `${id}/${mode}: reached day ${st.day}`);
    }
  }
});
