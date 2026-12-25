// Round 2: national mode, era rules, hidden truths + evidence board, content attachment, the information layer,
// aftermath, DSL extensions, milestones and the after-action series.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../../src/sim/index.js';
import { bestWorld } from './fixture.mjs';
import { sensibleBot, runGame, resolveAll } from './bot.mjs';
import { taiwanWorld, taiwanConfig, playNational } from './natbot.mjs';

const stepN = (st, world, n, each, onOut) => { for (let d = 0; d < n && !st.ended; d++) { resolveAll(st, world); if (each) each(st); sim.step(st, world); const out = sim.drainOutbox(st); if (onOut) onOut(out); } return st; };
const homePeople = (st, world) => { let s = 0; const m = st.main; for (let i = 0; i < world.countries.length; i++) s += m.S[i] + m.R[i] + m.D[i] + m.V[i] + m.H[i] + (m.Hd ? m.Hd[i] : 0) + m.E.reduce((a, e) => a + e[i], 0) + m.I.reduce((a, e) => a + e[i], 0); return s; };

test('national: deterministic, serialisable, and the content pack re-attaches by hash', async () => {
  const { world } = await taiwanWorld();
  const { config, content } = await taiwanConfig('tw.sc.first_flight', { seed: 'r2-a' });
  const a = playNational(world, config, 'mitigate', { days: 70 }).st, b = playNational(world, config, 'mitigate', { days: 70 }).st;
  assert.equal(sim.serialize(a), sim.serialize(b), 'same seed and inputs give the same state');
  const str = sim.serialize(a);
  assert.ok(str.length < 900e3, 'save stays small: ' + str.length);
  assert.ok(!str.includes('"effects"') && !str.includes('"weight"'), 'definitions are not stored in the save');
  const bare = sim.deserialize(str);
  assert.equal(sim.contentStatus(bare).needed, true); assert.equal(sim.contentStatus(bare).attached, false);
  const full = sim.deserialize(str, content);
  assert.equal(sim.contentStatus(full).attached, true);
  stepN(a, world, 25); stepN(full, world, 25);
  assert.equal(sim.serialize(full), sim.serialize(a), 'a reloaded game continues identically');
  assert.throws(() => sim.deserialize(str.replace('"day":', '"__proto__":{"x":1},"day":')), /sim\.save\.invalid/);
});

test('national: three strategies reach distinct endings and outcomes; home series and true history are in the summary', async () => {
  const { world } = await taiwanWorld();
  const out = {};
  for (const s of ['passive', 'mitigate', 'eliminate']) out[s] = playNational(world, { seed: 'r2-b', scenarioId: 'sarsx' }, s, { days: 700 });
  const dpm = (r) => r.summary.national.deathsPerMillion;
  assert.ok(out.passive.st.ended && out.passive.summary.won === false, 'doing nothing loses: ' + out.passive.st.ended?.endingId);
  assert.ok(dpm(out.passive) > 20 * Math.max(1, dpm(out.mitigate)), `passive ${dpm(out.passive)} vs mitigate ${dpm(out.mitigate)} deaths per million`);
  assert.ok(dpm(out.eliminate) <= dpm(out.mitigate) + 1, 'elimination costs the fewest lives');
  assert.ok(new Set(Object.values(out).map((r) => r.st.ended?.endingId || 'running')).size >= 2, 'endings differ');
  const sum = out.passive.summary, hs = sum.homeSeries;
  assert.ok(hs && hs.d.length === hs.infections.length && hs.d.length === hs.counterfactualDeaths.length);
  const tot = (a, w) => a.reduce((s, x, i) => s + x * w[i], 0);
  assert.ok(Math.abs(tot(hs.deaths, hs.w) - sum.national.deaths) <= Math.max(5, 0.02 * sum.national.deaths), 'home death series adds up to the home total');
  assert.ok(tot(hs.infections, hs.w) > tot(hs.reported, hs.w), 'true infections exceed reported cases');
  const th = sum.trueHistory;
  assert.ok(th && th.nodes.length > 0 && th.nodes.length <= 12 && th.nodes[0].true.length === th.weeks && th.nodes[0].reported.length === th.weeks && th.rest.true.length === th.weeks);
  assert.ok(!JSON.stringify(sim.getView(out.mitigate.st, world)).includes('"thist"'));
});

