// What a phone gets: tiers, pixel and texture budgets, drawing pace, cover detection, era lights, place marks.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { QUALITY_ORDER, TIERS, tierOf, pixelRatioFor, isTouchDevice } from '../../src/render/quality.js';
import { COVER, RATES, pickRate, createPacer, createGovernor } from '../../src/render/pace.js';
import { levelFrom, colorAlpha, imageAlpha, surfaceAlpha, levelOf } from '../../src/render/cover.js';
import { TEXTURES, textureWidth, eraFromLights } from '../../src/render/index.js';
import { eraLights } from '../../src/render/earth.js';
import { PLACES, createPlaceMarks } from '../../src/render/places.js';

const root = new URL('../../', import.meta.url);

test('touch tiers: bounded pixels whatever the screen, no 8K maps, desktop tiers untouched', () => {
  for (const q of QUALITY_ORDER) {
    const t = tierOf(q, true); assert.equal(tierOf(q), TIERS[q]); assert.deepEqual(t.fx, TIERS[q].fx, 'the film look is the same');
    for (const [w, h, d] of [[915, 380, 3], [1366, 1024, 2], [412, 915, 3.5]]) { const pr = pixelRatioFor(t, w, h, d); assert.ok(pr <= 2 && w * h * pr * pr <= 1.41e6, `${q} ${w}x${h}`); }
    for (const d of TEXTURES) assert.ok(textureWidth(d, t) <= 4096, `${q} ${d.key}`);
    assert.equal(t.msaa || 0, 0);
  }
  assert.equal(pixelRatioFor(tierOf('high', true), 915, 380, 3), 1.5);
  assert.equal(pixelRatioFor(TIERS.ultra, 2560, 1440, 2), 2, 'no pixel cap on desktop');
  assert.equal(isTouchDevice({ matchMedia: (q) => ({ matches: q === '(hover: none) and (pointer: coarse)' }) }), true);
  assert.equal(isTouchDevice({}), false);
});

test('every texture a tier can ask for exists, and the low tier uses the small set', () => {
  for (const d of TEXTURES) for (const s of d.sizes) assert.ok(existsSync(new URL('assets/textures/' + d.file.replace('*', `${s >> 10}k`), root)), `${d.file} ${s}`);
  const low = TIERS.low; const w = Object.fromEntries(TEXTURES.map((d) => [d.key, textureWidth(d, low)]));
  assert.deepEqual(w, { day: 2048, lights: 2048, clouds: 2048, topo: 0, normal: 0, spec: 2048, sky: 0 });
  assert.equal(textureWidth(TEXTURES[0], TIERS.high), 8192); assert.equal(textureWidth(TEXTURES[0], TIERS.high, 4096), 4096);
});

/** Draws and logic steps in `seconds` on a display of `hz`. */
function run(touch, state, hz, seconds = 4) { const p = createPacer(touch); let draws = 0, steps = 0, time = 0; for (let i = 0; i < hz * seconds; i++) { const s = p.tick(1 / hz, state); if (s) { steps++; time += s.dt; if (s.draw) draws++; } } return { draws: draws / seconds, steps: steps / seconds, time }; }

test('pace: a phone redraws at 30 or 60, never at 120; behind an opaque page once a second, with the clock still running', () => {
  assert.equal(run(true, { moving: true }, 120).draws, 30); assert.equal(run(true, { moving: true }, 60).draws, 30);
  assert.equal(run(true, { active: true }, 120).draws, 60);
  assert.ok(run(true, { idle: 60 }, 120).draws <= RATES.touch.rest + 0.5);
  assert.ok(run(true, { cover: COVER.veiled }, 120).draws <= RATES.touch.veiled + 0.5);
  for (const touch of [true, false]) { const c = run(touch, { cover: COVER.covered }, 120, 5); assert.ok(c.draws <= 1.2, `draws ${c.draws}`); assert.ok(c.steps >= 9 && c.steps <= 11); assert.ok(Math.abs(c.time - 5) < 0.2, 'no time is lost'); }
  assert.equal(run(false, {}, 144).draws, 144, 'a desktop keeps its display rate');
  assert.equal(pickRate(false, { cover: COVER.dimmed }), Infinity);
  const p = createPacer(true); p.tick(0.02, { cover: COVER.covered }); assert.equal(p.tick(0, { cover: COVER.covered }).draw, true, 'render(0) always draws (thumbnails)');
});

