import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { cleanName, dailyChallenge } from '../../src/ui/screens/newgame.js';
import { buildCatalogs, saveTitle } from '../../src/ui/screens/catalog.js';
import { clip, storiesFrom } from '../../src/ui/screens/idle.js';
import { text } from '../../src/ui/kit/dom.js';
import { HISTORY_CASEFILES } from '../../src/data/history/index.js';
import { artKindFor } from '../../src/ui/screens/pathogen-art.js';
import { readingTime } from '../../src/ui/kit/overlay.js';
import { codexEntries } from '../../src/ui/screens/codex.js';
import en from '../../src/i18n/locales/en/ui.js';

test('commander names are stripped of control characters and capped by code point', () => {
  assert.equal(cleanName('  Dr.\u202e\u0000  Lin\n '), 'Dr. Lin');
  assert.equal([...cleanName('𠮷'.repeat(40))].length, 24);
  assert.equal(cleanName(null), '');
});

test('the daily challenge is identical for everyone on a UTC date and varies between dates', () => {
  const cat = buildCatalogs(null);
  const a = dailyChallenge(cat, new Date('2027-03-01T00:00:01Z'));
  assert.deepEqual(a, dailyChallenge(cat, new Date('2027-03-01T23:59:59Z')));
  assert.equal(a.seed, 'DAILY-20270301');
  const picks = new Set(Array.from({ length: 30 }, (_, i) => dailyChallenge(cat, new Date(Date.UTC(2027, 0, 1 + i))).scenarioId));
  assert.ok(picks.size > 1);
});

test('catalogs accept maps, arrays and a missing sim', () => {
  assert.equal(buildCatalogs({ SCENARIOS: { a: { difficulty: 2 } } }).scenarios[0].id, 'a');
  assert.equal(buildCatalogs({ SCENARIOS: [{ id: 'b' }] }).scenarios[0].id, 'b');
  assert.equal(buildCatalogs(null).doctrines.length, 5);
  assert.equal(artKindFor('mers'), 'corona');
  assert.equal(artKindFor('diseasex'), 'unknown');
});

test('reading time accounts for CJK density', () => {
  assert.ok(readingTime('疫情正在快速擴散，請立即啟動應變。') > readingTime('Outbreak now'));
});

test('codex entries all have text', () => {
  const list = codexEntries();
  assert.ok(list.length >= 12);
  for (const e of list) { assert.ok(en[e.titleKey], e.titleKey); assert.ok(en[e.bodyKey], e.bodyKey); assert.ok(e.sources.length); }
});

test('every literal ui.* key used by the shell exists; index.html keeps the strict CSP', () => {
  const root = new URL('../../', import.meta.url);
  const files = ['src/main.js', ...['src/ui/kit/', 'src/ui/screens/'].flatMap((d) => readdirSync(new URL(d, root)).map((f) => d + f))];
  const sounds = new Set(['ui.hover', 'ui.click', 'ui.open', 'ui.close', 'ui.error', 'ui.key']);
  for (const f of files) {
    const src = readFileSync(new URL(f, root), 'utf8');
    for (const [, k] of src.matchAll(/'(ui\.[A-Za-z0-9_.]+)'/g)) assert.ok(k in en || sounds.has(k), `${f}: ${k}`);
    assert.ok(!/\.(innerHTML|outerHTML)\s*=|insertAdjacentHTML\(|\beval\(|new Function/.test(src), `${f} must not inject markup or evaluate strings`);
  }
  const html = readFileSync(new URL('index.html', root), 'utf8');
  assert.match(html, /default-src 'self'; script-src 'self'; style-src 'self';/);
  assert.ok(!/\sstyle="|\son\w+="|(src|href)="\//.test(html));
  assert.deepEqual(html.match(/<script[^>]*>[^<]*/g), ['<script src="./src/boot-guard.js">', '<script type="module" src="./src/main.js">'], 'two files, nothing inline');
});

test('idle stories are short, complete, never address the player, and come from historical files only', () => {
  const list = storiesFrom(HISTORY_CASEFILES);
  assert.ok(list.length >= 20, `only ${list.length}`);
  for (const s of list) for (const l of ['zh', 'en', 'ja']) {
    const line = clip(s.teaser[l]);
    assert.match(line, /[。！？.!?]["」』”]?$/, `${s.id}/${l}`);
    assert.ok(line.length <= 210, `${s.id}/${l} ${line.length}`);
    assert.doesNotMatch(line, /你|あなた|\byour?\b/i);
  }
  assert.deepEqual(storiesFrom([{ ...HISTORY_CASEFILES[0], kind: 'mystery' }]), []);
});

test('save titles prefer the campaign label, then the scenario, then the stored label', () => {
  const cat = buildCatalogs(null);
  assert.equal(text(saveTitle(cat, { campaign: 'nope', label: 'My campaign', scenarioId: 'ebola' })), 'My campaign');
  assert.notEqual(text(saveTitle(cat, { scenarioId: 'ebola', label: 'old label' })), 'old label');
  assert.equal(text(saveTitle(cat, { scenarioId: 'custom-x', label: 'Old save' })), 'Old save');
  assert.equal(text(saveTitle(cat, { scenarioId: 'custom-x' })), 'custom-x');
});

test('a flat map that takes over in mid-game hears what the globe was last told', async () => {
  const { rememberStage } = await import('../../src/ui/screens/stage-memory.js'); const old = { setActiveLayer() {}, setCountryValues() {}, setSelected() {}, setInteractive() {}, setHotspots() {}, setTheaterSelected() {}, setMood() {}, setSunTime() {}, async enterTheater() { return true; }, async exitTheater() { return true; }, isTheater: () => false, getCameraPose: () => ({ lat: 1, lon: 2, distance: 3 }) };
  const memory = rememberStage(old); old.setCountryValues('infection', { JPN: 0.1 }); old.setCountryValues('infection', { JPN: 0.4 }); old.setCountryValues('deaths', { JPN: 0.2 }); old.setActiveLayer('infection'); old.setSelected('JPN'); old.setInteractive(false); old.setInteractive(true); old.setHotspots([1]); old.setSunTime(9);
  const heard = []; const next = Object.fromEntries(['setActiveLayer', 'setCountryValues', 'setSelected', 'setInteractive', 'setHotspots', 'flyTo', 'setSunTime'].map((k) => [k, (...a) => heard.push([k, ...a])])); next.enterTheater = async (id) => { heard.push(['enterTheater', id]); return true; };
  await memory.take()(next); assert.deepEqual(heard, [['setCountryValues', 'infection', { JPN: 0.4 }], ['setCountryValues', 'deaths', { JPN: 0.2 }], ['setActiveLayer', 'infection'], ['setSelected', 'JPN'], ['setInteractive', true], ['setHotspots', [1]], ['flyTo', { lat: 1, lon: 2, distance: 3, seconds: 0 }]]);
  await old.enterTheater('TWN'); heard.length = 0; await memory.take()(next); assert.deepEqual(heard.slice(-2), [['enterTheater', 'TWN'], ['setHotspots', [1]]], 'the table, then its own lists'); await old.exitTheater(); heard.length = 0; await memory.take()(next); assert.ok(!heard.some((x) => x[0] === 'enterTheater'));
});
