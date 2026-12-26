// Korea — country index for the abroad pack (author A).
// Institutions are real and portrayed neutrally; every hospital, town, company and person in the scenarios is fictional.
import { L, COMMON_METERS } from '../shared-a.js';
import ward from './ward.js';
import suneung from './suneung.js';
import dmz from './dmz.js';
import LIGHT from './light.js';

export const COUNTRY = { cc: 'kr', iso3: 'KOR', name: L(['韓國', 'South Korea', '韓国']), home: 'KOR',
  note: L(['檢驗、追蹤、治療（3T）與資訊公開是核心；數位疫調的速度與隱私之間有持續的張力。', 'Testing, tracing and treatment (the 3T) with open information are the core, and there is a standing tension between the speed of digital investigation and privacy.', '検査・追跡・治療（3T）と情報公開が柱です。デジタルによる疫学調査の速さとプライバシーのあいだには、常に緊張があります。']) };

const D = (id, level, name, institution, role) => ({ id: `kr.${id}`, level, name: L(name), institution: L(institution), role: L(role) });
export const DESKS = [
  D('phc', 'local', ['保健所', 'Public health centre', '保健所'], ['市・郡・區保健所', 'City, county and district public health centres (bogeonso)', '市・郡・区の保健所'], ['篩檢站、自主隔離者管理與第一線疫調。', 'Screening stations, supervision of self-quarantine and first-line investigation.', '選別診療所、自宅隔離者の管理、第一線の疫学調査を担います。']),
  D('hosp', 'local', ['醫院', 'Hospitals', '病院'], ['醫療機構（感染管制室）', 'Medical institutions and their infection control offices', '医療機関（感染管理室）'], ['院內感染管制、收治與通報。', 'Infection control in hospital, admissions and notification.', '院内の感染管理、患者の受け入れ、届出を担います。']),
  D('eis', 'regional', ['流行病學調查官', 'Epidemiological investigation officer', '疫学調査官'], ['中央與市道流行病學調查官', 'Central and provincial epidemiological investigation officers', '中央および市・道の疫学調査官'], ['依傳染病預防法進行疫調，可請求位置、交易與影像資料。', 'Investigate under the infectious disease prevention law, with power to request location, transaction and camera data.', '感染症予防法に基づいて疫学調査を行い、位置情報、取引記録、映像の提供を求めることができます。']),
  D('sido', 'regional', ['市道／教育廳', 'Province or metropolitan city, and its education office', '市・道と教育庁'], ['特別市・廣域市・道；市道教育廳', 'Special and metropolitan cities and provinces; provincial offices of education', '特別市・広域市・道、市道教育庁'], ['地區災難安全對策本部、病床動員與學校。', 'Local disaster headquarters, mobilising beds, and schools.', '地域の災難安全対策本部、病床の動員、学校を担います。']),
  D('kdca', 'national', ['疾病管理廳', 'KDCA', '疾病管理庁'], ['疾病管理廳（KDCA）；中央防疫對策本部', 'Korea Disease Control and Prevention Agency (KDCA); Central Disease Control Headquarters', '疾病管理庁（KDCA）、中央防疫対策本部'], ['防疫的主管機關：檢驗、疫調、指引與對外通報。', 'The lead agency for disease control: testing, investigation, guidance and international reporting.', '防疫の主管機関として、検査、疫学調査、指針、国外への通報を担います。']),
  D('mohw', 'national', ['保健福祉部', 'Ministry of Health and Welfare', '保健福祉部'], ['保健福祉部；中央事故處理本部', 'Ministry of Health and Welfare; Central Disaster Management Headquarters', '保健福祉部、中央事故収拾本部'], ['醫療資源、醫院行政命令與損失補償。', 'Medical resources, orders to hospitals and compensation for losses.', '医療資源、病院への行政命令、損失補償を担います。']),
  D('cdsc', 'national', ['中央災難安全對策本部', 'Central Disaster and Safety Countermeasures Headquarters', '中央災難安全対策本部'], ['中央災難安全對策本部（國務總理或行政安全部長官主持）', 'Central Disaster and Safety Countermeasures Headquarters (chaired by the Prime Minister or the Minister of the Interior and Safety)', '中央災難安全対策本部（国務総理または行政安全部長官が本部長）'], ['危機警報升至「嚴重」時的跨部會指揮。', 'Cross-ministry command when the crisis alert reaches "serious".', '危機警報が「深刻」に上がったときの、部をまたぐ指揮を担います。']),
  D('moe', 'national', ['教育部', 'Ministry of Education', '教育部'], ['教育部；韓國教育課程評價院', 'Ministry of Education; Korea Institute for Curriculum and Evaluation', '教育部、韓国教育課程評価院'], ['學校與大學修學能力試驗。', 'Schools and the College Scholastic Ability Test.', '学校と、大学修学能力試験を担います。']),
  D('mafra', 'national', ['農林畜產食品部', 'Ministry of Agriculture, Food and Rural Affairs', '農林畜産食品部'], ['農林畜產食品部；農林畜產檢疫本部', 'Ministry of Agriculture, Food and Rural Affairs (MAFRA); Animal and Plant Quarantine Agency', '農林畜産食品部、農林畜産検疫本部'], ['家畜傳染病：撲殺、移動管制與養殖場防疫。', 'Livestock disease: culling, movement control and farm biosecurity.', '家畜の伝染病について、殺処分、移動制限、農場の防疫を担います。']),
  D('me', 'national', ['環境部', 'Ministry of Environment', '環境部'], ['環境部；國立野生動物疾病管理院', 'Ministry of Environment; National Institute of Wildlife Disease Control and Prevention', '環境部、国立野生動物疾病管理院'], ['野生動物疾病：野豬、圍籬與屍體搜索。', 'Wildlife disease: wild boar, fencing and carcass searches.', '野生動物の病気について、イノシシ、柵、死骸の捜索を担います。']),
  D('mnd', 'national', ['國防部', 'Ministry of National Defense', '国防部'], ['國防部；國軍醫務司令部', 'Ministry of National Defense; Armed Forces Medical Command', '国防部、国軍医務司令部'], ['民間人出入統制線以北的管理與軍隊的衛生。', 'Control of the area north of the Civilian Control Line, and the health of the forces.', '民間人統制線の北の管理と、軍の衛生を担います。']),
];

