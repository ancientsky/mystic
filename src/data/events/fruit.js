// FRUIT_EVENTS: two layers of fruit for the ordinary game. (The third, absurd one is meme.js and is opt-in.)
//  1. Real but funny. Cut fruit, juice stalls and shared bowls are classic vehicles, and the queue in front of them
//     is a classic crowd. Where the text says that the curve jumps, `seed` makes it jump.
//  2. The rumour. The internet decides that pineapple is to blame; growers pay for it; then it is a cure, and that is worse.
// The joke is on us, the method, and the internet. Growers and stallholders are the people one should worry about.
//
// Spacing: every story opens under the same rest rule as light.js (one opening per REST days). Its later parts follow by
// date, at least two weeks apart, and are dropped if the situation has turned grim in the meantime.
import { ev, cost, c, then, V, and, or, KNOWN, RESP, WATER, since, spread, at, big, SICK, add, flag, maybe, queue, surv, seed, news, tally, candour, npi } from './dsl.js';
import { CALM, REST, STEADY, receding } from './light.js';

const MODERN = V('era.year', '>=', 2012);
const QUIET = and(...STEADY, or(V('deaths7', '<', 300), receding(4000)));
const CROWD = or(RESP, WATER);                 // a queue or a shared bowl matters to this pathogen
const open = (id, gate, choices, { rest = REST, jump, ...o } = {}) => ev(id, {
  weight: 3, category: 'light', speaker: 'epi', ...o, when: and(CALM, MODERN, ...gate),
  effects: [flag('lt_rest', 1), queue('ft_tick_basket', rest), tally('lt_seen'), ...(jump ? [seed(jump)] : [])], choices,
});
const part = (id, choices, o = {}) => ev(id, { weight: 0, category: 'light', speaker: 'epi', ...o, when: QUIET, choices });

const cheer = add('confidence', 0.006);
const respect = add('credibility', 0.005);
const goodwill = add('trust', 0.002);
const local = add('t.trust', 0.012);
const eyeroll = add('credibility', -0.004);
const noise = (x) => add('infodemic', x);
const money = (x) => cost(x);
const anywhere = at(big(1e6));
const affected = at(and(SICK, big(2e6)));
const warm = at(and(SICK, big(2e6), or(V('t.climate', '==', 'tropical'), V('t.id', '==', 'TWN'))));

const VEHICLES = [
  // --- the mango festival, and the most honest line listing ever filed
  open('ft_mango_fest', [CROWD, since(14)], [
    c('queue', [seed(40), respect, local], { ...money(6), ...then('ft_mango_list', 15) }),
    c('fruit', [seed(420), respect], then('ft_mango_list', 15)),
  ], { ...warm, jump: 260 }),
  part('ft_mango_list', [
    c('dose', [respect, candour()], then('ft_mango_control', 16)),
    c('search', [cheer], { ...money(3), ...then('ft_mango_control', 16) }),
  ], affected),
  part('ft_mango_control', [c('thank', [cheer, local]), c('recruit', [respect, surv('ebs', 1)], money(7))], affected),
  // --- the mango mountain
  open('ft_ice_mountain', [CROWD, since(16)], [
    c('spoons', [seed(40), goodwill, local], { ...money(4), ...then('ft_ice_spoons', 14) }),
    c('ban', [seed(300), noise(0.006), eyeroll], then('ft_ice_spoons', 14)),
  ], { speaker: 'comms', ...affected, jump: 120 }),
  part('ft_ice_spoons', [c('award', [cheer, goodwill], money(1)), c('evaluate', [respect])], { speaker: 'comms', ...affected }),
  // --- the pineapple-cake factory
  open('ft_cake_tour', [CROWD, since(16)], [
    c('stamps', [respect, local, seed(20)], then('ft_cake_thanks', 18)),
    c('close', [seed(20), add('t.econ', -0.003), respect]),
  ], at(and(SICK, big(2e6), V('t.tourism', '>', 0)))),
  part('ft_cake_thanks', [c('share', [cheer]), c('declare', [candour(), respect])], { speaker: 'logistics', ...affected }),
  // --- the durian room
  open('ft_durian_room', [RESP, since(16)], [
    c('songs', [respect, seed(30)]),
    c('windows', [goodwill, npi('hygiene', 2, 30), seed(60)], money(3)),
  ], affected),
  // --- the juice stall
  open('ft_juice_stall', [since(14)], [
    c('board', [local, respect], money(3)),
    c('confess', [candour(), cheer]),
  ], anywhere),
  // --- and our own fruit platter
  open('ft_platter', [since(20)], [
    c('investigate', [respect, cheer, add('pc', -1)]),
    c('biscuits', [cheer], money(1)),
  ], { speaker: 'logistics' }),
  // --- the fruit nobody says aloud in an emergency department
  open('ft_lucky_fruit', [since(18)], [
    c('eat', [cheer, maybe(0.5, [news('ft_lucky_fruit', 'busy')], [news('ft_lucky_fruit', 'quiet')])]),
    c('study', [respect], money(1)),
  ]),
];

