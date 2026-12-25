// Schools, compound disasters, coexistence, recovery and aftermath.
import { E, C } from '../dsl.js';

export const SOCIETY_EVENTS = [
  E('class_suspension', '1-4', 'respiratory enteric contact', { tags: 'school', w: 3, by: 't.pop', speaker: 'education' },
    ['一班一人，一校兩班', 'One pupil, one class; two classes, one school', '一人で学級閉鎖、二学級で休校'],
    ['現行標準：一班有一人確診，該班停課；一校有兩班，全校停課。這週{country}已有四十三所學校全停。校長們一天接兩百通電話；雙薪家庭把孩子送去補習班，補習班不在標準裡。一位國小老師說：「我的學生裡，有六個只有中午在學校才吃得到熱的。」',
      'The current rule: one case suspends a class, two classes close the school. Forty-three schools in {country} are shut this week. Principals take two hundred calls a day. Working parents send their children to cram schools, which the rule does not mention. A primary teacher says: "Six of my pupils get a hot meal only at lunch, at school."',
      '現行の基準では、一人の感染で学級閉鎖、二学級で休校です。今週、{country}では四十三校が休校になりました。校長は一日に二百本の電話を受けています。共働き家庭は子どもを学習塾に預けますが、塾は基準の対象外です。ある小学校教師が言いました。「うちの児童のうち六人は、温かい食事をとれるのが学校の昼だけなんです」。'],
    [
      C('three_two_one', ['改為精準停課：同組共餐者隔離，其餘快篩上課', 'Targeted suspension: isolate meal-mates, test the rest', '対象を絞る：給食の同席者のみ待機、他は検査のうえ登校する'], ['比較麻煩，但孩子在教室裡', 'More work, and children stay in class', '手間はかかりますが、子どもは教室にいられます'], 'npi:schools:1:35 burn+4 seed+12 trust+.02 econ+.003', { cost: [9, 0], sets: 'targeted_schools' }),
      C('remote', ['全國停課兩週，補助網路、載具與午餐', 'Close nationwide for two weeks; fund internet, devices and lunches', '全国で二週間休校とし、通信・端末・昼食を補助する'], ['果斷，請記得那六份午餐', 'Decisive. Remember those six lunches', '果断な措置です。あの六人の昼食を忘れずに'], 'npi:schools:3:14 econ-.012 trust+.01', { cost: [20, 3], sets: 'schools_closed' }),
      C('include', ['維持標準，補習班與安親班一併納入', 'Keep the rule and extend it to cram schools and after-school care', '基準を維持し、塾と学童保育も対象に加える'], ['補上漏洞，也關上家長最後一扇門', 'Closes the loophole, and parents\' last door', '抜け穴はふさがり、保護者の最後の扉も閉じます'], 'npi:schools:2:28 econ-.007 trust-.01 local+1'),
    ]),

  E('exams', '1-5', 'respiratory contact', { tags: 'school exams', fest: 'exams', w: 5, by: 't.pop', speaker: 'education' },
    ['隔離中的考生', 'The candidate in isolation', '隔離中の受験生'],
    ['大考倒數九天，全國考生二十多萬人，其中預估數千人屆時會在隔離。延期會撞上颱風季與大學開學；照考，有人就要進備用試場，由穿防護衣的老師監考。一位高三生在信裡寫：「我準備了三年。可不可以不要讓我因為一個便當的位置，再等一年。」',
      'Nine days to the entrance examination, with more than two hundred thousand candidates; several thousand are expected to be in isolation. A postponement runs into typhoon season and the university year. Going ahead means some will sit in reserve rooms, invigilated by teachers in protective suits. A final-year student writes: "I have prepared for three years. Please don\'t make me wait another because of where I sat at lunch."',
      '大学入試まで九日。受験生は全国で二十万人余り、当日は数千人が隔離中と見込まれます。延期すれば台風の季節と大学の新学期に重なり、実施すれば一部の受験生は予備会場に入り、防護服の教師が監督します。高校三年生からの手紙にこうありました。「三年間準備しました。お弁当の席順のせいで、もう一年待つことだけはしたくありません」。'],
    [
      C('hold', ['如期舉行，設隔離試場與補考', 'Go ahead with isolation rooms and a make-up sitting', '予定どおり実施し、隔離会場と追試を設ける'], ['沒有人因為生病而被淘汰', 'No one is eliminated for being ill', '病気を理由に落とされる人は出しません'], 'trust+.04 burn+3 seed+6', { cost: [8, 0], sets: 'exam_makeup' }),
      C('delay', ['全國延後一個月', 'Postpone nationwide by a month', '全国で一か月延期する'], ['二十萬個家庭重排暑假', 'Two hundred thousand families rearrange their summer', '二十万の家庭が、夏の予定を組み直します'], 'trust-.01 fat+.03 local+1', { sets: 'exam_delayed' }),
      C('exclude', ['隔離者不得應試，退還報名費', 'Bar those in isolation and refund the fee', '隔離中の者は受験不可とし、受験料を返還する'], ['報名費是一千元，那三年呢', 'The fee was NT$1,000. And the three years?', '受験料は千元。では、三年間は'], 'trust-.05 priv+4 ly-4', { sets: 'exam_excluded' }),
    ]),

  E('cram_school', '1-4', 'respiratory', { tags: 'school outbreak', c: 'TPE TAO TXG TNN KHH', pick: 'random', w: 1.5, speaker: 'epi' },
    ['南陽街的電梯', 'The lift in the cram-school building', '塾ビルのエレベーター'],
    ['{country}車站前一棟補習大樓，十二層樓有九家補習班，共用兩部電梯。名師生病了還來上課，因為考前最後一堂有四百人報名。學生來自二十七所高中。補教協會說會「加強消毒」，寄來的照片是有人在噴灑空無一人的走廊。',
      'A twelve-storey building opposite the station in {country} holds nine cram schools and two lifts. A star teacher came to class ill, because four hundred had signed up for the last session before the exam. The students come from twenty-seven high schools. The trade association promises to "step up disinfection" and sends a photograph of someone spraying an empty corridor.',
      '{country}の駅前に建つ十二階建てのビルには塾が九つ入り、エレベーターは二基を共用しています。人気講師は体調が悪いまま出講しました。試験直前の最終講義に四百人が申し込んでいたからです。生徒は二十七の高校から集まっています。業界団体は「消毒を強化する」と言い、無人の廊下に薬剤をまく写真を送ってきました。'],
    [
      C('trace', ['以名冊與刷卡紀錄追蹤二十七校，匡列同堂者', 'Use rosters and card data to trace all twenty-seven schools', '名簿と入館記録で二十七校を追跡し、同じ講義の受講者を接触者とする'], ['今晚會有四百位家長睡不著', 'Four hundred sets of parents will not sleep tonight', '今夜、四百組の保護者が眠れません'], 'asc:21@r burn+5 trust+.01', { cost: [4, 0] }),
      C('rules', ['補習班納入管理：容留密度、通風與病假退費', 'Regulate cram schools: density, ventilation, sick-leave refunds', '塾を規制対象とし、定員、換気、病欠時の返金を定める'], ['讓老師生病時可以不來', 'So that a teacher can stay home when ill', '講師が、病気のときに休めるように'], 'npi:gatherings:1:60 trust+.02 local+2', { cost: [2, 2], sets: 'cram_rules' }),
      C('spray', ['接受業者自主消毒', 'Accept the industry\'s own disinfection plan', '業界の自主的な消毒に任せる'], ['走廊從來沒有生病過', 'The corridor was never ill', '廊下は、一度も病気になっていません'], 'seed+20 cred-.01'),
    ]),

  E('typhoon_shelter', '1-6', 'any', { tags: 'compound-disaster typhoon', c: 'HUA TTT PIF ILA KHH NAN', months: [7, 10], w: 3, pick: 'random', urgent: true, speaker: 'defense' },
    ['避難所的兩種顏色', 'Two colours in the shelter', '避難所の二つの色'],
    ['強颱今晚登陸。{country}需撤離三千二百人，活動中心原訂容量九百，依防疫間距只能收三百五十。撤離名單上有四十一名居家隔離者。一位村幹事拿著紅、藍兩色膠帶站在籃球場中央，問：「哪邊給風災，哪邊給傳染病？」雨已經打在鐵皮屋頂上。',
      'A severe typhoon lands tonight. {country} must evacuate 3,200 people. The community hall normally holds nine hundred, and only three hundred and fifty with distancing. Forty-one on the evacuation list are in home isolation. A village officer stands at the centre of the basketball court with red and blue tape and asks: "Which side is for the storm and which for the disease?" Rain is already beating on the metal roof.',
      '今夜、強い台風が上陸します。{country}では三千二百人の避難が必要です。活動センターの定員は九百人、距離を保てば三百五十人しか入れません。避難名簿には在宅隔離中の四十一人もいます。村の職員が赤と青のテープを手に、バスケットコートの真ん中で尋ねました。「どちらを災害用に、どちらを感染症用にしますか」。雨はもう、鉄板の屋根をたたいています。'],
    [
      C('hotels', ['徵用旅館與學校教室分流，隔離者一戶一室', 'Use hotels and classrooms; one room per isolated household', 'ホテルと教室に分散し、隔離中の世帯には一室ずつ割り当てる'], ['今晚電話要打到沒有聲音', 'You will phone until your voice gives out', '今夜は、声がかれるまで電話をかけることになります'], 'trust+.04@t local+5 burn+5', { cost: [9, 0], sets: 'shelter_split' }),
      C('tape', ['同一場館以膠帶與帳篷分區', 'Zone the hall with tape and tents', '同じ会場をテープとテントで区切る'], ['膠帶擋不住風，但今晚夠用', 'Tape cannot stop wind, but it will do for tonight', 'テープで風は防げませんが、今夜はしのげます'], 'seed+16@t trust+.01@t'),
      C('stay', ['隔離者留置家中，派消防待命', 'Leave isolated households at home with firefighters on standby', '隔離者は自宅にとどめ、消防を待機させる'], ['風災不會看通知書上的日期', 'The storm will not read the date on the notice', '嵐は、通知書の日付を読みません'], 'p(.35){trust-.06 conf-.06 cred-.03}{seed+2@t}', { sets: 'left_in_storm' }),
    ]),

  E('quake', '1-6', 'any', { tags: 'compound-disaster earthquake', c: 'HUA TNN ILA CYQ', w: 1.5, pick: 'random', urgent: true, speaker: 'medical' },
    ['搖晃中的加護病房', 'Intensive care in an earthquake', '揺れる集中治療室'],
    ['上午七點五十八分，規模七點二。{country}的專責病房在九樓，電梯停擺，二十三位病人中有七位靠呼吸器。護理師用身體擋住儀器車，然後開始手壓甦醒球。外牆有裂縫，結構技師還在路上。樓下的廣場擠滿跑出來的人，沒有人戴口罩，也沒有人在意。',
      'At 7:58 in the morning, magnitude 7.2. The dedicated ward in {country} is on the ninth floor, the lifts have stopped, and seven of its twenty-three patients are on ventilators. Nurses hold the equipment carts with their bodies, then begin squeezing the bags by hand. There are cracks in the outer wall, and the structural engineer is still on the way. The square below is full of people who ran outside. No one is wearing a mask, and no one minds.',
      '午前七時五十八分、マグニチュード七・二。{country}の専用病棟は九階にあり、エレベーターは停止、患者二十三人のうち七人が人工呼吸器を使っています。看護師は体で機器を押さえ、それから手動で換気を始めました。外壁にはひびが入り、構造技師はまだ到着していません。下の広場は飛び出してきた人であふれています。誰もマスクをしておらず、誰も気にしていません。'],
    [
      C('down', ['徒手由樓梯撤離七人，再撤其餘', 'Carry the seven down the stairs first, then the rest', '七人を階段で運び出し、続いて残りを避難させる'], ['九層樓，每一層都要有人擋住門', 'Nine floors, and someone to hold the door on each', '九階分。各階で誰かが扉を押さえます'], 'hcw-.02@t trust+.04 p(.8){conf+.02}{conf-.04}', { cost: [2, 0], sets: 'nine_floors' }),
      C('stay', ['原地支撐，等結構評估', 'Hold in place and wait for the engineer', 'その場で支え、構造の評価を待つ'], ['如果餘震小，這就是正確答案', 'If the aftershocks are small, this is the right answer', '余震が小さければ、これが正解です'], 'p(.25){hcw-.08@t trust-.05 conf-.07}{trust+.02 cred+.02}'),
      C('field', ['啟動災難醫療隊與野戰醫院', 'Deploy the disaster medical team and a field hospital', '災害医療チームを派遣し、野外病院を設ける'], ['六小時後就位，而現在是七點五十九分', 'In place in six hours. It is now 7:59', '六時間後に展開します。今は七時五十九分です'], 'surge:30@t trust+.02', { cost: [14, 0], sets: 'field_hospital' }),
    ]),

  E('blackout_coldchain', '2-6', 'any', { tags: 'compound-disaster power cold-chain', c: 'KHH TNN TXG NWT TAO', w: 1.5, pick: 'random', speaker: 'logistics' },
    ['停電第四小時', 'Four hours without power', '停電四時間目'],
    ['電廠跳機，{country}二十二萬戶停電。疫苗冷藏櫃的溫度紀錄器開始嗶嗶叫：七度、七點四、七點八，八度是上限。衛生所主任載來自家冰箱裡所有的保冷劑。同一個地下室裡，發電機只剩一孔插座，另一條線連著四樓居家使用呼吸器病人的備用電池。',
      'A power plant has tripped and 220,000 households in {country} are dark. The logger on the vaccine fridge begins to beep: 7 degrees, 7.4, 7.8. Eight is the limit. The head of the health centre has brought every ice pack from the freezer at home. The generator in the basement has one socket left, and another cable leads to the spare battery of a home-ventilator patient on the fourth floor.',
      '発電所が停止し、{country}の二十二万戸が停電しました。ワクチン冷蔵庫の温度計が鳴り始めます。七度、七・四度、七・八度。上限は八度です。衛生所の所長は、自宅の冷凍庫から保冷剤をすべて持ってきました。地下の発電機に残った差し込み口は一つ。もう一本のコードは、四階で在宅人工呼吸器を使う患者の予備電池につながっています。'],
    [
      C('patient', ['插座給病人，疫苗報廢', 'Give the socket to the patient and write off the vaccine', '差し込み口は患者に使い、ワクチンは廃棄する'], ['一千四百劑，與一個人', 'Fourteen hundred doses, and one person', '千四百回分と、一人の命です'], 'trust+.03 cred+.01 vstock-1400', { sets: 'chose_patient' }),
      C('move', ['疫苗以保冷箱急送鄰縣，插座給病人', 'Rush the vaccine to the next county in cool boxes; socket to the patient', 'ワクチンは保冷箱で隣県へ急送し、差し込み口は患者に使う'], ['路上沒有紅綠燈，請慢慢開快一點', 'No traffic lights are working; drive slowly, quickly', '信号も消えています。ゆっくり急いでください'], 'p(.7){trust+.03 cred+.02}{vstock-1400 trust+.01}', { cost: [1, 0], sets: 'chose_patient' }),
      C('audit', ['事後全面加裝不斷電與備援', 'Fit backup power to every site afterwards', '事後に全施設へ無停電装置を設置する'], ['等下一次，但今晚呢', 'For next time. And tonight?', '次には備えられます。では、今夜は'], 'vstock-1400 data+2 trust-.01', { cost: [10, 0] }),
    ]),

  E('drought_handwash', '1-6', 'enteric contact respiratory', { tags: 'compound-disaster drought', c: 'TXG MIA CHA HSZ HSQ TNN', months: [2, 6], w: 1.2, pick: 'random', speaker: 'economy' },
    ['供五停二', 'Five days on, two days off', '五日給水、二日断水'],
    ['去年沒有颱風，水庫見底。{country}明起每週停水兩天。你要人們勤洗手，水利署要人們省水。醫院有水車，長照機構排第二，工業區排第三，夜市攤商的洗手台排不進名單。衛教海報上那個打開的水龍頭，今天看起來有點諷刺。',
      'No typhoon came last year and the reservoirs are nearly dry. From tomorrow {country} loses water two days a week. You want people to wash their hands; the water agency wants them to save water. Hospitals get tankers, care homes come second and industry third. The night market\'s hand basins did not make the list. The open tap on your health poster looks a little ironic today.',
      '昨年は台風が来ず、ダムは底をつきかけています。{country}では明日から週二日断水します。あなたは手洗いを、水利部門は節水を呼びかけています。給水車は病院が一番、介護施設が二番、工業区が三番。夜市の手洗い場は名簿に載っていません。啓発ポスターの開いた蛇口が、今日は少し皮肉に見えます。'],
    [
      C('sanitizer', ['停水區免費發放酒精與乾洗手', 'Give out free sanitiser in dry zones', '断水地域に手指消毒剤を無償で配る'], ['對腸病毒和諾羅，酒精幫不上太多忙', 'Alcohol does little against enterovirus or norovirus', 'エンテロウイルスやノロには、アルコールはあまり効きません'], 'npi:hygiene:2:30@t supply-3 trust+.01', { cost: [5, 0] }),
      C('priority', ['水車優先托嬰、學校與市場', 'Send tankers to nurseries, schools and markets first', '給水車を託児所、学校、市場に優先して回す'], ['工業區會打給經濟部長', 'The industrial zone will phone the economy minister', '工業区は、経済部長に電話をかけるでしょう'], 'npi:wash:2:30@t econ-.004@t trust+.02@t', { cost: [3, 3] }),
      C('none', ['照海報宣導', 'Carry on with the posters', 'ポスターによる啓発を続ける'], ['水龍頭打開，沒有聲音', 'The tap is open, and silent', '蛇口をひねっても、音がしません'], 'cred-.02 seed+14'),
    ]),

  E('coexist', '3-5', 'respiratory', { tags: 'strategy endgame', w: 4, when: 'day>150', by: 't.pop', speaker: 'epi' },
    ['清零，還是與之共存', 'Zero, or living with it', 'ゼロか、共存か'],
    ['新變異株的重症率降到百分之零點五以下，傳播力卻是原本的四倍。疫調人員昨天匡列三萬人，今天有兩萬人已經痊癒。有人說：「撐了這麼久，不能在最後放棄。」有人說：「不是放棄，是換一種打法。」白板上只剩兩欄：左邊寫著「人數」，右邊寫著「人」。',
      'The new variant\'s rate of severe illness is below half a per cent, but it spreads four times as fast. Yesterday your investigators listed thirty thousand contacts; by today twenty thousand cases have already recovered. Someone says: "We have held on so long. We cannot give up at the end." Someone else says: "It is not giving up. It is a different way of fighting." Two columns remain on the whiteboard. The left one says "numbers." The right one says "people."',
      '新しい変異株の重症化率は〇・五パーセントを下回りましたが、感染力は当初の四倍です。昨日は三万人を接触者として挙げ、今日にはすでに二万人が回復していました。「ここまで耐えたのに、最後で諦めるわけにはいかない」と言う人がいます。「諦めるのではない。戦い方を変えるのだ」と言う人もいます。ホワイトボードに残ったのは二つの欄。左には「人数」、右には「人」と書かれています。'],
    [
      C('open', ['重症求清零、輕症可控管，公布路徑圖', 'Zero severe disease, managed mild cases, with a published roadmap', '重症はゼロを目指し軽症は管理、道筋を公表する'], ['承認會有很多人確診，也會有人離開', 'Admits many will be infected and some will be lost', '多くの人が感染し、亡くなる人も出ると認めることになります'], 'post:.2:60 seed+400 seed+150@r econ+.03 trust+.02 fat-.08 burn-5 ly-4 pc-3', { sets: 'policy_coexist', next: 'reopen_border@35' }),
      C('zero', ['堅守清零', 'Hold to zero', 'ゼロを堅持する'], ['還有四成長者沒打疫苗，他們感謝你', 'Four in ten elders are still unvaccinated, and grateful', '高齢者の四割は未接種です。彼らは感謝するでしょう'], 'post:.68:45 econ-.04 fat+.10 burn+10 trust-.01', { cost: [15, 5], sets: 'policy_zero' }),
      C('delay', ['再爭取八週，先把長者疫苗打滿', 'Buy eight more weeks to finish vaccinating the elderly', 'あと八週間稼ぎ、高齢者の接種を終える'], ['最不討喜，也許最值得', 'The least popular, and perhaps the most worthwhile', '最も不人気で、最も価値があるかもしれません'], 'post:.42:56 uptake:56@r econ-.015 fat+.05', { cost: [12, 4], sets: 'policy_bridge', next: 'reopen_border@70' }),
    ]),

  E('reopen_border', '4-7', 'any', { tags: 'border recovery', chain: true, c: 'TAO', speaker: 'border' },
    ['入境大廳的燈', 'The lights in the arrivals hall', '到着ロビーの灯り'],
    ['免居家檢疫的方案擬好了：零加七。旅行社把倒數牌掛在櫥窗，檢疫站的同仁把用了兩年多的防護面罩裝箱。有一位檢疫官問，能不能留下一塊紅色的地貼：「站在這裡，等候採檢」。「以後的人會不相信我們做過這些事。」',
      'The plan to end home quarantine is ready: zero days, plus seven of self-monitoring. Travel agencies have hung countdown signs in their windows, and quarantine staff are boxing up face shields they have worn for over two years. One officer asks to keep a red floor sticker that reads "Stand here and wait to be tested." "People later won\'t believe we did all this."',
      '在宅検疫を不要とする「〇＋七」の案がまとまりました。旅行会社は窓にカウントダウンの札を掲げ、検疫所の職員は二年余り使ったフェイスシールドを箱に詰めています。一人の検疫官が、赤い床のシールを一枚残してもいいかと尋ねました。「ここに立って検査をお待ちください」と書かれています。「後の人は、私たちがこんなことをしたなんて信じないでしょうから」。'],
    [
      C('staged', ['分兩階段放寬，保留落地採檢抽驗與定序', 'Relax in two stages and keep random arrival testing and sequencing', '二段階で緩和し、到着時の抽出検査と解析は続ける'], ['開門，但留一盞燈', 'Open the door and leave a light on', '扉は開け、灯りは一つ残します'], 'npi:border:0:30 npi:screening:2:90 econ+.03 trust+.02 seed+30', { cost: [6, 0], sets: 'staged_reopen' }),
      C('full', ['一次全面開放', 'Open fully at once', '一度に全面開放する'], ['班機明天就會滿', 'The flights will be full tomorrow', '明日には便が満席になります'], 'npi:border:0:30 npi:screening:0:30 econ+.04 seed+90 fat-.04', { sets: 'full_reopen' }),
      C('later', ['再觀察一季', 'Observe for one more quarter', 'もう一四半期様子を見る'], ['鄰國的燈都亮了', 'The lights are on in all the neighbouring countries', '近隣の国々では、もう灯りがついています'], 'econ-.02 fat+.05 intl-4 trust-.02'),
    ]),

  E('long_covid', '5-7', 'respiratory', { tags: 'recovery long-term', w: 2, by: 't.pop', speaker: 'medical' },
    ['好了，但沒有好', 'Recovered, and not well', '治ったのに、治らない'],
    ['痊癒者的門診排到三個月後。症狀是疲倦、心悸，以及「想不起某個很簡單的詞」。有一位高鐵司機不敢回去開車，一位老師上課上到一半忘了自己教到哪裡。他們不在任何統計圖上，因為那張圖在「解除隔離」那一格就結束了。',
      'Clinics for the recovered are booked three months ahead. The symptoms are fatigue, palpitations, and "not being able to find some very simple word." A high-speed train driver does not dare go back to the cab. A teacher lost their place in the middle of a lesson. They are on none of your charts, because the charts end at the box marked "released from isolation."',
      '回復者の外来は三か月先まで予約で埋まっています。症状は疲労、動悸、そして「簡単な言葉が出てこない」。高速鉄道の運転士は運転席に戻るのを恐れ、ある教師は授業の途中でどこまで教えたかわからなくなりました。彼らはどの統計図にも載っていません。図は「隔離解除」の欄で終わっているからです。'],
    [
      C('clinic', ['設整合門診，並納入重大傷病與職災評估', 'Open integrated clinics and include it in occupational injury review', '統合外来を設け、労災認定の評価対象に加える'], ['讓他們回到圖上', 'Puts them back on the chart', '彼らを、再び図の上に戻します'], 'trust+.03 econ+.004 data+3', { cost: [18, 0], sets: 'long_clinic' }),
      C('study', ['啟動三年世代追蹤研究', 'Launch a three-year cohort study', '三年間の追跡調査を始める'], ['答案在三年後，問題在今天', 'The answer comes in three years; the question is today', '答えは三年後、問いは今日にあります'], 'data+6 intl+3', { cost: [7, 0] }),
      C('normal', ['回歸一般就醫', 'Leave it to ordinary care', '通常の診療に委ねる'], ['一般就醫說：檢查都正常', 'Ordinary care says: all your tests are normal', '通常の診療はこう言います。「検査は全部正常です」'], 'trust-.02'),
    ]),

  E('memorial', '6-7', 'any', { tags: 'aftermath memorial', w: 3, speaker: 'comms' },
    ['名字，或者數字', 'Names, or numbers', '名前か、数字か'],
    ['有人提議設一座紀念碑。設計師給了兩個版本：一個刻總數，一個留白，讓家屬自己寫上名字。有立委說預算應該用在活著的人身上。一位在專責病房工作了兩年的看護遞上筆記本，裡面有七十一個名字：「我怕我也會忘記，所以都寫下來了。」',
      'Someone has proposed a memorial. The designer offers two versions: one engraved with the total, and one left blank for families to write names. A legislator says the money should go to the living. A care assistant who spent two years on the dedicated ward hands you a notebook with seventy-one names in it. "I was afraid I would forget too, so I wrote them all down."',
      '慰霊碑を建てようという提案がありました。設計者は二つの案を示します。総数を刻むものと、余白を残して遺族が名前を書くもの。予算は生きている人に使うべきだと言う立法委員もいます。専用病棟で二年働いた看護助手が、一冊のノートを差し出しました。七十一人の名前が書かれています。「私も忘れてしまうのが怖くて、全部書いておいたんです」。'],
    [
      C('blank', ['選留白的那一座', 'Choose the blank one', '余白の碑を選ぶ'], ['第一個寫上去的，是一位女兒', 'The first to write on it is a daughter', '最初に書き込んだのは、ある娘さんでした'], 'trust+.04 fat-.03', { cost: [3, 0], sets: 'memorial_blank' }),
      C('fund', ['改設遺族與醫護身心支持基金', 'Set up a support fund for the bereaved and for health workers instead', '代わりに、遺族と医療者の心のケア基金を設ける'], ['沒有碑，但有電話可以打', 'No stone, but a number to call', '碑はなくても、かけられる電話があります'], 'hcw+.04 trust+.02 burn-6', { cost: [12, 0], sets: 'care_fund' }),
      C('none', ['時機未到，留待日後討論', 'Not yet; leave it for later', '時期尚早とし、後日の議論に委ねる'], ['日後，通常不會來', 'Later does not usually come', '「後日」は、たいてい来ません'], 'trust-.01'),
    ]),

  E('white_paper', '6-7', 'any', { tags: 'aftermath review governance', w: 3, speaker: 'legal' },
    ['檢討報告的第一頁', 'Page one of the review', '検証報告書の一ページ目'],
    ['疫後檢討報告的初稿有三百二十頁。第一頁有一張「我們做對了什麼」，附錄 F 有一張「我們太晚才做的事」，字小了兩級。監察單位要調卷，國際期刊來邀稿，新的首長想知道下一次該買什麼。執筆的年輕同仁問：「附錄 F，可不可以放到第一頁？」',
      'The draft review runs to 320 pages. Page one is a chart called "What we got right." Appendix F, two font sizes smaller, is "What we did too late." The oversight body wants the files, a journal has invited a paper, and the new leadership wants to know what to buy next time. The young officer drafting it asks: "Could Appendix F go on page one?"',
      '検証報告書の草稿は三百二十ページあります。一ページ目は「うまくいったこと」の図、二段階小さい字の付録Fには「遅すぎたこと」が並びます。監察機関は記録を求め、国際誌からは寄稿の依頼が来て、新しい首長は次に何を買えばよいかを知りたがっています。執筆した若い職員が尋ねました。「付録Fを、一ページ目に移してもいいですか」。'],
    [
      C('front', ['放到第一頁，並立法固定獨立檢討', 'Put it on page one and make independent review statutory', '一ページ目に移し、独立検証を法律で定める'], ['下一位指揮官會感謝你，雖然不會說出來', 'The next commander will be grateful, without saying so', '次の指揮官は感謝するでしょう。口には出しませんが'], 'cred+.05 ly+6 data+6', { cost: [2, 3], sets: 'honest_review' }),
      C('balanced', ['兩張圖並列', 'Set the two charts side by side', '二つの図を並べて載せる'], ['沒有人會不高興，也沒有人會記得', 'No one is upset and no one remembers', '誰も怒らず、誰も覚えていません'], 'cred+.02 ly+2'),
      C('bury', ['附錄 F 移至內部版', 'Move Appendix F to the internal edition', '付録Fは内部版に移す'], ['下一次，我們會再太晚一次', 'Next time we will be too late again', '次もまた、遅すぎることになります'], 'cred-.03 p(.4){ly-7 trust-.03}{conf+.02}', { sets: 'buried_review' }),
    ]),

  E('disband', '7', 'any', { tags: 'aftermath cecc ending', w: 4, speaker: 'epi' },
    ['解編', 'Standing down', '解編の日'],
    ['行政院核定指揮中心解編，任務歸建疾病管制署。大會議室的長桌要還給原單位，牆上那面時鐘多走了一千多天。有人把便當訂購群組改了名字，叫「不要再見面最好」。最後一場記者會，你有三分鐘。',
      'The Cabinet has approved the command centre\'s dissolution; its duties return to the Centers for Disease Control. The long table goes back to whoever lent it. The clock on the wall has run for more than a thousand extra days. Someone has renamed the lunch-order chat group "Best if we never meet again." At the final press conference you have three minutes.',
      '行政院が指揮センターの解編を承認し、任務は疾病管制署に戻ります。大会議室の長机は元の部署に返され、壁の時計は千日以上余分に時を刻みました。誰かが弁当注文のグループ名を「もう会わないのが一番」に変えています。最後の記者会見、与えられた時間は三分です。'],
    [
      C('names', ['唸出疫調、檢驗、清潔、司機與接線員', 'Thank the tracers, lab staff, cleaners, drivers and hotline operators', '調査員、検査技師、清掃員、運転手、電話相談員に感謝を述べる'], ['沒有上過鏡頭的人，今天在鏡頭裡', 'Those never on camera are on camera today', '一度も映らなかった人々が、今日は画面の中にいます'], 'hcw+.05 trust+.04 burn-10 conf+.03', { sets: 'thanked_unseen' }),
      C('sorry', ['為沒能救回的人，以及錯過的事道歉', 'Apologise for those you could not save and for what you missed', '救えなかった人々と、見落としたことについて詫びる'], ['指揮官最後一次的坦白', 'A commander\'s last honesty', '指揮官として最後の率直さです'], 'cred+.05 trust+.04', { sets: 'final_apology' }),
      C('next', ['宣布第一次「X 疾病」演習的日期', 'Announce the date of the first "Disease X" exercise', '初の「疾病X」演習の日程を発表する'], ['全場嘆氣，然後有人笑了', 'The room groans, and then someone laughs', '会場からため息が漏れ、それから誰かが笑いました'], 'data+4 cred+.03 surv.ebs+1', { sets: 'next_drill' }),
    ]),
];
