// Taiwan, 2024: a cluster of unexplained, rapidly fatal poisonings traced to one restaurant.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, doc, table, epi, timeline } from '../dsl.js';

export default {
  id: 'cf.tw-foodborne-2024', kind: 'frontline', structure: 'clock',
  era: { year: 2024, place: T('台灣（北部某市）', 'Taiwan (a northern city)', '台湾（北部のある都市）'), lat: 25.03, lon: 121.56 },
  title: T('同一張收據', 'The Same Receipt', '同じレシート'),
  subtitle: T('2024 年不明原因食品中毒事件調查', 'The unexplained foodborne poisoning investigation of 2024', '2024年 原因不明の食中毒事件の調査'),
  teaser: T(
    '兩位素不相識的客人，在不同醫院的加護病房，肝衰竭、乳酸飆高、器官一個接一個停擺。他們唯一的交集，是上星期在同一家餐廳吃過飯。',
    'Two strangers lie in intensive care in different hospitals, with liver failure, soaring lactate and organs failing one after another. Their only link is that they ate at the same restaurant last week.',
    '互いに面識のない二人が、別々の病院の集中治療室にいます。肝不全、著しい乳酸の上昇、臓器が一つずつ止まっていきます。唯一の接点は、先週同じ店で食事をしたことでした。'),
  pov: T('地方衛生局食品衛生科與區管制中心的聯合調查人員', 'A joint investigator from a city health bureau\'s food safety division and a regional centre for disease control', '地方衛生局の食品衛生担当と区管制センターの合同調査員'),
  difficulty: 4, minutes: 14, tags: ['foodborne', 'toxin', 'outbreak-investigation', 'taiwan', 'frontline', 'uncertainty'],
  clock: { unit: 'day', budget: 7, label: T('自第一通通報起', 'Days since the first notification', '最初の通報からの日数') },
  vars: { rigor: 0, speed: 0 },
  start: 'n.call',
  nodes: {
    'n.call': scene(T(
      '晚上十點，電話。某醫學中心急診通報：一位中年男性，前一日起腹痛、嘔吐，今日意識不清、代謝性酸中毒、肝指數破萬，目前在加護病房。\n\n半小時後，第二通電話：另一家醫院，另一位病人，相似的病程。兩人互不相識。',
      'Ten at night, the telephone. An emergency department reports a man in middle age: abdominal pain and vomiting from yesterday, confusion today, metabolic acidosis, transaminases in the tens of thousands, now in intensive care.\n\nHalf an hour later a second call: another hospital, another patient, the same picture. The two do not know each other.',
      '夜十時、電話が鳴ります。ある医学センターの救急からの届出です。中年男性、前日から腹痛と嘔吐、本日は意識混濁、代謝性アシドーシス、肝酵素は万単位。現在集中治療室にいます。\n\n三十分後、二本目の電話。別の病院、別の患者、同じような経過。二人に面識はありません。'),
    [
      pick('now', 'n.common', T('今晚就啟動：請兩院保留檢體、立刻調閱病史與飲食史', 'Start tonight: ask both hospitals to retain specimens, and take histories at once', '今夜のうちに動く。両院に検体の保存を依頼し、直ちに病歴と食事歴を聴取する'), { cost: { time: 1 }, add: { speed: 2, rigor: 1 } }),
      pick('morning', 'n.common', T('明早上班再處理', 'Deal with it in the morning', '翌朝の勤務開始後に対応する'), { cost: { time: 1 }, add: { speed: -2 } }),
    ], { mood: 'crisis' }),
    'n.common': scene(T(
      '飲食史問到第三輪，才問出那頓飯。兩人都在同一週去過同一家餐廳，點的是同一類主食。\n\n一位家屬說：「我先生還留著發票。」',
      'It takes three rounds of questioning before the meal surfaces. Both ate at the same restaurant in the same week, and both ordered the same kind of dish.\n\nA relative says: my husband still has the receipt.',
      '食事歴を三巡目まで聴いて、ようやくその食事が出てきます。二人とも同じ週に同じ店へ行き、同じ系統の主食を注文していました。\n\n家族の一人が言います。主人はレシートを取ってあります。'),
    go('d.hypo'), { mood: 'tension', show: ['x.clinical'] }),
    'd.hypo': deduce('multi', T('依臨床表現，哪些假設值得優先檢驗？（可複選）', 'Given the clinical picture, which hypotheses deserve priority? (Select all that apply)', '臨床像から、優先して検証すべき仮説はどれでしょうか（複数選択）。'), [
      ['toxin', '某種作用快速、影響能量代謝的毒素', 'A fast-acting toxin affecting energy metabolism', '作用が速く、エネルギー代謝を障害する毒素'],
      ['chem', '化學品或重金屬汙染', 'Chemical or heavy metal contamination', '化学物質または重金属による汚染'],
      ['micro', '常見食因性病原（但臨床表現不典型）', 'Common foodborne pathogens, though the picture does not fit well', '一般的な食中毒病原体（ただし臨床像は合いにくい）'],
      ['mass', '集體心因反應', 'Mass psychogenic illness', '集団心因反応'],
    ], ['toxin', 'chem', 'micro'], T(
      '多重器官衰竭、嚴重代謝性酸中毒與極高的肝指數，不符合一般細菌性食品中毒的病程。優先假設應放在毒素或化學物質，但常見病原仍須排除——排除也是證據。\n\n集體心因反應不會造成這種客觀的生化異常。',
      'Multi-organ failure, severe metabolic acidosis and enormous transaminases do not fit ordinary bacterial food poisoning. Toxins and chemicals take priority, but common pathogens must still be excluded: exclusion is evidence too.\n\nMass psychogenic illness does not produce objective derangements of this kind.',
      '多臓器不全、重度の代謝性アシドーシス、極端に高い肝酵素は、通常の細菌性食中毒の経過に合いません。毒素や化学物質を優先しつつ、一般的な病原体も除外せねばなりません。除外もまた証拠です。\n\n集団心因反応では、このような客観的な生化学的異常は生じません。'), 'n.site'),
    'n.site': scene(T(
      '隔天一早，你站在那家餐廳的廚房裡。\n\n你要同時做三件事：保全可能的證據（原料、半成品、環境採樣、冷藏溫度紀錄、進貨單）、訪談工作人員、以及決定這家店今天能不能繼續營業。',
      'Next morning you are standing in the restaurant kitchen.\n\nThree things at once: secure what may be evidence (ingredients, prepared items, environmental samples, refrigeration records, delivery notes), interview the staff, and decide whether the place may open today.',
      '翌朝、あなたはその店の厨房に立っています。\n\n同時に三つをこなさねばなりません。証拠となりうるものの保全（原材料、半製品、環境検体、冷蔵の温度記録、仕入伝票）、従業員への聴取、そして本日の営業を認めるかどうかの判断です。'),
    [
      pick('stop', 'n.more', T('先要求暫停營業並全面採樣，風險未明時以保護民眾為優先', 'Suspend service and sample thoroughly: with the risk unknown, protect the public first', '営業の停止を求めて全面的に採取する。リスクが不明な以上、市民の保護を優先する'), { cost: { time: 1 }, add: { rigor: 2, speed: 1 } }),
      pick('partial', 'n.more', T('只封存可疑品項，讓餐廳繼續營業', 'Seal the suspect items only and let the restaurant trade', '疑わしい品目のみ封印し、営業は継続させる'), { cost: { time: 1 } }),
    ], { mood: 'crisis' }),
    'n.more': scene(T(
      '通報開始增加。更多病人被回溯找出來，有些已經死亡，有些還在加護病房等肝臟移植。\n\n媒體到了，店家門口擠滿記者。有人問你：「所以到底是什麼？」\n\n你還不知道。',
      'More notifications come in. More patients are found by looking back, some already dead, some in intensive care waiting for a liver.\n\nThe press arrives and crowds the doorway. Somebody asks what it is.\n\nYou do not know yet.',
      '届出が増え始めます。遡って見つかる患者が増え、すでに亡くなった人もいれば、集中治療室で肝移植を待つ人もいます。\n\n報道陣が到着し、店の前に詰めかけます。結局これは何なのか、と問われます。\n\nまだ分かりません。'),
    [
      pick('honest', 'n.case', T('誠實說明：目前已知什麼、還不知道什麼、民眾現在該怎麼做', 'Say honestly what is known, what is not, and what the public should do now', '正直に説明する。現時点で分かっていること、分かっていないこと、市民が今すべきこと'), { cost: { time: 1 }, add: { rigor: 1, speed: 1 } }),
      pick('silent', 'n.case', T('在查清楚之前不對外說明', 'Say nothing until it is settled', '解明されるまで対外的に説明しない'), { cost: { time: 1 }, add: { speed: -1 } }),
    ], { mood: 'crisis' }),
    'n.case': scene(T(
      '要讓全國的醫師幫你找病人，需要一個病例定義。\n\n太嚴：只抓得到最重的，漏掉輕症。太鬆：全國所有腹瀉都進來，你會淹死。',
      'To have doctors across the country find patients for you, there must be a case definition.\n\nToo tight and only the most severe appear; too loose and every case of diarrhoea in the country arrives and drowns you.',
      '全国の医師に患者を見つけてもらうには、症例定義が必要です。\n\n厳しすぎれば最重症しか拾えず、緩すぎれば国中の下痢がすべて入ってきて、こちらが溺れます。'),
    go('d.case'), { show: ['x.case'] }),
    'd.case': deduce('single', T('在病因未明時，病例定義應該怎麼寫？', 'With the cause unknown, how should the case definition be written?', '原因が不明な段階で、症例定義はどう書くべきでしょうか。'), [
      ['lab', '必須檢出特定毒素', 'Require detection of a specific toxin', '特定の毒素の検出を要件とする'],
      ['expo', '以「時間、地點、暴露」加上臨床條件界定，並分為確定、可能、疑似三級', 'Define by time, place and exposure plus clinical criteria, in confirmed, probable and suspected tiers', '時・場所・曝露に臨床条件を加えて定義し、確定・可能性・疑いの三段階に分ける'],
      ['sym', '只要吃過該餐廳就算', 'Anyone who ate at the restaurant', '当該店で食事した人すべてを含める'],
    ], 'expo', T(
      '病因未明時，病例定義必須靠流行病學三要素（時、地、人／暴露）加上臨床特徵，並分層。確定病例等實驗室證據，可能與疑似病例先納入，等證據出來再回頭分類。\n\n病例定義不是真理，是一把工具。它可以、也應該隨證據修改——但每一次修改都要記錄下來，否則曲線會騙人。',
      'With the cause unknown, a definition must rest on time, place and exposure together with clinical features, in tiers. Confirmed cases await laboratory evidence; probable and suspected are counted now and reclassified later.\n\nA case definition is not a truth but a tool. It may and should be revised as evidence arrives, but every revision must be recorded, or the epidemic curve will lie to you.',
      '原因不明の段階では、定義は時・場所・曝露と臨床像に基づき、段階を設けて書きます。確定例は検査所見を待ち、可能性例・疑い例は先に計上して、のちに分類し直します。\n\n症例定義は真理ではなく道具です。証拠に応じて改めてよく、改めるべきですが、改めるたびに記録しなければ、流行曲線が嘘をつきます。'), 'n.cohort'),
    'n.cohort': scene(T(
      '你需要分母。餐廳的訂位與刷卡紀錄、外送平台的訂單、發票，能還原出那幾天到底有多少人用餐、吃了什麼。\n\n把「吃了某品項的人」與「沒吃的人」的發病比例擺在一起，流行病學才開始說話。',
      'You need a denominator. Bookings, card records, delivery platform orders and receipts can reconstruct who ate there on those days and what they had.\n\nSet the attack rate among those who ate a given item beside the rate among those who did not, and the epidemiology begins to speak.',
      '分母が要ります。予約記録、決済記録、配達プラットフォームの注文、レシートから、その数日間に誰が何を食べたかを再構成できます。\n\nある品目を食べた人と食べなかった人の発病割合を並べたとき、ようやく疫学が語り始めます。'),
    [
      pick('cohort', 'n.lab', T('建立用餐者名冊，逐一聯繫並記錄品項與發病情形', 'Build a roster of diners, contact each, and record items eaten and illness', '喫食者名簿を作り、一人ずつ連絡して品目と発病の有無を記録する'), { cost: { time: 2 }, add: { rigor: 2 } }),
      pick('severe', 'n.lab', T('只追住院的重症病人', 'Follow only the patients admitted to hospital', '入院した重症例のみを追う'), { cost: { time: 1 } }),
    ], { mood: 'tension' }),
    'n.lab': scene(T(
      '實驗室是瓶頸。一般的食因性病原檢驗都是陰性；毒理篩檢的常規項目也沒有命中。\n\n要找一種「不在常規清單上的東西」，必須先有人提出它的名字。有位毒物科醫師在文獻裡翻到國外曾發生過的類似事件，建議檢驗一種罕見的毒素。',
      'The laboratory is the bottleneck. Tests for the usual foodborne pathogens are negative, and the routine toxicology panel finds nothing.\n\nTo find something that is not on the standard list, somebody must first propose its name. A clinical toxicologist, reading of similar events abroad, suggests testing for a rare toxin.',
      '隘路は検査室です。通常の食中毒病原体の検査はいずれも陰性で、定型の毒物スクリーニングにも当たりません。\n\n「標準の一覧にないもの」を見つけるには、まず誰かがその名を挙げねばなりません。中毒を専門とする医師が、海外の類似事例を文献で見つけ、ある稀な毒素の検査を提案します。'),
    [
      pick('send', 'n.confirm', T('送請具備該項檢驗能力的實驗室協助，並同步保全所有剩餘檢體', 'Send to a laboratory able to do that assay, and secure every remaining specimen', '当該検査が可能な検査室へ依頼し、同時に残存するすべての検体を保全する'), { cost: { time: 2 }, add: { rigor: 2 } }),
      pick('wait', 'n.confirm', T('先等常規檢驗結果全部回來', 'Wait for all the routine results first', 'まず定型検査の結果が出そろうのを待つ'), { cost: { time: 3 }, add: { speed: -1 } }),
    ], { mood: 'tension' }),
    'n.confirm': scene(T(
      '結果回來了：在病人的檢體中驗出該毒素，在廚房人員手部的採樣中也驗出。\n\n但食餘與留樣食品的檢驗為陰性。這在調查上很常見，也很難解釋給大眾聽：找不到毒素，不等於毒素沒出現過。',
      'The results come back: the toxin is found in patients\' specimens, and on a swab from the hands of a member of the kitchen staff.\n\nBut the retained and leftover food tests negative. This is common in investigations and hard to explain publicly: not finding a toxin is not the same as its never having been there.',
      '結果が返ってきます。患者の検体から当該毒素が検出され、厨房職員の手指の拭き取り検体からも検出されました。\n\nしかし残った食品と保存食の検査は陰性でした。調査ではよくあることですが、社会に説明するのは難しいことです。検出されないことは、存在しなかったことを意味しません。'),
    go('d.evidence'), { mood: 'tension', show: ['x.curve'] }),
    'd.evidence': deduce('multi', T('在這種證據狀態下，可以成立的結論有哪些？（可複選）', 'On this state of the evidence, what may be concluded? (Select all that apply)', 'この証拠状況で成り立つ結論はどれでしょうか（複数選択）。'), [
      ['link', '流行病學上，發病與在該場所的特定暴露高度相關', 'Epidemiologically, illness is strongly associated with a particular exposure at that premises', '疫学的に、発病は当該施設での特定の曝露と強く関連する'],
      ['agent', '致病物質已被確認為該毒素', 'The agent has been identified as that toxin', '起因物質は当該毒素と同定された'],
      ['path', '完整的汙染途徑仍未釐清，需要進一步調查', 'The full route of contamination remains unclear and needs further work', '汚染の経路全体はなお不明で、さらなる調査が必要である'],
      ['who', '已可認定某一位工作人員的責任', 'Responsibility can be attributed to a particular member of staff', '特定の従業員の責任を認定できる'],
    ], ['link', 'agent', 'path'], T(
      '公共衛生調查回答的是「如何防止再發生」，法律責任的認定屬於司法程序，兩者的證據標準不同。調查人員要抵抗的誘惑是：在資料足夠支持「關聯」時，就宣稱已經知道「誰的錯」。\n\n誠實的結論應該寫明：已確立什麼、仍未釐清什麼。',
      'A public health investigation answers how to prevent recurrence; attributing legal responsibility belongs to the courts, and the standards of proof differ. The temptation to resist is to claim to know whose fault it was when the data support only an association.\n\nAn honest conclusion states what has been established and what has not.',
      '公衆衛生の調査が答えるのは「再発をどう防ぐか」であり、法的責任の認定は司法の手続きに属します。求められる証拠の水準が異なります。調査者が抗すべき誘惑は、データが「関連」しか支えていない段階で「誰の過失か」を知っていると述べることです。\n\n誠実な結論は、何が確立され、何がなお不明かを明記します。'), 'n.after'),
    'n.after': scene(T(
      '事件結束時，累計有數十人受影響，數人死亡。這是國內首次確認的這類毒素中毒事件。\n\n現在要寫調查報告。報告有兩種寫法：一種讓大家安心，一種讓下一次不會重演。',
      'By the end, dozens have been affected and several have died. It is the first confirmed poisoning of this kind in the country.\n\nNow the report must be written. There are two ways to write it: one that reassures, and one that prevents a recurrence.',
      '事件が収束するまでに数十人が影響を受け、数人が亡くなりました。国内で初めて確認されたこの種の中毒事件です。\n\nこれから調査報告を書きます。書き方は二通りあります。安心させる書き方と、次を起こさせない書き方です。'),
    [
      pick('a', 'e.capability', T('開始寫', 'Begin writing', '書き始める'), { requires: [gte('rigor', 4), gte('speed', 2)] }),
      pick('b', 'e.slow', T('開始寫', 'Begin writing', '書き始める'), { requires: [gte('rigor', 4), lt('speed', 2)] }),
      pick('b2', 'e.slow', T('開始寫', 'Begin writing', '書き始める'), { requires: [lt('rigor', 4), gte('speed', 2)] }),
      pick('c', 'e.unknown', T('開始寫', 'Begin writing', '書き始める'), { requires: [lt('rigor', 4), lt('speed', 2)] }),
    ], { mood: 'elegy', show: ['x.timeline'] }),
    'e.capability': ending('e.capability', 'bittersweet', T('清單上多了一行', 'One More Line on the List', '一覧に一行が加わる'), T(
      '報告裡最重要的不是結論，是建議：把這種毒素納入可檢驗項目、建立不明原因重症中毒的通報與會診機制、讓第一線在「說不出名字」的時候也有地方可以問、環境與食餘檢體的保全流程寫進標準作業。\n\n幾年後，另一組類似的病人出現在急診。這一次，從第一通電話到驗出毒素，只花了四天。\n\n沒有人會記得你的名字。那四天就是你留下的東西。',
      'The most important part of the report is not its conclusion but its recommendations: add this toxin to the assays available, create a route for notifying and consulting on severe poisoning of unknown cause, give the front line somewhere to ask when they cannot name what they are seeing, and write specimen retention into standard procedure.\n\nYears later another group of patients appears in an emergency department. This time, from the first telephone call to the identification of the toxin, it takes four days.\n\nNobody will remember your name. Those four days are what you left.',
      '報告で最も重要なのは結論ではなく提言です。この毒素を検査可能な項目に加えること、原因不明の重症中毒についての届出と相談の経路をつくること、名前を言えない段階の第一線に問い合わせ先を用意すること、環境検体と残品の保全を標準手順に書き込むこと。\n\n数年後、よく似た患者の一群が救急に現れます。今度は最初の電話から毒素の同定まで、四日でした。\n\nあなたの名前は誰も覚えていません。その四日間が、あなたの残したものです。'), [fx('labCapacity', 5), fx('detectionDelayDays', -3)]),
    'e.slow': ending('e.slow', 'pyrrhic', T('正確，但是晚了', 'Right, and Late', '正しく、そして遅く'), T(
      '調查做得嚴謹，結論站得住腳。但在確認之前的那幾天裡，餐廳照常營業，新的病人照常上門。\n\n不明原因事件的核心難題是：你必須在資訊不足時做出保護性的決定，並且承擔「也許是虛驚一場」的代價。虛驚的代價，永遠小於遲疑的代價。',
      'The investigation was rigorous and the conclusion sound. But in the days before confirmation the restaurant went on trading, and new patients went on arriving.\n\nThe central difficulty of an unexplained event is that protective decisions must be made on insufficient information, accepting the cost of a possible false alarm. The cost of a false alarm is always smaller than the cost of hesitation.',
      '調査は厳密で、結論も揺るぎません。しかし確認までの数日間、店は通常どおり営業し、新たな患者も現れ続けました。\n\n原因不明の事案の核心にある難しさは、情報が足りない段階で保護的な判断を下し、「空振りだったかもしれない」という代償を引き受けねばならないことです。空振りの代償は、ためらいの代償より常に小さいのです。'), [fx('labCapacity', 3), fx('trust', -2)]),
    'e.unknown': ending('e.unknown', 'grim', T('結案，未明', 'Closed, Unexplained', '終結、原因不明'), T(
      '檢體沒有及時保全，暴露史問得太粗，病例定義改了三次卻沒有記錄。最後報告寫著「疑似食品中毒，致病物質不明」。\n\n家屬到現在還在問為什麼。而你知道，答案曾經就在那幾個被丟掉的檢體裡。\n\n疫調最殘酷的地方是：很多問題只有在最初的四十八小時內才有答案。',
      'The specimens were not secured in time, the exposure histories were taken too roughly, and the case definition was changed three times without record. The report concludes: suspected foodborne illness, agent unknown.\n\nThe families are still asking why. And you know the answer was once inside the specimens that were thrown away.\n\nThe cruelty of field investigation is that many questions can be answered only in the first forty-eight hours.',
      '検体の保全は間に合わず、曝露歴の聴取は粗く、症例定義は記録のないまま三度変わりました。最終報告にはこうあります。食中毒の疑い、起因物質不明。\n\n遺族は今も理由を問い続けています。そしてあなたは知っています。答えはかつて、廃棄されたあの検体の中にあったのです。\n\n疫学調査の残酷さは、多くの問いが最初の四十八時間にしか答えを持たないことです。'), [fx('labCapacity', -3), fx('trust', -4)]),
    'e.timeout': ending('e.timeout', 'grim', T('檢體已經沒有了', 'The Specimens Are Gone', '検体はもうない'), T(
      '每一步都做得很完整，只是順序排在後面的那幾步做到時，廚房已經清消過、食材已經報廢、剩餘的檢體不足以複驗。\n\n食品中毒調查的時間性不在病人身上，在檢體上。問題釐清之前先失去的，往往不是答案，而是取得答案的可能。',
      'Every step was thorough. Only, by the time the later steps were taken, the kitchen had been cleaned and disinfected, the ingredients discarded, and what remained was not enough to test again.\n\nThe urgency in a foodborne investigation is not in the patients but in the specimens. What is lost first is usually not the answer but the possibility of obtaining one.',
      'どの手順も丁寧に踏まれました。ただ、後ろに並んだ手順に取りかかったときには、厨房は清掃・消毒され、食材は廃棄され、残った検体は再検査に足りませんでした。\n\n食中毒調査の時間的な切迫は患者ではなく検体にあります。先に失われるのは、多くの場合、答えではなく、答えを得る可能性のほうです。'), [fx('foodSafety', -2)]),
  },
  exhibits: {
    'x.clinical': table(T('前兩位病人的臨床摘要（示意）', 'Clinical summary of the first two patients (illustrative)', '最初の二名の臨床要約（模式）'),
      [T('項目', 'Item', '項目'), T('病人甲', 'Patient A', '患者甲'), T('病人乙', 'Patient B', '患者乙')], [
        [T('發病距可疑餐次', 'Interval from the suspect meal', '疑わしい食事からの間隔'), T('約 1 天', 'About 1 day', '約1日'), T('約 1 天', 'About 1 day', '約1日')],
        [T('初期症狀', 'Early symptoms', '初期症状'), T('腹痛、嘔吐、倦怠', 'Abdominal pain, vomiting, malaise', '腹痛、嘔吐、倦怠感'), T('噁心、腹痛、冒汗', 'Nausea, abdominal pain, sweating', '悪心、腹痛、発汗')],
        [T('惡化', 'Deterioration', '増悪'), T('意識改變、肝衰竭', 'Altered consciousness, liver failure', '意識変容、肝不全'), T('低血糖、休克', 'Hypoglycaemia, shock', '低血糖、ショック')],
        [T('檢驗', 'Laboratory', '検査'), T('嚴重代謝性酸中毒、肝指數極高', 'Severe metabolic acidosis, transaminases extremely high', '重度の代謝性アシドーシス、肝酵素が極めて高い'), T('乳酸極高、凝血異常', 'Very high lactate, coagulopathy', '著明な乳酸上昇、凝固異常')]],
      T('示意整理，用於呈現「不像一般食品中毒」的型態。', 'An illustrative summary, to show a pattern unlike ordinary food poisoning.', '「通常の食中毒らしくない」型を示すための模式的なまとめ。')),
    'x.case': doc(T('病因未明時的病例定義（工作版）', 'Case definition while the cause is unknown (working version)', '原因不明時の症例定義（作業版）'), T(
      '時間：自某月某日起。\n地點／暴露：於指定場所用餐，或食用其供應之特定品項。\n臨床：急性發作之腸胃道症狀，併有下列之一：代謝性酸中毒、肝功能顯著異常、意識改變、低血糖、休克。\n\n確定病例：符合上述且檢出特定致病物質。\n可能病例：符合臨床與暴露，但實驗室未檢出或檢體不足。\n疑似病例：符合暴露與部分臨床條件，待釐清。\n\n每次修改病例定義，必須註記日期與理由，並在流行曲線上標示，否則前後的病例數無法比較。',
      'Time: from a stated date.\nPlace or exposure: ate at the named premises, or consumed a specified item served there.\nClinical: acute gastrointestinal symptoms with at least one of metabolic acidosis, markedly deranged liver function, altered consciousness, hypoglycaemia or shock.\n\nConfirmed: the above with the agent detected.\nProbable: clinical and exposure criteria met, but no detection or insufficient specimen.\nSuspected: exposure and some clinical criteria, pending clarification.\n\nEvery revision of the definition must be dated, reasoned and marked on the epidemic curve, or counts before and after cannot be compared.',
      '時：某月某日以降。\n場所・曝露：当該施設での飲食、または提供された特定品目の喫食。\n臨床：急性発症の消化器症状に加え、代謝性アシドーシス、著明な肝機能異常、意識変容、低血糖、ショックのいずれかを伴う。\n\n確定例：上記を満たし、起因物質が検出されたもの。\n可能性例：臨床と曝露の条件を満たすが、検出されない、または検体が不十分なもの。\n疑い例：曝露と一部の臨床条件を満たし、精査中のもの。\n\n症例定義を改めるたび、日付と理由を記し、流行曲線上にも示さねばなりません。さもないと前後の患者数を比較できません。')),
    'x.curve': epi(T('發病日分布（示意）', 'Cases by date of onset (illustrative)', '発病日別の分布（模式）'), 'day', '2024-03-19', [
      1, 2, 4, 6, 5, 7, 4, 3, 2, 1, 1, 0, 0, 0], [
      [0, T('最早發病日', 'Earliest onset', '最も早い発病日')], [6, T('場所停止供餐', 'Service at the premises stops', '施設での提供が停止')], [10, T('最後發病日', 'Last onset', '最後の発病日')]]),
    'x.timeline': timeline(T('調查歷程（示意）', 'Course of the investigation (illustrative)', '調査の経過（模式）'), [
      [T('第 0 天', 'Day 0', '0日目'), T('兩家醫院分別通報重症個案', 'Two hospitals notify severe cases separately', '二つの病院から別々に重症例の届出')],
      [T('第 1 天', 'Day 1', '1日目'), T('發現共同暴露：同一場所、同一週', 'A common exposure emerges: the same premises, the same week', '共通の曝露が判明。同じ施設、同じ週')],
      [T('第 1–2 天', 'Days 1–2', '1〜2日目'), T('現場稽查、採樣、停止供餐、通報定義擬定', 'Inspection, sampling, suspension of service, a case definition drafted', '現地査察、採取、提供の停止、症例定義の作成')],
      [T('第 3–6 天', 'Days 3–6', '3〜6日目'), T('常規檢驗陰性；回溯找出更多病例', 'Routine tests negative; more cases found by looking back', '定型検査は陰性。遡り調査で患者を追加把握')],
      [T('第 7 天之後', 'After day 7', '7日目以降'), T('依毒物科建議送驗特殊項目，於病人檢體與手部採樣檢出', 'On a toxicologist\'s advice a special assay is requested; the agent is found in patients and on a hand swab', '中毒専門医の助言により特殊検査を依頼し、患者検体と手指の検体から検出')],
      [T('其後', 'Afterwards', 'その後'), T('檢驗項目納入常規能量、通報與會診機制建立', 'The assay is added to routine capability; notification and consultation routes are established', '当該検査を常備化し、届出・相談の経路を整備')]]),
  },
  debrief: {
    history: T(
      '2024 年台灣發生一起與特定餐飲場所相關的食品中毒事件，病人出現急性腸胃道症狀後迅速惡化，表現為代謝性酸中毒、肝衰竭與多重器官衰竭，部分病例死亡。公開資訊顯示至少 33 人受影響、6 人死亡，並確認致病物質為邦克列酸（Bongkrekic acid），為國內首次確認的該類毒素中毒事件。調查過程中，留樣與食餘食品檢驗未檢出毒素，而在病人檢體與廚師手部採樣中檢出，顯示「未檢出」不等於「未曾存在」。本案促成相關檢驗能量建置與不明原因重症中毒的通報與會診機制討論；司法程序另行進行，與公共衛生調查的證據標準不同。',
      'In 2024 Taiwan experienced a foodborne poisoning linked to a particular restaurant, in which patients deteriorated rapidly after acute gastrointestinal symptoms, with metabolic acidosis, liver failure and multi-organ failure, and some died. Published information records at least 33 people affected and 6 deaths, with bongkrekic acid identified as the agent: the first confirmed poisoning of this kind in the country. Retained and leftover food tested negative while the toxin was detected in patients\' specimens and on a swab from a chef\'s hands, showing that non-detection is not absence. The episode prompted the building of laboratory capability and discussion of routes for notifying and consulting on severe poisoning of unknown cause. Criminal proceedings followed separately, under a different standard of proof.',
      '2024年、台湾で特定の飲食店に関連する食中毒事件が発生しました。患者は急性の消化器症状の後に急速に悪化し、代謝性アシドーシス、肝不全、多臓器不全を呈し、死亡例も出ました。公表情報では少なくとも33人が影響を受け、6人が死亡し、起因物質はボンクレキン酸（邦克列酸）と確認されました。国内で初めて確認されたこの種の中毒事件です。保存食と残品の検査では検出されず、患者検体と調理担当者の手指の検体から検出されました。「検出されない」ことは「存在しなかった」ことではないと示す例です。本件を機に検査体制の整備と、原因不明の重症中毒に関する届出・相談経路の議論が進みました。刑事手続は別に進行し、公衆衛生調査とは証拠の水準が異なります。'),
    lessons: [
      T('不明原因事件中，最早的四十八小時決定了日後能回答哪些問題：檢體保全與詳細暴露史最優先。', 'In an unexplained event the first forty-eight hours decide which questions can ever be answered. Secure specimens and take detailed exposure histories first.', '原因不明の事案では、最初の四十八時間が「のちに何を答えられるか」を決めます。検体の保全と詳細な曝露歴の聴取が最優先です。'),
      T('「未檢出」不等於「不存在」；調查結論要誠實區分已確立與未釐清的部分。', 'Not detected is not the same as not present. Conclusions must separate what is established from what is not.', '「検出されない」は「存在しない」ではありません。結論では確立した事項と未解明の事項を明確に分けるべきです。'),
      T('公共衛生調查的目的是防止再發生，責任認定屬於司法程序，兩者證據標準不同。', 'A public health investigation exists to prevent recurrence; attributing blame belongs to the courts, under a different standard of proof.', '公衆衛生調査の目的は再発防止であり、責任の認定は司法の領分です。証拠の水準が異なります。'),
    ],
    sources: ['衛生福利部與地方衛生主管機關 2024 年相關新聞稿與調查說明', 'First documented outbreak of Bongkrekic acid food poisoning in Taiwan, March–April 2024. J Infect Public Health, 2026', 'WHO. Foodborne disease outbreaks: guidelines for investigation and control', 'CDC (US). Principles of epidemiology in public health practice: outbreak investigation steps', '臨床毒物學教科書關於粒線體毒性物質中毒之臨床表現'],
    dramatized: T(
      '本案為依公開報導改寫的教學化重建：餐廳、病人、家屬、對話、時間軸、流行曲線與臨床摘要均為創作或示意，不對應特定個人或店家，案件中個人一律以角色稱呼。涉及司法程序的責任認定不在本案討論範圍。文中刻意不描述毒素的產生條件或任何可能被誤用的技術細節。累計人數與死亡數依公開資訊，最終統計可能因調查進展而調整。',
      'This case is a teaching reconstruction based on published reports: the restaurant, patients, relatives, dialogue, timeline, epidemic curve and clinical summary are invented or illustrative and correspond to no particular person or business; individuals appear only by role. Questions of legal responsibility, which belong to the courts, are outside its scope. The text deliberately omits the conditions under which the toxin forms and any technical detail that could be misused. Totals follow published information and may be revised as investigations conclude.',
      '本編は公表報道に基づく教育用の再構成です。店舗、患者、家族、会話、時系列、流行曲線、臨床要約は創作または模式であり、特定の個人・事業者に対応しません。登場する人物は役割で示しています。法的責任の認定は司法の領分であり、本編の範囲外です。毒素の生成条件や悪用されうる技術的な詳細は意図的に記していません。人数は公表情報によるもので、調査の進展により変わりうるものです。'),
  },
};
