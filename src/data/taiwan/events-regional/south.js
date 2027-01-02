// Southern Region (Yunlin, Chiayi County and City, Tainan): dengue memory, wetlands, pigs, oysters and ageing villages.
// Recurring staff: Technician Huang (entomology), Sister Yu (ex-nurse, veteran of 2015), Head Nurse Hsiu-Man (rural health station).
import { E, C } from '../dsl.js';

export const REGIONAL_SOUTH = [
  E('r_so_larva_count', '0-6', 'vector', { pov: 'investigator', r: 'south', c: 'TNN', months: [5, 11], cast: 'so_huang', tags: 'dengue entomology', w: 2 },
    ['黃技士的白色臉盆', 'Technician Huang\'s white basin', '黄技師の白い洗面器'],
    ['黃技士帶一個白色臉盆上班，因為孑孓在白色裡才看得見。台南中西區的老巷，一百戶裡有二十三個陽性容器，布氏指數紅字。他不講話，只把臉盆端給屋主看。「你看牠游泳的樣子，」他終於開口，「扭得比較急的是埃及斑蚊，牠怕光。」巷底那間沒人應門，信箱塞滿了，裡面有水聲。',
      'Technician Huang brings a white basin to work, because larvae only show against white. In an old lane in Tainan\'s West Central District, twenty-three containers in a hundred houses are positive. The index is in the red. He does not lecture. He just holds the basin out to the householder. "Look how it swims," he says at last. "The one in a hurry is aegypti. It hates the light." At the end of the lane no one answers. The letterbox is stuffed full, and inside there is the sound of water.',
      '黄技師は白い洗面器を持って出勤します。ボウフラは白い色の中でしか見えないからです。台南中西区の古い路地、百軒で陽性の容器が二十三個。指数は赤字です。彼は説教をせず、ただ洗面器を家の人に見せます。「泳ぎ方を見てください」とようやく口を開きました。「せわしなくくねるのがネッタイシマカ。光を嫌うんです」。路地の奥の一軒は返事がなく、郵便受けはあふれ、中から水の音がします。'],
    [
      C('owner', ['請里長找屋主的親戚，等一把鑰匙', 'Ask the ward head to find a relative and wait for a key', '里長に親戚を探してもらい、鍵を待つ'], ['鑰匙從新營坐公車來', 'The key comes from Xinying by bus', '鍵は新営からバスでやって来ました'], 'npi:vector:2:21@t trust+.02@t p(.3){seed+8@t}{data+2}'),
      C('law', ['依法會同警察與里長開門，全程錄影', 'Enter under the law with police and ward head, on video', '法に基づき、警察と里長の立ち会いで開け、全過程を録画する'], ['後院有一座蓄水池，黃技士量了很久', 'There is a cistern in the yard. Huang spends a long time measuring it', '裏庭に貯水槽がありました。黄技師は長い間、測っていました'], 'npi:vector:3:28@t data+3 priv+2', { sets: 'so_huang_heard' }),
      C('spray', ['繞著房子外圍噴藥', 'Spray round the outside of the house', '家の外周に薬をまく'], ['黃技士把臉盆放下：「牠在裡面。」', 'Huang sets down his basin. "They\'re inside," he says', '黄技師は洗面器を置きました。「中にいるんです」'], 'npi:vector:1:7@t p(.5){seed+18@t} info+.01@t', { sets: 'so_huang_quiet' }),
    ]),

  E('r_so_2015_room', '0-5', 'vector', { pov: 'epi_physician', r: 'south', c: 'TNN', cast: 'so_yu', tags: 'dengue memory hospital', w: 1.6 },
    ['玉姐不坐那張椅子', 'The chair Sister Yu will not use', '玉さんが座らない椅子'],
    ['台南某醫院的急診，玉姐每次來開會都站著。她二〇一五年在這裡當護理師，九月那幾週，走廊從急診排到藥局，病人坐在她現在不肯坐的那排塑膠椅上打點滴。今天的簡報說目前病例「仍在可控範圍」。她打斷了講者，語氣很平：「那一年七月，投影片上也是這五個字。」',
      'At the emergency department of a hospital in Tainan, Sister Yu always stands through meetings. She was a nurse here in 2015. In those weeks of September the queue ran from emergency to the pharmacy, and patients sat with their drips on the row of plastic chairs she now refuses to use. Today\'s slides say that cases "remain under control." She interrupts, quite evenly. "In July that year, the slide used those same words."',
      '台南のある病院の救急で会議があるとき、玉さんはいつも立っています。二〇一五年、ここで看護師をしていました。九月の数週間、列は救急から薬局まで続き、患者は彼女が今も座ろうとしないプラスチックの椅子で点滴を受けていました。今日の資料には「依然として制御可能な範囲」とあります。彼女は静かな口調で遮りました。「あの年の七月も、スライドには同じ言葉がありました」。'],
    [
      C('now', ['依她的建議，現在就開登革熱專責病房', 'Do as she says and open a dengue ward now', '彼女の提言どおり、今すぐデング熱専用病棟を開く'], ['空床十九張，她一張一張走過去', 'Nineteen empty beds. She walks past each one', '空床は十九。彼女は一床ずつ見て回りました'], 'surge:35@t tx:28@t conf-.01', { cost: [4, 0], sets: 'so_yu_heard' }),
      C('elder', ['先建立七十歲以上病人的每日追蹤名單', 'Start a daily follow-up list for every patient over seventy', 'まず七十歳以上の患者を毎日追う名簿を作る'], ['她說，那年走的多半是退燒之後才走的', 'Most who died that year, she says, went after the fever broke', '「あの年に亡くなった人の多くは、熱が下がった後でした」'], 'tx:28@t data+3 burn+2', { sets: 'so_yu_heard' }),
      C('slide', ['請講者繼續', 'Ask the speaker to go on', '発表者に続けてもらう'], ['她走出去，站在走廊上', 'She goes out and stands in the corridor', '彼女は出ていき、廊下に立っていました'], 'p(.5){seed+20@t hcw-.02@t}{conf+.01}', { sets: 'so_yu_silenced' }),
    ]),

  E('r_so_spoonbill', '0-6', 'zoonotic', { pov: 'epi_physician', r: 'south', c: 'TNN CYQ', months: [10, 3], tags: 'wetland birds', w: 1.3 },
    ['七股，站不起來的黑面琵鷺', 'Qigu: the spoonbills that could not stand', '七股、立てないクロツラヘラサギ'],
    ['七股溼地，清晨六點，十一隻黑面琵鷺倒在泥灘上，脖子抬不起來。保育志工涉水抱回四隻，用自己的外套包著。媒體標題已經出來了：「疑似禽流感」。可是牠們沒有流鼻水，是癱軟。志工的手套破了一個洞，她問我：「我要不要隔離？如果要，下午誰來餵牠們？」',
      'Qigu wetland, six in the morning. Eleven black-faced spoonbills lie on the mudflat, unable to lift their necks. A volunteer waded out and carried back four, wrapped in her own jacket. The headline is already up: "Suspected bird flu." But these birds have no discharge. They are limp. There is a hole in the volunteer\'s glove. "Do I have to isolate?" she asks. "If I do, who feeds them this afternoon?"',
      '七股の湿地、朝六時。十一羽のクロツラヘラサギが泥の上に倒れ、首を上げられません。保護ボランティアが水に入り、自分の上着に包んで四羽を抱いてきました。「鳥インフルエンザの疑い」という見出しがもう出ています。けれど鼻水はなく、力が抜けているのです。彼女の手袋には穴がありました。「隔離されますか。それなら、午後は誰がえさをやるんですか」。'],
    [
      C('both', ['同時驗禽流感與肉毒桿菌毒素，她在家等，我去餵', 'Test for avian flu and botulism; she waits at home and I feed the birds', '鳥インフルとボツリヌス毒素を同時に調べる。彼女は自宅待機、えさは私がやる'], ['一隻一隻，用長鑷子', 'One by one, with long tweezers', '一羽ずつ、長いピンセットで'], 'data+4 trust+.03@t burn+1'),
      C('fish', ['會同漁民清除死魚，查水質', 'Clear dead fish with the fish farmers and check the water', '養殖業者と死んだ魚を取り除き、水質を調べる'], ['源頭在一口乾掉的魚塭', 'It began in a fish pond that had dried up', '始まりは、干上がった養殖池でした'], 'data+3 local+2 econ+.001@t'),
      C('headline', ['先不澄清，等檢驗結果', 'Say nothing until the laboratory reports', '検査結果が出るまで、説明を控える'], ['隔天，學校取消了賞鳥課', 'Next day the schools cancel their bird-watching', '翌日、学校は野鳥観察の授業を取りやめました'], 'info+.03@r econ-.002@t data+1'),
    ]),

  E('r_so_yanshui', '0-6', 'any', { pov: 'centre_director', r: 'south', c: 'TNN', fest: 'lantern', tags: 'yanshui fireworks history', w: 1.8 },
    ['為了瘟疫而放的炮', 'Fireworks that began with a plague', '疫病のために始まった花火'],
    ['鹽水蜂炮的由來，是一場瘟疫。相傳清光緒年間，鎮民請關聖帝君出巡，沿路放炮，走到天亮，病就退了。一百多年後，我坐在武廟的辦公室，要跟主委談因為疫情停辦。他給我倒茶，指著牆上的老照片：「主任，這個祭典本來就是防疫。你現在是要我停掉防疫，來做防疫？」',
      'The Yanshui fireworks began with an epidemic. The story goes that in the Guangxu reign the townspeople carried Lord Guan through the streets, setting off firecrackers until dawn, and the sickness withdrew. More than a century later I sit in the temple office to discuss cancelling because of an epidemic. The chairman pours me tea and points to an old photograph. "This festival is epidemic control, Director. You want me to stop epidemic control for the sake of epidemic control?"',
      '塩水の蜂炮は、疫病から始まりました。言い伝えでは清の光緒年間、町の人々が関聖帝君の神輿を担ぎ、夜明けまで爆竹を鳴らして歩くと、病が引いたといいます。百年以上たった今、私は武廟の事務所で、感染症を理由に中止を相談しています。主任委員はお茶を注ぎ、壁の古い写真を指しました。「主任、この祭りはもともと防疫なんです。防疫のために防疫をやめろと？」。'],
    [
      C('route', ['神轎照走，炮城照放，觀眾不進鎮，全程直播', 'The palanquin walks and the rockets fly; spectators stay out and watch the stream', '神輿は歩き、花火も上げる。見物客は町に入れず、生配信する'], ['一百多年來，這條街第一次只有鎮民', 'For once the street belongs only to the townspeople', '久しぶりに、通りには町の人だけがいました'], 'local+5 trust+.04@t npi:gatherings:2:5@t econ-.002@t', { sets: 'so_yanshui_kept' }),
      C('helmet', ['限量入場，全罩安全帽裡加戴口罩', 'Limited entry, with a mask under every full-face helmet', '入場を制限し、フルフェイスのヘルメットの下にマスクを着ける'], ['從外面看，沒有人知道誰有戴', 'From outside no one can tell who is wearing one', '外からは、誰が着けているのかわかりません'], 'econ+.003@t p(.35){seed+28@r}{trust+.02@t}'),
      C('cancel', ['請廟方停辦', 'Ask the temple to cancel', '廟に中止を求める'], ['那天晚上，還是有人在自家門口點了一串', 'That night someone lights a single string at his own door', 'その夜、自宅の前で一束だけ鳴らす人がいました'], 'npi:gatherings:2:7@t trust-.04@t local-3'),
    ]),

  E('r_so_mailiao', '1-5', 'respiratory any', { pov: 'investigator', r: 'south', c: 'YUN', tags: 'industrial migrant shutdown', w: 1.4 },
    ['麥寮，歲修的三千人', 'Mailiao: three thousand for the shutdown', '麦寮、定期修理の三千人'],
    ['離島工業區歲修，三千名外包焊工、鷹架工從各地來，泰國師傅、越南師傅、台東來的原住民班，住進麥寮和台西每一間能租的房子。鎮上的自助餐一天多煮四百人份。發燒的是一位鷹架班長，他每天早上跟六十個人圍成一圈做工安喊話，喊得很大聲，因為風大。歲修延一天，罰款是另一個數字。',
      'Annual shutdown at the offshore industrial zone. Three thousand contract welders and scaffolders have come from everywhere, Thai and Vietnamese crews and an Indigenous crew from Taitung, into every rentable room in Mailiao and Taixi. The canteens in town cook for four hundred more a day. The one with a fever is a scaffolding foreman. Every morning he leads sixty people in a circle in the safety call, and shouts it, because of the wind. Each day of delay carries a penalty.',
      '海沿いの工業区の定期修理。溶接工や足場職人が三千人、各地から集まりました。タイ人の班、ベトナム人の班、台東から来た先住民族の班が、麦寮と台西の借りられる部屋をすべて埋めています。町の食堂は一日四百人分多く炊きます。発熱したのは足場の班長でした。毎朝六十人の輪の真ん中で安全の掛け声をかけます。風が強いので、大声で。工期が一日延びれば、違約金が発生します。'],
    [
      C('circle', ['圈子改成一班六人，拉開，用手勢喊話', 'Make the circles six, spread out, and give the call in hand signs', '輪を六人ずつにし、間隔をあけ、手のサインで行う'], ['不同語言的班，第一次做同樣的動作', 'Crews with different languages make the same gestures for the first time', '言葉の違う班が、初めて同じ動きをしました'], 'asc:14@t data+2 trust+.02@t econ-.001@t'),
      C('rooms', ['協調業主租下民宿，讓外包工一人一室', 'Have the owner rent guest houses so that contract workers get a room each', '事業主に民宿を借りてもらい、請負の作業員を一人一室にする'], ['三間民宿的阿姨記得每個人的早餐', 'The landladies learn what everyone has for breakfast', '民宿のおばさんたちは、全員の朝食の好みを覚えました'], 'asc:21@t trust+.04@t econ+.001@t', { cost: [2, 1] }),
      C('finish', ['先隔離班長，歲修照進度', 'Isolate the foreman and keep to schedule', '班長だけを隔離し、工程は予定どおり進める'], ['歲修結束，三千人回到十四個縣市', 'It ends on time, and three thousand go home to fourteen counties', '予定どおり終わり、三千人が十四の県市へ帰りました'], 'econ+.003@t p(.5){seed+40@r}{data-1}'),
    ]),

  E('r_so_pig_auction', '0-5', 'zoonotic', { pov: 'epi_physician', r: 'south', c: 'YUN', tags: 'swine influenza farm', w: 1.3 },
    ['豬比人多的鄉', 'The township with more pigs than people', '人より豚が多い郷'],
    ['雲林養了全國四分之一以上的豬，有幾個鄉，豬比人多。衛生所採到一株流感，分不出型，病人是八歲的女孩，爺爺養豬。我蹲在豬舍外面跟她講話，她一隻一隻介紹名字。「這隻上禮拜打噴嚏，」她說，「我有幫牠擦鼻涕。」爺爺在旁邊笑，笑到一半，看見我的臉。',
      'Yunlin raises more than a quarter of the country\'s pigs, and in some townships they outnumber the people. The health station has found an influenza virus that will not subtype. The patient is a girl of eight whose grandfather keeps pigs. I crouch outside the sty to talk to her and she introduces them by name. "This one was sneezing last week," she says. "I wiped his nose." Her grandfather laughs, until he sees my face.',
      '雲林は全国の豚の四分の一以上を飼育し、人より豚が多い郷もあります。衛生所で、型の判別できないインフルエンザが見つかりました。患者は八歳の女の子、おじいさんが養豚をしています。豚舎の外でしゃがんで話を聞くと、一頭ずつ名前を紹介してくれました。「この子、先週くしゃみしてたの。鼻をふいてあげたよ」。おじいさんは笑い、途中で私の顔を見て、笑うのをやめました。'],
    [
      C('family', ['全家與豬一起採檢，告訴爺爺這不是誰的錯', 'Swab the family and the pigs, and tell him that no one is to blame', '家族と豚を一緒に検査し、誰のせいでもないと伝える'], ['女孩幫忙扶著那隻豬', 'The girl helps to hold the pig still', '女の子が、豚を押さえるのを手伝ってくれました'], 'data+5 asc:10@t trust+.03@t', { sets: 'one_health' }),
      C('school', ['先看她的班級有沒有人請假', 'Check first who is absent from her class', 'まず彼女の学級の欠席者を調べる'], ['二十二個座位，坐滿', 'Twenty-two seats, all full', '二十二の席は、全部埋まっていました'], 'data+3 asc:7@t'),
      C('rumour', ['先壓著，豬價禁不起這個', 'Keep it quiet; pork prices cannot take this', '伏せておく。豚の値段が持たない'], ['隔週，隔壁鄉的診所也驗到一株「分不出型」', 'The next week a clinic one township over finds another', '翌週、隣の郷の診療所でも「判別不能」が見つかりました'], 'data-5 p(.4){seed+10@t cred-.03}{econ+.001@t}'),
    ]),

  E('r_so_oyster_wound', '0-7', 'any', { pov: 'investigator', r: 'south', c: 'CYQ TNN', months: [5, 10], cast: 'so_man', tags: 'vibrio aquaculture elderly', w: 1.3 },
    ['東石，蚵刀的傷口', 'Dongshi: a cut from an oyster knife', '東石、牡蠣ナイフの傷'],
    ['東石的蚵農凌晨兩點就坐在棚子裡剖蚵，手上的疤像地圖。七十一歲的他昨天被蚵殼劃了一道，今天整條小腿發紫，起血泡。他太太說他「在等漲潮，出完這趟再去看」。秀滿阿長騎機車趕來，連安全帽都沒脫，看了一眼就說：「海洋弧菌。這個不是等明天的病。」最近的大醫院，四十分鐘。',
      'In Dongshi the oyster farmers sit down to shuck at two in the morning, their hands scarred like maps. A man of seventy-one was cut by a shell yesterday, and today his whole calf is purple and blistered with blood. His wife says he is "waiting for the tide, one more trip and then the doctor." Head Nurse Hsiu-Man arrives by scooter and looks without taking off her helmet. "Vibrio. This is not one for tomorrow." The nearest big hospital is forty minutes away.',
      '東石の牡蠣漁師は午前二時から小屋で殻をむき、手の傷あとは地図のようです。七十一歳の男性が昨日殻で切り、今日はふくらはぎ全体が紫色になり、血の水ぶくれができていました。奥さんによれば「潮を待っている。もう一回出てから医者に行く」そうです。看護師長の秀満さんがスクーターで駆けつけ、ヘルメットも脱がずに一目見て言いました。「ビブリオです。明日まで待てる病気じゃない」。大きな病院まで四十分です。'],
    [
      C('go', ['現在就走，我開車，阿長在後座按著他的腿', 'Go now: I drive, and she holds his leg in the back seat', 'すぐ出発する。私が運転し、師長が後ろで脚を押さえる'], ['他一路都在講今年的蚵有多肥', 'He talks all the way about how fat the oysters are this year', '彼は道中ずっと、今年の牡蠣がどれほど太っているかを話していました'], 'tx:7@t p(.8){trust+.04@t}{hcw-.02@t} burn+1', { sets: 'so_man_backed' }),
      C('kit', ['之後在每個蚵棚放傷口包和一張「多久內要到院」的卡', 'Afterwards, put a wound kit and a card saying how soon to go in every shed', 'その後、すべての小屋に傷の手当て用品と「何時間以内に病院へ」のカードを置く'], ['卡片做成潮汐表的樣子，他們才會看', 'We print it like a tide table, so that they will read it', '潮の表のような形にしました。それなら読んでもらえます'], 'trust+.03@r data+2', { cost: [1, 0], sets: 'so_man_backed' }),
      C('ambulance', ['叫救護車，等', 'Call an ambulance and wait', '救急車を呼んで待つ'], ['鄉裡唯一一輛，剛出去', 'The township\'s only one has just gone out', '郷に一台だけの救急車は、出たばかりでした'], 'p(.5){trust-.03@t hcw-.02@t}{data+1}'),
    ]),

  E('r_so_health_station', '1-6', 'any', { pov: 'centre_director', r: 'south', c: 'YUN CYQ', cast: 'so_man', tags: 'rural capacity elderly', w: 1.6 },
    ['一間衛生所，六個人', 'One health station, six people', '一つの衛生所に六人'],
    ['全鄉三分之一的人超過六十五歲。衛生所六個人：打疫苗、送藥、疫調、量血壓、填二十一種報表，外加幫阿公看他看不懂的銀行簡訊。秀滿阿長交來一張手寫的班表，每一格都是同樣的六個名字。她沒有抱怨，只在最下面寫了一行小字：「本所自去年十月起無人生病，因為沒有人可以生病。」',
      'A third of the township is over sixty-five. The health station has six people. They vaccinate, deliver medicine, trace contacts, take blood pressure, fill in twenty-one kinds of return, and read old men the bank messages they cannot make out. Head Nurse Hsiu-Man submits a hand-written rota with the same six names in every box. There is no complaint, only a small line at the bottom: "No one at this station has been ill since last October, because no one can be spared to be ill."',
      '郷の三分の一が六十五歳を超えています。衛生所の職員は六人。予防接種、薬の配達、疫学調査、血圧測定、二十一種類の報告書、そしておじいさんが読めない銀行のメッセージの代読。看護師長の秀満さんが出した手書きの勤務表は、どの欄にも同じ六人の名前がありました。不満は書かれていません。いちばん下に小さく一行だけ。「当所は昨年十月以降、病気の者がおりません。病気になる余裕のある者がいないためです」。'],
    [
      C('cut', ['砍掉十四種報表，其餘由區管代填', 'Scrap fourteen returns and have the center fill in the rest', '報告書を十四種類廃止し、残りは区管制センターが代わりに記入する'], ['台北打來問，第九號表去哪裡了', 'Taipei calls to ask what has become of Form Nine', '台北から「九号様式はどこへ行った」と電話が来ました'], 'burn-7 data-1 local+4 pc-1', { sets: 'so_man_backed' }),
      C('students', ['調護理系實習生，每站三人，一季', 'Send nursing students, three to a station for a term', '看護学生を一か所三人、一学期送る'], ['阿公們突然每天都想量血壓', 'Suddenly all the grandfathers want their blood pressure taken daily', 'おじいさんたちが急に、毎日血圧を測りたがるようになりました'], 'burn-4 uptake:30@r trust+.03@r', { cost: [2, 0] }),
      C('praise', ['頒發績優獎狀', 'Award them a certificate of merit', '優良職員の表彰状を贈る'], ['獎狀掛在班表旁邊，一樣的六個名字', 'It hangs beside the rota, with the same six names', '表彰状は勤務表の隣に掛かっています。同じ六人の名前です'], 'burn+5 hcw-.03@t', { sets: 'so_man_gone' }),
    ]),

  E('r_so_alishan_train', '1-6', 'respiratory', { pov: 'investigator', r: 'south', c: 'CYQ CYI', months: [3, 4], tags: 'alishan railway tourism tsou', w: 1.2 },
    ['祝山線，等日出的人', 'The sunrise train', '祝山線、日の出を待つ人'],
    ['三月，櫻花季，凌晨四點半，阿里山的小火車塞滿了看日出的人，霧氣凝在車窗上。車廂是紅色檜木香，密閉，二十五分鐘。茶山那邊的鄒族青年導覽員已經咳了四天，因為換班的人也在咳。他說：「你們常常問遊客從哪裡來。可以也問一下，我們晚上回到哪裡嗎？部落裡有我外婆。」',
      'March, cherry-blossom season, half past four in the morning. Alishan\'s little train is packed with people going to see the sunrise and the windows have fogged over. The carriages smell of red cypress and stay shut for twenty-five minutes. A young Tsou guide has been coughing for four days because the one who should relieve him is coughing too. "You always ask where the tourists come from," he says. "Could you also ask where we go home to at night? My grandmother is in the village."',
      '三月、桜の季節の午前四時半。阿里山の小さな列車は日の出を見る人で満員、窓は曇っています。ヒノキの香る車両は二十五分間閉め切りです。鄒族の若いガイドは四日間咳をしていました。交代の人も咳をしているからです。「旅行者がどこから来たかは、よく聞きますよね。僕らが夜どこへ帰るのかも、聞いてもらえませんか。部落には祖母がいるんです」。'],
    [
      C('village', ['先問他的部落需要什麼，再談觀光', 'Ask what his village needs, then talk about tourism', 'まず彼の部落に必要なものを聞き、観光の話はその後にする'], ['答案是：一輛晚上會來的車', 'The answer is: a car that comes at night', '答えは「夜に来てくれる車」でした'], 'trust+.05@t tx:21@t local+2', { cost: [1, 0], sets: 'tribal_autonomy' }),
      C('window', ['加開兩班，每班半滿，開窗', 'Two more trains, half full, windows open', '列車を二本増やし、定員は半分、窓を開ける'], ['很冷。日出照常六點零三分', 'It is cold. The sun still rises at 6:03', '寒い車内です。日の出は変わらず六時三分でした'], 'econ+.002@t npi:gatherings:1:21@t data+1'),
      C('close', ['停駛祝山線兩週', 'Suspend the line for two weeks', '祝山線を二週間運休する'], ['日出沒有人看，太陽不介意，民宿介意', 'No one watches the sunrise. The sun doesn\'t mind; the guest houses do', '誰も見ない日の出。太陽は気にしません。民宿は気にします'], 'econ-.006@t npi:gatherings:2:14@t'),
    ]),

  E('r_so_fab_south', '1-5', 'vector respiratory', { pov: 'centre_director', r: 'south', c: 'TNN', tags: 'science-park construction dengue', w: 1.3 },
    ['南科工地的安全帽', 'Hard hats at the Southern Science Park', '南部サイエンスパーク、工事現場のヘルメット'],
    ['南科新廠趕工，工地上有九千人、四十七座塔吊、一萬多頂安全帽。下過雨後，倒放的安全帽、未封的管口、電梯井，每一個都是小池塘。黃技士花了一天只走完一個區。營造廠的主任看著時程表：「你要我停工清積水，一天多少錢你知道嗎？」我知道，他剛剛講過三次。',
      'A new plant is going up at the Southern Science Park: nine thousand workers, forty-seven tower cranes, more than ten thousand hard hats. After rain every upturned hat, open pipe and lift shaft is a small pond. It took Technician Huang a day to cover one block. The site manager looks at his schedule. "You want me to stop and clear puddles. Do you know what a day costs?" I do. He has told me three times.',
      '南部サイエンスパークの新工場は突貫工事中。九千人、タワークレーン四十七基、ヘルメット一万個以上。雨の後は、逆さのヘルメットも、ふたのない管も、エレベーターの穴も、みな小さな池になります。黄技師は一日かけて一区画しか回れませんでした。現場所長は工程表を見て言います。「止めて水を捨てろと？　一日いくらかご存じですか」。知っています。もう三回聞きました。'],
    [
      C('ten', ['每天開工前十分鐘「巡倒」，納入工安點名', 'Ten minutes of tip-and-check before work each day, made part of the safety roll call', '毎朝の作業前に十分間の「水捨て」を行い、安全点呼に組み込む'], ['黃技士的白色臉盆，掛在每一區的公告欄', 'A white basin hangs on the board in every block', '白い洗面器が、各区画の掲示板に掛けられました'], 'npi:vector:2:45@t data+2 local+1', { sets: 'so_huang_heard' }),
      C('stop', ['依法限期改善，逾期停工', 'Order it fixed by a deadline, or stop the works', '法に基づき期限内の改善を命じ、守られなければ工事を止める'], ['三天內，工地乾得像沙漠', 'Within three days the site is dry as a desert', '三日で、現場は砂漠のように乾きました'], 'npi:vector:3:21@t econ-.005@t ly-1'),
      C('spray', ['請廠商自行噴藥', 'Ask the contractor to spray', '業者に薬剤の散布を任せる'], ['味道很重，積水還在', 'It smells strong, and the puddles are still there', 'においはきつく、水はそのままです'], 'npi:vector:1:10@t p(.5){seed+22@t}'),
    ]),

  E('r_so_wangye_boat', '0-6', 'any', { pov: 'investigator', r: 'south', c: 'TNN CYQ', months: [3, 5], tags: 'wangye boat ritual', w: 1.2 },
    ['西港，百年香路上的一百個庄頭', 'Xigang: a hundred villages on an old road', '西港、古い香の道と百の村'],
    ['西港刈香三年一科，近百個庄頭，三天香路，蜈蚣陣要一百多個孩子坐在上面。臉上畫好妝的孩子不能喊累，他們現在是神。隊伍尾端，扮仙童的六歲男孩臉紅得不像胭脂。他爸爸把水壺遞給他，小聲說：「再一公里就到了。」全庄練了四個月，就為了這一公里。',
      'The Xigang pilgrimage comes once in three years: about a hundred villages and three days on the road. The Centipede Formation carries more than a hundred children. Once their faces are painted they may not complain of being tired, because they are gods now. Near the tail a boy of six is red in a way that is not rouge. His father passes him the water bottle. "One more kilometre." The whole village has rehearsed four months for that kilometre.',
      '西港の刈香は三年に一度。百近い村が三日間の道を歩き、「ムカデの陣」には百人以上の子どもが乗ります。化粧をした子は疲れたと言えません。今は神様だからです。列の後ろで、六歳の男の子の顔が紅とは違う赤さでした。父親が水筒を渡し、小声で言います。「あと一キロだよ」。村じゅうが四か月練習してきたのは、この一キロのためです。'],
    [
      C('god', ['請廟方以「神明換馬」讓他下來休息，由哥哥接替', 'Ask the temple to announce that the god is changing horses, and let his brother take over', '廟に頼み「神様の馬の交代」として休ませ、兄に代わってもらう'], ['全隊停下來，敲鑼，沒有人丟臉', 'The procession halts, the gongs sound, and no one loses face', '行列は止まり、銅鑼が鳴り、誰の面目もつぶれません'], 'trust+.04@t tx:7@t data+2 local+2'),
      C('station', ['沿線設兒童休息站，每小時停十分鐘', 'Set up rest stops for the children, ten minutes in every hour', '沿道に子どもの休憩所を設け、一時間ごとに十分休む'], ['隊伍慢了兩個小時，沒有人催', 'The procession runs two hours late and no one hurries it', '行列は二時間遅れましたが、急かす人はいませんでした'], 'data+2 trust+.02@t burn+1', { cost: [1, 0] }),
      C('after', ['等這一公里走完', 'Wait until the kilometre is done', 'この一キロが終わるまで待つ'], ['他走完了，然後在爸爸懷裡抽搐', 'He finishes it, and then has a seizure in his father\'s arms', '彼はやり遂げ、そして父親の腕の中でけいれんを起こしました'], 'p(.5){seed+10@t trust-.03@t}{tx:5@t}'),
    ]),

  E('r_so_budai_ferry', '0-6', 'any', { pov: 'quarantine_officer', r: 'south', c: 'CYQ', tags: 'port ferry smallteam', w: 1 },
    ['布袋港，一個人的檢疫站', 'Budai Harbour, a quarantine post of one', '布袋港、一人だけの検疫所'],
    ['布袋港的檢疫站，今天就是我一個人。早上是往澎湖的交通船，下午是一艘說好三點、五點還沒到的貨船。辦公室有一張桌子、一台傳真機、一隻自己走進來的貓。五點十分，海巡來電：近海發現一艘沒有名字的快艇，上面七個人，有人在吐。最近的同事在一小時車程外。',
      'Today I am the whole of the quarantine post at Budai Harbour. In the morning there is the ferry to Penghu; in the afternoon, a cargo boat due at three that has not arrived by five. The office has one desk, one fax machine and a cat that let itself in. At ten past five the coast guard calls: a speedboat with no name, close inshore, seven people aboard, one of them vomiting. My nearest colleague is an hour\'s drive away.',
      '布袋港の検疫所は、今日は私一人です。午前は澎湖行きの連絡船、午後は三時着のはずが五時になっても来ない貨物船。事務所には机が一つ、ファクスが一台、勝手に入ってきた猫が一匹。五時十分、海巡署から電話です。沖の近くで名前のない高速艇を発見、七人が乗っていて、一人が吐いている。いちばん近い同僚は、車で一時間の距離です。'],
    [
      C('water', ['先送水、毯子和醫師上船，身分的事晚點問', 'Send water, blankets and a doctor first; ask who they are later', 'まず水と毛布と医師を送り、身元は後で聞く'], ['最小的那個，抱著那隻貓不放', 'The youngest won\'t let go of the cat', 'いちばん小さな子は、猫を離しませんでした'], 'data+3 trust+.02@t asc:7@t burn+2'),
      C('wait', ['請海巡在外海看著，等同事到', 'Ask the coast guard to stand by until my colleague arrives', '同僚が着くまで、海巡署に沖で見守ってもらう'], ['一小時很長，浪也很高', 'It is a long hour, and the sea is high', '長い一時間でした。波も高いのです'], 'p(.4){hcw-.02@t trust-.02@t}{data+1}'),
      C('post', ['事後寫報告：一個人不是一個站', 'Write it up afterwards: one person is not a post', '後で報告書に書く。一人では検疫所とは言えない、と'], ['四個月後，來了第二張桌子', 'Four months later a second desk arrives', '四か月後、二つ目の机が届きました'], 'surv.border+1 burn+1 data+1', { cost: [1, 0] }),
    ]),

  E('r_so_blackfoot_well', '1-7', 'any', { pov: 'investigator', r: 'south', c: 'CYQ TNN', cast: 'so_yu', tags: 'history wells trust elderly', w: 1.1 },
    ['北門，她只喝瓶裝水', 'Beimen: she drinks only bottled water', '北門、瓶の水しか飲まない人'],
    ['台南北門，昔日的烏腳病區。八十三歲的林阿嬤，小時候看著父親的腳趾一根一根變黑。那時候政府的人來過，抽了血，拍了照，很久以後才有人告訴他們是井水。現在我提著疫苗箱站在她家門口。玉姐比我先坐下。阿嬤看著我的背心，說：「上一次穿制服的來，也說是為我們好。」',
      'Beimen in Tainan, once blackfoot disease country. Grandmother Lin is eighty-three. As a child she watched her father\'s toes turn black one by one. Government people came, took blood, took photographs, and it was a long time before anyone told them it was the well. Now I stand at her door with a vaccine box. Sister Yu sits down before I do. The old woman looks at my vest. "The last ones who came in uniform also said it was for our good."',
      '台南の北門は、かつて烏脚病の多発地でした。八十三歳の林おばあさんは子どものころ、父親の足の指が一本ずつ黒くなるのを見ています。当時、役所の人が来て、血を採り、写真を撮り、井戸水が原因だと知らされたのはずっと後でした。今、私はワクチンの箱を持って戸口に立っています。玉さんが先に座りました。おばあさんは私のベストを見て言います。「前に制服の人が来たときも、あなたたちのためだと言ったよ」。'],
    [
      C('listen', ['今天不打針，聽她把父親的事講完', 'No injection today; hear the whole story of her father', '今日は注射をせず、お父さんの話を最後まで聞く'], ['玉姐第三天再去，她自己捲起了袖子', 'When Sister Yu returns on the third day she rolls up her own sleeve', '三日目に玉さんが行くと、おばあさんは自分で袖をまくりました'], 'trust+.05@t uptake:21@t burn+1', { sets: 'so_yu_heard' }),
      C('paper', ['把成分、已知風險、不知道的事寫成一張，念給她聽', 'Write down the ingredients, the known risks and what we don\'t know, and read it to her', '成分、わかっている危険、わかっていないことを一枚に書き、読み上げる'], ['她問的第一個問題是「不知道」那一欄', 'Her first question is about the column headed "not known"', '最初の質問は「わかっていないこと」の欄についてでした'], 'trust+.03@t data+2 cred+.01'),
      C('next', ['尊重意願，前往下一戶', 'Respect her wishes and go on to the next house', '本人の意思を尊重し、次の家へ行く'], ['名單上又多了一個「拒」字', 'One more "declined" on the list', '名簿の「拒否」が、一つ増えました'], 'data+1 trust-.01@t'),
    ]),

  E('r_so_cross_county', '3-4', 'vector', { pov: 'centre_director', r: 'south', cast: 'so_huang so_yu', tags: 'mutual-support kaoping', w: 1.4 },
    ['二仁溪的兩岸', 'Both banks of the Erren River', '二仁渓の両岸'],
    ['二仁溪這岸是台南，對岸是高雄；蚊子飛一百公尺就過去了，公文要兩天。兩邊都在噴藥，都在南風天，都說病例是對岸來的。高屏區的主任跟我同期受訓，結訓那天比誰的報告厚，我輸他三頁。黃技士拿出地圖，指著溪中間：「學長，這條線是人畫的。」',
      'This bank of the Erren River is Tainan and the other is Kaohsiung. A mosquito crosses in a hundred metres; a document takes two days. Both sides are spraying, both when the wind is from the south, and both say the cases come from across the water. The Kaohsiung–Pingtung director trained with me. At graduation we compared the thickness of our reports, and I lost by three pages. Technician Huang unfolds a map and points to the middle of the river. "Boss, people drew this line."',
      '二仁渓のこちら岸は台南、向こうは高雄。蚊なら百メートルで越えますが、公文書は二日かかります。両岸とも南風の日に薬をまき、どちらも患者は向こうから来たと言います。高屏区管制センター長は私と同期の研修生です。修了の日に報告書の厚さを競い、三ページ差で負けました。黄技師が地図を広げ、川の真ん中を指します。「主任、この線は人が引いたものです」。'],
    [
      C('one', ['打給他：兩隊混編，從溪開始往外走', 'Ring the other director: mix the two teams and work outwards from the river', '彼に電話する。二つの隊を混成にし、川から外へ向かう'], ['他說好，然後說：「你還欠我三頁。」', 'The answer is yes. And: "You still owe me three pages"', '返事は「いいよ」。そして「三ページ、貸したままだぞ」'], 'npi:vector:3:21@r local+3 hcw+.02@r', { sets: 'so_huang_heard' }),
      C('data', ['先共享兩岸的蚊媒監測資料', 'Start by sharing mosquito data from both banks', 'まず両岸の蚊の監視データを共有する'], ['兩張地圖疊起來，中間是同一個紅點', 'Lay one map on the other and there is one red dot in the middle', '二枚の地図を重ねると、真ん中に同じ赤い点がありました'], 'data+5 npi:vector:2:14@r'),
      C('line', ['守好自己這一岸', 'Look after our own bank', '自分たちの岸を守る'], ['南風還要吹兩個月', 'The south wind has two more months to blow', '南風は、あと二か月吹きます'], 'npi:vector:2:14@t seed+14@t local-2'),
    ]),

  E('r_so_hsiuman_door', '4-7', 'any', { pov: 'centre_director', r: 'south', cast: 'so_man so_yu', tags: 'staff arc', c: 'YUN CYQ', w: 1.8 },
    ['秀滿阿長的鐵門', 'Head Nurse Hsiu-Man\'s shutter', '秀満師長のシャッター'],
    ['星期一早上八點，那間衛生所的鐵門沒有拉起來。十九年來第一次。門外坐著十一位阿公阿嬤，自己帶了板凳，沒有人說要走。秀滿阿長在嘉義的醫院，太累，血壓高到右手拿不住筷子。最年長的阿公把一袋芭樂交給我：「主任，這給阿長。你跟她說，我們今天血壓都很好，叫她不用急。」',
      'Eight o\'clock on Monday, and the shutter of the health station is still down, for the first time in nineteen years. Eleven old people sit outside on stools they have brought from home, and no one suggests leaving. Hsiu-Man is in hospital in Chiayi, worn out, her blood pressure so high that she could not hold chopsticks in her right hand. The eldest gives me a bag of guavas. "These are for the head nurse, Director. Tell her our blood pressure is fine today. Tell her there\'s no hurry."',
      '月曜の朝八時。衛生所のシャッターが上がっていません。十九年で初めてです。外には自分の腰掛けを持ってきたお年寄りが十一人、誰も帰ろうと言いません。秀満さんは嘉義の病院にいます。過労で、右手で箸を持てないほど血圧が上がったのです。最年長のおじいさんがグアバの袋をくれました。「主任、これは師長さんに。今日はみんな血圧がいいから、急がなくていいと伝えて」。'],
    [
      C('open', ['我去拉鐵門，今天由我量血壓', 'Raise the shutter myself and take the blood pressures today', '私がシャッターを上げ、今日は私が血圧を測る'], ['第三位阿嬤說我綁得太緊', 'The third grandmother says I fasten the cuff too tight', '三人目のおばあさんに、締めすぎだと言われました'], 'trust+.04@t hcw+.03@r burn+1', { sets: 'so_man_saved' }),
      C('reform', ['以此為例，要求中央補足偏鄉衛生所員額', 'Use this case to demand full staffing for rural stations', 'これを例に、地方の衛生所の定員を満たすよう中央に求める'], ['我把那張手寫班表放進附件一', 'The hand-written rota goes in as Annex One', 'あの手書きの勤務表を、付属資料一としました'], 'burn-6 ly+3 surge:21@r', { cost: [4, 1], sets: 'so_man_saved' }),
      C('notice', ['貼公告：本日暫停服務，請至鄰鄉', 'Post a notice: closed today, please go to the next township', '「本日休業、隣の郷へ」と貼り紙をする'], ['鄰鄉十四公里，沒有公車', 'The next township is fourteen kilometres away. There is no bus', '隣の郷まで十四キロ。バスはありません'], 'trust-.04@t hcw-.03@r', { sets: 'so_man_gone' }),
    ]),
];
