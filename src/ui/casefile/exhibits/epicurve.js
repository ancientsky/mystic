// Epidemic curve: unit boxes for small outbreaks (one square = one case), bars for large ones; hover, notes, textbook overlays.
import { h, T, announce } from '../../kit/dom.js';
import { Segmented } from '../../kit/controls.js';
import { fmtNum, tl } from '../../../i18n/index.js';
import { L, C, tc, dateFmt } from '../text.js';
import { Plot, Tip, local, fade, niceMax } from './canvas.js';

/** Textbook shapes scaled to the observed total. Not fits: they only need the first case, the peak and the length. */
export function referenceShape(kind, counts) {
  const n = counts.length; const total = counts.reduce((a, b) => a + b, 0); const first = Math.max(0, counts.findIndex((c) => c > 0));
  const peak = counts.indexOf(Math.max(...counts)); let y;
  if (kind === 'point') {
    // One exposure: log-normal incubation, steep rise and a longer tail.
    const mode = Math.max(1, peak - first + 1); const s = 0.5; const mu = Math.log(mode) + s * s;
    y = counts.map((_, i) => { const x = i - first + 1; return x <= 0 ? 0 : Math.exp(-((Math.log(x) - mu) ** 2) / (2 * s * s)) / x; });
  } else {
    // Person to person: generations one serial interval apart, each larger than the last until the peak.
    const gens = Math.max(2, Math.min(4, Math.round((peak - first) / 3) + 1)); const gap = Math.max(1.4, (Math.max(peak, first + 3) - first) / (gens - 1)); const w = gap * 0.24;
    y = counts.map((_, i) => { let v = 0; for (let g = 0; g <= gens; g++) { const size = g < gens ? 2.1 ** g : 2.1 ** (gens - 1) * 0.5; v += size * Math.exp(-((i - first - g * gap) ** 2) / (2 * w * w)); } return v; });
  }
  const sum = y.reduce((a, b) => a + b, 0) || 1;
  return y.map((v) => (v / sum) * total).slice(0, n);
}

