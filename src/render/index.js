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
import { createCameraRig, createGlobeSpace, CAM } from './camera.js';
import { createGlows } from './glows.js';
import { createTheater } from './theater.js';
import { createPost, MOODS } from './post.js';
import { latLonToVec3, vec3ToLatLon, clamp, damp, DEG } from './geo.js';

export { LAYERS, QUALITY_ORDER };
export const MOOD_GRADES = Object.freeze(Object.keys(MOODS));
export const LOAD_KEYS = Object.freeze({
  geo: 'ui.loading.geo', textures: 'ui.loading.textures', build: 'ui.loading.borders',
  shaders: 'ui.loading.shaders', ready: 'ui.loading.ready',
});

const TEX = [ // key, 4K file, srgb, weight (≈ MB), 8K file (high / ultra, loaded lazily after the first frame), single channel
  ['day', 'earth-day-4k.jpg', true, 1.5, 'earth-day-8k.jpg', false],
  ['lights', 'earth-lights-4k.jpg', false, 0.4, 'earth-lights-8k.jpg', true],
  ['clouds', 'earth-clouds-4k.jpg', false, 2.3, 'earth-clouds-8k.jpg', true],
  ['topo', 'earth-topo-4k.jpg', false, 0.3, 'earth-topo-8k.jpg', true],
  ['normal', 'earth_normal_2048.jpg', false, 0.35, null, false],
  ['spec', 'earth_specular_2048.jpg', false, 0.25, null, false],
  ['sky', 'starmap-4k.jpg', true, 2.1, null, false],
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
  gl.info.autoReset = false;
  const maxAniso = gl.capabilities.getMaxAnisotropy();
  const maxTex = gl.capabilities.maxTextureSize;

  // ---------- assets ----------
  const progress = createProgress(onProgress);
  progress.add(1); for (const t of TEX) progress.add(t[3]); progress.add(1.2);
  if (tier.hiGeo) progress.add(1.5);
  progress.label(LOAD_KEYS.geo);
  const textures = {};
  const loadedWidth = {}, loadedFull = {};
  const loadTex = async ([key, file, srgb, , hd, red], t, wantHd = false) => {
    const cap = Math.min(maxTex, t.texMax);
    const img = await loadImage(base + 'textures/' + (wantHd && hd ? hd : file), cap);
    loadedWidth[key] = img.width || img.naturalWidth; loadedFull[key] = !(img instanceof HTMLCanvasElement);
    return makeTexture(img, { srgb, red, aniso: Math.min(maxAniso, t.aniso), repeatX: true });
  };
  let countriesJson, hiJson = null;
  try {
    const jobs = TEX.map(async (def) => { textures[def[0]] = await progress.track(loadTex(def, tier), def[3], LOAD_KEYS.textures); });
    const hiJob = tier.hiGeo ? progress.track(loadJSON(base + 'geo/countries-hi.json'), 1.5, LOAD_KEYS.textures).catch((e) => { console.warn('render: hi-res borders unavailable', e); return null; }) : null;
    countriesJson = await progress.track(loadJSON(base + 'geo/countries.json'), 1, LOAD_KEYS.textures);
    if (hiJob) hiJson = await hiJob;
    await Promise.all(jobs);
  } catch (err) {
    for (const k in textures) textures[k].dispose();
    gl.dispose();
    throw err;
  }

  progress.label(LOAD_KEYS.build);
  await new Promise(r => setTimeout(r, 0));                 // let the loading UI paint before the heavy raster step
  const countries = createCountries(countriesJson, tier);
  const idWidthFor = (t) => Math.min(t.idWidth, maxTex);
  let hiMesh = null;
  if (hiJson) { hiMesh = countries.setHiData(hiJson); countries.rebuildIds(idWidthFor(tier), true); }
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
  const glows = createGlows(1536, { sun: earth.sun });
  const handsets = createGlows(2048, { sun: earth.sun, handset: true });
  scene.add(sky.group, earth.group, countries.borders, glows.mesh, handsets.mesh, ...decals.meshes, ...arcs.meshes, markers.mesh);
  const globe = { decals, markers, arcs, glows, handsets };
  const globeSpace = createGlobeSpace();
  let theater = null, theaterJob = null;
  let addr = 'globe';            // which space the overlay API addresses ('globe' | 'theater')
  let view = 'globe';            // which scene is on screen outside of a cross-fade
  const fade = { active: false, t: 0, dur: 1, to: 'globe', resolve: null };
  const sys = () => (addr === 'theater' && theater ? theater : globe);
  if (hiMesh) scene.add(hiMesh);

  // ---------- state ----------
  const listeners = new Map();
  const emit = (type, payload) => { const s = listeners.get(type); if (s) for (const fn of [...s]) { try { fn(payload); } catch (e) { console.error('render listener error', e); } } };
  let width = canvas.clientWidth || canvas.width || 1280, height = canvas.clientHeight || canvas.height || 720;
  let deviceDpr = (typeof window !== 'undefined' && window.devicePixelRatio) || 1, pr = 1;
  const res = new Vector2(1, 1);
  let post = null, time = 0, disposed = false, contextLost = false, firstFrame = true;
  let layerMix = 1, overlayGoal = 1;
  let autoQuality = true, perfEma = 16, perfBad = 0, perfWarm = 0, perfSlow = 0, lastStamp = 0, dynScale = 1;
  let sunMode = 'camera';
  const sunTarget = new Vector3(1, 0.3, 0.5).normalize();
  const hoverLL = { lat: 0, lon: 0 }, pickLL = { lat: 0, lon: 0 };
  let hoverId = null, hoverOnGlobe = false, cursor = '';
  const _v = new Vector3(), _r = new Vector3(), _u = new Vector3(), _n = new Vector3(), _ll = { lat: 0, lon: 0 };
  let fxOverride = {};
  const mood = { grade: 'neutral', amount: 0 };
  let sunAssist = 0, fxDof = 0, kick = 0, passCount = 0, dofOk = true, sunLock = false, sunEase = 0, perfGood = 0;
  const _sun = new Vector3();

  const pickPayload = (x, y, ll) => {
    const hit = rig.raycast(x, y, ll);
    if (rig.space !== globeSpace) return theater.payload(hit, {});
    return hit ? { countryId: countries.pick(ll.lat, ll.lon), lat: ll.lat, lon: ll.lon } : { countryId: null, lat: null, lon: null };
  };
  const rig = createCameraRig(camera, canvas, {
    onClick(x, y) { emit('pick', pickPayload(x, y, pickLL)); },
    onCursor() { updateCursor(); },
  }, globeSpace);

  function updateCursor() {
    const c = !rig.interactive ? '' : rig.drag.active ? 'grabbing' : hoverId ? 'pointer' : hoverOnGlobe ? 'grab' : '';
    if (c !== cursor) { cursor = c; canvas.style.cursor = c; }
  }
  canvas.style.touchAction = 'none';

  function buildPost() {
    post?.dispose(); post = null;
    if (tier.post && (tier.bloom || gl.extensions.has('EXT_color_buffer_float') || gl.extensions.has('EXT_color_buffer_half_float'))) {
      gl.toneMapping = NoToneMapping;
      post = createPost(gl, scene, camera, tier, width, height, pr);
      post.setSize(width, height, pr);
      post.setFx(fxOverride);
      post.setMoodTarget(mood.grade, mood.amount, true);
      passCount = 2 + (tier.bloom ? 11 : 0) + (tier.flares ? 4 : 0);
      if (view === 'theater' && theater) post.setScene(theater.scene, theater.camera);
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
    if (theater) { theater.camera.aspect = width / height; theater.camera.updateProjectionMatrix(); theater.setViewport(res, pr); }
    post?.setSize(width, height, pr);
  }
  applySize(); buildPost();

  // ---------- sun ----------
  let pendingSun = null;
  function setSunTime(dayFloat) {
    if (typeof dayFloat !== 'number' || dayFloat !== dayFloat) return;
    if (sunLock) { pendingSun = dayFloat; return; }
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
    if (sunEase > 0) sunEase = Math.max(0, sunEase - dt);
    let goal = sunTarget, slow = false;
    if (sunAssist > 0 && sunMode === 'world' && view === 'globe') {
      // key-light assist: when the framed region sits deep in the night, swing the sun just far enough that the
      // terminator stays in frame (a cinematographer's cheat; 0 = strict astronomy)
      _v.copy(camera.position).normalize();
      const deep = clamp((-0.05 - _v.dot(sunTarget)) / 0.6, 0, 1) * sunAssist;
      if (deep > 0) {
        _r.setFromMatrixColumn(camera.matrixWorld, 0); _u.setFromMatrixColumn(camera.matrixWorld, 1);
        const side = _r.dot(sunTarget) >= 0 ? 1 : -1;
        _n.copy(_v).multiplyScalar(0.18).addScaledVector(_r, 0.95 * side).addScaledVector(_u, 0.25).normalize();
        goal = _n.lerp(sunTarget, 1 - deep).normalize(); slow = true;
      }
    }
    const k = firstFrame ? 1 : damp(sunEase > 0 ? 0.7 : slow ? 1.2 : sunMode === 'camera' ? 2.5 : 5, dt);
    s.lerp(goal, k);
    if (s.lengthSq() < 1e-6) s.copy(sunTarget); s.normalize();
  }

  // ---------- quality ----------
  const bindTex = (key, tex) => {
    if (key === 'day') earth.uniforms.uDay.value = tex;
    else if (key === 'lights') earth.uniforms.uLights.value = tex;
    else if (key === 'clouds') earth.uniforms.uClouds.value = tex;
    else if (key === 'topo') earth.uniforms.uTopo.value = tex;
    else if (key === 'sky') sky.setMap(tex);
  };
  let upgrading = null;
  /** Lazy texture streaming: 4K when moving up from 'low', then the 8K set on tiers that ask for it — one at a time. */
  function upgradeTextures(t) {
    if (upgrading) return upgrading;
    upgrading = (async () => {
      const want = Math.min(maxTex, t.texMax);
      for (const def of TEX) {
        if (disposed || tier !== t) break;
        const have = loadedWidth[def[0]] || 0, hd = !!def[4] && want >= 8192 && !hdFailed.has(def[0]);
        if (hd ? have >= 8192 : (loadedFull[def[0]] || have >= Math.min(want, 4096))) continue;
        try {
          const tex = await loadTex(def, t, hd);
          if (disposed) { tex.dispose(); return; }
          const old = textures[def[0]]; textures[def[0]] = tex;
          bindTex(def[0], tex);
          old.dispose();
          await new Promise(r => setTimeout(r, 250));          // spread the uploads: one hitch at a time
        } catch (e) { hdFailed.add(def[0]); console.warn('render: texture upgrade failed', e); }
      }
    })().finally(() => { upgrading = null; if (!disposed && hdPending()) upgradeTextures(tier); });
    return upgrading;
  }
  const hdFailed = new Set();
  const hdPending = () => TEX.some(d => d[4] && !hdFailed.has(d[0]) && Math.min(maxTex, tier.texMax) >= 8192 && (loadedWidth[d[0]] || 0) < 8192);
  function syncIds() {
    countries.rebuildIds(idWidthFor(tier), !!tier.hiGeo);
    earth.uniforms.uIdSize.value.set(countries.idWidth, countries.idHeight);
    earth.refreshDefines(tier);
  }
  async function ensureHiGeo() {                 // lazy-load the 1:50m dataset when moving up from 'low'
    if (countries.hasHi || !tier.hiGeo) return;
    try {
      const json = await loadJSON(base + 'geo/countries-hi.json');
      if (disposed || countries.hasHi) return;
      const mesh = countries.setHiData(json);
      if (mesh) scene.add(mesh);
      if (tier.hiGeo) syncIds();
    } catch (e) { console.warn('render: hi-res borders unavailable', e); }
  }
  function setQuality(q) {
    if (!TIERS[q] || disposed) return;
    const changed = q !== qName;
    qName = q; tier = tierOf(q);
    perfWarm = 0; perfBad = 0;
    if (!changed && dynScale === 1) return;
    dynScale = 1;
    if (!changed) { applySize(); return; }
    earth.setTier(tier); sky.setTier(tier); decals.setTier(tier); arcs.setTier(tier); theater?.setTier(tier);
    syncIds();
    for (const k in textures) { const a = Math.min(maxAniso, tier.aniso); if (textures[k].anisotropy !== a) { textures[k].anisotropy = a; textures[k].needsUpdate = true; } }
    applySize(); buildPost();
    upgradeTextures(tier);
    ensureHiGeo();
    emit('quality', { quality: qName, scale: 1 });
  }
  function monitor() {
    const now = performance.now();
    const gap = now - lastStamp; lastStamp = now;
    if (!autoQuality || gap <= 0 || gap > 3000) { perfSlow = 0; return; }
    if (gap > 250) {
      // one long gap is a hitch or a tab switch; five in a row is a machine that cannot run this tier at all
      if (++perfSlow >= 5) {
        perfSlow = 0; perfBad = 0; perfWarm = 0; perfGood = 0; dofOk = false;
        if (qName !== 'low') setQuality(gap > 420 ? 'low' : lowerTier(qName));
        else if (dynScale > 0.5) { dynScale = Math.max(0.5, dynScale * 0.75); applySize(); emit('quality', { quality: qName, scale: dynScale }); }
      }
      return;
    }
    perfSlow = 0;
    if (++perfWarm < 90) { perfEma = Math.min(gap, 34); return; }
    perfEma += (gap - perfEma) * 0.05;
    if (perfEma > 42) perfBad += gap; else perfBad = Math.max(0, perfBad - gap * 2);
    dofOk = perfEma < (dofOk ? 48 : 36);              // blur is the first thing to go when the frame budget is blown
    if (perfBad > 2500) {
      const lower = lowerTier(qName);
      perfBad = 0; perfWarm = 0; perfGood = 0;
      // shed resolution first (cheap, invisible in motion), then a tier, then more resolution at the lowest tier
      if (dynScale > 0.76) { dynScale = Math.max(0.72, dynScale * 0.85); applySize(); emit('quality', { quality: qName, scale: dynScale }); }
      else if (lower) setQuality(lower);
      else if (dynScale > 0.5) { dynScale = Math.max(0.5, dynScale * 0.8); applySize(); emit('quality', { quality: qName, scale: dynScale }); }
    } else if (dynScale < 1 && perfEma < 21) {
      perfGood += gap;
      if (perfGood > 8000) { perfGood = 0; perfWarm = 0; dynScale = Math.min(1, dynScale * 1.12); applySize(); emit('quality', { quality: qName, scale: dynScale }); }
    } else perfGood = 0;
  }

  // ---------- theatre ----------
  function ensureTheater() {
    if (theater) return Promise.resolve(theater);
    if (!theaterJob) {
      const demJob = loadImage(base + 'geo/taiwan-dem.png').catch((e) => { console.warn('render: Taiwan DEM unavailable', e); return null; });
      theaterJob = loadJSON(base + 'geo/taiwan.json').then(async (counties) => {
        const dem = await demJob;
        if (disposed) return null;
        const ctx = (hiJson || countriesJson).find(c => c.id === 'CHN');
        theater = createTheater({ counties, contextEntry: ctx, tier, kit, shared: { ...earth.uniforms, uRamp: earth.uniforms.uRamp }, sun: earth.sun, dem });
        theater.camera.aspect = width / height; theater.setViewport(res, pr);
        if (pendingAliases) theater.setAliases(pendingAliases);
        for (const fn of pendingTheater.splice(0)) fn(theater);
        try { await gl.compileAsync(theater.scene, theater.camera); } catch { /* lazy compile */ }
        return theater;
      }).catch((e) => { theaterJob = null; throw e; });
    }
    return theaterJob;
  }
  let pendingAliases = null;
  const pendingTheater = [];
  /** Runs fn against the theatre now, or as soon as it has been built (values may be set before entering). */
  const withTheater = (fn) => { if (theater) fn(theater); else { pendingTheater.push(fn); ensureTheater().catch(() => {}); } };
  function startFade(to, seconds) {
    if (fade.active) { fade.active = false; view = fade.to; fade.resolve?.(false); }
    return new Promise((resolve) => { fade.active = true; fade.t = 0; fade.dur = Math.max(0.05, seconds); fade.to = to; fade.resolve = resolve; });
  }
  let transitionId = 0;
  async function enterTheater(key = 'TWN', { seconds = 3.4 } = {}) {
    if (key !== 'TWN' || disposed) return false;
    if (addr === 'theater') return true;
    const my = ++transitionId;
    await ensureTheater();
    if (my !== transitionId || disposed) return false;
    addr = 'theater';
    const T = Math.max(0, +seconds || 0);
    if (T > 0.2) {
      await rig.flyTo({ lat: 23.75, lon: 120.95, distance: 1.24, seconds: T * 0.5, ease: 'inOutCubic' });
      if (my !== transitionId || disposed) return false;
    }
    const d = theater.space.defaultPose;
    rig.setSpace(theater.space, { lat: 23.75, lon: 120.95, distance: 5.6, tilt: 3, heading: 0, fov: d.fov }, theater.camera);
    theater.setIntro(1, T <= 0.2);
    hoverId = null; hoverOnGlobe = false; countries.setHover(null);
    rig.flyTo({ lat: d.lat, lon: d.lon, distance: d.dist, tilt: d.tilt, heading: d.heading, seconds: Math.max(0.01, T * 0.62), ease: 'outCubic' });
    const ok = await startFade('theater', Math.max(0.05, T * 0.3));
    return ok && my === transitionId;
  }
  async function exitTheater({ seconds = 2.6 } = {}) {
    if (addr !== 'theater' || disposed) return addr === 'globe';
    const my = ++transitionId;
    addr = 'globe';
    const T = Math.max(0, +seconds || 0);
    if (T > 0.2) {
      const p = rig.pose;
      await rig.flyTo({ lat: p.lat, lon: p.lon, distance: Math.min(6, p.dist * 1.7), tilt: 6, heading: 0, seconds: T * 0.35, ease: 'inCubic' });
      if (my !== transitionId || disposed) return false;
    }
    rig.setSpace(globeSpace, { lat: 23.75, lon: 120.95, distance: 1.26, tilt: 0 }, camera);
    theater.table.setHover(null); hoverId = null; hoverOnGlobe = false;
    rig.flyTo({ lat: 23.75, lon: 120.95, distance: 2.7, seconds: Math.max(0.01, T * 0.65), ease: 'outCubic' });
    const ok = await startFade('globe', Math.max(0.05, T * 0.3));
    if (ok && my === transitionId) theater.setIntro(0, true);
    return ok && my === transitionId;
  }

  // ---------- frame ----------
  function updateHover() {
    const inT = rig.space !== globeSpace;
    if (rig.interactive && rig.pointer.inside && !rig.drag.active && !fade.active) {
      const hit = rig.raycast(rig.pointer.x, rig.pointer.y, hoverLL);
      const id = !hit ? null : inT ? theater.ids[theater.hit.id - 1] ?? null : countries.pick(hoverLL.lat, hoverLL.lon);
      if (id !== hoverId || hit !== hoverOnGlobe) {
        const idChanged = id !== hoverId;
        hoverId = id; hoverOnGlobe = hit;
        if (inT) theater.table.setHover(id); else countries.setHover(id);
        updateCursor();
        if (idChanged) emit('hover', inT ? theater.payload(hit, {}) : { countryId: id, lat: hit ? hoverLL.lat : null, lon: hit ? hoverLL.lon : null });
      }
    } else if (hoverId !== null || hoverOnGlobe) {
      if (!rig.drag.active) {
        const had = hoverId; hoverId = null; hoverOnGlobe = false;
        if (inT) theater.table.setHover(null); else countries.setHover(null);
        updateCursor();
        if (had) emit('hover', inT ? { countyId: null, alias: null, countryId: null, lat: null, lon: null } : { countryId: null, lat: null, lon: null });
      }
    }
  }
  function render(dtSeconds) {
    if (disposed || contextLost) return;
    if (typeof document !== 'undefined' && document.hidden) { lastStamp = 0; return; }
    const dt = clamp(+dtSeconds || 0, 0, 0.1);
    time += dt;
    gl.info.reset();                                       // stats cover the whole frame, including post passes
    rig.update(dt);
    kit.uniforms.uTime.value = time;
    if (layerMix < 1) { layerMix = Math.min(1, layerMix + dt / 0.45); earth.uniforms.uLayerMix.value = layerMix * layerMix * (3 - 2 * layerMix); }
    const ou = earth.uniforms.uOverlay; if (ou.value !== overlayGoal) { ou.value += (overlayGoal - ou.value) * damp(6, dt); if (Math.abs(ou.value - overlayGoal) < 0.003) ou.value = overlayGoal; }

    const showGlobe = view === 'globe' || fade.active, showTheater = !!theater && (view === 'theater' || fade.active);
    const camDist = camera.position.length();
    if (showGlobe) {
      updateSun(dt);
      earth.update(dt, time, camDist);
      const zoom = 1 - clamp((camDist - 1.3) / 2.4, 0, 1);
      countries.update(dt, time, res, pr, zoom, camDist);
      markers.update(dt);
      glows.update(dt, time); handsets.update(dt, time);
      sky.update(time, camera, pr, width / height);
    }
    decals.update(dt, time, Math.min(1.9, Math.max(0.5, 0.57 + 0.3 * (camDist - 1))));
    arcs.update(dt, time, res, pr);                       // transits keep running (and resolving) even while hidden
    if (theater) {
      if (showTheater) theater.update(dt, time, res, pr, theater.camera.position.distanceTo(_v.set(0.15, 0, 0)) * 0.9);
      else { theater.arcs.update(dt, time, res, pr); theater.table.update(dt); }
    }
    updateHover();

    // cross-fade between the two scenes
    let side = null, mix = 0;
    if (fade.active) {
      fade.t = Math.min(1, fade.t + dt / fade.dur);
      mix = fade.t * fade.t * (3 - 2 * fade.t);
      if (fade.t >= 1) {
        fade.active = false; view = fade.to;
        post?.setScene(view === 'theater' ? theater.scene : scene, view === 'theater' ? theater.camera : camera);
        post?.crossfade(0);
        if (!post) gl.toneMappingExposure = 1;
        const done = fade.resolve; fade.resolve = null; queueMicrotask(() => done?.(true));
      }
    }
    const mainScene = view === 'theater' ? theater.scene : scene, mainCam = view === 'theater' ? theater.camera : camera;
    if (post) {
      if (fade.active) {
        const otherScene = fade.to === 'theater' ? theater.scene : scene, otherCam = fade.to === 'theater' ? theater.camera : camera;
        side = post.crossfade(Math.max(mix, 1e-4));
        gl.setRenderTarget(side); gl.render(otherScene, otherCam); gl.setRenderTarget(null);
      }
      // sun shafts: only meaningful on the globe
      let vis = 0, sx = 0.5, sy = 0.5;
      if (view === 'globe' && post.hasFlare) {
        _sun.copy(earth.sun).multiplyScalar(60).project(camera);
        if (_sun.z < 1 && Math.abs(_sun.x) < 1.5 && Math.abs(_sun.y) < 1.5) { vis = 1 - clamp((Math.max(Math.abs(_sun.x), Math.abs(_sun.y)) - 1) * 2, 0, 1); sx = _sun.x * 0.5 + 0.5; sy = _sun.y * 0.5 + 0.5; }
      }
      post.setSun(sx, sy, vis);
      if (kick > 0) { kick = Math.max(0, kick - dt * 1.4); post.setKick(kick); }
      post.setDof(dofOk || !autoQuality ? Math.max(fxDof, rig.live.dof) : 0, 1 - rig.live.focus);
      post.render(dt, time);
    } else {
      // no post chain: hard cut at the midpoint, hidden behind an exposure dip
      if (fade.active) { gl.toneMappingExposure = Math.abs(1 - 2 * fade.t) ** 1.5; }
      const useTo = fade.active && fade.t >= 0.5;
      const sc = useTo ? (fade.to === 'theater' ? theater.scene : scene) : mainScene, cm = useTo ? (fade.to === 'theater' ? theater.camera : camera) : mainCam;
      gl.render(sc, cm);
    }
    if (firstFrame) { firstFrame = false; queueMicrotask(() => emit('ready', { quality: qName })); if (hdPending()) setTimeout(() => { if (!disposed) upgradeTextures(tier); }, 600); }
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
      transitionId++; if (fade.active) { fade.active = false; fade.resolve?.(false); }
      arcs.flush(); theater?.arcs.flush(); rig.dispose(); theater?.dispose(); glows.dispose(); handsets.dispose();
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
    // overlays address the theatre while it is entered (see enterTheater), otherwise the globe
    setHotspots(list) { sys().decals.setHotspots(list); },
    setFlights(list) { sys().arcs.setFlights(list); },
    spawnPulse(p) {
      if (!p || typeof p.lat !== 'number' || typeof p.lon !== 'number') return;
      sys().decals.spawnPulse(p);
      if (p.kind === 'nuke-level-bad') { kick = 1; rig.shake(0.5 * (p.scale || 1), 0.9); }
    },
    spawnTransit(t) { return sys().arcs.spawnTransit(t); },
    setMarkers(list) { sys().markers.setMarkers(list); },
    setCityGlows(list) { sys().glows.setCityGlows(list); },
    /** Night-side "handset" points (cool, pixel-sharp, flickering): [{ lat, lon, intensity }], up to 2048, diffed by index. */
    setHandsets(list) { sys().handsets.setCityGlows(list); },
    /** Story channels per country: 'lights' (lockdown: city lights dim), 'belief' (amber haze), 'fog' (uncertainty). */
    setCountryChannel(name, values) { return countries.setAux(name, values); },
    setTheaterChannel(name, values) { withTheater(t => t.table.setAux(name, values)); return true; },
    setTheaterLabels(lang) { withTheater(t => t.setLabels(lang)); },
    /** Restrained integrity glitch: a few scan-line bands tear for ~0.12 s and the picture drains of colour. No-op at 'low'. */
    glitch(amount = 1, seconds = 0.12) { post?.glitch(amount, seconds); },
    // --- Taiwan theatre ---
    preloadTheater(key = 'TWN') { return key === 'TWN' ? ensureTheater().then(() => true, () => false) : Promise.resolve(false); },
    enterTheater, exitTheater,
    isTheater: () => addr === 'theater',
    setTheaterValues(layer, values) { if (LAYER_INDEX[layer] === undefined || !values || typeof values !== 'object') return false; withTheater(t => t.table.setValues(layer, values)); return true; },
    setTheaterSelected(key) { withTheater(t => t.table.setSelected(key)); },
    setTheaterHighlighted(keys) { withTheater(t => t.table.setHighlighted(keys)); },
    setTheaterKeyAliases(map) { pendingAliases = map && typeof map === 'object' ? { ...map } : null; theater?.setAliases(pendingAliases); },
    setTheaterLinks(list) { withTheater(t => t.arcs.setFlights(list)); },
    setTheaterBeacons(v) { withTheater(t => t.setBeacons(v)); },
    getCountyIds: () => (theater ? theater.ids.slice() : []),
    getCountyInfo(key) { const c = theater && theater.resolve(key); const m = c && theater.meta.get(c); return m ? { ...m } : null; },
    countyAt: (lat, lon) => (theater ? theater.countyAt(lat, lon) : null),
    flyToCounty(key, o = {}) {
      const c = theater && theater.resolve(key);
      if (!c || rig.space === globeSpace) return Promise.resolve(false);
      const m = theater.meta.get(c);
      return rig.flyTo({ lat: m.lat, lon: m.lon, distance: clamp(0.55 + m.span * 1.25, 0.6, 2.6), ...o });
    },
    // --- environment / camera ---
    setSunTime,
    setSunMode(m) { if (m === 'camera' || m === 'world') sunMode = m; },   // (a setSunDirection sun is 'fixed' until one of these is called)
    setAutoRotate(v) { rig.setAutoRotate(v); },
    setInteractive(v) { rig.setInteractive(v); updateCursor(); },
    flyTo(o) { return rig.flyTo(o || {}); },
    flyToCountry(id, o = {}) {
      const c = countries.info(id);
      if (!c) return Promise.resolve(false);
      return rig.flyTo({ lat: c.lat, lon: c.lon, distance: clamp(1.26 + c.span * 0.03, 1.36, 2.6), ...o });       // the country fills the frame; the limb cuts it
    },
    playShots(shots, o) { return rig.playShots(shots, o); },
    stopShots() { rig.stopShots(false); },
    getCameraPose() { const p = rig.pose; return { lat: p.lat, lon: p.lon, distance: p.dist, tilt: p.tilt, heading: p.heading, roll: p.roll, fov: p.fov, dof: p.dof, focus: p.focus }; },
    setHandheld(amount) { rig.setHandheld(amount); },
    shake(amount, seconds) { rig.shake(amount, seconds); },
    setCameraPose(p) { if (p) rig.setPose(p, true); },
    setViewOffset(x, y, instant = false) { rig.setShift(x, y, instant); },
    /** Margins the UI covers (fractions of the viewport). The subject is centred — or placed at `anchor` — in what is left. */
    setSafeArea(area, { instant = false } = {}) { rig.setSafeArea(area, instant); },
    setFraming({ poleGuard, sunAssist: sa } = {}) {
      if (typeof poleGuard === 'boolean') globeSpace.poleGuard = poleGuard;
      if (typeof sa === 'number') sunAssist = clamp(sa, 0, 1);
    },
    /** Fixed astronomical sun by sub-solar point (degrees). */
    setSunDirection(lat, lon) { if (sunLock) return; sunMode = 'fixed'; latLonToVec3(lat, lon, 1, sunTarget); },
    /** Hero shot for a new game: the origin region rolls out of the night into low morning light while the camera pushes in. */
    async playEstablishing({ lat = 20, lon = 0, distance = 2.2, seconds = 14 } = {}) {
      if (rig.space !== globeSpace) return false;
      // sun east of the subject = early morning there; the terminator lies ~30° to its west
      sunLock = false; sunMode = 'fixed'; latLonToVec3(clamp(lat * 0.3, -18, 18), lon + 60, 1, sunTarget); earth.sun.copy(sunTarget);
      sunLock = true; pendingSun = null;
      const ok = await rig.playShots([
        // a low orbital pass over the night side, limb across the frame, flying east into the dawn…
        { from: { lat: lat * 0.5, lon: lon - 52, distance: 1.5, tilt: 62, roll: 5 }, lat: lat * 0.8, lon: lon - 20, distance: 1.85, tilt: 44, roll: 2, seconds: seconds * 0.55, ease: 'inOutSine' },
        // …then the camera lifts and settles over the subject
        { lat, lon: lon + 4, distance, tilt: 14, roll: 0, seconds: seconds * 0.45, ease: 'outCubic' },
      ]);
      sunLock = false; sunEase = 4;
      if (pendingSun !== null) setSunTime(pendingSun);
      return ok;
    },
    // --- look ---
    setFx(o) {
      if (!o || typeof o !== 'object') return;
      fxOverride = { ...fxOverride, ...o }; post?.setFx(o);
      if (typeof o.dof === 'number') fxDof = clamp(o.dof, 0, 1);
      if (typeof o.aurora === 'number') earth.setAurora(o.aurora);
      if (typeof o.atmosphere === 'number') earth.setAtmosphere(o.atmosphere);
      if (typeof o.nightFill === 'number') earth.uniforms.uNightFill.value = clamp(o.nightFill, 0, 4);
      if (typeof o.grid === 'number') earth.uniforms.uGrid.value = clamp(o.grid, 0, 1);
      if (typeof o.pattern === 'number') earth.uniforms.uPattern.value = clamp(o.pattern, 0, 2);
      if (typeof o.haze === 'number') withTheater(t => t.setHaze(o.haze));
    },
    setMood(m = {}) {
      const grade = MOODS[m.grade] ? m.grade : 'neutral';
      mood.grade = grade; mood.amount = grade === 'neutral' ? 0 : clamp(typeof m.amount === 'number' ? m.amount : 1, 0, 1);
      post?.setMoodTarget(mood.grade, mood.amount, !!m.instant, +m.seconds || 0);
    },
    setPalette(p) { const cvd = p === 'cvd'; countries.setPalette(cvd ? 'cvd' : 'default'); earth.uniforms.uWashGain.value = cvd ? 3.4 : 1; },
    setOverlayOpacity(v) { overlayGoal = clamp(+v, 0, 1); },
    setGrid(v) { earth.uniforms.uGrid.value = clamp(+v, 0, 1); },
    setBorderOpacity(v) { countries.shared.uOpacity.value = clamp(+v, 0, 3); },
    getLayerLegend: (layer, palette) => layerLegend(layer, palette),
    // --- queries ---
    on(type, fn) {
      if (typeof fn !== 'function') return () => {};
      let s = listeners.get(type); if (!s) listeners.set(type, s = new Set());
      s.add(fn);
      return () => s.delete(fn);
    },
    getScreenPosition(lat, lon, out = { x: 0, y: 0, visible: false }, altitude = 0) {
      if (addr === 'theater' && theater) {
        theater.project(lat, lon, _v, theater.heightAtLatLon(lat, lon) + altitude);
        _v.project(theater.camera);
        out.x = (_v.x * 0.5 + 0.5) * width; out.y = (-_v.y * 0.5 + 0.5) * height;
        out.visible = _v.z > -1 && _v.z < 1 && Math.abs(_v.x) <= 1 && Math.abs(_v.y) <= 1;
        return out;
      }
      latLonToVec3(lat, lon, 1 + altitude, _v);
      const facing = _v.dot(camera.position) > 1.0;
      _v.project(camera);
      out.x = (_v.x * 0.5 + 0.5) * width; out.y = (-_v.y * 0.5 + 0.5) * height;
      out.visible = facing && _v.z > -1 && _v.z < 1 && Math.abs(_v.x) <= 1 && Math.abs(_v.y) <= 1;
      return out;
    },
    pickAt(x, y) { return pickPayload(x, y, _ll); },
    countryAt: (lat, lon) => countries.pick(lat, lon),
    getCountryIds: () => countries.ids.slice(),
    getStats() { const i = gl.info; return { passes: post ? passCount : 1, scale: dynScale, pixels: Math.round(res.x * res.y), quality: qName, pixelRatio: pr, frameMs: perfEma, drawCalls: i.render.calls, triangles: i.render.triangles, textures: i.memory.textures, geometries: i.memory.geometries }; },
  };
  return api;
}
