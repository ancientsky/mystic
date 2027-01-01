import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { MOOD_NAMES } from '../../src/audio/cues.js';
import { createRecords } from '../../src/audio/records.js';
import { trackById, trimOf } from '../../src/audio/soundtrack.js';
import { ALBUMS, TRACKS, albumOf, markHeard, pickTrack } from '../../src/audio/soundtrack.js';
import { createSettings } from '../../src/core/settings.js';
import { recordsFit } from '../../src/game/bindings/audio.js';
import { OST_STRINGS } from '../../src/ui/soundtrack/strings.js';
import { listFiles } from '../../scripts/build-sw.mjs';
import { shim } from '../core/helpers.mjs';

const root = new URL('../../', import.meta.url);
const flush = async () => { for (let i = 0; i < 6; i++) await null; };

/** A turntable without a disc: play() succeeds, is refused, or never gets anywhere. */
function rig({ how = 'ok', memory = null, allowed } = {}) {
  const log = []; const param = () => ({ value: 0, cancelScheduledValues() {}, setTargetAtTime(v) { this.value = v; } });
  const node = () => ({ gain: param(), connect() {}, disconnect() {} }); let gain = null;
  const el = { how, paused: true, src: '', currentTime: 0, on: {}, addEventListener(k, f) { this.on[k] = f; }, pause() { this.paused = true; },
    play() { if (this.how === 'refused') { const e = new Error('gesture'); e.name = 'NotAllowedError'; return Promise.reject(e); } if (this.how === 'missing') { queueMicrotask(() => this.on.error?.()); return Promise.reject(new Error('404')); } if (this.how === 'stuck') return new Promise(() => {}); this.paused = false; queueMicrotask(() => this.on.playing?.()); return Promise.resolve(); } };
  const ctx = { currentTime: 0, createMediaElementSource: node, createGain: () => (gain = node()) };
  const r = createRecords({ makeElement: () => el, onTake: (on) => log.push(on), memory, allowed, rnd: () => 0.5 }); r.connect(ctx, {});
  let now = 0; const run = async (seconds) => { for (const end = now + seconds; now < end; now += 0.25) { r.tick(now); await flush(); if (!el.paused && r.info().phase === 'on') el.currentTime += 0.25; } };
  return { r, el, log, run, level: () => gain.gain.value, taken: () => log.at(-1) ?? false };
}

test('both albums are complete: files, words in three languages, moods that exist', () => {
  assert.equal(TRACKS.length, 32); assert.deepEqual(TRACKS.map((x) => x.n), TRACKS.map((_, i) => i + 1)); assert.equal(new Set(TRACKS.map((x) => x.id)).size, 32);
  const workflow = readFileSync(new URL('.github/workflows/pages.yml', root), 'utf8');
  for (const a of ALBUMS) {
    assert.equal(TRACKS.filter((x) => albumOf(x) === a).length, 16); assert.ok(existsSync(new URL(a.cover, root))); assert.ok(workflow.includes(`_site/${a.zip}`), a.zip);
    for (const lang of ['zh-TW', 'en', 'ja']) for (const k of ['album', 'lead']) assert.ok(OST_STRINGS[lang][`ost.${k}.${a.id}`]);
  }
  for (const x of TRACKS) {
    const file = new URL(x.file, root); assert.ok(existsSync(file), x.file);
    assert.equal(readFileSync(file).subarray(0, 3).toString(), 'ID3'); const size = statSync(file).size; assert.ok(size > 1e6 && size < 8e6, `${x.file} ${size}`);
    for (const m of Object.keys(x.moods)) assert.ok(MOOD_NAMES.includes(m), `${x.id}: ${m}`);
    for (const lang of ['zh-TW', 'en', 'ja']) for (const k of ['', '.s', '.n']) assert.ok(OST_STRINGS[lang][`ost.${x.id}${k}`], `${lang} ${x.id}${k}`);
  }
  assert.deepEqual(readdirSync(new URL('assets/soundtrack/', root)).filter((f) => f.endsWith('.mp3')).sort(), TRACKS.map((x) => x.file.split('/').pop()));
  for (const m of ['menu', 'calm', 'tension', 'elegy', 'hope', 'mystery', 'phantom', 'taiwan', 'briefing']) assert.ok(TRACKS.some((x) => x.moods[m]), m);
  assert.ok(!TRACKS.some((x) => x.moods.crisis));
});

