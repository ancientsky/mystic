// The fact-check table: well-formed, honest about sources, and pointing at content that exists.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FACTCHECK, PRACTITIONER_REVIEW, factcheckCounts, factsFor } from '../../src/data/taiwan/factcheck.js';
import { ALL_TAIWAN_EVENTS } from '../../src/data/taiwan/events-all.js';
import { TAIWAN_SCENARIOS } from '../../src/data/taiwan/scenarios-draft.js';
import { ECOMMERCE_SCENARIOS } from '../../src/data/taiwan/scenarios-ecommerce.js';
import { TAIWAN_CASEFILES } from '../../src/data/taiwan/casefiles/index.js';
import { TAIWAN_ACTIONS } from '../../src/data/taiwan/actions-draft.js';
import { INSTITUTIONS } from '../../src/data/taiwan/institutions.js';

const ids = new Set([
  'data.counties',
  ...[...ALL_TAIWAN_EVENTS, ...TAIWAN_SCENARIOS, ...ECOMMERCE_SCENARIOS, ...TAIWAN_CASEFILES, ...TAIWAN_ACTIONS, ...INSTITUTIONS].map((x) => x.id),
]);

test('factcheck: every entry is well-formed and points at real content', () => {
  const seen = new Set();
  for (const f of FACTCHECK) {
    const key = `${f.where.join()}|${f.claim}`;
    assert.ok(!seen.has(key), `duplicate: ${key}`); seen.add(key);
    assert.ok(['verified', 'secondary', 'unverified'].includes(f.status), key);
    assert.match(f.checked, /^\d{4}-\d\d-\d\d$/);
    if (f.status === 'unverified') { assert.equal(f.source, null, key); assert.ok(f.note, key); }
    else assert.ok(new URL(f.source).protocol === 'https:', key);
    for (const w of f.where) assert.ok(ids.has(w), `unknown content id ${w}`);
  }
  for (const p of PRACTITIONER_REVIEW) for (const w of p.where) assert.ok(ids.has(w), `unknown content id ${w}`);
  assert.ok(factsFor('tw.f2_st_tb_flight').length >= 2);
});

test('factcheck: the counts in the bible match the table', () => {
  const n = factcheckCounts();
  const bible = readFileSync(new URL('../../docs/TAIWAN_BIBLE.md', import.meta.url), 'utf8');
  assert.ok(bible.includes(`${FACTCHECK.length} claims: ${n.verified} verified, ${n.secondary} secondary, ${n.unverified} unverified`), JSON.stringify(n));
});
