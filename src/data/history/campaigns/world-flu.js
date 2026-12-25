// Global influenza campaigns: 1918, 1957, 1968.
import { T, beat, opt, day, when } from './_dsl.js';

export const FLU_1918 = {
  id: 'camp.flu1918', mode: 'global', era: { year: 1918, label: T('第一次世界大戰末期', 'The last year of the Great War', '第一次世界大戦末期') },
  title: T('1918：沒有名字的流感', '1918: The Influenza With No Name', '1918年：名を持たないインフルエンザ'),
  subtitle: T('全球大流行，三波，一年半', 'A global pandemic in three waves over eighteen months', '三つの波、一年半に及ぶ世界的大流行'),
  briefing: T(
    '這一年，世界正在打仗，而你手上沒有一樣後來的人視為理所當然的東西：沒有流感病毒的概念（它要到 1933 年才被分離出來）、沒有疫苗、沒有抗病毒藥物、沒有核酸檢測、沒有呼吸器，連抗生素都還要二十年才會出現——而大多數死亡其實來自續發性細菌性肺炎。\n\n你能動用的只有：隔離、檢疫、禁止集會、關閉學校與劇院、強制戴口罩、錯開上下班時間，以及說實話的勇氣。最後一項尤其昂貴：參戰各國的新聞檢查，使疫情在軍營與城市裡被刻意淡化；只有保持中立的西班牙照實報導，於是這場大流行背上了一個不屬於它的名字。\n\n病毒隨著運兵船與鐵路移動，一次航行要兩週，而消息走得比病毒更慢。秋季那一波來得又快又狠，奪走的多是二十到四十歲的青壯年。\n\n你的任務不是消滅它——這做不到。你的任務是壓平那條曲線，讓醫院與社會撐過第二波。',
    'The world is at war, and you have none of the things later generations take for granted: no concept of an influenza virus, which will not be isolated until , 1933 no vaccine, no antiviral, no molecular test, no ventilator. Antibiotics are twenty years away, and most deaths will come from secondary bacterial pneumonia.\n\nWhat you have is isolation, quarantine, bans on assembly, closure of schools and theatres, compulsory masks, staggered working hours, and the courage to tell the truth. The last is the most expensive: wartime censorship in the belligerent countries keeps the epidemic out of the newspapers, and only neutral Spain reports it plainly, so the pandemic acquires a name it never deserved.\n\nThe virus travels by troopship and railway; a crossing takes two weeks, and news moves slower than the virus. The autumn wave arrives fast and hard, and it takes the young: adults between twenty and forty.\n\nYour task is not to stop it. That cannot be done. Your task is to flatten the curve so that hospitals and society survive the second wave.',
    'この年、世界は戦争のただなかにあり、のちの世代が当然と考えるものは一つも手元にありません。インフルエンザウイルスという概念すら（分離は1933年）、ワクチンも、抗ウイルス薬も、遺伝子検査も、人工呼吸器もない。抗生物質はさらに二十年先であり、死の多くは二次性の細菌性肺炎によるものです。\n\n使えるのは、隔離、検疫、集会の禁止、学校と劇場の閉鎖、マスクの義務化、就業時間の分散、そして真実を語る勇気だけです。最後のものは最も高くつきます。交戦国の検閲により流行は紙面から消され、中立国スペインだけが率直に報じたために、この大流行は本来負うべきでない名を背負いました。\n\nウイルスは兵員輸送船と鉄道で移動します。一航海に二週間、報せはウイルスより遅く届きます。秋の波は速く激しく訪れ、奪うのは二十代から四十代の若い世代でした。\n\nあなたの任務は根絶ではありません。それは不可能です。曲線を平らにし、病院と社会に第二波を越えさせることです。'),
  pathogen: {
    name: T('A 型流感病毒 H1N1（當時未知）', 'Influenza A H1N1 (unknown at the time)', 'A型インフルエンザウイルスH1N1（当時は未知）'),
    r0: 2.0, r0Range: [1.4, 2.8], latent: 1, incub: 2, infectious: 5, serial: 3, presym: 0.25, asymp: 0.2,
    hosp: 0.04, hospDays: 9, ifr: 0.025, ifrRange: [0.01, 0.05], ageSkew: -0.3,
    routes: { resp: 0.82, air: 0.1, contact: 0.08, fecal: 0, vector: 0, fluid: 0 },
    season: { amp: 0.35, mode: 'winter' }, waning: 730, noso: 0.15, disp: 0.4,
    note: T('死亡以青壯年為主的 W 型年齡分布，是本次大流行最特殊之處。',
      'The W-shaped age distribution of deaths, with a peak in young adults, is this pandemic\'s most unusual feature.',
      'この大流行の最大の特徴は、若年成人に山を持つW字型の年齢別死亡分布です。'),
    sources: ['Taubenberger JK, Morens DM. 1918 influenza: the mother of all pandemics. Emerg Infect Dis , 2006', 'Biggerstaff M et al. Estimates of the reproduction number for seasonal, pandemic, and zoonotic influenza. BMC Infect Dis , 2014', 'Hatchett RJ, Mecher CE, Lipsitch M. PNAS , 2007'],
  },
  origin: { note: T('起源地點仍有爭議；早期大規模疫情記錄於軍營與港口。', 'The place of origin is still debated; the earliest large outbreaks are recorded in military camps and ports.', '起源地にはなお議論があります。最初の大規模流行は軍営と港で記録されました。'), candidates: [['USA', 'Kansas (Camp Funston)'], ['FRA', 'Étaples'], ['CHN', 'unspecified']], startDate: '1918-03-04', seedInf: 40, preDays: 20 },
  eraRules: {
    unavailable: ['rd.start', 'rd.boost', 'vax.policy', 'vax.campaign', 'dx.pcr', 'dx.rapid', 'dx.poc', 'gen.seq', 'dig.tracing', 'tx.antiviral', 'tx.mab', 'tx.repurposed', 'ops.sero', 'log.coldchain', 'log.ultracold', 'gov.pheic', 'gov.ihr'],
    weakened: { 'hs.oxygen': 0.15, 'hs.treat': 0.1, 'hs.surge': 0.4, 'intel.verify': 0.5, 'surv.upgrade': 0.4 },
    travelScale: 0.1, travelMode: 'ship-rail', infoSpeedDays: 7,
    censorship: { active: true, note: T('戰時新聞檢查：透明度措施成本加倍，延遲通報使鄰近節點的預警時間縮短。', 'Wartime censorship: transparency actions cost double, and delayed reporting shortens warning time for neighbouring nodes.', '戦時検閲：透明性に関する行動は費用が倍となり、報告の遅れが近隣ノードの警告時間を縮めます。') },
    note: T('沒有實驗室確診：病例只能以症候群定義計數，數字本身帶有雜訊。', 'No laboratory confirmation: cases can only be counted by syndromic definition, so the numbers themselves carry noise.', '検査確定はできません。症候群定義で数えるほかなく、数字自体にノイズが含まれます。'),
  },
  victory: {
    primary: T('在第二波高峰前，讓受影響城市的累積超額死亡率低於歷史值。', 'Keep cumulative excess mortality in affected cities below the historical value through the second wave.', '第二波を通じ、対象都市の累積超過死亡率を史実より低く保つこと。'),
    secondary: [
      T('至少三個大型城市在第二波期間未出現醫療崩潰（殯葬與照護量能不中斷）。', 'At least three large cities pass through the second wave without collapse of care or of burial capacity.', '大都市のうち少なくとも三つが、医療と埋葬の体制を崩さずに第二波を越えること。'),
      T('在疫情抵達前即實施多項措施的城市數 ≥ 5（早期、分層、持久）。', 'Five or more cities act before the virus arrives, with layered measures sustained over time.', 'ウイルス到達前に、重層的な措置を持続的に講じた都市が5以上あること。')],
    fail: T('第三波在社會支持瓦解後到來，或任一主要城市死亡率超過歷史值的 1.5 倍。', 'The third wave arrives after public support has collapsed, or any major city exceeds 1.5 times its historical mortality.', '社会の支持が崩れたのちに第三波が到来するか、いずれかの主要都市で死亡率が史実の1.5倍を超えること。'),
  },
  historicalOutcome: {
    cases: T('全球約三分之一人口受感染（約 5 億人）', 'About one third of the world\'s population infected (roughly 500 million)', '世界人口の約三分の一（およそ5億人）が感染'),
    deaths: T('估計 5,000 萬人，區間約 1,700 萬至 1 億', 'Estimated 50 million, with a range from about 17 million to 100 million', '推計5,000万人。幅はおよそ1,700万〜1億人'),
    duration: T('1918 年初至 1919 年中，三波', 'Early 1918 to mid-1919, in three waves', '1918年初めから1919年半ば、三つの波'),
    uncertainty: T('死亡估計差距極大，取決於是否計入亞洲與非洲的超額死亡；當時多數國家無系統性死因登記。', 'Death estimates vary enormously depending on whether excess mortality in Asia and Africa is included; most countries then had no systematic cause-of-death registration.', '死亡推計の幅は非常に大きく、アジア・アフリカの超過死亡を算入するかで変わります。当時、多くの国に体系的な死因登録はありませんでした。'),
    benchmark: { citiesCompared: ['Philadelphia', 'St. Louis', 'New York', 'San Francisco'], note: T('以「措施實施日距首例日」與累積超額死亡率的關係作為歷史對照軸。', 'Compare on the interval between first case and first measure, against cumulative excess mortality.', '「初発例から最初の措置までの日数」と累積超過死亡率の関係を史実との比較軸とします。') },
    sources: ['Johnson NPAS, Mueller J. Bull Hist Med , 2002', 'Markel H et al. JAMA , 2007 (NPIs in 43 US cities)', 'Hatchett RJ et al. PNAS 2007'],
  },
  beats: [
    beat('b.camp', day(6), T('軍營裡的第一波', 'The First Wave in the Camps', '軍営での第一波'), T(
      '春天的那一波看起來像普通流感：發燒、肌肉痠痛、幾天後康復，死亡不多。軍醫的報告被歸檔。\n\n你可以把它當作警訊，也可以當作例行。',
      'The spring wave looks like ordinary influenza: fever, aching limbs, recovery in a few days, few deaths. The medical officers\' reports are filed away.\n\nYou may treat it as a warning or as routine.',
      '春の波は普通のインフルエンザのように見えます。発熱、筋肉痛、数日で回復、死亡はわずか。軍医の報告は書庫へ送られます。\n\nこれを警告と見るか、日常と見るか。'), { choices: [
        opt('prepare', T('當作警訊：擴充病床、儲備物資、預先演練停課與禁止集會', 'Treat it as a warning: expand beds, stockpile, rehearse closures and bans', '警告とみなす。病床を増やし、物資を備蓄し、休校と集会禁止を事前に演練する'), { preparedness: +2, cost: 'high', politicalCapital: -1 }),
        opt('routine', T('當作例行流感', 'Treat it as ordinary influenza', '通常のインフルエンザとして扱う'), { preparedness: 0, secondWaveSurge: +1 })] }),
    beat('b.censor', day(150), T('檢查官的紅筆', 'The Censor\'s Red Pen', '検閲官の赤鉛筆'), T(
      '軍方要求不得刊登可能打擊士氣的疫情消息。醫師的警告被刪掉半頁。\n\n沉默能保住士氣，但人們不會為看不見的危險改變行為。',
      'The military requires that nothing be printed which might harm morale. Half a page of a physician\'s warning is struck out.\n\nSilence preserves morale, but people do not change their behaviour for a danger they cannot see.',
      '軍は士気を損ないうる記事の掲載を認めません。医師の警告は半ページ削られます。\n\n沈黙は士気を保ちますが、人は見えない危険のために行動を変えません。'), { choices: [
        opt('publish', T('照實公布疫情與建議', 'Publish the facts and the advice', '事実と助言をそのまま公表する'), { trust: +3, compliance: +2, politicalCapital: -3 }),
        opt('comply', T('配合檢查', 'Comply with the censor', '検閲に従う'), { trust: -2, lateAwareness: +1, politicalCapital: +1 })] }),
    beat('b.parade', day(208), T('遊行', 'The Parade', 'パレード'), T(
      '一場為戰爭公債募款的大型遊行即將舉行，預計二十萬人上街。衛生官員建議取消；主辦單位說這關乎國家。\n\n歷史上，做出不同選擇的兩座城市，後來的死亡曲線相差數倍。',
      'A huge parade to raise war bonds is planned; two hundred thousand people are expected. The health officer advises cancellation; the organisers say the nation is at stake.\n\nIn history, two cities chose differently, and their mortality curves differed several-fold.',
      '戦時公債のための大規模なパレードが予定され、二十万人の人出が見込まれます。衛生官は中止を進言し、主催者は国家の問題だと言います。\n\n史実では、異なる判断をした二つの都市の死亡曲線は数倍の差を生みました。'), { choices: [
        opt('cancel', T('取消', 'Cancel it', '中止する'), { transmission: -0.2, politicalCapital: -3 }),
        opt('hold', T('照常舉行', 'Hold it', '予定どおり行う'), { transmission: +0.35, seedEvent: true, politicalCapital: +2 })] }),
    beat('b.second', day(215), T('秋季那一波', 'The Autumn Wave', '秋の波'), T(
      '第二波的病程不一樣：有人早上還在上班，傍晚臉色發紫，隔天死去。醫院走廊躺滿了人，護理人員自己也病倒。\n\n這一次，年輕力壯者死得最多。',
      'The second wave is different: a man at work in the morning is cyanosed by evening and dead the next day. Corridors fill, and the nurses fall ill themselves.\n\nThis time it is the strong and young who die.',
      '第二波は様相が異なります。朝まで働いていた人が夕方には顔色が紫になり、翌日には亡くなる。廊下は患者で埋まり、看護にあたる者自身が倒れます。\n\n今度は、若く健康な人がもっとも多く命を落とします。'), { choices: [
        opt('layer', T('多項措施同時實施並維持數週', 'Impose several measures together and hold them for weeks', '複数の措置を同時に講じ、数週間維持する'), { peakHeight: -0.4, economy: -2, compliance: -1 }),
        opt('single', T('只關閉學校', 'Close the schools only', '学校の閉鎖のみ'), { peakHeight: -0.1 })] }),
    beat('b.nurse', day(225), T('照護的人也倒下了', 'The Carers Fall Too', '看護する者も倒れる'), T(
      '沒有抗生素、沒有呼吸器，真正能救命的是基本照護：翻身、補水、保暖、餵食、觀察。而護理人力正在崩潰。\n\n有人提議徵召志願者與學生。',
      'With no antibiotics and no ventilators, what saves lives is basic nursing: turning, fluids, warmth, feeding, observation. And nursing capacity is collapsing.\n\nSomebody proposes calling up volunteers and students.',
      '抗生物質も人工呼吸器もない以上、命を救うのは基本的な看護です。体位変換、水分、保温、食事、観察。その看護の人手が崩れつつあります。\n\n志願者と学生を動員してはどうかという案が出ます。'), { choices: [
        opt('mobilise', T('動員並訓練志願照護人力，提供防護與照顧', 'Mobilise and train volunteer carers, with protection and support', '志願者を動員・訓練し、防護と支援を与える'), { cfr: -0.15, carerInfections: +1 }),
        opt('hold', T('維持既有人力', 'Keep to existing staff', '既存の人員で持ちこたえる'), { cfr: +0.1, hcwBurnout: +2 })] }),
    beat('b.mask', day(235), T('口罩令與它的敵人', 'The Mask Order and Its Enemies', 'マスク令とその反対者'), T(
      '一座城市通過強制戴口罩的命令，街上開始出現抗議；當時使用的紗布口罩效果有限，而人們很快就把它戴到下巴。\n\n措施的效果，等於效力乘以遵從度。',
      'A city passes a compulsory mask order and protests begin. The gauze masks of the day are of limited efficacy, and people soon wear them under the chin.\n\nThe effect of a measure is its efficacy multiplied by its adherence.',
      'ある都市がマスク着用を義務づけ、抗議が始まります。当時のガーゼのマスクは効果が限られ、人々はすぐに顎の下へずらします。\n\n措置の効果とは、効力に遵守度を掛けたものです。'), { choices: [
        opt('explain', T('先說明理由與限制，再要求配合', 'Explain the reasoning and the limits before asking for compliance', '理由と限界を説明したうえで協力を求める'), { compliance: +2, trust: +1 }),
        opt('fine', T('以罰款強制', 'Enforce with fines', '過料で強制する'), { compliance: +1, trust: -2, backlash: +2 })] }),
    beat('b.relax', day(262), T('太早解除', 'Lifting Too Soon', '早すぎる解除'), T(
      '曲線下降，商會要求解禁，市民已經疲憊。歷史上，解除過早的城市迎來了明顯的反彈波。\n\n你要在什麼條件下解除？',
      'The curve falls, the chamber of commerce demands reopening, and the public is exhausted. In history, cities that lifted too early met a clear rebound.\n\nOn what condition will you lift?',
      '曲線が下がり、商工会は解除を求め、市民は疲れきっています。史実では、早く解除した都市に明確な揺り戻しが訪れました。\n\nどの条件で解除しますか。'), { choices: [
        opt('criteria', T('訂定並公布解除條件，分階段鬆綁', 'Set and publish criteria, and relax in stages', '解除基準を定めて公表し、段階的に緩める'), { rebound: -0.3, trust: +2 }),
        opt('now', T('立即全面解除', 'Lift everything at once', '直ちに全面解除する'), { rebound: +0.5, economy: +2 })] }),
    beat('b.third', day(310), T('第三波', 'The Third Wave', '第三波'), T(
      '1919 年初，第三波到來，規模較小但仍致命。此時社會的忍耐已經用盡，措施幾乎無法再度實施。\n\n大流行不是以勝利結束，而是以疲憊結束。',
      'Early in 1919 a third wave arrives, smaller but still lethal. Public patience is spent and measures can hardly be imposed again.\n\nA pandemic does not end in victory. It ends in exhaustion.',
      '1919年初め、第三波が訪れます。規模は小さいものの、なお致命的です。社会の忍耐は尽き、措置を再び課すことはほとんどできません。\n\n大流行は勝利で終わるのではなく、疲弊で終わります。'), { choices: [
        opt('target', T('針對高風險場所與族群的局部措施', 'Local measures aimed at high-risk settings and groups', '高リスクの場と集団に的を絞った局所的措置'), { deaths: -0.15, compliance: 0 }),
        opt('none', T('不再實施任何措施', 'Impose nothing further', 'これ以上の措置は講じない'), { deaths: +0.2 })] }),
  ],
};

