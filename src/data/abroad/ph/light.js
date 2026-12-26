// Philippines — light events. Basketball courts, jeepney routes, fiesta logistics, brownouts and text brigades.
// The joke is on weather and logistics, never on people. No real company or product is named.
import { lightAuthor, C } from '../shared-a.js';

const { LT, list } = lightAuthor('ph');

LT('liga', 'brgy', { tags: 'basketball evacuation' },
  ['聯賽決賽', 'The league final', 'リーグ戦の決勝'],
  ['村際籃球聯賽的決賽原訂本週六在有頂球場舉行。球場現在住著八百位撤離居民。兩隊的教練一起來找村長：他們練了四個月。',
    'The final of the inter-barangay basketball league was fixed for Saturday at the covered court. The court now houses eight hundred evacuees. The two coaches come to the barangay captain together: they have trained for four months.',
    '村対抗バスケットボールリーグの決勝は、今週の土曜、屋根付きコートで行われる予定でした。コートには今、避難した住民が八百人暮らしています。両チームの監督が、そろって村長を訪ねてきました。四か月、練習してきたのです。'],
  [C('half', ['半場三對三，撤離的居民當觀眾', 'Half-court three-a-side, with the evacuees for a crowd', 'ハーフコートの三対三にして、避難している住民に観客になってもらう'], ['這是聯賽史上觀眾最多的一場。計分員是一位七十歲的奶奶', 'The largest crowd in the league\'s history. The scorer is a grandmother of seventy', 'リーグ史上、最も観客の多い試合になった。得点係は七十歳のおばあさんだ'], 'trust+.03 fat-.02'),
    C('street', ['封一條街來打', 'Close a street and play there', '通りを一本閉めて、そこで試合をする'], ['籃框綁在電線桿上。三輪車夫們很有風度地繞路', 'The hoop is lashed to a lamp post. The tricycle drivers make a gracious detour', 'ゴールは電柱にくくりつけた。三輪タクシーの運転手たちは、気前よく回り道をしてくれた'], 'trust+.02 fat-.01'),
    C('later', ['延期', 'Postpone it', '延期する'], ['兩隊都說對方是怕輸', 'Each team says the other is afraid of losing', 'どちらのチームも、相手は負けるのが怖いのだと言っている'], 'trust-.01')]);

LT('jeepney', 'lgu', { tags: 'tracing transport' },
  ['吉普尼司機記得', 'The jeepney driver remembers', 'ジープニーの運転手は覚えている'],
  ['疫調人員想知道一位病人上週搭過哪些車。吉普尼沒有票根、沒有刷卡。但跑那條路線的司機說：「穿黃色制服、在市場下車、每次都給二十披索要找零的那位？她星期二和星期四搭我的車。」',
    'The investigators want to know which vehicles a patient rode last week. A jeepney has no tickets and no card reader. The driver on the route says: "Yellow uniform, gets off at the market, always pays with a twenty and wants change? She rides with me on Tuesdays and Thursdays."',
    '調査員は、ある患者が先週どの車に乗ったかを知りたいと考えています。ジープニーには、切符もカードの読み取り機もありません。けれど、その路線の運転手は言います。「黄色い制服で、市場で降りて、いつも二十ペソ札でおつりをもらう人？　火曜と木曜に、私の車に乗りますよ」。'],
  [C('drivers', ['請路線協會的司機們當疫調的幫手', 'Ask the route association\'s drivers to help the investigation', '路線の組合の運転手たちに、調査を手伝ってもらう'], ['司機們還順便提供了三條八卦，與疫情無關', 'The drivers throw in three pieces of gossip unconnected with the outbreak', '運転手たちは、ついでにうわさ話を三つ教えてくれた。流行とは関係がない'], 'sim.trace+1 trust+.02 m.reach+2'),
    C('sign', ['在車上貼症狀與專線的貼紙', 'Put up a sticker with symptoms and the hotline in each vehicle', '車内に、症状と相談電話のステッカーを貼る'], ['貼紙貼在聖像與「上帝保佑此行」之間', 'The sticker goes between the holy picture and "God bless our trip"', 'ステッカーは、聖画と「神よ、この旅を守りたまえ」のあいだに貼られた'], 'sim.ascertain+.02 m.reach+2'),
    C('form', ['請乘客填聯絡單', 'Ask passengers to fill in a contact slip', '乗客に連絡先の用紙を書いてもらう'], ['車在動，筆在抖', 'The vehicle moves and the pen shakes', '車は揺れ、ペンは震える'], 'sim.trace+0.5')]);

