// United States, Canada and Guatemala, 1996 to 2000, and a coda in 2026: Cyclospora on imported raspberries.
// The story is about the comparison group: the people who did not fall ill. Middle act is a hub (three of four leads).
// Venues, shops, companies, farms and every private person stay unnamed. Facts: src/data/history/factcheck.js.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, eq, doc, table, map, links, timeline } from '../dsl.js';

const at = (lat, lon, place) => ({ lat, lon, place });
const ATLANTA = at(33.8, -84.33, T('美國亞特蘭大', 'Atlanta, United States', '米国アトランタ'));
const HOUSTON = at(29.76, -95.37, T('美國休士頓', 'Houston, United States', '米国ヒューストン'));
const TORONTO = at(43.77, -79.41, T('加拿大多倫多', 'Toronto, Canada', 'カナダ・トロント'));
const CAROLINA = at(32.85, -79.98, T('美國南卡羅來納州，查爾斯頓附近', 'Near Charleston, South Carolina', '米国サウスカロライナ州チャールストン近郊'));
const JERSEY = at(40.22, -74.76, T('美國紐澤西州', 'New Jersey, United States', '米国ニュージャージー州'));
const FLORIDA = at(26.71, -80.06, T('美國佛州棕櫚灘郡', 'Palm Beach County, Florida', '米国フロリダ州パームビーチ郡'));
const COAST = at(36.9, -121.75, T('美國加州海岸', 'The California coast', '米国カリフォルニアの海岸'));
const GUATEMALA = at(14.62, -90.52, T('瓜地馬拉', 'Guatemala', 'グアテマラ'));
const GUATEMALA97 = at(14.62, -90.52, T('瓜地馬拉，1997 年', 'Guatemala, 1997', 'グアテマラ、1997年'));
const PHILLY = at(39.95, -75.16, T('美國費城，2000 年', 'Philadelphia, 2000', '米国フィラデルフィア、2000年'));
const KAOHSIUNG = at(22.63, 120.3, T('高雄，2026 年', 'Kaohsiung, 2026', '高雄、2026年'));
const DOOR = T('看向隔壁那一桌', 'Look across at the next table', '隣のテーブルに目をやる');

