// Field investigations, second pack, VI: wards, homes and the pride of the people who run them.
import { E, C } from '../dsl.js';

export const FIELD2_CARE = [
  E('f2_ca_scabies', '0-7', 'contact', { pov: 'investigator', tags: 'scabies nursing-home staff families', w: 1.3 },
    ['先癢的人，不是住民', 'The first to itch were not the residents', '最初にかゆくなったのは、入所者ではなかった'],
    ['養護機構，十四位住民疥瘡。護理長一個月前就用過藥，好了，又回來。我問照服員們：「你們自己癢不癢？」沒有人說話。\n\n休息室只剩我和一位年輕的照服員時，她把袖子拉起來，手腕內側一整排。「我不敢講。」她說，「講了要停班。我兒子也癢，他在托嬰中心。」',
      'A care home, fourteen residents with scabies. The head nurse treated everyone a month ago; it went away, and it has come back. I ask the care staff whether they itch themselves. Nobody speaks.\n\nLater there is only one young care worker in the rest room with me. She rolls up a sleeve. There is a row of them along the inside of her wrist. "I didn\'t dare say," she tells me. "They stop your shifts. My son itches too. He\'s at a nursery."',
      '養護施設で、入所者十四人が疥癬。看護師長は一か月前に全員へ薬を使い、治まり、また戻ってきました。介護職員に「皆さんはかゆくありませんか」と聞くと、誰も口を開きません。\n\n休憩室に若い職員と二人だけになったとき、彼女は袖をまくりました。手首の内側に、一列。「言えなかったんです。言うと勤務を外されるから。息子もかゆがっています。託児所に通っているんです」。'],
    [
      C('sameday', ['機構付薪停班一天：住民、員工、他們的家人，同一天一起擦藥', 'One paid day off: residents, staff and their families all treated on the same day', '施設が一日の有給休業を。入所者、職員、その家族が、同じ日に一斉に薬を塗る'], ['一百二十七人，同一個晚上。這次牠沒有回來', 'A hundred and twenty-seven people, on one night. This time it does not come back', '百二十七人が同じ夜に。今度は、戻ってきませんでした'], 'trust+.03@t data+3 asc:14@t', { cost: [1, 0], sets: 'f2_same_night' }),
      C('her', ['先帶她和孩子去看診，替她保密', 'Take her and her son to a doctor first, and keep it to myself', '先に彼女と子どもを受診させ、秘密を守る'], ['她好了。休息室裡其他八個人，還是沒有說話', 'She gets better. The other eight in the rest room still say nothing', '彼女は治りました。休憩室のほかの八人は、まだ黙ったままです'], 'trust+.02@t priv-1 data+1'),
      C('again', ['請機構再把住民治療一次', 'Have the home treat the residents once more', '施設に、入所者をもう一度治療してもらう'], ['治好了。第三次復發在五週後', 'It works. The third relapse is five weeks later', '治りました。三度目の再発は五週間後です'], 'data-1 seed+4@t burn+1'),
    ]),

  E('f2_ca_ltc_flu', '0-7', 'respiratory', { pov: 'investigator', months: [11, 3], urgent: true, tags: 'influenza nursing-home antiviral prophylaxis', w: 1.3 },
    ['晚上十點，八十七人份的藥', 'Ten at night, medicine for eighty-seven', '夜十時、八十七人分の薬'],
    ['長照機構，三天內九位長輩發燒，流感 A 型。如果今晚全機構開始預防性用藥，可以擋掉一大半。藥在四十公里外的倉庫。\n\n要發藥得先有醫師評估、有每個人的腎功能，八十七個人，有些資料是三年前的。機構的特約醫師接起電話，背景是孩子的哭聲。他說：「給我十分鐘，我把小孩哄睡。」',
      'A long-term care home: nine residents with fever in three days, influenza A. If the whole home starts preventive treatment tonight, most of the rest can be spared. The medicine is in a warehouse forty kilometres away.\n\nIt cannot be handed out without a doctor\'s assessment and everyone\'s kidney function. There are eighty-seven people, and some of the results are three years old. The home\'s visiting doctor answers the telephone with a child crying in the background. "Give me ten minutes," he says. "I\'ll get this one to sleep."',
      '介護施設で、三日のうちに九人が発熱、A型インフルエンザです。今夜から施設全体で予防投薬を始めれば、かなりの人を守れます。薬は四十キロ離れた倉庫にあります。\n\n配るには医師の評価と、一人ひとりの腎機能が必要です。八十七人分、中には三年前の数値もあります。嘱託医が電話に出ました。後ろで子どもが泣いています。「十分ください」と彼は言います。「この子を寝かしつけます」。'],
    [
      C('tonight', ['我去載藥，護理長抽血，醫師遠端看報告，天亮前發完', 'I fetch the medicine, the head nurse takes bloods, the doctor reads the results from home, and we finish before dawn', '私が薬を取りに行き、師長が採血し、医師は遠隔で結果を読む。夜明け前に配り終える'], ['凌晨四點四十分，最後一位奶奶問：「今天藥怎麼這麼早？」', 'At twenty to five the last old lady asks why the tablets are so early today', '午前四時四十分、最後のおばあさんが聞きました。「今日の薬は、ずいぶん早いのね」'], 'asc:14@t tx:7@t burn+4 trust+.02@t', { sets: 'f2_before_dawn' }),
      C('floor', ['先給有病例的那一層，其他明天', 'The affected floor tonight, and the others tomorrow', '患者の出た階に今夜、ほかは明日'], ['二十九人先吃了。另外兩層，明天早上又燒了五位', 'Twenty-nine have it tonight. By morning there are five more fevers on the other two floors', '二十九人が先に飲みました。翌朝、ほかの二つの階で五人が発熱していました'], 'asc:7@t burn+2 data+1'),
      C('meeting', ['明天上午開會，資料齊了再發', 'Meet tomorrow morning, and distribute when the data are complete', '明朝に会議を開き、資料がそろってから配る'], ['資料齊了。發燒的變成二十六位', 'The data are complete. There are now twenty-six with fever', '資料はそろいました。発熱は二十六人になっていました'], 'data+3 seed+10@t trust-.02@t'),
    ]),

  E('f2_ca_rcw', '0-7', 'contact respiratory', { pov: 'investigator', tags: 'respiratory-care-ward adenovirus silent', w: 1.2 },
    ['呼吸照護病房，沒有人能說不舒服', 'The respiratory care ward, where nobody can say they feel unwell', '呼吸ケア病棟では、誰も「つらい」と言えない'],
    ['二十四張床，二十四台呼吸器。病人不會說話，不會咳，有的已經八年。這週有六位，抽出來的痰從白色變成黃色。只有一個人發現，是夜班的清潔阿姨，因為抽痰瓶是她倒的。\n\n她跟白班講過，白班說會留意。「我只是倒的人。」她說。她的手機裡，每天拍一張瓶子的照片，已經拍了三個星期。',
      'Twenty-four beds, twenty-four ventilators. The patients cannot speak or cough, and some have been here for eight years. This week, in six of them, the sputum has gone from white to yellow. One person noticed: the night cleaner, because she is the one who empties the bottles.\n\nShe told the day shift, and the day shift said they would keep an eye on it. "I only pour it away," she says. On her phone there is a photograph of the bottles for every day of the last three weeks.',
      '二十四床、二十四台の人工呼吸器。患者は話せず、咳もできず、八年になる人もいます。今週、六人の痰が白から黄色に変わりました。気づいたのは一人だけ。夜勤の清掃員です。吸引瓶を空けるのは彼女の仕事だからです。\n\n日勤には伝え、日勤は気をつけると言いました。「私は捨てるだけの人だから」と彼女は言います。携帯には瓶の写真が一日一枚、もう三週間分ありました。'],
    [
      C('photos', ['把她的照片排成一排，就是一條流行曲線', 'Lay her photographs in a row. They are an epidemic curve', '彼女の写真を一列に並べる。それがそのまま流行曲線になる'], ['第一瓶變黃的，是新換管路的那一床。月會請她坐第一排', 'The first bottle to turn was at the bed where the tubing had just been changed. At the monthly meeting she sits in the front row', '最初に黄色くなったのは、回路を替えたばかりの床でした。月例会で、彼女は最前列に座りました'], 'data+5 hcw+.02@t asc:14@t', { sets: 'f2_bottles' }),
      C('screen', ['二十四床全部採檢', 'Test all twenty-four beds', '二十四床すべてを検査する'], ['腺病毒，十一位。報告裡沒有寫是誰先發現的', 'Adenovirus, in eleven. The report does not say who noticed first', 'アデノウイルス、十一人。最初に誰が気づいたかは、報告書に書かれませんでした'], 'data+4 asc:14@t'),
      C('chart', ['請病房回顧體溫與白血球', 'Have the ward review temperatures and white cell counts', '病棟に体温と白血球の記録を見直してもらう'], ['都在正常範圍。她又拍了四天', 'All in the normal range. She goes on taking photographs for four more days', 'すべて正常範囲。彼女はあと四日、写真を撮り続けました'], 'data-1 seed+4@t'),
    ]),

  E('f2_ca_psych', '0-7', 'enteric contact', { pov: 'investigator', tags: 'norovirus psychiatric-ward hand-hygiene', w: 1.2 },
    ['這裡的牆上，沒有酒精瓶', 'There is no hand gel on these walls', 'この壁には、消毒液がない'],
    ['精神科急性病房，諾羅病毒，十七位。感管師的建議表第一行是「病床旁放置乾洗手」。護理長把表推回來：「這裡不能放。有人會喝。繩子、玻璃、塑膠袋也不行。」\n\n而且諾羅不太怕酒精。真正要的是肥皂、水，和有人陪著洗。她手下今天有三個人上班，一個在約束室，一個在勸人吃飯。',
      'An acute psychiatric ward, norovirus, seventeen ill. The first line of the infection control checklist is "hand gel at every bedside." The head nurse pushes the sheet back to me. "We can\'t have that here. Somebody will drink it. And no string, no glass, no plastic bags."\n\nBesides, norovirus does not much mind alcohol. What is needed is soap, water, and somebody to stand beside you while you wash. She has three people on today. One is in the seclusion room, and one is coaxing somebody to eat.',
      '精神科の急性期病棟で、ノロウイルスが十七人。感染対策の点検表の一行目は「各ベッドの脇に手指消毒液」です。看護師長は表を押し返しました。「ここには置けません。飲む人がいます。ひもも、ガラスも、ビニール袋も駄目です」。\n\nそもそもノロは、アルコールにあまりこたえません。必要なのは石けんと水と、一緒に洗ってくれる人です。今日の勤務は三人。一人は保護室に、一人は食事を促しています。'],
    [
      C('song', ['跟病友會長商量，三餐前一起洗手，他喊口令', 'Settle it with the patients\' representative: everyone washes before meals, and he calls the time', '患者会の会長と相談し、毎食前に全員で手洗い。号令は彼がかける'], ['他以前是士官長。沒有一個人敢不洗到手腕', 'He used to be a sergeant major. Nobody dares to stop short of the wrist', '元は曹長でした。手首まで洗わない人は、一人もいません'], 'trust+.03@t asc:14@t hcw+.01@t', { sets: 'f2_sergeant' }),
      C('staff', ['替她借調兩名人力，兩週', 'Borrow two more staff for her for a fortnight', '二週間、応援を二人回してもらう'], ['她收下了，然後第一次坐下來吃完一個便當', 'She accepts. For the first time in days she sits down and finishes a lunch box', '彼女は受け入れ、久しぶりに座って弁当を食べ終えました'], 'asc:7@t burn-3', { cost: [1, 0] }),
      C('table', ['請她照表改善，下週複查', 'Ask her to work through the checklist, and come back next week', '点検表どおりの改善を求め、来週また確認する'], ['下週，表上每一格都打了勾。有一格是假的，她用紅筆圈起來給我看', 'Next week every box is ticked. One of the ticks is false, and she has ringed it in red for me', '翌週、すべての欄に印がありました。一つは嘘です。彼女が赤で囲んで、見せてくれました'], 'data-2 burn+3'),
    ]),

  E('f2_ca_postnatal', '0-7', 'respiratory', { pov: 'bureau_chief', months: [9, 3], tags: 'rsv postnatal-centre newborn business', w: 1.3 },
    ['嬰兒室的玻璃，擦得很亮', 'The nursery window is polished very bright', '新生児室のガラスは、よく磨かれている'],
    ['產後護理之家，兩個寶寶鼻塞、喝奶變少，呼吸道融合病毒陽性。嬰兒室裡還有二十一個，最小的五天。要停收新客，現在就要。\n\n負責人把退費表攤開，三十四組客人，一組二十幾萬，有人已經從國外飛回來了。她不是壞人，她自己上個月也剛當阿嬤。她問的是：「能不能只停一半？」',
      'A postnatal care centre. Two babies with blocked noses who are feeding less have tested positive for respiratory syncytial virus. There are twenty-one more in the nursery, the youngest five days old. Admissions have to stop, and now.\n\nThe owner spreads out the refund sheet: thirty-four bookings at more than two hundred thousand dollars each, and one family has already flown in from abroad. She is not a bad person; last month she became a grandmother herself. Her question is, "Could we stop half?"',
      '産後ケア施設で、鼻が詰まり飲む量の減った赤ちゃんが二人、RSウイルス陽性になりました。新生児室にはあと二十一人、いちばん小さい子は生後五日です。新規の受け入れを止めなければなりません。今すぐに。\n\n経営者は返金表を広げます。三十四組、一組二十数万元。国外から帰国した家族もいます。悪い人ではありません。先月、自分も祖母になったばかりです。彼女は聞きました。「半分だけ止める、では駄目ですか」。'],
    [
      C('all', ['全停，並由局裡出面跟三十四組客人說明', 'Stop them all, and have the bureau explain to the thirty-four families', '全面停止。三十四組への説明は局が引き受ける'], ['二十九組願意延期。第三個寶寶後來住院，第四個沒有出現', 'Twenty-nine agree to postpone. A third baby is admitted. There is no fourth', '二十九組が延期に応じました。三人目は入院し、四人目は出ませんでした'], 'asc:14@t trust+.02@t econ-.001@t burn+1'),
      C('rooming', ['停收，並讓寶寶都回到媽媽房間，嬰兒室清空', 'Stop admissions, send every baby back to its mother\'s room, and empty the nursery', '受け入れを止め、赤ちゃんは全員母親の部屋へ。新生児室は空にする'], ['有媽媽哭著說很累。也有媽媽說，第一次聽見他睡覺的聲音', 'Some mothers cry that they are exhausted. One says it is the first time she has heard him sleep', '疲れたと泣く母親もいました。寝息を初めて聞いた、と言う母親もいました'], 'asc:14@t trust+.01@t data+1'),
      C('half', ['停收一半，嬰兒室分兩區', 'Stop half, and divide the nursery into two', '半分だけ止め、新生児室を二つに分ける'], ['護理師是同一位。第九天，另一區也有了', 'It is the same nurse on both sides. By day nine the other side has it too', '看護師は同じ人でした。九日目、もう一方でも出ました'], 'seed+6@t trust-.02@t'),
    ]),

  E('f2_ca_daycare_syrup', '0-7', 'respiratory contact', { pov: 'health_nurse', tags: 'adenovirus nursery sick-leave parents', w: 1.2 },
    ['書包側袋裡的退燒藥水', 'The fever syrup in the side pocket', '通園かばんの脇ポケットの解熱剤'],
    ['托嬰中心，腺病毒，十一個孩子。老師說，每天早上量體溫都是三十六度多，到了十點半就開始燒。每天都是十點半。\n\n她拉開一個書包的側袋，給我看一瓶退燒藥水，瓶身還是溫的。「我知道他們七點半餵的。」她說，「可是我也知道，那個媽媽這個月已經請了六天假，她是領時薪的。」',
      'A nursery, adenovirus, eleven children. Every morning, the teacher says, their temperature is thirty-six point something, and at half past ten the fever starts. It is always half past ten.\n\nShe opens the side pocket of a small bag and shows me a bottle of fever syrup, still warm. "I know they are given it at half past seven," she says. "But I also know that this mother has already had six days off this month. She\'s paid by the hour."',
      '託児所で、アデノウイルスが十一人。先生によれば、毎朝の検温はいつも三十六度台、そして十時半になると熱が出ます。毎日、十時半です。\n\n彼女は小さなかばんの脇ポケットを開け、解熱剤の瓶を見せてくれました。まだ温かい。「七時半に飲ませているのは知っています」と彼女は言います。「でも、あのお母さんが今月もう六日休んだことも知っています。時給なんです」。'],
    [
      C('note', ['改接送單：加一格「今天早上有沒有用藥」，不處罰', 'Change the drop-off slip: add "any medicine this morning?" and punish nobody', '登園票を変える。「今朝、薬を飲みましたか」の欄を足し、罰はなし'], ['第一週，九個家長勾了「有」', 'In the first week nine parents tick yes', '最初の週、九人の保護者が「はい」に印をつけました'], 'data+4 trust+.02@t asc:7@t', { sets: 'f2_morning_dose' }),
      C('room', ['協助托嬰中心開一間小小的「生病的房間」，多聘一人', 'Help the nursery open a small sick room with one extra member of staff', '小さな「病児の部屋」と職員一人の増員を支援する'], ['那個媽媽沒有丟掉工作。她後來自己報名當臨托', 'That mother keeps her job. Later she signs up as a relief carer herself', 'あの母親は仕事を失わずにすみました。のちに自分から一時保育の担い手に応募しました'], 'trust+.03@t econ+.001@t', { cost: [1, 0] }),
      C('ban', ['規定退燒後二十四小時才能回來，違者退托', 'Rule that no child returns until twenty-four hours after a fever, or loses the place', '解熱後二十四時間は登園禁止、違反すれば退所とする'], ['規定是對的。藥水換到了便當袋裡', 'The rule is right. The syrup moves to the lunch bag', '規則は正しい。解熱剤は、弁当袋に移りました'], 'asc:7@t trust-.02@t data-2'),
    ]),

  E('f2_ca_ekc', '0-7', 'contact', { pov: 'investigator', months: [5, 10], tags: 'keratoconjunctivitis eye-clinic instrument', w: 1.1 },
    ['紅眼睛的人，都是去看眼睛的', 'Everyone with red eyes had been to have their eyes looked at', '赤い目の人は皆、目を診てもらいに行っていた'],
    ['流行性角結膜炎，四十三人，散在五個里。沒有共同的學校，沒有共同的游泳池。我把問卷翻過來，看他們兩週前去過哪裡：三十六個人都去過同一家眼科，看老花、看乾眼、換眼鏡。\n\n診所很乾淨。醫師是全鎮最受歡迎的那位，八十歲了，每個病人他都親手翻眼皮，因為他覺得機器沒有溫度。',
      'Epidemic keratoconjunctivitis, forty-three people, scattered over five neighbourhoods. No school in common, no swimming pool. I turn the questionnaires over to see where they had been two weeks before. Thirty-six had been to the same eye clinic, for reading glasses, for dry eyes, for new lenses.\n\nThe clinic is spotless. The doctor is the best loved in town. He is eighty, and he turns every patient\'s eyelid with his own fingers, because he feels that machines have no warmth.',
      '流行性角結膜炎が四十三人、五つの里に散らばっています。共通の学校も、プールもありません。質問票を裏返し、二週間前の行き先を見ました。三十六人が同じ眼科へ行っています。老眼、乾き目、眼鏡の作り替えで。\n\n診療所は清潔でした。医師は町でいちばん慕われている人で、八十歳。どの患者のまぶたも自分の指で返します。機械には温もりがない、と思っているからです。'],
    [
      C('watch', ['請他讓我坐在旁邊看一個上午', 'Ask him to let me sit beside him for a morning', '午前中、隣で見せてほしいと頼む'], ['第十一位，他自己停下來，看著自己的手指，說：「是我，對不對？」', 'At the eleventh patient he stops, and looks at his own fingers. "It\'s me, isn\'t it?"', '十一人目で彼は手を止め、自分の指を見て言いました。「私、なんだね」'], 'data+4 trust+.02@t asc:14@t', { sets: 'f2_warm_hands' }),
      C('gloves', ['直接建議：每位病人換手套、眼壓計套拋棄式探頭', 'Recommend it outright: fresh gloves for each patient, disposable tips on the tonometer', '率直に勧める。患者ごとに手袋、眼圧計には使い捨ての先端を'], ['他照做了，隔週開始提早打烊', 'He does it. From the next week he closes early', '彼は従いました。翌週から、早じまいをするようになりました'], 'asc:14@t data+2 supply-1'),
      C('close', ['要求停診兩週', 'Require the clinic to close for two weeks', '二週間の休診を求める'], ['病例停了。老人家停診以後，就沒有再開', 'The cases stop. The old man closed for two weeks, and did not open again', '患者は止まりました。老医師は休診したまま、二度と開けませんでした'], 'asc:14@t trust-.02@t hcw-.01@t'),
    ]),

  E('f2_ca_own_phone', '0-7', 'any', { pov: 'investigator', tags: 'hospital-reporting culture infection-control', w: 1.4 },
    ['感管師用自己的手機打來', 'The infection control nurse rang from her own phone', '感染管理の看護師が、自分の携帯からかけてきた'],
    ['晚上八點，一個陌生的手機號碼。「我是某某醫院的感管。這通電話不算通報。」她停了一下。「我們有一個群聚，九個人。長官說再觀察一週，下週有評鑑。」\n\n她在停車場打的，我聽得見回音。她做了十六年。她說：「我不是要告狀，我只是今天晚上回不了家。」',
      'Eight in the evening, a mobile number I do not know. "I\'m in infection control at a hospital. This call is not a notification." She waits a moment. "We have a cluster. Nine people. They want to observe it for another week. There\'s an accreditation visit next week."\n\nShe is calling from a car park; I can hear the echo. She has done this work for sixteen years. "I\'m not informing on anyone," she says. "It\'s just that I can\'t go home tonight."',
      '夜八時、知らない携帯番号でした。「ある病院の感染管理の者です。この電話は届出ではありません」。少し間がありました。「集団発生があります。九人です。上は、もう一週間様子を見ると。来週、病院の審査があるので」。\n\n駐車場からの電話で、声が響いています。十六年この仕事をしてきたそうです。「告げ口をしたいんじゃありません。ただ、今夜は家に帰れなくて」。'],
    [
      C('routine', ['明天以「例行查核」名義去，剛好走到那一層', 'Go tomorrow on a routine inspection, and happen to reach that floor', '明日「定例の確認」として訪ね、たまたまその階まで行く'], ['院長在電梯口迎接。她站在後排，沒有看我', 'The superintendent meets me at the lift. She stands in the back row and does not look at me', '院長がエレベーター前で出迎えました。彼女は後ろの列に立ち、こちらを見ませんでした'], 'data+3 asc:14@t trust+.01@t', { sets: 'f2_car_park' }),
      C('boss', ['我打給院長：明天中午前自己通報，我當作第一次聽到', 'Ring the superintendent: notify by noon tomorrow, and I will hear it for the first time', '院長に電話する。明日の昼までに自ら届け出れば、初耳として受け取る'], ['十一點五十二分，通報進來了。評鑑過關，她也還在', 'The notification comes in at eight minutes to twelve. The hospital passes its accreditation, and she is still there', '十一時五十二分、届出が入りました。病院は審査に通り、彼女も、まだいます'], 'data+3 asc:7@t local+1 burn+1'),
      C('formal', ['請她依規定正式通報，否則我沒有依據', 'Ask her to notify formally; without that I have no grounds', '規定どおり正式に届け出てほしい、でなければ根拠がない、と伝える'], ['她說好。我等了六天。那個號碼後來是空號', 'She says all right. I wait six days. After that the number is not in service', '彼女は、わかりましたと言いました。六日待ちました。その番号は、使われなくなっていました'], 'data-3 hcw-.02@t seed+5@t'),
    ]),

  E('f2_ca_home_nurse', '0-7', 'contact', { pov: 'health_nurse', tags: 'home-care mrsa bag workload', w: 1.1 },
    ['一天九個家，一個包包', 'Nine homes a day, and one bag', '一日九軒、かばんは一つ'],
    ['居家護理師的包包，早上是滿的，晚上是空的。換尿管、換鼻胃管、換藥，九個家。三位個案的傷口長出同一種抗藥性細菌，他們互不認識，最近的也隔了六公里。\n\n他們之間唯一的路，是我同事小晴的摩托車。她聽完臉就白了，把包包放在桌上，像交出一樣證物。',
      'A home care nurse\'s bag is full in the morning and empty at night. Catheters, feeding tubes, dressings, nine homes. In three patients the same resistant bacterium has grown in the wound. They do not know one another, and the nearest two live six kilometres apart.\n\nThe only road between them is my colleague Hsiao-Ching\'s scooter. When she hears it she goes white, and puts her bag on the table as though she were handing in evidence.',
      '訪問看護師のかばんは、朝は満杯で夜は空になります。導尿管、経鼻胃管、傷の処置で九軒。三人の患者の傷から、同じ耐性菌が出ました。互いに面識はなく、いちばん近い二人でも六キロ離れています。\n\n三人をつなぐ道は一つだけ。同僚の小晴さんのスクーターです。話を聞いて彼女は青ざめ、かばんを机に置きました。証拠品を差し出すように。'],
    [
      C('ride', ['跟她跑一天，看哪一步來不及', 'Ride with her for a day and see which step there is no time for', '一日ついて回り、どの手順に時間が足りないかを見る'], ['第六家沒有自來水。她用自己的水壺洗手', 'The sixth home has no running water. She washes her hands with her own drinking bottle', '六軒目には水道がありませんでした。彼女は、自分の水筒で手を洗っていました'], 'data+3 trust+.02@t burn-1', { sets: 'f2_sixth_home' }),
      C('order', ['重排路線：帶菌的三家放在最後', 'Reorder the round so that the three with the organism come last', '順路を組み直し、菌のある三軒を最後にする'], ['簡單有效。三家的家屬問，為什麼你們都天黑才來', 'Simple, and it works. The three families ask why we only ever come after dark', '簡単で、効きました。三軒の家族は「なぜいつも暗くなってから来るの」と聞きました'], 'asc:14@t data+1 trust-.01@t'),
      C('quota', ['替她們爭取：一天最多六家', 'Fight for a limit of six homes a day', '一日六軒までという上限を求める'], ['通過了。候補名單多了四十一戶', 'It passes. Forty-one households go on the waiting list', '認められました。待機の名簿に、四十一世帯が加わりました'], 'hcw+.03@t burn-3 trust-.01@t', { cost: [1, 1] }),
    ]),
];
