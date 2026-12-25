// MEME_EVENTS: the third layer of fruit. Openly absurd, openly non-canon, and never on by default.
//
// Two locks keep it out of the ordinary game: these events are not part of GLOBAL_EVENTS, and every one of them also
// requires the flag `meme`, which only MEME_MUTATOR sets. The effects are real: when a cat crosses the model server,
// the measures it "recommends" are pinned worldwide and the curve follows.
// The tone rules of light.js still apply, including silence during mass death.
import { ev, cost, then, c, V, and, or, flagged, since, spread, at, big, SICK, RICH, add, flag, tally, maybe, queue, seed, npi, news, surv } from './dsl.js';
import { STEADY, receding } from './light.js';

export const MEME_FLAG = 'meme';
const ON = flagged(MEME_FLAG);
const FAIR_GAME = and(ON, ...STEADY, or(V('deaths7', '<', 1000), receding(4000)));
const meme = (id, gate, effects, choices, o = {}) => ev(id, { weight: 9, category: 'light', speaker: 'epi', ...o, when: and(FAIR_GAME, ...gate), effects: [tally('mm_seen'), ...effects], choices });
const tick = (id, effects, o = {}) => ({
  id, titleKey: `events.${id}.title`, bodyKey: `events.${id}.body`, modes: ['global'], weight: 0, sev: 'info', category: 'light', ...o, when: FAIR_GAME, effects, choices: [],
});
const again = (cooldown) => ({ once: false, cooldown });

const cheer = add('confidence', 0.015);
const gloom = add('confidence', -0.02);
const respect = add('credibility', 0.01);
const goodwill = add('trust', 0.006);
const warm = and(big(1e6), or(V('t.climate', '==', 'tropical'), V('t.id', '==', 'TWN')));

