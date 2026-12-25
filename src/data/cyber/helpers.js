// Authoring helpers for the hybrid-threat campaign 「幽靈疫情」 / PHANTOM OUTBREAK. Design: docs/CYBER_BIBLE.md.
// Everything they return is plain JSON-able data (no functions survive module load), so chapters and events can be
// validated, saved and localized. The data shapes follow the mystery pack (src/data/mystery) on purpose.

/** Trilingual text: T(zh-TW, en, ja). */
export const T = (zh, en, ja) => ({ zh, en, ja });

/** The eight hidden truths (see variants.js). */
export const VARIANT_IDS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

/**
 * Variant groups: OR-sets of variants that chapters may test with a single `requires` clause.
 *   real      a genuine pathogen is circulating during the campaign window
 *   zero      no pathogen at all during the campaign window
 *   fabricated  fabricated case records have been written into an official system
 *   intrusion  an outside party really did get into an official system (as opposed to the public sphere only)
 *   steered   somebody is deliberately directing the narrative
 */
export const VARIANT_GROUPS = Object.freeze({
  real: 'cd', zero: 'abefgh', fabricated: 'bcg', intrusion: 'abcdgh', steered: 'abcdegh',
});

/** Variant flags as Case File vars (numeric 1/0). The campaign runner overwrites ALL of them before a chapter starts
 *  (logic.variantVars); standalone archive play falls back to variant A. */
export const VARIANT_VARS = Object.freeze({
  'tv.a': 1, 'tv.b': 0, 'tv.c': 0, 'tv.d': 0, 'tv.e': 0, 'tv.f': 0, 'tv.g': 0, 'tv.h': 0,
  'tg.real': 0, 'tg.zero': 1, 'tg.fabricated': 0, 'tg.intrusion': 1, 'tg.steered': 1,
});
/** requires-clause for "the hidden truth is variant x". */
export const isTv = (x) => [{ var: `tv.${x}`, op: '==', value: true }];
/** requires-clause for "the hidden truth is (not) in group g". */
export const inGroup = (g, yes = true) => [{ var: `tg.${g}`, op: '==', value: yes }];

export const NEXT = T('繼續', 'Continue', '続ける');

/** A choice. `o` may carry hint, cost, requires, set, add, points. */
export const ch = (id, to, label = NEXT, o = {}) => ({ id, label, to, ...o });

/** A scene node. `choices` may be a node id (single "continue") or a Choice[]. */
export const scene = (text, choices, o = {}) => ({
  type: 'scene', text,
  choices: typeof choices === 'string' ? [ch('next', choices)] : choices,
  ...o,
});

/** One hidden router choice per variant: fork({ 'n.x': 'cd', 'n.y': 'abefgh' }) → Choice[].
 *  Exactly one is visible in any run; all carry the same label. Every variant must be covered. */
export const fork = (map, label = NEXT) => {
  const out = [];
  const seen = new Set();
  for (const [to, vs] of Object.entries(map)) {
    for (const v of vs) { seen.add(v); out.push({ id: `tv-${v}`, label, to, requires: isTv(v) }); }
  }
  for (const v of VARIANT_IDS) if (!seen.has(v)) throw new Error(`cyber fork: variant ${v} not covered`);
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
 * Campaign meters (all 0..100 unless noted). `cred` is the core resource.
 *   cred    institutional credibility: how much weight an official statement carries
 *   trust   public trust in the health system
 *   panic   one-off pressure added to the narrative epidemic (the model itself lives in narrative.js)
 *   harm    accumulated real-world harm caused by the narrative epidemic
 *   fog     how little the commander knows about which systems can be believed
 *   staff   verification capacity: person-shifts of the human network that are still available (0..100)
 *   hours   investigation hours spent (unbounded counter)
 *   proof   independent proofs of the hidden truth (0..4)
 *   funds, pc, morale as in the mystery campaign
 */
export const METERS = ['cred', 'trust', 'panic', 'harm', 'fog', 'staff', 'hours', 'proof', 'funds', 'pc', 'morale'];
export const SYSTEM_IDS = ['nndss', 'lis', 'syndromic', 'claims', 'web', 'social', 'alerting', 'hotline', 'his', 'ebs', 'intl', 'human'];
export const INTEGRITY_EVENTS = ['attack', 'outage', 'downtime', 'contain', 'restore', 'verify', 'alarm', 'assume', 'age'];
export const STANCES = ['confirm', 'deny', 'verifying', 'silent'];

/**
 * Compact effect notation for decision events → plain effect objects.
 *   "cred+4 trust-3"          → { op:'add', v:'cyb.cred', x:4 } …
 *   "ev:s.07"                 → { op:'evidence', id:'ev.s.07' }             (no-op if absent in the active truth)
 *   "flag:paper_mode"         → { op:'flag', name:'cyb.paper_mode', x:1 }
 *   "cast:wei:trusted"        → { op:'cast', who:'wei', to:'trusted' }
 *   "sys:nndss:verify"        → { op:'integrity', sys:'nndss', event:'verify' }   (integrity.js transition)
 *   "nar:counter:0.3"         → { op:'narrative', k:'counter', x:0.3 }      (narrative.js lever input)
 *   "say:deny:0.9"            → { op:'statement', stance:'deny', conf:0.9 } (public statement ledger, logic.js)
 *   "sim:ascertain:+0.1"      → { op:'sim', hook:'ascertain', x:0.1 }       (CYBER_BIBLE §9 hook list)
 */
export function fx(src) {
  const out = [];
  for (const tok of (src || '').split(/\s+/).filter(Boolean)) {
    if (tok.startsWith('ev:')) { out.push({ op: 'evidence', id: `ev.${tok.slice(3)}` }); continue; }
    if (tok.startsWith('flag:')) { out.push({ op: 'flag', name: `cyb.${tok.slice(5)}`, x: 1 }); continue; }
    if (tok.startsWith('cast:')) { const [, who, to] = tok.split(':'); out.push({ op: 'cast', who, to }); continue; }
    if (tok.startsWith('sim:')) { const [, hook, x] = tok.split(':'); out.push({ op: 'sim', hook, x: Number(x) }); continue; }
    if (tok.startsWith('sys:')) {
      const [, sys, event] = tok.split(':');
      if (!SYSTEM_IDS.includes(sys) || !INTEGRITY_EVENTS.includes(event)) throw new Error(`cyber fx: bad integrity token "${tok}"`);
      out.push({ op: 'integrity', sys, event }); continue;
    }
    if (tok.startsWith('nar:')) { const [, k, x] = tok.split(':'); out.push({ op: 'narrative', k, x: Number(x) }); continue; }
    if (tok.startsWith('say:')) {
      const [, stance, conf] = tok.split(':');
      if (!STANCES.includes(stance)) throw new Error(`cyber fx: bad stance "${tok}"`);
      out.push({ op: 'statement', stance, conf: conf === undefined ? 0.5 : Number(conf) }); continue;
    }
    const m = /^([a-z]+)([+-]\d+(?:\.\d+)?)$/.exec(tok);
    if (!m || !METERS.includes(m[1])) throw new Error(`cyber fx: cannot parse "${tok}"`);
    out.push({ op: 'add', v: `cyb.${m[1]}`, x: Number(m[2]) });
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
