// Northern Region (Taoyuan, Hsinchu County and City, Miaoli): the main gate, the fabs and the Hakka hills.
// Recurring staff: Old Chao (night-shift quarantine officer), Sister Peng (Hakka investigator), Yun (interpreter). See cast.js.
import { E, C } from '../dsl.js';

export const REGIONAL_NORTH = [
  E('r_no_redeye', '0-5', 'any', { pov: 'quarantine_officer', r: 'north', c: 'TAO', cast: 'no_chao', tags: 'airport night-shift', w: 2 },
    ['紅眼班機，四點五十分', 'The red-eye, ten to five', '夜行便、午前四時五十分'],
    ['清晨四點五十到六點十分，十一班東南亞紅眼班機接連落地，三千人走過同一條長廊。老趙在紅外線儀後面站了二十九年，只叫航班號碼，不叫國名。「你看走路，」他教我，「發燒的人會走在最後面，或者最前面。」今天走在最前面的是一個抱孩子的母親，孩子的臉紅得像燈。她對我搖搖頭，像在說：拜託。',
      'From 4:50 to 6:10 in the morning, eleven red-eyes land from South-East Asia and three thousand people walk down one corridor. Old Chao has stood behind the thermal camera for twenty-nine years. He calls flights by number, never by country. "Watch how they walk," he teaches me. "People with a fever come last. Or first." Today the first is a mother carrying a child whose face glows like a lamp. She shakes her head at me, as if to say: please.',
      '午前四時五十分から六時十分まで、東南アジアからの夜行便が十一便続けて着陸し、三千人が同じ通路を歩きます。趙さんはサーモカメラの後ろに二十九年立ってきました。国名は言わず、便名だけで呼びます。「歩き方を見ろ。熱のある人は最後に来る。あるいは、いちばん前だ」。今朝の先頭は子どもを抱いた母親でした。子どもの顔は灯りのように赤い。母親は私に首を振りました。お願い、と言うように。'],
    [
      C('kneel', ['蹲下來，先量孩子，再問大人', 'Crouch down, see to the child first and question the mother later', 'しゃがんで、まず子どもを診て、質問は後にする'], ['老趙默默把她的行李推到旁邊', 'Old Chao quietly wheels her luggage aside', '趙さんは黙って荷物を脇に寄せました'], 'data+4 trust+.02@t asc:7@t', { sets: 'no_chao_taught' }),
      C('line', ['啟動後送，同班前後兩排全部留下', 'Send them to hospital and keep the nearby rows behind', '病院へ搬送し、前後二列の乗客に残ってもらう'], ['三十九個人看著她', 'Thirty-nine people look at her', '三十九人が彼女を見ています'], 'asc:14@t data+3 trust-.01@t burn+2'),
      C('wave', ['下一班已經到了，發健康聲明卡放行', 'The next flight is in; give her a health card and let her through', '次の便が着いた。健康カードを渡して通す'], ['她走得很快', 'She walks away quickly', '彼女は足早に去りました'], 'p(.35){seed+16@t}{data-1} burn-1'),
    ]),

  E('r_no_crew_van', '0-5', 'respiratory', { pov: 'investigator', r: 'north', c: 'TAO', tags: 'aircrew van', w: 1.5 },
    ['組員車的最後一排', 'The back row of the crew van', '乗務員送迎車の最後列'],
    ['貨機機師的外站飯店沒有問題，班機上戴著口罩，也沒有問題。問題在從機場到南崁那十八分鐘的組員車。九人座，坐滿，冷氣開內循環，司機怕吵把窗戶關死。司機五十八歲，姓氏我不寫；他開這條路線十一年，記得每一位組員喜歡坐哪裡，卻沒有一張名單要求他量過體溫。',
      'The cargo pilot\'s layover hotel was fine. Masks were worn on the flight, and that was fine. The trouble is eighteen minutes in the crew van between the airport and Nankan: nine seats, all taken, air recirculating, windows shut because the driver dislikes noise. The driver is fifty-eight. He has driven this route for eleven years and knows where each crew member likes to sit. No list has ever asked for his temperature.',
      '貨物機の操縦士の滞在先ホテルに問題はありません。機内ではマスクをしていて、そこも問題なし。問題は、空港から南崁までの送迎車の十八分でした。九人乗りが満席、エアコンは内気循環、運転手は騒音を嫌って窓を閉め切ります。五十八歳、この路線を十一年走り、乗務員それぞれの好きな席まで覚えています。けれど彼に検温を求めた名簿は、一つもありませんでした。'],
    [
      C('driver', ['把司機、清潔、地勤派遣全部納入定期採檢', 'Add drivers, cleaners and agency ground staff to routine testing', '運転手、清掃、派遣の地上職員も定期検査に加える'], ['名單從兩千人變成六千人', 'The list grows from two thousand to six thousand', '名簿は二千人から六千人になりました'], 'asc:21@t data+4', { cost: [3, 0] }),
      C('van', ['限載四人、全程開窗，今天就生效', 'Four to a van, windows open, from today', '一台四人まで、窓は開ける。今日から実施する'], ['航空公司要多租七輛車', 'The airline has to hire seven more vans', '航空会社は車を七台追加で借ります'], 'asc:7@t econ-.001@t local+1'),
      C('pilot', ['重點仍在機師，加強外站查核', 'Keep the focus on pilots and tighten layover checks', '重点は操縦士のまま、滞在先の確認を強める'], ['司機自己去買了退燒藥', 'The driver buys himself fever tablets', '運転手は自分で解熱剤を買いに行きました'], 'p(.45){seed+18@t}{data+1} conf+.01'),
    ]),

  E('r_no_hotel_belt', '1-5', 'any', { pov: 'centre_director', r: 'north', c: 'TAO', tags: 'quarantine-hotel local', w: 1.3 },
    ['大園的防疫旅館帶', 'The quarantine hotels of Dayuan', '大園の防疫ホテル地帯'],
    ['機場周圍六公里內有四十一間防疫旅館，密度全國第一。里長帶著一袋垃圾到我辦公室，放在桌上。是乾淨的，他說，他只是要我看看那個顏色：紅色感染性垃圾袋，每天晚上堆在早餐店對面。「主任，國門是大家的，垃圾是我們里的。」清運車一天只來一趟，而今天的檢疫人數又多了六百。',
      'Within six kilometres of the airport there are forty-one quarantine hotels, more than anywhere in the country. A ward head walks into my office and puts a rubbish bag on the desk. It is clean, he says. He only wants me to see the colour: red infectious-waste bags, piled every night opposite the breakfast shop. "Director, the gate belongs to everybody. The rubbish belongs to us." The truck comes once a day, and today there are six hundred more in quarantine.',
      '空港の周囲六キロに防疫ホテルが四十一軒。密度は全国一です。里長がごみ袋を持って事務所に来て、机に置きました。中はきれいです、色を見てほしいだけです、と言います。感染性廃棄物の赤い袋が、毎晩朝食店の向かいに積まれるのです。「主任、玄関はみんなのもの。でもごみは、うちの里のものです」。収集車は一日一便。今日、検疫中の人はさらに六百人増えました。'],
    [
      C('truck', ['增加夜間清運，設封閉暫存點，費用中央出', 'Add a night collection and a closed store, paid for centrally', '夜間収集を増やし、密閉式の保管場所を設ける。費用は中央が負担'], ['早餐店老闆送來十份蛋餅', 'The breakfast shop sends over ten egg crêpes', '朝食店から蛋餅が十人分届きました'], 'local+6 trust+.02@t', { cost: [2, 0] }),
      C('spread', ['新檢疫者分流到新竹、苗栗的旅館', 'Send new arrivals to hotels in Hsinchu and Miaoli', '新たな検疫者を新竹と苗栗のホテルへ振り分ける'], ['苗栗問，為什麼是我們', 'Miaoli asks: why us?', '苗栗に「なぜうちなのか」と聞かれました'], 'local-4 burn+2 surge:14@t'),
      C('leaflet', ['印說明單，告訴居民垃圾已消毒', 'Print a leaflet saying the waste is disinfected', 'ごみは消毒済みだと説明する紙を配る'], ['里長把那袋垃圾留在我桌上', 'He leaves the bag on my desk', '里長は、あの袋を机に置いて帰りました'], 'info-.01@t local-2 trust-.02@t'),
    ]),

  E('r_no_fab_call', '2-5', 'respiratory contact', { pov: 'centre_director', r: 'north', c: 'HSZ HSQ', tags: 'science-park industry', w: 1.6 },
    ['竹科來電，三個字', 'Three words from the Science Park', '新竹サイエンスパークからの三文字'],
    ['電話那頭沒有寒暄，只問：「要停嗎？」竹科一個廠區的更衣室出現七例，無塵衣是共用尺寸、輪流清洗的。機台不能關，關了要十天才校得回來；裡面的晶圓值多少錢，對方沒有說，只說有四個國家的客戶在線上。他們的廠醫是我同學，他傳來一張照片：更衣室的長椅，兩排，肩膀碰肩膀。',
      'No small talk on the line, only: "Do we stop?" Seven cases in the changing room of one plant in the Hsinchu Science Park, where the clean-room suits are shared by size and laundered in rotation. The machines cannot be switched off without ten days of recalibration. He does not say what the wafers inside are worth, only that customers in four countries are waiting on another line. The plant doctor was my classmate and sends a photo of the changing-room benches: two rows, shoulder to shoulder.',
      '電話の相手は挨拶もなく、ただ聞きました。「止めますか」。新竹サイエンスパークのある工場の更衣室で七例。クリーンスーツはサイズごとの共用で、順番に洗濯しています。装置を止めれば再調整に十日。中のウエハーの価値は言わず、四か国の顧客が別の回線で待っているとだけ言います。産業医は私の同級生で、写真を送ってきました。更衣室の長椅子が二列、肩と肩が触れる距離です。'],
    [
      C('bench', ['不停機，停更衣室：分時分區，一人一衣', 'Keep the machines and stop the changing room: staggered times, one suit each', '装置は止めず更衣室を止める。時間と区域を分け、一人一着にする'], ['交接班變成一個小時又四十分鐘', 'Shift handover now takes an hour and forty minutes', '勤務の交代に一時間四十分かかるようになりました'], 'asc:14@t econ-.002@t data+3 trust+.01@t'),
      C('stop', ['停一個廠區五天，全員採檢', 'Shut one plant for five days and test everyone', '一つの工場を五日間止め、全員を検査する'], ['四個國家的客戶都想知道你的名字', 'Customers in four countries want to know your name', '四か国の顧客が、あなたの名前を知りたがりました'], 'npi:work:2:5@t econ-.015@t intl-3 asc:14@t'),
      C('company', ['由公司自主管理，每日回報', 'Let the company manage it and report daily', '会社の自主管理に任せ、毎日報告してもらう'], ['報表很漂亮，準時五點送到', 'The reports are handsome and arrive at five sharp', '報告書は見事で、五時ちょうどに届きます'], 'econ+.003@t p(.4){seed+22@t data-3}{data+1}'),
    ]),

  E('r_no_hakka_elder', '1-6', 'any', { pov: 'investigator', r: 'north', c: 'MIA HSQ', cast: 'no_peng', tags: 'hakka elderly language', w: 1.7 },
    ['「食飽吂？」', '"Have you eaten?" in Hakka', '客家語の「ご飯、食べた？」'],
    ['南庄的山腳下，八十六歲的阿婆把我當成推銷員，門只開一條縫。我的國語她聽得懂一半，她的四縣腔我聽得懂三個字。彭姐從後面走上來，問的不是發燒，是「食飽吂？」門就開了。桌上有一碗沒動過的粄條，椅子上有一件男人的外套。阿婆說阿公「去田裡了」，可是外面在下雨。',
      'At the foot of the hills in Nanzhuang, a woman of eighty-six takes me for a salesman and opens the door a crack. She follows half my Mandarin, and I follow three words of her Sixian Hakka. Sister Peng comes up behind me and does not ask about fever. She says: "Sṳ̍t pá màng?" Have you eaten? The door opens. There is an untouched bowl of flat noodles on the table and a man\'s jacket on a chair. Her husband "is in the fields," she says. Outside it is raining.',
      '南庄の山のふもと。八十六歳のおばあさんは私を訪問販売だと思い、戸を少しだけ開けました。私の中国語は半分しか通じず、おばあさんの四県方言の客家語は三語しかわかりません。後ろから彭さんが来て、熱のことではなく「シット・パー・マン（ご飯、食べた？）」と尋ねました。戸が開きます。机には手つかずの粄條、椅子には男性の上着。おじいさんは「畑へ行った」と言いますが、外は雨です。'],
    [
      C('sit', ['讓彭姐坐下來陪她吃，我去後面房間看看', 'Let Sister Peng sit and eat with her while I look in the back room', '彭さんに一緒に食べてもらい、私は奥の部屋を見に行く'], ['阿公躺在床上，喘得說不出話', 'The old man is in bed, too breathless to speak', 'おじいさんは布団の中で、息が切れて話せませんでした'], 'trust+.04@t tx:10@t data+3 burn+1', { sets: 'no_peng_voice' }),
      C('record', ['請彭姐錄一段客語廣播，給宣傳車繞全鄉', 'Have Sister Peng record a message in Hakka for the loudspeaker van', '彭さんに客家語の放送を録音してもらい、広報車で郷を回る'], ['下午，整個山谷都在問大家吃飽沒', 'By afternoon the whole valley is being asked whether it has eaten', '午後、谷じゅうが「ご飯、食べた？」と聞かれていました'], 'comms:30@r trust+.03@r data+1', { cost: [1, 0], sets: 'no_peng_voice' }),
      C('leaflet', ['留下國語衛教單和電話號碼', 'Leave a leaflet in Mandarin and a telephone number', '中国語の案内と電話番号を置いていく'], ['她把單子摺好，墊在桌腳下', 'She folds it neatly and puts it under a table leg', 'おばあさんは丁寧に畳んで、机の脚の下に敷きました'], 'data-1 p(.4){trust-.02@t seed+6@t}', { sets: 'no_peng_unheard' }),
    ]),

  E('r_no_yimin', '0-6', 'any', { pov: 'centre_director', r: 'north', c: 'HSQ', months: [8, 9], cast: 'no_peng', tags: 'yimin festival hakka', w: 1.5 },
    ['義民爺的十五大庄', 'The fifteen villages of the Yimin', '義民爺の十五大庄'],
    ['農曆七月二十，新埔枋寮義民廟。十五大庄輪值，一庄等十五年。今年輪到的庄頭，奉飯的扁擔已經上了新漆。總爐主今年七十九歲，上一次輪值時六十四。「主任，」他說，「下一次我九十四。」彭姐在旁邊沒有翻譯，因為他講的是國語，只是她轉過頭去看窗外。',
      'The twentieth of the seventh lunar month at the Yimin Temple in Fangliao, Xinpu. Fifteen village groups take turns, so each waits fifteen years. The one whose turn it is has given the carrying poles for the food offerings a new coat of lacquer. The chief host is seventy-nine and was sixty-four the last time. "Director," he says, "next time I shall be ninety-four." Sister Peng does not interpret, because he said it in Mandarin. She just turns to look out of the window.',
      '旧暦七月二十日、新埔枋寮の義民廟。十五の村の組が交代で当番を務めるため、一つの組は十五年待ちます。今年の当番の村では、お供えを運ぶ天秤棒に新しい漆を塗りました。総代は七十九歳。前回は六十四歳でした。「主任、次は九十四だよ」。彭さんは通訳しませんでした。中国語で話したからです。ただ、窓の外へ顔を向けました。'],
    [
      C('carry', ['奉飯照挑，分三天分三路，每路限三十人', 'Let them carry the offerings, over three days and three routes, thirty to each', 'お供えは担いでもらい、三日間三つの道に分け、各三十人までとする'], ['扁擔在晨霧裡走得很慢', 'The poles move slowly through the morning mist', '天秤棒は朝霧の中を、ゆっくり進みました'], 'local+5 trust+.04@t burn+2 npi:gatherings:1:7@t'),
      C('twice', ['協調十五庄同意，明年由同一庄補辦', 'Ask all fifteen to let the same village host again next year', '十五の村に相談し、来年同じ村が改めて務めることに同意してもらう'], ['開了四次會，最後是用擲筊決定的', 'It takes four meetings, and in the end the divining blocks decide', '四回話し合い、最後は筊を投げて決めました'], 'local+4 npi:gatherings:2:14@t trust+.01@t burn+1'),
      C('online', ['改線上祭拜，廟埕關閉', 'Move the worship online and close the forecourt', 'オンライン参拝に切り替え、境内を閉じる'], ['他對著手機鞠了一個很深的躬', 'He bows very low to a telephone', '彼は携帯電話に向かって、深々と頭を下げました'], 'npi:gatherings:2:14@t trust-.03@t'),
    ]),

  E('r_no_interpreter_yun', '1-5', 'any', { pov: 'investigator', r: 'north', c: 'TAO', cast: 'no_yun', tags: 'migrant interpreter', w: 1.8 },
    ['阿芸的第十九通電話', 'Yun\'s nineteenth call', 'ユンさんの十九本目の電話'],
    ['阿芸來台灣十四年，先在中壢的電子廠做了六年，後來嫁到觀音。她是我們的約聘通譯，按件計酬，一通電話一百五十元。今晚她已經打了十八通，每一通都先花五分鐘問對方家鄉下雨了沒。會計說那五分鐘不能報帳。她揉著喉嚨說：「沒有那五分鐘，後面的十分鐘都是假的。」',
      'Yun came to Taiwan fourteen years ago, spent six of them in an electronics factory in Zhongli, then married into a family in Guanyin. She interprets for us on contract, paid by the piece: a hundred and fifty NT dollars a call. Tonight she has made eighteen, and each begins with five minutes on whether it has rained back home. Accounts says those five minutes cannot be claimed. She rubs her throat. "Without those five minutes, the ten that follow are lies."',
      'ユンさんは台湾に来て十四年。中壢の電子工場で六年働き、その後、観音の家に嫁ぎました。今は契約の通訳で、報酬は一件ごと、電話一本百五十元。今夜はもう十八本かけ、毎回最初の五分は故郷の雨の話をします。会計は、その五分は請求できないと言います。彼女はのどをさすりながら言いました。「その五分がなければ、後の十分は全部うそになります」。'],
    [
      C('staff', ['爭取把她改聘為正式疫調員', 'Fight to have her hired as a full investigator', '正式な調査員として採用されるよう掛け合う'], ['學歷欄那一格，我寫了一封信來填', 'For the education box, I attach a letter', '学歴の欄は、手紙を一通添えて埋めました'], 'data+5 trust+.03@t hcw+.01@t', { cost: [1, 1], sets: 'no_yun_staff' }),
      C('hours', ['改成按時計酬，五分鐘算數', 'Pay her by the hour, so the five minutes count', '時給に改め、五分間も勤務に数える'], ['會計最後同意了，備註：試辦', 'Accounts agrees in the end, with a note: trial basis', '会計は最後に認めました。備考は「試行」'], 'data+3 trust+.01@t'),
      C('script', ['請她照標準問卷，一通六分鐘', 'Ask her to keep to the script: six minutes a call', '標準の質問票どおり、一本六分でお願いする'], ['第十九通，她沒有問下雨', 'On the nineteenth call she does not ask about the rain', '十九本目、彼女は雨のことを聞きませんでした'], 'data-4 burn+1 trust-.02@t', { sets: 'no_yun_left' }),
    ]),

  E('r_no_zhongli_sunday', '1-5', 'any', { pov: 'investigator', r: 'north', c: 'TAO', cast: 'no_yun', tags: 'migrant sunday', w: 1.4 },
    ['星期天的中壢車站', 'Sunday at Zhongli Station', '日曜日の中壢駅'],
    ['一週六天在生產線上，只有今天是自己的。中壢車站後站的東南亞商店街，有人剪頭髮，有人寄錢，有人對著手機替女兒過生日。公文希望我們「宣導避免群聚」。一位菲律賓女孩遞給我一塊米糕，聽完我的宣導，很認真地問：「先生，宿舍一間住十二個人，不是群聚嗎？」',
      'Six days a week they belong to the production line, and today they belong to themselves. In the shops behind Zhongli Station people are having haircuts, sending money home, singing a daughter happy birthday down a phone. The memo asks us to "advise against gathering." A young Filipina gives me a rice cake, listens to my advice and asks in earnest: "Sir, twelve of us sleep in one room. Is that not a gathering?"',
      '週に六日は生産ラインの上。自分のものは今日だけです。中壢駅の裏の東南アジア商店街では、髪を切る人、送金する人、携帯越しに娘の誕生日を祝う人がいます。通知には「集まりを避けるよう啓発すること」とありました。フィリピンの若い女性が餅菓子をくれ、私の話を最後まで聞いて、真剣に尋ねました。「寮は一部屋に十二人です。それは集まりではないんですか」。'],
    [
      C('stall', ['不趕人，在匯款店旁設多語篩檢與疫苗站', 'Send no one away; open a multilingual clinic beside the remittance shop', '追い払わず、送金店の隣に多言語の検査・接種所を設ける'], ['排隊的人把剛剪好的頭髮藏在帽子裡', 'People in the queue hide new haircuts under caps', '列に並ぶ人は、切りたての髪を帽子に隠していました'], 'uptake:21@t data+3 trust+.04@t', { cost: [1, 0] }),
      C('dorm', ['把她的問題寫成公文，要求雇主降低宿舍密度', 'Turn her question into an official letter requiring less crowded dormitories', '彼女の問いを公文書にし、雇用主に寮の密度を下げるよう求める'], ['公文裡我保留了那個問號', 'I keep the question mark in', '公文書に、あの疑問符を残しました'], 'asc:21@t econ-.002@t ly+1 trust+.02@t', { sets: 'migrant_equal' }),
      C('clear', ['協調警察勸離', 'Have the police move people along', '警察に解散を促してもらう'], ['二十分鐘就空了，十二個人回到同一間房', 'It takes twenty minutes; twelve people go back to one room', '二十分で誰もいなくなり、十二人は同じ部屋へ戻りました'], 'npi:gatherings:1:7@t trust-.05@t seed+10@t'),
    ]),

  E('r_no_smangus', '1-6', 'any', { pov: 'epi_physician', r: 'north', c: 'HSQ', tags: 'indigenous mountain clinic', w: 1.5 },
    ['尖石，後山的最後一戶', 'Jianshi, the last house on the far side', '尖石、奥山の最後の一軒'],
    ['從竹東開到後山部落要三個半小時，中間有一段路，車輪離山谷只有一個手掌寬。泰雅的 yaki 坐在火塘邊，織到一半的布放在膝上。她孫子說她「老毛病，喘」。聽診器一放上去，右下肺沒有聲音。衛生所護理師說，下山的路晚上會起霧，而明天早上八點有一班巡迴醫療車，上山，不是下山。',
      'It takes three and a half hours to drive from Zhudong to the far villages, and on one stretch the wheels are a hand\'s width from the drop. The Atayal grandmother, the yaki, sits by the hearth with half-woven cloth on her knees. "She\'s always short of breath," says her grandson. I put the stethoscope down and there is no sound at the base of the right lung. The nurse says the road down fogs over at night. There is a mobile clinic at eight tomorrow morning. It is coming up, not going down.',
      '竹東から奥山の部落まで車で三時間半。途中には、車輪から谷まで手のひら一つ分しかない区間があります。タイヤル族のヤキ（おばあさん）は囲炉裏のそばに座り、織りかけの布を膝に載せていました。孫は「いつもの息切れです」と言います。聴診器を当てると、右の肺の下のほうに音がありません。看護師によれば、下りの道は夜に霧が出ます。明朝八時に巡回診療車が来ます。上ってくる車で、下りる車ではありません。'],
    [
      C('night', ['今晚慢慢開下去，請部落青年在前面騎車帶路', 'Drive down tonight, slowly, with young villagers on motorbikes ahead', '今夜ゆっくり下る。部落の若者にバイクで先導してもらう'], ['霧裡只看得見前面那盞尾燈', 'In the fog all I can see is one tail light', '霧の中で見えるのは、前の尾灯だけでした'], 'p(.8){trust+.05@t}{hcw-.03@t} burn+3 local+2'),
      C('stay', ['留下來過夜，用車上的氧氣和抗生素撐到早上', 'Stay overnight and hold on with the oxygen and antibiotics in the car', '泊まり込み、車の酸素と抗菌薬で朝まで持ちこたえる'], ['她半夜醒來，問我吃飽了沒', 'She wakes at midnight and asks whether I have eaten', '夜中に目を覚まし、私に「食べたかい」と聞きました'], 'tx:10@t trust+.05@t burn+3', { sets: 'no_yaki_night' }),
      C('cart', ['請她明早等巡迴車', 'Ask her to wait for the mobile clinic', '明朝の巡回車を待ってもらう'], ['八點。車在半路遇到落石', 'Eight o\'clock. The van meets a rockfall on the way', '八時。車は途中で落石に遭いました'], 'p(.5){trust-.05@t}{data+1}'),
    ]),

  E('r_no_peach', '0-6', 'enteric any', { pov: 'investigator', r: 'north', c: 'TAO', months: [6, 8], tags: 'lalashan harvest', w: 1 },
    ['拉拉山，水蜜桃的七天', 'Lalashan, seven days of peaches', '拉拉山、水蜜桃の七日間'],
    ['水蜜桃熟了只等七天。復興區的果園裡，採果工人、包裝阿姨、宅配司機和上山的遊客擠在同一條產業道路上，工寮的水是從山溝接的。六名工人腹瀉，果園主人把帽子抓在手裡：「颱風過後就剩這批了。你們一公布，不用等七天，今天就沒有了。」桃子放在旁邊，很香。',
      'A ripe peach waits only seven days. In the orchards of Fuxing, pickers, packers, delivery drivers and day trippers squeeze along one farm road, and the water in the workers\' hut comes from a gully. Six workers have diarrhoea. The grower crushes his hat in his hands. "After the typhoon this crop is all I have. If you announce it, it won\'t take seven days. It\'ll be gone today." The peaches beside him smell wonderful.',
      '熟した桃は七日しか待ってくれません。復興区の果樹園では、摘み手、箱詰めの女性たち、宅配の運転手、観光客が一本の農道にひしめき、作業小屋の水は沢から引いています。作業員六人が下痢をしました。農園主は帽子を握りしめて言います。「台風のあと、残ったのはこれだけなんです。公表されたら、七日も要らない。今日でおしまいです」。そばに置かれた桃が、よく香っていました。'],
    [
      C('water', ['停用山溝水、送水車上山，果實洗選後照賣', 'Stop the gully water, truck in clean water, and keep selling washed fruit', '沢の水を止め、給水車を送り、洗浄した桃は販売を続ける'], ['問題在水，不在桃子，我在新聞稿第一句就寫了', 'The trouble is the water, not the peaches; I say so in the first line', '原因は水で、桃ではありません。発表文の一行目に書きました'], 'data+3 trust+.03@t econ+.002@t', { cost: [1, 0] }),
      C('hold', ['停止出貨，等檢驗，三天', 'Hold all shipments for three days until the results are in', '結果が出るまで三日間、出荷を止める'], ['三天後，一半的桃子軟了', 'Three days later half the peaches are soft', '三日後、桃の半分が柔らかくなっていました'], 'econ-.004@t data+2 local-2'),
      C('quiet', ['治療工人，水源改天再查', 'Treat the workers and look at the water another day', '作業員を治療し、水源は後日調べる'], ['遊客在同一個水龍頭洗手', 'Day trippers wash their hands at the same tap', '観光客が、同じ蛇口で手を洗っています'], 'seed+12@t data-2'),
    ]),

  E('r_no_hukou_base', '1-5', 'respiratory contact', { pov: 'epi_physician', r: 'north', c: 'HSQ TAO', tags: 'military', w: 1.2 },
    ['湖口，起床號之前', 'Hukou, before reveille', '湖口、起床ラッパの前'],
    ['湖口營區，一個連一百二十人，同一間寢室，同一個澡堂。軍醫是同學介紹的，電話裡壓低聲音：「我們有十四個發燒，可是連上回報是四個。」他需要我「剛好」來視察。下週有一場聯合操演，大家都知道它不會因為發燒取消。衛兵敬禮，欄杆還沒有升起來。',
      'Hukou camp: a company of a hundred and twenty in one dormitory with one bathhouse. The army doctor, a friend of a friend, lowers his voice on the phone. "We have fourteen with fever, but the company has reported four." He would like me to "happen" to come and inspect. There is a joint exercise next week, and everybody knows it will not be cancelled for a fever. The sentry salutes. The barrier has not gone up yet.',
      '湖口の駐屯地。一個中隊百二十人が同じ寝室、同じ浴場を使います。知人の紹介の軍医が、電話で声を落としました。「発熱は十四人です。でも中隊の報告は四人」。私に「たまたま」視察に来てほしいと言います。来週は合同演習で、発熱では中止にならないと誰もが知っています。衛兵が敬礼しました。遮断機は、まだ上がっていません。'],
    [
      C('visit', ['以例行輔導名義進去，帶兩百支快篩', 'Go in as a routine visit, with two hundred test kits', '定例の指導として入り、検査キットを二百本持っていく'], ['軍醫接過箱子，手在抖', 'The doctor\'s hands shake as they take the box', '箱を受け取る軍医の手が震えていました'], 'asc:10@t data+4 trust+.02@t'),
      C('channel', ['循正式管道向國防部查詢', 'Ask the defence ministry through official channels', '正式な経路で国防部に照会する'], ['回函客氣，九天後到', 'A courteous reply arrives nine days later', '丁寧な返書が、九日後に届きました'], 'data+1 seed+14@t burn+1'),
      C('exercise', ['建議操演照常，發燒者留營分艙', 'Let the exercise go ahead, with the feverish kept back in separate rooms', '演習は予定どおりとし、発熱者は駐屯地に残して部屋を分ける'], ['軍醫得在今晚決定誰留下', 'The doctor must decide tonight who stays', '軍医は今夜、誰を残すか決めなければなりません'], 'conf+.01 p(.4){seed+15@t}{asc:7@t}'),
    ]),

  E('r_no_language_school', '0-5', 'respiratory', { pov: 'investigator', r: 'north', c: 'TAO HSZ', tags: 'students tuberculosis', w: 1.1 },
    ['華語中心，第七課', 'The language centre, lesson seven', '華語センター、第七課'],
    ['中壢一所大學的華語中心，第七課的題目是「我身體不舒服」。十九位學生，八個國家，窗戶因為冷氣關著。其中一位胸部 X 光有陰影，要驗痰。他以為驗出來就會被退學，所以昨晚已經在查機票。老師在黑板上寫「咳嗽」，全班一起念，念得很整齊。',
      'A university language centre in Zhongli. Lesson seven is called "I don\'t feel well." Nineteen students from eight countries, windows shut for the air conditioning. One has a shadow on a chest film and needs a sputum test. He thinks a positive result means expulsion, and was looking up flights last night. The teacher writes the word for "cough" on the board and the class reads it out in perfect unison.',
      '中壢のある大学の華語センター。第七課の題は「体の具合が悪い」です。八か国から来た学生が十九人、冷房のために窓は閉まっています。一人の胸部写真に影があり、喀痰検査が必要です。陽性なら退学になると思い、昨夜は航空券を調べていました。先生が黒板に「咳嗽」と書くと、全員が声をそろえて読みました。'],
    [
      C('tell', ['先告訴他：治療免費，不會退學，也不會公開', 'Tell him first: treatment is free, no expulsion, no one will be told', 'まず伝える。治療は無料、退学にはならず、誰にも公表しない'], ['他把第七課的課文念給我聽', 'He reads me the text of lesson seven', '彼は第七課の本文を、私に読んでくれました'], 'trust+.03@t data+4 asc:14@t'),
      C('class', ['全班接觸者檢查，安排在同一天下午', 'Test the whole class on the same afternoon', 'クラス全員の接触者検査を、同じ日の午後に行う'], ['沒有人需要解釋自己為什麼去排隊', 'No one has to explain why they are in the queue', '誰も、なぜ並んでいるのかを説明しなくて済みます'], 'asc:14@t data+3 burn+1'),
      C('school', ['行文請校方依規定處理', 'Write to the school and ask it to act by its rules', '学校に文書を送り、規定に従った対応を求める'], ['公文到的時候，座位空了一個', 'By the time the letter arrives one seat is empty', '文書が届いたとき、席が一つ空いていました'], 'p(.6){seed+6@r trust-.03@t}{data+1}'),
    ]),

  E('r_no_specimen_hsr', '1-5', 'any', { pov: 'investigator', r: 'north', c: 'HSQ MIA', tags: 'specimen night', w: 1.1 },
    ['國道三號上的保冷箱', 'The cool box on Freeway 3', '国道三号の保冷箱'],
    ['苗栗到昆陽一百二十公里。末班收件是晚上十點，檢體九點零五分才封箱，物流車已經走了。彭姐拋來車鑰匙：「你開，我抱。」保冷箱不能放後車廂，怕顛。過了林口，天空被機場照亮，她說她在這條路上送過三次檢體、一次自己要生的女兒。儀表板顯示，還有二十六分鐘。',
      'It is a hundred and twenty kilometres from Miaoli to the Kunyang laboratory. Last receipt is ten at night. The specimen was sealed at 9:05 and the courier has gone. Sister Peng tosses me the car keys. "You drive, I\'ll hold it." The cool box can\'t go in the boot because of the bumps. Beyond Linkou the airport lights up the sky. She has carried three specimens down this road, she says, and once a daughter on the way to being born. Twenty-six minutes to go.',
      '苗栗から昆陽の検査所まで百二十キロ。最終受付は夜十時です。検体の封が終わったのは九時五分、輸送車はもう出ていました。彭さんが車の鍵を投げてよこします。「あなたが運転、私が抱える」。揺れるので、保冷箱はトランクに入れられません。林口を過ぎると、空港の明かりが空を照らしていました。この道で検体を三回、生まれかけの娘を一回運んだと彼女は言います。残り二十六分です。'],
    [
      C('call', ['打給昆陽，請他們留一盞燈', 'Ring Kunyang and ask them to leave a light on', '昆陽に電話し、灯りを一つ残してもらう'], ['「開慢一點，」對方說，「我們哪次早走過？」', '"Drive slowly," says the voice. "When have we ever left early?"', '「ゆっくりおいで。早く帰ったことなんて、ないんだから」と声が言いました'], 'data+4 burn+1 hcw+.01@r'),
      C('fast', ['趕上去，超速的罰單我自己繳', 'Go for it; I will pay the speeding ticket myself', '急ぐ。速度違反の罰金は自分で払う'], ['九點五十八分，箱子還是冷的', '9:58, and the box is still cold', '九時五十八分。箱はまだ冷えていました'], 'data+4 p(.1){hcw-.04@r burn+6}{burn+2}'),
      C('morning', ['明早第一班車再送', 'Send it by the first van in the morning', '明朝の一便で送る'], ['檢體等得起，那個病房不一定', 'The specimen can wait. The ward may not', '検体は待てます。あの病棟は、わかりません'], 'data-2 seed+6@t burn-1'),
    ]),

  E('r_no_support_request', '3-4', 'any', { pov: 'centre_director', r: 'north', tags: 'mutual-support rivalry', w: 1.3 },
    ['隔壁區來借人', 'The next region asks for people', '隣の区が人を貸してほしいと言う'],
    ['台北區打來，想借八名疫調員，兩週。我們自己有四個人連續值班十六天。去年機場爆量時，我向他們借六個，他們給了三個，還附一份評估表。會議室裡有人笑了：「主任，我們也附一份評估表給他們。」我也想笑。螢幕上，他們今天的曲線比我們陡。',
      'The Taipei Regional Center rings to borrow eight investigators for two weeks. Four of mine have been on duty sixteen days running. When the airport overflowed last year I asked them for six. They sent three, with an evaluation form. Someone in the meeting room laughs. "Director, let\'s send them an evaluation form too." I want to laugh as well. On the screen their curve today is steeper than ours.',
      '台北区から電話があり、調査員を八人、二週間貸してほしいと言います。うちには十六日間連続勤務の者が四人います。去年、空港があふれたとき、こちらは六人頼み、来たのは三人と評価表でした。会議室で誰かが笑います。「主任、うちも評価表をつけて返しましょう」。私も笑いたい気分です。画面では、今日の向こうの曲線のほうが急でした。'],
    [
      C('eight', ['給八個，派最好的', 'Send eight, and the best', '八人出す。いちばん優秀な者を'], ['彭姐說：帳要記，但不是現在算', 'Sister Peng says: keep the account, but don\'t settle it now', '彭さんは「貸しは覚えておく。でも精算は今じゃない」と言いました'], 'asc:14@r local+2 burn+4 hcw+.01@r'),
      C('swap', ['給四個，換他們兩台定序儀的時段', 'Send four in return for time on their sequencers', '四人出し、代わりに解析装置の使用枠をもらう'], ['公平，而且兩邊都覺得自己賺了', 'It is fair, and both sides think they have won', '公平で、しかも両方が得をしたと思っています'], 'data+3 surv.genomics+1 burn+2'),
      C('form', ['回覆：人力吃緊，歉難支援', 'Reply that we are short-handed and regret that we cannot help', '人員不足のため支援できないと返答する'], ['兩週後，他們的曲線越過了縣界', 'Two weeks later their curve crosses the county line', '二週間後、向こうの曲線が県境を越えてきました'], 'burn-2 seed+18@r local-2'),
    ]),

  E('r_no_chao_retires', '4-7', 'any', { pov: 'quarantine_officer', r: 'north', c: 'TAO', cast: 'no_chao', tags: 'staff arc', w: 1.8 },
    ['老趙的最後一個夜班', 'Old Chao\'s last night shift', '趙さんの最後の夜勤'],
    ['老趙明天滿六十五歲。他把儲物櫃清空，裡面有二十九年份的航班時刻表。上級通知，新的自動篩檢門下個月啟用，夜班從五人減為兩人。他站在長廊盡頭，看最後一班旅客走過來。「機器很準，」他說，「可是機器不會看走路。」他問我，那些事有沒有人要記下來。',
      'Old Chao turns sixty-five tomorrow. He has cleared his locker, and in it were twenty-nine years of flight schedules. From next month there will be automatic screening gates and the night shift goes from five to two. He stands at the end of the corridor and watches the last flight come through. "The machine is accurate," he says. "But it doesn\'t watch how they walk." He asks me whether anyone is going to write these things down.',
      '趙さんは明日、六十五歳になります。空にしたロッカーからは、二十九年分の時刻表が出てきました。来月から自動検査ゲートが動き、夜勤は五人から二人に減ります。通路の端に立ち、最後の便の客が歩いてくるのを眺めています。「機械は正確だよ。でも、歩き方は見ない」。そして私に聞きました。こういうことを、誰か書き留めてくれるだろうか、と。'],
    [
      C('book', ['請他留任顧問一年，把「怎麼看」寫成教材', 'Keep him for a year as an adviser, to turn how to look into a course', '顧問として一年残ってもらい、「見方」を教材にする'], ['第一章的標題是：走在最前面的人', 'Chapter one is called "Whoever Comes First"', '第一章の題は「いちばん前を歩く人」です'], 'data+4 hcw+.02@r surv.border+1', { cost: [1, 0], sets: 'no_chao_book' }),
      C('stand', ['今晚陪他站到天亮，自己抄筆記', 'Stand with him until dawn and take notes myself', '今夜は夜明けまで一緒に立ち、自分で書き取る'], ['六點十分，太陽從跑道那頭上來', 'At ten past six the sun comes up beyond the runway', '六時十分、滑走路の向こうから日が昇りました'], 'data+2 hcw+.02@r burn+1', { sets: 'no_chao_book' }),
      C('gate', ['送他一面匾額，依計畫啟用新機器', 'Give him a plaque and switch on the machines as planned', '記念の額を贈り、計画どおり機械を動かす'], ['匾額很重，他搭公車回家', 'The plaque is heavy. He takes the bus home', '額は重く、彼はバスで帰っていきました'], 'burn-1 data-2', { sets: 'no_chao_forgotten' }),
    ]),
];
