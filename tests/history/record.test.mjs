// Round 3: the record players see (basis, fact-check), and the replay data for the simulation (policy, target band).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { HISTORY_CAMPAIGNS as CAMPS, HISTORY_CASEFILES as CASES, FACTCHECK, factcheckSummary } from '../../src/data/history/index.js';
import * as sim from '../../src/sim/index.js';
import { bestWorld } from '../sim/fixture.mjs';
import { koreaWorld } from '../sim/koreaworld.mjs';
import { taiwanWorld } from '../sim/natbot.mjs';

const ROOT = new URL('../../src/data/history/', import.meta.url);
const files = (dir) => readdirSync(dir).flatMap((n) => { const u = new URL(n, dir); return statSync(u).isDirectory() ? files(new URL(`${n}/`, dir)) : n.endsWith('.js') ? [u] : []; });
const han = /[\u4e00-\u9fff]/, kana = /[\u3040-\u30ff]/;
const tri = (t, where) => {
  for (const l of ['zh', 'en', 'ja']) assert.ok(typeof t?.[l] === 'string' && t[l].trim().length > 3, `${where}.${l}`);
  assert.match(t.zh, han, `${where}.zh`); assert.doesNotMatch(t.zh, kana, `${where}.zh holds kana`);
  assert.match(t.ja, kana, `${where}.ja`); assert.doesNotMatch(t.en, han, `${where}.en holds Han characters`);
};

test('the pack writes 台, never its traditional variant', () => {
  const variant = String.fromCharCode(0x81fa);
  for (const f of files(ROOT)) assert.ok(!readFileSync(f, 'utf8').includes(variant), f.pathname);
});

test('no English text carries a stray space before punctuation', () => {
  const walk = (v, where) => {
    if (typeof v === 'string') { if (!han.test(v) && !kana.test(v)) assert.doesNotMatch(v, /\w [,;.](\s|$)/, `${where}: ${v.slice(0, 120)}`); }
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (k !== 'sim') walk(x, `${where}.${k}`);
  };
  for (const c of [...CASES, ...CAMPS]) walk(c, c.id);
});

test('every campaign states its counting basis in three languages', () => {
  for (const c of CAMPS) {
    const n = c.historicalOutcome.numeric;
    tri(n.basisText, `${c.id}.basisText`);
    assert.equal(n.basis, n.basisText.en, `${c.id}: basis stays the English string`);
    assert.ok(n.deaths === null || (n.low <= n.deaths && n.deaths <= n.high), `${c.id}: deaths outside its own range`);
  }
});

test('fact-check claims are trilingual and verified ones name their page', () => {
  for (const f of FACTCHECK) {
    const at = `${f.caseId}: ${f.claim.slice(0, 50)}`;
    tri(f.claimText, at); assert.equal(f.claim, f.claimText.en);
    assert.ok(Array.isArray(f.urls)); for (const u of f.urls) assert.match(String(u), /^https:\/\/\S+$/, at);
    if (f.confidence === 'verified') assert.ok(f.urls.length, `${at}: verified without a page`);
    if (f.confidence === 'memory') assert.equal(f.urls.length, 0, `${at}: has a page but is graded memory`);
    // The same numbers must appear in each language (Chinese and Japanese may write 萬/万 units, so only long digit groups).
    for (const m of f.claimText.en.match(/\b\d{1,3},\d{3}\b(?!,)/g) || []) if (!m.endsWith(',000') && !/00$/.test(m)) for (const l of ['zh', 'ja']) assert.ok(f.claimText[l].includes(m), `${at}: ${m} missing in ${l}`);
  }
  for (const c of CAMPS) assert.ok(FACTCHECK.some((f) => f.caseId === c.id && f.field.startsWith('historicalOutcome')), `${c.id}: outcome not fact-checked`);
});

