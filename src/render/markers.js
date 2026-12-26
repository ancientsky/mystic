// Billboarded icon sprites (markers + transit heads). Icons are drawn once into a 3-channel canvas atlas:
// R = glyph, G = frame ring, B = backing disc; the shader tints and composes them so edges stay crisp.
import { CanvasTexture, InstancedBufferGeometry, InstancedBufferAttribute, BufferAttribute, Mesh, ShaderMaterial,
  NormalBlending, DynamicDrawUsage, LinearMipmapLinearFilter, LinearFilter, Vector2, Vector3, NoColorSpace } from '../../vendor/three.bundle.js';
import { latLonToVec3, damp, hashStr } from './geo.js';
import { SURFACE } from './shaders/surface.glsl.js';

export const ICON = { hq: 0, team: 1, lab: 2, origin: 3, vaccine: 4, supply: 5, sample: 6, dot: 7, airport: 8, port: 9, hospital: 10, station: 11, checkpoint: 12, place: 13, region: 14, regionHot: 15 };
const CELL = 128, CELLS = 16, DRAW = 0.5;     // 16 × 128 px cells (2048 px atlas); glyphs are authored on a 256 grid
const SIZE_PX = [34, 26, 26, 30, 24, 24, 24, 14, 22, 22, 24, 16, 24, 34, 13, 14];

function poly(g, pts) { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); }
function ngon(g, n, r, rot = 0) { const p = []; for (let i = 0; i < n; i++) { const a = rot + i / n * Math.PI * 2; p.push([Math.cos(a) * r, Math.sin(a) * r]); } poly(g, p); }

