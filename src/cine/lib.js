// Small vocabulary shared by the cutscene scripts.
import { t, tl, fmtNum, getLangInfo } from '../i18n/index.js';

export const L = (key, params, extra) => ({ key, params, ...extra });
/** Camera pose reached at the end of `seconds`; pass { from } for a hard cut. */
export const S = (lat, lon, distance, seconds, extra) => ({ lat, lon, distance, seconds, ...extra });
/**
 * A slow push from a cut: the workhorse of the film. Extra: tilt/fromTilt, heading/fromHeading, dof, focus/fromFocus (rack
 * focus: height of the sharp band, 0 bottom … 1 top), fov/fromFov, orbit, roll, shake, ease, fromLat, fromLon.
 */
export const push = (lat, lon, from, to, seconds, extra = {}) => {
  const { fromLat = lat, fromLon = lon, fromTilt = extra.tilt ?? 0, fromHeading, fromFocus, fromFov, fromDof, ...rest } = extra;
  return S(lat, lon, to, seconds, { ease: 'inOutSine', ...rest, from: { lat: fromLat, lon: fromLon, distance: from, tilt: fromTilt, heading: fromHeading ?? extra.heading ?? 0, roll: extra.roll ?? 0, dof: fromDof ?? extra.dof ?? 0, focus: fromFocus ?? extra.focus ?? 0.5, fov: fromFov ?? extra.fov ?? 36 } });
};
export const cue = (at, action, rest) => ({ at, do: action, ...rest });

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
export const wrapLon = (l) => ((l + 540) % 360) - 180;

/** Look up a country by id or node index. */
export function countryOf(app, ref) {
  const list = app.world?.countries; if (!list || ref == null) return null;
  if (typeof ref === 'number') return list[ref] ?? null;
  const i = app.world.byId?.[ref]; return i === undefined ? list.find((c) => c.id === ref) ?? null : list[i];
}
export const nameOf = (c) => c?.name ?? { zh: '', en: '', ja: '' };

/** 12,345 → "12,345"; larger numbers in words that a voice reads well ("1.2 million", 「124萬」). */
export function spokenNum(n) {
  const v = Math.max(0, Math.round(Math.abs(n) || 0));
  if (v < 10000) return fmtNum(v);
  return new Intl.NumberFormat(getLangInfo().bcp47, { notation: 'compact', compactDisplay: 'long', maximumFractionDigits: v % 1e6 && v < 1e8 ? 1 : 0 }).format(v);
}
export const unit = (n, name) => new Intl.NumberFormat(getLangInfo().bcp47, { style: 'unit', unit: name, unitDisplay: 'long', maximumFractionDigits: 0 }).format(n);
/** Time it would take to read `n` names, one per second. */
export function namesSpan(n) {
  const s = Math.max(1, n); if (s < 5400) return unit(Math.max(1, Math.round(s / 60)), 'minute');
  if (s < 172800) return unit(Math.round(s / 3600), 'hour');
  if (s < 86400 * 800) return unit(Math.round(s / 86400), 'day');
  return unit(Math.round(s / 86400 / 365), 'year');
}
export const coords = (lat, lon) => `${Math.abs(lat).toFixed(2)}°${lat >= 0 ? 'N' : 'S'}  ${Math.abs(wrapLon(lon)).toFixed(2)}°${wrapLon(lon) >= 0 ? 'E' : 'W'}`;
/** Resolve a title given as an i18n key, a {zh,en,ja} object or null. */
export const textOf = (v, params) => (v == null ? '' : typeof v === 'object' ? tl(v) : t(v, params));

/** Sun time (days) that puts a longitude at dawn, day, dusk or night. */
const HOUR = { day: 0.5, dusk: 0.755, night: 0.99, dawn: 0.255 };
export const sunFor = ({ lon = 0, phase = 'day' }) => 80 + ((((HOUR[phase] ?? 0.5) - wrapLon(lon) / 360) % 1) + 1) % 1;
