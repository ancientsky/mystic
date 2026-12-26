// Singapore: who decides what. Neutral descriptions of real institutions; `status` is the factcheck grade
// (see ../factcheck-b.js). Dormitories, stalls, suppliers and vessels in the scenarios are invented and never named after real ones.
import { inst, T } from '../shared-b.js';

export const SG_FOCUS = 'SGP';

/** How authority is arranged; shown in the briefing of every Singapore scenario. */
export const SG_COMMAND = T(
  '新加坡是一個城市國家，沒有地方政府這一層：決策快，各部會之間的界線卻一樣存在。傳染病的專責機關是二〇二五年成立的傳染病管理局（CDA），隸屬衛生部；臨床與參考實驗室在國家傳染病中心（NCID）。重大疫情時會成立跨部會工作小組。移工宿舍歸人力部，食品安全歸新加坡食品局，霾害與小販中心歸國家環境局。法律授權很強，民眾的配合度也高，相對地，社會對資訊公開的期待也高。\n\n新加坡過去以顏色分級的「疾病爆發應變系統」為人所知。修法後的《傳染病法》改採情境分級，其中包括由衛生部長宣告的「公共衛生威脅」與「公共衛生緊急狀態」，政府表示要用它取代顏色分級。本劇情中的「警戒級別」是簡化的遊戲用語。',
  'Singapore is a city-state with no tier of local government. Decisions are quick, and the lines between ministries are there all the same. The agency for communicable diseases is the Communicable Diseases Agency (CDA), set up in 2025 under the Ministry of Health; clinical care and the reference laboratory sit at the National Centre for Infectious Diseases (NCID). A multi-ministry taskforce is convened in a major outbreak. Migrant worker dormitories belong to the Ministry of Manpower, food safety to the Singapore Food Agency, haze and hawker centres to the National Environment Agency. Legal powers are strong and compliance is high, and so is the public\'s expectation of being told.\n\nSingapore was long known for its colour-coded Disease Outbreak Response System Condition. The amended Infectious Diseases Act now sets situational tiers, among them a Public Health Threat and a Public Health Emergency declared by the Minister for Health, and the government has said these are to replace the colours. "Alert level" in this story is simplified game language.',
  'シンガポールは都市国家で、地方政府という層がありません。決定は速く、それでも省庁間の境界は同じようにあります。感染症の専門機関は、二〇二五年に保健省の下に設立された感染症庁（CDA）。臨床と基準検査は国立感染症センター（NCID）が担います。大きな流行では、省庁横断のタスクフォースが置かれます。移住労働者の宿舎は人材開発省、食品安全はシンガポール食品庁、煙害とホーカーセンターは国家環境庁の所管です。法的権限は強く、市民の協力度も高い。その分、情報公開への期待も高くなります。\n\nシンガポールは長く、色分けされた「疾病流行対応システム」で知られてきました。改正後の感染症法は状況に応じた段階を定めており、保健大臣が宣言する「公衆衛生上の脅威」と「公衆衛生上の緊急事態」もその一部です。政府は、これを色分けに代えるとしています。この物語の「警戒レベル」は、ゲーム用に単純化した言葉です。',
);

