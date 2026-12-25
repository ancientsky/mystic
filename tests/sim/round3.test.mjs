// Round 3: controller-facing options the campaign packs need (no core events, deferred verdicts, event throughput,
// direct effect lists, hidden actions, leak fixes, calibrated statements).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../../src/sim/index.js';
import { bestWorld } from './fixture.mjs';
import { resolveAll } from './bot.mjs';
import { taiwanWorld } from './natbot.mjs';

const stepN = (st, world, n, onOut) => { for (let d = 0; d < n && !st.ended; d++) { resolveAll(st, world); sim.step(st, world); const out = sim.drainOutbox(st); if (onOut) onOut(out); } return st; };
const ev = (id, o) => ({ id, titleKey: 'sim.ev.' + id + '.title', bodyKey: 'sim.ev.' + id + '.body', weight: 0, choices: [], ...o });
const T3 = (s) => ({ zh: s, en: s, ja: s });

test('coreEvents:false silences every built-in event, in both modes; a phantom run stays free of infections', async () => {
  const world = await bestWorld(), { world: tw } = await taiwanWorld();
  const core = new Set([...sim.CORE_EVENTS, ...sim.NATIONAL_EVENTS].map((d) => d.id));
  for (const [w, cfg] of [[world, { scenarioId: 'sarsx' }], [tw, { scenarioId: 'sarsx', mode: 'national', home: 'TWN' }], [tw, { scenario: 'null', mode: 'national', home: 'TWN', info: { feeds: ['nndss'], narrative: { seed: 0.05 } } }]]) {
    const st = stepN(sim.createGame(w, { seed: 'r3-a', coreEvents: false, ...cfg }), w, 150);
    assert.deepEqual(Object.keys(st.events.count).filter((k) => core.has(k)), [], 'no built-in event fired');
    if (cfg.scenario === 'null') assert.equal(st.main.tot.cum, 0);
    const again = sim.deserialize(sim.serialize(st)); assert.deepEqual(again.coreEv, []);
  }
  const on = stepN(sim.createGame(world, { seed: 'r3-a', scenarioId: 'sarsx' }), world, 150);
  assert.ok(Object.keys(on.events.count).some((k) => core.has(k)), 'the default still has them');
  // a seed effect cannot conjure a pathogen that does not exist
  const ph = sim.createGame(tw, { seed: 'r3-a2', scenario: 'null', mode: 'national', home: 'TWN', info: { feeds: ['nndss'] } });
  assert.equal(sim.applyEffects(ph, tw, [{ op: 'seed', x: 80, scope: 'home' }]).ok, true); stepN(ph, tw, 20);
  assert.equal(ph.main.tot.cum, 0);
});

test('the first random slot honours an explicit pacing', async () => {
  const world = await bestWorld();
  for (const seed of ['a', 'b', 'c', 'd', 'e', 'f']) {
    const slow = sim.createGame(world, { seed, scenarioId: 'sarsx', pacing: { gap: [40, 50], first: true } });
    assert.ok(sim.createGame(world, { seed, scenarioId: 'sarsx', pacing: { gap: [40, 50] }, coreEvents: false }).events.nextAt >= 40);
    assert.ok(sim.createGame(world, { seed, scenarioId: 'sarsx', pacing: { gap: [40, 50] } }).events.nextAt <= 11, 'unchanged unless asked for');
    assert.ok(slow.events.nextAt >= 40 && slow.events.nextAt <= 50, 'first slot ' + slow.events.nextAt);
    const plain = sim.createGame(world, { seed, scenarioId: 'sarsx' });
    assert.ok(plain.events.nextAt >= 6 && plain.events.nextAt <= 11);
    assert.deepEqual(slow.rng, plain.rng, 'the random stream is not disturbed');
  }
  assert.throws(() => sim.createGame(world, { seed: 'x', scenarioId: 'sarsx', pacing: { maxEventsPerDay: 0 } }), /bad_config/);
});

