// United States: who decides what. Neutral descriptions of real institutions; `status` is the factcheck grade
// (see ../factcheck-b.js). States and counties in the scenarios are composites and are never named.
import { inst, T } from '../shared-b.js';

export const US_FOCUS = 'USA';

/** How authority is arranged; shown in the briefing of every US scenario. */
export const US_COMMAND = T(
  '美國的公共衛生權力主要在各州。州與地方衛生部門有命令權；聯邦疾病管制與預防中心（CDC）提供專業、檢驗與經費，進駐調查通常要由州提出邀請。動物歸另外幾個機關：野生動物是州野生動物機關，圈養牲畜是州農業部門與州獸醫，跨州移動與輸出入是農業部動植物防疫檢疫署（APHIS）。血液、組織與醫療器材歸食品藥物管理局（FDA）。部落國家有自己的主權與自然資源部門，聯邦與州要以政府對政府的方式諮商。',
  'In the United States public health power sits mainly with the states. State and local health departments can issue orders; the federal Centers for Disease Control and Prevention (CDC) brings expertise, laboratories and funding, and normally sends a field team only when a state invites it. Animals belong to other agencies: wildlife to the state wildlife agency, farmed livestock to the state agriculture department and its State Veterinarian, interstate movement and trade to USDA\'s Animal and Plant Health Inspection Service (APHIS). Blood, tissue and medical devices are the Food and Drug Administration\'s (FDA). Tribal nations are sovereign, with their own natural resources departments, and are consulted government to government.',
  '米国では、公衆衛生の権限は主に州にあります。命令を出せるのは州と地方の保健当局で、連邦の疾病対策センター（CDC）は専門知識、検査、資金を提供し、現地調査は原則として州の要請を受けて行います。動物は別の機関の所管です。野生動物は州の野生生物当局、飼養家畜は州の農務当局と州獣医官、州をまたぐ移動と輸出入は農務省動植物検疫局（APHIS）。血液、組織、医療機器は食品医薬品局（FDA）です。部族国家は主権を持ち、独自の天然資源部門があります。連邦と州は、政府対政府の協議を行います。',
);

