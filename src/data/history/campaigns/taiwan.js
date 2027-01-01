// National-mode campaigns replayed on the Taiwan map (22 counties: TW-TPE, TW-NWT, ...).
// Player seat: the central epidemic command centre, with regional centres and county health bureaux below.
import { T, beat, opt, day, when } from './_dsl.js';

export const TW_SARS_2003 = {
  id: 'camp.tw.sars2003', pace: { secondsPerDay: 2.5 }, /* chapters four to seven days apart, each on its date: a slower day leaves room between them */ mode: 'national', nation: 'TWN', era: { year: 2003, label: T('和平醫院封院前後', 'Around the sealing of Heping Hospital', '和平病院封鎖の前後') },
  title: T('2003：那一年的三月到七月', '2003: From March to July That Year', '2003年：あの年の三月から七月'),
  subtitle: T('台灣 SARS 疫情', 'SARS in Taiwan', '台湾のSARS流行'),
  briefing: T(
    '三月，首例境外移入。四月，一家市立醫院的洗衣工發燒。等到有人把病房裡零星的發燒病例連起來看，院內已經有好幾條傳播鏈。\n\n四月二十四日，政府下令封院：上千名醫護、病人與家屬被留在院內，許多人毫無準備。那一天的畫面成為台灣公共衛生史上最沉重的一頁，而和平醫院的教訓後來寫進了每一本感染管制教材。\n\n你的工具很有限：沒有疫苗、沒有特效藥、檢驗量能剛起步、通報系統還在紙本與傳真之間。你有的是：發燒篩檢、隔離、接觸者追蹤、分艙分流，以及讓社會願意配合的能力。\n\n這場疫情最後造成數百例、七十餘人死亡，並催生了疾病管制體系的重建、傳染病防治法的修法、負壓隔離病房的建置與指揮中心制度。\n\n你要證明的不是能不能封住一家醫院，而是能不能在不犧牲院內那些人的前提下，阻斷傳播鏈。',
    'March: the first imported case. April: a laundry worker in a city hospital has a fever. By the time anyone connects the scattered fevers on the wards, several chains are running inside the building.\n\nOn 24 April the government seals the hospital. A thousand and more staff, patients and relatives are held inside, most of them unprepared. The images of that day became the heaviest page in Taiwan\'s public health history, and the lessons of Heping Hospital were written into every infection control curriculum afterwards.\n\nYour tools are few: no vaccine, no specific treatment, laboratory capacity only beginning, notification somewhere between paper and fax. What you have is fever screening, isolation, contact tracing, zoning of wards, and whatever willingness to cooperate you can earn.\n\nThe epidemic ends with several hundred cases and more than seventy deaths, and it produces a rebuilt disease control agency, an amended communicable disease act, negative-pressure isolation rooms and a standing command centre.\n\nWhat you must prove is not that a hospital can be sealed, but that the chains can be broken without sacrificing the people inside it.',
    '三月、最初の輸入例。四月、ある市立病院の洗濯担当者が発熱します。病棟に散らばる発熱患者を誰かが結び付けたときには、院内にいくつもの伝播鎖が走っていました。\n\n四月二十四日、政府は病院の封鎖を命じます。千人を超える職員、患者、家族が、ほとんど備えのないまま院内に留め置かれました。その日の光景は台湾の公衆衛生史で最も重い一頁となり、和平病院の教訓はのちにあらゆる感染管理の教材に書き込まれます。\n\n手段は限られています。ワクチンも特効薬もなく、検査能力は立ち上がったばかり、届出は紙とファクスの間にあります。あるのは発熱スクリーニング、隔離、接触者追跡、区画分離、そして社会の協力を得る力です。\n\n流行は数百例と七十人を超える死亡を残し、疾病対策機関の再建、感染症法の改正、陰圧隔離室の整備、指揮センター制度を生みました。\n\n証明すべきは、病院を封じられるかどうかではありません。院内の人々を犠牲にせずに伝播鎖を断てるかどうかです。'),
  pathogen: { ref: 'camp.sars2003', r0: 2.7, r0Range: [2.0, 3.5], latent: 3, incub: 5, infectious: 10, serial: 8.4, presym: 0.02, asymp: 0.05, hosp: 0.8, hospDays: 21, ifr: 0.11, ageSkew: 1, noso: 0.6, disp: 1.2,
    routes: { resp: 0.6, air: 0.12, contact: 0.26, fecal: 0.02, vector: 0, fluid: 0 },
    note: T('台灣的院內感染比例高於全球平均，是本役的核心參數。', 'The nosocomial share in Taiwan exceeded the global average, and that is the central parameter here.', '台湾の院内感染割合は世界平均を上回りました。これが本シナリオの中心的な変数です。'),
    sources: ['Twu SJ et al. Control measures for severe acute respiratory syndrome (SARS) in Taiwan. Emerg Infect Dis, 2003', 'WHO. Summary of probable SARS cases, 2003'] },
  origin: { country: 'TWN', node: 'TW-TPE', startDate: '2003-03-14', seedInf: 2, preDays: 25 },
  eraRules: {
    unavailable: ['vx.mrna', 'vx.vector', 'vax.campaign', 'tx.mab', 'dig.tracing', 'gov.pheic'],
    weakened: { 'dx.pcr': 0.35, 'gen.seq': 0.3, 'surv.upgrade': 0.4, 'hs.ppe': 0.4, 'hs.surge': 0.4 },
    travelScale: 0.85, infoSpeedDays: 0.5,
    special: { negativePressureBeds: { initial: 'very low', buildDays: 45 }, feverScreening: true,
      hospitalZoning: { available: true, note: T('分艙分流（分區、分流、專責病房）是本役最有效的單一措施。', 'Zoning, separated pathways and dedicated wards are the single most effective measure here.', '区画分離、動線の分離、専用病棟が本シナリオで最も有効な単一の措置です。') },
      sealHospital: { available: true, note: T('封院是一個選項，但若無事前準備（分艙、物資、照顧、資訊、退場條件），院內感染率會上升。', 'Sealing a hospital is available, but without preparation (zoning, supplies, care, information, exit criteria) the internal attack rate rises.', '病院の封鎖は選択できますが、事前の準備（区画、物資、ケア、情報、解除条件）がなければ院内の感染率は上昇します。') } },
  },
  victory: { primary: T('在 100 天內終止本土傳播，且醫護感染比例低於歷史值。', 'End local transmission within 100 days, with a lower proportion of infections among health workers than historically.', '100日以内に国内伝播を終息させ、医療従事者の感染割合を史実より低く抑えること。'),
    secondary: [T('沒有任何醫院需要整體封閉。', 'No hospital requires total closure.', '全体を封鎖せねばならない病院が一つもないこと。'),
      T('急診與醫療量能在疫情期間未中斷。', 'Emergency and routine care are not interrupted during the epidemic.', '救急と通常医療が流行期間中も途切れないこと。'),
      T('建立可持續的通報與指揮制度。', 'A sustainable notification and command system is established.', '持続可能な届出と指揮の体制が整うこと。')],
    fail: T('院內感染造成任一醫院全面關閉，或社區出現持續傳播鏈。', 'Nosocomial transmission closes any hospital entirely, or a sustained chain appears in the community.', '院内感染によりいずれかの病院が全面閉鎖となるか、地域で持続的な伝播鎖が生じること。') },
  historicalOutcome: { cases: T('346 例（經 PCR 或血清學複核）', '346 cases after PCR and serology review', '346例（PCRと血清検査による再検討後）'), deaths: T('73 例死亡，其中 37 例直接死於 SARS', '73 deaths, 37 of them directly due to SARS', '死亡73例、うち37例はSARSによる直接の死亡'),
    duration: T('2003 年 3 月至 7 月；7 月 5 日世界衛生組織將台灣自近期本土傳播地區名單除名', 'March to July 2003; on 5 July WHO removed Taiwan from the list of areas with local transmission', '2003年3月〜7月。7月5日にWHOが台湾を地域内伝播のある地域から除外'),
    uncertainty: T('和平醫院相關感染與死亡數在不同資料來源之間有差異（院內員工與其他留置者分開統計時尤其明顯）。', 'Figures for infections and deaths associated with Heping Hospital differ between sources, particularly when staff and other people held inside are counted separately.', '和平病院に関連する感染・死亡の数は資料により異なります。職員と院内に留め置かれた他の人を分けて数える場合はとくに差が出ます。'),
    sources: ['Twu SJ et al. Emerg Infect Dis 2003', '衛生福利部疾病管制署：SARS 疫情回顧與檢討報告'] },
  beats: [
    beat('b.first', day(1), T('第一例境外移入', 'The First Imported Case', '最初の輸入例'), T('一位商務旅客返國後發燒。此時國際上對這個病還沒有名字，也還沒有檢驗方法。', 'A business traveller returns with a fever. The disease has no name yet internationally and no test exists.', 'ビジネス渡航者が帰国後に発熱します。この時点で国際的にもこの病には名前がなく、検査法もありません。'), { choices: [
      opt('isolate', T('以最高規格隔離並回溯其接觸者', 'Isolate at the highest level and trace contacts backwards', '最高水準で隔離し、接触者を遡って追跡する'), { seedChains: -2, cost: 'medium' }),
      opt('observe', T('一般呼吸道感染處理', 'Manage as an ordinary respiratory infection', '通常の呼吸器感染として扱う'), { seedChains: +3 })] }),
    beat('b.laundry', day(33), T('洗衣房', 'The Laundry', '洗濯室'), T('一位醫院洗衣工發燒，三度就醫才住院。院內其他發燒的病人與員工，分散在不同科別、不同樓層，沒有人把它們連起來。', 'A hospital laundry worker has a fever and is admitted on the third attendance. Other febrile patients and staff are scattered across departments and floors, and nobody connects them.', '病院の洗濯担当者が発熱し、三度目の受診でようやく入院します。院内のほかの発熱患者や職員は診療科も階も異なり、誰もそれらを結び付けません。'), { choices: [
      opt('surveil', T('建立院內發燒監測與每日跨科彙整', 'Set up in-hospital fever surveillance with a daily cross-department review', '院内の発熱監視と、診療科を横断する毎日の集計を始める'), { detectionDelay: -7, nosocomial: -0.3 }),
      opt('wait', T('等各科自行通報', 'Wait for departments to report', '各科からの報告を待つ'), { detectionDelay: +6, nosocomial: +0.4 })] }),
    beat('b.seal', day(41), T('封院', 'Sealing the Hospital', '病院の封鎖'), T('院內已有多條傳播鏈。有人主張立即全院封閉，有人主張分艙分流、分批撤離。\n\n歷史上選擇了前者，而院內的人沒有被事前告知，也沒有防護與分區。',
      'Several chains are running inside. Some argue for sealing the whole hospital at once; others for zoning and phased evacuation.\n\nHistory chose the former, and the people inside were neither forewarned nor given protection or separation.',
      '院内では複数の伝播鎖が走っています。直ちに全館を封鎖すべきだという意見と、区画を分けて段階的に搬出すべきだという意見が対立します。\n\n史実では前者が選ばれ、院内の人々には事前の通知も、防護も区画もありませんでした。'), { choices: [
      opt('zone', T('分艙分流：區分紅黃綠區、撤離未暴露者、調入防護與物資', 'Zone it: red, amber and green areas, move out the unexposed, bring in protection and supplies', '区画分離を行う。赤・黄・緑に分け、未曝露者を外へ移し、防護具と物資を入れる'), { internalAttackRate: -0.5, trust: +2, timeNeeded: +2 }),
      opt('seal', T('立即全院封閉', 'Seal the whole hospital at once', '直ちに全館を封鎖する'), { communitySpread: -0.3, internalAttackRate: +0.6, trust: -4 }),
      opt('nothing', T('不處置，等疫調結果', 'Do nothing and wait for the investigation', '何もせず、調査結果を待つ'), { communitySpread: +0.5 })] }),
    beat('b.other', day(58), T('其他醫院', 'The Other Hospitals', 'ほかの病院'), T('院內感染不只發生在一家醫院。幾家醫學中心陸續出現群聚，而醫護已經開始害怕上班。', 'Nosocomial transmission is not confined to one hospital. Clusters appear in several medical centres, and staff are beginning to be afraid to come to work.', '院内感染は一つの病院にとどまりません。いくつかの医学センターで集団発生が続き、職員は出勤を恐れ始めます。'), { choices: [
      opt('system', T('全國統一的發燒分流、專責醫院與轉診網絡', 'A national system of fever triage, designated hospitals and a referral network', '全国で統一した発熱トリアージ、指定病院、搬送ネットワークを整える'), { nosocomial: -0.5, capacity: +2 }),
      opt('each', T('由各醫院自行處理', 'Leave each hospital to manage', '各病院の対応に委ねる'), { nosocomial: +0.3 })] }),
    beat('b.fever', day(45), T('量體溫的國家', 'A Country Taking Its Temperature', '体温を測る国'), T('機場、學校、公司行號、捷運站全面量測體溫。這對 SARS 有用，因為病人在發燒後才最具傳染力。\n\n但它也製造大量偽陽性與社會壓力。', 'Temperatures are taken at airports, schools, offices and stations. Against SARS it helps, because patients are most infectious after fever begins.\n\nIt also produces many false positives and much social pressure.', '空港、学校、職場、駅で体温が測られます。SARSには有効です。患者の感染性が高まるのは発熱後だからです。\n\n同時に多数の偽陽性と社会的な圧力も生みます。'), { choices: [
      opt('targeted', T('在醫療院所與高風險場域重點實施，並配套就醫指引', 'Concentrate it in health facilities and high-risk settings, with clear advice on where to go', '医療機関と高リスクの場に重点を置き、受診先の案内を併せて示す'), { detection: +2, socialCost: -1 }),
      opt('everywhere', T('全面實施', 'Everywhere', '全面的に実施する'), { detection: +2, socialCost: +3 })] }),
    beat('b.stigma', day(52), T('不敢回家的人', 'Those Who Dare Not Go Home', '家に帰れない人'), T('醫護人員的家屬被鄰里排擠，有人被房東趕走，有人的孩子被要求不要去上學。\n\n汙名會讓人隱瞞職業與接觸史——這是疫調最怕的事。', 'Health workers\' families are shunned, some are evicted, some children are told to stay away from school.\n\nStigma makes people conceal their work and their contacts, which is what field investigation fears most.', '医療従事者の家族が地域で疎まれ、住まいを追われる人や、学校に来ないよう求められる子どもも出ます。\n\n偏見は職業や接触歴を隠させます。疫学調査が最も恐れる事態です。'), { choices: [
      opt('stand', T('公開支持醫護與其家屬，提供住宿與法律協助', 'Stand publicly with health workers and their families, with accommodation and legal help', '医療従事者とその家族を公に支え、宿泊と法的支援を提供する'), { trust: +3, disclosure: +2 }),
      opt('ignore', T('視為社會問題不予處理', 'Treat it as a social matter and leave it', '社会の問題として扱わない'), { disclosure: -3 })] }),
    beat('b.command', day(48), T('指揮中心', 'The Command Centre', '指揮センター'), T('疫情指揮權分散在中央與地方、衛生與醫療之間。有人提議成立統一的指揮中心，權責集中、每日對外說明。', 'Authority is divided between central and local, between public health and hospitals. Somebody proposes a single command centre, with concentrated authority and a daily briefing.', '指揮の権限は中央と地方、公衆衛生と医療の間に分散しています。権限を集約し、毎日説明を行う統一的な指揮センターの設置が提案されます。'), { choices: [
      opt('establish', T('成立指揮中心並明定權責與退場機制', 'Establish it, with authority, responsibility and an exit mechanism defined', '指揮センターを設け、権限・責任・解散の仕組みを明定する'), { coordination: +4, futureReadiness: +3 }),
      opt('keep', T('維持現行分工', 'Keep the present division', '現行の分担を維持する'), { coordination: -2 })] }),
    beat('b.after', day(120), T('之後要留下什麼', 'What to Keep Afterwards', '何を残すか'), T('疫情結束。負壓病房、防護裝備儲備、感染管制人力、法規修訂、指揮中心、通報資訊系統——每一項都要錢，而此刻沒有人想再談 SARS。', 'The epidemic ends. Negative-pressure rooms, stockpiles, infection control staff, amended law, the command centre, an electronic notification system: each costs money, and nobody wants to talk about SARS any more.', '流行が終わります。陰圧室、防護具の備蓄、感染管理の人員、法改正、指揮センター、電子届出システム。どれにも費用がかかり、もう誰もSARSの話をしたがりません。'), { choices: [
      opt('invest', T('趁記憶猶新完成制度與硬體投資', 'Complete the institutional and physical investment while the memory is fresh', '記憶の新しいうちに制度と設備への投資を終える'), { futureReadiness: +5, cost: 'high' }),
      opt('defer', T('延後處理', 'Defer it', '先送りにする'), { futureReadiness: -4 })] }),
  ],
};

