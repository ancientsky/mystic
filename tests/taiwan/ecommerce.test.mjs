import test from 'node:test';
import assert from 'node:assert/strict';
import { ECOMMERCE_EVENTS, ECOMMERCE_BY_FAMILY } from '../../src/data/taiwan/events-ecommerce/index.js';
import { ECOMMERCE_SCENARIOS } from '../../src/data/taiwan/scenarios-ecommerce.js';
import { FIELD_EVENTS, FIELD_BY_TYPE } from '../../src/data/taiwan/events-field/index.js';
import { ALL_TAIWAN_EVENTS } from '../../src/data/taiwan/events-all.js';
import { TAIWAN_CASEFILES } from '../../src/data/taiwan/casefiles/index.js';
import { PHASES, TW_METERS } from '../../src/data/taiwan/dsl.js';
import { SCENARIOS } from '../../src/sim/scenarios.js';
import { checkText, validateCaseFiles } from '../../src/data/history/validate.js';

const LANGS = ['zh', 'en', 'ja'];
const strings = (ev) => [ev.title, ev.body, ...ev.choices.flatMap((c) => [c.label, c.hint])].filter(Boolean);

test('field pack: sixty events or more, every kind of investigation', () => {
  assert.ok(FIELD_EVENTS.length >= 60, `only ${FIELD_EVENTS.length}`);
  for (const key of ['closed-setting', 'food-and-water', 'vector-and-vpd', 'stigma-and-zoonoses', 'healthcare-and-border', 'mobile-settings']) {
    assert.ok(FIELD_BY_TYPE[key]?.length >= 8, `${key}: ${FIELD_BY_TYPE[key]?.length}`);
  }
  for (const ev of FIELD_EVENTS) assert.ok(ev.pov, `${ev.id}: no point of view`);
});

test('cross-border commerce: three families, each a chain of ten or more', () => {
  assert.deepEqual(Object.keys(ECOMMERCE_BY_FAMILY), ['pets', 'injectables', 'meat']);
  for (const [family, list] of Object.entries(ECOMMERCE_BY_FAMILY)) {
    assert.ok(list.length >= 10, `${family}: ${list.length}`);
    const ids = new Set(list.map((e) => e.id));
    const reached = new Set([list[0].id]);
    for (let grew = true; grew;) {
      grew = false;
      for (const ev of list) {
        if (!reached.has(ev.id)) continue;
        for (const c of ev.choices) {
          const next = c.followUp?.id;
          if (next && ids.has(next) && !reached.has(next)) { reached.add(next); grew = true; }
        }
      }
    }
    assert.equal(reached.size, list.length, `${family}: ${[...ids].filter((i) => !reached.has(i))} unreachable from the head`);
  }
});

test('cross-border commerce: the platform stays generic and unnamed', () => {
  const named = /taobao|淘寶|alibaba|阿里巴巴|amazon|亞馬遜|shopee|蝦皮|ebay|temu|pinduoduo|拼多多|アマゾン/i;
  const bad = [];
  for (const ev of [...ECOMMERCE_EVENTS, ...FIELD_EVENTS]) {
    for (const s of strings(ev)) for (const l of LANGS) if (named.test(s[l] ?? '')) bad.push(`${ev.id}.${l}`);
  }
  for (const sc of ECOMMERCE_SCENARIOS) {
    for (const s of [sc.title, sc.tagline, sc.briefing, sc.history.title, sc.history.text]) {
      for (const l of LANGS) if (named.test(s[l] ?? '')) bad.push(`${sc.id}.${l}`);
    }
  }
  assert.deepEqual(bad, []);
});

