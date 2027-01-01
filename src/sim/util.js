// Small shared helpers for the player layer.
import { natScope } from './voice.js';
export const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
export const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const round = (x, d = 0) => { const m = 10 ** d; return Math.round(x * m) / m; };

/** Push a SimEvent (keys + params, never prose) to the outbox. */
export function emit(state, ev) {
  for (const k of Object.keys(ev)) if (ev[k] === undefined) delete ev[k];
  if (state.nat && state.nat.hm && !natScope(state, ev)) return ev;      // national voice: overseas chatter is rationed (voice.js)
  if (state.keyMap && typeof ev.key === 'string' && Object.prototype.hasOwnProperty.call(state.keyMap, ev.key)) ev.key = state.keyMap[ev.key];   // since round 5: a country pack's wording
  ev.day = state.day; ev.seq = state.seq++;
  state.outbox.push(ev);
  if (state.outbox.length > 400) state.outbox.splice(0, state.outbox.length - 400);
  return ev;
}

/** Does this order close or restrict borders? Lifting a measure (level 0) does not. `a`: an action or its timeline entry. */
export const closesBorders = (a) => (a.npi === 'border' && a.level !== 0) || a.posture === 'lockdown' || (a.type === 'travel.advisory' && a.level > 1);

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

const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const leap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const CAL_CACHE = { iso: '', base: null };
/** Gregorian date of game day `day` (0 = startISO), without Date. Returns { year, month (1–12), dom, doy (0–365) }. */
export function calDate(startISO, day) {
  let b = CAL_CACHE.base;
  if (CAL_CACHE.iso !== startISO) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(startISO || '')) || [0, '2027', '01', '01'];
    b = { y: +m[1], m: Math.min(12, Math.max(1, +m[2])), d: Math.min(31, Math.max(1, +m[3])) };
    CAL_CACHE.iso = startISO; CAL_CACHE.base = b;
  }
  let y = b.y, mo = b.m, d = b.d + Math.round(day);
  const dim = (yy, mm) => (mm === 2 && leap(yy) ? 29 : MONTH_DAYS[mm - 1]);
  while (d < 1) { mo--; if (mo < 1) { mo = 12; y--; } d += dim(y, mo); }
  while (d > dim(y, mo)) { d -= dim(y, mo); mo++; if (mo > 12) { mo = 1; y++; } }
  let doy = d - 1; for (let k = 1; k < mo; k++) doy += dim(y, k);
  return { year: y, month: mo, dom: d, doy };
}
/** Signed day distance from (y, m, d) to (y2, m2, d2). */
export function dayDiff(y, m, d, y2, m2, d2) {
  const ord = (yy, mm, dd) => { let n = dd; for (let k = 1; k < mm; k++) n += (k === 2 && leap(yy) ? 29 : MONTH_DAYS[k - 1]); const p = yy - 1; return n + p * 365 + Math.floor(p / 4) - Math.floor(p / 100) + Math.floor(p / 400); };
  return ord(y2, m2, d2) - ord(y, m, d);
}
/** FNV-1a hash of a string as 8 hex digits (content fingerprints for saves). */
export function hashStr(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16).padStart(8, '0'); }