export const TW_EV71_1998 = {
  id: 'camp.tw.ev71.1998', mode: 'national', nation: 'TWN', era: { year: 1998, label: T('監視系統誕生之前', 'Before the surveillance system existed', '監視システムが生まれる前') },
  title: T('1998：看不見的流行', '1998: The Epidemic You Cannot See', '1998年：見えない流行'),
  subtitle: T('腸病毒 71 型', 'Enterovirus 71', 'エンテロウイルス71型'),
  briefing: T(
    '這一役的敵人不是高致死率，而是看不見。\n\n手足口病每年夏天都有，絕大多數孩子幾天就好。但這一年的病毒不同：少數孩子在發燒後兩三天內出現腦幹腦炎與神經性肺水腫，幾小時內死亡。\n\n你面對的第一個問題是：你根本不知道有多少病人。腸病毒不是法定傳染病，沒有通報系統；輕症去的是巷口診所，重症分散在各地的加護病房。\n\n所以這一役的核心不是封鎖，而是「建立看得見的能力」：定點醫師監視網、重症通報與病例定義、實驗室分型、兒科重症轉診網絡，以及讓每一位家長都記得的五項重症前兆。\n\n降低死亡靠的是把孩子早幾個小時送到有兒科加護病房的醫院。停課能減少新感染，但救不了已經發病的孩子。兩件事都要做，而且不能互相取代。',
    'Here the enemy is not lethality but invisibility.\n\nHand-foot-and-mouth disease comes every summer and nearly every child recovers in days. This year\'s virus is different: a few children develop brainstem encephalitis and neurogenic pulmonary oedema two or three days into the fever, and die within hours.\n\nYour first problem is that you do not know how many patients there are. Enterovirus is not notifiable and there is no reporting system; mild cases go to the clinic on the corner and severe ones are scattered across intensive care units.\n\nSo the core of this campaign is not closure but building the ability to see: a sentinel physician network, notification with a case definition, laboratory typing, a paediatric critical care referral network, and five warning signs that every parent can recite.\n\nDeaths fall when a child reaches a paediatric intensive care unit a few hours earlier. Closing schools reduces new infections and cannot help a child already ill. Both are needed; neither substitutes for the other.',
    'この戦いの敵は、致死率の高さではなく、見えないことです。\n\n手足口病は毎年夏にあり、ほとんどの子は数日で治ります。しかしこの年のウイルスは違いました。一部の子が発熱から二、三日で脳幹脳炎と神経原性肺水腫をきたし、数時間のうちに亡くなります。\n\n最初の問題は、患者が何人いるのか分からないことです。エンテロウイルスは届出対象ではなく、報告の仕組みもありません。軽症は街角の診療所へ行き、重症は各地の集中治療室に散らばっています。\n\nしたがって本シナリオの核心は封鎖ではなく、「見える力」を作ることです。定点医師の監視網、症例定義を伴う届出、検査室の型別、小児重症の搬送網、そして保護者の誰もが言える五つの警告徴候。\n\n死亡を減らすのは、子どもを数時間早く小児集中治療室へ届けることです。休校は新たな感染を減らしますが、すでに発病した子は救えません。両方が必要で、互いの代わりにはなりません。'),
  pathogen: {
    name: T('腸病毒 71 型', 'Enterovirus 71', 'エンテロウイルス71型'),
    r0: 4.5, r0Range: [3, 7], latent: 2, incub: 4, infectious: 10, serial: 5, presym: 0.2, asymp: 0.6,
    hosp: 0.004, hospDays: 9, ifr: 0.0002, severeCfr: 0.19, ageSkew: -2,
    routes: { resp: 0.3, air: 0, contact: 0.45, fecal: 0.25, vector: 0, fluid: 0 },
    season: { amp: 0.6, mode: 'summer' }, waning: 0, noso: 0.1, disp: 0.4,
    note: T('風險極度集中於五歲以下幼兒；重症以腦幹腦炎合併肺水腫為主，病程以小時計。', 'Risk is concentrated in children under five; severe disease is brainstem encephalitis with pulmonary oedema, and its course is measured in hours.', 'リスクは五歳未満に極度に集中します。重症型は脳幹脳炎に肺水腫を伴い、経過は時間単位で進みます。'),
    sources: ['Ho M et al. N Engl J Med, 1999', 'Lin TY et al. Emerg Infect Dis 2003'],
  },
  origin: { country: 'TWN', node: 'TW-TNN', startDate: '1998-03-15', seedInf: 200, preDays: 30 },
  eraRules: {
    unavailable: ['vx.mrna', 'vx.vector', 'dig.tracing', 'gen.seq', 'tx.antiviral', 'tx.mab', 'vax.campaign', 'ops.forecast'],
    weakened: { 'surv.upgrade': 0.3, 'dx.pcr': 0.2, 'hs.surge': 0.4 },
    travelScale: 0.6, infoSpeedDays: 1,
    special: { surveillanceFromZero: { note: T('本役開局時沒有通報系統：第一個決策是要不要建立它。', 'The campaign begins with no notification system; the first decision is whether to build one.', '本シナリオは届出の仕組みがない状態から始まります。最初の判断は、それを作るかどうかです。') },
      picuNetwork: { beds: 'scarce', transferTimeHours: 'variable' },
      parentEducation: { effect: 'reduces care delay', weight: 2.0 } },
  },
  victory: { primary: T('重症致死率低於歷史值，且重症個案的送醫延遲中位數縮短。', 'A lower case fatality among severe cases than historically, with a shorter median delay to definitive care.', '重症例の致死率を史実より下げ、確定的医療までの遅れの中央値を短縮すること。'),
    secondary: [T('定點醫師監視網在高峰前兩週辨識出上升趨勢。', 'The sentinel network identifies the rise two weeks before the peak.', '定点監視網がピークの二週間前に上昇を把握すること。'),
      T('建立重症通報、病例定義與轉診網絡並延續至次年。', 'Notification, a case definition and a referral network are established and survive into the next year.', '届出、症例定義、搬送網を整え、翌年まで維持すること。')],
    fail: T('年度死亡高於歷史值，或疫情結束後監視系統被撤除。', 'Annual deaths exceed the historical value, or the surveillance system is dismantled once the epidemic ends.', '年間死亡が史実を上回るか、流行終息後に監視システムが解体されること。') },
  historicalOutcome: { cases: T('定點醫師通報手足口病／疱疹性咽峽炎約 129,106 例（實際感染數遠高於此）', 'About 129,106 cases of hand-foot-and-mouth disease or herpangina reported by sentinel physicians, with true infections far higher', '定点医師から手足口病・ヘルパンギーナ約129,106例の報告（実際の感染はそれをはるかに上回る）'),
    deaths: T('重症 405 例，死亡 78 例', '405 severe cases and 78 deaths', '重症405例、死亡78例'),
    duration: T('1998 年春夏第一波，秋季第二波', 'A first wave in spring and summer 1998 and a second in autumn', '1998年の春夏に第一波、秋に第二波'),
    uncertainty: T('通報為定點醫師抽樣，涵蓋率與實際發生數之間的倍數為估計值。', 'The reports are a sentinel sample, and the multiplier between coverage and true incidence is an estimate.', '報告は定点医師による標本であり、カバー率と実際の発生数の倍率は推定値です。'),
    sources: ['Ho M et al. N Engl J Med 1999', '衛生福利部疾病管制署：腸病毒監視資料'] },
  beats: [
    beat('b.call', day(20), T('南部的那通電話', 'The Telephone Call from the South', '南部からの電話'), T('一位兒科醫師說他這個月送走三個孩子。沒有通報系統，你唯一知道的，就是他願意告訴你的。', 'A paediatrician says he has lost three children this month. With no notification system, you know only what he chooses to tell you.', 'ある小児科医が、今月三人の子を見送ったと言います。届出の仕組みがない以上、分かるのは彼が話してくれたことだけです。'), { choices: [
      opt('build', T('立刻建立重症通報與病例定義', 'Build notification and a case definition at once', '直ちに重症の届出と症例定義を整える'), { visibility: +3, speed: +2 }),
      opt('survey', T('先做小範圍調查', 'Do a small survey first', 'まず小規模な調査を行う'), { visibility: +1, delay: +14 })] }),
    beat('b.define', day(28), T('什麼叫重症', 'What Counts as Severe', '何をもって重症とするか'), T('以臨床症候群定義，還是等病毒分離？前者快而寬，後者準而慢。孩子等不起。', 'Define it by the clinical syndrome, or wait for virus isolation? The first is fast and wide, the second accurate and slow. Children cannot wait.', '臨床症候群で定義するか、ウイルス分離を待つか。前者は速く広く、後者は正確で遅い。子どもは待てません。'), { choices: [
      opt('syndrome', T('症候群定義，實驗室結果事後補分類', 'Syndromic definition, with laboratory results reclassifying later', '症候群で定義し、検査結果でのちに分類し直す'), { detection: +3, falsePositives: +2 }),
      opt('lab', T('必須有實驗室證據', 'Require laboratory evidence', '検査所見を必須とする'), { detection: -3 })] }),
    beat('b.sentinel', day(38), T('定點醫師', 'The Sentinel Physicians', '定点医師'), T('要看見輕症的規模，需要全島的基層診所每週回報。這要靠說服，不能靠命令。', 'To see the scale of mild illness you need clinics across the island reporting weekly. That is won by persuasion, not by order.', '軽症の規模を見るには、全島の診療所から毎週報告を得る必要があります。それは命令ではなく説得で得られるものです。'), { choices: [
      opt('network', T('建立定點醫師監視網並回饋資料給醫師', 'Build the sentinel network and feed the data back to the doctors', '定点監視網を作り、データを医師へ還元する'), { earlyWarningDays: +14, participation: +3 }),
      opt('hospital', T('只用醫院通報', 'Rely on hospital reports only', '病院からの報告のみに頼る'), { earlyWarningDays: 0 })] }),
    beat('b.picu', day(50), T('最近的加護病房在五十公里外', 'The Nearest Intensive Care Is Fifty Kilometres Away', '最寄りの集中治療室は五十キロ先'), T('重症孩子需要兒科加護病房，而這類病床集中在少數醫學中心。轉診要時間，而病程以小時計。', 'A severely ill child needs paediatric intensive care, and those beds sit in a few medical centres. Transfer takes time, and the illness moves in hours.', '重症の子には小児集中治療室が必要ですが、その病床は少数の医学センターに集中しています。搬送には時間がかかり、病状は時間単位で進みます。'), { choices: [
      opt('network', T('建立全國轉診名單、專線與救護協調', 'Build a national referral list, a hotline and ambulance coordination', '全国の受入名簿、専用回線、救急搬送の調整を整える'), { careDelayHours: -8, severeCfr: -0.25 }),
      opt('local', T('請地區醫院自行處理', 'Ask district hospitals to manage locally', '地域病院に自力での対応を求める'), { severeCfr: +0.2 })] }),
    beat('b.parents', day(60), T('五個字', 'Five Signs', '五つの徴候'), T('要讓家長在半夜帶孩子出門，必須給他們可以辨認的徵兆：嗜睡、肌躍型抽搐、持續嘔吐、呼吸急促、心跳過快。', 'To get a parent out of the house at midnight you must give them signs they can recognise: drowsiness, myoclonic jerks, persistent vomiting, fast breathing, a racing heart.', '真夜中に保護者が子を連れて家を出るためには、見分けられる徴候が要ります。傾眠、筋間代性けいれん、持続する嘔吐、呼吸促迫、頻脈。'), { choices: [
      opt('actionable', T('全國衛教五項警訊與就醫路徑', 'Teach the five warning signs and where to go, nationwide', '五つの警告徴候と受診先を全国に周知する'), { careDelayHours: -10, panic: +1 }),
      opt('general', T('呼籲注意衛生', 'Urge general hygiene', '衛生に注意するよう呼びかける'), { careDelayHours: 0 })] }),
    beat('b.school', day(80), T('停課', 'Closing the Nurseries', '休園'), T('家長要求停課，業者反對。停課能減少新感染，但無法救已經發病的孩子，而且會讓無人照顧的孩子被送到別處。', 'Parents demand closure and operators object. Closing reduces new infections, cannot help a child already ill, and sends unminded children somewhere else.', '保護者は休園を求め、事業者は反対します。休園は新たな感染を減らしますが、すでに発病した子は救えず、見てもらえない子どもを別の場所へ押しやります。'), { choices: [
      opt('class', T('以班級為單位、設定門檻與天數，並提供替代照顧', 'Close by class on a stated threshold, with alternative care arranged', '学級単位で基準と日数を定め、代替保育も用意する'), { transmission: -0.15, equity: +1 }),
      opt('all', T('全面停課', 'Close everything', '全面休園'), { transmission: -0.2, equity: -3 })] }),
    beat('b.autumn', day(195), T('秋季第二波', 'The Second Wave in Autumn', '秋の第二波'), T('第二波規模較小。這一次監視網提前兩週看見它上升——但只有在你當初把網建起來的情況下。', 'The second wave is smaller. This time the network sees the rise two weeks ahead, if you built it.', '第二波は小規模です。今度は監視網が二週間前に立ち上がりを捉えます。最初に網を作っていればの話ですが。'), { choices: [
      opt('preposition', T('提前調度加護量能與衛教', 'Preposition critical care capacity and public advice', '集中治療の体制と啓発を前倒しで配置する'), { severeCfr: -0.2 }),
      opt('react', T('等病例上升再動', 'Wait until cases rise', '患者が増えてから動く'), { severeCfr: +0.1 })] }),
    beat('b.keep', day(300), T('明年還要嗎', 'Keep It for Next Year?', '来年も続けるか'), T('疫情結束，預算會議上有人問：這套監視系統明年還要維持嗎？', 'The epidemic is over, and at the budget meeting somebody asks whether the surveillance system is still needed next year.', '流行が終わり、予算会議で問われます。この監視システムは来年も必要でしょうか。'), { choices: [
      opt('institutionalise', T('納入法定通報與例行監視', 'Make it notifiable and the surveillance routine', '法定届出に加え、監視を定例化する'), { futureReadiness: +5 }),
      opt('stop', T('疫情結束就收起來', 'Stand it down now the epidemic is over', '流行が終わったので畳む'), { futureReadiness: -4 })] }),
  ],
};

