// Pacing director: keeps any stretch of play from going flat, and from drowning the player. Pure (no DOM, no
// timers, no sim): the owner reports beats, feeds it a tick about once a second, and gives it tools to use.
// Contract and numbers: docs/PACING.md.
//
// A *beat* is something the player would call "something happened": a decision put to them, an order they gave, a
// cutscene, a case-file scene, a goal settled, a notable change with a readable call-out, or one of the director's
// own offers (a concrete suggestion, a micro-task). Time is *attention time*: real seconds while the game is neither
// paused by the player nor holding a blocking screen (a blocking screen is engagement by definition).

/** Longest quiet stretch allowed, in attention seconds, by clock speed. Faster time means a shorter wait. */
export const QUIET_LIMIT = Object.freeze({ 1: 50, 2: 36, 4: 24 });
/** The director starts looking for something to offer at this fraction of the limit. */
export const SOFT = 0.62;
/** No more than this many blocking screens inside the window (seconds of real time). */
export const MODAL_BUDGET = Object.freeze({ max: 2, window: 30, breather: 14 });
export const BEAT_KINDS = Object.freeze(['decision', 'action', 'cine', 'scene', 'goal', 'callout', 'prompt', 'micro', 'report', 'speed']);
const WEIGHT = { decision: 3, action: 2, cine: 3, scene: 3, goal: 2, callout: 1, prompt: 1, micro: 2, report: 2, speed: 1 };

/**
 * Classify a SimEvent as a beat, or null when it is background. → { kind, cat }
 * Readable call-outs only: milestones, alerts, a goal settled, a variant, a cutscene cue; routine news is not a beat.
 */
export function beatOfEvent(ev) {
  if (!ev || typeof ev !== 'object') return null;
  if (ev.type === 'decision') return { kind: 'decision', cat: String(ev.category || ev.cat || 'event') };
  if (ev.type === 'objective' && (ev.status === 'done' || ev.status === 'failed')) return { kind: 'goal', cat: 'goal' };
  if (ev.type === 'end') return { kind: 'cine', cat: 'ending' };
  if (ev.cine || ev.milestone || ev.type === 'variant' || ev.type === 'milestone') return { kind: 'callout', cat: String(ev.milestone || ev.cine || ev.type) };
  if (ev.sev === 'alert' || ev.sev === 'critical' || ev.severity === 'alert' || ev.severity === 'critical') return { kind: 'callout', cat: 'alert' };
  return null;
}

/** The run's shape: calm → build → crisis → release, from a 0..1 tension reading and its recent trend. */
export function phaseOf(tension, trend, detected) {
  if (!detected) return 'calm';
  if (tension >= 0.66) return trend < -0.04 ? 'release' : 'crisis';
  if (trend < -0.03 && tension < 0.5) return 'release';
  if (tension >= 0.3 || trend > 0.03) return 'build';
  return 'calm';
}

const pct = (sorted, p) => (sorted.length ? sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))] : 0);

/**
 * createDirector({ now, tools, enabled })
 *   now()    seconds (monotonic). Tests pass a virtual clock.
 *   tools    what the director may do when it is quiet, each returning true when it really offered something:
 *            suggest(ctx) · micro(ctx) · pull(ctx) · accelerate(ctx) · settle(ctx) (drop back to the player's speed)
 *            defer(days) (push the next optional interruption back; used by the modal budget)
 * → { beat(kind, info), modal(open), tick(ctx), canInterrupt(), stats(), reset(), phase(), setEnabled(on) }
 * ctx for tick: { speed, held (player pause or blocking screen), tension, detected, ended, scale (0.3..1: shortens the limit) }
 */
