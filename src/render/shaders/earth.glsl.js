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
uniform sampler2D uDay, uNight, uNormal, uSpec, uClouds, uId, uDist, uData, uRamp, uTopo;
uniform vec2 uIdSize;
uniform vec3 uSun;
uniform float uTime, uCloudShift, uCloudOpacity;
uniform float uLayerA, uLayerB, uLayerMix, uOverlay, uGrid, uNightGain, uRelief, uClose, uPattern, uNightFill;
varying vec2 vUv;
varying vec3 vPos;

int idAt(int x, int y){ return int(texelFetch(uId, ivec2(x, y), 0).r * 255.0 + 0.5); }

// rgb = premultiplied ramp colour, a = ramp alpha; val = layer value 0..1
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

void main(){
  vec3 N = normalize(vPos);
  vec3 V = normalize(cameraPosition - vPos);
  vec3 L = uSun;
  vec3 T = normalize(cross(vec3(0.0, 1.0, 0.0), N) + vec3(1e-5, 0.0, 0.0));
  vec3 B = cross(N, T);
  float cosLat = max(sqrt(max(1.0 - N.y * N.y, 0.0)), 0.15);

  float ndl = dot(N, L);
  float day = smoothstep(-0.14, 0.24, ndl);
  vec3 sunCol = mix(vec3(1.0, 0.42, 0.16), vec3(1.0, 0.96, 0.9), smoothstep(-0.06, 0.38, ndl));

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
  // long mountain shadows near the terminator: compare elevation one step toward the sun
  float lowSun = 1.0 - smoothstep(0.0, 0.45, ndl);
  if (lowSun > 0.01 && land > 0.2) {
    float hs = max(texture2D(uTopo, vUv + sunUv * 0.0016).r, texture2D(uTopo, vUv + sunUv * 0.0036).r * 0.92);
    terrainShadow = 1.0 - smoothstep(0.015, 0.11, hs - topo) * 0.62 * lowSun;
  }
  #endif
  // close-range micro detail: procedural fbm breaks up the 4K texture softness (albedo grain + bump)
  if (uClose > 0.01) {
    vec3 q = vPos * 900.0;
    float n1 = vnoise(q), n2 = vnoise(q * 2.7 + 13.1);
    float n = n1 * 0.62 + n2 * 0.38;
    float amt = uClose * mix(0.25, 1.0, land);
    albedo *= 1.0 + (n - 0.5) * 0.34 * amt;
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
  albedo = pow(albedo, vec3(1.08)) * 1.12;
  albedo = mix(albedo, albedo * vec3(0.72, 0.86, 1.05), water * 0.45);          // deepen the oceans a touch

  // --- clouds: shadow cast on the ground (sample displaced toward the sun) ---
  vec2 cuv = vUv + vec2(uCloudShift, 0.0);
#if DETAIL > 0
  float cloudAbove = texture2D(uClouds, cuv).a * uCloudOpacity;
#else
  float cloudAbove = 0.0;
#endif
  float shadow = terrainShadow;
#ifdef CLOUD_SHADOWS
  float cs = texture2D(uClouds, cuv + sunUv * 0.0045).a;
  shadow *= 1.0 - cs * 0.5 * uCloudOpacity;
#endif

  // --- direct light ---
  float diff = clamp(dot(Nm, L) * 0.85 + 0.15 * ndl + 0.04, 0.0, 1.0);
  diff = mix(diff, clamp(ndl, 0.0, 1.0), water * 0.8);                             // keep oceans smooth
  vec3 lit = albedo * (diff * sunCol * 1.3 * shadow);
  lit += albedo * vec3(0.016, 0.024, 0.045) * (1.0 + 2.0 * day);                    // sky fill
  // earthshine / moonlight: the night side is dark but never void — continents stay readable as cold silhouettes
  lit += (albedo * albedo * vec3(0.05, 0.085, 0.18) + albedo * vec3(0.014, 0.024, 0.05) + vec3(0.001, 0.0018, 0.004)) * (1.0 - day) * uNightFill * (0.55 + 0.45 * shadow);

  // --- ocean glint ---
  vec3 H = normalize(L + V);
#if DETAIL > 1
  // wind-roughened sea: a little animated normal noise breaks the glint into sparkle
  vec3 gN = mix(N, Nm, 0.25);
  if (water > 0.05 && dot(gN, H) > 0.985) {            // only pay for the noise inside the glint itself
    vec3 wq = vPos * 520.0;
    gN += (vec3(vnoise(wq + uTime * 0.35), vnoise(wq.yzx * 1.3 - uTime * 0.28), vnoise(wq.zxy * 0.8 + uTime * 0.22)) - 0.5) * 0.009 * water;
  }
  float ndh = max(dot(normalize(gN), H), 0.0);
#else
  float ndh = max(dot(normalize(mix(N, Nm, 0.25)), H), 0.0);
#endif
  float spec = pow(ndh, 520.0) * 0.6 + pow(ndh, 48.0) * 0.045;
  float fres = pow(1.0 - max(dot(N, V), 0.0), 4.0);
  lit += sunCol * spec * water * shadow * day * (0.5 + 0.8 * fres) * smoothstep(0.0, 0.25, dot(N, V));

  // --- city lights (sampled now, composited after the overlay) ---
#if DETAIL > 0
  vec3 nl = texture2D(uNight, vUv).rgb;
#else
  vec3 nl = vec3(0.0);                                  // software/low-end path: skip the fetch on the day side
  if (day < 0.995) nl = textureGrad(uNight, vUv, dFdx(vUv), dFdy(vUv)).rgb;
#endif

  // --- data overlay (choropleth) ---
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
  // story channels: x = lockdown (lights dim), y = belief (amber narrative haze), z = fog of war (poor data)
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
  float oa = ov.a * uOverlay * landMask * (1.0 - aux.z * (0.25 + 0.5 * fogGrain));
  vec3 oc = ov.a > 1e-4 ? ov.rgb / ov.a : vec3(0.0);
  float glowNight = 0.0;
  if (oa > 0.002) {
    float lum = luma(lit);
    float edge = exp(-dpx * 0.6);                    // tight inner glow hugging the border
    float edgeWide = exp(-dpx * 0.085);              // broad falloff toward the interior
    // 1. colourise the terrain, keeping its luminance structure (satellite detail stays readable)
    float ocl = max(luma(oc), 0.08);
    vec3 colorized = mix(oc / ocl, vec3(1.0), 0.12) * (lum * 0.9 + 0.012);
    float fill = oa * mix(0.14, 0.6, val) * mix(0.62, 1.0, edgeWide);
    lit = mix(lit, colorized, clamp(fill, 0.0, 0.9));
    // 2. isolines of the border-distance field marching inward; density and brightness rise with the value
    float iso = 0.0;
#ifdef HIRES_ID
    float ph = dpx * mix(0.22, 0.62, val) - uTime * 0.12;
    float fw = fwidth(ph);
    float lineW = 0.1 + fw;
    iso = (1.0 - smoothstep(lineW * 0.5, lineW, abs(fract(ph) - 0.5))) * (1.0 - smoothstep(0.25, 0.6, fw));
    iso *= exp(-dpx * 0.035) * smoothstep(0.6, 2.0, dpx) * uPattern;
#endif
    // 3. emissive: border glow always, interior only for genuinely hot values (these are what bloom)
    float hot = smoothstep(0.5, 1.0, val);
    float breathe = 0.85 + 0.15 * sin(uTime * 1.7 + val * 9.0);
    float nightK = 1.0 - day;
    float em = edge * (0.3 + 0.9 * val) + iso * (0.1 + 0.6 * val) + hot * hot * mix(0.42, 0.045, nightK) * breathe * mix(0.35, 1.0, edgeWide);
    lit += oc * oa * em * mix(0.5, 1.0, nightK);
    // 4. night side: a soft data glow so countries read in the dark, modulated by terrain
    glowNight = oa * (0.018 + 0.06 * val) * nightK;
    lit += oc * glowNight * (0.22 + 2.4 * luma(albedo)) * mix(0.7, 1.3, edgeWide);
  }

  // --- city lights: sparkle through, picking up the data colour in affected countries ---
  float warm = max(nl.r - nl.b * 1.15, 0.0);                                   // the map's land base is blue; lights are warm
  vec3 lights = (pow(warm, 0.8) * vec3(1.0, 0.74, 0.42) * 3.4 + nl * 0.5) * uNightGain;
  lights *= (1.0 - day) * (1.0 - day) * (1.0 - cloudAbove * 0.65);
  // lockdown: the cities go dark — what remains is sparse and cold
  lights = mix(lights, luma(lights) * vec3(0.55, 0.72, 1.0) * 0.16, aux.x);
  lights = mix(lights, luma(lights) * (oc * 1.6 + 0.25), clamp(oa * 0.75, 0.0, 0.8));
  lit += lights * mix(0.35, 1.0, land);

  // --- belief haze: amber, drifting, independent of the infection layer (a rumour needs no virus beneath it) ---
  if (aux.y > 0.004) {
    vec3 bq = vPos * 11.0;
    float bn = vnoise(bq + vec3(uTime * 0.03, 0.0, uTime * 0.021)) * 0.6 + vnoise(bq * 3.1 - uTime * 0.05) * 0.4;
    float wisp = smoothstep(0.3, 0.75, bn + aux.y * 0.22);
    float edge = exp(-dpx * 0.07);                                             // gathers along the borders it has crossed
    float haze = aux.y * (0.25 + 0.75 * wisp) * landMask;
    vec3 amber = vec3(1.0, 0.55, 0.1);
    lit = mix(lit, amber * (luma(lit) * 1.1 + 0.02), haze * 0.5);
    lit += amber * haze * (0.03 + 0.1 * wisp * wisp + 0.08 * edge) * mix(1.0, 0.35, day);
  }

  // --- selection / hover fill: animated hatch + inner rim ---
  if (flag > 0.003) {
    float hatch = smoothstep(0.35, 0.65, abs(fract((vUv.x * 2.0 + vUv.y) * 220.0 - uTime * 0.35) - 0.5) * 2.0);
    float pulse = 0.75 + 0.25 * sin(uTime * 3.2);
    float inner = exp(-dpx * 0.25);
    lit += vec3(0.31, 0.85, 1.0) * flag * landMask * (0.02 + 0.05 * hatch * pulse + 0.22 * inner);
  }

  // --- atmosphere seen against the surface ---
  float rim = pow(1.0 - max(dot(N, V), 0.0), 2.6);
  vec3 skyCol = mix(vec3(1.0, 0.45, 0.22), vec3(0.28, 0.56, 1.0), smoothstep(-0.1, 0.3, ndl));
  lit += skyCol * rim * (0.04 + 0.38 * day);
  lit += vec3(0.07, 0.12, 0.26) * pow(rim, 1.6) * (1.0 - day) * 0.22 * uNightFill;        // moonlit limb
  lit = mix(lit, vec3(0.32, 0.52, 0.9) * (0.5 + 0.5 * diff), 0.055 * day);

  // --- graticule (ops-room reference grid) ---
#if DETAIL > 0
  if (uGrid > 0.0) {
    vec2 gg = vec2(vUv.x * 24.0, vUv.y * 12.0);
    vec2 gw = fwidth(gg) * 1.2;
    vec2 gl = abs(fract(gg - 0.5) - 0.5) / max(gw, vec2(1e-5));
    float grid = (1.0 - min(min(gl.x, gl.y), 1.0)) * smoothstep(0.02, 0.3, cosLat);
    lit += vec3(0.31, 0.85, 1.0) * grid * uGrid * (1.0 - 0.6 * day) * mix(1.0, 0.3, smoothstep(2.8, 4.6, length(cameraPosition)));   // a wide shot is a planet, not a wire ball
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
uniform float uCloudShift, uCloudOpacity;
varying vec2 vUv;
varying vec3 vPos;
void main(){
  vec3 N = normalize(vPos);
  vec3 L = uSun;
  vec3 V = normalize(cameraPosition - vPos);
#ifdef CIRRUS
  // thin high-altitude veil: the same map, re-projected, stretched along the jet streams and drifting faster
  vec2 uv = vec2(vUv.x * 2.0 + uCloudShift * 5.0 + 0.37, vUv.y * 1.35 - 0.17);
  float a = (texture2D(uClouds, uv).a + texture2D(uClouds, uv + vec2(0.012, 0.0)).a + texture2D(uClouds, uv - vec2(0.012, 0.0)).a) / 3.0;
  a *= texture2D(uClouds, vUv * vec2(1.0, 1.0) + vec2(uCloudShift * 2.0 + 0.61, 0.0)).a * 0.6 + 0.25;
  a = smoothstep(0.25, 1.0, a) * 0.34 * smoothstep(0.02, 0.2, 1.0 - abs(N.y));
  float occ = 0.0;
#else
  vec2 uv = vUv + vec2(uCloudShift, 0.0);
  float a = texture2D(uClouds, uv).a;
  #if DETAIL > 0
  float d1 = texture2D(uClouds, uv * vec2(5.0, 4.0) + vec2(uCloudShift * 2.0, 0.13)).a;
  a *= mix(1.0, 0.55 + 0.9 * d1, 0.4 * (1.0 - a * 0.6));
  vec3 T = normalize(cross(vec3(0.0, 1.0, 0.0), N) + vec3(1e-5, 0.0, 0.0));
  vec3 B = cross(N, T);
  float cosLat = max(sqrt(max(1.0 - N.y * N.y, 0.0)), 0.15);
  vec2 so = vec2(dot(L, T) / (2.0 * cosLat), dot(L, B)) * 0.003;
  float occ = texture2D(uClouds, uv + so).a;
  #else
  float occ = a;
  #endif
  a = clamp(a * 1.05, 0.0, 1.0); a = a * a * (3.0 - 2.0 * a) * 0.88;
#endif
  float ndl = dot(N, L);
  float day = smoothstep(-0.2, 0.25, ndl);
  vec3 sunCol = mix(vec3(1.0, 0.38, 0.14), vec3(1.0, 0.97, 0.94), smoothstep(-0.08, 0.4, ndl));
  float shade = 1.0 - 0.45 * occ * a;
  vec3 col = sunCol * (clamp(ndl * 0.9 + 0.2, 0.0, 1.0) * 1.12 * shade) + vec3(0.012, 0.018, 0.035) + vec3(0.03, 0.045, 0.085) * (1.0 - day);      // moonlit cloud tops
  float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0);
  float alpha = a * uCloudOpacity * (0.34 + 0.66 * day) * (1.0 - 0.5 * rim);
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
  vec3 pc = C + d * tca;
  float r = length(pc);
  float alt = max(r - 1.0, 0.0);
  vec3 n = pc / max(r, 1e-4);
  float sunAmt = dot(n, uSun);
  float day = smoothstep(-0.28, 0.32, sunAmt);
  float tw = smoothstep(-0.12, 0.36, sunAmt);
  float fadeOut = 1.0 - smoothstep(0.1, 0.135, alt);                               // fade before the shell edge
  float lo = exp(-alt / 0.0075), mid = exp(-alt / 0.022), hi = exp(-alt / 0.062);
  vec3 cLo = mix(vec3(1.0, 0.42, 0.14), vec3(0.62, 0.82, 1.0), tw);                // bright, slightly whiter horizon line
  vec3 cMid = mix(vec3(1.0, 0.34, 0.1), vec3(0.22, 0.5, 1.0), tw);
  vec3 cHi = mix(vec3(0.7, 0.25, 0.2), vec3(0.16, 0.3, 0.95), tw);
  vec3 c = (cLo * lo * 0.34 + cMid * mid * 0.56 + cHi * hi * 0.13) * (day * 1.25 + 0.03);
  float mie = pow(max(dot(d, uSun), 0.0), 10.0);
  c += vec3(1.0, 0.62, 0.34) * mie * (mid * 0.6 + hi * 0.12) * 1.6 * smoothstep(-0.5, 0.1, sunAmt);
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
