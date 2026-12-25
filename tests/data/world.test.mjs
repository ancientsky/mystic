import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
import { buildWorld, loadWorld, HQ_SITES } from '../../src/data/world/index.js';
import { PROFILES, PROFILE_COLUMNS } from '../../src/data/world/profiles.js';
import { REGIONS } from '../../src/data/world/regions.js';
import { AIRPORT_COUNTRY, EXTRA_AIRPORTS, parseAirportCountry } from '../../src/data/world/airports.js';
import { LAND_BORDERS, SEA_LINKS, BORDER_FACTORS } from '../../src/data/world/borders.js';

const read = (n) => JSON.parse(readFileSync(new URL(`../../assets/geo/${n}.json`, import.meta.url), 'utf8'));
const geo = { countries: read('countries'), cities: read('cities'), airports: read('airports') };
const world = buildWorld(geo);
const { countries, byId, links, regions } = world;
const get = (id) => countries[byId[id]];
const n = countries.length;

function componentSize(edges) {
  const adj = countries.map(() => []);
  for (const [i, j] of edges) { adj[i].push(j); adj[j].push(i); }
  const seen = new Set([0]), stack = [0];
  while (stack.length) for (const j of adj[stack.pop()]) if (!seen.has(j)) { seen.add(j); stack.push(j); }
  return seen.size;
}

test('all 176 countries, sorted by population, byId consistent', () => {
  assert.equal(n, 176);
  assert.equal(Object.keys(byId).length, 176);
  countries.forEach((c, i) => {
    assert.equal(byId[c.id], i);
    if (i) assert.ok(countries[i - 1].pop >= c.pop);
  });
  const total = countries.reduce((s, c) => s + c.pop, 0);
  assert.ok(total > 7.4e9 && total < 7.8e9, `total ${total}`);
});

test('every country has a curated, well-formed profile row', () => {
  for (const c of countries) assert.equal(PROFILES[c.id]?.length, PROFILE_COLUMNS.length, c.id);
  for (const id of Object.keys(PROFILES)) assert.ok(id in byId, `stray profile ${id}`);
});

test('profile fields are complete and within sane ranges', () => {
  const ranges = {
    pop: [1, 1.6e9], gdp: [0, 3e7], gdpPc: [50, 3e5], income: [1, 5], lat: [-90, 90], lon: [-180, 180],
    beds: [0.05, 15], icu: [0.05, 40], docs: [0.02, 9], medAge: [14, 50], urban: [0.1, 1], density: [0.01, 1500],
    ghs: [10, 80], gov: [0, 1], transp: [0, 1], wash: [0.2, 1], trust: [0.1, 0.95], vaxInfra: [0.3, 1],
    airPax: [0.0005, 1200], tourism: [0, 1],
  };
  for (const c of countries) {
    for (const [k, [lo, hi]] of Object.entries(ranges)) {
      assert.ok(Number.isFinite(c[k]) && c[k] >= lo && c[k] <= hi, `${c.id}.${k} = ${c[k]}`);
    }
    assert.ok(['tropical', 'arid', 'temperate', 'continental', 'polar'].includes(c.climate), c.id);
    assert.ok(['N', 'S', 'T'].includes(c.hemi), c.id);
    assert.ok(c.continent && c.subregion && regions[c.region], c.id);
  }
});

