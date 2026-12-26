// Country layer: ID raster (GPU choropleth + CPU picking), distance-to-border field (inner glow / isolines),
// animated per-country data texture, colour-ramp LUT and screen-space anti-aliased border lines with two LODs
// (Natural Earth 1:110m far away / low tier, 1:50m up close on medium+).
import { DataTexture, RedFormat, RGBAFormat, UnsignedByteType, NearestFilter, LinearFilter, ClampToEdgeWrapping,
  RepeatWrapping, SRGBColorSpace, InstancedBufferGeometry, InstancedBufferAttribute, BufferAttribute, Mesh,
  ShaderMaterial, Vector2, NormalBlending, Color } from '../../vendor/three.bundle.js';
import { latLonToVec3 } from './geo.js';
import { LAYERS, LAYER_INDEX, bakeRamps } from './ramps.js';
import { fillPolys, makeScratch, dilate, distanceField, nearestId } from './raster.js';
import { createDataTable, FLAG_ROW } from './datatable.js';

const _v = { x: 0, y: 0, z: 0, set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; } };
const WORLD = { lon0: -180, lon1: 180, latTop: 90, latBottom: -90 };

function buildBorderSegments(countries, cidOf) {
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
    const cid = cidOf(countries[k], k);
    for (const poly of countries[k].polys) for (const ring of poly) {
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i], b = ring[(i + 1) % ring.length];
        if (a[0] === b[0] && a[1] === b[1]) continue;
        if (Math.abs(a[0]) >= 179.99 && Math.abs(b[0]) >= 179.99) continue;    // artificial antimeridian cut
        if (a[1] <= -89.9 && b[1] <= -89.9) continue;
        emit(a[0], a[1], b[0], b[1], cid);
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
uniform float uPx, uTime, uZoom, uLod;
varying vec2 vLine; varying float vLen; varying float vHalf; varying float vVis; varying float vFlag;
void main(){
  float visA = dot(aA, cameraPosition) - 1.0, visB = dot(aB, cameraPosition) - 1.0;
  if (uLod < 0.004 || max(visA, visB) < -0.03) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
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
uniform float uTime, uZoom, uOpacity, uLod;
varying vec2 vLine; varying float vLen; varying float vHalf; varying float vVis; varying float vFlag;
void main(){
  float along = clamp(vLine.x, 0.0, vLen);
  float dist = length(vec2(vLine.x - along, vLine.y));
  float a = 1.0 - smoothstep(vHalf - 0.6, vHalf + 0.6, dist);
  float vis = smoothstep(0.0, 0.08, vVis);
  float pulse = 0.82 + 0.18 * sin(uTime * 3.2);
  float sel = smoothstep(0.75, 1.0, vFlag);
  vec3 col = mix(uColor * mix(0.75, 1.0, uZoom), uColorHot * (0.85 + 0.5 * sel * pulse), smoothstep(0.02, 0.6, vFlag));
  float alpha = a * vis * uLod * mix(mix(0.07, 0.26, uZoom) * uOpacity, 1.0, smoothstep(0.02, 0.5, vFlag));
  if (alpha < 0.004) discard;
  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function createCountries(worldJson, tier, places = []) {
  // places the world file lacks (city-states) are appended as regions of their own
  const countriesJson = [...worldJson, ...places.filter((p) => !worldJson.some((c) => c.id === p.id))];
  const ids = countriesJson.map(c => c.id);
  const table = createDataTable(ids);
  const indexOf = new Map(ids.map((id, i) => [id, i + 1]));
  const info = new Map();
  for (const c of countriesJson) {
    let minLat = 90, maxLat = -90, big = 0, bLon0 = c.lon, bLon1 = c.lon;
    for (const poly of c.polys) {          // bbox of the largest polygon (by vertex count) → sensible framing
      const ring = poly[0];
      if (ring.length > big) {
        big = ring.length; minLat = 90; maxLat = -90; bLon0 = 180; bLon1 = -180;
        for (const p of ring) { if (p[1] < minLat) minLat = p[1]; if (p[1] > maxLat) maxLat = p[1]; if (p[0] < bLon0) bLon0 = p[0]; if (p[0] > bLon1) bLon1 = p[0]; }
      }
    }
    const span = Math.max(maxLat - minLat, (bLon1 - bLon0) * Math.cos(c.lat * Math.PI / 180));
    info.set(c.id, { id: c.id, lat: c.lat, lon: c.lon, span: Math.max(1, Math.min(120, span)) });
  }

  // --- id map + distance field ---
  let idWidth = 0, idHeight = 0, idData = null, hiJson = null, hiRes = false, pickRadius = 0;
  const mkTex = (filter, wrap) => {
    const t = new DataTexture(new Uint8Array(4), 2, 2, RedFormat, UnsignedByteType);
    t.minFilter = t.magFilter = filter; t.wrapS = wrap; t.wrapT = ClampToEdgeWrapping;
    t.generateMipmaps = false; t.unpackAlignment = 1; t.needsUpdate = true;
    return t;
  };
  const idTexture = mkTex(NearestFilter, RepeatWrapping);
  const distTexture = mkTex(LinearFilter, RepeatWrapping);
  const distSize = new Vector2(2, 2);
  const buildIds = (W, useHi) => {
    idWidth = W; idHeight = W >> 1; hiRes = !!(useHi && hiJson);
    idData = new Uint8Array(idWidth * idHeight);
    const scratch = makeScratch();
    if (hiRes) {
      for (const c of hiJson) { const k = indexOf.get(c.id) || 0; if (k) fillPolys(idData, idWidth, idHeight, c.polys, k, WORLD, scratch); }
      pickRadius = Math.max(3, Math.round(idWidth / 4096 * 5));
    } else {
      for (let k = 0; k < countriesJson.length; k++) fillPolys(idData, idWidth, idHeight, countriesJson[k].polys, k + 1, WORLD, scratch);
      dilate(idData, idWidth, idHeight, Math.max(2, Math.round(idWidth / 4096 * 7)));
      pickRadius = 0;
    }
    idTexture.dispose();                              // storage is immutable: force re-allocation on size change
    idTexture.image = { data: idData, width: idWidth, height: idHeight };
    idTexture.needsUpdate = true;
    if (hiRes) {
      const df = distanceField(idData, idWidth, idHeight, Math.max(1, Math.round(idWidth / 4096)));
      distTexture.dispose();
      distTexture.image = df; distTexture.needsUpdate = true;
      distSize.set(df.width, df.height);
    }
  };
  buildIds(tier.idWidth, false);

  const rampBytes = bakeRamps(new Uint8Array(256 * 8 * 4));
  const rampTexture = new DataTexture(rampBytes, 256, 8, RGBAFormat, UnsignedByteType);
  rampTexture.colorSpace = SRGBColorSpace;
  rampTexture.minFilter = rampTexture.magFilter = LinearFilter;
  rampTexture.wrapS = rampTexture.wrapT = ClampToEdgeWrapping;
  rampTexture.generateMipmaps = false; rampTexture.needsUpdate = true;

  // --- borders (two LODs sharing uniforms except uLod) ---
  const shared = {
    uData: { value: table.texture }, uRes: { value: new Vector2(1, 1) }, uPx: { value: 1 }, uTime: { value: 0 },
    uZoom: { value: 0 }, uOpacity: { value: 1 },
    uColor: { value: new Color(0x9cc4d8) }, uColorHot: { value: new Color(0xbff2ff) },
  };
  const mkBorders = (seg, order) => {
    const geo = new InstancedBufferGeometry();
    geo.setAttribute('position', new BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 0, 1, 0, 1, 1, 0]), 3));
    geo.setIndex([0, 1, 2, 2, 1, 3]);
    geo.setAttribute('aA', new InstancedBufferAttribute(seg.A, 3));
    geo.setAttribute('aB', new InstancedBufferAttribute(seg.B, 3));
    geo.setAttribute('aCid', new InstancedBufferAttribute(seg.C, 1));
    geo.instanceCount = seg.C.length;
    const mat = new ShaderMaterial({
      uniforms: { ...shared, uLod: { value: 1 } }, vertexShader: borderVert, fragmentShader: borderFrag,
      transparent: true, depthTest: false, depthWrite: false, blending: NormalBlending,
    });
    const mesh = new Mesh(geo, mat);
    mesh.frustumCulled = false; mesh.renderOrder = order; mesh.matrixAutoUpdate = false;
    return mesh;
  };
  const borders = mkBorders(buildBorderSegments(countriesJson, (c, k) => k + 1), 5);
  let bordersHi = null;

  const api = {
    ids, idTexture, distTexture, distSize, dataTexture: table.texture, rampTexture, borders, shared,
    get bordersHi() { return bordersHi; },
    get hiRes() { return hiRes; },
    get hasHi() { return !!hiJson; },
    get idWidth() { return idWidth; }, get idHeight() { return idHeight; },
    /** Supplies the 1:50m dataset (medium+ tiers). Returns the new border mesh to add to the scene. */
    setHiData(json) {
      if (hiJson || !Array.isArray(json)) return null;
      hiJson = json;
      bordersHi = mkBorders(buildBorderSegments(json, (c) => indexOf.get(c.id) || 0), 5);
      return bordersHi;
    },
    rebuildIds(W, useHi) { const hi = !!(useHi && hiJson); if (W !== idWidth || hi !== hiRes) buildIds(W, hi); },
    indexOf: (id) => indexOf.get(id) || 0,
    info: (id) => info.get(id) || null,
    /** Country id at lat/lon or null (coasts get a few texels of tolerance). */
    pick(lat, lon) {
      let x = Math.floor((lon + 180) / 360 * idWidth) % idWidth; if (x < 0) x += idWidth;
      const y = Math.min(idHeight - 1, Math.max(0, Math.floor((90 - lat) / 180 * idHeight)));
      let k = idData[y * idWidth + x];
      if (!k && pickRadius) k = nearestId(idData, idWidth, idHeight, x, y, pickRadius);
      return k ? ids[k - 1] : null;
    },
    setValues: (layer, values) => table.setValues(layer, values),
    setAux: (name, values) => table.setAux(name, values),
    auxActive: (name) => table.auxActive(name),
    setSelected: (id) => table.setSelected(id),
    setHighlighted: (list) => table.setHighlighted(list),
    setHover: (id) => table.setHover(id),
    setPalette(p) { bakeRamps(rampBytes, p); rampTexture.needsUpdate = true; },
    update(dt, time, res, px, zoom, camDist) {
      shared.uTime.value = time; shared.uRes.value.copy(res); shared.uPx.value = px; shared.uZoom.value = zoom;
      // LOD crossfade: coarse set far away, detailed set up close
      let hi = 0;
      if (bordersHi && hiRes) { const t = Math.min(1, Math.max(0, (2.9 - camDist) / 0.7)); hi = t * t * (3 - 2 * t); }
      borders.material.uniforms.uLod.value = 1 - hi; borders.visible = hi < 0.996;
      if (bordersHi) { bordersHi.material.uniforms.uLod.value = hi; bordersHi.visible = hi > 0.004; }
      table.update(dt);
    },
    dispose() {
      idTexture.dispose(); distTexture.dispose(); table.dispose(); rampTexture.dispose();
      borders.geometry.dispose(); borders.material.dispose();
      if (bordersHi) { bordersHi.geometry.dispose(); bordersHi.material.dispose(); }
    },
  };
  return api;
}
export { LAYERS, LAYER_INDEX };
