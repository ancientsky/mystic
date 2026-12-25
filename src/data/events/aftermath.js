// The long tail: exhaustion, money leaving, names on a wall, and the people who come to ask what you knew.
import { ev, link, cost, c, then, V, and, or, not, DET, EBBING, since, flagged, at, big, SICK, add, flag, maybe, news, grant, seed, queue, income, surv, team, candour, silence, shortcut, favour, equity, tally } from './dsl.js';

const HARSH = or(flagged('gl_silence', 5), flagged('redacted_report'), flagged('suppressed_safety'));
const CLEAR = and(not(HARSH), flagged('gl_candour', 5));
const VERDICT = [queue('aft_verdict_hard', 9), queue('aft_verdict_clear', 9), queue('aft_verdict_mixed', 9)];

export const AFTERMATH_EVENTS = [
  // Chain: the inquiry -> the boxes -> one of three verdicts, decided by what you did
  ev('aft_inquiry', {
    weight: 4.5, category: 'governance', speaker: 'diplomat', major: true, when: EBBING,
    choices: [
      c('independent', [candour(), add('credibility', 0.02), add('confidence', -0.01), flag('gl_open_inquiry')], then('aft_boxes', 9)),
      c('friendly', [silence(), favour(), add('confidence', 0.02)], then('aft_boxes', 9)),
      c('later', [silence(), add('credibility', -0.02)]),
    ],
  }),
  link('aft_boxes', {
    category: 'governance', speaker: 'comms',
    choices: [
      c('hand_over', [candour(), add('credibility', 0.02), ...VERDICT]),
      c('redact', [silence(), flag('redacted_report'), add('credibility', -0.03), ...VERDICT]),
      c('annotate', [add('credibility', 0.01), ...VERDICT], cost(6)),
    ],
  }),
  link('aft_verdict_hard', {
    category: 'governance', speaker: 'diplomat', when: HARSH, effects: [add('trust', -0.015), add('confidence', -0.03)],
    choices: [
      c('accept_it', [candour(), add('credibility', 0.03), add('confidence', -0.02), flag('gl_accepted_verdict')]),
      c('dispute', [silence(), add('credibility', -0.04)]),
      c('deputy', [add('credibility', -0.03), add('confidence', 0.03), flag('gl_sacrificed_deputy')]),
    ],
  }),
  link('aft_verdict_clear', {
    category: 'governance', speaker: 'diplomat', when: CLEAR, effects: [add('credibility', 0.03), add('confidence', 0.03)],
    choices: [
      c('page_nine', [candour(), add('trust', 0.01), flag('gl_accepted_verdict')]),
      c('thank_them', [add('confidence', 0.02)]),
      c('fund_findings', [surv('sentinel', 1), flag('gl_reforms')], cost(28)),
    ],
  }),
  link('aft_verdict_mixed', {
    category: 'governance', speaker: 'diplomat', when: and(not(HARSH), not(CLEAR)),
    choices: [
      c('all_of_it', [candour(), add('credibility', 0.02), flag('gl_reforms')], cost(22)),
      c('the_easy_half', [add('confidence', 0.01), silence()]),
      c('launch_event', [add('confidence', 0.02), add('credibility', -0.01)]),
    ],
  }),
  ev('aft_cliff', {
    weight: 4, category: 'economy', speaker: 'logistics', major: true, when: EBBING,
    choices: [
      c('fight', [flag('prep_defended'), add('pc', -8), add('confidence', -0.005)]),
      c('quiet_reserve', [flag('prep_defended'), candour(-1), add('credibility', -0.02)], cost(38)),
      c('take_the_cut', [flag('prep_cut'), add('confidence', 0.03), income('cut', 60)]),
    ],
  }),
  ev('aft_memorial', {
    weight: 3.5, category: 'human', speaker: 'comms', major: true, when: and(EBBING, V('repDeaths', '>', 50)), ...at(SICK, 'max', 't.repCases'),
    choices: [
      c('every_name', [candour(), add('t.trust', 0.05), add('trust', 0.005), flag('gl_named_the_dead')], cost(6)),
      c('confirmed_only', [add('t.trust', -0.02), silence()]),
      c('their_wall', [add('t.trust', 0.03), flag('gl_named_the_dead')]),
    ],
  }),
  // Chain: burnout -> the handover -> an address book
  ev('aft_burnout', {
    weight: 2, category: 'human', speaker: 'epi', major: true, when: and(DET, since(85)),
    choices: [
      c('send_home', [team(-1), add('confidence', -0.005), flag('gl_let_them_rest')], then('aft_handover', 14)),
      c('counsellors', [add('confidence', 0.01), flag('gl_let_them_rest')], { ...cost(13), ...then('aft_handover', 18) }),
      c('one_more_push', [add('credibility', -0.01), tally('gl_burnout')], then('aft_resign', 18)),
    ],
  }),
  link('aft_resign', {
    category: 'human', speaker: 'logistics', effects: [team(-1)],
    choices: [
      c('ask_why', [candour(), add('credibility', 0.01)], then('aft_handover', 14)),
      c('counter_offer', [team(1), tally('gl_burnout')], { ...cost(21), ...then('aft_handover', 14) }),
      c('accept_letter', [], then('aft_handover', 14)),
    ],
  }),
  link('aft_handover', {
    major: false, category: 'human', speaker: 'epi',
    choices: [
      c('training', [surv('ebs', 1), flag('gl_next_generation')], cost(17)),
      c('keep_book', [add('credibility', 0.01)]),
    ],
  }),
  ev('aft_next', {
    weight: 4, category: 'intel', speaker: 'epi', major: true, when: and(EBBING, since(100)), ...at(and(V('t.repCases', '==', 0), big(3e6))),
    choices: [
      c('go_tonight', [team(-1), candour(), add('credibility', 0.02), flag('gl_looked_again')], cost(10)),
      c('ask_them', [add('t.trust', 0.02), flag('gl_looked_again')]),
      c('after_the_holiday', [silence(), flag('gl_missed_the_next')]),
    ],
  }),
];
