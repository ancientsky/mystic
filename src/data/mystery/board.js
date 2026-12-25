// THE EVIDENCE BOARD — hypotheses, scoring constants and the targeted actions that commitments unlock.
// Pure data. Scoring functions live in logic.js. Design: docs/MYSTERY_BIBLE.md §5.
import { T } from './helpers.js';

/** Four questions the commander must answer. Exactly one option per axis is true in each truth package. */
export const HYPOTHESIS_AXES = [
  {
    id: 'route',
    name: T('傳播方式', 'Mode of transmission', '伝播様式'),
    question: T('人是怎麼得到它的？', 'How are people acquiring it?', '人はどうやって感染しているのか。'),
    options: [
      { id: 'p2p-resp', name: T('人傳人：呼吸道', 'Person to person, respiratory', 'ヒト-ヒト：呼吸器'), tell: T('世代波、續發率、醫護感染。', 'Generation waves, secondary attack rate, infected carers.', '世代波、二次発病率、医療従事者の感染。') },
      { id: 'p2p-contact', name: T('人傳人：密切接觸或體液', 'Person to person, close contact or fluids', 'ヒト-ヒト：濃厚接触・体液'), tell: T('照顧者與喪葬、院內群聚。', 'Carers, funerals, hospital clusters.', '介護者、葬儀、院内クラスター。') },
      { id: 'zoonotic', name: T('動物傳人，人傳人有限', 'Animal to human, limited onward spread', '動物由来、ヒト-ヒトは限定的'), tell: T('職業聚集、斷續的短鏈。', 'Occupational clustering, stuttering short chains.', '職業集積、途切れがちな短い連鎖。') },
      { id: 'environmental', name: T('環境暴露，不會人傳人', 'Environmental exposure, no person-to-person spread', '環境曝露、ヒト-ヒトなし'), tell: T('同住者零續發；病例跟著地點與天氣走。', 'Zero household secondaries; cases follow place and weather.', '同居者の二次感染ゼロ。症例は場所と天候に従う。') },
      { id: 'vehicle', name: T('共同媒介：產品或食物', 'Common vehicle: a product or food', '共通媒介：製品・食品'), tell: T('劑量反應；沿配送鏈分布。', 'Dose-response; cases follow a distribution chain.', '用量反応関係。流通経路に沿った分布。') },
      { id: 'mixed', name: T('不只一種過程', 'More than one process', '複数の過程'), tell: T('每一項指標都呈雙峰。', 'Everything you measure is bimodal.', '測るものすべてが二峰性。') },
    ],
  },
  {
    id: 'source',
    name: T('來源與宿主', 'Source and reservoir', '感染源・宿主'),
    question: T('它從哪裡來，現在在哪裡？', 'Where does it come from, and where is it now?', 'どこから来て、今どこにいるのか。'),
    options: [
      { id: 'wildlife', name: T('野生動物', 'Wildlife', '野生動物'), tell: T('野外暴露史；動物陽性。', 'Wild exposure histories; positive animals.', '野外での曝露歴、動物の陽性。') },
      { id: 'livestock', name: T('飼養動物（增幅宿主）', 'Farmed animals (amplifying host)', '飼育動物（増幅宿主）'), tell: T('畜牧與屠宰職業；牧場血清陽性。', 'Farm and slaughter occupations; seropositive herds.', '畜産・食肉処理の職業、畜群の抗体陽性。') },
      { id: 'human', name: T('已在人群中持續傳播', 'Already sustained in humans', 'すでにヒト集団内で持続'), tell: T('源頭不再重要，也找不回來。', 'The origin no longer matters and cannot be recovered.', '起源はもはや重要でなく、辿ることもできない。') },
      { id: 'soil-climate', name: T('土壤與氣候', 'Soil and climate', '土壌・気候'), tell: T('風、乾旱、揚塵、動土。', 'Wind, drought, dust, disturbed ground.', '風、干ばつ、粉塵、土の攪乱。') },
      { id: 'cryosphere', name: T('融解的凍土', 'Thawing frozen ground', '融解する凍土'), tell: T('極地來源的物質；北方的動物大量死亡。', 'Material of polar origin; animal die-offs in the north.', '極地由来の物質、北方での動物の大量死。') },
      { id: 'product', name: T('製造的產品或供應鏈', 'A manufactured product or supply chain', '製品・サプライチェーン'), tell: T('批號。', 'A lot number.', 'ロット番号。') },
      { id: 'facility', name: T('實驗室或機構', 'A laboratory or institution', '研究施設・機関'), tell: T('最早病例的重心；消失的第一代。', 'The centroid of the earliest cases; a missing first generation.', '初期症例の重心、消えた第一世代。') },
      { id: 'human-act', name: T('人為蓄意', 'A deliberate human act', '意図的な人為'), tell: T('自然界做不到的同步。', 'A simultaneity nature cannot arrange.', '自然には起こせない同時性。') },
      { id: 'multiple', name: T('多個無關來源', 'Several unrelated sources', '無関係な複数の源'), tell: T('一個答案只能解釋一半的病例。', 'Any one answer explains only half the cases.', '一つの答えでは症例の半分しか説明できない。') },
    ],
  },
  {
    id: 'incubation',
    name: T('潛伏期', 'Incubation period', '潜伏期'),
    question: T('從暴露到發病，要多久？', 'How long from exposure to illness?', '曝露から発症まで、どれだけかかるのか。'),
    options: [
      { id: 'short', name: T('短：四天以內', 'Short: up to 4 days', '短い：4日以内'), tell: T('單一暴露後曲線陡升陡降。', 'Curves rise and fall steeply after a single exposure.', '単一曝露の後、急峻に立ち上がり急峻に下がる。') },
      { id: 'medium', name: T('中：五到十天', 'Medium: 5-10 days', '中程度：5〜10日'), tell: T('十四天追蹤期抓得住。', 'A 14-day follow-up catches it.', '14日間の追跡で捕捉できる。') },
      { id: 'long', name: T('長：十一到二十八天', 'Long: 11-28 days', '長い：11〜28日'), tell: T('解除隔離後才發病。', 'People fall ill after release from quarantine.', '隔離解除の後に発症する。') },
      { id: 'vlong', name: T('極長：一個月以上', 'Very long: over a month', '非常に長い：1か月超'), tell: T('病人早已忘了暴露；曲線對任何措施都沒有反應。', 'Patients have forgotten the exposure; the curve ignores every measure.', '患者は曝露を忘れている。曲線はどの対策にも反応しない。') },
      { id: 'bimodal', name: T('雙峰：不只一種潛伏期', 'Bimodal: more than one', '二峰性：複数'), tell: T('直方圖有兩座山。', 'The histogram has two hills.', 'ヒストグラムに山が二つある。') },
    ],
  },
  {
    id: 'origin',
    name: T('起源類型', 'Type of origin', '起源の類型'),
    question: T('這件事為什麼會發生？', 'Why did this happen at all?', 'なぜ、これは起きたのか。'),
    options: [
      { id: 'spillover', name: T('自然溢出', 'Natural spillover', '自然界からのスピルオーバー'), tell: T('動物端的多樣性大於人類端。', 'More diversity in animals than in people.', '動物側の多様性がヒト側より大きい。') },
      { id: 'climate', name: T('氣候驅動的環境釋出', 'Climate-driven environmental release', '気候変動による環境からの放出'), tell: T('分布範圍在移動；發生在不該發生的緯度。', 'A range on the move; the wrong latitude.', '分布域の移動、あり得ない緯度での発生。') },
      { id: 'industrial', name: T('產業或醫療意外', 'Industrial or iatrogenic accident', '産業・医原性の事故'), tell: T('品管紀錄裡的一次偏差。', 'One deviation in a quality record.', '品質記録の中の、一度の逸脱。') },
      { id: 'lab', name: T('實驗室意外', 'Laboratory accident', '研究施設の事故'), tell: T('單一引入、沒有動物端；有人修改了紀錄。', 'A single introduction with no animal side; a record that was edited.', '単一流入、動物側の痕跡なし。書き換えられた記録。') },
      { id: 'deliberate', name: T('蓄意釋放', 'Deliberate release', '意図的な放出'), tell: T('太整齊。', 'Too tidy.', '整いすぎている。') },
      { id: 'compound', name: T('多起事件重疊', 'Several events overlapping', '複数事象の重なり'), tell: T('巧合，被一個過寬的定義綁在一起。', 'Coincidence, bound together by too wide a definition.', '偶然が、広すぎる定義によって一つに束ねられた。') },
    ],
  },
];

