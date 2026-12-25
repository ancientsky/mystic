// City-level infection glows: up to ~1500 soft additive embers lying on the surface. Each setCityGlows() call
// replaces the whole list; intensities/radii cross-fade on the GPU between the previous and the new list
// (matched by index — keep the order stable between calls).
import { InstancedBufferGeometry, InstancedBufferAttribute, BufferAttribute, Mesh, ShaderMaterial, AdditiveBlending,
  DynamicDrawUsage, Vector3 } from '../../vendor/three.bundle.js';
import { latLonToVec3 } from './geo.js';
import { SURFACE } from './shaders/surface.glsl.js';

const vert = /* glsl */`
precision highp float;
precision highp int;
attribute vec3 aPos; attribute vec4 aG;     // prev intensity, prev radius, next intensity, next radius
attribute float aSeed;
uniform float uMix, uTime, uMinSize;
varying vec2 vQ; varying float vI; varying float vVis; varying float vSeed; varying float vDay;
uniform vec3 uSun;
${SURFACE}
void main(){
  float I = mix(aG.x, aG.z, uMix), R = mix(aG.y, aG.w, uMix);
  vI = I; vQ = position.xy; vSeed = aSeed;
  if (I < 0.004) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vec3 P = surfPoint(aPos);
#ifdef PLANAR
  vDay = 0.0;
#else
  vDay = smoothstep(-0.1, 0.3, dot(P, uSun));
#endif
  // keep tiny embers at least ~uMinSize of the view so they never vanish into sub-pixel flicker
  float size = max(R, uMinSize * distance(cameraPosition, P));
  vec3 w = surfDecal(P, position.xy, size);
  vVis = surfVis(w);
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;
const frag = /* glsl */`
precision highp float;
uniform float uTime, uGain;
varying vec2 vQ; varying float vI; varying float vVis; varying float vSeed; varying float vDay;
void main(){
  float r2 = dot(vQ, vQ);
  if (r2 > 1.0) discard;
  float flick = 0.86 + 0.14 * sin(uTime * (1.3 + vSeed * 2.4) + vSeed * 40.0);
  float body = exp(-r2 * 4.5) * (1.0 - r2);
  float core = exp(-r2 * 36.0);
  // ember ramp: deep red halo → orange → white-hot core as intensity rises
  vec3 halo = mix(vec3(0.9, 0.1, 0.06), vec3(1.0, 0.34, 0.1), vI);
  vec3 hot = mix(vec3(1.0, 0.5, 0.16), vec3(1.0, 0.93, 0.8), vI * vI);
  vec3 c = halo * body * (0.25 + 0.75 * vI) + hot * core * (0.5 + 2.4 * vI * vI);
  gl_FragColor = vec4(c * flick * uGain * mix(1.0, 0.4, vDay) * smoothstep(0.0, 0.06, vVis), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function createGlows(max, { planar = null, sun = new Vector3(1, 0, 0), project = (lat, lon, out) => latLonToVec3(lat, lon, 1, out), unitsPerKm = 1 / 6371 } = {}) {
  const g = new InstancedBufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), 3));
  g.setIndex([0, 1, 2, 2, 1, 3]);
  const pos = new InstancedBufferAttribute(new Float32Array(max * 3), 3); pos.setUsage(DynamicDrawUsage);
  const gl = new InstancedBufferAttribute(new Float32Array(max * 4), 4); gl.setUsage(DynamicDrawUsage);
  const seed = new InstancedBufferAttribute(new Float32Array(max), 1);
  for (let i = 0; i < max; i++) seed.array[i] = (i * 0.61803398875) % 1;
  g.setAttribute('aPos', pos); g.setAttribute('aG', gl); g.setAttribute('aSeed', seed);
  g.instanceCount = 0;
  const uniforms = { uMix: { value: 1 }, uTime: { value: 0 }, uGain: { value: 1 }, uMinSize: { value: 0.0016 }, uSun: { value: sun }, ...(planar || {}) };
  const mesh = new Mesh(g, new ShaderMaterial({ uniforms, vertexShader: vert, fragmentShader: frag, defines: planar ? { PLANAR: 1 } : {},
    transparent: true, depthWrite: false, depthTest: !!planar, blending: AdditiveBlending }));
  mesh.frustumCulled = false; mesh.renderOrder = 5.5; mesh.matrixAutoUpdate = false;
  const _v = new Vector3();
  let count = 0, mix = 1;
  return {
    mesh, max,
    setCityGlows(list) {
      const arr = Array.isArray(list) ? list : [];
      const n = Math.min(max, arr.length), a = gl.array, p = pos.array, m = uniforms.uMix.value;
      for (let i = 0; i < Math.max(n, count); i++) {
        // freeze the currently displayed state as "prev"
        a[i * 4] = a[i * 4] + (a[i * 4 + 2] - a[i * 4]) * m; a[i * 4 + 1] = a[i * 4 + 1] + (a[i * 4 + 3] - a[i * 4 + 1]) * m;
        const c = i < n ? arr[i] : null;
        if (c && typeof c.lat === 'number' && typeof c.lon === 'number') {
          project(c.lat, c.lon, _v);
          const moved = i >= count || Math.abs(p[i * 3] - _v.x) + Math.abs(p[i * 3 + 1] - _v.y) + Math.abs(p[i * 3 + 2] - _v.z) > 1e-4;
          if (moved) { a[i * 4] = 0; p[i * 3] = _v.x; p[i * 3 + 1] = _v.y; p[i * 3 + 2] = _v.z; }      // new place: fade in from nothing
          a[i * 4 + 2] = Math.min(1, Math.max(0, +c.intensity || 0));
          a[i * 4 + 3] = Math.min(400, Math.max(2, +c.radiusKm || 25)) * unitsPerKm;
          if (moved) a[i * 4 + 1] = a[i * 4 + 3];
        } else { a[i * 4 + 2] = 0; a[i * 4 + 3] = a[i * 4 + 1]; }
      }
      count = Math.max(n, count); mix = 0;
      g.instanceCount = count;
      pos.needsUpdate = true; gl.needsUpdate = true;
    },
    update(dt, time) {
      uniforms.uTime.value = time;
      if (mix < 1) { mix = Math.min(1, mix + dt / 0.9); uniforms.uMix.value = mix * mix * (3 - 2 * mix); }
    },
    setGain(v) { uniforms.uGain.value = v; },
    dispose() { g.dispose(); mesh.material.dispose(); },
  };
}
