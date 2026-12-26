// Every fact in the Taiwan pack that a reviewer should be able to trace, with how sure we are and why.
//
//   verified-original  the source page itself was opened and the passage read: a statute, a Taiwan CDC page or manual,
//                      WHO, ECDC, or a peer-reviewed paper on PubMed Central.
//   verified-extract   the authority's own page states it, but only a search extract of that page was seen.
//   secondary          supported by news, another agency, an older version of the rule, or a page that covers only part.
//   unverified         looked for and not found. The game text does not rest on it, or it is listed for a practitioner
//                      (PRACTITIONER_REVIEW below).
//
// WHY SOME ARE STILL EXTRACTS: mohw.gov.tw and the store behind www.cdc.gov.tw/Uploads were not reachable from the
// authoring environment, and www.cdc.gov (US) refuses automated readers. Open those links before quoting them in print.
//
// Fields: `where` content ids (events 'tw.*', scenarios 'tw.sc.*', actions 'tw.act.*', case files 'cf.*', 'tw.codex.*',
// 'data.counties'); `ref` statute article or page title; `says` what the page says, paraphrased in 25 words or fewer;
// `corrected` marks claims whose game text was changed by a check. Manuals are Taiwan CDC 傳染病防治工作手冊.

const DATE = '2026-12-25';
const MOHW = (n) => `https://mohw.gov.tw/cp-16-${n}-1.html`;
const CDC = (p) => `https://www.cdc.gov.tw/${p}`;
const FILE = (id) => CDC(`File/Get/${id}`);
const NEWS = (id) => CDC(`Bulletin/Detail/${id}`);
const LAW = (pcode) => `https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=${pcode}`;
const ACT = LAW('L0050001'); // 傳染病防治法

/** Statuses, strongest first. */
export const FACT_STATUSES = ['verified-original', 'verified-extract', 'secondary', 'unverified'];
/** Hosts whose pages were opened and read for this table. */
export const OPENED_HOSTS = ['www.cdc.gov.tw', 'law.moj.gov.tw', 'www.who.int', 'www.ecdc.europa.eu', 'pmc.ncbi.nlm.nih.gov'];

const F = (status) => (where, claim, source, ref, says, note = '', corrected = false) => ({
  where: where.split(' '), claim, status, source, ref, says, checked: DATE, note, corrected,
});
const o = F('verified-original');
const x = F('verified-extract');
const s = F('secondary');
const u = (where, claim, note) => F('unverified')(where, claim, null, '', '', note);
const FIXED = true;

