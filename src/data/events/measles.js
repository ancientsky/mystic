// Measles and other vaccine-preventable returns: the memory of a disease, and of a needle.
import { ev, link, cost, c, then, V, and, or, not, DET, sc, since, at, big, RICH, POOR, SICK, add, flag, maybe, news, grant, npi, seed, vax, candour, silence, shortcut, equity } from './dsl.js';

const MEASLES = sc('measles');

export const MEASLES_EVENTS = [
  ev('mea_party', {
    weight: 10, category: 'infodemic', speaker: 'comms', major: true, when: and(DET, MEASLES), ...at(and(SICK, V('t.income', '<=', 3))),
    choices: [
      c('grandmother', [add('t.infodemic', -0.05), add('t.trust', 0.03), grant('uptake', 45)], cost(5)),
      c('police', [add('t.trust', -0.05), add('t.infodemic', 0.04)]),
      c('doorstep', [grant('uptake', 60), add('t.trust', 0.02), maybe(0.3, [seed(6)])], cost(14)),
    ],
  }),
  // Chain: a school shuts its gate -> the boy behind it -> the class photograph
  ev('mea_gate', {
    weight: 10, category: 'society', speaker: 'comms', major: true, when: and(DET, MEASLES, since(4)), ...at(and(SICK, V('t.income', '<=', 3))),
    choices: [
      c('exclude', [grant('uptake', 60), add('t.trust', -0.04)], then('mea_boy', 14)),
      c('persuade', [add('t.trust', 0.04), seed(8), grant('comms', 45)], { ...cost(8), ...then('mea_boy', 14) }),
      c('clinic_at_gate', [grant('uptake', 75), add('t.trust', 0.02), equity()], { ...cost(20), ...then('mea_boy', 14) }),
    ],
  }),
  link('mea_boy', {
    category: 'human', speaker: 'epi', ...at(big(1)),
    choices: [
      c('ask_them', [grant('uptake', 60), add('t.infodemic', -0.05), add('t.trust', 0.04)], then('mea_photo', 25)),
      c('publicise', [grant('uptake', 75), add('t.infodemic', -0.04), add('t.trust', -0.05), shortcut()], then('mea_photo', 25)),
      c('leave_alone', [add('t.trust', 0.02)], then('mea_photo', 25)),
    ],
  }),
  link('mea_photo', {
    major: false, category: 'human', speaker: 'comms', ...at(big(1)),
    choices: [
      c('hang_it', [add('confidence', 0.01), add('t.trust', 0.02)]),
      c('registry', [grant('uptake', 90), add('t.trust', 0.03), flag('gl_child_registry')], cost(16)),
    ],
  }),
  ev('mea_fridge', {
    weight: 9, category: 'logistics', speaker: 'logistics', when: and(DET, MEASLES), ...at(and(SICK, V('t.income', '>=', 3))),
    choices: [
      c('revaccinate', [candour(), grant('uptake', 60), vax({ stockMul: 0.9 }), add('t.trust', 0.02)], cost(12)),
      c('solar', [grant('uptake', 90), equity()], cost(30)),
      c('file_it', [silence(), seed(40)]),
    ],
  }),
  ev('mea_vitamin', {
    weight: 9, category: 'health', speaker: 'epi', when: and(DET, MEASLES), ...at(and(SICK, V('t.income', '>=', 3))),
    choices: [
      c('capsules', [grant('tx', 75), grant('surge', 45), equity(), add('t.trust', 0.04)], cost(8)),
      c('vaccine_only', [grant('uptake', 60), add('t.trust', -0.01)]),
      c('food_too', [grant('surge', 90), add('t.trust', 0.07), equity()], cost(28)),
    ],
  }),
  ev('mea_priest', {
    weight: 9, category: 'society', speaker: 'diplomat', major: true, when: and(DET, MEASLES), ...at(SICK),
    choices: [
      c('kitchen', [grant('uptake', 75), add('t.trust', 0.05)], cost(4)),
      c('letter', [candour(), grant('uptake', 30), add('t.trust', 0.01)]),
      c('law', [grant('uptake', 60), add('t.trust', -0.07), { op: 'flag', name: 'coerced', x: 1 }]),
    ],
  }),
];
