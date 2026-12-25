// Taiwan theatre: a holographic tactical table (second scene). County prisms rise from a dark glass sea; height
// and colour follow the same data layers as the globe. All overlay systems (hotspots, pulses, markers, transits,
// link arcs, city glows) exist a second time in table space and are addressed with lat/lon like on the globe.
import { Scene, PerspectiveCamera, Mesh, ShaderMaterial, PlaneGeometry, SphereGeometry, BufferGeometry, BufferAttribute,
  Vector2, Vector3, Vector4, BackSide, DoubleSide, AdditiveBlending, NormalBlending, InstancedBufferGeometry, InstancedBufferAttribute,
  CanvasTexture, LinearFilter } from '../../vendor/three.bundle.js';
import { TW, RECT, tx, tz, project, unproject, buildRaster, buildRelief, buildPrisms, buildBorderLines, buildRail, contextPolysFor } from './theater-geo.js';
import { prismVert, prismFrag, tableVert, tableFrag, lineVert, lineFrag, hazeVert, hazeFrag, roomVert, roomFrag, terrainVert, terrainFrag,
  labelVert, labelFrag } from './shaders/theater.glsl.js';
import { createDataTable, FLAG_ROW } from './datatable.js';
import { nearestId } from './raster.js';
import { createDecals } from './decals.js';
import { createMarkers } from './markers.js';
import { createArcs } from './arcs.js';
import { createGlows } from './glows.js';
import { clamp, damp, DEG } from './geo.js';

const HEIGHT = { base: 0.02, gain: 0.23, lift: 0.02 };
const EXAG = 0.13;                 // relief height of the highest summit in table units (≈ 7× true scale)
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
    defaultPose: { lat: 23.72, lon: 120.72, dist: 3.5, tilt: 44, heading: 0, roll: 0, fov: 34, dof: 0 },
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

