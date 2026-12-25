// Country layer: ID raster (for GPU choropleth + CPU picking), per-country data texture, colour-ramp LUT and
// screen-space anti-aliased border lines.
import { DataTexture, RedFormat, RGBAFormat, UnsignedByteType, NearestFilter, LinearFilter, ClampToEdgeWrapping,
  RepeatWrapping, SRGBColorSpace, InstancedBufferGeometry, InstancedBufferAttribute, BufferAttribute, Mesh,
  ShaderMaterial, Vector2, NormalBlending, Color } from '../../vendor/three.bundle.js';
import { latLonToVec3, damp } from './geo.js';
import { LAYERS, LAYER_INDEX, bakeRamps } from './ramps.js';

const FLAG_ROW = 7;
const _v = { x: 0, y: 0, z: 0, set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; } };

/** Scanline (even-odd) rasterisation of every country into a W×H Uint8 id map; row 0 = north. */
function rasterize(countries, W, H) {
  const ids = new Uint8Array(W * H);
  const sx = W / 360, sy = H / 180;
  let ex0 = new Float32Array(4096), ey0 = new Float32Array(4096), ex1 = new Float32Array(4096), ey1 = new Float32Array(4096);
  const xs = new Float64Array(512);
  for (let k = 0; k < countries.length; k++) {
    const id = k + 1;
    for (const poly of countries[k].polys) {
      let n = 0, ymin = Infinity, ymax = -Infinity;
      for (const ring of poly) {
        const need = n + ring.length;
        if (need > ex0.length) {
          const grow = (a) => { const b = new Float32Array(need * 2); b.set(a); return b; };
          ex0 = grow(ex0); ey0 = grow(ey0); ex1 = grow(ex1); ey1 = grow(ey1);
        }
        for (let i = 0; i < ring.length; i++) {
          const a = ring[i], b = ring[(i + 1) % ring.length];
          const ay = (90 - a[1]) * sy, by = (90 - b[1]) * sy;
          if (ay === by) continue;
          ex0[n] = (a[0] + 180) * sx; ey0[n] = ay; ex1[n] = (b[0] + 180) * sx; ey1[n] = by; n++;
          if (ay < ymin) ymin = ay; if (by < ymin) ymin = by; if (ay > ymax) ymax = ay; if (by > ymax) ymax = by;
        }
      }
      let filled = 0;
      const r0 = Math.max(0, Math.floor(ymin)), r1 = Math.min(H - 1, Math.ceil(ymax));
      for (let py = r0; py <= r1; py++) {
        const yc = py + 0.5;
        let m = 0;
        for (let e = 0; e < n; e++) {
          const y0 = ey0[e], y1 = ey1[e];
          if ((y0 <= yc && y1 > yc) || (y1 <= yc && y0 > yc)) {
            if (m < xs.length) xs[m++] = ex0[e] + (yc - y0) / (y1 - y0) * (ex1[e] - ex0[e]);
          }
        }
        for (let i = 1; i < m; i++) { const v = xs[i]; let j = i - 1; while (j >= 0 && xs[j] > v) { xs[j + 1] = xs[j]; j--; } xs[j + 1] = v; }
        const row = py * W;
        for (let i = 0; i + 1 < m; i += 2) {
          const xa = Math.max(0, Math.ceil(xs[i] - 0.5)), xb = Math.min(W, Math.ceil(xs[i + 1] - 0.5));
          for (let x = xa; x < xb; x++) ids[row + x] = id;
          filled += Math.max(0, xb - xa);
        }
      }
      if (!filled && poly[0] && poly[0][0]) {       // sub-pixel polygon: stamp one texel so it can be dilated/picked
        const p = poly[0][0];
        const x = Math.min(W - 1, Math.max(0, Math.floor((p[0] + 180) * sx))), y = Math.min(H - 1, Math.max(0, Math.floor((90 - p[1]) * sy)));
        if (!ids[y * W + x]) ids[y * W + x] = id;
      }
    }
  }
  return ids;
}

