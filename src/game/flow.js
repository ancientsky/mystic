// The flow queue: cutscenes, decisions, reports and story beats run one after another with the clock held, and a guard
// that never lets a held clock outlive the thing it is held for. Pure (no DOM, no timers). Contract: docs/PACING.md.

/**
 * createFlow({ onHold(), onIdle(), run(fn), onError(e) })
 *   run     wraps a job (the controller adds its beat keeping); default: call it
 * → { enqueue(fn) → Promise, depth(), release() }
 * `release()` stops waiting for the job on stage: the queue goes on with the next one, nothing queued is lost, and the
 * abandoned job may still finish late (`late()` counts those).
 */
export function createFlow({ onHold = () => {}, onIdle = () => {}, run = (fn) => fn(), onError = () => {} } = {}) {
  let depth = 0; let chain = Promise.resolve(); let current = null; let late = 0;
  function enqueue(fn) {
    depth++; onHold();
    const job = chain.then(() => new Promise((done) => {
      const me = { left: false, let: () => { if (me.left) return; me.left = true; late++; done(); } }; current = me;
      Promise.resolve().then(() => run(fn)).catch(onError).then(() => { if (current === me) current = null; if (me.left) late--; else done(); });
    })).then(() => { depth--; if (depth === 0) onIdle(); });
    chain = job; return job;
  }
  return { enqueue, depth: () => depth, late: () => late, release() { const c = current; if (!c) return false; current = null; c.let(); return true; } };
}

/** Clock holds that belong to something on screen: with nothing on screen they have leaked. */
export const SURFACE_HOLDS = Object.freeze(['panel', 'cine', 'meta-halftime', 'late']);
/** Seconds a held clock may show nothing: normally, and while a scene or a module is loading. */
export const HOLD_LIMIT = Object.freeze({ bare: 4, loading: 20 });

/**
 * createHoldGuard({ release(info), warn(text) }) → { tick(ctx) → info | null }
 * ctx (about once a second): { dt, flow (jobs in the queue), reasons (the clock's), surface (something blocking is on
 * screen), loading (a scene or module is on its way), skip (fast-forward, an ended run, a hidden tab) }
 * Defence in depth only: one warning with what held the clock, then `release({ flow, reasons, seconds })`.
 */
export function createHoldGuard({ release, warn = (m) => console.warn(m) } = {}) {
  let bare = 0;
  return {
    tick({ dt = 1, flow = 0, reasons = [], surface = false, loading = false, skip = false } = {}) {
      const leaked = reasons.filter((r) => SURFACE_HOLDS.includes(r));
      if (skip || surface || (!flow && !leaked.length)) { bare = 0; return null; }
      bare += Math.min(2, Math.max(0, dt));
      if (bare < (loading ? HOLD_LIMIT.loading : HOLD_LIMIT.bare)) return null;
      const info = { flow, reasons: leaked, seconds: Math.round(bare) }; bare = 0;
      warn(`[game] the clock was held for ${info.seconds} s with nothing on screen (${reasons.join(', ') || 'flow'}; ${flow} queued): released`);
      release(info); return info;
    },
  };
}
