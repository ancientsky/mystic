// Abroad pack, author A (Japan, Korea, Philippines): every claim about a REAL system or disease that the content leans on,
// with how sure we are. Statuses follow the Taiwan pack (src/data/taiwan/factcheck.js):
//
//   verified-original  the source page itself was fetched and the passage read in full text (curl through the proxy).
//   verified-extract   the authority's own page states it, but only a search extract or a tool summary of it was seen.
//   secondary          supported by a peer-reviewed paper (PubMed Central) or another agency, not by the authority's page.
//   unverified         not checked against a source. `source` is null; `check` names the page and `note` says why.
//
// SECOND PASS, 2026-12-26 (fact-checker). The official hosts www.mhlw.go.jp, www.jihs.go.jp and www.kdca.go.kr could now
// be read, and www.who.int was read again. doh.gov.ph answered every request with a bot challenge, so nothing about the
// Philippines could be read on an official page: those rows rest on PubMed Central papers (read through the fetch tool,
// which returns quoted passages) and are graded `secondary`, or stay `unverified`. Each row also carries:
//
//   verdict   the fact-checker's finding: 'verified-original' | 'verified-extract' | 'secondary' | 'contradicted' |
//             'unverifiable-here' (a named host outside the network policy, or refusing readers, would settle it) |
//             'not-checked' (reachable in principle, not read in this pass).
//   readOn    the date the source was read, or null.
//
// A `contradicted` verdict means the GAME TEXT says something the source does not support; the wording to change is in
// docs/FACTCHECK_ABROAD.md under "Corrections needed". Nothing here is a real event: all outbreaks, pathogens, towns,
// hospitals, ships and people in the scenarios are fictional, and the claims are about the standing system only.
//
// Fields: `where` scenario ids ('ab.jp.onsen'), desk ids ('jp.hc') or country codes; `claim` what the content assumes;
// `says` what the page says (sourced rows only, quoted or closely paraphrased); `check` where to look (unverified rows).

const DATE = '2026-12-26';
const WHO = (slug) => `https://www.who.int/news-room/fact-sheets/detail/${slug}`;
const MHLW_LAW = (id) => `https://www.mhlw.go.jp/web/t_doc?dataId=${id}&dataType=0&pageNo=1`;
const KDCA = (n) => `https://www.kdca.go.kr/kdca/${n}/subview.do`;
const PMC = (id) => `https://pmc.ncbi.nlm.nih.gov/articles/${id}/`;

export const FACT_STATUSES = ['verified-original', 'verified-extract', 'secondary', 'unverified'];
export const VERDICTS = ['verified-original', 'verified-extract', 'secondary', 'contradicted', 'unverifiable-here', 'not-checked'];
/** Hosts whose pages were fetched and read for this table. PubMed Central was read through the fetch tool only. */
export const OPENED_HOSTS = ['www.who.int', 'www.mhlw.go.jp', 'www.jihs.go.jp', 'www.kdca.go.kr', 'pmc.ncbi.nlm.nih.gov'];
/** Hosts that would settle the rows still open: outside the network policy, or (doh.gov.ph) refusing automated readers. */
export const BLOCKED_HOSTS = ['doh.gov.ph', 'www.cas.go.jp', 'www.caicm.go.jp', 'www.maff.go.jp', 'dmat.jihs.go.jp', 'www.law.go.kr',
  'www.moe.go.kr', 'www.mafra.go.kr', 'www.me.go.kr', 'www.mnd.go.kr', 'www.officialgazette.gov.ph', 'ndrrmc.gov.ph', 'dmw.gov.ph',
  'ritm.gov.ph', 'www.dilg.gov.ph', 'www.mol.gov.tw'];

const row = (status, verdict) => (where, claim, source, says, note = '') => ({ where, claim, status, verdict, source, says, checked: DATE, readOn: DATE, note });
const V = row('verified-original', 'verified-original');
const S = row('secondary', 'secondary');
/** Game text goes beyond, or against, what the source says. */
const X = row('secondary', 'contradicted');
const U = (where, claim, check, note, verdict = 'unverifiable-here') => ({ where, claim, status: 'unverified', verdict, source: null, says: null, checked: DATE, readOn: null, check, note });

