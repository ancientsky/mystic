// Replays a history campaign (src/data/history) headlessly: the pack's own dated `historicalPolicy`, a passive run and a
// competent bot, measured at the pack's `targetBand.untilDay`. Used by round4.test.mjs and for the calibration table.
import * as sim from '../../src/sim/index.js';
import { sensibleBot } from './bot.mjs';
import { natBot } from './natbot.mjs';

const TRANSIENT = /need_detection|cooldown|no_funds|no_pc|too_soon|need_vaccine|need_diagnostics|busy|in_progress/;
/** Resolve every pending decision: the option history took (policy.choices, keyed by beat id) or the first one offered. */
export function decideLikeHistory(st, world, choices) {
  for (const p of [...st.pendingDecisions]) {
    const v = sim.getView(st, world).pendingDecisions.find((x) => x.id === p.id); if (!v) break;
    const open = v.choices.filter((c) => c.available), tail = String(p.eventId).split('.').pop();
    const want = choices && (choices[p.eventId] || choices['b.' + tail]);
    const pick = open.find((c) => c.id === want) || open[0] || v.choices[0];
    if (!pick || !sim.resolveDecision(st, world, p.id, pick.id).ok) break;
  }
}
/** kind: 'passive' | 'policy' | 'competent'. Returns { deaths, reported, cases, shadow, day, end, refused }. */
export function playHistory(c, world, kind, opts = {}) {
  const band = c.targetBand || {}, days = Math.min(opts.days || band.untilDay || 400, opts.cap || 1300), P = c.historicalPolicy || { steps: [], choices: {} };
  const st = sim.createGame(world, { seed: opts.seed || 'h1', difficulty: 'officer', ...c.sim, ...(opts.config || {}) });
  const queue = kind === 'policy' ? P.steps.map((s) => ({ ...s, tries: 0 })) : [], refused = [];
  const bot = kind === 'competent' ? (st.nat ? natBot('eliminate') : sensibleBot()) : null;
  for (let d = 0; d < days && !st.ended; d++) {
    decideLikeHistory(st, world, P.choices);
    for (let i = 0; i < queue.length; i++) {
      const s = queue[i]; if (s.day > st.day) break;
      const r = sim.applyAction(st, world, s.action);
      if (r.ok || !(TRANSIENT.test(String(r.reason)) && ++s.tries <= 21)) { if (!r.ok) refused.push(`${s.day} ${s.action.type}: ${r.reason}`); queue.splice(i--, 1); }
    }
    if (bot) bot(st, world);
    if (st.ended) break;
    sim.step(st, world); sim.drainOutbox(st);
  }
  const nat = st.nat, m = st.main;
  return { st, deaths: nat ? nat.agg.dead : m.tot.dead, reported: nat ? nat.agg.repD : m.tot.repD, cases: nat ? nat.agg.rep : m.tot.rep, shadow: nat ? nat.agg.shDead : st.shadow.tot.dead,
    day: st.day, end: st.ended ? st.ended.endingId : null, trigger: st.ended ? st.ended.trigger : null, refused };
}
/** The figure a campaign's band counts: reported deaths for notification-based records, all deaths for modelled ones. */
export const counted = (c, r) => (c.targetBand?.deaths?.count === 'reported' ? r.reported : r.deaths);
