// Quality tiers. Everything that scales with hardware lives here.
export const QUALITY_ORDER = ['low', 'medium', 'high', 'ultra'];

export const TIERS = {
  low: {
    // one scene pass + one full-screen pass (tone map, grade, vignette, grain): low is light, not ungraded
    dprCap: 1, texMax: 2048, idWidth: 2048, segments: 64, post: true, msaa: 0, bloom: false,
    fx: { vignette: 0.5, grain: 0, ca: 0, dirt: 0, sharpen: 0, streak: 0, rays: 0, halation: 0 }, flares: false, dof: false, detail: 0, cloudShadows: false, smoothFill: false,
    stars: 1200, maxFlights: 160, arcSegments: 24, maxHotspots: 96, aniso: 1, skyDome: false,
  },
  medium: {
    dprCap: 1.25, texMax: 4096, idWidth: 4096, hiGeo: true, segments: 96, post: true, msaa: 0, bloom: true,
    fx: { vignette: 0.55, grain: 0.0, ca: 0, dirt: 0, sharpen: 0.2, streak: 0, rays: 0, halation: 0 }, flares: false, dof: true, dofTaps: 6, detail: 1, cloudShadows: true, smoothFill: true,
    stars: 2200, maxFlights: 320, arcSegments: 40, maxHotspots: 192, aniso: 4,
  },
  high: {
    dprCap: 1.5, texMax: 8192, idWidth: 8192, hiGeo: true, segments: 160, post: true, msaa: 4, bloom: true,
    fx: { vignette: 0.6, grain: 0.035, ca: 0.0, dirt: 0.0, sharpen: 0.3, streak: 0.5, rays: 0.5, halation: 0.5 }, flares: true, dof: true, dofTaps: 9, detail: 2, cloudShadows: true, smoothFill: true,
    stars: 4500, maxFlights: 640, arcSegments: 56, maxHotspots: 256, aniso: 8,
  },
  ultra: {
    dprCap: 2, texMax: 8192, idWidth: 8192, hiGeo: true, segments: 256, post: true, msaa: 4, bloom: true,
    fx: { vignette: 0.62, grain: 0.04, ca: 0.35, dirt: 0.4, sharpen: 0.35, streak: 0.6, rays: 0.6, halation: 0.6 }, flares: true, dof: true, dofTaps: 12, detail: 2, cloudShadows: true, smoothFill: true,
    stars: 9000, maxFlights: 1024, arcSegments: 72, maxHotspots: 384, aniso: 16,
  },
};

/**
 * What a phone or tablet gets instead, tier by tier. The film look (grades, bloom, grain, streaks, focus) stays; what
 * goes is what a hand-sized screen cannot show and a passively cooled GPU pays for: 8K maps, multisampling (the
 * outlines are anti-aliased in the shader), a second cloud deck, bloom at full size. `pxCap` limits the drawing
 * buffer whatever the window and the pixel ratio are.
 */
export const TOUCH = {
  low: { dprCap: 1.25, pxCap: 0.6e6 },
  medium: { dprCap: 1.5, pxCap: 0.8e6, skyMax: 2048, bloomScale: 0.5, stars: 1800 },
  high: { dprCap: 1.5, pxCap: 0.9e6, texMax: 4096, skyMax: 2048, idWidth: 4096, segments: 112, msaa: 0, bloomScale: 0.5, dofTaps: 6, detail: 1, stars: 2600, maxFlights: 320, arcSegments: 40, aniso: 4 },
  ultra: { dprCap: 2, pxCap: 1.4e6, texMax: 4096, skyMax: 4096, idWidth: 4096, segments: 160, msaa: 0, bloomScale: 0.5, dofTaps: 9, cirrus: false, stars: 4500, maxFlights: 640, aniso: 8 },
};
const touchTiers = Object.fromEntries(QUALITY_ORDER.map((q) => [q, { ...TIERS[q], ...TOUCH[q] }]));

/** A finger is the main pointer and there is nothing to hover with: phones and tablets, not laptops with a touch screen. */
export const isTouchDevice = (win = globalThis) => { try { return !!win.matchMedia?.('(hover: none) and (pointer: coarse)').matches; } catch { return false; } };
/** Effective pixel ratio: device, tier cap and total-pixel cap, then the adaptive scale. */
export function pixelRatioFor(t, w, h, deviceDpr = 1, scale = 1) {
  const cap = t.pxCap ? Math.sqrt(t.pxCap / Math.max(1, w * h)) : Infinity;
  return Math.max(0.4, Math.min(deviceDpr, t.dprCap, cap) * scale);
}
export function tierOf(q, touch = false) { const set = touch ? touchTiers : TIERS; return set[q] || set.high; }
export function lowerTier(q) { const i = QUALITY_ORDER.indexOf(q); return i > 0 ? QUALITY_ORDER[i - 1] : null; }
