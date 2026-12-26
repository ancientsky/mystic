// Author-B abroad content (Singapore, United States, United Kingdom): schema validity, trilingual completeness,
// scenario and decision counts, and the handoff contract. Tone and sources are in b-tone.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../../src/sim/index.js';
import { validateScenarioDef } from '../../src/sim/defs.js';
import { validateCaseFile, checkText } from '../../src/data/history/validate.js';
import { toEventDefs } from '../../src/data/taiwan/adapter.js';
import {
  toAbroadEventDefs, validateAbroadScenario, resolveHandoff, pickEnding, startFlags, holds, TONES, ROUTE_KINDS, AB_METERS,
} from '../../src/data/abroad/shared-b.js';
import * as SG from '../../src/data/abroad/sg/index.js';
import * as US from '../../src/data/abroad/us/index.js';
import * as UK from '../../src/data/abroad/uk/index.js';

const PACKS = {
  SG: { mod: SG, scenarios: SG.SG_SCENARIOS, casefiles: SG.SG_CASEFILES, light: SG.SG_LIGHT_EVENTS, inst: SG.SG_INSTITUTIONS, units: SG.SG_UNITS, focus: SG.SG_FOCUS, command: SG.SG_COMMAND },
  US: { mod: US, scenarios: US.US_SCENARIOS, casefiles: US.US_CASEFILES, light: US.US_LIGHT_EVENTS, inst: US.US_INSTITUTIONS, units: US.US_UNITS, focus: US.US_FOCUS, command: US.US_COMMAND },
  UK: { mod: UK, scenarios: UK.UK_SCENARIOS, casefiles: UK.UK_CASEFILES, light: UK.UK_LIGHT_EVENTS, inst: UK.UK_INSTITUTIONS, units: UK.UK_UNITS, focus: UK.UK_FOCUS, command: UK.UK_COMMAND },
};
const ALL = Object.values(PACKS).flatMap((p) => p.scenarios);
const isL = (o) => o && typeof o === 'object' && ['zh', 'en', 'ja'].every((k) => typeof o[k] === 'string' && o[k].trim().length > 0);
const decisions = (sc) => sc.events.filter((e) => e.choices.length > 0);
const COUNTY = /^TW-[A-Z]{3}$/;
const METERS = AB_METERS.map((m) => (typeof m === 'string' ? m : m.id ?? m[0]));

/** Every trilingual leaf under a value. */
function leaves(o, path = '', out = [], seen = new Set()) {
  if (!o || typeof o !== 'object' || seen.has(o)) return out;
  seen.add(o);
  if ('zh' in o || 'en' in o || 'ja' in o) { out.push([path, o]); return out; }
  for (const [k, v] of Object.entries(o)) leaves(v, `${path}.${k}`, out, seen);
  return out;
}

test('each country has a focus, a command summary, institutions and units', () => {
  for (const [cc, p] of Object.entries(PACKS)) {
    assert.match(p.focus, /^[A-Z]{3}$/, cc);
    assert.ok(isL(p.command), `${cc} command summary is trilingual`);
    assert.ok(p.inst.length >= 10, `${cc} institutions`);
    assert.equal(new Set(p.inst.map((i) => i.id)).size, p.inst.length, `${cc} institution ids are unique`);
    for (const i of p.inst) assert.ok(isL(i.name) && isL(i.role), `${i.id} is trilingual`);
    assert.ok(p.units.length >= 4, `${cc} units`);
    for (const u of p.units) assert.ok(isL(u.name) && u.pop > 0 && Number.isFinite(u.lat) && Number.isFinite(u.lon), u.id);
  }
});

