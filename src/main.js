// Bootstrap: core services → loading screen → live globe → title. Exposes the `app` object phase-2 code plugs into.
import { bus } from './core/bus.js';
import { defaultBackend, safeParse } from './core/safejson.js';
import { settings, resolveQuality, migrateHudPrefs } from './core/settings.js';
import { storage } from './core/storage.js';
import { profile } from './core/profile.js';
import { createFullscreen } from './core/wide-view.js';
import { createPwa, isSlowConnection } from './core/pwa.js';
import { createShortcuts } from './core/shortcuts.js';
import { setLang, getLang, getLangInfo, detectLang, t, hasKey, onLangChange } from './i18n/index.js';
import { h, T, text, animate } from './ui/kit/dom.js';
import { setUiSound } from './ui/kit/sound.js';
import { COMPACT, createToasts, createSubtitles, readingTime, isModalOpen, Modal, confirmDialog } from './ui/kit/overlay.js';
import { createRouter } from './ui/kit/router.js';
import { buildCatalogs } from './ui/screens/catalog.js';
import { rememberStage } from './ui/screens/stage-memory.js';
import { createFallbackRenderer, createSilentAudio, hasWebGL2 } from './ui/screens/stage-fallback.js';
import { startAttract, frame as frameGlobe } from './ui/screens/attract.js';
import { BootScreen } from './ui/screens/boot.js';
import { TitleScreen, attachPhase2 } from './ui/screens/title.js';
import { CalibrationScreen } from './ui/screens/calibrate.js';
import { DrillScreen } from './ui/screens/drill.js';
import { NewGameScreen } from './ui/screens/newgame.js';
import { SavesScreen, saveErrorKey } from './ui/screens/saves.js';
import { SettingsScreen } from './ui/screens/settings.js';
import { CodexScreen, registerCodexEntries } from './ui/screens/codex.js';
import { CreditsScreen } from './ui/screens/credits.js';
import { SoundtrackScreen } from './ui/screens/soundtrack.js';
import { createNowPlaying } from './ui/soundtrack/nowplaying.js';
import { PauseMenu, HelpOverlay, MissingModuleScreen, openPanel, showFatal } from './ui/screens/pause.js';

export const VERSION = '0.14.0';
const FREE_SCENARIOS = 3;
const $ = (id) => document.getElementById(id);
const root = $('ui-root');
const canvas = $('globe');
const html = document.documentElement;

const app = {
  version: VERSION, bus, settings, storage, profile, audio: createSilentAudio(), renderer: null, world: null, sim: null,
  catalogs: buildCatalogs(null), session: null, ui: null, shortcuts: createShortcuts(), fullscreen: createFullscreen(),
  isUnlocked, startGame, saveGame, quitToTitle, onFrame, say, captureThumb,
};

/** Default gate: the first three scenarios, all doctrines, plus anything in profile `unlocked.<kind>`. Phase 2 may replace it. */
function isUnlocked(id, kind = 'scenario') {
  if (kind === 'scenario' && !app.catalogs.scenarios.slice(0, FREE_SCENARIOS).some((s) => s.id === id)) return profile.get(`unlocked.${kind}`, []).includes(id);
  return true;
}

/* ---------- Frame loop ---------- */
const frameFns = new Set();
/** onFrame((dtSeconds, realSeconds) => …) → off(). Runs before each render. dt is capped for animation; real is the time that passed (up to half a second), for clocks. */
function onFrame(fn) { frameFns.add(fn); return () => frameFns.delete(fn); }
let last = 0; let renderFailures = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const real = Math.min(0.5, Math.max(0, (now - last) / 1000)); const dt = Math.min(0.1, real); last = now;
  if (document.hidden || !app.renderer) return;
  for (const fn of [...frameFns]) { try { fn(dt, real); } catch (e) { frameFns.delete(fn); showFatal(e, { app, recoverable: true }); } }
  try { app.renderer.render(dt); renderFailures = 0; } catch (e) {
    console.error('[render]', e);
    if (++renderFailures >= 5) useFallbackStage();
  }
}
function resize() { app.renderer?.resize(innerWidth, innerHeight, Math.min(devicePixelRatio || 1, 2)); bus.emit('ui:resize', { w: innerWidth, h: innerHeight }); }
const fallbackStage = { places: () => app.world?.countries ?? [], still: () => !!settings.isReducedMotion?.() };
let stageMemory = null;   // what the globe was last told, for the flat map that may have to take over
function useFallbackStage() {
  const replay = stageMemory?.take(); stageMemory = null;
  try { app.renderer?.dispose?.(); } catch { /* already broken */ }
  app.renderer = createFallbackRenderer(canvas, fallbackStage); app.webgl = false; app.renderer.setPalette(html.dataset.palette); replay?.(app.renderer); resize(); bus.emit('renderer:changed', app.renderer);
}

