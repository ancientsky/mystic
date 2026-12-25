// Early signals and verification: what headquarters does while it still does not know.
import { ev, link, c, cost, then, V, and, or, not, DET, KNOWN, until, picked, at, big, add, flag, maybe, news, grant, queue, surv, reveal, conceal, candour, silence, tally, SICK } from './dsl.js';

// The true source country is one candidate among several, so the target never gives the origin away.
const SUSPECT = at(or(and(V('t.isOrigin', '==', 1), { chance: 0.7 }), and(V('t.transp', '<', 0.5), big(8e6), { chance: 0.05 })));

export const SIGNAL_EVENTS = [
  // Chain: the corridor video -> authentic / recycled -> what became of the nurse who filmed it
  ev('sig_video', {
    weight: 3.5, maxDay: 60, category: 'signals', speaker: 'epi', major: true, ...SUSPECT,
    choices: [
      c('file', [silence(), maybe(0.5, [queue('sig_video_true', 18)])]),
      c('verify', [maybe(0.6, [queue('sig_video_true', 5)], [queue('sig_video_false', 5)])], cost(4)),
      c('ask', [add('t.rel', 0.05), maybe(0.45, [conceal, news('sig_video', 'denied', 'warn')], [grant('asc', 60)])]),
      c('alert', [maybe(0.6, [reveal, candour(), add('t.rel', -0.1), queue('sig_video_true', 5)], [add('credibility', -0.04), queue('sig_video_false', 5)])]),
    ],
  }),
  link('sig_video_true', {
    category: 'governance', speaker: 'diplomat', ...at(big(1)),
    effects: [grant('asc', 45)],
    choices: [
      c('refuse', [add('t.rel', -0.15), add('credibility', 0.02), candour()], then('sig_nurse_speaks', 70)),
      c('share', [add('t.rel', 0.15), silence(), flag('gl_gave_up_source')], then('sig_nurse_gone', 45)),
      c('extract', [add('t.rel', -0.1), flag('gl_nurse_safe')], { ...cost(6, 6), ...then('sig_nurse_speaks', 60) }),
    ],
  }),
  link('sig_video_false', {
    category: 'infodemic', speaker: 'comms',
    choices: [
      c('quiet', [add('infodemic', 0.02), silence()]),
      c('correct', [add('infodemic', -0.02), maybe(0.6, [add('credibility', 0.03)], [add('credibility', -0.02)])]),
      c('teach', [add('infodemic', -0.04), add('trust', 0.01)], cost(7)),
    ],
  }),
  link('sig_nurse_gone', {
    category: 'governance', speaker: 'diplomat', urgent: true, ...at(big(1)),
    choices: [
      c('demand', [candour(), add('t.rel', -0.3), add('credibility', 0.01), maybe(0.35, [news('sig_nurse_gone', 'released', 'good'), add('trust', 0.01)], [news('sig_nurse_gone', 'silence', 'bad')])]),
      c('envoy', [maybe(0.5, [news('sig_nurse_gone', 'released', 'good')], [news('sig_nurse_gone', 'silence', 'bad'), silence()])], cost(0, 6)),
      c('noreply', [silence(2), add('credibility', -0.04), flag('gl_nurse_abandoned')]),
    ],
  }),
  link('sig_nurse_speaks', {
    category: 'governance', speaker: 'diplomat', ...at(big(1)),
    choices: [
      c('podium', [candour(), add('credibility', 0.04), add('trust', 0.01), add('t.rel', -0.2), flag('gl_nurse_testified')]),
      c('closed', [add('credibility', 0.01), add('pc', 3)]),
      c('dissuade', [silence(), add('t.rel', 0.1)]),
    ],
  }),
  ev('sig_negative_tests', {
    weight: 2.5, category: 'science', speaker: 'epi', when: and(or(V('detected', '==', 0), until(60))), maxDay: 75, ...SUSPECT,
    choices: [
      c('trust_lab', [maybe(0.5, [add('credibility', -0.02), news('sig_negative_tests', 'missed', 'bad'), silence()])]),
      c('resample', [grant('asc', 75), news('sig_negative_tests', 'repeat')], cost(6)),
      c('case_definition', [add('t.alert', 0.15), maybe(0.35, [add('t.trust', -0.03), news('sig_negative_tests', 'flood', 'warn')], [grant('asc', 60)])]),
    ],
  }),
  ev('sig_pharmacy', {
    weight: 2, maxDay: 90, category: 'signals', speaker: 'epi', ...SUSPECT,
    choices: [
      c('use', [grant('asc', 60), tally('gl_grey_data'), maybe(0.35, [queue('sig_pharmacy_court', 40)])]),
      c('contract', [grant('asc', 90)], cost(13)),
      c('delete', [add('credibility', 0.01), add('trust', 0.005)]),
    ],
  }),
  link('sig_pharmacy_court', {
    major: false, category: 'governance', speaker: 'comms',
    choices: [
      c('apologise', [add('credibility', -0.02), add('trust', 0.01), candour()]),
      c('necessity', [maybe(0.5, [add('credibility', 0.02)], [add('trust', -0.02), add('credibility', -0.04)])]),
      c('settle', [silence()], cost(14)),
    ],
  }),
  // Chain: one careful sentence -> the sentence comes back -> (read again by the inquiry)
  ev('sig_wording', {
    weight: 3.5, category: 'communication', speaker: 'comms', major: true, when: and(DET, until(45), not(KNOWN)),
    choices: [
      c('no_evidence', [add('pc', 3), flag('gl_no_evidence'), maybe(0.65, [queue('sig_wording_quote', 28)])]),
      c('assume', [add('trust', 0.01), add('pc', -3), candour(), maybe(0.3, [add('credibility', -0.03)])], then('sig_wording_thanks', 45)),
      c('unknown', [add('credibility', 0.01), add('infodemic', 0.01)]),
    ],
  }),
  link('sig_wording_quote', {
    category: 'communication', speaker: 'comms', urgent: true, effects: [add('credibility', -0.03)],
    choices: [
      c('defend', [maybe(0.3, [add('credibility', 0.02)], [add('trust', -0.02), add('infodemic', 0.03)])]),
      c('own', [add('trust', 0.015), add('confidence', -0.01), candour(), flag('gl_owned_error')]),
      c('delete', [silence(2), maybe(0.6, [add('credibility', -0.07), add('infodemic', 0.05), news('sig_wording_quote', 'archive', 'bad')])]),
    ],
  }),
  link('sig_wording_thanks', {
    major: false, category: 'communication', speaker: 'epi',
    choices: [
      c('circulate', [add('credibility', 0.02), add('solidarity', 0.01)]),
      c('keep', [add('confidence', 0.02)]),
    ],
  }),
  ev('sig_ai_vendor', {
    weight: 2, maxDay: 120, category: 'signals', speaker: 'logistics',
    choices: [
      c('buy', [surv('ebs', 1), tally('gl_exclusive_intel'), add('solidarity', -0.02)], cost(21)),
      c('open', [maybe(0.5, [surv('ebs', 1), add('solidarity', 0.03), news('sig_ai_vendor', 'opened', 'good')], [news('sig_ai_vendor', 'walked', 'warn')])], cost(0, 7)),
      c('decline', [add('credibility', 0.01)]),
    ],
  }),
  ev('sig_crew', {
    weight: 2, maxDay: 100, category: 'signals', speaker: 'epi', when: DET, ...at(and(V('t.airPax', '>', 5), or(SICK, { chance: 0.1 })), 'max', 't.airPax'),
    choices: [
      c('name', [add('t.econ', -0.02), add('t.alert', 0.15), candour(), add('t.rel', -0.1)]),
      c('trace', [grant('asc', 45), maybe(0.3, [news('sig_crew', 'leak', 'warn'), add('credibility', -0.03)])], cost(6)),
      c('wait', [silence(), maybe(0.5, [add('infodemic', 0.03)])]),
    ],
  }),
];
