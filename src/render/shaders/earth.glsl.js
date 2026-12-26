// Earth surface, cloud shell and atmosphere shaders. World space == object space (the globe never rotates;
// the camera orbits), +Y north. All colour math is linear; tone mapping happens in the final pass (or via
// three's chunks when post-processing is disabled).

export const COMMON = /* glsl */`
#define PI 3.141592653589793
float luma(vec3 c){ return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
`;

export const earthVert = /* glsl */`
varying vec2 vUv;
varying vec3 vPos;
void main(){
  vUv = uv;
  vPos = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

export const earthFrag = /* glsl */`
precision highp float;
precision highp int;
${COMMON}
uniform sampler2D uDay, uLights, uNormal, uSpec, uClouds, uId, uDist, uData, uRamp, uTopo;
uniform vec2 uIdSize;
uniform vec3 uSun;
uniform float uTime, uCloudShift, uCloudOpacity;
uniform float uLayerA, uLayerB, uLayerMix, uOverlay, uGrid, uNightGain, uRelief, uClose, uPattern, uNightFill, uWashGain, uEra;
varying vec2 vUv;
varying vec3 vPos;

int idAt(int x, int y){ return int(texelFetch(uId, ivec2(x, y), 0).r * 255.0 + 0.5); }

// rgb = premultiplied ramp colour, a = presence; val = layer value 0..1
vec4 layerColor(int id, float layer, out float val){
  val = 0.0;
  if (layer < 0.0) return vec4(0.0);
  float b = texelFetch(uData, ivec2(id, int(layer + 0.5)), 0).r;
  if (b <= 0.0) return vec4(0.0);
  float v = (b * 255.0 - 1.0) / 254.0;
  val = v;
  vec4 c = textureLod(uRamp, vec2(v * (255.0 / 256.0) + 0.5 / 256.0, (layer + 0.5) / 8.0), 0.0);
  if (layer > 5.5) c.a *= 0.62 + 0.38 * sin(uTime * (3.0 + 5.0 * v));          // 'alert' pulses, faster when hotter
  return vec4(c.rgb * c.a, c.a);
}
// fv = (selection flag, layer value)
vec4 overlayAt(int id, out vec2 fv){
  fv = vec2(0.0);
  if (id == 0) return vec4(0.0);
  fv.x = texelFetch(uData, ivec2(id, 7), 0).r;
  float va, vb;
  vec4 a = layerColor(id, uLayerA, va);
  if (uLayerMix < 0.999) { vec4 b = layerColor(id, uLayerB, vb); a = mix(b, a, uLayerMix); va = mix(vb, va, uLayerMix); }
  fv.y = va;
  return a;
}

