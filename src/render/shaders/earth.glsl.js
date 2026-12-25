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
uniform sampler2D uDay, uNight, uNormal, uSpec, uClouds, uId, uData, uRamp;
uniform vec2 uIdSize;
uniform vec3 uSun;
uniform float uTime, uCloudShift, uCloudOpacity;
uniform float uLayerA, uLayerB, uLayerMix, uOverlay, uGrid, uNightGain, uRelief;
varying vec2 vUv;
varying vec3 vPos;

int idAt(int x, int y){ return int(texelFetch(uId, ivec2(x, y), 0).r * 255.0 + 0.5); }

vec4 layerColor(int id, float layer){
  if (layer < 0.0) return vec4(0.0);
  float b = texelFetch(uData, ivec2(id, int(layer + 0.5)), 0).r;
  if (b <= 0.0) return vec4(0.0);
  float v = (b * 255.0 - 1.0) / 254.0;
  vec4 c = texture2D(uRamp, vec2(v * (255.0 / 256.0) + 0.5 / 256.0, (layer + 0.5) / 8.0));
  if (layer > 5.5) c.a *= 0.62 + 0.38 * sin(uTime * (3.0 + 5.0 * v));          // 'alert' pulses, faster when hotter
  c.rgb *= 1.0 + 0.6 * v * v * v;                                              // hottest values reach bloom range
  return vec4(c.rgb * c.a, c.a);
}
// xyz = premultiplied overlay colour, w = alpha; flag returned through out param
vec4 overlayAt(int id, out float flag){
  flag = 0.0;
  if (id == 0) return vec4(0.0);
  flag = texelFetch(uData, ivec2(id, 7), 0).r;
  vec4 a = layerColor(id, uLayerA);
  if (uLayerMix < 0.999) a = mix(layerColor(id, uLayerB), a, uLayerMix);
  return a;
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

#if DETAIL > 0
  vec3 nm = texture2D(uNormal, vUv).xyz * 2.0 - 1.0;
  nm.xy *= uRelief;
  vec3 Nm = normalize(T * nm.x + B * nm.y + N * nm.z);
#else
  vec3 Nm = N;
#endif
  float water = texture2D(uSpec, vUv).r;
  float land = 1.0 - water;
  vec3 albedo = texture2D(uDay, vUv).rgb;
  albedo = pow(albedo, vec3(1.08)) * 1.12;
  albedo = mix(albedo, albedo * vec3(0.72, 0.86, 1.05), water * 0.45);          // deepen the oceans a touch

  // --- clouds: shadow cast on the ground (sample displaced toward the sun) ---
  vec2 cuv = vUv + vec2(uCloudShift, 0.0);
#if DETAIL > 0
  float cloudAbove = texture2D(uClouds, cuv).a * uCloudOpacity;
#else
  float cloudAbove = 0.0;
#endif
  float shadow = 1.0;
#ifdef CLOUD_SHADOWS
  vec2 so = vec2(dot(L, T) / (2.0 * cosLat), dot(L, B)) * 0.0045;
  float cs = texture2D(uClouds, cuv + so).a;
  shadow = 1.0 - cs * 0.5 * uCloudOpacity;
#endif

  // --- direct light ---
  float diff = clamp(dot(Nm, L) * 0.85 + 0.15 * ndl + 0.04, 0.0, 1.0);
  diff = mix(diff, clamp(ndl, 0.0, 1.0), water * 0.8);                             // keep oceans smooth
  vec3 lit = albedo * (diff * sunCol * 1.3 * shadow);
  lit += albedo * vec3(0.016, 0.024, 0.045) * (1.0 + 2.0 * day);                    // moonlight / sky fill

  // --- ocean glint ---
  vec3 H = normalize(L + V);
  float ndh = max(dot(normalize(mix(N, Nm, 0.25)), H), 0.0);
  float spec = pow(ndh, 320.0) * 0.75 + pow(ndh, 40.0) * 0.05;
  float fres = pow(1.0 - max(dot(N, V), 0.0), 4.0);
  lit += sunCol * spec * water * shadow * day * (0.5 + 0.8 * fres) * smoothstep(0.0, 0.25, dot(N, V));

  // --- city lights ---
#if DETAIL > 0
  vec3 nl = texture2D(uNight, vUv).rgb;
#else
  vec3 nl = vec3(0.0);                                  // software/low-end path: skip the fetch on the day side
  if (day < 0.995) nl = textureGrad(uNight, vUv, dFdx(vUv), dFdy(vUv)).rgb;
#endif

  // --- data overlay (choropleth) ---
  vec2 st = vec2(vUv.x, 1.0 - vUv.y) * uIdSize - 0.5;
  ivec2 sz = ivec2(uIdSize);
  ivec2 i0 = ivec2(floor(st));
  int x0 = (i0.x + sz.x) % sz.x;
  int y0 = clamp(i0.y, 0, sz.y - 1);
  float flag;
#ifdef SMOOTH_FILL
  vec2 f = fract(st);
  int x1 = (x0 + 1) % sz.x;
  int y1 = min(y0 + 1, sz.y - 1);
  int a = idAt(x0, y0), b = idAt(x1, y0), c = idAt(x0, y1), d = idAt(x1, y1);
  vec4 ov;
  if (a == b && a == c && a == d) { ov = overlayAt(a, flag); }
  else {
    float fa, fb, fc, fd;
    vec4 oa = overlayAt(a, fa), ob = overlayAt(b, fb), oc = overlayAt(c, fc), od = overlayAt(d, fd);
    ov = mix(mix(oa, ob, f.x), mix(oc, od, f.x), f.y);
    flag = mix(mix(fa, fb, f.x), mix(fc, fd, f.x), f.y);
  }
#else
  vec4 ov = overlayAt(idAt(x0, y0), flag);
#endif
  float landMask = mix(0.07, 1.0, smoothstep(0.25, 0.75, land));
  float oa = ov.a * uOverlay * landMask;
  vec3 ovCol = ov.a > 1e-4 ? ov.rgb / ov.a : vec3(0.0);
  float terrain = 0.5 + 1.1 * luma(albedo);
  float g = luma(lit);
  // day side: the country is re-tinted (multiply-style) so terrain stays readable; night side: it glows
  vec3 tinted = ovCol * min(g * 0.9 + 0.03, 0.5) * mix(0.8, 1.1, min(luma(albedo) * 1.6, 1.0));
  lit = mix(lit, tinted, oa * 0.8);
  lit += ovCol * oa * min(terrain, 1.0) * mix(0.5, 0.1, day);

  // --- city lights (added after the overlay so they sparkle through tinted countries) ---
  float warm = max(nl.r - nl.b * 1.15, 0.0);                                   // the map's land base is blue; lights are warm
  vec3 lights = (pow(warm, 0.8) * vec3(1.0, 0.74, 0.42) * 3.4 + nl * 0.5) * uNightGain;
  lights *= (1.0 - day) * (1.0 - day) * (1.0 - cloudAbove * 0.65);
  lit += lights * mix(0.35, 1.0, land) * (1.0 - 0.45 * oa);

  // --- selection / hover fill: animated hatch ---
  if (flag > 0.003) {
    float hatch = smoothstep(0.35, 0.65, abs(fract((vUv.x * 2.0 + vUv.y) * 220.0 - uTime * 0.35) - 0.5) * 2.0);
    float pulse = 0.75 + 0.25 * sin(uTime * 3.2);
    lit += vec3(0.31, 0.85, 1.0) * flag * landMask * (0.025 + 0.06 * hatch * pulse);
  }

  // --- atmosphere seen against the surface ---
  float rim = pow(1.0 - max(dot(N, V), 0.0), 2.6);
  vec3 skyCol = mix(vec3(1.0, 0.45, 0.22), vec3(0.28, 0.56, 1.0), smoothstep(-0.1, 0.3, ndl));
  lit += skyCol * rim * (0.04 + 0.38 * day);
  lit = mix(lit, vec3(0.32, 0.52, 0.9) * (0.5 + 0.5 * diff), 0.055 * day);

  // --- graticule (ops-room reference grid) ---
#if DETAIL > 0
  if (uGrid > 0.0) {
    vec2 gg = vec2(vUv.x * 24.0, vUv.y * 12.0);
    vec2 gw = fwidth(gg) * 1.2;
    vec2 gl = abs(fract(gg - 0.5) - 0.5) / max(gw, vec2(1e-5));
    float grid = (1.0 - min(min(gl.x, gl.y), 1.0)) * smoothstep(0.02, 0.3, cosLat);
    lit += vec3(0.31, 0.85, 1.0) * grid * uGrid * (1.0 - 0.6 * day);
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
  float ndl = dot(N, L);
  float day = smoothstep(-0.2, 0.25, ndl);
  vec3 sunCol = mix(vec3(1.0, 0.38, 0.14), vec3(1.0, 0.97, 0.94), smoothstep(-0.08, 0.4, ndl));
  float shade = 1.0 - 0.45 * occ * a;
  vec3 col = sunCol * (clamp(ndl * 0.9 + 0.2, 0.0, 1.0) * 1.12 * shade) + vec3(0.012, 0.018, 0.035);
  float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0);
  float alpha = a * uCloudOpacity * (0.2 + 0.8 * day) * (1.0 - 0.5 * rim);
  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export const atmoVert = /* glsl */`
varying vec3 vPos;
void main(){ vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

// Analytic limb glow: density falls off exponentially with the altitude of the view ray's closest approach.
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
  float dens = exp(-alt / 0.018) * 0.6 + exp(-alt / 0.06) * 0.12;
  dens *= 1.0 - smoothstep(0.1, 0.135, alt);                                      // fade before the shell edge
  float day = smoothstep(-0.28, 0.32, sunAmt);
  vec3 col = mix(vec3(1.0, 0.36, 0.12), vec3(0.24, 0.52, 1.0), smoothstep(-0.12, 0.36, sunAmt));
  float mie = pow(max(dot(d, uSun), 0.0), 10.0);
  vec3 c = col * dens * (day * 1.25 + 0.035) + vec3(1.0, 0.62, 0.34) * mie * dens * 1.6 * smoothstep(-0.5, 0.1, sunAmt);
  gl_FragColor = vec4(c * uStrength, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
