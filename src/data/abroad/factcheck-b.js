// Every real-world fact that the Singapore, United States and United Kingdom scenarios lean on, with how sure we are.
// Same grades and fields as ../taiwan/factcheck.js.
//
//   verified-original  the source page itself was opened and the passage read (only www.who.int and www.ecdc.europa.eu
//                      answered from the authoring environment).
//   verified-extract   the authority's own page states it, but only a search extract of that page was seen.
//   secondary          supported by general professional knowledge, another agency or a page covering only part.
//   unverified         looked for and not reachable. The game text keeps to a neutral, general description and does
//                      not rest on detail; read the authority's page before quoting it anywhere else.
//
// WHY SO MUCH IS UNVERIFIED: gov.uk, cdc.gov, usda.gov, fda.gov, moh.gov.sg, cda.gov.sg and the other national sites
// did not resolve from the authoring environment. Nothing was invented to fill the gap: desks are described by
// function ("the food regulator", "the state wildlife agency") and scenario text avoids statute numbers, thresholds,
// alert-level names and dates. Pathogens of the stories are FICTIONAL strains; the entries below cover only the
// textbook facts about their real relatives.
//
// `where` holds content ids: scenarios 'ab.sc.*', case files 'cf.ab-*', institutions 'us.*' / 'sg.*' / 'uk.*'.

const DATE = '2026-12-25';
const WHO = (p) => `https://www.who.int/${p}`;
const ECDC = (p) => `https://www.ecdc.europa.eu/en/${p}`;

/** Statuses, strongest first. */
export const FACT_STATUSES = ['verified-original', 'verified-extract', 'secondary', 'unverified'];
/** Hosts whose pages were opened and read for this table. */
export const OPENED_HOSTS = ['www.who.int', 'www.ecdc.europa.eu'];

const F = (status) => (where, claim, source, ref, says, note = '', corrected = false) => ({
  where: where.split(' '), claim, status, source, ref, says, checked: DATE, note, corrected,
});
const o = F('verified-original');
const x = F('verified-extract');
const s = F('secondary');
const u = (where, claim, note) => F('unverified')(where, claim, null, '', '', note);