test('at least three scenarios per country, including the chronic wasting disease scenario', () => {
  for (const [cc, p] of Object.entries(PACKS)) {
    assert.ok(p.scenarios.length >= 3 && p.scenarios.length <= 4, `${cc} has ${p.scenarios.length}`);
    for (const sc of p.scenarios) { assert.equal(sc.country, cc); assert.equal(sc.focus, p.focus); }
  }
  assert.equal(new Set(ALL.map((s) => s.id)).size, ALL.length, 'scenario ids are unique');
  const cwd = US.US_LONG_SEASON;
  assert.ok(US.US_SCENARIOS.includes(cwd));
  assert.ok(cwd.tags.includes('one-health') && cwd.tags.includes('prion'), 'tagged one-health and prion');
  assert.match(cwd.synopsis.en, /chronic wasting disease/i);
  assert.match(cwd.synopsis.en, /fiction|invented|imagin/i, 'the crossing is declared fictional');
  assert.equal(cwd.pathogen.fictional, true);
  assert.equal(cwd.handoff.route.kind, 'product', 'reaches Taiwan as a product, not a patient');
  assert.match(JSON.stringify(cwd.handoff.taiwan.events), /農業部/);
  assert.match(JSON.stringify(cwd.handoff.taiwan.events), /衛福部|衛生福利部/);
  for (const d of ['wildlife', 'ag', 'health'].map((k) => cwd.desks.find((x) => x.id.includes(k)))) assert.ok(d, 'wildlife, agriculture and health desks are all playable');
  assert.ok(cwd.desks.some((d) => d.institution === 'us.tribal'), 'a tribal nation is at the table');
});