export function createDirector({ now, tools = {}, enabled = true } = {}) {
  let on = !!enabled;
  let t0 = now(); let last = t0; let attention = 0; let lastTick = t0;      // attention seconds since the last beat
  const gaps = []; const beats = []; const modals = []; const cats = [];
  let longest = 0; let offers = { suggest: 0, micro: 0, pull: 0, accelerate: 0, deferred: 0 };
  let rota = 0; let tens = []; let ph = 'calm'; let accel = false; let softTried = -1; let openModals = 0;
  let total = 0; let held = 0; let deferred = false;

  function closeGap() { gaps.push(attention); if (attention > longest) longest = attention; attention = 0; softTried = -1; }
  function beat(kind, info = {}) {
    if (!BEAT_KINDS.includes(kind)) return;
    const t = now(); closeGap(); last = t;
    beats.push({ t: t - t0, kind, cat: info.cat || kind }); if (beats.length > 4000) beats.shift();
    if (kind === 'decision' || kind === 'micro' || kind === 'prompt') { cats.push(String(info.cat || kind)); if (cats.length > 600) cats.shift(); }
    // something happened: time that the director sped up goes back to the player's own speed
    if (accel && WEIGHT[kind] >= 2 && kind !== 'speed') { accel = false; try { tools.settle?.({ why: kind }); } catch { /* optional */ } }
  }
  /** A blocking screen opened (true) or closed (false). Opening counts against the budget. */
  function modal(open) {
    const t = now();
    if (open) { openModals++; modals.push(t); while (modals.length > 400) modals.shift(); } else {
      openModals = Math.max(0, openModals - 1); last = t; attention = 0; softTried = -1;
      // a breather after every blocking screen: the next optional event keeps its distance (chained and story events are not ours to move)
      if (on && !openModals) { try { if (tools.defer?.({ seconds: MODAL_BUDGET.breather })) offers.deferred++; } catch { /* optional */ } }
    }
  }
  const recentModals = () => { const t = now(); let n = 0; for (let i = modals.length - 1; i >= 0 && t - modals[i] <= MODAL_BUDGET.window; i--) n++; return n; };
  /** May an optional blocking screen (a report, a hearing) open now? */
  const canInterrupt = () => recentModals() < MODAL_BUDGET.max;

  function tick(ctx = {}) {
    const t = now(); const dt = Math.max(0, Math.min(90, t - lastTick)); lastTick = t;
    total += dt;
    const isHeld = !!ctx.held || openModals > 0 || !!ctx.ended;
    if (isHeld) { held += dt; return null; }
    attention += dt;
    if (Number.isFinite(ctx.tension)) { tens.push(ctx.tension); if (tens.length > 40) tens.shift(); ph = phaseOf(ctx.tension, tens.length > 8 ? ctx.tension - tens[0] : 0, ctx.detected !== false); }
    if (!on) return null;
    // the budget: after two blocking screens in half a minute the next optional one is pushed back
    if (canInterrupt()) deferred = false;
    else if (!deferred) {
      // the window clears when the older of the last two screens is half a minute old: nothing optional before that
      deferred = true; const clear = (modals[modals.length - MODAL_BUDGET.max] ?? t) + MODAL_BUDGET.window - t;
      try { if (tools.defer?.({ ...ctx, seconds: Math.max(4, clear + 2) })) offers.deferred++; } catch { /* optional */ }
    }
    const limit = (QUIET_LIMIT[ctx.speed] ?? QUIET_LIMIT[1]) * (Number.isFinite(ctx.scale) ? Math.min(1, Math.max(0.3, ctx.scale)) : 1);
    const stage = attention >= limit * 0.92 ? 2 : attention >= limit * SOFT ? 1 : 0;
    if (!stage || stage <= softTried) return null;
    softTried = stage;
    // rotate the tools so the same kind of offer does not come twice running; the last resort is always speed
    const order = stage === 1 ? [['suggest', 'micro'], ['micro', 'suggest'], ['pull', 'micro'], ['micro', 'pull']][rota % 4] : ['pull', 'micro', 'suggest', 'accelerate'];
    for (const name of order) {
      let ok = false; try { ok = !!tools[name]?.({ ...ctx, phase: ph, quiet: attention, stage }); } catch { ok = false; }
      if (!ok) continue;
      offers[name]++; rota++;
      if (name === 'accelerate') { accel = true; beat('speed', { cat: 'speed' }); }
      else if (name === 'pull') softTried = stage;       // the event itself will be the beat
      return name;
    }
    return null;
  }

  function stats() {
    const all = [...gaps, attention].filter((g) => g > 0).sort((a, b) => a - b);
    const minutes = Math.max(1 / 60, (total - 0) / 60);
    let rep = 0; for (let i = 1; i < cats.length; i++) if (cats[i] === cats[i - 1]) rep++;
    let worst = 0; for (let i = 0; i < modals.length; i++) { let n = 1; for (let j = i + 1; j < modals.length && modals[j] - modals[i] <= MODAL_BUDGET.window; j++) n++; if (n > worst) worst = n; }
    const kinds = {}; for (const b of beats) kinds[b.kind] = (kinds[b.kind] || 0) + 1;
    return {
      seconds: Math.round(total), heldSeconds: Math.round(held), beats: beats.length, kinds,
      gapMedian: +pct(all, 0.5).toFixed(1), gapP95: +pct(all, 0.95).toFixed(1), gapLongest: +Math.max(longest, attention).toFixed(1),
      modals: modals.length, modalsPerMinute: +(modals.length / minutes).toFixed(2), modalsWorst30s: worst,
      categoryRepeats: rep, categoryRepeatRate: cats.length > 1 ? +(rep / (cats.length - 1)).toFixed(3) : 0, offers: { ...offers }, phase: ph,
    };
  }
  return {
    beat, modal, tick, canInterrupt, stats, phase: () => ph, accelerated: () => accel,
    /** The player took the speed back into their own hands. */
    released() { accel = false; },
    setEnabled(v) { on = !!v; }, enabled: () => on, lastCategory: () => cats.at(-1) || null, quiet: () => attention,
    reset() { t0 = now(); last = t0; lastTick = t0; attention = 0; gaps.length = 0; beats.length = 0; modals.length = 0; cats.length = 0; longest = 0; total = 0; held = 0; offers = { suggest: 0, micro: 0, pull: 0, accelerate: 0, deferred: 0 }; },
  };
}
