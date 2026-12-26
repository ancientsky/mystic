// Decisions seen in recent runs (src/game/recent.js, docs/SIM_API.md §18.2).
import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanRecent, readRecent, noteRecent, recentFor, RECENT_MAX } from '../../src/game/recent.js';
import { createProfile } from '../../src/core/profile.js';
import { memoryBackend } from './recent.fixture.mjs';
import * as sim from '../../src/sim/index.js';
import { bestWorld } from '../sim/fixture.mjs';
import { sensibleBot } from '../sim/bot.mjs';
import { GLOBAL_EVENTS } from '../../src/data/events/index.js';
import { simConfigOf } from '../../src/game/campaign.js';

test('recent decisions: only valid ids, once each, the newest four hundred, and a damaged profile costs nothing', () => {
  assert.deepEqual(cleanRecent('x'), []); assert.deepEqual(cleanRecent(['a', 7, null, '<b>', 'b', 'a', '', '9x', 'x'.repeat(81), '__proto__']), ['b', 'a']);
  const many = cleanRecent(Array.from({ length: 900 }, (_, i) => `ev.${i}`)); assert.equal(many.length, RECENT_MAX); assert.equal(many.at(-1), 'ev.899');
  const backend = memoryBackend(); const p = createProfile({ backend });
  assert.ok(noteRecent(p, 'ev.one')); assert.ok(noteRecent(p, 'ev.two')); assert.ok(noteRecent(p, 'ev.one')); assert.equal(noteRecent(p, 'not an id'), false);
  assert.deepEqual(readRecent(createProfile({ backend })), ['ev.two', 'ev.one'], 'kept across sessions, last met last');
  p.update((d) => { d.recentEvents = { nonsense: true }; }); assert.deepEqual(readRecent(p), []); assert.ok(noteRecent(p, 'ev.three')); assert.deepEqual(readRecent(p), ['ev.three']);
  assert.deepEqual(readRecent(null), []);
});

test('recent decisions: a daily challenge, a typed seed and a repeated operation stay reproducible', () => {
  const p = { get: () => ['ev.a'] };
  assert.deepEqual(recentFor({ seed: 'ROLLED' }, p), ['ev.a']); assert.deepEqual(recentFor({ seed: 'MINE', seedTyped: true }, p), []); assert.deepEqual(recentFor({ daily: true }, p), []); assert.deepEqual(recentFor({ seed: 'DAILY-20261226' }, p), []);
  assert.deepEqual(recentFor({ seed: 'AGAIN', recentEvents: ['ev.b'] }, p), ['ev.b']); assert.deepEqual(recentFor({ seed: 'AGAIN', recentEvents: [] }, p), []);
  assert.equal('seedTyped' in simConfigOf({ seed: 'x', seedTyped: true }), false, 'the engine never sees the marker');
});

test('recent decisions: the next runs repeat fewer of them', async () => {
  const world = await bestWorld(); let withList = 0; let without = 0;
  const run = (seed, recentEvents) => { const met = []; const st = sim.createGame(world, { scenarioId: 'sarsx', seed, extraEvents: GLOBAL_EVENTS, recentEvents }); const bot = sensibleBot();
    for (let i = 0; i < 260 && !st.ended; i++) { bot(st, world); sim.step(st, world); sim.drainOutbox(st); let g = 0; while (st.pendingDecisions.length && g++ < 6) { const d = sim.getView(st, world).pendingDecisions[0]; met.push(d.eventId); sim.resolveDecision(st, world, d.id, (d.choices.find((c) => c.available !== false) || d.choices[0]).id); } } return met; };
  for (let k = 0; k < 6; k++) {
    const first = cleanRecent(run(`r${k}`, [])); assert.ok(first.length > 5);
    withList += run(`s${k}`, first).filter((x) => first.includes(x)).length; without += run(`s${k}`, []).filter((x) => first.includes(x)).length;
  }
  assert.ok(withList < without * 0.85, `${withList} repeats with the list, ${without} without`);
});
