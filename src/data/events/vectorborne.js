// Dengue, yellow fever and arboviral Disease X: smoke for the cameras, water on the roof, paper certificates.
import { ev, cost, c, V, and, or, not, DET, VECTOR, sc, tag, since, spread, at, big, SICK, add, flag, maybe, news, grant, npi, seed, vax, progress, candour, silence, shortcut, favour, equity, tally } from './dsl.js';

export const VECTORBORNE_EVENTS = [
  ev('vec_smoke', {
    weight: 9, category: 'communication', speaker: 'epi', major: true, when: and(DET, VECTOR), ...at(SICK),
    choices: [
      c('smoke', [npi('vector', 1, 45), add('t.trust', 0.03), silence(), add('t.alert', -0.05)]),
      c('buckets', [npi('vector', 2, 90), add('t.trust', -0.01), candour()]),
      c('both', [npi('vector', 3, 75), add('t.trust', 0.03)], cost(26)),
    ],
  }),
  ev('vec_rooftop', {
    weight: 8, category: 'society', speaker: 'epi', major: true, when: and(DET, VECTOR), ...at(and(SICK, V('t.income', '>=', 2))),
    choices: [
      c('fines', [npi('vector', 2, 60), add('t.trust', -0.05), add('t.fatigue', 0.04)]),
      c('lids', [npi('vector', 2, 120), add('t.trust', 0.05), equity()], cost(22)),
      c('schoolchildren', [npi('vector', 1, 90), add('t.trust', 0.04), add('t.fatigue', -0.02)]),
    ],
  }),
  ev('vec_tyres', {
    weight: 8, category: 'governance', speaker: 'diplomat', major: true, when: and(DET, VECTOR, since(12)), ...at(and(SICK, V('t.gov', '<', 0.8))),
    choices: [
      c('name_yard', [candour(), npi('vector', 2, 75), add('t.rel', -0.2), add('t.trust', 0.03)]),
      c('buy_yard', [npi('vector', 2, 90), tally('gl_grey_deals')], cost(18)),
      c('ask_nicely', [silence(), seed(80), add('t.rel', 0.05)]),
    ],
  }),
  ev('vec_release', {
    weight: 8, category: 'science', speaker: 'epi', major: true, when: and(DET, VECTOR, since(35)), ...at(and(SICK, V('t.climate', '==', 'tropical'))),
    choices: [
      c('consent', [npi('vector', 2, 120), add('t.trust', 0.05), progress('vec.novel', 15), flag('gl_consented_release')], cost(24)),
      c('release', [npi('vector', 3, 120), progress('vec.novel', 25), shortcut(), maybe(0.5, [add('t.trust', -0.08), add('t.infodemic', 0.06), news('vec_release', 'swarm', 'bad')])]),
      c('decline', [add('credibility', 0.005)]),
    ],
  }),
  ev('vec_platelets', {
    weight: 8, category: 'health', speaker: 'logistics', when: and(DET, VECTOR, since(15)), ...at(and(SICK, V('t.income', '>=', 3))),
    choices: [
      c('drips', [grant('surge', 75), add('t.hcw', 0.04), candour()], cost(14)),
      c('blood_drive', [grant('surge', 30), add('t.trust', 0.04)]),
      c('triage_text', [grant('comms', 45), add('t.hcw', 0.02), add('t.trust', -0.02)]),
    ],
  }),
  ev('vec_card', {
    weight: 12, category: 'governance', speaker: 'diplomat', major: true, when: and(DET, sc('yfever')), ...at(and(or(SICK, { chance: 0.05 }), V('t.income', '>=', 3))),
    choices: [
      c('amnesty', [grant('uptake', 90), add('t.trust', 0.04), candour()], cost(12)),
      c('arrest', [npi('screening', 2, 60), add('t.trust', -0.03), maybe(0.4, [seed(4, 'neighbors')])]),
      c('digital', [npi('screening', 3, 90), add('pc', -3), flag('gl_digital_card')], cost(28)),
    ],
  }),
  ev('vec_serotest', {
    weight: 12, category: 'science', speaker: 'epi', major: true, when: and(DET, sc('dengue'), V('vaxReady', '==', 1), since(20)), ...at(and(SICK, V('t.income', '>=', 2))),
    choices: [
      c('test_first', [grant('uptake', 45), candour(), add('t.trust', 0.03)], cost(30)),
      c('older_only', [grant('uptake', 60), vax({ stockMul: 0.95 }), add('credibility', 0.01)]),
      c('everyone', [grant('uptake', 90), shortcut(2), maybe(0.45, [add('t.trust', -0.1), add('trust', -0.015), add('t.infodemic', 0.08), news('vec_serotest', 'severe', 'bad')])]),
    ],
  }),
];
