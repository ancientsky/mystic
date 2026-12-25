// Structural checks for the global-campaign decision events and their text in three languages.
import test from 'node:test';
import assert from 'node:assert/strict';
import { validateEventDef, CORE_EVENTS } from '../../src/sim/index.js';
import { GLOBAL_EVENTS, EVENT_THEMES } from '../../src/data/events/index.js';
import { ERA_LIGHT_EVENTS } from '../../src/data/events/light.js';
import en from '../../src/i18n/locales/en/events.js';
import zh from '../../src/i18n/locales/zh-TW/events.js';
import ja from '../../src/i18n/locales/ja/events.js';

/** Light pack: era variants run in history campaigns too; ticker lines have no choices. */
const ERA = new Set(ERA_LIGHT_EVENTS.map((d) => d.id));
const TICKERS = new Set(GLOBAL_EVENTS.filter((d) => /_tick_/.test(d.id)).map((d) => d.id));
const LOCALES = { en, 'zh-TW': zh, ja };
const text = (dict, key) => dict[key] ?? key.split('.').reduce((o, k) => (o == null ? undefined : o[k]), dict);
const byId = new Map(GLOBAL_EVENTS.map((d) => [d.id, d]));

/** Every effect of a list, including those inside chance branches. */
const flat = (list = []) => list.flatMap((e) => (e.op === 'chance' ? [e, ...flat(e.then), ...flat(e.else)] : [e]));
const effectsOf = (d) => [...flat(d.effects), ...(d.choices || []).flatMap((c) => flat(c.effects))];
/** Ids an event can lead to. */
const nextOf = (d) => [
  ...effectsOf(d).filter((e) => e.op === 'trigger').map((e) => e.id),
  ...(d.choices || []).filter((c) => c.followUp).map((c) => c.followUp.id),
];
const keysOf = (d) => [
  d.titleKey, d.bodyKey,
  ...(d.choices || []).flatMap((c) => [c.labelKey, c.hintKey, c.resultKey]),
  ...effectsOf(d).filter((e) => e.op === 'news').map((e) => e.key),
].filter(Boolean);
const conditions = (c, out = []) => {
  if (!c || typeof c !== 'object') return out;
  out.push(c);
  for (const x of [...(c.all || []), ...(c.any || []), ...(c.not ? [c.not] : [])]) conditions(x, out);
  return out;
};

test('at least a hundred events, all valid, all global', () => {
  assert.ok(GLOBAL_EVENTS.length >= 100);
  for (const d of GLOBAL_EVENTS) {
    const r = validateEventDef(d);
    const errors = Array.isArray(r) ? r : r.errors || [];
    assert.deepEqual(errors, [], d.id);
    if (r && 'ok' in r) assert.ok(r.ok, d.id);
    if (!ERA.has(d.id)) assert.ok(d.modes.includes('global'), d.id);
    if (!TICKERS.has(d.id)) assert.ok(d.choices.length >= 2, `${d.id}: a dilemma needs two choices`);
    assert.deepEqual(JSON.parse(JSON.stringify(d)), d, `${d.id}: must survive a save`);
  }
});

test('ids are unique, also against the built-in events', () => {
  assert.equal(byId.size, GLOBAL_EVENTS.length);
  for (const d of CORE_EVENTS) assert.ok(!byId.has(d.id), d.id);
});

test('follow-ups resolve, links are reachable, and references point at real choices', () => {
  const reached = new Set();
  for (const d of GLOBAL_EVENTS) for (const id of nextOf(d)) { assert.ok(byId.has(id), `${d.id} -> ${id}`); reached.add(id); }
  for (const d of GLOBAL_EVENTS) {
    if (d.weight === 0) assert.ok(reached.has(d.id), `${d.id} can never fire`);
    for (const c of [...conditions(d.when), ...conditions(d.target?.where), ...d.choices.flatMap((x) => conditions(x.requires))]) {
      if (c.choice && byId.has(c.choice)) assert.ok(byId.get(c.choice).choices.some((x) => x.id === c.is), `${d.id}: ${c.choice}/${c.is}`);
    }
  }
});

test('at least twelve chains have three or more linked events', () => {
  const depth = (id, seen = []) => (seen.includes(id) ? 0 : 1 + Math.max(0, ...nextOf(byId.get(id)).map((n) => depth(n, [...seen, id]))));
  const chains = GLOBAL_EVENTS.filter((d) => d.weight !== 0 && depth(d.id) >= 3);
  assert.ok(chains.length >= 12, `only ${chains.length}`);
});

test('every pathogen family has its own set', () => {
  for (const theme of ['respiratory', 'haemorrhagic', 'waterborne', 'vectorborne', 'measles', 'zoonotic', 'quiet']) assert.ok(EVENT_THEMES[theme].length >= 5, theme);
});

test('all text exists in three languages, with the same placeholders and no invented figures', () => {
  for (const d of GLOBAL_EVENTS) for (const key of keysOf(d)) {
    const slots = {};
    for (const [lang, dict] of Object.entries(LOCALES)) {
      const s = text(dict, key);
      assert.equal(typeof s, 'string', `${lang} ${key}`);
      assert.ok(s.trim().length > 0, `${lang} ${key}`);
      assert.ok(!/[0-9０-９]/.test(s), `${lang} ${key}: figures must come from the simulation`);
      slots[lang] = [...new Set(s.match(/\{\w+\}/g) || [])].sort().join();
      if (slots[lang]) assert.ok(d.target && slots[lang] === '{country}', `${lang} ${key}: ${slots[lang]}`);
    }
    assert.equal(slots.en, slots['zh-TW'], key);
    assert.equal(slots.en, slots.ja, key);
  }
});

test('length limits: titles, bodies and choice labels', () => {
  const words = (s) => s.trim().split(/\s+/).length;
  for (const d of GLOBAL_EVENTS) {
    assert.ok(words(text(en, d.titleKey)) <= 8, d.id);
    const n = words(text(en, d.bodyKey));
    assert.ok((TICKERS.has(d.id) || n >= 60) && n <= 120, `${d.id}: ${n} words`);
    for (const c of d.choices) assert.ok(words(text(en, c.labelKey)) <= 10, `${d.id}/${c.id}`);
  }
});
