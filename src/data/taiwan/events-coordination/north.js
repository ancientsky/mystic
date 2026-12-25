// Coordination, Northern Region: an airport, a science park and four local governments that meet at their edges.
import { E, C } from '../dsl.js';

export const COORD_NORTH = [
  E('co_no_4am', '1-5', 'any', { pov: 'quarantine_officer', r: 'north', c: 'TAO MIA', cast: 'no_chao co_fan', tags: 'airport handoff', w: 1.7 },
    ['凌晨四點的交接棒', 'The baton at four in the morning', '午前四時の引き継ぎ'],
    ['旅客在機場採檢後放行，搭上往苗栗的計程車，陽性報告在凌晨四點出來。照規定，我通知區管，區管通知桃園，桃園說人在苗栗，苗栗的值班手機響了九聲。我是老趙，在這一行二十九年，知道有些棒子不是掉的，是大家都以為別人已經接了。范科長終於接起來，第一句話是：「等我一下，我不要吵醒小孩。」',
      'A passenger was swabbed at the airport and allowed to go, and is in a taxi to Miaoli when the result comes back positive at four in the morning. By the rules I tell the centre, the centre tells Taoyuan, Taoyuan says the passenger is in Miaoli, and the duty phone in Miaoli rings nine times. I am Old Chao. After twenty-nine years I know that most batons aren\'t dropped. Everyone thought somebody else had hold of them. At last Section Chief Fan picks up. "One moment. I don\'t want to wake the children."',
      '旅客は空港で検体を採って帰され、苗栗行きのタクシーに乗りました。陽性の結果が出たのは午前四時です。規則では、私が区管制センターへ、センターが桃園へ伝えます。桃園は「本人は苗栗だ」と言い、苗栗の当直電話は九回鳴りました。趙です。二十九年もいればわかります。バトンは落ちるのではなく、皆が「誰かがもう受け取った」と思うのです。やっと范課長が出ました。「少し待って。子どもを起こしたくないので」。'],
    [
      C('hold', ['不掛電話，三方通話到計程車停在范科長面前', 'Stay on the line, three-way, until the taxi stops in front of Fan', '電話を切らず、タクシーが范課長の前に止まるまで三者で話し続ける'], ['司機後來說，他從來沒有被這麼多人等過', 'The driver says later that so many people had never waited up for him', '運転手は後で、こんなに大勢に待たれたのは初めてだと言いました'], 'rel+1 asc:14@t data+2 burn+1', { sets: 'co_baton' }),
      C('form', ['建立交接單：交出者要等到對方唸回姓名才算完成', 'Make a hand-off sheet: nothing is handed over until the other side reads the name back', '引き継ぎ票を作る。相手が氏名を読み返すまで完了としない'], ['多花四十秒', 'It takes forty seconds more', '四十秒、余分にかかります'], 'data+5 local+2 surv.border+1', { cost: [1, 0], sets: 'co_baton' }),
      C('mail', ['寄出電子郵件，完成通報義務', 'Send the e-mail; our duty to notify is done', 'メールを送る。通報義務は果たした'], ['他在七點半打開信箱', 'Fan opens the mailbox at half past seven', '范課長がメールを開いたのは七時半でした'], 'rel-1 seed+7@t'),
    ]),

  E('co_no_three_desks', '2-5', 'respiratory contact', { pov: 'investigator', r: 'north', c: 'HSQ HSZ TAO', cast: 'no_yun', tags: 'migrant jurisdiction', w: 1.4 },
    ['宿舍在縣，工廠在市，仲介在桃園', 'Dormitory in the county, factory in the city, broker in Taoyuan', '寮は県、工場は市、仲介は桃園'],
    ['同一群移工，睡在新竹縣，上班在新竹市，仲介公司登記在桃園。三個衛生局各有一段權限，三段中間各有一條縫。縣府能查宿舍，不能查產線；市府能查產線，拿不到房卡紀錄。阿芸把三位承辦人的手機號碼抄在手背上，說：「他們都很好，三個都有回我。只是都說：這要問另外兩位。」',
      'The same group of migrant workers sleeps in Hsinchu County and works in Hsinchu City, and their broker is registered in Taoyuan. Each of three bureaus has a stretch of authority, and between the stretches are gaps. The county can inspect the dormitory but not the line. The city can inspect the line but cannot get the key-card records. Yun has three officials\' numbers on the back of her hand. "They\'re all nice. All three rang me back. They all said to ask the other two."',
      '同じ移住労働者たちが、新竹県で眠り、新竹市で働き、仲介会社の登記は桃園です。三つの衛生局に少しずつ権限があり、その間にすき間があります。県は寮を調べられても生産ラインは調べられず、市はラインを調べられても、カードキーの記録は手に入りません。ユンさんは三人の担当者の番号を手の甲に書いています。「みんな親切です。三人とも折り返してくれました。ただ、みんな、ほかの二人に聞いてと言うんです」。'],
    [
      C('joint', ['請三局同一天、同一輛車、聯合稽查', 'Ask all three for a joint inspection: same day, same van', '三局に、同じ日、同じ車での合同調査を頼む'], ['車上四十分鐘，解決了三個月的公文', 'Forty minutes in a van settle three months of letters', '車内の四十分で、三か月分の文書が片づきました'], 'rel+1 asc:21@r data+3 local+3', { sets: 'co_same_van' }),
      C('centre', ['由區管統一發文，指定新竹縣主責', 'Let the centre write to all and name the county as lead', 'センターが一括して文書を出し、新竹県を主担当に指定する'], ['縣府收下了，問：「那人力呢？」', 'The county accepts, and asks: "With whose people?"', '県は引き受け、尋ねました。「人手は？」'], 'data+2 local-1 asc:7@t burn+2'),
      C('each', ['各查各的，資料再彙整', 'Let each inspect its own part and combine the data later', 'それぞれが担当分を調べ、後で資料をまとめる'], ['三份報告都寫著：查無異常', 'All three reports say: nothing unusual found', '三つの報告書に、どれも「異常なし」とありました'], 'data-2 seed+16@r'),
    ]),

  E('co_no_park_gate', '2-5', 'any', { pov: 'bureau_chief', r: 'north', c: 'HSZ', tags: 'science-park enforcement', w: 1.3 },
    ['園區的大門', 'The gate of the science park', 'サイエンスパークの門'],
    ['我是新竹市的科長，轄區裡有一塊地，我進去要換證。園區由中央的管理局管，疫調由我管，裡面十幾萬人白天是我的、晚上是別縣市的。管理局的窗口人很好，只是每件事都要「再確認一下」。今天要匡列一條產線。公司法務、管理局、區管和我，四個人在門口的遮陽棚下，誰都還沒有開口。',
      'I run disease control for Hsinchu City, and there is one piece of my city I need a visitor\'s pass to enter. The park belongs to a central administration. Tracing belongs to me. The hundred thousand and more who work there are mine by day and other counties\' by night. My contact at the administration is a kind person who always needs to "just confirm that." Today I must list a production line as contacts. Under the awning at the gate stand the company\'s lawyer, the administration, the centre and I. No one has spoken yet.',
      '新竹市の課長です。担当区域の中に、入るのに入館証がいる土地があります。パークは中央の管理局のもの、疫学調査は私の仕事。中の十数万人は、昼は私の、夜は他県市の担当です。管理局の窓口は親切な人ですが、何でも「もう一度確認します」。今日は、生産ライン一つを接触者にしなければなりません。門の日よけの下に、会社の法務、管理局、区管制センター、そして私。まだ誰も口を開きません。'],
    [
      C('standing', ['當場寫下常設約定：接到電話，兩小時內開門', 'Write a standing agreement on the spot: a phone call opens the gate within two hours', 'その場で常設の取り決めを書く。電話があれば二時間以内に門を開ける'], ['法務多加了一句：「請先告訴我們要找誰。」合理', 'The lawyer adds one line: "Please say first whom you are looking for." Fair enough', '法務が一文を足しました。「誰を探すのか、先に教えてください」。もっともです'], 'rel+1 local+3 asc:14@t data+2', { sets: 'co_park_door' }),
      C('centre', ['請區管出面向管理局要人', 'Ask the centre to speak to the administration for me', '区管制センターから管理局に頼んでもらう'], ['中央對中央，一通電話就通了。我有點不是滋味', 'Centre to centre, it takes one call. It leaves an odd taste', '中央同士なら電話一本でした。少し、複雑な気持ちです'], 'asc:14@t local-1 data+1'),
      C('company', ['先收公司自己做的名單', 'Accept the company\'s own list for now', 'ひとまず会社が作った名簿を受け取る'], ['名單上沒有外包清潔人員', 'The contract cleaners are not on it', '外部委託の清掃員は載っていませんでした'], 'econ+.002@t p(.5){seed+14@t}{data-1}'),
    ]),

  E('co_no_fine', '1-5', 'any', { pov: 'bureau_chief', r: 'north', c: 'TAO MIA HSQ', cast: 'co_fan', tags: 'enforcement fines', w: 1.4 },
    ['退燒藥，九分鐘', 'Fever medicine, nine minutes', '解熱剤、九分間'],
    ['單親爸爸，居家隔離第五天，孩子燒到三十九度八。他打了衛生所，占線；打了關懷專線，占線。他出門九分鐘，買了一瓶退燒藥。鄰居報警，監視器拍得很清楚。裁罰是地方的權責，金額我可以裁量。隔壁縣上週同樣情形，罰了最高額。區管發函提醒「裁罰應一致」。我是范科長，我也有兩個小孩。',
      'A single father on the fifth day of home isolation, and a child with a temperature of 39.8. He rang the health station: engaged. He rang the care line: engaged. He went out for nine minutes and bought a bottle of fever medicine. A neighbour called the police, and the camera saw everything. Penalties are a local matter and the amount is at my discretion. Last week the next county gave the maximum for the same thing. The centre writes to remind us that "penalties should be consistent." I am Section Chief Fan. I have two children too.',
      'ひとり親の父親、自宅隔離五日目。子どもの熱は三十九度八分。衛生所に電話しても話し中、相談窓口も話し中。九分間外に出て、解熱剤を一本買いました。近所の人が通報し、カメラにはっきり映っています。処分は地方の権限で、額は私の裁量です。隣の県は先週、同じ状況に最高額を科しました。区管制センターからは「処分は統一を」との文書。范課長です。私にも、子どもが二人います。'],
    [
      C('min', ['依法裁處最低額，附上兩通占線的通話紀錄，請區管統一標準', 'Impose the legal minimum, attach the two failed calls, and ask the centre for a common standard', '法定の最低額とし、話し中だった二本の通話記録を添え、統一基準を作るようセンターに求める'], ['標準兩週後出來了，第一條是「先查求助紀錄」', 'The standard comes two weeks later. Rule one: check first whether they called for help', '二週間後に基準ができました。第一条は「まず、助けを求めた記録を確認する」'], 'trust+.04@r local+2 rel+1', { sets: 'co_fair_fine' }),
      C('max', ['比照鄰縣，罰最高額', 'The maximum, like the next county', '隣県にならい最高額とする'], ['規定很一致。專線還是占線', 'The rule is consistent. The care line is still engaged', '基準は統一されました。相談窓口は、今も話し中です'], 'trust-.04@r npi:stayhome:1:14@r info+.01@t'),
      C('line', ['不罰，改把送藥納入隔離關懷包', 'No fine; add medicine delivery to the isolation package instead', '処分はせず、薬の配達を隔離支援に加える'], ['有人投書問：那其他人呢？', 'Someone writes to the paper: what about the others?', '「では、ほかの人は？」という投書が届きました'], 'trust+.02@t local-1 hcw+.01@r', { cost: [2, 0] }),
    ]),

  E('co_no_last_epi', '3-6', 'any', { pov: 'centre_director', r: 'north', c: 'MIA', cast: 'no_peng co_fan', tags: 'support takeover capacity', w: 1.5 },
    ['支援，還是接手', 'Support, or take over', '支援か、肩代わりか'],
    ['苗栗唯一懂流行病學的同仁昨天離職，去了薪水多一萬二的私人醫院，走之前把交接寫了三十頁。區管可以派六個人過去，一週就能把積案清完。范科長站在門口說：「謝謝。可是主任，你們清完會走。走了之後，我們連檔案放在哪裡都不知道。」六個人的車已經在樓下發動。',
      'The only person in Miaoli\'s bureau trained in epidemiology resigned yesterday, for a private hospital and twelve thousand more a month, leaving thirty pages of notes. We could send six people and clear the backlog in a week. Section Chief Fan stands in the doorway. "Thank you. But when it\'s cleared you\'ll go, Director. And then we won\'t even know where the files are." Downstairs the engine is already running.',
      '苗栗の衛生局でただ一人、疫学を学んだ職員が昨日辞めました。月給が一万二千元高い民間病院へ。引き継ぎ書を三十ページ残して。センターが六人送れば、たまった仕事は一週間で片づきます。范課長が戸口で言いました。「ありがとうございます。でも主任、片づいたら皆さんは帰る。そのあと私たちは、資料がどこにあるかもわかりません」。下ではもう、車のエンジンがかかっています。'],
    [
      C('sit', ['只派兩個人，坐在他們的位子旁邊，做他們的助手，待六週', 'Send only two, to sit beside them as their assistants for six weeks', '二人だけ送り、隣に座って助手として六週間働く'], ['第一週比較慢。第七週，他們自己畫出了流行曲線', 'The first week is slower. In the seventh they draw their own epidemic curve', '一週目は遅くなりました。七週目、彼らは自分で流行曲線を描きました'], 'rel+2 data+4 local+4 burn+1', { sets: 'co_sat_beside' }),
      C('six', ['六個人都去，先把人找到再說', 'Send all six; finding people comes first', '六人全員を送る。まず人を見つけることが先だ'], ['積案清完了。范科長送我們到門口，沒有送到停車場', 'The backlog is gone. Fan sees us to the door, not to the car park', '仕事は片づきました。范課長は戸口まで見送り、駐車場までは来ませんでした'], 'asc:21@t burn-3 local-2 rel-1'),
      C('pay', ['替地方防疫職缺爭取加給', 'Fight for a pay supplement for local disease-control posts', '地方の防疫職に手当をつけるよう掛け合う'], ['下一個人撐了三年', 'The next one stays three years', '次の人は、三年続きました'], 'rel+1 local+3 burn-2 hcw+.02@r', { cost: [3, 1], sets: 'co_local_pay' }),
    ]),

  E('co_no_drill', '0', 'any', { pov: 'centre_director', r: 'north', tags: 'tabletop preparedness', w: 1.8 },
    ['兵棋推演，第三題', 'Tabletop exercise, question three', '机上演習、第三問'],
    ['「情境三：週五晚上十點，貴縣出現首例，請撥打聯繫窗口。」今天的演練很順，因為大家都把答案寫在講義上。彭姐忽然說：「那就真的打。」手冊上的第一支電話，是空號。第二支，接起來的是一位很客氣的阿伯，退休四年了，說他很樂意幫忙。第三支是傳真機。會議室裡，沒有人看別人。',
      '"Scenario three. It is ten on a Friday night and your county has its first case. Please ring the duty contact." The exercise has gone smoothly, because everyone has the answers in the handout. Then Sister Peng says: "So ring." The first number in the manual is out of service. The second is answered by a very courteous gentleman who retired four years ago and would be delighted to help. The third is a fax machine. In the meeting room no one looks at anyone.',
      '「想定三。金曜の夜十時、貴県で最初の患者が出ました。連絡窓口に電話してください」。演習は順調でした。皆、答えの載った資料を持っているからです。すると彭さんが言いました。「じゃあ、本当にかけましょう」。手引きの一つ目の番号は使われていません。二つ目に出たのは、四年前に退職したとても丁寧なおじいさん。喜んでお手伝いします、とのこと。三つ目はファックスでした。会議室で、誰も互いの顔を見ません。'],
    [
      C('ugly', ['把這份難看的紀錄原封不動寫進報告，每季突襲撥打一次', 'Put the ugly truth in the report as it is, and ring without warning every quarter', 'みっともない記録をそのまま報告書に書き、三か月ごとに抜き打ちで電話する'], ['下一季，全部有人接，包括那位阿伯', 'Next quarter every call is answered, the retired gentleman\'s included', '次の四半期は全員が出ました。あのおじいさんも'], 'data+6 local+4 rel+1', { sets: 'co_real_phone' }),
      C('fix', ['會後私下更正，報告寫「大致順利」', 'Correct it quietly afterwards and write "largely satisfactory"', '後でこっそり直し、報告には「おおむね順調」と書く'], ['號碼對了。別的錯，沒有人知道', 'The numbers are right now. No one hears about the other mistakes', '番号は直りました。ほかの誤りは、誰も知りません'], 'data+2 local+1'),
      C('blame', ['發函要求各縣市檢討窗口維護', 'Write to every county demanding that it account for its contacts', '各県市に、窓口管理の見直しを求める文書を送る'], ['手冊是我們印的', 'We printed the manual', '手引きを印刷したのは、私たちでした'], 'local-3 rel-1 data+2'),
    ]),

  E('co_no_fan_photo', '2-6', 'any', { pov: 'investigator', r: 'north', c: 'MIA HSQ', cast: 'co_fan no_peng', when: 'rel>=2', tags: 'payoff informal', w: 2.4 },
    ['范科長傳來一張照片', 'A photograph from Section Chief Fan', '范課長から届いた写真'],
    ['照片裡是一間鄉下診所的垃圾桶，滿滿的快篩試劑，全是兩條線。范科長附了一行字：「醫師是好人，怕被停業，一直沒報。我想先跟他喝茶，不想先開單。但這樣我就是知情不報。你說呢？」這個問題，寫在公文上會毀掉三個人。傳給朋友，只是一個問題。',
      'It shows the waste bin of a country clinic, full of rapid tests, every one with two lines. Under it Fan has written: "The doctor is a good man who\'s afraid of being shut down, so he hasn\'t reported. I\'d like to have tea with him before I write him up. But that makes me someone who knew and didn\'t report. What do you think?" On official paper that question would finish three people. Sent to a friend, it is only a question.',
      '写っていたのは、田舎の診療所のごみ箱。迅速検査がいっぱいで、どれも線が二本です。范課長の一文が添えてあります。「先生はいい人です。休診させられるのが怖くて、報告していませんでした。処分の前に、まずお茶を飲みに行きたい。でもそれでは、私も知っていて報告しなかった人になる。どう思いますか」。公文に書けば、三人がつぶれる質問です。友人に送れば、ただの質問でした。'],
    [
      C('tea', ['我們一起去喝茶。今天之內，讓他自己補報', 'We\'ll go and have tea together, and he files the reports himself today', '一緒にお茶を飲みに行く。今日のうちに、先生自身に報告してもらう'], ['四十七件，他寫到半夜，每一件都附了電話', 'Forty-seven. He writes until midnight and gives a phone number for each', '四十七件。先生は夜中までかかって書き、全員の電話番号を添えました'], 'rel+1 data+6 asc:21@t trust+.02@t', { sets: 'co_tea_first' }),
      C('amnesty', ['全區公告：七日內補報，一律不罰', 'Announce for the whole region: late reports within seven days carry no penalty', '全区に告知する。七日以内に追って報告すれば、処分しない'], ['一百九十件。原來不只一個垃圾桶', 'A hundred and ninety. It was never only one bin', '百九十件。ごみ箱は、一つではなかったのです'], 'data+8 local+2 rel+1', { cost: [0, 1] }),
      C('rule', ['「你應該依規定辦。」', '"You ought to follow the rules."', '「規定どおりにすべきです」'], ['已讀。之後，沒有再傳照片來', 'Read. No more photographs after that', '既読。それから、写真は届きません'], 'rel-2 data+1 local-1'),
    ]),

  E('co_no_two_releases', '2-6', 'any', { pov: 'bureau_chief', r: 'north', cast: 'co_fan', when: 'rel<=-2', tags: 'cold press', w: 2.4 },
    ['下午兩點與兩點零三分', 'Two o\'clock, and three minutes past', '午後二時と、二時三分'],
    ['兩點，中央說：工廠群聚十七人，「地方已全面匡列」。兩點零三分，縣府說：二十二人，「仍待中央提供名單」。同一座工廠。記者把兩張新聞稿並排貼出來，一小時內轉了一萬次。我是范科長，我們兩邊的承辦人其實昨晚還在同一個停車場抽菸，只是誰也沒有告訴誰，自己要發稿。',
      'At two the centre says the factory cluster stands at seventeen, and that "the county has listed all contacts." At three minutes past, the county says twenty-two, and that "we are still waiting for the centre\'s list." It is the same factory. A reporter puts the two releases side by side, and within the hour they have been shared ten thousand times. I am Section Chief Fan. Last night the officer in charge on their side and the one on ours were smoking in the same car park. Neither mentioned a press release.',
      '二時、中央は「工場クラスターは十七人、地方はすべての接触者を特定済み」と発表。二時三分、県は「二十二人、中央からの名簿を待っている」と発表。同じ工場です。記者が二つの発表文を並べて載せ、一時間で一万回共有されました。范課長です。実は両方の担当者は昨夜、同じ駐車場でたばこを吸っていました。ただ、発表することを、互いに言わなかったのです。'],
    [
      C('together', ['打給區管：「四點，我們一起站出去，一起說錯在哪。」', 'Ring the centre: "At four we stand up together and say together what went wrong."', 'センターに電話する。「四時に一緒に前へ出て、何が間違っていたか一緒に話しましょう」'], ['那是全年收視率最低，也最有用的一場記者會', 'It is the least watched press conference of the year, and the most useful', 'その年で最も視聴率が低く、最も役に立った会見でした'], 'rel+3 local+3 cred+.02 info-.02@r', { sets: 'co_same_line' }),
      C('correct', ['我方撤稿更正，不解釋', 'Withdraw and correct ours without explanation', 'こちらが取り下げて訂正し、説明はしない'], ['大家記得我們錯了。其實錯的是十七', 'People remember that we were wrong. In fact the wrong one was seventeen', '間違えたのは私たちだと記憶されました。本当に違っていたのは、十七のほうでした'], 'local-1 trust-.02@t data+1'),
      C('defend', ['公布完整時間軸，證明我們有催過名單', 'Publish the full timeline to prove we had asked for the list', '時系列をすべて公開し、名簿を催促していたと証明する'], ['我們贏了這一天', 'We win the day', 'その日は、私たちの勝ちでした'], 'rel-1 local-3 trust+.01@t info+.03@r'),
    ]),
];
