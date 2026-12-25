// Canvas line charts: hi-DPI, multi-series, uncertainty bands, log/linear, crosshair readout (pointer and keyboard).
import { h, T, text, announce } from './dom.js';
import { fmtCompact, fmtNum, onLangChange } from '../../i18n/index.js';
import { Segmented } from './controls.js';

const token = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
/** Resolve 'var(--x)' or '--x' or a literal colour for canvas use. */
export const cssColor = (c) => { const m = /^(?:var\()?(--[\w-]+)\)?$/.exec(c ?? ''); return m ? token(m[1]) || '#4fd8ff' : c; };
const CHART_COLORS = ['--chart-1', '--chart-2', '--chart-3', '--chart-4', '--chart-5'];
const alpha = (hex, a) => (/^#[0-9a-f]{6}$/i.test(hex) ? hex + Math.round(a * 255).toString(16).padStart(2, '0') : hex);

function fitCanvas(canvas, w, hgt) {
  const dpr = Math.min(3, globalThis.devicePixelRatio || 1);
  canvas.width = Math.max(1, Math.round(w * dpr)); canvas.height = Math.max(1, Math.round(hgt * dpr));
  const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, hgt);
  return ctx;
}
function niceTicks(lo, hi, n) {
  const span = hi - lo || 1; const raw = span / n; const p = 10 ** Math.floor(Math.log10(raw)); const f = raw / p;
  const step = (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p; const out = [];
  for (let v = Math.ceil(lo / step - 1e-9) * step; v <= hi + step * 1e-6; v += step) out.push(Math.abs(v) < step * 1e-9 ? 0 : v);
  return out;
}
const finite = (v) => typeof v === 'number' && Number.isFinite(v);

/**
 * LineChart({ series, label, height?, x0?, formatX?, formatY?, scale?: 'linear'|'log', scaleToggle?, yMin?, yMax?, markers?, legend? })
 * series: [{ id, label, data: (number|null)[], color?: '--chart-1'|'#hex', band?: { lo: number[], hi: number[] }, area?, dash? }]
 * markers: [{ x, label?, color? }] — vertical event lines. x values are x0 + index.
 * → { el, update({ series?, markers?, x0? }), setScale(s), destroy() }
 */
export function LineChart(opts) {
  const o = { height: 220, x0: 0, formatX: (x) => fmtNum(x), formatY: (y) => (Math.abs(y) < 10 ? fmtNum(y, 2) : fmtCompact(y)), scale: 'linear', markers: [], legend: true, ...opts };
  const canvas = h('canvas', { class: 'chart-canvas', role: 'img', tabIndex: 0, 'aria-label': o.label });
  const tip = h('div', { class: 'chart-tip', hidden: true });
  const plot = h('div', { class: 'chart-plot', style: { height: `${o.height}px` } }, canvas, tip);
  const legend = h('div', { class: 'chart-legend' });
  const toggle = o.scaleToggle && Segmented({ label: T('ui.chart.scale'), value: o.scale, class: 'segmented-sm', onChange: (v) => { o.scale = v; draw(); }, options: [{ value: 'linear', label: T('ui.chart.linear') }, { value: 'log', label: T('ui.chart.log') }] });
  const el = h('div', { class: 'chart' }, (o.legend || toggle) && h('div', { class: 'chart-head' }, legend, toggle), plot);
  let hoverI = null; let geo = null; let raf = 0;
  const colorOf = (s, i) => cssColor(s.color ?? CHART_COLORS[i % CHART_COLORS.length]);
  const drawLegend = () => {
    if (!o.legend) return;
    legend.replaceChildren(...(o.series.length > 1 || o.series.some((s) => s.band) ? o.series.map((s, i) => {
      const key = h('i', { class: ['chart-key', s.dash && 'chart-key-dash'] }); key.style.color = colorOf(s, i);
      return h('span', { class: 'chart-legend-item' }, key, h('span', null, s.label));
    }) : []));
  };

  function draw() {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(paint);
  }
  function paint() {
    const w = plot.clientWidth; const H = plot.clientHeight;
    if (!w || !H) return;
    const ctx = fitCanvas(canvas, w, H);
    const log = o.scale === 'log';
    const n = Math.max(0, ...o.series.map((s) => s.data.length));
    let lo = Infinity; let hi = -Infinity;
    const see = (v) => { if (finite(v) && (!log || v > 0)) { if (v < lo) lo = v; if (v > hi) hi = v; } };
    for (const s of o.series) { s.data.forEach(see); s.band?.lo.forEach(see); s.band?.hi.forEach(see); }
    const empty = lo === Infinity;
    if (empty) { lo = log ? 1 : 0; hi = log ? 10 : 1; }
    if (log) { lo = 10 ** Math.floor(Math.log10(lo)); hi = 10 ** Math.ceil(Math.log10(hi)); if (hi <= lo) hi = lo * 10; } else {
      lo = o.yMin ?? Math.min(0, lo); hi = o.yMax ?? hi; if (hi <= lo) hi = lo + 1; hi += o.yMax === undefined ? (hi - lo) * 0.06 : 0;
    }
    const font = `11px ${token('--font-mono') || 'monospace'}`; ctx.font = font;
    let ticks;
    if (log) {
      const a = Math.round(Math.log10(lo)); const b = Math.round(Math.log10(hi)); const st = Math.max(1, Math.ceil((b - a) / 5));
      ticks = []; for (let e = a; e <= b; e += st) ticks.push(10 ** e);
    } else ticks = niceTicks(lo, hi, Math.max(2, Math.round(H / 55)));
    const labels = ticks.map((v) => o.formatY(v));
    const L = Math.ceil(Math.max(24, ...labels.map((s) => ctx.measureText(s).width))) + 12; const R = 12; const Tp = 12; const B = 24;
    const X = (i) => L + (n > 1 ? (i / (n - 1)) * (w - L - R) : (w - L - R) / 2);
    const Y = (v) => { const k = log ? (Math.log10(Math.max(v, lo)) - Math.log10(lo)) / (Math.log10(hi) - Math.log10(lo)) : (v - lo) / (hi - lo); return H - B - Math.min(1, Math.max(0, k)) * (H - Tp - B); };
    geo = { L, R, n, w, H, X, Y, B, Tp };
    const ink = token('--ink-3'); const grid = token('--chart-grid');
    ctx.lineWidth = 1; ctx.textBaseline = 'middle'; ctx.textAlign = 'right';
    ticks.forEach((v, i) => { const y = Math.round(Y(v)) + 0.5; ctx.strokeStyle = grid; ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(w - R, y); ctx.stroke(); ctx.fillStyle = ink; ctx.fillText(labels[i], L - 8, y); });
    if (n > 1) {
      ctx.textBaseline = 'alphabetic';
      const xs = niceTicks(0, n - 1, Math.max(2, Math.floor((w - L - R) / 90))).filter((v) => Number.isInteger(v));
      let right = -Infinity;
      for (const i of xs) {
        const s = o.formatX(o.x0 + i); const tw = ctx.measureText(s).width; const cx = Math.min(w - R - tw / 2, Math.max(L + tw / 2, X(i)));
        if (cx - tw / 2 < right + 10) continue;
        right = cx + tw / 2; ctx.textAlign = 'center'; ctx.fillStyle = ink; ctx.fillText(s, cx, H - 6);
      }
    }
    if (empty) { ctx.textAlign = 'center'; ctx.fillStyle = ink; ctx.font = `13px ${token('--font-ui') || 'sans-serif'}`; ctx.fillText(text(T('ui.chart.empty')), L + (w - L - R) / 2, H / 2); return; }
    ctx.save(); ctx.beginPath(); ctx.rect(L - 1, 0, w - L - R + 2, H - B + 1); ctx.clip();
    for (const m of o.markers) { const x = Math.round(X(m.x - o.x0)) + 0.5; ctx.strokeStyle = alpha(cssColor(m.color ?? '--amber'), 0.7); ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(x, Tp); ctx.lineTo(x, H - B); ctx.stroke(); ctx.setLineDash([]); if (m.label) { ctx.fillStyle = token('--ink-2'); ctx.font = font; ctx.textAlign = x > w * 0.7 ? 'right' : 'left'; ctx.fillText(text(m.label), x + (x > w * 0.7 ? -5 : 5), Tp + 8); } }
    o.series.forEach((s, si) => {
      const c = colorOf(s, si);
      if (s.band) {
        ctx.fillStyle = alpha(c, 0.18); ctx.beginPath(); let started = false; const back = [];
        for (let i = 0; i < s.band.lo.length; i++) { if (!finite(s.band.lo[i]) || !finite(s.band.hi[i])) continue; if (started) ctx.lineTo(X(i), Y(s.band.hi[i])); else { ctx.moveTo(X(i), Y(s.band.hi[i])); started = true; } back.push(i); }
        for (const i of back.reverse()) ctx.lineTo(X(i), Y(s.band.lo[i]));
        if (started) { ctx.closePath(); ctx.fill(); }
      }
      const runs = []; let run = null;
      s.data.forEach((v, i) => { if (finite(v) && (!log || v > 0)) { (run ??= []).push([X(i), Y(v)]); } else if (run) { runs.push(run); run = null; } });
      if (run) runs.push(run);
      for (const r of runs) {
        const line = () => { ctx.beginPath(); r.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); };
        if (s.area && r.length > 1) { const g = ctx.createLinearGradient(0, Tp, 0, H - B); g.addColorStop(0, alpha(c, 0.32)); g.addColorStop(1, alpha(c, 0)); line(); ctx.lineTo(r[r.length - 1][0], H - B); ctx.lineTo(r[0][0], H - B); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); }
        ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.setLineDash(s.dash ? [5, 5] : []);
        if (r.length === 1) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(r[0][0], r[0][1], 3, 0, 7); ctx.fill(); } else { line(); ctx.stroke(); }
        ctx.setLineDash([]);
      }
    });
    ctx.restore();
    if (hoverI !== null && hoverI < n) {
      const x = Math.round(X(hoverI)) + 0.5; ctx.strokeStyle = token('--ink-3'); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, Tp); ctx.lineTo(x, H - B); ctx.stroke();
      o.series.forEach((s, si) => { const v = s.data[hoverI]; if (!finite(v) || (log && v <= 0)) return; ctx.beginPath(); ctx.arc(x, Y(v), 4, 0, 7); ctx.fillStyle = colorOf(s, si); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = token('--surface-1'); ctx.stroke(); });
    }
  }
  function setHover(i, speak = false) {
    hoverI = i;
    if (i === null || !geo?.n) { tip.hidden = true; draw(); return; }
    const rows = o.series.map((s, si) => {
      const v = s.data[i]; const b = s.band && finite(s.band.lo[i]) ? ` (${o.formatY(s.band.lo[i])}–${o.formatY(s.band.hi[i])})` : '';
      const key = h('i', { class: ['chart-key', s.dash && 'chart-key-dash'] }); key.style.color = colorOf(s, si);
      return { label: text(s.label), value: finite(v) ? o.formatY(v) + b : '—', key };
    });
    const head = o.formatX(o.x0 + i);
    tip.replaceChildren(h('div', { class: 'chart-tip-head' }, head), ...rows.map((r) => h('div', { class: 'chart-tip-row' }, r.key, h('span', null, r.label), h('b', null, r.value))));
    tip.hidden = false;
    const x = geo.X(i); const tw = tip.offsetWidth;
    tip.style.left = `${x + 14 + tw > geo.w ? Math.max(0, x - tw - 14) : x + 14}px`; tip.style.top = `${geo.Tp}px`;
    if (speak) announce(`${head}: ${rows.map((r) => `${r.label} ${r.value}`).join(', ')}`);
    draw();
  }
  canvas.addEventListener('pointermove', (ev) => { if (!geo?.n) return; const r = canvas.getBoundingClientRect(); setHover(Math.min(geo.n - 1, Math.max(0, Math.round(((ev.clientX - r.left - geo.L) / Math.max(1, geo.w - geo.L - geo.R)) * (geo.n - 1))))); });
  canvas.addEventListener('pointerleave', () => setHover(null));
  canvas.addEventListener('blur', () => setHover(null));
  canvas.addEventListener('keydown', (ev) => {
    if (!geo?.n) return;
    const d = { ArrowLeft: -1, ArrowRight: 1, PageUp: -7, PageDown: 7 }[ev.key];
    if (d) { ev.preventDefault(); setHover(Math.min(geo.n - 1, Math.max(0, (hoverI ?? geo.n - 1) + d)), true); }
  });
  const ro = new ResizeObserver(draw); ro.observe(plot);
  const off = onLangChange(() => { drawLegend(); setHover(null); });
  drawLegend(); draw();
  return {
    el,
    update(patch) { Object.assign(o, patch); drawLegend(); if (hoverI !== null) setHover(Math.min(hoverI, Math.max(0, ...o.series.map((s) => s.data.length)) - 1)); else draw(); },
    setScale(s) { o.scale = s; toggle?.set(s); draw(); }, redraw: draw,
    destroy() { ro.disconnect(); off(); cancelAnimationFrame(raf); toggle?.destroy(); },
  };
}

