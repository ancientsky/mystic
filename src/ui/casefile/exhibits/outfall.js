// A coast, a factory drain that is moved, and the patients month by month. Run the years and see who follows whom.
import { h, T, announce } from '../../kit/dom.js';
import { Slider } from '../../kit/controls.js';
import { icon } from '../../kit/icons.js';
import { onLangChange, tl } from '../../../i18n/index.js';
import { L, C, tc } from '../text.js';
import { Plot, fade } from './canvas.js';
import { wrap } from './map.js';

/** Each patient with a month and a place. The totals come from the data; who falls in which month is dealt out evenly. */
export function patientsOf(x) {
  return x.waves.flatMap((w) => {
    const left = w.at.map(([place, n]) => ({ place, n, all: n })); const out = [];
    for (const [a, b, n] of w.pace) for (let i = 0; i < n; i++) { const q = left.reduce((s, v) => (v.n / v.all > s.n / s.all ? v : s)); q.n -= 1; out.push({ month: a + Math.floor(((b - a + 1) * (i + 0.5)) / n), place: q.place }); }
    return out;
  });
}
/** Patients so far beside each outlet. */
export const besideAt = (x, month) => x.outlets.map((_, o) => patientsOf(x).filter((q) => q.month <= month && x.places[q.place].outlet === o).length);
export const openAt = (x, month) => x.outlets.findIndex((o) => month >= o.on && month <= o.off);

export function Outfall(x) {
  const all = patientsOf(x); const end = x.outlets[1].off; let t = 0; let raf = 0;
  const when = (m) => tc('x.outWhen', { y: x.from + Math.floor(m / 12), m: (Math.floor(m) % 12) + 1 });
  const line = () => { const m = Math.floor(t); const n = besideAt(x, m); return tc('x.outSays', { d: when(m), o: tl(x.outlets[openAt(x, m)].label), a: tl(x.outlets[0].label), n: n[0], b: tl(x.outlets[1].label), k: n[1] }); };
  const plot = Plot({ class: 'x-outfall-plot', label: T(() => tc('x.outLabel')), paint(ctx, w, H, p) { draw(ctx, w, H, p, x, all, Math.floor(t)); } });
  plot.canvas.tabIndex = -1; // the slider is the control
  const out = h('p', { class: 'x-readout' }); const show = () => { out.textContent = line(); plot.redraw(); }; const say = () => announce(line());
  const slider = Slider({ label: C('x.outTime'), value: 0, min: 0, max: end, step: 1, format: when, onInput: (v) => { stop(); t = v; show(); }, onChange: say });
  const word = h('span'); const mark = h('span', { 'aria-hidden': 'true', class: 'x-night-mark' });
  const btn = h('button', { type: 'button', class: 'x-tool-btn', on: { click: () => (raf ? stop() : play()) } }, mark, word);
  function face() { mark.replaceChildren(icon(raf ? 'pause' : 'play')); word.textContent = tc(raf ? 'x.nightPause' : 'x.outPlay'); }
  function stop() { cancelAnimationFrame(raf); raf = 0; face(); }
  function play() {
    if (t >= end) t = 0;
    if (document.documentElement.dataset.motion === 'reduced') { t = end; slider.set(t); show(); say(); return; }
    let last = performance.now(); const pace = end / 9000;
    const frame = (now) => { t = Math.min(end, t + Math.min(100, now - last) * pace); last = now; slider.set(Math.floor(t)); show(); if (t >= end) { stop(); say(); } else raf = requestAnimationFrame(frame); };
    raf = requestAnimationFrame(frame); face();
  }
  const off = onLangChange(() => { face(); show(); }); face(); show();
  const el = h('div', { class: 'x-outfall' }, h('div', { class: 'x-tools' }, btn, slider), plot, out, x.note && h('p', { class: 'x-note' }, L(x.note)));
  return { el, destroy() { cancelAnimationFrame(raf); raf = 0; off(); plot.destroy(); } };
}

