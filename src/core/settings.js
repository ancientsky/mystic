// Persisted, validated player settings (`mystic.settings.v1`).
import { safeParse, isObject, defaultBackend } from './safejson.js';

export const SETTINGS_KEY = 'mystic.settings.v1';
const LANG_CODES = ['zh-TW', 'en', 'ja'];
const unit = (def) => ({ def, ok: (v) => typeof v === 'number' && v >= 0 && v <= 1 });
const bool = (def) => ({ def, ok: (v) => typeof v === 'boolean' });
const oneOf = (def, list) => ({ def, ok: (v) => list.includes(v) });

export const SCHEMA = {
  lang: oneOf(null, [null, ...LANG_CODES]),                        // null = follow the browser
  quality: oneOf('high', ['low', 'medium', 'high', 'ultra']),
  volMaster: unit(0.8),
  volMusic: unit(0.6),
  volSfx: unit(0.8),
  volVoice: unit(1),
  muted: bool(false),
  voiceEnabled: bool(true),
  voices: { def: {}, ok: (v) => isObject(v) && Object.keys(v).every((k) => LANG_CODES.includes(k) && (v[k] === null || (typeof v[k] === 'string' && v[k].length <= 300))) },
  subtitles: bool(true),
  reducedMotion: oneOf('auto', ['auto', true, false]),             // use isReducedMotion() for the effective value
  colorblind: bool(false),
  uiScale: { def: 1, ok: (v) => typeof v === 'number' && v >= 0.8 && v <= 1.4 },
  autosave: oneOf(7, [0, 7, 14, 30]),                              // in-game days between autosaves, 0 = off
  tutorialDone: bool(false),
};
export const DEFAULTS = Object.freeze(Object.fromEntries(Object.entries(SCHEMA).map(([k, s]) => [k, s.def])));
const known = (k) => Object.prototype.hasOwnProperty.call(SCHEMA, k);

export function createSettings({ backend = defaultBackend() } = {}) {
  const values = { ...DEFAULTS };
  const listeners = new Set();
  try {
    const raw = backend.getItem(SETTINGS_KEY);
    if (raw) {
      const data = safeParse(raw, { maxChars: 20_000, maxDepth: 4 });
      if (isObject(data)) for (const k of Object.keys(data)) if (known(k) && SCHEMA[k].ok(data[k])) values[k] = data[k];
    }
  } catch { /* damaged settings fall back to defaults */ }

  const persist = () => { try { backend.setItem(SETTINGS_KEY, JSON.stringify(values)); } catch { /* quota: keep in memory */ } };
  const notify = (key) => { for (const fn of [...listeners]) { try { fn(key, values[key]); } catch (e) { console.error(e); } } };

  return {
    get(key) { return known(key) ? values[key] : undefined; },
    /** Returns false (and changes nothing) when the key is unknown or the value fails validation. */
    set(key, v) {
      if (!known(key) || !SCHEMA[key].ok(v)) return false;
      if (Object.is(values[key], v)) return true;
      values[key] = v; persist(); notify(key);
      return true;
    },
    onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    all: () => ({ ...values }),
    reset() { for (const k of Object.keys(SCHEMA)) { const old = values[k]; values[k] = SCHEMA[k].def; if (old !== values[k]) notify(k); } persist(); },
    isReducedMotion() {
      if (values.reducedMotion !== 'auto') return values.reducedMotion;
      return !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    },
  };
}

let instance;
export const settings = new Proxy({}, { get: (_, k) => (instance ??= createSettings())[k] });
