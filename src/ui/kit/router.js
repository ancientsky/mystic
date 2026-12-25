// Screen router: screens are factories (app, params) → { el, destroy?, onEnter?, onBack? }.
import { h, focusables, animate } from './dom.js';
import { uiSound } from './sound.js';

export function createRouter(app, root) {
  const factories = new Map();
  const history = [];
  let current = null; let token = 0; const listeners = new Set();

  function dispose(entry) {
    entry.wrap.inert = true;
    try { entry.screen.destroy?.(); } catch (e) { console.error(e); }
    animate(entry.wrap, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(1.012)' }], { duration: 200, fill: 'forwards' }).then(() => entry.wrap.remove());
  }
  function show(name, params) {
    const make = factories.get(name);
    if (!make) throw new Error(`unknown screen "${name}"`);
    const mine = ++token;
    const screen = make(app, params ?? {});
    const wrap = h('div', { class: ['screen-wrap', `screen-${name}`], dataset: { screen: name } }, screen.el);
    if (current) dispose(current);
    current = { name, params, screen, wrap };
    root.append(wrap);
    animate(wrap, [{ opacity: 0 }, { opacity: 1 }], { duration: 320 });
    // Move focus into the new screen so keyboard users continue from there.
    if (mine === token) (wrap.querySelector('[data-autofocus]') ?? wrap.querySelector('h1') ?? focusables(wrap)[0])?.focus({ preventScroll: true });
    screen.onEnter?.();
    for (const fn of [...listeners]) fn(name, params);
    return screen;
  }
  return {
    register(name, factory) { factories.set(name, factory); },
    has: (name) => factories.has(name),
    /** Navigate forward. `replace` keeps the current screen out of the back stack. */
    go(name, params, { replace = false } = {}) { if (current && !replace) history.push([current.name, current.params]); return show(name, params); },
    /** Clear the back stack and show a root screen. */
    reset(name, params) { history.length = 0; return show(name, params); },
    back() {
      if (current?.screen.onBack?.() === false) return false;
      const prev = history.pop();
      if (!prev) return false;
      uiSound('ui.close'); show(...prev); return true;
    },
    /** Remove the current screen (used while a game session owns the view). */
    hide() { token++; if (current) dispose(current); current = null; history.length = 0; for (const fn of [...listeners]) fn(null); },
    current: () => current?.name ?? null,
    canGoBack: () => history.length > 0,
    onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  };
}
