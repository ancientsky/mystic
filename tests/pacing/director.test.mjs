// Pacing director (docs/PACING.md): the guarantees, on a virtual clock.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createDirector, beatOfEvent, phaseOf, QUIET_LIMIT, MODAL_BUDGET, paceModeOf, paceProfile } from '../../src/game/director.js';
import { MICRO_TASKS, pickMicroTask, microTaskStrings, tailOf, stageOf, microTarget } from '../../src/game/microtasks.js';
import { nextSteps } from '../../src/game/pacing.js';
import { PACING_STRINGS } from '../../src/game/pacing-strings.js';
import * as sim from '../../src/sim/index.js';
import { bestWorld } from '../sim/fixture.mjs';
import { worlds } from '../campaign-tw/harness.mjs';
import { buildTaiwanContent, SCENARIOS } from '../../src/campaign/taiwan/scenarios.js';

const rig = (tools = {}, on = true) => { let t = 0; const calls = []; const wrap = Object.fromEntries(Object.entries(tools).map(([k, f]) => [k, (c) => { const r = f(c); if (r) calls.push(k); return r; }])); const d = createDirector({ now: () => t, tools: wrap, enabled: on }); return { d, calls, run(sec, ctx = {}) { for (let i = 0; i < sec; i++) { t += 1; d.tick({ speed: 1, held: false, ...ctx }); } }, at: () => t, skip(s) { t += s; } }; };

test('pacing: a quiet minute never passes without an offer, at any speed', () => {
  for (const speed of [1, 2, 4]) {
    const r = rig({ suggest: () => true, micro: () => true, pull: () => false, accelerate: () => true });
    let last = 0; let worst = 0;
    for (let i = 0; i < 1800; i++) { r.run(1, { speed }); const n = r.calls.length; if (n !== last) { last = n; if (r.calls.at(-1) !== 'accelerate') r.d.beat(r.calls.at(-1) === 'micro' ? 'micro' : 'prompt', { cat: `c${n % 3}` }); } worst = Math.max(worst, r.d.quiet()); }
    assert.ok(worst <= QUIET_LIMIT[speed], `speed ${speed}: quiet for ${worst}s, limit ${QUIET_LIMIT[speed]}`);
    assert.ok(r.d.stats().gapLongest <= QUIET_LIMIT[speed]);
    assert.ok(new Set(r.calls).size >= 2, 'the offers rotate');
  }
});

test('pacing: when nothing can be offered the last resort is speed, which is given back on the next real beat', () => {
  let settled = 0; const r = rig({ suggest: () => false, micro: () => false, pull: () => false, accelerate: () => true, settle: () => { settled++; } });
  r.run(60); assert.deepEqual(r.calls, ['accelerate']); assert.ok(r.d.accelerated());
  r.d.beat('callout', { cat: 'news' }); assert.equal(settled, 0, 'a passing call-out does not stop the clock');
  r.d.beat('decision', { cat: 'x' }); assert.equal(settled, 1); assert.equal(r.d.accelerated(), false);
});

test('pacing: held time is not quiet time, and a disabled director only measures', () => {
  const r = rig({ suggest: () => true }); r.run(300, { held: true }); assert.equal(r.calls.length, 0); assert.equal(r.d.stats().gapLongest, 0);
  const off = rig({ suggest: () => true }, false); off.run(200); assert.equal(off.calls.length, 0); assert.equal(off.d.stats().gapLongest, 200);
});

test('pacing: two blocking screens in half a minute close the door on optional ones and push the next event back', () => {
  const asked = []; const r = rig({ defer: (c) => { asked.push(c.seconds); return true; } });
  r.d.modal(true); r.skip(6); r.d.modal(false); r.run(5); assert.ok(r.d.canInterrupt());
  r.d.modal(true); r.skip(6); r.d.modal(false); assert.equal(r.d.canInterrupt(), false);
  assert.deepEqual(asked, [MODAL_BUDGET.breather, MODAL_BUDGET.breather], 'a breather after each screen');
  r.run(1); assert.equal(asked.length, 3); assert.ok(asked[2] > 4 && asked[2] <= MODAL_BUDGET.window + 2, `defer ${asked[2]}s`);
  r.run(3); assert.equal(asked.length, 3, 'asked once per closed window');
  r.run(30); assert.ok(r.d.canInterrupt()); assert.equal(r.d.stats().modalsWorst30s, 2);
});

