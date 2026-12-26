// Easter-egg drawings (src/ui/campaign/egg-props.js) against the pack: round 9's props and slow visuals all have a
// drawing, and the stylesheet gives the five slow visuals an animation that takes seconds and a reduced-motion rule.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { artKeyOf, hasEggArt, ROOM_VISUALS } from '../../src/ui/campaign/egg-props.js';
import { TW_EASTER_EGGS } from '../../src/data/taiwan/events-light/eggs.js';

const PROPS9 = ['spring_roll_double_wrapped', 'pencil_and_rice_dumpling', 'dinosaur_sticker', 'round_plaster', 'ink_pad_and_sanitiser', 'letter_marked_urgent', 'paper_crane_and_pen', 'chalk_and_apple', 'railway_lunch_box', 'basil_pot',
  'mango_plate_untouched', 'pearl_tea_cup', 'egg_standing', 'framed_paper_with_footnote', 'pink_mask_box', 'orange_cat_on_chair', 'brass_key_no_four', 'robot_with_badge', 'steaming_noodle_cup'];
const VIS9 = ['one_slow_gold_bloom', 'morning_grade', 'call_light_once', 'door_line_of_light', 'edge_dim_slow'];

test('eggs: every round-9 prop and slow visual has a drawing, found through the egg that asks for it', () => {
  for (const k of [...PROPS9, ...VIS9]) assert.ok(hasEggArt(k), k);
  for (const k of PROPS9) { const e = TW_EASTER_EGGS.find((x) => x.payload?.prop === k); assert.ok(e, `the pack uses ${k}`); assert.equal(artKeyOf(e), k); }
  for (const k of VIS9) { const e = TW_EASTER_EGGS.find((x) => x.payload?.visual === k); assert.ok(e, `the pack uses ${k}`); assert.equal(artKeyOf(e), k); }
  assert.equal(artKeyOf({ id: 'tw.egg.nothing_here', payload: { prop: 'no_such_prop' } }), null);
  assert.equal(artKeyOf({ id: 'tw.egg.x', payload: { prop: '__proto__' } }), null);
});

test('eggs: the night trigger is local-hour and date-range data the runner can read', () => {
  const e = TW_EASTER_EGGS.find((x) => x.kind === 'night'); assert.ok(e);
  assert.ok(Number.isInteger(e.trigger.hour) && e.trigger.ranges.every((r) => /^\d{4}-\d\d-\d\d$/.test(r[0]) && r[0] <= r[1]));
  const src = readFileSync(new URL('../../src/ui/campaign/eggs.js', import.meta.url), 'utf8'); assert.match(src, /e\.kind === 'night'/);
});

test('eggs: the slow visuals are slow, silent and honour reduced motion', () => {
  const css = readFileSync(new URL('../../styles/campaign-film.css', import.meta.url), 'utf8');
  for (const v of Object.keys(ROOM_VISUALS)) { const m = css.match(new RegExp(`\\.egg-room\\[data-vis='${v}'\\][^}]*animation: [a-z-]+ (\\d+)s`)); assert.ok(m && Number(m[1]) >= 6, `${v} takes ${m?.[1]}s`); }
  assert.match(css, /html\[data-reduced-motion='true'\] \.egg-room[^{]*\{ display: none; \}/);
  assert.match(css, /prefers-reduced-motion: reduce\) \{ \.egg-room \{ display: none; \}/);
  // haunted and slow eggs carry no sound of any kind; the only loud egg sound is the rationed cell broadcast
  for (const e of TW_EASTER_EGGS) if (VIS9.includes(e.payload?.visual) || /haunt|ghost|knock|call_light|noodle|motion_light|room_four|orange_cat/.test(e.id)) { assert.equal(e.payload.sfx, undefined, e.id); assert.equal(e.payload.music, undefined, e.id); }
  const run = readFileSync(new URL('../../src/ui/campaign/eggs.js', import.meta.url), 'utf8'); assert.doesNotMatch(run, /\.sfx\(|new Audio/, 'the egg runner plays no effect itself');
});

test('eggs: the cell broadcast has its props, its cues name real events, and its banner copies nothing', async () => {
  for (const k of ['wooden_wolf_with_phone', 'red_pencil', 'phone_asleep_under_cloth']) { assert.ok(hasEggArt(k), k); assert.ok(TW_EASTER_EGGS.some((e) => e.payload?.prop === k), `the pack uses ${k}`); }
  const { ALERT_CUES, TW_ALERT_EVENTS } = await import('../../src/data/taiwan/events-alert/index.js');
  const { alertEventId } = await import('../../src/ui/campaign/cell-alert.js');
  assert.equal(alertEventId({ type: 'decision', event: 'tw.lt_cb_cinema' }), 'tw.lt_cb_cinema');
  assert.equal(alertEventId({ type: 'news', key: 'events.tw.cb_fresh.title' }), 'tw.cb_fresh');
  assert.equal(alertEventId({ type: 'news', key: 'sim.news.x' }), null);
  for (const [id, cue] of Object.entries(ALERT_CUES)) { assert.equal(cue.sfx, 'alert.cbs'); assert.ok(cue.opts.phones >= 1 && cue.opts.phones <= 24, id); }
  assert.ok(Object.keys(ALERT_CUES).some((id) => TW_ALERT_EVENTS.some((e) => e.id === id)));
  const src = readFileSync(new URL('../../src/ui/campaign/cell-alert.js', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /國家級|Presidential|Emergency Alert|緊急速報|災防告警/, 'our own wording, not a real alert screen');
  assert.doesNotMatch(src, /innerHTML|speak\(/);
});
