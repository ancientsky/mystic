// The fact-check table: well-formed, honest about sources, and pointing at content that exists.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FACTCHECK, FACT_STATUSES, OPENED_HOSTS, PRACTITIONER_REVIEW, factcheckCounts, factsFor } from '../../src/data/taiwan/factcheck.js';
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
    assert.ok(FACT_STATUSES.includes(f.status), key);
    assert.match(f.checked, /^\d{4}-\d\d-\d\d$/);
    if (f.status === 'unverified') { assert.equal(f.source, null, key); assert.ok(f.note, key); }
    else assert.ok(new URL(f.source).protocol === 'https:', key);
    for (const w of f.where) assert.ok(ids.has(w), `unknown content id ${w}`);
  }
  for (const p of PRACTITIONER_REVIEW) for (const w of p.where) assert.ok(ids.has(w), `unknown content id ${w}`);
  assert.ok(factsFor('tw.f2_st_tb_flight').length >= 2);
});

test('factcheck: statuses are the four agreed values, and each sourced entry says what the page says', () => {
  assert.deepEqual(FACT_STATUSES, ['verified-original', 'verified-extract', 'secondary', 'unverified']);
  for (const f of FACTCHECK) {
    if (f.status === 'unverified') { assert.equal(f.ref + f.says, '', f.claim); continue; }
    assert.ok(f.ref, `no article or page title: ${f.claim}`);
    const words = f.says.split(/\s+/).filter(Boolean).length;
    assert.ok(words > 0 && words <= 25, `${words} words: ${f.claim}`);
  }
});

test('factcheck: an entry is only "original" on a host whose pages were opened', () => {
  for (const f of FACTCHECK.filter((e) => e.status === 'verified-original')) {
    const url = new URL(f.source);
    assert.ok(OPENED_HOSTS.includes(url.hostname), `${url.hostname}: ${f.claim}`);
    assert.ok(!/^\/uploads\//i.test(url.pathname), `uploads were not reachable: ${f.claim}`);
    if (url.hostname === 'law.moj.gov.tw') assert.match(f.ref, /Art\. \d+/, `statute without an article: ${f.claim}`);
  }
  assert.ok(factcheckCounts()['verified-original'] >= 60);
});

test('factcheck: the counts in the bible match the table', () => {
  const n = factcheckCounts();
  const bible = readFileSync(new URL('../../docs/TAIWAN_BIBLE.md', import.meta.url), 'utf8');
  const line = `${FACTCHECK.length} claims: ${FACT_STATUSES.map((k) => `${n[k]} ${k}`).join(', ')}`;
  assert.ok(bible.includes(line), line);
});
