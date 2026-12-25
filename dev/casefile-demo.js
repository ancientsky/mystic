// Case File bench: a minimal `app` around the real shell pieces. ?lang=en&year=1854&q=low|none&fast (no typing) &play=1 | &case=<id>
import { bus } from '../src/core/bus.js';
import { settings } from '../src/core/settings.js';
import { storage } from '../src/core/storage.js';
import { profile } from '../src/core/profile.js';
import { createShortcuts } from '../src/core/shortcuts.js';
import { setLang, getLang, getLangInfo } from '../src/i18n/index.js';
import { h, text } from '../src/ui/kit/dom.js';
import { Button } from '../src/ui/kit/controls.js';
import { setUiSound } from '../src/ui/kit/sound.js';
import { createToasts, createSubtitles, isModalOpen, Modal, confirmDialog } from '../src/ui/kit/overlay.js';
import { createRouter } from '../src/ui/kit/router.js';
import { createFallbackRenderer, createSilentAudio, hasWebGL2 } from '../src/ui/screens/stage-fallback.js';
import { openPanel } from '../src/ui/screens/pause.js';
import { createAudio } from '../src/audio/index.js';
import { playCaseFile, openArchive, loadLibrary, validateCaseFile, unlockCases } from '../src/casefile/index.js';
import { sampleCase } from './casefile-demo-case.js';

const q = new URLSearchParams(location.search); const root = document.getElementById('ui-root'); const canvas = document.getElementById('globe');
if (['zh-TW', 'en', 'ja'].includes(q.get('lang'))) settings.set('lang', q.get('lang'));
const applyLang = () => { setLang(settings.get('lang') ?? 'zh-TW'); document.documentElement.lang = getLangInfo().bcp47; };
applyLang(); if (q.has('fast')) settings.set('reducedMotion', true);
document.documentElement.dataset.motion = settings.isReducedMotion() ? 'reduced' : 'full'; document.documentElement.dataset.mode = 'menu';
const frames = new Set(); const bars = h('div', { class: 'letterbox' }); const screens = h('div', { id: 'screen-root' });
root.append(h('div', { class: 'atmos' }), h('div', { id: 'hud-root' }), screens, bars);
const app = { version: 'bench', bus, settings, storage, profile, audio: createSilentAudio(), renderer: null, session: null, shortcuts: createShortcuts(),
  onFrame(fn) { frames.add(fn); return () => frames.delete(fn); }, say: async (line, o = {}) => { await app.audio.speak(text(line), { lang: getLang(), ...o, speaker: undefined }); } };
app.shortcuts.setBlocked(isModalOpen); app.shortcuts.attach(window);
app.ui = { root, hudRoot: document.getElementById('hud-root'), toasts: createToasts(), subtitles: createSubtitles(), Modal, confirm: confirmDialog, isModalOpen, letterbox: (on) => bars.classList.toggle('is-on', !!on), openPanel: (n, p) => openPanel(app, n, p), router: createRouter(app, screens) };
settings.onChange((k) => { if (k === 'lang') applyLang(); });
try { app.audio = createAudio(); } catch (e) { console.info('[bench] no audio', e.message); }
setUiSound((n) => app.audio.sfx(n));
if (q.get('q') !== 'none' && hasWebGL2()) { const { createRenderer } = await import('../src/render/index.js'); app.renderer = await createRenderer(canvas, { quality: q.get('q') ?? 'high', assetsBase: '../assets/' }).catch(() => null); }
app.renderer ??= createFallbackRenderer(canvas);
const resize = () => app.renderer.resize(innerWidth, innerHeight, devicePixelRatio); addEventListener('resize', resize); resize();
let last = performance.now(); requestAnimationFrame(function loop(now) { requestAnimationFrame(loop); const dt = Math.min(0.1, (now - last) / 1000); last = now; for (const f of frames) f(dt); app.renderer.render(dt); });

const log = h('pre'); const say = (o) => { log.textContent = typeof o === 'string' ? o : JSON.stringify(o, null, 1); };
const play = async (cf) => { const r = await playCaseFile(app, cf); globalThis.lastResult = r; say(r); };
app.ui.router.register('bench', () => ({ el: h('div', { class: 'bench panel' }, h('div', { class: 'bench-row' }, [1854, 1918, 1978, 2015, 2031].map((y) => Button({ label: `Sample ${y}`, size: 'sm', onClick: () => play(sampleCase(y)) }))),
  h('div', { class: 'bench-row' }, Button({ label: 'Archive', size: 'sm', onClick: () => openArchive(app) }), Button({ label: 'Validate packs', size: 'sm', onClick: async () => { const lib = await loadLibrary(); const out = []; for (const c of lib.cases) { const r = await validateCaseFile(c.cf); out.push(...r.errors, ...r.warnings); } say([...lib.errors.map((e) => `${e.pack}: ${e.message}`), ...out].join('\n') || 'all valid'); } }),
    ['zh-TW', 'en', 'ja'].map((l) => Button({ label: l, size: 'sm', variant: 'ghost', onClick: () => settings.set('lang', l) }))), log) }));
app.ui.router.reset('bench'); globalThis.bench = { app, play, playCaseFile, sampleCase, loadLibrary, openArchive, unlockCases };
if (q.has('play')) play(sampleCase(Number(q.get('year')) || 1978)); else if (q.has('case')) loadLibrary().then((l) => { const c = l.cases.find((x) => x.cf.id === q.get('case')); if (c) play(c.cf); else say(`no case ${q.get('case')}`); });
