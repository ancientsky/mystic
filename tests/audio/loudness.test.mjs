// Issue #18: the recorded pieces differ by 6 LU as mixed; the record player evens them out.
import test from 'node:test';
import assert from 'node:assert/strict';
import { TRACKS, trimDb } from '../../src/audio/soundtrack.js';

test('no recorded piece is much louder than another, and none is pushed past full scale', () => {
  const now = TRACKS.map((t) => t.loud + trimDb(t)); const was = TRACKS.map((t) => t.loud);
  assert.ok(Math.max(...was) - Math.min(...was) > 6); assert.ok(Math.max(...now) - Math.min(...now) <= 1, now.map((x) => x.toFixed(1)).join(' '));
  for (const t of TRACKS) assert.ok(t.peak + trimDb(t) <= 0, t.id);
});
