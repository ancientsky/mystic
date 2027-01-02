// The same people sorted into piles by one question after another. Each dot keeps its identity, so the player sees them walk.
import { h, T, announce } from '../../kit/dom.js';
import { onLangChange, tl } from '../../../i18n/index.js';
import { L, C, tc } from '../text.js';
import { Plot, fade } from './canvas.js';
import { wrap } from './map.js';

export const totalOf = (view) => view.piles.reduce((s, q) => s + q.n, 0);
/** Which pile each dot stands in, in order of the piles. */
export const sortOf = (view) => view.piles.flatMap((q, i) => Array.from({ length: q.n }, () => i));

/** A row of buttons of which one is down. */
export function Pick({ label, options, onPick }) {
  let now = 0;
  const btns = options.map((o, i) => h('button', { type: 'button', class: 'x-tool-btn', 'aria-pressed': String(!i), on: { click: () => { if (i === now) return; now = i; btns.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); onPick(i); } } }, L(o)));
  return h('div', { class: 'x-pick', role: 'group', 'aria-label': T(() => tc(label)) }, h('span', { class: 'x-tool-label' }, C(label)), btns);
}
/** Runs paint(0..1) over `ms`; at once when motion is reduced. */
export function glide(ms, paint, done) {
  let raf = 0; const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  const start = () => { stop(); if (document.documentElement.dataset.motion === 'reduced') { paint(1); done?.(); return; } const t0 = performance.now(); const f = (now) => { const k = Math.min(1, Math.max(0, (now - t0) / ms)); paint(k); if (k < 1) raf = requestAnimationFrame(f); else { raf = 0; done?.(); } }; raf = requestAnimationFrame(f); };
  return { start, stop };
}

export function Piles(x) {
  let view = 0; let from = 0; let k = 1; const out = h('p', { class: 'x-readout' });
  const plot = Plot({ class: 'x-piles-plot', label: T(() => `${tc('x.pilesLabel')} ${tl(x.views[view].say)}`), paint(ctx, w, H, p) { draw(ctx, w, H, p, x, from, view, k); } });
  plot.canvas.tabIndex = -1; // the buttons are the control
  const move = glide(750, (v) => { k = v; plot.redraw(); });
  const show = () => { out.textContent = tl(x.views[view].say); };
  const pick = Pick({ label: 'x.pilesAsk', options: x.views.map((v) => v.label), onPick(i) { from = view; view = i; k = 0; show(); move.start(); announce(out.textContent); } });
  const off = onLangChange(show); show();
  const el = h('div', { class: 'x-piles' }, h('div', { class: 'x-tools' }, pick), plot, out, x.note && h('p', { class: 'x-note' }, L(x.note)));
  return { el, destroy() { move.stop(); off(); plot.destroy(); } };
}

/** Where every dot stands: each pile has its own column, filled from the floor up. */
function places(view, w, floor, top, cell) {
  const wide = w / view.piles.length;
  return view.piles.flatMap((q, i) => { const cols = Math.max(1, Math.min(Math.ceil(Math.sqrt(q.n * 1.5)), Math.floor((wide - cell * 0.8) / cell))); return Array.from({ length: q.n }, (_, d) => ({ x: wide * (i + 0.5) + ((d % cols) - (cols - 1) / 2) * cell, y: floor - (Math.floor(d / cols) + 0.5) * cell, hot: !!q.hot })); });
}
function draw(ctx, w, H, p, x, from, to, k) {
  const A = x.views[from]; const B = x.views[to]; const floor = H - p.px(62); const top = p.px(8);
  const fits = (cell) => x.views.every((v) => v.piles.every((q) => { const wide = w / v.piles.length; const cols = Math.max(1, Math.min(Math.ceil(Math.sqrt(q.n * 1.5)), Math.floor((wide - cell * 0.8) / cell))); return Math.ceil(q.n / cols) * cell <= floor - top; }));
  let cell = p.px(22); while (cell > 5 && !fits(cell)) cell -= 0.5;
  const a = places(A, w, floor, top, cell); const b = places(B, w, floor, top, cell); const n = Math.max(a.length, b.length); const ease = (t) => t * t * (3 - 2 * t);
  ctx.strokeStyle = fade(p.line, 0.9); ctx.lineWidth = p.px(1.4); ctx.beginPath(); ctx.moveTo(0, floor + 1); ctx.lineTo(w, floor + 1); ctx.stroke();
  for (let i = 0; i < n; i++) {
    const t = ease(Math.min(1, Math.max(0, k * 1.5 - (i / n) * 0.5))); const s = a[i] ?? b[i]; const e = b[i] ?? a[i]; const q = t < 0.5 ? s : e;
    ctx.globalAlpha = a[i] && b[i] ? 1 : b[i] ? t : 1 - t; ctx.beginPath(); ctx.arc(s.x + (e.x - s.x) * t, s.y + (e.y - s.y) * t - Math.sin(Math.PI * t) * p.px(26), cell * 0.4, 0, 7); ctx.fillStyle = q.hot ? p.accent : p.mark; ctx.fill();
  }
  ctx.globalAlpha = 1; ctx.textAlign = 'center'; const wide = w / B.piles.length;
  B.piles.forEach((q, i) => { ctx.font = p.type(17, 700); ctx.fillStyle = q.hot ? p.accent : p.ink; ctx.fillText(tc(B.unit === 'things' ? 'x.pilesThings' : 'x.pilesPeople', { n: q.n }), wide * (i + 0.5), floor + p.px(15)); ctx.font = p.type(12.5, 600); ctx.fillStyle = p.ink; wrap(ctx, tl(q.label), wide - p.px(8)).slice(0, 2).forEach((l, r) => ctx.fillText(l, wide * (i + 0.5), floor + p.px(34) + r * p.px(15))); });
}
