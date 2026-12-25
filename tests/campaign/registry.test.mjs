// Campaign registry, lazy strings and the campaign block of a save (docs/CAMPAIGN_API.md §1, §7, §8).
import test from 'node:test';
import assert from 'node:assert/strict';
import { registerCampaign, getCampaign, listCampaigns, clearCampaigns } from '../../src/campaign/registry.js';
import { CAMPAIGN_STRING_KEYS } from '../../src/campaign/strings.js';
import { addStrings, hasKey, t, setLang, getLang } from '../../src/i18n/index.js';
import { packSave, unpackSave, cleanCampaign, plainJson, MAX_CAMPAIGN_CHARS } from '../../src/game/save.js';
import * as sim from '../../src/sim/index.js';
import { makeSyntheticWorld } from '../sim/fixture.mjs';

test('registry: ids are validated, ready needs a factory, re-registering replaces', async () => {
  const { loadCampaigns } = await import('../../src/campaign/index.js'); await loadCampaigns();
  const ids = listCampaigns().map((c) => c.id);
  for (const id of ['global', 'unknown', 'phantom', 'taiwan', 'history']) assert.ok(ids.includes(id), `built-in ${id}`);
  assert.deepEqual(ids, [...ids].sort((a, b) => getCampaign(a).order - getCampaign(b).order), 'listed in order');
  assert.throws(() => registerCampaign({ id: 'Bad Id', status: 'coming' }));
  assert.throws(() => registerCampaign({ id: '__proto__', status: 'coming' }));
  assert.equal(registerCampaign({ id: 'zz-test', status: 'ready' }).status, 'coming', 'ready without a factory stays "coming"');
  registerCampaign({ id: 'zz-test', status: 'coming', order: 999 });
  assert.equal(getCampaign('zz-test').status, 'coming'); assert.equal(getCampaign('zz-test').titleKey, 'campaign.zz-test.title');
  registerCampaign({ id: 'zz-test', status: 'ready', order: 999, create: async () => ({ id: 'zz-test' }) });
  assert.equal(getCampaign('zz-test').status, 'ready');
  assert.equal(listCampaigns().filter((c) => c.id === 'zz-test').length, 1);
  assert.equal(typeof clearCampaigns, 'function');
});

test('every campaign card has its strings in all three languages', async () => {
  const { loadCampaigns } = await import('../../src/campaign/index.js'); await loadCampaigns();
  const before = getLang();
  for (const lang of ['zh-TW', 'en', 'ja']) {
    setLang(lang);
    for (const c of listCampaigns().filter((x) => x.id !== 'zz-test')) for (const key of [c.titleKey, c.taglineKey, c.descKey, c.metaKey].filter(Boolean)) {
      assert.ok(hasKey(key), `${key}`); const s = t(key); assert.ok(typeof s === 'string' && s.length > 0 && s !== key, `${lang} ${key}`);
    }
    for (const key of CAMPAIGN_STRING_KEYS) { const s = t(key); assert.ok(s && s !== key, `${lang} ${key}`); }
  }
  setLang(before);
});

test('addStrings never overwrites a shipped key and refuses bad input', () => {
  const shipped = 'ui.menu.newGame'; const had = hasKey(shipped) ? t(shipped) : null;
  const r = addStrings('en', { [shipped]: 'HACKED', 'campaign.test.x': 'x', 'campaign.test.bad': 5, ['k'.repeat(200)]: 'long' });
  if (had !== null) { assert.equal(t(shipped), had); assert.ok(r.refused >= 3); }
  assert.equal(addStrings('xx', { a: 'b' }).added, 0);
  assert.equal(addStrings('en', null).added, 0);
  const o = JSON.parse('{"__proto__":"polluted"}'); addStrings('en', o); assert.equal({}.polluted, undefined); assert.notEqual(Object.prototype.toString(), 'polluted');
});

test('save: the campaign block is validated, size-limited and free of prototype keys', () => {
  const world = makeSyntheticWorld(); const state = sim.createGame(world, { seed: 'c', scenarioId: 'sarsx', difficulty: 'officer', doctrine: 'geneva' });
  const base = { simText: sim.serialize(state), config: { seed: 'c', scenarioId: 'sarsx', difficulty: 'officer' }, ui: {}, log: [], playSeconds: 1 };
  const good = { id: 'unknown', options: { mode: 'global' }, state: { v: 1, runner: { a: [1, 2, { b: 'c' }] } }, marks: { 'cf:x': { node: 'n1' } }, hourOffset: 4.2 };
  const back = unpackSave(packSave({ ...base, campaign: good }));
  assert.deepEqual(back.campaign, good);
  assert.equal(unpackSave(packSave(base)).campaign ?? null, null, 'ordinary saves have no campaign block');
  // forbidden keys anywhere in the tree
  for (const evil of ['{"id":"unknown","state":{"__proto__":{"x":1}}}', '{"id":"unknown","state":{"a":{"constructor":{"prototype":{"x":1}}}}}', '{"id":"unknown","marks":{"prototype":1}}', '{"id":"../x"}', '{"id":"unknown","state":"str"}']) {
    const c = cleanCampaign(JSON.parse(evil)); if (c) { assert.ok(!JSON.stringify(c).includes('__proto__')); assert.ok(!/"(constructor|prototype)"/.test(JSON.stringify(c))); }
    assert.equal({}.x, undefined);
  }
  assert.equal(cleanCampaign(JSON.parse('{"id":"unknown","state":{"__proto__":{"x":1}}}')), null);
  assert.throws(() => plainJson(JSON.parse('{"a":{"__proto__":{"x":1}}}')));
  assert.throws(() => plainJson({ a: new Date() }));
  let deep = {}; const root = deep; for (let i = 0; i < 60; i++) { deep.n = {}; deep = deep.n; } assert.throws(() => plainJson(root));
  assert.equal(cleanCampaign({ id: 'unknown', state: { big: 'x'.repeat(MAX_CAMPAIGN_CHARS + 10) } }), null, 'too large');
  // a save whose campaign block is present but invalid is rejected, never loaded as a plain game
  const packed = packSave({ ...base, campaign: good }); const text = typeof packed === 'string' ? packed : JSON.stringify(packed);
  const broken = text.replace('"id":"unknown"', '"id":"UN KNOWN"');
  if (broken !== text) assert.throws(() => unpackSave(typeof packed === 'string' ? broken : JSON.parse(broken)));
});
