import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Vector3 } from '../../vendor/three.bundle.js';
import { triangulate, signedArea } from '../../src/render/triangulate.js';
import { fillPolys, makeScratch, distanceField, nearestId } from '../../src/render/raster.js';
import { createDataTable, FLAG_ROW } from '../../src/render/datatable.js';
import { TW, project, unproject, buildRaster, isletByte } from '../../src/render/theater-geo.js';
import { MOODS } from '../../src/render/post.js';

const taiwan = JSON.parse(readFileSync(new URL('../../assets/geo/taiwan.json', import.meta.url)));
const triArea = (v, ix) => { let a = 0; for (let i = 0; i < ix.length; i += 3) { const p = ix[i], q = ix[i + 1], r = ix[i + 2]; a += Math.abs((v[q * 2] - v[p * 2]) * (v[r * 2 + 1] - v[p * 2 + 1]) - (v[r * 2] - v[p * 2]) * (v[q * 2 + 1] - v[p * 2 + 1])) / 2; } return a; };

test('triangulate: square with a hole keeps its area', () => {
  const outer = [[0, 0], [4, 0], [4, 4], [0, 4]], hole = [[1, 1], [3, 1], [3, 3], [1, 3]];
  const { vertices, indices } = triangulate([outer, hole]);
  assert.ok(Math.abs(triArea(vertices, indices) - 12) < 1e-6);
  const cw = triangulate([outer.slice().reverse()]);
  assert.ok(Math.abs(triArea(cw.vertices, cw.indices) - 16) < 1e-6, 'clockwise input is accepted');
  assert.equal(triangulate([[[0, 0], [1, 1]]]).indices.length, 0);
});

test('triangulate: every Taiwan county polygon (incl. enclave holes) is covered', () => {
  for (const c of taiwan) for (const poly of c.polys) {
    const rings = poly.map(r => r.map(p => [(p[0] - 120) * 100, (p[1] - 24) * 100]));     // keep float32 precision
    const want = Math.abs(signedArea(rings[0])) - rings.slice(1).reduce((s, h) => s + Math.abs(signedArea(h)), 0);
    const { vertices, indices } = triangulate(rings);
    assert.ok(Math.abs(triArea(vertices, indices) - want) / want < 2e-3, `${c.en} ${rings.map(r => r.length)}`);
  }
});

test('raster: even-odd fill, distance field and nearest-id lookup', () => {
  const W = 64, H = 64, ids = new Uint8Array(W * H), view = { lon0: 0, lon1: 64, latTop: 64, latBottom: 0 };
  fillPolys(ids, W, H, [[[[8, 8], [56, 8], [56, 56], [8, 56]], [[24, 24], [40, 24], [40, 40], [24, 40]]]], 3, view, makeScratch());
  assert.equal(ids[32 * W + 12], 3); assert.equal(ids[32 * W + 32], 0, 'hole stays empty'); assert.equal(ids[2 * W + 2], 0);
  const d = distanceField(ids, W, H, 1, false);
  assert.ok(d.data[32 * W + 16] > d.data[32 * W + 9], 'distance grows away from the edge');
  assert.equal(nearestId(ids, W, H, 4, 32, 6, false), 3);
  assert.equal(nearestId(ids, W, H, 1, 1, 3, false), 0);
});

test('data table: values ease to targets, aliases resolve, flags animate', () => {
  const t = createDataTable(['A', 'B'], (k) => (k === 'alias-b' ? 'B' : k));
  assert.equal(t.setValues('infection', { A: 0.5, 'alias-b': 2, C: 1 }), true);
  assert.equal(t.setValues('nope', {}), false);
  for (let i = 0; i < 400; i++) t.update(0.05);
  assert.ok(Math.abs(t.cur[1] - 0.5) < 1e-3 && Math.abs(t.cur[2] - 1) < 1e-3, 'clamped to 0..1 and settled');
  t.setSelected('alias-b');
  for (let i = 0; i < 100; i++) t.update(0.05);
  assert.ok(Math.abs(t.cur[FLAG_ROW * 256 + 2] - 1) < 1e-2);
  assert.equal(t.selectedIndex, 2);
});

test('theatre projection round-trips and the county raster separates enclaves and islands', () => {
  const v = new Vector3(), ll = {};
  for (const [lat, lon] of [[25.04, 121.56], [24.44, 118.33], [21.9, 120.85]]) {
    project(lat, lon, v); unproject(v.x, v.z, ll);
    assert.ok(Math.abs(ll.lat - lat) < 1e-9 && Math.abs(ll.lon - lon) < 1e-9);
  }
  project(25, 121, v); const n = v.z; project(24, 121, v); assert.ok(n < v.z, 'north is −z');
  const r = buildRaster(taiwan, null, 1024);
  const at = (lat, lon) => {
    const x = Math.floor((lon - TW.view.lon0) / (TW.view.lon1 - TW.view.lon0) * r.W), y = Math.floor((TW.view.latTop - lat) / (TW.view.latTop - TW.view.latBottom) * r.H);
    const k = r.ids[y * r.W + x]; return k ? taiwan[k - 1].id : null;
  };
  assert.equal(at(25.04, 121.56), '63000'); assert.equal(at(24.9, 121.55), '65000', 'New Taipei surrounds Taipei');
  assert.equal(at(23.48, 120.45), '10020'); assert.equal(at(23.45, 120.6), '10010', 'Chiayi City inside Chiayi County');
  assert.equal(at(24.44, 118.33), '09020'); assert.equal(at(23.57, 119.58), '10016'); assert.equal(at(26.16, 119.95), '09007');
  assert.equal(at(23.5, 119.0), null);
  const small = isletByte([[[120, 23], [120.005, 23], [120.005, 23.005], [120, 23.005]]]);
  const big = isletByte(taiwan.find(c => c.id === '10015').polys[0]);
  assert.ok(small < 80 && big === 255, 'islets are damped, real counties are not');
});

test('mood grades: neutral is the identity', () => {
  assert.deepEqual(Object.keys(MOODS), ['neutral', 'cold', 'crisis', 'hope', 'elegy']);
  const n = MOODS.neutral;
  assert.deepEqual([n.lift, n.gamma, n.gain, n.sat, n.vig, n.exp], [[0, 0, 0], [1, 1, 1], [1, 1, 1], 1, 0, 0]);
});
