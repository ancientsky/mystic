// HISTORY_CAMPAIGNS: historical replays, collected and completed with engine-ready definitions.
// Narrative, sources and design rules live in campaigns/*.js. The table below adds what the engine needs beyond the
// pathogen block; `campaign.sim` is then a createGame() config fragment built from both (see docs/HISTORY_BIBLE.md).
import { buildCampaignEvents } from './events.js';
import { FLU_1918, FLU_1957, FLU_1968 } from './campaigns/world-flu.js';
import { SMALLPOX_1967, SARS_2003, H1N1_2009, EBOLA_2014, MERS_KOREA_2015, COVID_2019 } from './campaigns/world-other.js';
import { TW_SARS_2003, TW_EV71_1998, TW_H1N1_2009, TW_DENGUE_2015, TW_COVID_2021 } from './campaigns/taiwan.js';

/** Campaigns whose balance has been checked by playing them with a scripted strategy to a non-degenerate end. */
const PLAYABLE = new Set([
  'camp.flu1918', 'camp.flu1957', 'camp.h1n12009',           // run with tests/sim/bot.mjs sensibleBot to the historical span
  'camp.tw.sars2003', 'camp.tw.dengue.2015', 'camp.tw.covid.2021',  // run with natbot playNational('eliminate')
]);

const PRE_GENOMIC = { ebs: 1, sentinel: 1, labnet: 1, genomics: 0, wastewater: 0, border: 1 };
const VAX = (ve, stock, rate) => ({ ve, stock, rate });

/**
 * Game-balance calibration, NOT evidence: every number in `era` is a designer's estimate on the engine's scales
 * (1 = present day). `past` holds the numeric historical benchmarks for the "history vs you" comparison; null = no
 * usable figure. Prose, ranges and sources for those are in each campaign's `historicalOutcome`.
 */
