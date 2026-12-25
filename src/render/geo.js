// Geodesy + math helpers shared by the renderer. Globe radius is 1; +Y is north; lon 0 → +X; lon 90°E → −Z
// (matches THREE.SphereGeometry UVs with an equirectangular texture whose left edge is lon −180).
import { Vector3 } from '../../vendor/three.bundle.js';

export const DEG = Math.PI / 180;
export const RAD = 180 / Math.PI;

export function latLonToVec3(lat, lon, r = 1, out = new Vector3()) {
  const la = lat * DEG, lo = lon * DEG, c = Math.cos(la);
  return out.set(r * c * Math.cos(lo), r * Math.sin(la), -r * c * Math.sin(lo));
}

/** Writes {lat, lon} (degrees) for a direction vector (any length). */
export function vec3ToLatLon(v, out = { lat: 0, lon: 0 }) {
  const len = Math.hypot(v.x, v.y, v.z) || 1;
  out.lat = Math.asin(Math.max(-1, Math.min(1, v.y / len))) * RAD;
  out.lon = Math.atan2(-v.z, v.x) * RAD;
  return out;
}

/** Spherical interpolation between unit vectors a and b. */
export function slerpUnit(a, b, t, out) {
  const d = Math.max(-1, Math.min(1, a.dot(b)));
  const om = Math.acos(d);
  if (om < 1e-5) return out.copy(a).lerp(b, t).normalize();
  const s = Math.sin(om);
  if (s < 1e-4) { // near-antipodal: route over an arbitrary perpendicular
    const k0 = Math.cos(t * Math.PI), k1 = Math.sin(t * Math.PI);
    _p.set(-a.z, 0, a.x); if (_p.lengthSq() < 1e-6) _p.set(0, 1, 0); _p.normalize();
    return out.set(a.x * k0 + _p.x * k1, a.y * k0 + _p.y * k1, a.z * k0 + _p.z * k1).normalize();
  }
  const k0 = Math.sin((1 - t) * om) / s, k1 = Math.sin(t * om) / s;
  return out.set(a.x * k0 + b.x * k1, a.y * k0 + b.y * k1, a.z * k0 + b.z * k1);
}
const _p = new Vector3();

export const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** Frame-rate independent exponential approach factor. */
export const damp = (rate, dt) => 1 - Math.exp(-rate * dt);
/** Shortest signed angular difference b − a in degrees (−180..180]. */
export function angDiff(a, b) { let d = (b - a) % 360; if (d > 180) d -= 360; if (d <= -180) d += 360; return d; }
export function wrapLon(l) { l = (l + 180) % 360; if (l < 0) l += 360; return l - 180; }

export const EASE = {
  linear: t => t,
  inQuad: t => t * t,
  outQuad: t => t * (2 - t),
  inOutQuad: t => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t)),
  inCubic: t => t * t * t,
  outCubic: t => 1 - (1 - t) ** 3,
  inOutCubic: t => (t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2),
  inSine: t => 1 - Math.cos(t * Math.PI / 2),
  outSine: t => Math.sin(t * Math.PI / 2),
  inOutSine: t => 0.5 - 0.5 * Math.cos(Math.PI * t),
  outExpo: t => (t >= 1 ? 1 : 1 - 2 ** (-10 * t)),
  inOutQuint: t => (t < 0.5 ? 16 * t ** 5 : 1 - ((-2 * t + 2) ** 5) / 2),
};
export function easeFn(name, fallback = 'inOutCubic') {
  if (typeof name === 'function') return name;
  return EASE[name] || EASE[fallback];
}

/** Catmull-Rom (uniform) scalar interpolation between p1 and p2. */
export function catmull(p0, p1, p2, p3, t) {
  const t2 = t * t, t3 = t2 * t;
  return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
}

/** Deterministic tiny PRNG (mulberry32) — renderer cosmetics only. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; }
