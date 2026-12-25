// Field investigations VI: people who move — schools, funerals, retreats, boats, ferries,
// long-haul drivers, riders, night shifts — and the craft of briefing upwards.
import { E, C } from '../dsl.js';

export const FIELD_MOBILE = [
  E('fd_mb_absentee', '0-5', 'respiratory enteric', { pov: 'investigator', tags: 'school absenteeism surveillance', w: 1.4 },
    ['今天沒來的二十三個', 'Twenty-three absent today', '今日休んだ二十三人'],
    ['校園症候群監視的數字跳起來：一所國小今天缺席二十三人，平時四到六人。\n\n缺席不等於生病：可能是校外教學、可能是流感假、也可能是家長帶去看阿公。但是這二十三個人裡，有十一個在同一個年級，而那一個年級，昨天在同一間教室看電影。',
      'The school syndromic surveillance jumps: a primary school has twenty-three absent today, against a usual four to six.\n\nAbsence is not illness: there are field trips, there is leave, there are grandparents to visit. But eleven of the twenty-three are in the same year group, and that year group watched a film together in one room yesterday.',
      '学校の症候群サーベイランスの数字が跳ねました。ある小学校で今日の欠席が二十三人、ふだんは四〜六人です。\n\n欠席は病気とは限りません。校外学習も、休暇も、祖父母の見舞いもあります。けれど二十三人のうち十一人が同じ学年で、その学年は昨日、同じ教室で映画を見ていました。'],
    [
      C('call', ['請學校打電話問每一位缺席的原因', 'Have the school ring every absent family and record why', '学校に、欠席の理由を一件ずつ電話で聞いてもらう'], ['十一通電話，九個人在吐', 'Eleven calls, nine children vomiting', '十一本の電話、九人が嘔吐していました'], 'data+6 asc:14@t', { sets: 'fd_why_absent' }),
      C('baseline', ['先看三週的基線，確認是不是真的異常', 'Check three weeks of baseline before calling it an excess', '三週間の基準値を見て、本当に異常かを確かめる'], ['上週四也是二十一人。那天下大雨', 'Last Thursday was twenty-one too. It rained hard that day', '先週の木曜も二十一人。その日は大雨でした'], 'data+5 surv.sentinel+1', { sets: 'fd_why_absent' }),
      C('close', ['直接建議停課兩天', 'Recommend closing for two days', '二日間の休校を勧める'], ['停課了。原因是另一班的校外教學', 'They close. The cause was another class\'s field trip', '休校しました。原因は、別のクラスの校外学習でした'], 'npi:schools:2:7@t econ-.001@t trust-.01@t'),
    ]),

  E('fd_mb_wake', '1-6', 'respiratory contact', { pov: 'investigator', tags: 'funeral ritual', w: 1.3 },
    ['守靈的那三個晚上', 'Three nights at the wake', '通夜の三晩'],
    ['往生者在確診前兩天過世。家屬守靈三晚，親友來上香，法師誦經，晚上大家在棚子底下吃麵。\n\n簽名簿上有一百四十個名字，有些只有姓，有些是「某某公司敬輓」。要在不打擾喪家的情況下，問出誰在那三個晚上待得最久。',
      'The deceased died two days before the diagnosis. The family kept vigil for three nights; relatives came to burn incense, a monk chanted, and at night everyone ate noodles under the awning.\n\nThe register has a hundred and forty names, some only surnames, some just "with condolences from such-and-such company." The task is to find who stayed longest on those three nights, without intruding on a grieving family.',
      '亡くなったのは、確定診断の二日前でした。遺族は三晩通夜を営み、親族が焼香し、僧が読経し、夜はテントの下で皆が麺を食べました。\n\n記帳には百四十の名前。姓だけのものも、「〇〇社一同」もあります。遺族を煩わせずに、その三晩、誰が長くいたのかを知らなければなりません。'],
    [
      C('helpers', ['先問幫忙的人：他們知道誰留到最後', 'Ask the helpers: they know who stayed to the end', '手伝いの人に聞く。最後まで残ったのは誰かを知っている'], ['葬儀社的師傅，記得每一張臉', 'The funeral director remembers every face', '葬儀社の担当者は、すべての顔を覚えていました'], 'data+6 asc:14@t trust+.02@t', { sets: 'fd_ask_helpers' }),
      C('notice', ['請喪家發一則訊息到親友群組，由他們說', 'Ask the family to send one message to the relatives\' group, in their own words', '遺族から、親族のグループに一言送ってもらう'], ['那一則訊息的效果，勝過我們打三十通電話', 'That one message does more than thirty calls of ours', 'その一通は、私たちの電話三十本より効きました'], 'data+5 trust+.03@t'),
      C('book', ['照簽名簿逐一聯絡', 'Work through the register name by name', '記帳簿を上から順に連絡する'], ['第六十一個名字是「同事」兩個字', 'Name sixty-one reads simply "colleague"', '六十一番目の名前は「同僚」の二文字でした'], 'data+2 burn+3'),
    ]),

  E('fd_mb_retreat', '1-6', 'respiratory enteric', { pov: 'investigator', tags: 'religious retreat', w: 1.2 },
    ['禪修營的第七天', 'Day seven of the retreat', '修行会の七日目'],
    ['山上的禪修營，八十人，禁語，共用寮房與齋堂，第七天開始有人腹瀉。\n\n主辦人很為難：中途解散，有人會覺得功課斷了；不解散，廚房、通鋪、共用水杯都在繼續。他說：「師父說，可以配合，但是請你用他們聽得懂的方式講。」',
      'A retreat in the hills: eighty people, silence, shared dormitories and a shared dining hall. On day seven, diarrhoea.\n\nThe organiser is torn. Break it up and people feel their practice has been cut short; do not, and the kitchen, the sleeping platforms and the shared cups go on. "The teacher says we will cooperate," he says, "but please explain it in words they can hear."',
      '山の修行会。八十人、黙行、寮房も斎堂も共用です。七日目から下痢が出始めました。\n\n主催者は困っています。途中で解散すれば修行が途切れたと感じる人がいる。しなければ、厨房も大部屋も共用の湯のみも続きます。「師は協力すると言っています。ただ、彼らに届く言葉で話してください」。'],
    [
      C('words', ['用他們的語言講：把防護說成對他人的照顧', 'Speak their language: frame precautions as care for others', '彼らの言葉で話す。感染対策を、他者への配慮として伝える'], ['第二天早齋，所有人自己分流了', 'At breakfast next day they separate themselves', '翌朝の食事で、全員が自分たちで分かれて座りました'], 'data+5 trust+.04@t npi:hygiene:2:14@t', { sets: 'fd_their_words' }),
      C('kitchen', ['先處理齋堂與飲水，不中斷課程', 'Fix the dining hall and the water without stopping the retreat', '斎堂と飲み水を直し、日程は止めない'], ['共用的大茶桶，換成一人一壺', 'The communal tea urn becomes one flask each', '共用の大きな茶壺が、一人一本の水筒に変わりました'], 'npi:hygiene:2:14@t data+3'),
      C('stop', ['建議立即解散', 'Recommend ending the retreat at once', '直ちに解散を勧める'], ['八十個人同時下山，分乘十一輛車', 'Eighty people leave the mountain at once, in eleven vehicles', '八十人が一度に下山し、十一台の車に分乗しました'], 'npi:gatherings:2:7@t p(.4){seed+10@r}'),
    ]),

  E('fd_mb_fishing', '1-6', 'any', { pov: 'quarantine_officer', tags: 'fishing-port maritime', w: 1.3 },
    ['靠港前三十六小時', 'Thirty-six hours before berthing', '入港の三十六時間前'],
    ['漁港通報：一艘漁船上有兩位船員發燒，船上十四人，包含八位外籍漁工。船還在海上，三十六小時後靠港。\n\n這三十六小時是我們唯一可以安排的時間。靠了岸以後，人會散開：有人上岸補給，有人換船，有人回宿舍。',
      'A call from the fishing port: two crew with fevers on a boat of fourteen, eight of them migrant fishers. The boat is at sea and berths in thirty-six hours.\n\nThose thirty-six hours are the only ones we can plan in. Once alongside, people scatter: ashore for supplies, onto other boats, back to the dormitory.',
      '漁港から連絡。乗組員十四人のうち二人が発熱、八人は外国籍の漁業従事者です。船はまだ海上で、三十六時間後に入港します。\n\nこの三十六時間が、こちらで段取りできる唯一の時間です。着岸すれば人は散ります。補給に上がる人、別の船に移る人、寮に戻る人。'],
    [
      C('plan', ['先把下船動線、通譯與採檢點安排好', 'Plan the landing route, the interpreters and the sampling point in advance', '下船の動線、通訳、検体採取の場所を先に決めておく'], ['靠港四十分鐘，十四個人全部完成', 'Forty minutes after berthing all fourteen are done', '入港から四十分で、十四人すべて終わりました'], 'data+6 surv.border+1 trust+.02@t', { cost: [1, 0], sets: 'fd_before_berth' }),
      C('radio', ['先用無線電問病程與船上狀況', 'Ask by radio about the course of illness and conditions on board', '無線で病状と船内の状況を聞く'], ['艙房八個鋪位，四個人輪流睡', 'Eight bunks in the cabin, four men sleeping in turns', '船室の寝台は八つ、四人が交代で寝ています'], 'data+5'),
      C('dock', ['等靠港再處理', 'Deal with it when they dock', '着岸してから対応する'], ['靠港後十分鐘，已經有三個人去了市場', 'Ten minutes after berthing three of them are at the market', '着岸から十分で、三人が市場に行っていました'], 'data+1 seed+8@t'),
    ]),

  E('fd_mb_ferry', '1-6', 'respiratory enteric', { pov: 'investigator', tags: 'ferry island', w: 1.2 },
    ['船班、島、和一張名單', 'A sailing, an island and one list', '便、島、そして一枚の名簿'],
    ['離島航線，一艘船三百人，其中一位是確診個案，航程九十分鐘，全程在室內艙。\n\n訂位系統有名字和電話，但是當天有四十二張是現場售票，付現金。島上的旅館有住宿登記，環島的機車行有租賃單。要把三百個人拼回來，得靠這些拼圖。',
      'An island route, three hundred people on one sailing, one of them a confirmed case, ninety minutes in an enclosed cabin.\n\nThe booking system has names and numbers, but forty-two tickets were sold at the counter for cash. The island\'s guesthouses have registers and the scooter hire shops have rental forms. Three hundred people must be reassembled from those pieces.',
      '離島航路、一便に三百人、うち一人が確定例です。航行は九十分、全員が船室の中にいました。\n\n予約システムには氏名と電話がありますが、当日の窓口現金販売が四十二枚あります。島の民宿には宿帳があり、バイク店には貸出票があります。三百人は、その断片から組み直すしかありません。'],
    [
      C('pieces', ['結合住宿登記與機車租賃單補齊名單', 'Fill the gaps with guesthouse registers and scooter rentals', '宿帳とバイクの貸出票で名簿を補う'], ['四十二位裡，補回三十七位', 'Thirty-seven of the forty-two are recovered', '四十二人のうち三十七人が見つかりました'], 'data+6 asc:14@t priv+1', { sets: 'fd_island_pieces' }),
      C('broadcast', ['請船公司與島上廣播，請同船者自主通報', 'Have the operator and the island broadcast an appeal to come forward', '船会社と島内放送で、同乗者に自主的な連絡を呼びかける'], ['兩天內，六十一個人自己打電話來', 'Sixty-one ring in within two days', '二日で六十一人が自分から電話してきました'], 'data+5 trust+.02@t info+.01@t'),
      C('system', ['只用訂位系統的名單', 'Use the booking system list only', '予約システムの名簿だけを使う'], ['那四十二個人，有一位在第五天發病', 'One of those forty-two falls ill on day five', '四十二人のうち一人が、五日目に発病しました'], 'data+2 seed+5@r'),
    ]),

  E('fd_mb_trucker', '1-6', 'respiratory', { pov: 'investigator', tags: 'long-haul driver', w: 1.3 },
    ['一條路上的七個休息站', 'Seven stops on one road', '一本の道の七つの休憩所'],
    ['一位長途司機確診。他的工作是晚上開車，白天睡在車上，一週跑兩趟南北。\n\n他的接觸者不是鄰居，是七個休息站的櫃台、兩個物流場的理貨員、還有同一間澡堂。他說：「我大部分時間都是一個人。」這句話是真的，也不完整。',
      'A long-haul driver tests positive. He drives at night, sleeps in the cab by day, and runs north and south twice a week.\n\nHis contacts are not neighbours but the counters at seven service areas, the handlers at two depots, and one bath house. "I\'m alone most of the time," he says. That is true, and incomplete.',
      '長距離の運転手が陽性になりました。夜に走り、昼は車内で眠り、週に二往復、南北を行き来します。\n\n接触者は近所の人ではなく、七か所の休憩所の窓口、二か所の物流拠点の仕分け係、そして同じ銭湯です。「ほとんど一人です」と言います。それは本当で、そして不十分です。'],
    [
      C('route', ['沿著路線走一遍，逐站確認停留時間', 'Walk the route stop by stop, with the time spent at each', '経路に沿って、停車時間を一か所ずつ確認する'], ['第五站的澡堂，待了五十分鐘', 'Fifty minutes at the bath house at stop five', '五か所目の銭湯に、五十分いました'], 'data+6 asc:14@r', { sets: 'fd_walk_route' }),
      C('company', ['請物流公司協助：排班表就是接觸者名單', 'Ask the company: the shift roster is the contact list', '物流会社に協力を求める。勤務表がそのまま接触者名簿になる'], ['排班表三分鐘就印好了', 'The roster takes three minutes to print', '勤務表は三分で印刷されました'], 'data+5 asc:14@r'),
      C('home', ['以住家為中心匡列', 'Trace around his home', '自宅を中心に接触者を探す'], ['他這個月在家只睡了四個晚上', 'He has slept at home four nights this month', '今月、家で眠ったのは四晩だけでした'], 'data-2 seed+7@r'),
    ]),

  E('fd_mb_rider', '1-6', 'respiratory', { pov: 'investigator', tags: 'delivery rider gig', w: 1.3 },
    ['保溫箱裡的那一疊單', 'The dockets in the delivery box', '保温ボックスの中の伝票'],
    ['外送員確診。他一天跑四十八單，但是他說不出去過哪裡，因為他只記得路口，不記得店名。\n\n不過，平台的紀錄記得。問題是，他是承攬，不是員工；平台說要正式公文才能調資料，而他的手機裡其實有每一單的時間與地址。',
      'A delivery rider is positive. He does forty-eight orders a day and cannot say where he has been, because he remembers junctions, not shop names.\n\nThe platform\'s records remember. The difficulty is that he is a contractor, not an employee; the platform wants a formal request before releasing data — and his own phone holds the time and address of every order.',
      '配達員が陽性になりました。一日四十八件を回りますが、どこへ行ったかは言えません。覚えているのは交差点で、店の名前ではないからです。\n\n記録はプラットフォームが持っています。問題は、彼が従業員ではなく請負である点です。データの提供には正式な文書が必要だと言われます。けれど彼の携帯には、全件の時刻と住所が入っています。'],
    [
      C('phone', ['請他當場打開自己的紀錄，一起看', 'Ask him to open his own record and look at it together', '本人にその場で履歴を開いてもらい、一緒に見る'], ['四十八單，二十分鐘', 'Forty-eight orders in twenty minutes', '四十八件を、二十分で'], 'data+6 asc:14@t trust+.02@t', { sets: 'fd_his_own_data' }),
      C('letter', ['同時行文平台，建立常態調閱管道', 'Write to the platform as well, and set up a standing channel', '同時にプラットフォームへ文書を出し、常設の窓口を作る'], ['下一次，四小時就拿到了', 'Next time it takes four hours', '次のときは、四時間で届きました'], 'data+5 priv+1', { cost: [1, 0] }),
      C('sick', ['先確認他請假期間有沒有收入', 'Check first whether he has any income while he stays home', '休んでいる間の収入があるか、先に確認する'], ['沒有。所以他本來打算照常上線', 'None. He had planned to work as usual', 'ありません。だから、いつもどおり働くつもりでした'], 'income:cut:14@t data+3 trust+.03@t', { cost: [2, 0] }),
    ]),

  E('fd_mb_night_shift', '1-6', 'respiratory', { pov: 'investigator', tags: 'night-shift retail', w: 1.2 },
    ['大夜班的那兩個人', 'The two on the graveyard shift', '深夜勤の二人'],
    ['便利商店店員確診。店長說：「我們三班制，大夜只有兩個人，他們不會碰到早班。」\n\n但是交接的十五分鐘，兩班的人都在同一個狹小的後場，一邊盤點一邊聊天。還有，大夜的那兩位都兼第二份工作：一位在工廠，一位在長照機構。',
      'A convenience store clerk is positive. "Three shifts," says the manager. "Only two on nights, and they never meet the morning staff."\n\nExcept for the fifteen minutes of handover, when both shifts are in the same cramped back room, counting stock and chatting. And both night staff have second jobs: one in a factory, one in a care home.',
      'コンビニの店員が陽性になりました。店長は言います。「三交代で、深夜は二人。朝番とは会いません」。\n\nただし引き継ぎの十五分だけは、両方の勤務帯が同じ狭いバックヤードで、棚卸しをしながら話しています。さらに深夜の二人は掛け持ちで、一人は工場、もう一人は介護施設で働いていました。'],
    [
      C('second', ['先問第二份工作，長照機構優先', 'Ask about second jobs first, and start with the care home', 'まず掛け持ちを聞く。介護施設を最優先に'], ['那間機構住著三十一位長輩', 'That home has thirty-one residents', 'その施設には、三十一人のお年寄りがいます'], 'data+7 asc:14@r trust+.02@t', { sets: 'fd_second_job' }),
      C('handover', ['把交接改到戶外，十五分鐘縮成五分鐘', 'Move the handover outdoors and cut it to five minutes', '引き継ぎを屋外に移し、五分に短縮する'], ['店長說，其實本來就可以', 'The manager says it could always have been done', '店長は「もともとできたことです」と言いました'], 'npi:hygiene:1:14@t data+3'),
      C('shift', ['只匡列同班的人', 'List only the people on the same shift', '同じ勤務帯の人だけを接触者とする'], ['九天後，機構出現第一例', 'Nine days later the care home has its first case', '九日後、施設で最初の一例が出ました'], 'data-2 seed+11@r'),
    ]),

  E('fd_cr_brief_up', '2-7', 'any', { pov: 'centre_director', tags: 'craft briefing uncertainty', w: 1.5 },
    ['十分鐘後要報告，資料只有一半', 'Ten minutes to the briefing, and half the data', '十分後に報告、資料は半分'],
    ['十分鐘後要向上級報告。手上有：確定十一例、疑似二十九例、來源未確認、檢驗報告今晚才出。\n\n長官要的是一句話。可以說「已經控制」，可以說「情況不明」，也可以說第三種：我們知道什麼、不知道什麼、今晚幾點會知道、以及如果最壞的情況成立，我們準備怎麼做。',
      'The briefing is in ten minutes. You have eleven confirmed, twenty-nine suspected, no source established and laboratory results due tonight.\n\nWhat is wanted is one sentence. It can be "under control." It can be "unclear." Or it can be the third kind: what we know, what we do not, what time tonight we will know it, and what we will do if the worst case holds.',
      '十分後に上層部へ報告です。手元にあるのは確定十一例、疑い二十九例、感染源は未確定、検査結果は今夜。\n\n求められているのは一文です。「制御されています」とも言えますし、「不明です」とも言えます。あるいは三つ目。何がわかっていて、何がわかっておらず、今夜何時にわかり、最悪の場合に何をするか。'],
    [
      C('third', ['用第三種講法，並附上今晚的決策點', 'Use the third kind, with tonight\'s decision point attached', '三つ目の言い方で、今夜の判断の分岐点も添える'], ['長官問：「十點，我可以打給你嗎？」', '"May I ring you at ten?" he asks', '「十時に電話していいか」と聞かれました'], 'cred+.03 conf+2 data+3', { sets: 'fd_brief_honest' }),
      C('calm', ['說「已經控制」，先穩住上面', 'Say "under control" and steady the room', '「制御されています」と言い、場を落ち着かせる'], ['今晚十一點，疑似變成確定二十二例', 'At eleven tonight twenty-two of the suspected are confirmed', '今夜十一時、疑いのうち二十二例が確定しました'], 'conf+3 p(.6){cred-.05 trust-.03@r}'),
      C('unclear', ['說「情況不明，需要時間」', 'Say "unclear; we need time"', '「不明です。時間が必要です」と言う'], ['他點頭。十分鐘後，他自己對外說了一個數字', 'He nods. Ten minutes later he gives the press a number of his own', 'うなずきました。十分後、彼自身が記者に別の数字を言いました'], 'cred-.01 info+.02@r'),
    ]),

  E('fd_cr_mistake', '2-7', 'any', { pov: 'investigator', tags: 'craft mistake', w: 1.5 },
    ['我把日期寫錯了一天', 'I wrote the date one day wrong', '日付を一日間違えた'],
    ['我把一位個案的發病日寫成了隔天。因為這一天，我把三位接觸者算在暴露期之外，沒有通知。\n\n三天後，其中一位發病了。現在的問題不是誰的錯，是接下來三十分鐘要做什麼，以及我要不要自己說出來。',
      'I entered one case\'s onset date a day late. Because of that day, three contacts fell outside the exposure window and were never contacted.\n\nThree days later one of them is ill. The question now is not whose fault it is. It is what happens in the next thirty minutes, and whether I say it myself.',
      'ある患者の発病日を、一日遅く記入しました。その一日のせいで、三人の接触者が曝露期間の外に置かれ、連絡されませんでした。\n\n三日後、そのうち一人が発病します。問題は誰の過失かではありません。これからの三十分に何をするか、そして自分から言うかどうかです。'],
    [
      C('say', ['立刻說出來，同時把三位接觸者補齊', 'Say it at once, and reach the three contacts now', '直ちに申し出て、三人の接触者を今すぐ追う'], ['學姐只說了一句：「還好你現在講。」', 'My senior says only: "Good that you said so now"', '先輩はひと言。「今言ってくれてよかった」'], 'data+5 trust+.02@t hcw+.01@r', { sets: 'fd_own_mistake' }),
      C('system', ['提出流程上的防呆：發病日要兩人確認', 'Propose a safeguard: onset dates confirmed by two people', '仕組みで防ぐ案を出す。発病日は二人で確認する'], ['那一季，類似的錯誤少了七成', 'Such errors fall by seventy per cent that quarter', 'その四半期、同種の誤りは七割減りました'], 'data+6 asc:14@r', { sets: 'fd_own_mistake' }),
      C('quiet', ['先默默補通知，不說', 'Quietly contact them and say nothing', '黙って連絡だけして、報告はしない'], ['沒有人發現。我記得那三個名字，到現在', 'Nobody notices. I still remember those three names', '誰も気づきませんでした。私は今も、その三つの名前を覚えています'], 'data+2 burn+3 p(.35){cred-.03}'),
    ]),

  E('fd_cr_denominator', '2-6', 'any', { pov: 'epi_physician', tags: 'craft denominator', w: 1.3 },
    ['分母在哪裡', 'Where is the denominator', '分母はどこにあるか'],
    ['新聞說：某縣市陽性率飆到百分之三十八。聽起來很可怕。\n\n但是那個縣市昨天只驗了八十九件，而且全部是有症狀的人。另一個縣市驗了四千件，裡面有大量的例行篩檢。兩個分母不一樣，兩個數字不能比。記者會上十分鐘後要解釋這件事，而且要讓人聽得懂。',
      'The news says one county\'s positivity has shot up to thirty-eight per cent. It sounds terrifying.\n\nBut that county tested eighty-nine samples yesterday, all from people with symptoms, while another tested four thousand, most of them routine. The denominators differ; the numbers cannot be compared. In ten minutes this has to be explained at a press conference, in words people understand.',
      'ニュースでは、ある県市の陽性率が三十八％に跳ね上がった、と。恐ろしく聞こえます。\n\nしかしその県市の昨日の検査は八十九件、すべて有症状の人です。別の県市は四千件で、多くは定期的な検査。分母が違い、二つの数字は比べられません。十分後の会見で、それを、誰にでもわかる言葉で説明しなければなりません。'],
    [
      C('both', ['同時公布分子與分母，並說明兩者的差別', 'Publish numerator and denominator together, and explain the difference', '分子と分母を併せて公表し、違いを説明する'], ['隔天，媒體自己開始問「驗了幾件」', 'Next day reporters start asking how many were tested', '翌日から、記者のほうが「何件検査したのか」と聞くようになりました'], 'cred+.03 info-.02@r data+3', { sets: 'fd_show_denominator' }),
      C('fix', ['要求各縣市統一通報檢驗件數', 'Require every county to report test counts the same way', '各県市に、検査件数の報告様式を統一させる'], ['兩個縣市說系統做不到。後來做到了', 'Two counties say their systems cannot. Later they can', '二つの県市は「システム上できない」と言い、のちにできました'], 'data+5 local+3'),
      C('ignore', ['不解釋，講別的重點', 'Skip it and talk about something else', '説明せず、別の論点を話す'], ['那個數字被引用了三個禮拜', 'That number is quoted for three weeks', 'その数字は、三週間引用され続けました'], 'info+.03@r cred-.02'),
    ]),

  E('fd_cr_handover', '2-7', 'any', { pov: 'investigator', tags: 'craft handover', w: 1.2 },
    ['交接本上的最後一行', 'The last line in the handover book', '引き継ぎ帳の最後の一行'],
    ['我支援的三個禮拜結束了，明天換人。手上有十一件未結案，其中三件卡在同一個問題：聯絡不到人。\n\n交接本可以寫得很漂亮，也可以寫真話：哪一通電話其實是家人代接的、哪一位個案說的時間前後矛盾、哪一家機構的主任不想講實話。這些東西不在系統裡。',
      'My three weeks of secondment end tomorrow. Eleven cases are open, three of them stuck on the same thing: nobody answers.\n\nThe handover book can be written beautifully, or honestly: which call was really answered by a relative, which case gave times that contradict each other, which superintendent does not want to tell the truth. None of that is in the system.',
      '三週間の応援が明日で終わり、交代です。未終結が十一件、うち三件は同じ理由で止まっています。連絡がつかないのです。\n\n引き継ぎ帳は、きれいに書くこともできますし、本当のことを書くこともできます。どの電話が実は家族が出たものか、どの患者の話が前後で食い違うか、どの施設長が本当のことを言いたがらないか。それはシステムには入っていません。'],
    [
      C('honest', ['把沒有寫在系統裡的事，全部寫下來', 'Write down everything that is not in the system', 'システムに入っていないことを、すべて書く'], ['接手的人後來說，那一頁省了她四天', 'My successor later says that page saved her four days', '引き継いだ人は「あの一ページで四日助かった」と言いました'], 'data+6 burn-2', { sets: 'fd_real_handover' }),
      C('call', ['最後一天，親自把三件卡住的電話再打一次', 'Spend the last day ringing the three stuck cases once more', '最終日、止まっている三件に、自分でもう一度電話する'], ['有一位接了。她以為我們是詐騙', 'One answers. She had thought we were a scam', '一人が出ました。詐欺だと思っていたそうです'], 'data+4 asc:7@t trust+.02@t'),
      C('tidy', ['寫得漂亮一點，別給人添麻煩', 'Write it tidily, and spare the next person the trouble', 'きれいに書いて、次の人に面倒をかけない'], ['她花了四天，重新發現同樣的事', 'She spends four days rediscovering the same things', '彼女は四日かけて、同じことを見つけ直しました'], 'data+1 burn+2'),
    ]),
];
