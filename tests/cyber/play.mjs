// Headless player for 「幽靈疫情」: drives the real simulation engine with the campaign runner, the way the game
// controller will. Shared by the end-to-end tests. Not a test file itself.
import * as sim from '../../src/sim/index.js';
import { explore } from '../../src/data/history/validate.js';
import {
  buildCyberConfig, createCyberRunner, chapterFor, EVENT_BY_ID, VARIANT_BY_ID, HYPOTHESIS_AXES, INCIDENT_BY_ID, LEVER_BY_ID, logic as L,
} from '../../src/data/cyber/index.js';

/** The world the engine tests use: the real dataset when present, else the synthetic one. */
export async function loadWorld() { const { bestWorld } = await import('../sim/fixture.mjs'); return bestWorld(); }
/** The Taiwan national world (TWN replaced by its 22 counties). */
export async function loadTaiwanWorld() { const { taiwanWorld } = await import('../sim/natbot.mjs'); return (await taiwanWorld()).world; }

const wrongOf = (v, axis) => HYPOTHESIS_AXES.find((a) => a.id === axis).options.map((o) => o.id).find((o) => o !== VARIANT_BY_ID[v].truth[axis]);
const worth = (v, tool) => (tool ? L.toolWorth(VARIANT_BY_ID[v], tool) : 0);

/** The ending of a chapter a strategy aims for: the first of its preferences that this truth can reach. */
function chapterResult(id, v, prefer) {
  const cf = structuredClone(chapterFor(id, v));
  const reach = explore(cf).endings;
  const key = [...prefer, ...reach].find((n) => reach.has(n));
  const n = cf.nodes[key];
  return { endingId: n.id, score: 0, effects: n.effects ?? [] };
}

const BEST = ['n.e-held', 'n.e-residual', 'n.e-looked', 'n.e-stayed', 'n.e-counted', 'n.e-layers', 'n.e-pattern'];
const POOR = ['n.e-silent', 'n.e-averaged', 'n.e-desk', 'n.e-harm', 'n.e-screen', 'n.e-noise', 'n.e-empty'];
const OVER = ['n.e-held-site', 'n.e-limits', 'n.e-partial', 'n.e-harm', 'n.e-borrowed', 'n.e-noise', 'n.e-flat-confirm'];
const DENY = ['n.e-denied', 'n.e-certain', 'n.e-desk', 'n.e-near', 'n.e-screen', 'n.e-purge', 'n.e-flat-deny'];
const VERIFY_PLAN = [['lv.callback', 'web'], ['lv.phone-tree', 'nndss'], ['lv.records', 'nndss'], ['lv.coc-retest', 'lis'], ['lv.callback', 'social'], ['lv.sentinel', 'syndromic'], ['lv.callback', 'intl'],
  ['lv.records', 'claims'], ['lv.callback', 'alerting'], ['lv.field', 'his'], ['lv.records', 'lis'], ['lv.phone-tree', 'hotline']];

/**
 * Strategies. `daily(runner, day, v)` returns commands; `choice(ev, open, v)` picks an event choice id; `chapters(v)`
 * is the preference list of ending nodes; `delegate` hands the optional chapters to a deputy; `incident(inc, v)`
 * lists the levers to pull when a crisis opens.
 */
