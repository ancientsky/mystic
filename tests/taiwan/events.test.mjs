import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TAIWAN_EVENTS, TAIWAN_ENDINGS, TW_METERS, PHASES, PATHOGEN_TYPES } from '../../src/data/taiwan/events-draft.js';
import { FRONTLINE_EVENTS, POV_ROLES } from '../../src/data/taiwan/events-frontline.js';
import { REGIONAL_EVENTS } from '../../src/data/taiwan/events-regional/index.js';
import { COORDINATION_EVENTS } from '../../src/data/taiwan/events-coordination/index.js';
import { FIELD_EVENTS } from '../../src/data/taiwan/events-field/index.js';
import { ECOMMERCE_EVENTS } from '../../src/data/taiwan/events-ecommerce/index.js';
import { FIELD2_EVENTS } from '../../src/data/taiwan/events-field2/index.js';
import { TW_REGIONS } from '../../src/data/taiwan/counties.js';
import { toEventDefs } from '../../src/data/taiwan/adapter.js';
import { checkText } from '../../src/data/history/validate.js';
import * as sim from '../../src/sim/events.js';

const ALL = [...TAIWAN_EVENTS, ...FRONTLINE_EVENTS, ...REGIONAL_EVENTS, ...COORDINATION_EVENTS, ...FIELD_EVENTS, ...ECOMMERCE_EVENTS, ...FIELD2_EVENTS], ids = new Set(ALL.map((e) => e.id));
const PH = new Set(PHASES.map((p) => p.id));

test('counts: 90+ command events, 30+ frontline events, 8+ endings, unique ids', () => {
  assert.ok(TAIWAN_EVENTS.length >= 90); assert.ok(FRONTLINE_EVENTS.length >= 30); assert.ok(TAIWAN_ENDINGS.length >= 8);
  assert.equal(ids.size, ALL.length);
  assert.equal(new Set(ALL.map((e) => e.title.zh)).size, ALL.length, 'duplicate titles');
});

test('schema and trilingual text', () => {
  const err = [];
  for (const e of ALL) {
    const w = e.id;
    checkText(e.title, `${w}.title`, err); checkText(e.body, `${w}.body`, err); checkText(e.trigger.description, `${w}.trigger`, err);
    const ph = ['zh', 'en', 'ja'].map((l) => [...new Set(e.body[l].match(/\{\w+\}/g) || [])].sort().join());
    if (new Set(ph).size !== 1) err.push(`${w}: placeholders differ ${ph}`);
    if (e.choices.length < 2 || e.choices.length > 4) err.push(`${w}: ${e.choices.length} choices`);
    if (!e.choices.some((c) => !c.cost.funds && !c.cost.pc && !c.requires)) err.push(`${w}: no free choice`);
    if (new Set(e.choices.map((c) => c.id)).size !== e.choices.length) err.push(`${w}: duplicate choice id`);
    if (e.phases.some((p) => !PH.has(p)) || !e.phases.length) err.push(`${w}: phases`);
    if (e.pathogens.some((p) => !Object.hasOwn(PATHOGEN_TYPES, p) && !(Array.isArray(PATHOGEN_TYPES) && PATHOGEN_TYPES.includes(p)))) err.push(`${w}: pathogens ${e.pathogens}`);
    for (const c of e.choices) {
      checkText(c.label, `${w}.${c.id}.label`, err); checkText(c.hint, `${w}.${c.id}.hint`, err);
      if (!c.effects.length) err.push(`${w}.${c.id}: no effects`);
      if (c.followUp && !ids.has(c.followUp.id)) err.push(`${w}.${c.id}: follow-up ${c.followUp.id}`);
    }
  }
  assert.deepEqual(err, []);
});

test('chain-only events are reachable from a choice', () => {
  const next = new Set(ALL.flatMap((e) => e.choices.map((c) => c.followUp?.id)));
  assert.deepEqual(ALL.filter((e) => e.chainOnly && !next.has(e.id)).map((e) => e.id), []);
});

test('story flags read by triggers and endings are set somewhere', () => {
  const set = new Set(ALL.flatMap((e) => e.choices.flatMap((c) => c.sets))), miss = [];
  const walk = (n, w) => { if (Array.isArray(n)) n.forEach((x) => walk(x, w)); else if (n && typeof n === 'object') {
    if (typeof n.flag === 'string' && n.flag.startsWith('tw.f.') && !set.has(n.flag.slice(5))) miss.push(`${w}: ${n.flag}`);
    if (typeof n.flag === 'string' && n.flag.startsWith('tw.m.') && !TW_METERS.some((m) => m.id === n.flag.slice(5))) miss.push(`${w}: ${n.flag}`);
    Object.values(n).forEach((x) => walk(x, w)); } };
  for (const e of ALL) { walk(e.trigger.conditions, e.id); e.choices.forEach((c) => walk(c.requires, `${e.id}.${c.id}`)); }
  TAIWAN_ENDINGS.forEach((e) => walk(e.when, e.id));
  assert.deepEqual(miss, []);
});

test('frontline events carry a point of view and cover all six regions', () => {
  for (const e of FRONTLINE_EVENTS) { assert.ok(POV_ROLES[e.pov], e.id); assert.ok(e.region, e.id); }
  assert.deepEqual([...new Set(FRONTLINE_EVENTS.map((e) => e.region))].sort(), Object.keys(TW_REGIONS).map((r) => `tw_${r}`).sort());
  const err = []; for (const [k, r] of Object.entries(POV_ROLES)) checkText(r, k, err); assert.deepEqual(err, []);
});

test('endings: text, tones and a catch-all', () => {
  const err = [];
  for (const e of TAIWAN_ENDINGS) { checkText(e.title, e.id, err); checkText(e.text, e.id, err); }
  assert.deepEqual(err, []);
  assert.ok(new Set(TAIWAN_ENDINGS.map((e) => e.tone)).size >= 5);
  assert.ok(TAIWAN_ENDINGS.some((e) => e.id === 'tw.end.quiet_endemic' && e.when.length === 1));
});

test('adapter output satisfies the sim event validator', () => {
  const { defs, locales } = toEventDefs(ALL), err = [];
  assert.equal(defs.length, ALL.length);
  for (const d of defs) {
    for (const x of sim.validateEventDef(d).errors) err.push(`${d.id}: ${x}`);
    for (const l of ['zh-TW', 'en', 'ja']) for (const k of [d.titleKey, d.bodyKey, ...d.choices.flatMap((c) => [c.labelKey, c.hintKey])]) if (!locales[l][k]) err.push(`${l} ${k}`);
  }
  assert.deepEqual(err, []);
});