test('governor: sheds on sustained slowness, ignores hitches, recovers late and does not oscillate', () => {
  const g = createGovernor(); const feed = (ms, budget, n) => { const out = []; for (let i = 0; i < n; i++) { const v = g.sample(ms, budget); if (v) out.push(v); } return out; };
  assert.deepEqual(feed(33.4, 33.3, 90 + 200), [], 'on pace');
  g.sample(400, 33.3); assert.deepEqual(feed(33.4, 33.3, 20), [], 'one hitch');
  assert.deepEqual(feed(55, 33.3, 90), ['down']);
  assert.deepEqual(feed(33.4, 33.3, 90 + 260), ['up']); const w = g.riseWait;
  assert.ok(feed(55, 33.3, 200).includes('down')); assert.equal(g.riseWait, w * 2, 'a rise that had to be undone doubles the wait');
  g.reset(); assert.deepEqual(feed(500, 33.3, 5), ['collapse']);
  // alternating between "too slow at full size" and "fine when smaller": changes per minute stay few
  let slow = true, changes = 0, t = 0; while (t < 600000) { const ms = slow ? 50 : 33.4; t += ms; const v = g.sample(ms, 33.3); if (v === 'down') { slow = false; changes++; } else if (v === 'up') { slow = true; changes++; } }
  assert.ok(changes <= 16, `${changes} changes in ten minutes`);
  // a change of pace is not a change of speed
  const h = createGovernor(); for (let i = 0; i < 300; i++) h.sample(16.7, 16.7); let v = null; for (let i = 0; i < 100; i++) v ??= h.sample(83.3, 83.3, false); for (let i = 0; i < 200; i++) v ??= h.sample(16.7, 16.7, false); assert.equal(v, null);
});

test('cover: opacity is read from computed styles', () => {
  assert.equal(colorAlpha('rgba(2, 4, 9, 0.82)'), 0.82); assert.equal(colorAlpha('rgb(5, 8, 15)'), 1); assert.equal(colorAlpha('color(srgb 0.1 0.2 0.3 / 0.5)'), 0.5); assert.equal(colorAlpha('rgba(0, 0, 0, 0)'), 0);
  assert.equal(imageAlpha('linear-gradient(rgba(3, 6, 13, 0.88), rgba(3, 6, 13, 0.74))'), 0.74); assert.equal(imageAlpha('url("a.png")'), 0); assert.equal(imageAlpha('linear-gradient(rgb(0, 0, 0), rgba(0, 0, 0, 0) 38%)'), 0);
  const cs = (o) => ({ backgroundColor: 'rgba(0, 0, 0, 0)', backgroundImage: 'none', backgroundSize: 'auto', ...o });
  assert.equal(surfaceAlpha(cs({ backgroundColor: 'rgb(1, 1, 1)' })), 1); assert.equal(surfaceAlpha(cs({ backgroundColor: 'rgb(1, 1, 1)', visibility: 'hidden' })), 0);
  assert.equal(surfaceAlpha(cs({ backgroundImage: 'linear-gradient(rgb(0, 0, 0), rgb(1, 1, 1))', backgroundSize: '4px 4px' })), 0, 'a pattern may have gaps');
  const page = (...weak) => [...weak, ...Array(11 - weak.length).fill(0.97)]; assert.equal(levelFrom(page()), COVER.covered); assert.equal(levelFrom(page(0.1, 0.2)), COVER.veiled); assert.equal(levelFrom(page(0.1, 0.2, 0.3)), COVER.clear);
  assert.deepEqual([0.1, 0.5, 0.82, 0.97].map(levelOf), [COVER.clear, COVER.dimmed, COVER.veiled, COVER.covered]);
});

test('era: the light network follows the year, and a world-wide dark channel is read as one', () => {
  assert.equal(eraLights(null), 1); assert.equal(eraLights(2020), 1); assert.equal(eraLights(1854), 0); assert.ok(eraLights(1918) < 0.15); assert.ok(eraLights(1957) > eraLights(1918) && eraLights(1957) < 0.6);
  const all = (v, n = 176) => Object.fromEntries(Array.from({ length: n }, (_, i) => ['C' + i, v]));
  assert.equal(eraFromLights(all(0.8)), 1918); assert.equal(eraFromLights(all(1)), 1885);
  assert.equal(eraFromLights({ ...all(0.8), C3: 0.9 }), null, 'different lockdowns are not an era'); assert.equal(eraFromLights(all(0.8, 20)), null); assert.equal(eraFromLights({}), null); assert.equal(eraFromLights(null), null);
});

test('places: Singapore is marked while in play, and focus regions follow their data', () => {
  const world = JSON.parse(readFileSync(new URL('assets/geo/countries.json', root))); assert.ok(!world.some((c) => PLACES.some((p) => p.id === c.id)), 'only places the world file lacks');
  const m = createPlaceMarks(); assert.deepEqual(m.list(), []); assert.equal(m.active('SGP'), false); assert.equal(m.within('SGP'), 'MYS');
  m.select('SGP'); assert.equal(m.list()[0].kind, 'place'); m.select(null); assert.equal(m.active('SGP'), false);
  m.aim(1.3, 103.9); assert.equal(m.active('SGP'), true); m.aim(36, 138); assert.equal(m.active('SGP'), false);
  m.data('trust', { SGP: 0.5, MYS: 1 }); assert.equal(m.active('SGP'), true); m.data('trust', {}); assert.equal(m.active('SGP'), false);
  m.setRegions([{ id: 'JP-KAN', lat: 35.8, lon: 139.7 }, { id: 'bad' }]); assert.equal(m.list().length, 1); assert.equal(m.list()[0].kind, 'region');
  m.data('infection', { 'JP-KAN': 0.6 }); assert.equal(m.list()[0].kind, 'regionHot'); const v = m.version; m.data('infection', { 'JP-KAN': 0.6 }); assert.equal(m.version, v, 'unchanged data redraws nothing');
  m.setRegions([]); assert.deepEqual(m.list(), []);
});
