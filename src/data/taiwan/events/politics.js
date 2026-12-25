// Governance: central-local relations, legislature, alert levels, integrity.
import { E, C } from '../dsl.js';

export const POLITICS_EVENTS = [
  E('mayor_first', '1-5', 'any', { tags: 'central-local communication', c: 'TPE NWT TAO TXG TNN KHH KEE', pick: 'random', w: 3, once: false, speaker: 'local' },
    ['下午一點半的直播', 'The 1:30 livestream', '午後一時半の生配信'],
    ['你的記者會是兩點。{country}的首長一點半就開了直播，宣布轄內新增五例，還秀出其中一人的足跡，其中兩筆疫調尚未完成。記者群組炸開，每個人都在問：到底聽誰的？市府發言人說：「市民有知的權利。」你的發言人說：「我們兩點也會說同一件事。」',
      'Your press conference is at two. At half past one the leader of {country} goes live, announcing five new local cases and showing one person\'s movements, though two of the case investigations are not finished. The press group explodes with one question: whom do we listen to? City hall says citizens have a right to know. Your spokesperson says: "We were going to say the same thing at two."',
      'あなたの記者会見は二時です。ところが{country}の首長は一時半に生配信を始め、管内の新規五例を発表し、うち一人の足取りまで示しました。二例の疫学調査はまだ終わっていません。記者たちは「結局、どちらを信じればいいのか」と騒然としています。市側は「市民には知る権利がある」と言い、あなたの報道官は「二時に同じことを言う予定でした」とこぼします。'],
    [
      C('protocol', ['協議：地方講地方、中央講全國，同步發布', 'Agree a protocol: cities on cities, centre on the nation, same time', '協定を結ぶ：地方は地方、中央は全国、同時に発表する'], ['讓出一點鎂光燈，換回同一套數字', 'Give up some spotlight and get back one set of numbers', '脚光を少し譲り、統一された数字を取り戻します'], 'local+9 data+5 pc-3 cred+.01', { sets: 'joint_release' }),
      C('rebuke', ['公開糾正未經查證的資訊', 'Publicly correct the unverified information', '未確認情報を公に訂正する'], ['你是對的，而今晚的標題是「中央槓地方」', 'You are right, and tonight\'s headline is "Centre versus City"', '正しいのはあなたです。今夜の見出しは「中央対地方」です'], 'local-9 cred+.01 info+.02'),
      C('ignore', ['不回應，兩點照常', 'Say nothing and start at two as usual', '反応せず、二時に予定どおり始める'], ['明天直播會在一點十五分開始', 'Tomorrow the livestream will start at 1:15', '明日の配信は一時十五分に始まるでしょう'], 'local-3 info+.03 data-2'),
    ]),

  E('backlog', '3-4', 'respiratory', { tags: 'data transparency', w: 3, speaker: 'data' },
    ['被校正的昨天', 'Yesterday, corrected', '書き換えられた昨日'],
    ['檢驗塞車後，四百例該算在過去一週的個案，今天才進系統。今天若報七百例，曲線陡得嚇人；若回填到各自的採檢日，圖表才正確，卻得解釋為什麼「昨天的數字變了」。副手替它取了一個名字，投影片已經做好。統計同仁小聲說：「方法沒有錯，是名字會被笑。」',
      'After the testing jam, four hundred cases that belong to the past week have only now entered the system. Report seven hundred today and the curve looks terrifying. Backfill them to their sampling dates and the chart is right, but you must explain why yesterday\'s number has changed. Your deputy has coined a name for it and the slide is ready. A statistician murmurs: "The method is fine. It is the name they will laugh at."',
      '検査の滞りで、過去一週間に計上されるべき四百例が、今日になってシステムに入りました。今日の数として七百例と発表すれば曲線は恐ろしく急になり、採取日に振り分ければ図は正確になりますが、「なぜ昨日の数字が変わったのか」を説明しなければなりません。副指揮官は呼び名まで考え、スライドもできています。統計担当が小声で言いました。「方法は正しいです。笑われるのは、名前のほうです」。'],
    [
      C('explain', ['改用發病日曲線，把延遲原因攤開說明', 'Switch to an onset-date curve and lay out the reasons for delay', '発症日別の曲線に改め、遅れの理由を率直に説明する'], ['教全國看懂一張流行曲線', 'Teach a nation to read an epidemic curve', '国民全員に流行曲線の読み方を伝えます'], 'data+9 cred+.03 trust+.01 info-.02', { cost: [0, 2], sets: 'epicurve_public' }),
      C('coin', ['用新名詞帶過，強調趨勢下降', 'Glide past with the new term and stress the downward trend', '新しい用語で乗り切り、減少傾向を強調する'], ['它會變成迷因，而你是主角', 'It will become a meme, and you its hero', 'ネタにされ、主役はあなたになります'], 'cred-.04 info+.05 ly-4 data+2', { sets: 'coined_term' }),
      C('today', ['全部算在今天', 'Count them all today', 'すべて今日の数に入れる'], ['簡單，嚇人，而且錯誤', 'Simple, frightening and wrong', '単純で、恐ろしく、そして誤りです'], 'data-5 alert+.1 trust-.02 econ-.006'),
    ]),

  E('ly_hearing', '1-7', 'any', { tags: 'legislature accountability', w: 2, once: false, speaker: 'legal' },
    ['質詢台前的三小時', 'Three hours at the podium', '質問台の前の三時間'],
    ['立法院衛環委員會。前一位委員要你承諾「零確診」，後一位問你為什麼還不開放。第三位舉起一張放大的表格，那是上週的內部簡報，上面有你畫掉的字。議事人員提醒：說「不知道」，會被剪成十秒；說「我保證」，會被剪成五秒。',
      'The Legislative Yuan\'s health committee. One legislator wants you to promise zero cases; the next asks why you have not yet reopened. A third holds up an enlarged chart from last week\'s internal briefing, with words you had crossed out. Staff warn you: "I don\'t know" will be cut into ten seconds, and "I guarantee" into five.',
      '立法院の衛生環境委員会です。一人の委員は「感染者ゼロ」を約束しろと迫り、次の委員はなぜまだ開放しないのかと問います。三人目が掲げた拡大表は先週の内部資料で、あなたが線で消した文字まで写っています。職員が耳打ちします。「『わかりません』は十秒に、『保証します』は五秒に編集されます」。'],
    [
      C('honest', ['說明已知、未知，以及何時會知道', 'Set out what you know, what you do not, and when you will', 'わかっていること、いないこと、いつわかるかを説明する'], ['無聊的誠實，三週後最值錢', 'Dull honesty, worth most in three weeks', '退屈な誠実さは、三週間後に最も価値を持ちます'], 'ly+7 cred+.03 pc-2', { sets: 'said_unknowns' }),
      C('promise', ['承諾一個日期', 'Promise a date', '期日を約束する'], ['全場安靜了，那個日期會活得比你久', 'The room falls silent; that date will outlive you', '議場は静まります。その日付は、あなたより長く残ります'], 'ly+10 trust+.02 p(.5){cred-.08 conf-.05}{cred+.03}', { sets: 'promised_date' }),
      C('fight', ['當場反擊錯誤指控', 'Hit back at false accusations on the spot', '誤った批判にその場で反論する'], ['支持者歡呼，預算書還在他們手上', 'Supporters cheer; the committee still holds your budget', '支持者は喝采します。予算書は、まだ相手の手の中です'], 'ly-10 conf+.02 info+.02', { next: 'budget_freeze@12' }),
    ]),

  E('budget_freeze', '1-6', 'any', { tags: 'legislature budget', w: 1.5, when: 'm.ly<60', speaker: 'economy' },
    ['凍結的三成', 'The frozen thirty per cent', '凍結された三割'],
    ['第三次追加的特別預算卡在協商桌上：在野黨要求每一筆採購明細，執政黨要求下週通過。三成經費先行凍結，待專案報告後才能動支。隔離津貼、檢驗費與醫護獎金都在那三成裡。一位資深委員私下說：「給我一份我能拿回選區解釋的東西，我就放行。」',
      'The third supplementary budget is stuck at the negotiating table. The opposition wants every procurement line; the ruling party wants it passed next week. Thirty per cent is frozen until you deliver a special report, and it contains the quarantine allowances, testing fees and staff bonuses. A senior legislator says privately: "Give me something I can explain in my district, and I will let it through."',
      '三度目の追加特別予算が協議の席で止まっています。野党は調達の全明細を、与党は来週の可決を求めています。三割は特別報告が終わるまで凍結され、隔離手当も検査費も医療者の奨励金も、その三割の中です。ベテラン委員が内々に言いました。「選挙区で説明できるものを一つくれれば、通しましょう」。'],
    [
      C('dashboard', ['建置公開的防疫支出儀表板', 'Build a public dashboard of outbreak spending', '防疫支出を公開するダッシュボードを作る'], ['連你自己的部門都會緊張', 'Even your own departments will be nervous', '自分の部署まで緊張するでしょう'], 'ly+10 cred+.03 data+2 funds+40', { cost: [3, 2], sets: 'spending_dashboard' }),
      C('local', ['以地方建設換取解凍', 'Trade local projects for the release', '地元事業と引き換えに凍結を解く'], ['政治的老方法，總是有效一次', 'The old way in politics; it always works once', '政治の古い手法です。いつも一度は効きます'], 'funds+45 ly+4 cred-.03 pc-4'),
      C('blame', ['公開指責預算遭杯葛', 'Publicly blame obstruction', '予算が妨害されていると公に非難する'], ['轉移壓力，也轉走善意', 'Shifts the pressure, and the goodwill', '圧力は移りますが、善意も去ります'], 'ly-9 burn+5 trust-.01 income:cut:30'),
    ]),

  E('level_three', '2-3', 'respiratory', { tags: 'alert-level', w: 5, urgent: true, speaker: 'epi' },
    ['提升至第三級', 'Raising the alert to Level 3', '警戒レベル三への引き上げ'],
    ['準則寫得很清楚：單週三起以上社區群聚，或單日十例以上感染源不明的本土個案。今天是十六例，有五例接不上任何一條線。升級意味著室內五人、室外十人、全面戴口罩、八大停業；不升級，意味著你比準則更有把握。離記者會還有四十分鐘，外面的超市已經開始排隊。',
      'The criteria are clear: three or more community clusters in a week, or ten or more local cases of unknown source in a day. Today there are sixteen, and five connect to nothing. Raising the level means five people indoors, ten outdoors, masks everywhere and entertainment venues closed. Not raising it means you are surer than the criteria. The press conference is in forty minutes, and queues are already forming at the supermarkets.',
      '基準は明確です。一週間に三件以上の市中クラスター、または一日に十例以上の感染経路不明の国内例。今日は十六例で、五例はどの線にもつながりません。引き上げれば屋内五人・屋外十人まで、マスクの常時着用、接待業の休業となります。引き上げなければ、基準よりも自分に確信があるということです。会見まで四十分。スーパーにはもう列ができています。'],
    [
      C('national', ['全國同步升至第三級', 'Raise the whole country to Level 3', '全国一斉にレベル三へ引き上げる'], ['重，但不留縫隙', 'Heavy, with no gaps', '重い措置ですが、隙間は残りません'], 'post:.68:28 trust+.02 econ-.03 alert+.15 local+3', { cost: [0, 6], sets: 'level3_national' }),
      C('regional', ['僅疫情縣市升級，其餘加強二級', 'Raise only affected areas; reinforce Level 2 elsewhere', '流行地域のみ引き上げ、ほかは強化レベル二とする'], ['比較精準，人會往外跑', 'More precise; people will move out', 'より的確ですが、人は外へ移動します'], 'post:.42:28 post:.68:28@r econ-.014 seed+14 local-3', { cost: [0, 4], sets: 'level3_regional' }),
      C('hold', ['再觀察四十八小時', 'Observe for another forty-eight hours', 'あと四十八時間様子を見る'], ['也許那五例明天就接上了', 'Perhaps the five will connect tomorrow', '明日には五例がつながるかもしれません'], 'seed+60 seed+30@r cred-.03 econ+.003', { sets: 'level3_delayed' }),
    ]),

  E('lockdown_l4', '3-4', 'respiratory', { tags: 'alert-level lockdown', w: 2, when: 't.hospLoad>0.75', by: 't.hospLoad', speaker: 'epi' },
    ['沒有用過的第四級', 'The level never used', '一度も使われていない第四級'],
    ['準則的最後一頁從來沒有人翻過：非必要不得外出，停班停課。{country}的加護病房還剩四床。商圈其實已經自己空了，捷運量掉了八成，沒有人下令。你的行為科學顧問說：「人們已經做到的，不要用罰單再要求一次。」重症醫學會的理事長說：「我需要的不是八成，是九成五。」',
      'No one has ever turned to the last page of the criteria: no going out unless essential, work and school suspended. {country} has four intensive care beds left. The shopping districts have emptied on their own, and metro ridership is down eighty per cent without an order. Your behavioural adviser says: "Do not use fines to demand what people are already doing." The head of the critical care society says: "I do not need eighty per cent. I need ninety-five."',
      '基準の最後のページは、誰も開いたことがありません。必要不可欠な場合を除く外出禁止、休業と休校。{country}の集中治療室は残り四床です。命令がなくても繁華街は空になり、地下鉄の利用は八割減りました。行動科学の顧問は「すでに人々がしていることを、罰金で求め直さないでください」と言い、集中治療の学会理事長は「必要なのは八割ではなく、九割五分です」と言います。'],
    [
      C('l4', ['宣布第四級，為期十四天', 'Declare Level 4 for fourteen days', '十四日間の第四級を宣言する'], ['時間買到了，價格沒有上限', 'You buy time at an unlimited price', '時間は買えますが、値段に上限はありません'], 'post:.95:14 econ-.07 fat+.10 trust-.02 alert+.2', { cost: [30, 14], sets: 'level4' }),
      C('soft', ['維持三級，公開感謝全民自律並開放床位數據', 'Stay at Level 3, thank the public and publish bed data', 'レベル三を維持し、国民の自制に感謝して病床データを公開する'], ['相信他們，讓他們看見為什麼', 'Trust people, and let them see why', '人々を信じ、その理由を見せます'], 'trust+.04 fat-.02 post:.68:21 seed+10', { sets: 'soft_lockdown' }),
      C('region', ['僅{country}實施，國軍協助民生配送', 'Apply it only in {country}, with soldiers delivering supplies', '{country}のみに適用し、軍が生活物資を配送する'], ['歷史課本會寫這一頁，希望寫得短', 'History books will have this page; one hopes a short one', '歴史の教科書に載る一ページです。短いことを願います'], 'post:.95:14@t econ-.09@t trust-.03@t local-6 burn+5', { cost: [18, 8] }),
    ]),

  E('chain_command', '1-4', 'any', { tags: 'governance cecc', w: 1.5, speaker: 'legal' },
    ['一級開設的會議桌', 'The table at full activation', '一級設置の会議卓'],
    ['指揮中心提升至一級開設後，桌邊多了十七個部會。內政、國防、交通、教育、經濟各有自己的地圖、群組與長官。昨天有兩個單位對同一家旅館發出相反的公文。你是指揮官，但他們的考績不是你打的。',
      'Since the command centre went to its highest activation level, seventeen more ministries sit round the table. Interior, defence, transport, education and economic affairs each have their own maps, chat groups and superiors. Yesterday two agencies sent opposite orders to the same hotel. You are the commander, but you do not write their performance reviews.',
      '指揮センターが一級設置に引き上げられ、卓を囲む省庁は十七増えました。内政、国防、交通、教育、経済はそれぞれ自前の地図、連絡網、上司を持っています。昨日は二つの機関が同じホテルに正反対の公文書を出しました。指揮官はあなたですが、彼らの人事評価を書くのはあなたではありません。'],
    [
      C('one_map', ['共用一張圖、一份日報、一個窗口', 'One map, one daily report, one point of contact', '地図も日報も窓口も、一つに統一する'], ['枯燥的改革，救命的改革', 'A dull reform that saves lives', '退屈で、命を救う改革です'], 'data+7 local+3 burn-3', { cost: [6, 3], sets: 'one_map' }),
      C('premier', ['請行政院長親自主持每日會議', 'Ask the Premier to chair the daily meeting', '行政院長に毎日の会議を主宰してもらう'], ['公文立刻一致，主導權也換了人', 'Orders align at once, and so does who is in charge', '公文書は即座にそろい、主導権も移ります'], 'local+5 data+3 conf-.02 pc+4'),
      C('informal', ['靠私交與通訊群組協調', 'Coordinate through friendships and chat groups', '個人的なつながりと連絡網で調整する'], ['你有四十三個未讀群組', 'You have forty-three unread groups', '未読のグループが四十三あります'], 'burn+6 data-3'),
    ]),

  E('whistleblower', '2-6', 'any', { tags: 'integrity data', w: 1.2, speaker: 'data' },
    ['一封沒有署名的檢舉', 'An unsigned report', '無記名の告発'],
    ['有人把一份試算表寄到你的公務信箱：某縣市連續兩週把重症死亡列為「非相關死因」，讓數字好看一點。寄件者只寫了一句：「我每天負責改這些格子。」若公開，縣府會說是中央羞辱地方；若私下處理，就等於你也知情。',
      'Someone has sent a spreadsheet to your office mailbox. For two weeks one county has been filing deaths under unrelated causes, so that its figures look better. The sender wrote one line: "It is my job to change these cells every day." Go public and the county will say the centre is humiliating it. Handle it quietly and you, too, will have known.',
      '誰かがあなたの公務用アドレスに表計算ファイルを送ってきました。ある県市が二週間にわたり、死亡例を「関連のない死因」に分類し、数字をよく見せていたというのです。送り主の言葉は一行だけでした。「毎日、このセルを書き換えるのが私の仕事です」。公表すれば、県側は中央の侮辱だと言うでしょう。内々に処理すれば、あなたも知っていたことになります。'],
    [
      C('team', ['派聯合小組校正全國死因判定，不點名', 'Send a joint team to re-code deaths nationwide without naming anyone', '合同班を派遣し、全国の死因判定を是正する。名指しはしない'], ['數字會變難看，也變真', 'The numbers get uglier, and truer', '数字は悪くなり、正しくなります'], 'data+10 cred+.02 local-2 trust-.01', { cost: [4, 2], sets: 'deaths_audited' }),
      C('public', ['公開並移送調查', 'Go public and refer it for investigation', '公表し、捜査に付す'], ['正義，以及一場內戰', 'Justice, and a civil war', '正義と、そして内輪の戦いです'], 'local-12 cred+.04 data+6 ly+3', { sets: 'local_war' }),
      C('protect', ['私下要求更正，並調離當事人以保護其身分', 'Ask privately for correction and move the sender to safety', '内々に訂正を求め、告発者は異動させて保護する'], ['對方會懂，或者會以為自己被處罰了', 'They will understand, or think they are being punished', '理解してくれるか、罰だと受け取るか'], 'data+5 local-1 p(.3){cred-.06 ly-6}{local+2}'),
    ]),

  E('leaked_minutes', '2-6', 'any', { tags: 'transparency experts', w: 1.3, speaker: 'comms' },
    ['專家會議紀錄', 'The minutes of the expert panel', '専門家会議の議事録'],
    ['一段錄音流出：專家諮詢會議上，三位委員反對你三週前的決定，而你對外說的是「專家一致支持」。會議紀錄至今沒有公布，因為裡面有爭執。其中一位反對的委員打來說：「我不是要你難看，我只是記得我說過什麼。」',
      'A recording has leaked. At an expert advisory meeting three weeks ago, three members opposed your decision, while in public you said the experts were unanimous. The minutes were never released, because they contain an argument. One of the dissenters calls: "I do not want to embarrass you. I just remember what I said."',
      '録音が流出しました。三週間前の専門家諮問会議で三人の委員があなたの決定に反対していたのに、対外的には「専門家は全会一致で支持した」と説明していました。議事録は、議論の対立が含まれるため公表されていません。反対した委員の一人から電話がありました。「恥をかかせたいわけではありません。ただ、自分が何を言ったかは覚えています」。'],
    [
      C('publish', ['公布完整會議紀錄，更正說法', 'Publish the full minutes and correct yourself', '議事録を全文公表し、説明を訂正する'], ['科學本來就會吵架', 'Science was always an argument', '科学とは、もともと議論するものです'], 'cred+.03 conf-.02 ly+4 trust+.01', { sets: 'minutes_public' }),
      C('summary', ['改為公布摘要', 'Release a summary', '要旨のみ公表する'], ['「有委員持不同看法」佔了一行', '"Some members held other views" gets one line', '「異なる見解の委員もいた」が一行を占めます'], 'cred-.01 info+.01'),
      C('hunt', ['追查洩密者', 'Hunt for the leaker', '漏えい元を追及する'], ['下次開會，沒有人會說真話', 'At the next meeting no one will speak the truth', '次の会議では、誰も本音を言いません'], 'cred-.05 data-5 trust-.02', { sets: 'chilled_experts' }),
    ]),

  E('relief_vouchers', '3-7', 'any', { tags: 'economy relief', w: 2, by: 't.pop', speaker: 'economy' },
    ['紙本、數位，還是現金', 'Paper, digital or cash', '紙か、デジタルか、現金か'],
    ['內需服務業冷得像冬天的游泳池。方案有三：振興券可以帶動消費，但要先印、先領、先排隊；普發現金最快，經濟學家說會進存款簿；精準紓困最公平，表格有六頁。計程車司機在空車裡聽廣播，說：「我不需要振興，我需要客人。」',
      'Domestic services are as cold as a swimming pool in winter. There are three options. Stimulus vouchers push spending, but must be printed, collected and queued for. Cash to everyone is fastest, and economists say it will go into savings. Targeted relief is fairest, and the form has six pages. A taxi driver listening to the radio in an empty cab says: "I don\'t need stimulus. I need passengers."',
      '国内のサービス業は、冬のプールのように冷え切っています。案は三つ。振興券は消費を促しますが、印刷し、受け取り、並ばなければなりません。全員への現金給付は最も早いものの、経済学者は貯蓄に回ると言います。対象を絞った救済は最も公平ですが、申請書は六ページあります。空車のタクシーでラジオを聞く運転手が言いました。「振興はいらない。客が欲しいんだ」。'],
    [
      C('voucher', ['發行振興券，紙本與數位並行', 'Issue stimulus vouchers in paper and digital form', '振興券を紙とデジタルで発行する'], ['夜市會先亮起來', 'The night markets will light up first', '最初に明るくなるのは夜市です'], 'econ+.02 trust+.01', { cost: [55, 3], sets: 'vouchers' }),
      C('cash', ['普發現金', 'Give cash to everyone', '全員に現金を給付する'], ['每個人都有份，包括不需要的人', 'Something for everyone, including those who need nothing', '必要のない人も含めて、全員に渡ります'], 'econ+.012 trust+.03 ly+4', { cost: [75, 0] }),
      C('target', ['精準紓困，簡化為一頁申請', 'Target relief and cut the form to one page', '対象を絞って救済し、申請書は一ページにする'], ['五頁被刪掉的表格，是今天最大的政績', 'The five pages you deleted are today\'s greatest achievement', '削った五ページこそ、今日一番の成果です'], 'econ+.010 trust+.02 burn+3', { cost: [34, 2], sets: 'one_page_relief' }),
      C('later', ['先維持利息補貼與延稅', 'Keep to interest subsidies and tax deferrals for now', '当面は利子補給と納税猶予を続ける'], ['省錢，省不了鐵門拉下的聲音', 'Saves money, not the sound of shutters coming down', '費用は抑えられますが、シャッターの下りる音は止まりません'], 'econ-.006 trust-.02'),
    ]),
];
