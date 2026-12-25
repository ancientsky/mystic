// Machine-readable rules of the eleven Taiwan scenarios: when each one ends, how each objective is judged, and which
// frontline Case Files it offers and when. Conditions are the engine's own DSL (docs/SIM_API.md); scenarios-draft.js and
// scenarios-ecommerce.js attach them, so a campaign never has to interpret prose. Pure data.
const V = (v, op, x) => ({ v, op, x });
const F = (name) => ({ flag: `tw.f.${name}` });
const all = (...xs) => ({ all: xs });

// ---- objective rules ----------------------------------------------------------------------------------------------
// The fields are those of an engine ObjectiveDef, so `objectiveDefs(scenario)` can be handed to createGame unchanged.
//   judged on the last day        { fixed, done, fail? }          fail closes the objective early when it can no longer be met
//   survive until a given day     { fixed, days, fail, atDeadline: 'done' }
//   hold for n days in a row      { days, hold, weight: 1000 }    offered at once because of the weight; never offered twice
const atEnd = (done, fail) => ({ fixed: true, done, ...(fail ? { fail } : {}) });
const until = (days, fail) => ({ fixed: true, days, done: V('day', '>=', days), fail, atDeadline: 'done' });
const hold = (n, done, days, fail) => ({ days, hold: n, done, fail, weight: 1000, cooldown: 3650 });
const under = (v, x) => atEnd(V(v, '<', x), V(v, '>=', x));

// ---- case file offers ---------------------------------------------------------------------------------------------
// Each offer: { id, slot, when, gap }. `slot` is core (part of this story, offered in order), posting (only when the
// player sits in that regional centre), joint (only from central command) or reserve (a longer run may use them).
// `gap` is the least number of days since the previous Case File. Offer none within three days of an alert change.
const CLUSTER = all(V('day', '>=', 8), { any: [V('nat.phase', '>=', 2), V('home.repCases', '>', 0), V('day', '>=', 24)] });
const SECOND = all(V('day', '>=', 38), { any: [V('nat.phase', '>=', 3), V('day', '>=', 55)] });
const LATER = V('day', '>=', 60);
const offer = (id, slot, when, gap) => ({ id: `cf.${id}`, slot, when, gap });

/** The Case File that belongs to each regional posting, whatever the scenario. */
export const POSTING_CASEFILES = Object.freeze({ tw_taipei: 'cf.twelve-hour-pass', tw_north: 'cf.air-shower', tw_central: 'cf.silent-water-meter',
  tw_south: 'cf.green-juice', tw_kaoping: 'cf.seventh-day-wind', tw_east: 'cf.cut-off-valley' });
function offers({ core, joint, reserve = [] }) {
  const own = core.concat(reserve).map((id) => `cf.${id}`);
  return [
    ...core.map((id, i) => offer(id, 'core', i ? SECOND : CLUSTER, i ? 30 : 0)),
    ...Object.entries(POSTING_CASEFILES).filter(([, id]) => !own.includes(id)).map(([posting, id]) => ({ id, slot: 'posting', posting, when: LATER, gap: 30 })),
    offer(joint, 'joint', LATER, 30),
    ...reserve.map((id) => offer(id, 'reserve', V('day', '>=', 95), 35)),
  ];
}

