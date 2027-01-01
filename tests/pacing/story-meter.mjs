// Boredom meter for the scripted campaigns (docs/PACING.md): UNKNOWN and Phantom through the real campaign host
// (tests/campaign/headless.mjs), history replays and the campaigns abroad (both phases) through the plugin harness
// (tests/campaign-tw/harness.mjs). The real plugins, the real engine and the real pacing director run in virtual time;
// what a screen costs the player is modelled as in meter.mjs. Not a test file itself.
import * as sim from '../../src/sim/index.js';
import { createDirector, beatOfEvent, paceProfile } from '../../src/game/director.js';
import { pickMicroTask, microTarget } from '../../src/game/microtasks.js';
import { nextSteps } from '../../src/game/pacing.js';
import { SECONDS_PER_DAY } from '../../src/game/clock.js';
import { READERS } from './meter.mjs';

/** Seconds a screen holds the player: a decision, a story card, an embedded case file (offer and file), a scene. */
export const COST = Object.freeze({ decision: 9, card: 6, case: 90, beat: 5, title: 4 });
const lcg = (seed) => { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; };

/**
 * A virtual clock with the director on it. The host reports what happens; time passes in whole seconds.
 *   kind  the campaign ('unknown' | 'phantom' | 'history' | 'abroad' ...): decides the tools (paceProfile)
 * → { bind({ state, world, plugin, view }), day({ events, secondsPerDay }), events(list), screen(kind, decision?), scene(kind), stats() }
 */
export function createStoryMeter({ kind, mode = 'standard', reader = 'steady', director: on = true, seed = 1 } = {}) {
  const R = READERS[reader]; let vt = 0; let speed = R.speed; let from = R.speed; let ctx = null; let perDay = SECONDS_PER_DAY; let done = []; let lastRegister = null; let lastSuggest = ''; let n = 0; let acc = 0; const skipped = new Map(); let opened = false;
  const rnd = lcg(seed); const view = () => ctx.view(); const prof = () => paceProfile(kind, { hourPaced: perDay > 6 });
  const tools = {
    suggest() {
      let own = []; try { own = ctx.plugin?.nextSteps?.(view()) || []; } catch { own = []; }
      const side = /unknown|phantom/.test(kind) ? (x) => !['tech', 'teams', 'research', 'field'].includes(x.panel) : () => true;
      const step = [...own, ...nextSteps(view()).filter(side)].find((x) => x.key !== lastSuggest && !/\.(hold|watch|brief)$/.test(x.key)); if (!step) return false;
      lastSuggest = step.key; d.beat('prompt', { cat: `suggest:${step.panel}` }); if (rnd() < 0.5) { hold(3); d.beat('action', { cat: `jump:${step.panel}` }); }
      return true;
    },
    micro() {
      const scope = prof().micro; if (!scope) return false;
      const v = view(); const task = pickMicroTask(v, { done: [...done, ...[...skipped].filter(([, day]) => v.day - day < 60).map(([id]) => id)], lastCat: d.lastCategory(), lastRegister, rand: ((v.day + 1) * 2654435761 + (++n) * 40503 >>> 0) / 4294967296, scope });
      if (!task) return false;
      lastRegister = task.register; d.beat('micro', { cat: task.cat });
      if (rnd() < 0.8) { const o = task.options[Math.floor(rnd() * task.options.length)]; done.push(task.id); hold(5); if (o.effects.length) { const r = sim.applyEffects(ctx.state, ctx.world, o.effects, { source: `pace.${task.id}`, target: microTarget(v, ctx.world) ?? undefined }); if (!r.ok) throw new Error(`micro-task ${task.id}.${o.id}: ${r.reason}`); } d.beat('action', { cat: `micro:${task.cat}` }); } else skipped.set(task.id, v.day);
      return true;
    },
    pull() { const ev = ctx.state.events; if (!prof().pull || !ev || !Number.isFinite(ev.nextAt) || ctx.state.pendingDecisions.length || ev.nextAt - ctx.state.day < 3 || !d.canInterrupt()) return false; sim.pace.hasten(ctx.state, ev.nextAt - ctx.state.day - 1); return true; },
    defer(c) { const ev = ctx?.state.events; if (!ev || !Number.isFinite(ev.nextAt)) return false; const dd = Math.ceil(((c?.seconds ?? 14) * speed) / perDay); sim.pace.hold(ctx.state, Math.min(dd, 14)); if (ev.nextAt - ctx.state.day >= dd) return false; sim.pace.defer(ctx.state, Math.min(dd, 40) - Math.max(0, ev.nextAt - ctx.state.day)); return true; },
    accelerate() { if (!prof().accelerate || speed >= 4) return false; from = speed; speed = 4; return true; },
    settle() { speed = from; },
  };
  const d = createDirector({ now: () => vt, tools, enabled: on, mode });
  /** Held time: a screen is up. */
  function hold(seconds) { for (let i = 0; i < Math.ceil(seconds); i++) { vt += 1; d.tick({ speed, held: true }); } }
  /** Play time: the clock runs. */
  function run(seconds) {
    acc += seconds; const v = view(); const tension = v.national?.threat?.tension ?? Math.min(1, (v.global?.newCases7 || 0) / 50000); const detected = !!v.global?.detected;
    while (acc >= 1) { acc -= 1; vt += 1; d.tick({ speed, held: false, tension, detected, ended: false, scale: detected ? 1 : 0.5 }); }
    if (on && !opened && prof().pull && !detected && v.day >= 2 && tools.micro()) opened = true;
  }
  function note(events) { for (const ev of events || []) { const b = beatOfEvent(ev); if (b && b.kind !== 'decision') d.beat(b.kind, { cat: b.cat }); } }
  return {
    director: d,
    bind(c) { ctx = c; },
    day({ events = [], secondsPerDay } = {}) {
      if (Number.isFinite(secondsPerDay) && secondsPerDay > 0) perDay = secondsPerDay;
      note(events); run(perDay / speed);
      d.play();   // a game day passed in play (the controller's afterChange): the next blocking screen is a new sitting
    },
    events: note,
    /** A blocking screen: it passes the gate (waiting there with the clock held when it must), then holds the player. */
    screen(what, decision) {
      const g = d.gate(); if (g.wait > 0) { hold(g.wait); d.waited(g.wait); }
      if (what === 'decision') d.beat('decision', { cat: String(decision?.category || decision?.speaker || 'event') }); else d.beat(what === 'case' ? 'scene' : 'report', { cat: `story:${what}` });
      d.modal(true); hold((COST[what] ?? 6) * R.cost); d.modal(false);
      if (on && what === 'decision' && speed > 1 && !d.canInterrupt()) speed = 1;   // back to 1x, as the controller does
    },
    /** A cutscene or a title card: a beat that holds the screen but asks nothing. */
    scene(what) { d.beat('cine', { cat: what }); hold((COST[what] ?? 4) * R.cost); },
    action() { d.beat('action', { cat: 'order' }); },
    at: () => vt,
    stats: () => ({ ...d.stats(), virtualSeconds: vt }),
  };
}

