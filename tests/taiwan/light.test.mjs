// The lighter Taiwan packs: light scenes, the opt-in meme pack and the easter eggs (src/data/taiwan/events-light).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../../src/sim/index.js';
import { TW_LIGHT_EVENTS, LIGHT_TICKS, TW_MEME_EVENTS, TW_MEME_MUTATOR, TW_EASTER_EGGS, LIGHT_BY_THEME, REST, twMemePack, withTaiwanMemeMode } from '../../src/data/taiwan/events-light/index.js';
import { ALL_TAIWAN_EVENTS, ALERT_CORE } from '../../src/data/taiwan/events-all.js';
import { toEventDefs } from '../../src/data/taiwan/adapter.js';
import { checkText } from '../../src/data/history/validate.js';
import { taiwanWorld, taiwanConfig, playNational } from '../sim/natbot.mjs';

const ALL = [...TW_LIGHT_EVENTS, ...LIGHT_TICKS, ...TW_MEME_EVENTS];   // the alert scenes and memes are in here too
const MEMES = TW_MEME_EVENTS.filter((e) => e.choices.length);
const HAUNTED = ALL.filter((e) => e.tags.includes('haunted'));
const HAUNTED_EGGS = ['call_light', 'orange_cat', 'room_four_key', 'robot_badge', 'knock_three', 'noodle_smell', 'motion_light'];
const memeIds = new Set(TW_MEME_EVENTS.map((e) => e.id)), lightIds = new Set(TW_LIGHT_EVENTS.map((e) => e.id)), parts = new Set(TW_LIGHT_EVENTS.filter((e) => e.chainOnly).map((e) => e.id));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const has = (ev, probe) => ev.trigger.conditions.some((c) => same(c, probe));
const triples = [
  ...[...ALL, ...ALERT_CORE].flatMap((e) => [e.title, e.body, ...e.choices.flatMap((c) => [c.label, c.hint])].map((t) => [e.id, t])),
  ...TW_EASTER_EGGS.flatMap((g) => Object.values(g.text).map((t) => [g.id, t])),
  ['mutator', TW_MEME_MUTATOR.name], ['mutator', TW_MEME_MUTATOR.desc],
];

test('counts, unique ids and titles', () => {
  assert.ok(TW_LIGHT_EVENTS.length >= 130 && MEMES.length >= 48 && TW_EASTER_EGGS.length >= 55);
  // round nine on its own: fifty openings besides the haunted ones; nine haunted scenes, three rumours, four memes, six eggs
  const opens = (list) => list.filter((e) => !e.chainOnly);
  assert.ok(opens([...LIGHT_BY_THEME.duty, ...LIGHT_BY_THEME.town, ...LIGHT_BY_THEME.calendar]).length >= 50);
  assert.ok(HAUNTED.filter((e) => !e.tags.includes('meme') && !e.tags.includes('rumour')).length >= 8);
  assert.ok(opens(HAUNTED).filter((e) => e.tags.includes('rumour')).length >= 3 && HAUNTED.filter((e) => e.tags.includes('meme')).length >= 4);
  assert.ok(HAUNTED_EGGS.every((id) => TW_EASTER_EGGS.some((g) => g.id === `tw.egg.${id}`)) && HAUNTED_EGGS.length >= 6);
  const ids = [...ALL_TAIWAN_EVENTS, ...TW_MEME_EVENTS, ...TW_EASTER_EGGS].map((e) => e.id);
  assert.equal(new Set(ids).size, ids.length);
  const titles = [...ALL_TAIWAN_EVENTS, ...TW_MEME_EVENTS].map((e) => e.title.zh), dup = titles.filter((t, i) => titles.indexOf(t) !== i);
  assert.deepEqual(dup.filter((t) => ALL.some((e) => e.title.zh === t)), []);
});

test('schema and text: valid in the engine, three languages, no digits, same placeholders', () => {
  const err = [];
  for (const d of toEventDefs(ALL, { homeScope: 'home' }).defs) { const r = sim.validateEventDef(d); if (!r.ok) err.push(`${d.id}: ${r.errors.join('; ')}`); }
  for (const [id, t] of triples) {
    checkText(t, id, err);
    const slots = ['zh', 'en', 'ja'].map((l) => [...new Set(t[l].match(/\{\w+\}/g) || [])].join());
    if (new Set(slots).size > 1) err.push(`${id}: placeholders differ`);
    if (/[0-9０-９]/.test(t.zh + t.en + t.ja)) err.push(`${id}: digits`);
    if (/臺/.test(t.zh)) err.push(`${id}: use 台`);
  }
  for (const e of [...TW_LIGHT_EVENTS, ...MEMES]) {
    if (e.choices.length < 2) err.push(`${e.id}: needs a decision`);
    if (e.choices.some((c) => !c.effects.length)) err.push(`${e.id}: a choice without an effect`);
  }
  assert.deepEqual(err, []);
});

