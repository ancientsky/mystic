// Money, power and liberty: a member walks out, debts fall due, emergency powers settle in.
import { ev, link, cost, c, then, V, and, or, not, DET, tag, tech, since, spread, at, big, POOR, RICH, SICK, EBBING, add, flag, maybe, news, grant, npi, queue, income, seed, reveal, candour, silence, shortcut, favour, equity, tally, flagged } from './dsl.js';

const HARDLINE = { op: 'flag', name: 'authoritarian', x: 1, add: true };

export const POLITICS_EVENTS = [
  ev('pol_exit', {
    weight: 2.5, category: 'governance', speaker: 'diplomat', major: true, when: and(DET, since(80), spread(4)),
    choices: [
      c('dignity', [income('cut', 90), add('credibility', 0.03), add('solidarity', -0.03), candour()], then('pol_exit_day', 60)),
      c('bargain', [favour(), maybe(0.5, [add('credibility', -0.04), news('pol_exit', 'stays')], [income('cut', 90), add('credibility', -0.04)])], { ...cost(0, 6), ...then('pol_exit_day', 60) }),
      c('others', [add('solidarity', 0.05), maybe(0.6, [income('boost', 60)], [income('cut', 90)]), flag('gl_broad_base')], cost(10, 8)),
    ],
  }),
  link('pol_exit_day', {
    category: 'human', speaker: 'comms', when: { v: 'solidarity', op: '<', x: 0.95 },
    choices: [
      c('keep_door', [add('solidarity', 0.03), add('credibility', 0.01)]),
      c('hire_back', [{ op: 'team', x: 1 }, add('pc', -3)], cost(14)),
      c('lower_flag', [add('confidence', 0.01), add('solidarity', -0.02)]),
    ],
  }),
  ev('eco_debt', {
    weight: 2, category: 'economy', speaker: 'diplomat', major: true, when: and(DET, since(70), spread(5)), ...at(and(POOR, big(5e6))),
    choices: [
      c('standstill', [equity(), add('solidarity', 0.03), maybe(0.5, [add('t.econ', 0.05), grant('surge', 90), news('eco_debt', 'agreed', 'good')], [add('pc', -4)])], cost(0, 7)),
      c('pay_salaries', [add('t.hcw', 0.1), add('t.trust', 0.04), equity()], cost(24)),
      c('not_our_table', [silence(), add('t.hcw', -0.08), add('t.econ', -0.02)]),
    ],
  }),
  ev('eco_food', {
    weight: 2, category: 'economy', speaker: 'logistics', major: true, when: and(DET, V('stringency', '>', 0.1), V('economy', '<', 0.97)), ...at(and(V('t.income', '>=', 3), V('t.econ', '<', 0.97), big(6e6))),
    choices: [
      c('green_lanes', [add('t.econ', 0.03), add('t.trust', 0.03), seed(5)], cost(14)),
      c('rations', [add('t.trust', 0.05), add('t.fatigue', -0.08), equity()], cost(27)),
      c('strict', [silence(), add('t.trust', -0.05), add('t.fatigue', 0.1), add('t.econ', -0.02)]),
    ],
  }),
  ev('eco_walkers', {
    weight: 2.5, category: 'economy', speaker: 'epi', major: true, urgent: true, when: DET, ...at(and(SICK, V('t.income', '>=', 3), V('t.stringency', '>', 0.3), big(1.5e7)), 'max', 't.pop'),
    choices: [
      c('buses', [seed(8, 'region'), add('t.trust', 0.04), add('t.rel', 0.05)], cost(13)),
      c('wages', [add('t.trust', 0.05), add('t.econ', 0.02), equity()], cost(29)),
      c('block', [add('t.trust', -0.08), add('t.fatigue', 0.05), HARDLINE, silence(), news('eco_walkers', 'bridge', 'bad')]),
    ],
  }),
  ev('eco_factory', {
    weight: 2, category: 'logistics', speaker: 'logistics', major: true, when: and(DET, spread(3)), ...at(and(SICK, V('t.income', '>=', 2), V('t.income', '<=', 4), big(1e7)), 'max', 't.pop'),
    choices: [
      c('keep_open', [shortcut(), seed(5), add('t.trust', -0.04), flag('gl_factory_open')]),
      c('close', [add('t.trust', 0.04), add('t.econ', -0.02), add('solidarity', -0.02), candour()]),
      c('make_safe', [add('t.trust', 0.03), grant('ppe', 60), flag('gl_factory_safe')], cost(22)),
    ],
  }),
  // Chain: a tracing app -> its second use -> the student
  ev('lib_app', {
    weight: 2.5, category: 'society', speaker: 'epi', major: true, when: and(DET, since(20)), ...at(and(SICK, V('t.transp', '<', 0.65), big(6e6), V('t.income', '<=', 4))),
    choices: [
      c('support', [grant('asc', 120), HARDLINE, flag('gl_app_supported')], then('lib_app_list', 45)),
      c('conditions', [grant('asc', 75), add('credibility', 0.01), flag('privacy_safeguards')], { ...cost(8, 5), ...then('lib_app_list', 70) }),
      c('refuse', [add('t.rel', -0.15), add('trust', 0.005), add('credibility', 0.01)]),
    ],
  }),
  link('lib_app_list', {
    category: 'society', speaker: 'epi', ...at(big(1)),
    choices: [
      c('withdraw', [candour(), add('t.rel', -0.3), add('credibility', 0.03)], then('lib_app_student', 60)),
      c('private', [silence(), maybe(0.35, [add('t.trust', 0.02)], [add('t.trust', -0.04)])], then('lib_app_student', 45)),
      c('data_good', [silence(2), grant('asc', 90), HARDLINE], then('lib_app_student', 45)),
    ],
  }),
  link('lib_app_student', {
    category: 'human', speaker: 'diplomat', ...at(big(1)),
    choices: [
      c('testify', [candour(2), add('t.rel', -0.3), add('trust', 0.015), add('confidence', -0.01)]),
      c('letter', [add('credibility', -0.01), silence()]),
      c('sunset', [add('credibility', 0.03), add('trust', 0.01), flag('gl_data_sunset')], cost(7, 6)),
    ],
  }),
  ev('lib_powers', {
    weight: 2, category: 'governance', speaker: 'diplomat', major: true, when: and(DET, since(45)), ...at(and(V('t.stringency', '>', 0.2), V('t.transp', '<', 0.6), V('t.gov', '<', 0.75), big(4e6))),
    choices: [
      c('sunset', [add('t.rel', -0.1), add('t.trust', 0.03), add('credibility', 0.02)], cost(0, 5)),
      c('public_health', [HARDLINE, add('t.rel', 0.2), add('t.trust', -0.04), favour()], then('lib_powers_later', 80)),
      c('not_mandate', [silence()], then('lib_powers_later', 80)),
    ],
  }),
  link('lib_powers_later', {
    category: 'governance', speaker: 'diplomat', ...at(big(1)),
    choices: [
      c('disown', [candour(), add('t.rel', -0.35), add('credibility', 0.03), add('trust', 0.01)]),
      c('stay_silent', [silence(2), add('trust', -0.015), add('t.trust', -0.06), flag('gl_powers_kept')]),
    ],
  }),
  ev('lib_mother', {
    weight: 2, category: 'human', speaker: 'comms', major: true, when: and(DET, not(tag('vector')), since(20)), ...at(and(SICK, V('t.stringency', '>', 0.08))),
    choices: [
      c('mercy', [add('t.trust', 0.05), add('t.fatigue', -0.04), seed(2), equity()]),
      c('law', [add('t.trust', -0.04), add('t.fatigue', 0.04), HARDLINE]),
      c('farewell', [add('t.trust', 0.05), flag('gl_right_to_farewell')], cost(6)),
    ],
  }),
  ev('lib_prison', {
    weight: 2, category: 'society', speaker: 'epi', major: true, when: and(DET, not(tag('vector'))), ...at(and(SICK, big(4e6), V('t.income', '>=', 2))),
    choices: [
      c('release', [add('t.trust', -0.02), add('t.rel', -0.05), equity(), candour()], cost(0, 3)),
      c('inside', [grant('ppe', 60), grant('surge', 45)], cost(14)),
      c('lock_cells', [seed(5), silence(), HARDLINE, maybe(0.5, [news('lib_prison', 'riot', 'bad'), add('t.trust', -0.04)])]),
    ],
  }),
];
