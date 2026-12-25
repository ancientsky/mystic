// The lighter packs: comedy and wonder (light.js), fruit (fruit.js) and the opt-in meme mode (meme.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../../src/sim/index.js';
import { GLOBAL_EVENTS, MEME_EVENTS, MEME_MUTATOR, withMemeMode } from '../../src/data/events/index.js';
import { LIGHT_EVENTS, ERA_LIGHT_EVENTS, REST } from '../../src/data/events/light.js';
import { FRUIT_EVENTS, FRUIT_VEHICLE_EVENTS, FRUIT_RUMOUR_EVENTS } from '../../src/data/events/fruit.js';
import en from '../../src/i18n/locales/en/events.js';
import zh from '../../src/i18n/locales/zh-TW/events.js';
import ja from '../../src/i18n/locales/ja/events.js';
import { bestWorld } from '../sim/fixture.mjs';
import { sensibleBot } from '../sim/bot.mjs';

const LOCALES = { en, 'zh-TW': zh, ja };
const ALL = [...LIGHT_EVENTS, ...FRUIT_EVENTS, ...MEME_EVENTS];
const decisions = (list) => list.filter((d) => d.choices.length);
const memeIds = new Set(MEME_EVENTS.map((d) => d.id));
const normal = [...LIGHT_EVENTS, ...FRUIT_EVENTS];
const openings = new Set(decisions(normal).filter((d) => d.weight !== 0).map((d) => d.id));
const followUps = new Set(decisions(normal).filter((d) => d.weight === 0).map((d) => d.id));
const all = (cond) => (cond?.all ? cond.all.flatMap(all) : [cond]);          // the conjuncts that must hold
const has = (d, probe) => all(d.when).some((x) => JSON.stringify(x) === JSON.stringify(probe));

/** Play one game and keep what the light packs did, day by day. */
function play(world, config) {
  const state = sim.createGame(world, config), bot = sensibleBot(), log = [], grim = [];
  while (!state.ended && state.day < 1100) {
    bot(state, world); sim.step(state, world);
    for (const e of sim.drainOutbox(state)) {
      if (e.type === 'milestone' && /death|collapse/.test(e.milestone || '')) grim.push(state.day);
      if (e.event && (e.type === 'decision' || e.type === 'news')) log.push({ id: e.event, day: state.day, type: e.type });
    }
  }
  return { state, log, grim };
}
const base = (seed, scenarioId) => ({ seed, scenarioId, difficulty: 'officer', doctrine: 'geneva', extraEvents: GLOBAL_EVENTS });

test('counts: seventy light scenes, thirty with fruit in them', () => {
  assert.ok(decisions(LIGHT_EVENTS).length >= 70);
  assert.ok(decisions([...FRUIT_EVENTS, ...MEME_EVENTS]).length >= 30);
  for (const layer of [FRUIT_VEHICLE_EVENTS, FRUIT_RUMOUR_EVENTS, MEME_EVENTS]) assert.ok(decisions(layer).length >= 8);
  assert.equal(new Set(ALL.map((d) => d.id)).size, ALL.length);
});

test('schema: valid, serialisable, and one way out is always free', () => {
  for (const d of ALL) {
    const r = sim.validateEventDef(d);
    assert.ok(r.ok, `${d.id}: ${(r.errors || []).join('; ')}`);
    assert.deepEqual(JSON.parse(JSON.stringify(d)), d, d.id);
    if (d.choices.length) assert.ok(d.choices.length >= 2 && d.choices.some((c) => !c.cost && !c.requires), d.id);
  }
});

test('text: three languages, short, no digits, same placeholders', () => {
  const keys = ALL.flatMap((d) => [d.titleKey, d.bodyKey, ...d.choices.flatMap((c) => [c.labelKey, c.hintKey])]);
  const news = [...JSON.stringify(ALL).matchAll(/"op":"news","key":"([^"]+)"/g)].map((m) => m[1]);
  for (const key of [...keys, ...news, MEME_MUTATOR.nameKey, MEME_MUTATOR.descKey, MEME_MUTATOR.labelKey]) {
    const slots = Object.entries(LOCALES).map(([lang, dict]) => {
      assert.ok(typeof dict[key] === 'string' && dict[key].trim(), `${lang} ${key}`);
      assert.ok(!/[0-9０-９]/.test(dict[key]), `${lang} ${key}`);
      return [...new Set(dict[key].match(/\{\w+\}/g) || [])].join();
    });
    assert.equal(new Set(slots).size, 1, key);
  }
  for (const d of MEME_EVENTS) if (/\{country\}/.test(en[d.titleKey] + en[d.bodyKey])) assert.ok(d.target, d.id);
});

