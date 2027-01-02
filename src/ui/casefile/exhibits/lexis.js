// Year across, age up. Everyone below the slanting line was born after the exposure stopped. Run the years and see who is missing.
import { h, T, announce } from '../../kit/dom.js';
import { Slider } from '../../kit/controls.js';
import { icon } from '../../kit/icons.js';
import { onLangChange } from '../../../i18n/index.js';
import { L, C, tc } from '../text.js';
import { Plot, fade } from './canvas.js';

const noise = (seed) => { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; };
/** The lowest age on record around a year, read between the marks. */
export function floorAt(x, year) {
  const k = x.known; if (year <= k[0].year) return k[0].age; const i = k.findIndex((q) => q.year >= year); if (i < 0) return k.at(-1).age;
  const [a, b] = [k[i - 1], k[i]]; return a.age + ((b.age - a.age) * (year - a.year)) / (b.year - a.year);
}
/** Illustrative patients: fewer each year, none younger than the record and none born after the exposure stopped. */
export function dotsOf(x) {
  const r = noise(19570314); const span = x.to - x.from;
  return Array.from({ length: x.dots }, () => { const u = r(); const year = x.from + span * (u < 0.37 ? (u / 0.37) * 0.095 : u < 0.925 ? 0.095 + ((u - 0.37) / 0.555) ** 1.25 * 0.29 : 0.385 + ((u - 0.925) / 0.075) * 0.615); const low = Math.max(floorAt(x, year), year - x.stop + 1); return { year, age: low + (x.maxAge - 3 - low) * r() ** 1.9 }; }).sort((a, b) => a.year - b.year);
}

export function Lexis(x) {
  const dots = dotsOf(x); let t = x.from; let raf = 0;
  const line = () => { const y = Math.floor(t + 1e-6); return tc(y > x.stop ? 'x.lexSays' : 'x.lexBefore', { y, a: y - x.stop }); };
  const plot = Plot({ class: 'x-lexis-plot', label: T(() => tc('x.lexLabel')), paint(ctx, w, H, p) { draw(ctx, w, H, p, x, dots, t); } });
  plot.canvas.tabIndex = -1; // the slider is the control
  const out = h('p', { class: 'x-readout' }); const show = () => { out.textContent = line(); plot.redraw(); }; const say = () => announce(line());
  const stop = () => { cancelAnimationFrame(raf); raf = 0; face(); };
  const slider = Slider({ label: C('x.lexYear'), value: t, min: x.from, max: x.to, step: 1, format: (v) => String(Math.floor(v + 1e-6)), onInput: (v) => { stop(); t = v; show(); }, onChange: say });
  const word = h('span'); const mark = h('span', { 'aria-hidden': 'true', class: 'x-night-mark' });
  const btn = h('button', { type: 'button', class: 'x-tool-btn', on: { click: () => (raf ? stop() : play()) } }, mark, word);
  function face() { mark.replaceChildren(icon(raf ? 'pause' : 'play')); word.textContent = tc(raf ? 'x.nightPause' : 'x.lexPlay'); }
  function play() {
    if (t >= x.to - 0.01) t = x.from;
    if (document.documentElement.dataset.motion === 'reduced') { t = x.to; slider.set(t); show(); say(); return; }
    let last = performance.now(); const pace = (x.to - x.from) / 9000; // half a century in nine seconds
    const frame = (now) => { t = Math.min(x.to, t + Math.min(100, now - last) * pace); last = now; slider.set(Math.floor(t)); show(); if (t >= x.to) { stop(); say(); } else raf = requestAnimationFrame(frame); };
    raf = requestAnimationFrame(frame); face();
  }
  const off = onLangChange(() => { face(); show(); }); face(); show();
  const el = h('div', { class: 'x-lexis' }, h('div', { class: 'x-tools' }, btn, slider), plot, out, x.note && h('p', { class: 'x-note' }, L(x.note)));
  return { el, destroy() { cancelAnimationFrame(raf); raf = 0; off(); plot.destroy(); } };
}

