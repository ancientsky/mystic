// Issue #36: real epidemics leave months between two decisions; a replay must not make the player sit through them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHistoryPlugin, legPace } from '../../src/campaign/history/plugin.js';
import { buildHistoryContent } from '../../src/campaign/history/catalog.js';
import { createClock, MAX_DAYS_PER_SECOND } from '../../src/game/clock.js';
import { HISTORY } from './entries.mjs';

const MOST = 90;   // seconds of running time at ×1
for (const id of HISTORY) test(`${id}: no wait between two chapters is longer than ${MOST} s at ×1`, async () => {
  const b = await buildHistoryContent(id); const c = b.campaign; const days = c.beats.map((x) => x.trigger.day).filter((d) => d >= 0).sort((x, y) => x - y);
  let at = 0; const waits = [];
  for (let day = 0; day < b.span; day++) { at += legPace(c, b.span, day).seconds; if (days.includes(day)) { waits.push(at); at = 0; } }
  waits.push(at); assert.ok(Math.max(...waits) <= MOST, waits.map((x) => x.toFixed(0)).join(' '));
  for (const d of days) assert.equal(legPace(c, b.span, d).seconds, c.pace?.secondsPerDay || 1.5, 'a chapter opens at the usual pace');
});

test('the shortest day at ×4 still leaves no more than four days a second', () => {
  let n = 0; const k = createClock({ secondsPerDay: 0.3, onDay: () => { n++; } }); k.setSpeed(4);
  for (let i = 0; i < 600; i++) k.update(1 / 60);
  assert.ok(n <= MAX_DAYS_PER_SECOND * 10 + 1 && n >= MAX_DAYS_PER_SECOND * 10 - 1, `${n} days in 10 s`);
});

test('the quick months are announced once; the relaxed director keeps the usual day; the jump asks first and goes to the chapter', async () => {
  const built = await buildHistoryContent('camp.h1n12009');
  const make = (pacing, yes = true) => {
    const log = []; const went = []; let day = 241; let per = 1.5; let pending = [];
    const ctx = {
      app: { settings: { get: () => pacing }, ui: { confirm: async () => yes } }, sim: { view: () => ({ day, pendingDecisions: pending }) },
      clock: { day: () => day, setSecondsPerDay: (x) => { per = x; }, fastForward: async (to) => { went.push(to); } },
      hud: { log: (x) => log.push(x.key), refresh() {} }, save: { autosave() {} }, queue: { busy: () => false, enqueue: (fn) => fn(), titleCard() {}, beat() {}, caseFile: async () => null },
    };
    const plugin = createHistoryPlugin({ built, seed: 1, loadCase: async () => null }); plugin.state.opened = true;
    return { plugin, ctx, log, went, per: () => per, at: (d) => { day = d; plugin.onDay(ctx, []); }, hold: (x) => { pending = x; } };
  };
  const a = make('standard'); a.at(242); a.at(243); assert.ok(a.per() < 0.4); assert.deepEqual(a.log, ['history.log.quick']);
  assert.equal(await a.plugin.model.jump(), true); assert.deepEqual(a.went, [480]);
  a.hold([{}]); assert.equal(await a.plugin.model.jump(), false, 'not over an open decision'); a.hold([]);
  a.at(477); assert.equal(a.per(), 1.5); assert.equal(a.plugin.model.jumpable(477), 0);
  const b = make('relaxed', false); b.at(242); assert.equal(b.per(), 1.5); assert.deepEqual(b.log, []); assert.equal(await b.plugin.model.jump(), false); assert.deepEqual(b.went, []);
});

test('a film on the way does not end the jump (issue #37); a decision does', async () => {
  const built = await buildHistoryContent('camp.h1n12009');
  const run = async (stops) => {
    let day = 245; let pending = []; const queue = []; const seen = [];
    const ctx = {
      app: { ui: { confirm: async () => true } }, sim: { view: () => ({ day, pendingDecisions: pending }) }, hud: { log() {} },
      clock: { day: () => day, setSecondsPerDay() {}, fastForward: async (to) => { while (day < to && !pending.length) { day++; if (stops[day]) { seen.push(stops[day]); if (stops[day] === 'decision') pending = [{}]; queue.push(async () => { seen.push('shown'); }); break; } } } },
      queue: { busy: () => false, enqueue: (fn) => queue.push(fn) },
    };
    const plugin = createHistoryPlugin({ built, seed: 1, loadCase: async () => null }); plugin.onDay(ctx, []);
    assert.equal(await plugin.model.jump(), true); while (queue.length) await queue.shift()();
    return { day, seen };
  };
  assert.deepEqual(await run({ 274: 'film', 300: 'film' }), { day: 480, seen: ['film', 'shown', 'film', 'shown'] });
  assert.equal((await run({ 274: 'film', 300: 'decision' })).day, 300);
});
