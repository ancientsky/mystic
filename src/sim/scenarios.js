// Scenario pathogen library. Parameters are fact-sheet-level approximations of published ranges
// (WHO / US CDC / ECDC / peer-reviewed estimates) — see `sources` on each entry (shown in the Codex).
// Fictionalised where the design calls for it (e.g. "enhanced human-to-human" Nipah); `r0Range` documents the range.
//
// Field glossary
//   r0            basic reproduction number in a fully susceptible, unmitigated, average-contact population
//   latent        mean days from infection to infectiousness      incub   mean incubation period (days)
//   infectious    mean infectious period in the community (days)  serial  mean serial interval (days)
//   presym        share of transmission before symptom onset      asymp   asymptomatic / subclinical fraction
//   hosp          fraction of infections needing hospital care    hospDays mean length of stay
//   ifr           infection fatality ratio with good supportive care; ifrPoor = without access to care
//   ageSkew       0..1 how strongly severity rises with population age
//   routes        transmission-route weights (sum 1): resp(droplet) air(aerosol) contact fecal vector fluid
//   noso          share of transmission potential amplified in health facilities without IPC
//   spill         expected zoonotic/environmental spillover infections per day at the origin until source control
//   susc          who is susceptible: all | network (limited contact network) | wash | climate (vector range) | immune (routine vaccine)
//   mut           relative variant-emergence rate
//   counter       existing countermeasures at day 0 (dx: validated diagnostics; vax; tx) + when the world would
//                 get them without MYSTIC (vaxBaseDay / txBaseDay, null = not in the time frame)
import { rnd, rndRange, rndPick } from './rng.js';

const R = (resp, air, contact, fecal, vector, fluid) => ({ resp, air, contact, fecal, vector, fluid });
const keys = (id) => ({
  nameKey: `sim.sc.${id}.name`, descKey: `sim.sc.${id}.desc`, agentKey: `sim.sc.${id}.agent`,
  originKey: `sim.sc.${id}.origin`, syndromeKey: `sim.sc.${id}.syndrome`, strategyKey: `sim.sc.${id}.strategy`,
});