function drawAtlas() {
  const c = document.createElement('canvas');
  c.width = CELL * CELLS; c.height = CELL;
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = 'lighter';
  g.lineJoin = 'round'; g.lineCap = 'round';
  const R = '#ff0000', G = '#00ff00', B = '#0000ff';
  const frame = (shape) => {
    g.fillStyle = B; g.strokeStyle = G; g.lineWidth = 9;
    if (shape === 'hex') { ngon(g, 6, 104, Math.PI / 6); g.fill(); ngon(g, 6, 104, Math.PI / 6); g.stroke(); }
    else if (shape === 'diamond') { ngon(g, 4, 110, 0); g.fill(); ngon(g, 4, 110, 0); g.stroke(); }
    else { g.beginPath(); g.arc(0, 0, shape === 'small' ? 84 : 98, 0, 7); g.fill(); g.beginPath(); g.arc(0, 0, shape === 'small' ? 84 : 98, 0, 7); g.stroke(); }
  };
  const glyphs = [
    () => { // hq: five-point star
      frame('hex'); g.fillStyle = R; const p = [];
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 26 : 62; p.push([Math.cos(a) * r, Math.sin(a) * r]); }
      poly(g, p); g.fill();
    },
    () => { // team: double chevron (field unit)
      frame('circle'); g.strokeStyle = R; g.lineWidth = 15;
      g.beginPath(); g.moveTo(-40, 6); g.lineTo(0, -34); g.lineTo(40, 6); g.stroke();
      g.beginPath(); g.moveTo(-40, 44); g.lineTo(0, 4); g.lineTo(40, 44); g.stroke();
    },
    () => { // lab: flask
      frame('circle'); g.strokeStyle = R; g.lineWidth = 12;
      g.beginPath(); g.moveTo(-16, -52); g.lineTo(-16, -14); g.lineTo(-46, 44); g.lineTo(46, 44); g.lineTo(16, -14); g.lineTo(16, -52); g.stroke();
      g.beginPath(); g.moveTo(-26, -52); g.lineTo(26, -52); g.stroke();
      g.fillStyle = R; poly(g, [[-30, 14], [30, 14], [44, 42], [-44, 42]]); g.fill();
    },
    () => { // origin: reticle
      frame('diamond'); g.strokeStyle = R; g.lineWidth = 11;
      g.beginPath(); g.arc(0, 0, 36, 0, 7); g.stroke();
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; g.beginPath(); g.moveTo(Math.cos(a) * 26, Math.sin(a) * 26); g.lineTo(Math.cos(a) * 62, Math.sin(a) * 62); g.stroke(); }
      g.fillStyle = R; g.beginPath(); g.arc(0, 0, 11, 0, 7); g.fill();
    },
    () => { // vaccine: syringe
      frame('small'); g.save(); g.rotate(-Math.PI / 4); g.strokeStyle = R; g.fillStyle = R; g.lineWidth = 10;
      g.strokeRect(-17, -34, 34, 58); g.fillRect(-17, -6, 34, 30);
      g.beginPath(); g.moveTo(0, 24); g.lineTo(0, 58); g.stroke();
      g.beginPath(); g.moveTo(0, -34); g.lineTo(0, -54); g.moveTo(-18, -56); g.lineTo(18, -56); g.stroke(); g.restore();
    },
    () => { // supply: crate
      frame('small'); g.strokeStyle = R; g.lineWidth = 11;
      g.strokeRect(-40, -36, 80, 72); g.beginPath(); g.moveTo(-40, -8); g.lineTo(40, -8); g.moveTo(0, -36); g.lineTo(0, -8); g.stroke();
    },
    () => { // sample: droplet
      frame('small'); g.fillStyle = R; g.beginPath(); g.moveTo(0, -54); g.bezierCurveTo(46, 2, 40, 48, 0, 48); g.bezierCurveTo(-40, 48, -46, 2, 0, -54); g.fill();
    },
    () => { g.fillStyle = R; g.beginPath(); g.arc(0, 0, 50, 0, 7); g.fill(); g.fillStyle = B; g.beginPath(); g.arc(0, 0, 80, 0, 7); g.fill(); },
  ];
  glyphs.push(
    () => { // airport: plane silhouette
      frame('small'); g.fillStyle = R;
      poly(g, [[0, -58], [9, -40], [9, -12], [56, 18], [56, 30], [9, 16], [7, 40], [22, 52], [22, 60], [0, 54], [-22, 60], [-22, 52], [-7, 40], [-9, 16], [-56, 30], [-56, 18], [-9, -12], [-9, -40]]); g.fill();
    },
    () => { // port: anchor
      frame('small'); g.strokeStyle = R; g.lineWidth = 11;
      g.beginPath(); g.arc(0, -40, 11, 0, 7); g.stroke();
      g.beginPath(); g.moveTo(0, -29); g.lineTo(0, 50); g.moveTo(-24, -8); g.lineTo(24, -8); g.stroke();
      g.beginPath(); g.arc(0, 10, 40, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
    },
    () => { // hospital: cross
      frame('circle'); g.fillStyle = R; g.fillRect(-16, -50, 32, 100); g.fillRect(-50, -16, 100, 32);
    },
    () => { // station: small square node
      g.fillStyle = B; g.fillRect(-62, -62, 124, 124); g.strokeStyle = G; g.lineWidth = 12; g.strokeRect(-56, -56, 112, 112);
      g.fillStyle = R; g.fillRect(-26, -26, 52, 52);
    },
    () => { // checkpoint: shield
      frame('small'); g.strokeStyle = R; g.lineWidth = 11;
      g.beginPath(); g.moveTo(-40, -44); g.lineTo(40, -44); g.lineTo(40, 2); g.quadraticCurveTo(36, 40, 0, 56); g.quadraticCurveTo(-36, 40, -40, 2); g.closePath(); g.stroke();
      g.beginPath(); g.moveTo(-18, 2); g.lineTo(-4, 18); g.lineTo(22, -16); g.stroke();
    },
    () => { // place: an open ring with four ticks, so the tiny country inside stays visible
      g.strokeStyle = G; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 74, 0, 7); g.stroke();
      g.strokeStyle = R; g.lineWidth = 13;
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; g.beginPath(); g.moveTo(Math.cos(a) * 62, Math.sin(a) * 62); g.lineTo(Math.cos(a) * 104, Math.sin(a) * 104); g.stroke(); }
    },
    ...[0, 1].map(() => () => { // region of the focus country (calm / with cases): a dot in a thin ring
      g.fillStyle = B; g.beginPath(); g.arc(0, 0, 96, 0, 7); g.fill();
      g.strokeStyle = G; g.lineWidth = 16; g.beginPath(); g.arc(0, 0, 84, 0, 7); g.stroke();
      g.fillStyle = R; g.beginPath(); g.arc(0, 0, 38, 0, 7); g.fill();
    }),
  );
  glyphs.forEach((fn, i) => { g.save(); g.beginPath(); g.rect(i * CELL, 0, CELL, CELL); g.clip(); g.translate(i * CELL + CELL / 2, CELL / 2); g.scale(DRAW, DRAW); fn(); g.restore(); });
  const tex = new CanvasTexture(c);
  tex.colorSpace = NoColorSpace; tex.generateMipmaps = true;
  tex.minFilter = LinearMipmapLinearFilter; tex.magFilter = LinearFilter; tex.anisotropy = 4;
  return tex;
}

