// Cell broadcast pack: the mechanic (core.js), the scenes around it (scenes.js, light), and sound cues. The meme events and
// the eggs are exported through ../events-light, so that the locks and the runner stay in one place.
import { ALERT_CORE, CBS_FLAGS, FADE_DAYS } from './core.js';
import { ALERT_SCENES } from './scenes.js';

export { ALERT_CORE, ALERT_SCENES, CBS_FLAGS, FADE_DAYS };
export const TW_ALERT_EVENTS = [...ALERT_CORE, ...ALERT_SCENES];

/** Event id → options for `audio.sfx('alert.cbs', opts)`, played as the card opens (`pages`) or the ticker line arrives. */
const cue = (phones, straggler = false) => ({ sfx: 'alert.cbs', opts: { phones, straggler } });
export const ALERT_CUES = {
  'tw.cb_fresh': cue(12, true), 'tw.cb_tired': cue(6), 'tw.cb_ignored': cue(2),
  'tw.lt_cb_press_room': cue(12, true), 'tw.lt_cb_cinema': cue(12), 'tw.lt_cb_exam': cue(1), 'tw.lt_cb_banquet': cue(12, true),
  'tw.lt_cb_procession': cue(12), 'tw.lt_cb_test': cue(4), 'tw.lt_cb_next_county': cue(4), 'tw.lt_cb_theatre': cue(6),
  'tw.mm_cb_autocorrect': cue(12), 'tw.mm_cb_lunch_here': cue(12, true), 'tw.mm_cb_meter_alert': cue(3), 'tw.mm_cb_four_seconds': cue(1),
};
// 'tw.lt_cb_family_room' has no cue on purpose: that room stays quiet.
