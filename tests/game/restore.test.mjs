// A loaded ordinary save must get its event definitions back (they are not stored in the save). Regression: the
// controller once passed the world as `content`, so every loaded game continued with no pack events at all.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeSyntheticWorld } from '../sim/fixture.mjs';
import * as sim from '../../src/sim/index.js';
import * as events from '../../src/data/events/index.js';
import { restoreSim } from '../../src/game/save.js';

const world = makeSyntheticWorld();
const packIds = new Set(events.GLOBAL_EVENTS.map((e) => e.id)); const memeIds = new Set(events.MEME_EVENTS.map((e) => e.id));

function firedAfterRestore(state, days, ids) {
  const seen = new Set();
  for (let d = 0; d < days && !state.ended; d++) {
    for (const p of [...state.pendingDecisions]) {
      const v = sim.getView(state, world).pendingDecisions.find((x) => x.id === p.id);
      for (const k of [p.event, p.eventId, p.def, v?.eventId, v?.event]) if (ids.has(k)) seen.add(k);
      sim.resolveDecision(state, world, p.id, v.choices.find((c) => c.available).id);
    }
    sim.step(state, world);
    if (seen.size >= 2) break;
  }
  return seen;
}

test('an ordinary save is restored with the global event pack attached', () => {
  const a = sim.createGame(world, { scenarioId: Object.keys(sim.SCENARIOS)[0], seed: 'restore-1', extraEvents: events.GLOBAL_EVENTS });
  for (let d = 0; d < 20; d++) sim.step(a, world);
  const text = sim.serialize(a);
  const b = restoreSim(sim, text, null, events);
  assert.equal(b.day, a.day);
  assert.ok(firedAfterRestore(b, 260, packIds).size >= 1, 'a pack event can still fire after loading');
  const bare = sim.deserialize(text);                              // what the bug amounted to
  assert.equal(firedAfterRestore(bare, 260, packIds).size, 0, 'without content no pack event fires (the regression this guards)');
});

test('a meme-mode save gets the meme pack back; an ordinary one never does', () => {
  const m = sim.createGame(world, events.withMemeMode({ scenarioId: Object.keys(sim.SCENARIOS)[0], seed: 'restore-2' }));
  assert.equal(m.flags.meme, 1);
  const r = restoreSim(sim, sim.serialize(m), null, events);
  const att = sim.attachContent(r, { extraEvents: [...events.GLOBAL_EVENTS, ...events.MEME_EVENTS] });
  assert.equal(att.hashMatch, true, 'restored with global + meme definitions');
  const o = sim.createGame(world, { scenarioId: Object.keys(sim.SCENARIOS)[0], seed: 'restore-3', extraEvents: events.GLOBAL_EVENTS });
  const ro = restoreSim(sim, sim.serialize(o), null, events);
  assert.equal(sim.attachContent(ro, { extraEvents: events.GLOBAL_EVENTS }).hashMatch, true);
  assert.equal(firedAfterRestore(ro, 200, memeIds).size, 0, 'no meme event in an ordinary game');
});

test('a campaign save keeps the plugin\'s own content', () => {
  const content = { extraEvents: events.GLOBAL_EVENTS.slice(0, 5) };
  const a = sim.createGame(world, { scenarioId: Object.keys(sim.SCENARIOS)[0], seed: 'restore-4', ...content });
  const b = restoreSim(sim, sim.serialize(a), content, events);
  assert.equal(sim.attachContent(b, content).hashMatch, true);
});
