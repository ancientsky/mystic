// Taiwan theatre: a holographic tactical table (second scene). County prisms rise from a dark glass sea; height
// and colour follow the same data layers as the globe. All overlay systems (hotspots, pulses, markers, transits,
// link arcs, city glows) exist a second time in table space and are addressed with lat/lon like on the globe.
import { Scene, PerspectiveCamera, Mesh, ShaderMaterial, PlaneGeometry, SphereGeometry, BufferGeometry, BufferAttribute,
  Vector2, Vector3, Vector4, BackSide, DoubleSide, AdditiveBlending, NormalBlending, InstancedBufferGeometry, InstancedBufferAttribute,
  CanvasTexture, LinearFilter } from '../../vendor/three.bundle.js';
import { TW, RECT, tx, tz, project, unproject, buildRaster, buildRelief, reliefFromDem, gridPatches, buildPrisms, buildBorderLines, buildRail, contextPolysFor, DEM_MAX_M } from './theater-geo.js';
import { prismVert, prismFrag, tableVert, tableFrag, lineVert, lineFrag, hazeVert, hazeFrag, roomVert, roomFrag, terrainVert, terrainFrag,
  labelVert, labelFrag, slabVert, slabFrag, floorFrag, beamVert, beamFrag } from './shaders/theater.glsl.js';
import { createDataTable, FLAG_ROW } from './datatable.js';
import { nearestId } from './raster.js';
import { createDecals } from './decals.js';
import { createMarkers } from './markers.js';
import { createArcs } from './arcs.js';
import { createGlows } from './glows.js';
import { clamp, damp, DEG } from './geo.js';

// Value is carried by light; height only nudges a county's plinth. The terrain itself is the dominant relief.
const HEIGHT = { base: 0.012, gain: 0.032, lift: 0.012 };
const EXAG = 0.115;                // Yushan (3952 m) in table units: ≈ 6.5× vertical exaggeration
const SLAB = { margin: 0.075, thick: 0.07, floor: -0.62, inset: 0.72 };
const SIX = new Set(['63000', '65000', '68000', '66000', '67000', '64000']);      // the six special municipalities label first
const PLACES = [{ zh: '蘭嶼', en: 'Lanyu', lat: 22.05, lon: 121.55 }, { zh: '綠島', en: 'Green Island', lat: 22.66, lon: 121.49 }];
// Taiwan High Speed Rail, Nangang → Zuoying
const HSR = [[25.053, 121.607], [25.048, 121.517], [25.014, 121.464], [25.013, 121.215], [24.808, 121.04], [24.605, 120.825],
  [24.112, 120.616], [23.874, 120.575], [23.736, 120.416], [23.459, 120.323], [22.925, 120.286], [22.687, 120.308]];
export const BEACONS = [
  { id: 'TPE', kind: 'airport', lat: 25.077, lon: 121.232 }, { id: 'TSA', kind: 'airport', lat: 25.069, lon: 121.552 },
  { id: 'RMQ', kind: 'airport', lat: 24.265, lon: 120.621 }, { id: 'KHH', kind: 'airport', lat: 22.577, lon: 120.35 },
  { id: 'KNH', kind: 'airport', lat: 24.428, lon: 118.359 }, { id: 'MZG', kind: 'airport', lat: 23.569, lon: 119.628 },
  { id: 'LZN', kind: 'airport', lat: 26.16, lon: 119.958 }, { id: 'HUN', kind: 'airport', lat: 24.023, lon: 121.617 },
  { id: 'port-keelung', kind: 'port', lat: 25.151, lon: 121.752 }, { id: 'port-taipei', kind: 'port', lat: 25.158, lon: 121.392 },
  { id: 'port-taichung', kind: 'port', lat: 24.29, lon: 120.515 }, { id: 'port-kaohsiung', kind: 'port', lat: 22.612, lon: 120.282 },
  { id: 'port-hualien', kind: 'port', lat: 23.98, lon: 121.627 }, { id: 'port-suao', kind: 'port', lat: 24.596, lon: 121.867 },
];

