// Overlays: Modal, ConfirmDialog, tooltips, toast stack, subtitle bar.
import { h, T, text, trapFocus, on, animate, announce, setText } from './dom.js';
import { icon as makeIcon } from './icons.js';
import { Button, IconButton, nextId } from './controls.js';
import { uiSound } from './sound.js';

const layer = (id, cls) => {
  let el = document.getElementById(id);
  if (!el) { el = h('div', { id, class: cls }); (document.getElementById('ui-root') ?? document.body).append(el); }
  return el;
};
const stack = [];
export const isModalOpen = () => stack.length > 0;

/**
 * Modal({ title, kicker?, body: Node|component|array, actions?: component[], size?: 'sm'|'md'|'lg'|'xl', dismissible?, onClose?, tone?, role? })
 * → { el, close(result?), closed: Promise<result>, setBody(node) }. Opens immediately; Esc and backdrop close it when dismissible.
 */
export function Modal({ title, kicker, body, actions, size = 'md', dismissible = true, onClose, tone, role = 'dialog', class: cls, initialFocus }) {
  const id = nextId('dlg');
  const bodyEl = h('div', { class: 'modal-body', id: `${id}-b` }, body);
  const card = h('div', { class: ['modal', 'panel', `modal-${size}`, tone && `modal-${tone}`, cls], role, 'aria-modal': 'true', 'aria-labelledby': `${id}-t`, 'aria-describedby': role === 'alertdialog' ? `${id}-b` : undefined, tabIndex: -1 },
    h('header', { class: 'modal-head' },
      h('div', null, kicker && h('div', { class: 'kicker' }, kicker), h('h2', { class: 'modal-title', id: `${id}-t` }, title)),
      dismissible && IconButton({ icon: 'close', label: T('ui.close'), onClick: () => close(), sound: 'ui.close' })),
    bodyEl,
    actions?.length && h('footer', { class: 'modal-foot' }, actions));
  const el = h('div', { class: 'modal-backdrop' }, card);
  let resolve; let open = true;
  const closed = new Promise((r) => { resolve = r; });
  const root = layer('modal-root', 'modal-root');
  root.append(el);
  const below = stack[stack.length - 1];
  if (below) below.inert = true;
  stack.push(el);
  document.documentElement.classList.add('has-modal');
  const offKey = on(el, 'keydown', (ev) => {
    if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); if (dismissible) close(); }
  });
  let downOnBackdrop = false;
  el.addEventListener('pointerdown', (ev) => { downOnBackdrop = ev.target === el; });
  el.addEventListener('click', (ev) => { if (ev.target === el && downOnBackdrop && dismissible) close(); });
  const release = trapFocus(card, { initial: initialFocus?.el ?? initialFocus ?? card.querySelector('[data-autofocus]') ?? card.querySelector('.modal-foot .btn-primary') ?? card });
  uiSound('ui.open');
  animate(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 160 });
  animate(card, [{ transform: 'translateY(14px) scale(.985)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260 });

  function close(result) {
    if (!open) return;
    open = false;
    offKey();
    stack.splice(stack.indexOf(el), 1);
    if (below) below.inert = false;
    if (!stack.length) document.documentElement.classList.remove('has-modal');
    release();
    el.classList.add('is-closing');
    animate(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 140, fill: 'forwards' }).then(() => el.remove());
    onClose?.(result);
    resolve(result);
  }
  return { el, card, close, closed, setBody: (n) => { bodyEl.replaceChildren(n?.el ?? n); }, setTitle: (v) => setText(card.querySelector('.modal-title'), v), destroy: () => close() };
}

/** confirmDialog({ title, message, confirmLabel?, cancelLabel?, danger? }) → Promise<boolean> */
export function confirmDialog({ title, message, confirmLabel = T('ui.confirm'), cancelLabel = T('ui.cancel'), danger = false }) {
  let modal;
  const cancel = Button({ label: cancelLabel, variant: 'ghost', onClick: () => modal.close(false), sound: 'ui.close' });
  const ok = Button({ label: confirmLabel, variant: danger ? 'danger' : 'primary', onClick: () => modal.close(true) });
  modal = Modal({ title, body: h('p', { class: 'modal-message' }, message), actions: [cancel, ok], size: 'sm', role: 'alertdialog', tone: danger ? 'danger' : undefined, initialFocus: danger ? cancel : ok });
  return modal.closed.then((r) => r === true);
}

let tipEl; let tipTimer; let tipOwner;
/**
 * tooltip(el, content, { placement?: 'top'|'bottom'|'left'|'right', delay?, tap? }) → off(). Content: string, T() or () => Node.
 * On a touch screen a tap opens it, and a second tap or a tap elsewhere closes it. A button keeps its tap for its own
 * action, so buttons and links do not open one unless `tap: true`.
 */
export function tooltip(target, content, { placement = 'top', delay = 350, tap = !target.matches('button, a, input, select') } = {}) {
  const id = nextId('tip'); let touch = false; let wasOpen = false;
  const outside = (ev) => { if (!target.contains(ev.target)) hide(); };
  const show = (wait = delay) => {
    clearTimeout(tipTimer);
    tipTimer = setTimeout(() => {
      if (!target.isConnected) return;
      if (tipOwner && tipOwner !== target) tipOwner.removeAttribute('aria-describedby');
      tipEl ??= h('div', { class: 'tooltip', role: 'tooltip' });
      const c = typeof content === 'function' ? content() : text(content);
      tipEl.replaceChildren(c?.el ?? c); tipEl.id = id;
      layer('tooltip-root', 'tooltip-root').append(tipEl);
      tipOwner = target; target.setAttribute('aria-describedby', id);
      const r = target.getBoundingClientRect(); const b = tipEl.getBoundingClientRect(); const gap = 10;
      const spots = { top: [r.left + r.width / 2 - b.width / 2, r.top - b.height - gap], bottom: [r.left + r.width / 2 - b.width / 2, r.bottom + gap], left: [r.left - b.width - gap, r.top + r.height / 2 - b.height / 2], right: [r.right + gap, r.top + r.height / 2 - b.height / 2] };
      const flip = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };
      let [x, y] = spots[placement];
      if (x < 8 || y < 8 || x + b.width > innerWidth - 8 || y + b.height > innerHeight - 8) [x, y] = ['left', 'right'].includes(placement) || y < 8 || y + b.height > innerHeight - 8 ? spots[flip[placement]] : [x, y];
      tipEl.style.left = `${Math.round(Math.min(Math.max(8, x), Math.max(8, innerWidth - b.width - 8)))}px`;
      tipEl.style.top = `${Math.round(Math.min(Math.max(8, y), Math.max(8, innerHeight - b.height - 8)))}px`;
    }, wait);
    document.addEventListener('pointerdown', outside, true);
  };
  const hide = () => { clearTimeout(tipTimer); document.removeEventListener('pointerdown', outside, true); if (tipOwner === target) { tipEl?.remove(); target.removeAttribute('aria-describedby'); tipOwner = null; } };
  const offs = [on(target, 'pointerenter', (e) => { if (e.pointerType !== 'touch') show(); }), on(target, 'pointerleave', (e) => { if (e.pointerType !== 'touch') hide(); }), on(target, 'focus', () => { if (target.matches(':focus-visible')) show(); }), on(target, 'blur', hide), on(target, 'pointerdown', (e) => { touch = e.pointerType === 'touch'; wasOpen = tipOwner === target; if (!touch || !tap) hide(); }),
    on(target, 'click', () => { if (!touch || !tap) return; if (wasOpen) hide(); else show(0); })];
  return () => { hide(); offs.forEach((f) => f()); };
}

