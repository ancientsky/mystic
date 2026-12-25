// Asset loading with weighted progress. Same-origin fetch only (CSP: connect-src 'self', img-src 'self' blob:).
import { Texture, CanvasTexture, SRGBColorSpace, NoColorSpace, RepeatWrapping, ClampToEdgeWrapping,
  LinearMipmapLinearFilter, LinearFilter, RedFormat } from '../../vendor/three.bundle.js';

async function fetchBlob(url, signal) {
  const res = await fetch(url, { signal, credentials: 'same-origin' });
  if (!res.ok) throw new Error(`render: failed to load ${url} (${res.status})`);
  return res.blob();
}

/** Loads an image (optionally downscaled to maxWidth) and returns an HTMLImageElement or canvas. */
export async function loadImage(url, maxWidth = 0, signal) {
  const blob = await fetchBlob(url, signal);
  const objUrl = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = objUrl;
    if (img.decode) await img.decode();
    else await new Promise((ok, bad) => { img.onload = ok; img.onerror = () => bad(new Error('render: image decode failed ' + url)); });
    if (maxWidth && img.naturalWidth > maxWidth) {
      const s = maxWidth / img.naturalWidth;
      const c = document.createElement('canvas');
      c.width = maxWidth; c.height = Math.max(1, Math.round(img.naturalHeight * s));
      const g = c.getContext('2d');
      g.imageSmoothingQuality = 'high';
      g.drawImage(img, 0, 0, c.width, c.height);
      return c;
    }
    return img;
  } finally { URL.revokeObjectURL(objUrl); }
}

export function makeTexture(image, { srgb = false, repeatX = true, aniso = 1, mipmaps = true, red = false } = {}) {
  const tex = image instanceof HTMLCanvasElement ? new CanvasTexture(image) : new Texture(image);
  tex.colorSpace = srgb ? SRGBColorSpace : NoColorSpace;
  if (red) tex.format = RedFormat;                 // single-channel maps upload as R8: a quarter of the GPU memory
  tex.wrapS = repeatX ? RepeatWrapping : ClampToEdgeWrapping;
  tex.wrapT = ClampToEdgeWrapping;
  tex.generateMipmaps = mipmaps;
  tex.minFilter = mipmaps ? LinearMipmapLinearFilter : LinearFilter;
  tex.magFilter = LinearFilter;
  tex.anisotropy = aniso;
  tex.needsUpdate = true;
  return tex;
}

export async function loadJSON(url, signal) {
  const res = await fetch(url, { signal, credentials: 'same-origin' });
  if (!res.ok) throw new Error(`render: failed to load ${url} (${res.status})`);
  return res.json();
}

/** Weighted progress aggregator → onProgress(0..1, labelKey). */
export function createProgress(onProgress) {
  let total = 0, done = 0, last = -1;
  const report = (label) => {
    if (!onProgress) return;
    const p = total > 0 ? Math.min(1, done / total) : 0;
    if (p === last && !label) return;
    last = p;
    try { onProgress(p, label); } catch { /* listener errors must not break loading */ }
  };
  return {
    add(weight) { total += weight; },
    async track(promise, weight, label) { const v = await promise; done += weight; report(label); return v; },
    step(weight, label) { done += weight; report(label); },
    label(label) { report(label); },
  };
}
