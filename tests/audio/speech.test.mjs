import test from 'node:test';
import assert from 'node:assert/strict';
import { createAudio } from '../../src/audio/index.js';
import { chunkText, createSpeech, estimateSeconds, rankVoices } from '../../src/audio/speech.js';

const V = (name, lang, localService = true) => ({ name, lang, voiceURI: name, localService });
const ALL = [
  V('eSpeak Chinese', 'zh-TW'), V('Microsoft HsiaoChen Online (Natural) - Chinese (Taiwan)', 'zh-TW', false),
  V('Google 普通話', 'zh-CN', false), V('Sinji', 'zh-HK'), V('Mei-Jia', 'zh_TW'),
  V('Zarvox', 'en-US'), V('Microsoft Andrew Online (Natural)', 'en-US', false), V('Google US English', 'en-US', false),
  V('Kyoko', 'ja-JP'), V('Microsoft Nanami Online (Natural)', 'ja-JP', false),
];

class Utt { constructor(text) { this.text = text; } }
/** Fake engine; `mode(u)` decides what happens to each utterance. */
function fakeSynth(mode = () => 'ok', voices = ALL) {
  const s = {
    spoken: [], paused: false, live: null, getVoices: () => voices, addEventListener() {}, removeEventListener() {}, resume() {},
    speak(u) {
      s.spoken.push(u);
      s.live = u;
      const m = mode(u);
      setTimeout(() => {
        if (s.live !== u || m === 'silent') return;
        if (m !== 'ok') return u.onerror?.({ error: m });
        u.onstart?.();
        setTimeout(() => { if (s.live === u) { s.live = null; u.onend?.(); } }, 15);
      }, 2);
    },
    cancel() { const u = s.live; s.live = null; if (u) setTimeout(() => u.onerror?.({ error: 'canceled' }), 1); },
  };
  return s;
}
function rig(mode, voices, opts) {
  const synth = fakeSynth(mode, voices);
  const calls = [];
  const sp = createSpeech(
    { volume: () => 0.8, onActive: (a) => calls.push(a), onChannel: (kind, o) => calls.push(o ? 'open' : 'close') },
    { synth, Utterance: Utt, voiceWaitMs: 20, startWaitMs: 400, ...opts },
  );
  const events = [];
  for (const t of ['speechstart', 'speechend', 'speechchunk']) sp.on(t, (e) => events.push([t, e]));
  return { synth, sp, calls, events };
}

test('casting prefers natural voices in the right locale', () => {
  assert.match(rankVoices(ALL, 'zh-TW')[0].name, /HsiaoChen/);
  assert.match(rankVoices(ALL, 'en', 'advisor')[0].name, /Andrew/);
  assert.match(rankVoices([...ALL, V('Microsoft Ava Online (Natural)', 'en-US', false)], 'en', 'narrator')[0].name, /Ava/); // the recorded narrator is a woman
  assert.match(rankVoices(ALL, 'ja')[0].name, /Nanami/);
  assert.equal(rankVoices([V('Sinji', 'zh-HK'), V('Ting-Ting', 'zh-CN')], 'zh-TW')[0].name, 'Ting-Ting');
  assert.equal(rankVoices([V('Kyoko', 'ja-JP')], 'en').length, 0);
});

test('chunking is lossless, bounded and respects sentences', () => {
  const zh = '指揮官，這裡是疫情中心。過去二十四小時，我們接獲四十七例不明原因肺炎通報！是否啟動應變？'.repeat(6);
  const parts = chunkText(zh, 'zh-TW');
  assert.equal(parts.join(''), zh);
  assert.ok(parts.length > 3);
  for (const p of parts) { assert.ok(estimateSeconds(p, 'zh-TW') <= 11); assert.match(p, /[。！？]$/); }
  const en = 'Estimated R is 2.5 in the U.S.A today. Act now. '.repeat(20).trim();
  const e = chunkText(en, 'en');
  assert.equal(e.join(' '), en);
  assert.ok(!e.some((p) => /2\.$/.test(p)));
  assert.equal(chunkText('疫'.repeat(300), 'zh-TW').join('').length, 300);
  assert.deepEqual(chunkText('  ', 'en'), []);
});

