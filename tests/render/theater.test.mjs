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
  for (const k of ['neutral', 'cold', 'crisis', 'hope', 'elegy', 'calm', 'tension', 'grief', 'triumph', 'mystery', 'phantom', 'paper', 'archive', 'kodachrome', 'videotape', 'theatre']) {
    const m = MOODS[k];
    assert.ok(m, k);
    assert.ok(m.lift.every(v => v >= 0 && v < 0.05) && m.gain.every(v => v > 0.6 && v < 1.2) && m.sat >= 0 && m.sat <= 1.3 && Math.abs(m.exp) <= 0.1, `${k} stays inside the look-bible limits`);
  }
  const n = MOODS.neutral;
  assert.deepEqual([n.lift, n.gamma, n.gain, n.sat, n.vig, n.exp], [[0, 0, 0], [1, 1, 1], [1, 1, 1], 1, 0, 0]);
});

test('story channels: lights / belief / fog ease in rows 8..10 and never disturb the layers', async () => {
  const { createDataTable, AUX_ROW } = await import('../../src/render/datatable.js');
  const t = createDataTable(['AAA', 'BBB']);
  assert.equal(t.setAux('nope', {}), false);
  t.setValues('infection', { AAA: 0.5 }); t.setAux('belief', { BBB: 1, ZZZ: 1, AAA: NaN }); t.setAux('lights', { AAA: 2 });
  for (let i = 0; i < 400; i++) t.update(0.05);
  assert.equal(t.texture.image.height, 16);
  const b = t.texture.image.data;
  assert.equal(b[AUX_ROW.belief * 256 + 2], 255); assert.equal(b[AUX_ROW.belief * 256 + 1], 0); assert.equal(b[AUX_ROW.lights * 256 + 1], 255);
  assert.ok(b[0 * 256 + 1] > 100 && b[0 * 256 + 2] === 0, 'infection row untouched');
  t.setAux('belief', {}); for (let i = 0; i < 400; i++) t.update(0.05);
  assert.equal(b[AUX_ROW.belief * 256 + 2], 0, 'missing keys ease back to zero');
});

test('pole guard: wide shots never centre on a pole, close shots are free', async () => {
  const { createGlobeSpace } = await import('../../src/render/camera.js');
  const g = createGlobeSpace();
  assert.ok(Math.abs(g.frameLat(46, 3.6)) <= 32.01); assert.ok(Math.abs(g.frameLat(-80, 5)) <= 32.01);
  assert.equal(g.frameLat(10, 3.6), 10); assert.equal(g.frameLat(64, 1.5), 64);
  let prev = -1; for (let la = 0; la <= 85; la += 1) { const f = g.frameLat(la, 3.0); assert.ok(f >= prev, 'monotonic'); prev = f; }
  g.poleGuard = false; assert.equal(g.frameLat(80, 5), 80);
});

// ---------- round 4: real terrain, aux-channel activity, ramps ----------
import { buildRelief, reliefFromDem, gridPatches, DEM_MAX_M } from '../../src/render/theater-geo.js';
import { bakeRamps } from '../../src/render/ramps.js';

test('the Taiwan DEM asset is a PNG of the documented size', () => {
  const b = readFileSync(new URL('../../assets/geo/taiwan-dem.png', import.meta.url));
  assert.equal(b.toString('latin1', 1, 4), 'PNG');
  assert.deepEqual([b.readUInt32BE(16), b.readUInt32BE(20)], [768, 890]);
  assert.ok(b.length < 600 * 1024, 'DEM stays small');
});

test('reliefFromDem decodes metres×16, masks the sea and context land, and normalises to the highest summit', () => {
  const taiwan = JSON.parse(readFileSync(new URL('../../assets/geo/taiwan.json', import.meta.url)));
  const raster = buildRaster(taiwan, null, 512);
  const w = 64, h = 74, data = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) { const v = 2000 * 16; data[i * 4] = v >> 8; data[i * 4 + 1] = v & 255; data[i * 4 + 3] = 255; }   // 2000 m everywhere
  const r = reliefFromDem(raster, { width: w, height: h, data });
  assert.equal(r.real, true);
  assert.equal(r.data.length, w * h);
  let land = 0, sea = 0;
  for (const v of r.data) { if (v === 0) sea++; else { land++; assert.ok(Math.abs(v - 2000 / DEM_MAX_M) < 1e-6); } }
  assert.ok(land > 20 && sea > land, 'most of the view is sea; the island is not');
  assert.equal(r.texture.image.width, w);
});

test('the analytic relief fallback has the same shape as the DEM relief', () => {
  const taiwan = JSON.parse(readFileSync(new URL('../../assets/geo/taiwan.json', import.meta.url)));
  const r = buildRelief(buildRaster(taiwan, null, 512), 96);
  assert.equal(r.real, false);
  assert.equal(r.data.length, r.width * r.height);
  let max = 0; for (const v of r.data) { assert.ok(v >= 0 && v <= 1); if (v > max) max = v; }
  assert.ok(max > 0.3, 'the central range rises');
});

test('gridPatches builds indexed grids in table space', () => {
  const g = gridPatches([[120, 122, 22, 25, 4, 6], [119, 119.5, 23, 23.5, 2, 2]]);
  assert.equal(g.getAttribute('position').count, 5 * 7 + 3 * 3);
  assert.equal(g.getIndex().count, (4 * 6 + 2 * 2) * 6);
  const p = g.getAttribute('position').array, v = project(25, 120, new Vector3(), 0);
  assert.ok(Math.abs(p[0] - v.x) < 1e-6 && Math.abs(p[2] - v.z) < 1e-6 && p[1] === 0);   // first vertex = north-west corner
});

test('aux story channels report activity only while a value is non-zero', () => {
  const t = createDataTable(['AAA', 'BBB']);
  t.update(0.016);
  assert.equal(t.auxActive('belief'), false);
  t.setAux('belief', { AAA: 1 });
  for (let i = 0; i < 400; i++) t.update(0.05);
  assert.equal(t.auxActive('belief'), true);
  assert.equal(t.auxActive('fog'), false);
  t.setAux('belief', {});
  for (let i = 0; i < 400; i++) t.update(0.05);
  assert.equal(t.auxActive('belief'), false);
});

test('infection ramp runs cold → hot: blue-dominant when low, red-dominant when high, in both palettes', () => {
  for (const pal of ['default', 'cvd']) {
    const b = bakeRamps(new Uint8Array(256 * 8 * 4), pal);
    const at = (v) => { const o = Math.round(v * 255) * 4; return [b[o], b[o + 1], b[o + 2], b[o + 3]]; };
    const lo = at(0.1), hi = at(0.9);
    assert.ok(lo[2] > lo[0], `${pal}: low end is cold`);
    assert.ok(hi[0] > hi[2] * 1.5, `${pal}: high end is hot`);
    assert.ok(hi[3] >= lo[3], `${pal}: presence grows with value`);
  }
});
