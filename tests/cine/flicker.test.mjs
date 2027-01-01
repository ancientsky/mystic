import test from 'node:test';
import assert from 'node:assert/strict';
import { fail } from '../../src/cine/rooms.js';
import { artKindFor } from '../../src/ui/screens/pathogen-art.js';
import { rampColor, insidePolys } from '../../src/ui/screens/map2d.js';

test('failing lights never flash: at most two falls, no jump between frames', () => {
  for (let i = 0; i < 60; i++) { let falls = 0; let dir = 0; let prev = 1; for (let f = 0; f <= 90; f++) { const v = fail(f / 60, i); assert.ok(v >= 0 && v <= 1); assert.ok(Math.abs(v - prev) < 0.15, `jump ${prev} to ${v}`); const d = Math.sign(+(v - prev).toFixed(4)); if (d < 0 && dir >= 0) falls++; if (d) dir = d; prev = v; } assert.ok(falls <= 2, `lamp ${i}: ${falls} falls`); assert.equal(prev, 0); }
});
test('a drawing belongs to a listed pathogen or family; broad classes and the unknown stay neutral', () => {
  assert.equal(artKindFor('dengue'), 'flavi'); assert.equal(artKindFor('yfever'), 'flavi'); assert.equal(artKindFor('sarsx respiratory viral'), 'corona');
  for (const x of ['chik', 'arbovirus', 'vector viral arbovirus', 'diseasex', 'ev71 enterovirus', 'bacterial', null]) assert.equal(artKindFor(x), 'unknown', String(x));
});
test('flat map: ramp colours and hit test', () => {
  assert.match(rampColor('infection', 0.5), /^rgba\(\d+,\d+,\d+,0?\.\d+\)$/); assert.equal(rampColor('infection', undefined), null); assert.equal(rampColor('nope', 0.5), null);
  const sq = [[[[0, 0], [10, 0], [10, 10], [0, 10]], [[4, 4], [6, 4], [6, 6], [4, 6]]]]; assert.ok(insidePolys(sq, 2, 2)); assert.ok(!insidePolys(sq, 5, 5), 'a hole is outside'); assert.ok(!insidePolys(sq, 11, 2));
});
