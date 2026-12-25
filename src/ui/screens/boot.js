// Boot screen: logo, asset progress, rotating epidemiology notes, and the gesture gate that unlocks audio.
import { h, T, setText, animate, announce } from '../kit/dom.js';
import { ProgressBar } from '../kit/display.js';
import { Button } from '../kit/controls.js';
import { LanguageSwitcher, Wordmark } from './chrome.js';

export const TIP_COUNT = 12;

/** BootScreen(app) → { el, setProgress(0..1, stageKey?), ready() → Promise (resolves on the first gesture), destroy } */
export function BootScreen(app) {
  const lang = LanguageSwitcher(app);
  const bar = ProgressBar({ label: T('ui.boot.loading') });
  const pct = h('span', { class: 'boot-pct mono' }, '0%');
  const stage = h('span', { class: 'boot-stage' }, T('ui.boot.stage.core'));
  const tip = h('p', { class: 'boot-tip' });
  const foot = h('div', { class: 'boot-foot' }, h('div', { class: 'boot-status' }, stage, pct), bar);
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
    setProgress(p, key) { shown = Math.max(shown, Math.min(1, p)); bar.set(shown); pct.textContent = `${Math.round(shown * 100)}%`; if (key) setText(stage, T(key)); },
    ready() {
      return new Promise((resolve) => {
        const go = (ev) => {
          if (ev.type === 'keydown' && ['Tab', 'Shift', 'Control', 'Alt', 'Meta'].includes(ev.key)) return;
          if (ev.target.closest?.('.lang-switch')) return;
          el.removeEventListener('click', go); window.removeEventListener('keydown', go); ev.preventDefault(); resolve();
        };
        const btn = Button({ label: T('ui.boot.begin'), variant: 'primary', size: 'lg', class: 'boot-begin' });
        el.classList.add('is-ready');
        foot.replaceChildren(btn.el); btn.focus();
        animate(btn.el, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 420 });
        announce(T('ui.boot.ready'));
        el.addEventListener('click', go); window.addEventListener('keydown', go);
      });
    },
    destroy() { clearInterval(timer); lang.destroy(); },
  };
}
