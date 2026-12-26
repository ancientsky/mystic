// The pack that lets Taiwan remember what happened abroad (src/data/taiwan/events-abroad).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as sim from '../../src/sim/index.js';
import { ABROAD_BY_SCENARIO, ABROAD_SHARED, ABROAD_LIGHT, ABROAD_EVENTS } from '../../src/data/taiwan/events-abroad/index.js';
import { ALL_TAIWAN_EVENTS, TW_LIGHT_EVENTS } from '../../src/data/taiwan/events-all.js';
import { toEventDefs } from '../../src/data/taiwan/adapter.js';
import { checkText } from '../../src/data/history/validate.js';
import { loadAll } from '../../src/data/abroad/index.js';
import { taiwanWorld, taiwanConfig, playNational } from '../sim/natbot.mjs';

const PACK = [...ABROAD_EVENTS, ...ABROAD_LIGHT];
const scenarios = (await loadAll()).flatMap((c) => c.scenarios);
const markerOf = (id) => `tw.f.ab_${id.replace(/^ab\.(sc\.)?/, '').replace('.', '_')}`;
const texts = (e) => [e.title, e.body, ...e.choices.flatMap((c) => [c.label, c.hint])];
const flagsOf = (e) => JSON.stringify(e.trigger.conditions);

test('every scenario has its own four to six situations, gated on its marker', () => {
  assert.deepEqual(Object.keys(ABROAD_BY_SCENARIO).sort(), scenarios.map((s) => s.id).sort());
  const have = new Set(ALL_TAIWAN_EVENTS.map((e) => e.id));
  for (const [id, list] of Object.entries(ABROAD_BY_SCENARIO)) {
    const n = list.filter((e) => !e.id.endsWith('_alt')).length;
    assert.ok(n >= 4 && n <= 6, `${id}: ${n}`);
    assert.ok(list.filter((e) => e.id.endsWith('_alt')).length >= 2, `${id}: at least two depend on what was done abroad`);
    for (const e of list) assert.deepEqual(e.trigger.conditions[0], { flag: markerOf(id) }, e.id);
  }
  for (const e of [...ABROAD_SHARED, ...ABROAD_LIGHT]) assert.ok(e.trigger.conditions.some((c) => c.flag === 'ho.active'), e.id);
  assert.ok(ABROAD_LIGHT.length >= 10 && ABROAD_LIGHT.length <= 15);
  for (const e of ABROAD_EVENTS) assert.ok(have.has(e.id), e.id);
  for (const e of ABROAD_LIGHT) assert.ok(have.has(e.id) && TW_LIGHT_EVENTS.includes(e), e.id);
  assert.equal(have.size, ALL_TAIWAN_EVENTS.length);
});

