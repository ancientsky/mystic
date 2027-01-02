// E-cigarette or vaping product use-associated lung injury (EVALI), United States, 2019 to 2020, with a coda in a hospital in Taichung in 2026.
// "You" are an invented influenza interviewer at a state health department. The running question: who is in the room when you ask?
// No brand, business, doctor or politician is named; the brand that most patients mentioned is only "the favourite box". Nothing here says how any
// product was mixed. Facts: src/data/history/factcheck.js.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, eq, doc, table, timeline, piles, assay } from '../dsl.js';

const at = (lat, lon, place) => ({ lat, lon, place });
const MADISON = at(43.073, -89.384, T('威斯康辛州麥迪遜，州衛生部門', 'The state health department, Madison, Wisconsin', 'ウィスコンシン州マディソン、州の保健当局'));
const WARD = at(43.04, -87.95, T('密爾瓦基，兒童醫院（位置為示意）', 'A children\'s hospital, Milwaukee (position illustrative)', 'ミルウォーキー、小児病院（位置は例示）'));
const CHICAGO = at(41.88, -87.63, T('伊利諾州芝加哥', 'Chicago, Illinois', 'イリノイ州シカゴ'));
const ALBANY = at(42.65, -73.76, T('紐約州奧巴尼，州立實驗室', 'The state laboratory, Albany, New York', 'ニューヨーク州オールバニ、州立研究所'));
const PAUL = at(44.95, -93.09, T('明尼蘇達州聖保羅', 'St Paul, Minnesota', 'ミネソタ州セントポール'));
const ATLANTA = at(33.8, -84.32, T('喬治亞州亞特蘭大，聯邦實驗室', 'The federal laboratory, Atlanta, Georgia', 'ジョージア州アトランタ、連邦の研究所'));
const CALIFORNIA = at(38.58, -121.49, T('加州（位置為示意）', 'California (position illustrative)', 'カリフォルニア州（位置は例示）'));
const TAICHUNG = at(24.16, 120.65, T('台中，一家醫院，2026 年', 'A hospital in Taichung, 2026', '台中の病院、2026年'));
const LAST = T('推開 7 號床的門', 'Open the door to bed seven', '7番ベッドの扉を開ける');

