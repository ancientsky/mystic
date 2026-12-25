// Health systems at the edge: oxygen, counterfeit supply, triage, care homes, the care nobody is getting.
import { ev, link, cost, c, then, V, and, or, not, DET, tag, since, spread, at, big, POOR, RICH, SICK, add, flag, maybe, news, seed, grant, queue, candour, silence, equity, shortcut, tally } from './dsl.js';

export const HEALTH_EVENTS = [
  // Chain: oxygen -> the black market -> the night the pressure dropped
  ev('hs_oxygen', {
    weight: 3, category: 'health', speaker: 'logistics', major: true, when: and(DET, or(tag('respiratory'), tag('unknown'))),
    ...at(and(V('t.hospLoad', '>', 0.55), V('t.income', '>=', 3)), 'max', 't.hospLoad'),
    choices: [
      c('divert', [grant('oxy', 75), add('t.econ', -0.03), add('t.rel', -0.05)], cost(0, 5)),
      c('plants', [grant('oxy', 150), flag('gl_oxygen_plants')], { ...cost(31), ...then('hs_oxygen_night', 26) }),
      c('ration', [silence(), add('t.hcw', -0.06)], then('hs_oxygen_market', 12)),
    ],
  }),
  link('hs_oxygen_market', {
    category: 'health', speaker: 'comms', ...at(big(1)),
    choices: [
      c('raid', [add('t.trust', -0.03), maybe(0.5, [grant('oxy', 30)], [add('t.infodemic', 0.05)])], then('hs_oxygen_night', 11)),
      c('buy_back', [grant('oxy', 75), tally('gl_grey_deals')], cost(15)),
      c('volunteers', [grant('oxy', 45), add('t.trust', 0.05), add('t.infodemic', 0.02)], then('hs_oxygen_night', 20)),
    ],
  }),
  link('hs_oxygen_night', {
    category: 'health', speaker: 'epi', urgent: true, ...at(big(1)), effects: [add('t.trust', -0.05), add('t.hcw', -0.1)],
    choices: [
      c('names', [candour(), add('credibility', 0.03), add('t.trust', 0.04), add('confidence', -0.01)]),
      c('technical', [silence(), maybe(0.6, [add('t.trust', -0.05), add('infodemic', 0.03), news('hs_oxygen_night', 'logbook', 'bad')])]),
      c('engineers', [grant('oxy', 120), add('t.hcw', 0.05)], cost(20)),
    ],
  }),
  // Chain: counterfeit supply -> the supplier -> the witness
  ev('hs_counterfeit', {
    weight: 2.5, category: 'health', speaker: 'logistics', major: true, when: and(DET, since(25), spread(2)), ...at(and(SICK, V('t.income', '>=', 3))),
    choices: [
      c('recall', [add('t.hcw', -0.03), add('t.trust', 0.02), candour()], { ...cost(14), ...then('hs_supplier', 25) }),
      c('quiet_swap', [silence(), maybe(0.5, [add('t.hcw', -0.1), add('credibility', -0.04), news('hs_counterfeit', 'found', 'bad')])], { ...cost(6), ...then('hs_supplier', 30) }),
      c('keep', [shortcut(), silence(), add('t.hcw', -0.12), seed(3), flag('gl_known_counterfeit')], then('hs_supplier', 40)),
    ],
  }),
  link('hs_supplier', {
    category: 'governance', speaker: 'diplomat',
    choices: [
      c('expose', [candour(), add('credibility', 0.03), add('pc', -5), add('solidarity', -0.01)]),
      c('dismiss_quietly', [silence(), add('confidence', 0.02), maybe(0.4, [add('credibility', -0.06), news('hs_supplier', 'email', 'bad')])]),
      c('audit', [add('credibility', 0.02), flag('gl_supply_audit')], cost(10)),
    ],
  }),
  ev('hs_triage', {
    weight: 3, category: 'health', speaker: 'epi', major: true, urgent: true, when: and(DET), ...at(V('t.hospLoad', '>', 0.7), 'max', 't.hospLoad'),
    choices: [
      c('publish', [candour(), add('credibility', 0.02), add('t.trust', -0.03), add('t.hcw', 0.05), flag('gl_triage_published')]),
      c('confidential', [silence(), add('t.hcw', 0.03), maybe(0.5, [add('t.trust', -0.08), news('hs_triage', 'leak', 'bad')])]),
      c('refuse', [add('t.hcw', -0.12), silence()]),
      c('beds', [grant('surge', 75), add('t.hcw', 0.03)], cost(27)),
    ],
  }),
  ev('hs_carehome', {
    weight: 2.5, category: 'health', speaker: 'epi', major: true, when: and(DET, or(tag('respiratory'), tag('unknown'))), ...at(and(V('t.income', '<=', 3), V('t.hospLoad', '>', 0.5)), 'max', 't.hospLoad'),
    choices: [
      c('discharge', [grant('surge', 45), seed(8), shortcut(), flag('gl_care_homes')]),
      c('test_first', [grant('asc', 45), add('t.hcw', -0.03), add('t.trust', 0.02)], cost(17)),
      c('stepdown', [grant('surge', 60), add('t.trust', 0.02)], cost(31)),
    ],
  }),
  ev('hs_routine', {
    weight: 2.5, category: 'health', speaker: 'epi', major: true, when: and(DET, since(70)), ...at(and(POOR, SICK, big(5e6))),
    choices: [
      c('both', [add('t.trust', 0.04), equity(), flag('gl_routine_protected')], cost(24)),
      c('after', [silence(), add('t.trust', -0.03), flag('gl_routine_lost')]),
      c('swap', [add('t.trust', 0.05), add('t.alert', -0.1), seed(5), equity()]),
    ],
  }),
  ev('hs_recruiters', {
    weight: 2, category: 'health', speaker: 'diplomat', when: and(DET, since(60), spread(6)), ...at(and(POOR, big(4e6), or(SICK, { chance: 0.2 }))),
    choices: [
      c('code', [add('solidarity', -0.02), candour(), equity(), maybe(0.5, [add('t.hcw', 0.06)], [add('pc', -4)])]),
      c('compensate', [add('t.hcw', 0.08), add('t.rel', 0.15)], cost(20)),
      c('free_choice', [add('t.hcw', -0.12), add('t.trust', -0.02)]),
    ],
  }),
  ev('hs_ppe_bid', {
    weight: 2, category: 'logistics', speaker: 'logistics', when: and(DET, spread(5), V('cases7', '>', 300)), ...at(and(POOR, SICK)),
    choices: [
      c('outbid', [grant('ppe', 90), add('t.rel', 0.1)], cost(28)),
      c('pool', [add('solidarity', 0.05), grant('ppe', 45), flag('gl_joint_procurement')], cost(8, 6)),
      c('let_go', [silence(), add('t.hcw', -0.1), add('solidarity', -0.03)]),
    ],
  }),
];
