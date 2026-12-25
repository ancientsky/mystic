// Spillover diseases: Nipah, MERS, plague, and mpox travelling along human networks. One set per scenario.
import { ev, link, cost, c, then, V, and, or, not, DET, sc, since, at, big, POOR, SICK, add, flag, maybe, news, grant, npi, seed, surv, candour, silence, shortcut, favour, equity } from './dsl.js';

export const ZOONOTIC_EVENTS = [
  // Nipah
  ev('nip_sap', {
    weight: 9, category: 'onehealth', speaker: 'epi', major: true, when: and(DET, sc('nipah')), ...at(SICK),
    choices: [
      c('skirts', [add('t.trust', 0.06), grant('comms', 60), equity()], cost(6)),
      c('ban', [add('t.trust', -0.05), maybe(0.4, [seed(3)])]),
      c('boil', [candour(), add('t.trust', 0.02), grant('comms', 30)]),
    ],
  }),
  ev('nip_bats', {
    weight: 9, category: 'onehealth', speaker: 'epi', major: true, when: and(DET, sc('nipah')), ...at(SICK),
    choices: [
      c('explain', [add('t.infodemic', -0.04), add('credibility', 0.01), flag('gl_saved_roost')]),
      c('night_watch', [add('t.trust', 0.03), surv('ebs', 1), flag('gl_saved_roost')], cost(18)),
      c('look_away', [silence(), seed(5), add('t.trust', 0.02)]),
    ],
  }),
  ev('nip_corridor', {
    weight: 9, category: 'human', speaker: 'epi', when: and(DET, sc('nipah'), since(5)), ...at(SICK),
    choices: [
      c('equip_families', [grant('ppe', 60), add('t.trust', 0.06), equity()], cost(9)),
      c('send_home', [add('t.trust', -0.08), grant('asc', 30)]),
      c('nurses', [grant('surge', 60), grant('ppe', 60), add('t.hcw', 0.05)], cost(24)),
    ],
  }),
  // MERS
  ev('mer_waiting', {
    weight: 9, category: 'health', speaker: 'epi', major: true, when: and(DET, sc('mers')), ...at(SICK),
    choices: [
      c('close_er', [grant('ppe', 60), add('t.trust', -0.02), add('t.econ', -0.01)]),
      c('name_hospitals', [candour(), grant('asc', 60), add('t.rel', -0.1), add('t.trust', 0.04)]),
      c('separate_door', [grant('ppe', 90), grant('surge', 30)], cost(20)),
    ],
  }),
  ev('mer_camel', {
    weight: 9, category: 'onehealth', speaker: 'epi', major: true, when: and(DET, sc('mers')), ...at(or(SICK, V('t.climate', '==', 'arid'))),
    choices: [
      c('tea', [add('t.trust', 0.05), grant('comms', 60)], cost(5)),
      c('vaccinate_camels', [add('credibility', 0.01), add('t.trust', 0.03), flag('gl_one_health')], cost(24)),
      c('statement', [candour(), add('t.trust', -0.04), add('t.rel', -0.05)]),
    ],
  }),
  ev('mer_visitor', {
    weight: 9, category: 'health', speaker: 'epi', when: and(DET, sc('mers'), since(8)), ...at(SICK),
    choices: [
      c('pay_quarantine', [grant('asc', 75), add('t.trust', 0.04)], cost(14)),
      c('threaten', [grant('asc', 30), add('t.trust', -0.05), { op: 'flag', name: 'coerced', x: 1 }]),
      c('trust_them', [add('t.trust', 0.02), maybe(0.4, [seed(8), news('mer_visitor', 'golf', 'bad')])]),
    ],
  }),
  // Plague
  ev('plg_word', {
    weight: 9, category: 'communication', speaker: 'comms', major: true, when: and(DET, sc('plague')), ...at(SICK),
    choices: [
      c('curable', [candour(), add('t.trust', 0.05), add('t.infodemic', -0.04), add('t.alert', 0.1)]),
      c('latin', [silence(), add('t.infodemic', 0.04), add('credibility', -0.01)]),
      c('pharmacies', [grant('tx', 60), add('t.trust', 0.03)], cost(14)),
    ],
  }),
  ev('plg_bones', {
    weight: 9, category: 'society', speaker: 'comms', major: true, when: and(DET, sc('plague')), ...at(SICK),
    choices: [
      c('postpone', [add('t.trust', 0.04), grant('comms', 45)], cost(4)),
      c('forbid', [add('t.trust', -0.07), maybe(0.45, [seed(8), news('plg_bones', 'hills', 'bad')])]),
      c('allow', [seed(10), add('t.trust', 0.03), silence()]),
    ],
  }),
  ev('plg_bus', {
    weight: 9, category: 'borders', speaker: 'logistics', urgent: true, major: true, when: and(DET, sc('plague'), since(5)), ...at(SICK),
    choices: [
      c('pills_on_board', [grant('asc', 45), grant('tx', 45), add('t.trust', 0.04)], cost(8)),
      c('stop_buses', [npi('gatherings', 1, 30), add('t.econ', -0.02), add('t.trust', -0.03)]),
      c('radio_plate', [grant('asc', 20), add('t.infodemic', 0.05), maybe(0.4, [seed(5)])]),
    ],
  }),
  // Mpox
  ev('mpx_name', {
    weight: 9, category: 'communication', speaker: 'comms', major: true, when: and(DET, sc('mpox')), ...at(SICK),
    choices: [
      c('with_them', [candour(), add('t.trust', 0.05), add('t.infodemic', -0.04), grant('uptake', 60), equity()], cost(9)),
      c('everyone_equal', [silence(), seed(20), add('t.infodemic', 0.01)]),
      c('blunt', [candour(), add('t.trust', -0.04), add('t.infodemic', 0.05), flag('gl_stigma')]),
    ],
  }),
  ev('mpx_shelf', {
    weight: 9, category: 'vaccines', speaker: 'diplomat', major: true, when: and(DET, sc('mpox')), ...at(and(SICK, V('t.income', '>=', 3))),
    choices: [
      c('ship_now', [grant('uptake', 90), equity(2), add('solidarity', 0.03), add('t.trust', 0.05)], cost(30)),
      c('ask_owners', [maybe(0.5, [equity(), grant('uptake', 75), news('mpx_shelf', 'released', 'good')], [add('solidarity', -0.02)])], cost(0, 4)),
      c('paperwork', [silence(), add('t.trust', -0.06), seed(15)]),
    ],
  }),
  ev('mpx_text', {
    weight: 9, category: 'health', speaker: 'epi', when: and(DET, sc('mpox'), since(5)), ...at(SICK),
    choices: [
      c('anonymous', [grant('asc', 75), add('t.trust', 0.05), flag('privacy_safeguards')], cost(7)),
      c('demand_names', [grant('asc', 20), add('t.trust', -0.07)]),
      c('venues', [npi('gatherings', 1, 45), add('t.trust', 0.02), add('t.econ', -0.01)]),
    ],
  }),
];