export const FACTCHECK = [
  // ---- Opened and read ------------------------------------------------------------------------------------------------
  o('ab.sc.us_blue_ribbon cf.ab-us-swine-barn-line-list', 'People can be infected with swine influenza viruses through contact with infected pigs, including at fairs', WHO('news-room/fact-sheets/detail/influenza-(avian-and-other-zoonotic)'), 'WHO fact sheet: Influenza (avian and other zoonotic)', 'Human infections are mainly acquired through direct contact with infected animals or contaminated environments.', 'The variant strain of the story is fictional.'),
  o('ab.sc.sg_stall_seventeen cf.ab-sg-those-who-stayed-well cf.ab-sg-three-hundred-invoices', 'Salmonellosis usually begins 6 to 72 hours after exposure and lasts 2 to 7 days; eggs are a common vehicle', WHO('news-room/fact-sheets/detail/salmonella-(non-typhoidal)'), 'WHO fact sheet: Salmonella (non-typhoidal)', 'Onset 6–72 hours after ingestion, illness lasts 2–7 days; eggs, poultry and other foods of animal origin implicated.'),
  o('ab.sc.uk_freshers cf.ab-uk-corridor-c cf.ab-uk-wednesday-night', 'Close contacts of a case of meningococcal disease are given antibiotics to clear carriage', WHO('news-room/fact-sheets/detail/meningitis'), 'WHO fact sheet: Meningitis', 'Close contacts of someone with meningococcal disease are given post-exposure antibiotics to clear bacteria from the nose.'),
  o('ab.sc.uk_freshers cf.ab-uk-corridor-c', 'Meningococci are often carried without symptoms and spread by close, prolonged contact', ECDC('meningococcal-disease/factsheet'), 'ECDC factsheet about meningococcal disease', 'Asymptomatic carriage is common; transmission needs close contact; chemoprophylaxis is advised for close contacts.', 'The carriage figures in the scenario ("about one in ten") are round textbook numbers, not taken from this page.'),
  o('ab.sc.uk_hedgerow', 'Zoonotic tuberculosis in people and bovine tuberculosis in animals are treated as one multisectoral problem', WHO('publications/i/item/9789241513043'), 'WHO/FAO/WOAH: Roadmap for zoonotic tuberculosis (2017), overview page', 'A multisectoral roadmap of ten priorities for zoonotic tuberculosis in people and bovine tuberculosis in animals.', 'Only the overview page was read, not the 24-page document.'),
  o('ab.sc.uk_hedgerow', 'Tuberculosis is treatable with a course of several antibiotics taken over months', WHO('news-room/fact-sheets/detail/tuberculosis'), 'WHO fact sheet: Tuberculosis', 'TB disease is treated with antibiotics, most commonly rifampicin, isoniazid, pyrazinamide and ethambutol.', 'That M. bovis is naturally resistant to pyrazinamide, so courses run longer, is textbook knowledge and is NOT on this page: see the secondary entry below.'),
  o('ab.sc.us_transfer_orders cf.ab-us-bed-fourteen cf.ab-us-ninety-days-of-transfers', 'Candida (Candidozyma) auris spreads within and between hospitals, causes outbreaks and is often drug-resistant', ECDC('publications-data/survey-epidemiological-situation-laboratory-capacity-and-preparedness-candidozyma'), 'ECDC survey on C. auris, 2024', 'Reports continued spread in healthcare facilities across countries, with outbreaks and regional or national dissemination.', 'The pan-resistant "clade T" of the story is fictional.'),
  o('ab.sc.sg_airside ab.sc.sg_block_nine ab.sc.uk_winter_pressures cf.ab-sg-engine-room-roster', 'The International Health Regulations (2005) bind 196 countries and cover notification of events and measures at ports and airports', WHO('news-room/questions-and-answers/item/emergencies-international-health-regulations-and-emergency-committees'), 'WHO Q&A: International Health Regulations and Emergency Committees', 'The IHR are legally binding on 196 countries and set out rights and obligations for public health events.', 'Taiwan is not a State Party; scenario text has the countries write to Taiwan\'s authorities directly and does not describe a formal IHR channel.'),

  // ---- Stated by the authority, seen only as a search extract ---------------------------------------------------------
  x('us.aphis ab.sc.us_long_season cf.ab-us-ten-years-of-certificates', 'USDA APHIS runs a voluntary Chronic Wasting Disease Herd Certification Program for farmed cervids with participating states', 'https://www.aphis.usda.gov/livestock-poultry-disease/cervid/chronic-wasting/herd-certification', 'APHIS: CWD Herd Certification Program', 'A voluntary federal–state–industry programme; certified herds meet surveillance and fencing standards for interstate movement.', 'Page not opened. Years-to-certification and other programme detail are not used in game text.'),
  x('sg.cda ab.sc.sg_block_nine ab.sc.sg_airside ab.sc.sg_stall_seventeen', 'Singapore\'s Communicable Diseases Agency is a statutory board under the Ministry of Health, established 1 April 2025', 'https://www.cda.gov.sg/', 'CDA: About us', 'CDA consolidates public health functions for infectious disease from the ministry, the national centre and the health promotion board.', 'Page not opened. Internal divisions of the agency are not described in game text.'),
  x('uk.ukhsa ab.sc.uk_winter_pressures ab.sc.uk_hedgerow ab.sc.uk_freshers', 'The UK Health Security Agency is an executive agency sponsored by the Department of Health and Social Care', 'https://www.gov.uk/government/organisations/uk-health-security-agency/about', 'GOV.UK: UKHSA, About us', 'UKHSA is an executive agency, sponsored by the Department of Health and Social Care.', 'Page not opened. Regional health protection teams are described by function only.'),
  x('uk.devolved ab.sc.uk_winter_pressures ab.sc.uk_hedgerow ab.sc.uk_freshers', 'Health protection is devolved: Scotland, Wales and Northern Ireland have their own public health bodies and ministers', 'https://www.gov.uk/government/organisations/uk-health-security-agency/about', 'GOV.UK: UKHSA, About us', 'UKHSA works with Public Health Scotland, Public Health Wales and the Public Health Agency in Northern Ireland.', 'Page not opened.'),

  // ---- Secondary --------------------------------------------------------------------------------------------------------
  s('ab.sc.us_long_season cf.ab-us-not-detected', 'No human case of chronic wasting disease has been confirmed; agencies nonetheless advise against eating meat from animals that test positive', 'https://www.cdc.gov/chronic-wasting/about/index.html', 'CDC: About chronic wasting disease', 'No CWD infections in people have been reported; hunters are advised to test animals and not eat positives.', 'Seen as a search extract on a host that refuses automated readers. The crossing to humans in the scenario is FICTION and is stated as such in its synopsis.'),
  s('ab.sc.us_long_season cf.ab-us-not-detected', 'Prion tests on lymph tissue can miss early infection: "not detected" is not "free of infection"', null, 'Textbook: diagnostic sensitivity in pre-clinical prion disease', 'Detection depends on the stage of infection and the tissue sampled.', 'General professional knowledge; no page opened.'),
  s('ab.sc.us_blue_ribbon', 'Variant influenza infections in the United States have repeatedly been linked to swine exhibits at agricultural fairs', 'https://www.cdc.gov/swine-flu/index.html', 'CDC: Swine/variant influenza', 'Most reported variant virus infections followed exposure to pigs, often at agricultural fairs.', 'Search extract only.'),
  s('us.cdc us.state_health us.local_health', 'Public health authority in the United States rests mainly with states and localities; CDC advises, funds and assists on request', null, 'General: US public health governance', 'States hold the police power for health; CDC field assistance normally follows a state invitation.', 'General professional knowledge; no page opened.'),
  s('us.state_wildlife us.state_ag us.fda us.tribal us.prion_center us.ltach', 'State wildlife agencies manage wild deer (funded largely by licence revenue); state agriculture departments regulate farmed cervids in most states; FDA regulates animal feed; tribal nations are sovereign governments with their own wildlife and health authority; a national prion surveillance centre examines suspected human prion disease; long-term acute care hospitals take ventilated patients from acute hospitals', null, 'General: US institutions', 'Roles as commonly described in professional literature.', 'General professional knowledge; no page opened. The split between wildlife and agriculture agencies differs by state, which is why the scenario\'s state is a composite.'),
  s('sg.moh sg.ncid sg.taskforce', 'Singapore\'s Ministry of Health sets policy; a national centre for infectious diseases provides clinical care and reference functions; past emergencies were steered by a multi-ministry task force', null, 'General: Singapore health governance', 'Roles as commonly described.', 'No page opened. The scenario calls the cross-government body "a multi-ministry task force" and gives it no fixed membership.'),
  s('uk.dhsc uk.nhs uk.dph', 'The Department of Health and Social Care is UKHSA\'s sponsor; the NHS delivers care; directors of public health sit in local authorities in England', null, 'General: UK health governance', 'Roles as commonly described since the 2013 transfer of public health to local government in England.', 'No page opened.'),
  s('ab.sc.uk_hedgerow cf.ab-uk-what-milk-do-you-drink', 'Mycobacterium bovis is naturally resistant to pyrazinamide; human infection is mostly linked to unpasteurised dairy or close animal contact; pasteurisation kills it; the herd skin test has limited sensitivity', null, 'Textbook: zoonotic tuberculosis', 'Standard textbook statements.', 'No page opened. The scenario says "resistant to one of the standard first-line drugs" and gives a round nine-month course.'),
  s('ab.sc.sg_block_nine cf.ab-sg-room-nine-oh-four', 'Adenovirus has caused respiratory outbreaks in crowded residential settings such as barracks', null, 'Textbook: adenovirus', 'Standard textbook statement.', 'No page opened; the ECDC adenovirus page did not exist at the address tried.'),

  // ---- Unverified -------------------------------------------------------------------------------------------------------
  u('us.fsis us.cms us.fair_board us.nvsl us.state_env', 'State environmental agencies permit landfills and decide on carcass disposal; USDA FSIS inspects meat plants (and its remit over game meat is limited); CMS sets conditions for hospitals and long-term care; county fair boards are local bodies that run exhibitions; USDA\'s National Veterinary Services Laboratories confirm animal disease results', 'Agency sites not reachable. Game text describes each by function only and makes no claim about legal thresholds, inspection exemptions or turnaround times.'),
  u('ab.sc.us_long_season', 'Which federal agency could restrict interstate movement of hunter-harvested venison, and on what legal ground', 'Deliberately left open in the scenario: the event presents it as a dispute between agencies, which is the point of the scene.'),
  u('ab.sc.us_long_season', 'Geography and scale of deer farming and the velvet-antler trade in Taiwan; import rules for cervid products', 'The Taiwan-phase events name 農業部, 衛福部 and 環境部 by their real remits in general terms and set the story\'s deer farms in central Taiwan (Nantou, with seeds in Nantou and Tainan) as a plausible setting, not as a statement of where farms are. A practitioner should review.'),
  u('sg.mom sg.nea sg.sfa sg.airport sg.port sg.moe sg.primary sg.dorm sg.ngo sg.hawkers', 'Singapore: the manpower ministry regulates migrant worker dormitories; the environment agency publishes haze readings and runs hawker centre hygiene; the food agency regulates food safety; airport and port health functions; schools; primary care networks; dormitory operators; worker support groups; hawker associations', 'Singapore government sites not reachable. Desks are described by function. No dormitory standard, haze index threshold, licensing grade or statute is quoted.'),
  u('ab.sc.sg_block_nine ab.sc.sg_airside ab.sc.sg_stall_seventeen', 'The current name and levels of Singapore\'s outbreak alert framework, and the powers under the amended Infectious Diseases Act', 'A search extract mentioned 2024 amendments introducing public health threat and emergency declarations. Scenario events do not name an alert level; the command summary in sg/structure.js mentions the Act and its declarations in general terms only, on the strength of that extract.'),
  u('uk.cobr uk.advisory uk.trust uk.defra uk.apha uk.fsa uk.eho uk.jcvi uk.university uk.farmers uk.wildlife', 'United Kingdom: COBR is the cross-government crisis committee; a scientific advisory group advises it; NHS trusts run hospitals; Defra, APHA and the FSA cover rural policy, animal health and food; environmental health officers work for local authorities; JCVI advises ministers on vaccines; universities are autonomous; farming unions and wildlife groups are voluntary bodies', 'gov.uk and agency sites not reachable. Desks are described by function; the scenarios say that advisers advise and ministers decide and go no further.'),
  u('ab.sc.uk_hedgerow', 'Raw drinking milk may be sold direct by farms in England (including from vending machines at the farm) with a statutory warning, and is banned from sale in Scotland; reactor cattle are compensated at table values; badgers are a protected species; testing intervals differ between England and Wales', 'Widely reported and believed accurate, but no official page could be opened. Percentages and prices in the scenario are invented for the story and marked fictional in its synopsis.'),
  u('ab.sc.uk_freshers', 'Which meningococcal vaccines are offered to UK adolescents and new students, and their coverage', 'The scenario does not name a vaccine or serogroup. The "three in ten missed" figure is spoken by a character as an estimate nobody can confirm.'),
  u('ab.sc.uk_winter_pressures', 'How four-nation coordination and COBR meetings are convened in a health emergency', 'Described only as "four administrations, four sets of advice".'),
  u('ab.sc.us_transfer_orders', 'Federal and state rules on notifying a receiving facility of a patient\'s colonisation status at transfer', 'The scenario treats inter-facility communication as an unsolved practical problem and cites no rule.'),
];

