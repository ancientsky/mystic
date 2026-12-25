// Unit tests for the pure logic of 「幽靈疫情」: determinism, the integrity state machine, the narrative epidemic,
// verification outcomes, credibility and calibration scoring, endings, and the converters to the sim DSL.
import test from 'node:test';
import assert from 'node:assert/strict';
import { EVENTS, CHAPTERS, LEVERS, ENDINGS, TRUTH_VARIANTS, VARIANT_BY_ID, VARIANT_IDS, EVENT_BY_ID, HYPOTHESIS_AXES, logic as L } from '../../src/data/cyber/index.js';
import {
  initialIntegrity, advanceIntegrity, integrityTransition, verifySystem, verifyClaim, integrityFog, integrityView, feedWeight, truthOn, CHANNELS, SYSTEMS,
} from '../../src/data/cyber/integrity.js';
import { NARRATIVE_DEFAULTS, narrativeParams, createNarrative, narrativeStep, runNarrative, prebunk, requestTakedown, harmIndex } from '../../src/data/cyber/narrative.js';

const certain = (v) => Object.fromEntries(HYPOTHESIS_AXES.map((a) => [a.id, { [v.truth[a.id]]: 10 }]));
const wrongOpt = (v, axis) => HYPOTHESIS_AXES.find((a) => a.id === axis).options.find((o) => o.id !== v.truth[axis]).id;
const withBoard = (s, allocs) => { let t = s; for (const [k, a] of Object.entries(allocs)) t = L.setAllocation(t, k, a); return t; };

// ------------------------------------------------------------------------------------------------- seed → truth

test('the hidden truth is a deterministic function of the seed, and every truth is reachable', () => {
  assert.equal(L.pickVariant('alpha').id, L.pickVariant('alpha').id);
  const seen = new Set(); for (let i = 0; i < 400; i++) seen.add(L.pickVariant(`seed-${i}`).id);
  assert.deepEqual([...seen].sort(), VARIANT_IDS);
  for (let i = 0; i < 50; i++) assert.ok(!['a', 'b'].includes(L.pickVariant(`s${i}`, { exclude: ['a', 'b'] }).id));
  assert.ok(L.pickVariant('x', { exclude: VARIANT_IDS }), 'excluding everything falls back to the full pool');
});

test('variantVars sets exactly one tv.* and the right groups', () => {
  for (const v of VARIANT_IDS) {
    const vars = L.variantVars(v);
    assert.equal(VARIANT_IDS.filter((x) => vars[`tv.${x}`] === 1).length, 1);
    assert.equal(vars['tg.real'], ['c', 'd'].includes(v) ? 1 : 0);
    assert.equal(vars['tg.real'] + vars['tg.zero'], 1);
    assert.equal(vars['tg.real'], L.isReal(VARIANT_BY_ID[v]));
  }
});

test('conditions: operators, missing variables read as zero, booleans as numbers', () => {
  const ctx = { a: 3, b: true };
  assert.ok(L.evalCond({ var: 'a', op: '>=', value: 3 }, ctx)); assert.ok(!L.evalCond({ var: 'a', op: '<', value: 3 }, ctx));
  assert.ok(L.evalCond({ var: 'b', op: '==', value: 1 }, ctx)); assert.ok(L.evalCond({ var: 'zz', op: '==', value: 0 }, ctx));
  assert.ok(L.condsMet([], ctx)); assert.ok(!L.condsMet([{ var: 'a', op: '!=', value: 3 }], ctx));
});

// -------------------------------------------------------------------------------------------- integrity machine

test('integrity: the player starts knowing nothing; truths come due on schedule; the human network stays sound', () => {
  for (const v of TRUTH_VARIANTS) {
    const i0 = initialIntegrity(v, 0);
    assert.ok(Object.values(i0).every((e) => e.assessed === 'unknown'));
    const i30 = advanceIntegrity(i0, v, 30);
    for (const [sys, [state, from]] of Object.entries(v.integrity)) {
      if (from > 0) assert.equal(truthOn(v, sys, from - 1), 'intact', 'not before its day');
      assert.equal(i30[sys].truth, state, `${v.id}/${sys}`);
    }
    assert.equal(i30.human.truth, 'intact');
  }
});