test('event throughput: maxEventsPerDay and overlap keep runner-scheduled story events from starving', async () => {
  const world = await bestWorld();
  const defs = []; for (let i = 0; i < 12; i++) defs.push(ev('q.' + i, { choices: [{ id: 'ok', labelKey: 'x', effects: [{ op: 'flag', name: 'q_' + i, x: 1 }] }] }));
  const mk = (pacing) => { const st = sim.createGame(world, { seed: 'r3-c', scenarioId: 'sarsx', coreEvents: false, extraEvents: defs, ...(pacing ? { pacing } : {}) }); for (const d of defs) sim.triggerEvent(st, world, d.id, { delay: 1 }); return st; };
  const one = mk(null); sim.step(one, world);
  assert.equal(one.pendingDecisions.length, 1, 'default: one event per day');
  const many = mk({ maxEventsPerDay: 5 }); sim.step(many, world);
  assert.deepEqual(many.pendingDecisions.map((d) => d.eventId), ['q.0', 'q.1', 'q.2', 'q.3', 'q.4'], 'five at once, in queue order');
  const twin = mk({ maxEventsPerDay: 5 }); sim.step(twin, world);
  assert.equal(sim.serialize(twin), sim.serialize(many), 'deterministic');
  stepN(many, world, 3); assert.equal(Object.keys(many.events.count).length, 12, 'all twelve delivered within three more days');
  // overlap: the controller may fire an event at once while another decision is still open
  const ov = mk({ overlap: true }); sim.step(ov, world);
  assert.equal(ov.pendingDecisions.length, 1);
  assert.deepEqual(sim.triggerEvent(ov, world, 'q.7', { now: true }), { ok: true, fired: true });
  assert.deepEqual(ov.pendingDecisions.map((d) => d.eventId), ['q.0', 'q.7']);
  assert.equal(sim.triggerEvent(one, world, 'q.7', { now: true }).ok, false, 'needs pacing.overlap');
  const back = sim.deserialize(sim.serialize(ov), { extraEvents: defs }); assert.deepEqual(back.evOpt, ov.evOpt);
});

test('applyEffects: validated, deterministic, recorded; hidden actions stay out of listActions', async () => {
  const { world } = await taiwanWorld();
  const act = { id: 'dir.fix', cat: 'policy', name: T3('Fix'), desc: T3('Fix it'), hidden: true, effects: [{ op: 'flag', name: 'dir_fix', x: 1 }] };
  assert.equal(sim.validateActionDef(act).ok, true); assert.equal(sim.validateActionDef({ ...act, hidden: 'yes' }).ok, false);
  const mk = () => sim.createGame(world, { seed: 'r3-d', scenarioId: 'sarsx', mode: 'national', home: 'TWN', meters: [{ id: 'proof', init: 10 }], extraActions: [act] });
  const a = mk(), b = mk();
  assert.ok(!sim.listActions(a, world).some((x) => x.id === 'dir.fix'));
  assert.ok(sim.listActions(a, world, null, { includeHidden: true }).some((x) => x.id === 'dir.fix'));
  assert.equal(sim.applyAction(a, world, { type: 'dir.fix' }).ok, true, 'a hidden action still works when called');
  const fx = [{ op: 'add', v: 'credibility', x: -0.05 }, { op: 'meter', id: 'proof', x: 15 }, { op: 'flag', name: 'story_x', x: 1 }, { op: 'seed', x: 30, scope: 'home' },
    { op: 'chance', p: 0.5, id: 'coin', then: [{ op: 'flag', name: 'heads', x: 1 }], else: [{ op: 'flag', name: 'tails', x: 1 }] }];
  const c0 = b.meters.cred;
  for (const g of [a, b]) { g.flags.dir_fix = 1; assert.deepEqual(sim.applyEffects(g, world, fx, { source: 'chapter-3' }), { ok: true }); }
  assert.ok(Math.abs(b.meters.cred - (c0 - 0.05)) < 1e-9); assert.equal(b.flags.story_x, 1); { let h = 0; for (const c of sim.getView(b, world).national.counties) h += b.main.E[0][c.ci]; assert.ok(h >= 25, 'home scope seeds the home country: ' + h); }
  assert.equal(sim.getView(b, world).national.meters.find((m) => m.id === 'proof').value, 25);
  const oc = sim.drainOutbox(b).find((e) => e.type === 'outcome'); assert.ok(oc && oc.event === 'chapter-3' && oc.id === 'coin');
  assert.equal(a.flags.heads, b.flags.heads); assert.equal(a.flags.tails, b.flags.tails);
  const r = sim.applyEffects(b, world, [{ op: 'eval', code: 'x' }]); assert.equal(r.ok, false); assert.ok(r.errors.length > 0);
  assert.equal(sim.applyEffects(b, world, [{ op: 'add', v: 't.trust', x: 0.1 }]).ok, false, 'target variables need a target');
  assert.equal(sim.applyEffects(b, world, [{ op: 'add', v: 't.trust', x: 0.1 }], { target: world.countries[sim.getView(b, world).national.counties[0].ci].id }).ok, true);
  assert.equal(sim.applyEffects(b, world, JSON.parse('[{"op":"flag","name":"__proto__","x":1}]')).ok, false, 'hostile keys are rejected');
  sim.deserialize(sim.serialize(b), { extraActions: [act] });
});