float hash3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vnoise(vec3 x){
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash3(i), hash3(i + vec3(1, 0, 0)), f.x), mix(hash3(i + vec3(0, 1, 0)), hash3(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(hash3(i + vec3(0, 0, 1)), hash3(i + vec3(1, 0, 1)), f.x), mix(hash3(i + vec3(0, 1, 1)), hash3(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float cloudAt(vec2 uv){ float c = smoothstep(0.3, 1.0, texture2D(uClouds, uv).r); return c * (0.35 + 0.65 * c); }

void main(){
  vec3 N = normalize(vPos);
  vec3 V = normalize(cameraPosition - vPos);
  vec3 L = uSun;
  vec3 T = normalize(cross(vec3(0.0, 1.0, 0.0), N) + vec3(1e-5, 0.0, 0.0));
  vec3 B = cross(N, T);
  float cosLat = max(sqrt(max(1.0 - N.y * N.y, 0.0)), 0.15);
  float ndv = clamp(dot(N, V), 0.0, 1.0);                                          // rounding can pass 1 straight below the camera

  float ndl = dot(N, L);
  float day = smoothstep(-0.14, 0.24, ndl);
  // the light reddens as it crosses more air: white at noon, gold in the last hour, ember red on the terminator
  vec3 sunCol = mix(vec3(1.0, 0.3, 0.09), mix(vec3(1.0, 0.66, 0.36), vec3(1.0, 0.97, 0.92), smoothstep(0.1, 0.5, ndl)), smoothstep(-0.08, 0.16, ndl));

  float water = texture2D(uSpec, vUv).r;
  float land = 1.0 - water;
  vec3 albedo = texture2D(uDay, vUv).rgb;
  vec2 sunUv = vec2(dot(L, T) / (2.0 * cosLat), dot(L, B));                       // direction toward the sun in uv space

#if DETAIL > 0
  vec3 nm = texture2D(uNormal, vUv).xyz * 2.0 - 1.0;
  nm.xy *= uRelief;
  vec3 Nm = normalize(T * nm.x + B * nm.y + N * nm.z);
  float topo = texture2D(uTopo, vUv).r;
  float terrainShadow = 1.0;
  #if DETAIL > 1
  // relief from the elevation map itself (sharper than the 2K normal map): central differences in uv
  vec2 te = 1.0 / vec2(textureSize(uTopo, 0));
  float hx = texture2D(uTopo, vUv + vec2(te.x, 0.0)).r - texture2D(uTopo, vUv - vec2(te.x, 0.0)).r;
  float hy = texture2D(uTopo, vUv + vec2(0.0, te.y)).r - texture2D(uTopo, vUv - vec2(0.0, te.y)).r;
  Nm = normalize(Nm - (T * hx / cosLat + B * hy) * (3.2 * uRelief * land));
  // long mountain shadows near the terminator: compare elevation one step toward the sun
  float lowSun = 1.0 - smoothstep(0.0, 0.45, ndl);
  if (lowSun > 0.01 && land > 0.2) {
    float hs = max(texture2D(uTopo, vUv + sunUv * 0.0012).r, texture2D(uTopo, vUv + sunUv * 0.003).r * 0.92);
    terrainShadow = 1.0 - smoothstep(0.012, 0.1, hs - topo) * 0.7 * lowSun;
  }
  #endif
  // close-range micro detail: procedural fbm breaks up texture softness (albedo grain + bump)
  if (uClose > 0.01) {
    vec3 q = vPos * 900.0;
    float n1 = vnoise(q), n2 = vnoise(q * 2.7 + 13.1);
    float n = n1 * 0.62 + n2 * 0.38;
    float amt = uClose * mix(0.25, 1.0, land);
    albedo *= 1.0 + (n - 0.5) * 0.3 * amt;
    float h = (n * 0.55 + topo * 2.2) * land + n2 * 0.06 * water;
    vec3 dpx = dFdx(vPos), dpy = dFdy(vPos);
    float dhx = dFdx(h), dhy = dFdy(h);
    vec3 r1 = cross(dpy, N), r2 = cross(N, dpx);
    float det = dot(dpx, r1);
    vec3 grad = sign(det) * (dhx * r1 + dhy * r2);
    Nm = normalize(abs(det) * Nm - 0.0011 * amt * grad);
  }
#else
  vec3 Nm = N;
  float terrainShadow = 1.0;
#endif
  albedo = pow(albedo, vec3(0.94)) * 1.3;                                          // the Blue Marble composite is dense; open it up
  albedo = mix(albedo, albedo * vec3(0.8, 0.95, 1.12) + vec3(0.0, 0.006, 0.016), water * 0.6);

  // --- clouds above this point, and the shadow they cast (two taps toward the sun: soft, parallax-correct) ---
  vec2 cuv = vUv + vec2(uCloudShift, 0.0);
#if DETAIL > 0
  float cloudAbove = cloudAt(cuv) * uCloudOpacity;
#else
  float cloudAbove = 0.0;
#endif
  float shadow = terrainShadow;
#ifdef CLOUD_SHADOWS
  float sl = 0.0035 + 0.012 * (1.0 - smoothstep(0.0, 0.5, ndl));                   // shadows lengthen toward the terminator
  float cs = cloudAt(cuv + sunUv * sl) * 0.6 + cloudAt(cuv + sunUv * sl * 1.9) * 0.4;
  shadow *= 1.0 - cs * 0.62 * uCloudOpacity;
#endif

  // --- direct light ---
  float diff = clamp(dot(Nm, L) * 0.85 + 0.15 * ndl + 0.04, 0.0, 1.0);
  diff = mix(diff, clamp(ndl, 0.0, 1.0), water * 0.8);                             // keep oceans smooth
  vec3 lit = albedo * (diff * sunCol * 1.3 * shadow);
  lit += albedo * vec3(0.016, 0.024, 0.045) * (1.0 + 2.0 * day);                    // sky fill
  // earthshine / moonlight: the night side is dark but never void — continents stay readable as cold silhouettes
  lit += (albedo * albedo * vec3(0.05, 0.085, 0.18) + albedo * vec3(0.014, 0.024, 0.05) + vec3(0.001, 0.0018, 0.004)) * (1.0 - day) * uNightFill * (0.55 + 0.45 * shadow);

  // --- ocean: sun glint. Rough at grazing angles, so the highlight stretches into a streak toward the limb ---
  vec3 H = normalize(L + V);
  vec3 gN = mix(N, Nm, 0.25);
#if DETAIL > 1
  if (water > 0.05 && dot(gN, H) > 0.97) {             // only pay for the noise inside the glint itself
    vec3 wq = vPos * 520.0;
    gN += (vec3(vnoise(wq + uTime * 0.35), vnoise(wq.yzx * 1.3 - uTime * 0.28), vnoise(wq.zxy * 0.8 + uTime * 0.22)) - 0.5) * 0.012 * water;
  }
#endif
  float ndh = max(dot(normalize(gN), H), 0.0);
  float fres = pow(1.0 - ndv, 4.0);
  float spec = pow(ndh, mix(60.0, 170.0, ndv * ndv)) * mix(0.9, 0.15, ndv) + pow(ndh, 26.0) * 0.04;
  if (water > 0.05 && ndh > 0.955) spec *= 0.6 + 0.5 * vnoise(vPos * vec3(26.0, 60.0, 26.0)) + 0.3 * vnoise(vPos * vec3(160.0, 330.0, 160.0));      // wind lanes: seen from above the glint is broken silver, not a disc
  lit += sunCol * spec * water * shadow * day * (0.45 + 1.6 * fres) * smoothstep(0.0, 0.2, ndv);

  // --- city lights (sharp network + regional density) ---
#if DETAIL > 0
  float lt = texture2D(uLights, vUv).r;
  float ltWide = textureLod(uLights, vUv, 4.5).r;
#else
  float lt = textureGrad(uLights, vUv, dFdx(vUv), dFdy(vUv)).r;
  float ltWide = lt * 0.5;
#endif

  // before today's grid: only the biggest places are lit, and faintly (uEra = 1 now, 0 before electric light)
  float lampLt = lt, lampWide = ltWide;
  if (uEra < 0.999) {
    float gate = (1.0 - uEra) * 0.8;
    lampLt *= smoothstep(gate, gate + 0.3, lt) * uEra; lampWide *= uEra * uEra;
  }

  // --- country lookup ---
  vec2 idUv = vec2(vUv.x, 1.0 - vUv.y);
  vec2 st = idUv * uIdSize - 0.5;
  ivec2 sz = ivec2(uIdSize);
  ivec2 i0 = ivec2(floor(st));
  int x0 = (i0.x + sz.x) % sz.x;
  int y0 = clamp(i0.y, 0, sz.y - 1);
  vec2 fv;
#ifdef SMOOTH_FILL
  vec2 f = fract(st);
  int x1 = (x0 + 1) % sz.x;
  int y1 = min(y0 + 1, sz.y - 1);
  int a = idAt(x0, y0), b = idAt(x1, y0), c = idAt(x0, y1), d = idAt(x1, y1);
  vec4 ov;
  if (a == b && a == c && a == d) { ov = overlayAt(a, fv); }
  else {
    vec2 fa, fb, fc, fd;
    vec4 oa = overlayAt(a, fa), ob = overlayAt(b, fb), oc = overlayAt(c, fc), od = overlayAt(d, fd);
    ov = mix(mix(oa, ob, f.x), mix(oc, od, f.x), f.y);
    fv = mix(mix(fa, fb, f.x), mix(fc, fd, f.x), f.y);
  }
#else
  vec4 ov = overlayAt(idAt(x0, y0), fv);
#endif
  float flag = fv.x, val = fv.y;
#ifdef HIRES_ID
  float landMask = mix(0.45, 1.0, smoothstep(0.2, 0.8, land));                   // exact polygons: only dim inland water
  float dpx = texture2D(uDist, idUv).r * 85.0;                                   // texels to the nearest border / coast
#else
  float landMask = mix(0.07, 1.0, smoothstep(0.25, 0.75, land));                 // coarse, dilated polygons: mask to land
  float dpx = 40.0;
#endif
  // story channels: x = lockdown (lights dim), y = belief (drawn by its own shell), z = fog of war (poor data)
  int cid = idAt(x0, y0);
  vec3 aux = cid > 0 ? vec3(texelFetch(uData, ivec2(cid, 8), 0).r, texelFetch(uData, ivec2(cid, 9), 0).r, texelFetch(uData, ivec2(cid, 10), 0).r) : vec3(0.0);
  float fogGrain = 0.0;
  if (aux.z > 0.004) {
    // uncertainty: colour drains away and the picture breaks into slow grain — we do not really know what is here
    vec3 fq = vPos * 260.0;
    fogGrain = vnoise(fq + floor(uTime * 3.0) * 7.3) * 0.6 + vnoise(fq * 0.21 + uTime * 0.04) * 0.4;
    lit = mix(lit, vec3(luma(lit)) * vec3(0.86, 0.92, 1.0) * 0.82 + 0.006, aux.z * 0.7 * landMask);
    lit *= 1.0 + (fogGrain - 0.5) * 0.7 * aux.z * landMask;
  }

  // --- outbreak: energy, not paint. The Earth keeps its own colour and light; the data burns where people live. ---
  float oa = min(ov.a * 1.6, 1.0) * uOverlay * landMask * (1.0 - aux.z * (0.25 + 0.5 * fogGrain));
  vec3 oc = ov.a > 1e-4 ? ov.rgb / ov.a : vec3(0.0);
  float nightK = 1.0 - day;
  float heat = val * val;
  if (oa > 0.002) {
    float energy = (0.3 + 1.9 * heat) * mix(1.0, 0.42, nightK);             // watch barely glows, crisis burns; against a dark
                                                                           // planet half the power reads the same and does not flood the bloom
    // embers: the settlement network itself, sharp cores plus a regional bloom, breathing out of phase city by city
    float breathe = 0.8 + 0.2 * sin(uTime * 1.25 + ltWide * 17.0 + val * 5.0);
    float cores = pow(mix(lampLt, lt, 0.35), mix(1.5, 0.8, val));
    float ember = (cores * 1.5 + ltWide * mix(0.6, 2.6, val)) * breathe;
    // inner glow: brightest on the border, falling off inward — a lit edge, never a filled polygon
    float rimW = mix(0.34, 0.13, val);
    float rim = (exp(-dpx * rimW) * 0.8 + exp(-dpx * 0.9) * 0.35) * (0.45 + 0.75 * val) + exp(-dpx * 0.035) * 0.07 * val;
    // the front: slow rings travelling outward from the dense places, crossing the country in waves
    float front = 0.0;
#if DETAIL > 0
    // (the phase is broken up by terrain-scale noise so an empty interior never lights as one flat sheet)
    float ph = ltWide * 7.0 + dpx * 0.03 + vnoise(vPos * 13.0) * 2.4 + uTime * 0.07 * (0.6 + val);
    front = smoothstep(0.78, 1.0, 1.0 - abs(fract(ph) * 2.0 - 1.0)) * (0.1 + 0.9 * smoothstep(0.02, 0.3, ltWide) + 0.25 * exp(-dpx * 0.06)) * uPattern;
    // smoulder: hot countries carry a restless, low interior glow so empty quarters still read
    vec3 sq = vPos * 34.0;
    float sm = vnoise(sq + vec3(0.0, uTime * 0.05, 0.0)) * 0.6 + vnoise(sq * 2.3 - vec3(uTime * 0.04)) * 0.4;
    float smoulder = smoothstep(0.5, 0.85, sm) * smoothstep(0.3, 0.9, val) * (0.18 + 0.82 * exp(-dpx * 0.05));
#else
    float smoulder = 0.12 * val;
#endif
    float em = ember * mix(1.15, 1.05, nightK) + rim * mix(0.5, 0.17, nightK) + front * mix(0.2, 0.12, nightK) * (0.3 + val) + smoulder * mix(0.2, 0.006, nightK);
    // by day the ground beneath a burning region is scorched a little, so the glow has something to sit on
    lit *= 1.0 - oa * day * (0.1 + 0.28 * heat) * clamp(rim + ember * 0.7 + smoulder * 0.6 + (uWashGain - 1.0) * 0.5, 0.0, 1.0);
    vec3 hot = mix(oc, vec3(1.0, 0.92, 0.8), smoothstep(0.75, 1.0, val) * clamp(cores * 1.2 + rim * 0.3, 0.0, 1.0) * 0.65);   // white-hot cores
    lit += hot * oa * em * energy;
    // a breath of colour on the land itself — enough to read the ramp at a glance, never enough to hide the terrain
    float wash = min(oa * (0.05 + 0.13 * val) * mix(uWashGain, 0.1, nightK), 0.6);     // uWashGain > 1: colour-blind-safe mode leans on tone, not hue
    lit = mix(lit, oc * (luma(lit) * 1.25 + 0.012), wash);
  }

  // --- city lights: sodium networks with cooler, whiter cores; under an outbreak they are the embers above ---
  float tint = vnoise(vPos * 23.0);
  vec3 lampCol = mix(vec3(1.0, 0.66, 0.34), vec3(0.86, 0.92, 1.0), smoothstep(0.55, 1.0, lampLt) * 0.55 + (tint - 0.5) * 0.35);
  vec3 lights = lampCol * (pow(lampLt, 1.35) * 1.6 + lampWide * 0.18) * uNightGain;
  lights *= nightK * nightK * (1.0 - cloudAbove * 0.7);
  // lockdown: the cities go dark — what remains is sparse and cold
  lights = mix(lights, vec3(0.55, 0.72, 1.0) * smoothstep(0.72, 1.0, lampLt) * 0.55 * uNightGain * nightK * nightK, aux.x);
  lights *= 1.0 - clamp(oa * 1.2, 0.0, 0.85);                                  // inside an outbreak the embers replace them
  lit += lights * mix(0.2, 1.0, land);

  // --- selection / hover: a thin crisp rim with the faintest inner breath (the border mesh draws the line itself) ---
  if (flag > 0.003) {
    float pulse = 0.8 + 0.2 * sin(uTime * 3.2);
    lit += vec3(0.5, 0.9, 1.0) * flag * landMask * (exp(-dpx * 0.7) * 0.5 * pulse + exp(-dpx * 0.09) * 0.06 + 0.012);
  }

  // --- atmosphere seen against the surface: aerial perspective grows toward the limb, reddens at the terminator ---
  float rimA = pow(1.0 - ndv, 2.4);
  vec3 skyCol = mix(vec3(1.0, 0.4, 0.16), vec3(0.26, 0.54, 1.0), smoothstep(-0.1, 0.28, ndl));
  lit = mix(lit, skyCol * (0.2 + 0.8 * day), rimA * 0.36 * (0.08 + 0.92 * day));
  lit += skyCol * rimA * 0.1 * day;
  lit += vec3(0.07, 0.12, 0.26) * pow(rimA, 1.6) * nightK * 0.22 * uNightFill;        // moonlit limb
  lit = mix(lit, vec3(0.32, 0.52, 0.9) * (0.5 + 0.5 * diff), 0.05 * day);
  float dusk1 = (ndl - 0.03) / 0.085, duskBand = exp(-dusk1 * dusk1);
  lit += vec3(1.0, 0.36, 0.12) * duskBand * 0.028 * (0.4 + cloudAbove);             // the sunset band along the terminator

  // --- graticule: an instrument overlay, all but invisible until a command moment raises it ---
#if DETAIL > 0
  if (uGrid > 0.0) {
    vec2 gg = vec2(vUv.x * 24.0, vUv.y * 12.0);
    vec2 gw = fwidth(gg) * 1.2;
    vec2 gl = abs(fract(gg - 0.5) - 0.5) / max(gw, vec2(1e-5));
    float grid = (1.0 - min(min(gl.x, gl.y), 1.0)) * smoothstep(0.02, 0.3, cosLat);
    lit += vec3(0.31, 0.85, 1.0) * grid * uGrid * (1.0 - 0.6 * day) * mix(1.0, 0.3, smoothstep(2.8, 4.6, length(cameraPosition)));
  }
#endif

  gl_FragColor = vec4(lit, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export const cloudVert = earthVert;

export const cloudFrag = /* glsl */`
precision highp float;
${COMMON}
uniform sampler2D uClouds;
uniform vec3 uSun;
uniform float uCloudShift, uCloudOpacity, uClose, uTime;
varying vec2 vUv;
varying vec3 vPos;
float hash3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vnoise(vec3 x){
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash3(i), hash3(i + vec3(1, 0, 0)), f.x), mix(hash3(i + vec3(0, 1, 0)), hash3(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(hash3(i + vec3(0, 0, 1)), hash3(i + vec3(1, 0, 1)), f.x), mix(hash3(i + vec3(0, 1, 1)), hash3(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float dens(vec2 uv){ float c = smoothstep(0.3, 1.0, texture2D(uClouds, uv).r); return c * (0.35 + 0.65 * c); }
void main(){
  vec3 N = normalize(vPos);
  vec3 L = uSun;
  vec3 V = normalize(cameraPosition - vPos);
  float ndl = dot(N, L);
#ifdef CIRRUS
  // thin high-altitude veil: the same map, re-projected, stretched along the jet streams and drifting faster
  vec2 uv = vec2(vUv.x * 2.0 + uCloudShift * 5.0 + 0.37, vUv.y * 1.35 - 0.17);
  float a = (dens(uv) + dens(uv + vec2(0.006, 0.0)) + dens(uv - vec2(0.006, 0.0))) / 3.0;
  a *= dens(vUv + vec2(uCloudShift * 2.0 + 0.61, 0.0)) * 0.6 + 0.25;
  a = smoothstep(0.2, 1.0, a) * 0.3 * smoothstep(0.02, 0.2, 1.0 - abs(N.y));
  float occ = 0.0, thick = 0.0, slope = 0.0;
#else
  vec2 uv = vUv + vec2(uCloudShift, 0.0);
  float a = dens(uv);
  #if DETAIL > 0
  vec3 T = normalize(cross(vec3(0.0, 1.0, 0.0), N) + vec3(1e-5, 0.0, 0.0));
  vec3 B = cross(N, T);
  float cosLat = max(sqrt(max(1.0 - N.y * N.y, 0.0)), 0.15);
  vec2 sdir = vec2(dot(L, T) / (2.0 * cosLat), dot(L, B));
  // self-shadowing: how much cloud lies between this point and the sun (two steps; longer at low sun)
  float sl = 0.0016 + 0.005 * (1.0 - smoothstep(0.0, 0.5, ndl));
  float near = dens(uv + sdir * sl);
  float occ = near * 0.6 + dens(uv + sdir * sl * 2.4) * 0.4;
  // thick decks saturate the map: the slope toward the sun keeps their tops modelled instead of one flat sheet
  float slope = clamp((a - near) * 1.6, -0.3, 0.3);
  #else
  float occ = a, slope = 0.0;
  #endif
  #if DETAIL > 0
  if (uClose > 0.01 && a > 0.01) {
    // close passes: erode the edges with drifting fbm so the deck resolves into cells and wisps instead of blobs
    vec3 q = vPos * 210.0 + vec3(uTime * 0.012, 0.0, 0.0);
    #if DETAIL > 1
    float n = vnoise(q) * 0.42 + vnoise(q * 2.3 + 7.1) * 0.27 + vnoise(q * 5.1 + 3.3) * 0.19 + vnoise(q * 11.7 + 1.9) * 0.12;
    #else
    float n = vnoise(q) * 0.6 + vnoise(q * 2.7 + 7.1) * 0.4;
    #endif
    a = clamp(a + (n - 0.52) * 0.85 * uClose * (1.0 - a * 0.55), 0.0, 1.0);
    a = smoothstep(0.12 * uClose, 1.0 - 0.25 * uClose, a);
  }
  #endif
  float thick = a;
  a = clamp(a * 1.5, 0.0, 1.0); a = a * a * (3.0 - 2.0 * a) * 0.95;
#endif
  float day = smoothstep(-0.2, 0.25, ndl);
  vec3 sunCol = mix(vec3(1.0, 0.3, 0.1), mix(vec3(1.0, 0.62, 0.34), vec3(1.0, 0.97, 0.94), smoothstep(0.08, 0.45, ndl)), smoothstep(-0.1, 0.14, ndl));
  // thick cores are bright on top and grey underneath; the side away from the sun falls into its own shadow
  float shade = (1.0 - 0.5 * occ * (0.4 + 0.6 * thick)) * mix(1.0, 0.88, thick * thick) + slope * thick;
  vec3 col = sunCol * (clamp(ndl * 0.9 + 0.22, 0.0, 1.0) * 0.86 * shade) + vec3(0.03, 0.045, 0.075) * (0.4 + 0.6 * day) + vec3(0.03, 0.045, 0.085) * (1.0 - day);
  float rim = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 3.0);
  col = mix(col, vec3(0.45, 0.62, 1.0) * (0.15 + 0.85 * day), rim * 0.45);          // haze swallows the deck toward the limb
  float alpha = a * uCloudOpacity * (0.34 + 0.66 * day) * (1.0 - 0.35 * rim);
  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export const atmoVert = /* glsl */`
varying vec3 vPos;
void main(){ vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

// Analytic limb glow. Density falls off with the altitude of the view ray's closest approach; three stacked
// layers (dense troposphere line, blue stratosphere body, faint exosphere veil) plus night-side airglow.
export const atmoFrag = /* glsl */`
precision highp float;
uniform vec3 uSun;
uniform float uStrength;
varying vec3 vPos;
void main(){
  vec3 C = cameraPosition;
  vec3 d = normalize(vPos - C);
  float tca = -dot(C, d);
  vec3 pc = C + d * tca;                                                            // closest approach of the view ray
  float r = length(pc);
  float alt = max(r - 1.0, 0.0);
  vec3 n = pc / max(r, 1e-4);
  float sunAmt = dot(n, uSun);
  float day = smoothstep(-0.3, 0.3, sunAmt);
  float tw = smoothstep(-0.14, 0.3, sunAmt);
  float fadeOut = 1.0 - smoothstep(0.105, 0.138, alt);                             // fade before the shell edge
  // Rayleigh: three scale heights — a bright dense line on the horizon, the blue body, a thin violet exosphere
  float lo = exp(-alt / 0.006), mid = exp(-alt / 0.02), hi = exp(-alt / 0.055);
  vec3 dusk = vec3(1.0, 0.36, 0.1);
  vec3 cLo = mix(dusk * 1.15, vec3(0.66, 0.85, 1.0), tw);
  vec3 cMid = mix(dusk * vec3(1.0, 0.75, 0.6), vec3(0.2, 0.47, 1.0), tw);
  vec3 cHi = mix(vec3(0.5, 0.16, 0.24), vec3(0.14, 0.24, 0.9), tw);
  float cosT = dot(d, uSun);
  float rayPhase = 0.75 * (1.0 + cosT * cosT);
  vec3 c = (cLo * lo * 0.34 + cMid * mid * 0.44 + cHi * hi * 0.12) * (day * 1.2 + 0.025) * mix(1.0, rayPhase, 0.35);
  // the sunset band: where the terminator meets the limb the low air burns orange under a blue cap
  float b1 = (sunAmt - 0.02) / 0.16, band = exp(-b1 * b1);
  c += dusk * band * (lo * 0.5 + mid * 0.22);
  // Mie: forward scattering — the air itself lights up around the sun as it nears the limb
  float mie = pow(max(cosT, 0.0), 8.0) * 0.5 + pow(max(cosT, 0.0), 64.0) * 2.2;
  c += vec3(1.0, 0.66, 0.36) * mie * (lo * 0.5 + mid * 0.8 + hi * 0.2) * smoothstep(-0.55, 0.05, sunAmt);
  float g = (alt - 0.014) / 0.0045;
  c += vec3(0.25, 1.0, 0.45) * exp(-g * g) * 0.028 * (1.0 - day);                   // airglow band on the night limb
  gl_FragColor = vec4(c * fadeOut * uStrength, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

// Aurora ovals: polar caps aligned with the geomagnetic axis (object space +Y = magnetic pole).
export const auroraVert = /* glsl */`
varying vec3 vLocal; varying vec3 vWorld;
void main(){
  vLocal = position;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
export const auroraFrag = /* glsl */`
precision highp float;
uniform vec3 uSun;
uniform float uTime, uStrength;
varying vec3 vLocal; varying vec3 vWorld;
float h1(float x){ return fract(sin(x * 127.1) * 43758.5453); }
float n1(float x){ float i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(h1(i), h1(i + 1.0), f); }
void main(){
  vec3 ln = normalize(vLocal);
  float colat = degrees(acos(clamp(ln.y, -1.0, 1.0)));                 // 0 at the magnetic pole
  float ang = atan(ln.z, ln.x);
  float wob = n1(ang * 2.0 + uTime * 0.05) * 5.0 - 2.5;                // the oval wanders
  float x = (colat - 20.0 - wob) / 2.1;
  float band = exp(-x * x);
  if (band < 0.01) discard;
  float curtains = n1(ang * 38.0 + uTime * 0.35) * 0.6 + n1(ang * 97.0 - uTime * 0.6) * 0.4;
  curtains = 0.3 + 0.7 * curtains * curtains;
  vec3 N = normalize(vWorld);
  float night = 1.0 - smoothstep(-0.25, 0.1, dot(N, uSun));
  vec3 V = normalize(cameraPosition - vWorld);
  float grazing = 1.0 / max(dot(N, V), 0.22);                           // longer path at the limb → brighter
  vec3 col = mix(vec3(0.15, 1.0, 0.5), vec3(0.75, 0.25, 0.9), smoothstep(0.2, 1.3, -x));   // green body, magenta poleward fringe
  gl_FragColor = vec4(col * band * curtains * night * grazing * 0.075 * uStrength, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

// Belief: a rumour is not a fire. It hangs above the ground as amber particulate — wind-drawn streaks and
// flickering motes on its own shell, lit by the sun, with nothing required beneath it.
export const beliefFrag = /* glsl */`
precision highp float;
precision highp int;
uniform sampler2D uId, uDist, uData;
uniform vec2 uIdSize;
uniform vec3 uSun;
uniform float uTime;
varying vec2 vUv;
varying vec3 vPos;
float hash3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vnoise(vec3 x){
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash3(i), hash3(i + vec3(1, 0, 0)), f.x), mix(hash3(i + vec3(0, 1, 0)), hash3(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(hash3(i + vec3(0, 0, 1)), hash3(i + vec3(1, 0, 1)), f.x), mix(hash3(i + vec3(0, 1, 1)), hash3(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){
  vec2 idUv = vec2(vUv.x, 1.0 - vUv.y);
  ivec2 sz = ivec2(uIdSize);
  ivec2 ip = ivec2(idUv * uIdSize);
  int id = int(texelFetch(uId, ivec2((ip.x + sz.x) % sz.x, clamp(ip.y, 0, sz.y - 1)), 0).r * 255.0 + 0.5);
  if (id == 0) discard;
  float b = texelFetch(uData, ivec2(id, 9), 0).r;
  if (b < 0.004) discard;
#ifdef HIRES_ID
  float edge = smoothstep(1.0, 9.0, texture2D(uDist, idUv).r * 85.0);                // thins out toward the border it has not crossed yet
#else
  float edge = 1.0;
#endif
  vec3 N = normalize(vPos);
  float day = smoothstep(-0.15, 0.25, dot(N, uSun));
  // streaks drawn out along the wind: long in longitude, thin in latitude, sliding east
  vec2 w = vec2(vUv.x * 2.0, vUv.y);
  w.y += (vnoise(vPos * 7.0 + uTime * 0.01) - 0.5) * 0.035 + (vnoise(vPos * 21.0) - 0.5) * 0.008;       // the wind meanders
  float plume = smoothstep(0.38, 0.72, vnoise(vPos * 11.0 + vec3(uTime * 0.012, 0.0, -uTime * 0.008)) + (b - 0.5) * 0.3);   // it gathers in plumes, never a sheet
  float s1 = vnoise(vec3(w.x * 38.0 - uTime * 0.03, w.y * 420.0, uTime * 0.04));
  float s2 = vnoise(vec3(w.x * 90.0 - uTime * 0.05, w.y * 900.0, 3.0 - uTime * 0.03));
  float streak = smoothstep(0.6, 0.9, s1 * 0.6 + s2 * 0.4 + b * 0.1) * plume;
  // whole patches blink in and out, a few times a second — a story being repeated, dropped, repeated
  float pt = vnoise(vec3(w * 26.0, floor(uTime * 2.5) * 0.37));
  float flick = 0.55 + 0.45 * step(0.42, pt);
  // motes: single flickering points, denser where the belief is stronger
  vec2 cell = floor(vUv * vec2(2800.0, 1400.0));
  float seed = h2(cell);
  float mote = step(1.0 - 0.02 - 0.05 * b, seed) * step(0.35, h2(cell + floor(uTime * (2.0 + 5.0 * seed)) * 0.13));
  float a = b * edge * (streak * 0.62 * flick + mote * 0.85 * (0.35 + 0.65 * plume) + 0.035 * plume);
  if (a < 0.004) discard;
  float rim = pow(1.0 - clamp(dot(N, normalize(cameraPosition - vPos)), 0.0, 1.0), 3.0);
  vec3 amber = mix(vec3(1.0, 0.5, 0.06), vec3(1.0, 0.72, 0.3), mote);
  vec3 col = amber * (0.42 + 1.05 * day + mote * 0.9);                               // dust in sunlight by day, self-lit at night
  gl_FragColor = vec4(col, clamp(a, 0.0, 0.92) * (1.0 - 0.6 * rim));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