export const FLU_1957 = {
  id: 'camp.flu1957', mode: 'global', era: { year: 1957, label: T('抗生素與第一代流感疫苗的年代', 'The age of antibiotics and the first influenza vaccines', '抗生物質と第一世代インフルエンザワクチンの時代') },
  title: T('1957：來得及做疫苗的大流行', '1957: The Pandemic a Vaccine Could Reach', '1957年：ワクチンが間に合った大流行'),
  subtitle: T('亞洲流感 H2N2', 'The Asian influenza, H2N2', 'アジアかぜ H2N2'),
  briefing: T(
    '這一次世界已經不同。流感病毒在 1933 年被分離，全球流感監測網在 1952 年成立，雞胚培養的不活化疫苗已經可以生產，抗生素能夠處理續發性細菌性肺炎。\n\n新的 H2N2 病毒在亞洲被辨識出來，實驗室在數月內取得病毒株。這是人類第一次在大流行進行中嘗試大規模疫苗製造：產能有限、時程緊迫、而病毒不會等待。\n\n你的核心決策不在於要不要做疫苗，而在於疫苗來得及嗎、要先給誰、以及在疫苗到位前要靠什麼撐著。學校是這次流行的放大器，第一波從校園開始；醫院需要的不是加護病房，而是氧氣、抗生素與足夠的護理人力。\n\n這場大流行相對溫和，卻依然奪走了超過一百萬條生命。溫和，是對統計而言的詞。',
    'The world has changed. The influenza virus was isolated in 1933, a global surveillance network was created in 1952, inactivated vaccine can be grown in eggs, and antibiotics can treat the secondary bacterial pneumonias.\n\nA new H2N2 virus is identified in Asia and laboratories obtain the strain within months. This is the first time humanity attempts large-scale vaccine manufacture during a pandemic: capacity is limited, the timetable is tight, and the virus does not wait.\n\nYour decisions are not whether to make vaccine but whether it can arrive in time, who receives it first, and what will carry you until it does. Schools are the amplifier this time, and the first wave begins in classrooms. What hospitals need is not intensive care but oxygen, antibiotics and enough nurses.\n\nThis pandemic is counted as mild, and it still took more than a million lives. Mild is a word for statistics.',
    '今度は世界が違います。インフルエンザウイルスは1933年に分離され、1952年には世界的な監視網ができ、発育鶏卵による不活化ワクチンの製造も可能で、抗生物質は二次性の細菌性肺炎に対処できます。\n\n新しいH2N2ウイルスがアジアで同定され、検査室は数か月で株を入手します。大流行の進行中に大規模なワクチン製造を試みる、人類初の経験です。生産能力は限られ、時間は切迫し、ウイルスは待ってくれません。\n\n判断すべきは、ワクチンを作るか否かではなく、間に合うのか、誰に先に渡すのか、そして届くまで何で支えるのかです。今回の増幅装置は学校であり、第一波は教室から始まります。病院が必要とするのは集中治療ではなく、酸素と抗生物質と十分な看護の人手です。\n\nこの大流行は「軽い」と数えられますが、それでも百万人を超える命が失われました。軽いというのは、統計に対して使う言葉です。'),
  pathogen: {
    name: T('A 型流感病毒 H2N2', 'Influenza A H2N2', 'A型インフルエンザウイルスH2N2'),
    r0: 1.65, r0Range: [1.4, 2.0], latent: 1, incub: 2, infectious: 5, serial: 2.6, presym: 0.25, asymp: 0.25,
    hosp: 0.012, hospDays: 7, ifr: 0.002, ifrRange: [0.001, 0.004], ageSkew: 0.4,
    routes: { resp: 0.85, air: 0.08, contact: 0.07, fecal: 0, vector: 0, fluid: 0 },
    season: { amp: 0.4, mode: 'winter' }, waning: 730, noso: 0.1, disp: 0.35,
    note: T('學齡兒童罹病率最高，死亡集中於長者與有慢性病者，以及孕婦。', 'Attack rates are highest in schoolchildren; deaths concentrate in the elderly, the chronically ill and pregnant women.', '罹患率は学齢児で最も高く、死亡は高齢者、基礎疾患のある人、妊婦に集中します。'),
    sources: ['Viboud C et al. J Infect Dis , 2016 (1957 pandemic mortality)', 'Henderson DA et al. Public health and medical responses to the 1957-58 influenza pandemic. Biosecur Bioterror , 2009'],
  },
  origin: { country: 'CHN', city: 'southern China (reported)', startDate: '1957-02-01', seedInf: 25, preDays: 30,
    note: T('首波於東亞被辨識，隨後經海陸空運輸擴散至全球。', 'First recognised in East Asia and then carried worldwide by sea, land and the growing air network.', '東アジアで最初に認識され、海路・陸路と拡大しつつある空路で世界へ広がりました。') },
  eraRules: {
    unavailable: ['dx.pcr', 'dx.rapid', 'dx.poc', 'gen.seq', 'dig.tracing', 'tx.antiviral', 'tx.mab', 'vx.mrna', 'vx.vector', 'log.ultracold', 'gov.pheic', 'gov.ihr', 'ops.forecast'],
    weakened: { 'vax.campaign': 0.35, 'rd.start': 0.5, 'mfg.scale1': 0.3, 'hs.surge': 0.6, 'ops.sero': 0.5 },
    travelScale: 0.25, travelMode: 'ship-rail-early-air', infoSpeedDays: 3,
    vaccine: { platform: 'egg-based inactivated', minDaysToFirstDose: 120, capacityPerWeekPct: 0.4, note: T('雞胚產能是硬限制；增產需要數月前置。', 'Egg-based capacity is a hard limit; expansion needs months of lead time.', '発育鶏卵の生産能力は動かしがたい制約で、増産には数か月の準備が要ります。') },
    note: T('全球流感監測網（1952 年成立）可提早數週取得病毒株與疫情訊息。', 'The global influenza surveillance network, founded in 1952, can supply strains and intelligence weeks earlier.', '1952年に発足した世界インフルエンザ監視網により、株と情報を数週間早く得られます。'),
  },
  victory: {
    primary: T('在第一波高峰前完成高風險族群疫苗接種，且全球死亡低於歷史估計。', 'Vaccinate the high-risk groups before the first peak, with global deaths below the historical estimate.', '第一波のピーク前に高リスク群への接種を完了し、世界の死者を史実推計より低く抑えること。'),
    secondary: [T('學校相關傳播在第二學期前被壓低。', 'School-associated transmission is suppressed before the second term.', '第二学期までに学校関連の伝播を抑えること。'),
      T('至少兩個低所得區域取得疫苗配額。', 'At least two low-income regions receive an allocation of vaccine.', '低所得の地域のうち少なくとも二つにワクチンが配分されること。')],
    fail: T('疫苗在高峰之後才到貨，且醫院氧氣或抗生素供應中斷。', 'Vaccine arrives only after the peak, and hospital oxygen or antibiotic supply fails.', 'ワクチンの到着がピーク後となり、病院の酸素または抗生物質の供給が途絶すること。'),
  },
  historicalOutcome: {
    cases: T('全球廣泛流行，多數國家出現明顯流行波', 'Widespread worldwide, with a distinct wave in most countries', '世界的に広く流行し、多くの国で明瞭な流行波'),
    deaths: T('估計約 110 萬人（不同研究區間約 70 萬至 200 萬）', 'Estimated about 1.1 million, with study ranges from roughly 0.7 to 2 million', '推計約110万人（研究により約70万〜200万人）'),
    duration: T('1957 年至 1958 年，兩波', '1957 to 1958, in two waves', '1957〜1958年、二つの波'),
    uncertainty: T('超額死亡估計受基線選擇影響甚大；部分國家缺乏死因登記。', 'Excess mortality estimates depend heavily on the baseline chosen, and some countries lacked cause-of-death registration.', '超過死亡の推計は基準線の取り方に大きく左右され、死因登録のない国もありました。'),
    sources: ['Viboud C et al. J Infect Dis 2016', 'WHO. Influenza pandemic history'],
  },
  beats: [
    beat('b.strain', day(100), T('病毒株上了飛機', 'The Strain Boards an Aircraft', '株が飛行機に乗る'), T('一支病毒株從亞洲的實驗室寄出，送往可以製造疫苗的機構。這是整個計畫的起點，而郵路要走好幾天。', 'A strain leaves a laboratory in Asia for institutions that can make vaccine. This is where everything begins, and the post takes days.', 'アジアの検査室から、ワクチンを製造できる機関へ株が送られます。すべてはここから始まりますが、郵送には数日かかります。'), { choices: [
      opt('rush', T('以最快方式送出並同步通知各國監測網', 'Send it by the fastest means and alert the surveillance network at once', '最速の手段で送り、同時に各国の監視網へ通報する'), { vaccineLeadDays: -14, intel: +2 }),
      opt('verify', T('先在本地完整鑑定再送出', 'Characterise it fully at home first', 'まず自国で完全に同定してから送る'), { vaccineLeadDays: +10, certainty: +1 })] }),
    beat('b.school', day(215), T('開學', 'Term Begins', '新学期'), T('第一波從學校開始。各國面臨同一個問題：停課能減少傳播，也會讓家長無法上班、孩子失去營養午餐。', 'The first wave begins in schools. Every country faces the same question: closure reduces transmission, and it also keeps parents from work and children from their meals.', '第一波は学校から始まります。どの国も同じ問いに直面します。休校は伝播を減らしますが、保護者は働けず、子どもは給食を失います。'), { choices: [
      opt('class', T('以班級為單位停課並提供配套', 'Close by class, with support arrangements', '学級単位で休業し、支援策を併せて講じる'), { transmission: -0.15, equity: +1 }),
      opt('all', T('全面停課', 'Close everything', '全面休業'), { transmission: -0.25, economy: -2, equity: -2 })] }),
    beat('b.capacity', day(140), T('產能的天花板', 'The Ceiling of Capacity', '生産能力の天井'), T('雞胚疫苗的產能有硬上限。要增產，必須數月前就下單；而現在才是夏天。', 'Egg-based production has a hard ceiling. Expanding it needs orders placed months ago, and it is only summer now.', '発育鶏卵による製造には動かしがたい上限があります。増産には数か月前の発注が必要ですが、今はまだ夏です。'), { choices: [
      opt('invest', T('立即投資擴充產能，承擔用不到的風險', 'Invest in capacity now and accept the risk of not needing it', '直ちに増産へ投資し、使われない危険も引き受ける'), { vaccineSupply: +2, cost: 'high' }),
      opt('ration', T('維持現有產能，嚴格分配', 'Keep current capacity and ration strictly', '現行能力を維持し、厳格に配分する'), { vaccineSupply: 0, equity: -1 })] }),
    beat('b.priority', day(200), T('先給誰', 'Who Goes First', '誰を先にするか'), T('第一批疫苗數量只夠一小部分人口。醫護？長者？學童？關鍵產業？\n每一種排序都有防疫邏輯，也都有政治後果。', 'The first doses cover only a fraction of the population. Health workers? The elderly? Schoolchildren? Essential industries?\nEvery ordering has an epidemiological logic and a political consequence.', '最初のワクチンは人口のごく一部しか賄えません。医療従事者か、高齢者か、学童か、基幹産業か。\nどの順序にも疫学的な論理があり、政治的な帰結があります。'), { choices: [
      opt('risk', T('重症高風險者與醫護優先', 'Those at high risk of severe disease, and health workers, first', '重症化リスクの高い人と医療従事者を優先'), { deaths: -0.2 }),
      opt('spread', T('學童優先以壓低傳播', 'Schoolchildren first, to cut transmission', '伝播を抑えるため学童を優先'), { transmission: -0.2, deathsEarly: +0.1 })] }),
    beat('b.pneumonia', day(255), T('真正殺人的是肺炎', 'It Is the Pneumonia That Kills', '殺すのは肺炎'), T('死亡多半來自續發性細菌性肺炎。抗生素與氧氣的庫存，比疫苗更快決定了這個月的死亡人數。', 'Most deaths follow secondary bacterial pneumonia. Stocks of antibiotics and oxygen decide this month\'s mortality faster than any vaccine.', '死亡の多くは二次性の細菌性肺炎によります。抗生物質と酸素の在庫は、ワクチンよりも早く今月の死者数を決めます。'), { choices: [
      opt('supply', T('優先確保抗生素與氧氣供應鏈', 'Secure the antibiotic and oxygen supply chains first', '抗生物質と酸素の供給網を最優先で確保する'), { cfr: -0.25 }),
      opt('vaccine', T('資源全押疫苗', 'Put everything into vaccine', '資源をすべてワクチンへ'), { cfr: +0.1, vaccineSpeed: +1 })] }),
    beat('b.second', day(360), T('冬天的第二波', 'The Second Wave in Winter', '冬の第二波'), T('第二波常常比第一波更致命，因為它打在已經疲憊的醫療體系上，也打在尚未接種的人群裡。', 'A second wave is often deadlier, because it strikes a tired health system and a population still unvaccinated.', '第二波はしばしばより致命的です。疲弊した医療体制と、未接種のままの人々を襲うからです。'), { choices: [
      opt('push', T('在第二波前完成補接種與醫療整備', 'Complete catch-up vaccination and hospital preparation before it arrives', '第二波の前に追加接種と医療体制の整備を終える'), { secondWaveDeaths: -0.3 }),
      opt('rest', T('讓體系休息，事到臨頭再說', 'Let the system rest and deal with it when it comes', '体制を休ませ、来てから対応する'), { secondWaveDeaths: +0.25, hcwBurnout: -1 })] }),
  ],
};