test('pacing: events are classified as beats; the run has a shape', () => {
  assert.deepEqual(beatOfEvent({ type: 'decision', category: 'science' }), { kind: 'decision', cat: 'science' });
  assert.equal(beatOfEvent({ type: 'objective', status: 'done' }).kind, 'goal');
  assert.equal(beatOfEvent({ type: 'news', milestone: 'first_death' }).kind, 'callout');
  assert.equal(beatOfEvent({ type: 'news', key: 'sim.news.routine' }), null);
  assert.equal(phaseOf(0.1, 0, false), 'calm'); assert.equal(phaseOf(0.4, 0.05, true), 'build'); assert.equal(phaseOf(0.8, 0, true), 'crisis'); assert.equal(phaseOf(0.35, -0.1, true), 'release');
});

test('pacing: every micro-task is a valid engine effect list in the global and the national game, in three languages', async () => {
  const base = await bestWorld(); const tw = await worlds(); const built = await buildTaiwanContent({ scenarioId: SCENARIOS[0].id, posting: 'central' });
  const strings = microTaskStrings();
  for (const [name, world, config] of [['global', base, { scenarioId: 'sarsx', seed: 'mt' }], ['taiwan', tw.world, { ...built.config, seed: 'mt' }]]) {
    for (const task of MICRO_TASKS) for (const o of task.options) {
      const st = sim.createGame(world, config); for (let i = 0; i < 5; i++) sim.step(st, world);
      if (o.effects.length) { const r = sim.applyEffects(st, world, o.effects, { source: `pace.${task.id}`, target: microTarget(sim.getView(st, world), world) ?? undefined }); assert.ok(r.ok, `${name} ${task.id}.${o.id}: ${JSON.stringify(r)}`); }
      for (const l of ['zh-TW', 'en', 'ja']) for (const k of [`pace.mt.${task.id}.t`, `pace.mt.${task.id}.b`, `pace.mt.${task.id}.o.${o.id}`, `pace.mt.${task.id}.r.${o.id}`]) assert.ok(strings[l][k]?.length > 1, `${l} ${k}`);
    }
  }
  const keys = Object.keys(PACING_STRINGS.en); for (const l of ['zh-TW', 'ja']) assert.deepEqual(Object.keys(PACING_STRINGS[l]), keys);
  for (const t of MICRO_TASKS) assert.ok(t.options.length === 1 || t.options.some((o) => o.effects.length), `${t.id} has a real choice`);
});

test('pacing: micro-tasks rotate category and register; preparedness comes before the first case and pays off after it', async () => {
  const world = await bestWorld(); const st = sim.createGame(world, { scenarioId: 'sarsx', seed: 'rot' }); sim.step(st, world);
  const v = sim.getView(st, world); assert.equal(stageOf(v), 'prep');
  const done = []; let lastCat = null; let lastRegister = null; const seen = [];
  for (let i = 0; i < 4; i++) { const t = pickMicroTask(v, { done, lastCat, lastRegister, rand: i / 4 }); assert.ok(t && t.stage === 'prep'); assert.notEqual(t.cat, lastCat); done.push(t.id); lastCat = t.cat; lastRegister = t.register; seen.push(t.id); }
  assert.equal(new Set(seen).size, 4); assert.equal(pickMicroTask(v, { done }), null, 'no repeats inside a run');
  const later = { ...v, global: { ...v.global, detected: true, repCases: 900 }, flags: { ...v.flags, 'pace.ppe': 1 }, sevenOneSeven: { detected: v.day } };
  assert.equal(pickMicroTask(later, { done: [] }).id, 'pay_stock', 'the contract signed before the outbreak is the first thing offered after it');
  assert.equal(pickMicroTask({ ...later, flags: {} }, { done: [], rand: 0 }).stage, 'active');
});

