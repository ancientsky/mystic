// Field investigations IV: STI / HIV / mpox interviews, and zoonoses.
import { E, C } from '../dsl.js';

export const FIELD_STIGMA = [
  E('fd_st_first_sentence', '1-6', 'contact', { pov: 'investigator', tags: 'mpox stigma interview', w: 1.5 },
    ['訪談的第一句話', 'The first sentence of the interview', '面接の最初の一言'],
    ['猴痘個案，三十一歲。電話接通了，我有一張二十二題的表。\n\n學姐教過我：第一句不要問「你最近跟誰發生性行為」。先說我們是誰、這通電話會留下什麼紀錄、誰看得到、以及不會通知家人或公司。然後問：「這幾天會不會痛？有沒有人可以幫你拿東西？」',
      'An mpox case, thirty-one years old. The line connects, and I have twenty-two questions in front of me.\n\nMy senior taught me that the first sentence is not "who have you had sex with." First say who we are, what record this call leaves, who can see it, and that no family member or employer will be told. Then ask: "Has it been painful these last few days? Is there someone who can bring you things?"',
      'エムポックスの患者、三十一歳。電話がつながりました。手元には二十二問の調査票。\n\n先輩に教わりました。最初の一言は「誰と性的接触をしましたか」ではない。まず、私たちが何者か、この電話が何を記録として残すか、誰が見られるか、家族にも職場にも知らせないことを伝える。それから聞く。「この数日、痛みはありますか。何か届けてくれる人はいますか」。'],
    [
      C('safe', ['先說保密與權益，再問接觸史', 'Explain confidentiality and rights first, then ask about contacts', '守秘と権利を先に伝え、それから接触歴を聞く'], ['第十八分鐘，他主動提到了三個人', 'At minute eighteen he brings up three people himself', '十八分目に、彼のほうから三人の名前が出ました'], 'data+6 trust+.03@t priv-3', { sets: 'fd_safe_interview' }),
      C('offer', ['提供匿名伴侶告知的協助', 'Offer to notify partners anonymously on his behalf', '匿名での相手への通知を申し出る'], ['兩位他不敢自己講的人，當天就去篩檢了', 'Two he could not tell himself are tested that day', '自分では言えなかった二人が、その日のうちに検査を受けました'], 'data+5 asc:14@t trust+.02@t', { sets: 'fd_safe_interview' }),
      C('form', ['照表二十二題，問完為止', 'Work through the twenty-two questions', '二十二問を順番に聞ききる'], ['第四題，他說他在開車。然後掛了', 'At question four he says he is driving. Then he hangs up', '四問目で「運転中です」と言い、電話は切れました'], 'data-2 trust-.02@t'),
    ]),

  E('fd_st_anonymous', '1-6', 'contact', { pov: 'health_nurse', tags: 'hiv screening', w: 1.3 },
    ['匿名篩檢的那個櫃台', 'The counter where no one gives a name', '匿名検査の窓口'],
    ['衛生所的匿名篩檢，從後門進來，不留身分證。有人一個月來三次，有人在門口站了二十分鐘才進來。\n\n長官希望改成實名，說這樣才能追蹤與銜接醫療。數字上他是對的；但是今年四十一位陽性裡，有二十九位是從這個後門進來的。',
      'Anonymous testing at the health centre: you come in at the back and show no identity card. Some come three times a month; some stand outside for twenty minutes first.\n\nA superior wants names, so that people can be followed up and linked to care. On the numbers he is right. But of forty-one positives this year, twenty-nine came in through that back door.',
      '保健所の匿名検査は、裏口から入り、身分証を出しません。月に三回来る人もいれば、入口で二十分立っている人もいます。\n\n上司は記名にしたいと言います。追跡と医療への橋渡しのためで、数字の上では正しい。けれど今年の陽性四十一人のうち、二十九人はあの裏口から入ってきた人です。'],
    [
      C('keep', ['維持匿名，用個案代碼銜接醫療', 'Keep it anonymous, and link to care through a code', '匿名を維持し、個人コードで医療につなぐ'], ['代碼制度上路後，銜接率反而高了', 'With codes the link-to-care rate goes up, not down', 'コード制にしてから、医療につながる率はむしろ上がりました'], 'data+5 trust+.03@r priv-4', { sets: 'fd_keep_anon' }),
      C('outreach', ['把篩檢帶出去：夜間、社群、行動車', 'Take testing out: evenings, community venues, a mobile unit', '検査を外へ。夜間、コミュニティ、移動車'], ['第一晚，三十七人。十九人是第一次篩檢', 'Thirty-seven on the first night, nineteen of them never tested before', '初日の夜に三十七人。うち十九人が初めての検査でした'], 'asc:21@r data+4 trust+.02@r', { cost: [1, 0] }),
      C('name', ['改為實名，以利追蹤', 'Switch to named testing, for follow-up', '記名に変え、追跡しやすくする'], ['第二個月，後門沒有人了', 'By the second month nobody uses the back door', '二か月目、裏口から入る人はいなくなりました'], 'data-3 trust-.04@r priv+3 p(.4){seed+8@r}'),
    ]),

  E('fd_st_partner', '2-6', 'contact', { pov: 'investigator', tags: 'partner-notification ethics', w: 1.4 },
    ['他說：不要告訴她', 'He says: do not tell her', '「彼女には言わないで」'],
    ['梅毒確診，他說太太不知道，拜託不要告訴她。但是她懷孕二十週；先天性梅毒是可以預防的，只要她去產檢加驗一次。\n\n我可以不說名字，只請她去篩檢。他說那她一定會知道是誰。',
      'A syphilis diagnosis. He begs me not to tell his wife. But she is twenty weeks pregnant, and congenital syphilis is preventable if she is tested at her next antenatal visit.\n\nI can leave his name out and simply ask her to be tested. Then she will know who it was, he says.',
      '梅毒の確定診断。妻には言わないでほしい、と頼まれました。けれど妻は妊娠二十週です。先天梅毒は、次の妊婦健診で一度検査すれば防げます。\n\n名前を伏せて、検査を受けるよう伝えることはできます。それでは誰のことかわかってしまう、と彼は言いました。'],
    [
      C('together', ['給他四十八小時自己說，並安排陪同', 'Give him forty-eight hours to tell her himself, with someone beside him', '四十八時間、自分で話す時間を与え、同席者を手配する'], ['第二天下午，他們一起來了', 'They come in together the next afternoon', '翌日の午後、二人で来ました'], 'data+5 trust+.03@t', { sets: 'fd_48_hours' }),
      C('clinic', ['請產檢院所依建議，對所有孕婦再驗一次', 'Ask the clinic to re-test all pregnant women, as guidance allows', '産科に、すべての妊婦へ再検査を依頼する'], ['她在第二十二週驗出來，孩子沒事', 'She is found at twenty-two weeks. The baby is fine', '二十二週で見つかり、赤ちゃんは無事でした'], 'data+4 asc:14@t priv-2'),
      C('silent', ['尊重他的意願，不通知', 'Respect his wish and say nothing', '本人の意思を尊重し、知らせない'], ['孩子在三十四週早產。那一夜，我在值班', 'The baby comes at thirty-four weeks. I was on duty that night', '三十四週で早産でした。その夜、私は当直でした'], 'trust-.02@t p(.5){hcw-.03@t}'),
    ]),

  E('fd_zo_q_fever', '1-5', 'zoonotic', { pov: 'epi_physician', tags: 'q-fever occupational', w: 1.2 },
    ['他說他不養羊', 'He says he does not keep goats', '「ヤギは飼っていません」'],
    ['不明原因發燒兩週，肝功能異常，肺部浸潤。問職業：運將。問動物接觸：沒有。\n\n再問一次：「你載什麼？」他說，有時候幫牧場載飼料和墊料。Q 熱可以經由氣霧傳播，不需要摸到羊。他只是把車開進場區，停了半小時。',
      'Two weeks of fever of unknown origin, abnormal liver tests, infiltrates on the film. Occupation: driver. Animal contact: none.\n\nAsk again. "What do you carry?" Sometimes feed and bedding for a goat farm. Q fever travels in the air; you do not have to touch an animal. He only drove into the yard and waited half an hour.',
      '原因不明の発熱が二週間、肝機能異常、肺に浸潤影。職業は運転手。動物との接触は「なし」。\n\nもう一度聞きます。「何を運んでいますか」。ヤギ牧場の飼料と敷料を運ぶことがある、と。Q熱は空気中の粒子でうつり、動物に触れる必要はありません。彼は構内に車を入れ、三十分待っただけでした。'],
    [
      C('ask', ['把「動物接觸」改成「你去過哪裡、載過什麼」', 'Replace "animal contact" with "where have you been and what have you carried"', '「動物との接触」を「どこへ行き、何を運んだか」に変える'], ['同一個牧場，另外兩位司機也在咳', 'Two other drivers from the same farm are coughing', '同じ牧場の運転手が、ほかに二人、咳をしていました'], 'data+6 asc:14@t', { sets: 'fd_ask_where' }),
      C('farm', ['通知動物防疫單位共同前往牧場', 'Tell the animal health service and go to the farm together', '動物衛生の部局に連絡し、一緒に牧場へ行く'], ['場主說，三月有十一隻母羊流產', 'Eleven does aborted in March, says the owner', '三月に雌ヤギ十一頭が流産していた、と牧場主'], 'data+5 local+3 surv.sentinel+1', { sets: 'fd_one_health_field' }),
      C('fuo', ['繼續當不明原因發燒追查', 'Keep working it up as fever of unknown origin', '原因不明熱として、さらに検索を続ける'], ['第十九天，血清報告回來，是 Q 熱', 'On day nineteen the serology comes back: Q fever', '十九日目、血清の結果が出ました。Q熱です'], 'data+2 burn+2'),
    ]),

  E('fd_zo_psittacosis', '1-5', 'zoonotic respiratory', { pov: 'investigator', tags: 'psittacosis birds', w: 1.2 },
    ['鳥店的那一箱', 'The crate at the bird shop', '鳥の店の、あの箱'],
    ['三位肺炎，看起來沒有關聯：一位退休教師、一位高中生、一位鳥店店員。共同點是，這三個人都在同一週去過同一條街。\n\n鸚鵡熱經由鳥類排泄物的粉塵傳播。店員說，上週進了一箱，「不是從正規管道來的，是朋友帶的」。那一箱已經賣出去十一隻。',
      'Three pneumonias with no apparent link: a retired teacher, a secondary-school student, a shop assistant. What they share is one street, in one week.\n\nPsittacosis travels in dust from bird droppings. The assistant says a crate came in last week, "not through the usual channel, a friend brought it." Eleven birds from that crate have been sold.',
      '関連のなさそうな肺炎が三人。退職した教師、高校生、鳥の店の店員。共通点は、同じ一週間に同じ通りにいたことです。\n\nオウム病は鳥のふんの粉じんで広がります。店員によると、先週、箱が一つ入ったとのこと。「正規のルートではなく、知人が持ってきました」。その箱の鳥は、すでに十一羽売れています。'],
    [
      C('eleven', ['追那十一隻的買家，並請動保單位檢查鳥況', 'Trace the eleven buyers, with the animal service checking the birds', '十一羽の買い主を追い、動物保護の部局に鳥を診てもらう'], ['第七位買家的太太，昨天住院', 'The seventh buyer\'s wife was admitted yesterday', '七人目の買い主の妻が、昨日入院していました'], 'data+7 asc:21@t local+2', { sets: 'fd_trace_birds' }),
      C('shop', ['店內清潔消毒與停業，提醒勿乾掃', 'Close and clean the shop, and warn against dry sweeping', '店を閉めて清掃消毒し、乾いたまま掃くことを戒める'], ['乾掃會把粉塵揚起來，這是最常見的錯誤', 'Dry sweeping lifts the dust. It is the commonest mistake', '乾いたまま掃くと粉じんが舞います。いちばんよくある誤りです'], 'asc:14@t data+3 trust+.02@t'),
      C('wait', ['等三人的血清學確認再行動', 'Wait for serology on all three before acting', '三人の血清結果を待ってから動く'], ['兩週。那一箱還有四隻在等人買', 'Two weeks. Four birds from the crate are still waiting for buyers', '二週間。その箱の鳥は、まだ四羽が売れ残っています'], 'data+2 seed+6@t'),
    ]),

  E('fd_zo_lepto', '1-5', 'zoonotic', { pov: 'investigator', months: [6, 10], tags: 'leptospirosis flood', w: 1.2 },
    ['淹水之後的第十天', 'The tenth day after the flood', '浸水から十日目'],
    ['颱風過後，低窪地區的清理工作進行了一週。第十天，四位發燒、肌肉痛、眼睛紅，其中兩位腎功能異常。\n\n他們都在水裡走過，有人穿雨鞋，有人穿拖鞋。鉤端螺旋體從破皮進去。里長問：「現在才講會不會太晚？」',
      'A week of clearing up in the low-lying streets after the typhoon. On the tenth day, four people with fever, muscle pain and red eyes; two have abnormal kidney function.\n\nAll of them waded. Some wore boots, some wore slippers. Leptospira enters through broken skin. "Isn\'t it a bit late to be telling us?" asks the warden.',
      '台風のあと、低地では一週間片づけが続きました。十日目、四人が発熱、筋肉痛、目の充血。うち二人は腎機能に異常があります。\n\n全員が水の中を歩いていました。長靴の人も、サンダルの人もいます。レプトスピラは傷から入ります。里長が聞きました。「今ごろ言うのは、遅くないですか」。'],
    [
      C('next', ['下次淹水前就發：雨鞋、傷口防水、發燒就看醫生', 'Prepare for the next flood: boots, covered wounds, see a doctor if feverish', '次の浸水の前に配る。長靴、傷の防水、熱が出たら受診'], ['下一次颱風，衛生所的雨鞋在第一天就送到', 'At the next typhoon the boots arrive on day one', '次の台風では、長靴は初日に届きました'], 'data+4 trust+.03@t ppe:21@t', { cost: [1, 0], sets: 'fd_before_next' }),
      C('doctors', ['通知轄區醫師：淹水後發燒要想到它', 'Tell local doctors: fever after flooding, think of this', '地域の医師に伝える。浸水後の発熱では、これを思い出すこと'], ['第二週，又三例，都在第二天就用藥', 'Three more the next week, all treated on day two', '翌週さらに三例、どれも二日目に治療が始まりました'], 'data+5 tx:14@t surv.sentinel+1'),
      C('pep', ['對清理人員評估預防性投藥', 'Assess preventive treatment for the clean-up workers', '清掃作業者に予防投薬を検討する'], ['有人問為什麼志工有，鄰居沒有', 'Someone asks why the volunteers get it and the neighbours do not', '「なぜ志願者には出て、近所には出ないのか」と聞かれました'], 'tx:14@t data+2 trust-.01@t'),
    ]),

  E('fd_zo_rabies_risk', '1-5', 'zoonotic', { pov: 'epi_physician', tags: 'rabies exposure-assessment', w: 1.3 },
    ['被咬的是手指，還是心裡', 'Bitten on the finger, or in the mind', '噛まれたのは指か、心か'],
    ['深夜，急診打電話來：一位民眾在山區被不明動物抓傷，手背兩道血痕。動物跑了。\n\n狂犬病暴露後預防要看傷口分級、動物種類、地區流行狀況。疫苗有限，但是這種病一旦發病，幾乎百分之百致命。病人很冷靜地說：「醫師，我有一個五歲的女兒。」',
      'A late call from an emergency department: someone has been scratched by an unidentified animal in the hills, two bleeding lines on the back of the hand. The animal ran off.\n\nPost-exposure prophylaxis depends on the category of wound, the species and the local situation. Vaccine is limited, and once this disease begins it is almost always fatal. The patient says, quite calmly: "Doctor, I have a five-year-old."',
      '深夜、救急外来から電話。山間部で正体のわからない動物に引っかかれ、手の甲に二本の血の筋。動物は逃げました。\n\n曝露後予防は、傷の分類、動物の種類、その地域の状況で決まります。ワクチンは限られ、しかし発病すればほぼ確実に死に至ります。患者は落ち着いて言いました。「先生、五歳の娘がいます」。'],
    [
      C('assess', ['依分級處置：清創沖洗二十分鐘，當場決定', 'Grade it, wash the wound twenty minutes and decide there and then', '分類に従い、二十分の洗浄をして、その場で決める'], ['沖洗本身就是最便宜、最有效的一步', 'Washing is the cheapest and most effective step there is', '洗浄こそ、いちばん安くて効くひと手間です'], 'data+5 tx:7@t trust+.03@t', { sets: 'fd_wash_first' }),
      C('animal', ['請動物單位協助判定該地區野生動物狀況', 'Ask the animal service about wildlife in that area', '動物の部局に、その地域の野生動物の状況を確認する'], ['那一帶，去年驗出兩隻陽性的鼬獾', 'Two positive ferret-badgers were found there last year', 'その一帯では昨年、陽性のイタチアナグマが二頭見つかっています'], 'data+6 local+2', { sets: 'fd_one_health_field' }),
      C('hold', ['先觀察，明天門診再評估', 'Observe, and reassess in clinic tomorrow', '経過を見て、明日の外来で再評価する'], ['她凌晨四點還在急診走廊坐著', 'At four in the morning she is still sitting in the corridor', '午前四時、彼女はまだ廊下に座っていました'], 'trust-.02@t data+1'),
    ]),

  E('fd_zo_brucella_lab', '1-5', 'zoonotic', { pov: 'epi_physician', tags: 'laboratory-safety brucella', w: 1.2 },
    ['實驗室的那個平盤', 'The plate on the open bench', '開放台のシャーレ'],
    ['醫院檢驗科打電話來，語氣很緊：一株血液培養的菌，在一般工作檯上操作了兩天，現在鑑定出來，可能是布氏桿菌。\n\n這是實驗室人員最容易被感染的病原之一。要評估的是：誰在那兩天開過那個平盤，有沒有聞過它。問這個問題，不能讓人覺得是在追究誰犯錯。',
      'A tense call from a hospital laboratory: an isolate from a blood culture has been worked on at an open bench for two days, and the identification now suggests Brucella.\n\nThis is one of the commonest laboratory-acquired infections. What must be assessed is who opened that plate in those two days, and who sniffed it. The question cannot sound like a hunt for someone to blame.',
      '病院の検査科から、緊張した声で電話。血液培養から分離した菌を、二日間ふつうの作業台で扱っていたが、同定の結果ブルセラの可能性がある、と。\n\n検査従事者が最も感染しやすい病原体の一つです。評価すべきは、その二日間に誰がそのシャーレを開け、においを嗅いだか。この問いが、責任追及に聞こえてはいけません。'],
    [
      C('nofault', ['以不究責的方式詢問，列出暴露分級與追蹤計畫', 'Ask without blame, grade the exposures and set a follow-up plan', '責任を問わない形で聞き、曝露の分類と追跡計画を作る'], ['七個人，其中兩位高風險。沒有人隱瞞', 'Seven people, two of them high risk. Nobody hides anything', '七人、うち二人が高リスク。隠した人はいませんでした'], 'data+6 hcw+.02@t tx:21@t', { sets: 'fd_no_fault' }),
      C('ppe', ['同時檢討送檢單上的旅遊與職業欄', 'Also review the travel and occupation box on the request form', '依頼書の渡航歴と職業の欄も見直す'], ['那一欄是空的。它常常是空的', 'That box was blank. It usually is', 'その欄は空でした。たいてい空なのです'], 'data+5 surv.labnet+1'),
      C('report', ['先行文通報，再處理人的事', 'File the report first and deal with people afterwards', 'まず通報文書を出し、人のことは後で'], ['公文很完整。第二週，有人發燒了', 'A complete report. In the second week someone has a fever', '文書は完璧でした。二週目、発熱した人がいます'], 'data+2 hcw-.02@t'),
    ]),

  E('fd_zo_cat_scratch', '1-4', 'zoonotic', { pov: 'health_nurse', tags: 'cat-scratch paediatric', w: 1.1 },
    ['小朋友腋下的腫塊', 'The lump under a child\'s arm', '子どもの脇の下のしこり'],
    ['七歲男孩，腋下淋巴結腫大三週，看過血液科，安排了切片。媽媽說家裡沒有養寵物。\n\n我蹲下來問他：「你有沒有朋友是有毛的？」他想了想，說巷口有五隻貓，最小的那隻會跳到他身上，「牠不是故意抓我的」。',
      'A boy of seven, a swollen lymph node under his arm for three weeks. He has seen haematology and a biopsy is booked. His mother says they have no pets.\n\nI crouch down and ask him: "Do you have any friends with fur?" He thinks about it. Five cats live at the end of the lane, and the smallest jumps onto him. "She didn\'t scratch me on purpose."',
      '七歳の男の子、脇の下のリンパ節が三週間腫れています。血液内科を受診し、生検の予定です。母親は「ペットはいません」と言います。\n\nしゃがんで聞きました。「毛の生えたお友だちはいる？」。彼は少し考えて、路地の角に猫が五匹いて、いちばん小さい子が飛びついてくる、と言いました。「わざと引っかいたんじゃないよ」。'],
    [
      C('ask', ['把問題改成孩子聽得懂的話，請醫師加驗', 'Ask it in words a child understands, and ask the doctor to add a test', '子どもにわかる言葉で聞き、医師に検査の追加を頼む'], ['切片取消了。藥吃兩週就好了', 'The biopsy is cancelled. Two weeks of tablets and it resolves', '生検は中止。二週間の内服で治りました'], 'data+5 trust+.03@t', { sets: 'fd_child_words' }),
      C('cats', ['順便處理巷口的餵養與絕育問題', 'Take up the feeding and neutering of the lane cats as well', 'ついでに、路地の猫の餌やりと不妊手術の話も進める'], ['餵貓的阿姨，自己手上也有兩道抓痕', 'The woman who feeds them has two scratches of her own', '餌をあげている女性の手にも、引っかき傷が二本ありました'], 'data+3 local+2'),
      C('biopsy', ['不介入臨床決定', 'Leave the clinical decision alone', '臨床の判断には口を出さない'], ['切片結果：反應性增生。孩子住院三天', 'The biopsy shows reactive change. He spends three days in hospital', '生検の結果は反応性の変化。子どもは三日入院しました'], 'data+1 trust-.01@t'),
    ]),

  E('fd_st_privacy_leak', '2-6', 'any', { pov: 'centre_director', tags: 'privacy craft', w: 1.5 },
    ['群組裡的那張照片', 'The photograph in the chat group', 'グループに流れた写真'],
    ['一張疫調單的照片，在地方的社群群組流傳，上面有姓名、地址、工作地點。來源是某個環節拍下來的。\n\n個案今天沒有接電話。他的老闆已經打給我們問「是不是真的」。接下來還有三十個人要受訪，他們都看到了那張照片。',
      'A photograph of an investigation form is going round a local chat group: name, address, workplace. Somebody along the line took it.\n\nThe case is not answering his phone today. His employer has already rung to ask if it is true. Thirty more people are waiting to be interviewed, and all of them have seen the photograph.',
      '疫学調査票の写真が、地域のグループに出回っています。氏名、住所、勤務先つき。どこかの段階で撮られたものです。\n\n当の患者は今日、電話に出ません。勤め先からは「本当か」と問い合わせが来ました。これから三十人に話を聞きますが、全員があの写真を見ています。'],
    [
      C('own', ['公開承認外洩、道歉、改成不印紙本的流程', 'Admit the leak, apologise, and move to a process with no paper', '流出を公に認め、謝罪し、紙を使わない手順に変える'], ['那三十個人裡，有二十六位接了電話', 'Twenty-six of the thirty answer the phone', '三十人のうち、二十六人が電話に出ました'], 'cred+.03 trust+.02@r priv-6 data+3', { sets: 'fd_own_leak' }),
      C('find', ['先追出是誰拍的', 'Find out who took it first', 'まず、誰が撮ったのかを突き止める'], ['查了九天。那九天，沒有人願意講電話', 'Nine days of investigation, and nine days of unanswered calls', '九日かけて調べました。その九日、誰も電話に出ません'], 'priv+4 data-3 trust-.02@r'),
      C('quiet', ['不回應，等它過去', 'Say nothing and let it pass', '反応せず、収まるのを待つ'], ['它沒有過去。它變成了範本', 'It does not pass. It becomes a template', '収まりませんでした。それは、ひな型になりました'], 'priv+6 trust-.04@r info+.03@r'),
    ]),

  E('fd_st_grief', '2-7', 'any', { pov: 'investigator', tags: 'craft grief', w: 1.4 },
    ['在客廳裡問問題', 'Questions asked in a living room', '居間で質問をする'],
    ['死亡個案的疫調。我坐在客廳，桌上放著還沒撤下的飯菜，他太太剛從醫院回來，還穿著外出的衣服。\n\n我需要知道他發病前十四天去過哪裡、跟誰吃過飯。這些問題，在這個時刻，每一題都像在說「是誰害了他」。',
      'The investigation of a death. I sit in the living room; the food is still on the table and his wife has just come back from the hospital, still in her coat.\n\nI need to know where he went in the fourteen days before he fell ill, and whom he ate with. At this moment every one of those questions sounds like asking who killed him.',
      '死亡例の調査です。居間に座ると、食卓にはまだ料理が残り、妻は病院から戻ったばかりで、外出着のままでした。\n\n発病前十四日間にどこへ行き、誰と食事をしたか。それを知る必要があります。けれど今この瞬間、どの質問も「誰のせいか」と聞いているように響きます。'],
    [
      C('listen', ['先聽她講二十分鐘，不翻本子', 'Listen for twenty minutes without opening the notebook', '手帳を開かず、二十分、話を聞く'], ['她講到第十七分鐘，自己提起了那場喪禮', 'At minute seventeen she mentions the funeral herself', '十七分目、彼女のほうから、あの葬儀の話が出ました'], 'data+6 trust+.03@t', { sets: 'fd_listen_first' }),
      C('why', ['先說明為什麼要問：為了還沒生病的人', 'Explain why you ask: for the people not yet ill', 'なぜ聞くのかを先に話す。まだ病気になっていない人のために'], ['她說：「那你問吧，問清楚。」', '"Then ask," she says. "Ask properly"', '「では聞いてください。きちんと」と彼女は言いました'], 'data+5 trust+.02@t', { sets: 'fd_listen_first' }),
      C('fast', ['長話短說，二十分鐘問完就走', 'Keep it short: twenty minutes and out', '手短に、二十分で終えて帰る'], ['三天後重訪，她想起了兩件事。她說那天講不出來', 'Three days later she remembers two things. That day, she says, she could not speak', '三日後に再訪すると、二つ思い出しました。あの日は言葉が出なかった、と'], 'data+2 burn+1'),
    ]),
];
