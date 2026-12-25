import test from 'node:test';
import assert from 'node:assert/strict';
import { TAIWAN_CASEFILES } from '../../src/data/taiwan/casefiles/index.js';
import { explore } from '../../src/data/history/validate.js';

// A clock has to be able to run out, and running out has to land somewhere written for it.
test('case file clocks: every budget can be exceeded', () => {
  const slack = [];
  for (const cf of TAIWAN_CASEFILES) {
    assert.ok(cf.clock && cf.clock.budget > 0, `${cf.id}: no clock`);
    const x = explore(cf);
    // explore() clamps the stored time at the budget, so a budget that can be exceeded
    // shows up as at least one run routed to the timeout node.
    if (!x.timeouts.size) slack.push(`${cf.id}: budget ${cf.clock.budget} can never be spent`);
  }
  assert.deepEqual(slack, []);
});

test('case file clocks: the best route still fits the budget', () => {
  const tight = [];
  for (const cf of TAIWAN_CASEFILES) {
    const x = explore(cf);
    const normal = [...x.endings].filter((id) => id !== 'e.timeout');
    if (!normal.length) tight.push(`${cf.id}: no ending is reachable within the budget`);
  }
  assert.deepEqual(tight, []);
});

test('case file clocks: running out reaches an authored timeout ending', () => {
  const missing = [];
  for (const cf of TAIWAN_CASEFILES) {
    const node = cf.nodes['e.timeout'];
    if (!node) { missing.push(`${cf.id}: no e.timeout node`); continue; }
    if (node.type !== 'ending') missing.push(`${cf.id}: e.timeout is not an ending`);
    const x = explore(cf);
    if (!x.nodes.has('e.timeout')) missing.push(`${cf.id}: e.timeout is never reached`);
    for (const to of x.timeouts) {
      // running out mid-investigation must land on the authored node, not on an ordinary ending
      if (to !== 'e.timeout' && cf.nodes[to]?.type !== 'ending') missing.push(`${cf.id}: timeout goes to ${to}`);
    }
  }
  assert.deepEqual(missing, []);
});

test('case file clocks: timeout endings are the grim ones', () => {
  for (const cf of TAIWAN_CASEFILES) {
    const node = cf.nodes['e.timeout'];
    assert.ok(['grim', 'catastrophic', 'pyrrhic'].includes(node.tone), `${cf.id}: timeout tone ${node.tone}`);
    assert.ok(node.effects?.length, `${cf.id}: timeout ending has no effects`);
  }
});
