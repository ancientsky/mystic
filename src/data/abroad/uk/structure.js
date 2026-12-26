// United Kingdom: who decides what. Neutral descriptions of real institutions; `status` is the factcheck grade
// (see ../factcheck-b.js). Hospitals, farms, universities and halls in the scenarios are invented.
import { inst, T } from '../shared-b.js';

export const UK_FOCUS = 'GBR';

/** How authority is arranged; shown in the briefing of every United Kingdom scenario. */
export const UK_COMMAND = T(
  '英國的衛生是下放事務：英格蘭、蘇格蘭、威爾斯與北愛爾蘭各有自己的衛生部門與公共衛生機關，可以做出不同的決定。英國衛生安全局（UKHSA）是衛生與社會照護部轄下的執行機關，健康保護的職責主要在英格蘭，另負責部分全英事務。在地方，公共衛生主任隸屬地方政府，不屬於國民保健署（NHS）。醫院屬於 NHS，而 NHS 在四個地區各自運作。動物疾病歸環境、食品與鄉村事務部與動植物衛生局，食品安全歸食品標準局。\n\n重大緊急事件時，中央政府以內閣辦公室簡報室（COBR）會議協調，科學建議由專家諮詢小組提供。建議與決定是兩件事：科學家建議，部長決定。',
  'Health in the United Kingdom is devolved. England, Scotland, Wales and Northern Ireland each have their own health department and public health body, and may decide differently. The UK Health Security Agency (UKHSA) is an executive agency of the Department of Health and Social Care; its health protection remit is mainly England, with some UK-wide functions. Locally, directors of public health sit in local government, not in the National Health Service. Hospitals belong to the NHS, which is run separately in each of the four nations. Animal disease is for the Department for Environment, Food and Rural Affairs and the Animal and Plant Health Agency, and food safety for the Food Standards Agency.\n\nIn a major emergency central government coordinates through meetings in the Cabinet Office Briefing Rooms (COBR), with scientific advice from an expert advisory group. Advice and decision are separate things: scientists advise, ministers decide.',
  '英国では、保健は分権事項です。イングランド、スコットランド、ウェールズ、北アイルランドは、それぞれ独自の保健部門と公衆衛生機関を持ち、異なる決定を下すことがあります。英国保健安全保障庁（UKHSA）は保健・社会福祉省の執行機関で、健康保護の所管は主にイングランド、一部は全英にわたります。地方では、公衆衛生部長は国民保健サービス（NHS）ではなく地方自治体に属します。病院はNHSのもので、NHSは四つの地域ごとに運営されています。動物の病気は環境・食料・農村地域省と動植物衛生庁、食品安全は食品基準庁の所管です。\n\n重大な緊急事態では、中央政府は内閣府ブリーフィングルーム（COBR）の会議で調整し、科学的助言は専門家の諮問グループが行います。助言と決定は別のものです。科学者が助言し、大臣が決めます。',
);

