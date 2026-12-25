// Geometry + raster builders for the Taiwan theatre table. The table is a local tangent-plane map:
//   x = (lon − lon0)·cos(lat0)·K (east), z = −(lat − lat0)·K (north is −z), y = up. 1 table unit = 2° of latitude.
// Offshore counties (Kinmen, Lienchiang/Matsu, Penghu) sit at their true positions; the Fujian coast is drawn as
// non-interactive context so they do not float in a void.
import { BufferGeometry, BufferAttribute, InstancedBufferGeometry, InstancedBufferAttribute, DataTexture, RedFormat, RGFormat,
  UnsignedByteType, NearestFilter, LinearFilter, ClampToEdgeWrapping, HalfFloatType, DataUtils } from '../../vendor/three.bundle.js';
import { triangulate, signedArea } from './triangulate.js';
import { fillPolys, makeScratch, distanceField } from './raster.js';

const D2R = Math.PI / 180;
export const TW = {
  lat0: 23.9, lon0: 120.3, K: 0.5, cos0: Math.cos(23.9 * D2R),
  view: { lon0: 117.7, lon1: 122.7, latTop: 26.7, latBottom: 21.4 },
  kmPerUnit: 111.32 / 0.5,
  CONTEXT_ID: 255,
};
export const tx = (lon) => (lon - TW.lon0) * TW.cos0 * TW.K;
export const tz = (lat) => -(lat - TW.lat0) * TW.K;
export function project(lat, lon, out, y = 0) { return out.set(tx(lon), y, tz(lat)); }
export function unproject(x, z, out) { out.lat = TW.lat0 - z / TW.K; out.lon = TW.lon0 + x / (TW.cos0 * TW.K); return out; }
/** Table-space rectangle covered by the id / distance / relief textures. */
export const RECT = { x0: tx(TW.view.lon0), z0: tz(TW.view.latTop), w: tx(TW.view.lon1) - tx(TW.view.lon0), d: tz(TW.view.latBottom) - tz(TW.view.latTop) };

const r8 = (data, w, h, linear) => {
  const t = new DataTexture(data, w, h, RedFormat, UnsignedByteType);
  t.minFilter = t.magFilter = linear ? LinearFilter : NearestFilter;
  t.wrapS = t.wrapT = ClampToEdgeWrapping; t.generateMipmaps = false; t.unpackAlignment = 1; t.needsUpdate = true;
  return t;
};

/**
 * Height damping for islets (0..255): a full-height prism on a 1 km² rock reads as a needle, so small polygons
 * rise proportionally less. The same factor is baked into the id texture (G) so overlays ride the right height.
 */
export function isletByte(poly) {
  const area = Math.abs(signedArea(poly[0].map(p => [tx(p[0]), -tz(p[1])])));
  return Math.round(255 * Math.max(0.1, Math.min(1, Math.sqrt(area / 0.0035))));
}

/** County-ID raster (1..N = county index, 255 = context land, 0 = sea) + fine and coarse distance fields. */
export function buildRaster(counties, contextPolys, H) {
  const W = Math.round(H * RECT.w / RECT.d);
  const ids = new Uint8Array(W * H), scratch = makeScratch();
  if (contextPolys) fillPolys(ids, W, H, contextPolys, TW.CONTEXT_ID, TW.view, scratch);
  const scale = new Uint8Array(W * H);
  counties.forEach((c, i) => {
    fillPolys(ids, W, H, c.polys, i + 1, TW.view, scratch);
    for (const poly of c.polys) fillPolys(scale, W, H, [poly], isletByte(poly), TW.view, scratch);
  });
  const rg = new Uint8Array(W * H * 2);
  for (let i = 0; i < W * H; i++) { rg[i * 2] = ids[i]; rg[i * 2 + 1] = ids[i] && ids[i] !== TW.CONTEXT_ID ? (scale[i] || 255) : 0; }
  const idTexture = new DataTexture(rg, W, H, RGFormat, UnsignedByteType);
  idTexture.minFilter = idTexture.magFilter = NearestFilter; idTexture.generateMipmaps = false; idTexture.unpackAlignment = 1; idTexture.needsUpdate = true;
  const fine = distanceField(ids, W, H, 1, false);
  const coarse = distanceField(ids, W, H, Math.max(2, Math.round(H / 512)), false);
  return {
    ids, scale, W, H, idTexture, dist: fine,
    distTexture: r8(fine.data, fine.width, fine.height, true),
    farTexture: r8(coarse.data, coarse.width, coarse.height, true),
  };
}