test('historicalPolicy is a valid, dated script in the engine vocabulary', async () => {
  const worlds = { global: await bestWorld(), TWN: (await taiwanWorld()).world, KOR: await koreaWorld() };
  const catalog = new Map([...sim.ACTION_CATALOG, ...sim.NATIONAL_ACTIONS].map((a) => [a.id, a]));
  for (const c of CAMPS) {
    const P = c.historicalPolicy, world = worlds[c.sim.home] || worlds.global, mode = c.mode === 'national' ? 'national' : 'global';
    assert.ok(P.steps.length && P.gaps.length, c.id);
    const deny = new Set([...c.sim.era.actions.deny, ...c.sim.era.tech.deny]);
    const st = sim.createGame(world, { seed: 'policy', difficulty: 'officer', ...c.sim });
    let last = 0;
    for (const s of P.steps) {
      const at = `${c.id} day ${s.day} ${s.action.type}`;
      assert.ok(Number.isInteger(s.day) && s.day >= last, `${at}: out of order`); last = s.day;
      assert.ok(['documented', 'approximate'].includes(s.evidence) && s.note.length > 5, at);
      const def = catalog.get(s.action.type);
      assert.ok(def, `${at}: unknown action`); assert.ok(!def.modes || def.modes.includes(mode), `${at}: wrong mode`);
      assert.ok(!deny.has(s.action.type) && !deny.has(s.action.tech), `${at}: denied by the era`);
      if (mode === 'national') assert.ok(!sim.NATIONAL_HIDDEN?.includes?.(s.action.type), `${at}: hidden in national mode`);
      for (const p of def.params) assert.ok(s.action[p.name] !== undefined, `${at}: ${p.name} missing`);
      if (s.action.type !== 'team.deploy') assert.ok(!/bad_params|need_prereq|unknown/.test(String(sim.previewAction(st, world, s.action).reason)), `${at}: ${sim.previewAction(st, world, s.action).reason}`);
    }
    assert.ok(last <= c.targetBand.untilDay + 500, c.id);
    for (const [b, ch] of Object.entries(P.choices)) assert.ok(c.beats.find((x) => x.id === b)?.choices?.some((x) => x.id === ch), `${c.id} ${b}.${ch}`);
  }
});

test('targetBand brackets the published range and says what it counts', () => {
  for (const c of CAMPS) {
    const B = c.targetBand, n = c.historicalOutcome.numeric;
    assert.ok(B.untilDay > 0 && B.widen >= 1, c.id); tri(B.basis, `${c.id}.targetBand.basis`);
    if (n.deaths === null) { assert.equal(B.deaths, null); assert.ok(B.days.low < n.days && n.days < B.days.high); }
    else { assert.ok(B.deaths.low <= n.low && B.deaths.high >= n.high, c.id); assert.ok(['actual', 'reported'].includes(B.deaths.count)); }
    if (B.cases) { assert.ok(B.cases.low <= n.cases && n.cases <= B.cases.high, c.id); assert.ok(['infections', 'reported'].includes(B.cases.count)); }
  }
});

test('grade refines confidence, and originals are only claimed for hosts that were opened', () => {
  const opened = /^https:\/\/(spond\.github\.io|www\.cdc\.gov\.tw|www\.who\.int|www\.ecdc\.europa\.eu|pmc\.ncbi\.nlm\.nih\.gov)\//;
  for (const f of FACTCHECK) {
    const at = `${f.caseId}: ${f.claim.slice(0, 50)}`;
    assert.ok(['verified-original', 'verified-extract', 'secondary', 'memory'].includes(f.grade), at);
    assert.equal(f.grade.split('-')[0], f.confidence, at);
    if (f.grade === 'verified-original') {
      assert.match(f.urls[0], opened, at);
      assert.doesNotMatch(f.urls[0], /\.pdf$/, `${at}: Taiwan CDC PDFs were not opened`);
    }
  }
  const s = factcheckSummary();
  assert.equal(s.verifiedOriginal + s.verifiedExtract, s.verified);
  assert.equal(s.verified + s.secondary + s.memory, s.total);
});

test('every playable campaign has all the debrief needs', () => {
  for (const id of ['camp.flu1918', 'camp.flu1957', 'camp.h1n12009', 'camp.merskorea2015', 'camp.tw.sars2003', 'camp.tw.dengue.2015', 'camp.tw.covid.2021']) {
    const c = CAMPS.find((x) => x.id === id), fc = FACTCHECK.filter((f) => f.caseId === id);
    tri(c.historicalOutcome.numeric.basisText, id);
    assert.ok(['actual', 'reported'].includes(c.targetBand.deaths.count), id);
    assert.ok(fc.length >= 1, id);
    for (const f of fc) { tri(f.claimText, id); assert.ok(f.urls.length, `${id}: ${f.field} has no page`); }
  }
});