export const FACTS = [
  // ---- diseases the fictional pathogens are modelled on (WHO fact sheets, read again on 2026-12-26) ------------------
  V(['ab.ph.barko'], 'Cholera symptoms appear 12 hours to 5 days after infection; most cases are mild and treated with oral rehydration solution; severe cases need intravenous fluids.',
    WHO('cholera'), 'Symptoms appear 12 hours to 5 days after infection. Most people can be treated with oral rehydration solution; severe cases need intravenous fluids and antibiotics.'),
  V(['ab.ph.barko'], 'Oral cholera vaccine is a control tool alongside safe water and sanitation, not a replacement for them.',
    WHO('cholera'), 'The oral cholera vaccine (OCV) can help prevent and control cholera.'),
  V(['ab.kr.ward'], 'MERS-type coronaviruses have spread mainly in health-care settings; the largest outbreak outside the Middle East involved a hospital in the Republic of Korea in 2015.',
    WHO('middle-east-respiratory-syndrome-coronavirus-(mers-cov)'), 'The biggest was reported in May 2015, involving a hospital in the Republic of Korea; large health-care-related outbreaks followed delayed detection and insufficient infection prevention and control.'),
  V(['ab.jp.obon'], 'A measles-like virus is airborne and stays infectious in a room after the patient has left.',
    WHO('measles'), 'The virus remains active and contagious in the air or on infected surfaces for up to two hours.'),
  V(['ab.ph.bakuna'], 'A second dengue infection carries a greater risk of severe disease, which is why a dengue vaccine policy has to consider prior infection.',
    WHO('dengue-and-severe-dengue'), 'Individuals who are infected for the second time are at greater risk of severe dengue.'),
  V(['ab.jp.hakucho'], 'People catch avian influenza chiefly through direct contact with infected animals (handling, culling) or contaminated environments; circulating zoonotic viruses have not shown sustained human-to-human spread.',
    WHO('influenza-(avian-and-other-zoonotic)'), 'Direct contact with infected animals (handling, culling, slaughtering, processing); currently circulating zoonotic influenza viruses have not demonstrated sustained human-to-human transmission.'),

  // ---- Japan ---------------------------------------------------------------------------------------------------------
  V(['jp', 'jp.pref', 'jp.caicm'], 'Under the Act on Special Measures against Novel Influenza etc., governors mainly REQUEST residents and businesses; there is no legal basis for a compulsory general lockdown.',
    MHLW_LAW('78ab2871'), 'Art. 45(1): the governor may request residents\' cooperation in not going out needlessly. Art. 45(3) and 31-8(3): only a facility or business that refuses a request without good reason may be ordered. Art. 79: fine up to 300,000 yen for breaching that order.',
    'Text of 平成24年法律第31号 as carried on the MHLW law database. Residents face requests only; businesses face request, then order, then an administrative fine. The scenarios (jp/onsen e-"priority measures", jp/loop) say exactly this. The meter note in jp/index.js ("A request carries no penalty") is true of the request itself and would be safer with the order mentioned: see Corrections needed, C4.'),
  V(['jp.hc', 'jp.pref'], 'Public health centres (保健所) are established by prefectures, designated cities, core cities and special wards, and carry out notification intake, active epidemiological investigation and admission recommendations under the Infectious Diseases Control Law.',
    MHLW_LAW('78301000'), '地域保健法 Art. 5: health centres are established by prefectures, designated cities, core cities, other cities named by cabinet order, and special wards.',
    'Establishment read in the statute; the MHLW list dated 1 April of Reiwa 8 (https://www.mhlw.go.jp/content/10900000/001232824.pdf) counts 47 prefectures, 20 designated cities, 62 core cities, 5 other cities. The health centre\'s duties under the 感染症法 were NOT read in this pass. The desk text in jp/index.js leaves out core cities: Corrections needed, C5.'),
  V(['jp.jihs'], 'The Japan Institute for Health Security (JIHS) was formed in April 2025 by merging the National Institute of Infectious Diseases and the National Center for Global Health and Medicine.',
    'https://www.jihs.go.jp/aboutus/history.html', '2025年4月、国立感染症研究所（NIID）と国立国際医療研究センター（NCGM）が統合し、「国立健康危機管理研究機構（JIHS）」が発足しました。'),
  V(['jp.caicm'], 'The Cabinet Agency for Infectious Disease Crisis Management was established in September 2023 as the coordinating body in the Cabinet Secretariat.',
    'https://www.mhlw.go.jp/content/10601000/001184913.pdf', '内閣法を改正し、内閣官房に内閣感染症危機管理統括庁を設置（設置日：令和５年９月１日）。',
    'MHLW briefing of 27 December 2023. The special measures act itself (MHLW law database) adds: 政府対策本部に関する事務は、内閣感染症危機管理統括庁において処理する, which supports the desk\'s "secretariat of the government response headquarters". The agency\'s own pages (www.cas.go.jp, www.caicm.go.jp) are outside the network policy.'),
  U(['jp.quarantine'], 'Quarantine stations belong to MHLW and act on arriving vessels and aircraft under the Quarantine Act; they have no compulsory exit-screening power over departing travellers.',
    'Quarantine Act (検疫法) text on the MHLW law database; MHLW quarantine pages.', 'www.mhlw.go.jp is reachable, but the statute text was not located in this pass. The scenarios lean on this three times (jp/onsen, jp/hakucho, jp/loop: "no power over departures"), so a practitioner should confirm it.', 'not-checked'),
  U(['jp.dmat'], 'DMAT (Disaster Medical Assistance Teams) are trained teams that can be dispatched for patient transport and admissions coordination, and were used in infectious disease responses.',
    'DMAT secretariat site (dmat.jihs.go.jp).', 'The JIHS site menu lists a DMAT secretariat under JIHS, which is consistent; the secretariat\'s own host dmat.jihs.go.jp is outside the network policy.'),
  U(['jp.maff', 'ab.jp.hakucho'], 'Highly pathogenic avian influenza on a farm is handled under the Domestic Animal Infectious Diseases Control Act: culling of the flock, movement and shipment restriction zones, with prefectural livestock hygiene service centres doing the work and Self-Defense Forces sometimes asked to assist.',
    'MAFF avian influenza pages (鳥インフルエンザに関する情報) on www.maff.go.jp.', 'www.maff.go.jp is outside the network policy. The 24-hour culling target and the three conditions for a disaster-relief dispatch in ab.jp.hakucho are standard descriptions and could not be read here.'),
  V(['jp.city', 'ab.jp.obon'], 'Routine vaccination is delivered by municipalities; measles-rubella vaccine is given in two doses.',
    'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/kenkou/kekkaku-kansenshou/yobou-sesshu/vaccine/mr/index.html', 'MRワクチンの定期接種は、以下の２回です。合計２回の接種が必要です (age one, and the year before primary school).',
    'Two doses read on the page. That municipalities run routine vaccination rests on the 定期接種実施要領 (市町村長…), seen as a search extract only.'),
  U(['jp'], 'Kairanban (circulating notice boards) passed between households by neighbourhood associations, seals on paper approvals and fax reporting were ordinary features of local administration.',
    'General knowledge; used only in light events.', 'Not a matter for an official page; used only for colour in light events.', 'not-checked'),

  // ---- Republic of Korea ------------------------------------------------------------------------------------------------
  V(['kr', 'kr.kdca'], 'The Korea Disease Control and Prevention Agency (KDCA) was upgraded from the KCDC in September 2020 and leads the Central Disease Control Headquarters.',
    KDCA(2797), '2004 국립보건원이 질병관리본부로 확대 개편 … 2020 질병관리청 승격 및 개편.',
    'The history page gives the year. The month (12 September 2020) was seen only as a search extract of the list of commissioners on the same site. The crisis-management page (kdca/3260) puts the 중앙방역대책본부 at the KDCA from the "caution" level upward.'),
  V(['kr.cdsc', 'kr.mohw'], 'At the highest crisis alert level ("serious", 심각) a Central Disaster and Safety Countermeasures Headquarters is activated under the Framework Act on the Management of Disasters and Safety; the health ministry runs the Central Disaster Management Headquarters.',
    KDCA(3260), '4 심각: 중앙방역대책본부(질병관리청), 중앙재난안전대책본부(행정안전부장관 또는 국무총리), 중앙사고수습본부(보건복지부), 범정부 지원본부(행정안전부).',
    'Four levels: 관심, 주의, 경계, 심각. Page last reviewed 2026-01-13. The desk\'s "chaired by the Prime Minister or the Minister of the Interior and Safety" matches.'),
  S(['kr.eis', 'ab.kr.ward', 'ab.kr.suneung'], 'After 2015 the Infectious Disease Control and Prevention Act was amended so that investigators may request location, card transaction and CCTV data for contact tracing, and so that authorities disclose movement paths of patients; later guidance narrowed disclosure to protect privacy.',
    PMC('PMC13212051'), 'Post-MERS reform: "mandatory public disclosure of patient movement routes"; COVID-era rules: "restricting disclosure to essential information" and removal once the purpose is met.',
    'Frontiers in Public Health 2026, read through the fetch tool. Location and card data after the 2015 amendments are stated in PMC9424776 (search extract). Papers DIFFER on whether CCTV footage is named in the statute: the desk text "location, transaction and camera data" is the common description, not a reading of the Act. The statute (www.law.go.kr) is outside the network policy.'),
  V(['kr.eis'], 'Epidemiological investigation officers (역학조사관) are appointed at central and provincial level.',
    KDCA(3315), '감염병예방법 제60조의2에 따라 중앙(질병관리청)에 100명 이상, 각 시·도에 2명 이상씩, 인구 10만 명 이상 시·군·구에 1명 이상씩의 역학조사관 배치 필요.',
    'Since September 2020 districts of 100,000 people or more must also have one; the desk says "central and provincial", which is correct and incomplete.'),
  U(['kr.phc'], 'Public health centres (보건소) run screening stations and supervise self-quarantine at city, county and district level.',
    'KDCA guidance; Regional Public Health Act.', 'www.kdca.go.kr is reachable, but no page stating this plainly was found in this pass. The crisis-management page shows local 방역대책반 at every level, which is consistent.', 'not-checked'),
  U(['kr.moe', 'ab.kr.suneung'], 'The College Scholastic Ability Test is held once a year in November, administered by the Korea Institute for Curriculum and Evaluation; separate rooms for unwell candidates have been used.',
    'Ministry of Education (www.moe.go.kr) and KICE notices.', 'www.moe.go.kr and the KICE site are outside the network policy.'),
  U(['kr.me', 'kr.mafra', 'ab.kr.dmz'], 'African swine fever has been found in wild boar near the northern border since 2019; the Ministry of Environment manages wildlife (fencing, carcass searches) and MAFRA manages farms (culling, movement control). ASF does not infect people.',
    'MAFRA (www.mafra.go.kr) and Ministry of Environment (www.me.go.kr) ASF pages; WOAH ASF disease card.', 'All three hosts are outside the network policy. The case file in kr/dmz.js cites the WOAH disease card by name; nobody has opened it.'),
  U(['kr.mnd', 'ab.kr.dmz'], 'Access north of the Civilian Control Line requires military permission.',
    'Ministry of National Defense (www.mnd.go.kr).', 'www.mnd.go.kr is outside the network policy.'),
  U(['kr'], 'The "3T" (test, trace, treat) label was used for the national strategy.',
    'Government of the Republic of Korea COVID-19 response summaries.', 'Not found on the KDCA pages read; the government summaries sit on hosts outside the network policy.'),

  // ---- Philippines (doh.gov.ph refused every request: nothing below was read on an official Philippine page) -------------
  S(['ph', 'ph.lgu', 'ph.chd'], 'The Local Government Code of 1991 devolved delivery of basic health services to provinces, cities and municipalities; DOH keeps policy, regulation and technical support through regional Centers for Health Development.',
    PMC('PMC8114679'), 'The 1991 Code led to "the devolution of the governance and administration of health care services"; DOH "maintained responsibility for high-level health governance decisions".',
    'BMC Health Services Research 2021, read through the fetch tool. The paper does not name the Centers for Health Development: that half of the claim is unverifiable here (doh.gov.ph).'),
  S(['ph.brgy'], 'Barangay health workers (BHW) are community volunteers recognised by law, and Barangay Health Emergency Response Teams (BHERT) were formed for house-to-house monitoring.',
    PMC('PMC11219550'), 'In 2003 the DILG enjoined "all local chief executives to create the Barangay Health Emergency Response Teams", first to "monitor arrivals from SARS-affected countries".',
    'Acta Medica Philippina 2024, one Samar municipality, read through the fetch tool: teams of barangay officials, barangay police and health volunteers ran checkpoints, monitored people under observation and supplied confined households. BHWs as volunteers accredited under Republic Act 7883: PMC8114679. The DILG circulars themselves (www.dilg.gov.ph) are outside the network policy.'),
  S(['ph.eb', 'ph.lgu'], 'Notifiable disease reporting is governed by Republic Act 11332; surveillance runs through PIDSR with local epidemiology and surveillance units.',
    PMC('PMC11153869'), 'PIDSR "serves as an indicator-based surveillance system in the DOH"; the DOH Epidemiology Bureau is "the designated National IHR Focal Point".',
    'One Health 2024, read through the fetch tool. Republic Act 11332 and the local units were seen in search extracts of other PMC papers only. Whether the bureau still carries this name could not be checked (doh.gov.ph).'),
  S(['ph.ritm'], 'The Research Institute for Tropical Medicine is the national reference laboratory for many infectious diseases.',
    PMC('PMC11153869'), '"the Research Institute for Tropical Medicine (RITM), which spearheads a network of 26 laboratories/sentinel sites".',
    'The words "national reference laboratory" (for rabies and dengue) were seen in search extracts of other PMC papers, not on RITM\'s own site (ritm.gov.ph, outside the network policy).'),
  S(['ph.iatf'], 'The Inter-Agency Task Force for the Management of Emerging Infectious Diseases was created by Executive Order 168 (2014) and set tiered community quarantine classifications.',
    PMC('PMC11153869'), '"The IATF-EID was created through Executive Order No. 168 in 2014."',
    'The tiered community quarantine classifications are not in this paper; the resolutions and the order (www.officialgazette.gov.ph) are outside the network policy.'),
  U(['ph.ndrrmc', 'ab.ph.bagyo'], 'The NDRRMC, with the Office of Civil Defense as its operating arm, coordinates typhoon response under Republic Act 10121; local governments hold a calamity fund and may declare a state of calamity.',
    'Republic Act 10121 (www.officialgazette.gov.ph); NDRRMC website.', 'Both hosts are outside the network policy.'),
  U(['ab.ph.bagyo', 'ph.lgu'], 'CORRECTED IN THE GAME TEXT: ab.ph.bagyo event e03 no longer states percentages. It now says a local government sets aside part of its revenue as a disaster fund, part of that a quick response fund which, "as the municipal accountant reads the rules", may be used only once a state of calamity is declared.',
    'Republic Act 10121 s. 21 and the NDRRMC-DBM-DILG joint circular on the local fund (www.officialgazette.gov.ph, ndrrmc.gov.ph).', 'Corrected: the earlier row covered a sentence that quoted five per cent and thirty per cent as law; that sentence no longer exists. What remains is the accountant\'s reading of the declaration condition and one option that still mentions "the seventy per cent set aside for preparedness"; a practitioner should confirm both. No page could be opened.'),
  U(['ph.boq', 'ab.ph.barko'], 'The Bureau of Quarantine under DOH handles port health and ship sanitation.',
    'Republic Act 9271; Bureau of Quarantine website.', 'doh.gov.ph answers with a bot challenge; the bureau\'s own host is outside the network policy.'),
  U(['ph.dmw', 'ab.ph.bagyo', 'ab.ph.bakuna'], 'The Department of Migrant Workers (created by Republic Act 11641) oversees overseas employment, pre-departure orientation and licensed recruitment and manning agencies.',
    'Republic Act 11641 (www.officialgazette.gov.ph); DMW website (dmw.gov.ph).', 'Both hosts are outside the network policy.'),
  S(['ab.ph.bakuna'], 'A past controversy over a dengue vaccine was followed by a measurable fall in vaccine confidence. The scenario refers to this only generically and names no product, person or year.',
    PMC('PMC6605722'), '"a dramatic drop in overall vaccine confidence from 93% \'strongly agreeing\' that vaccines are important" in 2015 to 32% in 2018.',
    'Larson, Hartigan-Go and de Figueiredo, Human Vaccines & Immunotherapeutics 2018, read through the fetch tool. Safety: 82% to 21%. These are SURVEY answers about confidence, not vaccination coverage.'),
  S(['ab.ph.bakuna'], 'CORRECTED IN THE GAME TEXT (ph/bakuna.js, the DV-4N approval event): after a school-based vaccination programme was halted, the share of people who strongly agreed that vaccines are important fell from more than nine in ten to about three in ten in later surveys.',
    PMC('PMC6605722'), 'The paper reports confidence: those strongly agreeing that vaccines are important fell from 93% to 32%. It contains no coverage figure.',
    'Corrected (was CONTRADICTED, correction C1): the earlier wording claimed that routine childhood immunisation coverage fell by nearly a third nationwide; that sentence no longer exists. The text now reports the survey finding on confidence, which is what the source says.'),
  U(['ab.ph.bagyo'], 'Covered basketball courts and schools commonly serve as evacuation centres; flooding after typhoons is followed by rodent-borne disease.',
    'DOH leptospirosis advisories; NDRRMC situation reports.', 'doh.gov.ph answers with a bot challenge and ndrrmc.gov.ph is outside the network policy.'),

  // ---- routes to Taiwan ------------------------------------------------------------------------------------------------
  U(['ab.ph.bagyo', 'ab.ph.bakuna'], 'Taiwan employs many migrant workers from the Philippines, including in distant-water and coastal fishing and in manufacturing.',
    'Taiwan Ministry of Labor statistics (www.mol.gov.tw); Fisheries Agency.', 'Both hosts are outside the network policy.'),
  U(['ab.jp.hakucho', 'ab.kr.dmz'], 'Japan, Korea and Taiwan lie on the East Asian-Australasian Flyway, and migratory waterfowl move between them in winter.',
    'East Asian-Australasian Flyway Partnership.', 'The partnership\'s host is outside the network policy.'),
  U(['ab.kr.ward', 'ab.ph.barko'], 'Seoul (Gimpo) to Taipei (Songshan) flights and cruise calls at Keelung are established routes.',
    'Airport and port authority schedules.', 'Operator and port hosts are outside the network policy.'),
];

/** Items a practitioner from each country should read before release: everything not read on the authority's own page. */
export const PRACTITIONER_REVIEW = FACTS.filter((f) => f.status === 'unverified' || f.verdict === 'contradicted' || f.status === 'secondary')
  .map((f) => ({ where: f.where, claim: f.claim, check: f.check || f.source, verdict: f.verdict }));

/** Number of rows by status and by verdict. */
export function factCounts() {
  const n = { status: {}, verdict: {} };
  for (const f of FACTS) { n.status[f.status] = (n.status[f.status] || 0) + 1; n.verdict[f.verdict] = (n.verdict[f.verdict] || 0) + 1; }
  return n;
}

export default { FACT_STATUSES, VERDICTS, OPENED_HOSTS, BLOCKED_HOSTS, FACTS, PRACTITIONER_REVIEW, factCounts };
