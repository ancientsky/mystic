// DOM helpers. No innerHTML anywhere: every string becomes a text node or a checked attribute.
import { t, onLangChange } from '../../i18n/index.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const TEXT = Symbol('i18n-text');
const BLOCKED_PROPS = new Set(['style', 'innerhtml', 'outerhtml', 'srcdoc', 'insertadjacenthtml']); // compared in lower case: HTML attributes are
const URL_ATTRS = new Set(['href', 'src', 'xlink:href', 'action', 'formaction']);
const SAFE_URL = /^(https:|blob:|data:image\/(png|jpeg|webp);|\.{0,2}\/(?![/\\])|#|[a-z0-9_-]+[/.])/i; // not //host or /\host: browsers read both as another origin

/** A live translated string. `T('ui.key', params)` or `T(() => fmtNum(x))`. Usable as a child, attribute or component label. */
export function T(key, params) { return { [TEXT]: true, key, params }; }
export const isT = (v) => !!v && typeof v === 'object' && v[TEXT] === true;
/** Resolve a T() descriptor, function or plain value to a string in the current language. */
export function text(v) {
  if (isT(v)) return typeof v.key === 'function' ? String(v.key() ?? '') : t(v.key, v.params);
  if (typeof v === 'function') return String(v() ?? '');
  return v == null ? '' : String(v);
}

// Live bindings are held through WeakRef, so discarded nodes need no explicit clean-up.
let bindings = [];
onLangChange(() => {
  bindings = bindings.filter((b) => {
    const node = b.ref.deref();
    if (!node || node[b.slot] !== b.value) return false;
    b.apply(node, text(b.value));
    return true;
  });
});
let sweepAt = 2000;
function bind(node, slot, value, apply) {
  node[slot] = value;
  apply(node, text(value));
  bindings.push({ ref: new WeakRef(node), slot, value, apply });
  if (bindings.length > sweepAt) {
    bindings = bindings.filter((b) => { const n = b.ref.deref(); return n && n[b.slot] === b.value; });
    sweepAt = Math.max(2000, bindings.length * 2);
  }
}
const setTextData = (n, s) => { n.data = s; };

/** Text node for a string or T(); T() nodes follow the active language. */
export function textNode(v) {
  const n = document.createTextNode('');
  if (isT(v)) bind(n, '__t', v, setTextData); else n.data = text(v);
  return n;
}
/** Replace an element's content with text (string or T()). */
export function setText(el, v) {
  if (!isT(v) && el.childNodes.length === 1 && el.firstChild.nodeType === 3 && !el.firstChild.__t) { el.firstChild.data = text(v); return el; }
  el.replaceChildren(textNode(v));
  return el;
}

function setAttr(el, name, value) {
  if (/^on/i.test(name) || BLOCKED_PROPS.has(name.toLowerCase())) throw new Error(`h(): attribute "${name}" is not allowed`);
  if (isT(value)) { bind(el, `__t_${name}`, value, (n, s) => n.setAttribute(name, s)); return; }
  if (value === false || value == null) { el.removeAttribute(name); return; }
  const s = value === true ? '' : String(value);
  if (URL_ATTRS.has(name.toLowerCase()) && !SAFE_URL.test(s)) throw new Error(`h(): unsafe URL in ${name}`);
  el.setAttribute(name, s);
}

function applyProps(el, props) {
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined) continue;
    if (k === 'class') el.setAttribute('class', Array.isArray(v) ? v.filter(Boolean).join(' ') : v || '');
    else if (k === 'style') for (const [p, val] of Object.entries(v || {})) { if (p.startsWith('--')) el.style.setProperty(p, val); else el.style[p] = val; }
    else if (k === 'dataset') for (const [d, val] of Object.entries(v || {})) { if (val != null) el.dataset[d] = val; }
    else if (k === 'on') for (const [ev, fn] of Object.entries(v || {})) { if (fn) el.addEventListener(ev, fn); }
    else if (k === 'ref') v(el);
    else if (k === 'value' || k === 'checked' || k === 'disabled' || k === 'hidden' || k === 'tabIndex' || k === 'inert') el[k] = v;
    else setAttr(el, k, v);
  }
}

export function append(el, children) {
  for (const c of children) {
    if (c == null || c === false || c === true) continue;
    if (Array.isArray(c)) append(el, c);
    else if (c instanceof Node) el.append(c);
    else if (c.el instanceof Node) el.append(c.el);
    else el.append(textNode(c));
  }
  return el;
}

/**
 * h('button', { class: 'btn', on: { click }, 'aria-label': T('ui.close') }, icon('close'), T('ui.close'))
 * Children: nodes, components ({ el }), strings, T() descriptors, arrays; null/false are skipped.
 */
export function h(tag, props, ...children) {
  if (/^(script|iframe|frame|object|embed|base|link|meta|style)$/i.test(tag)) throw new Error(`h(): <${tag}> is not allowed`);
  const el = document.createElement(tag);
  if (props) applyProps(el, props);
  return append(el, children);
}
/** Same as h() for SVG elements. */
export function svg(tag, props, ...children) {
  if (/^(script|foreignObject|animate|set)$/i.test(tag)) throw new Error(`svg(): <${tag}> is not allowed`);
  const el = document.createElementNS(SVG_NS, tag);
  if (props) applyProps(el, props);
  return append(el, children);
}

