// Laboratories, journals, variants and medicines: evidence that arrives late, thin or owned by somebody.
import { income, ev, link, cost, c, then, V, and, or, not, DET, KNOWN, TRIALS, tag, tech, since, spread, flagged, at, big, SICK, add, flag, maybe, news, seed, grant, queue, progress, setback, trials, candour, silence, shortcut, favour, equity, tally } from './dsl.js';

export const SCIENCE_EVENTS = [
  // Chain: the embargo -> the preprint that did not wait -> the retraction
  ev('lab_embargo', {
    weight: 2.5, category: 'science', speaker: 'epi', major: true, when: and(DET, since(12), V('daysSinceDetection', '<=', 160)),
    choices: [
      c('break', [candour(), add('credibility', 0.02), add('solidarity', 0.02), flag('gl_broke_embargo')], then('lab_scooped', 24)),
      c('respect', [silence(), add('pc', 1)], then('lab_scooped', 16)),
      c('compact', [add('solidarity', 0.03), add('credibility', 0.02), flag('gl_data_compact')], cost(4, 6)),
    ],
  }),
  link('lab_scooped', {
    category: 'science', speaker: 'comms',
    choices: [
      c('amplify', [add('trust', 0.01), maybe(0.45, [queue('lab_retraction', 28)], [add('credibility', 0.02)])]),
      c('review', [add('credibility', 0.02), add('infodemic', 0.01)], cost(4)),
      c('ignore', [add('infodemic', 0.03)]),
    ],
  }),
  link('lab_retraction', {
    category: 'science', speaker: 'comms',
    choices: [
      c('own', [candour(), add('credibility', 0.01), add('confidence', -0.01), add('infodemic', 0.01)]),
      c('authors', [add('credibility', -0.02), add('pc', 1)]),
      c('quiet', [silence(), maybe(0.5, [add('infodemic', 0.05), add('credibility', -0.04)])]),
    ],
  }),
  // A biosafety rumour with a grain of truth in it
  ev('lab_incident', {
    weight: 2, category: 'science', speaker: 'epi', major: true, urgent: true, when: and(DET, since(20)), ...at(and(V('t.income', '<=', 3), big(8e6))),
    choices: [
      c('disclose', [candour(), add('t.trust', -0.03), add('credibility', 0.03), add('infodemic', 0.02)]),
      c('inspect', [add('t.rel', 0.05)], { ...cost(6), ...then('lab_incident_log', 15) }),
      c('deny', [silence(), maybe(0.5, [queue('lab_incident_log', 30), add('infodemic', 0.03)])]),
    ],
  }),
  link('lab_incident_log', {
    category: 'science', speaker: 'epi', ...at(big(1)),
    choices: [
      c('publish_log', [candour(), add('credibility', 0.03), add('t.rel', -0.15), flag('gl_biosafety_open')]),
      c('fix_first', [add('credibility', 0.01), flag('gl_biosafety_fixed')], cost(13)),
      c('protect_lab', [silence(2), add('t.rel', 0.1), flag('redacted_report'), maybe(0.35, [add('credibility', -0.07), add('infodemic', 0.06), news('lab_incident_log', 'leak', 'bad')])]),
    ],
  }),
  ev('lab_upload', {
    weight: 2.5, category: 'science', speaker: 'epi', major: true, when: and(DET, V('daysSinceDetection', '<=', 90)), ...at(and(SICK, V('t.transp', '<', 0.7))),
    choices: [
      c('credit', [candour(), add('t.rel', -0.2), add('credibility', 0.02), progress('dx.pcr', 5), ...trials('progress', 8)]),
      c('anonymous', [progress('dx.pcr', 5), ...trials('progress', 8), add('t.rel', -0.05)]),
      c('withdraw', [add('t.rel', 0.2), silence(), ...trials('setback', 4), flag('gl_genome_withdrawn')]),
    ],
  }),
  // Chain: an immune-escape preprint -> the markets -> the answer
  ev('var_preprint', {
    weight: 3, category: 'science', speaker: 'epi', major: true, when: and(DET, V('variants', '>=', 1)),
    choices: [
      c('warn', [add('fatigue', -0.03), add('infodemic', 0.02), add('trust', -0.005), flag('gl_early_warning')], then('var_market', 6)),
      c('wait', [silence()], then('var_truth', 24)),
      c('uncertain', [candour(), add('credibility', 0.01)], { ...cost(13), ...then('var_truth', 16) }),
    ],
  }),
  link('var_market', {
    category: 'economy', speaker: 'diplomat',
    choices: [
      c('stand_by', [add('confidence', -0.01), add('credibility', 0.01)], then('var_truth', 18)),
      c('walk_back', [add('credibility', -0.04), add('confidence', 0.02)], then('var_truth', 18)),
      c('explain', [candour(), add('trust', 0.005)], { ...cost(0, 4), ...then('var_truth', 18) }),
    ],
  }),
  link('var_truth', {
    category: 'science', speaker: 'epi',
    effects: [maybe(0.5, [flag('gl_escape_real'), news('var_truth', 'real', 'bad'), add('fatigue', 0.02)], [flag('gl_escape_false'), news('var_truth', 'mild', 'good')])],
    choices: [
      c('method', [candour(), add('credibility', 0.03)]),
      c('told_you', [maybe(0.5, [add('credibility', 0.03)], [add('credibility', -0.04), add('infodemic', 0.02)])]),
      c('network', [progress('vx.update', 15), add('credibility', 0.01), flag('gl_variant_network')], cost(18)),
    ],
  }),
  ev('var_name', {
    weight: 2, category: 'communication', speaker: 'comms', when: and(DET, or(V('variants', '>=', 1), and(V('sc.novel', '==', 1), V('daysSinceDetection', '<=', 120)))), ...at(and(SICK, V('t.tourism', '>', 0.2))),
    choices: [
      c('letters', [add('t.rel', 0.2), add('t.trust', 0.03), add('credibility', 0.01)], cost(0, 3)),
      c('correct_media', [maybe(0.5, [add('t.rel', 0.1)], [add('credibility', -0.02), news('var_name', 'mocked', 'warn')])]),
      c('too_late', [silence(), add('t.rel', -0.2), add('t.econ', -0.02), add('infodemic', 0.02), tally('gl_stigma')]),
    ],
  }),
  // Chain: a cheap pill -> a head of state -> the trial reads out
  ev('tx_hype', {
    weight: 3, category: 'infodemic', speaker: 'epi', major: true, when: and(DET, since(20), not(tech('tx.antiviral')), tag('viral')),
    choices: [
      c('trial', [flag('gl_pill_trial')], { ...cost(14), ...then('tx_hype_state', 16) }),
      c('against', [add('credibility', 0.01), add('infodemic', 0.03)], then('tx_hype_state', 16)),
      c('compassion', [shortcut(), add('trust', 0.01), add('infodemic', 0.03), flag('gl_pill_allowed')], then('tx_hype_state', 16)),
    ],
  }),
  link('tx_hype_state', {
    category: 'governance', speaker: 'diplomat', urgent: true, ...at(and(big(2e7), V('t.gov', '<', 0.75))),
    choices: [
      c('endorse', [shortcut(), favour(), income('boost', 60), add('credibility', -0.05), add('infodemic', 0.05), flag('gl_endorsed_pill')], then('tx_hype_data', 45)),
      c('refuse', [candour(), add('t.rel', -0.35), add('credibility', 0.04), add('confidence', -0.01)], then('tx_hype_data', 45)),
      c('study_together', [add('t.rel', 0.1), add('credibility', 0.01)], { ...cost(10, 4), ...then('tx_hype_data', 45) }),
    ],
  }),
  link('tx_hype_data', {
    category: 'science', speaker: 'epi',
    choices: [
      c('publish_null', [candour(), add('credibility', 0.03), add('infodemic', -0.03), add('trust', -0.005)]),
      c('patients', [add('trust', 0.015), add('infodemic', -0.01)], cost(7)),
      c('bury', [silence(2), add('pc', 3), maybe(0.6, [add('credibility', -0.08), add('trust', -0.02), news('tx_hype_data', 'found', 'bad')])]),
    ],
  }),
  ev('tx_thin', {
    weight: 2.5, category: 'science', speaker: 'epi', major: true, when: and(DET, KNOWN, since(45), or(tech('tx.antiviral', 'active'), tech('tx.mab', 'active'), tech('tx.repurposed', 'active'), tech('tx.amr', 'active'))),
    choices: [
      c('authorise', [shortcut(), progress('tx.antiviral', 30), progress('tx.mab', 30), progress('tx.repurposed', 15), progress('tx.amr', 20), maybe(0.4, [add('credibility', -0.06), add('trust', -0.02), news('tx_thin', 'harm', 'bad')])]),
      c('wait', [add('credibility', 0.02), add('confidence', -0.005)]),
      c('rolling', [progress('tx.antiviral', 14), progress('tx.mab', 14), progress('tx.repurposed', 8), progress('tx.amr', 10), candour()], cost(21)),
    ],
  }),
  ev('tx_last_doses', {
    weight: 2, category: 'health', speaker: 'epi', major: true, when: and(DET, since(15), or(V('sc.ifr', '>', 0.04), tag('hemorrhagic'))), ...at(and(SICK, V('t.income', '>=', 3))),
    choices: [
      c('lottery', [candour(), add('t.rel', -0.15), add('t.trust', 0.04), equity()]),
      c('daughter', [favour(), silence(), add('t.rel', 0.3), grant('asc', 60), maybe(0.45, [add('t.trust', -0.08), add('credibility', -0.05), news('tx_last_doses', 'known', 'bad')])]),
      c('nurse', [add('t.hcw', 0.08), add('t.rel', -0.1), add('t.trust', 0.02)]),
      c('fly_more', [grant('tx', 90), add('t.trust', 0.02)], cost(24)),
    ],
  }),
];
