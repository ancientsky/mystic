// Philippines — country index for the abroad pack (author A).
// Institutions are real and portrayed neutrally; every town, ship, company and person in the scenarios is fictional.
import { L, COMMON_METERS } from '../shared-a.js';
import bagyo from './bagyo.js';
import bakuna from './bakuna.js';
import barko from './barko.js';
import LIGHT from './light.js';

export const COUNTRY = { cc: 'ph', iso3: 'PHL', name: L(['菲律賓', 'Philippines', 'フィリピン']), home: 'PHL',
  note: L(['衛生服務的提供，長年以來下放給地方政府。七千多座島，颱風季每年都來；第一線是村衛生員。', 'Delivery of health services has long been devolved to local governments. More than seven thousand islands, a typhoon season every year, and barangay health workers on the front line.', '保健サービスの提供は、長く地方政府に委ねられています。七千を超える島、毎年の台風の季節。第一線にいるのは、村のヘルスワーカーです。']) };

const D = (id, level, name, institution, role) => ({ id: `ph.${id}`, level, name: L(name), institution: L(institution), role: L(role) });
export const DESKS = [
  D('brgy', 'local', ['村（描籠涯）', 'Barangay', 'バランガイ（村）'], ['描籠涯：村長、村衛生員（BHW）、衛生緊急應變小組（BHERT）', 'Barangay: captain, barangay health workers (BHW) and health emergency response teams (BHERT)', 'バランガイ：村長、ヘルスワーカー（BHW）、保健緊急対応チーム（BHERT）'], ['逐戶訪視、撤離所、隔離家庭的照顧。', 'House-to-house visits, evacuation centres and care of quarantined households.', '家庭訪問、避難所、隔離中の家庭の世話を担います。']),
  D('lgu', 'local', ['市鎮政府', 'City or municipal government', '市・町の政府'], ['地方政府：市鎮長、市鎮衛生官、流行病學監測單位', 'Local government unit: mayor, city or municipal health officer, epidemiology and surveillance unit', '地方政府：市・町長、保健官、疫学監視ユニット'], ['衛生所、災害基金、宣布災難狀態與地方條例。', 'Health centres, the disaster fund, declaring a state of calamity, and local ordinances.', '保健センター、災害基金、災害状態の宣言、条例を担います。']),
  D('chd', 'regional', ['衛生部區域辦公室／省', 'DOH regional office and province', '保健省地方事務所・州'], ['衛生部區域衛生發展中心（CHD）；省衛生辦公室與省立醫院', 'DOH Centers for Health Development (CHD); provincial health offices and hospitals', '保健省の地方保健開発センター（CHD）、州保健局と州立病院'], ['技術支援、物資、轉診與跨地方協調。', 'Technical support, supplies, referral and coordination between local governments.', '技術支援、物資、紹介、地方政府間の調整を担います。']),
  D('eb', 'national', ['流行病學局', 'Epidemiology Bureau', '疫学局'], ['衛生部流行病學局', 'Epidemiology Bureau, Department of Health', '保健省疫学局'], ['全國疾病監測（PIDSR）與現場調查。', 'National disease surveillance (PIDSR) and field investigation.', '全国の疾病監視（PIDSR）と現地調査を担います。']),
  D('ritm', 'national', ['熱帶醫學研究所', 'RITM', '熱帯医学研究所'], ['熱帶醫學研究所（RITM）', 'Research Institute for Tropical Medicine (RITM)', '熱帯医学研究所（RITM）'], ['國家參考實驗室：確認檢驗、定序與藥敏。', 'The national reference laboratory: confirmation, sequencing and susceptibility testing.', '国の基準検査機関として、確定検査、配列解析、薬剤感受性試験を行います。']),
  D('doh', 'national', ['衛生部', 'Department of Health', '保健省'], ['衛生部（DOH）', 'Department of Health (DOH)', '保健省（DOH）'], ['政策、指引、疫苗與對外通報。', 'Policy, guidance, vaccines and international reporting.', '政策、指針、ワクチン、国外への通報を担います。']),
  D('ndrrmc', 'national', ['國家災害風險減少與管理委員會', 'NDRRMC', '国家災害リスク削減管理評議会'], ['國家災害風險減少與管理委員會（NDRRMC）；民防辦公室', 'National Disaster Risk Reduction and Management Council (NDRRMC); Office of Civil Defense', '国家災害リスク削減管理評議会（NDRRMC）、民間防衛局'], ['颱風應變、撤離與跨島後勤。', 'Typhoon response, evacuation and logistics between islands.', '台風への対応、避難、島をまたぐ輸送を担います。']),
  D('iatf', 'national', ['跨部會工作小組', 'Inter-Agency Task Force', '省庁間タスクフォース'], ['新興傳染病管理跨部會工作小組（IATF-EID）', 'Inter-Agency Task Force for the Management of Emerging Infectious Diseases (IATF-EID)', '新興感染症管理に関する省庁間タスクフォース（IATF-EID）'], ['社區隔離等級與跨部會措施。', 'Community quarantine tiers and cross-department measures.', 'コミュニティ隔離の段階と、省をまたぐ措置を担います。']),
  D('boq', 'national', ['檢疫局', 'Bureau of Quarantine', '検疫局'], ['衛生部檢疫局', 'Bureau of Quarantine, Department of Health', '保健省検疫局'], ['機場與港口檢疫、船舶衛生。', 'Quarantine at airports and seaports, and ship sanitation.', '空港と港の検疫、船舶の衛生を担います。']),
  D('dmw', 'national', ['移工部', 'Department of Migrant Workers', '移住労働者省'], ['移工部（DMW）', 'Department of Migrant Workers (DMW)', '移住労働者省（DMW）'], ['海外就業者與船員的行前講習、仲介管理與權益。', 'Pre-departure orientation, regulation of recruitment and manning agencies, and the rights of overseas workers and seafarers.', '海外で働く人と船員について、出発前の講習、仲介業者の管理、権利の保護を担います。']),
];

export const METERS = [
  { ...COMMON_METERS[0], name: L(['中央與地方的步調', 'National–local alignment', '中央と地方の足並み']) },
  { ...COMMON_METERS[1], name: L(['第一線負荷', 'Frontline load', '第一線の負荷']) },
  { ...COMMON_METERS[2], name: L(['對外資訊分享', 'Sharing with other countries', '国外との情報共有']) },
  { id: 'reach', init: 45, good: 'high', name: L(['最後一哩', 'The last mile', 'ラストマイル']), note: L(['措施實際到達離島與村的程度：船、路、簡訊與村衛生員。', 'How far measures really reach the islands and barangays: boats, roads, text messages and health workers.', '対策が離島や村に実際にどこまで届くか。船、道、メッセージ、そしてヘルスワーカー。']) },
];

export const CALENDAR = [
  { id: 'pista', name: L(['主保聖人慶典', 'Patronal fiesta', '守護聖人の祭り']), month: 9 },
  { id: 'undas', name: L(['諸聖節', 'All Saints\' Day', '万聖節']), month: 11 },
  { id: 'pasko', name: L(['聖誕季', 'The Christmas season', 'クリスマスの季節']), month: 12 },
];

export const SCENARIOS = [bagyo, bakuna, barko];
export { bagyo, bakuna, barko, LIGHT };
export default { COUNTRY, DESKS, METERS, CALENDAR, SCENARIOS, LIGHT };
