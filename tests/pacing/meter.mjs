// Boredom meter, headless half (docs/PACING.md). Plays the real engine in virtual time with the real pacing director
// and a simple active player, and reports how long the player would sit without a beat. Not a test file itself.
//
// The model of a session: time runs at `secondsPerDay` per game day (the controller's clock); a decision holds the
// screen for THINK seconds; a situation report for REPORT seconds; the scripted player acts through the engine like a
// person would (tests/sim bots) and answers what the director offers with the probabilities below.
import * as sim from '../../src/sim/index.js';
import { createDirector, beatOfEvent } from '../../src/game/director.js';
import { pickMicroTask, tailOf, microTarget } from '../../src/game/microtasks.js';
import { nextSteps, sitrepDue } from '../../src/game/pacing.js';
import { SECONDS_PER_DAY } from '../../src/game/clock.js';

const THINK = 9; const REPORT = 12; const ACT_EVERY = 20; const ANSWER_MICRO = 0.8; const FOLLOW_SUGGESTION = 0.5;
/** A small deterministic generator for the scripted player's own coin flips (never the engine's). */
const lcg = (seed) => { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; };

/**
 * runMeter({ world, makeConfig(seed) → config, bot() → (state, world) => void, minutes, director: true|false, micro: true|false, seed })
 * → director.stats() plus { days, runs, speedSeconds: {1,2,4}, endings }
 */
export function runMeter({ world, makeConfig, bot, minutes = 30, director: on = true, micro = true, seed = 1, sitrep = true }) {
  let vt = 0; const rnd = lcg(seed); let speed = 1; let from = 1; let state = null; let tick = null; let runs = 0; let days = 0;
  let lastSitrep = -1; let lastAct = -99; let done = []; let lastRegister = null; let lastSuggest = ''; let n = 0; const speedSeconds = { 1: 0, 2: 0, 4: 0 }; const endings = []; const cats = {}; let sameDay = 0;
  const view = () => sim.getView(state, world);
  const tools = {
    suggest() {
      const step = nextSteps(view()).find((x) => x.key !== lastSuggest && !/\.(hold|watch|brief)$/.test(x.key)); if (!step) return false;
      lastSuggest = step.key; d.beat('prompt', { cat: `suggest:${step.panel}` });
      if (rnd() < FOLLOW_SUGGESTION) { vt += 3; d.beat('action', { cat: `jump:${step.panel}` }); }
      return true;
    },
    micro() {
      if (!micro) return false;
      const v = view(); const task = pickMicroTask(v, { done, lastCat: d.lastCategory(), lastRegister, rand: ((v.day + 1) * 2654435761 + (++n) * 40503 >>> 0) / 4294967296 });
      if (!task) return false;
      lastRegister = task.register; d.beat('micro', { cat: task.cat });
      if (rnd() < ANSWER_MICRO) { const o = task.options[Math.floor(rnd() * task.options.length)]; done.push(task.id); vt += 5; if (o.effects.length) { const r = sim.applyEffects(state, world, o.effects, { source: `pace.${task.id}`, target: microTarget(v, world) ?? undefined }); if (!r.ok) throw new Error(`micro-task ${task.id}.${o.id}: ${JSON.stringify(r)}`); } d.beat('action', { cat: `micro:${task.cat}` }); }
      return true;
    },
    pull() { const ev = state.events; if (!micro || !ev || !Number.isFinite(ev.nextAt) || state.pendingDecisions.length || ev.nextAt - state.day < 3 || !d.canInterrupt()) return false; sim.pace.hasten(state, ev.nextAt - state.day - 1); return true; },
    defer(c) { const ev = state.events; if (!micro || !ev || !Number.isFinite(ev.nextAt)) return false; const dd = Math.ceil(((c?.seconds ?? 14) * speed) / SECONDS_PER_DAY); sim.pace.hold(state, Math.min(dd, 14)); if (ev.nextAt - state.day >= dd) return false; sim.pace.defer(state, Math.min(dd, 40) - Math.max(0, ev.nextAt - state.day)); return true; },
    accelerate() { if (speed >= 4) return false; from = speed; speed = 4; return true; },
    settle() { speed = from; },
  };
  const d = createDirector({ now: () => vt, tools, enabled: on });
  const fresh = () => { state = sim.createGame(world, makeConfig(`meter-${seed}-${runs}`)); tick = bot ? bot() : null; runs++; lastSitrep = -1; done = []; speed = 1; };
  fresh();
  const total = minutes * 60; let acc = 0;
  while (vt < total) {
    // one second of real time
    vt += 1; speedSeconds[speed]++;
    const v0 = view();
    d.tick({ speed, held: false, tension: v0.national?.threat?.tension ?? Math.min(1, (v0.global.newCases7 || 0) / 50000), detected: !!v0.global.detected, ended: false, scale: v0.global.detected ? 1 : 0.5 });
    acc += speed / SECONDS_PER_DAY;
    while (acc >= 1 && vt < total) {
      acc -= 1;
      // the player's own orders: the engine takes them all, but a person gives one every ACT_EVERY seconds at most
      const a0 = state.stats.actions; if (tick) tick(state, world); if (state.stats.actions > a0 && vt - lastAct >= ACT_EVERY) { lastAct = vt; d.beat('action', { cat: 'order' }); }
      const ok = sim.step(state, world); if (ok) days++;
      for (const ev of sim.drainOutbox(state)) { const b = beatOfEvent(ev); if (b && b.kind !== 'decision') d.beat(b.kind, { cat: b.cat }); }
      let guard = 0;
      while (state.pendingDecisions.length && !state.ended && guard++ < 6) {
        const dec = sim.getView(state, world).pendingDecisions[0]; const c = dec.choices.find((x) => x.available !== false) || dec.choices[0];
        cats[String(dec.category || dec.speaker || 'event')] = (cats[String(dec.category || dec.speaker || 'event')] || 0) + 1; d.beat('decision', { cat: String(dec.category || dec.speaker || 'event') }); d.modal(true); vt += THINK; d.tick({ speed, held: true }); sim.resolveDecision(state, world, dec.id, c.id); d.modal(false);
        acc = 0;
      }
      if (guard > 1) sameDay++;
      const v = view();
      if (sitrep && sitrepDue(v, lastSitrep) && (!on || d.canInterrupt())) { lastSitrep = v.day; d.beat('report', { cat: 'sitrep' }); d.modal(true); vt += REPORT; d.tick({ speed, held: true }); d.modal(false); acc = 0; }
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
