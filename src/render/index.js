// MYSTIC globe renderer — public entry point. See docs/RENDER_API.md.
import { WebGLRenderer, Scene, PerspectiveCamera, Vector2, Vector3, ACESFilmicToneMapping, NoToneMapping,
  SRGBColorSpace } from '../../vendor/three.bundle.js';
import { TIERS, tierOf, lowerTier, QUALITY_ORDER } from './quality.js';
import { loadImage, loadJSON, makeTexture, createProgress } from './assets.js';
import { createCountries, LAYERS, LAYER_INDEX } from './countries.js';
import { layerLegend } from './ramps.js';
import { createEarth } from './earth.js';
import { createSky } from './sky.js';
import { createDecals } from './decals.js';
import { createIconKit, createMarkers } from './markers.js';
import { createArcs } from './arcs.js';
import { createCameraRig, CAM } from './camera.js';
import { createPost } from './post.js';
import { latLonToVec3, vec3ToLatLon, clamp, damp, DEG } from './geo.js';

export { LAYERS, QUALITY_ORDER };
export const LOAD_KEYS = Object.freeze({
  geo: 'ui.loading.geo', textures: 'ui.loading.textures', build: 'ui.loading.borders',
  shaders: 'ui.loading.shaders', ready: 'ui.loading.ready',
});

const TEX = [ // key, file, srgb, weight (≈ MB), downscale with tier.texMax?
  ['day', 'earth-blue-marble.jpg', true, 1.5, true],
  ['night', 'earth-night.jpg', true, 0.7, true],
  ['normal', 'earth_normal_2048.jpg', false, 0.35, false],
  ['spec', 'earth_specular_2048.jpg', false, 0.25, false],
  ['clouds', 'earth_clouds_1024.png', false, 0.25, false],
  ['sky', 'night-sky.png', true, 0.9, true],
];