/**
 * Scoring constants (see logic.js for the functions that use them).
 * Confidence is a probability distribution over an axis' options: 10 chips = 100%.
 */
export const BOARD_RULES = {
  chips: 10,
  // Calibration: Brier score per axis at each act checkpoint; 0 = perfect, 2 = certain and wrong.
  // points = round(25 * (1 - brier))  → +25 certain & right · 0 at brier 1 · -25 certain & wrong · uniform prior ≈ +4..+5
  calibrationScale: 25,
  checkpoints: ['act1', 'act2', 'act3', 'act4', 'act5'],
  // Commitment: lock one option on an axis. Unlocks that option's targeted actions for the rest of the run.
  commit: {
    minChips: 6,                                       // you may not commit below 60% stated confidence
    credRight: { act1: 14, act2: 12, act3: 9, act4: 6, act5: 3 },   // earlier and right is worth more
    credWrong: { act1: -8, act2: -12, act3: -16, act4: -20, act5: -24 }, // discovered-wrong penalty grows with what was built on it
    revokeCost: { cred: -6, pc: -4, days: 5 },         // walking a commitment back (on top of credWrong)
    believedRight: 8, believedWrong: -10,
  },
  // Waiting: each checkpoint passed with NO commitment on `route` costs mandate, and governments act on their own guess.
  drift: { act2: { cred: -2 }, act3: { cred: -5, believed: -4 }, act4: { cred: -8, believed: -8 }, act5: { cred: -10, believed: -10 } },
  // Proof ladder (0..4): what you can show others. Commitments say what you believe; proof says what you can make them accept.
  proofLevels: [
    T('推測', 'Conjecture', '推測'),
    T('有跡可循', 'Suggestive', '示唆的'),
    T('可信', 'Credible', '信頼できる'),
    T('具說服力', 'Compelling', '説得力あり'),
    T('確證', 'Confirmed', '確証'),
  ],
  // Source grading shown on every evidence card (Admiralty system, as used by intelligence and epidemic-intelligence units).
  reliability: {
    A: T('完全可靠', 'Completely reliable', '完全に信頼できる'), B: T('通常可靠', 'Usually reliable', '通常は信頼できる'),
    C: T('尚屬可靠', 'Fairly reliable', 'ある程度信頼できる'), D: T('通常不可靠', 'Not usually reliable', '通常は信頼できない'),
    E: T('無法判斷', 'Cannot be judged', '判断不能'),
  },
  credibility: {
    1: T('經其他來源證實', 'Confirmed by other sources', '他の情報源で確認済み'), 2: T('很可能為真', 'Probably true', 'おそらく真'),
    3: T('可能為真', 'Possibly true', '真の可能性あり'), 4: T('存疑', 'Doubtful', '疑わしい'), 5: T('無法判斷', 'Cannot be judged', '判断不能'),
  },
};

