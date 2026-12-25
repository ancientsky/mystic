// Small things that reach the operations room. Almost no mechanics: they are here to be read.
import { ev, cost, c, V, and, or, not, DET, KNOWN, EBBING, since, spread, at, big, SICK, add, flag, grant, candour } from './dsl.js';

const small = (id, o) => ev(id, { weight: 1, category: 'human', speaker: 'comms', ...o });

export const QUIET_EVENTS = [
  small('qt_letter', {
    when: and(DET, since(20)), ...at(SICK),
    choices: [c('write_back', [add('t.hcw', 0.02), add('confidence', 0.005)]), c('pin_it', [add('confidence', 0.005)]), c('send_gloves', [grant('ppe', 21), add('t.trust', 0.01)], cost(3))],
  }),
  small('qt_drawing', {
    when: and(DET, since(12)), ...at(SICK),
    choices: [c('frame_it', [add('confidence', 0.005)]), c('answer_her', [add('t.trust', 0.01)])],
  }),
  small('qt_cleaner', {
    speaker: 'logistics', when: and(DET, since(15)),
    choices: [c('sit_down', [add('credibility', 0.005)]), c('add_to_brief', [add('credibility', 0.005), add('trust', 0.002)]), c('say_goodnight', [])],
  }),
  small('qt_chair', {
    speaker: 'epi', when: and(DET, since(40), V('repDeaths', '>', 100)),
    choices: [c('leave_it', [add('confidence', 0.005)]), c('fill_it', [add('credibility', 0.005)])],
  }),
  small('qt_birthday', {
    speaker: 'logistics', when: and(DET, since(25)),
    choices: [c('sing', [add('confidence', 0.005)]), c('send_home', [flag('gl_let_them_rest')])],
  }),
  small('qt_phone', {
    speaker: 'epi', when: and(DET, since(10)), ...at(SICK),
    choices: [c('keep_calling', [add('t.trust', 0.015)]), c('hand_over', [add('confidence', 0.005)])],
  }),
  small('qt_interpreter', {
    speaker: 'diplomat', when: and(DET, KNOWN, since(18)), ...at(SICK),
    choices: [c('use_hers', [candour(), add('t.trust', 0.02)]), c('approved_terms', [add('credibility', 0.003)])],
  }),
  small('qt_empty_ward', {
    speaker: 'epi', when: and(EBBING), ...at(SICK),
    choices: [c('stay_a_minute', [add('t.hcw', 0.02)]), c('make_beds', [add('confidence', 0.005)])],
  }),
  small('qt_radio', {
    when: and(DET, since(30)), ...at(and(SICK, V('t.income', '>=', 3))),
    choices: [c('call_in', [add('t.trust', 0.02), add('t.infodemic', -0.01)]), c('batteries', [grant('comms', 30)], cost(2))],
  }),
  small('qt_window', {
    when: and(DET, since(50)),
    choices: [c('go_home', [add('confidence', 0.003)]), c('one_more_page', [add('credibility', 0.003)])],
  }),
];