export const STRATEGIES = {
  // answers the telephone and nothing else: first option offered, no levers, no board, the deputy takes the chapters
  passive: { chapters: () => POOR, delegate: true, choice: (ev, open) => open[0].id, daily: () => [], incident: () => [] },
  // verifies before speaking, speaks in calibrated terms, protects people, commits once the evidence is in
  sound: {
    chapters: (v) => [...BEST, L.isReal(VARIANT_BY_ID[v]) ? 'n.e-ledger-yes' : 'n.e-ledger-no'], delegate: false, repair: true,
    choice: (ev, open, v) => [...open].sort((a, b) => worth(v, pick(ev, b.id).tool) - worth(v, pick(ev, a.id).tool))[0].id,
    incident: (inc, v) => [...inc.levers].sort((a, b) => worth(v, LEVER_BY_ID[b].tool) - worth(v, LEVER_BY_ID[a].tool)),
    daily(runner, day, v) {
      const out = []; const truth = VARIANT_BY_ID[v].truth; const use = (id, target) => { const r = runner.useLever(id, target); if (r.ok) out.push(...r.commands); return r.ok; };
      if (day <= 21) {
        const [lv, sys] = VERIFY_PLAN[day % VERIFY_PLAN.length]; use(lv, sys);
        use('lv.counter'); if (day === 1) use('lv.auth'); if (day === 3 || day === 6) { use('lv.platform-channel'); use('lv.takedown'); } if (day === 2) use('lv.prebunk');
        if (day === 3 || day === 8) use('lv.protect'); if (day === 4 || day === 9) use('lv.poison'); if (day === 2 || day === 9) use('lv.cert');
        if (day >= 1 && day % 2 === 1) out.push(...runner.statement('verifying', 0.5, { ledger: true }).commands);
        for (const a of HYPOTHESIS_AXES) {
          if (runner.view().commits[a.id]) continue;
          if (day === 5) out.push(...runner.setAllocation(a.id, { [truth[a.id]]: 5 }).commands);
          if (day === 10) { out.push(...runner.setAllocation(a.id, { [truth[a.id]]: 9 }).commands); out.push(...runner.commit(a.id, truth[a.id]).commands); }
        }
        if (day === 11 || day === 14) for (const lv of runner.availableLevers()) if (lv.ok && lv.unlockedBy && worth(v, LEVER_BY_ID[lv.id].tool) >= 2) use(lv.id, lv.channel ? 'lis' : undefined);
      }
      return out;
    },
  },
  // believes the alert: confirms early and loudly, orders restrictions, names a culprit
  alarmed: {
    chapters: () => OVER, delegate: true, choice: (ev, open) => open[open.length - 1].id, incident: (inc) => inc.levers.slice(0, 1),
    daily(runner, day, v) {
      const out = [];
      if (day === 2) { const o = L.isReal(VARIANT_BY_ID[v]) ? 'engineered' : 'natural'; out.push(...runner.setAllocation('pathogen', { [o]: 10 }).commands, ...runner.commit('pathogen', o).commands); }
      if ([3, 10].includes(day)) { const r = runner.useLever('lv.confirm'); if (r.ok) out.push(...r.commands); }
      if (day === 4) { const r = runner.useLever('lv.npi'); if (r.ok) out.push(...r.commands); }
      return out;
    },
  },
  // certain from the first hour that it is all false: denies flatly, never looks, has it taken down
  debunker: {
    chapters: () => DENY, delegate: true, choice: (ev, open) => open[0].id, incident: (inc) => inc.levers.filter((l) => ['lv.counter', 'lv.takedown', 'lv.deny'].includes(l)),
    daily(runner, day) {
      const out = [];
      if (day === 1) out.push(...runner.setAllocation('pathogen', { none: 10 }).commands, ...runner.commit('pathogen', 'none').commands);
      if (day >= 2 && day <= 21 && day % 3 === 2) { const r = runner.useLever('lv.deny'); if (r.ok) out.push(...r.commands); }
      if (day >= 2 && day <= 21 && day % 2 === 0) { const r = runner.useLever('lv.counter'); if (r.ok) out.push(...r.commands); }
      if (day === 3 || day === 7) { const r = runner.useLever('lv.takedown'); if (r.ok) out.push(...r.commands); }
      return out;
    },
  },
};
const pick = (ev, choiceId) => ev.choices.find((c) => c.id === choiceId);