// ---- relief: a stylised height field of Taiwan's ranges (ridge polylines + ridged noise) ----
const RANGES = [ // [weight, sigma°, [lat, lon]…]
  [1.0, 0.17, [24.62, 121.52], [24.38, 121.32], [24.1, 121.26], [23.8, 121.12], [23.47, 120.96], [23.1, 120.9], [22.75, 120.8], [22.35, 120.78], [22.1, 120.8]],   // Central Range (Yushan at 23.47N)
  [0.82, 0.13, [24.95, 121.62], [24.6, 121.32], [24.38, 121.23], [24.2, 121.0]],                                                                                 // Xueshan Range
  [0.55, 0.1, [23.78, 120.84], [23.5, 120.8], [23.25, 120.72]],                                                                                                  // Alishan
  [0.32, 0.055, [23.95, 121.57], [23.5, 121.42], [23.0, 121.22]],                                                                                                // Coastal Range
  [0.22, 0.06, [25.17, 121.55], [25.14, 121.6]],                                                                                                                 // Datun volcanoes
];
function segDist2(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy;
  const t = l ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)) : 0;
  const x = ax + dx * t - px, y = ay + dy * t - py;
  return x * x + y * y;
}
const hash2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function vnoise(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy), b = hash2(ix + 1, iy), c = hash2(ix, iy + 1), d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}
export const DEM_MAX_M = 3952;          // Yushan: relief value 1.0
/** Relief object shared by shaders (R16F, linear) and CPU height queries: values 0..1 = 0..DEM_MAX_M metres. */
function packRelief(data, width, height, real) {
  const half = new Uint16Array(data.length);
  for (let i = 0; i < data.length; i++) half[i] = DataUtils.toHalfFloat(data[i]);
  const texture = new DataTexture(half, width, height, RedFormat, HalfFloatType);
  texture.minFilter = texture.magFilter = LinearFilter; texture.wrapS = texture.wrapT = ClampToEdgeWrapping;
  texture.generateMipmaps = false; texture.unpackAlignment = 1; texture.needsUpdate = true;
  return { texture, data, width, height, real };
}
/**
 * Real terrain: `img` is the RGBA pixel data of assets/geo/taiwan-dem.png (equirect over TW.view, elevation in
 * metres × 16 stored big-endian in R,G). Sea and context land are flattened so only the counties rise.
 */
export function reliefFromDem(raster, img) {
  const { width: w, height: h, data: px } = img, data = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const ry = Math.min(raster.H - 1, Math.floor((y + 0.5) / h * raster.H)) * raster.W;
    for (let x = 0; x < w; x++) {
      const id = raster.ids[ry + Math.min(raster.W - 1, Math.floor((x + 0.5) / w * raster.W))];
      if (!id || id === TW.CONTEXT_ID) continue;
      const o = (y * w + x) * 4;
      data[y * w + x] = Math.min(1, (px[o] * 256 + px[o + 1]) / 16 / DEM_MAX_M);
    }
  }
  return packRelief(data, w, h, true);
}
/** Flat grids (x, 0, z) over lon/lat boxes: [[lon0, lon1, latS, latN, nx, nz], …] merged into one geometry. */
export function gridPatches(patches) {
  let nv = 0, ni = 0;
  for (const p of patches) { nv += (p[4] + 1) * (p[5] + 1); ni += p[4] * p[5] * 6; }
  const pos = new Float32Array(nv * 3), index = new Uint32Array(ni);
  let v = 0, k = 0;
  for (const [lon0, lon1, latS, latN, nx, nz] of patches) {
    const base = v;
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      pos[v * 3] = tx(lon0 + (lon1 - lon0) * i / nx); pos[v * 3 + 2] = tz(latN + (latS - latN) * j / nz); v++;
    }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const a = base + j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1;
      index[k++] = a; index[k++] = c; index[k++] = b; index[k++] = b; index[k++] = c; index[k++] = d;
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setIndex(new BufferAttribute(index, 1));
  return g;
}

