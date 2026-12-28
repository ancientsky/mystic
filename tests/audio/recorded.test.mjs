// Recorded narration of the main cutscenes (src/audio/recorded.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRecorded, lineKey } from '../../src/audio/recorded.js';
import { FOLDER, LINES } from '../../src/audio/recorded-lines.js';
import { createSpeech } from '../../src/audio/speech.js';
import { listFiles } from '../../scripts/build-sw.mjs';
import { LANGS, voiceLines } from '../../scripts/voice-lines.mjs';

const root = new URL('../../', import.meta.url); const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });
const entries = (lang) => LINES[lang].split(' ');

test('every listed line has its file, every file is listed, and nearly all of the script is recorded', () => {
  for (const lang of LANGS) {
    const files = readdirSync(new URL(`${FOLDER}/${lang}/`, root)); assert.deepEqual(files.sort(), entries(lang).map((e) => `${e.slice(0, 12)}.mp3`).sort(), lang);
    for (const f of files) { const { size } = statSync(new URL(`${FOLDER}/${lang}/${f}`, root)); assert.ok(size > 2000 && size < 250_000, `${f} ${size}`); }
    for (const e of entries(lang)) { const s = parseInt(e.slice(12), 36) / 10; assert.ok(s > 0.4 && s < 45, e); }
    const have = new Set(entries(lang).map((e) => e.slice(0, 10))); const script = voiceLines(lang); const missing = script.filter((x) => !have.has(lineKey(x.text)));
    assert.equal(new Set(script.map((x) => lineKey(x.text))).size, script.length, 'no two lines share a key');
    assert.ok(missing.length <= script.length * 0.1, `${lang}: ${missing.length} lines have changed since they were recorded, for example ${missing[0]?.key}. See docs/AUDIO_API.md, Recorded narration.`);
  }
});

test('narration is never part of the offline download', () => {
  const site = mkdtempSync(join(tmpdir(), 'voice-')); mkdirSync(join(site, 'assets/voice/en'), { recursive: true }); writeFileSync(join(site, 'assets/voice/en/a.mp3'), 'x'); writeFileSync(join(site, 'index.html'), 'x');
  const { shell, media } = listFiles(site); rmSync(site, { recursive: true }); assert.deepEqual([...Object.keys(shell), ...Object.keys(media)], ['index.html']);
  assert.match(readFileSync(new URL('sw.js', root), 'utf8'), /assets\\\/voice/);
});

const A = 'The line that was recorded.'; const B = 'Another one.';
/** An audio graph whose sources last 20 ms, and a server. */
function rig({ status = 200, delay = 0, graph = true, volume = 0.8, voices = [], patience = 300 } = {}) {
  const asked = []; const played = []; const node = {};
  const ctx = { state: 'running', resume: async () => {}, decodeAudioData: async (b) => ({ bytes: b.byteLength }), createBufferSource: () => { let timer; const s = { connect(d) { assert.equal(d, node); }, disconnect() {}, start() { played.push(s); timer = setTimeout(() => s.onended(), 20); }, stop() { s.stopped = true; clearTimeout(timer); s.onended(); } }; return s; } };
  const recorded = createRecorded({ output: () => (graph ? { ctx, node } : null), patience, lines: { en: [A, B].map((x) => `${lineKey(x)}00k`).join(' ') }, fetcher: async (f) => { asked.push(f); await wait(delay); return { ok: status === 200, status, arrayBuffer: async () => new ArrayBuffer(8) }; } });
  const spoken = []; const synth = { getVoices: () => voices, addEventListener() {}, removeEventListener() {}, cancel() {}, speak(u) { spoken.push(u.text); setTimeout(() => { u.onstart(); u.onend(); }, 2); } };
  const events = []; const ducks = [];
  const sp = createSpeech({ volume: () => volume, onActive: (on) => ducks.push(on), onChannel() {} }, { synth, Utterance: class { constructor(t) { this.text = t; } }, voiceWaitMs: 400, recorded });
  for (const k of ['speechstart', 'speechchunk', 'speechend']) sp.on(k, (e) => events.push([k, e]));
  return { recorded, sp, asked, played, spoken, events, ducks };
}
const VOICE = [{ name: 'Test', lang: 'en-US', voiceURI: 'test', localService: true }];

test('a recorded line plays in a browser without any voice, at once, with the same events as a spoken one', async () => {
  const r = rig(); const t0 = Date.now(); const res = await r.sp.speak(A, { lang: 'en' });
  assert.equal(res.status, 'done'); assert.ok(Date.now() - t0 < 350, 'does not wait for the browser voices'); assert.equal(r.played.length, 1); assert.deepEqual(r.events.map((e) => e[0]), ['speechstart', 'speechchunk', 'speechend']);
  assert.equal(r.events[0][1].text, A); assert.equal(r.events[0][1].seconds, 2); assert.equal(r.recorded.seconds('en', A), 2); assert.equal(r.recorded.seconds('ja', A), 0); assert.equal(r.ducks[0], true);
});
test('changed text, other roles, a voice check and a channel use the browser voice', async () => {
  const r = rig({ voices: VOICE });
  await r.sp.speak('The line that was edited.', { lang: 'en' }); await r.sp.speak(A, { lang: 'en', role: 'advisor' }); await r.sp.speak(A, { lang: 'en', live: true }); await r.sp.speak(A, { lang: 'en', channel: 'phone' });
  assert.equal(r.played.length, 0); assert.equal(r.spoken.length, 4);
});
test('a missing file, a slow network or no audio graph hand the line to the browser voice, or end it early', async () => {
  for (const o of [{ status: 404 }, { delay: 200, patience: 60 }, { graph: false }]) {
    const r = rig({ ...o, voices: VOICE }); assert.equal((await r.sp.speak(A, { lang: 'en' })).status, 'done'); assert.deepEqual(r.spoken, [A]); assert.equal(r.played.length, 0); assert.equal(r.events.filter((e) => e[0] === 'speechstart').length, 1);
    assert.equal((await rig(o).sp.speak(A, { lang: 'en' })).status, 'unavailable');
  }
  assert.equal((await rig({ volume: 0 }).sp.speak(A, { lang: 'en' })).status, 'muted');
});
test('stopping, interrupting and hiding the page silence the recording; coming back says the line again', async () => {
  const r = rig(); const first = r.sp.speak(A, { lang: 'en' }); await wait(55); r.sp.stop(); assert.equal((await first).status, 'stopped'); assert.equal(r.played[0].stopped, true);
  const p = r.sp.speak(A, { lang: 'en' }); await wait(48); const q = r.sp.speak(B, { lang: 'en', interrupt: true }); assert.equal((await p).status, 'interrupted'); assert.equal((await q).status, 'done');
  const n = r.played.length; const back = r.sp.speak(A, { lang: 'en' }); await wait(48); r.sp.pause(); await wait(40); r.sp.resume(); assert.equal((await back).status, 'done'); assert.equal(r.played.length, n + 2);
});
test('lines are fetched ahead one by one, once, and a new scene replaces the list', async () => {
  const r = rig({ delay: 5 }); await r.recorded.prepare('en', [A, 'unknown', B]); assert.equal(r.asked.length, 2); await r.sp.speak(B, { lang: 'en' }); assert.equal(r.asked.length, 2);
  const s = rig({ delay: 20 }); const old = s.recorded.prepare('en', [A, B]); await wait(5); s.recorded.prepare('en', []); await old; assert.equal(s.asked.length, 1);
});
