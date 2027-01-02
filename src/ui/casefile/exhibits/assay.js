// One substance after another, looked for in two groups of people. A dot that was never tested says so and is not a negative.
import { h, T, announce } from '../../kit/dom.js';
import { onLangChange, tl } from '../../../i18n/index.js';
import { L, tc } from '../text.js';
import { Plot, fade } from './canvas.js';
import { Pick, glide } from './piles.js';

/** State of every dot in a group: 'hit' | 'clear' | 'none'. Spread over the block; the order means nothing. */
export function dotsIn(n, [hits, tested]) {
  const out = new Array(n); let step = 37; while (n % step === 0) step += 2;
  const gcd = (a, b) => (b ? gcd(b, a % b) : a); while (gcd(step, n) !== 1) step += 1;
  for (let i = 0; i < n; i++) out[(i * step + 5) % n] = i < hits ? 'hit' : i < tested ? 'clear' : 'none';
  return out;
}

export function Assay(x) {
  let test = 0; let k = 0; const out = h('p', { class: 'x-readout' });
  const line = () => tc('x.assaySays', { s: tl(x.tests[test].label), r: x.groups.map((g, i) => { const [a, b] = x.tests[test].found[i]; return tc('x.assayPart', { g: tl(g.label), a, b }); }).join(tc('x.assayJoin')) });
  const plot = Plot({ class: 'x-assay-plot', label: T(line), paint(ctx, w, H, p) { draw(ctx, w, H, p, x, test, k); } });
  plot.canvas.tabIndex = -1; // the buttons are the control
  const sweep = glide(1100, (v) => { k = v; plot.redraw(); });
  const show = () => { out.textContent = line(); };
  const pick = Pick({ label: 'x.assayTest', options: x.tests.map((v) => v.label), onPick(i) { test = i; k = 0; show(); sweep.start(); announce(out.textContent); } });
  const key = (kind, word) => h('span', { class: 'x-assay-key' }, h('i', { class: `is-${kind}`, 'aria-hidden': 'true' }), T(`codex.${word}`));
  const off = onLangChange(show); show(); sweep.start();
  const el = h('div', { class: 'x-assay' }, h('div', { class: 'x-tools' }, pick), plot, h('p', { class: 'x-assay-keys' }, key('hit', 'x.assayHit'), key('clear', 'x.assayClear'), key('none', 'x.assayNone')), out, x.note && h('p', { class: 'x-note' }, L(x.note)));
  return { el, destroy() { sweep.stop(); off(); plot.destroy(); } };
}

function draw(ctx, w, H, p, x, test, k) {
  const all = x.groups.reduce((s, g) => s + g.n, 0); const gap = p.px(26); const head = p.px(46); const room = H - head - p.px(4); const W = w - gap * (x.groups.length - 1);
  const wide = x.groups.map((g) => Math.max(W * (g.n / all), W * 0.3)); const scale = W / wide.reduce((s, v) => s + v, 0);
  const fits = (c) => x.groups.every((g, i) => { const cols = Math.floor((wide[i] * scale) / c); return cols > 0 && Math.ceil(g.n / cols) * c <= room; });
  let cell = p.px(30); while (cell > 5 && !fits(cell)) cell -= 0.5;
  let left = 0;
  x.groups.forEach((g, i) => {
    const mine = wide[i] * scale; const cols = Math.floor(mine / cell); const [a, b] = x.tests[test].found[i]; const r = cell * 0.37;
    ctx.textAlign = 'left'; ctx.font = p.type(13, 600); ctx.fillStyle = p.ink; ctx.fillText(tl(g.label), left, p.px(9)); ctx.font = p.type(19, 700); ctx.fillStyle = a ? p.accent : p.ink; ctx.fillText(k < 1 ? '…' : `${a} / ${b}`, left, p.px(30));
    dotsIn(g.n, x.tests[test].found[i]).forEach((s, d) => {
      const cx = left + ((d % cols) + 0.5) * cell; const cy = head + (Math.floor(d / cols) + 0.5) * cell; const read = (cx / w) * 0.85 <= k; // the scanner passes from left to right
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7);
      if (read && s === 'hit') { ctx.fillStyle = p.accent; ctx.fill(); } else if (read && s === 'clear') { ctx.fillStyle = fade(p.ink, 0.1); ctx.fill(); ctx.strokeStyle = fade(p.ink, 0.65); ctx.lineWidth = p.px(1.4); ctx.stroke(); } else { ctx.setLineDash([p.px(2), p.px(3)]); ctx.strokeStyle = fade(p.ink, 0.35); ctx.lineWidth = p.px(1); ctx.stroke(); ctx.setLineDash([]); }
    });
    left += mine + gap;
  });
  if (k > 0 && k < 1) { const at = (k / 0.85) * w; ctx.strokeStyle = fade(p.accent, 0.8); ctx.lineWidth = p.px(2); ctx.beginPath(); ctx.moveTo(at, head - p.px(4)); ctx.lineTo(at, H); ctx.stroke(); }
}
