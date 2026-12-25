// LIGHT_EVENTS: the ops room breathing out. Dry comedy about systems, paperwork, technology, meetings and the
// commander's own office, plus a few moments of plain wonder.
//
// House rules (tests/events/light.test.mjs enforces what can be enforced):
//  - the joke is never on patients, the dead, grief, poverty, communities, nationalities, faiths, real people or parties,
//    nor on public-health measures themselves;
//  - every scene still asks for a small, real decision;
//  - spacing is data, not luck. Firing raises the flag `lt_rest` and queues a ticker line that lowers it REST days later,
//    so two light scenes are never closer than that. CALM keeps them away from collapse, mass death, and the days after
//    a death-toll milestone (the totals just above each threshold are excluded).
// Running gags are chains of `once` events: each part waits for the one before it and for the rest period.
import { ev, cost, c, V, and, or, not, flagged, DET, KNOWN, EBBING, since, spread, at, big, RICH, POOR, SICK, add, flag, maybe, grant, queue, surv, news, tally, candour } from './dsl.js';

/** Days between two light scenes (minimum). */
export const REST = 60;
const fired = (event) => ({ event });
const above = (n) => not(and(V('repDeaths', '>=', n), V('repDeaths', '<', n * 2)));
/** Shared by everything light: nothing collapsing and no fresh death milestone. */
export const STEADY = [DET, since(9), V('overloaded', '==', 0),
  or(V('repDeaths', '==', 0), V('repDeaths', '>=', 4)), ...[1e3, 1e4, 1e5, 1e6, 1e7].map(above)];
export const receding = (cap) => and(V('rt', '<', 1.05), V('deaths7', '<', cap));
/** Comedy needs a quiet week. */
export const CALM = and(...STEADY, not(flagged('lt_rest')), or(V('deaths7', '<', 300), receding(4000)));
/** The scenes without jokes in them may also come as consolation, once a large wave is going down. */
export const CONSOLE = and(...STEADY, not(flagged('lt_rest')), or(V('deaths7', '<', 300), receding(60000)));
/** Ids of the quiet, non-comic scenes. */
export const WONDER = ['lt_jigsaw', 'lt_stars', 'lt_radio_ship', 'lt_quilt', 'lt_whales', 'lt_snow', 'lt_microscope', 'lt_kites', 'lt_scar', 'lt_night_train', 'lt_eclipse'];
/** Scenes with screens, video calls and dashboards in them stay out of historical campaigns. */
const MODERN = V('era.year', '>=', 2012);

const TICKS = ['lt_tick_vending', 'lt_tick_kettle', 'lt_tick_plant', 'lt_tick_lift', 'lt_tick_form', 'lt_tick_clock', 'lt_tick_pen', 'lt_tick_moth'];
let n = 0;
const scene = (id, gate, choices, o = {}) => ev(id, {
  weight: WONDER.includes(id) ? 5 : 2.4, category: 'light', speaker: 'comms', ...o,
  when: and(WONDER.includes(id) ? CONSOLE : CALM, ...(o.era ? o.era : [MODERN]), ...gate), era: undefined,
  effects: [flag('lt_rest', 1), queue(TICKS[n++ % TICKS.length], REST), tally('lt_seen')],
  choices,
});
const clean = (d) => { const { era, ...rest } = d; return Object.freeze(rest); };

// tiny currencies: nobody wins an epidemic with a stuffed pangolin, but it helps
const cheer = add('confidence', 0.006);
const respect = add('credibility', 0.005);
const goodwill = add('trust', 0.002);
const local = add('t.trust', 0.012);
const eyeroll = add('credibility', -0.004);
const purse = (x) => cost(x);

