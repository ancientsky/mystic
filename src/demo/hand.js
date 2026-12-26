// The demo's hand: a pointer that glides to a control, presses it and leaves a ring, so that the audience sees what is
// being pressed. The press is a plain element.click(): the same path a player's click takes. Nothing here decides.
import { h, animate } from '../ui/kit/dom.js';
import { DESKS } from '../ui/hud/dock.js';
import { DESK_DEFS } from '../ui/national/desks.js';

export const shown = (n) => !!n && n.isConnected && n.getClientRects().length > 0 && !n.closest('[inert]');

export function createHand({ wait, still = () => false }) {
  const el = h('div', { class: 'demo-hand', hidden: true, 'aria-hidden': 'true' }, h('i')); document.body.append(el);
  let x = innerWidth * 0.62; let y = innerHeight * 0.6;
  const place = () => { el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`; };
  place();

  /** Move to the control, press it. false = it is no longer there. */
  async function press(target, { hover = 0.35 } = {}) {
    if (!shown(target) || target.disabled) return false;
    target.scrollIntoView?.({ block: 'nearest', inline: 'nearest' }); await wait(0.05);
    const r = target.getBoundingClientRect(); const nx = r.left + Math.min(r.width * 0.5, 160); const ny = r.top + r.height * 0.55;
    el.hidden = false;
    const far = Math.hypot(nx - x, ny - y); const ms = still() ? 0 : Math.min(720, 220 + far * 0.7);
    if (ms) animate(el, [{ transform: `translate(${Math.round(x)}px, ${Math.round(y)}px)` }, { transform: `translate(${Math.round(nx)}px, ${Math.round(ny)}px)` }], { duration: ms, easing: 'cubic-bezier(.3,.1,.2,1)' });
    x = nx; y = ny; place();
    await wait(ms / 1000 + hover);
    if (!shown(target) || target.disabled) return false;
    const ring = h('b'); el.append(ring); animate(ring, [{ transform: 'scale(.3)', opacity: 0.9 }, { transform: 'scale(1.7)', opacity: 0 }], { duration: 520 }).then(() => ring.remove());
    target.click();
    return true;
  }

  /** The desk (and tab) on which an action category sits, among those on screen. */
  function deskOf(d) {
    for (const def of DESK_DEFS) { const btn = document.querySelector(`[data-hud="dock-${def.id}"]`); if (!shown(btn)) continue; const tab = def.tabs.find((x2) => x2.ids?.includes(d.id)) ?? def.tabs.find((x2) => x2.cats.includes(d.cat) && !x2.not?.includes(d.id)); if (tab) return { btn, tab: tab.id }; }
    const desk = DESKS.find((k) => k.cats.includes(d.cat)); const btn = desk && document.querySelector(`[data-hud="dock-${desk.id}"]`);
    return shown(btn) ? { btn, tab: null } : null;
  }

  /** Give an order through its desk, step by step. true = every step was found and pressed. */
  async function order(action, d) {
    const at = deskOf(d); if (!at) return false;
    if (at.btn.getAttribute('aria-expanded') !== 'true' && !(await press(at.btn))) return false;
    await wait(0.45);
    const sheet = document.querySelector('[data-hud="sheet"]'); if (!shown(sheet)) return false;
    if (at.tab) { const tab = sheet.querySelector(`[data-tab="${at.tab}"]`); if (tab && tab.getAttribute('aria-selected') !== 'true') { await press(tab); await wait(0.3); } }
    const card = () => sheet.querySelector(`.act-card[data-action="${CSS.escape(action.type)}"]`);
    const rest = Object.keys(action).filter((k) => k !== 'type' && k !== 'scope' && k !== 'country');
    for (let i = 0; i < 4; i++) {
      const c = card(); if (!c) return false;
      const k = rest.find((name) => c.querySelector(`[data-akey="${CSS.escape(`${action.type}|${name}|${action[name]}`)}"]`));
      const btn = k ? c.querySelector(`[data-akey="${CSS.escape(`${action.type}|${k}|${action[k]}`)}"]`) : rest.length ? null : c.querySelector('.act-go');
      if (!btn || btn.getAttribute('aria-disabled') === 'true') return false;
      if (k) rest.splice(rest.indexOf(k), 1);
      c.scrollIntoView?.({ block: 'nearest' }); await wait(0.25);
      if (!(await press(btn))) return false;
      if (!rest.length) return true;
      await wait(0.4);
    }
    return false;
  }
  return { el, press, order, hide() { el.hidden = true; }, destroy() { el.remove(); } };
}
