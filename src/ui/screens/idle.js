// Left alone on the title, the menu steps back and the globe tells one-line stories from the historical case files.
// Only their public teasers are used: never a campaign, a mystery or anything a player could still uncover.
import { h, T, setText, animate } from '../kit/dom.js';
import { tl, t } from '../../i18n/index.js';
import { isModalOpen } from '../kit/overlay.js';
import { visit, leave } from './attract.js';

export const IDLE_MS = 45_000;
const STORY_MS = 15_000;
const CJK = /[\u3040-\u30ff\u4e00-\u9fff]/;
const YOU = /你|妳|您|あなた|\byou(r|rs)?\b/i;

/** The opening of a teaser: whole sentences while they fit on two lines, stopping where the text turns to the player. */
export function clip(teaser) {
  const parts = String(teaser ?? '').match(/[^。！？.!?]+[。！？.!?]+["」』”]?\s*/g) ?? [];
  const max = CJK.test(parts[0] ?? '') ? 64 : 190; let out = '';
  for (const p of parts) { if (YOU.test(p) || (out && (out + p).trim().length > max)) break; out += p; }
  return out.trim();
}
/** Stories usable in every language, from a list of case files. */
export function storiesFrom(cases) {
  return cases.filter((c) => c.kind === 'historical' && Number.isFinite(c.era?.lat) && ['zh', 'en', 'ja'].every((l) => clip(c.teaser?.[l])))
    .map((c) => ({ id: c.id, year: c.era.year, lat: c.era.lat, lon: c.era.lon, place: c.era.place, title: c.title, teaser: c.teaser }));
}
const shuffle = (list) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** createIdle(app, titleEl, { delay }) → { start, destroy }. Not used with reduced motion. */
export function createIdle(app, titleEl, { delay = IDLE_MS } = {}) {
  let timer = null; let stage = null; let nextT = null; let gone = false; let at = null; let list = null; let i = 0; let pulseT = null;
  const allowed = () => !gone && app.ui.router.current() === 'title' && !isModalOpen() && document.documentElement.dataset.cine !== 'on' && !document.hidden && !app.settings.isReducedMotion();
  const arm = () => { clearTimeout(timer); if (!gone) timer = setTimeout(() => { if (allowed()) start(); else arm(); }, delay); };

  async function start() {
    if (stage || gone) return;
    try { list ??= shuffle(storiesFrom((await import('../../data/history/index.js')).HISTORY_CASEFILES)); } catch (e) { console.warn('[idle] no stories', e); return; }
    if (!list.length || stage || !allowed()) { arm(); return; }
    const where = h('p', { class: 'idle-where' }); const line = h('p', { class: 'idle-line' }); const file = h('p', { class: 'idle-file' });
    const text = h('div', { class: 'idle-story' }, where, line, file);
    stage = h('div', { class: 'idle-stage', on: { click: stop } }, text, h('p', { class: 'idle-hint' }, T('ui.idle.hint')));
    app.ui.root.append(stage); titleEl.classList.add('is-idle'); app.ui.letterbox(true); at = null;
    const show = () => {
      const s = list[i++ % list.length];
      setText(where, T(() => `${s.year}  ${tl(s.place)}`)); setText(line, T(() => clip(tl(s.teaser)))); setText(file, T(() => t('ui.idle.file', { title: tl(s.title) })));
      animate(text, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 1400, delay: 900, fill: 'backwards' });
      visit(app, s);
      clearTimeout(pulseT); pulseT = setTimeout(() => app.renderer.spawnPulse?.({ lat: s.lat, lon: s.lon, kind: 'alert', scale: 0.5 }), 4800);
      nextT = setTimeout(async () => { await animate(text, [{ opacity: 1 }, { opacity: 0 }], { duration: 700, fill: 'forwards' }); text.getAnimations?.().forEach((a) => a.cancel()); if (stage) { if (allowed()) show(); else stop(); } }, STORY_MS);
    };
    show();
  }
  function stop() {
    if (!stage) return;
    const el = stage; stage = null; clearTimeout(nextT); clearTimeout(pulseT);
    titleEl.classList.remove('is-idle'); app.ui.letterbox(false);
    if (!app.session && document.documentElement.dataset.cine !== 'on') leave(app);
    animate(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: 'forwards' }).then(() => el.remove());
    arm();
  }
  // The key that wakes the menu does nothing else.
  const onKey = (ev) => { if (stage) { ev.preventDefault(); ev.stopImmediatePropagation(); stop(); } else arm(); };
  const onMove = (ev) => {
    if (!stage) { arm(); return; }
    if (ev.pointerType === 'touch') return; // a tap wakes it through click
    at ??= [ev.clientX, ev.clientY]; if (Math.hypot(ev.clientX - at[0], ev.clientY - at[1]) > 8) stop();
  };
  const onWheel = () => { if (stage) stop(); else arm(); };
  window.addEventListener('keydown', onKey, true); window.addEventListener('pointermove', onMove); window.addEventListener('pointerdown', arm); window.addEventListener('wheel', onWheel, { passive: true });
  arm();
  return {
    start, stop, isOn: () => !!stage,
    destroy() {
      stop(); gone = true; clearTimeout(timer);
      window.removeEventListener('keydown', onKey, true); window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerdown', arm); window.removeEventListener('wheel', onWheel);
    },
  };
}
