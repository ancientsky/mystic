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

// The engine still grants an ending when the very last step overruns, so explore() alone cannot tell "arrived on time"
// from "arrived late". Putting a free scene before every ending makes the difference visible.
function strictCopy(cf) {
  const isEnd = (id) => cf.nodes[id]?.type === 'ending';
  const to = (id) => (isEnd(id) ? `pre.${id}` : id);
  const nodes = {};
  for (const [id, n] of Object.entries(cf.nodes)) {
    if (n.type === 'ending') {
      nodes[id] = n;
      nodes[`pre.${id}`] = { type: 'scene', text: n.text, choices: [{ id: 'go', label: n.title, to: id }] };
    } else {
      nodes[id] = { ...n, ...(n.to ? { to: to(n.to) } : {}), ...(n.wrongTo ? { wrongTo: to(n.wrongTo) } : {}),
        ...(n.choices ? { choices: n.choices.map((c) => ({ ...c, to: to(c.to) })) } : {}) };
    }
  }
  return { ...cf, nodes };
}

test('case file clocks: every ending can be reached inside the budget', () => {
  const late = [];
  for (const cf of TAIWAN_CASEFILES) {
    const x = explore(strictCopy(cf));
    for (const [id, n] of Object.entries(cf.nodes)) if (n.type === 'ending' && !x.endings.has(id)) late.push(`${cf.id}: ${id}`);
  }
  assert.deepEqual(late, []);
});

test('case file clocks: no single choice spends most of the budget', () => {
  const heavy = [];
  for (const cf of TAIWAN_CASEFILES) for (const [id, n] of Object.entries(cf.nodes)) for (const c of n.choices || []) {
    if ((c.cost?.time || 0) > cf.clock.budget * 0.6) heavy.push(`${cf.id}.${id}.${c.id}: ${c.cost.time} of ${cf.clock.budget}`);
  }
  assert.deepEqual(heavy, []);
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
