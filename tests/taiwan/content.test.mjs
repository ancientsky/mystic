import test from 'node:test';
import assert from 'node:assert/strict';
import { TAIWAN_CASEFILES } from '../../src/data/taiwan/casefiles/index.js';
import { INSTITUTIONS, CODEX_CATEGORIES } from '../../src/data/taiwan/institutions.js';
import { TAIWAN_ACTIONS, ACTION_CATEGORIES, ACTION_SCOPES, MODEL_TARGETS } from '../../src/data/taiwan/actions-draft.js';
import { TAIWAN_SCENARIOS } from '../../src/data/taiwan/scenarios-draft.js';
import { TAIWAN_EVENTS } from '../../src/data/taiwan/events-draft.js';
import { FRONTLINE_EVENTS } from '../../src/data/taiwan/events-frontline.js';
import { PHASES, PATHOGEN_TYPES, TW_METERS } from '../../src/data/taiwan/dsl.js';
import { buildTaiwan } from '../../src/data/taiwan/index.js';
import { checkText, validateCaseFiles } from '../../src/data/history/validate.js';
import { SCENARIOS } from '../../src/sim/scenarios.js';
import { validateEventDef } from '../../src/sim/index.js';

const unique = (list, what) => assert.equal(new Set(list.map((x) => x.id)).size, list.length, `duplicate ${what} id`);
const text = (pairs) => { const e = []; for (const [t, at] of pairs) { checkText(t, at, e); if (t?.zh?.includes('臺')) e.push(`${at}: 臺`); } assert.deepEqual(e, []); };
const nodeIds = new Set(buildTaiwan(null).nodes.map((n) => n.id));

test('case files: at least eight, valid, frontline', () => {
  assert.ok(TAIWAN_CASEFILES.length >= 8);
  assert.deepEqual(validateCaseFiles(TAIWAN_CASEFILES, { minNodes: 15, maxNodes: 30, minEndings: 3 }), []);
  for (const c of TAIWAN_CASEFILES) assert.equal(c.kind, 'frontline', c.id);
});

test('institutions glossary', () => {
  assert.ok(INSTITUTIONS.length >= 25); unique(INSTITUTIONS, 'codex');
  const ids = new Set(INSTITUTIONS.map((i) => i.id));
  text(INSTITUTIONS.flatMap((i) => [[i.name, i.id], [i.text, i.id]]));
  for (const i of INSTITUTIONS) {
    assert.ok(CODEX_CATEGORIES[i.category], i.id); assert.ok(i.sources.length, i.id);
    for (const r of i.related) assert.ok(ids.has(r) && r !== i.id, `${i.id} -> ${r}`);
  }
});

test('actions: 40+, consistent and understood by the engine DSL', () => {
  assert.ok(TAIWAN_ACTIONS.length >= 40); unique(TAIWAN_ACTIONS, 'action');
  const ids = new Set(TAIWAN_ACTIONS.map((a) => a.id)), meters = new Set(TW_METERS.map((m) => m.id));
  text(TAIWAN_ACTIONS.flatMap((a) => ['name', 'desc', 'note'].map((k) => [a[k], `${a.id}.${k}`])));
  const used = new Set();
  for (const a of TAIWAN_ACTIONS) {
    used.add(a.category);
    assert.ok(ACTION_CATEGORIES[a.category] && ACTION_SCOPES.includes(a.scope), a.id);
    assert.ok(a.phases.length && a.effects.length && a.model.length && a.pathogens.every((p) => PATHOGEN_TYPES.includes(p)), a.id);
    assert.ok(a.cost.funds >= 0 && a.cost.pc >= 0 && a.cost.staff >= 0, a.id);
    for (const r of [...a.requires, ...a.excludes]) assert.ok(ids.has(r) && r !== a.id, `${a.id} -> ${r}`);
    for (const m of a.model) {
      assert.ok(Number.isFinite(m.by ?? m.efficacy), a.id);
      if (m.meter) assert.ok(meters.has(m.meter)); else if (m.route) assert.ok(PATHOGEN_TYPES.includes(m.route)); else assert.ok(MODEL_TARGETS.includes(m.reduces ?? m.boosts), a.id);
    }
    const fxs = JSON.parse(JSON.stringify(a.effects).replaceAll('"home"', '"region"'));
    const ev = { id: a.id, category: 'taiwan', titleKey: 'a', bodyKey: 'b', target: { kind: 'country' }, choices: [{ id: 'go', labelKey: 'c', effects: fxs }] };
    assert.deepEqual(validateEventDef(ev).errors, [], a.id);
  }
  assert.equal(used.size, Object.keys(ACTION_CATEGORIES).length);
});

test('scenarios: 6–8, resolvable and startable', () => {
  assert.ok(TAIWAN_SCENARIOS.length >= 6 && TAIWAN_SCENARIOS.length <= 8); unique(TAIWAN_SCENARIOS, 'scenario');
  const sims = new Set((Array.isArray(SCENARIOS) ? SCENARIOS : Object.values(SCENARIOS)).map((s) => s.id));
  const phases = new Set(PHASES.map((p) => p.id)), meters = new Set(TW_METERS.map((m) => m.id)), cases = new Set(TAIWAN_CASEFILES.map((c) => c.id));
  const settable = new Set([...TAIWAN_EVENTS, ...FRONTLINE_EVENTS].flatMap((e) => e.choices.flatMap((c) => c.sets)));
  text(TAIWAN_SCENARIOS.flatMap((s) => [[s.title, s.id], [s.tagline, s.id], [s.briefing, s.id], [s.history.title, s.id], [s.history.text, s.id], ...s.objectives.map((o) => [o.text, `${s.id}.${o.id}`])]));
  for (const s of TAIWAN_SCENARIOS) {
    assert.ok(sims.has(s.simScenario), s.id); assert.ok(phases.has(s.start.phase), s.id); assert.ok(s.history.sources.length, s.id);
    assert.ok(s.difficulty >= 1 && s.difficulty <= 5 && /^20(2[7-9]|3\d)-\d\d-\d\d$/.test(s.start.iso), s.id);
    for (const x of s.start.seeds) assert.ok(nodeIds.has(x.county) && x.n > 0, `${s.id} ${x.county}`);
    for (const k of Object.keys(s.start.meters)) assert.ok(meters.has(k), `${s.id} ${k}`);
    for (const c of s.caseFiles) assert.ok(cases.has(c), `${s.id} ${c}`);
    assert.equal(s.objectives.length, 3);
    const flags = [...s.start.flags, ...s.objectives.flatMap((o) => [...o.when.matchAll(/\bf\.(\w+)/g)].map((m) => m[1]))];
    for (const f of flags) assert.ok(settable.has(f), `${s.id}: nothing sets ${f}`);
  }
});