test('pacing: "what now" gives one to three concrete steps, and the tail of a run is recognised', async () => {
  const world = await bestWorld(); const st = sim.createGame(world, { scenarioId: 'sarsx', seed: 'steps' });
  for (let d = 0; d < 200 && !st.ended; d++) {
    if (!sim.step(st, world)) { const dec = sim.getView(st, world).pendingDecisions[0]; sim.resolveDecision(st, world, dec.id, (dec.choices.find((c) => c.available !== false) || dec.choices[0]).id); }
    if (d % 20 === 0) { const steps = nextSteps(sim.getView(st, world)); assert.ok(steps.length >= 1 && steps.length <= 3); for (const s of steps) { assert.equal(typeof s.key, 'string'); assert.equal(typeof s.panel, 'string'); } assert.equal(new Set(steps.map((s) => s.key)).size, steps.length); }
  }
  const v = sim.getView(st, world);
  assert.deepEqual(tailOf({ ...v, global: { ...v.global, detected: false } }), { tail: false, decided: false, reason: null });
  const quiet = { ...v, day: 400, sevenOneSeven: { detected: 20 }, global: { ...v.global, detected: true, newCases7: 0, rt: { est: 0.5, lo: 0.3, hi: 0.8 } }, history: { repCases: [10, 5000, 900, 0], width: [1, 1, 1, 1] } };
  assert.deepEqual(tailOf(quiet), { tail: true, decided: true, reason: 'zero' });
  assert.equal(tailOf({ ...quiet, global: { ...quiet.global, newCases7: 7 * 4000 } }).decided, false, 'a live epidemic is never offered for closing');
});

test('pacing: the gate keeps the budget whatever the days throw at it, in both modes, and drops nothing', () => {
  for (const mode of ['standard', 'relaxed']) for (let seed = 1; seed <= 40; seed++) {
    let t = 0; let s = seed * 7919; const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
    const d = createDirector({ now: () => t, mode }); let shown = 0; let asked = 0;
    for (let day = 0; day < 300; day++) {
      t += 0.4; d.tick({ speed: 4, held: false }); d.play();
      const stack = rnd() < 0.5 ? 1 + Math.floor(rnd() * 3) : 0; asked += stack;
      for (let i = 0; i < stack; i++) { const g = d.gate(); assert.ok(g.wait <= MODAL_BUDGET.window + MODAL_BUDGET.margin, `never waits longer than the window (${g.wait})`); if (i) assert.equal(g.wait, 0, 'a stack is one sitting'); t += g.wait; d.tick({ speed: 4, held: true }); d.modal(true); t += 0.5 + rnd() * 4; d.modal(false); shown++; }
    }
    assert.equal(shown, asked); assert.ok(d.stats().modalsWorst30s <= MODAL_BUDGET.max, `${mode} seed ${seed}: ${d.stats().modalsWorst30s}`);
  }
});

test('pacing: the relaxed mode waits longer, offers less and never touches the speed', () => {
  const count = (mode) => { let t = 0; const n = { suggest: 0, micro: 0, accelerate: 0 }; const tool = (k, ok) => () => { if (ok) { n[k]++; d.beat(k === 'micro' ? 'micro' : 'prompt'); } return ok; };
    const d = createDirector({ now: () => t, mode, tools: { suggest: tool('suggest', true), micro: tool('micro', true) } }); for (let i = 0; i < 1800; i++) { t++; d.tick({ speed: 1, held: false }); } return n.suggest + n.micro; };
  assert.ok(count('relaxed') < count('standard') * 0.75, `${count('relaxed')} against ${count('standard')}`);
  let t = 0; let sped = 0; const d = createDirector({ now: () => t, mode: 'relaxed', tools: { accelerate: () => { sped++; return true; } } }); for (let i = 0; i < 600; i++) { t++; d.tick({ speed: 1, held: false }); } assert.equal(sped, 0);
  assert.equal(paceModeOf(false), 'off'); assert.equal(paceModeOf('relaxed'), 'relaxed'); assert.equal(paceModeOf(undefined), 'standard');
  assert.deepEqual(paceProfile('global'), { micro: 'office', pull: true, accelerate: true, closing: true }); assert.deepEqual(paceProfile('unknown', { hourPaced: true }), { micro: 'unknown', pull: false, accelerate: false, closing: false });
  assert.equal(paceProfile('history').closing, true); assert.equal(paceProfile('abroad').micro, null);
});