/**
 * Targeted actions unlocked by committing to an option. `tool` refers to packages.js TOOL_CLASSES: the real effect
 * of the action is looked up in the hidden truth package (2 decisive · 1 helps · 0 theatre · -1 backfires).
 */
export const TARGETED_ACTIONS = [
  { id: 'ta.farm-standstill', axis: 'source', option: 'livestock', tool: 'animal_source', cost: { funds: 60, pc: 6 }, name: T('牧場移動管制與補償', 'Farm movement standstill with compensation', '農場の移動制限と補償'), desc: T('凍結高風險牧場的動物與產品移動，全額補償，換取採檢與通報。', 'Freeze animal and product movement from at-risk farms, with full compensation in exchange for sampling and reporting.', '高リスク農場の動物・産物の移動を凍結し、全額補償と引き換えに検査と報告を得る。') },
  { id: 'ta.cull', axis: 'source', option: 'livestock', tool: 'cull_nocomp', cost: { funds: 10, pc: 2 }, name: T('強制撲殺（不補償）', 'Compulsory cull without compensation', '強制殺処分（補償なし）'), desc: T('最快，也最便宜。農戶會在夜裡把動物移走。', 'Fastest and cheapest. Farmers will move their animals at night.', '最速で最安。農家は夜のうちに動物を移すだろう。') },
  { id: 'ta.wildlife-survey', axis: 'source', option: 'wildlife', tool: 'animal_source', cost: { funds: 40, teams: 1 }, name: T('野生動物採樣行動', 'Wildlife sampling campaign', '野生動物サンプリング'), desc: T('派出防疫一體小組尋找宿主。', 'Send One Health teams to look for the reservoir.', 'ワンヘルス班を派遣し、宿主を探す。') },
  { id: 'ta.lookback40', axis: 'incubation', option: 'long', tool: 'ext_tracing', cost: { funds: 50, teams: 1 }, name: T('四十日回溯疫調與延長隔離', 'Forty-day look-back tracing and extended quarantine', '40日遡及調査と隔離延長'), desc: T('把暴露回溯期與追蹤期拉長到四十天，改採「檢驗後解除」。', 'Extend exposure look-back and follow-up to forty days; switch to test-to-release.', '曝露の遡及期間と追跡期間を40日に延ばし、「検査で解除」に切り替える。') },
  { id: 'ta.serosurvey', axis: 'source', option: 'human', tool: 'serosurvey', cost: { funds: 45, lab: 1 }, name: T('殘餘血清回溯調查', 'Retrospective residual-serum survey', '残余血清の遡及調査'), desc: T('檢驗血庫與檢驗所保存的舊檢體，看它其實來了多久。', 'Test stored sera from blood banks and laboratories to learn how long it has really been here.', '血液センターや検査機関の保存検体を調べ、実際にいつから存在したのかを確かめる。') },
  { id: 'ta.wastewater-grid', axis: 'route', option: 'p2p-resp', tool: 'wastewater', cost: { funds: 35 }, name: T('汙水監測網擴張', 'Wastewater grid expansion', '下水サーベイランス網の拡張'), desc: T('在尚無病例的城市先看汙水。', 'Read the sewers of cities that have no cases yet.', '症例のない都市の下水を先に調べる。') },
  { id: 'ta.ipc-surge', axis: 'route', option: 'p2p-contact', tool: 'ipc', cost: { funds: 40 }, name: T('院內感染管制增援', 'Hospital infection-control surge', '院内感染対策の増強'), desc: T('個人防護裝備、動線、訓練。', 'Protective equipment, patient flow, training.', '個人防護具、動線、訓練。') },
  { id: 'ta.zoonotic-ipc', axis: 'route', option: 'zoonotic', tool: 'ipc', cost: { funds: 30 }, name: T('高風險職業防護與院內感管', 'Occupational protection and hospital infection control', '高リスク職業の防護と院内感染対策'), desc: T('保護接觸動物的人，以及照顧病人的人。', 'Protect those who handle the animals and those who nurse the sick.', '動物を扱う人々と、患者を看る人々を守る。') },
  { id: 'ta.dust-control', axis: 'source', option: 'soil-climate', tool: 'env_control', cost: { funds: 70, pc: 5 }, name: T('揚塵抑制與作業防護', 'Dust suppression and worker respirators', '粉塵抑制と作業者の防護'), desc: T('密閉輸送帶、灑水、覆蓋土堆、碼頭作業配戴N95。', 'Enclosed conveyors, wetting, covered stockpiles, N95 for terminal work.', '密閉コンベヤ、散水、土置き場の被覆、埠頭作業でのN95着用。') },
  { id: 'ta.antifungal', axis: 'route', option: 'environmental', tool: 'antifungal', cost: { funds: 25 }, name: T('臨床指引：經驗性抗黴菌治療、停用類固醇', 'Clinical guidance: empiric antifungals, stop steroids', '臨床指針：経験的抗真菌薬、ステロイド中止'), desc: T('只有在病原真的是環境性黴菌時才有幫助。', 'Helps only if the agent truly is an environmental fungus.', '病原体が本当に環境真菌である場合にのみ有効。') },
  { id: 'ta.pep', axis: 'route', option: 'environmental', tool: 'pep_antibiotic', cost: { funds: 30 }, name: T('暴露世代預防性投藥（六十日）', 'Post-exposure prophylaxis for the exposed cohort (60 days)', '曝露コホートへの予防内服（60日間）'), desc: T('找出曾在現場的人，給足療程。太早停藥，尾端病例會出現。', 'Identify everyone who was there and give the full course. Stop early and the tail cases come.', '現場にいた全員を特定し、全期間投与する。早く止めれば、遅発例が出る。') },
  { id: 'ta.core-recall', axis: 'source', option: 'cryosphere', tool: 'env_control', cost: { funds: 40, pc: 8 }, name: T('凍土樣本全球召回與封存', 'Global recall and sealing of permafrost material', '凍土試料の世界的回収と封印'), desc: T('五個國家、十一個機構。有人會說這是對科學的過度反應。', 'Five countries, eleven institutions. Some will call it an overreaction against science.', '5か国、11機関。科学に対する過剰反応だと言う者も出る。') },
  { id: 'ta.recall', axis: 'source', option: 'product', tool: 'product_recall', cost: { funds: 30, pc: 6 }, name: T('批號追溯、下架與使用者登錄', 'Lot traceback, recall and recipient registry', 'ロット追跡・回収・使用者登録'), desc: T('找出產品、找出每一個用過的人。汙名會讓他們躲起來。', 'Find the product, then everyone who received it. Stigma will make them hide.', '製品を特定し、使用した全員を探す。スティグマが彼らを隠れさせる。') },
  { id: 'ta.inspection', axis: 'source', option: 'facility', tool: 'contact_tracing', cost: { pc: 12 }, name: T('強制稽查與員工名冊調閱', 'Compulsory inspection and staff-roster disclosure', '強制査察と職員名簿の開示'), desc: T('需要地主國同意。拿得到名冊，就拿得到第一代接觸者。', 'Requires host-state consent. With the roster come the first-generation contacts.', '当該国の同意が必要。名簿が手に入れば、第一世代の接触者が分かる。') },
  { id: 'ta.ivm', axis: 'origin', option: 'deliberate', tool: 'risk_comms', cost: { pc: 10 }, name: T('移交獨立查證機制', 'Referral to the Independent Verification Mechanism', '独立検証メカニズムへの付託'), desc: T('把歸因交給有權限的人。MYSTIC只處理病人。', 'Hand attribution to those with the mandate for it. MYSTIC treats patients.', '帰属の判断を、その権限を持つ機関に委ねる。MYSTICは患者を診る。') },
  { id: 'ta.name', axis: 'origin', option: 'deliberate', tool: 'attribution_public', cost: { pc: 0 }, name: T('公開指認行為者', 'Publicly name the actor', '行為者を公に名指しする'), desc: T('全世界都在等你說出一個名字。', 'The whole world is waiting for you to say a name.', '世界中が、あなたが一つの名前を口にするのを待っている。') },
  { id: 'ta.split', axis: 'route', option: 'mixed', tool: 'split_casedef', cost: { pc: 5, days: 4 }, name: T('拆分病例定義', 'Split the case definition', '症例定義の分割'), desc: T('承認第一晚寫的定義太寬。兩條曲線、兩套對策。', 'Admit the definition written on the first night was too wide. Two curves, two responses.', '最初の夜に書いた定義が広すぎたと認める。二本の曲線、二通りの対策。') },
  { id: 'ta.vehicle-recall', axis: 'route', option: 'vehicle', tool: 'product_recall', cost: { funds: 25, pc: 4 }, name: T('可疑媒介預防性下架', 'Precautionary withdrawal of the suspected vehicle', '疑わしい媒介の予防的回収'), desc: T('在證實之前就下架。錯了，要賠；對了，救人。', 'Withdraw before confirmation. Wrong, you pay. Right, you save lives.', '確認前に回収する。外れれば賠償。当たれば人命。') },
  { id: 'ta.quarantine28', axis: 'route', option: 'p2p-resp', tool: 'quarantine', cost: { funds: 60, pc: 8 }, name: T('大規模接觸者隔離', 'Mass quarantine of contacts', '接触者の大規模隔離'), desc: T('如果它真的人傳人，這能爭取時間。如果不是，這是一場很貴的戲。', 'If it truly passes between people, this buys time. If it does not, it is expensive theatre.', '本当にヒトからヒトへうつるなら、時間を稼げる。違うなら、高くつく芝居だ。') },
];
