// The politics of telling and being told: IHR notification, sample sovereignty, the Emergency Committee, the accord.
import { ev, link, cost, c, then, V, and, or, not, DET, EBBING, since, until, spread, picked, at, big, POOR, SICK, add, flag, maybe, news, grant, queue, income, trials, reveal, conceal, seed, candour, silence, equity, favour, flagged, tag, TRIALS } from './dsl.js';

export const GOVERNANCE_EVENTS = [
  // Chain: "after the summit" -> the dates surface -> the minister testifies
  ev('ihr_delay', {
    weight: 3, category: 'governance', speaker: 'diplomat', major: true, urgent: true, when: and(DET, until(120)),
    ...at(and(SICK, big(3e6), V('t.transp', '<', 0.75))),
    choices: [
      c('wait', [add('t.rel', 0.2), add('pc', 5), silence(), conceal, favour()], then('ihr_delay_exposed', 32)),
      c('refuse', [add('t.rel', -0.2), add('credibility', 0.03), candour(), reveal]),
      c('neighbours', [add('t.alert', 0.2, 'neighbors'), maybe(0.5, [add('t.rel', -0.15), news('ihr_delay', 'leak', 'warn')], [add('t.rel', 0.05)])], { ...cost(0, 5), ...then('ihr_delay_exposed', 50) }),
    ],
  }),
  link('ihr_delay_exposed', {
    category: 'governance', speaker: 'comms', ...at(big(1)), effects: [reveal, add('credibility', -0.02)],
    choices: [
      c('procedure', [maybe(0.4, [add('credibility', 0.01)], [add('credibility', -0.04), add('infodemic', 0.02)])], then('ihr_delay_minister', 60)),
      c('letters', [candour(), add('t.rel', -0.25), add('credibility', 0.04), add('solidarity', -0.02)], then('ihr_delay_minister', 60)),
      c('blame_them', [add('t.rel', -0.3), add('confidence', 0.02), silence(), flag('blame_shift')], then('ihr_delay_minister', 40)),
    ],
  }),
  link('ihr_delay_minister', {
    category: 'governance', speaker: 'diplomat', ...at(big(1)),
    choices: [
      c('corroborate', [candour(), add('credibility', 0.03), add('confidence', -0.01), add('t.trust', 0.03)]),
      c('partial', [add('pc', 2), silence()]),
      c('contradict', [silence(2), add('confidence', 0.03), maybe(0.5, [add('credibility', -0.08), add('trust', -0.02), news('ihr_delay_minister', 'recording', 'bad')])]),
    ],
  }),
  // Chain: sample sovereignty -> the terms -> the patent
  ev('smp_refusal', {
    weight: 3, category: 'science', speaker: 'diplomat', major: true, when: and(DET, since(8), until(150)),
    ...at(and(SICK, V('t.income', '>=', 3))),
    choices: [
      c('bargain', [flag('gl_benefit_sharing'), equity(), candour()], { ...cost(10, 4), ...then('smp_terms', 24) }),
      c('pressure', [add('t.rel', -0.25), add('solidarity', -0.04), maybe(0.5, [add('credibility', 0.01), queue('smp_patent', 60)], [news('smp_refusal', 'stands', 'warn')])]),
      c('elsewhere', [maybe(0.5, [news('smp_refusal', 'elsewhere')], [...trials('setback', 5)]), add('solidarity', -0.01)]),
    ],
  }),
  link('smp_terms', {
    category: 'governance', speaker: 'diplomat', ...at(V('t.income', '>=', 3)),
    choices: [
      c('binding', [add('solidarity', 0.06), add('t.rel', 0.25), equity(), ...trials('setback', 3), flag('gl_binding_terms')], cost(0, 7)),
      c('goodwill', [add('solidarity', 0.02), ...trials('progress', 6), flag('gl_goodwill_terms')], then('smp_patent', 55)),
      c('walk', [add('solidarity', -0.05), add('t.rel', -0.2), ...trials('setback', 5)]),
    ],
  }),
  link('smp_patent', {
    category: 'governance', speaker: 'diplomat', ...at(V('t.income', '>=', 3)),
    choices: [
      c('oppose', [equity(), add('solidarity', 0.04), maybe(0.5, [news('smp_patent', 'withdrawn', 'good')], [income('cut', 60)])], cost(8, 5)),
      c('royalty', [add('t.rel', 0.05), add('solidarity', 0.01)], cost(18)),
      c('accept', [add('solidarity', -0.07), add('t.rel', -0.3), favour(), silence()]),
    ],
  }),
  // Chain: a split committee -> the dissent -> the second vote
  ev('pheic_split', {
    weight: 3.5, category: 'governance', speaker: 'diplomat', major: true, urgent: true,
    when: and(DET, V('pheic', '==', 0), spread(3), until(200), not(flagged('pheicLate'))),
    choices: [
      c('not_yet', [add('pc', 3), flag('gl_not_yet')], then('pheic_dissent', 12)),
      c('publish_split', [candour(), add('credibility', 0.02), add('confidence', -0.01), add('infodemic', 0.01)], then('pheic_second', 16)),
      c('reconvene', [], { ...cost(0, 4), ...then('pheic_second', 6) }),
    ],
  }),
  link('pheic_dissent', {
    category: 'governance', speaker: 'comms',
    choices: [
      c('thank', [candour(), add('credibility', 0.03), add('pc', -3)], then('pheic_second', 7)),
      c('rules', [add('credibility', -0.03), silence()], then('pheic_second', 21)),
      c('invite', [add('credibility', 0.01), add('solidarity', 0.01)], cost(0, 3)),
    ],
  }),
  link('pheic_second', {
    category: 'governance', speaker: 'epi', when: V('pheic', '==', 0),
    choices: [
      c('prepare', [add('pc', 10), add('credibility', 0.02)]),
      c('intermediate', [add('pc', 3), add('trust', 0.005), flag('gl_intermediate_alert'), maybe(0.4, [add('infodemic', 0.02)])]),
      c('hold', [silence(), add('confidence', 0.02), maybe(0.5, [add('credibility', -0.05), news('pheic_second', 'late', 'bad')])]),
    ],
  }),
  ev('pheic_end', {
    weight: 2.5, category: 'governance', speaker: 'diplomat', major: true, when: and(V('pheic', '==', 1), EBBING),
    choices: [
      c('criteria', [add('credibility', 0.03), add('pc', -3)]),
      c('soften', [add('pc', 6), silence(), maybe(0.4, [add('trust', -0.015), add('fatigue', -0.03)], [add('fatigue', -0.03)])]),
      c('listen', [equity(), add('solidarity', 0.04), add('confidence', -0.01)]),
    ],
  }),
  ev('ihr_delist', {
    weight: 2, category: 'governance', speaker: 'diplomat', when: DET, ...at(and(SICK, V('t.tourism', '>', 0.45), V('t.cases7', '<', 400)), 'max', 't.tourism'),
    choices: [
      c('keep', [add('t.rel', -0.15), add('credibility', 0.02)]),
      c('threshold', [add('credibility', 0.01), add('pc', -2), add('t.rel', 0.05), candour()], cost(4)),
      c('remove', [add('t.rel', 0.25), add('t.econ', 0.02), silence(), favour(), maybe(0.5, [seed(3), add('credibility', -0.04), news('ihr_delist', 'tourists', 'bad')])]),
    ],
  }),
  ev('ihr_neighbour', {
    weight: 2, category: 'governance', speaker: 'diplomat', major: true, when: and(DET, until(200)), ...at(and(SICK, V('t.transp', '<', 0.6))),
    choices: [
      c('confidence', [add('t.rel', 0.1), silence(), seed(3, 'neighbors')]),
      c('hint', [add('t.alert', 0.2, 'neighbors'), maybe(0.4, [add('t.rel', -0.2), add('credibility', -0.02)])]),
      c('disclose', [add('t.alert', 0.3, 'neighbors'), reveal, candour(), add('t.rel', -0.3)]),
    ],
  }),
  ev('gov_gift', {
    weight: 1.5, category: 'governance', speaker: 'diplomat', major: true, when: and(DET, since(30)),
    choices: [
      c('accept', [add('funds', 90), favour(2), add('credibility', -0.02)], then('gov_gift_call', 50)),
      c('strings', [maybe(0.4, [add('funds', 60), candour()], [news('gov_gift', 'withdrawn')])], cost(0, 4)),
      c('decline', [add('credibility', 0.03)]),
    ],
  }),
  link('gov_gift_call', {
    category: 'governance', speaker: 'diplomat',
    choices: [
      c('edit', [favour(), silence(2), add('pc', 4), maybe(0.5, [add('credibility', -0.08), add('infodemic', 0.04), news('gov_gift_call', 'leak', 'bad')])]),
      c('publish', [add('credibility', 0.05), candour(), add('solidarity', -0.03), income('cut', 60)]),
      c('delay', [silence(), add('pc', 1)]),
    ],
  }),
  ev('gov_accord', {
    weight: 2, category: 'governance', speaker: 'diplomat', major: true, when: and(DET, since(110), spread(8)),
    choices: [
      c('equity_clause', [equity(), add('solidarity', 0.05), add('pc', -4), maybe(0.45, [flag('gl_accord'), news('gov_accord', 'adopted', 'good')], [news('gov_accord', 'collapsed', 'warn')])]),
      c('thin_text', [flag('gl_accord'), flag('gl_thin_accord'), add('solidarity', 0.02), add('credibility', -0.02)]),
      c('stay_out', [add('pc', 3), silence()]),
    ],
  }),
];