test('a mood hears all of its pieces before one returns, and never one that has just been on', () => {
  for (const mood of ['menu', 'calm', 'tension', 'taiwan']) {
    const all = TRACKS.filter((x) => x.moods[mood]).length; let heard = []; const order = [];
    for (let i = 0; i < 30; i++) { const x = pickTrack(mood, heard, Math.random); if (!x) break; order.push(x.id); heard = markHeard(heard, x.id); }
    assert.equal(new Set(order.slice(0, all)).size, Math.min(all, order.length), mood);
    for (let i = 1; i < order.length; i++) assert.ok(!order.slice(Math.max(0, i - 4), i).includes(order[i]), `${mood}: ${order[i]}`);
  }
  assert.equal(pickTrack('phantom', TRACKS.filter((x) => x.moods.phantom).map((x) => x.id)), null);
  assert.equal(pickTrack('crisis', []), null); assert.equal(pickTrack('toString', []), null);
  assert.deepEqual(markHeard(['three-am', '<b>', 'tin-roof'], 'three-am'), ['tin-roof', 'three-am']);
});

test('records and the live score take turns; what was heard is remembered', async () => {
  let saved = null; const { r, run, log, el, level } = rig({ memory: { load: () => ['three-am', 7, 'nonsense'], save: (v) => { saved = v; } } });
  r.setState({ mood: 'menu', records: true }); await run(40); assert.equal(r.info().phase, 'idle'); assert.deepEqual(log, []);
  await run(12); const first = r.info().id; assert.equal(r.info().phase, 'on'); assert.notEqual(first, 'three-am'); assert.deepEqual(log, [true]); assert.equal(level(), trimOf(trackById(first))); assert.deepEqual(saved, ['three-am', first]); assert.match(el.src, /^assets\/soundtrack\/\d\d-[\w-]+\.mp3$/);
  el.on.ended(); assert.deepEqual(log, [true, false]); await run(60); assert.equal(r.info().phase, 'idle');
  await run(50); assert.equal(r.info().phase, 'on'); assert.notEqual(r.info().id, first);
});

test('a crisis, a cutscene and a scripted signal get the live score at once', async () => {
  for (const cut of [(r) => r.setState({ mood: 'crisis', records: true }), (r) => r.setState({ mood: 'menu' }), (r) => r.setState({}), (r) => r.yield()]) {
    const { r, run, taken, el } = rig(); r.setState({ mood: 'menu', records: true }); await run(55); assert.ok(taken()); cut(r); assert.equal(taken(), false, 'the orchestra is back before the fade ends');
    await run(2); assert.equal(r.info().phase, 'idle'); assert.ok(el.paused);
  }
});

test('a short change of mood does not cut a piece, a lasting one ends it', async () => {
  const { r, run } = rig(); r.setState({ mood: 'calm', records: true }); await run(55); const { id } = r.info(); const other = MOOD_NAMES.find((m) => m !== 'crisis' && m !== 'none' && !TRACKS.find((x) => x.id === id).moods[m]);
  r.setState({ mood: other, records: true }); await run(15); r.setState({ mood: 'calm', records: true }); await run(30); assert.equal(r.info().phase, 'on');
  r.setState({ mood: other, records: true }); await run(32); assert.equal(r.info().phase, 'idle');
});

test('a decision, the mute switch and a hidden tab stop the turntable and let it go on', async () => {
  const { r, run, el } = rig(); r.setState({ mood: 'menu', records: true }); await run(55); assert.ok(!el.paused);
  r.hold(true); await run(1); assert.ok(el.paused); r.hold(false); await run(1); assert.ok(!el.paused);
  r.hold(true); await run(26); assert.ok(!el.paused, 'no longer than the orchestra would hold');
  r.setAudible(false); await run(1); assert.ok(el.paused); r.setAudible(true); await run(1); assert.ok(!el.paused);
  r.setActive(false); assert.ok(el.paused); r.setActive(true); await run(1); assert.ok(!el.paused);
});

test('nothing is downloaded while it cannot be heard, is switched off or is not wanted', async () => {
  for (const [opt, prep] of [[{}, (r) => r.setAudible(false)], [{}, (r) => r.setMode('off')], [{ allowed: () => false }, () => {}]]) { const { r, run, el } = rig(opt); prep(r); r.setState({ mood: 'menu', records: true }); await run(300); assert.equal(el.src, ''); }
});

test('without the file, or without permission, the live score simply goes on', async () => {
  for (const how of ['missing', 'stuck']) { const { r, run, taken } = rig({ how }); r.setState({ mood: 'menu', records: true }); await run(75); assert.equal(r.info().phase, 'idle', how); assert.equal(taken(), false); }
  const { r, run, el, taken } = rig({ how: 'refused' }); r.setState({ mood: 'menu', records: true }); await run(200); assert.equal(taken(), false); assert.equal(r.info().phase, 'idle');
  el.how = 'ok'; r.gesture(); await run(10); assert.equal(r.info().phase, 'on');
});