const next = 4;   // later parts of a running gag come round a little more eagerly
const SCENES = [
  // --- running gag: the vending machine, the building's only reliable system
  scene('lt_vend_only', [since(12)], [c('second', [cheer], purse(2)), c('study', [respect]), c('leave', [])], { speaker: 'logistics' }),
  scene('lt_vend_audit', [fired('lt_vend_only')], [c('sign', [cheer]), c('procure', [eyeroll, add('funds', 3)])], { speaker: 'logistics', weight: next }),
  scene('lt_vend_outage', [fired('lt_vend_audit')], [c('briefing', [respect, goodwill]), c('ups', [cheer], purse(4))], { speaker: 'logistics', weight: next }),
  // --- running gag: the Q-word
  scene('lt_q_word', [since(14)], [c('knock', [cheer]), c('rational', [respect])], { speaker: 'epi' }),
  scene('lt_q_visitor', [fired('lt_q_word')], [c('escort', [cheer, add('pc', -1)]), c('wait', [respect])], { speaker: 'epi', weight: next }),
  scene('lt_q_policy', [fired('lt_q_visitor')], [c('adopt', [cheer]), c('trial', [respect], purse(1))], { speaker: 'epi', weight: next }),
  // --- running gag: the R bet, paid in bubble tea
  scene('lt_bet_open', [KNOWN, since(16)], [c('join', [cheer]), c('referee', [respect])], { speaker: 'epi' }),
  scene('lt_bet_settle', [fired('lt_bet_open'), V('rt', '<', 1.1)], [c('pay', [cheer], purse(1)), c('double', [respect])], { speaker: 'epi', weight: next }),
  scene('lt_bet_auditor', [fired('lt_bet_settle')], [c('disclose', [candour(), cheer]), c('hospitality', [cheer], purse(2))], { speaker: 'logistics', weight: next }),
  // --- running gag: the pangolin
  scene('lt_pang_desk', [since(10)], [c('formalise', [cheer]), c('neutral', [respect])], {}),
  scene('lt_pang_missing', [fired('lt_pang_desk')], [c('amnesty', [cheer]), c('investigate', [respect, add('pc', -1)])], { weight: next }),
  scene('lt_pang_night', [fired('lt_pang_missing'), since(60)], [c('leave_her', [cheer, goodwill]), c('tea', [cheer, flag('gl_let_them_rest')], purse(1))], { speaker: 'epi', weight: next }),
  // --- running gag: a model called after a cat
  scene('lt_cat_model', [KNOWN, since(18)], [c('include', [respect]), c('rename', [cheer]), c('footnote', [])], { speaker: 'epi' }),
  scene('lt_cat_right', [fired('lt_cat_model')], [c('publish', [respect, candour()]), c('feed', [cheer], purse(1))], { speaker: 'epi', weight: next }),
  scene('lt_cat_press', [fired('lt_cat_right')], [c('truth', [respect, goodwill]), c('unavailable', [cheer])], { weight: next }),
  // --- running gag: the fax
  scene('lt_fax_alive', [since(12)], [c('keep', [respect]), c('migrate', [cheer, tally('lt_migrations')], purse(5))], { speaker: 'logistics' }),
  scene('lt_fax_saves', [fired('lt_fax_alive')], [c('thank', [cheer]), c('protocol', [respect], purse(2))], { speaker: 'logistics', weight: next }),
  scene('lt_fax_museum', [fired('lt_fax_saves')], [c('refuse', [cheer]), c('loan', [goodwill])], { speaker: 'logistics', weight: next }),
  // --- running gag: the retired professor
  scene('lt_prof_mail', [since(10)], [c('answer', [respect]), c('folder', []), c('assign', [cheer])], { speaker: 'epi' }),
  scene('lt_prof_right', [fired('lt_prof_mail'), since(35)], [c('credit', [candour(), respect, surv('ebs', 1)], purse(8)), c('quietly', [respect])], { speaker: 'epi', weight: next }),
  scene('lt_prof_visit', [fired('lt_prof_right')], [c('desk', [cheer, respect], purse(1)), c('tour', [goodwill])], { speaker: 'epi', weight: next }),
  // --- running gag: the intern's spreadsheet
  scene('lt_xls_born', [since(20)], [c('support', [respect], purse(4)), c('dont_touch', [cheer]), c('replace', [respect, add('infodemic', 0.004)], purse(12))], { speaker: 'logistics' }),
  scene('lt_xls_colour', [fired('lt_xls_born')], [c('ask', [respect]), c('green', [cheer, eyeroll])], { speaker: 'logistics', weight: next }),
  scene('lt_xls_friday', [fired('lt_xls_colour')], [c('hire', [respect, flag('gl_next_generation')], purse(9)), c('extend', [cheer])], { speaker: 'logistics', weight: next }),
  // --- running gag: the field dog
  scene('lt_dog_adopts', [V('teams', '>=', 1), since(12)], [c('epaulette', [local, cheer]), c('neutral', [respect])], { speaker: 'epi', ...at(and(SICK, V('t.income', '>=', 3), big(1e6))) }),
  scene('lt_dog_manifest', [fired('lt_dog_adopts')], [c('sign', [cheer]), c('query', [respect, eyeroll])], { speaker: 'logistics', weight: next }),
  scene('lt_dog_leaving', [fired('lt_dog_manifest'), since(50)], [c('stay', [local, cheer]), c('photograph', [cheer])], { speaker: 'epi', weight: next, ...at(and(SICK, V('t.income', '>=', 3), big(1e6))) }),
  // --- running gag: the war for meeting room four
  scene('lt_room_war', [since(12)], [c('mediate', [cheer, add('pc', -1)]), c('stairwell', [respect])], { speaker: 'diplomat' }),
  scene('lt_room_treaty', [fired('lt_room_war')], [c('ratify', [cheer]), c('walls', [respect], purse(6))], { speaker: 'diplomat', weight: next }),
  // --- running gag: the noodles
  scene('lt_noodle_call', [spread(3), since(10)], [c('wait', [respect]), c('mute', [cheer])], {}),
  scene('lt_noodle_return', [fired('lt_noodle_call')], [c('ask_her', [respect, surv('ebs', 1)], purse(6)), c('lunch', [cheer])], { weight: next }),
  // --- running gag: the mascot
  scene('lt_mascot_brief', [since(15)], [c('the_child', [goodwill]), c('committee', [cheer], purse(4)), c('no_mascot', [respect])], {}),
  scene('lt_mascot_suit', [fired('lt_mascot_brief')], [c('wear', [goodwill, cheer]), c('volunteer', [goodwill], purse(1))], { weight: next }),
  // --- running gag: less red
  scene('lt_red_curve', [since(14), spread(2)], [c('keep_red', [candour(), respect, add('pc', -1)]), c('teal', [eyeroll, add('pc', 2)]), c('explain', [respect])], { speaker: 'diplomat' }),
  scene('lt_red_palette', [fired('lt_red_curve')], [c('accessible', [respect, goodwill], purse(3)), c('history', [cheer])], { weight: next }),

  // --- one-off comedy: paperwork
  scene('lt_wet_ink', [since(10)], [c('window', [cheer]), c('rule', [respect, add('pc', -2)]), c('wait', [])], { speaker: 'logistics' }),
  scene('lt_acronym', [since(9)], [c('keep', [cheer]), c('rename', [respect, add('pc', -1)])], { speaker: 'diplomat' }),
  scene('lt_taskforces', [since(40)], [c('dissolve', [respect, add('pc', -2)]), c('one_more', [cheer, eyeroll])], { speaker: 'diplomat' }),
  scene('lt_coffee_form', [since(18)], [c('own_pocket', [cheer]), c('comply', [respect]), c('abolish', [cheer, add('pc', -1)])], { speaker: 'logistics' }),
  scene('lt_chair_survey', [since(30)], [c('return_it', [cheer]), c('chairs', [respect, cheer], purse(7))], { speaker: 'logistics' }),
  scene('lt_lanyard', [since(12)], [c('photo', [cheer]), c('stairs', [respect])], { speaker: 'logistics' }),
  scene('lt_font', [since(12)], [c('decide', [respect, add('pc', -1)]), c('both', [cheer])], {}),
  scene('lt_lift', [since(12)], [c('walk', [respect]), c('sign', [cheer], purse(1))], { speaker: 'logistics' }),
  scene('lt_award', [since(60)], [c('cleaner', [cheer, goodwill]), c('skip', [respect]), c('video', [eyeroll, add('pc', 2)])], { speaker: 'diplomat' }),
  scene('lt_portrait', [since(45)], [c('shelf', [cheer]), c('group', [respect, goodwill], purse(2))], { speaker: 'diplomat' }),
  scene('lt_ribbon', [since(20)], [c('school', [local, goodwill]), c('wash_hands', [local, respect])], { speaker: 'diplomat', ...at(and(SICK, big(1e6))) }),
  scene('lt_consultant', [since(35)], [c('thank', [respect]), c('implement', [cheer])], { speaker: 'logistics' }),
  // --- one-off comedy: technology
  scene('lt_typo_virus', [KNOWN, since(9)], [c('correct', [respect, candour()]), c('own_it', [goodwill, maybe(0.3, [add('infodemic', 0.005)])])], {}),
  scene('lt_ai_summary', [since(15)], [c('read_it', [respect]), c('shout', [respect, cheer], purse(2)), c('forward', [eyeroll, maybe(0.4, [add('credibility', -0.012), news('lt_ai_summary', 'canteen', 'warn')])])], { speaker: 'epi' }),
  scene('lt_poster', [since(12)], [c('soap', [goodwill, respect]), c('all_steps', [cheer], purse(3))], {}),
  scene('lt_password', [since(12)], [c('drawer', [cheer, eyeroll]), c('exception', [respect, add('pc', -1)])], { speaker: 'logistics' }),
  scene('lt_timezone', [spread(3), since(10)], [c('rotate', [respect, add('solidarity', 0.004)]), c('utc', [respect])], { speaker: 'diplomat' }),
  scene('lt_reply_all', [since(12)], [c('silence', [respect]), c('potato', [cheer])], { speaker: 'logistics' }),
  scene('lt_autocorrect', [KNOWN, since(12)], [c('print', [cheer]), c('proof', [respect], purse(2))], {}),
  scene('lt_freezer_cake', [since(20)], [c('eat', [cheer]), c('label', [respect])], { speaker: 'epi' }),
  scene('lt_film', [since(60)], [c('one_line', [respect]), c('consult', [add('funds', 8), eyeroll])], {}),
  scene('lt_stress_balls', [since(30)], [c('juggle', [cheer]), c('physio', [cheer, goodwill])], { speaker: 'logistics' }),
  scene('lt_background', [since(10)], [c('leave_it', [goodwill, cheer]), c('blur', [respect])], {}),
  scene('lt_robot', [since(25)], [c('name_it', [cheer]), c('broom', [respect])], { speaker: 'logistics' }),
  scene('lt_simulation', [since(16)], [c('admit', [respect, candour()]), c('laugh', [cheer])], { speaker: 'epi' }),
  // --- lighter, then not only that
  scene('lt_child_question', [KNOWN, since(14)], [c('honest', [goodwill, candour()]), c('ask_lab', [respect, goodwill])], { speaker: 'epi' }),
  scene('lt_hold_music', [since(25)], [c('keep_it', [goodwill, cheer]), c('more_lines', [goodwill, respect], purse(6))], {}),
  scene('lt_jigsaw', [since(18)], [c('last_piece', [cheer, goodwill]), c('next_box', [goodwill], purse(1))], {}),
  scene('lt_recipe', [since(22)], [c('cook', [local, cheer]), c('file', [respect])], { speaker: 'epi', ...at(and(SICK, big(1e6))) }),

  // --- wonder
  scene('lt_stars', [V('teams', '>=', 1), since(15)], [c('look', [cheer]), c('report', [respect])], { speaker: 'epi', ...at(and(SICK, V('t.income', '>=', 3), big(1e6))) }),
  scene('lt_radio_ship', [since(18)], [c('listen', [goodwill, cheer]), c('answer', [cheer, add('solidarity', 0.004)])], { speaker: 'logistics' }),
  scene('lt_quilt', [KNOWN, since(20)], [c('map_it', [local, respect]), c('leave_it', [local, cheer])], { speaker: 'epi', ...at(and(SICK, big(1e6))) }),
  scene('lt_whales', [since(45), V('stringency', '>', 0.05)], [c('share', [goodwill]), c('keep', [cheer])], { speaker: 'epi' }),
  scene('lt_snow', [or(V('month', '<=', 2), V('month', '==', 12))], [c('snowball', [local, cheer]), c('window', [local])], { speaker: 'epi', ...at(and(SICK, V('t.id', '!=', 'TWN'), or(V('t.climate', '==', 'temperate'), V('t.climate', '==', 'continental')))) }),
  scene('lt_microscope', [since(15)], [c('wall', [respect, cheer]), c('school', [goodwill], purse(1))], { speaker: 'epi' }),
  scene('lt_kites', [since(25), V('stringency', '>', 0.05)], [c('photograph', [local, cheer]), c('string', [local, goodwill], purse(1))], { ...at(and(SICK, big(2e6))) }),
  scene('lt_scar', [since(20)], [c('listen', [local, respect]), c('record', [goodwill], purse(2))], { speaker: 'epi', ...at(and(SICK, big(2e6))) }),
  scene('lt_night_train', [since(30), V('stringency', '>', 0.05)], [c('whistle', [local, cheer]), c('timetable', [respect, local])], { speaker: 'logistics', ...at(and(SICK, big(2e6))) }),
  scene('lt_eclipse', [EBBING], [c('outside', [cheer, goodwill]), c('watch_room', [respect])], { speaker: 'epi' }),
];

