// End to end: each of the eight hidden truths is played headless through the REAL simulation engine, driven by the
// campaign runner exactly as the game controller will drive it (tests/mystery/play.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../../src/sim/index.js';
import { loadWorld, playMystery, STRATEGIES } from './play.mjs';
import { PKG_IDS, PACKAGE_BY_ID, CHAPTERS, EVENTS, ENDING_BY_ID, OPTIONAL_CHAPTER_IDS, buildMysteryConfig, logic as L } from '../../src/data/mystery/index.js';

const world = await loadWorld();
const cache = new Map();
const play = (p, s) => { const k = `${p}/${s}`; if (!cache.has(k)) cache.set(k, playMystery(world, p, s)); return cache.get(k); };
const cum = (r) => r.game.main.tot.cum;

test('the engine accepts the configuration of every package and hides the truth', () => {
  for (const p of PKG_IDS) {
    const { config, content } = buildMysteryConfig('cfg', { pkg: p });
    const game = sim.createGame(world, config);
    const view = sim.getView(game, world); const text = JSON.stringify(view);
    assert.equal(view.scenario.id, 'diseasex'); assert.ok(!text.includes(`mys-${p}`) && !text.includes('"truth"'), `package ${p} leaks into the view`);
    assert.equal(view.board.axes.length, 4); assert.ok(!('suggested' in view.board), 'the view carries no reading of the evidence'); assert.equal(view.board.rules.minChips, 6); assert.equal(view.board.targeted.length, 19);
    assert.deepEqual(view.customMeters.map((m) => m.id), ['heat', 'morale']);
    const st = sim.contentStatus(game); assert.ok(st.attached && st.counts.ev === EVENTS.length, JSON.stringify(st.counts));
    // save and reload with the same content
    const again = sim.deserialize(sim.serialize(game), content); assert.ok(sim.contentStatus(again).attached);
  }
});

for (const p of PKG_IDS) {
  test(`package ${p}: plays from the cold open to the epilogue, and different commanders reach different endings`, () => {
    const runs = Object.fromEntries(['passive', 'sound', 'quarantine'].map((s) => [s, play(p, s)]));
    for (const [name, r] of Object.entries(runs)) {
      const where = `${p}/${name}`;
      assert.equal(r.runner.phase, 'done', where); assert.ok(r.game.day >= 240, `${where}: stopped on day ${r.game.day}`);
      assert.deepEqual(r.log.rejected.filter((x) => !/cooldown/.test(x)), [], `${where}: the engine refused a runner command`);
      assert.deepEqual(r.log.acts, ['act1', 'act2', 'act3', 'act4', 'act5'], where);
      // verdicts are deferred: nothing is judged at the act boundaries, everything once at the epilogue
      assert.equal(r.log.earlyVerdicts ?? 0, 0, `${where}: the engine judged a commitment before the reveal`);
      assert.ok(r.log.reveal, `${where}: the runner asked for the reveal`);
      // the story is the only source of decisions
      assert.deepEqual(Object.keys(r.game.events.count).filter((id) => !/^mev\./.test(id)), [], `${where}: a built-in event fired`);
      assert.equal(r.log.checkpoints.length, 5, where);
      // every spine chapter was played; optional ones were played or delegated according to the strategy
      const all = [...r.log.chapters, ...r.log.skipped]; assert.deepEqual(all.sort(), CHAPTERS.map((c) => c.id).sort(), where);
      assert.deepEqual(r.log.skipped, STRATEGIES[name].skip ? OPTIONAL_CHAPTER_IDS : [], where);
      // the story decisions really fired inside the engine and were answered
      assert.ok(r.log.events.length >= 35, `${where}: ${r.log.events.length} story decisions`);
      for (const id of r.log.events) assert.equal(r.game.events.count[id], 1, `${where}: ${id} did not fire exactly once`);
      assert.equal(r.game.pendingDecisions.filter((d) => /^mev\./.test(d.eventId)).length <= 1, true);
      // evidence reached the Board, in the engine and in the campaign, and only this world's
      assert.ok(r.epilogue.clues.length >= 4, `${where}: ${r.epilogue.clues.length} clues found`);
      assert.ok(r.epilogue.herrings.length >= 3, `${where}: ${r.epilogue.herrings.length} red herrings found`);
      for (const e of sim.getView(r.game, world).board.evidence) assert.ok(/^ev\.s\./.test(e.id) || e.id.startsWith(`ev.${p}.`), `${where}: ${e.id} belongs to another truth`);
      // the epilogue
      assert.equal(r.epilogue.truth.id, p); assert.ok(ENDING_BY_ID[r.epilogue.ending.id], where);
      assert.ok(L.endingsInScope(p).includes(r.epilogue.ending), `${where}: ${r.epilogue.ending.id} is out of scope`);
      assert.equal(r.epilogue.ctx.toll, r.summary.deaths.actual);
      assert.deepEqual(r.summary.board.axes.route.truth, PACKAGE_BY_ID[p].truth.route, 'the engine reveals the same truth after the game');
    }
    const endings = new Set(Object.values(runs).map((r) => r.epilogue.ending.id));
    assert.ok(endings.size >= 2, `package ${p}: every strategy ended in ${[...endings]}`);
    // being right is rewarded, in the campaign and in the engine
    const s = runs.sound, q = runs.quarantine;
    assert.equal(s.epilogue.ctx['board.axesCorrect'], 4); assert.equal(q.epilogue.ctx['board.route.correct'], 0); assert.ok(q.epilogue.ctx.wrongCommits >= 2);
    assert.ok(s.epilogue.board.calibration > 80 && q.epilogue.board.calibration < 40, `calibration ${s.epilogue.board.calibration} vs ${q.epilogue.board.calibration}`);
    assert.ok(s.epilogue.meters.cred > q.epilogue.meters.cred + 30);
    assert.ok(s.summary.board.axes.route.brier < q.summary.board.axes.route.brier, 'the engine board saw the same chips');
    assert.equal(s.summary.board.axes.route.verdict, 'right'); assert.equal(q.summary.board.axes.route.verdict, 'wrong');
    assert.ok(!['grim', 'catastrophic'].includes(s.epilogue.ending.tone), `${p}: a sound commander ends in ${s.epilogue.ending.id}`);
    assert.ok(['grim', 'catastrophic'].includes(q.epilogue.ending.tone), `${p}: a confidently wrong commander ends in ${q.epilogue.ending.id}`);
    assert.ok(s.summary.deaths.actual <= q.summary.deaths.actual * 1.05 + 3, `${p}: sound ${s.summary.deaths.actual} vs wrong ${q.summary.deaths.actual} deaths`);
  });
}