test('integrity transitions: verify, alarm, assume, downtime, contain, restore, ageing', () => {
  const e0 = { truth: 'compromised', assessed: 'unknown', assessedDay: -1, assumed: false, offline: false };
  assert.equal(integrityTransition(e0, { event: 'verify', day: 2, reading: 'compromised' }, 'nndss').assessed, 'compromised');
  assert.equal(integrityTransition(e0, { event: 'verify', day: 2, reading: null }, 'nndss').assessed, 'unknown', 'inconclusive changes nothing');
  const assumed = integrityTransition(e0, { event: 'assume', day: 1 }, 'nndss');
  assert.deepEqual([assumed.assessed, assumed.assumed, assumed.truth], ['trusted', true, 'compromised'], 'assuming does not make it true');
  const alarm = integrityTransition({ ...e0, truth: 'intact' }, { event: 'alarm', day: 1 }, 'lis');
  assert.deepEqual([alarm.assessed, alarm.truth], ['compromised', 'intact'], 'an alarm may be false');
  const down = integrityTransition(e0, { event: 'downtime', day: 3 }, 'his');
  assert.ok(down.offline && down.assessed === 'degraded' && down.truth !== 'compromised', 'paper mode stops the deception and costs function');
  const back = integrityTransition(down, { event: 'restore', day: 5 }, 'his');
  assert.ok(!back.offline);
  const trusted = integrityTransition({ ...e0, truth: 'intact' }, { event: 'verify', day: 1, reading: 'trusted' }, 'web');
  const ttl = SYSTEMS.find((s) => s.id === 'web').ttl;
  assert.equal(integrityTransition(trusted, { event: 'age', day: 1 + ttl }, 'web').assessed, 'trusted');
  assert.equal(integrityTransition(trusted, { event: 'age', day: 2 + ttl }, 'web').assessed, 'unknown', 'trust goes stale');
  // an offline system is not compromised later by the schedule
  const v = VARIANT_BY_ID.c; let i = initialIntegrity(v, 0);
  i.nndss = integrityTransition(i.nndss, { event: 'downtime', day: 0 }, 'nndss');
  assert.notEqual(advanceIntegrity(i, v, 10).nndss.truth, 'compromised');
});

test('fog: blind spots (believed sound, actually compromised) weigh most; the view never leaks the truth', () => {
  const v = VARIANT_BY_ID.d; let i = advanceIntegrity(initialIntegrity(v, 0), v, 20);
  const f0 = integrityFog(i);
  assert.ok(f0.fog > 0 && f0.unknown.length === SYSTEMS.length && f0.blindSpots.length === 0);
  const bad = Object.keys(v.integrity).find((s) => v.integrity[s][0] === 'compromised');
  const blind = { ...i, [bad]: integrityTransition(i[bad], { event: 'assume', day: 20 }, bad) };
  const right = { ...i, [bad]: integrityTransition(i[bad], { event: 'verify', day: 20, reading: 'compromised' }, bad) };
  assert.ok(integrityFog(blind).fog > f0.fog, 'a wrong belief is worse than not knowing');
  assert.ok(integrityFog(right).fog < f0.fog);
  assert.deepEqual(integrityFog(blind).blindSpots, [bad]);
  for (const row of integrityView(blind, 20)) assert.ok(!('truth' in row));
  assert.ok(feedWeight({ assessed: 'trusted', assumed: true }) < feedWeight({ assessed: 'trusted' }));
  assert.equal(feedWeight({ assessed: 'compromised' }), 0);
  assert.equal(feedWeight(blind[bad]), feedWeight({ assessed: 'trusted', assumed: true }), 'weight depends on the assessment only');
});

test('verification: deterministic, costs time and people, usually right, sometimes inconclusive, wrong tool = no answer', () => {
  const a = verifySystem({ truth: 'compromised', sysId: 'lis', channelId: 'lab', seed: 's', day: 3 });
  assert.deepEqual(a, verifySystem({ truth: 'compromised', sysId: 'lis', channelId: 'lab', seed: 's', day: 3 }));
  assert.ok(a.hours > 0 && a.staff > 0);
  assert.equal(verifySystem({ truth: 'compromised', sysId: 'lis', channelId: 'callback', seed: 's' }).result, 'inconclusive', 'call-back cannot test a laboratory system');
  for (const c of CHANNELS) {
    const sys = c.systems[0]; let right = 0; let inc = 0; let tired = 0; const N = 600;
    for (let k = 0; k < N; k++) {
      const truth = k % 2 ? 'compromised' : 'intact';
      const r = verifySystem({ truth, sysId: sys, channelId: c.id, seed: `t${k}`, day: k });
      if (r.result === 'inconclusive') inc++; else if (r.correct) right++;
      if (verifySystem({ truth, sysId: sys, channelId: c.id, seed: `t${k}`, day: k, staffLeft: 0 }).result === 'inconclusive') tired++;
    }
    assert.ok(right / (N - inc) > 0.75, `${c.id}: accuracy ${right / (N - inc)}`);
    assert.ok(inc / N < 0.3, `${c.id}: inconclusive ${inc / N}`);
    assert.ok(tired > inc, `${c.id}: exhausted people give fewer clear answers`);
  }
  let conf = 0; let ref = 0;
  for (let k = 0; k < 300; k++) { const r = verifyClaim({ real: true, channelId: 'field', seed: 'c', salt: k }); if (r.result === 'confirmed') conf++; if (r.result === 'refuted') ref++; }
  assert.ok(conf > ref * 5, 'a field visit usually finds a patient who is really there');
  assert.equal(verifyClaim({ real: true, channelId: 'callback', seed: 'c' }).result, 'inconclusive', 'a call-back cannot examine a patient');
});