const RUMOUR = [
  open('ft_ru_start', [KNOWN, since(20), spread(3)], [
    c('explain', [respect, candour(), noise(0.004)], then('ft_ru_prices', 14)),
    c('ignore', [noise(0.014)], then('ft_ru_prices', 14)),
    c('joke', [cheer, maybe(0.5, [goodwill, noise(-0.004)], [noise(0.012), news('ft_ru_start', 'screenshot')])], then('ft_ru_prices', 14)),
  ], { speaker: 'comms', rest: 95 }),   // a long story keeps the floor for longer
  part('ft_ru_prices', [
    c('buy', [local, add('t.econ', 0.004), flag('ft_growers')], { ...money(12), ...then('ft_ru_live', 14) }),
    c('stand', [add('t.econ', -0.003), local, flag('ft_growers')], then('ft_ru_live', 14)),
    c('refer', [add('t.econ', -0.008), add('t.trust', -0.012)], then('ft_ru_live', 14)),
  ], { speaker: 'logistics', ...at(and(big(2e6), or(V('t.climate', '==', 'tropical'), V('t.id', '==', 'TWN')))) }),
  part('ft_ru_live', [
    c('chef', [goodwill, noise(-0.006)], { ...money(2), ...then('ft_ru_cure', 15) }),
    c('silence', [noise(0.006)], then('ft_ru_cure', 15)),
  ], { speaker: 'comms' }),
  part('ft_ru_cure', [
    c('both', [respect, noise(-0.006), candour()], { ...money(3), ...then('ft_ru_sold_out', 15) }),
    c('let', [add('credibility', -0.012), noise(0.012), tally('gl_silence')], then('ft_ru_sold_out', 15)),
  ], { speaker: 'epi' }),
  part('ft_ru_sold_out', [
    c('letter', [cheer, goodwill], then('ft_ru_crate', 16)),
    c('model', [respect], then('ft_ru_crate', 16)),
  ], { speaker: 'logistics' }),
  part('ft_ru_crate', [
    c('share', [cheer, goodwill, { ...respect, when: { flag: 'ft_growers' } }]),
    c('write', [goodwill, candour()]),
  ], { speaker: 'comms' }),
  // --- smaller fires
  open('ft_ru_pizza', [since(20), spread(3)], [
    c('decline', [respect]),
    c('taste', [cheer, maybe(0.5, [goodwill], [noise(0.008), news('ft_ru_pizza', 'camps')])]),
  ], { speaker: 'diplomat' }),
  open('ft_ru_wording', [since(22), spread(3)], [
    c('plain', [respect, noise(-0.006)], money(1)),
    c('stand', [noise(0.008), eyeroll]),
  ], { speaker: 'comms' }),
];

/** Lowers the shared rest flag, like the ticks in light.js. */
const TICK = Object.freeze({
  id: 'ft_tick_basket', titleKey: 'events.ft_tick_basket.title', bodyKey: 'events.ft_tick_basket.body', modes: ['global'], weight: 0, sev: 'info', category: 'light',
  effects: [flag('lt_rest', 0)], choices: [],
});

export const FRUIT_VEHICLE_EVENTS = Object.freeze(VEHICLES);
export const FRUIT_RUMOUR_EVENTS = Object.freeze(RUMOUR);
export const FRUIT_EVENTS = Object.freeze([...VEHICLES, ...RUMOUR, TICK]);
