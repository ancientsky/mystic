// Prototype-pollution-safe JSON helpers. Everything that comes back from storage or a user file goes through here.
const FORBIDDEN = new Set(['__proto__', 'constructor', 'prototype']);

export class JsonError extends Error {
  constructor(code, message = code) { super(message); this.name = 'JsonError'; this.code = code; }
}

/** Throws JsonError unless `value` is plain JSON data without dangerous keys, within the depth/node limits. */
export function assertPlainJson(value, { maxDepth = 40, maxNodes = 4_000_000 } = {}) {
  let nodes = 0;
  const visit = (v, depth) => {
    if (++nodes > maxNodes) throw new JsonError('too_large');
    if (depth > maxDepth) throw new JsonError('too_deep');
    if (v === null) return;
    switch (typeof v) {
      case 'string': case 'boolean': return;
      case 'number':
        if (!Number.isFinite(v)) throw new JsonError('not_json', 'non-finite number');
        return;
      case 'object': break;
      default: throw new JsonError('not_json', `unsupported type ${typeof v}`);
    }
    if (Array.isArray(v)) { for (let i = 0; i < v.length; i++) visit(v[i], depth + 1); return; }
    const proto = Object.getPrototypeOf(v);
    if (proto !== Object.prototype && proto !== null) throw new JsonError('not_json', 'not a plain object');
    for (const k of Object.getOwnPropertyNames(v)) {
      if (FORBIDDEN.has(k)) throw new JsonError('forbidden_key', `forbidden key ${k}`);
      visit(v[k], depth + 1);
    }
  };
  visit(value, 0);
  return value;
}

/** JSON.parse with a size cap and a scan that rejects `__proto__`, `constructor` and `prototype` keys. */
export function safeParse(text, { maxChars = 40_000_000, maxDepth = 40 } = {}) {
  if (typeof text !== 'string') throw new JsonError('not_json');
  if (text.length > maxChars) throw new JsonError('too_large');
  let v;
  try { v = JSON.parse(text); } catch { throw new JsonError('not_json'); }
  return assertPlainJson(v, { maxDepth });
}

export const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/** Recursive merge of plain JSON into a fresh object. Arrays are replaced, forbidden keys ignored. */
export function safeMerge(base, patch) {
  const out = {};
  if (isObject(base)) for (const k of Object.keys(base)) if (!FORBIDDEN.has(k)) out[k] = base[k];
  if (isObject(patch)) {
    for (const k of Object.keys(patch)) {
      if (FORBIDDEN.has(k)) continue;
      out[k] = isObject(patch[k]) ? safeMerge(isObject(out[k]) ? out[k] : {}, patch[k]) : patch[k];
    }
  }
  return out;
}
export const cloneJson = (v) => JSON.parse(JSON.stringify(v));

/** The browser's localStorage, or an in-memory stand-in when it is blocked (private mode, sandboxed frame). */
export function defaultBackend() {
  try {
    const ls = globalThis.localStorage;
    if (ls) {
      ls.setItem('mystic.probe', '1');
      ls.removeItem('mystic.probe');
      return ls;
    }
  } catch { /* fall through */ }
  return memoryBackend();
}
const shared = new Map();
export function memoryBackend(map = shared) {
  return {
    volatile: true,
    get length() { return map.size; },
    key: (i) => [...map.keys()][i] ?? null,
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: (k) => { map.delete(k); },
  };
}
