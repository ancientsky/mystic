// Field investigations, second pack, II: enteric notifications and acute hepatitis — the unglamorous majority of the job.
import { E, C } from '../dsl.js';

export const FIELD2_GUT = [
  E('f2_en_paratyphoid', '0-7', 'enteric', { pov: 'investigator', tags: 'paratyphoid travel wedding', w: 1.3 },
    ['回娘家喝喜酒，回來兩個縣市', 'A wedding back home, and two counties afterwards', '里帰りの披露宴、帰国後は二つの県市'],
    ['副傷寒，兩例，一例在桃園，一例在嘉義，發病差六天。兩張疫調單都寫「曾出國，感染源為境外」，各自結案了。\n\n我把兩位的姓名念出來，新住民關懷站的志工抬頭說：「她們是姊妹啊。她們的小妹上個月結婚，兩家都回去了。同一班飛機，十四個人。」',
      'Paratyphoid, two cases, one in Taoyuan and one in Chiayi, six days apart. Both forms say "recent travel, infection acquired abroad," and each has been closed.\n\nWhen I read out the two names, the volunteer at the new immigrants\' centre looks up. "But they are sisters. Their youngest sister got married last month. Both families went. Same flight, fourteen people."',
      'パラチフス、二例。一人は桃園、一人は嘉義、発症は六日違い。どちらの調査票も「渡航歴あり、国外感染」と書かれ、それぞれ終結していました。\n\n二人の名前を読み上げると、新住民支援の窓口のボランティアが顔を上げました。「姉妹ですよ、その二人。末の妹が先月結婚して、両方の家族で帰ったんです。同じ便で、十四人」。'],
    [
      C('fourteen', ['把兩張單子併成一張，找齊那十四個人', 'Merge the two forms and find all fourteen', '二枚を一枚にまとめ、十四人全員を探す'], ['第三位陽性沒有症狀，在自助餐負責打菜', 'The third positive has no symptoms, and serves food at a buffet', '三人目の陽性者は無症状で、惣菜店で盛りつけをしていました'], 'data+5 asc:14@t local+1'),
      C('volunteer', ['請那位志工先打電話，她認識她們的媽媽', 'Ask the volunteer to ring first; she knows their mother', '先にボランティアに電話してもらう。母親と知り合いだという'], ['一通電話，問到了十四個人和婚宴上的那桶冰', 'One call gives us fourteen names, and the tub of ice at the wedding', '一本の電話で、十四人の名前と、披露宴の氷の桶のことがわかりました'], 'trust+.03@t data+4'),
      C('closed', ['境外感染已結案，維持原判', 'Infection was acquired abroad and the files are closed; leave them', '国外感染として終結済み。そのままにする'], ['判斷沒有錯。自助餐在第四週出現第一位客人', 'The judgement was not wrong. In week four the buffet has its first case', '判断は間違っていません。四週目、惣菜店の客から一人目が出ました'], 'data-2 seed+7@t'),
    ]),

  E('f2_en_shigella', '0-7', 'enteric contact', { pov: 'investigator', tags: 'shigellosis disability institution', w: 1.3 },
    ['他不會說肚子痛，他會把椅子推倒', 'He cannot say his stomach hurts; he knocks the chair over', 'お腹が痛いと言えない彼は、椅子を倒す'],
    ['身心障礙教養院，桿菌性痢疾，已經十一位。我準備了一份標準問卷，第一題是「何時開始腹痛」。\n\n教保員小聲跟我說，住民裡能用口語回答的有六位。「可是你看阿勇，他平常這時候會去摸魚缸。這三天沒有。」她翻開自己的筆記本，上面記著每個人今天跟平常哪裡不一樣，一天一頁，寫了八年。',
      'A residential home for people with disabilities, and shigellosis, eleven cases so far. I have brought the standard questionnaire. Question one: when did the abdominal pain begin?\n\nThe care worker tells me quietly that six of the residents can answer in words. "But look at Yung. At this hour he always goes and touches the fish tank. For three days he hasn\'t." She opens her own notebook. How each person differed today from their usual self: one page a day, for eight years.',
      '障害者の入所施設で、細菌性赤痢がすでに十一人。用意した標準の質問票の一問目は「腹痛はいつ始まりましたか」です。\n\n支援員が小声で教えてくれました。言葉で答えられる入所者は六人だと。「でも見てください、阿勇さん。いつもこの時間は水槽を触りに行くんです。この三日、行っていません」。彼女は自分の手帳を開きました。一人ひとりが今日、普段とどこが違ったか。一日一ページ、八年分です。'],
    [
      C('notebook', ['放下問卷，用她的筆記本畫流行曲線', 'Put the questionnaire away and draw the curve from her notebook', '質問票を置き、彼女の手帳から流行曲線を描く'], ['曲線往前推了五天，第一位是新來的住民，不是廚房', 'The curve moves back five days. The first case was a new resident, not the kitchen', '曲線は五日さかのぼり、最初の人は調理場ではなく新しい入所者でした'], 'data+6 trust+.03@t asc:14@t', { sets: 'f2_her_notebook' }),
      C('stool', ['全院住民與工作人員一次採便', 'Take stool samples from every resident and member of staff at once', '入所者と職員全員の便を一度に採る'], ['二十七位陽性。採檢那天，有四位住民哭了一整天', 'Twenty-seven positives. On the day of the sampling, four residents cried from morning to night', '陽性は二十七人。採便の日、入所者の四人が一日中泣いていました'], 'data+5 asc:14@t burn+3 trust-.01@t'),
      C('family', ['請家屬暫時接回，減少擁擠', 'Ask families to take residents home for a while, to ease the crowding', '家族に一時引き取りを頼み、密集を減らす'], ['九位有家可回。其中三個家，後來也有人病了', 'Nine have a home to go to. In three of those homes somebody later falls ill', '帰る家があったのは九人。うち三軒で、のちに家族が発病しました'], 'seed+5@r trust-.01@t'),
    ]),

  E('f2_en_dispar', '0-7', 'enteric', { pov: 'investigator', tags: 'amoebiasis migrant health-check laboratory', w: 1.3 },
    ['長得一模一樣的兩種阿米巴', 'Two amoebae that look exactly alike', '見分けのつかない二種類のアメーバ'],
    ['看護工定期健檢，糞便鏡檢：疑似痢疾阿米巴。仲介當天就打電話問我，是不是可以幫她訂機票了。\n\n顯微鏡底下，會致病的那一種，和完全無害的迪斯帕阿米巴，長得一模一樣，要再送檢體做鑑定。她照顧的阿嬤坐在輪椅上聽懂了大概，拉著她的手，用台語說：「不要走。」她聽不懂台語，但是她沒有把手抽回來。',
      'A care worker\'s routine health check. Stool microscopy: suspected Entamoeba histolytica. The labour agency rings me the same day to ask whether they may book her flight.\n\nUnder the microscope the one that causes disease and the harmless Entamoeba dispar look exactly the same. Further specimens are needed to tell them apart. The grandmother she looks after has followed the gist of it from her wheelchair. She takes her hand and says in Taiwanese, "Don\'t go." The young woman does not know the words. She leaves her hand where it is.',
      '介護労働者の定期健康診断で、便の鏡検に「赤痢アメーバの疑い」と出ました。その日のうちに仲介業者から、もう航空券を取っていいかと電話が来ます。\n\n顕微鏡では、病気を起こす種類と、まったく無害なディスパー・アメーバは見分けがつきません。区別するには、あらためて検体を出す必要があります。世話を受けているおばあさんは車椅子でおよその話を聞き取り、彼女の手を握って台湾語で「行かないで」と言いました。言葉は通じません。それでも彼女は、手を引きませんでした。'],
    [
      C('rule', ['把規定念給仲介聽：鑑定結果出來前，她沒有不合格', 'Read the rule to the agency: until the species is identified, she has not failed anything', '業者に規定を読み上げる。鑑別の結果が出るまで、不合格ではない'], ['九天後：迪斯帕，合格。仲介說機票取消費誰出', 'Nine days later: dispar, a pass. The agency asks who will pay to cancel the ticket', '九日後、ディスパーと判明、合格。業者は、航空券の取消料は誰が払うのかと言いました'], 'trust+.02@t data+3'),
      C('sheet', ['做一張三種語言的圖卡，讓她自己知道流程與權利', 'Make a picture card in three languages so that she knows the steps and her rights herself', '三つの言語の絵カードを作り、手順と権利を本人にわかるようにする'], ['下個月，圖卡出現在三個我不認識的群組', 'A month later the card turns up in three chat groups I have never heard of', '翌月、そのカードは私の知らない三つのグループに出回っていました'], 'trust+.03@h data+1', { cost: [1, 0], sets: 'f2_rights_card' }),
      C('wait', ['告訴仲介等報告，其他的不是我的業務', 'Tell the agency to wait for the report; the rest is not my business', '業者には報告を待つよう伝える。それ以外は所管ではない'], ['報告是合格。她在報告出來的前兩天，已經被送走了', 'The report is a pass. She had been put on a plane two days before it came', '結果は合格でした。彼女はその二日前に、帰国させられていました'], 'trust-.03@t data-1'),
    ]),

  E('f2_en_amoeba_liver', '0-7', 'enteric contact', { pov: 'epi_physician', tags: 'amoebiasis liver-abscess sexual-health confidentiality', w: 1.1 },
    ['太太在旁邊，他說他沒有出過國', 'With his wife beside him he says he has never travelled', '妻の隣で、彼は渡航歴はないと言った'],
    ['五十一歲，阿米巴肝膿瘍，沒有出國史，家裡用自來水。太太坐在床邊，幫他回答每一題。她答得很好，除了那一題：她說沒有的時候，他看著窗簾。\n\n這個病可以經由性行為傳染。這句話我一定要說，問題是當著誰的面、在什麼時候。',
      'Fifty-one, an amoebic liver abscess, no foreign travel, mains water at home. His wife sits by the bed and answers every question for him. She answers them well, except one. When she says no to that one, he is looking at the curtain.\n\nThis disease can be passed on through sex. I have to say that sentence. The only questions are when, and in front of whom.',
      '五十一歳、アメーバ性肝膿瘍。渡航歴はなく、自宅は水道水です。妻がベッドの脇に座り、すべての質問に代わって答えます。よく答えてくれました。一問を除いて。彼女が「ありません」と言ったとき、彼はカーテンを見ていました。\n\nこの病気は性行為でもうつります。その一文は、必ず言わなければなりません。問題は、いつ、誰の前で言うかです。'],
    [
      C('alone', ['請護理師帶太太去辦手續，留十分鐘', 'Have the nurse take his wife to do the paperwork, and keep ten minutes', '看護師に妻を手続きへ案内してもらい、十分をつくる'], ['他用了八分鐘沉默，兩分鐘說完', 'He uses eight minutes for silence and two for telling me', '彼は八分黙り、二分で話し終えました'], 'data+4 trust+.03@t priv-1'),
      C('general', ['對著兩個人，把所有傳染途徑平平地念一遍', 'Read out every route of transmission to both of them, in the same flat voice', '二人に向かって、すべての感染経路を同じ調子で読み上げる'], ['隔天他自己打電話來，從樓梯間', 'He rings me the next day himself, from a stairwell', '翌日、彼は自分から電話してきました。階段の踊り場からでした'], 'data+2 trust+.02@t'),
      C('write', ['疫調單上寫「感染源不明」', 'Write "source unknown" on the form', '調査票に「感染源不明」と書く'], ['是真的不明。我只是沒有告訴任何人，我為什麼沒有問', 'It is true that it is unknown. I have just not told anyone why I did not ask', '不明なのは本当です。なぜ聞かなかったのかを、誰にも言っていないだけです'], 'data-2'),
    ]),

  E('f2_en_cholera', '0-7', 'enteric', { pov: 'bureau_chief', months: [5, 10], tags: 'cholera laboratory restaurant', w: 1.2 },
    ['報告上寫著霍亂弧菌', 'The report says Vibrio cholerae', '報告には「コレラ菌」とあった'],
    ['醫院檢驗科來電：病人糞便長出霍亂弧菌。要再確認血清型和毒素，才知道是不是法定的那一種，大約兩天。多數時候不是。\n\n他昨天在一家海產店吃過飯。老闆六十幾歲，店裡貼著全家福。消保官已經把手放在公告稿上，問我：「店名要不要寫？」',
      'The hospital laboratory rings. A patient\'s stool has grown Vibrio cholerae. Serogroup and toxin still have to be confirmed before we know whether it is the notifiable kind; that takes about two days. Most of the time it is not.\n\nYesterday he ate at a seafood restaurant. The owner is in his sixties, and there is a family portrait on the wall. The consumer protection officer already has the draft announcement in hand. "Do we name the place?"',
      '病院の検査室から電話です。患者の便からコレラ菌が出ました。届出の対象になる型かどうかは、血清群と毒素を確かめないとわかりません。二日ほどかかります。たいていは違います。\n\n昨日、彼はある海鮮料理店で食事をしていました。店主は六十代、壁に家族写真があります。消費者保護官は、もう発表文に手をかけて聞きます。「店名、書きますか」。'],
    [
      C('quiet', ['不公布店名，但今天就去採檢、停售生食兩天', 'Do not name it, but sample today and suspend raw dishes for two days', '店名は出さず、今日のうちに検体を採り、生ものを二日止める'], ['第二天傍晚：不產毒。老闆送來一鍋魚湯，我沒有收，喝了一碗', 'The second evening: non-toxigenic. The owner brings a pot of fish soup. I refuse the pot and drink a bowl', '二日目の夕方、毒素なし。店主が魚の汁を鍋で持って来ました。鍋は断り、一杯だけいただきました'], 'data+4 trust+.02@t'),
      C('name', ['公布店名，兩天後再更正', 'Publish the name and correct it in two days if need be', '店名を公表し、違えば二日後に訂正する'], ['更正稿的點閱數，是原稿的三十分之一', 'The correction is read by one person for every thirty who read the announcement', '訂正を読んだ人は、最初の発表の三十分の一でした'], 'trust-.02@t econ-.002@t info+.01'),
      C('ask', ['請同桌的人先回報症狀，確認後再決定', 'Ask the others at his table about symptoms first, then decide', 'まず同席者に症状を確かめ、それから決める'], ['同桌七個人都沒事，其中兩個人比他吃得更多', 'All seven at the table are well, and two of them ate more than he did', '同席の七人は無事。二人は、彼よりたくさん食べていました'], 'data+3'),
    ]),

  E('f2_en_hus', '0-7', 'enteric zoonotic', { pov: 'epi_physician', months: [6, 10], tags: 'stec hus children petting-farm', w: 1.2 },
    ['她餵了小羊，然後吃了霜淇淋', 'She fed the lamb, and then she had an ice cream', '子羊に餌をやり、それからソフトクリームを食べた'],
    ['五歲，血便之後第六天，尿量變少，血小板下降：溶血性尿毒症候群。兩週前全家去過休閒農場。爸爸手機裡有照片：她把手伸進欄杆，小羊舔她的手心。下一張，同一隻手，拿著霜淇淋。\n\n農場有洗手台。照片的角落看得到它，離羊欄四十公尺，被一排盆栽擋住。',
      'Five years old. Six days after bloody diarrhoea she is passing little urine and her platelets are falling: haemolytic uraemic syndrome. Two weeks ago the family went to a leisure farm. Her father has the pictures on his phone. Her arm is through the rail and the lamb is licking her palm. In the next one the same hand is holding an ice cream.\n\nThe farm has a wash basin. You can see it in the corner of the picture, forty metres from the pen, behind a row of potted plants.',
      '五歳の女の子。血便から六日目、尿が減り、血小板が下がっています。溶血性尿毒症症候群です。二週間前、家族で観光牧場へ行きました。父親の携帯に写真があります。柵に腕を入れ、子羊が手のひらをなめている。次の一枚、同じ手がソフトクリームを持っています。\n\n牧場に手洗い場はありました。写真の隅に写っています。羊の柵から四十メートル、鉢植えの列の陰に。'],
    [
      C('basin', ['請農場把洗手台搬到羊欄出口，今天就搬', 'Have the farm move the basin to the exit of the pen, today', '手洗い場を柵の出口へ移してもらう。今日のうちに'], ['園長自己扛水管。隔週，那裡每天用掉四瓶洗手乳', 'The manager carries the pipe himself. By the next week they are using four bottles of soap a day', '園長が自分で管を運びました。翌週には、石けんが一日四本なくなるようになりました'], 'trust+.02@t asc:14@t data+2'),
      C('trace', ['調出兩週內所有訂票電話，一一詢問腹瀉', 'Take every booking number for the fortnight and ask each about diarrhoea', '二週間分の予約の電話番号をすべて調べ、下痢の有無を尋ねる'], ['三百一十二戶，找到另外兩個孩子，還來得及', 'Three hundred and twelve families. We find two more children, in time', '三百十二世帯。あと二人の子が見つかり、間に合いました'], 'data+5 burn+3 asc:14@t'),
      C('lab', ['先等人與羊的菌株比對', 'Wait for the comparison of the child\'s strain and the lamb\'s', 'まず人と羊の菌株の比較を待つ'], ['三週後，一致。那段時間農場的票賣得很好', 'Three weeks later they match. Ticket sales had been excellent in the meantime', '三週間後、一致しました。その間、切符はよく売れていました'], 'data+4 seed+4@t'),
    ]),

  E('f2_en_scombroid', '0-7', 'enteric', { pov: 'investigator', months: [4, 10], tags: 'histamine mimic canteen', w: 1.2 },
    ['二十分鐘，臉就紅了', 'Twenty minutes, and their faces went red', '二十分で、顔が赤くなった'],
    ['員工餐廳，三十一個人在飯後二十分鐘到一小時內臉紅、心悸、頭痛、起疹子。廠護已經替兩個人打了抗過敏針，並且通報「疑似群聚感染」。\n\n二十分鐘，沒有任何微生物跑得那麼快。今天的主菜是鬼頭刀，煎的，大家都說味道很好，「有一點點辣辣的，刺刺的」。菜單上沒有寫辣椒。',
      'A staff canteen. Between twenty minutes and an hour after lunch, thirty-one people have flushed faces, palpitations, headaches and rashes. The works nurse has already given two of them an antihistamine injection, and has notified a suspected infectious cluster.\n\nTwenty minutes. No microbe runs that fast. Today\'s main dish was pan-fried mahi-mahi. Everyone says it was very good, "just a little bit peppery, a bit prickly." There is no chilli on the menu.',
      '社員食堂で、食後二十分から一時間のうちに、三十一人が顔の紅潮、動悸、頭痛、発疹を訴えました。工場の看護師はすでに二人に抗アレルギー薬を注射し、「集団感染の疑い」と届け出ています。\n\n二十分。そんなに速く走る微生物はいません。今日の主菜はシイラのソテー。皆おいしかったと言います。「少しぴりぴりした」と。献立に唐辛子はありません。'],
    [
      C('fish', ['封存剩下的魚，驗組織胺，查冷鏈，今天就告訴大家：不會傳染', 'Seal the remaining fish, test it for histamine, check the cold chain, and tell everyone today that it is not catching', '残りの魚を保管してヒスタミンを調べ、冷蔵の経路を確認し、うつらないと今日伝える'], ['下午三點，三十一個人都回去上班了', 'By three o\'clock all thirty-one are back at work', '午後三時、三十一人は全員仕事に戻りました'], 'data+4 trust+.02@t', { sets: 'f2_too_fast' }),
      C('chain', ['往回追那條魚：漁船、拍賣場、盤商、解凍的那個早上', 'Trace the fish backwards: boat, auction, wholesaler, and the morning it was thawed', '魚をさかのぼる。漁船、競り場、卸、そして解凍した朝'], ['在常溫的水槽裡躺了五小時。加熱去不掉它', 'Five hours in a sink at room temperature. Cooking does not remove it', '常温の流しに五時間。加熱しても、なくなりません'], 'data+5 asc:7@t'),
      C('cluster', ['照群聚處理，三十一人採便、停班', 'Handle it as a cluster: stool samples from all, and send them home', '集団感染として扱い、三十一人の便を採り、休ませる'], ['三十一份陰性。工廠問我們到底是什麼，我們晚了三天才說得出來', 'Thirty-one negatives. The factory asks what it was, and it takes us three days to be able to say', '三十一件すべて陰性。工場に「結局、何だったのか」と聞かれ、答えられたのは三日後でした'], 'econ-.001@t data-2'),
    ]),

  E('f2_hp_hbv_home', '0-7', 'contact', { pov: 'investigator', tags: 'hepatitis-b nursing-home glucometer', w: 1.3 },
    ['八十二歲的急性 B 型肝炎', 'Acute hepatitis B at eighty-two', '八十二歳の急性B型肝炎'],
    ['護理之家，三位長輩，急性 B 型肝炎，都超過八十歲。護理長很困惑：「他們連房門都很少出去。」三個人都有糖尿病，早上六點量血糖。\n\n清晨我去看。照服員動作俐落，每個人換一片試紙、換一支針頭。換的是針頭，不是筆。她手上那支採血筆，是全層共用的，從三〇一走到三二二。',
      'A nursing home, three residents, acute hepatitis B, all over eighty. The head nurse is puzzled. "They hardly leave their rooms." All three have diabetes, and their blood sugar is taken at six in the morning.\n\nI go at dawn to watch. The care worker is deft: a new test strip and a new needle for each person. The needle is new. The pen is not. One lancing device goes the whole length of the floor, from 301 to 322.',
      '介護施設で、高齢者三人が急性B型肝炎。全員八十歳を超えています。看護師長は首をかしげます。「部屋からほとんど出ない方たちなのに」。三人とも糖尿病で、朝六時に血糖を測っていました。\n\n夜明けに見に行きました。介護職員の手際は見事です。一人ごとに試験紙を替え、針を替える。替えているのは針で、ペン本体ではありません。採血用のペン一本が、三〇一号室から三二二号室まで、階全体で共用されていました。'],
    [
      C('own', ['當場改成一人一支，全層篩檢，並請她教其他樓層', 'Change to one device per person on the spot, screen the floor, and ask her to teach the others', 'その場で一人一本に替え、階全体を検査し、彼女に他の階へ教えてもらう'], ['她教得比我好。第五樓，也一直是一支筆', 'She teaches it better than I would. The fifth floor had been using one pen too', '彼女の教え方は私より上手でした。五階も、ずっと一本だったのです'], 'data+4 asc:14@t trust+.02@t', { cost: [1, 0] }),
      C('others', ['發文給全縣長照機構，附一張圖：針頭與筆', 'Write to every care home in the county with a picture: the needle, and the pen', '県内の全施設に、針とペンの絵を添えて文書を出す'], ['一週內，二十三家打電話來問哪裡買得到個人用的', 'Within a week twenty-three homes ring to ask where to buy personal ones', '一週間で二十三施設から、個人用はどこで買えるかと電話がありました'], 'data+3 local+2 asc:7@r'),
      C('blame', ['先釐清是誰開始共用的', 'First establish who started sharing it', '誰が共用を始めたのかを、まず明らかにする'], ['每一個人都說，她來的時候就是這樣了', 'Everyone says it was like that when she arrived', '全員が「来たときからこうだった」と言いました'], 'burn+3 data-1 trust-.01@t'),
    ]),

  E('f2_hp_hev', '0-7', 'zoonotic enteric', { pov: 'epi_physician', tags: 'hepatitis-e transplant pork-liver', w: 1.2 },
    ['粉紅色的那一盤豬肝', 'The plate of pink liver', '桃色のレバーの一皿'],
    ['急性 E 型肝炎，六十三歲，肝臟移植後第四年，指數居高不下。他吃東西很小心，生魚片戒了四年。只有巷口那盤豬肝，切薄片，燙到粉紅色，老闆說這樣才嫩。\n\n「我問過醫生，醫生說不能吃生的。」他很認真地說，「我沒有吃生的啊。」',
      'Acute hepatitis E, sixty-three, four years after a liver transplant, and his enzymes will not come down. He is careful about food; he has not touched raw fish in four years. There is only the plate of pork liver at the corner, thinly sliced and blanched until it is pink. That is what keeps it tender, the owner says.\n\n"I asked the doctor, and the doctor said nothing raw." He is quite earnest. "I didn\'t eat it raw."',
      '急性E型肝炎、六十三歳。肝移植から四年目で、肝機能の値が下がりません。食べ物には気をつけていて、刺身は四年断っています。ただ、路地の角の店の豚レバーだけは。薄切りをさっとゆでて桃色に。それが柔らかさのこつだ、と店主は言います。\n\n「先生に聞いたら、生ものは駄目だと言われました」。彼は真剣な顔で言いました。「生では食べていません」。'],
    [
      C('leaflet', ['改移植門診的衛教單：把「不可生食」改成「中心不能是粉紅色」', 'Rewrite the transplant clinic leaflet: not "nothing raw" but "no pink in the middle"', '移植外来の説明書を直す。「生は不可」を「中心が桃色なら不可」に'], ['一行字，花了兩個月過了四個委員會', 'One line, and it takes two months to pass four committees', '一行を変えるのに、二か月と四つの委員会が必要でした'], 'data+3 uptake:7@t trust+.02@t'),
      C('stall', ['去那個攤子，跟老闆一起試：多燙幾秒還會嫩', 'Go to the stall and try it with the owner: how many seconds longer, and still tender', '店へ行き、店主と一緒に試す。何秒長くゆでても柔らかいか'], ['他說多十五秒可以。他太太說她早就講過了', 'Fifteen seconds more is fine, he says. His wife says she told him so years ago', '十五秒長くても大丈夫、と店主。前から言っていたのに、と奥さん'], 'trust+.02@t asc:7@t'),
      C('source', ['往上追豬肝來源，查那一批', 'Trace the liver upstream and look for the batch', 'レバーの仕入れ先をさかのぼり、その一便を調べる'], ['每天三百副，來自十一個縣市。沒有「那一批」', 'Three hundred livers a day from eleven counties. There is no batch', '一日三百個、十一の県市から。「その一便」は存在しませんでした'], 'data+2 burn+2'),
    ]),

  E('f2_en_bot_antitoxin', '0-7', 'enteric', { pov: 'centre_director', urgent: true, tags: 'botulism antitoxin decision', w: 1.3 },
    ['抗毒素在保溫箱裡，車子已經發動', 'The antitoxin is in the cool box and the engine is running', '抗毒素は保冷箱の中、車はもう動いている'],
    ['凌晨一點半。二十九歲，複視、眼皮下垂、講話像含著東西，意識清楚，沒有發燒。神經科說可能是肉毒桿菌中毒，也可能是格林巴利症候群的一種變型。檢驗要幾天。\n\n抗毒素越早給越有用，它只能攔住還沒作用的毒素，不能把已經失去的還給他。它也不是沒有風險。值班的防疫醫師在電話裡把該說的都說完了，然後停下來，等我。',
      'Half past one in the morning. Twenty-nine years old: double vision, drooping lids, speech as though there were something in his mouth, mind perfectly clear, no fever. The neurologist says it may be botulism, or a variant of Guillain-Barré syndrome. The test will take days.\n\nAntitoxin works better the earlier it is given. It can stop toxin that has not yet acted; it cannot give back what is already lost. And it has risks of its own. The medical officer on duty has told me everything there is to tell. Then the line is quiet, and they are waiting for me.',
      '午前一時半。二十九歳、物が二重に見え、まぶたが下がり、口に何か含んだような話し方です。意識ははっきりし、熱はありません。神経内科は、ボツリヌス中毒かもしれないし、ギラン・バレー症候群の亜型かもしれないと言います。検査には数日かかります。\n\n抗毒素は早いほど効きます。まだ働いていない毒素は止められても、すでに失ったものは返せません。危険もゼロではありません。当直の防疫医師は、言うべきことをすべて言い終えて黙りました。私の返事を待っています。'],
    [
      C('go', ['車子出發。同時請急診把嘔吐物和家裡冰箱的東西都留下', 'Send it. And have the emergency department keep the vomit and everything in his refrigerator', '車を出す。同時に、吐物と自宅の冷蔵庫の中身をすべて残してもらう'], ['第六天：陽性。冰箱裡那包真空滷味，效期還有兩個月', 'Day six: positive. The vacuum-packed braised snack in his refrigerator has two months left on its date', '六日目、陽性。冷蔵庫の真空パックの煮込みは、期限まであと二か月ありました'], 'tx:14@t data+4 trust+.02@t', { cost: [1, 0], sets: 'f2_antitoxin_early' }),
      C('exam', ['請神經科先做神經傳導檢查，兩小時後再決定', 'Ask the neurologist for nerve conduction studies first, and decide in two hours', 'まず神経伝導検査を頼み、二時間後に決める'], ['檢查支持肉毒桿菌。這兩小時裡，他開始用力呼吸', 'The study favours botulism. In those two hours he has begun to work for his breath', '検査はボツリヌスを支持しました。その二時間で、彼の呼吸は努力を要するようになりました'], 'data+4 tx:7@t burn+1'),
      C('wait', ['庫存有限，等檢驗確認', 'Stocks are limited; wait for the laboratory', '在庫は限られる。検査の確認を待つ'], ['第六天：陽性。他在呼吸器上待了七週', 'Day six: positive. He was on the ventilator for seven weeks', '六日目、陽性。彼は人工呼吸器の上で七週間を過ごしました'], 'supply+2 trust-.02@t hcw-.01@t'),
    ]),

  E('f2_en_convalescent', '0-7', 'enteric', { pov: 'health_nurse', tags: 'typhoid carrier exclusion livelihood', w: 1.2 },
    ['第三支採檢管，她說今天大不出來', 'The third specimen tube, and she says she cannot go today', '三本目の検体容器、今日は出ないと彼女は言う'],
    ['早餐店的她得過傷寒，已經好了。要連續三次糞便檢驗陰性才能解除列管，回去煎蛋餅。第一次陰性，第二次陽性，又從頭算起。\n\n今天是第六週。她站在門邊說：「我最近都大不出來。」桌上有一張房租的催繳單。我知道她在怕什麼。她怕的不是病，是我手上的管子。',
      'She runs a breakfast shop, she had typhoid, and she is well again. She needs three negative stool tests in a row before she is released from follow-up and can go back to making egg pancakes. The first was negative. The second was positive, and the count began again.\n\nThis is week six. "I can\'t seem to go, these days," she says from the doorway. There is a rent demand on the table. I know what she is afraid of. It is not the illness. It is the tube in my hand.',
      '朝食店を営む彼女は腸チフスにかかり、もう治りました。店に戻るには、便の検査で三回続けて陰性になり、追跡を解かれる必要があります。一回目は陰性、二回目は陽性。数え直しです。\n\n今日で六週目。彼女は戸口で言いました。「最近、出ないんです」。机の上に家賃の督促状があります。彼女が何を恐れているかは、わかります。病気ではありません。私の手にある容器です。'],
    [
      C('help', ['把管子收起來，先陪她填急難救助的表', 'Put the tube away and help her fill in the emergency relief form first', '容器をしまい、まず緊急支援の申請書を一緒に書く'], ['隔天早上七點，她自己拿著檢體站在衛生所門口', 'At seven the next morning she is at the health station door with the specimen in her hand', '翌朝七時、彼女は自分で検体を持って衛生所の前に立っていました'], 'trust+.03@t data+3', { cost: [1, 0] }),
      C('job', ['跟她討論：先開店，但只收錢、不碰食物', 'Work it out with her: open the shop, take the money, and touch no food', '相談する。店は開け、会計だけをして、食べ物には触れない'], ['她先生煎的蛋餅很難吃。客人還是來了', 'Her husband\'s egg pancakes are dreadful. The customers come anyway', '夫の焼く蛋餅は、ひどい味でした。それでも客は来ました'], 'trust+.02@t econ+.001@t data+1'),
      C('law', ['提醒她：拒絕採檢可以依法處罰', 'Remind her that refusing the test can be penalised by law', '検査を拒めば法律で罰せられると伝える'], ['她給了檢體。後來我才知道，那是她女兒的', 'She gives me a specimen. Only later do I learn that it was her daughter\'s', '彼女は検体を出しました。娘のものだったと、後で知りました'], 'data-3 trust-.03@t p(.4){seed+6@t}'),
    ]),
];