// Lists cannot judge tone, but they catch slips. 移工 appears once, as the hosts of a meal, and is checked by hand.
const FORBIDDEN = {
  zh: /死|喪|葬|屍|墓|棺|遺體|遺孤|寡婦|悲痛|自殺|乞丐|貧民|窮人|難民|外勞|外配|大陸人|中國人|阿陸|番仔|白痴|智障|神經病|瘋子|慶記|國民黨|民進黨|民眾黨|共產黨|時代力量|視頻|信息|質量|渠道|短信|屏幕/,
  en: /\b(dead|death|deaths|died|dying|corpse|funeral|graves?|coffin|widow|orphan|mourn\w*|grief|suicid\w*|beggar|slum|poverty|refugee\w*|peasant\w*|mainlander\w*|crazy|insane|fat|stupid|kuomintang|KMT|DPP)\b/i,
  ja: /死|葬|遺体|墓|棺|喪|自殺|貧困|難民|中国人|馬鹿|キチガイ|国民党|民進党/,
};
const BRANDS = /乖乖|全家|統一超商|萊爾富|小七|7-?eleven|family ?mart|hi-?life|facebook|臉書|threads|instagram|\bPTT\b|批踢踢|dcard|狄卡|youtube|任天堂|nintendo|スイッチ|健身環|リングフィット|ring ?fit|舒潔|五月花|鼎泰豐|微熱山丘|佳德|五十嵐|清心|春水堂|迷客夏|珍煮丹|鬍鬚張|豪大|uber|foodpanda|熊貓|蝦皮|淘寶|momo|google|costco|好市多|全聯|家樂福|台啤|星巴克|starbucks|任天堂スイッチ/i, CASED = /\bLINE\b|\bSwitch\b/;
const PERSONS = /陳時中|王必勝|薛瑞元|莊人祥|羅一鈞|周志浩|邱泰源|石崇良|蔡英文|賴清德|蘇貞昌|馬英九|柯文哲|侯友宜|韓國瑜|唐鳳|盧秀燕|張上淳|李秉穎|譚德塞|泛舟哥|張吉吟|葉元之|馬斯克|\bMusk\b|Tedros|Fauci|Audrey Tang|Chen Shih-chung/i;
test('tone guard: no wrong targets, no real brands, no real people', () => {
  for (const [id, t] of triples) for (const l of ['zh', 'en', 'ja']) {
    for (const re of [FORBIDDEN[l], BRANDS, CASED, PERSONS]) assert.ok(!re.test(t[l]), `${id} ${l}: "${t[l].match(re)?.[0]}"`);
  }
  for (const g of TW_EASTER_EGGS) assert.ok(!BRANDS.test(g.note) && !PERSONS.test(g.note), g.id);
});

