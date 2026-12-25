// People in motion: travel bans, ships, pilgrimages, games, holidays, elections, borders.
import { ev, link, cost, c, then, V, and, or, not, DET, KNOWN, NEW_VAX, since, until, spread, at, big, SICK, RICH, tag, add, flag, maybe, news, seed, npi, grant, queue, candour, silence, equity, favour } from './dsl.js';

const HUMAN = not(tag('vector'));

export const MOVEMENT_EVENTS = [
  // Chain: punish the reporter -> stranded reagents -> the next country thinks twice
  ev('trv_ban', {
    weight: 3, category: 'governance', speaker: 'diplomat', major: true, when: and(DET, spread(2), until(220)),
    ...at(and(SICK, V('t.transp', '>', 0.45), V('t.income', '>=', 2)), 'max', 't.repCases'),
    choices: [
      c('silent', [silence(), add('t.econ', -0.03), add('solidarity', -0.03)], then('trv_stranded', 14)),
      c('oppose', [candour(), add('t.rel', 0.2), add('credibility', 0.01), add('pc', -4), maybe(0.35, [add('solidarity', 0.03), news('trv_ban', 'lifted', 'good')], [queue('trv_stranded', 14)])]),
      c('endorse', [add('solidarity', -0.08), add('t.rel', -0.3), add('t.econ', -0.04), add('confidence', 0.03), flag('variant_ban')], then('trv_stranded', 10)),
    ],
  }),
  link('trv_stranded', {
    category: 'logistics', speaker: 'logistics', ...at(SICK),
    choices: [
      c('charter', [grant('ppe', 60), grant('asc', 60), add('t.rel', 0.1)], cost(15)),
      c('corridor', [maybe(0.6, [grant('asc', 60), add('solidarity', 0.02), flag('gl_health_corridor')], [add('t.hcw', -0.05)])], cost(0, 5)),
      c('wait', [silence(), add('t.hcw', -0.08), add('t.trust', -0.03)]),
    ],
    effects: [queue('trv_next', 48)],
  }),
  link('trv_next', {
    category: 'governance', speaker: 'epi', ...at(and(V('t.repCases', '<', 50), big(4e6), V('t.transp', '>', 0.3))), when: DET,
    choices: [
      c('guarantee', [equity(), add('solidarity', 0.04), grant('asc', 90), flag('gl_reporter_fund')], cost(28)),
      c('duty', [maybe(0.5, [grant('asc', 45), add('credibility', 0.01)], [{ op: 'conceal' }, news('trv_next', 'nothing', 'warn')])]),
      c('leakit', [{ op: 'reveal' }, add('t.rel', -0.35), add('solidarity', -0.03), candour()]),
    ],
  }),
  // Chain: a ship no port will take -> on board -> the inquiry
  ev('trv_ship', {
    weight: 3, category: 'society', speaker: 'logistics', major: true, urgent: true, when: and(DET, HUMAN, until(260)),
    ...at(and(big(5e6), V('t.airPax', '>', 8), V('t.gov', '>', 0.4))),
    choices: [
      c('dock', [add('t.trust', -0.02), seed(3), equity(), candour()], { ...cost(8, 5), ...then('trv_ship_ashore', 20) }),
      c('aboard', [add('t.rel', 0.05), flag('gl_ship_quarantined')], then('trv_ship_aboard', 9)),
      c('nextport', [add('t.rel', 0.1), add('solidarity', -0.04), silence(), flag('gl_ship_turned_away')], then('trv_ship_aboard', 12)),
    ],
  }),
  link('trv_ship_aboard', {
    category: 'health', speaker: 'epi', urgent: true, ...at(big(1)),
    choices: [
      c('evacuate', [seed(3), add('credibility', 0.02)], { ...cost(14), ...then('trv_ship_inquiry', 70) }),
      c('study', [add('credibility', 0.02), grant('asc', 30), flag('gl_ship_studied'), add('trust', -0.01)], then('trv_ship_inquiry', 60)),
      c('hold', [silence(), add('trust', -0.015), add('infodemic', 0.02)], then('trv_ship_inquiry', 50)),
    ],
  }),
  link('trv_ship_ashore', {
    major: false, category: 'society', speaker: 'comms', ...at(big(1)),
    choices: [
      c('thank_town', [add('t.trust', 0.04), add('solidarity', 0.03)]),
      c('clinic', [grant('surge', 90), add('t.trust', 0.05), add('t.rel', 0.1)], cost(8)),
    ],
  }),
  link('trv_ship_inquiry', {
    category: 'governance', speaker: 'diplomat',
    choices: [
      c('publish_log', [candour(), add('credibility', 0.03), add('confidence', -0.01)]),
      c('doctrine', [add('credibility', 0.02), flag('gl_ship_protocol')], cost(7, 3)),
      c('port_state', [add('solidarity', -0.03), silence(), add('confidence', 0.01)]),
    ],
  }),
  // Chain: pilgrimage, before / during / after
  ev('trv_pilgrimage', {
    weight: 3, category: 'society', speaker: 'epi', major: true, when: and(DET, spread(2), or(tag('respiratory'), tag('enteric'), tag('contact'), tag('unknown'))),
    ...at(and(big(1.5e7), V('t.income', '>=', 2), V('t.npi.gatherings', '<', 3))),
    choices: [
      c('postpone', [npi('gatherings', 3, 40), add('t.trust', -0.05), add('t.econ', -0.03), add('pc', -4)], then('trv_pilgrimage_back', 50)),
      c('scale', [npi('gatherings', 1, 30), grant('surge', 45)], { ...cost(20), ...then('trv_pilgrimage_days', 18) }),
      c('elders', [add('t.trust', 0.02), maybe(0.5, [npi('gatherings', 2, 30), add('t.trust', 0.03), news('trv_pilgrimage', 'elders', 'good')], [queue('trv_pilgrimage_days', 18)])], cost(0, 5)),
      c('silent', [silence(), add('t.rel', 0.1)], then('trv_pilgrimage_days', 18)),
    ],
  }),
  link('trv_pilgrimage_days', {
    category: 'health', speaker: 'logistics', urgent: true, ...at(SICK), effects: [seed(5)],
    choices: [
      c('water', [add('t.trust', 0.03), grant('comms', 45)], { ...cost(10), ...then('trv_pilgrimage_back', 16) }),
      c('disperse', [add('t.trust', -0.05), seed(3, 'neighbors'), flag('coerced')], then('trv_pilgrimage_back', 14)),
      c('watch', [seed(5)], then('trv_pilgrimage_back', 14)),
    ],
  }),
  link('trv_pilgrimage_back', {
    category: 'society', speaker: 'epi', ...at(big(1)),
    choices: [
      c('welcome', [add('t.alert', 0.2, 'neighbors'), add('t.trust', 0.02), grant('asc', 45, 'neighbors')], cost(18)),
      c('quarantine', [npi('screening', 3, 30, 'neighbors'), add('t.trust', -0.03), add('t.fatigue', 0.04)]),
      c('letter', [seed(3, 'neighbors'), add('credibility', -0.01)]),
    ],
  }),
  ev('trv_games', {
    weight: 2, category: 'society', speaker: 'diplomat', major: true, when: and(DET, spread(4), or(tag('respiratory'), tag('unknown'), tag('vector'), tag('contact'))),
    ...at(and(RICH, big(8e6)), 'max', 't.tourism'),
    choices: [
      c('go_ahead', [add('t.econ', 0.02), add('pc', 5), favour(), maybe(0.5, [seed(8), news('trv_games', 'cluster', 'bad')], [add('trust', 0.01)])]),
      c('empty', [add('t.econ', -0.02), add('t.trust', 0.01), add('credibility', 0.02)], cost(0, 5)),
      c('postpone', [add('t.econ', -0.04), add('t.rel', -0.2), add('credibility', 0.03), candour()]),
    ],
  }),
  ev('trv_festival', {
    weight: 2.5, category: 'society', speaker: 'comms', major: true, when: and(DET, HUMAN, V('cases7', '>', 100)),
    ...at(and(SICK, big(4e7)), 'max', 't.pop'),
    choices: [
      c('stayput', [npi('gatherings', 2, 25), add('t.fatigue', 0.08), add('t.econ', -0.02), add('t.trust', -0.02)]),
      c('tests', [grant('asc', 30), seed(8), add('t.trust', 0.02)], cost(21)),
      c('blessing', [seed(8), add('t.fatigue', -0.1), add('t.trust', 0.02), silence()]),
    ],
  }),
  ev('trv_election', {
    weight: 2, category: 'governance', speaker: 'diplomat', major: true, when: and(DET, V('cases7', '>', 60)),
    ...at(and(SICK, big(5e6), V('t.transp', '>', 0.35))),
    choices: [
      c('safe_vote', [seed(5), add('t.trust', 0.04), add('t.rel', 0.05)], cost(13)),
      c('postpone', [add('t.trust', -0.05), add('t.fatigue', 0.03), { op: 'flag', name: 'authoritarian', x: 1, add: true }, maybe(0.4, [news('trv_election', 'indefinite', 'bad'), add('solidarity', -0.03)])]),
      c('no_view', [silence(), add('t.infodemic', 0.05), seed(8)]),
    ],
  }),
  ev('trv_seafarers', {
    weight: 1.5, category: 'economy', speaker: 'logistics', when: and(DET, spread(8), V('stringency', '>', 0.08)),
    choices: [
      c('keyworkers', [add('solidarity', 0.03), add('trust', 0.005), equity()], cost(0, 6)),
      c('pay', [add('solidarity', 0.02)], cost(17)),
      c('shipping', [silence(), add('solidarity', -0.02), add('pc', 1), maybe(0.5, [add('credibility', -0.02), news('trv_seafarers', 'strike', 'warn')])]),
    ],
  }),
  ev('trv_scanner', {
    weight: 2, category: 'science', speaker: 'epi', when: and(DET, spread(2)), ...at(and(V('t.airPax', '>', 5), V('t.npi.border', '<', 3))),
    choices: [
      c('approve', [npi('screening', 2, 60), add('t.trust', 0.02), add('t.alert', -0.05)]),
      c('truth', [candour(), add('t.rel', -0.1), add('credibility', 0.02)]),
      c('redirect', [grant('asc', 90), add('t.trust', 0.01)], cost(10, 2)),
    ],
  }),
  ev('trv_passport', {
    weight: 2.5, category: 'society', speaker: 'diplomat', major: true, when: and(or(NEW_VAX, tag('vaccine-preventable')), V('vaxReady', '==', 1), spread(4)),
    choices: [
      c('standard', [add('pc', 3), add('solidarity', -0.05), flag('gl_passport'), { op: 'flag', name: 'authoritarian', x: 1, add: true }]),
      c('domestic_no', [equity(), add('solidarity', 0.04), add('confidence', -0.01)]),
      c('health_only', [add('credibility', 0.02), flag('gl_passport_limited')], cost(6, 4)),
    ],
  }),
];
