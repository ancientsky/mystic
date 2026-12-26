// Abroad pack, author A (Japan, Korea, Philippines): every claim about a REAL system or disease that the content leans on,
// with how sure we are. Statuses follow the Taiwan pack (src/data/taiwan/factcheck.js):
//
//   verified-original  the source page itself was opened and the passage read.
//   unverified         not checked against a primary source. `source` is null and `note` says why.
//
// WHY SO MANY ARE UNVERIFIED: the authoring environment could reach www.who.int but NOT the official hosts of the three
// countries (www.mhlw.go.jp, www.kdca.go.kr and doh.gov.ph were refused by the network policy). Every institutional
// claim below was therefore written from general knowledge and is marked `unverified` rather than given an invented
// link. `check` names the page a reviewer should open. Nothing here is a real event: all outbreaks, pathogens, towns,
// hospitals, ships and people in the scenarios are fictional, and the claims are about the standing system only.
//
// Fields: `where` scenario ids ('ab.jp.onsen'), desk ids ('jp.hc') or country codes; `claim` what the content assumes;
// `says` what the opened page says (verified rows only); `check` where to look (unverified rows only).

const DATE = '2026-12-25';
const WHO = (slug) => `https://www.who.int/news-room/fact-sheets/detail/${slug}`;

export const FACT_STATUSES = ['verified-original', 'verified-extract', 'secondary', 'unverified'];
export const OPENED_HOSTS = ['www.who.int'];
export const BLOCKED_HOSTS = ['www.mhlw.go.jp', 'www.kdca.go.kr', 'doh.gov.ph'];

const V = (where, claim, source, says) => ({ where, claim, status: 'verified-original', source, says, checked: DATE, note: '' });
const U = (where, claim, check) => ({ where, claim, status: 'unverified', source: null, says: null, checked: DATE, check,
  note: 'Official host not reachable from the authoring environment; written from general knowledge. Open the named page before print.' });

