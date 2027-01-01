// Save envelope, metadata, validation of untrusted payloads, autosave scheduling, operations log.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../../src/sim/index.js';
import { makeSyntheticWorld } from '../sim/fixture.mjs';
import { readFileSync } from 'node:fs';
import { shim } from '../core/helpers.mjs';
import { buildSaveMeta, packSave, unpackSave, createAutosaver, cleanUi, cleanCommander, isoDate, GAME_SAVE_FORMAT } from '../../src/game/save.js';
import { createLog, toEntry, classify, sanitizeLog, LOG_MAX, LOG_SAVED } from '../../src/game/log.js';

const world = makeSyntheticWorld();
const cfg = { seed: 'save-test', scenarioId: 'sarsx', difficulty: 'officer', doctrine: 'geneva' };
const KEPT = new Set(['scenarioId', 'scenario', 'doctrine', 'difficulty', 'commander', 'dateISO', 'label', 'lang', 'version', 'outcome', 'day', 'deathsAverted', 'deaths', 'cases', 'playSeconds', 'seed', 'daily', 'thumbnail']);

function played(days) {
  const state = sim.createGame(world, cfg);
  for (let d = 0; d < days && !state.ended; d++) { for (const p of [...state.pendingDecisions]) { const v = sim.getView(state, world).pendingDecisions.find((x) => x.id === p.id); sim.resolveDecision(state, world, p.id, v.choices.find((c) => c.available).id); } sim.step(state, world); }
  return state;
}

test('meta carries only keys the shell keeps, with sane types', () => {
  const state = played(60); const view = sim.getView(state, world);
  const meta = buildSaveMeta({ view, config: { ...cfg, commander: '  Dr. <b>Lin</b>\u0000 ', daily: true }, playSeconds: 1234.6, lang: 'zh-TW', version: '0.1.0', label: 'x'.repeat(200) });
  for (const k of Object.keys(meta)) assert.ok(KEPT.has(k), `unexpected meta key ${k}`);
  assert.equal(meta.scenarioId, 'sarsx'); assert.equal(meta.day, view.day); assert.equal(meta.playSeconds, 1235); assert.equal(meta.daily, true);
  assert.match(meta.dateISO, /^\d{4}-\d{2}-\d{2}$/); assert.equal(meta.dateISO, isoDate(view.startISO, view.day));
  assert.ok(meta.label.length <= 80); assert.ok(meta.commander.length <= 24); assert.ok(!/[\u0000-\u001f]/.test(meta.commander));
  assert.equal(meta.outcome, undefined);
  assert.equal(cleanCommander(null), ''); assert.equal(isoDate('2027-01-01', 31), '2027-02-01');
});

test('ended runs record their ending in the meta', () => {
  const state = sim.createGame(world, cfg); sim.resign(state, world);
  const view = sim.getView(state, world); const summary = sim.summarize(state, world);
  const meta = buildSaveMeta({ view, config: cfg, summary });
  assert.equal(meta.outcome, summary.endingId);
  assert.equal(meta.deathsAverted, Math.round(summary.livesSaved));
});

test('pack → JSON → unpack → deserialize restores the identical simulation', () => {
  const state = played(45);
  const payload = packSave({ simText: sim.serialize(state), config: { commander: 'Lin', daily: false }, ui: { speed: 4, layer: 'trust', selected: world.countries[3].id, lastSitrep: 30, beats: ['beat:detection'] }, log: [{ d: 3, t: 'news', k: 'sim.news.first_case', s: 'warn', c: 'news', ci: 2, p: { country: { zh: '甲', en: 'A', ja: 'ア' } } }], playSeconds: 99 });
  assert.equal(payload.format, GAME_SAVE_FORMAT);
  const back = unpackSave(JSON.parse(JSON.stringify(payload)));
  const restored = sim.deserialize(back.simText, world);
  assert.deepEqual(JSON.parse(JSON.stringify(restored)), JSON.parse(JSON.stringify(state)));
  assert.equal(back.ui.speed, 4); assert.equal(back.ui.layer, 'trust'); assert.equal(back.ui.lastSitrep, 30); assert.deepEqual(back.ui.beats, ['beat:detection']);
  assert.equal(back.log.length, 1); assert.equal(back.config.commander, 'Lin'); assert.equal(back.playSeconds, 99);
  for (let d = 0; d < 20; d++) { sim.step(state, world); sim.step(restored, world); }
  assert.equal(sim.getView(restored, world).global.repCases, sim.getView(state, world).global.repCases);
  // a bare sim string (older / external save) is accepted too
  assert.equal(unpackSave(sim.serialize(state)).ui.speed, 1);
});