const TABLE = [
  [FLU_1918, { tags: ['respiratory', 'viral', 'novel'], ifrPoor: 0.05, mut: 0.4, origins: [['USA', null], ['FRA', null]] },
    { travel: { air: 0.03, land: 0.6 }, info: { delay: 14, asc: 0.3, censor: 0.6 }, health: { beds: 0.5, care: 0.25, ipc: 0.4, trace: 0.2, vaxCap: 0.02 }, surv: { ...PRE_GENOMIC, sentinel: 0, border: 0 }, vaccine: false, therapeutic: false, dx: false, speed: 0.05 },
    { deaths: 50e6, low: 17e6, high: 100e6, cases: 500e6, days: 480 }],
  [FLU_1957, { tags: ['respiratory', 'viral', 'novel'], ifrPoor: 0.005, mut: 0.3, origins: [['CHN', null]] },
    { travel: { air: 0.12, land: 0.7 }, info: { delay: 7, asc: 0.4 }, health: { beds: 0.8, care: 0.5, ipc: 0.5, trace: 0.3, vaxCap: 0.25 }, surv: PRE_GENOMIC, vaccine: 200, therapeutic: false, dx: true, speed: 0.4 },
    { deaths: 1.1e6, low: 0.7e6, high: 4e6, cases: null, days: 500, basis: 'Viboud et al. give about 1.1 million (0.7-1.5M); older WHO figures run to 4 million.' }],
  [FLU_1968, { tags: ['respiratory', 'viral', 'novel'], ifrPoor: 0.003, mut: 0.3, origins: [['HKG', 'Hong Kong']] },
    { travel: { air: 0.3, land: 0.8 }, info: { delay: 5, asc: 0.45 }, health: { beds: 0.9, care: 0.6, ipc: 0.5, trace: 0.35, vaxCap: 0.35 }, surv: PRE_GENOMIC, vaccine: 125, therapeutic: false, dx: true, speed: 0.5 },
    { deaths: 1e6, low: 0.5e6, high: 4e6, cases: null, days: 650, basis: 'WHO quotes 1-4 million; later re-estimates are lower.' }],
  [SMALLPOX_1967, { tags: ['viral', 'vaccine-preventable'], novel: false, ifrPoor: 0.35, mut: 0, susc: { mode: 'immune' }, origins: ['IND', 'PAK', 'BGD', 'ETH', 'NGA', 'BRA', 'IDN'].map((c) => [c, null]), counter: { dx: true, vax: VAX(0.95, 2e8, 4e5), tx: null, vaxBaseDay: 0, txBaseDay: null }, seedInf: 5000, preDays: 60 },
    { travel: { air: 0.25, land: 0.8 }, info: { delay: 14, asc: 0.2 }, health: { beds: 0.6, care: 0.4, ipc: 0.4, trace: 0.6, vaxCap: 0.6 }, surv: PRE_GENOMIC, vaccine: 0, therapeutic: false, dx: true, speed: 0.3, maxDays: 5000 },
    { deaths: null, low: null, high: null, cases: null, days: 3951 }],
  [SARS_2003, { tags: ['respiratory', 'viral', 'novel', 'zoonotic'], ifrPoor: 0.15, mut: 0.1, origins: [['CHN', 'Guangzhou']] },
    { travel: { air: 0.6, land: 0.9 }, info: { delay: 10, asc: 0.6, censor: 0.5 }, health: { beds: 0.95, care: 0.8, ipc: 0.6, trace: 0.9, vaxCap: 0.5 }, surv: { ...PRE_GENOMIC, genomics: 1 }, vaccine: false, therapeutic: false, dx: false, speed: 0.6 },
    { deaths: 774, low: 774, high: 812, cases: 8096, casesLow: 8096, casesHigh: 8439, days: 231, basis: 'Revised WHO summary (8,096/774) versus contemporary counts (8,439/812).' }],
  [H1N1_2009, { tags: ['respiratory', 'viral', 'novel'], ifrPoor: 0.0006, mut: 0.3, origins: [['MEX', 'Mexico City']] },
    { travel: { air: 0.75, land: 1 }, info: { delay: 2, asc: 0.6 }, health: { beds: 1, care: 0.95, ipc: 0.8, trace: 0.9, vaxCap: 0.8 }, surv: { wastewater: 0, genomics: 2 }, vaccine: 200, therapeutic: 0, dx: true, speed: 0.8 },
    { deaths: 284000, low: 123000, high: 575400, cases: null, days: 513, basis: 'GLaMOR respiratory deaths 123,000-203,000; the wider range adds non-respiratory deaths.' }],
  [EBOLA_2014, { tags: ['viral', 'hemorrhagic', 'zoonotic'], novel: false, ifrPoor: 0.65, mut: 0.1, susc: { mode: 'network' }, origins: [['GIN', null]] },
    { travel: { air: 0.85, land: 1 }, info: { delay: 7, asc: 0.5 }, health: { beds: 1, care: 0.8, ipc: 0.6, trace: 0.8, vaxCap: 0.8 }, surv: { wastewater: 0, genomics: 2 }, vaccine: 452, therapeutic: false, dx: true, speed: 0.8 },
    { deaths: 11300, low: 11310, high: 11325, cases: 28600, casesLow: 28616, casesHigh: 28652, days: 824, basis: 'WHO final summaries differ slightly between documents; reporting was incomplete, so true totals are higher.' }],
  [MERS_KOREA_2015, { tags: ['respiratory', 'viral', 'zoonotic'], novel: false, ifrPoor: 0.35, mut: 0.05, susc: { mode: 'network' }, origins: [['KOR', 'Seoul']] },
    { travel: { air: 0.9, land: 1 }, info: { delay: 1, asc: 0.9, censor: 0.2 }, health: { beds: 1, care: 1, ipc: 0.5, trace: 1, vaxCap: 1 }, surv: { wastewater: 0 }, vaccine: false, therapeutic: false, dx: true, speed: 0.9 },
    { deaths: 38, low: 36, high: 39, cases: 186, days: 60, basis: 'WHO gives 38 deaths; Korean summaries give 36 and 39 at different cut-offs. 186 cases includes one exported to China.' }],
  [COVID_2019, { tags: ['respiratory', 'viral', 'novel', 'zoonotic'], ifrPoor: 0.011, origins: [['CHN', 'Wuhan']] },
    { travel: { air: 1, land: 1 }, info: { delay: 2, asc: 0.7, censor: 0.3 }, health: {}, surv: {}, vaccine: 366, therapeutic: 400, dx: false, speed: 1.2 },
    { deaths: 14.9e6, low: 13.3e6, high: 16.6e6, cases: null, days: 1243, note: 'Deaths are WHO excess-mortality estimates for 2020-2021 only; days run to May 2023.' }],
  [TW_SARS_2003, { tags: ['respiratory', 'viral', 'novel'], ifrPoor: 0.15, mut: 0.1, season: { amp: 0, mode: 'none' }, waning: 0, origins: [['TW-TPE', null]] },
    { travel: { air: 0.6, land: 1 }, info: { delay: 3, asc: 0.7 }, health: { beds: 0.95, care: 0.85, ipc: 0.5, trace: 0.8, vaxCap: 0.5 }, surv: { ...PRE_GENOMIC, genomics: 1 }, vaccine: false, therapeutic: false, dx: false, speed: 0.6 },
    { deaths: 73, low: 37, high: 181, cases: 346, casesLow: 346, casesHigh: 671, days: 113, basis: 'Taiwan\'s totals were revised when the WHO case definition was applied retrospectively; the lower and upper values are the pre- and post-revision counts.' }],
  [TW_EV71_1998, { tags: ['viral', 'enteric'], novel: false, ifrPoor: 0.0004, mut: 0.1, origins: [['TW-TNN', null]] },
    { travel: { air: 0.5, land: 1 }, info: { delay: 7, asc: 0.3 }, health: { beds: 0.9, care: 0.7, ipc: 0.6, trace: 0.5, vaxCap: 0.5 }, surv: { ...PRE_GENOMIC, sentinel: 3 }, vaccine: false, therapeutic: false, dx: true, speed: 0.5 },
    { deaths: 78, low: 78, high: 78, cases: null, days: 290, basis: 'Reported severe cases and deaths under the 1998 notification system; infections were far more numerous.' }],
  [TW_H1N1_2009, { tags: ['respiratory', 'viral', 'novel'], ifrPoor: 0.0006, mut: 0.3, season: { amp: 0.4, mode: 'winter' }, waning: 730, origins: [['TW-TPE', null]] },
    { travel: { air: 0.75, land: 1 }, info: { delay: 1, asc: 0.7 }, health: { beds: 1, care: 0.95, ipc: 0.85, trace: 0.95, vaxCap: 0.9 }, surv: { wastewater: 0, genomics: 2 }, vaccine: 165, therapeutic: 0, dx: true, speed: 0.8 },
    { deaths: 50, low: 44, high: 50, cases: null, days: 460, basis: 'Totals differ according to whether deaths are counted by notification or by certification.' }],
  [TW_DENGUE_2015, { tags: ['viral', 'vector'], novel: false, ifrPoor: 0.01, mut: 0, susc: { mode: 'climate' }, origins: [['TW-TNN', null]] },
    { travel: { air: 0.9, land: 1 }, info: { delay: 1, asc: 0.8 }, health: {}, surv: { wastewater: 0 }, vaccine: false, therapeutic: false, dx: true, speed: 0.9 },
    { deaths: 209, low: 209, high: 218, cases: 43419, casesLow: 43419, casesHigh: 43784, days: 225, basis: 'Case totals differ by cut-off date; deaths differ between dengue-attributed and dengue-associated counts.' }],
  [TW_COVID_2021, { tags: ['respiratory', 'viral'], novel: false, ifrPoor: 0.018, mut: 0.6, season: { amp: 0.2, mode: 'winter' }, waning: 330, origins: [['TW-TPE', null], ['TW-NWT', null]], counter: { dx: true, vax: VAX(0.75, 2e5, 1e4), tx: null, vaxBaseDay: 25, txBaseDay: null } },
    { travel: { air: 0.1, land: 1 }, info: { delay: 3, asc: 0.6 }, health: {}, surv: {}, vaccine: 25, therapeutic: false, dx: true, speed: 1 },
    { deaths: 820, low: 820, high: 820, cases: 13795, days: 78, basis: 'From one published study of the May-June 2021 wave; other cut-offs give different totals.' }],
];

