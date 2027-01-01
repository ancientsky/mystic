import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { fillSlots } from '../../src/core/plural.js';
import { setLang, t } from '../../src/i18n/index.js';
import { createSettings } from '../../src/core/settings.js';

test('English counts: one form for exactly one, the other for everything else', () => {
  const s = '{n} {n|day|days} left'; const f = (n) => fillSlots(s, { n });
  assert.deepEqual([0, 1, 2, 1.5, '1', '1.0', '1,001', '1.2K', '—'].map(f), ['0 days left', '1 day left', '2 days left', '1.5 days left', '1 day left', '1.0 day left', '1,001 days left', '1.2K days left', '— days left']);
  assert.equal(fillSlots('{n|is|are} {m}', {}), '{n|is|are} {m}', 'a slot without a value stays visible'); assert.equal(fillSlots('{toString}', {}), '{toString}');
});

test('the texts use it: one day, one country, one team; Chinese and Japanese are unchanged', async () => {
  const was = (await import('../../src/i18n/index.js')).getLang(); setLang('en');
  assert.match(t('hud.obj.daysLeft', { n: 1 }), /^1 day left$/); assert.match(t('sim.adv.pheic', { n: 1 }), /^1 country is affected/); assert.match(t('sim.adv.idle_teams', { n: 1 }), /^1 team is sitting/); assert.match(t('sim.adv.idle_teams', { n: 3 }), /^3 teams are sitting/);
  setLang(was);
  for (const l of ['zh-TW', 'en', 'ja']) for (const f of readdirSync(new URL(`../../src/i18n/locales/${l}/`, import.meta.url))) for (const [k, s] of Object.entries((await import(`../../src/i18n/locales/${l}/${f}`)).default)) {
    for (const [, name] of s.matchAll(/\{(\w+)\|/g)) assert.ok(s.includes(`{${name}}`), `${l} ${k}: counts something it never shows`);
    if (l !== 'en') assert.ok(!/\{\w+\|/.test(s), `${l} ${k}`);
  }
});

test('ambience has its own volume, and saved settings keep the loudness they had', () => {
  const open = (o) => createSettings({ backend: { getItem: () => (o ? JSON.stringify(o) : null), setItem() {} } }).get('volAmbience');
  assert.equal(open(null), 0.8); assert.equal(open({ _v: 2, volSfx: 0.5, volAmbience: 0.6 }), 0.3); assert.equal(open({ _v: 2, volSfx: 0 }), 0); assert.equal(open({ _v: 2, volMusic: 0.2 }), 0.8); assert.equal(open({ _v: 3, volSfx: 0, volAmbience: 1 }), 1);
});