const vert = /* glsl */`
precision highp float;
precision highp int;
attribute vec3 aPos; attribute vec4 aP;      // icon index, size px, alpha, seed
uniform vec2 uRes; uniform float uPx, uTime;
varying vec2 vUv; varying vec4 vP;
${SURFACE}
#ifndef PLANAR
float occluded(vec3 P, vec3 C){
  vec3 d = P - C; float L = length(d); d /= L;
  float b = dot(C, d), c = dot(C, C) - 0.994;
  float disc = b * b - c;
  if (disc < 0.0) return 0.0;
  float t = -b - sqrt(disc);
  return (t > 0.0 && t < L - 0.002) ? 1.0 : 0.0;
}
#endif
void main(){
  vP = aP; vUv = position.xy * 0.5 + 0.5;
  if (aP.z < 0.004) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
#ifdef PLANAR
  #ifdef ABS_Y
  vec3 P = aPos;
  #else
  vec3 P = surfPoint(aPos) + vec3(0.0, aPos.y, 0.0);
  #endif
#else
  vec3 P = aPos;
  if (occluded(P, cameraPosition) > 0.5) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
#endif
  vec4 c = projectionMatrix * viewMatrix * vec4(P, 1.0);
  float pop = 0.6 + 0.4 * smoothstep(0.0, 1.0, aP.z);
  c.xy += position.xy * aP.y * pop * uPx / uRes * c.w;
  gl_Position = c;
}`;
const frag = /* glsl */`
precision highp float;
uniform sampler2D uAtlas; uniform float uTime;
varying vec2 vUv; varying vec4 vP;
const vec3 COL[16] = vec3[16](vec3(0.31, 0.85, 1.0), vec3(0.31, 0.85, 1.0), vec3(0.72, 0.62, 1.0), vec3(1.0, 0.3, 0.37),
                              vec3(0.3, 1.0, 0.71), vec3(1.0, 0.7, 0.28), vec3(0.78, 0.62, 1.0), vec3(1.0),
                              vec3(0.55, 0.8, 1.0), vec3(0.45, 0.9, 0.95), vec3(0.3, 1.0, 0.71), vec3(0.7, 0.9, 1.0),
                              vec3(1.0, 0.7, 0.28), vec3(0.31, 0.85, 1.0), vec3(0.45, 0.85, 1.0), vec3(1.0, 0.42, 0.3));
void main(){
  float k = floor(vP.x + 0.5);
  vec3 m = texture2D(uAtlas, vec2((k + clamp(vUv.x, 0.004, 0.996)) / ${CELLS}.0, vUv.y)).rgb;
  vec3 col = COL[int(k)];
  float pulse = k == 3.0 ? 0.75 + 0.25 * sin(uTime * 4.0 + vP.w * 6.28) : 1.0;
  if (k == 13.0) pulse = 0.85 + 0.15 * sin(uTime * 2.4);
  if (k == 8.0 || k == 9.0) pulse = 0.7 + 0.3 * step(0.82, fract(uTime * 0.5 + vP.w));      // beacons blink
  vec3 c = vec3(0.012, 0.03, 0.06) * m.b;
  c = mix(c, col * 1.25 * pulse, m.g);
  c = mix(c, mix(col, vec3(1.0), 0.6) * 1.7, m.r);
  float a = max(max(m.b * 0.82, m.g), m.r) * vP.z;
  if (a < 0.01) discard;
  gl_FragColor = vec4(c, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/** Shared resources for one or more billboard sets. */
export function createIconKit() {
  const atlas = drawAtlas();
  const uniforms = { uAtlas: { value: atlas }, uRes: { value: new Vector2(1, 1) }, uPx: { value: 1 }, uTime: { value: 0 } };
  const made = [];
  /** Material variant: globe (default), planar (rides the theatre ground) or planar with absolute y. */
  const materialFor = (planar = null, absY = false) => {
    const m = new ShaderMaterial({ uniforms: { ...uniforms, ...(planar || {}) }, vertexShader: vert, fragmentShader: frag,
      defines: { ...(planar ? { PLANAR: 1 } : {}), ...(absY ? { ABS_Y: 1 } : {}) },
      transparent: true, depthTest: false, depthWrite: false, blending: NormalBlending });
    made.push(m);
    return m;
  };
  const material = materialFor();
  return { atlas, uniforms, material, materialFor, dispose() { atlas.dispose(); for (const m of made) m.dispose(); } };
}

export function createBillboards(kit, max, renderOrder, material = kit.material) {
  const g = new InstancedBufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), 3));
  g.setIndex([0, 1, 2, 2, 1, 3]);
  const pos = new InstancedBufferAttribute(new Float32Array(max * 3), 3); pos.setUsage(DynamicDrawUsage);
  const p = new InstancedBufferAttribute(new Float32Array(max * 4), 4); p.setUsage(DynamicDrawUsage);
  g.setAttribute('aPos', pos); g.setAttribute('aP', p); g.instanceCount = 0;
  const mesh = new Mesh(g, material);
  mesh.frustumCulled = false; mesh.renderOrder = renderOrder; mesh.matrixAutoUpdate = false;
  return {
    mesh, max,
    begin() { g.instanceCount = 0; },
    push(v, icon, alpha, seed = 0, scale = 1) {
      const i = g.instanceCount; if (i >= max) return;
      pos.array[i * 3] = v.x; pos.array[i * 3 + 1] = v.y; pos.array[i * 3 + 2] = v.z;
      p.array[i * 4] = icon; p.array[i * 4 + 1] = SIZE_PX[icon] * scale; p.array[i * 4 + 2] = alpha; p.array[i * 4 + 3] = seed;
      g.instanceCount = i + 1;
    },
    end() { pos.needsUpdate = true; p.needsUpdate = true; },
    dispose() { g.dispose(); },
  };
}

const MAX_MARKERS = 256;
export function createMarkers(kit, { planar = null, max = MAX_MARKERS, project = (lat, lon, out) => latLonToVec3(lat, lon, 1.012, out) } = {}) {
  const bb = createBillboards(kit, max, 20, planar ? kit.materialFor(planar) : kit.material);
  const recs = new Map(), list = [];
  let unsettled = false;
  bb.mesh.visible = false;                    // no draw call while there is nothing to show
  return {
    mesh: bb.mesh, list,
    setMarkers(arr) {
      for (const r of list) r.tAlpha = 0;
      if (Array.isArray(arr)) for (const m of arr) {
        if (!m || typeof m.lat !== 'number' || typeof m.lon !== 'number') continue;
        const id = String(m.id ?? `${m.kind}:${m.lat},${m.lon}`);
        let r = recs.get(id);
        if (!r) { if (list.length >= max) continue; r = { id, pos: new Vector3(), alpha: 0, tAlpha: 1, scale: 1, icon: 0, seed: hashStr(id), lat: 0, lon: 0, kind: '', label: undefined }; recs.set(id, r); list.push(r); }
        project(m.lat, m.lon, r.pos);
        r.lat = m.lat; r.lon = m.lon; r.kind = m.kind; r.label = m.label;
        r.icon = ICON[m.kind] ?? ICON.dot; r.tAlpha = 1; r.scale = m.scale > 0 ? m.scale : 1;
      }
      unsettled = true;
    },
    update(dt) {
      if (!unsettled) return;
      const k = damp(7, dt); let moving = false;
      for (let i = list.length - 1; i >= 0; i--) {
        const r = list[i], d = r.tAlpha - r.alpha;
        if (Math.abs(d) > 0.004) { r.alpha += d * k; moving = true; } else r.alpha = r.tAlpha;
        if (r.tAlpha === 0 && r.alpha < 0.01) { recs.delete(r.id); list[i] = list[list.length - 1]; list.pop(); }
      }
      bb.begin();
      for (let i = 0; i < list.length; i++) bb.push(list[i].pos, list[i].icon, list[i].alpha, list[i].seed, list[i].scale);
      bb.end(); bb.mesh.visible = list.length > 0;
      unsettled = moving;
    },
    dispose() { bb.dispose(); },
  };
}