LT('lechon', 'lgu', { tags: 'fiesta logistics' },
  ['烤乳豬的分配', 'Allocating the roast pig', '豚の丸焼きの配分'],
  ['慶典的流水席改成每個村在自己的街上擺桌。贊助的烤乳豬只有五隻，村有十一個。鎮長辦公室為此開了本月最長的一次會。',
    'The feast-day meal has been rearranged with each barangay setting tables in its own street. Five roast pigs have been donated. There are eleven barangays. The mayor\'s office holds its longest meeting of the month.',
    '祭りのごちそうは、村ごとに自分たちの通りに卓を出す形に変わりました。寄付された豚の丸焼きは五頭。村は十一あります。町長室で、今月いちばん長い会議が開かれました。'],
  [C('raffle', ['抽籤，沒抽到的村優先分烤雞', 'Draw lots, and give the barangays that lose first call on the roast chickens', 'くじ引きにして、外れた村には鶏の丸焼きを優先して配る'], ['抽籤由神父主持，沒有人敢抗議', 'The priest conducts the draw and nobody dares protest', 'くじ引きは神父が取り仕切った。抗議する人はいない'], 'trust+.02 m.coord+1'),
    C('slice', ['五隻切成十一份', 'Cut five pigs into eleven shares', '五頭を十一に切り分ける'], ['脆皮的分配又開了一次會', 'A further meeting is held on the crackling', '皮のぱりぱりした部分の配分で、もう一度会議が開かれた'], 'trust+.01'),
    C('fish', ['今年改烤魚', 'Grilled fish this year', '今年は焼き魚にする'], ['漁民很高興。賣豬的不太高興', 'The fishermen are pleased. The pig farmers less so', '漁師は喜んだ。養豚農家は、あまり喜ばなかった'], 'trust+.01 econ+.001')]);

LT('videoke', 'brgy', { tags: 'night noise' },
  ['凌晨兩點的歌聲', 'Singing at two in the morning', '午前二時の歌声'],
  ['村的防疫指揮站設在活動中心。隔壁人家的生日派對租了一台點歌機，現在是凌晨兩點，同一首抒情歌已經唱到第六遍。值班的衛生員正在核對明天的名冊。',
    'The barangay command post is in the community hall. The birthday party next door has hired a singing machine. It is two in the morning and the same ballad is on its sixth performance. The health worker on duty is checking tomorrow\'s lists.',
    '村の対策本部は、集会所に置かれています。隣の家の誕生日会がカラオケの機械を借りてきました。今は午前二時、同じバラードが六回目に入っています。当番のヘルスワーカーは、明日の名簿を確かめているところです。'],
  [C('join', ['過去唱一首，順便請他們十二點前結束', 'Go over, sing one, and ask them to finish by midnight in future', '行って一曲歌い、ついでに、これからは十二時までにと頼む'], ['她拿了九十八分。派對在掌聲中結束', 'She scores ninety-eight. The party ends in applause', '彼女は九十八点を出した。誕生日会は、拍手のうちにお開きになった'], 'trust+.02 m.front-2'),
    C('captain', ['請村長處理', 'Ask the captain to deal with it', '村長に対応を頼む'], ['村長是壽星的舅舅', 'The captain is the birthday boy\'s uncle', '村長は、誕生日の主役のおじだった'], 'm.front+1'),
    C('earplug', ['戴耳塞', 'Use earplugs', '耳せんをする'], ['第七遍', 'A seventh performance', '七回目'], 'm.front+1')]);

LT('brownout', 'chd', { tags: 'power meeting' },
  ['停電的視訊會議', 'The video meeting in a power cut', '停電中のテレビ会議'],
  ['與中央的視訊會議開到一半，全區停電。備用發電機啟動了，但只夠供應疫苗冰箱或會議室，不能兩個都開。',
    'Half-way through a video meeting with the central office the whole district loses power. The standby generator starts, and can run either the vaccine refrigerator or the meeting room, not both.',
    '中央とのテレビ会議の途中で、地区全体が停電しました。予備の発電機は動きましたが、電気を回せるのは、ワクチンの冷蔵庫か会議室のどちらか一方だけです。'],
  [C('fridge', ['當然是冰箱', 'The refrigerator, naturally', '当然、冷蔵庫に回す'], ['會議改用手機開，鏡頭裡是手電筒照著的下巴', 'The meeting continues by telephone, showing a chin lit by a torch', '会議は携帯電話で続いた。画面には、懐中電灯に照らされたあごが映っている'], 'sim.care+1 m.coord-1'),
    C('room', ['先把會開完', 'Finish the meeting first', 'まず会議を終わらせる'], ['會議的結論是：請確保冷鏈', 'The meeting concludes: please safeguard the cold chain', '会議の結論は、「コールドチェーンを確保すること」だった'], 'm.coord+1 sim.care-1'),
    C('ice', ['冰箱放冰塊，會議室開十分鐘', 'Ice in the refrigerator, and ten minutes of meeting room', '冷蔵庫には氷を入れ、会議室は十分だけ使う'], ['冰是向隔壁的魚販借的，要還', 'The ice is borrowed from the fishmonger next door, returnable', '氷は、隣の魚屋から借りた。返すことになっている'], 'm.coord+1')]);

