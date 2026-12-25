// Eastern Region (Hualien, Taitung with Orchid and Green Island): one long road between mountain and ocean.
// Recurring staff: Panay (Amis investigator), Director Chiang, A-Te (specimen courier). See cast.js.
import { E, C } from '../dsl.js';

export const REGIONAL_EAST = [
  E('r_ea_350km', '0-6', 'any', { pov: 'centre_director', r: 'east', cast: 'ea_chiang ea_te', tags: 'territory smallteam', w: 1.8 },
    ['三百五十公里，十二個人', 'Three hundred and fifty kilometres, twelve people', '三百五十キロに十二人'],
    ['從花蓮最北的和平到台東最南的達仁，三百五十公里，一條路，左邊是海，右邊是山。全區十二個人。今天早上同時有兩件事：北端水泥港的船員發燒，南端的小學有七個孩子長疹子。江主任，也就是我，站在地圖前面，發現我們常說的「派人過去看看」，在東部，是一整天。阿德已經發動車子，問我：「往上，還是往下？」',
      'From Heping at the northern end of Hualien to Daren at the southern end of Taitung it is three hundred and fifty kilometres: one road, the sea on the left and the mountains on the right. There are twelve of us. This morning two things happen at once. A sailor at the cement port in the north has a fever, and seven children at a school in the far south have a rash. I am Director Chiang, I stand before the map, and I realise that "send someone to have a look" means a whole day here. A-Te has the engine running. "Up," he asks, "or down?"',
      '花蓮の北端の和平から台東の南端の達仁まで三百五十キロ。道は一本、左は海、右は山です。職員は十二人。今朝、二つのことが同時に起きました。北の端のセメント港で船員が発熱し、南の端の小学校で七人の子に発疹が出たのです。江主任、つまり私は地図の前で気づきました。「誰か見に行って」は、東部では丸一日の仕事です。阿徳さんがもう車のエンジンをかけています。「上ですか、下ですか」。'],
    [
      C('down', ['往南。孩子先，船員請港口診所先看', 'South. Children first; the port clinic can see the sailor', '南へ。子どもが先。船員は港の診療所に診てもらう'], ['車過水璉，太陽才剛離開海面', 'As we pass Shuilian the sun is only just clear of the sea', '水璉を過ぎるころ、太陽はちょうど海を離れたところでした'], 'asc:10@t data+3 burn+2 p(.25){seed+6@r}'),
      C('nurse', ['教會七間國小的校護拍照與採檢，以後不用等我們', 'Teach the nurses of seven schools to photograph and swab, so that they need not wait for us', '七つの小学校の養護教諭に撮影と検体採取を教え、今後は私たちを待たなくて済むようにする'], ['第一張照片，下午一點就傳來了', 'The first photograph arrives at one that afternoon', '最初の写真は、その日の午後一時に届きました'], 'asc:30@r surv.sentinel+1 trust+.02@r', { cost: [1, 0], sets: 'ea_school_eyes' }),
      C('both', ['分兩隊，今天沒有人留守', 'Split in two and leave the office empty', '二手に分かれる。今日は留守番がいない'], ['下午三點，第三件事打來了，沒有人接', 'At three the third thing rings, and no one is there to answer', '午後三時、三つ目の電話が鳴りました。出る人はいません'], 'data+3 burn+5 p(.35){seed+10@r}'),
    ]),

  E('r_ea_scrub_ridge', '0-7', 'any', { pov: 'epi_physician', r: 'east', c: 'HUA TTT', months: [4, 9], cast: 'ea_panay', tags: 'scrub-typhus forestry', w: 1.7 },
    ['焦痂在看不見的地方', 'The eschar where he could not see', '見えない場所のかさぶた'],
    ['巡山員，四十六歲，布農族，高燒第八天，診所說是流感，又說是登革熱。巴奈是阿美族，她沒有先看病歷，先問他上週走哪一條獵徑、在哪裡坐下來吃飯糰。「草到腰還是到胸？」到胸。我請他轉過去，在肩胛骨下緣，他自己永遠看不到、太太也不好意思講的地方，有一個黑色的小痂。他很驚訝：「牠在那裡多久了？」',
      'A forest ranger of forty-six, Bunun, on his eighth day of high fever. One clinic said flu, another dengue. Panay, who is Amis, does not start with his chart. She asks which hunting trail he walked last week and where he sat down to eat his rice ball. "Was the grass up to your waist or your chest?" His chest. I ask him to turn round. Below the shoulder blade, where he could never see it and his wife was too shy to mention it, is a small black scab. He is astonished. "How long has that been there?"',
      '山の巡視員、四十六歳、ブヌン族。高熱が八日目で、ある診療所はインフルエンザ、別の診療所はデング熱と言いました。アミ族のパナイさんは、カルテより先に、先週どの猟の道を歩き、どこに座っておにぎりを食べたかを聞きます。「草は腰まで？　胸まで？」。胸まででした。後ろを向いてもらうと、肩甲骨の下、本人には見えず、奥さんも言い出しにくかった場所に、小さな黒いかさぶたがありました。「いつからあったんだろう」と、彼は驚いています。'],
    [
      C('drug', ['立刻給藥，明天早上就會退燒', 'Start the drug at once; the fever should be down by morning', 'すぐに薬を使う。明日の朝には熱が下がるはずだ'], ['隔天他坐起來，問便當有沒有肉', 'Next day he sits up and asks if there is meat in the lunch box', '翌日、彼は起き上がり、弁当に肉はあるかと聞きました'], 'tx:14@t trust+.03@t data+2', { sets: 'ea_panay_path' }),
      C('map', ['和巴奈一起，請巡山員們畫出「草到胸」的地圖', 'With Panay, ask the rangers to map where the grass is chest-high', 'パナイさんと一緒に、巡視員に「草が胸まである場所」の地図を描いてもらう'], ['地圖上的地名，一半沒有漢字', 'Half the place names on it have no Chinese characters', '地図の地名の半分には、漢字がありません'], 'data+5 trust+.04@r asc:21@r', { sets: 'ea_panay_path' }),
      C('lab', ['抽血送昆陽，等報告', 'Send blood to Kunyang and wait', '血液を昆陽に送り、結果を待つ'], ['檢體走了七個小時，病人又燒了三天', 'The specimen travels seven hours. The patient burns for three more days', '検体は七時間運ばれ、患者はさらに三日、熱に苦しみました'], 'data+1 p(.35){trust-.03@t hcw-.01@t}'),
    ]),

  E('r_ea_road_cut', '0-7', 'any', { pov: 'centre_director', r: 'east', c: 'HUA', cast: 'ea_te ea_chiang', tags: 'suhua earthquake logistics', w: 1.8 },
    ['蘇花斷了，北迴停了', 'The Suhua road is cut and the trains have stopped', '蘇花公路は寸断、鉄道も止まった'],
    ['地震後第九小時。蘇花公路斷三處，北迴線停駛，花蓮機場只剩軍機起降。試劑剩兩天，昆陽的檢體出不去，慈濟和另外三家醫院的氧氣都還可以，但沒有人知道可以多久。阿德開檢體車十四年，這條路斷過多少次他用手指數過。他把鑰匙放在我桌上：「主任，走南迴。繞一圈，十一個小時。我睡飽了。」',
      'Nine hours after the earthquake. The Suhua road is cut in three places, the northern railway has stopped, and only military aircraft are using Hualien airport. We have two days of reagents, no way to get specimens to Kunyang, and enough oxygen at Tzu Chi and three other hospitals for a time no one can state. A-Te has driven the specimen car for fourteen years and can count on his fingers how often this road has gone. He puts his key on my desk. "The southern road, Director. All the way round. Eleven hours. I\'ve slept well."',
      '地震から九時間。蘇花公路は三か所で寸断、北回線は運休、花蓮空港は軍用機だけです。試薬は残り二日分、検体は昆陽へ送れず、慈済など四つの病院の酸素はまだありますが、いつまで持つかは誰にもわかりません。阿徳さんは検体車を運転して十四年、この道が何度切れたかを指で数えられます。私の机に鍵を置きました。「主任、南回りで行きます。ぐるっと一周、十一時間。よく寝ましたから」。'],
    [
      C('drive', ['兩個人輪流開，每兩小時報一次平安', 'Two drivers taking turns, and a call every two hours', '二人で交代して運転し、二時間ごとに無事を知らせる'], ['凌晨四點，屏東楓港，他傳來一張檳榔攤的照片', 'At four in the morning he sends a photo of a roadside stall in Fenggang', '午前四時、屏東の楓港から、屋台の写真が届きました'], 'data+4 burn+2 hcw+.02@r', { sets: 'ea_te_care' }),
      C('lab', ['請軍機載來一台檢驗儀器和兩位檢驗師，以後東部自己驗', 'Fly in a machine and two technicians; from now on the east tests for itself', '軍用機で検査機器と技師二人を運び、今後は東部で検査する'], ['檢體車第一次停在停車場過夜', 'For the first time the specimen car spends the night in the car park', '検体車が、初めて駐車場で夜を越しました'], 'surv.labnet+1 data+3 local+2', { cost: [5, 1], sets: 'ea_te_care' }),
      C('go', ['時間緊，請阿德現在就走，一個人', 'There is no time; A-Te leaves now, alone', '時間がない。阿徳さんに今すぐ一人で行ってもらう'], ['他說他睡飽了。他每次都這樣說', 'He says he has slept well. He always says that', '「よく寝ました」。彼はいつもそう言います'], 'data+3 p(.3){hcw-.06@r burn+5}{burn+3}', { sets: 'ea_te_alone' }),
    ]),

  E('r_ea_ilisin', '0-6', 'any', { pov: 'centre_director', r: 'east', c: 'HUA TTT', months: [7, 8], cast: 'ea_panay', tags: 'indigenous amis harvest', w: 1.8 },
    ['豐年祭，不是表演', 'The Ilisin is not a show', '豊年祭は、見せ物ではない'],
    ['七月到八月，從台東往花蓮，阿美族的部落一個接一個舉行豐年祭，在外地工作的年輕人請假、搭夜車、一定要回來，因為年齡階層在等他們。公所來函：請「建議取消」。巴奈站在我桌前，她自己的階層今年負責扛米。「主任，」她說，「你可以叫觀光客不要來，那是辦活動。你不能叫我的弟弟不要回家，那是他是誰。」',
      'Through July and August, from Taitung north to Hualien, one Amis community after another holds its Ilisin. Young people working far away take leave and ride the night train home, because their age set is waiting. A letter from the township asks me to "recommend cancellation." Panay stands before my desk. This year her own age set carries the rice. "You can tell the tourists not to come, Director. That\'s an event. You can\'t tell my brother not to come home. That\'s who he is."',
      '七月から八月、台東から花蓮へ、アミ族の部落が順に豊年祭（イリシン）を行います。遠くで働く若者は休みを取り、夜行列車で必ず帰ってきます。年齢階級の仲間が待っているからです。郷公所から「中止の勧告を」と文書が来ました。パナイさんが机の前に立ちます。今年、彼女の階級は米を運ぶ役です。「主任、観光客に来るなとは言えます。それは行事だから。でも、弟に帰るなとは言えません。それは、彼が誰であるかということだから」。'],
    [
      C('elders', ['請各部落頭目與耆老會議決定，我們提供篩檢與床位', 'Let each community\'s elders decide, and offer tests and beds', '各部落の頭目と長老の会議に決めてもらい、検査と病床を提供する'], ['二十三個部落，二十三種做法，每一種都有人守著', 'Twenty-three communities and twenty-three ways, each with someone to keep it', '二十三の部落に、二十三通りのやり方。どれにも守る人がいます'], 'trust+.07@r local+3 uptake:14@r', { sets: 'ea_panay_path' }),
      C('closed', ['對外不開放，族人返鄉前先快篩，夜車加掛車廂', 'Close it to outsiders, test before the journey, and add carriages to the night train', '外部には公開せず、帰郷前に検査を行い、夜行列車を増結する'], ['夜車上，有人小聲練著答唱', 'On the night train someone is quietly practising the responses', '夜行列車で、誰かが小声で歌の掛け合いを練習していました'], 'trust+.04@r npi:gatherings:1:14@r econ-.003@r', { cost: [2, 0], sets: 'ea_panay_path' }),
      C('cancel', ['轉發公文，建議取消', 'Forward the letter recommending cancellation', '文書を転送し、中止を勧告する'], ['巴奈請了三天假，沒有寫理由', 'Panay takes three days\' leave and gives no reason', 'パナイさんは三日間の休暇を取りました。理由は書かれていません'], 'npi:gatherings:2:14@r trust-.06@r', { sets: 'ea_panay_gone' }),
    ]),

  E('r_ea_lanyu_season', '0-6', 'any', { pov: 'epi_physician', r: 'east', c: 'TTT', months: [2, 6], tags: 'lanyu tao island', w: 1.7 },
    ['蘭嶼，飛魚季的灘頭', 'Orchid Island, the beach in flying-fish season', '蘭嶼、飛魚の季節の浜'],
    ['飛魚季，達悟族的灘頭有許多規矩：拼板舟不能碰，外人不要站在下水的路上，發燒的人本來就不出海。我帶著一箱防護衣，站在路的正中間，還不知道自己站錯了。衛生所護理師是當地人，她把我輕輕拉到旁邊，小聲說：「醫師，等船都出去再講。說到禁區，我們比你們早了好幾百年。」島上五千人，兩位醫師，一班因風停飛的飛機。',
      'Flying-fish season. The Tao have many rules for the beach. You do not touch the plank boats, outsiders do not stand on the way down to the water, and anyone with a fever stays ashore as a matter of course. I stand squarely in the path with a crate of protective suits, not yet aware that I am in the wrong place. The nurse, who was born here, draws me gently aside. "Wait until the boats are out, Doctor. We had no-go zones some centuries before you did." Five thousand people, two doctors, and one flight, grounded by wind.',
      '飛魚の季節。タオ族の浜には多くの決まりがあります。板を組んだ舟に触れないこと、舟を出す道によそ者が立たないこと、熱のある人は漁に出ないこと。私は防護服の箱を抱え、その道の真ん中に立っていました。間違った場所にいるとも知らずに。島で生まれた看護師が、私をそっと脇へ引き寄せます。「先生、舟が全部出てからにしましょう。立入禁止区域なら、私たちのほうが何百年も先輩です」。島に五千人、医師は二人、飛行機は一便、風で欠航です。'],
    [
      C('learn', ['先聽她講完規矩，再一起決定隔離的規矩', 'Hear her rules first, then work out the isolation rules together', 'まず島の決まりを聞き、それから隔離の決まりを一緒に考える'], ['新規則的第一句，是達悟語', 'The first line of the new rules is in the Tao language', '新しい決まりの一行目は、タオ語です'], 'trust+.07@t asc:21@t data+2', { sets: 'ea_lanyu_rules' }),
      C('team', ['爭取一名長駐醫師與兩名在地護理師公費名額', 'Fight for one resident doctor and two local nursing scholarships', '常駐の医師一名と、島の看護師のための公費枠二名を求める'], ['報名的那個女孩，今年十七歲', 'The girl who applies is seventeen', '応募した女の子は、今年十七歳です'], 'surge:35@t trust+.03@t hcw+.02@t', { cost: [2, 1] }),
      C('suit', ['在灘頭先示範穿脫防護衣', 'Demonstrate the protective suits there on the beach', '浜で防護服の着脱を実演する'], ['所有人都很有禮貌地看著，沒有一艘船下水', 'Everyone watches politely. Not one boat is launched', '皆、礼儀正しく見ていました。舟は一艘も出ませんでした'], 'trust-.05@t data-1'),
    ]),

  E('r_ea_green_island', '1-6', 'any', { pov: 'investigator', r: 'east', c: 'TTT', months: [11, 3], tags: 'green-island ferry wind', w: 1.1 },
    ['綠島，停航第五天', 'Green Island, day five without a boat', '緑島、欠航五日目'],
    ['冬天，東北季風，船停航五天。綠島監獄一名管理員發燒，他每天晚上在南寮的小吃店吃飯，店裡一共四張桌子。島上三千多人，雜貨店的蔬菜剩高麗菜，大家開始互相分。我是上一班船來的，本來打算待三個小時。老闆娘把炒飯推過來：「風停之前你就是綠島人。要不要順便幫我們想，船來之前怎麼辦？」',
      'Winter, the north-east monsoon, and no boat for five days. An officer at the Green Island prison has a fever, and he eats every night at a small restaurant in Nanliao. It has four tables. There are just over three thousand on the island, the shop is down to cabbages, and people have begun to share. I came on the last boat, meaning to stay three hours. The landlady pushes a plate of fried rice towards me. "Until the wind drops you\'re an islander. So help us think. What do we do until the boat comes?"',
      '冬の北東季節風で、船は五日間欠航しています。緑島の刑務所の職員が一人、発熱しました。毎晩、南寮の食堂で夕食をとっている人です。店にはテーブルが四つ。島の人口は三千人余り、商店の野菜はキャベツだけになり、皆で分け合い始めました。私は最後の船で来て、三時間で帰るつもりでした。おかみさんがチャーハンを差し出します。「風がやむまで、あんたも島の人。船が来るまでどうするか、一緒に考えてよ」。'],
    [
      C('table', ['在黑板上，和她把四張桌子五天的客人排出來', 'Chalk up with her who sat at the four tables over five days', '黒板に、四つのテーブルの五日分の客を一緒に書き出す'], ['五十三個名字，她一個都沒忘', 'Fifty-three names, and she has not forgotten one', '五十三人の名前。彼女は一人も忘れていませんでした'], 'asc:14@t data+5 trust+.04@t'),
      C('prison', ['先和監所談分區，避免進到舍房', 'Talk first to the prison about zoning, to keep it out of the cells', 'まず刑務所と区域分けを相談し、居室に入れない'], ['典獄長說，海島上的監獄，誰是關著的？', 'On an island in winter, asks the governor, which of us is locked in?', '所長は言いました。「冬の島では、閉じ込められているのは誰でしょうね」'], 'data+3 local+2 asc:7@t'),
      C('heli', ['申請直升機把管理員送出去', 'Request a helicopter for the officer', '職員を運ぶヘリを要請する'], ['風速二十二，駕駛說不行', 'Wind twenty-two metres a second. The pilot says no', '風速二十二メートル。操縦士は無理だと言いました'], 'p(.5){hcw-.02@t}{data+1} burn+2'),
    ]),

  E('r_ea_balloon', '1-6', 'respiratory enteric', { pov: 'investigator', r: 'east', c: 'TTT', months: [7, 8], tags: 'balloon festival tourism', w: 1.1 },
    ['鹿野高台，清晨五點半', 'Luye Highland, half past five in the morning', '鹿野高台、朝五時半'],
    ['熱氣球嘉年華，清晨五點半，草地上坐了一萬人等第一顆球升起來。籃子裡一次站四個人，站得比電梯還近。昨晚的光雕音樂會有三名工作人員發燒，全縣能插管的加護病床，我記得很清楚，因為上個月才數過。瓦斯噴出火焰的聲音像巨大的嘆氣。風速員舉旗：可以飛。所有孩子都在尖叫，很開心地。',
      'The balloon festival. At half past five ten thousand people sit on the grass waiting for the first balloon. Each basket holds four, standing closer than in a lift. Three staff at last night\'s music show have fevers. I remember exactly how many intensive care beds the county has, because I counted them last month. The burner roars like an enormous sigh. The wind officer raises a flag: clear to fly. All the children scream, with joy.',
      '熱気球フェスティバル。朝五時半、草地に一万人が座り、最初の気球を待っています。かごには四人ずつ、エレベーターより近い距離で立ちます。昨夜の音楽ショーのスタッフ三人が発熱しました。県内の集中治療病床の数を、私ははっきり覚えています。先月数えたばかりだからです。バーナーの音は、大きなため息のようです。風の係が旗を上げました。飛行可。子どもたちが、うれしそうに叫んでいます。'],
    [
      C('grass', ['球照飛，草地畫格，一家一格，夜間音樂會改廣播', 'Let them fly, mark the grass in squares, one family each, and put the concert on the radio', '気球は飛ばし、草地に区画を引いて一家族一区画、夜の音楽会はラジオにする'], ['從空中看，像一張很大的棋盤', 'From the air it looks like a great chessboard', '空から見ると、大きな碁盤のようでした'], 'econ+.002@t npi:gatherings:1:21@t trust+.02@t'),
      C('beds', ['主辦單位出資，暑期增設六張後備病床', 'Have the organisers pay for six reserve beds through the summer', '主催者の負担で、夏の間、予備の病床を六床増やす'], ['那六張床，後來留了下來', 'Those six beds are still there', 'その六床は、その後も残りました'], 'surge:45@t local+3 econ-.001@t', { sets: 'ea_six_beds' }),
      C('fly', ['活動照計畫，三人隔離', 'Isolate the three and go on as planned', '三人を隔離し、予定どおり続ける'], ['一萬人下山，走同一條縣道', 'Ten thousand people go down by the same county road', '一万人が、同じ県道を下りていきます'], 'econ+.004@t p(.4){seed+26@r}'),
    ]),

  E('r_ea_ids_van', '1-6', 'any', { pov: 'investigator', r: 'east', c: 'TTT HUA', tags: 'mobile-clinic ids mountain', w: 1.4 },
    ['巡迴車停在大榕樹下', 'The mobile clinic under the banyan', 'ガジュマルの下の巡回診療車'],
    ['海端，布農族的部落，巡迴醫療車每週二停在大榕樹下。車裡有一位半退休的醫師、一位護理師、一台印表機，外加今天多出來的我。排隊的人順便曬梅子、修機車、帶孫子。老醫師看診一個人二十分鐘，十五分鐘在講別的事。報到系統顯示逾時。他說：「你們那個系統，不知道我正在問診。」',
      'Haiduan, a Bunun village. Every Tuesday the mobile clinic parks under the big banyan: one half-retired doctor, one nurse, one printer and, today, me. People in the queue dry plums, mend scooters and mind grandchildren. The old doctor gives each patient twenty minutes and spends fifteen of them on other things. The check-in system shows a time-out warning. "That system of yours," he says, "doesn\'t realise I\'m taking the history."',
      '海端のブヌン族の部落。巡回診療車は毎週火曜、大きなガジュマルの下に止まります。半ば引退した医師が一人、看護師が一人、プリンターが一台、今日は私も加わりました。並ぶ人は梅を干し、バイクを直し、孫の世話をしています。老医師は一人に二十分、うち十五分は別の話です。受付システムに時間超過の表示が出ました。「そのシステムはね、今、問診中だとわかっていないんだ」と彼は言います。'],
    [
      C('ride', ['把疫苗和篩檢搬上這台車，跟著他的節奏走', 'Load vaccines and tests into this van and keep to his pace', 'ワクチンと検査をこの車に積み、彼のペースに合わせる'], ['第十五分鐘，她說起在工地咳嗽的兒子', 'In the fifteenth minute she mentions a son with a cough on a building site', '十五分目に、彼女は工事現場で咳をしている息子の話をしました'], 'uptake:35@r data+4 trust+.05@t', { sets: 'ea_slow_clinic' }),
      C('second', ['加開第二台車，週五再來一次', 'Add a second van and come back on Fridays', '二台目を出し、金曜にも来る'], ['榕樹說不出話，但樹下的人說好', 'The people under the tree say yes', '木の下の人たちは「いいね」と言いました'], 'surge:30@r trust+.03@t', { cost: [2, 0] }),
      C('time', ['請他配合每人八分鐘的標準', 'Ask him to keep to eight minutes each', '一人八分の基準に合わせてもらう'], ['他把聽診器收進盒子：「那你需要的是別人。」', 'He puts his stethoscope in its case. "Then it\'s someone else you need"', '彼は聴診器を箱にしまいました。「それなら、ほかの人を探しなさい」'], 'data+1 trust-.04@t hcw-.02@t'),
    ]),

  E('r_ea_mission_hosp', '2-5', 'any', { pov: 'centre_director', r: 'east', tags: 'hospital charity cooperation', w: 1.3 },
    ['四家醫院，四種祈禱', 'Four hospitals, four kinds of prayer', '四つの病院、四つの祈り'],
    ['東部的醫院，有佛教團體蓋的，有長老教會、有天主教修女和神父守了六十年的，也有部立的。平常各有各的捐款人、各有各的募款餐會。今晚我請四位院長到同一張桌子，談一件事：重症全部集中到一家，其他三家把護理師借出來。沉默很久。一位八十歲的修女先開口：「我先問，誰會記得幫她們準備宵夜？」',
      'Some of the hospitals in the east were built by a Buddhist foundation, some by Presbyterians, one has been kept going for sixty years by Catholic sisters and priests, and one is run by the ministry. Each has its own donors and its own fund-raising dinners. Tonight I have all four superintendents at one table to discuss a single thing: put every critical patient in one hospital and lend it nurses from the other three. There is a long silence. A sister of eighty speaks first. "Before anything else. Who will remember to give them supper at midnight?"',
      '東部の病院には、仏教団体が建てたもの、長老派教会のもの、カトリックの修道女と神父が六十年守ってきたもの、そして国立のものがあります。寄付者も、募金の食事会も別々です。今夜、四人の院長に同じ机についてもらいました。議題は一つ。重症患者を一か所に集め、ほかの三院が看護師を貸し出すこと。長い沈黙のあと、八十歳の修道女が最初に口を開きました。「まず伺います。彼女たちの夜食は、誰が用意してくれますか」。'],
    [
      C('table', ['宵夜由我們準備。先寫下每個人的名字，再寫分工', 'We will see to supper. First write down every nurse\'s name, then who does what', '夜食は私たちが用意する。まず全員の名前を書き、それから分担を決める'], ['第一晚是素粥，第二晚是小米粽，第三晚是義大利麵', 'Vegetarian porridge the first night, millet dumplings the second, spaghetti the third', '一晩目は精進のおかゆ、二晩目は粟のちまき、三晩目はスパゲッティでした'], 'surge:35@r hcw+.05@r local+4', { sets: 'ea_four_tables' }),
      C('each', ['四家各守一種病人：重症、洗腎、孩子、其他一切', 'Give each a kind of patient: critical, dialysis, children, and everything else', '四院で患者を分ける。重症、透析、子ども、そのほか全部'], ['修女選了「其他一切」', 'The sister chooses "everything else"', '修道女が選んだのは「そのほか全部」でした'], 'surge:28@r trust+.03@r data+1', { sets: 'ea_four_tables' }),
      C('own', ['各院自行應變，區管統計床位', 'Let each manage for itself; we will count the beds', '各院に任せ、私たちは病床数を集計する'], ['表格上四個數字加起來夠，分開來都不夠', 'Added together the four numbers are enough. Apart, none of them is', '四つの数字は、足せば十分。別々では、どれも足りません'], 'data+2 hcw-.02@r'),
    ]),

  E('r_ea_taroko_guide', '0-7', 'any', { pov: 'investigator', r: 'east', c: 'HUA', tags: 'truku tourism earthquake homestay', w: 1.1 },
    ['太魯閣口的空房', 'Empty rooms at the mouth of the gorge', '太魯閣の入口の空室'],
    ['峽谷步道震後封了很久，太魯閣族的民宿老闆把房間租給修路工人，才撐過第一年。現在有人提議把這些民宿徵用為檢疫所。她帶我看房間：窗外是立霧溪，床單上有她媽媽織的紋樣。「政府每次來都說借用，」她說，「借我們的路、借我們的山、借我們的名字。這次要借多久？寫下來，我要看到日期。」',
      'The gorge trails were closed long after the earthquake, and a Truku woman kept her guest house alive through the first year by letting rooms to road crews. Now someone proposes to requisition these guest houses for quarantine. She shows me a room: the Liwu River outside the window, her mother\'s weaving pattern on the bed. "The government always says it\'s borrowing," she says. "It borrowed our road, our mountain, our name. How long this time? Write it down. I want to see a date."',
      '地震のあと、渓谷の遊歩道は長く閉ざされ、トゥルク族の民宿の主人は道路工事の作業員に部屋を貸して最初の一年をしのぎました。今度は、これらの民宿を検疫所として徴用する案が出ています。彼女は部屋を見せてくれました。窓の外は立霧渓、寝具にはお母さんの織り模様。「役所はいつも、借りるだけだと言います。道も、山も、名前も借りていきました。今度はいつまで？　書いてください。日付が見たいんです」。'],
    [
      C('date', ['寫下日期、租金、復原責任，和她一起念一遍', 'Write down the date, the rent and who restores what, and read it through with her', '日付、賃料、原状回復の責任を書き、一緒に読み上げる'], ['她在日期下面，用族語簽了名字', 'Under the date she signs in her own language', '日付の下に、彼女は自分たちの言葉で署名しました'], 'surge:35@t trust+.05@t econ+.003@t', { cost: [2, 0], sets: 'ea_dated' }),
      C('workers', ['不徵用，優先補助她繼續收修路工人', 'Do not requisition; support her to go on housing the road crews', '徴用はせず、作業員の受け入れを続けられるよう補助する'], ['路早一天通，就少一個人困在裡面', 'Every day sooner the road opens, one person fewer is stranded', '道が一日早く通れば、取り残される人が一人減ります'], 'econ+.002@t trust+.03@t local+1'),
      C('law', ['依法徵用，事後補償', 'Requisition under the law and compensate afterwards', '法に基づいて徴用し、補償は後にする'], ['「事後」是一個沒有日期的詞', '"Afterwards" is a word without a date', '「後で」は、日付のない言葉です'], 'surge:35@t trust-.06@t'),
    ]),

  E('r_ea_tb_home', '0-7', 'any', { pov: 'investigator', r: 'east', c: 'TTT HUA', cast: 'ea_panay', tags: 'tuberculosis dots elderly', w: 1.4 },
    ['巴奈每天早上七點的那杯水', 'The glass of water at seven each morning', '毎朝七時の、一杯の水'],
    ['都治，就是有人每天看著你把藥吃下去。巴奈負責的十一位結核病人，有八位在山邊。最遠的那位 faki，阿公，獨居，吃藥前要先講一段日本時代的事，再唱一句歌。疫情來了，上面說非急迫業務暫緩。「六個月的藥，」巴奈說，「停兩個禮拜，就要變成兩年的藥。他八十三歲。他沒有兩年可以重來。」',
      'Directly observed treatment means that every day someone watches you swallow the pills. Panay has eleven tuberculosis patients, eight of them along the foot of the mountains. The farthest, an old man she calls faki, lives alone. Before the pills he has to tell a story from the Japanese era and sing one line of a song. Now the epidemic is here, and word comes down to suspend non-urgent work. "Six months of medicine," says Panay. "Miss two weeks and it can become two years. He\'s eighty-three. He doesn\'t have two years to start again."',
      '服薬支援とは、毎日、誰かが薬を飲むところを見届けることです。パナイさんが受け持つ結核患者十一人のうち、八人は山沿いに住んでいます。いちばん遠い一人暮らしのファキ（おじいさん）は、薬の前に日本時代の話をし、歌を一節歌います。流行が始まり、急がない業務は延期せよと指示が来ました。「六か月の薬です」とパナイさんは言います。「二週間止まれば、二年の薬になるかもしれない。八十三歳です。やり直す二年は、ありません」。'],
    [
      C('keep', ['都治列為不可中斷業務，我也分三位', 'Declare it work that cannot stop, and take three patients myself', '服薬支援を中断できない業務とし、私も三人を受け持つ'], ['我學會了那句歌，音都不對，他很高興', 'I learn the line of the song, all wrong. He is delighted', '私もあの一節を覚えました。音は全部外れています。彼は喜びました'], 'trust+.05@r data+2 burn+2', { sets: 'ea_panay_path' }),
      C('video', ['改用視訊都治，請鄰居孩子幫忙拿手機', 'Move to video, with a neighbour\'s child holding the phone', 'ビデオでの確認に切り替え、近所の子に携帯を持ってもらう'], ['孩子現在也會講日本時代的事', 'Now the child can tell the stories too', 'その子も今では、日本時代の話ができます'], 'data+2 trust+.03@r burn-1'),
      C('pause', ['依指示暫緩，先給他兩週的藥', 'Suspend as instructed and leave him two weeks of pills', '指示どおり延期し、二週間分の薬を渡す'], ['十四天後，藥盒是滿的', 'After fourteen days the pillbox is full', '十四日後、薬箱はいっぱいのままでした'], 'burn-3 trust-.04@r data-2', { sets: 'ea_panay_gone' }),
    ]),

  E('r_ea_nanhui', '0-7', 'any', { pov: 'epi_physician', r: 'east', c: 'TTT', tags: 'nanhui transfer distance', w: 1.5 },
    ['南迴，大武的燈', 'The South Link, and the light at Dawu', '南回り、大武の灯り'],
    ['大武，往北到台東市區一小時，往南到屏東的大醫院一個半小時，中間是全台灣最長的一段沒有急救醫院的路。衛生所的夜班醫師用膠帶把一張表貼在牆上：什麼病往北、什麼病往南、什麼病在這裡就要先做。晚上十點，一位發燒的排灣族少年，抽搐，牙關很緊。表上沒有這一種。家屬全都看著醫師，醫師看著我這邊的鏡頭。',
      'From Dawu it is an hour north to Taitung City and an hour and a half south to the large hospitals of Pingtung, along the longest stretch of road in Taiwan without an emergency hospital. The night doctor at the health station has taped a chart to the wall: what goes north, what goes south, what must be done here first. At ten at night a Paiwan boy with fever is having a seizure, his jaw locked. It is not on the chart. The family all look at the doctor. The doctor looks into the camera, at me.',
      '大武から北の台東市街まで一時間、南の屏東の大病院まで一時間半。台湾で最も長い、救急病院のない道の途中です。衛生所の夜勤医は、壁に表を貼っていました。北へ送る病気、南へ送る病気、ここで先に処置する病気。夜十時、発熱したパイワン族の少年がけいれんし、歯を食いしばっています。この症状は、表にありません。家族は全員、医師を見ています。医師は、画面の私を見ました。'],
    [
      C('here', ['先在這裡止住抽搐、給第一劑抗生素，再往北', 'Stop the seizure and give the first antibiotic here, then go north', 'ここでけいれんを止め、最初の抗菌薬を投与してから北へ向かう'], ['救護車開出去的時候，全村的狗都在叫', 'Every dog in the village barks as the ambulance leaves', '救急車が出るとき、村じゅうの犬がほえました'], 'tx:7@t p(.8){trust+.05@t}{hcw-.03@t} data+2', { sets: 'ea_dawu_chart' }),
      C('meet', ['請台東派車往南，在太麻里交接', 'Have Taitung send a car south and meet at Taimali', '台東から車を出してもらい、太麻里で引き継ぐ'], ['兩輛車的燈，在海邊的彎道相遇', 'Two sets of lights meet on a bend above the sea', '二台の車の灯りが、海辺の曲がり角で出会いました'], 'trust+.03@t burn+1 hcw+.01@t p(.2){hcw-.03@t}'),
      C('scoop', ['立刻上車往北，路上再處理', 'Straight into the ambulance and north; treat on the way', 'すぐ車に乗せて北へ。処置は途中で行う'], ['一小時的路，彎道一百多個', 'An hour of road and more than a hundred bends', '一時間の道のりに、曲がり角が百以上あります'], 'p(.45){trust-.03@t hcw-.03@t}{trust+.01@t} burn+2'),
    ]),

  E('r_ea_heping_port', '0-5', 'any', { pov: 'quarantine_officer', r: 'east', c: 'HUA', cast: 'ea_te', tags: 'heping hualien port', w: 1 },
    ['和平港，水泥灰裡的船員', 'Heping Port, sailors in cement dust', '和平港、セメントの粉の中の船員'],
    ['和平工業港，只有水泥、火山灰和海。船員下船也沒有地方去，最近的便利商店要走一條砂石車的路。檢疫站在七十公里外的花蓮，我每次來，阿德就順便收附近衛生室的檢體。甲板上，緬甸籍的輪機員給我看手機照片，他太太生了，三個月前。他有點喘，說是粉塵。口罩是黑的，本來是白的。',
      'At Heping industrial port there is nothing but cement, dust and sea. Sailors who come ashore have nowhere to go; the nearest convenience store is a walk along the gravel trucks\' road. The quarantine post is seventy kilometres away in Hualien, and whenever I come A-Te picks up specimens from the village clinics along the way. On deck a Burmese engineer shows me a photo on his phone. His wife has had a baby, three months ago. He is a little breathless. The dust, he says. His mask is black. It used to be white.',
      '和平工業港にあるのは、セメントと粉じんと海だけです。船員は上陸しても行く場所がなく、いちばん近いコンビニへは砂利トラックの道を歩きます。検疫所は七十キロ離れた花蓮。私が来るたびに、阿徳さんがついでに近くの衛生室の検体を集めます。甲板で、ミャンマー人の機関士が携帯の写真を見せてくれました。三か月前に、奥さんが出産したのです。少し息が切れています。粉じんのせいだと言います。マスクは黒い。もとは白だったはずです。'],
    [
      C('xray', ['阿德，今天多載一個人：帶他去花蓮照 X 光', 'One extra passenger today, A-Te: take him to Hualien for a chest film', '阿徳さん、今日はもう一人乗せて。花蓮で胸のX線を撮ってもらう'], ['他在車上睡著了，手機還亮著', 'He falls asleep in the car with the phone still lit', '彼は車の中で眠りました。携帯の画面はついたままです'], 'data+4 trust+.03@t asc:7@t', { sets: 'ea_te_care' }),
      C('visit', ['每月第一個週一，醫師隨檢疫船期上船看診', 'On the first Monday of each month, bring a doctor aboard', '毎月第一月曜に、医師が一緒に乗船して診察する'], ['船期不一定，海也不一定，他們會等', 'Neither ships nor sea keep a schedule, but the men wait', '船も海も予定どおりにはいきません。それでも、彼らは待っています'], 'surv.border+1 trust+.02@t', { cost: [1, 0] }),
      C('mask', ['給他一盒新口罩，簽放行', 'Give him a box of new masks and sign the clearance', '新しいマスクを一箱渡し、許可に署名する'], ['下一港在七天之後', 'The next port is seven days away', '次の港は七日後です'], 'p(.4){seed+4@t intl-2}{data-1}'),
    ]),

  E('r_ea_homestay_quake', '1-6', 'respiratory', { pov: 'investigator', r: 'east', c: 'HUA', tags: 'earthquake shelter tents', w: 1.3 },
    ['餘震第一百二十次', 'The hundred and twentieth aftershock', '百二十回目の余震'],
    ['花蓮，小學體育館，隔屏一格一格。慈善團體的隔間帳很整齊，三小時就搭好，比我寫完動線圖還快。有人咳嗽，每一次餘震所有人同時坐起來，同時安靜，然後咳嗽聲又響起來。一位老先生不肯進發燒區：「那邊靠牆，」他說，「我七十年都沒有怕過病，我怕牆。」',
      'A school gymnasium in Hualien, divided by screens. The charity\'s partition tents went up in three hours, faster than I could finish the floor plan. Someone is coughing. At each aftershock everyone sits up together and falls silent together, and then the coughing begins again. An old man refuses to go to the fever zone. "It\'s beside the wall," he says. "In seventy years I\'ve never been afraid of being ill. It\'s walls I\'m afraid of."',
      '花蓮の小学校の体育館。慈善団体の間仕切りテントは三時間で整然と並びました。私が動線図を書き終えるより早く。誰かが咳をしています。余震のたびに全員が同時に起き上がり、同時に静まり、また咳が聞こえ始めます。あるおじいさんが、発熱者の区域へ行こうとしません。「あっちは壁際だ。七十年、病気を怖いと思ったことはない。怖いのは、壁だよ」。'],
    [
      C('move', ['把發燒區搬到門口，離牆最遠、風最大的地方', 'Move the fever zone to the entrance, far from the walls and full of wind', '発熱者の区域を入口に移す。壁から最も遠く、風がよく通る場所へ'], ['他第一個搬過去，還帶走兩個不敢睡的人', 'He is the first to move, and takes two who were afraid to sleep', '彼が最初に移り、眠れずにいた二人も連れて行きました'], 'trust+.04@t data+2 npi:masks:2:14@t', { sets: 'ea_open_door' }),
      C('homes', ['協調沒有受損的民宿，讓發燒的家庭先住進去', 'Find undamaged guest houses for families with fever', '被害のない民宿に協力を求め、熱のある家族に先に入ってもらう'], ['民宿老闆說，反正今年也沒有客人', 'The owner says there are no guests this year anyway', '民宿の主人は「どうせ今年は客もいないから」と言いました'], 'surge:14@t trust+.03@t econ+.001@t', { cost: [1, 0] }),
      C('rule', ['依動線圖執行，請他配合', 'Follow the floor plan and ask him to comply', '動線図どおりに行い、協力を求める'], ['他抱著棉被，坐到操場去了', 'He takes his quilt and goes to sit on the playing field', '彼は布団を抱え、校庭へ出て座りました'], 'trust-.03@t p(.3){seed+10@t}{data+1}'),
    ]),

  E('r_ea_borrowed_doctor', '3-4', 'any', { pov: 'centre_director', r: 'east', cast: 'ea_chiang', tags: 'mutual-support taipei', w: 1.3 },
    ['第一次換我們開口', 'The first time we ask', '初めて、こちらから頼む'],
    ['東部總是借人給別人。西部有地震、有塵爆、有疫情，我們都去過，因為我們知道等待是什麼感覺。今晚換我們不夠。通訊錄上五位主任，每一位我都接過他們半夜的電話。台北區說可以派六人，條件是「由本中心統一指揮」。高屏區只說：「幾點的飛機？」機位只剩一班，兩邊只能選一邊先到。',
      'The east is always lending people. When there was an earthquake in the west, or an explosion, or an epidemic, we went, because we know what it is to wait. Tonight we are the ones who are short. There are five directors in my address book, and I have taken a midnight call from every one. Taipei can send six, on condition that they "remain under this centre\'s command." Kaohsiung–Pingtung says only: "What time is the plane?" There are seats on one flight, so only one team can come first.',
      '東部はいつも人を貸す側でした。西部の地震にも、爆発事故にも、感染症にも、私たちは駆けつけました。待つ側の気持ちを知っているからです。今夜は、こちらが足りません。連絡帳のセンター長は五人、その全員の真夜中の電話を、私は受けたことがあります。台北区は六人出せるが「指揮は当センターが執る」との条件つき。高屏区はただ「飛行機は何時だ？」と言いました。座席のある便は一つだけ。先に来られるのは、どちらか一方です。'],
    [
      C('south', ['請高屏區先來，他們知道山路怎麼開', 'Bring Kaohsiung–Pingtung first; they know mountain roads', '高屏区に先に来てもらう。山道の運転を知っている'], ['他們帶了四個人，和一箱芒果', 'They bring four people and a crate of mangoes', '来たのは四人と、マンゴー一箱でした'], 'asc:14@r burn-5 hcw+.04@r', { sets: 'ea_asked' }),
      C('north', ['請台北區先來，人多，指揮的事我讓一步', 'Bring Taipei first: more hands, and I give way on command', '台北区に先に来てもらう。人数が多い。指揮の件は私が譲る'], ['他們的組長第三天說：「主任，還是你來講吧。」', 'On the third day their team leader says: "You\'d better do the talking, Director"', '三日目、向こうの班長が言いました。「主任、やはりそちらから話してください」'], 'asc:21@r burn-6 local-1 data+2', { sets: 'ea_asked' }),
      C('none', ['先不開口，我們再撐一週', 'Say nothing and hold out another week', 'まだ頼まず、あと一週間持ちこたえる'], ['十二個人裡，有三個在辦公室睡著了', 'Three of the twelve have fallen asleep in the office', '十二人のうち三人が、事務所で眠り込んでいました'], 'burn+8 hcw-.03@r seed+8@r', { sets: 'ea_chiang_alone' }),
    ]),

  E('r_ea_panay_transfer', '4-7', 'any', { pov: 'centre_director', r: 'east', cast: 'ea_panay ea_chiang ea_te', tags: 'staff arc', w: 1.8 },
    ['巴奈的兩張公文', 'Two papers on Panay\'s desk', 'パナイさんの机の二枚の文書'],
    ['巴奈的桌上有兩張公文。一張是台北的調升令，正式編制，薪水多三成，辦公室看得到一〇一。另一張是部落寫的，用族語拼音，三十幾個人簽名，只有一句話，她翻給我聽：「妳去，我們會高興。妳不去，我們也會高興。只是妳要跟我們說，藥以後誰拿來。」阿德在門口假裝修雨刷，修了二十分鐘。',
      'There are two papers on Panay\'s desk. One is a promotion to Taipei: a permanent post, thirty per cent more pay, an office with a view of Taipei 101. The other was written by the village, in Amis, with thirty-odd signatures and a single sentence. She translates it for me. "If you go we will be happy. If you stay we will be happy. Only tell us who will bring the medicine." In the doorway A-Te is pretending to mend a windscreen wiper. He has been at it for twenty minutes.',
      'パナイさんの机に、文書が二枚あります。一枚は台北への昇任辞令。正規の職で、給料は三割増し、窓から台北一〇一が見えます。もう一枚は部落から、アミ語のローマ字で書かれ、三十人余りの署名があり、文は一つだけ。彼女が訳してくれました。「行くなら、私たちはうれしい。行かなくても、うれしい。ただ、これから誰が薬を持ってくるのかを教えてほしい」。戸口では阿徳さんが、ワイパーを直すふりをしています。もう二十分も。'],
    [
      C('post', ['爭取把那個職缺搬到花蓮來', 'Fight to have the post itself moved to Hualien', 'その職そのものを花蓮に移すよう掛け合う'], ['公文來回九次。窗外看不到一〇一，看得到海', 'Nine rounds of letters. The window has no view of Taipei 101. It has the sea', '文書は九往復。窓から見えるのは台北一〇一ではなく、海です'], 'hcw+.04@r trust+.04@r data+3 pc-1', { sets: 'ea_panay_home' }),
      C('go', ['讓她去台北，請她在那裡替東部說話', 'Let her go, and speak for the east from there', '台北へ行ってもらい、東部の声を届けてもらう'], ['她帶走一張地圖，把藥的路線教給了兩個弟弟', 'She takes a map, and teaches the medicine round to two young cousins', '彼女は地図を持って行き、薬の道順を二人の若者に教えました'], 'ly+2 trust+.01@r hcw+.01@r local+2', { sets: 'ea_panay_home' }),
      C('busy', ['疫情期間人事一律凍結', 'All transfers are frozen during the epidemic', '流行中の人事異動はすべて凍結する'], ['兩張公文，她都收進了抽屜', 'She puts both papers away in the drawer', '彼女は二枚とも、引き出しにしまいました'], 'hcw-.04@r burn+3', { sets: 'ea_panay_gone' }),
    ]),
];
