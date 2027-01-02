// Spot map drawn from coordinates alone: era-styled ground, graticule, scale, distance ring, optional grouping. No tiles.
import { h, T, announce } from '../../kit/dom.js';
import { Slider, Toggle } from '../../kit/controls.js';
import { fmtNum, tl } from '../../../i18n/index.js';
import { C, tc, fmtKm, distanceKm } from '../text.js';
import { Plot, Tip, local, fade } from './canvas.js';

const KM_LAT = 110.574; const BORDERS = new URL('../../../../assets/geo/countries-hi.json', import.meta.url).href;
let borders = null;
export const loadBorders = () => (borders ??= fetch(BORDERS).then((r) => (r.ok ? r.json() : [])).catch(() => []));
const COUNTED = ['case', 'death'];
const nice = (v) => { const p = 10 ** Math.floor(Math.log10(v)); return [1, 2, 2.5, 5, 10].map((k) => k * p).filter((k) => k <= v).pop() ?? p; };

/** Merge points of one kind that lie within `gap` px of each other (deterministic: input order). */
export function groupPoints(list, gap) {
  const out = [];
  for (const q of list) {
    const near = out.find((o) => o.kind === q.kind && COUNTED.includes(q.kind) && Math.hypot(o.x - q.x, o.y - q.y) < gap);
    if (!near) { out.push({ ...q, members: [q] }); continue; }
    const m = near.n + q.n; near.x = (near.x * near.n + q.x * q.n) / m; near.y = (near.y * near.n + q.y * q.n) / m; near.n = m; near.members.push(q);
  }
  return out;
}

