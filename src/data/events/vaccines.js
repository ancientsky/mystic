// Vaccines: who decides what works, who goes first, who is asked to trust it.
import { ev, link, cost, c, then, V, and, or, not, DET, NEW_VAX, TRIALS, VX, tag, tech, since, spread, at, big, POOR, RICH, SICK, add, flag, maybe, news, grant, queue, income, vax, trials, candour, silence, shortcut, favour, equity, tally, seed } from './dsl.js';

const HAVE_VAX = and(V('vaxReady', '==', 1), DET);

export const VACCINE_EVENTS = [
  ev('vx_platform', {
    weight: 3, category: 'science', speaker: 'epi', major: true, when: TRIALS,
    choices: [
      c('merit', [candour(), add('pc', -5), add('credibility', 0.03)]),
      c('two_horses', [...trials('progress', 6), add('solidarity', 0.02)], cost(31)),
      c('champion', [favour(), income('boost', 90), ...trials('setback', 6), add('credibility', -0.03)]),
    ],
  }),
  // Chain: a volunteer falls ill -> unblinding
  ev('vx_pause', {
    weight: 3.5, category: 'science', speaker: 'epi', major: true, urgent: true, when: and(TRIALS, since(60)),
    choices: [
      c('pause_public', [candour(), ...trials('setback', 6), add('trust', 0.01)], then('vx_pause_result', 14)),
      c('pause_quiet', [silence(), ...trials('setback', 6), maybe(0.45, [add('trust', -0.02), add('infodemic', 0.05), news('vx_pause', 'leak', 'bad')])], then('vx_pause_result', 14)),
      c('continue', [shortcut(2), flag('suppressed_safety'), add('confidence', 0.02)], then('vx_pause_result', 22)),
    ],
  }),
  link('vx_pause_result', {
    category: 'science', speaker: 'epi',
    choices: [
      c('open_file', [candour(), add('trust', 0.015), add('credibility', 0.03)]),
      c('summary', [add('credibility', 0.005), maybe(0.35, [add('infodemic', 0.03)])]),
      c('visit', [add('trust', 0.01), flag('gl_met_volunteer')], cost(2, 2)),
    ],
  }),
  ev('vx_challenge', {
    weight: 2.5, category: 'science', speaker: 'epi', major: true, when: and(TRIALS, V('sc.ifr', '<', 0.05)),
    choices: [
      c('approve', [shortcut(), ...trials('progress', 28), flag('gl_challenge_trial'), maybe(0.25, [add('trust', -0.03), add('credibility', -0.05), news('vx_challenge', 'death', 'bad')])]),
      c('decline', [add('credibility', 0.01)]),
      c('conditions', [...trials('progress', 14), candour(), flag('gl_challenge_trial')], cost(20, 4)),
    ],
  }),
  ev('vx_stretch', {
    weight: 3, category: 'science', speaker: 'logistics', major: true, when: and(HAVE_VAX, V('vaxCoverage', '<', 0.4), V('cases7', '>', 30)),
    choices: [
      c('fraction', [vax({ stockMul: 1.6, rateMul: 1.12 }), shortcut(), maybe(0.3, [add('trust', -0.02), add('infodemic', 0.03), news('vx_stretch', 'doubt', 'warn')])]),
      c('label', [add('credibility', 0.01), add('trust', 0.005)]),
      c('study', [vax({ stockMul: 1.25 }), candour(), add('credibility', 0.02)], cost(15)),
    ],
  }),
  // Chain: the waiver -> the plant -> the first batch
  ev('vx_waiver', {
    weight: 3, category: 'governance', speaker: 'diplomat', major: true, when: and(NEW_VAX, V('vaxCoverage', '<', 0.6)),
    choices: [
      c('support', [equity(), add('solidarity', 0.06), income('cut', 60), flag('gl_waiver')], { ...cost(0, 6), ...then('vx_plant', 35) }),
      c('licences', [add('solidarity', 0.01), flag('gl_voluntary_licences')], then('vx_plant', 60)),
      c('oppose', [favour(), income('boost', 90), add('solidarity', -0.08), silence()]),
    ],
  }),
  link('vx_plant', {
    category: 'logistics', speaker: 'logistics', ...at(and(V('t.income', '>=', 3), big(1.2e7), V('t.gov', '>', 0.3))),
    choices: [
      c('engineers', [equity(), add('t.rel', 0.25), flag('gl_local_plant')], { ...cost(38), ...then('vx_first_batch', 55) }),
      c('recipe', [add('t.rel', 0.05), maybe(0.4, [queue('vx_first_batch', 80)], [news('vx_plant', 'failed', 'warn'), add('solidarity', -0.02)])]),
      c('fill_finish', [vax({ rateMul: 1.1 }), add('t.rel', 0.1)], cost(18)),
    ],
  }),
  link('vx_first_batch', {
    category: 'science', speaker: 'epi', ...at(big(1)),
    choices: [
      c('release', [shortcut(), vax({ rateMul: 1.12, stock: 2e6 }), maybe(0.35, [add('t.trust', -0.08), add('infodemic', 0.04), news('vx_first_batch', 'recall', 'bad')], [add('t.trust', 0.05), add('solidarity', 0.03)])]),
      c('retest', [vax({ rateMul: 1.1 }), add('t.trust', 0.03), add('credibility', 0.02), add('solidarity', 0.02)]),
      c('share_data', [candour(), vax({ rateMul: 1.12 }), add('t.trust', 0.04), add('solidarity', 0.03)], cost(8)),
    ],
  }),
  // Chain: the first plane -> doses near expiry -> the photograph of the landfill
  ev('vx_first_plane', {
    weight: 4, category: 'governance', speaker: 'logistics', major: true, when: and(NEW_VAX, V('vaxCoverage', '<', 0.25)), ...at(and(POOR, big(8e6))),
    choices: [
      c('clinic', [equity(2), add('solidarity', 0.05), add('confidence', -0.015), vax({ stock: -1e6 }), add('t.trust', 0.06)]),
      c('funders', [favour(), income('boost', 60), add('solidarity', -0.06), add('t.rel', -0.2)], then('vx_expiry', 50)),
      c('split', [equity(), add('solidarity', 0.01)], { ...cost(13, 4), ...then('vx_expiry', 65) }),
    ],
  }),
  link('vx_expiry', {
    category: 'logistics', speaker: 'logistics', ...at(and(POOR, big(4e6))),
    choices: [
      c('race', [grant('uptake', 60), add('t.hcw', -0.04), equity()], cost(17)),
      c('decline', [add('solidarity', -0.03), candour(), add('t.rel', 0.1), flag('gl_dignity_doses')]),
      c('accept', [silence(), add('t.trust', -0.04), add('pc', 2)], then('vx_landfill', 28)),
    ],
  }),
  link('vx_landfill', {
    category: 'infodemic', speaker: 'comms', ...at(big(1)), effects: [add('t.trust', -0.03), add('infodemic', 0.02)],
    choices: [
      c('whole_story', [candour(), add('credibility', 0.02), add('solidarity', -0.03), add('pc', -3)]),
      c('blame_local', [silence(), add('t.rel', -0.35), add('t.trust', -0.05)]),
      c('shelf_rule', [equity(), add('solidarity', 0.04), flag('gl_shelf_life_rule')], cost(7, 5)),
    ],
  }),
  ev('vx_fridge', {
    weight: 3, category: 'logistics', speaker: 'logistics', when: and(HAVE_VAX, not(tech('log.ultracold'))), ...at(and(V('t.income', '>=', 3), big(4e6), V('t.vaxCov', '>', 0.001))),
    choices: [
      c('destroy', [vax({ stockMul: 0.96 }), add('t.trust', 0.03), candour()]),
      c('use_them', [shortcut(), maybe(0.4, [add('t.trust', -0.07), add('t.infodemic', 0.05), news('vx_fridge', 'failed', 'bad')])]),
      c('revaccinate', [add('t.trust', 0.02), grant('uptake', 45), candour()], cost(14)),
    ],
  }),
  ev('vx_midwife', {
    weight: 3, category: 'infodemic', speaker: 'comms', major: true, when: HAVE_VAX, ...at(and(SICK, V('t.infodemic', '>', 0.08), big(4e6))),
    choices: [
      c('listen', [grant('uptake', 90), grant('comms', 90), add('t.trust', 0.05), add('t.infodemic', -0.05)], cost(13)),
      c('factsheet', [maybe(0.4, [add('t.infodemic', -0.03)], [add('t.infodemic', 0.03), add('t.trust', -0.01)])]),
      c('sanction', [add('t.trust', -0.08), add('t.hcw', -0.03), grant('uptake', 30), { op: 'flag', name: 'authoritarian', x: 1, add: true }]),
    ],
  }),
  ev('vx_mandate', {
    weight: 2.5, category: 'society', speaker: 'comms', major: true, when: and(HAVE_VAX, V('vaxCoverage', '>', 0.01)), ...at(and(SICK, V('t.income', '<=', 3), big(4e6))),
    choices: [
      c('mandate', [grant('uptake', 90), add('t.trust', -0.06), add('t.hcw', -0.07), { op: 'flag', name: 'authoritarian', x: 1, add: true }, flag('gl_mandate')]),
      c('persuade', [grant('uptake', 45), add('t.trust', 0.03)], cost(11)),
      c('reassign', [add('t.hcw', -0.04), add('t.trust', 0.01), grant('uptake', 30)]),
    ],
  }),
];
