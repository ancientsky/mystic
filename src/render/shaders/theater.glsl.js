// GLSL for the Taiwan theatre: extruded county prisms, the glass table / sea, county outlines + rail, haze, backdrop.
import { SURFACE } from './surface.glsl.js';

// A suggestion of the operations room around the table: a defocused monitor wall, ceiling slots, a dark floor.
const ROOM = /* glsl */`
float rh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec3 roomColor(vec3 d, float t){
  float el = asin(clamp(d.y, -1.0, 1.0)), az = atan(d.z, d.x);
  float e = abs(el);
  vec3 col = vec3(0.003, 0.005, 0.009) + vec3(0.010, 0.024, 0.036) * exp(-e * 6.0);
  float band = smoothstep(0.035, 0.08, e) * (1.0 - smoothstep(0.3, 0.42, e));
  vec2 g = vec2(az * 5.4113, e * 8.5);                              // 34 columns around the room, two or three tiers
  vec2 id = floor(g), f = fract(g) - 0.5;
  float h = rh(id), h2 = rh(id + 17.3);
  float box = smoothstep(0.5, 0.16, abs(f.x)) * smoothstep(0.5, 0.2, abs(f.y));   // soft edges: far out of focus
  vec3 sc = mix(vec3(0.1, 0.32, 0.5), vec3(0.5, 0.3, 0.1), step(0.87, h2));
  sc = mix(sc, vec3(0.34, 0.44, 0.54), step(h2, 0.22));
  float fl = 0.85 + 0.15 * sin(t * (0.6 + h * 2.0) + h2 * 40.0);
  col += sc * box * step(0.36, h) * band * 0.13 * fl;
  col += vec3(0.02, 0.03, 0.04) * smoothstep(0.85, 1.25, e) * (0.5 + 0.5 * cos(az * 2.0)) * 0.5;     // ceiling light slots
  return col * (d.y < 0.0 ? 0.25 : 1.0);
}
`;

const FRAG_COMMON = /* glsl */`
precision highp float;
precision highp int;
uniform sampler2D uTData, uRamp, uTDist, uTFar, uTId, uRelief;
uniform vec4 uTView;
uniform vec2 uTIdSize;
uniform float uTime, uTLayerA, uTLayerB, uTLayerMix, uOverlay, uSweep, uTIntro, uPattern, uTExag;
vec4 layerColor(int id, float layer, out float val){
  val = 0.0;
  if (layer < 0.0) return vec4(0.0);
  float b = texelFetch(uTData, ivec2(id, int(layer + 0.5)), 0).r;
  if (b <= 0.0) return vec4(0.0);
  float v = (b * 255.0 - 1.0) / 254.0;
  val = v;
  vec4 c = textureLod(uRamp, vec2(v * (255.0 / 256.0) + 0.5 / 256.0, (layer + 0.5) / 8.0), 0.0);
  if (layer > 5.5) c.a *= 0.62 + 0.38 * sin(uTime * (3.0 + 5.0 * v));
  return c;
}
vec4 overlayAt(int id, out float val){
  float va, vb;
  vec4 a = layerColor(id, uTLayerA, va);
  if (uTLayerMix < 0.999) { vec4 b = layerColor(id, uTLayerB, vb); a = mix(b, a, uTLayerMix); va = mix(vb, va, uTLayerMix); }
  val = va;
  return vec4(a.rgb, a.a * uOverlay);
}
float sweepAt(float z){ float d = z - uSweep; return exp(-d * d * 900.0) + (d < 0.0 ? exp(d * 9.0) * 0.22 : 0.0); }
const vec3 HOLO = vec3(0.24, 0.72, 0.95);
`;

