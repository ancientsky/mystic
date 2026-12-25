// Every fact in the Taiwan pack that a reviewer should be able to trace, with how sure we are and why.
//
//   verified   the responsible authority's own page, or a peer-reviewed paper, states the claim.
//   secondary  supported by news, another agency, an older version of the rule, or a page that covers only part of it.
//   unverified looked for and not found. The game text is worded so that it does not rest on this, or is listed for a
//              practitioner to read (PRACTITIONER_REVIEW below).
//
// HOW THE PAGES WERE READ: through extracts returned by a web search service. The authoring environment cannot reach
// cdc.gov.tw or law.moj.gov.tw, so NO page listed here was opened in full. Open the link before quoting it in print.
//
// `where` holds content ids: events 'tw.*', scenarios 'tw.sc.*', actions 'tw.act.*', case files 'cf.*', 'codex.*' for
// INSTITUTIONS.tw.codex, and 'data.counties'. `corrected` marks claims whose game text was changed by this check.

const DATE = '2026-12-25';
const M = (n) => `https://mohw.gov.tw/cp-16-${n}-1.html`;
const CDC = (p) => `https://www.cdc.gov.tw/${p}`;

const F = (status, where, claim, source, note = '', corrected = false) => ({
  where: where.split(' '), claim, status, source, checked: DATE, note, corrected,
});
const v = (...a) => F('verified', ...a);
const s = (...a) => F('secondary', ...a);
const u = (where, claim, note, corrected) => F('unverified', where, claim, null, note, corrected);