/** scenario id (without the tw.sc. prefix) → { maxDays, objectives, offers } */
export const SCENARIO_RULES = Object.freeze({
  first_flight: { maxDays: 365,
    objectives: {
      delay: until(60, V('nat.phase', '>=', 2)),
      hospitals: atEnd(V('home.hospOverloadDays', '==', 0), V('home.hospOverloadDays', '>', 0)),
      trust: atEnd(V('home.trust', '>=', 0.6)),
    },
    offers: offers({ core: ['ward-seven', 'missing-tuesdays'], joint: 'the-call-no-one-made', reserve: ['twenty-one-nights'] }) },
  silent_sheds: { maxDays: 300,
    objectives: { one_list: atEnd(F('one_health')), contain: under('home.repCases', 50), eggs: atEnd(V('meter.data', '>=', 60)) },
    offers: offers({ core: ['breathe-first', 'silent-water-meter'], joint: 'four-small-numbers', reserve: ['nineteen-minutes-of-singing'] }) },
  southern_summer: { maxDays: 210,
    objectives: {
      october: hold(21, all(V('home.rt', '<', 1), V('home.repCases', '>', 0)), 112, V('month', '>=', 10)),
      elder: under('home.deaths', 20), sources: atEnd(F('source_reduction')),
    },
    offers: offers({ core: ['dragon-boat-shed', 'seventh-day-wind'], joint: 'the-call-no-one-made', reserve: ['perfect-log'] }) },
  white_coat: { maxDays: 120,
    objectives: { generations: under('home.repCases', 40), infants: atEnd(V('home.deaths', '==', 0), V('home.deaths', '>', 0)), staff: atEnd(F('mmr_hcw')) },
    offers: offers({ core: ['hour-forty-one', 'air-shower'], joint: 'quietest-cough', reserve: ['the-fourth-operation'] }) },
  summer_classroom: { maxDays: 200,
    objectives: { icu: atEnd(V('home.hospLoad', '<', 0.8)), deaths: under('home.deaths', 5), grandparents: atEnd(F('grandma_campaign')) },
    offers: offers({ core: ['perfect-log', 'what-the-river-knew'], joint: 'quietest-cough', reserve: ['two-clocks'] }) },
  quiet_rooms: { maxDays: 240,
    objectives: { community: atEnd(F('community_led')), privacy: atEnd(V('meter.priv', '<', 25)), chain: atEnd(all(V('home.cases60', '==', 0), V('day', '>=', 60))) },
    offers: offers({ core: ['missing-tuesdays', 'eleven-people-one-tube'], joint: 'the-call-no-one-made', reserve: ['the-seventh-day-without-a-name'] }) },
  twenty_one_days: { maxDays: 120,
    objectives: { no_second: atEnd(V('home.repCases', '<=', 3), V('home.repCases', '>', 3)), calm: atEnd(V('home.infodemic', '<', 0.3)), list: atEnd(V('meter.data', '>=', 70)) },
    offers: offers({ core: ['nine-hours-of-sky', 'twenty-one-nights'], joint: 'the-call-no-one-made' }) },
  unnamed: { maxDays: 330,
    objectives: { route: atEnd(V('identified', '==', 1), all(V('day', '>', 30), V('identified', '==', 0))), share: atEnd(F('open_science')), honest: atEnd(V('credibility', '>=', 0.6)) },
    offers: offers({ core: ['breathe-first', 'two-shifts-one-bed'], joint: 'four-small-numbers', reserve: ['no-fever', 'three-counties-one-mist'] }) },
  parcel_of_fur: { maxDays: 210,
    objectives: { trace: atEnd(F('ec_pet_surrender')), nodump: atEnd(V('home.trust', '>=', 0.55)), legacy: atEnd(F('ec_pet_legacy')) },
    offers: offers({ core: ['parcel-of-fur', 'the-crate'], joint: 'the-call-no-one-made' }) },
  blank_in_the_arm: { maxDays: 120,
    objectives: { reach: atEnd(F('ec_inj_quiet_path')), revax: atEnd(F('ec_inj_revax')), trust: atEnd(V('credibility', '>=', 0.6)) },
    offers: offers({ core: ['blank-in-the-arm', 'the-trolley'], joint: 'quietest-cough' }) },
  unknown_origin_meat: { maxDays: 270,
    objectives: { freezers: atEnd(F('ec_meat_freezer')), separate: atEnd(F('ec_meat_two_lines')), border: atEnd(F('ec_meat_indicator')) },
    offers: offers({ core: ['the-sausage-round', 'banquet-leftovers'], joint: 'four-small-numbers', reserve: ['the-cold-dish', 'forty-years-of-lunches'] }) },
});

/** Attach end day, objective rules and Case File offers to a scenario definition (id without its prefix). */
export function withRules(id, scenario) {
  const r = SCENARIO_RULES[id];
  if (!r) throw new Error(`scenario ${id} has no rules`);
  return { ...scenario, start: { ...scenario.start, maxDays: r.maxDays },
    objectives: scenario.objectives.map((o) => { if (!r.objectives[o.id]) throw new Error(`objective ${id}.${o.id} has no rule`); return { ...o, rule: r.objectives[o.id] }; }),
    caseFiles: r.offers.filter((o) => o.slot === 'core').map((o) => o.id), caseFileOffers: r.offers };
}

/** Engine ObjectiveDefs for createGame({ extraObjectives }): one standing goal per scenario objective. */
export function objectiveDefs(scenario) {
  const short = scenario.id.replace(/^tw\.sc\./, '');
  return scenario.objectives.map((o) => ({ id: `tw.ob.${short}.${o.id}`, title: o.text, modes: ['national'], reward: { conf: 0.02 }, ...o.rule }));
}
/** The offers a given posting ('central' or a region id) can see, in story order. */
export function caseFileOffers(scenario, posting = 'central') {
  return scenario.caseFileOffers.filter((o) => o.slot === 'core' || o.slot === 'reserve' || (o.slot === 'joint' ? posting === 'central' : o.posting === posting));
}