for (const sc of ALL) {
  test(`${sc.id}: scenario schema`, () => {
    assert.deepEqual(validateAbroadScenario(sc), []);
    for (const k of ['title', 'tagline', 'synopsis', 'pov']) assert.ok(isL(sc[k]), k);
    assert.ok(isL(sc.origin.place) && Number.isFinite(sc.origin.lat) && Number.isFinite(sc.origin.lon));
    assert.ok(sc.acts.length >= 3 && sc.acts.length <= 4, 'three or four acts abroad');
    assert.ok(sc.desks.length >= 4, 'at least four playable desks');
    assert.ok(sc.objectives.length >= 2);
    assert.ok(['day', 'week'].includes(sc.timescale.unit));
  });

  test(`${sc.id}: fictional pathogen in the sim's format`, () => {
    assert.equal(sc.pathogen.fictional, true);
    assert.ok(isL(sc.pathogen.name) && isL(sc.pathogen.note));
    const r = validateScenarioDef(sc.pathogen.def);
    assert.ok(r.ok, JSON.stringify(r.errors));
    assert.match(sc.pathogen.def.id, /^ab_(sg|us|uk)_/);
    assert.match(`${sc.pathogen.name.en} ${sc.pathogen.def.desc.en}`, /fictional/i);
    assert.equal(sc.handoff.taiwan.pathogen.def, sc.pathogen.def.id, 'Taiwan phase continues with the same pathogen');
  });

  test(`${sc.id}: at least 25 decision events, all valid for the engine`, () => {
    const dec = decisions(sc);
    assert.ok(dec.length >= 25, `${dec.length} decisions`);
    assert.equal(new Set(sc.events.map((e) => e.id)).size, sc.events.length, 'event ids are unique');
    const { defs, locales } = toAbroadEventDefs(sc.events, { focus: sc.focus });
    assert.equal(defs.length, sc.events.length);
    for (const d of defs) { const r = sim.validateEventDef(d); assert.ok(r.ok, `${d.id}: ${r.errors}`); }
    for (const lang of ['zh-TW', 'en', 'ja']) assert.ok(Object.keys(locales[lang]).length >= sc.events.length * 2, lang);
    const deskIds = new Set([...sc.desks.map((d) => d.id), 'desk', 'narrator', 'comms']);
    const acts = new Set(sc.acts.map((a) => a.n));
    for (const e of dec) {
      assert.ok(e.choices.length >= 2 && e.choices.length <= 4, `${e.id} has 2-4 choices`);
      assert.ok(e.choices.some((c) => !c.req?.length && !(c.cost.funds || c.cost.pc)), `${e.id} has a free, unconditional choice`);
      assert.ok(deskIds.has(e.speaker), `${e.id} speaker ${e.speaker}`);
      assert.ok(acts.has(e.acts[0]) && acts.has(e.acts[1]), `${e.id} act`);
      assert.ok(e.choices.some((c) => c.effects.length > 0), `${e.id} has effects`);
    }
    for (const a of sc.acts) assert.ok(dec.filter((e) => e.acts[0] <= a.n && a.n <= e.acts[1]).length >= 3, `act ${a.n} has decisions`);
    for (const n of acts) if (n > 1) assert.ok(sc.events.some((e) => e.auto && e.id.endsWith(`.act${n}`)), `curtain for act ${n}`);
  });

  test(`${sc.id}: every decision has a real trade-off`, () => {
    for (const e of decisions(sc)) {
      const sig = e.choices.map((c) => JSON.stringify([c.effects, c.cost]));
      assert.ok(new Set(sig).size === sig.length, `${e.id}: two choices do the same thing`);
    }
  });

  test(`${sc.id}: trilingual and free of digits in narrative`, () => {
    const err = [];
    for (const ev of [...sc.events, ...sc.handoff.taiwan.events]) {
      for (const [k, t] of [['title', ev.title], ['body', ev.body], ...ev.choices.flatMap((c) => [[`${c.id}.label`, c.label], [`${c.id}.hint`, c.hint]])]) {
        assert.ok(isL(t), `${ev.id}.${k}`);
        checkText(t, `${ev.id}.${k}`, err);
        if (/[0-9０-９]/.test(t.zh + t.en + t.ja)) err.push(`${ev.id}.${k}: digits`);
      }
    }
    assert.deepEqual(err, []);
    for (const [path, t] of leaves(sc)) {
      assert.ok(isL(t), `${sc.id}${path} is missing a language`);
      assert.ok(!t.zh.includes('臺'), `${sc.id}${path}: use 台`);
      if (t.zh === t.en) continue; // codes such as "CWD-H" are the same in every language
      assert.ok(/[\u4e00-\u9fff]/.test(t.zh), `${sc.id}${path}: zh has no CJK`);
      assert.ok(/[\u3040-\u30ff\u4e00-\u9fff]/.test(t.ja), `${sc.id}${path}: ja is not Japanese`);
      if (t.zh.length > 8) assert.notEqual(t.ja, t.zh, `${sc.id}${path}: ja is a copy of zh`); // short kanji titles may coincide
      assert.ok(!/[\u3040-\u30ff\u4e00-\u9fff]/.test(t.en), `${sc.id}${path}: en contains CJK`);
    }
  });

  test(`${sc.id}: several endings, not all happy, each reachable in principle`, () => {
    assert.ok(sc.endings.length >= 4);
    assert.equal(new Set(sc.endings.map((e) => e.id)).size, sc.endings.length);
    for (const e of sc.endings) { assert.ok(TONES.includes(e.tone), e.id); assert.ok(isL(e.title) && isL(e.text), e.id); }
    assert.ok(sc.endings.some((e) => ['grim', 'pyrrhic', 'catastrophic'].includes(e.tone)), 'a hard ending exists');
    assert.ok(new Set(sc.endings.map((e) => e.tone)).size >= 3, 'at least three tones');
    const last = [...sc.endings].sort((a, b) => b.priority - a.priority).at(-1);
    assert.ok(!last.when || last.when.length === 0, 'lowest-priority ending is unconditional');
    assert.equal(pickEnding(sc, startFlags(sc)).id.startsWith(`ab.end.${sc.key}.`), true);
    // every flag an ending, objective or handoff rule reads can be set by some choice (or by a case file)
    const settable = new Set(sc.events.flatMap((e) => e.choices.flatMap((c) => (c.sets || []).map((f) => `ab.f.${f}`))));
    const cfFlags = new Set(PACKS[sc.country].casefiles.filter((c) => c.scenario === sc.id).flatMap((c) => Object.values(c.nodes).flatMap((n) => (n.effects || []).map((x) => x.key))));
    const reads = [...sc.endings.flatMap((e) => e.when || []), ...sc.objectives.flatMap((o) => o.rule), ...sc.handoff.rules.flatMap((r) => r.when)]
      .map((c) => c.flag || c.not?.flag).filter((f) => f && f.startsWith('ab.f.'));
    for (const f of reads) assert.ok(settable.has(f) || cfFlags.has(f), `${sc.id}: nothing sets ${f}`);
  });

  test(`${sc.id}: handoff is complete`, () => {
    const h = sc.handoff;
    assert.ok(ROUTE_KINDS.includes(h.route.kind), h.route.kind);
    for (const k of ['title', 'text', 'why']) assert.ok(isL(h.route[k]), `route.${k}`);
    assert.match(h.taiwan.ruleset, /^tw\.sc\.[a-z_]+$/);
    assert.ok(typeof h.taiwan.rulesetNote === 'string' && h.taiwan.rulesetNote.length > 20);
    assert.ok(isL(h.taiwan.briefing));
    assert.ok(h.taiwan.base.seeds.length >= 1);
    for (const s of h.taiwan.base.seeds) { assert.match(s.county, COUNTY); assert.ok(s.n >= 1); }
    assert.equal(h.knowledge.length, 5, 'five knowledge steps');
    assert.ok(h.rules.length >= 3, 'at least three rules tie choices abroad to Taiwan');
    for (const r of h.rules) { assert.ok(isL(r.note), r.id); assert.ok(r.when.length >= 1, r.id); for (const s of r.then.addSeeds || []) assert.match(s.county, COUNTY); }
    for (const e of sc.endings) assert.ok(h.endings[e.id] && isL(h.endings[e.id].text), `ending ${e.id} colours the Taiwan phase`);
    assert.equal(Object.keys(h.endings).length, sc.endings.length);
    assert.ok(h.taiwan.events.length >= 2, 'Taiwan-phase events');
    const tw = toEventDefs(h.taiwan.events, { homeScope: 'home' });
    for (const d of tw.defs) { const r = sim.validateEventDef(d); assert.ok(r.ok, `${d.id}: ${r.errors}`); }
    for (const ev of h.taiwan.events) assert.ok(JSON.stringify(ev.when ?? ev).includes(`ab_${sc.key}`), `${ev.id} is gated on the handoff flag`);
  });

  test(`${sc.id}: choices abroad change what reaches Taiwan`, () => {
    const base = startFlags(sc);
    const seedSum = (r) => r.seeds.reduce((a, s) => a + s.n, 0);
    const outs = [];
    for (const e of sc.endings) {
      const r = resolveHandoff(sc, base, e.id);
      assert.equal(r.ruleset, sc.handoff.taiwan.ruleset);
      assert.ok(r.flags.includes(`ab_${sc.key}`));
      assert.ok(r.arrivalDay >= sc.handoff.levers.minArrival && r.arrivalDay <= sc.handoff.levers.maxArrival);
      assert.ok(r.seeds.every((s) => COUNTY.test(s.county) && s.n >= 0));
      assert.ok(seedSum(r) >= 1, 'the outbreak always reaches Taiwan');
      outs.push(JSON.stringify([r.arrivalDay, r.seeds, r.meters]));
    }
    assert.ok(new Set(outs).size >= 3, 'endings produce at least three different Taiwan starts');
    const good = resolveHandoff(sc, { ...base, 'ab.h.lead': 4, 'ab.h.export': -4, 'ab.h.know': 5 }, null);
    const bad = resolveHandoff(sc, { ...base, 'ab.h.lead': -3, 'ab.h.export': 4, 'ab.h.know': 0 }, null);
    assert.ok(good.arrivalDay > bad.arrivalDay, 'lead time delays arrival');
    assert.ok(seedSum(good) < seedSum(bad), 'containment abroad shrinks the seed');
    assert.equal(good.knowledge, 5); assert.equal(bad.knowledge, 0);
    assert.ok(good.notes.length > bad.notes.length, 'knowledge arrives as notes');
    for (const r of sc.handoff.rules) {
      const on = { ...base }, off = { ...base };
      for (const c of r.when) {
        if (c.not?.flag) off[c.not.flag] = 1;
        else if (c.flag && c.op) { on[c.flag] = c.op.startsWith('<') ? c.x - 1 : c.x + 1; off[c.flag] = c.op.startsWith('<') ? c.x + 1 : c.x - 1; }
        else if (c.flag) on[c.flag] = 1;
      }
      assert.ok(holds(r.when, on), `rule ${r.id} can hold`);
      assert.ok(!holds(r.when, off), `rule ${r.id} can fail`);
      assert.notDeepEqual(resolveHandoff(sc, on, null), resolveHandoff(sc, off, null), `rule ${r.id} changes the outcome`);
    }
  });

  test(`${sc.id}: two or three investigation scenes`, () => {
    assert.ok(sc.casefiles.length >= 2 && sc.casefiles.length <= 3);
    const mine = PACKS[sc.country].casefiles;
    for (const id of sc.casefiles) {
      const cf = mine.find((c) => c.id === id);
      assert.ok(cf, `${id} exists`);
      assert.equal(cf.scenario, sc.id);
      assert.deepEqual(validateCaseFile(cf, { minEndings: 3 }), []);
      const fx = Object.values(cf.nodes).flatMap((n) => n.effects || []);
      assert.ok(fx.length >= 3, `${id}: its endings feed back into the scenario`);
      for (const { key, value } of fx) {
        assert.match(key, /^ab\.(m|h|f)\.[a-z_]+$/, `${id} effect ${key}`);
        assert.ok(Number.isFinite(value), `${id} effect ${key} value`);
        if (key.startsWith('ab.m.')) assert.ok(METERS.includes(key.slice(5)), `${id} meter ${key}`);
      }
    }
  });
}