/** Sparkline({ data, color?, width?, height?, area?, label? }) → { el, update(data), destroy }. No axes; label it in context. */
export function Sparkline({ data = [], color = '--chart-1', width = 96, height = 28, area = true, label } = {}) {
  const canvas = h('canvas', { class: 'sparkline', ...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': 'true' }), style: { width: `${width}px`, height: `${height}px` } });
  let cur = data; let raf = 0;
  const paint = () => {
    const ctx = fitCanvas(canvas, width, height); const v = cur.filter(finite); if (!v.length) return;
    const lo = Math.min(0, ...v); const hi = Math.max(...v, lo + 1e-9); const c = cssColor(color); const n = cur.length;
    const X = (i) => 2 + (n > 1 ? (i / (n - 1)) * (width - 6) : 0); const Y = (y) => height - 3 - ((y - lo) / (hi - lo)) * (height - 7);
    const line = () => { ctx.beginPath(); let s = false; cur.forEach((y, i) => { if (!finite(y)) return; if (s) ctx.lineTo(X(i), Y(y)); else { ctx.moveTo(X(i), Y(y)); s = true; } }); };
    if (area && n > 1) { const g = ctx.createLinearGradient(0, 0, 0, height); g.addColorStop(0, alpha(c, 0.35)); g.addColorStop(1, alpha(c, 0)); line(); ctx.lineTo(X(n - 1), height); ctx.lineTo(X(0), height); ctx.fillStyle = g; ctx.fill(); }
    line(); ctx.strokeStyle = c; ctx.lineWidth = 1.5; ctx.lineJoin = 'round'; ctx.stroke();
    const li = cur.findLastIndex(finite); ctx.beginPath(); ctx.arc(X(li), Y(cur[li]), 2.2, 0, 7); ctx.fillStyle = c; ctx.fill();
  };
  const update = (d) => { cur = d; cancelAnimationFrame(raf); raf = requestAnimationFrame(paint); };
  update(data);
  return { el: canvas, update, destroy: () => cancelAnimationFrame(raf) };
}