export const FACTS = [
  // ---- diseases the fictional pathogens are modelled on (WHO fact sheets, opened) -----------------------------------
  V(['ab.ph.barko'], 'Cholera symptoms appear 12 hours to 5 days after infection; most cases are mild and treated with oral rehydration solution; severe cases need intravenous fluids.',
    WHO('cholera'), 'Symptoms appear 12 hours to 5 days after infection. Most people can be treated with oral rehydration solution; severe cases need intravenous fluids and antibiotics.'),
  V(['ab.ph.barko'], 'Oral cholera vaccine is a control tool alongside safe water and sanitation, not a replacement for them.',
    WHO('cholera'), 'Safe water, sanitation and hygiene are essential to prevent cholera; the oral cholera vaccine can help prevent and control it.'),
  V(['ab.kr.ward'], 'MERS-type coronaviruses have spread mainly in health-care settings; the largest outbreak outside the Middle East involved a hospital in the Republic of Korea in 2015.',
    WHO('middle-east-respiratory-syndrome-coronavirus-(mers-cov)'), 'The biggest outbreak outside the Middle East was reported in May 2015, involving a hospital in the Republic of Korea; large outbreaks followed delayed detection and insufficient infection prevention and control.'),
  V(['ab.jp.obon'], 'A measles-like virus is airborne and stays infectious in a room after the patient has left.',
    WHO('measles'), 'Measles is a highly contagious airborne disease; the virus remains active in the air or on surfaces for up to two hours.'),
  V(['ab.ph.bakuna'], 'A second dengue infection carries a greater risk of severe disease, which is why a dengue vaccine policy has to consider prior infection.',
    WHO('dengue-and-severe-dengue'), 'Individuals infected for the second time are at greater risk of severe dengue.'),
  V(['ab.jp.hakucho'], 'People catch avian influenza chiefly through direct contact with infected animals (handling, culling) or contaminated environments; circulating zoonotic viruses have not shown sustained human-to-human spread.',
    WHO('influenza-(avian-and-other-zoonotic)'), 'Direct contact with infected animals during handling, culling or slaughter, or contaminated environments, poses a risk; no sustained human-to-human transmission has been demonstrated.'),

  // ---- Japan ---------------------------------------------------------------------------------------------------------
  U(['jp', 'jp.pref', 'jp.caicm'], 'Under the Act on Special Measures against Novel Influenza etc., governors mainly REQUEST residents and businesses; there is no legal basis for a compulsory general lockdown.', 'Cabinet Secretariat / CAICM pages on the 特措法; e-Gov law text (平成24年法律第31号).'),
  U(['jp.hc', 'jp.pref'], 'Public health centres (保健所) are established by prefectures, designated cities, core cities and special wards, and carry out notification intake, active epidemiological investigation and admission recommendations under the Infectious Diseases Control Law.', 'MHLW pages on 保健所 and the 感染症法; Community Health Act.'),
  U(['jp.jihs'], 'The Japan Institute for Health Security (JIHS) was formed in April 2025 by merging the National Institute of Infectious Diseases and the National Center for Global Health and Medicine.', 'JIHS website, "About" page.'),
  U(['jp.caicm'], 'The Cabinet Agency for Infectious Disease Crisis Management was established in September 2023 as the coordinating body in the Cabinet Secretariat.', 'Cabinet Secretariat CAICM page.'),
  U(['jp.quarantine'], 'Quarantine stations belong to MHLW and act on arriving vessels and aircraft under the Quarantine Act; they have no compulsory exit-screening power over departing travellers.', 'MHLW quarantine station (FORTH) pages; Quarantine Act.'),
  U(['jp.dmat'], 'DMAT (Disaster Medical Assistance Teams) are trained teams that can be dispatched for patient transport and admissions coordination, and were used in infectious disease responses.', 'MHLW DMAT secretariat pages.'),
  U(['jp.maff', 'ab.jp.hakucho'], 'Highly pathogenic avian influenza on a farm is handled under the Domestic Animal Infectious Diseases Control Act: culling of the flock, movement and shipment restriction zones, with prefectural livestock hygiene service centres doing the work and Self-Defense Forces sometimes asked to assist.', 'MAFF avian influenza pages (鳥インフルエンザに関する情報).'),
  U(['jp.city', 'ab.jp.obon'], 'Routine vaccination is delivered by municipalities; measles-rubella vaccine is given in two doses.', 'MHLW routine immunisation schedule.'),
  U(['jp'], 'Kairanban (circulating notice boards) passed between households by neighbourhood associations, seals on paper approvals and fax reporting were ordinary features of local administration.', 'General knowledge; used only in light events.'),

  // ---- Republic of Korea ------------------------------------------------------------------------------------------------
  U(['kr', 'kr.kdca'], 'The Korea Disease Control and Prevention Agency (KDCA) was upgraded from the KCDC in September 2020 and leads the Central Disease Control Headquarters.', 'KDCA website, history and organisation pages.'),
  U(['kr.cdsc', 'kr.mohw'], 'At the highest crisis alert level ("serious", 심각) a Central Disaster and Safety Countermeasures Headquarters is activated under the Framework Act on the Management of Disasters and Safety; the health ministry runs the Central Disaster Management Headquarters.', 'Ministry of the Interior and Safety; KDCA crisis alert level description.'),
  U(['kr.eis', 'ab.kr.ward', 'ab.kr.suneung'], 'After 2015 the Infectious Disease Control and Prevention Act was amended so that investigators may request location, card transaction and CCTV data for contact tracing, and so that authorities disclose movement paths of patients; later guidance narrowed disclosure to protect privacy.', 'Korea Legislation Research Institute English text of the Act (Arts. 34-2, 76-2); National Human Rights Commission statement on disclosure.'),
  U(['kr.eis'], 'Epidemiological investigation officers (역학조사관) are appointed at central and provincial level.', 'Infectious Disease Control and Prevention Act, Art. 60-2.'),
  U(['kr.phc'], 'Public health centres (보건소) run screening stations and supervise self-quarantine at city, county and district level.', 'KDCA guidance; Regional Public Health Act.'),
  U(['kr.moe', 'ab.kr.suneung'], 'The College Scholastic Ability Test is held once a year in November, administered by the Korea Institute for Curriculum and Evaluation; separate rooms for unwell candidates have been used.', 'Ministry of Education / KICE notices.'),
  U(['kr.me', 'kr.mafra', 'ab.kr.dmz'], 'African swine fever has been found in wild boar near the northern border since 2019; the Ministry of Environment manages wildlife (fencing, carcass searches) and MAFRA manages farms (culling, movement control). ASF does not infect people.', 'MAFRA and Ministry of Environment ASF pages; WOAH ASF disease card.'),
  U(['kr.mnd', 'ab.kr.dmz'], 'Access north of the Civilian Control Line requires military permission.', 'Ministry of National Defense; general knowledge.'),
  U(['kr'], 'The "3T" (test, trace, treat) label was used for the national strategy.', 'Government of the Republic of Korea COVID-19 response summaries.'),

  // ---- Philippines -----------------------------------------------------------------------------------------------------
  U(['ph', 'ph.lgu', 'ph.chd'], 'The Local Government Code of 1991 devolved delivery of basic health services to provinces, cities and municipalities; DOH keeps policy, regulation and technical support through regional Centers for Health Development.', 'Republic Act 7160; DOH organisational pages.'),
  U(['ph.brgy'], 'Barangay health workers (BHW) are community volunteers recognised by law, and Barangay Health Emergency Response Teams (BHERT) were formed for house-to-house monitoring.', 'Republic Act 7883; DILG memorandum circulars on BHERTs.'),
  U(['ph.eb', 'ph.lgu'], 'Notifiable disease reporting is governed by Republic Act 11332; surveillance runs through PIDSR with local epidemiology and surveillance units.', 'RA 11332 and its implementing rules; DOH Epidemiology Bureau.'),
  U(['ph.ritm'], 'The Research Institute for Tropical Medicine is the national reference laboratory for many infectious diseases.', 'RITM website.'),
  U(['ph.iatf'], 'The Inter-Agency Task Force for the Management of Emerging Infectious Diseases was created by Executive Order 168 (2014) and set tiered community quarantine classifications.', 'Official Gazette, EO 168 s. 2014; IATF resolutions.'),
  U(['ph.ndrrmc', 'ab.ph.bagyo'], 'The NDRRMC, with the Office of Civil Defense as its operating arm, coordinates typhoon response under Republic Act 10121; local governments hold a calamity fund and may declare a state of calamity.', 'RA 10121; NDRRMC website.'),
  U(['ph.boq', 'ab.ph.barko'], 'The Bureau of Quarantine under DOH handles port health and ship sanitation.', 'Republic Act 9271; BOQ website.'),
  U(['ph.dmw', 'ab.ph.bagyo', 'ab.ph.bakuna'], 'The Department of Migrant Workers (created by Republic Act 11641) oversees overseas employment, pre-departure orientation and licensed recruitment and manning agencies.', 'RA 11641; DMW website.'),
  U(['ab.ph.bakuna'], 'A past controversy over a dengue vaccine was followed by a measurable fall in vaccine confidence. The scenario refers to this only generically and names no product, person or year.', 'Peer-reviewed vaccine confidence surveys; WHO position paper on dengue vaccines.'),
  U(['ab.ph.bagyo'], 'Covered basketball courts and schools commonly serve as evacuation centres; flooding after typhoons is followed by rodent-borne disease.', 'DOH leptospirosis advisories; NDRRMC situation reports.'),

  // ---- routes to Taiwan ------------------------------------------------------------------------------------------------
  U(['ab.ph.bagyo', 'ab.ph.bakuna'], 'Taiwan employs many migrant workers from the Philippines, including in distant-water and coastal fishing and in manufacturing.', 'Taiwan Ministry of Labor statistics; Fisheries Agency.'),
  U(['ab.jp.hakucho', 'ab.kr.dmz'], 'Japan, Korea and Taiwan lie on the East Asian-Australasian Flyway, and migratory waterfowl move between them in winter.', 'East Asian-Australasian Flyway Partnership.'),
  U(['ab.kr.ward', 'ab.ph.barko'], 'Seoul (Gimpo) to Taipei (Songshan) flights and cruise calls at Keelung are established routes.', 'Airport and port authority schedules.'),
];

/** Items a practitioner from each country should read before release. */
export const PRACTITIONER_REVIEW = FACTS.filter((f) => f.status === 'unverified').map((f) => ({ where: f.where, claim: f.claim, check: f.check }));

export default { FACT_STATUSES, OPENED_HOSTS, BLOCKED_HOSTS, FACTS, PRACTITIONER_REVIEW };
