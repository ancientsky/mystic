// Taiwan, 13 May to 7 June 2026: one symptom-free traveller off the Andes virus ship, and forty-two days to count.
// The traveller is a private person: no nationality, sex, age, itinerary or hospital appears here. See `dramatized`.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, doc, table, timeline } from '../dsl.js';

const DAWN = T('走到窗邊', 'Walk to the window', '窓辺へ歩く');

export default {
  id: 'cf.tw-andes-traveller-2026', kind: 'historical', structure: 'threshold',
  era: { year: 2026, place: T('台灣', 'Taiwan', '台湾'), lat: 25.04, lon: 121.52 },
  title: T('第四十二天', 'Day Forty-Two', '四十二日目'),
  subtitle: T('2026 年 5 月，一通從海上來的通知', 'May 2026: a notification from the sea', '2026年5月、海から届いた通知'),
  teaser: T(
    '一位下船的旅客已經在台灣待了六天，沒有任何症狀。通知今天下午才到。接下來要做的事，大部分是等待。',
    'A traveller who left the ship has already been in Taiwan for six days, with no symptoms at all. The notification arrives only this afternoon. Most of what follows is waiting.',
    '船を降りた旅行者が、すでに六日間、台湾に滞在しています。症状はありません。通知が届いたのは今日の午後。これから先の仕事は、ほとんどが待つことです。'),
  pov: T('疾管署區管制中心防疫醫師（虛構的綜合角色）', 'A medical officer at a Taiwan CDC regional centre (an invented composite)', '台湾CDCの地方防疫センター（区管制センター）の防疫医師（架空の合成人物）'),
  difficulty: 3, minutes: 14, tags: ['taiwan', 'hantavirus', 'andes-virus', 'quarantine', 'ihr', 'risk-communication', 'privacy'],
  vars: { trust: 50, held: 1 },
  start: 'n.notice',
  nodes: {
    'n.notice': scene(T(
      '5 月 13 日下午，《國際衛生條例》窗口收到一封信：那艘郵輪的一位乘客，人在台灣，5 月 7 日入境，目前沒有症狀。\n\n辦公室裡有三秒鐘沒有人說話。然後有人站起來開白板，有人開始訂便當。資深的同事說，這兩件事一樣重要，因為今天誰也不會準時下班。',
      `The afternoon of 13 May. A message reaches the International Health Regulations desk: a passenger from that cruise ship is in Taiwan, arrived on 7 May, no symptoms so far.\n\nFor three seconds nobody in the office speaks. Then one person gets up to wheel out the whiteboard and another starts ordering lunch boxes. A senior colleague says the two are equally important, because nobody is going home on time today.`,
      '5月13日の午後、国際保健規則の窓口に一通の連絡が入ります。あのクルーズ船の乗客が一人、台湾にいる。5月7日に入国し、今のところ症状はない、と。\n\nオフィスは三秒ほど静まり返りました。やがて一人がホワイトボードを引き出し、もう一人が弁当の注文を始めます。先輩いわく、どちらも同じくらい大事だ、今日は誰も定時には帰れないのだから。'),
    go('d.day', T('在白板上寫下第一個日期', 'Write the first date on the board', '最初の日付をホワイトボードに書く')), { mood: 'tension', show: ['x.facts'] }),
    'd.day': deduce('single', T('旅客最後一次可能接觸病毒是 4 月 25 日，觀察期 42 天。要觀察到哪一天？', 'The last possible exposure was on 25 April and the observation period is 42 days. Until which day?', '最後に曝露した可能性があるのは4月25日、観察期間は42日です。いつまで観察しますか。'), [
      ['june6', '6 月 6 日，從最後暴露日起算', '6 June, counting from the last exposure', '6月6日。最後の曝露から数える'],
      ['june18', '6 月 18 日，從入境日起算', '18 June, counting from arrival', '6月18日。入国日から数える'],
      ['june24', '6 月 24 日，從接到通知起算', '24 June, counting from the notification', '6月24日。通知を受けた日から数える'],
    ], 'june6', T(
      '病毒不看入境章，也不看公文的收文日期。潛伏期從最後一次暴露開始算，所以今天已經是第 18 天。多關一天沒有科學理由，少看一天也沒有。',
      'The virus reads neither passport stamps nor the date an official letter was received. Incubation runs from the last exposure, so today is already day 18. There is no scientific reason to hold somebody one day longer, nor to watch one day less.',
      'ウイルスは入国スタンプも、公文書の受付印も見ません。潜伏期間は最後の曝露から数えるので、今日はすでに18日目です。一日長くとどめる科学的な理由も、一日短く済ませる理由もありません。'), 'n.phone'),
    'n.phone': scene(T(
      '電話接通了。對方一個人在旅途中，還不知道自己為什麼接到政府的電話。\n\n你的第一句話，會決定接下來二十四天。',
      `The call is answered. The person at the other end is travelling alone and does not yet know why a government is on the telephone.\n\nYour first sentence will decide the next twenty-four days.`,
      '電話がつながりました。相手は一人旅の途中で、なぜ政府から電話が来たのか、まだ知りません。\n\n最初の一言が、これからの二十四日間を決めます。'),
    [
      pick('how', 'n.ward', T('「您好，我是醫師。您現在身體還好嗎？」', '"Hello, I\'m a doctor. How are you feeling just now?"', '「こんにちは、医師です。今、お体の具合はいかがですか」'), { add: { trust: 10 }, points: 10 }),
      pick('law', 'n.ward', T('「依《傳染病防治法》，您必須配合，違者可處罰鍰。」', '"Under the Communicable Disease Control Act you must cooperate or face a fine."', '「伝染病防治法により、ご協力いただけない場合は過料（行政上の制裁金）の対象となります」'), { add: { trust: -10 } }),
      pick('vague', 'n.ward', T('「有些例行事項，麻煩您來醫院一趟。」', '"Just a routine matter. Could you come to the hospital?"', '「定例の確認がありまして、病院までお越しいただけますか」'), { add: { trust: -5 } }),
    ], { mood: 'tension' }),
    'n.ward': scene(T(
      '當天就安排好了。單人病室、口罩、血液、尿液、唾液、鼻咽拭子。檢驗室為了這四種檢體，把行程全部往後挪。\n\n機器旁邊照例放著一包綠色餅乾。有人發現它上個月過期了。全實驗室的人看著它，沒有人敢動，最後決定在旁邊放一包新的，讓它們「交接」。',
      `It is arranged the same day: a single room, a mask, blood, urine, saliva, a nasopharyngeal swab. The laboratory pushes back everything else for these four specimens.\n\nBeside the machine, as always, sits a green packet of snacks, the local charm for keeping equipment well behaved. Somebody notices that it expired last month. The whole laboratory looks at it and nobody dares to touch it. In the end they put a fresh packet next to it so the two can do a proper handover.`,
      'その日のうちに手配が整います。個室、マスク、血液、尿、唾液、鼻咽頭ぬぐい液。検査室はこの四つの検体のために、ほかの予定をすべて後ろへずらしました。\n\n装置の横には、いつものように緑色の袋のスナックが置かれています。機械の機嫌を保つ、台湾流のお守りです。誰かが、先月で期限切れだと気づきました。全員がそれを見つめますが、触る勇気はありません。結局、隣に新しい袋を置いて「引き継ぎ」をさせることになりました。'),
    go('d.negative', T('5 月 14 日晚上，報告出來了', 'The evening of 14 May: the results are in', '5月14日の夜、結果が出る')), { mood: 'calm', show: ['x.lab'] }),
    'd.negative': deduce('single', T('PCR、IgM、IgG 全部陰性。今天是第 19 天。這代表什麼？', 'PCR, IgM and IgG are all negative. It is day 19. What does that mean?', 'PCR、IgM、IgGはすべて陰性。今日は19日目です。これは何を意味しますか。'), [
      ['free', '沒有感染，可以解除管理', 'Not infected. The measures can end', '感染していない。管理を解除してよい'],
      ['now', '今天沒有感染的證據，但潛伏期還沒過，要繼續觀察並定期採檢', 'No evidence of infection today, but the incubation period is not over: keep watching and test again', '今日の時点で感染の証拠はないが、潜伏期間は終わっていない。観察と定期検査を続ける'],
      ['error', '一定是檢驗出錯，明天全部重驗', 'It must be an error. Repeat everything tomorrow', '検査の誤りに違いない。明日すべてやり直す'],
    ], 'now', T(
      '陰性是一張今天的照片，不是一張未來的保證書。後來國外就有檢疫中的接觸者，在每週例行採檢時驗出陽性，幾天之後才發病。每週抽一次血，就是為了接住那幾天。',
      'A negative result is a photograph of today, not a guarantee of tomorrow. Contacts in quarantine abroad would later test positive in the weekly round some days before they felt anything. Weekly blood is there to catch those days.',
      '陰性は今日の写真であって、明日の保証書ではありません。のちに海外では、検疫中の接触者が毎週の定期検査で陽性となり、数日後に発症した例がありました。週に一度の採血は、その数日を捉えるためにあります。'), 'n.experts'),
    'n.experts': scene(T(
      '5 月 15 日上午，專家會議。大家很快同意留在醫院單人病室、每日量體溫、每週採檢，到 6 月 6 日。\n\n卡住的是最後一題：可不可以出病房散步？\n\n有人說萬一。有人說，二十幾天不見天日，換成你試試看。',
      `The morning of 15 May: the expert meeting. Everybody soon agrees on a single hospital room, a temperature every day and tests every week, until 6 June.\n\nThe last question is the one that sticks. May the traveller leave the room for a walk?\n\nWhat if, says one. Try three weeks without daylight yourself, says another.`,
      '5月15日の午前、専門家会議。病院の個室、毎日の検温、毎週の検査を6月6日まで続けることは、すぐにまとまりました。\n\n最後の一点で止まります。病室を出て散歩してもよいか。\n\n万が一があったら、と一人が言います。三週間も日の光を見ないなんて、自分で試してみればいい、と別の一人が返します。'),
    [
      pick('walk', 'n.press', T('可以：戴 N95、有人陪同、只到院內空曠處', 'Yes: in an N95, accompanied, only in open areas of the hospital grounds', '認める。N95を着け、付き添いのもと、院内の開けた場所に限る'), { add: { trust: 5 }, points: 10 }),
      pick('shut', 'n.press', T('不行，門關到 6 月 6 日最單純', 'No. A closed door until 6 June is simplest', '認めない。6月6日まで扉を閉めておくのが最も単純だ'), { add: { trust: -5 } }),
      pick('home', 'n.press', T('改成自行在旅館休息，有事再打電話', 'Let the traveller rest in a hotel instead and telephone if anything happens', 'ホテルでの自主的な休養に切り替え、何かあれば電話してもらう'), { set: { held: 0 }, add: { trust: -5 } }),
    ], { mood: 'tension' }),
    'n.press': scene(T(
      '下午兩點，臨時記者會。第一個問題就來了：\n\n「這六天去過哪裡？為什麼不公布足跡？民眾有權利知道！」\n\n攝影機的紅燈亮著。你知道檢驗是陰性，你也知道，這位旅客一個人在國外，手機上看得到今天的新聞。',
      `Two in the afternoon, an unscheduled press conference. The first question comes at once.\n\n"Where did this person go for six days? Why aren't you publishing the route? People have a right to know!"\n\nThe red light on the camera is on. You know the tests are negative. You also know that this traveller is alone in a foreign country and can see today's news on a telephone.`,
      '午後二時、臨時記者会。最初の質問がすぐに飛んできます。\n\n「この六日間、どこへ行ったのですか。なぜ足取りを公表しないのですか。国民には知る権利があります」\n\nカメラの赤いランプがついています。検査は陰性です。そして、この旅行者が異国に一人でいて、今日のニュースを携帯電話で見られることも、あなたは知っています。'),
    [
      pick('why', 'n.check', T('不公布，並說明理由：沒有症狀、檢驗陰性，那幾天沒有傳染他人的風險', 'Do not publish, and say why: no symptoms, negative tests, no risk to others on those days', '公表しない。理由も説明する。無症状で検査は陰性、その期間に他人へうつす恐れはない'), { add: { trust: 15 }, points: 10 }),
      pick('nocomment', 'n.check', T('「基於個資，不便說明。」', '"For reasons of privacy, we cannot comment."', '「個人情報のため、お答えできません」'), { add: { trust: -10 } }),
      pick('publish', 'n.found', T('公布六天足跡，平息質疑', 'Publish the six days and end the questions', '六日間の足取りを公表し、疑問を収める'), { add: { trust: -20 } }),
    ], { mood: 'crisis', show: ['x.rules'] }),
    'n.found': scene(T(
      '足跡公布四十分鐘後，有人比對出旅館。一小時後，有人在網路上貼出一張背影，說「應該就是這個人」。\n\n那不是這個人。\n\n傍晚，三家店自行停業消毒，其中一家根本不在名單上，只是同名。',
      `Forty minutes after the route is published, somebody has worked out the hotel. An hour later a photograph of a person's back is online: "This must be the one."\n\nIt is not.\n\nBy evening three shops have closed themselves for disinfection. One of them was never on the list. It merely has the same name.`,
      '足取りの公表から四十分で、誰かがホテルを割り出しました。一時間後、後ろ姿の写真がネットに載ります。「きっとこの人だ」\n\n別人でした。\n\n夕方までに三軒の店が自主的に休業して消毒します。うち一軒は名簿に載ってさえいません。名前が同じだっただけです。'),
    go('n.check', T('打電話向三家店道歉', 'Telephone the three shops and apologise', '三軒の店に電話で謝る')), { mood: 'crisis' }),
    'n.check': scene(T(
      '入夜，1922 專線還在響。你把今天的問題分成兩疊：想知道風險的人，和想知道是誰的人。\n\n哪一疊比較高，取決於你們今天怎麼說話。',
      `Night falls and the 1922 hotline is still ringing. You sort today's questions into two piles: people who want to know the risk, and people who want to know who it is.\n\nWhich pile is higher depends on how you all spoke today.`,
      '夜になっても、1922の相談電話は鳴り続けています。今日の質問を二つの山に分けてみました。リスクを知りたい人と、誰なのかを知りたい人。\n\nどちらの山が高いかは、今日の話し方しだいです。'),
    [
      pick('quiet', 'n.days', T('風險那疊比較高', 'The pile about risk is higher', 'リスクの山のほうが高い'), { requires: [gte('trust', 55)] }),
      pick('noisy', 'n.rumour', T('「是誰」那疊倒了下來', 'The pile about who has just toppled over', '「誰なのか」の山が崩れ落ちた'), { requires: [lt('trust', 55)] }),
    ], { mood: 'calm' }),
    'n.rumour': scene(T(
      '長輩群組裡有一則訊息轉了一整晚：「可靠消息，某某醫院整棟封了，快轉傳給家人。」附圖是另一個國家、另一年的照片。\n\n最後一行寫著：「不要說是我講的。」這倒是全文唯一可以確定的事。',
      `One message has been travelling through the family chat groups all night: "Reliable source: such-and-such hospital is sealed off entirely. Forward this to your family at once." The picture is from another country in another year.\n\nThe last line says: "Don't say you heard it from me." It is the only part of the message that can be relied upon.`,
      '家族のグループチャットに、一晩中同じメッセージが回っています。「確かな筋の情報。某病院は全館封鎖。すぐ家族に転送を」。添付の写真は、別の国の、別の年のものでした。\n\n最後の行には「私から聞いたとは言わないで」。全文の中で、確かだと言えるのはそこだけです。'),
    [
      pick('card', 'n.days', T('做一張長輩圖：早安，蓮花，三個事實', 'Make a card in the style the elders love: good morning, a lotus, three facts', '年配者に人気の画風でカードを作る。おはよう、蓮の花、三つの事実'), { add: { trust: 10 }, points: 10 }),
      pick('hospital', 'n.days', T('請醫院照常看診，並拍下大廳現況', 'Ask the hospital to carry on as normal and show its lobby as it is', '病院に通常どおりの診療を続けてもらい、ロビーの様子を伝える'), { add: { trust: 5 }, points: 5 }),
      pick('sue', 'n.days', T('發新聞稿：散播謠言者，依法究辦', 'Issue a statement: those who spread rumours will be prosecuted', '「デマの拡散は法により処罰する」と発表する'), { add: { trust: -5 } }),
    ], { mood: 'tension' }),
    'n.days': scene(T(
      '日子變成一格一格。第 21 天。第 22 天。體溫正常，體溫正常。\n\n表格規定每天填三份。你問為什麼是三份，承辦人想了很久，說第三份是用來證明前兩份有填。\n\n世界衛生組織的專家說，約 95% 的病人在暴露後 25 天內發病。第 25 天晚上，護理站沒有人說話，但每個人都知道自己為什麼還沒下班。',
      `The days turn into squares. Day 21. Day 22. Temperature normal. Temperature normal.\n\nThe form has to be completed in three copies a day. You ask why three. The person in charge thinks for a long time and says the third is there to prove that the first two were filled in.\n\nWHO experts say that about 95 per cent of patients fall ill within 25 days of exposure. On the evening of day 25 nobody at the nurses' station says anything, but each of them knows why they have not gone home.`,
      '日々が一マスずつに変わっていきます。21日目。22日目。体温、異常なし。体温、異常なし。\n\n書類は一日三部と決まっています。なぜ三部なのかと尋ねると、担当者は長く考えてから言いました。三部目は、前の二部を書いたことを証明するためです、と。\n\nWHOの専門家によれば、患者の約95％は曝露から25日以内に発症します。25日目の夜、ナースステーションでは誰も何も言いません。それでも、自分がまだ帰らない理由は、みな分かっていました。'),
    go('n.rat', T('第 26 天', 'Day 26', '26日目')), { mood: 'hope' }),
    'n.rat': scene(T(
      '5 月 19 日的事還沒完。那天公布了一例本土的漢他病毒症候群：北部一位四十多歲的男性，工作時被老鼠咬傷。\n\n於是電話又響了：「是不是從船上傳來的？」\n\n你翻了翻紀錄。那位先生沒有近期旅遊史，發燒是 5 月 2 日，旅客入境是 5 月 7 日。',
      `There is still the matter of 19 May. That day a domestic case of hantavirus syndrome was announced: a man in his forties in the north, bitten by a rat at work.\n\nSo the telephones start again. "Did it come from the ship?"\n\nYou turn to the record. The man had not travelled recently. His fever began on 2 May. The traveller arrived on 7 May.`,
      '5月19日の件が、まだ片づいていません。その日、国内のハンタウイルス症候群が一例公表されました。北部に住む四十代の男性で、仕事中にネズミに咬まれています。\n\nそこで電話がまた鳴り出しました。「船から来たのですか」\n\n記録をめくります。男性に最近の旅行歴はなく、発熱は5月2日。旅行者の入国は5月7日です。'),
    go('d.two', T('把兩張紙並排', 'Lay the two sheets side by side', '二枚の紙を並べる')), { mood: 'tension', show: ['x.two'] }),
    'd.two': deduce('single', T('怎麼向民眾說明這兩件事？', 'How do you explain the two events to the public?', 'この二つの出来事を、どう説明しますか。'), [
      ['same', '都叫漢他，先當成同一波處理', 'Both are called hanta, so treat them as one wave', 'どちらもハンタなので、同じ流行として扱う'],
      ['differ', '名字一樣，路徑不同：本土病例來自老鼠，要處理的是環境；安地斯病毒才會有限度人傳人', 'Same name, different route. The domestic case came from a rat, so the work is in the surroundings; it is Andes virus that can, to a limited degree, pass between people', '名前は同じでも経路が違う。国内例はネズミからで、対策の相手は環境。限定的に人から人へうつるのはアンデスウイルスのほうだ'],
      ['hide', '先不提本土病例，免得混淆', 'Do not mention the domestic case, to avoid confusion', '混乱を避けるため、国内例には触れない'],
    ], 'differ', T(
      '台灣自 2017 年起累計 46 例漢他病毒症候群。這類感染來自鼠類的咬傷，或被牠們排泄物污染的灰塵與物品。這一年真正住在民眾家附近的漢他風險，不在病房裡，在防火巷裡。',
      'Taiwan has counted 46 cases of hantavirus syndrome since 2017. People catch it from rodent bites, or from dust and objects soiled by droppings. The hantavirus risk that really lived near people\'s homes that year was not in the hospital room. It was in the back alley.',
      '台湾では2017年以降、ハンタウイルス症候群が累計46例報告されています。ネズミに咬まれるか、排泄物で汚れたほこりや物に触れて感染します。その年、人々の家の近くに本当にあったハンタのリスクは、病室ではなく、裏の防火路地にありました。'), 'n.alley'),
    'n.alley': scene(T(
      '你跟著衛生所和里長走進一條防火巷。冷氣滴水、廚餘桶、一台沒有輪子的腳踏車。里長說那台車是「古蹟」，從他爸當里長時就在了。\n\n牆角有一排黑色的小顆粒。有位熱心的住戶已經拿著掃把過來：「我掃一掃就好！」',
      `You follow the health centre staff and the neighbourhood chief into a back alley. Dripping air conditioners, a food-waste bin, a bicycle with no wheels. The chief calls it a historic monument: it was already there when his father had the job.\n\nAlong the foot of the wall is a row of small black droppings. A helpful resident is coming with a broom. "I'll just sweep that up!"`,
      '衛生所の職員と里長（町内の長）について、防火路地に入ります。水の垂れるエアコン、生ごみのバケツ、車輪のない自転車。里長はその自転車を「史跡」と呼びます。父親が里長だったころからあるそうです。\n\n壁際に、黒い小さな粒が並んでいました。親切な住民が、もうほうきを手にやって来ます。「掃いておきますよ」'),
    go('d.clean', T('「先不要掃！」', '"Please don\'t sweep!"', '「まだ掃かないで！」')), { mood: 'calm' }),
    'd.clean': deduce('order', T('清理鼠類排泄物，正確的順序是？', 'What is the right order for cleaning up rodent droppings?', 'ネズミの排泄物を片づける正しい順序は。'), [
      ['wipe', '用拋棄式紙巾或舊報紙擦起', 'Wipe up with disposable paper or old newspaper', '使い捨ての紙や古新聞で拭き取る'],
      ['ppe', '戴口罩與橡膠手套，打開門窗', 'Put on a mask and rubber gloves, open the windows', 'マスクとゴム手袋を着け、窓を開ける'],
      ['bag', '裝進垃圾袋，密封丟棄', 'Seal it in a rubbish bag and throw it away', 'ごみ袋に入れ、密封して捨てる'],
      ['wait', '等五分鐘', 'Wait five minutes', '五分待つ'],
      ['pour', '倒上稀釋漂白水：一份漂白水加九份清水', 'Pour on diluted bleach: one part bleach, nine parts water', '薄めた漂白剤をかける。漂白剤1に水9'],
    ], ['ppe', 'pour', 'wait', 'wipe', 'bag'], T(
      '直接掃會把帶病毒的灰塵揚起來，剛好吸進去。先弄濕、先等五分鐘。平時記得三句話：不讓鼠來、不讓鼠住、不讓鼠吃。',
      'Sweeping dry raises the dust that carries the virus, exactly where somebody can breathe it in. Wet it first, then wait five minutes. For everyday use there are three lines to remember: don\'t let rats in, don\'t let them stay, don\'t let them eat.',
      '乾いたまま掃くと、ウイルスを含むほこりが舞い上がり、そのまま吸い込んでしまいます。まず湿らせ、五分待つことです。ふだんの合言葉は三つ。ネズミを来させない、住まわせない、食べさせない。'), 'n.fourth'),
    'n.fourth': scene(T(
      '6 月 3 日，第 39 天。第四次採檢，還是陰性。\n\n有人來電關心：「都四次了，差三天有差嗎？提早放人，大家都開心，新聞也好看。」',
      `3 June, day 39. The fourth round of tests is negative again.\n\nSomebody rings with friendly concern. "That's four times now. What difference do three days make? Let the person go early. Everybody's happy, and it looks good on the news."`,
      '6月3日、39日目。四回目の検査も陰性です。\n\n気遣うような電話が入ります。「もう四回ですよ。三日くらい違いますか。早めに解放すれば、みんな喜ぶし、ニュースとしても見栄えがいい」'),
    [
      pick('hold', 'n.midnight', T('「規則是四十二天，就四十二天。對誰都一樣。」', '"The rule is forty-two days, so it is forty-two days. For everybody."', '「決まりは四十二日です。だから四十二日。誰であっても同じです」'), { add: { trust: 5 }, points: 10 }),
      pick('early', 'n.midnight', T('「好，今天就解除。」', '"All right. We\'ll lift it today."', '「分かりました。今日解除します」'), { set: { held: 0 } }),
      pick('extra', 'n.midnight', T('「保險起見，再多關一週。」', '"To be safe, another week."', '「念のため、もう一週間延ばしましょう」'), { add: { trust: -15 } }),
    ], { mood: 'tension', show: ['x.count'] }),
    'n.midnight': scene(T(
      '6 月 6 日深夜。白板上的格子只剩最後一個。\n\n這二十幾天，全台灣沒有任何人因為這件事生病。明天的新聞大概只有一小段。防疫就是這樣，做得好的時候，看起來像什麼都沒有發生。',
      `Late on 6 June. One square is left on the whiteboard.\n\nIn these weeks nobody in Taiwan has fallen ill because of this. Tomorrow it will get a few lines in the news at most. That is what this work is like. When it goes well, it looks as if nothing happened.`,
      '6月6日の深夜。ホワイトボードのマスは、残り一つです。\n\nこの数週間、この件で病気になった人は、台湾に一人もいません。明日のニュースでは、ほんの数行でしょう。防疫とはそういうものです。うまくいったときほど、何も起きなかったように見えます。'),
    [
      pick('seven', 'e.seventh', DAWN, { requires: [gte('trust', 70), gte('held', 1)] }),
      pick('plain', 'e.lines', DAWN, { requires: [gte('trust', 40), lt('trust', 70), gte('held', 1)] }),
      pick('cold', 'e.next', DAWN, { requires: [lt('trust', 40), gte('held', 1)] }),
      pick('lucky', 'e.lucky', DAWN, { requires: [lt('held', 1), gte('trust', 40)] }),
      pick('cold2', 'e.next', DAWN, { requires: [lt('held', 1), lt('trust', 40)] }),
    ], { mood: 'elegy' }),
    /* ---------- Endings ---------- */
    'e.seventh': ending('e.seventh', 'triumphant', T('六月七日，晴', 'The Seventh of June, Fine', '六月七日、晴れ'), T(
      '午夜一過，最後一格打了勾。沒有掌聲，因為護理站規定晚上要安靜。\n\n早上，一位旅客走出醫院大門，沒有人認出來。這正是你們二十幾天來最想做到的事。\n\n你寄出最後一封國際通報，收件人是世界衛生組織和對方國家的窗口。主旨欄只有四個字：健康，結案。',
      `Just after midnight the last square is ticked. There is no applause: the nurses' station is meant to be quiet at night.\n\nIn the morning a traveller walks out of the hospital gate and nobody recognises them. For more than three weeks that is what all of you were trying to achieve.\n\nYou send one last international message, to WHO and to the desk in the traveller's country. The subject line reads: Well. Case closed.`,
      '午前零時を過ぎ、最後のマスに印がつきました。拍手はありません。夜のナースステーションは静かにする決まりです。\n\n朝、一人の旅行者が病院の門を出ていきます。気づく人はいません。それこそ、あなたたちが三週間余りかけて目指したことでした。\n\nWHOと相手国の窓口に、最後の国際連絡を送ります。件名は短く、「健康、終了」。'), [fx('trust', 5), fx('clusterDetectionDays', -2)]),
    'e.lines': ending('e.lines', 'bittersweet', T('新聞最後三行', 'The Last Three Lines of the News', 'ニュースの最後の三行'), T(
      '人平安離開，社區平安無事。報導的最後三行提到你們，其中一行把單位名稱寫錯了。\n\n檢討會上，你在「可以更好」那一欄寫下：第一通電話。',
      `The traveller leaves in good health and the community is safe. The last three lines of the report mention all of you. One of them gets the name of the office wrong.\n\nAt the review, under "could be better", you write: the first telephone call.`,
      '旅行者は元気に去り、地域も無事です。記事の最後の三行に、あなたたちのことが載りました。うち一行は、部署の名前を間違えています。\n\n振り返りの会議で、「改善できる点」の欄にこう書きました。最初の電話。'), [fx('trust', 2)]),
    'e.lucky': ending('e.lucky', 'pyrrhic', T('運氣也是一種防疫物資', 'Luck Is Also a Supply Item', '運も防疫物資のうち'), T(
      '什麼事都沒有發生。長官說，你看，沒事吧。\n\n你沒有回答。你想起國外那幾位在檢疫後段才驗出陽性的人。這次剩下的那幾天是空白的，但你永遠不會知道，是因為真的沒事，還是因為沒有人去看。\n\n運氣用掉了，倉庫裡沒有第二箱。',
      `Nothing happened. You see, says a superior, it was fine.\n\nYou do not answer. You are thinking of the people abroad who tested positive only late in their quarantine. The remaining days are blank this time, and you will never know whether that is because all was well or because nobody looked.\n\nThe luck has been used up, and there is no second box in the store.`,
      '何も起きませんでした。ほら、大丈夫だったでしょう、と上司が言います。\n\nあなたは答えません。検疫の後半になって陽性が分かった、海外の人たちのことを考えています。今回、残りの日々は空白のままです。本当に何もなかったのか、誰も見なかっただけなのか、知るすべはもうありません。\n\n運は使い切りました。倉庫に、二箱目はありません。'), [fx('clusterDetectionDays', 2)]),
    'e.next': ending('e.next', 'grim', T('下一通沒有人接的電話', 'The Next Call, Unanswered', '次の、つながらない電話'), T(
      '沒有人被感染。以流行病學來說，這是成功。\n\n三個月後，另一個國家通報了另一位接觸者。你撥了電話，響了很久。後來對方傳來一則訊息：「我看過你們上次怎麼對待那個人。」\n\n病毒沒有傳開。傳開的是這件事。',
      `Nobody was infected. In epidemiological terms this is a success.\n\nThree months later another country reports another contact. You dial, and it rings for a long time. Then a message arrives: "I saw how you treated the last one."\n\nThe virus did not spread. That did.`,
      '感染した人はいません。疫学の上では成功です。\n\n三か月後、別の国から別の接触者の連絡が入ります。電話をかけると、長く鳴り続けました。やがて一通のメッセージが届きます。「前の人をどう扱ったか、見ていました」\n\nウイルスは広がりませんでした。広がったのは、そのことでした。'), [fx('trust', -6)]),
  },
  exhibits: {
    'x.facts': table(T('通知內容摘要', 'What the notification says', '通知の要点'),
      [T('項目', 'Item', '項目'), T('內容', 'Detail', '内容')], [
        [T('下船', 'Left the ship', '下船'), T('4 月 24 日，聖赫勒拿島', '24 April, Saint Helena', '4月24日、セントヘレナ島')],
        [T('最後暴露', 'Last exposure', '最後の曝露'), T('4 月 25 日', '25 April', '4月25日')],
        [T('入境台灣', 'Arrived in Taiwan', '台湾入国'), T('5 月 7 日', '7 May', '5月7日')],
        [T('接獲通知', 'Notification received', '通知の受領'), T('5 月 13 日', '13 May', '5月13日')],
        [T('症狀', 'Symptoms', '症状'), T('無', 'None', 'なし')],
        [T('風險分類', 'Risk category', 'リスク区分'), T('高風險接觸者，觀察 42 天', 'High-risk contact, 42 days of observation', '高リスク接触者、42日間の観察')],
      ]),
    'x.lab': table(T('第一次檢驗，5 月 14 日', 'First round of tests, 14 May', '一回目の検査、5月14日'),
      [T('檢驗', 'Test', '検査'), T('結果', 'Result', '結果')], [
        [T('安地斯病毒 PCR', 'Andes virus PCR', 'アンデスウイルスPCR'), T('陰性', 'Negative', '陰性')],
        [T('血清 IgM', 'Serum IgM', '血清IgM'), T('陰性', 'Negative', '陰性')],
        [T('血清 IgG', 'Serum IgG', '血清IgG'), T('陰性', 'Negative', '陰性')],
      ], T('檢體：血液、尿液、唾液、鼻咽。', 'Specimens: blood, urine, saliva, nasopharynx.', '検体：血液、尿、唾液、鼻咽頭。')),
    'x.rules': doc(T('加強型自主健康管理', 'Enhanced self-health management', '強化型の自主健康管理'), T(
      '期限：至 6 月 6 日，自最後暴露日起 42 天。\n\n地點：醫院單人病室。\n\n每日：量體溫，注意呼吸道與手部衛生。\n\n每週：採檢一次。\n\n外出：戴 N95 口罩，限院內空曠處。不得搭乘大眾運輸，不得進入人潮擁擠場所。\n\n罰則：違反者依《傳染病防治法》處新台幣 6 萬至 30 萬元罰鍰。',
      'Until: 6 June, 42 days from the last exposure.\n\nWhere: a single hospital room.\n\nDaily: temperature; respiratory and hand hygiene.\n\nWeekly: one round of tests.\n\nOutside the room: N95 mask, open areas of the hospital grounds only. No public transport, no crowded places.\n\nPenalty: a fine of NT$60,000 to NT$300,000 under the Communicable Disease Control Act.',
      '期限：6月6日まで。最後の曝露から42日間。\n\n場所：病院の個室。\n\n毎日：検温、呼吸器衛生と手指衛生。\n\n毎週：検査を一回。\n\n外出：N95マスクを着け、院内の開けた場所に限る。公共交通機関と人混みは不可。\n\n罰則：違反した場合は伝染病防治法により6万〜30万台湾ドルの罰金。')),
    'x.two': table(T('兩種漢他', 'Two kinds of hanta', '二つのハンタ'),
      [T('項目', 'Item', '項目'), T('本土病例', 'Domestic case', '国内例'), T('船上的病毒', 'Virus on the ship', '船のウイルス')], [
        [T('傳染來源', 'Source', '感染の経路'), T('鼠類咬傷或排泄物', 'Rodent bites or droppings', 'ネズミの咬傷や排泄物'), T('鼠類，以及密切接觸的病人', 'Rodents, and patients in close contact', 'ネズミ、および密接に接した患者')],
        [T('人傳人', 'Between people', '人から人へ'), T('沒有已知紀錄', 'Not known', '知られていない'), T('有限度', 'Limited', '限定的')],
        [T('要處理的', 'What to act on', '対策の相手'), T('環境、捕鼠、廚餘', 'Surroundings, trapping, food waste', '環境、捕獲、生ごみ'), T('接觸者與 42 天', 'Contacts, for 42 days', '接触者、42日間')],
        [T('宿主在台灣', 'Host present in Taiwan', '宿主の台湾での生息'), T('有', 'Yes', 'あり'), T('沒有', 'No', 'なし')],
      ]),
    'x.count': timeline(T('四次採檢', 'Four rounds of tests', '四回の検査'), [
      [T('5 月 14 日，第 19 天', '14 May, day 19', '5月14日、19日目'), T('陰性', 'Negative', '陰性')],
      [T('5 月 20 日，第 25 天', '20 May, day 25', '5月20日、25日目'), T('陰性', 'Negative', '陰性')],
      [T('5 月 27 日，第 32 天', '27 May, day 32', '5月27日、32日目'), T('陰性', 'Negative', '陰性')],
      [T('6 月 3 日，第 39 天', '3 June, day 39', '6月3日、39日目'), T('陰性', 'Negative', '陰性')],
    ]),
  },
  debrief: {
    history: T(
      '2026 年 5 月 13 日，疾管署經由《國際衛生條例》窗口接獲通知，一位曾搭乘該郵輪的旅客已於 5 月 7 日入境台灣，沒有症狀。這位旅客 4 月 24 日在聖赫勒拿島下船，最後暴露日為 4 月 25 日。疾管署當天安排就醫採檢，5 月 14 日結果全部陰性；5 月 15 日上午召開專家會議，下午舉行記者會，說明旅客將在醫院單人病室接受「加強型自主健康管理」至 6 月 6 日。由於沒有症狀且檢驗陰性，疾管署表示對社區沒有傳染風險，不公布足跡，也不揭露性別與年齡。\n\n旅客先後於 5 月 14 日、20 日、27 日與 6 月 3 日採檢，均為陰性，於 6 月 7 日解除管理，並由我方通知世界衛生組織與對方國家窗口。同一時期，疾管署於 5 月 19 日公布一例本土漢他病毒症候群，個案曾在工作時遭老鼠咬傷，與郵輪事件無關。',
      'On 13 May 2026 Taiwan CDC was told through the International Health Regulations channel that a traveller who had been on the cruise ship had entered Taiwan on 7 May, without symptoms. The traveller had left the ship at Saint Helena on 24 April and was last exposed on 25 April. Taiwan CDC arranged hospital tests the same day; on 14 May all were negative. An expert meeting on the morning of 15 May was followed by a press conference in the afternoon, which announced "enhanced self-health management" in a single hospital room until 6 June. As there were no symptoms and the tests were negative, Taiwan CDC said there was no risk to the community and published neither the traveller\'s movements nor their sex or age.\n\nTests on 14, 20 and 27 May and 3 June were all negative. The measures ended on 7 June, and Taiwan informed WHO and the traveller\'s country. In the same weeks, on 19 May, Taiwan CDC announced a domestic case of hantavirus syndrome in a man bitten by a rat at work, unconnected with the ship.',
      '2026年5月13日、台湾CDCは国際保健規則の窓口を通じ、当該クルーズ船に乗っていた旅行者が5月7日に入国し、症状はないとの通知を受けました。この旅行者は4月24日にセントヘレナ島で下船し、最後の曝露は4月25日です。台湾CDCはその日のうちに病院での検査を手配し、5月14日に結果はすべて陰性と判明しました。15日午前に専門家会議、午後に記者会見を開き、6月6日まで病院の個室で「強化型の自主健康管理」を行うと説明します。無症状で検査も陰性のため、地域への感染リスクはないとして足取りは公表せず、性別と年齢も明かしませんでした。\n\n5月14日、20日、27日、6月3日の検査はすべて陰性で、6月7日に管理が解除され、台湾側からWHOと相手国の窓口に連絡しました。同じ時期の5月19日、台湾CDCは仕事中にネズミに咬まれた人の国内のハンタウイルス症候群を一例公表しています。クルーズ船の事例とは無関係です。'),
    lessons: [
      T('觀察期從最後暴露日起算，不是入境日，也不是收到公文那天。', 'Count from the last exposure, not from arrival and not from the day the letter came.', '観察期間は最後の曝露から数えます。入国日でも、文書が届いた日でもありません。'),
      T('潛伏期內的陰性只代表今天。所以要定期再驗，也要把期限走完。', 'A negative during incubation speaks only for today. That is why tests are repeated and the period is seen through.', '潜伏期間中の陰性は、今日のことしか示しません。だから検査を繰り返し、期間を最後まで全うします。'),
      T('公布足跡是為了找到有風險的人。沒有這種人的時候，公布只剩下傷害。', 'A route is published to find people at risk. When there are none, only the harm remains.', '足取りの公表は、リスクのある人を見つけるためのものです。そうした人がいなければ、残るのは害だけです。'),
      T('怎麼對待這一位，決定下一位願不願意接電話。', 'How this traveller is treated decides whether the next one answers the telephone.', 'この一人への接し方が、次の人が電話に出てくれるかどうかを決めます。'),
      T('台灣本土的漢他風險在鼠類活動的地方：不讓鼠來、不讓鼠住、不讓鼠吃。', 'Taiwan\'s own hantavirus risk is where rodents are: don\'t let them in, don\'t let them stay, don\'t let them eat.', '台湾国内のハンタのリスクは、ネズミのいる場所にあります。来させない、住まわせない、食べさせない。'),
    ],
    sources: [
      '衛生福利部疾病管制署：國際郵輪發生漢他病毒安地斯型群聚事件（2026 年 5 月 7 日）',
      '衛生福利部：郵輪乘客在台四次採檢均為陰性，解除加強型自主健康管理（2026 年 6 月 7 日）',
      '衛生福利部疾病管制署：新增漢他病毒症候群確定病例（2026 年 5 月 3 日、5 月 19 日）',
      '公視新聞網、聯合報、台視新聞：5 月 15 日記者會報導',
      'WHO. Disease Outbreak News 2026-DON601, DON604 (May 2026)',
    ],
    dramatized: T(
      '玩家角色、所有對話、電話內容、專家會議的爭論、過期餅乾、三份表格、群組謠言、防火巷的里長與住戶、足跡被公開後的發展，以及所有結局，都是創作。真實事件中，疾管署沒有公布足跡，也沒有提早解除或延長觀察。那位旅客是真實的一般民眾，遊戲不描寫其言行，並略去國籍；醫院名稱從未公開。本土病例的防火巷場景為衛教用途的虛構，不是該個案的實際環境。',
      'The player, all dialogue, the telephone call, the argument at the expert meeting, the expired snacks, the three copies of the form, the chat-group rumour, the neighbourhood chief and residents of the alley, what follows when the route is published, and every ending are invented. In reality Taiwan CDC did not publish the route and neither shortened nor extended the observation. The traveller is a real private person; the game does not portray anything they said or did and leaves out their nationality. The hospital was never named. The alley is a health-education scene, not the actual surroundings of the domestic case.',
      'プレイヤー、すべての会話、電話の内容、専門家会議での議論、期限切れのスナック、三部の書類、グループチャットの噂、路地の里長と住民、足取りを公表した場合の展開、すべての結末は創作です。実際には台湾CDCは足取りを公表せず、観察期間の短縮も延長もしていません。旅行者は実在の一般の方なので、本作はその言動を描かず、国籍も省いています。病院名は公表されていません。路地の場面は衛生教育のための創作で、国内例の実際の環境ではありません。'),
  },
};
