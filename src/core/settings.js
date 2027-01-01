// Persisted, validated player settings (`mystic.settings.v1`).
import { safeParse, isObject, defaultBackend } from './safejson.js';
import { isSlowConnection } from './pwa.js';

export const SETTINGS_KEY = 'mystic.settings.v1';
const LANG_CODES = ['zh-TW', 'en', 'ja'];
const unit = (def) => ({ def, ok: (v) => typeof v === 'number' && v >= 0 && v <= 1 });
const bool = (def) => ({ def, ok: (v) => typeof v === 'boolean' });
const oneOf = (def, list) => ({ def, ok: (v) => list.includes(v) });

export const SCHEMA = {
  lang: oneOf(null, [null, ...LANG_CODES]),                        // null = follow the browser
  quality: oneOf('auto', ['auto', 'low', 'medium', 'high', 'ultra']), // 'auto' = resolveQuality() now, then the renderer steps down by itself
  volMaster: unit(0.8),
  volMusic: unit(0.6),
  volSfx: unit(0.8),
  volVoice: unit(1),
  volAmbience: unit(0.8),
  muted: bool(false),
  outputMode: oneOf('cinema', ['cinema', 'headphones', 'night', 'small']),
  calmAudio: bool(false),
  soundtrack: oneOf('mix', ['mix', 'more', 'off']),                // recorded album pieces between the live score (src/audio/records.js)
  audioQuality: oneOf('auto', ['auto', 'high', 'low']),
  radio: bool(true),                                               // radio call-outs in the operations room
  advisors: bool(true),                                            // advisor cards
  eggs: bool(true),                                                // easter eggs, memes, small surprises
  pacing: oneOf('standard', ['standard', 'relaxed', false]),       // the pacing director; false = off (docs/PACING.md)
  cineFrequency: oneOf(null, [null, 'full', 'reduced', 'essential']), // null = not chosen here: the theatre's own switch counts
  voiceEnabled: bool(true),
  voices: { def: {}, ok: (v) => isObject(v) && Object.keys(v).every((k) => LANG_CODES.includes(k) && (v[k] === null || (typeof v[k] === 'string' && v[k].length <= 300))) },
  subtitles: bool(true),
  reducedMotion: oneOf('auto', ['auto', true, false]),             // use isReducedMotion() for the effective value
  autoFullscreen: bool(true),                                      // full screen from the first press
  colorblind: bool(false),
  brightness: { def: 1, ok: (v) => typeof v === 'number' && v >= 0.8 && v <= 1.5 },
  grain: bool(true),
  halation: bool(true),
  dof: bool(true),
  uiScale: { def: 1, ok: (v) => typeof v === 'number' && v >= 0.8 && v <= 1.4 },
  autosave: oneOf(7, [0, 7, 14, 30]),                              // in-game days between autosaves, 0 = off
  tutorialDone: bool(false),
  calibrated: bool(false),                                         // first-run sound and picture check seen or skipped
};
const VERSION = 3;
/** Upgrade a stored settings object of any earlier version. Values are still validated one by one afterwards. */
export function migrateSettings(data) {
  const v = Number.isInteger(data._v) ? data._v : 1;
  const out = { ...data };
  if (v < 2) {
    // Version 1 wrote every default with the first change and always let the renderer step down: 'high' meant automatic.
    if (out.quality === 'high') delete out.quality;
    out.calibrated = true; // a returning player is not stopped at the door
  }
  if (v < 3) {
    // Until version 3 ambience was also multiplied by the effects volume. Keep what the player hears: same loudness, own slider.
    const u = (x, d) => (typeof x === 'number' && x >= 0 && x <= 1 ? x : d);
    out.volAmbience = +(u(out.volAmbience, 1) * u(out.volSfx, 0.8)).toFixed(2);
  }
  return out;
}
/** The render tier to start with. 'auto' is a guess from the machine and the connection; the renderer corrects it while running. */
export function resolveQuality(q, nav = globalThis.navigator) {
  if (q !== 'auto') return q;
  if (isSlowConnection(nav)) return 'low';
  return (nav?.hardwareConcurrency ?? 8) <= 4 || (nav?.deviceMemory ?? 8) <= 4 ? 'medium' : 'high';
}
/** Radio and advisor switches used to live in the profile (`hud.*`). Moves them once; returns true when it did. */
export function migrateHudPrefs(settings, profile) {
  const hud = profile.get('hud');
  if (!isObject(hud) || !('radio' in hud || 'advisors' in hud)) return false;
  for (const k of ['radio', 'advisors']) if (typeof hud[k] === 'boolean') settings.set(k, hud[k]);
  profile.update((d) => { delete d.hud.radio; delete d.hud.advisors; if (!Object.keys(d.hud).length) delete d.hud; });
  return true;
}
export const DEFAULTS = Object.freeze(Object.fromEntries(Object.entries(SCHEMA).map(([k, s]) => [k, s.def])));
const known = (k) => Object.prototype.hasOwnProperty.call(SCHEMA, k);

export function createSettings({ backend = defaultBackend() } = {}) {
  const values = { ...DEFAULTS };
  const listeners = new Set();
  try {
    const raw = backend.getItem(SETTINGS_KEY);
    if (raw) {
      const parsed = safeParse(raw, { maxChars: 20_000, maxDepth: 4 });
      const data = isObject(parsed) ? migrateSettings(parsed) : null;
      if (data) for (const k of Object.keys(data)) if (known(k) && SCHEMA[k].ok(data[k])) values[k] = data[k];
    }
  } catch { /* damaged settings fall back to defaults */ }

  const persist = () => { try { backend.setItem(SETTINGS_KEY, JSON.stringify({ _v: VERSION, ...values })); } catch { /* quota: keep in memory */ } };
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
