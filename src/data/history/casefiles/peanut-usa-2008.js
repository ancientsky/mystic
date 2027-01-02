// United States, November 2008 to September 2015, and a coda in Taichung in 2026: Salmonella Typhimurium in peanut butter.
// The story is about the second test: the one you run to be sure, and the one you run to be rid of the first.
// Companies, brands, facilities, the accused and every private person stay unnamed. Facts: src/data/history/factcheck.js.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, doc, table, map, links, timeline } from '../dsl.js';

const at = (lat, lon, place) => ({ lat, lon, place });
const LAB = at(44.95, -93.1, T('美國明尼蘇達州，聖保羅', 'Saint Paul, Minnesota', '米国ミネソタ州セントポール'));
const HOME = at(46.36, -94.2, T('明尼蘇達州北部', 'Northern Minnesota', 'ミネソタ州北部'));
const DEPOT = at(46.88, -96.79, T('北達科他州的經銷倉庫', 'A distribution depot in North Dakota', 'ノースダコタ州の配送拠点'));
const ATLANTA = at(33.8, -84.33, T('美國亞特蘭大', 'Atlanta, United States', '米国アトランタ'));
const CONNECTICUT = at(41.76, -72.67, T('美國康乃狄克州', 'Connecticut, United States', '米国コネティカット州'));
const GEORGIA = at(31.4, -84.9, T('喬治亞州西南部', 'South-western Georgia', 'ジョージア州南西部'));
const CAPITOL = at(38.89, -77.01, T('華盛頓，2009 年 2 月', 'Washington, February 2009', 'ワシントン、2009年2月'));
const COURT = at(31.58, -84.16, T('喬治亞州，2014 至 2015 年', 'Georgia, 2014 to 2015', 'ジョージア州、2014〜2015年'));
const TAICHUNG = at(24.15, 120.67, T('台中，2026 年', 'Taichung, 2026', '台中、2026年'));
const DOOR = T('把潤餅捲起來', 'Roll up the wrap', '潤餅を巻く');

