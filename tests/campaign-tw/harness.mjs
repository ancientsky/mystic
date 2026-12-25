// A headless stand-in for the game controller's campaign host (src/game/campaign.js): runs a campaign plugin against
// the real engine with a scripted player. Not a test file itself; shared with tests/campaign-history.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import * as sim from '../../src/sim/index.js';
import { bestWorld } from '../sim/fixture.mjs';
import { composeTaiwan } from '../../src/campaign/taiwan/world.js';

let cached = null;
export async function worlds() {
  if (!cached) {
    const base = await bestWorld();
    const geo = JSON.parse(readFileSync(new URL('../../assets/geo/taiwan.json', import.meta.url), 'utf8'));
    cached = { base, ...composeTaiwan(sim, base, geo) };          // { base, world (national), tw }
  }
  return cached;
}
export { sim };

/** First ending node of a Case File with the wanted tone (default: the best one), as a playCaseFile-shaped result. */
export function caseResult(def, want = ['triumphant', 'bittersweet', 'pyrrhic', 'grim', 'catastrophic']) {
  const ends = Object.values(def.nodes).filter((n) => n.type === 'ending');
  let pick = null;
  for (const tone of want) { pick = ends.find((e) => e.tone === tone); if (pick) break; }
  pick ||= ends[0];
  return { caseId: def.id, endingId: pick.id, tone: pick.tone, score: 60, maxScore: 100, grade: 'B', effects: pick.effects || [], vars: {}, seconds: 300, timedOut: false, aborted: false };
}

/**
 * Create a running session. opts: { seed, difficulty, simText (restore), takeCases: true|false, record }
 * → session { state, plugin, world, ctx, log, day(), step(), run(days, bot), ended, finished, result, end, save() }
 */
export function createSession(plugin, world, opts = {}) {
  const log = { titleCards: [], beats: [], cards: [], cases: [], logs: [], toasts: [], autosaves: 0, enqueued: 0 };
  const state = opts.simText ? sim.deserialize(opts.simText, plugin.content) : sim.createGame(world, { seed: opts.seed ?? 'h1', difficulty: opts.difficulty || 'officer', ...(plugin.config || {}) });
  const marks = {};
  let finished = false; let result = null; let chain = Promise.resolve(); let busy = 0;
  const enqueue = (fn) => { busy++; log.enqueued++; const job = chain.then(() => fn()).catch((e) => { log.error = e; }).then(() => { busy--; }); chain = job; return job; };
  const view = () => sim.getView(state, world);
  const ctx = {
    app: { settings: { isReducedMotion: () => true } }, campaign: plugin, config: { seed: opts.seed, difficulty: opts.difficulty || 'officer' },
    sim: {
      api: sim, world, state, view, summarize: () => sim.summarize(state, world), truth: () => sim.getTruth(state, world),
      apply: (action) => sim.applyAction(state, world, action),
      triggerEvent: (id, o = {}) => sim.triggerEvent(state, world, id, o),
      applyHook: (spec) => sim.applyHook(state, world, spec),
      applyEffects: (effects) => sim.applyEffects(state, world, effects),
    },
    hud: { refresh() {}, openPanel() {}, closePanel() {}, highlight() {}, toast: (o) => log.toasts.push(o), receipt() {}, log: (o) => log.logs.push(o), setQuiet() {}, setCine() {} },
    queue: {
      enqueue, busy: () => busy > 0,
      beat: (b) => enqueue(() => { log.beats.push(b); }),
      titleCard: (c) => enqueue(() => { log.titleCards.push(c); }),
      card: (c) => enqueue(() => { log.cards.push(c); }).then(() => (c.actions?.find((a) => a.primary) || c.actions?.[0])?.id ?? 'ok'),
      decisions: () => enqueue(() => {}),
      caseFile(def, o = {}) {
        let r = null;
        return enqueue(() => {
          log.cases.push({ id: def.id, optional: !!o.optional });
          if (o.optional && opts.takeCases === false) { r = { delegated: true }; return; }
          r = caseResult(def, opts.caseTones);
          plugin.onCaseResult?.(ctx, def.id, r);
        }).then(() => r);
      },
    },
    clock: { day: () => state.day, pause() {}, resume() {}, setSpeed() {}, speed: () => 1, fastForward: async () => state.day, hour: () => state.day * 24, setHourOffset() {}, stamp: () => ({ day: state.day, hh: 0, mm: 0 }) },
    save: { autosave: () => { log.autosaves++; }, mark: (k, v) => { marks[k] = v; }, read: (k) => marks[k] },
    finish: (r) => { finished = true; result = r ?? null; },
  };
  const settle = async () => { for (let i = 0; i < 50 && busy > 0; i++) await chain; await Promise.resolve(); };

  const s = {
    state, plugin, world, ctx, log, marks,
    get finished() { return finished; }, get result() { return result; },
    async start(restored = false) { plugin.onStart?.(ctx, { restored }); await settle(); },
    /** One simulated day: step, drain, decide with the bot, call onDay. Returns false when nothing more can happen. */
    async step(bot) {
      if (finished) return false;
      if (state.ended) { plugin.onDay?.(ctx, []); await settle(); return !finished; }
      bot?.act?.(state, world);
      const ok = sim.step(state, world);
      const events = sim.drainOutbox(state);
      for (const p of [...state.pendingDecisions]) {
        const v = view().pendingDecisions.find((x) => x.id === p.id);
        const open = v.choices.filter((c) => c.available);
        const choice = (bot?.pick ? bot.pick(open.length ? open : v.choices, v) : (open[0] || v.choices[0]));
        const r = sim.resolveDecision(state, world, p.id, choice.id);
        if (r.ok) plugin.onDecision?.(ctx, v.eventId, choice.id, v);
      }
      events.push(...sim.drainOutbox(state));
      if (ok) plugin.onDay?.(ctx, events.filter((e) => !plugin.filterEvent || plugin.filterEvent(e) !== false || true));
      await settle();
      return true;
    },
    async run(days, bot) { for (let i = 0; i < days; i++) { if (!(await s.step(bot))) break; } return s; },
    /** Run until the plugin finishes (bounded). */
    async toEnd(bot, max = 2500) { for (let i = 0; i < max && !finished; i++) await s.step(bot); return s; },
    async end() { const summary = { ...sim.summarize(state, world), campaign: result }; const out = await plugin.onEnd?.(ctx, summary); return { summary, out }; },
    save() { return { simText: sim.serialize(state), campaign: JSON.parse(JSON.stringify(plugin.serialize())) }; },
  };
  return s;
}