/** UNKNOWN or Phantom, start to finish, through the real campaign host. */
export async function meterHosted(id, { seed = 1, mode, reader, director, options } = {}) {
  const { playHeadless, loadWorld } = await import('../campaign/headless.mjs');
  const meter = createStoryMeter({ kind: id, mode, reader, director, seed });
  const r = await playHeadless({ id, seed: `pace-${seed}`, world: await loadWorld(), options: options || {}, meter });
  return { ...meter.stats(), finished: r.finished, days: r.days, warnings: r.record.warnings.length };
}

/**
 * A plugin on the session harness (Taiwan Command, history replays, the campaigns abroad): `minutes` of play or to its
 * end. One order in ACT_EVERY seconds counts as the player's own beat, as in meter.mjs.
 */
const ACT_EVERY = 20;
export async function meterSession(plugin, world, { kind, seed = 1, mode, reader, director, bot, minutes = Infinity, days = 2500, takeCases = true } = {}) {
  const { createSession } = await import('../campaign-tw/harness.mjs');
  const meter = createStoryMeter({ kind, mode, reader, director, seed });
  const s = createSession(plugin, world, { seed: `pace-${seed}`, takeCases });
  meter.bind({ state: s.state, world, plugin, view: () => sim.getView(s.state, world) });
  const q = s.ctx.queue; const beat0 = q.beat; const title0 = q.titleCard; const card0 = q.card; const case0 = q.caseFile;
  q.beat = (b) => { meter.scene('beat'); return beat0(b); }; q.titleCard = (c) => { meter.scene('title'); return title0(c); };
  q.card = (c) => { meter.screen('card'); return card0(c); }; q.caseFile = (def, o) => { meter.screen('case'); return case0(def, o); };
  const onDay = plugin.onDay; plugin.onDay = function day(c, events) { meter.events(events); return onDay.call(this, c, events); };
  let perDay; s.ctx.clock.setSecondsPerDay = (x) => { perDay = x; };      // a campaign may set its own pace (ctx.clock)
  let lastAct = -99;
  const player = {
    act(st, w) { const a0 = st.stats.actions; bot?.act?.(st, w); if (st.stats.actions > a0 && meter.at() - lastAct >= ACT_EVERY) { lastAct = meter.at(); meter.action(); } },
    pick(open, v) { meter.screen('decision', v); return bot?.pick ? bot.pick(open, v) : open[0]; },
  };
  await s.start();
  for (let i = 0; i < days && !s.finished && meter.at() < minutes * 60; i++) { meter.day({ secondsPerDay: perDay }); if (!(await s.step(player))) break; }
  if (s.log.error) throw s.log.error;
  return { ...meter.stats(), finished: s.finished, days: s.state.day };
}
