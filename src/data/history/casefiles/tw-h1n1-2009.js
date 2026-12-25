// Taiwan, 2009-2010: a pandemic that was milder than feared, and a vaccine campaign that lost the room.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, doc, table, epi, timeline } from '../dsl.js';

export default {
  id: 'cf.tw-h1n1-2009', kind: 'historical', structure: 'gate',
  era: { year: 2009, place: T('臺灣', 'Taiwan', '台湾'), lat: 23.7, lon: 120.9 },
  title: T('比病毒更難的事', 'Harder Than the Virus', 'ウイルスより難しいもの'),
  subtitle: T('2009 年新型流感 A(H1N1) 與疫苗信任', 'Pandemic influenza A(H1N1) 2009 and trust in a vaccine', '2009年 新型インフルエンザA(H1N1)とワクチンへの信頼'),
  teaser: T(
    '疫苗如期到貨，接種站如期開張。然後電視播出一位孩子的照片，隔天的預約取消了一半。',
    'The vaccine arrives on time and the clinics open on time. Then a child\'s photograph appears on television, and half the next day\'s appointments are cancelled.',
    'ワクチンは予定どおり届き、接種会場も予定どおり開きました。そこへ一人の子どもの写真がテレビに映り、翌日の予約は半分が取り消されます。'),
  pov: T('中央流行疫情指揮中心的技術幕僚', 'A technical adviser at the central epidemic command centre', '中央流行疫情指揮センターの技術スタッフ'),
  difficulty: 4, minutes: 13, tags: ['influenza', 'pandemic', 'vaccine', 'risk-communication', 'taiwan', 'border'],
  vars: { trust: 0, prep: 0 },
  start: 'n.border',
  nodes: {
    'n.border': scene(T(
      '2009 年四月底，墨西哥與美國出現新型 A(H1N1) 流感。臺灣的機場架起紅外線測溫、發放健康聲明卡，班機上有人被攔下來。\n\n你知道一件事：邊境攔檢攔不住流感。它能爭取的是幾天到幾週，用來準備醫療體系與疫苗。問題是，爭取到的時間，我們拿來做什麼？',
      'Late April 2009: a new influenza A(H1N1) appears in Mexico and the United States. Thermal cameras go up at Taiwan\'s airports, health declaration cards are handed out, and some passengers are stopped.\n\nYou know one thing. Border screening does not stop influenza. It buys days or weeks in which to prepare the health system and the vaccine. The question is what the bought time is spent on.',
      '2009年4月末、メキシコと米国で新型インフルエンザA(H1N1)が現れます。台湾の空港にはサーモグラフィーが置かれ、健康状態申告書が配られ、機内で止められる旅客も出ました。\n\nあなたには分かっています。水際対策でインフルエンザは止まりません。稼げるのは数日から数週間であり、その間に医療体制とワクチンを整えるのです。問題は、稼いだ時間で何をするかです。'),
    [
      pick('capacity', 'n.first', T('把重點放在醫療量能、抗病毒藥物配置與社區防護指引', 'Put the effort into hospital capacity, antiviral distribution and community guidance', '医療の受け入れ能力、抗ウイルス薬の配置、地域向け指針に力を注ぐ'), { add: { prep: 2 } }),
      pick('border', 'n.first', T('把重點放在更嚴格的邊境攔檢', 'Put the effort into stricter border screening', 'より厳格な水際対策に力を注ぐ')),
    ], { mood: 'tension', show: ['x.border'] }),
    'n.first': scene(T(
      '五月，首例境外移入確診。接著是第一起校園群聚：一間學校的班級裡接連幾個孩子發燒。\n\n要不要停課？要停幾天？以班級還是全校為單位？',
      'May: the first imported case is confirmed. Then the first school cluster, with several children in one class febrile in quick succession.\n\nTo close or not? For how long? By class or by school?',
      '五月、最初の輸入例が確定します。続いて学校での集団発生。あるクラスで子どもたちが次々に発熱しました。\n\n休業するかどうか。何日間か。学級単位か、学校全体か。'),
    go('d.close'), { mood: 'tension' }),
    'd.close': deduce('single', T('哪一種停課規則最合理？', 'Which closure rule is most reasonable?', 'どの休業の基準が最も妥当でしょうか。'), [
      ['whole', '一有病例就全校停課兩週', 'Close the whole school for two weeks at the first case', '一例出たら全校を二週間休業'],
      ['class', '以班級為單位、設定明確門檻與天數，並持續監測', 'Close by class, on a stated threshold for a stated number of days, with continued monitoring', '学級単位で、明確な基準と日数を定め、監視を続ける'],
      ['none', '完全不停課，交由家長判斷', 'Do not close at all and leave it to parents', '休業はせず、保護者の判断に委ねる'],
    ], 'class', T(
      '當年臺灣採用的是班級層級的停課規則（俗稱 325：同一班級在三日內有兩位以上確診即停課五日）。規則要簡單到學校自己就能判斷，而且要寫明何時解除。模糊的指引會讓每間學校自己發明一套。',
      'Taiwan used a class-level rule, known as 325: if two or more confirmed cases occurred in one class within three days, that class closed for five days. A rule must be simple enough for a school to apply itself and must say when it ends. A vague instruction leaves every school to invent its own.',
      '当時の台湾は学級単位の基準（通称325。同一学級で3日以内に2人以上の確定例が出れば5日間休業）を用いました。基準は学校が自ら判断できるほど単純で、いつ解除するかも明記されていなければなりません。曖昧な指針は、学校ごとに別々の運用を生みます。'), 'n.wave'),
    'n.wave': scene(T(
      '夏末秋初，流行真正展開。大多數人症狀輕微，但重症病例開始累積：年輕的孕婦、肥胖者、慢性病患者，以及少數原本健康的年輕人。\n\n這場大流行的年齡分布和季節流感不同：老年人反而較少，可能與過去曾暴露於類似病毒有關。',
      'By late summer the epidemic is truly under way. Most people are mildly ill, but severe cases accumulate: young pregnant women, people with obesity, people with chronic disease, and a few previously healthy young adults.\n\nThe age pattern differs from seasonal influenza. Older people are relatively spared, probably through exposure to related viruses long ago.',
      '夏の終わりから、流行が本格化します。多くは軽症ですが、重症例が積み上がっていきます。若い妊婦、肥満のある人、基礎疾患のある人、そして元来健康だった若年成人も少数ながら。\n\n年齢分布は季節性インフルエンザと異なり、高齢者は比較的少なくなっています。過去に類似のウイルスへ曝露した影響と考えられます。'),
    go('d.age'), { show: ['x.age'] }),
    'd.age': deduce('multi', T('依這個年齡分布，疫苗應該優先給誰？（可複選）', 'Given this age pattern, who should be vaccinated first? (Select all that apply)', 'この年齢分布を踏まえ、ワクチンは誰に優先すべきでしょうか（複数選択）。'), [
      ['preg', '孕婦', 'Pregnant women', '妊婦'],
      ['child', '學齡前與學齡兒童', 'Preschool and school-age children', '就学前および学齢の子ども'],
      ['chronic', '慢性病患者與醫療照護人員', 'People with chronic disease and health care workers', '基礎疾患のある人と医療従事者'],
      ['old', '只給八十歲以上長者', 'Only those over eighty', '八十歳以上の高齢者のみ'],
    ], ['preg', 'child', 'chronic'], T(
      '優先順序要同時考慮「誰重症風險高」與「誰傳播得多」。兒童是流感的主要傳播者，孕婦與慢性病患者是重症高風險。這和季節流感以長者為核心的策略並不相同。',
      'Priorities must weigh who is at risk of severe disease and who does most of the transmitting. Children drive influenza transmission; pregnant women and people with chronic disease are at highest risk of severe illness. That is not the same as the seasonal strategy centred on the elderly.',
      '優先順位は「重症化リスクの高い人」と「伝播に寄与する人」の両方を考える必要があります。インフルエンザの伝播を担うのは子どもで、妊婦と基礎疾患のある人は重症化リスクが高い。高齢者を軸にする季節性の戦略とは異なります。'), 'n.vaccine'),
    'n.vaccine': scene(T(
      '十一月一日，全國大規模接種開始。使用的疫苗包括國內藥廠生產的不含佐劑不活化疫苗，以及進口的含 MF59 佐劑疫苗。\n\n這是臺灣第一次在幾個月內替數百萬人接種一種新疫苗。你手上有兩份文件：接種計畫，以及不良事件通報作業要點。',
      'The nationwide campaign begins on 1 November, using an unadjuvanted inactivated vaccine made domestically and an imported MF59-adjuvanted vaccine.\n\nThis is the first time Taiwan has vaccinated millions of people with a new vaccine in a matter of months. Two documents are on your desk: the campaign plan, and the procedure for reporting adverse events.',
      '11月1日、全国規模の接種が始まります。使われるのは国内メーカー製のアジュバントなし不活化ワクチンと、輸入のMF59アジュバント添加ワクチンです。\n\n数か月で数百万人に新しいワクチンを接種するのは、台湾では初めてのことでした。手元の書類は二つ。接種計画と、有害事象報告の実施要領です。'),
    [
      pick('system', 'n.event', T('先把不良事件監測、調查與回應流程建好，並預告「我們會看到巧合事件」', 'Set up surveillance, investigation and response for adverse events first, and say in advance that coincidental events will be seen', '有害事象の監視・調査・対応の流れを先に整え、「偶然の事象は必ず起きる」と事前に説明する'), { add: { prep: 2, trust: 2 } }),
      pick('speed', 'n.event', T('先衝接種率，監測邊做邊補', 'Push coverage first and build the monitoring as you go', 'まず接種率を上げ、監視は進めながら整える')),
    ], { mood: 'tension' }),
    'n.event': scene(T(
      '十二月初，一名高中生在接種後死亡。電視整天播放他的照片與家屬的哭聲。\n\n調查需要時間：病理、病史、時序、同批疫苗的其他接種者。你知道大規模接種後必然會出現在時間上相鄰、但與疫苗無因果關係的事件；但「背景發生率」這五個字，不會讓任何父母安心。',
      'Early December: a high school student dies after vaccination. His photograph and his family\'s grief are on television all day.\n\nThe inquiry needs time: pathology, history, sequence, the others who received the same batch. You know that in any mass campaign events will occur close in time to vaccination without being caused by it. But the phrase "background rate" will comfort no parent.',
      '十二月初め、高校生が接種後に死亡しました。写真と家族の嘆きが一日中テレビに流れます。\n\n調査には時間が要ります。病理、既往歴、時間的経過、同一ロットを接種した人たち。大規模接種では、接種と時間的に近接しながら因果関係のない事象が必ず起きます。しかし「背景発生率」という言葉で安心する親はいません。'),
    [
      pick('open', 'n.respond', T('立即公開：說明調查步驟、何時會有結果、同時公布每日通報數與分母', 'Be open at once: explain the steps, when results will come, and publish the daily reports alongside the denominator', '直ちに公表する。調査の手順、結果が出る時期を示し、日々の報告件数を分母とともに公表する'), { add: { trust: 2 } }),
      pick('wait', 'n.respond', T('等調查完成再對外說明', 'Say nothing until the inquiry is finished', '調査が終わるまで説明を控える'), { add: { trust: -2 } }),
    ], { mood: 'crisis', show: ['x.aefi'] }),
    'n.respond': scene(T(
      '接種率下滑。有縣市首長宣布暫停某一批疫苗，有醫師公開表示不建議施打，有家長在接種站門口轉身離開。\n\n一位記者問你：「你自己的孩子打了嗎？」',
      'Coverage falls. A county head suspends one batch, a physician says publicly that he does not recommend it, and parents turn away at the clinic door.\n\nA reporter asks you: "Have your own children had it?"',
      '接種率が落ちていきます。ある県の首長は特定ロットの使用停止を宣言し、公に接種を勧めないと述べる医師が現れ、会場の前で引き返す保護者もいます。\n\n記者に問われます。「ご自身のお子さんは接種されましたか」'),
    [
      pick('honest', 'n.tamiflu', T('誠實回答，並說明你是依據什麼做這個決定', 'Answer honestly, and explain what you based the decision on', '正直に答え、何を根拠に判断したかを説明する'), { add: { trust: 2 } }),
      pick('dodge', 'n.tamiflu', T('回答這是個人隱私', 'Say that is a private matter', '個人的なことだと答える'), { add: { trust: -1 } }),
    ], { mood: 'tension' }),
    'n.tamiflu': scene(T(
      '另一條戰線在藥局與急診：抗病毒藥物。要不要讓所有流感樣症狀的人都拿到？\n\n給太寬，庫存會在高峰前耗盡，也會催生抗藥性；給太窄，高風險族群會錯過黃金四十八小時。',
      'Another front runs through the pharmacies and emergency departments: antivirals. Should everyone with influenza-like illness receive them?\n\nToo wide and the stockpile is gone before the peak, with resistance to follow; too narrow and the high-risk groups miss the first forty-eight hours.',
      'もう一つの前線は薬局と救急にあります。抗ウイルス薬です。インフルエンザ様症状のある人すべてに渡すべきでしょうか。\n\n広げすぎれば在庫はピーク前に尽き、耐性も生じます。狭めすぎれば、高リスク群が最初の四十八時間を逃します。'),
    [
      pick('risk', 'n.season', T('以風險為準：高風險族群與重症傾向者優先，並公告明確條件', 'Go by risk: high-risk groups and those with signs of severity first, with the criteria published', 'リスクに基づく。高リスク群と重症化の兆しがある人を優先し、条件を明示する'), { add: { prep: 1 } }),
      pick('wide', 'n.season', T('放寬到所有流感樣症狀者', 'Open it to everyone with influenza-like illness', 'インフルエンザ様症状のある人すべてに広げる')),
    ], { mood: 'tension' }),
    'n.season': scene(T(
      '流行在冬末退去。回頭看，這場大流行的嚴重度低於最初的預期，但它奪走的多半是年輕的生命——以「損失的生命年」來看，它並不溫和。\n\n檢討會上有人說：「結果沒那麼嚴重，是不是我們反應過度了？」',
      'The epidemic recedes at the end of winter. In retrospect it was less severe than first feared, yet those it killed were mostly young. Measured in years of life lost, it was not mild.\n\nAt the review somebody says: it turned out not to be so bad. Did we overreact?',
      '流行は冬の終わりに退きます。振り返れば当初の懸念ほど重くはありませんでしたが、亡くなったのは多くが若い人でした。失われた生存年数で測れば、決して軽い流行ではありません。\n\n検証会で誰かが言います。結果はそれほどでもなかった。過剰反応だったのでは、と。'),
    go('d.hindsight'), { mood: 'elegy', show: ['x.curve'] }),
    'd.hindsight': deduce('single', T('怎麼回答「是不是反應過度」最誠實？', 'What is the most honest answer to "did we overreact"?', '「過剰反応だったのでは」に対し、最も誠実な答えはどれでしょうか。'), [
      ['yes', '是，早知道就不要做', 'Yes; had we known, we would not have bothered', 'そのとおり。分かっていれば何もしなかった'],
      ['proc', '決策應以當時可得的資訊與不確定性來評價，並檢討哪些措施事後證明效益不足', 'Decisions should be judged on the information and uncertainty available at the time, while reviewing which measures proved to have little benefit', '判断は当時得られた情報と不確実性に照らして評価し、そのうえで効果の乏しかった措置を検証すべきである'],
      ['no', '不是，任何措施都不必檢討', 'No, and no measure needs reviewing', '違う。どの措置も検証の必要はない'],
    ], 'proc', T(
      '事後之明不是評分標準，但也不是免死金牌。好的檢討會同時回答兩件事：當時的決策程序是否合理？哪些措施後來的證據顯示效益有限（例如大規模邊境測溫），應該在下一次調整？',
      'Hindsight is neither the standard nor an excuse. A good review answers two questions. Was the process reasonable at the time? And which measures did the later evidence show to be of little benefit, such as mass thermal screening at borders, so that they can be changed next time?',
      '後知恵は評価基準でもなければ、免罪符でもありません。優れた検証は二つに答えます。当時の判断過程は妥当だったか。そして、後の証拠から効果が乏しいと分かった措置（たとえば大規模な水際の検温）はどれで、次はどう変えるか。'), 'n.after'),
    'n.after': scene(T(
      '最後一件事：怎麼把這一年寫下來，留給下一次。',
      'One thing remains: how to write this year down for the next time.',
      '最後に一つ。この一年を、次のためにどう書き残すか。'),
    [
      pick('a', 'e.trusted', T('動筆', 'Begin writing', '書き始める'), { requires: [gte('trust', 4), gte('prep', 2)] }),
      pick('b', 'e.technical', T('動筆', 'Begin writing', '書き始める'), { requires: [lt('trust', 4), gte('prep', 2)] }),
      pick('b2', 'e.technical', T('動筆', 'Begin writing', '書き始める'), { requires: [gte('trust', 4), lt('prep', 2)] }),
      pick('c', 'e.lost', T('動筆', 'Begin writing', '書き始める'), { requires: [lt('trust', 4), lt('prep', 2)] }),
    ], { mood: 'elegy', show: ['x.after'] }),
    'e.trusted': ending('e.trusted', 'bittersweet', T('下一次的本錢', 'Capital for Next Time', '次のための蓄え'), T(
      '你寫的不是成績單，是說明書：疫苗不良事件監測要在開打前就上線、分母與分子要同時公布、調查結果不論好壞都要說、首長不應在沒有證據時宣布停用某一批疫苗。\n\n十年後，當另一場大流行需要幾千萬劑疫苗時，有人把這份文件從檔案櫃裡拿出來。信任不是一次活動的成果，是一份存款。',
      'What you write is not a report card but a manual: vaccine safety surveillance must be running before the first dose, numerator and denominator must be published together, findings must be announced whether they are convenient or not, and no official should suspend a batch without evidence.\n\nTen years later, when another pandemic needs tens of millions of doses, somebody takes the document out of the cabinet. Trust is not the product of one campaign. It is a deposit.',
      'あなたが書いたのは成績表ではなく、手引きです。ワクチンの安全性監視は初回接種の前から動かすこと。分子と分母は同時に公表すること。結果は都合の良し悪しにかかわらず示すこと。証拠なしに特定ロットの使用を止めると宣言しないこと。\n\n十年後、別のパンデミックが数千万回分のワクチンを必要としたとき、誰かがこの文書を書庫から取り出します。信頼は一度の事業の成果ではなく、預金なのです。'), [fx('vaccineConfidence', 5), fx('trust', 4)]),
    'e.technical': ending('e.technical', 'pyrrhic', T('技術上成功', 'A Technical Success', '技術的には成功'), T(
      '疫苗如期到位，重症照護做得不錯，死亡人數低於許多國家。可是檢討報告裡最大的一段空白是：為什麼那麼多人不來打？\n\n沒有人回答這個問題，於是下一次又會重來一遍。',
      'The vaccine arrived on time, critical care did well, and deaths were fewer than in many countries. Yet the largest blank in the review is this: why did so many people not come?\n\nNobody answers it, so next time it will all happen again.',
      'ワクチンは予定どおり届き、重症管理もよく機能し、死者は多くの国より少なく済みました。それでも検証報告で最も大きな空白はここです。なぜこれほど多くの人が接種に来なかったのか。\n\n誰も答えないまま終わり、次も同じことが繰り返されます。'), [fx('vaccineConfidence', -1), fx('prep', 3)]),
    'e.lost': ending('e.lost', 'grim', T('留下來的疑慮', 'What Was Left Behind', '残った疑い'), T(
      '這一年留下的不只是庫存過期的疫苗，還有一句在往後十年不斷被引用的話：「上次那個疫苗，你們也說很安全。」\n\n疫苗猶豫不是由謠言發明的，它是由沒有被好好回答的問題餵養的。',
      'What the year leaves behind is not only expired stock but a sentence that will be quoted for a decade: last time you told us that vaccine was safe too.\n\nVaccine hesitancy is not invented by rumour. It is fed by questions that were never properly answered.',
      'この一年が残したのは、期限切れの在庫だけではありません。その後十年にわたり引用される一言も残りました。「前のワクチンも、安全だと言っていましたよね」\n\nワクチンへのためらいは、噂が生み出すのではありません。きちんと答えられなかった問いが育てるのです。'), [fx('vaccineConfidence', -5), fx('infodemic', 4)]),
  },
  exhibits: {
    'x.border': doc(T('邊境措施能做什麼、不能做什麼', 'What border measures can and cannot do', '水際対策にできること・できないこと'), T(
      '能：攔下少數有症狀的旅客、建立旅客資料、爭取數天至數週的時間、向社會傳達「這件事是認真的」。\n不能：阻止一種潛伏期短、具發病前傳染力、且症狀與一般感冒重疊的呼吸道病毒進入社會。\n\n關鍵問題不是「要不要做」，而是「做到什麼程度就該把人力轉往國內整備」。',
      'Can: stop a few symptomatic travellers, build passenger records, buy days or weeks, and signal to society that this is serious.\nCannot: keep out a respiratory virus with a short incubation, transmission before symptoms, and a picture that overlaps with a common cold.\n\nThe question is not whether to do it, but at what point the people doing it are better used preparing the health system.',
      'できること：有症状の旅客を一部止める、旅客情報を整える、数日から数週間を稼ぐ、社会に本気度を伝える。\nできないこと：潜伏期が短く、発症前から感染性があり、症状が普通の風邪と重なる呼吸器ウイルスの侵入を防ぐこと。\n\n問うべきは「実施の是非」ではなく、「どの時点で人員を国内の体制整備へ回すか」です。')),
    'x.age': table(T('重症與死亡的年齡分布（示意）', 'Age distribution of severe cases and deaths (illustrative)', '重症・死亡の年齢分布（模式）'),
      [T('年齡', 'Age group', '年齢層'), T('重症病例', 'Severe cases', '重症例'), T('季節流感的典型分布', 'Typical pattern in seasonal influenza', '季節性インフルエンザの典型')], [
        [T('0–18 歲', '0–18', '0〜18歳'), T('偏高', 'Higher', '高い'), T('中等', 'Moderate', '中程度')],
        [T('19–49 歲', '19–49', '19〜49歳'), T('偏高', 'Higher', '高い'), T('低', 'Low', '低い')],
        [T('50–64 歲', '50–64', '50〜64歳'), T('中等', 'Moderate', '中程度'), T('中等', 'Moderate', '中程度')],
        [T('65 歲以上', '65 and over', '65歳以上'), T('相對較低', 'Relatively lower', '相対的に低い'), T('最高', 'Highest', '最も高い')]],
      T('方向性示意，用於說明與季節流感的差異。', 'Illustrative; shown to contrast with seasonal influenza.', '季節性との違いを示すための模式的な表示。')),
    'x.aefi': doc(T('不良事件通報：如何讀這些數字', 'Reading adverse event reports', '有害事象報告の読み方'), T(
      '通報是「時間上的相鄰」，不是「因果關係」。\n要判斷因果，需要：背景發生率（同年齡層在沒有接種的情況下，每週本來會發生多少類似事件）、同批疫苗其他接種者的狀況、病理與臨床資料、時序合理性。\n\n大規模接種下，純屬巧合的嚴重事件必然會發生。這件事應該在第一劑之前就告訴社會，而不是在第一則新聞之後。',
      'A report records closeness in time, not causation.\nTo judge cause you need the background rate (how many such events occur each week in this age group without any vaccine), the other recipients of the same batch, pathology and clinical data, and whether the timing makes sense.\n\nIn any mass campaign, serious events that are pure coincidence will occur. Society should be told this before the first dose, not after the first headline.',
      '報告が示すのは時間的な近接であって、因果関係ではありません。\n因果を判断するには、背景発生率（同じ年齢層で接種がなくても毎週どれだけ起きるか）、同一ロットの他の接種者の状況、病理・臨床データ、時間的整合性が必要です。\n\n大規模接種では、純粋な偶然による重篤事象が必ず起きます。これは最初の一報の後ではなく、最初の一回目接種の前に社会へ伝えるべきことです。')),
    'x.curve': epi(T('每週流感樣疾病就診與重症（示意）', 'Weekly influenza-like illness and severe cases (illustrative)', '週別のインフルエンザ様疾患と重症例（模式）'), 'week', '2009-08-30', [
      20, 35, 60, 110, 190, 320, 480, 620, 700, 640, 520, 380, 260, 170, 110, 70, 45, 30], [
      [9, T('疫苗接種開始', 'Vaccination begins', '接種の開始')], [14, T('疫苗不良事件新聞', 'Adverse event in the news', '有害事象の報道')]]),
    'x.after': timeline(T('這一年之後', 'After this year', 'この年ののち'), [
      [T('2010 年', '2010', '2010年'), T('疫苗安全監測與補償機制檢討', 'Review of vaccine safety monitoring and compensation', 'ワクチン安全性監視と補償の仕組みを検証')],
      [T('其後', 'Afterwards', 'その後'), T('流感疫苗公費對象逐步擴大，校園接種常態化', 'Publicly funded influenza vaccination widened; school-based vaccination becomes routine', '公費接種の対象を拡大し、学校での接種が定着')],
      [T('2019–2020 年', '2019–2020', '2019〜2020年'), T('大流行整備經驗成為新型冠狀病毒初期應變的基礎之一', 'Pandemic preparedness experience underpins part of the early COVID-19 response', 'パンデミック対応の経験がCOVID-19初動の基盤の一つとなる')]]),
  },
  debrief: {
    history: T(
      '2009 年新型流感 A(H1N1) 大流行期間，臺灣採取邊境檢疫、抗病毒藥物儲備與配送、班級為單位的停課規則（俗稱 325）、以及自 2009 年 11 月 1 日起的大規模疫苗接種（國產不含佐劑不活化疫苗與進口 MF59 佐劑疫苗）。截至 2010 年 8 月底，通報實驗室確診的新型流感重症病例 983 例，其中 50 例死亡；2009–10 流感季以新型 A(H1N1) 為主要流行株，造成 44 例死亡（統計口徑不同）。接種期間曾因個別不良事件報導引發疫苗信心波動；一項研究估計全國接種率約 24%。',
      'During the 2009 influenza A(H1N1) pandemic Taiwan used border quarantine measures, antiviral stockpiling and distribution, a class-level school closure rule known as 325, and a mass vaccination campaign from 1 November 2009 with a domestically produced unadjuvanted inactivated vaccine and an imported MF59-adjuvanted vaccine. By the end of August 2010, 983 laboratory-confirmed severe cases had been reported, of whom 50 died; for the 2009–10 season, with pandemic A(H1N1) predominant, 44 deaths were recorded on another basis. Reports of individual adverse events shook confidence during the campaign; one study put national uptake at about 24%.',
      '2009年の新型インフルエンザA(H1N1)パンデミックにおいて、台湾は水際対策、抗ウイルス薬の備蓄と配分、学級単位の休業基準（通称325）、そして2009年11月1日からの大規模接種（国産のアジュバントなし不活化ワクチンと輸入のMF59アジュバント添加ワクチン）を実施しました。2010年8月末までに検査確定の重症例983例が報告され、うち50例が死亡。2009〜10シーズンでは新型A(H1N1)が主流行株となり、別の集計で44人の死亡が記録されています。接種期間中、個別の有害事象の報道によりワクチンへの信頼が揺らぎました。ある研究は全国の接種率を約24%としています。'),
    lessons: [
      T('邊境措施買到的是時間；時間要花在醫療量能與疫苗，否則就白買了。', 'Border measures buy time. Unless the time is spent on capacity and vaccine, it is wasted.', '水際対策が買うのは時間です。その時間を医療体制とワクチンに使わなければ、買った意味がありません。'),
      T('疫苗安全監測必須在第一劑之前就存在，並且同時公布分子與分母。', 'Vaccine safety surveillance must exist before the first dose, and must publish numerator and denominator together.', 'ワクチンの安全性監視は最初の一回目の前から存在し、分子と分母を同時に公表せねばなりません。'),
      T('大流行的嚴重度事後看來較輕，不代表當時的準備是錯的；但確實該檢討哪些措施效益有限。', 'A pandemic that proves milder does not make the preparation wrong, though it does require an honest review of which measures achieved little.', '結果的に軽い流行だったからといって、当時の備えが誤りだったことにはなりません。ただし、効果の乏しかった措置の率直な検証は必要です。'),
    ],
    sources: ['衛生福利部疾病管制署：2009 年 H1N1 新型流感防治檢討報告與疫情統計', 'Hsueh PR et al. Pandemic (H1N1) 2009 vaccination and class suspensions after outbreaks, Taipei City, Taiwan. Emerg Infect Dis , 2010', 'WHO. Pandemic (H1N1) 2009 — update reports', 'Simonsen L et al. PLoS Med , 2013 (global mortality estimates)'],
    dramatized: T(
      '玩家角色與所有對話為創作；班級停課規則實際上自 2009 年 9 月起實施，劇情將其提前；接種後死亡的「高中生」為虛構人物，情境取材自當年引起全國關注的兒童接種後死亡事件，該事件經調查未發現與疫苗有關的證據；記者提問、首長停用某批疫苗的情節為情境設計，不對應特定人物。年齡分布表與流行曲線為示意重建。死亡與重症數字依公開統計，但不同統計口徑之間有差異，文中已標示。',
      'The player and all dialogue are invented. The class-suspension rule actually dates from September , 2009 the story brings it forward. The high school student who dies after vaccination is fictional; the situation draws on a child\'s death after vaccination that gripped the country that winter, in which the inquiry found no evidence of a link to the vaccine; the reporter\'s question and an official suspending a batch are scenario devices and do not refer to particular people. The age table and epidemic curve are illustrative. Case and death figures follow published statistics, which differ between definitions, as the text notes.',
      'プレイヤーとすべての会話は創作です。学級単位の休業基準は実際には2009年9月からの運用で、物語では前倒ししています。接種後に死亡する「高校生」は架空の人物で、当時全国の関心を集めた子どもの接種後死亡（調査ではワクチンとの関連を示す証拠は見つかっていません）を下敷きにしています。記者の質問や、首長によるロット使用停止は場面設定であり、特定の人物を指すものではありません。年齢分布表と流行曲線は模式的です。死亡・重症の数値は公表統計によりますが、集計の定義により差があることを本文で示しています。'),
  },
};