export const TW_H1N1_2009 = {
  id: 'camp.tw.h1n1.2009', mode: 'national', nation: 'TWN', era: { year: 2009, label: T('SARS 之後的第一次大考', 'The first real test after SARS', 'SARS後、最初の本試験') },
  title: T('2009：信任的曲線', '2009: The Curve of Trust', '2009年：信頼の曲線'),
  subtitle: T('台灣新型流感 A(H1N1) 應變', 'Taiwan\'s response to pandemic influenza A(H1N1)', '台湾における新型インフルエンザA(H1N1)対応'),
  briefing: T(
    'SARS 之後，台灣建立了指揮中心、通報系統、負壓病房與藥品儲備。這一次，制度是準備好的。\n\n病毒相對溫和，但年齡分布與季節流感不同：重症落在孕婦、肥胖者、慢性病患者與年輕人身上。邊境檢疫能買到的是幾週，而那幾週要拿來擴充醫療量能、配送抗病毒藥物、準備疫苗。\n\n十一月一日全國接種開始，使用國產不含佐劑疫苗與進口含佐劑疫苗。然後，電視播出一則接種後死亡的新聞，預約開始取消，有縣市宣布暫停某批疫苗，有醫師公開表示不建議施打。\n\n這一役真正的勝負不在病毒，在於你能不能在疫苗打出第一劑之前，就把不良事件監測、調查流程與分母說明準備好。\n\n因為一旦第一則新聞出現，你就只剩下解釋的機會，沒有準備的機會了。',
    'After SARS, Taiwan built a command centre, a notification system, negative-pressure rooms and stockpiles. This time the institutions are ready.\n\nThe virus is comparatively mild, but its age pattern differs from seasonal influenza: severe disease falls on pregnant women, people with obesity or chronic disease, and the young. Border measures buy weeks, and those weeks must go into hospital capacity, antiviral distribution and vaccine.\n\nOn 1 November the national campaign begins, with a domestic unadjuvanted vaccine and an imported adjuvanted one. Then television carries a death after vaccination, appointments are cancelled, a county suspends a batch, and a doctor says publicly that he does not recommend it.\n\nWhat decides this campaign is not the virus. It is whether, before the first dose is given, you have adverse event surveillance, an investigation process and an explanation of denominators ready.\n\nBecause once the first news item appears, you have only the chance to explain. The chance to prepare is gone.',
    'SARSののち、台湾は指揮センター、届出システム、陰圧室、医薬品の備蓄を整えました。今度は制度の側が準備できています。\n\nウイルスは比較的穏やかですが、年齢分布は季節性と異なります。重症は妊婦、肥満のある人、基礎疾患のある人、そして若年層に生じます。水際で稼げるのは数週間であり、その時間を医療体制の拡充、抗ウイルス薬の配送、ワクチンの準備に充てねばなりません。\n\n十一月一日、国産のアジュバントなしワクチンと輸入のアジュバント添加ワクチンで全国接種が始まります。そこへ接種後の死亡がテレビで報じられ、予約が取り消され、ある県が特定ロットの使用停止を宣言し、接種を勧めないと公言する医師も現れます。\n\nこの戦いの帰趨を決めるのはウイルスではありません。最初の一回目が打たれる前に、有害事象の監視、調査の手順、分母の説明を用意できているかどうかです。\n\n最初の報道が出たあとに残るのは説明の機会だけで、準備の機会はもうありません。'),
  pathogen: { ref: 'camp.h1n12009', r0: 1.45, r0Range: [1.2, 1.8], latent: 1, incub: 2, infectious: 5, serial: 2.5, presym: 0.3, asymp: 0.3, hosp: 0.005, hospDays: 6, ifr: 0.0002, ageSkew: -0.2, disp: 0.4,
    routes: { resp: 0.85, air: 0.07, contact: 0.08, fecal: 0, vector: 0, fluid: 0 },
    sources: ['Dawood FS et al. Lancet Infect Dis 2012', '衛生福利部疾病管制署：2009 年 H1N1 疫情統計'] },
  origin: { country: 'TWN', node: 'TW-TPE', startDate: '2009-05-20', seedInf: 3, preDays: 10, note: T('首例為境外移入。', 'The first case was imported.', '初発例は輸入例でした。') },
  eraRules: {
    unavailable: ['vx.mrna', 'tx.mab', 'dig.tracing'],
    weakened: { 'vx.surge': 0.5, 'mfg.scale2': 0.5 },
    travelScale: 1.0, infoSpeedDays: 0.3,
    special: { domesticVaccineProduction: { available: true, firstDoseDay: 165 },
      aefiMedia: { weight: 2.5 }, schoolRule325: { available: true, note: T('班級層級停課規則（同班三日內兩例即停課五日）。', 'A class-level closure rule: two cases in one class within three days closes it for five.', '学級単位の休業基準（同一学級で3日以内に2例出れば5日間休業）。') } },
  },
  victory: { primary: T('重症與死亡低於歷史值，且疫苗信心指標未下降。', 'Fewer severe cases and deaths than historically, with no fall in vaccine confidence.', '重症と死亡を史実より抑え、ワクチンへの信頼度を下げないこと。'),
    secondary: [T('高風險族群（孕婦、慢性病、醫護）接種率達標。', 'Reach the coverage target in the high-risk groups: pregnant women, the chronically ill, health workers.', '高リスク群（妊婦、基礎疾患、医療従事者）の接種率目標を達成すること。'),
      T('不良事件監測在第一劑之前上線。', 'Adverse event surveillance is running before the first dose.', '有害事象監視を初回接種の前に稼働させること。')],
    fail: T('接種率停滯且疫苗信心崩跌，影響日後例行接種。', 'Coverage stalls and confidence collapses, harming routine immunisation afterwards.', '接種率が停滞して信頼が崩れ、その後の定期接種に影響すること。') },
  historicalOutcome: { cases: T('廣泛社區流行；實驗室確診僅為一小部分', 'Widespread community transmission, with laboratory confirmation covering only a fraction', '地域で広く流行。検査確定はその一部にとどまる'),
    deaths: T('至 2010 年 8 月底通報重症 983 例、死亡 50 例；2009–10 流感季另記 44 例死亡（統計口徑不同）', 'By the end of August 2010, 983 severe cases and 50 deaths were reported; 44 deaths were recorded for the 2009–10 season on another basis', '2010年8月末までに重症983例・死亡50例。2009〜10シーズンでは別集計で44例の死亡'),
    duration: T('2009 年 5 月至 2010 年', 'May 2009 to 2010', '2009年5月〜2010年'),
    uncertainty: T('不同統計口徑（流感季 vs. 大流行期間、重症通報 vs. 死亡登記）造成數字差異。', 'Figures differ according to definition: influenza season versus pandemic period, severe case notification versus death registration.', '集計の定義（シーズン対大流行期間、重症届出対死亡登録）により数字が異なります。'),
    sources: ['衛生福利部疾病管制署：2009 年 H1N1 新型流感防治檢討報告', 'Hsueh PR et al. Pandemic (H1N1) 2009 vaccination and class suspensions after outbreaks, Taipei City, Taiwan. Emerg Infect Dis, 2010'] },
  beats: [
    beat('b.border', day(1), T('機場', 'The Airport', '空港'), T('紅外線測溫、健康聲明卡、班機接觸者追蹤。這些能買到幾週，問題是那幾週要拿來做什麼。', 'Thermal cameras, declaration cards, tracing on flights. These buy weeks; the question is what the weeks are spent on.', 'サーモグラフィー、健康申告書、便内の接触者追跡。これらは数週間を買いますが、問題はその時間の使い道です。'), { choices: [
      opt('capacity', T('把人力與預算轉向國內醫療整備與藥品配送', 'Shift staff and budget to domestic capacity and antiviral distribution', '人員と予算を国内の医療体制整備と薬剤の配送へ振り向ける'), { preparedness: +3 }),
      opt('border', T('加強邊境檢疫規模', 'Expand border screening', '水際対策の規模を拡大する'), { delayDays: +5, preparedness: -1 })] }),
    beat('b.school', day(104), T('325', '325', '325'), T('校園群聚出現。要訂一條簡單到學校自己能判斷的停課規則，並寫明何時解除。', 'School clusters appear. A rule must be simple enough for schools to apply, and must say when it ends.', '学校での集団発生が起きます。学校が自ら判断できるほど単純で、解除の時期も明記した基準が要ります。'), { choices: [
      opt('rule', T('公布明確規則與配套', 'Publish an explicit rule, with support arrangements', '明確な基準と支援策を公表する'), { confusion: -3, transmission: -0.12 }),
      opt('discretion', T('由各校決定', 'Leave it to each school', '各校の判断に委ねる'), { confusion: +3 })] }),
    beat('b.tamiflu', day(90), T('克流感要不要放寬', 'Whether to Widen Access to Antivirals', '抗ウイルス薬を広げるか'), T('放寬，庫存撐不到高峰；收緊，高風險族群錯過治療時機。', 'Widen access and the stockpile will not last to the peak; restrict it and the high-risk miss their window.', '広げれば備蓄はピークまで持たず、絞れば高リスク群が治療の機会を逃します。'), { choices: [
      opt('risk', T('以風險分層並公告條件', 'Stratify by risk, with the criteria published', 'リスクで層別し、条件を公表する'), { stockpileLife: +2, deaths: -0.1 }),
      opt('wide', T('全面放寬', 'Open access', '全面的に広げる'), { stockpileLife: -3 })] }),
    beat('b.aefisystem', day(151), T('第一劑之前', 'Before the First Dose', '最初の一回目の前に'), T('距離開打還有兩週。你可以先把不良事件通報、調查流程、專家審議與對外說明的分母準備好；也可以先衝接種站的數量。', 'Two weeks before the campaign. You can set up adverse event reporting, the investigation process, the expert review and the denominators for public explanation, or you can open more clinics.', '接種開始まで二週間。有害事象の報告、調査の手順、専門家の審議、説明用の分母を先に整えることもできますし、会場の数を増やすこともできます。'), { choices: [
      opt('system', T('先建監測與說明架構', 'Build the monitoring and the explanation first', 'まず監視と説明の枠組みを作る'), { confidenceBuffer: +4 }),
      opt('sites', T('先衝接種站數量', 'Open more clinics first', 'まず会場の数を増やす'), { earlyUptake: +2, confidenceBuffer: -3 })] }),
    beat('b.news', day(205), T('那一則新聞', 'That News Item', 'あの報道'), T('一位接種者在接種後死亡。調查需要時間，而社會需要今天的答案。', 'Someone dies after vaccination. The inquiry takes time; the public wants an answer today.', '接種後に亡くなった人が出ます。調査には時間がかかり、社会は今日の答えを求めます。'), { choices: [
      opt('open', T('當日說明調查步驟、時程與背景發生率，並持續公布通報數與分母', 'Explain the steps, the timetable and the background rate the same day, and keep publishing reports with denominators', '当日のうちに調査の手順、時期、背景発生率を説明し、報告件数と分母を公表し続ける'), { confidence: +2, uptake: +1 }),
      opt('wait', T('等結果出來再說', 'Say nothing until the result', '結果が出るまで何も言わない'), { confidence: -3, rumor: +3 })] }),
    beat('b.suspend', day(210), T('地方宣布暫停', 'A County Suspends a Batch', '地方がロットの使用停止を宣言'), T('某縣市首長宣布暫停使用某一批疫苗。中央若跟進，等於承認有問題；若不跟進，民眾會看到兩套說法。', 'A county head suspends a batch. If the centre follows, it concedes there is a problem; if it does not, the public sees two different official positions.', 'ある県の首長が特定ロットの使用停止を宣言します。中央が追随すれば問題を認めたことになり、追随しなければ市民は二つの公式見解を見ることになります。'), { choices: [
      opt('align', T('立即與地方協調並公布統一的判斷依據', 'Coordinate with the county at once and publish a single basis for the decision', '直ちに地方と調整し、統一した判断根拠を公表する'), { coherence: +3, confidence: +1 }),
      opt('contradict', T('公開反駁', 'Contradict it publicly', '公に反論する'), { coherence: -3, confidence: -2 })] }),
    beat('b.priority', day(160), T('先給誰', 'Who Goes First', '誰を先にするか'), T('疫苗供應有限。孕婦、幼兒、慢性病患者、醫護、學生——排序會被檢視，也會被政治化。', 'Supply is limited. Pregnant women, small children, the chronically ill, health workers, students: the ordering will be scrutinised and politicised.', '供給は限られています。妊婦、幼児、基礎疾患のある人、医療従事者、学生。順序は精査され、政治問題にもなります。'), { choices: [
      opt('evidence', T('依重症風險與傳播貢獻排序並公開理由', 'Order by risk of severe disease and contribution to transmission, with the reasoning published', '重症化リスクと伝播への寄与で順序を定め、理由を公表する'), { deaths: -0.15, fairnessPerception: +2 }),
      opt('politics', T('依地方與團體要求調整', 'Adjust to local and sectional demands', '地方や団体の要望に応じて調整する'), { fairnessPerception: -2 })] }),
    beat('b.review', day(400), T('檢討', 'The Review', '検証'), T('疫情過去，有人問：是不是反應過度？\n\n好的檢討會回答兩件事：當時的決策程序是否合理，哪些措施事後證明效益有限。', 'The epidemic passes and someone asks whether it was an over-reaction.\n\nA good review answers two questions: was the process reasonable at the time, and which measures proved to achieve little?', '流行が過ぎ、過剰反応ではなかったかと問われます。\n\n優れた検証は二つに答えます。当時の判断過程は妥当だったか、そしてどの措置が効果に乏しかったか。'), { choices: [
      opt('both', T('兩者都回答並公布', 'Answer both and publish', '双方に答えて公表する'), { longTermTrust: +3, futureReadiness: +2 }),
      opt('defend', T('全面辯護', 'Defend everything', 'すべてを擁護する'), { longTermTrust: -3 })] }),
  ],
};

