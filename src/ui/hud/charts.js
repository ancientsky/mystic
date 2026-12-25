// Canvas plots for the HUD: multi-series lines against an explicit x axis, uncertainty bands, log / linear scale,
// hover read-out. Colours are read from CSS tokens at draw time so the colour-vision-safe palette applies.
import { h, text } from '../kit/dom.js';
import { cssColor } from '../kit/chart.js';
import { setKids } from './util.js';

const finite = (v) => typeof v === 'number' && Number.isFinite(v);
function withAlpha(c, a) { return /^#[0-9a-f]{6}$/i.test(c) ? c + Math.round(a * 255).toString(16).padStart(2, '0') : c; }
function niceMax(v) { if (!(v > 0)) return 1; const p = 10 ** Math.floor(Math.log10(v)); const f = v / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; }

/**
 * Plot({ label, cls }) → { el, draw(spec), destroy() }
 * spec = { series: [{ name, x, y, color, width?, dash?, fill? }], bands: [{ x, lo, hi, color, alpha? }], log?, xMin?, xMax?, yMax?,
 *          fmtX, fmtY, vlines: [{ x, color, label }], empty?: string }
 * Each series carries its own x array (days), so down-sampled history and projections can share one frame.
 */
export function Plot({ label, cls } = {}) {
  const canvas = h('canvas', { class: 'plot-canvas', role: 'img', 'aria-label': label });
  const tip = h('div', { class: 'plot-tip', hidden: true });
  const el = h('div', { class: ['plot', cls] }, canvas, tip);
  let spec = null; let geo = null; let w = 0; let hgt = 0; let ctx = null;

  function fit() {
    const cw = el.clientWidth; const ch = el.clientHeight;
    if (!cw || !ch) return false;
    const dpr = Math.min(2.5, globalThis.devicePixelRatio || 1);
    if (cw !== w || ch !== hgt || canvas.width !== Math.round(cw * dpr)) { w = cw; hgt = ch; canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr); }
    ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, hgt);
    return true;
  }

  // Painting is coalesced into the next frame: reading the box size here would force a synchronous layout on every
  // day tick (measured at ~5 ms), while inside rAF the layout is the one the frame needs anyway.
  let raf = 0;
  function draw(next) {
    if (next) spec = next;
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; paint(); });
  }

  function paint() {
    if (!spec || !fit()) return;
    const s = spec; const ink3 = cssColor('--ink-3'); const grid = cssColor('--chart-grid');
    const font = `${Math.max(9, Math.round(parseFloat(getComputedStyle(el).fontSize) * 0.72))}px ${getComputedStyle(el).fontFamily}`;
    const padL = 4; const padR = 4; const padT = 6; const padB = 15;
    let xMin = s.xMin; let xMax = s.xMax; let yMax = 0;
    for (const se of s.series) for (let i = 0; i < se.x.length; i++) {
      if (!finite(se.y[i])) continue;
      if (xMin === undefined || se.x[i] < xMin) xMin = se.x[i];
      if (xMax === undefined || se.x[i] > xMax) xMax = se.x[i];
      if (se.y[i] > yMax) yMax = se.y[i];
    }
    for (const b of s.bands || []) for (let i = 0; i < b.x.length; i++) { if (finite(b.hi[i]) && b.hi[i] > yMax) yMax = Math.min(b.hi[i], Math.max(yMax, 1) * 6); if (s.xMax === undefined && b.x[i] > xMax) xMax = b.x[i]; }
    if (xMin === undefined || !(xMax > xMin)) { xMin = xMin ?? 0; xMax = xMin + 1; }
    yMax = s.yMax ?? niceMax(yMax * 1.08);
    const log = !!s.log; const lmax = Math.log10(1 + yMax);
    const X = (x) => padL + ((x - xMin) / (xMax - xMin)) * (w - padL - padR);
    const Y = (y) => { const v = Math.max(0, y); const k = log ? Math.log10(1 + v) / (lmax || 1) : v / (yMax || 1); return hgt - padB - Math.min(1, k) * (hgt - padT - padB); };
    geo = { X, xMin, xMax };
    ctx.font = font; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineCap = 'round';

    // grid + y labels (inside the frame, right-aligned, so the plot keeps its full width)
    const ticks = log ? [yMax, Math.sqrt(1 + yMax) - 1] : [yMax, yMax / 2];
    ctx.strokeStyle = grid; ctx.fillStyle = ink3; ctx.lineWidth = 1; ctx.textAlign = 'left';
    for (const tv of ticks) { const y = Math.round(Y(tv)) + 0.5; ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke(); ctx.fillText(s.fmtY ? s.fmtY(tv) : String(Math.round(tv)), padL + 2, y + (y < 14 ? 7 : -7)); }
    ctx.beginPath(); ctx.moveTo(padL, hgt - padB + 0.5); ctx.lineTo(w - padR, hgt - padB + 0.5); ctx.strokeStyle = cssColor('--line'); ctx.stroke();

    for (const b of s.bands || []) {
      if (b.x.length < 2) continue;
      ctx.beginPath();
      for (let i = 0; i < b.x.length; i++) ctx[i ? 'lineTo' : 'moveTo'](X(b.x[i]), Y(b.hi[i]));
      for (let i = b.x.length - 1; i >= 0; i--) ctx.lineTo(X(b.x[i]), Y(b.lo[i]));
      ctx.closePath(); ctx.fillStyle = withAlpha(cssColor(b.color), b.alpha ?? 0.16); ctx.fill();
    }
    for (const v of s.vlines || []) {
      if (v.x < xMin || v.x > xMax) continue;
      const x = Math.round(X(v.x)) + 0.5; ctx.save(); ctx.setLineDash([2, 3]); ctx.strokeStyle = withAlpha(cssColor(v.color || '--ink-3'), 0.7);
      ctx.beginPath(); ctx.moveTo(x, padT); ctx.lineTo(x, hgt - padB); ctx.stroke(); ctx.restore();
      if (v.label) { ctx.fillStyle = cssColor(v.color || '--ink-3'); ctx.textAlign = x > w - 60 ? 'right' : 'left'; ctx.fillText(text(v.label), x + (x > w - 60 ? -4 : 4), padT + 5); }
    }
    for (const se of s.series) {
      const col = cssColor(se.color); let started = false; let x0 = 0; let xl = 0;
      ctx.beginPath();
      for (let i = 0; i < se.x.length; i++) {
        if (!finite(se.y[i])) { started = false; continue; }
        const px = X(se.x[i]); const py = Y(se.y[i]);
        if (!started) { ctx.moveTo(px, py); if (x0 === 0) x0 = px; started = true; } else ctx.lineTo(px, py);
        xl = px;
      }
      ctx.save(); if (se.dash) ctx.setLineDash(se.dash); ctx.strokeStyle = col; ctx.lineWidth = se.width ?? 1.6; ctx.stroke(); ctx.restore();
      if (se.fill && xl > x0) {
        ctx.lineTo(xl, hgt - padB); ctx.lineTo(x0, hgt - padB); ctx.closePath();
        const gr = ctx.createLinearGradient(0, padT, 0, hgt - padB); gr.addColorStop(0, withAlpha(col, se.fill)); gr.addColorStop(1, withAlpha(col, 0));
        ctx.fillStyle = gr; ctx.fill();
      }
    }
    // x labels: first and last
    ctx.fillStyle = ink3; ctx.textBaseline = 'alphabetic';
    if (s.fmtX) { ctx.textAlign = 'left'; ctx.fillText(s.fmtX(xMin), padL, hgt - 2); ctx.textAlign = 'right'; ctx.fillText(s.fmtX(xMax), w - padR, hgt - 2); }
    if (s.empty && !s.series.some((se) => se.y.some((v) => v > 0))) { ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text(s.empty), w / 2, (hgt - padB) / 2 + padT / 2); }
  }

  function onMove(ev) {
    if (!spec || !geo) return;
    const r = canvas.getBoundingClientRect(); const px = ev.clientX - r.left;
    const x = geo.xMin + ((px - 4) / Math.max(1, r.width - 8)) * (geo.xMax - geo.xMin);
    const rows = [];
    for (const se of spec.series) {
      if (!se.name) continue;
      let best = -1; let bd = Infinity;
      for (let i = 0; i < se.x.length; i++) { const d = Math.abs(se.x[i] - x); if (d < bd && finite(se.y[i])) { bd = d; best = i; } }
      if (best >= 0 && bd <= (geo.xMax - geo.xMin) * 0.06 + 1) rows.push([se, best]);
    }
    if (!rows.length) { tip.hidden = true; return; }
    const [se0, i0] = rows[0];
    setKids(tip, h('div', { class: 'plot-tip-head' }, spec.fmtX ? spec.fmtX(se0.x[i0]) : String(se0.x[i0])),
      ...rows.map(([se, i]) => h('div', { class: 'plot-tip-row' }, h('span', null, text(se.name)), h('b', { class: 'num' }, spec.fmtY ? spec.fmtY(se.y[i]) : String(se.y[i])))));
    tip.hidden = false;
    const left = Math.min(Math.max(0, px + 10), Math.max(0, r.width - tip.offsetWidth));
    tip.style.transform = `translate(${Math.round(left)}px, 2px)`;
  }
  const onLeave = () => { tip.hidden = true; };
  canvas.addEventListener('pointermove', onMove); canvas.addEventListener('pointerleave', onLeave);
  return { el, draw, redraw: () => draw(), destroy() { if (raf) cancelAnimationFrame(raf); raf = 0; canvas.removeEventListener('pointermove', onMove); canvas.removeEventListener('pointerleave', onLeave); spec = null; } };
}

