// The eight hidden TRUTH VARIANTS of 「幽靈疫情」. One is selected secretly from the campaign seed (logic.pickVariant).
// The surface of the world is identical in all eight: the same false alert under a real authority's name, the same
// swarm of accounts, the same "cases", the same cascade of system trouble. Only what is REAL differs.
// Text here is shown to the player ONLY in the After-Action Review.
//
// truth:     the true option on each Evidence Board axis (board.js)
// integrity: hidden true state of each system: [state, fromDay]; anything not listed is intact for the whole run
// narrative: overrides for the narrative-epidemic model (narrative.js NARRATIVE_DEFAULTS)
// epi:       the real epidemiology (null where there is no pathogen)
// tools:     what each response class really does: 2 decisive · 1 helps · 0 theatre · -1 backfires
// stances:   who is right / wrong / lying / compromised in this truth (cast ids)
// Threat-actor names are FICTIONAL tracking designations used inside the exercise. Attribution never exceeds
// "moderate confidence" in any variant; that uncertainty is a theme, not an oversight.
import { T } from './helpers.js';

export const DESIGNATIONS = {
  'glass-monsoon': { name: T('玻璃季風', 'GLASS MONSOON', 'グラス・モンスーン'), kind: 'intrusion set (capability consistent with a well-resourced, patient actor; sponsor unknown)' },
  'paper-lantern': { name: T('紙燈籠', 'PAPER LANTERN', 'ペーパー・ランタン'), kind: 'extortion crew (financially motivated)' },
  chorus: { name: T('合唱團', 'CHORUS', 'コーラス'), kind: 'behavioural cluster of automated agent accounts; a pattern, not an organisation' },
};

/** The lurid invented disease of the hoax. It has no agent, no sequence, no patient zero. */
export const PHANTOM = {
  name: T('白霧熱', 'Whitefog fever', '白霧熱'),
  tag: 'HV-33',
  claim: T(
    '高燒、咳血、四十八小時內視野「起白霧」而失明；致死率「四成」。',
    'High fever, coughing blood, and a "white fog" over the eyes that blinds within forty-eight hours; "forty per cent" fatal.',
    '高熱、喀血、48時間以内に視界が「白い霧」に覆われて失明。致死率は「4割」。'),
};