test('national: population is conserved; border and tracing levers matter', async () => {
  const { world } = await taiwanWorld();
  const st = sim.createGame(world, { seed: 'r2-c', scenarioId: 'sarsx', mode: 'national', home: 'TWN' });
  const p0 = homePeople(st, world); stepN(st, world, 150);
  assert.equal(homePeople(st, world), p0, 'nobody appears or vanishes');
  const run = (tier) => { const g = sim.createGame(world, { seed: 'r2-c2', scenarioId: 'sarsx', mode: 'national', home: 'TWN' }); if (tier) assert.equal(sim.applyAction(g, world, { type: 'nat.border.tier', region: 'all', tier }).ok, true); stepN(g, world, 120); return g.nat.agg.cum; };
  const open = run(0), shut = run(3);
  assert.ok(shut < open * 0.5, `a closed border delays the epidemic at home (${shut} vs ${open})`);
  const v = sim.getView(stepN(sim.createGame(world, { seed: 'r2-c3', scenarioId: 'sarsx', mode: 'national', home: 'TWN' }), world, 200), world).national;
  assert.ok(v && v.tracing && v.tracing.load > 1, 'an unchecked epidemic saturates contact tracing');
  assert.ok(sim.listActions(sim.createGame(world, { seed: 'x', scenarioId: 'sarsx', mode: 'national', home: 'TWN' }), world).some((a) => a.id === 'nat.alert'));
});

test('eras: a 1918-like era gates modern tools and still plays to an end', async () => {
  const world = await bestWorld();
  const era = { year: 1918, tech: { deny: ['*'], speed: 0.2 }, actions: { deny: ['cat:research', 'surv.upgrade:genomic', 'surv.upgrade:wastewater'] }, travel: { air: 0.02, sea: 1.2 }, health: { beds: 0.5, care: 0.5, ipc: 0.5 }, info: { delay: 5 } };
  const r = sim.validateEraDef(era); assert.equal(r.ok, true, JSON.stringify(r.errors));
  const st = sim.createGame(world, { seed: 'r2-d', scenarioId: 'fluh5', era });
  assert.equal(sim.getView(st, world).era.year, 1918);
  const res = sim.applyAction(st, world, { type: 'surv.upgrade', program: 'genomic' });
  assert.equal(res.ok, false); assert.equal(res.reason, 'sim.reason.era_unavailable');
  const modern = stepN(sim.createGame(world, { seed: 'r2-d', scenarioId: 'fluh5' }), world, 160), old = stepN(st, world, 160);
  assert.ok(old.day === 160 || old.ended);
  assert.notEqual(old.main.tot.cum, modern.main.tot.cum, 'the era changes the course of the epidemic');
  assert.equal(sim.validateEraDef({ year: 'x' }).ok, false);
  assert.equal(sim.validateEraDef({ year: 1918, tech: { ['__proto__']: 1 } }).ok, false);
});

