// Persistent player profile (`mystic.profile.v1`): schema-free plain JSON up to 1 MB, for career progression.
import { safeParse, assertPlainJson, safeMerge, isObject, cloneJson, defaultBackend } from './safejson.js';

export const PROFILE_KEY = 'mystic.profile.v1';
export const MAX_PROFILE_CHARS = 1024 * 1024;

export function createProfile({ backend = defaultBackend() } = {}) {
  let data = {}; let held = 0;
  const listeners = new Set();
  try {
    const raw = backend.getItem(PROFILE_KEY);
    if (raw) { const v = safeParse(raw, { maxChars: MAX_PROFILE_CHARS }); if (isObject(v)) data = v; }
  } catch { /* damaged profile starts fresh */ }

  const commit = (next) => {
    if (!isObject(next)) throw new TypeError('profile must be a plain object');
    assertPlainJson(next);
    const text = JSON.stringify(next);
    if (text.length > MAX_PROFILE_CHARS) throw new RangeError('profile exceeds 1 MB');
    data = JSON.parse(text);
    let persisted = true;
    if (held) persisted = false; else try { backend.setItem(PROFILE_KEY, text); } catch { persisted = false; }
    for (const fn of [...listeners]) { try { fn(cloneJson(data)); } catch (e) { console.error(e); } }
    return persisted;
  };

  return {
    /** get() → copy of everything; get('career.xp', 0) → value at a dotted path. */
    get(path, fallback) {
      if (path === undefined) return cloneJson(data);
      let v = data;
      for (const k of String(path).split('.')) {
        if (v === null || typeof v !== 'object' || !Object.prototype.hasOwnProperty.call(v, k)) return fallback;
        v = v[k];
      }
      return v !== null && typeof v === 'object' ? cloneJson(v) : v;
    },
    /** update(patch) deep-merges; update(draft => {...}) mutates a copy (or returns a replacement). False if not persisted. */
    update(patch) {
      if (typeof patch === 'function') { const draft = cloneJson(data); return commit(patch(draft) ?? draft); }
      return commit(safeMerge(data, assertPlainJson(patch)));
    },
    reset() { data = {}; if (!held) try { backend.removeItem(PROFILE_KEY); } catch { /* ignore */ } for (const fn of [...listeners]) fn({}); },
    /** Demo mode: until the returned function is called nothing is written to storage, and then everything is as it was before. */
    hold() {
      const before = cloneJson(data); held++; let open = true;
      return () => { if (!open) return; open = false; held--; data = before; for (const fn of [...listeners]) { try { fn(cloneJson(data)); } catch (e) { console.error(e); } } };
    },
    onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  };
}

let instance;
export const profile = new Proxy({}, { get: (_, k) => (instance ??= createProfile())[k] });
