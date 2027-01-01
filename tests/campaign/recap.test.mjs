import test from 'node:test';
import assert from 'node:assert/strict';
import { storyNodes } from '../../src/campaign/recap.js';
import '../../src/campaign/strings.js';
import { setLang, hasKey, t } from '../../src/i18n/index.js';

const axes = [{ id: 'route', name: 'Route', truth: 'air', options: [{ id: 'air', name: 'Air' }, { id: 'hand', name: 'Hand' }], lean: { option: 'hand', chips: 6 } }, { id: 'source', name: 'Source', truth: 'bat', options: [{ id: 'bat', name: 'Bat' }, { id: 'pig', name: 'Pig' }], lean: { option: 'pig', chips: 5 } }];
const ev = (id, act, supports) => ({ id, act, grade: 'B2', title: id, text: id, supports });
const found = [ev('e1', 1, { route: { air: 2 } }), ev('e2', 2, { route: { hand: 1 } }), ev('e3', 4, { route: { air: 2 } })]; const missed = [ev('m1', 2, { source: { bat: 2 } })];
const rules = { credRight: { act2: 12 }, credWrong: { act2: -12, act3: -16 } };

test('two ways through the same case tell two different stories, from the run\'s own record', () => {
  const a = storyNodes({ axes, commits: { route: { option: 'air', act: 2 } }, found, missed, rules, speakers: ['x', 'y', 'z'] }); const b = storyNodes({ axes, commits: { route: { option: 'hand', act: 3 } }, found, missed, rules, speakers: ['x', 'y', 'z'] });
  assert.deepEqual([a[0].verdict, a[0].cred, a[0].before.map((e) => e.id), a[0].against.map((e) => e.id)], ['right', 12, ['e1'], ['e2']], 'evidence found after the decision is not held against it');
  assert.deepEqual([b[0].verdict, b[0].cred, b[0].before.map((e) => e.id), b[0].line], ['wrong', -16, ['e2'], 'campaign.recap.say.against.1']);
  assert.deepEqual([a[1].verdict, a[1].act, a[1].cred, a[1].missed.map((e) => e.id)], ['open', null, null, ['m1']]); assert.notDeepEqual(a[0], b[0]);
});
test('every answer a colleague can give is written in three languages', () => {
  for (const k of ['early', 'late', 'against', 'thin', 'unsaid', 'open']) for (const n of [1, 2]) for (const l of ['zh-TW', 'en', 'ja']) { setLang(l); const key = `campaign.recap.say.${k}.${n}`; assert.ok(hasKey(key) && t(key) !== key, `${l} ${key}`); }
});
