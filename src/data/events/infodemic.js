// Rumour, blame and the microphone: deepfakes, scapegoats, platforms, forecasts, and saying it wrong on air.
import { ev, link, cost, c, then, V, and, or, not, DET, KNOWN, tag, since, spread, flagged, at, big, RICH, SICK, add, flag, maybe, news, grant, npi, queue, team, seed, candour, silence, shortcut, equity, tally } from './dsl.js';

export const INFODEMIC_EVENTS = [
  ev('inf_deepfake', {
    weight: 2.5, category: 'infodemic', speaker: 'comms', major: true, urgent: true, when: and(DET, since(25), V('infodemic', '>', 0.06)),
    choices: [
      c('live', [add('credibility', 0.02), add('infodemic', -0.02), candour()], { ...cost(0, 3), ...then('inf_liar', 70) }),
      c('takedown', [maybe(0.5, [add('infodemic', -0.03)], [add('infodemic', 0.04), news('inf_deepfake', 'mirrors', 'warn')]), tally('platform_moderation')], then('inf_liar', 70)),
      c('ignore', [add('infodemic', 0.05), add('trust', -0.01)]),
    ],
  }),
  link('inf_liar', {
    category: 'infodemic', speaker: 'comms',
    choices: [
      c('admit', [candour(2), add('credibility', 0.02), add('confidence', -0.02), add('solidarity', -0.02)]),
      c('call_fake', [silence(2), add('confidence', 0.01), maybe(0.5, [add('credibility', -0.12), add('trust', -0.03), add('infodemic', 0.06), news('inf_liar', 'verified', 'bad')]), flag('gl_called_it_fake')]),
      c('no_comment', [silence(), add('credibility', -0.02)]),
    ],
  }),
  // Chain: blame finds a neighbourhood -> the sick go into hiding -> the street a year later
  ev('inf_scapegoat', {
    weight: 3, category: 'society', speaker: 'comms', major: true, when: and(DET, spread(2)), ...at(and(SICK, big(5e6), V('t.infodemic', '>', 0.05))),
    choices: [
      c('stand_there', [candour(), add('t.trust', 0.03), add('t.infodemic', -0.04), add('pc', -2)], then('inf_hidden', 25)),
      c('data_only', [add('credibility', -0.01), silence(), tally('gl_stigma')], then('inf_hidden', 14)),
      c('withhold', [add('t.trust', -0.02), add('t.infodemic', 0.04), add('credibility', -0.01)], then('inf_hidden', 20)),
    ],
  }),
  link('inf_hidden', {
    category: 'society', speaker: 'epi', ...at(big(1)), effects: [seed(3)],
    choices: [
      c('their_own', [grant('comms', 120), add('t.trust', 0.06), equity()], { ...cost(10), ...then('inf_street', 80) }),
      c('sweep', [grant('asc', 45), add('t.trust', -0.08), flag('coerced'), tally('gl_stigma'), { op: 'flag', name: 'authoritarian', x: 1, add: true }], then('inf_street', 80)),
      c('amnesty', [grant('asc', 60), add('t.trust', 0.02), add('t.rel', -0.1)], { ...cost(0, 5), ...then('inf_street', 80) }),
    ],
  }),
  link('inf_street', {
    major: false, category: 'human', speaker: 'comms', ...at(big(1)),
    choices: [
      c('eat', [add('t.trust', 0.04), add('t.infodemic', -0.03)]),
      c('apology', [candour(), add('t.trust', 0.05), add('credibility', 0.02), add('confidence', -0.005)]),
      c('move_on', []),
    ],
  }),
  ev('inf_platform', {
    weight: 2, category: 'infodemic', speaker: 'comms', major: true, when: and(DET, V('infodemic', '>', 0.12)),
    choices: [
      c('labels', [add('infodemic', -0.05), tally('platform_moderation')], then('inf_platform_wrong', 40)),
      c('removal', [add('infodemic', -0.09), tally('platform_moderation', 2), add('trust', -0.005)], then('inf_platform_wrong', 28)),
      c('hands_off', [add('infodemic', 0.04), add('credibility', 0.01)]),
    ],
  }),
  link('inf_platform_wrong', {
    category: 'infodemic', speaker: 'epi',
    choices: [
      c('restore', [candour(), add('credibility', 0.03), add('infodemic', 0.01)]),
      c('appeals', [add('credibility', 0.02), add('trust', 0.005)], cost(8)),
      c('collateral', [silence(), add('trust', -0.015), add('credibility', -0.03)]),
    ],
  }),
  ev('inf_celebrity', {
    weight: 2, category: 'infodemic', speaker: 'comms', when: and(DET, since(15), V('infodemic', '>', 0.05)),
    choices: [
      c('invite', [maybe(0.55, [add('infodemic', -0.05), add('trust', 0.01), news('inf_celebrity', 'changed', 'good')], [add('infodemic', 0.03)])], cost(2, 2)),
      c('rebut', [maybe(0.5, [add('credibility', 0.02)], [add('infodemic', 0.05), news('inf_celebrity', 'fans', 'warn')])]),
      c('others', [add('infodemic', -0.02)], cost(8)),
    ],
  }),
  // Chain: the worst-case line -> it did not happen -> nobody listens
  ev('com_forecast', {
    weight: 3, category: 'communication', speaker: 'epi', major: true, when: and(DET, KNOWN, since(18), V('daysSinceDetection', '<=', 220)),
    choices: [
      c('worst', [add('pc', 6), add('fatigue', -0.04), add('infodemic', 0.02), flag('gl_showed_worst')], then('com_forecast_wrong', 45)),
      c('range', [candour(), add('credibility', 0.02), add('confidence', -0.005)], then('com_forecast_wrong', 50)),
      c('shelve', [silence(), maybe(0.5, [add('credibility', -0.04), add('infodemic', 0.03), news('com_forecast', 'leak', 'bad')])]),
    ],
  }),
  link('com_forecast_wrong', {
    category: 'communication', speaker: 'epi',
    choices: [
      c('paradox', [maybe(0.5, [add('credibility', 0.03)], [add('credibility', -0.02), add('fatigue', 0.02)])]),
      c('miss', [candour(), add('credibility', 0.02), add('confidence', -0.01)], then('com_forecast_last', 60)),
      c('modeller', [silence(), add('confidence', 0.01), add('credibility', -0.02), flag('gl_blamed_modeller')], then('com_forecast_last', 50)),
    ],
  }),
  link('com_forecast_last', {
    category: 'science', speaker: 'epi',
    choices: [
      c('back_her', [candour(), add('credibility', 0.02), add('pc', -4), add('fatigue', -0.03)]),
      c('soften', [silence(), add('confidence', 0.01), maybe(0.5, [add('credibility', -0.04)])]),
      c('others_models', [add('credibility', 0.02), add('trust', 0.005), flag('gl_forecast_hub')], cost(13)),
    ],
  }),
  ev('com_onair', {
    weight: 2.5, category: 'communication', speaker: 'comms', urgent: true, when: and(DET, since(12)),
    choices: [
      c('agree', [candour(), add('credibility', 0.03), add('confidence', -0.01)]),
      c('close_ranks', [add('confidence', 0.02), maybe(0.5, [add('credibility', -0.05), news('com_onair', 'resigns', 'warn')])]),
      c('show_debate', [add('trust', 0.01), maybe(0.4, [add('infodemic', 0.04)], [add('infodemic', -0.02)])], cost(4)),
    ],
  }),
  ev('com_reversal', {
    weight: 2.5, category: 'communication', speaker: 'comms', major: true, when: and(DET, since(35), or(tag('respiratory'), tag('unknown'))),
    choices: [
      c('we_were_wrong', [candour(), add('credibility', -0.01), add('trust', 0.015), npi('masks', 2, 30, 'all'), flag('gl_owned_error')]),
      c('evolved', [npi('masks', 2, 30, 'all'), add('credibility', -0.03), add('infodemic', 0.02)]),
      c('hold_line', [silence(), add('credibility', -0.02), add('trust', -0.01)]),
    ],
  }),
  ev('com_deputy', {
    weight: 2.5, category: 'communication', speaker: 'comms', major: true, when: and(DET, since(50), V('stringency', '>', 0.06)),
    choices: [
      c('dismiss', [candour(), add('trust', 0.01), add('confidence', -0.005), team(-1)]),
      c('fine', [add('trust', -0.01), add('credibility', -0.01)]),
      c('defend', [silence(), add('trust', -0.035), add('fatigue', 0.06), add('credibility', -0.05), flag('gl_one_rule_for_us')]),
    ],
  }),
];