/** Camera space of the table: pose.lat/lon = look-at point on the table, dist = distance from it (table units). */
function createTheaterSpace() {
  const T = new Vector3(), F = new Vector3(), _p = new Vector3();
  return {
    name: 'theater', wrapLon: false, sphere: false, surface: 0, baseFov: 34, userTilt: true,
    limits: { minDist: 0.42, maxDist: 6.5, minLat: 21.5, maxLat: 26.6, minLon: 117.8, maxLon: 122.6, hardMinDist: 0.15, hardMaxDist: 14, minTilt: 0, maxTilt: 80 },
    defaultPose: { lat: 23.68, lon: 120.9, dist: 2.35, tilt: 54, heading: -10, roll: 0, fov: 34, dof: 0 },
    place(p, camera) {
      project(p.lat, p.lon, T, 0.03);
      const h = p.heading * DEG, t = clamp(p.tilt, 0, 89) * DEG;
      F.set(Math.sin(h), 0, -Math.cos(h));                               // horizontal view direction (heading 0 = north)
      camera.position.copy(T).addScaledVector(F, -p.dist * Math.sin(t)); camera.position.y += p.dist * Math.cos(t);
      camera.up.copy(F).multiplyScalar(Math.cos(t)); camera.up.y = Math.sin(t);
      camera.lookAt(T);
      camera.near = clamp(p.dist * 0.04, 0.01, 0.2); camera.far = p.dist + 40;
    },
    raycast: null,                                                        // installed by the theatre (needs the height field)
    degPerPx: (p, viewH) => p.dist * 2 * Math.tan(p.fov * DEG / 2) / viewH / TW.K,
    lonScale: () => 1 / TW.cos0,
    _p,
  };
}

