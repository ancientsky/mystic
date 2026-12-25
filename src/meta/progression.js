// Career ranks and experience. Pure.
import { svg } from '../ui/kit/dom.js';

/** Cumulative XP needed for rank 1…14. */
export const RANK_XP = [0, 700, 1700, 3100, 5000, 7400, 10400, 14200, 19000, 25000, 32500, 42000, 54000, 70000];
export const MAX_RANK = RANK_XP.length;
export function rankOf(xp) { let r = 1; for (let i = 1; i < MAX_RANK; i++) if (xp >= RANK_XP[i]) r = i + 1; return r; }
/** → { rank, into, need, frac, next } for a progress bar. */
export function rankProgress(xp) {
  const v = Math.max(0, xp || 0); const rank = rankOf(v); if (rank >= MAX_RANK) return { rank, into: 0, need: 0, frac: 1, next: null };
  const lo = RANK_XP[rank - 1]; const hi = RANK_XP[rank]; return { rank, into: v - lo, need: hi - v, frac: (v - lo) / (hi - lo), next: rank + 1 };
}
/** XP for a finished run, itemised. ctx: { firstEnding, daily, oathKept }. Losing still pays: score, time on duty and new endings count. */
export function xpForRun(s, ctx = {}) {
  const items = []; const add = (id, n) => { const v = Math.round(n); if (v > 0) items.push({ id, xp: v }); };
  const mult = s.scoreMult ?? 1;
  add('score', Math.max(0, s.score || 0) * 8 * mult);
  add('duty', Math.min(200, (s.days || 0) * 0.5));
  if (s.livesSaved > 0) add('lives', Math.min(320, 40 * Math.log10(1 + s.livesSaved)) * mult);
  add('medals', (s.medals?.length ?? 0) * 40);
  if (ctx.firstEnding) add('ending', 250);
  if (ctx.daily) add('daily', 200);
  if (ctx.oathKept) add('oath', 150);
  return { items, total: items.reduce((a, x) => a + x.xp, 0) };
}
export const perkSlots = (rank) => (rank >= 11 ? 3 : rank >= 6 ? 2 : rank >= 2 ? 1 : 0);

/** Original insignia: a globe segment inside a frame that gains bars, wings and rays with rank. */
export function insignia(rank, { size = 64, label } = {}) {
  const r = Math.min(MAX_RANK, Math.max(1, rank)); const tier = r <= 4 ? 0 : r <= 8 ? 1 : r <= 12 ? 2 : 3;
  const frame = ['M32 5 53 16v20c0 12-9 19-21 24C20 55 11 48 11 36V16z', 'M32 4 56 18v28L32 60 8 46V18z', 'M32 3 45 10l13 10v24L45 54l-13 7-13-7L6 44V20l13-10z', 'M32.0 2.0 L38.6 7.4 L47.0 6.0 L50.0 14.0 L58.0 17.0 L56.6 25.4 L62.0 32.0 L56.6 38.6 L58.0 47.0 L50.0 50.0 L47.0 58.0 L38.6 56.6 L32.0 62.0 L25.4 56.6 L17.0 58.0 L14.0 50.0 L6.0 47.0 L7.4 38.6 L2.0 32.0 L7.4 25.4 L6.0 17.0 L14.0 14.0 L17.0 6.0 L25.4 7.4z'][tier];
  const bars = ((r - 1) % 4) + 1; const kids = [svg('path', { class: 'ins-frame', d: frame })];
  if (tier >= 1) kids.push(svg('path', { class: 'ins-wing', d: 'M14 27c-5 1-9 4-11 8 5 0 9 1 12 4M50 27c5 1 9 4 11 8-5 0-9 1-12 4' }));
  kids.push(svg('circle', { class: 'ins-globe', cx: 32, cy: 27, r: 11 }), svg('path', { class: 'ins-line', d: 'M21 27h22M32 16c-6 6-6 16 0 22M32 16c6 6 6 16 0 22' }));
  if (r === MAX_RANK) kids.push(svg('circle', { class: 'ins-star', cx: 32, cy: 27, r: 4 }));
  for (let i = 0; i < bars; i++) { const w = 5; const x = 32 - (bars * w + (bars - 1) * 2.4) / 2 + i * (w + 2.4); kids.push(svg('rect', { class: 'ins-bar', x, y: 43, width: w, height: 5.2, rx: 1 })); }
  return svg('svg', { class: ['m-insignia', `m-insignia-t${tier}`], viewBox: '0 0 64 64', width: size, height: size, role: label ? 'img' : undefined, 'aria-label': label, 'aria-hidden': label ? undefined : 'true' }, kids);
}
