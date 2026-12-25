import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from '../../vendor/three.bundle.js';
import { latLonToVec3, vec3ToLatLon, slerpUnit, angDiff, wrapLon, catmull, EASE } from '../../src/render/geo.js';
import { bakeRamps, LAYERS, layerLegend } from '../../src/render/ramps.js';
import { TIERS, QUALITY_ORDER, lowerTier } from '../../src/render/quality.js';

test('lat/lon ↔ vector round trip and axis convention', () => {
  const v = latLonToVec3(0, 0); assert.ok(Math.abs(v.x - 1) < 1e-9);
  const e = latLonToVec3(0, 90); assert.ok(Math.abs(e.z + 1) < 1e-9, 'lon 90E is −Z');
  const n = latLonToVec3(90, 0); assert.ok(Math.abs(n.y - 1) < 1e-9);
  for (const [lat, lon] of [[23.7, 121], [-33.9, 151.2], [64, -150], [-17.7, 178], [0, -179.5]]) {
    const ll = vec3ToLatLon(latLonToVec3(lat, lon, 2.5));
    assert.ok(Math.abs(ll.lat - lat) < 1e-6 && Math.abs(ll.lon - lon) < 1e-6);
  }
});

test('slerp stays on the unit sphere and hits the midpoint of a great circle', () => {
  const a = latLonToVec3(0, 0), b = latLonToVec3(0, 90), o = new Vector3();
  slerpUnit(a, b, 0.5, o);
  assert.ok(Math.abs(o.length() - 1) < 1e-9);
  const ll = vec3ToLatLon(o); assert.ok(Math.abs(ll.lon - 45) < 1e-6 && Math.abs(ll.lat) < 1e-6);
  slerpUnit(a, latLonToVec3(0, 180), 0.5, o); assert.ok(Math.abs(o.length() - 1) < 1e-6, 'antipodal is finite');
});

test('angle helpers, spline and eases', () => {
  assert.equal(angDiff(170, -170), 20); assert.equal(angDiff(-170, 170), -20); assert.equal(wrapLon(190), -170);
  assert.equal(catmull(0, 1, 2, 3, 0), 1); assert.equal(catmull(0, 1, 2, 3, 1), 2); assert.equal(catmull(0, 1, 2, 3, 0.5), 1.5);
  for (const k of Object.keys(EASE)) { assert.ok(Math.abs(EASE[k](0)) < 1e-9, k); assert.ok(Math.abs(EASE[k](1) - 1) < 1e-9, k); }
});

test('ramps: every layer has a LUT row; sequential ramps start transparent; both palettes bake', () => {
  assert.deepEqual(LAYERS, ['infection', 'reported', 'deaths', 'immunity', 'policy', 'trust', 'alert']);
  for (const pal of ['default', 'cvd']) {
    const lut = bakeRamps(new Uint8Array(256 * 8 * 4), pal);
    LAYERS.forEach((l, i) => {
      const a0 = lut[(i * 256) * 4 + 3], a1 = lut[(i * 256 + 255) * 4 + 3];
      if (l !== 'trust') assert.equal(a0, 0, `${l} value 0 is transparent`);
      assert.ok(a1 > 200, `${l} value 1 is opaque`);
      assert.ok(layerLegend(l, pal).length >= 4);
    });
  }
});

test('quality tiers are complete and ordered', () => {
  assert.deepEqual(QUALITY_ORDER, ['low', 'medium', 'high', 'ultra']);
  for (const q of QUALITY_ORDER) for (const k of ['dprCap', 'texMax', 'idWidth', 'segments', 'stars', 'maxFlights', 'arcSegments', 'maxHotspots']) assert.ok(TIERS[q][k] > 0, `${q}.${k}`);
  assert.equal(lowerTier('low'), null); assert.equal(lowerTier('ultra'), 'high');
});