export const METERS = [
  { ...COMMON_METERS[0], name: L(['中央與地方的步調', 'Centre–local alignment', '中央と地方の足並み']) },
  { ...COMMON_METERS[1], name: L(['第一線負荷', 'Frontline load', '第一線の負荷']) },
  { ...COMMON_METERS[2], name: L(['對外資訊分享', 'Sharing with other countries', '国外との情報共有']) },
  { id: 'priv', init: 20, good: 'low', name: L(['隱私反彈', 'Privacy backlash', 'プライバシーへの反発']), note: L(['數位疫調越廣、公開越細，這個值越高。過高時，人們會躲避檢驗。', 'The wider the digital tracing and the finer the disclosure, the higher this goes. When it is too high people avoid testing.', 'デジタル追跡を広げ、公開を細かくするほど上がります。高くなりすぎると、人々は検査を避けるようになります。']) },
];

export const CALENDAR = [
  { id: 'suneung', name: L(['大學修學能力試驗', 'College Scholastic Ability Test', '大学修学能力試験']), month: 11 },
  { id: 'chuseok', name: L(['中秋', 'Chuseok', '秋夕']), month: 9 },
];

export const SCENARIOS = [ward, suneung, dmz];
export { ward, suneung, dmz, LIGHT };
export default { COUNTRY, DESKS, METERS, CALENDAR, SCENARIOS, LIGHT };