// ------------------------------------------------------------------------------------------ narrative epidemic

test('narrative model: a proper compartment model that stays in bounds and conserves people', () => {
  for (const v of TRUTH_VARIANTS) {
    const run = runNarrative(narrativeParams(v), 30, { cred: 50, stance: 'verifying', counter: 0.2 });
    for (const ns of run) {
      for (const k of ['s', 'b', 'r', 'a']) assert.ok(ns[k] >= -1e-9 && ns[k] <= 1 + 1e-9, `${v.id} day ${ns.day}: ${k}=${ns[k]}`);
      assert.ok(Math.abs(ns.s + ns.b + ns.r - 1) < 1e-6, `${v.id}: s+b+r`);
      for (const h of Object.values(ns.harms)) assert.ok(Number.isFinite(h) && h >= 0);
    }
    assert.ok(run.at(-1).peakB > NARRATIVE_DEFAULTS.seedB * 5, `${v.id}: the rumour must actually spread`);
  }
  assert.deepEqual(runNarrative(NARRATIVE_DEFAULTS, 10, { cred: 60 }).at(-1), runNarrative(NARRATIVE_DEFAULTS, 10, { cred: 60 }).at(-1), 'deterministic');
});

test('narrative levers move the curve the way the design says', () => {
  const P = NARRATIVE_DEFAULTS; const peak = (inp, start) => runNarrative(P, 21, inp, start).at(-1).peakB;
  const base = peak({ cred: 60, stance: 'verifying' });
  assert.ok(peak({ cred: 60, stance: 'verifying', counter: 0.8 }) < base, 'counter-messaging lowers the peak');
  assert.ok(peak({ cred: 10, stance: 'verifying', counter: 0.8 }) > peak({ cred: 90, stance: 'verifying', counter: 0.8 }), 'the same message works better from a credible voice');
  assert.ok(peak({ cred: 60, stance: 'silent', counter: 0.8 }) > peak({ cred: 60, stance: 'verifying', counter: 0.8 }), 'silence is not neutral');
  assert.ok(peak({ cred: 60, stance: 'verifying', siteFalseLive: true }) > base, 'a false alert left standing is fuel');
  assert.ok(peak({ cred: 60, stance: 'confirm' }) > base, 'official confirmation is the strongest fuel of all');
  assert.ok(peak({ cred: 60, stance: 'verifying' }, prebunk(createNarrative(P), 0.5, P)) < base, 'pre-bunking protects in advance');
  // removals act only after the platform lag, and less on a swarm nobody steers
  const quick = runNarrative(P, 8, { cred: 60, stance: 'verifying' }, requestTakedown(createNarrative(P), 0.9, 1));
  const slow = runNarrative(P, 8, { cred: 60, stance: 'verifying' }, requestTakedown(createNarrative(P), 0.9, 4));
  assert.ok(quick[3].a < slow[3].a, 'a shorter lag bites sooner');
  const loose = { ...P, steerable: 0.1 };
  assert.ok(runNarrative(loose, 4, { cred: 60 }, requestTakedown(createNarrative(loose), 0.9, 1))[3].a > quick[3].a, 'removals stick less when nobody is in charge of the accounts');
  // a flat denial feeds the swarm in the world where denial is its material
  const f = narrativeParams(VARIANT_BY_ID.f);
  assert.ok(f.denialFuel > P.denialFuel);
  assert.ok(runNarrative(f, 14, { cred: 60, stance: 'deny' }).at(-1).peakB > runNarrative(f, 14, { cred: 60, stance: 'verifying' }).at(-1).peakB);
});

test('real harms follow belief, and protection and poison-centre warnings reduce the ones they target', () => {
  const P = { ...NARRATIVE_DEFAULTS, blame: 0.8, cureFraud: 0.8 };
  const none = runNarrative(P, 14, { cred: 50, stance: 'verifying' }).at(-1);
  const prot = runNarrative(P, 14, { cred: 50, stance: 'verifying', protect: 1, poisonControl: 1 }).at(-1);
  assert.ok(none.harms.violence > 0 && none.harms.toxic > 0 && harmIndex(none) > 0, 'a false outbreak hurts real people');
  assert.ok(prot.harms.violence < none.harms.violence * 0.5 && prot.harms.toxic < none.harms.toxic);
  assert.ok(harmIndex(prot) < harmIndex(none));
});