export default {
  id: 'cf.evali-usa-2019', kind: 'historical', structure: 'threshold',
  era: { year: 2019, place: T('美國威斯康辛州', 'Wisconsin, United States', '米国ウィスコンシン州'), lat: 43.073, lon: -89.384 },
  title: T('肺裡留下的證據', 'What the Lungs Kept', '肺に残っていた証拠'),
  subtitle: T('2019 年，美國電子菸或霧化產品相關肺傷害', 'Vaping-associated lung injury (EVALI), United States, 2019', '2019年、米国の電子タバコ関連肺障害（EVALI）'),
  teaser: T(
    '七月，流感訪談員全年最閒的月份。四個健康的青少年卻躺在加護病房，肺像是被燙過，抗生素沒有用，什麼病菌也驗不到。爸媽站在床邊，你問：「有在抽什麼嗎？」孩子說：「沒有。」這句話是真是假，要看房間裡有誰。答案藏在八十七個牌子的盒子裡、警察的倉庫裡，還有一個沒有人想到要留下來的地方。',
    'July is the quietest month of the year for somebody whose job is to ask people about influenza. Yet four healthy teenagers are in intensive care. Their lungs look scalded, antibiotics do nothing, and no germ can be found. With the parents at the bedside you ask: "Do you smoke anything?" "No," says the boy. Whether that is true depends on who is in the room. The answer is hidden in the boxes of eighty-seven brands, in a police store, and in one place that nobody had thought of keeping.',
    '七月は、インフルエンザの聞き取り担当にとって一年でいちばん暇な月です。ところが、健康だった十代の四人が集中治療室にいます。肺はやけどをしたようで、抗菌薬は効かず、病原体は何も見つかりません。両親がベッドの横に立つ中、あなたは聞きます。「何か吸っていますか」。「いいえ」と少年。それが本当かどうかは、部屋に誰がいるかで変わります。答えは、87の銘柄の箱の中に、警察の倉庫に、そして、誰も取っておこうと思わなかった場所に隠れていました。'),
  pov: T('州衛生部門的流感訪談員，台灣來的，七月沒有流感可以問（虛構人物）', 'An influenza interviewer at the state health department, from Taiwan, with no influenza to ask about in July (an invented character)', '州の保健当局のインフルエンザ聞き取り担当。台湾出身で、七月は聞くことがない（架空の人物）'),
  difficulty: 3, minutes: 32, tags: ['evali', 'vaping', 'chemical', 'interview', 'case-control', 'case-definition', 'biomonitoring', 'risk-communication'],
  // trust: would patients tell you what they really used (on screen; 65 opens the sock); keep: things you saved before anybody knew why; say: times a warning was prompt and exact
  // alone: the last boy was asked without his father in the room
  vars: { trust: 50, keep: 0, say: 0, alone: 0 },
  start: 'n.flu',
  nodes: {
    /* ---------- Act I: July 2019 ---------- */
    'n.flu': scene(T(
      '2019 年 7 月 10 日，威斯康辛州，麥迪遜。\n\n你的工作是打電話問人家：「請問您最近有發燒、咳嗽嗎？」在一月，這是全州最忙的位子。在七月，你把所有的迴紋針照顏色排好了。\n\n辦公室有兩台冰箱，一台放檢體，一台放午餐，長得一模一樣。你在檢體那台貼了一張大字條：「不要吃，不要丟。」後來有人在午餐那台也貼了一張：「可以吃，快點吃。」\n\n下午，主任沒敲門就進來了。\n\n「密爾瓦基的兒童醫院，」她說，「四個青少年，肺炎，很重。查不到是什麼。」\n\n「七月？」\n\n「七月。」她看了一眼你的迴紋針。「你現在有空吧。」',
      `10 July 2019, Madison, Wisconsin.\n\nYour job is to ring people up and ask: "Have you had a fever or a cough lately?" In January it is the busiest desk in the state. In July you have sorted all the paper clips by colour.\n\nThere are two refrigerators in the office, one for specimens and one for lunch. They look exactly alike, so you have put a large note on the first: "Do not eat. Do not throw away." Somebody has since put one on the second: "Do eat. Soon."\n\nIn the afternoon your chief walks in without knocking.\n\n"The children's hospital in Milwaukee," she says. "Four teenagers with pneumonia. Bad ones. Nobody can find out what it is."\n\n"In July?"\n\n"In July." She looks at the paper clips. "I take it you are free."`,
      '2019年7月10日、ウィスコンシン州マディソン。\n\nあなたの仕事は、電話をかけて「最近、熱や咳はありませんか」と聞くことです。一月なら、州でいちばん忙しい席。七月の今は、クリップを全部、色別に並べ終えました。\n\n職場には冷蔵庫が二台あります。検体用と、昼食用。見た目がそっくりなので、検体のほうに大きな紙を貼りました。「食べないで。捨てないで」。そのうち、昼食のほうにも誰かが貼りました。「食べていいです。お早めに」\n\n午後、主任がノックもせずに入ってきました。\n\n「ミルウォーキーの小児病院」と主任。「十代が四人、肺炎で重症。原因が分からない」\n\n「七月に？」\n\n「七月に」。主任はクリップをちらりと見ました。「今、手は空いてるよね」'),
    [
      pick('form', 'n.ward', T('帶著流感問卷出門。反正格式都一樣', 'Take the influenza form. All forms are much alike', 'インフルエンザの調査票を持っていく。どうせ様式は似たようなもの')),
      pick('blank', 'n.ward', T('多帶一疊白紙。沒見過的病，問卷上不會有', 'Take a stack of blank paper as well. A disease nobody has seen will not be on the form', '白い紙も一束持っていく。見たことのない病気は、調査票に載っていない'), { add: { trust: 5 } }),
    ], { mood: 'calm', show: ['x.fridges'], at: MADISON }),
    'n.ward': scene(T(
      '兒童醫院。國慶日剛過，走廊上還貼著小國旗。\n\n胸腔科醫師帶你看片子。那個禮拜只有她一個人值班，三個青少年接連送進來，她才想起前面還有一個。四張片子排成一列，兩邊的肺都像起了霧。\n\n「我一直以為下一個檢驗就會有答案，」她說，「每一個都是陰性。」\n\n二號床是個十七歲的男孩，校隊的，平常跑一千六。現在他從床上坐起來，要休息兩次。\n\n媽媽在摺一件已經摺好的外套。爸爸站在窗邊，雙手抱胸。\n\n男孩看著你的識別證。「你是警察嗎？」他問，聲音很小，中間換了一口氣。',
      `The children's hospital. Independence Day is just over, and there are still little flags along the corridor.\n\nThe chest doctor shows you the films. She was the only one on duty that week. Three teenagers were brought in one after another, and then she remembered an earlier one. Four films hang in a row, and in every one of them there is mist on both lungs.\n\n"I kept thinking that the next test would have the answer," she says. "All of them came back negative."\n\nIn bed two is a boy of seventeen. He is on the school team and runs the mile. Now he has to rest twice to sit up in bed.\n\nHis mother is folding a jacket that is folded already. His father stands at the window with his arms crossed.\n\nThe boy is looking at your badge. "Are you the police?" he asks, very quietly, with a breath in the middle.`,
      '小児病院。独立記念日が過ぎたばかりで、廊下にはまだ小さな国旗が貼ってあります。\n\n胸部専門の医師が画像を見せてくれました。その週の当直は一人だけ。十代が三人、続けて運び込まれ、そこで、前にも一人いたことを思い出したそうです。四枚の画像が並んでいます。どれも両方の肺に、霧がかかったようでした。\n\n「次の検査で分かるだろうと、ずっと思っていました」と医師。「全部、陰性です」\n\n二番ベッドは十七歳の少年。学校の陸上部で、千六百メートルの選手です。今は、体を起こすのに二度休みます。\n\n母親は、もう畳んである上着を、また畳んでいます。父親は窓辺で腕組みをしていました。\n\n少年が、あなたの名札を見ています。「警察の人？」。小さな声で、途中で一度、息を継ぎました。'),
    [
      pick('no', 'd.odd', T('拉椅子坐下。「不是。我平常是問人家有沒有流感的，很無聊的工作。」', 'Pull up a chair. "No. I usually ask people about the flu. It is a very boring job."', '椅子を引いて座る。「違うよ。いつもはインフルエンザのことを聞いてる。退屈な仕事だよ」'), { add: { trust: 10 } }),
      pick('chart', 'd.odd', T('對他點個頭，先去看病歷', 'Nod to him and go to read the chart first', 'うなずいてみせ、先にカルテを読みに行く')),
      pick('maybe', 'd.odd', T('「那要看你告訴我什麼。」', '"That depends on what you tell me."', '「それは、君が何を話すかによるね」'), { add: { trust: -15 } }),
    ], { mood: 'elegy', show: ['x.chart'], at: WARD }),
    'd.odd': deduce('single', T('把四個人的病歷疊在一起看。哪一件事，最不像一般的肺炎？', 'Lay the four charts on top of one another. What is least like ordinary pneumonia?', '四人のカルテを重ねて見ます。普通の肺炎といちばん違うのはどれでしょうか。'), [
      ['cough', '會咳嗽，會喘', 'They cough and are short of breath', '咳があり、息が切れる'],
      ['young', '病人都是青少年', 'All the patients are teenagers', '患者が全員十代である'],
      ['none', '該驗的感染都是陰性，抗生素沒有用，四個平常健康的人卻在同一段時間一樣重', 'Every test for infection is negative and antibiotics do nothing, and yet four healthy people are equally ill at the same time', '感染症の検査はすべて陰性、抗菌薬も効かない。それなのに、健康だった四人が同じ時期に同じくらい重い'],
    ], 'none', T(
      '咳嗽、喘、發燒，哪一種肺炎都有。還有一件小事：好幾個人是先肚子痛、先吐，過幾天才開始喘。\n\n重症病房裡，查不出原因的呼吸衰竭並不少見。一個，叫做運氣不好。四個，叫做一件事。\n\n不過，把四個放在一起看的人，必須剛好同一個禮拜值班。',
      'Any pneumonia comes with a cough, breathlessness and fever. One small thing more. Several of them had stomach pains and vomiting first, and only began to struggle for breath days later.\n\nIn intensive care, a failure of the lungs that nobody can explain is not so rare. One is called bad luck. Four are called an event.\n\nBut for that, somebody had to be on duty in the right week to see all four.',
      '咳、息切れ、熱は、どの肺炎にもあります。小さなことがもう一つ。何人かは、まずお腹が痛くなり、吐いて、数日たってから息が苦しくなっていました。\n\n集中治療室では、原因の分からない呼吸不全は珍しくありません。一人なら、運が悪かった。四人なら、何かが起きている。\n\nただし、四人を並べて見られるのは、たまたま同じ週に当直をしていた人だけです。'), 'n.parents'),
    'n.parents': scene(T(
      '你開始問。最近出過國嗎？沒有。養鳥嗎？沒有。游泳池、露營、老房子、發霉的地下室？\n\n「有在抽什麼嗎？」\n\n媽媽先回答：「他是運動員。」\n\n爸爸說：「他知道我會怎樣。」\n\n男孩看著天花板。「薄荷的那種電子菸，」他說，「尼古丁的。偶爾。」\n\n心跳監視器的數字從 98 跳到 117。\n\n你停了一下。你做這行，聽過幾千個「沒有」。有一種「沒有」，是說給你聽的。另外一種，是說給房間裡其他人聽的。\n\n你想起三樓那台投幣咖啡機。它煮一杯，要整整兩分鐘。',
      `You begin. Been abroad lately? No. Any birds at home? No. Swimming pools, camping, old houses, a mouldy cellar?\n\n"Do you smoke anything?"\n\nHis mother answers first. "He is an athlete."\n\nHis father says: "He knows what I would do."\n\nThe boy looks at the ceiling. "Those mint vapes," he says. "Nicotine. Now and then."\n\nOn the monitor his pulse goes from 98 to 117.\n\nYou pause. In this work you have heard "no" thousands of times. There is a kind of "no" that is meant for you. There is another that is meant for everybody else in the room.\n\nYou think of the coffee machine on the third floor. It takes two whole minutes to make one cup.`,
      '質問を始めました。最近、外国に行きましたか。いいえ。鳥は飼っていますか。いいえ。プール、キャンプ、古い家、かびた地下室は。\n\n「何か吸っていますか」\n\n先に答えたのは母親でした。「この子は陸上の選手なんです」\n\n父親が言います。「そんなことをしたらどうなるか、分かっているはずだ」\n\n少年は天井を見ています。「ミント味の電子タバコ」と少年。「ニコチンの。たまに」\n\nモニターの脈拍が、98から117に上がりました。\n\n少し黙りました。この仕事で、「いいえ」は何千回も聞いてきました。あなたに向けた「いいえ」と、部屋にいるほかの人に向けた「いいえ」があります。\n\n三階のコーヒーの自動販売機を思い出しました。一杯いれるのに、まるまる二分かかる機械です。'),
    [
      pick('write', 'n.shrug', T('照寫：「尼古丁電子菸，偶爾。」下一題', 'Write it down: "Nicotine vapes, now and then." Next question', 'そのまま書く。「ニコチンの電子タバコ、たまに」。次の質問へ')),
      pick('coffee', 'n.coffee', T('「可以讓我單獨跟他談幾分鐘嗎？三樓有咖啡，兩杯剛好四分鐘。」', '"May I have a few minutes alone with him? There is coffee on the third floor. Two cups take exactly four minutes."', '「少しだけ、二人で話してもいいですか。三階にコーヒーがあります。二杯でちょうど四分です」'), { add: { trust: 10 } }),
      pick('law', 'n.shrug', T('「你知道有些東西在這一州是違法的吧？」', '"You do know that some things are against the law in this state?"', '「この州では違法なものもあるって、知ってるよね」'), { add: { trust: -20 } }),
    ], { mood: 'tension', at: WARD }),
    'n.coffee': scene(T(
      '媽媽看了看兒子，又看了看你。她點了頭，拉著爸爸出去。\n\n門關上了。現在房間裡只有監視器的聲音。\n\n四分鐘。你沒有翻問卷，把筆放在膝蓋上。\n\n「我不是來抓人的，」你說，「別的醫院可能還有跟你一樣的人。我想知道，他們要小心什麼。」\n\n男孩看著門。',
      `His mother looks at her son, and then at you. She nods, and takes the father with her.\n\nThe door closes. Now there is only the sound of the monitor.\n\nFour minutes. You leave the form shut and put your pen on your knee.\n\n"I am not here to catch anybody," you say. "There may be others like you in other hospitals. I should like to know what they have to watch out for."\n\nThe boy is looking at the door.`,
      '母親は息子を見て、それからあなたを見ました。うなずいて、父親を連れて出ていきます。\n\n扉が閉まりました。聞こえるのは、モニターの音だけです。\n\n四分。調査票は開かず、ペンを膝に置きました。\n\n「誰かを捕まえに来たんじゃない」と言いました。「ほかの病院にも、同じ人がいるかもしれない。その人たちが何に気をつければいいのか、知りたいんだ」\n\n少年は扉を見ています。'),
    [
      pick('open', 'n.sock', T('不催他。等', 'Do not hurry him. Wait', '急かさない。待つ'), { requires: [gte('trust', 65)] }),
      pick('shut', 'n.shrug', T('不催他。等', 'Do not hurry him. Wait', '急かさない。待つ'), { requires: [lt('trust', 65)] }),
    ], { mood: 'tension', at: WARD }),
    'n.shrug': scene(T(
      '男孩說：「就這些。」\n\n之後不管問什麼，他都點頭。點頭是最快讓大人走開的辦法。\n\n三個星期後，你會在病歷的最後一頁看到他的尿液檢查：大麻成分，陽性。你會想起那天監視器上的 117。\n\n不過那是三個星期以後的事。現在，護理師提著一個背包進來。「他的東西，」她說，「今天要還給家屬。裡面有什麼，我沒有翻。」',
      `"That is all," says the boy.\n\nAfter that he nods at every question. Nodding is the quickest way to make grown-ups leave.\n\nThree weeks from now you will find his urine test on the last page of the chart. Cannabis, positive. You will remember the 117 on the monitor.\n\nBut that is three weeks away. Now a nurse comes in with a backpack. "His things," she says. "They go back to the family today. I have not looked inside."`,
      '「それだけです」と少年。\n\nそのあとは、何を聞いてもうなずきました。大人を早く帰らせるには、うなずくのがいちばんです。\n\n三週間後、カルテの最後のページで尿検査の結果を目にすることになります。大麻の成分、陽性。モニターの117を思い出すでしょう。\n\nけれど、それは三週間先の話です。今は、看護師がリュックを持って入ってきました。「この子の荷物です」と看護師。「今日、ご家族に返します。中は見ていません」'),
    [
      pick('ask', 'n.report', T('問媽媽：「裡面的電子菸，可以借我們化驗嗎？只驗東西，不查人。」', 'Ask the mother: "If there are vapes inside, may we borrow them for testing? We test the thing and not the person."', '母親に聞く。「中に電子タバコがあれば、検査にお借りできますか。調べるのは物で、人ではありません」'), { add: { keep: 1, trust: 10 } }),
      pick('back', 'n.report', T('還給他們吧。別人的東西，不好意思問', 'Let them have it. One does not like to ask about other people\'s things', '返してもらう。人の持ち物のことは聞きにくい')),
    ], { mood: 'elegy', show: ['x.first'], at: WARD }),
    'n.sock': scene(T(
      '第一分鐘，他沒有說話。\n\n第二分鐘，他說：「不只薄荷的。」\n\n是含 THC 的菸彈，大麻裡讓人茫的那種成分。朋友的朋友賣的，盒子很漂亮，看起來像店裡買的。最近一個月，每天都用。\n\n「我以為那個比較乾淨，」他說，「因為不是用燒的。」\n\n第三分鐘，他指著床底下的背包。「左邊的襪子。」\n\n襪子裡有一顆菸彈，剩下三分之一，油是淡金色的，很稠。\n\n「你會跟我爸講嗎？」\n\n走廊盡頭，電梯叮了一聲。',
      `For the first minute he says nothing.\n\nIn the second he says: "It was not just the mint ones."\n\nThere were cartridges with THC, the part of cannabis that makes people high. A friend of a friend sells them. The box is very smart and looks as if it came from a shop. For the past month, every day.\n\n"I thought it was cleaner," he says. "Because nothing burns."\n\nIn the third minute he points at the backpack under the bed. "The left sock."\n\nIn the sock there is a cartridge, one third full. The oil is pale gold and very thick.\n\n"Are you going to tell my dad?"\n\nAt the end of the corridor the lift goes ping.`,
      '一分目、彼は黙っていました。\n\n二分目に、言いました。「ミントのだけじゃない」\n\nTHC入りのカートリッジでした。大麻の、気分を変える成分です。友だちの友だちが売っていて、箱がきれいで、店で買ったように見えるそうです。この一か月は、毎日。\n\n「こっちのほうが、体にいいと思ってた」と少年。「燃やさないから」\n\n三分目、ベッドの下のリュックを指さしました。「左の靴下」\n\n靴下の中に、カートリッジが一つ。三分の一ほど残っています。淡い金色の、とろりとした油でした。\n\n「父さんに言う？」\n\n廊下の奥で、エレベーターがチンと鳴りました。'),
    [
      pick('tell', 'n.report', T('「這種事他們應該知道。」門一開就說出來', '"They ought to know a thing like this." Tell them as the door opens', '「親御さんは知っておくべきだ」。扉が開いたとたんに話す'), { add: { trust: -25, keep: 1 } }),
      pick('bin', 'n.report', T('「我不說。」然後把菸彈丟進垃圾桶，免得他再用', '"I will not." And throw the cartridge away, so that he cannot use it again', '「言わない」。そしてカートリッジはごみ箱へ。もう使えないように'), { add: { trust: 5 } }),
      pick('seal', 'n.report', T('「由你來說，我可以陪你。」菸彈封進袋子，貼上「不要丟」', '"That is for you to tell him. I can stay with you." Seal the cartridge in a bag and label it "Do not throw away"', '「自分で話そう。そばにいるから」。カートリッジは袋に封をして、「捨てないで」と貼る'), { add: { trust: 10, keep: 1 } }),
    ], { mood: 'hope', show: ['x.first'], at: WARD }),
    'n.report': scene(T(
      '回到麥迪遜，晚上八點。辦公室只剩主任。\n\n你報告完，她把眼鏡推到頭頂上。四個人變成八個了。\n\n「你覺得呢？」她問，「四個肺炎、八個肺炎，在統計表上都叫肺炎。沒有人規定我們要為這個打電話。」\n\n你看著自己的電腦。螢幕上開著一份名單：中西部十一個州的流感聯絡人，信箱、手機、誰不喜歡在週五接電話。平常一月用，七月沒有人碰過。\n\n「他們又不是流感。」主任說。\n\n「可是他們認識我的聲音。」你說。',
      `Back in Madison it is eight in the evening. Only your chief is still there.\n\nWhen you have finished your report she pushes her glasses up into her hair. Four have become eight.\n\n"What do you think?" she asks. "Four pneumonias or eight, in the tables they are all called pneumonia. No rule says that we have to ring anybody up about it."\n\nYou look at your screen. There is a list on it: the influenza contacts of eleven Midwestern states, with their addresses, their mobile numbers and a note of who hates being rung on a Friday. It is for January. Nobody has ever touched it in July.\n\n"This is not influenza," says your chief.\n\n"No," you say. "But they know my voice."`,
      'マディソンに戻ると、夜の八時。残っているのは主任だけです。\n\n報告を聞き終えると、主任は眼鏡を頭の上に押し上げました。四人は、八人になっていました。\n\n「どう思う？」と主任。「肺炎が四人でも八人でも、統計表では肺炎。電話をかけなさいという決まりはないの」\n\n自分の画面を見ました。名簿が開いています。中西部十一州のインフルエンザ担当者。アドレス、携帯番号、金曜の電話を嫌がるのは誰か。使うのは一月で、七月に触った人はいません。\n\n「インフルエンザじゃないでしょう」と主任。\n\n「でも、みんな私の声を知っています」'),
    [
      pick('close', 'e.pneumonia', T('「那就寫肺炎。」下班', '"Then pneumonia it is." Go home', '「では、肺炎と書きます」。帰る')),
      pick('ring', 'd.define', T('今晚就寫信給十一個州：「你們那邊有嗎？」', 'Write to all eleven states tonight: "Have you got any?"', '今夜のうちに十一州へ書く。「そちらにもいませんか」'), { add: { say: 1 } }),
      pick('wait', 'd.define', T('先等查出原因再問，免得鬧笑話', 'Find the cause first and ask afterwards, so as not to look foolish', '原因が分かってから聞く。恥をかかないように')),
    ], { mood: 'tension', at: MADISON }),
    'd.define': deduce('multi', T('別州的醫師問：「什麼樣的病人算？」原因還不知道，病例定義要先寫。哪幾條該放進去？（可複選）', 'Doctors in other states ask which patients count. The cause is unknown, but the case definition must be written now. What belongs in it? (Choose all that apply)', 'よその州の医師が聞きます。「どんな患者を数えればいいですか」。原因はまだ不明ですが、症例定義は今書かなければなりません。入れるべきなのはどれでしょうか。（複数選択）'), [
      ['ninety', '發病前 90 天內用過任何電子菸或霧化產品', 'Used any e-cigarette or vaping product in the 90 days before falling ill', '発病前90日以内に、何らかの電子タバコ・霧化製品を使った'],
      ['thc', '用過含 THC 的產品', 'Used a product containing THC', 'THCを含む製品を使った'],
      ['film', '影像上看得到肺部浸潤', 'The films show an infiltrate in the lungs', '画像で肺に影がある'],
      ['teen', '二十歲以下', 'Under the age of twenty', '二十歳未満である'],
      ['germ', '初步檢查沒有找到肺部感染', 'No infection of the lungs found in the first tests', '初期の検査で肺の感染が見つからない'],
      ['other', '沒有其他更合理的診斷', 'No other diagnosis that explains it better', 'ほかに、もっともらしい診断がない'],
    ], ['ninety', 'film', 'germ', 'other'], T(
      '四條都在 8 月 30 日公布的全國定義裡。\n\n「含 THC」是你懷疑的答案。把答案寫進定義，以後每一個病例都會有 THC，而你永遠不會知道是不是真的。「二十歲以下」也一樣：後來最年長的病人 85 歲。\n\n定義寫得寬，會混進幾個別的病。寫得窄，會漏掉你還不認識的病人。剛開始，寧可寬。記得把細節留下來，以後才分得開。',
      'All four are in the national definition published on 30 August.\n\n"Contains THC" is the answer you suspect. Put the answer into the definition, and from then on every case will have THC in it, and you will never know whether it was true. It is the same with "under twenty". The oldest patient turned out to be 85.\n\nA wide definition lets in a few other diseases. A narrow one leaves out patients you have not met yet. At the beginning, rather wide. But keep the details, so that they can be told apart later.',
      '四つとも、8月30日に公表された全国の定義に入っています。\n\n「THCを含む」は、あなたが疑っている答えです。答えを定義に書き込めば、その先の症例には必ずTHCがあり、本当にそうなのかは永久に分かりません。「二十歳未満」も同じです。のちに見つかった最高齢の患者は85歳でした。\n\n定義が広ければ、別の病気が少し混じります。狭ければ、まだ出会っていない患者がこぼれます。初めは、広めに。ただし細かいことも残しておく。あとで分けられるように。'), 'n.press', { show: ['x.define'] }),
    'n.press': scene(T(
      '7 月 25 日，記者會。沒有病原體，沒有病名，只有八個病人和一句「我們還不知道」。\n\n有記者問：「那你們開記者會要說什麼？」\n\n你在後台幫忙寫稿，游標一閃一閃。主任說，你有三十秒。',
      `25 July, the press conference. There is no germ and no name for the disease. There are eight patients and the sentence "We do not know yet".\n\n"Then what are you holding a press conference for?" asks a reporter.\n\nBehind the scenes you are writing the statement. The cursor blinks. You have thirty seconds, says your chief.`,
      '7月25日、記者会見。病原体も、病名もありません。あるのは八人の患者と、「まだ分かりません」の一言だけ。\n\n記者が聞きました。「では、何のための会見ですか」\n\nあなたは裏で原稿を書いています。カーソルが点滅しています。主任が、あと三十秒、と言いました。'),
    [
      pick('call', 'n.calls', T('「原因還不知道。用過電子菸、又喘不過氣的人，請去看醫師，並且告訴醫師你用過什麼。」', '"We do not know the cause. If you have vaped and are short of breath, see a doctor, and tell the doctor what you used."', '「原因は不明です。電子タバコを使ったことがあり、息が苦しい人は、受診して、使ったものを医師に伝えてください」'), { add: { say: 1 } }),
      pick('calm', 'n.calls', T('「目前個案不多，民眾不必驚慌。」', '"There are only a few cases. There is no need for alarm."', '「症例は少数です。心配はいりません」')),
    ], { mood: 'crisis', at: MADISON }),
    'n.calls': scene(T(
      '記者會在網路上直播。當天晚上，就有一對父母帶著孩子走進急診：「跟電視上講的一樣。」\n\n幾天後，伊利諾州的醫師打來：「我這裡好像有一個。」舊金山有位媽媽看了新聞，問醫師：「我兒子是不是也是這個？」\n\n地圖上的圖釘，一根變兩根，兩根變一排。8 月 8 日，通知發到全國每一州。電話從紐澤西響到北卡羅來納。\n\n你隔壁的同事負責麻疹，也被抓來接電話。「七月不是很閒嗎？」他摀著話筒問你。\n\n你看了一眼迴紋針。它們又亂了。',
      `The press conference goes out live. That same evening a couple walk into an emergency room with their child. "It is just what they said on television."\n\nA few days later a doctor rings from Illinois. "I think I have one here." In San Francisco a mother who has seen the news asks the doctor: "Is that what my son has?"\n\nOne pin on the map becomes two, and two become a row. On 8 August the notice goes to every state in the country. Telephones ring from New Jersey to North Carolina.\n\nYour neighbour, who does measles, has been set to answering them as well. "I thought July was quiet," he says with his hand over the receiver.\n\nYou look at the paper clips. They are all mixed up again.`,
      '会見はネットで生中継されました。その晩のうちに、ある夫婦が子どもを連れて救急に来ます。「テレビで言っていたのと同じなんです」\n\n数日後、イリノイ州の医師から電話。「うちにも一人いるようです」。サンフランシスコでは、ニュースを見た母親が医師に聞きました。「うちの息子も、これでしょうか」\n\n地図のピンは、一本が二本に、二本が一列になりました。8月8日、全米すべての州に通知が送られます。ニュージャージーからノースカロライナまで、電話が鳴りました。\n\n隣の席の、はしか担当の同僚も電話番に駆り出されました。「七月は暇じゃなかったの？」と、受話器を手でふさいで聞いてきます。\n\nクリップを見ました。また、ばらばらになっていました。'), go('n.phone'), { mood: 'crisis', show: ['x.net'], at: CHICAGO }),

    /* ---------- Act II: August ---------- */
    'n.phone': scene(T(
      '八月。兩個州合用一份問卷：牌子、裝置、多常用、哪裡拿到的。你一天打二十通。\n\n「喂？」女生的聲音，很年輕，後面有氧氣機的嘶嘶聲。\n\n你介紹自己。她沉默了一下。\n\n「我先問你，」她說，「我講了以後，這張紙會跑到哪裡去？」',
      `August. Two states now share one questionnaire: brands, devices, how often, and where from. You make twenty calls a day.\n\n"Hello?" A girl, very young, with the hiss of oxygen behind her.\n\nYou say who you are. There is a silence.\n\n"Let me ask you something first," she says. "When I have told you, where does that piece of paper go?"`,
      '八月。二つの州が同じ調査票を使うことになりました。銘柄、器具、頻度、入手先。一日に二十本、電話をかけます。\n\n「もしもし？」。とても若い女性の声。後ろで、酸素のシューという音がしています。\n\n名乗ると、少し沈黙がありました。\n\n「先に聞いていい？」と彼女。「私が話したら、その紙はどこへ行くの？」'),
    [
      pick('boss', 'd.piles', T('「這個我要問一下主管。」', '"I should have to ask my chief about that."', '「それは上に聞いてみないと」'), { add: { trust: -5 } }),
      pick('here', 'd.piles', T('「留在衛生單位，用來找出什麼東西會傷人。你不想答的題目，可以跳過。」', '"It stays with the health department, to find out what is hurting people. If there is a question you would rather not answer, we skip it."', '「保健当局の中だけです。何が人を傷つけているのか、調べるために使います。答えたくない質問は、飛ばして大丈夫」'), { add: { trust: 15 } }),
      pick('push', 'd.piles', T('「請配合調查，這是為了你好。」', '"Please cooperate. It is for your own good."', '「調査にご協力ください。あなたのためです」'), { add: { trust: -10 } }),
    ], { mood: 'calm', at: MADISON }),
    'd.piles': deduce('single', T('86 位病人，說出 87 個牌子、234 種產品。換不同的問法，把同一批人重新分堆。哪一種分法最有用？', '86 patients named 87 brands and 234 products. Sort the same people into piles by one question after another. Which question is the most useful?', '86人の患者が、87の銘柄、234種類の製品を挙げました。問いを変えて、同じ人たちを山に分け直します。いちばん役に立つのはどの分け方でしょうか。'), [
      ['brand', '用過哪個牌子：最多人提的那一個，就是兇手', 'Which brand: the one named most often is the culprit', 'どの銘柄か。いちばん多く挙がったものが犯人だ'],
      ['source', '裡面是什麼、從哪裡來：多半有 THC，而 THC 產品大多不是店裡買的', 'What is in it and where it came from: mostly THC, and the THC products seldom came from a shop', '中身は何で、どこから来たか。多くにTHCがあり、THC製品のほとんどは店で買ったものではない'],
      ['nic', '有沒有尼古丁：71% 有，所以是尼古丁', 'Whether there was nicotine: 71% say yes, so it is nicotine', 'ニコチンの有無。71%が「ある」ので、ニコチンだ'],
    ], 'source', T(
      '問「哪個牌子」，會得到 87 個答案。最大的一堆有 57 人，可是還有 29 人沒有用過它。\n\n問「裡面是什麼」，87% 用過 THC。問「從哪裡來」，說得出來源的 THC 產品，一百一十二件裡有一百件來自朋友、賣家、街頭。\n\n71% 用過尼古丁也是真的，因為很多人兩種都用。這就是麻煩的地方：大家都叫它「電子菸」，一個名字底下住了兩件事。',
      'Ask which brand, and you get 87 answers. The biggest pile has 57 people in it, but 29 never used that one.\n\nAsk what was in it, and 87% had used THC. Ask where it came from, and of 112 THC products whose source was known, 100 came from friends, dealers and the like.\n\nIt is also true that 71% had used nicotine, since many used both. That is the trouble. Everybody calls it "vaping", and two different things live under that one name.',
      '「どの銘柄か」と聞くと、答えは87通り。いちばん大きな山は57人ですが、29人はそれを使っていません。\n\n「中身は何か」と聞くと、87%がTHCを使っていました。「どこから来たか」と聞くと、入手先の分かるTHC製品112点のうち100点が、友人や売人など店の外からです。\n\n71%がニコチンを使っていたのも本当です。両方使う人が多いからです。そこが厄介でした。みんながひとまとめに「電子タバコ」と呼ぶ。一つの名前の下に、二つの話が住んでいたのです。'), 'n.box', { show: ['x.piles'] }),
    'n.box': scene(T(
      '電話會議。三十幾個人在線上，其中一位忘了關麥克風，全國都聽得見他家的狗。\n\n「最多人提的那個牌子，」有人說，「六成六。發新聞稿，叫大家別買，回收，結案。」\n\n訊息欄裡，讚一個接一個跳出來。\n\n你昨天晚上上網查過那個盒子。你找不到它的公司、工廠、電話。你倒是找到別的東西：空盒子，一疊一疊地賣。',
      `A conference call. Some thirty people are on the line. One has forgotten to mute himself, and the whole country can hear his dog.\n\n"The brand that most of them name," somebody says. "Sixty-six per cent. Put out a statement, tell people not to buy it, recall it, case closed."\n\nIn the chat, one thumb goes up after another.\n\nLast night you looked that box up. You found no company, no factory and no telephone number. You did find something else. Empty boxes, sold by the stack.`,
      '電話会議。三十人ほどがつながっています。一人がマイクを切り忘れ、全米に飼い犬の声が流れています。\n\n「いちばん多く挙がった銘柄ですが」と誰か。「六割六分です。買わないよう発表して、回収して、それで終わりでしょう」\n\nチャット欄に、親指のマークが次々に立ちます。\n\nゆうべ、その箱のことを調べてみました。会社も、工場も、電話番号も見つかりません。別のものなら見つかりました。空き箱です。束で売られていました。'),
    [
      pick('recall', 'e.box', T('按讚。目標明確，大家都累了', 'Give it a thumb. It is a clear target, and everybody is tired', '親指を立てる。的ははっきりしているし、みんな疲れている')),
      pick('empty', 'n.party', T('打開麥克風：「那不是牌子，是紙盒。誰都買得到，裡面裝什麼都可以。」', 'Unmute. "That is not a brand. It is a cardboard box. Anybody can buy it and put anything inside."', 'マイクを入れる。「それは銘柄じゃなくて、紙の箱です。誰でも買えるし、中身は何でも入ります」'), { add: { say: 1 } }),
    ], { mood: 'tension', show: ['x.box'], at: MADISON }),
    'n.party': scene(T(
      '三群朋友，八個人，十六到二十歲，都在六、七月間病倒。\n\n隔壁負責麻疹的同事湊過來，眼睛發亮。「同一群人，先後發病！這我會。這叫人傳人。」\n\n他已經在畫箭頭了。\n\n你打給其中一個男生。「你們都一起做什麼？」\n\n「就待在阿傑家的地下室，」他說，「打電動。東西輪流傳。」\n\n「什麼東西？」\n\n話筒那頭停了一下。他在想，你是不是那種大人。',
      `Three groups of friends, eight people aged sixteen to twenty. All fell ill in June and July.\n\nYour neighbour from measles leans over with shining eyes. "The same crowd, one after another! I know this one. Person to person."\n\nHe is already drawing arrows.\n\nYou ring one of the boys. "What do you all do together?"\n\n"Hang out in Jay's basement," he says. "Play games. Pass it round."\n\n"Pass what round?"\n\nA pause at the other end. He is considering whether you are that kind of grown-up.`,
      '三組の友だち、合わせて八人。十六歳から二十歳で、みんな六月から七月に倒れています。\n\n隣のはしか担当が、目を輝かせて寄ってきました。「同じ仲間が、次々に発病！ これは分かる。人から人だよ」\n\nもう矢印を描き始めています。\n\nその中の一人に電話しました。「みんなで集まって、何をしてるの？」\n\n「ジェイの家の地下室で」と彼。「ゲームして。回して」\n\n「何を回すの？」\n\n電話の向こうで、あなたがどういう大人なのかを考えている気配がしました。'),
    [
      pick('day', 'd.party', T('「幫我回想：每一種東西，是哪一天開始用的？跟誰一起？」', '"Help me to remember. For each thing, when did you start, and who with?"', '「一緒に思い出してほしい。それぞれ、いつから使い始めた？ 誰と一緒に？」'), { add: { trust: 5 } }),
      pick('iso', 'd.party', T('「你們先全部隔離，不要見面。」', '"All of you stay apart for now. No meeting."', '「まず全員、隔離です。会わないでください」'), { add: { trust: -5 } }),
    ], { mood: 'calm', at: WARD }),
    'd.party': deduce('single', T('八個人的時間排出來了。最合理的解釋是？', 'Here is the timetable of the eight. What explains it best?', '八人の時間を並べました。いちばん筋の通る説明はどれでしょうか。'), [
      ['germ', '朋友之間互相傳染', 'The friends infected one another', '友だち同士でうつし合った'],
      ['slow', '尼古丁電子菸用了將近三年，慢慢累積出來的', 'Nearly three years of nicotine vapes, adding up slowly', '三年近く吸ったニコチンの電子タバコが、少しずつ積み重なった'],
      ['same', '他們傳的不是病，是同一顆菸彈。最近才開始天天用的，是 THC 那一種', 'What they passed round was not a disease but the same cartridge. And what they had lately begun to use every day was the THC kind', '回していたのは病気ではなく、同じカートリッジ。最近になって毎日使い始めたのは、THCのほうだ'],
    ], 'same', T(
      '尼古丁，中位數用了三十三個月，都沒事。THC 菸彈，九個月；其中一群人，是發病前兩到四週才開始用最熱門的那種盒子。\n\n老習慣很難解釋新的病。要找的是最近改變的那一樣。\n\n同事把箭頭擦掉，改畫了一顆菸彈，放在八個人中間。「它也算人傳人啦，」他嘴硬，「用手傳。」',
      'Nicotine: a median of thirty-three months, and nothing happened. THC cartridges: nine months, and one group had begun on the favourite box only two to four weeks before falling ill.\n\nAn old habit hardly explains a new disease. Look for what has changed.\n\nYour colleague rubs out his arrows and draws a cartridge in the middle of the eight. "It is still person to person," he insists. "By hand."',
      'ニコチンは、中央値で三十三か月。それまで何ともありませんでした。THCのカートリッジは九か月。うち一組は、いちばん人気の箱を使い始めて、二週間から四週間で発病しています。\n\n古い習慣では、新しい病気は説明しにくい。探すのは、最近変わったものです。\n\n同僚は矢印を消し、八人の真ん中にカートリッジを一つ描きました。「これだって人から人だよ」と負け惜しみ。「手渡しで」'), 'n.fridge', { show: ['x.party'] }),
    'n.fridge': scene(T(
      '八月底，密爾瓦基的醫院打來，語氣很客氣。\n\n檢驗科要清冰箱。裡面有幾管肺部灌洗液：醫師用支氣管鏡把食鹽水沖進肺裡，再吸回來的那種。當初是為了找細菌，已經驗完了。\n\n「照規定，可以丟了，」對方說，「而且真的很占位子。」\n\n你不知道可以用它驗什麼。現在沒有人知道要找什麼。\n\n你的後面，有人打開午餐那台冰箱，大喊：「誰的起司？會叫的那種！」威斯康辛的新鮮起司塊，咬下去會吱吱響，大家都說放過一夜就不叫了。',
      `At the end of August the hospital in Milwaukee rings, very politely.\n\nThe laboratory is clearing out its refrigerator. There are some tubes of lung washings in it. The doctor puts salt water into the lung through a tube and draws it out again. It was done to look for bacteria, and that is finished.\n\n"By the rules they can go," says the voice. "And they really do take up room."\n\nYou have no idea what they could be tested for. Nobody knows yet what to look for.\n\nBehind you somebody opens the lunch refrigerator and shouts: "Whose cheese is this? The squeaky kind!" Fresh cheese curds from Wisconsin squeak when you bite them. By the next day, people say, they have stopped.`,
      '八月の末、ミルウォーキーの病院から、とても丁寧な電話がありました。\n\n検査科で冷蔵庫を片づけるそうです。中に、肺を洗った液が何本か。医師が気管支鏡で食塩水を肺に入れ、吸い戻したものです。細菌を探すためのもので、検査はもう済んでいます。\n\n「規定では、捨ててかまいません」と相手。「それに、本当に場所を取るんです」\n\nそれで何が調べられるのか、あなたには分かりません。何を探せばいいのか、まだ誰も知らないのです。\n\n後ろで、誰かが昼食用の冷蔵庫を開けて叫びました。「このチーズ、誰の？ キュッキュッて鳴るやつ！」。ウィスコンシンの作りたてのチーズは、かむと鳴ります。一晩たつと鳴らなくなると、みんな言います。'),
    [
      pick('toss', 'n.cream', T('「沒有人要用的話，照規定丟吧。」', '"If nobody needs them, go by the rules."', '「誰も使わないなら、規定どおりに」')),
      pick('hold', 'n.cream', T('「請不要丟。理由我還不知道，但是請不要丟。」開車去載', '"Please do not throw them away. I cannot tell you why yet. But please do not." Drive over and fetch them', '「捨てないでください。理由はまだ言えません。でも、捨てないでください」。車で取りに行く'), { add: { keep: 1 } }),
    ], { mood: 'calm', show: ['x.wash'], at: WARD }),

    /* ---------- Act III: September and October ---------- */
    'n.cream': scene(T(
      '9 月 5 日，紐約州的實驗室有消息了。\n\n他們收到病人的菸彈，不知道裡面有什麼，所以不預設答案，看到什麼記什麼。結果在大部分含大麻素的菸油裡，看到同一樣不該在那裡的東西。\n\n維生素 E 醋酸酯。用來讓油看起來又稠又飽滿。\n\n「維生素？」隔壁同事從抽屜裡拿出護手霜，翻到背面唸成分，然後抬起頭，表情很複雜。\n\n電話響了。一位先生很生氣：「維生素 E 我吃了二十年，你們現在跟我說有毒？」',
      `5 September. The state laboratory in New York has news.\n\nIt had received patients' cartridges without knowing what was in them. So it assumed nothing and wrote down whatever it saw. In most of the cannabis oils it saw the same thing, and it did not belong there.\n\nVitamin E acetate. It makes an oil look thick and generous.\n\n"A vitamin?" Your neighbour takes a hand cream out of his drawer, turns it over and reads the ingredients. Then he looks up with a complicated face.\n\nThe telephone rings. A gentleman is angry. "I have been taking vitamin E for twenty years, and now you tell me that it is poison?"`,
      '9月5日、ニューヨーク州の研究所から知らせが入りました。\n\n患者のカートリッジを受け取ったものの、中身は分かりません。そこで、あらかじめ決めつけず、見えたものを全部書き留めました。すると大麻の油の大半に、そこにあるはずのない、同じものがありました。\n\n酢酸ビタミンE。油を、とろりと、たっぷりあるように見せるものです。\n\n「ビタミン？」。隣の同僚が引き出しからハンドクリームを出し、裏返して成分を読みます。それから、複雑な顔で目を上げました。\n\n電話が鳴りました。怒った男性です。「ビタミンEなら二十年飲んでるよ。今さら毒だって言うのか」'),
    [
      pick('way', 'n.mic', T('「您吃的沒有問題。水也可以喝，但是不能吸進肺裡。」', '"What you swallow is fine. Water is good to drink too, but not to breathe in."', '「飲む分には問題ありません。水だって、飲めますが、肺に吸い込めませんよね」')),
      pick('ban', 'n.mic', T('「保險起見，所有含維生素 E 的都先不要碰。」', '"To be on the safe side, do not touch anything with vitamin E in it."', '「念のため、ビタミンEの入ったものは全部、触らないでください」'), { add: { trust: -5 } }),
    ], { mood: 'tension', show: ['x.oil'], at: ALBANY }),
    'n.mic': scene(T(
      '它現在還只是嫌疑犯。菸彈裡有，不等於肺裡有。\n\n同一個禮拜，新聞裡有兩件事。\n\n一件是這場肺病。另一件是青少年愛用水果口味的尼古丁電子菸。兩件都是真的，兩件都嚴重，兩件都叫「電子菸」。在電視上，它們共用同一張圖。\n\n有的州宣布禁售調味電子菸。有人鬆了一口氣：「那這個肺病就解決了。」\n\n全國的電話會議要一份給民眾的建議。狗今天很安靜，大家都在等。\n\n有位五十幾歲的先生寫信來問：「我靠這個戒了三十年的菸。現在該怎麼辦？抽回去嗎？」',
      `So far it is only a suspect. What is in the cartridge need not be in the lung.\n\nThere are two stories in the news this week.\n\nOne is the disease of the lungs. The other is that teenagers love fruit-flavoured nicotine vapes. Both are true, both are serious, and both are called "vaping". On television they share one picture.\n\nSome states are banning flavoured e-cigarettes. There is relief. "Then that is the lung disease dealt with."\n\nThe national conference call needs advice for the public. The dog is silent today. Everybody is waiting.\n\nA man in his fifties has written in. "It is how I gave up after thirty years of smoking. What do I do now? Go back?"`,
      'まだ容疑者にすぎません。カートリッジにあることは、肺にあることと同じではないのです。\n\n同じ週、ニュースには二つの話がありました。\n\n一つは、この肺の病気。もう一つは、果物味のニコチン電子タバコが十代に人気だという話。どちらも本当で、どちらも深刻で、どちらも「電子タバコ」と呼ばれます。テレビでは、同じ画像を使っていました。\n\nフレーバー付きの販売を禁じる州が出てきます。ほっとした人もいました。「じゃあ、肺の病気も解決だね」\n\n全米の電話会議で、市民向けの助言が必要になりました。今日は犬も静かです。みんなが待っています。\n\n五十代の男性から手紙が来ていました。「これのおかげで、三十年吸ったタバコをやめました。どうすればいいですか。元に戻れと？」'),
    [
      pick('fruit', 'n.who', T('「請不要使用調味電子菸。」簡單，大家都聽得懂', '"Do not use flavoured e-cigarettes." Simple, and everybody understands', '「フレーバー付き電子タバコは使わないでください」。簡単で、誰にでも分かる'), { add: { say: -3 } }),
      pick('exact', 'n.who', T('「別用含 THC 的，尤其不是店裡買的。原因還沒確定，其他的也先考慮停用。靠它戒菸的人，不要抽回去，請找醫師幫忙。」', '"Do not use the THC kind, least of all from outside a shop. The cause is not settled, so consider stopping the others too. If it helped you to quit, do not go back to cigarettes. Ask a doctor."', '「THC入りは使わない。店の外で手に入れたものは特に。原因は未確定なので、ほかのものも控えることを考えて。禁煙に使っている人は、タバコに戻らず、医師に相談を」'), { add: { say: 1 } }),
      pick('later', 'n.who', T('「等成分確定，再發布建議。」', '"We will advise when the substance has been confirmed."', '「成分が確定してから助言します」'), { add: { say: -2 } }),
    ], { mood: 'crisis', show: ['x.two'], at: MADISON }),
    'n.who': scene(T(
      '九月，伊利諾州把問卷放上網路，問電子菸使用者：你用什麼、哪裡來、多常用？不管有沒有生病，都可以填。\n\n主任覺得最多五百份。你跟她賭一杯咖啡，說一千。\n\n七千七百零四份。\n\n你們兩個都輸了，只好一起去三樓。到了才想起，那台咖啡機在密爾瓦基。\n\n現在，有一大群「用了，卻沒事」的人。你要拿誰來跟病人比？',
      `In September Illinois put a questionnaire on the internet for people who vape. What do you use, where from, how often? Anybody could fill it in, ill or well.\n\nYour chief expected five hundred at most. You bet her a coffee that it would be a thousand.\n\nIt was seven thousand seven hundred and four.\n\nYou had both lost, and so you went up to the third floor together. Only then did you remember that the machine was in Milwaukee.\n\nNow you have a great crowd of people who used it and are well. Which of them do you compare with the patients?`,
      '九月、イリノイ州が電子タバコを使う人向けの調査票をネットに載せました。何を使い、どこで手に入れ、どのくらい使うか。病気でも、元気でも答えられます。\n\n主任は、せいぜい五百件だと言いました。あなたは千件にコーヒー一杯を賭けました。\n\n七千七百四件でした。\n\n二人とも外れたので、一緒に三階へ行くことにしました。そこで思い出します。あの機械があるのは、ミルウォーキーです。\n\n「使ったけれど何ともない」人が、大勢集まりました。患者と比べるのは、そのうちの誰でしょう。'),
    [
      pick('same', 'd.who', T('年齡相近、住在有病例的郡、同樣用 THC、沒有生病的人', 'People of like age, from counties with cases, who also used THC and are well', '年齢が近く、患者の出た郡に住み、同じようにTHCを使っていて、元気な人')),
      pick('none', 'd.who', T('完全不用電子菸的人，差別最明顯', 'People who do not vape at all. The difference will be clearest', '電子タバコをまったく使わない人。差がいちばんはっきりする')),
    ], { mood: 'hope', at: CHICAGO }),
    'd.who': deduce('single', T('調查人員最後這樣比：66 位病人，對 519 位同樣用 THC、沒有生病的人。表上哪一列，最能說明「多半不是店裡的東西出事」？', 'This is how the investigators did it: 66 patients against 519 people who also used THC and were well. Which row best supports the view that the trouble lay mostly outside the shops?', '調査班はこう比べました。患者66人と、同じようにTHCを使って元気な519人。「問題は、おもに店の外のものだ」と最もよく示すのは、どの行でしょうか。'), [
      ['box', '最熱門的盒子：病人 85%，沒生病的 36%', 'The favourite box: 85% of patients, 36% of the others', 'いちばん人気の箱：患者85%、元気な人36%'],
      ['often', '一天超過五次：病人 39%，沒生病的 19%', 'More than five times a day: 39% and 19%', '一日五回超：患者39%、元気な人19%'],
      ['street', '從非正式管道拿到：病人 96%，沒生病的 66%', 'Obtained informally: 96% and 66%', '店以外から入手：患者96%、元気な人66%'],
    ], 'street', T(
      '勝算比大約 9。健康的使用者也有三分之二從朋友、街頭拿，所以不是每一顆都傷人；但是病人幾乎全部都是。\n\n如果拿「完全不用電子菸的人」來比，每一項都會差很多，你只會學到：用電子菸的人會用電子菸。\n\n比較的祕訣，是讓兩群人盡量一樣，只剩下你想問的那一件事不一樣。',
      'The odds ratio is about 9. Two thirds of the healthy users got theirs from friends or the street as well, so not every cartridge does harm. But of the patients it was nearly all.\n\nCompare them with people who never vape, and everything would differ. You would learn that people who vape are people who vape.\n\nThe secret of comparing is to make the two groups as alike as you can, until only the thing you are asking about is different.',
      'オッズ比はおよそ9。元気な人も三分の二は、友人や路上から手に入れています。だから、どれもが人を傷つけるわけではありません。それでも患者は、ほぼ全員でした。\n\n「まったく使わない人」と比べていたら、どの項目も大きく違い、分かるのはこれだけです。電子タバコを使う人は、電子タバコを使う。\n\n比べるこつは、二つの集団をできるだけ同じにすること。聞きたい一点だけが違うところまで。'), 'd.half', { show: ['x.who'] }),
    'd.half': deduce('single', T('明尼蘇達州的實驗室：46 件 THC 產品，只有 24 件有維生素 E 醋酸酯。會議上有人說：「才一半，可見不是它。」你怎麼回答？', 'The laboratory in Minnesota found vitamin E acetate in only 24 of 46 THC products. "Only half," somebody says at the meeting. "So that is not it." What do you answer?', 'ミネソタ州の研究所では、THC製品46点のうち、酢酸ビタミンEがあったのは24点だけ。会議で誰かが言います。「半分だけなら、これじゃない」。どう答えますか。'), [
      ['yes', '對，換下一個嫌疑犯', 'True. On to the next suspect', 'そのとおり。次の容疑者へ'],
      ['more', '再多驗幾件，湊到八成', 'Test a few more until it is eight in ten', 'もっと調べて、八割になるまで続ける'],
      ['per', '要數人，不是數菸彈。12 位病人裡，11 位至少有一件含有它', 'Count people and not cartridges. Of 12 patients, 11 had at least one with it', '数えるのはカートリッジではなく人。患者12人のうち11人は、少なくとも一つに入っていた'],
    ], 'per', T(
      '一個人會用很多顆。抽屜裡剩下的那幾顆，說不定正好是沒事的那幾顆；出事的那顆，早就用完丟掉了。\n\n以「件」來算是 52%，以「人」來算是 92%。同一份資料，分母不一樣，故事就不一樣。\n\n剩下的那一位，每天還用別的，只是沒有交出來。',
      'One person gets through many cartridges. The ones left in the drawer may well be the harmless ones. The one that did the damage was finished and thrown away.\n\nBy product it is 52%. By person it is 92%. The data are the same, the denominator is different, and so is the story.\n\nThe twelfth patient used others every day, and had not handed them in.',
      '一人が、いくつも使います。引き出しに残っていたのは、何ともなかったほうかもしれません。害のあった一つは、とうに使い切って捨てられています。\n\n製品で数えれば52%、人で数えれば92%。同じデータでも、分母が違えば話が変わります。\n\n残る一人は、ほかのものも毎日使っていて、それは提出していませんでした。'), 'n.locker', { show: ['x.half'] }),
    'n.locker': scene(T(
      '十月。還有一個問題沒有人回答：這種油，以前就有嗎？\n\n如果去年就有，為什麼今年才出事？\n\n明尼蘇達的同事想到一個地方：警察局的證物室。去年春天查扣過一批，今年九月又查扣一批，有七萬五千顆。\n\n你陪他們去談。那位警官人很好，還請你們喝咖啡，一樣難喝。他把兩箱證物的清單推過來，又推過來一張白紙。\n\n「東西可以借你們驗，」他說，「那你們訪問過的人，名字也借我們看一下？」',
      `October. One question is still open. Has this oil been about before?\n\nIf it was there last year, why did people only fall ill this year?\n\nYour colleagues in Minnesota think of a place: the evidence room of the police. Some was seized in the spring of last year, and some this September, seventy-five thousand cartridges of it.\n\nYou go along to talk. The officer is a kind man. He even offers you coffee, which is just as bad. He pushes two lists of evidence across the table, and after them a blank sheet.\n\n"You may borrow these for testing," he says. "And you might lend us the names of the people you talked to?"`,
      '十月。まだ誰も答えていない問いがあります。この油は、前からあったのか。\n\n去年もあったのなら、なぜ今年になって病人が出たのでしょう。\n\nミネソタの同僚が、ある場所を思いつきました。警察の証拠保管室です。去年の春に押収した分と、今年の九月に押収した分。九月のものは七万五千個あります。\n\n話し合いに同行しました。警察官は親切な人で、コーヒーまで出してくれます。やはり、まずいコーヒーでした。証拠品の一覧を二つ、こちらへ押し出し、続けて白い紙を一枚押し出しました。\n\n「品物は貸しましょう」と警察官。「では、話を聞いた人たちの名前も、貸してもらえますか」'),
    [
      pick('names', 'd.locker', T('「很公平。」把名單給他', '"That is fair." Give him the list', '「公平ですね」。名簿を渡す'), { add: { trust: -50, keep: 1 } }),
      pick('both', 'd.locker', T('「名字不行，那是我答應過的。東西，去年和今年的，都想借。」', '"Not the names. I gave my word. But the things, please. Last year\'s and this year\'s."', '「名前は駄目です。約束したので。でも品物は、去年のも今年のも、お借りしたい」'), { add: { trust: 10, keep: 1 } }),
      pick('new', 'd.locker', T('「名字不行。那借今年的就好，不麻煩了。」去年的，是明尼蘇達的同事自己去借的', '"Not the names. Then just this year\'s, so as not to trouble you." Last year\'s lot is fetched by your colleagues', '「名前は駄目です。では、今年の分だけで。お手数でしょうから」。去年の分は、ミネソタの同僚が自分で借りに行った')),
    ], { mood: 'tension', at: PAUL }),
    'd.locker': deduce('single', T('兩批證物都驗了。2018 年的 10 件，沒有一件含維生素 E 醋酸酯；2019 年的 20 件，全部都有。這說明什麼？', 'Both lots have been tested. None of 10 items from 2018 contained vitamin E acetate. All of 20 from 2019 did. What does this tell you?', '二つの証拠品を調べました。2018年の10点からは一つも出ず、2019年の20点からは全部、酢酸ビタミンEが出ました。何が分かるでしょうか。'), [
      ['time', '它是最近才進入這個市場的，時間和疫情對得上。樣本不多，還要和別的證據合起來看', 'It came into this market only lately, and the timing fits the outbreak. The samples are few, so read it with the other evidence', '最近になってこの市場に入ってきた。時期が流行と合う。数は少ないので、ほかの証拠と合わせて見る'],
      ['done', '這就是最後的證明，可以結案', 'This is the final proof. Close the case', 'これが最後の証明だ。終わりにできる'],
      ['lost', '2018 年的放太久，分解掉了', 'The 2018 lot had been stored too long and it broke down', '2018年の分は古くなって、分解してしまった'],
    ], 'time', T(
      '原因要出現在結果之前，而且不能早太多。一直都在的東西，很難解釋突然發生的事。\n\n去年的那一箱，沒有人是為了你們留的。它只是剛好沒有被丟掉。\n\n後來猶他州把一年多的查扣物照月份排開，含有它的比例，跟著病例一起上去，一起下來。',
      'A cause has to come before its effect, and not too long before. What has always been there can hardly explain what happened all of a sudden.\n\nNobody had kept last year\'s box for you. It simply happened not to have been thrown away.\n\nLater, Utah laid out more than a year of seizures month by month. The share that contained it went up with the patients, and came down with them.',
      '原因は結果より先に、それも、さほど離れずに現れるはずです。ずっとあったものでは、突然起きたことを説明しにくい。\n\n去年の箱は、誰かがあなたたちのために取っておいたわけではありません。たまたま、捨てられていなかっただけです。\n\nのちにユタ州は、一年以上の押収品を月ごとに並べました。入っていた割合は、患者と一緒に上がり、一緒に下がっていました。'), 'n.gap', { show: ['x.locker'] }),

    /* ---------- Act IV: November 2019 to April 2020 ---------- */
    'n.gap': scene(T(
      '亞特蘭大，聯邦實驗室。化學家把所有證據排在桌上，中間空了一格。\n\n「菸彈裡有，」她說，「市場上今年才有。可是，它真的到了肺裡嗎？」\n\n大家看著那一格。\n\n「如果有病人的肺部灌洗液就好了，」她說，「應該早就被丟光了吧。」\n\n各州開始翻冰箱。一管，兩管，十個州，二十九個病人。\n\n她沒有現成的方法可以驗這種東西，所以一邊趕著開發，一邊收件。問題是，每一管都只有一點點。',
      `Atlanta, the federal laboratory. The chemist has laid out all the evidence on the table, with one gap in the middle.\n\n"It is in the cartridges," she says. "It is new on the market this year. But did it ever reach the lungs?"\n\nEverybody looks at the gap.\n\n"If only we had washings from the patients' lungs," she says. "I suppose they were all thrown away long ago."\n\nAcross the country people start to search their refrigerators. One tube, two tubes, ten states, twenty-nine patients.\n\nThere is no ready method for finding this stuff, so she is inventing one while the parcels come in. The trouble is that there is so little in each tube.`,
      'アトランタ、連邦の研究所。化学者が証拠をすべて机に並べました。真ん中に、一か所だけ空きがあります。\n\n「カートリッジの中にはある」と化学者。「市場に出たのは今年。でも、本当に肺まで届いたのかしら」\n\nみんなが、その空きを見ました。\n\n「患者さんの肺を洗った液があればいいんだけど」と彼女。「もう、とっくに捨てられているわよね」\n\n各州が冷蔵庫を探し始めます。一本、二本。十の州、二十九人分。\n\nこの物質を調べる出来合いの方法はなく、開発しながら受け取っています。困ったことに、どの管にも、ほんの少ししかありません。'),
    [
      pick('all', 'n.nine', T('一次用完，先求有結果', 'Use it all at once. A result comes first', '一度に使い切る。まず結果を')),
      pick('half', 'n.nine', T('先驗最可疑的幾樣，剩下的封好。以後會有人想到新的問題', 'Test for the likeliest few and seal the rest. Somebody will think of a new question one day', 'いちばん疑わしい数種類だけ調べ、残りは封をする。いつか誰かが、新しい問いを思いつく'), { add: { keep: 1 } }),
    ], { mood: 'hope', at: ATLANTA }),
    'n.nine': scene(T(
      '十一月。二十九管，二十九管都有維生素 E 醋酸酯。\n\n你那台冰箱裡的，或是別人那台冰箱裡的，總之，有人沒有丟。\n\n電話會議上響起掌聲，狗也叫了。有人在訊息欄打：「結案！」後面接了十一個放煙火的符號。\n\n化學家沒有鼓掌。她在翻紀錄。\n\n「我只有病人，」她說，「沒有別人。」',
      `November. Twenty-nine patients, and there was vitamin E acetate in all twenty-nine.\n\nWhether the tubes came from your refrigerator or from somebody else's, somebody had not thrown them away.\n\nThere is applause on the conference call, and the dog joins in. "CASE CLOSED!" somebody types, with eleven little fireworks.\n\nThe chemist is not clapping. She is leafing through her notes.\n\n"I only have patients," she says. "I have nobody else."`,
      '十一月。二十九人分。二十九人すべてに、酢酸ビタミンEがありました。\n\nあなたの冷蔵庫にあった分か、よその冷蔵庫の分か。ともかく、捨てなかった人がいたのです。\n\n電話会議に拍手が起こり、犬もほえました。チャットに誰かが書きます。「解決！」。花火の絵文字が十一個。\n\n化学者は拍手をしていません。記録をめくっています。\n\n「患者さんの分しかないの」と彼女。「ほかの人の分が、一つもない」'),
    [
      pick('done', 'd.healthy', T('「百分之百了，還不夠嗎？」', '"It is a hundred per cent. Is that not enough?"', '「百パーセントですよ。まだ足りませんか」')),
      pick('who', 'd.healthy', T('「那我們去找沒有生病的人。」', '"Then let us find some people who are well."', '「では、病気でない人を探しましょう」'), { add: { say: 1 } }),
    ], { mood: 'hope', show: ['x.nine'], at: ATLANTA }),
    'd.healthy': deduce('single', T('要跟病人的肺比較，哪一群健康的人最能幫你回答問題？', 'You want to compare the patients\' lungs with others. Which healthy people will answer the question best?', '患者の肺と比べるとしたら、どんな健康な人が、いちばん問いに答えてくれるでしょうか。'), [
      ['staff', '實驗室的同事，今天就可以抽', 'Your colleagues at the laboratory. They could do it today', '研究所の同僚。今日すぐに採れる'],
      ['old', '幾年前參加另一項研究的健康人：有不吸菸的、有吸菸的，還有只用尼古丁電子菸的', 'Healthy volunteers from another study some years ago: some who never smoked, some smokers, and some who vaped only nicotine', '数年前、別の研究に参加した健康な人たち。吸わない人、タバコを吸う人、ニコチンの電子タバコだけを使う人がいる'],
      ['cured', '已經康復的病人', 'Patients who have recovered', '回復した患者'],
    ], 'old', T(
      '最重要的是最後那一種人：只用尼古丁電子菸，肺好好的。如果他們肺裡也有，那就只是「用電子菸的痕跡」，不是病因。\n\n俄亥俄州的一所大學，從 2015 年起為了研究吸菸，收集了健康人的肺部灌洗液。九十九個人，大部分是 2019 年以前採的。\n\n當年收的人，不可能知道會用在這裡。他們只是在冰箱上，貼了一張「不要丟」。',
      'The last kind matter most: people who vape only nicotine and whose lungs are well. If it were in their lungs too, it would only be a trace of vaping and not the cause.\n\nIn a study of smoking that began in 2015, a university in Ohio had been collecting washings from healthy lungs. There were ninety-nine people, and most of the samples had been taken before 2019.\n\nThose who collected them could not have known that it would come to this. They had simply put a note on the refrigerator: "Do not throw away."',
      'いちばん大事なのは、最後の人たちです。ニコチンの電子タバコだけを使い、肺は元気。その肺にもあるのなら、それは「電子タバコを使った跡」にすぎず、原因ではありません。\n\nオハイオ州の大学が、2015年に始めた喫煙の研究で、健康な人の肺を洗った液を集めていました。九十九人分。大部分は2019年より前に採られたものです。\n\n集めた人たちは、こう使われるとは知るはずもありません。ただ冷蔵庫に、「捨てないで」と貼っておいたのです。'), 'd.dots'),
    'd.dots': deduce('single', T('在圖上一種一種驗。51 位病人、99 位健康人。維生素 E 醋酸酯：48 對 0。有 3 位病人沒有，怎麼辦？', 'Run the tests one after another on the chart. 51 patients and 99 healthy people. Vitamin E acetate: 48 against 0. Three patients did not have it. What do you do with them?', '図の上で、一つずつ検査してみてください。患者51人と、健康な人99人。酢酸ビタミンEは48対0。患者のうち3人からは出ませんでした。どうしますか。'), [
      ['drop', '刪掉，48 比 48 比較漂亮', 'Leave them out. 48 of 48 looks better', '外す。48人中48人のほうが見栄えがいい'],
      ['fail', '有例外，所以理論是錯的', 'There are exceptions, so the theory is wrong', '例外がある。だから説は間違いだ'],
      ['look', '照寫，再一個一個回頭看他們的病歷', 'Report them, and then go back to each of their charts', 'そのまま書き、一人ずつカルテを見直す'],
    ], 'look', T(
      '這三位，都是當初因為定義寬而算進來的「極可能」病例。回頭看，有人後來診斷出別的肺部感染，有人可能另有原因。例外沒有推翻答案，反而說明定義該怎麼改。\n\n其他的嫌疑犯也驗了：椰子油，一位；檸檬烯，一位；中鏈三酸甘油酯和植物油，沒有。\n\n所以，維生素 E 醋酸酯和這場疫情強烈相關。但是沒有人說「只有它」。到最後，CDC 都保留了這一句。',
      'All three were "probable" cases, counted because the definition had been drawn wide. Looking back, one was later found to have another infection of the lungs, and others may have had something else to explain it. The exceptions did not overturn the answer. They showed how the definition could be improved.\n\nThe other suspects were tested too. Coconut oil: one patient. Limonene: one. Medium-chain triglycerides and plant oils: none.\n\nSo vitamin E acetate is strongly linked to the outbreak. But nobody said that it was the only thing. CDC kept that sentence to the very end.',
      'この3人はどれも、定義を広くしたために入った「可能性が高い」症例でした。見直すと、のちに別の肺の感染症と診断された人や、ほかの説明がありうる人がいました。例外は答えを覆したのではなく、定義をどう直せばよいかを教えてくれたのです。\n\nほかの容疑者も調べました。ココナッツ油は1人、リモネンは1人。中鎖脂肪酸油と植物油は、ゼロ。\n\n酢酸ビタミンEは、この流行と強く結びついています。ただ、「それだけだ」とは誰も言いませんでした。CDCは最後まで、その一文を残しています。'), 'n.nina', { show: ['x.assay'] }),
    'n.nina': scene(T(
      '你桌上還剩一份問卷，一位五十二歲的女士。\n\n她說自己只用尼古丁的，從來沒有碰過別的。第一次訪談這樣說，第二次也這樣說。\n\n統計會讓人變得聰明，也會讓人變得討厭。在那項研究裡，十一位說沒用過 THC 的病人，九位的肺裡驗得出來。同事看了一眼就說：「第十二個。」\n\n你撥了電話。\n\n「你也不信，對不對？」她說，「我聽得出來。」',
      `One questionnaire is left on your desk, a woman of fifty-two.\n\nShe says that she only ever used nicotine and never touched anything else. She said so in the first interview, and again in the second.\n\nStatistics can make a person clever. They can also make a person unbearable. In that study eleven patients said that they had used no THC, and it was found in the lungs of nine. "Number twelve," said your colleague after one look.\n\nYou ring her up.\n\n"You do not believe me either, do you?" she says. "I can hear it."`,
      '机の上に、調査票が一枚残っています。五十二歳の女性です。\n\nニコチンのものしか使ったことがない、ほかは一度も触っていない、と言います。一回目の聞き取りでも、二回目でもそうでした。\n\n統計は人を賢くします。嫌な人間にもします。あの研究では、THCを使っていないと答えた11人のうち、9人の肺から見つかりました。同僚は一目見て言いました。「12人目だね」\n\n電話をかけました。\n\n「あなたも信じてないんでしょう」と女性。「声で分かるわ」'),
    [
      pick('sure', 'd.fall', T('「資料顯示，這樣說的人多半記錯了。」', '"The data show that most people who say so are mistaken."', '「データでは、そうおっしゃる方の多くは記憶違いです」'), { add: { trust: -15 } }),
      pick('write', 'd.fall', T('「我會查病歷，也會照您說的寫。查完如果您是對的，我會寫：原因不明。」', '"I shall check the records, and I shall write down what you say. If you turn out to be right, I shall write: cause unknown."', '「記録は確かめます。おっしゃったことも、そのまま書きます。確かめて、そのとおりなら、原因不明と書きます」'), { add: { trust: 10, say: 1 } }),
    ], { mood: 'elegy', show: ['x.only'], at: CHICAGO }),
    'd.fall': deduce('single', T('急診的紀錄排出來了。拿健康的人來比較的那項研究，十二月才發表。那麼疫情為什麼九月就開始往下掉？', 'Here are the figures from the emergency rooms. The study that compared patients\' lungs with healthy ones came out in December. Then why had the outbreak been falling since September?', '救急外来の記録を並べました。患者の肺を健康な人と比べた研究が出たのは十二月です。では、なぜ流行は九月から下がり始めたのでしょうか。'), [
      ['cold', '天氣變冷，自然消失', 'The weather turned cold, and it went away by itself', '寒くなって、自然に消えた'],
      ['tired', '醫師懶得通報了', 'The doctors were tired of reporting', '医師が届け出に疲れた'],
      ['warn', '可能有好幾個原因：警告先發了，使用的人改變了，有的產品拿掉了它，執法也跟上了', 'Probably several things: the warnings had gone out, users had changed their habits, some products no longer contained it, and the law was catching up', 'いくつかの理由が考えられる。警告が先に出て、使う人の行動が変わり、製品から抜かれたものもあり、取り締まりも進んだ'],
    ], 'warn', T(
      '九月初還沒有人能確定是什麼，警告就已經出去了：不要在街頭買，不要自己亂加東西，喘就去看醫師。\n\n知道「小心哪裡來的」，比證實「是哪一種東西」早了三個月。這三個月，很值得。\n\n順便一提，CDC 沒有說是哪一項的功勞。好消息也要照實寫。',
      'At the beginning of September nobody could be sure what it was, and the warnings were out already. Do not buy it off the street. Do not add anything to it. If you are short of breath, see a doctor.\n\nPeople knew what to beware of three months before the substance was confirmed. Those three months were worth a great deal.\n\nIncidentally, CDC did not say which of these deserves the credit. Good news has to be reported accurately too.',
      '九月の初めには、まだ誰も正体を断定できませんでした。それでも警告は出ていました。路上で買わない。勝手に何かを加えない。息が苦しければ受診する。\n\n「どこから来たものに気をつけるか」は、「何が原因か」の裏づけより三か月早く分かっていました。その三か月には、大きな意味がありました。\n\nちなみにCDCは、どれの手柄だとは言っていません。よい知らせも、正確に書くものです。'), 'n.last', { show: ['x.fall'] }),
    'n.last': scene(T(
      '2020 年 2 月 25 日，最後一次定期公布。住院或死亡 2,807 人，其中 68 人死亡，全美五十州都有。\n\n你把這兩個數字唸了一遍，沒有人說話。\n\n有人敲門。是二號床的男孩，來還借走的袋子。他穿著運動鞋。「還不能跑，」他說，「先用走的。」\n\n他看到那兩台冰箱，看到你的字條，笑了一下。\n\n「我後來自己跟我爸說了，」他說，「他沒有罵我。他在停車場坐了很久。」\n\n電話又響了。主任接起來，聽著，慢慢把眼鏡推到頭頂上。\n\n「又是肺炎，」她說，「這一次，真的會傳染。」',
      `25 February 2020, the last regular update. 2,807 people in hospital or dead, 68 of them dead. Every one of the fifty states is on the list.\n\nYou read the two numbers aloud. Nobody says anything.\n\nThere is a knock at the door. It is the boy from bed two, who has come to return a bag that he had borrowed. He is wearing running shoes. "I cannot run yet," he says. "I am starting with walking."\n\nHe sees the two refrigerators and your note, and smiles.\n\n"I told my dad myself in the end," he says. "He did not shout. He sat in the car park for a long time."\n\nThe telephone rings again. Your chief answers it, listens, and slowly pushes her glasses up into her hair.\n\n"Pneumonia again," she says. "And this one really is catching."`,
      '2020年2月25日、最後の定期発表。入院または死亡は2,807人、うち死亡68人。五十州すべてに患者がいました。\n\n二つの数字を声に出して読みました。誰も何も言いません。\n\n扉を叩く音がしました。二番ベッドの少年が、借りていた袋を返しに来たのです。運動靴を履いています。「まだ走れない」と少年。「歩くところから」\n\n二台の冷蔵庫とあなたの貼り紙を見て、少し笑いました。\n\n「結局、自分で父さんに話した」と少年。「怒られなかった。父さん、駐車場で長いこと座ってた」\n\nまた電話が鳴りました。主任が出て、聞きながら、ゆっくり眼鏡を頭の上に押し上げます。\n\n「また肺炎」と主任。「今度のは、本当にうつるって」'), go('n.april'), { mood: 'elegy', at: MADISON }),
    'n.april': scene(T(
      '2020 年 4 月。全世界好像只剩下一種肺炎。\n\n加州的醫院裡，有八個人喘不過氣，大多很年輕，兩邊的肺都起了霧。新冠，陰性。再驗一次，還是陰性。\n\n第三次採檢以前，有人想起去年夏天的事。\n\n你在家裡接到電話，餐桌就是辦公室。對方戴著口罩說話，聲音悶悶的。「你們以前那份問卷，」她說，「還在嗎？」',
      `April 2020. There seems to be only one kind of pneumonia left in the world.\n\nIn hospitals in California eight people, most of them young, cannot breathe, and there is mist on both lungs. COVID-19: negative. They test again. Negative.\n\nBefore the next swab somebody remembers last summer.\n\nYou take the call at home, where the dining table is now the office. The voice comes through a mask. "That questionnaire you used to have," she says. "Have you still got it?"`,
      '2020年4月。世界から、肺炎は一種類だけになったようでした。\n\nカリフォルニアの病院で、若い人を中心に八人が息を切らし、両方の肺に霧がかかっています。新型コロナ、陰性。もう一度調べても、陰性。\n\n次の検体を採る前に、去年の夏を思い出した人がいました。\n\nあなたは家で電話を受けました。食卓が職場です。相手はマスク越しの、こもった声。「前に使っていた、あの調査票」と彼女。「まだありますか」'),
    [
      pick('send', 'n.taichung', T('「在。我把第一題改了：先問旁邊有沒有別人。」馬上寄', '"I have. I changed the first question. It now asks whether anybody else is in the room." Send it at once', '「あります。最初の質問は変えました。まず、そばに誰かいるかを聞いてください」。すぐに送る'), { add: { say: 1 } }),
      pick('covid', 'n.taichung', T('「先專心處理新冠吧，這個以後再說。」', '"Concentrate on COVID-19. This can wait."', '「今は新型コロナに集中しましょう。これは、また今度」'), { add: { say: -1 } }),
    ], { mood: 'crisis', show: ['x.covid'], at: CALIFORNIA }),

    /* ---------- Coda: Taiwan, 2026 ---------- */
    'n.taichung': scene(T(
      '2026 年 12 月，台中。你回台灣好幾年了，在一家醫院的胸腔科帶新人。\n\n冰箱上還是那張字條，換成中文：「不要丟。問我。」隔壁那台貼著：「豆漿是誰的？」\n\n7 號床，十七歲，兩邊的肺像起了霧，抗生素沒有用，病毒套組陰性。\n\n爸爸坐在床邊，一直盯著。新人問：「同學，你有沒有用電子菸？」\n\n男孩看了爸爸一眼。「沒有。」\n\n新人低頭打勾。你看著監視器，心跳從 96 跳到 118。\n\n在台灣，電子菸 2023 年起全面禁止。但是禁止的東西，不會因此不存在，只會變得更難說出口。而且這幾年，菸彈裡還可能混進別的東西。',
      `December 2026, Taichung. You came back to Taiwan some years ago, and you train newcomers in the chest department of a hospital.\n\nThe note is still on the refrigerator, now in Chinese: "Do not throw away. Ask me." The one beside it says: "Whose soy milk is this?"\n\nBed seven is seventeen years old. There is mist on both lungs. Antibiotics do nothing, and the virus panel is negative.\n\nHis father sits by the bed and never takes his eyes off him. "Do you vape?" asks the newcomer.\n\nThe boy glances at his father. "No."\n\nThe newcomer looks down and ticks the box. You look at the monitor. The pulse goes from 96 to 118.\n\nIn Taiwan e-cigarettes have been banned altogether since 2023. But what is banned does not cease to exist. It only becomes harder to speak of. And in recent years there may be other things in the cartridges as well.`,
      '2026年12月、台中。台湾に戻って何年もたち、ある病院の胸部内科で新人を教えています。\n\n冷蔵庫の貼り紙は、中国語になって今もあります。「捨てないで。私に聞いて」。隣の一台には、「この豆乳は誰の？」\n\n7番ベッドは十七歳。両方の肺に霧がかかったようで、抗菌薬は効かず、ウイルスの検査は陰性です。\n\n父親がベッドの横に座り、目を離しません。新人が聞きました。「電子タバコは使ってる？」\n\n少年は父親をちらりと見ました。「いいえ」\n\n新人は下を向いて印をつけます。あなたはモニターを見ました。脈拍が96から118へ。\n\n台湾では2023年から、電子タバコは全面禁止です。でも、禁止されたものは、なくなるわけではありません。口に出しにくくなるだけです。しかも近年は、カートリッジに別のものが混じっていることもあります。'),
    [
      pick('tick', 'n.gate', T('新人問過了，就照他寫的', 'The newcomer has asked. Leave it as it is', '新人がもう聞いた。そのままにする')),
      pick('cash', 'n.gate', T('「爸爸，麻煩您先去一樓批價好嗎？我陪他。」今天前面還有四十三號', '"Sir, would you mind going down to pay at the counter? I will stay with him." There are forty-three people in the queue today', '「お父さん、先に一階で会計をお願いできますか。私がついています」。今日は四十三人待ちです'), { set: { alone: 1 }, add: { trust: 10 } }),
      pick('fine', 'n.gate', T('「用電子菸會罰錢喔，老實講。」', '"There is a fine for vaping, you know. Tell the truth."', '「電子タバコは罰金だよ。正直に言いなさい」'), { add: { trust: -20 } }),
    ], { mood: 'tension', show: ['x.taiwan'], at: TAICHUNG }),
    'n.gate': scene(T(
      '你站在 7 號床的門口，想起密爾瓦基的走廊、小國旗，還有一台煮得很慢的咖啡機。\n\n七年了，問題還是同一題。差別在於，這七年裡，你留下了什麼，說清楚了什麼，還有，有多少人願意跟你說實話。',
      `You stand at the door to bed seven, and think of a corridor in Milwaukee, of little flags, and of a coffee machine that took its time.\n\nSeven years on, the question is still the same. What matters is what you have kept in those years, what you have said clearly, and how many people will tell you the truth.`,
      '7番ベッドの入り口に立ち、ミルウォーキーの廊下と、小さな国旗と、いれるのが遅いコーヒーの機械を思い出しました。\n\n七年たっても、問いは同じです。違うのは、この七年であなたが何を残し、何をはっきり伝え、そして、どれだけの人が本当のことを話してくれるか、です。'),
    [
      pick('quiet', 'e.quiet', LAST, { requires: [lt('trust', 45)] }),
      pick('fruit', 'e.fruit', LAST, { requires: [gte('trust', 45), lt('say', 4)] }),
      pick('late', 'e.late', LAST, { requires: [gte('trust', 45), lt('trust', 105), gte('say', 4)] }),
      pick('spare', 'e.late', LAST, { requires: [gte('trust', 105), gte('say', 4), lt('keep', 3)] }),
      pick('rush', 'e.late', LAST, { requires: [gte('trust', 105), gte('say', 4), gte('keep', 3), eq('alone', 0)] }),
      pick('lungs', 'e.lungs', LAST, { requires: [gte('trust', 105), gte('say', 4), gte('keep', 3), eq('alone', 1)] }),
    ], { mood: 'elegy', at: TAICHUNG }),

    'e.lungs': ending('e.lungs', 'triumphant', T('四分鐘', 'Four Minutes', '四分間'), T(
      '門關上了。你拉椅子坐下，把筆放在膝蓋上。\n\n第一分鐘，他沒有說話。第二分鐘，他看了看你的識別證。「你是警察嗎？」\n\n「不是，」你說，「我以前是問流感的。很無聊的工作。」\n\n第三分鐘，他指著背包。左邊的襪子。全世界的男孩子，好像都用同一只襪子。\n\n你把菸彈封好，貼上字條，在報告單上寫下成分「未知，送驗」。新人站在旁邊，把剛才那個勾擦掉，改成：「單獨訪談後更正。」\n\n那天晚上，冰箱裡多了一管肺部灌洗液。沒有人知道以後會用它問什麼問題。\n\n新人問，要留多久。\n\n「留到有人想起來要問。」你說。\n\n一樓，爸爸手裡拿著號碼牌，還有好長的隊要排。他多買了一瓶豆漿。',
      `The door closes. You pull up a chair and put your pen on your knee.\n\nFor the first minute he says nothing. In the second he looks at your badge. "Are you the police?"\n\n"No," you say. "I used to ask people about the flu. It was a very boring job."\n\nIn the third minute he points at his backpack. The left sock. It seems that all the boys in the world use the same sock.\n\nYou seal the cartridge, stick your note on it, and write on the report form: "Contents unknown, sent for testing." The newcomer rubs out that tick and writes: "Corrected after a private interview."\n\nThat night there is one more tube of lung washings in the refrigerator. Nobody knows what question it will be asked one day.\n\nHow long do we keep it, the newcomer wants to know.\n\n"Until somebody thinks of asking," you say.\n\nDownstairs the father is holding his number, with a long queue before him. He has bought an extra bottle of soy milk.`,
      '扉が閉まりました。椅子を引いて座り、ペンを膝に置きます。\n\n一分目、彼は黙っていました。二分目に、あなたの名札を見ました。「警察の人？」\n\n「違うよ」と答えました。「前はインフルエンザのことを聞いてた。退屈な仕事だったよ」\n\n三分目、リュックを指さしました。左の靴下。世界中の男の子が、同じ靴下を使っているようです。\n\nカートリッジに封をし、紙を貼り、報告書の成分の欄に「不明、検査へ」と書きました。横で新人が、さっきの印を消して書き直します。「一対一の聞き取り後に訂正」\n\nその晩、冷蔵庫に、肺を洗った液が一本増えました。いつか何を問われるのか、誰も知りません。\n\nいつまで取っておくんですか、と新人が聞きました。\n\n「誰かが聞こうと思いつくまで」と答えました。\n\n一階では父親が番号札を手に、長い順番を待っています。豆乳を一本、余分に買っていました。'), [fx('trust', 5), fx('clusterDetectionDays', -3)]),
    'e.late': ending('e.late', 'bittersweet', T('別人的冰箱', 'Somebody Else\'s Refrigerator', 'よその冷蔵庫'), T(
      '男孩後來說了。不是第一天，是第三天，對一個夜班護理師說的。\n\n菸彈已經丟了。肺部灌洗液，檢驗科照規定處理了。報告單上，成分那一欄寫著「不明」。\n\n他好起來了，出院那天還跟你揮手。你也揮手。\n\n你想起 2019 年。那一次，答案還是找到了，因為有些冰箱裡，有人留了東西。有的是你，有的不是你。一場調查，不會只靠一個人。這是好消息。也是你今天晚上睡不著的原因。\n\n隔天，你把字條重新寫了一張，字放大一倍，貼在新人也看得到的高度。',
      `The boy did tell. It was not on the first day but on the third, and it was a nurse on the night shift he told.\n\nBy then the cartridge had been thrown away. The washings had been disposed of according to the rules. On the report form, under contents, it says "unknown".\n\nHe recovered, and waved to you on the day he went home. You waved back.\n\nYou think of 2019. That time the answer was found, because in some refrigerators somebody had kept something. Sometimes it was you, and sometimes it was not. No investigation depends on one person alone. That is good news. It is also why you cannot sleep tonight.\n\nThe next day you write the note again in letters twice the size, and stick it where the newcomer can see it too.`,
      '少年は、あとで話してくれました。一日目ではなく三日目に、夜勤の看護師に。\n\nカートリッジは、もう捨てられていました。肺を洗った液も、検査科が規定どおり処分したあと。報告書の成分の欄には「不明」とあります。\n\n少年は回復し、退院の日に手を振ってくれました。あなたも振り返しました。\n\n2019年を思い出します。あのときは、答えが見つかりました。どこかの冷蔵庫に、誰かが取っておいたからです。あなたのこともあれば、そうでないこともありました。調査は、一人の力で決まるものではありません。それはよい知らせです。今夜眠れない理由でもあります。\n\n翌日、貼り紙を書き直しました。字を倍の大きさにして、新人の目にも入る高さに。'), [fx('trust', 2)]),
    'e.fruit': ending('e.fruit', 'pyrrhic', T('同一張圖', 'The Same Picture', '同じ画像'), T(
      '男孩坦白得很快。「有啊，」他說，「可是我的不是水果口味的。網路上說，水果口味的才會出事。」\n\n你沒有話說。\n\n你們什麼都查出來了。有對照組、有證物、有肺裡的證據。論文寫得很精確，走到記者會上，卻只剩一句模糊的話：別用「電子菸」。或者更短，別用「水果的」。\n\n那位靠電子菸戒了菸的先生，後來也有來信。他聽了新聞，很害怕，把電子菸丟了。他現在一天抽一包。\n\n證據留在肺裡，也留在期刊裡。走到一般人耳朵裡的那一段路，沒有人負責。',
      `The boy admits it readily. "Sure," he says. "But mine is not the fruit kind. It is the fruit ones that are dangerous. They say so online."\n\nYou have nothing to say.\n\nYou found out everything. There was a comparison group, there was the police store, there was the evidence in the lungs. The papers were precise. But what was left of them at the press conference was one vague sentence: do not "vape". Or shorter still: not the fruit ones.\n\nThe man who had used it to give up smoking wrote again as well. The news frightened him, and he threw the thing away. He is on a pack a day now.\n\nThe evidence stayed in the lungs, and in the journals. Nobody had been put in charge of the stretch from there to people's ears.`,
      '少年はあっさり認めました。「使ってるよ」と少年。「でも、僕のは果物味じゃない。危ないのは果物味でしょ。ネットに書いてあった」\n\n返す言葉がありませんでした。\n\n何もかも突き止めました。比べる相手もいて、押収品もあり、肺の中の証拠もある。論文は正確でした。けれど会見に残ったのは、ぼんやりした一文です。「電子タバコ」は使わないで。もっと短くすれば、「果物味のは」。\n\n電子タバコで禁煙した男性からも、また手紙が来ました。ニュースを聞いて怖くなり、捨てたそうです。今は一日に一箱吸っています。\n\n証拠は肺に残り、学術誌にも残りました。そこから人の耳に届くまでの道を、受け持つ人がいなかったのです。'), [fx('trust', -3)]),
    'e.quiet': ending('e.quiet', 'grim', T('都說沒有', 'Everybody Said No', '全員「いいえ」'), T(
      '你問了。男孩說沒有。你再問一次，他還是說沒有，而且加上「老師」。\n\n這七年，你問過很多人。一開始還有人講，後來講的人越來越少。有人問過你，這張紙會跑到哪裡去，而你沒有好好回答。有人問過你，你是不是警察，而你讓他覺得是。這種事，傳得比任何病都快。\n\n報表很漂亮。「有使用電子菸：0%。」\n\n長官看了很高興，說防制有成。\n\n你看著那個零。你知道它是怎麼來的。這個數字不是量出來的，是嚇出來的。\n\n監視器上，男孩的心跳是 121。它是這個房間裡，唯一還願意跟你說話的。',
      `You ask. The boy says no. You ask again and he says no again, and adds "sir".\n\nYou have asked a great many people in seven years. At first some of them told you. Then there were fewer. Somebody once asked you where that piece of paper goes, and got no proper answer. Somebody asked whether you were the police, and was left thinking so. Such things travel faster than any disease.\n\nThe figures look splendid. "Uses e-cigarettes: 0%."\n\nYour superiors are delighted. Prevention is working, they say.\n\nYou look at the zero. You know where it came from. It was not measured. It was frightened out of people.\n\nOn the monitor the boy's pulse is 121. It is the only thing in the room that still speaks to you.`,
      'あなたは聞きました。少年は「いいえ」と言います。もう一度聞いても「いいえ」。今度は「先生」がつきました。\n\nこの七年、大勢に聞いてきました。初めは話してくれる人もいましたが、だんだん減りました。この紙はどこへ行くのかと聞かれ、きちんと答えなかったことがあります。警察の人かと聞かれ、そう思わせたままにしたこともありました。こういう話は、どんな病気より速く広まります。\n\n報告書は見事です。「電子タバコの使用：0%」\n\n上司は喜び、対策の成果だと言いました。\n\nそのゼロを見つめます。どこから来た数字か、あなたは知っています。測って出たゼロではありません。怖がらせて出たゼロです。\n\nモニターの脈拍は121。この部屋で、まだあなたに話しかけてくれるのは、それだけでした。'), [fx('trust', -8)]),
    'e.box': ending('e.box', 'grim', T('換個盒子', 'A New Box', '箱を替えて'), T(
      '新聞稿很有力：「請勿購買該品牌。」全國都轉了。\n\n沒有工廠可以查封，沒有公司可以罰，也沒有倉庫可以回收，因為那從來就不是一家公司。只是一種紙盒。\n\n一個星期後，街頭出現新的盒子。顏色不一樣，名字也不一樣，裡面是同樣淡金色、很稠的油。\n\n有人特別跟客人保證：「不是新聞上那個牌子，這個安全。」\n\n你的電話又開始響。病人說：「可是我有看新聞，我特別挑了別的。」\n\n你們把警告貼在盒子上。東西在盒子裡。',
      `The statement is forceful: "Do not buy this brand." The whole country passes it on.\n\nThere is no factory to close, no company to fine and no store to recall it from, because it never was a company. It was a cardboard box.\n\nA week later there are new boxes on the street. The colour is different and so is the name. Inside is the same pale gold, very thick oil.\n\nSome sellers make a point of it. "Not the brand in the news. This one is safe."\n\nYour telephone starts to ring again. "But I saw the news," says a patient. "I was careful to choose another."\n\nYou had stuck the warning on the box. The thing was inside it.`,
      '発表は力強いものでした。「この銘柄を買わないでください」。全米に広まります。\n\n閉鎖する工場も、罰する会社も、回収する倉庫もありません。初めから会社ではなかったからです。ただの紙の箱でした。\n\n一週間後、路上に新しい箱が出ました。色も名前も違います。中身は同じ、淡い金色の、とろりとした油です。\n\nわざわざ請け合う売り手もいました。「ニュースの銘柄じゃないよ。これは安全」\n\nまた電話が鳴り始めます。「でも、ニュースは見たんです」と患者。「気をつけて、別のを選んだのに」\n\n警告は、箱に貼ってありました。問題は、箱の中にあったのです。'), [fx('trust', -4)]),
    'e.pneumonia': ending('e.pneumonia', 'catastrophic', T('照規定，肺炎', 'Pneumonia, According to the Form', '書式どおり、肺炎'), T(
      '統計表上多了八個肺炎。表格剛好有這一欄，不必加註解。\n\n二號床的男孩好轉了，出院那天，護理師把背包還給他。裡面的東西，一樣也沒有少。\n\n兩個星期後，他又被送回來。這次送到另一家醫院，病歷從頭寫起。沒有人知道他來過。\n\n別的州也有。有人說是流感，有人說是過敏，有人說是運氣不好。每一州都有幾個說不清楚的肺炎，每一州都以為只有自己有。\n\n等到有人把這些數字放在一起，已經好幾百個了。\n\n你的電腦裡，那份十一個州的名單還開著。游標在第一個名字後面，一閃一閃。',
      `There are eight more pneumonias in the tables. The form happened to have a column for them, and no remark was needed.\n\nThe boy in bed two got better. On the day he went home the nurse gave him back his backpack. Nothing was missing from it.\n\nTwo weeks later he was brought in again. It was another hospital this time, and the chart was started afresh. Nobody knew that he had been here before.\n\nOther states had them too. One called it influenza, one an allergy, and one bad luck. Every state had a few pneumonias it could not explain, and every state believed that it was the only one.\n\nBy the time somebody put the figures side by side there were hundreds.\n\nOn your computer the list of eleven states is still open. The cursor is blinking after the first name.`,
      '統計表に、肺炎が八件加わりました。ちょうどその欄があったので、注を付ける必要もありません。\n\n二番ベッドの少年はよくなりました。退院の日、看護師がリュックを返します。中のものは、何一つ減っていませんでした。\n\n二週間後、また運び込まれました。今度は別の病院で、カルテは一から書かれます。前にも来たことを、誰も知りません。\n\nよその州にもいました。インフルエンザだと言う州、アレルギーだと言う州、運が悪かったと言う州。どの州にも説明のつかない肺炎がいくつかあり、どの州も、うちだけだと思っていました。\n\n誰かがその数字を並べてみたときには、もう何百人もいました。\n\nあなたのパソコンには、十一州の名簿が開いたままです。最初の名前のうしろで、カーソルが点滅していました。'), [fx('trust', -10), fx('clusterDetectionDays', 14)]),
  },
  exhibits: {
    'x.fridges': doc(T('兩張字條', 'Two notes', '二枚の貼り紙'), T(
      '（第一台）\n\n不要吃。不要丟。\n有問題請找流感組。\n\n（第二台）\n\n可以吃。快點吃。\n有問題請不要找流感組。',
      '(First refrigerator)\n\nDo not eat. Do not throw away.\nIf in doubt, ask the influenza desk.\n\n(Second refrigerator)\n\nDo eat. Soon.\nIf in doubt, do not ask the influenza desk.',
      '（一台目）\n\n食べないで。捨てないで。\n困ったらインフルエンザ担当まで。\n\n（二台目）\n\n食べていいです。お早めに。\n困ってもインフルエンザ担当には聞かないで。')),
    'x.chart': table(T('四張病歷，疊在一起', 'Four charts, one on top of another', '四枚のカルテを重ねて'),
      [T('項目', 'Item', '項目'), T('看到什麼', 'Finding', '所見')],
      [[T('呼吸', 'Breathing', '呼吸'), T('喘、咳嗽、胸口痛，血氧偏低', 'Breathless, cough, chest pain, low oxygen', '息切れ、咳、胸の痛み、酸素が低い')],
        [T('肚子', 'Stomach', 'お腹'), T('噁心、嘔吐、腹痛，有人先從這裡開始', 'Nausea, vomiting, pain. For some it began here', '吐き気、嘔吐、腹痛。ここから始まった人もいる')],
        [T('全身', 'Whole body', '全身'), T('發燒、發冷、疲倦', 'Fever, chills, fatigue', '熱、悪寒、だるさ')],
        [T('影像', 'Films', '画像'), T('兩側肺部都有陰影', 'Shadows on both lungs', '両方の肺に影')],
        [T('感染檢查', 'Tests for infection', '感染症の検査'), T('陰性', 'Negative', '陰性')],
        [T('抗生素', 'Antibiotics', '抗菌薬'), T('沒有改善', 'No improvement', '改善なし')]],
      T('綜合 CDC 2019 年 9 月指引所描述的症狀，不是某一位病人的病歷。', 'Put together from the symptoms described in the CDC guidance of September 2019. It is not the chart of any one patient.', 'CDCの2019年9月の指針にある症状をまとめたもので、特定の患者のカルテではありません。')),
    'x.first': table(T('第一次訪談漏掉了什麼', 'What the first interview missed', '最初の聞き取りで漏れていたこと'),
      [T('哪裡', 'Where', '場所'), T('一開始說', 'Said at first', '最初の答え'), T('後來知道', 'Known later', 'あとで分かったこと')],
      [[T('威斯康辛州', 'Wisconsin', 'ウィスコンシン州'), T('8 人否認用過 THC', '8 denied using THC', '8人がTHCを否定'), T('5 人其實用過', '5 had used it', '5人は使っていた')],
        [T('伊利諾州', 'Illinois', 'イリノイ州'), T('2 名未成年人，父母在場：只有尼古丁', '2 minors with parents present: nicotine only', '未成年2人、親が同席：ニコチンだけ'), T('單獨訪談後：可能也用了 THC', 'In private: probably THC as well', '一対一で聞くと：THCも使った可能性')]],
      T('兩州後來發表的真實數字。遊戲把這張表提前給你看。', 'Real figures, published later by the two states. The game shows you the table early.', '両州がのちに発表した実際の数字です。ゲームでは早めに見せています。')),
    'x.define': doc(T('病例定義（大意）', 'The case definition (in substance)', '症例定義（大意）'), T(
      '2019 年 8 月 30 日，供監測使用。\n\n確定病例：\n一、發病前 90 天內使用電子菸或霧化產品；\n二、影像可見肺部浸潤；\n三、初步檢查未發現肺部感染；\n四、沒有其他合理的診斷。\n\n極可能病例：\n驗出感染，但醫療團隊認為不是唯一原因；或感染檢查沒有做完整。其餘條件相同。\n\n這套定義不能取代醫師對個別病人的判斷。',
      '30 August 2019, for surveillance.\n\nConfirmed case:\n1. Used an e-cigarette or vaping product in the 90 days before falling ill.\n2. Films show an infiltrate in the lungs.\n3. First tests found no infection of the lungs.\n4. No other plausible diagnosis.\n\nProbable case:\nAn infection was found, but the clinical team does not believe that it is the only cause; or the tests for infection were incomplete. Otherwise as above.\n\nThis definition does not replace a doctor\'s judgement about an individual patient.',
      '2019年8月30日、サーベイランス用。\n\n確定例：\n一、発病前90日以内に電子タバコまたは霧化製品を使用。\n二、画像で肺に浸潤影がある。\n三、初期の検査で肺の感染が見つからない。\n四、ほかに妥当な診断がない。\n\n可能性が高い例：\n感染が見つかったが、診療チームはそれだけが原因ではないと考えている。または感染の検査が十分でない。ほかの条件は同じ。\n\nこの定義は、個々の患者についての医師の判断に代わるものではありません。')),
    'x.net': timeline(T('電話怎麼響起來的', 'How the telephones began to ring', '電話が鳴り出すまで'), [
      [T('7 月 8 日', '8 July', '7月8日'), T('胸腔科醫師打給醫院的醫療主管，再通知郡衛生單位。', 'The chest doctor rings the hospital\'s chief medical officer. The county is told.', '胸部の医師が病院の医療責任者に電話。郡の保健当局へ。')],
      [T('7 月 10 日', '10 July', '7月10日'), T('消息到達州衛生部門，也傳給中西部的流感聯絡網。', 'The news reaches the state, and goes out to the influenza network of the Midwest.', '州の保健当局に届き、中西部のインフルエンザ連絡網にも流れる。')],
      [T('7 月 25 日', '25 July', '7月25日'), T('記者會。當天就有家庭帶孩子來。', 'Press conference. A family comes in with their child the same day.', '記者会見。その日のうちに、子どもを連れた家族が来る。')],
      [T('8 月 2 日', '2 August', '8月2日'), T('伊利諾州對醫師發出警訊。', 'Illinois alerts its doctors.', 'イリノイ州が医師に警報。')],
      [T('8 月 8 日', '8 August', '8月8日'), T('通知全國各州。', 'All states are notified.', '全米の州に通知。')],
      [T('8 月 17 日', '17 August', '8月17日'), T('CDC 公布 94 例可能病例，派員到兩州。', 'CDC announces 94 possible cases and sends staff to both states.', 'CDCが疑い例94人を発表し、両州に職員を派遣。')]]),
    'x.piles': piles(T('同一批人，換個問法', 'The same people, asked another way', '同じ人たちに、聞き方を変えて'), [
      [T('哪個牌子', 'Which brand', 'どの銘柄'), 'people', [[T('用過最熱門的盒子', 'Used the favourite box', 'いちばん人気の箱を使った'), 57], [T('沒有用過', 'Did not', '使っていない'), 29]], T('86 人說出 87 個牌子，沒有一個是大家都用過的。', '86 people named 87 brands. There was none that all of them had used.', '86人が87の銘柄を挙げ、全員が使ったものは一つもありません。')],
      [T('裡面是什麼', 'What is in it', '中身は何か'), 'people', [[T('只用 THC', 'THC only', 'THCだけ'), 25, true], [T('兩種都用', 'Both', '両方'), 50, true], [T('只用尼古丁', 'Nicotine only', 'ニコチンだけ'), 11]], T('75 人（87%）用過 THC，61 人（71%）用過尼古丁，50 人兩種都用。', '75 (87%) had used THC and 61 (71%) nicotine. 50 had used both.', '75人（87%）がTHC、61人（71%）がニコチンを使用。50人は両方です。')],
      [T('THC 哪裡來', 'THC: where from', 'THCの入手先'), 'things', [[T('朋友、賣家、街頭', 'Friends, dealers, street', '友人・売人・路上'), 100, true], [T('商店或網路', 'Shop or internet', '店またはネット'), 12]], T('說得出來源的 112 件 THC 產品，100 件（89%）來自非正式管道。', 'Of 112 THC products whose source was known, 100 (89%) came by informal routes.', '入手先の分かるTHC製品112点のうち、100点（89%）が店の外からです。')],
      [T('尼古丁哪裡來', 'Nicotine: where from', 'ニコチンの入手先'), 'things', [[T('朋友、家人', 'Friends, family', '友人・家族'), 14, true], [T('商店或網路', 'Shop or internet', '店またはネット'), 67]], T('說得出來源的 81 件尼古丁產品，67 件來自商店或網路。', 'Of 81 nicotine products whose source was known, 67 came from a shop or the internet.', '入手先の分かるニコチン製品81点のうち、67点は店またはネットからです。')]],
    T('威斯康辛與伊利諾兩州，截至 2019 年 9 月 20 日完成訪談的 86 人。遊戲把這份資料提前到八月。最熱門的牌子不寫出名字：那是任何人都買得到的包裝，不是一家公司。', 'The 86 patients interviewed in Wisconsin and Illinois by 20 September 2019. The game brings the data forward to August. The favourite brand is not named. It was packaging that anybody could buy and not a company.', 'ウィスコンシン、イリノイ両州で2019年9月20日までに聞き取りを終えた86人。ゲームでは八月に早めています。いちばん人気の銘柄は名前を伏せました。誰でも買える包装で、会社ではありません。')),
    'x.box': doc(T('昨晚查到的', 'What you found last night', 'ゆうべ調べたこと'), T(
      '公司名稱：查無\n工廠地址：查無\n客服電話：查無\n\n空盒子：有，一疊一疊賣\n口味貼紙：有\n\n備註：盒子印得比我們部門的年報漂亮。',
      'Company: not found\nFactory: not found\nCustomer service: not found\n\nEmpty boxes: yes, by the stack\nFlavour stickers: yes\n\nRemark: the box is better printed than our annual report.',
      '会社名：見つからず\n工場の住所：見つからず\n問い合わせ先：見つからず\n\n空き箱：あり。束で販売\n味のシール：あり\n\n備考：箱の印刷は、うちの年報よりきれい。')),
    'x.party': table(T('八個朋友的時間', 'The timetable of eight friends', '八人の友だちの時間'),
      [T('什麼', 'What', '何を'), T('發病前多久開始', 'Started before falling ill', '発病のどのくらい前から'), T('送驗結果：含維生素 E 醋酸酯', 'Tested: with vitamin E acetate', '検査：酢酸ビタミンEあり')],
      [[T('尼古丁產品', 'Nicotine products', 'ニコチン製品'), T('中位數 33 個月', 'Median 33 months', '中央値33か月'), T('市售 5 件，0 件', '0 of 5 bought in shops', '市販の5点中0点')],
        [T('THC 菸彈', 'THC cartridges', 'THCカートリッジ'), T('中位數 9 個月', 'Median 9 months', '中央値9か月'), T('5 顆，5 顆', '5 of 5', '5個中5個')],
        [T('其中一群，最熱門的盒子', 'One group, the favourite box', 'うち一組、いちばん人気の箱'), T('2 至 4 週', '2 to 4 weeks', '2〜4週間'), T('—', '—', '—')]],
      T('威斯康辛州三個群聚，共 8 人，16 至 20 歲，6 月 18 日至 7 月 21 日發病。八人在發病前一個月都每天使用 THC 菸彈。檢驗結果是後來才有的，遊戲放在同一張表。', 'Three clusters in Wisconsin, eight people aged 16 to 20, who fell ill between 18 June and 21 July. All eight had used THC cartridges daily in the month before. The test results came later; the game puts them in one table.', 'ウィスコンシン州の三つの集団、16〜20歳の計8人。発病は6月18日〜7月21日。全員が発病前の一か月、THCカートリッジを毎日使っていました。検査結果はのちのもので、ゲームでは一つの表にまとめています。')),
    'x.wash': doc(T('檢驗科的清冰箱通知', 'Notice: clearing the refrigerator', '冷蔵庫整理のお知らせ'), T(
      '請於週五下班前領回各科檢體，逾期依規定處理。\n\n本次清出：\n・支氣管肺泡灌洗液，數管（細菌培養已完成）\n・不明試管架一個\n・感恩節的派，半個（請不要問是哪一年）',
      'Please collect your specimens by the end of Friday. Anything left will be disposed of according to the rules.\n\nFound this time:\n- Bronchoalveolar lavage fluid, several tubes (cultures completed)\n- One rack, owner unknown\n- Half a Thanksgiving pie (please do not ask which year)',
      '各科の検体は、金曜の終業までにお引き取りください。期限後は規定により処分します。\n\n今回見つかったもの：\n・気管支肺胞洗浄液、数本（培養検査は終了）\n・持ち主不明の試験管立て、一台\n・感謝祭のパイ、半分（何年のものかは聞かないでください）')),
    'x.oil': table(T('紐約州實驗室的第一批', 'The first lot at the New York laboratory', 'ニューヨーク州の研究所、最初の分'),
      [T('項目', 'Item', '項目'), T('結果', 'Result', '結果')],
      [[T('病人', 'Patients', '患者'), 10], [T('驗過的樣本', 'Fluids tested', '調べた液'), 38], [T('其中含大麻素', 'With cannabinoids', 'うち大麻の成分あり'), 36], [T('含維生素 E 醋酸酯', 'With vitamin E acetate', '酢酸ビタミンEあり'), T('36 件中 23 件（64%）', '23 of 36 (64%)', '36点中23点（64%）')]],
      T('2020 年 1 月發表的完整數字。2019 年 9 月 5 日，紐約州已先公布：送驗者每人至少有一件產品含有它，受測的尼古丁產品則沒有。', 'The full figures as published in January 2020. On 5 September 2019 the state had already announced that every patient who sent in products had at least one with it, and that the nicotine products tested had none.', '2020年1月に発表された数字です。2019年9月5日の時点で州は、製品を提出した患者全員に少なくとも一点の陽性があり、調べたニコチン製品には見つからなかったと発表していました。')),
    'x.two': table(T('一個名字，兩件事', 'One name, two stories', '一つの名前、二つの話'),
      [T('問題', 'Question', '問い'), T('這場肺傷害', 'This lung injury', 'この肺障害'), T('青少年用調味電子菸', 'Teenagers and flavoured vapes', '十代とフレーバー付き電子タバコ')],
      [[T('主要的東西', 'Mostly', 'おもなもの'), T('含 THC 的菸彈', 'Cartridges with THC', 'THC入りカートリッジ'), T('尼古丁', 'Nicotine', 'ニコチン')],
        [T('傷害', 'Harm', '害'), T('幾天到幾週內的急性肺傷害', 'Acute injury to the lungs within days or weeks', '数日から数週間での急な肺の傷害'), T('成癮，以及對發育中大腦的影響', 'Addiction, and effects on a growing brain', '依存と、発達中の脳への影響')],
        [T('結論', 'So', '結論'), T('要警告', 'Warn about it', '警告が必要'), T('也要警告，但是另外一則', 'Warn about it too, in another message', 'これも警告が必要。ただし別の文で')]],
      T('兩件事都需要處理。混成一句話，兩邊的人都會聽錯。', 'Both need attention. Put into one sentence, both audiences will hear it wrong.', 'どちらも対策が要ります。一文にまとめると、両方の人に誤って伝わります。')),
    'x.who': table(T('用了 THC：生病的人與沒生病的人', 'Used THC: the ill and the well', 'THCを使った人：発病した人と、しなかった人'),
      [T('暴露', 'Exposure', '曝露'), T('病人', 'Patients', '患者'), T('沒生病的人', 'Not ill', '発病していない人'), T('調整後勝算比', 'Adjusted odds ratio', '調整オッズ比')],
      [[T('從非正式管道取得', 'Informal source', '店以外から入手'), '48/50（96%）', '251/378（66%）', '9.2'], [T('最熱門的盒子', 'The favourite box', 'いちばん人気の箱'), '45/53（85%）', '140/391（36%）', '8.5'], [T('每天超過 5 次', 'Over 5 times a day', '一日5回超'), '19/49（39%）', '76/403（19%）', '3.1'], [T('只用 THC 產品', 'THC products only', 'THC製品だけ'), '21/56（38%）', '124/519（24%）', '2.0']],
      T('伊利諾州，18 至 44 歲，66 位病人與 519 位網路問卷填答者。每題的填答人數不同。問卷由民眾自願填寫，不是隨機抽樣。', 'Illinois, ages 18 to 44: 66 patients and 519 people from the online survey. Not everybody answered every question. The survey was voluntary and not a random sample.', 'イリノイ州、18〜44歳。患者66人と、ネット調査の回答者519人。回答数は質問ごとに違います。調査は自由参加で、無作為抽出ではありません。')),
    'x.half': table(T('數菸彈，還是數人', 'Count cartridges or count people', 'カートリッジを数えるか、人を数えるか'),
      [T('怎麼數', 'Counted by', '数え方'), T('驗了多少', 'Tested', '調べた数'), T('含維生素 E 醋酸酯', 'With vitamin E acetate', '酢酸ビタミンEあり'), T('比例', 'Share', '割合')],
      [[T('一件一件數', 'By product', '製品ごと'), 46, 24, '52%'], [T('一個人一個人數', 'By patient', '患者ごと'), 12, 11, '92%']],
      T('明尼蘇達州，2019 年。', 'Minnesota, 2019.', 'ミネソタ州、2019年。')),
    'x.locker': table(T('兩箱證物', 'Two boxes of evidence', '二箱の証拠品'),
      [T('什麼時候查扣', 'Seized', '押収の時期'), T('驗了幾件', 'Tested', '調べた数'), T('含維生素 E 醋酸酯', 'With vitamin E acetate', '酢酸ビタミンEあり')],
      [[T('2018 年春天', 'Spring 2018', '2018年春'), 10, 0], [T('2019 年 9 月', 'September 2019', '2019年9月'), 20, 20]],
      T('明尼蘇達州。2019 年的 20 顆，抽自一次查獲的 75,000 顆。警官索取名單的情節是虛構的。', 'Minnesota. The 20 of 2019 were taken from a single seizure of 75,000 cartridges. That an officer asked for names is fiction.', 'ミネソタ州。2019年の20個は、一度に押収された75,000個から選んだものです。警察官が名簿を求める場面は創作です。')),
    'x.nine': table(T('第一批肺部灌洗液', 'The first washings', '最初の洗浄液'),
      [T('項目', 'Item', '項目'), T('結果', 'Result', '結果')],
      [[T('病人', 'Patients', '患者'), T('10 個州，29 人', '29, from 10 states', '10州、29人')], [T('維生素 E 醋酸酯', 'Vitamin E acetate', '酢酸ビタミンE'), '29/29'], [T('THC 或代謝物', 'THC or its metabolites', 'THCまたは代謝物'), '23/28'], [T('植物油、中鏈三酸甘油酯、石油餾出物', 'Plant oils, MCT oil, petroleum distillates', '植物油、中鎖脂肪酸油、石油留出物'), T('未檢出', 'Not detected', '検出されず')], [T('健康的人', 'Healthy people', '健康な人'), T('（空白）', '(blank)', '（空欄）')]],
      T('2019 年 11 月公布。檢體是診斷後剩下的，不必讓病人多做一次檢查。', 'Published in November 2019. The specimens were left over from diagnosis, so nobody had to be examined again.', '2019年11月公表。診断に使った残りの検体なので、患者に余分な検査はしていません。')),
    'x.assay': assay(T('一種一種驗', 'One test after another', '一つずつ検査する'),
      [[T('病人', 'Patients', '患者'), 51], [T('健康的人', 'Healthy people', '健康な人'), 99]],
      [[T('維生素 E 醋酸酯', 'Vitamin E acetate', '酢酸ビタミンE'), [[48, 51], [0, 99]]], [T('椰子油', 'Coconut oil', 'ココナッツ油'), [[1, 48], [0, 63]]], [T('中鏈三酸甘油酯', 'MCT oil', '中鎖脂肪酸油'), [[0, 49], [0, 63]]], [T('植物油', 'Plant oil', '植物油'), [[0, 49], [0, 62]]], [T('檸檬烯', 'Limonene', 'リモネン'), [[1, 39], [0, 97]]], [T('石油餾出物', 'Petroleum distillates', '石油留出物'), [[0, 12], [0, 98]]]],
      T('每一點是一個人的肺部灌洗液。51 位病人來自 16 州。99 位健康的人裡，52 人不吸菸也不用電子菸，29 人吸香菸，18 人用電子菸。有些檢體量不夠，沒有每一項都驗。點的排列沒有意義。', 'Each dot is the lung washing of one person. The 51 patients came from 16 states. Of the 99 healthy people 52 neither smoked nor vaped, 29 smoked cigarettes and 18 vaped. Some specimens were too small for every test. The order of the dots means nothing.', '点の一つ一つが、一人分の肺の洗浄液です。患者51人は16州から。健康な99人のうち、52人は喫煙も電子タバコもなし、29人は紙巻きタバコ、18人は電子タバコの使用者です。量が足りず、全部は調べられなかった検体もあります。点の並び順に意味はありません。')),
    'x.only': table(T('伊利諾州：「我只用尼古丁」', 'Illinois: "I only used nicotine"', 'イリノイ州：「ニコチンだけです」'),
      [T('步驟', 'Step', '段階'), T('還剩幾人', 'People left', '残った人数')],
      [[T('接受訪談', 'Interviewed', '聞き取りを受けた人'), 121], [T('一開始說只用尼古丁', 'Said nicotine only at first', '最初に「ニコチンだけ」と答えた人'), 19], [T('單獨再訪談之後', 'After a second, private talk', '一対一で聞き直したあと'), 17], [T('再查病歷與檢驗之後', 'After checking records and tests', '記録と検査を確かめたあと'), 9]],
      T('最後這 9 人找不到使用 THC 的跡象，但是只有 3 人做過尿液檢查。他們年紀較長，女性較多，症狀也不太一樣。原因至今沒有完全釐清。', 'For these last 9 there was no sign of THC, though only 3 had had a urine test. They were older, more of them were women, and their illness was somewhat different. What caused it has never been fully explained.', '最後の9人には、THCを使った形跡がありませんでした。ただし尿検査を受けていたのは3人だけです。年齢は高めで女性が多く、症状も少し違いました。原因は今も十分に分かっていません。')),
    'x.fall': table(T('急診裡的曲線', 'The curve in the emergency rooms', '救急外来の曲線'),
      [T('哪一週', 'Week of', '週'), T('每百萬次急診中', 'Per million visits', '救急受診百万件あたり'), T('當時知道什麼', 'What was known', 'その時分かっていたこと')],
      [[T('2019 年 8 月 18 日', '18 August 2019', '2019年8月18日'), 23, T('沒有人知道原因', 'Nobody knew the cause', '原因は誰も知らない')], [T('2019 年 9 月 8 日', '8 September 2019', '2019年9月8日'), 116, T('警告剛發出。這是最高點', 'The warnings had just gone out. This was the peak', '警告が出たばかり。ここが頂点')], [T('2020 年 1 月 5 日', '5 January 2020', '2020年1月5日'), 35, T('對照研究約兩週前發表', 'The comparison study had appeared about two weeks before', '比較研究が約二週間前に発表')]],
      T('住院人數的高峰在 9 月 15 日那一週，215 人。', 'Admissions to hospital peaked at 215 in the week of 15 September.', '入院の頂点は9月15日の週で、215人でした。')),
    'x.covid': table(T('加州，2020 年 4 月', 'California, April 2020', 'カリフォルニア州、2020年4月'),
      [T('項目', 'Item', '項目'), T('人數', 'People', '人数')],
      [[T('住院的肺傷害病人', 'In hospital with lung injury', '肺障害で入院'), 8], [T('新冠檢驗陽性', 'Positive for COVID-19', '新型コロナ陽性'), 0], [T('驗了兩次以上', 'Tested twice or more', '二回以上検査'), 7], [T('進加護病房', 'In intensive care', '集中治療室'), 4]],
      T('年齡 14 至 50 歲，中位數 17 歲。', 'Ages 14 to 50, median 17.', '14〜50歳、中央値17歳。')),
    'x.taiwan': table(T('台灣：貼在護理站的備忘', 'Taiwan: pinned up at the nurses\' station', '台湾：ナースステーションのメモ'),
      [T('問題', 'Question', '問い'), T('備忘', 'Note', 'メモ')],
      [[T('合法嗎', 'Is it legal?', '合法か'), T('不合法。2023 年 3 月 22 日起，電子菸不得製造、輸入、販賣、供應或使用', 'No. Since 22 March 2023 e-cigarettes may not be made, imported, sold, supplied or used', '違法。2023年3月22日から、電子タバコの製造、輸入、販売、提供、使用は禁止')],
        [T('裡面是什麼', 'What is in it?', '中身は'), T('不知道。近年也有菸彈被驗出依托咪酯，一種麻醉藥；2024 年 11 月列為第二級毒品', 'Unknown. In recent years some cartridges have been found to contain etomidate, an anaesthetic. In November 2024 it became a Category 2 narcotic', '分からない。近年は、麻酔薬のエトミデートが見つかったカートリッジもある。2024年11月、第二級毒品に指定')],
        [T('誰算疑似個案', 'Who is a suspected case?', '疑い例は'), T('90 天內用過電子菸、有呼吸道症狀、需要照胸部 X 光', 'Vaped in the past 90 days, has respiratory symptoms, needs a chest X-ray', '90日以内に電子タバコを使い、呼吸器症状があり、胸部X線が必要な人')],
        [T('告訴誰', 'Tell whom?', '知らせる先'), T('填報告單，通報國民健康署', 'Fill in the report form for the Health Promotion Administration', '報告書を書き、国民健康署へ')],
        [T('怎麼問', 'How to ask', '聞き方'), T('先請家屬去批價', 'Send the family to the payment counter first', 'まず家族に会計へ行ってもらう')]],
      T('前四列依政府公開資料與報導，2027 年 1 月查閱，實際做法請以最新公告為準。最後一列是本院的祕方，純屬虛構。', 'The first four rows are from government pages and news reports read in January 2027. Follow the latest notice in practice. The last row is a house recipe and is fiction.', '上の四行は政府の公開資料と報道によるもので、2027年1月に確認しました。実際には最新の通知に従ってください。最後の行は当院の秘伝で、創作です。')),
  },
  debrief: {
    history: T(
      '2019 年 7 月，威斯康辛州一家兒童醫院的胸腔科醫師，發現幾名青少年得了相似而嚴重的非感染性肺病，共同點是使用電子菸或霧化產品。醫院通報後，州政府透過既有的流感聯絡網、記者會與全國通知，很快找到其他州的病人。8 月 30 日，CDC 公布病例定義。\n\n威斯康辛與伊利諾兩州訪談的 86 人中，87% 用過含 THC 的產品，說得出來源的多半來自非正式管道，共 87 個品牌名稱。9 月 5 日，紐約州公布在病人的大麻菸油中驗出大量維生素 E 醋酸酯。明尼蘇達州發現，2018 年查扣的受測產品都沒有它，2019 年的全部都有。11 月，29 名病人的肺部灌洗液全部驗出；12 月發表的研究中，51 名病人有 48 名驗出，99 名健康者全部沒有。\n\n急診就醫率在 9 月 8 日當週達到高峰後下降。截至 2020 年 2 月 18 日，全美通報 2,807 例住院或死亡，其中 68 人死亡。CDC 認為維生素 E 醋酸酯與這場疫情強烈相關，但證據不足以排除其他化學物質也造成部分病例。少數始終表示只用尼古丁的病人，病因沒有完全釐清。',
      'In July 2019 a chest doctor at a children\'s hospital in Wisconsin noticed that several teenagers had the same severe disease of the lungs, which was not an infection. What they had in common was vaping. The hospital reported it. Through an existing influenza network, a press conference and a notice to the whole country, patients were soon found in other states. On 30 August CDC published a case definition.\n\nOf 86 patients interviewed in Wisconsin and Illinois, 87% had used products containing THC. Most of those whose source was known had come by informal routes, under 87 brand names. On 5 September New York announced high levels of vitamin E acetate in the cannabis oils of patients. Minnesota found none in the products it tested from 2018, and found it in every one from 2019. In November it was found in the lung washings of all 29 patients tested. In a study published in December it was found in 48 of 51 patients, and in none of 99 healthy people.\n\nVisits to emergency rooms peaked in the week of 8 September and then fell. By 18 February 2020, 2,807 people in hospital or dead had been reported, of whom 68 had died. CDC considers vitamin E acetate to be strongly linked to the outbreak, but the evidence is not enough to rule out that other chemicals caused some of the cases. For the few patients who always said that they had used only nicotine, the cause has not been fully explained.',
      '2019年7月、ウィスコンシン州の小児病院の胸部専門医が、数人の十代に、よく似た重い肺の病気が起きていることに気づきました。感染症ではなく、共通点は電子タバコなどの霧化製品でした。病院が届け出ると、州は既存のインフルエンザ連絡網、記者会見、全米への通知を使い、ほかの州の患者を次々に見つけます。8月30日、CDCが症例定義を公表しました。\n\nウィスコンシン、イリノイ両州で聞き取りをした86人のうち、87%がTHCを含む製品を使っていました。入手先の分かるものの多くは店の外からで、銘柄の名は87に上ります。9月5日、ニューヨーク州が、患者の大麻の油から酢酸ビタミンEが大量に見つかったと発表しました。ミネソタ州の検査では、2018年の押収品には一つもなく、2019年の分には調べたすべてに入っていました。11月、患者29人の肺の洗浄液すべてから検出。12月に発表された研究では、患者51人中48人から見つかり、健康な99人からは一人も見つかりませんでした。\n\n救急外来の受診は9月8日の週を頂点に減っていきます。2020年2月18日までに、入院または死亡の2,807人が報告され、うち68人が亡くなりました。CDCは、酢酸ビタミンEがこの流行と強く結びついているとしつつ、ほかの化学物質が一部の症例を起こした可能性は否定できないとしています。ニコチンだけを使ったと一貫して答えた少数の患者については、原因が十分に分かっていません。'),
    lessons: [
      T('問題問得好不好，要看房間裡有誰。私下、保密、不責備，才問得到真正的暴露史。', 'A question is only as good as the room it is asked in. A true history comes from talking in private, in confidence and without blame.', 'よい質問になるかどうかは、部屋に誰がいるかで決まる。一対一で、秘密を守り、責めずに聞いて、初めて本当のことが分かる。'),
      T('病例定義先求寬，不要把你懷疑的答案寫進去。', 'Begin with a wide case definition, and do not write the answer you suspect into it.', '症例定義は、まず広く。疑っている答えを、定義に書き込まない。'),
      T('找不到共同的牌子，就找共同的成分和共同的來路。', 'If there is no brand in common, look for a substance in common and a route in common.', '共通の銘柄がなければ、共通の成分と、共通の入手経路を探す。'),
      T('現在不知道用途的檢體，也先留著。今天的剩餘檢體和去年的證物，可能就是明天的對照。', 'Keep the specimen even when you do not yet know what it is for. What is left over today, or was seized last year, may be tomorrow\'s comparison.', '使い道がまだ分からない検体も、取っておく。今日の残りや去年の証拠品が、明日の比較相手になる。'),
      T('原因未明時也能警告，只要說清楚：小心什麼、哪裡來的、還不知道什麼，以及改用電子菸戒菸的人該怎麼辦。', 'You can warn before the cause is known, if you are exact: what to avoid, where it comes from, what is not yet known, and what people who vape in order to quit smoking should do.', '原因が不明でも警告はできる。何に気をつけるか、どこから来たものか、何がまだ分からないか、禁煙のために使っている人はどうすべきか。それを正確に伝えること。'),
    ],
    sources: [
      'Ghinai I, et al. E-cigarette product use, or vaping, among persons with associated lung injury: Illinois and Wisconsin, April to September 2019. MMWR 2019;68(39)',
      'Schier JG, et al. Severe pulmonary disease associated with electronic-cigarette-product use: interim guidance. MMWR 2019;68(36)',
      'Pray IW, et al. Lung injury among clusters of patients reporting shared product use: Wisconsin, 2019. MMWR 2020;69(9)',
      'Navon L, et al. Risk factors for EVALI among adults who use e-cigarette, or vaping, products: Illinois, July to October 2019. MMWR 2019;68(45)',
      'Duffy B, et al. Analysis of cannabinoid-containing fluids in illicit vaping cartridges recovered from pulmonary injury patients. Toxics 2020;8:8',
      'Taylor J, et al. Products used by patients and products seized by law enforcement: Minnesota, 2018 and 2019. MMWR 2019;68(47)',
      'Blount BC, et al. Vitamin E acetate in bronchoalveolar-lavage fluid associated with EVALI. N Engl J Med 2020;382:697-705',
      'Krishnasamy VP, et al. Update: characteristics of a nationwide outbreak of EVALI, August 2019 to January 2020. MMWR 2020;69(3)',
      'Ghinai I, et al. Persons who report using only nicotine-containing products: Illinois, August to December 2019. MMWR 2020;69(3)',
      'Armatas C, et al. EVALI cases during the COVID-19 response: California, 2020. MMWR 2020;69(25)',
      'CDC. Outbreak of lung injury associated with the use of e-cigarette, or vaping, products (archived page, 25 February 2020)',
      'Kaiser Health News. Meet the health officials who alerted the world to the alarming vaping illness, 2019',
      'Ministry of Health and Welfare, Taiwan. Release on e-cigarettes and the Tobacco Hazards Prevention Act, 5 October 2023',
    ],
    dramatized: T(
      '流感訪談員、主任、麻疹組的同事、二號床的男孩和他的父母、電話裡的女生、地下室的朋友、五十二歲的女士、寫信的先生、要名單的警官、會議上的狗、兩台冰箱、咖啡機，以及台中的醫院和 7 號床，全是虛構。真實的醫師與官員都不具名，遊戲裡的對話不是他們說過的話。真正的調查由許多州、許多人分頭完成，沒有一個人從頭走到尾；警方索取病人名單的情節，也沒有查到任何紀錄。\n\n為了讓故事連貫，遊戲把幾份後來才發表的數字提前：問卷結果、朋友群聚、第一次訪談的落差。你在遊戲裡留下的檢體，不會改變真實的結果；真實的檢體是十六個州的醫院留下來的。病人最常提到的品牌不寫出名字。「信任」是遊戲的讀數，不是史料。台灣的男孩與事件純屬虛構，並未影射任何真實個案。',
      'The influenza interviewer, the chief, the colleague from measles, the boy in bed two and his parents, the girl on the telephone, the friends in the basement, the woman of fifty-two, the man who writes in, the officer who asks for names, the dog on the conference call, the two refrigerators, the coffee machine, and the hospital in Taichung with its bed seven are all invented. No real doctor or official is named, and nothing said in the game was said by them. The real investigation was shared among many people in many states. Nobody followed it from beginning to end, and we found no record of the police asking for patients\' names.\n\nTo keep the story together, the game brings forward some figures that were published later: the results of the interviews, the clusters of friends, and what the first interviews missed. What you keep in the game does not change the real result. The real specimens were kept by hospitals in sixteen states. The brand that patients mentioned most often is not named. "Trust" is a reading made for the game and not a historical figure. The boy in Taiwan and his illness are fiction and allude to no real case.',
      'インフルエンザの聞き取り担当、主任、はしか担当の同僚、二番ベッドの少年と両親、電話の向こうの女性、地下室の友だち、五十二歳の女性、手紙の男性、名簿を求める警察官、電話会議の犬、二台の冷蔵庫、コーヒーの機械、そして台中の病院と7番ベッドは、すべて架空です。実在の医師や職員の名前は出さず、ゲーム中の会話は本人たちの言葉ではありません。実際の調査は多くの州の大勢の人が分担し、初めから終わりまで見届けた人はいません。警察が患者の名簿を求めたという記録も、見つかりませんでした。\n\n話をつなぐため、のちに発表された数字のいくつかを早めに出しています。聞き取りの結果、友だちの集団、最初の聞き取りで漏れていたことなどです。ゲームであなたが取っておく検体は、実際の結果を変えません。実際の検体は、十六州の病院が残していたものです。患者が最も多く挙げた銘柄の名前は伏せました。「信頼」はゲームのための目盛りで、史料ではありません。台湾の少年と出来事は創作で、実在の症例を指すものではありません。'),
  },
};
