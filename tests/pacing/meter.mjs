// Boredom meter, headless half (docs/PACING.md). Plays the real engine in virtual time with the real pacing director
// and a simple active player, and reports how long the player would sit without a beat. Not a test file itself.
//
// The model of a session: time runs at `secondsPerDay` per game day (the controller's clock); a decision holds the
// screen for THINK seconds; a situation report for REPORT seconds; the scripted player acts through the engine like a
// person would (tests/sim bots) and answers what the director offers with the probabilities below. Every blocking screen
// passes director.gate() exactly as in the controller (slot() in src/game/index.js): a decision waits at the door with
// the clock held, a report is put off to another day. The scripted player never calls a waiting screen in early.
import * as sim from '../../src/sim/index.js';
import { createDirector, beatOfEvent, paceProfile } from '../../src/game/director.js';
import { pickMicroTask, tailOf, microTarget } from '../../src/game/microtasks.js';
import { nextSteps, sitrepDue } from '../../src/game/pacing.js';
import { SECONDS_PER_DAY } from '../../src/game/clock.js';

/** How the scripted player plays: a steady reader at 1×, or a quick one who skims every screen and runs at 4×. */
export const READERS = Object.freeze({ steady: Object.freeze({ cost: 1, speed: 1 }), quick: Object.freeze({ cost: 0.3, speed: 4 }) });
const THINK = 9; const REPORT = 12; const ACT_EVERY = 20; const ANSWER_MICRO = 0.8; const FOLLOW_SUGGESTION = 0.5;
/** A small deterministic generator for the scripted player's own coin flips (never the engine's). */
const lcg = (seed) => { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; };

/**
 * runMeter({ world, makeConfig(seed) → config, bot() → (state, world) => void, minutes, director: true|false, kind, mode, seed })
 *   kind 'global' | 'taiwan': the tools (paceProfile)    mode 'standard' | 'relaxed'
 * → director.stats() plus { days, runs, speedSeconds: {1,2,4}, endings }
 */
