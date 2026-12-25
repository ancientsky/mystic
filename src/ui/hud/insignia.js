// Abstract SVG insignia used as advisor "portraits" and speaker marks. No faces, no emoji: geometry only.
import { svg } from '../kit/dom.js';

const frame = (kids, tone) => svg('svg', { class: ['insignia', tone && `insignia-${tone}`], viewBox: '0 0 48 48', 'aria-hidden': 'true', focusable: 'false' },
  svg('path', { class: 'insignia-frame', d: 'M24 2.500 42.600 13.250v21.500L24 45.500 5.400 34.750v-21.500z' }),
  svg('path', { class: 'insignia-inner', d: 'M24 7 38.700 15.500v17L24 41 9.300 32.500v-17z' }), ...kids);

const GLYPHS = {
  // epidemiology: a rising curve over a baseline with a sentinel point
  epi: () => [svg('path', { class: 'insignia-line', d: 'M13 31h22M14 29c5 0 6-13 10-13s5 9 10 9' }), svg('circle', { class: 'insignia-dot', cx: 24, cy: 16, r: 1.800 })],
  // logistics: stacked chevrons moving forward over a supply line
  logistics: () => [svg('path', { class: 'insignia-line', d: 'M15 17l6 7-6 7M23 17l6 7-6 7M31 17l3 3.500M31 31l3-3.500' })],
  // communications: broadcast arcs from a point
  comms: () => [svg('circle', { class: 'insignia-dot', cx: 17, cy: 29, r: 2 }), svg('path', { class: 'insignia-line', d: 'M17 22a7 7 0 0 1 7 7M17 16.500a12.500 12.500 0 0 1 12.500 12.500M17 11a18 18 0 0 1 18 18' })],
  // diplomacy: two interlocked rings under a meridian
  diplomat: () => [svg('circle', { class: 'insignia-line', cx: 20, cy: 25, r: 6.500 }), svg('circle', { class: 'insignia-line', cx: 28, cy: 25, r: 6.500 }), svg('path', { class: 'insignia-line', d: 'M16 13.500h16' })],
  // operations desk: reticle
  ops: () => [svg('circle', { class: 'insignia-line', cx: 24, cy: 24, r: 7 }), svg('path', { class: 'insignia-line', d: 'M24 12v6M24 30v6M12 24h6M30 24h6' }), svg('circle', { class: 'insignia-dot', cx: 24, cy: 24, r: 1.600 })],
  // command: three bars and a star point
  command: () => [svg('path', { class: 'insignia-line', d: 'M15 30h18M17 25h14M19 20h10' }), svg('path', { class: 'insignia-dot', d: 'M24 11l1.600 3.300 3.600.500-2.600 2.500.600 3.600L24 19.200l-3.200 1.700.600-3.600-2.600-2.500 3.600-.500z' })],
};
export const ADVISORS = Object.freeze(['epi', 'logistics', 'comms', 'diplomat']);
const TONE = { epi: 'cyan', logistics: 'amber', comms: 'green', diplomat: 'violet', ops: 'cyan', command: 'cyan' };

/** insignia('epi' | 'logistics' | 'comms' | 'diplomat' | 'ops' | 'command') → SVGElement */
export function insignia(who) { const k = GLYPHS[who] ? who : 'ops'; return frame(GLYPHS[k](), TONE[k]); }
