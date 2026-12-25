// Shot grammar: the camera moves a scene is written with. Every function returns a list for `shots`.
// Distances are from the planet's centre (1.2 = low orbit); `table*` moves are for the Taiwan theatre, where 1 unit = 2° of latitude.
import { S, push, wrapLon } from './lib.js';

/** Low orbital pass along the limb: the establishing shot. `dir` 1 = eastward. */
export const orbital = (p, sec, o = {}) => { const dir = o.dir ?? 1; const span = o.span ?? 30; return [push(p.lat, p.lon + dir * span * 0.35, o.from ?? 1.46, o.to ?? 1.36, sec, { fromLat: p.lat - (o.drop ?? 9), fromLon: p.lon - dir * span * 0.65, tilt: o.tilt ?? 62, fromTilt: (o.tilt ?? 62) + 4, heading: 70 * dir, fromHeading: 82 * dir, dof: 0.35, fromFocus: 0.72, focus: 0.5, fov: 40, ease: 'inOutSine', ...o.x })]; };
/** Crane: starts almost on the roofs and rises until the horizon opens. */
export const crane = (p, sec, o = {}) => [push(p.lat, p.lon, o.from ?? 1.17, o.to ?? 1.5, sec, { tilt: o.tilt ?? 44, fromTilt: 68, heading: (o.heading ?? 20) + 16, fromHeading: o.heading ?? 20, dof: 0.2, fromDof: 0.9, fromFocus: 0.28, focus: 0.6, fov: 40, fromFov: 32, ease: 'inOutCubic', ...o.x })];
/** Slow dolly along a meridian: with the sun at dusk or dawn over `p.lon` this rides the terminator. */
export const dolly = (p, sec, o = {}) => { const d = o.dir ?? 1; return [push(p.lat + 16 * d, p.lon + 5, o.from ?? 1.38, o.to ?? 1.34, sec, { fromLat: p.lat - 14 * d, fromLon: p.lon - 3, tilt: 60, heading: d > 0 ? 8 : 172, fromHeading: d > 0 ? -4 : 184, dof: 0.4, fromFocus: 0.4, focus: 0.62, fov: 38, ease: 'linear', ...o.x })]; };
/** Straight down onto a place, like a finger on a map. */
export const topdown = (p, sec, o = {}) => [push(p.lat, p.lon, o.from ?? 1.9, o.to ?? 1.24, sec, { tilt: 3, heading: o.heading ?? 0, fromHeading: (o.heading ?? 0) - 14, fov: 34, ease: 'inOutCubic', dof: 0.1, ...o.x })];
/** Nothing moves. Breath only. */
export const held = (p, sec, o = {}) => [push(p.lat, p.lon, o.at ?? 1.34, (o.at ?? 1.34) - 0.006, sec, { tilt: o.tilt ?? 56, heading: o.heading ?? 14, dof: o.dof ?? 0.45, focus: o.focus ?? 0.5, fov: o.fov ?? 34, ease: 'linear', ...o.x })];
/** Whip pans: `hold` seconds on each place, `pan` seconds of blur between them. */
export const whip = (places, o = {}) => places.flatMap((p, i) => { const d = o.at ?? 1.36; const h = (o.heading ?? 12) * (i % 2 ? -1 : 1); const rest = { tilt: 48, heading: h + 5, dof: 0.3, fov: 34 };
  return [i ? S(p.lat, p.lon, d, o.pan ?? 0.42, { tilt: 48, heading: h, fov: 40, ease: 'inOutCubic' }) : null, i ? S(p.lat, p.lon, d - 0.03, o.hold ?? 1.6, { ...rest, ease: 'outCubic' }) : push(p.lat, p.lon, d + 0.02, d - 0.02, o.hold ?? 1.6, { ...rest, ease: 'outCubic' })].filter(Boolean); });
/** Fly the route from one place to the other, low, and arrive. */
export function route(a, b, sec, o = {}) {
  let dl = b.lon - a.lon; if (dl > 180) dl -= 360; if (dl < -180) dl += 360; const head = Math.max(-72, Math.min(72, (Math.atan2(dl, b.lat - a.lat) * 180) / Math.PI)); const span = Math.min(2, 1.4 + Math.hypot(dl, b.lat - a.lat) / 150);
  return [push(a.lat, a.lon, 1.38, 1.32, sec * 0.16, { tilt: 56, heading: head, dof: 0.3 }), S((a.lat + b.lat) / 2, wrapLon(a.lon + dl / 2), span, sec * 0.42, { tilt: 38, heading: head * 0.6 }), S(b.lat, b.lon, o.to ?? 1.36, sec * 0.42, { tilt: 54, heading: head * 0.3, dof: 0.5 })];
}
/** Taiwan theatre, macro: a few counties large in the frame, everything else out of focus. */
export const table = (p, sec, o = {}) => [push(p.lat, p.lon, o.from ?? 0.95, o.to ?? 0.62, sec, { tilt: o.tilt ?? 62, fromTilt: (o.tilt ?? 62) - 8, heading: (o.heading ?? -20) + 14, fromHeading: o.heading ?? -20, dof: o.dof ?? 1, fromFocus: o.rack?.[0] ?? 0.36, focus: o.rack?.[1] ?? 0.52, fov: 30, ease: 'inOutSine', ...o.x })];
/** Taiwan theatre, the whole table. */
export const tableWide = (sec, o = {}) => [push(23.7, 120.95, o.from ?? 1.7, o.to ?? 2.3, sec, { tilt: o.tilt ?? 52, heading: (o.heading ?? -14) + 10, fromHeading: o.heading ?? -14, dof: 0.35, fov: 34, ease: 'inOutSine', ...o.x })];