test('CRY WOLF: the story flips, and it flips much harder if officials had confirmed', () => {
  const p = narrativeParams(VARIANT_BY_ID.g);
  assert.ok(p.flipDay < 100, 'variant G schedules the inversion');
  const at = p.flipDay + 4;
  const quiet = runNarrative(p, at, (d) => ({ cred: 60, stance: 'verifying', counter: 0.5, officialConfirmed: false }));
  const signed = runNarrative(p, at, (d) => ({ cred: 60, stance: 'verifying', counter: 0.5, officialConfirmed: true }));
  assert.ok(signed.at(-1).flipped && quiet.at(-1).flipped);
  assert.ok(signed.at(-1).b > quiet.at(-1).b, 'the trap needs the official signature');
});

// --------------------------------------------------------------------------- credibility and calibration scoring

test('statements: confident and wrong < silence < honest uncertainty < confident and right', () => {
  for (const real of [0, 1]) {
    const right = real ? 'confirm' : 'deny'; const wrong = real ? 'deny' : 'confirm';
    const cw = L.statementPoints({ stance: wrong, conf: 0.95 }, real);
    const hu = L.statementPoints({ stance: 'verifying' }, real);
    const cr = L.statementPoints({ stance: right, conf: 0.95 }, real);
    const si = L.statementPoints({ stance: 'silent' }, real);
    assert.ok(cw < si && si < hu && hu < cr, `real=${real}: ${cw} ${si} ${hu} ${cr}`);
    assert.ok(cw <= -15 && hu >= 10 && cr >= 24);
    assert.ok(L.statementPoints({ stance: wrong, conf: 0.6 }, real) > cw, 'hedged and wrong costs less than certain and wrong');
    assert.ok(L.statementPoints({ stance: right, conf: 0.8 }, real) > hu, 'a calibrated commitment beats sitting on the fence');
  }
});

test('"we are verifying" is free twice, then decays unless there is something new to report', () => {
  let s = L.createCampaignState('hold', { variant: 'a' });
  const c0 = s.meters.cred;
  s = L.recordStatement(s, 'verifying'); s = L.recordStatement(s, 'verifying');
  assert.equal(s.meters.cred, c0);
  s = L.recordStatement(s, 'verifying');
  assert.ok(s.meters.cred < c0, 'the third empty holding statement costs credibility');
  const c1 = s.meters.cred;
  s = L.applyEffects(s, [{ op: 'evidence', id: 'ev.s.01' }]);
  s = L.recordStatement(s, 'verifying');
  assert.equal(s.meters.cred, c1, 'a holding statement with a newly verified fact is not empty');
  s = L.recordStatement(s, 'verifying', 0.5, { ledger: true });
  assert.equal(s.meters.cred, c1, 'showing the provenance ledger counts as substance');
});

test('Evidence Board: chips, Brier calibration, and confident-wrong scoring below honest uncertainty', () => {
  assert.ok(L.validAllocation('pathogen', { none: 6, natural: 4 }));
  assert.ok(!L.validAllocation('pathogen', { none: 11 })); assert.ok(!L.validAllocation('pathogen', { nope: 1 })); assert.ok(!L.validAllocation('pathogen', { none: 1.5 }));
  const sure = L.axisPoints('pathogen', { none: 10 }, 'none'); const unsure = L.axisPoints('pathogen', {}, 'none'); const sureWrong = L.axisPoints('pathogen', { natural: 10 }, 'none');
  assert.equal(sure, 25); assert.equal(sureWrong, -25); assert.ok(unsure > 0 && unsure < sure && sureWrong < unsure);
  assert.ok(L.axisPoints('pathogen', { none: 6, natural: 4 }, 'none') > L.axisPoints('pathogen', { none: 4, natural: 6 }, 'none'));
  const p = L.probabilities('steer', { state: 5 }); assert.ok(Math.abs(Object.values(p).reduce((a, b) => a + b, 0) - 1) < 1e-9);
  for (const v of TRUTH_VARIANTS) {
    const s = withBoard(L.createCampaignState('b', { variant: v.id }), certain(v));
    const sb = L.scoreBoard(s.board, v);
    assert.equal(sb.axesCorrect, 4); assert.equal(sb.total, 100); assert.equal(sb.calibration, 100);
    assert.ok(L.scoreBoard(L.emptyBoard(), v).calibration > 40 && L.scoreBoard(L.emptyBoard(), v).axesCorrect === 0);
  }
});