test('case files: ids unique, all owned by a scenario, trilingual', () => {
  const all = Object.values(PACKS).flatMap((p) => p.casefiles);
  assert.equal(new Set(all.map((c) => c.id)).size, all.length);
  const declared = new Set(ALL.flatMap((s) => s.casefiles));
  for (const cf of all) {
    assert.ok(declared.has(cf.id), `${cf.id} is listed by its scenario`);
    for (const [path, t] of leaves(cf)) { assert.ok(isL(t), `${cf.id}${path}`); assert.ok(!t.zh.includes('臺'), `${cf.id}${path}`); }
  }
});

test('light events: six to ten per country, valid, trilingual, harmless', () => {
  for (const [cc, p] of Object.entries(PACKS)) {
    const scenes = p.light.filter((e) => e.choices.length > 0);
    assert.ok(scenes.length >= 6 && scenes.length <= 10, `${cc} has ${scenes.length} light scenes`);
    assert.equal(new Set(p.light.map((e) => e.id)).size, p.light.length);
    for (const d of toAbroadEventDefs(p.light, { focus: p.focus }).defs) { const r = sim.validateEventDef(d); assert.ok(r.ok, `${d.id}: ${r.errors}`); }
    const err = [];
    for (const ev of p.light) {
      assert.ok(ev.tags.includes('light') || ev.auto, ev.id);
      for (const t of [ev.title, ev.body, ...ev.choices.flatMap((c) => [c.label, c.hint])]) { assert.ok(isL(t), ev.id); checkText(t, ev.id, err); }
      for (const c of ev.choices) {
        assert.ok(!(c.cost.funds || c.cost.pc), `${ev.id}: light scenes are free`);
        for (const x of c.effects) assert.ok(!['seed', 'sim'].includes(x.op), `${ev.id}: light scenes never touch the epidemic`);
      }
    }
    assert.deepEqual(err, []);
  }
});