/* ---------- Settings → subsystems ---------- */
function applySetting(key) {
  const v = settings.get(key);
  if (key === 'lang') setLang(v ?? detectLang());
  else if (key === 'quality') { app.renderer?.setAutoQuality?.(v === 'auto' || v === 'low'); app.renderer?.setQuality(resolveQuality(v)); } // 'low' may still shed resolution
  else if (key === 'outputMode') app.audio.setOutputMode?.(v);
  else if (key === 'calmAudio') app.audio.setCalm?.(v);
  else if (key === 'soundtrack') app.audio.records?.setMode(v);
  else if (key === 'audioQuality') app.audio.setQuality?.(v);
  else if (key === 'grain' || key === 'halation') applyFx();
  else if (key === 'dof') { if (!v) app.renderer?.setFx?.({ dof: 0 }); }
  else if (key === 'brightness') html.style.setProperty('--brightness', String(v));
  else if (key.startsWith('vol')) app.audio.setVolumes({ master: settings.get('volMaster'), music: settings.get('volMusic'), sfx: settings.get('volSfx'), voice: settings.get('volVoice'), ambience: settings.get('volAmbience') });
  else if (key === 'muted') app.audio.setMuted(v);
  else if (key === 'voices') for (const [lang, uri] of Object.entries(v)) app.audio.setVoice(lang, uri);
  else if (key === 'voiceEnabled') { if (!v) app.audio.stopSpeech(); }
  else if (key === 'subtitles') { if (!v) app.ui?.subtitles.hide(); }
  else if (key === 'reducedMotion') { html.dataset.motion = settings.isReducedMotion() ? 'reduced' : 'full'; applyFx(); }
  else if (key === 'colorblind') { html.dataset.palette = v ? 'cvd' : 'default'; app.renderer?.setPalette?.(html.dataset.palette); }
  else if (key === 'uiScale') { html.style.setProperty('--ui-scale', String(v)); bus.emit('ui:resize', { w: innerWidth, h: innerHeight }); }
}
/** Film effects. 0 switches one off on every tier; on hands it back to the tier's own value. */
let tiers = null;
function applyFx() {
  const r = app.renderer; if (!r?.setFx) return;
  const still = settings.isReducedMotion(); const own = tiers?.[r.getQuality?.()]?.fx ?? {};
  const on = { grain: settings.get('grain') && !still, halation: settings.get('halation'), ca: !still };
  for (const [k, v] of Object.entries(on)) {
    if (!v) r.setFx({ [k]: 0 });
    else if (own[k] !== undefined) { r.setFx({ [k]: own[k] }); r.setFx({ [k]: undefined }); } // set it now, then drop the override so that a tier change picks its own
  }
  r.setFx({ grainMood: on.grain ? 1 : 0 });
}
/** Depth of field is asked for shot by shot, so the setting is applied where shots enter the renderer. */
function gateDof(r) {
  const flat = (p) => (settings.get('dof') || !p || typeof p !== 'object' ? p : { ...p, dof: 0 });
  for (const name of ['flyTo', 'setCameraPose']) { const f = r[name]; if (f) r[name] = (p, ...a) => f.call(r, flat(p), ...a); }
  for (const name of ['flyToCountry', 'flyToCounty']) { const f = r[name]; if (f) r[name] = (id, p, ...a) => f.call(r, id, flat(p), ...a); }
  const play = r.playShots; if (play) r.playShots = (list, ...a) => play.call(r, Array.isArray(list) ? list.map(flat) : list, ...a);
}
const applyAll = () => Object.keys(settings.all()).forEach(applySetting);

