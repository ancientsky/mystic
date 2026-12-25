// The ability radar: this run as a filled shape over the career average as a dashed one. Hand-drawn SVG; every value is also in the list beside it.
import { svg, T, text } from '../ui/kit/dom.js';
import { t, fmtNum } from '../i18n/index.js';
import { ABILITIES } from './abilities.js';

const C = 130; const R = 84; const at = (i, r) => { const a = (Math.PI * 2 * i) / ABILITIES.length - Math.PI / 2; return [C + Math.cos(a) * r, C + Math.sin(a) * r]; };
const pt = (i, r) => at(i, r).map((v) => v.toFixed(1)).join(' ');
/** A run rarely tests everything: untested axes are left out of the shape instead of being drawn as zero. */
const shape = (vals) => { const p = ABILITIES.map((id, i) => (Number.isFinite(vals[id]) ? pt(i, (R * Math.max(3, vals[id])) / 100) : null)).filter(Boolean); return p.length > 2 ? `M${p.join('L')}Z` : p.length === 2 ? `M${p.join('L')}` : ''; };
/** Radar({ now: { id: 0..100|null }, then?: same, active?: id, label? }) → svg element */
export function Radar({ now = {}, then = null, active = null, label, grow = false } = {}) {
  const rings = [25, 50, 75, 100].map((v) => svg('path', { class: `rd-ring${v === 100 ? ' is-outer' : ''}`, d: `M${ABILITIES.map((_, i) => pt(i, (R * v) / 100)).join('L')}Z` }));
  const axes = ABILITIES.map((id, i) => svg('path', { class: ['rd-axis', active === id && 'is-on'], d: `M${C} ${C}L${pt(i, R)}` }));
  const names = ABILITIES.map((id, i) => { const [x, y] = at(i, R + 13); const c = Math.cos((Math.PI * 2 * i) / 8 - Math.PI / 2); return svg('text', { class: ['rd-name', active === id && 'is-on', !Number.isFinite(now[id]) && 'is-none'], x: x.toFixed(1), y: (y + (i === 0 ? 0 : i === 4 ? 7 : 4)).toFixed(1), 'text-anchor': Math.abs(c) < 0.2 ? 'middle' : c > 0 ? 'start' : 'end' }, T(`meta.abil.s.${id}`)); });
  const dots = ABILITIES.map((id, i) => { if (!Number.isFinite(now[id])) return null; const [x, y] = at(i, (R * Math.max(3, now[id])) / 100); return svg('circle', { class: ['rd-dot', active === id && 'is-on'], cx: x.toFixed(1), cy: y.toFixed(1), r: active === id ? 4.6 : 3 }); }).filter(Boolean);
  const say = T(() => `${label ? `${text(label)}: ` : ''}${ABILITIES.map((id) => `${t(`meta.abil.n.${id}`)} ${Number.isFinite(now[id]) ? fmtNum(Math.round(now[id])) : t('meta.abil.untested')}`).join(', ')}`);
  return svg('svg', { class: ['m-radar', grow && 'is-growing'], viewBox: '-34 8 328 246', role: 'img', 'aria-label': say }, rings, axes, then && svg('path', { class: 'rd-then', d: shape(then) }), svg('g', { class: 'rd-now' }, svg('path', { class: 'rd-shape', d: shape(now) }), dots), names);
}
