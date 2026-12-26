// The people of the films, the roads of Origin Abroad, and what a story campaign may borrow from the director.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PEOPLE } from '../../src/cine/people.js';
import { WAYS, trace, spanDeg, WAY_KINDS } from '../../src/cine/ways.js';
import { CITIES, ABROAD_SETS, countryCode, wayKind, wayPoints, establish } from '../../src/cine/scripts/abroad.js';
import { act } from '../../src/cine/scripts/acts.js';
import { setPiece } from '../../src/cine/scripts/sets.js';
import { opening } from '../../src/cine/scripts/openings.js';
import { fits } from '../../src/cine/director.js';
import { compile, readingSeconds } from '../../src/cine/timeline.js';
import { setLang, hasKey, t } from '../../src/i18n/index.js';
import { loadCountry } from '../../src/data/abroad/index.js';

const app = { world: { countries: [], byId: {} }, renderer: null };
/** A canvas that only checks its arguments: no NaN ever reaches the picture. */
const fake = () => new Proxy({}, { get: (o, k) => (k in o ? o[k] : k === 'filter' ? undefined : /Gradient$/.test(String(k)) ? (...a) => { assert.ok(a.every(Number.isFinite), k); return { addColorStop(p, c) { assert.ok(p >= 0 && p <= 1 && !/NaN|undefined/.test(c), c); } }; } : k === 'measureText' ? () => ({ width: 10 }) : (...a) => { for (const x of a) if (typeof x === 'number') assert.ok(Number.isFinite(x), String(k)); }), set: (o, k, v) => { assert.ok(!/NaN|undefined/.test(String(v)), `${String(k)} ${v}`); o[k] = v; return true; } });
const spoken = (s) => compile(s, { estimate: (l) => readingSeconds(l.text ?? t(l.key, l.params)) }); const words = (s) => JSON.stringify(s, (k, v) => (typeof v === 'function' ? undefined : v));