// --- era variants: they need `era.year`, so they only ever appear in historical campaigns that attach this pack
const during = (a, b) => [V('era.year', '>=', a), V('era.year', '<=', b)];
export const ERA_LIGHT_EVENTS = Object.freeze([
  scene('lt_1918_telegram', [], [c('short', [respect]), c('please', [cheer], purse(1))], { era: during(1890, 1935), speaker: 'logistics' }),
  scene('lt_1918_exchange', [], [c('ask_her', [respect]), c('sweets', [cheer], purse(1))], { era: during(1890, 1935), speaker: 'comms' }),
  scene('lt_1957_carbon', [], [c('last_copy', [respect]), c('typist', [cheer])], { era: during(1945, 1979), speaker: 'logistics' }),
  scene('lt_1998_floppy', [], [c('courier', [respect]), c('label', [cheer])], { era: during(1985, 2002), speaker: 'epi' }),
  scene('lt_2003_pager', [], [c('phone_box', [respect]), c('codebook', [cheer])], { era: during(1995, 2006), speaker: 'epi' }),
  scene('lt_2003_modem', [], [c('nobody_phone', [respect]), c('stairs', [cheer])], { era: during(1995, 2006), speaker: 'logistics' }),
].map((d) => Object.freeze({ ...clean(d), modes: ['global', 'national'] })));

/** Ticker lines without a choice. They mark the end of the rest period and carry on the office's own small soap opera. */
export const LIGHT_TICKS = Object.freeze(TICKS.map((id) => Object.freeze({
  id, titleKey: `events.${id}.title`, bodyKey: `events.${id}.body`, modes: ['global', 'national'], weight: 0, sev: 'info', category: 'light',
  effects: [flag('lt_rest', 0)], choices: [],
})));

/** Everything a campaign has to attach: scenes, era variants, ticker lines. */
export const LIGHT_EVENTS = Object.freeze([...SCENES.map(clean), ...ERA_LIGHT_EVENTS, ...LIGHT_TICKS]);
