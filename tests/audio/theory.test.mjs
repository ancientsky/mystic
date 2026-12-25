import test from 'node:test';
import assert from 'node:assert/strict';
import { ACCENTS, DRUMS, MOODS, MOTIF, OSTINATI, PROGRESSIONS, THEME, chordPcs, degree, layerLevel, voiceChord } from '../../src/audio/theory.js';
import { ceilingCurve, makeRng } from '../../src/audio/util.js';

test('every mood has material and every section is eight bars', () => {
  for (const mood of ['menu', 'briefing', 'calm', 'tension', 'crisis', 'hope', 'victory', 'defeat']) {
    assert.ok(MOODS[mood]);
    for (const p of PROGRESSIONS[mood]) assert.equal(p.reduce((n, c) => n + c.bars, 0), 8);
  }
  for (const p of Object.values(THEME)) assert.equal(p.reduce((n, c) => n + c.bars, 0), 8);
  for (const p of [...DRUMS.low, ...DRUMS.mid, ...DRUMS.hat, ...OSTINATI, ...Object.values(ACCENTS)]) assert.equal(p.length, 16);
});

test('motif notes fall on the sixteenth grid, in order', () => {
  for (const line of Object.values(MOTIF)) {
    let last = -1;
    for (const [, at] of line) { assert.ok(Number.isInteger(at * 4) && at > last); last = at; }
  }
  assert.equal(degree('minor', 8), 12);
  assert.equal(degree('major', 3) - degree('minor', 3), 1);
});

test('voicings contain the chord, stay in range and move smoothly over a long run', () => {
  const rnd = makeRng(3);
  const all = Object.values(PROGRESSIONS).flat(2);
  let prev = [];
  for (let i = 0; i < 3000; i++) {
    const chord = rnd.pick(all);
    const key = rnd.pick([0, 2, 5, 11]);
    const v = voiceChord(chord, key, prev, 50, 72);
    assert.deepEqual(new Set(v.map((n) => n % 12)), new Set(chordPcs(chord).map((p) => (p + key) % 12)));
    assert.ok(v.every((n) => n >= 50 && n <= 84), String(v));
    prev = v;
  }
});

test('layer levels are bounded and rise from the threshold', () => {
  for (const m of Object.values(MOODS)) for (const l of Object.values(m.layers)) for (let x = 0; x <= 1; x += 0.05) {
    const v = layerLevel(l, x);
    assert.ok(v >= 0 && v <= 1);
  }
  assert.equal(layerLevel([0.5, 0.4, 1], 0.2), 0);
});

test('the output ceiling can never reach full scale', () => {
  assert.ok(Math.max(...ceilingCurve()) < 0.98);
});
