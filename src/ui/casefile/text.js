// Shared helpers for the Case File UI: live localized content, eras, formatting.
import { T } from '../kit/dom.js';
import { t, tl, fmtNum, getLangInfo } from '../../i18n/index.js';

/** Live text from a content object {zh,en,ja}. */
export const L = (obj) => T(() => tl(obj));
/** Live chrome text: C('cf.begin') → codex.cf.begin */
export const C = (key, params) => T(`codex.${key}`, params);
export const tc = (key, params) => t(`codex.${key}`, params);

/** Presentation era: props, type and light follow the year of the case. */
export function eraOf(year) {
  if (year < 1900) return 'ink';
  if (year < 1950) return 'type';
  if (year < 2000) return 'fax';
  if (year < 2027) return 'dash';
  return 'holo';
}

export const span = (cf, n) => tc(cf.clock?.unit === 'day' ? 'cf.days' : 'cf.hours', { n: fmtNum(n, 1) });
export const EXHIBIT_ICON = { document: 'newspaper', table: 'layers', epicurve: 'bars', map: 'target', links: 'users', timeline: 'clock', chromatogram: 'chart', nightcam: 'eye', trend: 'chart', survey: 'users', panel: 'flask', lightbox: 'layers', kin: 'users', lexis: 'chart', outfall: 'target', hair: 'flask', piles: 'users', assay: 'flask' };
export const isCjk = () => getLangInfo().short !== 'en';

/** Calendar labels for epidemic curves (works for any historical year). */
export function dateFmt(opts) {
  const f = new Intl.DateTimeFormat(getLangInfo().bcp47, { timeZone: 'UTC', ...opts });
  return (startISO, days) => f.format(new Date(Date.parse(`${startISO}T00:00:00Z`) + days * 86400000));
}
/** Distance with a sensible unit. */
export function fmtKm(km) {
  return km < 1 ? `${fmtNum(Math.round(km * 1000 / 5) * 5)} m` : `${fmtNum(km, km < 10 ? 1 : 0)} km`;
}
/** 42 km for lat/lon pairs (haversine). */
export function distanceKm(a, b) {
  const r = Math.PI / 180; const dLat = (b.lat - a.lat) * r; const dLon = (b.lon - a.lon) * r;
  const q = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(q)));
}
