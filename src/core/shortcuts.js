// Keyboard shortcut registry. The most recently registered binding for a combo wins; removing it reveals the previous one.
const ALIASES = { ' ': 'Space', Esc: 'Escape' };
const isField = (el) => !!el && (el.isContentEditable || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT'
  || (el.tagName === 'INPUT' && !['checkbox', 'radio', 'button', 'range'].includes(el.type)));

/** Normalised combo for a KeyboardEvent, e.g. "Ctrl+S", "Space", "?", "Escape". */
export function comboOf(ev) {
  let key = ALIASES[ev.key] ?? ev.key ?? '';
  const printable = key.length === 1;
  if (printable) key = key.toUpperCase();
  const mods = [];
  if (ev.ctrlKey || ev.metaKey) mods.push('Ctrl');
  if (ev.altKey) mods.push('Alt');
  if (ev.shiftKey && (!printable || /[A-Z0-9]/.test(key))) mods.push('Shift');
  return [...mods, key].join('+');
}

export function createShortcuts() {
  const entries = [];
  let blocked = () => false;
  const onKey = (ev) => {
    if (ev.defaultPrevented || ev.isComposing) return;
    const combo = comboOf(ev);
    for (let i = entries.length - 1; i >= 0; i--) {
      const e = entries[i];
      if (!e.combos.includes(combo)) continue;
      if (e.enabled && !e.enabled()) continue;
      if (isField(ev.target) && !e.allowInInput) continue;
      if (blocked() && !e.allowInModal) continue;
      // Space and Enter belong to whichever control has keyboard focus.
      if ((combo === 'Space' || combo === 'Enter') && ev.target?.closest?.('button,a[href],input,[role="button"],[role="tab"]') && ev.target.matches?.(':focus-visible')) continue;
      ev.preventDefault();
      e.handler(ev);
      return;
    }
  };
  return {
    /** register({ combo: 'Space' | ['+','='], descKey, group?, handler, enabled?, allowInModal?, allowInInput?, hidden? }) → off() */
    register(def) {
      const entry = { group: 'general', ...def, combos: [].concat(def.combo) };
      entries.push(entry);
      return () => { const i = entries.indexOf(entry); if (i >= 0) entries.splice(i, 1); };
    },
    list: () => entries.filter((e) => !e.hidden && e.descKey && (!e.enabled || e.enabled())),
    setBlocked(fn) { blocked = fn; },
    attach(target = window) { target.addEventListener('keydown', onKey); return () => target.removeEventListener('keydown', onKey); },
    handle: onKey,
  };
}