/** Analytic stand-in (ridge lines + noise) used only when the DEM asset cannot be loaded. */
export function buildRelief(raster, w = 384) {
  const h = Math.round(w * RECT.d / RECT.w), data = new Float32Array(w * h);
  const v = TW.view;
  for (let y = 0; y < h; y++) {
    const lat = v.latTop - (y + 0.5) / h * (v.latTop - v.latBottom);
    if (lat < 21.8 || lat > 25.4) continue;
    for (let x = 0; x < w; x++) {
      const lon = v.lon0 + (x + 0.5) / w * (v.lon1 - v.lon0);
      if (lon < 119.9 || lon > 122.1) continue;
      const id = raster.ids[Math.min(raster.H - 1, Math.floor((y + 0.5) / h * raster.H)) * raster.W + Math.min(raster.W - 1, Math.floor((x + 0.5) / w * raster.W))];
      if (!id || id === TW.CONTEXT_ID) continue;
      const px = lon * TW.cos0, py = lat;
      let e = 0;
      for (const [wt, sg, ...pts] of RANGES) {
        let d2 = Infinity;
        for (let i = 0; i + 1 < pts.length; i++) d2 = Math.min(d2, segDist2(px, py, pts[i][1] * TW.cos0, pts[i][0], pts[i + 1][1] * TW.cos0, pts[i + 1][0]));
        e = Math.max(e, wt * Math.exp(-d2 / (2 * sg * sg)));
      }
      let n = 0, amp = 0.5, f = 9;
      for (let o = 0; o < 4; o++) { n += amp * (1 - Math.abs(2 * vnoise(lon * f, lat * f) - 1)); amp *= 0.5; f *= 2.1; }
      // relief settles onto the county plinth at every border and coast, so the terrain reads as bevelled blocks
      let edge = 1;
      if (raster.dist) {
        const dfx = Math.min(raster.dist.width - 1, Math.floor((x + 0.5) / w * raster.dist.width)), dfy = Math.min(raster.dist.height - 1, Math.floor((y + 0.5) / h * raster.dist.height));
        const t = Math.min(1, Math.max(0, (raster.dist.data[dfy * raster.dist.width + dfx] / 255 * 85 - 1.5) / 9));
        edge = t * t * (3 - 2 * t);
      }
      data[y * w + x] = edge * Math.min(1, e * (0.55 + 0.6 * n));
    }
  }
  return packRelief(data, w, h, false);
}

