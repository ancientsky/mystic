// A lock of hair as a diary: the root is this month, every centimetre outwards is about a month further back.
import { h, T, announce } from '../../kit/dom.js';
import { Segmented, Slider } from '../../kit/controls.js';
import { onLangChange, fmtNum } from '../../../i18n/index.js';
import { L, C, tc } from '../text.js';
import { Plot, fade, niceMax } from './canvas.js';

/** Mercury in the hair that grew `back` months ago: level while eating, halving every `half` days after the last meal. */
export const mercuryAt = (x, strand, back) => { const since = (strand.stopped ?? -1) - back; return since > 0 ? strand.level * 0.5 ** ((since * 30) / x.half) : strand.level; };

export function Hair(x) {
  let run = 0; let cm = 0; const top = niceMax(Math.max(x.line, ...x.strands.map((s) => s.level)) * 1.08);
  const val = () => mercuryAt(x, x.strands[run], cm); const num = (v) => fmtNum(v < 10 ? Math.round(v * 10) / 10 : Math.round(v), v < 10 ? 1 : 0);
  const line = () => tc(cm ? 'x.hairSays' : 'x.hairNow', { n: cm, v: num(val()), s: tc(val() > x.line ? 'x.hairOver' : 'x.hairUnder', { l: x.line }) });
  const plot = Plot({ class: 'x-hair-plot', label: T(() => tc('x.hairLabel')), paint(ctx, w, H, p) { draw(ctx, w, H, p, x, run, cm, top); } });
  plot.canvas.tabIndex = -1; // the slider is the control
  const out = h('p', { class: 'x-readout' }); const show = () => { out.textContent = line(); plot.redraw(); }; const say = () => announce(line());
  const seg = Segmented({ label: C('x.hairWhose'), class: 'segmented-sm', value: '0', options: x.strands.map((s, i) => ({ value: String(i), label: L(s.label) })), onChange: (v) => { run = Number(v); show(); say(); } });
  const slider = Slider({ label: C('x.hairCm'), value: 0, min: 0, max: x.length, step: 1, format: (v) => tc('x.hairUnit', { n: v }), onInput: (v) => { cm = v; show(); }, onChange: say });
  const off = onLangChange(show); show();
  const el = h('div', { class: 'x-hair' }, h('div', { class: 'x-tools' }, seg, slider), plot, out, x.note && h('p', { class: 'x-note' }, L(x.note)));
  return { el, destroy() { off(); plot.destroy(); seg.destroy?.(); } };
}

function draw(ctx, w, H, p, x, run, cm, top) {
  const l = p.px(40); const right = w - p.px(16); const head = p.px(24); const lock = p.px(34); const b = H - p.px(28) - lock; const s = x.strands[run];
  const X = (c) => l + (c / x.length) * (right - l); const Y = (v) => b - (v / top) * (b - head);
  ctx.font = p.type(12); ctx.lineWidth = 1;
  for (const v of [0, top / 2, top]) { ctx.strokeStyle = fade(p.line, v ? 0.35 : 1); ctx.beginPath(); ctx.moveTo(l, Y(v)); ctx.lineTo(right, Y(v)); ctx.stroke(); ctx.textAlign = 'right'; ctx.fillStyle = p.ink2; ctx.fillText(fmtNum(v), l - p.px(6), Y(v)); }
  ctx.textAlign = 'left'; ctx.fillText(x.unit, p.px(4), p.px(9));
  const path = () => { ctx.beginPath(); for (let c = 0; c <= x.length * 8; c++) ctx.lineTo(X(c / 8), Y(mercuryAt(x, s, c / 8))); };
  path(); ctx.lineTo(X(x.length), b); ctx.lineTo(l, b); ctx.closePath(); ctx.fillStyle = fade(p.mark, 0.2); ctx.fill(); path(); ctx.strokeStyle = p.mark; ctx.lineWidth = p.px(2.6); ctx.stroke();
  ctx.strokeStyle = p.accent; ctx.lineWidth = p.px(1.8); ctx.setLineDash([p.px(6), p.px(5)]); ctx.beginPath(); ctx.moveTo(l, Y(x.line)); ctx.lineTo(right, Y(x.line)); ctx.stroke(); ctx.setLineDash([]);
  ctx.font = p.type(12, 700); ctx.textAlign = 'right'; ctx.strokeStyle = p.paper; ctx.lineWidth = p.px(4); ctx.strokeText(String(x.line), right, Y(x.line) - p.px(10)); ctx.fillStyle = p.accent; ctx.fillText(String(x.line), right, Y(x.line) - p.px(10));
  const y0 = b + p.px(8) + lock / 2; // the lock itself: darker where the hair holds more
  for (let k = 0; k < 9; k++) for (let c = 0; c < x.length * 4; c++) { const at = (q) => y0 + (k - 4) * p.px(2.7) * (1 - 0.35 * (q / x.length)) + Math.sin(q * 0.75 + k * 0.5) * p.px(2); ctx.strokeStyle = fade(p.ink, 0.22 + 0.72 * Math.min(1, mercuryAt(x, s, c / 4) / (x.line * 2))); ctx.lineWidth = p.px(1.7); ctx.beginPath(); ctx.moveTo(X(c / 4), at(c / 4)); ctx.lineTo(X((c + 1.15) / 4), at((c + 1) / 4)); ctx.stroke(); }
  ctx.font = p.type(12); ctx.fillStyle = p.ink2; ctx.textAlign = 'left'; ctx.fillText(tc('x.hairRoot'), l, H - p.px(8)); ctx.textAlign = 'right'; ctx.fillText(tc('x.hairTip', { n: x.length }), right, H - p.px(8));
  ctx.strokeStyle = p.ink; ctx.lineWidth = p.px(1.6); ctx.beginPath(); ctx.moveTo(X(cm), head); ctx.lineTo(X(cm), y0 + lock / 2); ctx.stroke(); ctx.beginPath(); ctx.arc(X(cm), Y(mercuryAt(x, s, cm)), p.px(5.5), 0, 7); ctx.fillStyle = p.ink; ctx.fill(); ctx.strokeStyle = p.paper; ctx.stroke();
}
