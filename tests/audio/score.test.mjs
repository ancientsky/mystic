import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { DRIVES, FORMS, arrange } from '../../src/audio/arrange.js';
import { AMBIENCES } from '../../src/audio/ambience.js';
import { createConductor } from '../../src/audio/conductor.js';
import { ERAS, MOODS, MOOD_NAMES, chooseCue, eraFor } from '../../src/audio/cues.js';
import { MANIFEST } from '../../src/audio/manifest.js';
import { PARTS } from '../../src/audio/orchestra.js';
import { SFX_NAMES } from '../../src/audio/sfx.js';
import { FOLEY_META } from '../../src/audio/sfx-foley.js';
import { RAW } from '../../src/audio/sfx-levels.js';
import { UI_META } from '../../src/audio/sfx-ui.js';
import { THEMES, THEME_NAMES } from '../../src/audio/themes.js';
import { ceilingCurve, makeRng } from '../../src/audio/util.js';

/** A conductor with a silent orchestra: every note it asks for is recorded. */
function rig(seed = 1) {
  const notes = [];
  const ctx = { currentTime: 0 };
  const voice = () => ({ freed: false, release() {} });
  const orch = { play: (part, m, t, d, v) => { notes.push({ part, m, t, d, v }); return voice(); }, prepare() {}, setEra() {}, setCalm() {}, setLift() {} };
  const mixer = { setDelayTime() {}, setSurface() {} };
  const music = createConductor(ctx, orch, mixer, makeRng(seed));
  const run = (seconds) => { for (const end = ctx.currentTime + seconds; ctx.currentTime < end; ctx.currentTime += 0.1) music.tick(ctx.currentTime, 0.3); };
  return { ctx, music, notes, run };
}

test('every theme can be arranged in every form and drive, inside playable limits', () => {
  for (const id of THEME_NAMES) for (const form of FORMS) for (const drive of DRIVES) {
    const a = arrange(id, form, { key: 0, drive, rnd: makeRng(4) });
    assert.ok(a.notes.length > 4, `${id}/${form}/${drive}`);
    let last = 0;
    for (const n of a.notes) {
      assert.ok(n.d > 0 && n.v > 0 && n.v <= 1.2 && n.t >= last - 1e-6, `${id}/${form}/${drive} ${JSON.stringify(n)}`);
      last = n.t;
    }
  }
});

test('moods only name themes and forms that exist, at every intensity', () => {
  for (const m of MOOD_NAMES) {
    for (const [t, f] of [...MOODS[m].pool, ...(MOODS[m].opening ?? [])]) assert.ok(THEMES[t] && FORMS.includes(f), `${m}: ${t}/${f}`);
    for (let x = 0; x <= 1; x += 0.1) assert.ok(chooseCue(m, x, [], makeRng(1)));
  }
  assert.equal(chooseCue('calm', 0.3, [], makeRng(2), { theme: 'loss' })[0], 'loss');
});

test('an hour in one mood never states the same cue twice in a row, and rests between cues', () => {
  for (const mood of ['calm', 'tension', 'crisis', 'mystery', 'taiwan']) {
    const { music, run } = rig(7);
    music.setState({ mood, intensity: 0.5 });
    run(3600);
    const ids = music.log.map((c) => `${c.id}/${c.form}`);
    const repeats = ids.filter((c, i) => c === ids[i - 1]).length;
    assert.ok(ids.length > 25, `${mood} ${ids.length}`);
    assert.ok(repeats <= ids.length * 0.05, `${mood}: ${repeats} immediate repeats in ${ids.length}`);
    assert.ok(new Set(ids).size >= 5, mood);
  }
});

test('mood changes land on a bar line, and none is silence', () => {
  const { ctx, music, notes, run } = rig();
  music.setState({ mood: 'calm', intensity: 0.4 });
  run(10);
  music.setState({ mood: 'crisis', intensity: 0.9 });
  run(6);
  assert.equal(music.info().mood, 'crisis');
  music.setState({ mood: 'none' });
  const n = notes.length;
  const at = ctx.currentTime;
  run(20);
  assert.equal(notes.length, n);
  assert.ok(notes.every((x) => x.t < at + 1));
});

test('a decision holds the music and an answer releases it', () => {
  const { music, notes, run } = rig();
  music.setState({ mood: 'tension', intensity: 0.6 });
  run(8);
  music.hold(true);
  run(2);
  assert.equal(music.info().holding, true);
  const before = notes.length;
  run(8);
  assert.ok(notes.length - before < 10, 'nearly nothing moves during the fermata');
  music.hold(false);
  run(4);
  assert.equal(music.info().holding, false);
  assert.ok(notes.length - before > 30);
});

test('a stalled page rejoins instead of firing a burst', () => {
  const { ctx, music, notes, run } = rig();
  music.setState({ mood: 'crisis', intensity: 0.9 });
  run(5);
  const n = notes.length;
  ctx.currentTime += 60;
  music.tick(ctx.currentTime, 0.3);
  assert.ok(notes.length - n < 40);
  assert.ok(notes.slice(n).every((x) => x.t >= ctx.currentTime - 0.01));
});

test('every instrument has its recording on disk and a sane zone table', () => {
  for (const [name, s] of Object.entries(MANIFEST)) {
    assert.ok(existsSync(new URL(`../../assets/audio/${name}.mp3`, import.meta.url)), name);
    for (const [, start, len, a, b] of s.zones) assert.ok(start >= 0.3 && len > 0 && a <= b && b <= len && start + len <= s.dur + 0.01, name);
  }
  for (const [part, s] of Object.entries(PARTS)) for (const file of [s.p, s.f, s.low]) if (file) assert.ok(MANIFEST[file], `${part}: ${file}`);
});

test('effects: round-1 names survive and every effect is levelled', () => {
  for (const n of ['ui.hover', 'ui.click', 'ui.open', 'ui.close', 'ui.error', 'alert.minor', 'alert.major', 'alert.critical', 'decision.open', 'decision.choose', 'deploy', 'arrive', 'research.done', 'variant', 'pheic', 'milestone', 'tick', 'save', 'typewriter', 'whoosh', 'impact', 'heartbeat', 'geiger', 'radio']) assert.ok(SFX_NAMES.includes(n), n);
  const meta = { ...UI_META, ...FOLEY_META };
  for (const n of SFX_NAMES) {
    assert.ok(meta[n]?.peak <= -6, n);
    assert.ok(Number.isFinite(RAW[n]), `${n} has not been measured`);
  }
  assert.ok(AMBIENCES.includes('ops-room') && AMBIENCES.includes('space') && AMBIENCES.includes('none'));
});

test('eras resolve from years and names; the output ceiling stays below full scale', () => {
  assert.deepEqual([1854, 1918, 1957, 2003, 2031, 'radio', 'nonsense', undefined].map(eraFor), ['parlour', 'gramophone', 'radio', 'digital', 'now', 'radio', 'now', 'now']);
  for (const e of Object.values(ERAS)) for (const to of Object.values(e.swap)) assert.ok(to === null || PARTS[to] || ['wood', 'field'].includes(to), String(to));
  assert.ok(Math.max(...ceilingCurve(0.72, 0.87)) <= 0.87);
});