export default {
  id: 'cf.raspberries-northamerica-1996', kind: 'historical', structure: 'nonlinear',
  era: { year: 1996, place: T('美國與加拿大', 'United States and Canada', '米国とカナダ'), lat: 33.8, lon: -84.33 },
  title: T('隔壁那一桌', 'The Table Next Door', '隣のテーブル'),
  subtitle: T('1996 年 5 月至 7 月，北美環孢子蟲與進口覆盆子', 'Cyclospora and imported raspberries in North America, May to July 1996', '1996年5月〜7月、北米のサイクロスポラと輸入ラズベリー'),
  teaser: T(
    '婚禮、午餐會、畢業聚餐，客人一週後開始拉肚子，一拉好幾個星期。大家都說是草莓，草莓從南到北都在挨罵，直到有人去問了隔壁房間：那邊也吃草莓，九十五個人，一個都沒事。',
    'Weddings, luncheons, graduation parties. A week later the guests fall ill, for weeks. Everybody blames the strawberries, until somebody asks the room next door. They had strawberries too. Ninety-five people. Nobody was ill.',
    '結婚式、昼食会、卒業祝い。一週間後、客たちは下痢を起こし、何週間も治りません。誰もが「イチゴだ」と責めました。隣の部屋に尋ねるまでは。そちらの九十五人もイチゴを食べ、全員、元気だったのです。'),
  pov: T('在亞特蘭大念公衛的台灣留學生，暑假到聯邦調查小組打工接電話（虛構角色）', 'A student from Taiwan with a summer job answering telephones for the federal team in Atlanta (invented)', '台湾からの留学生。夏休みに連邦の調査班で電話番のアルバイト中（架空の人物）'),
  difficulty: 3, minutes: 30, tags: ['cyclospora', 'parasite', 'foodborne', 'case-control', 'cohort', 'controls', 'traceback', 'risk-communication'],
  // proof: how solid the evidence is; voice: how fairly it was told; cake: leftovers were asked for; left and w*: the board's leads
  vars: { proof: 0, voice: 0, cake: 0, left: 3, wa: 0, wb: 0, wc: 0, wd: 0 },
  start: 'n.phone',
  nodes: {
    /* ---------- Act I: the same patient in two countries ---------- */
    'n.phone': scene(T(
      '1996 年 6 月 17 日，亞特蘭大。你的識別證上印著「臨時」，工作內容是訂會議室、影印，以及在沒有人想按的時候，按下電話的擴音鍵。\n\n二十幾個聲音從同一個喇叭擠出來。休士頓：一場商務聚會。佛州：一頓生日晚餐。紐澤西、紐約、多倫多：婚禮、午餐、又一場婚禮。\n\n每個人都說自己那邊「有一群人腹瀉，拖了好幾週，都沒有出國」。每個人都以為只有自己有。\n\n組長把麥克風按成靜音，轉頭看你：「你在抄嗎？」',
      `17 June 1996, Atlanta. The badge on your shirt says TEMPORARY. Your duties are booking the meeting room, photocopying, and pressing the loudspeaker button when nobody else wants to.\n\nTwenty-odd voices squeeze out of one small speaker. Houston: a business gathering. Florida: a birthday dinner. New Jersey, New York, Toronto: a wedding, a lunch, another wedding.\n\nEach of them says much the same. "We have a group of people with diarrhoea. It has gone on for weeks. None of them has been abroad." Each of them thought they were the only one.\n\nYour team leader mutes the microphone and turns to you. "Are you writing this down?"`,
      '1996年6月17日、アトランタ。あなたの名札には「臨時」とあります。仕事は会議室の予約、コピー、そして誰も押したがらないときに、電話のスピーカーボタンを押すこと。\n\n二十数人の声が、一つの小さなスピーカーからあふれ出します。ヒューストンは商談の集まり。フロリダは誕生日の夕食。ニュージャージー、ニューヨーク、トロントは、結婚式、昼食会、また結婚式。\n\n言うことはみな似ています。「下痢の人が何人も出て、何週間も続いている。海外へ行った人はいない」。そして誰もが、自分のところだけだと思っていました。\n\n班長がマイクを消音にして、振り向きます。「書き取ってる？」'),
    [
      pick('menus', 'n.patient', T('「有。我把每一場的菜單排成一欄一欄。」', '"Yes. I am putting the menus side by side, one column for each event."', '「はい。集まりごとに、献立を縦に並べています」'), { add: { proof: 1 } }),
      pick('labs', 'n.patient', T('「有。我想問他們，糞便檢體是用什麼方法驗的？」', '"Yes. Could I ask them how the stool samples were tested?"', '「はい。便の検体をどんな方法で調べたか、聞いてもいいですか」'), { add: { proof: 1 } }),
      pick('venues', 'n.patient', T('「有。我把餐廳列出來了，應該是廚房不乾淨。」', '"Yes. I have a list of the restaurants. It must be dirty kitchens."', '「はい。店の一覧を作りました。きっと厨房が不潔なんです」')),
    ], { mood: 'tension', show: ['x.calls'], at: ATLANTA }),
    'n.patient': scene(T(
      '下午他們給你一支電話和一張名單。第一位是五月那場婚禮的賓客。\n\n「好一點了，然後又來。好一點，又來。」話筒那頭的聲音很輕，「我瘦了好幾公斤。走到信箱要休息兩次。看了三位醫師，檢驗都說正常。我先生開始懷疑是我想太多。」\n\n你看著問卷。上面只有格子，沒有一格可以填「我相信您」。',
      `In the afternoon they give you a telephone and a list. The first name was a guest at a wedding in May.\n\n"It gets better and then it comes back. Better, and then back." The voice is very faint. "I have lost a lot of weight. I have to rest twice on the way to the letter box. I have seen three doctors, and every test says normal. My husband has begun to think it is all in my head."\n\nYou look at the questionnaire. It is made of boxes. None of them says "I believe you".`,
      '午後、電話機と名簿を渡されました。一人目は、5月の結婚式に出た人です。\n\n「よくなったと思うと、また戻るんです。よくなって、また」。受話器の声はとても小さい。「ずいぶん痩せました。郵便受けまで歩くのに、二回休みます。お医者さんを三人回って、検査はどれも正常。夫は、気のせいじゃないかと言い始めました」\n\nあなたは調査票を見ます。並んでいるのは四角い欄だけ。「あなたを信じます」と書き込める欄はありません。'),
    [
      pick('believe', 'd.lab', T('先放下問卷：「不是您想太多。您是這週第九位這樣告訴我們的人。」', 'Put the form down first. "It is not in your head. You are the ninth person to tell us this week."', 'まず調査票を置く。「気のせいではありません。今週、同じことを話してくださった方は、あなたで九人目です」'), { add: { voice: 1 } }),
      pick('freezer', 'd.lab', T('「冰箱或冷凍庫裡，還有婚禮剩下的東西嗎？請先不要丟。」', '"Is anything from the wedding left in your refrigerator or freezer? Please do not throw it away."', '「冷蔵庫か冷凍庫に、式の残り物はありませんか。どうか捨てないでください」'), { set: { cake: 1 } }),
      pick('which', 'd.lab', T('「那三次檢驗，單子上寫的是驗什麼？能不能念給我聽？」', '"Those three tests. What exactly was ordered? Could you read me the slip?"', '「その三回の検査は、何を調べるものでしたか。用紙を読んでいただけますか」'), { add: { proof: 1 } }),
    ], { mood: 'elegy', at: ATLANTA }),
    'd.lab': deduce('single', T('三次檢驗都「正常」，病人卻病了好幾週。最可能的原因是什麼？', 'Three tests came back "normal", yet the patient has been ill for weeks. What is the likeliest reason?', '三回の検査はどれも「正常」。それなのに、患者は何週間も具合が悪いままです。最も考えられる理由はどれでしょうか。'), [
      ['mind', '真的是心理因素', 'It really is psychological', '本当に気のせいである'],
      ['asked', '沒有人指定要找它。一般的糞便檢驗看不到，實驗室也不會主動去找', 'Nobody asked for it by name. Routine stool tests miss it, and laboratories do not go looking', '名指しで頼んだ人がいなかった。通常の便検査では見つからず、検査室も自分からは探さない'],
      ['over', '病早就好了，只是還不習慣', 'The illness is long over and the patient has yet to get used to it', '病気はとうに治っていて、体が慣れていないだけ'],
    ], 'asked', T(
      '「正常」的意思是：我們找過的東西，都沒有找到。一般的糞便寄生蟲檢查很難看出這種蟲，要用特殊染色，或放到紫外光下看。醫師得在檢驗單上寫出它的名字，而這一年，多數醫師還沒聽過這個名字。',
      '"Normal" means: of the things we looked for, we found none. Routine stool examination easily misses this parasite. It takes a special stain, or ultraviolet light. A doctor has to write its name on the form, and this year most doctors have never heard the name.',
      '「正常」とは、「探したものは見つからなかった」という意味です。この寄生虫は、通常の便検査では見落とされがちです。特殊な染色か、紫外線を当てて見る必要があります。医師が依頼用紙にその名を書かなければなりません。そしてこの年、ほとんどの医師は、その名を聞いたことがありませんでした。'), 'n.glow'),
    'n.glow': scene(T(
      '檢驗室的人關了燈。「你來得正好，」對方說，「這是這份工作裡最好看的部分。」\n\n紫外光一亮，黑色的視野裡浮出幾個藍色的圓圈，細細的，像有人用粉筆畫了幾個小月亮。\n\n環孢子蟲。直徑八到十微米，遠比一根頭髮還細。\n\n「漂亮吧。」對方把燈打開，「也很會騙人。去年佛州有間檢驗室，把花粉之類的東西也看成它。另外送來複驗的一百三十片，有九十二片根本不是。所以陽性的片子，我們都要再看一次。」',
      `Somebody in the laboratory turns off the light. "You have come at the right moment," they say. "This is the prettiest part of the job."\n\nThe ultraviolet lamp comes on. In the black field float a few blue rings, very fine, as if somebody had drawn small moons in chalk.\n\nCyclospora. Eight to ten micrometres across, far finer than a hair.\n\n"Lovely, isn't it?" The light goes back on. "And a great deceiver. Last year a laboratory in Florida took pollen and the like for this. Of a hundred and thirty other slides sent for checking, ninety-two were nothing of the kind. So we look at every positive twice."`,
      '検査室の人が明かりを消しました。「いいときに来ましたね。この仕事で、いちばんきれいなところです」\n\n紫外線ランプがつくと、真っ黒な視野に青い輪がいくつか浮かび上がります。とても細くて、誰かがチョークで小さな月を描いたよう。\n\nサイクロスポラ。直径は八から十マイクロメートル。髪の毛よりはるかに細いのです。\n\n「きれいでしょう」。明かりが戻ります。「でも、よく人をだますんです。去年フロリダの検査室が、花粉などをこれと見間違えました。確認に回ってきた別の百三十枚のうち、九十二枚は違うものだったんです。だから陽性は、必ずもう一度見ます」'),
    go('d.person', T('看它的生活史', 'Read how it lives', 'この虫の一生を調べる')), { mood: 'hope', show: ['x.parasite'], at: ATLANTA }),
    'd.person': deduce('single', T('剛從病人身上排出來的環孢子蟲還不會傳染，要在外界待上幾天到幾週才會成熟。這告訴你什麼？', 'When it leaves a patient, Cyclospora cannot yet infect anyone. It needs days to weeks outside the body to mature. What does that tell you?', '患者から出たばかりのサイクロスポラに、感染力はありません。外の環境で数日から数週間かけて成熟します。ここから何が分かるでしょうか。'), [
      ['hands', '婚禮上有人生病，握手傳給了大家', 'Somebody at the wedding was ill and passed it on by shaking hands', '結婚式に病気の人がいて、握手でうつした'],
      ['cook', '當天的廚師上完廁所沒洗手', 'The cook that day did not wash after using the lavatory', 'その日の料理人が、トイレの後に手を洗わなかった'],
      ['upstream', '食物或水在上桌之前好一段時間，就已經被污染了', 'The food or water was contaminated well before it reached the table', '食べ物か水が、食卓に届くよりずっと前に汚染されていた'],
    ], 'upstream', T(
      '它不急。這點正好替很多人洗清嫌疑：同桌的客人、當天的廚師、端盤子的工讀生。幾十場互不相干的聚餐，同一種慢吞吞的蟲，那麼污染應該發生在更早、更上游的地方。',
      'It is in no hurry, and that clears a great many people: the guests at the table, the cook that day, the student carrying plates. Dozens of unconnected meals and one slow parasite. The contamination must lie earlier, and further upstream.',
      '急がない虫です。おかげで、多くの人の疑いが晴れます。同じテーブルの客も、その日の料理人も、皿を運んだ学生アルバイトも。互いに無関係な何十もの食事と、のんびりした一種類の虫。汚染はもっと早い時期に、もっと上流で起きたはずです。'), 'n.strawberry'),
    /* ---------- Act II: the strawberry ---------- */
    'n.strawberry': scene(T(
      '一週後，草莓上了全國新聞。\n\n休士頓的病人個個都吃過草莓，市府已經勸大家暫時別吃。德州官員對記者說，幾乎可以確定就是加州草莓。邏輯很順：這個季節，大家吃的草莓大多來自加州。\n\n組長去開會了。電話響起，你接了。「請問，」記者說，「聯邦也認為是草莓嗎？一句話就好。」\n\n你低頭看了看自己的識別證。臨時。',
      `A week later the strawberry is national news.\n\nIn Houston everybody who fell ill had eaten strawberries, and the city has advised people to leave them alone for now. Texas officials tell reporters it is almost certainly California strawberries. The logic runs smoothly: at this time of year most of the strawberries people eat come from California.\n\nYour team leader is in a meeting. The telephone rings and you pick it up. "Does the federal side think it is strawberries too?" asks a reporter. "One sentence will do."\n\nYou look down at your badge. TEMPORARY.`,
      '一週間後、イチゴは全国ニュースになっていました。\n\nヒューストンでは発症者の全員がイチゴを食べており、市は当面控えるよう呼びかけています。テキサス州の担当者は記者に、カリフォルニア産イチゴでほぼ間違いないと話しました。筋は通っています。この季節に食べるイチゴは、ほとんどがカリフォルニア産なのです。\n\n班長は会議中。電話が鳴り、あなたが取りました。「連邦も、イチゴだと考えていますか」と記者。「一言で結構です」\n\nあなたは自分の名札に目を落とします。臨時。'),
    [
      pick('open', 'n.menu', T('「還沒有結論。發言人會回您電話，我把您的問題原封不動抄下來。」', '"There is no conclusion yet. Our spokesperson will ring you back, and I am writing your question down word for word."', '「まだ結論は出ていません。広報から折り返します。ご質問は、一字一句そのまま書き留めます」'), { add: { voice: 2 } }),
      pick('hang', 'n.menu', T('「我只是工讀生！」然後掛掉', '"I only work here for the summer!" Then hang up', '「ただのアルバイトです！」と言って切る'), { add: { voice: -1 } }),
      pick('yes', 'n.menu', T('「大家都吃了草莓，應該是吧。」', '"Well, they all ate strawberries. I suppose so."', '「みんなイチゴを食べていますし、そうじゃないですか」'), { add: { voice: -3 } }),
    ], { mood: 'crisis', at: HOUSTON }),
    'n.menu': scene(T(
      '加拿大傳真來一張婚禮菜單。5 月 11 日，四十九位賓客，三十五人生病。\n\n唯一和發病明顯有關的，是甜點。菜單上印著漂亮的花體字：草莓餡餅。\n\n會議室裡有人嘆氣：「又是草莓。」有人在白板的「草莓」旁邊，再畫上一筆。正字已經寫到第三個了。\n\n傳真機還在吐紙，慢慢地，像在猶豫要不要把話說完。',
      `A wedding menu arrives by fax from Canada. 11 May, forty-nine guests, thirty-five of them ill.\n\nOnly one dish is clearly linked with illness, and it is the dessert. In handsome curling letters the menu says: Strawberry Flan.\n\nSomebody in the meeting room sighs. "Strawberries again." Somebody adds another stroke beside STRAWBERRY on the whiteboard. The tally has reached its third bundle of five.\n\nThe fax machine is still feeding out paper, slowly, as if it were not sure whether to finish the sentence.`,
      'カナダから、結婚式の献立表がファクスで届きました。5月11日、招待客四十九人、発症三十五人。\n\n発症とはっきり関係していたのは、デザートだけ。献立表には、美しい飾り文字でこうあります。「イチゴのフラン」\n\n会議室で誰かがため息をつきます。「またイチゴか」。ホワイトボードの「イチゴ」の横に、線が一本足されました。「正」の字は、もう三つ目です。\n\nファクスはまだ紙を吐き出しています。ゆっくりと、最後まで言うべきか迷っているように。'),
    [
      pick('recipe', 'd.flan', T('打電話給外燴：「請把這道甜點從底到頂念一遍，連裝飾也要。」', 'Ring the caterer. "Please read me this dessert from the bottom to the top, decoration included."', '仕出し屋に電話する。「このデザートを、下から上まで読み上げてください。飾りも含めて」'), { add: { proof: 2 } }),
      pick('photo', 'd.flan', T('請新人找婚禮照片，放大甜點那一張', 'Ask the couple for the wedding photographs and enlarge the one with the dessert', '新郎新婦に写真を探してもらい、デザートの一枚を拡大する'), { add: { proof: 1 } }),
      pick('name', 'd.flan', T('菜名寫得很清楚了，直接記成草莓', 'The name is plain enough. Put it down as strawberry', '料理名に書いてある。イチゴとして記録する')),
    ], { mood: 'tension', at: TORONTO }),
    'd.flan': deduce('single', T('傳真的第二頁來了：餡餅上還放了覆盆子和藍莓。這道甜點和發病有關，能證明什麼？', 'The second page comes through. On top of the flan there were also raspberries and blueberries. The dessert is linked with illness. What does that prove?', 'ファクスの二枚目が届きました。フランの上には、ラズベリーとブルーベリーも載っていたのです。このデザートが発症と関係していることは、何の証明になるでしょうか。'), [
      ['straw', '草莓有問題，因為菜名就叫草莓', 'The strawberries were at fault, because the dish is named after them', 'イチゴが原因。料理の名前になっているのだから'],
      ['any', '問題在這一盤裡，但分不出是哪一樣；菜名不是配料表', 'It was something on that plate, but not which thing. A name is not a list of ingredients', '原因はこの一皿の中にある。ただし、どれかは分からない。料理名は材料表ではない'],
      ['none', '什麼都不能證明，混合的食物沒有參考價值', 'Nothing at all. Mixed dishes are useless as evidence', '何の証明にもならない。混ざった料理は証拠として役に立たない'],
    ], 'any', T(
      '吃過這道甜點的人，發病的機會是沒吃的人的兩倍多，可是三種莓果一起上桌，一起被吃掉，數字分不開它們。白板上那些「草莓」，有幾個其實是「草莓，以及沒有人提到的其他東西」？早先歸給草莓的三場聚會，重查後一場確實還有覆盆子，另外兩場也可能有。',
      'People who ate it were more than twice as likely to fall ill. But the three berries came to the table together and were eaten together, and the numbers cannot part them. How many of the strokes on the whiteboard really mean "strawberries, and something nobody mentioned"? Of three events first put down to strawberries, one turned out to have had raspberries as well, and the other two may have.',
      'これを食べた人の発症は、食べなかった人の二倍以上。けれども三種類のベリーは一緒に出され、一緒に食べられ、数字では切り離せません。ホワイトボードの「イチゴ」のうち、本当は「イチゴと、誰も口にしなかった何か」だったものは、いくつあるでしょう。当初イチゴが疑われた三つの集まりも、調べ直すと一つにはラズベリーもあり、残る二つにもあった可能性がありました。'), 'n.aisle'),
    'n.aisle': scene(T(
      '可是新聞已經跑在前面了。\n\n加州的海風裡，草莓一排一排地紅著。有些店家的銷量掉了下來。採收的人照常彎著腰，只是今天的箱子疊得比較慢。\n\n傍晚你去超市買泡麵。一位媽媽拿起一盒草莓，看了看，又放回去。她對孩子說：「先不要吃這個，新聞說有蟲。」\n\n然後她走到旁邊，挑了一盒覆盆子。貴很多，但是她覺得比較安心。\n\n你站在那裡，手上拿著泡麵，不知道自己能說什麼。',
      `But the news is already far ahead.\n\nIn the sea wind of California the strawberries stand red, row after row. In some shops sales have dropped. The pickers bend as they always do. Only the crates stack up more slowly today.\n\nIn the evening you go to a supermarket for instant noodles. A mother picks up a box of strawberries, looks at it, and puts it back. "Not these for now," she tells her child. "The news says they have a parasite."\n\nThen she moves along the shelf and chooses a box of raspberries. They cost far more, but she feels safer.\n\nYou stand there holding your noodles, with no idea what you are allowed to say.`,
      'けれど、ニュースはとうに先を走っていました。\n\nカリフォルニアの潮風の中、イチゴは何列も赤く実っています。売れ行きの落ちた店も出てきました。摘み手たちはいつもどおり腰をかがめていますが、今日は箱の積み上がりが遅いのです。\n\n夕方、スーパーへカップ麺を買いに行きました。一人の母親がイチゴのパックを手に取り、眺めて、棚に戻します。「これはしばらくやめようね。ニュースで虫がいるって」\n\nそして隣の棚から、ラズベリーを一パック選びました。ずっと高いけれど、そのほうが安心だからと。\n\nあなたはカップ麺を持ったまま、立ち尽くします。何を言っていいのか、分からないまま。'),
    go('n.nextdoor'), { mood: 'elegy', at: COAST }),
    'n.nextdoor': scene(T(
      '南卡羅來納州送來一份漂亮的資料。5 月 23 日的午餐會，六十四個人，每個人都問到了。\n\n一半以上的人病倒。這次草莓和覆盆子分開裝，終於可以分開算了吧？\n\n算出來，兩種莓果都有關係。連馬鈴薯沙拉也有關係。\n\n「馬鈴薯沙拉？」組長摘下眼鏡，「它來湊什麼熱鬧？」\n\n電話那頭的調查員正要掛斷，隨口補了一句：「那天場地很忙啦，隔壁房間還有另外一場。不過那邊沒有人不舒服，所以我們沒問。」',
      `South Carolina sends a beautiful set of data. A luncheon on 23 May, sixty-four people, every one of them interviewed.\n\nMore than half fell ill. This time the strawberries and the raspberries were served in separate bowls. Surely now they can be told apart?\n\nYou do the sums. Both berries are linked with illness. So is the potato salad.\n\n"Potato salad?" Your team leader's glasses come off. "Who invited that?"\n\nOn the telephone the local investigator is about to ring off and adds, in passing: "It was a busy day there. There was another lunch in the room next door. But nobody was ill, so we didn't ask."`,
      'サウスカロライナ州から、見事なデータが届きました。5月23日の昼食会、六十四人。全員に聞き取り済みです。\n\n半数以上が発症しています。今回、イチゴとラズベリーは別々の器で出されました。これでようやく区別できるはずです。\n\n計算してみると、どちらのベリーも関係あり。ポテトサラダまで関係あり。\n\n「ポテトサラダ？」班長が眼鏡を外します。「なんで君まで来るの」\n\n電話の向こうの調査員が、切り際に何げなく付け加えました。「あの日は会場が立て込んでいて、隣の部屋でも別の昼食会があったんです。でも具合の悪い人はいなかったので、聞いていません」'),
    [
      pick('hall', 'n.hall', T('「等一下，別掛！隔壁那一桌吃了什麼？」', '"Wait, don\'t hang up! What did the table next door eat?"', '「待って、切らないでください！　隣のテーブルは何を食べたんですか」'), { add: { proof: 3 } }),
      pick('ill', 'n.hall', T('沒生病的先放著，請他們把三十幾位病人再訪談一次', 'Leave the healthy ones aside and have the thirty-odd patients interviewed again', '元気な人は後回しにして、三十数人の患者にもう一度聞いてもらう')),
      pick('salad', 'n.hall', T('先追馬鈴薯沙拉，它最可疑', 'Go after the potato salad. It is the odd one out', 'まずポテトサラダを追う。いちばん怪しい'), { add: { proof: 1 } }),
    ], { mood: 'crisis', show: ['x.rooms'], at: CAROLINA }),
    'n.hall': scene(T(
      '不管是誰先想到的，最後還是有人走進了那個房間。\n\n隔壁那場午餐會，九十五個人。調查員一位一位打電話過去，聽到的都是同一種困惑：「我？我很好啊。為什麼要問我？」\n\n他們吃了草莓，和這邊同一個來源的草莓。沒有人吃到覆盆子，因為那一場沒有這道水果。\n\n還有一張便條紙。那天傍晚，一位沒參加任何午餐會的客人，在同一個場所吃了剩下的覆盆子，沒碰草莓，也沒碰馬鈴薯沙拉。後來確診了。',
      `Whoever thought of it first, in the end somebody walks into that room.\n\nThe lunch next door had ninety-five people. The investigators ring them one after another, and every one is puzzled in the same way. "Me? I'm fine. Why are you asking me?"\n\nThey had eaten strawberries, from the same source as on this side of the wall. Nobody had raspberries, because there were none at that lunch.\n\nAnd there is a slip of paper. That evening one guest who had been at neither lunch ate some of the leftover raspberries at the same venue, and touched neither the strawberries nor the potato salad. That guest was later confirmed as a case.`,
      '誰が最初に思いついたにせよ、結局は誰かがその部屋に足を踏み入れました。\n\n隣の昼食会は九十五人。調査員が一人ずつ電話すると、返ってくる戸惑いはどれも同じです。「私ですか。元気ですよ。どうして私に？」\n\nその人たちもイチゴを食べていました。壁のこちら側と同じ仕入れのイチゴです。ラズベリーを食べた人はいません。その昼食会には、出ていなかったからです。\n\nもう一枚、メモがありました。その日の夕方、どちらの昼食会にも出ていない客が、同じ会場で残りのラズベリーを食べていました。イチゴにもポテトサラダにも手をつけていません。後に感染が確認されました。'),
    go('d.rooms', T('把兩個房間放在同一張紙上', 'Put both rooms on one sheet of paper', '二つの部屋を一枚の紙に並べる')), { mood: 'hope', show: ['x.next'], at: CAROLINA }),
    'd.rooms': deduce('single', T('草莓、覆盆子、馬鈴薯沙拉，三樣都有嫌疑。哪一項證據最能把它們分開？', 'Strawberries, raspberries, potato salad: all three look guilty. Which piece of evidence separates them best?', 'イチゴ、ラズベリー、ポテトサラダ。三つとも怪しく見えます。最もよく見分けられる証拠はどれでしょうか。'), [
      ['count', '吃草莓的病人有 34 位，是三樣裡最多的', '34 of the patients had eaten strawberries, more than any other food', 'イチゴを食べた患者は34人で、三つの中で最も多い'],
      ['salad', '吃馬鈴薯沙拉的人有 84% 生病，比草莓的 69% 高', '84% of those who ate potato salad fell ill, against 69% for strawberries', 'ポテトサラダを食べた人の84％が発症し、イチゴの69％より高い'],
      ['wall', '隔壁 95 人吃了同樣的草莓，沒有覆盆子，也沒有人生病', 'Next door 95 people ate the same strawberries, had no raspberries, and nobody fell ill', '隣の95人は同じイチゴを食べ、ラズベリーはなく、誰も発症していない'],
    ], 'wall', T(
      '這是誰都安排不出來的實驗：同一天、同一個屋簷、同一批草莓，關鍵只差一樣。草莓少了九十五個受害者，卻多了九十五位證人。\n\n最有用的線索，來自一群什麼事都沒發生的人。他們不會打電話給衛生局，所以你得打給他們。',
      'Nobody could have arranged this experiment. The same day, the same roof, the same strawberries, and one difference that matters. The strawberry has lost ninety-five victims and gained ninety-five witnesses.\n\nThe most useful clue came from a group of people to whom nothing had happened. They will never ring the health department, so you have to ring them.',
      '誰にも仕組めない実験でした。同じ日、同じ屋根の下、同じイチゴ。決め手になる違いは一つだけ。イチゴは九十五人の被害者を失い、九十五人の証人を得たのです。\n\nいちばん役に立つ手がかりは、何も起こらなかった人たちから届きました。その人たちは、保健所に電話してきません。だから、こちらからかけるのです。'), 'd.potato'),
    'd.potato': deduce('single', T('那馬鈴薯沙拉呢？主廚回想：先做好沙拉，再徒手洗兩種莓果，用同一個濾盆；之後大概又回頭試了沙拉的味道。最合理的解釋是什麼？', 'And the potato salad? The chef thinks back. The salad was made first. Then both berries were washed by hand in the same strainer, and after that the chef probably went back to taste the salad. What explains it best?', 'では、ポテトサラダは？　料理長が思い返します。先にサラダを作り、それから二種類のベリーを素手で、同じざるで洗った。その後、たぶんもう一度サラダの味見をした。最も筋の通る説明はどれでしょうか。'), [
      ['spud', '馬鈴薯也是同一個產地來的', 'The potatoes came from the same place', 'ジャガイモも同じ産地から来た'],
      ['carried', '手和器具可能把莓果上的東西帶了過去；沙拉也許是受害者', 'Hands and utensils may have carried something over from the berries. The salad may be a victim too', '手や道具が、ベリーについていたものを運んだのかもしれない。サラダも被害者の可能性がある'],
      ['chef', '是主廚把病傳給大家', 'The chef infected everybody', '料理長が全員にうつした'],
    ], 'carried', T(
      '把覆盆子的影響扣掉之後，草莓的嫌疑就不再明顯，沙拉的也變弱了。同一雙手、同一個濾盆，很可能讓無辜的食物沾上了一點。這是推測，沒有人能回到那個廚房再看一次。\n\n馬鈴薯沙拉獲釋。會議室裡響起當天唯一的掌聲。',
      'Once the raspberries are accounted for, the case against the strawberries fades, and the one against the salad weakens. The same hands and the same strainer may well have put a little on innocent food. This is a guess. Nobody can go back to that kitchen and look.\n\nThe potato salad is released. It gets the only applause of the day.',
      'ラズベリーの影響を差し引くと、イチゴの疑いははっきりしなくなり、サラダの疑いも弱まりました。同じ手と同じざるが、罪のない食べ物に少し移したのかもしれません。これは推測です。あの厨房に戻って確かめることは、誰にもできません。\n\nポテトサラダ、釈放。会議室に、その日ただ一度の拍手が起こりました。'), 'n.board'),
    /* ---------- Act III: the board (three leads of four) ---------- */
    'n.board': scene(T(
      '白板擦乾淨了，只剩一行字：「一個房間不夠。」\n\n南卡羅來納州是一條很漂亮的線索，但也只是一場午餐。要說服兩個國家、一個產業和一台永遠卡紙的印表機，你們需要更多。\n\n7 月 17 日，各州、加拿大和聯邦的人會來亞特蘭大開會。板子上釘著四條線，時間只夠你跟三條。',
      `The whiteboard has been wiped clean except for one line: ONE ROOM IS NOT ENOUGH.\n\nSouth Carolina is a beautiful clue, but it is one lunch. To persuade two countries, one industry and a printer that always jams, you will need more.\n\nOn 17 July people from the states, from Canada and from the federal side meet in Atlanta. Four leads are pinned to the board. You have time to follow three.`,
      'ホワイトボードはきれいに拭かれ、一行だけ残っています。「一部屋では足りない」\n\nサウスカロライナは見事な手がかりですが、しょせんは一回の昼食です。二つの国と、一つの産業と、いつも紙が詰まるプリンターを説得するには、もっと要ります。\n\n7月17日、各州とカナダ、連邦の担当者がアトランタに集まります。ボードに留めた手がかりは四つ。あなたが追えるのは三つまでです。'),
    [
      pick('doors', 'n.doors', T('沒有參加任何聚會的病人', 'The patients who went to no party at all', 'どの集まりにも出ていない患者たち'), { requires: [gte('left', 1), eq('wa', 0)], set: { wa: 1 }, add: { left: -1, proof: 1 } }),
      pick('menus', 'n.menus', T('釘滿整面牆的菜單', 'The wall covered with menus', '壁一面の献立表'), { requires: [gte('left', 1), eq('wb', 0)], set: { wb: 1 }, add: { left: -1, proof: 1 } }),
      pick('curve', 'n.curve', T('每週的進口數字', 'The weekly import figures', '毎週の輸入統計'), { requires: [gte('left', 1), eq('wc', 0)], set: { wc: 1 }, add: { left: -1, proof: 1 } }),
      pick('paper', 'n.invoices', T('一箱一箱的發票', 'Box after box of invoices', '何箱もの納品書'), { requires: [gte('left', 1), eq('wd', 0)], set: { wd: 1 }, add: { left: -1, proof: 1 } }),
      pick('pack', 'n.blank', T('時間到了。收拾資料，準備開會', 'Time is up. Pack the papers for the meeting', '時間切れ。資料をまとめて会議に備える'), { requires: [lt('left', 1)] }),
    ], { mood: 'tension', at: ATLANTA }),
    'n.doors': scene(T(
      '將近一半的病人沒有參加任何聚會。沒有菜單，沒有主辦人，只有一個人、一個冰箱，和好一陣子以前的記憶。\n\n要判斷他們吃的東西特不特別，得找健康的人來比。可是上哪裡找？\n\n佛州的同事教你一招：先請病人介紹朋友；沒有的話，就把病人的電話號碼加一，再減一，再加二。\n\n「喂，您好，」你對一位陌生人說，「您最近有沒有腹瀉？沒有？太好了。我想請教您吃過哪些水果。」\n\n對方沉默了三秒：「……是誰叫你打來的？」',
      `Close to half the patients went to no party. There is no menu and no host, only a person, a refrigerator, and a memory that is already some weeks old.\n\nTo tell whether what they ate was unusual, you need healthy people to compare them with. Where do you find those?\n\nColleagues in Florida teach you a trick. First ask the patient to suggest a friend. If there is none, take the patient's telephone number and add one. Then subtract one. Then add two.\n\n"Hello," you say to a perfect stranger. "Have you had diarrhoea lately? No? Wonderful. I should like to ask what fruit you have eaten."\n\nThree seconds of silence. "...Who put you up to this?"`,
      '患者の半分近くは、どの集まりにも出ていません。献立表も幹事もなし。あるのは一人の人と、一台の冷蔵庫と、だいぶ前の記憶だけ。\n\n食べたものが特別かどうかを知るには、健康な人と比べなければなりません。でも、どこで見つければ？\n\nフロリダの同僚が技を教えてくれました。まず患者に友人を紹介してもらう。いなければ、患者の電話番号に一を足す。次は一を引く。その次は二を足す。\n\n「もしもし」と、見ず知らずの人に話しかけます。「最近、下痢をしていませんか。していない？　すばらしい。では、どんな果物を召し上がったか伺いたいのですが」\n\n三秒の沈黙。「……誰に頼まれたんですか」'),
    [
      pick('honest', 'd.control', T('「不是惡作劇。您很健康，這正是我需要您的原因。」', '"Nobody is playing a joke. You are well, and that is exactly why I need you."', '「いたずらではありません。お元気だからこそ、あなたのお話が必要なんです」'), { add: { voice: 1 } }),
      pick('office', 'd.control', T('太尷尬了，改問辦公室的同事吃過什麼', 'This is too awkward. Ask colleagues in the office what they have eaten instead', '気まずすぎる。代わりに職場の同僚に聞く'), { add: { proof: -1 } }),
    ], { mood: 'calm', show: ['x.sporadic'], at: JERSEY }),
    'd.control': deduce('single', T('佛州的散發病人有 86% 說吃過草莓，約三分之二說吃過覆盆子。這樣能說草莓比較可疑嗎？', 'In Florida 86% of the patients outside the clusters said they had eaten strawberries, and about two-thirds raspberries. Does that make strawberries the better suspect?', 'フロリダの散発患者は、86％がイチゴを、約三分の二がラズベリーを食べたと答えました。イチゴのほうが怪しいといえるでしょうか。'), [
      ['yes', '能，86% 比三分之二高', 'Yes. 86% is more than two-thirds', 'いえる。86％は三分の二より高い'],
      ['base', '還不能。要先知道健康的人有多少也吃了，草莓本來就人人愛吃', 'Not yet. First find out how many healthy people ate them too. Nearly everybody eats strawberries', 'まだいえない。健康な人もどれだけ食べたかを先に知る必要がある。イチゴは誰でもよく食べる'],
      ['more', '能，只要再多訪談一些病人就確定了', 'Yes, once a few more patients have been interviewed', 'いえる。患者をもう少し増やせば確定する'],
    ], 'base', T(
      '紐澤西的答案最清楚：病人 69% 吃過覆盆子，健康的人只有 7%。草莓在那裡看不出差別。佛州把兩種莓果放在一起算，覆盆子的關聯也比草莓強得多，何況報紙罵了草莓那麼久，病人也更容易想起它。\n\n只問病人，你會知道大家吃了什麼。問了沒生病的人，你才知道哪裡不一樣。',
      'New Jersey has the clearest answer. Of the patients 69% had eaten raspberries; of healthy people, 7%. Strawberries made no clear difference there. In Florida, with both berries in the same calculation, the link with raspberries was far stronger too, and after so many headlines about strawberries, patients were more likely to remember them.\n\nAsk only the ill and you learn what people eat. Ask the well and you learn what was different.',
      'いちばん明快だったのはニュージャージーです。ラズベリーを食べていたのは患者の69％、健康な人ではわずか7％。イチゴでは、はっきりした差は出ませんでした。フロリダで二つのベリーを一緒に計算しても、関連はラズベリーのほうがずっと強く出ました。しかも新聞がイチゴを責め続けたので、患者もイチゴを思い出しやすくなっています。\n\n病気の人だけに聞けば、人が何を食べるかが分かります。元気な人にも聞いて初めて、何が違ったのかが分かります。'), 'n.board'),
    'n.menus': scene(T(
      '四十二場聚會，四十二張菜單，貼滿走廊兩側。影印機加班到發燙。\n\n單看一場，什麼都看不清：人太少，或是每個人都吃了同一碗水果。可是從走廊這頭走到那頭，有個字一直跟著你。\n\n覆盆子，點綴在巧克力蛋糕上。覆盆子，泡在香檳裡。覆盆子醬。覆盆子，三顆，「僅供裝飾」。\n\n同事端著咖啡經過：「我們家以前結婚，吃的是罐頭水蜜桃。」「那安全多了。」你說。',
      `Forty-two events, forty-two menus, taped along both sides of the corridor. The photocopier has worked so late that it is hot to the touch.\n\nLook at any one and nothing is clear. There were too few guests, or everybody ate from the same bowl. But walk from one end of the corridor to the other and a word follows you.\n\nRaspberries, on a chocolate cake. Raspberries, in champagne. Raspberry sauce. Raspberries, three, "for decoration only".\n\nA colleague passes with coffee. "When my family got married, we had tinned peaches." "Much safer," you say.`,
      '集まりが四十二、献立表も四十二枚。廊下の両側が埋まりました。コピー機は残業続きで熱を持っています。\n\n一枚だけ見ても、何も見えてきません。人数が少なすぎるか、全員が同じ器から食べているか。けれど廊下の端から端まで歩くと、ある言葉がずっとついてきます。\n\nラズベリー、チョコレートケーキの上に。ラズベリー、シャンパンの中に。ラズベリーソース。ラズベリー三粒、「飾り」。\n\nコーヒーを手にした同僚が通りかかります。「うちの親戚の結婚式は、缶詰の桃だったなあ」「そのほうがずっと安全です」とあなた。'),
    go('d.menus', T('挑出最有用的幾張', 'Pick out the most useful ones', 'いちばん役に立つ献立表を選ぶ')), { mood: 'tension', show: ['x.menus'], at: ATLANTA }),
    'd.menus': deduce('single', T('想分辨是哪一種莓果，哪些菜單最有用？', 'To tell which berry it was, which menus help most?', 'どのベリーかを見分けるには、どの献立表がいちばん役に立つでしょうか。'), [
      ['big', '賓客最多的那幾場', 'The ones with the most guests', '招待客がいちばん多い集まり'],
      ['alone', '只上覆盆子，或把覆盆子和其他莓果分開裝的 12 場', 'The 12 where raspberries were the only berry, or were served apart from the others', 'ベリーがラズベリーだけか、ほかと別々に出された12の集まり'],
      ['mixed', '三種莓果混在一起的那幾場，因為資訊最多', 'The ones with all the berries mixed, because they hold most information', 'ベリーが全部混ざっている集まり。情報がいちばん多いから'],
    ], 'alone', T(
      '混在一起的水果盤再多，也只會一再告訴你「是水果盤」。真正能說話的，是那些剛好沒有別的莓果在場的聚會。四十二場裡，除了少數資料不全的，都有覆盆子。\n\n也有例外：渥太華一場足球隊聚餐，吃的是草莓和黑莓，沒有覆盆子，還是有六個人生病。你們把它寫進報告，沒有塞進抽屜。不合的那一張，也許是在提醒你們別太快把別種水果放走。',
      'However many mixed fruit bowls you collect, they will only go on saying "it was the fruit bowl". The events that can speak are the ones where no other berry happened to be in the way. Of the forty-two, all had raspberries, apart from a few with too little information.\n\nThere was an exception too. At a football team meal in Ottawa they ate strawberries and blackberries and no raspberries, and six people still fell ill. You put it in the report and not in a drawer. The one that does not fit may be telling you not to let the other fruit go too soon.',
      '混ざった果物の器をいくら集めても、「果物の器だ」と繰り返すだけです。ものを言えるのは、たまたまほかのベリーが邪魔をしなかった集まりのほう。四十二のうち、情報の足りない少数を除いて、すべてにラズベリーが出ていました。\n\n例外もあります。オタワのサッカーチームの食事会では、イチゴとブラックベリーだけでラズベリーはなく、それでも六人が発症しました。引き出しにしまわず、報告書に書きました。合わない一枚は、ほかの果物を早々に放免するなと教えているのかもしれません。'), 'n.board'),
    'n.curve': scene(T(
      '農業部寄來一疊進口統計，用的是那種邊緣有孔、撕起來很療癒的報表紙。\n\n佛州的同事把兩條線畫在同一張圖上。一條是每週從瓜地馬拉運來的覆盆子，一條是每週發病的人。第二條線像第一條的影子，晚十天到兩週。\n\n運送、上架、買回家、吃下去，再等上一週。剛好。\n\n「會不會是巧合？」你問。「有可能，」對方說，「所以再看這個。」他們推過來一張加拿大地圖。',
      `The agriculture department sends a stack of import figures on that old printer paper with holes down the sides, the kind that is so satisfying to tear.\n\nColleagues in Florida have drawn two lines on one chart. One is the raspberries arriving from Guatemala each week. The other is the people falling ill each week. The second follows the first like a shadow, ten days to two weeks behind.\n\nShipped, shelved, bought, eaten, and then about a week's wait. It fits.\n\n"Could it be chance?" you ask. "It could," they say. "So look at this as well." They push a map of Canada across the table.`,
      '農務省から輸入統計の束が届きました。両端に穴の開いた、ちぎると気持ちのいい、あの帳票用紙です。\n\nフロリダの同僚が、一枚のグラフに二本の線を引いていました。一本は、グアテマラから毎週届くラズベリー。もう一本は、毎週の発症者。二本目は一本目の影のように、十日から二週間遅れてついていきます。\n\n運ばれ、並べられ、買われ、食べられ、それから約一週間。ぴったりです。\n\n「偶然ということは？」とあなた。「ありえます。だから、これも見てください」。カナダの地図が、机の向こうから滑ってきました。'),
    go('d.share', T('算算看巧合要多巧', 'Work out how much of a coincidence it would be', 'どれほどの偶然になるか計算する')), { mood: 'tension', show: ['x.canada'], at: FLORIDA }),
    'd.share': deduce('single', T('那兩個月，瓜地馬拉的覆盆子占美國市場不到一成。佛州有七場聚會追到了完整來源。如果產地和生病無關，七場裡大約該有幾場用到它？', 'In those two months Guatemala supplied under a tenth of the raspberries shipped in the United States. In Florida seven events were traced all the way. If origin had nothing to do with illness, about how many of the seven should have used them?', 'その二か月、米国に出回ったラズベリーのうちグアテマラ産は一割未満でした。フロリダでは七つの集まりで産地まで完全にたどれています。産地が病気と無関係なら、七つのうちいくつがグアテマラ産を使っていたはずでしょうか。'), [
      ['one', '不到一場', 'Fewer than one', '一つ未満'],
      ['half', '三到四場', 'Three or four', '三つか四つ'],
      ['most', '六場', 'Six', '六つ'],
    ], 'one', T(
      '不到一場。實際上呢？七場有六場，唯一的來源就是瓜地馬拉。\n\n加拿大的地圖也這麼說：沒有進口這批水果的省份，病例沒有增加。不過地圖上有個怪地方，魁北克進得最多，通報卻很少。可能是檢驗得少，也可能是污染不平均。你在旁邊畫了一個問號，沒有擦掉。',
      'Fewer than one. And in fact? In six of the seven, Guatemala was the only source.\n\nThe map of Canada agrees. Provinces that did not import the fruit saw no rise in cases. There is one odd thing on it: Quebec took the most and reported very few. Perhaps fewer people were tested; perhaps the contamination was uneven. You draw a question mark beside it, and you leave it there.',
      '一つ未満です。では、実際は？　七つのうち六つで、唯一の産地がグアテマラでした。\n\nカナダの地図も同じことを語ります。この果物を輸入しなかった州では、患者は増えていません。ただ、一つ妙な点があります。最も多く輸入したケベック州から、報告がほとんどないのです。検査が少なかったのか、汚染にむらがあったのか。あなたは横に疑問符を書き、消さずに残しました。'), 'n.board'),
    'n.invoices': scene(T(
      '外燴說是跟批發商買的。批發商說是跟進口商買的。進口商說，那幾天賣的全是同一個國家的貨。\n\n每往上一層，就多一箱紙。有人用推車推進會議室，輪子發出可憐的聲音。你學會了分辨影印本、傳真本，以及傳真的影印本的傳真本。\n\n二十一場追查完了。十七場，唯一的來源是瓜地馬拉；另外四場，也可能是。\n\n你興奮地把手指往上移，要找是哪一座農場。手指停住了。出口商那一欄寫著：「多家農場，合併出貨。」',
      `The caterer bought them from a wholesaler. The wholesaler bought them from an importer. The importer says that on those days everything came from one country.\n\nEvery step up adds another box of paper. Somebody wheels them in on a trolley that squeaks pitifully. You learn to tell a photocopy from a fax, and both from a fax of a photocopy of a fax.\n\nTwenty-one events have been traced. In seventeen Guatemala was the only source. In the other four it may have been.\n\nExcited, you run your finger further up to find the farm. The finger stops. In the exporter's column it says: "Several farms, shipped together."`,
      '仕出し屋は卸売業者から買ったと言います。卸売業者は輸入業者から。輸入業者は、その数日はすべて一つの国の品だったと言います。\n\n一段さかのぼるたびに、紙の箱が一つ増えます。台車で会議室に運び込まれ、車輪が哀れな音を立てました。コピーと、ファクスと、「ファクスのコピーのファクス」を見分けられるようになりました。\n\n二十一の集まりの追跡が終わりました。十七では、唯一の産地がグアテマラ。残る四つも、その可能性があります。\n\n胸を躍らせて、さらに上へ指を動かします。どの農場なのか。指が止まりました。輸出業者の欄にはこうあります。「複数の農場、混載」'),
    go('d.farm', T('想想為什麼走不下去', 'Work out why the trail stops here', 'なぜここで途切れるのか考える')), { mood: 'tension', show: ['x.links'], at: GUATEMALA }),
    'd.farm': deduce('single', T('一批貨混了三到三十座農場的水果，追不到是哪一座。下一次想只停一座農場、不牽連其他人，最需要什麼？', 'One shipment mixed fruit from anywhere between three and thirty farms, and nobody can tell which. Next time, to stop one farm without dragging down the rest, what is needed most?', '一つの荷に三から三十の農場の果物が混ざり、どこの品か分かりません。次のとき、ほかを巻き込まずに一つの農場だけを止めるには、何が最も必要でしょうか。'), [
      ['fine', '更重的罰款', 'Heavier fines', 'もっと重い罰金'],
      ['box', '每一箱都有能追到農場的編號', 'A code on every box that leads back to its farm', '農場までたどれる番号を、一箱ごとにつける'],
      ['all', '把每一座農場的人都找來問話', 'Questioning everybody at every farm', 'すべての農場の全員に事情を聞く'],
    ], 'box', T(
      '追不到一座農場，最後被怪罪的就會是一整個國家。一張小小的貼紙，可以保護吃水果的人，也可以保護那些沒有做錯事的農場。\n\n三年後，這張貼紙真的出現了。',
      'When you cannot find the farm, the blame falls on a whole country. One small sticker protects the people who eat the fruit. It also protects all the farms that did nothing wrong.\n\nThree years later the sticker became real.',
      '農場が特定できなければ、責めは国全体に及びます。小さなシール一枚が、果物を食べる人を守ります。そして、何も悪くない農場も守るのです。\n\n三年後、そのシールは本当に登場しました。'), 'n.board'),
    /* ---------- Act IV: the empty slide ---------- */
    'n.blank': scene(T(
      '你沒跟到的那條線，同事替你跟完了。方向一樣。\n\n只有一個地方一直沉默：檢驗室。\n\n從六月下旬起，他們一盒一盒地洗進口覆盆子，把洗下來的水放到顯微鏡下。沒有藍色的小月亮。一盒都沒有。\n\n「看這個，」檢驗員切開一顆給你看，「幾十顆小珠子黏在一起，每條縫都能躲。果汁還會干擾新的檢驗方法。而且這些，」對方指著桌上，「是這星期的貨。大家吃的那一批，六週前就進了肚子。」',
      `The lead you could not follow, a colleague has followed for you. It points the same way.\n\nOnly one place stays silent: the laboratory.\n\nSince late June they have been washing imported raspberries, box after box, and putting the washings under the microscope. No small blue moons. Not in a single box.\n\n"Look at this." The technician cuts one open for you. "Dozens of little beads stuck together, and every crack is a hiding place. The juice interferes with the new tests, too. And these," pointing at the bench, "are this week's. The ones people ate went down six weeks ago."`,
      'あなたが追えなかった手がかりは、同僚が代わりに追ってくれました。指す方向は同じです。\n\n一か所だけ、沈黙を続けているところがあります。検査室です。\n\n6月下旬から、輸入ラズベリーを一箱また一箱と洗い、その水を顕微鏡で調べています。青い小さな月は、現れません。一箱も。\n\n「見てください」と検査員が一粒切ってみせます。「何十もの粒がくっついていて、隙間はどれも隠れ場所です。果汁は新しい検査法の邪魔をしますし。それに、ここにあるのは」と机を指して、「今週の荷です。みんなが食べた分は、六週間前におなかの中へ行きました」'),
    go('d.blank'), { mood: 'elegy', at: ATLANTA }),
    'd.blank': deduce('single', T('到目前為止，加州草莓驗不出來，瓜地馬拉覆盆子也驗不出來。哪一種說法最公平？', 'So far nothing has been found on California strawberries, and nothing on Guatemalan raspberries. Which statement is fairest to both?', 'これまでのところ、カリフォルニアのイチゴからも、グアテマラのラズベリーからも見つかっていません。双方に最も公平な言い方はどれでしょうか。'), [
      ['both', '兩種都驗不到，所以兩種都清白', 'Neither tested positive, so both are innocent', 'どちらからも出ていないのだから、どちらも無実'],
      ['home', '草莓驗不到是清白；覆盆子驗不到是方法不夠好', 'For strawberries a negative means innocent. For raspberries it means the test is not good enough', 'イチゴの陰性は無実の証拠。ラズベリーの陰性は検査法が未熟なだけ'],
      ['same', '檢驗對兩邊都沒有答案；分出高下的，是誰生病、誰沒生病', 'The laboratory has no answer about either. What separates them is who fell ill and who did not', '検査はどちらについても答えを出していない。見分けているのは、誰が病気になり、誰がならなかったか'],
    ], 'same', T(
      '同一種沉默，不能對一邊解釋成清白，對另一邊解釋成狡猾。草莓獲釋，靠的是隔壁那九十五個人；覆盆子被點名，靠的是幾十張菜單、幾百通電話和一箱一箱的發票。\n\n如果有人問你為什麼雙重標準，你可以說：標準只有一個，我們用在兩邊。',
      'The same silence cannot mean innocence for one and cunning for the other. What freed the strawberry was ninety-five people next door. What named the raspberry was dozens of menus, hundreds of telephone calls and box after box of invoices.\n\nIf anybody accuses you of a double standard you can answer: there is one standard, and we applied it to both.',
      '同じ沈黙を、一方では無実、もう一方では狡猾と読むことはできません。イチゴを放免したのは、隣の部屋の九十五人。ラズベリーを名指ししたのは、何十枚もの献立表と、何百本もの電話と、何箱もの納品書でした。\n\n二重基準だと言われたら、こう答えられます。基準は一つです。両方に当てはめました、と。'), 'n.growers'),
    'n.growers': scene(T(
      '電話會議，另一頭是瓜地馬拉。通話有回音，每句話都會晚半秒再說一次。\n\n「請問，」出口業者的代表問，「你們在我們的水果上找到蟲了嗎？」\n\n沒有。（沒有。）\n\n「所以你們有的是統計。上個月，你們的統計說是草莓。」\n\n會議室很安靜。有些農民懷疑，這是要保護美國自己的水果。你想起超市裡那盒被放回去的草莓，也想起海風裡那些疊得很慢的箱子。這一次，是別人的箱子。\n\n組長看著你。整理資料的人是你。',
      `A conference call with Guatemala. There is an echo on the line, and every sentence says itself again half a second later.\n\n"May I ask," says the exporters' representative, "have you found the parasite on our fruit?"\n\nNo. (No.)\n\n"So what you have is statistics. Last month your statistics said strawberries."\n\nThe meeting room is very quiet. Some growers suspect that this is meant to protect American fruit. You think of the box of strawberries put back on the shelf, and of the crates stacking up slowly in the sea wind. This time the crates belong to somebody else.\n\nYour team leader looks at you. You are the one who put the papers together.`,
      '電話会議の相手はグアテマラです。回線にこだまがあり、どの言葉も半秒遅れてもう一度聞こえます。\n\n「お尋ねします」と輸出業者の代表。「私たちの果物から、虫は見つかったのですか」\n\nいいえ。（いいえ。）\n\n「では、そちらにあるのは統計ですね。先月、その統計はイチゴだと言っていました」\n\n会議室は静まり返ります。米国産の果物を守るためではないか、と疑う生産者もいます。スーパーで棚に戻されたイチゴを思い出しました。潮風の中で、なかなか積み上がらなかった箱も。今度は、よその人の箱です。\n\n班長があなたを見ています。資料をまとめたのは、あなたです。'),
    [
      pick('share', 'n.workshop', T('「您說得對，我們上個月太快了。這是全部資料，包括不合的那一場。請您也一起看。」', '"You are right. Last month was too quick. Here are all the data, including the event that does not fit. Please look at them with us."', '「おっしゃるとおり、先月は早すぎました。これが全データです。合わない一件も入っています。一緒に見てください」'), { add: { voice: 2, proof: 1 } }),
      pick('cite', 'n.workshop', T('「統計就是證據。」把數字念一遍', '"Statistics are evidence." Read the figures aloud', '「統計は証拠です」。数字を読み上げる')),
      pick('deny', 'n.workshop', T('「草莓是德州說的，不是我們。」', '"It was Texas that said strawberries, not us."', '「イチゴと言ったのはテキサスです。うちではありません」'), { add: { voice: -2 } }),
    ], { mood: 'crisis', at: GUATEMALA }),
    'n.workshop': scene(T(
      '7 月 17 日，亞特蘭大。八十多人擠進會議廳。再兩天就是奧運開幕，全城找不到一間旅館，有三位州代表睡在同事家的沙發上。\n\n從早上吵到傍晚。有人說證據夠了。有人說沒有驗到蟲，上法庭站不住。有人說：「再等等吧，反正他們的春季產季快結束了，疫情自己會停。」\n\n最後一張投影片是空白的，標題寫著：「我們要對民眾說什麼？」\n\n組長說：「草稿給那位識別證上寫『臨時』的。全場只有這個人每場電話會議都在。」',
      `17 July, Atlanta. More than eighty people squeeze into the hall. The Olympic Games open in two days, there is not a hotel room in the city, and three state delegates are sleeping on colleagues' sofas.\n\nThey argue from morning until evening. Some say the evidence is enough. Some say that without the parasite it would not stand up in court. Somebody says: "Why not wait? Their spring season is nearly over. It will stop by itself."\n\nThe last slide is blank except for its heading: WHAT DO WE TELL THE PUBLIC?\n\n"Give the draft to the one whose badge says TEMPORARY," says your team leader. "Nobody else here has sat through every single call."`,
      '7月17日、アトランタ。八十人余りが会議場に詰めかけました。二日後はオリンピックの開会式。街中のホテルが満室で、州の代表のうち三人は同僚の家のソファで寝ています。\n\n朝から夕方まで議論が続きます。証拠は十分だと言う人。虫が出なければ法廷ではもたないと言う人。「待てばいいじゃないですか。向こうの春の収穫はもうすぐ終わる。流行も勝手に止まりますよ」と言う人。\n\n最後のスライドは、見出しのほかは真っ白です。「市民に何と伝えるか」\n\n班長が言いました。「下書きは、名札に『臨時』とある人に。すべての電話会議に出ていたのは、この人だけだから」'),
    [
      pick('name', 'n.opening', T('「證據指向瓜地馬拉進口的覆盆子。水果上還沒有驗到，怎麼污染的也還不知道。」', '"The evidence points to raspberries imported from Guatemala. The parasite has not been found on the fruit, and how it was contaminated is not known."', '「証拠はグアテマラから輸入されたラズベリーを指しています。果物からは未検出で、汚染の経路も分かっていません」'), { add: { voice: 2, proof: 1 } }),
      pick('berries', 'n.opening', T('「請避免各種新鮮莓果。」不點名，比較不得罪人', '"Please avoid fresh berries of all kinds." Naming nobody offends nobody', '「生のベリー類は控えてください」。名指ししないほうが角が立たない'), { add: { voice: -1, proof: -2 } }),
      pick('wait', 'e.spring', T('「調查仍在進行中。」等驗到再說', '"The investigation is continuing." Wait until something tests positive', '「調査は継続中です」。検出されるまで待つ')),
    ], { mood: 'crisis', at: ATLANTA }),
    'n.opening': scene(T(
      '7 月 19 日，星期五。報告刊出：實驗室確診約八百五十例。同一天晚上，奧運開幕。\n\n你們在辦公室的小電視前擠成一團。有人帶了水果盤。大家盯著它看了很久，最後吃了洋芋片。\n\n煙火升起的時候，傳真機響了。是一位草莓農寄來的，只有一行字：「你們說我們有問題的時候，是頭版。現在呢？」\n\n你翻開今天的報紙。更正在第五版，火雞三明治廣告的下面。',
      `Friday 19 July. The report is published: about eight hundred and fifty cases confirmed by laboratories. The same evening the Olympic Games open.\n\nYou crowd round the small television in the office. Somebody has brought a fruit platter. Everybody looks at it for a long time. In the end you eat crisps.\n\nAs the fireworks go up the fax machine rings. It is from a strawberry grower, and it is one line long. "When you said it was us, we were on page one. And now?"\n\nYou open today's newspaper. The correction is on page five, under an advertisement for turkey sandwiches.`,
      '7月19日、金曜日。報告書が出ました。検査で確認された患者は約八百五十人。同じ日の夜、オリンピックが開幕します。\n\n職場の小さなテレビの前に、みんなで肩を寄せ合いました。誰かが果物の盛り合わせを持ってきています。全員が長いこと見つめ、結局、ポテトチップスを食べました。\n\n花火が上がったころ、ファクスが鳴ります。イチゴ農家からで、たった一行。「私たちのせいだと言ったときは一面でした。今は？」\n\n今日の新聞を開きます。訂正は五面、ターキーサンドの広告の下でした。'),
    [
      pick('loud', 'n.spring', T('隔天請各州一起開記者會，標題只有一句：「草莓沒有問題，是我們太快了。」', 'Ask the states to hold a joint press conference next day with one headline: "It was not the strawberries. We were too quick."', '翌日、各州と合同で会見を開く。見出しは一つ。「イチゴではありませんでした。早すぎたのは私たちです」'), { add: { voice: 2 } }),
      pick('reply', 'n.spring', T('回傳真道歉，並附上可以貼在賣場的說明', 'Fax back an apology, with a notice shops can put up', 'おわびをファクスで返し、店頭に貼れる説明文を添える'), { add: { voice: 1 } }),
      pick('busy', 'n.spring', T('先存檔。報告裡其實有寫，只是要看到第三段', 'File it. The report does say so, if you read as far as the third paragraph', 'とりあえず保管する。報告書には書いてある。三段落目まで読めば'), { add: { voice: -2 } }),
    ], { mood: 'hope', show: ['x.statement'], at: ATLANTA }),
    /* ---------- Act V: what came after ---------- */
    'n.spring': scene(T(
      '一年後，1997 年春天。你還在，識別證還是寫著「臨時」。\n\n電話又響了。婚禮、午餐會、畢業聚餐。又是春天，又是覆盆子。\n\n去年之後，瓜地馬拉的業者自願改善了水質和衛生。可是沒有人能強制每一座農場都做到，也沒有人能從一盒水果查回農場。\n\n從瓜地馬拉回來的同事帶了一疊當地的資料。「每年五、六月，那邊的孩子也在腹瀉，」對方說，「同一種蟲。很多人喝的是沒處理過的水。這件事，從來沒有人為他們開過記者會。」',
      `A year later, the spring of 1997. You are still here, and your badge still says TEMPORARY.\n\nThe telephones are ringing again. Weddings, luncheons, graduation parties. Spring again, and raspberries again.\n\nSince last year the growers in Guatemala have improved their water and hygiene of their own accord. But nobody could make every farm comply, and nobody could follow a box of fruit back to its farm.\n\nA colleague returns from Guatemala with a pile of local figures. "Every May and June the children there have diarrhoea too," the colleague says. "The same parasite. Many people drink untreated water. Nobody has ever held a press conference for them."`,
      '一年後、1997年の春。あなたはまだここにいて、名札もまだ「臨時」です。\n\nまた電話が鳴り始めました。結婚式、昼食会、卒業祝い。また春で、またラズベリーです。\n\nあれから、グアテマラの生産者たちは自主的に水質と衛生を改善していました。けれど、すべての農場に守らせる権限は誰にもなく、一箱の果物から農場をたどることも誰にもできません。\n\nグアテマラから戻った同僚が、現地の資料の束を持ち帰りました。「毎年5月と6月、向こうの子どもたちも下痢をしているんです」と同僚は言います。「同じ虫です。処理していない水を飲む人が多くて。あの子たちのために記者会見を開いた人は、一人もいません」'),
    go('d.fix', T('和大家一起寫下一版方案', 'Write the next plan together', 'みんなで次の案を書く')), { mood: 'elegy', at: GUATEMALA97 }),
    'd.fix': deduce('multi', T('要讓水果安全地回到餐桌，又不必永遠封鎖一個國家，方案裡該有哪三項？', 'The fruit should come back safely, without shutting out a country for ever. Which three things belong in the plan?', '一つの国をずっと締め出すことなく、果物を安全に食卓へ戻すには。計画に入れるべき三つはどれでしょうか。'), [
      ['water', '灌溉和噴藥都用乾淨的水，也改善當地人喝的水', 'Clean water for irrigation and spraying, and better drinking water for the people who live there', '灌漑にも散布にもきれいな水を使い、住民の飲み水も改善する'],
      ['wash', '請消費者回家多洗幾次就好', 'Simply ask customers to wash the fruit more often at home', '消費者に、家で何度も洗ってもらえば十分'],
      ['code', '每一箱標上農場編號', 'A farm code on every box', '一箱ごとに農場の番号をつける'],
      ['audit', '有執行權的稽核，不合格的農場不能出貨', 'Inspections with real authority, so that a farm which fails cannot ship', '強制力のある検査。不合格の農場は出荷できない'],
      ['swap', '把菜單上的覆盆子都換成草莓', 'Replace every raspberry on every menu with a strawberry', '献立のラズベリーを、すべてイチゴに替える'],
    ], ['water', 'code', 'audit'], T(
      '覆盆子縫隙太多，又經不起搓，清洗有幫助，但洗不掉全部的風險。真正的工作在產地。\n\n1997 年 5 月底，瓜地馬拉暫停對美出口；同年稍後，美國下令擋下全部瓜地馬拉覆盆子。1999 年起，只有通過強制檢查、每箱都有編號的農場能再出貨。制度成功了，代價也很大：1996 年約八十五戶種植者，到 2002 年只剩三戶。',
      'A raspberry has too many crevices and will not stand rubbing. Washing helps, but it cannot remove all the risk. The real work is where the fruit is grown.\n\nAt the end of May 1997 Guatemala suspended exports to the United States, and later that year the United States turned back all Guatemalan raspberries. From 1999 only farms that passed compulsory inspection, with a code on every box, could ship again. The system worked, and it was costly. Of about eighty-five growers in 1996, three were left by 2002.',
      'ラズベリーは隙間が多く、こすり洗いにも耐えません。洗うのは役に立ちますが、リスクをすべて落とすことはできません。本当の仕事は産地にあります。\n\n1997年5月末、グアテマラは米国への輸出を停止。同じ年の後半、米国はグアテマラ産ラズベリーをすべて止めました。1999年からは、義務づけられた検査に合格し、一箱ごとに番号のある農場だけが出荷できるようになります。仕組みは機能しましたが、代償も大きなものでした。1996年に約八十五戸あった生産者は、2002年には三戸になっていました。'), 'n.cake'),
    'n.cake': scene(T(
      '2000 年夏天，費城。一場六月的婚禮之後，七十九位受訪的賓客裡，五十四人生病。\n\n調查員照例問：「還有沒有剩下的食物？」\n\n照例都是沒有。可是這對新人想了想，打開冷凍庫。最裡面有一塊蛋糕，包得好好的，捨不得吃。\n\n兩間實驗室把它分開來驗。糖霜，沒有。蛋糕體，沒有。中間那層覆盆子內餡，有。\n\n四年了。幾千個病人、幾十場婚禮之後，終於有一塊水果開口說話。這次能追到一座農場，所以停下來的也是一座農場，而不是一個國家。',
      `Summer 2000, Philadelphia. After a wedding in June, fifty-four of the seventy-nine people interviewed have been ill.\n\nThe investigators ask, as they always do: "Is there any food left?"\n\nThe answer is always no. But this couple think for a moment and open the freezer. At the very back is a piece of the cake, carefully wrapped. They had not had the heart to eat it.\n\nTwo laboratories take it apart. The icing: nothing. The sponge: nothing. The raspberry filling in the middle: yes.\n\nFour years. After thousands of patients and dozens of weddings, a piece of fruit has spoken at last. This time the trail leads to one farm, so what is stopped is one farm and not a country.`,
      '2000年の夏、フィラデルフィア。6月の結婚式の後、聞き取りに応じた七十九人のうち、五十四人が発症していました。\n\n調査員はいつものように尋ねます。「残っている食べ物はありませんか」\n\nいつもなら答えは「ありません」。けれど、この新婚の二人は少し考え、冷凍庫を開けました。いちばん奥に、ていねいに包まれたケーキが一切れ。もったいなくて、食べられなかったのです。\n\n二つの検査室が、それを分けて調べます。飾りのクリームからは、なし。スポンジからも、なし。真ん中のラズベリーの層から、ありました。\n\n四年です。何千人もの患者と何十もの結婚式の後で、ようやく果物が口を開きました。今度は一つの農場までたどれたので、止まったのも国ではなく、一つの農場でした。'),
    go('n.thirty', T('二十六年後', 'Twenty-six years later', '二十六年後')), { mood: 'hope', show: ['x.timeline'], at: PHILLY }),
    'n.thirty': scene(T(
      '2026 年 7 月，高雄。你在區管中心，識別證上早就沒有「臨時」兩個字了。\n\n美國又爆發環孢子蟲，這次和萵苣有關，最後會有一萬多人生病。疾管署說明，台灣目前沒有個案。\n\n下午，剛報到的同仁來敲門：「有位民眾從美國回來，水瀉兩個多星期。醫院說檢驗正常。」\n\n你放下茶杯。三十年前的那支電話，好像又在耳邊響了起來。\n\n「正常的意思是，」你慢慢地說，「我們找過的東西，都沒有找到。」',
      `July 2026, Kaohsiung. You work at the Regional Center now, and it is a long time since your badge said TEMPORARY.\n\nThere is Cyclospora in the United States again. This time it is linked to lettuce, and more than ten thousand people will have been ill before it ends. Taiwan CDC has explained that there are no cases in Taiwan at present.\n\nIn the afternoon a colleague who has only just joined knocks at your door. "Somebody is back from America with watery diarrhoea. More than two weeks now. The hospital says the tests are normal."\n\nYou put down your tea. A telephone you last heard thirty years ago seems to be ringing again.\n\n"Normal means," you say slowly, "that of the things we looked for, we found none."`,
      '2026年7月、高雄。あなたは区管制センターに勤め、名札から「臨時」の文字が消えて久しくなります。\n\n米国でまたサイクロスポラの流行が起きました。今度はレタスに関連し、患者は最終的に一万人を超えます。台湾の疾病管制署は、現在国内に症例はないと説明しています。\n\n午後、着任したばかりの同僚が扉をたたきました。「米国から戻った方が、水のような下痢をもう二週間以上。病院の検査は正常だそうです」\n\nあなたは湯のみを置きます。三十年前のあの電話が、また耳元で鳴ったような気がしました。\n\n「正常というのはね」とゆっくり言います。「探したものは見つからなかった、という意味なんだ」'),
    [
      pick('order', 'n.gate', T('「請醫師在檢驗單上指定環孢子蟲。然後問，同行的人裡有誰沒事？」', '"Ask the doctor to put Cyclospora on the form by name. And then ask who travelled with them and is perfectly well."', '「検査の依頼用紙に、サイクロスポラと名指しで書いてもらって。それから、一緒に行って何ともない人は誰か、聞いてみて」'), { add: { proof: 1 } }),
      pick('listen', 'n.gate', T('「先打給那位民眾，告訴他，不是他想太多。」', '"First ring that person and say it is not all in the head."', '「まずその方に電話して、気のせいではないと伝えて」'), { add: { voice: 1 } }),
      pick('blame', 'n.gate', T('「新聞說是萵苣，就寫萵苣吧。」', '"The news says lettuce. Put down lettuce."', '「ニュースではレタスだそうだから、レタスと書いておいて」'), { add: { proof: -2, voice: -1 } }),
    ], { mood: 'calm', at: KAOHSIUNG }),
    'n.gate': scene(T(
      '那位民眾補驗了，陰性，是別的毛病，後來也好了。年輕同仁有點失望，你說：「問得很好。下次也這樣問。」\n\n週末是朋友女兒的喜宴，在路邊搭棚辦桌。鞭炮、卡拉 OK、第九道菜。水果盤上來了：西瓜、鳳梨，中間擺了幾顆紅色的莓果。\n\n同桌的人都伸出了牙籤。你的手停在半空中。\n\n隔壁桌正在划拳，笑得很大聲，一個個看起來都好得很。',
      `The traveller was tested again: negative. It was something else, and it passed. Your young colleague is a little disappointed. "It was a good question," you say. "Ask it again next time."\n\nAt the weekend a friend's daughter gets married, with the banquet under a canopy in the street. Firecrackers, karaoke, the ninth course. The fruit platter arrives: watermelon, pineapple, and in the middle a few red berries.\n\nEverybody at your table reaches out with a toothpick. Your hand stops in mid-air.\n\nAt the next table they are playing a drinking game and roaring with laughter, every one of them in the best of health.`,
      '例の方は追加の検査で陰性。別の不調で、その後よくなりました。若い同僚は少しがっかりしています。「いい質問だったよ」とあなたは言いました。「次もそう聞いて」\n\n週末は友人の娘の披露宴。道端にテントを張った、台湾式の宴会です。爆竹、カラオケ、九品目の料理。果物の盛り合わせが来ました。スイカ、パイナップル、真ん中に赤いベリーがいくつか。\n\n同じ卓の人たちが、一斉に楊枝を伸ばします。あなたの手だけが宙で止まりました。\n\n隣のテーブルでは、数当ての遊びで大笑いしています。一人残らず、とても元気そうに。'),
    [
      // one door on screen, five sets of conditions behind it: exactly one of them is ever open
      pick('cake', 'e.cake', DOOR, { requires: [gte('proof', 9), gte('voice', 5), gte('cake', 1)] }),
      pick('next', 'e.nextdoor', DOOR, { requires: [gte('proof', 9), gte('voice', 5), lt('cake', 1)] }),
      pick('five', 'e.pagefive', DOOR, { requires: [gte('proof', 9), lt('voice', 5)] }),
      pick('bowl', 'e.bowl', DOOR, { requires: [lt('proof', 9), gte('voice', 5)] }),
      pick('red', 'e.red', DOOR, { requires: [lt('proof', 9), lt('voice', 5)] }),
    ], { mood: 'calm', at: KAOHSIUNG }),
    /* ---------- Endings ---------- */
    'e.cake': ending('e.cake', 'triumphant', T('冷凍庫最裡面的那一塊', 'The Piece at the Back of the Freezer', '冷凍庫のいちばん奥の一切れ'), T(
      '你想起很久以前的一通電話。你問過一位病人，冷凍庫裡還有沒有婚禮的東西，請先不要丟。對方說都沒了。那天問卷的最後，你用原子筆加了一題。\n\n四年後，費城的調查員問了同樣的話。沒有人知道那一題是不是從你那張影印來的，你也沒有去查。\n\n隔壁桌的阿伯發現你在看他們，隔空敬了你一杯。你舉起茶，對著九十五個從來沒見過面的人，還有一塊捨不得吃的蛋糕，輕輕碰了一下空氣。\n\n散場時，主人家照例打包剩菜。你走過去，認真地寫上日期。',
      `You remember a telephone call from long ago. You had asked a patient whether anything from the wedding was left in the freezer, and to keep it if so. There was nothing. That day, at the foot of the questionnaire, you added one more question in ballpoint.\n\nFour years later the investigators in Philadelphia asked the same thing. Nobody knows whether it came from a photocopy of yours, and you never tried to find out.\n\nAn old man at the next table notices you looking and raises his glass. You lift your tea to ninety-five people you never met and one piece of cake nobody had the heart to eat, and touch it lightly to the air.\n\nWhen the banquet ends the hosts pack up the leftovers, as always. You go over and, very seriously, write the date on each box.`,
      '遠い昔の電話を思い出しました。式の残り物が冷凍庫にあれば捨てないでほしいと、ある患者に頼んだのです。もう何もありませんでした。その日、調査票のいちばん下に、あなたはボールペンで質問を一つ書き足しました。\n\n四年後、フィラデルフィアの調査員が同じことを尋ねました。あなたの用紙のコピーが元なのかどうか、知る人はいません。確かめようともしませんでした。\n\n隣のテーブルのおじいさんが視線に気づき、杯を掲げてくれました。あなたはお茶を持ち上げ、一度も会ったことのない九十五人と、もったいなくて食べられなかった一切れのケーキに、そっと乾杯します。\n\nお開きになると、いつものように残り物が包まれていきます。あなたは近づいて、大まじめに、一つずつ日付を書きました。'), [fx('clusterDetectionDays', -4), fx('trust', 5)]),
    'e.nextdoor': ending('e.nextdoor', 'triumphant', T('九十五個沒事的人', 'Ninety-Five People Who Were Fine', '何ともなかった九十五人'), T(
      '你們找對了水果，也替另一種水果把名字洗乾淨，還讓被點名的人看到全部的資料。這三件事，很少有人一次做齊。\n\n後來你教新進人員，第一堂課總是先放一張宴會廳的照片。「哪裡有線索？」大家都指向病得最重的那一桌。你搖搖頭，指向隔壁。\n\n「他們不會打電話來，」你說，「所以我們打過去。」\n\n隔壁桌的阿伯發現你在看，隔空敬了你一杯。你回敬了一杯茶，然後放心地吃了一片西瓜。',
      `You found the right fruit, cleared the name of the wrong one, and showed all the data to the people you had named. Few investigations manage all three.\n\nLater, when you teach new staff, the first lesson always opens with a photograph of a banquet hall. "Where is the clue?" Everybody points to the table that was sickest. You shake your head and point to the one beside it.\n\n"They will not ring us," you say. "So we ring them."\n\nAn old man at the next table sees you looking and raises his glass. You answer with your tea, and then, with an easy mind, you eat a slice of watermelon.`,
      '正しい果物を突き止め、もう一つの果物の汚名をすすぎ、名指しした相手にはすべてのデータを見せました。この三つが一度にそろうことは、めったにありません。\n\nのちに新人を教えるとき、最初の授業はいつも宴会場の写真から始まります。「手がかりはどこ？」。みんな、いちばん具合の悪かった卓を指します。あなたは首を振り、その隣を指しました。\n\n「あの人たちは電話をかけてきません」とあなたは言います。「だから、こちらからかけるんです」\n\n隣のテーブルのおじいさんが視線に気づき、杯を掲げてくれました。あなたはお茶で応え、それから安心して、スイカを一切れ食べました。'), [fx('clusterDetectionDays', -4), fx('trust', 5)]),
    'e.pagefive': ending('e.pagefive', 'bittersweet', T('第五版', 'Page Five', '五面'), T(
      '答案是對的。每一張菜單、每一通電話、每一張發票，都指向同一種水果。\n\n只是很多人沒有聽見。他們記得的是春天的頭版，後來就不看報紙了。有人到今天還不買草莓，有人認定那是一場貿易戰。\n\n同桌的長輩推推你：「草莓不要吃喔，以前美國有毒死人。」你想說，那次沒有確認有人因此過世，也不是草莓。可是第十道菜上來了，音樂很大聲。\n\n你這才明白，查出真相是一份工作，把它說清楚是另一份。你只做完了一份。',
      `The answer was right. Every menu, every telephone call and every invoice pointed to the same fruit.\n\nOnly a great many people never heard it. They remembered the front page in spring, and after that they stopped reading. Some still do not buy strawberries. Some are sure it was a trade war.\n\nAn elderly relative nudges you. "Don't eat strawberries. They poisoned people in America once." You want to say that no death was confirmed, and that it was not the strawberries. But the tenth course has arrived, and the music is very loud.\n\nFinding the truth is one job, you realise, and telling it well is another. You finished one of them.`,
      '答えは正しかったのです。どの献立表も、どの電話も、どの納品書も、同じ果物を指していました。\n\nただ、多くの人の耳には届きませんでした。覚えているのは春の一面だけで、その後は新聞を読まなくなったのです。今でもイチゴを買わない人がいます。あれは貿易戦争だったと信じる人もいます。\n\n同じ卓の年配の人が、あなたをつつきました。「イチゴはだめだよ。昔アメリカで人が死んだんだから」。死亡は確認されていないし、イチゴでもなかった。そう言いかけたとき、十品目が運ばれ、音楽が大きくなりました。\n\n真相を突き止めるのは一つの仕事。それをきちんと伝えるのは、もう一つの仕事。あなたが終えたのは、片方だけでした。'), [fx('clusterDetectionDays', -2), fx('trust', -2)]),
    'e.bowl': ending('e.bowl', 'pyrrhic', T('整盤水果', 'The Whole Fruit Bowl', '果物の盛り合わせ、まるごと'), T(
      '你們說話一直很誠懇，大家也願意聽。問題是，你們自己也不太確定要說什麼。\n\n於是那個夏天，人們什麼莓果都不敢買。草莓、藍莓、黑莓，連果醬都少賣了。好幾種農民一起賠錢，而線索最完整的，從頭到尾只有其中一種。\n\n隔壁桌的小朋友問你：「這個可以吃嗎？」你想了很久，說：「應該可以。」\n\n孩子很相信你，吃了。你希望自己當年多打了那幾通電話。',
      `You always spoke honestly, and people were willing to listen. The trouble was that you were never quite sure what to tell them.\n\nSo that summer people were afraid to buy any berry at all. Strawberries, blueberries, blackberries; even jam sold badly. Several kinds of farmer lost money together, when all along the evidence was strong against only one.\n\nA child from the next table asks you: "Is this all right to eat?" You think for a long time. "It should be."\n\nThe child trusts you and eats it. You wish you had made those few extra telephone calls.`,
      'いつも誠実に話したので、人々は耳を傾けてくれました。困ったのは、何を伝えるべきか、自分たちにもよく分かっていなかったことです。\n\nその夏、人々はどのベリーも買うのが怖くなりました。イチゴ、ブルーベリー、ブラックベリー。ジャムまで売れ行きが落ちました。何種類もの農家が一緒に損をしましたが、確かな証拠がそろっていたのは、最初から一つだけでした。\n\n隣のテーブルの子どもが尋ねます。「これ、食べても大丈夫？」。あなたは長いこと考え、「たぶんね」と答えました。\n\n子どもはあなたを信じて、食べました。あのとき、あと何本か電話をかけておけばよかった。'), [fx('clusterDetectionDays', 1), fx('trust', 1)]),
    'e.red': ending('e.red', 'grim', T('反正是紅色的', 'Something Red, Anyway', 'とにかく赤いやつ'), T(
      '疫情自己停了。產季結束，水果沒了，病人也就沒有再增加。\n\n草莓農等的道歉一直沒有來。覆盆子農拿到一紙禁令，沒有人向他們解釋數字是怎麼算的。醫師們還是沒聽過那種蟲。\n\n喜宴上有人問你，當年美國那件事到底是什麼水果。你發現自己也要想一下。\n\n「反正是紅色的。」對方替你回答，大家都笑了。\n\n隔壁那一桌沒有笑。從頭到尾，沒有人好好聽過他們說的話。',
      `The outbreak stopped by itself. The season ended, the fruit was gone, and no new patients came.\n\nThe apology the strawberry growers were waiting for never arrived. The raspberry growers received a ban, and nobody explained to them how the figures had been worked out. Doctors had still not heard of the parasite.\n\nAt the banquet somebody asks you which fruit it was, that business in America. You find that you have to think.\n\n"Something red, anyway," they answer for you, and everybody laughs.\n\nThe next table does not laugh. From beginning to end, nobody had really listened to them.`,
      '流行は勝手に止まりました。収穫期が終わり、果物がなくなり、新しい患者も出なくなったのです。\n\nイチゴ農家が待っていた謝罪は、とうとう届きませんでした。ラズベリー農家に届いたのは禁輸の通知で、数字の根拠を説明した人はいません。医師たちは、いまだにその虫の名を知りません。\n\n宴席で誰かが尋ねます。昔アメリカであったあれ、何の果物だったの。考え込んでいる自分に気づきました。\n\n「とにかく赤いやつだよね」と相手が代わりに答え、みんなが笑いました。\n\n隣のテーブルは笑いません。最初から最後まで、あちらの話に本気で耳を傾けた人はいなかったのです。'), [fx('clusterDetectionDays', 3), fx('trust', -4)]),
    'e.spring': ending('e.spring', 'grim', T('明年春天', 'Next Spring', '来年の春'), T(
      '你寫了「調查仍在進行中」。每個字都正確，沒有人能挑毛病。\n\n那年夏天，產季結束，病例慢慢變少，大家鬆了一口氣。檔案夾放進櫃子裡，標籤寫著「來源未定」。草莓的名聲也跟著留在裡面，未定。\n\n隔年四月，電話又響了。婚禮、午餐會、畢業聚餐。一千多人。\n\n你接起來，對方說：「我們這裡有一群人腹瀉，拖了好幾週。」你知道答案。你去年就知道了。',
      `You wrote: "The investigation is continuing." Every word was correct and nobody could find fault with it.\n\nThat summer the season ended, the cases dwindled, and everybody breathed out. The folder went into a cabinet with a label that said SOURCE UNDETERMINED. The good name of the strawberry went in with it, undetermined too.\n\nThe following April the telephones rang again. Weddings, luncheons, graduation parties. More than a thousand people.\n\nYou pick up. "We have a group of people with diarrhoea," says the voice. "It has gone on for weeks." You know the answer. You knew it last year.`,
      '「調査は継続中です」とあなたは書きました。一字一句正しく、誰にも文句はつけられません。\n\nその夏、収穫期が終わって患者は減り、みな胸をなで下ろしました。書類は戸棚にしまわれ、ラベルには「原因未確定」。イチゴの名誉も一緒に、未確定のまま。\n\n翌年の4月、また電話が鳴り始めます。結婚式、昼食会、卒業祝い。千人を超えました。\n\n受話器を取ると、声が言います。「下痢の人が何人も出て、何週間も続いているんです」。答えは分かっていました。去年から、分かっていたのです。'), [fx('clusterDetectionDays', 5), fx('trust', -3)]),
  },
  exhibits: {
    'x.calls': table(T('喇叭裡的聲音：新聞在 6 月 24 日整理的病例', 'The voices on the speaker: cases as reported in the press on 24 June', 'スピーカーの声：6月24日に報道された患者数'),
      [T('地點', 'Place', '場所'), T('病例', 'Cases', '患者数')], [
        [T('休士頓', 'Houston', 'ヒューストン'), T('確診 55，疑似 96', '55 confirmed, 96 suspected', '確定55、疑い96')],
        [T('佛州', 'Florida', 'フロリダ州'), 71],
        [T('多倫多', 'Toronto', 'トロント'), T('將近 70', 'nearly 70', '70近く')],
        [T('紐約州', 'New York', 'ニューヨーク州'), 43],
        [T('紐澤西州', 'New Jersey', 'ニュージャージー州'), T('至少 33', 'at least 33', '少なくとも33')],
        [T('麻州', 'Massachusetts', 'マサチューセッツ州'), 28],
        [T('俄亥俄州', 'Ohio', 'オハイオ州'), 28],
      ], T('依 1996 年 6 月 24 日美聯社報導整理；6 月 17 日當天還沒有這麼齊全。各地的算法不同。', 'From an Associated Press report of 24 June 1996. On 17 June the list was less complete. Places counted in different ways.', '1996年6月24日のAP通信の報道による。6月17日の時点では、ここまでそろっていません。数え方は場所によって異なります。')),
    'x.parasite': doc(T('環孢子蟲：給臨時人員的一頁說明', 'Cyclospora: one page for temporary staff', 'サイクロスポラ：臨時職員のための一枚'), T(
      '名稱：Cyclospora cayetanensis，感染小腸的單細胞寄生蟲。\n\n大小：直徑 8 至 10 微米。\n\n症狀：水瀉、食慾不振、體重減輕、腹部痙攣、脹氣、噁心、疲倦。沒有治療的話可能拖上數週，好了又復發。\n\n潛伏期：平均約一週。\n\n傳播：剛排出的卵囊沒有感染力，要在環境中幾天到幾週才成熟，所以不太可能直接人傳人。\n\n檢驗：一般檢查容易漏掉，必須指名。用特殊染色，或在紫外光下觀察。\n\n治療：有效的抗生素組合，由醫師開立。\n\n其他：耐氯。',
      'Name: Cyclospora cayetanensis, a single-celled parasite of the small intestine.\n\nSize: 8 to 10 micrometres across.\n\nSymptoms: watery diarrhoea, loss of appetite and weight, cramps, wind, nausea, tiredness. Untreated, it can last for weeks, ease, and come back.\n\nIncubation: about a week on average.\n\nSpread: when passed, the oocysts cannot infect. They need days to weeks in the environment to mature, so direct spread between people is unlikely.\n\nTesting: routine examination easily misses it. Ask for it by name. Special stains, or ultraviolet light.\n\nTreatment: an effective antibiotic combination, prescribed by a doctor.\n\nAlso: resistant to chlorine.',
      '名称：Cyclospora cayetanensis。小腸に感染する単細胞の寄生虫。\n\n大きさ：直径8〜10マイクロメートル。\n\n症状：水のような下痢、食欲不振、体重減少、腹部のけいれん、膨満感、吐き気、だるさ。治療しないと数週間続き、治まっては再発することがある。\n\n潜伏期間：平均で約一週間。\n\n広がり方：排出直後のオーシストに感染力はない。環境中で数日から数週間かけて成熟するため、人から人へ直接うつる可能性は低い。\n\n検査：通常の検査では見落としやすい。名指しで依頼すること。特殊な染色、または紫外線で観察する。\n\n治療：有効な抗菌薬の組み合わせを医師が処方する。\n\nその他：塩素に強い。')),
    'x.rooms': table(T('5 月 23 日午餐會：吃了與沒吃的人', 'The luncheon of 23 May: who ate it and who did not', '5月23日の昼食会：食べた人と食べなかった人'),
      [T('食物', 'Food', '食べ物'), T('吃了：病／總', 'Ate it: ill / all', '食べた：発症／全体'), T('沒吃：病／總', 'Did not: ill / all', '食べなかった：発症／全体')], [
        [T('覆盆子', 'Raspberries', 'ラズベリー'), T('33／37（89%）', '33 / 37 (89%)', '33／37（89％）'), T('4／24（17%）', '4 / 24 (17%)', '4／24（17％）')],
        [T('草莓', 'Strawberries', 'イチゴ'), T('34／49（69%）', '34 / 49 (69%)', '34／49（69％）'), T('4／13（31%）', '4 / 13 (31%)', '4／13（31％）')],
        [T('馬鈴薯沙拉', 'Potato salad', 'ポテトサラダ'), T('16／19（84%）', '16 / 19 (84%)', '16／19（84％）'), T('20／42（48%）', '20 / 42 (48%)', '20／42（48％）')],
      ], T('依 1998 年發表的完整研究，64 人中 38 人發病。1996 年 6 月的初步報告是 37 人。各列總數不同，因為不是每個人對每樣食物都有回答。', 'From the full study published in 1998: 38 of 64 fell ill. The first report in June 1996 had 37. Totals differ by row because not everybody had an answer for every food.', '1998年発表の詳しい研究による。64人中38人が発症。1996年6月の速報では37人でした。すべての食べ物に全員が答えたわけではないため、行ごとに合計が違います。')),
    'x.next': table(T('一牆之隔', 'Either side of a wall', '壁をはさんで'),
      [T('誰', 'Who', '誰'), T('吃到的莓果', 'Berries eaten', '食べたベリー'), T('結果', 'Outcome', '結果')], [
        [T('這一間，64 人', 'This room, 64 people', 'こちらの部屋、64人'), T('覆盆子和草莓', 'Raspberries and strawberries', 'ラズベリーとイチゴ'), T('38 人發病', '38 ill', '38人が発症')],
        [T('隔壁，95 人', 'Next door, 95 people', '隣の部屋、95人'), T('同一來源的草莓', 'Strawberries from the same source', '同じ仕入れのイチゴ'), T('無人發病', 'Nobody ill', '発症者なし')],
        [T('當晚的一位客人', 'One guest that evening', 'その晩の客一人'), T('只有覆盆子', 'Raspberries only', 'ラズベリーだけ'), T('確診', 'Confirmed case', '感染を確認')],
      ], T('依美國疾病管制與預防中心 1996 年 6 月 28 日週報與 1998 年的研究整理。', 'From the weekly report of the US Centers for Disease Control and Prevention, 28 June 1996, and the 1998 study.', '米国疾病対策センターの1996年6月28日の週報と、1998年の研究による。')),
    'x.sporadic': table(T('紐澤西的電話：誰吃過覆盆子', 'The New Jersey calls: who had eaten raspberries', 'ニュージャージーの電話：ラズベリーを食べた人'),
      [T('組別', 'Group', '群'), T('吃過／有回答', 'Ate them / answered', '食べた／回答者'), T('比例', 'Share', '割合')], [
        [T('沒參加聚會的病人', 'Patients who went to no event', '集まりに出ていない患者'), T('20／29', '20 / 29', '20／29'), '69%'],
        [T('健康的人', 'Healthy people', '健康な人'), T('4／60', '4 / 60', '4／60'), '7%'],
      ], T('依 1996 年 7 月 19 日週報。號碼加一減一是佛州的做法，當地找到 150 位健康的人和 86 位病人比較。', 'From the weekly report of 19 July 1996. Adding and subtracting one was the method in Florida, where 150 healthy people were compared with 86 patients.', '1996年7月19日の週報による。番号に一を足し引きするのはフロリダの方法で、健康な150人と患者86人を比べています。')),
    'x.menus': table(T('走廊上的四十二張菜單', 'Forty-two menus in a corridor', '廊下の四十二枚'),
      [T('項目', 'Item', '項目'), T('場數', 'Events', '集まりの数')], [
        [T('正在調查的聚會', 'Events under investigation', '調査中の集まり'), 42],
        [T('只上覆盆子，或和其他莓果分開裝', 'Raspberries the only berry, or served apart', 'ベリーはラズベリーだけ、または別々に提供'), T('12（29%）', '12 (29%)', '12（29％）')],
        [T('已追到來源', 'Traced to their source', '仕入れ元を追跡済み'), 21],
        [T('其中唯一來源是瓜地馬拉', 'Of those, Guatemala the only source', 'うち、グアテマラが唯一の産地'), 17],
      ], T('截至 1996 年 7 月 19 日。除少數資料不足者外，42 場都供應了覆盆子。全年最後定案為 55 場。', 'As of 19 July 1996. Raspberries were served at all 42, apart from a few with too little information. The final count for the year was 55.', '1996年7月19日時点。情報の足りない少数を除き、42すべてでラズベリーが出ていました。この年の最終的な数は55です。')),
    'x.canada': map(T('加拿大：覆盆子去了哪裡', 'Canada: where the raspberries went', 'カナダ：ラズベリーの行き先'), [50, -92], 2700, [
      [43.77, -79.41, 'case', T('安大略：進口約 20%，232 例', 'Ontario: about 20% of imports, 232 cases', 'オンタリオ州：輸入の約20％、232例')],
      [46.8, -71.2, 'site', T('魁北克：進口約 79%，病例很少？', 'Quebec: about 79% of imports, few cases?', 'ケベック州：輸入の約79％、患者はわずか？')],
      [49.28, -123.1, 'control', T('卑詩省：沒有進口，病例沒有增加', 'British Columbia: none imported, no rise', 'ブリティッシュコロンビア州：輸入なし、増加なし')],
      [50.45, -104.6, 'control', T('薩克其萬省：沒有進口，病例沒有增加', 'Saskatchewan: none imported, no rise', 'サスカチュワン州：輸入なし、増加なし')],
      [49.9, -97.1, 'control', T('曼尼托巴省：沒有進口，病例沒有增加', 'Manitoba: none imported, no rise', 'マニトバ州：輸入なし、増加なし')],
      [44.65, -63.6, 'control', T('大西洋各省：沒有進口，病例沒有增加', 'Atlantic provinces: none imported, no rise', '大西洋沿岸諸州：輸入なし、増加なし')],
    ]),
    'x.links': links(T('從蛋糕往回走', 'Backwards from the cake', 'ケーキからさかのぼる'), [
      ['party', 'case', T('聚會', 'The party', '集まり')],
      ['cater', 'place', T('外燴或店家', 'Caterer or shop', '仕出し屋・店')],
      ['whole', 'contact', T('批發商', 'Wholesaler', '卸売業者')],
      ['import', 'contact', T('進口商', 'Importer', '輸入業者')],
      ['export', 'contact', T('出口商', 'Exporter', '輸出業者')],
      ['fa', 'event', T('農場？', 'Farm?', '農場？')],
      ['fb', 'event', T('農場？', 'Farm?', '農場？')],
      ['fc', 'event', T('農場？', 'Farm?', '農場？')],
    ], [
      ['party', 'cater', T('收據', 'receipt', 'レシート')], ['cater', 'whole', T('發票', 'invoice', '納品書')], ['whole', 'import', T('發票', 'invoice', '納品書')],
      ['import', 'export', T('貨運單', 'waybill', '運送状')], ['export', 'fa', T('混在一起', 'mixed', '混載')], ['export', 'fb', T('混在一起', 'mixed', '混載')], ['export', 'fc', T('混在一起', 'mixed', '混載')],
    ]),
    'x.statement': doc(T('7 月 19 日週報（摘要改寫）', 'The weekly report of 19 July (paraphrased)', '7月19日の週報（要約）'), T(
      '實驗室確診：約 850 例。\n\n調查中的 42 場聚會，除少數資料不足者外，都供應了覆盆子。\n\n已完成追查的 21 場，全部確定或可能使用瓜地馬拉的覆盆子；其中 17 場，唯一的來源是瓜地馬拉。\n\n最早歸給草莓的三場 5 月聚會，其中一場也供應了覆盆子，另外兩場可能也有。\n\n受檢的覆盆子還沒有找到環孢子蟲，標準的檢驗方法仍在開發。污染的方式與地點仍在調查。',
      'Confirmed by laboratories: about 850 cases.\n\nRaspberries were served at the 42 events under investigation, apart from a few with too little information.\n\nAll 21 events traced so far definitely or possibly used raspberries from Guatemala. For 17 of them it was the only source.\n\nOf three May events first put down to strawberries, one had served raspberries too, and the other two may have.\n\nCyclospora has not been found on the raspberries tested. Standard methods are still being developed. How and where the contamination happened is under investigation.',
      '検査で確認された患者：約850例。\n\n調査中の42の集まりでは、情報の足りない少数を除き、ラズベリーが出されていた。\n\n追跡を終えた21の集まりはすべて、グアテマラ産のラズベリーを使っていたか、使った可能性がある。うち17では、それが唯一の産地だった。\n\n当初イチゴが原因とされた5月の三つの集まりのうち、一つではラズベリーも出され、残る二つにも出された可能性がある。\n\n検査したラズベリーから、サイクロスポラは見つかっていない。標準的な検査法は開発中。汚染の経路と場所は調査中。')),
    'x.timeline': timeline(T('一種慢吞吞的蟲', 'A parasite in no hurry', '急がない虫'), [
      [T('1996 年 5 月 11 日', '11 May 1996', '1996年5月11日'), T('多倫多的婚禮，49 位賓客有 35 人發病', 'The wedding in Toronto: 35 of 49 guests fall ill', 'トロントの結婚式。招待客49人中35人が発症')],
      [T('5 月 23 日', '23 May', '5月23日'), T('南卡羅來納州，同一天兩場午餐', 'South Carolina: two lunches on one day', 'サウスカロライナ州で、同じ日に二つの昼食会')],
      [T('6 月', 'June', '6月'), T('休士頓勸民眾暫時別吃草莓', 'Houston advises people to avoid strawberries', 'ヒューストンがイチゴを控えるよう呼びかけ')],
      [T('6 月 17 日', '17 June', '6月17日'), T('每週三次的協調電話會議開始', 'Conference calls begin, three a week', '週三回の電話会議が始まる')],
      [T('7 月 3 日', '3 July', '7月3日'), T('佛州提醒民眾避開瓜地馬拉覆盆子', 'Florida warns consumers about Guatemalan raspberries', 'フロリダ州が、グアテマラ産ラズベリーへの注意を呼びかけ')],
      [T('7 月 19 日', '19 July', '7月19日'), T('聯邦週報公布追查結果', 'The federal weekly report gives the traceback', '連邦の週報が追跡結果を公表')],
      [T('1997 年春', 'Spring 1997', '1997年春'), T('再度爆發，共 1,012 例；5 月底停止出口', 'It returns: 1,012 cases. Exports stop at the end of May', '再び流行し1,012例。5月末に輸出停止')],
      [T('1997 年底', 'Late 1997', '1997年末'), T('美國擋下所有瓜地馬拉覆盆子', 'The United States turns back all Guatemalan raspberries', '米国がグアテマラ産ラズベリーをすべて差し止め')],
      [T('1999 年', '1999', '1999年'), T('通過檢查、逐箱編號的農場恢復出口', 'Inspected farms with coded boxes may export again', '検査に合格し、箱ごとに番号をつけた農場が輸出を再開')],
      [T('2000 年 6 月', 'June 2000', '2000年6月'), T('費城的婚禮蛋糕驗出環孢子蟲的 DNA', 'Cyclospora DNA is found in a wedding cake in Philadelphia', 'フィラデルフィアのウェディングケーキからサイクロスポラのDNAを検出')],
    ]),
  },
  debrief: {
    history: T(
      '1996 年春夏，美國 20 州、華盛頓特區與加拿大兩省共通報 1,465 例環孢子蟲感染，其中 978 例經實驗室確診。約一半和 55 場聚會有關，另一半沒有參加任何已知的活動。\n\n起初的矛頭指向加州草莓。休士頓的病人都吃過草莓，市府勸民眾暫時不要吃。草莓業者估計損失約 2,000 萬美元。\n\n轉折之一是 5 月 23 日南卡羅來納州的午餐會。草莓、覆盆子與馬鈴薯沙拉都和發病有關，但隔壁房間的 95 人吃了同一來源的草莓、沒有覆盆子，無人發病。紐澤西的病例對照研究中，69% 的病人吃過覆盆子，健康的人只有 7%。佛州、安大略省和其他地方的研究，加上發票追查與進口紀錄，共同指向瓜地馬拉進口的新鮮覆盆子。安大略省有一場群聚沒有供應覆盆子，是保留下來的例外。\n\n當年檢驗的覆盆子一直沒有找到病原，污染的方式也沒有查明；主要的假說是噴灑農藥時用了受污染的水。1997 年春天疫情再起，共 1,012 例。瓜地馬拉停止出口，美國在同年稍後全面禁止。1999 年起，符合強制性計畫的農場才恢復出口。2000 年，費城一塊冷凍的婚禮蛋糕在覆盆子內餡驗出環孢子蟲的 DNA，並追到一座農場。\n\n2026 年夏天，美國再次發生大規模環孢子蟲疫情，與來自墨西哥的結球萵苣有關，共 12,883 例、2 人死亡。調查仍無法確定萵苣是怎麼被污染的。台灣疾管署在 7 月 17 日說明，當時國內沒有個案。',
      'In the spring and summer of 1996, 1,465 cases of Cyclospora infection were reported from twenty American states, the District of Columbia and two Canadian provinces; 978 were confirmed by laboratories. About half were linked to 55 events. The other half had been to no known event at all.\n\nAt first the finger pointed at California strawberries. The patients in Houston had all eaten them, and the city advised residents to avoid them. The industry put its losses at about 20 million dollars.\n\nOne turning point was a luncheon in South Carolina on 23 May. Strawberries, raspberries and potato salad were all associated with illness, but 95 people in the next room had eaten strawberries from the same source and no raspberries, and none fell ill. In the New Jersey case-control study 69% of patients had eaten raspberries against 7% of healthy people. Studies in Florida, Ontario and elsewhere, with invoices and import records, pointed together to fresh raspberries imported from Guatemala. One cluster in Ontario had been served no raspberries, and it stands in the record as an exception.\n\nThe parasite was never found on the raspberries tested that year, and how they were contaminated was never established; the leading hypothesis is contaminated water used for spraying. In the spring of 1997 it happened again, with 1,012 cases. Guatemala stopped exporting, and later that year the United States banned the fruit. From 1999 farms in a compulsory programme could export again. In 2000 Cyclospora DNA was found in the raspberry filling of a frozen wedding cake in Philadelphia, and the trail led to one farm.\n\nIn the summer of 2026 the United States had another large outbreak, linked to iceberg lettuce from Mexico: 12,883 cases and 2 deaths. How the lettuce was contaminated could not be determined. Taiwan CDC said on 17 July that there were no cases in Taiwan at that time.',
      '1996年の春から夏にかけて、米国の20州と首都ワシントン、カナダの2州から、サイクロスポラ感染1,465例が報告されました。うち978例は検査で確認されています。約半数は55の集まりに関連し、残る半数は、知られている集まりには出ていませんでした。\n\n当初疑われたのは、カリフォルニア産のイチゴです。ヒューストンの患者はみなイチゴを食べており、市は控えるよう呼びかけました。業界は損失を約2,000万ドルと見積もっています。\n\n転機の一つが、5月23日のサウスカロライナ州の昼食会でした。イチゴ、ラズベリー、ポテトサラダのすべてが発症と関連しましたが、隣の部屋の95人は同じ仕入れのイチゴを食べ、ラズベリーは出ず、誰も発症していません。ニュージャージーの症例対照研究では、ラズベリーを食べた人は患者の69％、健康な人の7％でした。フロリダやオンタリオなどの研究、納品書の追跡、輸入記録が、そろってグアテマラから輸入された生のラズベリーを指しました。オンタリオの一つの集団ではラズベリーが出ておらず、例外として記録に残っています。\n\nその年に検査したラズベリーから病原体は見つからず、汚染の経路も分かっていません。有力な仮説は、農薬の散布に使った水の汚染です。1997年の春にも再発し、1,012例。グアテマラは輸出を止め、米国も同じ年の後半に全面的に禁止しました。1999年から、義務的な計画に参加する農場が輸出を再開します。2000年、フィラデルフィアで冷凍されていたウェディングケーキのラズベリーの層からサイクロスポラのDNAが見つかり、一つの農場にたどり着きました。\n\n2026年の夏、米国ではメキシコ産の玉レタスに関連する大規模な流行が再び起き、12,883例、死亡2例。レタスがどう汚染されたかは特定できませんでした。台湾の疾病管制署は7月17日、その時点で国内に症例はないと説明しています。'),
    lessons: [
      T('沒生病的人也是證據。只問病人，只會知道大家吃了什麼；和健康的人比較，才看得出差別。', 'People who did not fall ill are evidence too. Ask only patients and you learn what people eat. Compare them with the well and you see what was different.', '病気にならなかった人も証拠です。患者だけに聞いても、人が何を食べるかしか分かりません。健康な人と比べて初めて、違いが見えます。'),
      T('把混合的食物拆開來問。菜名不是配料表，裝飾也要算。', 'Take mixed dishes apart. The name of a dish is not its list of ingredients, and decoration counts.', '混ざった料理は分けて尋ねます。料理名は材料表ではなく、飾りも数に入ります。'),
      T('檢驗「正常」，只代表找過的東西沒有找到。腹瀉拖很久時，告訴醫師旅遊史和飲食史，必要時指定檢驗環孢子蟲。', 'A "normal" test means only that what was looked for was not found. If diarrhoea goes on, tell the doctor where you have been and what you have eaten, and where it fits ask for Cyclospora by name.', '検査が「正常」でも、探したものが見つからなかったというだけです。下痢が長引くときは、渡航歴と食べたものを医師に伝え、必要ならサイクロスポラを名指しで調べてもらいましょう。'),
      T('太早點名會傷到無辜的人，太晚點名會讓更多人生病。說出證據到哪裡、還缺什麼；說錯了，用一樣大的版面更正。', 'Name a food too early and you hurt the innocent; too late and more people fall ill. Say how far the evidence goes and what is missing, and give a correction as much space as the mistake.', '早すぎる名指しは罪のない人を傷つけ、遅すぎれば患者が増えます。証拠がどこまでで、何が足りないかを伝え、誤りは同じ大きさの紙面で訂正します。'),
      T('能追到農場，就不必懲罰整個國家。產地的乾淨用水，保護的是兩邊的人。', 'If you can trace to the farm you need not punish the country. Clean water where food is grown protects people at both ends.', '農場までたどれれば、国全体を罰する必要はありません。産地のきれいな水は、両側の人を守ります。'),
    ],
    sources: [
      'CDC. Outbreaks of Cyclospora cayetanensis Infection, United States, 1996. MMWR, 28 June 1996',
      'CDC. Update: Outbreaks of Cyclospora cayetanensis Infection, United States and Canada, 1996. MMWR, 19 July 1996',
      'Herwaldt BL, Ackers ML. An Outbreak in 1996 of Cyclosporiasis Associated with Imported Raspberries. N Engl J Med, 1997 (totals read in an EID editorial of 1999)',
      'Caceres VM, et al. A foodborne outbreak of cyclosporiasis caused by imported raspberries. J Fam Pract, 1998',
      'Katz D, et al. Cyclosporiasis Associated with Imported Raspberries, Florida, 1996. Public Health Rep, 1999',
      'Manuel DG, et al. An outbreak of cyclosporiasis in 1996 associated with consumption of fresh berries, Ontario. Can J Infect Dis, 2000',
      'Colley DG. Widespread Foodborne Cyclosporiasis Outbreaks Present Major Challenges. Emerg Infect Dis, 1996',
      'CDC. Outbreaks of Pseudo-Infection with Cyclospora and Cryptosporidium, Florida and New York City, 1995. MMWR, 1997',
      'Herwaldt BL, Beach MJ. The Return of Cyclospora in 1997. Ann Intern Med, 1999 (abstract)',
      'Bern C, et al. Epidemiologic Studies of Cyclospora cayetanensis in Guatemala. Emerg Infect Dis, 1999',
      'Calvin L, Flores L, Foster W. Case Study: Guatemalan Raspberries and Cyclospora. IFPRI, 2003',
      'Ho AY, et al. Outbreak of Cyclosporiasis Associated with Imported Raspberries, Philadelphia, 2000. Emerg Infect Dis, 2002',
      'Associated Press, 24 June 1996; Supermarket News, 29 July 1996',
      'CDC. Cyclospora Outbreak Linked to Iceberg Lettuce, 2026; CIDRAP on the closing of the FDA investigation; Taiwan CDC remarks of 17 July 2026 as reported in the press',
    ],
    dramatized: T(
      '玩家是虛構角色，查無台灣學生參與這次調查的紀錄。所有對話、組長、檢驗員、電話裡的病人、一頭霧水的陌生人、超市裡的母親、草莓農的傳真、出口業者代表的發言、從瓜地馬拉回來的同事、第五版的廣告、睡沙發的代表，以及 2026 年的民眾、年輕同仁和喜宴，都是創作。「頭版與第五版」的感慨取自當時草莓業者對媒體說過的話，傳真本身是虛構的。有顧客因為新聞改買覆盆子，這一點來自本案最初的整理資料，原報導我們沒有讀到。\n\n真實的調查是由各州、加拿大與聯邦各自完成，再彙整在一起；遊戲讓玩家選三條線索，是為了玩法。隔壁房間的資料由南卡羅來納州的調查人員取得，沒有工讀生在電話上把他們叫住。7 月 19 日的報告實際上就指出了瓜地馬拉覆盆子，選擇等待的路線與結局是假設。合辦記者會為草莓澄清也是假設。「追問冷凍庫」與費城蛋糕之間的關聯是創作。\n\n場所、外燴、超市、進出口商、農場與 2026 年的廠商都不寫出名稱。地圖與鏡頭的位置只是示意。遊戲裡沒有畫出佛州的兩條曲線，因為我們只讀到相關程度，沒有讀到逐週的數字。',
      'The player is invented; we found no record of a student from Taiwan in this investigation. All dialogue is invented, and so are the team leader, the technician, the patient on the telephone, the bewildered stranger, the mother in the supermarket, the strawberry grower\'s fax, the remarks of the exporters\' representative, the colleague back from Guatemala, the advertisement on page five, the delegates on sofas, and in 2026 the traveller, the young colleague and the banquet. The complaint about page one and page five comes from something the strawberry industry told the press at the time; the fax does not. That some shoppers bought raspberries instead comes from the compilation this case began with; we did not read the original report.\n\nThe real work was done separately by the states, by Canada and by the federal side, and then put together. Letting the player choose three leads is a device of the game. The data from the next room were obtained by investigators in South Carolina; no student stopped them on the telephone. The real report of 19 July did point to Guatemalan raspberries, so the route that waits, and its ending, are hypothetical. So is a joint press conference to clear the strawberries. The link between a question about the freezer and the cake in Philadelphia is invented.\n\nVenues, caterers, supermarkets, traders, farms and the company of 2026 are not named. Positions on the maps are illustrative. We do not draw the two Florida curves, because we read how closely they matched but not the weekly figures.',
      'プレイヤーは架空の人物で、台湾の学生がこの調査に加わった記録は見つかっていません。会話はすべて創作です。班長、検査員、電話口の患者、戸惑う見知らぬ人、スーパーの母親、イチゴ農家のファクス、輸出業者代表の発言、グアテマラから戻った同僚、五面の広告、ソファで寝た代表、そして2026年の帰国者、若い同僚、披露宴も創作です。「一面と五面」の嘆きは、当時イチゴ業界が報道に語った言葉にもとづきますが、ファクスは架空です。代わりにラズベリーを買う客がいたという点は、この案件の元になった整理資料によるもので、元の記事は読めていません。\n\n実際の調査は、各州、カナダ、連邦がそれぞれ行い、後でまとめられました。三つの手がかりを選ぶのはゲーム上の工夫です。隣の部屋のデータを得たのはサウスカロライナの調査員で、電話で引き留めた学生はいません。7月19日の報告は実際にグアテマラ産ラズベリーを指摘しており、待つという道筋とその結末は仮定です。イチゴの潔白を伝える合同会見も仮定です。冷凍庫についての質問とフィラデルフィアのケーキの結びつきは創作です。\n\n会場、仕出し屋、スーパー、輸出入業者、農場、2026年の企業の名は記していません。地図上の位置は目安です。フロリダの二本の曲線を描いていないのは、どれほど一致したかは読めたものの、週ごとの数字を確認できなかったためです。'),
  },
};
