// Global campaigns other than pandemic influenza.
import { T, beat, opt, day, when } from './_dsl.js';

export const SMALLPOX_1967 = {
  id: 'camp.smallpox1967', mode: 'global', era: { year: 1967, label: T('強化根除計畫啟動', 'The Intensified Eradication Programme begins', '強化根絶計画の開始') },
  title: T('零', 'Zero', 'ゼロ'),
  subtitle: T('天花根除，1967–1980', 'Smallpox eradication, 1967–1980', '天然痘根絶、1967〜1980年'),
  briefing: T(
    '這一役的勝利條件和其他所有戰役都不同：不是壓平曲線，不是降低死亡，是零。全世界最後一個病例之後，再也沒有下一個。\n\n你有的工具：一種耐熱、便宜、單次接種即可產生高度保護的疫苗；分叉針，每劑可以省下四分之三的疫苗量；以及人類史上最有耐心的一群人。\n\n你沒有的：足夠的疫苗替全球每一個人接種。這件事在數學上做不到，在預算上也做不到。\n\n轉折點來自一個被迫的發現：在疫苗不足的地區，防疫人員改以「找出病例、包圍接種」的方式作業——圍堵接種。天花的特性讓它可行：病人出疹後才具明顯傳染力、人是唯一宿主、沒有無症狀帶原者、每一個病例都看得見。\n\n最難的不是病毒，是最後那幾個病例所在的地方：戰亂、遊牧、邊境、不信任外來者的村莊。走到零的最後一哩路，是用腳走完的。',
    'The victory condition here is unlike any other: not a flattened curve, not fewer deaths, but zero. After the last case in the world, there is no next one.\n\nYou have a heat-stable, cheap vaccine that protects strongly after a single take; the bifurcated needle, which saves three quarters of the dose; and the most patient people in the history of public health.\n\nYou do not have enough vaccine for everyone alive. That is impossible arithmetically and impossible financially.\n\nThe turn comes from a discovery forced by shortage: where vaccine ran out, teams began finding cases and vaccinating the ring around them. Smallpox allows this. Patients are not markedly infectious until the rash appears, humans are the only host, there are no asymptomatic carriers, and every case is visible.\n\nThe hard part is not the virus. It is where the last cases are: in war, among nomads, across borders, in villages with good reason to distrust outsiders. The last mile to zero is walked on foot.',
    'この戦いの勝利条件は、ほかのどれとも違います。曲線を平らにするのでも、死者を減らすのでもなく、ゼロにすることです。世界最後の一例ののち、次の一例が存在しないこと。\n\n手元にあるのは、熱に強く安価で、一度の接種で強い防御が得られるワクチン。一回量を四分の一に節約できる二又針。そして公衆衛生史上もっとも辛抱強い人々。\n\nないのは、生きているすべての人に行き渡るワクチンです。それは算術的にも、予算的にも不可能です。\n\n転機は、不足に迫られた発見から訪れます。ワクチンの尽きた地域で、担当者は患者を見つけてその周囲に接種する方式へ切り替えました。天然痘ならそれが成り立ちます。発疹が出るまで顕著な感染性はなく、宿主はヒトのみ、無症状保有者はおらず、すべての患者は目に見えるからです。\n\n難しいのはウイルスではありません。最後の数例がどこにいるかです。戦乱のただなか、遊牧の民のあいだ、国境をまたぐ地域、よそ者を信じない理由のある村。ゼロまでの最後の一マイルは、徒歩で歩かれます。'),
  pathogen: {
    name: T('天花病毒（Variola major）', 'Variola major', '痘瘡ウイルス（大痘瘡）'),
    r0: 5.5, r0Range: [3.5, 7], latent: 7, incub: 12, infectious: 14, serial: 17, presym: 0.02, asymp: 0,
    hosp: 0.9, hospDays: 21, ifr: 0.3, ifrRange: [0.2, 0.4], ageSkew: 0,
    routes: { resp: 0.55, air: 0.1, contact: 0.35, fecal: 0, vector: 0, fluid: 0 },
    season: { amp: 0, mode: 'none' }, waning: 0, noso: 0.25, disp: 0.4,
    note: T('長潛伏期、無症狀期不傳染、人類為唯一宿主——這三項特性使根除在生物學上可能。', 'A long incubation, no transmission before symptoms, and humans as the sole host: these three features make eradication biologically possible.', '長い潜伏期、発症前に伝播しないこと、宿主がヒトのみであること。この三点が根絶を生物学的に可能にしました。'),
    sources: ['Fenner F et al. Smallpox and Its Eradication. WHO, 1988', 'Foege WH. House on Fire: The Fight to Eradicate Smallpox, 2011'],
  },
  origin: { note: T('1967 年時仍有三十餘國流行，主要分布於南亞、非洲與巴西。', 'In 1967 the disease was still endemic in more than thirty countries, chiefly in South Asia, Africa and Brazil.', '1967年の時点で三十を超える国に常在し、主に南アジア、アフリカ、ブラジルに分布していました。'), endemicRegions: ['IND', 'PAK', 'BGD', 'NPL', 'ETH', 'SOM', 'NGA', 'SDN', 'BRA', 'IDN'], startDate: '1967-01-01' },
  eraRules: {
    unavailable: ['dx.pcr', 'dx.rapid', 'dig.tracing', 'gen.seq', 'tx.antiviral', 'tx.mab', 'vx.mrna', 'vx.vector', 'ops.forecast', 'log.ultracold'],
    weakened: { 'surv.upgrade': 0.6, 'intel.verify': 0.6, 'hs.treat': 0.2 },
    enabled: ['team.deploy'], needsNewAction: ['vax.ring', 'surv.rewards'],
    travelScale: 0.4, travelMode: 'mixed', infoSpeedDays: 4,
    special: { bifurcatedNeedle: { doseMultiplier: 4, note: T('分叉針使每一瓶疫苗可接種的人數增加約四倍。', 'The bifurcated needle roughly quadruples the people vaccinated per vial.', '二又針により、一瓶あたりの接種可能人数が約四倍になります。') },
      ringVaccination: { enabledFromDay: 180, note: T('圍堵接種在疫苗短缺的現場被發明；其效力取決於偵測速度，而非疫苗總量。', 'Ring vaccination was invented in the field under shortage; its power depends on speed of detection, not on total vaccine.', '封じ込め接種は不足のなかで現場から生まれました。その効果は総量ではなく探知の速さに依存します。') } },
    note: T('冷鏈不是主要限制（疫苗耐熱），人力、通報與通行才是。', 'The cold chain is not the main constraint, since the vaccine is heat-stable. People, reporting and access are.', 'ワクチンが耐熱性のため、冷蔵網は主な制約ではありません。制約は人手、報告、そして到達性です。'),
  },
  victory: { primary: T('全球連續兩年無本土病例，並通過獨立查證。', 'Two consecutive years with no indigenous case anywhere, confirmed by independent verification.', '世界で国内発生例が二年続けてなく、独立した検証を経ること。'),
    secondary: [T('每一個已清零的國家維持偵測能力與懸賞通報。', 'Every country that reaches zero keeps detection capacity and reward-based notification.', 'ゼロに達した国が探知能力と懸賞による届出を維持すること。'),
      T('實驗室庫存集中封存並列冊。', 'Laboratory stocks are consolidated, sealed and inventoried.', '検査室の保有株を集約・封印し、台帳化すること。')],
    fail: T('宣布根除後再出現本土病例，或最後疫源國因衝突而失去通行。', 'An indigenous case appears after eradication is declared, or access to the last endemic country is lost to conflict.', '根絶宣言後に国内発生例が出るか、最後の常在国へのアクセスが紛争で失われること。') },
  historicalOutcome: {
    cases: T('二十世紀估計造成三億人死亡；1967 年時每年仍有數百萬病例', 'An estimated 300 million deaths in the twentieth century; in 1967 there were still millions of cases a year', '20世紀に推計3億人が死亡。1967年の時点でも年に数百万の患者'),
    deaths: T('根除後為零', 'Zero after eradication', '根絶後はゼロ'),
    duration: T('1967 年強化計畫啟動，1977 年索馬利亞出現最後一例自然感染，1980 年世界衛生大會宣布根除', 'The intensified programme began in 1967, the last natural case occurred in Somalia in 1977, and the World Health Assembly declared eradication in 1980', '1967年に強化計画が始まり、1977年にソマリアで最後の自然感染例、1980年に世界保健総会が根絶を宣言'),
    uncertainty: T('根除前的病例數嚴重低報，實際負擔遠高於通報值。', 'Cases before eradication were severely under-reported, so the true burden was far higher than notified.', '根絶以前の患者数は著しく過少報告であり、実際の負担は届出をはるかに上回ります。'),
    sources: ['Fenner F et al. Smallpox and Its Eradication. WHO, 1988', 'WHA33.3 (1980): declaration of global eradication'],
  },
  beats: [
    beat('b.mass', day(30), T('普遍接種的算術', 'The Arithmetic of Mass Vaccination', '全員接種の算術'), T('計畫原本的目標是全球 80% 的接種率。可是在疫苗、人力與道路都不足的地方，這個數字只存在於報表上。', 'The programme\'s target is 80% coverage worldwide. Where vaccine, staff and roads are all short, that figure exists only on paper.', '計画の目標は世界で80%の接種率です。しかしワクチンも人手も道路も足りない場所では、その数字は書類の上にしか存在しません。'), { choices: [
      opt('keep', T('堅持普遍接種目標', 'Hold to the mass vaccination target', '全員接種の目標を堅持する'), { coverage: +1, lastMile: -1 }),
      opt('rethink', T('改以偵測與圍堵為核心，接種為支援', 'Make detection and containment the core, with vaccination in support', '探知と封じ込めを中心に据え、接種はそれを支える'), { ringReady: +2, politicalCapital: -1 })] }),
    beat('b.ring', day(180), T('不夠用的時候發明的辦法', 'The Method Invented by Shortage', '不足が生んだ方法'), T('一個疫苗耗盡的地區，防疫隊改為：找出每一個病人，替他周圍的人接種，再替接觸者的接觸者接種。疫情停了。\n\n這個做法後來改寫了整個計畫。', 'In a district where vaccine ran out, a team began instead to find every patient and vaccinate the circle around him, and then the circle around the contacts. Transmission stopped.\n\nThe method rewrote the whole programme.', 'ワクチンの尽きた地域で、担当班は方針を変えました。患者をすべて見つけ、その周囲に接種し、さらに接触者の周囲にも接種する。流行は止まりました。\n\nこの方法が計画全体を書き換えます。'), { choices: [
      opt('adopt', T('全面改採圍堵接種並擴充偵測網', 'Adopt ring vaccination everywhere and expand detection', '封じ込め接種を全面採用し、探知網を拡充する'), { r0Effective: -0.5, detectionNeed: +2 }),
      opt('pilot', T('僅在疫苗短缺地區試行', 'Use it only where vaccine is short', 'ワクチンの不足地域でのみ試行する'), { r0Effective: -0.15 })] }),
    beat('b.reward', day(2700), T('懸賞', 'The Reward', '懸賞'), T('要找出最後的病例，必須讓通報有誘因。懸賞能讓病例浮出水面，也可能引來假通報。', 'Finding the last cases means giving people a reason to report. A reward brings cases to the surface, and also brings false reports.', '最後の患者を見つけるには、届け出る理由を与えねばなりません。懸賞は患者を浮かび上がらせますが、虚偽の届出も招きます。'), { choices: [
      opt('reward', T('設置懸賞並同步建立查證流程', 'Offer a reward, with a verification process alongside', '懸賞を設け、同時に確認の手順を整える'), { detection: +3, workload: +2 }),
      opt('none', T('不設懸賞', 'No reward', '懸賞は設けない'), { detection: 0, hiddenCases: +2 })] }),
    beat('b.conflict', day(3800), T('走不進去的地方', 'The Places You Cannot Enter', '入れない場所'), T('最後的疫源區橫跨衝突地帶與遊牧路線。安全無法保證，而病例就在那裡。', 'The last endemic areas straddle conflict zones and nomadic routes. Safety cannot be guaranteed, and the cases are there.', '最後の常在地域は紛争地帯と遊牧の経路にまたがります。安全は保証できず、患者はそこにいます。'), { choices: [
      opt('negotiate', T('與地方領袖與各方談判通行，接受進度放慢', 'Negotiate access with local leaders and all sides, accepting slower progress', '地域の指導者と各勢力に通行を交渉し、進捗の遅れを受け入れる'), { access: +2, timeline: +60 }),
      opt('skip', T('先處理可及地區', 'Work the accessible areas first', 'まず到達可能な地域を進める'), { timeline: -30, residualReservoir: +2 })] }),
    beat('b.last', day(3951), T('最後一位自然感染者', 'The Last Natural Case', '最後の自然感染例'), T('一位港埠的廚工被確診，他是全世界最後一位自然感染天花的人。接觸者數以十計，而旁邊是一座人來人往的城市。', 'A hospital cook in a port town is confirmed: the last person in the world to catch smallpox naturally. His contacts number in the dozens, and beside him is a busy city.', '港町の病院で働く調理人が確定します。世界で最後に自然感染した人です。接触者は数十人、その傍らには人の行き交う都市があります。'), { choices: [
      opt('ring', T('完整圍堵：接觸者與接觸者的接觸者全部接種並追蹤', 'Full containment: vaccinate and watch contacts and contacts of contacts', '完全な封じ込め。接触者とその接触者まで接種し追跡する'), { zeroAchieved: true }),
      opt('partial', T('只處理直接接觸者', 'Deal with direct contacts only', '直接の接触者のみ対応する'), { zeroRisk: +2 })] }),
    beat('b.verify', day(4400), T('兩年的沉默', 'Two Years of Silence', '二年の沈黙'), T('宣布根除之前，需要兩年沒有病例，而且要有人證明這份沉默是真的——查證隊、懸賞、醫院回顧、皮疹病例調查。\n\n沉默必須被證明，不能只是被假設。', 'Before eradication can be declared there must be two years without a case, and somebody must prove the silence is real: verification teams, rewards, hospital reviews, investigation of every rash illness.\n\nSilence must be demonstrated, not assumed.', '根絶を宣言するには、患者のない二年と、その沈黙が本物だと示す作業が要ります。検証班、懸賞、病院記録の回顧、発疹性疾患すべての調査。\n\n沈黙は仮定するものではなく、証明するものです。'), { choices: [
      opt('verify', T('完整查證，必要時延後宣布', 'Verify fully, delaying the declaration if need be', '徹底的に検証し、必要なら宣言を遅らせる'), { credibility: +3 }),
      opt('declare', T('提前宣布以保住政治動能', 'Declare early to keep political momentum', '政治的な勢いを保つため早めに宣言する'), { credibility: -3, residualRisk: +2 })] }),
  ],
};

