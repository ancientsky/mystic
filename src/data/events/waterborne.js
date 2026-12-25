// Cholera and other enteric agents: who owns the water, who brought it here, what we call it.
import { ev, link, cost, c, then, V, and, or, not, DET, WATER, sc, since, spread, at, big, SICK, add, flag, maybe, news, grant, npi, seed, vax, reveal, conceal, income, candour, silence, shortcut, favour, equity, tally } from './dsl.js';

export const WATERBORNE_EVENTS = [
  ev('wat_name', {
    weight: 10, category: 'governance', speaker: 'diplomat', major: true, when: and(DET, sc('cholera')), ...at(and(SICK, V('t.transp', '<', 0.6))),
    choices: [
      c('say_it', [candour(), reveal, add('t.rel', -0.25), add('t.trust', 0.02), add('credibility', 0.03)]),
      c('their_word', [silence(), add('t.rel', 0.15), grant('comms', 45)]),
      c('trade_deal', [reveal, add('t.rel', 0.05), add('t.econ', 0.02)], cost(12, 5)),
    ],
  }),
  // Chain: the genome points at a friend -> the letter from downstream -> the apology
  ev('wat_source', {
    weight: 9, category: 'governance', speaker: 'epi', major: true, when: and(DET, WATER, since(18)), ...at(and(SICK, V('t.income', '>=', 3))),
    choices: [
      c('publish', [candour(2), add('solidarity', -0.05), add('credibility', 0.04), add('t.trust', 0.04)], then('wat_letter', 40)),
      c('panel', [add('credibility', -0.01), silence()], then('wat_letter', 40)),
      c('latrines', [npi('wash', 2, 90), silence()], { ...cost(12), ...then('wat_letter', 50) }),
    ],
  }),
  link('wat_letter', {
    category: 'human', speaker: 'comms', ...at(big(1)),
    choices: [
      c('go_in_person', [candour(), add('t.trust', 0.06), add('credibility', 0.02)], then('wat_apology', 50)),
      c('immunity', [silence(2), add('t.trust', -0.08), add('credibility', -0.03), flag('gl_claimed_immunity')], then('wat_apology', 60)),
      c('fund_pipes', [npi('wash', 3, 120), add('t.trust', 0.05), equity()], { ...cost(38), ...then('wat_apology', 60) }),
    ],
  }),
  link('wat_apology', {
    category: 'governance', speaker: 'diplomat', ...at(big(1)),
    choices: [
      c('full', [candour(), add('trust', 0.01), add('t.trust', 0.08), add('confidence', -0.015), flag('gl_apologised')]),
      c('moral_only', [add('t.trust', 0.01), add('credibility', -0.01)]),
      c('compensate', [candour(), equity(), add('t.trust', 0.08), add('credibility', 0.03), flag('gl_apologised')], cost(60)),
    ],
  }),
  ev('wat_tankers', {
    weight: 9, category: 'society', speaker: 'logistics', major: true, when: and(DET, WATER), ...at(and(SICK, V('t.income', '>=', 3))),
    choices: [
      c('chlorinate', [npi('wash', 2, 90), add('t.trust', 0.02), favour()], cost(12)),
      c('seize', [npi('wash', 1, 45), add('t.trust', 0.03), maybe(0.5, [seed(60), add('t.trust', -0.05), news('wat_tankers', 'strike', 'bad')])]),
      c('free_water', [npi('wash', 3, 75), add('t.trust', 0.06), equity()], cost(42)),
    ],
  }),
  ev('wat_one_dose', {
    weight: 9, category: 'health', speaker: 'epi', major: true, when: and(DET, WATER, V('vaxReady', '==', 1), since(10)), ...at(SICK),
    choices: [
      c('one_each', [vax({ stockMul: 1.45 }), shortcut(), add('t.trust', 0.02)]),
      c('two_here', [grant('uptake', 75), add('solidarity', -0.03), add('t.rel', 0.1)]),
      c('buy_more', [vax({ stock: 1.5e6 }), add('solidarity', 0.02)], cost(36)),
    ],
  }),
  ev('wat_salt_sugar', {
    weight: 8, category: 'health', speaker: 'epi', when: and(DET, WATER), ...at(and(SICK, V('t.income', '>=', 3))),
    choices: [
      c('corners', [grant('surge', 90), add('t.trust', 0.05), add('t.hcw', 0.03), equity()], cost(9)),
      c('centre', [grant('surge', 75), grant('ppe', 60)], cost(24)),
      c('leaflets', [add('t.trust', -0.01)]),
    ],
  }),
];