const TONE_ICON = { info: 'info', success: 'success', warning: 'warning', critical: 'critical' };
/** A phone held sideways or upright. The same two conditions as styles/shell-compact.css and the HUD's COMPACT_QUERY. */
export const COMPACT = '(max-height: 520px) and (orientation: landscape), (max-width: 640px)';
/**
 * createToasts() → { show({ title, message?, tone?, icon?, timeout?, action?: { label, onClick } }) → dismiss, clear, destroy }
 * On a compact screen one is shown at a time and the rest wait their turn; a critical one goes first, and one that stays
 * until it is answered (timeout 0) steps aside for news and comes back.
 */
export function createToasts({ max = 5 } = {}) {
  const el = h('div', { class: 'toast-root', id: 'toast-root' });
  (document.getElementById('ui-root') ?? document.body).append(el);
  const live = []; let waiting = []; const small = globalThis.matchMedia?.(COMPACT);
  const leave = (x) => { clearTimeout(x.timer); const node = x.node; x.node = null; if (live.includes(x)) live.splice(live.indexOf(x), 1); return node; };
  const next = () => { while (waiting.length && live.length < (small?.matches ? 1 : max)) { const i = waiting.findIndex((y) => y.timeout > 0); open(waiting.splice(Math.max(0, i), 1)[0]); } }; // lasting ones after the news
  function open(x) {
    const { title, message, tone, icon, timeout, action } = x;
    const node = x.node = h('div', { class: ['toast', `toast-${tone}`] },
      makeIcon(icon ?? TONE_ICON[tone] ?? 'info', { class: 'toast-icon' }),
      h('div', { class: 'toast-text' }, h('div', { class: 'toast-title' }, title), message && h('div', { class: 'toast-message' }, message),
        action && Button({ label: action.label, size: 'sm', variant: 'ghost', onClick: () => { x.dismiss(); action.onClick(); } })),
      IconButton({ icon: 'close', label: T('ui.dismiss'), size: 'sm', onClick: () => x.dismiss(), sound: 'ui.close' }));
    const arm = () => { clearTimeout(x.timer); if (timeout > 0 && x.node === node) x.timer = setTimeout(x.dismiss, timeout); };
    node.addEventListener('pointerenter', () => clearTimeout(x.timer)); node.addEventListener('pointerleave', arm);
    node.addEventListener('focusin', () => clearTimeout(x.timer)); node.addEventListener('focusout', arm);
    live.push(x); el.append(node); arm();
    animate(node, [{ opacity: 0, transform: 'translateX(32px)' }, { opacity: 1, transform: 'none' }], { duration: 280 });
    if (!x.told) announce([text(title), text(message)].filter(Boolean).join('. '), { assertive: tone === 'critical' });
    x.told = true;
  }
  function show({ title, message, tone = 'info', icon, timeout = tone === 'critical' ? 12000 : 5500, action }) {
    const x = { title, message, tone, icon, timeout, action, node: null, timer: 0, gone: false };
    x.dismiss = () => {
      if (x.gone) return; x.gone = true; waiting = waiting.filter((y) => y !== x); const node = leave(x);
      if (node) animate(node, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(24px)' }], { duration: 180, fill: 'forwards' }).then(() => { node.remove(); next(); });
    };
    if (small?.matches && live.length) {
      if (tone !== 'critical' && live.every((y) => y.timeout > 0)) { waiting.push(x); if (waiting.length > max) (waiting.find((y) => y.timeout > 0 && y.tone !== 'critical') ?? waiting[0]).dismiss(); return x.dismiss; }
      for (const y of [...live]) { leave(y)?.remove(); waiting.unshift(y); }
    }
    while (live.length >= max) live[0].dismiss();
    open(x); return x.dismiss;
  }
  return { el, show, clear: () => { [...waiting, ...live].forEach((x) => x.dismiss()); }, destroy: () => el.remove() };
}

/** createSubtitles() → { show({ speaker?, text, duration? }), hide() }. One line at a time, above the letterbox. */
export function createSubtitles() {
  const speakerEl = h('span', { class: 'subtitle-speaker' }); const lineEl = h('span', { class: 'subtitle-line' });
  const el = h('div', { class: 'subtitle-root', id: 'subtitle-root', hidden: true }, h('p', { class: 'subtitle' }, speakerEl, lineEl));
  (document.getElementById('ui-root') ?? document.body).append(el);
  let timer; let token = 0;
  function show({ speaker, text: line, duration }) {
    clearTimeout(timer); const mine = ++token;
    setText(speakerEl, speaker ?? ''); speakerEl.hidden = !speaker;
    setText(lineEl, line); el.hidden = false;
    if (duration) timer = setTimeout(() => { if (mine === token) hide(); }, duration);
    return mine;
  }
  /** hide(token) only hides when that line is still showing. */
  function hide(which) { if (which !== undefined && which !== token) return; clearTimeout(timer); el.hidden = true; }
  return { el, show, hide, destroy: () => { clearTimeout(timer); el.remove(); } };
}
/** Reading time for a line without audio, in ms. */
export function readingTime(s) {
  const cjk = (s.match(/[\u3040-\u30ff\u4e00-\u9fff]/g) || []).length;
  return Math.min(14000, Math.max(1800, cjk * 170 + ((s.length - cjk) / 15) * 1000 + 700));
}
