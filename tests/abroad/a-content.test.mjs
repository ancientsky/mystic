// Abroad pack, author A: schema validity, counts, trilingual completeness and handoff completeness.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../../src/sim/index.js';
import { checkText, validateCaseFile } from '../../src/data/history/validate.js';
import { toEventDefs, toEndingDefs, toScenarioDef, resolveHandoff } from '../../src/data/abroad/shared-a.js';
import jp from '../../src/data/abroad/jp/index.js';
import kr from '../../src/data/abroad/kr/index.js';
import ph from '../../src/data/abroad/ph/index.js';

const COUNTRIES = { jp, kr, ph };
const SCENARIOS = Object.values(COUNTRIES).flatMap((c) => c.SCENARIOS);
const LIGHT = Object.values(COUNTRIES).flatMap((c) => c.LIGHT);
const isL = (o) => o && typeof o === 'object' && typeof o.zh === 'string' && typeof o.en === 'string' && typeof o.ja === 'string';

/** Every trilingual leaf { zh, en, ja } under a value, with its path. */
function leaves(o, path = '', out = [], seen = new Set()) {
  if (!o || typeof o !== 'object' || seen.has(o)) return out;
  seen.add(o);
  if (isL(o)) { out.push([path, o]); return out; }
  for (const [k, v] of Object.entries(o)) leaves(v, `${path}.${k}`, out, seen);
  return out;
}

const TW_COUNTY = /^TW-[A-Z]{3}$/;

test('each country has at least three scenarios and six to ten light events', () => {
  for (const [cc, c] of Object.entries(COUNTRIES)) {
    assert.ok(c.SCENARIOS.length >= 3 && c.SCENARIOS.length <= 4, `${cc} scenarios: ${c.SCENARIOS.length}`);
    assert.ok(c.LIGHT.length >= 6 && c.LIGHT.length <= 10, `${cc} light events: ${c.LIGHT.length}`);
    for (const s of c.SCENARIOS) { assert.equal(s.cc, cc); assert.match(s.id, new RegExp(`^ab\\.${cc}\\.`)); }
  }
});

test('ids are unique across the pack', () => {
  const ids = [...SCENARIOS.map((s) => s.id), ...SCENARIOS.flatMap((s) => [...s.events, ...s.endings, ...s.scenes].map((x) => x.id)), ...LIGHT.map((e) => e.id)];
  assert.equal(new Set(ids).size, ids.length);
  const pathogens = SCENARIOS.map((s) => s.pathogen.id);
  assert.equal(new Set(pathogens).size, pathogens.length);
});

test('desks, meters and festivals referenced by content are declared', () => {
  for (const [cc, c] of Object.entries(COUNTRIES)) {
    const desks = new Set(c.DESKS.map((d) => d.id));
    const fests = new Set(c.CALENDAR.map((f) => f.id));
    for (const d of c.DESKS) for (const k of ['name', 'institution', 'role']) assert.ok(isL(d[k]), `${d.id}.${k}`);
    for (const m of c.METERS) assert.ok(isL(m.name), `${cc} meter ${m.id}`);
    assert.equal(c.METERS.length, 4);
    for (const s of c.SCENARIOS) {
      assert.ok(s.desks.length >= 4, `${s.id} desks`);
      for (const d of s.desks) assert.ok(desks.has(d), `${s.id} desk ${d}`);
      for (const e of s.events) {
        assert.ok(s.desks.includes(e.desk), `${e.id} desk ${e.desk} not in scenario desks`);
        if (e.festival) assert.ok(fests.has(e.festival), `${e.id} festival ${e.festival}`);
      }
    }
    for (const e of c.LIGHT) assert.ok(desks.has(e.desk), `${e.id} desk ${e.desk}`);
  }
});