/**
 * Narration with subtitles: say(T('cine.x') | string, { role?, speaker?, interrupt?, priority? }) → Promise when the line is over.
 * Subtitles follow the voice; when no voice is heard the line is shown for its reading time instead.
 * Never pass player-typed text: some browser voices are rendered by the vendor's online service.
 */
async function say(line, { role = 'narrator', speaker, interrupt, priority } = {}) {
  const s = text(line).trim(); if (!s) return;
  const sub = app.ui.subtitles; let token;
  const show = (part) => { token = sub.show({ speaker, text: part }); };
  if (settings.get('voiceEnabled') && !app.audio.isFallback) {
    let id = null; const subs = settings.get('subtitles');
    const offs = [
      app.audio.on('speechstart', (e) => { if (id === null && e?.text === s) { id = e.id; if (subs) show(s); } }),
      app.audio.on('speechchunk', (e) => { if (id !== null && e?.id === id && subs) show(e.text); }),
    ];
    let status;
    try { status = (await app.audio.speak(s, { lang: getLang(), role, interrupt, priority }))?.status; } catch { status = 'error'; }
    offs.forEach((off) => off?.());
    if (token !== undefined) sub.hide(token);
    if (id !== null || ['done', 'interrupted', 'stopped', 'dropped'].includes(status)) return;
  }
  show(s);
  await new Promise((r) => { setTimeout(r, readingTime(s)); });
  sub.hide(token);
}

/* ---------- Save thumbnails ---------- */
let thumb = null;
/** Small JPEG of the globe for save metadata, or null. In a hidden tab (autosave on leaving) the last picture is reused. */
/** captureThumb({ fresh: false }) hands back the last picture: taking one draws a frame and reads it back, a visible hitch during play. */
function captureThumb({ fresh = true } = {}) {
  if (!fresh && thumb) return thumb;
  if (!app.webgl || !app.renderer || app.renderer.isFallback || document.hidden || !canvas.width) return thumb;
  try {
    app.renderer.render(0); // the drawing buffer is only readable in the task that drew it
    const c = h('canvas', { width: 320, height: 180 }); const g = c.getContext('2d');
    const k = Math.max(320 / canvas.width, 180 / canvas.height); const w = canvas.width * k; const hh = canvas.height * k;
    g.drawImage(canvas, (320 - w) / 2, (180 - hh) / 2, w, hh);
    const url = c.toDataURL('image/jpeg', 0.72);
    if (url.length < 78_000) thumb = url;
  } catch (e) { console.warn('[thumb]', e); }
  return thumb;
}

/* ---------- Game sessions ---------- */
let starting = false;
/** startGame({ config }) | startGame({ save }) | startGame('slot1') | startGame({ slotId }). Resolves to the session or null. */
async function startGame(arg) {
  if (starting) return null;
  starting = true; app.fullscreen.auto(settings.get('autoFullscreen')); // still inside the player's press
  const { router, toasts } = app.ui;
  try {
    let request;
    const slotId = typeof arg === 'string' ? arg : arg?.slotId;
    if (slotId) {
      try { request = { save: storage.readSave(slotId) }; } catch (e) { app.audio.sfx('ui.error'); toasts.show({ tone: 'critical', title: T(saveErrorKey(e)) }); return null; }
    } else request = arg?.config || arg?.save ? { config: arg.config, save: arg.save } : { config: arg };
    app.audio.sfx('whoosh');
    await curtain(true);
    await endSession(); thumb = null;
    let mod;
    const url = new URL('./game/index.js', import.meta.url).href;
    try { mod = await import('./game/index.js'); } catch (e) {
      const res = await fetch(url, { cache: 'no-store' }).catch(() => null);
      if (res && res.status !== 404) throw e; // present but broken: a real error
      router.go('missing', {}, { replace: true });
      return null;
    }
    attract(false); router.hide(); html.dataset.mode = 'game';
    app.session = (await mod.startGame(app, request)) ?? null;
    bus.emit('session:start', app.session);
    return app.session;
  } catch (e) {
    // A save that fails validation is a bad file, not a crash.
    if (e?.code === 'sim.save.invalid') { console.warn('[save] refused:', e.message); await quitToTitle(); app.audio.sfx('ui.error'); toasts.show({ tone: 'critical', title: T('sim.save.invalid') }); return null; }
    showFatal(e, { app, recoverable: true }); await quitToTitle();
    return null;
  } finally { starting = false; curtain(false); }
}
async function endSession() {
  const s = app.session; app.session = null;
  if (!s) return;
  try { await s.destroy?.(); } catch (e) { console.error(e); }
  $('hud-root').replaceChildren(); app.ui.letterbox(false); app.ui.subtitles.hide(); app.audio.stopSpeech();
  bus.emit('session:end');
}
/** Save the running session through its getSaveData() hook. Throws StorageError. */
async function saveGame(slotId) {
  const data = await app.session?.getSaveData?.();
  if (!data) throw Object.assign(new Error('nothing to save'), { code: 'invalid' });
  const session = app.session; const out = storage.writeSave(slotId, data); session?.saved?.(data.meta?.day); app.audio.sfx('save'); return out;
}
async function quitToTitle() {
  if (app.session) { await curtain(true); await endSession(); }
  html.dataset.mode = 'menu'; attract(true); app.ui.router.reset('title'); curtain(false);
}

