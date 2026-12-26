// The strip along the bottom while a demo runs: what the AI is doing and why, and the presenter's controls. It stands
// outside #ui-root (which makes room for it, styles/demo.css), so films, cards and reviews never cover it.
import { h, T, setText } from '../kit/dom.js';
import { icon } from '../kit/icons.js';

export function DemoBar({ onPause, onSkip, onExit }) {
  const what = h('b'); const why = h('span'); const now = h('p', { class: 'demo-now', role: 'status', 'aria-live': 'off' }, what, why);
  const btn = (ic, key, fn, cls) => h('button', { type: 'button', class: ['demo-btn', cls], 'aria-label': T(key), title: T(key), on: { click: fn } }, icon(ic), h('span', null, T(key)));
  const toggle = h('button', { type: 'button', class: 'demo-btn demo-toggle', on: { click: onPause } }); let kept = null;
  const face = (on) => { toggle.replaceChildren(icon(on ? 'pause' : 'play'), h('span', null, T(on ? 'demo.pause' : 'demo.resume'))); toggle.classList.toggle('is-go', !on); };
  face(true);
  const el = h('div', { class: 'demo-bar', role: 'region', 'aria-label': T('demo.bar'), dataset: { state: 'run' } },
    h('div', { class: 'demo-badge' }, h('i', { 'aria-hidden': 'true' }), h('b', null, T('demo.badge')), h('span', null, T('demo.unranked'))), now,
    h('div', { class: 'demo-acts' }, toggle, btn('chevronRight', 'demo.next', onSkip, 'demo-skip'), btn('exit', 'demo.exit', onExit, 'demo-exit')));
  document.body.append(el);
  const write = (a, b) => { setText(what, a); setText(why, b ?? ''); why.hidden = !b; };
  return {
    el,
    /** The line in the middle. While a person has the controls it is kept for later. */
    now(a, b) { kept = [a, b]; if (el.dataset.state === 'run') write(a, b); },
    yours(n) { if (el.dataset.state !== 'yours') { el.dataset.state = 'yours'; face(false); } write(T('demo.now.yours', { n }), null); },
    paused() { el.dataset.state = 'paused'; face(false); write(T('demo.now.paused'), null); },
    running() { el.dataset.state = 'run'; face(true); if (kept) write(...kept); },
    busy() { for (const b of el.querySelectorAll('button')) b.disabled = true; },
    destroy() { el.remove(); },
  };
}