export const UK_INSTITUTIONS = [
  inst('uk.ukhsa', 'national', ['英國衛生安全局（UKHSA）', 'UK Health Security Agency (UKHSA)', '英国保健安全保障庁（UKHSA）'],
    ['衛生與社會照護部轄下的執行機關：監測、疫情調查、參考實驗室與健康保護建議；主要負責英格蘭', 'An executive agency sponsored by the Department of Health and Social Care: surveillance, outbreak investigation, reference laboratories and health protection advice, mainly for England', '保健・社会福祉省所管の執行機関。監視、流行調査、基準検査、健康保護の助言を担い、主にイングランドを所管します'], 'verified-original'),
  inst('uk.dhsc', 'national', ['衛生與社會照護部', 'Department of Health and Social Care (DHSC)', '保健・社会福祉省'],
    ['英格蘭的衛生政策與部長責任', 'Health policy and ministerial responsibility for England', 'イングランドの保健政策と大臣の責任を担います'], 'verified-original'),
  inst('uk.devolved', 'national', ['下放政府的公共衛生機關', 'Public health bodies of the devolved nations', '分権政府の公衆衛生機関'],
    ['蘇格蘭公共衛生署、威爾斯公共衛生署、北愛爾蘭公共衛生局：各向自己的政府負責', 'Public Health Scotland, Public Health Wales and the Public Health Agency in Northern Ireland, each answerable to its own government', 'スコットランド公衆衛生庁、ウェールズ公衆衛生庁、北アイルランド公衆衛生局。それぞれ自らの政府に責任を負います'], 'verified-original'),
  inst('uk.cobr', 'national', ['內閣辦公室簡報室（COBR）會議', 'COBR (Cabinet Office Briefing Rooms) meetings', 'COBR（内閣府ブリーフィングルーム）会議'],
    ['中央政府處理重大緊急事件的跨部會協調機制', 'Central government\'s cross-departmental mechanism for major emergencies', '重大な緊急事態に対する、中央政府の省庁横断の調整の仕組みです'], 'verified-original'),
  inst('uk.advisory', 'national', ['科學諮詢小組', 'Scientific advisory group', '科学諮問グループ'],
    ['向政府提供科學建議的專家小組；提供建議，不做決定', 'Experts who give scientific advice to government; they advise and do not decide', '政府に科学的助言を行う専門家の集まり。助言はしますが、決定はしません'], 'verified-original'),
  inst('uk.nhs', 'national', ['國民保健署（NHS）', 'National Health Service (NHS)', '国民保健サービス（NHS）'],
    ['醫院、家庭醫師與救護服務；四個地區各自運作', 'Hospitals, general practice and ambulance services, run separately in each of the four nations', '病院、家庭医、救急を担います。四つの地域ごとに運営されています'], 'secondary'),
  inst('uk.trust', 'frontline', ['醫院信託', 'NHS hospital trust', 'NHS病院トラスト'],
    ['經營一間或數間醫院的 NHS 組織；有自己的董事會、感染管制團隊與床位壓力', 'An NHS organisation running one or more hospitals, with its own board, infection control team and bed pressures', '一つ、または複数の病院を運営するNHSの組織。独自の理事会、感染対策チーム、病床の逼迫を抱えます'], 'unverified'),
  inst('uk.dph', 'local', ['地方公共衛生主任', 'Director of public health (local authority)', '地方自治体の公衆衛生部長'],
    ['隸屬地方政府，對轄區居民的健康負有法定職責；與 UKHSA 的健康保護團隊合作', 'Sits in local government with statutory duties for the health of the local population, working with UKHSA health protection teams', '地方自治体に属し、地域住民の健康について法定の職責を負います。UKHSAの健康保護チームと連携します'], 'secondary'),
  inst('uk.defra', 'national', ['環境、食品與鄉村事務部', 'Department for Environment, Food and Rural Affairs (Defra)', '環境・食料・農村地域省'],
    ['動物疾病政策、農業與野生動物；動物衛生同樣是下放事務', 'Animal disease policy, farming and wildlife; animal health is likewise devolved', '動物の病気の政策、農業、野生動物を所管します。動物衛生も分権事項です'], 'verified-original'),
  inst('uk.apha', 'national', ['動植物衛生局', 'Animal and Plant Health Agency (APHA)', '動植物衛生庁'],
    ['牛群檢測、動物疾病調查與獸醫實驗室', 'Herd testing, animal disease investigation and veterinary laboratories', '牛群の検査、動物の病気の調査、獣医学の検査を担います'], 'verified-original'),
  inst('uk.fsa', 'national', ['食品標準局', 'Food Standards Agency (FSA)', '食品基準庁'],
    ['英格蘭、威爾斯與北愛爾蘭的食品安全，包含生乳販售的規範', 'Food safety in England, Wales and Northern Ireland, including the rules on sales of raw milk', 'イングランド、ウェールズ、北アイルランドの食品安全を所管し、生乳の販売の規則も扱います'], 'verified-original'),
  inst('uk.eho', 'local', ['地方環境衛生官員', 'Local authority environmental health officers', '地方自治体の環境衛生監視員'],
    ['食品業者稽查與地方執法', 'Inspection of food businesses and local enforcement', '食品事業者の検査と、地域での法執行を担います'], 'unverified'),
  inst('uk.jcvi', 'national', ['疫苗接種與免疫聯合委員會', 'Joint Committee on Vaccination and Immunisation (JCVI)', 'ワクチン接種・予防接種合同委員会'],
    ['就疫苗接種政策向政府提供建議的獨立專家委員會', 'An independent expert committee advising government on immunisation policy', '予防接種の政策について政府に助言する、独立した専門家委員会です'], 'verified-original'),
  inst('uk.university', 'civil', ['大學與學生會', 'Universities and students\' unions', '大学と学生組合'],
    ['宿舍、學生福利與迎新活動；大學是自治機構', 'Halls of residence, student welfare and welcome events; universities are autonomous institutions', '学生寮、学生の福利、新入生歓迎行事を担います。大学は自治的な機関です'], 'unverified'),
  inst('uk.farmers', 'civil', ['農民團體與地方獸醫', 'Farming unions and local veterinary practices', '農業者団体と地域の獣医師'],
    ['農場的代表與第一線的專業意見', 'The voice of farms and the first professional opinion on them', '農場の代表であり、現場での最初の専門的な意見を担います'], 'unverified'),
  inst('uk.wildlife', 'civil', ['野生動物保育團體', 'Wildlife conservation groups', '野生動物の保護団体'],
    ['獾與其他野生動物的保育倡議；疫苗接種志工', 'Advocacy for badgers and other wildlife; vaccination volunteers', 'アナグマなど野生動物の保護を訴え、ワクチン接種のボランティアも担います'], 'unverified'),
];

/** Subnational units an engine may use for the United Kingdom phase (the four nations, England split in three; populations rounded). */
export const UK_UNITS = [
  { id: 'UK-ENN', name: T('英格蘭北部', 'North of England', 'イングランド北部'), pop: 1.56e7, lat: 53.9, lon: -1.9 },
  { id: 'UK-ENM', name: T('英格蘭中部與東部', 'Midlands and East of England', 'イングランド中部・東部'), pop: 1.72e7, lat: 52.6, lon: -0.9 },
  { id: 'UK-ENS', name: T('倫敦與英格蘭南部', 'London and the South of England', 'ロンドンとイングランド南部'), pop: 2.42e7, lat: 51.4, lon: -0.6 },
  { id: 'UK-SCT', name: T('蘇格蘭', 'Scotland', 'スコットランド'), pop: 5.5e6, lat: 56.5, lon: -4.0 },
  { id: 'UK-WLS', name: T('威爾斯', 'Wales', 'ウェールズ'), pop: 3.1e6, lat: 52.3, lon: -3.7 },
  { id: 'UK-NIR', name: T('北愛爾蘭', 'Northern Ireland', '北アイルランド'), pop: 1.9e6, lat: 54.7, lon: -6.7 },
];
