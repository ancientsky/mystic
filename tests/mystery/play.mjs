// Headless player for 「未明」: drives the real simulation engine with the campaign runner, the way the game controller
// will. Shared by the end-to-end tests. Not a test file itself.
import * as sim from '../../src/sim/index.js';
import { explore } from '../../src/data/history/validate.js';
import { buildMysteryConfig, createMysteryRunner, CHAPTER_BY_ID, EVENT_BY_ID, PACKAGE_BY_ID, HYPOTHESIS_AXES, BOARD_RULES, logic } from '../../src/data/mystery/index.js';

/** The world the engine tests use: the real dataset when present, else the synthetic one. */
export async function loadWorld() { const { bestWorld } = await import('../sim/fixture.mjs'); return bestWorld(); }

const chipsFor = (axis, opt, n) => {
  const ids = HYPOTHESIS_AXES.find((a) => a.id === axis).options.map((o) => o.id);
  const out = Object.fromEntries(ids.map((k) => [k, 0])); out[opt] = n;
  let rest = BOARD_RULES.chips - n; while (rest > 0) for (const k of ids) { if (k !== opt && rest > 0) { out[k]++; rest--; } }
  return out;
};
const wrongOf = (pkg, axis) => HYPOTHESIS_AXES.find((a) => a.id === axis).options.map((o) => o.id).find((o) => o !== PACKAGE_BY_ID[pkg].truth[axis]);

/** The ending node of a chapter a strategy aims for: the first of its preferences that this package can reach. */
function chapterResult(id, pkg, prefer) {
  const cf = structuredClone(CHAPTER_BY_ID[id]); Object.assign(cf.vars, logic.packageVars(pkg));
  const reach = explore(cf).endings;
  const node = [...prefer, ...reach].find((n) => reach.has(n));
  const n = cf.nodes[node];
  return { endingId: n.id, score: 0, effects: n.effects ?? [] };
}

// choices a careful commander does not take: theatre, deals, names, premature all-clears
const TRAPS = ['mys.lockdown_major', 'mys.deal_asterion', 'mys.attributed_wrong', 'mys.cull_nocomp', 'mys.stood_down'];
const trap = (ev, choiceId) => ev.choices.find((c) => c.id === choiceId).effects.some((f) => (f.op === 'flag' && TRAPS.includes(f.name)) || (f.op === 'sim' && ['theatre', 'misalloc', 'panic'].includes(f.hook)));
const BEST = ['n.end-clean', 'n.end-true', 'n.end-measured', 'n.end-heard', 'n.end-true-safe', 'n.end-proof', 'n.end-truth', 'n.end-renewed'];
const POOR = ['n.timeout', 'n.end-thin', 'n.end-skew', 'n.end-anchored', 'n.end-empty', 'n.end-shelved', 'n.end-buried', 'n.end-miss', 'n.end-conditional'];

/**
 * Strategies. `board(runner, day, pkg)` returns commands; `choice(ev, choices)` picks an event choice id;
 * `chapters` is the preference list of ending nodes; `skip` declines the optional chapters.
 */
export const STRATEGIES = {
  // knows nothing, commits to nothing, takes the first option offered
  passive: { chapters: POOR, skip: true, choice: (ev, cs) => cs[0].id, board: () => [] },
  // reads the evidence correctly: leans by day 12, commits on every axis by day 30, buys what the commitments unlock
  sound: {
    chapters: BEST, skip: false, choice: (ev, cs) => (cs.find((c) => !trap(ev, c.id)) ?? cs[0]).id,
    board(runner, day, pkg) {
      const out = []; const truth = PACKAGE_BY_ID[pkg].truth; const v = runner.view();
      for (const axis of Object.keys(truth)) {
        if (v.commits[axis]) continue;
        if (day === 12) out.push(...runner.setAllocation(axis, chipsFor(axis, truth[axis], 5)).commands);
        if (day === 30) { out.push(...runner.setAllocation(axis, chipsFor(axis, truth[axis], 8)).commands); out.push(...runner.commit(axis, truth[axis]).commands); }
      }
      if (day === 32 || day === 62 || day === 112) { const left = runner.resNow; for (const a of runner.availableActions()) if ((PACKAGE_BY_ID[pkg].tools[a.tool] ?? 0) > 0) { const r = runner.act(a.id, left); if (r.ok) { left.funds -= a.cost.funds ?? 0; left.pc -= a.cost.pc ?? 0; out.push(...r.commands); } } }
      return out;
    },
  },
  // certain, early and wrong: respiratory spread from person to person (or, where that is the truth, a product), then mass quarantine
  quarantine: {
    chapters: POOR, skip: true, choice: (ev, cs) => cs[cs.length - 1].id,
    board(runner, day, pkg) {
      const out = []; const truth = PACKAGE_BY_ID[pkg].truth; const opt = truth.route === 'p2p-resp' ? 'vehicle' : 'p2p-resp';
      if (day === 10) { out.push(...runner.setAllocation('route', chipsFor('route', opt, 9)).commands); out.push(...runner.commit('route', opt).commands); }
      if (day === 10) { const o = wrongOf(pkg, 'incubation'); out.push(...runner.setAllocation('incubation', chipsFor('incubation', o, 9)).commands); out.push(...runner.commit('incubation', o).commands); }
      if (day === 12 || day === 40 || day === 70) { { const left = runner.resNow; for (const a of runner.availableActions()) { const r = runner.act(a.id, left); if (r.ok) { left.funds -= a.cost.funds ?? 0; left.pc -= a.cost.pc ?? 0; out.push(...r.commands); } } } out.push({ type: 'applyHook', hook: 'lockdown', strength: 2 }, { type: 'applyHook', hook: 'trace', strength: 2 }); }
      return out;
    },
  },
  // the same commander with the same wrong convictions, who never enforces them: the control arm for `quarantine`
  'quarantine-control': {
    chapters: POOR, skip: true, choice: (ev, cs) => cs[cs.length - 1].id,
    board(runner, day, pkg) {
      const out = []; const truth = PACKAGE_BY_ID[pkg].truth; const opt = truth.route === 'p2p-resp' ? 'vehicle' : 'p2p-resp';
      if (day === 10) { out.push(...runner.setAllocation('route', chipsFor('route', opt, 9)).commands); out.push(...runner.commit('route', opt).commands); }
      if (day === 10) { const o = wrongOf(pkg, 'incubation'); out.push(...runner.setAllocation('incubation', chipsFor('incubation', o, 9)).commands); out.push(...runner.commit('incubation', o).commands); }
      if (day < 0) { { const left = runner.resNow; for (const a of runner.availableActions()) { const r = runner.act(a.id, left); if (r.ok) { left.funds -= a.cost.funds ?? 0; left.pc -= a.cost.pc ?? 0; out.push(...r.commands); } } } out.push({ type: 'applyHook', hook: 'lockdown', strength: 2 }, { type: 'applyHook', hook: 'trace', strength: 2 }); }
      return out;
    },
  },
};
// the sound commander who commits correctly and then buys nothing: isolates what the targeted actions themselves do
STRATEGIES['sound-no-tools'] = { ...STRATEGIES.sound, board(runner, day, pkg) { return [32, 62, 112].includes(day) ? [] : STRATEGIES.sound.board(runner, day, pkg); } };