test('board: deferVerdicts holds judgement until the reveal; weights and the suggested reading are debug-only', async () => {
  const world = await bestWorld();
  const M = await import('../../src/data/mystery/index.js');
  const p = M.TRUTH_PACKAGES[0], axes = M.HYPOTHESIS_AXES.filter((a) => p.truth[a.id]), A = axes[0], B = axes[1];
  const wrong = B.options.map((o) => o.id || o).find((o) => o !== p.truth[B.id]), chips = M.BOARD_RULES.chips;
  const mk = (defer) => { const st = sim.createGame(world, { seed: 'r3-e', coreEvents: false, scenario: { id: 'mys-' + p.id, ...p.sim, hidden: true, publicId: 'diseasex', truth: p.truth, tools: p.tools },
    board: { axes: M.HYPOTHESIS_AXES, rules: M.BOARD_RULES, evidence: M.EVIDENCE, targeted: M.TARGETED_ACTIONS, ...(defer ? { deferVerdicts: true } : {}) } });
    for (const [ax, opt] of [[A, p.truth[A.id]], [B, wrong]]) { assert.equal(sim.applyAction(st, world, { type: 'board.setConfidence', axis: ax.id, chips: { [opt]: chips } }).ok, true); assert.equal(sim.applyAction(st, world, { type: 'board.commit', axis: ax.id, option: opt }).ok, true); }
    return st; };
  const news = (st, n) => { const keys = []; stepN(st, world, n, (out) => { for (const e of out) if (e.type === 'board') keys.push(e.key); }); return keys; };
  const eager = mk(false), ek = news(eager, 60);
  assert.ok(ek.includes('sim.board.news.vindicated') && ek.includes('sim.board.news.refuted'), 'default: judged at the act boundary');
  const late = mk(true), lk = news(late, 60);
  assert.ok(!lk.some((k) => /vindicated|refuted/.test(k)) && lk.includes('sim.board.news.checkpoint'), 'deferred: checkpoints without verdicts');
  assert.equal(sim.getView(late, world).board.axes.find((a) => a.id === A.id).committed.verdict, null);
  const v = sim.getView(late, world).board;
  assert.ok(!('suggested' in v) && v.evidence.every((e) => !('supports' in e)), 'no weights in the normal view');
  const dbg = sim.getView(late, world, { debug: true }).board; assert.ok('suggested' in dbg && dbg.evidence.every((e) => 'supports' in e));
  const again = sim.deserialize(sim.serialize(late)); assert.equal(again.board.rules.defer, 1);
  assert.deepEqual(sim.revealBoard(late, world), { ok: true, verdicts: 2 });
  const keys = sim.drainOutbox(late).filter((e) => e.type === 'board').map((e) => e.key);
  assert.deepEqual(keys.sort(), ['sim.board.news.refuted', 'sim.board.news.vindicated']);
  assert.equal(sim.revealBoard(late, world).verdicts, 0, 'idempotent');
  const end = mk(true); stepN(end, world, 30); sim.resign(end, world);
  assert.deepEqual([end.board.right, end.board.wrong], [1, 1], 'the end of the game is a reveal');
});

