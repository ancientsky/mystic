import test from 'node:test';
import assert from 'node:assert/strict';
import { FIELD2_EVENTS, FIELD2_BY_THEME } from '../../src/data/taiwan/events-field2/index.js';
import { ALL_TAIWAN_EVENTS } from '../../src/data/taiwan/events-all.js';
import { TAIWAN_CASEFILES } from '../../src/data/taiwan/casefiles/index.js';
import { ECOMMERCE_EVENTS } from '../../src/data/taiwan/events-ecommerce/index.js';
import { REGION_CAST } from '../../src/data/taiwan/events-regional/cast.js';
import { toEventDefs } from '../../src/data/taiwan/adapter.js';
import { validateCaseFile } from '../../src/data/history/validate.js';

const NEW_CASES = TAIWAN_CASEFILES.filter((c) => c.tags.includes('field-craft-2'));

// Notifiable diseases and conditions, matched on the Chinese text and the tags of events and Case Files.
const CONDITIONS = {
  typhoid: /傷寒(?!）)/, paratyphoid: /副傷寒/, shigellosis: /桿菌性痢疾/, amoebiasis: /阿米巴/, cholera: /霍亂/, hepatitisA: /A ?型肝炎|A 肝/,
  hepatitisB: /B ?型肝炎|B 肝/, hepatitisC: /C ?型肝炎|C 肝/, hepatitisE: /E ?型肝炎|E 肝/, legionellosis: /退伍軍人/, listeriosis: /李斯特/,
  hib: /嗜血桿菌/, meningococcal: /流腦|腦膜炎雙球菌|雙球菌/, japaneseEncephalitis: /日本腦炎/, hantavirus: /漢他/, plague: /鼠疫/, anthrax: /炭疽|anthrax/,
  smallpoxAlert: /天花/, botulism: /肉毒/, cjd: /庫賈氏/, tetanus: /破傷風/, congenitalRubella: /德國麻疹/, polioAfp: /小兒麻痺|無力肢體/, rabies: /狂犬病/,
  brucellosis: /布氏桿菌|布氏/, melioidosis: /類鼻疽/, leptospirosis: /鉤端/, zika: /茲卡/, chikungunya: /屈公/, dengue: /登革/, malaria: /瘧/, yellowFever: /黃熱/,
  strongyloidiasis: /糞小桿/, leprosy: /漢生/, tuberculosis: /結核/, mdrTb: /多重抗藥|MDR/, latentTb: /潛伏結核/, hiv: /HIV|愛滋/, syphilis: /梅毒/, gonorrhoea: /淋病|淋球菌/,
  mpox: /M ?痘/, varicella: /水痘/, scabies: /疥/, norovirus: /諾羅/, enterovirus: /腸病毒/, measles: /麻疹/, pertussis: /百日咳/, diphtheria: /白喉/, mumps: /腮腺炎/,
  pneumococcal: /肺炎鏈球菌/, influenza: /流感/, scrubTyphus: /恙蟲/, murineTyphus: /斑疹傷寒/, toxoplasmosis: /弓形蟲/, sfts: /血小板減少/, candidaAuris: /耳念珠菌/, rsv: /融合病毒/,
};
const evText = (e) => [e.title.zh, e.body.zh, (e.tags || []).join(' '), ...e.choices.flatMap((c) => [c.label.zh, c.hint.zh])].join('\n');

test('second field pack: ninety events or more in ten themes, each from a point of view', () => {
  assert.ok(FIELD2_EVENTS.length >= 90, `only ${FIELD2_EVENTS.length}`);
  assert.equal(Object.keys(FIELD2_BY_THEME).length, 10);
  for (const [k, list] of Object.entries(FIELD2_BY_THEME)) assert.ok(list.length >= 5, `${k}: ${list.length}`);
  const all = new Set(ALL_TAIWAN_EVENTS.map((e) => e.id));
  for (const e of FIELD2_EVENTS) { assert.ok(all.has(e.id), `${e.id}: not in ALL_TAIWAN_EVENTS`); assert.ok(e.pov, `${e.id}: no point of view`); }
});

