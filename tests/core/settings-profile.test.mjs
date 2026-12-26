import test from 'node:test';
import assert from 'node:assert/strict';
import { createSettings, SETTINGS_KEY, DEFAULTS, resolveQuality, migrateHudPrefs } from '../../src/core/settings.js';
import { createProfile, PROFILE_KEY } from '../../src/core/profile.js';
import { safeParse, safeMerge } from '../../src/core/safejson.js';
import { createShortcuts, comboOf } from '../../src/core/shortcuts.js';
import { shim } from './helpers.mjs';

test('settings persist, validate and notify', () => {
  const backend = shim();
  const s = createSettings({ backend });
  const seen = [];
  const off = s.onChange((k, v) => seen.push([k, v]));
  assert.equal(s.get('quality'), DEFAULTS.quality);
  assert.equal(s.set('quality', 'ultra'), true);
  assert.equal(s.set('quality', 'potato'), false);
  assert.equal(s.set('volMaster', 7), false);
  assert.equal(s.set('__proto__', {}), false);
  assert.equal(s.get('toString'), undefined);
  assert.deepEqual(seen, [['quality', 'ultra']]);
  off();
  assert.equal(createSettings({ backend }).get('quality'), 'ultra');
  s.reset();
  assert.equal(createSettings({ backend }).get('quality'), DEFAULTS.quality);
});

test('damaged or partially invalid settings fall back to defaults per key', () => {
  const backend = shim();
  backend.setItem(SETTINGS_KEY, '{broken');
  assert.deepEqual(createSettings({ backend }).all(), { ...DEFAULTS });
  backend.setItem(SETTINGS_KEY, '{"_v":2,"lang":"ja","uiScale":99,"outputMode":"rave","brightness":9,"calmAudio":"yes","junk":1}');
  const s = createSettings({ backend });
  assert.equal(s.get('lang'), 'ja');
  assert.equal(s.get('uiScale'), 1);
  assert.deepEqual([s.get('outputMode'), s.get('brightness'), s.get('calmAudio')], ['cinema', 1, false]);
  assert.equal(s.get('junk'), undefined);
});

test('profile get/update/onChange', () => {
  const backend = shim();
  const p = createProfile({ backend });
  let calls = 0;
  p.onChange(() => calls++);
  p.update({ career: { xp: 5, rank: 1 } });
  p.update({ career: { xp: 9 } });
  p.update((d) => { d.unlockedScenarios = ['a']; });
  assert.equal(calls, 3);
  assert.equal(p.get('career.rank'), 1);
  assert.equal(p.get('career.xp'), 9);
  assert.equal(p.get('nope.x', 'fb'), 'fb');
  p.get().career.xp = 1000;
  assert.equal(p.get('career.xp'), 9, 'get returns copies');
  assert.deepEqual(createProfile({ backend }).get('unlockedScenarios'), ['a']);
  assert.throws(() => p.update({ fn: () => 1 }));
  assert.throws(() => p.update({ big: 'x'.repeat(1024 * 1024) }), RangeError);
  assert.equal(p.get('big'), undefined);
});

test('profile and parser refuse prototype pollution', () => {
  const backend = shim();
  backend.setItem(PROFILE_KEY, '{"__proto__":{"admin":true}}');
  assert.deepEqual(createProfile({ backend }).get(), {});
  assert.throws(() => safeParse('{"a":{"constructor":{"prototype":{}}}}'));
  assert.throws(() => safeParse('['.repeat(100) + ']'.repeat(100)), { code: 'too_deep' });
  const merged = safeMerge({}, JSON.parse('{"__proto__":{"admin":true},"ok":1}'));
  assert.deepEqual(merged, { ok: 1 });
  assert.equal({}.admin, undefined);
});

test('shortcuts: normalisation, precedence, modal blocking', () => {
  const ev = (key, o = {}) => ({ key, target: null, preventDefault() { this.defaultPrevented = true; }, ...o });
  assert.equal(comboOf(ev(' ')), 'Space');
  assert.equal(comboOf(ev('?', { shiftKey: true })), '?');
  assert.equal(comboOf(ev('s', { metaKey: true })), 'Ctrl+S');
  assert.equal(comboOf(ev('Tab', { shiftKey: true })), 'Shift+Tab');
  const sc = createShortcuts();
  const log = [];
  sc.register({ combo: 'P', handler: () => log.push('base') });
  const off = sc.register({ combo: ['P', 'Space'], handler: () => log.push('top') });
  sc.handle(ev('p')); off(); sc.handle(ev('p'));
  sc.setBlocked(() => true); sc.handle(ev('p'));
  assert.deepEqual(log, ['top', 'base']);
});

test('version 1 settings migrate: old default quality becomes automatic, explicit choices stay, no first-run check', () => {
  const load = (data) => { const backend = shim(); backend.setItem(SETTINGS_KEY, JSON.stringify(data)); return createSettings({ backend }); };
  const old = load({ lang: 'ja', quality: 'high', volMusic: 0.3 });
  assert.deepEqual([old.get('quality'), old.get('calibrated'), old.get('volMusic'), old.get('grain')], ['auto', true, 0.3, true]);
  assert.equal(load({ quality: 'low' }).get('quality'), 'low');
  assert.equal(createSettings({ backend: shim() }).get('calibrated'), false, 'a new player gets the check');
  const backend = shim(); const s = createSettings({ backend }); s.set('quality', 'high');
  const again = createSettings({ backend });
  assert.deepEqual([again.get('quality'), again.get('calibrated')], ['high', false], 'version 2 data is not migrated again');
});

test('automatic quality resolves to a real tier', () => {
  assert.equal(resolveQuality('ultra'), 'ultra');
  assert.equal(resolveQuality('auto', { hardwareConcurrency: 2 }), 'medium');
  assert.equal(resolveQuality('auto', { hardwareConcurrency: 16, deviceMemory: 8 }), 'high');
  assert.equal(resolveQuality('auto', {}), 'high');
});

test('radio and advisor switches move from the profile once', () => {
  const s = createSettings({ backend: shim() }); const p = createProfile({ backend: shim() });
  assert.equal(migrateHudPrefs(s, p), false);
  p.update({ hud: { radio: false, advisors: 'junk', other: 1 }, career: { xp: 3 } });
  assert.equal(migrateHudPrefs(s, p), true);
  assert.deepEqual([s.get('radio'), s.get('advisors')], [false, true]);
  assert.deepEqual(p.get(), { hud: { other: 1 }, career: { xp: 3 } });
  s.set('radio', true);
  assert.equal(migrateHudPrefs(s, p), false);
  assert.equal(s.get('radio'), true);
});

test('round 4 keys: eggs, pacing and cutscene frequency are validated and survive a reload', () => {
  const backend = shim(); const s = createSettings({ backend });
  assert.deepEqual([s.get('eggs'), s.get('pacing'), s.get('cineFrequency')], [true, 'standard', null]);
  for (const [k, bad] of [['eggs', 'no'], ['pacing', 'off'], ['pacing', true], ['cineFrequency', 'never']]) assert.equal(s.set(k, bad), false);
  assert.ok(s.set('eggs', false) && s.set('pacing', false) && s.set('cineFrequency', 'reduced'));
  const again = createSettings({ backend }); assert.deepEqual([again.get('eggs'), again.get('pacing'), again.get('cineFrequency')], [false, false, 'reduced']);
});