LT('gm', 'brgy', { tags: 'texts' },
  ['群發簡訊', 'The group text', '一斉メッセージ'],
  ['村衛生員的每日回報靠簡訊。問題是預付卡的餘額：月底時，一半的人沒有餘額可以回。有位衛生員用最後一披索傳來的是：「三例。沒錢了。」',
    'The health workers report daily by text. The difficulty is prepaid credit: at the end of the month half of them have none left to reply with. One uses her last peso to send: "3 cases. No load."',
    '村のヘルスワーカーは、毎日メッセージで報告します。問題は、プリペイドの残高です。月末には、半分の人が返信できるだけの残高を持っていません。あるヘルスワーカーは、最後の一ペソでこう送ってきました。「三例。残高なし」。'],
  [C('load', ['由鎮公所每月統一儲值', 'Have the municipality top everyone up monthly', '町役場が毎月まとめてチャージする'], ['回報率回到九成。簡訊的結尾多了笑臉', 'Reporting is back to ninety per cent, and the texts end in smiley faces', '報告率は九割に戻った。メッセージの終わりには、笑顔の絵文字が付いている'], 'sim.ascertain+.03 m.reach+3 m.front-1', { cost: [1, 0] }),
    C('missed', ['約定「響一聲就掛」代表零例', 'Agree that one ring and hang up means no cases', '「ワン切りは患者ゼロ」と取り決める'], ['免費，而且很有效。直到有人真的想打電話來', 'Free, and it works. Until somebody really does want to ring', '無料で、よく機能する。誰かが本当に電話をかけたくなるまでは'], 'sim.ascertain+.02 m.reach+1'),
    C('paper', ['改回紙本', 'Go back to paper', '紙に戻す'], ['紙本要搭船', 'Paper travels by boat', '紙は船で運ばれる'], 'sim.ascertain-.02')]);

LT('white_lady', 'chd', { tags: 'haunted ward' },
  ['舊病房的白衣女子', 'The white lady of the old wing', '旧病棟の白い女'],
  ['省立醫院啟用了關閉多年的舊病房當隔離區。保全說，半夜看見走廊盡頭有穿白衣的人影在飄，拒絕再巡那一層。護理長查了班表：那是穿著全套防護衣、凌晨去倒垃圾的夜班護理師。',
    'The provincial hospital has reopened a long-closed wing as its isolation ward. The security guard reports a white figure drifting at the end of the corridor at night and declines to patrol that floor again. The head nurse checks the roster: a night nurse in full protective clothing, taking the rubbish out before dawn.',
    '州立病院は、長く閉じていた旧病棟を隔離区域として使い始めました。警備員が言います。夜中、廊下の突き当たりを白い人影が漂っていた。あの階はもう見回りたくない。看護師長が勤務表を確かめました。全身の防護服で、夜明け前にごみを捨てに行く夜勤の看護師でした。'],
  [C('name', ['在每件防護衣背後用麥克筆寫上名字', 'Write names in marker on the back of every suit', '防護服の背中に、マーカーで名前を書く'], ['保全現在會說：「晚安，麗莎護理師。」', 'The guard now says: "Good evening, Nurse Liza"', '警備員は今では、「こんばんは、リサさん」と声をかける'], 'trust+.02 m.front-2 sim.ipc+1'),
    C('light', ['修好走廊的燈', 'Mend the corridor lights', '廊下の明かりを直す'], ['燈亮了之後，大家才發現牆上那幅舊畫像', 'With the lights on, everybody notices the old portrait on the wall', '明かりがつくと、壁の古い肖像画に皆が気づいた'], 'm.front-1'),
    C('bless', ['請神父來灑聖水', 'Ask the priest to bless the wing', '神父に来てもらい、聖水をまいてもらう'], ['神父順便替夜班護理師們降福。士氣明顯提高', 'The priest blesses the night nurses while he is there. Morale visibly rises', '神父は、ついでに夜勤の看護師たちも祝福した。士気は目に見えて上がった'], 'trust+.02 m.front-2')]);

