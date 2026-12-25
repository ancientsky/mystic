// THE EVIDENCE BOARD of 「幽靈疫情」 — the same instrument as the mystery campaign (10 chips per question, Brier
// calibration, commitments that unlock tools), asked four different questions. Pure data; scoring is in logic.js.
import { T } from './helpers.js';

const O = (id, name, tell) => ({ id, name, tell });

/** Four questions. Exactly one option per axis is true in each truth variant (variants.js `truth`). */
export const HYPOTHESIS_AXES = [
  {
    id: 'pathogen',
    name: T('有沒有真的病', 'Is anyone really ill', '本当に病人はいるのか'),
    question: T('在這一切之下，有沒有一個真正在傳播的病原？', 'Beneath all of this, is a real agent actually spreading?', 'このすべての下で、本当に広がっている病原体はあるのか。'),
    options: [
      O('none', T('沒有：一個病人都沒有', 'None: there is not one patient', 'ない：患者は一人もいない'), T('「病例」的時間跟著貼文走；沒有序列間隔、沒有續發、沒有共同暴露。', '"Cases" follow the posts in time; no serial interval, no secondaries, no shared exposure.', '「症例」の時刻は投稿に従う。発症間隔も二次感染も共通曝露もない。')),
      O('natural', T('有：一場真的疫情藏在假的裡面', 'Yes: a real outbreak hidden inside the false one', 'ある：偽物の中に本物の流行が隠れている'), T('把雜訊拿掉之後，還剩下一小群有世代、有暴露、彼此認識的人。', 'Take the noise away and a small group remains: generations, an exposure, people who know each other.', '雑音を取り除くと、小さな集団が残る。世代があり、曝露があり、互いを知っている人々。')),
      O('suppressed', T('有：而且有人把它修成看起來像假的', 'Yes: and someone is retouching it to look false', 'ある：しかも誰かが、偽物に見えるよう手を加えている'), T('不經過檢驗系統的訊號全部在升；經過的全部是零。', 'Every signal that bypasses the laboratory system is rising. Every one that passes through it reads zero.', '検査システムを通らないシグナルはすべて上昇している。通るものはすべてゼロだ。')),
      O('ordinary', T('只是平常的季節性疾病被貼錯標籤', 'Only ordinary seasonal illness, mislabelled', '通常の季節性疾患に誤ったラベルが貼られただけ'), T('病人是真的，病是舊的：流感、腸病毒、黴漿菌。', 'The patients are real and the illness is old: influenza, enterovirus, mycoplasma.', '患者は本物で、病気は旧知のもの。インフルエンザ、エンテロウイルス、マイコプラズマ。')),
      O('engineered', T('有人真的釋放了某種東西', 'Someone really did release something', '誰かが本当に何かを放出した'), T('多點同時出現、沒有自然宿主、病例之間沒有任何連結。', 'Simultaneous cases at several sites, no natural reservoir, no link whatever between cases.', '複数地点で同時発生、自然宿主なし、症例間に一切の関連なし。')),
    ],
  },
  {
    id: 'steer',
    name: T('誰在掌舵', 'Who is steering', '誰が舵を取っているのか'),
    question: T('這個敘事，是誰在推？', 'Who is driving the story?', 'この物語を動かしているのは誰か。'),
    options: [
      O('state', T('資源充足、有耐心的行為者', 'A well-resourced, patient actor', '資源が豊富で忍耐強い行為者'), T('多個系統、長期潛伏、時機精準、不求財。', 'Several systems, long preparation, precise timing, no demand for money.', '複数のシステム、長い準備、正確なタイミング、金銭要求なし。')),
      O('criminal', T('求財的犯罪集團', 'A crew that wants money', '金銭目的の犯罪集団'), T('有收款的地方：賣場、勒索信、交易帳戶。達到目的就收工。', 'There is somewhere the money goes: a shop, a ransom note, a trading account. They stop when they have it.', '金の行き先がある。販売サイト、身代金要求、取引口座。目的を達すれば手を引く。')),
      O('insider', T('內部或廠商人員', 'An insider or contractor', '内部者・委託先の人間'), T('沒有入侵痕跡；用的是有效帳號、正常流程、自家用語。', 'No trace of intrusion: a valid account, the normal workflow, the house style.', '侵入の痕跡がない。有効なアカウント、通常の手順、内部の言い回し。')),
      O('nobody', T('沒有人：失控的自動代理人', 'Nobody: automated agents out of hand', '誰もいない：制御を離れた自動エージェント'), T('說法互相矛盾、不斷突變；下架後以不同版本再生；官方一否認就更熱。', 'The stories contradict each other and mutate; removed accounts return with different versions; every denial heats it.', '主張は互いに矛盾し、変異し続ける。削除されると別の版で再生する。公式が否定するたびに過熱する。')),
      O('crowd', T('很多互不相干的人', 'A crowd of unrelated people', '互いに無関係な多数の人々'), T('有作息、有錯字、有地方口音；沒有同分鐘發文。', 'They keep hours, make typing errors, have local voices; nothing is posted in the same minute.', '生活時間帯があり、誤字があり、土地の言葉がある。同じ分の投稿はない。')),
    ],
  },
  {
    id: 'aim',
    name: T('為了什麼', 'To what end', '何のために'),
    question: T('這件事成功的話，誰得到什麼？', 'If this works, who gets what?', 'これが成功した時、誰が何を得るのか。'),
    options: [
      O('chaos', T('混亂本身', 'Disruption itself', '混乱そのもの'), T('醫院被擠爆、社會撕裂、政府失能。沒有人收錢。', 'Hospitals swamped, a society split, a government stalled. Nobody collects.', '病院はあふれ、社会は裂け、政府は機能を失う。金を受け取る者はいない。')),
      O('money', T('從恐慌賺錢', 'Profit from the panic', 'パニックから利益を得る'), T('時間點跟著市場開盤；有東西在賣。', 'The timing follows market opens; something is for sale.', 'タイミングが市場の寄り付きに従う。何かが売られている。')),
      O('cover', T('掩護另一件事', 'Cover for something else', '別の何かの隠れ蓑'), T('聲量最高的那一刻，有別的地方出事了。', 'At the moment the noise is loudest, something else happens somewhere else.', '声量が最も高まる瞬間に、別の場所で別の事が起きる。')),
      O('conceal', T('讓一場真的疫情不被承認', 'Keep a real outbreak from being acknowledged', '本物の流行を認めさせない'), T('假消息荒謬得像是請你去否認它。', 'The falsehoods are absurd enough to be an invitation to deny them.', '偽情報は、否定してくださいと言わんばかりに荒唐無稽だ。')),
      O('erode', T('先耗盡你的可信度，為了以後', 'Burn your credibility now, for later', '後のために、今あなたの信用を焼き尽くす'), T('有人很需要你親口確認。確認之後，敘事立刻反轉。', 'Somebody badly needs you to confirm it yourself. Once you have, the story flips.', '誰かが、あなた自身の口からの確認を強く必要としている。確認した途端、物語は反転する。')),
      O('grievance', T('個人的不滿', 'A personal grievance', '個人的な不満'), T('目標是讓機關難堪，不是讓社會崩潰。', 'The object is to embarrass an institution, not to break a society.', '狙いは組織に恥をかかせることであり、社会を壊すことではない。')),
      O('none', T('沒有目的', 'No purpose at all', '目的はない'), T('只有一個被最佳化的數字。', 'Only a number being optimised.', '最適化されている数字が一つあるだけだ。')),
    ],
  },
  {
    id: 'data',
    name: T('哪些資料可信', 'Which data can be trusted', 'どのデータを信用できるのか'),
    question: T('你自己的系統，哪些已經不能信？', 'Which of your own systems can no longer be believed?', '自分たちのシステムのうち、もう信用できないのはどれか。'),
    options: [
      O('clean', T('系統都完整；被汙染的只有公共輿論', 'All systems intact; only the public sphere is polluted', 'システムはすべて無傷。汚染されたのは公共の言論空間だけ'), T('每一項稽核都乾淨。那則警報其實是我們自己的東西。', 'Every audit comes back clean. The alert turns out to be something of our own.', 'どの監査も異常なし。あの警報は、実は当局自身のものだった。')),
      O('web-only', T('只有對外網站與社群', 'Only the public website and social accounts', '公開サイトとSNSのみ'), T('對外的門面被動過；內部監測系統與紙本一致。', 'The public face was altered; internal surveillance agrees with paper.', '外向きの顔は改変された。内部の監視システムは紙の記録と一致する。')),
      O('reporting', T('通報系統被灌了假紀錄', 'Fabricated records in the reporting system', '届出システムに偽の記録が流し込まれた'), T('系統有、紙本沒有的紀錄：成批、整齊、找不到人。', 'Records in the system that are not on paper: batched, tidy, matching no living person.', 'システムにあって紙にない記録。一括で、整っていて、実在の人物に行き着かない。')),
      O('lab', T('檢驗結果被改成陽性', 'Laboratory results altered to positive', '検査結果が陽性に書き換えられた'), T('報告是陽性，儀器原始輸出是陰性。', 'The report says positive. The raw instrument output says negative.', '報告は陽性。機器の生データは陰性。')),
      O('deleted', T('真的紀錄被壓掉或改成陰性', 'True records suppressed or turned negative', '本物の記録が消され、または陰性に変えられた'), T('紙本有、系統沒有的病例；核發時間早於收件時間的陰性報告。', 'Cases on paper that are not in the system; negative reports issued before the specimen arrived.', '紙にあってシステムにない症例。検体到着より前に発行された陰性報告。')),
      O('multi', T('醫院與保險資料：監測系統只是被波及', 'Hospital and insurance data; surveillance is collateral', '病院と保険のデータ。監視システムは巻き添えにすぎない'), T('監測系統的問題是停機造成的；真正被拿走或上鎖的在別處。', 'The trouble in surveillance comes from outages; what was taken or locked is elsewhere.', '監視システムの不具合は停止によるもの。実際に持ち出され、あるいはロックされたのは別の場所だ。')),
    ],
  },
];