export const SARS_2003 = {
  id: 'camp.sars2003', mode: 'global', era: { year: 2003, label: T('網際網路時代的第一場新興疫病', 'The first emerging epidemic of the internet age', 'インターネット時代最初の新興感染症') },
  title: T('2003：十七天', '2003: Seventeen Days', '2003年：十七日間'),
  subtitle: T('嚴重急性呼吸道症候群', 'Severe acute respiratory syndrome', '重症急性呼吸器症候群'),
  briefing: T(
    '一種新的冠狀病毒從華南出現，經由一間飯店的一層樓散向世界。它的致死率接近一成，院內感染極為猛烈，而且——這是你唯一的運氣——病人在症狀明顯之後才最具傳染力。\n\n這代表隔離是有效的。找出病人、隔離、追蹤接觸者、保護醫護，這套古典方法真的可以終結它。\n\n你的對手是三件事：時間（一班飛機十幾個小時）、資訊（早期疫情被淡化與延遲通報）、以及院內感染（全球病例中相當高的比例是醫護人員）。\n\n世界衛生組織發出罕見的全球警示，實驗室跨國合作在數週內定出病原，各國祭出檢疫、隔離與旅遊建議。這是人類第一次以近乎即時的全球協作圍堵一種新興呼吸道病毒。\n\n代價是：七百多人死亡，其中有大量醫師與護理人員；以及，它確實被終結了。',
    'A new coronavirus emerges from southern China and goes out to the world from one floor of one hotel. Its fatality is near one in ten, it is ferocious in hospitals, and — this is your only piece of luck — patients are most infectious after they are obviously ill.\n\nThat means isolation works. Find cases, isolate, trace contacts, protect health workers: the classical method can actually end this.\n\nYour opponents are three. Time, because a flight takes hours. Information, because the early outbreak was minimised and reported late. And nosocomial transmission, because a high share of cases worldwide are health care workers.\n\nWHO issues a rare global alert, laboratories across several countries identify the agent within weeks, and governments bring in quarantine, isolation and travel advice. It is the first time humanity contains a new respiratory virus by near-real-time global collaboration.\n\nThe price is more than seven hundred lives, many of them doctors and nurses. And it ends.',
    '新しいコロナウイルスが華南から現れ、あるホテルの一つの階から世界へ出ていきます。致死率は一割近く、院内感染は苛烈で、そして——これが唯一の幸運ですが——患者の感染性が最も高まるのは、明らかに発病したあとです。\n\nつまり隔離が効くということです。患者を見つけ、隔離し、接触者を追跡し、医療従事者を守る。この古典的な方法で、本当に終わらせられます。\n\n相手は三つ。時間（一便は十数時間）、情報（初期の流行は過小に扱われ、報告が遅れました）、そして院内感染（世界の症例のかなりの割合が医療従事者です）。\n\nWHOはまれな世界的警報を発し、複数国の検査室が数週間で病原体を特定し、各国は検疫、隔離、渡航勧告を講じます。新興の呼吸器ウイルスを、ほぼ即時の国際協力で封じ込めた人類最初の経験です。\n\n代償は七百人を超える命であり、その多くは医師と看護師でした。そして、確かに終息しました。'),
  pathogen: {
    name: T('SARS 冠狀病毒', 'SARS coronavirus', 'SARSコロナウイルス'),
    r0: 2.7, r0Range: [2.0, 3.5], latent: 3, incub: 5, infectious: 10, serial: 8.4, presym: 0.02, asymp: 0.05,
    hosp: 0.8, hospDays: 21, ifr: 0.095, ifrRange: [0.07, 0.15], ageSkew: 1,
    routes: { resp: 0.6, air: 0.12, contact: 0.26, fecal: 0.02, vector: 0, fluid: 0 },
    season: { amp: 0, mode: 'none' }, waning: 0, noso: 0.5, disp: 1.2,
    note: T('高度過度分散：少數個案造成多數傳播（超級傳播事件），多數病例不傳給任何人。', 'Highly overdispersed: a few cases cause most transmission (superspreading events), while most infect nobody.', '著しく過分散で、少数の症例が伝播の大半を担い（スーパースプレッディング）、多くは誰にもうつしません。'),
    sources: ['WHO. Summary of probable SARS cases, 2003', 'Lipsitch M et al. Science , 2003', 'Riley S et al. Science , 2003'],
  },
  origin: { country: 'CHN', city: 'Guangdong', startDate: '2002-11-16', seedInf: 8, preDays: 90,
    note: T('病毒自蝙蝠經中間宿主進入人群；野生動物市場為早期暴露場所。', 'The virus reached people from bats through an intermediate host, with wildlife markets as the early exposure setting.', 'ウイルスはコウモリから中間宿主を経てヒトに入り、初期の曝露の場は野生動物市場でした。') },
  eraRules: {
    unavailable: ['vx.mrna', 'tx.mab', 'dig.tracing', 'vx.update', 'log.ultracold', 'ops.forecast'],
    weakened: { 'dx.pcr': 0.5, 'gen.seq': 0.4, 'tx.repurposed': 0.3, 'rd.start': 0.4 },
    travelScale: 0.85, travelMode: 'jet-air', infoSpeedDays: 1,
    special: { superspreading: true, nosocomialAmplifier: 2.0,
      lateDisclosurePenalty: T('若早期疫情未被及時通報，鄰近節點的偵測延遲與院內感染倍率同時上升。', 'If the early outbreak is not reported promptly, both detection delay in neighbouring nodes and the nosocomial multiplier rise.', '初期の流行を速やかに報告しない場合、近隣ノードの探知の遅れと院内感染の倍率がともに上昇します。') },
    note: T('國際衛生條例的修訂（2005 年）正是這場疫情的產物，故本役尚不可使用 gov.ihr。', 'The revised International Health Regulations of 2005 were a product of this epidemic, so gov.ihr is not available here.', '2005年の国際保健規則改正はこの流行の産物であり、本シナリオではgov.ihrを使用できません。'),
  },
  victory: { primary: T('在全球警示發布後 120 天內使全球每日新增病例歸零，且醫護感染比例低於歷史值。', 'Bring global daily incidence to zero within 120 days of the global alert, with a lower share of infections among health workers than historically.', '世界的警報から120日以内に世界の日々の新規患者をゼロにし、医療従事者の感染割合を史実より低く抑えること。'),
    secondary: [T('沒有任何國家因延遲通報而導致跨境群聚。', 'No cross-border cluster arises from delayed notification.', '報告の遅れによる越境集団発生を一件も生じさせないこと。'),
      T('至少三家大型醫院維持零院內傳播。', 'At least three large hospitals keep nosocomial transmission at zero.', '大規模病院のうち少なくとも三つで院内伝播をゼロに保つこと。')],
    fail: T('病毒在任一人口稠密節點建立持續社區傳播。', 'The virus establishes sustained community transmission in any dense node.', '人口の密集するノードのいずれかで持続的な地域内伝播が成立すること。') },
  historicalOutcome: { cases: T('全球 8,096 例可能病例', '8,096 probable cases worldwide', '世界で8,096例の可能性例'),
    deaths: T('774 例死亡（約 9.6%）', '774 deaths, about 9.6%', '774例の死亡（約9.6%）'),
    duration: T('2002 年 11 月至 2003 年 7 月', 'November 2002 to July 2003', '2002年11月〜2003年7月'),
    uncertainty: T('早期病例的回溯認定有不確定性；部分地區的通報標準在流行中途改變。', 'Retrospective ascription of early cases is uncertain, and in some places the reporting criteria changed during the epidemic.', '初期症例の遡及的な認定には不確実性があり、流行の途中で報告基準が変わった地域もあります。'),
    sources: ['WHO. Summary table of SARS cases by country, 2003'] },
  beats: [
    beat('b.hotel', day(97), T('九樓', 'The Ninth Floor', '九階'), T('一位來自華南的醫師入住某飯店。同一層樓的住客在數日內把病毒帶到三個國家。\n\n一個地點，一天，一條走廊。', 'A doctor from southern China checks into a hotel. Within days, guests from the same floor carry the virus to three countries.\n\nOne place, one day, one corridor.', '華南から来た医師がホテルに投宿します。数日のうちに、同じ階の宿泊客がウイルスを三つの国へ運びました。\n\n一つの場所、一日、一本の廊下。'), { choices: [
      opt('alert', T('立即發布國際警示並追查該樓層所有旅客', 'Issue an international alert at once and trace every guest on that floor', '直ちに国際的な警報を発し、その階の全宿泊客を追跡する'), { seedNodes: -2, intel: +3 }),
      opt('local', T('當作本地事件處理', 'Handle it as a local event', '地域の事案として扱う'), { seedNodes: +3 })] }),
    beat('b.alert', day(116), T('全球警示', 'The Global Alert', '世界的警報'), T('世界衛生組織準備發布旅遊建議。這在當時沒有先例，對受影響地區的經濟衝擊巨大，而且會引發外交反彈。', 'WHO prepares to issue travel advice. There is no precedent; the economic damage to the affected areas will be heavy and the diplomatic reaction sharp.', 'WHOが渡航勧告の発出を準備します。前例はなく、対象地域への経済的打撃は大きく、外交的な反発も必至です。'), { choices: [
      opt('issue', T('發布並說明解除條件', 'Issue it, with the criteria for lifting stated', '発出し、解除の条件も明示する'), { importation: -0.4, diplomacy: -2 }),
      opt('hold', T('暫緩，先談判', 'Hold back and negotiate first', '見送り、まず交渉する'), { importation: +0.3, diplomacy: +1 })] }),
    beat('b.hcw', day(120), T('第一線倒下', 'The Front Line Falls', '第一線が倒れる'), T('插管、抽痰、非侵襲性正壓通氣——會產生飛沫微粒的處置讓醫護成為最高風險族群。有醫院一週內數十名員工發病。', 'Intubation, suctioning, non-invasive ventilation: aerosol-generating procedures put health workers at the highest risk. One hospital loses dozens of staff to illness in a week.', '挿管、吸引、非侵襲的陽圧換気。エアロゾルを生じる処置により、医療従事者が最大のリスク集団となります。ある病院では一週間で数十人の職員が発病しました。'), { choices: [
      opt('ppe', T('全面防護裝備、動線分流、專責病房與訓練', 'Full protective equipment, separated pathways, dedicated wards and training', '完全な防護具、動線の分離、専用病棟、訓練'), { nosocomial: -0.6, cost: 'high' }),
      opt('partial', T('僅加強洗手與口罩', 'Reinforce hand hygiene and masks only', '手指衛生とマスクの強化にとどめる'), { nosocomial: -0.15 })] }),
    beat('b.lab', day(135), T('病原', 'The Agent', '病原体'), T('數個國家的實驗室在競爭與合作之間找到平衡，數週內定出一種新的冠狀病毒。分享序列會讓別人先發表，不分享會讓診斷晚幾週到位。', 'Laboratories in several countries balance competition against collaboration and identify a new coronavirus within weeks. Sharing sequences lets others publish first; not sharing delays diagnostics by weeks.', '複数国の検査室が競争と協力の間で均衡を取り、数週間で新しいコロナウイルスを特定します。配列の共有は他者に先に発表させますが、共有しなければ診断の整備が数週間遅れます。'), { choices: [
      opt('share', T('立即共享序列與檢驗方法', 'Share sequences and assays immediately', '配列と検査法を直ちに共有する'), { dxReadyDays: -14, globalDetection: +3 }),
      opt('hold', T('先確保本國優先權', 'Secure national priority first', 'まず自国の優先権を確保する'), { dxReadyDays: +12, prestige: +1 })] }),
    beat('b.quarantine', day(145), T('隔離的規模', 'The Scale of Quarantine', '隔離の規模'), T('接觸者數以萬計。居家隔離需要送物資、量體溫、處理心理壓力與生計問題；做不到的話，人就會跑。', 'Contacts run into the tens of thousands. Home quarantine requires supplies, temperature checks, attention to distress and to livelihoods. Without those, people leave.', '接触者は数万人に及びます。自宅隔離には物資の配送、体温の確認、心理的苦痛と生計への対応が必要です。それがなければ、人は家を出ます。'), { choices: [
      opt('support', T('提供生活支持與補償，確保隔離可執行', 'Provide support and compensation so that quarantine is possible', '生活支援と補償を行い、隔離を実行可能にする'), { adherence: +3, cost: 'high' }),
      opt('enforce', T('以強制與罰則執行', 'Enforce with penalties', '強制と罰則で実施する'), { adherence: +1, trust: -2, hiding: +2 })] }),
    beat('b.super', day(133), T('超級傳播事件', 'A Superspreading Event', 'スーパースプレッディング'), T('一棟住宅大樓、一間急診、一場聚會——一個人造成數十次感染。平均值在這裡幫不上忙，分布才是重點。', 'A residential block, an emergency department, a gathering: one person infects dozens. Averages do not help here; the distribution is what matters.', '集合住宅、救急外来、集まりの場。一人が数十人に感染させます。ここで平均値は役に立ちません。重要なのは分布です。'), { choices: [
      opt('backward', T('回溯調查感染來源群聚（反向追蹤）', 'Trace backwards to the cluster that infected this case', '感染源となった集団へ遡って調査する（逆向き追跡）'), { clustersFound: +3, r0Effective: -0.4 }),
      opt('forward', T('只做前向接觸者追蹤', 'Trace forward only', '前向きの接触者追跡のみ行う'), { r0Effective: -0.15 })] }),
    beat('b.end', day(215), T('最後一條傳播鏈', 'The Last Chain', '最後の伝播鎖'), T('病例降到個位數。要宣布結束，必須在最後一例之後再等兩個最長潛伏期。\n\n提早宣布，政治上好看；晚一點宣布，疫情真的會結束。', 'Cases fall to single figures. Declaring the end requires waiting two maximum incubation periods after the last case.\n\nAn early declaration looks good. A later one actually ends it.', '患者数が一桁になります。終息を宣言するには、最後の一例から最長潜伏期の二倍を待たねばなりません。\n\n早い宣言は見栄えがよく、遅い宣言は本当に終わらせます。'), { choices: [
      opt('wait', T('等滿兩個潛伏期', 'Wait the full two incubation periods', '潜伏期二回分を待つ'), { recurrence: -2, credibility: +2 }),
      opt('early', T('提早宣布', 'Declare early', '早めに宣言する'), { recurrence: +2, politicalCapital: +2 })] }),
  ],
};