/** Tiny single-series sparkline. draw(values, color) */
export function Spark({ label, cls } = {}) {
  const canvas = h('canvas', { class: ['spark', cls], role: 'img', 'aria-label': label });
  let last = null; let lastColor = '--chart-1';
  let raf = 0;
  function draw(values = last, color = lastColor) {
    last = values; lastColor = color;
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; paint(last, lastColor); });
  }
  function paint(values, color) {
    const w = canvas.clientWidth; const hgt = canvas.clientHeight; if (!w || !hgt) return;
    const dpr = Math.min(2.5, globalThis.devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(hgt * dpr); }
    const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, hgt);
    if (!values || values.length < 2) return;
    let max = 0; for (const v of values) if (v > max) max = v;
    if (!(max > 0)) max = 1;
    const col = cssColor(color); const n = values.length;
    ctx.beginPath();
    for (let i = 0; i < n; i++) { const x = 1 + (i / (n - 1)) * (w - 2); const y = hgt - 2 - (Math.max(0, values[i]) / max) * (hgt - 4); ctx[i ? 'lineTo' : 'moveTo'](x, y); }
    ctx.strokeStyle = col; ctx.lineWidth = 1.4; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.lineTo(w - 1, hgt - 1); ctx.lineTo(1, hgt - 1); ctx.closePath();
    const gr = ctx.createLinearGradient(0, 0, 0, hgt); gr.addColorStop(0, withAlpha(col, 0.28)); gr.addColorStop(1, withAlpha(col, 0)); ctx.fillStyle = gr; ctx.fill();
  }
  return { el: canvas, draw, destroy() { if (raf) cancelAnimationFrame(raf); raf = 0; last = null; } };
}