export async function createRenderer(canvas, { quality = 'high', assetsBase = './assets/', onProgress } = {}) {
  if (!canvas || typeof canvas.getContext !== 'function') throw new Error('render: a canvas element is required');
  let qName = TIERS[quality] ? quality : 'high';
  let tier = tierOf(qName);
  const base = assetsBase.endsWith('/') ? assetsBase : assetsBase + '/';

  const gl = new WebGLRenderer({ canvas, antialias: false, alpha: false, stencil: false, depth: true, powerPreference: 'high-performance' });
  if (!gl.capabilities.isWebGL2) { gl.dispose(); throw new Error('render: WebGL2 is required'); }
  gl.outputColorSpace = SRGBColorSpace;
  gl.setClearColor(0x05080f, 1);
  const maxAniso = gl.capabilities.getMaxAnisotropy();
  const maxTex = gl.capabilities.maxTextureSize;

  // ---------- assets ----------
  const progress = createProgress(onProgress);
  progress.add(1); for (const t of TEX) progress.add(t[3]); progress.add(1.2);
  progress.label(LOAD_KEYS.geo);
  const textures = {};
  const loadedWidth = {};
  const loadTex = async ([key, file, srgb, , scalable], t) => {
    const cap = Math.min(maxTex, scalable ? t.texMax : 4096);
    const img = await loadImage(base + 'textures/' + file, cap);
    loadedWidth[key] = img.width || img.naturalWidth;
    return makeTexture(img, { srgb, aniso: Math.min(maxAniso, t.aniso), repeatX: true });
  };
  let countriesJson;
  try {
    const jobs = TEX.map(async (def) => { textures[def[0]] = await progress.track(loadTex(def, tier), def[3], LOAD_KEYS.textures); });
    countriesJson = await progress.track(loadJSON(base + 'geo/countries.json'), 1, LOAD_KEYS.textures);
    await Promise.all(jobs);
  } catch (err) {
    for (const k in textures) textures[k].dispose();
    gl.dispose();
    throw err;
  }

  progress.label(LOAD_KEYS.build);
  await new Promise(r => setTimeout(r, 0));                 // let the loading UI paint before the heavy raster step
  const countries = createCountries(countriesJson, tier);
  progress.step(0.6, LOAD_KEYS.shaders);

  // ---------- scene ----------
  const scene = new Scene();
  const camera = new PerspectiveCamera(CAM.baseFov, 1, 0.05, 100);
  const earth = createEarth({ textures, countries, tier });
  const sky = createSky({ textures, tier, sun: earth.sun });
  const decals = createDecals(tier);
  const kit = createIconKit();
  const markers = createMarkers(kit);
  const arcs = createArcs(tier, kit, (tr) => { decals.spawnPulse({ lat: tr.lat, lon: tr.lon, kind: 'arrive', scale: 1 }); });
  scene.add(sky.group, earth.group, countries.borders, ...decals.meshes, ...arcs.meshes, markers.mesh);

  // ---------- state ----------
  const listeners = new Map();
  const emit = (type, payload) => { const s = listeners.get(type); if (s) for (const fn of [...s]) { try { fn(payload); } catch (e) { console.error('render listener error', e); } } };
  let width = canvas.clientWidth || canvas.width || 1280, height = canvas.clientHeight || canvas.height || 720;
  let deviceDpr = (typeof window !== 'undefined' && window.devicePixelRatio) || 1, pr = 1;
  const res = new Vector2(1, 1);
  let post = null, time = 0, disposed = false, contextLost = false, firstFrame = true;
  let layerMix = 1, overlayGoal = 1;
  let autoQuality = true, perfEma = 16, perfBad = 0, perfWarm = 0, lastStamp = 0, dynScale = 1;
  let sunMode = 'camera';
  const sunTarget = new Vector3(1, 0.3, 0.5).normalize();
  const hoverLL = { lat: 0, lon: 0 }, pickLL = { lat: 0, lon: 0 };
  let hoverId = null, hoverOnGlobe = false, cursor = '';
  const _v = new Vector3(), _r = new Vector3(), _u = new Vector3(), _ll = { lat: 0, lon: 0 };
  let fxOverride = {};

  const rig = createCameraRig(camera, canvas, {
    onClick(x, y) {
      const hit = rig.raycast(x, y, pickLL);
      emit('pick', hit ? { countryId: countries.pick(pickLL.lat, pickLL.lon), lat: pickLL.lat, lon: pickLL.lon } : { countryId: null, lat: null, lon: null });
    },
    onCursor() { updateCursor(); },
  });

  function updateCursor() {
    const c = !rig.interactive ? '' : rig.drag.active ? 'grabbing' : hoverId ? 'pointer' : hoverOnGlobe ? 'grab' : '';
    if (c !== cursor) { cursor = c; canvas.style.cursor = c; }
  }
  canvas.style.touchAction = 'none';

  function buildPost() {
    post?.dispose(); post = null;
    if (tier.post) {
      gl.toneMapping = NoToneMapping;
      post = createPost(gl, scene, camera, tier, width, height, pr);
      post.setSize(width, height, pr);
      post.setFx(fxOverride);
    } else {
      gl.toneMapping = ACESFilmicToneMapping; gl.toneMappingExposure = 1.0;
    }
  }
  function applySize() {
    pr = Math.max(0.4, Math.min(deviceDpr, tier.dprCap) * dynScale);
    gl.setPixelRatio(pr);
    gl.setSize(width, height, false);
    res.set(width * pr, height * pr);
    rig.setViewport(width, height);
    kit.uniforms.uRes.value.copy(res); kit.uniforms.uPx.value = pr;
    post?.setSize(width, height, pr);
  }
  applySize(); buildPost();

  // ---------- sun ----------
  function setSunTime(dayFloat) {
    if (typeof dayFloat !== 'number' || dayFloat !== dayFloat) return;
    sunMode = 'world';
    const frac = dayFloat - Math.floor(dayFloat);
    const decl = 23.44 * Math.sin(2 * Math.PI * ((dayFloat % 365.25) - 80) / 365.25);
    latLonToVec3(decl, 180 - 360 * frac, 1, sunTarget);
  }
  function updateSun(dt) {
    if (sunMode === 'camera') {                 // "studio" sun: fixed relative to the camera, always a nice terminator
      _v.copy(camera.position).normalize();
      _r.setFromMatrixColumn(camera.matrixWorld, 0); _u.setFromMatrixColumn(camera.matrixWorld, 1);
      sunTarget.copy(_v).multiplyScalar(0.42).addScaledVector(_r, -0.82).addScaledVector(_u, 0.38).normalize();
    }
    const s = earth.sun;
    const k = firstFrame ? 1 : damp(sunMode === 'camera' ? 2.5 : 5, dt);
    s.lerp(sunTarget, k);
    if (s.lengthSq() < 1e-6) s.copy(sunTarget); s.normalize();
  }

  // ---------- quality ----------
  async function upgradeTextures(t) {
    for (const def of TEX) {
      if (!def[4]) continue;
      const want = Math.min(maxTex, t.texMax);
      if ((loadedWidth[def[0]] || 0) >= Math.min(want, 4096)) continue;
      try {
        const tex = await loadTex(def, t);
        if (disposed) { tex.dispose(); return; }
        const old = textures[def[0]]; textures[def[0]] = tex;
        if (def[0] === 'day') earth.uniforms.uDay.value = tex;
        else if (def[0] === 'night') earth.uniforms.uNight.value = tex;
        else if (def[0] === 'sky') sky.setMap(tex);
        old.dispose();
      } catch (e) { console.warn('render: texture upgrade failed', e); }
    }
  }
  function setQuality(q) {
    if (!TIERS[q] || disposed) return;
    const changed = q !== qName;
    qName = q; tier = tierOf(q);
    perfWarm = 0; perfBad = 0;
    if (!changed && dynScale === 1) return;
    dynScale = 1;
    if (!changed) { applySize(); return; }
    earth.setTier(tier); sky.setTier(tier); decals.setTier(tier); arcs.setTier(tier);
    countries.rebuildIds(tier.idWidth);
    earth.uniforms.uIdSize.value.set(countries.idWidth, countries.idHeight);
    for (const k in textures) { const a = Math.min(maxAniso, tier.aniso); if (textures[k].anisotropy !== a) { textures[k].anisotropy = a; textures[k].needsUpdate = true; } }
    applySize(); buildPost();
    upgradeTextures(tier);
    emit('quality', { quality: qName, scale: 1 });
  }
  function monitor() {
    const now = performance.now();
    const gap = now - lastStamp; lastStamp = now;
    if (!autoQuality || gap > 250 || gap <= 0) return;
    if (++perfWarm < 90) { perfEma = Math.min(gap, 34); return; }
    perfEma += (gap - perfEma) * 0.05;
    if (perfEma > 42) perfBad += gap; else perfBad = Math.max(0, perfBad - gap * 2);
    if (perfBad > 2500) {
      const lower = lowerTier(qName);
      perfBad = 0; perfWarm = 0;
      if (lower) setQuality(lower);
      else if (dynScale > 0.5) {                 // already at the lowest tier: shed resolution instead
        dynScale = Math.max(0.5, dynScale * 0.8); applySize();
        emit('quality', { quality: qName, scale: dynScale });
      }
    }
  }

  // ---------- frame ----------
  function render(dtSeconds) {
    if (disposed || contextLost) return;
    if (typeof document !== 'undefined' && document.hidden) { lastStamp = 0; return; }
    const dt = clamp(+dtSeconds || 0, 0, 0.1);
    time += dt;
    rig.update(dt);
    const camDist = camera.position.length();
    updateSun(dt);
    if (layerMix < 1) { layerMix = Math.min(1, layerMix + dt / 0.45); earth.uniforms.uLayerMix.value = layerMix * layerMix * (3 - 2 * layerMix); }
    const ou = earth.uniforms.uOverlay; if (ou.value !== overlayGoal) { ou.value += (overlayGoal - ou.value) * damp(6, dt); if (Math.abs(ou.value - overlayGoal) < 0.003) ou.value = overlayGoal; }
    earth.update(dt, time, camDist);
    const zoom = 1 - clamp((camDist - 1.3) / 2.4, 0, 1);
    countries.update(dt, time, res, pr, zoom);
    decals.update(dt, time, camDist);
    arcs.update(dt, time, res, pr);
    markers.update(dt);
    kit.uniforms.uTime.value = time;
    sky.update(time, camera, pr, width / height);

    // hover (one analytic ray per frame, no allocations)
    if (rig.interactive && rig.pointer.inside && !rig.drag.active) {
      const hit = rig.raycast(rig.pointer.x, rig.pointer.y, hoverLL);
      const id = hit ? countries.pick(hoverLL.lat, hoverLL.lon) : null;
      if (id !== hoverId || hit !== hoverOnGlobe) {
        const idChanged = id !== hoverId;
        hoverId = id; hoverOnGlobe = hit;
        countries.setHover(id);
        updateCursor();
        if (idChanged) emit('hover', { countryId: id, lat: hit ? hoverLL.lat : null, lon: hit ? hoverLL.lon : null });
      }
    } else if (hoverId !== null || hoverOnGlobe) {
      if (!rig.drag.active) { const had = hoverId; hoverId = null; hoverOnGlobe = false; countries.setHover(null); updateCursor(); if (had) emit('hover', { countryId: null, lat: null, lon: null }); }
    }

    if (post) post.render(dt, time); else gl.render(scene, camera);
    if (firstFrame) { firstFrame = false; queueMicrotask(() => emit('ready', { quality: qName })); }
    monitor();
  }

  // ---------- context loss ----------
  const onLost = (e) => { e.preventDefault(); contextLost = true; emit('contextlost', {}); };
  const onRestored = () => { contextLost = false; lastStamp = 0; perfWarm = 0; buildPost(); applySize(); emit('contextrestored', {}); };
  canvas.addEventListener('webglcontextlost', onLost, false);
  canvas.addEventListener('webglcontextrestored', onRestored, false);

  // ---------- warm-up ----------
  try { await gl.compileAsync(scene, camera); } catch { /* fall back to lazy compilation */ }
  progress.step(0.6, LOAD_KEYS.ready);

  const api = {
    // --- lifecycle ---
    resize(w, h, dpr) {
      if (!(w > 0 && h > 0)) return;
      width = Math.round(w); height = Math.round(h);
      if (typeof dpr === 'number' && dpr > 0) deviceDpr = dpr;
      applySize();
    },
    render,
    dispose() {
      if (disposed) return;
      disposed = true;
      arcs.flush(); rig.dispose();
      canvas.removeEventListener('webglcontextlost', onLost); canvas.removeEventListener('webglcontextrestored', onRestored);
      canvas.style.cursor = '';
      post?.dispose(); earth.dispose(); sky.dispose(); countries.dispose(); decals.dispose(); arcs.dispose(); markers.dispose(); kit.dispose();
      for (const k in textures) textures[k].dispose();
      listeners.clear();
      gl.renderLists.dispose(); gl.dispose();
    },
    setQuality,
    getQuality: () => qName,
    setAutoQuality(v) { autoQuality = !!v; perfBad = 0; perfWarm = 0; },
    // --- data layers ---
    setCountryValues(layer, values) { return countries.setValues(layer, values); },
    setActiveLayer(layer) {
      const idx = layer == null || layer === 'none' ? -1 : LAYER_INDEX[layer];
      if (idx === undefined || idx === earth.uniforms.uLayerA.value) return;
      earth.uniforms.uLayerB.value = earth.uniforms.uLayerA.value;
      earth.uniforms.uLayerA.value = idx;
      layerMix = 0; earth.uniforms.uLayerMix.value = 0;
    },
    setSelected(id) { countries.setSelected(id); },
    setHighlighted(ids) { countries.setHighlighted(ids); },
    setHotspots(list) { decals.setHotspots(list); },
    setFlights(list) { arcs.setFlights(list); },
    spawnPulse(p) { if (p && typeof p.lat === 'number' && typeof p.lon === 'number') decals.spawnPulse(p); },
    spawnTransit(t) { return arcs.spawnTransit(t); },
    setMarkers(list) { markers.setMarkers(list); },
    // --- environment / camera ---
    setSunTime,
    setSunMode(m) { if (m === 'camera' || m === 'world') sunMode = m; },
    setAutoRotate(v) { rig.setAutoRotate(v); },
    setInteractive(v) { rig.setInteractive(v); updateCursor(); },
    flyTo(o) { return rig.flyTo(o || {}); },
    flyToCountry(id, o = {}) {
      const c = countries.info(id);
      if (!c) return Promise.resolve(false);
      return rig.flyTo({ lat: c.lat, lon: c.lon, distance: clamp(1.28 + c.span * 0.034, 1.4, 3.2), ...o });
    },
    playShots(shots, o) { return rig.playShots(shots, o); },
    stopShots() { rig.stopShots(false); },
    getCameraPose() { const p = rig.pose; return { lat: p.lat, lon: p.lon, distance: p.dist, tilt: p.tilt, roll: p.roll, fov: p.fov }; },
    setCameraPose(p) { if (p) rig.setPose(p, true); },
    setViewOffset(x, y, instant = false) { rig.setShift(x, y, instant); },
    // --- look ---
    setFx(o) { fxOverride = { ...fxOverride, ...o }; post?.setFx(o); },
    setPalette(p) { countries.setPalette(p === 'cvd' ? 'cvd' : 'default'); },
    setOverlayOpacity(v) { overlayGoal = clamp(+v, 0, 1); },
    setGrid(v) { earth.uniforms.uGrid.value = clamp(+v, 0, 1); },
    setBorderOpacity(v) { countries.borderMat.uniforms.uOpacity.value = clamp(+v, 0, 3); },
    getLayerLegend: (layer, palette) => layerLegend(layer, palette),
    // --- queries ---
    on(type, fn) {
      if (typeof fn !== 'function') return () => {};
      let s = listeners.get(type); if (!s) listeners.set(type, s = new Set());
      s.add(fn);
      return () => s.delete(fn);
    },
    getScreenPosition(lat, lon, out = { x: 0, y: 0, visible: false }, altitude = 0) {
      latLonToVec3(lat, lon, 1 + altitude, _v);
      const facing = _v.dot(camera.position) > 1.0;
      _v.project(camera);
      out.x = (_v.x * 0.5 + 0.5) * width; out.y = (-_v.y * 0.5 + 0.5) * height;
      out.visible = facing && _v.z > -1 && _v.z < 1 && Math.abs(_v.x) <= 1 && Math.abs(_v.y) <= 1;
      return out;
    },
    pickAt(x, y) {
      if (!rig.raycast(x, y, _ll)) return { countryId: null, lat: null, lon: null };
      return { countryId: countries.pick(_ll.lat, _ll.lon), lat: _ll.lat, lon: _ll.lon };
    },
    countryAt: (lat, lon) => countries.pick(lat, lon),
    getCountryIds: () => countries.ids.slice(),
    getStats() { const i = gl.info; return { quality: qName, pixelRatio: pr, frameMs: perfEma, drawCalls: i.render.calls, triangles: i.render.triangles, textures: i.memory.textures, geometries: i.memory.geometries }; },
  };
  return api;
}
