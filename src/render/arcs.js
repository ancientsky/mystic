// Great-circle arcs: persistent flight routes (one instanced draw call, shader-driven travelling heads) and
// one-shot transits (unit icon + trail, Promise on arrival).
import { InstancedBufferGeometry, InstancedBufferAttribute, BufferAttribute, Mesh, ShaderMaterial, AdditiveBlending,
  DynamicDrawUsage, Vector2, Vector3, DoubleSide } from '../../vendor/three.bundle.js';
import { latLonToVec3, damp, hashStr, clamp } from './geo.js';
import { createBillboards, ICON } from './markers.js';
import { SURFACE } from './shaders/surface.glsl.js';

const arcVert = /* glsl */`
precision highp float;
precision highp int;
#define PI 3.141592653589793
attribute vec3 aFrom; attribute vec3 aTo;
attribute vec4 aP;       // omega (planar: length), height, (flight: load | transit: progress), (flight: infected | transit: kind)
attribute vec2 aQ;       // seed, alpha
uniform vec2 uRes; uniform float uPx, uDensity;
varying float vT; varying float vSide; varying float vHalf; varying vec4 vP; varying vec2 vQ; varying float vFace;
${SURFACE}
float hA, hB;
vec3 arc(float t){
#ifdef PLANAR
  vec3 p = mix(aFrom, aTo, t);
  p.y = mix(hA, hB, clamp(t, 0.0, 1.0)) + 0.012 + aP.y * sin(PI * clamp(t, 0.0, 1.0));
  return p;
#else
  float s = sin(aP.x);
  vec3 p = (sin((1.0 - t) * aP.x) * aFrom + sin(t * aP.x) * aTo) / s;
  return normalize(p) * (1.003 + aP.y * sin(PI * clamp(t, 0.0, 1.0)));
#endif
}
void main(){
  vT = position.x; vSide = position.y; vP = aP; vQ = aQ;
  if (aQ.y < 0.004) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
#ifdef PLANAR
  hA = groundH(aFrom.xz); hB = groundH(aTo.xz);
#endif
  mat4 vp = projectionMatrix * viewMatrix;
  vec3 w0 = arc(position.x);
#ifdef PLANAR
  vFace = 1.0;
#else
  vFace = smoothstep(-0.02, 0.3, dot(normalize(w0), normalize(cameraPosition)));
#endif
  vec4 c0 = vp * vec4(w0, 1.0), c1 = vp * vec4(arc(position.x + 0.015), 1.0);
  if (c0.w < 1e-4 || c1.w < 1e-4) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vec2 d = (c1.xy / c1.w - c0.xy / c0.w) * uRes;
  float l = length(d); d = l > 1e-5 ? d / l : vec2(1.0, 0.0);
#ifdef TRANSIT
  float halfW = 2.1 * uPx + 1.0;
#else
  float halfW = (0.3 + 0.45 * aP.z + 0.35 * aP.w) * uPx * mix(0.7, 1.0, uDensity) + 1.0;
#endif
  vHalf = halfW;
  c0.xy += vec2(-d.y, d.x) * position.y * halfW / uRes * 2.0 * c0.w;
  gl_Position = c0;
}`;
const arcFrag = /* glsl */`
precision highp float;
uniform float uTime, uDensity;
varying float vT; varying float vSide; varying float vHalf; varying vec4 vP; varying vec2 vQ; varying float vFace;
const vec3 TCOL[4] = vec3[4](vec3(0.31, 0.85, 1.0), vec3(0.3, 1.0, 0.71), vec3(1.0, 0.7, 0.28), vec3(0.78, 0.62, 1.0));
void main(){
  float dpx = abs(vSide) * vHalf;
  float across = 1.0 - smoothstep(vHalf - 1.6, vHalf - 0.1, dpx);
  float core = 1.0 - smoothstep(0.0, max(vHalf - 1.2, 0.6), dpx);
  float ends = smoothstep(0.0, 0.05, vT) * (1.0 - smoothstep(0.95, 1.0, vT));
#ifdef TRANSIT
  vec3 col = TCOL[int(vP.w + 0.5)];
  float d = vP.z - vT;
  float trail = d > 0.0 ? exp(-d * 7.0) : 0.0;
  float ahead = d < 0.0 ? (0.5 + 0.5 * step(0.5, fract(vT * 60.0 - uTime * 0.8))) * 0.22 : 0.07;
  vec3 c = col * (ahead + trail * 1.3) + vec3(1.0) * trail * trail * core * 1.3;
  gl_FragColor = vec4(c * across * vQ.y * smoothstep(0.0, 0.02, vT) * (1.0 - smoothstep(0.98, 1.0, vT)), 1.0);
#else
  // layer 1: faint base network (thins out as the scene gets busy); layer 2: bright travelling packets
  float load = vP.z, inf = vP.w;
  float K = max(1.0, floor(vP.x * LEN_K + 0.5) + floor(load * 2.0));
  float x = fract(vT * K - uTime * SPEED - vQ.x * 7.0);
  float head = pow(x, 26.0), tail = pow(x, 5.0) * 0.32;
  vec3 col = mix(vec3(0.25, 0.75, 1.0), vec3(1.0, 0.2, 0.28), smoothstep(0.02, 0.6, inf));
  float base = (0.022 + 0.045 * load) * uDensity * uDensity + 0.11 * inf * mix(0.45, 1.0, uDensity);
  // in a crowded sky only a share of the clean routes carries visible packets; infected routes always do
  float show = max(step(fract(vQ.x * 7.31), 0.15 + 0.85 * uDensity), step(0.02, inf));
  float pk = mix(0.4, 1.0, uDensity) * show;
  vec3 c = col * (base + tail * pk * (0.4 + 0.5 * load + 0.7 * inf)) + mix(col, vec3(1.0), 0.7) * head * core * pk * (1.5 + 1.8 * inf);
  gl_FragColor = vec4(c * across * ends * vQ.y * vFace, 1.0);
#endif
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

function ribbonGeo(segments, max) {
  const g = new InstancedBufferGeometry();
  const pos = new Float32Array((segments + 1) * 2 * 3), idx = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    pos.set([t, -1, 0, t, 1, 0], i * 6);
    if (i < segments) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
  }
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setIndex(idx);
  const mk = (n) => { const a = new InstancedBufferAttribute(new Float32Array(max * n), n); a.setUsage(DynamicDrawUsage); return a; };
  const at = { from: mk(3), to: mk(3), p: mk(4), q: mk(2) };
  g.setAttribute('aFrom', at.from); g.setAttribute('aTo', at.to); g.setAttribute('aP', at.p); g.setAttribute('aQ', at.q);
  g.instanceCount = 0;
  return { g, at };
}
function sphereArc(a, b) {
  const om = clamp(Math.acos(clamp(a.dot(b), -1, 1)), 0.004, Math.PI - 0.02);
  return { om, h: 0.008 + 0.058 * om };
}
const TRANSIT_KIND = { team: 0, vaccine: 1, supply: 2, sample: 3 };
const TRANSIT_ICON = [ICON.team, ICON.vaccine, ICON.supply, ICON.sample];
const MAX_TRANSITS = 48;

export function createArcs(tier, kit, onArrive, { planar = null, project = (lat, lon, out) => latLonToVec3(lat, lon, 1, out), groundAt = null } = {}) {
  const uniforms = { uRes: { value: new Vector2(1, 1) }, uPx: { value: 1 }, uTime: { value: 0 }, uDensity: { value: 1 }, ...(planar || {}) };
  const pdef = planar ? { PLANAR: 1, LEN_K: '3.0', SPEED: '0.32' } : { LEN_K: '1.7', SPEED: '0.2' };
  const arcParams = planar
    ? (a, b) => { const d = Math.max(0.004, Math.hypot(a.x - b.x, a.z - b.z)); return { om: d, h: 0.012 + 0.16 * d }; }
    : sphereArc;
  const mat = (defines) => new ShaderMaterial({ uniforms, vertexShader: arcVert, fragmentShader: arcFrag, defines: { ...defines, ...pdef },
    transparent: true, depthWrite: false, depthTest: true, blending: AdditiveBlending, side: DoubleSide });
  let maxF = tier.maxFlights;
  let fl = ribbonGeo(tier.arcSegments, maxF);
  const flightMesh = new Mesh(fl.g, mat({}));
  flightMesh.frustumCulled = false; flightMesh.renderOrder = 10; flightMesh.matrixAutoUpdate = false;
  const tr = ribbonGeo(64, MAX_TRANSITS);
  const transitMesh = new Mesh(tr.g, mat({ TRANSIT: 1 }));
  transitMesh.frustumCulled = false; transitMesh.renderOrder = 11; transitMesh.matrixAutoUpdate = false;
  const heads = createBillboards(kit, MAX_TRANSITS, 21, planar ? kit.materialFor(planar, true) : kit.material);

  const recs = new Map(), list = [];
  let unsettled = false;
  const transits = [];
  const _v = new Vector3();

  function setFlights(arr) {
    for (const r of list) r.tAlpha = 0;
    if (Array.isArray(arr)) for (const f of arr) {
      if (!f || !Array.isArray(f.from) || !Array.isArray(f.to)) continue;
      const id = String(f.id ?? `${f.from}>${f.to}`);
      let r = recs.get(id);
      if (!r) {
        if (list.length >= maxF) continue;
        r = { id, a: new Vector3(), b: new Vector3(), om: 1, h: 0.1, load: 0, inf: 0, tInf: 0, tLoad: 0, alpha: 0, tAlpha: 1, seed: hashStr(id) };
        recs.set(id, r); list.push(r);
        r.inf = clamp(+f.infected || 0, 0, 1); r.load = clamp(+f.load || 0, 0, 1);
      }
      project(+f.from[0], +f.from[1], r.a); project(+f.to[0], +f.to[1], r.b);
      const ap = arcParams(r.a, r.b); r.om = ap.om; r.h = ap.h;
      r.tLoad = clamp(+f.load || 0, 0, 1); r.tInf = clamp(+f.infected || 0, 0, 1); r.tAlpha = 1;
    }
    unsettled = true;
  }

  function writeFlights(dt) {
    const k = damp(3, dt); let moving = false;
    for (let i = list.length - 1; i >= 0; i--) {
      const r = list[i];
      const dA = r.tAlpha - r.alpha, dI = r.tInf - r.inf, dL = r.tLoad - r.load;
      if (Math.abs(dA) > 0.004) { r.alpha += dA * k; moving = true; } else r.alpha = r.tAlpha;
      if (Math.abs(dI) > 0.004) { r.inf += dI * k; moving = true; } else r.inf = r.tInf;
      if (Math.abs(dL) > 0.004) { r.load += dL * k; moving = true; } else r.load = r.tLoad;
      if (r.tAlpha === 0 && r.alpha < 0.01) { recs.delete(r.id); list[i] = list[list.length - 1]; list.pop(); }
    }
    const { from, to, p, q } = fl.at;
    const n = Math.min(list.length, maxF);
    for (let i = 0; i < n; i++) {
      const r = list[i];
      from.array[i * 3] = r.a.x; from.array[i * 3 + 1] = r.a.y; from.array[i * 3 + 2] = r.a.z;
      to.array[i * 3] = r.b.x; to.array[i * 3 + 1] = r.b.y; to.array[i * 3 + 2] = r.b.z;
      p.array[i * 4] = r.om; p.array[i * 4 + 1] = r.h; p.array[i * 4 + 2] = r.load; p.array[i * 4 + 3] = r.inf;
      q.array[i * 2] = r.seed; q.array[i * 2 + 1] = r.alpha;
    }
    fl.g.instanceCount = n;
    let live = 0; for (let i = 0; i < n; i++) live += list[i].tAlpha;
    uniforms.uDensity.value = Math.min(1, Math.max(0.16, Math.sqrt(40 / Math.max(1, live))));
    from.needsUpdate = to.needsUpdate = p.needsUpdate = q.needsUpdate = true;
    unsettled = moving;
  }

  function spawnTransit({ id, kind = 'team', from, to, seconds = 3 } = {}) {
    return new Promise((resolve) => {
      if (!Array.isArray(from) || !Array.isArray(to)) { resolve(); return; }
      if (transits.length >= MAX_TRANSITS) { const old = transits.shift(); if (!old.done) old.resolve(); }
      const a = project(+from[0], +from[1], new Vector3()), b = project(+to[0], +to[1], new Vector3());
      const ap = arcParams(a, b);
      transits.push({ id: id ?? null, kind: TRANSIT_KIND[kind] ?? 0, a, b, om: ap.om, h: ap.h * (planar ? 1.6 : 0.8), t: 0, seconds: Math.max(0.05, +seconds || 3),
        resolve, done: false, alpha: 0, lat: +to[0], lon: +to[1], seed: Math.random() });
    });
  }

  function arcPoint(r, t, out) {
    if (planar) {
      const hA = groundAt ? groundAt(r.a) : 0, hB = groundAt ? groundAt(r.b) : 0;
      return out.set(r.a.x + (r.b.x - r.a.x) * t, hA + (hB - hA) * t + 0.012 + r.h * Math.sin(Math.PI * t), r.a.z + (r.b.z - r.a.z) * t);
    }
    const s = Math.sin(r.om), k0 = Math.sin((1 - t) * r.om) / s, k1 = Math.sin(t * r.om) / s;
    out.set(r.a.x * k0 + r.b.x * k1, r.a.y * k0 + r.b.y * k1, r.a.z * k0 + r.b.z * k1).normalize();
    return out.multiplyScalar(1.003 + r.h * Math.sin(Math.PI * t));
  }

  function writeTransits(dt) {
    const { from, to, p, q } = tr.at;
    heads.begin();
    let n = 0;
    for (let i = transits.length - 1; i >= 0; i--) {
      const r = transits[i];
      if (!r.done) {
        r.t += dt / r.seconds;
        r.alpha = Math.min(1, r.alpha + dt * 4);
        if (r.t >= 1) { r.t = 1; r.done = true; onArrive?.(r); r.resolve(); }
      } else {
        r.alpha -= dt * 1.6;
        if (r.alpha <= 0) { transits.splice(i, 1); continue; }
      }
    }
    for (let i = 0; i < transits.length; i++) {
      const r = transits[i];
      const e = r.t * r.t * (3 - 2 * r.t);                       // ease in/out along the arc
      from.array[n * 3] = r.a.x; from.array[n * 3 + 1] = r.a.y; from.array[n * 3 + 2] = r.a.z;
      to.array[n * 3] = r.b.x; to.array[n * 3 + 1] = r.b.y; to.array[n * 3 + 2] = r.b.z;
      p.array[n * 4] = r.om; p.array[n * 4 + 1] = r.h; p.array[n * 4 + 2] = e; p.array[n * 4 + 3] = r.kind;
      q.array[n * 2] = r.seed; q.array[n * 2 + 1] = Math.max(0, r.alpha);
      heads.push(arcPoint(r, e, _v), TRANSIT_ICON[r.kind], Math.max(0, r.alpha), r.seed);
      n++;
    }
    tr.g.instanceCount = n;
    from.needsUpdate = to.needsUpdate = p.needsUpdate = q.needsUpdate = true;
    heads.end();
  }

  let hadTransits = false;
  return {
    meshes: [flightMesh, transitMesh, heads.mesh],
    uniforms, setFlights, spawnTransit,
    update(dt, time, res, px) {
      uniforms.uTime.value = time; uniforms.uRes.value.copy(res); uniforms.uPx.value = px;
      if (unsettled) writeFlights(dt);
      if (transits.length || hadTransits) writeTransits(dt);
      hadTransits = transits.length > 0;
    },
    /** Resolves every pending transit (used on dispose). */
    flush() { for (const r of transits) if (!r.done) { r.done = true; r.resolve(); } transits.length = 0; },
    setTier(t) {
      if (t.maxFlights === maxF && t.arcSegments === fl.segs) return;
      fl.g.dispose(); maxF = t.maxFlights;
      fl = ribbonGeo(t.arcSegments, maxF); fl.segs = t.arcSegments;
      flightMesh.geometry = fl.g;
      while (list.length > maxF) { const r = list.pop(); recs.delete(r.id); }
      unsettled = true;
    },
    dispose() { fl.g.dispose(); tr.g.dispose(); heads.dispose(); flightMesh.material.dispose(); transitMesh.material.dispose(); },
  };
}