export const FACTCHECK = [
  // Law, categories, deadlines
  o('tw.codex.categories', 'Categories 1 and 2 are reported within 24 hours; category 3 mostly within a week; categories 4 and 5 as announced', ACT, '傳染病防治法 Art. 39', 'Categories 1 and 2 within 24 hours; category 3 within one week, adjustable; categories 4 and 5 as the central authority announces.', 'Disease by disease the announcements decide; category 5 diseases are generally announced at 24 hours.'),
  o('tw.codex.categories', 'COVID-19 moved from category 5 to category 4 on 2023-05-01, and the command centre was dissolved', NEWS('W65sFwVgfFn8ak3VVoh57Q'), 'CDC press release', 'From 1 May 2023 COVID-19 becomes category 4 and the command centre is dissolved.'),
  o('tw.sc.quiet_rooms', 'Mpox became a category 2 disease in June 2022', NEWS('pj8aiKlUoYdvq1iZ_yCBiw'), 'CDC press release', 'Listed as a category 2 notifiable disease from 23 June 2022.'),
  o('tw.sc.quiet_rooms', 'Local mpox transmission rose in Taiwan in 2023', NEWS('MgF_J1OZpjuTaiMnTVOn2A'), 'CDC press release, July 2023', '221 confirmed cases by 3 July, of which 206 were infected locally.'),
  o('tw.sc.quiet_rooms tw.mpox_venue', 'Publicly funded mpox vaccine goes to people at higher risk, in two doses; after exposure it is best given within 4 days, and up to 14 days without symptoms', FILE('NW5evTNUD8uJVU7l3We32w'), 'M痘疫苗接種計畫, 2026-12-08', 'Before exposure for listed risk groups; after exposure ideally within four days, extendable to fourteen while symptom-free.', 'The game text states no window.'),
  o('tw.f_refuse_isolation', 'Breaking an isolation order: fine of NT$60,000 to 300,000', ACT, '傳染病防治法 Art. 48, 67', 'Contacts may be isolated; breaching such an order is fined NT$60,000 to NT$300,000.', 'The text once said NT$200,000, the floor of the COVID-19 special act.', FIXED),
  x('tw.f_refuse_isolation tw.codex.isolation', 'The COVID-19 special act set NT$200,000 to 1,000,000 and expired on 2023-06-30', MOHW(82747), '嚴重特殊傳染性肺炎防治及紓困振興特別條例', 'The special act and its heavier fines lapsed at the end of June 2023.', 'Amounts: mohw cp-16-52558-1.'),
  o('tw.wanhua_stigma', 'The highest fine for discrimination is NT$150,000', ACT, '傳染病防治法 Art. 11, 69', 'Discriminating against patients, carers or contacts is fined NT$10,000 to NT$150,000.'),
  s('cf.the-sausage-round tw.sc.unknown_origin_meat', 'Travellers carrying pork: NT$200,000 at the first offence, NT$1,000,000 at the second', 'https://www.cna.com.tw/news/firstnews/201812195004.aspx', 'Central News Agency, December 2018', 'First offence NT$200,000, second NT$1,000,000.', 'The statute read (動物傳染病防治條例 Art. 45-1) gives the band NT$10,000 to 1,000,000, not the tiers. No amount appears in the game text.'),
  s('tw.sc.unknown_origin_meat', 'First domestic African swine fever case in Taichung, October 2025; addressees of illegal parcels can be fined whether or not they knew', 'https://udn.com/news/story/7266/9136959', 'United Daily News, 2025', 'Reports the first domestic case and tighter rules for illegal parcels.', 'Added: the note stopped at 2018.', FIXED),
  o('tw.f2_st_ltc_hiv', 'People living with HIV may not be refused care or residence because of their infection', LAW('L0050004'), '人類免疫缺乏病毒傳染防治及感染者權益保障條例 Art. 4, 23', 'No refusal of schooling, care, work or residence; fines run from NT$300,000 to NT$1,500,000.', 'The game text states no amount.'),

  // Tuberculosis
  o('tw.fd_tb_contacts tw.f2_st_ltbi_teen', 'TB contacts: household, or 8 hours in one day, or 40 hours in total during the infectious period', NEWS('GZMsqRUBGUNLhp8LIA-hkw'), 'CDC press release on a school cluster', 'Contacts lived with the case, or spent eight hours in a day or forty in total with them while infectious.'),
  o('tw.f2_st_tb_flight', 'Flight contacts are the same row and two rows either side, for flights over 8 hours, when no more than 3 months have passed', 'https://www.ecdc.europa.eu/en/publications-data/risk-assessment-guidelines-infectious-diseases-transmitted-aircraft-ragida-0', 'RAGIDA: tuberculosis', 'Consider tracing for flights over eight hours within three months: same row, two ahead and two behind.', 'European guidance. The text once said four months, outside the limit; now ten weeks.', FIXED),
  x('tw.f2_st_tb_flight', 'Taiwan applies the same row rule and time limit', CDC('uploads/files/201705/b13e5f52-bcca-4bf8-8d68-143cc47a8f81.pdf'), '結核病防治工作手冊', 'Travel within three months, a leg over eight hours, five rows in all; contacts are advised and offered one chest X-ray.', 'An older edition. The current flight chapter (January 2026) is on a host that could not be opened.'),
  o('tw.f2_st_ltbi_teen', 'Latent TB in a 16-year-old can be treated with 12 weekly doses (3HP)', FILE('VepO-F7CLTmdekCQXOoW2A'), '結核病診治指引, ch. 10', '3HP is twelve weekly doses; 1HP, daily for 28 days, is for people aged thirteen and over.'),
  o('cf.eleven-people-one-tube', 'About 1 to 3.5 per cent of culture-positive TB patients are false positives', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2738534/', 'Emerging Infectious Diseases, false-positive TB cultures', 'Earlier population studies found 0.9 to 3.5 per cent; this study found about 2 per cent.', 'The text once said 2 to 3 per cent.', FIXED),
  o('cf.twelve-hour-pass', 'A TB patient who refuses treatment can be placed in compulsory isolation, with written notice', ACT, '傳染病防治法 Art. 44, 45', 'Category 2 and 3 patients may be isolated when necessary; written notice within three days; two specialists review every thirty days.'),

  // Vaccine-preventable disease and prophylaxis
  o('cf.hour-forty-one tw.fd_vpd_measles_window tw.measles_crew cf.blank-in-the-arm', 'Measles: vaccine within 72 hours of exposure, immunoglobulin up to 6 days', FILE('MZf3tW8jOra4guYPa6oV0A'), '疑似麻疹個案接觸者暴露後預防措施, April 2025', 'MMR within 72 hours of the last exposure; immunoglobulin up to six days, by age and immune status.'),
  o('tw.sc.white_coat', 'The 2018 airline cluster: more than 4,600 contacts monitored', NEWS('cEyGc12qJT2udyfpw0OYZw'), 'CDC press release, 2018', '4,645 contacts were followed in the cluster.', 'An earlier figure of 852 contacts of one case was not confirmed and has been removed.', FIXED),
  o('cf.quietest-cough', 'Pertussis vaccine in every pregnancy, weeks 27 to 36', FILE('EH_Y1MvsckzN0eCLZLK6UQ'), '百日咳 manual', 'Tdap is advised in each pregnancy at weeks 27 to 36, so that antibodies reach the baby.', 'The text once said weeks 28 to 36.', FIXED),
  s('cf.quietest-cough', 'Most pertussis deaths are in the youngest infants', 'https://www.cdc.gov/vaccines/pubs/pinkbook/pert.html', 'US CDC Pink Book: Pertussis', '84 per cent of US deaths from 2000 to 2017 were in babies under two months.', 'US figures.'),
  o('cf.banquet-leftovers cf.four-small-numbers cf.perfect-log', 'Hepatitis A: incubation 15 to 50 days, about 28 on average; contacts vaccinated within 14 days', FILE('njmIXOXE-mzRbkjXvMK6pA'), '急性病毒性A型肝炎 manual', 'Incubation 15 to 50 days, mean 28 to 30; contacts get vaccine within fourteen days of the last contact.'),
  o('cf.nineteen-minutes-of-singing', 'Meningococcal prophylaxis is best given within 24 hours, to close contacts only', FILE('LtjuAFC3b8p-BZT_dCYSvw'), '流行性腦脊髓膜炎 manual, March 2026', 'Do not wait for confirmation; best within 24 hours of it, probably of no value after fourteen days.', 'The manual also covers whole classes in kindergartens, and wider groups in institutional clusters.'),
  o('cf.nineteen-minutes-of-singing', 'Meningococcal disease: 10 to 15 in 100 die; about 1 survivor in 5 has lasting harm', FILE('LtjuAFC3b8p-BZT_dCYSvw'), '流行性腦脊髓膜炎 manual, March 2026', 'Fatality 10 to 15 per cent; about 20 per cent of survivors of bloodstream infection have lasting effects.', 'The text once gave lower figures.', FIXED),
  o('cf.nineteen-minutes-of-singing', 'Risk to meningococcal contacts is highest in the first 10 days, so they watch for symptoms that long', FILE('LtjuAFC3b8p-BZT_dCYSvw'), '流行性腦脊髓膜炎 manual, March 2026', 'Risk to contacts is highest in the ten days after exposure.'),
  o('cf.air-shower tw.f2_ra_crs', 'Rubella in early pregnancy harms up to 90 per cent of fetuses; affected babies can shed virus for a year', FILE('jhNno1OggYz3-ev18bZbpw'), '德國麻疹 manual', 'Up to 90 per cent are infected in the first three months; affected babies can shed virus to about age one.'),
  o('tw.f2_ra_afp tw.sc.first_flight', 'Acute flaccid paralysis under 15: two stools at least 24 hours apart within 14 days, follow-up at 60 days', FILE('_uN1OEDxCIF-rBwKN3exEQ'), '小兒麻痺症／急性無力肢體麻痺 manual', 'Two stools a day or more apart within fourteen days of onset; a panel reviews the child after sixty days.'),
  o('cf.what-the-river-knew', 'Polio in Taiwan, 1982: more than 1,000 cases and nearly 100 deaths', FILE('_uN1OEDxCIF-rBwKN3exEQ'), '小兒麻痺症／急性無力肢體麻痺 manual', 'The 1982 epidemic had 1,042 reported cases and 98 deaths; no wild-virus case since 1983.', 'A US report gives 1,031 and 95.'),
  x('cf.what-the-river-knew', 'Vaccine-derived poliovirus found in New York and London wastewater in 2022', 'https://www.cdc.gov/mmwr/volumes/71/wr/mm7133e2.htm', 'MMWR 71(33), 2022', 'Related vaccine-derived virus was found in New York wastewater and linked to London samples.'),
  o('tw.f2_ra_hib', 'An under-immunised child under 5 in the household means prophylaxis for the whole household', FILE('JahyJY_fHM9CFwWvGY1sZw'), '侵襲性b型嗜血桿菌感染症 manual, July 2026', 'If a child under five at home is unvaccinated or incomplete, every household contact takes rifampicin, except pregnant women.', 'The unvaccinated sister of four in the scene fits the rule.'),
  o('cf.the-seventh-day-without-a-name', 'Neonatal tetanus usually begins 3 days to 2 weeks after birth, about day 6 or 7, and at the latest about day 28', FILE('JHQEAzukDhggmYy09N9csg'), '新生兒破傷風 manual', 'Incubation averages six days, range 3 to 28.', 'PAHO: usually 3 to 14 days, mean 7. The text said 3 to 14 with no later limit.', FIXED),
  o('cf.the-seventh-day-without-a-name', 'Only a small number of countries have not yet eliminated maternal and neonatal tetanus', 'https://www.who.int/initiatives/maternal-and-neonatal-tetanus-elimination-(mnte)/progress-towards-global-mnt-elimination', 'Progress towards global MNT elimination', 'Of the 57 countries at risk in 1999, seven have yet to reach elimination.'),
  o('tw.codex.vicp', 'The vaccine injury compensation scheme dates from 1988', CDC('Category/QAPage/qNh_gLHpxztjvmax6bQYyQ'), '預防接種受害救濟 Q&A', 'The compensation fund was set up in June 1988, paid for by levies on vaccine companies.'),
  o('tw.f2_ra_diphtheria', 'Diphtheria antitoxin is given on suspicion, without waiting for the laboratory', FILE('vRrVvC8myx2HjOcPDvoM0Q'), '白喉 manual', 'Once diphtheria is suspected, take samples and give antitoxin at once, after a sensitivity test.', 'How a hospital requests it is not stated.'),

  // Food, water, environment
  o('cf.the-cold-dish', 'Listeriosis incubation varies widely, to about 70 days', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3562139/', 'BMC Infectious Diseases 2013, listeriosis incubation', 'Median eight days, range 1 to 67; in pregnancy the median is about 28.', 'Taiwan CDC manual: 3 to 70 days, usually about three weeks. The text once said usually one to four weeks.', FIXED),
  o('cf.the-cold-dish', 'South Africa, 2017 to 2018: more than 1,000 listeriosis cases traced to a processed-meat plant', 'https://www.who.int/emergencies/disease-outbreak-news/item/02-may-2018-listeriosis-south-africa-en', 'Disease Outbreak News, 2 May 2018', '1,024 laboratory-confirmed cases, linked to a ready-to-eat processed-meat product.'),
  o('tw.f2_en_convalescent', 'A confirmed typhoid case who handles food needs three consecutive negative stools', FILE('uy5Y-ggKTCUELlOdxze-oQ'), '傷寒、副傷寒 manual', 'Food workers with confirmed typhoid stop until three consecutive negatives; for paratyphoid it is two.'),
  o('tw.f2_en_dispar', 'Entamoeba histolytica needs treatment and three negative retests', LAW('L0050018'), '受聘僱外國人健康檢查管理辦法 Art. 7', 'Treated and retested within 65 days; confirmed amoebic dysentery needs three negative retests.'),
  x('tw.f2_en_dispar', 'Entamoeba dispar passes the migrant worker health check', CDC('Uploads/files/bc52aa79-b5cc-4ccb-885d-030810b31bec.pdf'), '健康檢查項目不合格之認定及處理原則', 'Suspected samples go to the CDC; E. dispar counts as a pass, E. histolytica as a fail.'),
  o('cf.two-clocks tw.fd_fb_leftovers', 'School kitchens and caterers keep meal samples for 48 hours', LAW('H0020051'), '學校餐廳廚房員生消費合作社衛生管理辦法 Art. 10, 16', 'Schools keep a sample of each meal, chilled at 7 C or below, for 48 hours.', 'Other caterers may be under different rules.'),
  o('cf.breathe-first tw.r_tp_beitou', 'Legionella grows at about 25 to 45 C; hot water is stored at 60 C or more', FILE('XFVTZW7pbTHEldqZatJfjQ'), '退伍軍人菌控制作業建議指引', 'Grows best at 35 to 45 C; store hot water at 60 C or more and deliver at 50 C or more.'),
  o('cf.breathe-first tw.f2_ra_cooling_tower', 'Taiwan has action levels for legionella in hospital water', FILE('S5g6OyOwyrd59o3_5r0r1A'), '醫院退伍軍人菌環境檢測作業及其相關因應措施指引, 2023-12-18', 'Act when over 100 cfu/L in 30 per cent of samples; none is acceptable at outlets in high-risk units.', 'The game text gives no threshold and need not. High-risk units limit showers and use sterile water.'),
  u('cf.three-counties-one-mist', 'A rule for decorative mist equipment in public places', 'The CDC guideline advises against equipment that makes mist; no rule or limit was found.'),
  x('cf.perfect-log tw.fd_wb_pool', 'Cryptosporidium survives normal pool chlorine; stay out of the water for 2 weeks after diarrhoea', 'https://www.cdc.gov/healthywater/pdf/swimming/resources/cryptosporidium-factsheet.pdf', 'US CDC factsheet: Cryptosporidium', 'It survives for days in chlorinated water; do not swim for two weeks after the diarrhoea ends.'),
  o('tw.melioidosis cf.seventh-day-wind', 'Melioidosis rises after typhoons, and can be caught by breathing it in', FILE('M_WmRbUciu8ipRQ0Ru62UQ'), '類鼻疽 manual', 'Caught by breathing or swallowing contaminated dust, soil or water; a 2005 cluster followed Typhoon Haitang.'),
  o('cf.cut-off-valley', 'Scrub typhus incubation is usually 9 to 12 days, with an eschar as the clue', FILE('_COmDyJyXweJgrOlpS6epA'), '恙蟲病 manual', 'Incubation 6 to 21 days, usually 9 to 12; look for the eschar where the mite bit.'),
  o('cf.green-juice', 'Angiostrongylus is caught from raw snails or contaminated raw greens', NEWS('Fj4xz_NznIDdOhNKLCxBWw'), 'CDC press release', 'Five workers fell ill after eating raw apple snails; the public is warned about raw snails and unwashed greens.', 'The juice cluster in the case is invented.'),
  o('cf.nine-hours-of-sky tw.f2_en_bot_antitoxin', 'Botulinum antitoxin is held at the six CDC regional centres', FILE('tWDAAMk_cbJD3j2FvaUVLg'), '肉毒桿菌抗毒素申請及使用注意事項, 2026-01-19', 'Heptavalent antitoxin is stored at the six regional centres and supplied to hospitals on request.', 'The text said one central stockpile.', FIXED),
  o('cf.nine-hours-of-sky tw.f2_en_bot_antitoxin', 'Requesting botulinum antitoxin: report, call, a talk between doctors, then delivery', FILE('rh07aNL6Fi0J5fOz0MCT1w'), '肉毒桿菌抗毒素領用流程', 'Report, call the regional centre or 1922; attending and CDC physicians decide together; courier delivers; forms follow within 24 hours.'),

  // Vectors and zoonoses
  x('tw.sc.southern_summer', 'Dengue 2023: more than 26,000 cases, mostly in Tainan', 'https://health.tainan.gov.tw/dengue/warehouse/%7B398D8CAB-B88C-44C0-BF92-098AB2CB8374%7D/%E7%AC%AC52%E9%80%B1%281224-1230%29%E7%96%AB%E6%83%85%E9%80%B1%E5%A0%B1-%E5%BD%99%E6%95%B4%E8%A1%A8.pdf', 'Tainan dengue bulletin, week 52, 2023', '26,383 local cases, 21,502 of them in Tainan.', 'A CDC release read in full gives 25,470 by 4 December, 21,238 in Tainan.'),
  x('tw.sc.southern_summer', 'Dengue 2015: more than 40,000 cases and more than 200 deaths', CDC('Uploads/infectionreport/994874aa-14d9-48e3-a923-8b681d0c2023.pdf'), '疫情報導', '43,419 local cases and 228 deaths in 2015.', 'A December 2015 CDC release read in full had already counted 209 deaths.'),
  o('tw.dengue_spray', 'Dengue control starts from a 50-metre radius; spraying is auxiliary, and local government decides', FILE('aU8yD7LaxI00PgV4qoY0YA'), '登革熱／屈公病防治工作指引, 2026', 'Clear breeding sites within 50 metres; spraying is auxiliary, limited, and decided by local government after assessment.'),
  o('tw.rabies_badger tw.fd_zo_rabies_risk tw.r_ce_vet_dawn', 'Category III contact with a ferret-badger calls for rabies immunoglobulin as well as vaccine', FILE('3EwaddIImpiE8OIwORbMhA'), '疑似狂犬病暴露後預防接種建議, 2019-05-03', 'Immunoglobulin for category III exposure to ferret-badgers, palm civets, bats and animals behaving abnormally.'),
  u('tw.f2_tv_rig_stock', 'Who comes first when rabies immunoglobulin runs short', 'The guideline says who needs it, not who waits. The scene shows a judgement, not a rule.'),
  o('tw.f2_tv_sfts', 'SFTS spreads through blood and body fluids of severe patients; contacts are monitored for 14 days', FILE('QtKZBT-opltFA4rOORa3og'), '發熱伴血小板減少綜合症 manual', 'Spread by blood, body fluids or droplets of the severely ill or dead; contacts are followed for fourteen days.'),
  o('tw.sc.silent_sheds', 'Taiwan reported the first exported H7N9 case outside mainland China, April 2013', NEWS('tgvbI9rPeQ-LmI-7jDTICQ'), 'CDC press release, April 2013', 'Announces the first imported H7N9 case.'),
  o('tw.sc.twenty_one_days', 'Nipah has been a category 5 disease since 2026', NEWS('eTR7VZfSghNF0NVtlKvKHg'), '致醫界通函第604號', 'Announced on 2 April 2026 as a category 5 disease, reported within 24 hours.'),
  s('tw.sc.parcel_of_fur', 'US mpox outbreak, 2003: African rodents infected prairie dogs, then people, about 70 cases', 'https://www.cdc.gov/mmwr/preview/mmWrhtml/mm5223a1.htm', 'MMWR 52(23), 2003', 'People caught it from prairie dogs housed near imported African rodents.', 'The total comes from secondary accounts.'),
  o('tw.f2_tv_yellow_card', 'Yellow fever incubation is 3 to 6 days; the certificate is valid for life', FILE('QiB9kPsbzSFxjs4tsHoScA'), '黃熱病 manual, January 2026', 'Incubation three to six days; the certificate starts ten days after vaccination and lasts for life.', 'This is what the six days of monitoring in the scene rest on.'),
  x('tw.f2_tv_yellow_card', 'Officers may quarantine, isolate or refuse a traveller without the certificate', CDC('Category/MPage/6786'), '國際預防接種及藥物', 'Under the International Health Regulations a country may quarantine, isolate or refuse a traveller without the certificate.', 'What Taiwan does day to day was not found.'),
  o('tw.f2_tv_malaria_smear tw.fd_bd_malaria', 'Suspected malaria needs thick and thin blood films at once', FILE('Kh_U3-UCHZ9U5dgGrRacpA'), '瘧疾 manual', 'The hospital makes and reads thick and thin films first, uploads photographs, and sends films and blood to the CDC.'),

  // Sexual health
  o('tw.f2_st_pep', 'HIV post-exposure treatment starts within 72 hours', FILE('BEBWjFWCuzasZieqDqzncg'), '人類免疫缺乏病毒感染 manual', 'Treatment after exposure must begin within 72 hours.', 'It lasts 28 days; the text does not say so.'),
  o('tw.f2_st_pep', 'After a sexual assault, the county prevention centre covers the medical costs', FILE('BEBWjFWCuzasZieqDqzncg'), '人類免疫缺乏病毒感染 manual', 'Costs, including the HIV tablets, are claimed from the local domestic violence and sexual assault prevention centre.'),
  o('tw.f2_st_congenital_syphilis', 'Congenital syphilis has occurred after negative tests in weeks 12 and 32', FILE('Bw8uXqHyavU7Lp2eXirfiA'), '先天性梅毒 manual', 'Pregnant women are screened at about weeks 12 and 32; a case is described after both were negative.'),
  o('tw.f2_st_congenital_syphilis', 'A further syphilis test before delivery is advised for women at high risk', FILE('llSV3Hr6I9giMNOA-YFtIg'), '女性及母嬰垂直感染性傳染病防治臨床指引, 2026', 'High-risk women can be screened again before delivery so that infection is not missed.', 'It is advice, not a funded routine; in the scene it is a proposal.'),
  o('tw.f2_pe_repatriate', 'The local authority verifies an early end of contract with a migrant worker', LAW('N0090027'), '雇主聘僱外國人許可及管理辦法 Art. 68', 'The employer notifies the local authority, which establishes what the worker really wants before departure.'),
  u('tw.f2_pe_repatriate', 'What the airport desk does when a worker disputes the end of contract', 'The verification rule was read; the airport step was not found.'),
  o('tw.f2_st_hiv_partner', 'Public PrEP covers partners of people with HIV, and people aged 35 or under', CDC('Category/MPage/tXBKgpeVZ9l9929TEdZGJw'), '暴露愛滋病毒「前」預防性投藥, 2026', 'Subsidised for spouses or partners of people with HIV and for people up to 35, after a doctor\'s assessment.'),

  // Hospitals and capacity
  x('cf.the-fourth-operation', 'US CDC: closer surveillance after one post-operative or postpartum group A strep case, full investigation after two of the same strain', 'https://www.cdc.gov/infection-control/hcp/healthcare-personnel-epidemiology-control/group-a-streptococcus.html', 'US CDC: Group A Streptococcus', 'One case calls for heightened surveillance; two caused by the same strain call for an investigation.', 'The text left out the shared strain and the newer advice.', FIXED),
  o('tw.f2_ra_cjd', 'CJD: standard precautions, no isolation; instruments are quarantined and need special sterilisation', FILE('Ip0Ow4qIkIQL5CchiRZgJA'), '庫賈氏病 manual', 'Standard precautions; report within thirty days; 134 C for an hour or more, or strong bleach or lye, for instruments.'),
  x('tw.f2_ra_c_auris', 'Candida auris: single room, contact precautions, a disinfectant that kills spores', CDC('Uploads/72f576be-6a19-49c7-a07f-837937859a45.pdf'), 'Candida auris 感染管制建議, July 2019', 'Single room and contact precautions, for carriers too; quaternary ammonium may fail, so use a sporicidal product.'),
  o('tw.codex.ward', 'About a thousand negative-pressure beds in early 2020', NEWS('dhGvIznwYoLuXXAkM98nxA'), 'CDC press release, April 2020', '970 negative-pressure beds nationwide on 3 April 2020, 417 of them empty.', 'The text once said 1,100 rooms.', FIXED),
  u('data.counties', 'National total of 1,132 negative-pressure beds, and the split by county', 'Not found; the split is estimated.'),
  u('data.counties', 'National total of 133 isolation hospitals', 'The CDC page (2026-01-05) links to each county\'s own list and gives no total. The split is estimated.'),
  s('data.counties', '20 medical centres (end of 2023)', MOHW(81364), 'Ministry press release', 'Lists the medical centres in the 2023 accreditation round.', 'Later rounds add more. The data keep the 2023 baseline.'),
  x('cf.nine-hours-of-sky tw.island_medevac tw.co_ea_lanyu_who', 'A review centre rules on air transfer from the islands around the clock', MOHW(22807), 'Ministry press release', 'A national centre reviews air-transfer requests day and night.', 'Aims to decide within 30 minutes.'),
  o('tw.funeral_capacity', 'No law sets 24-hour cremation for COVID-19; that limit is for category 1 diseases', ACT, '傳染病防治法 Art. 50', 'Category 1: within 24 hours. Category 5: within the announced period. Others only when cremation is impossible need approval for burial.', 'An article in the CDC journal says COVID-19 had no such limit. The scene now calls it a funeral trade custom.', FIXED),

  // History and institutions
  o('tw.sc.first_flight', 'SARS in Taiwan, 2003: 346 confirmed cases', CDC('Category/Page/Kou_i6ATU8jUnmKlAORhUA'), '嚴重急性呼吸道症候群 disease page', '346 confirmed cases and 73 deaths, 37 of them directly from SARS.'),
  o('tw.sc.summer_classroom', 'Enterovirus 71, 1998: about 129,000 reported cases, 405 severe, 78 deaths', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2963902/', 'Emerging Infectious Diseases 2003, EV71 in Taiwan', '129,106 reported cases, 405 severe, 78 deaths.'),
  o('tw.codex.fetp', 'The field epidemiology training programme began in 1984', CDC('Category/MPage/5t3bsWTUJWzOLc-d9_qhNA'), '衛生調查訓練班：成立沿革', 'With US CDC guidance, the programme began admitting trainees in October 1984.'),
  s('tw.codex.ihr', 'Observer at the World Health Assembly from 2009 to 2016', 'https://www.globalsecurity.org/wmd/library/news/taiwan/2022/taiwan-220523-cna02.htm', 'Central News Agency, May 2022', 'Taiwan attended as an observer from 2009 to 2016.'),
  u('tw.codex.ihr', 'An International Health Regulations contact point since 2009', 'No official page found.'),
  o('tw.sc.unnamed', 'WHO added "Disease X" to its priority list in 2018', 'https://www.who.int/news-room/events/detail/2018/02/06/default-calendar/2018-annual-review-of-diseases-prioritized-under-the-research-anddevelopment-blueprint', '2018 annual review of the Blueprint priority diseases', 'Disease X is on the 2018 list: a serious epidemic caused by a pathogen not yet known.'),
  o('cf.blank-in-the-arm tw.sc.blank_in_the_arm', 'WHO: at least 1 in 10 medical products in low- and middle-income countries is substandard or falsified', 'https://www.who.int/En/News-Room/Fact-Sheets/Detail/Substandard-And-Falsified-Medical-Products', 'Fact sheet: substandard and falsified medical products', 'At least one in ten medicines in low- and middle-income countries is substandard or falsified.'),
  o('tw.act.onboard', 'On-board checks of direct flights from Wuhan began on 2019-12-31', NEWS('zicpvVlBKj-UVeZ5yWBrLQ'), 'CDC press release, 2019-12-31', 'Officers board direct flights from Wuhan to check passengers before they leave the aircraft.'),
  o('tw.act.cecc_up', 'The COVID-19 command centre was set up on 2020-01-20', NEWS('32NPG1QXFhAmaOLjDOpNmg'), 'CDC press release, 2020-01-20', 'The CDC announces the command centre, led by its director-general.'),
  x('tw.act.cecc_up', 'It opened at level 3, and moved to level 1 on 2020-02-27', CDC('Category/Page/0vq8rsAob_9HCi5GQ5jH1Q'), 'COVID-19 防疫關鍵決策時間軸', 'Opened at level 3 on 20 January 2020 and raised to level 1 on 27 February.', 'The page loads its table by script; a later release read in full confirms the step from level 2 to level 1.'),
  o('tw.act.close_all', 'Border closed to most foreign nationals on 2020-03-19', NEWS('mwGBh07PQ_2FeJvl9xhfZw'), 'CDC press release, 2020-03-18', 'From midnight on 19 March non-citizens are barred unless approved, and all arrivals quarantine for fourteen days.'),
  o('tw.act.level3', 'Level 3 alert nationwide from 2021-05-19', NEWS('abDtRS-xzztQeAchjX9fqw'), 'CDC press release, 2021-05-19', 'The whole country goes to level 3 at once, until 28 May.'),
  s('tw.act.kuanglie_wide', 'About 5,000 people were isolated in the hospital cluster of early 2021', 'https://news.pts.org.tw/article/510286', 'Public Television Service, January 2021', 'Around 5,000 people linked to the hospital were told to isolate.', 'The CDC release on the order describes who was covered, not how many.'),
  x('tw.act.reopen', 'Arrivals moved to "0+7" on 2022-10-13', MOHW(71696), 'Ministry press release', 'No quarantine and seven days of self-initiated prevention from 13 October 2022.', 'A CDC release read in full confirms the date and the self-initiated prevention.'),

  // Taiwan after a start abroad (events-abroad). The scenarios themselves are checked in src/data/abroad/factcheck-*.js.
  o('tw.ab_bakuna_severe', 'In dengue the dangerous signs often come after the fever has gone', 'https://www.who.int/news-room/fact-sheets/detail/dengue-and-severe-dengue', 'WHO fact sheet: Dengue and severe dengue', 'The symptoms of severe dengue often come after the fever has gone away.'),
  o('tw.ab_hr_barista', 'A person with latent TB infection does not infect others', 'https://www.who.int/news-room/fact-sheets/detail/tuberculosis', 'WHO fact sheet: Tuberculosis', 'In general, people with TB infection don’t feel sick and are not contagious.'),

  // Cell broadcast (災防告警細胞廣播). SECOND PASS, 2026-12-26: www.ncdr.nat.gov.tw, www.mohw.gov.tw and law.moj.gov.tw were
  // read in full text. `verdict` is the fact-checker's finding and `readOn` the date; `status` is left as authored because
  // the counts in docs/TAIWAN_BIBLE.md are tested against it. When the bible line is updated, every row whose verdict is
  // 'verified-original' can take that status (move the URL and quotation from `note` into `source` and `says`, and add
  // 'www.ncdr.nat.gov.tw' and 'www.mohw.gov.tw' to OPENED_HOSTS). Details: docs/FACTCHECK_ABROAD.md.
  { ...x('tw.lt_cb_engineer tw.cb_proposal tw.act.cell_broadcast', 'A cell broadcast reaches phones in range of chosen base stations within seconds, over a channel of its own', 'https://www.ncdr.nat.gov.tw/UploadFile/Newsletter/cfba3a1bd936423aa6cf725b7524d4f7.pdf', 'NCDR e-paper no. 134 (September 2016)', '可在短時間（數秒）內將大量災防訊息傳送到民眾手機.', 'Read in full. NCDR e-paper no. 215 (June 2023) adds that the operator finds the base stations for the chosen area and sends to phones in their radio coverage. The first pass cited a poster with an average of 2.39 seconds, which was not read again.'), verdict: 'verified-original', readOn: '2026-12-26' },
  { ...x('tw.act.cell_broadcast tw.cb_proposal', 'The epidemic command centre has used the disaster cell broadcast for infectious disease warnings', 'https://www.mohw.gov.tw/cp-16-52586-1.html', 'Ministry press release on the Qingming holiday, 2020', '透過「災防告警細胞廣播傳染病警示訊息發送系統」發送訊息共2則 (one for crowded sights in general, one for Kenting).', 'Read in full. NCDR e-paper no. 134 lists 疾管署 among the seven sending agencies of 2016, for 傳染病及國際旅遊疫情.'), verdict: 'verified-original', readOn: '2026-12-26' },
  { ...s('tw.act.cell_broadcast tw.cb_county_words', 'Several ministries and the local governments may send; messages fall into four classes, one of them a monthly test', 'https://www.ncdr.nat.gov.tw/NCDR-Topic/2023/Dec/index.html', 'NCDR disaster-prevention feature, December 2023', '手機緊急警報有四種：國家級警報、緊急警報、警訊通知、每月測試用訊息.', 'Source changed from a news site to the NCDR page, read in full: the four classes are confirmed. Who may send: e-paper no. 134 names seven central agencies in 2016 and no local government. That local governments send today rests on the first pass\'s news source; the current list (NCC and the alert platform, outside the network policy) was not read.'), verdict: 'verified-original', readOn: '2026-12-26' },
  { ...s('tw.lt_cb_left_out', 'A phone may miss a broadcast in flight mode, during a call, without a SIM or without signal', 'https://www.ncdr.nat.gov.tw/NCDR-Topic/2023/Dec/index.html', 'NCDR disaster-prevention feature, December 2023: Q&A', '正在語音通話中；開啟飛航模式或未插入SIM卡；經設定拒收；所在位置無基地台訊號涵蓋.', 'SOURCE CORRECTED: the newsletter cited in the first pass (e-paper no. 215) does not contain this list; it is in the Q&A of the page now cited, which also lists 3G data sessions, old firmware and being outside the chosen area.'), verdict: 'verified-original', readOn: '2026-12-26' },
  { ...x('tw.cb_footprint', 'Reaching people who had been somewhere earlier was done with targeted text messages from base-station records, not with a broadcast', 'https://www.mohw.gov.tw/cp-16-78925-1.html', 'Ministry statement on text messages in the Wanhua outbreak', '細胞簡訊發送對象，依指揮中心規定最多存放28日後必須刪除或銷毀.', 'Read in full on www.mohw.gov.tw: the 28-day limit and the audits of the five operators are confirmed. "Base-station signals, not GPS" was not found in the passage read. The game only says that a broadcast cannot know who was there before.'), verdict: 'verified-original', readOn: '2026-12-26' },
  { ...u('tw.cb_draft', 'The present limit on message length', 'FOUND. NCDR e-paper no. 215 (June 2023, https://www.ncdr.nat.gov.tw/UploadFile/Newsletter/3200807bc95e46da9678b1f3df3bcbee.pdf): 現行國家通訊傳播委員會規範最多為 180 個中文字, sent as up to five packets of 41 characters. 行動寬頻業務管理規則 Art. 55 leaves the character count to the central disaster authority\'s published format. The game says only that there is a limit, which is right; if a number is ever shown, it is 180 Chinese characters as of 2023.'), verdict: 'verified-original', readOn: '2026-12-26' },
  { ...u('tw.cb_send tw.lt_cb_next_county', 'How far a broadcast spills over a county line', 'Mechanism confirmed, no figure exists. NCDR e-paper no. 215: the operator finds the base stations for the chosen area and the message reaches phones in their radio coverage (電波涵蓋範圍內的用戶手機), so reach follows the masts and not the boundary, as tw.cb_send says. No official distance was found, and the game gives none.'), verdict: 'verified-original', readOn: '2026-12-26' },
  { ...u('tw.cb_languages', 'The language of the text on the screen', 'FOUND. NCDR feature of December 2023 (https://www.ncdr.nat.gov.tw/NCDR-Topic/2023/Dec/index.html): 細胞廣播系統升級，不僅增加訊息字數，也包含了英文. Chinese with English, as tw.cb_languages shows. No other language is mentioned; other languages by other channels remains the game\'s own proposal.'), verdict: 'verified-original', readOn: '2026-12-26' },
  { ...u('tw.cb_ignored', 'Which classes of alert a user can switch off', 'FOUND. Same NCDR page: 國家級警報 不可關閉接收; 緊急警報 and 警訊通知 可以關閉接收; its Q&A also lists 測試用訊息 among those a phone can be set to refuse. The game says only that people search for how to do it; an epidemic warning sent as 警訊通知 or 緊急警報 can indeed be switched off.'), verdict: 'verified-original', readOn: '2026-12-26' },
];

// What the published pages leave to judgement or practice. Someone who does this work should read the scenes named here.
export const PRACTITIONER_REVIEW = [
  { topic: 'How long an abroad travel history stays visible on the insurance card system, and what the prompt says', where: ['tw.ab_ward_nhi_prompt'] },
  { topic: 'Deer farms: who inspects, who compensates, and how velvet antler already sold is traced', where: ['tw.ab_cwd_freezer', 'tw.ab_cwd_headline'] },
  { topic: 'Order of priority when rabies immunoglobulin runs short', where: ['tw.f2_tv_rig_stock'] },
  { topic: 'How a hospital requests diphtheria antitoxin (the botulinum route is published; this one is not)', where: ['tw.f2_ra_diphtheria'] },
  { topic: 'TB flight contacts: the wording of the current chapter of the TB manual', where: ['tw.f2_st_tb_flight'] },
  { topic: 'Mist equipment in public places: which authority acts, and on what ground', where: ['cf.three-counties-one-mist'] },
  { topic: 'A traveller without a yellow fever certificate at the airport, day to day', where: ['tw.f2_tv_yellow_card'] },
  { topic: 'A migrant worker who disputes an early end of contract at the airport', where: ['tw.f2_pe_repatriate'] },
  { topic: 'Hospital deposits for people without papers', where: ['cf.the-seventh-day-without-a-name'] },
  { topic: 'Island air transfer in detail, and malaria drug stock on the islands', where: ['tw.island_medevac', 'tw.f2_tv_malaria_smear'] },
  { topic: 'Cell broadcast: length limit, who approves a disease alert at night, and which classes can be switched off', where: ['tw.cb_draft', 'tw.cb_send', 'tw.cb_ignored'] },
  { topic: 'Counts of isolation hospitals and negative-pressure beds by county', where: ['data.counties'] },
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