/**
 * Projection fan from a growth estimate: daily growth rates (est / lo / hi) applied to today's level.
 * Returns { x, est, lo, hi } for `horizon` days ahead (every `step` days).
 */
export function projection({ day, level, g, horizon = 28, step = 4 }) {
  const out = { x: [], est: [], lo: [], hi: [] };
  if (!(level > 0) || !g) return out;
  const a = Math.min(g.lo, g.hi); const b = Math.max(g.lo, g.hi);
  for (let d = 0; d <= horizon; d += step) {
    out.x.push(day + d); out.est.push(level * Math.exp(g.est * d)); out.lo.push(level * Math.exp(a * d)); out.hi.push(level * Math.exp(b * d));
  }
  return out;
}
/** Daily exponential growth rates { est, lo, hi } from the view's doubling time or R estimate (null when unknown). */
export function growthRates(view) {
  const g = view.global; const cap = (x) => Math.max(-0.12, Math.min(0.2, x));
  if (g.doubling && g.doubling.est) { const f = (td) => cap(Math.LN2 / td); return { est: f(g.doubling.est), lo: f(g.doubling.lo), hi: f(g.doubling.hi) }; }
  if (g.rt) { const serial = view.pathogen?.serial?.est || 6; const f = (r) => cap(Math.log(Math.max(0.05, r)) / serial); return { est: f(g.rt.est), lo: f(g.rt.lo), hi: f(g.rt.hi) }; }
  return null;
}