export const TW_DENGUE_2015 = {
  id: 'camp.tw.dengue.2015', mode: 'national', nation: 'TWN', era: { year: 2015, label: T('戰後最大規模登革熱流行', 'The largest dengue epidemic since the war', '戦後最大のデング熱流行') },
  title: T('2015：一桶水', '2015: One Bucket of Water', '2015年：一つのバケツ'),
  subtitle: T('台南與高雄登革熱', 'Dengue in Tainan and Kaohsiung', '台南・高雄のデング熱'),
  briefing: T(
    '這一役沒有人傳人，沒有口罩，沒有隔離。傳播靠的是蚊子，而蚊子一輩子大概只飛幾十公尺。\n\n這代表疫情其實是「一條巷子一條巷子」發生的。你要處理的不是人流，是水——後巷的水桶、頂樓的排水口、廢輪胎、冷氣滴水盤、空屋與工地的積水。\n\n噴藥只殺得到當下飛著的成蚊，幾天後幼蟲又羽化。孳生源清除才會改變蚊子的數量，而它需要走進每一戶人家、每一塊空地，需要里長與志工，需要跨局處處理沒有人管的空屋。\n\n死亡集中在高齡與延遲就醫者。所以你還要同時打另一場仗：讓長輩在發燒時願意、而且能夠及時就醫。\n\n最後，決定明年的不是今年秋天的噴藥量，是今年冬天有沒有人去翻那條巷子裡的水桶。',
    'Nothing here passes from person to person. No masks, no isolation. The vector is the mosquito, and a mosquito lives out its life within a few dozen metres.\n\nSo the epidemic happens lane by lane. What you manage is not the movement of people but water: the bucket in the back alley, the blocked roof drain, the disused tyre, the air-conditioner tray, the standing water on empty lots and building sites.\n\nFogging kills only the adults on the wing; in days the larvae emerge. Removing breeding sites is what changes mosquito numbers, and it means entering every house and every vacant lot, working with neighbourhood heads and volunteers, and bringing in other agencies for the empty houses nobody owns.\n\nDeaths concentrate among the elderly who present late, so you must fight a second campaign: making older people willing and able to seek care when the fever starts.\n\nIn the end, next year is decided not by how much insecticide you spray this autumn but by whether anyone turns over that bucket this winter.',
    'この戦いにヒト‐ヒト感染はありません。マスクも隔離もなし。媒介するのは蚊であり、蚊は生涯を数十メートルの範囲で過ごします。\n\nつまり流行は路地ごとに起きるのです。扱うのは人の流れではなく、水です。裏通りのバケツ、詰まった屋上の排水口、廃タイヤ、エアコンのドレン受け、空き地と工事現場の溜まり水。\n\n噴霧でしとめられるのは今飛んでいる成虫だけで、数日後には幼虫が羽化します。蚊の数を変えるのは発生源の除去であり、それは一軒ずつ、一区画ずつ入っていく仕事です。里長と住民ボランティアが要り、持ち主のいない空き家には他部局の協力が要ります。\n\n死亡は受診の遅れた高齢者に集中します。ですからもう一つの戦いも要ります。高齢者が発熱時に受診する気になり、実際に受診できるようにすることです。\n\n最後に、翌年を決めるのは今秋の噴霧量ではなく、この冬に誰かがあの路地のバケツを返しに行くかどうかです。'),
  pathogen: {
    name: T('登革病毒第二型（本次主要型別）', 'Dengue virus serotype 2 (predominant in this epidemic)', 'デングウイルス2型（本流行の主流）'),
    r0: 2.4, r0Range: [1.5, 4], latent: 5, incub: 6, infectious: 5, serial: 18, presym: 0.15, asymp: 0.6,
    hosp: 0.06, hospDays: 6, ifr: 0.005, ifrElderly: 0.02, ageSkew: 1,
    routes: { resp: 0, air: 0, contact: 0, fecal: 0, vector: 1.0, fluid: 0 },
    season: { amp: 0.8, mode: 'summer' }, waning: 0, noso: 0, disp: 0.6,
    note: T('外在潛伏期（病毒在蚊體內發育）使世代間隔長達兩週以上，措施的效果有兩週的延遲。', 'The extrinsic incubation period in the mosquito makes the generation interval over two weeks, so measures take two weeks to show.', '蚊体内での外部潜伏期により世代間隔は二週間を超え、措置の効果が現れるまで二週間の遅れがあります。'),
    sources: ['Wang SF et al. Emerg Microbes Infect, 2016', 'WHO. Dengue guidelines for diagnosis, treatment, prevention and control', '衛生福利部疾病管制署：2015 年登革熱統計'],
  },
  origin: { country: 'TWN', node: 'TW-TNN', startDate: '2015-05-20', seedInf: 1, preDays: 20, note: T('以境外移入個案為火種，自北區社區開始。', 'An imported case as the spark, beginning in a northern district of the city.', '輸入例を火種とし、市の北区から始まりました。') },
  eraRules: {
    unavailable: ['vax.campaign', 'tx.antiviral', 'tx.mab'],
    weakened: { 'npi.posture': 0.1, 'travel.advisory': 0.1 },
    enabled: ['vec.novel'], needsNewAction: ['vec.source', 'vec.chem', 'vec.community'],
    travelScale: 0.9, infoSpeedDays: 0.3,
    special: { vectorModel: { aegypti: true, flightRangeM: 100, containerIndex: true, sprayDecayDays: 4,
        note: T('化學防治壓低成蚊密度約數日，孳生源清除則永久移除下一代。', 'Chemical control suppresses adult density for days; source removal permanently removes the next generation.', '化学的防除は成虫密度を数日間下げ、発生源の除去は次世代を恒久的に取り除きます。') },
      vacantProperties: { requiresCrossAgency: true }, elderlyCareDelay: { weight: 2.0 },
      winterWindow: { fromDay: 200, note: T('冬季是唯一能做結構性整治的季節，其效果在次年才顯現。', 'Winter is the only season for structural clearance, and its effect appears only the following year.', '冬は構造的な整備ができる唯一の季節で、その効果は翌年に現れます。') } },
  },
  victory: { primary: T('年度本土病例與死亡低於歷史值，且次年首例後 30 天內未形成群聚。', 'Fewer local cases and deaths than historically, with no cluster within 30 days of the first case next year.', '年間の国内感染例と死亡を史実より抑え、翌年の初発例から30日以内に集団発生を生じさせないこと。'),
    secondary: [T('容器指數在熱區下降並維持。', 'Container indices fall in the hot spots and stay down.', '重点地区の容器指数を下げ、維持すること。'),
      T('高齡病例的就醫延遲中位數縮短。', 'The median delay to care among elderly cases is shortened.', '高齢患者の受診までの遅れの中央値を短縮すること。')],
    fail: T('疫情跨越兩個以上直轄市且延續至次年。', 'The epidemic spreads across two or more municipalities and continues into the next year.', '流行が二つ以上の直轄市にまたがり、翌年まで続くこと。') },
  historicalOutcome: { cases: T('全年本土病例逾 43,000 例（台南約 22,000、高雄約 20,000）', 'More than 43,000 locally acquired cases for the year, about 22,000 in Tainan and about 20,000 in Kaohsiung', '年間の国内感染例は43,000を超え、台南が約22,000、高雄が約20,000'),
    deaths: T('全年 228 例死亡；12 月 22 日時已審查確認 209 例', '228 deaths for the year; 209 had been confirmed by 22 December', '年間の死亡228例。12月22日の時点では209例を確認'),
    duration: T('2015 年 5 月至 12 月；前一年高雄已有逾 15,000 例', 'May to December 2015; Kaohsiung had already seen over 15,000 cases the previous year', '2015年5月〜12月。前年に高雄で15,000例超'),
    uncertainty: T('死亡統計口徑不一（直接死亡與相關死亡）；輕症與無症狀感染遠多於通報數。', 'Death counts differ by definition between direct and associated deaths, and mild or asymptomatic infections far exceed notifications.', '死亡の集計は定義（直接死亡と関連死）により異なり、軽症・無症状の感染は届出をはるかに上回ります。'),
    sources: ['衛生福利部疾病管制署：2015 年登革熱疫情統計', 'Wang SF et al. Emerg Microbes Infect 2016'] },
  beats: [
    beat('b.first', day(1), T('第一例本土病例', 'The First Local Case', '最初の国内感染例'), T('一位居民確診，無出國史。接下來四十八小時決定今年的規模。', 'A resident is confirmed with no travel history. The next forty-eight hours decide the size of this year\'s epidemic.', '渡航歴のない住民が確定します。これからの四十八時間が、今年の規模を決めます。'), { choices: [
      opt('source', T('立即疫調並清除病例周邊孳生源', 'Investigate at once and clear breeding sites around the case', '直ちに疫学調査を行い、患者周辺の発生源を除去する'), { ignition: -0.4 }),
      opt('spray', T('先大規模噴藥', 'Spray widely first', 'まず広域に噴霧する'), { ignition: -0.1, publicPerception: +1 })] }),
    beat('b.vacant', day(25), T('沒有人管的那些地方', 'The Places Nobody Owns', '誰も管理しない場所'), T('空屋、空地與工地的積水陽性率最高，卻沒有住戶可以聯絡。這超出衛生局的權限。', 'Empty houses, vacant lots and building sites have the highest positive rates and no resident to call. It is beyond the health bureau\'s powers.', '空き家、空き地、工事現場の溜まり水は陽性率が最も高い一方、連絡できる住民がいません。衛生局の権限を超えています。'), { choices: [
      opt('crossagency', T('建立跨局處平台：建管、環保、地政、工務共同處理', 'Create a cross-agency platform with building control, environment, land administration and public works', '建築、環境、地政、土木による省局横断の枠組みを作る'), { containerIndex: -0.4, timeNeeded: +10 }),
      opt('alone', T('衛生局自行處理', 'Let the health bureau handle it alone', '衛生局単独で対応する'), { containerIndex: -0.1 })] }),
    beat('b.community', day(45), T('里長與志工', 'Neighbourhood Heads and Volunteers', '里長と住民ボランティア'), T('靠公部門人力翻完每一個水桶是不可能的。社區參與能把人力放大十倍，但需要時間與尊重。', 'Public employees cannot turn over every bucket. Community participation multiplies the workforce tenfold, and it needs time and respect.', '行政の人手だけですべてのバケツを返すのは不可能です。地域の参加は人手を十倍にしますが、時間と敬意を要します。'), { choices: [
      opt('partner', T('與里長、志工、學校合作，公開清查進度', 'Work with neighbourhood heads, volunteers and schools, publishing progress', '里長、ボランティア、学校と組み、進捗を公表する'), { capacity: +3, sustainability: +3 }),
      opt('fine', T('以稽查與罰款推動', 'Drive it with inspection and fines', '査察と過料で進める'), { capacity: +1, trust: -2 })] }),
    beat('b.surge', day(110), T('九月', 'September', '九月'), T('單月病例破萬，急診滿載。有人主張全市全面噴藥以示決心。', 'The monthly count passes ten thousand and emergency departments are full. Some demand city-wide fogging as a show of resolve.', '月間の患者が一万を超え、救急は満杯です。決意を示すため全市噴霧をという声が上がります。'), { choices: [
      opt('target', T('依病例地圖與容器指數鎖定熱區，集中清理與防治', 'Target the hot spots by case map and container index, concentrating clearance and control', '患者地図と容器指数で重点地区を定め、清掃と防除を集中する'), { effectiveness: +3, optics: -1 }),
      opt('blanket', T('全市均等噴藥', 'Fog the whole city evenly', '市内を一律に噴霧する'), { effectiveness: +1, resistanceRisk: +2, cost: 'high' })] }),
    beat('b.elderly', day(120), T('撐在家裡的長輩', 'The Elderly Who Stay at Home', '家で耐える高齢者'), T('死亡檢討顯示：許多長者在家撐了好幾天才被送醫，理由是不想麻煩孩子。', 'The mortality review shows that many older people stayed at home for days, not wanting to be a burden to their children.', '死亡の検証から、多くの高齢者が子に迷惑をかけたくないと家で数日耐えていたことが分かります。'), { choices: [
      opt('reach', T('把衛教帶到廟口、長青會與日照中心，並簡化就醫路徑', 'Take the message to temples, elders\' clubs and day centres, and make care easy to reach', '廟の前、高齢者の集まり、通所施設へ出向き、受診の道筋を簡素にする'), { elderlyDeaths: -0.3 }),
      opt('poster', T('印製海報', 'Print posters', 'ポスターを作る'), { elderlyDeaths: -0.05 })] }),
    beat('b.hospital', day(100), T('醫院裡的蚊子', 'Mosquitoes in the Hospital', '病院の蚊'), T('住院的登革熱病人若被叮，蚊子會把病毒帶出醫院。有些病房的紗窗是破的。', 'A mosquito that bites an inpatient carries the virus back out. In some wards the screens are torn.', '入院患者を刺した蚊はウイルスを院外へ運びます。網戸の破れた病棟もあります。'), { choices: [
      opt('screen', T('要求收治醫院完成防蚊設施與環境清查', 'Require mosquito-proofing and grounds inspection in receiving hospitals', '受け入れ病院に防蚊設備と敷地点検を求める'), { hospitalAmplification: -0.3 }),
      opt('skip', T('不處理', 'Leave it', '対応しない'), { hospitalAmplification: +0.2 })] }),
    beat('b.publish', day(90), T('要不要公布分區病例數', 'Whether to Publish Case Counts by Neighbourhood', '地区別の患者数を公表するか'), T('公布能讓社區動起來，也可能造成特定地區的汙名與房價壓力。', 'Publishing moves communities and may stigmatise particular areas and press on property values.', '公表は地域を動かしますが、特定地区への偏見や地価への圧力も生みます。'), { choices: [
      opt('publish', T('公布並同時說明數字的意義與限制', 'Publish, explaining what the numbers do and do not mean', '公表し、数字の意味と限界も説明する'), { participation: +3, stigma: +1 }),
      opt('internal', T('僅供內部使用', 'Keep it internal', '内部利用にとどめる'), { participation: -2 })] }),
    beat('b.winter', day(210), T('冬天', 'Winter', '冬'), T('氣溫下降，曲線自然下來。此刻是唯一能做結構性整治的季節，而所有人都已經累壞了。', 'Temperatures fall and the curve comes down of itself. This is the only season for structural work, and everyone is exhausted.', '気温が下がり、曲線は自然に下がります。構造的な整備ができる唯一の季節であり、誰もが疲れきっています。'), { choices: [
      opt('prepare', T('冬季全面整頓並建立空地空屋清冊', 'Clear thoroughly and build a register of vacant lots and empty houses', '冬に総点検を行い、空き地・空き家の台帳を整える'), { nextYearRisk: -0.5 }),
      opt('rest', T('休息，明年再說', 'Rest and deal with it next year', '休み、来年に備える'), { nextYearRisk: +0.3 })] }),
  ],
};

