// Bounded operations log. Entries are plain JSON (i18n keys + params) so they survive saves and language switches.
export const LOG_MAX = 320;
export const LOG_SAVED = 140;
export const LOG_FILTERS = Object.freeze(['all', 'alert', 'ops', 'news', 'advisor', 'decision']);
const SEVS = new Set(['flavor', 'info', 'good', 'warn', 'bad', 'critical']);

/** Filter bucket for a SimEvent. */
export function classify(ev) {
  switch (ev.type) {
    case 'alert': case 'variant': case 'signal': return 'alert';
    case 'advisor': return 'advisor';
    case 'decision': case 'decisionResult': return 'decision';
    case 'team': case 'tech': case 'milestone': case 'objective': return 'ops';
    case 'end': return 'alert';
    default: return ev.sev === 'critical' || ev.sev === 'bad' ? 'alert' : 'news';
  }
}

/** Compact, serialisable log entry for a SimEvent (null for events that should not be logged). */
export function toEntry(ev) {
  if (!ev || typeof ev.key !== 'string') return null;
  const e = { d: ev.day | 0, t: String(ev.type || 'news'), k: ev.key, s: SEVS.has(ev.sev) ? ev.sev : 'info', c: classify(ev) };
  if (ev.overseas === true) e.o = 1;                 // national games: an item from abroad (SIM_API §16.1)
  if (ev.params && typeof ev.params === 'object') e.p = ev.params;
  if (Number.isInteger(ev.ci) && ev.ci >= 0) e.ci = ev.ci;
  if (ev.type === 'advisor' && typeof ev.who === 'string') e.w = ev.who;
  return e;
}

export function createLog(initial) {
  let items = []; let seq = 0;
  const listeners = new Set();
  const api = {
    add(ev) {
      const e = toEntry(ev); if (!e) return null;
      e.id = ++seq; items.push(e);
      if (items.length > LOG_MAX) items.splice(0, items.length - LOG_MAX);
      for (const fn of [...listeners]) fn(e);
      return e;
    },
    /** Newest first. */
    list(filter = 'all', limit = LOG_MAX) {
      const out = [];
      for (let i = items.length - 1; i >= 0 && out.length < limit; i--) if (filter === 'all' || items[i].c === filter) out.push(items[i]);
      return out;
    },
    size: () => items.length,
    onAdd(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    toJSON: () => items.slice(-LOG_SAVED).map(({ id, ...rest }) => rest),
    destroy() { listeners.clear(); items = []; },
  };
  for (const raw of sanitizeLog(initial)) { raw.id = ++seq; items.push(raw); }
  return api;
}

const KEY_OK = /^[A-Za-z0-9_.:-]{1,96}$/;
function cleanParams(p) {
  if (!p || typeof p !== 'object' || Array.isArray(p)) return undefined;
  const out = {}; let n = 0;
  for (const k of Object.keys(p)) {
    if (k === '__proto__' || k === 'constructor' || k === 'prototype' || n++ > 12) continue;
    const v = p[k];
    if (typeof v === 'number' && Number.isFinite(v)) out[k] = v;
    else if (typeof v === 'string') out[k] = v.slice(0, 120);
    else if (v && typeof v === 'object' && !Array.isArray(v)) {
      const o = {};
      for (const l of ['zh', 'en', 'ja']) if (typeof v[l] === 'string') o[l] = v[l].slice(0, 80);
      out[k] = o;
    }
  }
  return out;
}
/** Validate log entries coming back from a save file: only known shapes and bounded strings survive. */
export function sanitizeLog(list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  for (const e of list.slice(-LOG_SAVED)) {
    if (!e || typeof e !== 'object' || typeof e.k !== 'string' || !KEY_OK.test(e.k)) continue;
    const c = { d: Number.isFinite(e.d) ? e.d | 0 : 0, t: typeof e.t === 'string' ? e.t.slice(0, 24) : 'news', k: e.k, s: SEVS.has(e.s) ? e.s : 'info', c: LOG_FILTERS.includes(e.c) ? e.c : 'news' };
    const p = cleanParams(e.p); if (p) c.p = p;
    if (Number.isInteger(e.ci) && e.ci >= 0 && e.ci < 100000) c.ci = e.ci;
    if (typeof e.w === 'string') c.w = e.w.slice(0, 16);
    if (e.o === 1) c.o = 1;
    if (typeof e.tk === 'string' && KEY_OK.test(e.tk)) { c.tk = e.tk; const tp = cleanParams(e.tp); if (tp) c.tp = tp; }
    out.push(c);
  }
  return out;
}