/* ---------- Shell UI ---------- */
let stopAttract = null;
function attract(on) { if (on && !stopAttract) stopAttract = startAttract(app); else if (!on && stopAttract) { stopAttract(); stopAttract = null; } }
let curtainEl;
/** Fade to black between modes. */
async function curtain(on) {
  if (on) { curtainEl ??= h('div', { class: 'curtain', 'aria-hidden': 'true' }); if (!curtainEl.isConnected) { root.append(curtainEl); await animate(curtainEl, [{ opacity: 0 }, { opacity: 1 }], { duration: 420, fill: 'forwards' }); } } else if (curtainEl?.isConnected) { const el = curtainEl; curtainEl = null; await animate(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 600, fill: 'forwards' }); el.remove(); }
}
function buildUi() {
  const screenRoot = h('div', { id: 'screen-root' }); const bars = h('div', { class: 'letterbox', 'aria-hidden': 'true' });
  root.append(h('div', { class: 'atmos', 'aria-hidden': 'true' }), h('div', { id: 'hud-root' }), screenRoot, bars);
  const router = createRouter(app, screenRoot);
  let help = null;
  app.ui = {
    root, hudRoot: $('hud-root'), router, toasts: createToasts(), subtitles: createSubtitles(), Modal, confirm: confirmDialog, isModalOpen,
    letterbox: (on) => bars.classList.toggle('is-on', !!on), curtain,
    openPanel: (name, params) => openPanel(app, name, params), registerCodexEntries,
    showPauseMenu: () => { if (app.session && !isModalOpen()) return PauseMenu(app); return null; },
    showHelp: () => { if (help) return; help = HelpOverlay(app); help.closed.then(() => { help = null; }); },
  };
  for (const [name, f] of Object.entries({ title: TitleScreen, newgame: NewGameScreen, saves: SavesScreen, settings: SettingsScreen, codex: CodexScreen, credits: CreditsScreen, soundtrack: SoundtrackScreen, calibrate: CalibrationScreen, drill: DrillScreen, missing: MissingModuleScreen })) router.register(name, f);
}
function bindShortcuts() {
  const s = app.shortcuts; s.setBlocked(isModalOpen); s.attach(window);
  s.register({ combo: '?', descKey: 'ui.help.title', allowInModal: false, handler: () => app.ui.showHelp() });
  s.register({ combo: 'M', descKey: 'ui.mute', handler: () => settings.set('muted', !settings.get('muted')) });
  s.register({ combo: 'F', descKey: 'ui.help.fullscreen', handler: () => app.fullscreen.toggle() });
  s.register({ combo: 'Escape', descKey: 'ui.back', enabled: () => !app.session && app.ui.router.current() !== 'title', handler: () => app.ui.router.back() });
  s.register({ combo: 'Escape', descKey: 'ui.pause.title', enabled: () => !!app.session, handler: () => app.ui.showPauseMenu() });
}
const syncHead = () => { document.title = t('ui.gameTitle'); html.lang = getLangInfo().bcp47; };

/* ---------- Boot ---------- */
/** Import an optional module: null when it is missing, logged when it is broken. */
async function optional(load, name) { try { return await load(); } catch (e) { console.warn(`[boot] ${name} unavailable:`, e?.message ?? e); return null; } }

