// Scenario drafts: outbreaks seeded by goods of unknown origin bought across borders.
// All fictional; the marketplace is a generic, invented one ("境外電商平台／跨境代購／社群團購").
// `history` carries neutral codex background on documented risk categories.
import { L } from './dsl.js';
import { withRules } from './scenario-rules.js';

const S = (o) => withRules(o.id, { ...o, id: `tw.sc.${o.id}`, title: L(o.title), tagline: L(o.tagline), briefing: L(o.briefing),
  objectives: o.objectives.map(([id, zh, en, ja, when]) => ({ id, text: { zh, en, ja }, when })),
  history: { title: L(o.history.title), text: L(o.history.text), sources: o.history.sources } });

/**
 * Same shape as TAIWAN_SCENARIOS (see scenarios-draft.js), with two extra fields:
 *   chain:    id of the event chain (events-ecommerce/) the scenario opens with
 *   spillover: what a global-mode continuation would look like once the goods have crossed more borders
 * All three are written for national mode; `spillover` is the optional global escalation.
 */
export const ECOMMERCE_SCENARIOS = [
  S({ id: 'parcel_of_fur', simScenario: 'mpox', difficulty: 3, tags: ['zoonotic', 'contact', 'one-health', 'ecommerce'],
    chain: 'ec_pet_video', spillover: 'resold animals leaving the country in hand luggage open a global-mode continuation',
    title: ['一箱毛', 'A Parcel of Fur', '毛の小包'],
    tagline: ['十五秒的影片，四百萬次播放，九十四隻動物。', 'Fifteen seconds, four million views, ninety-four animals.', '十五秒の動画、四百万回の再生、九十四匹の動物。'],
    briefing: ['二〇二九年春天，一種沒有人見過的小動物在短影音上爆紅。牠不在任何合法輸入名單上，但是境外電商平台有賣，跨境代購的群組接得很快，包裹上寫「玩具」。\n\n三週後，第一位買家住院：發燒、淋巴結腫大、手上有水泡。獸醫在兩週內看了九隻同種動物，六隻死亡。沒有人知道那一箱裡原本有幾隻，也沒有人知道牠們現在在誰家。\n\n你要處理的不只是一種人畜共通傳染病，還有一條沒有紀錄的供應鏈、一群害怕被罰的飼主，以及一旦說錯話就會出現在公園裡的動物。',
      'Spring 2029. A small animal nobody has seen before is everywhere on short video. It is on no lawful import list, and an overseas marketplace sells it; the cross-border buying groups fill quickly, and the parcels are declared as toys.\n\nThree weeks later the first buyer is admitted: fever, swollen nodes, blisters on the hand. A vet has seen nine of the animals in a fortnight, six of which died. Nobody knows how many were in the crate, and nobody knows whose houses they are in now.\n\nWhat you are handling is not only a zoonosis. It is an unrecorded supply chain, a group of owners afraid of being fined, and animals that will appear in the parks the moment you say the wrong thing.',
      '二〇二九年春。誰も見たことのない小動物が、短い動画で大流行しています。正規の輸入リストには載っていませんが、国外の電子商取引の場では売られ、代理購入のグループはすぐ埋まり、小包には「おもちゃ」と書かれています。\n\n三週間後、最初の買い主が入院します。発熱、リンパ節の腫れ、手の水疱。獣医は二週間で同じ種を九匹診て、六匹が死にました。箱に何匹入っていたのかも、今どの家にいるのかも、誰も知りません。\n\n扱うのは人獣共通感染症だけではありません。記録のない流通、罰を恐れる飼い主たち、そして言葉を一つ誤れば翌朝、公園に現れる動物たちです。'],
    start: { iso: '2029-03-12', phase: 'first-cluster', funds: 260, pc: 45, meters: { data: -10, local: -5 }, surv: { ebs: 1 }, seeds: [{ county: 'TW-TPE', n: 2 }, { county: 'TW-TXG', n: 2 }], abroad: null, flags: [] },
    objectives: [
      ['trace', '找回九十四隻中的八成', 'Account for eight in ten of the ninety-four animals', '九十四匹の八割を把握する', 'f.ec_pet_surrender'],
      ['nodump', '不要引發棄養潮', 'Set off no wave of abandonment', '遺棄の波を起こさない', 'home.trust>=0.55'],
      ['legacy', '留下跨機關的通報與查驗機制', 'Leave a cross-agency notification and inspection mechanism', '機関をまたぐ届出と検査の仕組みを残す', 'f.ec_pet_legacy'],
    ],
    history: { title: ['寵物貿易與人畜共通傳染病', 'The pet trade and zoonoses', 'ペット取引と人獣共通感染症'],
      text: ['經由寵物貿易傳入新病原，是有紀錄的風險類型。最著名的例子是二〇〇三年美國的猴痘疫情：輸入的非洲囓齒動物在經銷過程中與土撥鼠接觸，再傳給飼主與寵物店員工，共通報七十餘例。其他有紀錄的例子包括爬蟲類相關的沙門氏菌感染、鸚鵡熱與輸入囓齒類的漢他病毒。各國因此對特定物種採輸入管制與檢疫，而跨境郵包與社群交易，正是這些管制最難覆蓋的一塊。',
        'A new pathogen arriving through the pet trade is a documented category of risk. The best-known example is the 2003 mpox outbreak in the United States, where imported African rodents were held alongside prairie dogs in distribution and the infection passed to owners and pet shop staff, with more than seventy cases reported. Others include reptile-associated salmonellosis, psittacosis, and hantaviruses in imported rodents. Import controls and quarantine for particular species exist for this reason, and cross-border parcels and social commerce are the part of that control that is hardest to reach.',
        'ペット取引を通じて新しい病原体が入ることは、記録のある危険の類型です。最もよく知られるのは二〇〇三年の米国のエムポックス流行で、輸入されたアフリカ産げっ歯類が流通の過程でプレーリードッグと接触し、飼い主やペット店の従業員に感染が広がり、七十例あまりが報告されました。ほかに、爬虫類に関連するサルモネラ症、オウム病、輸入げっ歯類のハンタウイルスがあります。特定の種に輸入規制と検疫があるのはこのためで、国境を越える小包とSNS上の取引は、その規制が最も届きにくい部分です。'],
      sources: ['US CDC, Multistate Outbreak of Monkeypox — Illinois, Indiana, and Wisconsin, 2003 (MMWR)', 'WHO, Mpox fact sheet', 'ECDC, Reptile-associated salmonellosis and exotic pet-related zoonoses', 'WOAH (OIE), Terrestrial Animal Health Code — importation of live animals'] } }),

  S({ id: 'blank_in_the_arm', simScenario: 'measles', difficulty: 4, tags: ['vaccine-preventable', 'counterfeit', 'trust', 'ecommerce'],
    chain: 'ec_inj_arm', spillover: 'the same unlicensed product sold into several countries opens a global-mode continuation',
    title: ['手臂上的空白', 'The Blank in the Arm', '腕に残る空白'],
    tagline: ['他們以為自己打過了。', 'They believe they have had it.', '打ったと信じている人たち。'],
    briefing: ['一間沒有招牌的「工作室」，一本手寫的預約簿，一個境外電商平台代購來的小冰箱。產品沒有批號，群組裡叫它「免疫加強針」，也有人把它當成疫苗在賣。\n\n兩件事同時發生：打過的人出現與注射有關的感染，而其中一群人以為自己已經有保護力，因此沒有接受正規接種——偏偏社區正好有一波可預防的疾病在傳。\n\n第三件事最難：新聞出來之後，正規疫苗的預約量掉了兩成。你要同時處理一種感染、一種錯覺，以及對真東西的不信任。',
      'A "studio" with no sign on the door, a handwritten appointment book, and a small refrigerator stocked through an overseas marketplace. The product has no batch number; the chat group calls it an immune booster, and some sell it as a vaccine.\n\nTwo things happen at once. Those who were injected develop infections linked to the injections; and a subset believe themselves protected and so never took the real vaccine — just as a preventable disease is moving through the community.\n\nThe third thing is the hardest. After the news breaks, bookings for the genuine vaccine fall by a fifth. You are handling an infection, an illusion, and a loss of trust in the real thing.',
      '看板のない「スタジオ」、手書きの予約帳、国外の電子商取引の場から届いた小さな冷蔵庫。製品にロット番号はなく、グループでは「免疫強化の注射」と呼ばれ、ワクチンとして売る人もいます。\n\n二つのことが同時に起こります。打った人に注射に関連した感染が出ること。そして一部の人が、自分は守られていると信じて正規の接種を受けていないこと――ちょうど地域で、防げる病気が広がっているときに。\n\n三つ目がいちばん難しい。報道のあと、本物のワクチンの予約が二割落ちます。扱うのは、感染と、思い込みと、本物への不信です。'],
    start: { iso: '2030-01-16', phase: 'first-cluster', funds: 280, pc: 50, meters: { data: -5, priv: 5 }, surv: { labnet: 1, sentinel: 1 }, seeds: [{ county: 'TW-NWT', n: 3 }, { county: 'TW-KHH', n: 2 }], abroad: null, flags: [] },
    objectives: [
      ['reach', '找到並追蹤九成打過的人', 'Reach and follow nine in ten of those injected', '打った人の九割に連絡し追跡する', 'f.ec_inj_quiet_path'],
      ['revax', '讓誤信已有保護的人完成正規接種', 'Get the falsely protected properly vaccinated', '守られていると誤解した人に正規の接種を完了させる', 'f.ec_inj_revax'],
      ['trust', '正規疫苗的信任不低於事件前', 'Keep confidence in the genuine vaccine at its pre-event level', '本物のワクチンへの信頼を事前の水準に戻す', 'credibility>=0.6'],
    ],
    history: { title: ['不合格醫療產品與信任', 'Substandard and falsified medical products, and trust', '規格外・偽造の医療品と信頼'],
      text: ['世界衛生組織估計，中低收入國家流通的醫療產品中，約有十分之一為不合格或偽造品；注射類產品的風險尤其高，因為無菌、冷鏈與劑量都無從驗證。各國都有在非醫療場所施打來源不明注射劑而導致感染群聚的紀錄。另一層傷害較少被提及：偽造疫苗不只無效，還會讓受種者以為自己已有保護力而不再接種，並在事件曝光後削弱民眾對合法疫苗的信任。因此風險溝通必須把「可追溯的真品」與「無來源的產品」清楚分開。',
        'WHO estimates that about one in ten medical products circulating in low- and middle-income countries is substandard or falsified. Injectables carry the greatest risk, because sterility, cold chain and dose cannot be verified. Infection clusters caused by injections of unknown provenance given outside medical settings are documented in many countries. A second harm is less often discussed: a falsified vaccine is not merely ineffective, it also leaves the recipient believing they are protected, and when the story breaks it weakens confidence in the genuine programme. Risk communication therefore has to separate the traceable real product from the product with no origin at all.',
        '世界保健機関は、低中所得国で流通する医療品の約十分の一が規格外または偽造品だと推計しています。注射剤の危険は特に高く、無菌性、冷蔵の連続性、用量のいずれも確かめようがありません。医療施設以外で出どころ不明の注射を受けたことによる集団感染は、各国で記録されています。もう一つの害はあまり語られません。偽のワクチンは効かないだけでなく、受けた人に「守られている」と思わせ、事が明るみに出れば、本物の接種事業への信頼まで損ないます。だからこそリスクの伝え方は、たどれる本物と、出どころのない製品を、はっきり分ける必要があります。'],
      sources: ['WHO, Substandard and falsified medical products — fact sheet and Global Surveillance and Monitoring System reports', 'WHO, Immunization safety: injection safety guidance', 'US CDC, Unsafe injection practices and outbreak investigations', 'ECDC, Vaccine confidence and hesitancy reports'] } }),

  S({ id: 'unknown_origin_meat', simScenario: 'fluh5', difficulty: 4, tags: ['foodborne', 'zoonotic', 'one-health', 'ecommerce'],
    chain: 'ec_meat_group', spillover: 'the same consignment reaching several countries opens a global-mode continuation',
    title: ['來路不明的那一批', 'Of Unknown Origin', '出どころのわからない一便'],
    tagline: ['真空包裝，看起來很乾淨。', 'Vacuum packed. It looked very clean.', '真空パック。きれいに見えました。'],
    briefing: ['社群團購的「家鄉口味手工香腸」，一次兩百份；包裹從境外寄來，品名寫「食品樣品」。三週後，四個縣市十一位病人發燒、肌肉痛、眼眶水腫，兩位住進加護病房。沒有製造商、沒有批號、沒有保存條件。\n\n剩下的肉還在很多人家裡的冷凍庫，有人拿去灌香腸，有人煮火鍋，有人餵了家裡的狗，還有一攤夜市炒飯用了三天。\n\n同一批貨裡，另一種肉品驗出了會毀掉養豬產業、但不會感染人的動物疫病基因。你要在同一個記者會上，講清楚兩件完全不同的事，而且不能讓它們混在一起。',
      'A group buy of "home-style handmade sausages," two hundred orders in a round, the parcels sent from abroad and declared as food samples. Three weeks later, eleven patients in four counties with fever, muscle pain and swelling around the eyes; two in intensive care. No manufacturer, no batch number, no storage conditions.\n\nWhat is left is in freezers all over the place. Some stuffed it into sausages, some put it in a hotpot, some gave it to the dog, and one night-market stall used it in fried rice for three days.\n\nIn the same consignment, another product tests positive for the genome of an animal disease that can destroy a pig industry and does not infect people. At one press conference you have to make two entirely different things clear, and keep them apart.',
      'SNSの共同購入で「故郷の味の手作りソーセージ」が一度に二百件。小包は国外から、品名は「食品サンプル」。三週間後、四つの県市で十一人が発熱、筋肉痛、目のまわりのむくみを訴え、二人は集中治療室に入ります。製造者も、ロット番号も、保存条件もありません。\n\n残りは、あちこちの冷凍庫の中です。ソーセージに詰めた人、鍋にした人、犬に与えた人、そして夜市の屋台が三日間、炒飯の具に使いました。\n\n同じ便の別の肉製品からは、養豚産業を壊し得るが人には感染しない家畜の病気の遺伝子が出ました。一つの会見で、まったく別の二つを、混ぜずに説明しなければなりません。'],
    start: { iso: '2029-11-05', phase: 'first-cluster', funds: 300, pc: 50, meters: { data: -5, local: -5, supply: -5 }, surv: { sentinel: 1, labnet: 1 }, seeds: [{ county: 'TW-TNN', n: 3 }, { county: 'TW-CHA', n: 2 }, { county: 'TW-TAO', n: 2 }], abroad: null, flags: [] },
    objectives: [
      ['freezers', '回收並清查八成以上的剩餘產品', 'Recover or account for more than eight in ten of the remaining product', '残った製品の八割以上を回収・確認する', 'f.ec_meat_freezer'],
      ['separate', '人的疫情與動物疫病不被混為一談', 'Keep the human outbreak and the animal emergency apart in public', '人の流行と家畜の病気を混同させない', 'f.ec_meat_two_lines'],
      ['border', '留下可運作的邊境風險指標', 'Leave a working border risk indicator', '機能する国境の危険指標を残す', 'f.ec_meat_indicator'],
    ],
    history: { title: ['肉品、郵包與兩種疫情', 'Meat, parcels, and two kinds of emergency', '食肉、小包、そして二種類の非常事態'],
      text: ['各國海關每年都會在旅客行李與郵包中查獲未經檢疫的肉品。這類貨品有兩層風險：對人而言，可能帶有旋毛蟲、布氏桿菌、E 型肝炎病毒或肉毒桿菌毒素等；對動物產業而言，可能帶有非洲豬瘟等病毒——非洲豬瘟不會感染人，但病毒可在肉品中長期存活，若經廚餘進入養豬場，將造成產業級的損失。台灣自二〇一八年起對旅客攜帶肉品採高額裁罰並強化廚餘管理；二〇二五年十月，台中一座養豬場確認了首起本土案例，此後郵包違規輸入豬肉，收件人不論是否知情都可能受罰。把「人的風險」與「動物的風險」講清楚而不混淆，是這類事件的核心溝通任務。',
        'Customs services everywhere intercept unquarantined meat in luggage and parcels every year. Such goods carry two kinds of risk. For people: trichinellosis, brucellosis, hepatitis E, botulinum toxin and more. For animal industries: viruses such as African swine fever — which does not infect humans, but survives for long periods in meat products, and which, if it reaches pigs through food waste, causes losses on the scale of a whole industry. Taiwan has applied heavy penalties for meat carried by travellers and tightened food-waste rules since 2018. In October 2025 the first domestic case was confirmed at a pig farm in Taichung, and since then the addressee of an illegal pork parcel can be fined whether or not they knew. Explaining the human risk and the animal risk clearly, without letting them merge, is the central communication task in events like this.',
        '各国の税関は毎年、手荷物や小包から検疫を受けていない食肉を摘発しています。この種の品物には二つの危険があります。人にとっては旋毛虫、ブルセラ、E型肝炎ウイルス、ボツリヌス毒素など。動物の産業にとってはアフリカ豚熱などのウイルスです。アフリカ豚熱は人には感染しませんが、肉製品の中で長く生き残り、残飯を通じて養豚場に入れば、産業全体の規模で損失をもたらします。台湾は二〇一八年以降、旅客が持ち込む食肉に高額の罰則を科し、残飯の管理を強化してきました。二〇二五年十月には台中の養豚場で初の国内例が確認され、以後は、違法な豚肉入り小包の受取人は、知っていたかどうかにかかわらず処罰されることがあります。人の危険と動物の危険を、混ぜずにはっきり伝えることが、この種の事案の中心的な課題です。'],
      sources: ['WOAH (OIE), African swine fever — technical disease card (not a human pathogen)', 'WHO, Foodborne trematode and parasitic infections; Trichinellosis fact sheet', 'US CDC, Trichinellosis and Brucellosis surveillance', 'ECDC/EFSA, One Health zoonoses report', 'Taiwan Ministry of Agriculture and Taiwan CDC, border controls on animal products since 2018'] } }),
];
