// Small drawings for the Taiwan easter eggs: the things that turn up on the ops-room desk. Original, brandless,
// built as SVG nodes from a few primitives (no markup strings, no images). Keyed by the egg's short id, or by the
// name of the prop or the visual the egg asks for (round 9). A shape may carry a class for a slow CSS light.
const NS = 'http://www.w3.org/2000/svg';
const K = { ink: '#0b1422', paper: '#f1e8d2', red: '#d8433b', gold: '#f2c14e', green: '#58c27a', leaf: '#2f8f5b', brown: '#8a5a33', steel: '#8fa3b8', dark: '#27364a', cream: '#fff6df', rice: '#f7f3e8', smoke: '#c8d2de', pink: '#f3a6b4', yellow: '#f6d04a', blue: '#5fa8e8', orange: '#e8873a', night: '#131c2e' };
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
  // ---- round 9: by prop name
  spring_roll_double_wrapped: [desk, e(24, 38, 17, 3, 'smoke'), r(8, 24, 14, 9, 'cream', 4.5), r(11, 23, 8, 11, 'paper', 1), p('M11 26h8M11 31h8', null, 'steel', .8), r(26, 24, 14, 9, 'cream', 4.5), r(29, 23, 8, 11, 'paper', 1), p('M29 26h8M29 31h8', null, 'steel', .8), c(8.5, 28.5, 1.6, 'leaf'), c(39.5, 28.5, 1.6, 'leaf')],
  pencil_and_rice_dumpling: [desk, p('M8 37l20-20 4 4-20 20-6 2z', 'yellow'), p('M8 37l-2 6 6-2z', 'cream'), p('M6.6 41.2l-.6 1.8 1.8-.6z', 'ink'), p('M28 17l3-3 4 4-3 3z', 'pink'), p('M27 39l8-15 8 15z', 'leaf'), p('M30 34h10M32 30h6', null, 'cream', 1), p('M35 24v-7', null, 'brown', 1.2)],
  dinosaur_sticker: [c(24, 25, 17, 'cream'), p('M12 31c2-8 7-12 13-12 2-5 7-6 10-3 2 2 1 5-2 5h-3c1 5-1 9-4 10v4h-3v-4h-4v4h-3v-4c-2 0-3 0-4 0z', 'leaf'), c(32.5, 18.5, 1, 'ink'), p('M21 19l2-3 2 3M17 22l2-3 2 3', 'green'), p('M34 37c3-1 5-3 6-6', null, 'steel', 1)],
  round_plaster: [e(24, 26, 19, 14, 'pink'), c(24, 26, 9, 'cream'), r(20, 22, 8, 8, 'paper', 1.5), c(18, 21, .7, 'brown'), c(30, 21, .7, 'brown'), c(18, 31, .7, 'brown'), c(30, 31, .7, 'brown'), p('M15 17c2-2 5-3 9-3', null, 'cream', 1)],
  ink_pad_and_sanitiser: [desk, r(6, 30, 20, 9, 'steel', 1.5), r(8, 28, 16, 4, 'dark', 1), r(9.5, 29, 13, 2, 'brown', .8), r(31, 20, 10, 19, 'smoke', 2), r(34, 14, 4, 6, 'steel', 1), p('M36 14h-6v2', null, 'steel', 1.6), r(33, 26, 6, 7, 'cream', 1), p('M36 28v3M34.5 29.5h3', null, 'green', 1)],
  letter_marked_urgent: [desk, r(7, 17, 34, 22, 'paper', 1.5), p('M7 18l17 12 17-12', null, 'steel', 1.2), p('M7 17h9l-9 9z', 'red'), r(29, 31, 9, 5, 'red', 1), p('M31 33.5h5', null, 'cream', 1)],
  paper_crane_and_pen: [desk, p('M6 30l13-4 5-12 4 12 14-6-10 12-8 2-8-2z', 'cream'), p('M19 26l5 8 4-8M24 14l0 20', null, 'steel', .8), p('M6 30l-3-3', null, 'cream', 1.4), p('M33 39l9-9', null, 'blue', 2.2), p('M42 30l1.5-1.5', null, 'steel', 2.2)],
  chalk_and_apple: [desk, c(18, 29, 10, 'red'), p('M18 20c0-3 1-5 3-6', null, 'brown', 1.4), p('M20 16c3-3 7-2 8 0-3 2-6 2-8 0z', 'leaf'), p('M13 25c1-2 3-3 5-3', null, 'pink', 1.2), r(30, 34, 12, 3.4, 'cream', 1), r(32, 29.5, 10, 3.4, 'yellow', 1), r(29, 38.2, 7, 1.6, 'smoke', .8)],
  railway_lunch_box: [desk, e(24, 37, 16, 3, 'steel'), r(8, 23, 32, 14, 'steel', 2), e(24, 23, 16, 5, 'smoke'), e(24, 23, 13, 3.6, 'rice'), e(21, 22.5, 6, 2.2, 'brown'), c(31, 23, 2.2, 'gold'), c(30.6, 23, 1, 'yellow'), p('M5 16l22 3M6 13l22 4', null, 'brown', 1.2), p('M12 30h24', null, 'smoke', .8)],
  basil_pot: [desk, p('M15 28h18l-3 12H18z', 'brown'), r(13, 26, 22, 3.5, 'brown', 1), p('M24 26v-9', null, 'leaf', 1.4), e(19, 17, 5, 3, 'leaf'), e(29, 17, 5, 3, 'leaf'), e(21, 11, 4, 2.6, 'green'), e(27, 11, 4, 2.6, 'green'), e(24, 7, 3, 2.2, 'green')],
  mango_plate_untouched: [desk, e(22, 34, 17, 5, 'smoke'), e(22, 33, 13, 3.4, 'cream'), r(13, 26, 6, 6, 'gold', 1), r(20, 24, 6, 6, 'yellow', 1), r(27, 26, 6, 6, 'gold', 1), r(17, 29, 6, 5, 'yellow', 1), r(24, 29, 6, 5, 'gold', 1), p('M43 22v17M41 22v5h4v-5', null, 'steel', 1.2)],
  pearl_tea_cup: [desk, p('M14 16h20l-3 24H17z', 'cream'), p('M15.2 24h17.6l-1.9 16H17.1z', 'brown'), r(13, 14, 22, 3, 'smoke', 1.5), p('M27 5l-4 30', null, 'red', 2.6), c(20, 36, 1.7, 'ink'), c(24, 37, 1.7, 'ink'), c(28, 36, 1.7, 'ink'), c(22, 32.5, 1.7, 'ink'), c(26.5, 33, 1.7, 'ink')],
  egg_standing: [desk, e(24, 39.6, 7, 1.2, 'ink'), e(24, 27, 8.5, 12.5, 'cream'), p('M19 22c1-4 3-6 5-7', null, 'paper', 1.4), p('M10 14l2 2M38 14l-2 2M24 8v3', null, 'gold', 1.2)],
  framed_paper_with_footnote: [r(8, 6, 32, 36, 'brown', 2), r(11, 9, 26, 30, 'paper', 1), p('M15 15h18M15 19h18M15 23h18M15 27h11', null, 'dark', 1.2), p('M15 33h8', null, 'steel', .8), p('M15 35.5h14', null, 'steel', .7), p('M33.5 26l0 3M32.2 26.8l2.6 1.4M34.8 26.8l-2.6 1.4', null, 'red', .7)],
  pink_mask_box: [desk, r(7, 22, 34, 17, 'pink', 2), p('M7 26h34', null, 'cream', 1), e(24, 23, 8, 2.2, 'dark'), r(17, 29, 14, 7, 'cream', 2), p('M17 31c-3 0-3 3 0 3M31 31c3 0 3 3 0 3M19 31.5h10M19 33.5h10', null, 'pink', .9)],
  orange_cat_on_chair: [p('M11 39V15h3v14h20V15h3v24h-3v-6H14v6z', 'steel'), r(12, 28, 24, 4, 'dark', 1.5), e(24, 24, 9, 5, 'orange'), c(31, 19, 4.4, 'orange'), p('M28 16l.6-3.4 2.6 2.2M34 16l-.2-3.4-2.4 2', 'orange'), p('M15 24c-3 0-4 3-2 4', null, 'orange', 2), p('M29.8 19.2h1.6M32.8 19.2h1.6', null, 'ink', .8), p('M19 22v4M23 21.5v5', null, 'brown', .9)],
  brass_key_no_four: [desk, c(14, 22, 7, 'gold'), c(14, 22, 2.8, 'ink'), r(20, 20.4, 20, 3.2, 'gold', 1), r(33, 23, 2.6, 5, 'gold', .5), r(37, 23, 2.6, 3.4, 'gold', .5), p('M13 29l-2 6', null, 'steel', 1), r(6, 33, 11, 7, 'paper', 1.5), p('M9 36.5h5', null, 'steel', 1)],
  robot_with_badge: [desk, e(24, 34, 17, 6, 'dark'), e(24, 31, 17, 6, 'steel'), e(24, 30, 12, 3.6, 'smoke'), c(24, 30, 2, 'green'), ['circle', { cx: 9, cy: 32, r: 1.2, fill: K.yellow, class: 'egg-glow' }], p('M24 28v-9', null, 'blue', 1), r(18, 9, 12, 10, 'paper', 1.5), c(22, 13, 1.8, 'steel'), p('M25.5 12.5h3M25.5 15h3M20 17h8', null, 'dark', .8)],
  steaming_noodle_cup: [desk, p('M13 22h22l-3 18H16z', 'cream'), r(11, 20, 26, 3, 'smoke', 1.5), p('M15.6 28h16.8', null, 'red', 2.4), p('M30 20l6-5', null, 'paper', 2.2), p('M18 16c-2-3 2-4 0-8M24 16c-2-3 2-4 0-8M30 12c-1-2 1-3 0-5', null, 'smoke', 1.3), p('M38 30l5-12', null, 'brown', 1.2)],
  // ---- round 10: the cell broadcast
  wooden_wolf_with_phone: [desk, p('M10 39V26l-3-9 6 4h12l5-6 2 6 5 4-2 4h-6v11h-4v-8h-8v8z', 'brown'), c(32, 20.5, 1, 'ink'), p('M13 27h10M14 31h8', null, 'gold', .7), r(34, 27, 6, 10, 'dark', 1.2), r(35, 28.5, 4, 6, 'blue', .5), ['circle', { cx: 37, cy: 25, r: 1.2, fill: K.yellow, class: 'egg-glow' }]],
  red_pencil: [desk, p('M7 38l24-24 5 5-24 24-7 2z', 'red'), p('M7 38l-2 7 7-2z', 'cream'), p('M5.8 43l-.8 2 2-.8z', 'red'), p('M31 14l3-3 5 5-3 3z', 'steel'), r(26, 30, 15, 9, 'paper', 1), p('M28.5 33h10M28.5 36h6', null, 'dark', .9)],
  phone_asleep_under_cloth: [desk, r(13, 31, 22, 8, 'dark', 2), p('M8 40c1-9 6-14 16-14s15 5 16 14c-3-2-5-2-8 0-3-2-5-2-8 0-3-2-5-2-8 0z', 'cream'), p('M16 31c2-2 5-3 8-3', null, 'paper', 1.2), p('M33 17h4l-4 5h4M39 10h3l-3 4h3', null, 'steel', 1.1)],
  // ---- round 9: a small picture for the five slow visuals
  one_slow_gold_bloom: [r(4, 4, 40, 40, 'night', 4), p('M24 24l0-13M24 24l9-9M24 24l13 0M24 24l9 9M24 24l0 12M24 24l-9 9M24 24l-13 0M24 24l-9-9', null, 'gold', 1.2), c(24, 24, 2.2, 'yellow'), c(24, 9, 1, 'gold'), c(35, 13, 1, 'gold'), c(39, 24, 1, 'gold'), c(13, 13, 1, 'gold'), c(9, 24, 1, 'gold'), p('M6 41h36', null, 'dark', 2)],
  morning_grade: [r(6, 6, 36, 34, 'dark', 2), r(9, 9, 30, 28, 'blue', 1), r(9, 26, 30, 11, 'pink', 0), ['circle', { cx: 24, cy: 30, r: 7, fill: K.gold, class: 'egg-glow' }], r(9, 30, 30, 7, 'night', 0), p('M24 9v28M9 23h30', null, 'dark', 1.4), r(4, 40, 40, 3, 'dark', 1.5)],
  call_light_once: [r(4, 4, 40, 40, 'night', 4), r(15, 16, 18, 27, 'dark', 1), r(17, 18, 14, 23, 'steel', .5), r(20, 21, 8, 7, 'night', .5), c(28.5, 31, 1.1, 'gold'), ['circle', { cx: 24, cy: 10, r: 5, fill: K.gold, opacity: .22, class: 'egg-glow' }], ['circle', { cx: 24, cy: 10, r: 2.2, fill: K.cream, class: 'egg-glow' }]],
  door_line_of_light: [r(4, 4, 40, 40, 'night', 4), r(14, 9, 20, 31, 'dark', 1), r(16, 11, 16, 27, 'ink', .5), c(29, 26, 1.1, 'steel'), ['rect', { x: 13, y: 40, width: 22, height: 1.8, rx: .9, fill: K.gold, class: 'egg-glow' }], ['path', { d: 'M13 42h22l5 2H8z', fill: K.gold, opacity: .18, class: 'egg-glow' }]],
  edge_dim_slow: [r(4, 4, 40, 40, 'night', 4), r(6, 6, 36, 3, 'dark', 1), r(20, 9, 8, 3, 'steel', 1), ['path', { d: 'M21 12h6l9 28H12z', fill: K.cream, opacity: .2, class: 'egg-glow' }], ['circle', { cx: 24, cy: 12, r: 1.6, fill: K.yellow, class: 'egg-glow' }], p('M8 40h32', null, 'dark', 2)],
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
/** artKeyOf(egg) → the drawing for an egg: its own, else its prop's, else its visual's; null when there is none. */
export function artKeyOf(egg) {
  const p = egg?.payload || {};
  for (const k of [egg?.id, p.prop, p.visual]) if (typeof k === 'string' && k !== 'star' && hasEggArt(k)) return SHORT(k);
  return null;
}
/** Visuals that light the whole room for a moment (slow, never a flash), and the one that waits for the player's hand. */
export const ROOM_VISUALS = { one_slow_gold_bloom: 9000, morning_grade: 12000, edge_dim_slow: 0 };

/** eggSvg(id, size) → an <svg> node (decorative; the caller labels it). Unknown ids get the star. */
export function eggSvg(id, size = 48) {
  const k = SHORT(id); const shapes = Object.prototype.hasOwnProperty.call(ART, k) ? ART[k] : ART.star;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 48 48'); svg.setAttribute('width', String(size)); svg.setAttribute('height', String(size)); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('class', 'egg-art'); svg.dataset.art = k;
  for (const [tag, attrs] of shapes) { const n = document.createElementNS(NS, tag); for (const [a, v] of Object.entries(attrs)) n.setAttribute(a, String(v)); svg.append(n); }
  return svg;
}