export const H1N1_2009 = {
  id: 'camp.h1n12009', mode: 'global', era: { year: 2009, label: T('國際衛生條例生效後的第一場大流行', 'The first pandemic under the revised International Health Regulations', '改正国際保健規則下で最初のパンデミック') },
  title: T('2009：被說成太大驚小怪的大流行', '2009: The Pandemic Accused of Overreacting', '2009年：大げさだと言われた大流行'),
  subtitle: T('新型流感 A(H1N1)pdm09', 'Pandemic influenza A(H1N1)pdm09', '新型インフルエンザA(H1N1)pdm09'),
  briefing: T(
    '這場大流行有兩條曲線：病毒的，和信任的。\n\n病毒這條相對溫和：整體致死率低於多數季節流感，但年齡分布完全不同——死亡落在孕婦、肥胖者、慢性病患者與原本健康的年輕人身上。以損失的生命年計算，它並不溫和。\n\n信任這條則一路下滑。疫苗在大流行進行中趕製，許多國家的接種開始時高峰已過；接種後的不良事件報導引發恐慌；事後又有人質疑整件事被誇大，以及藥廠的角色。\n\n你要同時做五件事：維持監測與重症照護、談判疫苗與抗病毒藥物、設計優先接種順序、建立不良事件監測、以及在每一次記者會上誠實說出你不知道什麼。\n\n這一役的教訓不在病毒學，在於：當你成功地讓災難沒有發生，沒有人會相信災難本來會發生。',
    'This pandemic has two curves: the virus, and trust.\n\nThe viral curve is comparatively mild. Overall fatality is lower than in many seasonal epidemics, but the age pattern is entirely different: deaths fall on pregnant women, people with obesity or chronic disease, and previously healthy young adults. Counted in years of life lost, it is not mild.\n\nThe curve of trust falls throughout. Vaccine is made during the pandemic and in many countries arrives after the peak; reports of adverse events frighten the public; and afterwards people ask whether the whole thing was exaggerated, and what the manufacturers\' role was.\n\nYou must do five things at once: maintain surveillance and critical care, negotiate for vaccine and antivirals, set priority groups, build adverse event monitoring, and say honestly at every press conference what you do not know.\n\nThe lesson of this campaign is not virological. It is that when you successfully prevent a catastrophe, nobody believes there would have been one.',
    'この大流行には二つの曲線があります。ウイルスの曲線と、信頼の曲線です。\n\nウイルスの曲線は比較的穏やかでした。全体の致死率は多くの季節性流行より低い一方、年齢分布はまったく異なります。死亡は妊婦、肥満のある人、基礎疾患のある人、そして元来健康な若年成人に生じました。失われた生存年数で測れば、穏やかではありません。\n\n信頼の曲線は下がり続けます。ワクチンは流行の最中に作られ、多くの国でピークの後に届きました。接種後の有害事象の報道が不安を広げ、事後には全体が誇張されていたのではないか、製薬企業の役割はどうだったのかという問いも出ます。\n\n同時に五つを行わねばなりません。監視と重症医療の維持、ワクチンと抗ウイルス薬の交渉、優先接種順位の設計、有害事象監視の構築、そして記者会見のたびに「分かっていないこと」を正直に述べること。\n\nこの戦いの教訓はウイルス学ではありません。惨事を防ぐことに成功したとき、惨事が起きえたとは誰も信じない、ということです。'),
  pathogen: {
    name: T('A 型流感病毒 (H1N1)pdm09', 'Influenza A (H1N1)pdm09', 'A型インフルエンザウイルス(H1N1)pdm09'),
    r0: 1.45, r0Range: [1.2, 1.8], latent: 1, incub: 2, infectious: 5, serial: 2.5, presym: 0.3, asymp: 0.3,
    hosp: 0.005, hospDays: 6, ifr: 0.0002, ifrRange: [0.00005, 0.001], ageSkew: -0.2,
    routes: { resp: 0.85, air: 0.07, contact: 0.08, fecal: 0, vector: 0, fluid: 0 },
    season: { amp: 0.4, mode: 'winter' }, waning: 730, noso: 0.08, disp: 0.4,
    note: T('65 歲以上者因過去暴露於相關病毒而有部分保護，是本次大流行年齡分布異常的原因。', 'People over 65 had partial protection from earlier exposure to related viruses, which explains the unusual age pattern.', '65歳以上は過去の関連ウイルスへの曝露により部分的に守られており、これが異例の年齢分布の理由です。'),
    sources: ['Dawood FS et al. Lancet Infect Dis , 2012 (global mortality estimate)', 'Van Kerkhove MD et al. PLoS Med 2011 (risk factors for severe disease)'],
  },
  origin: { country: 'MEX', city: 'Veracruz / Mexico City', startDate: '2009-03-15', seedInf: 50, preDays: 30 },
  eraRules: {
    unavailable: ['vx.mrna', 'tx.mab', 'dig.tracing'],
    weakened: { 'vx.surge': 0.5, 'mfg.scale2': 0.4, 'vx.fractional': 0.5 },
    travelScale: 1.0, travelMode: 'jet-air', infoSpeedDays: 0.5,
    vaccine: { platform: 'egg-based inactivated, with and without adjuvant', minDaysToFirstDose: 170, note: T('疫苗在大流行進行中製造；多數國家的接種開始時第一波已過高峰。', 'Vaccine is produced during the pandemic; in most countries the campaign begins after the first peak.', 'ワクチンは流行中に製造され、多くの国で接種開始は第一波のピーク後になります。') },
    special: { infodemic: true, aefiScrutiny: 2.0, note: T('媒體與社群對不良事件的放大效應，使疫苗信心成為獨立的戰場。', 'Amplification of adverse events in media and online makes vaccine confidence a separate battlefield.', '報道とネットによる有害事象の増幅により、ワクチンへの信頼が独立した戦線となります。') },
  },
  victory: { primary: T('在高峰前完成高風險族群接種，且疫苗信心指標未低於起始值。', 'Vaccinate the high-risk groups before the peak, without vaccine confidence falling below its starting level.', 'ピーク前に高リスク群への接種を終え、ワクチンへの信頼度を開始時より下げないこと。'),
    secondary: [T('抗病毒藥物分配以風險為準且庫存未耗盡。', 'Antivirals are allocated by risk and the stockpile is not exhausted.', '抗ウイルス薬をリスクに応じて配分し、備蓄を枯渇させないこと。'),
      T('至少三個低所得國家獲得疫苗配額。', 'At least three low-income countries receive an allocation.', '低所得国のうち少なくとも三か国にワクチンが配分されること。')],
    fail: T('疫苗信心崩盤，導致後續例行疫苗接種率下降。', 'Vaccine confidence collapses and routine immunisation coverage falls afterwards.', 'ワクチンへの信頼が崩れ、その後の定期接種率が低下すること。') },
  historicalOutcome: { cases: T('全球廣泛流行，實驗室確診數遠低於實際感染數', 'Worldwide; laboratory-confirmed cases far below true infections', '世界的に流行。検査確定数は実際の感染をはるかに下回る'),
    deaths: T('首年全球死亡估計約 284,000（區間約 151,700 至 575,400），含呼吸道死亡約 201,200', 'About 284,000 deaths worldwide in the first year (range roughly 151,700 to 575,400), of which about 201,200 respiratory', '初年の世界の死亡は約284,000人と推計（幅は約151,700〜575,400）。うち呼吸器死亡が約201,200人'),
    duration: T('2009 年 4 月至 2010 年 8 月（世界衛生組織宣告進入大流行後期）', 'April 2009 to August 2010, when WHO declared the post-pandemic period', '2009年4月〜2010年8月（WHOがポストパンデミック期を宣言）'),
    uncertainty: T('確診數嚴重低估實際感染；死亡估計高度依賴建模假設。', 'Confirmed counts greatly understate infections, and mortality estimates depend heavily on modelling assumptions.', '確定数は実際の感染を大きく下回り、死亡推計はモデルの仮定に強く依存します。'),
    sources: ['Dawood FS et al. Lancet Infect Dis 2012', 'WHO. Pandemic (H1N1) 2009 updates'] },
  beats: [
    beat('b.declare', day(88), T('要不要宣布大流行', 'Whether to Declare a Pandemic', 'パンデミックを宣言するか'), T('依定義，病毒已在多個區域持續社區傳播。宣布會啟動合約、預算與公眾警覺，也會被指為製造恐慌。', 'By definition the virus is in sustained community transmission in several regions. Declaring triggers contracts, budgets and public alertness, and invites the charge of manufacturing fear.', '定義上、ウイルスは複数の地域で持続的な地域内伝播に入っています。宣言は契約と予算と市民の警戒を起動し、同時に不安を煽っているとの非難も招きます。'), { choices: [
      opt('declare', T('依定義宣布，並同時說明嚴重度評估', 'Declare by the definition, and publish the severity assessment alongside', '定義どおり宣言し、同時に重症度の評価も示す'), { preparedness: +3, criticism: +2 }),
      opt('delay', T('延後宣布', 'Delay the declaration', '宣言を遅らせる'), { preparedness: -2, criticism: -1 })] }),
    beat('b.school', day(50), T('學校是放大器', 'Schools Are the Amplifier', '学校という増幅装置'), T('校園群聚出現。班級停課的規則必須簡單到學校自己能判斷，而且要寫明解除條件。', 'School clusters appear. The closure rule must be simple enough for schools to apply themselves, and must say when it ends.', '学校での集団発生が起きます。休業の基準は学校が自ら判断できるほど単純で、解除の条件も明記されねばなりません。'), { choices: [
      opt('rule', T('訂定明確的班級停課門檻與天數', 'Set an explicit class-level threshold and duration', '学級休業の明確な基準と日数を定める'), { transmission: -0.15, confusion: -2 }),
      opt('discretion', T('交由各校自行決定', 'Leave it to each school', '各校の裁量に委ねる'), { confusion: +3 })] }),
    beat('b.antiviral', day(110), T('抗病毒藥物的門檻', 'The Threshold for Antivirals', '抗ウイルス薬の基準'), T('放寬到所有流感樣症狀，庫存會在高峰前耗盡並催生抗藥性；收緊，高風險者會錯過黃金四十八小時。', 'Open them to everyone with influenza-like illness and the stockpile is gone before the peak, with resistance to follow; restrict them and the high-risk miss the first forty-eight hours.', 'すべてのインフルエンザ様症状に広げれば備蓄はピーク前に尽き、耐性も生じます。絞れば高リスク群が最初の四十八時間を逃します。'), { choices: [
      opt('risk', T('以風險為準並公告條件', 'Allocate by risk, with the criteria published', 'リスクに基づき配分し、条件を公表する'), { stockpileLife: +2, deaths: -0.1 }),
      opt('wide', T('全面放寬', 'Open access', '全面的に開放する'), { stockpileLife: -3, resistance: +1 })] }),
    beat('b.vaccine', day(200), T('疫苗到了，高峰過了', 'The Vaccine Arrives, the Peak Has Passed', 'ワクチンが届き、ピークは過ぎている'), T('第一批疫苗在第一波高峰之後抵達。現在的問題是：還要不要打？要打給誰？', 'The first doses arrive after the first peak. The question now is whether to vaccinate at all, and whom.', '最初のワクチンは第一波のピーク後に届きます。問いは、今なお接種するのか、誰にするのかです。'), { choices: [
      opt('continue', T('繼續接種，為第二波與高風險族群', 'Continue, for the second wave and the high-risk', '第二波と高リスク群のため接種を続ける'), { secondWave: -0.25, criticism: +1 }),
      opt('stop', T('停止接種計畫', 'Stop the campaign', '接種事業を中止する'), { secondWave: +0.2, wastedStock: +2 })] }),
    beat('b.aefi', day(240), T('一則新聞', 'One News Item', '一つの報道'), T('一位接種者在接種後死亡。調查需要時間，而電視不會等。', 'Someone dies after vaccination. The inquiry takes time, and television does not wait.', '接種後に死亡した人が出ます。調査には時間がかかり、テレビは待ってくれません。'), { choices: [
      opt('open', T('立即說明調查流程、預告時程、同時公布分母', 'Explain the process at once, give a timetable, publish the denominator', '直ちに調査の手順を説明し、時期を予告し、分母も公表する'), { vaccineConfidence: +2, uptake: +1 }),
      opt('silent', T('等調查結果再說', 'Wait for the result', '結果が出るまで待つ'), { vaccineConfidence: -3, rumor: +3 })] }),
    beat('b.equity', day(215), T('富國先拿', 'The Rich Countries First', '富裕国が先に'), T('高所得國家的預購合約吃掉大部分產能。捐出一部分配額會推遲本國接種，不捐則讓整場大流行多燒幾個月。', 'Advance purchase agreements in high-income countries absorb most of the capacity. Donating part of an allocation delays your own campaign; not donating lets the pandemic burn months longer elsewhere.', '高所得国の事前購入契約が生産能力の大半を占めます。配分の一部を提供すれば自国の接種は遅れ、提供しなければ流行は他地域で数か月長く燃え続けます。'), { choices: [
      opt('donate', T('捐出一定比例配額', 'Donate a share of the allocation', '配分の一定割合を提供する'), { globalBurden: -0.2, domesticPolitics: -2 }),
      opt('keep', T('保留全部配額', 'Keep it all', 'すべて保持する'), { globalBurden: +0.15 })] }),
    beat('b.aftermath', day(480), T('事後的審判', 'The Reckoning Afterwards', '事後の審判'), T('調查委員會質疑：嚴重度被高估了嗎？與藥廠的關係透明嗎？\n\n你如何回答，將決定下一次還有沒有人願意聽你的建議。', 'An inquiry asks whether severity was overstated and whether relations with manufacturers were transparent.\n\nHow you answer decides whether anyone listens to you next time.', '調査委員会が問います。重症度は過大に見積もられていなかったか。製薬企業との関係は透明だったか。\n\nその答え方が、次にあなたの助言が聞かれるかどうかを決めます。'), { choices: [
      opt('honest', T('公開決策依據、不確定性與事後證據，並承認誤判之處', 'Publish the basis, the uncertainty and the later evidence, and admit what was got wrong', '判断の根拠、不確実性、事後の証拠を公開し、誤りも認める'), { longTermTrust: +3 }),
      opt('defend', T('全面辯護既有決策', 'Defend every decision', 'すべての判断を擁護する'), { longTermTrust: -3 })] }),
  ],
};

