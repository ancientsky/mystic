// Vertex-shader chunk that lets every overlay (decals, pillars, arcs, icons, glows) live either on the unit globe
// or on the planar theatre table (#define PLANAR). In planar mode instance positions are table-space (x, ·, z) and
// the ground height comes from the county-ID texture + animated county data, so overlays ride the prisms.
export const SURFACE = /* glsl */`
#ifdef PLANAR
uniform sampler2D uTId, uTData;
uniform vec4 uTView;          // x0, z0 (north-west corner), 1/width, 1/depth
uniform vec2 uTIdSize;
uniform vec3 uTHeight;        // base height, value gain, selection lift
uniform float uTLayerA, uTLayerB, uTLayerMix, uTIntro, uTExag;
uniform sampler2D uRelief;
float countyValue(int id, float layer){
  if (layer < 0.0) return 0.0;
  float b = texelFetch(uTData, ivec2(id, int(layer + 0.5)), 0).r;
  return b > 0.0 ? (b * 255.0 - 1.0) / 254.0 : 0.0;
}
float countyHeight(int id){
  if (id == 0 || id > 250) return 0.0;                  // ocean / context land
  float v = countyValue(id, uTLayerA);
  if (uTLayerMix < 0.999) v = mix(countyValue(id, uTLayerB), v, uTLayerMix);
  float flag = texelFetch(uTData, ivec2(id, 7), 0).r;
  return (uTHeight.x + uTHeight.y * v + uTHeight.z * flag) * uTIntro;
}
float groundH(vec2 xz){
  vec2 uv = (xz - uTView.xy) * uTView.zw;
  if (uv.x < 0.0 || uv.x >= 1.0 || uv.y < 0.0 || uv.y >= 1.0) return 0.0;
  vec2 t = texelFetch(uTId, ivec2(uv * uTIdSize), 0).rg;
  return countyHeight(int(t.r * 255.0 + 0.5)) * t.g + textureLod(uRelief, uv, 0.0).r * uTExag * uTIntro;      // prism top + terrain relief
}
float reliefH(vec2 xz){ return textureLod(uRelief, (xz - uTView.xy) * uTView.zw, 0.0).r * uTExag * uTIntro; }
vec3 surfPoint(vec3 p){ return vec3(p.x, groundH(p.xz), p.z); }
void surfFrame(vec3 P, out vec3 T, out vec3 B, out vec3 N){ T = vec3(1.0, 0.0, 0.0); B = vec3(0.0, 0.0, -1.0); N = vec3(0.0, 1.0, 0.0); }
vec3 surfDecal(vec3 P, vec2 q, float size){ return P + vec3(q.x, 0.0, -q.y) * size + vec3(0.0, 0.006, 0.0); }
float surfVis(vec3 w){ return 1.0; }
vec3 surfLift(vec3 P, float h){ return P + vec3(0.0, h, 0.0); }
#else
vec3 surfPoint(vec3 p){ return p; }
void surfFrame(vec3 P, out vec3 T, out vec3 B, out vec3 N){
  N = P; T = normalize(cross(vec3(0.0, 1.0, 0.0), P) + vec3(1e-5, 0.0, 0.0)); B = cross(P, T);
}
vec3 surfDecal(vec3 P, vec2 q, float size){
  vec3 T, B, N; surfFrame(P, T, B, N);
  return normalize(P + (T * q.x + B * q.y) * size) * 1.0018;            // hug the sphere
}
float surfVis(vec3 w){ return dot(w, cameraPosition) - 1.0; }
vec3 surfLift(vec3 P, float h){ return P * (1.0 + h); }
#endif
`;