test('no default leaks the hidden origin', async () => {
  const world = await bestWorld();
  for (const seed of ['l1', 'l2', 'l3', 'l4']) {
    const st = sim.createGame(world, { seed, scenarioId: 'sarsx' }), origin = world.countries[st.main.origin].id;
    assert.equal(st.detect.detectDay, -1);
    const before = JSON.stringify(sim.listActions(st, world));
    // the same listing with the origin moved elsewhere must be identical: nothing depends on it before detection
    const twin = sim.deserialize(sim.serialize(st)); twin.main.origin = (st.main.origin + 7) % world.countries.length;
    assert.equal(JSON.stringify(sim.listActions(twin, world)), before, 'listActions does not depend on the true origin');
    const view = JSON.stringify(sim.getView(st, world));
    twin.main.origin = st.main.origin;
    assert.ok(!view.includes('"origin":"' + origin + '"'), 'the view does not carry the origin');
  }
});

test('info.statement takes a confidence and is scored for calibration; summary.info carries the denominators', async () => {
  const { world } = await taiwanWorld();
  const mk = () => sim.createGame(world, { seed: 'r3-g', scenario: 'null', mode: 'national', home: 'TWN', coreEvents: false, info: { feeds: ['nndss', 'web'], narrative: { seed: 0.05 } } });
  const say = (stance, conf) => { const st = mk(); const c0 = st.meters.cred; const r = sim.applyAction(st, world, { type: 'info.statement', stance, ...(conf === undefined ? {} : { conf }) }); return { st, r, d: st.meters.cred - c0 }; };
  assert.equal(say('deny', 40).r.ok, false); assert.equal(say('deny', 101).r.ok, false); assert.equal(say('deny', 'high').r.ok, false);
  const sure = say('confirm', 100), soft = say('confirm', 60), flip = say('confirm', 50), dflt = say('confirm');
  assert.ok(sure.d < soft.d && soft.d < 0 && Math.abs(flip.d) < 1e-9, `a firm false claim costs more (${sure.d}, ${soft.d}, ${flip.d})`);
  assert.ok(dflt.d < soft.d && dflt.d > sure.d, 'the default is 75 %');
  const right = say('deny', 90);
  assert.ok(right.st.info.nar.counter > say('deny', 60).st.info.nar.counter, 'a firm true denial carries further');
  sim.resign(sure.st, world); sim.resign(right.st, world);
  const s1 = sim.summarize(sure.st, world).info, s2 = sim.summarize(right.st, world).info;
  assert.deepEqual(s1.statements.map((x) => [x.conf, x.correct, x.score]), [[1, false, 0]]);
  assert.deepEqual(s2.statements.map((x) => [x.conf, x.correct, x.score]), [[0.9, true, 0.99]]);
  assert.equal(s2.calibration, 99);
  assert.ok(s1.popM > 20 && s1.popM < 26 && Math.abs(s1.population - s1.popM * 1e6) < 1000, 'home population in millions: ' + s1.popM);
  assert.ok(s1.harmPerMillion && typeof s1.harmPerMillion.visits === 'number');
});

test('balance guard: watching earns no triumph; national summary series exist', async () => {
  const { world } = await taiwanWorld();
  const st = sim.createGame(world, { seed: 'r3-h', scenarioId: 'ev71', mode: 'national', home: 'TWN' });
  for (let d = 0; d < 700 && !st.ended; d++) { resolveAll(st, world); sim.step(st, world); sim.drainOutbox(st); }
  if (!st.ended) sim.resign(st, world);
  const sum = sim.summarize(st, world);
  assert.equal(st.stats.actions, 0); assert.notEqual(sum.tone, 'triumphant', 'ending ' + sum.endingId);
  assert.ok(sum.homeSeries && sum.homeSeries.d.length > 10 && sum.trueHistory && sum.trueHistory.nodes.length > 0);
});
