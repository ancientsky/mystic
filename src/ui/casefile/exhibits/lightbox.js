// Light table: each agency's transparent sheet shows its own dots. Only together do they show a pattern.
import { h, T, announce } from '../../kit/dom.js';
import { Toggle } from '../../kit/controls.js';
import { tl, fmtNum, onLangChange, getLang } from '../../../i18n/index.js';
import { L, C, tc } from '../text.js';
import { Plot, fade } from './canvas.js';
import { loadBorders } from './map.js';

const key = (p) => `${p.lat},${p.lon}`;
/** Places marked on every sheet that is switched on; a single sheet overlaps with nothing. */
export function shared(x, on) {
  const live = x.sheets.filter((_, i) => on.has(i)); if (live.length < 2) return [];
  return live[0].points.filter((p) => live.every((s) => s.points.some((q) => key(q) === key(p))));
}
/** Each kind has its own shape and its own corner, so that no sheet hides another. */
const GLYPH = {
  person: { dx: -0.95, dy: 0.5, ink: 'mark', draw: (c, r) => { c.arc(0, 0, r, 0, 7); } },
  bird: { dx: 0, dy: -0.95, ink: 'accent', draw: (c, r) => { c.moveTo(0, r); c.lineTo(-r * 1.15, -r * 0.85); c.lineTo(0, -r * 0.2); c.lineTo(r * 1.15, -r * 0.85); c.closePath(); } },
  mosquito: { dx: 0.95, dy: 0.5, ink: 'good', draw: (c, r) => { c.moveTo(0, -r * 1.15); c.lineTo(r, 0); c.lineTo(0, r * 1.15); c.lineTo(-r, 0); c.closePath(); } },
};

export function Lightbox(x) {
  const on = new Set([0]); let coast = []; const all = x.sheets.flatMap((s) => s.points); const mid = (k) => (Math.min(...all.map((p) => p[k])) + Math.max(...all.map((p) => p[k]))) / 2; const span = (k) => Math.max(...all.map((p) => p[k])) - Math.min(...all.map((p) => p[k]));
  const clat = mid('lat'); const clon = mid('lon'); const squash = Math.cos((clat * Math.PI) / 180);
  const plot = Plot({ class: 'x-light-plot', label: C('x.lightLabel'), paint(ctx, w, H, p) {
    const k = Math.min((w - p.px(110)) / (span('lon') * squash), (H - p.px(64)) / span('lat')); const at = (lat, lon) => [w / 2 + (lon - clon) * squash * k, H / 2 - (lat - clat) * k];
    const glow = ctx.createRadialGradient(w / 2, H / 2, 10, w / 2, H / 2, Math.max(w, H) * 0.7); glow.addColorStop(0, fade(p.ink, 0.13 + on.size * 0.03)); glow.addColorStop(1, fade(p.ink, 0.02)); ctx.fillStyle = glow; ctx.fillRect(0, 0, w, H);
    for (const ring of coast) { ctx.beginPath(); ring.forEach(([lo, la], i) => ctx[i ? 'lineTo' : 'moveTo'](...at(la, lo))); ctx.closePath(); ctx.fillStyle = fade(p.ink, 0.07); ctx.fill(); ctx.strokeStyle = fade(p.ink2, 0.5); ctx.lineWidth = 1; ctx.stroke(); }
    const r = p.px(H < p.px(200) ? 5.2 : 7); const meet = new Set(shared(x, on).map(key)); const places = new Map();
    x.sheets.forEach((s, i) => { if (on.has(i)) for (const q of s.points) { const o = places.get(key(q)) ?? { q, marks: [] }; o.marks.push([s.kind, q.n]); places.set(key(q), o); } });
    for (const [id, o] of places) {
      const [cx, cy] = at(o.q.lat, o.q.lon);
      if (meet.has(id)) { ctx.beginPath(); ctx.arc(cx, cy, r * 2.5, 0, 7); ctx.fillStyle = fade(p.ink, 0.12); ctx.fill(); ctx.strokeStyle = p.ink; ctx.lineWidth = 1.5; ctx.stroke(); }
      for (const [kind] of o.marks) { const g = GLYPH[kind]; ctx.save(); ctx.translate(cx + g.dx * r * 1.15, cy + g.dy * r * 1.15); ctx.beginPath(); g.draw(ctx, r); ctx.fillStyle = p[g.ink]; ctx.fill(); ctx.strokeStyle = p.paper; ctx.lineWidth = 1; ctx.stroke(); ctx.restore(); }
    }
    // names: where the sheets meet first, then the others where there is room
    ctx.font = p.type(12.5, 700); const taken = [...places.values()].map((o) => { const [a, b] = at(o.q.lat, o.q.lon); return [a - r * 2.2, b - r * 2.2, a + r * 2.2, b + r * 2.2]; });
    for (const [id, o] of [...places].sort((a, b) => meet.has(b[0]) - meet.has(a[0]))) {
      const [cx, cy] = at(o.q.lat, o.q.lon); const n = o.marks.find((m) => m[1])?.[1]; const s = n ? `${tl(o.q.label)} ${fmtNum(n)}` : tl(o.q.label); const tw = ctx.measureText(s).width; const gap = r * 2.5 + p.px(5); const hh = p.px(8);
      const spots = [[cx + gap, cy], [cx - gap - tw, cy], [cx - tw / 2, cy + gap + hh], [cx - tw / 2, cy - gap - hh]];
      const spot = spots.find(([a, b]) => { const box = [a, b - hh, a + tw, b + hh]; return a > 2 && a + tw < w - 2 && b - hh > 0 && b + hh < H && !taken.some((t) => box[0] < t[2] && box[2] > t[0] && box[1] < t[3] && box[3] > t[1]); }); if (!spot) continue;
      taken.push([spot[0], spot[1] - hh, spot[0] + tw, spot[1] + hh]); ctx.textAlign = 'left'; ctx.fillStyle = meet.has(id) ? p.ink : p.ink2; ctx.fillText(s, spot[0], spot[1]);
    }
  } });
  plot.canvas.tabIndex = -1; // the switches are the control; the line below says what they show
  loadBorders().then((list) => { coast = list.flatMap((c) => (c.polys ?? []).map((q) => q[0])).filter((ring) => ring?.some(([lo, la]) => Math.abs(lo - clon) < 3 && Math.abs(la - clat) < 2)); plot.redraw(); });
  const readout = h('p', { class: 'x-readout' });
  const tell = () => { const names = new Intl.ListFormat(getLang(), { type: 'conjunction' }).format(shared(x, on).map((p) => tl(p.label))); readout.textContent = tc(on.size === 0 ? 'x.lightOff' : on.size === 1 ? 'x.lightOne' : names ? 'x.lightMeet' : 'x.lightApart', { v: names }); };
  const swatch = (kind) => h('span', { class: `x-light-key is-${kind}`, 'aria-hidden': 'true' });
  const switches = x.sheets.map((s, i) => h('div', { class: 'x-light-sheet' }, swatch(s.kind), Toggle({ label: L(s.label), value: i === 0, showLabel: true, onChange: (v) => { if (v) on.add(i); else on.delete(i); plot.redraw(); tell(); announce(readout.textContent); } }).el, h('small', null, T(() => tc('x.lightHeld', { v: tl(s.holder) })))));
  const off = onLangChange(tell); tell();
  const el = h('div', { class: 'x-light' }, h('div', { class: 'x-light-sheets' }, switches), plot, readout, x.note && h('p', { class: 'x-note' }, L(x.note)));
  return { el, destroy() { off(); plot.destroy(); } };
}
