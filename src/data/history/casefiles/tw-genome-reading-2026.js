// Taiwan, 31 December 2026: a WHO update lands on New Year's Eve with a figure in it — 99.87% — and a regional
// center has to say what that figure does and does not mean. The patients in Urumqi are real people in a real
// report: no name, no word and no act of theirs appears here. Everything on the Taiwan side is invented; see
// `dramatized`.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, doc, table, timeline } from '../dsl.js';

const ON = T('繼續', 'Go on', '続ける');

export default {
  id: 'cf.tw-genome-reading-2026', kind: 'historical', structure: 'deduction',
  era: { year: 2026, place: T('台灣', 'Taiwan', '台湾'), lat: 25.04, lon: 121.52 },
  title: T('最相似的那一條', 'The Closest One We Have', 'いちばん近い一本'),
  subtitle: T('2026 年 12 月 31 日，跨年夜的一份更新', '31 December 2026: an update on New Year\'s Eve', '2026年12月31日、大晦日に届いた更新'),
  teaser: T(
    '世衛的更新裡有一個數字：99.87%。電話在跨年夜響起，要你用一句話說清楚它是什麼意思。它不是來源，也不是方向——但這句話不好講。',
    'There is a figure in the WHO update: 99.87%. The telephone rings on New Year\'s Eve and wants one sentence explaining what it means. It is not a source and it is not a direction — but that sentence is hard to say.',
    'WHOの更新に、ひとつの数字があります。99.87％。大晦日に電話が鳴り、その意味を一言で説明しろと言われます。それは感染源でも、伝播の向きでもありません。ただ、その一言が難しいのです。'),
  pov: T('疾管署區管中心防疫醫師（虛構的綜合角色）', 'A medical officer at a Taiwan CDC regional center (an invented composite)', '台湾CDCの区管制センターの防疫医師（架空の合成人物）'),
  difficulty: 4, minutes: 16,
  tags: ['taiwan', 'mers', 'coronavirus', 'genomics', 'molecular-clock', 'risk-communication', 'one-health', 'nosocomial'],
  vars: { trust: 50, rigour: 0, ready: 0, blamed: 0 },
  start: 'n.desk',
  nodes: {
    'n.desk': scene(T(
      '12 月 31 日晚上九點，辦公室裡還有四個人。其中三個是來拿東西的，第四個是你。\n\n世界衛生組織的更新進來了：新疆烏魯木齊三例中東呼吸症候群，一例死亡。三個人都沒有出國，沒有離開過烏魯木齊，沒有接觸過病例，也沒有接觸過駱駝或駱駝製品。彼此之間找不到流行病學關聯。\n\n定序的部分只有一段話，但所有人都會讀到那一行：與 2025 年 12 月哈薩克駱駝的病毒序列相似度 99.87%。\n\n十分鐘後，群組裡第一則訊息是：「所以是哈薩克傳過去的？」',
      `Nine in the evening on 31 December. Four people are still in the office. Three of them came back for something they forgot. The fourth is you.\n\nThe WHO update has arrived: three cases of Middle East respiratory syndrome in Urumqi, Xinjiang, one of them fatal. None of the three had travelled abroad or outside Urumqi, none had contact with a known case, and none reported contact with camels or camel products. No epidemiological link between them has been found.\n\nThe sequencing is one paragraph, but everybody will read the same line: 99.87% similarity to a MERS virus sequenced from camels in Kazakhstan in December 2025.\n\nTen minutes later, the first message in the group chat: "So it came from Kazakhstan?"`,
      '12月31日の午後九時、オフィスにはまだ四人います。うち三人は忘れ物を取りに戻った人で、四人目があなたです。\n\nWHOの更新が届きました。新疆ウルムチで中東呼吸器症候群が三例、うち一例が死亡。三人とも国外にも、ウルムチの外にも出ておらず、患者との接触も、ラクダやラクダ製品との接触もありません。三例のあいだに疫学的なつながりも見つかっていません。\n\nシーケンスの記述はひと段落ですが、誰もが同じ一行を読みます。2025年12月にカザフスタンのラクダから得られた配列との類似度99.87％。\n\n十分後、グループチャットの最初のメッセージ。「じゃあカザフスタンから来たってこと？」'),
    go('d.percent', T('先把那個百分比換成看得懂的單位', 'First turn that percentage into something you can count', 'まずその百分率を、数えられる単位に直す')), { mood: 'tension', show: ['x.don', 'x.cases'] }),

    'd.percent': deduce('single', T(
      'MERS 的基因體約 3 萬個核苷酸。比對的區段是 30,118 個。99.87% 相似，大約是差幾個鹼基？',
      'A MERS genome is about 30,000 nucleotides; the compared region is 30,118. How many differences does 99.87% similarity come to?',
      'MERSのゲノムは約3万塩基で、比較された領域は30,118塩基です。99.87％の類似度は、何塩基の差にあたりますか。'), [
      ['four', '大約 4 個', 'About 4', '約4個'],
      ['thirtynine', '大約 39 個', 'About 39', '約39個'],
      ['threenine', '大約 390 個', 'About 390', '約390個'],
    ], 'thirtynine', T(
      '30,118 的 0.13% 約是 39。百分比壓縮了差距，讓 39 個差異看起來像「幾乎一樣」。序列分析的第一步，永遠是把相似度換回差異數：能數的東西才能推論。',
      '0.13% of 30,118 is about 39. A percentage flattens the distance and makes 39 differences look like "practically identical". The first step in reading sequences is always to turn similarity back into a count, because only a count can be reasoned with.',
      '30,118の0.13％は約39です。百分率は差を圧縮し、39個の違いを「ほとんど同じ」に見せます。配列を読む第一歩は、類似度を差の数に戻すこと。数えられるものだけが、推論に使えます。'), 'n.lab'),

    'n.lab': scene(T(
      '實驗室的同事把杯子放下：「39 個，你覺得算多還算少？」\n\n這個問題沒有單位就答不出來。冠狀病毒每年會累積多少個取代，是可以查的；查到之後，差異數就變成了時間。',
      `A colleague from the laboratory puts down a mug. "Thirty-nine. Would you call that a lot or a little?"\n\nThe question cannot be answered without a unit. How many substitutions a coronavirus accumulates in a year is something you can look up, and once you have it, a count of differences becomes a span of time.`,
      '検査室の同僚がマグカップを置きます。「39個。多いと思う？　少ないと思う？」\n\n単位がなければ答えられない問いです。コロナウイルスが一年に何個の置換をためるかは調べられます。それが分かれば、差の数は時間に変わります。'),
    go('d.years', T('查速率，換算時間', 'Look up the rate and do the conversion', '速度を調べ、時間に直す')), { mood: 'calm', show: ['x.clock'] }),

    'd.years': deduce('single', T(
      '以當代 MERS B 分支每年約 13 至 13.7 個取代推算，39 個差異大約代表兩條序列分開了多久？',
      'At roughly 13 to 13.7 substitutions per genome per year for the contemporary MERS clade B, how long ago did the two sequences diverge?',
      '現代のMERSクレードBの年あたり約13〜13.7置換で換算すると、二つの配列が分かれたのはおよそいつですか。'), [
      ['months', '大約三個月', 'About three months', '約三か月'],
      ['years', '大約三年', 'About three years', '約三年'],
      ['decades', '大約三十年', 'About thirty years', '約三十年'],
    ], 'years', T(
      '39 ÷ 13.x ≈ 2.85 至 3.00 年。兩條序列的共同祖先大約落在 2024 年底到 2025 年初，而不是那隻 2025 年 12 月被採到的駱駝。\n\n換句話說：這株病毒不是從那隻駱駝直接傳來的，比較像是在區域的駱駝族群裡默默流傳了好幾年，只是沒有人採到。這個推論有個前提——時鐘走得穩。',
      '39 ÷ 13.x is about 2.85 to 3.00 years. The common ancestor of the two sequences sits around the turn of 2024 into 2025, not in the camel sampled in December 2025.\n\nPut plainly: this virus did not come straight from that camel. It looks more like something that has been circulating quietly in regional camel populations for years without being sampled. The inference rests on one assumption — that the clock ticks steadily.',
      '39 ÷ 13.x はおよそ2.85〜3.00年。二つの配列の共通祖先は2024年末から2025年初めごろで、2025年12月に採取されたラクダではありません。\n\nつまり、このウイルスはそのラクダから直接来たのではなく、地域のラクダの集団の中で何年も静かに広がっていて、誰も採取していなかった、という姿に近いのです。この推論は、時計が一定に進むという前提の上に立っています。'), 'n.db'),

    'n.db': scene(T(
      '十一點多，一家媒體的快訊跳出來：「新疆病毒來自哈薩克駱駝」。\n\n你打開公開資料庫的統計頁。全球可用的完整 MERS 基因體是 786 條，其中四分之三來自沙烏地阿拉伯與阿拉伯聯合大公國。中亞、南亞、東亞加上伊朗，整個區域的動物病毒完整序列只有一條——就是那隻哈薩克的駱駝。\n\n一條。當一整條跨國駱駝走廊只有一條序列，任何跟它有關係的病毒，「最相似的公開序列」本來就只會配到它。',
      `Just after eleven a news alert appears: "Xinjiang virus came from Kazakh camels."\n\nYou open the statistics page of the public database. There are 786 usable complete MERS genomes in the world, and three quarters of them are from Saudi Arabia and the United Arab Emirates. Across Central Asia, South Asia, East Asia and Iran together, exactly one complete animal genome exists — the camel in Kazakhstan.\n\nOne. When a whole cross-border camel corridor holds a single sequence, anything related to it was always going to match that sequence, whatever its true neighbours look like.`,
      '十一時過ぎ、速報が出ます。「新疆のウイルスはカザフスタンのラクダ由来」\n\n公開データベースの統計ページを開きます。利用できる完全なMERSゲノムは世界で786本。その四分の三がサウジアラビアとアラブ首長国連邦のものです。中央アジア、南アジア、東アジア、そしてイランを合わせた地域全体で、動物由来の完全な配列はただ一本——あのカザフスタンのラクダです。\n\n一本。国境をまたぐラクダの回廊全体に配列が一本しかなければ、それに連なるウイルスは、初めからその一本に当たるしかありません。'),
    go('d.match', T('把這件事想清楚再接電話', 'Get this straight before answering the telephone', '電話に出る前に、ここを整理する')), { mood: 'tension', show: ['x.db'] }),

    'd.match': deduce('single', T(
      '「最相似的公開序列來自哈薩克的駱駝」這件事，可以支持下面哪一個說法？',
      '"The closest published sequence is from a camel in Kazakhstan." Which of these does that support?',
      '「最も似た既発表配列はカザフスタンのラクダのものだ」。この事実が支えるのはどれですか。'), [
      ['origin', '病毒的地理來源是哈薩克', 'The virus geographically came from Kazakhstan', 'ウイルスの地理的な出どころはカザフスタンである'],
      ['direction', '傳播方向是哈薩克到新疆', 'The direction of spread was Kazakhstan to Xinjiang', '伝播の向きはカザフスタンから新疆である'],
      ['data', '只能說明公開資料庫裡有什麼、沒有什麼', 'Only what the public database does and does not contain', '公開データベースに何があり、何がないか、それだけである'],
    ], 'data', T(
      '比對結果反映的是採樣與上傳，不是病毒的行蹤。方向更不能判斷：哈薩克傳新疆、新疆傳哈薩克，或兩邊都從同一群沒被採樣的駱駝而來，這個數字都一樣。\n\n還有一件事讓單一數字更不可靠：那條哈薩克序列本身是重組病毒，基因體前後兩段的來歷不同。一個全基因體相似度，等於把兩個不同的答案平均掉。',
      'A match reflects who sampled and who deposited, not where a virus has been. Direction is even further out of reach: Kazakhstan to Xinjiang, Xinjiang to Kazakhstan, or both out of the same unsampled camels — the figure is the same in every case.\n\nOne more thing makes a single number untrustworthy here: the Kazakh sequence is itself a recombinant, the two halves of its genome having different ancestries. A whole-genome similarity averages two different answers.',
      '照合の結果が映すのは、誰が採取し誰が登録したかであって、ウイルスがどこにいたかではありません。向きとなればなおさらです。カザフスタンから新疆へ、新疆からカザフスタンへ、あるいは両方が同じ未採取のラクダ由来——どの場合でも、この数字は変わりません。\n\nもう一つ。このカザフスタンの配列自体が組換え体で、ゲノムの前半と後半で由来が違います。全ゲノムの類似度は、異なる二つの答えを平均してしまいます。'), 'n.call'),

    'n.call': scene(T(
      '十一點四十分，電話響了。是一位記者，語氣客氣，趕著發稿：「醫師，一句話就好——這個病毒是不是從哈薩克來的？」\n\n背景有倒數的聲音。你看著螢幕上那個 99.87%，知道最好懂的答案，也是最站不住的那一個。',
      `Eleven forty. The telephone rings. A journalist, polite, on deadline: "Doctor, one sentence will do — did this virus come from Kazakhstan?"\n\nThere is a countdown somewhere in the background. You look at the 99.87% on the screen and know that the easiest answer to understand is also the one that cannot be defended.`,
      '十一時四十分、電話が鳴ります。丁寧な口調の記者が、締め切りに追われています。「先生、一言で結構です。このウイルスはカザフスタンから来たのですか」\n\n背後でカウントダウンの声がします。画面の99.87％を見ながら、いちばん分かりやすい答えが、いちばん支えきれない答えでもあることに気づきます。'),
    [
      pick('explain', 'n.ask', T('「99.87% 是差 39 個鹼基，換算大約三年。意思是最近的親戚還沒被採到，不是它從那裡來。」', '"99.87% means 39 differences, which works out at about three years. It means the nearest relative has not been sampled, not that it came from there."', '「99.87％は39塩基の差で、換算すると約三年です。いちばん近い親戚がまだ採取されていない、という意味であって、そこから来たという意味ではありません」'), { add: { trust: 12, rigour: 2 }, points: 10 }),
      pick('blame', 'n.ask', T('「可以這樣說，序列指向哈薩克。」', '"You could put it that way. The sequence points to Kazakhstan."', '「そう言っていただいて結構です。配列はカザフスタンを指しています」'), { add: { trust: -18 }, set: { blamed: 1 } }),
      pick('nocomment', 'n.ask', T('「這部分不方便說明，請參考世衛的報告。」', '"I can\'t comment on that. Please refer to the WHO report."', '「その点はお答えしかねます。WHOの報告をご参照ください」'), { add: { trust: -8 } }),
    ], { mood: 'crisis' }),

    'n.ask': scene(T(
      '掛上電話，你開始寫明天要送出去的東西。透過《國際衛生條例》窗口，我方可以提出想要的資料。清單上只能寫最重要的一項——寫十項等於沒有重點。\n\n目前公開的只有第三例的完整基因體，另外兩例是部分序列，而且都還沒公開。',
      `You put the telephone down and start on what goes out tomorrow. Through the International Health Regulations channel you can ask for what you need. Only the most important item belongs at the top of the list; ten items is the same as none.\n\nOf the three cases, only the third has a complete public genome. The other two are partial sequences, and none of them has been released.`,
      '電話を置き、明日送るものを書き始めます。国際保健規則の窓口を通じて、必要な資料を求めることができます。リストの先頭に置けるのは、いちばん重要な一項目だけ。十項目書けば、何も書いていないのと同じです。\n\n三例のうち、完全なゲノムが公開されているのは第三例だけ。残る二例は部分配列で、いずれも未公開です。'),
    [
      pick('seq', 'd.snp', T('請求公開三例之間的序列差異（重疊區段的 SNP 數）', 'Ask for the pairwise differences between the three cases, over the overlapping regions', '三例のあいだの配列差（重なる領域のSNP数）の公開を求める'), { add: { rigour: 2 }, points: 10 }),
      pick('detail', 'd.snp', T('請求三位病人的完整臨床與暴露史', 'Ask for the full clinical and exposure history of the three patients', '三人の詳しい臨床経過と曝露歴を求める'), { add: { rigour: 1 } }),
      pick('camel', 'd.snp', T('請求當地駱駝與動物篩檢的結果', 'Ask for the results of the local camel and animal screening', '現地のラクダなど動物の検査結果を求める'), { add: { rigour: 1 } }),
    ], { mood: 'tension' }),

    'd.snp': deduce('single', T(
      '假設對方真的公布了：三例彼此之間只差 0 到 1 個鹼基。這比較像哪一種情況？',
      'Suppose the figures come out and the three cases differ from each other by 0 to 1 nucleotides. Which picture does that fit?',
      '仮に数字が公開され、三例のあいだの差が0〜1塩基だったとします。どちらの姿に近いですか。'), [
      ['chain', '一條本地傳播鏈：共同暴露，或是院內、家庭之間傳開', 'One local chain: a shared exposure, or spread within a hospital or a household', '単一の伝播鎖。共通の曝露か、院内・家庭内での広がり'],
      ['separate', '各自獨立：分別從沒被採樣的動物宿主傳給人', 'Separate introductions: each from an unsampled animal host', 'それぞれ独立。未採取の動物宿主から別々にヒトへ'],
      ['nothing', '什麼都判斷不出來', 'It tells you nothing at all', '何も判断できない'],
    ], 'chain', T(
      '病毒在一條傳播鏈裡走幾個星期，通常只來得及累積 0 到 1 個差異。反過來，如果三例之間差到 5 個以上，那更像是從一個沒被採樣到的本地動物宿主，分別傳了好幾次。\n\n這兩種情況要做的事完全不同：一種往病房、家戶、同一個班去查；另一種要去找那群動物。所以那幾個數字值得一直要。',
      'Weeks inside one chain of transmission leave room for nought to one difference, no more. If instead the three differed by five or more, that looks like several separate introductions from a local animal host nobody has sampled.\n\nThe two call for entirely different work: one sends you to the ward, the household and the shift roster; the other sends you to the animals. That is why those few numbers are worth asking for, again and again.',
      '一本の伝播鎖の中で数週間なら、たまる差は0〜1個がせいぜいです。逆に三例の差が5個以上なら、誰も採取していない地元の動物宿主から、何度も別々にヒトへ渡った姿に近くなります。\n\nこの二つは、やるべき仕事がまるで違います。一方は病棟と世帯と勤務表へ、もう一方は動物のもとへ。だからこそ、その数個の数字を何度でも求める価値があります。'), 'n.home'),

    'n.home': scene(T(
      '十二點過了。窗外有煙火，辦公室裡只剩你和一個在等便當的同事。他說今年最後一件公文是這個，明年第一件也會是這個。\n\n現在換一個方向想：如果同樣的病人走進台灣的急診，我們接得住嗎？\n\n疾管署 12 月 22 日已經通函全國：問 TOCC、不明原因肺炎納入監測、急診與門診加強檢傷、疑似個案立即隔離不必等檢驗結果，新疆旅遊疫情建議列第一級注意。',
      `Past midnight. Fireworks outside; inside, only you and a colleague waiting for a lunch box that is now technically breakfast. He says this was the last official document of the year and will also be the first of the next.\n\nNow turn it round. If the same patient walked into an emergency department here, would we catch them?\n\nTaiwan CDC circulated guidance to the medical community on 22 December: ask TOCC, keep pneumonia of unknown cause in the surveillance net, strengthen triage at emergency and outpatient entrances, isolate a suspected case at once without waiting for laboratory results, and Xinjiang is at travel notice level one, Watch.`,
      '十二時を過ぎました。窓の外では花火、室内にはあなたと、弁当を待っている同僚だけ。今年最後の文書がこれで、来年最初の文書もこれだろう、と彼は言います。\n\n向きを変えて考えます。同じ患者が台湾の救急に歩いて入ってきたら、こちらは受け止められるでしょうか。\n\n台湾CDCは12月22日に医療機関へ通知を出しています。TOCCを尋ねること、原因不明の肺炎を監視に含めること、救急と外来の入口でのトリアージを強めること、疑い例は検査結果を待たずに直ちに隔離すること。新疆への渡航情報はレベル1「注意」です。'),
    [
      pick('triage', 'd.def', T('照通函做足：入口檢傷、疑似即隔離、不等報告', 'Do what the circular says: triage at the door, isolate on suspicion, don\'t wait for the laboratory', '通知のとおりに徹底する。入口でのトリアージ、疑いの時点で隔離、検査結果は待たない'), { add: { ready: 2 }, points: 10 }),
      pick('waitlab', 'd.def', T('先等檢驗結果再隔離，免得床位與人力被佔住', 'Wait for the result before isolating, so beds and staff are not tied up', '検査結果を待ってから隔離する。病床と人手を空けておくため'), { add: { ready: -1 } }),
      pick('wards', 'd.def', T('只加強病房探視管制，急診維持原樣', 'Tighten visiting in the wards only and leave the emergency department as it is', '病棟の面会制限だけを強め、救急はそのままにする'), { add: { ready: 0 } }),
    ], { mood: 'calm', show: ['x.tw'] }),

    'd.def': deduce('single', T(
      '烏魯木齊這三例都沒有駱駝接觸史。如果把「有駱駝接觸史」當成通報的必要條件，會發生什麼事？',
      'None of the three cases in Urumqi reported contact with camels. What happens if contact with camels is made a requirement for reporting a case?',
      'ウルムチの三例は、いずれもラクダとの接触歴がありません。「ラクダとの接触歴」を届出の必須条件にすると、どうなりますか。'), [
      ['miss', '像這次這樣的病例會整批被漏掉', 'Cases exactly like these would be missed', '今回のような患者が、まとめて漏れる'],
      ['sharp', '通報會更準確，省下檢驗量能', 'Reporting becomes more precise and saves laboratory capacity', '届出が正確になり、検査の余力を節約できる'],
      ['same', '沒有差別，反正都會通報', 'No difference; they would be reported anyway', '違いはない。どのみち届け出られる'],
    ], 'miss', T(
      '台灣通報定義的流行病學條件是「接觸過病例」或「去過流行地區」，沒有把駱駝寫成必要條件；而不明原因肺炎監測是另一層網，每年約 500 件檢驗。兩層網加起來，才接得住一個沒有動物接觸史、也沒有出國的病人。\n\n定義寫得太窄，漏掉的不會通知你它漏掉了。',
      'Taiwan\'s reporting definition asks for contact with a case or travel to an area with activity; camels are not a requirement. Pneumonia of unknown cause is a second net, running at about 500 tests a year. It takes both nets to catch a patient with no animal contact and no travel.\n\nA definition drawn too narrowly does not send word of what it missed.',
      '台湾の届出定義の疫学的条件は「患者との接触」か「流行地域への渡航」で、ラクダは必須条件ではありません。原因不明の肺炎の監視は第二の網で、年に約500件の検査が走っています。二枚の網があって初めて、動物との接触も渡航もない患者を受け止められます。\n\n狭く書かれた定義は、何を取りこぼしたかを知らせてはくれません。'), 'n.brief'),

    'n.brief': scene(T(
      '1 月 2 日早上，記者會。你有三分鐘。\n\n後排有人已經在問：「台灣會不會有病例？」「是不是人傳人？」世衛的報告說，目前沒有觀察到持續的人傳人，但也不能排除還有沒被發現的傳播；第一例的一位同住家屬血清有中和抗體，沒有症狀，還要再採第二管血才能判讀。\n\n講太滿會被打臉，講太少會被別人填滿。',
      `The morning of 2 January: a press conference. You have three minutes.\n\nSomebody at the back is already asking whether Taiwan will see a case, and whether this is spreading between people. WHO says no sustained person-to-person transmission has been observed so far, and that further cases or undetected transmission cannot be excluded. An adult living with the first case has neutralising antibodies in one serum sample, no symptoms, and needs a second sample before anybody can read it.\n\nSay too much and it will come back at you. Say too little and somebody else fills the space.`,
      '1月2日の朝、記者会見。持ち時間は三分です。\n\n後ろの席からはもう声が飛びます。台湾でも患者が出るのか。ヒトからヒトへうつっているのか。WHOは、持続的なヒト－ヒト感染は現時点で観察されていないとしつつ、さらなる患者や未探知の伝播は否定できないとしています。第一例と同居する成人の血清一検体に中和抗体が見つかりましたが、無症状で、判断には二本目の採血が必要です。\n\n言い過ぎれば後で覆され、言わなすぎれば、空いたところを誰かが埋めます。'),
    [
      pick('honest', 'n.week', T('「最相似不等於來源。我們在等的是三例之間差幾個鹼基，那才分得出是一條鏈還是很多次。」', '"Closest match is not the same as source. What we are waiting for is how many differences lie between the three cases: that is what separates one chain from many introductions."', '「最も似ていることと、感染源であることは別です。待っているのは三例のあいだの差の数です。それが、一本の鎖か、何度もの流入かを分けます」'), { add: { trust: 12, rigour: 1 }, points: 10 }),
      pick('reassure', 'n.week', T('「與台灣無關，民眾不用擔心。」', '"This has nothing to do with Taiwan. There is no need for concern."', '「台湾とは無関係です。ご心配には及びません」'), { add: { trust: -12 } }),
      pick('alarm', 'n.week', T('「已經人傳人了，請大家提高警覺。」', '"It is already spreading between people. Everybody should be on guard."', '「すでにヒトからヒトへうつっています。警戒してください」'), { add: { trust: -15 } }),
    ], { mood: 'crisis', show: ['x.compare'] }),

    'n.week': scene(T(
      '一週過去。該問的都問了，該準備的也準備了，剩下的事不在你手上。\n\n這一行最難的部分不是分析，是在資料還沒到之前，忍住不把一個好聽的故事講出去。',
      `A week passes. The questions have been asked, the preparations made, and the rest is not in your hands.\n\nThe hardest part of this work is not the analysis. It is holding back a good story until the data arrive.`,
      '一週間が過ぎました。問うべきことは問い、備えるべきことは備えました。あとは、あなたの手を離れています。\n\nこの仕事のいちばん難しいところは分析ではありません。データが届くまで、よくできた物語を口に出さずにいることです。'),
    [
      pick('a', 'e.question', ON, { requires: [gte('rigour', 4), gte('trust', 60), lt('blamed', 1)] }),
      pick('b', 'e.ready', ON, { requires: [gte('ready', 2), lt('rigour', 4), lt('blamed', 1), gte('trust', 45)] }),
      pick('c', 'e.blamed', ON, { requires: [gte('blamed', 1)] }),
      pick('d', 'e.thin', ON, { requires: [lt('ready', 1), lt('blamed', 1)] }),
      pick('e', 'e.silent', ON, { requires: [lt('trust', 45), lt('blamed', 1)] }),
      pick('f', 'e.question', ON, { requires: [gte('rigour', 4), gte('trust', 45), lt('blamed', 1)] }),
      pick('g', 'e.ready', ON),
    ], { mood: 'elegy', show: ['x.ask'] }),

    /* ---------- Endings ---------- */
    'e.question': ending('e.question', 'triumphant', T('我們不知道，但我們知道要問什麼', 'We Do Not Know, But We Know What to Ask', '分からない。ただ、何を問うべきかは分かる'), T(
      '三例之間的差異後來公布了。不論數字是多少，你們那天的說法都還站得住，因為你們沒有說任何超過證據的話。\n\n有位資深記者寫信來，說那句「最相似不等於來源」他改寫了三次才寫順，但他寫進去了。\n\n這一行沒有勝利，只有「下次他們還願意打電話來問」。',
      `The differences between the three cases were published in the end. Whatever the numbers turned out to be, what you said that day still stands, because none of it ran ahead of the evidence.\n\nA senior journalist writes to say that the line "closest match is not the same as source" took three attempts to phrase — and that he printed it.\n\nThere is no victory in this work. There is only the next call, which they still make to you.`,
      'やがて三例のあいだの差が公表されました。その数字がいくつであれ、あの日あなたたちが述べたことは今も崩れていません。証拠より先を行く言葉を、一つも使わなかったからです。\n\nベテラン記者から便りが届きます。「最も似ていることと感染源は別」という一文は、三度書き直してやっと収まった、それでも記事に入れた、と。\n\nこの仕事に勝利はありません。あるのは、次もまた電話をかけてきてくれること、それだけです。'), [fx('trust', 6), fx('clusterDetectionDays', -2)]),

    'e.ready': ending('e.ready', 'bittersweet', T('沒有發生的那件事', 'The Thing That Did Not Happen', '起きなかったこと'), T(
      '台灣沒有出現病例。急診的檢傷多問了一句話，多問了好幾個月，沒有攔到任何人。\n\n年度檢討時，這一項被歸在「成效不易量化」。\n\n你把那張通函收進資料夾。資料夾裡已經有 2003、2015、2020 年的版本，每一份都是在別人付出代價之後才寫出來的。',
      `No case appeared in Taiwan. Triage at the emergency department asked one extra question for months and never stopped anyone.\n\nIn the annual review this goes under "benefits difficult to quantify".\n\nYou file the circular away. The folder already holds the versions from 2003, 2015 and 2020, each of them written after somebody else had paid for it.`,
      '台湾では患者は出ませんでした。救急のトリアージは何か月も質問を一つ増やし、結局、誰も引っかかりませんでした。\n\n年度の振り返りでは、この項目は「効果の定量化が困難」に分類されます。\n\nあなたは通知をファイルにしまいます。そこにはすでに2003年、2015年、2020年の版があります。どれも、誰かが代償を払ったあとに書かれたものです。'), [fx('clusterDetectionDays', -1)]),

    'e.blamed': ending('e.blamed', 'pyrrhic', T('一句話的代價', 'The Price of One Sentence', '一言の代償'), T(
      '「序列指向哈薩克」那句話上了十幾家媒體，其中一家配了一張駱駝的照片。\n\n兩週後，另一個團隊把可比對的區段重新算過，結論是那個相似度只反映資料庫的空白。你們的更正稿發出去了，轉發數是原文的二十分之一。\n\n真正的感染源，到現在還是不明。而下一次有人要公開序列的時候，會多想一下台灣這邊會怎麼用。',
      `"The sequence points to Kazakhstan" was carried by a dozen outlets, one of them with a photograph of a camel.\n\nTwo weeks later another team recalculated the comparable regions and concluded that the similarity reflected the gaps in the database. Your correction went out and was shared a twentieth as often as the original.\n\nThe real source is still unknown. And the next laboratory deciding whether to release a sequence will think a little longer about what Taiwan would do with it.`,
      '「配列はカザフスタンを指す」という一言は十数社に載り、うち一社はラクダの写真を添えました。\n\n二週間後、別のチームが比較可能な領域を計算し直し、その類似度はデータベースの空白を映したものだという結論を出します。訂正の発表は出しましたが、拡散は元の記事の二十分の一でした。\n\n本当の感染源は、今も不明のままです。そして次に配列を公開するか迷う研究室は、台湾がそれをどう使うかを、少し長く考えるでしょう。'), [fx('trust', -8)]),

    'e.silent': ending('e.silent', 'grim', T('空白會被填滿', 'A Blank Space Gets Filled', '空白は埋められる'), T(
      '你什麼都沒有多說。三天之內，網路上出現了三個版本的解釋，其中兩個把 99.87% 講成「幾乎是同一株病毒」，一個說這是刻意隱瞞。\n\n1922 接到的問題從「有沒有風險」變成「你們是不是知道什麼不講」。\n\n沉默不是中立。沉默只是把麥克風讓給別人。',
      `You said nothing beyond the minimum. Within three days three explanations were circulating online; two of them rendered 99.87% as "practically the same virus" and one said the truth was being withheld.\n\nThe questions on the hotline changed from "are we at risk" to "what do you know that you are not saying".\n\nSilence is not neutrality. Silence only hands the microphone to somebody else.`,
      '必要最低限しか語りませんでした。三日のうちにネット上には三通りの説明が流れ、うち二つは99.87％を「ほぼ同じウイルス」と訳し、一つは隠蔽だと述べました。\n\n相談電話の質問は、「危険はあるのか」から「何か知っていて言わないのではないか」に変わりました。\n\n沈黙は中立ではありません。沈黙は、マイクを他人に渡すだけです。'), [fx('trust', -6)]),

    'e.thin': ending('e.thin', 'grim', T('定義裡的那一行', 'That One Line in the Definition', '定義の、あの一行'), T(
      '一個多月後，某家醫院回頭清查十二月的不明原因肺炎，發現兩例當時沒有通報——兩位病人都沒有出國，也沒有接觸過任何動物，所以在門口那一關被判定「不符合條件」。\n\n檢驗結果出來是陰性。這次不是。\n\n但那兩份沒有被填的通報單，已經在檔案裡躺了三十八天。下一次，它們可能就不是陰性。',
      `Five weeks later a hospital goes back through its December pneumonias of unknown cause and finds two that were never reported. Neither patient had travelled; neither had touched an animal; at the door both were judged not to meet the criteria.\n\nThe tests come back negative. This time.\n\nBut those two unfilled forms had been sitting in a file for thirty-eight days. Next time they may not be negative.`,
      '五週間後、ある病院が十二月の原因不明の肺炎を洗い直し、届け出られていなかった二例を見つけます。二人とも渡航歴がなく、動物に触れてもいません。入口の段階で「条件に合わない」と判断されていました。\n\n検査の結果は陰性でした。今回は。\n\nしかし、その二枚の書かれなかった届出票は、三十八日間ファイルの中に眠っていました。次も陰性とはかぎりません。'), [fx('clusterDetectionDays', 3), fx('trust', -3)]),
  },

  exhibits: {
    'x.don': doc(T('世衛更新摘要（2026-DON639，12 月 31 日）', 'WHO update, in brief (2026-DON639, 31 December)', 'WHO更新の要点（2026-DON639、12月31日）'), T(
      '中國於 12 月 18 日通報，新疆烏魯木齊出現三例實驗室確診的中東呼吸症候群，其中一例死亡。\n\n三人在發病前 14 天內都沒有出國，也沒有離開烏魯木齊；沒有接觸過已知病例，也沒有接觸駱駝或駱駝製品。三例之間找不到直接的流行病學關聯，感染源不明。\n\n定序：一條完整基因體與兩條部分序列，屬 B 分支第 5 系，與 2025 年 12 月哈薩克單峰與雙峰駱駝的序列相似度 99.87%，同時也與近期沙烏地阿拉伯的駱駝序列聚在一起。\n\n接觸者：共匡列 367 人，其中密切接觸者 124 人（含醫療人員 81 人）。至 12 月 22 日，331 人完成 14 天觀察，沒有續發病例。第一例的一位同住成人家屬，一管血清驗出中和抗體，無症狀，需要間隔至少 14 天的第二管血才能判讀。\n\n回溯：回顧 106 位肺炎病人，沒有發現疑似病例；強化監測的 1,851 位肺炎病人中，120 位重症檢驗陰性，檢驗尚未完成。駱駝篩檢檢體仍在檢驗中。\n\n世衛評估：屬地方性事件，地理位置不尋常，但特徵與過去的群聚相似；不能排除還有其他病例或未被發現的傳播；目前沒有觀察到持續的人傳人。不建議對中國採取旅行或貿易限制。',
      'China notified WHO on 18 December of three laboratory-confirmed cases of Middle East respiratory syndrome in Urumqi, Xinjiang, including one death.\n\nNone of the three had travelled abroad or outside Urumqi in the 14 days before onset; none had contact with a known case, and none reported contact with camels or camel products. No direct epidemiological link between the cases has been found and the source of infection is unknown.\n\nSequencing: one complete genome and two partial sequences, clade B lineage 5, with 99.87% similarity to sequences from dromedary and Bactrian camels in Kazakhstan in December 2025, and clustering also with recent camel sequences from Saudi Arabia.\n\nContacts: 367 identified, of whom 124 were close contacts, including 81 health workers. By 22 December, 331 had completed 14 days of observation with no secondary cases. An adult household relative of the first case had neutralising antibodies in one serum sample, without symptoms; a second sample at least 14 days later is needed.\n\nLooking back: a review of 106 pneumonia patients found no suspected cases; of 1,851 pneumonia patients under enhanced surveillance, 120 with severe disease tested negative, with testing incomplete. Camel screening samples are still being tested.\n\nWHO assessment: a local event, unusual in its geography but similar in its features to past clusters; further cases or undetected transmission cannot be excluded; no sustained person-to-person transmission has been observed to date. WHO advises against travel or trade restrictions on China.',
      '中国は12月18日、新疆ウルムチで中東呼吸器症候群の検査確定例が三例、うち一例が死亡したとWHOに通報しました。\n\n三人とも発症前14日間に国外にも、ウルムチの外にも出ておらず、既知の患者との接触も、ラクダやラクダ製品との接触もありません。三例のあいだに直接の疫学的関連は見つかっておらず、感染源は不明です。\n\nシーケンス：完全なゲノム1本と部分配列2本。クレードB、系統5で、2025年12月のカザフスタンのヒトコブラクダ・フタコブラクダ由来配列と99.87％の類似度を示し、近年のサウジアラビアのラクダ由来配列とも同じまとまりに入ります。\n\n接触者：367人を把握し、うち密接接触者は124人（医療従事者81人を含む）。12月22日時点で331人が14日間の観察を終え、二次感染例はありません。第一例と同居する成人家族の血清一検体に中和抗体が見つかりましたが無症状で、14日以上あけた二本目の採血が必要です。\n\n遡り調査：肺炎患者106人の見直しでは疑い例なし。強化監視下の肺炎患者1,851人のうち、重症120人は陰性で、検査は完了していません。ラクダの検査検体は現在も検査中です。\n\nWHOの評価：地域的な事象であり、地理的には異例だが、特徴は過去の集積と似る。さらなる患者や未探知の伝播は否定できない。現時点で持続的なヒト－ヒト感染は観察されていない。中国への渡航・貿易制限は推奨しない。')),

    'x.cases': table(T('三例（世衛更新）', 'The three cases (WHO update)', '三例（WHO更新）'),
      [T('項目', 'Item', '項目'), T('第一例', 'Case 1', '第一例'), T('第二例', 'Case 2', '第二例'), T('第三例', 'Case 3', '第三例')], [
        [T('發病', 'Onset', '発症'), T('11 月 12 日', '12 November', '11月12日'), T('11 月 15 日', '15 November', '11月15日'), T('未載明', 'Not stated', '記載なし')],
        [T('住院', 'Admitted', '入院'), T('11 月 21 日', '21 November', '11月21日'), T('11 月 17 日', '17 November', '11月17日'), T('11 月 5 至 13 日，11 月 19 日再入院', '5–13 November, readmitted 19 November', '11月5〜13日、11月19日に再入院')],
        [T('先前住院', 'Earlier stay', '直前の入院'), T('—', '—', '—'), T('10 月 10 日至 11 月 14 日，與第一例同院', '10 October to 14 November, same hospital as Case 1', '10月10日〜11月14日、第一例と同じ病院'), T('11 月 5 至 13 日住院', 'In hospital 5–13 November', '11月5〜13日に入院')],
        [T('結果', 'Outcome', '転帰'), T('康復', 'Recovered', '回復'), T('好轉，仍住院', 'Improved, still in hospital', '改善、入院継続'), T('12 月 2 日死亡', 'Died 2 December', '12月2日死亡')],
        [T('駱駝接觸史', 'Camel contact', 'ラクダとの接触'), T('無', 'None', 'なし'), T('無', 'None', 'なし'), T('無', 'None', 'なし')],
        [T('序列', 'Sequence', '配列'), T('部分', 'Partial', '部分'), T('部分', 'Partial', '部分'), T('完整基因體', 'Complete genome', '完全ゲノム')],
      ], T('第三例另有慢性阻塞性肺病；第二例有多重慢性病。年齡與性別依世衛原文以區間表示。', 'Case 3 had chronic obstructive pulmonary disease and Case 2 multiple chronic conditions. Ages and sex are given in bands, as in the WHO text.', '第三例には慢性閉塞性肺疾患、第二例には複数の慢性疾患がありました。年齢と性別はWHOの記述どおり区分で示しています。')),

    'x.clock': table(T('分子時鐘：差異數怎麼換成年', 'The molecular clock: turning differences into years', '分子時計：差の数を年に直す'),
      [T('項目', 'Item', '項目'), T('數值', 'Value', '値')], [
        [T('比對區段', 'Region compared', '比較した領域'), T('30,118 個核苷酸', '30,118 nucleotides', '30,118塩基')],
        [T('相似度', 'Similarity', '類似度'), T('99.87%', '99.87%', '99.87％')],
        [T('差異數', 'Differences', '差の数'), T('約 39 個', 'About 39', '約39個')],
        [T('速率（當代 B 分支）', 'Rate (contemporary clade B)', '速度（現代のクレードB）'), T('每年每基因體約 13 至 13.7 個取代', 'About 13 to 13.7 substitutions per genome per year', '年あたりゲノム当たり約13〜13.7置換')],
        [T('分開多久', 'Time apart', '分かれてからの時間'), T('約 2.85 至 3.00 年', 'About 2.85 to 3.00 years', '約2.85〜3.00年')],
        [T('共同祖先', 'Common ancestor', '共通祖先'), T('約 2024 年底至 2025 年初', 'Around late 2024 to early 2025', '2024年末から2025年初めごろ')],
      ], T('速率是公開分析者以清理後的資料集擬合的結果；另有研究給出較快的估計。換算假設時鐘走得穩，且沒有局部重組把差異集中在某一段。', 'The rate comes from a public analysis fitted to a curated data set; other studies give faster estimates. The conversion assumes a steady clock and no recombination concentrating the differences in one stretch.', 'この速度は、整理されたデータセットに当てはめた公開分析によるものです。より速い推定を示す研究もあります。換算は、時計が一定であり、組換えによって差が一部に偏っていないことを前提としています。')),

    'x.db': table(T('公開資料庫裡有什麼', 'What the public database holds', '公開データベースの中身'),
      [T('項目', 'Item', '項目'), T('數量', 'Count', '件数')], [
        [T('可用的完整 MERS 基因體', 'Usable complete MERS genomes', '利用できる完全なMERSゲノム'), T('786 條（2012–2025）', '786 (2012–2025)', '786本（2012〜2025年）')],
        [T('來自沙烏地阿拉伯', 'From Saudi Arabia', 'サウジアラビア由来'), T('410 條', '410', '410本')],
        [T('來自阿拉伯聯合大公國', 'From the United Arab Emirates', 'アラブ首長国連邦由来'), T('181 條', '181', '181本')],
        [T('兩國合計佔比', 'The two together', '二か国の合計'), T('75.2%', '75.2%', '75.2％')],
        [T('中亞、南亞、東亞與伊朗的動物完整序列', 'Complete animal genomes from Central, South and East Asia and Iran', '中央・南・東アジアとイランの動物由来完全配列'), T('1 條', '1', '1本')],
        [T('清理時移除的專利序列', 'Patent entries removed in curation', '整理で除いた特許配列'), T('103 筆', '103', '103件')],
        [T('清理時移除的蝙蝠冠狀病毒（宿主欄空白）', 'Blank-host bat coronaviruses removed', '宿主欄が空白のコウモリコロナウイルスの除外'), T('4 筆', '4', '4件')],
      ], T('不先清掉專利序列與標錯的條目，時鐘的迴歸會整個跑掉。', 'Without removing the patent entries and the mislabelled ones first, the clock regression collapses.', '特許配列や誤登録を先に除かなければ、時計の回帰は崩れます。')),

    'x.compare': table(T('兩種情況，兩種做法', 'Two pictures, two kinds of work', '二つの姿、二つの仕事'),
      [T('三例之間的差異', 'Differences between the three cases', '三例のあいだの差'), T('比較像', 'Reads as', '近い姿'), T('要做的事', 'What it calls for', 'すべき仕事')], [
        [T('0 至 1 個', '0 to 1', '0〜1個'), T('一條本地傳播鏈', 'One local chain', '単一の伝播鎖'), T('共同暴露、院內與家庭：病房、班表、同住者', 'Shared exposure, hospital and household: wards, shift rosters, the people they live with', '共通曝露、院内と家庭。病棟、勤務表、同居者')],
        [T('5 個以上', '5 or more', '5個以上'), T('各自獨立從動物傳入', 'Separate introductions from an animal source', '動物由来の独立した流入'), T('找那群沒被採樣的動物，以及人與動物的交界', 'Find the unsampled animals and where people meet them', '未採取の動物群と、人と動物が接する場所を探す')],
        [T('2 至 4 個', '2 to 4', '2〜4個'), T('分不出來', 'Not separable', '区別できない'), T('再多拿幾條序列，兩邊都別停', 'Get more sequences; stop neither line of work', '配列をさらに集め、どちらの作業も止めない')],
      ]),

    'x.tw': doc(T('疾管署 12 月 22 日通函重點', 'Taiwan CDC circular of 22 December, in brief', '台湾CDC12月22日通知の要点'), T(
      '背景：中國新疆通報三例 MERS，一例死亡；死亡個案病毒屬 B5 系，與 2025 年 12 月哈薩克駱駝序列相似度 99.87%，感染源不明。\n\n通報：醫師看診時務必詢問 TOCC（旅遊史、職業別、接觸史、群聚史），發現疑似個案應即通報。新疆旅遊疫情建議等級列第一級「注意」。\n\n監測：不明原因肺炎監測納入 MERS 檢驗，每年約 500 件，系統建立以來累計約 7,000 件。\n\n感染管制：急診與門診入口加強檢傷、辨識有呼吸道症狀的病人；疑似個案應立即隔離，不必等待檢驗結果出爐；依風險採取標準防護加上接觸、飛沫或空氣傳染防護措施。\n\n邊境：來自新疆、沙烏地阿拉伯與卡達的旅客加強檢疫與風險評估；發燒者經發燒篩檢站處理；自新疆入境而有症狀者詢問 TOCC、發給 24 小時就醫提醒，並將名單交地方衛生局追蹤。',
      'Background: China has reported three MERS cases in Xinjiang, one fatal. The virus from the fatal case is lineage B5, 99.87% similar to a Kazakh camel sequence from December 2025; the source of infection is unclear.\n\nReporting: doctors must ask TOCC — travel, occupation, contact and cluster history — and report suspected cases. Travel to Xinjiang is at notice level one, Watch.\n\nSurveillance: pneumonia of unknown cause is tested for MERS, about 500 tests a year and roughly 7,000 since the system began.\n\nInfection control: strengthen triage at the entrances to emergency and outpatient departments and identify patients with respiratory symptoms; isolate a suspected case at once without waiting for the laboratory; use standard precautions plus contact, droplet or airborne precautions according to risk.\n\nBorders: stronger quarantine and risk assessment for travellers from Xinjiang, Saudi Arabia and Qatar; febrile travellers go through the fever screening station; symptomatic arrivals from Xinjiang are asked TOCC questions, given a 24-hour notice on seeking care, and passed to the local health bureau for follow-up.',
      '背景：中国が新疆でMERS三例、うち一例死亡と報告。死亡例のウイルスは系統B5で、2025年12月のカザフスタンのラクダ由来配列と99.87％の類似度。感染源は不明。\n\n届出：診察時にはTOCC（渡航歴、職業、接触歴、集団発生歴）を必ず尋ね、疑い例は直ちに届け出ること。新疆への渡航情報はレベル1「注意」。\n\n監視：原因不明の肺炎の監視でMERS検査を実施。年に約500件、制度開始以来の累計は約7,000件。\n\n感染対策：救急と外来の入口でトリアージを強化し、呼吸器症状のある患者を把握する。疑い例は検査結果を待たずに直ちに隔離する。リスクに応じて標準予防策に接触・飛沫・空気感染予防策を加える。\n\n水際：新疆、サウジアラビア、カタールからの旅客には検疫とリスク評価を強化。発熱者は発熱スクリーニングで対応。新疆から入国して症状のある人にはTOCCを尋ね、24時間以内の受診案内を渡し、名簿を地方衛生局に引き継いで追跡する。')),

    'x.ask': timeline(T('這一週的時間軸', 'The week, in order', 'この一週間の流れ'), [
      [T('11 月 12 日', '12 November', '11月12日'), T('第一例發病', 'Case 1 falls ill', '第一例が発症')],
      [T('12 月 2 日', '2 December', '12月2日'), T('第三例死亡', 'Case 3 dies', '第三例が死亡')],
      [T('12 月 12 日與 16 日', '12 and 16 December', '12月12日と16日'), T('第三例、第二例先後確診', 'Cases 3 and 2 are confirmed', '第三例、第二例が順に確定')],
      [T('12 月 18 日', '18 December', '12月18日'), T('中國通報世衛', 'China notifies WHO', '中国がWHOへ通報')],
      [T('12 月 22 日', '22 December', '12月22日'), T('疾管署通函全國醫療機構', 'Taiwan CDC circulates guidance to the medical community', '台湾CDCが医療機関へ通知')],
      [T('12 月 31 日', '31 December', '12月31日'), T('世衛更新（2026-DON639）', 'WHO update (2026-DON639)', 'WHOの更新（2026-DON639）')],
    ]),
  },

  debrief: {
    history: T(
      '2026 年 12 月 18 日，中國通報世界衛生組織，新疆烏魯木齊出現三例實驗室確診的中東呼吸症候群，其中一例於 12 月 2 日死亡。三人在發病前 14 天內都沒有出國或離開烏魯木齊，沒有接觸已知病例，也沒有接觸駱駝或駱駝製品；三例之間找不到直接關聯，感染源不明。其中兩例在發病前曾因其他原因住院，第二例與第一例待過同一家醫院。\n\n世衛 12 月 31 日的更新（2026-DON639）提到，病毒屬 B 分支第 5 系，與 2025 年 12 月哈薩克駱駝的序列相似度 99.87%。共匡列接觸者 367 人，其中密切接觸者 124 人（含 81 位醫療人員），至 12 月 22 日有 331 人完成觀察、沒有續發病例；第一例的一位同住成人家屬有一管血清驗出中和抗體但無症狀，仍待第二管血判讀。\n\n同一段時間，台灣疾管署於 12 月 22 日通函醫療機構：詢問 TOCC、不明原因肺炎監測納入 MERS 檢驗、急診與門診入口加強檢傷、疑似個案不必等檢驗結果即隔離，新疆旅遊疫情建議列第一級注意。\n\n那個 99.87%，經公開的親緣分析換算約為 30,118 個核苷酸中的 39 個差異；以當代 B 分支每年約 13 至 13.7 個取代推算，兩條序列約分開 2.85 至 3.00 年，共同祖先落在 2024 年底至 2025 年初。該分析同時指出：全球 786 條完整基因體中 75% 來自沙烏地與阿聯，中亞到東亞的整個區域只有一條動物完整序列，因此「最接近的公開序列」只反映採樣分布，不能用來判斷地理來源或傳播方向；而作為比較對象的哈薩克序列本身是重組病毒。作者呼籲公開三例之間的序列差異：差 0 至 1 個比較像單一本地傳播鏈，差 5 個以上則比較像多次各自從未被採樣的動物宿主傳人。截至本案寫成時，三例的序列尚未公開，感染源仍然不明。',
      'On 18 December 2026 China notified WHO of three laboratory-confirmed cases of Middle East respiratory syndrome in Urumqi, Xinjiang, one of whom died on 2 December. None of the three had travelled abroad or outside Urumqi in the 14 days before onset, none had contact with a known case, and none reported contact with camels or camel products; no direct link between them was found and the source is unknown. Two of them had been in hospital for other reasons before onset, and the second had stayed in the same hospital as the first.\n\nWHO\'s update of 31 December (2026-DON639) records the virus as clade B lineage 5, 99.87% similar to sequences from camels in Kazakhstan in December 2025. Of 367 contacts identified, 124 were close contacts including 81 health workers; by 22 December 331 had completed observation with no secondary cases. An adult household relative of the first case had neutralising antibodies in one serum sample but no symptoms, pending a second sample.\n\nIn the same weeks, on 22 December, Taiwan CDC circulated guidance to the medical community: ask TOCC, test pneumonia of unknown cause for MERS, strengthen triage at the entrances of emergency and outpatient departments, isolate suspected cases without waiting for laboratory results, and put travel to Xinjiang at notice level one, Watch.\n\nA public phylogenetic reading converts the 99.87% into about 39 differences across 30,118 nucleotides; at roughly 13 to 13.7 substitutions per genome per year for the contemporary clade B, that is 2.85 to 3.00 years of divergence, placing the common ancestor around the turn of 2024 into 2025. The same analysis notes that 75% of the 786 complete public genomes come from Saudi Arabia and the United Arab Emirates, and that the whole region from Central to East Asia holds a single complete animal genome, so the closest published sequence reflects sampling and cannot establish geographic origin or direction; the Kazakh comparison sequence is itself a recombinant. The author asked for the pairwise differences between the three cases to be published: 0 to 1 would fit a single local chain, 5 or more separate introductions from an unsampled animal host. When this case file was written the three sequences had not been released and the source remained unknown.',
      '2026年12月18日、中国はWHOに対し、新疆ウルムチで中東呼吸器症候群の検査確定例が三例あり、うち一例が12月2日に死亡したと通報しました。三人とも発症前14日間に国外にもウルムチの外にも出ておらず、既知の患者との接触も、ラクダやラクダ製品との接触もありません。三例のあいだに直接の関連は見つからず、感染源は不明です。うち二例は発症前に別の理由で入院しており、第二例は第一例と同じ病院に滞在していました。\n\n12月31日のWHO更新（2026-DON639）によれば、ウイルスはクレードB系統5で、2025年12月のカザフスタンのラクダ由来配列と99.87％の類似度。接触者367人のうち密接接触者は124人（医療従事者81人を含む）で、12月22日までに331人が観察を終え、二次感染例はありません。第一例と同居する成人家族の血清一検体に中和抗体が見つかりましたが無症状で、二本目の採血を待っています。\n\n同じ時期の12月22日、台湾CDCは医療機関へ通知を出しました。TOCCを尋ねること、原因不明の肺炎でMERS検査を行うこと、救急と外来の入口でトリアージを強めること、疑い例は検査結果を待たずに隔離すること、新疆への渡航情報をレベル1「注意」とすること。\n\n公開された系統解析は、この99.87％を30,118塩基中およそ39個の差に換算します。現代のクレードBの年あたり約13〜13.7置換で見れば2.85〜3.00年の隔たりで、共通祖先は2024年末から2025年初めごろになります。同じ解析は、公開された完全ゲノム786本の75％がサウジアラビアとアラブ首長国連邦のものであり、中央アジアから東アジアまでの地域全体で動物由来の完全配列は一本しかないことを指摘します。つまり「最も似た既発表配列」は採取の分布を映すだけで、地理的な出どころも伝播の向きも決められません。比較対象のカザフスタンの配列自体も組換え体です。著者は三例間の配列差の公開を求めました。0〜1個なら単一の国内伝播鎖に、5個以上なら未採取の動物宿主からの複数回の流入に近い、と。この事例集を書いた時点で三例の配列は公開されておらず、感染源も不明のままです。'),
    lessons: [
      T('相似度先換成差異數，差異數再換成年。跳過這兩步，百分比就只是一個形容詞。', 'Turn a similarity into a count, and a count into years. Skip those two steps and a percentage is just an adjective.', '類似度はまず差の数に、差の数は年に直す。この二段を飛ばせば、百分率はただの形容詞です。'),
      T('「最相似的公開序列」反映的是誰有在定序、誰願意公開，不是病毒從哪裡來、往哪裡去。', 'The closest published sequence tells you who sequences and who shares, not where a virus came from or where it went.', '「最も似た既発表配列」が示すのは、誰が配列を読み、誰が公開したかであって、ウイルスの出どころでも向かう先でもありません。'),
      T('病例之間差 0 至 1 個與差 5 個以上，指向完全不同的應變：一邊查病房與家戶，一邊查動物。所以要一直要那幾個數字。', 'Nought to one difference and five or more point to entirely different work — wards and households, or animals. Keep asking for those few numbers.', '0〜1個の差と5個以上の差では、やるべき仕事がまるで違います。病棟と世帯か、動物か。だからその数個の数字を求め続けます。'),
      T('三例都沒有駱駝接觸史。通報定義若把動物接觸寫成必要條件，漏掉的病人不會自己舉手。', 'None of the three had camel contact. If a reporting definition makes animal contact a requirement, the patients it misses do not raise their hands.', '三例ともラクダとの接触はありません。届出の定義が動物との接触を必須にすれば、取りこぼした患者は自分から手を挙げてはくれません。'),
      T('兩例在發病前就因其他原因住院。醫院既是最早看見的地方，也是最容易把它放大的地方。', 'Two of them were already in hospital for other reasons before they fell ill. A hospital is both the first place to see this and the easiest place to multiply it.', '二例は発症前に別の理由で入院していました。病院は最初に気づく場所であると同時に、最も増幅しやすい場所でもあります。'),
    ],
    sources: [
      'WHO. Middle East respiratory syndrome (MERS) — China. Disease Outbreak News, 2026-DON639 (31 December 2026)',
      'Kosakovsky Pond SL. What 99.87% identity (~39 SNPs) means for the Urumqi MERS cluster — technical and plain-English posts (31 December 2026)',
      '衛生福利部疾病管制署：因應中國新疆 MERS 群聚，通函醫療機構強化感染管制與通報（2026 年 12 月 22 日，中央社報導）',
      '衛生福利部疾病管制署：《傳染病防治工作手冊》中東呼吸症候群冠狀病毒感染症（通報定義、感染管制附件）',
      'Chen X, et al. The phylogeography of MERS-CoV in hospital outbreak-associated cases compared to sporadic cases in Saudi Arabia. Viruses 2020;12(5):540',
    ],
    dramatized: T(
      '玩家角色、辦公室、電話、記者、群組訊息、便當、記者會的問答，以及每一個結局，都是創作。台灣在這段期間沒有相關病例；結局中「某家醫院回頭清查發現兩例沒有通報」是虛構的警示情節，不是真實事件。\n\n烏魯木齊的三位病人是真實的一般民眾：本案只引用世衛報告已公開的事實，不描寫他們的言行，也不加上世衛沒有寫的細節。真實機構一律中性呈現，所有判斷失準的角色都是虛構的。\n\n分子時鐘的速率與共同祖先時間，取自公開的親緣分析，屬於估計值；引用時請開原文確認。',
      'The player, the office, the telephone call, the journalist, the group chat, the lunch box, the questions at the press conference and every ending are invented. Taiwan had no related case in this period, and the hospital that finds two unreported pneumonias in one ending is a cautionary fiction, not an event.\n\nThe three patients in Urumqi are real private people. This case file uses only facts already published in the WHO report, portrays nothing they said or did, and adds no detail WHO did not write. Real institutions are shown neutrally, and every character who gets something wrong is invented.\n\nThe clock rate and the date of the common ancestor come from a public phylogenetic analysis and are estimates; open the original before quoting them.',
      'プレイヤー、オフィス、電話、記者、グループチャット、弁当、記者会見のやり取り、そしてすべての結末は創作です。この時期、台湾に関連する患者は出ていません。ある結末に出てくる「病院が未届けの肺炎二例を見つける」場面も、戒めのための創作であり、実際の出来事ではありません。\n\nウルムチの三人の患者は実在の一般の方です。本作はWHO報告で公開された事実のみを用い、その言動を描かず、WHOが書いていない細部も加えません。実在の機関は中立に描き、判断を誤る人物はすべて架空です。\n\n分子時計の速度と共通祖先の時期は、公開された系統解析による推定値です。引用の際は原文をご確認ください。'),
  },
};
