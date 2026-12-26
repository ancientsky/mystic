// Ground decals: persistent hotspots (beacon + shockwave rings + light pillar) and one-shot pulses.
import { InstancedBufferGeometry, InstancedBufferAttribute, BufferAttribute, Mesh, ShaderMaterial, AdditiveBlending,
  DynamicDrawUsage, Vector3 } from '../../vendor/three.bundle.js';
import { latLonToVec3, damp, hashStr } from './geo.js';
import { SURFACE } from './shaders/surface.glsl.js';

const HOT_KIND = { outbreak: 0, cluster: 1, variant: 2, contained: 3 };
const PULSE_KIND = { alert: 0, spillover: 1, success: 2, 'nuke-level-bad': 3, arrive: 4 };
const PULSE_DEF = [ // duration (s), size (globe radii)
  [1.7, 0.085], [3.8, 0.2], [1.9, 0.1], [6.0, 0.46], [0.9, 0.05],
];
const MAX_PULSES = 48;

const decalVert = /* glsl */`
precision highp float;
precision highp int;
attribute vec3 aPos; attribute vec4 aP;
uniform float uScale, uTime;
varying vec2 vQ; varying vec4 vP; varying float vVis; varying float vAge;
${SURFACE}
#ifdef PULSE
const float SIZE[5] = float[5](${PULSE_DEF.map(d => d[1].toFixed(3)).join(', ')});
#endif
void main(){
#ifdef PULSE
  float age = (uTime - aP.x) / max(aP.y, 0.01);
  vAge = age;
  if (age < 0.0 || age > 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  float size = SIZE[int(aP.z + 0.5)] * aP.w * mix(0.8, 1.0, uScale);
#else
  vAge = 0.0;
  if (aP.w < 0.004) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  float size = (0.03 + 0.062 * aP.x) * uScale;
#endif
  vec3 w = surfDecal(surfPoint(aPos), position.xy, size);
  vVis = surfVis(w);
  vQ = position.xy; vP = aP;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;

const hotFrag = /* glsl */`
precision highp float;
uniform float uTime;
varying vec2 vQ; varying vec4 vP; varying float vVis;
const vec3 COL[4] = vec3[4](vec3(1.0, 0.22, 0.3), vec3(1.0, 0.66, 0.22), vec3(0.95, 0.3, 1.0), vec3(0.3, 1.0, 0.71));
void main(){
  float r = length(vQ);
  if (r > 1.0) discard;
  float I = vP.x; int kind = int(vP.y + 0.5); float seed = vP.z;
  vec3 col = COL[kind];
  float aa = fwidth(r) * 1.5 + 0.004;
  float core = exp(-r * r * 160.0) * 3.2 + exp(-r * r * 18.0) * (0.25 + 0.45 * I);
  float rings = 0.0;
  if (kind == 3) {                                   // contained: calm, steady double ring
    float br = 0.5 + 0.5 * sin(uTime * 1.4 + seed * 6.28);
    rings += (1.0 - smoothstep(0.0, aa + 0.012, abs(r - 0.42))) * (0.55 + 0.25 * br);
    rings += (1.0 - smoothstep(0.0, aa + 0.008, abs(r - 0.62))) * 0.25;
    core *= 0.6;
  } else {
    float speed = 0.28 + 0.55 * I;
    for (int i = 0; i < 3; i++) {
      float ph = fract(uTime * speed + seed + float(i) / 3.0);
      float rr = 0.1 + ph * 0.88;
      rings += (1.0 - smoothstep(0.0, aa + 0.02 + 0.03 * ph, abs(r - rr))) * pow(1.0 - ph, 1.6) * (0.5 + 0.8 * I);
    }
    rings += (1.0 - smoothstep(0.0, aa + 0.01, abs(r - 0.17))) * 0.7;
    if (kind == 2) {                                 // variant: rotating segmented ring
      float ang = atan(vQ.y, vQ.x) / 6.2831853 + uTime * 0.12;
      float dash = smoothstep(0.42, 0.5, abs(fract(ang * 10.0) - 0.5) * 2.0);
      rings += (1.0 - smoothstep(0.0, aa + 0.016, abs(r - 0.52))) * dash * 1.2;
    }
  }
  float fade = (1.0 - smoothstep(0.86, 1.0, r)) * smoothstep(0.0, 0.06, vVis) * vP.w;
  vec3 c = (col * rings * 1.5 + mix(col, vec3(1.0), 0.55) * core) * fade;
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const pulseFrag = /* glsl */`
precision highp float;
uniform float uTime;
varying vec2 vQ; varying vec4 vP; varying float vVis; varying float vAge;
const vec3 COL[5] = vec3[5](vec3(1.0, 0.68, 0.25), vec3(1.0, 0.16, 0.24), vec3(0.3, 1.0, 0.71), vec3(1.0, 0.36, 0.14), vec3(0.31, 0.85, 1.0));
float ring(float r, float rr, float w){ return (1.0 - smoothstep(0.0, w, abs(r - rr))); }
float eo(float a){ a = clamp(a, 0.0, 1.0); return 1.0 - (1.0 - a) * (1.0 - a) * (1.0 - a); }
void main(){
  float r = length(vQ);
  if (r > 1.0) discard;
  float a = clamp(vAge, 0.0, 1.0); int kind = int(vP.z + 0.5);
  vec3 col = COL[kind];
  float aa = fwidth(r) * 1.5;
  float v = 0.0; vec3 extra = vec3(0.0);
  float fall = (1.0 - a) * (1.0 - a);
  if (kind == 0) {
    v += ring(r, eo(a) * 0.95, aa + 0.035) * fall * 1.6;
    v += ring(r, eo(a - 0.2) * 0.8, aa + 0.02) * fall * step(0.2, a);
    extra += vec3(1.0, 0.9, 0.7) * exp(-r * r * 60.0) * exp(-a * 7.0) * 3.0;
  } else if (kind == 1) {
    for (int i = 0; i < 4; i++) {
      float ai = a * 1.25 - float(i) * 0.14;
      if (ai > 0.0 && ai < 1.0) v += ring(r, eo(ai) * 0.96, aa + 0.05 - 0.008 * float(i)) * (1.0 - ai) * (1.0 - ai) * (1.7 - 0.3 * float(i));
    }
    float ang = atan(vQ.y, vQ.x);
    float spokes = 0.6 + 0.4 * cos(ang * 3.0 + 1.57);                      // tri-lobed, hazard-like
    v += exp(-r * r * 9.0) * (1.0 - a) * (1.0 - a) * (1.0 - a) * 1.1 * spokes;
    extra += vec3(1.0, 0.85, 0.8) * exp(-r * r * 70.0) * exp(-a * 3.5) * 5.0;
    extra += vec3(1.0, 0.75, 0.7) * ring(r, eo(a * 1.25) * 0.96, aa + 0.012) * fall * step(a, 0.8) * 2.0;
  } else if (kind == 2) {
    v += ring(r, eo(a) * 0.92, aa + 0.022) * fall * 1.9;
    v += (1.0 - smoothstep(0.0, eo(a) * 0.92, r)) * (1.0 - a) * (1.0 - a) * (1.0 - a) * 0.4;
    extra += vec3(0.8, 1.0, 0.95) * exp(-r * r * 80.0) * exp(-a * 6.0) * 2.5;
  } else if (kind == 3) {
    float e = eo(a);
    v += ring(r, e * 0.97, aa + 0.07 * (1.0 - a) + 0.01) * (1.0 - a) * 2.4;
    v += ring(r, eo(a * 1.5 - 0.3) * 0.8, aa + 0.03) * fall * step(0.2, a) * 1.2;
    v += ring(r, eo(a * 1.8 - 0.7) * 0.6, aa + 0.02) * fall * step(0.39, a);
    v += (1.0 - smoothstep(0.0, e * 0.97, r)) * pow(1.0 - a, 2.5) * 0.55;
    extra += vec3(1.0, 0.9, 0.8) * exp(-r * r * (40.0 + 300.0 * a)) * exp(-a * 3.0) * 4.0;
  } else {
    v += ring(r, eo(a) * 0.9, aa + 0.05) * fall * 1.8;
    extra += vec3(0.8, 0.95, 1.0) * exp(-r * r * 40.0) * exp(-a * 5.0) * 2.5;
  }
  float fade = (1.0 - smoothstep(0.9, 1.0, r)) * smoothstep(0.0, 0.06, vVis);
  gl_FragColor = vec4((col * v * 1.6 + extra) * fade, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const pillarVert = /* glsl */`
precision highp float;
precision highp int;
attribute vec3 aPos; attribute vec4 aP;   // height, kind, seed, alpha
uniform float uScale;
varying vec2 vQ; varying vec4 vP;
${SURFACE}
void main(){
  vQ = position.xy; vP = aP;
  if (aP.w < 0.004) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vec3 P = surfPoint(aPos);
  vec3 T, B, N; surfFrame(P, T, B, N);
  vec3 side = normalize(cross(N, cameraPosition - P));
  vec3 w = surfLift(P, 0.001 + position.y * aP.x) + side * position.x * 0.0065 * uScale;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;
const pillarFrag = /* glsl */`
precision highp float;
uniform float uTime;
varying vec2 vQ; varying vec4 vP;
const vec3 COL[5] = vec3[5](vec3(1.0, 0.22, 0.3), vec3(1.0, 0.66, 0.22), vec3(0.95, 0.3, 1.0), vec3(0.3, 1.0, 0.71), vec3(1.0, 0.5, 0.3));
void main(){
  float x = vQ.x, y = clamp(vQ.y, 0.0, 1.0);         // multisampling extrapolates past the edge: pow() of a negative is undefined
  float beam = exp(-x * x * 7.0) * 0.35 + exp(-x * x * 160.0) * 1.3;
  float vert = pow(1.0 - y, 1.7) * smoothstep(0.0, 0.03, y);
  float flow = 0.8 + 0.2 * sin(y * 40.0 - uTime * 5.0 + vP.z * 20.0);
  vec3 col = COL[int(vP.y + 0.5)];
  gl_FragColor = vec4(mix(col, vec3(1.0), 0.25) * beam * vert * flow * vP.w * 1.5, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

function quadGeo(max, yFrom0) {
  const g = new InstancedBufferGeometry();
  const y0 = yFrom0 ? 0 : -1;
  g.setAttribute('position', new BufferAttribute(new Float32Array([-1, y0, 0, 1, y0, 0, -1, 1, 0, 1, 1, 0]), 3));
  g.setIndex([0, 1, 2, 2, 1, 3]);
  const pos = new InstancedBufferAttribute(new Float32Array(max * 3), 3); pos.setUsage(DynamicDrawUsage);
  const p = new InstancedBufferAttribute(new Float32Array(max * 4), 4); p.setUsage(DynamicDrawUsage);
  g.setAttribute('aPos', pos); g.setAttribute('aP', p);
  g.instanceCount = 0;
  return { g, pos, p };
}

export function createDecals(tier, { planar = null, project = (lat, lon, out) => latLonToVec3(lat, lon, 1, out) } = {}) {
  const uTime = { value: 0 }, uScale = { value: 1 };
  const pdef = planar ? { PLANAR: 1 } : {};
  let maxHot = tier.maxHotspots;
  const mk = (geo, vs, fs, defines, depthTest, order) => {
    const m = new Mesh(geo, new ShaderMaterial({ uniforms: { uTime, uScale, ...(planar || {}) }, vertexShader: vs, fragmentShader: fs, defines: { ...defines, ...pdef },
      transparent: true, depthWrite: false, depthTest, blending: AdditiveBlending }));
    m.frustumCulled = false; m.renderOrder = order; m.matrixAutoUpdate = false;
    return m;
  };
  let hot = quadGeo(maxHot, false), pil = quadGeo(maxHot + 8, true);
  const pul = quadGeo(MAX_PULSES, false);
  const hotMesh = mk(hot.g, decalVert, hotFrag, {}, !!planar, 6);
  const pulseMesh = mk(pul.g, decalVert, pulseFrag, { PULSE: 1 }, false, 7);
  const pillarMesh = mk(pil.g, pillarVert, pillarFrag, {}, true, 8);
  pul.g.instanceCount = MAX_PULSES;
  for (let i = 0; i < MAX_PULSES; i++) pul.p.array[i * 4] = -1e6;      // start time far in the past → culled

  const recs = new Map();           // id → record
  const list = [];                  // active records (stable objects)
  const flashes = [];               // transient pillars { pos, start, dur, height, kind }
  let unsettled = true, pulseHead = 0, now = 0;
  const _v = new Vector3();

  function setHotspots(arr) {
    for (const r of list) r.tAlpha = 0;
    if (Array.isArray(arr)) for (const h of arr) {
      if (!h || typeof h.lat !== 'number' || typeof h.lon !== 'number') continue;
      const id = String(h.id ?? `${h.lat},${h.lon}`);
      let r = recs.get(id);
      if (!r) {
        if (list.length >= maxHot) continue;
        r = { id, pos: new Vector3(), I: 0, tI: 0, alpha: 0, tAlpha: 1, kind: 0, seed: hashStr(id) };
        recs.set(id, r); list.push(r);
      }
      project(h.lat, h.lon, r.pos);
      r.tI = Math.min(1, Math.max(0, +h.intensity || 0));
      r.kind = HOT_KIND[h.kind] ?? 0;
      r.tAlpha = 1;
    }
    unsettled = true;
  }

  function spawnPulse({ lat, lon, kind = 'alert', scale = 1 }) {
    const k = PULSE_KIND[kind] ?? 0;
    const i = pulseHead; pulseHead = (pulseHead + 1) % MAX_PULSES;
    project(lat, lon, _v);
    pul.pos.array[i * 3] = _v.x; pul.pos.array[i * 3 + 1] = _v.y; pul.pos.array[i * 3 + 2] = _v.z;
    const dur = PULSE_DEF[k][0];
    pul.p.array[i * 4] = now; pul.p.array[i * 4 + 1] = dur; pul.p.array[i * 4 + 2] = k; pul.p.array[i * 4 + 3] = Math.min(4, Math.max(0.2, +scale || 1));
    pul.pos.needsUpdate = true; pul.p.needsUpdate = true;
    if ((k === 1 || k === 3) && flashes.length < 8) {
      flashes.push({ pos: _v.clone(), start: now, dur: dur * 0.7, height: (k === 3 ? 0.5 : 0.26) * Math.min(2, scale), kind: k === 3 ? 4 : 0 });
    }
    return dur;
  }

  function update(dt, time, scale) {
    now = time; uTime.value = time;
    uScale.value = scale;
    if (!unsettled && flashes.length === 0) return;
    const k = damp(4, dt);
    let moving = false, n = 0, m = 0;
    const hp = hot.pos.array, ha = hot.p.array, pp = pil.pos.array, pa = pil.p.array;
    for (let i = list.length - 1; i >= 0; i--) {
      const r = list[i];
      const dA = r.tAlpha - r.alpha, dI = r.tI - r.I;
      if (Math.abs(dA) > 0.003) { r.alpha += dA * k; moving = true; } else r.alpha = r.tAlpha;
      if (Math.abs(dI) > 0.003) { r.I += dI * k; moving = true; } else r.I = r.tI;
      if (r.tAlpha === 0 && r.alpha < 0.01) { recs.delete(r.id); list[i] = list[list.length - 1]; list.pop(); }
    }
    for (let i = 0; i < list.length; i++) {
      const r = list[i];
      hp[n * 3] = r.pos.x; hp[n * 3 + 1] = r.pos.y; hp[n * 3 + 2] = r.pos.z;
      ha[n * 4] = r.I; ha[n * 4 + 1] = r.kind; ha[n * 4 + 2] = r.seed; ha[n * 4 + 3] = r.alpha; n++;
      if (r.kind !== 3 && r.I > 0.12) {
        pp[m * 3] = r.pos.x; pp[m * 3 + 1] = r.pos.y; pp[m * 3 + 2] = r.pos.z;
        pa[m * 4] = 0.03 + 0.2 * r.I * r.I; pa[m * 4 + 1] = r.kind; pa[m * 4 + 2] = r.seed; pa[m * 4 + 3] = r.alpha * Math.min(1, (r.I - 0.12) * 4) * 0.9; m++;
      }
    }
    for (let i = flashes.length - 1; i >= 0; i--) {
      const f = flashes[i], a = (time - f.start) / f.dur;
      if (a >= 1) { flashes[i] = flashes[flashes.length - 1]; flashes.pop(); continue; }
      const grow = 1 - (1 - Math.min(1, a * 4)) ** 3;
      pp[m * 3] = f.pos.x; pp[m * 3 + 1] = f.pos.y; pp[m * 3 + 2] = f.pos.z;
      pa[m * 4] = f.height * grow; pa[m * 4 + 1] = f.kind; pa[m * 4 + 2] = 0.3; pa[m * 4 + 3] = (1 - a) * (1 - a) * 2.2; m++;
    }
    hot.g.instanceCount = n; pil.g.instanceCount = m;
    hot.pos.needsUpdate = true; hot.p.needsUpdate = true; pil.pos.needsUpdate = true; pil.p.needsUpdate = true;
    unsettled = moving;
  }

  return {
    meshes: [hotMesh, pulseMesh, pillarMesh],
    setHotspots, spawnPulse, update,
    setTier(t) {
      if (t.maxHotspots === maxHot) return;
      maxHot = t.maxHotspots;
      hot.g.dispose(); pil.g.dispose();
      hot = quadGeo(maxHot, false); pil = quadGeo(maxHot + 8, true);
      hotMesh.geometry = hot.g; pillarMesh.geometry = pil.g;
      while (list.length > maxHot) { const r = list.pop(); recs.delete(r.id); }
      unsettled = true;
    },
    dispose() { hot.g.dispose(); pil.g.dispose(); pul.g.dispose(); hotMesh.material.dispose(); pulseMesh.material.dispose(); pillarMesh.material.dispose(); },
  };
}