export const TW_COVID_2021 = {
  id: 'camp.tw.covid.2021', pace: { secondsPerDay: 2.5 }, /* chapters three to ten days apart, each on its date: a slower day leaves room between them */ mode: 'national', nation: 'TWN', era: { year: 2021, label: T('疫苗普及之前的那三個月', 'The three months before vaccine was widely available', 'ワクチンが行き渡る前の三か月') },
  title: T('2021：破口之後', '2021: After the Breach', '2021年：綻びののち'),
  subtitle: T('醫院群聚與五月社區疫情', 'A hospital cluster and the community wave of May', '院内集団発生と五月の地域流行'),
  briefing: T(
    '前一年，台灣幾乎沒有本土疫情。邊境、檢疫、口罩與追蹤撐住了一整年，社會也因此相信「我們不一樣」。\n\n2021 年一月，一家部立醫院出現院內感染，醫護、病人與家屬接連確診。醫院啟動清空與專案，近五千人進入居家隔離。疫情被控制下來，但它留下一個問題：如果下一次破口不在醫院，而在社區呢？\n\n五月，答案來了。航空機組人員檢疫規定放寬後出現的傳播鏈，與茶藝館等場所的群聚接上，病例在幾天內從個位數跳到數百。此時全台疫苗涵蓋率仍極低，而 Alpha 變異株的傳播力明顯更強。\n\n五月十五日雙北進入三級警戒，五月十九日全國。接著是排隊的篩檢站、塞車的通報系統、以及一個新詞：校正回歸。\n\n這一役你要在沒有疫苗的情況下撐過兩到三個月，同時維持醫療量能、保護長照機構、處理資訊混亂，並決定什麼時候、以什麼條件降級。',
    'The year before, Taiwan had almost no local transmission. Borders, quarantine, masks and tracing held for a year, and society came to believe it was different.\n\nIn January 2021 a hospital cluster appears: staff, patients and relatives infected in turn. The hospital empties and runs a special programme, and nearly five thousand people go into home isolation. It is contained, and it leaves a question: what if the next breach is not in a hospital but in the community?\n\nIn May the answer comes. Chains arising after quarantine rules for aircrew were eased join clusters in teahouses and similar venues, and cases jump from single figures to hundreds within days. Vaccination coverage is still very low, and the Alpha variant is clearly more transmissible.\n\nOn 15 May Taipei and New Taipei move to Level 3, and on 19 May the whole country follows. Then come queues at testing stations, a notification system jammed with backlog, and a new term in the national vocabulary: backdated correction.\n\nYou must hold for two or three months without vaccine, keep hospitals working, protect long-term care, handle an information crisis, and decide when and on what criteria to step down.',
    '前年、台湾には国内流行がほとんどありませんでした。水際、検疫、マスク、追跡が一年を支え、社会は「自分たちは違う」と信じるようになります。\n\n2021年1月、ある公立病院で院内感染が起こり、職員、患者、家族が次々に確定します。病院は患者を空けて特別対応に入り、五千人近くが自宅隔離となりました。流行は抑え込まれ、一つの問いが残ります。次の綻びが病院ではなく地域に生じたら、どうするのか。\n\n五月、その答えが来ます。航空機乗員の検疫要件の緩和後に生じた伝播鎖が、茶芸館などの場での集団発生と結びつき、患者は数日で一桁から数百へ跳ね上がります。当時の接種率は極めて低く、アルファ変異株の伝播力は明らかに強いものでした。\n\n五月十五日に台北・新北が警戒レベル3へ、五月十九日に全国へ。続いて検査場の行列、処理が追いつかない届出システム、そして新しい言葉——校正回帰（遡及的な計上の修正）。\n\nワクチンなしで二、三か月を持ちこたえ、医療の受け入れ能力を保ち、長期療養施設を守り、情報の混乱に対処し、いつどの条件で緩和するかを決めねばなりません。'),
  pathogen: { ref: 'camp.covid2019', name: T('SARS-CoV-2 Alpha 變異株', 'SARS-CoV-2, Alpha variant', 'SARS-CoV-2 アルファ変異株'),
    r0: 4.0, r0Range: [3.0, 5.0], latent: 3, incub: 5, infectious: 8, serial: 4.5, presym: 0.45, asymp: 0.3,
    hosp: 0.07, hospDays: 13, ifr: 0.012, ageSkew: 1, noso: 0.3, disp: 0.8,
    routes: { resp: 0.5, air: 0.35, contact: 0.15, fecal: 0, vector: 0, fluid: 0 },
    note: T('本役的高致死率與高齡化人口及疫苗涵蓋率極低有關，而非單一變異株特性。', 'The high fatality here reflects an ageing population and very low coverage as much as the variant itself.', '本シナリオの高い致死率は、変異株の性質だけでなく、高齢化と極めて低い接種率を反映しています。'),
    sources: ['衛生福利部疾病管制署：2021 年國內疫情統計與記者會資料', 'Davies NG et al. Science 2021 (Alpha transmissibility)'] },
  origin: { country: 'TWN', node: 'TW-TPE', startDate: '2021-05-10', seedInf: 30, preDays: 21,
    note: T('前導事件為 1 月的醫院群聚與 4 月起的航空機組人員相關傳播鏈。', 'The precursors were the hospital cluster in January and aircrew-associated chains from April.', '先行事象は1月の院内集団発生と、4月以降の航空機乗員に関連する伝播鎖です。') },
  eraRules: {
    unavailable: [], weakened: { 'vax.campaign': 0.1, 'vx.mrna': 0.15, 'mfg.scale1': 0.1 },
    travelScale: 0.4, infoSpeedDays: 0.1,
    special: { vaccineScarcity: { coverageAtStart: 0.01, suppliesArriveFromDay: 25, note: T('本役開局時幾乎沒有疫苗：所有槓桿都在非藥物介入與醫療量能。', 'The campaign starts with almost no vaccine, so every lever is non-pharmaceutical or capacity-related.', '開始時にワクチンはほぼありません。梃子はすべて非薬物的介入と医療の受け入れ能力にあります。') },
      reportingBacklog: { enabled: true, note: T('通報與檢驗塞車會造成每日數字失真，需要回溯校正並公開說明。', 'Backlogs in reporting and testing distort the daily figures, requiring backdated correction and public explanation.', '届出と検査の滞留は日々の数字を歪め、遡及的な修正と公の説明を要します。') },
      ltcProtection: { weight: 3.0 }, testingAccess: { queueModel: true }, alertLevels: [1, 2, 3, 4] },
  },
  victory: { primary: T('在 90 天內將有效再生數降至 1 以下，且醫療未崩潰、長照死亡占比低於歷史值。', 'Bring the effective reproduction number below 1 within 90 days, without hospital collapse and with a lower share of deaths in long-term care than historically.', '90日以内に実効再生産数を1未満にし、医療を崩壊させず、長期療養施設の死亡割合を史実より低く抑えること。'),
    secondary: [T('篩檢可近性達標且無長時間排隊群聚。', 'Testing is accessible without long queues that become clusters themselves.', '検査を受けやすくし、行列自体が集団発生とならないようにすること。'),
      T('每日數字的修正被清楚說明，資訊信任未下降。', 'Corrections to the daily figures are clearly explained and trust in the data does not fall.', '日々の数字の修正を明確に説明し、データへの信頼を下げないこと。')],
    fail: T('醫療量能崩潰，或警戒措施在未達條件時解除導致第二波。', 'Hospital capacity collapses, or restrictions are lifted before the criteria are met and a second wave follows.', '医療の受け入れ能力が崩壊するか、条件未達のまま警戒を解いて第二波を招くこと。') },
  historicalOutcome: { cases: T('2021 年 5 至 7 月本土病例約 13,795 例', 'About 13,795 locally acquired cases from May to July 2021', '2021年5〜7月の国内感染例は約13,795例'),
    deaths: T('約 820 例死亡（致死率約 5.95%，與高齡病例比例高、疫苗涵蓋率低有關）', 'About 820 deaths, a case fatality of about 5.95%, reflecting the high share of elderly cases and very low vaccination coverage', '約820例の死亡（致死率約5.95%。高齢患者の割合の高さと接種率の低さを反映）'),
    duration: T('2021 年 5 月 15 日雙北三級警戒，5 月 19 日全國，7 月 27 日降為二級', 'Level 3 in Taipei and New Taipei on 15 May, nationwide on 19 May, stepped down to Level 2 on 27 July', '5月15日に台北・新北で警戒レベル3、5月19日に全国、7月27日にレベル2へ引き下げ'),
    uncertainty: T('因通報塞車而採回溯校正，單日數字不可直接比較；超額死亡估計與通報死亡有差距。', 'Backdated corrections mean daily figures are not directly comparable, and excess mortality estimates differ from reported deaths.', '届出の滞留により遡及修正が行われたため、日ごとの数字は単純比較できません。超過死亡の推計は報告死亡と乖離します。'),
    sources: ['衛生福利部疾病管制署：2021 年疫情統計', 'Taiwan CDC daily briefings, May–July 2021'] },
  beats: [
    beat('b.hospital', day(-118), T('一月的醫院群聚', 'The Hospital Cluster in January', '一月の院内集団発生'), T('院內感染在醫護、病人與家屬之間延伸。要清空整間醫院、改收專責病人，代價是整個區域的醫療量能。', 'Transmission runs between staff, patients and relatives. Emptying the hospital to take designated patients costs the region its capacity.', '伝播が職員、患者、家族の間に広がります。病院を空けて専用の受け入れに切り替えれば、地域全体の医療の受け入れ能力を失います。'), { choices: [
      opt('clear', T('清空與分艙、全院普篩與隔離，並安排區域代償', 'Empty and zone it, test and isolate across the hospital, and arrange regional cover', '空けて区画し、全院で検査と隔離を行い、地域での補完体制を組む'), { chainStopped: true, regionalCapacity: -2 }),
      opt('partial', T('僅隔離確診病房', 'Isolate the affected ward only', '確定の出た病棟のみ隔離する'), { chainRisk: +3 })] }),
    beat('b.aircrew', day(-25), T('檢疫規定', 'The Quarantine Rule', '検疫の規定'), T('航空機組人員的檢疫天數面臨鬆綁壓力：維持航班營運與維持防線之間的取捨。', 'There is pressure to shorten quarantine for aircrew: keeping flights running against keeping the line.', '航空機乗員の検疫日数の短縮に圧力がかかります。運航の維持と防衛線の維持の間の選択です。'), { choices: [
      opt('keep', T('維持原規定並加強定期篩檢', 'Keep the rule and add regular testing', '規定を維持し、定期検査を強化する'), { breachRisk: -0.4, industryPressure: +3 }),
      opt('ease', T('鬆綁並以自主健康管理替代', 'Ease it, relying on self-health management', '緩和し、自主的な健康管理に委ねる'), { breachRisk: +0.5 })] }),
    beat('b.cluster', day(3), T('從個位數到數百', 'From Single Figures to Hundreds', '一桁から数百へ'), T('數條原本看似無關的傳播鏈被基因定序串起來。病例在一週內暴增，而社區篩檢量能不足。', 'Several apparently unrelated chains are linked by sequencing. Cases explode within a week, and community testing capacity is short.', '無関係に見えた複数の伝播鎖が、配列解析で結び付きます。患者は一週間で急増し、地域の検査能力は不足しています。'), { choices: [
      opt('level3', T('立即提升警戒並同步擴充篩檢與醫療量能', 'Raise the alert level at once, expanding testing and capacity together', '直ちに警戒を引き上げ、検査と医療の体制を同時に拡充する'), { peak: -0.4, economy: -3 }),
      opt('wait', T('先觀察一週', 'Observe for a week first', 'まず一週間様子を見る'), { peak: +0.5 })] }),
    beat('b.queue', day(8), T('排隊的篩檢站', 'The Queue at the Testing Station', '検査場の行列'), T('篩檢站外排起長龍，排隊本身就是群聚。預約制可以解決，但會讓最需要的人被擋在外面。', 'Long queues form, and the queue is itself a cluster. Appointments solve it and may shut out those who most need a test.', '検査場の外に長い列ができ、行列自体が集団発生になります。予約制は解決策ですが、最も必要な人を締め出しかねません。'), { choices: [
      opt('design', T('分流預約、社區定點、到宅採檢與弱勢保障並行', 'Appointments with triage, community sites, home testing and safeguards for the vulnerable', '予約の振り分け、地域の定点、訪問検体採取、脆弱な人への配慮を同時に進める'), { access: +3, clusterRisk: -2 }),
      opt('appointment', T('一律預約制', 'Appointments for everyone', '一律に予約制とする'), { access: -2, clusterRisk: -2 })] }),
    beat('b.backlog', day(12), T('校正回歸', 'Backdated Correction', '遡及的な修正'), T('通報與檢驗塞車，部分病例在數日後才被計入。每日數字因此失真。\n\n你可以公開說明並揭露修正方法，也可以沿用舊的呈現方式。', 'Reporting and testing are backed up, and some cases are counted days late, distorting the daily figures.\n\nYou can explain the correction method openly or keep presenting the figures as before.', '届出と検査が滞り、一部の患者は数日後に計上されます。日々の数字は歪みます。\n\n修正の方法を公に説明することも、従来の表示を続けることもできます。'), { choices: [
      opt('explain', T('公開修正方法與原始資料，並說明為何需要修正', 'Publish the method and the underlying data, and explain why correction is needed', '修正方法と元データを公開し、なぜ修正が必要かを説明する'), { dataTrust: +2, confusionShortTerm: +2 }),
      opt('hide', T('不說明', 'Do not explain', '説明しない'), { dataTrust: -4, rumor: +3 })] }),
    beat('b.ltc', day(20), T('長照機構', 'Long-term Care', '長期療養施設'), T('死亡高度集中在長照機構與高齡者。保護它們需要人力、定期篩檢、分艙與訪客政策，而這些機構的人力最薄。', 'Deaths concentrate in long-term care and among the elderly. Protection needs staff, regular testing, zoning and a visiting policy, and these places have the thinnest staffing of all.', '死亡は長期療養施設と高齢者に集中します。守るには人員、定期検査、区画、面会の方針が要りますが、これらの施設の人員は最も薄いのです。'), { choices: [
      opt('priority', T('優先配置人力、篩檢與疫苗', 'Give them first call on staff, testing and vaccine', '人員、検査、ワクチンを優先的に配分する'), { deaths: -0.35 }),
      opt('visitban', T('只禁止探視', 'Ban visiting only', '面会禁止のみ'), { deaths: -0.1, isolationHarm: +3 })] }),
    beat('b.oxygen', day(36), T('在家等床的人', 'Waiting at Home for a Bed', '自宅で病床を待つ人'), T('專責病房滿載，有確診者在家等待住院。居家期間的血氧監測與送醫判斷，決定這一個月的死亡人數。', 'The designated wards are full and confirmed cases wait at home. Oxygen monitoring at home and the decision when to send them in decide this month\'s mortality.', '専用病棟が満床となり、確定した人が自宅で入院を待ちます。自宅での酸素飽和度の観察と搬送の判断が、今月の死者数を決めます。'), { choices: [
      opt('home', T('建立居家血氧監測、遠距評估與加強型防疫旅館', 'Set up home oxygen monitoring, remote assessment and enhanced quarantine hotels', '自宅での酸素飽和度の観察、遠隔評価、強化型の宿泊施設を整える'), { deaths: -0.25, capacity: +2 }),
      opt('wait', T('等病床釋出', 'Wait for beds', '病床が空くのを待つ'), { deaths: +0.2 })] }),
    beat('b.vaccine', day(30), T('疫苗來了，但是不夠', 'Vaccine Arrives, and It Is Not Enough', 'ワクチンは届くが、足りない'), T('較大批的疫苗開始到貨，數量仍遠少於需求。順序要怎麼排？長者優先能降低死亡，醫護優先能保住量能。', 'Larger shipments begin to arrive, still far short of need. How to order them? The elderly first lowers deaths; health workers first preserves capacity.', 'まとまった量のワクチンが届き始めますが、必要量にははるかに足りません。順序をどうするか。高齢者優先は死亡を減らし、医療従事者優先は受け入れ能力を守ります。'), { choices: [
      opt('elderly', T('長者與長照機構優先', 'The elderly and long-term care first', '高齢者と長期療養施設を優先'), { deaths: -0.3 }),
      opt('hcw', T('醫護與第一線優先', 'Health and front-line workers first', '医療・第一線の従事者を優先'), { capacity: +3, deaths: -0.1 })] }),
    beat('b.stepdown', day(78), T('什麼時候降級', 'When to Step Down', 'いつ引き下げるか'), T('病例下降，社會疲憊，經濟壓力巨大。降級的條件應該是什麼？\n\n如果沒有公布條件，無論何時降級都會被認為是政治決定。', 'Cases fall, society is exhausted, the economic pressure is heavy. On what criteria do you step down?\n\nWithout published criteria, any timing will be read as a political decision.', '患者は減り、社会は疲れ、経済的圧力は重くのしかかります。引き下げの条件は何にするのか。\n\n条件を公表しなければ、いつ引き下げても政治的判断と見なされます。'), { choices: [
      opt('criteria', T('事前公布降級條件與分階段解除', 'Publish the criteria in advance and relax in stages', '事前に条件を公表し、段階的に緩和する'), { rebound: -0.3, trust: +3 }),
      opt('date', T('依預定日期降級', 'Step down on the announced date', '予定の期日に引き下げる'), { rebound: +0.3 })] }),
  ],
};