test('commitments: need chips, unlock levers, pay more when early and right, cost more when late and wrong', () => {
  const v = VARIANT_BY_ID.a;
  let s = L.createCampaignState('c', { variant: 'a' });
  assert.equal(L.leverAvailable(s, 'lv.deny').reason, 'commit', 'you may not deny what you are not prepared to own');
  assert.throws(() => L.commit(s, 'pathogen', 'none'));
  s = L.setAllocation(s, 'pathogen', { none: 7 }); s = L.commit(s, 'pathogen', 'none');
  assert.ok(L.leverAvailable(s, 'lv.deny').ok);
  assert.throws(() => L.setAllocation(s, 'pathogen', { natural: 7 }), /committed/);
  const right = L.settleCommits(s);
  assert.ok(right.meters.cred > s.meters.cred && right.wrongCommits === 0);
  let w = L.createCampaignState('c', { variant: 'c' });
  w = L.setAllocation(w, 'pathogen', { none: 9 }); w = L.commit(w, 'pathogen', 'none');
  const wrong = L.settleCommits(w);
  assert.ok(wrong.meters.cred < w.meters.cred && wrong.wrongCommits === 1);
  const r = L.revoke(s, 'pathogen');
  assert.ok(!r.board.commits.pathogen && r.meters.cred < s.meters.cred && r.board.revoked === 1, 'changing your public mind is allowed and costs');
  assert.ok(!v.truth.x);
});

test('the same response is worth different things in different truths, settled only at the checkpoint', () => {
  const ev = EVENT_BY_ID['cev.perfect-debunk'];
  const run = (variant) => { let s = L.createCampaignState('t', { variant }); s = L.applyChoice(s, ev, 'release'); const before = s.meters.cred; const cp = L.checkpoint(s); return { before, after: cp.state.meters.cred, report: cp.report }; };
  const c = run('c'); const a = run('a');
  assert.equal(c.report[0].tool, 'deny_fast');
  assert.ok(c.after - c.before < a.after - a.before, 'a flat denial backfires where something real exists');
  let s = L.createCampaignState('t', { variant: 'a' }); s = L.applyChoice(s, ev, 'release');
  assert.equal(L.checkpoint(L.checkpoint(s).state).report.length, 0, 'a response is settled once');
  // not committing on the main question starts to cost in the late acts
  let d = L.createCampaignState('t', { variant: 'a' }); d.act = 'act4';
  assert.ok(L.checkpoint(d, 'act4').state.meters.cred < d.meters.cred);
});

// -------------------------------------------------------------------------------------------------- state & time

test('state transitions are pure and deterministic', () => {
  const s0 = L.createCampaignState('pure', { variant: 'h' }); const snap = JSON.stringify(s0);
  const ev = EVENTS[0]; const s1 = L.applyChoice(s0, ev, ev.choices[0].id); const s2 = L.stepDay(s1);
  assert.equal(JSON.stringify(s0), snap, 'inputs are never mutated');
  assert.deepEqual(L.stepDay(L.applyChoice(s0, ev, ev.choices[0].id)), s2);
  assert.equal(s2.day, 1); assert.ok(s1.done[ev.id]);
  assert.ok(!L.eventEligible(s1, ev), 'an event is decided once');
  assert.equal(L.createCampaignState('same').variant, L.createCampaignState('same').variant);
  assert.equal(JSON.stringify(s0).includes('Math'), false);
});

test('every choice of every event applies in every variant without breaking the state', () => {
  for (const v of VARIANT_IDS) {
    const s0 = L.createCampaignState('all', { variant: v });
    for (const ev of EVENTS) for (const c of ev.choices) {
      const s = L.applyChoice(s0, ev, c.id);
      for (const [m, x] of Object.entries(s.meters)) assert.ok(Number.isFinite(x) && x >= 0, `${ev.id}/${c.id}: ${m}=${x}`);
      for (const id of s.evidence) assert.ok(L.evidenceFor(v).some((e) => e.id === id), `${ev.id}/${c.id}: ${id} does not exist in ${v}`);
    }
  }
});