/** Play one whole campaign. Returns { game, runner, epilogue, log }. */
export function playMystery(world, pkg, strategyName, seed = 'e2e') {
  const strat = STRATEGIES[strategyName];
  const { config } = buildMysteryConfig(seed, { pkg });
  const game = sim.createGame(world, config);
  const runner = createMysteryRunner({ seed, pkg });
  const log = { events: [], chapters: [], skipped: [], beats: [], acts: [], hooks: [], actions: [], rejected: [], checkpoints: [], evidence: 0, anomalies: [] };
  const perform = (cmds) => {
    for (const c of cmds) {
      if (c.type === 'beat') log.beats.push(c.id);
      else if (c.type === 'act') log.acts.push(c.id);
      else if (c.type === 'checkpoint') log.checkpoints.push(c.entry);
      else if (c.type === 'revealBoard') log.reveal = sim.revealBoard(game, world);
      else if (c.type === 'triggerEvent') { if (sim.triggerEvent(game, world, c.id, { delay: c.delay }).ok) log.events.push(c.id); else log.rejected.push(c.id); }
      else if (c.type === 'applyHook') { const r = sim.applyHook(game, world, { hook: c.hook, strength: c.strength }); (r.ok ? log.hooks : log.rejected).push(c.hook); }
      else if (c.type === 'action') { const r = sim.applyAction(game, world, c.action); (r.ok ? log.actions : log.rejected).push(c.action.type + ':' + (c.action.id ?? c.action.axis) + (r.ok ? '' : '=' + r.reason)); }
      else if (c.type === 'chapter') {
        if (c.optional && strat.skip) { log.skipped.push(c.id); perform(runner.skipChapter(c.id)); }
        else { log.chapters.push(c.id); perform(runner.onChapterResult(c.id, chapterResult(c.id, pkg, strat.chapters))); }
      }
    }
  };
  const decide = () => {
    let guard = 0;
    while (game.pendingDecisions.length && guard++ < 12) {
      const dec = sim.getView(game, world).pendingDecisions[0]; const open = dec.choices.filter((x) => x.available);
      const story = EVENT_BY_ID[dec.eventId];
      const pick = story ? strat.choice(story, open) : open[0].id;
      sim.resolveDecision(game, world, dec.id, pick);
      if (story) runner.onDecision(dec.eventId, pick);
    }
  };
  Object.defineProperty(runner, 'resNow', { get: () => { const r = sim.getView(game, world).resources; return { funds: r.funds, pc: r.pc }; } });
  perform(runner.begin());
  let guard = 0;
  while (runner.phase === 'running' && guard++ < 600) {
    decide();
    if (!game.ended) {
      perform(strat.board(runner, game.day, pkg));
      sim.step(game, world);
      const out = sim.drainOutbox(game);
      for (const e of out) { if (e.type === 'anomaly') log.anomalies.push(e.anomaly); if (e.type === 'board' && /vindicated|refuted/.test(e.key) && !game.ended) log.earlyVerdicts = (log.earlyVerdicts ?? 0) + 1; }
      log.evidence += runner.onSimEvents(out).length;
    }
    perform(runner.tick({ day: game.day, ended: !!game.ended, trigger: game.ended ? game.ended.trigger : null, pending: game.pendingDecisions.length }));
  }
  const summary = sim.summarize(game, world);
  const epilogue = runner.conclude(summary);
  return { game, runner, epilogue, log, summary };
}
