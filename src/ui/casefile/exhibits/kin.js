// One family, three ways of looking: the tree as it was written down, the ties that are blood, and who came to say goodbye.
import { h, T, announce } from '../../kit/dom.js';
import { Segmented } from '../../kit/controls.js';
import { onLangChange, tl } from '../../../i18n/index.js';
import { L, C, tc } from '../text.js';
import { Plot, fade } from './canvas.js';

const LENSES = ['tree', 'blood', 'farewell'];
/** What the sheet can count. The source is the first patient and is left out of every figure. */
export function kinCounts(x) {
  const p = x.people.filter((q) => !q.source); const ill = p.filter((q) => q.ill); const came = p.filter((q) => q.came); const away = p.filter((q) => !q.came);
  return { ill: ill.length, unrelated: ill.filter((q) => q.kin).length, came: came.length, cameIll: came.filter((q) => q.ill).length, away: away.length, awayIll: away.filter((q) => q.ill).length };
}

export function Kin(x) {
  let lens = 'tree'; const n = kinCounts(x);
  const line = () => tc(`x.kin.${lens}Says`, n);
  const plot = Plot({ class: 'x-kin-plot', label: T(() => `${tc('x.kinLabel')} ${line()}`), paint(ctx, w, H, p) { draw(ctx, w, H, p, x, lens); } });
  plot.canvas.tabIndex = -1; // the three lenses are the control
  const out = h('p', { class: 'x-readout' }); const key = h('span', { class: 'x-kin-came', hidden: true }, h('i', { class: 'x-key x-key-came' }), C('x.kinCame'));
  const show = () => { out.textContent = line(); key.hidden = lens !== 'farewell'; plot.redraw(); };
  const seg = Segmented({ label: C('x.kinLens'), class: 'segmented-sm', value: lens, options: LENSES.map((v) => ({ value: v, label: C(`x.kin.${v}`) })), onChange: (v) => { lens = v; show(); plot.canvas.setAttribute('aria-label', `${tc('x.kinLabel')} ${line()}`); announce(line()); } });
  const off = onLangChange(show); show();
  const el = h('div', { class: 'x-kin' }, h('div', { class: 'x-tools' }, seg, h('div', { class: 'x-legend' }, h('span', null, h('i', { class: 'x-key x-key-ill' }), C('x.kinIll')), key)), plot, out, x.note && h('p', { class: 'x-note' }, L(x.note)));
  return { el, destroy() { off(); plot.destroy(); seg.destroy?.(); } };
}

/** Break a name to the width it has: at spaces where there are any, otherwise between characters. */
function wrap(ctx, text, max) {
  const spaced = /^[\x20-\u024f\u2019]+$/.test(text); const out = [];
  for (const part of spaced ? text.split(' ') : [...text]) { const last = out.at(-1); const next = last === undefined ? part : `${last}${spaced ? ' ' : ''}${part}`; if (last !== undefined && ctx.measureText(next).width <= max) out[out.length - 1] = next; else out.push(part); }
  return out;
}
function draw(ctx, w, H, p, x, lens) {
  const cols = Math.max(...x.people.map((q) => q.x)) + 1; const step = w / cols; const lh = p.px(14); const r = Math.min(step * 0.27, H * 0.065, p.px(15));
  const top = r * 1.9; const row = (H - top - r - lh * 2.4) / 2; const at = Object.fromEntries(x.people.map((q) => [q.id, { ...q, cx: (q.x + 0.5) * step, cy: top + q.gen * row }]));
  const mate = (id) => x.couples.find((c) => c.includes(id)); const foot = r + p.px(6) + lh * 2;
  const stroke = (pts, blood) => { const weak = lens === 'farewell' || (lens === 'blood' && !blood); ctx.strokeStyle = fade(p.ink, weak ? 0.34 : 0.85); ctx.lineWidth = p.px(lens === 'blood' && blood ? 2.4 : 1.5); ctx.setLineDash(lens === 'blood' && !blood ? [p.px(4), p.px(5)] : []); ctx.beginPath(); pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.stroke(); ctx.setLineDash([]); };
  for (const [a, b] of x.couples) stroke([[at[a].cx, at[a].cy], [at[b].cx, at[b].cy]], false);
  for (const [a, b] of x.children) {
    const from = at[a]; const to = at[b]; const c = mate(a); const sx = c ? (at[c[0]].cx + at[c[1]].cx) / 2 : from.cx; const bus = to.cy - r - p.px(12);
    stroke([[sx, c ? from.cy : from.cy + Math.min(foot, row - r - p.px(16))], [sx, bus], [to.cx, bus], [to.cx, to.cy - r]], !to.kin);
  }
  ctx.textAlign = 'center';
  for (const q of Object.values(at)) {
    const weak = lens === 'blood' && q.kin; const a = weak ? 0.42 : 1;
    const shape = (s) => { ctx.beginPath(); if (q.sex === 'f') ctx.arc(q.cx, q.cy, s, 0, 7); else ctx.rect(q.cx - s * 0.9, q.cy - s * 0.9, s * 1.8, s * 1.8); };
    shape(r); ctx.fillStyle = p.paper; ctx.fill(); if (q.ill) { ctx.fillStyle = fade(p.mark, a); ctx.fill(); }
    ctx.strokeStyle = fade(q.ill ? p.mark : p.ink, a); ctx.lineWidth = p.px(1.8); if (weak) ctx.setLineDash([p.px(3), p.px(3)]); ctx.stroke(); ctx.setLineDash([]);
    if (lens === 'farewell' && q.came) { shape(r + p.px(5)); ctx.strokeStyle = p.accent; ctx.lineWidth = p.px(2.6); ctx.stroke(); }
    ctx.font = p.type(12.5, 600); ctx.fillStyle = fade(p.ink, weak ? 0.75 : 1);
    wrap(ctx, tl(q.label), step - p.px(5)).slice(0, 2).forEach((s, i) => { const y = q.cy + r + p.px(13) + i * lh; const tw = ctx.measureText(s).width; ctx.save(); ctx.fillStyle = p.paper; ctx.fillRect(q.cx - tw / 2 - 1, y - lh / 2, tw + 2, lh); ctx.restore(); ctx.fillText(s, q.cx, y); });
  }
}