export function EpiCurve(x) {
  const n = x.counts.length; const total = x.counts.reduce((a, b) => a + b, 0); const top = Math.max(...x.counts); const step = x.unit === 'week' ? 7 : 1;
  const notes = (x.annotations ?? []).slice().sort((a, b) => a.at - b.at); const boxes = top <= 24;
  let overlay = 'none'; let hover = -1; let geo = null;
  const dayName = (i) => { const d = dateFmt({ month: 'short', day: 'numeric' })(x.start, i * step); return x.unit === 'week' ? tc('x.weekOf', { d }) : d; };
  const tip = Tip();

  const plot = Plot({
    class: 'x-epi-plot', label: T(() => tc('x.epiLabel', { n: fmtNum(total), d: dayName(x.counts.indexOf(top)), m: fmtNum(top) })),
    paint(ctx, w, H, p) {
      const shape = overlay === 'none' ? null : referenceShape(overlay, x.counts);
      const max = niceMax(Math.max(top, ...(shape ?? [0]))); const flagH = notes.length ? p.px(26) : p.px(8);
      ctx.font = p.type(12.5);
      const left = Math.max(p.px(30), ctx.measureText(fmtNum(max)).width + p.px(16)); const right = w - p.px(10); const base = H - p.px(46); const y0 = flagH + p.px(8);
      const bw = (right - left) / n; const sy = (base - y0) / max; geo = { left, bw, base, y0, sy };
      const gap = bw > 14 ? 2 : bw > 5 ? 1 : 0;
      // grid and y labels
      const lead = max / 10 ** Math.floor(Math.log10(max)); const ticks = max <= 5 ? max : { 1: 5, 1.5: 3, 2.5: 5, 3: 3, 5: 5, 6: 3 }[lead] ?? 4;
      for (let i = 0; i <= ticks; i++) {
        const v = (max / ticks) * i; if (max < 20 && !Number.isInteger(v)) continue; const y = Math.round(base - v * sy) + 0.5;
        ctx.strokeStyle = i ? p.faint : p.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(right, y); ctx.stroke();
        ctx.fillStyle = p.ink2; ctx.textAlign = 'right'; ctx.fillText(fmtNum(v), left - p.px(8), y);
      }
      // cases
      const noted = new Set(notes.map((a) => a.at));
      x.counts.forEach((c, i) => {
        const bx = left + i * bw + gap / 2; const width = Math.max(1, bw - gap); if (!c) return;
        ctx.fillStyle = i === hover ? p.accent : noted.has(i) ? p.mark : fade(p.mark, 0.78);
        if (boxes) for (let k = 0; k < c; k++) { const hgt = sy; ctx.fillRect(bx, base - (k + 1) * hgt + (hgt > 6 ? 1 : 0.5), width, Math.max(1, hgt - (hgt > 6 ? 2 : 0.8))); } else {
          const y = base - c * sy; const r = Math.min(4, width / 2, c * sy); ctx.beginPath(); ctx.roundRect(bx, y, width, c * sy, [r, r, 0, 0]); ctx.fill();
        }
      });
      // textbook overlay
      if (shape) {
        ctx.strokeStyle = p.accent; ctx.lineWidth = 2; ctx.setLineDash([7, 5]); ctx.beginPath();
        const pts = shape.map((v, i) => [left + (i + 0.5) * bw, base - v * sy]);
        ctx.moveTo(left, base); pts.forEach(([a, b], i) => { const [pa, pb] = pts[i - 1] ?? [left, base]; ctx.bezierCurveTo((pa + a) / 2, pb, (pa + a) / 2, b, a, b); }); ctx.lineTo(right, base); ctx.stroke();
        ctx.setLineDash([]);
      }
      // numbered flags; the legend below carries the words
      ctx.textAlign = 'center'; let lastX = -99; let row = 0;
      notes.forEach((a, i) => {
        const cx = left + (a.at + 0.5) * bw; row = cx - lastX < p.px(22) ? row + 1 : 0; lastX = cx; const fx = Math.min(right - p.px(9), cx + row * p.px(21)); const fy = p.px(13);
        ctx.strokeStyle = fade(p.ink, 0.45); ctx.lineWidth = 1; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(fx, fy + p.px(10)); ctx.lineTo(cx, fy + p.px(18)); ctx.lineTo(cx, base - x.counts[a.at] * sy - 3); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = p.ink; ctx.beginPath(); ctx.arc(fx, fy, p.px(9.5), 0, 7); ctx.fill(); ctx.fillStyle = p.paper; ctx.font = p.type(12, 700); ctx.fillText(String(i + 1), fx, fy + 0.5);
      });
      // x labels
      ctx.font = p.type(12.5); ctx.fillStyle = p.ink2; const f = dateFmt({ month: 'numeric', day: 'numeric' }); const wide = ctx.measureText('12/30').width + p.px(14); const every = Math.max(1, Math.ceil(wide / bw));
      for (let i = 0; i < n; i += every) { const cx = left + (i + 0.5) * bw; ctx.fillText(f(x.start, i * step), Math.min(cx, right - wide / 2 + 6), base + p.px(15)); ctx.strokeStyle = p.line; ctx.beginPath(); ctx.moveTo(cx, base); ctx.lineTo(cx, base + 4); ctx.stroke(); }
      ctx.textAlign = 'left'; ctx.fillText(`${tc('x.cases')} · ${dateFmt({ year: 'numeric' })(x.start, 0)}`, left, base + p.px(35));
      ctx.textAlign = 'right'; ctx.fillText(`n = ${fmtNum(total)}`, right, base + p.px(35));
      // baseline
      ctx.strokeStyle = p.ink; ctx.lineWidth = 1.25; ctx.beginPath(); ctx.moveTo(left, base + 0.5); ctx.lineTo(right, base + 0.5); ctx.stroke();
    },
  });
  plot.el.append(tip.el);
  const point = (i, say) => {
    if (i === hover) return; hover = i; plot.redraw();
    if (i < 0 || !geo) { tip.hide(); return; }
    const note = notes.find((a) => a.at === i); const line = tc('x.caseN', { n: fmtNum(x.counts[i]) });
    tip.show(geo.left + (i + 0.5) * geo.bw, geo.base - x.counts[i] * geo.sy, [`${dayName(i)} · ${line}`, note && tl(note.label)], plot.el);
    if (say) announce(`${dayName(i)}, ${line}${note ? `, ${tl(note.label)}` : ''}`);
  };
  const { canvas } = plot;
  canvas.addEventListener('pointermove', (ev) => { if (!geo) return; const { x: px } = local(canvas, ev); const i = Math.floor((px - geo.left) / geo.bw); point(i >= 0 && i < n ? i : -1); });
  canvas.addEventListener('pointerleave', () => point(-1)); canvas.addEventListener('blur', () => point(-1));
  canvas.addEventListener('keydown', (ev) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[ev.key]; if (!d) return;
    ev.preventDefault(); ev.stopPropagation(); point(Math.min(n - 1, Math.max(0, hover < 0 ? 0 : hover + d)), true);
  });
  const caveat = h('p', { class: 'x-note', hidden: true }, C('x.overlayNote'));
  const seg = Segmented({ label: C('x.overlay'), class: 'segmented-sm', value: 'none', onChange: (v) => { overlay = v; caveat.hidden = v === 'none'; plot.redraw(); }, options: ['none', 'point', 'prop'].map((v) => ({ value: v, label: C(`x.overlay.${v}`) })) });
  const el = h('div', { class: 'x-epi' }, h('div', { class: 'x-tools' }, h('span', { class: 'x-tool-label' }, C('x.overlay')), seg), plot,
    notes.length > 0 && h('ol', { class: 'x-notes' }, notes.map((a, i) => h('li', null, h('b', { 'aria-hidden': 'true' }, String(i + 1)), h('span', null, T(() => dateFmt({ month: 'short', day: 'numeric' })(x.start, a.at * step)), ' · ', L(a.label))))), caveat);
  return { el, destroy() { plot.destroy(); seg.destroy?.(); } };
}