const LIST = [
  {
    id: 'sarsx', difficulty: 3, novel: true, tags: ['respiratory', 'viral', 'novel', 'pandemic'],
    r0: 2.8, r0Range: [2.2, 3.5], latent: 3.5, incub: 5.2, infectious: 6, serial: 5.5, presym: 0.4, asymp: 0.35,
    hosp: 0.035, hospDays: 10, ifr: 0.0035, ifrPoor: 0.006, ageSkew: 1, disp: 0.6,
    season: { amp: 0.2, mode: 'winter' }, waning: 330, routes: R(0.5, 0.35, 0.15, 0, 0, 0), noso: 0.15, spill: 0.02,
    susc: { mode: 'all' }, mut: 1,
    counter: { dx: false, vax: null, tx: null, vaxBaseDay: 480, txBaseDay: 300 },
    origins: [['VNM', 'Hanoi'], ['LAO', 'Vientiane'], ['MMR', 'Mandalay'], ['THA', 'Chiang Mai'], ['IDN', 'Surabaya'], ['KHM', 'Phnom Penh']],
    seedInf: 12, preDays: 16, catDeaths: 2.2e+07, deathRef: 12000,
    sources: ['WHO: Coronavirus disease (COVID-19) fact sheet', 'WHO-China Joint Mission report (2020)', 'US CDC COVID-19 Pandemic Planning Scenarios', 'ECDC: SARS-CoV-2 factsheet', 'COVID-19 Forecasting Team, Lancet 2022 (age-specific IFR)'],
  },
  {
    id: 'fluh5', difficulty: 3, novel: true, tags: ['respiratory', 'viral', 'influenza', 'pandemic'],
    r0: 1.9, r0Range: [1.4, 2.4], latent: 1.5, incub: 2, infectious: 3.5, serial: 2.9, presym: 0.25, asymp: 0.3,
    hosp: 0.03, hospDays: 7, ifr: 0.009, ifrPoor: 0.017, ageSkew: 0.3, disp: 0.3,
    season: { amp: 0.3, mode: 'winter' }, waning: 400, routes: R(0.6, 0.3, 0.1, 0, 0, 0), noso: 0.05, spill: 0.03,
    susc: { mode: 'all' }, mut: 0.8,
    counter: { dx: true, vax: null, tx: { eff: 0.75, pep: 0.1 }, vaxBaseDay: 240, txBaseDay: 0 },
    origins: [['IDN', 'Jakarta'], ['EGY', 'Cairo'], ['VNM', 'Ho Chi Minh City'], ['BGD', 'Dhaka'], ['USA', 'Fresno'], ['KHM', 'Phnom Penh']],
    seedInf: 15, preDays: 9, catDeaths: 9e+06, deathRef: 6000,
    sources: ['WHO: Influenza (avian and other zoonotic) fact sheet', 'WHO Pandemic Influenza Severity Assessment (PISA)', 'US CDC Influenza Risk Assessment Tool (IRAT)', 'ECDC: Avian influenza overview', 'Biggerstaff et al., BMC Infect Dis 2014 (R estimates)'],
  },
  {
    id: 'ebola', difficulty: 3, novel: false, tags: ['hemorrhagic', 'viral', 'filovirus', 'contact'],
    r0: 2.0, r0Range: [1.5, 2.5], latent: 9, incub: 9, infectious: 7, serial: 15, presym: 0, asymp: 0.05,
    hosp: 0.8, hospDays: 9, ifr: 0.35, ifrPoor: 0.62, ageSkew: 0, disp: 0.7,
    season: { amp: 0, mode: 'none' }, waning: 0, routes: R(0, 0, 0.25, 0, 0, 0.75), noso: 0.35, spill: 0.01,
    susc: { mode: 'all' }, mut: 0.05,
    counter: { dx: true, vax: { ve: 0.9, stock: 5e5, rate: 12000, waning: 0 }, tx: { eff: 0.6, pep: 0 }, vaxBaseDay: 0, txBaseDay: 0 },
    origins: [['COD', 'Kinshasa'], ['NGA', 'Lagos'], ['UGA', 'Kampala'], ['GIN', 'Conakry'], ['SLE', 'Freetown'], ['CIV', 'Abidjan']],
    seedInf: 60, preDays: 36, catDeaths: 120000, deathRef: 60,
    sources: ['WHO: Ebola disease fact sheet', 'WHO Ebola Response Team, NEJM 2014', 'Henao-Restrepo et al., Lancet 2017 (rVSV-ZEBOV ring trial)', 'Mulangu et al., NEJM 2019 (PALM trial)', 'US CDC: Ebola disease basics'],
  },
  {
    id: 'nipah', difficulty: 5, novel: false, tags: ['respiratory', 'viral', 'henipavirus', 'zoonotic', 'encephalitis'],
    r0: 1.7, r0Range: [0.3, 1.8], latent: 9, incub: 9, infectious: 6, serial: 13, presym: 0.05, asymp: 0.1,
    hosp: 0.75, hospDays: 9, ifr: 0.5, ifrPoor: 0.72, ageSkew: 0, disp: 0.8,
    season: { amp: 0.1, mode: 'winter' }, waning: 0, routes: R(0.5, 0.05, 0.15, 0, 0, 0.3), noso: 0.3, spill: 0.05,
    susc: { mode: 'all' }, mut: 0.15,
    counter: { dx: true, vax: null, tx: null, vaxBaseDay: null, txBaseDay: null },
    origins: [['BGD', 'Dhaka'], ['IND', 'Kozhikode'], ['MYS', 'Kuala Lumpur'], ['PHL', 'Davao']],
    seedInf: 40, preDays: 28, catDeaths: 30000, deathRef: 40,
    sources: ['WHO: Nipah virus fact sheet', 'Nikolay et al., NEJM 2019 (transmission in Bangladesh)', 'WHO R&D Blueprint: Nipah roadmap', 'CEPI priority pathogens', 'US CDC: About Nipah virus'],
  },
  {
    id: 'mpox', difficulty: 2, novel: false, tags: ['contact', 'viral', 'orthopox'],
    r0: 1.6, r0Range: [1.1, 2.4], latent: 8, incub: 8, infectious: 16, serial: 12, presym: 0.05, asymp: 0.1,
    hosp: 0.08, hospDays: 10, ifr: 0.012, ifrPoor: 0.035, ageSkew: 0, disp: 0.7,
    season: { amp: 0, mode: 'none' }, waning: 0, routes: R(0.05, 0, 0.5, 0, 0, 0.45), noso: 0.05, spill: 0.03,
    susc: { mode: 'network', frac: 0.05 }, mut: 0.08,
    counter: { dx: true, vax: { ve: 0.8, stock: 2e6, rate: 30000, waning: 0 }, tx: null, vaxBaseDay: 0, txBaseDay: null },
    origins: [['COD', 'Bukavu'], ['BDI', 'Bujumbura'], ['UGA', 'Kampala'], ['KEN', 'Nairobi'], ['RWA', 'Kigali'], ['CAF', 'Bangui']],
    seedInf: 90, preDays: 45, catDeaths: 10000, deathRef: 12,
    sources: ['WHO: Mpox fact sheet', 'WHO Disease Outbreak News: mpox clade Ib (2024)', 'Africa CDC mpox continental response plan', 'US CDC: Mpox clinical recognition', 'ECDC: Mpox epidemiological update'],
  },
  {
    id: 'cholera', difficulty: 2, novel: false, tags: ['enteric', 'bacterial', 'waterborne', 'disaster'],
    r0: 2.2, r0Range: [1.1, 2.7], latent: 1.5, incub: 1.5, infectious: 5, serial: 5, presym: 0.1, asymp: 0.75,
    hosp: 0.06, hospDays: 4, ifr: 0.0008, ifrPoor: 0.007, ageSkew: 0, disp: 0.4,
    season: { amp: 0.25, mode: 'rainy' }, waning: 1100, routes: R(0, 0, 0.1, 0.9, 0, 0), noso: 0, spill: 0.2,
    susc: { mode: 'wash' }, mut: 0.02,
    counter: { dx: true, vax: { ve: 0.65, stock: 3e6, rate: 90000, waning: 1100 }, tx: { eff: 0.8, pep: 0.1 }, vaxBaseDay: 0, txBaseDay: 0 },
    origins: [['MOZ', 'Beira'], ['HTI', 'Port-au-Prince'], ['YEM', "Sana'a"], ['BGD', 'Chittagong'], ['SDN', 'Khartoum'], ['MWI', 'Blantyre'], ['PAK', 'Karachi']],
    seedInf: 60, preDays: 6, catDeaths: 600000, deathRef: 500,
    sources: ['WHO: Cholera fact sheet', 'GTFCC: Ending Cholera — A Global Roadmap to 2030', 'WHO position paper on cholera vaccines (2017)', 'US CDC: Cholera — Vibrio cholerae infection', 'ECDC: Cholera worldwide overview'],
  },
  {
    id: 'measles', difficulty: 2, novel: false, tags: ['respiratory', 'viral', 'vaccine-preventable', 'airborne'],
    r0: 15, r0Range: [12, 18], latent: 10, incub: 11, infectious: 8, serial: 12, presym: 0.3, asymp: 0.02,
    hosp: 0.18, hospDays: 6, ifr: 0.0015, ifrPoor: 0.03, ageSkew: 0, disp: 0.4,
    season: { amp: 0.15, mode: 'winter' }, waning: 0, routes: R(0.2, 0.8, 0, 0, 0, 0), noso: 0.1, spill: 0,
    susc: { mode: 'immune' }, mut: 0,
    counter: { dx: true, vax: { ve: 0.95, stock: 4e7, rate: 900000, waning: 0 }, tx: null, vaxBaseDay: 0, txBaseDay: null },
    origins: [['ROU', 'Bucharest'], ['PHL', 'Manila'], ['UKR', 'Kyiv'], ['MDG', 'Antananarivo'], ['NGA', 'Kano'], ['YEM', 'Aden'], ['AFG', 'Kabul']],
    seedInf: 80, preDays: 20, catDeaths: 1e+06, deathRef: 800,
    sources: ['WHO: Measles fact sheet', 'Guerra et al., Lancet Infect Dis 2017 (R0 review)', 'US CDC: Measles for healthcare providers', 'ECDC: Measles factsheet', 'WHO/UNICEF immunization coverage estimates (WUENIC)'],
  },
  { // since round 2 — enterovirus A71: hand, foot and mouth disease with rare brainstem encephalitis in young children
    id: 'ev71', difficulty: 2, novel: false, modes: ['national'], tags: ['enteric', 'respiratory', 'contact', 'viral', 'enterovirus', 'paediatric'],
    r0: 4.2, r0Range: [2.5, 5.5], latent: 3, incub: 4, infectious: 9, serial: 5, presym: 0.25, asymp: 0.7,
    hosp: 0.004, hospDays: 5, ifr: 0.00006, ifrPoor: 0.0003, ageSkew: -1, disp: 0.5,
    season: { amp: 0.4, mode: 'summer' }, waning: 0, routes: R(0.3, 0, 0.3, 0.4, 0, 0), noso: 0.03, spill: 0,
    susc: { mode: 'network', frac: 0.085 }, mut: 0.1, npiBoost: { schools: 2.6, hygiene: 1.5 },
    counter: { dx: true, vax: null, tx: null, vaxBaseDay: 240, txBaseDay: null },
    origins: [['TWN', 'Taichung'], ['MYS', 'Sibu'], ['VNM', 'Ho Chi Minh City'], ['CHN', 'Fuyang'], ['KHM', 'Phnom Penh'], ['THA', 'Bangkok']],
    seedInf: 120, preDays: 14, catDeaths: 20000, deathRef: 15,
    sources: ['WHO WPRO: A Guide to Clinical Management and Public Health Response for Hand, Foot and Mouth Disease (2011)', 'Ho et al., N Engl J Med 1999 (Taiwan 1998 epidemic)', 'Taiwan CDC: Enterovirus infection with severe complications — surveillance', 'Takahashi et al., PLoS Med 2016 (HFMD dynamics)', 'US CDC: Hand, Foot, and Mouth Disease'],
  },
  { // since round 2 — enterovirus D68: respiratory illness in children with acute flaccid myelitis as the rare severe outcome
    id: 'evd68', difficulty: 2, novel: false, modes: ['national'], tags: ['respiratory', 'viral', 'enterovirus', 'paediatric'],
    r0: 3.2, r0Range: [2, 4.5], latent: 2, incub: 3, infectious: 6, serial: 4, presym: 0.2, asymp: 0.55,
    hosp: 0.006, hospDays: 5, ifr: 0.00003, ifrPoor: 0.00015, ageSkew: -1, disp: 0.5,
    season: { amp: 0.35, mode: 'summer' }, waning: 700, routes: R(0.7, 0.1, 0.2, 0, 0, 0), noso: 0.03, spill: 0,
    susc: { mode: 'network', frac: 0.14 }, mut: 0.2, npiBoost: { schools: 2.2 },
    counter: { dx: true, vax: null, tx: null, vaxBaseDay: null, txBaseDay: null },
    origins: [['USA', 'Kansas City'], ['JPN', 'Osaka'], ['TWN', 'Taipei'], ['NLD', 'Utrecht'], ['PHL', 'Manila']],
    seedInf: 150, preDays: 12, catDeaths: 12000, deathRef: 8,
    sources: ['US CDC: Enterovirus D68 and Acute Flaccid Myelitis surveillance', 'Messacar et al., Lancet Infect Dis 2018 (EV-D68 and AFM)', 'Park et al., Sci Transl Med 2021 (EV-D68 epidemic dynamics)', 'ECDC: Rapid risk assessment — enterovirus D68', 'Taiwan CDC: Enterovirus D68 fact sheet'],
  },
  {
    id: 'plague', difficulty: 3, novel: false, tags: ['respiratory', 'bacterial', 'zoonotic'],
    r0: 1.9, r0Range: [1.3, 2.8], latent: 3, incub: 3, infectious: 2.5, serial: 5, presym: 0, asymp: 0,
    hosp: 0.95, hospDays: 6, ifr: 0.88, ifrPoor: 0.98, ageSkew: 0, disp: 0.9,
    season: { amp: 0.1, mode: 'rainy' }, waning: 600, routes: R(0.85, 0, 0.15, 0, 0, 0), noso: 0.1, spill: 0.08,
    susc: { mode: 'all' }, mut: 0.1,
    counter: { dx: true, vax: null, tx: { eff: 0.15, pep: 0.45 }, vaxBaseDay: null, txBaseDay: 0 },
    origins: [['MDG', 'Antananarivo'], ['COD', 'Bunia'], ['PER', 'Trujillo'], ['TZA', 'Arusha']],
    seedInf: 30, preDays: 11, catDeaths: 40000, deathRef: 60,
    sources: ['WHO: Plague fact sheet', 'Randremanana et al., Lancet Infect Dis 2019 (Madagascar 2017)', 'US CDC: Plague — clinicians', 'Gani & Leach, Emerg Infect Dis 2004 (pneumonic plague R0)', 'ECDC: Plague factsheet'],
  },
  {
    id: 'mers', difficulty: 4, novel: false, tags: ['respiratory', 'viral', 'coronavirus', 'zoonotic', 'nosocomial'],
    r0: 1.6, r0Range: [0.5, 1.7], latent: 5.5, incub: 5.5, infectious: 7, serial: 7.6, presym: 0.1, asymp: 0.2,
    hosp: 0.55, hospDays: 12, ifr: 0.2, ifrPoor: 0.32, ageSkew: 0.6, disp: 0.9,
    season: { amp: 0.05, mode: 'winter' }, waning: 500, routes: R(0.55, 0.2, 0.25, 0, 0, 0), noso: 0.45, spill: 0.1,
    susc: { mode: 'all' }, mut: 0.3,
    counter: { dx: true, vax: null, tx: null, vaxBaseDay: 720, txBaseDay: null },
    origins: [['SAU', 'Riyadh'], ['ARE', 'Dubai'], ['QAT', 'Doha'], ['OMN', 'Muscat'], ['JOR', 'Amman']],
    seedInf: 40, preDays: 20, catDeaths: 8000, deathRef: 10,
    sources: ['WHO: Middle East respiratory syndrome coronavirus (MERS-CoV) fact sheet', 'Cauchemez et al., PNAS 2016', 'Korea CDC 2015 outbreak report', 'ECDC: MERS-CoV factsheet', 'US CDC: MERS clinical overview'],
  },
  {
    id: 'dengue', difficulty: 2, novel: false, tags: ['vector', 'viral', 'arbovirus', 'climate'],
    r0: 3.2, r0Range: [2, 5], latent: 10, incub: 6, infectious: 6, serial: 18, presym: 0.2, asymp: 0.7,
    hosp: 0.03, hospDays: 5, ifr: 0.0001, ifrPoor: 0.0009, ageSkew: 0, disp: 0.3,
    season: { amp: 0.45, mode: 'rainy' }, waning: 0, routes: R(0, 0, 0, 0, 1, 0), noso: 0, spill: 0.3,
    susc: { mode: 'climate' }, mut: 0.05,
    counter: { dx: true, vax: { ve: 0.6, stock: 4e6, rate: 80000, waning: 0 }, tx: null, vaxBaseDay: 0, txBaseDay: null },
    origins: [['BRA', 'Rio de Janeiro'], ['IDN', 'Jakarta'], ['PHL', 'Manila'], ['THA', 'Bangkok'], ['IND', 'Chennai'], ['COL', 'Cali'], ['BGD', 'Dhaka']],
    seedInf: 200, preDays: 20, catDeaths: 450000, deathRef: 500,
    sources: ['WHO: Dengue and severe dengue fact sheet', 'Bhatt et al., Nature 2013 (global burden)', 'WHO position paper on dengue vaccines (2024)', 'US CDC: Dengue clinical presentation', 'ECDC: Dengue worldwide overview'],
  },
  {
    id: 'yfever', difficulty: 3, novel: false, tags: ['vector', 'viral', 'arbovirus', 'hemorrhagic', 'vaccine-preventable'],
    r0: 3.4, r0Range: [2.5, 7], latent: 12, incub: 4.5, infectious: 5, serial: 15, presym: 0.1, asymp: 0.55,
    hosp: 0.12, hospDays: 8, ifr: 0.02, ifrPoor: 0.04, ageSkew: 0, disp: 0.4,
    season: { amp: 0.4, mode: 'rainy' }, waning: 0, routes: R(0, 0, 0, 0, 1, 0), noso: 0, spill: 0.2,
    susc: { mode: 'climate', preImm: 0.55, scale: 0.3 }, mut: 0.01,
    counter: { dx: true, vax: { ve: 0.97, stock: 6e6, rate: 200000, waning: 0 }, tx: null, vaxBaseDay: 0, txBaseDay: null },
    origins: [['AGO', 'Luanda'], ['COD', 'Kinshasa'], ['NGA', 'Lagos'], ['BRA', 'São Paulo'], ['GHA', 'Accra']],
    seedInf: 60, preDays: 18, catDeaths: 2.5e+06, deathRef: 2500,
    sources: ['WHO: Yellow fever fact sheet', 'Johansson et al., Trans R Soc Trop Med Hyg 2014 (severity)', 'Kraemer et al., Lancet Infect Dis 2017 (Angola 2015–16)', 'WHO EYE Strategy 2017–2026', 'WHO position on fractional-dose yellow fever vaccine (2017)'],
  },
];