test('hostile payloads are rejected or neutralised, never trusted', () => {
  const state = played(3); const good = packSave({ simText: sim.serialize(state), config: {}, ui: {}, log: [] });
  for (const bad of [null, 42, [], {}, { ...good, format: 'other' }, { ...good, v: 99 }, { ...good, sim: { a: 1 } }, { ...good, sim: 'x'.repeat(13e6) }, 'not a save'])
    assert.throws(() => unpackSave(bad), (e) => e.code === 'sim.save.invalid');
  const evil = JSON.parse(JSON.stringify(good));
  evil.ui = JSON.parse('{"speed":"fast","layer":"<img>","selected":{"__proto__":{"x":1}},"originCi":-5,"camera":{"lat":"NaN","lon":1e9,"distance":-3},"beats":["ok","<script>",7],"__proto__":{"polluted":true}}');
  evil.log = [{ d: 1, t: 'news', k: 'javascript:alert(1)', s: 'info', c: 'news' }, { d: 'x' }, null, { d: 2, t: 'news', k: 'sim.news.first_case', s: 'weird', c: 'zzz', p: { n: 5, bad: { deep: { deeper: 1 } }, html: '<b>' } }];
  evil.config = { commander: '<script>alert(1)</script>'.repeat(4), daily: 'yes' };
  const out = unpackSave(evil);
  assert.equal(out.ui.speed, 1); assert.equal(out.ui.layer, 'infection'); assert.equal(out.ui.selected, null); assert.equal(out.ui.originCi, -1);
  assert.deepEqual(out.ui.beats, ['ok']);
  assert.ok(out.ui.camera.lat >= -89 && out.ui.camera.lat <= 89 && out.ui.camera.distance >= 1.16);
  assert.equal({}.polluted, undefined); assert.equal(out.ui.polluted, undefined);
  assert.ok(out.config.commander.length <= 24); assert.equal(out.config.daily, false);
  for (const e of out.log) { assert.match(e.k, /^[a-z][\w.-]*$/i); assert.ok(['flavor', 'info', 'good', 'warn', 'bad', 'critical'].includes(e.s)); }
  assert.ok(out.log.length <= 2);
  assert.equal(cleanUi(undefined).speed, 1);
  assert.throws(() => sim.deserialize('{"format":"mystic-sim","version":1,"state":{"__proto__":{}}}', world));
});

test('autosave fires every N days, on flush only when dirty, and gives up after repeated failures', () => {
  let interval = 7; const calls = [];
  const a = createAutosaver({ interval: () => interval, save: (reason) => { calls.push(reason); }, startDay: 0 });
  for (let d = 1; d <= 30; d++) a.onDay(d);
  assert.deepEqual(calls, ['interval', 'interval', 'interval', 'interval']); assert.equal(a.lastDay(), 28);
  assert.equal(a.flush('pause', 30), true); assert.equal(a.flush('pause', 30), false, 'clean → no second write');
  a.touch(); assert.ok(a.isDirty()); assert.equal(a.flush('hidden', 30), true);
  a.onDay(31); a.markSaved(31); assert.equal(a.flush('unload'), false, 'a manual save counts');
  interval = 0; calls.length = 0; for (let d = 32; d < 80; d++) a.onDay(d); assert.equal(a.flush('pause'), false); assert.equal(calls.length, 0, 'autosave off');
  interval = 14; calls.length = 0; a.markSaved(80); for (let d = 81; d <= 110; d++) a.onDay(d); assert.equal(calls.length, 2);
  let n = 0; const f = createAutosaver({ interval: () => 7, save: () => { n++; throw new Error('quota'); } });
  for (let d = 1; d <= 100; d++) f.onDay(d);
  assert.equal(n, 3, 'stops hammering storage after three failures');
});

