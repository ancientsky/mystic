// Small drawings for the Taiwan easter eggs: the things that turn up on the ops-room desk. Original, brandless,
// built as SVG nodes from a few primitives (no markup strings, no images). Keyed by the egg's short id.
const NS = 'http://www.w3.org/2000/svg';
const K = { ink: '#0b1422', paper: '#f1e8d2', red: '#d8433b', gold: '#f2c14e', green: '#58c27a', leaf: '#2f8f5b', brown: '#8a5a33', steel: '#8fa3b8', dark: '#27364a', cream: '#fff6df', rice: '#f7f3e8', smoke: '#c8d2de', pink: '#f3a6b4', yellow: '#f6d04a', blue: '#5fa8e8' };
const c = (cx, cy, r, f) => ['circle', { cx, cy, r, fill: K[f] }];
const e = (cx, cy, rx, ry, f) => ['ellipse', { cx, cy, rx, ry, fill: K[f] }];
const r = (x, y, w, h, f, rx = 0) => ['rect', { x, y, width: w, height: h, rx, fill: K[f] }];
const p = (d, f, s, w = 1.6) => ['path', { d, fill: f ? K[f] : 'none', ...(s ? { stroke: K[s], 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' } : {}) }];
const desk = r(4, 40, 40, 3, 'dark', 1.5);

const ART = {
  // a small charcoal grill by the window
  moon_grill: [desk, r(12, 26, 24, 7, 'dark', 2), p('M15 33l-3 7M33 33l3 7', null, 'steel'), p('M13 26h22', null, 'steel', 1.2), c(18, 24, 2.2, 'red'), c(24, 23.5, 2.4, 'gold'), c(30, 24, 2.2, 'red'), p('M18 18c-2-3 2-4 0-7M26 17c-2-3 2-4 0-7', null, 'smoke', 1.3), c(38, 9, 4.5, 'cream')],
  red_packets: [desk, r(13, 12, 16, 26, 'red', 2), r(21, 16, 16, 24, 'red', 2), p('M21 23h16', null, 'gold', 1.2), c(29, 23, 2.6, 'gold'), p('M13 19h8', null, 'gold', 1.2)],
  riddle: [p('M24 4v6', null, 'gold', 1.2), e(24, 22, 11, 13, 'red'), p('M17 12h14M17 32h14', null, 'gold', 2), p('M24 10v24M19 11c-3 7-3 15 0 22M29 11c3 7 3 15 0 22', null, 'gold', .8), p('M22 35v7M26 35v7M24 35v9', null, 'gold', 1.1)],
  dumpling_poll: [desk, p('M6 39l8-15 8 15z', 'leaf'), p('M9 34h10M11 30h6', null, 'cream', 1), p('M26 39l8-15 8 15z', 'leaf'), p('M29 34h10M31 30h6', null, 'cream', 1), p('M14 24c0-4 3-4 3-8M34 24c0-4-3-4-3-8', null, 'brown', 1.1)],
  quiet_offering: [desk, r(8, 33, 14, 7, 'brown', 1.5), c(12, 31, 2.6, 'cream'), c(18, 31, 2.6, 'cream'), c(15, 27.5, 2.6, 'cream'), p('M33 40V24', null, 'leaf', 1.4), c(33, 21, 3, 'pink'), c(29.5, 24, 2.4, 'cream'), c(36.5, 24, 2.4, 'cream'), p('M40 40V16', null, 'red', 1), c(40, 14, 1.2, 'gold')],
  mazu_map: [p('M21 6c5 3 9 9 8 17-1 7-4 13-7 19-3-3-6-10-6-18s2-14 5-18z', 'dark'), p('M19 12c-2 4-3 9-2 14 1 4 2 7 4 10', null, 'gold', 1.8), c(18.6, 13, 1.6, 'gold'), c(17.2, 22, 1.6, 'gold'), c(19.4, 31, 1.6, 'gold')],
  solstice_bowl: [desk, p('M9 26h30c0 8-6 13-15 13S9 34 9 26z', 'cream'), p('M9 26h30', null, 'steel', 1.2), c(17, 26, 3.4, 'rice'), c(24, 25, 3.4, 'pink'), c(31, 26, 3.4, 'rice'), p('M19 17c-2-3 2-4 0-7M28 17c-2-3 2-4 0-7', null, 'smoke', 1.3)],
  april_first: [e(24, 29, 10, 13, 'gold'), p('M16 23l16 12M32 23L16 35M15 29h18', null, 'brown', .9), p('M24 17l-5-10 5 4 0-8 0 8 5-4z', 'leaf'), p('M24 17l-8-5M24 17l8-5', null, 'leaf', 2)],
  lunch_box: [desk, r(8, 22, 32, 17, 'brown', 2.5), r(10, 24, 13, 13, 'rice', 1.5), r(25, 24, 13, 6, 'leaf', 1.5), r(25, 31, 13, 6, 'gold', 1.5), c(16.5, 30.5, 1.6, 'red'), p('M12 17l26 4M12 19l26 0', null, 'cream', 1.2)],
  first_of_month: [r(4, 30, 40, 13, 'dark'), c(24, 30, 10, 'gold'), r(4, 30, 40, 13, 'dark'), p('M24 12v-6M11 17l-4-4M37 17l4-4M5 28h-1M44 28h-1', null, 'gold', 1.6), p('M4 30h40', null, 'gold', 1.2)],
  three_blocks: [desk, p('M8 38c0-8 5-12 13-11-1 6-5 10-13 11z', 'red'), p('M40 38c0-8-5-12-13-11 1 6 5 10 13 11z', 'red'), p('M11 35c1-3 3-5 7-6M37 35c-1-3-3-5-7-6', null, 'gold', 1)],
  green_snack: [r(6, 8, 36, 4, 'steel', 1), r(6, 36, 36, 4, 'steel', 1), r(8, 14, 32, 6, 'dark', 1), r(8, 22, 32, 6, 'dark', 1), c(12, 17, 1.2, 'green'), c(12, 25, 1.2, 'green'), r(22, 27, 12, 9, 'green', 1.5), p('M22 29l2-2M34 29l-2-2M25 32h6', null, 'cream', 1)],
  please_note: [r(9, 7, 30, 36, 'paper', 1.5), p('M14 14h20M14 19h20M14 24h9M27 24h7M14 29h20', null, 'dark', 1.2), r(27, 33, 8, 6, 'red', 1)],
  grandma: [c(24, 30, 4, 'gold'), e(24, 20, 4, 8, 'pink'), e(14, 26, 8, 4, 'pink'), e(34, 26, 8, 4, 'pink'), e(17, 20, 4, 8, 'pink'), e(31, 20, 4, 8, 'pink'), p('M10 36c8 5 20 5 28 0', null, 'leaf', 2)],
  pigeon: [r(4, 36, 40, 4, 'steel', 1), e(24, 28, 10, 7, 'smoke'), c(32, 19, 4.6, 'steel'), p('M36 19l5 1.5-5 1.5z', 'gold'), c(33, 18, 1, 'ink'), p('M16 26c4-3 9-3 12 0', null, 'dark', 1.3), p('M22 35v3M27 35v3', null, 'red', 1.2), p('M14 29l-8 4 9 0z', 'dark')],
  phrase_collector: [desk, r(9, 10, 30, 29, 'brown', 2), r(12, 13, 24, 23, 'paper', 1), r(14, 16, 9, 6, 'red', .8), r(25, 16, 9, 6, 'blue', .8), r(14, 25, 9, 6, 'gold', .8), r(25, 25, 9, 6, 'leaf', .8)],
  scooter_monday: [r(4, 34, 40, 9, 'dark'), c(9, 36, 1.8, 'cream'), c(16, 33, 1.8, 'cream'), c(22, 37, 1.8, 'cream'), c(28, 34, 1.8, 'cream'), c(34, 38, 1.8, 'cream'), c(40, 35, 1.8, 'cream'), r(6, 14, 8, 20, 'dark'), r(17, 8, 9, 26, 'dark'), r(30, 17, 9, 17, 'dark'), c(21, 14, .9, 'gold'), c(34, 22, .9, 'gold'), c(10, 20, .9, 'gold')],
  dont_say_it: [desk, r(9, 20, 30, 19, 'brown', 1.5), p('M9 26h30M9 32h30M19 20v19M29 20v19', null, 'dark', 1), e(24, 16, 7, 5, 'yellow'), p('M24 11c1-2 3-2 4-1', null, 'leaf', 1.6)],
  late_shift: [desk, r(10, 22, 9, 17, 'cream', 2), r(11.5, 18, 6, 4, 'steel', 1), r(23, 22, 17, 13, 'yellow', 1), p('M26 26h11M26 29h11M26 32h6', null, 'brown', 1)],
  star: [p('M24 8l4.6 10 10.9 1.2-8.1 7.4 2.3 10.7L24 31.9l-9.7 5.4 2.3-10.7-8.1-7.4 10.9-1.2z', 'gold')],
};
/** Captions for the eggs that bring an object and no line of their own: [zh, en, ja]. */
export const EGG_CAPTIONS = {
  pigeon: ['窗台上有一隻鴿子，看起來是來打卡的。', 'A pigeon is on the window sill. It appears to be clocking in.', '窓辺にハトが一羽。出勤の打刻に来たようです。'],
  quiet_offering: ['走廊的小桌上，多了一包餅乾和一束花。', 'On the small table in the corridor: a packet of biscuits and some flowers.', '廊下の小さな机に、ビスケットと花がひと束。'],
  lunch_box: ['十二點整。桌上出現一個便當。', 'Noon exactly. A lunch box has appeared on the desk.', '正午ちょうど。机に弁当がひとつ。'],
  first_of_month: ['新的一年。先把日期寫對。', 'A new year. Write the date correctly first.', '新しい年。まずは日付を正しく。'],
};
const SHORT = (id) => String(id || '').replace(/^tw\.egg\./, '');
export const hasEggArt = (id) => Object.prototype.hasOwnProperty.call(ART, SHORT(id));

/** eggSvg(id, size) → an <svg> node (decorative; the caller labels it). Unknown ids get the star. */
export function eggSvg(id, size = 48) {
  const k = SHORT(id); const shapes = Object.prototype.hasOwnProperty.call(ART, k) ? ART[k] : ART.star;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 48 48'); svg.setAttribute('width', String(size)); svg.setAttribute('height', String(size)); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('class', 'egg-art'); svg.dataset.art = k;
  for (const [tag, attrs] of shapes) { const n = document.createElementNS(NS, tag); for (const [a, v] of Object.entries(attrs)) n.setAttribute(a, String(v)); svg.append(n); }
  return svg;
}