// Ward folklore is about doors, pumps, cats and good manners. Nobody in it is lost, mourned or real.
const HAUNTED_GUARD = {
  zh: /死|亡|逝|往生|過世|去世|離世|太平間|大體|冤|怨|厲鬼|女鬼|鬼魂|幽靈|靈異|附身|作祟|上吊|跳樓|輕生|血|屍|告別式|迷信的人|台大|榮總|長庚|馬偕|國泰|慈濟|奇美|成大|亞東|新光|圓山|君悅|福華|晶華|喜來登|希爾頓/,
  en: /\b(dead|deaths?|died|dying|deceased|passed away|corpse|body|bodies|morgue|mortuary|funeral|murder\w*|suicid\w*|haunts? by|spirits? of|blood\w*|scream of|cursed?|Hyatt|Hilton|Sheraton|Marriott|Mackay|Chang Gung|Tzu Chi|Cathay)\b/i,
  ja: /死|亡く|亡霊|霊安|遺体|怨|呪|祟|幽霊|血|自殺|成仏|葬/,
};
test('haunted scenes: no patient, no loss, no real place, and nobody is called a fool', () => {
  assert.ok(HAUNTED.length >= 15);
  const own = new Set([...HAUNTED.map((e) => e.id), ...HAUNTED_EGGS.map((id) => `tw.egg.${id}`)]);
  for (const [id, t] of triples) if (own.has(id)) for (const l of ['zh', 'en', 'ja']) assert.ok(!HAUNTED_GUARD[l].test(t[l]), `${id} ${l}: "${t[l].match(HAUNTED_GUARD[l])?.[0]}"`);
  // a room with a reputation costs something, and there is more than one honest way out
  const room = TW_LIGHT_EVENTS.find((e) => e.id === 'tw.lt_that_room'), [trace, offering, leave, scold] = room.choices.map((c) => JSON.stringify(c));
  assert.match(trace, /"surge"/); assert.match(offering, /"surge"/); assert.match(leave, /lt_rumour_grows/); assert.match(scold, /t\.trust","x":-/);
  for (const g of TW_EASTER_EGGS.filter((x) => HAUNTED_EGGS.includes(x.id.slice(7)))) assert.ok(!g.payload.sfx && !g.payload.music && !/flash|jump|sudden|strobe/i.test(g.note + (g.payload.visual || '')), g.id);
});

test('three layers: the rumours are tagged and always answered', () => {
  const rumours = TW_LIGHT_EVENTS.filter((e) => e.tags.includes('rumour'));
  assert.ok(rumours.length >= 5);
  for (const e of rumours) assert.ok(e.choices.some((c) => /t\.infodemic","x":-|t\.trust","x":0|credibility","x":0/.test(JSON.stringify(c.effects))), e.id);
});

test('spacing is data: a rest period, lifted by a ticker line', () => {
  const ticks = new Map(LIGHT_TICKS.map((e) => [e.id, e]));
  for (const e of TW_LIGHT_EVENTS.filter((x) => !x.chainOnly)) {
    assert.ok(e.once && has(e, { not: { flag: 'tw.lt.rest' } }) && has(e, { v: 'overloaded', op: '==', x: 0 }) && has(e, { flag: 'tw.phase', op: '!=', x: 4 }), e.id);
    assert.ok(e.effects.some((x) => x.op === 'flag' && x.name === 'tw.lt.rest' && x.x === 1), e.id);
    const q = e.effects.find((x) => x.op === 'trigger');
    assert.ok(q.delay >= REST && ticks.get(q.id).effects.some((x) => x.name === 'tw.lt.rest' && x.x === 0), e.id);
  }
});

const SCENARIOS = ['tw.sc.first_flight', 'tw.sc.southern_summer', 'tw.sc.white_coat', 'tw.sc.summer_classroom', 'tw.sc.quiet_rooms', 'tw.sc.unnamed'];
/** Play `strategy` through scenarios with a given config wrapper; collect events by day. */
async function play(ids, seeds, wrap = (c) => c, strategy = 'mitigate', pick) {
  const { world } = await taiwanWorld(), out = [];
  for (const id of ids) {
    const { config } = await taiwanConfig(id);
    for (const seed of seeds) {
      const r = playNational(world, wrap({ ...config, seed }), strategy, { events: true, days: 365, pick }), log = [], grim = [];
      for (const e of r.log) {
        if (e.type === 'milestone' && /death|collapse/i.test(e.milestone || '')) grim.push(e.day);
        if (e.event && (e.type === 'decision' || e.type === 'news')) log.push({ id: e.event, day: e.day, type: e.type });
      }
      out.push({ where: `${id}/${seed}`, days: r.st.day, state: r.st, log, grim });
    }
  }
  return out;
}

test('played out: three to five light moments a campaign, far apart, never near a grim milestone, no memes', async () => {
  const runs = await play(SCENARIOS, ['lt-1', 'lt-2']);
  const per = [];
  for (const { where, log, grim, days, state } of runs) {
    const light = log.filter((e) => lightIds.has(e.id));
    per.push([light.length, days, where]);
    const starts = light.filter((e) => !parts.has(e.id));
    for (let i = 1; i < starts.length; i++) assert.ok(starts[i].day - starts[i - 1].day >= REST, `${where}: ${starts[i].id}`);
    for (let i = 1; i < light.length; i++) assert.ok(light[i].day - light[i - 1].day >= 3, `${where}: ${light[i - 1].id}, ${light[i].id}`);
    for (const e of light) assert.ok(!grim.some((d) => e.day >= d && e.day - d < 6), `${where}: ${e.id} too soon after a grim milestone`);
    assert.ok(!log.some((e) => memeIds.has(e.id)) && !state.flags['tw.mm.seen'], where);
  }
  if (process.env.LT_DEBUG) console.log(per.join('\n'));
  const mean = per.reduce((a, p) => a + p[0], 0) / per.length;
  assert.ok(mean >= 3 && mean <= 5, `mean ${mean}: ${per.map((p) => `${p[0]}/${p[1]}d`).join(' ')}`);
});

test('meme mode is locked twice', async () => {
  const usual = new Set(ALL_TAIWAN_EVENTS.map((e) => e.id));
  for (const e of TW_MEME_EVENTS) assert.ok(!usual.has(e.id), e.id);
  for (const e of MEMES) assert.ok(has(e, { flag: 'meme' }) && has(e, { v: 'overloaded', op: '==', x: 0 }), e.id);
  const { defs } = twMemePack();
  // attached, but the flag is down
  for (const r of await play(SCENARIOS.slice(0, 1), ['mm-0'], (c) => ({ ...c, extraEvents: [...c.extraEvents, ...defs] }))) assert.ok(!r.log.some((e) => memeIds.has(e.id)), r.where);
});

test('meme mode: labelled, leaves the input alone, runs to the end, and moves the numbers', async () => {
  assert.ok(TW_MEME_MUTATOR.optIn && !TW_MEME_MUTATOR.canon && !TW_MEME_MUTATOR.ranked);
  const input = { start: { flags: { a: 1 } }, extraEvents: [] }, before = JSON.stringify(input), out = withTaiwanMemeMode(input);
  assert.equal(JSON.stringify(input), before);
  assert.deepEqual(out.start.flags, { a: 1, meme: 1 });
  assert.equal(out.extraEvents.length, TW_MEME_EVENTS.length);
  const seen = new Set();
  for (const r of await play(SCENARIOS.slice(0, 2), ['mm-1', 'mm-2'], withTaiwanMemeMode)) {
    assert.ok(r.state.flags['tw.mm.seen'] >= 1, r.where);     // how many depends on the length of the game; variety is checked below
    assert.deepEqual(r.state.xevSkipped || [], [], r.where);
    for (const e of r.log) if (memeIds.has(e.id)) seen.add(e.id);
  }
  if (process.env.LT_DEBUG) console.log([...seen].join(' '));
  assert.ok(seen.size >= 8, `only ${seen.size}`);
  for (const e of MEMES) assert.ok([...e.effects, ...e.choices.flatMap((c) => c.effects)].some((x) => !['flag', 'news', 'trigger'].includes(x.op)), `${e.id} does nothing`);
});

test('the dumpling war only ends when nobody picks a side', () => {
  const war = MEMES.find((e) => e.id === 'tw.mm_dumpling_war'), [north, south, neither] = war.choices;
  for (const c of [north, south]) assert.match(JSON.stringify(c), /tw\.mm_dumpling_war/);
  assert.doesNotMatch(JSON.stringify(neither), /tw\.mm_dumpling_war/);
  assert.ok(!war.once);
});

test('easter eggs: pure data, one clear trigger each, honest about which clock they use', () => {
  const kinds = new Set(TW_EASTER_EGGS.map((g) => g.kind)), err = [];
  for (const k of ['date', 'time', 'input', 'name', 'idle', 'state']) assert.ok(kinds.has(k), k);
  assert.equal(new Set(TW_EASTER_EGGS.map((g) => JSON.stringify(g.trigger))).size, TW_EASTER_EGGS.length);
  for (const g of TW_EASTER_EGGS) {
    assert.deepEqual(JSON.parse(JSON.stringify(g)), g, g.id);
    assert.ok(g.note.length > 20 && g.payload.voiced === false && ['once', 'session', 'day', 'run'].includes(g.limit), g.id);
    assert.ok(g.where.every((w) => ['title', 'campaign', 'briefing', 'debrief', 'any'].includes(w)), g.id);
    for (const k of ['toast', 'ticker']) if (g.payload[k]) assert.ok(g.text[g.payload[k]], `${g.id}: no text for ${k}`);
    assert.ok(['toast', 'ticker', 'sfx', 'music', 'visual', 'cursor', 'prop'].some((k) => g.payload[k]), g.id);
    if (g.payload.effects) { assert.equal(g.clock, 'game', g.id); err.push(...(sim.validateEffects(g.payload.effects, g.id) || [])); }
    if (g.trigger.when) err.push(...(sim.validateCondition(g.trigger.when, g.id) || []));
    if (g.kind === 'state') assert.equal(g.clock, 'game', g.id);
  }
  assert.deepEqual(err, []);
});