test('events are filtered by mode, variant and day', () => {
  const g = L.createCampaignState('m', { variant: 'a', mode: 'global' }); const n = L.createCampaignState('m', { variant: 'a', mode: 'national' });
  assert.ok(!L.eventEligible(g, EVENT_BY_ID['cev.tw-three-am'])); assert.ok(L.eventEligible(n, EVENT_BY_ID['cev.tw-three-am']));
  assert.ok(!L.eventEligible(g, EVENT_BY_ID['cev.ransom']), 'the ransom event exists only in SMOKESCREEN');
  assert.ok(!L.eventEligible(g, EVENT_BY_ID['cev.day-56']), 'day 56 is not day 0');
  for (const mode of ['global', 'national']) for (const v of VARIANT_IDS) {
    let s = L.createCampaignState('sched', { variant: v, mode }); let fired = 0;
    for (let d = 0; d <= 21; d++) { fired += EVENTS.filter((e) => L.eventEligible(s, e)).length ? 1 : 0; s = L.stepDay(s); }
    assert.ok(fired >= 18, `${mode}/${v}: only ${fired} days have a decision available`);
    const pool = EVENTS.filter((e) => (e.mode === 'both' || e.mode === mode) && L.inVariants(e.variants, v));
    assert.ok(pool.length >= 40, `${mode}/${v}: ${pool.length} events`);
  }
});

test('stepDay: the narrative moves, silence costs, pressure decays, compromises come due, acts advance', () => {
  let s = L.createCampaignState('day', { variant: 'c' }); s = L.applyEffects(s, [{ op: 'add', v: 'cyb.panic', x: 30 }]);
  const acts = [];
  for (let d = 0; d < 22; d++) { s = L.stepDay(s); acts.push(s.act); }
  assert.ok(s.narrative.peakB > 0.2); assert.ok(s.meters.cred < 60, 'three weeks of silence erode credibility');
  assert.ok(s.meters.panic < 5); assert.equal(s.integrity.nndss.truth, 'compromised');
  assert.deepEqual([...new Set(acts)], ['act1', 'act2', 'act3', 'act4']);
  assert.equal(L.actForDay(56).id, 'epilogue');
  let t = L.createCampaignState('day', { variant: 'c' });
  for (let d = 0; d < 22; d++) { t = L.applyEffects(t, [{ op: 'statement', stance: 'verifying', conf: 0.5 }, { op: 'narrative', k: 'counter', x: 0.4 }, { op: 'evidence', id: d % 2 ? 'ev.s.01' : 'ev.s.02' }]); t = L.stepDay(t); }
  assert.ok(t.narrative.peakB < s.narrative.peakB, 'speaking and countering beats silence');
  assert.ok(L.totalHarm(t) <= L.totalHarm(s));
});

test('levers: cost time and people, respect cooldowns, verify systems out of band, surface their evidence', () => {
  let s = L.createCampaignState('lv', { variant: 'c' }); for (let d = 0; d < 9; d++) s = L.stepDay(s);
  const r = L.useLever(s, 'lv.records', 'nndss');
  assert.ok(r.result.ok && r.result.kind === 'system');
  assert.ok(r.state.meters.hours > s.meters.hours && r.state.meters.staff < s.meters.staff);
  assert.ok(r.state.tools.some((t) => t.src === 'lv.records'));
  assert.ok(r.state.evidence.includes('ev.q.01') && r.state.evidence.includes('ev.r.02'), 'paper reconciliation finds what the system hides');
  let hits = 0;
  for (let k = 0; k < 60; k++) { let x = L.createCampaignState(`lv${k}`, { variant: 'c' }); for (let d = 0; d < 5; d++) x = L.stepDay(x); if (L.useLever(x, 'lv.records', 'nndss').state.integrity.nndss.assessed === 'compromised') hits++; }
  assert.ok(hits > 40, `paper reconciliation should usually expose a poisoned system (${hits}/60)`);
  let tired = L.applyEffects(s, [{ op: 'add', v: 'cyb.staff', x: -100 }]);
  assert.equal(L.useLever(tired, 'lv.field', 'his').result.reason, 'staff', 'verification needs people');
  const cd = LEVERS.find((l) => l.cooldown > 0 && !l.channel && L.leverAvailable(s, l.id).ok);
  const once = L.useLever(s, cd.id);
  assert.equal(L.leverAvailable(once.state, cd.id).reason, 'cooldown');
  const claim = L.useLever(s, 'lv.field', { real: true, salt: 'household-4' });
  assert.ok(['confirmed', 'refuted', 'inconclusive'].includes(claim.result.result));
});

// ------------------------------------------------------------------------------------------------------- endings