export const FLU_1968 = {
  id: 'camp.flu1968', mode: 'global', era: { year: 1968, label: T('噴射客機的年代', 'The age of the jet airliner', 'ジェット旅客機の時代') },
  title: T('1968：病毒搭上了噴射機', '1968: The Virus Takes the Jet', '1968年：ウイルスがジェット機に乗る'),
  subtitle: T('香港流感 H3N2', 'The Hong Kong influenza, H3N2', '香港かぜ H3N2'),
  briefing: T(
    '十一年前，病毒靠船與鐵路移動；這一次，它搭飛機。噴射客機把洲際旅程從兩週縮短到一天，疫情的擴散速度第一次超過行政系統的反應速度。\n\n好消息是，這支 H3N2 病毒與 1957 年的 H2N2 共用神經胺酸酶，許多人保有部分免疫力，死亡率因此較低。壞消息是，各國對它的評估嚴重分歧：有些國家的死亡高峰在 1968 年冬天，有些延後一年才出現。\n\n你的挑戰是在一個「看起來還好」的大流行裡維持警覺。當死亡數字不足以嚇人，所有防疫措施都會被質疑為小題大作；而醫院的負荷曲線，與公眾的風險感受完全脫節。\n\n這一年也留下一個長期問題：H3N2 從此成為季節性流感的一員，每年都要更新疫苗株。大流行沒有結束，它只是搬進來住下了。',
    'Eleven years ago the virus moved by ship and rail. This time it flies. The jet airliner cuts an intercontinental journey from two weeks to a day, and for the first time spread outpaces the speed at which administrations can respond.\n\nThe good news is that this H3N2 shares its neuraminidase with the H2N2 of 1957, so many people retain partial immunity and mortality is lower. The bad news is that national assessments diverge sharply: some countries see their mortality peak in the winter of 1968, others a year later.\n\nYour challenge is to stay alert inside a pandemic that looks manageable. When the death toll is not frightening, every measure is accused of over-reaction, and the hospital workload curve has nothing to do with what the public feels.\n\nThe year also leaves a long-term problem. H3N2 joins the seasonal influenzas, and the vaccine strain must be updated every year. The pandemic did not end. It moved in.',
    '十一年前、ウイルスは船と鉄道で動きました。今度は飛行機です。ジェット旅客機が大陸間の移動を二週間から一日に短縮し、拡散の速度が初めて行政の反応速度を上回ります。\n\n良い知らせは、このH3N2が1957年のH2N2とノイラミニダーゼを共有し、多くの人が部分的な免疫を保つため致死率が低いことです。悪い知らせは、各国の評価が大きく分かれたことです。死亡のピークが1968年の冬に来た国もあれば、一年遅れて現れた国もありました。\n\nあなたの課題は、「何とかなりそうに見える」大流行のなかで警戒を保つことです。死者数が人を怖がらせない水準だと、あらゆる措置は大げさだと批判され、病院の負荷曲線は市民の実感とまったく噛み合いません。\n\nこの年は長期的な宿題も残しました。H3N2は季節性インフルエンザの一員となり、毎年ワクチン株を更新せねばなりません。大流行は終わったのではなく、住み着いたのです。'),
  pathogen: {
    name: T('A 型流感病毒 H3N2', 'Influenza A H3N2', 'A型インフルエンザウイルスH3N2'),
    r0: 1.6, r0Range: [1.3, 1.9], latent: 1, incub: 2, infectious: 5, serial: 2.6, presym: 0.25, asymp: 0.3,
    hosp: 0.009, hospDays: 7, ifr: 0.0012, ifrRange: [0.0005, 0.003], ageSkew: 0.6,
    routes: { resp: 0.85, air: 0.08, contact: 0.07, fecal: 0, vector: 0, fluid: 0 },
    season: { amp: 0.45, mode: 'winter' }, waning: 730, noso: 0.1, disp: 0.35,
    note: T('因與前一型共用神經胺酸酶，部分族群具交叉保護，死亡以長者為主。', 'Shared neuraminidase with the preceding subtype gives partial cross-protection; deaths fall mainly on the elderly.', '前の亜型とノイラミニダーゼを共有するため部分的な交差防御があり、死亡は主に高齢者に生じます。'),
    sources: ['Viboud C et al. J Infect Dis , 2005 (1968 pandemic mortality)', 'Jester BJ et al. Am J Public Health 2020 (1968 pandemic review)'],
  },
  origin: { country: 'HKG', city: 'Hong Kong', startDate: '1968-07-13', seedInf: 30, preDays: 14 },
  eraRules: {
    unavailable: ['dx.pcr', 'dx.poc', 'gen.seq', 'dig.tracing', 'tx.mab', 'vx.mrna', 'vx.vector', 'log.ultracold', 'gov.pheic'],
    weakened: { 'vax.campaign': 0.45, 'mfg.scale1': 0.4, 'ops.forecast': 0.3, 'gov.ihr': 0.4 },
    travelScale: 0.55, travelMode: 'jet-air', infoSpeedDays: 1,
    note: T('航空網是本役的主要擴散機制：旅行限制的效果有限且代價高，重點在於國內整備速度。', 'The air network is the main mechanism of spread here. Travel restrictions achieve little at high cost; what matters is the speed of domestic preparation.', '本シナリオの主な拡散機構は航空網です。渡航制限は効果が乏しく代償が大きい一方、重要なのは国内体制を整える速さです。'),
  },
  victory: {
    primary: T('在不依賴旅行禁令的前提下，使全球死亡低於歷史估計。', 'Keep global deaths below the historical estimate without relying on travel bans.', '渡航禁止に頼らずに、世界の死者を史実推計より低く抑えること。'),
    secondary: [T('長者疫苗接種率在冬季前達成目標。', 'Reach the target coverage in the elderly before winter.', '冬の前に高齢者の接種率目標を達成すること。'),
      T('第二年的延後波被提前辨識並處置。', 'The delayed wave in the second year is recognised early and acted on.', '二年目の遅れた波を早期に把握し、対処すること。')],
    fail: T('因為「這次比較輕」而解除監測，導致第二年死亡高於第一年。', 'Surveillance is stood down because "this one is mild", and the second year kills more than the first.', '「今回は軽い」として監視を解き、二年目の死者が一年目を上回ること。'),
  },
  historicalOutcome: {
    cases: T('全球廣泛流行', 'Worldwide', '世界的に広く流行'),
    deaths: T('估計約 100 萬人（研究區間約 50 萬至 200 萬）', 'Estimated about 1 million, with study ranges of roughly 0.5 to 2 million', '推計約100万人（研究により約50万〜200万人）'),
    duration: T('1968 年至 1970 年，各國高峰時間不一', '1968 to 1970, with peaks at different times in different countries', '1968〜1970年。ピークの時期は国により異なる'),
    uncertainty: T('部分歐洲國家的死亡高峰出現在第二個冬天，直接比較各國數字容易誤導。', 'Several European countries had their mortality peak in the second winter, so direct comparisons between countries can mislead.', '欧州の一部の国では死亡のピークが二度目の冬に来たため、国どうしの単純な比較は誤解を招きます。'),
    sources: ['Viboud C et al. J Infect Dis 2005', 'Jester BJ et al. Am J Public Health 2020'],
  },
  beats: [
    beat('b.jet', day(50), T('二十四小時', 'Twenty-four Hours', '二十四時間'), T('第一批境外病例出現在數千公里外的城市，距離首例通報只有幾天。航空時代的疫情，不再給你數週的準備時間。', 'The first imported cases appear in cities thousands of kilometres away, days after the first notification. In the age of the aeroplane an epidemic no longer grants you weeks.', '最初の輸入例が数千キロ離れた都市に現れます。初発の届出からわずか数日です。航空機の時代、流行はもう数週間の猶予をくれません。'), { choices: [
      opt('domestic', T('放棄邊境阻絕，全力國內整備', 'Give up on keeping it out and prepare at home', '水際での阻止を断念し、国内整備に全力を注ぐ'), { preparedness: +2, politicalCapital: -2 }),
      opt('border', T('實施入境管制', 'Impose entry controls', '入国管理を実施する'), { delayDays: +4, economy: -2, preparedness: -1 })] }),
    beat('b.mild', day(110), T('「這次比較輕」', '"This One Is Mild"', '「今回は軽い」'), T('早期數據顯示死亡率低於 1957 年。輿論開始質疑防疫措施的必要性，而醫院的門診量正在上升。', 'Early data show lower mortality than 1957. Commentators begin to question whether measures are needed at all, while outpatient numbers climb.', '初期データは1957年より致死率が低いことを示します。論調は措置の必要性を疑い始めますが、外来患者は増え続けています。'), { choices: [
      opt('both', T('同時公布死亡率與醫療負荷兩條曲線', 'Publish both curves: mortality and health system load', '致死率と医療負荷、二つの曲線を併せて公表する'), { trust: +2, compliance: +1 }),
      opt('reassure', T('以「溫和」為主要訊息', 'Make "mild" the main message', '「軽い」を主たるメッセージにする'), { compliance: -2, lateSurge: +1 })] }),
    beat('b.vaccine', day(125), T('疫苗來得及，但是給誰', 'The Vaccine Arrives in Time: for Whom', 'ワクチンは間に合う。では誰に'), T('疫苗產能比 1957 年好，但仍不足以涵蓋全人口。死亡集中在長者，而傳播集中在年輕人。', 'Capacity is better than in 1957 but still short of the whole population. Deaths concentrate in the elderly; transmission concentrates in the young.', '生産能力は1957年より改善しましたが、全人口には足りません。死亡は高齢者に、伝播は若年層に集中しています。'), { choices: [
      opt('elderly', T('長者與慢性病患者優先', 'The elderly and the chronically ill first', '高齢者と基礎疾患のある人を優先'), { deaths: -0.2 }),
      opt('workers', T('關鍵產業人員優先', 'Essential workers first', '基幹産業の従事者を優先'), { continuity: +2, deaths: +0.05 })] }),
    beat('b.hospital', day(165), T('沒有崩潰，只有耗盡', 'Not Collapse, but Depletion', '崩壊ではなく、枯渇'), T('醫院沒有倒，只是每個人都在加班。沒有新聞畫面的過載，往往比有畫面的更久。', 'The hospitals do not fall over; everyone simply works longer. Overload without pictures lasts longer than overload with them.', '病院は倒れません。ただ全員が長く働くだけです。絵にならない過負荷は、絵になる過負荷より長く続きます。'), { choices: [
      opt('relief', T('輪替人力、延後非急迫業務、提供實質支援', 'Rotate staff, defer non-urgent work, give real support', '人員を交代させ、緊急でない業務を延期し、実質的な支援を行う'), { hcwBurnout: -2, capacity: +1 }),
      opt('carryon', T('維持現狀', 'Carry on', '現状を維持する'), { hcwBurnout: +3, attrition: +2 })] }),
    beat('b.secondyear', day(500), T('第二個冬天', 'The Second Winter', '二度目の冬'), T('部分國家的死亡高峰出現在第二年。此時監測已鬆懈、疫苗接種率停滯、公眾注意力已經移開。', 'In several countries the mortality peak comes in the second year, when surveillance has relaxed, coverage has stalled and attention has moved on.', '一部の国では死亡のピークが二年目に訪れます。そのころには監視は緩み、接種率は停滞し、人々の関心は別へ移っています。'), { choices: [
      opt('restart', T('在入冬前重啟監測與補接種', 'Restart surveillance and catch-up vaccination before winter', '冬の前に監視と追加接種を再開する'), { secondYearDeaths: -0.3 }),
      opt('assume', T('假設大流行已經結束', 'Assume the pandemic is over', '大流行は終わったものと考える'), { secondYearDeaths: +0.3 })] }),
    beat('b.endemic', day(620), T('它搬進來住下了', 'It Has Moved In', '住み着いた'), T('H3N2 成為季節性流感的一部分。接下來每一年，你都要重新評估病毒株、重新接種、重新解釋為什麼去年打過今年還要再打。', 'H3N2 becomes one of the seasonal influenzas. Every year from now you must reassess the strain, vaccinate again, and explain again why last year\'s dose is not enough.', 'H3N2は季節性インフルエンザの一つになります。以後毎年、株を評価し直し、接種をやり直し、昨年受けたのになぜ今年も必要なのかを説明し直すことになります。'), { choices: [
      opt('system', T('建立年度病毒株更新與接種體系', 'Build an annual strain-update and vaccination system', '年次の株更新と接種の体制を構築する'), { seasonalReadiness: +3 }),
      opt('adhoc', T('每年臨時決定', 'Decide afresh each year', '毎年その都度決める'), { seasonalReadiness: -2 })] }),
  ],
};
