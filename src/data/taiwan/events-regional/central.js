// Central Region (Taichung, Changhua, Nantou): the pilgrimage road, the egg county, the workshops and the mountains.
// Recurring staff: Brother Kun (senior investigator), Dr Lin (medical officer), Vet Tsai (county animal health). See cast.js.
import { E, C } from '../dsl.js';

export const REGIONAL_CENTRAL = [
  E('r_ce_mazu_nine', '0-6', 'any', { pov: 'investigator', r: 'central', c: 'TXG CHA', fest: 'mazu', cast: 'ce_kun', tags: 'mazu pilgrimage', w: 2.2 },
    ['九天八夜，第三夜', 'Nine days and eight nights: the third night', '九日八夜、三日目の夜'],
    ['鑾轎過大肚溪已經是半夜兩點。坤哥走在香客中間，沒有穿背心，他說穿了背心，人家只會跟你講好聽話。路旁人家把客廳打開給陌生人睡，一張地鋪三個人，一鍋鹹粥兩百碗，碗是同一桶水洗的。他用腳指了指棉被下的一雙腳：「水泡破了，在發燒。他不會講的，他許了願，要走到底。」',
      'It is two in the morning when the palanquin crosses the Dadu River. Brother Kun walks among the pilgrims without his official vest. In a vest, he says, people only tell you what you want to hear. Households along the road have opened their living rooms to strangers: three to a mat, two hundred bowls from one pot of salty porridge, washed in one bucket. With his toe he points to a pair of feet under a quilt. "Burst blisters, and running a fever. He won\'t say so. He\'s made a vow to walk to the end."',
      '神輿が大肚渓を渡ったのは午前二時でした。坤さんは参拝者の中を、制服のベストなしで歩いています。着ていたら耳触りのよい話しか聞けない、と言います。沿道の家は居間を見知らぬ人に開放し、一枚の敷物に三人、一鍋の粥で二百杯、碗は同じ桶の水で洗います。坤さんは布団から出た足をつま先で指しました。「まめが破れて、熱がある。でも本人は言わないよ。最後まで歩くと願をかけたんだ」。'],
    [
      C('foot', ['蹲下來幫他換藥，順便量體溫，請廟方讓他坐一段車', 'Dress his feet, take his temperature, and ask the temple to let him ride for a while', 'しゃがんで足の手当てをし、ついでに検温する。廟に頼んで、しばらく車に乗せてもらう'], ['坤哥說：媽祖有交代，坐車也算', '"Mazu says riding counts too," says Brother Kun', '坤さんが言います。「媽祖様のお告げだ。車でも数に入る」'], 'trust+.03@t data+3 asc:7@t burn+1', { sets: 'ce_kun_road' }),
      C('stations', ['沿途每二十公里設一個腳傷兼發燒站', 'Put a foot-care and fever station every twenty kilometres', '二十キロごとに、足の手当てと発熱の相談所を置く'], ['人是為了水泡來的，體溫是順便量的', 'They come for the blisters; the temperature is a bonus', '皆まめのために来ます。検温は、そのついでです'], 'data+5 trust+.04@r local+3', { cost: [3, 0] }),
      C('broadcast', ['請陣頭廣播：發燒者請離隊', 'Have the loudspeakers ask anyone with fever to leave the procession', '拡声器で、発熱者は列を離れるよう呼びかける'], ['沒有一個人離隊', 'Not one person leaves', '列を離れた人は、一人もいませんでした'], 'alert+.02@t p(.45){seed+24@r}{data+1}'),
    ]),

  E('r_ce_porridge', '0-6', 'enteric any', { pov: 'epi_physician', r: 'central', c: 'CHA', months: [3, 5], cast: 'ce_lin', tags: 'pilgrimage food', w: 1.3 },
    ['香路上的一百桌', 'A hundred tables on the pilgrim road', '巡礼路の百卓'],
    ['彰化的庄頭請香客吃飯，一百張桌子排在路中間，沒有人收錢。隔天中午，沿路四個鄉鎮的診所都有人吐。林醫師攤開地圖算潛伏期，六小時，太短了，不像病毒。煮飯的阿姨們站成一排，圍裙還沒解，領頭的那位說：「醫師，是不是我們害的？你老實講，我們明年還要煮。」',
      'A village in Changhua feeds the pilgrims: a hundred tables down the middle of the road and no one takes a cent. By noon the next day there are people vomiting in clinics in four townships along the route. Dr Lin spreads out a map and works out the incubation: six hours, too short for a virus. The women who cooked stand in a row with their aprons on. The one in front says: "Doctor, was it us? Be honest. We mean to cook again next year."',
      '彰化の村が参拝者に食事をふるまいます。道の真ん中に百の食卓、お金を取る人はいません。翌日の昼、沿道の四つの郷鎮の診療所に、吐いている人が来ました。林医師は地図を広げて潜伏期間を計算します。六時間。ウイルスにしては短すぎます。料理をした女性たちが、エプロンのまま一列に並んでいました。先頭の人が言います。「先生、私たちのせい？　正直に言って。来年もまた作るんだから」。'],
    [
      C('honest', ['照實說：是放太久的滷蛋，不是妳們的心意', 'Tell the truth: it was braised eggs left out too long, not your kindness', '正直に言う。原因は長く置きすぎた煮卵で、皆さんの気持ちではない、と'], ['她們拿出筆記本，問我幾度、幾小時', 'They take out a notebook and ask me what temperature, how many hours', '彼女たちは手帳を出し、何度で何時間かと聞きました'], 'data+4 trust+.04@t', { sets: 'ce_lin_honest' }),
      C('kits', ['送保溫櫃和溫度計，結盟成「香路廚房」', 'Give them warmers and thermometers, and make them the Pilgrim Road Kitchens', '保温庫と温度計を贈り、「巡礼路の台所」として連携する'], ['明年的菜單上，滷蛋旁邊畫了一支溫度計', 'Next year\'s menu has a thermometer drawn beside the eggs', '翌年の献立には、煮卵の横に温度計の絵がありました'], 'local+4 trust+.03@t data+2', { cost: [1, 0], sets: 'ce_lin_honest' }),
      C('ban', ['建議明年起禁止沿路供餐', 'Recommend banning roadside meals from next year', '来年から沿道の食事を禁止するよう提言する'], ['路還是那麼長，只是沒有人開門了', 'The road is as long as ever, but no doors are open', '道の長さは同じで、開いている戸だけがなくなります'], 'trust-.04@r local-4 data+1', { sets: 'ce_lin_doubt' }),
    ]),

  E('r_ce_egg_county', '0-5', 'zoonotic respiratory', { pov: 'epi_physician', r: 'central', c: 'CHA', months: [11, 3], cast: 'ce_tsai ce_lin', tags: 'poultry avian-influenza', w: 1.8 },
    ['每天一千萬顆蛋', 'Millions of eggs a day', '毎日、数えきれない卵'],
    ['彰化是全國的雞蛋倉庫。凌晨四點，蔡獸醫的藍色小貨車停在芳苑的蛋雞場門口，他先看飲水量，再看雞。「昨天少喝三成，」他說，「雞不會請假，雞只會不喝水。」場主的太太正在撿蛋，沒有戴口罩，眼睛有點紅。她說是風大。海邊的風是真的很大。',
      'Changhua is the country\'s egg basket. At four in the morning Vet Tsai\'s blue pick-up stops outside a layer farm in Fangyuan. He looks at the water meter before he looks at the hens. "They drank a third less yesterday," he says. "Hens don\'t call in sick. They stop drinking." The farmer\'s wife is collecting eggs without a mask, and her eyes are a little red. It\'s the wind, she says. By the sea the wind really is strong.',
      '彰化は全国の卵の倉庫です。午前四時、蔡獣医の青い小型トラックが芳苑の採卵鶏農場に止まりました。彼は鶏より先に、水の使用量を見ます。「昨日は三割少ない。鶏は病欠の連絡をしない。水を飲まなくなるだけだ」。農場の奥さんは、マスクをせずに卵を集めています。目が少し赤い。風のせいだと言います。海辺の風は、本当に強いのです。'],
    [
      C('eyes', ['先替她採檢，再談雞', 'Swab her first, then talk about the hens', '鶏の話の前に、まず奥さんの検体を採る'], ['蔡獸醫把自己的護目鏡借給她', 'Vet Tsai lends her his own goggles', '蔡獣医は、自分のゴーグルを彼女に貸しました'], 'data+5 tx:14@t trust+.02@t', { sets: 'ce_tsai_pair' }),
      C('meter', ['和蔡獸醫合作，用飲水量做全縣預警', 'Work with Vet Tsai to turn water meters into a county-wide alarm', '蔡獣医と協力し、水の使用量を県全体の早期警報にする'], ['兩百座雞場，兩百支水表，一張表', 'Two hundred farms, two hundred meters, one spreadsheet', '農場が二百、水道の計器が二百、表は一枚です'], 'surv.ebs+1 data+4 local+2', { cost: [2, 0], sets: 'ce_tsai_pair' }),
      C('wait', ['雞的事交給動防所，人的部分等有症狀再說', 'Leave the hens to animal health and wait for human symptoms', '鶏は動物防疫所に任せ、人は症状が出てからにする'], ['她的眼睛，隔天更紅了', 'Her eyes are redder the next day', '翌日、彼女の目はもっと赤くなっていました'], 'p(.4){seed+6@t data-3}{burn-1}', { sets: 'ce_tsai_alone' }),
    ]),

  E('r_ce_egg_price', '1-5', 'zoonotic', { pov: 'centre_director', r: 'central', c: 'CHA', cast: 'ce_tsai', tags: 'poultry cull compensation', w: 1.3 },
    ['三公里內，十九座雞舍', 'Nineteen poultry houses within three kilometres', '半径三キロ、十九の鶏舎'],
    ['一座蛋雞場確診，方圓三公里內還有十九座。鄉長、養雞協會和蔡獸醫坐在同一張桌子，中間放著一盤沒有人動的茶葉蛋。協會理事長說：「我們通報，補償六成，還要空三個月。隔壁沒通報的，賣到好價錢。主任，你說誰是傻瓜？」蔡獸醫看著那盤蛋，沒有替任何一邊說話。',
      'One layer farm is confirmed, and nineteen more stand within three kilometres. The township head, the poultry association and Vet Tsai sit at one table around a plate of tea eggs that nobody touches. The association chair says: "We report it, get sixty per cent and stand empty for three months. The man who doesn\'t report gets a good price. So tell me, Director, who\'s the fool?" Vet Tsai looks at the eggs and speaks for neither side.',
      '採卵鶏農場が一つ確定し、半径三キロにはあと十九か所あります。郷長、養鶏協会、蔡獣医が一つの机を囲み、真ん中の茶葉蛋には誰も手をつけません。協会の理事長が言います。「届け出れば補償は六割、三か月は空舎。届け出ない隣は高値で売る。主任、ばかを見るのはどっちだ」。蔡獣医は卵を見つめ、どちらの肩も持ちませんでした。'],
    [
      C('early', ['設「早報加成」：二十四小時內通報，補償提高', 'An early-report bonus: higher compensation within twenty-four hours', '「早期届出の加算」を設け、二十四時間以内なら補償を増やす'], ['當天晚上，電話響了兩次', 'The phone rings twice that night', 'その晩、電話が二回鳴りました'], 'data+5 local+3 trust+.02@t', { cost: [6, 1] }),
      C('test', ['十九座全面採檢，兩天內完成', 'Test all nineteen within two days', '十九か所すべてを二日以内に検査する'], ['蔡獸醫說好，然後去買了一箱提神飲料', 'Vet Tsai says yes, then goes and buys a crate of energy drinks', '蔡獣医は「わかった」と言い、栄養ドリンクを一箱買いに行きました'], 'data+4 burn+4 asc:7@t'),
      C('fine', ['加重未通報罰則，張貼公告', 'Post notices of heavier fines for not reporting', '未届出の罰則を重くし、掲示する'], ['公告貼得到的地方，都有人看；雞舍後面沒有', 'People read the notices, but there are none behind the sheds', '掲示は読まれます。鶏舎の裏には、貼られていません'], 'data-3 local-3 p(.4){seed+4@t}'),
    ]),

  E('r_ce_lukang', '0-6', 'any', { pov: 'investigator', r: 'central', c: 'CHA', cast: 'ce_kun', tags: 'temple ritual', w: 1.2 },
    ['送肉粽', 'Sending off the "rice dumpling"', '「肉粽を送る」夜'],
    ['鹿港入夜，紅紙貼滿電線桿：今晚某路段請迴避。這是沿海的送煞儀式，替不幸離世的人和活著的人收尾，外人不問、不拍、不直呼其名。我要找的接觸者，正好是今晚的法師。坤哥拉住我：「你現在過去，他不能跟你講話，你也不該看。」通報時限還剩四個小時。',
      'Night falls in Lukang and red notices cover the lamp-posts: please avoid the following streets. It is a coastal rite that sees off the ill fortune left by a tragic death, for the dead and for those who remain. Outsiders do not ask, do not film and do not call it by its real name. The contact I need is tonight\'s ritual master. Brother Kun holds my arm. "Go now and he can\'t speak to you, and you shouldn\'t be watching." I have four hours left on the clock.',
      '鹿港の日が暮れ、電柱に赤い紙が並びました。「今夜、次の道は通行をお控えください」。不幸な亡くなり方をした人と残された人のために、災いを送り出す沿岸の儀式です。よそ者は尋ねず、撮らず、本当の名で呼びません。私が探す接触者は、今夜の法師でした。坤さんに腕をつかまれます。「今行っても、彼は口をきけない。君も見るものじゃない」。報告の期限まで、あと四時間です。'],
    [
      C('wait', ['在廟埕外等到儀式結束，凌晨一點再訪談', 'Wait outside until it is over and interview him at one', '儀式が終わるまで外で待ち、午前一時に話を聞く'], ['他換下法袍，自己先開口', 'He takes off his robes and speaks first', '彼は法衣を脱ぎ、自分から話し始めました'], 'data+4 trust+.04@t burn+2', { sets: 'ce_kun_road' }),
      C('elder', ['請坤哥找廟裡的老委員，先問同行有誰', 'Have Brother Kun ask an old committee member who else is in the party', '坤さんから廟の古い委員に、同行者の名を先に聞いてもらう'], ['六個名字，寫在香菸盒背面', 'Six names on the back of a cigarette packet', 'たばこの箱の裏に、六人の名前'], 'asc:10@t data+2'),
      C('go', ['時限到了，直接過去', 'The clock is running; go now', '期限がある。今すぐ行く'], ['所有人都轉過身，背對著我', 'Everyone turns their back on me', '全員が、私に背を向けました'], 'data-2 trust-.05@t local-3'),
    ]),

  E('r_ce_fengjia', '1-5', 'respiratory enteric', { pov: 'investigator', r: 'central', c: 'TXG', tags: 'night-market workshops', w: 1.2 },
    ['逢甲，後巷的水管', 'Behind Fengjia Night Market', '逢甲夜市、裏道の水道管'],
    ['逢甲夜市前面是燈，後面是水管。十九個攤位共用一個水龍頭，輪流洗器具，排班表貼在牆上，比我們的還整齊。發病的六個人吃的東西都不一樣，唯一的共同點是都在晚上八點到九點之間來。排班表上，八點到九點那一格寫著：停水，用桶子。',
      'In front of Fengjia Night Market there are lights; behind it there are pipes. Nineteen stalls share one tap and take turns washing their utensils. The rota on the wall is tidier than ours. The six who fell ill all ate different things. They have one thing in common: they all came between eight and nine. In the box for eight to nine someone has written: water off, use the bucket.',
      '逢甲夜市の表は灯り、裏は水道管です。十九の屋台が一つの蛇口を共用し、順番に器具を洗います。壁の当番表は、うちのものより整っていました。発症した六人が食べたものは全員違います。共通点は一つ、八時から九時の間に来たこと。当番表の八時から九時の欄には、こう書いてありました。「断水。バケツを使うこと」。'],
    [
      C('taps', ['補助增設四個水龍頭，今晚先送水車', 'Fund four more taps and send a water truck tonight', '蛇口を四つ増やす補助を出し、今夜は給水車を送る'], ['排班表隔天就被撕掉了，沒有人需要它', 'By morning the rota is gone; no one needs it', '翌日、当番表は外されました。もう要らないからです'], 'trust+.03@t data+3 econ+.002@t', { cost: [1, 0] }),
      C('rota', ['停水時段全部停賣熟食', 'No cooked food on sale while the water is off', '断水の時間帯は、調理品の販売をすべて止める'], ['八點到九點，是一天生意最好的時候', 'Eight to nine is the best hour of the night', '八時から九時は、一日で最も売れる時間です'], 'data+2 econ-.003@t trust-.01@t'),
      C('six', ['只查六人各自吃的那一攤', 'Inspect only the six stalls where they ate', '六人が食べた屋台だけを調べる'], ['六攤都合格，隔天又來了五個人', 'All six pass. Next day there are five more cases', '六軒とも合格。翌日、患者が五人増えました'], 'seed+12@t data-2'),
    ]),

  E('r_ce_machine_shop', '1-5', 'respiratory contact', { pov: 'investigator', r: 'central', c: 'TXG CHA', tags: 'machine-tools smallfirms', w: 1.2 },
    ['神岡，鐵皮屋裡的供應鏈', 'Shengang: a supply chain under tin roofs', '神岡、トタン屋根の下のサプライチェーン'],
    ['大肚山下六十公里的精密機械聚落，一千多家大廠、上萬家小廠。我要找的「公司」是一間鐵皮屋：老闆、老闆娘、兩個兒子、一位印尼師傅，四台車床。老闆發燒還在磨零件，「這顆明天不交，後面七家全部停」。他打電話給那七家，不是請假，是問誰家的機台今晚有空。',
      'The precision machinery belt runs sixty kilometres along the foot of Dadu Mountain: over a thousand sizeable firms and some ten thousand small ones. The "company" I am looking for is a tin shed with four lathes, the owner, his wife, two sons and an Indonesian machinist. He has a fever and is still grinding. "If this part isn\'t delivered tomorrow, seven shops down the line stop." He rings all seven, not to call in sick but to ask whose machine is free tonight.',
      '大肚山のふもと、六十キロに及ぶ精密機械の集積地。大きな会社が千社以上、小さな工場は一万を数えます。探していた「会社」は、トタン屋根の小屋でした。社長、奥さん、息子二人、インドネシア人の職人が一人、旋盤が四台。社長は熱があるのに部品を磨いています。「明日これを納めないと、後ろの七軒が全部止まる」。その七軒に電話をかけました。休むためではなく、今夜どこの機械が空いているかを聞くためです。'],
    [
      C('relay', ['讓別家代工，零件消毒交接，他全家隔離', 'Let another shop finish the job, disinfect the hand-over and isolate the family', '別の工場に代わってもらい、部品は消毒して引き渡し、一家は隔離する'], ['三家搶著接，沒有人提價錢', 'Three shops offer, and no one mentions money', '三軒が名乗り出て、誰も値段の話をしませんでした'], 'asc:10@t trust+.04@t econ-.001@t local+1'),
      C('board', ['和公會做一張「互助代工」名單，全區適用', 'Draw up a mutual-aid list with the trade association for the whole belt', '組合と「助け合いの代替生産」名簿を作り、地域全体で使う'], ['疫情過後，他們一直用到現在', 'They go on using it long after the epidemic', '流行が終わった後も、彼らは使い続けています'], 'econ+.004@r asc:14@r local+2', { cost: [1, 0] }),
      C('close', ['開隔離書，貼封條', 'Issue the order and seal the door', '隔離通知を出し、封をする'], ['後面七家，真的停了', 'The seven shops down the line really do stop', '後ろの七軒は、本当に止まりました'], 'asc:7@t econ-.004@t trust-.02@t'),
    ]),

  E('r_ce_port_wind', '0-5', 'any', { pov: 'quarantine_officer', r: 'central', c: 'TXG', tags: 'port airport wind', w: 1.1 },
    ['台中港，風速十七', 'Taichung Port, wind seventeen metres a second', '台中港、風速十七メートル'],
    ['冬天的台中港，風把檢疫旗吹得筆直。引水船出不去，散裝船在外海漂了兩天，船上二十二人，回報「有兩名船員發冷發熱，隔天好，再隔天又來」。我們這組三個人，一個在清泉崗接晚到的包機，一個確診在家。船長的聲音斷斷續續：「上一個港口？西非。奎寧？」後面我聽不見了。',
      'In winter the wind at Taichung Port holds the quarantine flag out straight. The pilot boat cannot leave and a bulk carrier has been drifting offshore for two days. Twenty-two on board. Two sailors, they report, "have chills and fever, are better the next day, and the day after it returns." There are three in my team: one is meeting a late charter at Ching Chuan Kang, one is at home sick. The captain\'s voice breaks up. "Last port? West Africa. Quinine?" I lose the rest.',
      '冬の台中港では、風が検疫旗を真横に張ります。水先船が出られず、ばら積み船が沖で二日間漂っています。乗組員は二十二人、「二人に悪寒と発熱、翌日は良くなり、その次の日にまた出る」との報告です。私の班は三人。一人は清泉崗空港で遅れたチャーター便を迎え、一人は感染して自宅です。船長の声が途切れます。「前の港？　西アフリカ。キニーネは？」。その先は聞こえませんでした。'],
    [
      C('radio', ['判斷可能是瘧疾，請醫師以無線電指導，備妥藥品', 'Suspect malaria, put a doctor on the radio and have the drugs ready', 'マラリアを疑い、医師に無線で指導してもらい、薬を用意する'], ['隔天發燒，這種節奏書上有寫', 'Fever every other day: that rhythm is in the textbook', '一日おきの発熱。その周期は教科書に載っています'], 'data+4 tx:7@t burn+1'),
      C('heli', ['請空勤總隊吊掛後送', 'Ask the air rescue service to winch the two off', '航空救難隊に吊り上げ搬送を頼む'], ['駕駛說十七公尺還可以，二十就不行', 'The pilot says seventeen is all right; twenty is not', '操縦士は、十七なら飛べる、二十は無理だと言いました'], 'p(.75){trust+.02@t}{hcw-.04@t burn+3} data+1', { cost: [2, 0] }),
      C('queue', ['依規定等風小靠泊再檢疫', 'Follow the rules: wait for calmer wind, then inspect at the berth', '規定どおり、風が収まり接岸してから検疫する'], ['氣象預報說，後天', 'The forecast says the day after tomorrow', '予報では、あさってです'], 'p(.4){trust-.02@t cred-.01}{data+1}'),
    ]),

  E('r_ce_landslide', '0-7', 'any', { pov: 'epi_physician', r: 'central', c: 'NAN', months: [6, 10], cast: 'ce_lin', tags: 'indigenous landslide mountain', w: 1.6 },
    ['仁愛鄉，路斷之後', 'Ren\'ai, after the road went', '仁愛郷、道が切れた後'],
    ['台十四甲線在凌晨斷了兩處。力行產業道路進去的三個部落，三百多人，賽德克族與泰雅族，水源池被土石灌滿，開始有孩子拉肚子，帶血。林醫師在直升機起降場打開行李，只能帶十五公斤。村長的無線電很清楚：「我們有米，有火，有老人家會看天氣。缺的是藥，跟可以喝的水。」',
      'The mountain road broke in two places before dawn. Along the Lixing track three communities, Seediq and Atayal, more than three hundred people, have lost their spring to the mud, and children are passing bloody stools. On the helipad Dr Lin unpacks and repacks: fifteen kilos is the limit. The village head comes through clearly on the radio. "We have rice, we have fire, and we have elders who can read the weather. What we need is medicine, and water we can drink."',
      '夜明け前、台十四甲線が二か所で崩れました。力行産業道路の奥にはセデック族とタイヤル族の三つの部落、三百人余り。水源は土砂に埋まり、子どもたちに血の混じった下痢が出始めました。ヘリポートで林医師が荷物を詰め直します。持てるのは十五キロまで。村長の無線ははっきりしていました。「米はある。火もある。空を読む年寄りもいる。足りないのは薬と、飲める水だ」。'],
    [
      C('water', ['帶濾水器、口服電解質和採檢管', 'Pack water filters, rehydration salts and swabs', '浄水器、経口補水塩、検体採取管を持っていく'], ['十四點八公斤，剛好', 'Fourteen point eight kilos', '十四・八キロ。ぎりぎりです'], 'data+4 trust+.05@t tx:14@t burn+2'),
      C('drug', ['全帶抗生素，先治再說', 'Take only antibiotics and treat first', '抗菌薬だけを持ち、まず治療する'], ['藥夠了，水還是那個水', 'There is enough medicine. The water is the same water', '薬は足りました。水は、元のままです'], 'tx:14@t p(.4){seed+14@t}{trust+.02@t}'),
      C('village', ['照部落的安排：耆老指老水源，青年扛管線', 'Follow the village plan: elders locate the old spring, the young carry pipe', '部落の計画に従う。長老が昔の水源を示し、若者が管を運ぶ'], ['那個水源，地圖上沒有', 'That spring is on no map', 'その水源は、地図にありません'], 'trust+.06@t local+3 data+2', { sets: 'tribal_autonomy' }),
    ]),

  E('r_ce_921_wall', '0-7', 'any', { pov: 'centre_director', r: 'central', c: 'NAN TXG', months: [9, 9], tags: 'earthquake memory drill', w: 1.3 },
    ['九二一，一點四十七分', '21 September, 1:47 a.m.', '九月二十一日、一時四十七分'],
    ['每年九月二十一日，全國手機一起響，那是演習。在南投，沒有人把它當演習。中寮的一位里長帶我看社區中心牆上的表：誰家有發電機、誰會包紮、哪位長輩要兩個人抬。一九九九年寫的，年年更新。「主任，」他說，「你們的防疫計畫有四百頁。我們這張一頁。你要不要抄？」',
      'Every 21 September every phone in the country goes off together. It is a drill. In Nantou no one treats it as one. A ward head in Zhongliao shows me the chart on the community centre wall: who has a generator, who can dress a wound, which elders need two people to carry them. It was written in 1999 and is updated every year. "Your epidemic plan is four hundred pages, Director," he says. "Ours is one. Would you like to copy it?"',
      '毎年九月二十一日、全国の携帯が一斉に鳴ります。訓練です。南投では、誰もそれを訓練だとは思っていません。中寮の里長が、集会所の壁の表を見せてくれました。発電機のある家、手当てのできる人、二人がかりで運ぶお年寄り。一九九九年に書かれ、毎年更新されています。「主任、そちらの防疫計画は四百ページ。うちのは一枚。写していくかい」。'],
    [
      C('copy', ['抄。以里為單位，把防疫欄位加進那張表', 'Copy it, and add epidemic columns to the ward chart', '写す。里ごとの表に、防疫の欄を加える'], ['新的欄位：誰一個人住，誰有誰的鑰匙', 'The new columns: who lives alone, and who holds whose key', '新しい欄は「一人暮らしの人」と「誰が誰の鍵を持つか」です'], 'asc:30@r local+6 trust+.04@r', { cost: [1, 0], sets: 'ce_one_page' }),
      C('drill', ['把今年的地震演習改成複合災害演練', 'Turn this year\'s earthquake drill into one with an outbreak as well', '今年の地震訓練を、感染症を加えた複合災害訓練にする'], ['一點四十七分，帳篷裡多了一條隔離線', 'At 1:47 there is an isolation line in the tents', '一時四十七分、テントの中に隔離の線が加わりました'], 'data+2 local+3 burn+1 hcw+.02@r'),
      C('thanks', ['道謝，請他送一份電子檔備查', 'Thank him and ask for a copy for the files', '礼を言い、記録用に電子ファイルを送ってもらう'], ['檔名叫「一頁.pdf」，存進第四百零一頁', 'It becomes page four hundred and one', 'それは四百一ページ目になりました'], 'data+1 burn-1'),
    ]),

  E('r_ce_hehuan', '0-6', 'respiratory', { pov: 'investigator', r: 'central', c: 'NAN', months: [12, 2], tags: 'snow tourism', w: 1 },
    ['合歡山，為了一場雪', 'Hehuanshan, for the sake of snow', '合歓山、一場の雪のために'],
    ['氣象署說可能下雪，一個晚上，兩萬輛車往海拔三千公尺開。埔里到清境的便利商店，關東煮賣到剩湯；凌晨的管制站前，陌生人擠在同一台發電機旁邊取暖。埔里那家醫院的急診，一邊收高山症，一邊收上週在同樣的地方取暖、現在發燒的人。護理長說：「雪只下了十一分鐘。」',
      'The forecast says it may snow, and overnight twenty thousand cars head for three thousand metres. Between Puli and Cingjing the convenience stores have sold everything but the broth. At the checkpoint before dawn, strangers huddle round one generator to keep warm. In the emergency room in Puli there is altitude sickness on one side, and on the other people with fever who huddled in the same place last week. The head nurse says: "It snowed for eleven minutes."',
      '気象署が雪の可能性を伝えると、一晩で二万台の車が標高三千メートルへ向かいました。埔里から清境までのコンビニのおでんは汁だけになり、夜明け前の検問所では、見知らぬ人同士が一台の発電機を囲んで暖を取っています。埔里の病院の救急には、高山病の人と、先週同じ場所で暖を取って今熱を出している人が並びました。看護師長が言います。「雪が降ったのは、十一分間でした」。'],
    [
      C('ticket', ['改為預約上山，每小時限車', 'Bookings only, with a limit on cars per hour', '予約制にし、一時間あたりの台数を制限する'], ['抽中的人在車裡，看雪看得很安靜', 'Those who win a slot watch the snow quietly from their cars', '当選した人は、車の中で静かに雪を見ました'], 'npi:gatherings:1:21@t econ-.002@t local+2'),
      C('heat', ['在停等點多設暖爐與通風帳篷', 'More heaters and airy tents along the queue', '待機場所に暖房と風通しのよいテントを増やす'], ['有人為了熱薑茶又多排了一次', 'Some queue twice for the ginger tea', '生姜湯のために、もう一度並ぶ人もいました'], 'trust+.02@t hcw+.01@t', { cost: [1, 0] }),
      C('puli', ['支援埔里急診，山上不管', 'Reinforce the hospital in Puli and leave the mountain alone', '埔里の救急を支援し、山には手をつけない'], ['下週還有一道冷氣團', 'Another cold front is due next week', '来週も寒波が来ます'], 'surge:14@t p(.4){seed+12@r}'),
    ]),

  E('r_ce_sunmoon_boat', '1-6', 'respiratory enteric', { pov: 'investigator', r: 'central', c: 'NAN', tags: 'tourism thao indigenous', w: 1 },
    ['日月潭，邵族的櫻花季', 'Sun Moon Lake, the Thao and the cherry trees', '日月潭、サオ族と桜の季節'],
    ['遊艇碼頭的擴音器一直在喊下一班。邵族只有八百多人，伊達邵的老街每天進出的遊客是他們的十倍。祭典要在部落裡過，先生媽，也就是祭司，都超過七十歲。族裡的年輕人把一張紙推到我面前，上面是他們自己訂的規則，第一條：祭典期間，巷口那條線後面，請不要拿著相機進來。',
      'The loudspeaker on the pier keeps calling the next boat. There are only some eight hundred Thao, and the visitors who pass through Ita Thao in a day outnumber them ten to one. Their ceremonies take place inside the village, led by priestesses who are all over seventy. A young Thao slides a sheet of paper across to me: rules they have written themselves. The first says: during the ceremonies, please do not bring your camera past the line at the end of the lane.',
      '桟橋の拡声器が次の便を呼び続けています。サオ族は八百人余り。イタ・サオの通りを一日に行き来する観光客は、その十倍です。祭りは部落の中で行われ、祭司の女性たちは皆七十歳を超えています。部族の若者が、一枚の紙を差し出しました。自分たちで決めた規則です。第一条。「祭りの間、路地の入口の線から内側には、カメラを持って入らないでください」。'],
    [
      C('line', ['把那條線畫進縣府公告，照他們的字，一個不改', 'Put that line into the county notice in their own words, unchanged', 'その線を県の告示に入れる。文言は一字も変えない'], ['觀光客讀完，大多數停下來了', 'Most visitors read it, and stop', '観光客のほとんどは、読んで足を止めました'], 'trust+.05@t local+3 npi:gatherings:1:14@t', { sets: 'ce_thao_line' }),
      C('boat', ['限制遊艇載客五成，碼頭設洗手站', 'Half-full boats, and hand-washing stations on the pier', '遊覧船の定員を半分にし、桟橋に手洗い場を設ける'], ['船東說，湖不會變小，貸款也不會', 'The boat owners say the lake won\'t shrink, nor will their loans', '船主は「湖は小さくならない。借金もだ」と言いました'], 'econ-.004@t data+1 npi:gatherings:1:21@t'),
      C('advise', ['建議祭典延期', 'Suggest postponing the ceremonies', '祭りの延期を提案する'], ['年輕人把紙收回去，摺得很整齊', 'The young man takes the paper back and folds it neatly', '若者は紙を引き取り、きれいに畳みました'], 'trust-.05@t local-1 data+1'),
    ]),

  E('r_ce_two_bureaus', '2-5', 'any', { pov: 'centre_director', r: 'central', c: 'TXG CHA', cast: 'ce_kun', tags: 'local-government boundary', w: 1.4 },
    ['縣市界上的工廠', 'The factory on the county line', '県境の上の工場'],
    ['工廠大門在台中，宿舍在彰化，員工餐廳壓在線上。兩邊衛生局都很有效率，各匡了一半，也各自以為另一半有人匡。會議室裡，兩位局長隔著我客氣地互稱「學長」。坤哥在桌子底下傳了一張紙條給我：餐廳的座位表。他昨天自己去畫的，吃了兩份排骨飯。',
      'The factory gate is in Taichung, the dormitory in Changhua, and the canteen sits on the line. Both health bureaus are efficient. Each listed half the contacts and assumed the other had the rest. In the meeting the two bureau heads, seated on either side of me, are exquisitely polite to one another. Under the table Brother Kun passes me a sheet: the canteen seating plan. He went and drew it yesterday, over two plates of pork chop rice.',
      '工場の門は台中、寮は彰化、社員食堂は境界線の上。両方の衛生局は手際よく、それぞれ半分の接触者を特定し、残りは相手がやっていると思っていました。会議室では二人の局長が、私をはさんで丁寧に敬語を交わしています。机の下で坤さんが紙を渡してきました。食堂の座席表です。昨日、自分で行って描いたそうです。排骨飯を二人前食べながら。'],
    [
      C('plan', ['把座位表放上桌：「我們從第三排開始看」', 'Put the plan on the table: "Let us start with row three"', '座席表を机に出す。「三列目から見ましょう」'], ['兩位局長同時戴上老花眼鏡', 'Both heads put on their reading glasses at the same moment', '二人の局長が、同時に老眼鏡をかけました'], 'asc:14@r local+5 data+3', { sets: 'ce_kun_road' }),
      C('lead', ['指定一方主責，另一方配合', 'Name one bureau as lead, with the other in support', '一方を主担当に指名し、もう一方は協力とする'], ['有一位學長從此只叫你主任', 'One of them calls you only "Director" from now on', '片方の局長は、以後「主任」としか呼んでくれません'], 'asc:10@r local-3 data+2'),
      C('own', ['區管中心自己接手全部匡列', 'Have the regional centre take over the whole list', '区管制センターが全員の特定を引き受ける'], ['我們有十一個人，工廠有兩千三百人', 'There are eleven of us and 2,300 of them', 'こちらは十一人、工場は二千三百人です'], 'data+3 burn+7 local-1'),
    ]),

  E('r_ce_vet_dawn', '1-5', 'zoonotic any', { pov: 'epi_physician', r: 'central', cast: 'ce_tsai ce_lin', tags: 'rabies wildlife', c: 'NAN TXG', w: 1.1 },
    ['冰箱裡的鼬獾', 'The ferret-badger in the fridge', '冷蔵庫のイタチアナグマ'],
    ['蔡獸醫的公務冰箱分兩層，上層是便當，下層是等待送驗的野生動物。國姓鄉的茶農被鼬獾咬了手指，用米酒沖一沖就繼續採茶，已經第三天。林醫師在電話裡數日子。茶農說：「那一隻很小，而且牠看起來很難過。」蔡獸醫聽到這句，把便當放下了。',
      'Vet Tsai\'s office fridge has two shelves: lunch above, wild animals awaiting tests below. A tea farmer in Guoxing was bitten on the finger by a ferret-badger, rinsed it with rice wine and went on picking. That was three days ago. Dr Lin counts the days on the phone. The farmer says: "It was only a small one. And it looked so sad." When he hears that, Vet Tsai puts down his lunch.',
      '蔡獣医の職場の冷蔵庫は二段です。上は弁当、下は検査を待つ野生動物。国姓郷の茶農家がイタチアナグマに指をかまれ、米酒で洗ってそのまま茶摘みを続けました。もう三日目です。林医師は電話口で日数を数えています。農家は言いました。「小さいやつだったよ。それに、とても悲しそうに見えた」。それを聞いて、蔡獣医は弁当を置きました。'],
    [
      C('vaccine', ['今天就送疫苗與免疫球蛋白上山', 'Take vaccine and immunoglobulin up the mountain today', '今日のうちに、ワクチンと免疫グロブリンを山へ届ける'], ['狂犬病發病後幾乎沒有第二次機會', 'Once rabies shows symptoms there is almost never a second chance', '狂犬病は、発症すればほとんど助かりません'], 'tx:7@t trust+.03@t data+2 burn+1', { sets: 'ce_tsai_pair' }),
      C('tea', ['請產銷班長找出最近被咬過的所有人', 'Ask the growers\' group leader to find everyone bitten lately', '生産組合の班長に頼み、最近かまれた人を全員探す'], ['又多了兩位，一位是小學生', 'There are two more. One is in primary school', 'さらに二人いました。一人は小学生です'], 'data+5 asc:7@t trust+.01@t'),
      C('wait', ['先等動物的檢驗結果', 'Wait for the result on the animal first', 'まず動物の検査結果を待つ'], ['下層冰箱在排隊，今天第十四件', 'The lower shelf has a queue. This is number fourteen today', '下の段は順番待ちで、今日十四件目です'], 'p(.35){trust-.05@t cred-.02}{data+1}'),
    ]),

  E('r_ce_kun_temple', '4-7', 'any', { pov: 'investigator', r: 'central', cast: 'ce_kun ce_lin', tags: 'staff arc', w: 1.8 },
    ['坤哥要走最後一段', 'Brother Kun walks the last stretch', '坤さんは最後の道を歩く'],
    ['坤哥的片子出來了，肺的右邊有一塊東西，跟疫情沒有關係。他三年沒有做健康檢查，每次都說等這一波過去。今年媽祖起駕的日子和開刀日期差兩天。他笑著說：「我走半輩子都是工作，這次想自己走。」林醫師，三年前他手把手帶出來的那個，站在旁邊，把病歷拿得很緊。',
      'Brother Kun\'s scan is back. There is something in the right lung, and it has nothing to do with the epidemic. He has skipped his health check for three years, always after this wave. The pilgrimage sets out two days before the date of his operation. He smiles. "Half my life I\'ve walked it for work. This time I\'d like to walk it for me." Dr Lin, whom he taught everything three years ago, stands beside him holding the chart very tightly.',
      '坤さんの検査画像が出ました。右の肺に影があります。流行とは関係ありません。「この波が終わったら」と言い続け、三年間健診を受けていませんでした。今年の媽祖の出発は、手術の二日前です。彼は笑って言います。「半生、仕事で歩いてきた。今度は自分のために歩きたい」。三年前に一から教わった林医師が、隣でカルテを強く握っていました。'],
    [
      C('two', ['陪他走兩天，再一起坐車去醫院', 'Walk two days with him, then ride to the hospital together', '二日間一緒に歩き、それから車で病院へ向かう'], ['第二夜，有人認出他，端來一碗鹹粥', 'On the second night someone recognises him and brings a bowl of porridge', '二日目の夜、誰かが彼に気づき、粥を一杯運んできました'], 'hcw+.04@r burn-4 trust+.02@r', { sets: 'ce_kun_walked' }),
      C('now', ['請主治醫師把刀提前，媽祖那邊我去說', 'Have the operation brought forward; I will explain to Mazu', '手術を早めてもらう。媽祖様には私から話す'], ['林醫師替他走了那一段，傳了一路的照片', 'Dr Lin walks his stretch for him and sends photographs all the way', '林医師が代わりに歩き、道中の写真を送り続けました'], 'hcw+.03@r burn-2 data+1', { sets: 'ce_kun_walked' }),
      C('list', ['請他先把手上的名單交接完', 'Ask him to hand over his lists first', '先に手持ちの名簿の引き継ぎを頼む'], ['他花了十一天，交得乾乾淨淨', 'It takes him eleven days, and not a line is missing', '十一日かけて、一行の漏れもなく引き継ぎました'], 'data+3 hcw-.05@r burn+4', { sets: 'ce_kun_late' }),
    ]),
];