/** Static catalog, keyed by id. `diseasex` is rolled per game by `resolveScenario`. */
export const SCENARIOS = {};
/** Every catalog entry has `modes`: the game modes whose New Operation screen should offer it (since round 2). */
const ALL_MODES = Object.freeze(['global', 'national']);
for (const s of LIST) SCENARIOS[s.id] = Object.freeze({ ...keys(s.id), modes: ALL_MODES, ...s });
SCENARIOS.diseasex = Object.freeze({
  modes: ALL_MODES,
  ...keys('diseasex'), id: 'diseasex', difficulty: 4, novel: true, randomized: true, tags: ['novel', 'unknown'],
  sources: ['WHO R&D Blueprint: prioritizing diseases for research and development ("Disease X")', 'CEPI 100 Days Mission', 'WHO: Managing epidemics handbook (2nd ed., 2023)'],
});

const X_ARCHETYPES = [
  { // novel respiratory virus (paramyxo / corona / orthomyxo-like)
    tag: 'respiratory', catK: 0.22, r0: [1.8, 4.2], latent: [2, 6], infectious: [4, 8], presym: [0.1, 0.5], asymp: [0.1, 0.45],
    hosp: [0.03, 0.15], ifr: [0.004, 0.04], ageSkew: [0, 1], routes: () => R(0.5, 0.35, 0.15, 0, 0, 0), noso: [0.05, 0.3],
    season: { amp: 0.2, mode: 'winter' }, susc: { mode: 'all' }, waning: [250, 600], mut: [0.4, 1.2], vaxBaseDay: [420, 620],
    origins: [['IDN', 'Medan'], ['BRA', 'Manaus'], ['IND', 'Kolkata'], ['NGA', 'Ibadan'], ['MEX', 'Puebla'], ['TUR', 'Izmir'], ['ZAF', 'Durban'], ['PER', 'Iquitos']],
  },
  { // haemorrhagic / severe contact-transmitted virus
    tag: 'hemorrhagic', catK: 0.0004, r0: [1.4, 2.4], latent: [5, 11], infectious: [5, 9], presym: [0, 0.1], asymp: [0.02, 0.2],
    hosp: [0.5, 0.85], ifr: [0.15, 0.45], ageSkew: [0, 0.2], routes: () => R(0.1, 0, 0.3, 0, 0, 0.6), noso: [0.25, 0.45],
    season: { amp: 0, mode: 'none' }, susc: { mode: 'all' }, waning: [0, 0], mut: [0.05, 0.2], vaxBaseDay: [700, 1000],
    origins: [['GHA', 'Kumasi'], ['BOL', 'Santa Cruz'], ['TZA', 'Mwanza'], ['CMR', 'Douala'], ['SDS', 'Juba'], ['GAB', 'Libreville'], ['ETH', 'Addis Ababa']],
  },
  { // novel enteric pathogen
    tag: 'enteric', catK: 0.2, r0: [1.8, 3.2], latent: [1, 4], infectious: [4, 9], presym: [0.1, 0.3], asymp: [0.4, 0.75],
    hosp: [0.05, 0.15], ifr: [0.003, 0.012], ageSkew: [0, 0.3], routes: () => R(0, 0, 0.2, 0.8, 0, 0), noso: [0, 0.1],
    season: { amp: 0.25, mode: 'rainy' }, susc: { mode: 'wash' }, waning: [300, 900], mut: [0.05, 0.3], vaxBaseDay: [600, 900],
    origins: [['PAK', 'Lahore'], ['ETH', 'Dire Dawa'], ['NPL', 'Kathmandu'], ['ZMB', 'Lusaka'], ['SOM', 'Mogadishu'], ['PNG', 'Port Moresby']],
  },
  { // novel arbovirus
    tag: 'vector', catK: 0.2, r0: [2.2, 4.5], latent: [7, 11], infectious: [4, 7], presym: [0.1, 0.2], asymp: [0.4, 0.75],
    hosp: [0.04, 0.15], ifr: [0.002, 0.03], ageSkew: [0, 0.3], routes: () => R(0, 0, 0, 0, 0.92, 0.08), noso: [0, 0],
    season: { amp: 0.4, mode: 'rainy' }, susc: { mode: 'climate' }, waning: [0, 0], mut: [0.02, 0.15], vaxBaseDay: [650, 950],
    origins: [['VEN', 'Maracaibo'], ['MYS', 'Johor Bahru'], ['KEN', 'Mombasa'], ['LKA', 'Colombo'], ['MEX', 'Mérida'], ['CIV', 'Abidjan']],
  },
];