test('by hand: play, pause, seek, on to the next piece, stop', async () => {
  const { r, run, el, taken } = rig(); assert.equal(r.play('nope'), false); r.setState({ mood: 'menu', records: true });
  r.play('tin-roof'); await run(2); assert.equal(r.info().phase, 'on'); r.pause(true); await run(1); assert.ok(el.paused && r.info().paused); r.pause(false); await run(1); assert.ok(!el.paused);
  r.seek(1e9); assert.equal(el.currentTime, 117); r.setState({ mood: 'briefing', records: true }); await run(40); assert.equal(r.info().id, 'tin-roof', 'a chosen piece is not replaced by a change of mood');
  el.on.ended(); await run(2); assert.equal(r.info().id, 'serotype-blues'); r.play('all-clear'); await run(3); assert.equal(r.info().id, 'all-clear'); assert.ok(taken());
  r.stop(); await run(2); assert.equal(taken(), false); assert.equal(r.info().id, null);
});

test('only a piece that would not load counts as failed, not the moment between two pieces', async () => {
  const { r, el, run } = rig(); const seen = new Set(); r.on((s) => seen.add(s.failed));
  r.play(TRACKS[0].id); await run(3); r.play(TRACKS[3].id); await run(3); r.play(TRACKS[5].id); r.play(TRACKS[6].id); await run(3);
  assert.equal(r.info().id, TRACKS[6].id); assert.deepEqual([...seen], [null]);
  el.how = 'missing'; r.play(TRACKS[8].id); await run(3); assert.equal(r.info().phase, 'idle'); assert.equal(r.info().failed, TRACKS[8].id);
  el.how = 'ok'; r.play(TRACKS[8].id); await run(3); assert.equal(r.info().phase, 'on'); assert.equal(r.info().failed, null);
});

test('the game keeps the live score for a crisis, lost credibility and an earned victory', () => {
  assert.ok(recordsFit({ mood: 'calm', intensity: 0.2, theme: null })); assert.ok(recordsFit({ mood: 'taiwan', intensity: 0.4, theme: 'taiwan' }));
  for (const s of [{ mood: 'crisis', intensity: 0.8, theme: null }, { mood: 'tension', intensity: 0.5, theme: 'main' }, { mood: 'hope', intensity: 0.6, theme: null }, { mood: 'none', intensity: 0, theme: null }]) assert.equal(recordsFit(s), false);
  const s = createSettings({ backend: shim() }); assert.equal(s.get('soundtrack'), 'mix'); assert.equal(s.set('soundtrack', 'loud'), false); assert.ok(s.set('soundtrack', 'off'));
});

test('the album is not part of the offline download', () => {
const site = mkdtempSync(join(tmpdir(), 'ost-')); mkdirSync(join(site, 'assets/soundtrack'), { recursive: true });
  for (const f of ['01-x.mp3', 'night-shift-radio.zip', 'cover.jpg']) writeFileSync(join(site, 'assets/soundtrack', f), f);
  const { shell, media } = listFiles(site); const names = [...Object.keys(shell), ...Object.keys(media)]; rmSync(site, { recursive: true });
  assert.deepEqual(names, ['assets/soundtrack/cover.jpg']);
});

test('an album ends where it ends, and a hidden page stops even a piece that is still loading', async () => {
  const { r, el, run } = rig(); r.play('off-shift'); await run(3); assert.equal(r.info().phase, 'on'); el.on.ended(); await run(3); assert.equal(r.info().id, null, 'the last piece of one album is not followed by the first of another');
  r.play('tin-roof'); r.setActive(false); assert.ok(el.paused); await run(30); assert.ok(el.paused); assert.equal(r.info().id, 'tin-roof'); r.setActive(true); await run(3); assert.equal(r.info().phase, 'on'); assert.ok(!el.paused);
});

test('a hidden page is silent in every phase, and only one piece goes on afterwards', async () => {
  const at = async (phase) => { const x = rig(); x.r.play('tin-roof'); if (phase !== 'loading') await x.run(phase === 'breath' ? 0.3 : 3); if (phase === 'out') { x.r.play('all-clear'); } return x; };
  for (const phase of ['breath', 'on', 'out']) {
    const x = await at(phase); assert.equal(x.r.info().phase, phase); x.r.setActive(false); assert.equal(x.el.paused, true, `${phase}: paused at once`);
    let started = 0; const play = x.el.play; x.el.play = function () { started++; return play.call(this); }; await x.run(5); assert.equal(started, 0, `${phase}: nothing starts behind the page`); assert.equal(x.el.paused, true);
    x.r.setActive(true); await x.run(3); assert.equal(x.r.info().phase, 'on'); assert.equal(x.r.info().id, phase === 'out' ? 'all-clear' : 'tin-roof'); assert.equal(x.el.paused, false); assert.equal(x.level(), trimOf(trackById(x.r.info().id)));
  }
  const s = await at('on'); s.r.stop(); assert.equal(s.r.info().phase, 'out'); s.r.setActive(false); assert.equal(s.el.paused, true); s.r.setActive(true); await s.run(1); assert.equal(s.r.info().phase, 'idle'); assert.equal(s.taken(), false); assert.equal(s.el.paused, true);
  const late = await at('on'); late.r.setActive(false); late.el.paused = false; late.el.on.playing(); assert.equal(late.el.paused, true, 'a start that arrives late is stopped');
});