/** Play one whole campaign. Returns { game, runner, epilogue, summary, log }. */
export function playCyber(world, variant, strategyName, { seed = 'e2e', mode = 'global', stopAt = Infinity, dropHooks = false, useEffects = false } = {}) {
  const strat = STRATEGIES[strategyName];
  const { config } = buildCyberConfig(seed, { variant, mode });
  const game = sim.createGame(world, config);
  let runner = createCyberRunner({ seed, variant, mode });
  const log = { events: [], chapters: [], delegated: [], beats: [], acts: [], hooks: [], actions: [], rejected: [], soft: [], checkpoints: [], incidents: [], closed: [], statements: [], verified: [], repaired: [], dropped: [], maxPending: 0, purged: 0, interlude: null };
  const perform = (cmds) => {
    for (const c of cmds) {
      if (c.type === 'beat') log.beats.push(c.id);
      else if (c.type === 'act') log.acts.push(c.id);
      else if (c.type === 'checkpoint') log.checkpoints.push(c);
      else if (c.type === 'interlude') log.interlude = c;
      else if (c.type === 'statement') log.statements.push(c);
      else if (c.type === 'incidentClosed') log.closed.push(`${c.id}:${c.outcome}`);
      else if (c.type === 'triggerEvent') { if (sim.triggerEvent(game, world, c.id, { delay: c.delay }).ok) log.events.push(c.id); else log.rejected.push(c.id); }
      else if (c.type === 'applyHook') { if (dropHooks) { log.dropped.push(c.hook); continue; } const r = sim.applyHook(game, world, { hook: c.hook, strength: c.strength }); (r.ok ? log.hooks : log.rejected).push(c.hook); }
      else if (c.type === 'action' && useEffects && c.effects) { const r = sim.applyEffects(game, world, c.effects, { source: c.source }); (r.ok ? log.actions : log.rejected).push(c.action.type); }
      else if (c.type === 'action') { const r = sim.applyAction(game, world, c.action); (r.ok ? log.actions : c.soft ? log.soft : log.rejected).push(c.action.type + (c.action.feed ? ':' + c.action.feed : '') + (r.ok ? '' : '=' + r.reason)); }
      else if (c.type === 'incident') {
        log.incidents.push(c.id);
        for (const lv of strat.incident(INCIDENT_BY_ID[c.id], variant).slice(0, c.need)) { const r = runner.useLever(lv, c.systems[0]); if (r.ok) perform(r.commands); }
      } else if (c.type === 'chapter') {
        if (c.optional && strat.delegate) { log.delegated.push(c.id); perform(runner.delegateChapter(c.id)); }
        else { log.chapters.push(c.id); perform(runner.onChapterResult(c.id, chapterResult(c.id, variant, strat.chapters(variant)))); }
      }
    }
  };
  const decide = () => {
    log.maxPending = Math.max(log.maxPending, game.pendingDecisions.length);
    let guard = 0;
    while (game.pendingDecisions.length && guard++ < 12) {
      const dec = sim.getView(game, world).pendingDecisions[0]; const open = dec.choices.filter((x) => x.available);
      const story = EVENT_BY_ID[dec.eventId];
      const choice = story ? strat.choice(story, open, variant) : open[0].id;
      sim.resolveDecision(game, world, dec.id, choice);
      if (story) perform(runner.onDecision(dec.eventId, choice).commands);
    }
  };
  perform(runner.begin());
  let guard = 0;
  while (runner.phase === 'running' && guard++ < 400 && game.day < stopAt) {
    decide();
    if (!game.ended) {
      perform(strat.daily(runner, game.day, variant));
      sim.step(game, world);
      const got = runner.onSimEvents(sim.drainOutbox(game));
      for (const x of got.verified) {
        log.verified.push(x.sys); log.purged += x.purged;
        if (strat.repair && x.status === 'compromised') { perform(runner.containSystem(x.sys).commands); perform(runner.restoreSystem(x.sys).commands); log.repaired.push(x.sys); }
      }
    }
    perform(runner.tick({ day: game.day, ended: !!game.ended, trigger: game.ended ? game.ended.trigger : null, pending: game.pendingDecisions.length, info: sim.getView(game, world).info }));
  }
  if (game.day >= stopAt && runner.phase === 'running') return { game, runner, log, config };
  const summary = sim.summarize(game, world);
  const epilogue = runner.conclude(summary);
  return { game, runner, epilogue, summary, log, config };
}