test('quarantine and lockdown change nothing in the truths that do not pass between people, and do in those that do', () => {
  for (const p of PKG_IDS) {
    const acted = play(p, 'quarantine'), control = play(p, 'quarantine-control');
    assert.ok(acted.log.actions.includes('board.act:ta.quarantine28') || acted.log.actions.some((a) => a.startsWith('board.act:')), `${p}: the measures were really applied`);
    assert.ok(acted.log.hooks.filter((h) => h === 'lockdown').length >= 3 && !control.log.hooks.includes('lockdown'));
    const r0 = PACKAGE_BY_ID[p].sim.over.r0; const a = cum(acted), c = cum(control);
    if (r0 === 0) {
      assert.ok(Math.abs(a - c) <= 0.02 * c, `package ${p}: mass quarantine and lockdown must not change who is infected (${Math.round(a)} vs ${Math.round(c)})`);
      // …but they are paid for
      assert.ok(acted.summary.meters.economy < control.summary.meters.economy, `package ${p}: theatre still costs`);
    }
  }
  // where the disease does spread between people with an ordinary incubation, the same measures bite
  const a = cum(play('f', 'quarantine')), c = cum(play('f', 'quarantine-control'));
  assert.ok(a < 0.85 * c, `package f: quarantine and lockdown should reduce infections (${Math.round(a)} vs ${Math.round(c)})`);
});

test('the right targeted tools bend the curve only in the truth they belong to', () => {
  // re-baselined after the treasury fix (the decisive actions are now affordable): a fifth or more everywhere
  for (const [p, f] of [['a', 0.8], ['c', 0.8], ['d', 0.8], ['f', 0.8], ['h', 0.8]]) {
    const good = play(p, 'sound'), none = play(p, 'passive');
    assert.ok(cum(good) < f * cum(none), `package ${p}: source control / recall / split definition should reduce infections (${Math.round(cum(good))} vs ${Math.round(cum(none))})`);
  }
});

test('package A: the farm standstill is affordable, is bought, and is what bends the curve', () => {
  const tools = play('a', 'sound'), none = play('a', 'sound-no-tools');
  assert.ok(tools.runner.state.campaign.actions.some((x) => x.id === 'ta.farm-standstill'), 'the decisive action was bought');
  assert.ok(tools.log.actions.includes('board.act:ta.farm-standstill'), 'and the engine accepted it');
  assert.ok(cum(tools) < 0.75 * cum(none), `same commander, same commitments, with and without the tools: ${Math.round(cum(tools))} vs ${Math.round(cum(none))}`);
  assert.ok(tools.summary.deaths.actual < none.summary.deaths.actual);
  // the story never drives the treasury below zero, so no decision can be blocked for want of funds
  for (const p of PKG_IDS) for (const s of ['passive', 'sound', 'quarantine']) assert.ok(sim.getView(play(p, s).game, world).resources.funds >= 0, `${p}/${s}: treasury below zero`);
});

test('a whole run is deterministic', () => {
  const a = playMystery(world, 'c', 'sound', 'det'), b = playMystery(world, 'c', 'sound', 'det');
  assert.equal(a.epilogue.ending.id, b.epilogue.ending.id); assert.equal(cum(a), cum(b)); assert.deepEqual(a.log.events, b.log.events); assert.deepEqual(a.runner.state, b.runner.state);
});
