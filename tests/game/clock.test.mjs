// Day clock: fixed step, decoupled from frames, safe catch-up, pause reasons.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createClock, SPEEDS, SECONDS_PER_DAY } from '../../src/game/clock.js';

test('one day every 1.5 s at 1×, independent of frame rate', () => {
  for (const fps of [144, 60, 30, 10]) {
    let days = 0; const c = createClock({ onDay: () => { days++; } });
    for (let i = 0; i < 15 * fps; i++) c.update(1 / fps);
    assert.ok(Math.abs(days - 15 / SECONDS_PER_DAY) <= 1, `${fps} fps → ${days} days`);
  }
});

test('speeds scale the rate and only listed speeds are accepted', () => {
  assert.deepEqual([...SPEEDS], [1, 2, 4]);
  const run = (speed) => { let d = 0; const c = createClock({ onDay: () => { d++; } }); c.setSpeed(speed); for (let i = 0; i < 600; i++) c.update(1 / 60); return d; };
  for (const s of SPEEDS) assert.ok(Math.abs(run(s) - (10 * s) / SECONDS_PER_DAY) <= 1, `speed ${s}`);
  const c = createClock(); assert.equal(c.setSpeed(3), 1); assert.equal(c.nudge(1), 2); assert.equal(c.nudge(1), 4); assert.equal(c.nudge(1), 4); assert.equal(c.nudge(-1), 2);
});

test('a long frame is clamped and the backlog is dropped, never replayed', () => {
  let days = 0; const c = createClock({ onDay: () => { days++; } }); c.setSpeed(4);
  assert.ok(c.update(30) <= 3, 'at most maxStepsPerUpdate days for one huge frame');
  const before = days; c.update(1 / 60);
  assert.ok(days - before <= 1, 'no catch-up burst on the next frame');
  assert.ok(c.fraction() < 1);
  assert.equal(c.update(-1), 0); assert.equal(c.update(NaN), 0);
});

test('pause reasons stack; time is not banked while paused', () => {
  let days = 0; const c = createClock({ onDay: () => { days++; } });
  c.pause('menu'); c.pause('flow');
  for (let i = 0; i < 600; i++) c.update(1 / 60);
  assert.equal(days, 0);
  c.resume('menu'); assert.ok(c.isPaused()); assert.deepEqual(c.reasons(), ['flow']);
  c.resume('flow'); assert.ok(!c.isPaused());
  c.update(0.1); assert.equal(days, 0, 'no burst after resuming');
  assert.equal(c.toggle(), false, 'toggle reports whether the clock is running'); assert.ok(c.has('user')); assert.equal(c.toggle(), true);
});

test('onDay returning false stops the batch and pausing inside onDay holds', () => {
  let days = 0; const c = createClock({ maxStepsPerUpdate: 5, maxFrame: 10, onDay: () => { days++; return days < 2; } }); c.setSpeed(4);
  c.update(3); assert.equal(days, 2);
  let d2 = 0; const c2 = createClock({ maxStepsPerUpdate: 5, maxFrame: 10, onDay: () => { d2++; c2.pause('decision'); } }); c2.setSpeed(4);
  c2.update(3); assert.equal(d2, 1); assert.equal(c2.fraction(), 0);
});

test('listeners hear speed and pause changes', () => {
  const c = createClock(); const seen = []; const off = c.onChange((s) => seen.push(`${s.speed}${s.paused ? 'p' : 'r'}${s.user ? 'u' : ''}`));
  c.setSpeed(2); c.setSpeed(2); c.pause('flow'); c.pause('user'); c.resume('user'); c.resume('flow'); off(); c.setSpeed(4);
  assert.deepEqual(seen, ['2r', '2p', '2pu', '2p', '2r']);
});

test('a hold keeps the part of the day already played, however many holds there are', () => {
  let days = 0; const c = createClock({ onDay: () => { days++; } });
  for (let i = 0; i < 8; i++) c.update(0.125);                      // 1.0 s of a 1.5 s day
  const f = c.fraction(); assert.ok(f > 0.6);
  for (let i = 0; i < 5; i++) { c.pause('panel'); c.update(0.25); assert.equal(c.fraction(), f, 'the sun stays where it was'); c.resume('panel'); }
  for (let i = 0; i < 5; i++) c.update(0.125);
  assert.equal(days, 1, 'opening a desk five times did not start the day over');
});

test('every new reason is heard once, so that the controls can say why time is held', () => {
  const c = createClock(); let n = 0; c.onChange(() => { n++; });
  c.pause('panel'); c.pause('flow'); c.pause('flow'); assert.equal(n, 2); c.resume('panel'); c.resume('panel'); assert.equal(n, 3);
});