test('validators reject malformed and hostile definitions', () => {
  assert.equal(sim.validateActionDef({ id: 'x.y', cat: 'policy', name: { zh: '甲', en: 'Y', ja: 'ワイ' }, effects: [{ op: 'add', v: 'trust', x: 0.1 }] }).ok, true);
  assert.equal(sim.validateActionDef({ id: 'npi.recommend', name: { zh: '甲', en: 'Y', ja: 'ワイ' }, effects: [] }).ok, false, 'cannot shadow a built-in action');
  assert.equal(sim.validateActionDef({ id: 'x.z', name: { zh: '甲', en: 'Y', ja: 'ワイ' }, effects: [{ op: 'eval', code: '1' }] }).ok, false);
  assert.equal(sim.validateActionDef(JSON.parse('{"id":"x.q","name":{"en":"Y"},"effects":[],"__proto__":{"a":1}}')).ok, false);
  assert.equal(sim.validateEndingDef({ id: 'e.one', tone: 'grim', outcome: 'endemic', when: { flag: 'a' }, title: { zh: '題', en: 'T', ja: '題' }, epilogue: { zh: '完', en: 'End', ja: '終' } }).ok, true);
  assert.equal(sim.validateEndingDef({ id: 'e.two', tone: 'sparkly', when: {} }).ok, false);
  assert.equal(sim.validateObjectiveDef({ id: 'o.one', titleKey: 'sim.obj.o_one.title', descKey: 'sim.obj.o_one.desc', when: { v: 'day', op: '>=', x: 5 }, done: { flag: 'a' }, days: 30 }).ok, true);
  assert.equal(sim.validateObjectiveDef({ id: 'o.two', done: 'please' }).ok, false);
  assert.equal(sim.validateScenarioDef({ id: 's.one', base: 'sarsx', over: { r0: 99 } }).ok, false);
  assert.equal(sim.validateBoardDef({ axes: [{ id: 'a', options: ['x'] }] }).ok, false);
  assert.equal(sim.validateInfoConfig({ feeds: ['nndss', { id: 'mine' }] }).ok, false, 'unknown feed needs a role');
  assert.equal(sim.validateInfoConfig({ phantom: 'make-it-up' }).ok, false);
  assert.equal(sim.validateEventDef({ id: 'x.e', titleKey: 't', bodyKey: 'b', choices: [], effects: [{ op: 'add', v: 'trust', x: 0.1, when: { flag: 'a' } }, { op: 'pheic' }, { op: 'integrity', sys: 'nndss', event: 'verify' }] }).ok, true);
  assert.equal(sim.validateEventDef({ id: 'x.f', titleKey: 't', bodyKey: 'b', choices: [], effects: [{ op: 'integrity', sys: 'nndss', event: 'exploit' }] }).ok, false);
});

test('hidden truths: non-transmissible packages leave fingerprints, the board scores without leaking, events pass through', async () => {
  const world = await bestWorld();
  const M = await import('../../src/data/mystery/index.js');
  const defs = M.EVENTS.map((e) => M.logic.toSimEventDef(e));
  for (const d of defs) assert.equal(sim.validateEventDef(d).ok, true, d.id);
  const board = { axes: M.HYPOTHESIS_AXES, rules: M.BOARD_RULES, evidence: M.EVIDENCE, targeted: M.TARGETED_ACTIONS };
  const mk = (p, seed) => sim.createGame(world, { seed, scenario: { id: 'mys-' + p.id, ...p.sim, hidden: true, publicId: 'diseasex', truth: p.truth, tools: p.tools }, board, extraEvents: defs });
  for (const p of M.TRUTH_PACKAGES) {
    const st = mk(p, 'r2-e' + p.id);
    const view = JSON.stringify(sim.getView(st, world));
    assert.ok(!view.includes('mys-' + p.id) && !view.includes('"truth"'), 'the view does not name the package');
    assert.equal(sim.getView(st, world).scenario.id, 'diseasex');
    if ((p.sim.over?.r0 ?? 1) !== 0) continue;
    const anomalies = [];
    stepN(st, world, 240, null, (out) => { for (const e of out) if (e.type === 'anomaly') anomalies.push(e.anomaly); });
    // strict lockdown everywhere must not change a non-transmissible exposure: compare with a locked-down twin
    const twin = mk(p, 'r2-e' + p.id); sim.applyHook(twin, world, { hook: 'lockdown', strength: 3 }); stepN(twin, world, 240);
    assert.ok(st.main.tot.cum > 0 && Math.abs(twin.main.tot.cum - st.main.tot.cum) <= 0.25 * st.main.tot.cum, `package ${p.id}: restrictions do not change who was exposed (${twin.main.tot.cum} vs ${st.main.tot.cum})`);
    assert.ok(st.main.strains.length === 1, 'nothing transmissible evolves');
  }
  // board: commit the truth on one axis and a wrong answer on another
  const p = M.TRUTH_PACKAGES[0], st = mk(p, 'r2-e-board'), axes = M.HYPOTHESIS_AXES.filter((a) => p.truth[a.id]);
  const right = axes[0], wrong = axes[1], wrongOpt = wrong.options.map((o) => o.id || o).find((o) => o !== p.truth[wrong.id]);
  const chips = M.BOARD_RULES.chips;
  assert.equal(sim.applyAction(st, world, { type: 'board.setConfidence', axis: right.id, chips: { [p.truth[right.id]]: chips } }).ok, true);
  assert.equal(sim.applyAction(st, world, { type: 'board.setConfidence', axis: wrong.id, chips: { [wrongOpt]: chips } }).ok, true);
  assert.equal(sim.applyAction(st, world, { type: 'board.setConfidence', axis: right.id, chips: { [p.truth[right.id]]: chips + 1 } }).ok, false);
  sim.resign(st, world);
  const b = sim.summarize(st, world).board;
  assert.ok(b && b.axes[right.id].brier < b.axes[wrong.id].brier, 'calibration rewards the true hypothesis');
  assert.equal(b.axes[right.id].truth, p.truth[right.id], 'the truth is revealed after the game');
  // weight-0 story events only fire when the runner asks; mys.* flags are plain flags
  const g = mk(p, 'r2-e-ev'); stepN(g, world, 5);
  const free = defs.find((d) => !d.when && !d.modes && !d.target && d.minDay === undefined);
  assert.equal(sim.triggerEvent(g, world, free.id, { delay: 1 }).ok, true);
  assert.equal(sim.triggerEvent(g, world, 'no.such.event').ok, false);
  stepN(g, world, 3);
  assert.ok((g.events.count[free.id] || 0) === 1, 'a triggered story event fired once');
});

