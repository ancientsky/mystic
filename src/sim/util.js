// Small shared helpers for the player layer.
export const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
export const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const round = (x, d = 0) => { const m = 10 ** d; return Math.round(x * m) / m; };

/** Push a SimEvent (keys + params, never prose) to the outbox. */
export function emit(state, ev) {
  for (const k of Object.keys(ev)) if (ev[k] === undefined) delete ev[k];
  ev.day = state.day; ev.seq = state.seq++;
  state.outbox.push(ev);
  if (state.outbox.length > 400) state.outbox.splice(0, state.outbox.length - 400);
  return ev;
}

/** Append to the decision timeline (kept for the AAR). */
export function logT(state, kind, data) {
  const e = { day: state.day, kind, ...(data || {}) };
  for (const k of Object.keys(e)) if (e[k] === undefined) delete e[k];
  state.timeline.push(e);
  if (state.timeline.length > 600) state.timeline.splice(100, state.timeline.length - 600);
}

/** Rate-limit helper: true (and stamps) if `key` has not fired within `days`. */
export function throttle(state, key, days) {
  const last = state.cd[key];
  if (last !== undefined && state.day - last < days) return false;
  state.cd[key] = state.day;
  return true;
}

export const countryParam = (world, ci) => world.countries[ci].name;

/** Probabilistic OR accumulate: x ← 1 − (1−x)(1−v). */
export const por = (x, v) => 1 - (1 - x) * (1 - v);