export const SG_INSTITUTIONS = [
  inst('sg.cda', 'national', ['傳染病管理局（CDA）', 'Communicable Diseases Agency (CDA)', '感染症庁（CDA）'],
    ['衛生部轄下的法定機構，二〇二五年四月成立：監測、疫情調查、整備與應變', 'A statutory board under the Ministry of Health, formed in April 2025: surveillance, outbreak investigation, preparedness and response', '保健省所管の法定機関で、二〇二五年四月に発足。監視、流行調査、備え、対応を担います'], 'verified-original'),
  inst('sg.moh', 'national', ['衛生部', 'Ministry of Health (MOH)', '保健省'],
    ['醫療體系與政策；部長可依《傳染病法》宣告公共衛生威脅或公共衛生緊急狀態', 'The health system and policy; the Minister may declare a Public Health Threat or a Public Health Emergency under the Infectious Diseases Act', '医療体制と政策を担います。大臣は感染症法に基づき、公衆衛生上の脅威または緊急事態を宣言できます'], 'verified-original'),
  inst('sg.ncid', 'national', ['國家傳染病中心（NCID）', 'National Centre for Infectious Diseases (NCID)', '国立感染症センター（NCID）'],
    ['傳染病專責醫院，設有疫情病房與國家公共衛生實驗室', 'The dedicated infectious disease hospital, with outbreak wards and the national public health laboratory', '感染症の専門病院で、流行対応病棟と国の公衆衛生検査機関を備えます'], 'secondary'),
  inst('sg.taskforce', 'national', ['跨部會工作小組', 'Multi-ministry taskforce', '省庁横断タスクフォース'],
    ['重大疫情時由部長共同主持，統一各部會的決定與對外說明', 'Co-chaired by ministers in a major outbreak, to align decisions and public communication across ministries', '大きな流行時に閣僚が共同で主宰し、各省庁の決定と対外説明をそろえます'], 'secondary'),
  inst('sg.mom', 'national', ['人力部', 'Ministry of Manpower (MOM)', '人材開発省'],
    ['工作准證、雇主責任，以及移工宿舍的管理與標準', 'Work passes, employers\' obligations, and the regulation and standards of migrant worker dormitories', '就労許可、雇用主の責任、移住労働者宿舎の規制と基準を所管します'], 'unverified'),
  inst('sg.nea', 'national', ['國家環境局', 'National Environment Agency (NEA)', '国家環境庁'],
    ['空氣品質與霾害指數、病媒防治、小販中心的管理', 'Air quality and the haze index, vector control, and the management of hawker centres', '大気の質と煙害指数、媒介生物対策、ホーカーセンターの管理を担います'], 'unverified'),
  inst('sg.sfa', 'national', ['新加坡食品局', 'Singapore Food Agency (SFA)', 'シンガポール食品庁'],
    ['食品安全、攤位與食品廠執照、回收', 'Food safety, licensing of stalls and food factories, recalls', '食品安全、屋台と食品工場の許可、回収を担います'], 'unverified'),
  inst('sg.airport', 'national', ['民航主管機關與機場營運單位', 'Civil aviation authority and the airport operator', '民間航空当局と空港運営会社'],
    ['航廈、管制區與轉機旅客的動線；航空公司與數十家外包雇主', 'Terminals, the airside and transit flows; the airlines and dozens of contracted employers', 'ターミナル、制限区域、乗り継ぎ客の動線を担います。航空会社と数十社の委託雇用主が関わります'], 'unverified'),
  inst('sg.port', 'national', ['海事與港務主管機關及港口衛生單位', 'Maritime and port authority, and port health', '海事港湾当局と港湾衛生部門'],
    ['船舶進出港、船員上下船與海事衛生聲明', 'Vessel arrivals and departures, crew changes and the maritime declaration of health', '船舶の入出港、船員の交代、海事衛生申告を扱います'], 'unverified'),
  inst('sg.moe', 'national', ['教育部', 'Ministry of Education', '教育省'],
    ['學校與學校食堂', 'Schools and their canteens', '学校と学校の食堂'], 'unverified'),
  inst('sg.primary', 'frontline', ['綜合診療所與家庭醫師網絡', 'Polyclinics and the general practitioner network', 'ポリクリニックと家庭医のネットワーク'],
    ['第一線看診與哨點監測', 'Front-line care and sentinel surveillance', '第一線の診療と定点監視'], 'unverified'),
  inst('sg.dorm', 'private', ['宿舍業者與雇主', 'Dormitory operators and employers', '宿舎の運営業者と雇用主'],
    ['提供並管理宿舍；雇主負責移工的住宿、醫療與薪資', 'Provide and run the dormitories; employers answer for their workers\' housing, medical care and pay', '宿舎を提供・運営します。雇用主は労働者の住居、医療、賃金に責任を負います'], 'unverified'),
  inst('sg.ngo', 'civil', ['移工支援團體與社區組織', 'Migrant worker support groups and community organisations', '移住労働者の支援団体と地域組織'],
    ['通譯、求助專線、送餐與陪伴；常常比官方更早聽到問題', 'Interpreting, helplines, meals and company; they often hear of a problem before officials do', '通訳、相談電話、食事の提供、付き添いを担います。当局より先に問題を耳にすることも少なくありません'], 'unverified'),
  inst('sg.hawkers', 'civil', ['小販與小販公會', 'Hawkers and their associations', 'ホーカーとその組合'],
    ['小販中心裡的攤主；多數是小本經營的家庭', 'The stallholders of the hawker centres, most of them small family businesses', 'ホーカーセンターの店主たち。多くは小さな家族経営です'], 'unverified'),
];

/** Subnational units an engine may use for the Singapore phase (the five planning regions; populations rounded). */
export const SG_UNITS = [
  { id: 'SG-CR', name: T('中區', 'Central Region', '中央地域'), pop: 9.2e5, lat: 1.30, lon: 103.83 },
  { id: 'SG-ER', name: T('東區', 'East Region', '東部地域'), pop: 6.9e5, lat: 1.35, lon: 103.95 },
  { id: 'SG-NR', name: T('北區', 'North Region', '北部地域'), pop: 5.8e5, lat: 1.43, lon: 103.80 },
  { id: 'SG-NER', name: T('東北區', 'North-East Region', '北東地域'), pop: 9.3e5, lat: 1.38, lon: 103.89 },
  { id: 'SG-WR', name: T('西區', 'West Region', '西部地域'), pop: 9.2e5, lat: 1.34, lon: 103.70 },
];
