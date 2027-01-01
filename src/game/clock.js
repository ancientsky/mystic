// Fixed-step day clock, decoupled from render frames. Pure: no DOM, no timers — the owner feeds it frame deltas.
export const SPEEDS = Object.freeze([1, 2, 4]);
export const SECONDS_PER_DAY = 1.5;
/** However short the day and high the speed: never more days than this in a second of real time. */
export const MAX_DAYS_PER_SECOND = 4;

/**
 * createClock({ secondsPerDay?, maxStepsPerUpdate?, maxFrame?, onDay })
 * `onDay()` advances the simulation by one day; returning `false` stops the current batch (decision pending, game over).
 * Time is only banked while running, a long frame is clamped to `maxFrame` seconds and any backlog beyond
 * `maxStepsPerUpdate` days is dropped, so a slow machine or a tab coming back from the background can never spiral.
 */
export function createClock({ secondsPerDay = SECONDS_PER_DAY, maxStepsPerUpdate = 3, maxFrame = 0.25, onDay } = {}) {
  let speed = 1; let acc = 0; let days = 0; 
  const reasons = new Set();
  const listeners = new Set();
  const notify = () => { for (const fn of [...listeners]) fn(api.snapshot()); };
  const api = {
    /** Feed elapsed real seconds; returns the number of days stepped. */
    update(dt) {
      if (reasons.size || !(dt > 0)) return 0;
      acc += Math.min(dt, maxFrame) * Math.min(speed / secondsPerDay, Math.max(MAX_DAYS_PER_SECOND, 1 / secondsPerDay));
      let steps = 0;
      while (acc >= 1 && steps < maxStepsPerUpdate) {
        acc -= 1; steps++; days++;
        if (onDay?.() === false || reasons.size) { acc = 0; break; }
      }
      if (acc >= 1) acc = 0.999; // drop the backlog instead of catching up forever
      return steps;
    },
    /** Fraction of the current day already elapsed, 0..1 (for smooth sun / transit interpolation). */
    fraction: () => Math.min(acc, 0.999),
    /** Restore the played part of the day from a save (hour-paced campaigns). */
    setFraction(f) { if (Number.isFinite(f)) acc = Math.min(0.999, Math.max(0, f)); },
    getSpeed: () => speed,
    setSpeed(n) { const v = SPEEDS.includes(n) ? n : 1; if (v !== speed) { speed = v; notify(); } return speed; },
    /** Step to the next / previous speed; returns the new speed. */
    nudge(dir) { const i = SPEEDS.indexOf(speed); return api.setSpeed(SPEEDS[Math.min(SPEEDS.length - 1, Math.max(0, i + (dir > 0 ? 1 : -1)))]); },
    /** A hold keeps the part of the day already played: opening a desk or answering a question never costs game time. */
    pause(reason = 'user') { if (reasons.has(reason)) return; reasons.add(reason); notify(); },
    resume(reason = 'user') { if (reasons.delete(reason)) notify(); },
    toggle(reason = 'user') { if (reasons.has(reason)) api.resume(reason); else api.pause(reason); return !reasons.has(reason); },
    isPaused: () => reasons.size > 0,
    has: (reason) => reasons.has(reason),
    reasons: () => [...reasons],
    stepped: () => days,
    secondsPerDay: () => secondsPerDay,
    /** Change the pace (story campaigns that run by the hour). Clamped to 0.25–120 s per day. */
    setSecondsPerDay(s) { if (Number.isFinite(s)) secondsPerDay = Math.min(120, Math.max(0.25, s)); return secondsPerDay; },
    snapshot: () => ({ speed, paused: reasons.size > 0, user: reasons.has('user'), reasons: [...reasons] }),
    onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    reset() { acc = 0; reasons.clear(); listeners.clear(); },
  };
  return api;
}
