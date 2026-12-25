// Filovirus-type haemorrhagic fevers: burials, rings, survivors, and medicine at arm's length.
import { ev, link, cost, c, then, V, and, or, not, DET, HEMO, sc, tag, since, spread, at, big, SICK, add, flag, maybe, news, grant, npi, seed, team, candour, silence, shortcut, equity, progress, setback } from './dsl.js';

export const HAEMORRHAGIC_EVENTS = [
  ev('hem_burial', {
    weight: 10, category: 'society', speaker: 'comms', major: true, when: and(DET, HEMO), ...at(SICK),
    choices: [
      c('forbid', [add('t.trust', -0.08), maybe(0.55, [seed(6), news('hem_burial', 'secret', 'bad')])]),
      c('widow', [add('t.trust', 0.08), grant('comms', 60)], cost(5)),
      c('attend', [add('t.trust', 0.04), seed(3), equity()]),
    ],
  }),
  // Chain: a contact disappears into the city -> the boarding house -> the ring closes, or does not
  ev('hem_contact', {
    weight: 10, category: 'health', speaker: 'epi', major: true, urgent: true, when: and(DET, HEMO, since(6)), ...at(and(SICK, V('t.income', '>=', 3))),
    choices: [
      c('radio_name', [add('t.trust', -0.07), maybe(0.5, [grant('asc', 45)], [seed(3)])], then('hem_house', 9)),
      c('friends', [add('t.trust', 0.03)], { ...cost(4), ...then('hem_house', 6) }),
      c('phone', [grant('asc', 30), { op: 'flag', name: 'authoritarian', x: 1, add: true }, add('t.trust', -0.03)], then('hem_house', 5)),
    ],
  }),
  link('hem_house', {
    category: 'health', speaker: 'epi', urgent: true, ...at(big(1)),
    choices: [
      c('ring', [grant('asc', 60), grant('ppe', 45), add('t.trust', 0.05)], { ...cost(14), ...then('hem_day21', 21) }),
      c('seal', [add('t.trust', -0.08), { op: 'flag', name: 'coerced', x: 1 }, maybe(0.5, [seed(4)])], then('hem_day21', 21)),
      c('move', [grant('surge', 30), add('t.trust', -0.02)], then('hem_day21', 21)),
    ],
  }),
  link('hem_day21', {
    when: sc('ebola'),
    major: false, category: 'human', speaker: 'epi', ...at(big(1)),
    choices: [
      c('dance', [add('t.trust', 0.05), add('confidence', 0.01)]),
      c('next_list', [add('confidence', 0.01)]),
    ],
  }),
  ev('hem_survivor', {
    weight: 8, category: 'human', speaker: 'comms', major: true, when: and(DET, HEMO, since(30)), ...at(SICK),
    choices: [
      c('employ', [add('t.hcw', 0.06), add('t.trust', 0.06), equity(), flag('gl_survivors_hired')], cost(8)),
      c('certificate', [add('t.trust', 0.01), maybe(0.3, [seed(2), news('hem_survivor', 'relapse', 'bad')])]),
      c('clinic', [add('t.trust', 0.04), grant('asc', 60), candour()], cost(16)),
    ],
  }),
  ev('hem_placebo', {
    weight: 8, category: 'science', speaker: 'epi', major: true, when: and(DET, HEMO, since(20)), ...at(SICK),
    choices: [
      c('randomise', [candour(), add('t.trust', -0.04), add('credibility', 0.03), progress('tx.antiviral', 15), progress('tx.mab', 15)]),
      c('everyone', [grant('tx', 60), add('t.trust', 0.04), shortcut()]),
      c('two_active', [progress('tx.antiviral', 8), progress('tx.mab', 8), add('t.trust', 0.02), add('credibility', 0.02)], cost(24)),
    ],
  }),
  ev('hem_child', {
    weight: 7, category: 'human', speaker: 'epi', when: and(DET, HEMO, since(10)), ...at(SICK),
    choices: [
      c('grandmothers', [add('t.trust', 0.06), equity()], cost(5)),
      c('window', [add('t.trust', 0.03), add('t.hcw', 0.03)], cost(12)),
      c('protocol', [add('t.hcw', -0.05), add('t.trust', -0.02)]),
    ],
  }),
];