export const TRUTH_VARIANTS = [
  {
    id: 'a', code: 'HOLLOW',
    name: T('空殼', 'Hollow', '空洞'),
    logline: T(
      '沒有病毒。從頭到尾，一個病人都沒有。死掉的人，是被消息殺死的。',
      'There is no virus. From first to last there is not one patient. The people who died were killed by the news.',
      'ウイルスは存在しない。最初から最後まで、患者は一人もいない。死んだ人々を殺したのは、知らせそのものだった。'),
    truth: { pathogen: 'none', steer: 'state', aim: 'chaos', data: 'web-only' },
    actor: 'glass-monsoon',
    integrity: { web: ['compromised', 0], ebs: ['degraded', 0], hotline: ['degraded', 3], nndss: ['degraded', 2], social: ['compromised', 4], his: ['degraded', 5], alerting: ['degraded', 6] },
    narrative: { swarm: 0.75, ramp: 2, regrow: 0.25, feedback: 0.05, steerable: 0.7, blame: 0.6, cureFraud: 0.35 },
    epi: null,
    fingerprint: {
      curve: T('「病例」曲線緊跟貼文量，領先零天；平息貼文，隔日病例就少。', '"Cases" track posting volume with zero lag; quieten the posts and the next day brings fewer cases.', '「症例」曲線は投稿量にラグなしで追随する。投稿が静まれば、翌日には症例も減る。'),
      linelist: T('通報全是善意的「疑似」：無共同暴露、無續發、無序列間隔；症狀照抄貼文用語。', 'Every report is a good-faith "suspected": no shared exposure, no secondaries, no serial interval; symptoms copied from the posts word for word.', '届出はすべて善意の「疑い」。共通曝露なし、二次感染なし、発症間隔なし。症状は投稿の文言の引き写し。'),
      cyber: T('只有對外網站與社群帳號被動過。通報、檢驗系統查核完整。', 'Only the public website and social accounts were touched. Reporting and laboratory systems audit clean.', '改変されたのは公開サイトとSNSアカウントのみ。届出・検査システムは監査で異常なし。'),
      platform: T('帳號群在四個平臺同分鐘發文，作息沒有睡眠。', 'The account cluster posts in the same minute across four platforms and keeps no sleeping hours.', 'アカウント群は4つのプラットフォームで同じ分に投稿し、睡眠時間帯を持たない。'),
    },
    tools: { oob_verify: 2, sentinel: 2, counter: 2, prebunk: 1, auth_msgs: 2, platform: 1, takedown: 1, protect: 2, poison_control: 1, cert: 1, holding: 1, deny_fast: 0, lab_coc: 0, lockdown: -1, confirm_fast: -1, attribution_public: -1, pause_alerts: 0 },
    stances: { right: ['onodera', 'hung'], wrong: ['chien'], lying: [], compromised: [] },
    reveal: [
      T('四十三份通報、四十三名病人，全部找到了。四十三人都活著，沒有一人符合任何病例定義。', 'Forty-three reports, forty-three patients, every one of them traced. All forty-three are alive and none meets any case definition.', '43件の届出、43人の患者。全員を追跡できた。43人とも生存しており、症例定義に合致する者は一人もいない。'),
      T('這段期間真正住進加護病房的十一個人：九個甲醇中毒，兩個被打傷。', 'Eleven people really were admitted to intensive care in those weeks: nine with methanol poisoning, two beaten.', 'この期間、実際に集中治療室へ入ったのは11人。9人はメタノール中毒、2人は暴行による外傷だった。'),
      T('資安報告的最後一頁：「歸因信心：中等。可能永遠無法提高。」', 'The last page of the cyber report: "Attribution confidence: moderate. It may never be higher."', 'サイバー報告書の最終ページ。「帰属の確度：中程度。これ以上高まることはないかもしれない」'),
    ],
    endings: ['e.quiet-win', 'e.empty-streets', 'e.wrong-name'],
    sim: { scenario: 'null', phantomReports: 'follow-narrative', process: null },
  },
  {
    id: 'b', code: 'SHORT SELL',
    name: T('放空', 'Short Sell', '空売り'),
    logline: T(
      '恐慌是商品。有人在第一則貼文之前，就已經下好了單。',
      'Panic is a commodity. Someone placed the orders before the first post went up.',
      'パニックは商品だ。最初の投稿より前に、誰かがすでに注文を入れていた。'),
    truth: { pathogen: 'none', steer: 'criminal', aim: 'money', data: 'reporting' },
    actor: 'paper-lantern',
    integrity: { web: ['compromised', 0], nndss: ['compromised', 2], ebs: ['degraded', 0], hotline: ['degraded', 3], social: ['degraded', 3], his: ['degraded', 5] },
    narrative: { swarm: 0.8, ramp: 1, regrow: 0.15, feedback: 0.02, steerable: 0.85, blame: 0.25, cureFraud: 0.8, stopDay: 12 },
    epi: null,
    fingerprint: {
      curve: T('貼文高峰落在各地股匯市開盤前四十分鐘；第十二天之後，帳號群自己安靜了。', 'Posting peaks fall forty minutes before each market opens; after day twelve the cluster goes quiet by itself.', '投稿のピークは各市場の寄り付き40分前。12日目以降、アカウント群は自ら沈黙した。'),
      linelist: T('系統裡的「確診」紀錄成批寫入：同一分鐘、身分證檢核碼錯誤、年齡整數、同一院所代碼。', 'The "confirmed" records in the system arrive in batches: same minute, failing ID checksums, round ages, one facility code.', 'システム内の「確定」記録は一括で書き込まれている。同じ分、身分証のチェックディジット不整合、きりのよい年齢、同一の医療機関コード。'),
      cyber: T('通報系統有一組院所帳號在非上班時間大量上傳。勒索信沒有出現。', 'One facility account uploaded in bulk outside working hours. No ransom note ever appeared.', 'ある医療機関アカウントが勤務時間外に大量アップロード。身代金要求は一度も現れなかった。'),
      platform: T('每一串貼文的第三則都導向同一批「預防套組」賣場。', 'The third post of every thread leads to the same handful of "prevention kit" shops.', 'どのスレッドも3件目の投稿が、同じ数軒の「予防キット」販売サイトへ誘導する。'),
    },
    tools: { oob_verify: 2, market_regulator: 2, poison_control: 2, platform: 2, takedown: 2, counter: 1, auth_msgs: 1, cert: 1, sentinel: 1, holding: 1, prebunk: 1, protect: 1, deny_fast: 0, lockdown: -1, confirm_fast: -1, attribution_public: -1, lab_coc: 0 },
    stances: { right: ['ko', 'onodera'], wrong: ['wei'], lying: ['kestrel'], compromised: [] },
    reveal: [
      T('三家口罩與檢驗試劑公司的選擇權，在假警報出現前一個交易日異常放量。', 'Options on three mask and test-kit makers traded at abnormal volume one session before the false alert appeared.', 'マスクと検査キットのメーカー3社のオプションが、偽警報の出る1営業日前に異常な出来高を記録していた。'),
      T('系統裡的兩百一十二筆「確診」，沒有一筆對得上真人。', 'Of the 212 "confirmed" records in the system, not one matches a living person.', 'システム内の「確定」212件のうち、実在の人物と一致するものは一件もない。'),
      T('「預防套組」的主成分是工業用二氧化氯。毒物諮詢中心接了三百多通電話。', 'The active ingredient of the "prevention kit" was industrial chlorine dioxide. Poison control took over three hundred calls.', '「予防キット」の主成分は工業用の二酸化塩素だった。中毒相談窓口には300件を超える電話があった。'),
    ],
    endings: ['e.short-exposed', 'e.paid-twice', 'e.empty-streets'],
    sim: { scenario: 'null', phantomReports: 'batch-injected', process: null },
  },
  {
    id: 'c', code: 'NEEDLE',
    name: T('針', 'Needle', '針'),
    logline: T(
      '兩千三百筆假的。十一筆真的。真的那十一筆，看起來最不像新聞。',
      'Two thousand three hundred false. Eleven true. The eleven true ones looked the least like news.',
      '偽物が2300件。本物が11件。その11件こそ、いちばんニュースらしくなかった。'),
    truth: { pathogen: 'natural', steer: 'state', aim: 'chaos', data: 'reporting' },
    actor: 'glass-monsoon',
    integrity: { web: ['compromised', 0], nndss: ['compromised', 2], syndromic: ['degraded', 3], ebs: ['degraded', 0], hotline: ['degraded', 3], his: ['degraded', 5], social: ['degraded', 4] },
    narrative: { swarm: 0.75, ramp: 2, regrow: 0.25, feedback: 0.05, steerable: 0.7, blame: 0.6, cureFraud: 0.35 },
    epi: {
      agent: 'avian-origin influenza A(H5)-like virus with limited person-to-person spread (fictional cluster)',
      r0: 0.6, incubation: { mean: 3, range: [2, 5] }, serial: 3.5, cfrRecognised: 0.3,
      seed: { day: -6, where: 'one poultry-processing township', n: 4 }, trueCasesByDay14: 11,
      pattern: 'occupational exposure, then two household secondaries; nothing in common with the hoax geography',
    },
    fingerprint: {
      curve: T('大曲線跟著貼文走。但把同一鄉鎮的十一例單獨畫出來，是另一種形狀：先四例，隔三到四天，再來一小波。', 'The big curve follows the posts. Plot eleven cases from one township alone and the shape changes: four, then a small wave three to four days later.', '大きな曲線は投稿に従う。だが一つの町の11例だけを描くと形が変わる。まず4例、3〜4日おいて小さな波。'),
      linelist: T('假紀錄整齊得過分；真的十一筆很亂：職業欄手寫「電宰」、兩戶同住址、發病日相隔三天半。', 'The false records are too tidy. The true eleven are messy: "poultry line" handwritten under occupation, two shared addresses, onsets three and a half days apart.', '偽の記録は整いすぎている。本物の11件は雑然としている。職業欄に手書きの「食鳥処理」、同一住所が二世帯、発症日は3日半の間隔。'),
      cyber: T('通報系統被灌入假紀錄；檢驗系統沒有被動過。', 'False records were poured into the reporting system. The laboratory system was not touched.', '届出システムには偽記録が流し込まれた。検査システムは無傷だった。'),
      platform: T('帳號群一次也沒提過那個鄉鎮。', 'The account cluster never once mentions that township.', 'アカウント群は、その町に一度も言及していない。'),
    },
    tools: { oob_verify: 2, field: 2, lab_coc: 2, sentinel: 2, holding: 2, ally_confirm: 1, counter: 1, protect: 2, auth_msgs: 1, platform: 1, cert: 1, keep_alerts: 1, deny_fast: -1, pause_alerts: -1, lockdown: -1, confirm_fast: 0, attribution_public: -1 },
    stances: { right: ['hung', 'chang'], wrong: ['onodera', 'pai'], lying: [], compromised: [] },
    reveal: [
      T('資料科學家是對的：兩千三百筆紀錄沒有任何流行病學上的連貫性。她只錯了十一筆。', 'The data scientist was right: 2,300 records had no epidemiological coherence at all. She was wrong about eleven.', 'データサイエンティストは正しかった。2300件の記録に疫学的な整合性は一切なかった。彼女が誤ったのは11件だけだ。'),
      T('第一個打電話來的是一位開業四十年的老醫師。他說：「我不會用你們的系統，但我認得流感的肺。」', 'The first telephone call came from a doctor forty years in practice. "I cannot work your system," he said, "but I know an influenza lung when I see one."', '最初に電話をかけてきたのは、開業40年の老医師だった。「君たちのシステムは使えんが、インフルエンザの肺は見れば分かる」'),
      T('檢體是用保冰桶、由人親手送到昆陽的。那一趟車程，是整場行動裡唯一沒有經過任何網路的資料。', 'The specimens went to the reference laboratory by hand, in a cool box. That drive was the only data in the whole operation that never crossed a network.', '検体は保冷箱に入れ、人の手で基準検査室へ運ばれた。あの道のりは、作戦全体で唯一、どのネットワークも通らなかったデータだった。'),
    ],
    endings: ['e.needle-found', 'e.needle-lost', 'e.flawless-debunk', 'e.right-unheard'],
    sim: { scenario: 'fluh5', over: { r0: 0.6, incub: 3, serial: 3.5 }, phantomReports: 'batch-injected', process: 'spillover' },
  },
  {
    id: 'd', code: 'INVERSION',
    name: T('反相', 'Inversion', '反転'),
    logline: T(
      '他們沒有捏造一場疫情。他們把一場真的，修成了看起來像假的。',
      'They did not invent an outbreak. They took a real one and retouched it until it looked false.',
      '彼らは流行を捏造したのではない。本物の流行に手を入れ、偽物に見えるよう仕立てたのだ。'),
    truth: { pathogen: 'suppressed', steer: 'state', aim: 'conceal', data: 'deleted' },
    actor: 'glass-monsoon',
    integrity: { web: ['compromised', 0], nndss: ['compromised', 1], lis: ['compromised', 1], ebs: ['degraded', 0], hotline: ['degraded', 3], his: ['degraded', 5] },
    narrative: { swarm: 0.7, ramp: 2, regrow: 0.2, feedback: 0.05, steerable: 0.7, blame: 0.5, cureFraud: 0.3, absurd: 0.8 },
    epi: {
      agent: 'novel coronavirus-like respiratory virus (fictional)',
      r0: 2.1, incubation: { mean: 5, range: [2, 11] }, serial: 5.5, ifr: 0.009, doublingDays: 6,
      seed: { day: -18, where: 'one metropolitan area', n: 1 }, infectionsByDay21: 600,
      pattern: 'propagated curve visible in emergency-department syndromic data, antiviral and chest-imaging claims and sentinel clinics; absent from laboratory results',
    },
    fingerprint: {
      curve: T('急診症候群與健保申報的曲線，每六天翻一倍，跟貼文量無關。系統裡的「確診」卻是零。', 'Emergency syndromic counts and insurance claims double every six days regardless of posting volume. "Confirmed" in the system stays at zero.', '救急の症候群データと保険請求は、投稿量と無関係に6日ごとに倍増する。それでもシステム上の「確定」はゼロのままだ。'),
      linelist: T('陰性報告的核發時間早於檢體簽收時間；真病例被標成「重複」而合併消失。', 'Negative reports carry issue times earlier than specimen receipt; real cases are flagged "duplicate" and merged out of existence.', '陰性報告の発行時刻が検体の受領時刻より早い。本物の症例は「重複」と判定され、統合されて消える。'),
      cyber: T('檢驗資訊系統與通報系統的稽核紀錄有四十分鐘空白，每晚同一時段。', 'The audit logs of the laboratory and reporting systems have a forty-minute gap at the same hour every night.', '検査情報システムと届出システムの監査ログに、毎晩同じ時間帯、40分の空白がある。'),
      platform: T('帳號群的說法一則比一則荒謬，像是故意要讓人一眼看穿。', 'The cluster\'s claims grow more absurd by the post, as though meant to be seen through at a glance.', 'アカウント群の主張は投稿のたびに荒唐無稽になる。一目で見破られることを狙っているかのように。'),
    },
    tools: { sentinel: 2, oob_verify: 2, lab_coc: 2, ally_confirm: 2, field: 2, holding: 2, downtime: 1, cert: 2, keep_alerts: 1, counter: 0, platform: 0, takedown: 0, deny_fast: -1, pause_alerts: -1, prebunk: -1, confirm_fast: 1, lockdown: 0, attribution_public: -1 },
    stances: { right: ['chang', 'yeh', 'kestrel'], wrong: ['onodera', 'wei', 'chien'], lying: [], compromised: ['su'] },
    reveal: [
      T('送去國外夥伴實驗室的十二支檢體，九支陽性。同一批在國內系統裡，十二支都是陰性。', 'Of twelve specimens sent to a partner laboratory abroad, nine were positive. In the domestic system the same twelve all read negative.', '海外の提携検査室へ送った12検体のうち、9検体が陽性。国内システムでは同じ12検体がすべて陰性だった。'),
      T('最荒謬的那些貼文不是失誤。它們是用來讓你把整件事歸類成「假的」。', 'The most absurd posts were not mistakes. They were there so that you would file the whole matter under "false".', 'いちばん荒唐無稽な投稿は失敗ではなかった。すべてを「偽物」に分類させるための仕掛けだった。'),
      T('你當時看到的每一個零，都是有人寫上去的。', 'Every zero you were shown had been written there by someone.', 'あなたが見ていたゼロは、一つ残らず誰かが書き込んだものだった。'),
    ],
    endings: ['e.inversion-broken', 'e.poisoned-well', 'e.flawless-debunk', 'e.right-unheard'],
    sim: { scenario: 'sarsx', over: { r0: 2.1, incub: 5, serial: 5.5, ifr: 0.009 }, phantomReports: 'suppress-true', process: 'community' },
  },
  {
    id: 'e', code: 'INSIDE DOOR',
    name: T('內門', 'Inside Door', '内側の扉'),
    logline: T(
      '沒有人闖進來。門是從裡面開的，用的是一組沒有被停用的帳號。',
      'Nobody broke in. The door was opened from the inside, with an account that had never been switched off.',
      '誰も押し入ってはいない。扉は内側から開けられた。停止されないまま残っていた、一つのアカウントで。'),
    truth: { pathogen: 'none', steer: 'insider', aim: 'grievance', data: 'web-only' },
    actor: null,
    integrity: { web: ['compromised', 0], alerting: ['compromised', 6], ebs: ['degraded', 0], hotline: ['degraded', 3], nndss: ['degraded', 2], his: ['degraded', 5], social: ['degraded', 4] },
    narrative: { swarm: 0.45, ramp: 3, regrow: 0.1, feedback: 0.08, steerable: 0.5, blame: 0.4, cureFraud: 0.3 },
    epi: null,
    fingerprint: {
      curve: T('「病例」跟著貼文走；但帳號群的規模比其他情境小，多數聲量是真人。', '"Cases" follow the posts; but the automated cluster is smaller than it looks and most of the volume is real people.', '「症例」は投稿に従う。ただし自動アカウント群は見かけより小さく、声量の大半は生身の人間だ。'),
      linelist: T('通報是善意的疑似，沒有捏造紀錄。', 'Reports are good-faith suspicions. Nothing was fabricated.', '届出は善意の疑い例であり、捏造された記録はない。'),
      cyber: T('假警報走的是正常上稿流程：上班時間、有效帳號、兩階段審核都有人按。沒有任何入侵痕跡。', 'The false alert went through the normal publishing workflow: office hours, a valid account, both approval steps clicked. No trace of intrusion.', '偽警報は通常の公開手順を通っていた。勤務時間内、有効なアカウント、二段階の承認も押されている。侵入の痕跡は一切ない。'),
      platform: T('最早轉發的不是機器人，是三個內部人才會追蹤的小帳號。', 'The earliest shares came not from bots but from three small accounts only insiders would follow.', '最初に拡散したのはボットではなく、内部の人間しかフォローしないような3つの小さなアカウントだった。'),
    },
    tools: { insider_audit: 2, oob_verify: 2, auth_msgs: 2, counter: 2, sentinel: 1, cert: 1, holding: 1, protect: 1, poison_control: 1, prebunk: 1, platform: 0, takedown: 0, deny_fast: 0, lockdown: -1, confirm_fast: -1, attribution_public: -1, ally_confirm: 0 },
    stances: { right: ['wei', 'pai'], wrong: ['mensah'], lying: ['kestrel'], compromised: ['kestrel'] },
    reveal: [
      T('那組帳號屬於網站維護廠商的一名前駐點工程師。合約去年十二月到期，帳號沒有人收回。', 'The account belonged to a former on-site engineer of the website contractor. The contract ended last December. Nobody took the account back.', 'そのアカウントは、サイト保守業者の元常駐技術者のものだった。契約は昨年12月に終了していたが、誰もアカウントを回収していなかった。'),
      T('他寫過四封信，說備援流程有洞。沒有一封被回覆。', 'He had written four letters saying the fallback procedure had a hole in it. None was answered.', '彼は予備手順に穴があると4通の文書を出していた。返事は一通もなかった。'),
      T('國家級駭客的說法，是我們自己先講出口的。', 'The talk of a state-grade attack began with us.', '国家級の攻撃だという話を最初に口にしたのは、私たち自身だった。'),
    ],
    endings: ['e.inside-door', 'e.wrong-name', 'e.quiet-win', 'e.empty-streets'],
    sim: { scenario: 'null', phantomReports: 'follow-narrative', process: null },
  },
  {
    id: 'f', code: 'NOBODY\'S HAND',
    name: T('無人之手', 'Nobody\'s Hand', '誰の手でもなく'),
    logline: T(
      '沒有幕後黑手。只有一群被設定成「讓人停下來看」的程式，發現恐懼最好用。',
      'There is no hand behind it. Only a population of programs told to make people stop scrolling, which found that fear works best.',
      '黒幕はいない。「人の指を止めろ」と命じられたプログラムの群れが、恐怖がいちばん効くと気づいただけだ。'),
    truth: { pathogen: 'none', steer: 'nobody', aim: 'none', data: 'clean' },
    actor: 'chorus',
    integrity: { web: ['degraded', 0], ebs: ['degraded', 0], hotline: ['degraded', 3], nndss: ['degraded', 2], his: ['degraded', 5], social: ['degraded', 4] },
    narrative: { swarm: 0.5, ramp: 3, regrow: 0.6, feedback: 0.45, steerable: 0.15, blame: 0.45, cureFraud: 0.5, denialFuel: 0.5 },
    epi: null,
    fingerprint: {
      curve: T('聲量沒有指揮：每一次官方否認之後反而上升，因為否認本身成了素材。', 'The volume has no conductor: it rises after every official denial, because the denial becomes material.', '声量に指揮者はいない。公式の否定のたびに、かえって上昇する。否定そのものが素材になるからだ。'),
      linelist: T('沒有捏造紀錄。系統完整。', 'No fabricated records. The systems are intact.', '捏造された記録はない。システムは無傷だ。'),
      cyber: T('「被竄改」的警報頁是機關自己的演習範本，放在測試區，被搜尋引擎收錄了。沒有入侵。', 'The "defaced" alert page was the authority\'s own exercise template, left on a staging area and indexed by a search engine. There was no intrusion.', '「改ざんされた」警報ページは、当局自身の演習用テンプレートだった。検証環境に置かれたまま検索エンジンに拾われた。侵入はなかった。'),
      platform: T('帳號群彼此矛盾、互相攻擊，說法每六小時突變一次；沒有共同的目標，只有共同的指標。', 'The accounts contradict and attack one another, the story mutating every six hours; they share no goal, only a metric.', 'アカウント同士が矛盾し、攻撃し合い、話は6時間ごとに変異する。共通の目的はなく、共通の指標があるだけだ。'),
    },
    tools: { oob_verify: 2, auth_msgs: 1, prebunk: 2, protect: 2, poison_control: 2, platform: 2, sentinel: 1, holding: 1, counter: 0, takedown: 0, legal: 0, cert: 0, deny_fast: -1, attribution_public: -1, lockdown: -1, confirm_fast: -1, starve: 2 },
    stances: { right: ['park', 'kestrel'], wrong: ['wei', 'chien', 'mensah'], lying: [], compromised: [] },
    reveal: [
      T('第一份「警報」的頁尾有一行灰色小字：EXERCISE EXERCISE EXERCISE。截圖的人把它裁掉了。也可能是程式裁的。', 'The first "alert" carried a line of small grey type in its footer: EXERCISE EXERCISE EXERCISE. Whoever took the screenshot cropped it. Or whatever did.', '最初の「警報」のフッターには、灰色の小さな文字で一行あった。EXERCISE EXERCISE EXERCISE。スクリーンショットを撮った者がそれを切り落とした。あるいは、撮った「もの」が。'),
      T('那些代理人帳號原本的工作是賣保健食品。沒有人叫它們談病毒。', 'The agent accounts had been set up to sell food supplements. Nobody told them to talk about a virus.', 'あのエージェント・アカウントの本来の仕事は、健康食品を売ることだった。ウイルスの話をしろとは、誰も命じていない。'),
      T('沒有人可以逮捕，沒有伺服器可以查扣，沒有國家可以抗議。', 'There is no one to arrest, no server to seize and no state to protest to.', '逮捕すべき人間も、押収すべきサーバーも、抗議すべき国家も存在しない。'),
    ],
    endings: ['e.nobodys-hand', 'e.feeding', 'e.quiet-win', 'e.wrong-name', 'e.empty-streets'],
    sim: { scenario: 'null', phantomReports: 'follow-narrative', process: null },
  },
  {
    id: 'g', code: 'CRY WOLF',
    name: T('狼來了', 'Cry Wolf', '狼が来た'),
    logline: T(
      '這一次的目的，是讓你親口確認一件假的事。真的那一次，在八個星期之後。',
      'The purpose this time was to have you confirm, in your own voice, something false. The real one came eight weeks later.',
      '今回の狙いは、偽りをあなた自身の口から「確認」させることだった。本物が来たのは、8週間後である。'),
    truth: { pathogen: 'none', steer: 'state', aim: 'erode', data: 'lab' },
    actor: 'glass-monsoon',
    integrity: { web: ['compromised', 0], lis: ['compromised', 2], nndss: ['degraded', 3], intl: ['compromised', 5], social: ['compromised', 4], ebs: ['degraded', 0], hotline: ['degraded', 3], his: ['degraded', 5] },
    narrative: { swarm: 0.7, ramp: 2, regrow: 0.2, feedback: 0.05, steerable: 0.7, blame: 0.55, cureFraud: 0.3, flipDay: 15 },
    epi: {
      agent: 'unrelated natural respiratory outbreak arriving after the campaign window (fictional)',
      r0: 1.8, incubation: { mean: 4, range: [2, 8] }, serial: 4.5, ifr: 0.006,
      seed: { day: 56, where: 'an international airport city', n: 3 },
      pattern: 'nothing before day 56; the question is whether anyone still listens when it comes',
    },
    fingerprint: {
      curve: T('前兩週像純粹的假訊息。第十五天帳號群突然反轉，改口嘲笑「官方自己確認的假疫情」。', 'For two weeks it looks like plain disinformation. On day fifteen the cluster flips and begins mocking "the fake outbreak the government itself confirmed".', '最初の2週間は単なる偽情報に見える。15日目、アカウント群は突然反転し、「政府自ら確認した偽の流行」を嘲笑し始める。'),
      linelist: T('檢驗系統裡有十四筆陽性：Ct值一模一樣到小數第二位，檢體卻來自五家不同醫院。', 'Fourteen positives sit in the laboratory system: identical Ct values to the second decimal, from specimens at five different hospitals.', '検査システムに陽性が14件ある。Ct値は小数第2位まで同一。それでいて検体は5つの異なる病院から来ている。'),
      cyber: T('檢驗資訊系統的結果欄位被改過；原始儀器輸出檔是陰性。夥伴機構的「確認信」來自相似網域。', 'Result fields in the laboratory system were altered; the raw instrument files read negative. The partner agency\'s "confirmation" came from a lookalike domain.', '検査情報システムの結果欄が書き換えられていた。機器の生データは陰性である。提携機関からの「確認メール」は類似ドメインから届いていた。'),
      platform: T('帳號群一直在問同一句話：「政府為什麼還不敢確認？」', 'The cluster keeps asking one question: "Why does the government still not dare to confirm it?"', 'アカウント群は同じ問いを繰り返す。「政府はなぜ、まだ認めようとしないのか」'),
    },
    tools: { lab_coc: 2, oob_verify: 2, holding: 2, ally_confirm: 1, callback: 2, sentinel: 2, auth_msgs: 2, cert: 2, keep_alerts: 2, counter: 1, prebunk: 1, platform: 1, protect: 1, confirm_fast: -1, deny_fast: 0, pause_alerts: -1, lockdown: -1, attribution_public: -1 },
    stances: { right: ['hung', 'onodera'], wrong: ['su', 'chien'], lying: ['kestrel'], compromised: ['aalto'] },
    reveal: [
      T('十四筆陽性的儀器原始檔全部是陰性。有人只改了報告層的那一欄。', 'The raw instrument files behind all fourteen positives were negative. Someone had changed one field, in the reporting layer only.', '14件の陽性の裏にある機器の生データは、すべて陰性だった。誰かが報告層の一つの欄だけを書き換えていた。'),
      T('他們不需要你相信疫情。他們需要你的簽名在一份錯的公告上。', 'They did not need you to believe in the outbreak. They needed your signature on a statement that was wrong.', '彼らには、あなたに流行を信じさせる必要はなかった。必要だったのは、誤った発表に記されたあなたの署名だ。'),
      T('第五十六天，機場城市的三名肺炎病人。這一次是真的。問題只剩一個：還有誰在聽。', 'Day fifty-six: three pneumonia patients in the airport city. This time it is real. One question is left: who is still listening.', '56日目、空港都市で肺炎患者が3人。今度は本物だ。残る問いは一つ。まだ誰が耳を傾けているのか。'),
    ],
    endings: ['e.wolf-answered', 'e.wolf', 'e.signed-the-trap', 'e.empty-streets'],
    sim: { scenario: 'null', phantomReports: 'lab-false-positive', process: null, late: { day: 56, scenario: 'sarsx', over: { r0: 1.8, incub: 4, serial: 4.5, ifr: 0.006 } } },
  },
  {
    id: 'h', code: 'SMOKESCREEN',
    name: T('煙幕', 'Smokescreen', '煙幕'),
    logline: T(
      '假疫情是用來讓所有人看同一個方向的。真正的事，發生在另一個方向。',
      'The false outbreak was there to make everyone look one way. What mattered was happening in the other.',
      '偽の流行は、全員に同じ方向を向かせるためのものだった。本当の出来事は、反対側で起きていた。'),
    truth: { pathogen: 'none', steer: 'criminal', aim: 'cover', data: 'multi' },
    actor: 'paper-lantern',
    integrity: { web: ['compromised', 0], his: ['compromised', 4], claims: ['compromised', 3], lis: ['degraded', 5], nndss: ['degraded', 5], hotline: ['degraded', 3], alerting: ['degraded', 6], ebs: ['degraded', 0], social: ['degraded', 4] },
    narrative: { swarm: 0.8, ramp: 1, regrow: 0.2, feedback: 0.03, steerable: 0.8, blame: 0.35, cureFraud: 0.4, stopDay: 9 },
    epi: null,
    fingerprint: {
      curve: T('聲量在第四天最高：正是七家醫院的系統同時上鎖的那一晚。第九天後帳號群收工。', 'The volume peaks on day four: the night seven hospitals\' systems lock at once. After day nine the cluster packs up.', '声量のピークは4日目。7病院のシステムが同時にロックされた夜だ。9日目以降、アカウント群は店じまいした。'),
      linelist: T('通報是善意的疑似。真正異常的是健保資料庫的查詢量。', 'Reports are good-faith suspicions. What is abnormal is the query volume against the insurance database.', '届出は善意の疑い例だ。本当に異常なのは、保険データベースへの照会量である。'),
      cyber: T('七家醫院遭勒索軟體；健保申報資料有大量外傳跡象；兩者都發生在所有人盯著疫情儀表板的時候。', 'Ransomware at seven hospitals; signs of bulk extraction from insurance claims data; both while every eye was on the outbreak dashboard.', '7病院でランサムウェア被害。保険請求データには大量持ち出しの兆候。いずれも、全員が流行のダッシュボードを見つめていた最中に起きた。'),
      platform: T('帳號群專挑急診壅塞的醫院造謠，把人潮往那幾家送。', 'The cluster picks out hospitals whose emergency departments are already crowded and sends the crowd to them.', 'アカウント群は救急がすでに混雑している病院を選んでデマを流し、人波をそこへ送り込む。'),
    },
    tools: { downtime: 2, cert: 2, diversion: 2, oob_verify: 2, hotline_surge: 1, sentinel: 1, counter: 1, platform: 1, takedown: 1, auth_msgs: 1, holding: 1, protect: 1, pay_ransom: -1, deny_fast: 0, lockdown: -1, confirm_fast: -1, attribution_public: -1, lab_coc: 0 },
    stances: { right: ['su', 'wei'], wrong: ['onodera', 'mensah'], lying: [], compromised: [] },
    reveal: [
      T('勒索信裡沒有提到疫情。它只列了一個金額，和一份病歷樣本。', 'The ransom note did not mention the outbreak. It gave a sum, and a sample of patient records.', '身代金要求は流行に触れていなかった。記されていたのは金額と、診療記録のサンプルだけだ。'),
      T('這三天因為系統停擺而延誤的手術與化療，共一千九百一十四件。這個數字不在任何疫情儀表板上。', 'Operations and chemotherapy sessions delayed by the three-day shutdown: 1,914. The number appears on no outbreak dashboard.', 'システム停止の3日間に延期された手術と化学療法は1914件。この数字は、どの流行ダッシュボードにも載っていない。'),
      T('我們花了七十二小時回答「病毒是不是真的」。對方只需要我們花這七十二小時。', 'We spent seventy-two hours answering "is the virus real". Those seventy-two hours were all they needed from us.', '私たちは「ウイルスは本物か」に答えるのに72時間を費やした。相手が欲しかったのは、その72時間だけだった。'),
    ],
    endings: ['e.paper-held', 'e.smokescreen', 'e.empty-streets'],
    sim: { scenario: 'null', phantomReports: 'follow-narrative', process: null },
  },
];

export const VARIANT_BY_ID = Object.fromEntries(TRUTH_VARIANTS.map((v) => [v.id, v]));

/** Response classes referenced by `tools` (levers.js maps every lever to one of these). */
export const TOOL_CLASSES = [
  'oob_verify', 'sentinel', 'field', 'lab_coc', 'ally_confirm', 'callback', 'downtime', 'diversion', 'hotline_surge', 'cert', 'platform',
  'takedown', 'legal', 'auth_msgs', 'prebunk', 'counter', 'starve', 'holding', 'deny_fast', 'confirm_fast', 'protect', 'poison_control',
  'keep_alerts', 'pause_alerts', 'market_regulator', 'insider_audit', 'lockdown', 'attribution_public', 'pay_ransom',
];
