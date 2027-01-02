// What was actually done, as a dated script in the engine's action vocabulary (docs/SIM_API.md).
//
// `historicalPolicy` lets the simulation be tested against the record: replay these orders, take these choices, and the
// outcome should fall inside `targetBand` (basis.js). It is NOT a recommendation, and it is not a complete history. Each
// step says how firmly it is grounded:
//   documented   the measure and its date are in FACTCHECK, or the date is fixed by the campaign's own verified timeline
//                (the engine action is the nearest equivalent; the note says what was really ordered)
//   approximate  the measure was taken, but the day, the level or the mapping is our reading, often from general
//                knowledge and without an entry in FACTCHECK. Do not quote these dates.
// Measures with no counterpart in the engine are listed in `gaps`, not approximated by something they were not.
// REPLAY: give an order on its day; if the engine refuses it for a passing reason (not detected yet, cooldown, funds),
// try again on each of the next 21 days, then drop it and report it.
// `choices` gives the option taken in history for a beat; beats missing from it had no single historical answer
// (several countries acted differently, or the scene is invented) and must be resolved by the caller.
const HOME = { kind: 'home' }, WORLD = { kind: 'global' };
const C = (id) => ({ kind: 'country', id });            // a Taiwanese county is a 'country' node in national mode
const doc = (day, type, params, note) => ({ day, action: { type, ...params }, evidence: 'documented', note });
const apx = (day, type, params, note) => ({ day, action: { type, ...params }, evidence: 'approximate', note });