test('people: every picture draws at any moment and at poster size, and says in its source what it must never show', () => {
  for (const [id, f] of Object.entries(PEOPLE)) for (const at of [0, 0.4, 3, 6.5, 12, 30, 90]) for (const [w, h] of [[1280, 530], [360, 151], [390, 600]]) f(fake(), w, h, at, { join: 4, live: 2, step: 3, snow: 1, rain: 1 });
  const src = readFileSync(new URL('../../src/cine/people.js', import.meta.url), 'utf8'); assert.ok(/no faces, no patients/.test(src)); assert.ok(!/fillText|strokeText|new Image|https?:|Math\.random/.test(src));
});
test('ways: the line starts and ends where it should, crosses the date line, and stays finite', () => {
  for (const pts of [[[36.8, 138.4], [25, 121.2]], [[41.9, -87.6], [25, 121.2]], [[1.3, 103.8], [8, 110], [22.6, 120.3]]]) { const l = trace(pts, 60); assert.equal(l.length, 61); for (const [a, b] of [[l[0], pts[0]], [l.at(-1), pts.at(-1)]]) assert.ok(Math.abs(a[0] - b[0]) < 0.7 && Math.abs(a[1] - b[1]) < 0.7); assert.ok(l.flat().every(Number.isFinite)); }
  assert.ok(Math.max(...trace([[41.9, -87.6], [25, 121.2]], 40).map((p) => p[0])) > 55); assert.ok(spanDeg([[41.9, -87.6], [25, 121.2]]) > 90);
  for (const kind of WAY_KINDS) for (const at of [0, 1.2, 5, 11, 40]) WAYS.way(fake(), 1280, 530, at, { kind, pts: [[36, 138], [25, 121]], project: (a, b) => ({ x: b, y: a, visible: a > 26 }), from: 'A', to: 'B' }); WAYS.way(fake(), 10, 10, 1, {});
});
test('origin abroad: all nineteen roads are drawn by what really carried it, and land in Taiwan', async () => {
  const kinds = {}; let n = 0;
  for (const cc of Object.keys(CITIES)) for (const s of [(await loadCountry(cc))].flatMap((m) => (Array.isArray(m) ? m : m.scenarios ?? Object.values(m)))) {
    if (!s?.route) continue; n++; const r = s.route; const kind = wayKind(r.kind, r.engineKind); kinds[kind] = (kinds[kind] ?? 0) + 1; const place = s.place ?? { lat: CITIES[cc].hub[0], lon: CITIES[cc].hub[1] }; assert.equal(countryCode({ lat: place.lat, lon: place.lon }), cc, s.id);
    const end = wayPoints(place, kind, r.port).at(-1); assert.ok(end[0] > 22 && end[0] < 25.4 && end[1] > 120 && end[1] < 122, s.id);
    for (const lang of ['zh-TW', 'en', 'ja']) { setLang(lang); const f = spoken(act({ n: 4, title: r.title, cc, from: { ...place }, kind: r.kind, engineKind: r.engineKind, port: r.port, dateISO: '2028-04-10' }, app, 'abroad-handoff')); assert.ok(f.duration > 17 && f.duration < 48, `${s.id} ${lang} ${f.duration}`); }
  }
  assert.equal(n, 19); assert.ok(kinds.flight >= 10 && kinds.sea >= 2 && kinds.bird >= 2 && kinds.cargo >= 2, JSON.stringify(kinds));
});
test('origin abroad: scenes survive with the context the campaign sends today, and every word exists', () => {
  for (const lang of ['zh-TW', 'en', 'ja']) { setLang(lang);
    for (const [cc, c] of Object.entries(CITIES)) { const o = opening({ year: 2028, lat: c.hub[0], lon: c.hub[1], title: { zh: '雪燈', en: 'Lantern', ja: '灯' }, country: { zh: '', en: c.en, ja: '' } }, app, 'abroad'); const d = spoken(o).duration; assert.ok(d >= 40 && d <= 66, `${cc} ${lang} ${d}`); assert.ok(establish({}, app, cc).length); for (const l of o.beats.flatMap((b) => b.lines ?? [])) assert.ok(hasKey(l.key), l.key); }
    for (const k of ['abroad-1', 'abroad-2', 'abroad-3', 'abroad-7']) { const d = spoken(act({ n: 2, title: '幕' }, app, k)).duration; assert.ok(d > 7 && d < 18, `${k} ${d}`); } const h = act({ n: 4, title: '雪', country: { zh: '日本', en: 'Japan', ja: '日本' } }, app, 'abroad-handoff'); assert.ok(!/NaN|undefined/.test(words(h))); }
  setLang('zh-TW'); assert.equal(establish({}, app, 'constructor'), null); assert.equal(ABROAD_SETS.length, 6); assert.ok(!/taiwan-|route-real/.test(words(act({}, app, 'abroad-handoff')))); assert.equal(countryCode({}), null);
});
test('people appear in the scenes that are about them', () => {
  setLang('zh-TW'); const kinds = (s) => [...words(s).matchAll(/"kind":"(\w+)"/g)].map((m) => m[1]); assert.ok(kinds(opening({}, app, 'taiwan')).includes('scooter') && kinds(opening({}, app, 'taiwan')).includes('queue')); assert.ok(kinds(setPiece({}, app, 'first-death')).includes('vigil')); assert.ok(kinds(setPiece({}, app, 'press-1400')).includes('podium')); assert.ok(kinds(opening({ cc: 'uk' }, app, 'abroad')).includes('gate'));
});
test('director: a campaign borrows only the scenes that claim nothing it does not know', () => {
  for (const id of ['first-case', 'spread-intl', 'pheic', 'variant', 'milestone:identified', 'set:lockdown-night', 'act:2', 'ending:eradicated', 'set:first-shipment']) assert.equal(fits('abroad', { id }), false, id); for (const id of ['set:first-death', 'set:peak', 'set:turn']) assert.equal(fits('abroad', id), true); assert.equal(fits('unknown', 'milestone:identified'), false); assert.equal(fits('global', { id: 'pheic' }), true); assert.equal(fits('__proto__', null), false);
});
