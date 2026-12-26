// i18n runtime: flat keys, {param} interpolation, live language switching, locale-aware number formatting.
import zhUi from './locales/zh-TW/ui.js'; import zhHud from './locales/zh-TW/hud.js'; import zhSim from './locales/zh-TW/sim.js';
import zhEvents from './locales/zh-TW/events.js'; import zhCine from './locales/zh-TW/cine.js'; import zhMeta from './locales/zh-TW/meta.js'; import zhCodex from './locales/zh-TW/codex.js';
import enUi from './locales/en/ui.js'; import enHud from './locales/en/hud.js'; import enSim from './locales/en/sim.js';
import enEvents from './locales/en/events.js'; import enCine from './locales/en/cine.js'; import enMeta from './locales/en/meta.js'; import enCodex from './locales/en/codex.js';
import jaUi from './locales/ja/ui.js'; import jaHud from './locales/ja/hud.js'; import jaSim from './locales/ja/sim.js';
import jaEvents from './locales/ja/events.js'; import jaCine from './locales/ja/cine.js'; import jaMeta from './locales/ja/meta.js'; import jaCodex from './locales/ja/codex.js';

export const LANGS = [
  { code: 'zh-TW', short: 'zh', label: '繁體中文', bcp47: 'zh-TW' },
  { code: 'en', short: 'en', label: 'English', bcp47: 'en-US' },
  { code: 'ja', short: 'ja', label: '日本語', bcp47: 'ja-JP' },
];
const DICTS = {
  'zh-TW': Object.assign(Object.create(null), zhUi, zhHud, zhSim, zhEvents, zhCine, zhMeta, zhCodex),
  en: Object.assign(Object.create(null), enUi, enHud, enSim, enEvents, enCine, enMeta, enCodex),
  ja: Object.assign(Object.create(null), jaUi, jaHud, jaSim, jaEvents, jaCine, jaMeta, jaCodex),
};
let lang = 'zh-TW';
const listeners = new Set();

export function detectLang() {
  const nav = (typeof navigator !== 'undefined' && (navigator.languages || [navigator.language])) || [];
  for (const l of nav) {
    const s = String(l).toLowerCase();
    if (s.startsWith('zh')) return 'zh-TW';
    if (s.startsWith('ja')) return 'ja';
    if (s.startsWith('en')) return 'en';
  }
  return 'zh-TW';
}
export function getLang() { return lang; }
export function getLangInfo() { return LANGS.find((l) => l.code === lang); }
export function setLang(code) {
  if (!DICTS[code] || code === lang) return;
  lang = code;
  if (typeof document !== 'undefined') document.documentElement.lang = getLangInfo().bcp47;
  for (const fn of [...listeners]) { try { fn(lang); } catch (e) { console.error(e); } }
}
export function onLangChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }
export function hasKey(key) { return key in DICTS[lang] || key in DICTS.en; }

// Keys shipped in the locale files; packs registered at run time may add keys but never replace these.
const STATIC_KEYS = new Set(Object.keys(DICTS.en));
/**
 * Lazy string registration for content packs whose text ships with the pack (story campaigns, case files).
 * `map` is a flat key → string table for one locale. Keys that exist in the shipped locale files are refused, so a
 * pack cannot overwrite shell strings; a pack may re-register its own keys. opts.notify re-renders live text.
 * → { added, refused }
 */
export function addStrings(locale, map, opts = {}) {
  const dict = DICTS[locale]; let added = 0; let refused = 0;
  if (!dict || !map || typeof map !== 'object') return { added, refused };
  for (const key of Object.keys(map)) {
    const v = map[key];
    if (typeof v !== 'string' || STATIC_KEYS.has(key) || key === '__proto__' || key.length > 160) { refused++; continue; }
    dict[key] = v; added++;
  }
  if (opts.notify && added) for (const fn of [...listeners]) { try { fn(lang); } catch (e) { console.error(e); } }
  return { added, refused };
}

/**
 * Wording overrides of the running game (docs/SIM_API.md §17.1, `view.keyMap`): { engineKey: packKey }. Only `sim.*`
 * source keys, string targets, at most 300; null clears. Applied by t() to the key it is asked for, once.
 */
let keyMap = null;
export function setKeyMap(map) {
  let next = null;
  if (map && typeof map === 'object' && !Array.isArray(map)) {
    let n = 0;
    for (const k of Object.keys(map)) { const v = map[k]; if (n >= 300) break; if (!k.startsWith('sim.') || typeof v !== 'string' || !v || v.length > 160 || v === '__proto__') continue; (next ??= new Map()).set(k, v); n++; }
  }
  const changed = (keyMap?.size || 0) !== (next?.size || 0) || (!!next && [...next].some(([k, v]) => keyMap?.get(k) !== v));
  keyMap = next;
  if (changed) for (const fn of [...listeners]) { try { fn(lang); } catch (e) { console.error(e); } }
  return next ? next.size : 0;
}

/** Translate. Params may themselves be i18n keys when prefixed with "@" (e.g. {country: '@sim.x'}) or {zh,en,ja} objects. */
export function t(key, params) {
  if (keyMap !== null) { const alias = keyMap.get(key); if (alias !== undefined && (DICTS[lang][alias] !== undefined || DICTS.en[alias] !== undefined)) key = alias; }
  let s = DICTS[lang][key];
  if (s === undefined) s = DICTS.en[key];
  if (s === undefined) return String(key);
  if (!params) return s;
  return s.replace(/\{(\w+)\}/g, (m, name) => {
    if (!Object.prototype.hasOwnProperty.call(params, name)) return m;
    const v = params[name];
    if (v == null) return '';
    if (typeof v === 'string' && v.startsWith('@')) return t(v.slice(1));
    if (typeof v === 'object') return tl(v);
    return String(v);
  });
}
/** Pick a localized string from a {zh,en,ja} object. */
export function tl(obj) {
  if (obj == null) return '';
  if (typeof obj === 'string') return obj;
  const short = getLangInfo().short;
  return obj[short] ?? obj[lang] ?? obj.en ?? obj.zh ?? '';
}
const nf = (opts) => new Intl.NumberFormat(getLangInfo().bcp47, opts);
export function fmtNum(n, digits = 0) { return nf({ maximumFractionDigits: digits }).format(Number.isFinite(n) ? n : 0); }
/** 12,345 → 1.2萬 / 12.3K / 1.2万 */
export function fmtCompact(n, digits = 1) {
  return nf({ notation: 'compact', maximumFractionDigits: Math.abs(n) < 1000 ? 0 : digits }).format(Number.isFinite(n) ? n : 0);
}
export function fmtPct(x, digits = 1) { return nf({ style: 'percent', maximumFractionDigits: digits }).format(Number.isFinite(x) ? x : 0); }
/** Amount given in millions of USD. */
export function fmtMoney(millions) {
  const v = (Number.isFinite(millions) ? millions : 0) * 1e6;
  return '$' + nf({ notation: 'compact', maximumFractionDigits: 1 }).format(v);
}
/** Day index (0-based) → localized calendar date from an ISO start date. */
export function fmtDate(day, startISO = '2027-01-01') {
  const d = new Date(Date.parse(startISO + 'T00:00:00Z') + Math.round(day) * 86400000);
  return new Intl.DateTimeFormat(getLangInfo().bcp47, { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(d);
}