/** A sensible national player (alert follows the criteria, borders, tracing, briefings). Deterministic. */
export function nationalBot() {
  const act = (st, w, a) => sim.applyAction(st, w, a).ok;
  const HOME = { kind: 'home' };
  return {
    act(st, w) {
      const d = st.day; const n = st.nat; if (!n) return;
      if (d === 1) { act(st, w, { type: 'surv.upgrade', program: 'labnet' }); act(st, w, { type: 'nat.supply.production' }); }
      if (st.detect.detectDay < 0) return;
      const v = d % 5 === 0 ? sim.getView(st, w).national : null;
      if (v) {
        const want = Math.min(3, v.alert.suggested); const cur = v.alert.level;
        if (want > cur) act(st, w, { type: 'nat.alert', scope: HOME, level: want }); else if (want < cur && v.totals.zeroDays > 10) act(st, w, { type: 'nat.alert', scope: HOME, level: cur - 1 });
        if (v.tracing.load > 0.6) act(st, w, { type: 'nat.trace.hire' });
        if (v.border.load > 0.8) act(st, w, { type: 'nat.border.hotels' });
        if (v.totals.hospLoad > 0.6) act(st, w, { type: 'nat.beds.transfer' });
      }
      if (d % 14 === 2) { act(st, w, { type: 'nat.border.tier', region: 'all', tier: 1 }); act(st, w, { type: 'nat.vax.order', source: 'b' }); }
      if (sim.getView(st, w).national.briefing.dueIn <= 0) act(st, w, { type: 'nat.brief', stance: 'candid' });
    },
    pick: (open) => open[0],
  };
}
/** A minimal global player for the world replays. */
export function globalBot() {
  const act = (st, w, a) => sim.applyAction(st, w, a).ok;
  return {
    act(st, w) {
      const d = st.day;
      if (d === 1) act(st, w, { type: 'surv.upgrade', program: 'ebs' });
      if (d % 20 === 5) { act(st, w, { type: 'surv.upgrade', program: 'labnet' }); act(st, w, { type: 'comms.rumor' }); }
    },
    pick: (open) => open[0],
  };
}

const LOCALES = ['zh-TW', 'en', 'ja'];
/** A { 'zh-TW', en, ja } string table is complete: same keys, no empty strings, same placeholders. Returns the keys. */
export function checkTables(tables, name) {
  const keys = Object.keys(tables.en).sort();
  const ph = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
  for (const l of LOCALES) {
    assert.deepEqual(Object.keys(tables[l]).sort(), keys, `${name}: key sets differ in ${l}`);
    for (const k of keys) {
      assert.equal(typeof tables[l][k], 'string', `${name} ${l}:${k}`);
      assert.ok(tables[l][k].trim().length > 0, `${name}: empty ${l}:${k}`);
      assert.equal(ph(tables[l][k]), ph(tables.en[k]), `${name}: placeholder mismatch ${l}:${k}`);
    }
  }
  return keys;
}