export const EBOLA_2014 = {
  id: 'camp.ebola2014', mode: 'regional', era: { year: 2014, label: T('西非三國', 'Three countries of West Africa', '西アフリカ三か国') },
  title: T('2014：燒了兩年的火', '2014: A Fire That Burned Two Years', '2014年：二年燃え続けた火'),
  subtitle: T('西非伊波拉疫情', 'The West African Ebola epidemic', '西アフリカのエボラ流行'),
  briefing: T(
    '伊波拉病毒以前只在中非的偏遠村落出現，疫情總是燒完就熄。這一次不同：它出現在三國交界、人口流動頻繁、醫療體系脆弱、而且剛經歷戰亂的地區。\n\n這種病毒的傳播途徑其實很窄：接觸病人的體液、照顧病人、處理遺體。它不會像流感那樣在空氣中飄。這代表疫情完全可以被阻斷——只要人們願意把病人交出來。\n\n而這正是最難的部分。當救護車把人載走、再也沒有回來，當葬禮不能依照傳統舉行，當穿著防護衣的人看起來不像人——社區會把病人藏起來，會攻擊醫療隊。防疫在這裡不是技術問題，是信任問題。\n\n國際反應遲了好幾個月。等到病例呈指數成長、首都淪陷、醫護大量死亡，世界才真的動起來。\n\n真正終結疫情的，是在地的追蹤員、安全又體面的喪葬方式、社區領袖的參與，以及最後趕上的疫苗試驗。',
    'Ebola had appeared only in remote villages in central Africa, and its outbreaks always burned out. This time is different: it emerges where three countries meet, where people move constantly, where health systems are fragile and war is recent.\n\nThe virus\'s routes are in fact narrow: contact with a patient\'s body fluids, nursing the sick, handling the dead. It does not drift through the air. So the epidemic can be stopped entirely, provided people are willing to give up their sick.\n\nThat is the hard part. When an ambulance takes someone away and nobody comes back, when funerals cannot follow tradition, when the figures in protective suits do not look human, communities hide their patients and attack the teams. Here, control is not a technical problem but a problem of trust.\n\nThe international response is months late. Only when cases grow exponentially, capitals are affected and health workers die in numbers does the world truly move.\n\nWhat ends it is local tracers, safe and dignified burial, the involvement of community leaders, and a vaccine trial that arrives just in time.',
    'エボラウイルスはこれまで中央アフリカの僻村にのみ現れ、流行はいつも燃え尽きて終わりました。今回は違います。三国の境が接し、人の往来が絶えず、医療体制は脆く、戦乱の記憶も新しい地域に現れたのです。\n\nこのウイルスの経路はむしろ狭いものです。患者の体液との接触、看病、遺体の取り扱い。空気を漂うことはありません。つまり、人々が病者を委ねてくれるなら、流行は完全に断ち切れます。\n\nそこが最も難しいのです。救急車が人を連れ去り、二度と戻らない。葬儀を伝統どおりに行えない。防護服の姿は人に見えない。そうなれば地域は患者を隠し、医療班を攻撃します。ここでの対策は技術の問題ではなく、信頼の問題です。\n\n国際的な対応は数か月遅れました。患者が指数的に増え、首都が陥り、医療従事者が次々に亡くなって初めて、世界は本当に動きます。\n\n流行を終わらせたのは、地元の追跡員、安全で尊厳ある埋葬、地域指導者の参画、そして間に合ったワクチン試験でした。'),
  pathogen: {
    name: T('札伊爾型伊波拉病毒', 'Zaire ebolavirus', 'ザイール型エボラウイルス'),
    r0: 1.8, r0Range: [1.4, 2.7], latent: 5, incub: 9, infectious: 7, serial: 15, presym: 0, asymp: 0.03,
    hosp: 0.7, hospDays: 14, ifr: 0.45, ifrRange: [0.35, 0.7], ageSkew: 0,
    routes: { resp: 0, air: 0, contact: 0.45, fecal: 0.05, vector: 0, fluid: 0.5 },
    season: { amp: 0, mode: 'none' }, waning: 0, noso: 0.45, disp: 0.7,
    note: T('遺體在死亡後具高度傳染性；傳統喪葬是重要的傳播場域，也是最敏感的介入點。', 'Bodies are highly infectious after death; traditional funerals are a major transmission setting and the most sensitive point of intervention.', '遺体は死後も強い感染性を持ちます。伝統的な葬送は主要な伝播の場であり、最も慎重を要する介入点です。'),
    sources: ['WHO Ebola Response Team. N Engl J Med , 2014', 'WHO. Ebola situation reports, 2014-2016'],
  },
  origin: { country: 'GIN', city: 'Guéckédou (forest region)', startDate: '2013-12-26', seedInf: 1, preDays: 90,
    note: T('指標個案為一名幼童，初期疫情被誤認為其他發熱疾病達數月。', 'The index case was a young child, and for months the outbreak was mistaken for other febrile illnesses.', '指標症例は幼い子どもで、流行は数か月のあいだ別の熱性疾患と誤認されました。') },
  eraRules: {
    unavailable: ['vx.mrna', 'tx.antiviral'],
    weakened: { 'hs.surge': 0.3, 'surv.upgrade': 0.35, 'dx.pcr': 0.4, 'dig.tracing': 0.2, 'hs.oxygen': 0.25, 'tx.mab': 0.2 },
    travelScale: 0.35, travelMode: 'road-air', infoSpeedDays: 2,
    special: { communityTrust: { weight: 3.0, note: T('社區信任是本役的核心變數：信任低時，病例會從系統中消失而非減少。', 'Community trust is the central variable here: when it is low, cases vanish from the system rather than decline.', '本シナリオの中心変数は地域の信頼です。信頼が低いとき、患者は減るのではなく、系統から見えなくなります。') },
      safeBurial: { enabled: true, effect: -0.3 }, hcwMortality: 2.5,
      ringVaccineTrialFromDay: 450 },
  },
  victory: { primary: T('三國連續 42 天無新增病例，且醫護死亡低於歷史值。', 'Forty-two days without a case in all three countries, with fewer health worker deaths than historically.', '三か国すべてで42日間新規患者が出ず、医療従事者の死亡を史実より抑えること。'),
    secondary: [T('安全且有尊嚴的喪葬覆蓋率達八成以上。', 'Safe and dignified burial covers more than eighty per cent of deaths.', '安全で尊厳ある埋葬が死亡の八割以上をカバーすること。'),
      T('沒有任何醫療隊因社區衝突而撤離。', 'No team withdraws because of community conflict.', '地域との衝突により撤退する班が一つもないこと。')],
    fail: T('疫情擴散至任一首都並持續三個月以上，或國際援助在社區信任崩潰後才到達。', 'The epidemic reaches a capital and persists for more than three months, or international help arrives only after community trust has collapsed.', '流行が首都に達して三か月以上続くか、地域の信頼が崩れた後に国際的支援が到着すること。') },
  historicalOutcome: { cases: T('約 28,600 例（幾內亞、賴比瑞亞、獅子山合計，含疑似與可能病例）', 'About 28,600 cases in Guinea, Liberia and Sierra Leone, including suspected and probable', '約28,600例（ギニア、リベリア、シエラレオネの合計、疑い例・可能性例を含む）'),
    deaths: T('約 11,300 例死亡', 'About 11,300 deaths', '約11,300例の死亡'),
    duration: T('2013 年 12 月至 2016 年，多次反覆', 'December 2013 to 2016, with repeated flare-ups', '2013年12月〜2016年、再燃を繰り返す'),
    uncertainty: T('疫情高峰期的通報嚴重不足，真實病例與死亡數高於統計；安全喪葬與社區參與的個別貢獻難以分離量化。', 'Reporting was badly incomplete at the peak, so true cases and deaths exceed the counts; the separate contributions of safe burial and community engagement are hard to quantify.', 'ピーク時の報告は著しく不完全で、実際の患者・死亡は集計を上回ります。安全な埋葬と地域参画それぞれの寄与を分離して定量することは困難です。'),
    sources: ['WHO. Ebola situation report, 2016', 'WHO Ebola Response Team. N Engl J Med 2014 and 2016', 'Henao-Restrepo AM et al. Lancet 2017 (Ebola ça suffit ring vaccination trial)'] },
  beats: [
    beat('b.miss', day(86), T('被錯過的三個月', 'The Three Months That Were Missed', '見過ごされた三か月'), T('最初的病例被當成瘧疾、拉薩熱、霍亂。等到確認是伊波拉，病毒已經越過兩道國界。', 'The first cases are taken for malaria, Lassa fever, cholera. By the time Ebola is confirmed the virus has crossed two borders.', '最初の患者はマラリア、ラッサ熱、コレラと見なされます。エボラと確認されたときには、ウイルスは二つの国境を越えていました。'), { choices: [
      opt('invest', T('立即投入實驗室與疫調能量到邊境地區', 'Put laboratory and field capacity into the border districts at once', '直ちに検査と疫学調査の能力を国境地域へ投入する'), { detectionDelay: -20, cost: 'high' }),
      opt('capital', T('資源集中首都', 'Concentrate resources in the capital', '資源を首都に集中する'), { detectionDelay: +15 })] }),
    beat('b.funeral', day(110), T('葬禮', 'The Funeral', '葬送'), T('傳統喪葬要清洗與觸碰遺體。禁止它，等於禁止家屬向親人告別；不禁止，一場葬禮可以感染數十人。', 'Traditional burial means washing and touching the body. To forbid it is to forbid a family to say goodbye; to permit it is to let one funeral infect dozens.', '伝統的な葬送は遺体を洗い、触れることを伴います。禁じれば家族は別れを告げられず、認めれば一つの葬儀が数十人を感染させます。'), { choices: [
      opt('dignified', T('與宗教與社區領袖共同設計「安全且有尊嚴」的喪葬方式', 'Design safe and dignified burial together with religious and community leaders', '宗教・地域の指導者とともに「安全で尊厳ある」埋葬の方法を設計する'), { transmission: -0.3, trust: +3, timeNeeded: +14 }),
      opt('ban', T('直接禁止傳統喪葬', 'Simply forbid traditional burial', '伝統的な葬送を単純に禁止する'), { transmission: -0.15, trust: -4, hiding: +3 })] }),
    beat('b.hide', day(150), T('消失的病人', 'The Patients Who Vanish', '消えた患者'), T('通報數下降了。可是葬禮變多了。\n\n曲線下降有兩種原因，而你必須分辨是哪一種。', 'Notifications fall. But funerals increase.\n\nA falling curve has two possible causes, and you must know which one this is.', '届出が減ります。しかし葬儀は増えています。\n\n曲線の低下には二つの原因がありえます。どちらなのかを見分けねばなりません。'), { choices: [
      opt('community', T('派在地追蹤員進入社區，先傾聽再登記', 'Send local tracers into the community, to listen before they register', '地元の追跡員を地域へ送り、登記の前にまず耳を傾ける'), { trueDetection: +3, trust: +2 }),
      opt('police', T('以公權力強制搜查', 'Search with the force of the state', '公権力により強制的に捜索する'), { trueDetection: -2, trust: -4, violence: +3 })] }),
    beat('b.beds', day(240), T('床位的算術', 'The Arithmetic of Beds', '病床の算術'), T('治療中心的床位不足，等待的病人在家裡感染全家。蓋一間中心要數週，而病例每三週翻倍。', 'There are not enough beds, and patients waiting at home infect their families. A treatment centre takes weeks to build, and cases double every three weeks.', '治療センターの病床が足りず、待っている患者が家族に感染させます。センターの建設には数週間かかり、患者は三週間ごとに倍になります。'), { choices: [
      opt('community_care', T('同步設置社區照護單位與居家防護包，不等大型中心完工', 'Set up community care units and home protection kits without waiting for the large centres', '大規模センターの完成を待たず、地域のケア拠点と家庭用の防護キットを整える'), { transmission: -0.25, deathsEarly: -0.1 }),
      opt('wait', T('集中資源蓋大型治療中心', 'Concentrate on building the large centres', '大規模センターの建設に資源を集中する'), { transmission: -0.1, delay: +21 })] }),
    beat('b.hcw', day(225), T('醫護的名字', 'The Names of the Health Workers', '医療従事者の名前'), T('醫師與護理人員大量感染死亡。每死一位醫護，這個國家失去的是數年內無法補回的能力。', 'Doctors and nurses are infected and die in numbers. Each death costs the country a capacity it cannot replace for years.', '医師と看護師が次々に感染し、亡くなります。一人の死は、その国が数年では取り戻せない能力の喪失です。'), { choices: [
      opt('protect', T('防護裝備、訓練、分診動線與足額薪資同時到位', 'Protective equipment, training, triage pathways and full pay, all at once', '防護具、訓練、トリアージ動線、十分な給与を同時に整える'), { hcwDeaths: -0.5, systemSurvival: +3 }),
      opt('appeal', T('以精神號召留住人力', 'Appeal to duty to keep staff at their posts', '使命感に訴えて人員を引き留める'), { hcwDeaths: +0.3, attrition: +3 })] }),
    beat('b.international', day(270), T('世界終於動了', 'The World Finally Moves', '世界がようやく動く'), T('國際援助大量到達。問題變成協調：誰負責哪一區、誰的資料系統、誰的規則。\n\n援助若不協調，會製造新的混亂。', 'International assistance arrives in volume, and the problem becomes coordination: who covers which district, whose data system, whose rules.\n\nUncoordinated help creates its own disorder.', '国際的な支援が大量に到着し、問題は調整へ移ります。どの地区を誰が担うのか、誰のデータ体系か、誰の規則か。\n\n調整されない支援は、新たな混乱を生みます。'), { choices: [
      opt('national', T('由當地政府主導分區與資料標準', 'Let the national authorities lead on districts and data standards', '地区分担とデータ標準は当該国政府が主導する'), { efficiency: +2, sovereignty: +3 }),
      opt('parallel', T('各援助方各自運作', 'Let each agency run its own operation', '各支援機関がそれぞれ運用する'), { efficiency: -2, duplication: +3 })] }),
    beat('b.ring', day(452), T('最後趕上的疫苗', 'The Vaccine That Arrived in Time', '間に合ったワクチン'), T('一種疫苗進入圍堵接種試驗：為每一位病例的接觸者與接觸者的接觸者接種。這既是研究，也是防疫。', 'A vaccine enters a ring vaccination trial: every contact of a case, and every contact of those contacts, is offered a dose. It is research and control at once.', 'あるワクチンが封じ込め接種の試験に入ります。各患者の接触者と、その接触者にも接種する。研究であり、同時に対策でもあります。'), { choices: [
      opt('trial', T('在倫理審查與社區同意下推行圍堵接種試驗', 'Run the ring trial under ethical review and community consent', '倫理審査と地域の同意のもとで封じ込め接種試験を実施する'), { tailChains: -0.5, evidence: +3 }),
      opt('skip', T('不在疫情中做試驗', 'Do not run trials during an epidemic', '流行中に試験は行わない'), { tailChains: +0.2, evidence: -3 })] }),
    beat('b.tail', day(620), T('四十二天', 'Forty-two Days', '四十二日間'), T('疫情尾聲最磨人：每次快要數滿四十二天，就冒出一例。有些來自倖存者體內持續存在的病毒。\n\n結束不是一條線，是一連串必須重新開始的倒數。', 'The tail is the most wearing part: each time the count nears forty-two days, another case appears. Some arise from virus persisting in survivors.\n\nThe end is not a line but a series of countdowns that must start again.', '流行の終盤が最もこたえます。四十二日に届きかけるたび、新たな一例が出る。生存者の体内に残ったウイルスに由来するものもあります。\n\n終わりは一本の線ではなく、やり直しの続く秒読みの連なりです。'), { choices: [
      opt('survivors', T('建立倖存者照護與追蹤計畫，兼顧健康與汙名', 'Set up survivor care and follow-up, addressing health and stigma together', '生存者のケアと追跡の計画を立て、健康と偏見の双方に対処する'), { flareups: -0.4, stigma: -2 }),
      opt('close', T('宣布結束並收隊', 'Declare the end and stand down', '終息を宣言して撤収する'), { flareups: +0.4 })] }),
  ],
};

