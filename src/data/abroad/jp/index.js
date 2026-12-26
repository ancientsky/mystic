// Japan — country index for the abroad pack (author A). Desks are the playable seats of the local command structure.
// Institutions are real and portrayed neutrally; every hospital, town, company and person in the scenarios is fictional.
import { L, COMMON_METERS } from '../shared-a.js';
import onsen from './onsen.js';
import hakucho from './hakucho.js';
import obon from './obon.js';
import loop from './loop.js';
import LIGHT from './light.js';

export const COUNTRY = { cc: 'jp', iso3: 'JPN', name: L(['日本', 'Japan', '日本']), home: 'JPN',
  note: L(['特措法以「請求」為主，沒有強制封城；感染症對策的第一線是都道府縣與保健所。', 'The special measures act works chiefly by request, with no compulsory lockdown. The front line of infectious disease control is the prefecture and its public health centres.', '特措法は「要請」が基本で、強制的な都市封鎖はありません。感染症対策の第一線は、都道府県と保健所です。']) };

const D = (id, level, name, institution, role) => ({ id: `jp.${id}`, level, name: L(name), institution: L(institution), role: L(role) });
export const DESKS = [
  D('hc', 'local', ['保健所', 'Public health centre', '保健所'], ['保健所（都道府縣、指定都市、中核市等、特別區設置）', 'Public health centres (run by prefectures, designated cities, core cities and special wards)', '保健所（都道府県・指定都市・中核市など・特別区が設置）'], ['受理發生屆、疫學調查、接觸者健康觀察、入院勸告的實務。', 'Receives notifications, runs field investigation and contact monitoring, and handles recommendations for admission in practice.', '発生届の受理、積極的疫学調査、接触者の健康観察、入院勧告の実務を担います。']),
  D('city', 'local', ['市町村', 'Municipality', '市町村'], ['市町村', 'Cities, towns and villages', '市町村'], ['預防接種、居民窗口、避難所與高齡者照顧。', 'Vaccination, the residents\' counter, shelters and care of older people.', '予防接種、住民の窓口、避難所、高齢者のケアを担います。']),
  D('pref', 'regional', ['都道府縣知事', 'Prefectural governor', '都道府県知事'], ['都道府縣', 'Prefectural government', '都道府県'], ['依感染症法與特措法，向居民與業者提出請求、確保病床、指揮保健所。', 'Under the infectious diseases law and the special measures act: requests to residents and businesses, securing beds, directing health centres.', '感染症法と特措法に基づき、住民や事業者への要請、病床の確保、保健所の指揮を行います。']),
  D('dmat', 'regional', ['DMAT／入院協調', 'DMAT and admissions coordination', 'DMAT・入院調整'], ['災害派遣醫療隊（DMAT）', 'Disaster Medical Assistance Teams (DMAT)', '災害派遣医療チーム（DMAT）'], ['病人轉送、入院協調與現場醫療支援。', 'Patient transport, admissions coordination and medical support on site.', '患者搬送、入院調整、現場での医療支援を行います。']),
  D('jihs', 'national', ['JIHS', 'JIHS', 'JIHS'], ['國立健康危機管理研究機構（JIHS）', 'Japan Institute for Health Security (JIHS)', '国立健康危機管理研究機構（JIHS）'], ['病原體檢驗、實地疫學專家派遣與風險評估。', 'Reference testing, deployment of field epidemiologists and risk assessment.', '病原体の検査、実地疫学専門家の派遣、リスク評価を担います。']),
  D('mhlw', 'national', ['厚生勞動省', 'Ministry of Health, Labour and Welfare', '厚生労働省'], ['厚生勞動省', 'Ministry of Health, Labour and Welfare (MHLW)', '厚生労働省'], ['感染症法的主管機關：通知、指定與國際通報。', 'The ministry responsible for the infectious diseases law: notices, designations and international reporting.', '感染症法を所管し、通知、指定、国際的な通報を行います。']),
  D('caicm', 'national', ['內閣感染症危機管理統括廳', 'Cabinet Agency for Infectious Disease Crisis Management', '内閣感染症危機管理統括庁'], ['內閣感染症危機管理統括廳', 'Cabinet Agency for Infectious Disease Crisis Management (CAICM)', '内閣感染症危機管理統括庁'], ['政府對策本部的事務局；特措法措施的綜合協調。', 'Secretariat of the government response headquarters and overall coordination of special-measures-act measures.', '政府対策本部の事務局として、特措法に基づく措置を総合調整します。']),
  D('quarantine', 'national', ['檢疫所', 'Quarantine station', '検疫所'], ['檢疫所（厚生勞動省）', 'Quarantine stations (MHLW)', '検疫所（厚生労働省）'], ['入境檢疫。對出境旅客沒有強制權限。', 'Quarantine on arrival. No compulsory powers over departing travellers.', '入国時の検疫を行います。出国者に対する強制的な権限はありません。']),
  D('maff', 'national', ['農林水產省／家畜保健衛生所', 'MAFF and livestock hygiene service centres', '農林水産省・家畜保健衛生所'], ['農林水產省；都道府縣家畜保健衛生所', 'Ministry of Agriculture, Forestry and Fisheries; prefectural livestock hygiene service centres', '農林水産省、都道府県の家畜保健衛生所'], ['家畜傳染病預防法：撲殺、移動限制與防疫措施。', 'The domestic animal infectious diseases law: culling, movement restrictions and control measures.', '家畜伝染病予防法に基づき、殺処分、移動制限、防疫措置を行います。']),
];

export const METERS = [
  { ...COMMON_METERS[0], name: L(['國與地方的步調', 'Centre–prefecture alignment', '国と自治体の足並み']) },
  { ...COMMON_METERS[1], name: L(['保健所負荷', 'Load on health centres', '保健所の負荷']) },
  { ...COMMON_METERS[2], name: L(['對外資訊分享', 'Sharing with other countries', '国外との情報共有']) },
  { id: 'request', init: 60, good: 'high', name: L(['「請求」的效力', 'Force of a request', '「要請」の効き目']), note: L(['對居民的請求沒有罰則，靠的是信任與次數；只有拒絕請求、又違反後續命令的業者才會被處過料。用得越多越強硬，掉得越快。', 'A request to residents carries no penalty and runs on trust and restraint; only a business that refuses and then defies an order can be fined. The more often and the harder it is used, the faster it wears out.', '住民への要請に罰則はなく、信頼と節度で成り立ちます。過料の対象は、要請に応じず、その後の命令にも違反した事業者だけです。回数を重ね、強く言うほど、早くすり減ります。']) },
];

export const CALENDAR = [
  { id: 'yukiakari', name: L(['雪燈祭', 'Snow-lantern festival', '雪あかり祭り']), month: 2 },
  { id: 'hanami', name: L(['賞櫻', 'Cherry-blossom viewing', '花見']), month: 4 },
  { id: 'obon', name: L(['盂蘭盆節', 'Obon', 'お盆']), month: 8 },
  { id: 'shogatsu', name: L(['新年', 'New Year', '正月']), month: 1 },
];

export const SCENARIOS = [onsen, hakucho, obon, loop];
export { onsen, hakucho, obon, loop, LIGHT };
export default { COUNTRY, DESKS, METERS, CALENDAR, SCENARIOS, LIGHT };