test('applyHook: documented hooks move the simulation in the stated direction', async () => {
  const world = await bestWorld();
  const base = () => stepN(sim.createGame(world, { seed: 'r2-f', scenarioId: 'sarsx' }), world, 40);
  const a = base(), b = base();
  for (const hook of sim.EVENT_SIM_HOOKS) assert.equal(sim.applyHook(sim.createGame(world, { seed: 'h', scenarioId: 'sarsx' }), world, { hook, strength: 1 }).ok, true, hook);
  assert.equal(sim.applyHook(a, world, { hook: 'nonsense' }).ok, false);
  sim.applyHook(b, world, { hook: 'ipc', strength: 3 }); sim.applyHook(b, world, { hook: 'trace', strength: 3 }); sim.applyHook(b, world, { hook: 'lockdown', strength: 3 });
  stepN(a, world, 80); stepN(b, world, 80);
  assert.ok(b.main.tot.cum < a.main.tot.cum, `control hooks slow transmission (${b.main.tot.cum} < ${a.main.tot.cum})`);
});

test('information layer: a phantom outbreak has zero infections, real harm, and a defender can dispel it', async () => {
  const { world } = await taiwanWorld();
  const info = { phantom: 'batch-injected', feeds: ['nndss', 'lis', 'web', 'social', 'hotline', 'his'], narrative: { seed: 0.02 }, batches: [{ day: 3, n: 2300, feed: 'nndss' }],
    incidents: [{ day: 5, kind: 'site_hijack', days: 20 }, { day: 8, kind: 'botnet', days: 60 }, { day: 12, kind: 'ransomware', days: 30 }, { day: 15, kind: 'deepfake', days: 20 }] };
  const mk = () => sim.createGame(world, { seed: 'r2-g', mode: 'national', home: 'TWN', scenario: 'null', info });
  const act = (s, a) => sim.applyAction(s, world, a);
  const passive = stepN(mk(), world, 400);
  assert.equal(passive.main.tot.cum, 0, 'no pathogen: nobody is ever infected');
  assert.ok(passive.main.tot.rep >= 2300, 'yet the official count shows cases');
  assert.ok(passive.info.harm.deaths > 0 && passive.info.harm.visits > 1e5, 'and the panic alone hurts people');
  assert.equal(passive.ended?.endingId, 'phantom_panic');
  // hidden from the view until verified
  const g = stepN(mk(), world, 4), v = sim.getView(g, world);
  assert.equal(v.info.feeds.find((f) => f.id === 'nndss').status, 'trusted', 'an attack does not announce itself');
  assert.ok(!JSON.stringify(v).includes('"fabTot"') && !JSON.stringify(v.info).includes('compromised'));
  assert.equal(act(g, { type: 'info.restore', feed: 'nndss' }).reason, 'sim.reason.not_verified');
  const defender = stepN(g, world, 400, (s) => {
    if (s.day === 5) { act(s, { type: 'info.prebunk' }); assert.equal(act(s, { type: 'info.verify', feed: 'nndss' }).ok, true); }
    if (s.day % 5 === 0) act(s, { type: 'info.counter' });
    if (s.day === 6) act(s, { type: 'info.contain', feed: 'web' });
    if (s.day === 9) { act(s, { type: 'info.takedown' }); act(s, { type: 'info.restore', feed: 'nndss' }); act(s, { type: 'info.restore', feed: 'web' }); }
    if (s.day === 13) act(s, { type: 'info.downtime', feed: 'his' });
    if (s.day === 16) for (const q of s.info.inc) if (q.kind === 'deepfake' && q.st === 0) act(s, { type: 'info.rebut', incident: q.id });
  });
  assert.equal(defender.info.purged, 2300, 'verification purges every fabricated record');
  assert.equal(defender.main.tot.rep, 0);
  assert.ok(defender.info.nar.peak < passive.info.nar.peak && defender.info.harm.deaths < passive.info.harm.deaths);
  assert.ok(['phantom_dispelled', 'phantom_scars'].includes(defender.ended?.endingId), defender.ended?.endingId);
  const s = sim.summarize(defender, world).info;
  assert.equal(s.pathogenPresent, false); assert.equal(s.fabricated, 2300); assert.equal(s.stillInCounts, 0);
  // save / load round trip keeps the layer
  const again = sim.deserialize(sim.serialize(g));
  assert.deepEqual(again.info.feeds, g.info.feeds);
  // masked: a real pathogen whose reports are suppressed is under-counted until the feed is restored
  const masked = stepN(sim.createGame(world, { seed: 'r2-g2', mode: 'national', home: 'TWN', scenarioId: 'sarsx', info: { phantom: 'suppress-true', feeds: [{ id: 'nndss', status: 'compromised', sup: 0.9 }] } }), world, 120);
  const plain = stepN(sim.createGame(world, { seed: 'r2-g2', mode: 'national', home: 'TWN', scenarioId: 'sarsx' }), world, 120);
  assert.ok(masked.nat.agg.rep < 0.5 * Math.max(1, plain.nat.agg.rep) || plain.nat.agg.rep === 0, `suppressed reporting hides the epidemic (${masked.nat.agg.rep} vs ${plain.nat.agg.rep})`);
});