export const US_INSTITUTIONS = [
  inst('us.cdc', 'federal', ['疾病管制與預防中心（CDC）', 'Centers for Disease Control and Prevention (CDC)', '疾病対策センター（CDC）'],
    ['聯邦公共衛生機關：專業諮詢、參考實驗室、經費；應州邀請派出田野調查隊', 'Federal public health agency: advice, reference laboratories, funding; field teams go at a state\'s invitation', '連邦の公衆衛生機関。助言、基準検査、資金を担い、州の要請で現地調査班を派遣します'], 'secondary'),
  inst('us.state_health', 'state', ['州衛生部門與州流行病學家', 'State health department and State Epidemiologist', '州保健当局と州疫学官'],
    ['法定傳染病通報、調查與衛生命令的主管機關', 'Holds the authority for notifiable-disease reporting, investigation and health orders', '届出感染症の報告、調査、衛生命令の権限を持ちます'], 'secondary'),
  inst('us.local_health', 'local', ['郡市衛生部門', 'County and city health departments', '郡・市の保健当局'],
    ['第一線：個案訪視、接觸者追蹤、餐飲稽查；規模與經費差異極大', 'The front line: interviews, contact tracing, food inspection; size and budget vary enormously', '最前線です。聞き取り、接触者追跡、飲食店の監視を担い、規模と予算には大きな差があります'], 'secondary'),
  inst('us.state_wildlife', 'state', ['州野生動物機關', 'State wildlife agency', '州の野生生物当局'],
    ['管理野生鹿群與狩獵季；經費相當部分來自狩獵執照與相關稅收', 'Manages wild deer and hunting seasons; much of its budget comes from hunting licences and related excise funds', '野生のシカと猟期を管理します。予算の多くは狩猟免許料と関連税収です'], 'secondary'),
  inst('us.state_ag', 'state', ['州農業部門與州獸醫', 'State agriculture department and State Veterinarian', '州農務当局と州獣医官'],
    ['圈養牲畜（多數州含圈養鹿場）、畜牧展覽與動物移動管制', 'Farmed livestock (in most states including captive cervid farms), exhibitions and animal movement controls', '飼養家畜（多くの州では養鹿場を含む）、品評会、動物の移動規制を所管します'], 'secondary'),
  inst('us.aphis', 'federal', ['農業部動植物防疫檢疫署（APHIS）', 'USDA Animal and Plant Health Inspection Service (APHIS)', '農務省動植物検疫局（APHIS）'],
    ['圈養鹿科動物的慢性消耗病畜群認證計畫、跨州移動規定、輸出證明與撲殺補償', 'Runs the CWD Herd Certification Program for farmed cervids, interstate movement rules, export certification and indemnity', '飼養シカ類の慢性消耗病群認証制度、州間移動の規則、輸出証明、殺処分の補償を担います'], 'verified-extract'),
  inst('us.fda', 'federal', ['食品藥物管理局（FDA）', 'Food and Drug Administration (FDA)', '食品医薬品局（FDA）'],
    ['血液與組織捐贈者篩選、醫療器材再處理、膳食補充品', 'Donor eligibility for blood and tissue, reprocessing of medical devices, dietary supplements', '血液・組織の提供者の適格基準、医療機器の再処理、サプリメントを所管します'], 'secondary'),
  inst('us.fsis', 'federal', ['農業部食品安全檢驗署（FSIS）', 'USDA Food Safety and Inspection Service (FSIS)', '農務省食品安全検査局（FSIS）'],
    ['商業屠宰肉品的檢驗；獵人自用的野味加工多半不在其檢驗範圍內', 'Inspects commercially slaughtered meat; custom processing of a hunter\'s own game is largely outside inspection', '商業用食肉を検査します。狩猟者自身の獲物の委託加工は、ほぼ検査の対象外です'], 'unverified'),
  inst('us.tribal', 'tribal', ['部落國家與其自然資源部門', 'Tribal nations and their natural resources departments', '部族国家とその天然資源部門'],
    ['主權政府；條約保留的狩獵與採集權；自有的野生動物監測與衛生服務', 'Sovereign governments; treaty-reserved hunting and gathering rights; their own wildlife monitoring and health services', '主権を持つ政府です。条約で留保された狩猟・採集の権利、独自の野生生物監視と保健サービスがあります'], 'secondary'),
  inst('us.prion_center', 'national', ['全國普利昂病病理監測中心', 'National prion disease pathology surveillance centre', '全国プリオン病病理サーベイランスセンター'],
    ['接受各州送檢腦組織，做人類普利昂病的確診與分型', 'Receives brain tissue from every state to confirm and type human prion disease', '各州から脳組織を受け入れ、ヒトのプリオン病の確定と型別を行います'], 'secondary'),
  inst('us.ltach', 'facility', ['長期急性照護醫院與呼吸照護護理之家', 'Long-term acute-care hospitals and ventilator-capable nursing homes', '長期急性期病院と人工呼吸器対応の介護施設'],
    ['收治長期使用呼吸器與多重管路的病人；病人在急性醫院與機構之間反覆轉送', 'Care for patients on long-term ventilation with many devices, who move back and forth between hospitals and facilities', '長期の人工呼吸と多くの医療器具を要する患者を受け入れます。患者は急性期病院と施設の間を行き来します'], 'secondary'),
  inst('us.cms', 'federal', ['聯邦醫療保險與醫療補助服務中心（CMS）', 'Centers for Medicare & Medicaid Services (CMS)', 'メディケア・メディケイド・サービスセンター（CMS）'],
    ['透過給付條件與稽查，間接規範醫院與護理之家的感染管制', 'Shapes infection control in hospitals and nursing homes indirectly, through conditions of payment and inspection', '支払い条件と監査を通じて、病院と介護施設の感染対策に間接的に関与します'], 'unverified'),
  inst('us.fair_board', 'local', ['郡市集委員會', 'County fair board', '郡の農業祭実行委員会'],
    ['由志工組成，主辦年度市集與牲畜展；收入撐起一整年的場地', 'Volunteers who run the annual fair and livestock show; the takings keep the grounds open all year', 'ボランティアが年に一度の農業祭と家畜品評会を運営します。その収入が一年分の会場維持費になります'], 'unverified'),
  inst('us.nvsl', 'federal', ['國家獸醫服務實驗室', 'National Veterinary Services Laboratories', '国立獣医サービス研究所'],
    ['動物檢體的聯邦確認實驗室', 'The federal confirmatory laboratory for animal samples', '動物検体の連邦確認検査機関です'], 'unverified'),
  inst('us.state_env', 'state', ['州環境品質部門', 'State environmental quality agency', '州環境当局'],
    ['掩埋場許可、焚化與土壤；動物屍體能送到哪裡由它決定', 'Landfill permits, incineration and soil; decides where carcasses may go', '処分場の許可、焼却、土壌を所管し、動物の死体をどこへ運べるかを決めます'], 'unverified'),
];

/** Subnational units an engine may use for the US phase (a composite region; populations rounded, 2020s order of magnitude). */
export const US_UNITS = [
  { id: 'US-UMW', name: T('上中西部', 'Upper Midwest', '中西部北部'), pop: 2.2e7, lat: 44.5, lon: -90.0 },
  { id: 'US-GRL', name: T('五大湖區', 'Great Lakes', '五大湖地域'), pop: 3.4e7, lat: 41.5, lon: -84.5 },
  { id: 'US-PLN', name: T('大平原', 'Great Plains', 'グレートプレーンズ'), pop: 1.4e7, lat: 41.0, lon: -99.5 },
  { id: 'US-MTN', name: T('落磯山區', 'Mountain West', '山岳西部'), pop: 2.5e7, lat: 40.0, lon: -108.0 },
  { id: 'US-SOU', name: T('南方', 'South', '南部'), pop: 1.26e8, lat: 33.0, lon: -88.0 },
  { id: 'US-NEA', name: T('東北部', 'Northeast', '北東部'), pop: 5.7e7, lat: 42.0, lon: -74.5 },
  { id: 'US-PAC', name: T('太平洋沿岸', 'Pacific', '太平洋岸'), pop: 5.3e7, lat: 38.0, lon: -121.0 },
];