export const HISTORICAL_POLICY = {
  'camp.flu1918': {
    steps: [
      doc(213, 'npi.recommend', { scope: C('USA'), npi: 'schools', level: 3 }, 'Philadelphia closed schools on 3 October 1918; most large US cities acted within weeks.'),
      doc(213, 'npi.recommend', { scope: C('USA'), npi: 'gatherings', level: 2 }, 'Bans on gatherings, same order.'),
      apx(235, 'npi.recommend', { scope: C('USA'), npi: 'masks', level: 2 }, 'Mask orders in several western US cities from late October.'),
    ],
    choices: { 'b.camp': 'routine', 'b.censor': 'comply', 'b.parade': 'hold' },
    gaps: ['No worldwide coordination existed; almost every measure was municipal, and the engine acts on countries.'],
  },
  'camp.flu1957': {
    steps: [
      apx(212, 'vax.policy', { policy: 'frontline' }, 'US doses went first to the forces, health workers and essential services in late summer.'),
      apx(215, 'vax.campaign', { country: 'USA' }, 'About 40 million doses were distributed in the autumn.'),
    ],
    choices: {},
    gaps: ["Vaccine development cannot be scripted: the engine's vaccine projects require sequencing first. The vaccine arrives on the date in `sim.era.baseline.vaccine` instead.", 'Community closures were not recommended generally; school absence, not policy, did most of the closing.'],
  },
  'camp.flu1968': {
    steps: [
      doc(125, 'vax.campaign', { country: 'USA' }, 'The first lot was released on 15 November 1968.'),
    ],
    choices: {},
    gaps: ["Vaccine development cannot be scripted: the engine's vaccine projects require sequencing first. The vaccine arrives on the date in `sim.era.baseline.vaccine` instead.", 'No closures or border measures of note were adopted; the policy is nearly passive by design.'],
  },
  'camp.smallpox1967': {
    steps: [
      apx(1, 'vax.policy', { policy: 'equity' }, 'The Intensified Programme combined mass vaccination with donated freeze-dried vaccine.'),
      apx(30, 'surv.upgrade', { program: 'sentinel' }, 'Surveillance and containment became the core of the programme.'),
      apx(180, 'vax.policy', { policy: 'hotspot' }, 'Containment vaccination around outbreaks replaced coverage as the main tool from the late 1960s.'),
      apx(200, 'team.deploy', { team: 1, country: 'NGA', task: 'ring' }, 'West and Central Africa programme.'),
      apx(2400, 'team.deploy', { team: 1, country: 'IND', task: 'ring' }, 'The intensified campaign in India from 1973.'),
      apx(2800, 'team.deploy', { team: 2, country: 'BGD', task: 'ring' }, 'Bangladesh, the last stronghold of variola major.'),
      apx(3500, 'team.deploy', { team: 1, country: 'ETH', task: 'ring' }, 'Ethiopia, then the Ogaden.'),
      apx(3750, 'team.deploy', { team: 2, country: 'SOM', task: 'ring' }, 'Somalia, 1977.'),
    ],
    choices: { 'b.mass': 'rethink', 'b.ring': 'adopt', 'b.reward': 'reward', 'b.last': 'ring', 'b.verify': 'verify' },
    gaps: ['House-to-house search and rewards for reports have no engine action.'],
  },
  'camp.sars2003': {
    steps: [
      doc(116, 'comms.briefing', {}, 'WHO global alert, 12 March 2003.'),
      apx(118, 'team.deploy', { team: 1, country: 'VNM', task: 'ipc' }, 'International team in Hanoi, where the hospital outbreak was brought under control.'),
      doc(119, 'travel.advisory', { level: 1 }, 'Emergency travel advice, 15 March 2003.'),
      apx(120, 'rd.start', { tech: 'gen.seq' }, 'The WHO network of laboratories began sharing results from mid-March.'),
      apx(130, 'team.deploy', { team: 2, country: 'CHN', task: 'investigate' }, 'WHO team in China from late March; access to Guangdong came in early April.'),
      doc(137, 'travel.advisory', { level: 2 }, 'Recommendation against non-essential travel to Hong Kong and Guangdong, 2 April 2003.'),
      apx(145, 'npi.recommend', { scope: C('CHN'), npi: 'gatherings', level: 2 }, 'From mid-April China cancelled gatherings and closed venues in affected cities.'),
      doc(158, 'npi.recommend', { scope: C('CHN'), npi: 'schools', level: 3 }, 'Beijing suspended its primary and secondary schools on 23 April 2003. The order covers the whole country, which overstates it.'),
      doc(188, 'travel.advisory', { level: 1 }, 'The recommendation for Hong Kong and Guangdong was lifted on 23 May 2003.'),
      doc(231, 'travel.advisory', { level: 0 }, 'All chains declared broken on 5 July 2003.'),
    ],
    choices: { 'b.hotel': 'local', 'b.alert': 'issue', 'b.lab': 'share', 'b.end': 'wait' },
    gaps: ['Hong Kong is not a node of the world map, so measures there and the Amoy Gardens investigation cannot be ordered.', 'Mass home quarantine has no global-mode action.'],
  },
  'camp.h1n12009': {
    steps: [
      doc(41, 'gov.committee', {}, 'First Emergency Committee under the 2005 regulations, 25 April 2009.'),
      doc(41, 'gov.pheic', {}, 'Declared the same day.'),
      apx(43, 'npi.recommend', { scope: C('MEX'), npi: 'schools', level: 3 }, 'Mexico suspended schools nationwide in the last days of April.'),
      apx(43, 'npi.recommend', { scope: C('MEX'), npi: 'gatherings', level: 2 }, 'With restaurants, venues and public events.'),
      doc(204, 'vax.campaign', { country: 'USA' }, 'First US doses, 5 October 2009.'),
      apx(215, 'vax.policy', { policy: 'donor' }, 'Donated doses were pledged for low-income countries in the autumn.'),
      doc(513, 'gov.endpheic', {}, 'Post-pandemic period announced, 10 August 2010.'),
    ],
    choices: { 'b.declare': 'declare', 'b.equity': 'donate' },
    gaps: ["Vaccine development cannot be scripted: the engine's vaccine projects require sequencing first. The vaccine arrives on the date in `sim.era.baseline.vaccine` instead.", 'No travel restriction was recommended by WHO at any point, so none is scripted.'],
  },
  'camp.ebola2014': {
    steps: [
      apx(90, 'team.deploy', { team: 1, country: 'GIN', task: 'investigate' }, 'International teams reached Guinea in the last week of March 2014.'),
      apx(180, 'team.deploy', { team: 2, country: 'SLE', task: 'trace' }, 'The response in Sierra Leone built up from June.'),
      doc(225, 'gov.committee', {}, 'Emergency Committee, concluded 8 August 2014.'),
      doc(225, 'gov.pheic', {}, 'Declared 8 August 2014.'),
      apx(240, 'team.hire', {}, 'The international surge followed the declaration.'),
      apx(245, 'team.deploy', { team: 3, country: 'LBR', task: 'ipc' }, 'Treatment capacity and infection control in Monrovia.'),
      apx(250, 'hs.ppe', { country: 'LBR' }, 'Protective equipment, late summer.'),
      apx(265, 'hs.surge', { country: 'LBR' }, 'Treatment centres opened through the autumn.'),
      apx(270, 'hs.surge', { country: 'SLE' }, 'The same in Sierra Leone.'),
      doc(279, 'team.deploy', { team: 2, country: 'SLE', task: 'burial' }, 'Procedure for safe and dignified burial approved on 1 October 2014.'),
      apx(285, 'comms.community', { country: 'SLE' }, 'Social mobilisation in the affected districts.'),
      apx(290, 'comms.community', { country: 'LBR' }, 'The same in Liberia.'),
      doc(452, 'team.deploy', { team: 1, country: 'GIN', task: 'ring' }, 'Ring vaccination trial, from 23 March 2015.'),
      doc(824, 'gov.endpheic', {}, 'Emergency ended on 29 March 2016.'),
    ],
    choices: { 'b.ring': 'trial', 'b.tail': 'survivors' },
    gaps: ['Flight suspensions imposed by individual countries and airlines were against WHO advice and are not scripted.'],
  },
  'camp.merskorea2015': {
    steps: [
      apx(1, 'nat.trace.hire', {}, 'First case confirmed on 20 May 2015; contact tracing begins, at first with a definition that was too narrow.'),
      doc(18, 'nat.brief', { stance: 'candid' }, 'The names of 24 hospitals are published on 7 June 2015; one later study dates the disclosure to 5 June.'),
      apx(18, 'nat.trace.mobilise', {}, 'Tracing and quarantine expand sharply; more than 16,000 people are quarantined in all.'),
      apx(20, 'npi.recommend', { scope: HOME, npi: 'schools', level: 1 }, 'More than 2,000 schools closed for some days in June, by local decision.'),
      apx(24, 'hs.ppe', { country: 'KR-CAP' }, 'Infection control reinforced around the joint mission of June 2015.'),
      apx(25, 'nat.iso.compensate', { on: true }, 'Livelihood support for people in quarantine.'),
    ],
    choices: { 'b.contact': 'rule', 'b.list': 'keep', 'b.camel': 'print', 'b.er': 'wait', 'b.daejeon': 'cohort', 'b.678': 'wait', 'b.map': 'rumour', 'b.text': 'again', 'b.names': 'publish', 'b.schools': 'local', 'b.village': 'cordon', 'b.dialysis': 'cohort', 'b.close': 'partial', 'b.zero': 'two', 'b.after': 'reform' },
    gaps: ['Partial closure of a single hospital, ward quarantine and the dialysis unit are decisions in the beats, not engine actions.', 'Beats without an entry (the flight, the night press conference, the Geneva call, the nurse) mix real events with an invented decision.'],
  },
  'camp.covid2019': {
    steps: [
      doc(53, 'gov.committee', {}, 'Second meeting of the Emergency Committee, 30 January 2020.'),
      doc(53, 'gov.pheic', {}, 'Declared the same day.'),
      apx(56, 'npi.recommend', { scope: C('CHN'), npi: 'stayhome', level: 3 }, 'Lockdown of Wuhan from 23 January and restrictions across Hubei and beyond.'),
      apx(60, 'comms.rumor', {}, 'Infodemic management set up in early February.'),
      apx(95, 'npi.recommend', { scope: WORLD, npi: 'gatherings', level: 2 }, 'From mid-March most countries restricted gatherings.'),
      apx(97, 'npi.recommend', { scope: WORLD, npi: 'schools', level: 3 }, 'By the end of March schools were closed in most countries.'),
      apx(100, 'travel.advisory', { level: 1 }, 'Countries closed borders in March although WHO advised against blanket bans.'),
      apx(105, 'npi.recommend', { scope: WORLD, npi: 'stayhome', level: 2 }, 'Stay-at-home orders in many countries from late March to May.'),
      apx(180, 'npi.recommend', { scope: WORLD, npi: 'masks', level: 2 }, 'WHO widened its advice on public masking in early June 2020.'),
      apx(389, 'vax.policy', { policy: 'frontline' }, 'Health workers and the elderly first.'),
      doc(444, 'vax.policy', { policy: 'equity' }, 'First COVAX shipment, to Ghana, 24 February 2021. In practice supply stayed very unequal.'),
      doc(1244, 'gov.endpheic', {}, 'Ended on 5 May 2023.'),
    ],
    choices: { 'b.sequence': 'share', 'b.masks': 'discourage' },
    gaps: ["Vaccine development cannot be scripted: the engine's vaccine projects require sequencing first. The vaccine arrives on the date in `sim.era.baseline.vaccine` instead.", 'National policies differed so widely that a single global script can only describe their average; this is the weakest of the fourteen.'],
  },
  'camp.tw.sars2003': {
    steps: [
      doc(4, 'nat.trace.hire', {}, 'Quarantine of close contacts begins on 18 March 2003.'),
      doc(41, 'nat.alert', { scope: C('TW-TPE'), level: 2 }, 'Hoping Hospital is closed on 24 April; the capital goes onto an emergency footing.'),
      apx(42, 'nat.trace.mobilise', {}, 'Mass tracing and quarantine after the hospital outbreak.'),
      apx(44, 'nat.alert', { scope: HOME, level: 1 }, 'Fever screening and masks nationwide from the end of April.'),
      doc(45, 'nat.border.tier', { region: 'all', tier: 1 }, 'Ten-day quarantine of travellers from affected areas from 28 April. The tier also cuts travel volume, which overstates the order.'),
      apx(50, 'nat.supply.requisition', {}, 'Masks and protective equipment brought under central control in May.'),
      apx(52, 'nat.iso.expand', {}, 'Designated hospitals and isolation rooms in May.'),
      doc(112, 'nat.border.tier', { region: 'all', tier: 0 }, 'Traveller quarantine ends on 4 July.'),
      doc(113, 'nat.alert', { scope: HOME, level: 0 }, 'WHO removes Taiwan from the list on 5 July.'),
    ],
    choices: { 'b.laundry': 'wait', 'b.seal': 'seal', 'b.fever': 'everywhere', 'b.command': 'establish' },
    gaps: ['Confining patients and staff inside one hospital is a decision in the beat, not an engine action.', 'Quarantine of 131,132 people is represented only through tracing capacity.'],
  },
  'camp.tw.ev71.1998': {
    steps: [
      apx(60, 'surv.upgrade', { program: 'sentinel' }, 'Hospital-based reporting of severe and fatal cases was added to the sentinel system in May 1998.'),
      apx(75, 'nat.brief', { stance: 'warn' }, 'Public advice on hand washing and warning signs as deaths mounted in June.'),
      apx(80, 'npi.recommend', { scope: HOME, npi: 'gatherings', level: 1 }, 'Swimming pools and children\'s activities were closed.'),
      apx(80, 'npi.recommend', { scope: HOME, npi: 'wash', level: 2 }, 'Hygiene campaign.'),
    ],
    choices: { 'b.sentinel': 'network', 'b.keep': 'institutionalise' },
    gaps: ['Schools were not closed: sick children were advised to stay home for a week. The engine has no measure for that.', 'Referral networks for paediatric intensive care have no engine action.'],
  },
  'camp.tw.h1n1.2009': {
    steps: [
      apx(1, 'nat.alert', { scope: HOME, level: 1 }, 'The command center had been open since 28 April; the first imported case was found on 20 May. The level is our mapping.'),
      apx(2, 'nat.border.testing', { level: 1 }, 'Fever screening at airports, which found the first case.'),
      apx(60, 'nat.supply.antivirals', {}, 'Antiviral stockpile released to clinics over the summer.'),
      apx(90, 'nat.vax.domestic', {}, 'A domestic vaccine was on order alongside imports.'),
      apx(104, 'npi.recommend', { scope: HOME, npi: 'schools', level: 1 }, 'National standard for suspending single classes, approved in August.'),
      apx(160, 'nat.vax.priority', { priority: 'risk' }, 'Typhoon evacuees first, on 1 November, then health workers, infants and schoolchildren.'),
      doc(165, 'vax.campaign', { country: 'TW-TPE' }, 'Vaccination begins nationwide on 1 November 2009.'),
    ],
    choices: { 'b.school': 'rule' },
    gaps: ['The vaccine campaign acts on one county at a time; a nationwide order would describe history better.'],
  },
  'camp.tw.dengue.2015': {
    steps: [
      apx(20, 'npi.recommend', { scope: C('TW-TNN'), npi: 'vector', level: 1 }, 'Source reduction and focal spraying from the first local cases.'),
      doc(83, 'npi.recommend', { scope: C('TW-TNN'), npi: 'vector', level: 2 }, 'Soldiers deployed for clearing and disinfection from 11 August 2015.'),
      apx(90, 'nat.local.summit', {}, 'Coordination meetings between the Executive Yuan and the southern cities in August and September.'),
      doc(117, 'npi.recommend', { scope: C('TW-TNN'), npi: 'vector', level: 3 }, 'Central command center opened on 14 September 2015.'),
      apx(120, 'npi.recommend', { scope: C('TW-KHH'), npi: 'vector', level: 3 }, 'Kaohsiung, where the peak came later.'),
      apx(125, 'nat.beds.transfer', {}, 'Patients spread between hospitals during the September peak in Tainan.'),
    ],
    choices: { 'b.first': 'source' },
    gaps: ['Winter ended the epidemic; if the engine\'s climate forcing is too weak no policy script will reproduce that.'],
  },
  'camp.tw.covid.2021': {
    steps: [
      apx(1, 'nat.alert', { scope: HOME, level: 2 }, 'Level two from 11 May 2021.'),
      doc(4, 'nat.supply.tests', {}, 'Community testing stations open in Wanhua on 14 May.'),
      doc(5, 'nat.alert', { scope: C('TW-TPE'), level: 3 }, 'Taipei, 15 May.'),
      doc(5, 'nat.alert', { scope: C('TW-NWT'), level: 3 }, 'New Taipei, 15 May.'),
      apx(6, 'nat.trace.mobilise', {}, 'Tracing staff reinforced in the two cities.'),
      doc(9, 'nat.alert', { scope: HOME, level: 3 }, 'Nationwide, 19 May.'),
      apx(9, 'nat.border.tier', { region: 'all', tier: 3 }, 'Entry of most non-residents suspended from 19 May.'),
      doc(12, 'nat.brief', { stance: 'candid' }, 'Backdated corrections are published and explained from 22 May.'),
      apx(20, 'nat.iso.expand', {}, 'Quarantine hotels and enhanced quarantine centres for mild cases.'),
      apx(22, 'nat.beds.transfer', {}, 'Patients moved from the Taipei area to other regions.'),
      apx(33, 'nat.vax.priority', { priority: 'risk' }, 'Doses from Japan, landed on 4 June, given from 12 June to those over 75 as well as to health workers.'),
      doc(78, 'nat.alert', { scope: HOME, level: 2 }, 'Level two, 27 July.'),
    ],
    choices: { 'b.hospital': 'clear', 'b.aircrew': 'ease', 'b.cluster': 'level3', 'b.backlog': 'explain' },
    gaps: ['The first beats fall before day 0 and are told, not played.'],
  },
};