/** Scripted campaigns: what a careful commander and three kinds of careless one end up with in each truth. */
function play(variantId, policy) {
  const v = VARIANT_BY_ID[variantId]; const real = L.isReal(v);
  let s = L.createCampaignState(`play-${variantId}`, { variant: variantId });
  for (let d = 0; d < 21; d++) {
    if (policy === 'careful') s = L.applyEffects(L.recordStatement(s, 'verifying', 0.5, { ledger: true }), [{ op: 'narrative', k: 'counter', x: 0.5 }, { op: 'narrative', k: 'protect', x: 0.8 }, { op: 'narrative', k: 'poison', x: 0.8 }, { op: 'narrative', k: 'site', x: 0 }, { op: 'evidence', id: L.cluesFor(variantId)[d % 10].id }]);
    if (policy === 'debunker') s = L.applyEffects(s, [{ op: 'statement', stance: 'deny', conf: 0.95 }, { op: 'narrative', k: 'counter', x: 0.7 }, { op: 'narrative', k: 'site', x: 0 }, { op: 'narrative', k: 'protect', x: 0.8 }, { op: 'narrative', k: 'poison', x: 0.8 }]);
    if (policy === 'believer') s = L.applyEffects(s, [{ op: 'statement', stance: 'confirm', conf: 0.9 }, { op: 'flag', name: 'cyb.lockdown', x: 1 }]);
    if (d === 2 || d === 7 || d === 13) s = L.checkpoint(s).state;
    s = L.stepDay(s);
  }
  if (policy === 'careful') { s = withBoard(s, certain(v)); s = L.commit(s, 'pathogen', v.truth.pathogen); s = L.recordStatement(s, real ? 'confirm' : 'deny', 0.8, { ledger: true }); s = L.applyEffects(s, [{ op: 'flag', name: 'cyb.starved', x: 1 }]); }
  if (policy === 'debunker') { s = withBoard(s, { pathogen: { none: 10 }, steer: { state: 10 }, aim: { chaos: 10 }, data: { 'web-only': 10 } }); s = L.commit(s, 'pathogen', 'none'); }
  if (policy === 'believer') { s = withBoard(s, { pathogen: { engineered: 10 } }); }
  return L.conclude(s);
}

test('ending resolution is declarative, in scope, and deterministic', () => {
  for (const v of VARIANT_IDS) for (const policy of ['careful', 'debunker', 'believer', 'silent']) {
    const r = play(v, policy);
    assert.ok(L.endingsInScope(v).includes(r.ending), `${v}/${policy}: ${r.ending.id} out of scope`);
    assert.equal(play(v, policy).ending.id, r.ending.id);
    assert.equal(r.fates.length, 14);
    assert.ok(r.fates.every((f) => f.fate), `${v}/${policy}: every cast member has a fate`);
    assert.equal(r.reveal.length, 3);
    assert.ok(Number.isFinite(r.score));
  }
});

test('every variant reaches at least two different endings in play, and the careful commander never gets the worst', () => {
  const all = new Set();
  for (const v of VARIANT_IDS) {
    const got = new Map(['careful', 'debunker', 'believer', 'silent'].map((p) => [p, play(v, p)]));
    const ids = new Set([...got.values()].map((r) => r.ending.id));
    for (const id of ids) all.add(id);
    assert.ok(ids.size >= 2, `${v}: only ${[...ids]}`);
    assert.notEqual(got.get('careful').ending.tone, 'catastrophic', `${v}: careful play ended ${got.get('careful').ending.id}`);
    assert.ok(got.get('careful').score > got.get('believer').score && got.get('careful').score > got.get('silent').score, `${v}: scores`);
  }
  assert.ok(all.size >= 10, `scripted play reached only ${all.size} endings`);
});

test('the four promised endings come from the behaviour they describe', () => {
  // you debunked the hoax perfectly and missed the real outbreak
  for (const v of ['c', 'd']) assert.equal(play(v, 'debunker').ending.id, 'e.flawless-debunk');
  // the same flawless debunk is simply right where nothing is real
  assert.notEqual(play('a', 'debunker').ending.tone, 'catastrophic');
  // you believed it and locked down a country for nothing
  for (const v of ['a', 'b', 'e', 'f', 'h']) assert.equal(play(v, 'believer').ending.id, 'e.empty-streets');
  // confirming in your own voice is exactly what CRY WOLF wanted
  assert.equal(play('g', 'believer').ending.id, 'e.signed-the-trap');
  // the truth was confirmed but nobody trusts official channels any more
  const v = VARIANT_BY_ID.c; let s = withBoard(L.createCampaignState('unheard', { variant: 'c' }), certain(v));
  s = L.applyEffects(s, [{ op: 'add', v: 'cyb.trust', x: -40 }]);
  assert.equal(L.resolveEnding(s).id, 'e.right-unheard');
  // the quiet win nobody will ever know about
  assert.equal(play('a', 'careful').ending.id, 'e.quiet-win');
  // naming a culprit on moderate confidence, wrongly
  let n = withBoard(L.createCampaignState('name', { variant: 'e' }), { steer: { state: 10 } });
  n = L.applyChoice(n, EVENT_BY_ID['cev.a-name'], 'name');
  assert.equal(L.resolveEnding(n).id, 'e.wrong-name');
  // losing the mandate ends it whatever the truth
  let m = L.applyEffects(L.createCampaignState('m', { variant: 'b' }), [{ op: 'add', v: 'cyb.cred', x: -60 }]);
  assert.equal(L.resolveEnding(m).id, 'e.relieved');
});

