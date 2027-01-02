// Chromatogram: one strip per run on a shared time axis. At true scale only the main peak shows; magnified, the traces beside it do.
import { h, T, announce } from '../../kit/dom.js';
import { Segmented } from '../../kit/controls.js';
import { fmtNum, tl } from '../../../i18n/index.js';
import { L, C, tc } from '../text.js';
import { Plot, Tip, local, fade } from './canvas.js';

const WIDTH = 0.0065;
/** Signal at position t (0..1) in percent of the product: every peak is a narrow bell. */
export function signalAt(run, peaks, main, t) {
  let v = 100 * Math.exp(-(((t - main) / (WIDTH * 1.6)) ** 2));
  for (const p of peaks) v += (run.pct[p.id] ?? 0) * Math.exp(-(((t - p.at) / WIDTH) ** 2));
  return v;
}

export function Trace(x) {
  let zoom = 1; let hover = -1; let geo = null; const tip = Tip();
  const pct = (v) => `${fmtNum(v, 4)}%`;
  const line = (i) => x.runs.map((r) => `${tl(r.label)}: ${pct(r.pct[x.peaks[i].id] ?? 0)}`);
  const plot = Plot({
    class: 'x-trace-plot', label: T(() => tc('x.traceLabel', { n: fmtNum(x.peaks.length), m: fmtNum(x.zoom) })),
    paint(ctx, w, H, p) {
      const left = p.px(10); const right = w - p.px(10); const foot = p.px(24); const each = (H - foot) / x.runs.length; const at = (t) => left + t * (right - left);
      geo = { at, left, right, each };
      if (hover >= 0) { ctx.strokeStyle = fade(p.accent, 0.5); ctx.lineWidth = 1; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(at(x.peaks[hover].at), 0); ctx.lineTo(at(x.peaks[hover].at), H - foot); ctx.stroke(); ctx.setLineDash([]); }
      x.runs.forEach((run, k) => {
        const base = Math.round(each * (k + 1)) - p.px(6) + 0.5; const top = each * k + Math.min(p.px(46), each * 0.42); const tall = base - top; const y = (v) => base - Math.min(1.12, (v / 100) * zoom) * tall;
        ctx.strokeStyle = p.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(left, base); ctx.lineTo(right, base); ctx.stroke();
        ctx.strokeStyle = k ? p.mark2 : p.mark; ctx.lineWidth = 1.75; ctx.beginPath();
        const steps = Math.max(300, Math.round((right - left) * 2));
        for (let i = 0; i <= steps; i++) { const t = i / steps; ctx[i ? 'lineTo' : 'moveTo'](at(t), y(signalAt(run, x.peaks, x.main, t))); }
        ctx.stroke();
        ctx.textAlign = 'left'; ctx.font = p.type(13, 600); ctx.fillStyle = k ? p.mark2 : p.mark; ctx.fillText(tl(run.label), left, each * k + p.px(12));
        ctx.textAlign = 'center'; ctx.font = p.type(12.5, 700);
        if (zoom > 1) x.peaks.forEach((q, i) => { ctx.fillStyle = i === hover ? p.accent : p.ink; ctx.fillText(String(i + 1), at(q.at), y(run.pct[q.id] ?? 0) - p.px(10)); });
      });
      ctx.textAlign = 'right'; ctx.font = p.type(12); ctx.fillStyle = p.ink2; ctx.fillText(`${tc('x.traceTime')} →`, right, H - p.px(10));
    },
  });
  plot.el.append(tip.el);
  const point = (i, say) => {
    if (zoom === 1) i = -1;
    if (i === hover) return; hover = i; plot.redraw();
    if (i < 0 || !geo) { tip.hide(); return; }
    const name = tc('x.peakN', { n: fmtNum(i + 1) }); // one line along the top edge, upper run first, so that neither strip is hidden while the two are compared
    tip.show(geo.at(x.peaks[i].at), -14, [`${name}: ${x.runs.map((r) => pct(r.pct[x.peaks[i].id] ?? 0)).join(' → ')}`], plot.el); if (say) announce([name, ...line(i)].join(', '));
  };
  const near = (ev) => { if (!geo) return -1; const px = local(canvas, ev).x; let best = -1; let d = 24; x.peaks.forEach((q, i) => { const e = Math.abs(geo.at(q.at) - px); if (e < d) { d = e; best = i; } }); return best; };
  const { canvas } = plot;
  for (const k of ['pointermove', 'pointerdown']) canvas.addEventListener(k, (ev) => point(near(ev)));
  canvas.addEventListener('pointerleave', () => point(-1)); canvas.addEventListener('blur', () => point(-1));
  canvas.addEventListener('keydown', (ev) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[ev.key]; if (!d || zoom === 1) return;
    ev.preventDefault(); ev.stopPropagation(); point(Math.min(x.peaks.length - 1, Math.max(0, hover < 0 ? 0 : hover + d)), true);
  });
  const seg = Segmented({ label: C('x.zoom'), class: 'segmented-sm', value: '1', onChange: (v) => { point(-1); zoom = Number(v); plot.redraw(); }, options: [1, x.zoom].map((v) => ({ value: String(v), label: T(() => `×${fmtNum(v)}`) })) });
  const el = h('div', { class: 'x-trace' }, h('div', { class: 'x-tools' }, h('span', { class: 'x-tool-label' }, C('x.zoom')), seg), plot, x.note && h('p', { class: 'x-note' }, L(x.note)));
  return { el, destroy() { plot.destroy(); seg.destroy?.(); } };
}