async function boot() {
  migrateHudPrefs(settings, profile); applyAll(); syncHead(); onLangChange(syncHead);
  html.dataset.mode = 'menu';
  setUpPwa(); app.pwa.early();
  buildUi(); bindShortcuts();
  settings.onChange(applySetting);
  app.ui.router.onChange((name) => frameGlobe(app, name)); bus.on('ui:resize', () => { if (!app.session) frameGlobe(app, app.ui.router.current()); });
  globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').addEventListener?.('change', () => applySetting('reducedMotion'));
  const slow = isSlowConnection(); const lite = slow && settings.get('quality') === 'auto'; const audioQ = lite && settings.get('audioQuality') === 'auto' ? 'low' : settings.get('audioQuality');
  const screen = BootScreen(app, { note: lite ? 'ui.boot.lite' : slow ? 'ui.boot.slow' : null }); const wrap = h('div', { class: 'screen-wrap' }, screen.el); $('screen-root').append(wrap);
  $('preboot')?.remove();

  // Weighted progress: catalogs 10 %, world data 15 %, audio 5 %, renderer assets 70 %.
  const part = { sim: 0, world: 0, audio: 0, render: 0 }; const weight = { sim: 0.1, world: 0.15, audio: 0.05, render: 0.7 };
  const step = (k, v, key) => { part[k] = Math.max(part[k], v); screen.part(k, part[k]); screen.setProgress(Object.keys(part).reduce((a, x) => a + part[x] * weight[x], 0), key); };
  const jobs = [
    optional(() => import('./sim/index.js'), 'sim').then((m) => { app.sim = m; app.catalogs = buildCatalogs(m); step('sim', 1, 'ui.boot.stage.world'); }),
    optional(() => import('./data/world/index.js'), 'world').then(async (m) => { app.world = m ? await optional(() => m.loadWorld('./'), 'world data') : null; step('world', 1, 'ui.boot.stage.globe'); }),
    optional(() => import('./audio/index.js'), 'audio').then((m) => { if (m) { try { app.audio = m.createAudio({ quality: audioQ, recordMemory, recordsAllowed: () => !isSlowConnection() && navigator.onLine !== false }); app.audio.prepare?.()?.catch?.(() => {}); } catch (e) { console.warn('[boot] audio', e); } } applyAudio(); createNowPlaying(app); step('audio', 1); }),
    (async () => {
      app.webgl = hasWebGL2();
      const m = app.webgl ? await optional(() => import('./render/index.js'), 'renderer') : null;
      if (m) tiers = (await optional(() => import('./render/quality.js'), 'quality tiers'))?.TIERS ?? null;
      if (m) { try { app.renderer = await m.createRenderer(canvas, { quality: resolveQuality(settings.get('quality')), assetsBase: './assets/', onProgress: (p, key) => step('render', Math.min(0.98, p), hasKey(key ?? '') ? key : 'ui.boot.stage.globe') }); gateDof(app.renderer); stageMemory = rememberStage(app.renderer); } catch (e) { console.warn('[boot] renderer failed', e); } }
      if (!app.renderer) app.renderer = createFallbackRenderer(canvas, fallbackStage);
      step('render', 1);
    })(),
  ];
  await Promise.all(jobs); await attachPhase2(app);
  screen.setProgress(1, 'ui.boot.ready');
  let lostTimer = 0;   // a driver that does not come back within ten seconds: go on with the flat map
  app.renderer.on?.('contextlost', () => { app.ui.toasts.show({ tone: 'warning', title: T('ui.webgl.lost') }); clearTimeout(lostTimer); lostTimer = setTimeout(() => { useFallbackStage(); app.ui.toasts.show({ tone: 'warning', title: T('ui.webgl.flat') }); }, 10000); });
  app.renderer.on?.('contextrestored', () => clearTimeout(lostTimer));
  window.addEventListener('resize', resize); resize(); for (const k of ['quality', 'colorblind', 'reducedMotion']) applySetting(k);
  last = performance.now(); requestAnimationFrame(frame); attract(true); html.classList.add('is-live');

  const { wide } = await screen.ready(); begun = true;
  app.audio.unlock()?.catch?.(() => {}); app.audio.sfx('impact');
  screen.destroy(); wrap.inert = true;
  animate(wrap, [{ opacity: 1 }, { opacity: 0 }], { duration: 700, fill: 'forwards' }).then(() => wrap.remove());
  if (!settings.get('calibrated')) await new Promise((done) => { app.ui.router.reset('calibrate', { first: true, done }); });
  const notes = [];
  if (!app.webgl) notes.push({ tone: 'warning', title: T('ui.webgl.title'), message: T('ui.webgl.body'), timeout: 12000 });
  else if (app.renderer.isFallback) notes.push({ tone: 'warning', title: T('ui.webgl.title'), message: T('ui.webgl.failed'), timeout: 0, action: { label: T('ui.reload'), onClick: () => location.reload() } });
  if (innerWidth <= 760 && innerHeight > innerWidth) notes.push({ title: T('ui.portrait'), icon: 'refresh', timeout: 9000 });
  const small = matchMedia(COMPACT).matches; if (small) app.bootNotes = notes;   // on a phone they stand under the title's menu, never over it
  app.ui.router.reset('title');
  wide.then((ok) => { if (ok === false) app.ui.toasts.show({ title: T('ui.fs.offer'), icon: 'expand', timeout: 12000, action: { label: T('ui.fs.enter'), onClick: () => app.fullscreen.enter() } }); });
  if (!small) for (const n of notes) app.ui.toasts.show(n);
  bus.emit('app:ready', app);
  app.ui.router.onChange(() => app.pwa.check()); bus.on('session:end', () => app.pwa.check());
  (globalThis.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 5000 }) : (f) => setTimeout(f, 3000))(() => app.pwa.start());
}
/* ---------- Offline play and updates ---------- */
/** An update is used at once while nothing has begun or the title is out of sight; on a title in use it is offered; never during an operation. */
let begun = false;
function setUpPwa() {
  const light = isSlowConnection(); const canUpdate = () => begun && !app.session && !starting && app.ui.router.current() === 'title' && html.dataset.cine !== 'on';
  app.pwa = createPwa({
    canUpdate, canSwap: () => !begun || (document.hidden && canUpdate()),
    onUpdate: (apply) => app.ui.toasts.show({ title: T('ui.update.title'), message: T('ui.update.body'), icon: 'refresh', timeout: 0, action: { label: T('ui.update.apply'), onClick: async () => {
      if (app.session || starting) return; // started a game with the notice still open: it comes back on the next title
      if (!(await apply()).ok) app.ui.toasts.show({ tone: 'warning', title: T('ui.update.tabs') });
    } } }),
    onOfflineReady: () => { if (!app.session) app.ui.toasts.show({ tone: 'success', title: T('ui.offline.ready') }); },
    warmOptions: () => ({ lang: getLang(), light, hd: !light && !!(app.renderer.usesHdTextures?.() ?? ['high', 'ultra'].includes(app.renderer.getQuality?.())) }),
  });
}
/** Which pieces of the album this player has heard, so that they do not come round again too soon. */
const HEARD = 'mystic.soundtrack.v1';
const recordMemory = { load: () => safeParse(defaultBackend().getItem(HEARD) ?? '[]', { maxChars: 2000, maxDepth: 2 }), save: (ids) => defaultBackend().setItem(HEARD, JSON.stringify(ids)) };
function applyAudio() { setUiSound((name) => app.audio.sfx(name)); for (const k of ['volMaster', 'muted', 'outputMode', 'calmAudio', 'soundtrack', 'voices', 'voiceEnabled']) applySetting(k); }

/* ---------- Global error boundary & visibility ---------- */
let booted = false;
const onError = (err) => { if (!err || /ResizeObserver loop/.test(err.message ?? err)) return; showFatal(err, { app, recoverable: booted }); };
window.addEventListener('error', (ev) => { if (ev.error) onError(ev.error); });
window.addEventListener('unhandledrejection', (ev) => onError(ev.reason));
document.addEventListener('visibilitychange', () => { if (document.hidden) app.audio.suspend(); else app.audio.resume(); });
bus.once('app:ready', () => { booted = true; });
globalThis.mystic = app; // console access for debugging; nothing sensitive lives here

boot().catch((e) => showFatal(e));
export { app };
