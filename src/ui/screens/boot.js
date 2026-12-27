// Boot screen: logo, asset progress, rotating epidemiology notes, and the gesture gate that unlocks audio.
import { h, T, setText, animate, announce } from '../kit/dom.js';
import { ProgressBar } from '../kit/display.js';
import { icon } from '../kit/icons.js';
import { fmtNum, t } from '../../i18n/index.js';
import { Button, Toggle } from '../kit/controls.js';
import { LanguageSwitcher, Wordmark } from './chrome.js';

export const TIP_COUNT = 12;

/** What is being fetched, in the order of the checklist. `part(name, 0..1)` ticks one off. */
const PARTS = ['sim', 'world', 'audio', 'render'];
const PATIENCE_MS = 15000;

/** BootScreen(app, { note: i18n key }) → { el, setProgress(0..1, stageKey?), part(name, 0..1), ready() → Promise (resolves on the first gesture, to { wide }: the outcome of the full-screen request), destroy } */
export function BootScreen(app, { note = null } = {}) {
  const lang = LanguageSwitcher(app);
  const bar = ProgressBar({ label: T('ui.boot.loading') });
  const pct = h('span', { class: 'boot-pct mono' }, '0%');
  const stage = h('span', { class: 'boot-stage' }, T('ui.boot.stage.core'));
  const tip = h('p', { class: 'boot-tip' });
  const size = h('span', { class: 'boot-size mono' }); const noteEl = h('p', { class: 'boot-note', role: 'status', hidden: !note }, note && T(note));
  const list = Object.fromEntries(PARTS.map((k) => [k, h('li', null, icon('check'), h('span', null, T(`ui.boot.part.${k}`)))]));
  const parts = h('ul', { class: 'boot-parts' }, Object.values(list));
  // Bytes that really came over the network: files from the cache count as zero.
  let bytes = 0; let watcher = null;
  try { watcher = new PerformanceObserver((l) => { for (const e of l.getEntries()) bytes += e.transferSize || 0; if (bytes > 1e5) setText(size, T(() => t('ui.boot.size', { n: fmtNum(bytes / 1e6, 1) }))); }); watcher.observe({ type: 'resource', buffered: true }); } catch { /* no byte count in this browser */ }
  const patience = setTimeout(() => { if (noteEl.hidden) { setText(noteEl, T('ui.boot.patience')); noteEl.hidden = false; } }, PATIENCE_MS);
  const foot = h('div', { class: 'boot-foot' }, h('div', { class: 'boot-status' }, stage, size, pct), bar, parts, noteEl);
  let i = Math.floor(Math.random() * TIP_COUNT);
  const nextTip = () => { i = (i + 1) % TIP_COUNT; setText(tip, T(`ui.tip.${i + 1}`)); animate(tip, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 500 }); };
  nextTip();
  const timer = setInterval(nextTip, 7000);
  const el = h('main', { class: 'boot' }, h('div', { class: 'boot-lang' }, lang),
    h('div', { class: 'boot-center' }, Wordmark({ heading: 'h1', size: 'xl' })),
    h('div', { class: 'boot-bottom' }, h('div', { class: 'boot-tip-box' }, h('div', { class: 'kicker' }, T('ui.boot.tipHead')), tip), foot));
  let shown = 0;
  return {
    el,
    setProgress(p, key) { shown = Math.max(shown, Math.min(1, p)); bar.set(shown); pct.textContent = `${Math.floor(shown * 100)}%`; if (key) setText(stage, T(key)); },
    part(name, v) { list[name]?.toggleAttribute('data-done', v >= 1); },
    ready() {
      clearTimeout(patience); watcher?.disconnect();
      return new Promise((resolve) => {
        const go = (ev) => {
          if (ev.type === 'keydown' && ['Tab', 'Shift', 'Control', 'Alt', 'Meta'].includes(ev.key)) return;
          if (ev.target.closest?.('.lang-switch, .boot-fs')) return;
          el.removeEventListener('click', go); window.removeEventListener('keydown', go); ev.preventDefault();
          resolve({ wide: app.fullscreen.auto(app.settings.get('autoFullscreen')) }); // asked for right here: the browser wants it inside the press
        };
        const btn = Button({ label: T('ui.boot.begin'), variant: 'primary', size: 'lg', class: 'boot-begin' });
        el.classList.add('is-ready');
        const fs = app.fullscreen;
        const extra = fs.offered() && !fs.active() ? Toggle({ label: T('ui.fs.play'), showLabel: true, value: app.settings.get('autoFullscreen'), onChange: (v) => app.settings.set('autoFullscreen', v) }).el : fs.needsHomeScreen() ? h('p', { class: 'boot-note' }, T('ui.fs.iphone')) : null;
        if (extra?.matches('button')) extra.classList.add('boot-fs');
        foot.replaceChildren(...[btn.el, extra].filter(Boolean)); btn.focus();
        animate(btn.el, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 420 });
        announce(T('ui.boot.ready'));
        el.addEventListener('click', go); window.addEventListener('keydown', go);
      });
    },
    destroy() { clearInterval(timer); clearTimeout(patience); watcher?.disconnect(); lang.destroy(); },
  };
}