test('names exist in three languages; Taiwan usage; no over-formal forms', () => {
  const formal = /人民|共和國$|王國|民國|聯邦|合眾國/;
  const okZh = new Set(['COD', 'COG', 'CAF']);   // needed to tell the countries apart
  const mainland = /朝鮮|新西蘭|老撾|沙特|意大利|肯尼亞|尼日利亞|坦桑|格魯吉亞|克羅地亞|科特迪瓦|印度尼西亞|澳大利亞|盧旺達|布基納|卡塔爾|也門/;
  for (const c of countries) {
    for (const l of ['zh', 'en', 'ja']) assert.ok(c.name[l]?.trim().length > 1, `${c.id} ${l}`);
    if (!okZh.has(c.id)) assert.doesNotMatch(c.name.zh, formal, c.id);
    assert.doesNotMatch(c.name.zh, mainland, c.id);
    assert.doesNotMatch(c.name.en, /People's Republic|United States of|Turkish Republic|^The /, c.id);
    assert.doesNotMatch(c.name.ja, /人民|合衆国|王国|民国/, c.id);
  }
  for (const l of ['zh', 'en', 'ja']) assert.equal(new Set(countries.map((c) => c.name[l])).size, n, `duplicate ${l}`);
  assert.deepEqual(get('TWN').name, { zh: '台灣', en: 'Taiwan', ja: '台湾' });
  assert.equal(get('CHN').name.zh, '中國');
  assert.equal(get('KOR').name.zh, '南韓');
  assert.equal(get('NZL').name.zh, '紐西蘭');
  assert.equal(get('USA').name.ja, 'アメリカ');
  assert.equal(get('COD').name.en, 'DR Congo');
});

test('regions partition the world', () => {
  const seen = new Set();
  for (const [rid, r] of Object.entries(regions)) {
    assert.ok(r.members.length > 0 && r.name.zh && r.name.en && r.name.ja, rid);
    for (const ci of r.members) {
      assert.ok(!seen.has(ci));
      seen.add(ci);
      assert.equal(countries[ci].region, rid);
    }
  }
  assert.equal(seen.size, n);
  const listed = Object.values(REGIONS).flatMap((r) => r.ids.split(' '));
  assert.equal(listed.length, 176);
  assert.deepEqual([...listed].sort(), Object.keys(byId).sort());
});

test('neighbors are symmetric and match land links', () => {
  const pairs = new Set(links.land.map(([i, j]) => `${i}-${j}`));
  let count = 0;
  for (const c of countries) {
    assert.ok(c.neighbors.length >= 1, c.id);
    assert.equal(new Set(c.neighbors).size, c.neighbors.length, `${c.id} duplicate neighbor`);
    for (const id of c.neighbors) {
      assert.ok(id !== c.id && get(id).neighbors.includes(c.id), `${c.id}-${id}`);
      const a = byId[c.id], b = byId[id];
      assert.ok(pairs.has(`${Math.min(a, b)}-${Math.max(a, b)}`));
      count++;
    }
  }
  assert.equal(count, links.land.length * 2);
  assert.ok(get('GBR').neighbors.includes('FRA'));
  for (const id of LAND_BORDERS.match(/[A-Z]{3}/g)) assert.ok(id in byId, id);
  for (const [a, b] of SEA_LINKS) assert.ok(a in byId && b in byId, `${a}-${b}`);
  for (const k of Object.keys(BORDER_FACTORS)) {
    const [a, b] = k.split('-');
    assert.ok(get(a).neighbors.includes(b), `factor for non-border ${k}`);
  }
});

test('links: valid, unique, normalised, connected, sparse', () => {
  for (const kind of ['air', 'land']) {
    const seen = new Set();
    let max = 0;
    for (const [i, j, w] of links[kind]) {
      assert.ok(Number.isInteger(i) && Number.isInteger(j) && i >= 0 && i < j && j < n);
      assert.ok(w > 0 && w <= 1, `${kind} ${i}-${j} ${w}`);
      assert.ok(!seen.has(i * n + j), 'duplicate');
      seen.add(i * n + j);
      max = Math.max(max, w);
    }
    assert.equal(max, 1);
    assert.equal(componentSize(links[kind]), n, `${kind} connected`);
  }
  assert.ok(links.air.length < 2500);
  const deg = new Array(n).fill(0);
  for (const [i, j] of links.air) { deg[i]++; deg[j]++; }
  deg.forEach((d, i) => assert.ok(d >= 2, countries[i].id));
});

test('air links look like the real network', () => {
  const w = (a, b) => {
    const i = Math.min(byId[a], byId[b]), j = Math.max(byId[a], byId[b]);
    return links.air.find((l) => l[0] === i && l[1] === j)?.[2] ?? 0;
  };
  assert.ok(w('JPN', 'KOR') > w('JPN', 'BRA'));
  assert.ok(w('TWN', 'JPN') > w('TWN', 'FRA'));
  assert.ok(w('USA', 'MEX') > w('USA', 'NGA'));
  assert.ok(w('GBR', 'ESP') > 0.1);
  assert.equal(w('KOR', 'PRK'), 0);
  assert.equal(w('SAU', 'ISR') < 0.001, true);
});

test('cities and airports map to countries', () => {
  assert.ok(world.cities.length >= geo.cities.length);
  const withCity = new Set(world.cities.map((c) => c.ci));
  assert.equal(withCity.size, n);
  for (const c of world.cities) assert.ok(countries[c.ci] && c.name && c.pop > 0 && Number.isFinite(c.lat + c.lon));

  const lookup = parseAirportCountry();
  for (const a of geo.airports) assert.ok(lookup[a.iata] in byId, `airport ${a.iata} unmapped`);
  assert.equal(AIRPORT_COUNTRY.match(/\b[A-Z]{3}f?\b(?!:)/g).length, Object.keys(lookup).length, 'airport listed twice');
  for (const [iata, id] of EXTRA_AIRPORTS) assert.ok(id in byId, iata);
  assert.equal(new Set(world.airports.map((a) => a.iata)).size, world.airports.length);
  for (const a of world.airports) assert.ok(countries[a.ci] && a.weight > 0 && a.weight <= 1, a.iata);
  const at = (iata) => countries[world.airports.find((a) => a.iata === iata).ci].id;
  for (const [iata, id] of Object.entries({
    TPE: 'TWN', HND: 'JPN', LHR: 'GBR', GVA: 'CHE', LUX: 'LUX', TIJ: 'MEX', GUM: 'USA', LPA: 'ESP', SIN: 'MYS', ADD: 'ETH',
  })) assert.equal(at(iata), id, iata);
  const withAirport = new Set(world.airports.map((a) => a.ci));
  assert.deepEqual(countries.filter((c, i) => !withAirport.has(i)).map((c) => c.id), ['ATF']);
});

test('spot checks', () => {
  assert.ok(get('JPN').medAge > 45);
  assert.ok(get('NER').medAge < 17);
  const top = [...countries].sort((a, b) => b.airPax - a.airPax).slice(0, 3).map((c) => c.id);
  assert.ok(top.includes('USA'));
  assert.equal(get('TWN').region, 'east_asia');
  assert.ok(get('DEU').icu > get('NGA').icu * 20);
  assert.ok(get('FIN').ghs > get('SOM').ghs + 40);
  assert.ok(get('NOR').transp > 0.85 && get('PRK').transp < 0.1);
  assert.equal(get('AUS').hemi, 'S');
  assert.equal(get('SWE').hemi, 'N');
  assert.equal(get('IDN').hemi, 'T');
});

test('HQ sites', () => {
  assert.deepEqual(HQ_SITES.map((h) => h.country), ['CHE', 'USA', 'SWE', 'JPN', 'TWN']);
  for (const h of HQ_SITES) assert.ok(h.id && Number.isFinite(h.lat + h.lon) && h.name.zh && h.name.en && h.name.ja);
});

test('pure, deterministic, serialisable, fast', () => {
  const before = JSON.stringify(geo.countries[0]);
  let best = Infinity;
  for (let i = 0; i < 5; i++) {
    const t = performance.now();
    const w = buildWorld(geo);
    best = Math.min(best, performance.now() - t);
    if (i === 0) assert.deepEqual(w, world);
  }
  assert.ok(best < 400, `buildWorld took ${best.toFixed(1)} ms`);
  assert.equal(JSON.stringify(geo.countries[0]), before);
  assert.deepEqual(JSON.parse(JSON.stringify(world)), world);
  assert.ok(countries.every((c) => !('polys' in c)));
});

test('unknown country falls back to its income group', () => {
  const extra = {
    id: 'XXX', en: 'Testland', zh: '測試國', ja: 'テスト', pop: 5e6, gdp: 5000, income: 5, continent: 'Africa',
    subregion: 'Western Africa', lat: 10, lon: 0,
  };
  const w = buildWorld({ ...geo, countries: [...geo.countries, extra] });
  const c = w.countries[w.byId.XXX];
  assert.equal(c.region, 'west_africa');
  assert.equal(c.climate, 'tropical');
  assert.ok(c.airPax > 0 && c.beds > 0 && w.links.air.some((l) => l[0] === w.byId.XXX || l[1] === w.byId.XXX));
});

test('loadWorld fetches the three files and reports HTTP errors', async () => {
  const original = globalThis.fetch;
  try {
    const urls = [];
    globalThis.fetch = async (u) => {
      urls.push(u);
      return { ok: true, json: async () => geo[u.match(/(\w+)\.json$/)[1]] };
    };
    assert.deepEqual(await loadWorld('.'), world);
    assert.deepEqual(urls, ['countries', 'cities', 'airports'].map((x) => `./assets/geo/${x}.json`));
    globalThis.fetch = async () => ({ ok: false, status: 404 });
    await assert.rejects(loadWorld('./'), /404/);
  } finally {
    globalThis.fetch = original;
  }
});
