// Kaohsiung–Pingtung Region (Kaohsiung, Pingtung, Penghu): the great harbour, the distant-water fleet, heavy industry, monsoon soil.
// Recurring staff: Brother Hai (seaport quarantine officer), Dr Kao (medical officer), Muni (Paiwan public health nurse). See cast.js.
import { E, C } from '../dsl.js';

export const REGIONAL_KAOPING = [
  E('r_kp_qianzhen', '0-6', 'any', { pov: 'quarantine_officer', r: 'kaoping', c: 'KHH', cast: 'kp_hai', tags: 'port distant-water fishers', w: 2 },
    ['前鎮漁港，兩年沒上岸的人', 'Qianzhen: two years at sea', '前鎮漁港、二年ぶりの陸'],
    ['遠洋魷釣船靠前鎮，二十九名船員，有人整整兩年沒踏過陸地。海哥上船從不先看文件，他先看廚房，再看床。「米還剩多少、牆上有沒有發霉，比健康聲明書老實。」床舖裡有一位瘦得厲害的印尼漁工，牙齦出血、小腿瘀青。船長說「傳染病，快隔離」。海哥翻開他的眼皮，又看了一眼冷凍庫：兩年，沒有青菜。',
      'A squid boat berths at Qianzhen with twenty-nine crew, some of whom have not set foot on land for two years. Brother Hai never begins with the papers. He looks at the galley, then the bunks. "How much rice is left and whether there\'s mould on the wall: that\'s more honest than any declaration." In one bunk lies an Indonesian fisher, painfully thin, with bleeding gums and bruised shins. "It\'s infectious, isolate him," says the captain. Hai lifts his eyelid, then looks into the freezer. Two years, and no greens.',
      '遠洋のイカ釣り船が前鎮に着きました。乗組員二十九人、丸二年陸を踏んでいない人もいます。海さんは書類より先に、厨房を見て、寝台を見ます。「米の残りと壁のかびは、申告書より正直だ」。寝台にひどく痩せたインドネシア人の漁師がいました。歯ぐきから血が出て、すねはあざだらけ。船長は「感染症だ、早く隔離を」と言います。海さんはまぶたをめくり、冷凍庫をのぞきました。二年間、野菜がありません。'],
    [
      C('both', ['檢體照採，同時當壞血病治療，並通知漁業署查勞動條件', 'Take samples, treat for scurvy, and ask the fisheries agency to look into conditions', '検体を採りつつ壊血病として治療し、漁業署に労働条件の調査を求める'], ['他吃了一顆橘子，一瓣一瓣，吃了二十分鐘', 'He eats an orange, segment by segment. It takes twenty minutes', '彼はみかんを一房ずつ、二十分かけて食べました'], 'data+4 trust+.04@t intl+3', { sets: 'kp_hai_kept' }),
      C('crew', ['二十九人全部上岸健檢，船公司付費', 'Bring all twenty-nine ashore for a check-up at the owner\'s expense', '二十九人全員を上陸させ、船会社の負担で健診を行う'], ['公司的律師下午就到了', 'The company\'s lawyer arrives that afternoon', '会社の弁護士は、その日の午後に来ました'], 'data+3 trust+.03@t econ-.001@t local-1 asc:10@t', { sets: 'kp_hai_kept' }),
      C('captain', ['依船長說法隔離他，其餘放行', 'Isolate him as the captain asks and clear the rest', '船長の言うとおり彼を隔離し、残りは許可する'], ['海哥把橘子放在隔離室門口', 'Brother Hai leaves an orange at the isolation-room door', '海さんは、隔離室の前にみかんを置きました'], 'data-3 trust-.02@t'),
    ]),

  E('r_kp_rain_soil', '0-7', 'any', { pov: 'epi_physician', r: 'kaoping', c: 'KHH', months: [7, 10], cast: 'kp_kao', tags: 'melioidosis typhoon soil', w: 1.8 },
    ['風把土吹起來的第七天', 'Seven days after the wind lifted the soil', '風が土を巻き上げて七日目'],
    ['颱風走後第七天，左營、楠梓陸續有人敗血症，都是有糖尿病的長輩，都說「沒有下水啊」。高醫師在牆上釘氣象圖：不是雨，是風。最大陣風的那條帶子，正好蓋過那幾個里。類鼻疽菌本來就住在這裡的土裡，風把它送進了三樓的陽台。血液培養要三天，一般抗生素沒有用，而今天急診又來了一位，手上還拿著掃帚。',
      'On the seventh day after the typhoon people in Zuoying and Nanzih begin arriving with sepsis: elderly, diabetic, and all saying "But I never went in the water." Dr Kao pins a weather chart to the wall. It isn\'t the rain, it\'s the wind. The band of strongest gusts lies right over those wards. The melioidosis bacterium has always lived in this soil, and the wind has lifted it to third-floor balconies. Cultures take three days, ordinary antibiotics do nothing, and today another patient has walked in still holding a broom.',
      '台風が去って七日目、左営と楠梓で敗血症の患者が相次ぎました。糖尿病のあるお年寄りばかりで、皆「水には入っていない」と言います。高医師は壁に気象図を貼りました。雨ではなく、風です。最も強い突風の帯が、ちょうどその里の上を通っていました。類鼻疽菌はもともとこの土地の土にいて、風が三階のベランダまで運んだのです。培養には三日、普通の抗菌薬は効きません。今日も一人、ほうきを持ったまま救急に来ました。'],
    [
      C('blind', ['發文各院：這三區的敗血症，先用對的藥，不等培養', 'Tell every hospital: for sepsis from these three districts use the right drug first; don\'t wait for cultures', '各病院に通知する。この三区の敗血症は培養を待たず、効く薬を先に使う'], ['拿掃帚的那位，十一天後走路出院', 'The one with the broom walks out eleven days later', 'ほうきの人は、十一日後に歩いて退院しました'], 'tx:21@t data+3 trust+.02@t', { sets: 'kp_kao_wind' }),
      C('mask', ['請長輩把打掃交給年輕人，戴口罩、穿雨鞋', 'Ask the elderly to leave the clearing-up to the young, in masks and boots', '片づけは若い人に任せ、マスクと長靴を着けるよう呼びかける'], ['里長廣播用台語，一天三次', 'Ward heads broadcast it in Taiwanese three times a day', '里長が台湾語で一日三回、放送しました'], 'trust+.02@t data+1 alert+.02@t', { sets: 'kp_kao_wind' }),
      C('culture', ['等培養結果再通知', 'Wait for the cultures before telling anyone', '培養の結果を待って知らせる'], ['第三天，結果是對的，也晚了', 'On the third day the answer is right, and late', '三日目、答えは正しく、そして遅すぎました'], 'data+2 trust-.03@t hcw-.01@t', { sets: 'kp_kao_late' }),
    ]),

  E('r_kp_lepto_mud', '0-7', 'any', { pov: 'investigator', r: 'kaoping', c: 'PIF KHH', months: [7, 10], cast: 'kp_muni', tags: 'leptospirosis flood volunteers', w: 1.2 },
    ['林邊，鏟泥巴的志工', 'Linbian: the volunteers in the mud', '林辺、泥をかく人たち'],
    ['屏東沿海淹了兩天，林邊的泥有膝蓋高。全國來的志工、阿兵哥、大學生，一起鏟泥巴，有人穿夾腳拖。慕妮護理長在指揮站擺了兩個箱子，一個是雨鞋，一個是她手寫的牌子：「腳有傷口，先來找我。」一位學生說他只是有點痠痛、眼睛紅。他隔天要搭遊覽車回台北，車上四十二個人。',
      'Coastal Pingtung has been under water for two days, and in Linbian the mud is knee-deep. Volunteers from all over the country, soldiers and students, are shovelling together, some in flip-flops. Head Nurse Muni has put two things at the command post: a crate of rubber boots and a hand-written sign: "Cut on your foot? See me first." One student says he is just a bit sore, and his eyes are red. Tomorrow he goes home to Taipei on a coach with forty-one others.',
      '屏東の沿岸が二日間浸水し、林辺の泥は膝まであります。全国から来たボランティア、兵士、大学生が一緒に泥をかき、ビーチサンダルの人もいます。看護師長のムニさんは本部に二つのものを置きました。長靴の箱と、手書きの札です。「足に傷のある人は、先に私のところへ」。ある学生が、少し筋肉痛で目が赤いだけだと言います。明日、四十二人乗りのバスで台北へ帰ります。'],
    [
      C('card', ['每位志工離開前發一張卡：兩週內發燒，給醫師看這張', 'Give every volunteer a card: fever within two weeks? Show this to a doctor', '帰る前に全員へカードを渡す。二週間以内に熱が出たら医師に見せて、と'], ['九天後，卡片出現在新北的一間診所', 'Nine days later one turns up in a clinic in New Taipei', '九日後、一枚が新北の診療所に現れました'], 'asc:21@r data+4 trust+.02@t', { sets: 'kp_muni_road' }),
      C('boots', ['沒有雨鞋的人，不准下泥', 'No boots, no mud', '長靴のない人は、泥に入れない'], ['有人把自己的雨鞋讓給了阿兵哥', 'Someone gives his own boots to a soldier', '自分の長靴を兵士に譲る人がいました'], 'data+1 hcw+.01@t trust+.01@t', { cost: [1, 0] }),
      C('mild', ['請學生回台北再看醫生', 'Tell the student to see a doctor in Taipei', '学生に、台北へ帰ってから受診するよう伝える'], ['台北的醫師沒有問他去過哪裡', 'The doctor in Taipei does not ask where he has been', '台北の医師は、どこへ行っていたかを聞きませんでした'], 'p(.5){trust-.03@r data-2}{data+1}'),
    ]),

  E('r_kp_donggang_king', '0-6', 'any', { pov: 'centre_director', r: 'kaoping', c: 'PIF', months: [9, 11], cast: 'kp_hai', tags: 'wangye boat ritual', w: 1.6 },
    ['東港，王船要不要燒', 'Donggang: whether to burn the boat', '東港、王船を焼くかどうか'],
    ['東港迎王，三年一科。七個角頭，八天，王船是真的木造船，造了一年多。最後一夜，全鎮的人安靜地跟著船走到海邊，凌晨點火，火起的時候，所有人放下旗子，不敲鑼、不說話，走路回家，因為王爺已經把瘟疫帶走了。海哥是第三角頭的，他輪到抬轎，也輪到值班。他把兩張班表並排放在我桌上，沒有說話。',
      'Donggang welcomes its kings once every three years: seven neighbourhoods, eight days, and a real wooden ship more than a year in the building. On the last night the whole town follows it quietly to the beach. It is lit before dawn. When the flames rise everyone lowers their banners and walks home without a gong or a word, because the kings have taken the plague away. Brother Hai belongs to one of the seven. He is due to carry a palanquin, and he is due on duty. He lays the two rotas side by side on my desk and says nothing.',
      '東港の迎王は三年に一度。七つの町組が八日間務め、王船は一年以上かけて造った本物の木造船です。最後の夜、町じゅうが静かに船について浜へ行き、夜明け前に火をつけます。炎が上がると、皆が旗を下ろし、銅鑼も鳴らさず、口もきかずに歩いて帰ります。王爺が疫病を連れ去ったからです。海さんは七つの組の一つの出身で、神輿を担ぐ番であり、当直の番でもありました。二枚の当番表を並べて私の机に置き、何も言いません。'],
    [
      C('seven', ['與七角頭共同指揮：外地人看直播，鎮民分區送船', 'Run it jointly with the seven: outsiders watch online, townspeople see the ship off by zones', '七つの組と共同で指揮する。町外の人は生配信、町民は区域ごとに船を送る'], ['我替海哥值了那一夜的班', 'I take Brother Hai\'s shift that night', 'その夜の当直は、私が海さんの代わりに入りました'], 'local+6 trust+.05@t npi:gatherings:1:10@t burn+2', { sets: 'kp_hai_kept' }),
      C('burn', ['延後迎王，船留在船廠等', 'Postpone it and keep the ship in its shed', '迎王を延期し、船は小屋で待たせる'], ['船在，祂們就還沒走，老人家這樣說', 'While the ship is here, say the old people, they have not left yet', '船があるうちは、まだ行っていない。お年寄りはそう言います'], 'npi:gatherings:2:14@t trust-.03@t local-2'),
      C('open', ['照常舉行，加派醫療站', 'Hold it as always, with extra medical posts', '例年どおり行い、救護所を増やす'], ['海邊有十二萬人，非常安靜', 'There are a hundred and twenty thousand on the beach, and it is very quiet', '浜には十二万人。とても静かでした'], 'econ+.004@t p(.4){seed+40@r}{trust+.03@t}'),
    ]),

  E('r_kp_petro_smell', '1-6', 'respiratory any', { pov: 'investigator', r: 'kaoping', c: 'KHH', tags: 'petrochemical industry school', w: 1.3 },
    ['林園，分不出是哪一種咳', 'Linyuan: which kind of cough', '林園、どちらの咳なのか'],
    ['林園國小，一個上午四十七名學生喉嚨痛、咳嗽。家長說是工廠的味道，工廠說是流感，縣市的監測車說數值正常，車是十點到的，味道是八點的事。校護姓蘇，在這裡二十年，抽屜裡有一本她自己記的簿子：日期、風向、幾個孩子。「你們要查病毒，我支持，」她說，「可是請你也看看風向這一欄。」',
      'Linyuan Primary School. In one morning forty-seven pupils have sore throats and coughs. The parents say it is the smell from the plants. The plants say it is flu. The city\'s monitoring van says the readings are normal; the van came at ten and the smell was at eight. Nurse Su has been at the school for twenty years. In her drawer is a notebook she keeps herself: date, wind, how many children. "By all means look for a virus," she says. "But please look at the wind column too."',
      '林園小学校で、午前中だけで四十七人の児童がのどの痛みと咳を訴えました。保護者は工場のにおいだと言い、工場はインフルエンザだと言い、市の測定車は数値は正常だと言います。車が来たのは十時、においがしたのは八時でした。養護教諭の蘇先生は勤続二十年。引き出しに自分でつけた記録帳があります。日付、風向き、子どもの人数。「ウイルスを調べるのは賛成です。でも、風向きの欄も見てくださいね」。'],
    [
      C('both', ['採檢體，也採空氣，把她的簿子當第一手資料', 'Sample throats and air, and treat her notebook as primary data', 'のどの検体と空気を採り、記録帳を一次資料として扱う'], ['二十年的南風，畫出來是一條很清楚的線', 'Plotted, twenty years of south wind make a very clear line', '二十年分の南風を図にすると、はっきりした線になりました'], 'data+6 trust+.05@t econ-.002@t', { sets: 'kp_su_book' }),
      C('virus', ['只驗呼吸道病毒，空氣的事轉環保單位', 'Test only for viruses and refer the air to the environment agency', 'ウイルスだけを検査し、空気の件は環境部門に回す'], ['四十七人，九個陽性，三十八個空白', 'Forty-seven tested: nine positive, thirty-eight blank', '四十七人中、陽性は九人。三十八人は空欄です'], 'data+1 trust-.02@t'),
      C('home', ['停課兩天', 'Close the school for two days', '学校を二日間休みにする'], ['孩子回家，家在同一個風向裡', 'The children go home, downwind too', '子どもたちは家に帰りました。家も、同じ風下です'], 'npi:schools:2:2@t trust-.01@t'),
    ]),

  E('r_kp_siaogang_chik', '0-5', 'vector', { pov: 'quarantine_officer', r: 'kaoping', c: 'KHH', months: [5, 11], cast: 'kp_hai', tags: 'airport chikungunya dengue', w: 1.4 },
    ['小港，走路像老人的年輕人', 'Siaogang: a young man who walked like an old one', '小港、老人のように歩く若者'],
    ['小港機場，雅加達班機。一位二十六歲的背包客走下空橋，扶著欄杆，像八十歲。發燒、手腕腫，他說是「衝浪摔的」。機場外圍兩公里內，有前鎮的老社區、有一座廢輪胎場，今天剛下過雨，三十一度。登革熱快篩陰性。海哥看著他的手腕說：「屈公。快篩驗不到這個。蚊子今天晚上就會驗到。」',
      'Siaogang airport, the Jakarta flight. A backpacker of twenty-six comes down the jet bridge holding the rail like a man of eighty. Fever, swollen wrists; he says he "fell surfing." Within two kilometres of the airport there are the old neighbourhoods of Qianzhen and a dump of used tyres, it has just rained, and it is thirty-one degrees. The dengue rapid test is negative. Brother Hai looks at the wrists. "Chikungunya. The test won\'t find it. The mosquitoes will, tonight."',
      '小港空港、ジャカルタからの便。二十六歳のバックパッカーが、八十歳のように手すりにつかまって降りてきました。発熱、手首の腫れ。本人は「サーフィンで転んだ」と言います。空港から二キロ以内に前鎮の古い住宅街と廃タイヤ置き場があり、雨上がりの三十一度です。デング熱の迅速検査は陰性。海さんは手首を見て言いました。「チクングニアだ。検査では見つからない。蚊は今夜、見つけるよ」。'],
    [
      C('net', ['採血送驗，請他這週住有紗窗的地方、擦防蚊液', 'Send blood, and have him stay behind window screens with repellent for the week', '血液を送り、一週間は網戸のある部屋で虫よけを使ってもらう'], ['他說好，然後問有沒有電梯', 'He agrees, and then asks whether there is a lift', '彼はうなずき、エレベーターはありますかと聞きました'], 'data+4 asc:10@t npi:vector:1:10@t'),
      C('tyre', ['今天就清掉那座輪胎場', 'Clear the tyre dump today', '今日のうちにタイヤ置き場を片づける'], ['三千條輪胎，每一條裡都有一圈天空', 'Three thousand tyres, a ring of sky in each', 'タイヤ三千本。どれにも、丸い空が映っていました'], 'npi:vector:3:28@t trust+.01@t', { cost: [1, 0] }),
      C('neg', ['登革熱陰性，放行', 'Dengue negative: let him go', 'デング熱は陰性。通す'], ['他在前鎮的朋友家住了四天，沒有紗窗', 'He spends four days with a friend in Qianzhen. No screens', '彼は前鎮の友人宅に四日泊まりました。網戸はありません'], 'p(.5){seed+18@t}{data-1}'),
    ]),

  E('r_kp_penghu_fireworks', '0-6', 'respiratory enteric any', { pov: 'investigator', r: 'kaoping', c: 'PEN', months: [4, 6], tags: 'penghu fireworks tourism', w: 1.4 },
    ['花火節，西瀛虹橋的十五分鐘', 'Fifteen minutes of fireworks at Magong', '花火祭り、虹の橋の十五分間'],
    ['澎湖花火節，每週兩晚，每晚十五分鐘。為了那十五分鐘，十萬人的島來了兩萬人。民宿老闆阿傑說，冬天的東北季風一吹，半年沒有客人，這兩個月就是一整年。他的早餐廚房裡有七名客人上吐下瀉，水塔昨天才換過，生蠔是今天早上的。「下一場煙火是明天，」他說，「你告訴我，我現在該打給誰？」',
      'The Penghu fireworks run two nights a week, fifteen minutes a night. For those fifteen minutes an archipelago of a hundred thousand receives twenty thousand visitors. Ah-Chieh, who runs a guest house, says that once the north-east monsoon sets in no one comes for half the year. These two months are the year. Seven of his guests are violently sick. The water tank was cleaned yesterday and the oysters came in this morning. "The next show is tomorrow," he says. "Tell me who I should be calling."',
      '澎湖の花火祭りは週に二晩、一晩十五分。その十五分のために、十万人の島へ二万人がやって来ます。民宿の主人の阿傑さんによれば、冬の季節風が吹けば半年は客が来ず、この二か月が一年のすべてだそうです。宿泊客七人が激しい嘔吐と下痢を起こしました。水槽は昨日掃除したばかり、牡蠣は今朝のものです。「次の花火は明日です。教えてください。今、誰に電話すればいいんですか」。'],
    [
      C('me', ['「打給我就對了。」先安置客人、封存生蠔、消毒', '"You already have." See to the guests, hold the oysters, disinfect', '「私でいいんです」。客を休ませ、牡蠣を保管し、消毒する'], ['隔壁三家民宿，也打來了', 'Three more guest houses ring that evening', '隣の民宿三軒からも、電話が来ました'], 'data+5 trust+.04@t econ-.001@t'),
      C('drone', ['煙火改到三個地點分流，生食暫停一週', 'Split the fireworks between three sites and stop raw seafood for a week', '花火を三か所に分け、生ものの提供を一週間止める'], ['漁民說：蚵仔可以烤，海不能烤', 'You can grill an oyster, say the fishermen, but not the sea', '漁師は言います。「牡蠣は焼ける。海は焼けない」'], 'local+2 econ-.003@t npi:gatherings:1:14@t'),
      C('after', ['明天過後再查', 'Look into it after tomorrow', '明日が終わってから調べる'], ['十五分鐘，天空非常漂亮', 'For fifteen minutes the sky is beautiful', '十五分間、空はとてもきれいでした'], 'econ+.004@t p(.6){seed+24@t trust-.03@t}'),
    ]),

  E('r_kp_qimei_night', '0-7', 'any', { pov: 'epi_physician', r: 'kaoping', c: 'PEN', cast: 'kp_kao', tags: 'island medevac night', w: 1.5 },
    ['七美，夜航燈號', 'Qimei, lights for a night landing', '七美、夜間着陸の灯り'],
    ['澎湖最南邊的七美，晚上十一點，早產的孕婦，發燒，三十一週。衛生所那位醫師是公費生，二十八歲，今天是他的第四十天。直升機可以飛，可是停機坪的夜航燈壞了一半。電話裡他沒有哭，只是一直重複生命徵象。然後我聽見背景裡有引擎聲，很多，由遠而近。他說：「高醫師，島上的人把機車都騎來了。」',
      'Qimei, the southernmost island of Penghu, eleven at night: a woman in premature labour, feverish, thirty-one weeks. The doctor at the health station is twenty-eight, posted here by scholarship, and this is his fortieth day. The helicopter can fly, but half the landing lights are out. He is not crying, only repeating the vital signs over and over. Then behind him I hear engines, many of them, coming closer. "Dr Kao," he says, "the whole island has come on their scooters."',
      '澎湖の最南端、七美。夜十一時、早産の妊婦、発熱、三十一週。衛生所の医師は公費で学んだ二十八歳で、今日が着任四十日目です。ヘリは飛べますが、着陸場の夜間灯が半分壊れています。電話の彼は泣いてはいません。ただ、バイタルサインを何度も繰り返しています。その後ろで、エンジンの音が聞こえました。たくさん、だんだん近づいてきます。「高先生、島の人が、みんなスクーターで来てくれました」。'],
    [
      C('land', ['請機車圍成圈，大燈朝內，告訴機長：看光的中間', 'Ring the pad with scooters, headlights inward, and tell the pilot: aim for the middle of the light', 'スクーターを輪に並べ、ライトを内側に向ける。機長には「光の真ん中へ」と伝える'], ['六十二盞車燈，沒有一盞晃動', 'Sixty-two headlights, and not one of them wavers', '六十二のヘッドライト。揺れる灯りは、一つもありません'], 'p(.9){trust+.06@t hcw+.04@t}{hcw-.05@t} burn+2', { sets: 'kp_kao_wind' }),
      C('stay', ['視訊陪他接生，明早再後送', 'Stay on the video while he delivers the baby; evacuate at dawn', 'ビデオでつなぎ、彼に分娩を任せる。搬送は朝にする'], ['凌晨三點十四分，我聽見一個很小的哭聲', 'At 3:14 I hear a very small cry', '午前三時十四分、とても小さな泣き声が聞こえました'], 'p(.65){trust+.04@t hcw+.03@t}{hcw-.06@t trust-.03@t} burn+3'),
      C('lamp', ['照規定，燈號不足不飛', 'By the rules: insufficient lights, no flight', '規定どおり、灯りが足りなければ飛ばない'], ['那些機車的引擎，一直沒有熄', 'The scooters keep their engines running', 'スクーターのエンジンは、ずっと止まりませんでした'], 'hcw-.04@t trust-.04@t'),
    ]),

  E('r_kp_kenting_spring', '1-6', 'respiratory contact', { pov: 'investigator', r: 'kaoping', c: 'PIF', months: [3, 4], tags: 'kenting music youth', w: 1.2 },
    ['墾丁，舞台前三公尺', 'Kenting, three metres from the stage', '墾丁、ステージの前三メートル'],
    ['四月的墾丁大街，音樂祭三天，全台灣的年輕人都南下。個案是一位鼓手，兩個晚上換了四個樂團，汗水、麥克風、共用的水壺。他很配合，配合到我有點擔心：「我可以把名字全部給你，可是有兩個人那天本來不該在那裡，一個請了病假，一個跟家人說在台北。」海浪聲很大，他要用喊的，才能說出這個祕密。',
      'Kenting\'s main street in April: a three-day music festival, and young people from all over the island. The patient is a drummer who played with four bands over two nights. Sweat, microphones, a shared water bottle. He is so cooperative that it worries me. "I can give you every name. But two of them weren\'t supposed to be there. One was on sick leave and one told the family it was Taipei." The surf is loud. He has to shout to tell me a secret.',
      '四月の墾丁大街、三日間の音楽祭に台湾じゅうの若者が集まります。患者はドラマーで、二晩で四つのバンドに参加しました。汗、マイク、回し飲みの水筒。とても協力的で、かえって心配になるほどです。「名前は全部言えます。でも二人は、本当はあそこにいちゃいけなかった。一人は病欠中、一人は家族に台北だと言ってる」。波の音が大きくて、彼は叫ばないと秘密を話せませんでした。'],
    [
      C('band', ['請他自己先通知，我只需要兩個電話號碼，不需要理由', 'Let him tell them first; I need two phone numbers and no reasons', '本人から先に伝えてもらう。必要なのは電話番号二つで、理由は要らない'], ['二十分鐘後，兩支電話都自己打來了', 'Within twenty minutes both of them ring me', '二十分後、二人とも自分から電話をくれました'], 'asc:14@r data+4 trust+.03@t', { sets: 'ask_where_not_why' }),
      C('stage', ['第三天改成草地坐票，舞台拉遠', 'Make the third day seated on the grass, with the stage set back', '三日目は芝生に座る形にし、ステージを離す'], ['鼓聲傳得比較遠，也比較慢', 'The drums carry farther, and arrive a little late', '太鼓の音は遠くまで、少し遅れて届きました'], 'npi:gatherings:1:7@t econ-.002@t trust+.01@t'),
      C('post', ['公布演出場次，請現場觀眾自行對照', 'Publish the set times and ask the audience to check', '出演時間を公表し、観客に確認してもらう'], ['有人從照片裡，認出了不該在那裡的人', 'Someone in a photograph is recognised', '写真の中の誰かが、見つけられてしまいました'], 'asc:7@r priv+4 alert+.03@r'),
    ]),

  E('r_kp_three_hospitals', '1-5', 'any', { pov: 'centre_director', r: 'kaoping', c: 'PIF', cast: 'kp_muni', tags: 'hengchun rural hospital', w: 1.4 },
    ['恆春半島，一百公里的急診', 'Hengchun: a hundred kilometres to intensive care', '恒春半島、救急まで百キロ'],
    ['恆春半島三家小醫院，總共沒有一位二十四小時的心臟科醫師。到高雄一百公里，連假時要三個小時。最南邊那家只剩四位護理師輪大夜，院長自己開救護車。院長寄來一封信，只有兩行：「主任，若貴單位再要求本院設專責病房，請附一名護理師。若無，請附一句實話。」',
      'There are three small hospitals on the Hengchun peninsula and between them not one round-the-clock cardiologist. Kaohsiung is a hundred kilometres away: three hours on a holiday weekend. The southernmost has four nurses left for nights, and its superintendent drives the ambulance. The superintendent has sent me a letter of two lines. "Director: if you again require this hospital to open a dedicated ward, please enclose one nurse. If you have none, please enclose the truth."',
      '恒春半島の小さな病院は三つ。二十四時間対応の循環器医は、合わせて一人もいません。高雄まで百キロ、連休なら三時間です。最南端の病院では夜勤の看護師が四人になり、院長が自分で救急車を運転しています。院長から二行の手紙が届きました。「主任、当院に専用病棟をまた求めるなら、看護師を一名同封してください。いないなら、本当のことを一言同封してください」。'],
    [
      C('truth', ['回信：「沒有護理師。改由三院合設一個病房，高雄負責後送。」', 'Reply: "I have no nurse. One ward between three hospitals, and Kaohsiung handles transfers."', '返信する。「看護師はいません。三院で一つの病棟とし、搬送は高雄が担います」'], ['三位院長第一次坐下來一起吃飯', 'The three superintendents sit down to dinner together for the first time', '三人の院長が、初めて一緒に食事をしました'], 'surge:28@t local+4 hcw+.03@t data+1'),
      C('nurse', ['真的附一名護理師：慕妮自願去三個月', 'Enclose a nurse after all: Muni volunteers for three months', '本当に看護師を送る。ムニさんが三か月、志願してくれた'], ['她帶著自己的咖啡豆和一張部落的電話表', 'She takes her own coffee beans and a list of village phone numbers', '彼女は自分のコーヒー豆と、部落の電話番号表を持って行きました'], 'surge:28@t trust+.04@t burn+3', { cost: [1, 0], sets: 'kp_muni_road' }),
      C('order', ['重申規定，限期設置', 'Restate the rule and set a deadline', '規定を改めて示し、期限を切る'], ['信封裡，什麼都沒有附', 'There is nothing in the envelope', '封筒には、何も同封されていませんでした'], 'local-4 hcw-.04@t surge:10@t'),
    ]),

  E('r_kp_wutai_road', '0-7', 'any', { pov: 'investigator', r: 'kaoping', c: 'PIF', cast: 'kp_muni', tags: 'indigenous rukai paiwan elder', w: 1.5 },
    ['慕妮的那條山路', 'The road Muni drives', 'ムニさんの山道'],
    ['慕妮是排灣族，開山路時搖下車窗，跟每一個彎道旁的人打招呼。部落的 vuvu，也就是阿公阿嬤，叫她「那個會打針的孩子」。她的車上有疫苗、有結核病的藥、有幫忙代買的假牙清潔錠。今天要送藥給一位搬去親戚家的 vuvu，地址寫著「舊部落上面」。導航說，這裡沒有路。慕妮說：「它說得對，這裡只有人。」',
      'Muni is Paiwan. On the mountain road she drives with the window down and greets someone at every bend. The vuvu, the grandparents, call her "the child who gives the injections." In her car are vaccines, tuberculosis medicine and somebody\'s denture tablets. Today she has medicine for a vuvu who has moved in with relatives. The address says "above the old village." The navigation says there is no road here. "It\'s right," says Muni. "There are only people."',
      'ムニさんはパイワン族です。山道では窓を開け、曲がり角ごとに誰かに挨拶します。部落のヴヴ（おじいさん、おばあさん）は、彼女を「注射をしてくれる子」と呼びます。車には、ワクチンと結核の薬と、頼まれて買った入れ歯の洗浄剤。今日は、親戚の家に移ったヴヴに薬を届けます。住所は「旧部落の上」。ナビは、ここに道はないと言います。「合ってる。ここには、人しかいないの」とムニさんは言いました。'],
    [
      C('walk', ['下車，跟著她走四十分鐘', 'Leave the car and walk forty minutes behind her', '車を降り、彼女について四十分歩く'], ['vuvu 把藥配著小米粥吞下去，給我們看空空的手心', 'The vuvu takes the pills with millet porridge and shows us two empty palms', 'ヴヴは粟のおかゆで薬を飲み、空の手のひらを見せてくれました'], 'trust+.05@t data+3 burn+1', { sets: 'kp_muni_road' }),
      C('train', ['培訓部落青年當都治關懷員，付正式薪水', 'Train and properly employ young villagers as treatment supporters', '部落の若者を服薬支援員として養成し、正規の賃金を払う'], ['慕妮列了七個名字，都是她打過針的孩子', 'Muni writes seven names. She once vaccinated every one of them', 'ムニさんは七人の名を書きました。全員、昔彼女が注射した子です'], 'trust+.05@r asc:21@t local+3', { cost: [1, 0], sets: 'kp_muni_road' }),
      C('miss', ['登記「地址不詳，未遇」', 'Record: "Address unknown, not found"', '「住所不明、不在」と記録する'], ['慕妮把車窗搖上去了', 'Muni winds up the window', 'ムニさんは、車の窓を閉めました'], 'data-3 trust-.04@t', { sets: 'kp_muni_alone' }),
    ]),

  E('r_kp_liuqiu_turtle', '1-6', 'respiratory enteric', { pov: 'investigator', r: 'kaoping', c: 'PIF', months: [5, 9], tags: 'liuqiu island ferry tourism', w: 1 },
    ['小琉球，一天七千雙蛙鞋', 'Little Liuqiu, seven thousand pairs of fins a day', '小琉球、一日七千組の足ひれ'],
    ['小琉球一萬兩千人，暑假假日一天來七千人看海龜。蛙鏡和呼吸管一組出租三輪，沖一下水就換下一位。衛生所一位醫師，今天有十九名腹瀉、六名發燒。潛店老闆把消毒桶打開給我看，裡面是滿的，水是昨天的。他說：「以前一天三十個客人，我每一支都刷。現在三百支，你教我怎麼刷。」',
      'Little Liuqiu has twelve thousand people, and on a summer holiday seven thousand more come in a day to see the turtles. A mask and snorkel goes out three times, rinsed in between. The one doctor at the health station has seen nineteen with diarrhoea and six with fever today. A dive-shop owner lifts the lid of his disinfecting tub to show me. It is full; the water is yesterday\'s. "I used to have thirty customers a day and I scrubbed every one. Now there are three hundred. You show me how."',
      '小琉球の人口は一万二千人。夏の休日には、一日七千人がウミガメを見に来ます。水中眼鏡とシュノーケルは一日三回転、さっと水で流して次の人へ。衛生所の医師は一人で、今日は下痢が十九人、発熱が六人です。ダイビング店の主人が消毒桶のふたを開けて見せました。いっぱいですが、水は昨日のものです。「前は一日三十人で、一本ずつ磨いた。今は三百本。どうやって磨くか、教えてくれよ」。'],
    [
      C('station', ['全島合設一座清洗消毒站，每組收十元', 'One shared washing station for the island, ten NT dollars a set', '島全体で一つの洗浄消毒所を設け、一組十元とする'], ['來排隊的，是平常互搶客人的七家店', 'In the queue are seven shops that usually steal each other\'s customers', '並んでいるのは、普段は客を奪い合う七軒の店です'], 'data+3 trust+.03@t econ+.001@t local+2', { cost: [1, 0] }),
      C('own', ['鼓勵自備呼吸管，船票折二十元', 'Encourage people to bring their own snorkel, with money off the ferry', 'シュノーケルの持参を勧め、船賃を割り引く'], ['東港碼頭的雜貨店，一天賣光', 'The shop at Donggang pier sells out in a day', '東港の埠頭の雑貨店では、一日で売り切れました'], 'data+1 econ+.001@t trust+.01@t'),
      C('poster', ['張貼海報，提醒加強消毒', 'Put up posters about disinfection', '消毒の徹底を促すポスターを貼る'], ['海報防水，桶子裡的水還是昨天的', 'The posters are waterproof. The water is still yesterday\'s', 'ポスターは防水です。桶の水は、昨日のままでした'], 'seed+14@t'),
    ]),

  E('r_kp_cijin_ferry', '1-5', 'any', { pov: 'investigator', r: 'kaoping', c: 'KHH', tags: 'cijin shipyard qfever harbour', w: 1 },
    ['旗津渡輪，五分鐘的對岸', 'The Cijin ferry, five minutes across', '旗津フェリー、五分の対岸'],
    ['鼓山到旗津，渡輪五分鐘，機車先上。造船廠的焊工、賣海產的阿姨、放學的孩子、港口領錢的船員，全在同一層甲板。三名不明熱的病人都說沒去過什麼地方，「就在旗津」。肝功能異常，流感陰性，登革熱陰性。其中一位在自家頂樓養了十一隻羊，另外兩位在風的下游。我以前只在書上看過 Q 熱這個字。',
      'Gushan to Cijin takes five minutes on the ferry, scooters first. Shipyard welders, women with buckets of seafood, children out of school and seamen with their pay all stand on one deck. Three patients with unexplained fever say they have been nowhere: "just Cijin." Liver tests are off, flu negative, dengue negative. One keeps eleven goats on the roof. The other two live downwind. Until now I had only seen the words "Q fever" in a book.',
      '鼓山から旗津までフェリーで五分、スクーターが先に乗ります。造船所の溶接工、海産物を売る女性、下校中の子ども、給料を受け取った船員が、同じ甲板に立っています。原因不明の発熱の患者三人は、どこへも行っていない、「旗津にいただけ」と言います。肝機能は異常、インフルエンザもデング熱も陰性。一人は自宅の屋上でヤギを十一頭飼い、ほかの二人はその風下でした。Q熱という言葉は、本でしか見たことがありません。'],
    [
      C('test', ['加驗 Q 熱與斑疹傷寒，先依經驗用藥', 'Add tests for Q fever and typhus, and start treatment on suspicion', 'Q熱と発疹チフスも検査し、疑いの段階で投薬を始める'], ['羊看著我，一點也不緊張', 'The goats look at me, quite untroubled', 'ヤギたちは、少しも慌てずに私を見ていました'], 'data+5 tx:10@t'),
      C('vet', ['請動保處一起上頂樓', 'Climb to the roof with the animal protection office', '動物保護処の人と一緒に屋上へ上がる'], ['主人先介紹羊，再介紹自己', 'The owner introduces the goats first, and then himself', '飼い主はまずヤギを紹介し、それから自分の名を言いました'], 'data+3 trust+.02@t local+1', { sets: 'one_health' }),
      C('fever', ['登革熱與流感都陰性，回家休息', 'Both tests are negative; send them home to rest', 'どちらも陰性なので、自宅で休んでもらう'], ['第四位病人，在渡輪上量體溫的那位', 'The fourth patient is the one who takes temperatures on the ferry', '四人目の患者は、フェリーで検温をしていた人でした'], 'data-3 p(.4){hcw-.02@t}'),
    ]),

  E('r_kp_tower_crane', '2-4', 'any', { pov: 'centre_director', r: 'kaoping', c: 'KHH', tags: 'container-port dockers supply', w: 1.3 },
    ['第六貨櫃中心，停下來的橋式機', 'The crane that stopped at the container terminal', '第六コンテナターミナル、止まったクレーン'],
    ['高雄港全年無休。第六貨櫃中心一組橋式機司機八人，六人確診，四台起重機停在天上。外海已經排了十一艘船，其中一艘載著我們自己訂的檢驗試劑。港務公司的經理說：「還有退休的老師傅，最年輕的六十七歲，他們說可以上去。」上去，是五十公尺的梯子，和一間一坪大的駕駛室。',
      'The port of Kaohsiung never closes. At the newest terminal six of a team of eight crane drivers have tested positive, and four gantries stand still against the sky. Eleven ships are waiting offshore. One of them carries the test kits we ordered. The port manager says: "There are the retired drivers. The youngest is sixty-seven. They say they can go up." Up means a fifty-metre ladder and a cab the size of a cupboard.',
      '高雄港は年中無休です。新しいターミナルでは、クレーン運転士の一組八人のうち六人が陽性となり、四基が空に向かって止まっています。沖には十一隻が並び、うち一隻には私たちが注文した検査試薬が積まれています。港の管理者が言いました。「引退した熟練の運転士がいます。いちばん若くて六十七歳。上がれると言っています」。上がるとは、五十メートルのはしごと、押し入れほどの運転室のことです。'],
    [
      C('old', ['請老師傅在地面用無線電帶兩名年輕人上去', 'Have the veterans guide two young drivers up by radio from the ground', '熟練者は地上から無線で、若い二人を導いてもらう'], ['「慢，慢，風來了，等三秒。」', '"Slowly. Slowly. Here\'s the wind. Count three."', '「ゆっくり、ゆっくり。風が来た。三つ数えて」'], 'econ+.004@r supply+4 hcw+.01@t', { sets: 'kp_port_voice' }),
      C('order', ['讓載試劑與藥品的船插隊', 'Move ships with kits and medicine to the front', '試薬と薬を積んだ船を先に入れる'], ['第二艘船載的是水果，已經開始熟了', 'The next ship carries fruit, already ripening', '次の船の積み荷は果物で、もう熟し始めています'], 'supply+6 econ-.004@r intl-1'),
      C('shift', ['縮短隔離，讓輕症司機提前復工', 'Shorten isolation so that drivers with mild illness can return', '隔離を短縮し、軽症の運転士に早く戻ってもらう'], ['駕駛室只有一個人，樓下的休息室有三十個', 'There is one person in the cab. There are thirty in the rest room', '運転室は一人。下の休憩室には三十人います'], 'econ+.005@r p(.4){seed+20@t}'),
    ]),

  E('r_kp_hai_logbook', '4-7', 'any', { pov: 'quarantine_officer', r: 'kaoping', cast: 'kp_hai kp_kao', c: 'KHH', tags: 'staff arc', w: 1.8 },
    ['海哥說，他要去看海', 'Brother Hai goes to look at the sea', '海さん、海を見に行く'],
    ['海哥兩個星期沒有說笑話了。上個月那艘延誤的船，他記得每一個名字；報告說「無可歸責」。昨晚他把檢疫站的鑰匙留在桌上，手機沒帶。高醫師在前鎮找，我在旗津找，凌晨四點，在防波堤盡頭看見他坐著，旁邊放著一袋橘子。他說：「那個孩子跟我說，他想吃橘子。我跟他說明天。」',
      'Brother Hai has not made a joke for two weeks. There was a ship last month that was held too long, and he remembers every name. The report said "no fault found." Last night he left the keys of the post on the desk, and his phone. Dr Kao searches Qianzhen and I search Cijin. At four in the morning I find him sitting at the end of the breakwater with a bag of oranges beside him. "The boy told me he\'d like an orange," he says. "I told him, tomorrow."',
      '海さんは二週間、冗談を言っていません。先月、待たされすぎた船がありました。彼は全員の名前を覚えています。報告書は「責任を問うべき点なし」。昨夜、検疫所の鍵を机に置き、携帯も持たずに出ました。高医師は前鎮を、私は旗津を捜し、午前四時、防波堤の先に座る彼を見つけました。そばに、みかんの袋。「あの子が、みかんを食べたいと言ったんだ。俺は、明日なと言った」。'],
    [
      C('sit', ['坐下來，剝一顆橘子，不說話，陪到天亮，再一起去見諮商師', 'Sit down, peel an orange, say nothing until dawn, and then go with him to a counsellor', '隣に座ってみかんをむき、黙って夜明けまで一緒にいる。それから二人でカウンセラーを訪ねる'], ['太陽出來的時候，他說這顆很酸', 'When the sun comes up he says this one is sour', '日が昇るころ、彼は「酸っぱいな」と言いました'], 'hcw+.05@r burn-5', { cost: [1, 0], sets: 'kp_hai_home' }),
      C('team', ['聯絡家人和全站同事，排班陪他，不讓他一個人', 'Call his family and the whole post, and take turns so that he is not alone', '家族と検疫所の全員に連絡し、交代で付き添って一人にしない'], ['輪到誰，誰就帶一種水果', 'Whoever\'s turn it is brings a different fruit', '当番の人は、毎回違う果物を持ってきます'], 'hcw+.04@r burn-3 trust+.01@t', { sets: 'kp_hai_home' }),
      C('leave', ['送他回家休息，請他下週再來', 'Drive him home and ask him to come back next week', '家まで送り、来週また来てくださいと伝える'], ['他說謝謝，說得很清楚，太清楚了', 'He thanks me very clearly. Too clearly', '彼は、とてもはっきり礼を言いました。はっきりしすぎるほどに'], 'hcw-.04@r burn+3', { sets: 'kp_hai_gone' }),
    ]),
];