/** Multi-source BFS dilation of ids into empty texels (wraps in x) so coasts/tiny islands are fully covered. */
function dilate(ids, W, H, steps) {
  let frontier = new Int32Array(1 << 16), next = new Int32Array(1 << 16), fn = 0, nn = 0;
  const push = (i) => { if (nn === next.length) { const b = new Int32Array(nn * 2); b.set(next); next = b; } next[nn++] = i; };
  for (let y = 0; y < H; y++) {
    const row = y * W;
    for (let x = 0; x < W; x++) {
      const i = row + x;
      if (!ids[i]) continue;
      const l = row + (x === 0 ? W - 1 : x - 1), r = row + (x === W - 1 ? 0 : x + 1);
      if (!ids[l] || !ids[r] || (y > 0 && !ids[i - W]) || (y < H - 1 && !ids[i + W])) push(i);
    }
  }
  for (let s = 0; s < steps; s++) {
    const t = frontier; frontier = next; next = t; fn = nn; nn = 0;
    for (let f = 0; f < fn; f++) {
      const i = frontier[f], id = ids[i], x = i % W, y = (i - x) / W, row = i - x;
      const l = row + (x === 0 ? W - 1 : x - 1), r = row + (x === W - 1 ? 0 : x + 1);
      if (!ids[l]) { ids[l] = id; push(l); }
      if (!ids[r]) { ids[r] = id; push(r); }
      if (y > 0 && !ids[i - W]) { ids[i - W] = id; push(i - W); }
      if (y < H - 1 && !ids[i + W]) { ids[i + W] = id; push(i + W); }
    }
  }
}

function buildBorderSegments(countries) {
  const A = [], B = [], C = [];
  const pa = { x: 0, y: 0, z: 0 };
  const emit = (lon0, lat0, lon1, lat1, cid) => {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(lon1 - lon0), Math.abs(lat1 - lat0)) / 2.5));
    for (let i = 0; i < n; i++) {
      const t0 = i / n, t1 = (i + 1) / n;
      latLonToVec3(lat0 + (lat1 - lat0) * t0, lon0 + (lon1 - lon0) * t0, 1, _v); pa.x = _v.x; pa.y = _v.y; pa.z = _v.z;
      latLonToVec3(lat0 + (lat1 - lat0) * t1, lon0 + (lon1 - lon0) * t1, 1, _v);
      A.push(pa.x, pa.y, pa.z); B.push(_v.x, _v.y, _v.z); C.push(cid);
    }
  };
  for (let k = 0; k < countries.length; k++) {
    for (const poly of countries[k].polys) for (const ring of poly) {
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i], b = ring[(i + 1) % ring.length];
        if (a[0] === b[0] && a[1] === b[1]) continue;
        if (Math.abs(a[0]) >= 179.99 && Math.abs(b[0]) >= 179.99) continue;    // artificial antimeridian cut
        if (a[1] <= -89.9 && b[1] <= -89.9) continue;
        emit(a[0], a[1], b[0], b[1], k + 1);
      }
    }
  }
  return { A: new Float32Array(A), B: new Float32Array(B), C: new Float32Array(C) };
}

