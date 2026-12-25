// Coordination, Kaohsiung-Pingtung Region: a bureau larger than the centre, a long rural county and an archipelago.
import { E, C } from '../dsl.js';

export const COORD_KAOPING = [
  E('co_kp_bigger', '1-5', 'any', { pov: 'centre_director', r: 'kaoping', c: 'KHH', cast: 'kp_kao', tags: 'municipality role', w: 1.5 },
    ['「你們來，是要做什麼？」', '"And what is it you\'ve come to do?"', '「それで、皆さんは何をしに？」'],
    ['高雄市衛生局的防疫團隊比我們整個中心還大：自己的防疫醫師、自己的實驗室、經歷過三次大型登革熱疫情的老科長。我帶著三個人走進他們的指揮所，七十個人同時抬頭。老科長很客氣，拉了三張椅子，然後真的很好奇地問：「你們來，是要做什麼？」這是一個好問題。我在車上準備的答案，忽然都不太好用。',
      'Kaohsiung\'s disease control team is bigger than our whole centre. It has its own medical officers, its own laboratory, and an old section chief who has been through three great dengue seasons. I walk into the command post with three people, and seventy look up. The chief courteously pulls out three chairs and then asks, with real curiosity: "And what is it you\'ve come to do?" It is a good question. The answers I prepared in the car no longer seem much use.',
      '高雄市衛生局の防疫班は、私たちのセンター全体より大きいのです。自前の防疫医師、自前の検査室、大きなデング熱の流行を三度経験したベテラン課長。三人を連れて指揮所に入ると、七十人が一斉に顔を上げました。課長は丁寧に椅子を三つ出し、心から不思議そうに尋ねます。「それで、皆さんは何をしに？」。いい質問です。車の中で用意した答えが、急に役に立たなくなりました。'],
    [
      C('else', ['「做你們做不到的：跨縣市、跨部會、跟台北吵架。」', '"What you can\'t: cross county lines, cross ministries, and quarrel with Taipei."', '「皆さんにできないことを。県境を越え、省庁を越え、台北とけんかします」'], ['老科長笑了，遞來一張寫好的清單：十一項', 'The chief laughs and hands over a list already written. Eleven items', '課長は笑い、もう書いてあった一覧を差し出しました。十一項目です'], 'rel+2 local+3 pc-1', { sets: 'co_eleven_items' }),
      C('learn', ['「來學。」讓三個人跟著他們跑一週', '"To learn." Let the three follow their teams for a week', '「学びに来ました」。三人を一週間、現場に同行させる'], ['第三天，他們教我們怎麼看屋頂', 'On day three they teach us how to read a rooftop', '三日目、屋上の見方を教わりました'], 'rel+1 data+3 npi:vector:2:14@t'),
      C('command', ['「代表指揮中心督導。」', '"We\'re here to supervise, on behalf of the command centre."', '「指揮センターを代表し、監督に来ました」'], ['椅子還在。人都回去工作了', 'The chairs are still there. Everyone has gone back to work', '椅子は残っています。人は皆、仕事に戻りました'], 'rel-2 local-2 data+1'),
    ]),

  E('co_kp_crew', '1-5', 'any', { pov: 'quarantine_officer', r: 'kaoping', c: 'KHH PIF', cast: 'kp_hai', tags: 'port fisheries jurisdiction', w: 1.4 },
    ['船在高雄，家在東港，藥在漁會', 'The boat in Kaohsiung, home in Donggang, the medicine at the fishermen\'s association', '船は高雄、家は東港、薬は漁協'],
    ['一艘漁船靠在前鎮，船籍屏東，船員住東港的岸置所，三個發燒。高雄說船歸他們、人不歸；屏東說人歸他們、船不歸；漁業單位說，他們管的是魚。我是海哥，我算了一下：為了三個人，現在有五個機關在開會，每一個都派了很認真的人。三個船員坐在岸邊，問我：「我們是不是做錯什麼？」',
      'A boat lies at Qianzhen in Kaohsiung. It is registered in Pingtung. Its crew live in a shore hostel in Donggang, and three have a fever. Kaohsiung says the boat is theirs but not the men. Pingtung says the men are theirs but not the boat. The fisheries office says that what it manages is fish. I am Brother Hai, and by my count five agencies are meeting over three men, each represented by someone who truly cares. The three sit on the quay and ask me: "Did we do something wrong?"',
      '前鎮に漁船が一隻。船籍は屏東、船員は東港の宿泊施設に住み、三人が発熱しています。高雄は「船はうち、人は違う」、屏東は「人はうち、船は違う」、漁業機関は「うちが管理するのは魚です」。海です。数えてみると、三人のために五つの機関が会議中。どこも、まじめな人を出しています。岸に座った三人が私に聞きました。「僕たち、何か悪いことをしましたか」。'],
    [
      C('orange', ['先送醫，帳之後再分：建立「先收治、後結算」協定', 'Treat first and divide the bill later: make that a standing agreement', 'まず治療、精算は後。「先に受け入れ、後で清算」の協定を作る'], ['五個機關花了四個月才分完那筆帳：一萬兩千元', 'It takes five agencies four months to settle the bill: twelve thousand NT dollars', '五つの機関が精算を終えるまで四か月。額は一万二千元でした'], 'rel+1 trust+.03@r asc:14@t local+3', { sets: 'co_treat_first' }),
      C('port', ['由檢疫站以港區案件收下，三個人都歸我', 'The quarantine post takes it as a port matter; all three are mine', '検疫所が港の案件として引き受ける。三人とも私の担当だ'], ['海哥今天的橘子，分成了三份', 'Brother Hai\'s orange is shared three ways today', '海さんの今日のみかんは、三つに分けられました'], 'asc:14@t burn+3 surv.border+1'),
      C('meet', ['等五個機關的會議結論', 'Wait for the five agencies to conclude', '五つの機関の会議の結論を待つ'], ['會議結論是：擇期再議', 'They conclude that the matter should be taken up at a later date', '会議の結論は「日を改めて協議」でした'], 'rel-1 seed+9@t trust-.02@t'),
    ]),

  E('co_kp_penghu_beds', '2-5', 'any', { pov: 'bureau_chief', r: 'kaoping', c: 'PEN', cast: 'co_yen', tags: 'offshore beds request', w: 1.4 },
    ['澎湖要的不是口罩', 'It isn\'t masks that Penghu needs', '澎湖に必要なのは、マスクではない'],
    ['我是澎湖的顏科長。中央的物資船來了，整齊得很漂亮：口罩三十萬片。我們倉庫裡，本來就有四十萬片。我們缺的是一位會插管的醫師，和一張不用坐飛機就能到的加護病床。可是表格上沒有這一欄，我填「其他」，系統說：其他，限二十字。我寫了十九個字：「我們缺一個人，能讓病人撐到飛機來。」',
      'I am Section Chief Yen, in Penghu. The central supply ship has come, beautifully stacked: three hundred thousand masks. Our warehouse already holds four hundred thousand. What we lack is one doctor who can intubate, and one intensive care bed that doesn\'t need an aircraft to reach. The form has no box for that. I choose "Other." The system says: Other, one line only. I use the line. "We need one person who can keep a patient alive until the plane comes."',
      '澎湖の顔課長です。中央の物資の船が来ました。きれいに積まれたマスク三十万枚。倉庫にはもう四十万枚あります。足りないのは、気管挿管のできる医師一人と、飛行機に乗らずに行ける集中治療のベッド一床です。でも申請書にその欄はありません。「その他」を選ぶと、短く書けと出ます。だから短く書きました。「飛行機が来るまで患者を持たせられる人を、一人」。'],
    [
      C('rotate', ['高雄四家醫院輪流派醫師駐澎湖，每班兩週', 'Four Kaohsiung hospitals take turns to post a doctor to Penghu, two weeks each', '高雄の四つの病院が交代で、二週間ずつ医師を澎湖に送る'], ['第一位醫師暈船。第二位留下來了', 'The first doctor is seasick. The second stays for good', '最初の医師は船酔いしました。二人目は、そのまま残りました'], 'surge:35@t rel+2 trust+.04@t local+2', { cost: [2, 0], sets: 'co_penghu_doctor' }),
      C('box', ['口罩轉給恆春，並請中央在表格上加一欄：「你們真正缺什麼？」', 'Pass the masks to Hengchun, and get a box added to the form: "What do you really lack?"', 'マスクは恒春へ回し、申請書に「本当に足りないものは？」の欄を加えてもらう'], ['第一個月，收到二百一十四個答案，沒有一個是口罩', 'In the first month there are two hundred and fourteen answers. Not one says masks', '最初の一か月で二百十四の答えが届きました。マスクは一つもありません'], 'supply+3 data+4 rel+1', { sets: 'co_real_need' }),
      C('sign', ['簽收，謝謝中央', 'Sign for them and thank the capital', '受領の署名をし、中央に礼を言う'], ['現在有七十萬片口罩', 'We now have seven hundred thousand masks', 'これでマスクは七十万枚です'], 'supply+2 p(.4){trust-.04@t}{local+1}'),
    ]),

  E('co_kp_all_schools', '2-4', 'respiratory contact enteric', { pov: 'epi_physician', r: 'kaoping', c: 'PIF', cast: 'kp_kao', tags: 'school-closure overreaction', w: 1.4 },
    ['全縣停課的那張圖卡', 'The county-wide closure', '全県休校の告知画像'],
    ['一位國小學生確診。中央的標準是該班停課；晚上九點，縣長在臉書貼出圖卡：全縣停課一週，按讚兩萬。我是高醫師，圖卡在醫學上站不住腳。可是衛生局的同仁傳來一句話：「去年這個縣，有一個孩子死在等報告的那天晚上。縣長去過告別式。」我看著圖卡，也看著那句話，不知道該先回哪一個。',
      'One primary-school pupil tests positive. The national rule is to close that class. At nine at night the magistrate posts a graphic: every school in the county shut for a week. Twenty thousand likes. I am Dr Kao, and medically the graphic does not stand up. Then a colleague at the bureau sends me one line. "Last year a child in this county died on the night we were waiting for the result. The magistrate went to the funeral." I look at the graphic, and at the line, and do not know which to answer first.',
      '小学生が一人、陽性になりました。中央の基準では、そのクラスだけが休みです。夜九時、県長がフェイスブックに画像を載せました。「全県一週間休校」。「いいね」が二万。高です。医学的には根拠が足りません。すると衛生局の同僚から一行届きました。「去年この県で、結果を待っていた夜に、子どもが一人亡くなりました。県長は告別式に行っています」。画像と、その一行。どちらに先に返事をすればいいのか、わかりません。'],
    [
      C('call', ['打給縣長，先談那個孩子，再談怎麼把一週改成三天、加上全校採檢', 'Ring the magistrate. Speak first of the child, and then of turning a week into three days with testing', '県長に電話する。まずあの子の話を、それから一週間を三日にし、全校検査を加える話をする'], ['通話四十分鐘，前三十分鐘沒有談到停課', 'The call lasts forty minutes. For the first thirty no one mentions closure', '通話は四十分。最初の三十分、休校の話は出ませんでした'], 'rel+2 npi:schools:1:7@t data+3 trust+.03@t', { sets: 'co_the_child' }),
      C('support', ['尊重縣府決定，協助安排孩子的午餐與托育', 'Respect the decision, and help with lunches and childcare', '県の決定を尊重し、子どもの昼食と預かりを手伝う'], ['四千個孩子，平常只有在學校才吃得飽', 'There are four thousand children who eat properly only at school', '学校でしかおなかいっぱい食べられない子が、四千人いました'], 'npi:schools:2:7@t local+2 econ-.002@t trust+.01@t', { cost: [1, 0] }),
      C('correct', ['在記者會上指出該措施不符標準', 'Point out at the press conference that it does not meet the standard', '会見で、基準に合わない措置だと指摘する'], ['我說的每一個字都對', 'Every word I say is correct', '私の言葉は、一つ残らず正しいものでした'], 'rel-2 local-3 trust-.02@t cred+.01'),
    ]),

  E('co_kp_hengchun_car', '1-6', 'any', { pov: 'health_nurse', r: 'kaoping', c: 'PIF', cast: 'kp_muni', tags: 'specimen logistics quiet-good', w: 1.3 },
    ['檢體車三點開，門診四點結束', 'The specimen car leaves at three, the clinic ends at four', '検体車は三時に出る。診療は四時に終わる'],
    ['恆春這邊的衛生所，下午四點看完最後一個病人，而區管的檢體車三點就出發了。所以下午的檢體都要等到明天，報告晚一天，隔離晚一天。這件事已經六年了，沒有人做錯，只是沒有人同時知道兩個時間。今天慕妮來支援，看著時鐘問我：「三點是誰訂的？」我說不知道。她說：「那就是可以改的意思。」',
      'At our health station down in Hengchun the last patient is seen at four. The centre\'s specimen car leaves at three. So afternoon samples wait until tomorrow, the results are a day late, and so is isolation. It has been like this for six years. No one did anything wrong. It is only that no one ever knew both times at once. Today Muni is helping us out, and looks at the clock. "Who decided on three?" I say I don\'t know. "Then it can be changed," says Muni.',
      '恒春の衛生所で最後の患者を診終えるのは午後四時。センターの検体車が出るのは三時です。だから午後の検体は翌日まで待ち、結果も隔離も一日遅れます。もう六年になります。誰も悪くありません。二つの時刻を同時に知っている人がいなかっただけです。今日はムニさんが応援に来て、時計を見て聞きました。「三時って、誰が決めたの？」。知りませんと答えると、「じゃあ、変えられるってことね」。'],
    [
      C('four', ['打給司機。改成四點二十分', 'Ring the driver. Make it twenty past four', '運転手に電話する。四時二十分に変更'], ['司機說：「好啊。我本來三點也沒事。」', '"Fine," says the driver. "I never knew why it was three"', '運転手は言いました。「いいよ。なんで三時なのか、俺も知らなかった」'], 'data+5 rel+1 asc:14@t', { sets: 'co_four_twenty' }),
      C('map', ['把全區所有衛生所的門診時間和車班畫在同一張圖上', 'Draw every station\'s clinic hours and every car on a single chart', '全区の衛生所の診療時間と車の便を一枚の図にする'], ['一張圖，又找到九個三點', 'One chart, and nine more three o\'clocks', '一枚の図から、同じ「三時」がさらに九つ見つかりました'], 'data+7 surv.labnet+1 rel+1 burn+2', { cost: [1, 0], sets: 'co_four_twenty' }),
      C('letter', ['依程序函請區管評估調整', 'Write formally to ask the centre to consider an adjustment', '手続きどおり、センターに変更の検討を求める文書を送る'], ['七週後回函：「錄案研議。」', 'Seven weeks later: "Noted for consideration"', '七週間後の回答は「検討事項として記録」でした'], 'data-1 local+1'),
    ]),

  E('co_kp_two_podiums', '2-6', 'any', { pov: 'investigator', r: 'kaoping', c: 'KHH PIF', cast: 'kp_kao', tags: 'press cameras', w: 1.3 },
    ['兩支麥克風的距離', 'The distance between two microphones', '二本のマイクの距離'],
    ['聯合記者會前十五分鐘。市府的人把講台往左挪了三十公分，中央的人又挪回來。兩邊都很有禮貌。主角是一位在火鍋店染疫的老師，但沒有人在談她。手語翻譯員站在中間，兩手垂著，問我：「請問，我要站在誰旁邊？」全場只有她，今天的位置是真的有人需要的。',
      'Fifteen minutes before a joint press conference. Someone from the city moves the lectern thirty centimetres to the left. Someone from the centre moves it back. Both are perfectly polite. The story is about a teacher infected in a hotpot restaurant, but no one is talking about her. The sign-language interpreter stands in the middle, hands at rest, and asks me: "Excuse me, whom should I stand beside?" Hers is the only place in the room today that anyone truly needs.',
      '合同会見の十五分前。市の人が演台を左へ三十センチ動かし、中央の人が戻します。どちらもとても丁寧です。本来の主役は、鍋料理店で感染した先生ですが、誰もその話をしていません。手話通訳者が真ん中に立ち、手を下ろしたまま私に聞きました。「すみません、私はどなたの隣に立てばいいですか」。今日この部屋で、本当に必要とされている立ち位置は、その人のものだけです。'],
    [
      C('middle', ['手語翻譯站正中間，兩位長官分站兩側', 'The interpreter in the centre, and an official on either side', '手話通訳者を真ん中に、二人の責任者はその両側に'], ['照片登上頭版。圖說寫的是翻譯員的名字', 'The picture makes the front page. The caption gives the interpreter\'s name', '写真は一面に載り、説明には通訳者の名前がありました'], 'rel+1 trust+.03@r local+2 cred+.01', { sets: 'co_same_line' }),
      C('city', ['市府主講，中央坐第一排答問題', 'The city speaks, and the centre answers questions from the front row', '市が話し、中央は最前列で質問に答える'], ['隔天台北來電：「你們人呢？」', 'Next day Taipei rings: "Where were you?"', '翌日、台北から電話です。「君たちはどこにいたんだ」'], 'rel+2 local+3 conf-.005'),
      C('two', ['各開各的', 'Hold two separate ones', '別々に開く'], ['兩場都遲到十分鐘，因為記者只有一組', 'Both start ten minutes late, because there is only one set of reporters', 'どちらも十分遅れました。記者は一組しかいないからです'], 'rel-1 info+.03@r'),
    ]),

  E('co_kp_pumps', '1-6', 'any', { pov: 'centre_director', r: 'kaoping', c: 'KHH PIF', cast: 'co_yen kp_kao', when: 'rel>=2', months: [6, 10], tags: 'payoff typhoon mutual-aid', w: 2.4 },
    ['三個電話，沒有一張公文', 'Three phone calls and not one letter', '電話三本、文書はゼロ'],
    ['颱風剛過。林邊淹到腰，屏東缺抽水機；高雄缺護理師，急診外面排到馬路；澎湖兩樣都不缺，但是船停了，十二位護理師困在高雄，本來是來受訓的。顏科長打來：「我那十二個，反正回不來，你先用。」屏東打給高雄，高雄的抽水機已經上路。沒有人問誰指揮。我站在電話旁邊，發現自己今天的工作，是不要擋路。',
      'The typhoon has just passed. In Linbian the water is waist-high and Pingtung lacks pumps. Kaohsiung lacks nurses, with the emergency queue out in the road. Penghu lacks neither, but the boats have stopped and twelve of its nurses, over for training, are stranded in Kaohsiung. Section Chief Yen rings. "My twelve can\'t get home anyway. Use them." Pingtung rings Kaohsiung. Kaohsiung\'s pumps are already on the road. No one asks who is in command. I stand by the telephone and find that my job today is to keep out of the way.',
      '台風が過ぎた直後です。林辺は腰まで浸水し、屏東にはポンプが足りない。高雄は看護師が足りず、救急の列は道路まで。澎湖はどちらも足りていますが、船が止まり、研修に来ていた看護師十二人が高雄で足止めです。顔課長から電話が来ました。「うちの十二人、どうせ帰れないから、使って」。屏東が高雄に電話すると、ポンプはもう出発していました。誰が指揮するのか、誰も聞きません。私は電話の横に立ち、今日の自分の仕事は邪魔をしないことだと気づきました。'],
    [
      C('insure', ['補上文書：保險、加班費、返程機票，全部由中心辦', 'See to the paperwork ourselves: insurance, overtime and tickets home', '書類は後から整える。保険、残業代、帰りの航空券、すべてセンターが手配する'], ['十二個人，一個都沒有自己付錢', 'Not one of the twelve pays for anything', '十二人の誰も、自分ではお金を払いませんでした'], 'surge:21@r rel+1 hcw+.03@r local+3', { cost: [1, 0], sets: 'co_no_letter' }),
      C('write', ['把今天寫成一頁的互助協定，請三位縣市首長補簽', 'Turn today into a one-page agreement for three local heads to sign afterwards', '今日のことを一ページの相互支援協定にまとめ、三人の首長に後から署名してもらう'], ['三個政黨，一頁紙，九分鐘', 'Three parties, one page, nine minutes', '三つの政党、一枚の紙、九分でした'], 'surge:14@r local+5 rel+1 pc-1', { sets: 'co_no_letter' }),
      C('order', ['暫停所有調度，等中心統一分配', 'Halt all of it until the centre can allocate centrally', 'すべての移動を止め、センターが一括で割り振る'], ['抽水機在台一線路肩停了四小時', 'The pumps wait four hours on the shoulder of Highway 1', 'ポンプは台一線の路肩で四時間止まりました'], 'rel-2 local-4 trust-.03@r'),
    ]),

  E('co_kp_article', '2-5', 'any', { pov: 'bureau_chief', r: 'kaoping', c: 'KHH', when: 'rel<=-2', tags: 'cold refusal law', w: 2.4 },
    ['第幾條，第幾項', 'Which article, which paragraph', '第何条、第何項'],
    ['我是高雄的老科長。中央「建議」酒吧停業，我們沒有照做，回了一封公文，引用傳染病防治法，說明地方主管機關得視實際情況採行措施。對方也回一封，引用同一部法律。法條我背得出來，他們也背得出來。我做了三十年，知道一件事：兩個機關開始互相引用條文的時候，酒吧裡的人，就只剩酒保在照顧了。',
      'I am the old section chief in Kaohsiung. The centre "recommends" that bars should close. We have not done it. We wrote back citing the Communicable Disease Control Act, under which local authorities take measures as circumstances require. They wrote back citing the same Act. I know the articles by heart, and so do they. After thirty years there is one thing I know. When two agencies start quoting the law at each other, the only one left looking after the people in the bar is the barman.',
      '高雄のベテラン課長です。中央はバーの休業を「勧告」しましたが、私たちは従わず、伝染病防治法を引用し、地方は実情に応じて措置を取れると文書で答えました。向こうも同じ法律を引用して返してきました。条文は私も向こうも暗記しています。三十年やって、一つわかったことがあります。二つの役所が条文を引用し合い始めたら、バーにいる人の面倒を見ているのは、バーテンダーだけです。'],
    [
      C('bar', ['約區管的人今晚在酒吧見，不帶公文', 'Ask the centre to meet at a bar tonight, without any papers', '今夜、バーで会おうとセンターを誘う。文書は持たない'], ['酒保先開口：「你們要不要聽我怎麼想？」通風、實名、十一點打烊', 'The barman speaks first. "Want to know what I think?" Open the windows, keep a list, shut at eleven', '先に口を開いたのはバーテンダーでした。「俺の考え、聞きます？」。換気、名簿、十一時閉店'], 'rel+3 npi:gatherings:1:21@t trust+.03@t local+3', { sets: 'co_apology' }),
      C('close', ['照中央建議停業，由市府補貼', 'Close them as recommended, with city money to tide them over', '勧告どおり休業とし、市が補償する'], ['酒保收到補貼，但沒有收到班表', 'The barman gets a grant, and no shifts', 'バーテンダーには補償金が届きました。勤務表は届きません'], 'npi:gatherings:2:21@t econ-.003@t local+1', { cost: [2, 0] }),
      C('reply', ['再回一封，附大法官解釋', 'Write again, and enclose a constitutional interpretation', 'もう一通返す。憲法解釈を添えて'], ['公文很漂亮。週末有四十三個人', 'It is a handsome letter. By the weekend there are forty-three', '見事な文書でした。週末には、患者が四十三人になりました'], 'rel-1 local-3 seed+16@t'),
    ]),
];