test('events DSL: conditional effects, pheic, outcome events, text params, follow-up targets', async () => {
  const world = await bestWorld();
  const ev = (id, o) => ({ id, titleKey: 'sim.ev.' + id + '.title', bodyKey: 'sim.ev.' + id + '.body', weight: 0, ...o });
  const defs = [
    ev('t.a', { choices: [], effects: [{ op: 'flag', name: 't_yes', x: 1, when: { v: 'day', op: '>=', x: 0 } }, { op: 'flag', name: 't_no', x: 1, when: { v: 'day', op: '>', x: 9999 } }, { op: 'pheic' },
      { op: 'chance', p: 1, id: 'gamble', thenKey: 'sim.outcome.roll.then', then: [{ op: 'flag', name: 't_then', x: 1 }], else: [] }] }),
    ev('t.b', { target: { kind: 'country', where: { v: 't.repCases', op: '>', x: 0 }, pick: 'max', by: 't.repCases' }, choices: [{ id: 'go', labelKey: 'x', effects: [], followUp: { id: 't.c', delay: 1 } }] }),
    ev('t.c', { choices: [], target: { kind: 'country', where: { v: 't.repCases', op: '>', x: 0 }, pick: 'max', by: 't.repCases' }, effects: [{ op: 'flag', name: 't_follow', x: 1 }] }),
  ];
  for (const d of defs) { const r = sim.validateEventDef(d); assert.equal(r.ok, true, d.id + ' ' + JSON.stringify(r.errors)); }
  const st = sim.createGame(world, { seed: 'r2-h', scenarioId: 'sarsx', extraEvents: defs });
  stepN(st, world, 200, (s) => { if (s.detect.detectDay >= 0 && s.day > s.detect.detectDay + 20) return; });
  while (st.detect.detectDay < 0 && !st.ended) stepN(st, world, 5);
  sim.drainOutbox(st);
  sim.triggerEvent(st, world, 't.a', { delay: 1 }); sim.step(st, world); if (!st.flags.t_yes) sim.step(st, world);
  const out = sim.drainOutbox(st);
  assert.equal(st.flags.t_yes, 1); assert.equal(st.flags.t_no, undefined); assert.equal(st.flags.t_then, 1);
  assert.ok(st.pheic.declared >= 0, 'the pheic effect declares an emergency');
  const oc = out.find((e) => e.type === 'outcome');
  assert.ok(oc && oc.branch === 'then' && oc.event === 't.a' && oc.id === 'gamble');
  const news = out.find((e) => e.event === 't.a' && e.type === 'news');
  for (const k of ['day', 'cases', 'deaths', 'affected']) assert.equal(typeof news.params[k], 'number', k);
  sim.triggerEvent(st, world, 't.b', { delay: 1 });
  for (let i = 0; i < 6 && !st.flags.t_follow; i++) { resolveAll(st, world); sim.step(st, world); }
  assert.equal(st.flags.t_follow, 1, 'the follow-up fired on a target that passes its own filter');
});

