// Outbreaks where the state does not reach: corridors, front lines, camps, sanctions, attacks on health workers.
import { ev, link, cost, c, then, V, and, or, DET, since, spread, at, big, SICK, add, flag, maybe, news, seed, grant, income, team, candour, silence, equity, favour, fallen, tally } from './dsl.js';

const FRAGILE = and(V('t.gov', '<', 0.38), V('t.income', '>=', 4), big(3e6));

export const CONFLICT_EVENTS = [
  // Chain: a corridor -> the convoy -> the clinic at the coordinates
  ev('con_corridor', {
    weight: 1.5, category: 'conflict', speaker: 'diplomat', major: true, when: and(DET, since(20)), ...at(and(FRAGILE, or(SICK, { chance: 0.15 }))),
    choices: [
      c('both', [add('t.trust', 0.03), equity(), flag('gl_corridor')], { ...cost(7, 6), ...then('con_convoy', 18) }),
      c('government', [add('t.rel', 0.2), add('t.trust', -0.04), favour(), silence()], then('con_convoy', 18)),
      c('withhold', [add('t.rel', -0.05), seed(3), flag('gl_corridor_refused')]),
    ],
  }),
  link('con_convoy', {
    category: 'conflict', speaker: 'logistics', urgent: true, ...at(big(1)),
    choices: [
      c('pay_toll', [grant('comms', 60), grant('ppe', 60), tally('gl_grey_deals'), maybe(0.4, [add('credibility', -0.05), news('con_convoy', 'toll', 'warn')])], then('con_coordinates', 26)),
      c('wait', [add('t.trust', -0.02), maybe(0.55, [grant('ppe', 60)], [seed(3)])], then('con_coordinates', 34)),
      c('turn_back', [add('t.trust', -0.05), seed(5)]),
    ],
  }),
  link('con_coordinates', {
    category: 'conflict', speaker: 'logistics', urgent: true, ...at(big(1)), effects: [add('t.hcw', -0.12), add('t.trust', -0.03)],
    choices: [
      c('name', [candour(), add('t.rel', -0.35), add('credibility', 0.04), add('solidarity', 0.01)]),
      c('investigate', [add('credibility', 0.01), maybe(0.4, [candour(), news('con_coordinates', 'finding', 'warn')], [silence()])], cost(6, 3)),
      c('stay_working', [silence(), grant('surge', 90), add('t.trust', 0.04), flag('gl_stayed_silent_to_stay')]),
    ],
  }),
  // Chain: an attack on the team -> the terms of return -> the funeral
  ev('con_attack', {
    weight: 1.5, category: 'conflict', speaker: 'logistics', major: true, urgent: true, when: and(DET, since(25), V('teams', '>', 2)),
    ...at(and(SICK, V('t.trust', '<', 0.5), V('t.income', '>=', 3), big(3e6))), effects: [fallen()],
    choices: [
      c('suspend', [seed(3), add('t.trust', -0.02)], then('con_funeral', 9)),
      c('escort', [add('t.trust', -0.08), grant('asc', 60), flag('gl_armed_escort')], then('con_escort', 30)),
      c('sit_down', [maybe(0.6, [add('t.trust', 0.08), news('con_attack', 'return', 'good')], [add('t.trust', -0.02), seed(3)])], { ...cost(4, 4), ...then('con_funeral', 9) }),
    ],
  }),
  link('con_escort', {
    category: 'conflict', speaker: 'epi', ...at(big(1)),
    choices: [
      c('drop_escort', [add('t.trust', 0.05), maybe(0.25, [team(-1), fallen(), news('con_escort', 'ambush', 'bad')])], then('con_funeral', 12)),
      c('keep_escort', [add('t.trust', -0.05), grant('asc', 45), { op: 'flag', name: 'authoritarian', x: 1, add: true }], then('con_funeral', 12)),
      c('local_nurses', [add('t.trust', 0.06), add('t.hcw', 0.05)], { ...cost(11), ...then('con_funeral', 12) }),
    ],
  }),
  link('con_funeral', {
    category: 'human', speaker: 'comms', ...at(big(1)),
    choices: [
      c('go', [add('t.trust', 0.03), add('confidence', 0.01), flag('gl_went_to_funeral')], cost(0, 2)),
      c('family_fund', [add('credibility', 0.02), flag('gl_family_fund')], cost(6)),
      c('statement', [add('credibility', -0.01)]),
    ],
  }),
  ev('con_camp', {
    weight: 1.5, category: 'conflict', speaker: 'epi', major: true, when: and(DET, since(15)), ...at(and(SICK, V('t.income', '>=', 3), V('t.gov', '<', 0.6), big(4e6))),
    choices: [
      c('inside', [grant('surge', 90), seed(3), equity(), add('t.trust', 0.02)], cost(18)),
      c('fence', [add('t.rel', 0.15), seed(5), { op: 'flag', name: 'authoritarian', x: 1, add: true }, silence(), maybe(0.5, [news('con_camp', 'breakout', 'bad'), seed(5, 'neighbors')])]),
      c('relocate', [add('t.rel', -0.15), equity(), maybe(0.5, [add('t.trust', 0.03)], [add('t.trust', -0.05), add('t.infodemic', 0.05)])], cost(8, 5)),
    ],
  }),
  ev('con_sanctions', {
    weight: 2, category: 'conflict', speaker: 'diplomat', major: true, when: and(DET, since(30), spread(3)), ...at(and(SICK, V('t.transp', '<', 0.35), big(8e6))),
    choices: [
      c('exemption', [maybe(0.55, [grant('asc', 120), equity(), news('con_sanctions', 'granted', 'good')], [add('t.hcw', -0.05)])], cost(0, 7)),
      c('third_country', [grant('asc', 90), tally('gl_grey_deals'), maybe(0.35, [income('cut', 60), news('con_sanctions', 'caught', 'bad')])], cost(8)),
      c('comply', [silence(), add('t.rel', -0.2), seed(5), add('solidarity', -0.02)]),
    ],
  }),
];