LT('pasalubong', 'dmw', { tags: 'taiwan easter-egg' },
  ['從台灣帶回來的伴手禮', 'Presents from Taiwan', '台湾からの土産'],
  ['在桃園工廠工作的村民回鄉，行李箱裡有鳳梨酥、太陽餅與一台電鍋。她在村的防疫會議上示範用電鍋蒸毛巾消毒，並教大家一句中文：「多喝水」。',
    'A villager who works in a factory in Taoyuan comes home with pineapple cakes, sun cakes and a Taiwanese electric steamer-cooker in her luggage. At the barangay meeting she shows how to steam-sterilise towels in it and teaches everyone a phrase of Chinese: "drink more water".',
    '桃園の工場で働く村の人が、帰省してきました。スーツケースの中身は、パイナップルケーキ、太陽餅、そして台湾式の電気蒸し鍋が一台。村の対策会議で、彼女はその鍋でタオルを蒸して消毒するやり方を見せ、中国語を一つ教えました。「水をたくさん飲んで」。'],
  [C('pot', ['請她教撤離所的廚房用電鍋保溫熱食', 'Ask her to show the evacuation kitchen how to keep food hot in it', '避難所の炊事場で、この鍋を使った保温のしかたを教えてもらう'], ['村長想訂十台。運費比鍋子貴', 'The captain wants ten. The freight costs more than the cookers', '村長は十台欲しがった。送料のほうが、鍋より高い'], 'sim.source+1 trust+.02 m.share+2'),
    C('phrase', ['把「多喝水」寫在補液點的牌子上', 'Write "drink more water" on the rehydration point\'s sign', '「水をたくさん飲んで」を、補水拠点の看板に書く'], ['路過的人都會唸一遍，發音各有不同', 'Everyone who passes reads it aloud, each in a different way', '通りかかる人が皆、声に出して読む。発音は人それぞれだ'], 'trust+.02 m.reach+1'),
    C('cake', ['先分鳳梨酥', 'Share out the pineapple cakes first', 'まずパイナップルケーキを分ける'], ['一盒十二塊，在場三十人。又是一次分配問題', 'Twelve to a box and thirty people present. Another problem of allocation', '一箱十二個、出席者は三十人。またしても配分の問題だ'], 'm.front-2 m.share+1')]);

LT('rooster', 'brgy', { tags: 'evacuation animals' },
  ['撤離所的公雞', 'The roosters in the evacuation centre', '避難所のおんどり'],
  ['撤離時，有人把家裡的鬥雞一起抱來了，因為那是全家最值錢的財產。現在球場的角落綁著十四隻公雞，每天凌晨四點準時叫，八百個人一起醒來。',
    'Some evacuees brought their gamecocks with them, the most valuable thing the family owns. Fourteen roosters are now tethered in a corner of the court, and at four each morning they crow on time and eight hundred people wake together.',
    '避難のとき、家の闘鶏を抱えてきた人たちがいます。一家でいちばん値打ちのある財産だからです。今、コートの隅には、おんどりが十四羽つながれています。毎朝四時きっかりに鳴き、八百人が一斉に目を覚まします。'],
  [C('coop', ['在球場外搭一個有人看守的雞棚', 'Build a guarded coop outside the court', 'コートの外に、見張り付きの鶏小屋を作る'], ['看守的人是飼主們自己排班的', 'The owners draw up the guard rota themselves', '見張りは、飼い主たちが自分で当番を組んだ'], 'trust+.03 sim.source+1 fat-.01'),
    C('cover', ['晚上用布蓋住籠子', 'Cover the cages with cloth at night', '夜は、かごに布をかぶせる'], ['改成四點半叫', 'They crow at half past four instead', '鳴くのが、四時半になった'], 'fat-.01'),
    C('accept', ['接受四點起床', 'Accept getting up at four', '四時起きを受け入れる'], ['早餐的排隊因此提早，秩序意外地好', 'The breakfast queue forms earlier and is unexpectedly orderly', '朝食の列が早くでき、思いのほか整然としている'], 'trust+.01')]);

export const LIGHT = list;
export default list;