/** Scenes where someone who does this work should read the text before it is treated as more than a game. */
export const PRACTITIONER_REVIEW = [
  { topic: 'Tribal consultation in a wildlife disease response: wording and order of events', where: ['ab.sc.us_long_season'] },
  { topic: 'Carcass disposal options for prion-contaminated material', where: ['ab.sc.us_long_season'] },
  { topic: 'Taiwan: deer farms, velvet antler in traditional medicine, and which ministry leads', where: ['ab.sc.us_long_season'] },
  { topic: 'Migrant worker dormitories: how isolation, pay and movement were actually handled', where: ['ab.sc.sg_block_nine'] },
  { topic: 'Bovine tuberculosis: compensation, badger policy and cross-border herds', where: ['ab.sc.uk_hedgerow'] },
  { topic: 'Meningococcal cluster guidance: when vaccination is added to chemoprophylaxis', where: ['ab.sc.uk_freshers', 'cf.ab-uk-corridor-c'] },
  { topic: 'Speaking with a bereaved family during an outbreak', where: ['ab.sc.uk_freshers'] },
];

/** Entries that touch one content id, for a "sources" panel. */
export const factsFor = (id) => FACTCHECK.filter((f) => f.where.includes(id));

/** Number of entries in each status, and how many led to a change in the game text. */
export function factcheckCounts() {
  const n = { corrected: 0 };
  for (const k of FACT_STATUSES) n[k] = 0;
  for (const f of FACTCHECK) { n[f.status] += 1; if (f.corrected) n.corrected += 1; }
  return n;
}
