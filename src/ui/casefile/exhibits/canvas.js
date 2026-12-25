// Canvas plumbing for exhibits: hi-DPI sizing, palette from CSS custom properties, redraw on resize / language / palette change.
import { h, on } from '../../kit/dom.js';
import { onLangChange } from '../../../i18n/index.js';

const VARS = { ink: '--x-ink', ink2: '--x-ink-2', line: '--x-line', paper: '--x-paper', accent: '--x-accent', mark: '--x-mark', mark2: '--x-mark-2', good: '--x-good', faint: '--x-faint' };

/** Plot({ height, label, paint(ctx, w, h, pal), class }) → { el, canvas, redraw, destroy }. `height`: px or (w) => px. */
export function Plot({ label, paint, class: cls }) {
  const canvas = h('canvas', { class: 'x-canvas', role: 'img', tabIndex: 0, 'aria-label': label });
  const el = h('div', { class: ['x-plot', cls] }, canvas);
  let raf = 0;
  const draw = () => {
    raf = 0;
    const w = el.clientWidth; const H = el.clientHeight; if (!w || !H) return;
    const dpr = Math.min(2.5, globalThis.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(H * dpr);
    const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, H);
    const cs = getComputedStyle(el); const pal = { font: cs.fontFamily, rem: parseFloat(getComputedStyle(document.documentElement).fontSize) || 16, scale: 1 };
    for (const [k, v] of Object.entries(VARS)) pal[k] = cs.getPropertyValue(v).trim() || '#888';
    pal.px = (n) => Math.round(n * pal.rem) / 16;            // design px → interface-scaled px
    pal.type = (n, weight = 500) => `${weight} ${pal.px(n)}px ${pal.font}`;
    ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    paint(ctx, w, H, pal);
  };
  const redraw = () => { if (!raf) raf = requestAnimationFrame(draw); };
  const ro = new ResizeObserver(redraw); ro.observe(el);
  const offs = [onLangChange(redraw), on(document, 'visibilitychange', redraw)];
  const mo = new MutationObserver(redraw); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-palette', 'style'] });
  document.fonts?.ready?.then(redraw);
  return { el, canvas, redraw, destroy() { cancelAnimationFrame(raf); raf = 1; ro.disconnect(); mo.disconnect(); offs.forEach((f) => f()); } };
}
/** Pointer position relative to the canvas, in CSS pixels. */
export const local = (canvas, ev) => { const r = canvas.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; };
/** #rgb / #rrggbb with alpha. Exhibit palette properties are always hex. */
export const fade = (c, a) => { const x = c.length === 4 ? `#${c[1]}${c[1]}${c[2]}${c[2]}${c[3]}${c[3]}` : c.slice(0, 7); return x + Math.round(Math.min(1, Math.max(0, a)) * 255).toString(16).padStart(2, '0'); };

export function Tip() {
  const el = h('div', { class: 'x-tip', hidden: true });
  return {
    el,
    show(x, y, lines, box) {
      el.replaceChildren(...lines.filter(Boolean).map((l, i) => h(i ? 'span' : 'b', null, l))); el.hidden = false;
      const w = el.offsetWidth; const hh = el.offsetHeight;
      el.style.left = `${Math.round(Math.min(Math.max(4, x - w / 2), Math.max(4, box.clientWidth - w - 4)))}px`;
      el.style.top = `${Math.round(y - hh - 12 < 0 ? y + 14 : y - hh - 12)}px`;
    },
    hide() { el.hidden = true; },
  };
}
export function niceMax(v) {
  if (v <= 5) return Math.max(2, Math.ceil(v));
  const p = 10 ** Math.floor(Math.log10(v)); return [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map((k) => k * p).find((k) => k >= v);
}