const TECH_BRANCH = /^(gen|dx|dig|ops|oh|vec|tx|vx|mfg|log)\./;
const PARAMS = ['r0', 'r0Range', 'latent', 'incub', 'infectious', 'serial', 'presym', 'asymp', 'hosp', 'hospDays', 'ifr', 'ageSkew', 'disp', 'season', 'waning', 'routes', 'noso', 'mut'];

function build([c, extra, e, past]) {
  const beats = [...c.beats].sort((a, b) => a.trigger.day - b.trigger.day);
  const wired = buildCampaignEvents({ ...c, beats });
  const scenario = { id: c.id };
  for (const k of PARAMS) if (c.pathogen[k] !== undefined) scenario[k] = c.pathogen[k];
  delete scenario.r0Range;                                  // documentation only; the engine takes the central value
  Object.assign(scenario, { seedInf: c.origin.seedInf ?? 10, preDays: c.origin.preDays ?? 20 }, extra);
  const off = c.eraRules.unavailable || [];
  const num = {};
  for (const k of ['deaths', 'cases', 'days']) if (past[k] !== null) num[k] = past[k];
  for (const k of ['casesLow', 'casesHigh', 'basis']) if (past[k] != null) num[k] = past[k];
  const era = {
    year: c.era.year, label: c.era.label,
    tech: { deny: off.filter((x) => TECH_BRANCH.test(x)), speed: e.speed },
    actions: { deny: off.filter((x) => !TECH_BRANCH.test(x)) },
    surveillance: { max: e.surv }, travel: e.travel, info: e.info, health: e.health,
    baseline: { vaccine: e.vaccine, therapeutic: e.therapeutic, diagnostics: e.dx },
    // Each beat with choices fires its decision event (weight 0) the day after the notice; see events.js.
    scriptedBeats: wired.beats.length ? wired.beats
      : beats.filter((b) => b.trigger.day >= 0).map((b) => ({ id: b.id, day: b.trigger.day, title: b.title, body: b.body })),
    historicalOutcome: num,
    ...(e.maxDays ? { maxDays: e.maxDays } : {}),
  };
  const national = c.mode === 'national';
  const sim = { mode: national ? 'national' : 'global', startISO: c.origin.startDate, scenario, era };
  if (national) sim.home = c.nation || c.origin.country;
  if (wired.events.length) sim.extraEvents = wired.events;
  return { ...c, beats, status: PLAYABLE.has(c.id) ? 'playable' : 'draft', historicalOutcome: { ...c.historicalOutcome, numeric: past }, sim };
}

export const HISTORY_CAMPAIGNS = TABLE.map(build);