export const FACTCHECK = [
  // Law, categories, deadlines
  v('tw.codex.categories', 'Categories 1 and 2 are reported within 24 hours; category 3 mostly within a week; category 4 varies by disease; category 5 within 24 hours', 'https://www.laws.taipei.gov.tw/lawatt/Law/A040170061009900-20230531-1000-001.pdf', 'Table dated 2023-05-31. Deadlines change by announcement.'),
  v('tw.codex.categories', 'COVID-19 moved from category 5 to category 4 on 2023-05-01, and the command centre was dissolved', M(74423)),
  v('tw.sc.quiet_rooms', 'Mpox became a category 2 disease in June 2022', M(77741), 'Effective 2022-06-23.'),
  v('tw.sc.quiet_rooms', 'Local mpox transmission rose in Taiwan in 2023', M(87099), 'First local case 2023-02-26; peak April to June.'),
  v('tw.sc.quiet_rooms', 'Publicly funded mpox vaccine goes to people at higher risk, in two doses', M(88669), 'The post-exposure window was not found, so the game does not state one.'),
  v('tw.f_refuse_isolation', 'Breaking an isolation order: fine of NT$60,000 to 300,000 (Communicable Disease Control Act, Art. 67)', 'https://www.president.gov.tw/PORTALS/0/BULLETINS/PAPER/PDF/7198-10.PDF', 'The text said NT$200,000, the floor of the COVID-19 special act.', true),
  v('tw.f_refuse_isolation tw.codex.isolation', 'The COVID-19 special act set NT$200,000 to 1,000,000 and expired on 2023-06-30', M(82747), 'Amounts: mohw cp-16-52558-1.'),
  s('tw.wanhua_stigma', 'The highest fine for discrimination is NT$150,000', 'https://www.laws.taipei.gov.tw/lawatt/Law/A040170061014700-20230707-2000-001.pdf', 'The extract shows the NT$10,000 to 150,000 band of Art. 69, not that it covers discrimination.'),
  s('cf.the-sausage-round tw.sc.unknown_origin_meat', 'Travellers carrying pork: NT$200,000 at the first offence, NT$1,000,000 at the second', 'https://www.cna.com.tw/news/firstnews/201812195004.aspx', 'No amount appears in the game text.'),
  s('tw.sc.unknown_origin_meat', 'First domestic African swine fever case in Taichung, October 2025; addressees of illegal parcels can be fined whether or not they knew', 'https://udn.com/news/story/7266/9136959', 'Added: the note stopped at 2018.', true),
  v('tw.f2_st_ltc_hiv', 'People living with HIV may not be refused care or residence because of their infection', 'https://mohw.gov.tw/dl-92362-3b5f1086-1990-482d-8659-80c78ea078ad.html', 'The size of the fine was not found and is not stated.'),

  // Tuberculosis
  v('tw.fd_tb_contacts tw.f2_st_ltbi_teen', 'TB contacts: household, or 8 hours in one day, or 40 hours in total during the infectious period', M(24974)),
  v('tw.f2_st_tb_flight', 'Flight contacts are the same row and two rows either side, for flights over 8 hours, when no more than 3 months have passed', 'https://www.ecdc.europa.eu/en/publications-data/risk-assessment-guidelines-infectious-diseases-transmitted-aircraft-ragida-0', 'European guidance; WHO also uses 8 hours. The text said four months, outside the limit; now ten weeks.', true),
  u('tw.f2_st_tb_flight', 'Taiwan applies the same row rule and time limit', 'No Taiwanese page found that states its own rule.'),
  v('tw.f2_st_ltbi_teen', 'Latent TB in a 16-year-old can be treated with 12 weekly doses (3HP)', CDC('Uploads/13d8a1a5-59e2-492a-b29d-64252ba66637.pdf'), 'A 28-day regimen (1HP) is also recommended from age 13.'),
  v('cf.eleven-people-one-tube', 'About 1 to 3.5 per cent of culture-positive TB patients are false positives', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2738534', 'The text said 2 to 3 per cent.', true),
  s('cf.twelve-hour-pass', 'A TB patient who refuses treatment can be placed in compulsory isolation, with written notice', CDC('En/File/Get/QpvYD1oLk0CCKuonmr8BuA'), 'Page seen in part only.'),

  // Vaccine-preventable disease and prophylaxis
  v('cf.hour-forty-one tw.fd_vpd_measles_window tw.measles_crew cf.blank-in-the-arm', 'Measles: vaccine within 72 hours of exposure, immunoglobulin up to 6 days', CDC('Uploads/files/201804/c36c4a71-b42d-41a9-a9dd-677078288180.pdf')),
  v('tw.sc.white_coat', 'The 2018 airline cluster: more than 4,600 contacts monitored', M(41111), '4,645. The earlier figure of 852 contacts of one case was not confirmed and has been removed.', true),
  v('cf.quietest-cough', 'Pertussis vaccine in every pregnancy, weeks 27 to 36', M(85436), 'The text said weeks 28 to 36.', true),
  s('cf.quietest-cough', 'Most pertussis deaths are in the youngest infants', 'https://www.cdc.gov/vaccines/pubs/pinkbook/pert.html', 'US figures: 84 per cent under 2 months, 2000 to 2017.'),
  v('cf.banquet-leftovers cf.four-small-numbers cf.perfect-log', 'Hepatitis A: incubation 15 to 50 days, about 28 on average; contacts vaccinated within 14 days', M(27966), 'The 14-day limit: www.cdc.gov.tw/En/File/Get/Q2N-QzKkYzeJQjy55mHFdw.'),
  v('cf.nineteen-minutes-of-singing', 'Meningococcal prophylaxis is best given within 24 hours, to close contacts only', 'https://www.cdc.gov/mmwr/preview/mmwrhtml/rr6202a2.htm'),
  v('cf.nineteen-minutes-of-singing', 'Meningococcal disease: 10 to 15 in 100 die; about 1 survivor in 5 has lasting harm', 'https://www.cdc.gov/meningococcal/hcp/clinical-guidance/index.html', 'The text gave lower figures.', true),
  s('cf.nineteen-minutes-of-singing', 'Contacts are monitored for 10 days', M(86281), 'Found in an earlier round; not found again on the date checked.'),
  v('cf.air-shower tw.f2_ra_crs', 'Rubella in early pregnancy harms up to 90 per cent of fetuses; affected babies can shed virus for a year', 'https://www.cdc.gov/pinkbook/hcp/table-of-contents/chapter-20-rubella.html'),
  v('tw.f2_ra_afp tw.sc.first_flight', 'Acute flaccid paralysis under 15: two stools at least 24 hours apart within 14 days, follow-up at 60 days', CDC('Uploads/912c83e3-e347-4d49-98a1-87def3becc76.pdf')),
  v('cf.what-the-river-knew', 'Polio in Taiwan, 1982: more than 1,000 cases and nearly 100 deaths', 'https://cdc.gov/mmwr/preview/mmwrhtml/00001157.htm', '1,031 paralytic cases, 95 deaths.'),
  v('cf.what-the-river-knew', 'Vaccine-derived poliovirus found in New York and London wastewater in 2022', 'https://www.cdc.gov/mmwr/volumes/71/wr/mm7133e2.htm'),
  s('tw.f2_ra_hib', 'An under-immunised child under 4 in the household means household prophylaxis for Hib', 'https://nj.gov/health/cd/documents/topics/hib/2024-2027-redbook-hib.pdf', 'US guidance; in the scene the unvaccinated sister is 4, on the edge of the rule. Taiwan\'s rule not found.'),
  v('cf.the-seventh-day-without-a-name', 'Neonatal tetanus usually begins 3 to 14 days after birth, about day 7 on average', 'https://www.paho.org/en/topics/tetanus', 'The text used 3 to 21 days, the range for other ages.', true),
  v('cf.the-seventh-day-without-a-name', 'Only a small number of countries have not yet eliminated maternal and neonatal tetanus', 'https://www.who.int/initiatives/maternal-and-neonatal-tetanus-elimination-(mnte)/progress-towards-global-mnt-elimination', 'Eight in July 2026.'),
  s('tw.codex.vicp', 'The vaccine injury compensation scheme dates from 1988', CDC('Uploads/files/201811/f6ef5563-52d4-489e-b191-167a9b38f8b3.pdf'), 'One paper gives 1989.'),

  // Food, water, environment
  v('cf.the-cold-dish', 'Listeriosis incubation varies widely, to about 70 days', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3562139/', 'Median 8 days, range 1 to 67; longer in pregnancy. The text said usually one to four weeks.', true),
  v('cf.the-cold-dish', 'South Africa, 2017 to 2018: more than 1,000 listeriosis cases traced to a processed-meat plant', 'https://www.who.int/emergencies/disease-outbreak-news/item/02-may-2018-listeriosis-south-africa-en'),
  v('tw.f2_en_convalescent', 'A typhoid case is released after three consecutive negative stools', M(84037)),
  u('tw.f2_en_convalescent', 'The same three tests are what allow a food worker back to work', 'Practice varies; no page found that covers food workers separately.'),
  v('tw.f2_en_dispar', 'Entamoeba dispar passes the migrant worker health check; E. histolytica needs treatment and a retest', CDC('Uploads/files/289b26e2-0473-41bb-9065-972855f921c7.pdf')),
  s('cf.two-clocks tw.fd_fb_leftovers', 'Caterers keep meal samples for 48 hours', 'https://newboe.chc.edu.tw/open_files_download/&5&1569&1574&1600', 'A county education guideline for school meals; other caterers may be under different rules.'),
  v('cf.breathe-first', 'Legionella grows at about 25 to 45 C; hot water is stored at 60 C or more', 'https://www.cdc.gov/control-legionella/php/toolkit/potable-water-systems-module.html'),
  u('cf.breathe-first cf.three-counties-one-mist tw.f2_ra_cooling_tower', 'Taiwanese legionella thresholds for hospitals, and rules for decorative mist equipment', 'Not found. The game text gives no threshold.'),
  v('cf.perfect-log tw.fd_wb_pool', 'Cryptosporidium survives normal pool chlorine; stay out of the water for 2 weeks after diarrhoea', 'https://www.cdc.gov/healthywater/pdf/swimming/resources/cryptosporidium-factsheet.pdf'),
  v('tw.melioidosis cf.seventh-day-wind', 'Melioidosis rises after typhoons, and can be caught by breathing it in', M(79544)),
  v('cf.cut-off-valley', 'Scrub typhus incubation is usually 9 to 12 days, with an eschar as the clue', M(54931)),
  v('cf.green-juice', 'Angiostrongylus is caught from raw snails or contaminated raw greens', M(24295), 'The juice cluster in the case is invented.'),
  s('cf.nine-hours-of-sky tw.f2_en_bot_antitoxin', 'Botulinum antitoxin is scarce and held centrally', M(82187), 'Stock figures come from an older notice.'),
  u('cf.nine-hours-of-sky tw.f2_en_bot_antitoxin tw.f2_ra_diphtheria', 'The steps for requesting antitoxin', 'No public page describes the procedure.'),

  // Vectors and zoonoses
  v('tw.sc.southern_summer', 'Dengue 2023: more than 26,000 cases, mostly in Tainan', 'https://health.tainan.gov.tw/dengue/warehouse/%7B398D8CAB-B88C-44C0-BF92-098AB2CB8374%7D/%E7%AC%AC52%E9%80%B1%281224-1230%29%E7%96%AB%E6%83%85%E9%80%B1%E5%A0%B1-%E5%BD%99%E6%95%B4%E8%A1%A8.pdf', 'Tainan week-52 bulletin: 26,383 local cases, 21,502 in Tainan.'),
  s('tw.sc.southern_summer', 'Dengue 2015: more than 40,000 cases and more than 200 deaths', CDC('Uploads/files/201512/0381c8da-0b60-4de7-b77e-0ad33b5c7cbf.pdf'), 'The page seen runs to 23 November: 37,224 cases, 174 deaths. Final totals were not found again.'),
  s('tw.dengue_spray', 'Dengue control starts from a radius of at least 50 metres around the case', 'https://health.tainan.gov.tw/dengue/warehouse/%7BC1304130-950A-47C8-B824-F29B75BCCAB8%7D/03_110-01-22%E5%8C%96%E5%AD%B8%E9%98%B2%E6%B2%BB%E4%BB%8B%E7%B4%B9.pdf', 'Local training slides; the area is widened according to the investigation.'),
  v('tw.rabies_badger tw.fd_zo_rabies_risk tw.r_ce_vet_dawn', 'Category III contact with a ferret-badger calls for rabies immunoglobulin as well as vaccine', M(23195)),
  u('tw.f2_tv_rig_stock', 'Who comes first when rabies immunoglobulin runs short', 'Not found. The scene shows a judgement, not a rule.'),
  v('tw.f2_tv_sfts', 'SFTS spreads through blood and body fluids of severe patients; contacts are monitored for 14 days', CDC('Uploads/f28c7e81-bfea-4a63-8cad-18e1b028278f.pdf')),
  v('tw.sc.silent_sheds', 'Taiwan reported the first exported H7N9 case outside mainland China, April 2013', 'https://www.mohw.gov.tw/cp-115-2653-2.html'),
  v('tw.sc.twenty_one_days', 'Nipah has been a category 5 disease since 2026', M(85270), 'Effective 2026-04-02.'),
  s('tw.sc.parcel_of_fur', 'US mpox outbreak, 2003: African rodents infected prairie dogs, then people, about 70 cases', 'https://www.cdc.gov/mmwr/preview/mmWrhtml/mm5223a1.htm', 'The route is in the MMWR; the total comes from secondary accounts.'),
  s('tw.f2_tv_yellow_card', 'Yellow fever: up to 6 days of observation without a valid certificate', 'https://www.cdc.gov/yellow-book/hcp/travel-associated-infections-diseases/yellow-fever.html', 'From the International Health Regulations. What Taiwan does at the airport was not found.'),
  v('tw.f2_tv_malaria_smear tw.fd_bd_malaria', 'Fever after travel to a malaria area needs a blood smear the same day', 'https://www.cdc.gov/viral-hemorrhagic-fevers/php/laboratories/guidance-on-performing-routine-diagnostic-testing-for-patients-with-suspected-vhfs-or-other.html'),

  // Sexual health
  v('tw.f2_st_pep', 'HIV post-exposure treatment starts within 72 hours and lasts 28 days', CDC('Uploads/8520b87b-f52f-40c9-a01a-3490d6cbedde.pdf')),
  u('tw.f2_st_pep', 'Who pays for it after a sexual assault', 'Not found.'),
  v('tw.f2_st_congenital_syphilis', 'Congenital syphilis has occurred after negative tests in weeks 12 and 32', M(79123)),
  u('tw.f2_st_congenital_syphilis', 'Whether an extra syphilis test at delivery is current policy', 'Not found. In the scene it is a proposal.'),
  u('tw.f2_pe_repatriate', 'What the airport desk does when a migrant worker disputes an early end of contract', 'Verification of a mutual termination by the local authority is in the labour rules; the airport step was not found.'),
  s('tw.f2_st_hiv_partner', 'Public PrEP scheme for partners of people with HIV', M(59042), 'The 2021 scheme; current criteria not found.'),

  // Hospitals and capacity
  v('cf.the-fourth-operation', 'US CDC: closer surveillance after one post-operative or postpartum group A strep case, full investigation after two of the same strain', 'https://www.cdc.gov/infection-control/hcp/healthcare-personnel-epidemiology-control/group-a-streptococcus.html', 'The text left out the shared strain and the newer advice.', true),
  s('tw.codex.ward', 'About a thousand negative-pressure beds in early 2020', M(54230), '963 in this release; about 1,100 in the press. The text said 1,100 rooms.', true),
  u('data.counties', 'National total of 1,132 negative-pressure beds, and the split by county', 'Not found; the split is estimated.'),
  u('data.counties', 'National total of 133 isolation hospitals', 'Other years have been given as 134 and 139. The split by county is estimated.'),
  s('data.counties', '20 medical centres (end of 2023)', M(81364), 'Later accreditation rounds add more. The data keep the 2023 baseline.'),
  v('cf.nine-hours-of-sky tw.island_medevac tw.co_ea_lanyu_who', 'A review centre rules on air transfer from the islands around the clock', M(22807), 'Aims to decide within 30 minutes.'),
  s('tw.funeral_capacity', 'Cremation within 24 hours was the usual practice, not a formal rule', 'https://www.cna.com.tw/news/ahel/202206070223.aspx', 'The text called it a rule.', true),

  // History and institutions
  v('tw.sc.first_flight', 'SARS in Taiwan, 2003: 346 confirmed cases', CDC('Uploads/files/67c233f5-11c5-4f7c-a251-c1acc6a5b3b4.pdf'), 'A later serology review gives a different total.'),
  v('tw.sc.summer_classroom', 'Enterovirus 71, 1998: about 129,000 reported cases, 405 severe, 78 deaths', 'https://wwwnc.cdc.gov/eid/article/9/3/02-0285'),
  v('tw.codex.fetp', 'The field epidemiology training programme began in 1984', CDC('En/Category/List/8Dk7lnIZOe_9IiuFFIqmCA')),
  s('tw.codex.ihr', 'Observer at the World Health Assembly from 2009 to 2016', 'https://www.globalsecurity.org/wmd/library/news/taiwan/2022/taiwan-220523-cna02.htm'),
  u('tw.codex.ihr', 'An International Health Regulations contact point since 2009', 'No official page found.'),
  v('tw.sc.unnamed', 'WHO added "Disease X" to its priority list in 2018', 'https://www.who.int/news-room/events/detail/2018/02/06/default-calendar/2018-annual-review-of-diseases-prioritized-under-the-research-anddevelopment-blueprint'),
  v('cf.blank-in-the-arm tw.sc.blank_in_the_arm', 'WHO: at least 1 in 10 medical products in low- and middle-income countries is substandard or falsified', 'https://www.who.int/En/News-Room/Fact-Sheets/Detail/Substandard-And-Falsified-Medical-Products'),
  v('tw.act.onboard', 'On-board checks of direct flights from Wuhan began on 2019-12-31', M(50868)),
  v('tw.act.cecc_up', 'Command centre: level 3 on 2020-01-20, level 1 on 2020-02-27', CDC('Category/Page/0vq8rsAob_9HCi5GQ5jH1Q')),
  v('tw.act.close_all', 'Border closed to most foreign nationals on 2020-03-19', 'https://www.boca.gov.tw/cp-56-5392-49f27-1.html'),
  s('tw.act.level3', 'Level 3 alert nationwide from 2021-05-19', 'https://health.udn.com/health/story/120952/5622423'),
  s('tw.act.kuanglie_wide', 'About 5,000 people were isolated in the hospital cluster of early 2021', 'https://news.pts.org.tw/article/510286'),
  v('tw.act.reopen', 'Arrivals moved to "0+7" on 2022-10-13', M(71696)),
];

// What no public page states. Someone who does this work should read the scenes named here.
export const PRACTITIONER_REVIEW = [
  { topic: 'Requesting botulinum and diphtheria antitoxin: who calls whom, and how long it takes', where: ['cf.nine-hours-of-sky', 'tw.f2_en_bot_antitoxin', 'tw.f2_ra_diphtheria'] },
  { topic: 'Order of priority when rabies immunoglobulin runs short', where: ['tw.f2_tv_rig_stock'] },
  { topic: 'When a food worker may return after typhoid', where: ['tw.f2_en_convalescent'] },
  { topic: 'Taiwan\'s own practice for TB contacts on flights', where: ['tw.f2_st_tb_flight'] },
  { topic: 'Legionella action levels in hospitals, and rules for cooling towers and mist equipment', where: ['cf.breathe-first', 'cf.three-counties-one-mist', 'tw.f2_ra_cooling_tower'] },
  { topic: 'Who receives Hib prophylaxis in a household', where: ['tw.f2_ra_hib'] },
  { topic: 'A traveller without a yellow fever certificate at the airport', where: ['tw.f2_tv_yellow_card'] },
  { topic: 'How far dengue spraying extends, and who decides', where: ['tw.dengue_spray'] },
  { topic: 'Paying for HIV post-exposure treatment after an assault; current PrEP criteria', where: ['tw.f2_st_pep', 'tw.f2_st_hiv_partner'] },
  { topic: 'Syphilis testing at delivery', where: ['tw.f2_st_congenital_syphilis'] },
  { topic: 'A migrant worker who disputes an early end of contract at the airport', where: ['tw.f2_pe_repatriate'] },
  { topic: 'Hospital deposits for people without papers', where: ['cf.the-seventh-day-without-a-name'] },
  { topic: 'Island air transfer in detail, and malaria drug stock on the islands', where: ['tw.island_medevac', 'tw.f2_tv_malaria_smear'] },
  { topic: 'Infection control for suspected CJD and for Candida auris', where: ['tw.f2_ra_cjd', 'tw.f2_ra_c_auris'] },
  { topic: 'Counts of isolation hospitals, negative-pressure beds and medical centres by county', where: ['data.counties'] },
];

/** Entries that touch one content id, for a "sources" panel. */
export const factsFor = (id) => FACTCHECK.filter((f) => f.where.includes(id));

export function factcheckCounts() {
  const n = { verified: 0, secondary: 0, unverified: 0, corrected: 0 };
  for (const f of FACTCHECK) { n[f.status] += 1; if (f.corrected) n.corrected += 1; }
  return n;
}
