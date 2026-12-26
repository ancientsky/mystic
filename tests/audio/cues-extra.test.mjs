import test from 'node:test';
import assert from 'node:assert/strict';
import { createAudio } from '../../src/audio/index.js';
import { CBS, CBS_CEILING, cbsPlan, createCbsGuard } from '../../src/audio/cbs.js';
import { MELODIES, MELODY_PEAK, melodySchedule, melodyTone } from '../../src/audio/melodies.js';
import { RAW } from '../../src/audio/sfx-levels.js';
import { UI_META } from '../../src/audio/sfx-ui.js';
import { ceilingCurve, makeRng } from '../../src/audio/util.js';

const plan = (o, seed = 3) => cbsPlan({ ...o, rnd: makeRng(seed) });

test('alert.cbs: the schedule is deterministic, short and staggered', () => {
  for (let seed = 1; seed < 40; seed++) for (const phones of [1, 6, 24]) for (const straggler of [false, true]) {
    const p = plan({ phones, straggler }, seed);
    assert.deepEqual(p, plan({ phones, straggler }, seed));
    assert.ok(p.duration <= (straggler ? CBS.late + 1.2 : CBS.max), `${p.duration}`);
    if (straggler) assert.equal(p.tones.at(-3).at, 4, 'the texts say four seconds');
    assert.equal(p.tones.length, 3 * (phones + (straggler ? 1 : 0)));
    const starts = p.tones.filter((_, i) => i % 3 === 0).slice(0, phones).map((e) => e.at);
    assert.ok(Math.min(...starts) === 0 && Math.max(...starts) <= 0.12);
    if (straggler) assert.ok(p.tones.at(-3).at > Math.max(...p.tones.slice(0, -3).map((e) => e.at + e.d)) - 0.05, 'the late one is alone');
  }
  assert.equal(plan({ phones: 500 }).phones, 24);
  assert.equal(plan({ phones: NaN }).phones, 14);
  assert.equal(plan({ phones: 20, limit: 8 }).phones, 8);
});

test('alert.cbs is not a real warning signal: no 853 or 960 Hz, and never those two notes a tone apart', () => {
  for (let seed = 1; seed < 60; seed++) for (const e of plan({ phones: 24, straggler: true }, seed).tones) {
    for (const h of [1, 2, 3, 5]) for (const real of [853, 960]) assert.ok(Math.abs((e.f * h) / real - 1) > 0.04, `${e.f} x${h}`);
  }
  assert.ok(Math.abs(12 * Math.log2(CBS.hi / CBS.lo) - 6) < 0.05);
});

test('alert.cbs: soft start, limited level, vibration only when calm', () => {
  assert.ok(CBS.fade >= 0.03);
  const c = ceilingCurve(CBS_CEILING * 0.6, CBS_CEILING);
  assert.ok(Math.max(...c) <= CBS_CEILING + 1e-6);
  // Worst case through the limiter, levelled: still well under the score's loudest peaks (about -4 dBFS).
  assert.ok(20 * Math.log10(CBS_CEILING) + UI_META['alert.cbs'].peak - RAW['alert.cbs'] <= -9);
  const calm = plan({ phones: 14, straggler: true, calm: true });
  assert.equal(calm.tones.length, 0);
  assert.ok(calm.buzzes.length > 0 && calm.duration <= CBS.late + 1.2);
});

test('alert.cbs: not in the first minute, then at most once in ninety seconds', () => {
  let t = 1000;
  const g = createCbsGuard(() => t);
  assert.equal(g.ready(), false);
  t += 59; assert.equal(g.ready(), false);
  t += 1; assert.equal(g.ready(), true);
  g.mark();
  t += 89; assert.equal(g.ready(), false);
  t += 1; assert.equal(g.ready(), true);
});

test('melodies: timing follows the tempo, bad input is harmless, length is bounded', () => {
  assert.deepEqual(melodySchedule([[60, 1], [null, 1], [62, 2]], 60), { events: [{ at: 0, d: 1, m: 60 }, { at: 2, d: 2, m: 62 }], seconds: 4 });
  assert.equal(melodySchedule('nope').events.length, 0);
  assert.equal(melodySchedule([[999, 1], ['x', 1], [60, NaN], null]).events.length, 0);
  assert.ok(melodySchedule(Array.from({ length: 900 }, () => [60, 4]), 30).seconds <= 30);
  const e = MELODIES.furElise;
  assert.deepEqual(e.notes.slice(0, 9).map((n) => n[0]), [76, 75, 76, 75, 76, 71, 74, 72, 69]);
  assert.equal(e.notes.reduce((n, x) => n + x[1], 0), 0.5 + 7 * 1.5 + 1, 'pickup, seven bars of 3/8, last note');
  assert.ok(melodySchedule(e.notes, e.tempo).seconds < 12);
});

test('melodies: farther is quieter and duller, and never loud', () => {
  let last = melodyTone(0, 5);
  assert.ok(last.level <= MELODY_PEAK);
  for (const x of [0.25, 0.5, 0.75, 1]) { const n = melodyTone(x, 1); assert.ok(n.level < last.level && n.cutoff < last.cutoff && n.wet > last.wet); last = n; }
});

test('the new calls are inert before audio is running', () => {
  const a = createAudio();
  assert.equal(a.playCue({ theme: 'main', form: 'full' }), 0);
  assert.equal(a.playCue(), 0);
  assert.equal(a.playMelody('furElise'), 0);
  assert.equal(a.sfx('alert.cbs', { phones: 9 }), false);
  a.stopMelody(); a.dispose();
});
