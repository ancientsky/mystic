// Colour ramps for the choropleth layers, baked into a 256×8 RGBA LUT (row = layer index).
export const LAYERS = ['infection', 'reported', 'deaths', 'immunity', 'policy', 'trust', 'alert'];
export const LAYER_INDEX = Object.freeze(Object.fromEntries(LAYERS.map((l, i) => [l, i])));

// stops: [position 0..1, '#rrggbb', alpha, (reserved)]. HDR glow for high values is added in the earth shader.
const DEFAULT = {
  infection: [[0, '#3a0614', 0.0, 1], [0.04, '#6b0a22', 0.55, 1], [0.3, '#c2143a', 0.8, 1], [0.6, '#ff3352', 0.9, 1.25], [0.88, '#ff2d6f', 0.95, 1.7], [1, '#ff5fae', 1.0, 2.3]],
  reported: [[0, '#2e1a00', 0.0, 1], [0.04, '#7a4a00', 0.55, 1], [0.35, '#d9860f', 0.8, 1], [0.7, '#ffb347', 0.9, 1.3], [1, '#ffd98a', 1.0, 2.1]],
  deaths: [[0, '#1a1430', 0.0, 1], [0.04, '#2f2558', 0.55, 1], [0.4, '#6f5bb8', 0.8, 1], [0.75, '#b9a6ff', 0.9, 1.3], [1, '#d9ccff', 1.0, 2.0]],
  immunity: [[0, '#02221d', 0.0, 1], [0.04, '#064a3f', 0.5, 1], [0.4, '#0f9d7c', 0.78, 1], [0.75, '#4dffb5', 0.88, 1.2], [1, '#8dffe0', 0.98, 1.8]],
  policy: [[0, '#06142e', 0.0, 1], [0.04, '#0c2a63', 0.5, 1], [0.4, '#1f5fd0', 0.78, 1], [0.75, '#4f9dff', 0.9, 1.25], [1, '#9cc8ff', 1.0, 1.9]],
  trust: [[0, '#ff6a2b', 0.9, 1.3], [0.25, '#c9622f', 0.75, 1], [0.5, '#4a5560', 0.5, 1], [0.75, '#1f9d94', 0.75, 1], [1, '#3ff0dc', 0.9, 1.3]],
  alert: [[0, '#ffb347', 0.0, 1], [0.05, '#ffb347', 0.6, 1.1], [0.5, '#ff7a45', 0.85, 1.4], [1, '#ff4d5e', 1.0, 2.2]],
};
// Colour-vision-deficiency-safe alternates (sequential ramps vary strongly in lightness; diverging = blue↔orange).
const CVD = {
  infection: [[0, '#000004', 0.0, 1], [0.04, '#2c105c', 0.6, 1], [0.35, '#8c2981', 0.8, 1], [0.6, '#de4968', 0.9, 1.2], [0.85, '#fe9f6d', 0.95, 1.6], [1, '#fcfdbf', 1.0, 2.2]],
  immunity: [[0, '#00204c', 0.0, 1], [0.04, '#00306f', 0.5, 1], [0.4, '#575c6e', 0.75, 1], [0.75, '#a69d75', 0.88, 1.2], [1, '#ffe945', 0.98, 1.8]],
  trust: [[0, '#e66101', 0.9, 1.3], [0.25, '#c98a4b', 0.75, 1], [0.5, '#555555', 0.5, 1], [0.75, '#5e7fc4', 0.75, 1], [1, '#7fb2ff', 0.9, 1.3]],
  alert: [[0, '#ffe945', 0.0, 1], [0.05, '#ffe945', 0.6, 1.1], [0.5, '#ffb000', 0.85, 1.4], [1, '#ffffff', 1.0, 2.2]],
};

function hex(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }

/** Fills `out` (Uint8Array 256*8*4, sRGB-encoded RGB, linear alpha). */
export function bakeRamps(out, palette = 'default') {
  const set = palette === 'cvd' ? { ...DEFAULT, ...CVD } : DEFAULT;
  for (let li = 0; li < LAYERS.length; li++) {
    const stops = set[LAYERS[li]];
    for (let x = 0; x < 256; x++) {
      const t = x / 255;
      let k = 0;
      while (k < stops.length - 2 && t > stops[k + 1][0]) k++;
      const a = stops[k], b = stops[k + 1];
      const f = Math.min(1, Math.max(0, (t - a[0]) / Math.max(1e-6, b[0] - a[0])));
      const ca = hex(a[1]), cb = hex(b[1]);
      const o = (li * 256 + x) * 4;
      for (let c = 0; c < 3; c++) out[o + c] = Math.round(ca[c] + (cb[c] - ca[c]) * f);
      out[o + 3] = Math.round((a[2] + (b[2] - a[2]) * f) * 255);
    }
  }
  return out;
}

/** Representative CSS colours for UI legends: getLayerLegend(layer) → ['#…', …] (5 samples low→high). */
export function layerLegend(layer, palette = 'default') {
  const set = palette === 'cvd' ? { ...DEFAULT, ...CVD } : DEFAULT;
  const stops = set[layer];
  if (!stops) return [];
  return stops.map(s => ({ at: s[0], color: s[1], alpha: s[2] }));
}
