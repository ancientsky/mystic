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

export function tierOf(q) { return TIERS[q] || TIERS.high; }
export function lowerTier(q) { const i = QUALITY_ORDER.indexOf(q); return i > 0 ? QUALITY_ORDER[i - 1] : null; }