test('every flag listed in ABROAD_INTEGRATION.md §0 is read by an event', () => {
  const doc = readFileSync(new URL('../../docs/ABROAD_INTEGRATION.md', import.meta.url), 'utf8').split(/^## /m).find((x) => x.startsWith('0 '));
  const listed = [...new Set([...doc.matchAll(/`(tw\.f\.ab_[a-z0-9_]+)`/g)].map((m) => m[1]))], text = JSON.stringify(PACK);
  assert.ok(listed.length >= 50, `${listed.length} flags`);
  assert.deepEqual(listed.filter((f) => !text.includes(`"${f}"`)), []);
  // and nothing reads a flag that nobody hands over
  const known = new Set(listed);
  for (const m of text.matchAll(/"(tw\.f\.ab_[a-z0-9_]+)"/g)) assert.ok(known.has(m[1]), m[1]);
});

test('story flags read through ho.* are really set abroad', async () => {
  const src = new Set();
  for (const s of scenarios) { const b = s.build(); for (const m of JSON.stringify([b.events, s.cases]).matchAll(/"(ab\.f\.[a-z0-9_.]+)"/g)) src.add(m[1]); }
  const used = [...new Set([...JSON.stringify(PACK).matchAll(/"ho\.(ab\.f\.[a-z0-9_.]+)"/g)].map((m) => m[1]))];
  assert.ok(used.length >= 12);
  assert.deepEqual(used.filter((f) => !src.has(f)), []);
});

test('two sides of one situation: exclusive, same choices, different words and different effects', () => {
  const by = new Map(PACK.map((e) => [e.id, e])); let n = 0;
  for (const alt of PACK.filter((e) => e.id.endsWith('_alt'))) {
    const e = by.get(alt.id.slice(0, -4)); n++;
    assert.ok(e, alt.id);
    assert.deepEqual(e.choices.map((c) => c.id), alt.choices.map((c) => c.id));
    for (const l of ['zh', 'en', 'ja']) assert.notEqual(e.body[l], alt.body[l]);
    for (const [i, c] of e.choices.entries()) assert.notDeepEqual(c.effects, alt.choices[i].effects, `${e.id}.${c.id}`);
    const neg = alt.trigger.conditions.filter((c) => c.not?.flag).map((c) => c.not.flag);
    assert.ok(neg.some((f) => e.trigger.conditions.some((c) => c.flag === f)), e.id);
  }
  assert.ok(n >= 45, `${n} pairs`);
});

test('schema and text: valid in the engine, three languages, no digits', () => {
  const err = [];
  for (const d of toEventDefs(PACK, { homeScope: 'home' }).defs) { const r = sim.validateEventDef(d); if (!r.ok) err.push(`${d.id}: ${r.errors.join('; ')}`); }
  for (const e of PACK) {
    if (e.choices.length < 2 || !e.choices.some((c) => !c.cost.funds && !c.cost.pc && !c.requires)) err.push(`${e.id}: needs a decision with a free way out`);
    for (const c of e.choices) if (!c.effects.length) err.push(`${e.id}.${c.id}: no effect`);
    for (const t of texts(e)) { checkText(t, e.id, err); if (/[0-9０-９]/.test(t.zh + t.en + t.ja) || /臺/.test(t.zh)) err.push(`${e.id}: digits or 臺`); }
  }
  assert.deepEqual(err, []);
});

test('tone: no slurs, no blame by nationality, real names kept out', () => {
  const RE = {
    zh: /外勞|外配|番仔|支那|鬼子|棒子|阿陸|大陸人|落後國家|衛生習慣不好|台大|榮總|長庚|馬偕|國泰|慈濟|奇美|亞東|台積|長榮|華航|星宇|淘寶|蝦皮|視頻|短信|屏幕|信息/,
    en: /\b(coolie|third[- ]world|dirty (people|country)|backward|those people|TSMC|EVA Air|China Airlines)\b/i,
    ja: /外人|土人|後進国|不潔な(国|人)|エバー航空|チャイナエアライン/,
  };
  for (const e of PACK) for (const t of texts(e)) for (const l of ['zh', 'en', 'ja']) assert.ok(!RE[l].test(t[l]), `${e.id} ${l}: ${t[l].match(RE[l])?.[0]}`);
  // the kind way out of the scene at the restaurant door is also the one that finds cases; the others add infections
  const [kind, ...rest] = ABROAD_SHARED.find((e) => e.id === 'tw.ab_door_sign').choices.map((c) => c.effects);
  assert.ok(kind.some((x) => x.hook === 'trace' && x.x > 0) && rest.every((fx) => fx.some((x) => x.op === 'seed')));
});

test('the deer: the nickname only in quotation marks and corrected; no mechanism; no patient as a monster; no promise of safety', () => {
  const Z = /zombie|殭屍|僵屍|ゾンビ/gi, NAME = { zh: '慢性消耗病', en: 'chronic wasting disease', ja: '慢性消耗病' }; let seen = 0;
  for (const e of PACK) for (const t of texts(e)) for (const l of ['zh', 'en', 'ja']) for (const m of t[l].matchAll(Z)) {
    seen++; assert.equal(e.id, 'tw.ab_cwd_headline_alt'); assert.match(t[l].slice(Math.max(0, m.index - 1), m.index), /["「]/); assert.ok(t[l].includes(NAME[l]), l);
  }
  assert.equal(seen, 3);
  const deer = JSON.stringify(ABROAD_BY_SCENARIO['ab.sc.us_long_season']);
  assert.ok(!/突變|適應人|受體|摺疊|mutat|adapt\w* to (humans|people)|receptor|misfold|変異|受容体|異常折りたたみ/i.test(deer));
  assert.ok(!/絕對安全|完全沒有風險|completely safe|no risk at all|絶対に安全/i.test(deer));
});

test('played: a scenario shows its own side of the story and never the other; an ordinary game shows none', async () => {
  const { world } = await taiwanWorld(), ids = new Set(PACK.map((e) => e.id));
  const run = async (sc, flags, seed) => {
    const { config } = await taiwanConfig(sc);
    const r = playNational(world, { ...config, seed, start: { ...config.start, flags: { ...config.start.flags, ...Object.fromEntries(flags.map((f) => [f, 1])) } } }, 'mitigate', { events: true, days: 120 });
    return r.log.map((e) => e.event).filter((id) => ids.has(id));
  };
  assert.deepEqual(await run('tw.sc.first_flight', [], 'n'), []);
  const base = ['ho.active', 'tw.f.ab_sg_airside'], told = await run('tw.sc.first_flight', [...base, 'tw.f.ab_air_crews_advised'], 'a'), blind = await run('tw.sc.first_flight', [...base, 'tw.f.ab_air_unknown_backlog'], 'a');
  assert.ok(told.length >= 4 && blind.length >= 4, `${told} | ${blind}`);
  assert.ok(!told.includes('tw.ab_air_lookback') && !told.includes('tw.ab_air_cabin_alt') && !blind.includes('tw.ab_air_lookback_alt') && !blind.includes('tw.ab_air_cabin'));
});