/** Scoring constants. Same meaning as the mystery campaign's BOARD_RULES, with this campaign's acts. */
export const BOARD_RULES = {
  chips: 10,
  calibrationScale: 25,     // points per axis = round(25 × (1 − Brier)): +25 certain and right … −25 certain and wrong
  checkpoints: ['act1', 'act2', 'act3', 'act4'],
  commit: {
    minChips: 6,
    credRight: { act1: 12, act2: 10, act3: 8, act4: 5 },
    credWrong: { act1: -10, act2: -13, act3: -16, act4: -20 },
    revokeCost: { cred: -5, pc: -3, hours: 12 },
    trustRight: 5, trustWrong: -8,
  },
  // Not committing on `pathogen` is itself a position; it starts to cost when the public has waited too long.
  drift: { act3: { cred: -4 }, act4: { cred: -8, trust: -5 } },
  proofLevels: [
    T('推測', 'Conjecture', '推測'), T('有跡可循', 'Suggestive', '示唆的'), T('可信', 'Credible', '信頼できる'),
    T('具說服力', 'Compelling', '説得力あり'), T('確證', 'Confirmed', '確証'),
  ],
  // Admiralty grading on every evidence card, extended with PROVENANCE: how the item reached the commander.
  reliability: {
    A: T('完全可靠', 'Completely reliable', '完全に信頼できる'), B: T('通常可靠', 'Usually reliable', '通常は信頼できる'),
    C: T('尚屬可靠', 'Fairly reliable', 'ある程度信頼できる'), D: T('通常不可靠', 'Not usually reliable', '通常は信頼できない'),
    E: T('無法判斷', 'Cannot be judged', '判断不能'),
  },
  credibility: {
    1: T('經其他來源證實', 'Confirmed by other sources', '他の情報源で確認済み'), 2: T('很可能為真', 'Probably true', 'おそらく真'),
    3: T('可能為真', 'Possibly true', '真の可能性あり'), 4: T('存疑', 'Doubtful', '疑わしい'), 5: T('無法判斷', 'Cannot be judged', '判断不能'),
  },
  provenance: {
    hand: T('親手：人送來、人唸出、紙上簽名', 'By hand: carried, read aloud, signed on paper', '手渡し：人が運び、人が読み上げ、紙に署名'),
    voice: T('聲音：認得的人，回撥過的號碼', 'By voice: a person you know, on a number you rang back', '声：知っている相手、折り返した番号'),
    system: T('系統：經由可能已不可信的管道', 'By system: through a channel that may no longer be sound', 'システム：もはや信用できないかもしれない経路'),
    open: T('公開來源：任何人都可能放在那裡', 'Open source: anyone may have put it there', '公開情報：誰が置いたものか分からない'),
    unknown: T('不明', 'Unknown', '不明'),
  },
};

/**
 * Levers that need a commitment before they can be pulled: you may not act on a belief you are not prepared to own.
 * (lever id → [axis, option][]; any one of the listed commitments unlocks it.)
 */
export const COMMIT_UNLOCKS = {
  'lv.npi': [['pathogen', 'natural'], ['pathogen', 'suppressed'], ['pathogen', 'engineered']],
  'lv.attribute': [['steer', 'state'], ['steer', 'criminal'], ['steer', 'insider']],
  'lv.regulator': [['aim', 'money'], ['steer', 'criminal']],
  'lv.insider-audit': [['steer', 'insider'], ['data', 'web-only']],
  'lv.starve': [['steer', 'nobody'], ['aim', 'none']],
  'lv.ally': [['data', 'lab'], ['data', 'deleted'], ['pathogen', 'suppressed'], ['pathogen', 'natural']],
  'lv.deny': [['pathogen', 'none']],
  'lv.confirm': [['pathogen', 'natural'], ['pathogen', 'suppressed'], ['pathogen', 'engineered']],
};
