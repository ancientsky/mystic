// Field investigations III: vector-borne and vaccine-preventable diseases, plus tuberculosis.
import { E, C } from '../dsl.js';

export const FIELD_VECTOR = [
  E('fd_vb_onset_place', '1-6', 'vector', { pov: 'investigator', months: [5, 11], tags: 'dengue craft', w: 1.6 },
    ['發病前兩週，她在哪裡', 'Where she was two weeks before', '発病の二週間前、どこにいたか'],
    ['登革熱確診，住在北區。噴藥要以哪裡為中心？家裡，還是別的地方？\n\n我問她發病前兩週的白天都在哪裡。她想了很久：市場、女兒家、醫院陪病三個晚上、還有每週二的土風舞。病媒蚊白天叮人，所以要問的不是她住哪裡，是她白天坐在哪裡。',
      'A confirmed dengue case, living in the north district. Where should the spraying be centred: her home, or somewhere else?\n\nI ask where she spent the daytime in the two weeks before onset. She thinks for a long while: the market, her daughter\'s house, three nights at the hospital with her husband, and folk dancing every Tuesday. These mosquitoes bite by day, so the question is not where she sleeps but where she sits.',
      'デング熱の確定例、住まいは北区です。殺虫剤の散布は、どこを中心にすべきでしょう。自宅か、別の場所か。\n\n発病前二週間の日中の居場所を聞きました。彼女は長く考えます。市場、娘の家、夫の付き添いで病院に三晩、そして毎週火曜の社交ダンス。この蚊は昼に刺すので、聞くべきは、どこで寝たかではなく、どこで座っていたかです。'],
    [
      C('day', ['以白天活動地為中心，五處同時孳清', 'Centre it on where she spent her days: five places at once', '日中の活動場所を中心に、五か所同時に対策する'], ['土風舞的場地旁邊，有六個廢輪胎', 'Beside the dance floor are six abandoned tyres', 'ダンスの会場の横に、廃タイヤが六本ありました'], 'data+6 npi:vector:3:14@t', { sets: 'fd_day_places' }),
      C('home', ['以住家為中心半徑五十公尺', 'Centre it on her home, fifty metres', '自宅を中心に半径五十メートル'], ['她家很乾淨。她女兒家也是', 'Her home is spotless. So is her daughter\'s', '彼女の家はとてもきれいでした。娘の家も'], 'npi:vector:2:7@t data+1 p(.4){seed+10@t}'),
      C('index', ['先做病媒指數調查，再決定範圍', 'Survey the larval indices first, then decide the radius', '先に幼虫指数を調べ、それから範囲を決める'], ['三天。三天裡，蚊子不會等', 'Three days. The mosquitoes do not wait three days', '三日かかります。蚊は三日待ちません'], 'data+4 seed+6@t'),
    ]),

  E('fd_vb_radius', '2-6', 'vector', { pov: 'epi_physician', months: [5, 11], tags: 'dengue spraying', w: 1.4 },
    ['半徑五十，還是一百', 'Fifty metres, or a hundred', '半径五十か、百か'],
    ['噴藥的範圍要畫在地圖上。五十公尺，兩百戶，今天就能做完；一百公尺，八百戶，要三天，而且第三天的人會問：為什麼現在才來。\n\n里長說：「要嘛今天全部噴完，要嘛不要噴。噴一半，剩下那一半的人會打電話給議員。」黃技士只說了一句：「中間那條巷子，有一排沒有加蓋的水溝。」',
      'The radius goes on the map. Fifty metres is two hundred households and can be finished today. A hundred is eight hundred and takes three days, and on the third day people will ask why we are only coming now.\n\n"Either you do it all today or not at all," says the warden. "If you do half, the other half ring their councillor." Technician Huang says only: "There\'s a lane in between with a row of open gutters."',
      '散布の範囲を地図に描きます。五十メートルなら二百世帯、今日中に終わります。百メートルなら八百世帯、三日かかり、三日目の人には「なぜ今ごろ」と言われます。\n\n里長が言います。「今日全部やるか、やらないかだ。半分だけなら、残りの半分が議員に電話する」。黄技師はひと言。「間の路地に、ふたのない側溝が並んでいます」。'],
    [
      C('gutter', ['跟著水溝畫，不照圓形', 'Follow the gutters, not a circle', '円ではなく、側溝に沿って描く'], ['形狀很醜，但是那是蚊子的地圖', 'An ugly shape, and it is the mosquitoes\' map', '形はいびつですが、それが蚊の地図です'], 'data+6 npi:vector:3:14@t', { sets: 'fd_gutter_map' }),
      C('big', ['一百公尺，分三天，第一天先公告', 'A hundred metres over three days, announced on day one', '百メートル、三日間。初日に予告する'], ['第三天的人沒有抱怨，因為他們早就知道', 'On day three no one complains, because they knew', '三日目の人たちは文句を言いません。知っていたからです'], 'npi:vector:2:21@t trust+.02@t', { cost: [1, 0] }),
      C('small', ['五十公尺，今天做完', 'Fifty metres, finished today', '五十メートル、今日中に'], ['第九天，第二例在八十公尺外', 'On day nine the second case is eighty metres out', '九日目、二人目の患者は八十メートル先でした'], 'npi:vector:3:7@t p(.5){seed+14@t}'),
    ]),

  E('fd_vb_je_pig', '1-5', 'vector zoonotic', { pov: 'investigator', months: [5, 7], tags: 'japanese-encephalitis', w: 1.2 },
    ['黃昏，水稻田與豬舍之間', 'Dusk, between the paddy and the pig shed', '夕暮れ、水田と豚舎の間'],
    ['一位五十八歲的農民，發燒、意識改變，日本腦炎陽性。他沒有打過疫苗；那個年代還沒有全面接種。\n\n三斑家蚊在黃昏出沒，在水田繁殖，豬是增幅宿主。他的家，正好在兩者之間。鄰居有三位長輩，也都沒有打過。',
      'A farmer of fifty-eight, fever and altered consciousness, positive for Japanese encephalitis. He was never vaccinated; universal vaccination came later than his childhood.\n\nThe vector bites at dusk and breeds in paddy fields, and pigs amplify the virus. His house stands between the two. Three of his elderly neighbours have never been vaccinated either.',
      '五十八歳の農業者が発熱と意識の変化を来し、日本脳炎が陽性でした。予防接種は受けていません。全員接種が始まる前の世代です。\n\n媒介する蚊は夕暮れに活動し、水田で繁殖します。豚は増幅動物です。彼の家は、その二つの間にありました。近所の高齢者三人も、接種を受けていません。'],
    [
      C('adults', ['替周邊未接種成人安排疫苗與防蚊，黃昏避免戶外工作', 'Vaccinate unprotected adults nearby, with repellent and no dusk work', '周辺の未接種の大人に接種と防蚊を手配し、夕方の屋外作業を避ける'], ['第一位來打的，是他太太', 'The first to come is his wife', '最初に打ちに来たのは、奥さんでした'], 'uptake:21@t data+4 trust+.03@t', { sets: 'fd_je_adults' }),
      C('pigs', ['與動物單位合作，查周邊豬舍與蚊密度', 'Work with the animal service on nearby sheds and mosquito density', '動物の担当と協力し、周辺の豚舎と蚊の密度を調べる'], ['豬舍在上風處，四百公尺', 'The shed is upwind, four hundred metres away', '豚舎は風上、四百メートル先にありました'], 'data+5 surv.sentinel+1 local+2', { sets: 'fd_one_health' }),
      C('spray', ['加強噴藥', 'Spray more', '散布を強化する'], ['水田很大。非常大', 'The paddy fields are large. Very large', '水田は広いのです。とても広い'], 'npi:vector:2:14@t data+1'),
    ]),

  E('fd_vb_scrub', '1-6', 'vector', { pov: 'epi_physician', months: [4, 9], tags: 'scrub-typhus', w: 1.2 },
    ['焦痂要脫衣服才看得到', 'You have to ask them to undress', '服を脱いでもらわないと見えない'],
    ['高燒十天，三家診所都說感冒。病人是鐵路維修工，在草叢裡工作。\n\n我請他捲起袖子，沒有。學姐在旁邊很客氣地說：「不好意思，可以請你站起來，拉一下褲頭嗎？」腰帶下緣，一個黑色的焦痂，他自己從來沒有看過。',
      'Ten days of fever, and three clinics have said influenza. The patient maintains railway track and works in long grass.\n\nI ask him to roll up his sleeves: nothing. My senior says politely: "Excuse me. Could you stand up and lower your waistband a little?" Just below the belt is a black scab that he has never seen.',
      '十日間の高熱、三つの診療所で風邪と言われました。患者は鉄道の保線作業員で、草むらで働きます。\n\n袖をまくってもらっても、何もありません。先輩が丁寧に言いました。「すみません、立って、ベルトのところを少し下げてもらえますか」。ベルトの下に、黒いかさぶた。本人は一度も見たことがありません。'],
    [
      C('treat', ['當場給藥，不等報告', 'Treat now, without waiting for the laboratory', 'その場で治療を始め、結果を待たない'], ['隔天早上，他打電話來說餓了', 'Next morning he rings to say he is hungry', '翌朝、彼から「おなかがすいた」と電話がありました'], 'tx:14@t trust+.03@t data+3', { sets: 'fd_eschar' }),
      C('teach', ['把「要看哪裡」做成一張圖，發給轄區診所', 'Make a one-page picture of where to look and send it to local clinics', '「どこを見るか」の図を一枚作り、地域の診療所に配る'], ['兩個月內，轄區多了九例，都在第三天確診', 'Nine more cases in two months, all diagnosed by day three', '二か月で九例増え、どれも三日目に診断されました'], 'data+6 surv.sentinel+1 asc:21@r', { sets: 'fd_eschar' }),
      C('lab', ['抽血送驗，等報告', 'Take blood and wait', '採血して結果を待つ'], ['報告第五天出來。他第四天住進加護病房', 'The result comes on day five. He went to intensive care on day four', '結果は五日目に出ました。彼は四日目に集中治療室に入りました'], 'data+2 p(.45){hcw-.02@t trust-.02@t}'),
    ]),

  E('fd_vpd_measles_window', '1-5', 'respiratory', { pov: 'investigator', tags: 'measles exposure-window', w: 1.6 },
    ['七十二小時與六天', 'Seventy-two hours and six days', '七十二時間と六日'],
    ['麻疹確診，發疹前四天到發疹後四天都有傳染力。他在這段期間去過急診、便利商店、一場婚宴。\n\n接觸者如果沒有免疫力，七十二小時內接種疫苗可能來得及；六天內可以用免疫球蛋白保護高風險的人。時間是這一題唯一的變數，而婚宴是前天。',
      'A confirmed measles case, infectious from four days before the rash to four days after. In that window he visited an emergency department, a convenience store and a wedding banquet.\n\nFor contacts without immunity, vaccine within seventy-two hours may still work; immunoglobulin can protect high-risk people within six days. Time is the only variable in this problem. The wedding was the day before yesterday.',
      '麻疹の確定例。発疹の四日前から四日後まで、人にうつします。その間に救急外来、コンビニ、結婚披露宴に行っていました。\n\n免疫のない接触者には、七十二時間以内の接種が間に合うことがあります。高リスクの人は、六日以内なら免疫グロブリンで守れます。この問題の変数は時間だけ。披露宴は、一昨日でした。'],
    [
      C('clock', ['先排時間最緊的：婚宴名單今晚全部打完', 'Work by the clock: finish the wedding list tonight', '時間の迫る順に。披露宴の名簿は今夜中に終える'], ['凌晨兩點，第一百零九通。還剩四小時', 'Two in the morning, call a hundred and nine. Four hours left', '午前二時、百九本目。残り四時間です'], 'uptake:7@t asc:14@t data+4 burn+3', { sets: 'fd_clock_first' }),
      C('risk', ['先找高風險者：嬰兒、孕婦、免疫不全', 'Find the high-risk first: babies, pregnant women, the immunosuppressed', '高リスクの人を先に。乳児、妊婦、免疫不全の人'], ['急診那一夜，有一位三個月大的嬰兒', 'There was a three-month-old in the emergency department that night', 'あの夜の救急外来に、生後三か月の赤ちゃんがいました'], 'tx:7@t data+5 trust+.02@t', { sets: 'fd_clock_first' }),
      C('letter', ['發文請各單位協助通知', 'Write to the venues and ask them to notify people', '各施設に通知の協力を求める文書を送る'], ['婚宴的名單，在新娘的雲端硬碟裡', 'The wedding list is in the bride\'s cloud drive', '披露宴の名簿は、花嫁のクラウドの中にありました'], 'data+1 seed+9@r'),
    ]),

  E('fd_vpd_records', '1-5', 'respiratory', { pov: 'investigator', tags: 'immunity-records', w: 1.3 },
    ['黃卡、健保紀錄，還有記憶', 'The yellow card, the record and the memory', '黄色い手帳、記録、そして記憶'],
    ['醫院要我們提供「需要接種的員工名單」。全院兩千三百人，接種紀錄在三個地方：健保資料、黃卡、還有各自的記憶。\n\n有人說「小時候應該有打」，有人說「我媽說有」。驗抗體要三天，打疫苗兩分鐘，但是懷孕的人不能打。先問年齡和懷孕，還是先驗？',
      'The hospital wants a list of staff who need vaccination. Two thousand three hundred people, and the records are in three places: the insurance system, the yellow card and their own memories.\n\n"I probably had it as a child." "My mother says I did." Testing antibodies takes three days; vaccinating takes two minutes; and pregnant staff must not be vaccinated. Do you ask about age and pregnancy first, or test first?',
      '病院から「接種が必要な職員の名簿」を求められました。全体で二千三百人、記録は三か所にあります。保険のデータ、黄色い手帳、そして本人の記憶。\n\n「子どものころに受けたはず」「母が受けたと言っている」。抗体検査は三日、接種は二分、ただし妊娠中の人には打てません。年齢と妊娠を先に聞くか、先に検査するか。'],
    [
      C('triage', ['先用出生年份與懷孕分流，再決定誰需要驗', 'Sort by year of birth and pregnancy, then decide who needs testing', '生年と妊娠で振り分け、それから誰を検査するか決める'], ['兩千三百人，剩下三百一十人需要驗', 'Of two thousand three hundred, three hundred and ten need a test', '二千三百人のうち、検査が必要なのは三百十人になりました'], 'data+6 uptake:14@t burn-2', { sets: 'fd_triage_records' }),
      C('all', ['全院驗抗體，最準確', 'Test everyone: it is the most accurate', '全員の抗体を調べる。最も正確だ'], ['三天後報告出來。暴露已經是第四天', 'Results on day three. The exposure was four days ago', '三日後に結果。曝露からは四日目です'], 'data+4 burn+4 supply-2'),
      C('shot', ['不分青紅皂白，全部補一劑', 'Just give everyone a dose', '区別せず、全員に一回接種する'], ['有一位同仁懷孕七週，她沒有說', 'One member of staff is seven weeks pregnant and did not say', '妊娠七週の職員が一人いました。言っていませんでした'], 'uptake:7@t p(.3){trust-.05@t priv+3}'),
    ]),

  E('fd_tb_contacts', '0-6', 'respiratory', { pov: 'investigator', tags: 'tuberculosis contacts', w: 1.4 },
    ['八小時，還是四十小時', 'Eight hours, or forty', '八時間か、四十時間か'],
    ['一位貨運司機，痰塗片陽性。同車的只有他一個人，但是調度室很小，二十幾個人輪流進出；他還每週三晚上打牌，一桌四個人，打到半夜。\n\n匡列的標準是同一天共處八小時以上，或累計四十小時以上。調度室裡的人，每天十五分鐘，三個月。算一算，超過了。',
      'A lorry driver, sputum smear positive. He drives alone, but the dispatch room is small and twenty-odd people pass through it; and every Wednesday evening he plays cards, four at a table, until midnight.\n\nThe threshold is eight hours together in a day, or forty hours in total. The people in the dispatch room are there fifteen minutes a day, for three months. Work it out: it is over forty.',
      'トラック運転手、喀痰塗抹陽性。運転は一人ですが、配車室は狭く、二十人余りが出入りします。さらに毎週水曜の夜、四人で夜中までトランプをしています。\n\n接触者の基準は、一日八時間以上、または累計四十時間以上。配車室の人たちは一日十五分、それが三か月。計算すると、四十時間を超えます。'],
    [
      C('add', ['把累計時數算出來，調度室全部納入', 'Add up the hours and include the whole dispatch room', '累計時間を計算し、配車室の全員を含める'], ['兩位潛伏感染，一位胸部 X 光有陰影', 'Two latent infections and one chest film with a shadow', '潜伏感染が二人、胸部写真に影が一人'], 'data+6 asc:21@t', { sets: 'fd_forty_hours' }),
      C('cards', ['先查牌搭子四人', 'Start with the four at the card table', 'まずトランプの四人を調べる'], ['四個人裡，有一位已經咳了兩個月', 'One of the four has been coughing for two months', '四人のうち一人は、もう二か月咳をしていました'], 'data+5 asc:14@t'),
      C('alone', ['他一個人開車，接觸者不多', 'He drives alone; there are not many contacts', '一人で運転している。接触者は多くない'], ['半年後，調度室的第二例', 'Six months later, a second case from the dispatch room', '半年後、配車室から二人目が出ました'], 'data-2 seed+6@r'),
    ]),

  E('fd_tb_hard_case', '0-6', 'respiratory', { pov: 'investigator', tags: 'tuberculosis dots', w: 1.4 },
    ['他把藥倒進水溝', 'He pours the pills into the gutter', '薬を側溝に捨てる人'],
    ['都治關懷員小陳每天早上去，第十一天，看見他把藥倒進水溝。他說吃了頭暈，而且「吃了也沒有用，我早就壞掉了」。\n\n他獨居、酗酒、六十二歲，是多重抗藥性結核。停藥的代價不只是他。小陳問我：「要通報強制住院嗎？」',
      'Hsiao-Chen, the treatment supporter, goes every morning. On day eleven he sees the man pour the pills into the gutter. They make him dizzy, he says, and anyway "I\'m finished already, what good are they?"\n\nHe lives alone, he drinks, he is sixty-two, and his tuberculosis is multi-drug resistant. Stopping does not only cost him. "Do we apply for compulsory admission?" asks Hsiao-Chen.',
      '服薬支援員の陳さんは、毎朝通っています。十一日目、彼が薬を側溝に捨てるのを見ました。めまいがするし、「どうせ俺はもう駄目だから、飲んでも同じだ」と言います。\n\n一人暮らし、酒、六十二歳、多剤耐性結核です。やめる代償は、本人だけのものではありません。「強制入院を申請しますか」と陳さんが聞きました。'],
    [
      C('why', ['先處理頭暈與酒，問他想不想活下去', 'Deal with the dizziness and the drinking, and ask whether he wants to live', 'めまいと酒に対処し、生きたいかどうかを聞く'], ['他說，想看到孫子畢業。還有一年四個月', 'He says he\'d like to see his grandson graduate. A year and four months', '孫の卒業を見たい、と言いました。あと一年四か月です'], 'data+4 trust+.03@t tx:28@t', { cost: [1, 0], sets: 'fd_ask_why' }),
      C('switch', ['與主治醫師討論換藥、改成長效或住院調整', 'Discuss changing the regimen, or admission to adjust it', '主治医と相談し、薬を変えるか入院して調整する'], ['換藥後，他開始自己提醒小陳不要遲到', 'On the new regimen he starts reminding Hsiao-Chen not to be late', '薬を変えてから、彼は陳さんに「遅れるな」と言うようになりました'], 'tx:28@t data+3 hcw+.01@t'),
      C('force', ['依法申請強制隔離治療', 'Apply for compulsory isolation and treatment', '法に基づき強制隔離治療を申請する'], ['他在醫院裡吃了藥。出院那天，沒有人知道他去哪裡', 'In hospital he takes his pills. On the day he leaves, no one knows where he goes', '病院では薬を飲みました。退院した日、どこへ行ったのか誰も知りません'], 'tx:21@t trust-.03@t priv+2 p(.4){seed+5@r}'),
    ]),
];