export const MERS_KOREA_2015 = {
  id: 'camp.merskorea2015', mode: 'national', era: { year: 2015, label: T('高度發展的醫療體系', 'A highly developed health system', '高度に発達した医療体制') },
  title: T('2015：一個病人，四家醫療機構', '2015: One Patient, Four Facilities', '2015年：一人の患者、四つの医療機関'),
  subtitle: T('韓國中東呼吸症候群冠狀病毒疫情', 'The MERS coronavirus outbreak in the Republic of Korea', '韓国におけるMERSコロナウイルスの流行'),
  briefing: T(
    '一位從中東返國的旅客發燒。他在九天之內走過四家醫療機構，才被診斷出來。\n\n這個國家有世界一流的醫療設備、充足的病床與高度可近性——而這些優點，在這場疫情裡全部反過來傷害了它。急診室擁擠、多人病房、陪病與探病文化、「逛醫院」尋求第二意見的習慣，讓一種原本不易人傳人的病毒，在醫院裡接連引爆。\n\n你的主要戰場不在社區，而在急診室與病房。真正的防線是：旅遊史詢問、及早分流、單人隔離、接觸者追蹤，以及決定要不要公布醫院名稱——這個決定會同時影響疫情控制與數以千計的人的生計。\n\n這場疫情最終以近兩百例、數十人死亡、上萬人被隔離收場，並促成整個國家的感染管制改革。',
    'A traveller returning from the Middle East has a fever. He passes through four health facilities in nine days before anyone makes the diagnosis.\n\nThis country has first-class equipment, ample beds and remarkable accessibility, and in this outbreak every one of those strengths turns against it. Crowded emergency departments, multi-bed rooms, the custom of family members staying and visiting, the habit of shopping between hospitals for a second opinion: all of it lets a virus that does not transmit easily between people detonate repeatedly inside hospitals.\n\nYour battlefield is not the community but the emergency room and the ward. The real defences are asking about travel, early triage, single-room isolation, contact tracing, and the decision whether to name the hospitals, which affects both control of the outbreak and the livelihoods of thousands.\n\nIt ends with nearly two hundred cases, dozens of deaths, more than sixteen thousand quarantined, and a national reform of infection control.',
    '中東から帰国した旅行者が発熱します。診断がつくまでの九日間に、四つの医療機関を回っていました。\n\nこの国には世界有数の設備と十分な病床、高い受診のしやすさがあります。そしてこの流行では、その長所のすべてが裏目に出ます。混雑した救急、多床室、家族が付き添い見舞う文化、第二の意見を求めて病院を渡り歩く習慣。これらが、本来ヒトからヒトへはうつりにくいウイルスを、病院のなかで次々に爆発させました。\n\n主戦場は地域ではなく、救急外来と病棟です。本当の防衛線は、渡航歴の聴取、早期のトリアージ、個室隔離、接触者追跡、そして病院名を公表するかどうかの判断です。その判断は流行の制御と、数千人の生計の双方に関わります。\n\n最終的に二百例近く、数十人の死亡、一万六千人を超える隔離を経て、国全体の感染管理改革につながりました。'),
  pathogen: {
    name: T('MERS 冠狀病毒', 'MERS coronavirus', 'MERSコロナウイルス'),
    r0: 0.8, r0Range: [0.4, 1.3], latent: 3, incub: 5, infectious: 9, serial: 7, presym: 0.05, asymp: 0.2,
    hosp: 0.75, hospDays: 18, ifr: 0.2, ifrRange: [0.15, 0.4], ageSkew: 1,
    routes: { resp: 0.45, air: 0.1, contact: 0.45, fecal: 0, vector: 0, fluid: 0 },
    season: { amp: 0, mode: 'none' }, waning: 0, noso: 0.85, disp: 1.3,
    note: T('在社區幾乎不傳播，在醫院卻能大規模擴散；本役的有效再生數幾乎完全由感染管制決定。', 'It barely spreads in the community and spreads widely in hospitals; here the effective reproduction number is set almost entirely by infection control.', '地域ではほとんど伝播せず、病院では大きく広がります。本シナリオの実効再生産数は、ほぼ感染管理のみで決まります。'),
    sources: ['Korea Centers for Disease Control and Prevention. Osong Public Health Res Perspect , 2015', 'Cowling BJ et al. Euro Surveill , 2015'],
  },
  origin: { country: 'KOR', city: 'Seoul metropolitan area', startDate: '2015-05-11', seedInf: 1, preDays: 9,
    note: T('指標個案有中東旅遊史，確診前曾於多家醫療機構就醫。', 'The index case had travelled in the Middle East and attended several facilities before diagnosis.', '指標症例は中東への渡航歴があり、診断前に複数の医療機関を受診していました。') },
  eraRules: {
    unavailable: ['vx.mrna', 'vx.vector', 'vx.inact', 'vax.campaign', 'tx.antiviral'],
    weakened: { 'tx.mab': 0.2, 'rd.start': 0.3 },
    travelScale: 0.9, travelMode: 'jet-air', infoSpeedDays: 0.3,
    special: { nosocomialDominant: true, hospitalShopping: { enabled: true, effect: +0.4 },
      caregiverCulture: { enabled: true, effect: +0.3, note: T('陪病與探病人數是可調整的參數，也是最敏感的社會介入。', 'The number of family carers and visitors is an adjustable parameter and the most socially sensitive intervention.', '付き添いと見舞いの人数は調整可能な変数であり、社会的に最も繊細な介入点です。') },
      disclosure: { hospitalNames: 'player-decision' } },
    note: T('沒有疫苗、沒有特效藥：本役的全部槓桿在偵測速度與感染管制。', 'No vaccine and no specific treatment: every lever here is speed of detection and infection control.', 'ワクチンも特効薬もありません。本シナリオの梃子はすべて、探知の速さと感染管理にあります。'),
  },
  victory: { primary: T('在 60 天內終止傳播，且院內感染占比低於歷史值。', 'End transmission within 60 days, with a lower nosocomial share than historically.', '60日以内に伝播を終息させ、院内感染の割合を史実より低く抑えること。'),
    secondary: [T('沒有任何醫院因疫情而完全關閉。', 'No hospital closes completely because of the outbreak.', '流行により完全に閉鎖される病院が一つもないこと。'),
      T('隔離人數低於歷史值的一半，且隔離者獲得支持。', 'Fewer than half as many people are quarantined as historically, and those quarantined are supported.', '隔離人数を史実の半分未満に抑え、隔離された人を支援すること。')],
    fail: T('病毒進入長期照護機構或產生社區傳播鏈。', 'The virus enters a long-term care facility or establishes a community chain.', 'ウイルスが長期療養施設に入るか、地域での伝播鎖が成立すること。') },
  historicalOutcome: { cases: T('186 例確診', '186 confirmed cases', '確定186例'),
    deaths: T('38 例死亡', '38 deaths', '38例の死亡'),
    duration: T('2015 年 5 月至 7 月；超過 16,000 人被隔離', 'May to July , 2015 more than 16,000 people quarantined', '2015年5月〜7月。16,000人を超える隔離'),
    uncertainty: T('院內感染占比極高，但各醫院的個別貢獻與隔離措施的邊際效益難以精確拆分。', 'The nosocomial share was very high, but the contribution of individual hospitals and the marginal benefit of quarantine are hard to separate precisely.', '院内感染の割合は極めて高いものの、各病院の寄与や隔離の限界的効果を正確に分けることは困難です。'),
    sources: ['KCDC. Osong Public Health Res Perspect , 2015', 'WHO. MERS-CoV situation reports, Republic of Korea, 2015'] },
  beats: [
    beat('b.travel', day(9), T('沒有被問的問題', 'The Question Not Asked', '問われなかった質問'), T('病人四度就醫，沒有人問他去過哪裡。旅遊史是一個不花錢的檢驗項目，但必須有人記得問。', 'The patient attends four times and nobody asks where he has been. Travel history is a free diagnostic test, and somebody has to remember to take it.', '患者は四度受診しましたが、どこへ行ったかを誰も尋ねませんでした。渡航歴は費用のかからない検査ですが、誰かが問うことを覚えていなければなりません。'), { choices: [
      opt('mandate', T('全國急診強制詢問並記錄旅遊史，納入病歷欄位', 'Make travel history compulsory and recorded in every emergency department', '全国の救急で渡航歴の聴取と記録を義務づけ、カルテ項目に組み込む'), { detectionDelay: -5, cost: 'low' }),
      opt('remind', T('發函提醒', 'Send a reminder circular', '注意喚起の文書を出す'), { detectionDelay: -1 })] }),
    beat('b.er', day(17), T('急診室的那一天', 'That Day in the Emergency Department', '救急外来のあの日'), T('一位已經發病的病人在擁擠的急診待了將近三天。那間急診後來產生數十例感染。', 'A patient already ill waits nearly three days in a crowded emergency department. Dozens of infections later trace to that room.', '発病済みの患者が、混雑した救急で三日近く待ちます。その場からのちに数十例の感染が生じました。'), { choices: [
      opt('triage', T('建立呼吸道症狀分流區與單人隔離空間', 'Create a respiratory triage area and single isolation rooms', '呼吸器症状のトリアージ区域と個室隔離の空間を設ける'), { nosocomial: -0.5, cost: 'high' }),
      opt('later', T('等確診後再隔離', 'Isolate after diagnosis', '確定後に隔離する'), { nosocomial: +0.4 })] }),
    beat('b.disclose', day(27), T('要不要公布醫院名稱', 'Whether to Name the Hospitals', '病院名を公表するか'), T('不公布，去過那些醫院的人不知道自己該監測；公布，醫院門可羅雀，員工與病人同時受害。\n\n而資訊會在社群上先流出去，往往是錯的版本。', 'Without names, people who were there do not know to watch themselves. With names, the hospitals empty and both staff and patients suffer.\n\nAnd the information will leak online first, usually in a wrong version.', '公表しなければ、そこにいた人は自分を観察すべきと分かりません。公表すれば病院から人が消え、職員も患者も打撃を受けます。\n\nそして情報は先にネットへ流れます。多くは誤った形で。'), { choices: [
      opt('disclose', T('公布名單並同步說明風險期間與該怎麼做', 'Publish the list, with the risk period and what to do', '名簿を公表し、該当期間と取るべき行動も併せて示す'), { detection: +3, trust: +2, hospitalEconomy: -3 }),
      opt('withhold', T('不公布', 'Withhold', '公表しない'), { rumor: +3, detection: -2, trust: -3 })] }),
    beat('b.quarantine', day(32), T('一萬六千人', 'Sixteen Thousand People', '一万六千人'), T('接觸者隔離規模迅速擴大。隔離有效，但必須配套：送餐、薪資補償、醫療諮詢、心理支持。', 'The number quarantined grows fast. Quarantine works, and it requires support: food, lost wages, medical advice, counselling.', '隔離の対象が急速に膨らみます。隔離は有効ですが、支えが要ります。食事、休業補償、医療相談、心理的支援。'), { choices: [
      opt('support', T('全面配套支持', 'Provide the full package of support', '支援を全面的に整える'), { adherence: +3, cost: 'high' }),
      opt('bare', T('只下隔離命令', 'Issue the orders only', '隔離の命令のみを出す'), { adherence: -2, violations: +3 })] }),
    beat('b.shopping', day(30), T('逛醫院', 'Hospital Shopping', '病院の渡り歩き'), T('有病人在被匡列後仍前往其他醫院求診。要限制就醫自由，是極為敏感的決定。', 'A contact under monitoring goes to another hospital for a second opinion. Restricting access to care is an extremely sensitive decision.', '観察対象となった人が、別の病院へ受診に行きます。受診の自由を制限するのは、きわめて繊細な判断です。'), { choices: [
      opt('link', T('建立就醫時可即時查詢的接觸者與旅遊史資訊系統', 'Build a system so that contact and travel information is visible at the point of care', '受診時に接触者情報と渡航歴を即時照会できる仕組みを作る'), { detection: +3, privacyConcern: +2 }),
      opt('ask', T('僅以勸導處理', 'Rely on advice alone', '勧奨にとどめる'), { leakChains: +2 })] }),
    beat('b.close', day(34), T('關閉一家醫院', 'Closing a Hospital', 'ある病院を閉じる'), T('一家大型醫院內部已有多條傳播鏈。全面關閉可以阻斷，但數千名病人要轉出，其中有人等不起。', 'A large hospital has several internal chains. Closing it would interrupt them, but thousands of patients must be transferred and some cannot wait.', '大規模病院の内部に複数の伝播鎖があります。閉鎖すれば断ち切れますが、数千人の患者を転院させねばならず、待てない人もいます。'), { choices: [
      opt('cohort', T('分區分流、分艙分流，保留必要醫療', 'Cohort and zone within the hospital, keeping essential care running', '院内を区画・分離し、必要な医療は維持する'), { chains: -0.4, continuity: +2 }),
      opt('shut', T('全面關閉', 'Close it entirely', '全面的に閉鎖する'), { chains: -0.5, patientHarm: +3 })] }),
    beat('b.reform', day(80), T('之後', 'Afterwards', 'そののち'), T('疫情結束。現在要決定：把急診分流、陪病制度、病房密度與感染管制人力的改革寫進制度，還是讓它回到原狀。', 'The outbreak ends. Now to decide whether to write triage, carer policy, ward density and infection control staffing into the system, or let things return as they were.', '流行が終わります。救急のトリアージ、付き添いの制度、病床密度、感染管理の人員を制度に書き込むか、元に戻すかを決めるときです。'), { choices: [
      opt('reform', T('立法與投資，建立感染管制常設能量', 'Legislate and invest, with permanent infection control capacity', '法制化と投資を行い、感染管理の常設能力を築く'), { futureReadiness: +4, cost: 'high' }),
      opt('return', T('回到原狀', 'Return to normal', '元に戻す'), { futureReadiness: -3 })] }),
  ],
};