/** Extruded county prisms: position = (x, 0|1, z) where y is a "top" flag scaled by the animated height in the shader. */
export function buildPrisms(counties) {
  const pos = [], nrm = [], idA = [], index = [];
  let sc = 1;
  counties.forEach((c, ci) => {
    const id = ci + 1;
    for (const poly of c.polys) {
      const rings = poly.map(r => r.map(p => [tx(p[0]), -tz(p[1])]));          // (east, north)
      sc = isletByte(poly) / 255;
      const { vertices, indices } = triangulate(rings);
      const base = pos.length / 3;
      for (let i = 0; i < vertices.length; i += 2) { pos.push(vertices[i], 1, -vertices[i + 1]); nrm.push(0, 1, 0); idA.push(id, sc); }
      for (const k of indices) index.push(base + k);
      rings.forEach((ring, ri) => {
        const ccw = signedArea(ring) > 0, out = (ri === 0) === ccw ? 1 : -1;   // outward side of the wall
        for (let i = 0; i < ring.length; i++) {
          const a = ring[i], b = ring[(i + 1) % ring.length];
          const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
          if (l < 1e-7) continue;
          const nx = dy / l * out, nz = dx / l * out;                          // (east, north) normal (dy, −dx) → table (x, −z)
          const v0 = pos.length / 3;
          pos.push(a[0], 0, -a[1], b[0], 0, -b[1], a[0], 1, -a[1], b[0], 1, -b[1]);
          for (let k = 0; k < 4; k++) { nrm.push(nx, 0, nz); idA.push(id, sc); }
          index.push(v0, v0 + 1, v0 + 2, v0 + 2, v0 + 1, v0 + 3);
        }
      });
    }
  });
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('aN', new BufferAttribute(new Float32Array(nrm), 3));
  g.setAttribute('aId', new BufferAttribute(new Float32Array(idA), 2));
  g.setIndex(index);
  return g;
}

function lineGeo(A, B, C) {
  const g = new InstancedBufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 0, 1, 0, 1, 1, 0]), 3));
  g.setIndex([0, 1, 2, 2, 1, 3]);
  g.setAttribute('aA', new InstancedBufferAttribute(new Float32Array(A), 2));
  g.setAttribute('aB', new InstancedBufferAttribute(new Float32Array(B), 2));
  g.setAttribute('aC', new InstancedBufferAttribute(new Float32Array(C), 2));
  g.instanceCount = C.length / 2;
  return g;
}
/** County outlines as instanced screen-space line segments; aC = (county id, 0). */
export function buildBorderLines(counties) {
  const A = [], B = [], C = [];
  counties.forEach((c, ci) => {
    for (const poly of c.polys) {
      const sc = isletByte(poly) / 255;
      for (const ring of poly) for (let i = 0; i < ring.length; i++) {
        const a = ring[i], b = ring[(i + 1) % ring.length];
        if (a[0] === b[0] && a[1] === b[1]) continue;
        A.push(tx(a[0]), tz(a[1])); B.push(tx(b[0]), tz(b[1])); C.push(ci + 1, sc);
      }
    }
  });
  return lineGeo(A, B, C);
}
/** A rail line through [lat, lon] stations, finely subdivided so it can ride the county tops; aC = (t0, t1) along the line. */
export function buildRail(stations, stepUnits = 0.012) {
  const pts = stations.map(s => [tx(s[1]), tz(s[0])]);
  let total = 0; const lens = [];
  for (let i = 0; i + 1 < pts.length; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); lens.push(l); total += l; }
  const A = [], B = [], C = [];
  let run = 0;
  for (let i = 0; i + 1 < pts.length; i++) {
    const n = Math.max(1, Math.ceil(lens[i] / stepUnits));
    for (let k = 0; k < n; k++) {
      const t0 = k / n, t1 = (k + 1) / n;
      A.push(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t0, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t0);
      B.push(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t1, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t1);
      C.push((run + lens[i] * t0) / total, (run + lens[i] * t1) / total);
    }
    run += lens[i];
  }
  return lineGeo(A, B, C);
}
/** Clips nothing, just keeps the polygons of the context country that touch the table view. */
export function contextPolysFor(entry) {
  if (!entry) return null;
  const v = TW.view, out = [];
  for (const poly of entry.polys) {
    let hit = false;
    for (const p of poly[0]) if (p[0] > v.lon0 - 1 && p[0] < v.lon1 + 1 && p[1] > v.latBottom - 1 && p[1] < v.latTop + 1) { hit = true; break; }
    if (hit) out.push(poly);
  }
  return out.length ? out : null;
}
