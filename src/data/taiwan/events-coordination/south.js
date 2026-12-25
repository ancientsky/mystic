// Coordination, Southern Region: small ageing counties, a dengue city, and a mountain of official letters.
import { E, C } from '../dsl.js';

export const COORD_SOUTH = [
  E('co_so_doughnut', '2-5', 'any', { pov: 'bureau_chief', r: 'south', c: 'CYQ CYI', cast: 'co_hou', tags: 'city-county beds jurisdiction', w: 1.5 },
    ['甜甜圈的中間', 'The hole in the doughnut', 'ドーナツの真ん中'],
    ['嘉義縣把嘉義市圍了一圈。大醫院多半在市裡，病人多半從縣裡來。今天市府的圖表說：本市住院一百二十人。縣長看了問我：「那是他們的人，還是我們的人？」是我們的人，在他們的床上，由雙方各出一半的護理師照顧。如果每一邊都只算自己的，市會以為自己很慘，縣會以為自己沒事。',
      'Chiayi County surrounds Chiayi City like a ring. Most of the large hospitals are inside, and most of the patients come from outside. Today the city\'s chart says: a hundred and twenty in hospital. Our magistrate looks at it and asks me: "Are those their people or ours?" They are our people, in their beds, cared for by nurses from both. If each side counts only its own, the city will think itself stricken and the county will think itself well.',
      '嘉義県は嘉義市をぐるりと囲んでいます。大きな病院の多くは市の中に、患者の多くは県から。今日の市の図には「入院百二十人」とあります。県長が私に聞きました。「それは市の人か、うちの人か」。うちの人が、市のベッドで、両方の看護師に世話をされています。それぞれが自分の分だけ数えれば、市は深刻だと思い、県は無事だと思うでしょう。'],
    [
      C('one', ['縣市合用一張床位表，同一時間、同一個人更新', 'One bed table for city and county, updated at the same hour by the same person', '県と市で病床表を一つにし、同じ時刻に同じ人が更新する'], ['那個人，早上在市府，下午在縣府', 'That person spends mornings at the city and afternoons at the county', 'その人は、午前は市、午後は県にいます'], 'rel+1 data+5 local+3 surge:14@r', { sets: 'co_ring_table' }),
      C('two', ['同時公布兩個數字：依居住地、依醫院', 'Publish both figures: by residence and by hospital', '居住地別と病院別、二つの数字を発表する'], ['沒有人看得懂。但沒有人能說被隱瞞', 'No one understands them. No one can say anything was hidden', '誰にも理解されません。でも、隠したとは言わせません'], 'data+3 info+.01@r trust+.01@r'),
      C('own', ['各縣市公布自己的', 'Let each publish its own', 'それぞれが自分の数字を発表する'], ['縣裡星期天照常辦桌', 'On Sunday the county holds its banquets as usual', '日曜、県ではいつもどおり宴会が開かれました'], 'data-3 local-1 seed+15@r'),
    ]),

  E('co_so_spray', '2-5', 'vector', { pov: 'investigator', r: 'south', c: 'TNN', cast: 'so_huang', tags: 'dengue fogging', w: 1.6 },
    ['大家要看見煙', 'People want to see the smoke', '人々は煙を見たい'],
    ['台南市府每天接到三百通電話：「為什麼還沒來噴藥？」黃技士的臉盆說，問題在水溝和屋頂，噴藥只殺得到今天在飛的。市府的科長不是不懂，他說：「你們是中央，可以講科學。我是地方，我每天要面對那三百通電話。不噴，里長明天就不幫我敲門了。沒有里長，你的科學進不了任何一扇門。」',
      'Tainan\'s city hall gets three hundred calls a day: "Why haven\'t you come to spray?" Technician Huang\'s basin says the trouble is in gutters and on rooftops, and that spray kills only what is flying today. The city\'s section chief knows that perfectly well. "You\'re the centre. You can talk science. I\'m local, and I have those three hundred calls. If I don\'t spray, tomorrow the wardens won\'t knock on doors for me. And without the wardens your science doesn\'t get through a single door."',
      '台南市には毎日三百件の電話が来ます。「なぜ薬をまきに来ないのか」。黄技師の洗面器によれば、問題は排水溝と屋上で、薬が殺すのは今日飛んでいる蚊だけです。市の課長もそれはわかっています。「そちらは中央だから、科学を語れる。私は地方で、毎日その三百件に向き合う。まかなければ、明日から里長が戸をたたいてくれない。里長がいなければ、そちらの科学は一軒も入れません」。'],
    [
      C('trade', ['一條巷子換一條巷子：先一起清完積水，隔天就來噴', 'Lane for lane: clear the standing water together, and the sprayers come next day', '路地ごとの交換条件。一緒に水たまりをなくせば、翌日に薬をまきに来る'], ['里長們開始比賽誰的巷子先清完', 'The wardens begin to compete over whose lane is done first', '里長たちが、どの路地が先に終わるか競い始めました'], 'rel+1 npi:vector:3:21@t trust+.03@t local+3', { sets: 'co_lane_trade' }),
      C('science', ['堅持不噴，區管派人接那三百通電話', 'No spraying, and the centre\'s people answer the three hundred calls', '薬はまかない。三百件の電話にはセンターの職員が出る'], ['第一天，我們有兩個人哭了', 'On the first day two of us end in tears', '初日、私たちの二人が泣きました'], 'npi:vector:2:21@t rel+1 burn+4 trust-.01@t'),
      C('smoke', ['先噴再說，民眾安心最重要', 'Spray first; reassurance matters most', 'とにかくまく。安心が第一だ'], ['煙散了。水還在', 'The smoke clears. The water is still there', '煙は消えました。水は、残っています'], 'trust+.02@t npi:vector:1:14@t seed+12@t', { cost: [1, 0] }),
    ]),

  E('co_so_election', '1-6', 'any', { pov: 'centre_director', r: 'south', fest: 'election', cast: 'co_hou', tags: 'election rally even-handed', w: 2 },
    ['距離投票，還有十九天', 'Nineteen days to the vote', '投票まで、あと十九日'],
    ['執政的縣長週末要辦造勢晚會，三萬人。對手下週也要辦，兩萬五千人。中央和縣府不同黨，我建議兩場都改規模，兩邊都說我是對方派來的。侯局長把門關上，倒了茶：「我下個月還要在這裡上班，不管誰贏。主任，你給我一個兩邊都罵得一樣大聲的標準，我就敢執行。」',
      'The sitting magistrate has a rally this weekend for thirty thousand. The challenger has one next week, for twenty-five thousand. The county and central government belong to different parties. I advise both camps to scale down, and each says the other sent me. Director Hou of the county bureau shuts the door and pours tea. "Next month I still have to work here, whoever wins. Give me a rule that both sides will curse equally loudly, and I\'ll dare to enforce it."',
      '現職の県長は週末に三万人の決起集会を開きます。対立候補は来週、二万五千人。県と中央は別の政党です。両方に規模の縮小を勧めたところ、どちらからも「相手の回し者だ」と言われました。県衛生局の侯局長は扉を閉め、お茶を入れました。「誰が勝っても、私は来月もここで働くんです。両方が同じくらい大声で怒る基準をください。それなら実行できます」。'],
    [
      C('same', ['同一套標準，選前就寫好、同一天公布：人數、間距、戴口罩、通風', 'One standard for both, written in advance and published the same day: numbers, spacing, masks, air', '両者に同じ基準を事前に作り、同じ日に公表する。人数、間隔、マスク、換気'], ['兩邊都罵，音量經侯局長鑑定：一樣大', 'Both curse it. Equally loudly, in Hou\'s expert opinion', '両方が怒りました。侯局長の鑑定では、同じ音量です'], 'npi:gatherings:2:21@r rel+1 cred+.02 pc-1', { sets: 'co_same_rule' }),
      C('advise', ['只提供風險說明，由主辦單位自行決定', 'Explain the risk and leave it to the organisers', '危険性だけを説明し、判断は主催者に任せる'], ['兩邊都很滿意。病毒也是', 'Both are satisfied. So is the virus', 'どちらも満足しました。ウイルスもです'], 'local+1 seed+30@r'),
      C('ban', ['兩場都請指揮中心下令停辦', 'Ask the command centre to ban them both', '指揮センターに、両方の中止命令を求める'], ['剩下十九天，所有人只談這一件事', 'For nineteen days no one talks of anything else', '残り十九日間、話題はそれだけになりました'], 'npi:gatherings:3:21@r pc-3 local-4 trust-.02@r'),
    ]),

  E('co_so_two_orders', '2-6', 'any', { pov: 'health_nurse', r: 'south', c: 'YUN CYQ', cast: 'so_man co_hou', tags: 'health-station conflicting-orders', w: 1.7 },
    ['同一天早上的兩道命令', 'Two orders on the same morning', '同じ朝の、二つの命令'],
    ['我是秀滿。八點零五分，縣局：「今日優先完成八十五歲以上疫苗造冊。」八點十分，區管：「今日優先完成養護機構採檢。」兩邊都寫「優先」，兩邊都是我認識、我喜歡的人。我有五個人，其中一個今天要去生小孩。我把兩張紙用磁鐵並排貼在冰箱上，拍照，同時傳給他們兩個，寫：「麻煩你們先打一架。」',
      'Hsiu-Man speaking. Five past eight, from the county: "Today\'s priority is the vaccination register for everyone over eighty-five." Ten past eight, from the centre: "Today\'s priority is testing the care homes." Both say "priority." Both come from people I know and like. I have five staff, and one of them is having a baby today. I put the two papers side by side on the fridge with magnets, take a photograph and send it to both of them. "Would you two kindly fight it out first?"',
      '秀満です。八時五分、県から「本日は八十五歳以上のワクチン名簿を優先せよ」。八時十分、センターから「本日は介護施設の検査を優先せよ」。どちらも「優先」、どちらも私の知っている、好きな人たちです。職員は五人、うち一人は今日出産です。二枚の紙を冷蔵庫に磁石で並べて貼り、写真を撮り、両方に送りました。「まず二人でけんかして決めてください」。'],
    [
      C('one', ['兩邊合成每天一張「今日只有一件」，由阿長決定順序', 'The two merge into one daily slip: "Today, one thing only." The head nurse decides the order', '両者で一日一枚の「今日は一つだけ」にまとめ、順番は師長が決める'], ['第一張寫著：「今天，去看嬰兒。」', 'The first slip reads: "Today, go and see the baby"', '最初の一枚には「今日は、赤ちゃんを見に行く」とありました'], 'rel+2 burn-4 local+3 trust+.02@r', { sets: 'co_one_slip so_man_backed' }),
      C('hands', ['區管自己派人去採檢，造冊留給衛生所', 'The centre sends its own people to test and leaves the register to the station', '検査はセンターが自分で人を出し、名簿は衛生所に任せる'], ['採檢的人迷路了。長輩指的路', 'The testers get lost. An old man shows them the way', '検査班は道に迷い、お年寄りに道を教わりました'], 'burn-2 asc:7@t rel+1 data+2'),
      C('both', ['「兩件都很重要，請盡力。」', '"Both are important. Please do your best."', '「どちらも重要です。最善を尽くしてください」'], ['她盡力了。照片還貼在冰箱上', 'She does her best. The photograph stays on the fridge', '最善を尽くしました。写真は、まだ冷蔵庫に貼ってあります'], 'burn+5 rel-1 hcw-.02@r data+1'),
    ]),

  E('co_so_item_nine', '0-6', 'any', { pov: 'investigator', r: 'south', cast: 'so_yu co_hou', tags: 'liaison-meeting', w: 1.2 },
    ['聯繫會議，第九案', 'Liaison meeting, item nine', '連絡会議、第九議案'],
    ['每季一次的聯繫會議，十四個單位，每個單位八分鐘，八分鐘都在唸投影片。第九案，臨時動議，通常沒有人講話。侯局長看著錶。玉姐忽然站起來說：「我們上個月，漏了一個個案三天。是我漏的。我想知道有沒有別人也是。」冷氣的聲音變得很大。然後，角落有一隻手舉起來。',
      'The quarterly liaison meeting: fourteen agencies, eight minutes each, and each reads eight minutes of slides. Item nine is any other business, at which no one ever speaks. Director Hou looks at a watch. Then Sister Yu stands up. "Last month we missed a case for three days. I was the one who missed it. I\'d like to know if it has happened to anyone else." The air conditioning grows very loud. Then, in a corner, a hand goes up.',
      '三か月に一度の連絡会議。十四の機関が八分ずつ、八分間スライドを読み上げます。第九議案は「その他」、いつも誰も発言しません。侯局長が時計を見ています。すると玉さんが立ち上がりました。「先月、私たちは患者を一人、三日間見落としました。見落としたのは私です。ほかにも、そういう方はいませんか」。エアコンの音が大きく聞こえます。やがて隅で、手が一つ上がりました。'],
    [
      C('flip', ['以後投影片先傳閱，會議只談「我們漏了什麼」，不記名', 'From now on slides go round beforehand and the meeting discusses only "what we missed," without names', '今後、資料は事前に回し、会議では「何を見落としたか」だけを匿名で話す'], ['下一季，會議超時兩小時。沒有人先走', 'Next quarter it runs two hours over. No one leaves early', '次の会議は二時間延びました。先に帰る人はいません'], 'rel+2 data+5 local+4', { sets: 'co_item_nine' }),
      C('thank', ['謝謝那兩隻手，個案會後處理', 'Thank the two of them and deal with both cases afterwards', '手を挙げた二人に礼を言い、件は会議の後で扱う'], ['會後，又有三個人來找玉姐', 'Afterwards three more people come to find Sister Yu', '会議の後、さらに三人が玉さんの所へ来ました'], 'rel+1 data+2'),
      C('minutes', ['列入紀錄，請兩單位提檢討報告', 'Minute it, and ask both agencies for a written account', '議事録に残し、二つの機関に報告書を求める'], ['第九案，從此又安靜了', 'Item nine is silent again from then on', '第九議案は、また静かになりました'], 'data+1 rel-2 local-1'),
    ]),

  E('co_so_antiviral', '3-5', 'respiratory zoonotic', { pov: 'centre_director', r: 'south', c: 'YUN CYQ TNN', cast: 'co_hou', tags: 'antiviral allocation', w: 1.2 },
    ['藥在台南，人在台西', 'The medicine is in Tainan, the patients are in Taixi', '薬は台南に、患者は台西に'],
    ['抗病毒藥依醫院層級配發，所以八成在台南的大醫院。雲林沿海的老人家，發燒第一天去診所，診所說要轉診，轉診要一個半小時，沒有車，孫子週末才回來。等到週末，藥就沒用了。台南的科長說：「給出去，我這裡明天不夠怎麼辦？」這不是自私，他昨晚才簽了三張病危通知。',
      'Antivirals are allotted by grade of hospital, so eighty per cent are in Tainan\'s big ones. On the Yunlin coast an old person goes to the clinic on the first day of fever. The clinic refers. The hospital is an hour and a half away, there is no car, and the grandson comes home at the weekend. By the weekend the medicine is no use. "If I give it away," says Tainan\'s section chief, "what do I do tomorrow if I run short?" That is not selfishness. Last night the hospital wrote to three families to prepare them for the worst.',
      '抗ウイルス薬は病院の規模で配分され、八割が台南の大病院にあります。雲林沿岸のお年寄りは、発熱の初日に診療所へ行きます。診療所は紹介状を書きますが、病院まで一時間半、車はなく、孫が帰るのは週末です。週末には、もう薬は効きません。台南の課長は言います。「渡して、明日うちが足りなくなったら？」。わがままではありません。昨夜も三人の家族に、危篤を知らせたばかりです。'],
    [
      C('lend', ['台南「借」三成，區管書面保證七十二小時內補回', 'Tainan "lends" thirty per cent; the centre guarantees in writing to replace it within seventy-two hours', '台南が三割を「貸し」、センターが七十二時間以内の補充を書面で保証する'], ['第七十一小時，貨到了。科長把保證書裱了起來', 'At hour seventy-one the lorry arrives. Tainan has the guarantee framed', '七十一時間目に荷が届きました。課長は保証書を額に入れました'], 'tx:21@r rel+1 local+3 supply-2', { sets: 'co_kept_promise' }),
      C('van', ['由衛生所機車送藥到府，處方用視訊開', 'Health stations deliver by scooter, and doctors prescribe by video', '衛生所がスクーターで薬を届け、処方は画面越しに行う'], ['阿長說，她本來就每天騎這條路', 'She rides that road every day anyway, says the head nurse', '師長は「どうせ毎日走る道だから」と言いました'], 'tx:14@t burn+3 trust+.03@t', { cost: [1, 0] }),
      C('rule', ['維持依醫院層級配發', 'Keep to allotment by hospital grade', '病院の規模による配分を続ける'], ['月底，台南剩下四百份，過期', 'At the end of the month Tainan has four hundred left, out of date', '月末、台南に四百人分が残りました。期限切れです'], 'data+1 trust-.03@r rel-1'),
    ]),

  E('co_so_hou_shutter', '2-6', 'any', { pov: 'centre_director', r: 'south', c: 'YUN CYQ', cast: 'co_hou so_yu', when: 'rel>=2', tags: 'payoff confession', w: 2.4 },
    ['侯局長來喝茶', 'Director Hou comes to tea', '侯局長がお茶を飲みに来た'],
    ['侯局長沒有預約，自己開車來，手上一盒土豆。喝完第二杯才說：「縣裡那家醫院，院內感染，十天了。院長是縣長的表弟，他請我『緩一緩』。我緩了四天。這四天我沒有睡。」這句話，寫在紙上，局長就沒了。說給我聽，是把鑰匙交給我。土豆是剛炒的，還是溫的。',
      'Director Hou has come without an appointment, driving alone, with a box of roasted peanuts. Not until the second cup does it come out. "That hospital in the county has had an outbreak on its wards for ten days. The superintendent is the magistrate\'s cousin and asked me to go slowly. I went slowly for four days. I haven\'t slept for the four." On paper that sentence would end a career. Said to me, it is a key laid in my hand. The peanuts are fresh from the pan and still warm.',
      '侯局長が約束もなく、自分で車を運転して、煎ったピーナツを一箱持って来ました。二杯目のお茶を飲み終えて、やっと話します。「県内のあの病院で、院内感染が十日続いている。院長は県長のいとこで、『少し待って』と頼まれた。四日待った。その四日、眠れなかった」。紙に書けば、局長の職は終わりです。私に話すのは、鍵を渡すことでした。ピーナツは煎りたてで、まだ温かい。'],
    [
      C('front', ['「今天由中央主動查核，你配合就好。四天的事，你自己選時間說。」', '"Today the centre will inspect of its own accord, and you simply cooperate. The four days are yours to tell, when you choose."', '「今日、中央が自主的に立ち入り、そちらは協力するだけでいい。四日のことは、ご自分で時期を選んで話してください」'], ['三個月後，局長在檢討會上自己說了', 'Three months later, at the review, Hou tells it unprompted', '三か月後の検証会議で、局長は自分から話しました'], 'rel+1 surge:21@t asc:21@t local+2 trust+.01@t', { sets: 'co_key_kept' }),
      C('law', ['「我必須報上去。我陪你一起寫。」', '"I have to report this. I\'ll write it with you."', '「報告しなければなりません。一緒に書きます」'], ['局長被調職。走之前寄來一箱土豆', 'Hou is transferred, and before leaving sends a crate of peanuts', '局長は異動になりました。発つ前に、ピーナツが一箱届きました'], 'data+4 cred+.02 local-2 asc:21@t'),
      C('silent', ['「我當作沒聽到，你趕快處理。」', '"I didn\'t hear that. Deal with it quickly."', '「聞かなかったことにします。早く対処してください」'], ['現在有兩個人睡不著了', 'Now there are two of us who cannot sleep', '眠れない人が、二人になりました'], 'seed+18@t burn+2 p(.4){cred-.04 trust-.04@t}{local+1}'),
    ]),

  E('co_so_three_visits', '2-5', 'any', { pov: 'investigator', r: 'south', cast: 'so_yu', when: 'rel<=-2', tags: 'cold duplicate-visits', w: 2.4 },
    ['今天第三組按門鈴的人', 'The third team to ring the bell today', '今日三組目の訪問者'],
    ['開門的是一位剛喪母的女兒。早上九點，衛生所來過。十一點，市府來過。現在下午兩點，是我和玉姐，中央的。三組人問的是同樣的十七個問題，因為三個單位都覺得另外兩個不會分享。她看著我們的背心，很平靜地說：「第六題，你們要我再說一次我媽媽是幾點走的，對嗎？」',
      'The woman who opens the door has just lost her mother. At nine the health station came. At eleven the city came. It is now two, and here are Sister Yu and I, from the centre. All three teams ask the same seventeen questions, because each believes the other two won\'t share. She looks at our vests. "Question six," she says, quite calmly. "You want me to tell you again what time my mother died. Is that right?"',
      '扉を開けたのは、母親を亡くしたばかりの娘さんでした。九時に衛生所が、十一時に市が来ました。今は午後二時、中央の玉さんと私です。三組とも同じ十七の質問をします。どこも、ほかの二つは情報をくれないと思っているからです。彼女は私たちのベストを見て、静かに言いました。「第六問ですね。母が何時に亡くなったか、もう一度言えばいいんですか」。'],
    [
      C('leave', ['收起問卷，向她道歉。回車上打給市府與衛生所，今晚就合併', 'Put the form away and apologise. From the car, ring the city and the health station and merge the files tonight', '調査票をしまい、おわびする。車から市と衛生所に電話し、今夜のうちに記録を一つにする'], ['三份問卷，沒有一份是一樣的。合起來才看得出來', 'No two of the three forms agree. Together they make sense', '三枚の調査票は、どれも違っていました。合わせて初めて、見えてきました'], 'rel+3 data+4 trust+.02@t', { sets: 'co_one_visit' }),
      C('sit', ['不問了。玉姐留下來，陪她坐一會兒', 'Ask nothing. Sister Yu stays and sits with her a while', 'もう聞かない。玉さんが残り、しばらくそばに座る'], ['她自己說了第十八件事，問卷上沒有', 'She tells us an eighteenth thing that is not on any form', '彼女は自分から、調査票にない十八番目のことを話しました'], 'trust+.03@t data+2 rel+1 asc:7@t'),
      C('ask', ['「不好意思，很快就好。」', '"I\'m sorry. It won\'t take long."', '「申し訳ありません。すぐ終わります」'], ['她回答完，把門關上。之後那條巷子，都沒有開門', 'She answers and shuts the door. After that no one in the lane opens theirs', '彼女は答え終えて扉を閉めました。その路地では、それから誰も扉を開けません'], 'data+1 trust-.05@t asc:7@t'),
    ]),

  E('co_so_who_decided', '6-7', 'any', { pov: 'centre_director', r: 'south', cast: 'co_hou so_yu', tags: 'blame aftermath', w: 1.7 },
    ['「請敘明當日由何人決定」', '"State who took the decision that day"', '「当日、誰が決定したかを明記されたい」'],
    ['監察院來函，問去年九月十四日，那所國小晚了兩天停課，是誰決定的。我找出紀錄：區管「建議考慮」，縣府「研議中」，學校「等候通知」。三句話都是真的，沒有一句是決定。那兩天，有一個孩子進了加護病房，現在會走路了，慢慢的。侯局長打來說：「主任，我們要不要先對一下⋯⋯」停了一下，「算了，我不想對。」',
      'A letter from the Control Yuan. Last September the fourteenth, a primary school closed two days late. Who decided? I find the record. Centre: "suggests considering." County: "under study." School: "awaiting notice." All three are true, and none is a decision. In those two days a child went into intensive care, and can walk again now, slowly. Director Hou rings. "Shall we just compare what we\'re each going to..." A pause. "No. I don\'t want to compare."',
      '監察院から文書が来ました。昨年九月十四日、あの小学校の休校が二日遅れたのは、誰の決定か。記録を探しました。センター「検討を提案」、県「検討中」、学校「通知待ち」。三つとも本当で、どれも決定ではありません。その二日の間に、一人の子どもが集中治療室に入りました。今は歩けます。ゆっくりと。侯局長から電話です。「主任、少し話を合わせて⋯⋯」。間がありました。「いや、やめよう。合わせたくない」。'],
    [
      C('both', ['聯名回覆：「沒有人決定。這就是問題。」附上修正後的流程', 'Answer jointly: "No one decided. That was the fault." Enclose the corrected procedure', '連名で答える。「誰も決めていませんでした。それが問題です」。改めた手順を添える'], ['新流程第一條：「誰，在幾點以前。」', 'The first line of the new procedure: "Who, and by what time"', '新しい手順の一行目は「誰が、何時までに」です'], 'rel+2 cred+.03 local+3 data+3', { sets: 'co_who_by_when' }),
      C('mine', ['「是我。我該說得更清楚。」', '"It was I. I ought to have been clearer."', '「私です。もっとはっきり言うべきでした」'], ['申誡一次。那個孩子的媽媽寄來一張卡片，只寫了謝謝', 'One reprimand. The child\'s mother sends a card with two words on it: thank you', '戒告一回。あの子のお母さんからカードが届きました。「ありがとう」とだけ書いてありました'], 'conf-.01 rel+2 trust+.02@r hcw+.01@r'),
      C('papers', ['檢附全部公文，證明中心已善盡建議之責', 'Enclose every document to show that the centre had duly advised', 'すべての文書を添え、センターは助言の責任を果たしたと示す'], ['文件是完整的。沒有人再問第二次，也沒有人再打電話來', 'The file is complete. No one asks again, and no one rings again', '書類は完璧です。二度と問われず、二度と電話も来ませんでした'], 'rel-2 local-3 cred-.01'),
    ]),
];
