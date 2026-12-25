// Per-region animated data table backing a 256×16 R8 texture: rows 0..6 = layer values (0 = no data,
// 1..255 = value 0..1), row 7 = selection flags, rows 8..10 = auxiliary story channels (plain 0..1):
// lights (lockdown dimming of city lights), belief (amber narrative haze), fog (poor data / uncertainty). Shared by globe countries and theatre counties.
import { DataTexture, RedFormat, UnsignedByteType, NearestFilter } from '../../vendor/three.bundle.js';
import { damp } from './geo.js';
import { LAYER_INDEX } from './ramps.js';

export const FLAG_ROW = 7;
export const AUX_ROW = Object.freeze({ lights: 8, belief: 9, fog: 10 });
const ROWS = 16;

export function createDataTable(ids, resolveKey = null) {
  if (ids.length > 255) throw new Error('render: at most 255 regions supported');
  const indexOf = new Map(ids.map((id, i) => [id, i + 1]));
  const lookup = (key) => indexOf.get(resolveKey ? resolveKey(key) : key) || 0;
  const cur = new Float32Array(256 * ROWS), tgt = new Float32Array(256 * ROWS), has = new Uint8Array(256 * ROWS);
  const bytes = new Uint8Array(256 * ROWS);
  const active = [false, false, false];
  const texture = new DataTexture(bytes, 256, ROWS, RedFormat, UnsignedByteType);
  texture.minFilter = texture.magFilter = NearestFilter;
  texture.generateMipmaps = false; texture.unpackAlignment = 1; texture.needsUpdate = true;
  let selected = 0, hover = 0, dirty = true, animating = true;
  const highlighted = new Set();
  const flagTarget = (i) => (i === selected ? 1 : highlighted.has(i) ? 0.62 : i === hover ? 0.34 : 0);

  return {
    ids, texture, cur, has, lookup,
    setValues(layer, values) {
      const li = LAYER_INDEX[layer];
      if (li === undefined || !values || typeof values !== 'object') return false;
      const o = li * 256;
      const seen = new Uint8Array(256), val = new Float32Array(256);
      for (const key of Object.keys(values)) {
        const v = values[key], i = lookup(key);
        if (i && typeof v === 'number' && v === v) { seen[i] = 1; val[i] = v < 0 ? 0 : v > 1 ? 1 : v; }
      }
      for (let i = 1; i <= ids.length; i++) {
        if (seen[i]) { tgt[o + i] = val[i]; if (!has[o + i]) { has[o + i] = 1; cur[o + i] = layer === 'trust' ? val[i] : 0; } }
        else { has[o + i] = 0; tgt[o + i] = 0; cur[o + i] = 0; }
      }
      animating = true;
      return true;
    },
    /** Auxiliary channel ('lights' | 'belief' | 'fog'): missing keys ease back to 0. */
    auxActive(name) { const row = AUX_ROW[name]; return row !== undefined && active[row - 8]; },
    setAux(name, values) {
      const row = AUX_ROW[name];
      if (row === undefined) return false;
      const o = row * 256;
      for (let i = 1; i <= ids.length; i++) tgt[o + i] = 0;
      if (values && typeof values === 'object') for (const key of Object.keys(values)) {
        const v = values[key], i = lookup(key);
        if (i && typeof v === 'number' && v === v) tgt[o + i] = v < 0 ? 0 : v > 1 ? 1 : v;
      }
      animating = true;
      return true;
    },
    setSelected(id) { selected = lookup(id); animating = true; },
    setHighlighted(list) { highlighted.clear(); if (Array.isArray(list)) for (const id of list) { const i = lookup(id); if (i) highlighted.add(i); } animating = true; },
    setHover(id) { const h = lookup(id); if (h !== hover) { hover = h; animating = true; } },
    get selectedIndex() { return selected; },
    get animating() { return animating; },
    /** Eases values/flags toward their targets and uploads the texture when bytes changed. */
    update(dt) {
      if (!animating && !dirty) return false;
      const k = damp(3.2, dt), kf = damp(9, dt);
      let moving = false;
      const n = ids.length;
      for (let li = 0; li < 7; li++) {
        const o = li * 256;
        for (let i = 1; i <= n; i++) {
          const j = o + i;
          let c = cur[j];
          const d = tgt[j] - c;
          if (d !== 0) { if (Math.abs(d) < 0.002) c = tgt[j]; else { c += d * k; moving = true; } cur[j] = c; }
          const b = has[j] ? 1 + Math.round(c * 254) : 0;
          if (bytes[j] !== b) { bytes[j] = b; dirty = true; }
        }
      }
      for (let row = 8; row <= 10; row++) {
        const o = row * 256; let any = false;
        for (let i = 1; i <= n; i++) {
          const j = o + i;
          let c = cur[j];
          const d = tgt[j] - c;
          if (d !== 0) { if (Math.abs(d) < 0.002) c = tgt[j]; else { c += d * k * 0.5; moving = true; } cur[j] = c; }
          const b = Math.round(c * 255);
          if (bytes[j] !== b) { bytes[j] = b; dirty = true; }
          if (b > 0) any = true;
        }
        active[row - 8] = any;
      }
      const fo = FLAG_ROW * 256;
      for (let i = 1; i <= n; i++) {
        const j = fo + i, t = flagTarget(i);
        let c = cur[j];
        const d = t - c;
        if (d !== 0) { if (Math.abs(d) < 0.004) c = t; else { c += d * kf; moving = true; } cur[j] = c; }
        const b = Math.round(c * 255);
        if (bytes[j] !== b) { bytes[j] = b; dirty = true; }
      }
      if (dirty) { texture.needsUpdate = true; dirty = false; }
      animating = moving;
      return true;
    },
    dispose() { texture.dispose(); },
  };
}