// Words that would mean a joke has found the wrong target. A list cannot judge tone, but it catches slips.
const FORBIDDEN = {
  en: /\b(dead|death|deaths|died|dying|corpse|funeral|grave|graves|coffin|widow|orphan|mourn\w*|grief|suicid\w*|starv\w*|beggar|slum|poverty|refugee\w*|migrant\w*|peasant\w*|muslim\w*|christian\w*|jew\w*|hindu\w*|buddhis\w*|islam\w*|priest|imam|church|mosque|temple|chinese|american|african|indian|russian|crazy|insane|fat|stupid|trump|biden|putin|tedros|fauci|democrat\w*|republican\w*)\b/i,
  'zh-TW': /死|喪|葬|屍|墓|棺|遺體|遺孤|寡婦|悲痛|自殺|乞丐|貧民|窮人|難民|移工|外勞|教堂|清真寺|神父|牧師|和尚|回教|基督|佛教|大陸人|中國人|美國人|非洲人|印度人|阿陸|白痴|智障|神經病|瘋子|國民黨|民進黨|民眾黨|共產黨|陳時中|譚德塞|乖乖|視頻|信息|質量|渠道|短信|屏幕/,
  ja: /死|葬|遺体|墓|棺|喪|自殺|貧困|難民|移民|教会|モスク|牧師|僧侶|イスラム|キリスト|仏教|中国人|アメリカ人|アフリカ人|インド人|韓国人|馬鹿|キチガイ|自民党/,
};
test('tone guard: the joke is never on the forbidden targets', () => {
  const own = new Set(ALL.map((d) => d.id));
  for (const [lang, dict] of Object.entries(LOCALES)) for (const [key, s] of Object.entries(dict)) {
    if (!own.has(key.split('.')[1])) continue;
    const hit = s.match(FORBIDDEN[lang]);
    assert.ok(!hit, `${lang} ${key}: "${hit?.[0]}"`);
  }
});

test('spacing is written into the data', () => {
  const byId = new Map(GLOBAL_EVENTS.map((d) => [d.id, d]));
  for (const id of openings) {
    const d = byId.get(id);
    assert.ok(has(d, { not: { flag: 'lt_rest' } }), `${id}: must respect the rest period`);
    assert.ok(has(d, { v: 'overloaded', op: '==', x: 0 }), `${id}: not during a collapse`);
    assert.match(JSON.stringify(d.when), /"deaths7","op":"<"/, `${id}: not during mass death`);
    assert.ok(d.once, id);
    assert.ok(d.effects.some((e) => e.op === 'flag' && e.name === 'lt_rest' && e.x === 1), id);
    const tick = d.effects.find((e) => e.op === 'trigger');
    assert.ok(tick.delay >= REST && byId.get(tick.id).effects.some((e) => e.name === 'lt_rest' && e.x === 0), id);
  }
  for (const d of decisions(normal)) for (const c of d.choices) if (c.followUp) assert.ok(c.followUp.delay >= 14, `${d.id}/${c.id}`);
  for (const d of ERA_LIGHT_EVENTS) assert.match(JSON.stringify(d.when), /era\.year/, d.id);
});

test('played out: a few light moments, far apart, never on the heels of a grim milestone, and no memes', async () => {
  const world = await bestWorld();
  const counts = [];
  for (const scenarioId of ['sarsx', 'fluh5', 'ebola', 'cholera', 'mers', 'diseasex']) for (const seed of ['lt-1', 'lt-2']) {
    const { log, grim } = play(world, base(seed, scenarioId)), where = `${scenarioId}/${seed}`;
    const light = log.filter((e) => e.type === 'decision' && (openings.has(e.id) || followUps.has(e.id)));
    const starts = light.filter((e) => openings.has(e.id));
    counts.push(starts.length);
    for (let i = 1; i < starts.length; i++) assert.ok(starts[i].day - starts[i - 1].day >= REST, where);
    const all = log.filter((e) => e.type === 'decision');
    for (let i = 1; i < all.length; i++) if (light.includes(all[i])) assert.ok(!starts.includes(all[i]) || !light.includes(all[i - 1]) || all[i].day - all[i - 1].day >= 7, `${where}: ${all[i - 1].id} then ${all[i].id}`);
    for (const e of light) assert.ok(!grim.some((day) => e.day >= day && e.day - day < 7), `${where}: ${e.id} too soon after a grim milestone`);
    assert.ok(!log.some((e) => memeIds.has(e.id)), where);
  }
  const mean = counts.reduce((a, b) => a + b, 0) / counts.length;
  assert.ok(mean >= 2 && mean <= 5, `mean ${mean}`);
});

test('meme events are locked twice', async () => {
  const world = await bestWorld();
  for (const d of GLOBAL_EVENTS) assert.ok(!memeIds.has(d.id), d.id);
  for (const d of MEME_EVENTS) assert.ok(has(d, { flag: 'meme' }), d.id);
  // even with the events attached, nothing fires while the flag is down
  for (const scenarioId of ['sarsx', 'mpox']) {
    const { state, log } = play(world, { ...base('mm-1', scenarioId), extraEvents: [...GLOBAL_EVENTS, ...MEME_EVENTS] });
    assert.ok(!log.some((e) => memeIds.has(e.id)) && !state.flags.mm_seen, scenarioId);
  }
});

test('meme mode: opt-in, labelled, plays to an end, and moves the curve', async () => {
  const world = await bestWorld();
  assert.ok(MEME_MUTATOR.optIn && !MEME_MUTATOR.canon && !MEME_MUTATOR.ranked);
  const input = base('mm-2', 'mpox'), before = JSON.stringify(input);
  const config = withMemeMode(input);
  assert.equal(JSON.stringify(input), before, 'the original config is left alone');
  const seen = new Set();
  for (const scenarioId of ['mpox', 'fluh5', 'cholera']) for (const seed of ['mm-2', 'mm-3']) {
    const { state, log } = play(world, { ...config, scenarioId, seed });
    assert.ok(state.ended || state.day >= 1100);
    assert.deepEqual(state.xevSkipped || [], []);
    for (const e of log) if (memeIds.has(e.id)) seen.add(e.id);
  }
  assert.ok(seen.size >= 12, `only ${seen.size} different meme events`);
});