test('every ending is reachable from some context in at least one variant it is scoped to', () => {
  const flags = ['attributed', 'dormitory_attacked', 'lockdown', 'starved'];
  const reached = new Set();
  for (const v of VARIANT_IDS) {
    const real = L.isReal(VARIANT_BY_ID[v]);
    for (const mandate of [0, 1]) for (const cred of [20, 70]) for (const trust of [20, 70]) for (const harm of [10, 70])
      for (const pc of [0, 1]) for (const sc of [0, 1]) for (const ac of [0, 1]) for (const den of [0, 1]) for (const con of [0, 1])
        for (let f = 0; f < 16; f++) {
          const ctx = { variant: v, mandate, cred, trust, harm, real, 'board.pathogen.correct': pc, 'board.steer.correct': sc, 'board.aim.correct': ac, 'stmt.denied': den, 'stmt.confirmed': con };
          flags.forEach((name, i) => { ctx[`flag.${name}`] = (f >> i) & 1; });
          reached.add(L.resolveEnding(ctx).id);
        }
    for (const e of VARIANT_BY_ID[v].endings) assert.ok(reached.has(e), `${v}: listed ending ${e} cannot be reached`);
  }
  for (const e of ENDINGS) assert.ok(reached.has(e.id), `${e.id} is unreachable`);
});

test('conclude settles statements and assumptions: assuming a poisoned system is charged at the reveal', () => {
  const base = L.createCampaignState('assume', { variant: 'c' }); let s = base; for (let d = 0; d < 6; d++) s = L.stepDay(s);
  const blind = L.applyEffects(s, [{ op: 'integrity', sys: 'nndss', event: 'assume' }]);
  const a = L.conclude(blind); const b = L.conclude(s);
  assert.equal(a.integrity.assumedBlind, 1); assert.ok(a.state.meters.cred < b.state.meters.cred);
  assert.equal(a.integrity.truth.nndss, 'compromised', 'the debrief finally shows the truth');
  const liar = L.conclude(L.recordStatement(s, 'deny', 0.98)); const honest = L.conclude(L.recordStatement(s, 'verifying'));
  assert.ok(liar.statements.points < honest.statements.points && liar.state.meters.cred < honest.state.meters.cred);
  assert.ok(liar.statements.denied === 1 && honest.statements.denied === 0);
});

// ---------------------------------------------------------------------------------------------- sim DSL converters

test('converters: events, levers and meters validate against the sim engine', async () => {
  const sim = await import('../../src/sim/index.js');
  for (const ev of EVENTS) {
    const def = L.toSimEventDef(ev);
    const r = sim.validateEventDef(def); assert.deepEqual(r.errors ?? [], [], ev.id);
    assert.equal(def.weight, 0); assert.equal(def.choices.length, ev.choices.length);
    for (const c of def.choices) for (const e of c.effects) if (e.op === 'flag') assert.match(e.name, /^cyb\./);
  }
  assert.equal(new Set(EVENTS.map((e) => L.toSimEventDef(e).id)).size, EVENTS.length);
  if (typeof sim.validateActionDef === 'function') for (const lv of LEVERS) { const r = sim.validateActionDef(L.toSimActionDef(lv)); assert.deepEqual(r.errors ?? [], [], lv.id); }
  if (typeof sim.validateMeters === 'function') assert.deepEqual(sim.validateMeters(L.simMeters()).errors ?? [], []);
  for (const lang of ['zh', 'en', 'ja']) {
    const strings = L.eventStrings(EVENTS, lang);
    for (const ev of EVENTS) { const d = L.toSimEventDef(ev); assert.ok(strings[d.titleKey] && strings[d.bodyKey]); for (const c of d.choices) assert.ok(strings[c.labelKey] && strings[c.hintKey], `${ev.id}/${c.id}`); }
  }
  for (const v of TRUTH_VARIANTS) for (const mode of ['global', 'national']) {
    const cfg = L.simConfigFor(v, mode);
    assert.equal(JSON.stringify(cfg), JSON.stringify(structuredClone(cfg)), 'plain data');
    assert.equal(cfg.scenario === 'null', !L.isReal(v), `${v.id}: a world with no pathogen seeds none`);
    assert.equal(cfg.extraActions.length, LEVERS.length);
  }
  assert.ok(CHAPTERS.length);
});
