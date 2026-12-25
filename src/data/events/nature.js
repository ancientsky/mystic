// One Health and compound disasters: flocks, markets, storms, heat, and what a shelter does to an epidemic.
import { ev, link, cost, c, then, V, and, or, not, DET, KNOWN, tag, sc, since, spread, at, big, POOR, SICK, add, flag, maybe, news, grant, npi, queue, seed, surv, team, candour, silence, shortcut, favour, equity, tally } from './dsl.js';

const ANIMAL = or(tag('zoonotic'), tag('influenza'), and(tag('unknown'), KNOWN, not(tag('vector'))));

export const NATURE_EVENTS = [
  // Chain: the cull -> birds that were moved at night -> the season after
  ev('oh_cull', {
    weight: 3.5, category: 'onehealth', speaker: 'epi', major: true, when: and(DET, KNOWN, or(tag('influenza'), sc('nipah'), tag('unknown')), not(tag('vector'))), ...at(and(SICK, V('t.income', '>=', 2), big(4e6))),
    choices: [
      c('full_price', [add('t.trust', 0.05), flag('gl_fair_cull')], { ...cost(28), ...then('oh_cull_season', 75) }),
      c('fast', [add('t.trust', -0.08), add('t.econ', -0.02), shortcut()], then('oh_cull_night', 16)),
      c('vaccinate', [add('t.econ', 0.01), maybe(0.35, [seed(3), news('oh_cull', 'silent', 'warn')])], then('oh_cull_season', 75)),
    ],
  }),
  link('oh_cull_night', {
    category: 'onehealth', speaker: 'logistics', urgent: true, ...at(big(1)), effects: [seed(3, 'neighbors')],
    choices: [
      c('pay_late', [add('t.trust', 0.04), grant('asc', 45)], { ...cost(24), ...then('oh_cull_season', 60) }),
      c('roadblocks', [add('t.trust', -0.05), maybe(0.5, [grant('asc', 30)], [seed(3)])], then('oh_cull_season', 60)),
      c('radio', [maybe(0.5, [add('t.trust', 0.03), grant('asc', 45)], [seed(3)])], then('oh_cull_season', 60)),
    ],
  }),
  link('oh_cull_season', {
    category: 'onehealth', speaker: 'epi', ...at(big(1)),
    choices: [
      c('one_health', [surv('ebs', 1), add('credibility', 0.01), flag('gl_one_health')], cost(21)),
      c('restock', [add('t.econ', 0.02), add('t.trust', 0.02)]),
      c('farmer_network', [add('t.trust', 0.04), grant('asc', 120), flag('gl_farmer_network')], cost(8)),
    ],
  }),
  ev('oh_market', {
    weight: 3, category: 'onehealth', speaker: 'epi', major: true, when: and(DET, ANIMAL), ...at(and(or(SICK, { chance: 0.1 }), V('t.income', '>=', 3), big(6e6))),
    choices: [
      c('close', [add('t.econ', -0.02), add('t.trust', -0.04), maybe(0.45, [seed(3), news('oh_market', 'forest', 'warn')])]),
      c('clean', [add('t.trust', 0.04), npi('hygiene', 2, 90), flag('gl_safer_markets')], cost(14)),
      c('ban_wild', [add('t.trust', -0.01), add('credibility', 0.01), add('pc', -3), flag('gl_wildlife_ban')]),
    ],
  }),
  ev('oh_farm', {
    weight: 3, category: 'onehealth', speaker: 'diplomat', major: true, when: and(DET, or(tag('influenza'), tag('zoonotic'), and(tag('unknown'), KNOWN, not(tag('vector'))))), ...at(and(or(SICK, { chance: 0.1 }), V('t.income', '<=', 4), big(5e6))),
    choices: [
      c('name_company', [candour(), add('t.rel', -0.1), add('t.econ', -0.02), add('credibility', 0.02)]),
      c('workers_first', [grant('asc', 90), add('t.trust', 0.04), equity()], cost(11)),
      c('gentle', [silence(), favour(), grant('asc', 30), maybe(0.4, [seed(3), add('credibility', -0.04), news('oh_farm', 'memo', 'bad')])]),
    ],
  }),
  // Chain: the cyclone -> the shelter -> what the mud left
  ev('dis_cyclone', {
    weight: 1.5, category: 'disaster', speaker: 'logistics', major: true, urgent: true, when: DET, ...at(and(SICK, V('t.climate', '==', 'tropical'), V('t.income', '>=', 3), big(4e6))),
    choices: [
      c('open_all', [seed(5), add('t.trust', 0.05)], then('dis_shelter', 5)),
      c('spaced', [seed(3), add('t.trust', 0.03)], { ...cost(18), ...then('dis_shelter', 5) }),
      c('screen_doors', [seed(3), add('t.trust', -0.04), add('t.infodemic', 0.03)], then('dis_shelter', 5)),
    ],
  }),
  link('dis_shelter', {
    category: 'disaster', speaker: 'epi', ...at(big(1)), effects: [add('t.econ', -0.04), add('t.hcw', -0.05)],
    choices: [
      c('water_first', [grant('comms', 45), add('t.trust', 0.04)], { ...cost(14), ...then('dis_mud', 55) }),
      c('outbreak_first', [grant('asc', 45), add('t.trust', -0.02)], then('dis_mud', 45)),
      c('redeploy', [team(-1), add('t.trust', 0.06), add('solidarity', 0.02), flag('humanitarian_first')], then('dis_mud', 60)),
    ],
  }),
  link('dis_mud', {
    category: 'disaster', speaker: 'logistics', ...at(big(1)),
    choices: [
      c('rebuild', [grant('surge', 120), add('t.hcw', 0.08), add('t.trust', 0.04), equity(), flag('gl_rebuilt_clinic')], cost(28)),
      c('handover', [add('t.trust', -0.02)]),
      c('appeal', [maybe(0.4, [grant('surge', 90), news('dis_mud', 'answered', 'good')], [add('solidarity', -0.02)])], cost(0, 4)),
    ],
  }),
  ev('dis_heat', {
    weight: 1.5, category: 'disaster', speaker: 'epi', major: true, when: and(DET, V('stringency', '>', 0.08)), ...at(and(SICK, big(1e7), V('t.stringency', '>', 0.12))),
    choices: [
      c('cool_rooms', [seed(5), add('t.trust', 0.04), equity()], cost(11)),
      c('stay_home', [add('t.trust', -0.05), add('t.fatigue', 0.05), silence()]),
      c('neighbours', [add('t.trust', 0.03), add('t.fatigue', -0.03), seed(3)]),
    ],
  }),
  ev('dis_quake', {
    weight: 1.5, category: 'disaster', speaker: 'logistics', major: true, urgent: true, when: and(DET, V('teams', '>=', 2)), ...at(and(SICK, V('t.income', '>=', 2), big(6e6))),
    choices: [
      c('all_in', [grant('surge', 60), add('t.trust', 0.07), seed(5), flag('humanitarian_first')], cost(18)),
      c('keep_wards', [grant('ppe', 45), add('t.trust', -0.03)]),
      c('tents', [grant('surge', 45), seed(3), add('t.trust', 0.03)], cost(27)),
    ],
  }),
];