/** Resolve the concrete parameter set for a game (rolls Disease X from the given rng state). Result is plain JSON. */
export const X_ARCHETYPE_TAGS = X_ARCHETYPES.map((a) => a.tag);
/** `archetype` (optional, since round 2) forces the Disease X archetype instead of rolling it. */
export function resolveScenario(scenarioId, rng, archetype) {
  const base = Object.prototype.hasOwnProperty.call(SCENARIOS, scenarioId) ? SCENARIOS[scenarioId] : null;
  if (!base) return null;
  if (!base.randomized) return JSON.parse(JSON.stringify(base));
  const forced = archetype ? X_ARCHETYPES.find((x) => x.tag === archetype) : null;
  const a = forced || rndPick(rng, X_ARCHETYPES);
  const u = (r) => rndRange(rng, r[0], r[1]);
  const r2 = (x, d = 2) => Math.round(x * 10 ** d) / 10 ** d;
  const latent = r2(u(a.latent), 1), infectious = r2(u(a.infectious), 1), presym = r2(u(a.presym));
  const hosp = r2(u(a.hosp), 3);
  const ifr = Math.min(hosp * 0.7, r2(Math.exp(rndRange(rng, Math.log(a.ifr[0]), Math.log(a.ifr[1]))), 4));
  const r0 = r2(u(a.r0));
  const origin = rndPick(rng, a.origins);
  const vector = a.tag === 'vector';
  return JSON.parse(JSON.stringify({
    ...base, archetype: a.tag, catK: a.catK, tags: ['novel', 'unknown', a.tag, ...(a.tag === 'enteric' ? ['bacterial'] : ['viral'])],
    r0, r0Range: [r2(r0 * 0.8), r2(r0 * 1.25)], latent, incub: r2(latent + presym * 2 + rnd(rng), 1), infectious,
    serial: r2(latent + infectious * (0.45 + 0.2 * rnd(rng)), 1), presym, asymp: r2(u(a.asymp)),
    hosp, hospDays: Math.round(rndRange(rng, 5, 12)), ifr, ifrPoor: r2(Math.min(hosp * 0.95, ifr * rndRange(rng, 1.6, 3)), 4),
    ageSkew: r2(u(a.ageSkew)), disp: r2(rndRange(rng, 0.3, 0.9)), season: a.season, waning: Math.round(u(a.waning)),
    routes: a.routes(), noso: r2(u(a.noso)), spill: r2(rndRange(rng, 0.02, 0.12)), susc: a.susc, mut: r2(u(a.mut)),
    counter: { dx: false, vax: null, tx: null, vaxBaseDay: Math.round(u(a.vaxBaseDay)), txBaseDay: null },
    origins: [origin], seedInf: vector ? 80 : 16, preDays: Math.round(latent + infectious + rndRange(rng, 6, 14)),
    catDeaths: 0, deathRef: 0, // derived in createGame from severity
  }));
}

export const ROUTES = ['resp', 'air', 'contact', 'fecal', 'vector', 'fluid'];
