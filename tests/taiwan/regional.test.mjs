import test from 'node:test';
import assert from 'node:assert/strict';
import { REGIONAL_EVENTS, REGIONAL_BY_REGION, REGION_CAST, REGION_PROFILES, POSTING, castEpilogues } from '../../src/data/taiwan/events-regional/index.js';
import { ALL_TAIWAN_EVENTS } from '../../src/data/taiwan/events-all.js';
import { POV_ROLES } from '../../src/data/taiwan/events-frontline.js';
import { buildTaiwan } from '../../src/data/taiwan/index.js';
import { toEventDefs } from '../../src/data/taiwan/adapter.js';
import { TAIWAN_CASEFILES } from '../../src/data/taiwan/casefiles/index.js';
import { checkText } from '../../src/data/history/validate.js';

const tw = buildTaiwan(null);
const members = Object.fromEntries(Object.entries(tw.regions).map(([k, r]) => [k, new Set(r.members.map((i) => tw.nodes[i].id))]));
const cast = new Map(REGION_CAST.map((c) => [c.id, c]));

test('at least 15 events per region, each with a view point, its own region and its own counties', () => {
  assert.deepEqual(Object.keys(REGIONAL_BY_REGION).sort(), Object.keys(tw.regions).sort());
  for (const [region, list] of Object.entries(REGIONAL_BY_REGION)) {
    assert.ok(list.length >= 15, `${region}: ${list.length}`);
    for (const e of list) {
      assert.equal(e.region, region, e.id); assert.ok(POV_ROLES[e.pov], e.id);
      for (const c of e.trigger.counties) assert.ok(members[region].has(c), `${e.id}: ${c} is not in ${region}`);
      for (const c of e.cast ?? []) assert.equal(cast.get(c)?.region, region, `${e.id}: cast ${c}`);
    }
    assert.ok(list.some((e) => e.pov === 'centre_director') && list.some((e) => e.pov !== 'centre_director'), `${region}: needs desk and field events`);
  }
  assert.ok(REGIONAL_EVENTS.length >= 90);
});

test('events keep to one register and contain no leftovers', () => {
  for (const e of ALL_TAIWAN_EVENTS) {
    const all = JSON.stringify([e.title, e.body, e.choices.map((c) => [c.label, c.hint])]);
    assert.ok(!/臺|undefined|\*\*|<\w/.test(all), e.id);
    assert.ok(!/[\u4e00-\u9fff\u3040-\u30ff]/.test(e.body.en + e.title.en), `${e.id}: CJK in English`);
    assert.ok(!/[\u3040-\u30ff]/.test(e.body.zh + e.title.zh), `${e.id}: kana in Chinese`);
  }
});

test('recurring staff: 2–3 per region, seen more than once in the region, both arc flags reachable', () => {
  const set = new Set(REGIONAL_EVENTS.flatMap((e) => e.choices.flatMap((c) => c.sets))), err = [];
  for (const r of Object.keys(tw.regions)) { const n = REGION_CAST.filter((c) => c.region === r).length; assert.ok(n >= 2 && n <= 3, r); }
  for (const c of REGION_CAST) {
    for (const k of ['name', 'role', 'voice']) checkText(c[k], `${c.id}.${k}`, err);
    for (const k of ['good', 'bad', 'open']) checkText(c.arc[k], `${c.id}.${k}`, err);
    if (!set.has(c.arc.goodFlag)) err.push(`${c.id}: ${c.arc.goodFlag} never set`);
    if (!set.has(c.arc.badFlag)) err.push(`${c.id}: ${c.arc.badFlag} never set`);
    if (REGIONAL_EVENTS.filter((e) => e.cast?.includes(c.id)).length < 2) err.push(`${c.id}: appears once`);
  }
  assert.deepEqual(err, []);
  assert.equal(castEpilogues({ 'tw.f.tp_fen_rested': 1, 'tw.f.tp_fen_broken': 1 }).find((x) => x.id === 'tp_fen').outcome, 'good');
  assert.equal(castEpilogues({}, 'tw_east').every((x) => x.outcome === 'open' && x.region === 'tw_east'), true);
});

test('region profiles match the node set', () => {
  const err = [];
  assert.deepEqual(REGION_PROFILES.map((p) => p.id).sort(), Object.keys(tw.regions).sort());
  for (const p of REGION_PROFILES) {
    assert.deepEqual([...p.counties].sort(), [...members[p.id]].sort(), p.id);
    for (const t of [p.name, p.tagline, p.text, ...p.risks, ...p.strengths]) checkText(t, p.id, err);
    assert.ok(p.risks.length >= 2 && p.strengths.length >= 2);
  }
  assert.deepEqual(err, []);
});

test('posting biases first-person events only and never removes any', () => {
  const plain = toEventDefs(ALL_TAIWAN_EVENTS).defs, east = toEventDefs(ALL_TAIWAN_EVENTS, { posting: 'tw_east' }).defs;
  ALL_TAIWAN_EVENTS.forEach((e, i) => {
    const k = !e.pov || !e.region ? POSTING.none : e.region === 'tw_east' ? POSTING.home : POSTING.away;
    assert.equal(plain[i].weight, e.weight); assert.equal(east[i].weight, e.weight * k, e.id);
  });
});

test('each region has a new regional case file', () => {
  for (const r of Object.keys(tw.regions)) assert.ok(TAIWAN_CASEFILES.some((c) => c.tags.includes(`region-${r.slice(3)}`)), r);
  assert.ok(TAIWAN_CASEFILES.length >= 14);
});
