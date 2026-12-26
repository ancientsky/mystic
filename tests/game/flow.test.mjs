// The flow queue and the guard on the held clock (src/game/flow.js, docs/PACING.md).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createFlow, createHoldGuard, HOLD_LIMIT } from '../../src/game/flow.js';
import { createClock } from '../../src/game/clock.js';
import { createDirector } from '../../src/game/director.js';

const rig = () => { const clock = createClock({ onDay: () => true }); const errors = []; const flow = createFlow({ onHold: () => clock.pause('flow'), onIdle: () => clock.resume('flow'), onError: (e) => errors.push(e) }); return { clock, flow, errors }; };
const soon = () => new Promise((ok) => { setTimeout(ok, 5); });

test('flow: jobs run in order with the clock held; a job that throws does not hold it', async () => {
  const { clock, flow, errors } = rig(); const seen = [];
  flow.enqueue(async () => { await soon(); seen.push(1); }); flow.enqueue(() => { throw new Error('x'); }); const last = flow.enqueue(() => { seen.push(2); });
  assert.ok(clock.has('flow')); assert.equal(flow.depth(), 3);
  await last; assert.deepEqual(seen, [1, 2]); assert.equal(errors.length, 1); assert.equal(flow.depth(), 0); assert.equal(clock.isPaused(), false);
});

test('flow: a job that never settles is let go: nothing queued behind it is lost, and its late end changes nothing', async () => {
  const { clock, flow } = rig(); let free; const seen = [];
  flow.enqueue(() => new Promise((ok) => { free = ok; })); const next = flow.enqueue(() => { seen.push('next'); });
  await soon(); assert.deepEqual(seen, []); assert.equal(flow.release(), true); assert.equal(flow.late(), 1);
  await next; assert.deepEqual(seen, ['next']); assert.equal(flow.depth(), 0); assert.equal(clock.isPaused(), false);
  free(); await soon(); assert.equal(flow.late(), 0); assert.equal(flow.depth(), 0); assert.equal(flow.release(), false);
});

test('guard: a clock held with nothing on screen is released after a few seconds, with one warning', () => {
  const warned = []; const out = []; const g = createHoldGuard({ release: (i) => out.push(i), warn: (m) => warned.push(m) });
  const at = (n, c) => { for (let i = 0; i < n; i++) g.tick({ dt: 1, ...c }); };
  at(60, { flow: 1, reasons: ['flow'], surface: true }); at(60, { flow: 1, reasons: ['flow'], skip: true }); at(60, { reasons: ['user', 'menu'] }); assert.equal(out.length, 0, 'a screen, a fast-forward and the player\'s own pause are not leaks');
  at(HOLD_LIMIT.bare - 1, { flow: 1, reasons: ['flow'] }); at(1, { flow: 1, reasons: ['flow'], surface: true }); at(HOLD_LIMIT.bare - 1, { flow: 1, reasons: ['flow'] }); assert.equal(out.length, 0, 'the count starts again after a screen');
  at(1, { flow: 1, reasons: ['flow', 'user'] }); assert.equal(out.length, 1); assert.equal(warned.length, 1); assert.match(warned[0], /flow, user/); assert.deepEqual(out[0].reasons, []);
  at(HOLD_LIMIT.loading - 1, { flow: 1, reasons: ['flow'], loading: true }); assert.equal(out.length, 1, 'patient while something loads'); at(1, { flow: 1, reasons: ['flow'], loading: true }); assert.equal(out.length, 2);
  at(HOLD_LIMIT.bare, { reasons: ['panel', 'user'] }); assert.deepEqual(out[2].reasons, ['panel'], 'a leaked hold is given back; the player\'s pause is kept');
});

test('busy() means the flow queue and nothing else: a spent budget must not read as a held clock', () => {
  // seen in abroad phase 2: after two sittings busy() stayed true for half a minute with nothing on screen
  let t = 0; const d = createDirector({ now: () => t }); const { flow } = rig();
  for (let i = 0; i < 2; i++) { d.play(); d.modal(true); t += 2; d.modal(false); }
  assert.equal(d.canInterrupt(), false); assert.equal(flow.depth(), 0);
  const src = readFileSync(new URL('../../src/game/index.js', import.meta.url), 'utf8');
  const defs = [...src.matchAll(/\bbusy: \(\) => ([^,\n]+),/g)].map((m) => m[1]); assert.equal(defs.length, 2);
  for (const x of defs) assert.equal(x, 'flow.depth() > 0');
});

test('gate: what is stacked behind a screen the player called in early is the same sitting and does not wait again', () => {
  let t = 0; const d = createDirector({ now: () => t });
  for (let i = 0; i < 2; i++) { d.play(); d.modal(true); t += 2; d.modal(false); }
  d.play(); assert.ok(d.gate().wait > 0); d.modal(true, { asked: true }); t += 2; d.modal(false);
  assert.deepEqual(d.gate(), { wait: 0, sitting: true });
});
