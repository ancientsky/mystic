// Field investigations V: healthcare-associated infections, imported fever at the border,
// unexplained deaths, and the outbreaks that turn out not to be infectious at all.
import { E, C } from '../dsl.js';

export const FIELD_HAI = [
  E('fd_hc_cre_ward', '1-6', 'contact', { pov: 'epi_physician', tags: 'hai cre', w: 1.3 },
    ['同一台超音波探頭', 'The same ultrasound probe', '同じ超音波のプローブ'],
    ['加護病房三個月內六株抗碳青黴烯腸桿菌，定序顯示高度相似。三位病人不同房、不同班別、不同護理師。\n\n我們把每一位病人的每一項檢查畫成時間軸。重疊的是一台床邊超音波，三次都在同一天下午。探頭的清消紀錄，寫到上個月為止。',
      'Six carbapenem-resistant isolates in an intensive care unit in three months, and sequencing says they are close relatives. The patients were in different rooms, on different shifts, with different nurses.\n\nWe draw every procedure for every patient on one timeline. What overlaps is a bedside ultrasound, three times on the same afternoon. The probe\'s disinfection log stops at the end of last month.',
      '集中治療室で三か月に六株のカルバペネム耐性腸内細菌。解析では互いによく似ています。患者は部屋も、勤務帯も、担当看護師も違います。\n\n一人ひとりの処置をすべて時系列に描きました。重なったのはベッドサイドの超音波で、三回とも同じ日の午後。プローブの消毒記録は、先月末で止まっていました。'],
    [
      C('timeline', ['把所有處置畫成時間軸，找共同的那一項', 'Draw every procedure on one timeline and find what is shared', 'すべての処置を時系列に並べ、共通する一つを探す'], ['不是人，是一台機器', 'Not a person. A machine', '人ではなく、機械でした'], 'data+7 asc:14@t hcw+.01@t', { sets: 'fd_shared_device' }),
      C('cohort', ['先分艙分流與主動篩檢，再找原因', 'Cohort and screen actively first, and look for the cause afterwards', '先に区分けと積極的な監視培養、原因探しは後で'], ['新個案停了。原因兩週後才找到', 'New cases stop. The cause is found two weeks later', '新規はやみました。原因がわかったのは二週間後です'], 'asc:21@t data+4 supply-2'),
      C('hands', ['加強洗手稽核', 'Step up hand-hygiene audits', '手指衛生の監査を強化する'], ['洗手率從七成二變成九成一。菌還在', 'Compliance goes from 72 to 91 per cent. The organism stays', '手洗いの遵守率は七十二％から九十一％へ。菌は残りました'], 'npi:wash:2:21@t data+1 p(.4){seed+6@t}'),
    ]),

  E('fd_hc_scope', '1-6', 'contact', { pov: 'investigator', tags: 'hai endoscope', w: 1.2 },
    ['內視鏡的乾燥櫃', 'The drying cabinet', '内視鏡の乾燥庫'],
    ['四位做過同一支十二指腸鏡的病人，培養出同一株菌。清洗流程紙本紀錄完美。\n\n我請他們現場做一次給我看。前面都對，最後一步，鏡子還有點濕就掛進櫃子，櫃子的風扇壞了三個月，報修單在抽屜裡。沒有人在紀錄上造假，紀錄上沒有「乾燥」這一欄。',
      'Four patients who had the same duodenoscope grow the same organism. The reprocessing log is perfect on paper.\n\nI ask them to do one in front of me. Everything is right until the last step: the scope goes into the cabinet still slightly wet, the cabinet\'s fan has been broken for three months, and the repair request is in a drawer. Nobody falsified the log. The log has no column for drying.',
      '同じ十二指腸鏡を使った四人の患者から、同じ菌が出ました。洗浄の記録は、紙の上では完璧です。\n\n目の前で一回やってもらいました。最後まで正しい。ただ最後、少し濡れたまま乾燥庫に掛けます。その庫の送風機は三か月前から壊れていて、修理の依頼書は引き出しの中。誰も記録を偽っていません。記録に「乾燥」の欄がないのです。'],
    [
      C('watch', ['請他們現場操作一次，從頭看到尾', 'Ask to watch one done, start to finish', '最初から最後まで、実際にやってもらう'], ['紙上看不到的，二十分鐘就看到了', 'What paper hid, twenty minutes showed', '紙では見えないことが、二十分で見えました'], 'data+7 hcw+.02@t', { sets: 'fd_watch_it' }),
      C('column', ['建議加上乾燥與維修的欄位，並列管報修', 'Add drying and maintenance columns, and track repair requests', '乾燥と保守の欄を加え、修理依頼を管理する'], ['抽屜裡還有另外十一張', 'There are eleven more requests in that drawer', '引き出しには、ほかに十一枚ありました'], 'data+5 asc:14@t'),
      C('audit', ['調閱三個月紀錄', 'Pull three months of records', '三か月分の記録を取り寄せる'], ['三百二十頁，每一頁都是打勾', 'Three hundred and twenty pages of ticks', '三百二十ページ、すべてに印がついています'], 'data+2 burn+2'),
    ]),

  E('fd_hc_needlestick', '1-6', 'contact', { pov: 'health_nurse', tags: 'hai needlestick', w: 1.2 },
    ['她兩小時後才說', 'She says so two hours later', '彼女が言ったのは二時間後'],
    ['護理師針扎，來源病人 C 型肝炎陽性。她在交完班、整理完車、照顧完最後一位病人之後，才到我這裡來。\n\n「我想說等一下再說，就忘了。」她手上有一個 OK 繃。我們的流程文件有十一頁，第一句是「立即通報」。',
      'A nurse has a needlestick; the source patient is hepatitis C positive. She comes to me after handover, after restocking the trolley, after settling the last patient.\n\n"I meant to say later and forgot." There is a plaster on her finger. Our protocol runs to eleven pages, and the first line says "report immediately."',
      '看護師が針刺し事故。もとの患者はC型肝炎陽性です。彼女が来たのは、申し送りを終え、カートを片づけ、最後の患者を看終わってからでした。\n\n「あとで言おうと思って、忘れました」。指にばんそうこうが一枚。手順書は十一ページあり、最初の一行は「直ちに報告」です。'],
    [
      C('why', ['問她為什麼不能立即通報，改流程不改人', 'Ask why reporting at once is impossible, and change the process not the person', 'なぜ直ちに報告できないのかを聞き、人ではなく手順を変える'], ['因為通報要離開病房二十分鐘，而那時候只有她一個人', 'Because reporting means twenty minutes off the ward, and she was alone', '報告には病棟を二十分空ける必要があり、そのとき彼女は一人だったからです'], 'data+6 hcw+.03@t', { cost: [1, 0], sets: 'fd_change_process' }),
      C('follow', ['先安排基線抽血與追蹤時程', 'Arrange baseline bloods and a follow-up schedule first', 'まず基準の採血と追跡の日程を組む'], ['十二週後陰性。她那天哭了，在更衣室', 'Negative at twelve weeks. She cried that day, in the changing room', '十二週後に陰性。あの日、更衣室で泣いていました'], 'data+4 hcw+.01@t tx:14@t'),
      C('retrain', ['安排全院重新教育訓練', 'Schedule refresher training for the whole hospital', '病院全体で再教育を行う'], ['第二季，通報數字下降了。扎針的次數沒有', 'Reports fall in the next quarter. The number of needlesticks does not', '翌期、報告件数は減りました。針刺しの件数は、減っていません'], 'data-1 burn+2 hcw-.01@t'),
    ]),

  E('fd_bd_toc', '0-4', 'any', { pov: 'quarantine_officer', tags: 'border toc imported-fever', w: 1.5 },
    ['旅遊史的那一格', 'The travel box', '渡航歴の欄'],
    ['機場攔下一位發燒旅客，從西非轉機回來。TOCC：旅遊史、職業、接觸史、群聚。問的順序會改變答案。\n\n「您這趟去了哪些國家？」他說日本。再問轉機，他才說還有杜拜。再問過去二十一天，他說兩週前在奈及利亞工作，住在鄉下，附近有人發燒過世。',
      'A febrile traveller is stopped at the airport, arriving via a connection from West Africa. Travel, occupation, contacts, clusters. The order of the questions changes the answers.\n\n"Which countries did you visit?" Japan. Asked about transfers, he adds Dubai. Asked about the last twenty-one days, he says he was working in Nigeria two weeks ago, living in a village where someone died of a fever.',
      '空港で発熱した旅客を止めました。西アフリカからの乗り継ぎです。渡航歴、職業、接触歴、集団。聞く順序で答えが変わります。\n\n「どの国に行きましたか」。日本、と答えます。乗り継ぎを聞くと、ドバイも、と。過去二十一日を聞くと、二週間前はナイジェリアで働き、村に住んでいて、近所で熱を出して亡くなった人がいた、と話しました。'],
    [
      C('21', ['改問「過去二十一天，每一天你在哪裡睡覺」', 'Ask instead: where did you sleep each of the last twenty-one days', '「過去二十一日、毎晩どこで寝ましたか」と聞く'], ['這一句，問出了三個國家', 'That one sentence turns up three countries', 'この一言で、三つの国が出てきました'], 'data+7 surv.border+1', { sets: 'fd_21_nights' }),
      C('isolate', ['依高危險病原流程，先安置再問', 'Follow the high-consequence pathway: place him safely, then ask', '高リスク病原体の手順に従い、まず安全に収容してから聞く'], ['負壓隔離，兩小時後，瘧疾塗片陽性', 'Negative-pressure isolation; two hours later the malaria film is positive', '陰圧隔離。二時間後、マラリアの塗抹が陽性でした'], 'data+5 trust+.02@t supply-2', { sets: 'fd_21_nights' }),
      C('quick', ['依申報單上的國家判斷', 'Go by the countries on the declaration form', '申告書に書かれた国で判断する'], ['申報單上，只有日本', 'The form says only Japan', '申告書には、日本としか書かれていません'], 'data-3 p(.4){seed+4@h}'),
    ]),

  E('fd_bd_malaria', '0-5', 'vector', { pov: 'epi_physician', tags: 'malaria imported', w: 1.3 },
    ['最常被忘記的那個病', 'The disease most often forgotten', '最も忘れられる病気'],
    ['一位從東非回來的工程師，發燒三天，急診診斷「病毒感染」，回家。第五天再來，意識不清。\n\n惡性瘧可以在幾天內致命，而診斷只需要一張血液抹片與一個念頭。那個念頭是：發燒的人從哪裡回來。',
      'An engineer back from East Africa, three days of fever, diagnosed in the emergency department as a viral illness and sent home. On day five he returns confused.\n\nFalciparum malaria can kill within days, and the diagnosis takes one blood film and one thought. The thought is: where has this febrile person come back from.',
      '東アフリカから戻った技術者。三日間の発熱で救急を受診し「ウイルス感染」と言われ帰宅。五日目、意識が混濁して再来しました。\n\n熱帯熱マラリアは数日で命を奪いますが、診断に必要なのは血液塗抹一枚と、一つの思いつきです。その思いつきとは、この発熱の人はどこから帰ってきたか、です。'],
    [
      C('poster', ['做一張「發燒＋旅遊史」的提醒，發給急診與診所', 'Make a "fever plus travel" reminder for emergency departments and clinics', '「発熱＋渡航歴」の注意喚起を作り、救急と診療所に配る'], ['三個月內，兩例在第一天就驗了抹片', 'In three months two cases get a film on day one', '三か月で二例、初日に塗抹検査が行われました'], 'data+5 surv.sentinel+1 tx:21@r', { sets: 'fd_fever_travel' }),
      C('lab', ['確認各醫院都能二十四小時做抹片', 'Make sure every hospital can do a film around the clock', 'どの病院でも二十四時間、塗抹ができるようにする'], ['兩家不行。其中一家在機場旁邊', 'Two cannot. One of them is beside the airport', '二か所は不可でした。うち一つは空港のすぐそばです'], 'data+6 surv.labnet+1', { cost: [1, 0] }),
      C('case', ['只處理這一例', 'Deal with this one case', 'この一例だけ対応する'], ['他活下來了。下一位在三個月後', 'He survives. The next one comes three months later', '彼は助かりました。次の患者は三か月後に来ます'], 'tx:7@t data+1'),
    ]),

  E('fd_ud_autopsy', '1-6', 'any', { pov: 'epi_physician', tags: 'unexplained-death forensics', w: 1.4 },
    ['檢體要留多久', 'How long to keep the specimen', '検体をどれだけ残すか'],
    ['兩位年輕人，一週內猝死，沒有慢性病，死因不明。家屬不願意解剖。\n\n如果什麼都不做，三天後檢體就沒有了。可以先做的，是在家屬同意的範圍內保留血液、組織與鼻咽檢體，並且把它們分成兩份：一份現在驗，一份留著等我們想到要驗什麼。',
      'Two young people dead within a week, with no chronic illness and no cause found. The families do not want a post-mortem.\n\nDo nothing and in three days the specimens are gone. What can be done within what the families agree to is to keep blood, tissue and a swab, and to split each: one half tested now, one half kept for the test we have not thought of yet.',
      '一週間のうちに若い人が二人、持病もなく急死しました。死因は不明。遺族は解剖を望みません。\n\n何もしなければ、三日で検体は失われます。遺族の同意の範囲でできるのは、血液、組織、鼻咽頭の検体を残し、二つに分けること。半分は今調べ、半分は、まだ思いついていない検査のために取っておきます。'],
    [
      C('split', ['分成兩份，一份現在驗，一份冷凍保存', 'Split each specimen: test one half, freeze the other', '検体を二つに分け、半分は検査、半分は凍結保存'], ['十九天後，第三例出現，冷凍那一份救了整件事', 'Nineteen days later a third case appears, and the frozen half saves the investigation', '十九日後に三例目。凍結しておいた半分が、すべてを救いました'], 'data+7 surv.genomics+1', { sets: 'fd_split_specimen' }),
      C('talk', ['與家屬談：不是追究，是為了其他人', 'Talk to the families: not to apportion blame, but for other people', '遺族と話す。責任のためではなく、ほかの人のために'], ['其中一家同意了有限度的檢查', 'One family agrees to a limited examination', '一家は、限られた範囲の検査に同意しました'], 'data+5 trust+.02@t', { sets: 'fd_split_specimen' }),
      C('close', ['尊重家屬，結案', 'Respect the families and close the file', '遺族の意思を尊重し、終結とする'], ['第三例出現時，我們從零開始', 'When the third case comes, we start from nothing', '三例目が出たとき、私たちは何も持っていませんでした'], 'trust+.01@t data-4 p(.5){seed+8@r}'),
    ]),

  E('fd_ud_cluster', '1-6', 'any', { pov: 'centre_director', tags: 'unexplained-cluster craft', w: 1.4 },
    ['三個人，不認識', 'Three people who do not know each other', '互いに知らない三人'],
    ['三位病人，同一種罕見的臨床表現，分別在三個縣市。沒有共同的餐廳、沒有共同的旅遊史、沒有共同的親友。\n\n唯一共同的，是三個人的工作都要用到同一種清潔劑；也可能這只是巧合，因為那種清潔劑到處都有。真正的群聚和假的群聚，在最初幾天長得一模一樣。',
      'Three patients with the same unusual presentation, in three different counties. No shared restaurant, no shared travel, no shared family.\n\nThe one thing they share is a cleaning product used in all three jobs — which may mean nothing, since the product is everywhere. In the first days a real cluster and a coincidence look exactly alike.',
      '同じ珍しい臨床像の患者が三人、三つの県市に分かれています。共通の飲食店も、渡航歴も、知人もありません。\n\n唯一共通するのは、三人の仕事で同じ洗浄剤を使っていること。もっとも、その製品はどこにでもあります。本物の集団発生と、偶然の一致は、最初の数日、まったく同じ顔をしています。'],
    [
      C('hypo', ['同時追三條假說：化學、感染、通報偏差', 'Run three hypotheses at once: chemical, infectious, reporting artefact', '三つの仮説を同時に追う。化学物質、感染、報告の偏り'], ['第三條最先出局，而它本來最省事', 'The third is eliminated first, and it was the comfortable one', '三つ目が最初に消えました。いちばん楽な説明だったのに'], 'data+7 burn+2', { sets: 'fd_three_hypotheses' }),
      C('denom', ['先算分母：全國這種表現平常有幾例', 'Get the denominator: how many such cases are there normally', 'まず分母を出す。この臨床像は、ふだん全国に何例あるのか'], ['平常一年兩例。這個月三例', 'Normally two a year. Three this month', 'ふだんは年に二例。今月は三例です'], 'data+6 surv.sentinel+1', { sets: 'fd_three_hypotheses' }),
      C('product', ['直接鎖定清潔劑', 'Go straight for the cleaning product', '洗浄剤に的を絞る'], ['十天後，第四例是一位退休的老師', 'Ten days later the fourth case is a retired teacher', '十日後、四例目は退職した教師でした'], 'data+1 econ-.001@r'),
    ]),

  E('fd_mi_carbon', '1-5', 'any', { pov: 'investigator', months: [11, 2], tags: 'mimic carbon-monoxide', w: 1.3 },
    ['六個人，同一棟樓，不是傳染病', 'Six people, one building, not an infection', '六人、同じ建物、感染症ではない'],
    ['冬天，一棟老公寓六個人同時頭痛、噁心、想吐，有人暈倒。通報單上寫「疑似群聚感染」。\n\n到了現場，我注意到三件事：症狀都在室內發生、出門就好、而且沒有人發燒。浴室的熱水器裝在陽台，陽台加了鋁窗。',
      'Winter, an old apartment block, six people with headache and nausea at the same time; one has fainted. The notification says "suspected infectious cluster."\n\nOn site I notice three things: the symptoms begin indoors, improve outdoors, and nobody has a fever. The water heater is on the balcony, and the balcony has been glazed in.',
      '冬、古い集合住宅で六人が同時に頭痛と吐き気、一人は失神しました。届出には「集団感染の疑い」と書かれています。\n\n現場で三つに気づきます。症状は屋内で始まり、外に出ると軽くなり、誰も熱がない。給湯器はベランダにあり、そのベランダはサッシで囲われていました。'],
    [
      C('open', ['當場開窗、關閉熱水器、請消防與燃氣單位到場', 'Open the windows, shut the heater off, call the fire service and the gas inspectorate', 'その場で窓を開け、給湯器を止め、消防とガスの担当を呼ぶ'], ['偵測器顯示的數字，讓現場所有人都安靜下來', 'The reading silences everyone in the room', '測定値を見て、その場の全員が黙りました'], 'data+6 trust+.03@t', { sets: 'fd_not_infectious' }),
      C('three', ['記住這三個問題：室內？離開就好？有沒有發燒？', 'Remember the three questions: indoors, better outside, any fever?', '三つの問いを覚える。屋内か、外に出ると軽くなるか、熱はあるか'], ['這三個問題，後來又用上了兩次', 'Those three questions get used twice more that winter', 'この三つの問いは、その冬さらに二度使われました'], 'data+5 asc:14@r', { sets: 'fd_not_infectious' }),
      C('swab', ['先採檢送驗，照群聚流程走', 'Swab everyone and follow the cluster protocol', '検体を採り、集団感染の手順どおりに進める'], ['採檢的時候，樓上又有兩個人倒下', 'While we swab, two more collapse upstairs', '検体を採っている間に、上の階でさらに二人倒れました'], 'data-3 burn+2 trust-.03@t'),
    ]),

  E('fd_mi_pesticide', '1-5', 'any', { pov: 'epi_physician', months: [3, 10], tags: 'mimic pesticide', w: 1.2 },
    ['田邊的那一家人', 'The family beside the field', '畑のそばの一家'],
    ['四個人，噁心、流口水、瞳孔縮小。急診懷疑食物中毒。\n\n但是他們的症狀，比較像膽鹼酯酶被抑制。隔壁田昨天下午噴藥，風向朝他們家，而他們家的窗戶整天開著。這一題如果當成傳染病處理，會錯過解毒劑的時間。',
      'Four people with nausea, drooling and small pupils. The emergency department suspects food poisoning.\n\nBut the picture looks more like inhibited cholinesterase. The field next door was sprayed yesterday afternoon, the wind blew towards the house and the windows were open all day. Treat this as an infection and the window for the antidote closes.',
      '四人が吐き気、よだれ、縮瞳。救急は食中毒を疑っています。\n\nしかしこの像は、コリンエステラーゼの阻害に近いものです。隣の畑では昨日の午後に農薬が散布され、風はこの家のほうへ、窓は一日じゅう開いていました。感染症として扱えば、解毒薬の時機を逃します。'],
    [
      C('antidote', ['立刻提醒臨床考慮中毒與解毒劑', 'Tell the clinicians at once to consider poisoning and the antidote', '直ちに臨床に、中毒と解毒薬の検討を伝える'], ['四個人當晚都醒了', 'All four are awake that night', '四人とも、その夜のうちに目を覚ましました'], 'data+6 tx:7@t trust+.03@t', { sets: 'fd_antidote' }),
      C('notify', ['通知農業與環保單位處理噴灑與告知', 'Tell the agriculture and environment authorities about spraying and warnings', '農政と環境の部局に、散布と周知の問題を伝える'], ['那條路上還有三戶人家', 'There are three more households along that road', 'その道沿いには、あと三軒ありました'], 'data+4 local+2'),
      C('food', ['照食品中毒流程採檢', 'Sample as for food poisoning', '食中毒の手順で検体を採る'], ['檢驗全陰性，報告在第九天出來', 'All negative; the report comes on day nine', 'すべて陰性。報告は九日目に出ました'], 'data-2 burn+1'),
    ]),

  E('fd_mi_metal', '1-5', 'any', { pov: 'investigator', tags: 'mimic heavy-metal', w: 1.1 },
    ['那鍋藥草', 'The pot of herbs', 'あの薬草の鍋'],
    ['三位親戚陸續腹痛、貧血、手麻。醫師問我是不是某種感染。\n\n他們共同吃的是一種「自己配」的藥草粉，來源不明，親戚從別人那裡分來的。重金屬中毒也會群聚，也有潛伏期，也會因為「大家都吃了同一個東西」而被當成傳染病。',
      'Three relatives, one after another, with abdominal pain, anaemia and numb hands. The doctor asks me whether it could be an infection.\n\nWhat they share is a home-mixed herbal powder of unknown origin, passed along from an acquaintance. Heavy-metal poisoning also clusters, also has a latency, and is also mistaken for an infection because "they all ate the same thing."',
      '親族三人が相次いで腹痛、貧血、手のしびれ。医師から「感染症ではないか」と問われました。\n\n共通しているのは、出どころのわからない「自家配合」の薬草の粉で、知人から分けてもらったものです。重金属中毒も集団で起き、潜伏期があり、「同じものを食べた」ために感染症と間違われます。'],
    [
      C('sample', ['送驗那包粉末，並追出其他分到的人', 'Send the powder for testing and find everyone else it was shared with', '粉を検査に出し、ほかに分けられた人を探す'], ['一共分給了九個家庭', 'It went to nine households in all', '全部で九世帯に配られていました'], 'data+6 asc:14@t', { sets: 'fd_trace_powder' }),
      C('ask', ['把「有沒有吃保健品或草藥」放進每一次問診', 'Put "any supplements or herbal remedies" into every interview', '「サプリや漢方薬を飲んでいるか」を毎回の問診に入れる'], ['那一季，又問出兩起', 'Two more turn up that quarter', 'その四半期に、さらに二件見つかりました'], 'data+5 surv.sentinel+1'),
      C('inf', ['先排除常見腸道病原', 'Rule out the common enteric pathogens first', 'まず一般的な腸管病原体を否定する'], ['都陰性。手麻的人變成四位', 'All negative. Now four people have numb hands', 'すべて陰性。手がしびれる人は四人になりました'], 'data+1 burn+2'),
    ]),

  E('fd_hc_dialysis_hcv', '1-6', 'contact', { pov: 'epi_physician', tags: 'hai dialysis', w: 1.2 },
    ['同一班、同一排床', 'Same session, same row', '同じ時間帯、同じ列'],
    ['透析室例行追蹤，三位原本陰性的病人轉為 C 型肝炎陽性。三位都是週二、週四的下午班，床位相鄰。\n\n透析機的管路是拋棄式，但是打針的推車、止血帶、酒精棉、以及放血壓計的那張小桌，是共用的。',
      'Routine follow-up in a dialysis unit finds three previously negative patients now hepatitis C positive. All three attend Tuesday and Thursday afternoons, in adjacent chairs.\n\nThe circuits are single use, but the injection trolley, the tourniquets, the alcohol swabs and the little table the blood-pressure cuff sits on are shared.',
      '透析室の定期検査で、これまで陰性だった三人がC型肝炎陽性になりました。三人とも火曜と木曜の午後、隣り合ったベッドです。\n\n回路は使い捨てですが、注射のカート、駆血帯、アルコール綿、そして血圧計を置く小さな台は共用でした。'],
    [
      C('trolley', ['觀察下午班兩小時，看推車怎麼走', 'Watch an afternoon session for two hours and follow the trolley', '午後の二時間を観察し、カートの動きを追う'], ['推車在三張床之間來回，手套換了兩次', 'The trolley goes between three chairs; gloves are changed twice', 'カートは三台の間を行き来し、手袋は二回しか替わりません'], 'data+7 hcw+.01@t', { sets: 'fd_watch_it' }),
      C('seq', ['送病毒定序確認是否同源', 'Sequence the virus to see whether they are the same', 'ウイルスを解析し、同一かどうかを確かめる'], ['同源。這一句話，讓討論從「有沒有」變成「怎麼發生」', 'The same. Now the discussion moves from "whether" to "how"', '同一でした。これで議論は「あったか」から「どう起きたか」に変わります'], 'data+6 surv.genomics+1', { cost: [1, 0] }),
      C('test', ['加密篩檢頻率', 'Screen more often', '検査の頻度を上げる'], ['下一季，再兩位', 'Two more next quarter', '翌期、さらに二人'], 'data+2 asc:14@t p(.4){seed+4@t}'),
    ]),

  E('fd_bd_lassa_suspect', '0-4', 'contact', { pov: 'quarantine_officer', tags: 'high-consequence border', w: 1.3 },
    ['可能是，也可能不是', 'It may be, and it may not', 'そうかもしれないし、そうでないかもしれない'],
    ['機場攔檢：西非返國、發燒、咽痛、牙齦出血。符合疑似高危險病原的條件，也完全符合另外五種常見的病。\n\n現在要做的決定是：以最高規格處置，代價是機組員、同班旅客與這座航廈的一個下午；或者先採檢等待，代價可能是別的東西。',
      'Stopped at the airport: back from West Africa, fever, sore throat, bleeding gums. It meets the criteria for a suspected high-consequence pathogen. It also fits five commoner illnesses perfectly.\n\nThe decision now: handle it at the highest level, at the cost of the crew, the other passengers and an afternoon of this terminal; or sample and wait, at a cost that may be something else.',
      '空港で止めました。西アフリカからの帰国、発熱、咽頭痛、歯肉出血。高リスク病原体の疑い基準に合致し、同時に、ありふれた五つの病気にも完全に合致します。\n\n決めるべきは、最高度の体制で扱い、乗務員と同乗者とこのターミナルの午後を代価にするか、検体を採って待ち、別の何かを代価にするか。'],
    [
      C('protocol', ['啟動高規格流程，同時向旅客誠實說明原因', 'Run the full protocol, and tell the passengers honestly why', '最高度の手順を起動し、同時に旅客に理由を正直に説明する'], ['四小時後是瘧疾。沒有人抱怨，因為有人一直在跟他們說話', 'Four hours later it is malaria. Nobody complains, because someone kept talking to them', '四時間後、マラリアと判明。誰も文句を言いません。ずっと誰かが説明していたからです'], 'data+5 trust+.03@h supply-3 econ-.001@h', { sets: 'fd_full_protocol' }),
      C('both', ['分流：病人高規格，接觸者先登記不管制', 'Split it: full precautions for the patient, contacts registered but not held', '分ける。患者は最高度、接触者は登録のみで拘束しない'], ['名單留下來了，後來沒有用到。這是最好的結果', 'The list is kept and never needed. That is the best outcome', '名簿は残り、使われずに終わりました。それが最良の結果です'], 'data+6 surv.border+1 trust+.01@h', { sets: 'fd_full_protocol' }),
      C('wait', ['先採檢，請他在家等結果', 'Sample him and send him home to wait', '検体を採り、自宅で結果を待ってもらう'], ['他搭了捷運、回了家，還去買了晚餐', 'He takes the metro, goes home, and buys dinner on the way', '彼は地下鉄に乗り、帰宅し、夕飯も買いました'], 'data+1 p(.35){seed+9@h trust-.04@h}'),
    ]),
];