export function createTheater({ counties, contextEntry, tier, kit, shared, sun, dem }) {
  const ids = counties.map(c => c.id);
  const aliases = new Map(), aliasOf = new Map();
  const table = createDataTable(ids, (k) => aliases.get(k) ?? k);
  const meta = new Map(counties.map((c) => {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, big = 0, bb = null;
    for (const poly of c.polys) {
      if (poly[0].length <= big) continue;
      big = poly[0].length; x0 = y0 = 1e9; x1 = y1 = -1e9;
      for (const p of poly[0]) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
      bb = { lat: (y0 + y1) / 2, lon: (x0 + x1) / 2, span: Math.max(y1 - y0, (x1 - x0) * TW.cos0) };
    }
    return [c.id, { id: c.id, zh: c.zh, en: c.en, ...bb }];
  }));
  let raster = buildRaster(counties, contextPolysFor(contextEntry), tier.detail > 0 ? 2048 : 1024);
  let relief = null;
  if (dem && typeof document !== 'undefined') {
    try {
      const cv = document.createElement('canvas'); cv.width = dem.naturalWidth || dem.width; cv.height = dem.naturalHeight || dem.height;
      const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(dem, 0, 0);
      relief = reliefFromDem(raster, g.getImageData(0, 0, cv.width, cv.height));
    } catch (e) { console.warn('render: Taiwan DEM unusable, using the analytic relief', e); }
  }
  if (!relief) relief = buildRelief(raster);

  // ---------- shared uniforms ----------
  const planar = {
    uTId: { value: raster.idTexture }, uTData: { value: table.texture },
    uTView: { value: new Vector4(RECT.x0, RECT.z0, 1 / RECT.w, 1 / RECT.d) },
    uTIdSize: { value: new Vector2(raster.W, raster.H) },
    uTHeight: { value: new Vector3(HEIGHT.base, HEIGHT.gain, HEIGHT.lift) },
    uTLayerA: shared.uLayerA, uTLayerB: shared.uLayerB, uTLayerMix: shared.uLayerMix,
    uTIntro: { value: 0 }, uTExag: { value: EXAG }, uRelief: { value: relief.texture },
  };
  const look = {
    ...planar, uRamp: shared.uRamp, uTDist: { value: raster.distTexture }, uTFar: { value: raster.farTexture },
    uTime: { value: 0 }, uOverlay: shared.uOverlay, uSweep: { value: 99 }, uPattern: shared.uPattern,
    uGeo: { value: new Vector4(TW.lat0, TW.lon0, TW.K, TW.cos0) }, uLights: shared.uLights,
    uRes: { value: new Vector2(1, 1) }, uPx: { value: 1 },
  };
  const mk = (vs, fs, o = {}) => new ShaderMaterial({ uniforms: o.uniforms || look, vertexShader: vs, fragmentShader: fs,
    defines: { DETAIL: tier.detail, PLANAR: 1, ...(o.defines || {}) }, transparent: !!o.transparent, depthWrite: !o.transparent, depthTest: o.depthTest !== false,
    blending: o.additive ? AdditiveBlending : NormalBlending, side: o.side ?? DoubleSide });
  const mats = [];
  const add = (mesh, order) => { mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.renderOrder = order; mats.push(mesh.material); scene.add(mesh); return mesh; };

  // ---------- scene ----------
  const scene = new Scene();
  const camera = new PerspectiveCamera(34, 1, 0.01, 60);
  const room = add(new Mesh(new SphereGeometry(30, 24, 12), mk(roomVert, roomFrag, { uniforms: { uTime: look.uTime }, side: BackSide })), -10);
  room.material.depthWrite = false;
  const cx = RECT.x0 + RECT.w / 2, cz = RECT.z0 + RECT.d / 2, hw = RECT.w / 2 + SLAB.margin, hd = RECT.d / 2 + SLAB.margin;
  const tableGeo = new PlaneGeometry(hw * 2, hd * 2); tableGeo.rotateX(-Math.PI / 2); tableGeo.translate(cx, 0, cz);
  add(new Mesh(tableGeo, mk(tableVert, tableFrag)), 0);
  // the table as an object: chamfered glass slab on a recessed pedestal, standing on a dark polished floor
  const furniture = (() => {
    const pos = [], nrm = [], kk = [], idx = [];
    const ring = (x, z, y0, y1, part, ch0 = 0, ch1 = 0) => {             // four walls of a box between y0 and y1 (optionally flared)
      const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      for (let i = 0; i < 4; i++) {
        const a = c[i], b = c[(i + 1) % 4], nx = (a[0] + b[0]) / 2, nz = (a[1] + b[1]) / 2, o = pos.length / 3;
        const tilt = ch1 !== ch0 ? 0.7071 : 0, ny = ch1 !== ch0 ? 0.7071 : 0;
        pos.push(cx + a[0] * (x + ch0), y0, cz + a[1] * (z + ch0), cx + b[0] * (x + ch0), y0, cz + b[1] * (z + ch0),
          cx + a[0] * (x + ch1), y1, cz + a[1] * (z + ch1), cx + b[0] * (x + ch1), y1, cz + b[1] * (z + ch1));
        for (let k = 0; k < 4; k++) { nrm.push(nx * (tilt || 1), ny, nz * (tilt || 1)); kk.push(part, k < 2 ? 0 : 1); }
        idx.push(o, o + 1, o + 2, o + 2, o + 1, o + 3);
      }
    };
    const ch = 0.012;
    ring(hw, hd, -ch, 0, 1, ch, 0);                                       // chamfer between the top face and the edge
    ring(hw + ch, hd + ch, -SLAB.thick, -ch, 0);                          // slab edge
    ring(hw * SLAB.inset, hd * SLAB.inset, SLAB.floor, -SLAB.thick, 2);   // pedestal
    const o = pos.length / 3;                                            // slab underside (hides the pedestal top gap)
    pos.push(cx - hw - ch, -SLAB.thick, cz - hd - ch, cx + hw + ch, -SLAB.thick, cz - hd - ch, cx - hw - ch, -SLAB.thick, cz + hd + ch, cx + hw + ch, -SLAB.thick, cz + hd + ch);
    for (let k = 0; k < 4; k++) { nrm.push(0, -1, 0); kk.push(2, 0.2); }
    idx.push(o, o + 1, o + 2, o + 2, o + 1, o + 3);
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('aN', new BufferAttribute(new Float32Array(nrm), 3));
    g.setAttribute('aK', new BufferAttribute(new Float32Array(kk), 2)); g.setIndex(idx);
    return g;
  })();
  add(new Mesh(furniture, mk(slabVert, slabFrag, { uniforms: { uTime: look.uTime, uTIntro: planar.uTIntro } })), 0);
  const floorGeo = new PlaneGeometry(60, 60); floorGeo.rotateX(-Math.PI / 2); floorGeo.translate(cx, SLAB.floor, cz);
  add(new Mesh(floorGeo, mk(tableVert, floorFrag, { uniforms: { uTime: look.uTime, uTIntro: planar.uTIntro, uTView: planar.uTView, uFloor: { value: new Vector3(SLAB.floor, SLAB.margin, SLAB.inset) } } })), -5);
  const prisms = add(new Mesh(buildPrisms(counties), mk(prismVert, prismFrag)), 1);
  const lineU = { ...look, uWidth: { value: 0.6 } }, railU = { ...look, uWidth: { value: 0.75 } };
  const borders = add(new Mesh(buildBorderLines(counties), mk(lineVert, lineFrag, { uniforms: lineU, transparent: true })), 3);
  borders.visible = false;                                               // the terrain draws county lines onto its own relief
  const rail = add(new Mesh(buildRail(HSR), mk(lineVert, lineFrag, { uniforms: railU, transparent: true, additive: true, defines: { RAIL: 1 } })), 4);
  // the terrain: real DEM over the main island and every offshore group (grid density by tier)
  const q = tier.detail > 1 ? 1 : tier.detail > 0 ? 0.6 : 0.38, n = (v) => Math.max(4, Math.round(v * q));
  const terrain = add(new Mesh(gridPatches([
    [119.95, 122.05, 21.85, 25.38, n(270), n(450)],                      // Taiwan, Lanyu, Green Island, Guishan
    [119.25, 119.85, 23.15, 23.85, n(60), n(70)],                        // Penghu
    [118.1, 118.6, 24.3, 24.6, n(50), n(32)], [119.35, 119.55, 24.9, 25.05, n(16), n(14)],     // Kinmen, Wuqiu
    [119.85, 120.55, 25.9, 26.45, n(60), n(50)],                         // Matsu
  ]), mk(terrainVert, terrainFrag)), 2);
  // projector beam from the ceiling unit down to the glass
  const beamGeo = (() => {                                               // truncated cone, smooth normals, open ends
    const seg = 48, top = 4.4, r0 = Math.hypot(hw, hd) * 0.86, r1 = 0.22, pos = [], nrm = [], uv = [], idx = [];
    for (let i = 0; i <= seg; i++) {
      const a = i / seg * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a), sl = (r0 - r1) / top, nl = Math.hypot(1, sl);
      pos.push(cx + c * r0, 0.02, cz + sn * r0, cx + c * r1, top, cz + sn * r1);
      nrm.push(c / nl, sl / nl, sn / nl, c / nl, sl / nl, sn / nl); uv.push(i / seg, 0, i / seg, 1);
      if (i < seg) { const o = i * 2; idx.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); }
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('aN', new BufferAttribute(new Float32Array(nrm), 3));
    g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); g.setIndex(idx);
    return g;
  })();
  // name cards
  const labels = buildLabels();
  // haze: three stacked sheets
  const hz = new BufferGeometry(), hp = [], hl = [], hi = [];
  [0.14, 0.27, 0.42].forEach((y, k) => {
    const o = hp.length / 3, s = 2.6;
    hp.push(-s + 0.15, y, -s, s + 0.15, y, -s, -s + 0.15, y, s, s + 0.15, y, s); hl.push(k, k, k, k); hi.push(o, o + 1, o + 2, o + 2, o + 1, o + 3);
  });
  hz.setAttribute('position', new BufferAttribute(new Float32Array(hp), 3)); hz.setAttribute('aLayer', new BufferAttribute(new Float32Array(hl), 1)); hz.setIndex(hi);
  const hazeU = { uTime: look.uTime, uTIntro: planar.uTIntro, uHaze: { value: 1 }, uSweep: look.uSweep };
  const beam = add(new Mesh(beamGeo, mk(beamVert, beamFrag, { uniforms: hazeU, transparent: true, additive: true })), 31);
  beam.visible = tier.detail > 0;
  const haze = add(new Mesh(hz, mk(hazeVert, hazeFrag, { uniforms: hazeU, transparent: true, additive: true })), 30);
  haze.material.depthTest = false; haze.visible = tier.detail > 0;

  // ---------- overlays in table space ----------
  const _g = new Vector3();
  const flat = (lat, lon, out) => project(lat, lon, out, 0);
  const groundAt = (v) => heightAt(v.x, v.z);
  const decals = createDecals(tier, { planar, project: flat });
  const markers = createMarkers(kit, { planar, project: (lat, lon, out) => project(lat, lon, out, 0.03) });
  const beacons = createMarkers(kit, { planar, project: (lat, lon, out) => project(lat, lon, out, 0.016) });
  beacons.mesh.renderOrder = 19;
  const arcs = createArcs(tier, kit, (tr) => { decals.spawnPulse({ lat: tr.lat, lon: tr.lon, kind: 'arrive', scale: 0.6 }); }, { planar, project: flat, groundAt });
  const glows = createGlows(1536, { planar, project: flat, unitsPerKm: 1 / TW.kmPerUnit, sun });
  const handsets = createGlows(2048, { planar, project: flat, unitsPerKm: 1 / TW.kmPerUnit, sun, handset: true });
  scene.add(glows.mesh, handsets.mesh, ...decals.meshes, ...arcs.meshes, beacons.mesh, markers.mesh);
  beacons.setMarkers(BEACONS);

  // ---------- CPU height / picking ----------
  function idAt(x, z) {
    const u = (x - RECT.x0) / RECT.w, v = (z - RECT.z0) / RECT.d;
    if (u < 0 || u >= 1 || v < 0 || v >= 1) return 0;
    return raster.ids[Math.floor(v * raster.H) * raster.W + Math.floor(u * raster.W)];
  }
  function valueOf(id) {
    const a = shared.uLayerA.value, b = shared.uLayerB.value, m = shared.uLayerMix.value;
    const va = a >= 0 && table.has[a * 256 + id] ? table.cur[a * 256 + id] : 0;
    if (m >= 0.999) return va;
    const vb = b >= 0 && table.has[b * 256 + id] ? table.cur[b * 256 + id] : 0;
    return vb + (va - vb) * m;
  }
  function heightOf(id) {
    if (!id || id > 250) return 0;
    return (HEIGHT.base + HEIGHT.gain * valueOf(id) + HEIGHT.lift * table.cur[FLAG_ROW * 256 + id]) * planar.uTIntro.value;
  }
  function heightAt(x, z) {
    const u = (x - RECT.x0) / RECT.w, v = (z - RECT.z0) / RECT.d;
    if (u < 0 || u >= 1 || v < 0 || v >= 1) return 0;
    const i = Math.floor(v * raster.H) * raster.W + Math.floor(u * raster.W);
    const e = relief.data[Math.min(relief.height - 1, Math.floor(v * relief.height)) * relief.width + Math.min(relief.width - 1, Math.floor(u * relief.width))];
    return heightOf(raster.ids[i]) * (raster.scale[i] || 255) / 255 + e * EXAG * planar.uTIntro.value;
  }
  function buildLabels() {
    const cols = 4, rows = 12, cw = 256, ch = 64;
    const entries = counties.map(c => ({ zh: c.zh, en: c.en.replace(/ (County|City)$/, ''), ...meta.get(c.id) })).concat(PLACES.map(p => ({ ...p, id: null, span: 0.05 })));
    const N = entries.length, canvases = {}, widths = { zh: new Float32Array(N), en: new Float32Array(N) };
    const draw = (lang) => {
      const cv = document.createElement('canvas'); cv.width = cols * cw; cv.height = rows * ch;
      const g = cv.getContext('2d');
      g.textAlign = 'center'; g.textBaseline = 'middle';
      entries.forEach((e, i) => {
        const x = (i % cols) * cw + cw / 2, y = Math.floor(i / cols) * ch + ch / 2;
        const text = lang === 'en' ? e.en.toUpperCase() : e.zh;
        g.font = lang === 'en' ? '600 30px ui-sans-serif, system-ui, "Segoe UI", sans-serif' : '600 38px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", "Noto Sans CJK TC", system-ui, sans-serif';
        const w = Math.min(cw - 16, g.measureText(text).width + 26);
        widths[lang][i] = w / cw;
        g.fillStyle = 'rgb(0,150,0)'; g.beginPath(); g.roundRect(x - w / 2, y - 25, w, 50, 6); g.fill();          // plate → green channel
        g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgb(255,0,0)'; g.fillText(text, x, y + 2, cw - 28); g.globalCompositeOperation = 'source-over';
      });
      const t = new CanvasTexture(cv); t.minFilter = LinearFilter; t.magFilter = LinearFilter; t.generateMipmaps = false;
      return t;
    };
    const quad = new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]);
    const pos = new Float32Array(N * 3), l = new Float32Array(N * 4), st = new Float32Array(N * 4), v = new Vector3();
    // priority: the six municipalities, then counties by size, then islets; a selected county jumps the queue
    const prio = entries.map((e, i) => (e.id && SIX.has(e.id) ? 3 : e.id ? 1 + Math.min(1, e.span / 1.2) : 0.5));
    const scale = entries.map((e) => (e.id && SIX.has(e.id) ? 1.15 : e.id ? 1.0 : 0.85));
    entries.forEach((e, i) => {
      project(e.lat, e.lon, v, 0.012); pos.set([v.x, v.y, v.z], i * 3);
      l.set([i % cols, rows - 1 - Math.floor(i / cols), scale[i], 0], i * 4);
    });
    const u = { ...planar, uAtlas: { value: null }, uRes: look.uRes, uPx: look.uPx, uCell: { value: new Vector2(1 / cols, 1 / rows) }, uShow: { value: 0 }, uLScale: { value: 1 } };
    const stateAttr = new InstancedBufferAttribute(st, 4); stateAttr.setUsage(35048);          // DynamicDrawUsage
    const mkGeo = () => {
      const g = new InstancedBufferGeometry();
      g.setAttribute('position', new BufferAttribute(quad, 3)); g.setIndex([0, 1, 2, 2, 1, 3]);
      g.setAttribute('aPos', new InstancedBufferAttribute(pos, 3)); g.setAttribute('aL', new InstancedBufferAttribute(l, 4)); g.setAttribute('aS', stateAttr);
      g.instanceCount = N;
      return g;
    };
    const leaders = add(new Mesh(mkGeo(), mk(labelVert, labelFrag, { uniforms: u, transparent: true, depthTest: false, defines: { LEADER: 1 } })), 17);
    const mesh = add(new Mesh(mkGeo(), mk(labelVert, labelFrag, { uniforms: u, transparent: true, depthTest: false })), 18);
    mesh.visible = leaders.visible = false;
    // ---- declutter (CPU, every frame, no allocations) ----
    const order = entries.map((_, i) => i), sx = new Float32Array(N), sy = new Float32Array(N), ok = new Uint8Array(N);
    const rx = new Float32Array(N), ry = new Float32Array(N), rw = new Float32Array(N), rhh = new Float32Array(N), slot = new Int8Array(N).fill(-1);
    const tgt = new Float32Array(N * 3);                                  // target offset x, y (css px) and alpha
    // candidate positions in units of (half-width, half-height): directly above first, then around, then further out
    const CAND = [[0, 2.4], [1.25, 1.2], [-1.25, 1.2], [0, 4.6], [1.5, 3.4], [-1.5, 3.4], [2.2, 0.2], [-2.2, 0.2], [0, 7.0], [2.4, 5.2], [-2.4, 5.2], [0, -2.6]];
    let goal = 0, lang = 'zh', placed = 0, selIdx = 0;
    const byPriority = (a, b) => (b + 1 === selIdx ? 9 : prio[b]) - (a + 1 === selIdx ? 9 : prio[a]) || a - b;
    function layout(dt, dist, res, pr, instant) {
      const W = res.x / pr, H = res.y / pr, sel = table.selectedIndex, gs = clamp(2.9 / dist, 0.62, 1);       // cards shrink as the camera pulls out
      u.uLScale.value = gs;
      for (let i = 0; i < N; i++) {
        const o = i * 3;
        v.set(pos[o], heightAt(pos[o], pos[o + 2]) + pos[o + 1], pos[o + 2]).project(camera);
        sx[i] = (v.x * 0.5 + 0.5) * W; sy[i] = (v.y * 0.5 + 0.5) * H;
        // small places only appear as the camera moves in
        ok[i] = v.z > -1 && v.z < 1 && sx[i] > -40 && sx[i] < W + 40 && sy[i] > -40 && sy[i] < H + 40 && (prio[i] >= 3 || i + 1 === sel || prio[i] * 2.3 - dist * 0.62 + 0.25 > 0) ? 1 : 0;
      }
      selIdx = sel; order.sort(byPriority);
      placed = 0;
      for (let k = 0; k < N; k++) {
        const i = order[k], hh = 15 * scale[i] * 0.86 * gs, hwid = 60 * scale[i] * widths[lang][i] * gs + 2;
        let found = -1;
        if (ok[i]) {
          for (let c = -1; c < CAND.length && found < 0; c++) {
            const ci = c < 0 ? slot[i] : c;                               // try last frame's slot first: labels do not jump about
            if (ci < 0 || (c >= 0 && ci === slot[i])) continue;
            const x = sx[i] + CAND[ci][0] * hwid, y = sy[i] + CAND[ci][1] * hh;
            if (x - hwid < 4 || x + hwid > W - 4 || y - hh < 4 || y + hh > H - 4) continue;
            let clash = false;
            for (let p = 0; p < placed && !clash; p++) clash = Math.abs(x - rx[p]) < hwid + rw[p] + 3 && Math.abs(y - ry[p]) < hh + rhh[p] + 2;
            if (!clash) { found = ci; rx[placed] = x; ry[placed] = y; rw[placed] = hwid; rhh[placed] = hh; placed++; }
          }
        }
        slot[i] = found;
        const o = i * 3;
        if (found >= 0) { tgt[o] = CAND[found][0] * hwid; tgt[o + 1] = CAND[found][1] * hh; tgt[o + 2] = 1; } else tgt[o + 2] = 0;
        const s4 = i * 4, kk = instant ? 1 : Math.min(1, dt * 9), ka = instant ? 1 : Math.min(1, dt * 5);
        if (st[s4 + 2] < 0.02 && found >= 0) { st[s4] = tgt[o]; st[s4 + 1] = tgt[o + 1]; }         // appear in place, do not fly in
        st[s4] += (tgt[o] - st[s4]) * kk; st[s4 + 1] += (tgt[o + 1] - st[s4 + 1]) * kk; st[s4 + 2] += (tgt[o + 2] - st[s4 + 2]) * ka;
        st[s4 + 3] = found > 2 ? 1 : found > 0 ? 0.55 : 0.3;                                        // leader strength grows with displacement
      }
      stateAttr.needsUpdate = true;
    }
    return {
      set(lg) {
        if (!lg) { goal = 0; return; }
        const key = lg === 'en' ? 'en' : 'zh';                        // ja reads the kanji names
        if (typeof document === 'undefined') return;
        u.uAtlas.value = canvases[key] || (canvases[key] = draw(key));
        lang = key; goal = 1; mesh.visible = leaders.visible = true;
      },
      update(dt, dist, res, pr) {
        if (u.uShow.value !== goal) { u.uShow.value += clamp(goal - u.uShow.value, -dt * 3, dt * 3); if (u.uShow.value <= 0) mesh.visible = leaders.visible = false; }
        if (mesh.visible) layout(dt, dist, res, pr, false);
      },
      /** Screen rectangles of the cards placed this frame (css px, centre + half sizes) — for tests and the dev page. */
      rects() { const out = []; for (let p = 0; p < placed; p++) out.push({ x: rx[p], y: ry[p], hw: rw[p], hh: rhh[p] }); return out; },
      dispose() { for (const k in canvases) canvases[k].dispose(); },
    };
  }
  const hit = { id: 0, lat: 0, lon: 0 };
  /** Marches the ray down through the prism height field. Writes lat/lon (and hit.id); false if it misses the table plane. */
  function raycast(o, d, out) {
    hit.id = 0;
    if (d.y >= -1e-5) return false;
    const top = HEIGHT.base + HEIGHT.gain + HEIGHT.lift + EXAG;
    let t0 = Math.max(0, (top - o.y) / d.y);
    const t1 = -o.y / d.y;
    if (t1 <= 0) return false;
    const horiz = Math.hypot(d.x, d.z) * (t1 - t0);                     // sample at least every ~0.6 texel so islets are not skipped
    const steps = Math.max(48, Math.min(480, Math.ceil(horiz / (RECT.d / raster.H * 0.6)))), dt = (t1 - t0) / steps;
    let id = 0, t = t1;
    for (let i = 0; i <= steps; i++) {
      const tt = t0 + dt * i, x = o.x + d.x * tt, z = o.z + d.z * tt, y = o.y + d.y * tt;
      const k = idAt(x, z);
      if (k && k <= 250 && y <= heightAt(x, z) + 1e-4) { id = k; t = tt; break; }
    }
    const x = o.x + d.x * t, z = o.z + d.z * t;
    if (!id) {                                    // sea hit: small islands get a forgiving pick radius
      const u = Math.floor((x - RECT.x0) / RECT.w * raster.W), v = Math.floor((z - RECT.z0) / RECT.d * raster.H);
      if (u >= 0 && u < raster.W && v >= 0 && v < raster.H) {
        const near = nearestId(raster.ids, raster.W, raster.H, u, v, Math.round(raster.H / 256), false);
        if (near && near <= 250) id = near;
      }
    }
    unproject(x, z, out);
    hit.id = id; hit.lat = out.lat; hit.lon = out.lon;
    return Math.abs(x - cx) < hw + 4 && Math.abs(z - cz) < hd + 4;
  }
  const space = createTheaterSpace();
  space.raycast = raycast;
  const countyIdOf = (index) => (index ? ids[index - 1] : null);
  const payload = (hitOk, out) => {
    const cid = hitOk ? countyIdOf(hit.id) : null;
    out.countyId = cid; out.alias = cid ? (aliasOf.get(cid) ?? null) : null; out.countryId = cid ? 'TWN' : null;
    out.lat = hitOk ? hit.lat : null; out.lon = hitOk ? hit.lon : null;
    return out;
  };

  let sweepClock = 3, intro = 0, introGoal = 0;
  return {
    scene, camera, space, table, decals, markers, arcs, glows, handsets, beacons, meta, ids, hit, payload,
    idTexture: raster.idTexture, reliefInfo: { real: relief.real, maxMetres: DEM_MAX_M, exaggeration: EXAG * TW.kmPerUnit * 1000 / DEM_MAX_M },
    /** County under a lat/lon (exact raster lookup), or null. */
    countyAt(lat, lon) { project(lat, lon, _g); return countyIdOf(((k) => (k && k <= 250 ? k : 0))(idAt(_g.x, _g.z))); },
    heightAtLatLon(lat, lon) { project(lat, lon, _g); return heightAt(_g.x, _g.z); },
    project,
    setAliases(map) {
      aliases.clear(); aliasOf.clear();
      if (map && typeof map === 'object') for (const k of Object.keys(map)) {
        const code = String(map[k]);
        if (meta.has(code)) { aliases.set(k, code); if (!aliasOf.has(code)) aliasOf.set(code, k); }
      }
    },
    resolve: (key) => { const c = aliases.get(key) ?? key; return meta.has(c) ? c : null; },
    setIntro(goal, instant) { introGoal = goal; if (instant) { intro = goal; planar.uTIntro.value = goal; } },
    setHaze(v) { hazeU.uHaze.value = Math.max(0, +v || 0); },
    setLabels(lang) { labels.set(lang); },
    labelRects: () => labels.rects(),
    setBeacons(v) { beacons.setMarkers(Array.isArray(v) ? v : v === false ? [] : BEACONS); },
    setTier(t) {
      haze.visible = t.detail > 0; beam.visible = t.detail > 0;
      for (const m of mats) if (m.defines && m.defines.DETAIL !== undefined && m.defines.DETAIL !== t.detail) { m.defines.DETAIL = t.detail; m.needsUpdate = true; }
      decals.setTier(t); arcs.setTier(t);
    },
    setViewport(res, pr) { look.uRes.value.copy(res); lineU.uRes.value.copy(res); railU.uRes.value.copy(res); look.uPx.value = lineU.uPx.value = railU.uPx.value = pr; },
    update(dt, time, res, pr, camDist) {
      look.uTime.value = time;
      if (intro !== introGoal) {
        intro += clamp(introGoal - intro, -dt / 1.1, dt / 1.6);
        const e = intro * intro * (3 - 2 * intro);
        planar.uTIntro.value = e;
      }
      sweepClock += dt;
      if (sweepClock > 9) sweepClock = 0;
      look.uSweep.value = RECT.z0 - 0.3 + sweepClock * 1.05;           // north → south in ≈ 3 s, then rests off-table
      table.update(dt);
      const zoom = clamp(camDist / 3.5, 0.3, 1.8);
      lineU.uWidth.value = 0.55 + 0.35 * (1 - clamp((camDist - 0.6) / 3, 0, 1));
      decals.update(dt, time, 0.5 + 0.5 * zoom);
      arcs.update(dt, time, res, pr);
      markers.update(dt); beacons.update(dt);
      glows.update(dt, time); handsets.update(dt, time);
      labels.update(dt, camDist, res, pr);
    },
    dispose() {
      for (const m of mats) m.dispose();
      scene.traverse((o) => { if (o.geometry && o.material && mats.includes(o.material)) o.geometry.dispose(); });
      raster.idTexture.dispose(); raster.distTexture.dispose(); raster.farTexture.dispose(); relief.texture.dispose();
      table.dispose(); labels.dispose(); handsets.dispose(); decals.dispose(); markers.dispose(); beacons.dispose(); arcs.dispose(); glows.dispose();
    },
  };
}