export function SpotMap(x) {
  const [clat, clon] = x.center; const kmLon = 111.32 * Math.cos((clat * Math.PI) / 180);
  const pts = x.points.map((p, i) => ({ ...p, i, n: p.n ?? 1, km: { x: (p.lon - clon) * kmLon, y: (p.lat - clat) * KM_LAT } }));
  const reach = Math.max(x.radiusKm * (x.radiusKm >= 60 ? 0.35 : 0.06), ...pts.map((p) => Math.max(Math.abs(p.km.x), Math.abs(p.km.y))));
  const reachX = Math.max(reach * 0.5, ...pts.map((p) => Math.abs(p.km.x))); const reachY = Math.max(reach * 0.5, ...pts.map((p) => Math.abs(p.km.y))); const extent = Math.min(x.radiusKm, reach * 1.35); const wide = x.radiusKm >= 60;
  let shapes = null; let group = false; let hover = -1; let ring = null; let drawn = [];
  let ringKm = nice(extent * 0.4);
  if (wide) loadBorders().then((list) => { shapes = clip(list); plot.redraw(); });
  function clip(list) {
    const dLat = (extent * 2.4) / KM_LAT; const dLon = (extent * 2.4) / kmLon; const out = [];
    for (const c of list) for (const poly of c.polys ?? []) { const outer = poly[0]; if (outer?.some(([lo, la]) => Math.abs(lo - clon) < dLon && Math.abs(la - clat) < dLat)) out.push(outer); }
    return out;
  }
  const inside = () => pts.filter((p) => ring && distanceKm(ring, p) <= ringKm * 1.0001);
  const kinds = [...new Set(pts.map((p) => p.kind))]; const tip = Tip();
  const name = (p) => (p.label ? tl(p.label) : tc(`x.kind.${p.kind}`));
  const count = (p) => (COUNTED.includes(p.kind) ? `${tc(`x.kind.${p.kind}`)} ${fmtNum(p.n)}` : tc(`x.kind.${p.kind}`));

  const plot = Plot({
    class: 'x-map-plot', label: C('x.mapLabel', { n: pts.length }),
    paint(ctx, w, H, p) {
      const k = Math.min(w / 2 / Math.min(x.radiusKm, reachX * 1.4), H / 2 / Math.min(x.radiusKm, reachY * 1.32)); const cx = w / 2; const cy = H / 2; const engraved = getComputedStyle(plot.el).getPropertyValue('--x-map').trim() === 'engraved';
      const at = (km) => ({ x: cx + km.x * k, y: cy - km.y * k });
      // ground
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, H); ctx.clip();
      if (engraved && !wide) {
        ctx.strokeStyle = fade(p.ink, 0.075); ctx.lineWidth = 0.7; ctx.beginPath();
        for (let i = -H; i < w + H; i += 5) { ctx.moveTo(i, 0); ctx.lineTo(i + H * 0.55, H); } ctx.stroke();
      }
      if (shapes) for (const ring0 of shapes) {
        ctx.beginPath(); ring0.forEach(([lo, la], i) => { const q = at({ x: (lo - clon) * kmLon, y: (la - clat) * KM_LAT }); if (i) ctx.lineTo(q.x, q.y); else ctx.moveTo(q.x, q.y); }); ctx.closePath();
        ctx.fillStyle = fade(p.ink, 0.07); ctx.fill();
        if (engraved) for (let e = 3; e > 0; e--) { ctx.strokeStyle = fade(p.ink, 0.05 * (4 - e)); ctx.lineWidth = e * 5; ctx.stroke(); }
        ctx.strokeStyle = fade(p.ink, 0.6); ctx.lineWidth = 1; ctx.stroke();
      }
      const grid = nice(extent * 0.5); ctx.strokeStyle = p.faint; ctx.lineWidth = 1; ctx.setLineDash(engraved ? [1, 4] : []);
      for (let g = 0; g * grid * k < Math.max(w, H); g++) for (const s of g ? [-1, 1] : [1]) { const gx = cx + s * g * grid * k; const gy = cy + s * g * grid * k; ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke(); }
      ctx.setLineDash([]);
      // ring
      if (ring) {
        const c = at({ x: (ring.lon - clon) * kmLon, y: (ring.lat - clat) * KM_LAT }); const r = ringKm * k;
        ctx.fillStyle = fade(p.accent, 0.12); ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, 7); ctx.fill(); ctx.strokeStyle = p.accent; ctx.lineWidth = 1.75; ctx.stroke();
      }
      // points
      const raw = pts.map((q) => ({ ...q, ...at(q.km) })); const big = Math.max(...pts.filter((q) => COUNTED.includes(q.kind)).map((q) => q.n), 1); const cap = p.px(big > 60 ? 34 : 26);
      drawn = group ? groupPoints(raw, p.px(46)) : raw;
      const size = (q) => (COUNTED.includes(q.kind) ? (big === 1 && !group ? p.px(7) : p.px(6) + (cap - p.px(6)) * Math.sqrt(q.n / Math.max(big, ...drawn.map((d) => d.n)))) : p.px(9));
      const hot = new Set(ring ? inside().map((q) => q.i) : []);
      const order = drawn.map((q, i) => [q, i]).sort((a, b) => size(b[0]) - size(a[0]));
      const taken = [];
      for (const [q, i] of order) {
        const s = q.s = size(q); const sel = i === hover; ctx.lineWidth = sel ? 3 : 1.5;
        ctx.strokeStyle = p.paper;
        if (q.kind === 'death' && engraved) {
          // Snow's own notation: one bar per death, stacked against the kerb.
          const cols = Math.max(1, Math.ceil(q.n / 12)); const bw = p.px(11); const bh = p.px(2.6); const step = p.px(4.4); const rows = Math.ceil(q.n / cols);
          ctx.fillStyle = sel ? p.accent : p.ink; for (let d = 0; d < q.n; d++) { const col = Math.floor(d / rows); const row = d % rows; ctx.fillRect(q.x + (col - cols / 2) * (bw + 2), q.y + (rows / 2 - row) * step, bw, bh); }
          q.box = [cols * (bw + 2) / 2, rows * step / 2 + 3]; q.s = Math.max(...q.box);
        } else if (COUNTED.includes(q.kind)) {
          ctx.fillStyle = fade(q.kind === 'death' ? p.mark2 : p.mark, 0.86); ctx.beginPath(); ctx.arc(q.x, q.y, s, 0, 7); ctx.fill(); ctx.strokeStyle = sel ? p.accent : p.paper; ctx.stroke();
          if (q.kind === 'death') { ctx.strokeStyle = p.paper; ctx.lineWidth = 1.5; const a = Math.min(s * 0.5, p.px(5)); if (q.n === 1) { ctx.beginPath(); ctx.moveTo(q.x - a, q.y - a); ctx.lineTo(q.x + a, q.y + a); ctx.moveTo(q.x + a, q.y - a); ctx.lineTo(q.x - a, q.y + a); ctx.stroke(); } }
        } else if (q.kind === 'source') {
          ctx.strokeStyle = p.accent; ctx.lineWidth = 2.25; ctx.beginPath(); ctx.arc(q.x, q.y, s, 0, 7); ctx.moveTo(q.x - s * 1.6, q.y); ctx.lineTo(q.x + s * 1.6, q.y); ctx.moveTo(q.x, q.y - s * 1.6); ctx.lineTo(q.x, q.y + s * 1.6); ctx.stroke(); ctx.fillStyle = p.accent; ctx.beginPath(); ctx.arc(q.x, q.y, p.px(3), 0, 7); ctx.fill();
        } else if (q.kind === 'site') {
          ctx.fillStyle = p.ink2; ctx.fillRect(q.x - s * 0.7, q.y - s * 0.7, s * 1.4, s * 1.4); ctx.strokeRect(q.x - s * 0.7, q.y - s * 0.7, s * 1.4, s * 1.4);
        } else {
          ctx.strokeStyle = p.good; ctx.lineWidth = 2; ctx.fillStyle = p.paper; ctx.beginPath(); ctx.moveTo(q.x, q.y - s); ctx.lineTo(q.x + s, q.y); ctx.lineTo(q.x, q.y + s); ctx.lineTo(q.x - s, q.y); ctx.closePath(); ctx.fill(); ctx.stroke();
        }
        if (hot.has(q.i) && COUNTED.includes(q.kind)) { ctx.strokeStyle = p.accent; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(q.x, q.y, q.s + 4, 0, 7); ctx.stroke(); }
        const [bx, by] = q.box ?? [q.s, q.s]; taken.push([q.x - bx, q.y - by, q.x + bx, q.y + by]);
      }
      // counts and labels, placed around their mark where they collide least
      const hits = (b) => taken.reduce((a, t) => a + Math.max(0, Math.min(b[2], t[2]) - Math.max(b[0], t[0])) * Math.max(0, Math.min(b[3], t[3]) - Math.max(b[1], t[1])), 0) + (b[0] < 4 ? (4 - b[0]) * 60 : 0) + (b[2] > w - 4 ? (b[2] - w + 4) * 60 : 0) + (b[1] < 4 || b[3] > H - p.px(34) ? 900 : 0);
      const halo = (s, tx, ty, color) => { ctx.strokeStyle = p.paper; ctx.lineWidth = 3.5; ctx.strokeText(s, tx, ty); ctx.fillStyle = color; ctx.fillText(s, tx, ty); };
      for (const [q] of order) {
        if (COUNTED.includes(q.kind) && q.n > 1 && !q.box && q.s > p.px(9)) { ctx.font = p.type(13, 700); ctx.textAlign = 'center'; ctx.fillStyle = p.paper; ctx.fillText(fmtNum(q.n), q.x, q.y + 0.5); }
        const lab = q.members?.length > 1 ? null : q.label && tl(q.label); if (!lab) continue;
        ctx.font = p.type(13, 600); const lines = wrap(ctx, lab, p.px(150)); const lh = p.px(16); const tw = Math.max(...lines.map((l) => ctx.measureText(l).width)); const th = lines.length * lh; const [bx, by] = q.box ?? [q.s, q.s]; const g = p.px(6);
        const spots = [[q.x + bx + g, q.y - th / 2, 'left'], [q.x - bx - g - tw, q.y - th / 2, 'left'], [q.x - tw / 2, q.y - by - g - th, 'left'], [q.x - tw / 2, q.y + by + g, 'left'], [q.x + bx, q.y - by - th, 'left'], [q.x - bx - tw, q.y + by, 'left']];
        const best = spots.map((s) => [s, hits([s[0], s[1], s[0] + tw, s[1] + th])]).reduce((a, b) => (b[1] < a[1] - 1 ? b : a))[0];
        ctx.textAlign = 'left'; lines.forEach((l, i) => halo(l, best[0], best[1] + lh * (i + 0.5), p.ink)); taken.push([best[0], best[1], best[0] + tw, best[1] + th]);
      }
      // scale and north
      const bar = nice((w * 0.28) / k); const bx = p.px(14); const by = H - p.px(14); ctx.strokeStyle = p.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(bx, by - 5); ctx.lineTo(bx, by); ctx.lineTo(bx + bar * k, by); ctx.lineTo(bx + bar * k, by - 5); ctx.stroke();
      ctx.font = p.type(12.5); ctx.textAlign = 'left'; halo(fmtKm(bar), bx + 4, by - p.px(11), p.ink);
      const nx = w - p.px(20); const ny = p.px(34); ctx.fillStyle = p.ink; ctx.beginPath(); ctx.moveTo(nx, ny - p.px(14)); ctx.lineTo(nx + p.px(5), ny + p.px(6)); ctx.lineTo(nx, ny + p.px(2)); ctx.lineTo(nx - p.px(5), ny + p.px(6)); ctx.closePath(); ctx.fill(); ctx.textAlign = 'center'; halo(tc('x.north'), nx, ny + p.px(17), p.ink);
      ctx.restore();
    },
  });
  plot.el.append(tip.el);
  const readout = h('p', { class: 'x-readout', role: 'status', hidden: true }, T(() => { const s = inside(); const sum = (kind) => fmtNum(s.filter((q) => q.kind === kind).reduce((a, q) => a + q.n, 0)); return tc('x.ringIn', { r: fmtKm(ringKm), c: sum('case'), d: sum('death') }); }));
  const readLive = () => { if (!ring) return; const s = inside(); const sum = (kind) => fmtNum(s.filter((q) => q.kind === kind).reduce((a, q) => a + q.n, 0)); readout.replaceChildren(h('span', null, T(() => tc('x.ringIn', { r: fmtKm(ringKm), c: sum('case'), d: sum('death') })))); };
  const slider = Slider({ label: C('x.radius'), value: Math.log10(ringKm), min: Math.log10(extent / 25), max: Math.log10(extent * 1.8), step: 0.01, format: (v) => fmtKm(10 ** v), onInput: (v) => { ringKm = 10 ** v; readLive(); plot.redraw(); } });
  const sliderBox = h('div', { class: 'x-ring-size', hidden: true }, h('span', { class: 'x-tool-label' }, C('x.radius')), slider);
  const hint = h('p', { class: 'x-note', hidden: true }, C('x.ringHint'));
  const setRing = (p) => { ring = p && { lat: p.lat, lon: p.lon }; readout.hidden = !ring; readLive(); plot.redraw(); };
  const ringToggle = Toggle({ label: C('x.ring'), showLabel: true, onChange: (v) => { sliderBox.hidden = hint.hidden = !v; setRing(v ? pts.find((p) => p.kind === 'source') ?? pts[0] : null); } });
  const canGroup = pts.filter((p) => COUNTED.includes(p.kind)).length >= 6;
  const groupToggle = canGroup && Toggle({ label: C('x.cluster'), showLabel: true, onChange: (v) => { group = v; hover = -1; tip.hide(); plot.redraw(); } });
  const pointAt = (i, say) => { if (i === hover) return; hover = i; plot.redraw(); const q = drawn[i]; if (!q) { tip.hide(); return; } const many = q.members?.length > 1; tip.show(q.x, q.y - (q.box?.[1] ?? q.s), many ? [count(q)] : q.label ? [name(q), count(q)] : [count(q)], plot.el); if (say) announce(`${name(q)}, ${count(q)}`); };
  const { canvas } = plot;
  const find = (ev) => { const m = local(canvas, ev); let best = -1; let bd = 1e9; drawn.forEach((q, i) => { const d = Math.hypot(q.x - m.x, q.y - m.y); if (d < Math.max(q.s, 14) + 4 && d < bd) { bd = d; best = i; } }); return best; };
  canvas.addEventListener('pointermove', (ev) => { const i = find(ev); canvas.style.cursor = i >= 0 ? 'pointer' : ''; pointAt(i); });
  canvas.addEventListener('pointerleave', () => pointAt(-1)); canvas.addEventListener('blur', () => pointAt(-1));
  const centre = () => { if (hover >= 0 && ringToggle.get()) setRing(drawn[hover]); };
  canvas.addEventListener('click', (ev) => { pointAt(find(ev)); centre(); });
  canvas.addEventListener('keydown', (ev) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key];
    if (d) { ev.preventDefault(); ev.stopPropagation(); pointAt((hover + d + drawn.length) % drawn.length, true); } else if (ev.key === 'Enter' && hover >= 0) { ev.preventDefault(); ev.stopPropagation(); centre(); }
  });
  const el = h('div', { class: 'x-map' }, h('div', { class: 'x-tools' }, ringToggle, sliderBox, groupToggle), plot, readout, hint,
    h('div', { class: 'x-legend' }, kinds.map((k) => h('span', null, h('i', { class: `x-key x-key-${k}` }), C(`x.kind.${k}`)))), !wide && h('p', { class: 'x-note' }, C('x.schematic')));
  return { el, destroy() { plot.destroy(); } };
}

/** Greedy line wrap; CJK breaks anywhere, Latin at spaces. */
export function wrap(ctx, s, max) {
  const units = /[\u3040-\u30ff\u4e00-\u9fff]/.test(s) ? [...s] : s.split(/(?<= )/); const lines = ['']; for (const u of units) { const cur = lines[lines.length - 1]; if (cur && ctx.measureText((cur + u).trimEnd()).width > max) lines.push(u); else lines[lines.length - 1] = cur + u; }
  return lines.map((l) => l.trim()).slice(0, 3);
}