test('aftermath: the run continues for an epilogue after containment, ledger flags colour the coda', async () => {
  const world = await bestWorld();
  const plain = runGame(world, { seed: 'r2-i', scenarioId: 'mers' }, sensibleBot());
  const after = runGame(world, { seed: 'r2-i', scenarioId: 'mers', aftermath: { days: 45 } }, sensibleBot());
  assert.ok(plain.state.ended && after.state.ended);
  assert.equal(after.summary.aftermath.days, 45);
  assert.equal(after.state.day, after.summary.aftermath.day + 45);
  assert.equal(plain.summary.aftermath, null);
  const st = sim.createGame(world, { seed: 'r2-i2', scenarioId: 'mers' });
  st.flags.gl_named_the_dead = 1; st.flags.gl_candour = 9; st.flags.gl_silence = 1;
  sim.resign(st, world);
  const s = sim.summarize(st, world);
  assert.equal(s.coda.id, 'memorial'); assert.equal(s.ledger.candour, 9); assert.deepEqual(s.ledger.hooks, ['gl_named_the_dead']);
});

test('catalog: scenarios carry modes; history campaigns and the Taiwan pack validate; milestones fire once', async () => {
  for (const s of Object.values(sim.SCENARIOS)) assert.ok(Array.isArray(s.modes) && s.modes.length > 0 && typeof s.nameKey === 'string', s.id);
  assert.deepEqual([...sim.SCENARIOS.ev71.modes], ['national']);
  const H = await import('../../src/data/history/index.js');
  for (const c of H.HISTORY_CAMPAIGNS) {
    if (c.sim.era) assert.equal(sim.validateEraDef(c.sim.era).ok, true, c.id + ' era');
    if (c.sim.scenario && typeof c.sim.scenario === 'object') assert.equal(sim.validateScenarioDef(c.sim.scenario).ok, true, c.id + ' scenario');
  }
  const { world } = await taiwanWorld();
  const { config } = await taiwanConfig('tw.sc.first_flight', { seed: 'r2-j' });
  const st = sim.createGame(world, config), seen = {};
  assert.equal(sim.contentStatus(st).attached, true);
  stepN(st, world, 150, null, (out) => { for (const e of out) if (e.type === 'milestone' && e.milestone) seen[e.milestone] = (seen[e.milestone] || 0) + 1; });
  assert.ok(seen.first_case === 1, 'first case announced once: ' + JSON.stringify(seen));
  for (const k of Object.keys(seen)) if (k !== 'deaths' && k !== 'anniversary' && k !== 'country_contained' && k !== 'health_collapse') assert.equal(seen[k], 1, k);
});

test('performance: a national day stays under budget', async () => {
  const { world } = await taiwanWorld();
  const st = stepN(sim.createGame(world, { seed: 'r2-k', scenarioId: 'sarsx', mode: 'national', home: 'TWN' }), world, 60);
  const t0 = process.hrtime.bigint(); let n = 0;
  for (; n < 150 && !st.ended; n++) { resolveAll(st, world); sim.step(st, world); sim.drainOutbox(st); }
  const ms = Number(process.hrtime.bigint() - t0) / 1e6 / Math.max(1, n);
  assert.ok(ms < 12, `national step ${ms.toFixed(2)} ms (target < 4 ms on an idle machine)`);
});
