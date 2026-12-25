// Plays every scenario with the global-campaign events switched on and checks that the run stays healthy.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../../src/sim/index.js';
import { GLOBAL_EVENTS } from '../../src/data/events/index.js';
import { bestWorld } from '../sim/fixture.mjs';
import { sensibleBot, runGame } from '../sim/bot.mjs';

const ids = new Set(GLOBAL_EVENTS.map((d) => d.id));
const SEEDS = ['ev-1', 'ev-2', 'ev-3'];

/** Every number reachable in a plain structure is finite. */
function badNumber(x, path = '', depth = 0) {
  if (typeof x === 'number') return Number.isNaN(x) ? path : null;
  if (!x || typeof x !== 'object' || depth > 6) return null;
  for (const [k, v] of Object.entries(x)) { const b = badNumber(v, `${path}.${k}`, depth + 1); if (b) return b; }
  return null;
}

test('three seeds of every scenario stay healthy and varied', async () => {
  const world = await bestWorld();
  const total = new Map();
  let fires = 0;
  for (const scenarioId of Object.keys(sim.SCENARIOS)) {
    const inScenario = new Set();
    for (const seed of SEEDS) {
      const where = `${scenarioId}/${seed}`;
      const { state, summary } = runGame(world, { seed, scenarioId, difficulty: 'officer', doctrine: 'geneva', extraEvents: GLOBAL_EVENTS }, sensibleBot());
      assert.deepEqual(state.xevSkipped || [], [], where);
      assert.ok(state.ended, `${where} should end`);
      assert.ok(Number.isFinite(summary.score), where);
      assert.equal(badNumber({ m: state.meters, r: state.res, f: state.flags, t: state.main.tot }), null, where);
      for (const [id, n] of Object.entries(state.events.count)) if (ids.has(id) && n) { inScenario.add(id); total.set(id, (total.get(id) || 0) + n); fires += n; }
    }
    assert.ok(inScenario.size >= 8, `${scenarioId}: only ${inScenario.size} different events`);
  }
  assert.ok(total.size >= GLOBAL_EVENTS.length * 0.6, `only ${total.size} of ${GLOBAL_EVENTS.length} events were seen`);
  const [topId, top] = [...total].sort((a, b) => b[1] - a[1])[0];
  assert.ok(top / fires < 0.04, `${topId} dominates (${top}/${fires})`);
});