export function clear(el) { el.replaceChildren(); return el; }
/** Replace the parent's content with the given nodes/components. */
export function mount(parent, ...nodes) { clear(parent); append(parent, nodes); return nodes[0]; }
export function on(target, type, fn, opts) { target.addEventListener(type, fn, opts); return () => target.removeEventListener(type, fn, opts); }

/** Collects clean-up callbacks and child components: `scope.add(off)`, `scope.use(component)`, `scope.destroy()`. */
export function createScope() {
  const items = [];
  return {
    add(fn) { if (typeof fn === 'function') items.push(fn); return fn; },
    use(c) { if (c?.destroy) items.push(() => c.destroy()); return c; },
    on(target, type, fn, opts) { items.push(on(target, type, fn, opts)); },
    destroy() { while (items.length) { try { items.pop()(); } catch (e) { console.error(e); } } },
  };
}

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
export const focusables = (root) => [...root.querySelectorAll(FOCUSABLE)].filter((e) => !e.closest('[inert]') && e.getClientRects().length > 0);

/** Keep Tab inside `root`; returns a release function that restores the previous focus. */
export function trapFocus(root, { initial } = {}) {
  const previous = document.activeElement;
  const off = on(root, 'keydown', (ev) => {
    if (ev.key !== 'Tab') return;
    const list = focusables(root);
    if (!list.length) { ev.preventDefault(); return; }
    const first = list[0]; const last = list[list.length - 1];
    if (ev.shiftKey && (document.activeElement === first || !root.contains(document.activeElement))) { ev.preventDefault(); last.focus(); }
    else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
  });
  (initial ?? focusables(root)[0] ?? root).focus({ preventScroll: true });
  return () => { off(); if (previous?.isConnected) previous.focus({ preventScroll: true }); };
}

/**
 * Arrow-key movement between items of a group. `keys`: 'vertical' | 'horizontal' | 'both'. `select`: a radio group, where the
 * item reached is chosen at once (one that is aria-disabled takes the focus, so that it can be read, but is not chosen).
 */
export function arrowNav(root, selector, { keys = 'vertical', wrap = true, select = false } = {}) {
  const prevKeys = keys === 'vertical' ? ['ArrowUp'] : keys === 'horizontal' ? ['ArrowLeft'] : ['ArrowUp', 'ArrowLeft'];
  const nextKeys = keys === 'vertical' ? ['ArrowDown'] : keys === 'horizontal' ? ['ArrowRight'] : ['ArrowDown', 'ArrowRight'];
  return on(root, 'keydown', (ev) => {
    const dir = prevKeys.includes(ev.key) ? -1 : nextKeys.includes(ev.key) ? 1 : 0;
    const edge = ev.key === 'Home' ? 0 : ev.key === 'End' ? -1 : null;
    if (!dir && edge === null) return;
    const items = [...root.querySelectorAll(selector)].filter((e) => !e.disabled && e.getClientRects().length);
    const i = items.indexOf(ev.target.closest(selector));
    if (i < 0) return;
    let j = edge !== null ? (edge + items.length) % items.length : i + dir;
    if (wrap) j = (j + items.length) % items.length;
    if (items[j]) { ev.preventDefault(); items[j].focus(); if (select && items[j].getAttribute('aria-disabled') !== 'true') items[j].click(); }
  });
}

let liveRegions;
/** Speak a message through a screen reader live region. */
export function announce(message, { assertive = false } = {}) {
  liveRegions ??= ['polite', 'assertive'].map((mode) => {
    const el = h('div', { class: 'sr-only', 'aria-live': mode, 'aria-atomic': 'true' });
    document.body.append(el);
    return el;
  });
  const el = liveRegions[assertive ? 1 : 0];
  el.textContent = '';
  // Bound, not copied: a message still in the region follows a change of language. Old news is cleared.
  clearTimeout(el.__clear); setTimeout(() => { setText(el, message); }, 40);
  el.__clear = setTimeout(() => el.replaceChildren(), 12000);
}

/** Element.animate that respects reduced motion and never leaves a promise hanging. */
export function animate(el, frames, opts = {}) {
  if (document.documentElement.dataset.motion === 'reduced' || !el.animate) return Promise.resolve();
  const a = el.animate(frames, { duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)', ...opts });
  return Promise.race([a.finished.catch(() => {}), new Promise((r) => { setTimeout(r, (opts.duration ?? 240) + (opts.delay ?? 0) + 150); })]);
}

/** Tiny safe markup → DOM: blank line = paragraph, "- " = bullet, **bold**. */
export function richText(source) {
  const inline = (s) => s.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? h('strong', null, part) : part));
  const out = document.createDocumentFragment();
  for (const block of String(source).split(/\n\s*\n/)) {
    let list = null; let para = [];
    const flush = () => { if (para.length) out.append(h('p', null, inline(para.join(' ')))); para = []; };
    for (const line of block.split('\n')) {
      const m = /^\s*[-•]\s+(.*)$/.exec(line);
      if (m) { flush(); if (!list) { list = h('ul'); out.append(list); } list.append(h('li', null, inline(m[1]))); }
      else if (line.trim()) { list = null; para.push(line.trim()); }
    }
    flush();
  }
  return out;
}
