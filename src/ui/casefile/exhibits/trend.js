// One measure, day by day, held against a ruler the player picks. The line never changes; only what it is compared with does.
import { h, T, announce } from '../../kit/dom.js';
import { Segmented } from '../../kit/controls.js';
import { fmtNum, tl, onLangChange } from '../../../i18n/index.js';
import { L, C, tc, dateFmt } from '../text.js';
import { Plot, Tip, local, fade } from './canvas.js';

/** Days on which the measure stood above a ruler; a ruler that is only a stamp sees none. */
export const daysOver = (x, ruler) => (ruler.stamp ? [] : x.points.filter((p) => p.value > ruler.value).map((p) => p.day));

export function Trend(x) {
  let k = 0; let hover = -1; let geo = null; const tip = Tip();
  const top = x.points.reduce((a, b) => (b.value > a.value ? b : a)); const last = x.points.at(-1).day;
  const day = (d) => dateFmt({ month: 'short', day: 'numeric' })(x.start, d); const val = (v) => fmtNum(v, 2);
  const plot = Plot({
    class: 'x-trend-plot', label: T(() => tc('x.trendLabel', { v: val(top.value), u: x.unit, d: day(top.day) })),
    paint(ctx, w, H, p) {
      const r = x.rulers[k]; const left = p.px(38); const right = w - p.px(14); const base = H - p.px(28); const y0 = p.px(22);
      const X = (d) => left + (d / last) * (right - left); const Y = (v) => base - (v / x.max) * (base - y0); geo = { X, Y };
      ctx.font = p.type(12.5);
      for (let i = 0; i <= 4; i++) { const v = (x.max / 4) * i; const y = Math.round(Y(v)) + 0.5; ctx.strokeStyle = i ? p.faint : p.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(right, y); ctx.stroke(); ctx.fillStyle = p.ink2; ctx.textAlign = 'right'; ctx.fillText(val(v), left - p.px(7), y); }
      ctx.textAlign = 'left'; ctx.fillText(x.unit, left - p.px(30), p.px(8));
      const every = Math.max(1, Math.ceil(((last + 1) * p.px(58)) / (right - left))); ctx.textAlign = 'center'; for (let d = 0; d <= last; d += every) if (X(d) < right - p.px(14)) ctx.fillText(day(d), X(d), H - p.px(11));
      const path = () => { ctx.beginPath(); x.points.forEach((q, i) => ctx[i ? 'lineTo' : 'moveTo'](X(q.day), Y(q.value))); };
      if (!r.stamp) { // what stands above the ruler
        ctx.save(); ctx.beginPath(); ctx.rect(left, 0, right - left, Y(r.value)); ctx.clip(); path(); ctx.lineTo(X(last), base); ctx.lineTo(X(x.points[0].day), base); ctx.closePath(); ctx.fillStyle = fade(p.mark2, 0.34); ctx.fill(); ctx.restore();
      }
      path(); ctx.strokeStyle = p.mark; ctx.lineWidth = 2; ctx.stroke();
      for (const q of x.points) { const over = !r.stamp && q.value > r.value; ctx.beginPath(); ctx.arc(X(q.day), Y(q.value), p.px(q.known ? 4.6 : 2.6), 0, 7); ctx.fillStyle = q.known ? (over ? p.mark2 : p.mark) : p.paper; ctx.strokeStyle = over ? p.mark2 : p.mark; ctx.lineWidth = 1.4; ctx.fill(); ctx.stroke(); }
      if (r.stamp) {
        const s = tl(r.stamp); ctx.save(); ctx.translate(left + (right - left) * 0.24, y0 + (base - y0) * 0.32); ctx.rotate(-0.13); ctx.font = p.type(26, 800); const sw = ctx.measureText(s).width + p.px(30); const sh = p.px(46);
        ctx.strokeStyle = ctx.fillStyle = p.good; ctx.lineWidth = 3; ctx.strokeRect(-sw / 2, -sh / 2, sw, sh); ctx.textAlign = 'center'; ctx.fillText(s, 0, 1); ctx.restore();
      } else {
        const y = Math.round(Y(r.value)) + 0.5; ctx.strokeStyle = p.accent; ctx.lineWidth = 2; ctx.setLineDash([7, 5]); ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(right, y); ctx.stroke(); ctx.setLineDash([]);
        ctx.font = p.type(13, 700); ctx.fillStyle = p.accent; ctx.textAlign = 'left'; ctx.fillText(tl(r.line), left + p.px(6), y - p.px(13));
      }
      if (hover >= 0) { const q = x.points[hover]; ctx.strokeStyle = p.accent; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X(q.day), Y(q.value), p.px(7.5), 0, 7); ctx.stroke(); }
    },
  });
  plot.el.append(tip.el); const { canvas } = plot;
  const point = (i, say) => {
    if (i === hover) return; hover = i; plot.redraw(); if (i < 0 || !geo) { tip.hide(); return; }
    const q = x.points[i]; const s = `${q.known ? '' : '≈ '}${val(q.value)} ${x.unit}`; tip.show(geo.X(q.day), geo.Y(q.value), [day(q.day), s], plot.el); if (say) announce(`${day(q.day)}: ${s}`);
  };
  for (const e of ['pointermove', 'pointerdown']) canvas.addEventListener(e, (ev) => { if (!geo) return; const px = local(canvas, ev).x; point(x.points.reduce((b, q, i) => (Math.abs(geo.X(q.day) - px) < Math.abs(geo.X(x.points[b].day) - px) ? i : b), 0)); });
  for (const e of ['pointerleave', 'blur']) canvas.addEventListener(e, () => point(-1));
  canvas.addEventListener('keydown', (ev) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[ev.key]; if (!d) return; ev.preventDefault(); ev.stopPropagation(); point(Math.min(x.points.length - 1, Math.max(0, hover < 0 ? 0 : hover + d)), true); });
  const verdict = h('p', { class: 'x-readout' }); const judge = () => { const n = daysOver(x, x.rulers[k]).length; verdict.textContent = n ? tc('x.trendOver', { n: fmtNum(n) }) : tc('x.trendNone'); };
  const seg = Segmented({ label: C('x.trendRuler'), class: 'segmented-sm', value: '0', onChange: (v) => { k = Number(v); point(-1); plot.redraw(); judge(); announce(verdict.textContent); }, options: x.rulers.map((r, i) => ({ value: String(i), label: L(r.label) })) });
  const off = onLangChange(judge); judge();
  const el = h('div', { class: 'x-trend' }, h('div', { class: 'x-tools' }, h('span', { class: 'x-tool-label' }, C('x.trendRuler')), seg), plot, verdict, x.note && h('p', { class: 'x-note' }, L(x.note)));
  return { el, destroy() { off(); plot.destroy(); seg.destroy?.(); } };
}