test('queue order, events, squelch and ducking', async () => {
  const { synth, sp, calls, events } = rig();
  const r = await Promise.all([
    sp.speak('first', { lang: 'en', role: 'ops' }),
    sp.speak('news', { lang: 'en', role: 'news' }),
    sp.speak('urgent', { lang: 'en', priority: 9 }),
  ]);
  assert.deepEqual(r.map((x) => x.status), ['done', 'done', 'done']);
  assert.equal(synth.spoken[0].text, 'urgent'); // all three were queued before voices resolved
  assert.equal(synth.spoken.length, 3);
  assert.equal(events.filter(([t]) => t === 'speechstart').length, 3);
  assert.equal(events.filter(([t, e]) => t === 'speechend' && e.completed).length, 3);
  assert.ok(calls.includes('open') && calls.includes('close'));
  await new Promise((ok) => { setTimeout(ok, 300); });
  assert.equal(calls.at(-1), false);
});

test('interrupt replaces the current line and stop resolves everything', async () => {
  const { sp } = rig();
  const a = sp.speak('one', { lang: 'en' });
  const b = sp.speak('two', { lang: 'en', role: 'news' });
  await new Promise((ok) => { setTimeout(ok, 48); });
  const c = sp.speak('three', { lang: 'en', interrupt: true });
  assert.equal((await a).status, 'interrupted');
  assert.equal((await b).status, 'interrupted');
  assert.equal((await c).status, 'done');
  const d = sp.speak('four', { lang: 'en' });
  sp.stop();
  assert.equal((await d).status, 'stopped');
  assert.equal((await sp.speak('five', { lang: 'en' })).status, 'done');
});

test('a failing online voice is recast; a silent engine never hangs', async () => {
  const bad = rig((u) => (/Online/.test(u.voice.name) ? 'network' : 'ok'));
  assert.equal((await bad.sp.speak('hello', { lang: 'en' })).status, 'done');
  assert.match(bad.synth.spoken.at(-1).voice.name, /Google/);
  const mute = rig(() => 'silent');
  assert.equal((await mute.sp.speak('hello', { lang: 'en' })).status, 'unavailable');
  assert.equal((await mute.sp.speak('hello', { lang: 'en' })).status, 'unavailable');
  assert.equal(mute.synth.spoken.length, 2);
  await mute.sp.speak('hello', { lang: 'en' });
  assert.equal(mute.synth.spoken.length, 2); // gave up on the engine
  assert.equal((await rig(undefined, []).sp.speak('x', { lang: 'en' })).status, 'unavailable');
});

test('a voice check moves on from a silent online voice to one on the device', async () => {
  const { synth, sp } = rig((u) => (u.voice.localService ? 'ok' : 'silent'), [V('Google US English', 'en-US', false), V('Microsoft Andrew Online (Natural)', 'en-US', false), V('Samantha', 'en-US')], { startWaitMs: 80 });
  assert.equal((await sp.speak('hello', { lang: 'en', retry: true })).status, 'done');
  assert.deepEqual(synth.spoken.map((u) => u.voice.name), ['Microsoft Andrew Online (Natural)', 'Samantha']);
  const dead = rig(() => 'silent', ALL, { startWaitMs: 60 });
  for (let i = 0; i < 3; i++) assert.equal((await dead.sp.speak('hello', { lang: 'en' })).status, 'unavailable');
  const n = dead.synth.spoken.length; await dead.sp.speak('hello', { lang: 'en', retry: true });
  assert.ok(dead.synth.spoken.length > n, 'asked for by hand, a silent engine gets another chance');
});

test('pause repeats the current chunk on resume', async () => {
  const { synth, sp, events } = rig();
  const p = sp.speak('steady', { lang: 'en' });
  await new Promise((ok) => { setTimeout(ok, 47); });
  sp.pause();
  await new Promise((ok) => { setTimeout(ok, 40); });
  sp.resume();
  assert.equal((await p).status, 'done');
  assert.ok(synth.spoken.length >= 1 && synth.spoken.length <= 2);
  assert.equal(events.filter(([t]) => t === 'speechstart').length, 1);
});

test('the facade is inert, not broken, without browser audio', async () => {
  const a = createAudio();
  a.setVolumes({ master: 0.5, music: NaN, sfx: 'x' });
  a.setMusicState({ mood: 'crisis', intensity: 5 });
  a.setAmbience({ kind: 'ops-room', level: 0.5 });
  assert.equal(a.sfx('ui.click'), false);
  assert.equal(await a.unlock(), false);
  assert.ok(['unavailable', 'locked'].includes((await a.speak('hi', { lang: 'en' })).status));
  a.stopSpeech(); a.setMuted(true); a.suspend(); a.resume();
  assert.deepEqual(a.getVoices('en'), []);
  a.setVoice('en', 'x');
  a.dispose(); a.dispose();
});