export function runMeter({ world, makeConfig, bot, minutes = 30, director: on = true, kind = 'global', mode = 'standard', reader = 'steady', seed = 1, sitrep = true }) {
  let vt = 0; const rnd = lcg(seed); const R = READERS[reader]; let speed = R.speed; let from = R.speed; let state = null; let tick = null; let runs = 0; let days = 0;
  let lastSitrep = -1; let lastAct = -99; let done = []; let lastRegister = null; let lastSuggest = ''; let n = 0; const speedSeconds = { 1: 0, 2: 0, 4: 0 }; const endings = []; const cats = {}; let sameDay = 0;
  const prof = paceProfile(kind, { hourPaced: SECONDS_PER_DAY > 6 }); let skipped = new Map(); let opened = false;
  const view = () => sim.getView(state, world);
  const tools = {
    suggest() {
      const step = nextSteps(view()).find((x) => x.key !== lastSuggest && !/\.(hold|watch|brief)$/.test(x.key)); if (!step) return false;
      lastSuggest = step.key; d.beat('prompt', { cat: `suggest:${step.panel}` });
      if (rnd() < FOLLOW_SUGGESTION) { vt += 3; d.beat('action', { cat: `jump:${step.panel}` }); }
      return true;
    },
    micro() {
      const scope = prof.micro; if (!scope) return false;
      const v = view(); const away = [...skipped].filter(([, day]) => v.day - day < 60).map(([id]) => id);
      const task = pickMicroTask(v, { scope, done: [...done, ...away], lastCat: d.lastCategory(), lastRegister, rand: ((v.day + 1) * 2654435761 + (++n) * 40503 >>> 0) / 4294967296 });
      if (!task) return false;
      lastRegister = task.register; d.beat('micro', { cat: task.cat });
      if (rnd() < ANSWER_MICRO) { const o = task.options[Math.floor(rnd() * task.options.length)]; done.push(task.id); vt += 5; if (o.effects.length) { const r = sim.applyEffects(state, world, o.effects, { source: `pace.${task.id}`, target: microTarget(v, world) ?? undefined }); if (!r.ok) throw new Error(`micro-task ${task.id}.${o.id}: ${JSON.stringify(r)}`); } d.beat('action', { cat: `micro:${task.cat}` }); } else skipped.set(task.id, v.day);
      return true;
    },
    pull() { const ev = state.events; if (!prof.pull || !ev || !Number.isFinite(ev.nextAt) || state.pendingDecisions.length || ev.nextAt - state.day < 3 || !d.canInterrupt()) return false; sim.pace.hasten(state, ev.nextAt - state.day - 1); return true; },
    defer(c) { const ev = state.events; if (!ev || !Number.isFinite(ev.nextAt)) return false; const dd = Math.ceil(((c?.seconds ?? 14) * speed) / SECONDS_PER_DAY); sim.pace.hold(state, Math.min(dd, 14)); if (ev.nextAt - state.day >= dd) return false; sim.pace.defer(state, Math.min(dd, 40) - Math.max(0, ev.nextAt - state.day)); return true; },
    accelerate() { if (!prof.accelerate || speed >= 4) return false; from = speed; speed = 4; return true; },
    settle() { speed = from; },
  };
  const d = createDirector({ now: () => vt, tools, enabled: on, mode });
  /** A blocking screen: through the gate, then `seconds` of the player's time. */
  const screen = (seconds, act) => {
    const { wait } = d.gate(); if (wait > 0) { vt += wait; d.tick({ speed, held: true }); d.waited(wait); }
    act.beat(); d.modal(true); vt += seconds; d.tick({ speed, held: true }); act.done?.(); d.modal(false);
  };
  const fresh = () => { state = sim.createGame(world, makeConfig(`meter-${seed}-${runs}`)); tick = bot ? bot() : null; runs++; lastSitrep = -1; done = []; skipped = new Map(); opened = false; speed = R.speed; };
  fresh();
  const total = minutes * 60; let acc = 0;
  while (vt < total) {
    // one second of real time
    vt += 1; speedSeconds[speed]++;
    const v0 = view();
    d.tick({ speed, held: false, tension: v0.national?.threat?.tension ?? Math.min(1, (v0.global.newCases7 || 0) / 50000), detected: !!v0.global.detected, ended: false, scale: v0.global.detected ? 1 : 0.5 });
    if (on && !opened && prof.pull && !v0.global.detected && v0.day >= 2 && tools.micro()) opened = true;   // the first minutes: a real choice, not a wait
    acc += speed / SECONDS_PER_DAY;
    while (acc >= 1 && vt < total) {
      acc -= 1;
      // the player's own orders: the engine takes them all, but a person gives one every ACT_EVERY seconds at most
      const a0 = state.stats.actions; if (tick) tick(state, world); if (state.stats.actions > a0 && vt - lastAct >= ACT_EVERY) { lastAct = vt; d.beat('action', { cat: 'order' }); }
      const ok = sim.step(state, world); if (ok) { days++; d.play(); }
      for (const ev of sim.drainOutbox(state)) { const b = beatOfEvent(ev); if (b && b.kind !== 'decision') d.beat(b.kind, { cat: b.cat }); }
      let guard = 0;
      while (state.pendingDecisions.length && !state.ended && guard++ < 6) {
        const dec = sim.getView(state, world).pendingDecisions[0]; const c = dec.choices.find((x) => x.available !== false) || dec.choices[0];
        const cat = String(dec.category || dec.speaker || 'event'); cats[cat] = (cats[cat] || 0) + 1;
        screen(THINK * R.cost, { beat: () => d.beat('decision', { cat }), done: () => sim.resolveDecision(state, world, dec.id, c.id) });
        if (on && speed > 1 && !d.canInterrupt()) speed = 1;   // decisions arrive faster than they can be read: back to 1×
        acc = 0;
      }
      if (guard > 1) sameDay++;
      const v = view();
      if (sitrep && sitrepDue(v, lastSitrep) && (!on || (d.canInterrupt() && !d.gate().wait))) { lastSitrep = v.day; screen(REPORT * R.cost, { beat: () => d.beat('report', { cat: 'sitrep' }) }); acc = 0; }
      // the long tail: a settled outcome may be closed (director on); without it the player waits it out
      if (state.ended || (on && tailOf(v).decided)) {
        endings.push({ day: state.day, closed: !state.ended });
        d.beat('cine', { cat: 'ending' }); vt += 45; d.tick({ speed, held: true }); d.modal(false);   // ending, review, a new briefing
        fresh(); acc = 0; break;
      }
    }
  }
  return { ...d.stats(), days, runs, speedSeconds, endings, categories: cats, sameDayDecisions: sameDay };
}
