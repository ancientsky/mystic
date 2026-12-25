// Rendering of the packs' trilingual objects ({ zh, en, ja } from their T() helper) and of pack text in general.
import { tl, t, hasKey, addStrings } from '../i18n/index.js';
import { T } from '../ui/kit/dom.js';

const isTri = (v) => !!v && typeof v === 'object' && !Array.isArray(v) && ('zh' in v || 'en' in v || 'ja' in v);
const fill = (s, params) => (params ? String(s).replace(/\{(\w+)\}/g, (m, k) => (Object.prototype.hasOwnProperty.call(params, k) ? String(params[k]) : m)) : String(s));

/** The string now: a { zh, en, ja } object, an i18n key, or plain text. */
export function locNow(v, params) {
  if (typeof v === 'function') return String(v() ?? '');
  if (isTri(v)) return fill(tl(v), params);
  if (typeof v === 'string') return hasKey(v) ? t(v, params) : v;
  return v == null ? '' : String(v);
}
/** Live text (a kit T() descriptor that follows the language) for the same inputs. Usable as a child or a label. */
export function loc(v, params) { return T(() => locNow(v, params)); }
/** First key of the list that exists, else the fallback string. */
export function keyOr(keys, fallback = '') { for (const k of keys) if (k && hasKey(k)) return k; return fallback; }

/** Register a pack's { 'zh-TW': {…}, en: {…}, ja: {…} } tables once (idempotent per table object). */
const done = new WeakSet();
export function registerStrings(tables) {
  if (!tables || done.has(tables)) return;
  done.add(tables);
  for (const locale of ['zh-TW', 'en', 'ja']) if (tables[locale]) addStrings(locale, tables[locale]);
}
