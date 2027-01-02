// Taipei Region (Keelung, Taipei, New Taipei, Yilan, Kinmen, Matsu): the capital's doorstep and the outer islands.
// Recurring staff: Sister Fen (senior investigator), Hsiao-Ma (island liaison, from Matsu), Director Wei. See cast.js.
import { E, C } from '../dsl.js';

export const REGIONAL_TAIPEI = [
  E('r_tp_blue_line', '1-4', 'respiratory', { pov: 'investigator', r: 'taipei', c: 'TPE NWT', cast: 'tp_fen', tags: 'metro tracing', w: 2 },
    ['板南線，第三車廂', 'Blue Line, third carriage', '板南線、三両目'],
    ['芬姐記地址從來不記路名，只記捷運站。「早上八點零四分，府中上車，忠孝復興轉車，一路九站沒有空位。」她用紅筆在路線圖上畫一條線，畫完就停住了。同一班車，八百多個人。沒有人知道自己旁邊站的是誰，包括個案。「小張，」她說，「你告訴我，這一條線要怎麼匡？」',
      'Sister Fen never remembers street names, only metro stations. "Eight-oh-four, on at Fuzhong, change at Zhongxiao Fuxing, nine stops without a free seat." She draws the route in red and then her pen stops. More than eight hundred people on one train. No one knows who stood beside them, the patient included. "So tell me," she says, "how do you list a line like this?"',
      '芬さんは住所を道の名前ではなく、地下鉄の駅で覚えます。「朝八時四分、府中で乗車、忠孝復興で乗り換え。その間九駅、空席なし」。赤ペンで路線図に線を引き、そこで手が止まりました。同じ列車に八百人余り。隣に誰が立っていたのか、患者本人も含めて誰も知りません。「ねえ、教えて。この線の接触者を、どうやって決めるの？」'],
    [
      C('notice', ['公布車次與車廂，請乘客自主監測', 'Publish the train and carriage; ask riders to watch their health', '列車と車両を公表し、乗客に健康観察を求める'], ['八百個人會回想那個早上', 'Eight hundred people will think back to that morning', '八百人が、あの朝を思い返すことになります'], 'alert+.04@r data+2 econ-.003@r asc:7@r'),
      C('mask', ['不匡車廂，把力氣放在他坐下來吃飯的地方', 'Leave the train; put the effort where he sat down to eat', '車両は追わず、彼が座って食事をした場所に力を注ぐ'], ['芬姐點頭：「戴口罩站著的，排在後面。」', 'Sister Fen nods. "Standing and masked goes to the back of the queue."', '芬さんがうなずきます。「マスクで立っていた人は後回し」'], 'asc:14@t data+3 p(.15){seed+10@r}', { sets: 'tp_fen_trusted' }),
      C('card', ['調閱電子票證，逐一通知同車乘客', 'Use travel-card records to notify every rider', '交通カードの記録から、同乗者全員に連絡する'], ['查得到人，也查得到他們去了哪裡', 'It finds the people, and everywhere they went', '人は見つかります。行き先もすべて見つかります'], 'asc:21@r priv+7 burn+4 data+4', { cost: [2, 1] }),
    ]),

  E('r_tp_songshan', '0-5', 'any', { pov: 'quarantine_officer', r: 'taipei', c: 'TPE', tags: 'airport city', w: 1.5 },
    ['市中心的跑道', 'A runway in the city', '街の中の滑走路'],
    ['松山機場的跑道盡頭就是公寓的陽台。從飛機落地到旅客坐進計程車，最快二十二分鐘；同一班金浦來的客人，晚餐前就能走進三家餐廳。今天有一位商務客在紅外線儀前量到三十七度九，手錶不停地響。「我四點要簽約，」他說，「就在前面那棟，你從這裡看得到。」我真的看得到。',
      'The runway at Songshan ends at people\'s balconies. From landing to taxi can take twenty-two minutes, and someone off the Gimpo flight can be in three restaurants before dinner. Today a business traveller reads 37.9 at the thermal camera, and an alarm on the watch keeps sounding. "I sign a contract at four, in that building," the traveller says. "You can see it from here." I can.',
      '松山空港の滑走路の先は、もうマンションのベランダです。着陸からタクシーに乗るまで最短で二十二分。金浦から来た客は、夕食前に三軒の店に入れます。今日、赤外線カメラの前で三十七度九を示したビジネス客がいました。腕時計が鳴り続けています。「四時に契約なんです。あそこのビルで。ここから見えるでしょう」。本当に、見えました。'],
    [
      C('hold', ['請他採檢後在機場等候，我借他一間會議室視訊', 'Test and wait at the airport; I find a room for a video signing', '検体を採って空港で待機してもらい、会議室を貸してオンラインで参加してもらう'], ['契約晚了四十分鐘，還是簽了', 'The contract is signed forty minutes late', '契約は四十分遅れで成立しました'], 'data+2 trust+.01@t burn+1'),
      C('mask', ['給他口罩與衛教單，放行並追蹤', 'Give out a mask and a leaflet, let the traveller go and follow up', 'マスクと案内を渡して通し、後で追跡する'], ['二十二分鐘後，我就看不見他了', 'In twenty-two minutes he will be out of my sight', '二十二分後には、もう姿が見えなくなります'], 'econ+.002@t p(.3){seed+14@t}{data+1}'),
    ]),

  E('r_tp_keelung_rain', '0-5', 'respiratory contact enteric', { pov: 'quarantine_officer', r: 'taipei', c: 'KEE', months: [10, 4], tags: 'port cruise rain', w: 1.5 },
    ['雨都的舷梯', 'The gangway in the rain city', '雨の街のタラップ'],
    ['基隆又下雨了。港務大樓的除濕機壞了一台，通報單印出來是軟的。郵輪早上七點靠泊，船醫報告腸胃炎三人；我爬上舷梯，數了醫務室垃圾桶裡的止吐藥包裝，十九個。船公司代理撐著傘等我蓋章：「兩千四百人，九份、廟口、野柳，遊覽車都在下面發動了。」',
      'It is raining in Keelung again. One of the dehumidifiers in the port building has died and the forms come out of the printer limp. The cruise ship berthed at seven with three cases of gastroenteritis, the ship\'s doctor says. In the sick-bay bin I count nineteen anti-nausea wrappers. The agent holds an umbrella and waits for my stamp. "Two thousand four hundred people for Jiufen, the night market and Yehliu. The coaches are running."',
      '基隆は今日も雨です。港のビルの除湿機が一台壊れ、印刷した書類がふやけています。客船は朝七時に接岸し、船医の報告では胃腸炎が三人。タラップを上がり、医務室のごみ箱で吐き気止めの包装を数えると、十九個ありました。船会社の代理人が傘をさして判を待っています。「二千四百人、九份、廟口、野柳です。下でバスがもうエンジンをかけています」。'],
    [
      C('board', ['暫緩下船，逐艙問診，三小時', 'Hold everyone aboard and ask cabin by cabin: three hours', '下船を待ってもらい、客室ごとに問診する。三時間'], ['代理的傘收起來了，臉也是', 'The agent folds the umbrella, and the smile', '代理人は傘を閉じ、笑顔も閉じました'], 'data+4 econ-.004@t local-1 burn+2'),
      C('split', ['健康者下船，有症狀的樓層留船消毒', 'Let the well go ashore; keep and disinfect the affected decks', '健康な人は下船、症状の出た階は船内で消毒する'], ['廟口的攤商會記得今天有生意', 'The night market stalls will remember that there was trade today', '廟口の屋台は、今日商売ができたことを覚えているでしょう'], 'econ+.003@t p(.3){seed+15@t}{data+2}'),
      C('stamp', ['申報是三人，依申報放行', 'Three were declared; clear the ship on the declaration', '申告は三人。申告どおりに許可する'], ['垃圾桶裡的數字，我寫進自己的筆記本', 'The number from the bin goes into my own notebook', 'ごみ箱の数は、自分の手帳に書きました'], 'seed+22@t data-3'),
    ]),

  E('r_tp_kinmen_ferry', '0-4', 'any', { pov: 'quarantine_officer', r: 'taipei', c: 'KIN', tags: 'ferry border', w: 1.8 },
    ['水頭碼頭，三十分鐘的海', 'Shuitou Pier, thirty minutes of sea', '水頭埠頭、三十分の海'],
    ['從金門水頭碼頭看過去，對岸的高樓比台北還近。小三通的船一天來回，乘客裡有台商、有去看病的長輩，也有一位每週過海照顧母親的女兒。我問她旅遊史，她笑了：「我不是去旅遊，我是回家。」碼頭只有兩名檢疫官，下一班船已經看得到船頭了。',
      'From Shuitou Pier in Kinmen the towers across the water look closer than Taipei does. The mini-links ferries go back and forth all day with factory owners, elderly people off to see a doctor, and a daughter who crosses each week to look after her mother. I ask about her travel history and she smiles. "I don\'t travel. I go home." There are two of us on the pier, and the next bow is already in sight.',
      '金門の水頭埠頭から見る対岸のビルは、台北よりもずっと近くにあります。「小三通」の船は一日中行き来し、乗客は台湾系企業の経営者、診察を受けに行くお年寄り、そして毎週海を渡って母親の世話をする娘さんです。渡航歴を尋ねると、彼女は笑いました。「旅行じゃないの。家に帰っているだけ」。埠頭の検疫官は二人だけ。次の船の舳先が、もう見えています。'],
    [
      C('regular', ['為照顧者設「常客」健康紀錄，每週採檢換取快速通關', 'A health log for regular carers: weekly tests in return for quick passage', '介護で往来する人の健康手帳を作り、毎週の検査と引き換えに速やかに通す'], ['她把母親的血壓也記在同一本', 'She keeps her mother\'s blood pressure in the same book', '彼女は母親の血圧も、同じ手帳に書いています'], 'data+4 trust+.03@t local+2', { sets: 'tp_ferry_log' }),
      C('same', ['所有人一律居家檢疫，不分理由', 'Home quarantine for everyone, whatever the reason', '理由を問わず、全員に在宅検疫を求める'], ['公平，也代表她有十四天見不到母親', 'It is fair, and it keeps her from her mother for fourteen days', '公平です。そして彼女は十四日間、母親に会えません'], 'npi:screening:3:21@t trust-.02@t econ-.004@t'),
      C('help', ['向台北請求加派四人', 'Ask Taipei for four more officers', '台北に四人の増員を求める'], ['台北問：那邊一天才幾個人？', 'Taipei asks how many passengers there can possibly be', '台北は「一日に何人いるの」と聞き返します'], 'surv.border+1 burn-2', { cost: [2, 1] }),
    ]),

  E('r_tp_matsu_fog', '1-6', 'any', { pov: 'epi_physician', r: 'taipei', c: 'LIE', months: [3, 6], cast: 'tp_ma', tags: 'island medevac fog', w: 1.8 },
    ['馬祖，霧季第四天', 'Matsu, day four of the fog', '馬祖、霧の季節の四日目'],
    ['南竿機場關了四天。小馬在電話裡不用講話，我就聽得見霧笛。「檢體還在冰箱，」他說，「台馬輪今晚會開，到基隆要十個小時。縣醫院那位先生等不了十個小時。」小馬是東引人，他外公就是在這種霧裡等船的時候走的，這件事他只跟我提過一次，在第一次輪值的晚上。',
      'Nangan airport has been closed for four days. Before Hsiao-Ma says a word I can hear the foghorn. "The specimen\'s still in the fridge," he says. "The ferry sails tonight, ten hours to Keelung. The man in the county hospital doesn\'t have ten hours." Hsiao-Ma comes from Dongyin. His grandfather died in fog like this, waiting for a boat. He has told me that only once, on our first night on call.',
      '南竿空港は四日間閉鎖されたままです。シャオマーが話す前に、電話から霧笛が聞こえました。「検体はまだ冷蔵庫です。フェリーは今夜出ますが、基隆まで十時間。県立病院のあの人には、十時間がないんです」。彼は東引島の出身です。おじいさんは、こんな霧の中で船を待ちながら亡くなりました。その話は一度だけ、最初の当直の夜に聞きました。'],
    [
      C('treat', ['不等檢驗，以視訊和縣醫院醫師一起先用藥', 'Treat without waiting, by video with the county hospital doctor', '検査を待たず、県立病院の医師とビデオで相談しながら治療を始める'], ['霧散之前，我們把鏡頭開著', 'We leave the camera on until the fog lifts', '霧が晴れるまで、カメラをつけたままにします'], 'tx:14@t trust+.03@t burn+2', { sets: 'tp_ma_stayed' }),
      C('navy', ['協調海巡艦艇後送，海象六級', 'Ask the coast guard to take him out in a force-six sea', '海巡署の船で搬送する。海は荒れている'], ['艦長只問一句：能躺平嗎？', 'The captain asks one thing: can he lie flat?', '艦長の質問は一つ。「横になれますか」'], 'p(.7){trust+.04@t local+3}{hcw-.03@t burn+4}', { cost: [3, 0] }),
      C('wait', ['等明早的能見度報告', 'Wait for the visibility report in the morning', '明朝の視程の報告を待つ'], ['小馬說「好」，沒有掛電話', 'Hsiao-Ma says "all right," and does not hang up', 'シャオマーは「はい」と言い、電話を切りませんでした'], 'p(.5){trust-.04@t burn+3}{data+1}', { sets: 'tp_ma_lost' }),
    ]),

  E('r_tp_blue_tears', '0-6', 'any', { pov: 'investigator', r: 'taipei', c: 'LIE', months: [4, 6], cast: 'tp_ma', tags: 'island tourism', w: 1 },
    ['藍眼淚', 'Blue tears', '青い涙'],
    ['四月，馬祖的海會發光。一萬四千個設籍人口的島，一個週末來了四千名旅客，民宿全滿，而全縣的負壓病床用一隻手就數得完。小馬指給我看他小時候游泳的礁石，旁邊的民宿老闆娘卻問我：「你們到底是來叫大家不要來，還是來叫大家不要怕？」浪打上來，是藍色的，很安靜。',
      'In April the sea around Matsu glows. Islands with fourteen thousand registered residents receive four thousand visitors in a weekend. Every guest house is full, and you can count the county\'s negative-pressure beds on one hand. Hsiao-Ma is showing me the rocks where he swam as a boy when a landlady stops me on the pier: "Have you come to tell people not to come, or not to be afraid?" A wave breaks, blue and very quiet.',
      '四月、馬祖の海は光ります。登録人口一万四千人の島に、週末だけで四千人の観光客。民宿は満室で、県内の陰圧病床は片手で数えられます。シャオマーが子どものころ泳いだ岩場を教えてくれていると、民宿のおかみさんに聞かれました。「あなたたちは、来るなと言いに来たの。それとも、怖がるなと言いに？」。打ち寄せる波は青く、とても静かでした。'],
    [
      C('cap', ['與縣府訂每日上限，搭船前先快篩', 'Agree a daily cap with the county, with a rapid test before boarding', '県と一日の上限を決め、乗船前に迅速検査を行う'], ['少一半的客人，多一點睡得著的晚上', 'Half the guests, and a few more nights of sleep', '客は半分、眠れる夜は少し増えます'], 'local+3 econ-.004@t trust+.02@t npi:screening:2:30@t'),
      C('room', ['每家民宿留一間空房，補助房價', 'Pay every guest house to keep one room empty', '民宿ごとに一室を空けてもらい、宿泊費を補助する'], ['有人發燒時，至少有門可以關', 'If someone has a fever there is at least a door to close', '誰かが熱を出したとき、少なくとも閉める扉があります'], 'surge:30@t trust+.02@t econ+.002@t', { cost: [2, 0] }),
      C('open', ['只發衛教，不設限', 'Hand out advice and set no limits', '啓発だけにとどめ、制限はしない'], ['海一樣亮，後送名單也一樣長', 'The sea is as bright, and so is the risk', '海は同じように光り、危険も同じだけ残ります'], 'econ+.005@t p(.35){seed+12@t trust-.03@t}'),
    ]),

  E('r_tp_transfer_war', '3-4', 'respiratory', { pov: 'centre_director', r: 'taipei', cast: 'tp_wei', tags: 'hospital transfer', when: 't.hospLoad>0.5', by: 't.hospLoad', w: 2 },
    ['七家醫學中心，沒有一張床', 'Seven medical centres and not one bed', '七つの医学センター、空床はゼロ'],
    ['全國的醫學中心有三分之一在我的轄區。今晚九點，每一家都回報「滿床」。基隆那家區域醫院的急診主任在群組裡貼了一張照片：走廊上十四床，插管的那位六十一歲。我知道至少兩家留了床給自己的病人，他們也知道我知道。魏主任，也就是我，拿起電話，撥給的是二十年前的學長。',
      'A third of the country\'s medical centres are in my territory. At nine tonight every one reports full. The emergency chief of a regional hospital in Keelung posts a picture: fourteen beds in the corridor, one patient intubated, sixty-one years old. I know that at least two centers are keeping beds for their own. They know I know. They call me Director Wei. I pick up the phone and dial someone I trained under twenty years ago.',
      '全国の医学センターの三分の一が、私の管轄にあります。今夜九時、どこも「満床」と報告しました。基隆の地域病院の救急部長がグループに写真を載せます。廊下に十四床、挿管中の一人は六十一歳。少なくとも二つの病院が自院の患者のために床を残していることを、私は知っています。向こうも、私が知っていることを知っています。魏主任、つまり私は電話を取り、二十年前の先輩にかけました。'],
    [
      C('board', ['要求各院空床數每兩小時上線，全區看得見', 'Put every hospital\'s empty beds online every two hours, for all to see', '各病院の空床数を二時間ごとに公開し、区内の全員が見られるようにする'], ['學長說：你這樣，以後不好相見', 'My old senior says this will make things awkward between us', '先輩は「今後、顔を合わせにくくなるよ」と言いました'], 'data+5 surge:21@r local+1 pc-1', { sets: 'tp_wei_stood' }),
      C('favour', ['私下欠一個人情，先把那位病人送進去', 'Owe a private favour and get this one patient in', '個人的に借りを作り、まずその患者を入れてもらう'], ['今晚有一張床，明晚從頭再來', 'One bed tonight, and all over again tomorrow', '今夜は一床。明日の夜は、また一からです'], 'trust+.01@t burn+3 hcw+.01@r'),
      C('order', ['報請指揮中心徵用各院三成病房', 'Ask the command center to requisition three in ten wards', '指揮センターに各院の病室三割の徴用を求める'], ['命令很快，互信恢復得很慢', 'Orders are quick. Goodwill returns slowly', '命令は早く、信頼の回復は遅いものです'], 'surge:35@r hcw-.03@r ly-2', { cost: [6, 2] }),
    ]),

  E('r_tp_next_door', '1-4', 'any', { pov: 'centre_director', r: 'taipei', c: 'TPE', cast: 'tp_wei tp_fen', tags: 'politics ministry', w: 1.5 },
    ['走路五分鐘', 'Five minutes on foot', '歩いて五分'],
    ['別區的主任接長官電話，我是長官直接走過來。國會助理、部會參事、兩家電視台，都在走路五分鐘的範圍內。十一點，有人站在芬姐桌邊，要一份「還沒確定但可以先給」的名單。芬姐頭也沒抬：「有寫『疑似』的，出這扇門就會變成『確診』。」然後，所有人看著我。',
      'Other directors get phone calls from above. Mine walk over. Legislative aides, ministry counsellors and two television stations are all within five minutes. At eleven someone stands at Sister Fen\'s desk asking for a list that is "not confirmed, but could be shared." She does not look up. "Anything marked \'suspected\' turns into \'confirmed\' when it goes through that door." Then everyone looks at me.',
      'ほかの区管制センター長には上から電話が来ます。私のところには、上の人が歩いて来ます。議員秘書も、省庁の参事官も、テレビ局二社も、徒歩五分の範囲です。十一時、誰かが芬さんの机のそばに立ち、「未確定だが先に出せる」名簿を求めました。芬さんは顔も上げません。「『疑い』は、あの扉を出たら『確定』になりますよ」。そして、全員が私を見ました。'],
    [
      C('no', ['不給。兩點整，所有人一起拿到', 'No. Everyone gets it at two o\'clock, together', '渡さない。二時ちょうどに、全員同時に出す'], ['他會記得我的名字', 'He will remember my name', '私の名前は覚えられるでしょう'], 'data+2 cred+.02 pc-1', { sets: 'tp_wei_stood' }),
      C('brief', ['給一頁沒有個資的研判，並註明不確定之處', 'Give one page of assessment with no personal data and the doubts spelled out', '個人情報を含まない一枚の評価を渡し、不確かな点を明記する'], ['芬姐用紅筆圈了三次「可能」', 'Sister Fen circles "possibly" three times in red', '芬さんは「可能性」に三回、赤丸をつけました'], 'ly+3 data+1 burn+1'),
      C('give', ['給了，請他「僅供參考」', 'Hand it over "for reference only"', '「参考まで」と渡す'], ['晚間新聞七點整開始', 'The evening news starts at seven', '夜のニュースは七時に始まります'], 'priv+7 trust-.03@t conf+.01 data-3', { sets: 'tp_wei_bent' }),
    ]),

  E('r_tp_beitou', '1-6', 'any', { pov: 'investigator', r: 'taipei', c: 'TPE', months: [11, 3], tags: 'hot-spring legionella', w: 1.2 },
    ['北投的白煙', 'White steam over Beitou', '北投の白い湯気'],
    ['三名退伍軍人菌肺炎患者，彼此不認識，都說自己「冬天常泡湯」。北投這條街上有十四家浴池，有的百年，有的剛裝潢好。源泉是酸的，細菌不喜歡；可是老闆說溫度太高客人受不了，有幾家混了自來水，管線繞過整棟樓。我拿著採樣瓶站在更衣室門口，一位阿伯問：「小姐，今天是女湯還是男湯？」',
      'Three patients with Legionnaires\' disease who have never met all say they "often soak in winter." There are fourteen bathhouses on this street in Beitou, some a century old, some newly fitted. The spring water is acid and bacteria dislike it. But undiluted it is too hot for customers, so several places mix in tap water, piped around the whole building. I stand at a changing-room door with sampling bottles. An old man asks: "Miss, is it ladies\' or gentlemen\'s today?"',
      'レジオネラ肺炎の患者が三人。互いに面識はなく、全員が「冬はよく温泉に入る」と言います。北投のこの通りには浴場が十四軒、百年の店も改装したばかりの店もあります。源泉は酸性で、細菌は好みません。ただ熱すぎるため水道水を混ぜる店があり、その配管は建物を一周しています。採水瓶を持って脱衣所の前に立つと、おじいさんに聞かれました。「お嬢さん、今日は男湯かい、女湯かい」。'],
    [
      C('temp', ['沿管線逐點量水溫與餘氯，只停有問題的池', 'Measure heat and chlorine along the pipes; close only the pools that fail', '配管に沿って水温と残留塩素を測り、問題のある浴槽だけ止める'], ['最慢，但老店會讓我再進門', 'Slowest, but the old houses will let me in again', '最も時間がかかりますが、老舗はまた入れてくれます'], 'data+5 trust+.01@t burn+2'),
      C('street', ['整條街停業三天，一起清洗', 'Close the whole street for three days and clean together', '通り全体を三日間休業し、一斉に清掃する'], ['沒有人被點名，每個人都有損失', 'No one is singled out and everyone loses', '名指しはされず、全員が損をします'], 'econ-.004@t data+2 local+1'),
      C('list', ['先公布三名病人去過的店名', 'Publish the names of the houses the three visited', '三人が行った店の名前を先に公表する'], ['其中兩家後來驗出來是陰性', 'Two of them later test negative', 'そのうち二軒は、後の検査で陰性でした'], 'alert+.03@t econ-.006@t local-4 trust-.01@t'),
    ]),

  E('r_tp_dihua', '1-5', 'respiratory', { pov: 'investigator', r: 'taipei', c: 'TPE', fest: 'lny', tags: 'market new-year', w: 2 },
    ['迪化街的試吃盤', 'The tasting trays of Dihua Street', '迪化街の試食皿'],
    ['除夕前九天，迪化街。烏魚子在炭火上，試吃盤一格一格，牙籤用過就丟回同一個杯子。人從永樂市場一直擠到民權西路，走一百公尺要十五分鐘。個案在這裡叫賣了三天香菇，嗓子啞了，以為是喊的。隔壁攤的老闆遞給我一塊鳳梨酥：「防疫的，辛苦了。你不會是來叫我們收攤的吧？」',
      'Dihua Street, nine days before New Year\'s Eve. Mullet roe over charcoal, tasting trays, used toothpicks dropped back in one cup. The crowd stretches from Yongle Market to Minquan West Road, and a hundred metres takes a quarter of an hour. The patient spent three days here calling out the price of mushrooms, and put a sore throat down to the shouting. The next stallholder hands me a pineapple cake. "Thanks for your work. You\'re not here to close us down, are you?"',
      '大みそかの九日前、迪化街。炭火の上のからすみ、並んだ試食皿、使った爪楊枝は同じコップへ。永楽市場から民権西路まで人が詰まり、百メートル進むのに十五分かかります。患者はここで三日間、椎茸を売り声を上げて売り、のどの痛みは叫びすぎだと思っていました。隣の店主がパイナップルケーキをくれました。「防疫の人、お疲れさま。まさか店を閉めろって話じゃないよね」。'],
    [
      C('taste', ['禁止試吃，單向通行，全街戴口罩', 'No tasting, one-way flow, masks along the street', '試食を禁止し、一方通行とマスク着用にする'], ['沒有試吃的年貨大街，還算不算年貨大街', 'Without the tasting, is it still the New Year market?', '試食のない年の市は、まだ年の市でしょうか'], 'npi:gatherings:1:14@t npi:masks:3:14@t econ-.003@t trust+.01@t'),
      C('parcel', ['補助攤商改宅配，請阿嬤用電話點菜', 'Help stalls switch to delivery; let grandmothers order by phone', '宅配への切り替えを補助し、おばあさんには電話で注文してもらう'], ['芬姐替她媽媽訂了兩斤香菇', 'Sister Fen orders a kilo of mushrooms for her mother', '芬さんは母親のために椎茸を一キロ注文しました'], 'econ+.003@t npi:gatherings:2:10@t', { cost: [3, 0] }),
      C('stalls', ['只匡個案左右四攤，市集照常', 'List the four stalls on either side; the market goes on', '左右四軒だけを対象とし、市は続ける'], ['年只有一次，流感季也是', 'New Year comes once, and so does the flu season', '年に一度の正月。風邪の季節も年に一度です'], 'econ+.004@t p(.4){seed+25@r}{asc:7@t}'),
    ]),

  E('r_tp_burma_street', '1-5', 'any', { pov: 'investigator', r: 'taipei', c: 'NWT', cast: 'tp_fen', tags: 'community language', w: 1.2 },
    ['華新街的奶茶', 'Milk tea on Huaxin Street', '華新街のミルクティー'],
    ['中和華新街的早晨，招牌上緬甸文比中文大。長輩們坐在騎樓喝奶茶，一坐一上午，誰家孩子考上哪裡、誰上週從仰光回來，都在這裡說。我拿著問卷站了十分鐘，沒有人看我。芬姐走過來，拉開椅子坐下，點了兩杯奶茶。「把板子收起來，」她小聲說，「你先學會等。」',
      'Morning on Huaxin Street in Zhonghe, where the Burmese on the signs is bigger than the Chinese. The elders sit under the arcade over milk tea until noon, and here you learn whose child got into which school and who came back from Yangon last week. I stand with my questionnaire for ten minutes and nobody looks at me. Sister Fen pulls out a chair, sits down and orders two teas. "Put the clipboard away," she murmurs. "First learn to wait."',
      '中和の華新街の朝。看板のビルマ文字は中国語より大きく書かれています。お年寄りたちは軒下でミルクティーを飲みながら昼まで過ごし、誰の子がどこに受かったか、誰が先週ヤンゴンから戻ったかを話します。調査票を持って十分立っていても、誰もこちらを見ません。芬さんが椅子を引いて座り、二杯注文しました。「板をしまって」と小声で言います。「まず、待つことを覚えなさい」。'],
    [
      C('tea', ['收起問卷，喝茶，聽到中午', 'Put it away, drink the tea and listen until noon', '調査票をしまい、お茶を飲んで昼まで聞く'], ['第三杯的時候，有人說起一位咳嗽的鄰居', 'With the third glass someone mentions a neighbour with a cough', '三杯目のころ、咳をする隣人の話が出ました'], 'data+5 trust+.03@t burn+1', { sets: 'tp_fen_trusted' }),
      C('radio', ['請社區協會用緬語在群組裡代為詢問', 'Ask the community association to put the question in Burmese in its chat group', '地域の協会に、ビルマ語でグループに尋ねてもらう'], ['回覆很快，也很客氣', 'The replies are quick, and very polite', '返事は早く、とても礼儀正しいものでした'], 'data+2 comms:14@t'),
      C('list', ['直接調出近兩週入境名單逐戶敲門', 'Pull the list of recent arrivals and knock on each door', '直近二週間の入国者名簿を取り、一軒ずつ訪ねる'], ['門開了，奶茶店那邊安靜了下來', 'The doors open, and the tea shop falls silent', '扉は開き、お茶の店は静かになりました'], 'asc:10@t priv+4 trust-.03@t'),
    ]),

  E('r_tp_computex', '1-6', 'respiratory', { pov: 'centre_director', r: 'taipei', c: 'TPE', months: [5, 6], tags: 'exhibition international', w: 1.2 },
    ['南港展覽館，四萬張名牌', 'Nangang Hall, forty thousand badges', '南港展示場、四万枚の名札'],
    ['六月，全世界的科技業都在南港。四萬張名牌，一半的人昨天還在別的時區。第一天下午，三名參展者在同一場晚宴後發燒，其中一位明天要上台。主辦單位的公關說：「停一場演講，股價會動。」醫務站的護理師說：「主任，退燒藥已經被拿光了，可是只有九個人登記。」',
      'In June the whole technology industry is in Nangang: forty thousand badges, half of them worn by people who were in another time zone yesterday. On the first afternoon three exhibitors develop fevers after the same dinner. One is due on stage tomorrow. The organisers\' press officer says: "Cancel a keynote and share prices move." The first-aid nurse says: "Director, the fever tablets are all gone. Only nine people signed for them."',
      '六月、世界中のハイテク業界が南港に集まります。名札は四万枚、その半分は昨日まで別の時間帯にいた人たちです。初日の午後、同じ夕食会に出た出展者三人が発熱しました。一人は明日、登壇します。主催者の広報は言います。「基調講演を一つ止めれば、株価が動きます」。救護所の看護師は言います。「主任、解熱剤が全部なくなりました。でも名前を書いたのは九人だけです」。'],
    [
      C('open', ['現場設免費快篩與視訊講台，公開三例', 'Offer free tests and a video stage, and announce the three cases', '会場に無料検査とオンライン登壇の設備を設け、三例を公表する'], ['有人搶著當第一個遠端演講的人', 'Someone is keen to be the first to speak remotely', '最初の遠隔登壇者になりたがる人もいました'], 'intl+4 data+3 trust+.02@t', { cost: [4, 0] }),
      C('quiet', ['只通知晚宴名單，不對外說明', 'Tell only the dinner guests and say nothing publicly', '夕食会の出席者にだけ知らせ、公表はしない'], ['名單裡有十一位記者', 'There are eleven journalists on the list', '名簿には記者が十一人いました'], 'asc:7@t p(.5){cred-.04 intl-4}{econ+.003@t}'),
      C('close', ['縮短展期，明晚閉館', 'Cut the show short and close tomorrow evening', '会期を短縮し、明日の夜に閉館する'], ['飯店大廳的行李箱排成一列', 'Suitcases line up in the hotel lobby', 'ホテルのロビーにスーツケースが並びました'], 'npi:gatherings:2:14@t econ-.01@r intl-2 alert+.03@r'),
    ]),

  E('r_tp_yilan_tunnel', '1-5', 'any', { pov: 'epi_physician', r: 'taipei', c: 'ILA', tags: 'tunnel holiday referral', w: 1.3 },
    ['雪隧，回堵十九公里', 'Nineteen kilometres of queue at the tunnel', '雪山トンネル、渋滞十九キロ'],
    ['連假第三天，救護車卡在雪山隧道裡，車上是要轉往台北的重症病人。宜蘭有床，沒有那台機器；台北有機器，中間隔著十二點九公里的隧道和十九公里的車燈。救護員在無線電裡說氧氣還夠五十分鐘，語氣像在念菜單，那是他們最緊張的時候才會有的語氣。',
      'Day three of the long weekend and an ambulance is stuck in the Hsuehshan Tunnel with a critical patient bound for Taipei. Yilan has a bed but not the machine. Taipei has the machine. Between them lie 12.9 kilometres of tunnel and nineteen of brake lights. On the radio the paramedic says there are fifty minutes of oxygen left, in the tone of someone reading a menu. They only sound like that when they are frightened.',
      '連休三日目、台北へ転院する重症患者を乗せた救急車が、雪山トンネルで動けなくなりました。宜蘭には病床があり、あの機械がありません。台北には機械があります。その間に十二・九キロのトンネルと、十九キロの車の列。無線の救急隊員は、酸素はあと五十分ですと言いました。メニューを読むような口調です。本当に緊張したときだけ、ああなるのです。'],
    [
      C('police', ['請公路警察開路肩，北宜公路同步待命', 'Have highway police open the shoulder, with the mountain road on standby', '高速警察に路肩を開けてもらい、山道の北宜公路も待機させる'], ['隧道裡的車一輛一輛往旁邊靠', 'Inside the tunnel the cars pull over, one after another', 'トンネルの中で、車が一台ずつ脇へ寄っていきます'], 'p(.8){trust+.04@t}{hcw-.02@t} burn+2'),
      C('machine', ['讓機器和團隊往宜蘭來', 'Send the machine and its team to Yilan', '機械とチームを宜蘭へ向かわせる'], ['反方向的車道是空的', 'The lanes in the other direction are empty', '反対方向の車線は空いています'], 'surge:14@t hcw+.02@t trust+.02@t', { cost: [2, 0], sets: 'tp_yilan_team' }),
      C('back', ['掉頭回宜蘭，先穩定再說', 'Turn back to Yilan and stabilise first', '宜蘭へ引き返し、まず容体を安定させる'], ['在隧道裡掉頭，比聽起來難', 'Turning round in a tunnel is harder than it sounds', 'トンネルの中での転回は、思うより難しいものです'], 'p(.4){trust-.03@t hcw-.02@t}{data+1}'),
    ]),

  E('r_tp_toucheng', '0-6', 'any', { pov: 'centre_director', r: 'taipei', c: 'ILA KEE', fest: 'ghost', tags: 'ritual sea', w: 1.4 },
    ['放水燈的那一夜', 'The night the water lanterns go out', '水灯を流す夜'],
    ['農曆七月，基隆的姓氏宗親會輪值主普，水燈要在望海巷下海，火光漂得越遠越吉利；頭城的棚柱已經立起來，抹好了牛油。兩邊都來問我能不能辦。基隆的爐主說得很慢：「主任，這是當年漳泉械鬥以後，大家約好用陣頭代替打架，才有的。你要停，可以。你要先想好，用什麼來代替。」',
      'The seventh lunar month. In Keelung the clan association whose turn it is will launch the water lanterns at Wanghai Lane; the farther the flames drift, the better the luck. In Toucheng the poles for the grappling contest are already up and greased. Both ask me whether they may go ahead. The master of ceremonies in Keelung speaks slowly. "Director, this began when our ancestors agreed to compete with parades instead of killing one another. You can stop it. But first think what you will put in its place."',
      '旧暦七月。基隆では当番の姓の宗親会が、望海巷から水灯を海へ流します。炎が遠くまで漂うほど縁起がよいとされます。頭城では搶孤の柱がもう立ち、油が塗られています。どちらからも、開催してよいかと聞かれました。基隆の世話役はゆっくり話します。「主任、これは昔の争いのあと、殴り合いの代わりに行列で競おうと約束して始まったものです。止めるのは構いません。ただ、代わりに何を置くか、先に考えてください」。'],
    [
      C('sea', ['水燈照放，岸上淨空，全程直播唱名', 'Launch the lanterns, clear the shore and read the names on a live stream', '水灯は流し、岸は無人にして、名前の読み上げを生配信する'], ['每一個姓氏都在螢幕前等自己的燈', 'Every clan sits by a screen, waiting for its own lantern', 'どの姓の人も画面の前で、自分たちの灯を待っています'], 'local+4 trust+.04@t npi:gatherings:2:7@t'),
      C('half', ['限員辦理，陣頭減半，搶孤改年', 'Limit numbers, halve the parade and postpone the contest', '人数を制限し、行列は半分、搶孤は翌年に延ばす'], ['年輕選手練了一整年', 'The young climbers have trained all year', '若い選手たちは一年間練習してきました'], 'npi:gatherings:1:10@t trust-.01@t econ-.003@t'),
      C('full', ['尊重傳統，照辦', 'Respect tradition and let it go ahead', '伝統を尊重し、例年どおり行う'], ['十萬人看著火光離岸', 'A hundred thousand people watch the flames leave the shore', '十万人が、岸を離れる炎を見つめます'], 'local+3 econ+.004@t p(.4){seed+35@r}{trust+.02@t}'),
    ]),

  E('r_tp_kinmen_mite', '0-7', 'any', { pov: 'epi_physician', r: 'taipei', c: 'KIN', months: [5, 10], tags: 'scrub-typhus conscript', w: 1.2 },
    ['坑道口的焦痂', 'The eschar at the tunnel mouth', '坑道口のかさぶた'],
    ['金門的義務役士兵，高燒六天，在營區被當成流感。視訊那頭，縣立醫院的年輕醫師很著急。我請他把手電筒往下照：腋下沒有，鼠蹊沒有，襪口往上三公分，一個像菸頭燙的黑點。那個連隊上週在廢棄坑道口除草，三十一個人。「學長，」他說，「書上說這個不會人傳人，對吧？可是連長問我，要不要封營。」',
      'A conscript in Kinmen has had six days of high fever, treated in camp as flu. On the video link the young doctor at the county hospital is worried. I ask him to move the torch. Nothing in the armpits, nothing in the groin. Three centimetres above the sock line there is a black spot like a cigarette burn. His company cleared brush at an abandoned tunnel mouth last week, thirty-one of them. "The book says it doesn\'t pass between people," he says. "But the captain is asking whether to seal the camp."',
      '金門の兵士が六日間の高熱。部隊ではインフルエンザとされていました。画面の向こうで、県立病院の若い医師が焦っています。懐中電灯を動かしてもらいました。わきの下にはなし、足の付け根にもなし。靴下の線の三センチ上に、たばこの火を押しつけたような黒い点がありました。彼の中隊は先週、使われなくなった坑道の入口で草刈りをしました。三十一人です。「教科書では人から人へはうつらないんですよね。でも中隊長が、営舎を封鎖すべきかと聞くんです」。'],
    [
      C('treat', ['立即用藥，全連檢查皮膚，不封營', 'Treat at once and check every man\'s skin; no lockdown', 'すぐに投薬し、中隊全員の皮膚を調べる。封鎖はしない'], ['三十一雙襪子，找到第二個黑點', 'Thirty-one pairs of socks, and a second black spot', '三十一足の靴下を脱がせ、二つ目の黒い点が見つかりました'], 'tx:10@t data+4 trust+.02@t'),
      C('grass', ['會同防區割草、鋪路，改發長筒靴', 'Work with the garrison to cut the grass, lay paths and issue long boots', '守備隊と草を刈り、通路を整え、長靴を支給する'], ['坑道口重新看得見字了', 'You can read the slogan over the tunnel again', '坑道の入口の文字が、また読めるようになりました'], 'local+3 data+2 burn+1', { cost: [1, 0] }),
      C('seal', ['先封營三天，等檢驗', 'Seal the camp for three days until the result comes', '結果が出るまで三日間、営舎を封鎖する'], ['病人的母親從台中打來，沒有人敢接', 'The patient\'s mother calls from Taichung and no one dares answer', '台中にいる母親からの電話に、誰も出られません'], 'npi:stayhome:1:3@t trust-.03@t data-1'),
    ]),

  E('r_tp_fen_last', '4-7', 'any', { pov: 'centre_director', r: 'taipei', cast: 'tp_fen tp_wei', tags: 'staff arc', when: 'm.burn>=35', w: 2 },
    ['芬姐的路線圖', 'Sister Fen\'s metro map', '芬さんの路線図'],
    ['芬姐把那張捷運圖拆下來了。三年的紅線，密到看不見站名。她在桌上放了一張請調單，理由欄寫：「想睡覺。」全中心只有她記得每一個個案的第一句話。如果她走，下一波來的時候，我們會有一套很好的系統，和一群不知道要等奶茶涼的年輕人。',
      'Sister Fen has taken the metro map down. Three years of red lines have covered the station names. On my desk is her request for a transfer. Reason: "I would like to sleep." She is the only one here who remembers the first thing every patient said. If she leaves, the next wave will find us with an excellent system and a roomful of young people who don\'t know that you let the tea cool first.',
      '芬さんが、あの路線図を壁から外しました。三年分の赤い線で、駅名はもう見えません。机には異動願いが置かれていました。理由の欄には「眠りたい」。患者一人一人の最初の言葉を覚えているのは、彼女だけです。彼女が去れば、次の波が来たとき、ここにあるのは立派なシステムと、お茶が冷めるのを待つことを知らない若者たちです。'],
    [
      C('rest', ['准她三個月長假，職位留著，回來只帶新人', 'Three months\' leave with her post kept; then she only trains newcomers', '三か月の休暇を認め、席は残す。戻ったら新人の指導だけを任せる'], ['她把地圖捲起來，放在我桌上', 'She rolls up the map and leaves it on my desk', '彼女は地図を丸め、私の机に置きました'], 'burn-6 data+3 hcw+.03@r', { cost: [2, 0], sets: 'tp_fen_rested' }),
      C('sign', ['簽名，請她吃一頓飯', 'Sign it and take her to dinner', '署名し、食事に誘う'], ['她點了奶茶，從頭到尾沒有看手機', 'She orders milk tea and does not look at her phone once', '彼女はミルクティーを頼み、一度も携帯を見ませんでした'], 'data-3 burn-1'),
      C('beg', ['拜託她再撐一個月', 'Beg her to hold on for one more month', 'あと一か月だけと頼み込む'], ['她說好。她每次都說好', 'She says yes. She always says yes', '彼女は「はい」と言いました。いつもそう言うのです'], 'data+2 p(.5){hcw-.05@r burn+8}{burn+4}', { sets: 'tp_fen_broken' }),
    ]),
];
