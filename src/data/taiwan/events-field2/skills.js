// Field investigations, second pack, VIII: the craft itself — controls, curves, maps, sequences, and the sentences that carry them.
import { E, C } from '../dsl.js';

export const FIELD2_SKILLS = [
  E('f2_sk_controls', '0-7', 'any', { pov: 'investigator', tags: 'case-control method controls', w: 1.3 },
    ['沒有生病的人，不想被打擾', 'People who are not ill do not want to be bothered', '病気でない人は、かまわれたくない'],
    ['十四位病人，十三位吃過同一家的涼麵。主任說：「那就是涼麵了。」我說還不知道，因為我不知道沒有生病的人吃不吃。\n\n於是我需要二十八個沒有生病的人，同年紀、同地區，願意回想上週五的晚餐。我打了六通電話，被掛掉五通。第六位說：「我又沒怎樣，你問我幹嘛？」這正是我要問他的原因。',
      'Fourteen patients, thirteen of whom had cold noodles from the same shop. "So it was the noodles," says the director. I say we do not know yet, because we do not know whether people who are not ill had them too.\n\nSo I need twenty-eight people who are not ill, of the same age, from the same area, willing to think back to last Friday\'s dinner. I make six calls, and five of them hang up. "There\'s nothing wrong with me," says the sixth. "Why ask me?" That is exactly why.',
      '患者は十四人、うち十三人が同じ店の冷やし麺を食べていました。主任は言います。「じゃあ、冷やし麺だな」。まだわかりません、と私は答えました。病気でない人も食べていたのか、わからないからです。\n\nそこで必要なのは、病気でない二十八人です。同じ年ごろ、同じ地域で、先週金曜の夕食を思い出してくれる人。六本電話して、五本切られました。六人目は言いました。「何ともないのに、なんで私に聞くの」。だからこそ、なのです。'],
    [
      C('friends', ['請每位病人介紹兩位沒生病的鄰居', 'Ask each patient to introduce two neighbours who are not ill', '患者一人ずつに、病気でない近所の人を二人紹介してもらう'], ['一天找齊。二十八人裡，二十五人也吃過涼麵。不是涼麵，是冰塊', 'We have them all in a day. Of the twenty-eight, twenty-five had eaten the noodles too. It was not the noodles. It was the ice', '一日でそろいました。二十八人のうち二十五人も冷やし麺を食べていました。麺ではなく、氷でした'], 'data+6 asc:14@t trust+.01@t', { sets: 'f2_why_ask_me' }),
      C('random', ['照規矩隨機抽號碼，打到滿為止', 'Do it by the book: random numbers, until we have enough', '決まりどおり無作為に番号を選び、そろうまでかける'], ['三天，一百九十通。方法無懈可擊，冰塊又賣了三天', 'Three days and a hundred and ninety calls. The method is beyond reproach. The ice was on sale for three more days', '三日、百九十本。方法は非の打ちどころがありません。氷は、その三日間も売られていました'], 'data+5 burn+3 seed+4@t'),
      C('noodles', ['十四分之十三已經夠明顯，先公布', 'Thirteen out of fourteen is plain enough; announce it', '十四分の十三なら十分明らかだ。先に公表する'], ['涼麵店關了。兩週後才知道，全鎮的人都吃那家涼麵', 'The noodle shop closes. Two weeks later we learn that the whole town eats there', '店は閉まりました。二週間後にわかりました。町じゅうの人が、その店の麺を食べていたのです'], 'trust-.02@t data-3 econ-.001@t'),
    ]),

  E('f2_sk_second_wave', '0-7', 'respiratory enteric contact', { pov: 'epi_physician', tags: 'epidemic-curve incubation prediction', w: 1.3 },
    ['我在白板上寫了一個日期', 'I wrote a date on the whiteboard', 'ホワイトボードに日付を一つ書いた'],
    ['第一波病例集中在兩天裡，像同一天被同一件事碰到。如果我對潛伏期的判斷沒錯，被他們傳染的那一批，會從十三號開始出現。\n\n今天是十號，已經四天沒有新病例。衛生局準備發新聞稿：「疫情已獲控制」。科長看著我寫的日期：「你是在預告，還是在祈禱？」',
      'The first cases fall within two days, as though one thing had touched them all on one day. If I am right about the incubation period, the people they infected will begin to appear on the thirteenth.\n\nToday is the tenth, and there has been no new case for four days. The health bureau is about to put out a release: "Outbreak under control." The section chief looks at the date on the board. "Is that a forecast," he asks, "or a prayer?"',
      '最初の波は二日間に集中していました。同じ日に同じことに触れたような形です。潜伏期の見立てが正しければ、彼らからうつった人たちは、十三日から出始めます。\n\n今日は十日。四日間、新しい患者はいません。衛生局は「感染は制御された」と発表する準備をしています。科長が日付を見て言いました。「それは予報ですか、それとも祈りですか」。'],
    [
      C('hold', ['請他壓三天新聞稿，先把接觸者的床位和人力排好', 'Ask him to hold the release for three days, and get beds and staff ready for the contacts', '発表を三日待ってもらい、接触者のための病床と人手を先に整える'], ['十三號早上九點十分，第一通電話。所有人都看著白板', 'Ten past nine on the morning of the thirteenth, the first call. Everyone looks at the board', '十三日の朝九時十分、最初の電話。全員がホワイトボードを見ました'], 'data+4 asc:14@t ly+1', { sets: 'f2_the_thirteenth' }),
      C('word', ['改一個字：「第一波」疫情已獲控制，並說明何時才算結束', 'Change a few words: "the first wave" is under control, and say when it will be over', '言葉を少し足す。「第一波は」制御された。いつ終わったと言えるかも書く'], ['記者問：所以還有第二波？她答得很好，她說：我們在等', 'A reporter asks whether that means a second one. The spokesperson answers well. "We are waiting for it"', '記者が「では第二波が？」と聞きました。広報の答えは見事でした。「待っているところです」'], 'trust+.03@r data+2 info-.01@r'),
      C('ok', ['四天沒有病例，也許真的結束了', 'Four days without a case; perhaps it really is over', '四日間、患者がいない。本当に終わったのかもしれない'], ['新聞稿發了。十四號，標題換成「破功」', 'The release goes out. On the fourteenth the headline is "Undone"', '発表しました。十四日、見出しは「水の泡」に変わりました'], 'trust-.03@r ly-1 seed+4@t'),
    ]),

  E('f2_sk_false_cluster', '0-7', 'any', { pov: 'investigator', tags: 'spatial-analysis denominator map', w: 1.2 },
    ['地圖上，那個里紅得很漂亮', 'On the map, that one neighbourhood is a beautiful red', '地図の上で、その里だけがきれいに赤い'],
    ['點位圖做出來了，十七個紅點擠在同一個里。里長已經看到了，議員也看到了，有人在里民群組裡問：是不是那支基地台？\n\n我盯著地圖，覺得哪裡怪。然後我想起來，那個里有全市最大的一間國宅，還有一家每位長輩都做檢查的好醫院。人多的地方，紅點就多。看得仔細的地方，也是。',
      'The dot map is ready, and seventeen red dots are crowded into one neighbourhood. The village head has seen it, and a councillor has seen it, and somebody in the residents\' chat has asked whether it is that telephone mast.\n\nI stare at the map, and something is not right. Then I remember. That neighbourhood has the largest public housing estate in the city, and a good hospital that tests every old person who comes in. Where there are more people there are more dots. And also where somebody is looking carefully.',
      '点の地図ができました。十七の赤い点が一つの里に集まっています。里長も議員ももう見ていて、住民のグループでは「あの基地局のせいでは」と聞く人もいます。\n\n地図を見つめていると、何かが引っかかりました。そして思い出します。あの里には市でいちばん大きな公営住宅があり、高齢者全員に検査をする良い病院もあるのです。人の多い場所には点が多い。よく見ている場所にも、です。'],
    [
      C('rate', ['換成每十萬人、只算同樣檢查方式的，再畫一張', 'Redraw it as a rate per hundred thousand, counting only cases found in the same way', '人口十万人当たりに直し、同じ方法で見つかった人だけで描き直す'], ['那個里變成淡粉紅色。真正深紅的在河對岸，那裡沒有醫院', 'The neighbourhood turns pale pink. The real dark red is across the river, where there is no hospital', 'その里は淡い桃色になりました。本当に濃い赤は川の向こう、病院のない場所でした'], 'data+6 asc:7@r', { sets: 'f2_pale_pink' }),
      C('meeting', ['先去開里民說明會，把兩張地圖並排給大家看', 'Go to a residents\' meeting first and show the two maps side by side', 'まず住民説明会へ行き、二枚の地図を並べて見せる'], ['一位國小老師舉手，用兩句話講得比我清楚', 'A primary school teacher puts a hand up and explains it better than I had, in two sentences', '小学校の先生が手を挙げ、私よりわかりやすく、二言で説明してくれました'], 'trust+.02@t info-.02@t data+3 burn+1'),
      C('spray', ['先在那個里全面消毒，安定人心', 'Disinfect the whole neighbourhood first, to calm people', 'まずその里を全面消毒し、安心してもらう'], ['大家很安心。河對岸沒有人發現自己住在深紅色裡', 'People feel reassured. Across the river nobody knows that they are living in the dark red', '皆、安心しました。川の向こうでは、自分が濃い赤の中にいると誰も知りません'], 'trust+.01@t data-3 seed+4@t', { cost: [1, 0] }),
    ]),

  E('f2_sk_negative', '0-7', 'enteric any', { pov: 'investigator', tags: 'negative-laboratory epidemiologic-evidence', w: 1.3 },
    ['檢驗全部陰性，但是我知道是那鍋', 'Every test is negative, and I know it was that pot', '検査はすべて陰性。でも、あの鍋だとわかっている'],
    ['檢驗報告十二項，全部陰性。食餘早就倒掉了，鍋子洗過了，廚師還很客氣地用了漂白水。\n\n可是我的表在這裡：吃滷肉的四十一人病了三十六個，沒吃的三十人病了兩個。業者的律師翻著檢驗報告：「請問證據在哪裡？」科長也看著我。檢驗沒有找到，和它不存在，是兩件事，我得用三句話說完。',
      'Twelve tests, all negative. The leftovers went long ago, the pot has been washed, and the cook, very politely, used bleach.\n\nBut I have my table. Of the forty-one who ate the braised pork, thirty-six fell ill; of the thirty who did not, two. The caterer\'s lawyer turns the pages of the laboratory report. "And where is the evidence?" The section chief is looking at me too. Not finding it and its not being there are two different things, and I have three sentences in which to say so.',
      '検査は十二項目、すべて陰性です。残りの料理はとうに捨てられ、鍋は洗われ、料理人は丁寧に漂白剤まで使っていました。\n\nけれど表があります。煮込み肉を食べた四十一人のうち三十六人が発病し、食べなかった三十人では二人。業者の弁護士が検査報告をめくります。「証拠はどこにあるのですか」。科長もこちらを見ています。見つからなかったことと、なかったことは別です。それを、三つの文で言わなければなりません。'],
    [
      C('table', ['把那張二乘二的表推到桌子中間，請律師自己算', 'Push the two-by-two table to the middle and invite the lawyer to do the sum', '二掛け二の表を机の中央へ出し、弁護士に自分で計算してもらう'], ['百分之八十八，和百分之七。律師算了兩次', 'Eighty-eight per cent, and seven. The lawyer does it twice', '八十八％と、七％。弁護士は二度計算しました'], 'data+4 asc:14@t trust+.02@t', { sets: 'f2_two_by_two' }),
      C('write', ['報告寫「流行病學證據強烈支持，檢驗未能證實」，兩句都留', 'Write "strongly supported by epidemiology; not confirmed by laboratory," and keep both halves', '報告に「疫学的に強く支持されるが、検査では確認できなかった」と書き、両方残す'], ['記者只引用了後半句', 'The papers quote only the second half', '新聞が引用したのは、後半だけでした'], 'data+4 info+.01'),
      C('undetermined', ['檢驗陰性，寫「原因不明」', 'The tests are negative; write "cause undetermined"', '検査は陰性なので「原因不明」と書く'], ['下個月同一個廚房，八十人', 'Next month, the same kitchen: eighty people', '翌月、同じ厨房で八十人が発病しました'], 'data-4 seed+6@t trust-.01@t'),
    ]),

  E('f2_sk_snp', '0-7', 'any', { pov: 'epi_physician', tags: 'genomics transmission-chain correction', w: 1.2 },
    ['定序說，不是他傳給她的', 'The sequence says that he did not give it to her', '配列は、彼からうつったのではないと言う'],
    ['三週前我告訴一位先生：太太的病，很可能是從你這裡來的。時間對，地點對，睡在同一張床上。他聽完一直說好，好，我知道了。\n\n今天定序出來，兩個人的病毒差了二十三個位點。它們各走各的路，只是剛好走到同一個家。報告附註寫：「不影響防治措施。」對防治是沒有影響。',
      'Three weeks ago I told a man that his wife\'s illness had very probably come from him. The timing fitted, the place fitted, they slept in one bed. He listened, and went on saying yes, yes, I see.\n\nToday the sequences are in. The two viruses differ at twenty-three positions. They came by separate roads and merely happened to reach the same home. A note on the report says, "No implications for control measures." For control measures, there are none.',
      '三週間前、ある男性に伝えました。奥さんの病気は、おそらくあなたからうつったものです、と。時期も場所も合い、二人は同じ寝床で眠っていました。彼は聞きながら、はい、はい、わかりました、と言い続けました。\n\n今日、配列が出ました。二人のウイルスは二十三か所で違います。別々の道を来て、たまたま同じ家に着いただけでした。報告の注記には「対策への影響なし」とあります。対策には、確かにありません。'],
    [
      C('visit', ['今天就去他家，親口跟他說：我們弄錯了', 'Go to his house today and say it myself: we got it wrong', '今日、家へ行き、自分の口で言う。私たちが間違っていました'], ['他站在門口沒有動。後來他說：「她走之前，我跟她道歉了。」', 'He stands in the doorway and does not move. After a while he says, "I apologised to her, before she died."', '彼は戸口で動きませんでした。やがて言いました。「あいつが逝く前に、謝ったんですよ」'], 'trust+.02@t burn+4 data+1', { sets: 'f2_we_were_wrong' }),
      C('rule', ['改流程：定序回來以前，不對任何人說「是你傳的」', 'Change the practice: until the sequence is back, tell nobody "it came from you"', '手順を変える。配列が戻るまで、誰にも「あなたからうつった」と言わない'], ['大家同意，寫進了訓練教材。他還不知道', 'Everyone agrees, and it goes into the training manual. He still does not know', '皆が賛成し、研修の教材に入りました。彼は、まだ知りません'], 'data+3 hcw+.01@h'),
      C('file', ['更正資料庫，照附註辦理', 'Correct the database, as the note says', '注記のとおり、データベースを直す'], ['資料現在是正確的', 'The data are now correct', 'データは、正しくなりました'], 'data+2'),
    ]),

  E('f2_sk_friday_dip', '0-7', 'any', { pov: 'epi_physician', tags: 'reporting-delay nowcasting artefact', w: 1.2 },
    ['每到星期天，疫情就會好轉', 'Every Sunday the epidemic improves', '日曜日になると、いつも流行は好転する'],
    ['曲線這兩天往下掉，長官很高興，要我在記者會上放大那一段。我把過去十週疊在一起給他看：每一個週末都往下掉，每一個星期二都補回來。\n\n病毒不放假，放假的是診所的助理。還有最後五天的數字，永遠比較少，因為還在路上。他看了很久，說：「所以我們永遠不知道今天？」',
      'The curve has dropped for two days. The chief is delighted and wants that section enlarged for the press conference. I lay the last ten weeks one over another and show him. It drops every weekend, and every Tuesday it makes it up.\n\nThe virus does not take weekends off. Clinic assistants do. And the last five days are always too low, because the numbers are still on their way. He looks for a long time. "So we never know today?"',
      'この二日、曲線が下がりました。上司は喜び、記者会見でその部分を大きく見せたいと言います。私は過去十週を重ねて見せました。どの週末も下がり、どの火曜日にも戻っています。\n\nウイルスは休みません。休むのは診療所の事務の人です。そして最後の五日間は、いつも少なめに出ます。数字がまだ途中にいるからです。彼は長いあいだ見て言いました。「つまり、今日のことは永遠にわからないのか」。'],
    [
      C('grey', ['把最後五天塗成灰色，標上「還在路上」', 'Shade the last five days grey and label them "still on the way"', '最後の五日間を灰色に塗り、「まだ途中」と書く'], ['記者會有人問灰色是什麼。長官自己解釋，講得很好', 'At the press conference somebody asks about the grey. The chief explains it himself, and does it well', '会見で灰色の意味を聞かれ、上司が自分で、上手に説明しました'], 'data+4 trust+.02@h ly+1', { sets: 'f2_grey_five' }),
      C('model', ['用過去的延遲推估今天，附上上下界', 'Estimate today from past delays, and give the upper and lower bounds', '過去の遅れから今日を推計し、幅を添える'], ['推估是一百八十到三百一十。大家只想要一個數字', 'The estimate is between 180 and 310. Everyone wants one number', '推計は百八十から三百十。皆が欲しいのは、一つの数字でした'], 'data+5 cred+1'),
      C('zoom', ['照他的意思放大', 'Enlarge it, as he asks', '言われたとおり、拡大する'], ['星期二，數字補回來了。標題寫「疫情急轉直上」', 'On Tuesday the numbers catch up. "Sudden surge," says the headline', '火曜日、数字は戻りました。見出しは「感染、急上昇」'], 'trust-.02@h data-2 info+.01'),
    ]),

  E('f2_sk_rods', '0-7', 'respiratory any', { pov: 'investigator', tags: 'rods syndromic noise signal', w: 1.2 },
    ['系統又響了，第四十一次', 'The system has gone off again, for the forty-first time', 'システムがまた鳴った。四十一回目'],
    ['急診即時監測系統亮了一格紅：某醫院，發燒就診數超過閾值。今年第四十一次。前四十次裡，有流感、有連假、有一次是遊覽車車禍，還有十一次什麼都不是。\n\n新來的同事已經打開結案選單，游標停在「無異常」上面。她很有效率，那個選單，她上個月點了九次。她看著我：「這次要查嗎？」',
      'One square of the emergency department monitoring system has turned red: a hospital with more fever visits than its threshold. It is the forty-first alert of the year. Among the first forty there was influenza, there were long weekends, there was a coach accident, and eleven of them were nothing at all.\n\nOur new colleague already has the closing menu open, with the cursor on "no anomaly." She is efficient. She chose it nine times last month. She looks at me. "Do we check this one?"',
      '救急外来の即時監視システムで、一つのます目が赤くなりました。ある病院の発熱受診が基準を超えたのです。今年四十一回目。これまでの四十回には、インフルエンザも、連休も、観光バスの事故もあり、十一回は何でもありませんでした。\n\n新しい同僚はもう終結のメニューを開き、矢印は「異常なし」の上にあります。てきぱきした人で、先月は九回そこを押しました。彼女がこちらを見ます。「今回は、調べますか」。'],
    [
      C('five', ['五分鐘的規矩：打一通電話，問一個問題，再決定', 'The five-minute rule: one call, one question, and then decide', '五分の決まり。電話を一本、質問を一つ、それから決める'], ['檢傷護理師說：「怪的是，他們都穿同一種工作鞋。」', '"The odd thing," says the triage nurse, "is that they are all wearing the same work shoes."', 'トリアージの看護師が言いました。「変なのは、全員同じ作業靴だってことです」'], 'data+5 asc:14@t', { sets: 'f2_work_shoes' }),
      C('tune', ['把閾值調高，減少假警報', 'Raise the threshold, to cut the false alarms', '基準を上げ、誤報を減らす'], ['安靜多了。安靜也是一種訊號，只是它不會亮', 'It is much quieter. Quiet is a signal too, but it does not light up', 'ずいぶん静かになりました。静けさも信号ですが、光りません'], 'burn-3 data-2'),
      C('close', ['「無異常」', '"No anomaly"', '「異常なし」'], ['第四十二次是在兩天後，同一間醫院', 'The forty-second is two days later, at the same hospital', '四十二回目は二日後、同じ病院でした'], 'data-3 seed+5@t'),
    ]),

  E('f2_sk_pharmacist', '0-7', 'enteric any', { pov: 'health_nurse', tags: 'pharmacy signal community', w: 1.2 },
    ['藥局說，止瀉藥賣完了', 'The pharmacy has sold out of diarrhoea medicine', '薬局で、下痢止めが売り切れた'],
    ['我去藥局買自己的胃藥。藥師隨口說：「你們最近是不是很忙？我止瀉藥三天賣完，平常是一個月的量。」\n\n沒有任何通報，沒有一間診所打電話來。大家拉個肚子，自己買藥，隔天去上班，這才是大多數疾病真正的樣子。藥師翻開她的帳本，說：「都是山腳那邊來的，那邊上禮拜停水。」',
      'I have gone to the pharmacy for my own stomach tablets. "You must be busy," the pharmacist says in passing. "I have sold out of diarrhoea medicine in three days. That\'s a month\'s worth."\n\nThere are no notifications, and no clinic has rung. People have an upset stomach, buy something for it, and go to work the next day. That is what most illness really looks like. She opens her ledger. "They are all from the foot of the hill. The water was off there last week."',
      '自分の胃薬を買いに薬局へ行きました。薬剤師が何気なく言います。「このごろ忙しいでしょう。下痢止めが三日で売り切れて。いつもなら一か月分ですよ」。\n\n届出は一件もなく、診療所からの電話もありません。おなかを壊し、薬を買い、翌日には仕事へ行く。それが、たいていの病気の本当の姿です。薬剤師は帳簿を開きました。「みんな山すその人です。先週、断水があったところ」。'],
    [
      C('water', ['當天去山腳驗餘氯，並通知里民先煮沸', 'Test the chlorine at the foot of the hill today, and tell residents to boil their water', '今日のうちに山すそで残留塩素を測り、住民に煮沸を呼びかける'], ['餘氯零。復水那天，一段舊管吸進了污水', 'No chlorine at all. When the supply came back, a length of old pipe had drawn in sewage', '残留塩素はゼロ。給水が戻った日、古い管が汚水を吸い込んでいました'], 'data+5 asc:14@t npi:wash:2:14@t trust+.02@t', { sets: 'f2_ledger' }),
      C('network', ['邀十二家藥局，每週一傳一張照片：架上空了什麼', 'Invite twelve pharmacies to send a picture every Monday of what has run out', '十二軒の薬局に頼み、毎週月曜、棚の何が空いたかを写真で送ってもらう'], ['免費，而且比系統早五天。藥師們互相比誰的架子整齊', 'It costs nothing and beats the system by five days. The pharmacists compete over whose shelves are tidiest', '費用はゼロ、システムより五日早い。薬剤師たちは棚の整頓を競い始めました'], 'data+4 surv.ebs+1 trust+.01@t', { sets: 'f2_ledger' }),
      C('thanks', ['謝謝她，等有通報再處理', 'Thank her, and wait for a notification', '礼を言い、届出が来てから対応する'], ['通報在六天後，從急診來', 'It comes six days later, from an emergency department', '届出は六日後、救急から来ました'], 'data-2 seed+6@t'),
    ]),

  E('f2_sk_one_page', '0-7', 'any', { pov: 'centre_director', urgent: true, tags: 'briefing writing decision', w: 1.3 },
    ['四十頁，改成一頁，還有二十分鐘', 'Forty pages into one, and twenty minutes to do it', '四十ページを一枚に。残り二十分'],
    ['我們寫了四十頁，裡面每一個字都有根據。指揮官二十分鐘後開會，他只會看一頁。\n\n年輕的疫調員不肯刪：「每一個限制都很重要。」她是對的。可是如果全部都重要，他就只能從標題猜。我把一張白紙放在她面前，問她：「如果他只聽你講一句話，他今天會做什麼不一樣的事？」',
      'We have written forty pages, and there are grounds for every word. The commander goes into a meeting in twenty minutes, and will read one page.\n\nThe young investigator will not cut it. "Every one of the limitations matters." She is right. But if everything matters, all he can do is guess from the title. I put a blank sheet in front of her. "If he hears one sentence from you, what will he do differently today?"',
      '四十ページを書きました。一字一句に根拠があります。指揮官は二十分後に会議で、読むのは一枚だけです。\n\n若い調査員は削ろうとしません。「どの限界も大切なんです」。そのとおりです。でも全部が大切なら、彼は表題から推し量るしかありません。白い紙を前に置き、私は聞きました。「彼があなたの一言だけを聞くとしたら、今日、何を変えると思う？」'],
    [
      C('her', ['讓她自己寫那一頁：建議、理由、最可能錯在哪', 'Let her write it: what to do, why, and where we are most likely to be wrong', '彼女に書いてもらう。提案、理由、そして最も間違っていそうな点'], ['指揮官先看第三段，然後說：「照第一段做。」', 'The commander reads the third paragraph first. "Do what the first one says," he says', '指揮官は三段目から読み、言いました。「一段目のとおりにやろう」'], 'data+3 ly+2 burn+1', { sets: 'f2_third_paragraph' }),
      C('me', ['我來寫，她在旁邊看', 'I write it, and she watches', '私が書き、彼女は横で見る'], ['準時交出去。下一次，還是我寫', 'It goes in on time. Next time I write it again', '時間どおりに出せました。次も、書くのは私です'], 'data+2 ly+1 burn+2'),
      C('all', ['四十頁附上摘要，交給他自己判斷', 'Give him all forty with a summary, and let him judge', '要約をつけて四十ページ渡し、判断は任せる'], ['會議上他問：「所以是要，還是不要？」', 'In the meeting he asks, "So is it yes, or no?"', '会議で彼は聞きました。「それで、やるのか、やらないのか」'], 'data+1 ly-1'),
    ]),

  E('f2_sk_nhi_privacy', '0-7', 'any', { pov: 'epi_physician', tags: 'nhi-data privacy purpose legal', w: 1.2 },
    ['我查得到，但是我該不該查', 'I am able to look. Should I?', '調べられる。でも、調べるべきか'],
    ['一位接觸者不肯說他吃什麼藥，只說「你們不要問」。那個藥可能讓檢驗變成偽陰性，我需要知道。系統的權限是開的，輸入身分證字號，三秒鐘就有。\n\n防疫需要，法律也許站在我這邊。可是他說的是「不要問」，不是「查不到」。同事說：「他又不會知道。」',
      'One contact will not tell us what medicine he takes. All he says is, "Don\'t ask me." It could make his test falsely negative, and I need to know. My access to the system is open. I could type in his ID number and have it in three seconds.\n\nIt is for disease control, and the law may well be on my side. But what he said was "don\'t ask me." He did not say "you will never find out." A colleague says, "He\'d never know."',
      '接触者の一人が、飲んでいる薬を教えてくれません。「聞かないでください」と言うだけです。その薬で検査が偽陰性になるかもしれず、知る必要があります。システムの権限は開いています。身分証番号を入れれば、三秒でわかります。\n\n防疫のためですから、法律は私の側かもしれません。でも彼が言ったのは「聞かないで」で、「わからないでしょう」ではありません。同僚が言います。「どうせ知られませんよ」。'],
    [
      C('say', ['告訴他：我可以查，但是我想先問你', 'Tell him that I can look it up, and that I would rather ask him first', '彼に言う。調べることはできます。でも先に、あなたに聞きたいんです'], ['他想了很久，說了。是精神科的藥。他說謝謝你有先問', 'He thinks about it for a long time, and then tells me. It is psychiatric medication. "Thank you for asking first," he says', '長く考えてから、話してくれました。精神科の薬でした。「先に聞いてくれて、ありがとう」'], 'trust+.03@t data+3 priv-1', { sets: 'f2_asked_first' }),
      C('log', ['查，但寫下理由、只看那一欄，並且事後告知他', 'Look, but record the reason, read only that column, and tell him afterwards', '調べる。ただし理由を記録し、その欄だけを見て、後で本人に知らせる'], ['合法，也合理。他聽完只說了一個「喔」', 'It is lawful, and reasonable. When I tell him he says only, "Oh."', '合法で、筋も通っています。伝えると、彼は「ああ」とだけ言いました'], 'data+3 priv+1'),
      C('look', ['直接查，反正他不會知道', 'Just look. He will never know', 'そのまま調べる。どうせ知られない'], ['他後來申請了自己的查詢紀錄。那是他的權利', 'He later asks for the record of who has looked. It is his right', 'のちに彼は、自分の情報の閲覧記録を請求しました。彼の権利です'], 'data+2 priv+4 trust-.03@h'),
    ]),

  E('f2_sk_sorry', '0-7', 'any', { pov: 'investigator', tags: 'apology patient care', w: 1.2 },
    ['一句沒有寫在表格上的話', 'A sentence that is not on the form', '調査票には書かれていない一言'],
    ['我訪談她第四次。同樣的問題，因為第一次的表格遺失了，第二次換了版本，第三次系統當機。她每次都從頭講，講到先生送醫那一段，都要停一下。\n\n今天她開門，看到是我，說：「又要從頭講一次，對不對？」桌上已經放好兩杯水。',
      'This is my fourth interview with her. The same questions, because the first form was lost, then the form was changed, and then the system went down. Each time she begins at the beginning. Each time, at the part where her husband is taken to hospital, she has to stop for a while.\n\nToday she opens the door and sees that it is me. "From the beginning again, is it?" There are already two glasses of water on the table.',
      '彼女への聞き取りは四度目です。同じ質問です。一度目は用紙がなくなり、二度目は様式が変わり、三度目はシステムが止まりました。毎回、彼女は最初から話し、夫が病院に運ばれるところで、いつも少し止まります。\n\n今日、扉を開けて私を見ると言いました。「また最初から、ですね」。机には、もう水が二杯置いてありました。'],
    [
      C('sorry', ['「不用。這四次都是我們的錯，對不起。今天我講，你聽，錯的地方你再告訴我。」', '"No. All four times were our fault, and I am sorry. Today I will tell it and you listen, and correct me where I am wrong."', '「いいえ。四度とも、こちらの落ち度です。申し訳ありません。今日は私が話します。違うところだけ、教えてください」'], ['我講了十分鐘。她只改了一個地方：他那天穿的是藍色的外套', 'I talk for ten minutes. She corrects one thing. The jacket he was wearing that day was blue', '十分、話しました。彼女が直したのは一か所だけ。あの日の上着は、青でした'], 'trust+.03@t data+4', { sets: 'f2_blue_jacket' }),
      C('system', ['向中央反映：同一個人，不准被問第二次同樣的問題', 'Take it to the centre: nobody should be asked the same thing twice', '中央に伝える。同じ人に、同じことを二度聞いてはならない'], ['改版花了八個月。她是最後一個被問四次的人', 'The change takes eight months. She is the last person to be asked four times', '改修に八か月。四度聞かれた人は、彼女が最後になりました'], 'data+4 trust+.01@h burn+1'),
      C('ask', ['「對，麻煩你了。」', '"Yes, I\'m afraid so."', '「はい、お願いします」'], ['她講完了。那天，她沒有停下來', 'She tells it. This time she does not stop anywhere', '彼女は話し終えました。その日は、どこでも止まりませんでした'], 'data+2 trust-.02@t burn+1'),
    ]),

  E('f2_sk_wastewater', '0-7', 'any', { pov: 'epi_physician', tags: 'wastewater surveillance uncertainty upstream', w: 1.2 },
    ['污水比我們早知道', 'The sewage knew before we did', '下水は、私たちより先に知っていた'],
    ['污水處理廠的檢體，訊號上升兩週了。急診沒有，診所沒有，學校也沒有。實驗室主任說：「水不會說謊。」疫情組說：「水也不會說是誰。」\n\n往上游走，可以一個人孔一個人孔地採，最後會縮到一條街，甚至一棟樓。再縮下去，就是一個家。沒有人規定過，應該停在哪裡。',
      'In the samples from the treatment works the signal has been rising for two weeks. There is nothing in the emergency departments, the clinics, or the schools. "Water doesn\'t lie," says the head of the laboratory. "Water doesn\'t say who, either," says the epidemiology team.\n\nYou can work upstream, one manhole after another, until it narrows to one street, or one building. Go on, and it is one home. Nobody has ever laid down where to stop.',
      '下水処理場の検体で、信号が二週間上がり続けています。救急にも診療所にも学校にも、兆しはありません。検査室の主任は「水は嘘をつかない」と言い、疫学班は「水は、誰かも言わない」と言います。\n\n上流へ向かい、マンホールを一つずつ調べれば、最後は一本の通り、一棟の建物まで絞れます。さらに進めば、一軒の家です。どこで止まるべきかは、誰も決めていません。'],
    [
      C('street', ['停在里的層級，公布，並請那幾個里的診所多採檢', 'Stop at the neighbourhood, publish it, and ask clinics there to test more', '里の単位で止めて公表し、その地域の診療所に検査を増やしてもらう'], ['第九天，第一位病人在診所被找到，比往常早兩週', 'On day nine a clinic there finds the first patient, two weeks earlier than usual', '九日目、最初の患者が診療所で見つかりました。いつもより二週間早く'], 'data+4 surv.sentinel+1 trust+.02@r asc:14@r', { sets: 'f2_manhole' }),
      C('up', ['繼續往上採，找到那棟樓', 'Keep going upstream until we find the building', 'さらに上流へ進み、その建物を突き止める'], ['找到了，一棟十二戶的公寓。隔天，有人在門口拍照', 'We find it, a block of twelve flats. The next day there are people outside taking photographs', '見つかりました。十二世帯の集合住宅です。翌日、玄関前で写真を撮る人がいました'], 'data+5 priv+4 trust-.02@t'),
      C('wait', ['等臨床出現病例再說', 'Wait until there are patients', '患者が出るまで待つ'], ['很穩妥。三週後，臨床上出現了四十位', 'A safe course. Three weeks later there are forty', '手堅い判断です。三週間後、患者は四十人になっていました'], 'data-2 seed+8@r'),
    ]),
];