const borderVert = /* glsl */`
precision highp float;
precision highp int;
attribute vec3 aA; attribute vec3 aB; attribute float aCid;
uniform sampler2D uData;
uniform vec2 uRes;
uniform float uPx, uTime, uZoom;
varying vec2 vLine; varying float vLen; varying float vHalf; varying float vVis; varying float vFlag;
void main(){
  float visA = dot(aA, cameraPosition) - 1.0, visB = dot(aB, cameraPosition) - 1.0;
  if (max(visA, visB) < -0.03) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  float flag = texelFetch(uData, ivec2(int(aCid + 0.5), ${FLAG_ROW}), 0).r;
  mat4 vp = projectionMatrix * viewMatrix;
  vec4 ca = vp * vec4(aA * 1.0012, 1.0), cb = vp * vec4(aB * 1.0012, 1.0);
  if (ca.w < 1e-4 || cb.w < 1e-4) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vec2 sa = ca.xy / ca.w * 0.5 * uRes, sb = cb.xy / cb.w * 0.5 * uRes;
  vec2 d = sb - sa; float len = length(d);
  d = len > 1e-4 ? d / len : vec2(1.0, 0.0);
  vec2 n = vec2(-d.y, d.x);
  float halfW = mix(mix(0.42, 0.7, uZoom), 1.4, smoothstep(0.1, 0.9, flag)) * uPx;
  float ext = halfW + 1.0;
  float capExt = ext * smoothstep(0.1, 0.9, flag);
  float side = position.x * 2.0 - 1.0;
  vec2 s = mix(sa, sb, position.x) + d * side * capExt + n * position.y * ext;
  vec4 c = mix(ca, cb, position.x);
  gl_Position = vec4(s / (0.5 * uRes) * c.w, c.z, c.w);
  vLine = vec2(position.x * len + side * capExt, position.y * ext);
  vLen = len; vHalf = halfW; vFlag = flag;
  vVis = mix(visA, visB, position.x);
}`;
const borderFrag = /* glsl */`
precision highp float;
uniform vec3 uColor, uColorHot;
uniform float uTime, uZoom, uOpacity;
varying vec2 vLine; varying float vLen; varying float vHalf; varying float vVis; varying float vFlag;
void main(){
  float along = clamp(vLine.x, 0.0, vLen);
  float dist = length(vec2(vLine.x - along, vLine.y));
  float a = 1.0 - smoothstep(vHalf - 0.6, vHalf + 0.6, dist);
  float vis = smoothstep(0.0, 0.08, vVis);
  float pulse = 0.82 + 0.18 * sin(uTime * 3.2);
  float sel = smoothstep(0.75, 1.0, vFlag);
  vec3 col = mix(uColor * mix(0.75, 1.0, uZoom), uColorHot * (0.85 + 0.5 * sel * pulse), smoothstep(0.02, 0.6, vFlag));
  float alpha = a * vis * mix(mix(0.2, 0.42, uZoom) * uOpacity, 1.0, smoothstep(0.02, 0.5, vFlag));
  if (alpha < 0.004) discard;
  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function createCountries(countriesJson, tier) {
  if (countriesJson.length > 255) throw new Error('render: at most 255 countries supported');
  const ids = countriesJson.map(c => c.id);
  const indexOf = new Map(ids.map((id, i) => [id, i + 1]));
  const info = new Map();
  for (const c of countriesJson) {
    let minLat = 90, maxLat = -90, n = 0, big = 0, bLon0 = c.lon, bLon1 = c.lon;
    for (const poly of c.polys) {          // bbox of the largest polygon (by vertex count) → sensible framing
      const ring = poly[0];
      if (ring.length > big) {
        big = ring.length; minLat = 90; maxLat = -90; bLon0 = 180; bLon1 = -180;
        for (const p of ring) { if (p[1] < minLat) minLat = p[1]; if (p[1] > maxLat) maxLat = p[1]; if (p[0] < bLon0) bLon0 = p[0]; if (p[0] > bLon1) bLon1 = p[0]; }
      }
      n += ring.length;
    }
    const span = Math.max(maxLat - minLat, (bLon1 - bLon0) * Math.cos(c.lat * Math.PI / 180));
    info.set(c.id, { id: c.id, lat: c.lat, lon: c.lon, span: Math.max(1, Math.min(120, span)) });
  }

  let idWidth = 0, idHeight = 0, idData = null;
  const idTexture = new DataTexture(new Uint8Array(4), 2, 2, RedFormat, UnsignedByteType);
  const buildIds = (W) => {
    idWidth = W; idHeight = W >> 1;
    idData = rasterize(countriesJson, idWidth, idHeight);
    dilate(idData, idWidth, idHeight, Math.max(2, Math.round(idWidth / 4096 * 7)));
    idTexture.dispose();                              // storage is immutable: force re-allocation on size change
    idTexture.image = { data: idData, width: idWidth, height: idHeight };
    idTexture.needsUpdate = true;
  };
  idTexture.minFilter = idTexture.magFilter = NearestFilter;
  idTexture.wrapS = RepeatWrapping; idTexture.wrapT = ClampToEdgeWrapping;
  idTexture.generateMipmaps = false; idTexture.unpackAlignment = 1;
  buildIds(tier.idWidth);

  // data: 256 × 8, R8. rows 0..6 = layer values (0 = no data, 1..255 = value), row 7 = selection flags.
  const cur = new Float32Array(256 * 8), tgt = new Float32Array(256 * 8), has = new Uint8Array(256 * 8);
  const bytes = new Uint8Array(256 * 8);
  const dataTexture = new DataTexture(bytes, 256, 8, RedFormat, UnsignedByteType);
  dataTexture.minFilter = dataTexture.magFilter = NearestFilter;
  dataTexture.generateMipmaps = false; dataTexture.unpackAlignment = 1; dataTexture.needsUpdate = true;

  const rampBytes = bakeRamps(new Uint8Array(256 * 8 * 4));
  const rampTexture = new DataTexture(rampBytes, 256, 8, RGBAFormat, UnsignedByteType);
  rampTexture.colorSpace = SRGBColorSpace;
  rampTexture.minFilter = rampTexture.magFilter = LinearFilter;
  rampTexture.wrapS = rampTexture.wrapT = ClampToEdgeWrapping;
  rampTexture.generateMipmaps = false; rampTexture.needsUpdate = true;

  // --- borders ---
  const seg = buildBorderSegments(countriesJson);
  const geo = new InstancedBufferGeometry();
  geo.setAttribute('position', new BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 0, 1, 0, 1, 1, 0]), 3));
  geo.setIndex([0, 1, 2, 2, 1, 3]);
  geo.setAttribute('aA', new InstancedBufferAttribute(seg.A, 3));
  geo.setAttribute('aB', new InstancedBufferAttribute(seg.B, 3));
  geo.setAttribute('aCid', new InstancedBufferAttribute(seg.C, 1));
  geo.instanceCount = seg.C.length;
  const borderMat = new ShaderMaterial({
    uniforms: {
      uData: { value: dataTexture }, uRes: { value: new Vector2(1, 1) }, uPx: { value: 1 }, uTime: { value: 0 },
      uZoom: { value: 0 }, uOpacity: { value: 1 },
      uColor: { value: new Color(0x4fd8ff) }, uColorHot: { value: new Color(0xbff2ff) },
    },
    vertexShader: borderVert, fragmentShader: borderFrag,
    transparent: true, depthTest: false, depthWrite: false, blending: NormalBlending,
  });
  const borders = new Mesh(geo, borderMat);
  borders.frustumCulled = false; borders.renderOrder = 5; borders.matrixAutoUpdate = false;

  let selected = 0, hover = 0, dirty = true, animating = true;
  const highlighted = new Set();
  const flagTarget = (i) => (i === selected ? 1 : highlighted.has(i) ? 0.62 : i === hover ? 0.34 : 0);

  const api = {
    ids, idTexture, dataTexture, rampTexture, borders, borderMat,
    get idWidth() { return idWidth; }, get idHeight() { return idHeight; },
    rebuildIds(W) { if (W !== idWidth) buildIds(W); },
    indexOf: (id) => indexOf.get(id) || 0,
    info: (id) => info.get(id) || null,
    /** Country id at lat/lon or null. */
    pick(lat, lon) {
      let x = Math.floor((lon + 180) / 360 * idWidth) % idWidth; if (x < 0) x += idWidth;
      const y = Math.min(idHeight - 1, Math.max(0, Math.floor((90 - lat) / 180 * idHeight)));
      const k = idData[y * idWidth + x];
      return k ? ids[k - 1] : null;
    },
    setValues(layer, values) {
      const li = LAYER_INDEX[layer];
      if (li === undefined || !values || typeof values !== 'object') return false;
      const o = li * 256;
      for (let i = 1; i <= ids.length; i++) {
        const v = values[ids[i - 1]];
        if (typeof v === 'number' && v === v) { tgt[o + i] = v < 0 ? 0 : v > 1 ? 1 : v; if (!has[o + i]) { has[o + i] = 1; cur[o + i] = layer === 'trust' ? tgt[o + i] : 0; } }
        else { has[o + i] = 0; tgt[o + i] = 0; cur[o + i] = 0; }
      }
      animating = true;
      return true;
    },
    setSelected(id) { selected = indexOf.get(id) || 0; animating = true; },
    setHighlighted(list) { highlighted.clear(); if (Array.isArray(list)) for (const id of list) { const i = indexOf.get(id); if (i) highlighted.add(i); } animating = true; },
    setHover(id) { const h = indexOf.get(id) || 0; if (h !== hover) { hover = h; animating = true; } },
    setPalette(p) { bakeRamps(rampBytes, p); rampTexture.needsUpdate = true; },
    update(dt, time, res, px, zoom) {
      const u = borderMat.uniforms;
      u.uTime.value = time; u.uRes.value.copy(res); u.uPx.value = px; u.uZoom.value = zoom;
      if (!animating && !dirty) return;
      const k = damp(3.2, dt), kf = damp(9, dt);
      let moving = false;
      for (let li = 0; li < 7; li++) {
        const o = li * 256;
        for (let i = 1; i <= ids.length; i++) {
          const j = o + i;
          let c = cur[j];
          const d = tgt[j] - c;
          if (d !== 0) { if (Math.abs(d) < 0.002) c = tgt[j]; else { c += d * k; moving = true; } cur[j] = c; }
          const b = has[j] ? 1 + Math.round(c * 254) : 0;
          if (bytes[j] !== b) { bytes[j] = b; dirty = true; }
        }
      }
      const fo = FLAG_ROW * 256;
      for (let i = 1; i <= ids.length; i++) {
        const j = fo + i, t = flagTarget(i);
        let c = cur[j];
        const d = t - c;
        if (d !== 0) { if (Math.abs(d) < 0.004) c = t; else { c += d * kf; moving = true; } cur[j] = c; }
        const b = Math.round(c * 255);
        if (bytes[j] !== b) { bytes[j] = b; dirty = true; }
      }
      if (dirty) { dataTexture.needsUpdate = true; dirty = false; }
      animating = moving;
    },
    dispose() { idTexture.dispose(); dataTexture.dispose(); rampTexture.dispose(); geo.dispose(); borderMat.dispose(); },
  };
  return api;
}
export { LAYERS, LAYER_INDEX };