export default {
  id: 'cf.peanut-usa-2008', kind: 'historical', structure: 'clock',
  era: { year: 2008, place: T('美國', 'United States', '米国'), lat: 44.95, lon: -93.1 },
  title: T('再驗一次', 'Test It Again', 'もう一度、検査を'),
  subtitle: T('2008 至 2009 年，美國花生醬沙門氏菌疫情', 'Salmonella in peanut butter, United States, 2008 to 2009', '2008〜2009年、米国のピーナッツバターによるサルモネラ集団感染'),
  teaser: T(
    '四十六個州，七百一十四位病人，同一株細菌。問卷說是雞肉，也說是花生醬。真正記得答案的，是三間廚房的進貨單。而在一千多英里外，有人早就驗出來過，然後說：再驗一次。',
    'Forty-six states, 714 patients, one strain of bacteria. The questionnaires say chicken. They also say peanut butter. What remembers the answer is the delivery notes of three kitchens. And more than a thousand miles away somebody had found it long before, and said: test it again.',
    '四十六州、患者七百十四人、同じ一株の細菌。調査票は鶏肉だと言い、ピーナッツバターだとも言います。答えを覚えていたのは、三つの厨房の納品書でした。そして千マイル以上離れた場所では、とうの昔に見つけた人がいて、こう言っていたのです。もう一度、検査を。'),
  pov: T('在明尼蘇達州農業部門實驗室值夜班的台灣籍檢驗員（虛構角色）', 'A bench microbiologist from Taiwan on the late shift at a state agriculture laboratory in Minnesota (invented)', 'ミネソタ州の農業部門の検査室で夜勤をする、台湾出身の検査員（架空の人物）'),
  difficulty: 4, minutes: 30, tags: ['salmonella', 'foodborne', 'case-control', 'traceback', 'laboratory', 'recall', 'food-safety', 'risk-communication'],
  clock: { unit: 'day', budget: 26, done: 'd.open', label: T('自安養院來電起', 'Days since the nursing home rang', '介護施設の電話からの日数') },
  // proof: how solid the evidence is; voice: how fairly and how soon it was told; cook: the cook was heard, and the bottom of the tub was cultured
  vars: { proof: 0, voice: 0, cook: 0 },
  start: 'n.night',
  nodes: {
    /* ---------- Act I: two fingerprints ---------- */
    'n.night': scene(T(
      '2008 年 11 月，聖保羅。窗外零下十度，培養箱裡三十五度，細菌過得比你舒服。\n\n培養箱頂上放著一包綠色餅乾，是你媽從台灣寄來的。同事問那是什麼，你說：「機器的保養合約。」從此沒有人敢動它。\n\n州衛生部門的人從走廊另一頭過來，手上拿著一張印著黑色條紋的紙，像超市的條碼。「全國比對網今天跳出來的。鼠傷寒沙門氏菌，十三株，十二個州。」\n\n對方把紙放在你的咖啡旁邊。「這個圖形，資料庫裡從來沒有出現過。」',
      `November 2008, Saint Paul. It is ten below zero outside and thirty-five degrees in the incubator. The bacteria are more comfortable than you are.\n\nOn top of the incubator sits a green packet of snacks that your mother posted from Taiwan. When a colleague asked what it was, you said: "The maintenance contract." Nobody has dared touch it since.\n\nSomebody from the state health side comes down the corridor with a sheet of paper covered in black bands, like a supermarket bar code. "The national network threw this up today. Salmonella Typhimurium. Thirteen isolates, twelve states."\n\nThe paper is laid beside your coffee. "This pattern has never been in the database before."`,
      '2008年11月、セントポール。窓の外は氷点下十度、培養器の中は三十五度。細菌のほうが、あなたより快適に暮らしています。\n\n培養器の上には、台湾の母が送ってきた緑色のスナック菓子が一袋。同僚に何かと聞かれ、「機械の保守契約」と答えました。以来、誰も触ろうとしません。\n\n州の衛生部門の人が、廊下の向こうから紙を一枚持ってきました。黒い縞模様が並び、スーパーのバーコードのようです。「全国の照合網に今日出てきました。ネズミチフス菌が十三株、十二の州から」\n\n紙があなたのコーヒーの横に置かれます。「この模様、データベースに一度も出たことがないんです」'),
    [
      pick('keep', 'd.rare', T('把這張圖釘在實驗桌前面，以後每一株都拿來比', 'Pin it above the bench and hold every new isolate up against it', '実験台の前に貼り、新しい株はすべてこれと見比べる'), { add: { proof: 1 } }),
      pick('ask', 'd.rare', T('「這十二個州，有人在打電話問病人吃了什麼嗎？」', '"In those twelve states, is anybody ringing the patients to ask what they ate?"', '「その十二の州では、誰かが患者に電話して、何を食べたか聞いていますか」'), { add: { proof: 1 } }),
      pick('common', 'd.rare', T('「鼠傷寒？最常見的那種。每個月都有。」', '"Typhimurium? That is the commonest kind. We get it every month."', '「ネズミチフス菌？　いちばんよくあるやつですね。毎月出ますよ」')),
    ], { mood: 'calm', show: ['x.pulse'], at: LAB }),
    'd.rare': deduce('single', T('全美一年通報約四萬例沙門氏菌感染，鼠傷寒又是最常見的一型。為什麼十三株就值得緊張？', 'About 40,000 Salmonella infections are reported in the United States each year, and Typhimurium is the commonest type. Why should thirteen isolates worry anyone?', '米国では毎年およそ四万例のサルモネラ感染が報告され、ネズミチフス菌はその中で最も多い型です。なぜ、たった十三株を気にする必要があるのでしょうか。'), [
      ['many', '十三例已經超過全國平均', 'Thirteen cases is above the national average', '十三例は全国平均を超えている'],
      ['same', '十二州的陌生人，帶著同一個從沒見過的指紋，很可能吃過同一樣東西', 'Strangers in twelve states carry one fingerprint nobody has seen before. They have probably eaten the same thing', '十二州の見知らぬ人たちが、誰も見たことのない同じ指紋を持っている。同じものを食べた可能性が高い'],
      ['strong', '新的圖形代表毒性更強', 'A new pattern means a more dangerous germ', '新しい模様は、毒性が強いことを意味する'],
    ], 'same', T(
      '光數人頭，十三例會淹沒在四萬例裡。指紋能做的，是把一滴水從海裡認出來。\n\n圖形新不新，和毒性強不強沒有關係。它只說了一句話：這些人之間，有一條你還看不見的線。',
      'By head count, thirteen cases vanish among forty thousand. What the fingerprint can do is recognise one drop of water in the sea.\n\nA new pattern says nothing about how dangerous the germ is. It says only this: between these people runs a thread you cannot see yet.',
      '頭数だけを見れば、十三例は四万例の中に沈んでしまいます。指紋にできるのは、海の中から一滴の水を見分けることです。\n\n模様の新しさは、毒性の強さとは関係ありません。伝えているのは一つだけ。この人たちの間には、まだ見えない一本の糸がある、ということです。'), 'n.two'),
    'n.two': scene(T(
      '兩週後，又來了一張。\n\n第二組，很像第一組，可是有一條黑線的位置不一樣。到十二月初，這一組累積了四十一株。\n\n走廊上分成兩派。一派說：圖形不同，就是兩起疫情，各查各的。另一派說：長得這麼像，是同一家人。\n\n兩邊都看著你，因為你手上拿著滴管，看起來很權威。其實你只是忘了放下。',
      `Two weeks later there is another sheet.\n\nA second group. It looks very like the first, except that one black band sits in a different place. By early December this group has forty-one isolates.\n\nThe corridor splits into two parties. One says: different patterns, two outbreaks, investigate them separately. The other says: with faces that alike, they are family.\n\nBoth parties look at you, because you are holding a pipette and that looks authoritative. In fact you have only forgotten to put it down.`,
      '二週間後、もう一枚届きました。\n\n二つ目の集団です。一つ目によく似ていますが、黒い線が一本だけ、違う場所にあります。12月初めには、この集団は四十一株になりました。\n\n廊下の意見は二つに割れます。模様が違うのだから別々の流行だ、分けて調べよう。いや、こんなに似ているなら身内だ。\n\n両方があなたを見ます。ピペットを手にしていて、いかにも権威がありそうだからです。実は、置くのを忘れていただけでした。'),
    go('d.two', T('放下滴管，想一想', 'Put down the pipette and think', 'ピペットを置いて考える')), { mood: 'tension', at: LAB }),
    'd.two': deduce('single', T('要怎麼判斷這是一起疫情，還是兩起？', 'How can you tell whether this is one outbreak or two?', '流行が一つなのか二つなのか、どうすれば見分けられるでしょうか。'), [
      ['vote', '開會表決，少數服從多數', 'Hold a meeting and take a vote', '会議を開き、多数決で決める'],
      ['repeat', '用同一種方法再做一次，看那條線會不會自己移回去', 'Run the same method again and see whether the band moves back', '同じ方法でもう一度やり、線が元に戻るか見る'],
      ['other', '換一種酵素、再換一種分型方法，看兩組還分不分得開', 'Use a different enzyme, then a different typing method, and see whether the two groups still come apart', '別の酵素、さらに別の型別法を使い、それでも二つに分かれるか見る'],
    ], 'other', T(
      '換了第二種酵素，兩組的圖形一模一樣；再換一種分型方法，還是分不開。十二月二日，兩組併成一案。\n\n這是這個案子裡第一次有人說「再驗一次」。用的是另一把尺，為的是看得更清楚，而且事先說好：不管結果是什麼，都算數。\n\n記住這個說法。後面你還會聽到，別人用同一句話，做另一件事。',
      'With a second enzyme the two groups look exactly the same. With another typing method they still cannot be told apart. On 2 December they become one investigation.\n\nThis is the first time in this case that somebody says "test it again". It was done with a different ruler, in order to see better, and on an understanding made beforehand: whatever the result, it counts.\n\nRemember that. You will hear the same words again, from people who mean something else.',
      '二つ目の酵素では、両者の模様はまったく同じ。別の型別法でも区別できません。12月2日、二つは一つの事件にまとめられました。\n\nこの事件で「もう一度、検査を」という言葉が出たのは、これが最初です。違う物差しを使い、よりよく見るために。そして、どんな結果でも受け入れると、先に決めておいたうえで。\n\n覚えておいてください。このあと、同じ言葉を、別の目的で使う人たちが出てきます。'), 'n.calls'),
    'n.calls': scene(T(
      '州衛生部門有一群公衛研究生，負責打電話給病人。他們的小隊名叫「腹瀉小隊」，而且印了 T 恤，而且真的穿出門。\n\n這週人手不夠，你下班後去幫忙。一通電話三十分鐘，問題有好幾百個。\n\n「上上星期二的晚餐？」電話那頭的爸爸嘆氣，「拜託，我連今天的晚餐都還沒想到。」他的孩子九歲，發燒拉肚子，剛出院。\n\n他想了想：「雞肉吧，每個人都吃雞肉。喔，還有花生醬。他什麼都要塗花生醬。」',
      `The state health side has a group of graduate students who telephone the patients. They call themselves Team Diarrhea. They have had T-shirts printed. They wear them in public.\n\nThis week they are short of hands, so you go over after your shift. One call takes half an hour, and there are hundreds of questions.\n\n"Dinner, two weeks ago on Tuesday?" The father at the other end sighs. "I have not even thought about dinner tonight." His child is nine, had fever and diarrhoea, and has just come home from hospital.\n\nHe thinks. "Chicken, I suppose. Everybody eats chicken. Oh, and peanut butter. That kid puts peanut butter on everything."`,
      '州の衛生部門には、患者に電話をかける公衆衛生の大学院生たちがいます。隊の名は「チーム下痢」。Tシャツまで作りました。しかも、それを着て外を歩きます。\n\n今週は人手が足りず、あなたも勤務後に手伝います。一本三十分、質問は何百もあります。\n\n「先々週の火曜の夕食？」電話の向こうで父親がため息をつきます。「今夜の夕食だってまだ考えてないのに」。お子さんは九歳。熱と下痢で入院し、退院したばかりです。\n\n少し考えて、「鶏肉かな。鶏肉はみんな食べるでしょう。ああ、それとピーナッツバター。あの子は何にでも塗るんです」'),
    [
      pick('kind', 'd.base', T('先問孩子現在好不好，再慢慢往回想', 'First ask how the child is now, and then walk back through the days together', 'まずお子さんの具合を尋ね、それから一緒にゆっくり思い出していく'), { add: { voice: 1 } }),
      pick('open', 'd.base', T('「廚房的垃圾桶、書包、零食櫃，可以請您看一眼嗎？」', '"Could you take a look in the kitchen bin, the school bag and the snack cupboard?"', '「台所のごみ箱と、通学かばんと、お菓子の棚を、見ていただけますか」'), { add: { proof: 1 } }),
      pick('lead', 'd.base', T('「那應該就是雞肉囉？」', '"So it was probably the chicken, then?"', '「では、たぶん鶏肉ですね？」')),
    ], { mood: 'calm', show: ['x.food'], at: LAB }),
    'd.base': deduce('single', T('病人裡，86% 可能吃過雞肉，77% 可能吃過花生醬。哪一個比較可疑？', 'Of the patients 86% had probably eaten chicken, and 77% peanut butter. Which is the better suspect?', '患者のうち、鶏肉を食べたとみられるのは86％、ピーナッツバターは77％。怪しいのはどちらでしょうか。'), [
      ['chicken', '雞肉，比例最高', 'Chicken. It has the higher figure', '鶏肉。割合がいちばん高い'],
      ['pb', '花生醬。一般人只有 59% 會吃，雞肉則是 85%，和病人差不多', 'Peanut butter. Only 59% of people in general eat it, while 85% eat chicken, much the same as the patients', 'ピーナッツバター。一般の人では59％にすぎない。鶏肉は85％で、患者とほぼ同じ'],
      ['both', '兩個都定罪，比較保險', 'Convict both, to be on the safe side', '念のため、両方とも犯人にする'],
    ], 'pb', T(
      '人人都吃的東西，病人當然也吃。要看的是，病人比別人多吃了什麼。\n\n不過你在旁邊寫了「線索」，沒有寫「答案」。高出一截，還不等於抓到了。這時候還有人說：雞肉總是比較像壞人。',
      'Of course the patients eat what everybody eats. What matters is what they ate more often than other people.\n\nStill, beside it you write LEAD and not ANSWER. Standing a little taller than the rest is not the same as being caught. And somebody is already saying that chicken always looks guiltier.',
      '誰もが食べるものは、患者も食べていて当たり前です。見るべきは、ほかの人より多く食べていたもの。\n\nただ、あなたは横に「答え」ではなく「手がかり」と書きました。頭一つ抜けていることと、捕まえたことは違います。それにもう、「鶏肉のほうがいかにも悪そうだ」と言う人もいます。'), 'n.home'),
    /* ---------- Act II: the clock starts ---------- */
    'n.home': scene(T(
      '12 月 22 日。一位醫師從北部的安養院打來：好幾位住民腹瀉、發燒。對方不知道全國的事，只是覺得，同一棟房子裡病了這麼多人，應該有人要知道。\n\n隔天菌株送到。你把它的圖形拿到那張釘了一個月的紙旁邊。\n\n一模一樣。\n\n電話裡，護理師說，有位奶奶每天早上在同一個位子吃早餐，吃了六年。「她不記得昨天吃什麼。」護理師停了一下，「可是我們的廚房記得。我們什麼都要記。」\n\n餐車還是照常，一天推出去三次。',
      `22 December. A doctor rings from a nursing home in the north. Several residents have diarrhoea and fever. The doctor knows nothing of the national picture, only that so many people ill under one roof is something somebody ought to know.\n\nThe next day the isolate arrives. You hold its pattern beside the sheet that has been pinned up for a month.\n\nIdentical.\n\nOn the telephone a nurse tells you about a resident who has eaten breakfast at the same seat every morning for six years. "She does not remember what she ate yesterday." A pause. "But our kitchen does. We have to write everything down."\n\nThe meal trolley still goes out, three times a day.`,
      '12月22日。北部の介護施設の医師から電話がありました。入所者が何人も下痢と発熱を起こしています。全国の状況は知りません。ただ、一つ屋根の下でこれだけ具合が悪くなれば、誰かが知るべきだと思ったのです。\n\n翌日、菌株が届きます。一か月貼りっぱなしの紙の横に、その模様を並べました。\n\nまったく同じ。\n\n電話の向こうで看護師が言います。六年間、毎朝同じ席で朝食をとるおばあさんがいるのだと。「昨日食べたものは覚えていらっしゃいません」。少し間があって、「でも、うちの厨房は覚えています。全部書いておく決まりですから」\n\n配膳車は今日もいつもどおり、一日三回出ていきます。'),
    [
      pick('menus', 'd.unit', T('請機構傳真這幾週的菜單，還有每一張進貨單', 'Ask for the menus of the past weeks by fax, and every delivery note', 'ここ数週間の献立表と、納品書をすべてファクスしてもらう'), { hint: T('約一週間能收齊', 'About a week to collect them', '集まるまで約一週間'), cost: { time: 7 }, add: { proof: 2 } }),
      pick('ask', 'd.unit', T('親自去一趟，陪每一位住民慢慢回想', 'Go there and sit with each resident while they try to remember', '現地へ行き、入所者一人ひとりとゆっくり思い出す'), { hint: T('他們會很高興有人來', 'They will be glad of the company', '来てくれる人がいれば喜ばれる'), cost: { time: 10 }, add: { voice: 1 } }),
      pick('wait', 'd.unit', T('等全國的病例對照研究做完再說', 'Wait for the national case-control study', '全国の症例対照研究が終わるのを待つ'), { hint: T('一月初才有結果', 'Results in early January', '結果は1月初め'), cost: { time: 12 } }),
    ], { mood: 'crisis', at: HOME }),
    'd.unit': deduce('single', T('接著又有一家長照機構、一所小學出現同樣的菌株。對調查來說，機構裡的病人最大的價值是什麼？', 'Then another long-term care home and a primary school turn up with the same strain. What makes patients in institutions so valuable to an investigation?', '続いて、別の長期介護施設と小学校からも同じ菌株が見つかりました。施設の患者は、調査にとって何がいちばん貴重なのでしょうか。'), [
      ['weak', '他們年紀大或年紀小，病得比較重', 'They are very old or very young, and fall more seriously ill', '高齢か幼いため、症状が重い'],
      ['menu', '大家吃同一份菜單，買了什麼都有紀錄，不用靠記憶', 'They eat from one menu and every purchase is on paper. Nobody has to remember', '全員が同じ献立を食べ、仕入れはすべて記録に残る。記憶に頼らなくてよい'],
      ['close', '住在一起，可以證明是人傳人', 'They live together, which proves it spreads from person to person', '一緒に暮らしているので、人から人への感染を証明できる'],
    ], 'menu', T(
      '散在四十幾州的病人，一個人就是一間廚房，一份模糊的記憶。機構剛好相反：一間廚房，很多人，而且每一筆採購都有紙。\n\n記不得早餐的奶奶，其實是全國最可靠的證人。只是她的證詞，寫在廚房的檔案夾裡。',
      'Each patient scattered across forty-odd states is one kitchen and one hazy memory. An institution is the reverse: one kitchen, many people, and a piece of paper for everything it buys.\n\nThe resident who cannot remember breakfast is in fact the most reliable witness in the country. Her testimony just happens to be in a folder in the kitchen.',
      '四十数州に散らばる患者は、一人につき台所が一つと、あいまいな記憶が一つ。施設はその逆です。厨房は一つ、食べる人は大勢。しかも、仕入れのすべてに紙が残ります。\n\n朝食を思い出せないおばあさんは、実は全国でいちばん確かな証人です。ただ、その証言は、厨房のファイルの中にあるのです。'), 'n.study'),
    'n.study': scene(T(
      '一月初的週末，十二個州的人放棄休假，打完了全國病例對照研究。結果傳來，會議室先是歡呼，接著安靜。\n\n花生醬：和生病有關。\n\n冷凍雞塊、雞柳：也有關，而且勝算比更高。\n\n花生醬這邊更麻煩。問病人吃哪一牌，答案五花八門，超市裡的每個大品牌都有人講，沒有一個特別突出。\n\n有人用筆敲著桌子：「所以不是花生醬。花生醬要是有問題，總該有個牌子吧？」',
      `On a weekend in early January people in twelve states give up their days off and finish the national case-control study by telephone. When the results come through, the meeting room first cheers and then goes quiet.\n\nPeanut butter: linked with illness.\n\nFrozen chicken pieces: also linked, with a higher odds ratio.\n\nPeanut butter has a further problem. Asked which brand, the patients name all sorts. Every big name in the supermarket gets a mention, and none stands out.\n\nSomebody taps the table with a pen. "So it is not peanut butter. If it were, there would be a brand, wouldn't there?"`,
      '1月初めの週末、十二の州の人々が休みを返上し、全国の症例対照研究の電話をかけ終えました。結果が届くと、会議室はまず沸き、それから静まりました。\n\nピーナッツバター。発症と関連あり。\n\n冷凍のチキンナゲットやチキンストリップ。こちらも関連あり。しかもオッズ比は上です。\n\nピーナッツバターには、もっと厄介な点がありました。銘柄を尋ねると答えはばらばら。スーパーの有名銘柄はどれも名前が挙がるのに、目立つものがないのです。\n\n誰かがペンで机をたたきます。「じゃあ違うんだよ。ピーナッツバターが原因なら、どこかの銘柄が出るはずだろう？」'),
    [
      pick('both', 'd.brand', T('兩條線都留著，先去翻三家機構的進貨單', 'Keep both leads open, and go through the delivery notes of the three institutions', '手がかりは両方残し、まず三施設の納品書を調べる'), { hint: T('把紙找齊要一週', 'A week to get all the paper together', '紙をそろえるのに一週間'), cost: { time: 7 }, add: { proof: 2 } }),
      pick('chicken', 'd.brand', T('勝算比比較高，先全力追雞肉', 'The odds ratio is higher. Put everybody on the chicken first', 'オッズ比が高い鶏肉を、まず総力で追う'), { hint: T('追貨要十天左右', 'About ten days to trace it', '追跡に十日ほど'), cost: { time: 10 } }),
      pick('drop', 'd.brand', T('沒有牌子就不算，把花生醬從名單上劃掉', 'No brand, no case. Strike peanut butter off the list', '銘柄が出ないなら対象外。ピーナッツバターを一覧から消す'), { hint: T('先不看進貨單', 'The delivery notes can wait', '納品書は後回し'), cost: { time: 9 }, add: { proof: -2 } }),
    ], { mood: 'tension', show: ['x.study1'], at: ATLANTA }),
    'd.brand': deduce('single', T('病人說得出花生醬，卻說不出同一個牌子。最值得追的解釋是什麼？', 'The patients agree on peanut butter and cannot agree on a brand. Which explanation is most worth following?', '患者はピーナッツバターでは一致するのに、銘柄では一致しません。最も追う価値のある説明はどれでしょうか。'), [
      ['lie', '病人在說謊', 'The patients are not telling the truth', '患者がうそをついている'],
      ['all', '每個牌子都同時被污染了', 'Every brand was contaminated at once', 'すべての銘柄が同時に汚染された'],
      ['hidden', '問題可能在一種消費者看不到牌子的花生醬，例如機構用的，或做成別的食品', 'It may be a peanut butter whose brand no shopper ever sees: made for institutions, or already inside other food', '買い物客の目に触れないピーナッツバターかもしれない。施設向けのものや、別の食品の中に入ったもの'],
    ], 'hidden', T(
      '住安養院的人不會看到桶子。吃餅乾的小孩不會說「我吃了花生醬」。你問「哪一牌」，他們就想起自己家櫃子裡那一罐，很認真地回答了另一個問題。\n\n問題沒有人答錯，是我們問錯了。',
      'People in a nursing home never see the tub. A child with a cracker does not say "I ate peanut butter". Ask them which brand, and they think of the jar in the cupboard at home and answer, quite sincerely, a different question.\n\nNobody gave a wrong answer. We asked the wrong question.',
      '介護施設の人は、容器を目にしません。クラッカーを食べた子どもは「ピーナッツバターを食べた」とは言いません。「どの銘柄？」と聞かれれば、家の棚の瓶を思い出し、大まじめに別の質問に答えてしまうのです。\n\n答えが間違っていたのではありません。質問が間違っていたのです。'), 'n.invoices'),
    'n.invoices': scene(T(
      '會議桌上堆滿進貨單。兩位流行病學家面對面坐下，一個念，一個找。你負責第三家，那所小學。\n\n「蛋。」「有。」「沒有。」\n\n「罐頭桃子。」「沒有。」「有。」\n\n每家的寫法都不一樣，有的用縮寫，有的像密碼，有一張還沾著番茄醬。念到第四頁，大家的聲音都啞了。這大概是史上最無聊的廣播劇。\n\n「CHIX NGT……這什麼？」「雞塊。」「你怎麼知道？」「我在台灣念書的時候，就靠它活下來的。」',
      `The table is buried in delivery notes. Two epidemiologists sit down face to face: one reads aloud, the other searches. You have the third set, from the primary school.\n\n"Eggs." "Yes." "No."\n\n"Tinned peaches." "No." "Yes."\n\nEvery supplier writes things differently. Some abbreviate, some might as well be in code, and one sheet has ketchup on it. By page four everybody is hoarse. It may be the dullest radio play ever performed.\n\n"CHIX NGT... what is that?" "Chicken nuggets." "How do you know?" "I lived on them as a student."`,
      '会議机は納品書の山です。疫学者が二人、向かい合って座りました。一人が読み上げ、もう一人が探します。あなたの担当は三つ目、小学校の分です。\n\n「卵」「あります」「ありません」\n\n「桃の缶詰」「ありません」「あります」\n\n書き方は業者ごとにばらばら。略語もあれば、暗号のようなものもあり、一枚にはケチャップがついています。四ページ目には、全員の声がかれていました。史上最も退屈なラジオドラマかもしれません。\n\n「CHIX NGT……何これ」「チキンナゲット」「どうして分かるの」「学生のころ、それで生き延びたので」'),
    [
      pick('aloud', 'd.common', T('一行一行念完，看不懂的縮寫就打電話去問', 'Read every line to the end, and ring up about any abbreviation you cannot read', '一行ずつ最後まで読み、読めない略語は電話で確かめる'), { add: { proof: 1 } }),
      pick('skim', 'd.common', T('先挑肉類和蛋來對，比較快', 'Check the meat and eggs first. It is quicker', '肉と卵だけ先に照らし合わせる。そのほうが早い')),
    ], { mood: 'tension', show: ['x.invoices'], at: LAB }),
    'd.common': deduce('single', T('對照三家的進貨單（看證物）。哪一樣東西，三家都買過？', 'Compare the three sets of delivery notes in the exhibit. Which item did all three buy?', '証拠品の三施設の納品書を見比べてください。三つとも仕入れていたのは、どれでしょうか。'), [
      ['chix', '冷凍雞塊、雞柳', 'Frozen chicken pieces', '冷凍のチキンナゲット・ストリップ'],
      ['egg', '蛋', 'Eggs', '卵'],
      ['pb', '五磅桶裝的機構用花生醬', 'Institutional peanut butter in five-pound tubs', '五ポンド容器入りの業務用ピーナッツバター'],
      ['peach', '罐頭桃子', 'Tinned peaches', '桃の缶詰'],
    ], 'pb', T(
      '「PNT BTR CRMY 5LB。」「……有。」\n\n你低頭找。小學的單子上寫著「PB 5# TUB」。「有。」\n\n沒有人說話。三家機構，幾百樣東西，共同的只有這一桶。超市買不到，所以從來沒有病人提過它。\n\n念的人把那一行又念了一遍，聲音很小，像怕吵醒它。',
      '"PNT BTR CRMY 5LB." "...Yes."\n\nYou look down your own list. The school has it as PB 5# TUB. "Yes."\n\nNobody speaks. Three institutions, hundreds of items, and the only thing in common is this tub. It is not sold in supermarkets, so no patient ever mentioned it.\n\nThe reader says the line once more, very quietly, as if not to wake it.',
      '「PNT BTR CRMY 5LB」「……あります」\n\nあなたも手元を探します。小学校の紙には「PB 5# TUB」とありました。「あります」\n\n誰も口を開きません。三つの施設、何百もの品目。共通していたのは、この容器だけでした。スーパーでは売っていないので、患者の口から出たことは一度もありません。\n\n読み手がその行をもう一度読みました。起こしてしまわないように、とても小さな声で。'), 'n.north'),
    'n.north': scene(T(
      '地圖攤開。三家機構都在北部，都向北達科他州的同一個倉庫訂貨。\n\n同一家經銷商在南邊也有倉庫，供應雙子城一帶，卻不配送這款花生醬。而那一帶的機構，沒有人病。\n\n接下來幾天，又有六家機構各自冒出病人。你們一家一家打去問同一個問題，六次都得到同樣的答案：「有啊，那個大桶的。」\n\n掛上最後一通電話，你看了看時鐘。這個時間，北部的廚房正在做明天的早餐。得有人去把桶子拿回來。',
      `The map is spread out. All three institutions are in the north, and all three order from one depot in North Dakota.\n\nThe same distributor has a depot in the south as well, serving the Twin Cities. It does not carry this peanut butter. And no institution down there has anybody ill.\n\nOver the next few days six more institutions turn up with patients. You ring them one after another with the same question, and six times you get the same answer. "Oh yes, the big tub."\n\nYou put down the last call and look at the clock. At this hour the kitchens in the north are preparing tomorrow's breakfast. Somebody has to go and fetch a tub.`,
      '地図を広げます。三つの施設はどれも北部にあり、ノースダコタ州の同じ倉庫に注文していました。\n\n同じ業者は南にも倉庫を持ち、ミネアポリスとセントポールの一帯に届けていますが、このピーナッツバターは扱っていません。そして、その一帯の施設には患者がいないのです。\n\n続く数日で、さらに六つの施設から患者が見つかりました。一軒ずつ電話して同じ質問をすると、六回とも同じ答えが返ってきます。「ええ、あの大きな容器のでしょう」\n\n最後の電話を切り、時計を見ます。今ごろ北部の厨房では、明日の朝食の支度が進んでいます。誰かが容器を取りに行かなければなりません。'),
    go('n.tub', T('穿上雪靴，開車往北', 'Put on your snow boots and drive north', '雪用の靴を履き、北へ車を走らせる')), { mood: 'hope', show: ['x.map'], at: DEPOT }),
    'n.tub': scene(T(
      '安養院的廚房很暖，有吐司的味道。廚師把桶子從架上抱下來，五磅裝，蓋子開過，還剩一半。\n\n廚師在這裡做了很多年，知道誰的吐司要去邊，誰的花生醬要多一點。「有幾位吞得慢，」廚師說，「我都塗薄薄的。」\n\n你把桶子裝進袋子，貼上封條。廚師看著你的手。\n\n「是我嗎？」廚師問，「是不是我哪裡沒有洗乾淨？」',
      `The nursing-home kitchen is warm and smells of toast. The cook lifts the tub down from the shelf: five pounds, already opened, half full.\n\nThe cook has worked here for many years and knows whose toast needs the crusts off and who likes a little extra. "Some of them swallow slowly," says the cook. "I spread it thin for them."\n\nYou put the tub in a bag and seal it. The cook watches your hands.\n\n"Was it me?" the cook asks. "Did I not wash something properly?"`,
      '介護施設の厨房は暖かく、トーストの匂いがします。調理師が棚から容器を下ろしました。五ポンド入り、ふたは開いていて、残りは半分です。\n\n調理師はここで長年働き、誰のトーストの耳を落とすか、誰が多めが好きかを知っています。「飲み込むのがゆっくりな方もいるので」と調理師は言いました。「薄く塗るんです」\n\nあなたは容器を袋に入れ、封をします。調理師は、あなたの手元を見ていました。\n\n「私でしょうか」と調理師が尋ねます。「私が、何かをちゃんと洗わなかったんでしょうか」'),
    [
      pick('gentle', 'n.plate', T('「現在還不知道。但您把進貨單留得這麼好，才讓我們找到這裡。」', '"We do not know yet. But we only got this far because you kept your delivery notes so well."', '「まだ分かりません。でも、納品書をきちんと残してくださったから、ここまで来られたんです」'), { add: { voice: 1, cook: 1 } }),
      pick('facts', 'n.plate', T('「這桶什麼時候開的？用什麼挖？平常放哪裡？」', '"When was this opened? What do you scoop it with? Where is it kept?"', '「いつ開けましたか。何ですくいますか。普段の置き場所は？」'), { add: { proof: 1 } }),
      pick('blame', 'n.plate', T('「有可能。廚房交叉污染很常見。」', '"Possibly. Cross-contamination in kitchens is very common."', '「かもしれません。厨房での二次汚染はよくあります」'), { add: { voice: -1 } }),
    ], { mood: 'elegy', at: HOME }),
    'n.plate': scene(T(
      '深夜，實驗室只剩培養箱的嗡嗡聲。有人說了一句「今天好安靜」，被全場瞪了一眼。\n\n花生醬不好驗。它又黏又油，細菌躲在裡面，像葡萄乾躲在麵包裡：挖到了就有，沒挖到就沒有。\n\n主管站在桶子前面：「表面那一層，幾十支湯匙都碰過。就算驗出來，人家也會說是廚房弄髒的。」\n\n你看著桶子。培養要好幾天，這一輪怎麼取樣，只能決定一次。',
      `Late at night, and nothing but the hum of the incubators. Somebody says "quiet tonight" and is glared at by the entire room.\n\nPeanut butter is hard to test. It is sticky and oily, and the bacteria hide in it like raisins in a loaf. Dig in the right spot and there they are. Dig in the wrong one and there is nothing.\n\nYour supervisor stands over the tub. "Dozens of spoons have been in that top layer. Even if it grows, they will say the kitchen did it."\n\nYou look at the tub. A culture takes days. How you take the sample this time, you decide once.`,
      '深夜、聞こえるのは培養器のうなりだけ。誰かが「今夜は静かだね」と言い、全員ににらまれました。\n\nピーナッツバターの検査は厄介です。粘るうえに油っぽく、菌はレーズンパンのレーズンのように潜んでいます。当たればいる、外れればいない。\n\n上司が容器の前に立ちました。「表面には、何十本ものスプーンが入っている。菌が出ても、厨房が汚したと言われるだろうな」\n\nあなたは容器を見つめます。培養には何日もかかります。今回どこから採るか、決められるのは一度だけです。'),
    [
      pick('bottom', 'd.again', T('表面取一份，再挖到桶底，從沒有湯匙碰過的地方取一份', 'Take one sample from the surface, then dig to the bottom and take another where no spoon has been', '表面から一つ、さらに底まで掘り、スプーンの届いていない所からもう一つ採る'), { hint: T('培養約四天', 'About four days to grow', '培養に約四日'), cost: { time: 4 }, add: { proof: 2, cook: 1 } }),
      pick('top', 'd.again', T('取表面那一層就好，最可能有', 'The top layer will do. That is where it is likeliest to be', '表面だけでよい。いちばん出そうな場所だから'), { hint: T('培養約四天', 'About four days to grow', '培養に約四日'), cost: { time: 4 } }),
    ], { mood: 'tension', show: ['x.bench'], at: LAB }),
    'd.again': deduce('single', T('第四天，平板上長出來了：沙門氏菌，陽性。同事從同一桶再挖一匙去驗，這次是陰性。報告該怎麼寫？', 'On the fourth day the plate has grown: Salmonella, positive. A colleague tests another spoonful from the same tub, and this time it is negative. What goes in the report?', '四日目、平板に菌が生えました。サルモネラ、陽性。同僚が同じ容器からもう一匙採って調べると、今度は陰性です。報告書にはどう書くべきでしょうか。'), [
      ['neg', '陰性。以最新的結果為準', 'Negative. The latest result stands', '陰性。最新の結果に従う'],
      ['draw', '一比一平手，再驗第三次決勝負', 'One all. Run a third to decide it', '一対一の引き分け。三回目で決着をつける'],
      ['pos', '陽性。第二匙只說明那一匙裡沒有，不能讓第一匙消失', 'Positive. The second spoonful says only that it was clean itself. It cannot make the first one disappear', '陽性。二匙目が示すのは、その一匙にいなかったことだけ。一匙目を消すことはできない'],
    ], 'pos', T(
      '麵包切到一片沒有葡萄乾，不代表這條不是葡萄乾麵包。假設十匙裡只有一匙有菌，你隨便挖一匙，有九成的機會是陰性。再挖下去，總會挖到一個讓人安心的答案。\n\n美國食品主管機關後來把這個道理寫進指引：確認過的陽性就是有效的，除非有明確證據證明第一次驗錯了。\n\n你在報告上寫下：陽性。',
      'One slice without a raisin does not mean it was not raisin bread. Suppose one spoonful in ten carries the germ. Take a spoonful at random, and nine times in ten it will be negative. Go on digging, and sooner or later you will dig up an answer that lets everybody sleep.\n\nThe American food regulator later put this in its guidance: a confirmed positive is valid, unless there is clear evidence that the first test went wrong.\n\nIn the report you write: positive.',
      'レーズンのない一切れがあったからといって、レーズンパンでなくなるわけではありません。十匙に一匙だけ菌がいるとしましょう。適当に一匙すくえば、九割は陰性です。すくい続ければ、いつかは安心できる答えが出てきます。\n\n米国の食品規制当局はのちに、この道理を指針に書きました。確認された陽性は有効である。最初の検査が誤りだったという明らかな証拠がない限り。\n\nあなたは報告書に書きました。陽性。'), 'n.warn'),
    'n.warn': scene(T(
      '傍晚，小會議室。桌上是你的平板照片，和一盒冷掉的披薩。\n\n「桶子是開過的，」有人說，「指紋還沒比對。萬一我們錯了，會有工廠倒閉，有人失業。」\n\n沒有人反駁。這是真的。\n\n「萬一我們對了，卻不說呢？」另一個人說。\n\n也沒有人反駁。\n\n你想起那輛餐車，一天三次。主管轉向你：「東西是你驗的。你怎麼看？」',
      `Evening, the small meeting room. On the table are the photographs of your plate and a box of cold pizza.\n\n"The tub had been opened," somebody says. "The fingerprint has not been matched. If we are wrong, a factory closes and people lose their jobs."\n\nNobody argues. It is true.\n\n"And if we are right, and say nothing?" says somebody else.\n\nNobody argues with that either.\n\nYou think of the meal trolley, three times a day. Your supervisor turns to you. "You ran the test. What do you think?"`,
      '夕方の小会議室。机には、あなたの平板の写真と、冷めたピザが一箱。\n\n「容器は開いていた」と誰かが言います。「指紋の照合もまだだ。もし間違っていたら、工場がつぶれて、職を失う人が出る」\n\n誰も反論しません。本当のことだからです。\n\n「もし正しいのに、黙っていたら？」と別の人が言います。\n\nこれにも、誰も反論しません。\n\n一日三回の、あの配膳車を思い出しました。上司があなたに向き直ります。「調べたのは君だ。どう思う？」'),
    [
      pick('now', 'd.open', T('「今天就說。說我們驗到什麼，也說我們還不知道什麼，請機構先停用。」', '"Tonight. Say what we found, say what we do not know yet, and ask institutions to stop serving it."', '「今日、発表しましょう。見つけたものも、まだ分からないことも話して、施設には使用を止めてもらう」'), { hint: T('今晚', 'Tonight', '今夜'), cost: { time: 0 }, add: { voice: 2 } }),
      pick('match', 'd.open', T('「等指紋比對完。三天就好。」', '"Wait until the fingerprint is matched. It is only three days."', '「指紋の照合を待ちましょう。三日だけです」'), { hint: T('再三天', 'Three more days', 'あと三日'), cost: { time: 3 }, add: { proof: 1 } }),
      pick('sealed', 'd.open', T('「等驗到一桶沒開過的，才站得住腳。」', '"Wait until we find it in a sealed tub. Only that will stand up."', '「未開封の容器から出るまで待ちましょう。それでこそ反論に耐えます」'), { hint: T('至少再一週', 'A week more at least', '少なくともあと一週間'), cost: { time: 7 }, add: { proof: 1, voice: -2 } }),
    ], { mood: 'crisis', at: LAB }),
    /* ---------- Act III: the sealed tub, and the cracker ---------- */
    'd.open': deduce('single', T('消息公布，指紋也對上了：就是那一株。記者問：「所以工廠有罪了？」這桶開過的花生醬，能證明到哪裡？', 'The warning is out, and the fingerprint matches: it is the same strain. "So the factory is guilty?" asks a reporter. How far does this opened tub take you?', '発表が終わり、指紋も一致しました。同じ株です。「では工場が犯人ですね」と記者。開封済みのこの容器は、どこまで証明してくれるでしょうか。'), [
      ['plant', '工廠就是源頭', 'The factory is the source', '工場が発生源だ'],
      ['link', '這桶和疫情有關；但菌是出廠前就有，還是開封後才進去，還不能確定', 'This tub belongs to the outbreak. Whether the germ was there before it left the factory, or got in after it was opened, is not settled', 'この容器は流行と関係がある。ただし菌が出荷前からいたのか、開封後に入ったのかは決められない'],
      ['none', '什麼都不能證明，開過的桶子沒有價值', 'Nothing. An opened tub is worthless', '何も証明しない。開封済みの容器に価値はない'],
    ], 'link', T(
      '如果你取過桶底，交叉污染的可能性會小很多，但還不是零。聯邦的食品主管機關也這麼說：還不能完全確定來源。\n\n要回答「什麼時候進去的」，只有一種桶子能作證：還沒有人打開過的。\n\n所以，再驗一次。換一桶。',
      'If you sampled the bottom of the tub, contamination in the kitchen became much less likely, but not impossible. The federal food regulator said the same: the source was not yet definitely confirmed.\n\nTo answer "when did it get in", only one kind of tub can testify: one that nobody has opened.\n\nSo, test it again. A different tub.',
      '底からも採っていれば、厨房での汚染の可能性はぐっと小さくなります。それでもゼロではありません。連邦の食品規制当局も、発生源と断定はできないと述べました。\n\n「いつ入ったのか」に答えられる容器は一種類だけ。まだ誰も開けていないものです。\n\nだから、もう一度、検査を。別の容器で。'), 'n.sealed'),
    'n.sealed': scene(T(
      '好幾個州同時在找沒開封的桶子，像全國一起玩尋寶遊戲。\n\n康乃狄克州先找到了。五磅裝，封條完整，打開，培養，比對：同一株。\n\n那一刻，北部那間廚房、那幾十支湯匙，全部洗清了。菌在離開工廠之前，就已經在桶子裡。\n\n你拿起電話，打給那位廚師。對方聽完，很久沒有說話，然後說：「謝謝你特地打來。」\n\n幾天後，你自己的實驗室也打開一桶沒開過的。長出來了。可是，指紋不一樣。',
      `Several states are hunting for an unopened tub at once, as if the whole country were on a treasure hunt.\n\nConnecticut finds one first. Five pounds, seal unbroken. Opened, cultured, compared: the same strain.\n\nAt that moment the kitchen in the north and all its spoons are cleared. The germ was in the tub before it left the factory.\n\nYou pick up the telephone and ring the cook, who listens and is silent for a long time. "Thank you," says the cook, "for ringing to tell me."\n\nA few days later your own laboratory opens a sealed tub too. Something grows. But the fingerprint is a different one.`,
      'いくつもの州が、未開封の容器を同時に探します。まるで国を挙げての宝探しです。\n\n先に見つけたのはコネティカット州でした。五ポンド入り、封はそのまま。開けて、培養し、照合する。同じ株です。\n\nその瞬間、北部のあの厨房も、何十本ものスプーンも、疑いが晴れました。菌は工場を出る前から、容器の中にいたのです。\n\nあなたは受話器を取り、あの調理師に電話しました。相手は聞き終えると長いこと黙り、それから言いました。「わざわざ知らせてくださって、ありがとう」\n\n数日後、あなたの検査室でも未開封の容器を開けました。菌が生えました。ところが、指紋が違うのです。'),
    go('n.crackers', T('把第二張指紋也釘上去', 'Pin up the second fingerprint too', '二つ目の指紋も貼り出す')), { mood: 'hope', show: ['x.sealed'], at: CONNECTICUT }),
    'n.crackers': scene(T(
      '那張新指紋，和兩年前另一場花生醬疫情的菌株分不出來。這次沒發現有人因它發病，但你心裡有點發毛：那家工廠裡，恐怕不只住著一種。\n\n更大的問題還在。大部分病人不住機構，也沒在機構吃過飯。九歲的孩子，在家，在學校，在車上。機構用的大桶，解釋不了他們。\n\n腹瀉小隊的學生揉著眼睛：「難道要把所有人再問一次？」\n\n你想起那位爸爸說過的話。他什麼都要塗花生醬。不塗的時候呢？',
      `The new fingerprint cannot be told apart from a strain in another peanut butter outbreak, two years before. Nobody is known to have fallen ill from it this time, but it gives you a chill. More than one kind may be living in that factory.\n\nThe larger problem remains. Most patients do not live in institutions and never ate in one. Children of nine, at home, at school, in the car. The big tubs do not explain them.\n\nA student from Team Diarrhea rubs both eyes. "Do we have to ask everybody all over again?"\n\nYou remember what that father said. He puts peanut butter on everything. And when he does not put it on himself?`,
      '新しい指紋は、二年前の別のピーナッツバターの流行で見つかった株と区別がつきませんでした。今回それで発症した人は見つかっていませんが、背筋が少し寒くなります。あの工場には、一種類だけが住みついているのではなさそうです。\n\nもっと大きな問題が残っています。患者の多くは施設に住んでおらず、施設で食事をしたこともありません。九歳の子が、家で、学校で、車の中で。大きな容器では説明がつかないのです。\n\n「チーム下痢」の学生が目をこすります。「全員に、もう一度聞き直すんですか」\n\nあの父親の言葉を思い出しました。何にでも塗るんです。では、自分で塗らないときは？'),
    [
      pick('snack', 'n.second', T('「再問一次，但換個問法：吃過夾花生醬的餅乾、能量棒、糖果嗎？」', '"Ask again, but ask differently. Crackers, bars or sweets with peanut butter inside?"', '「もう一度、聞き方を変えて。ピーナッツバターの入ったクラッカーやバー、お菓子は食べましたか、と」'), { add: { proof: 1 } }),
      pick('same', 'n.second', T('「同一份問卷再打一輪，樣本大一點就有了。」', '"Run the same questionnaire again. A bigger sample will show it."', '「同じ調査票でもう一巡しよう。人数を増やせば見えてくる」')),
      pick('forget', 'n.second', T('「他們一定在哪家機構吃過，只是忘了。」', '"They must have eaten in an institution somewhere and forgotten."', '「どこかの施設で食べたのに、忘れているだけだ」'), { add: { proof: -1 } }),
    ], { mood: 'tension', at: LAB }),
    'n.second': scene(T(
      '最後，三十五個州決定：再問一次，問題要換。這個週末，電話打給將近五百個人。\n\n你又撥了那位爸爸的號碼。\n\n「又是你。」他聽起來不意外，「他好了，又開始什麼都要塗花生醬。」\n\n「那他不塗的時候呢？學校的點心？車上？」\n\n話筒那邊傳來翻書包的聲音，拉鍊，鉛筆，一隻襪子。然後安靜下來。\n\n「餅乾，」他說，「一小包一小包的那種，中間夾著……」他沒有說完。「我每天放一包進去的。」',
      `In the end thirty-five states decide to ask again, and to ask something new. Over one weekend the telephones reach almost five hundred people.\n\nYou dial that father's number once more.\n\n"You again." He does not sound surprised. "He is better. He is back to putting peanut butter on everything."\n\n"And when he does not? Snacks at school? In the car?"\n\nYou hear a school bag being turned out: a zip, pencils, one sock. Then it goes quiet.\n\n"Crackers," he says. "Those little packets, with a filling of..." He does not finish. "I put one in there every day."`,
      '結局、三十五の州が、もう一度聞くことに決めました。ただし質問を変えて。この週末、電話は五百人近くにつながります。\n\nあの父親の番号を、もう一度押しました。\n\n「またあなたですか」。驚いた様子はありません。「よくなりましたよ。また何にでもピーナッツバターを塗っています」\n\n「塗らないときは？　学校のおやつとか、車の中とか」\n\nかばんを探る音が聞こえます。ファスナー、鉛筆、靴下が片方。そして、静かになりました。\n\n「クラッカーです」と父親は言いました。「小さな包みの、間に挟んであるやつで……」。最後までは言いませんでした。「毎日一つ、私が入れていたんです」'),
    go('d.cracker', T('「您不可能知道的。」把結果整理出來', '"You could not have known." Then put the results together', '「知りようのないことでした」。そして結果をまとめる')), { mood: 'elegy', show: ['x.study2'], at: LAB }),
    'd.cracker': deduce('single', T('三十五州做了第二次研究（看證物）。某一款預先包裝的花生醬餅乾，病人 43% 吃過，健康的人只有 3%。下一步最該查什麼？', 'Thirty-five states ran a second study (see the exhibit). One make of packaged peanut butter cracker had been eaten by 43% of patients and 3% of healthy people. What should be checked next?', '三十五の州が二つ目の研究を行いました（証拠品参照）。ある包装済みピーナッツバター入りクラッカーを食べていたのは、患者の43％、健康な人では3％。次に調べるべきことは何でしょうか。'), [
      ['flour', '餅乾的麵粉和鹽', 'The flour and salt in the crackers', 'クラッカーの小麦粉と塩'],
      ['paste', '餅乾廠的花生原料，是向誰買的', 'Where the cracker factory buys its peanut paste', 'クラッカー工場が、ピーナッツペーストをどこから買っているか'],
      ['new', '當成另一起疫情，重新編號', 'Treat it as another outbreak and give it a new number', '別の流行として扱い、新しい番号をつける'],
    ], 'paste', T(
      '同一家。餅乾廠的花生糊，和那些大桶，來自喬治亞州同一間工廠。\n\n加拿大從一位病人家裡，拿到一包沒拆過的餅乾，驗出同一株。\n\n原來我們找的從來不是一種食品，是一種原料。它鑽進別人的包裝、別人的名字底下，流到全國每一個書包裡。',
      'The same one. The paste in the crackers and the butter in the big tubs came from one factory in Georgia.\n\nIn Canada an unopened packet from a patient\'s home grew the same strain.\n\nWe had never been looking for a food. We had been looking for an ingredient. It had slipped into other people\'s packets, under other people\'s names, and into school bags all over the country.',
      '同じ所でした。クラッカーのペーストも、あの大きな容器も、ジョージア州の一つの工場から来ていたのです。\n\nカナダでは、患者の家にあった未開封の一包みから同じ株が出ました。\n\n探していたのは食品ではなく、原料だったのです。それは他人の包装に、他人の名前の下に潜り込み、国中の通学かばんへ流れ込んでいました。'), 'n.factory'),
    /* ---------- Act IV: the other people who tested it again ---------- */
    'n.factory': scene(T(
      '喬治亞州，花生田中間的一間工廠。聯邦檢查員進去了兩個多星期，天花板有黴，生花生和成品放在一起。\n\n他們在廠裡擦了一圈，帶回環境樣本。結果傳到會議電話上，你湊近擴音器。\n\n「驗到兩種沙門氏菌。」\n\n有人握拳。\n\n「兩種都不是疫情那一株。」\n\n線路上只剩電流聲。過了一會兒，有人小聲說：「那……工廠是不是沒事了？」',
      `Georgia, a factory among the peanut fields. Federal inspectors are in there for more than two weeks. There is mould on the ceiling, and raw peanuts are kept beside finished goods.\n\nThey swab their way round the building and take the samples away. The results come over the conference line, and you lean in towards the loudspeaker.\n\n"Two kinds of Salmonella."\n\nSomebody makes a fist.\n\n"Neither is the outbreak strain."\n\nNothing but the hum of the line. After a while somebody asks in a small voice: "So... is the factory in the clear?"`,
      'ジョージア州、ピーナッツ畑の中の工場。連邦の検査官は二週間余り通いました。天井にはカビ、生のピーナッツと製品が同じ場所に置かれています。\n\n工場の中を拭き取って回り、環境の検体を持ち帰りました。結果が電話会議に流れ、あなたはスピーカーに身を寄せます。\n\n「サルモネラが二種類出ました」\n\n誰かが拳を握ります。\n\n「どちらも、流行の株ではありません」\n\n回線の雑音だけが残りました。しばらくして、誰かが小声で言います。「じゃあ……工場は、シロなんですか」'),
    go('d.env'), { mood: 'crisis', show: ['x.chain'], at: GEORGIA }),
    'd.env': deduce('single', T('廠房裡沒有擦到疫情菌株。接下來最該做什麼？', 'The swabs did not find the outbreak strain in the building. What should happen next?', '工場の拭き取りでは、流行の株は見つかりませんでした。次に何をすべきでしょうか。'), [
      ['clear', '還工廠清白，改查別家', 'Clear the factory and look elsewhere', '工場の疑いを解き、ほかを調べる'],
      ['swab', '一直擦，擦到找到為止', 'Keep swabbing until it turns up', '見つかるまで拭き取りを続ける'],
      ['paper', '查公司自己的檢驗紀錄和出貨紀錄', 'Go through the company\'s own test results and shipping records', '会社自身の検査記録と出荷記録を調べる'],
    ], 'paper', T(
      '今天擦的是今天的地板，病人吃的是幾個月前的花生醬。而且未開封的桶子已經作證了，地板說什麼都改不了。\n\n廚房的紙帶我們找到桶子。現在輪到工廠的紙說話。',
      'Today\'s swabs tell you about today\'s floor. The patients ate last autumn\'s peanut butter. Besides, the sealed tub has already testified, and nothing the floor says can change that.\n\nPaper in a kitchen led us to the tub. Now it is the turn of the paper in the factory.',
      '今日拭いたのは、今日の床。患者が食べたのは、何か月も前のピーナッツバターです。それに、未開封の容器はもう証言を終えています。床が何を言おうと、覆りません。\n\n厨房の紙が、私たちを容器へ導きました。今度は、工場の紙が話す番です。'), 'n.records'),
    'n.records': scene(T(
      '紀錄送到了。先前例行檢查時，公司沒有提過它們。\n\n你一行一行看下去。這是你每天在寫的那種表格：批號、日期、結果。\n\n沙門氏菌，陽性。重驗，陰性。出貨。\n\n沙門氏菌，陽性。重驗，陰性。出貨。\n\n兩年裡，十二次。有一次的重驗，送去了另一家實驗室。\n\n你想起桶子裡的葡萄乾。你也想起，每一張陽性報告後面，都有一位跟你一樣的檢驗員，在某個晚上認真地寫下結果，以為有人會看。',
      `The records arrive. At earlier routine inspections the company had not mentioned them.\n\nYou go down them line by line. It is the kind of form you fill in every day: lot, date, result.\n\nSalmonella, positive. Retest, negative. Shipped.\n\nSalmonella, positive. Retest, negative. Shipped.\n\nTwelve times in two years. Once, the retest went to a different laboratory.\n\nYou think of the raisins in the tub. And you think that behind every positive report there was somebody like you at a bench, who one evening carefully wrote down the result, believing that somebody would read it.`,
      '記録が届きました。以前の定期検査では、会社が触れなかったものです。\n\n一行ずつ読んでいきます。あなたが毎日書いているのと同じ形の表です。ロット番号、日付、結果。\n\nサルモネラ、陽性。再検査、陰性。出荷。\n\nサルモネラ、陽性。再検査、陰性。出荷。\n\n二年で十二回。再検査が別の検査機関に回されたこともありました。\n\n容器の中のレーズンを思い出します。そして、こうも思いました。陽性の報告書の一枚一枚の向こうに、あなたと同じ検査員がいた。ある晩、誰かが読んでくれると信じて、丁寧に結果を書いた人が。'),
    go('d.retest', T('看著「重驗」兩個字', 'Look at the word RETEST', '「再検査」の文字を見つめる')), { mood: 'crisis', show: ['x.records'], at: GEORGIA }),
    'd.retest': deduce('single', T('你們這兩個月，也一直在「再驗一次」。你們和這家工廠，差別到底在哪裡？', 'For two months you too have been "testing it again". What is the real difference between you and this factory?', 'この二か月、あなたたちも「もう一度、検査を」と言い続けてきました。この工場との本当の違いは、どこにあるのでしょうか。'), [
      ['count', '我們驗的次數比較多', 'We ran more tests', '検査の回数が、こちらのほうが多い'],
      ['skill', '我們的實驗室比較厲害', 'Our laboratory is better', 'こちらの検査室のほうが優秀だ'],
      ['purpose', '我們是為了多知道一點；他們是為了讓已經知道的事消失', 'We did it to know more. They did it to make something they already knew go away', 'こちらは、もっと知るため。あちらは、もう知っていることを消すため'],
    ], 'purpose', T(
      '換一種酵素、挖到桶底、找一桶沒開過的：每一次，我們都準備好接受不想聽的答案，而且舊的結果還留在桌上。\n\n他們每一次都把舊的那張收起來。\n\n後來法院的判決寫得很直接：對驗出細菌的產品反覆重驗，直到得到陰性，然後明知如此仍然出貨。',
      'A different enzyme, the bottom of the tub, a tub nobody had opened: each time we were ready for an answer we did not want, and the earlier result stayed on the table.\n\nEach time, they put the earlier one away.\n\nA court later said it plainly: product that had tested positive was tested again until it came back negative, and was then knowingly shipped.',
      '別の酵素、容器の底、誰も開けていない容器。そのたびに、聞きたくない答えが出る覚悟をしていました。そして前の結果は、机の上に置いたままです。\n\nあちらは毎回、前の一枚をしまい込みました。\n\nのちの判決は、はっきり書いています。陽性となった製品を陰性が出るまで検査し直し、それを知りながら出荷した、と。'), 'n.recall'),
    'n.recall': scene(T(
      '回收清單每天長大。一百項，四百項，一千項。餅乾、冰淇淋、能量棒，連狗餅乾都有，奧勒岡州有一隻狗也驗出了沙門氏菌。\n\n民眾的電話塞爆總機。「我家這罐可以吃嗎？」「我家狗很傷心。」\n\n超市裡，沒有出問題的大品牌也被放回架上，銷量掉了一半。種花生的農民打來，聲音很累：「我的花生跟那家工廠一點關係都沒有。」\n\n新聞室要一句話，今晚播。總機的人都看著你，因為你是這棟樓裡唯一把清單讀完的人。',
      `The recall list grows by the day. A hundred products, four hundred, a thousand. Crackers, ice cream, energy bars, even dog biscuits. In Oregon a dog has tested positive too.\n\nThe switchboard is jammed. "Is this jar of mine all right?" "My dog is heartbroken."\n\nIn the supermarkets people are putting back the big brands that had nothing to do with it, and some have lost half their sales. A peanut farmer rings, sounding very tired. "My peanuts never went near that factory."\n\nThe newsroom wants one sentence for tonight. Everybody at the switchboard looks at you, because you are the only person in the building who has read the whole list.`,
      '回収の一覧は日ごとに伸びていきます。百品目、四百品目、千品目。クラッカー、アイスクリーム、エナジーバー、犬用ビスケットまで。オレゴン州では犬からもサルモネラが出ました。\n\n電話交換台はパンク状態です。「うちのこの瓶は食べても平気？」「うちの犬が落ち込んでいます」\n\nスーパーでは、問題のなかった有名銘柄まで棚に戻され、売り上げが半分に落ちたものもあります。ピーナッツ農家から、疲れきった声で電話が来ました。「うちの豆は、あの工場とは何の関係もないんです」\n\n報道局が、今夜流す一言を求めています。交換台の全員があなたを見ました。一覧を最後まで読んだのは、この建物であなただけだからです。'),
    [
      pick('list', 'd.down', T('「瓶裝的全國品牌不在清單上。含花生醬的零食請先查清單，查不到就先別吃。」', '"The national brands in jars are not on the list. For snacks with peanut butter inside, check the list, and if you cannot tell, leave them for now."', '「瓶入りの全国銘柄は対象外です。ピーナッツバター入りのお菓子は一覧を確かめ、分からなければ今は控えてください」'), { add: { voice: 2 } }),
      pick('all', 'd.down', T('「總之，最近先不要吃任何花生。」', '"To be safe, do not eat anything with peanuts for a while."', '「とにかく、しばらくピーナッツは一切食べないでください」'), { add: { voice: -2 } }),
      pick('refer', 'd.down', T('「請上網看公告。」', '"Please see the notice on the website."', '「ウェブサイトの告知をご覧ください」')),
    ], { mood: 'crisis', show: ['x.recall'], at: ATLANTA }),
    'd.down': deduce('single', T('這家工廠處理的花生，不到全美的 2%。為什麼最後會回收三千九百多項產品？', 'This factory handled less than 2% of the nation\'s peanuts. Why did more than 3,900 products end up being recalled?', 'この工場が扱っていたのは、全米のピーナッツの2％未満。なぜ最終的に三千九百を超える品目が回収されたのでしょうか。'), [
      ['panic', '大家反應過度，亂回收', 'People panicked and recalled things at random', '過剰反応で、手当たり次第に回収した'],
      ['spread', '一批原料賣給許多公司，再做成更多產品；越上游，影響越廣', 'One ingredient goes to many firms and into many more products. The further upstream, the wider it spreads', '一つの原料が多くの会社に売られ、さらに多くの製品になる。上流であるほど、影響は広い'],
      ['grow', '細菌會在餅乾之間互相傳染', 'The bacteria spread from one cracker to another', '細菌がクラッカーからクラッカーへうつった'],
    ], 'spread', T(
      '比例小，不代表影響小。一桶花生糊可以變成一萬包餅乾，每一包都印著別人的名字。\n\n要是當初有哪一天，有人看著那張陽性報告說「停」，要回收的只有一批。',
      'A small share is not a small effect. One drum of paste becomes ten thousand packets of crackers, each with somebody else\'s name on it.\n\nIf on any one of those days somebody had looked at the positive report and said "stop", there would have been one lot to recall.',
      '割合が小さいからといって、影響まで小さいとは限りません。一樽のペーストが一万包みのクラッカーになり、その一つひとつに他人の名前が印刷されます。\n\nもし、いつか一度でも、誰かが陽性の報告書を見て「止めよう」と言っていたら、回収するのは一つのロットだけで済みました。'), 'n.mother'),
    'n.mother': scene(T(
      '你媽打來，台灣的早上九點，你的晚上七點。\n\n「新聞說美國的花生醬有毒，」她說，「衛生署查過了，那家沒有進口。可是我在大賣場買的美國餅乾，店家說先下架。你在那邊，到底有沒有吃？」\n\n「沒有，媽。」\n\n「那個綠色的還有沒有？」\n\n「還有，在培養箱上面。」\n\n「過期了沒？過期就不靈了喔。」她停了一下，聲音變小，「啊你阿嬤問，她每天早上那個花生湯，還可不可以喝？」',
      `Your mother rings. It is nine in the morning in Taiwan and seven in the evening for you.\n\n"They say on the news that American peanut butter is poisoned," she says. "The health department checked, and that company's was never imported. But the American biscuits I bought at the warehouse store have been taken off the shelf to be safe. You are over there. Have you been eating it?"\n\n"No, Mum."\n\n"Have you still got the green packet?"\n\n"Yes. On top of the incubator."\n\n"Is it out of date? It stops working if it is out of date." A pause, and her voice drops. "Your grandmother wants to know if she can still have her peanut soup in the morning."`,
      '母から電話です。台湾は朝の九時、こちらは夜の七時。\n\n「ニュースでね、アメリカのピーナッツバターに毒があるって」と母。「衛生署が調べて、あの会社のは輸入されてないそうよ。でも大型スーパーで買ったアメリカのビスケット、念のため棚から下げたって。あなた、そっちで食べてないでしょうね」\n\n「食べてないよ」\n\n「あの緑のはまだある？」\n\n「あるよ。培養器の上に」\n\n「期限は切れてない？　切れたら効かないのよ」。少し間があって、声が小さくなりました。「それでね、おばあちゃんが聞いてるの。毎朝の花生湯（ピーナッツの甘いスープ）、飲んでもいいのって」'),
    [
      pick('soup', 'n.hearing', T('「可以，那是自己煮滾的。叫阿嬤慢慢喝，餅乾先看公告。」', '"Yes. She boils it herself. Tell her to enjoy it. For the biscuits, check the notice."', '「いいよ。自分でしっかり煮立ててるんだから。ゆっくり飲んでって伝えて。ビスケットは告知を見てね」'), { add: { voice: 1 } }),
      pick('ban', 'n.hearing', T('「都先不要吃啦，花生的都不要。」', '"Just stop all of it. Nothing with peanuts."', '「もう全部やめておいて。ピーナッツは全部」'), { add: { voice: -1 } }),
      pick('busy', 'n.hearing', T('「媽我在忙，晚點打給你。」', '"Mum, I am busy. I will ring you later."', '「お母さん、今忙しいから、後でかけ直す」')),
    ], { mood: 'calm', at: LAB }),
    /* ---------- Act V: who answers for it ---------- */
    'n.hearing': scene(T(
      '2 月 11 日，國會。全實驗室圍著一台小電視。\n\n公司內部的電子郵件被念出來。產品第二次檢驗過關，負責人回信給廠長：「那就放行吧。」另一封，又驗出沙門氏菌：「這種事，我大概每個星期都要來一次。」\n\n有議員舉起一個透明罐子，裡面是這家工廠的產品，外面纏著犯罪現場的封鎖線，問他敢不敢吃。\n\n他引用憲法，拒絕回答。\n\n接著是家屬。一個失去母親的人，說得很慢。\n\n實驗室裡沒有人動。培養箱嗡嗡地響。',
      `11 February, Congress. The whole laboratory stands round a small television.\n\nInternal emails are read into the record. A product had passed its second test, and the head of the company wrote to his plant manager: "Turn them loose." In another, Salmonella had been found again: "I go thru this about once a week."\n\nA member of Congress holds up a clear jar of the factory's products, wrapped in crime-scene tape, and asks whether he would care to eat some.\n\nHe cites the constitution and declines to answer.\n\nThen the families. Somebody who has lost a mother speaks, very slowly.\n\nNobody in the laboratory moves. The incubators hum.`,
      '2月11日、連邦議会。検査室の全員が、小さなテレビを囲みます。\n\n社内のメールが読み上げられました。二度目の検査に通った製品について、社長が工場長に送った返事。「なら、出してしまえ」。別の一通では、またサルモネラが出ています。「こんなことは、週に一度はある」\n\n議員の一人が、透明な瓶を掲げました。中身はこの工場の製品、外側には事件現場の規制テープ。食べてみる気はあるか、と尋ねます。\n\n社長は憲法を引き、答えるのを拒みました。\n\nそして、遺族です。母親を亡くした人が、とてもゆっくり話しました。\n\n検査室では誰も動きません。培養器だけが、うなっています。'),
    go('n.letter', T('把電視關掉，回到實驗桌', 'Turn off the television and go back to the bench', 'テレビを消し、実験台に戻る')), { mood: 'elegy', at: CAPITOL }),
    'n.letter': scene(T(
      '疫情在春天結束：七百一十四人，四十六個州，感染可能促成九個人的死亡。\n\n公司破產了。2011 年，美國修了食品安全的法律，政府第一次可以下令回收，業者得先想好怎麼預防。\n\n2014 年，陪審團判定有罪。2015 年，負責人被判二十八年。起訴書裡沒有那九個人，罪名是詐欺，是把明知有問題的食品賣出去。\n\n那天晚上，你收到一封北方來的信。沒有署名，只有一句話：「我們換了新的烤麵包機。每一張進貨單，我都還留著。」',
      `The outbreak ended in spring: 714 people in forty-six states, and nine deaths to which the infection may have contributed.\n\nThe company went bankrupt. In 2011 the United States changed its food safety law. For the first time the government could order a recall, and firms had to plan in advance how to prevent harm.\n\nIn 2014 a jury found the accused guilty. In 2015 the head of the company was sentenced to twenty-eight years. The nine were not in the indictment. The charges were fraud, and selling food known to be bad.\n\nThat evening you have a letter from the north. It is unsigned, and it says only this: "We have a new toaster. I still keep every delivery note."`,
      '流行は春に終わりました。四十六州で七百十四人。感染が一因となった可能性のある死亡は、九人。\n\n会社は破産しました。2011年、米国は食品安全の法律を改めます。政府が初めて回収を命じられるようになり、事業者は予防の計画をあらかじめ立てることになりました。\n\n2014年、陪審は有罪と評決。2015年、社長に懲役二十八年が言い渡されました。起訴状に、九人のことは書かれていません。罪名は詐欺、そして問題があると知りながら食品を売ったことでした。\n\nその晩、北から手紙が届きました。署名はなく、書いてあるのは一行だけ。「新しいトースターが来ました。納品書は、今も全部とってあります」'),
    go('n.taichung', T('十一年後', 'Eleven years later', '十一年後')), { mood: 'elegy', show: ['x.after'], at: COURT }),
    'n.taichung': scene(T(
      '2026 年 3 月，台中。你回台灣很久了，在一家民間檢驗公司當主管。培養箱上還是放著綠色餅乾，新的，你每年換。\n\n清明節前兩週，全台灣的花生粉都在趕工。一家老客戶送驗的花生粉，長出了沙門氏菌。\n\n對方的電話來得很快，很客氣：「老師，我們廠做了三十年，從來沒出過事。會不會是取樣的問題？您幫我們再驗一次嘛。」\n\n年輕的檢驗員站在你旁邊，手上拿著報告，還沒蓋章。「其實，」對方又說，「別家說兩天就可以給我陰性的。」',
      `March 2026, Taichung. You came home to Taiwan long ago and run the bench at a private testing company. There is still a green packet on the incubator, a fresh one. You change it every year.\n\nIt is two weeks before the Qingming festival, and every maker of ground peanut on the island is working overtime. A sample from an old client has grown Salmonella.\n\nThe call comes quickly and is very polite. "We have been making this for thirty years and never had any trouble. Could it be the way the sample was taken? Do test it again for us."\n\nA young analyst stands beside you with the report, not yet stamped. "Actually," the voice goes on, "another laboratory says it can give me a negative in two days."`,
      '2026年3月、台中。台湾に戻って久しく、今は民間の検査会社で責任者をしています。培養器の上には、今も緑色のスナック菓子。新しいものです。毎年、取り替えています。\n\n清明節まで二週間。台湾中のピーナッツ粉の工場が、残業に追われています。古い得意先が検査に出したピーナッツ粉から、サルモネラが生えました。\n\n電話はすぐに来ました。とても丁寧です。「先生、うちは三十年やってきて、一度も問題を起こしていません。採り方のせいじゃないでしょうか。もう一度、検査してくださいよ」\n\n若い検査員が、まだ判を押していない報告書を手に、隣に立っています。「実はですね」と相手は続けました。「よそは、二日で陰性を出せると言うんですよ」'),
    [
      pick('stamp', 'n.gate', T('「陽性就是陽性，這張先蓋章。請您今天就停止出貨，通報衛生局。」', '"A positive is a positive, and this one gets its stamp. Please stop shipping today and notify the health bureau."', '「陽性は陽性です。この報告書にはまず判を押します。今日のうちに出荷を止めて、衛生局に通報してください」'), { add: { proof: 1 } }),
      pick('more', 'n.gate', T('「可以再驗，驗前後幾批，看範圍多大。但這一張不會消失。」', '"We can test again: the lots before and after, to see how far it goes. But this one will not disappear."', '「検査はします。前後のロットを、どこまで広がっているか知るために。でも、この一枚は消えません」'), { add: { proof: 1, voice: 1 } }),
      pick('retry', 'e.again', T('「老客戶了……那就再驗一次看看，報告先不要蓋。」', '"Well, you are an old client... We will run it once more and see. Hold the stamp for now."', '「長いお付き合いですしね……では、もう一度だけ。判は押さずにおきましょう」')),
    ], { mood: 'tension', at: TAICHUNG }),
    'n.gate': scene(T(
      '對方沉默了很久，最後說：「我知道了。」那天下午，工廠停機，衛生局的車開了進去。有一批貨沒有出去，就這樣，新聞都沒有報。\n\n清明節，全家圍著圓桌。高麗菜、豆干、蛋皮、香菜，中間一大碗花生粉。\n\n你媽把餅皮遞給你。「這花生粉哪裡買的？」你問。\n\n全家停下筷子看你。你媽說：「你看，又來了。」\n\n阿嬤的位子空著，她愛喝的花生湯，還是煮了一碗放在那裡。窗外下著小雨。',
      `The line was silent for a long time. Then: "I understand." That afternoon the factory stopped its machines, and a car from the health bureau drove in. One lot did not go out. That was all. It never made the news.\n\nAt Qingming the family sits round the table. Cabbage, dried tofu, strips of egg, coriander, and in the middle a large bowl of ground peanut.\n\nYour mother hands you a sheet of thin pastry. "Where did you buy the peanut?" you ask.\n\nEverybody stops and looks at you. "There," says your mother. "It has started again."\n\nYour grandmother's chair is empty. They have made her a bowl of peanut soup all the same, and set it at her place. Outside it is raining lightly.`,
      '電話の向こうは長いこと黙り、やがて言いました。「分かりました」。その日の午後、工場は機械を止め、衛生局の車が入っていきました。一つのロットが出荷されなかった。それだけのことで、ニュースにもなりませんでした。\n\n清明節、家族が丸い食卓を囲みます。キャベツ、押し豆腐、錦糸卵、香菜。真ん中には、ピーナッツ粉の大きな鉢。\n\n母が薄い皮を渡してくれました。「このピーナッツ粉、どこで買ったの？」\n\n全員の箸が止まり、あなたを見ます。母が言いました。「ほら、また始まった」\n\nおばあちゃんの席は空いています。好きだった花生湯は今年も作られ、その席に一杯置かれています。窓の外は小雨です。'),
    [
      // one door on screen, five sets of conditions behind it: exactly one of them is ever open
      pick('bottom', 'e.bottom', DOOR, { requires: [gte('proof', 7), gte('voice', 4), gte('cook', 2)] }),
      pick('plain', 'e.positive', DOOR, { requires: [gte('proof', 7), gte('voice', 4), lt('cook', 2)] }),
      pick('shelf', 'e.shelf', DOOR, { requires: [gte('proof', 7), lt('voice', 4)] }),
      pick('soft', 'e.maybe', DOOR, { requires: [lt('proof', 7), gte('voice', 4)] }),
      pick('dim', 'e.shelf', DOOR, { requires: [lt('proof', 7), lt('voice', 4)] }),
    ], { mood: 'calm', at: TAICHUNG }),
    /* ---------- Endings ---------- */
    'e.bottom': ending('e.bottom', 'triumphant', T('桶底', 'The Bottom of the Tub', '容器の底'), T(
      '你想起那個桶子。你一直挖到沒有湯匙到過的地方，不是為了抓誰，是因為有個人問了你一句：「是我嗎？」\n\n疫情報告裡不會寫這件事。它只寫：已開封容器，陽性。可是你知道，那天的第二份檢體，是為了一位廚師取的。\n\n後來你教新人，說的都是同一段話：「再驗一次之前，先問自己，你想知道什麼。如果你只想聽到某一個答案，就不要驗。」\n\n你把花生粉撒上去，很多，捲緊，咬下去。很香。\n\n你媽看著你：「所以可以吃喔？」全家才動筷子。',
      `You think of that tub. You dug down to where no spoon had been, and it was not to catch anybody. It was because somebody had asked you: "Was it me?"\n\nThe outbreak report does not say so. It says: opened container, positive. But you know that the second sample that day was taken for a cook.\n\nYou have told every newcomer the same thing since. "Before you test it again, ask yourself what you want to know. If there is only one answer you are willing to hear, do not run the test."\n\nYou scatter the peanut, a great deal of it, roll the wrap tight and take a bite. It smells wonderful.\n\nYour mother is watching you. "So it is all right, then?" Only now does everybody begin to eat.`,
      'あの容器を思い出します。スプーンの届かない所まで掘ったのは、誰かを捕まえるためではありません。「私でしょうか」と、尋ねた人がいたからです。\n\n報告書には書かれていません。あるのは「開封済み容器、陽性」だけ。けれどあなたは知っています。あの日の二つ目の検体は、一人の調理師のために採ったものでした。\n\nその後、新人にはいつも同じ話をしてきました。「もう一度検査する前に、何を知りたいのか、自分に聞いてごらん。聞きたい答えが一つしかないなら、検査してはいけない」\n\nピーナッツ粉をたっぷり振り、きつく巻いて、かじりつきます。いい香りです。\n\n母があなたを見ています。「じゃあ、食べていいのね？」。それでようやく、みんなが箸を動かしました。'), [fx('clusterDetectionDays', -4), fx('trust', 5)]),
    'e.positive': ending('e.positive', 'triumphant', T('陽性就是陽性', 'A Positive Is a Positive', '陽性は陽性'), T(
      '三間廚房的紙、一桶沒開過的花生醬、一包沒拆過的餅乾。你們一步一步往上走，每一步都留著前一步的結果。該說的時候，你們也說了，連不知道的部分一起。\n\n年輕的檢驗員後來問你：「如果第二次真的是陰性呢？」\n\n「那就有兩張報告，」你說，「一張陽性，一張陰性。兩張都給人家看。」\n\n你撒上花生粉，捲起來，咬了一口。你媽問好不好吃，你說好吃。\n\n「要不要再吃一個？」\n\n再一次。這種的，可以。',
      `The paper of three kitchens, a tub nobody had opened, a packet nobody had torn. You climbed step by step, and at each step you kept the result of the one before. And when it was time to speak you spoke, including about what you did not know.\n\nThe young analyst asks you later: "What if the second one really had been negative?"\n\n"Then there are two reports," you say. "One positive, one negative. And people get to see both."\n\nYou scatter the peanut, roll the wrap and take a bite. Your mother asks whether it is good. It is.\n\n"Will you have another?"\n\nOnce again. This kind is allowed.`,
      '三つの厨房の紙、誰も開けていない容器、誰も破っていない一包み。一段ずつ上り、そのたびに前の段の結果を残してきました。言うべきときには言いました。分からないことも含めて。\n\n若い検査員が、あとで尋ねます。「二回目が本当に陰性だったら、どうするんですか」\n\n「報告書が二枚になるだけだよ」とあなた。「陽性が一枚、陰性が一枚。どちらも見てもらう」\n\nピーナッツ粉を振り、巻いて、一口。おいしいかと母が聞き、おいしいと答えました。\n\n「もう一つ食べる？」\n\nもう一度。こういうのなら、いいのです。'), [fx('clusterDetectionDays', -4), fx('trust', 5)]),
    'e.shelf': ending('e.shelf', 'bittersweet', T('放回架上的那一罐', 'The Jar Put Back on the Shelf', '棚に戻された一瓶'), T(
      '最後還是找到了。工廠關了，判決下來了，教科書上寫得清清楚楚。\n\n只是那年冬天，有些廚房晚了幾天才知道。有些人從此不買花生醬，不管哪一牌。有些什麼錯都沒有的農民，賠了一季。\n\n你媽把花生粉推過來，又縮回去：「你以前不是說，花生都不要吃？」\n\n你想了想，那年你在電話裡說過的話，大概只有她一個人，記了十七年。\n\n「這個可以，」你說，「我那時候沒講清楚。」',
      `It was found in the end. The factory closed, the judgments came down, and the textbooks set it all out clearly.\n\nOnly, that winter, some kitchens heard a few days late. Some people never bought peanut butter again, whatever the brand. Some farmers who had done nothing wrong lost a season.\n\nYour mother pushes the ground peanut towards you, and then draws it back. "Didn't you say we were not to eat peanuts?"\n\nYou think about it. What was said on the telephone and on the news that year, she is probably the only one to have remembered for seventeen years.\n\n"This is fine," you say. "I did not explain it properly at the time."`,
      '最後には見つかりました。工場は閉まり、判決が下り、教科書にもはっきり書かれています。\n\nただ、あの冬、知らせが数日遅れた厨房がありました。どの銘柄であれ、二度とピーナッツバターを買わなくなった人がいます。何も悪くないのに、一季分を失った農家もいました。\n\n母がピーナッツ粉を押し出し、また引っ込めました。「ピーナッツは食べるなって、昔言ってなかった？」\n\n考えてみます。あの年の電話やニュースの言葉を、十七年も覚えていたのは、たぶん母だけでしょう。\n\n「これは大丈夫」とあなたは言いました。「あのとき、ちゃんと説明しなかったんだ」'), [fx('clusterDetectionDays', -2), fx('trust', -2)]),
    'e.maybe': ending('e.maybe', 'pyrrhic', T('應該是吧', 'Probably', 'たぶん、そう'), T(
      '你們說得很早，也很誠懇，機構都停用了。可是接下來的每一天，都有人問：你們確定嗎？\n\n公司的律師問，記者問，連你自己半夜也問。因為有些紙沒有翻完，有些地方沒有挖到底。最後替你們補上證據的，是別的州。\n\n這一次是對的。你知道，那裡面有一部分是運氣。\n\n「好吃嗎？」你媽問。\n\n「應該是。」你說。她看了你一眼，把花生粉的袋子翻過來，把製造商的電話念給你聽。她比你還清楚，你晚上會睡不著。',
      `You spoke early and honestly, and the institutions stopped serving it. But every day after that somebody asked: are you sure?\n\nThe company's lawyers asked. Reporters asked. In the middle of the night you asked yourself. Some of the paper had not been read to the end, and some of the digging had stopped short. In the end it was other states that filled in the evidence for you.\n\nThis time it was right. You know that a part of that was luck.\n\n"Is it good?" asks your mother.\n\n"Probably," you say. She gives you a look, turns over the bag of ground peanut and reads you the manufacturer's telephone number. She knows better than you do that otherwise you will not sleep.`,
      '早く、誠実に伝えたので、施設は使用を止めました。けれどそれから毎日、誰かが聞いてきます。確かなんですか、と。\n\n会社の弁護士が聞き、記者が聞き、真夜中にはあなた自身が聞きました。最後まで読まなかった紙があり、底まで掘らなかった所があったからです。足りない証拠を埋めてくれたのは、ほかの州でした。\n\n今回は当たっていました。その何割かは運だったと、あなたは知っています。\n\n「おいしい？」と母。\n\n「たぶん」とあなた。母はちらりとあなたを見て、ピーナッツ粉の袋を裏返し、製造元の電話番号を読み上げました。そうしないとあなたが眠れないことを、本人よりよく知っているのです。'), [fx('clusterDetectionDays', -1), fx('trust', 1)]),
    'e.again': ending('e.again', 'catastrophic', T('驗到陰性為止', 'Until It Comes Back Negative', '陰性が出るまで'), T(
      '第二次，陰性。對方在電話那頭鬆了一口氣，說下次請你吃飯。\n\n第一張報告還在你的抽屜裡，沒有蓋章。年輕的檢驗員什麼也沒說，只是看了你一眼，然後回去洗試管，洗了很久。\n\n清明節那天，全台灣的圓桌上都有一碗花生粉。\n\n你坐在家裡，沒有人知道為什麼你不吃。手機響了，是區管中心：「請問，你們最近有沒有驗過花生粉？我們這裡有一群人腹瀉。」\n\n你終於知道，那家工廠裡，十二次，每一次是什麼感覺。很普通。就像今天這樣。',
      `The second one is negative. At the other end of the line somebody breathes out and says dinner is on them.\n\nThe first report is still in your drawer, unstamped. The young analyst says nothing, gives you one look and goes back to washing test tubes, for a long time.\n\nOn the day of the festival there is a bowl of ground peanut on round tables all over Taiwan.\n\nYou sit at home, and nobody knows why you are not eating. Your telephone rings. It is the Regional Center. "Have you tested any ground peanut lately? We have a group of people here with diarrhoea."\n\nNow at last you know how it felt in that factory, all twelve times. Quite ordinary. Just like today.`,
      '二回目は、陰性。電話の向こうで相手がほっと息をつき、今度食事をごちそうしますよ、と言いました。\n\n一枚目の報告書は、判のないまま、あなたの引き出しにあります。若い検査員は何も言わず、あなたを一度だけ見て、試験管を洗いに戻りました。ずいぶん長いこと、洗っていました。\n\n清明節の日、台湾中の丸い食卓に、ピーナッツ粉の鉢が並びます。\n\nあなたは家で座っています。なぜ食べないのか、誰も知りません。電話が鳴りました。区管制センターです。「最近、ピーナッツ粉の検査をされましたか。こちらで下痢の人が何人も出ているんです」\n\nようやく分かりました。あの工場の十二回が、一回一回、どんな気持ちだったのか。ごく普通だったのです。今日と同じように。'), [fx('clusterDetectionDays', 3), fx('trust', -6)]),
    'e.timeout': ending('e.timeout', 'grim', T('下一桶', 'The Next Tub', '次の容器'), T(
      '答案後來還是出現了，在別的州，別人的實驗室。他們打開一桶，長出來，當天就公布。\n\n你手上的資料也對，每一張都對。只是還缺一張，你們還在等那一張。\n\n等的那幾天，北方的廚房用完了一桶，從架上抱下新的一桶，打開。餐車照常推出去，一天三次。\n\n後來你回台灣，在實驗室的牆上貼了一張紙。不是什麼名言，只是一個數字：二十六天。\n\n新人問那是什麼。你說：「我們很仔細，仔細了這麼久。」',
      `The answer did come, in another state and another laboratory. They opened a tub, it grew, and they announced it the same day.\n\nYour papers were right too, every one. Only one was missing, and you were waiting for it.\n\nDuring those days of waiting the kitchens in the north finished one tub, lifted down the next, and opened it. The trolley went out as usual, three times a day.\n\nLater, back in Taiwan, you put a sheet of paper on the laboratory wall. It is not a wise saying, only a number: twenty-six days.\n\nNewcomers ask what it is. "We were careful," you say. "For that long."`,
      '答えは、のちに出ました。別の州の、別の検査室で。容器を一つ開け、菌が生え、その日のうちに発表したのです。\n\nあなたの手元の資料も正しいものでした。一枚残らず。ただ、あと一枚が足りず、それを待っていたのです。\n\n待っている間に、北の厨房では容器が一つ空になり、棚から新しいものが下ろされ、ふたが開きました。配膳車はいつもどおり、一日三回出ていきます。\n\nのちに台湾へ戻ったあなたは、検査室の壁に紙を一枚貼りました。名言ではありません。数字が一つだけ。二十六日。\n\n新人に何かと聞かれると、こう答えます。「慎重だったんだよ。これだけの間ね」'), [fx('clusterDetectionDays', 4), fx('trust', -3)]),
  },
  exhibits: {
    'x.pulse': doc(T('釘在實驗桌前的紙', 'The sheet above the bench', '実験台の前に貼った紙'), T(
      '沙門氏菌，鼠傷寒血清型\n11 月 10 日：十三株，十二州\n圖形：資料庫中沒有出現過\n\n全美每年通報約四萬例沙門氏菌感染，鼠傷寒約占已分型的五分之一。\n\n從發病到指紋上傳，中位數十六天。今天看到的，是兩個多星期前的疫情。\n\n只有約百分之三的感染會被檢驗確認並通報。',
      'Salmonella, serotype Typhimurium\n10 November: thirteen isolates, twelve states\nPattern: never before in the database\n\nAbout 40,000 Salmonella infections are reported in the United States each year. Typhimurium makes up about a fifth of those that are typed.\n\nFrom falling ill to the fingerprint being uploaded takes a median of sixteen days. What we see today is the outbreak as it was more than two weeks ago.\n\nOnly about 3% of infections are ever confirmed by a laboratory and reported.',
      'サルモネラ、血清型ネズミチフス菌\n11月10日：十三株、十二州\n模様：データベースに前例なし\n\n米国では毎年およそ四万例のサルモネラ感染が報告される。ネズミチフス菌は、型の分かったもののおよそ五分の一。\n\n発症から指紋の登録まで、中央値で十六日。今日見えているのは、二週間以上前の流行の姿。\n\n検査で確認され報告されるのは、感染のおよそ3％だけ。')),
    'x.food': table(T('發病前七天可能吃過', 'Probably eaten in the seven days before illness', '発症前の七日間に食べたとみられるもの'),
      [T('食物', 'Food', '食品'), T('病人', 'Patients', '患者'), T('一般民眾', 'People in general', '一般の人')],
      [[T('雞肉', 'Chicken', '鶏肉'), '86%', '85%'], [T('花生醬', 'Peanut butter', 'ピーナッツバター'), '77%', '59%']],
      T('一般民眾的數字來自 2006 至 2007 年的飲食調查。', 'The general figures come from a food survey of 2006 to 2007.', '一般の人の数字は、2006〜2007年の食品調査による。')),
    'x.study1': table(T('第一次全國病例對照研究', 'The first national case-control study', '一つ目の全国症例対照研究'),
      [T('吃過', 'Had eaten', '食べたもの'), T('病人（70 人）', 'Patients (70)', '患者（70人）'), T('對照（178 人）', 'Controls (178)', '対照（178人）'), T('勝算比', 'Odds ratio', 'オッズ比')],
      [[T('任何花生醬', 'Any peanut butter', 'ピーナッツバター全般'), '69%', '48%', '2.53'], [T('冷凍雞肉製品', 'Frozen chicken products', '冷凍の鶏肉製品'), '35%', '14%', '4.61']],
      T('沒有任何單一雞肉產品被超過一成的病人吃過。超市販售的全國品牌花生醬，都沒有關聯。', 'No single chicken product had been eaten by more than a tenth of patients. No national supermarket brand of peanut butter was linked.', '鶏肉製品のうち、患者の一割を超える人が食べていた単一の製品はない。スーパーの全国銘柄のピーナッツバターに関連はなかった。')),
    'x.invoices': table(T('三家機構的進貨單（節錄）', 'Delivery notes from three institutions (extract)', '三施設の納品書（抜粋）'),
      [T('安養院', 'Nursing home', '介護施設'), T('長照機構', 'Long-term care home', '長期介護施設'), T('小學', 'Primary school', '小学校')],
      [['CHIX NGT FRZ 10LB', 'Chicken strips, frozen', '-'], ['EGG LIQ PAST', '-', 'Eggs, shell, 15 dz'], ['-', 'Peaches, sliced, tin', 'PCH SLCD #10'], ['PNT BTR CRMY 5LB', 'Peanut butter, creamy, inst.', 'PB 5# TUB'], ['OATS QCK', '-', '-'], ['-', 'Tomato soup base', 'TOM KETCH PKT']],
      T('「-」表示沒有進貨。品項與寫法為示意，真實單據沒有公開；唯一共同的品項與史料相符。', 'A dash means not ordered. The items and abbreviations are illustrative, as the real notes were not published. The one item in common is as recorded.', '「-」は仕入れなし。品目と表記は例示で、実際の伝票は公開されていない。唯一の共通品目は記録のとおり。')),
    'x.map': map(T('誰家的廚房有這款花生醬？', 'Whose kitchens had this peanut butter?', 'このピーナッツバターがあった厨房は？'), [45.8, -95], 330, [
      [46.88, -96.79, 'site', T('經銷倉庫：有配送這款花生醬', 'Depot: carries this peanut butter', '配送倉庫：このピーナッツバターを扱う')],
      [46.9, -95, 'case', T('北部的機構：有人生病（位置為示意）', 'Institutions in the north: patients (positions illustrative)', '北部の施設：患者あり（位置は例示）')],
      [46.36, -94.2, 'case'], [47.5, -94.9, 'case'], [47.8, -96.6, 'case'],
      [44.95, -93.1, 'control', T('雙子城一帶：另一個倉庫，沒有這款，機構也沒有病例', 'The Twin Cities: another depot, no such product, no cases in institutions', 'ミネアポリス・セントポール一帯：別の倉庫、取り扱いなし、施設の患者なし')],
    ]),
    'x.bench': doc(T('工作日誌：為什麼花生醬很難驗', 'Bench notes: why peanut butter is hard to test', '作業記録：ピーナッツバターの検査が難しい理由'), T(
      '一、又油又乾，沙門氏菌不太會繁殖，卻可以活非常久。\n\n二、脂肪會保護它。在這種食品裡，加熱到攝氏九十度，它還能撐五十分鐘。\n\n三、烘焙花生的溫度足以殺菌。所以問題多半出在烘焙不足，或烘完之後又被弄髒。\n\n四、分布不均。一匙沒有，不代表整桶沒有。',
      'One. It is oily and dry. Salmonella hardly grows in it, and survives for a very long time.\n\nTwo. Fat protects it. In food like this it can withstand 90 degrees Celsius for fifty minutes.\n\nThree. Roasting peanuts is hot enough to kill it. So the trouble usually lies in too little roasting, or in something getting in afterwards.\n\nFour. It is unevenly spread. None in one spoonful does not mean none in the tub.',
      '一、油分が多く乾いている。サルモネラはほとんど増えないが、とても長く生き延びる。\n\n二、脂肪が菌を守る。この種の食品の中では、摂氏九十度でも五十分耐える。\n\n三、ピーナッツの焙煎温度は殺菌に足りる。だから原因の多くは、焙煎不足か、焙煎後の汚染。\n\n四、分布にむらがある。一匙にいなくても、容器にいないとはいえない。')),
    'x.sealed': table(T('桶子能說什麼', 'What a tub can tell you', '容器が語れること'),
      [T('容器', 'Container', '容器'), T('結果', 'Result', '結果'), T('意思', 'Meaning', '意味')],
      [[T('明尼蘇達州，已開封', 'Minnesota, opened', 'ミネソタ州、開封済み'), T('疫情菌株', 'Outbreak strain', '流行の株'), T('和疫情有關', 'Belongs to the outbreak', '流行と関係がある')],
        [T('康乃狄克州，未開封', 'Connecticut, unopened', 'コネティカット州、未開封'), T('疫情菌株', 'Outbreak strain', '流行の株'), T('出廠前就有', 'There before it left the factory', '出荷前からいた')],
        [T('北達科他州經銷商，未開封', 'North Dakota distributor, unopened', 'ノースダコタ州の業者、未開封'), T('另一種沙門氏菌', 'A different Salmonella', '別のサルモネラ'), T('工廠的問題可能不只一種', 'The factory may have more than one problem', '工場の問題は一つではないかもしれない')]]),
    'x.study2': table(T('第二次全國病例對照研究', 'The second national case-control study', '二つ目の全国症例対照研究'),
      [T('預先包裝的花生醬餅乾', 'Packaged peanut butter crackers', '包装済みピーナッツバター入りクラッカー'), T('病人（93 人）', 'Patients (93)', '患者（93人）'), T('對照（399 人）', 'Controls (399)', '対照（399人）'), T('勝算比', 'Odds ratio', 'オッズ比')],
      [[T('任何一款', 'Any make', '全体'), '73%', '17%', '12.25'], [T('甲款', 'Make A', 'A製品'), '43%', '3%', '29.68'], [T('乙款', 'Make B', 'B製品'), '20%', '4%', '5.38']],
      T('甲、乙兩款由同一家工廠製造。這是當時的初步分析，最終論文的數字較低，方向相同。', 'Makes A and B came from one factory. This was the early analysis. The final paper has lower figures and the same direction.', 'A・Bは同じ工場の製品。当時の速報値で、最終論文の数字はこれより低いが、方向は同じ。')),
    'x.chain': links(T('從一間工廠出發', 'Starting from one factory', '一つの工場から'), [
      ['plant', 'place', T('喬治亞州的花生工廠', 'Peanut factory, Georgia', 'ジョージア州のピーナッツ工場')],
      ['tub', 'event', T('機構用大桶花生醬', 'Institutional tubs', '業務用の大きな容器')],
      ['paste', 'event', T('花生糊（原料）', 'Peanut paste (ingredient)', 'ピーナッツペースト（原料）')],
      ['homes', 'case', T('安養院、學校', 'Nursing homes, schools', '介護施設、学校')],
      ['cracker', 'place', T('餅乾廠', 'Cracker factory', 'クラッカー工場')],
      ['other', 'place', T('數百家食品公司', 'Hundreds of food firms', '数百の食品会社')],
      ['kids', 'case', T('全國各地的病人', 'Patients across the country', '全国の患者')],
      ['dog', 'case', T('一隻奧勒岡州的狗', 'A dog in Oregon', 'オレゴン州の犬')],
    ], [['plant', 'tub'], ['plant', 'paste'], ['tub', 'homes'], ['paste', 'cracker'], ['paste', 'other'], ['cracker', 'kids'], ['other', 'kids'], ['other', 'dog']]),
    'x.records': table(T('公司檢驗紀錄的樣子', 'The shape of the company\'s records', '会社の検査記録の形'),
      [T('第一次檢驗', 'First test', '最初の検査'), T('接著', 'Then', 'その後'), T('結果', 'Outcome', '結末')],
      [[T('沙門氏菌，陽性', 'Salmonella, positive', 'サルモネラ、陽性'), T('重驗：陰性', 'Retest: negative', '再検査：陰性'), T('出貨', 'Shipped', '出荷')]],
      T('聯邦檢查報告記載，2007 年 6 月至 2008 年 9 月共 12 次。逐批內容未列出。', 'The federal inspection report lists twelve such instances between June 2007 and September 2008. They are not itemised here.', '連邦の検査報告書によれば、2007年6月から2008年9月までに12回。個々の内訳はここには載せていない。')),
    'x.recall': table(T('回收清單，一天比一天長', 'The recall list, longer every day', '日ごとに伸びる回収一覧'),
      [T('日期', 'Date', '日付'), T('已回收的產品', 'Products recalled', '回収された製品')],
      [[T('2009 年 1 月 28 日', '28 January 2009', '2009年1月28日'), T('至少 431 項', 'At least 431', '少なくとも431')], [T('2 月 11 日', '11 February', '2月11日'), T('約 1,800 項', 'About 1,800', '約1,800')], [T('4 月 29 日', '29 April', '4月29日'), T('3,918 項', '3,918', '3,918')]],
      T('沒有出問題的品牌也受波及。疫情初期，全美花生醬銷售約下降四分之一，大約四個月後恢復。', 'Brands with nothing wrong suffered too. Sales of peanut butter overall fell by about a quarter at first, and recovered after some four months.', '問題のない銘柄も打撃を受けた。当初、全体の売り上げは約四分の一減り、四か月ほどで回復した。')),
    'x.after': timeline(T('很慢的那一部分', 'The slow part', 'ゆっくり進んだこと'), [
      [T('2009 年 2 月', 'February 2009', '2009年2月'), T('國會聽證。公司聲請破產。', 'Hearing in Congress. The company files for bankruptcy.', '議会の公聴会。会社が破産を申請。')],
      [T('2011 年 1 月', 'January 2011', '2011年1月'), T('食品安全現代化法生效，政府取得命令回收的權力。', 'A new food safety law gives the government power to order recalls.', '食品安全の新しい法律が成立し、政府が回収を命じられるようになる。')],
      [T('2014 年 9 月', 'September 2014', '2014年9月'), T('三名被告經陪審團判定有罪。', 'A jury finds three defendants guilty.', '陪審が被告三人を有罪と評決。')],
      [T('2015 年 9 月', 'September 2015', '2015年9月'), T('負責人判處二十八年徒刑。', 'The head of the company is sentenced to twenty-eight years.', '社長に懲役二十八年。')],
      [T('2025 年 8 月', 'August 2025', '2025年8月'), T('上訴法院再次駁回，維持原判。', 'An appeal court turns down a further challenge. The sentence stands.', '控訴裁判所が再度の申し立てを退け、刑は維持される。')],
    ]),
  },
  debrief: {
    history: T(
      '2008 年 9 月至 2009 年 3 月，美國 46 州有 714 人感染同一株鼠傷寒沙門氏菌，加拿大另有一例。166 人住院，感染可能促成 9 人死亡。病人年齡中位數 16 歲。\n\n全國病例對照研究同時指向花生醬與冷凍雞肉。突破來自明尼蘇達州：兩家長照機構與一所小學的菜單與進貨發票，唯一共同的食物是一款只供應機構的花生醬。州實驗室在已開封的桶子裡驗出沙門氏菌，康乃狄克州再從未開封的桶子驗出疫情菌株。第二次研究則指向預先包裝的花生醬餅乾。\n\n兩條線都通往喬治亞州的一間工廠。紀錄顯示，2007 至 2008 年有 12 次產品驗出沙門氏菌，重驗陰性後仍然出貨。最終回收 3,918 項產品。負責人 2015 年被判 28 年徒刑，起訴罪名不包括造成疾病或死亡。',
      'From September 2008 to March 2009, 714 people in 46 US states were infected with one strain of Salmonella Typhimurium, and one more in Canada. 166 were taken to hospital, and the infection may have contributed to nine deaths. The median age of the patients was 16.\n\nA national case-control study pointed to peanut butter and to frozen chicken at the same time. The breakthrough came in Minnesota. In the menus and delivery invoices of two long-term care homes and a primary school, the only food in common was a peanut butter sold only to institutions. The state laboratory found Salmonella in an opened tub, and Connecticut then found the outbreak strain in an unopened one. A second study pointed to packaged peanut butter crackers.\n\nBoth trails led to one factory in Georgia. Its records showed twelve occasions in 2007 and 2008 when product tested positive for Salmonella and was shipped after a negative retest. In the end 3,918 products were recalled. The head of the company was sentenced to 28 years in 2015. The charges did not include causing illness or death.',
      '2008年9月から2009年3月にかけて、米国の46州で714人が、同じ株のネズミチフス菌に感染しました。カナダでも1人。166人が入院し、9人の死亡に感染が関わった可能性があります。患者の年齢の中央値は16歳でした。\n\n全国の症例対照研究は、ピーナッツバターと冷凍鶏肉を同時に指しました。突破口はミネソタ州です。二つの長期介護施設と一つの小学校の献立表と納品書で、唯一共通していた食品が、施設向けにだけ売られるピーナッツバターでした。州の検査室が開封済みの容器からサルモネラを検出し、続いてコネティカット州が、未開封の容器から流行の株を検出しました。二つ目の研究は、包装済みのピーナッツバター入りクラッカーを指しました。\n\nどちらの道も、ジョージア州の一つの工場に通じていました。記録によれば、2007年から2008年にかけて12回、サルモネラ陽性となった製品が、再検査で陰性になった後に出荷されていました。最終的に3,918品目が回収されました。社長は2015年に懲役28年の判決を受けましたが、起訴内容に、病気や死亡を引き起こしたことは含まれていません。'),
    lessons: [
      T('確認過的陽性就是有效的。食品中的細菌分布不均，後來的陰性不能抵銷先前的陽性。', 'A confirmed positive is valid. Bacteria are unevenly spread in food, and a later negative does not cancel an earlier positive.', '確認された陽性は有効です。食品中の細菌の分布にはむらがあり、後の陰性で先の陽性を打ち消すことはできません。'),
      T('機構的菜單與進貨單，能回答病人答不出來的問題。', 'The menus and invoices of an institution can answer what its patients cannot.', '施設の献立表と納品書は、患者に答えられない問いに答えてくれます。'),
      T('開封的容器說明「有關」，未開封的容器才說明「什麼時候」。', 'An opened container shows a link. Only an unopened one shows when it got in.', '開封済みの容器が示すのは関連まで。いつ入ったかを示せるのは、未開封の容器だけです。'),
      T('原料污染會躲在別人的品牌底下。問不出牌子時，要改問「還做成了什麼」。', 'A contaminated ingredient hides under other people\'s brands. When no brand emerges, ask what else it was made into.', '汚染された原料は、他人の銘柄の下に隠れます。銘柄が出てこなければ、ほかに何に使われたかを尋ねましょう。'),
      T('台灣的《食品安全衛生管理法》第 7 條規定，業者發現產品有危害衛生安全之虞時，應主動停止製造、販賣並回收，同時通報地方主管機關。', 'Under Article 7 of Taiwan\'s food safety act, a business that finds its product may be a danger to health must stop making and selling it, recall it, and notify the local authority.', '台湾の食品安全衛生管理法第7条は、製品に衛生上の危害のおそれがあると知った事業者に、製造・販売の停止と回収、地方当局への通報を義務づけています。'),
    ],
    sources: [
      'CDC. Multistate outbreak of Salmonella infections associated with peanut butter and peanut butter-containing products, United States, 2008-2009. MMWR 2009;58:85-90.',
      'CDC. Investigation information for outbreak of Salmonella Typhimurium infections, 2008-2009 (final update).',
      'Cavallaro E, et al. Salmonella Typhimurium infections associated with peanut products. N Engl J Med 2011;365:601-610 (abstract).',
      'CIDRAP. Nursing home cases were key in Minnesota Salmonella probe. 2009.',
      'US FDA. Guidance for industry: testing for Salmonella species in human foods and direct-human-contact animal foods. 2012.',
      'US House of Representatives, Committee on Energy and Commerce. The Salmonella outbreak: the continued failure to protect the food supply. Hearing, 11 February 2009.',
      'US Department of Justice. Press releases on the peanut company sentences, September and October 2015.',
      'USDA Economic Research Service. Peanut outlook: impacts of the 2008-09 foodborne illness outbreak. 2010.',
      'Department of Health, Taiwan. Press release, 20 January 2009.',
    ],
    dramatized: T(
      '玩家、廚師、病人家屬的電話、實驗室的對話、北方來的信都是創作，沒有資料顯示有台灣籍檢驗員參與。兩位流行病學家一念一找比對發票，以及從桶底另外取樣，有報導可據；「腹瀉小隊」確有其隊，T 恤是遊戲加的；進貨單的品項與寫法、機構在地圖上的位置是示意。時鐘把調查壓縮成二十六天，玩家的選擇會改變順序與日期，史實是 2008 年 12 月 22 日接獲通報、2009 年 1 月 9 日公布。主管機關的重驗指引是疫情之後才發布的。2026 年台中的客戶、花生粉與後續全是虛構，沒有影射任何廠商，也不是真實事件。公司、品牌、機構與被告一律不具名；電子郵件引自國會公布的內容，中文與日文是遊戲的翻譯。',
      'The player, the cook, the father on the telephone, the talk in the laboratory and the letter from the north are invented. No source mentions anyone from Taiwan at the bench. That two epidemiologists compared invoices by reading aloud, and that the bottom of the tub was sampled, come from press reports. Team Diarrhea is real; its T-shirts are ours. The items on the delivery notes and the positions of institutions on the map are illustrative. The clock squeezes the investigation into twenty-six days, and choices shift the order and dates; in fact the call came on 22 December 2008 and the warning on 9 January 2009. The guidance on retesting was issued after the outbreak. The client in Taichung in 2026, the ground peanut and all that follows are fiction, and point to no real company or event. The company, brands, institutions and defendants are not named. The emails are quoted from what Congress released.',
      'プレイヤー、調理師、電話口の父親、検査室での会話、北からの手紙は創作です。台湾出身の検査員が関わったという資料はありません。二人の疫学者が一方の読み上げで納品書を照合したこと、容器の底からも検体を採ったことは、報道に基づきます。「チーム下痢」は実在しますが、Tシャツは創作です。納品書の品目と表記、地図上の施設の位置は例示です。時計は調査を二十六日に圧縮しており、選択によって順序や日付が変わります。史実では2008年12月22日に通報、2009年1月9日に公表されました。再検査に関する指針は、流行の後に出されたものです。2026年の台中の得意先、ピーナッツ粉、その後の出来事はすべて架空で、実在の企業や出来事を指すものではありません。会社、銘柄、施設、被告の名は出していません。メールは議会が公開した内容からの引用で、日本語と中国語はこのゲームによる訳です。'),
  },
};
