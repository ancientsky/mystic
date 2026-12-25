// Pandemic-scale respiratory agents: classrooms, choirs, the air itself, flu lines, the second winter.
import { ev, cost, c, V, and, or, not, DET, RESP, tag, sc, since, spread, tech, at, big, RICH, SICK, add, flag, maybe, news, grant, npi, seed, vax, trials, progress, candour, silence, shortcut, equity } from './dsl.js';

export const RESPIRATORY_EVENTS = [
  ev('rsp_schools', {
    weight: 6, category: 'society', speaker: 'epi', major: true, when: and(DET, RESP, V('cases7', '>', 100)), ...at(and(SICK, V('t.npi.schools', '<', 3), big(5e6))),
    choices: [
      c('close', [npi('schools', 3, 60), add('t.econ', -0.02), add('t.fatigue', 0.05), add('t.trust', -0.01), flag('gl_schools_closed')]),
      c('open_windows', [npi('schools', 1, 60), add('t.trust', 0.03), seed(60)], cost(28)),
      c('youngest', [npi('schools', 2, 60), equity(), add('t.trust', 0.01)]),
    ],
  }),
  ev('rsp_choir', {
    weight: 6, category: 'science', speaker: 'epi', when: and(DET, RESP, since(8)), ...at(SICK),
    choices: [
      c('airborne_now', [candour(), add('credibility', 0.02), npi('masks', 2, 60, 'region'), maybe(0.3, [add('infodemic', 0.02)])]),
      c('case_report', [add('credibility', 0.01)], cost(5)),
      c('unusual_event', [silence(), seed(120), add('credibility', -0.02)]),
    ],
  }),
  ev('rsp_air', {
    weight: 5, category: 'economy', speaker: 'logistics', when: and(DET, RESP, since(70)),
    choices: [
      c('standard', [add('credibility', 0.02), add('trust', 0.01), add('pc', -2), flag('gl_clean_air')], cost(48)),
      c('schools_first', [add('trust', 0.008), equity()], cost(20)),
      c('screens', [add('trust', 0.003), silence()]),
    ],
  }),
  ev('rsp_flu_lines', {
    weight: 9, category: 'logistics', speaker: 'logistics', major: true, when: and(DET, tag('influenza'), since(20), V('vaxReady', '==', 0)),
    choices: [
      c('switch', [...trials('progress', 14), flag('gl_switched_lines'), maybe(0.45, [add('trust', -0.01), news('rsp_flu_lines', 'seasonal', 'bad')])]),
      c('split', [...trials('progress', 7), add('credibility', 0.01)], cost(30)),
      c('wait', [add('credibility', 0.005), silence()]),
    ],
  }),
  ev('rsp_silent', {
    weight: 6, category: 'science', speaker: 'epi', major: true, when: and(DET, RESP, since(25), V('cases7', '>', 200)), ...at(and(SICK, big(5e6))),
    choices: [
      c('test_all', [grant('asc', 90), add('t.trust', -0.01)], cost(40)),
      c('tell_everyone', [candour(), npi('masks', 2, 45), add('t.fatigue', 0.03), add('t.infodemic', 0.03)]),
      c('symptoms_only', [silence(), seed(150)]),
    ],
  }),
  ev('rsp_winter', {
    weight: 6, category: 'society', speaker: 'comms', major: true, when: and(DET, RESP, since(200)), ...at(and(SICK, V('t.fatigue', '>', 0.2), big(5e6)), 'max', 't.fatigue'),
    choices: [
      c('ask_again', [npi('gatherings', 2, 45), add('t.fatigue', 0.08), add('t.trust', -0.03), candour()]),
      c('lighter', [npi('masks', 2, 60), add('t.fatigue', -0.03), seed(100)]),
      c('pay_people', [npi('gatherings', 2, 45), add('t.trust', 0.04), add('t.econ', 0.02), equity()], cost(48)),
    ],
  }),
];
