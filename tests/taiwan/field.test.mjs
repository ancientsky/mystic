import test from 'node:test';
import assert from 'node:assert/strict';
import { TAIWAN_CASEFILES } from '../../src/data/taiwan/casefiles/index.js';
import { fieldEffects, FIELD_EFFECT_KEYS } from '../../src/data/taiwan/field.js';
import { validateEventDef } from '../../src/sim/index.js';

test('every case file ending maps to valid engine effects', () => {
  let n = 0;
  for (const cf of TAIWAN_CASEFILES) for (const node of Object.values(cf.nodes)) {
    if (node.type !== 'ending') continue;
    for (const e of node.effects ?? []) assert.ok(FIELD_EFFECT_KEYS.includes(e.key) || e.key.startsWith('flag.'), `${cf.id}: ${e.key}`);
    const effects = fieldEffects(node.effects); n++;
    const ev = { id: 'tw.field', category: 'frontline', titleKey: 'a', bodyKey: 'b', target: { kind: 'country' }, choices: [{ id: 'ok', labelKey: 'c', effects }] };
    assert.deepEqual(validateEventDef(ev).errors, [], `${cf.id} ${node.id}`);
  }
  assert.ok(n >= 24);
});
test('field effects accumulate missed contacts and late detection into one seed', () => {
  assert.deepEqual(fieldEffects([{ key: 'contactsMissed', value: 10 }, { key: 'clusterDetectionDays', value: 2 }]), [{ op: 'seed', x: 9, scope: 'target' }]);
  assert.deepEqual(fieldEffects([{ key: 'contactsMissed', value: -8 }]), []);
});
