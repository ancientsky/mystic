import test from 'node:test';
import assert from 'node:assert/strict';
import { createSettings, SETTINGS_KEY, DEFAULTS } from '../../src/core/settings.js';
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
  backend.setItem(SETTINGS_KEY, '{"lang":"ja","uiScale":99,"junk":1}');
  const s = createSettings({ backend });
  assert.equal(s.get('lang'), 'ja');
  assert.equal(s.get('uiScale'), 1);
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
