// Authoring helpers for the mystery campaign 「未明」. Everything they return is plain JSON-able data
// (no functions survive module load), so chapters/events can be validated, saved and localized.

/** Trilingual text: T(zh-TW, en, ja). */
export const T = (zh, en, ja) => ({ zh, en, ja });

export const PKG_IDS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
/** Package flags as Case File vars (numeric 1/0, because Case File vars are numbers; conditions written as
 *  { var:'pkg.a', op:'==', value:true } compare equal to 1). The campaign runner overwrites ALL of them before a
 *  chapter starts (exactly one is 1). Standalone play (no campaign) falls back to package A. */
export const PKG_VARS = Object.freeze({
  'pkg.a': 1, 'pkg.b': 0, 'pkg.c': 0, 'pkg.d': 0,
  'pkg.e': 0, 'pkg.f': 0, 'pkg.g': 0, 'pkg.h': 0,
});
/** requires-clause for "the hidden truth is package x". */
export const isPkg = (x) => [{ var: `pkg.${x}`, op: '==', value: true }];

export const NEXT = T('繼續', 'Continue', '続ける');

/** A choice. `o` may carry hint, cost, requires, set, add, points. */
export const ch = (id, to, label = NEXT, o = {}) => ({ id, label, to, ...o });

/** A scene node. `choices` may be a node id (single "continue"), or a Choice[]. */
export const scene = (text, choices, o = {}) => ({
  type: 'scene', text,
  choices: typeof choices === 'string' ? [ch('next', choices)] : choices,
  ...o,
});

/** One hidden router choice per package group: fork({ 'n.x': 'ab', 'n.y': 'cdefgh' }) → Choice[]
 *  Exactly one of them is visible in any run; all carry the same label. */
export const fork = (map, label = NEXT) => {
  const out = [];
  for (const [to, pk] of Object.entries(map)) {
    for (const p of pk) out.push({ id: `pk-${p}`, label, to, requires: isPkg(p) });
  }
  return out;
};

export const deduce = (prompt, mode, options, answer, explain, to, o = {}) => ({
  type: 'deduce', prompt, mode,
  options: options.map(([id, label]) => ({ id, label })),
  answer, explain, points: 10, to, ...o,
});

export const ending = (id, tone, title, text, effects = []) => ({
  type: 'ending', id, tone, title, text,
  effects: effects.map(([key, value]) => ({ key, value })),
});

/**
 * Compact effect notation for decision events →  plain effect objects.
 *   "cred+4 trust-3"        → { op:'add', v:'mys.cred', x:4 } …         (campaign meters, see METERS)
 *   "ev:x.07"               → { op:'evidence', id:'ev.x.07' }           (grant an evidence item, if it exists in this truth)
 *   "flag:deal_asterion"    → { op:'flag', name:'mys.deal_asterion', x:1 }
 *   "cast:brandao:silenced" → { op:'cast', who:'brandao', to:'silenced' }
 *   "sim:ascertain:+0.1"    → { op:'sim', hook:'ascertain', x:0.1 }     (see MYSTERY_BIBLE §9 for the hook list)
 *   "days+7"                → { op:'add', v:'mys.days', x:7 }           (investigation time spent; the sim keeps running)
 */
export const METERS = ['cred', 'trust', 'believed', 'proof', 'heat', 'funds', 'pc', 'days', 'morale'];
export function fx(src) {
  const out = [];
  for (const tok of (src || '').split(/\s+/).filter(Boolean)) {
    if (tok.startsWith('ev:')) { out.push({ op: 'evidence', id: `ev.${tok.slice(3)}` }); continue; }
    if (tok.startsWith('flag:')) { out.push({ op: 'flag', name: `mys.${tok.slice(5)}`, x: 1 }); continue; }
    if (tok.startsWith('cast:')) { const [, who, to] = tok.split(':'); out.push({ op: 'cast', who, to }); continue; }
    if (tok.startsWith('sim:')) { const [, hook, x] = tok.split(':'); out.push({ op: 'sim', hook, x: Number(x) }); continue; }
    const m = /^([a-z]+)([+-]\d+(?:\.\d+)?)$/.exec(tok);
    if (!m || !METERS.includes(m[1])) throw new Error(`mystery fx: cannot parse "${tok}"`);
    out.push({ op: 'add', v: `mys.${m[1]}`, x: Number(m[2]) });
  }
  return out;
}

// ---- exhibits (plain data, schema of docs/CASEFILE_SCHEMA.md) ----------------------------------------------------
export const doc = (title, text) => ({ type: 'document', title, text });
export const table = (title, columns, rows, note) => ({ type: 'table', title, columns, rows, ...(note ? { note } : {}) });
/** annotations: [index, T][] */
export const epi = (title, unit, start, counts, annotations = []) => ({
  type: 'epicurve', title, unit, start, counts, annotations: annotations.map(([at, label]) => ({ at, label })),
});
/** points: [lat, lon, kind, label?, n?][] */
export const map = (title, center, radiusKm, points) => ({
  type: 'map', title, center, radiusKm,
  points: points.map(([lat, lon, kind, label, n]) => ({ lat, lon, kind, ...(label ? { label } : {}), ...(n ? { n } : {}) })),
});
/** nodes: [id, kind, T][]; edges: [from, to, T?][] */
export const links = (title, nodes, edges) => ({
  type: 'links', title, nodes: nodes.map(([id, kind, label]) => ({ id, label, kind })),
  edges: edges.map(([from, to, label]) => ({ from, to, ...(label ? { label } : {}) })),
});
/** items: [T when, T text][] */
export const timeline = (title, items) => ({ type: 'timeline', title, items: items.map(([when, text]) => ({ when, text })) });