test('cross-border commerce: the animal disease is never said to infect people', () => {
  // African swine fever and its kin belong to the parallel agricultural emergency, never to the human one.
  const asf = /非洲豬瘟|african swine fever|アフリカ豚熱/i;
  const human = /感染人|人に感染|infects? (?:people|humans)|人傳人/i;
  for (const sc of ECOMMERCE_SCENARIOS) {
    for (const l of LANGS) {
      const t = `${sc.briefing[l]}\n${sc.history.text[l]}`;
      if (!asf.test(t)) continue;
      for (const line of t.split('\n')) {
        if (asf.test(line) && human.test(line)) {
          assert.match(line, /不會感染人|не|does not infect|人には感染しません|人には感染しない/, `${sc.id}.${l}: ${line.slice(0, 60)}`);
        }
      }
    }
  }
});

test('cross-border commerce scenarios: shape, start conditions, objectives', () => {
  assert.equal(ECOMMERCE_SCENARIOS.length, 3);
  const flags = new Set();
  for (const ev of ECOMMERCE_EVENTS) for (const c of ev.choices) for (const f of [c.sets ?? []].flat()) flags.add(f);
  for (const sc of ECOMMERCE_SCENARIOS) {
    assert.match(sc.id, /^tw\.sc\./);
    assert.ok(Object.values(SCENARIOS).some((s) => s.id === sc.simScenario), `${sc.id}: unknown sim scenario ${sc.simScenario}`);
    assert.ok(PHASES.some((p) => p.id === sc.start.phase), `${sc.id}: phase`);
    assert.ok(/^20\d\d-\d\d-\d\d$/.test(sc.start.iso), `${sc.id}: iso`);
    for (const m of Object.keys(sc.start.meters ?? {})) assert.ok(TW_METERS.some((x) => x.id === m), `${sc.id}: meter ${m}`);
    assert.ok(sc.start.seeds.length, `${sc.id}: no seeds`);
    assert.equal(sc.objectives.length, 3);
    for (const o of sc.objectives) {
      for (const l of LANGS) assert.ok(o.text[l], `${sc.id}/${o.id}: ${l}`);
      const flag = o.when.startsWith('f.') ? o.when.slice(2) : null;
      if (flag) assert.ok(flags.has(flag), `${sc.id}/${o.id}: no event sets ${flag}`);
    }
    assert.ok(ECOMMERCE_EVENTS.some((e) => e.id === `tw.${sc.chain}`), `${sc.id}: chain head ${sc.chain}`);
    assert.ok(sc.history.sources.length >= 3, `${sc.id}: sources`);
    for (const id of sc.caseFiles) assert.ok(TAIWAN_CASEFILES.some((cf) => cf.id === id), `${sc.id}: case file ${id}`);
  }
});

test('cross-border commerce: text is trilingual, no 臺, and in the full event list', () => {
  const errs = [];
  for (const ev of ECOMMERCE_EVENTS) {
    for (const s of strings(ev)) { checkText(s, ev.id, errs); if (s.zh?.includes('臺')) errs.push(`${ev.id}: 臺`); }
    assert.ok(ALL_TAIWAN_EVENTS.includes(ev), `${ev.id} missing from ALL_TAIWAN_EVENTS`);
  }
  for (const sc of ECOMMERCE_SCENARIOS) {
    for (const s of [sc.title, sc.tagline, sc.briefing, sc.history.title, sc.history.text, ...sc.objectives.map((o) => o.text)]) {
      checkText(s, sc.id, errs);
      if (s.zh?.includes('臺')) errs.push(`${sc.id}: 臺`);
    }
  }
  assert.deepEqual(errs, []);
});

test('cross-border commerce case files: one per scenario, and valid', () => {
  const ids = ECOMMERCE_SCENARIOS.map((s) => s.caseFiles[0]);          // the scenario's own chapter comes first
  assert.equal(ids.length, 3);
  const files = TAIWAN_CASEFILES.filter((cf) => ids.includes(cf.id));
  assert.equal(files.length, 3);
  assert.deepEqual(validateCaseFiles(files, { minNodes: 15, maxNodes: 30, minEndings: 3 }), []);
  for (const cf of files) {
    assert.ok(cf.tags.includes('ecommerce'), `${cf.id}: tags`);
    assert.ok(cf.nodes['e.timeout'], `${cf.id}: no timeout ending`);
  }
});
