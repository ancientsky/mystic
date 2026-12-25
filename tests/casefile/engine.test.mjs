import test from 'node:test';
import assert from 'node:assert/strict';
import { sampleCase } from '../../dev/casefile-demo-case.js';
import { createRun, choose, answer, proceed, choicesOf, resultOf, maxScoreOf, explore, scoreAnswer, serializeRun, restoreRun, compactRun, timeoutTarget, timeLeft, gradeOf, divergence, validateBasics, validateCaseFile, endingsOf, meets, tryMove, turnOf } from '../../src/casefile/engine.js';

const cf = sampleCase();
const upTo = (steps, c = cf, opt) => steps.reduce((s, x) => (x === '>' ? proceed(c, s) : Array.isArray(x) ? answer(c, s, x) : choose(c, s, x)), createRun(c, opt));
const BEST = ['ask', ['point'], '>', 'table', ['ham', 'well'], '>', 'go', ['treat', 'seize', 'fix', 'report'], '>', 'truth'];

test('a perfect run reaches the best ending with the maximum score', () => {
  const r = resultOf(cf, upTo(BEST));
  assert.equal(r.endingId, 'e.table'); assert.equal(r.score, 35); assert.equal(r.maxScore, 35); assert.equal(r.grade, 'S');
  assert.deepEqual(r.effects, [{ key: 'trust', value: 5 }]); assert.equal(r.aborted, false); assert.equal(r.timedOut, false);
});
test('transitions never mutate the previous state', () => {
  const s = createRun(cf); const before = JSON.stringify(s); choose(cf, s, 'ask'); assert.equal(JSON.stringify(s), before);
});
test('requires hides a choice until its condition holds', () => {
  assert.deepEqual(choicesOf(cf, upTo(['stop'])).map((c) => c.choice.id), ['halt', 'sail']);
  assert.ok(choicesOf(cf, upTo(BEST.slice(0, -1))).some((c) => c.choice.id === 'truth'));
  assert.throws(() => choose(cf, upTo(['stop']), 'truth'), { code: 'choice' });
});
test('conditions cover seen, visited, score, time and missing variables', () => {
  const s = upTo(['ask', ['point'], '>']);
  assert.ok(meets([{ seen: 'x.curve' }, { visited: 'd.curve' }, { var: 'score', op: '>=', value: 10 }, { var: 'time', op: '==', value: 2 }, { var: 'nothing', op: '==', value: 0 }], s));
  assert.ok(!meets([{ seen: 'x.links' }], s)); assert.ok(!meets([{ var: 'proof', op: 'constructor', value: 1 }], s));
});
test('illegal moves throw', () => {
  const s = createRun(cf);
  assert.throws(() => answer(cf, s, ['point']), { code: 'phase' }); assert.throws(() => proceed(cf, s), { code: 'phase' });
  const d = choose(cf, s, 'ask');
  for (const bad of [[], ['nope'], ['point', 'sea'], ['point', 'point']]) assert.throws(() => answer(cf, d, bad), { code: 'answer' });
});
test('the clock: overspending leads through the timeout phase to the authored ending', () => {
  const s = choose(cf, createRun(cf), 'wait');
  assert.equal(s.phase, 'timeout'); assert.equal(timeLeft(cf, s), 0);
  const r = resultOf(cf, proceed(cf, s)); assert.equal(r.endingId, 'e.late'); assert.ok(r.timedOut); assert.equal(r.grade, 'D');
});
test('spending exactly the budget is allowed; without an authored node the grimmest reachable ending is used', () => {
  const c = sampleCase(); c.clock.budget = 13; assert.equal(choose(c, createRun(c), 'wait').phase, 'scene');
  const d = sampleCase(); delete d.nodes.timeout; assert.equal(timeoutTarget(d, 'n.captain'), 'e.bad'); assert.equal(timeoutTarget(d, 'e.good'), 'e.good');
});
test('scoring: single, multi and order', () => {
  assert.equal(scoreAnswer(cf.nodes['d.curve'], ['sea']).points, 0);
  assert.equal(scoreAnswer(cf.nodes['d.food'], ['ham']).points, 5);
  assert.equal(scoreAnswer(cf.nodes['d.food'], ['ham', 'well', 'milk']).points, 5);
  assert.equal(scoreAnswer(cf.nodes['d.food'], ['ham', 'well', 'milk', 'bread']).points, 0);
  const order = cf.nodes['d.order']; assert.equal(scoreAnswer(order, order.answer).points, 10); assert.equal(scoreAnswer(order, order.answer.slice().reverse()).points, 0);
  assert.equal(scoreAnswer(order, ['seize', 'treat', 'fix', 'report']).points, 7);
});
test('points are paid once even when a hub is revisited', () => {
  const c = sampleCase(); c.nodes['n.galley'].choices[0].to = 'n.galley'; c.nodes['n.galley'].choices[0].cost = {};
  const s = upTo(['ask', ['point'], '>', 'table', 'table'], c); assert.equal(s.score, 15);
});
test('grades are capped by the way the story ends', () => {
  assert.equal(gradeOf(10, 10, 'catastrophic'), 'B'); assert.equal(gradeOf(10, 10, 'grim'), 'A'); assert.equal(gradeOf(0, 10, 'triumphant'), 'D');
});
test('explore reaches every node and ending', () => {
  const x = explore(cf); assert.equal(x.truncated, false); assert.equal(x.endings.size, endingsOf(cf).length); assert.equal(x.nodes.size, Object.keys(cf.nodes).length);
});
test('parent variables override defaults and are stored for resume', () => {
  const s = createRun(cf, { vars: { proof: 5, score: 99, ok: true, bad: 'x' } });
  assert.equal(s.vars.proof, 5); assert.equal(s.vars.ok, 1); assert.equal(s.score, 0); assert.ok(!('bad' in s.vars));
  assert.equal(restoreRun(cf, compactRun(choose(cf, s, 'stop'))).vars.proof, 5);
});
test('save and restore round-trips at every step, full and compact', () => {
  let s = createRun(cf); const same = (a, b) => { for (const k of ['node', 'phase', 'score', 'time', 'vars', 'seen', 'pending']) assert.deepEqual(a[k], b[k], k); };
  for (const x of BEST) { s = x === '>' ? proceed(cf, s) : Array.isArray(x) ? answer(cf, s, x) : choose(cf, s, x); same(restoreRun(cf, serializeRun(s)), s); same(restoreRun(cf, compactRun(s)), s); }
});
test('stale, tampered or foreign saves are refused', () => {
  const s = compactRun(upTo(['ask', ['point']]));
  assert.equal(restoreRun(cf, 'not json'), null); assert.equal(restoreRun(cf, { ...s, caseId: 'cf.other' }), null); assert.equal(restoreRun(cf, { ...s, v: 99 }), null);
  assert.equal(restoreRun(cf, { ...s, history: [{ node: 'n.dock', kind: 'choice', pick: 'gone' }] }), null); assert.equal(restoreRun(cf, { ...s, node: 'e.good' }), null);
});
test('divergence names the decision that closed another road', () => {
  const s = upTo([...BEST.slice(0, -1), 'halt']); assert.deepEqual(divergence(cf, s, 'e.bad'), { kind: 'choice', node: 'n.captain', pick: 'halt' });
});
test('maxScoreOf respects the clock', () => {
  const c = sampleCase(); c.clock.budget = 3; assert.ok(maxScoreOf(c) < 35);
});
test('validators accept the sample and catch structural damage', async () => {
  assert.deepEqual(validateBasics(cf), []); const r = await validateCaseFile(cf); assert.deepEqual(r.errors, []);
  const broken = sampleCase(); broken.nodes['n.dock'].choices[0].to = 'nowhere'; broken.nodes['d.curve'].answer = ['zzz']; broken.title.ja = '';
  const e = validateBasics(broken).join('\n'); assert.match(e, /unresolved node nowhere/); assert.match(e, /d\.curve\.answer/); assert.match(e, /title\.ja/);
});
test('tryMove ignores double clicks, stale controls and finished runs', () => {
  const last = upTo(BEST.slice(0, -1)); const turn = turnOf(last); const ended = tryMove(cf, last, 'choose', 'truth', turn);
  assert.equal(ended.phase, 'ended'); assert.equal(tryMove(cf, ended, 'choose', 'truth', turn), null); assert.equal(tryMove(cf, ended, 'choose', 'truth', turnOf(ended)), null);
  const d = upTo(['ask']); const dt = turnOf(d); const fb = tryMove(cf, d, 'answer', ['point'], dt);
  assert.equal(fb.phase, 'feedback'); assert.equal(tryMove(cf, fb, 'answer', ['point'], dt), null);
  const ft = turnOf(fb); const next = tryMove(cf, fb, 'proceed', null, ft); assert.equal(next.node, 'n.galley'); assert.equal(tryMove(cf, next, 'proceed', null, ft), null);
  const s = createRun(cf); const out = tryMove(cf, s, 'choose', 'wait', turnOf(s)); assert.equal(out.phase, 'timeout'); assert.equal(tryMove(cf, out, 'choose', 'wait', turnOf(s)), null);
  const tt = turnOf(out); const over = tryMove(cf, out, 'proceed', null, tt); assert.equal(over.phase, 'ended'); assert.equal(tryMove(cf, over, 'proceed', null, tt), null);
  assert.equal(tryMove(cf, null, 'choose', 'ask', ''), null); assert.equal(tryMove(cf, upTo(['stop']), 'choose', 'truth', turnOf(upTo(['stop']))), null);
});
test('a control drawn for an earlier visit to the same scene is stale', () => {
  const c = sampleCase(); c.nodes['n.dock'].choices[1].to = 'n.dock'; const s = createRun(c); const t0 = turnOf(s); const again = tryMove(c, s, 'choose', 'stop', t0);
  assert.equal(again.node, 'n.dock'); assert.equal(tryMove(c, again, 'choose', 'stop', t0), null);
});