for (const s of SCENARIOS) {
  test(`${s.id}: structure`, () => {
    assert.equal(s.pathogen.fictional, true);
    assert.ok(s.era.year >= 2027, 'near-future era');
    assert.ok(s.acts.length >= 3 && s.acts.length <= 4, `acts: ${s.acts.length}`);
    assert.ok(s.events.length >= 25, `decision events: ${s.events.length}`);
    assert.ok(s.scenes.length >= 2 && s.scenes.length <= 3, `scenes: ${s.scenes.length}`);
    assert.ok(s.endings.length >= 3, `endings: ${s.endings.length}`);
    const tones = new Set(s.endings.map((e) => e.tone));
    assert.ok(tones.size >= 2, 'endings are not all one tone');
    assert.ok(s.endings.some((e) => e.outcome !== 'win' || e.tone !== 'good'), 'at least one ending is not happy');
    const acts = new Set(s.acts.map((a) => a.id));
    for (const e of s.events) assert.ok(acts.has(e.act), `${e.id} act ${e.act}`);
    for (const a of acts) assert.ok(s.events.filter((e) => e.act === a).length >= 3, `act ${a} has too few events`);
  });

  test(`${s.id}: events, endings and pathogen validate against the sim`, () => {
    for (const e of s.events) {
      assert.ok(e.choices.length >= 2 && e.choices.length <= 4, `${e.id} choices`);
      assert.ok(e.choices.some((c) => !c.cost.funds && !c.cost.pc && !c.requires), `${e.id} has no free choice`);
      for (const c of e.choices) assert.ok(c.effects.length > 0, `${e.id}.${c.id} has no effect`);
      assert.equal(new Set(e.choices.map((c) => c.id)).size, e.choices.length, `${e.id} choice ids`);
    }
    const { defs, locales } = toEventDefs(s.events);
    for (const d of defs) { const r = sim.validateEventDef(d); assert.ok(r.ok, `${d.id}: ${r.errors?.join('; ')}`); }
    for (const lang of ['zh-TW', 'en', 'ja']) assert.ok(Object.keys(locales[lang]).length >= s.events.length * 2, `${lang} locale map`);
    for (const d of toEndingDefs(s.endings)) { const r = sim.validateEndingDef(d); assert.ok(r.ok, `${d.id}: ${r.errors?.join('; ')}`); }
    const r = sim.validateScenarioDef(toScenarioDef(s));
    assert.ok(r.ok, `scenario def: ${r.errors?.join('; ')}`);
  });

  test(`${s.id}: case files validate`, () => {
    for (const cf of s.scenes) {
      assert.deepEqual(validateCaseFile(cf), [], cf.id);
      assert.equal(cf.scenario, s.id);
    }
  });

  test(`${s.id}: every text is present and clean in zh-TW, en and ja`, () => {
    const err = [];
    const all = leaves(s);
    assert.ok(all.length > 150, `only ${all.length} trilingual texts`);
    for (const [path, l] of all) {
      for (const k of ['zh', 'en', 'ja']) assert.ok(l[k].trim().length > 0, `${s.id}${path}.${k} is empty`);
      checkText(l, `${s.id}${path}`, err);
    }
    assert.deepEqual(err, []);
    for (const k of ['title', 'tagline', 'synopsis']) assert.ok(isL(s[k]), k);
    assert.ok(isL(s.cine.opening) && isL(s.cine.handoff), 'cinematic texts');
  });

  test(`${s.id}: handoff to Taiwan is complete and resolvable`, () => {
    const h = s.handoff;
    assert.ok(h.route.kind && isL(h.route.title) && isL(h.route.text), 'route');
    assert.ok(isL(h.entry.port), 'entry port');
    assert.match(h.entry.county, TW_COUNTY);
    if (h.entry.second) assert.match(h.entry.second.county, TW_COUNTY);
    assert.match(h.taiwan.scenario, /^tw\.sc\.[a-z_]+$/);
    assert.ok(sim.SCENARIOS[h.taiwan.simScenario], `sim scenario ${h.taiwan.simScenario}`);
    assert.ok(isL(h.taiwan.note));
    assert.ok(h.base.arrivalDay > 0 && h.base.seed >= 1 && h.base.intel >= 0 && h.base.intel <= 100);
    assert.ok(h.modifiers.length >= 3, 'choices must be able to change the Taiwan seed');
    for (const e of s.endings) {
      assert.ok(isL(e.taiwan), `${e.id} says how it colours the Taiwan phase`);
      const r = resolveHandoff(s, { endingId: e.id });
      assert.equal(r.scenario, h.taiwan.scenario);
      assert.ok(r.arrivalDay >= 1, `${e.id} arrival day`);
      assert.ok(r.seeds.length >= 1 && r.seeds.every((x) => TW_COUNTY.test(x.county) && x.n >= 1), `${e.id} seeds`);
      assert.ok(r.intel >= 0 && r.intel <= 100, `${e.id} intel`);
    }
    const outs = new Set(s.endings.map((e) => { const r = resolveHandoff(s, { endingId: e.id }); return `${r.arrivalDay}|${r.seeds.map((x) => x.n).join('+')}|${r.intel}`; }));
    assert.ok(outs.size >= 2, 'different endings give different Taiwan openings');
  });
}

test('routes to Taiwan vary across scenarios', () => {
  const kinds = new Set(SCENARIOS.map((s) => s.handoff.route.kind));
  assert.ok(kinds.size >= 6, `route kinds: ${[...kinds].join(', ')}`);
  const counties = new Set(SCENARIOS.map((s) => s.handoff.entry.county));
  assert.ok(counties.size >= 5, `entry counties: ${[...counties].join(', ')}`);
});

test('light events validate, are trilingual and never block play', () => {
  const { defs } = toEventDefs(LIGHT);
  for (const d of defs) { const r = sim.validateEventDef(d); assert.ok(r.ok, `${d.id}: ${r.errors?.join('; ')}`); }
  const err = [];
  for (const e of LIGHT) {
    assert.ok(e.light && !e.urgent && !e.major, e.id);
    assert.ok(e.choices.some((c) => !c.cost.funds && !c.cost.pc), `${e.id} free choice`);
    for (const [path, l] of leaves(e)) checkText(l, `${e.id}${path}`, err);
  }
  assert.deepEqual(err, []);
});
