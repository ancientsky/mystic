// Scenario rules: engine-scale values, an explicit end, machine-readable objectives, and in-story Case File offers.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as sim from '../../src/sim/index.js';
import { SCENARIOS } from '../../src/sim/scenarios.js';
import { validateObjectiveDef } from '../../src/sim/defs.js';
import { validateCondition } from '../../src/sim/events.js';
import { bestWorld } from '../sim/fixture.mjs';
import { mergeWorld } from './engine-smoke.test.mjs';
import { buildTaiwan } from '../../src/data/taiwan/index.js';
import { ALL_TAIWAN_EVENTS } from '../../src/data/taiwan/events-all.js';
import { TW_METERS } from '../../src/data/taiwan/dsl.js';
import { TAIWAN_SCENARIOS } from '../../src/data/taiwan/scenarios-draft.js';
import { ECOMMERCE_SCENARIOS } from '../../src/data/taiwan/scenarios-ecommerce.js';
import { TAIWAN_CASEFILES } from '../../src/data/taiwan/casefiles/index.js';
import { REGION_PROFILES } from '../../src/data/taiwan/events-regional/profiles.js';
import { SCENARIO_RULES, POSTING_CASEFILES, objectiveDefs, caseFileOffers } from '../../src/data/taiwan/scenario-rules.js';

const ALL = [...TAIWAN_SCENARIOS, ...ECOMMERCE_SCENARIOS];
const flagsIn = (x) => [...JSON.stringify(x).matchAll(/"flag":"tw\.f\.(\w+)"/g)].map((m) => m[1]);

test('scenarios: engine-scale start, a real pathogen profile and an explicit end', () => {
  assert.equal(ALL.length, 11); assert.equal(Object.keys(SCENARIO_RULES).length, 11);
  const profiles = new Set(Object.values(SCENARIOS).map((s) => s.id));
  for (const s of ALL) {
    assert.ok(s.start.pc >= 30 && s.start.pc <= 100, `${s.id}: pc ${s.start.pc}`);
    assert.ok(s.start.maxDays >= 90 && s.start.maxDays <= 365, `${s.id}: maxDays`);
    assert.ok(profiles.has(s.simScenario), s.id);
  }
  assert.equal(ALL.find((s) => s.id === 'tw.sc.summer_classroom').simScenario, 'ev71');
});

test('scenarios: every objective is a valid engine objective whose flags something sets', () => {
  const settable = new Set(ALL_TAIWAN_EVENTS.flatMap((e) => e.choices.flatMap((c) => c.sets)));
  for (const s of ALL) {
    assert.equal(objectiveDefs(s).length, 3);
    for (const d of objectiveDefs(s)) {
      const r = validateObjectiveDef(d); assert.ok(r.ok, `${d.id}: ${r.errors}`);
      for (const f of flagsIn(d)) assert.ok(settable.has(f), `${d.id}: nothing sets ${f}`);
    }
    assert.deepEqual(Object.keys(SCENARIO_RULES[s.id.slice(6)].objectives).sort(), s.objectives.map((o) => o.id).sort(), s.id);
  }
});

test('case files: 34 indexed, every scenario says what it offers and when, and all are offered somewhere', () => {
  assert.equal(TAIWAN_CASEFILES.length, 34); assert.equal(new Set(TAIWAN_CASEFILES.map((c) => c.id)).size, 34);
  const byId = new Map(TAIWAN_CASEFILES.map((c) => [c.id, c])), used = new Set();
  assert.deepEqual(Object.keys(POSTING_CASEFILES).sort(), REGION_PROFILES.map((r) => r.id).sort());
  for (const [p, id] of Object.entries(POSTING_CASEFILES)) assert.ok(byId.get(id).tags.includes(`region-${p.slice(3)}`), `${p}: ${id}`);
  for (const s of ALL) {
    assert.equal(s.caseFiles.length, 2, `${s.id}: two core case files`);
    assert.equal(new Set(s.caseFileOffers.map((o) => o.id)).size, s.caseFileOffers.length, `${s.id}: duplicate offer`);
    for (const o of s.caseFileOffers) {
      used.add(o.id); assert.ok(byId.has(o.id), `${s.id}: ${o.id}`); assert.ok(['core', 'posting', 'joint', 'reserve'].includes(o.slot)); assert.ok(o.gap >= 0);
      assert.deepEqual(validateCondition(o.when, 'when', false), [], `${s.id}: ${o.id}`);
      if (o.slot === 'joint') assert.ok(byId.get(o.id).tags.includes('joint-investigation'), o.id);
      const day = Math.max(0, ...[...JSON.stringify(o.when).matchAll(/"v":"day","op":">=","x":(\d+)/g)].map((m) => +m[1]));
      assert.ok(day < s.start.maxDays, `${s.id}: ${o.id} can only open after the scenario ends`);
    }
    for (const p of ['central', ...REGION_PROFILES.map((r) => r.id)]) assert.ok(caseFileOffers(s, p).length >= 2, `${s.id} ${p}`);
  }
  assert.deepEqual(TAIWAN_CASEFILES.map((c) => c.id).filter((id) => !used.has(id)), [], 'case files no scenario offers');
});

test('scenarios: run in the engine to their own end, with every objective settled', async () => {
  const world = mergeWorld(await bestWorld(), buildTaiwan(JSON.parse(readFileSync(new URL('../../assets/geo/taiwan.json', import.meta.url), 'utf8'))));
  for (const s of ALL) {
    const { iso, flags, ...start } = s.start;
    const st = sim.createGame(world, { seed: s.id, scenarioId: s.simScenario, difficulty: 'officer', mode: 'national', home: 'TWN', startISO: iso, flagPrefix: 'tw', coreEvents: false,
      meters: TW_METERS.map((m) => ({ id: m.id, init: m.init, good: m.good, name: m.name })), start: { ...start, flags: Object.fromEntries(flags.map((f) => [`tw.f.${f}`, 1])) }, extraObjectives: objectiveDefs(s) });
    assert.equal(st.res.pc, s.start.pc, s.id); assert.deepEqual(st.contentSkipped?.objectives ?? [], [], s.id);
    const seen = {};
    for (let d = 0; d <= s.start.maxDays + 1 && !st.ended; d++) {
      sim.step(st, world);
      for (const p of [...st.pendingDecisions]) for (const c of sim.CORE_EVENTS.find((x) => x.id === (p.eventId ?? p.event ?? p.def)).choices) if (sim.resolveDecision(st, world, p.id, c.id).ok) break;
      for (const o of st.objectives.active) if (o.tpl.startsWith('tw.ob.')) seen[o.tpl] = 1;
    }
    assert.ok(st.ended && st.day <= s.start.maxDays, `${s.id}: still running on day ${st.day}`);
    assert.equal(st.objectives.active.filter((o) => o.fixed).length, 0, `${s.id}: standing goals left open`);
    assert.equal(Object.keys(seen).length, 3, `${s.id}: only ${Object.keys(seen)} became active`);
  }
});