export function createTheater({ counties, contextEntry, tier, kit, shared, sun }) {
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
  const relief = buildRelief(raster);

  // ---------- shared uniforms ----------
  const planar = {
    uTId: { value: raster.idTexture }, uTData: { value: table.texture },
    uTView: { value: new Vector4(RECT.x0, RECT.z0, 1 / RECT.w, 1 / RECT.d) },
    uTIdSize: { value: new Vector2(raster.W, raster.H) },
    uTHeight: { value: new Vector3(HEIGHT.base, HEIGHT.gain, HEIGHT.lift) },
    uTLayerA: shared.uLayerA, uTLayerB: shared.uLayerB, uTLayerMix: shared.uLayerMix,
    uTIntro: { value: 0 }, uTExag: { value: EXAG }, uRelief: { value: relief },
  };
  const look = {
    ...planar, uRamp: shared.uRamp, uTDist: { value: raster.distTexture }, uTFar: { value: raster.farTexture },
    uTime: { value: 0 }, uOverlay: shared.uOverlay, uSweep: { value: 99 }, uPattern: shared.uPattern,
    uGeo: { value: new Vector4(TW.lat0, TW.lon0, TW.K, TW.cos0) },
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
  const tableGeo = new PlaneGeometry(14, 14); tableGeo.rotateX(-Math.PI / 2); tableGeo.translate(0.15, 0, 0);
  add(new Mesh(tableGeo, mk(tableVert, tableFrag)), 0);
  const prisms = add(new Mesh(buildPrisms(counties), mk(prismVert, prismFrag)), 1);
  const lineU = { ...look, uWidth: { value: 0.6 } }, railU = { ...look, uWidth: { value: 0.75 } };
  const borders = add(new Mesh(buildBorderLines(counties), mk(lineVert, lineFrag, { uniforms: lineU, transparent: true })), 3);
  const rail = add(new Mesh(buildRail(HSR), mk(lineVert, lineFrag, { uniforms: railU, transparent: true, additive: true, defines: { RAIL: 1 } })), 4);
  // holographic terrain over the main island (medium+)
  const tg = new PlaneGeometry(tx(122.05) - tx(119.95), tz(21.85) - tz(25.38), tier.detail > 1 ? 260 : 150, tier.detail > 1 ? 440 : 250); tg.rotateX(-Math.PI / 2);
  tg.translate((tx(122.05) + tx(119.95)) / 2, 0, (tz(21.85) + tz(25.38)) / 2);
  const terrain = add(new Mesh(tg, mk(terrainVert, terrainFrag, { transparent: true })), 2);
  terrain.material.depthWrite = true; terrain.visible = tier.detail > 0;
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
  const rImg = relief.image;
  function heightAt(x, z) {
    const u = (x - RECT.x0) / RECT.w, v = (z - RECT.z0) / RECT.d;
    if (u < 0 || u >= 1 || v < 0 || v >= 1) return 0;
    const i = Math.floor(v * raster.H) * raster.W + Math.floor(u * raster.W);
    const e = rImg.data[Math.min(rImg.height - 1, Math.floor(v * rImg.height)) * rImg.width + Math.min(rImg.width - 1, Math.floor(u * rImg.width))] / 255;
    return heightOf(raster.ids[i]) * (raster.scale[i] || 255) / 255 + e * EXAG * planar.uTIntro.value;
  }
  function buildLabels() {
    const cols = 4, rows = 12, cw = 256, ch = 64;
    const entries = counties.map(c => ({ zh: c.zh, en: c.en.replace(/ (County|City)$/, ''), ...meta.get(c.id) })).concat(PLACES.map(p => ({ ...p, span: 0.05 })));
    const canvases = {};
    const draw = (lang) => {
      const cv = document.createElement('canvas'); cv.width = cols * cw; cv.height = rows * ch;
      const g = cv.getContext('2d');
      g.textAlign = 'center'; g.textBaseline = 'middle';
      entries.forEach((e, i) => {
        const x = (i % cols) * cw + cw / 2, y = Math.floor(i / cols) * ch + ch / 2;
        const text = lang === 'en' ? e.en.toUpperCase() : e.zh;
        g.font = lang === 'en' ? '600 30px ui-sans-serif, system-ui, "Segoe UI", sans-serif' : '600 38px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", "Noto Sans CJK TC", system-ui, sans-serif';
        const w = Math.min(cw - 16, g.measureText(text).width + 26);
        g.fillStyle = 'rgb(0,150,0)'; g.beginPath(); g.roundRect(x - w / 2, y - 25, w, 50, 6); g.fill();          // plate → green channel
        g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgb(255,0,0)'; g.fillText(text, x, y + 2, cw - 28); g.globalCompositeOperation = 'source-over';
      });
      const t = new CanvasTexture(cv); t.minFilter = LinearFilter; t.magFilter = LinearFilter; t.generateMipmaps = false;
      return t;
    };
    const g = new InstancedBufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), 3)); g.setIndex([0, 1, 2, 2, 1, 3]);
    const pos = new Float32Array(entries.length * 3), l = new Float32Array(entries.length * 4), v = new Vector3();
    entries.forEach((e, i) => {
      project(e.lat, e.lon, v, 0.012); pos.set([v.x, v.y, v.z], i * 3);
      l.set([i % cols, rows - 1 - Math.floor(i / cols), clamp(e.span / 0.9, 0.08, 1), 0], i * 4);
    });
    g.setAttribute('aPos', new InstancedBufferAttribute(pos, 3)); g.setAttribute('aL', new InstancedBufferAttribute(l, 4));
    g.instanceCount = entries.length;
    const u = { ...planar, uAtlas: { value: null }, uRes: look.uRes, uPx: look.uPx, uCell: { value: new Vector2(1 / cols, 1 / rows) }, uShow: { value: 0 }, uDist: { value: 3.5 } };
    const mesh = add(new Mesh(g, mk(labelVert, labelFrag, { uniforms: u, transparent: true, depthTest: false })), 18);
    mesh.visible = false;
    let goal = 0;
    return {
      set(lang) {
        if (!lang) { goal = 0; return; }
        const key = lang === 'en' ? 'en' : 'zh';                      // ja reads the kanji names
        if (typeof document === 'undefined') return;
        u.uAtlas.value = canvases[key] || (canvases[key] = draw(key));
        goal = 1; mesh.visible = true;
      },
      update(dt, dist) {
        u.uDist.value = dist;
        if (u.uShow.value !== goal) { u.uShow.value += clamp(goal - u.uShow.value, -dt * 3, dt * 3); if (u.uShow.value <= 0) mesh.visible = false; }
      },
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
    return Math.abs(x - 0.15) < 7 && Math.abs(z) < 7;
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
    idTexture: raster.idTexture,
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
    setBeacons(v) { beacons.setMarkers(Array.isArray(v) ? v : v === false ? [] : BEACONS); },
    setTier(t) {
      haze.visible = t.detail > 0; terrain.visible = t.detail > 0;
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
      labels.update(dt, camDist);
    },
    dispose() {
      for (const m of mats) m.dispose();
      scene.traverse((o) => { if (o.geometry && o.material && mats.includes(o.material)) o.geometry.dispose(); });
      raster.idTexture.dispose(); raster.distTexture.dispose(); raster.farTexture.dispose(); relief.dispose();
      table.dispose(); labels.dispose(); handsets.dispose(); decals.dispose(); markers.dispose(); beacons.dispose(); arcs.dispose(); glows.dispose();
    },
  };
}