export const COVID_2019 = {
  id: 'camp.covid2019', mode: 'global', era: { year: 2019, label: T('基因體時代', 'The genomic age', 'ゲノムの時代') },
  title: T('2019：全部一起來', '2019: Everything at Once', '2019年：すべてが一度に'),
  subtitle: T('新型冠狀病毒大流行', 'The coronavirus pandemic', '新型コロナウイルスのパンデミック'),
  briefing: T(
    '這一次，你擁有人類史上最強的工具箱：數天內完成的基因定序、數週內量產的核酸檢測、一年內上市的新平台疫苗、全球即時共享的資料。\n\n而這一次，病毒也擁有最糟的組合：發病前就有傳染力、相當比例的無症狀感染、症狀與一般感冒重疊、潛伏期足以跨越任何一段航程，以及持續出現的變異株。\n\n你要同時管理六條戰線：偵測與檢驗量能、非藥物介入與其社會代價、醫療與加護量能、疫苗研發與公平分配、資訊環境中的錯誤訊息、以及長期的經濟與教育損害。\n\n最困難的判斷不是「要不要封鎖」，而是「什麼時候、以什麼為條件解除」。每一項措施的效益隨時間遞減，成本隨時間遞增；而公眾的耐心是一種會耗盡、而且無法用預算補充的資源。\n\n沒有任何一條路線能避免所有損失。你的任務是選擇要承擔哪一種。',
    'This time you hold the strongest toolbox in history: sequencing in days, molecular tests in production within weeks, vaccines on new platforms inside a year, data shared worldwide in real time.\n\nAnd this time the virus holds the worst combination: transmission before symptoms, a substantial share of asymptomatic infection, a picture that overlaps with a common cold, an incubation long enough to cross any flight, and variants that keep arriving.\n\nSix fronts must be managed together: detection and testing capacity; non-pharmaceutical measures and their social cost; hospital and critical care capacity; vaccine development and fair distribution; misinformation; and long-term damage to economies and schooling.\n\nThe hardest judgement is not whether to close things but when, and on what criteria, to open them. The benefit of every measure falls over time while its cost rises, and public patience is a resource that depletes and cannot be refilled from a budget.\n\nNo path avoids every loss. Your task is to choose which losses you will carry.',
    '今度は、人類史上最強の道具立てが手元にあります。数日で終わる塩基配列解析、数週間で量産される遺伝子検査、一年で実用化される新しい基盤のワクチン、世界規模でのリアルタイムのデータ共有。\n\nそして今度は、ウイルスの側も最悪の組み合わせを備えています。発症前からの感染性、相当割合の無症状感染、普通の風邪と重なる症状、どの航路も越えられる潜伏期、そして次々に現れる変異株。\n\n六つの戦線を同時に管理せねばなりません。探知と検査能力、非薬物的介入とその社会的代償、医療と集中治療の能力、ワクチンの開発と公平な分配、誤情報の広がる情報環境、そして経済と教育への長期的損害。\n\n最も難しい判断は「閉じるかどうか」ではなく、「いつ、どの条件で開けるか」です。あらゆる措置の効果は時とともに減り、費用は増えます。そして市民の忍耐は、使い果たされ、予算では補充できない資源です。\n\nすべての損失を避けられる道はありません。どの損失を引き受けるかを選ぶことが、あなたの仕事です。'),
  pathogen: {
    name: T('SARS-CoV-2（野生型，後續出現變異株）', 'SARS-CoV-2 (ancestral, with later variants)', 'SARS-CoV-2（初期株、のちに変異株）'),
    r0: 2.8, r0Range: [2.0, 3.6], latent: 3, incub: 5, infectious: 8, serial: 5, presym: 0.45, asymp: 0.35,
    hosp: 0.045, hospDays: 12, ifr: 0.007, ifrRange: [0.003, 0.012], ageSkew: 1,
    routes: { resp: 0.55, air: 0.3, contact: 0.15, fecal: 0, vector: 0, fluid: 0 },
    season: { amp: 0.2, mode: 'winter' }, waning: 330, noso: 0.25, disp: 0.8, mut: 0.6,
    variants: [
      { id: 'alpha', fromDay: 330, r0Mult: 1.45, ifrMult: 1.3 },
      { id: 'delta', fromDay: 500, r0Mult: 2.0, ifrMult: 1.5, immuneEscape: 0.15 },
      { id: 'omicron', fromDay: 700, r0Mult: 3.0, ifrMult: 0.4, immuneEscape: 0.6 }],
    note: T('發病前傳染力與無症狀感染，使單純依賴「有症狀才隔離」的策略必然失守。', 'Transmission before symptoms, together with asymptomatic infection, means that any strategy relying on isolating the symptomatic alone must fail.', '発症前の感染性と無症状感染があるため、「症状が出てから隔離する」だけの戦略は必ず破られます。'),
    sources: ['WHO. COVID-19 epidemiological updates', 'O\'Driscoll M et al. Nature , 2021 (age-specific IFR)', 'Byambasuren O et al. (asymptomatic proportion, systematic review)'],
  },
  origin: { country: 'CHN', city: 'Wuhan', startDate: '2019-12-08', seedInf: 20, preDays: 45 },
  eraRules: {
    unavailable: [], weakened: {},
    travelScale: 1.0, travelMode: 'global-air', infoSpeedDays: 0.1,
    special: { infodemic: { weight: 2.5 }, variantEngine: true, maskSupplyCrisis: { fromDay: 60, toDay: 150 },
      vaccineEquity: { trackDoses: true, note: T('高所得與低所得國家的接種時間差，是本役的獨立評分軸。', 'The gap in vaccination timing between high- and low-income countries is a separate scoring axis here.', '高所得国と低所得国の接種時期の差は、本シナリオの独立した評価軸です。') },
      longCovid: { enabled: true, note: T('急性期之外的長期症狀負擔，計入最終評分。', 'The burden of long-term symptoms beyond the acute phase counts in the final score.', '急性期を超えて続く症状の負担も最終評価に算入します。') } },
    note: T('本役的所有技術都可用；限制來自製造、物流、人力與社會承受度。', 'Every technology is available here; the limits are manufacturing, logistics, staffing and what society will bear.', '技術はすべて使えます。制約は製造、物流、人員、そして社会が耐えうる範囲にあります。'),
  },
  victory: { primary: T('在維持學校開放與醫療不崩潰的前提下，使累積超額死亡低於歷史值。', 'Keep cumulative excess mortality below the historical value while schools stay open and hospitals do not collapse.', '学校を開けたまま医療を崩壊させず、累積超過死亡を史実より低く抑えること。'),
    secondary: [T('疫苗公平分配指標達標（低所得國家首劑時間差縮短）。', 'Meet the equity target: narrow the gap in time to first dose for low-income countries.', '公平性の目標を達成すること（低所得国の初回接種までの時間差を縮める）。'),
      T('長期照護機構的死亡占比低於歷史值。', 'A lower share of deaths in long-term care than historically.', '長期療養施設での死亡割合を史実より低く抑えること。'),
      T('錯誤訊息指標未超過臨界值。', 'The misinformation index stays below its critical level.', '誤情報の指標が臨界値を超えないこと。')],
    fail: T('醫療體系崩潰、或措施因信任崩解而失效、或疫苗分配差距擴大到歷史值以上。', 'The health system collapses, or measures fail because trust has broken, or the vaccination gap widens beyond the historical one.', '医療体制が崩壊するか、信頼の崩壊により措置が機能しなくなるか、ワクチン配分の格差が史実以上に広がること。') },
  historicalOutcome: { cases: T('全球通報病例數以億計，實際感染遠高於此', 'Hundreds of millions of reported cases, with true infections far higher', '報告例は数億に達し、実際の感染はそれをはるかに上回る'),
    deaths: T('通報死亡逾 600 萬；世界衛生組織估計 2020–2021 年全球超額死亡約 1,490 萬（區間 1,330 萬至 1,660 萬）', 'More than 6 million reported deaths; WHO estimated about 14.9 million excess deaths globally for 2020–2021, with a range of 13.3 to 16.6 million', '報告死亡は600万人超。WHOは2020〜2021年の世界の超過死亡を約1,490万人（幅1,330万〜1,660万）と推計'),
    duration: T('2019 年底起；2023 年 5 月世界衛生組織宣布不再構成國際關注的公共衛生緊急事件', 'From late , 2019 in May 2023 WHO declared it no longer a public health emergency of international concern', '2019年末から。2023年5月にWHOが国際的に懸念される公衆衛生上の緊急事態の終了を宣言'),
    uncertainty: T('各國通報死亡的定義與完整性差異極大，超額死亡是較可比的指標，但本身也有模型不確定性。', 'Definitions and completeness of reported deaths differ greatly between countries; excess mortality is more comparable but carries its own modelling uncertainty.', '報告死亡の定義と網羅性は国により大きく異なります。超過死亡の方が比較可能ですが、それ自体にモデルの不確実性があります。'),
    sources: ['WHO. Global excess deaths associated with COVID-19, 2020-2021 (2022)', 'WHO. COVID-19 dashboard and situation reports'] },
  beats: [
    beat('b.sequence', day(34), T('序列上傳', 'The Sequence Goes Online', '配列の公開'), T('病毒基因序列在確認後數日內公開。全世界的實驗室因此能在數週內備妥核酸檢測。\n\n這是整場大流行中最便宜、效益最高的一個動作。', 'The genome is published within days of identification, and laboratories worldwide have molecular tests ready within weeks.\n\nIt is the cheapest and highest-yield single action of the whole pandemic.', 'ウイルスの塩基配列が、特定から数日のうちに公開されます。これにより世界中の検査室が数週間で遺伝子検査を整えられました。\n\n大流行全体を通じ、最も安価で効果の大きい一手です。'), { choices: [
      opt('share', T('立即公開序列並協助各國建立檢驗', 'Publish at once and help other countries set up testing', '直ちに公開し、各国の検査立ち上げを支援する'), { globalDxDays: -21, trust: +3 }),
      opt('restrict', T('限制序列與檢體流通', 'Restrict the sequence and specimens', '配列と検体の流通を制限する'), { globalDxDays: +30, trust: -3 })] }),
    beat('b.asym', day(50), T('無症狀的那一半', 'The Half Without Symptoms', '症状のない半分'), T('證據開始顯示：發病前與無症狀感染者也會傳播。這推翻了「有症狀才隔離」的整套策略。\n\n承認它，意味著要改寫所有已經公布的指引。', 'Evidence shows that people transmit before symptoms and while asymptomatic. That overturns the entire strategy of isolating the symptomatic.\n\nAccepting it means rewriting every guideline already issued.', '発症前や無症状の人も伝播させるという証拠が現れます。「症状のある人を隔離する」という戦略全体が覆ります。\n\nそれを認めることは、すでに公表したすべての指針を書き直すことを意味します。'), { choices: [
      opt('revise', T('公開修正指引，並說明為什麼改變', 'Revise the guidance publicly and explain why it changed', '指針を公に改め、変更の理由も説明する'), { effectiveness: +3, perceivedConsistency: -2 }),
      opt('hold', T('維持原指引以免混亂', 'Keep the existing guidance to avoid confusion', '混乱を避けるため従来の指針を維持する'), { effectiveness: -3, hiddenSpread: +3 })] }),
    beat('b.masks', day(80), T('口罩的三種說法', 'Three Statements About Masks', 'マスクをめぐる三つの説明'), T('供應不足時，有人主張告訴民眾口罩沒用，以保留給醫護。\n\n這能解決一週的供應問題，卻會賠掉往後兩年的可信度。', 'With supply short, some argue for telling the public that masks do not help, so as to keep them for health workers.\n\nThat solves one week of supply and costs two years of credibility.', '供給が逼迫するなか、医療従事者のために残す目的で「マスクは役に立たない」と伝えるべきだという意見が出ます。\n\nそれは一週間分の供給問題を解決し、その後二年分の信頼を失わせます。'), { choices: [
      opt('truth', T('說明供應現況與優先順序，同時擴充產能', 'Explain the supply position and the priorities, and expand production', '供給の実情と優先順位を説明し、同時に増産する'), { trust: +3, supplyStress: +1 }),
      opt('discourage', T('對外說口罩沒有用', 'Tell the public masks do not help', '「マスクは役に立たない」と伝える'), { trust: -5, laterCompliance: -3 })] }),
    beat('b.lockdown', day(105), T('封鎖', 'Lockdown', 'ロックダウン'), T('醫院即將超載。大範圍的停止活動能把曲線按下去，代價是失業、教育中斷、家庭暴力、心理健康與延誤就醫。\n\n問題從來不是要不要做，而是做多久、以什麼為解除條件、以及誰來承擔代價。', 'Hospitals are about to be overwhelmed. Shutting down widely pushes the curve down, at the cost of unemployment, lost schooling, domestic violence, mental health and deferred care.\n\nThe question is never whether, but for how long, on what criteria it ends, and who bears the cost.', '病院が限界に近づきます。広範な活動の停止は曲線を押し下げますが、代償は失業、教育の中断、家庭内暴力、こころの健康、そして受診の遅れです。\n\n問いは常に、やるかどうかではなく、どれだけの期間か、何を条件に終えるか、誰が代償を負うかです。'), { choices: [
      opt('criteria', T('短而明確，附解除條件與支持措施', 'Short and explicit, with exit criteria and support', '短く明確に。解除条件と支援策を伴わせる'), { peak: -0.4, economy: -2, trust: +2 }),
      opt('long', T('長期封鎖直到病例極低', 'Hold it until cases are very low', '患者が十分少なくなるまで続ける'), { peak: -0.6, economy: -5, compliance: -3 }),
      opt('none', T('不封鎖，僅建議', 'No closure, advice only', '閉鎖はせず、呼びかけにとどめる'), { peak: +0.5, hospitalCollapse: +3 })] }),
    beat('b.ltc', day(125), T('長照機構', 'Long-term Care', '長期療養施設'), T('死亡高度集中在長照機構。保護它們需要人力、檢驗、空間與訪客政策——而這些機構通常排在資源分配的最後。', 'Deaths concentrate heavily in long-term care. Protecting these places needs staff, testing, space and a visiting policy, and they usually come last in any allocation.', '死亡は長期療養施設に著しく集中します。守るには人員、検査、空間、面会の方針が要りますが、これらの施設は資源配分でたいてい最後に回されます。'), { choices: [
      opt('priority', T('優先配置檢驗、人力與防護，並設計安全探視', 'Give them first call on testing, staff and protection, and design safe visiting', '検査・人員・防護を優先配分し、安全な面会の方法を設計する'), { deaths: -0.3, isolationHarm: -2 }),
      opt('visitban', T('只禁止探視', 'Simply ban visiting', '面会を禁止するのみ'), { deaths: -0.1, isolationHarm: +3 })] }),
    beat('b.vaccine', day(366), T('一年之內', 'Within One Year', '一年のうちに'), T('疫苗完成臨床試驗。接下來是製造、冷鏈、優先順序，以及一個全球性的問題：誰先打。', 'The trials read out. Next come manufacturing, cold chain, priority groups, and a global question: who goes first.', '臨床試験の結果が出ます。次は製造、低温流通、優先順位、そして世界的な問い。誰が先に接種するのか。'), { choices: [
      opt('global', T('同時支持全球分配機制與國內接種', 'Support global allocation and the domestic campaign together', '世界的な配分の枠組みと自国接種を同時に支える'), { globalDeaths: -0.2, domesticSpeed: -1 }),
      opt('domestic', T('先完成國內接種', 'Complete the domestic campaign first', 'まず自国の接種を完了する'), { domesticSpeed: +2, globalDeaths: +0.15, variantRisk: +2 })] }),
    beat('b.variant', day(510), T('變異株', 'The Variant', '変異株'), T('一支傳播力更強的變異株出現。基因體監測能提早發現它，但需要持續投資；沒有監測，你會在病例曲線上才看到它。', 'A more transmissible variant appears. Genomic surveillance can find it early, at the cost of sustained investment; without it, you see the variant only in the case curve.', '伝播力の強い変異株が現れます。ゲノム監視があれば早期に捉えられますが、継続的な投資が要ります。なければ、患者数の曲線で初めて気づくことになります。'), { choices: [
      opt('genomics', T('維持基因體監測網並共享序列', 'Maintain genomic surveillance and share sequences', 'ゲノム監視網を維持し、配列を共有する'), { warningDays: +21, cost: 'medium' }),
      opt('cut', T('縮減監測預算', 'Cut the surveillance budget', '監視の予算を削る'), { warningDays: -21 })] }),
    beat('b.fatigue', day(760), T('疲乏', 'Fatigue', '疲弊'), T('第三年。沒有人再想聽疫情簡報，措施的遵從度下降，第一線人員大量離職。\n\n此時最重要的資源不是口罩，是人。', 'The third year. Nobody wants another briefing, adherence falls, and front-line staff resign in numbers.\n\nThe scarcest resource now is not masks. It is people.', '三年目。もう誰も会見を聞きたがらず、遵守度は下がり、第一線の人員が大量に辞めていきます。\n\nこのとき最も乏しい資源はマスクではありません。人です。'), { choices: [
      opt('people', T('投資人力留任、輪休與心理支持，簡化措施', 'Invest in retention, rest and psychological support, and simplify the measures', '人員の定着、休養、心理的支援に投資し、措置を単純化する'), { capacity: +3, compliance: +1 }),
      opt('more', T('加碼更多規定', 'Add more rules', 'より多くの規則を加える'), { compliance: -3, attrition: +3 })] }),
    beat('b.exit', day(1240), T('怎麼結束', 'How It Ends', 'どう終えるか'), T('不是病毒消失，而是社會決定如何與它共存：監測要留多少、疫苗怎麼更新、醫療怎麼準備下一波。\n\n結束不是一天，而是一組長期制度。', 'It does not end because the virus goes. Society decides how to live with it: how much surveillance to keep, how to update vaccines, how hospitals prepare for the next wave.\n\nThe end is not a day. It is a set of lasting arrangements.', 'ウイルスが消えて終わるのではありません。社会がどう共存するかを決めるのです。監視をどれだけ残すか、ワクチンをどう更新するか、医療が次の波にどう備えるか。\n\n終わりは一日ではなく、長く続く仕組みの束です。'), { choices: [
      opt('institutionalise', T('把監測、疫苗更新與量能留成常設制度', 'Make surveillance, vaccine updates and capacity permanent', '監視、ワクチン更新、受け入れ能力を常設の制度にする'), { nextPandemicReadiness: +4 }),
      opt('dismantle', T('全面解除並裁撤臨時能量', 'Lift everything and stand the capacity down', 'すべて解除し、臨時の体制を解く'), { nextPandemicReadiness: -4, shortTermRelief: +2 })] }),
  ],
};
