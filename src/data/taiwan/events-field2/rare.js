// Field investigations, second pack, III: the rare notifications — most of the work is making sure that nothing happens.
import { E, C } from '../dsl.js';

export const FIELD2_RARE = [
  E('f2_ra_hib', '0-7', 'respiratory', { pov: 'health_nurse', tags: 'hib vaccine-hesitancy infant', w: 1.2 },
    ['黃色那一本，第三頁以後是空的', 'The yellow booklet, blank after page three', '黄色い手帳、三ページ目から空白'],
    ['十一個月大，侵襲性 b 型嗜血桿菌，腦膜炎。預防接種手冊從第三頁以後都是空白。我當了十九年衛生所護理師，沒有親眼看過這個病，因為疫苗。\n\n媽媽先開口：「你們一定覺得我很笨。」她查了很多資料，比大多數人都多。床頭放著她手寫的筆記，字很整齊，每一頁都在問同一個問題：怎麼樣才不會害到他。',
      'Eleven months old, invasive Haemophilus influenzae type b, meningitis. The vaccination booklet is blank after page three. In nineteen years as a health station nurse I have never seen this disease with my own eyes, and vaccination is the reason.\n\nHis mother speaks first. "You must think I am very stupid." She has read a great deal, more than most people do. Her notes lie by the bed in a neat hand, and every page is asking the same thing: how do I keep from harming him?',
      '生後十一か月、侵襲性インフルエンザ菌b型感染症、髄膜炎。予防接種の手帳は三ページ目から空白です。衛生所の看護師になって十九年、この病気を自分の目で見たことがありませんでした。ワクチンのおかげです。\n\n先に口を開いたのは母親でした。「ばかな母親だと思っているでしょう」。彼女はたくさん調べていました。たいていの人よりも。枕元のノートの字は整っていて、どのページも同じことを問うていました。どうすれば、この子を傷つけずにすむのか。'],
    [
      C('notes', ['請她讓我看那本筆記，一頁一頁回答', 'Ask to see the notes, and answer them page by page', 'ノートを見せてもらい、一ページずつ答える'], ['兩個小時。最後一頁，她自己寫上了預約日期', 'Two hours. On the last page she writes in the appointment herself', '二時間かかりました。最後のページに、彼女は自分で予約日を書きました'], 'trust+.03@t uptake:14@t burn+1', { sets: 'f2_hib_notes' }),
      C('contacts', ['先處理家裡：四歲的姊姊也沒打過，需要預防性投藥', 'See to the household first: the four-year-old sister is unvaccinated too, and needs preventive antibiotics', 'まず家族への対応。四歳の姉も未接種で、予防投薬が要る'], ['姊姊沒有事。媽媽問的問題，我說下次再談', 'The sister stays well. As for the mother\'s questions, I said we would talk next time', '姉は無事でした。母親の問いには「また今度」と答えました'], 'data+3 asc:14@t'),
      C('system', ['查全鄉手冊空白的孩子，還有幾本', 'Find out how many other booklets in the township are blank', '郷の中に、空白の手帳があと何冊あるか調べる'], ['二十三本。其中十四本，只是搬家之後沒有人再打電話', 'Twenty-three. In fourteen of them, all that happened was that they moved and nobody rang again', '二十三冊。うち十四冊は、引っ越した後に誰も電話しなかっただけでした'], 'data+4 uptake:14@t'),
    ]),

  E('f2_ra_cooling_tower', '0-7', 'respiratory', { pov: 'centre_director', tags: 'legionellosis hospital cooling-tower face', w: 1.3 },
    ['院長說，那座水塔上個月才洗過', 'The tower was cleaned last month, says the superintendent', '冷却塔は先月洗ったばかりだ、と院長は言った'],
    ['某區域醫院，四個月內第三位院內退伍軍人病。院長拿出冷卻水塔清洗紀錄，蓋了四個章。他的潛台詞很清楚：請不要把這件事說成院內感染。\n\n三位病人住在不同樓層、不同科。唯一的共同點，寫在護理紀錄很後面：三個人都用過同一間沐浴室，因為他們病房的熱水不夠熱。',
      'A regional hospital, and the third hospital-onset case of Legionnaires\' disease in four months. The superintendent produces the cleaning record for the cooling tower, with four seals on it. What he is not saying is plain enough: please do not call this hospital-acquired.\n\nThe three patients were on different floors under different specialties. The one thing they share is far down in the nursing notes. All three used the same shower room, because on their own wards the hot water was not hot enough.',
      'ある地域病院で、四か月のうちに三人目の院内発症のレジオネラ症です。院長は冷却塔の清掃記録を出しました。印が四つ押してあります。言外の意味ははっきりしています。院内感染と呼ばないでほしい、と。\n\n三人は階も診療科も違います。共通点はただ一つ、看護記録のずっと後ろにありました。三人とも同じ浴室を使っていたのです。自分の病棟の湯が、十分に熱くなかったから。'],
    [
      C('private', ['關上門跟院長說：我們一起找，報告裡會寫是你們開的門', 'Close the door and tell him: we will look together, and the report will say that you opened it for us', '扉を閉めて院長に言う。一緒に探しましょう、報告には病院が扉を開けたと書きます'], ['浴室末端的蓮蓬頭陽性。水塔是乾淨的', 'The shower head at the far end is positive. The tower is clean', '末端のシャワーヘッドが陽性。冷却塔はきれいでした'], 'data+5 asc:14@t local+2 hcw+.01@t', { sets: 'f2_open_door' }),
      C('water', ['直接要求全院熱水末端溫度普測', 'Require water temperatures at every hot tap in the building', '院内のすべての湯の末端温度を測るよう求める'], ['六百一十四個出水口，八十七個不到標準。工務組長鬆了一口氣，他講了三年', '614 outlets, 87 below standard. The head of maintenance looks relieved. He has been saying so for three years', '六百十四か所のうち八十七か所が基準以下。施設係長はほっとした顔をしました。三年前から言い続けていたのです'], 'data+4 asc:7@t', { cost: [1, 0] }),
      C('press', ['對外公布醫院名稱，促使他們處理', 'Name the hospital in public to make them act', '病院名を公表し、対応を促す'], ['他們處理了。下半年，全國通報的院內個案少了一半，不是因為病例少了', 'They act. In the second half of the year hospital-onset notifications fall by half nationwide, and not because there are fewer cases', '病院は動きました。下半期、院内発症の届出は全国で半減します。患者が減ったからではありません'], 'data-5 trust+.01@h hcw-.02@h'),
    ]),

  E('f2_ra_cjd', '0-7', 'any', { pov: 'epi_physician', tags: 'cjd prion instruments family', w: 1.1 },
    ['一個不會好的病，和一套手術器械', 'A disease that will not get better, and a set of instruments', '治らない病と、一組の手術器械'],
    ['六十四歲，三個月內從忘記鑰匙到不認得女兒。醫師懷疑庫賈氏病。這個病平常接觸不會傳染，但是他六週前做過腦部切片，那一套器械消毒之後，又用在兩個人身上。\n\n一般的滅菌方式，不一定夠。女兒在走廊問我：「我可以親他嗎？」手術室在電話裡問我：「那兩位病人，我們要不要說？」',
      'Sixty-four. In three months he has gone from forgetting his keys to not knowing his daughter. The doctors suspect Creutzfeldt-Jakob disease. It does not spread through ordinary contact. But six weeks ago he had a brain biopsy, and that set of instruments was sterilised and then used on two other people.\n\nOrdinary sterilisation is not certain to be enough. In the corridor his daughter asks, "Can I kiss him?" On the telephone the operating theatre asks, "Those two patients. Do we tell them?"',
      '六十四歳。三か月で、鍵を忘れることから、娘がわからなくなるところまで進みました。医師はクロイツフェルト・ヤコブ病を疑っています。日常の接触ではうつりません。ただ六週間前に脳の生検を受けており、その器械は滅菌の後、別の二人に使われていました。\n\n通常の滅菌では、十分と言い切れません。廊下で娘さんが聞きます。「父にキスしてもいいですか」。電話では手術室が聞きます。「あの二人に、伝えるべきでしょうか」。'],
    [
      C('tell', ['可以親他。至於那兩位，由我陪主刀醫師當面說', 'Yes, she can. As for those two, I will go with the surgeon and tell them face to face', 'キスはしていい。二人には、執刀医に付き添い、対面で伝える'], ['其中一位聽完說：「謝謝你沒有讓我從報紙上知道。」', '"Thank you," says one of them, "for not letting me read it in the newspaper."', '一人は聞き終えて言いました。「新聞で知ることにならなくて、よかった」'], 'trust+.03@t burn+3 data+2'),
      C('hold', ['器械先封存。等診斷更確定，再告知那兩位', 'Quarantine the instruments; tell the two when the diagnosis is firmer', '器械は隔離する。診断がより確かになってから、二人に伝える'], ['診斷在五個月後確定。那兩位，其中一位捐了三次血', 'The diagnosis is firm five months later. One of the two has given blood three times', '診断が固まったのは五か月後。二人のうち一人は、三度献血していました'], 'data+1 trust-.02@t'),
      C('ethics', ['送倫理委員會，一週內開會', 'Send it to the ethics committee, to meet within the week', '倫理委員会にかけ、一週間以内に開く'], ['委員會花了三小時，結論是：應該告知，由認識他們的醫師說', 'After three hours the committee decides that they should be told, by a doctor who knows them', '委員会は三時間話し合いました。結論は「伝えるべき。二人を知る医師から」'], 'data+2 trust+.02@t ly+1'),
    ]),

  E('f2_ra_afp', '0-7', 'enteric', { pov: 'investigator', tags: 'afp polio surveillance stool', w: 1.3 },
    ['為了證明沒有，要兩次糞便', 'Two stool samples, to prove that it is not there', '「ない」と示すための、二度の便'],
    ['七歲，三天內兩腿沒力，診斷是格林巴利症候群。他不是小兒麻痺，醫師知道，我知道，爸爸也知道。\n\n可是全台灣要說「我們沒有小兒麻痺」，靠的就是每一個腿軟的孩子都查過：發病十四天內，兩次糞便，間隔至少二十四小時。第一次採到了。今天是第十三天，他便秘。爸爸看著我手上的盒子，說：「他已經夠可憐了。」',
      'Seven years old. Within three days his legs lost their strength, and the diagnosis is Guillain-Barré syndrome. It is not polio. The doctor knows it, I know it, and his father knows it.\n\nBut when Taiwan says "we have no polio," what stands behind the sentence is that every child whose legs give way has been checked: two stool samples, at least twenty-four hours apart, within fourteen days of onset. We have the first. Today is day thirteen, and he is constipated. His father looks at the box in my hand. "Hasn\'t he been through enough?"',
      '七歳の男の子。三日のうちに両脚の力が抜け、診断はギラン・バレー症候群です。ポリオではありません。医師も、私も、父親もわかっています。\n\nけれど台湾が「ポリオはない」と言えるのは、脚の力が抜けた子を一人残らず調べているからです。発症から十四日以内に、二十四時間以上あけて二度の便。一度目は採れました。今日は十三日目、彼は便秘です。父親は私の手の箱を見て言いました。「もう十分つらい思いをしているのに」。'],
    [
      C('tell', ['坐下來，把那句話的來歷講給他們父子聽', 'Sit down and tell them both where that sentence comes from', '座って、その一文がどこから来るのかを父子に話す'], ['小孩聽完說：「所以我大便是為了全台灣？」他笑了，這是這週第一次', '"So my poo is for the whole of Taiwan?" says the boy. He laughs, for the first time this week', '男の子が言いました。「じゃあ、ぼくのうんちは台湾のため？」。今週初めて、彼が笑いました'], 'data+4 trust+.03@t', { sets: 'f2_afp_two' }),
      C('ask', ['拜託護理長，留意明天早上', 'Ask the head nurse to look out for tomorrow morning', '看護師長に、明朝のことを頼んでおく'], ['第十四天傍晚六點二十分，採到了', 'Day fourteen, twenty past six in the evening. We have it', '十四日目の午後六時二十分、採れました'], 'data+3 hcw+.01@t'),
      C('skip', ['算了，診斷很清楚，寫「未能採檢」', 'Let it go; the diagnosis is clear. Write "sample not obtained"', 'もういい。診断は明らかだ。「採取できず」と書く'], ['今年全國的合格率，掉到標準以下零點四個百分點', 'This year the national rate of adequate samples falls 0.4 points below the standard', '今年、全国の適正採取率は基準を〇・四ポイント下回りました'], 'data-3 trust+.01@t intl-1'),
    ]),

  E('f2_ra_crs', '0-7', 'contact', { pov: 'health_nurse', tags: 'rubella crs infant migrant', w: 1.2 },
    ['聽力篩檢沒有通過的那個寶寶', 'The baby who did not pass the hearing test', '聴覚検査に通らなかった赤ちゃん'],
    ['新生兒聽力篩檢兩耳未過，白內障，心臟有雜音。先天性德國麻疹症候群。媽媽懷孕第八週在工廠出過三天疹子，廠護給了她一條藥膏，她沒有請假。\n\n醫療團隊排了十一個人的會議。她坐在最旁邊，安靜地聽，最後問了一個問題，通譯停了一下才翻：「是因為我沒有請假嗎？」',
      'A newborn who failed hearing screening in both ears, with cataracts and a heart murmur. Congenital rubella syndrome. In the eighth week of pregnancy his mother had a rash for three days, at the factory. The works nurse gave her a tube of ointment. She did not take any leave.\n\nThe clinical team holds a meeting of eleven people. She sits at the very edge and listens. At the end she has one question, and the interpreter waits a moment before translating it. "Is it because I didn\'t take leave?"',
      '新生児の聴覚検査は両耳とも通らず、白内障と心雑音があります。先天性風疹症候群。母親は妊娠八週目に、工場で三日間発疹が出ていました。工場の看護師は塗り薬を一本渡し、彼女は休みませんでした。\n\n医療チームは十一人で会議を開きました。彼女はいちばん端に座り、静かに聞いていました。最後に一つだけ質問します。通訳は少し間をおいてから訳しました。「私が休まなかったからですか」。'],
    [
      C('answer', ['先回答她：不是。沒有人告訴你，那是我們的事', 'Answer her first: no. Nobody told you. That part was ours', 'まず答える。違います。誰もあなたに知らせなかった、それは私たちの責任です'], ['她哭的時候沒有聲音。先生從夜班趕過來，還穿著工作服', 'She makes no sound when she cries. Her husband arrives from the night shift, still in his work clothes', '彼女は声を出さずに泣きました。夫が夜勤から、作業服のまま駆けつけました'], 'trust+.03@t'),
      C('women', ['回到工廠，替沒有抗體的女性員工接種', 'Go back to the factory and vaccinate the women who have no immunity', '工場へ戻り、抗体のない女性従業員に接種する'], ['兩百零六人裡，四十一人沒有抗體。其中三人說她們正想要懷孕', 'Of 206, forty-one are not immune. Three of them say they are hoping for a baby', '二百六人のうち抗体なしは四十一人。三人は、子どもを望んでいるところだと言いました'], 'uptake:14@t data+3 trust+.02@t', { cost: [1, 0] }),
      C('shed', ['說明寶寶可能排出病毒達一年，安排感染管制', 'Explain that the baby may shed virus for up to a year, and arrange precautions', '赤ちゃんが一年ほどウイルスを出し得ると説明し、感染対策を整える'], ['必要的事。四間托嬰中心聽完，說名額滿了', 'It had to be said. Four nurseries hear it, and say that they are full', '必要なことでした。四つの託児所は、それを聞いて「満員です」と答えました'], 'data+2 asc:7@t trust-.01@t'),
    ]),

  E('f2_ra_diphtheria', '0-7', 'respiratory', { pov: 'epi_physician', tags: 'diphtheria lost-knowledge antitoxin', w: 1.2 },
    ['喉嚨裡的那片灰白色', 'The grey-white patch in the throat', 'のどの奥の灰白色'],
    ['二十三歲，背包旅行四個月，喉嚨痛、脖子腫，扁桃腺上有一片灰白色的膜，一碰就流血。急診醫師三十四歲，她把照片傳給我，訊息只有五個字：「這是那個嗎？」\n\n我也只在課本裡看過。值班名單上最後一位親手治過白喉的醫師，八十九歲，住在台南，聽說耳朵不好，但是眼睛很好。',
      'Twenty-three, back from four months of backpacking, with a sore throat, a swollen neck, and a grey-white membrane on the tonsils that bleeds when touched. The emergency doctor is thirty-four. She sends me a photograph with a message of four words. "Is this that one?"\n\nI have only ever seen it in a textbook too. The last doctor we know of who treated diphtheria with their own hands is eighty-nine and lives in Tainan. They say the hearing is poor, but the eyes are excellent.',
      '二十三歳、四か月のバックパック旅行から帰国。のどが痛み、首が腫れ、扁桃に灰白色の膜があり、触れると出血します。救急の医師は三十四歳。写真に添えられた言葉は短いものでした。「これ、あれですか」。\n\n私も教科書でしか見たことがありません。ジフテリアを自分の手で治療した医師で、私たちが知る最後の一人は八十九歳、台南に住んでいます。耳は遠いが目はとてもいい、と聞いています。'],
    [
      C('elder', ['先隔離、先申請抗毒素，再把照片傳給那位老醫師', 'Isolate the patient, request antitoxin, and then send the picture to the old doctor', 'まず隔離し、抗毒素を申請し、それから写真を老医師に送る'], ['三分鐘後，他孫女回傳語音：「阿公說是。他說，不要剝它。」', 'Three minutes later comes a voice message from a grandchild. "Grandpa says yes. He says, don\'t peel it."', '三分後、孫から音声が届きます。「おじいちゃんが、そうだって。はがすなって」'], 'data+4 tx:14@t trust+.01@t', { sets: 'f2_old_eyes' }),
      C('culture', ['採檢培養，等產毒試驗', 'Take cultures and wait for the toxin test', '培養を出し、毒素の試験を待つ'], ['第三天證實。第二天晚上，他的心律已經開始亂了', 'Confirmed on day three. By the second night his heart rhythm was already going wrong', '三日目に確定。二日目の夜には、もう脈が乱れ始めていました'], 'data+3 hcw-.01@t'),
      C('film', ['請那位醫師錄一段影片，教全國的急診', 'Ask the old doctor to record a talk for every emergency department in the country', '老医師に、全国の救急に向けた動画を録ってもらう'], ['十一分鐘。最後他說：「希望你們一輩子都用不到。」', 'Eleven minutes. At the end he says, "I hope you never need this in your lives."', '十一分の動画。最後に彼は言いました。「一生、使わずにすむことを願います」'], 'data+3 hcw+.02@h', { cost: [1, 0] }),
    ]),

  E('f2_ra_powder', '0-7', 'any', { pov: 'investigator', urgent: true, tags: 'anthrax alert drill police', w: 1.1 },
    ['信封裡的白色粉末', 'White powder in an envelope', '封筒の白い粉'],
    ['縣政府收發室，一個沒有寄件人的信封，倒出一點白色粉末。消防化災、警察、我們，三種顏色的衣服站在同一條走廊上。收發的阿姨五十八歲，手上沾到了，她站在那裡，兩隻手舉在胸前，像捧著什麼東西。\n\n大家都在討論動線。已經四十分鐘了，沒有人跟她講過話。',
      'The mail room of a county government: an envelope with no sender, and a little white powder has fallen out of it. Fire service, police and us, three colours of suit in one corridor. The woman who sorts the post is fifty-eight, and some of it is on her hands. She is standing there with both hands raised in front of her chest, as though she were carrying something.\n\nEveryone is discussing routes and zones. It has been forty minutes, and nobody has spoken to her.',
      '県庁の郵便室。差出人のない封筒から、白い粉が少しこぼれました。消防、警察、私たち。三色の防護服が同じ廊下に立っています。仕分け係の女性は五十八歳、手に粉がつきました。両手を胸の前に上げたまま、何かを捧げ持つように立っています。\n\n皆が動線の話をしています。もう四十分。誰も、彼女に話しかけていません。'],
    [
      C('her', ['先走過去：帶她用肥皂和水洗手，告訴她接下來會發生什麼', 'Go to her first: take her to wash with soap and water, and tell her what happens next', 'まず彼女のところへ。石けんと水で手を洗い、この後どうなるかを伝える'], ['六小時後，陰性，是痱子粉。她記得的是那盆水是溫的', 'Six hours later it is negative: talcum powder. What she remembers is that the water was warm', '六時間後、陰性。汗疹の粉でした。彼女が覚えていたのは、水が温かかったことです'], 'trust+.03@t burn+1'),
      C('zone', ['先把三個單位的動線定下來，再處理人', 'Settle the zones between the three services first, and then see to people', '三機関の動線を先に決め、それから人に対応する'], ['演練檢討：動線優良。她後來請調到別的單位', 'The review calls the zoning excellent. She later asks for a transfer', '振り返りの評価は「動線は優良」。彼女はのちに異動を願い出ました'], 'data+3 local+1 trust-.01@t'),
      C('drill', ['結束後，把「誰跟暴露的人說話」寫進演練腳本第一格', 'Afterwards, make "who speaks to the exposed person" the first box in the drill', '終わった後、「曝露した人に誰が話しかけるか」を演習の最初の欄に書く'], ['第二年演練，有人演那位阿姨。他說那四十分鐘很長', 'In the next year\'s drill somebody plays her part. Those forty minutes, he says, are very long', '翌年の演習で、ある職員が彼女の役をしました。四十分はとても長かった、と言いました'], 'data+2 local+2'),
    ]),

  E('f2_ra_port_rats', '0-7', 'vector zoonotic', { pov: 'quarantine_officer', r: 'kaoping', cast: 'kp_hai', tags: 'plague fleas port surveillance routine', w: 1.2 },
    ['碼頭的鼠籠，第兩千多個零', 'Rat traps on the quay, and zero for the two-thousandth time', '埠頭のねずみ籠、二千何回目かのゼロ'],
    ['海哥每個月在碼頭放一百個鼠籠。抓到的老鼠要梳毛，數跳蚤，算一個數字，抽血，送檢鼠疫和漢他病毒。結果每次都一樣：陰性。\n\n今年預算會議，有人圈起這一項，寫著：「三十多年無陽性，效益？」海哥看著那個問號很久。「你要怎麼跟他們解釋，」他說，「沒有就是效益。」',
      'Every month Hai sets a hundred traps on the quay. Each rat caught is combed, its fleas are counted, an index is worked out, and blood goes off to be tested for plague and hantavirus. The plague result is always the same: negative.\n\nAt this year\'s budget meeting somebody has circled the item and written, "No positives in thirty-odd years. Benefit?" Hai looks at the question mark for a long time. "How do you explain it to them?" he says. "That nothing is the benefit."',
      '海哥は毎月、埠頭にねずみ籠を百個置きます。捕れたねずみは毛をとかしてノミを数え、指数を出し、採血してペストとハンタウイルスを調べます。ペストの結果はいつも同じ、陰性です。\n\n今年の予算会議で、誰かがこの項目を丸で囲み、こう書きました。「三十年以上陽性なし。効果は？」。海哥はその疑問符を長いあいだ見ていました。「どう説明すりゃいいかね」と彼は言います。「何もないのが効果だ、って」。'],
    [
      C('chart', ['畫一張圖給他們看：每一個零，旁邊放當年世界上哪裡不是零', 'Draw them a chart: beside every zero, the places in the world that were not zero that year', '図を描いて見せる。すべてのゼロの横に、その年ゼロでなかった世界の場所を'], ['預算留住了。圖被掛在海哥的辦公桌後面', 'The money stays. The chart hangs behind Hai\'s desk', '予算は残りました。図は海哥の机の後ろに掛かっています'], 'data+3 surv.border+1 rel+1'),
      C('cut', ['改成每季一次，錢移去買檢測機', 'Go to once a quarter, and spend the money on a testing machine', '四半期に一度に減らし、浮いた分で検査機を買う'], ['合理的決定。機器很好用。碼頭上，沒有人再認得老鼠走哪條路', 'A reasonable decision, and the machine is a good one. Nobody on the quay knows the rats\' routes any more', '合理的な決定で、機械はよく働きます。埠頭には、ねずみの通り道を知る人がいなくなりました'], 'surv.labnet+1 data-1'),
      C('teach', ['請海哥帶兩個新人，一年，每個月都去', 'Have Hai take two newcomers with him every month for a year', '海哥に新人を二人つけ、一年間、毎月連れて行ってもらう'], ['其中一個暈船，另一個很會梳老鼠', 'One of them gets seasick. The other is very good at combing rats', '一人は船酔いし、もう一人はねずみの毛をとかすのが上手でした'], 'burn-1 data+2 rel+1'),
    ]),

  E('f2_ra_monkey_call', '0-7', 'contact', { pov: 'epi_physician', urgent: true, tags: 'smallpox drill rash triage', w: 1 },
    ['「我知道不可能，但是」', '"I know it can\'t be, but"', '「ありえないのはわかっていますが」'],
    ['離島診所來電，年輕醫師的聲音很小：「學長，我知道不可能，但是。」水泡很深，全部長在同一個階段，手心腳底都有，先發燒三天。她把課本翻到那一頁了，她不敢把那個病的名字講出來。\n\n天花在一九八〇年宣布根除。這通電話，十年裡大概會有三次。她做的每一件事都是對的。',
      'A call from a clinic on an outlying island. The young doctor keeps her voice low. "I know it can\'t be, but." The blisters are deep, all at the same stage, on the palms and soles too, after three days of fever. She has the textbook open at that page, and she does not dare to say the name of the disease.\n\nSmallpox was declared eradicated in 1980. A call like this comes perhaps three times in ten years. Everything she has done is right.',
      '離島の診療所から電話です。若い医師の声は小さい。「先輩、ありえないのはわかっていますが」。水疱は深く、すべて同じ段階で、手のひらと足の裏にもあり、先に三日間の発熱。教科書はそのページが開いてあります。でも、その病気の名を口に出せずにいます。\n\n天然痘は一九八〇年に根絶が宣言されました。こういう電話は、十年に三度ほど。彼女のしたことは、すべて正しいのです。'],
    [
      C('serious', ['「你打對了。」照流程走完，一步都不省', '"You were right to call." Go through the whole procedure and skip nothing', '「電話して正解です」。手順を最後まで、一つも省かずに進める'], ['五小時後：水痘，免疫低下。她說抱歉。我說，下次也要打', 'Five hours later: chickenpox, in a patient with weak immunity. She apologises. I tell her to ring next time too', '五時間後、水痘。免疫の落ちた患者でした。謝る彼女に言いました。次も必ず電話してください'], 'data+3 hcw+.02@h burn+1'),
      C('photo', ['先請她傳照片，判斷之後再決定要不要啟動', 'Ask for photographs first, and decide on them whether to activate', 'まず写真を送ってもらい、見てから発動を決める'], ['照片上是不同階段的疹子。她在電話裡描述時太緊張了', 'In the photographs the rash is at mixed stages. She had been too nervous when she described it', '写真の発疹は、段階がまちまちでした。電話では、緊張しすぎていたのです'], 'data+2'),
      C('laugh', ['笑著告訴她，天花已經沒有了', 'Laugh, and tell her there is no such thing as smallpox any more', '笑って、天然痘はもうないよと伝える'], ['她也笑了。下一次她懷疑一件事的時候，沒有打來', 'She laughs too. The next time she suspects something, she does not ring', '彼女も笑いました。次に何かを疑ったとき、電話はかかってきませんでした'], 'data-3 hcw-.01@h'),
    ]),

  E('f2_ra_c_auris', '0-7', 'contact', { pov: 'investigator', tags: 'candida-auris transfer medevac', w: 1.2 },
    ['醫療專機帶回來的，不只病人', 'The medical flight brought home more than the patient', '医療機が連れ帰ったのは、患者だけではなかった'],
    ['在國外加護病房住了兩個月，醫療專機送回來，家屬在機坪上鞠躬。入院第三天，篩檢報告：耳念珠菌，皮膚帶菌，沒有感染症狀，但對兩類藥有抗藥性。\n\n它可以在床欄上活好幾週，一般的消毒水不一定有用。醫院問：要不要把他移到單人房？那是全院最後一間，本來排給明天化療的孩子。',
      'Two months in an intensive care unit abroad, then home on a medical flight, with the family bowing on the apron. On the third day after admission the screening comes back: Candida auris on the skin. He is not ill from it, but it resists two classes of drug.\n\nIt can live on a bed rail for weeks, and ordinary disinfectant may not touch it. The hospital asks whether to move him to a single room. It is the last one in the building, and it was meant for a child starting chemotherapy tomorrow.',
      '国外の集中治療室に二か月、医療専用機で帰国し、家族は駐機場で頭を下げました。入院三日目、検査の結果が出ます。皮膚からカンジダ・アウリス。感染の症状はありませんが、二系統の薬に耐性です。\n\nベッド柵の上で何週間も生き、普通の消毒薬では効かないことがあります。病院が尋ねます。個室に移すべきか。院内に残る最後の一室で、明日から化学療法を始める子どもの部屋でした。'],
    [
      C('room', ['給他單人房，替孩子協調另一家醫院', 'Give him the room and arrange another hospital for the child', '個室は彼に。子どもには別の病院を手配する'], ['孩子的治療晚了四天。這棟大樓一直沒有第二例', 'The child\'s treatment starts four days late. The building never has a second case', '子どもの治療は四日遅れました。この病棟に二例目は出ていません'], 'asc:14@t data+3 trust-.01@t'),
      C('end', ['把病房盡頭改成專區：專用設備、專人、換對的消毒劑', 'Make the end of the ward its own zone: dedicated equipment and staff, and the right disinfectant', '病棟の端を専用区域にする。専用の機器、専任の人、適した消毒薬'], ['護理師三班輪流，多出十六小時。沒有人抱怨，也沒有人補人', 'It costs the nurses sixteen extra hours over three shifts. Nobody complains, and nobody sends more staff', '三交代で十六時間の負担増。誰も文句を言わず、誰も人を足してくれませんでした'], 'asc:7@t burn+4 supply-2'),
      C('entry', ['建立制度：境外住院返台者，入院當天就篩', 'Set a rule: anyone hospitalised abroad is screened on the day of admission', '制度をつくる。国外で入院していた人は、入院当日に検査する'], ['下半年篩出四位。每一位，床欄都還是乾淨的', 'Four are found in the next six months, and each time the bed rails are still clean', '下半期に四人が見つかりました。どの人も、ベッド柵はまだきれいなままでした'], 'data+4 surv.labnet+1', { cost: [1, 0] }),
    ]),
];