test('autosave says when it fails, when it gives up and when it works again', () => {
  let broken = false; const heard = []; const a = createAutosaver({ interval: () => 7, now: () => 1000, save: () => { if (broken) throw new Error('quota'); }, report: (r) => heard.push(r) });
  for (let d = 1; d <= 14; d++) a.onDay(d); assert.deepEqual(heard, [], 'silence while it works');
  broken = true; for (let d = 15; d <= 60; d++) a.onDay(d);
  assert.deepEqual(heard, [{ ok: false, failures: 1, lastDay: 14, lastAt: 1000 }, { ok: false, failures: 3, lastDay: 14, lastAt: 1000 }]);
  assert.equal(a.retry(60), false); broken = false; assert.equal(a.retry(60), true); assert.equal(heard.at(-1).ok, true); assert.equal(heard.at(-1).lastDay, 60);
  const calls = heard.length; a.onDay(66); assert.equal(a.onDay(67), true, 'the interval runs again'); assert.equal(heard.length, calls);
});

test('log is bounded, filterable, serialisable and survives a round trip', () => {
  const log = createLog(); const heard = []; log.onAdd((e) => heard.push(e));
  for (let i = 0; i < LOG_MAX + 50; i++) log.add({ type: i % 5 === 0 ? 'alert' : 'news', key: 'sim.news.first_case', day: i, sev: 'info', ci: 1, params: { n: i } });
  log.add({ type: 'advisor', key: 'sim.adv.surveillance', who: 'epi', day: 999, sev: 'info' });
  assert.equal(log.add({ type: 'news' }), null, 'events without a key are not logged');
  assert.ok(log.size() <= LOG_MAX); assert.equal(heard.length, LOG_MAX + 51);
  assert.equal(log.list('all', 1)[0].d, 999, 'newest first');
  assert.ok(log.list('alert', 500).every((e) => e.c === 'alert')); assert.equal(log.list('advisor', 5)[0].w, 'epi');
  const saved = log.toJSON(); assert.ok(saved.length <= LOG_SAVED);
  const again = createLog(sanitizeLog(JSON.parse(JSON.stringify(saved)))); assert.equal(again.size(), saved.length);
  assert.equal(classify({ type: 'news', sev: 'critical' }), 'alert'); assert.equal(classify({ type: 'tech' }), 'ops'); assert.equal(classify({ type: 'decisionResult' }), 'decision');
  assert.equal(toEntry({ type: 'news', key: 'k', sev: 'nope', day: 2.7 }).s, 'info');
});

test('a manual save that fails changes nothing: the warning stays, the last good day stays, the old slot stays', () => {
  const box = shim(); const kept = 'old'; box.setItem('slot', kept); let full = false; const heard = [];
  const write = () => { if (full) throw new Error('quota'); box.setItem('slot', 'new'); }; const a = createAutosaver({ interval: () => 1, now: () => 5, save: write, report: (r) => heard.push(r) });
  a.onDay(1); box.setItem('slot', kept); full = true; a.onDay(2); a.onDay(3); a.onDay(4);
  const manual = (day) => { write(); a.markSaved(day); };   // the order main.js keeps: write first, then session.saved()
  assert.throws(() => manual(4)); assert.ok(a.isDirty()); assert.ok(!heard.some((r) => r.ok)); assert.equal(heard.at(-1).lastDay, 1); assert.equal(box.getItem('slot'), kept);
  full = false; manual(4); assert.ok(!a.isDirty()); assert.deepEqual(heard.at(-1), { ok: true, failures: 0, lastDay: 4, lastAt: 5 });
  const main = readFileSync(new URL('../../src/main.js', import.meta.url), 'utf8'); assert.ok(main.indexOf('storage.writeSave(slotId') < main.indexOf('session?.saved?.(')); const game = readFileSync(new URL('../../src/game/index.js', import.meta.url), 'utf8'); assert.ok(!/getSaveData:[^\n]*markSaved/.test(game), 'handing out the data is not a save');
});