function draw(ctx, w, H, p, x, dots, t) {
  const l = p.px(34); const b = H - p.px(24); const top = p.px(20); const right = w - p.px(12); const X = (y) => l + ((y - x.from) / (x.to - x.from)) * (right - l); const Y = (a) => b - (a / x.maxAge) * (b - top);
  ctx.font = p.type(12); ctx.lineWidth = 1;
  ctx.textAlign = 'right'; for (let a = 0; a <= x.maxAge; a += 10) { ctx.strokeStyle = fade(p.line, a ? 0.35 : 1); ctx.beginPath(); ctx.moveTo(l, Y(a)); ctx.lineTo(right, Y(a)); ctx.stroke(); if (a % 20 === 0) { ctx.fillStyle = p.ink2; ctx.fillText(String(a), l - p.px(6), Y(a)); } }
  ctx.textAlign = 'center'; for (let y = Math.ceil(x.from / 10) * 10; y <= x.to; y += 10) { ctx.fillStyle = p.ink2; ctx.fillText(String(y), X(y), b + p.px(13)); }
  ctx.textAlign = 'left'; ctx.fillStyle = p.ink2; ctx.fillText(tc('x.lexAge'), p.px(4), p.px(8));
  const end = Math.max(x.stop, t);
  if (end > x.stop) { // born since: the part of the chart that stays empty
    ctx.save(); ctx.beginPath(); ctx.moveTo(X(x.stop), Y(0)); ctx.lineTo(X(end), Y(end - x.stop)); ctx.lineTo(X(end), Y(0)); ctx.closePath(); ctx.fillStyle = fade(p.accent, 0.13); ctx.fill(); ctx.clip();
    ctx.strokeStyle = fade(p.accent, 0.22); ctx.beginPath(); for (let i = -H; i < w; i += p.px(9)) { ctx.moveTo(i, b); ctx.lineTo(i + H, b - H); } ctx.stroke(); ctx.restore();
    ctx.strokeStyle = p.accent; ctx.lineWidth = p.px(2.4); ctx.beginPath(); ctx.moveTo(X(x.stop), Y(0)); ctx.lineTo(X(end), Y(end - x.stop)); ctx.stroke();
  }
  for (const d of dots) if (d.year <= t) { ctx.fillStyle = fade(p.mark, 0.5); ctx.beginPath(); ctx.arc(X(d.year), Y(d.age), p.px(2.8), 0, 7); ctx.fill(); }
  ctx.font = p.type(12.5, 700);
  for (const k of x.known) if (k.year <= t) { const a = X(k.year); const c = Y(k.age); const s = p.px(6.5); ctx.fillStyle = p.ink; ctx.beginPath(); ctx.moveTo(a, c - s); ctx.lineTo(a + s, c); ctx.lineTo(a, c + s); ctx.lineTo(a - s, c); ctx.closePath(); ctx.fill(); ctx.strokeStyle = p.paper; ctx.lineWidth = 1.5; ctx.stroke(); const s2 = String(k.age); ctx.strokeStyle = p.paper; ctx.lineWidth = p.px(4); ctx.strokeText(s2, a + p.px(10), c); ctx.fillText(s2, a + p.px(10), c); }
  const label = tc('x.lexBorn'); ctx.textAlign = 'right'; const lw = ctx.measureText(label).width; const ly = Y(5);
  if (X(t) - lw - p.px(14) > X(x.stop + 6)) { ctx.fillStyle = p.accent; ctx.strokeStyle = p.paper; ctx.lineWidth = p.px(4); ctx.strokeText(label, X(t) - p.px(8), ly); ctx.fillText(label, X(t) - p.px(8), ly); }
  ctx.strokeStyle = p.ink; ctx.lineWidth = p.px(1.5); ctx.beginPath(); ctx.moveTo(X(t), top); ctx.lineTo(X(t), b); ctx.stroke();
}