export const MEME_EVENTS = Object.freeze([
  meme('mm_patient_zero', [since(6)], [], [
    c('ask', [respect, maybe(0.5, [seed(900), news('mm_patient_zero', 'yes', 'warn')], [seed(60), news('mm_patient_zero', 'no')])]),
    c('seize', [seed(250), add('t.trust', -0.02), cheer]),
  ], { ...at(and(SICK, big(5e6))), ...again(120) }),
  meme('mm_mango_season', [since(10)], [cheer, seed(260), npi('gatherings', 0, 10), queue('mm_mango_peak', 7)], [
    c('embrace', [add('confidence', 0.03), seed(260), add('t.trust', 0.02)]),
    c('slices', [respect, npi('hygiene', 2, 21)], cost(6)),
  ], { speaker: 'comms', ...at(warm), ...again(150) }),
  tick('mm_mango_peak', [seed(320)], at(warm)),
  meme('mm_pizza', [spread(2)], [add('trust', -0.012), add('t.rel', -0.25)], [
    c('sorry', [add('pc', -4)], then('mm_treaty', 9)),
    c('recipe', [cheer, add('t.rel', -0.1)], then('mm_treaty', 12)),
  ], { speaker: 'diplomat', ...at(and(big(5e6), RICH)) }),
  ev('mm_treaty', { weight: 0, category: 'light', speaker: 'diplomat', when: FAIR_GAME, ...at(big(5e6)), effects: [tally('mm_seen')], choices: [
    c('sign', [add('solidarity', 0.05), add('t.rel', 0.4), goodwill, flag('mm_treaty_signed')]),
    c('reserve', [add('solidarity', 0.02), add('t.rel', 0.2), add('pc', 5)]),
  ] }),
  meme('mm_tea_shortage', [since(8)], [add('confidence', -0.04), add('pc', -5)], [
    c('airlift', [add('confidence', 0.05)], cost(14)),
    c('ration', [add('confidence', 0.01), add('pc', -2)]),
    c('water', [gloom, respect]),
  ], { speaker: 'logistics', ...again(150) }),
  meme('mm_q_word', [since(8)], [queue('mm_q_first', 1), queue('mm_q_second', 3), queue('mm_q_third', 5), queue('mm_q_fourth', 7)], [
    c('jar', [add('funds', 5), cheer]),
    c('again', [gloom, seed(150, 'home'), tally('mm_hubris')]),
  ], again(120)),
  tick('mm_q_first', [add('pc', -2)]),
  tick('mm_q_second', [add('funds', -5)]),
  tick('mm_q_third', [add('infodemic', 0.01)]),
  tick('mm_q_fourth', [add('confidence', 0.02)]),
  meme('mm_reply_all', [since(8)], [add('pc', -4)], [
    c('recall', [gloom, add('pc', -3)]),
    c('promote', [add('confidence', 0.03), goodwill]),
  ], { speaker: 'comms' }),
  meme('mm_cat_server', [since(12)], [npi('gatherings', 0, 9, 'all'), npi('schools', 0, 9, 'all'), npi('work', 0, 9, 'all'), seed(700), queue('mm_cat_nap', 9)], [
    c('obey', [cheer, add('credibility', -0.02)]),
    c('box', [respect, cheer], cost(1)),
  ], { ...at(SICK, 'max', 't.cases7'), ...again(200) }),
  tick('mm_cat_nap', [npi('masks', 3, 18, 'all'), npi('gatherings', 3, 18, 'all'), npi('schools', 2, 18, 'all'), npi('work', 2, 18, 'all'), respect]),
  meme('mm_green_snack', [since(8)], [], [
    c('replace', [cheer, surv('ebs', 1)], cost(2)),
    c('science', [maybe(0.7, [add('funds', -15), gloom, news('mm_green_snack', 'down', 'warn')], [respect, news('mm_green_snack', 'fine')])]),
  ], { speaker: 'logistics' }),
  meme('mm_gift_pineapple', [since(10)], [seed(300)], [
    c('eat', [cheer, seed(300)]),
    c('neighbour', [add('t.rel', -0.1), add('pc', 3)]),
  ], at(and(SICK, big(2e6)), 'max', 't.hospLoad')),
  meme('mm_upside_down', [since(14)], [add('confidence', 0.04), npi('gatherings', 0, 6, 'all')], [
    c('turn', [gloom, respect]),
    c('leave', [cheer, npi('gatherings', 0, 12, 'all'), add('credibility', -0.02)]),
  ]),
  meme('mm_on_mute', [since(10)], [], [
    c('repeat', [respect, add('pc', -2)]),
    c('mime', [goodwill, cheer]),
  ], { speaker: 'comms' }),
  meme('mm_final_final', [since(10)], [], [
    c('newest', [maybe(0.5, [respect, news('mm_final_final', 'right')], [add('credibility', -0.015), news('mm_final_final', 'menu', 'warn')])]),
    c('museum', [cheer], cost(3)),
  ], { speaker: 'comms' }),
  meme('mm_durian_flight', [spread(2)], [npi('border', 3, 7), add('t.econ', -0.01)], [
    c('certify', [respect, npi('border', 0, 1)], cost(3)),
    c('party', [cheer, add('t.trust', 0.02), seed(120)]),
  ], { speaker: 'logistics', ...at(and(big(5e6), V('t.tourism', '>', 0))) }),
  meme('mm_hearing', [since(60), { event: 'mm_patient_zero' }], [], [
    c('acquit', [goodwill, add('solidarity', 0.02), cheer]),
    c('juice', [add('infodemic', 0.02), cheer]),
  ], { speaker: 'diplomat' }),
].map((d) => Object.freeze(d)));

/**
 * The opt-in switch, as plain data. `config` merges into the game config; the events are appended to whatever pack the
 * game uses (index.js offers withMemeMode(config), which does both). Never enable it without asking the player.
 */
export const MEME_MUTATOR = Object.freeze({
  id: 'meme', nameKey: 'events.meme.name', descKey: 'events.meme.desc', labelKey: 'events.meme.label',
  optIn: true, canon: false, ranked: false, modes: ['global'],
  config: Object.freeze({ start: Object.freeze({ flags: Object.freeze({ [MEME_FLAG]: 1 }) }), pacing: Object.freeze({ gap: Object.freeze([5, 9]), idle: 2 }) }),
  extraEvents: MEME_EVENTS,
});
