// Yokohama, February 2020: a quarantine at sea, and what a ship can and cannot be.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, doc, table, epi, timeline } from '../dsl.js';

export default {
  id: 'cf.diamond-princess-2020', kind: 'historical', structure: 'reversal',
  era: { year: 2020, place: T('日本橫濱港', 'Port of Yokohama, Japan', '日本・横浜港'), lat: 35.4543, lon: 139.665 },
  title: T('海上的檢疫', 'Quarantine at Sea', '洋上の検疫'),
  subtitle: T('2020 年 2 月，橫濱港的郵輪', 'A cruise ship at Yokohama, February 2020', '2020年2月、横浜港のクルーズ船'),
  teaser: T(
    '三千七百人被留在一艘船上十四天。船上的空調、走廊與送餐人員，不會因為我們把它稱作檢疫就停止運作。',
    'Three thousand seven hundred people are held on one ship for fourteen days. Its air handling, its corridors and the crew who bring the meals do not stop because we have called it a quarantine.',
    '三千七百人が一隻の船に十四日間とどめられます。空調も、廊下も、食事を運ぶ乗組員も、それを検疫と呼んだだけでは止まりません。'),
  pov: T('派駐船上的公共衛生醫師（檢疫官支援）', 'A public health physician deployed to the ship in support of quarantine officers', '検疫官の支援として乗船した公衆衛生医師'),
  difficulty: 4, minutes: 13, tags: ['covid-19', 'quarantine', 'cruise-ship', 'ipc', 'ethics'],
  vars: { ipc: 0, care: 0 },
  start: 'n.board',
  nodes: {
    'n.board': scene(T(
      '2020 年 2 月 3 日夜裡，船靠上錨地。一位 1 月下旬在香港下船的乘客確診新型冠狀病毒感染症。船上有 3,711 人：約 2,666 名乘客與 1,045 名船員。\n\n當時全世界對這種病毒所知甚少：是否有無症狀傳播、潛伏期多長、要不要戴口罩，都還在爭論。',
      'The night of 3 February 2020, the ship anchors. A passenger who disembarked in Hong Kong in late January has tested positive for the new coronavirus. On board are 3,711 people: about 2,666 passengers and 1,045 crew.\n\nAt that moment the world knows very little. Whether there is asymptomatic transmission, how long the incubation period is, whether to wear masks, are all still disputed.',
      '2020年2月3日の夜、船は錨地に着きます。1月下旬に香港で下船した乗客が、新型コロナウイルス感染症と確認されました。船内には3,711人、乗客約2,666人と乗組員1,045人がいます。\n\nこの時点で、世界が知っていることはごくわずかでした。無症状伝播の有無も、潜伏期間の長さも、マスクの要否も、まだ議論の最中です。'),
    go('d.frame'), { mood: 'crisis' }),
    'd.frame': deduce('single', T('在船上實施檢疫，和在陸地上的設施實施檢疫，最關鍵的差別是什麼？', 'What is the key difference between quarantining on this ship and in a facility ashore?', '船内での検疫と、陸上施設での検疫の決定的な違いは何でしょうか。'), [
      ['space', '船上空間小，心理壓力大', 'A ship is cramped and stressful', '船内は狭く、精神的な負担が大きい'],
      ['unit', '船是一個共用空調、走廊與服務人力的單一設施，無法做到個別隔離', 'A ship is one building with shared ventilation, corridors and service staff; individual separation is not possible', '船は換気・廊下・サービス要員を共有する一つの建物であり、個別の分離ができない'],
      ['law', '法律管轄複雜', 'The legal jurisdiction is complicated', '法的な管轄が複雑である'],
    ], 'unit', T(
      '檢疫的目的是把尚未發病的暴露者彼此分開；如果他們共用通道與服務人力，那就不是檢疫，而是一個暴露中的群體。這正是後來最重要的教訓。',
      'Quarantine means separating exposed people from one another. If they share passages and the same service staff, it is not quarantine but a cohort still being exposed. That became the central lesson.',
      '検疫とは、曝露した人同士を分けることです。通路やサービス要員を共有しているなら、それは検疫ではなく、曝露が続いている集団にすぎません。これが後に最も重要な教訓となりました。'), 'n.zones'),
    'n.zones': scene(T(
      '你帶著平面圖走一遍：客艙、無窗內艙、餐廳、垃圾動線、船員宿舍（兩人一室，共用衛浴），以及一條所有送餐推車都必須經過的走廊。\n\n你有限的人力，要先處理哪裡？',
      'You walk the deck plans: cabins with and without windows, dining rooms, the waste route, crew quarters (two to a cabin, shared bathrooms) and one corridor through which every meal trolley must pass.\n\nWith the staff you have, where do you start?',
      '配置図を手に歩いて回ります。窓のある客室とない客室、食堂、廃棄物の動線、乗組員の居室（二人一室、浴室は共用）、そして食事のワゴンがすべて通る一本の廊下。\n\n限られた人員で、どこから手をつけますか。'),
    [
      pick('crew', 'n.crew', T('先處理船員：他們是全船的接觸網絡', 'Start with the crew: they are the contact network of the whole ship', 'まず乗組員から。彼らが船全体の接触ネットワークだから'), { add: { ipc: 2 } }),
      pick('zone', 'n.crew', T('先畫出紅區／綠區分界與防護裝備更換點', 'Start by drawing the red and green zones and the points for changing protective equipment', 'まずレッドゾーンとグリーンゾーンの境界、防護具の着脱場所を定める'), { add: { ipc: 2 } }),
      pick('test', 'n.crew', T('先全面採檢，資料最重要', 'Start by testing everybody. Data first', 'まず全員を検査する。データが第一だ')),
    ], { mood: 'tension', show: ['x.ship'] }),
    'n.crew': scene(T(
      '船員不能停止工作：三千多人要吃飯、要清垃圾、要送藥。他們兩人一室，在同一個廚房、同一個員工餐廳。\n\n一位年輕船員拉住你：「醫師，我們戴這個對嗎？」他的口罩是反著戴的。沒有人教過他，他的母語不是英語，也不是日語。',
      'The crew cannot stop. Three thousand people must be fed, their rubbish removed, their medicines delivered. They sleep two to a cabin and share one galley and one mess.\n\nA young crew member stops you. "Doctor, are we wearing it right?" His mask is on inside out. Nobody has taught him; his first language is neither English nor Japanese.',
      '乗組員は仕事を止められません。三千人余りの食事を作り、ごみを運び、薬を届けねばなりません。二人一室で眠り、同じ調理場と同じ食堂を使います。\n\n若い乗組員に呼び止められます。「先生、これで合っていますか」。マスクは裏返しでした。誰も教えておらず、彼の母語は英語でも日本語でもありません。'),
    [
      pick('train', 'n.cases', T('暫停一切，先用圖示與多語言做防護訓練，並拆開船員同住', 'Stop everything: train with pictures in several languages and separate the crew cabins', 'すべてを止め、図と多言語で防護の訓練を行い、乗組員の相部屋を解消する'), { add: { ipc: 2, care: 1 } }),
      pick('later', 'n.cases', T('先維持運作，訓練稍後補上', 'Keep the ship running and train them later', 'まず運航を維持し、訓練は後で行う')),
    ], { mood: 'crisis' }),
    'n.cases': scene(T(
      '檢驗結果一批批回來，陽性人數持續上升，其中很多人沒有任何症狀。\n\n船上有需要洗腎的乘客、失智症長者、癌症治療中的病人，還有一對夫妻分別住在不同艙房，其中一人確診下船。',
      'Results come back in batches and the positives keep rising. Many of them have no symptoms at all.\n\nOn board are passengers who need dialysis, elderly people with dementia, patients in the middle of cancer treatment, and a married couple in separate cabins, one of whom has been taken ashore.',
      '検査結果が次々に戻り、陽性者は増え続けます。その多くは無症状です。\n\n船内には透析が必要な乗客、認知症の高齢者、がん治療中の患者、そして別々の客室にいる夫婦がいます。その一方はすでに陽性で下船しました。'),
    [
      pick('medical', 'n.crewcurve', T('建立船上醫療需求清冊：慢性病、用藥、心理支持，逐艙查訪', 'Build a register of medical needs, cabin by cabin: conditions, medicines, mental health', '客室ごとに医療ニーズの名簿を作る。慢性疾患、服薬、心のケア'), { add: { care: 2 } }),
      pick('focus', 'n.crewcurve', T('專注於檢驗與下船轉送，其他由船方處理', 'Concentrate on testing and transfers ashore; leave the rest to the ship', '検査と搬送に集中し、ほかは船側に任せる')),
    ], { mood: 'elegy' }),
    'n.crewcurve': scene(T(
      '你一直在用一個前提工作：檢疫開始之後，船上的傳播就停止了，之後的陽性只是先前感染的人陸續被驗出來。\n\n把發病日畫成曲線，這個前提站不住：船員的發病日持續往後延。乘客分艙了，船員沒有——他們仍然共用工作空間、餐廳與住艙，而且還在送餐給三千多個房間。\n\n也就是說，這艘船不是一個凍結的現場，而是一個仍在運轉的機構。',
      'You have been working on a premise: that transmission aboard stopped when the quarantine began, and that later positives are earlier infections coming to light.\n\nDrawn by date of onset, the premise does not hold. The onsets among the crew keep extending. The passengers were separated by cabin; the crew were not — they still share working areas, a mess and quarters, and they are still delivering meals to more than three thousand rooms.\n\nThe ship is not a frozen scene. It is an institution still in operation.',
      'あなたは一つの前提で動いてきました。検疫が始まった時点で船内の伝播は止まり、その後の陽性は先に感染していた人が明らかになっているだけだ、と。\n\n発病日で曲線を描くと、その前提は保ちません。乗員の発病日は後ろへ伸び続けます。乗客は客室ごとに分けられましたが、乗員は分けられていません。作業区画も食堂も居住区も共有したまま、三千を超える部屋へ食事を運び続けています。\n\nつまりこの船は凍結した現場ではなく、いまも稼働している一つの組織なのです。'),
    [
      pick('crewfirst', 'n.officer2', T('把船員當成第一線工作人員處理：分組、防護、檢驗、住宿分離', 'Treat the crew as front-line workers: cohorting, protection, testing, separate accommodation', '乗員を第一線の職員として扱う。班分け、防護、検査、居住の分離'), { add: { ipc: 2, care: 1 } }),
      pick('hold', 'n.officer2', T('維持原本的檢疫架構，等檢驗結果補齊', 'Keep the existing quarantine framework and wait for the results to complete', '現行の検疫の枠組みを維持し、結果が揃うのを待つ'), { add: { ipc: -1 } }),
    ], { mood: 'crisis' }),
    'n.officer2': scene(T(
      '當天夜裡，檢驗結果又回來一批。你把名單抄到白板上，數字後面是艙房號，艙房號後面是人。\n\n一位同事低聲說：我們是在做檢疫，還是在做紀錄？',
      'More results come back that night. You copy the list onto the whiteboard: a number, then a cabin, then a person.\n\nA colleague says quietly: are we running a quarantine, or keeping a record of one?',
      'その夜、また検査結果が戻ってきました。名簿をホワイトボードに書き写します。番号の次に客室、その次に人。\n\n同僚が小さな声で言います。私たちは検疫をしているのでしょうか、それとも記録をとっているだけでしょうか。'),
    go('d.asym', T('看那條曲線', 'Look at the curve', '曲線を見る')), { mood: 'elegy' }),
    'd.asym': deduce('single', T('無症狀者中有大量陽性，這對防疫策略的意義是什麼？', 'Many positives have no symptoms. What does that mean for strategy?', '陽性者の多くが無症状です。これは戦略にとって何を意味するでしょうか。'), [
      ['fine', '沒有症狀就不會傳播，可以放寬', 'Without symptoms there is no transmission, so controls can be relaxed', '無症状なら伝播しないので、対策を緩められる'],
      ['screen', '只靠發燒篩檢無法攔住傳播，必須假設身邊的人可能具傳染力', 'Fever screening alone cannot hold the line; one must assume that people nearby may be infectious', '発熱スクリーニングだけでは防げず、周囲の人が感染性を持ちうると想定する必要がある'],
      ['test', '檢驗陰性就代表安全', 'A negative test means safety', '陰性なら安全である'],
    ], 'screen', T(
      '這艘船是當時世界上最完整的「全員檢驗」樣本之一，也因此成為最早證實大量無症狀感染的證據來源。它改變了各國邊境與院內的做法：單靠體溫計是不夠的。',
      'The ship was one of the most completely tested populations in the world at that moment, and so became early evidence of widespread asymptomatic infection. It changed border and hospital practice everywhere: a thermometer alone is not enough.',
      'この船は当時、世界で最も網羅的に検査された集団の一つであり、無症状感染が広く存在することを示す早期の証拠となりました。各国の水際対策や院内対応は変わります。体温計だけでは足りないのです。'), 'n.officer'),
    'n.officer': scene(T(
      '一位檢疫官在換裝區坐了下來，手在抖。他已經連續工作十一天，住在港邊的旅館，每天進出紅區。他說他沒有受過這種訓練，而且他回不了家。\n\n支援船上的人員，本身也是船上的人員。',
      'A quarantine officer sits down in the changing area with shaking hands. He has worked eleven days without a break, sleeps in a hotel by the port and goes in and out of the red zone each day. He says he was never trained for this, and that he cannot go home.\n\nThe people supporting those on board are themselves people on board.',
      '検疫官が一人、着脱エリアに座り込みました。手が震えています。十一日間休みなく働き、港のホテルに寝泊まりし、毎日レッドゾーンに出入りしています。こんな訓練は受けていない、家にも帰れない、と彼は言います。\n\n船内の人を支える人もまた、船内の人なのです。'),
    [
      pick('rota', 'n.press', T('立即排定輪替、住宿與心理支持，並規定紅區最長工作時數', 'Set up a rota, accommodation and psychological support at once, with a maximum time in the red zone', '直ちに交代制、宿泊、心理支援を整え、レッドゾーンでの最長勤務時間を定める'), { add: { ipc: 1, care: 2 } }),
      pick('push', 'n.press', T('人力不足，請他再撐幾天', 'There are not enough people. Ask him to hold on a few more days', '人手が足りない。もう数日こらえてほしいと頼む'), { add: { care: -1 } }),
    ], { mood: 'crisis' }),
    'n.press': scene(T(
      '船上的人用社群媒體發聲：他們看不到數據，不知道自己哪天可以下船，有人連續十天沒有離開過無窗的艙房。\n\n外面的報導說這艘船是「海上培養皿」。船上一位老太太在影片裡說：我們不是培養皿，我們是人。',
      'People on board speak on social media. They cannot see the figures, they do not know when they may leave, and some have not been out of a windowless cabin for ten days.\n\nOutside, the ship is called a floating petri dish. In a video an elderly passenger says: we are not a dish. We are people.',
      '船内の人々がSNSで声を上げます。数字が見えず、いつ下船できるかも分からず、窓のない客室から十日間出ていない人もいます。\n\n外では「洋上のシャーレ」と報じられました。動画の中で、年配の乗客がこう言います。私たちはシャーレではありません。人間です。'),
    [
      pick('daily', 'n.officer3', T('每天公布船上的數字與下船條件，並開放乘客提問', 'Publish the figures and the conditions for leaving every day, and take questions from passengers', '毎日、船内の数字と下船の条件を公表し、乗客の質問も受ける'), { add: { care: 2 } }),
      pick('control', 'n.officer3', T('統一由岸上發言，避免訊息混亂', 'Let one office ashore speak, to avoid mixed messages', '情報の混乱を避け、岸側で一本化して発信する')),
    ], { mood: 'tension', show: ['x.curve'] }),
    'n.officer3': scene(T(
      '第十二天，一位八十多歲的乘客在艙房裡失去意識。送醫的流程要通過船梯、碼頭、救護車、指定醫院，中間有四道交接。\n\n你把這條路線演練過三次，今天是第一次真的用上。',
      'On day twelve a passenger in her eighties loses consciousness in her cabin. Getting her ashore means the gangway, the quay, an ambulance and a designated hospital, with four handovers on the way.\n\nYou have rehearsed the route three times. Today is the first time it is real.',
      '十二日目、八十代の乗客が客室で意識を失いました。搬送には舷梯、岸壁、救急車、指定医療機関を経る必要があり、途中に四回の引き継ぎがあります。\n\nこの経路は三度予行演習をしました。実際に使うのは今日が初めてです。'),
    go('n.disembark', T('交接完成', 'The handover is complete', '引き継ぎを終える')), { mood: 'crisis' }),
    'n.disembark': scene(T(
      '十四天期滿。陰性且無症狀的乘客可以下船，但各國包機已陸續抵達，有些國家要求自己的國民直接上飛機。\n\n問題是：下船那天才採檢的人，他的陰性代表什麼？',
      'The fourteen days are up. Passengers who test negative and have no symptoms may leave, and charter flights from several countries are arriving; some governments want their nationals straight onto the aircraft.\n\nThe question is what a negative result means for someone swabbed on the day of disembarkation.',
      '十四日が満了します。陰性で無症状の乗客は下船できますが、各国のチャーター機が次々に到着し、自国民をそのまま搭乗させたいという政府もあります。\n\n問題は、下船当日に検体を採った人の陰性が、何を意味するのかということです。'),
    go('d.exit')),
    'd.exit': deduce('multi', T('要降低「下船後才發病」的風險，應該做什麼？（可複選）', 'To reduce the risk of illness after disembarkation, what should be done? (Select all that apply)', '下船後の発病リスクを下げるには、何をすべきでしょうか（複数選択）。'), [
      ['clock', '把檢疫起算日改為「最後一次可能暴露」之後，而非上船日', 'Start the clock from the last possible exposure, not from the day the ship was boarded', '検疫の起算日を乗船日ではなく、最後に曝露しうる日からとする'],
      ['home', '下船後再加一段居家健康監測與聯絡窗口', 'Add a period of monitoring at home afterwards, with a point of contact', '下船後にさらに自宅での健康観察期間と連絡先を設ける'],
      ['once', '一次陰性即解除所有追蹤', 'One negative result and all follow-up ends', '一回の陰性で追跡をすべて終了する'],
      ['sep', '把持續暴露者與已確實分離者分開計算', 'Count those still being exposed separately from those truly separated', '曝露が続いている人と、実際に分離された人を区別して数える'],
    ], ['clock', 'home', 'sep'], T(
      '「十四天」要從暴露那一刻起算。船上的人如果持續暴露，時鐘就一直被重設。後來多個國家的乘客在返國後確診，正說明這一點。',
      'The fourteen days run from exposure. For people still being exposed, the clock kept resetting. Passengers from several countries were confirmed after they got home, which is exactly the point.',
      '十四日間は曝露の時点から数えます。曝露が続いていれば、時計は何度も振り出しに戻ります。複数の国で帰国後に陽性となった乗客が出たことが、まさにそれを示しています。'), 'n.after'),
    'n.after': scene(T(
      '船空了。清潔人員進艙，你在空蕩的走廊裡做最後一次環境採樣。扶手、電話、馬桶按鈕、客房遙控器上都驗得到病毒核酸。\n\n你坐在甲板上寫報告。該怎麼寫這十四天？',
      'The ship empties. Cleaners move in, and you take final environmental swabs along a deserted corridor. Viral nucleic acid is found on handrails, telephones, toilet buttons and television remote controls.\n\nYou sit on deck to write. How do you write these fourteen days?',
      '船が空になりました。清掃員が入り、あなたは誰もいない廊下で最後の環境検体を採ります。手すり、電話、トイレのボタン、客室のリモコンからウイルス核酸が検出されました。\n\nデッキに座り、報告を書き始めます。この十四日間を、どう書くべきでしょうか。'),
    [
      pick('a', 'e.lessons', T('照實寫', 'Write it as it was', 'ありのままに書く'), { requires: [gte('ipc', 3), gte('care', 3)] }),
      pick('b', 'e.data', T('照實寫', 'Write it as it was', 'ありのままに書く'), { requires: [gte('ipc', 3), lt('care', 3)] }),
      pick('c', 'e.harm', T('照實寫', 'Write it as it was', 'ありのままに書く'), { requires: [lt('ipc', 3)] }),
    ], { mood: 'elegy', show: ['x.timeline'] }),
    'e.lessons': ending('e.lessons', 'bittersweet', T('寫給下一艘船', 'For the Next Ship', '次の船のために'), T(
      '你寫下該寫的：船不是檢疫設施；暴露若持續，天數就不算數；船員是一個必須被保護的獨立群體；而且每一個艙房裡都是一個人。\n\n報告的最後附了一份清單，是那位反戴口罩的年輕船員幫忙翻譯的六種語言版本。往後兩年，世界各地的港口都用上了它。',
      'You write what must be written. A ship is not a quarantine facility. If exposure continues the days do not count. The crew is a population of its own and must be protected. And in every cabin there is a person.\n\nAppended is a checklist in six languages, translated with the help of the young crew member who wore his mask inside out. For the next two years ports around the world will use it.',
      '書くべきことを書きます。船は検疫施設ではない。曝露が続くなら日数は意味をなさない。乗組員は保護されるべき独立した集団である。そして、どの客室にも一人の人間がいる。\n\n最後に、六か国語のチェックリストを添えました。マスクを裏返しに着けていたあの若い乗組員が翻訳を手伝ってくれたものです。その後二年間、世界各地の港でこれが使われました。'), [fx('portPreparedness', 5), fx('trust', 3)]),
    'e.data': ending('e.data', 'pyrrhic', T('最完整的資料集', 'The Most Complete Data Set', '最も完全なデータ'), T(
      '這艘船成為全世界最常被引用的資料之一：無症狀比例、年齡別致死率、環境殘留。論文很多，引用很高。\n\n可是有一位下船的乘客在訪談中說：那十四天裡，沒有人問過我怕不怕。科學拿到了它要的東西。人沒有。',
      'The ship becomes one of the most cited data sets in the world: the asymptomatic fraction, age-specific fatality, environmental persistence. Many papers, many citations.\n\nBut a passenger says in an interview that in those fourteen days nobody asked whether she was frightened. Science got what it needed. The people did not.',
      'この船は世界で最も引用されるデータの一つになりました。無症状の割合、年齢別致死率、環境での残存。論文は多く、引用も多い。\n\nしかし、下船した乗客はインタビューでこう語ります。あの十四日間、怖くないかと聞いてくれた人は一人もいませんでした、と。科学は必要なものを得ました。人は得られませんでした。'), [fx('portPreparedness', 3), fx('trust', -2)]),
    'e.harm': ending('e.harm', 'grim', T('十四天不等於十四天', 'Fourteen Days Are Not Fourteen Days', '十四日は十四日ではない'), T(
      '船上的感染持續到最後一週。船員之中有人病重。幾個國家的包機在落地後陸續出現確診，有的機上就開始傳播。\n\n後來的審查寫道：這不是失敗的檢疫，這是一場被當成檢疫的群聚。差別只在於，我們用了哪個詞，又因此沒有做哪些事。',
      'Infection on board continues into the final week and some of the crew become seriously ill. Charter flights land and cases follow, with transmission on some of the aircraft.\n\nA later review puts it plainly: this was not a failed quarantine but an outbreak called a quarantine. The difference lies in the word we used, and in what the word stopped us from doing.',
      '船内の感染は最後の一週まで続き、乗組員の中には重症化した人もいました。チャーター機が着陸したあとも陽性者が続き、機内で伝播が起きた便もあります。\n\n後の検証はこう記します。これは失敗した検疫ではなく、検疫と呼ばれた集団発生である。違いは、どの言葉を使ったか、そしてその言葉のせいで何をしなかったか、にある。'), [fx('portPreparedness', -2), fx('exportedCases', 4)]),
  },
  exhibits: {
    'x.ship': doc(T('船上風險點清單（現場筆記）', 'Shipboard risk points (field notes)', '船内のリスク箇所（現場メモ）'), T(
      '1. 空調：多數區域為部分再循環，艙房之間非完全獨立。\n2. 船員：兩人一室、共用衛浴、共用員工餐廳與廚房；工作跨越全船。\n3. 送餐：同一批人員、同一條走廊，每日三次抵達每一間艙房門口。\n4. 廢棄物：單一動線。\n5. 醫療：船上診療室空間有限，無負壓。\n6. 語言：船員來自十餘國，需多語圖示說明。',
      '1. Ventilation: largely partial recirculation; cabins are not fully independent.\n2. Crew: two to a cabin, shared bathrooms, one mess and one galley; duties cross the whole ship.\n3. Meals: the same people, the same corridor, three times a day at every cabin door.\n4. Waste: a single route.\n5. Medical: the ship\'s clinic is small and has no negative pressure.\n6. Language: crew from more than a dozen countries; instructions need pictures in several languages.',
      '1. 換気：多くの区画で部分的な再循環。客室は完全には独立していない。\n2. 乗組員：二人一室、浴室・食堂・調理場を共用。業務は船全体に及ぶ。\n3. 配膳：同じ要員が同じ廊下を通り、一日三回すべての客室の扉前へ。\n4. 廃棄物：動線は一本のみ。\n5. 医療：船内診療室は狭く、陰圧設備なし。\n6. 言語：乗組員は十数か国出身。多言語の図示が必要。')),
    'x.curve': epi(T('每日新確診（示意重建）', 'Daily new confirmations (illustrative reconstruction)', '日別新規確認数（模式的再構成）'), 'day', '2020-02-05', [
      10, 10, 41, 3, 6, 65, 39, 44, 0, 67, 70, 99, 88, 79, 13, 15, 0, 0], [[0, T('船上檢疫開始', 'Shipboard quarantine begins', '船内検疫の開始')], [14, T('開始分批下船', 'Disembarkation begins', '順次下船を開始')]]),
    'x.timeline': timeline(T('十四天與之後', 'Fourteen days, and after', '十四日間と、その後'), [
      [T('2 月 1 日', '1 February', '2月1日'), T('香港下船乘客確診', 'Passenger who left in Hong Kong is confirmed', '香港で下船した乗客が陽性と判明')],
      [T('2 月 3–5 日', '3–5 February', '2月3〜5日'), T('船抵橫濱外海，開始船上檢疫', 'Ship off Yokohama; shipboard quarantine begins', '横浜沖に到着、船内検疫を開始')],
      [T('2 月 19 日起', 'from 19 February', '2月19日以降'), T('分批下船，多國包機撤離國民', 'Phased disembarkation; charter flights repatriate nationals', '順次下船、各国がチャーター機で自国民を帰国させる')],
      [T('之後', 'Afterwards', 'その後'), T('多國回國者陸續確診；國際檢疫指引修訂', 'Cases follow among returnees; international guidance on ship quarantine revised', '帰国者から陽性が相次ぎ、船舶検疫の国際指針が改訂される')]]),
  },
  debrief: {
    history: T(
      '2020 年 2 月，鑽石公主號在橫濱外海實施船上檢疫，船上 3,711 人（約 2,666 名乘客、1,045 名船員）。最終確診逾 700 例，死亡十餘人；相當比例的陽性者在採檢時無症狀。環境檢測在艙房表面測得病毒核酸。多國以包機撤離國民，部分回國者返抵後確診。此事件提供了無症狀感染比例與年齡別致死率的早期重要估計，也促使各國檢討郵輪檢疫：共用空調、走廊與服務人力的環境無法達成個別隔離，暴露持續時檢疫天數不應以上船日起算。',
      'In February 2020 the Diamond Princess was held under shipboard quarantine off Yokohama with 3,711 people aboard, about 2,666 passengers and 1,045 crew. More than 700 cases and over a dozen deaths followed; a substantial share of those testing positive had no symptoms at the time. Viral nucleic acid was detected on cabin surfaces. Several countries repatriated nationals by charter, and some returnees were confirmed after arrival. The episode gave early estimates of the asymptomatic fraction and of age-specific fatality, and prompted a rethink of cruise quarantine: where ventilation, corridors and service staff are shared, individual separation is not achievable, and the clock cannot start from the day of boarding while exposure continues.',
      '2020年2月、ダイヤモンド・プリンセス号は横浜沖で船内検疫に入りました。船内には3,711人、乗客約2,666人と乗組員1,045人です。最終的に700例を超える陽性者と十数人の死亡が生じ、陽性者のかなりの割合が検査時に無症状でした。客室の表面からはウイルス核酸が検出されています。各国はチャーター機で自国民を帰国させ、帰国後に陽性となった人もいました。この事例は無症状感染の割合と年齢別致死率の早期推計をもたらし、クルーズ船検疫の見直しを促しました。換気・廊下・サービス要員を共有する環境では個別の分離はできず、曝露が続く限り乗船日を起算日にはできないのです。'),
    lessons: [
      T('檢疫的定義是「分開」，不是「待在同一個地方」。做不到分開，就要把人移出去。', 'Quarantine means separation, not staying in the same place. Where separation is impossible, people must be moved out.', '検疫とは「分けること」であり、「同じ場所にとどめること」ではありません。分けられないなら、外へ移さねばなりません。'),
      T('船員、清潔人員與送餐人員是獨立的高風險族群，必須納入計畫與防護。', 'Crew, cleaners and those who bring the meals are a separate high-risk population and belong in the plan.', '乗組員、清掃員、配膳要員は独立した高リスク集団であり、計画と防護の対象に含めるべきです。'),
      T('被檢疫者需要資訊、醫療與心理支持；缺少這些，配合度與事後的信任都會流失。', 'People in quarantine need information, medical care and mental health support. Without them, cooperation and later trust are both lost.', '検疫下の人には情報、医療、心のケアが必要です。それを欠けば、協力も、その後の信頼も失われます。'),
    ],
    sources: ['National Institute of Infectious Diseases, Japan. Field Briefing: Diamond Princess COVID-19 Cases (2020)', 'Russell TW et al. Euro Surveill , 2020 (case fatality)', 'Mizumoto K et al. Euro Surveill , 2020 (asymptomatic proportion)', 'Yamagishi T et al. Emerg Infect Dis , 2020 (environmental sampling)', 'WHO. Operational considerations for managing COVID-19 cases on board ships (2020)'],
    dramatized: T(
      '玩家角色為綜合人物；對話、反戴口罩的船員與六國語言清單為創作。每日曲線依公開報告的量級重建，非官方逐日數值。實際上船上的分區、船員防護與下船安排由多個機關共同處理，遊戲中簡化為單一決策者。',
      'The player is a composite; the dialogue, the crew member with the inside-out mask and the six-language checklist are invented. The daily curve is reconstructed to the order of magnitude of published reports, not official daily figures. In reality zoning, crew protection and disembarkation involved several agencies; the game compresses them into one decision-maker.',
      'プレイヤーは合成人物で、会話、マスクを裏返しに着けた乗組員、六か国語のチェックリストは創作です。日別曲線は公表報告の桁に合わせた再構成で、公式の日次値ではありません。実際のゾーニング、乗組員の防護、下船の調整は複数機関によるもので、ゲームでは一人の意思決定者に集約しています。'),
  },
};
