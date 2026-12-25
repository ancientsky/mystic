// The eight hidden "truth packages" of 「未明」. One is selected secretly from the campaign seed (see logic.js).
// The surface of the world is identical in all eight (same seven patients, same ship, same institute, same rumours);
// only the cause differs. Text here is shown to the player ONLY in the After-Action Review.
//
// params: epidemiological truth (days unless noted). r0 = person-to-person R0 in the community (0 = none).
// tools:  what each response class really does:  2 decisive · 1 helps · 0 theatre (cost without benefit) · -1 backfires
// stances: who is right / wrong / lying in this truth (cast ids, see cast.js)
// sim:    overrides for the sim's hidden-parameter pathogen (see docs/MYSTERY_BIBLE.md §9)
import { T } from './helpers.js';

const R = (resp, air, contact, fecal, vector, fluid) => ({ resp, air, contact, fecal, vector, fluid });

export const TRUTH_PACKAGES = [
  {
    id: 'a', code: 'SILENT HOST',
    name: T('沉默宿主', 'Silent Host', '沈黙の宿主'),
    logline: T(
      '病毒不在港口，在山腳下的鹿場。鹿不會生病，所以沒有人看牠們。',
      'The virus was never in the port. It was in the deer sheds below the hills. The deer do not sicken, so nobody looked at them.',
      'ウイルスは港にはいなかった。山裾の鹿舎にいた。鹿は発症しない。だから誰も鹿を見なかった。'),
    truth: { route: 'zoonotic', source: 'livestock', incubation: 'medium', origin: 'spillover' },
    params: {
      agent: 'novel henipa-like paramyxovirus', r0: 0.5, r0Range: [0.3, 0.7], r0Hospital: [1.2, 1.6], dispersionK: 0.2,
      incubation: { mean: 9, range: [4, 16] }, infectious: { from: 0, days: 7 }, serial: 11, presym: 0.02, asymp: 0.25,
      cfrRecognised: 0.4, ifr: 0.25, agePattern: 'men 40-69, occupational', p2p: 'limited',
      reservoir: 'unidentified wildlife (suspected bats); farmed deer are a silent amplifying host',
      spilloverPerWeek: [3, 8], season: 'velvet-antler harvest, March-June',
    },
    fingerprint: {
      curve: T('低而不齊的鋸齒，數週不見指數成長；偶有院內突波。', 'A low, ragged sawtooth with no exponential growth for weeks; occasional hospital bursts.', '低く不揃いな鋸歯状。数週間、指数的増加なし。時折の院内バースト。'),
      space: T('山麓鄉鎮與市區蔘藥行，而非港區。', 'Foothill townships and city tonic shops, not the docks.', '港湾ではなく、山麓の町と市内の漢方薬店。'),
      people: T('七成為四十至六十九歲男性；鹿農、割茸班、蔘藥行、醫護。', '70% men aged 40-69: deer farmers, velvet-cutting crews, tonic-shop staff, hospital workers.', '7割が40〜69歳の男性。鹿農家、鹿茸の採取班、薬店、医療従事者。'),
      lab: T('人類病例的序列分屬數個支系——單一引入解釋不了這樣的多樣性。', 'Human sequences fall into several lineages: more diversity than one introduction could produce in the time.', 'ヒト症例の配列が複数系統に分かれる。単一の流入では説明できない多様性。'),
    },
    tools: { animal_source: 2, ipc: 2, contact_tracing: 1, risk_comms: 1, quarantine: 0, lockdown: 0, port_closure: 0, vaccine_rd: 0, cull_nocomp: -1, attribution_public: -1 },
    stances: { right: ['ljavaus', 'batbayar'], wrong: ['hsu', 'haddad', 'whitlock'], lying: [], compromised: ['holmqvist'] },
    reveal: [
      T('船員的肺炎驗出退伍軍人菌。七人之中，有一人從來不屬於這場疫情。', 'The crewman\'s pneumonia is Legionella. One of the seven was never part of this outbreak.', '船員の肺炎はレジオネラだった。七人のうち一人は、最初からこの流行の外にいた。'),
      T('三名碼頭工人的共同點不是碼頭，是二月二十二日的一桌鹿茸酒。', 'What the three dockers shared was not the dock. It was a table and a bottle of antler-blood wine on 22 February.', '三人の港湾労働者の共通点は埠頭ではなかった。2月22日の宴席と、鹿茸の血酒だった。'),
      T('鹿群血清陽性率六成一。沒有一頭發燒。', 'Herd seroprevalence: 61%. Not one animal febrile.', '鹿群の抗体陽性率61%。発熱した個体は一頭もいない。'),
    ],
    endings: ['e.silent-host', 'e.theatre'],
    sim: { base: 'diseasex', archetype: 'respiratory', over: { r0: 0.5, latent: 8, incub: 9, infectious: 7, serial: 11, presym: 0.02, asymp: 0.25, hosp: 0.6, ifr: 0.25, ageSkew: 0.4, disp: 0.9, routes: R(0.35, 0.05, 0.25, 0, 0, 0.35), noso: 0.45, spill: 0.8 }, process: 'spillover', origin: ['TWN', 'Kaohsiung'], second: ['JPN', 'Sapporo'] },
  },
  {
    id: 'b', code: 'LONG SHADOW',
    name: T('長影', 'Long Shadow', '長い影'),
    logline: T(
      '你看見的每一例，都是五週前的事。星光抵達時，星已經不在原處。',
      'Every case you saw was five weeks old. By the time the light arrives, the star has moved.',
      'あなたが見た症例はすべて五週間前の出来事だった。光が届く頃、星はもうそこにいない。'),
    truth: { route: 'p2p-resp', source: 'human', incubation: 'long', origin: 'spillover' },
    params: {
      agent: 'novel respiratory-mucosal virus with a long prodrome', r0: 2.4, r0Range: [2.0, 2.9], dispersionK: 0.6,
      incubation: { mean: 24, range: [12, 40] }, infectious: { from: -10, days: 15 }, generation: 17, serial: 17, presym: 0.65, asymp: 0.3,
      doublingDays: 13.5, ifr: 0.008, neuroAmongSymptomatic: 0.06, agePattern: 'severity rises with age', p2p: 'sustained',
      reservoir: 'humans now; the original spillover is months old and unrecoverable',
      lag: 'reports trail infections by ~31 days (24 incubation + 7 reporting) = 2.3 doublings; with 1:20 ascertainment the visible count is ~1% of reality',
    },
    fingerprint: {
      curve: T('多城同步、平滑的指數上升；序列間隔趨近於零甚至為負。', 'Smooth exponential rise in many cities at once; serial intervals near zero or negative.', '複数都市で同時に、滑らかな指数増加。発症間隔はゼロ近く、時に負。'),
      space: T('只在有人去找的地方被發現——路燈下的鑰匙。', 'Found only where someone looked: keys under the streetlight.', '探した場所でしか見つからない——街灯の下の鍵。'),
      people: T('病例之間找不到關聯；同住者往往「同時」發病。', 'No links between cases; household members fall ill "together".', '症例間に接点なし。同居家族はしばしば「同時に」発症する。'),
      lab: T('零病例的城市，汙水已呈陽性；血清盛行率是通報數的百倍。', 'Wastewater positive in cities with zero cases; seroprevalence a hundred times the reported count.', '症例ゼロの都市で下水が陽性。抗体保有率は報告数の百倍。'),
    },
    tools: { wastewater: 2, serosurvey: 2, ext_tracing: 2, masks: 1, lockdown: 1, vaccine_rd: 1, contact_tracing: 0, quarantine: -1, port_closure: 0, animal_source: 0, attribution_public: -1 },
    stances: { right: ['hayase', 'kirishima'], wrong: ['haddad', 'hsu', 'shen', 'whitlock'], lying: [], compromised: [] },
    reveal: [
      T('十四天隔離期滿、採檢陰性解除的人，在第二十三天發病。', 'A contact released after fourteen days and a negative test falls ill on day twenty-three.', '14日間の隔離を終え、陰性で解除された接触者が、23日目に発症する。'),
      T('一月的殘餘血清，高雄：百分之一點九陽性。那時，一個病例都還沒有。', 'Residual sera from January, Kaohsiung: 1.9% positive. There was not yet a single case.', '1月の残余血清、高雄：陽性率1.9%。その時点で、症例はまだ一例もなかった。'),
      T('模型重跑。把潛伏期從五天改成二十四天，現在的感染人數多了兩個零。', 'The model is rerun. Changing incubation from five days to twenty-four adds two zeros to the present.', 'モデルを回し直す。潜伏期を5日から24日に変えると、現在の感染者数にゼロが二つ増えた。'),
    ],
    endings: ['e.long-shadow'],
    sim: { base: 'diseasex', archetype: 'respiratory', over: { r0: 2.4, latent: 14, incub: 24, infectious: 15, serial: 17, presym: 0.65, asymp: 0.3, hosp: 0.04, ifr: 0.008, ageSkew: 0.9, disp: 0.4, routes: R(0.5, 0.35, 0.15, 0, 0, 0), noso: 0.1, spill: 0 }, process: 'propagated', reportLagExtra: 7, preDays: 75, origin: ['TWN', 'Kaohsiung'], second: ['JPN', 'Sapporo'] },
  },
  {
    id: 'c', code: 'FALLEN DUST',
    name: T('落塵', 'Fallen Dust', '降る塵'),
    logline: T(
      '沒有人傳染給任何人。風把它帶來，我們卻把人關了起來。',
      'No one gave it to anyone. The wind carried it, and we locked up the people.',
      '誰も誰にもうつしていなかった。風が運んだのに、私たちは人を閉じ込めた。'),
    truth: { route: 'environmental', source: 'soil-climate', incubation: 'long', origin: 'climate' },
    params: {
      agent: 'thermotolerant dimorphic soil fungus (novel lineage), carried on bulk biomass cargo and now seeded in dredge spoil', r0: 0, p2p: 'none',
      incubation: { mean: 18, range: [7, 42] }, attackRateHeavy: [0.15, 0.25], attackRateDownwind: [0.0005, 0.003],
      cnsAmongSymptomatic: 0.15, cfrHospUntreated: 0.18, cfrHospAzole: 0.05, agePattern: 'men over 50, diabetics, steroid users, outdoor workers',
      reservoir: 'soil and wood dust; range extended by warming and drought', driver: 'dry north-easterly wind episodes and unloading days, lag 2-4 weeks',
    },
    fingerprint: {
      curve: T('病例落在東北風與卸貨日之後二到四週；不因隔離而改變。', 'Cases follow dry north-easterlies and unloading days by 2-4 weeks; isolation changes nothing.', '乾いた北東風と荷揚げ日の2〜4週後に症例。隔離しても変わらない。'),
      space: T('自木片碼頭與浚渫土堆向下風處延伸的羽狀分布。', 'A plume downwind of the wood-chip berth and the dredge-spoil stockpile.', '木材チップ埠頭と浚渫土置き場から風下へ伸びる扇状の分布。'),
      people: T('照護者無人感染；護理師住在下風處。家犬比人早咳。', 'No carer infected; the nurse lives downwind. The dogs coughed before the people did.', '看護した者は誰も感染していない。看護師の自宅は風下。犬は人より先に咳をした。'),
      lab: T('病毒檢驗全陰；β-D-葡聚醣陽性、嗜酸性球偏高；類固醇使病情惡化。', 'All viral tests negative; beta-D-glucan positive, eosinophilia; steroids make patients worse.', 'ウイルス検査はすべて陰性。β-D-グルカン陽性、好酸球増多。ステロイドで悪化。'),
    },
    tools: { env_control: 2, antifungal: 2, risk_comms: 1, steroids: -1, quarantine: 0, lockdown: 0, contact_tracing: 0, port_closure: 0, antiviral_rd: 0, vaccine_rd: 0, attribution_public: -1 },
    stances: { right: ['ljavaus', 'batbayar', 'hayase'], wrong: ['kirishima', 'whitlock', 'shen'], lying: ['port-operator'], compromised: [] },
    reveal: [
      T('二百一十二名同住接觸者，追蹤滿四十二天：零。', 'Two hundred and twelve household contacts, followed for forty-two days: zero.', '同居接触者212人、42日間の追跡：ゼロ。'),
      T('護理師沒有照顧過任何一名病人。她家的陽台，面向木片碼頭。', 'The nurse never cared for a single patient. Her balcony faces the wood-chip berth.', '看護師は患者を一人も担当していなかった。彼女のベランダは木材チップ埠頭を向いている。'),
      T('病理科重看切片。這一次，沒有人告訴他們要找病毒。', 'Pathology re-reads the slides. This time nobody has told them to look for a virus.', '病理部が標本を見直す。今度は、誰も「ウイルスを探せ」とは言わなかった。'),
    ],
    endings: ['e.theatre', 'e.laurels'],
    sim: { base: 'diseasex', archetype: 'respiratory', over: { r0: 0, latent: 18, incub: 18, infectious: 0, serial: 0, presym: 0, asymp: 0.6, hosp: 0.08, ifr: 0.012, ageSkew: 0.7, routes: R(0, 1, 0, 0, 0, 0), noso: 0, spill: 0 }, process: 'environmental', driver: 'wind+cargo', origin: ['TWN', 'Kaohsiung'], second: ['JPN', 'Sapporo'] },
  },
  {
    id: 'd', code: 'SLOW BURN',
    name: T('慢火', 'Slow Burn', '弱火'),
    logline: T(
      '病例已經在人的身體裡了。我們能改變的，只有還沒打下去的那一針。',
      'The cases were already inside people. The only thing left to change was the injection not yet given.',
      '症例はすでに人々の体内にあった。変えられるのは、まだ打たれていない一本だけだった。'),
    truth: { route: 'vehicle', source: 'product', incubation: 'vlong', origin: 'industrial' },
    params: {
      agent: 'neurotropic bornavirus-like agent contaminating one production campaign of an injectable "recovery" biologic (Lumacell)', r0: 0, p2p: 'none (blood and tissue only, theoretical)',
      incubation: { mean: 75, range: [40, 150] }, attackRatePerRecipient: [0.06, 0.09], doseResponse: 'risk rises with number of injections',
      recipients: 38000, countries: 6, expectedCases: [2300, 3400], cfrClinical: 0.45, agePattern: 'adults 30-70; shift workers, clinic clientele, nurses; no children',
      reservoir: 'none in nature that matters now; the vehicle is the lot',
      note: 'the pneumonia is aspiration, secondary to encephalopathy',
    },
    fingerprint: {
      curve: T('緩慢寬闊的對數常態隆起，任何防疫措施都不影響它。', 'A slow, broad log-normal hump that no public-health measure bends.', 'ゆっくりとした幅広い対数正規の山。どんな対策でも曲がらない。'),
      space: T('沒有地理中心；有的是生活型態的中心。', 'No geographic focus; a behavioural one.', '地理的な中心はない。あるのは生活様式の中心だ。'),
      people: T('沒有兒童。夫妻同時發病——因為他們一起去打針。劑量越多，風險越高。', 'No children. Couples fall ill together because they went together. More injections, more risk.', '小児はゼロ。夫婦が同時に発症する——一緒に打ちに行ったからだ。回数が多いほど危険。'),
      lab: T('神經症狀先於肺炎；影像是吸入性的重力分布。腦脊髓液有寡株帶。', 'Neurological signs precede the pneumonia; imaging shows dependent, aspiration-pattern infiltrates. Oligoclonal bands in CSF.', '神経症状が肺炎に先行。画像は誤嚥性の重力依存分布。髄液にオリゴクローナルバンド。'),
    },
    tools: { product_recall: 2, risk_comms: 2, ipc: 0, quarantine: 0, lockdown: 0, contact_tracing: 0, port_closure: 0, vaccine_rd: 0, animal_source: 0, attribution_public: 0, cull_nocomp: -1 },
    stances: { right: ['hayase', 'brandao', 'qureshi'], wrong: ['hsu', 'haddad', 'batbayar'], lying: ['acheson', 'holmqvist'], compromised: ['holmqvist'] },
    reveal: [
      T('早瀨把病歷依時間排開：每一個人，都是先糊塗，才咳嗽。', 'Hayase lays the charts out in time order. Every one of them was confused before they coughed.', '早瀬がカルテを時系列に並べる。全員、咳より先に意識が混濁していた。'),
      T('日本的捐血問診表上有一題，七名病例之中五人答了「是」。', 'There is one question on the Japanese blood-donor form. Five of seven cases would have answered yes.', '日本の献血問診票に一つの質問がある。七例のうち五人が「はい」と答えるはずだった。'),
      T('批號 LC-3009。三萬八千支。最後一支在十一天前打完。', 'Lot LC-3009. Thirty-eight thousand vials. The last one was given eleven days ago.', 'ロットLC-3009。3万8千本。最後の一本は11日前に打たれた。'),
    ],
    endings: ['e.quiet-protocol', 'e.theatre'],
    sim: { base: 'diseasex', archetype: 'respiratory', over: { r0: 0, latent: 75, incub: 75, infectious: 0, serial: 0, presym: 0, asymp: 0.1, hosp: 0.9, ifr: 0.4, ageSkew: 0.2, routes: R(0, 0, 0, 0, 0, 1), noso: 0, spill: 0 }, process: 'vehicle', exposed: 38000, attack: 0.075, origin: ['TWN', 'Kaohsiung'], second: ['JPN', 'Sapporo'] },
  },
  {
    id: 'e', code: 'THAW',
    name: T('融冰', 'Thaw', '融解'),
    logline: T(
      '那艘船確實有問題。只是源頭不在船上——在正在融化的地底下，而地不會停。',
      'The ship was guilty after all. But the source was not aboard. It was in ground that is thawing, and the ground will not stop.',
      'あの船はやはり黒だった。ただし源は船にはない。融けていく大地の中にあり、大地は止まらない。'),
    truth: { route: 'environmental', source: 'cryosphere', incubation: 'short', origin: 'climate' },
    params: {
      agent: 'ancient-lineage spore-forming bacterium of the anthrax group, in thawed permafrost cores and their meltwater', r0: 0, p2p: 'none',
      incubation: { mean: 4, range: [1, 6], tailDays: 40 }, attackRateEnclosed: [0.3, 0.5], cfrLate: 0.45, cfrEarlyAntibiotics: 0.15,
      agePattern: 'occupational: dock gang, customs, core-repository staff; one take-home exposure',
      reservoir: 'thawing ground; upstream reindeer die-off', pepDays: 60,
    },
    fingerprint: {
      curve: T('各機構開箱日後的尖銳單峰；四十天內仍有零星尾端病例。', 'Sharp point-source spikes after each crate-opening date; scattered tail cases out to forty days.', '各機関の開梱日の直後に鋭い単峰。40日目まで散発的な尾を引く。'),
      space: T('三個地址：冷藏艙、海關查驗場、岩芯庫。', 'Three addresses: the reefer hold, the customs inspection shed, the core repository.', '三つの住所：冷蔵船倉、税関検査場、コア保管庫。'),
      people: T('沒有續發病例。唯一的「家庭傳播」，是丈夫的工作服。', 'No secondary cases. The only "household transmission" was a husband\'s work clothes.', '二次感染なし。唯一の「家庭内感染」は、夫の作業着だった。'),
      lab: T('縱膈腔增寬、出血性腦膜炎。血液培養的革蘭氏陽性桿菌，被當成汙染丟了。', 'Widened mediastinum, haemorrhagic meningitis. Gram-positive rods in blood culture, discarded as a contaminant.', '縦隔拡大、出血性髄膜炎。血液培養のグラム陽性桿菌は、汚染菌として廃棄されていた。'),
    },
    tools: { pep_antibiotic: 2, env_control: 2, product_recall: 1, risk_comms: 1, quarantine: 0, lockdown: 0, contact_tracing: 0, vaccine_rd: 0, port_closure: 0, attribution_public: -1 },
    stances: { right: ['hsu', 'batbayar', 'brandao'], wrong: ['kirishima', 'haddad', 'whitlock'], lying: ['acheson'], compromised: ['holmqvist'] },
    reveal: [
      T('霧島調出被丟棄的培養紀錄：四套血瓶，同一種「汙染菌」。汙染不會挑病人。', 'Kirishima pulls the discarded culture logs: four bottle sets, the same "contaminant". Contamination does not choose its patients.', '霧島が廃棄された培養記録を引き出す。4セットすべてに同じ「汚染菌」。汚染は患者を選ばない。'),
      T('護理師的丈夫是海關查驗員。他那天的制服，是她洗的。', 'The nurse\'s husband is a customs examiner. She washed his uniform that night.', '看護師の夫は税関の検査官。あの日の制服を洗ったのは彼女だった。'),
      T('同一批岩芯，還在五個國家的冷凍庫裡。北方的馴鹿，已經死了兩千頭。', 'Cores from the same campaign sit in freezers in five countries. In the north, two thousand reindeer are already dead.', '同じ採取回のコアが5か国の冷凍庫にある。北ではすでにトナカイ2千頭が死んでいる。'),
    ],
    endings: ['e.thaw', 'e.theatre', 'e.laurels'],
    sim: { base: 'diseasex', archetype: 'respiratory', over: { r0: 0, latent: 4, incub: 4, infectious: 0, serial: 0, presym: 0, asymp: 0.1, hosp: 0.85, ifr: 0.3, ageSkew: 0, routes: R(0, 1, 0, 0, 0, 0), noso: 0, spill: 0 }, process: 'point-source', sources: 5, origin: ['TWN', 'Kaohsiung'], second: ['JPN', 'Sapporo'] },
  },
  {
    id: 'f', code: 'QUIET PROTOCOL',
    name: T('靜默協議', 'Quiet Protocol', '沈黙の手順'),
    logline: T(
      '第一代病例不在任何名單上。有人把他們的病假單，改成了特休。',
      'The first generation of cases is on no list. Someone changed their sick leave to annual leave.',
      '第一世代の症例はどの名簿にも載っていない。誰かが彼らの病欠を有給休暇に書き換えた。'),
    truth: { route: 'p2p-resp', source: 'facility', incubation: 'medium', origin: 'lab' },
    params: {
      agent: 'wildlife-origin respiratory virus (unmodified field isolate) acquired in a routine-work accident at a contract laboratory', r0: 1.6, r0Range: [1.3, 1.9], dispersionK: 0.4,
      incubation: { mean: 6, range: [3, 11] }, infectious: { from: -1, days: 7 }, serial: 6.5, presym: 0.25, asymp: 0.3,
      ifr: 0.012, neuroAmongSymptomatic: 0.04, agePattern: 'severity rises with age', p2p: 'sustained',
      reservoir: 'none locally; the introduction was a single human infection about six weeks before the index cluster',
      hidden: 'first generation (laboratory staff and their dormitory) removed from view by the institution',
    },
    fingerprint: {
      curve: T('六到七天一波的世代傳播；第一代不見了。', 'Propagated waves six to seven days apart, with the first generation missing.', '6〜7日周期の世代波。第一世代が欠けている。'),
      space: T('最早病例的重心在科學園區宿舍與接駁車路線，不在港口。', 'The centroid of the earliest cases is the science-park dormitory and its shuttle route, not the port.', '初期症例の重心は港ではなく、サイエンスパークの寮とシャトルバス路線。'),
      people: T('星槎三週前的病假人數是平日五倍；名單上卻一個星槎員工也沒有。', 'Asterion sick leave ran at five times baseline three weeks earlier; yet no Asterion employee is on the line list.', '3週間前、アステリオンの病欠は平時の5倍。だが症例リストに同社の社員は一人もいない。'),
      lab: T('序列幾乎毫無變異；共同祖先約在首例前五到六週。市場與牧場的動物全陰。', 'Near-zero genetic diversity; common ancestor five to six weeks before the index. Every animal sampled is negative.', '遺伝的多様性はほぼゼロ。共通祖先は初発の5〜6週間前。動物検体はすべて陰性。'),
    },
    tools: { contact_tracing: 2, ipc: 2, masks: 1, quarantine: 1, vaccine_rd: 1, wastewater: 1, lockdown: 0, port_closure: 0, animal_source: 0, attribution_public: -1 },
    stances: { right: ['brandao', 'qureshi', 'whitlock'], wrong: ['batbayar', 'nwosu', 'hsu'], lying: ['acheson', 'holmqvist'], compromised: ['holmqvist', 'nwosu'] },
    reveal: [
      T('分子鐘把共同祖先放在一月下旬。那時，名單上的第一個人還沒有任何症狀。', 'The molecular clock places the common ancestor in late January. The first name on the list had no symptoms yet.', '分子時計は共通祖先を1月下旬に置く。リストの最初の一人は、まだ何の症状もなかった。'),
      T('園區接駁車的刷卡紀錄，和最早十二例的住址，疊在同一條線上。', 'Swipe records from the park shuttle and the addresses of the twelve earliest cases fall on one line.', 'パークのシャトルバスの乗車記録と、最初の12例の住所が一本の線に重なる。'),
      T('布蘭當交出一份事故報告。上面有日期、有簽名，沒有通報。', 'Brandão hands over an incident report. It has a date and a signature. It has no notification.', 'ブランダンが事故報告書を差し出す。日付があり、署名がある。通報の記録だけがない。'),
    ],
    endings: ['e.quiet-protocol'],
    sim: { base: 'diseasex', archetype: 'respiratory', over: { r0: 1.6, latent: 4.5, incub: 6, infectious: 7, serial: 6.5, presym: 0.25, asymp: 0.3, hosp: 0.05, ifr: 0.012, ageSkew: 0.9, disp: 0.5, routes: R(0.5, 0.35, 0.15, 0, 0, 0), noso: 0.15, spill: 0 }, process: 'propagated', concealedGenerations: 1, preDays: 42, origin: ['TWN', 'Kaohsiung'], second: ['JPN', 'Sapporo'] },
  },
  {
    id: 'g', code: 'ATTRIBUTION',
    name: T('歸因', 'Attribution', '帰属'),
    logline: T(
      '有人想讓我們說出一個名字。病只是信封，那個名字才是信。',
      'Someone wanted us to say a name. The disease was only the envelope; the name was the letter.',
      '誰かが私たちに、ある名前を言わせたがっていた。病は封筒にすぎず、その名前こそが手紙だった。'),
    truth: { route: 'environmental', source: 'human-act', incubation: 'medium', origin: 'deliberate' },
    params: {
      agent: 'a known, antibiotic-treatable bacterium whose reference strain sits in dozens of collections worldwide (deliberately left unspecified)', r0: 0, p2p: 'none',
      incubation: { mean: 5, range: [2, 10] }, attackRateAttendees: [0.08, 0.12], cfrUntreated: 0.12, cfrTreated: 0.02,
      venues: 3, window: 'three public venues in three countries within 48 hours', agePattern: 'whoever was in the room',
      reservoir: 'none; no continuing source', trap: 'forged material pointing at a state; the true author is never fully established',
    },
    fingerprint: {
      curve: T('三座互不相連的城市，三條可以完全重疊的曲線。', 'Three unconnected cities, three curves that superimpose exactly.', '互いに繋がりのない3都市で、完全に重なり合う三本の曲線。'),
      space: T('病例共享的是時間與地點，不是人際網絡。', 'Cases share a time and a place, not a network.', '症例が共有するのは時間と場所であって、人間関係ではない。'),
      people: T('誰在那個空間裡，誰就生病。年齡、職業都不重要。', 'Whoever was in the room. Age and occupation explain nothing.', 'その空間にいた者が発症する。年齢も職業も説明にならない。'),
      lab: T('基因體與常見參考株完全相同——全球四十多個菌種庫都有。這不是指紋，是誘餌。', 'Genome identical to a common reference strain held by forty-odd collections. Not a fingerprint. Bait.', 'ゲノムは一般的な標準株と完全一致。世界40以上の保存機関が持つ株だ。指紋ではない。餌だ。'),
    },
    tools: { pep_antibiotic: 2, risk_comms: 2, env_control: 1, quarantine: 0, lockdown: 0, contact_tracing: 0, port_closure: -1, vaccine_rd: 0, animal_source: 0, attribution_public: -2 },
    stances: { right: ['haddad', 'nwosu'], wrong: ['whitlock', 'qureshi', 'batbayar'], lying: ['anonymous-source'], compromised: ['holmqvist'] },
    reveal: [
      T('哈達德把三條流行曲線對齊。它們不是相似，是相同。', 'Haddad aligns the three epidemic curves. They are not similar. They are the same.', 'ハッダードが三本の流行曲線を揃える。似ているのではない。同じなのだ。'),
      T('七個人終於想起同一個晚上：三月一日，港區展覽館。', 'Seven people finally remember the same evening: 1 March, the harbour exhibition hall.', '七人がようやく同じ夜を思い出す。3月1日、港の展示ホール。'),
      T('外洩文件裡的實驗室編碼格式，那個國家在兩年前就停用了。', 'The laboratory code format in the leaked file was retired by that country two years ago.', '流出文書にある研究所コードの書式は、その国が2年前に廃止したものだった。'),
    ],
    endings: ['e.wrong-war', 'e.hold-the-line', 'e.theatre', 'e.laurels'],
    sim: { base: 'diseasex', archetype: 'respiratory', over: { r0: 0, latent: 5, incub: 5, infectious: 0, serial: 0, presym: 0, asymp: 0.2, hosp: 0.5, ifr: 0.05, ageSkew: 0.2, routes: R(0, 1, 0, 0, 0, 0), noso: 0, spill: 0 }, process: 'point-source', sources: 3, simultaneous: true, origin: ['TWN', 'Kaohsiung'], second: ['JPN', 'Sapporo'], third: ['KOR', 'Busan'] },
  },
  {
    id: 'h', code: 'DOUBLE EXPOSURE',
    name: T('雙重曝光', 'Double Exposure', '二重露光'),
    logline: T(
      '我們解開了一個謎，於是停止尋找。另一個一直安靜地在那裡。',
      'We solved one mystery and stopped looking. The other had been there all along, quietly.',
      '一つの謎を解いて、私たちは探すのをやめた。もう一つは、ずっと静かにそこにあった。'),
    truth: { route: 'mixed', source: 'multiple', incubation: 'bimodal', origin: 'compound' },
    params: {
      agent: 'two unrelated processes under one case definition: (1) a marine biotoxin (amnesic-shellfish type) in a processed shellfish product, amplified by mass psychogenic illness in schools; (2) an unremarkable-looking respiratory virus',
      toxin: { onsetHours: [0.5, 36], attackRateEaters: 0.35, p2p: 'none', agePattern: 'older eaters worst; anterograde memory loss' },
      psychogenic: { onset: 'minutes, line-of-sight', agePattern: 'adolescents, girls predominate; rapid recovery' },
      virus: { r0: 1.5, r0Range: [1.3, 1.8], incubation: { mean: 5, range: [2, 9] }, serial: 5.5, presym: 0.3, asymp: 0.4, ifr: 0.006, agePattern: 'pneumonia in the old; no neurological signs', doublingDays: 9.5 },
      p2p: 'virus only',
    },
    fingerprint: {
      curve: T('尖刺疊在一條緩慢上升的指數線上。', 'Spikes superimposed on a slowly rising exponential.', 'ゆっくり立ち上がる指数曲線の上に、鋭い棘が重なる。'),
      space: T('一組跟著配送路線走，一組跟著通勤路線走。', 'One group follows a delivery route; the other follows the commute.', '一方は配送ルートに沿い、もう一方は通勤経路に沿う。'),
      people: T('年齡雙峰、潛伏期雙峰。失憶的人不咳嗽；咳嗽的人不失憶。', 'Bimodal age, bimodal incubation. Those who lose memory do not cough; those who cough keep their memory.', '年齢も潜伏期も二峰性。記憶を失う者は咳をせず、咳をする者は記憶を失わない。'),
      lab: T('一半的檢體什麼都驗不出來——不是實驗室失敗，是定義錯了。', 'Half the specimens test negative for everything. The laboratory did not fail. The definition did.', '検体の半分は何も出ない。検査の失敗ではない。定義が誤っていたのだ。'),
    },
    tools: { split_casedef: 2, product_recall: 2, risk_comms: 2, contact_tracing: 1, masks: 1, wastewater: 1, quarantine: 0, lockdown: -1, port_closure: 0, attribution_public: -1 },
    stances: { right: ['ljavaus', 'haddad'], wrong: ['kirishima', 'hsu', 'shen'], lying: ['processor'], compromised: [] },
    reveal: [
      T('勒法吾斯在筆記本上畫了一條線：「這是兩種病。」', 'Ljavaus draws a line down her notebook page. "These are two sicknesses."', 'ラヴァウスがノートのページに線を一本引く。「これは二つの病気だよ」'),
      T('把病例定義拆成兩半：一邊的曲線是尖的，另一邊的曲線每九天翻一倍。', 'Split the case definition in two. One curve is a spike. The other doubles every nine days.', '症例定義を二つに割る。片方の曲線は鋭い棘。もう片方は9日ごとに倍になる。'),
      T('回收完成後第十九天，記者會的掌聲還沒散，胸腔科的床已經滿了。', 'Nineteen days after the recall, the applause from the press conference has barely faded and the chest wards are full.', '回収完了から19日目。記者会見の拍手がまだ消えないうちに、呼吸器病棟は満床になった。'),
    ],
    endings: ['e.second-outbreak'],
    sim: { base: 'diseasex', archetype: 'respiratory', over: { r0: 1.5, latent: 3.5, incub: 5, infectious: 6, serial: 5.5, presym: 0.3, asymp: 0.4, hosp: 0.03, ifr: 0.006, ageSkew: 1, disp: 0.5, routes: R(0.55, 0.3, 0.15, 0, 0, 0), noso: 0.1, spill: 0 }, process: 'propagated+overlay', overlay: { kind: 'point-source', waves: 3, casesPerWave: [40, 220] }, origin: ['TWN', 'Kaohsiung'], second: ['JPN', 'Sapporo'] },
  },
];

export const PACKAGE_BY_ID = Object.fromEntries(TRUTH_PACKAGES.map((p) => [p.id, p]));

/** Response classes referenced by `tools` (the Evidence Board's "targeted actions" map onto these). */
export const TOOL_CLASSES = ['animal_source', 'ipc', 'contact_tracing', 'ext_tracing', 'risk_comms', 'quarantine', 'lockdown', 'port_closure',
  'vaccine_rd', 'antiviral_rd', 'cull_nocomp', 'attribution_public', 'wastewater', 'serosurvey', 'masks', 'env_control', 'antifungal',
  'steroids', 'product_recall', 'pep_antibiotic', 'split_casedef'];