function draw(ctx, w, H, p, x, all, m) {
  const X = (v) => v * w; const Y = (v) => v * H; const open = openAt(x, m);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, H); ctx.clip();
  ctx.strokeStyle = fade(p.line, 0.28); ctx.lineWidth = 1; for (let y = p.px(10); y < H; y += p.px(15)) { ctx.beginPath(); for (let a = 0; a <= w; a += p.px(8)) ctx.lineTo(a, y + Math.sin(a / p.px(15) + y) * p.px(1.6)); ctx.stroke(); }
  const o = x.outlets[open]; const r = Math.min(w * 0.34, H * 0.34); const g = ctx.createRadialGradient(X(o.x), Y(o.y), 0, X(o.x), Y(o.y), r); g.addColorStop(0, fade(p.accent, 0.62)); g.addColorStop(0.45, fade(p.accent, 0.24)); g.addColorStop(1, fade(p.accent, 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, w, H);
  ctx.beginPath(); x.land.forEach(([a, b], i) => (i ? ctx.lineTo(X(a), Y(b)) : ctx.moveTo(X(a), Y(b)))); ctx.closePath(); ctx.fillStyle = p.paper; ctx.fill(); ctx.fillStyle = fade(p.ink, 0.08); ctx.fill(); ctx.strokeStyle = fade(p.ink, 0.6); ctx.lineWidth = p.px(1.6); ctx.stroke();
  ctx.strokeStyle = fade(p.line, 0.9); ctx.lineWidth = p.px(3); ctx.beginPath(); x.river.forEach(([a, b], i) => (i ? ctx.lineTo(X(a), Y(b)) : ctx.moveTo(X(a), Y(b)))); ctx.stroke();
  const f = x.plant; const s = p.px(9); ctx.lineWidth = p.px(2.4);
  x.outlets.forEach((q, i) => { const on = i === open; ctx.strokeStyle = on ? p.accent : fade(p.ink, 0.35); ctx.setLineDash(on ? [] : [p.px(3), p.px(5)]); ctx.beginPath(); ctx.moveTo(X(f.x), Y(f.y)); ctx.lineTo(X(q.x), Y(q.y)); ctx.stroke(); ctx.setLineDash([]); ctx.beginPath(); ctx.arc(X(q.x), Y(q.y), p.px(5.5), 0, 7); ctx.fillStyle = on ? p.accent : p.paper; ctx.fill(); ctx.stroke(); });
  ctx.fillStyle = p.ink; ctx.fillRect(X(f.x) - s, Y(f.y) - s * 0.6, s * 2, s * 1.3); ctx.fillRect(X(f.x) + s * 0.3, Y(f.y) - s * 1.7, s * 0.5, s * 1.3);
  const text = (str, a, b, align, weight, color) => { ctx.font = p.type(12.5, weight); ctx.textAlign = align; const lines = wrap(ctx, str, w * 0.3); lines.forEach((l, i) => { const y = b + (i - (lines.length - 1) / 2) * p.px(15); ctx.strokeStyle = p.paper; ctx.lineWidth = p.px(3.5); ctx.strokeText(l, a, y); ctx.fillStyle = color; ctx.fillText(l, a, y); }); };
  const dot = p.px(3.6); const gap = p.px(8.6);
  x.places.forEach((q, i) => {
    const mine = all.filter((c) => c.place === i && c.month <= m); const cols = H < p.px(290) ? 6 : 4;
    mine.forEach((c, k) => { ctx.beginPath(); ctx.arc(X(q.x) - (k % cols) * gap - p.px(4), Y(q.y) + (Math.floor(k / cols) - (Math.ceil(mine.length / cols) - 1) / 2) * gap, dot, 0, 7); ctx.fillStyle = m - c.month < 3 ? p.mark2 : p.mark; ctx.fill(); });
    text(tl(q.label), X(q.x) + p.px(7), Y(q.y), 'left', 600, p.ink);
  });
  text(tl(f.label), X(f.x), Y(f.y) + p.px(17), 'center', 700, p.ink);
  x.outlets.forEach((q, i) => text(tl(q.label), X(q.x) - p.px(11), Y(q.y) - p.px(1), 'right', i === open ? 700 : 500, i === open ? p.accent : p.ink2));
  ctx.restore();
}
