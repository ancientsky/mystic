// Field investigations, second pack, V: tuberculosis, HIV, syphilis, leprosy — where what is said, and to whom, is the work.
import { E, C } from '../dsl.js';

export const FIELD2_STIGMA = [
  E('f2_st_ltbi_teen', '0-7', 'respiratory', { pov: 'health_nurse', tags: 'ltbi adolescent persuasion', w: 1.3 },
    ['我又沒有病，為什麼要吃藥', 'I\'m not ill, so why take medicine', '病気でもないのに、なぜ薬を飲むの'],
    ['媽媽肺結核，治療第二個月。十六歲的他檢驗陽性，X 光正常：潛伏結核感染。一週一次，吃十二次。他把手插在口袋裡：「我又沒有病。」\n\n他說得對。他現在沒有病，也不會傳染給任何人。我要他吞下去的，是一個「也許有一天」。他媽媽在廚房洗碗，水開得很大聲，好讓我們知道她沒有在聽。',
      'His mother has pulmonary tuberculosis, in her second month of treatment. He is sixteen. His test is positive and his X-ray is clear: latent infection. Once a week, twelve doses. His hands stay in his pockets. "I\'m not ill."\n\nHe is right. He is not ill, and he cannot infect anyone. What I am asking him to swallow is a "perhaps, one day." His mother is washing up in the kitchen with the tap running very loudly, so that we will know she is not listening.',
      '母親は肺結核、治療二か月目です。十六歳の彼は検査が陽性、レントゲンは正常。潜在性結核感染です。週に一度、十二回の服薬。彼はポケットに手を入れたまま言います。「別に病気じゃないし」。\n\nそのとおりです。今は病気ではなく、誰にもうつしません。私が飲んでほしいのは「いつか、もしかしたら」なのです。母親は台所で食器を洗っています。水を大きく出しているのは、聞いていないと伝えるためです。'],
    [
      C('ask', ['問他：這十二週，你有什麼事是不能被打斷的？', 'Ask him what he has in the next twelve weeks that must not be interrupted', '彼に聞く。この十二週で、邪魔されたくないことは何ですか'], ['籃球聯賽。我們把吃藥日排在比賽的隔天', 'The basketball league. We put the dose on the day after each match', 'バスケットのリーグ戦でした。薬の日を、試合の翌日に決めました'], 'trust+.02@t data+1', { sets: 'f2_twelve_weeks', next: 'f2_st_ltbi_later@110' }),
      C('mother', ['請媽媽關掉水，過來一起坐', 'Ask his mother to turn off the tap and sit with us', '母親に水を止めてもらい、一緒に座る'], ['她說：「我不要你跟我一樣。」他吃了八次，第九次沒有來', '"I don\'t want you to be like me," she says. He takes eight doses, and does not come for the ninth', '「お前には、私みたいになってほしくない」。彼は八回飲み、九回目は来ませんでした'], 'trust+.01@t', { next: 'f2_st_ltbi_later@110' }),
      C('sign', ['尊重他，請他簽下「經說明後不接受治療」', 'Respect his choice, and have him sign that he declines after explanation', '本人の意思を尊重し、「説明を受けたうえで治療を受けない」に署名してもらう'], ['他簽了，字很漂亮。我在行事曆寫下一年後的日期', 'He signs, in a handsome hand. I put a date a year from now in the diary', '彼はきれいな字で署名しました。私は手帳に、一年後の日付を書きました'], 'data+1 trust+.01@t'),
    ]),

  E('f2_st_ltbi_later', '0-7', 'any', { pov: 'health_nurse', chain: true, tags: 'ltbi callback' },
    ['籃球鞋踩進衛生所的聲音', 'Basketball shoes in the health station corridor', '衛生所に入ってくるバスケットシューズの音'],
    ['下午四點半，他來了，長高了一點，後面跟著一個更高的同學。「護理師，這我隊友。他阿公也有那個，他說他不想吃藥。」\n\n他把手從口袋拿出來，拍了拍旁邊的椅子，對同學說：「坐啦。你現在沒有病，她會這樣跟你講。」然後他看著我，等我開始。',
      'Half past four, and there he is, a little taller, with someone taller still behind him. "Nurse, he\'s on my team. His grandpa\'s got it too. He says he doesn\'t want to take the pills."\n\nHe takes a hand out of his pocket and pats the chair beside him. "Sit down," he tells his friend. "You\'re not ill. That\'s what she\'ll say to you." Then he looks at me, and waits for me to begin.',
      '午後四時半、彼が来ました。少し背が伸び、後ろにもっと背の高い友人を連れています。「看護師さん、こいつチームメイト。じいちゃんがあれで、薬飲みたくないって」。\n\n彼はポケットから手を出し、隣の椅子をたたいて友人に言いました。「座れよ。今は病気じゃない、って言われるから」。それから私を見て、私が話し始めるのを待ちました。'],
    [
      C('you', ['「你來講。講錯我再補。」', '"You tell him. I\'ll add whatever you get wrong."', '「あなたが話して。違ったら足すから」'], ['他只講錯一個地方：他說十三次', 'He gets only one thing wrong. He says it is thirteen', '間違えたのは一か所だけ。十三回と言いました'], 'trust+.03@t burn-3'),
      C('begin', ['照平常那樣開始說', 'Begin, the way I always do', 'いつものように話し始める'], ['他在旁邊點頭，像個學長', 'He nods along beside us like a senior', '彼は横で、先輩のようにうなずいていました'], 'trust+.02@t burn-2'),
    ]),

  E('f2_st_mdr', '0-7', 'respiratory', { pov: 'health_nurse', tags: 'mdr-tb side-effects livelihood', w: 1.3 },
    ['第五個月，他說他想聽見鳥叫', 'Month five, and he says he would like to hear the birds', '五か月目、鳥の声が聞きたいと彼は言った'],
    ['多重抗藥性結核，五十四歲。舊的療程傷了他的聽力，新的藥又讓他手腳發麻。他每天下樓來吃藥，當著我的面，一顆一顆，然後坐在公園裡看別人下棋。\n\n今天他沒有下樓。他開了門，藥盒是滿的：「我已經不會傳染了對不對？你們上次講的。」是的，陰轉了。現在停下來，牠會學會下一種藥。',
      'Multidrug-resistant tuberculosis, fifty-four years old. The old regimen damaged his hearing; the new one makes his hands and feet go numb. Every day he comes downstairs and takes the tablets in front of me, one at a time. Then he sits in the park and watches other people play chess.\n\nToday he did not come down. He opens the door, and the pill box is full. "I\'m not infectious any more, am I? You said so." It is true, his cultures have turned negative. If he stops now, it will learn the next drug.',
      '多剤耐性結核、五十四歳。以前の治療で聴力が傷つき、新しい薬では手足がしびれます。毎日下まで降りてきて、私の前で一錠ずつ飲み、それから公園に座って、人が将棋を指すのを眺めています。\n\n今日は降りてきませんでした。扉が開くと、薬の箱はいっぱいです。「もう、うつらないんでしょう。そう言ってましたよね」。そうです、培養は陰性になりました。今やめれば、菌は次の薬を覚えます。'],
    [
      C('down', ['不談藥。陪他下樓，去看那盤棋', 'Say nothing about the tablets. Go down with him and watch the chess', '薬の話はしない。一緒に降りて、将棋を見に行く'], ['看到第三盤，他自己從口袋拿出藥來', 'In the third game he takes the tablets out of his pocket himself', '三局目の途中で、彼は自分でポケットから薬を出しました'], 'trust+.03@t burn+1', { sets: 'f2_chess' }),
      C('team', ['當天請專責醫療團隊調整處方，處理手腳麻', 'Have the specialist team adjust the regimen today and treat the numbness', '専門の医療チームに今日のうちに処方を見直してもらい、しびれに対応する'], ['換了劑量。兩個星期後，他說腳回來了一半', 'The dose is changed. Two weeks later he says that half of his feet have come back', '用量を変えました。二週間後、足が半分戻ってきた、と言いました'], 'tx:14@t data+2 trust+.02@t', { cost: [1, 0] }),
      C('order', ['說明依法可以強制治療', 'Explain that treatment can be enforced by law', '法律により強制的に治療できると説明する'], ['他吃了。從此藥盒是空的，我不知道藥去了哪裡', 'He takes them. From then on the box is always empty, and I do not know where the tablets go', '彼は飲みました。以来、箱はいつも空です。薬がどこへ行ったのかは、わかりません'], 'trust-.03@t data-2'),
    ]),

  E('f2_st_tb_flight', '0-7', 'respiratory', { pov: 'investigator', tags: 'tuberculosis flight contacts delay', w: 1.2 },
    ['四個月前，你坐在 34C', 'Four months ago you were in seat 34C', '四か月前、あなたは34Cに座っていました'],
    ['某國衛生單位來信：一位旅客確診開放性肺結核，四個月前搭過十三小時的長途班機來台。同排和前後兩排，二十八個座位，我們分到十九個人。\n\n我打第一通電話。「您好，這裡是疾管署。請問您四個月前是不是坐過 34C？」對方沉默了五秒，然後說：「這是新的詐騙嗎？」',
      'A letter from another country\'s health authority. A passenger has infectious tuberculosis, and four months ago took a thirteen-hour flight to Taiwan. The same row and two rows either side make twenty-eight seats, and nineteen of those people are ours.\n\nI make the first call. "Good morning, this is Taiwan CDC. Were you in seat 34C four months ago?" There are five seconds of silence. "Is this a new kind of scam?"',
      'ある国の保健当局から文書が届きました。旅客の一人が感染性の肺結核と診断され、四か月前に十三時間の長距離便で台湾へ来ていました。同じ列と前後二列で二十八席、うち十九人が私たちの担当です。\n\n一本目の電話をかけます。「疾病管制署です。四か月前、34Cの席にお座りでしたか」。五秒の沈黙の後、相手は言いました。「新手の詐欺ですか」。'],
    [
      C('back', ['「請您掛掉，自己查總機打回來，轉 412。」', '"Please hang up, look up our switchboard yourself, ring back, and ask for 412."', '「いったん切って、代表番号をご自分で調べ、内線412へおかけください」'], ['十九個人，十六個打回來。有一位說這是他今年接過最有禮貌的詐騙', 'Of nineteen, sixteen ring back. One says it was the politest scam he had had all year', '十九人のうち十六人がかけ直してくれました。「今年いちばん礼儀正しい詐欺だった」と言った人もいます'], 'data+4 trust+.03@h'),
      C('station', ['轉給各地衛生所，派人登門', 'Pass them to the local health stations for home visits', '各地の衛生所に回し、訪問してもらう'], ['制服比電話有用，也比電話慢三週', 'A uniform works better than a telephone, and three weeks slower', '制服は電話より効き、電話より三週間遅いのです'], 'data+3 burn+1'),
      C('mail', ['寄掛號信，請他們自行就檢', 'Send registered letters asking them to get tested', '書留で、検査を受けるよう知らせる'], ['九封被退回，因為白天沒有人在家', 'Nine come back, because nobody is at home in the daytime', '九通が戻ってきました。昼間は誰も家にいないからです'], 'data-1'),
    ]),

  E('f2_st_tb_after_death', '0-7', 'respiratory', { pov: 'investigator', tags: 'tuberculosis postmortem notification-after-death', w: 1.2 },
    ['死後十一天，才成為個案', 'He became a case eleven days after he died', '亡くなって十一日後に、患者になった'],
    ['套房，七十歲，獨居，行政相驗，死因寫「自然死亡，疑肺部疾病」。法醫覺得不對，留了檢體。十一天後培養有了眉目：結核。通報單送到我桌上，姓名欄旁邊，系統自動跳出一個紅字：「已歿」。\n\n接觸者那一欄，房東寫：無。可是垃圾桶裡有兩副免洗筷，一副用過，另一副，也用過。',
      'A rented room, seventy years old, living alone. The death was certified as natural, suspected lung disease. The forensic doctor was not comfortable with that and kept a specimen. Eleven days later the culture begins to show something: tuberculosis. The form arrives on my desk, and beside the name the system has added one word in red. Deceased.\n\nUnder contacts the landlord has written: none. But in the waste bin there are two pairs of disposable chopsticks. One has been used. So has the other.',
      'ワンルーム、七十歳、一人暮らし。検案では「自然死、肺の疾患の疑い」。法医学の医師は腑に落ちず、検体を残しました。十一日後、培養に兆しが出ます。結核。届出が私の机に届くと、名前の横に、システムが赤い字で「死亡」と表示しました。\n\n接触者の欄に、大家は「なし」と書いています。けれどごみ箱には割り箸が二膳ありました。一膳は使われていて、もう一膳も、使われていました。'],
    [
      C('chopsticks', ['去巷口的麵攤，問平常誰買兩碗', 'Go to the noodle stall at the corner and ask who usually buys two bowls', '路地の角の麺の屋台で、いつも二杯買うのは誰かと聞く'], ['一位拾荒的阿伯，咳了三個月。他一直在等人叫他開門', 'An old man who collects scrap, and has been coughing for three months. He had been waiting for somebody to open the door', '廃品を集めるおじいさんでした。三か月咳が続いています。誰かが扉を開けるのを、ずっと待っていたのです'], 'data+5 trust+.03@t asc:14@t', { sets: 'f2_two_pairs' }),
      C('records', ['調閱健保就醫紀錄，看他最後去過哪裡', 'Pull his health insurance records and see where he last went', '健康保険の受診記録を取り寄せ、最後にどこへ行ったかを調べる'], ['半年內五次門診，五次咳嗽，三家診所，沒有一張 X 光', 'Five visits in six months, five times for a cough, three clinics, and not one X-ray', '半年で五回の外来、五回とも咳、三つの診療所。レントゲンは一枚もありません'], 'data+4 hcw-.01@t'),
      C('none', ['獨居，房東確認無接觸者，結案', 'He lived alone, and the landlord confirms no contacts. Close the file', '一人暮らしで、大家が接触者なしと確認。終結する'], ['紅字會讓很多事情變得容易', 'A word in red makes a great many things easier', '赤い字は、いろいろなことを簡単にします'], 'data-2 seed+3@t'),
    ]),

  E('f2_st_hiv_partner', '0-7', 'contact', { pov: 'investigator', tags: 'hiv partner-notification anonymity', w: 1.3 },
    ['一封不會署名的信', 'A letter that will not be signed', '署名のない手紙'],
    ['他三十一歲，兩週前知道自己感染 HIV。他說得出三個人，其中一個他還愛著。「我可以自己講兩個。」他說，「第三個，我講不出口。」\n\n可以用匿名的第三方通知：信裡只說，有人關心您的健康，建議您接受檢查，不寫是誰、也不留紀錄。可是第三個人收到信，也許會知道。在他們之間，也許只有一個人會這樣關心他。',
      'He is thirty-one, and two weeks ago he learned that he has HIV. He can name three people, and he is still in love with one of them. "Two of them I can tell myself," he says. "The third, I can\'t get it out."\n\nThere is an anonymous third-party notice. The letter says only that somebody cares about your health and suggests that you be tested. It does not say who, and no record is kept. But the third man may know, all the same. There may be only one person in his life who would care in that way.',
      '三十一歳の彼は、二週間前にHIV感染を知りました。名前を挙げられる相手は三人。一人を、今も愛しています。「二人には自分で言えます。でも三人目には、どうしても言えない」。\n\n第三者による匿名の通知があります。書かれるのは、あなたの健康を気にかけている人がいます、検査をお勧めします、ということだけ。誰かは書かれず、記録も残りません。それでも三人目は、気づくかもしれません。彼をそんなふうに気にかける人は、一人しかいないかもしれないからです。'],
    [
      C('practise', ['陪他把那句話練習一遍，不寄信，也不急', 'Help him practise the sentence, with no letter and no hurry', 'その一言を一緒に練習する。手紙は出さず、急がない'], ['他練到第四次。第六天，兩個人一起走進篩檢站', 'He practises it four times. On the sixth day the two of them walk into the testing site together', '四度練習しました。六日目、二人は一緒に検査所へ入ってきました'], 'trust+.03@t data+2 burn+1'),
      C('letter', ['用匿名通知，今天就寄', 'Use the anonymous notice, and send it today', '匿名の通知を使い、今日送る'], ['第三天有人來篩檢，陰性。他問了預防性投藥，沒有問是誰寄的', 'On day three somebody comes to be tested. Negative. He asks about PrEP. He does not ask who sent it', '三日目、検査に来た人がいました。陰性。予防内服のことを尋ね、誰が送ったのかは尋ねませんでした'], 'data+3 priv-1 trust+.02@t'),
      C('press', ['提醒他有告知的義務，請他今天給我三個名字', 'Remind him of his obligations and ask for the three names today', '伝える義務があると告げ、今日三人の名前を求める'], ['他給了三個名字。有一個是電影裡的角色', 'He gives me three names. One of them is a character in a film', '彼は三つの名前をくれました。一つは、映画の登場人物でした'], 'data-2 trust-.03@t'),
    ]),

  E('f2_st_pep', '0-7', 'contact', { pov: 'health_nurse', urgent: true, tags: 'sexual-assault pep confidentiality trauma', w: 1.1 },
    ['還有十四個小時', 'Fourteen hours left', '残り十四時間'],
    ['急診打來，聲音放得很低。被侵害的人，十九歲，事情發生在五十八小時以前。暴露愛滋病毒後的預防性投藥要在七十二小時內開始。還要驗 B 型肝炎、梅毒，要採證，要社工，要警察。每一件都重要，每一件都會碰到那個人。\n\n那個人從進來到現在只說過一句話：「可以關一盞燈嗎？」',
      'The emergency department rings, speaking very quietly. A nineteen-year-old has been assaulted. It happened fifty-eight hours ago. Preventive treatment against HIV has to begin within seventy-two. There are tests for hepatitis B and syphilis, there is evidence to collect, there is a social worker, there are the police. Every one of these matters, and every one of them means someone touching this person.\n\nSince coming in, they have said one thing. "Could you turn off one of the lights?"',
      '救急から電話です。とても低い声でした。被害に遭ったのは十九歳の人。五十八時間前のことです。HIVの曝露後予防は、七十二時間以内に始めなければなりません。B型肝炎と梅毒の検査、証拠の採取、ソーシャルワーカー、警察。どれも大切で、どれもその人に触れることになります。\n\nここへ来てから、その人が口にしたのは一言だけです。「電気を一つ、消してもらえますか」。'],
    [
      C('light', ['關燈。告訴那個人：每一件事都會先問你，今晚只有這顆藥有時間', 'Turn it off. Say: we will ask you before each thing, and tonight only this tablet is in a hurry', '電気を消す。伝える。一つずつ必ず先に尋ねます。今夜急ぐのは、この薬だけです'], ['二十分鐘後，那隻手伸出來，拿了水杯', 'Twenty minutes later a hand comes out and takes the glass of water', '二十分後、手が伸びて、水の入ったコップを取りました'], 'trust+.03@t tx:7@t', { sets: 'f2_one_light' }),
      C('one', ['請急診把所有步驟併成一次，只碰一次', 'Ask the department to combine every step into one, so that there is only one examination', '救急に、すべての手順を一度にまとめてもらう。触れるのは一度だけにする'], ['社工、醫師、護理師站在門外對了十分鐘。門只開了一次', 'The social worker, the doctor and the nurse settle it in ten minutes outside. The door opens once', 'ソーシャルワーカーと医師と看護師が、扉の外で十分打ち合わせました。扉が開いたのは一度だけです'], 'trust+.02@t data+2 hcw+.01@t'),
      C('list', ['照標準流程，依序進行', 'Follow the standard sequence, one step after another', '標準の手順を、順番どおりに進める'], ['每一步都合格。第四步的時候，那個人離開了醫院', 'Every step was done properly. At the fourth, the person left the hospital', 'どの手順も適切でした。四つ目で、その人は病院を出て行きました'], 'data+1 trust-.03@t'),
    ]),

  E('f2_st_ltc_hiv', '0-7', 'any', { pov: 'bureau_chief', tags: 'hiv long-term-care discrimination', w: 1.2 },
    ['第九家機構說，剛好沒有床', 'The ninth care home says it has just run out of beds', '九つ目の施設も「ちょうど満床で」と言った'],
    ['他七十一歲，中風，需要長照。服藥二十年，病毒量測不到，不會經由照顧傳染給任何人。社工打了八家機構，每一家都有床，直到聽見「HIV」。\n\n第九家的主任很客氣，她說的是實話：「我不怕，我讀過書。可是我的照服員會走，家屬會把人接走。局長，你要我一個人扛嗎？」',
      'He is seventy-one, he has had a stroke, and he needs residential care. After twenty years of treatment his viral load is undetectable; caring for him cannot infect anybody. The social worker has rung eight homes. Every one of them had a bed until it heard "HIV."\n\nThe manager of the ninth is polite, and she tells the truth. "I am not afraid. I have read about it. But my care staff will leave, and families will take their people away. Are you asking me to carry this on my own?"',
      '七十一歳の男性、脳卒中の後で介護が必要です。二十年薬を続け、ウイルス量は検出限界以下。介護で誰かにうつることはありません。ソーシャルワーカーは八つの施設に電話しました。どこにも空きはありました。「HIV」と聞くまでは。\n\n九つ目の施設長は丁寧で、正直でした。「私は怖くありません。勉強しましたから。でも職員が辞め、ご家族は入所者を引き取るでしょう。私一人に背負えとおっしゃるのですか」。'],
    [
      C('train', ['我去。先跟她的照服員坐一個下午，什麼都可以問', 'I will come. I will spend an afternoon with her care staff, and they may ask anything', '私が行きます。職員の方々と半日座ります。何でも聞いてください'], ['第一題是：「可以幫他剪指甲嗎？」兩週後，他搬進去了', 'The first question is, "May we cut his nails?" Two weeks later he moves in', '最初の質問は「爪を切ってあげてもいいですか」。二週間後、彼は入居しました'], 'trust+.03@t burn+1 local+1', { sets: 'f2_ninth_home' }),
      C('fine', ['前八家違反不得歧視的規定，依法處理', 'The first eight have broken the rules against discrimination; act on it', '先の八施設は差別を禁じる規定に違反している。法に従い対処する'], ['罰得對。從此所有機構接電話都先說：「目前沒有床。」', 'The fines are right. From then on every home answers the telephone with "no beds at present"', '処分は正当です。以来、どの施設も電話口でまず「ただいま満床です」と言うようになりました'], 'trust-.01@t data-1 ly+1'),
      C('subsidy', ['替收住的機構爭取加成與感控輔導', 'Win a supplement and infection control support for homes that take residents like him', '受け入れる施設への加算と、感染対策の支援を求める'], ['預算過了。第一年，用到的有四家', 'The budget passes. In the first year four homes use it', '予算は通りました。一年目に使ったのは四施設です'], 'trust+.02@h', { cost: [2, 1] }),
    ]),

  E('f2_st_congenital_syphilis', '0-7', 'contact', { pov: 'epi_physician', tags: 'congenital-syphilis antenatal review', w: 1.2 },
    ['兩次產檢都是陰性', 'Both antenatal tests were negative', '二度の妊婦健診は、どちらも陰性'],
    ['新生兒先天性梅毒。媽媽第十二週、第三十二週都驗了，兩次都是陰性。病歷沒有瑕疵，每一格都勾了。\n\n感染發生在第三十二週以後。檢討會的投影片寫「流程均符合規定」，大家點頭。她在會後問我一個問題，不是問制度，是問她自己：「那我要怎麼跟我先生說，我是什麼時候被傳染的？」',
      'A newborn with congenital syphilis. His mother was tested at twelve weeks and at thirty-two, and both were negative. There is nothing wrong with the records. Every box is ticked.\n\nThe infection came after week thirty-two. At the review the slide says, "All procedures complied with the rules," and people nod. Afterwards she has a question for me. It is not about the system, it is about herself. "So how do I say it to my husband, when it was that I was infected?"',
      '先天梅毒の新生児です。母親は十二週と三十二週に検査を受け、どちらも陰性でした。記録に不備はなく、すべての欄に印があります。\n\n感染は三十二週より後に起きました。検討会のスライドには「手順はすべて規定どおり」とあり、皆がうなずきます。会の後、彼女が一つ尋ねました。制度のことではなく、自分のことです。「いつうつされたのか、夫にどう言えばいいんですか」。'],
    [
      C('him', ['由我先跟先生談，先生也要驗，也要治療', 'Let me speak to him first. He needs a test and treatment too', '私が先に夫と話す。彼にも検査と治療が要る'], ['他在走廊蹲了很久。他早就知道，只是不知道會傳給孩子', 'He crouches in the corridor for a long time. He had known. He had not known that it could reach the child', '彼は廊下で長いあいだしゃがんでいました。知っていたのです。子どもに届くとは、知らなかったのです'], 'trust+.02@t data+3 burn+1'),
      C('third', ['提案：生產時對有風險者再加驗一次', 'Propose one more test at delivery for those at risk', '提案する。危険のある人には、分娩時にもう一度検査を'], ['第一年多驗了九千人，多找到五個孩子', 'In the first year nine thousand more are tested, and five more babies are found', '初年度に九千人が追加で検査を受け、五人の赤ちゃんが見つかりました'], 'data+4 trust+.01@h', { cost: [2, 1], sets: 'f2_third_test' }),
      C('ok', ['流程均符合規定，結案', 'All procedures complied with the rules; close the file', '手順はすべて規定どおり。終結する'], ['是真的。所以明年還會有', 'It is true. So there will be another next year', '本当のことです。だから来年も、また起きます'], 'data-1'),
    ]),

  E('f2_st_gono', '0-7', 'contact', { pov: 'epi_physician', tags: 'gonorrhoea antimicrobial-resistance laboratory', w: 1.1 },
    ['沒有人再養細菌了', 'Nobody grows bacteria any more', 'もう誰も菌を育てていない'],
    ['淋病，第三次回診，標準的針打了，沒有好。我想知道他身上的菌對什麼藥有抗藥性。檢驗科抱歉地說：現在都用核酸檢驗，又快又準，但是驗完就沒有活的菌了。\n\n全縣還會養淋球菌的檢驗師，剩一位，下個月退休。她說：「牠很難養。要溫的、要快、要有人在意。」',
      'Gonorrhoea, and his third visit. He has had the standard injection and he is no better. I want to know what his strain is resistant to. The laboratory is apologetic. It is all nucleic acid tests these days, fast and accurate, and when the test is done there is nothing left alive.\n\nThere is one technologist in the county who can still grow gonococci. She retires next month. "It is hard to grow," she says. "It wants to be warm, it wants you to be quick, and it wants somebody to care."',
      '淋菌感染症、三度目の受診です。標準の注射をしたのに治りません。どの薬に耐性があるのか知りたい。検査室は申し訳なさそうに言います。今はすべて核酸検査で、速くて正確ですが、終われば生きた菌は残りません。\n\n県内で淋菌を培養できる検査技師は、あと一人。来月退職します。「育てにくい菌ですよ」と彼女は言いました。「温かく、手早く、気にかけてくれる人がいないとね」。'],
    [
      C('learn', ['請她退休前教兩個人，並留一間診所固定送活菌', 'Have her teach two people before she goes, and keep one clinic sending live specimens', '退職前に二人へ教えてもらい、一つの診療所から定期的に生きた検体を送ってもらう'], ['兩年後，第一株高度抗藥的菌，是那間診所送來的', 'Two years later, the first highly resistant strain comes from that clinic', '二年後、最初の高度耐性の菌は、その診療所から届きました'], 'surv.labnet+1 data+3', { cost: [1, 0], sets: 'f2_warm_quick' }),
      C('him', ['先處理他：請她連夜養這一株', 'See to him first: ask her to grow this one tonight', 'まず彼のために。今夜この菌を育ててもらう'], ['第三天有答案。換藥，好了。他一直以為是自己不乾淨', 'On day three there is an answer. The drug is changed and he is cured. All along he had thought he was unclean', '三日目に答えが出ました。薬を替え、治りました。彼はずっと、自分が不潔なのだと思っていました'], 'tx:7@t trust+.02@t data+2'),
      C('double', ['加倍劑量，再試一次', 'Double the dose and try once more', '用量を倍にして、もう一度試す'], ['好了一半。牠也學會了一半', 'He is half cured. It has half learned', '半分治りました。菌も、半分覚えました'], 'data-1 seed+3@t'),
    ]),

  E('f2_st_leprosy', '0-7', 'contact', { pov: 'epi_physician', tags: 'leprosy stigma history migrant', w: 1.2 },
    ['她把那個字寫在紙上，不敢唸', 'She wrote the word down and would not say it aloud', '彼女はその言葉を紙に書き、声に出さなかった'],
    ['手臂上一塊不痛不癢的白斑，摸了沒有感覺。漢生病，早期，吃藥幾個月到一年會好，開始治療後很快就不再有傳染力。她是看護，她怕的不是病，是阿公的家人。\n\n阿公九十歲，聽見我們壓低聲音，自己推輪椅過來。他小時候，隔壁的叔叔就是因為這個病被警察帶走的，再也沒有回來。他說：「這次，不要再把人帶走了。」',
      'A pale patch on her arm that does not hurt, does not itch, and cannot feel a touch. Leprosy, early. Some months to a year of tablets will cure it, and soon after treatment begins it can no longer be passed on. She is a live-in carer. It is not the disease she is afraid of, it is the grandfather\'s family.\n\nHe is ninety. He has heard us lowering our voices, and he wheels himself over. When he was a boy, the man next door was taken away by the police because of this illness, and never came back. "This time," he says, "don\'t take the person away."',
      '腕に、痛みもかゆみもない白い斑が一つ。触れても感じません。早期のハンセン病です。数か月から一年の服薬で治り、治療を始めれば、ほどなくうつらなくなります。彼女は住み込みの介護者です。怖いのは病気ではなく、おじいさんの家族でした。\n\nおじいさんは九十歳。私たちが声を落としたのに気づき、自分で車椅子を押して来ました。子どものころ、隣のおじさんがこの病気で警察に連れて行かれ、二度と帰らなかったそうです。「今度は」と彼は言いました。「もう、人を連れて行かないでくれ」。'],
    [
      C('hear', ['請阿公把這件事，再跟他的兒子講一遍', 'Ask him to tell his son the story too', 'その話を、息子さんにもう一度してもらう'], ['兒子聽了很久，然後問她：藥是飯前吃還是飯後吃？', 'The son listens for a long time. Then he asks her whether the tablets go before meals or after', '息子さんは長いあいだ聞いていました。それから彼女に尋ねました。薬は食前ですか、食後ですか'], 'trust+.03@h', { sets: 'f2_not_again' }),
      C('rights', ['先說清楚：治療期間她可以繼續工作，不能因此解約', 'Make it clear first: she can go on working during treatment and cannot be dismissed for it', 'まずはっきり伝える。治療中も働ける、これを理由に解約はできない'], ['雇主同意了。仲介在門外打了一通電話，又掛掉', 'The employer agrees. Outside the door the agent makes a call, and then hangs up', '雇用主は了承しました。業者は扉の外で電話をかけ、そして切りました'], 'trust+.02@t data+2'),
      C('quiet', ['只告訴她，家屬問就說是皮膚病', 'Tell only her; if the family asks, it is a skin complaint', '本人にだけ伝え、家族に聞かれたら皮膚の病気だと言う'], ['也是真的。第三個月，家屬在垃圾桶看到藥袋', 'That is also true. In month three the family finds the pharmacy bag in the bin', 'それも本当です。三か月目、家族がごみ箱で薬の袋を見つけました'], 'priv-1 trust-.02@t'),
    ]),

  E('f2_st_deaf_clinic', '0-7', 'contact', { pov: 'investigator', tags: 'syphilis deaf interpreter privacy', w: 1.2 },
    ['唯一的手語翻譯，是他前女友的姊姊', 'The only sign language interpreter is his ex-girlfriend\'s sister', '唯一の手話通訳は、元恋人の姉だった'],
    ['梅毒，二十六歲，聽障。我申請了手語翻譯，人到了，兩個人看見彼此，都停了一下。聾人的圈子很小。\n\n他對我比了一個很小的手勢，我看不懂，但是我看得懂他把椅子往後移了二十公分。翻譯先開口，對我說：「我可以出去。可是縣內今天沒有第二個人了。」',
      'Syphilis, twenty-six years old, deaf. I booked a sign language interpreter. She arrives, they see each other, and both of them stop for a second. The deaf community is a small one.\n\nHe makes a very small sign to me that I cannot read. I can read the chair, which he has moved back by the width of a hand. The interpreter speaks first. "I can leave. But there is nobody else in the county today."',
      '梅毒、二十六歳、聴覚に障害があります。手話通訳を頼みました。到着した通訳と彼は、互いを見て、二人とも一瞬止まりました。ろう者の世界は狭いのです。\n\n彼は私に、とても小さな手の動きをしました。読み取れません。でも、椅子を二十センチ後ろへ引いたことはわかります。先に口を開いたのは通訳でした。「私は外に出られます。ただ、県内に今日、ほかの通訳はいません」。'],
    [
      C('type', ['請她離開，我們兩個用平板打字，慢慢來', 'Let her go; the two of us will type on a tablet, slowly', '席を外してもらい、二人でタブレットに文字を打つ。ゆっくりと'], ['三小時。最後他打：「你打字很慢，但是你有等我。」', 'Three hours. At the end he types, "You are a slow typist. But you waited for me."', '三時間かかりました。最後に彼は打ちました。「打つのは遅いけど、待ってくれた」'], 'trust+.03@t data+3 burn+1'),
      C('remote', ['改約遠端手語翻譯，外縣市的，明天早上', 'Rebook with a remote interpreter from another county, tomorrow morning', '他県の遠隔手話通訳に変え、明日の朝にする'], ['他自己挑了時間。從此全區都有一張遠端翻譯的班表', 'He chooses the time himself. After that the whole region has a rota of remote interpreters', '時間は彼が選びました。以来、区全体に遠隔通訳の当番表ができました'], 'trust+.02@t data+2 local+2', { cost: [1, 0], sets: 'f2_remote_sign' }),
      C('go', ['翻譯有保密義務，照常進行', 'Interpreters are bound by confidentiality; go ahead', '通訳には守秘義務がある。このまま進める'], ['她遵守了。他一個接觸者也沒有說', 'She keeps it. He does not name a single contact', '彼女は守りました。彼は、接触者を一人も言いませんでした'], 'data-2 trust-.01@t'),
    ]),

  E('f2_st_mpox_queue', '0-7', 'contact', { pov: 'bureau_chief', tags: 'mpox vaccination priority outreach', w: 1.1 },
    ['四百劑，要放在哪一扇門後面', 'Four hundred doses, and which door to put them behind', '四百回分を、どの扉の向こうに置くか'],
    ['M 痘疫苗，四百劑。放在醫院，要掛號、要對著櫃台說出原因。放在酒吧隔壁的社群據點，晚上十點開，不用解釋，但是有人會說政府在鼓勵。\n\n據點的負責人阿凱泡了茶。他說：「你放在醫院，會有人來，都是本來就會去醫院的人。」他沒有要說服我，他只是把過去半年誰沒有來，數給我聽。',
      'Mpox vaccine, four hundred doses. At the hospital you must register, and give the reason at the counter. At the community centre next door to a bar, open at ten at night, there is nothing to explain, and somebody will say that the government is encouraging it.\n\nAh-Kai, who runs the centre, has made tea. "Put it in the hospital and people will come," he says. "The people who go to hospitals." He is not trying to win me over. He only counts off for me the ones who, in the past half-year, did not come.',
      'エムポックスのワクチン、四百回分。病院に置けば、受付で名乗り、窓口で理由を言わなければなりません。バーの隣にあるコミュニティの拠点なら夜十時に開き、説明は要りません。ただ「政府が奨励している」と言う人が出ます。\n\n拠点の責任者、阿凱さんがお茶をいれてくれました。「病院に置けば来ますよ。もともと病院に行く人が」。説得しようとはしません。この半年、来なかった人たちを、数えて聞かせてくれただけです。'],
    [
      C('night', ['三百劑放據點，晚上去打', 'Three hundred at the centre, given at night', '三百回分を拠点に。夜に打ちに行く'], ['十一個晚上打完。有四十三個人說這是第一次有人沒有問他為什麼', 'They are gone in eleven nights. Forty-three people say it is the first time nobody has asked them why', '十一夜で終わりました。理由を聞かれなかったのは初めてだ、と四十三人が言いました'], 'uptake:21@t trust+.03@t asc:7@t ly-1', { sets: 'f2_night_door' }),
      C('both', ['各放一半，記錄誰從哪扇門進來', 'Half and half, and record which door people come through', '半分ずつ置き、どちらの扉から来たかを記録する'], ['醫院用掉三十一劑。數字後來替據點爭取到一整年', 'The hospital uses thirty-one. Later that figure wins the centre a whole year', '病院で使われたのは三十一回分。その数字が、のちに拠点の一年分の予算になりました'], 'data+3 uptake:7@t trust+.01@t'),
      C('hospital', ['放醫院，流程比較完整', 'The hospital; the procedures are more complete', '病院に置く。手続きが整っている'], ['流程非常完整。過期前，還有兩百六十劑', 'The procedures are very complete. When the vaccine expires there are 260 doses left', '手続きは完璧でした。期限の日、二百六十回分が残っていました'], 'vstock-260 trust-.02@t'),
    ]),
];