test('second field pack: all six points of view, and the thin ones thickened', () => {
  const n = {};
  for (const e of FIELD2_EVENTS) n[e.pov] = (n[e.pov] || 0) + 1;
  for (const role of ['investigator', 'epi_physician', 'quarantine_officer', 'centre_director', 'bureau_chief', 'health_nurse']) assert.ok(n[role] >= 2, `${role}: ${n[role]}`);
  assert.ok(n.health_nurse >= 12, `health_nurse: ${n.health_nurse}`);
  assert.ok(n.bureau_chief >= 6, `bureau_chief: ${n.bureau_chief}`);
});

test('second field pack: cast ids exist', () => {
  const known = new Set(REGION_CAST.map((c) => c.id)), bad = [];
  for (const e of FIELD2_EVENTS) for (const id of e.cast || []) if (!known.has(id)) bad.push(`${e.id}: ${id}`);
  assert.deepEqual(bad, []);
});

test('second field pack: small early choices return much later', () => {
  const far = FIELD2_EVENTS.flatMap((e) => e.choices).filter((c) => c.followUp && c.followUp.delay >= 55);
  assert.ok(far.length >= 6, `only ${far.length} long follow-ups`);
  const sets = new Set(FIELD2_EVENTS.flatMap((e) => e.choices.flatMap((c) => c.sets)));
  for (const e of FIELD2_BY_THEME['long-returns']) {
    const flags = [...JSON.stringify(e.trigger.conditions).matchAll(/tw\.f\.(\w+)/g)].map((m) => m[1]);
    assert.ok(flags.length && flags.every((f) => sets.has(f)), `${e.id}: ${flags}`);
  }
});

test('second field pack: compiles for the engine with every string present', () => {
  const { defs, locales } = toEventDefs(FIELD2_EVENTS, { posting: 'tw_south' });
  assert.equal(defs.length, FIELD2_EVENTS.length);
  for (const d of defs) for (const l of ['zh-TW', 'en', 'ja']) assert.ok(locales[l][d.titleKey], `${d.id} ${l}`);
});

test('eight new Case Files, valid, with varied structures and a long enough path', () => {
  assert.ok(NEW_CASES.length >= 8, `only ${NEW_CASES.length}`);
  assert.ok(new Set(NEW_CASES.map((c) => c.structure)).size >= 6);
  for (const c of NEW_CASES) {
    assert.deepEqual(validateCaseFile(c, { minNodes: 15, maxNodes: 30, minEndings: 3 }), []);
    assert.ok(c.nodes['e.timeout'], `${c.id}: no timeout ending`);
    assert.ok(c.debrief.sources.length >= 3 && c.debrief.lessons.length >= 3, c.id);
  }
});

test('the whole Taiwan corpus touches at least forty distinct diseases and conditions', () => {
  const texts = [...ALL_TAIWAN_EVENTS.map(evText), ...TAIWAN_CASEFILES.map((c) => JSON.stringify(c))];
  const missing = Object.entries(CONDITIONS).filter(([, re]) => !texts.some((t) => re.test(t))).map(([k]) => k);
  assert.ok(Object.keys(CONDITIONS).length - missing.length >= 40);
  assert.deepEqual(missing, [], 'conditions with no content');
});

test('no marketplace or social platform is blamed by name, in events or Case Files', () => {
  const named = /taobao|淘寶|alibaba|阿里巴巴|amazon|亞馬遜|shopee|蝦皮|ebay|temu|pinduoduo|拼多多|アマゾン/i, bad = [];
  for (const x of [...FIELD2_EVENTS, ...ECOMMERCE_EVENTS, ...TAIWAN_CASEFILES]) if (named.test(JSON.stringify(x))) bad.push(x.id);
  assert.deepEqual(bad, []);
});

test('the corpus writes 台, never the variant form', () => {
  const bad = [...ALL_TAIWAN_EVENTS, ...TAIWAN_CASEFILES].filter((x) => JSON.stringify(x).includes('\u81FA')).map((x) => x.id);
  assert.deepEqual(bad, []);
});