export const prismVert = /* glsl */`
precision highp float;
precision highp int;
attribute vec3 aN; attribute vec2 aId;
varying vec3 vW; varying vec3 vN; varying float vT; varying float vId; varying float vH;
${SURFACE}
void main(){
  float h = countyHeight(int(aId.x + 0.5)) * aId.y;
  vec3 w = vec3(position.x, position.y * h, position.z);
  vW = w; vN = aN; vT = position.y; vId = aId.x; vH = h;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;

export const prismFrag = /* glsl */`
${FRAG_COMMON}
varying vec3 vW; varying vec3 vN; varying float vT; varying float vId; varying float vH;
void main(){
  int id = int(vId + 0.5);
  float val;
  vec4 ov = overlayAt(id, val);
  float flag = texelFetch(uTData, ivec2(id, 7), 0).r;
  vec3 tint = mix(HOLO, ov.rgb, ov.a);                        // hologram cyan when the county has no data
  vec3 V = normalize(cameraPosition - vW);
  float sweep = sweepAt(vW.z);
  vec3 col;
  if (vN.y > 0.5) {
    // ---- top face: dark glass, engraved relief, value tint, inner border glow ----
    vec2 uv = (vW.xz - uTView.xy) * uTView.zw;
    float e = texture2D(uRelief, uv).r;
    vec3 base = vec3(0.012, 0.03, 0.045);
    float shade = 0.5;
#if DETAIL > 0
    vec2 px = vec2(1.6 / 384.0, 1.6 / 384.0 * uTView.w / uTView.z);
    float ex = texture2D(uRelief, uv + vec2(px.x, 0.0)).r - texture2D(uRelief, uv - vec2(px.x, 0.0)).r;
    float ez = texture2D(uRelief, uv + vec2(0.0, px.y)).r - texture2D(uRelief, uv - vec2(0.0, px.y)).r;
    vec3 n = normalize(vec3(-ex * 5.0, 1.0, -ez * 5.0));
    shade = clamp(dot(n, normalize(vec3(-0.55, 0.62, -0.56))), 0.0, 1.0);          // light from the north-west, as on a relief map
    float lv = e * 9.0, fw = fwidth(lv);
    float contour = (1.0 - smoothstep(0.0, fw * 1.4, abs(fract(lv - 0.5) - 0.5))) * smoothstep(0.04, 0.12, e) * step(fw, 0.7);
#else
    float contour = 0.0;
#endif
    float dpx = texture2D(uTDist, uv).r * 85.0;                                    // texels from the nearest border / coast
    float edge = exp(-dpx * 0.16), edgeWide = exp(-dpx * 0.045);
    float lit = 0.3 + 0.95 * shade;
    col = base * (0.6 + 1.2 * shade) + HOLO * e * 0.035 * lit;
    col = mix(col, tint * (0.035 + 0.2 * lit) * mix(0.7, 1.2, val), ov.a * mix(0.45, 0.85, val));
    col += tint * contour * (0.05 + 0.1 * ov.a) * uPattern;
    col += tint * (edge * (0.2 + 0.55 * val) + edgeWide * 0.07);
    float hot = smoothstep(0.55, 1.0, val) * ov.a;
    col += ov.rgb * hot * hot * (0.35 + 0.15 * sin(uTime * 2.2 + vId)) * mix(0.4, 1.0, edgeWide);
    // fine hologram raster + sweep
    col *= 0.94 + 0.06 * sin(vW.z * 900.0 + uTime * 1.5);
    col += tint * sweep * 0.22;
    // selection: hatch + lift in brightness
    float hatch = smoothstep(0.35, 0.5, abs(fract((vW.x + vW.z) * 60.0 - uTime * 0.25) - 0.5));
    col += mix(HOLO, vec3(1.0), 0.35) * flag * (0.03 + 0.08 * hatch * smoothstep(0.7, 1.0, flag) + edgeWide * 0.14);
    float fres = pow(1.0 - max(V.y, 0.0), 3.0);
    col += HOLO * fres * 0.05;
    // story channels (same rows as the globe): belief = amber haze, fog = drained, grainy
    float belief = texelFetch(uTData, ivec2(id, 9), 0).r, fog = texelFetch(uTData, ivec2(id, 10), 0).r;
    if (belief > 0.004) {
      float bn = 0.5 + 0.5 * sin(vW.x * 23.0 + uTime * 0.21 + sin(vW.z * 17.0 - uTime * 0.13) * 2.0);
      col = mix(col, vec3(1.0, 0.6, 0.16) * (dot(col, vec3(0.33)) * 1.4 + 0.05), belief * (0.35 + 0.4 * bn));
    }
    if (fog > 0.004) col = mix(col, vec3(dot(col, vec3(0.33))) * 0.7, fog * 0.8) * (1.0 + (fract(sin(dot(floor(vW.xz * 400.0), vec2(12.9898, 78.233)) + floor(uTime * 3.0)) * 43758.5453) - 0.5) * 0.5 * fog);
  } else {
    // ---- walls: light-guide glass, bright at the top rim, dissolving toward the table ----
    float y01 = clamp(vT, 0.0, 1.0);
    float rim = pow(y01, 6.0), foot = exp(-vW.y * 60.0);
    float lam = 0.55 + 0.45 * abs(dot(normalize(vN), normalize(vec3(-0.6, 0.0, -0.8))));
    float lines = 0.75 + 0.25 * step(0.5, fract(vW.y * 140.0 - uTime * 0.35));
    col = vec3(0.006, 0.014, 0.022) + tint * (0.03 + 0.19 * pow(y01, 2.2) * mix(0.55, 1.0, val)) * lam * lines;
    col += tint * rim * (0.22 + 0.36 * val) + HOLO * foot * 0.05;
    col += tint * sweep * 0.12 * y01;
    col += mix(HOLO, vec3(1.0), 0.3) * flag * (0.03 + 0.16 * rim);
  }
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export const tableVert = /* glsl */`
varying vec3 vW;
void main(){ vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`;

export const tableFrag = /* glsl */`
${FRAG_COMMON}
${ROOM}
uniform vec4 uGeo;            // lat0, lon0, K, cos0
varying vec3 vW;
float gridLine(float v, float w){ float f = abs(fract(v - 0.5) - 0.5); return 1.0 - smoothstep(0.0, w, f); }
void main(){
  vec2 uv = (vW.xz - uTView.xy) * uTView.zw;
  vec2 half_ = 0.5 / uTView.zw, c = uTView.xy + half_;
  vec2 q = abs(vW.xz - c) - half_;
  float sd = max(q.x, q.y);                                        // < 0 inside the table rectangle
  float inside = 1.0 - smoothstep(-0.004, 0.004, sd);
  float lat = uGeo.x - vW.z / uGeo.z, lon = uGeo.y + vW.x / (uGeo.w * uGeo.z);
  float distC = length(vW.xz - vec2(0.2, 0.0));
  float falloff = exp(-distC * distC * 0.16);
  float sweep = sweepAt(vW.z) * inside;

  vec3 col = vec3(0.0045, 0.008, 0.014);
  int id = 0; float far = 1.0, near = 1.0;
  if (sd < 0.0) {
    id = int(texelFetch(uTId, ivec2(clamp(uv, 0.0, 0.9999) * uTIdSize), 0).r * 255.0 + 0.5);
    far = texture2D(uTFar, uv).r; near = texture2D(uTDist, uv).r;
  }
  // sea: glass with a hint of bathymetry — the shallow strait reads lighter than the Pacific drop-off
  float east = smoothstep(121.0, 122.3, lon) * smoothstep(21.6, 22.6, lat);
  vec3 sea = mix(vec3(0.008, 0.021, 0.032), vec3(0.004, 0.009, 0.02), east);
  col = mix(col, sea * (0.55 + 0.6 * falloff), inside);
  if (id == 0 && sd < 0.0) {
    float shelf = 1.0 - far;                                        // 1 at the coast → 0 far offshore
    col += vec3(0.01, 0.035, 0.05) * shelf * shelf * 0.9;
#if DETAIL > 0
    float lv = far * 9.0 - uTime * 0.035, fw = fwidth(lv);
    float ring = (1.0 - smoothstep(0.0, fw * 1.5, abs(fract(lv) - 0.5))) * step(fw, 0.6);
    col += HOLO * ring * shelf * shelf * 0.085 * uPattern;
#endif
    col += HOLO * exp(-near * 85.0 * 0.5) * 0.16;                   // coast glow on the water side
  } else if (id > 250) {
    // context land (not part of the playable theatre): quiet hatch
    float hatch = step(0.82, fract((vW.x - vW.z) * 110.0));
    col = vec3(0.011, 0.019, 0.026) * (0.8 + 0.5 * falloff) + HOLO * (0.012 * hatch + exp(-near * 85.0 * 0.35) * 0.09);
  }
  // graticule: 0.5° majors, 0.1° minors (minors fade out with distance)
#if DETAIL > 0
  vec2 g = vec2(lon, lat) * 2.0, gw = fwidth(g) * 1.2;
  float major = max(gridLine(g.x, gw.x), gridLine(g.y, gw.y));
  vec2 g2 = g * 5.0, gw2 = gw * 5.0;
  float minor = max(gridLine(g2.x, gw2.x), gridLine(g2.y, gw2.y)) * (1.0 - smoothstep(0.08, 0.3, max(gw2.x, gw2.y)));
  col += HOLO * (major * 0.055 + minor * 0.016) * inside * (0.4 + 0.6 * falloff) * (1.0 + 4.0 * sweep);
#else
  col += HOLO * step(0.985, fract(max(lon, lat) * 2.0)) * 0.03 * inside;
#endif
  col += HOLO * sweep * 0.035;
  // table frame: hairline + degree ticks + soft outer glow
  float aa = max(fwidth(sd), 1e-5);
  float frame = 1.0 - smoothstep(0.0, aa * 1.6, abs(sd));
  float band = step(-0.035, sd) * step(sd, 0.0);
  float ticks = band * max(gridLine(lon * 2.0, fwidth(lon * 2.0) * 1.5) * step(abs(q.x), abs(q.y) + 1.0) * step(q.x, q.y),
                           gridLine(lat * 2.0, fwidth(lat * 2.0) * 1.5) * step(q.y, q.x));
  col += HOLO * (frame * 0.55 + ticks * 0.3 + exp(-max(sd, 0.0) * 14.0) * step(0.0, sd) * 0.03);
  col *= uTIntro * 0.85 + 0.15;
  // the table is glass: at grazing angles it mirrors the room's monitor wall
  vec3 Vv = normalize(cameraPosition - vW);
  vec3 Rr = reflect(-Vv, vec3(0.0, 1.0, 0.0));
#if DETAIL > 0
  if (id == 0) Rr.xz += (vec2(rh(floor(vW.xz * 70.0) + floor(uTime * 1.5)), rh(floor(vW.xz * 70.0) + 5.0)) - 0.5) * 0.03 * inside;   // faint sea shimmer
#endif
  col += roomColor(normalize(Rr), uTime) * (0.05 + 0.75 * pow(1.0 - max(Vv.y, 0.0), 3.0)) * 1.5;
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

// County outlines (riding each county's animated height) and the rail line (riding the ground).
export const lineVert = /* glsl */`
precision highp float;
precision highp int;
attribute vec2 aA; attribute vec2 aB; attribute vec2 aC;
uniform vec2 uRes; uniform float uPx, uWidth;
varying vec2 vLine; varying float vLen; varying float vHalf; varying float vFlag; varying float vVal; varying vec2 vC; varying float vZ; varying float vId;
${SURFACE}
void main(){
#ifdef RAIL
  vec3 A = vec3(aA.x, groundH(aA) + 0.004, aA.y), B = vec3(aB.x, groundH(aB) + 0.004, aB.y);
  float flag = 0.0; vVal = 0.0; vId = 0.0;
#else
  int id = int(aC.x + 0.5);
  float h = countyHeight(id) * aC.y + 0.0012;
  vec3 A = vec3(aA.x, h, aA.y), B = vec3(aB.x, h, aB.y);
  float flag = texelFetch(uTData, ivec2(id, 7), 0).r;
  float v = countyValue(id, uTLayerA);
  if (uTLayerMix < 0.999) v = mix(countyValue(id, uTLayerB), v, uTLayerMix);
  vVal = v; vId = aC.x;
#endif
  mat4 vp = projectionMatrix * viewMatrix;
  vec4 ca = vp * vec4(A, 1.0), cb = vp * vec4(B, 1.0);
  if (ca.w < 1e-4 || cb.w < 1e-4) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vec2 sa = ca.xy / ca.w * 0.5 * uRes, sb = cb.xy / cb.w * 0.5 * uRes;
  vec2 d = sb - sa; float len = length(d);
  d = len > 1e-4 ? d / len : vec2(1.0, 0.0);
  vec2 n = vec2(-d.y, d.x);
  float halfW = uWidth * mix(1.0, 2.0, smoothstep(0.1, 0.9, flag)) * uPx;
  float ext = halfW + 1.0, side = position.x * 2.0 - 1.0;
  vec2 s = mix(sa, sb, position.x) + d * side * ext * 0.5 + n * position.y * ext;
  vec4 c = mix(ca, cb, position.x);
  gl_Position = vec4(s / (0.5 * uRes) * c.w, c.z, c.w);
  vLine = vec2(position.x * len + side * ext * 0.5, position.y * ext);
  vLen = len; vHalf = halfW; vFlag = flag; vC = aC; vZ = mix(A.z, B.z, position.x);
}`;
export const lineFrag = /* glsl */`
${FRAG_COMMON}
varying vec2 vLine; varying float vLen; varying float vHalf; varying float vFlag; varying float vVal; varying vec2 vC; varying float vZ; varying float vId;
void main(){
  float along = clamp(vLine.x, 0.0, vLen);
  float dist = length(vec2(vLine.x - along, vLine.y));
  float a = 1.0 - smoothstep(vHalf - 0.6, vHalf + 0.6, dist);
#ifdef RAIL
  float t = mix(vC.x, vC.y, clamp(vLine.x / max(vLen, 1e-4), 0.0, 1.0));
  float north = pow(fract(t * 2.0 + uTime * 0.11), 40.0), south = pow(fract(-t * 2.0 + uTime * 0.11 + 0.37), 40.0);
  vec3 col = vec3(1.0, 0.52, 0.16) * 0.55 + vec3(1.0, 0.86, 0.6) * (north + south) * 3.2;
  float alpha = a * (0.5 + 0.5 * min(1.0, north + south)) * uTIntro;
#else
  float val; vec4 ov = overlayAt(int(vId + 0.5), val);
  vec3 tint = mix(HOLO, mix(ov.rgb, vec3(1.0), 0.25), ov.a);
  float sel = smoothstep(0.75, 1.0, vFlag);
  vec3 col = mix(tint * (0.75 + 0.7 * val), vec3(0.85, 0.97, 1.0) * (1.1 + 0.4 * sel * sin(uTime * 3.2)), smoothstep(0.02, 0.6, vFlag));
  col *= 1.0 + 2.2 * sweepAt(vZ);
  float alpha = a * mix(0.6, 1.0, max(val, smoothstep(0.02, 0.5, vFlag))) * uTIntro;
#endif
  if (alpha < 0.004) discard;
  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

// Thin layers of drifting haze above the table (additive) — the "air" of the hologram.
export const hazeVert = /* glsl */`
attribute float aLayer;
varying vec3 vW; varying float vLayer;
void main(){ vW = position; vLayer = aLayer; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`;
export const hazeFrag = /* glsl */`
precision highp float;
uniform float uTime, uTIntro, uHaze, uSweep;
varying vec3 vW; varying float vLayer;
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
void main(){
  vec2 p = vW.xz * 1.7 + vec2(uTime * 0.02 * (1.0 + vLayer), vLayer * 3.1);
  float n = vn(p) * 0.6 + vn(p * 2.3 + 7.0) * 0.4;
  float r = length(vW.xz - vec2(0.15, 0.0));
  float mask = exp(-r * r * 0.55);
  float d = vW.z - uSweep;
  float a = n * n * mask * (0.022 + 0.05 * exp(-d * d * 60.0)) * uHaze * uTIntro;
  gl_FragColor = vec4(vec3(0.22, 0.62, 0.85) * a, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

// Dark operations-room backdrop: a faint horizon glow so the table does not float in pure black.
export const roomVert = /* glsl */`
varying vec3 vD;
void main(){ vD = normalize(position); gl_Position = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.0); }`;
export const roomFrag = /* glsl */`
precision highp float;
uniform float uTime;
varying vec3 vD;
${ROOM}
void main(){
  gl_FragColor = vec4(roomColor(normalize(vD), uTime), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

// Holographic terrain: a displaced grid over the main island, floating on the county tops (true relief, exaggerated ≈ 7×).
export const terrainVert = /* glsl */`
precision highp float;
precision highp int;
varying vec3 vW; varying vec2 vUv2; varying float vE; varying float vBase;
${SURFACE}
void main(){
  vec2 uv = (position.xz - uTView.xy) * uTView.zw;
  float e = textureLod(uRelief, uv, 0.0).r;
  vec3 w = vec3(position.x, groundH(position.xz) + 0.0015, position.z);
  vW = w; vUv2 = uv; vE = e; vBase = w.y - e * uTExag * uTIntro;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;
export const terrainFrag = /* glsl */`
${FRAG_COMMON}
varying vec3 vW; varying vec2 vUv2; varying float vE; varying float vBase;
void main(){
  if (fwidth(vBase) > 1e-5) discard;                       // cells straddling two county plinths would hang as curtains
  float e = texture2D(uRelief, vUv2).r;
  float a = smoothstep(0.035, 0.11, e);
  if (a < 0.02) discard;
  int id = int(texelFetch(uTId, ivec2(clamp(vUv2, 0.0, 0.9999) * uTIdSize), 0).r * 255.0 + 0.5);
  if (id == 0 || id > 250) discard;
  float val; vec4 ov = overlayAt(id, val);
  vec3 tint = mix(HOLO, ov.rgb, ov.a);
  vec2 px = vec2(1.3 / 384.0, 1.3 / 384.0 * uTView.w / uTView.z);
  float ex = texture2D(uRelief, vUv2 + vec2(px.x, 0.0)).r - texture2D(uRelief, vUv2 - vec2(px.x, 0.0)).r;
  float ez = texture2D(uRelief, vUv2 + vec2(0.0, px.y)).r - texture2D(uRelief, vUv2 - vec2(0.0, px.y)).r;
  vec3 n = normalize(vec3(-ex * 9.0, 1.0, -ez * 9.0));
  float shade = clamp(dot(n, normalize(vec3(-0.55, 0.55, -0.62))), 0.0, 1.0);
  float lv = e * 14.0, fw = fwidth(lv);
  float contour = (1.0 - smoothstep(0.0, fw * 1.3, abs(fract(lv - 0.5) - 0.5))) * step(fw, 0.7);
  vec3 col = vec3(0.01, 0.024, 0.036) * (0.4 + shade) + tint * (0.03 + 0.26 * shade * shade) * mix(0.7, 1.0, e);
  col += tint * contour * 0.16 * uPattern + tint * smoothstep(0.62, 1.0, e) * 0.22;         // summit glow
  col += tint * sweepAt(vW.z) * 0.3;
  float bd = texture2D(uTDist, vUv2).r * 85.0;                                  // county borders drawn onto the relief itself
  col += mix(HOLO, vec3(1.0), 0.5) * (1.0 - smoothstep(0.6, 2.0, bd)) * 0.5;
  gl_FragColor = vec4(col, a * 0.94);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

// County / place names: screen-space cards from a canvas text atlas.
export const labelVert = /* glsl */`
precision highp float;
precision highp int;
attribute vec3 aPos; attribute vec4 aL;       // cell x, cell y, importance (0..1), unused
uniform vec2 uRes, uCell; uniform float uPx, uShow, uDist;
varying vec2 vUv; varying float vA;
${SURFACE}
void main(){
  float a = uShow * uTIntro * smoothstep(0.0, 0.12, aL.z * 2.6 - uDist * 0.36 + 0.45);     // small places appear as you move in
  vA = a;
  if (a < 0.01) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vec3 P = vec3(aPos.x, groundH(aPos.xz) + aPos.y, aPos.z);
  vec4 c = projectionMatrix * viewMatrix * vec4(P, 1.0);
  vec2 size = vec2(uCell.x / uCell.y, 1.0) * 15.0 * uPx * mix(0.9, 1.25, aL.z);
  c.xy += (position.xy * size + vec2(0.0, size.y * 1.4)) / uRes * 2.0 * c.w;
  gl_Position = c;
  vUv = (aL.xy + position.xy * 0.5 + 0.5) * uCell;
}`;
export const labelFrag = /* glsl */`
precision highp float;
uniform sampler2D uAtlas;
varying vec2 vUv; varying float vA;
void main(){
  vec4 t = texture2D(uAtlas, vUv);
  float a = max(t.r, t.g * 0.8) * vA;                    // r = glyph, g = dark plate behind it
  if (a < 0.01) discard;
  gl_FragColor = vec4(mix(vec3(0.0, 0.012, 0.02), vec3(0.78, 0.93, 1.0) * 1.15, t.r), a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
