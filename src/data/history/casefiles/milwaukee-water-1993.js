// Milwaukee, April 1993, and a coda in Taipei in August 2015: Cryptosporidium in tap water that met every standard.
// Two things run through it: "it passes" (against which ruler?) and things kept in a freezer. The player's vacuum flask of boiled water is invented.
// Mayor, officials, patients, plant staff and businesses stay unnamed. Facts: src/data/history/factcheck.js.
import { T, scene, pick, deduce, ending, fx, gte, lt, eq, doc, table, map, timeline, trend, survey } from '../dsl.js';

const at = (lat, lon, place) => ({ lat, lon, place });
const CITY = at(43.0418, -87.9097, T('密爾瓦基，市衛生局', 'Milwaukee, the city Health Department', 'ミルウォーキー、市衛生局'));
const SOUTH = at(42.973, -87.92, T('密爾瓦基南區，淨水場', 'South side of Milwaukee, the water plant', 'ミルウォーキー南部、浄水場'));
const ICE = at(42.99, -87.93, T('密爾瓦基南區，製冰公司（位置為示意）', 'South side of Milwaukee, an ice company (position illustrative)', 'ミルウォーキー南部、製氷会社（位置は例示）'));
const TAIPEI = at(25.04, 121.52, T('台北，2015 年 8 月', 'Taipei, August 2015', '台北、2015年8月'));
const OPEN = T('打開冷凍庫', 'Open the freezer', '冷凍庫を開ける');

export default {
  id: 'cf.milwaukee-water-1993', kind: 'historical', structure: 'clock',
  era: { year: 1993, place: T('美國密爾瓦基', 'Milwaukee, United States', '米国ミルウォーキー'), lat: 43.04, lon: -87.91 },
  title: T('冷凍庫裡的自來水', 'The Water in the Freezer', '冷凍庫の中の水道水'),
  subtitle: T('1993 年，密爾瓦基隱孢子蟲疫情', 'Cryptosporidium in the tap water, Milwaukee, 1993', '1993年、ミルウォーキーの水道水によるクリプトスポリジウム集団感染'),
  teaser: T(
    '止瀉藥賣光了，學校空了一半，醫院的培養基用完了。每一份水質報告都寫著：合格。全辦公室只有你沒事，因為你媽說過，水要煮開才能喝。時鐘在走，整座城市還在喝。而最關鍵的證據，凍在一間製冰公司的冷凍庫裡。',
    'The diarrhoea medicine has sold out, schools are short of children and teachers, and hospital laboratories have run out of culture plates. Every water report says the same thing: it passes. In the whole office only you are well, because your mother taught you to boil it first. The clock is running and a city is still drinking. And the evidence that matters most is frozen, in the cold store of an ice company.',
    '下痢止めは売り切れ、学校は欠席だらけ、病院の培地は底をつきました。水質報告書には、どれも「合格」の文字。職場で元気なのはあなただけ。水は沸かしてから飲みなさいと、母に言われて育ったからです。時計は進み、街はまだその水を飲んでいます。そして決め手となる証拠は、製氷会社の冷凍庫の中で凍っていました。'),
  pov: T('在密爾瓦基市衛生局實習的台灣公衛研究生，帶著一只保溫瓶（虛構角色）', 'A public health student from Taiwan on placement at the city Health Department, with a vacuum flask (invented)', 'ミルウォーキー市衛生局で実習中の、台湾から来た公衆衛生の大学院生。魔法瓶を持ち歩いている（架空の人物）'),
  difficulty: 3, minutes: 30, tags: ['waterborne', 'cryptosporidium', 'surveillance', 'environmental', 'survey', 'laboratory', 'risk-communication', 'immunocompromised'],
  clock: { unit: 'hour', budget: 84, done: 'd.notice', label: T('自 4 月 5 日早上八點起', 'Hours since 8 am on 5 April', '4月5日午前8時からの時間') },
  // trust: will people believe the next warning (on screen); proof: how solid the evidence is; care: those with most to lose were reached first; cow: you blamed the cattle
  vars: { trust: 50, proof: 0, care: 0, cow: 0 },
  start: 'n.monday',
  nodes: {
    /* ---------- Act I: the city that sold out (clock running) ---------- */
    'n.monday': scene(T(
      '1993 年 4 月 5 日，星期一，早上八點。密爾瓦基市衛生局。\n\n電話同時響了四支，接的人只有你一個。\n\n學校打來：老師不夠，學生也不夠。報社打來：藥局的止瀉藥賣光了，怎麼回事？醫院實驗室打來：驗腸道細菌的培養基用完了，可以借嗎？\n\n隔壁桌的同事今天也請假。再隔壁桌的，剛剛又往走廊盡頭跑。\n\n你從保溫瓶裡倒了一杯水。那是你媽從台灣寄來的，附了一張紙條：「水要煮開才能喝。」同事笑你三個月了。\n\n你看了看空掉的辦公室。今天沒有人笑。',
      `Monday 5 April 1993, eight in the morning. The Milwaukee Health Department.\n\nFour telephones are ringing at once, and there is only you to answer them.\n\nA school: not enough teachers, and not enough pupils either. A newspaper: the chemists have sold out of diarrhoea medicine, so what is going on? A hospital laboratory: they have used up the plates for growing gut bacteria. Could they borrow some?\n\nThe colleague at the next desk has called in sick. The one beyond has just run for the end of the corridor again.\n\nYou pour yourself some water, out of a vacuum flask. Your mother posted it from Taiwan with a note: "Boil it before you drink it." Your colleagues have been laughing at it for three months.\n\nYou look round the empty office. Nobody is laughing today.`,
      '1993年4月5日、月曜日、午前八時。ミルウォーキー市衛生局。\n\n電話が四本同時に鳴り、出られるのはあなた一人です。\n\n学校から。先生が足りない、生徒も足りない。新聞社から。薬局の下痢止めが売り切れた、何が起きているのか。病院の検査室から。腸の細菌を調べる培地を使い切った、貸してもらえないか。\n\n隣の席の同僚は今日、病欠です。その隣の同僚は、たった今また廊下の奥へ走っていきました。\n\nあなたは魔法瓶から水を一杯注ぎました。台湾の母が送ってくれたもので、メモがついていました。「水は沸かしてから飲みなさい」。同僚たちは、もう三か月も笑っています。\n\nがらんとした事務所を見回しました。今日は、誰も笑っていません。'),
    [
      pick('ring', 'd.signals', T('一家一家打回去：急診、實驗室、學校、藥局', 'Ring them all back, one by one: emergency rooms, laboratories, schools, chemists', '一軒ずつかけ直す。救急、検査室、学校、薬局'), { add: { proof: 1 }, cost: { time: 12 } }),
      pick('wait', 'd.signals', T('等醫師的正式通報進來，再決定要不要查', 'Wait for official reports from doctors before deciding anything', '医師からの正式な報告を待ち、それから決める'), { cost: { time: 24 } }),
      pick('bug', 'd.signals', T('先請電視台幫忙說：「只是腸胃型感冒。」', 'Ask the television station to say: "It is only a stomach bug."', 'まずテレビ局に伝えてもらう。「ただのおなかの風邪です」'), { add: { trust: -10 }, cost: { time: 12 } }),
    ], { mood: 'tension', show: ['x.calls'], at: CITY }),
    'd.signals': deduce('single', T('一位醫師都還沒有通報異常。可是藥局、學校、醫院、報社，同一天打來。這代表什麼？', 'Not one doctor has reported anything unusual. Yet chemists, schools, hospitals and a newspaper all ring on the same day. What does that tell you?', '異常を報告してきた医師は、まだ一人もいません。それなのに薬局、学校、病院、新聞社が同じ日に電話してきました。何を意味するでしょうか。'), [
      ['none', '沒有通報，就表示沒有疫情', 'No reports means no outbreak', '報告がないなら、流行もない'],
      ['rush', '大家看了新聞，所以搶著買藥', 'People saw the news and rushed out to buy medicine', 'みんながニュースを見て、薬を買いに走った'],
      ['many', '拉肚子的人多半不看醫生，但會買藥、會請假。每支電話，都是同一件事的一角', 'Most people with diarrhoea never see a doctor. They buy medicine and stay at home. Each call is one corner of the same thing', 'おなかを壊した人の多くは医者に行かず、薬を買い、仕事を休む。どの電話も、同じ出来事の一部'],
    ], 'many', T(
      '後來的研究估計，這次水瀉的人，大約每十個有九個沒有看醫生。\n\n如果只等診斷書，你永遠只會看到剩下的那一個。另外九個，在藥局的收銀機裡，在學校的點名簿上，在公司的空椅子上。\n\n接下來要問的是：什麼東西，能同時碰到這麼多互不相識的人？',
      'Later it was estimated that of every ten people with watery diarrhoea in this outbreak, about nine never saw a doctor.\n\nWait for the diagnoses, and you will only ever see the tenth. The other nine are in the tills of the chemists, in the school registers, and in the empty chairs at work.\n\nThe next question is this. What can reach so many strangers at the same moment?',
      'のちの研究の推定では、今回水のような下痢をした人のうち、およそ十人に九人が医者にかかっていませんでした。\n\n診断書を待っているだけでは、残りの一人しか見えません。あとの九人は、薬局のレジに、学校の出席簿に、会社の空いた椅子にいます。\n\n次の問いはこうです。互いに知らないこれほど多くの人に、同時に触れられるものは何でしょうか。'), 'n.lab'),
    'n.lab': scene(T(
      '實驗室的傳真一張一張吐出來。沙門氏菌，陰性。志賀氏菌，陰性。彎曲桿菌，陰性。零零星星有幾個陽性，跟平常差不多。\n\n「所以是病毒吧，」有人說，「腸胃型的，過幾天就好了。」\n\n電話那頭的檢驗師累得聲音都啞了。你問：「你們還有驗別的嗎？」\n\n「醫師開什麼，我們驗什麼。」她停了一下，「最近有人指定驗隱孢子蟲，那個要另外染色。中了幾個。我還以為是湊巧。」',
      `The laboratory results come out of the fax machine one sheet at a time. Salmonella: negative. Shigella: negative. Campylobacter: negative. There is a positive here and there, no more than usual.\n\n"A virus, then," somebody says. "A stomach thing. It will pass in a few days."\n\nThe technologist on the telephone is hoarse with tiredness. "Are you testing for anything else?" you ask.\n\n"We test what the doctors order." She pauses. "Lately a few of them have asked for Cryptosporidium. That one needs a special stain. Some were positive. I thought it was a coincidence."`,
      '検査室からのファクスが、一枚ずつ出てきます。サルモネラ、陰性。赤痢菌、陰性。カンピロバクター、陰性。ぽつぽつと陽性はありますが、いつもと変わらない数です。\n\n「じゃあ、ウイルスだな」と誰かが言います。「おなかに来るやつ。何日かで治るよ」\n\n電話の向こうの検査技師は、疲れて声がかすれていました。「ほかに、何か調べていますか」とあなたは尋ねます。\n\n「先生が頼んだものを調べるだけです」。少し間がありました。「最近、クリプトスポリジウムを指定してきた先生が何人かいました。あれは特別な染色がいるんです。いくつか陽性でした。偶然だと思っていたんですけど」'),
    [
      pick('stain', 'd.negative', T('「請各家實驗室把冰箱裡的檢體拿出來，全部染那一種。」', '"Ask every laboratory to take out what is in the fridge, and stain all of it."', '「全部の検査室にお願いします。冷蔵庫の検体を出して、残らずその染色を」'), { add: { proof: 1 }, cost: { time: 24 } }),
      pick('again', 'd.negative', T('「細菌培養再做一輪，這次一定要抓到。那個什麼蟲，後面再說。」', '"Culture for bacteria once more. This time we must catch it. That parasite can come afterwards."', '「細菌培養をもう一回。今度こそ捕まえる。その虫のほうは、あとで」'), { cost: { time: 36 } }),
    ], { mood: 'tension', show: ['x.lab'], at: CITY }),
    'd.negative': deduce('single', T('看檢驗表：兩千三百份細菌培養，幾乎全是陰性。這張報告真正說的是什麼？', 'Look at the laboratory table: 2,300 cultures for bacteria, nearly all of them negative. What is this report really saying?', '検査の表を見てください。細菌培養は二千三百件、ほとんどが陰性です。この報告が本当に言っているのは、どれでしょうか。'), [
      ['well', '病人身上沒有病原', 'The patients carry no germ', '患者は病原体を持っていない'],
      ['looked', '我們找過的那幾種，幾乎沒有。沒找過的，還不知道', 'The ones we looked for are hardly there. The ones we did not look for, we do not know about', '探したものは、ほとんどいなかった。探していないものについては、まだ分からない'],
      ['bad', '實驗室做錯了', 'The laboratories got it wrong', '検査室が間違えた'],
    ], 'looked', T(
      '十四家實驗室裡，有十二家要醫師指定，才會驗隱孢子蟲。從三月初到四月六日，總共只驗了四十二份，十二份陽性。\n\n兩千多張「陰性」，和十二張沒有人串起來的「陽性」。答案早就在抽屜裡了，只是每個抽屜都以為自己是唯一的一個。',
      'Twelve of the fourteen laboratories tested for Cryptosporidium only when a doctor asked. From the start of March to 6 April they tested forty-two specimens in all. Twelve were positive.\n\nMore than two thousand sheets said NEGATIVE. Twelve said POSITIVE, and nobody had put those side by side. The answer was already in the drawers. Each drawer thought it was the only one.',
      '十四の検査室のうち十二は、医師の指定がなければクリプトスポリジウムを調べません。3月初めから4月6日までに調べたのは、全部で四十二件。うち十二件が陽性でした。\n\n二千枚を超える「陰性」と、誰もつなげなかった十二枚の「陽性」。答えはとうに引き出しの中にありました。ただ、どの引き出しも、自分だけだと思っていたのです。'), 'n.plant'),
    'n.plant': scene(T(
      '能同時碰到一整座城市的東西，不多。你走到茶水間，看著那個水龍頭。\n\n密爾瓦基有兩座淨水場，北邊一座，南邊一座，都喝密西根湖的水。你打電話過去，對方很客氣，傳真也很快。\n\n大腸桿菌群：零。濁度：合格。最下面蓋著章：符合州標準。\n\n「我們的水沒有問題，」電話那頭說，「南廠這陣子是比較濁一點。那是好不好看的問題，不是安不安全。」\n\n你又看了一次那個章。蓋得很正。',
      `Not many things can reach a whole city at once. You walk to the tea corner and look at the tap.\n\nMilwaukee has two water plants, one in the north and one in the south. Both drink from Lake Michigan. You telephone. They are most polite, and the fax arrives quickly.\n\nColiform bacteria: none. Turbidity: passes. At the bottom is a stamp: MEETS STATE STANDARDS.\n\n"There is nothing wrong with our water," says the voice. "The south plant has been a little cloudy lately. That is about how it looks, not about whether it is safe."\n\nYou look at the stamp again. It is beautifully straight.`,
      '街全体に同時に触れられるものは、多くありません。あなたは給湯室へ行き、蛇口を見つめました。\n\nミルウォーキーには浄水場が二つあります。北に一つ、南に一つ。どちらもミシガン湖の水を使っています。電話をすると、相手はとても丁寧で、ファクスもすぐに届きました。\n\n大腸菌群、ゼロ。濁度、合格。いちばん下に判が押してあります。「州の基準に適合」\n\n「うちの水に問題はありません」と電話の向こう。「南の浄水場は、このところ少し濁っています。でも、それは見た目の話で、安全の話ではありません」\n\nもう一度、判を見ました。とてもまっすぐに押してあります。'),
    [
      pick('ten', 'd.ruler', T('「麻煩把兩座廠過去十年的濁度，全部傳給我。對，十年。」', '"Please fax me the turbidity of both plants for the last ten years. Yes, ten."', '「両方の浄水場の濁度を、過去十年分、全部送ってください。はい、十年です」'), { add: { proof: 2 }, cost: { time: 12 } }),
      pick('pass', 'd.ruler', T('「合格就好，謝謝。」先去查餐廳，繞一圈才回來', '"As long as it passes. Thank you." Try the restaurants first, and come back to this the long way round', '「合格なら結構です、どうも」。先に飲食店を調べ、遠回りしてからここに戻る'), { add: { proof: -1 }, cost: { time: 24 } }),
    ], { mood: 'calm', show: ['x.map', 'x.stamp'], at: CITY }),
    'd.ruler': deduce('single', T('南廠的濁度圖攤在桌上。換一換尺，再看同一條線。哪一把尺，說出了最重要的事？', 'The turbidity of the south plant is spread out on the desk. Change the ruler and look at the same line again. Which ruler tells you what matters most?', '南の浄水場の濁度の図が、机に広げてあります。物差しを替えて、同じ線を見直してください。いちばん大事なことを教えてくれるのは、どの物差しでしょうか。'), [
      ['own', '它自己的十年。十年沒有超過 0.4，這兩週卻天天超過', 'Its own ten years. It never went above 0.4 in all that time, and now it does so day after day', '自分自身の十年。十年間0.4を超えなかったのに、この二週間は連日超えている'],
      ['law', '州標準。合格就是合格', 'The state standard. A pass is a pass', '州の基準。合格は合格'],
      ['eye', '肉眼。看起來還算清', 'The naked eye. It looks clear enough', '肉眼。まあまあ澄んで見える'],
    ], 'own', T(
      '標準問的是：有沒有超過大家說好的線？\n\n自己的十年問的是：今天的你，還是平常的你嗎？\n\n三月二十八日和三十日，濁度衝到 1.7。它沒有違規，只是完全不像它自己。一個體溫從來三十六度半的人，今天三十八度，你不會說：「還沒到法定發燒。」',
      'The standard asks whether you have crossed the line that everybody agreed on.\n\nYour own ten years ask something else. Are you still yourself today?\n\nOn 28 and 30 March the turbidity reached 1.7. It broke no rule. It was simply nothing like itself. If a person who is always 36.5 degrees is 38 today, you do not say that they have not yet reached the legal definition of a fever.',
      '基準が尋ねるのは、皆で決めた線を越えたかどうか。\n\n自分自身の十年が尋ねるのは、今日のあなたは、いつものあなたか。\n\n3月28日と30日、濁度は1.7まで跳ね上がりました。違反ではありません。ただ、まるで別人だったのです。平熱がずっと三十六度五分の人が、今日は三十八度。「法律上の発熱にはまだ達していません」とは言わないでしょう。'), 'n.press', { show: ['x.turb'] }),
    'n.press': scene(T(
      '記者在樓下等。問題只有一個：「是不是自來水？」\n\n長官一整天沒坐下來過。他把筆遞給你：「你英文寫得清楚，幫我擬一句。就一句。」\n\n你握著筆。還沒有人能說出病原是什麼，水裡也還沒驗到東西。可是那條線，不像它自己。\n\n長官補了一句：「不要造成恐慌。」',
      `The reporters are waiting downstairs. They have only one question: "Is it the water?"\n\nYour chief has not sat down all day. He holds out a pen. "Your English is clear. Draft me a sentence. Just one."\n\nYou take the pen. Nobody can yet say for certain what the germ is. Nothing has been found in the water either. But that line is not like itself.\n\n"And do not start a panic," adds the chief.`,
      '記者が下で待っています。質問は一つだけ。「水道水ですか」\n\n上司は一日じゅう座っていません。あなたにペンを差し出しました。「君の英語は分かりやすい。一文、書いてくれ。一文でいい」\n\nペンを握ります。病原体が何かを、まだ誰も言い切れません。水からも、まだ何も出ていません。けれどあの線は、いつもの線ではないのです。\n\n上司が付け加えました。「パニックは起こさないように」'),
    [
      pick('no', 'n.seven', T('「這次疫情與自來水無關。」', '"This outbreak has nothing to do with the water supply."', '「今回の流行は水道水とは関係ありません」'), { add: { trust: -20 } }),
      pick('dunno', 'n.seven', T('「原因還不知道。自來水正在查，還沒有排除。一有結果，當天就告訴大家。」', '"We do not know the cause yet. We are looking at the water and have not ruled it out. The day we know, you will know."', '「原因はまだ分かりません。水道水も調査中で、除外していません。分かったら、その日のうちにお伝えします」'), { add: { trust: 10 } }),
      pick('later', 'n.seven', T('「不予置評。」', '"No comment."', '「コメントは控えます」'), { add: { trust: -10 } }),
    ], { mood: 'tension', at: CITY }),
    /* ---------- Act II: would you drink it? ---------- */
    'n.seven': scene(T(
      '實驗室打來，這次聲音一點也不啞。\n\n「你過來看。」\n\n顯微鏡底下，藍綠色的背景上，散著一顆一顆亮紅色的小圓點。很小，只有四到六微米，很圓，很安靜。\n\n「隱孢子蟲的卵囊，」檢驗師說，「七個大人，兩家實驗室。一個星期前，我會說這是湊巧。」\n\n你問，加氯殺得死嗎？\n\n她搖頭：「它穿著大衣。」',
      `The laboratory rings, and this time the voice is not hoarse at all.\n\n"Come and look."\n\nUnder the microscope, on a blue-green ground, lie small bright red dots. They are tiny, four to six microns across, quite round and quite still.\n\n"Oocysts of Cryptosporidium," says the technologist. "Seven adults, two laboratories. A week ago I would have called it coincidence."\n\nDoes chlorine kill it, you ask.\n\nShe shakes her head. "It wears an overcoat."`,
      '検査室からの電話です。今度は、声が少しもかすれていません。\n\n「見に来てください」\n\n顕微鏡の下、青緑の背景に、真っ赤な小さい丸が散らばっています。とても小さく、四から六マイクロメートル。まん丸で、静かでした。\n\n「クリプトスポリジウムのオーシストです」と検査技師。「大人が七人、検査室は二か所。一週間前なら、偶然だと言ったでしょうね」\n\n塩素で死にますか、と尋ねます。\n\n彼女は首を振りました。「コートを着ているんです」'),
    [
      pick('both', 'd.coat', T('把檢驗結果和濁度圖疊在一起，去見市長', 'Put the results and the turbidity chart together, and go to see the mayor', '検査結果と濁度の図を重ねて、市長に会いに行く'), { add: { proof: 1 }, cost: { time: 12 } }),
      pick('water', 'd.coat', T('等從自來水裡也驗到，再去見市長', 'Wait until it is found in the water too, and then see the mayor', '水道水からも見つかるまで待って、それから市長に会う'), { cost: { time: 48 } }),
    ], { mood: 'crisis', at: CITY }),
    'd.coat': deduce('single', T('市長的幕僚翻著報告：「大腸桿菌群是零，氯也有加。這樣的水，怎麼可能讓人生病？」', 'An aide to the mayor leafs through the report. "No coliforms, and the chlorine is there. How can water like that make anybody ill?"', '市長の側近が報告書をめくります。「大腸菌群はゼロ、塩素も入っている。そんな水で、どうして病気になるんだ」'), [
      ['more', '一定是氯加得不夠，多加一點就好', 'There cannot be enough chlorine. Add some more', '塩素が足りないに違いない。もっと入れればいい'],
      ['food', '所以一定不是水，是食物', 'Then it cannot be the water. It must be food', 'それなら水ではなく、食べ物だ'],
      ['proxy', '大腸桿菌群會被氯殺死，它不會。零，只能證明怕氯的都死了', 'Chlorine kills coliforms. It does not kill this. Zero only proves that whatever fears chlorine is dead', '大腸菌群は塩素で死ぬが、これは死なない。ゼロが示すのは、塩素に弱いものが死んだということだけ'],
    ], 'proxy', T(
      '卵囊外面有一層厚壁，一般加氯奈何不了它。擋住它，要靠混凝、沉澱和過濾。過濾一鬆，它就過去了。\n\n可是有一樣東西，它受不了。\n\n你低頭看了看手上的保溫瓶。滾水。你媽沒讀過這篇論文，她只是很堅持。',
      'An oocyst has a thick wall, and ordinary chlorination cannot touch it. What stops it is coagulation, settling and filtering. When the filter slackens, it walks through.\n\nThere is one thing, though, that it cannot stand.\n\nYou look down at the flask in your hand. Boiling water. Your mother has never read the paper. She has simply always insisted.',
      'オーシストには厚い壁があり、ふつうの塩素消毒では歯が立ちません。食い止めるのは、凝集、沈殿、ろ過です。ろ過が緩めば、通り抜けます。\n\nけれど、一つだけ耐えられないものがあります。\n\n手の中の魔法瓶に目を落としました。沸騰したお湯。母はこの論文を読んだことがありません。ただ、絶対に譲らなかっただけです。'), 'n.mayor'),
    'n.mayor': scene(T(
      '深夜，臨時會議。所有人都站著，因為沒有人有心情坐。\n\n有人說水還沒驗到東西。有人說醫院、餐廳、工廠，全都要用水。有人問，要是弄錯了，誰負責？\n\n市長一直沒說話。他轉頭看州裡來的流行病學家。\n\n「你會喝這裡的水嗎？」\n\n「不會，」對方說，「我不會。」\n\n房間安靜下來。你站在最後面，抱著你的保溫瓶，第一次希望它小一點。\n\n市長的眼睛掃過來，停在那只瓶子上。',
      `Late at night, a hurried meeting. Everybody is standing, because nobody is in the mood to sit.\n\nNothing has been found in the water yet, says one. Hospitals, restaurants and factories all need it, says another. And if we are wrong, asks a third, who answers for it?\n\nThe mayor has said nothing. Now he turns to the epidemiologist from the state.\n\n"Would you drink the water?"\n\n"No," says the epidemiologist. "I wouldn't."\n\nThe room goes quiet. You are standing at the very back with your flask in your arms, and for the first time you wish it were smaller.\n\nThe mayor's eyes travel round and stop at the flask.`,
      '深夜の緊急会議。全員が立っています。座る気分の人など、いないからです。\n\n水からはまだ何も出ていない、と一人が言います。病院も、飲食店も、工場も水を使う、と別の一人。もし間違いだったら、誰が責任を取るのか、と三人目。\n\n市長はずっと黙っていました。やがて、州から来た疫学者のほうを向きます。\n\n「あなたなら、この水を飲みますか」\n\n「いいえ」と相手は言いました。「私なら、飲みません」\n\n部屋が静まり返りました。いちばん後ろで魔法瓶を抱えたあなたは、それがもう少し小さければいいのにと、初めて思いました。\n\n市長の目が部屋をめぐり、その魔法瓶で止まりました。'),
    [
      pick('now', 'd.notice', T('「今天晚上就說。全市，先煮開再喝。錯了，是白燒一壺水。」', '"Say it tonight. The whole city: boil it first. If we are wrong, people have boiled a kettle for nothing."', '「今夜、発表しましょう。市の全域に、沸かしてから飲むようにと。間違っていたら、やかん一杯のお湯が無駄になるだけです」'), { add: { trust: 10 } }),
      pick('half', 'd.notice', T('「先通知南區就好，北區不要嚇到他們。」', '"Tell only the south side. There is no need to frighten the north."', '「まず南部にだけ知らせましょう。北部の人を怖がらせなくても」'), { add: { trust: -10 }, cost: { time: 12 } }),
      pick('proof', 'd.notice', T('「等水樣結果。沒有證據，不能亂講。」', '"Wait for the water samples. We cannot speak without proof."', '「水の検査結果を待ちましょう。証拠がないのに、軽々しくは言えません」'), { add: { trust: -10 }, cost: { time: 36 } }),
    ], { mood: 'crisis', at: CITY }),
    'd.notice': deduce('multi', T('通知要印了。哪幾件事一定要寫上去，或今晚就做？（可複選）', 'The notice is going to print. What must be on it, or be done tonight? (Choose all that apply)', '通知を印刷します。必ず書くこと、今夜のうちにすることはどれでしょうか。（複数選択）'), [
      ['boil', '喝的水、刷牙的水，先煮開', 'Boil water before drinking it or cleaning your teeth', '飲み水と歯みがきの水は、先に沸かす'],
      ['bleach', '家裡自己多加一點漂白水比較保險', 'Add a little bleach at home, to be on the safe side', '念のため、家で漂白剤を少し足す'],
      ['ice', '冰箱製冰盒裡的冰，也要倒掉', 'Throw away the ice in your freezer too', '冷凍庫の製氷皿の氷も捨てる'],
      ['weak', '免疫力弱的人和照顧他們的診所，先打電話通知', 'People with weak immune systems, and the clinics that look after them, get a telephone call first', '免疫の弱い人と、その人たちを診る診療所には、先に電話する'],
    ], ['boil', 'ice', 'weak'], T(
      '史實是 4 月 7 日的晚上，離星期一早上大約六十個小時。\n\n漂白水不行，它穿著大衣，記得嗎？\n\n冰塊是最容易忘記的。水凍成冰，還是同一杯水。全市的人開始把製冰盒往水槽裡倒。\n\n你在心裡記了一筆，覺得哪裡怪怪的，可是太累了，想不起來。',
      'In history it was the evening of 7 April, about sixty hours after that Monday morning.\n\nBleach is no use. It wears an overcoat, remember?\n\nIce is the easiest thing to forget. Freeze water and it is still the same glass of water. All over the city people are tipping their ice trays into the sink.\n\nYou make a note of that. Something about it bothers you, but you are too tired to think what.',
      '史実では4月7日の夜。あの月曜の朝から、およそ六十時間後でした。\n\n漂白剤は効きません。コートを着ている、でしたね。\n\nいちばん忘れやすいのが氷です。凍らせても、同じ一杯の水。街じゅうの人が、製氷皿を流しに空け始めました。\n\n心の中で書き留めました。何かが引っかかります。でも疲れすぎていて、それが何なのか、思い出せません。'), 'n.first'),
    'n.first': scene(T(
      '記者會結束不到十分鐘，電話就響了。\n\n是一位先生，聲音很輕，很有禮貌。他說他有愛滋病，免疫力剩下很少，醫師要他多喝水。\n\n「我很聽話，」他說，「這兩個星期，我每天喝八杯。」\n\n他停了很久。\n\n「我只是想問，這件事，你們是什麼時候開始懷疑的？」',
      `Less than ten minutes after the press conference the telephone rings.\n\nIt is a man with a soft voice and beautiful manners. He has AIDS, he says, and very little left to fight an infection with. His doctor told him to drink plenty of water.\n\n"I did as I was told," he says. "Eight glasses a day, these two weeks."\n\nThere is a long silence.\n\n"I only wanted to ask. When did you people first begin to wonder?"`,
      '記者会見が終わって十分もしないうちに、電話が鳴りました。\n\n静かな声の、とても礼儀正しい男性です。エイズを患っていて、免疫はもうわずかしか残っていない、水をたくさん飲むよう医師に言われた、と話します。\n\n「言いつけを守りました」と彼は言いました。「この二週間、毎日八杯」\n\n長い沈黙がありました。\n\n「一つだけ、伺いたかったんです。皆さんは、いつから疑っていたんですか」'),
    [
      pick('truth', 'd.who', T('照實說是哪一天。替他聯絡診所，再問：「還有誰，我們應該先打電話？」', 'Tell him the day, truthfully. Ring his clinic for him, and ask: "Who else should we be calling first?"', '何日だったか、正直に答える。診療所に連絡を取り、尋ねる。「ほかに、先に電話すべき方はいますか」'), { add: { care: 1, trust: 10 } }),
      pick('line', 'd.who', T('「請您撥打市民專線。」', '"Please ring the public information line."', '「市民相談窓口におかけください」')),
      pick('fine', 'd.who', T('「從今天開始煮開就沒事了。」', '"Just boil it from today and you will be fine."', '「今日から沸かせば大丈夫ですよ」'), { add: { trust: -10 } }),
    ], { mood: 'elegy', at: CITY }),
    /* ---------- Act III: two halves of a city ---------- */
    'd.who': deduce('single', T('兩座淨水場，水管在地下相連，人在地上到處跑：住北邊的到南邊上班，南邊的到北邊上學。要比較兩座廠的水，該看誰？', 'Two plants, with pipes that join underground and people who move about above it. Those in the north work in the south, and children from the south go to school in the north. To compare the water, whom should you look at?', '二つの浄水場。地下では水道管がつながり、地上では人が動き回ります。北に住んで南で働く人、南から北の学校へ通う子ども。二つの水を比べるには、誰を見ればいいでしょうか。'), [
      ['bus', '公車司機，他們跑遍全城', 'Bus drivers. They go everywhere', 'バスの運転手。街じゅうを走っている'],
      ['home', '護理之家的住民，他們很少出門，只喝一邊的水', 'Residents of nursing homes. They seldom go out, and drink from one side only', '介護施設の入所者。めったに外出せず、片方の水だけを飲んでいる'],
      ['er', '急診的病人，人數最多', 'Patients in emergency rooms. There are most of them', '救急の患者。人数がいちばん多い'],
    ], 'home', T(
      '調查小組翻開電話簿的黃頁，挑了十七家：九家在北邊，八家在南邊。\n\n不出門，在平常是一種寂寞。在這個星期，變成全城最乾淨的對照。',
      'The team opens the yellow pages and picks seventeen homes: nine in the north, eight in the south.\n\nNever going out is, on most days, a kind of loneliness. This week it is the cleanest comparison in the city.',
      '調査班は電話帳の職業別ページを開き、十七か所を選びました。北に九つ、南に八つ。\n\n外に出ないことは、ふだんなら寂しさの一つです。今週だけは、街でいちばん澄んだ比較になりました。'), 'n.homes'),
    'n.homes': scene(T(
      '護理之家的傳真回來了。你一張張算，算完又算一次。\n\n南邊的腹瀉，是北邊的六倍。\n\n一位南區的護理長打電話來確認數字，順便說：「有位奶奶問，是不是她那杯沒喝完，才害大家生病的。」\n\n「請跟她說不是，」你說，「請跟她說，多虧了她，我們才知道是哪一座廠。」\n\n桌上有兩個開關。關掉南廠，北廠要一個人供應全城。',
      `The faxes from the nursing homes are back. You do the sums sheet by sheet, and then you do them again.\n\nDiarrhoea is six times as common in the south as in the north.\n\nThe head nurse of a home in the south rings to check the figures. "One of our ladies is asking," she adds, "whether everyone is ill because she did not finish her glass."\n\n"Please tell her no," you say. "Please tell her that thanks to her we know which plant it is."\n\nThere are two switches on the table. If the south plant goes off, the north must supply the whole city alone.`,
      '介護施設からのファクスが戻ってきました。一枚ずつ計算し、もう一度計算します。\n\n南の下痢は、北の六倍でした。\n\n南の施設の看護師長が、数字の確認の電話のついでに言いました。「おばあさんが一人、聞くんです。自分があの一杯を残したせいで、みんなが病気になったのかって」\n\n「違いますと伝えてください」とあなたは言います。「あの方のおかげで、どちらの浄水場か分かりました、と」\n\n机の上には、スイッチが二つ。南を止めれば、北が一人で街じゅうの水を支えることになります。'),
    [
      pick('close', 'n.south', T('「把南廠關掉。今天。」', '"Close the south plant. Today."', '「南の浄水場を止めてください。今日」'), { add: { proof: 1 } }),
      pick('filter', 'n.south', T('「邊供水邊修就好。」長官看了數字，還是把它關了', '"Repair it while it runs." Your chief looks at the figures, and closes it all the same', '「給水しながら直せばいい」。上司は数字を見て、それでも止めた')),
    ], { mood: 'tension', at: CITY }),
    'n.south': scene(T(
      '南廠安靜下來以後，你們走進去。\n\n沒有壞掉的機器，沒有破洞，沒有誰睡著。只有一台幫忙抓藥劑量的監測儀，當初裝錯了，所以一直沒有用。還有連續測濁度的儀器，也沒有開。\n\n濁度，每八小時測一次。\n\n值班的操作員一夜沒睡，把紀錄簿抱在胸前：「我每一格都有填。每一格都合格。」他的手在抖，「我家也喝這個水。」',
      `When the south plant has fallen silent, you go in.\n\nThere is no broken machine and no hole, and nobody had been asleep. There is only a monitor for setting the dose of chemicals, which was wrongly installed and so was never used. And there are instruments that could have measured turbidity without a break. They were not running.\n\nIt was measured once every eight hours.\n\nThe operator has been up all night, and hugs the logbook to his chest. "I filled in every box. Every box passed." His hands are shaking. "My family drinks this water too."`,
      '静かになった南の浄水場に、足を踏み入れます。\n\n壊れた機械も、穴もなく、居眠りをした人もいません。ただ、薬の量を決めるための監視装置が、最初から誤って取り付けられ、使われていませんでした。濁度を連続で測る計器も、動いていませんでした。\n\n濁度を測っていたのは、八時間に一度です。\n\n徹夜明けの操作員が、記録簿を胸に抱えています。「全部の欄を埋めました。全部、合格でした」。手が震えていました。「うちの家族も、この水を飲んでいるんです」'),
    [
      pick('call', 'd.past', T('「哪一個數字，會讓您覺得該打電話給我們？」然後一起把那個數字寫在牆上', '"Which figure would have made you ring us?" Then write that figure on the wall together', '「どの数字だったら、私たちに電話しようと思いましたか」。そして、その数字を一緒に壁に書く'), { add: { trust: 10, proof: 1 } }),
      pick('copy', 'd.past', T('影印整本紀錄簿，一格一格對', 'Photocopy the whole logbook and check it box by box', '記録簿を丸ごと写し、一欄ずつ照らし合わせる'), { add: { proof: 1 } }),
      pick('blame', 'd.past', T('「你怎麼會沒發現？」', '"How could you not have noticed?"', '「どうして気づかなかったんですか」'), { add: { trust: -10 } }),
    ], { mood: 'elegy', show: ['x.peaks'], at: SOUTH }),
    'd.past': deduce('single', T('病例指向南廠，濁度指向南廠。可是三月底那些水，早就流走了，從來沒有人親眼看過裡面有什麼。去哪裡，找兩個星期以前的自來水？', 'The patients point to the south plant, and so does the turbidity. But the water of late March has long since run away, and nobody has ever seen what was in it. Where do you look for tap water that is two weeks old?', '患者は南の浄水場を指し、濁度も南を指しています。けれど3月末の水はとうに流れ去り、中に何がいたのか、誰も見ていません。二週間前の水道水を、どこで探しますか。'), [
      ['tap', '打開水龍頭，今天就採', 'Turn on a tap and take a sample today', '蛇口を開けて、今日採る'],
      ['lake', '到密西根湖裡撈', 'Scoop it out of Lake Michigan', 'ミシガン湖ですくう'],
      ['freezer', '冷凍庫。有人會把自來水凍起來，還寫上日期', 'A freezer. Somebody freezes tap water, and writes the date on it', '冷凍庫。水道水を凍らせて、日付まで書いている人がいる'],
    ], 'freezer', T(
      '你終於想起來，那天晚上是哪裡怪怪的了。\n\n「把冰倒掉。」通知上寫的。你寫的。\n\n全市的製冰盒，此刻大概都在水槽裡融化。你抓起電話簿，翻到「冰」。',
      'At last you remember what was bothering you that night.\n\nThrow away the ice. It was on the notice. You wrote it.\n\nAt this moment every ice tray in the city is probably melting in a sink. You seize the telephone book and turn to ICE.',
      'あの夜、何が引っかかっていたのか、ようやく思い出しました。\n\n「氷を捨ててください」。通知にそう書いてありました。書いたのは、あなたです。\n\n今ごろ、街じゅうの製氷皿が流しで溶けているでしょう。電話帳をつかみ、「氷」のページを開きました。'), 'n.ice'),
    'n.ice': scene(T(
      '南區有一家公司，用自來水做大冰塊。老闆接電話時正準備把庫存清掉，因為市政府說要丟。\n\n「先不要動！」你對著話筒喊，整間辦公室都回頭看你。\n\n冷凍庫的門打開，白煙漫到你的鞋子上。一塊一塊比書桌還重的冰，貼著日期：三月二十五日，四月九日。每塊兩百一十三公升。\n\n老闆拍拍其中一塊：「你們要幾塊？」\n\n你想到台灣的剉冰。這一塊，夠全校吃一個暑假。你決定暫時不吃冰。',
      `There is a company on the south side that makes large blocks of ice from tap water. When the owner answers, they are about to clear out the stock, because the city said to throw it away.\n\n"Do not touch it!" you shout into the receiver, and the whole office turns to look.\n\nThe door of the cold store swings open, and white mist rolls over your shoes. There stand blocks of ice heavier than a desk, each with a date on it. 25 March. 9 April. Every one holds 213 litres.\n\nThe owner pats one. "How many would you like?"\n\nYou think of shaved ice at home in Taiwan. One of these would last a whole school the whole summer. You decide to give up shaved ice for the time being.`,
      '南部に、水道水で大きな氷を作る会社がありました。電話に出た社長は、ちょうど在庫を処分するところ。市が捨てろと言ったからです。\n\n「そのまま！　触らないで！」受話器に叫ぶと、事務所じゅうが振り向きました。\n\n冷凍庫の扉が開き、白い冷気が靴の上に流れてきます。机より重い氷の塊に、日付の札。3月25日。4月9日。一つが二百十三リットルです。\n\n社長が一つをぽんとたたきました。「いくつ要りますか」\n\n台湾のかき氷を思い出しました。これ一つで、全校生徒がひと夏食べられます。当分、かき氷はやめておこうと決めました。'),
    [
      pick('all', 'd.ice', T('「兩個日期，各三塊。」各六百多公升，慢慢融，慢慢濾', '"Three from each date." That is more than 600 litres for each, to be melted slowly and filtered slowly', '「二つの日付を、三つずつ」。それぞれ六百リットル余りを、ゆっくり溶かし、ゆっくりこす'), { add: { proof: 2 } }),
      pick('cup', 'd.ice', T('敲一小角，融一杯來驗，比較快。什麼都沒驗到，只好重來', 'Chip off a corner and test one cupful. It is quicker. Nothing is found, and you have to begin again', '角を少し欠いて、一杯だけ溶かして調べる。早いからだ。何も出ず、結局やり直し'), { add: { proof: -1 } }),
    ], { mood: 'hope', at: ICE }),
    'd.ice': deduce('single', T('冰融了，也濾完了。每個日期六百多公升的水，驗出這張表上的數字。每一百公升只有十幾個，代表什麼？', 'The ice has been melted and filtered. From more than 600 litres for each date come the figures in this table. Only a dozen or so in every hundred litres: what does that mean?', '氷が溶け、ろ過も終わりました。日付ごとに六百リットル余りの水から出たのが、この表の数字です。百リットルあたり、わずか十数個。何を意味するでしょうか。'), [
      ['there', '它真的在水裡。高峰那幾天，可能還要多得多', 'It really was in the water. On the worst days there may have been far more', '確かに水の中にいた。最悪の日には、もっとずっと多かったかもしれない'],
      ['safe', '這麼少，不可能讓人生病', 'So few could never make anyone ill', 'こんなに少なければ、病気になるはずがない'],
      ['dose', '每個病人都剛好喝下十三個', 'Every patient swallowed exactly thirteen', '患者は全員、ちょうど十三個ずつ飲んだ'],
    ], 'there', T(
      '冰不一定是最髒的那一天做的。冷凍又解凍，會損失一些。檢查的方法，也會漏掉一些。\n\n還有一條線索：有些訪客在城裡只喝了一杯水，就確診了。高峰時，一公升裡可能遠遠不止一個。\n\n只驗一杯的話，多半什麼都驗不到。然後報告上會寫：陰性。合格。',
      'The ice need not have been made on the worst day. Freezing and thawing destroys some of them. The method misses others.\n\nThere is another clue. Some visitors drank no more than a glass in the city, and were later confirmed to have it. At the peak there may have been far more than one in every litre.\n\nTest a single cupful and you would most likely find nothing. The report would then say: negative. It passes.',
      '氷が、最悪の日に作られたとは限りません。凍らせて溶かす間に失われるものも、検査で見落とすものもあります。\n\n手がかりがもう一つ。街で水を一杯飲んだだけの訪問者が、のちに感染と確認されています。ピーク時には、一リットルに一個よりずっと多かったのかもしれません。\n\n一杯だけ調べたら、たぶん何も出ません。そして報告書にはこう書かれます。陰性。合格。'), 'n.count', { show: ['x.ice'] }),
    /* ---------- Act IV: counting the ones who never came ---------- */
    'n.count': scene(T(
      '兩個消息同時到。好消息：不用再煮水了，全市輪流把水龍頭開三分鐘，沖掉管子裡的舊水。壞消息：市長問，到底病了多少人？\n\n實驗室驗出來的，只有幾百個。\n\n你看著那個數字。看醫生的人本來就少。看了醫生的，又有多少個被送驗？\n\n同事說：「報幾百個，比較好看。」',
      `Two pieces of news arrive together. The good one: no more boiling, and the city is taking turns to run its taps for three minutes, to flush the old water from the pipes. The bad one: the mayor wants to know how many people fell ill.\n\nThe laboratories have found a few hundred.\n\nYou look at that figure. Few people see a doctor in the first place. And of those who did, how many were tested?\n\n"Say a few hundred," suggests a colleague. "It looks better."`,
      '知らせが二つ、同時に届きました。良いほう。水を沸かす必要がなくなり、街じゅうが順番に蛇口を三分開けて、管に残った古い水を流しています。悪いほう。市長が尋ねています。結局、何人が病気になったのか、と。\n\n検査で見つかったのは、数百人だけ。\n\nその数字を見つめます。そもそも医者に行く人が少ないのです。行った人のうち、検査を受けたのは何人でしょう。\n\n同僚が言います。「数百人でいいんじゃないか。そのほうが見栄えがいい」'),
    [
      pick('dial', 'n.dial', T('「打電話。隨機撥，問到的每一家都算。」', '"Use the telephone. Dial at random, and count every household that answers."', '「電話をかけましょう。無作為に。出てくれた家は全部数えます」'), { add: { proof: 2 } }),
      pick('labs', 'n.dial', T('「有驗到的才算。」報告被退回來，要你們打電話重數', '"Only what has been tested counts." The report is sent back, and you are told to count again by telephone', '「検査で出た人だけ数えます」。報告書は差し戻され、電話で数え直すことになった'), { add: { proof: -1 } }),
    ], { mood: 'calm', at: CITY }),
    'n.dial': scene(T(
      '電話中心，晚上七點。你戴著耳機，撥一個隨機挑出來的號碼。\n\n「我不買東西。」掛斷。\n\n「我不買東西！」掛斷。\n\n「你說你是衛生局，要問我拉肚子？」對方沉默了一下，「老公！快來！終於有人要聽了！」接下來四十分鐘，你得到全家五口每一天的詳細報告，包括狗。\n\n你在「家庭成員」那一欄猶豫了一下，把狗劃掉。\n\n下一通。問卷最後還有兩格，看起來可問可不問：「您在哪裡上班？」「在哪裡上學？」',
      `The telephone room, seven in the evening. You put on a headset and dial a number picked at random.\n\n"I am not buying anything." Click.\n\n"I am NOT buying anything!" Click.\n\n"You are from the Health Department, and you want to ask about my diarrhoea?" A short silence. "Darling! Come quickly! Somebody finally wants to hear about it!" Forty minutes later you have a full account of each day for all five members of the family, and the dog.\n\nYou hesitate over the box marked HOUSEHOLD MEMBERS, and cross out the dog.\n\nNext call. At the end of the form are two more questions that look optional. "Where do you work?" "Where do you go to school?"`,
      '午後七時の電話室。ヘッドセットをつけ、無作為に選ばれた番号にかけます。\n\n「何も買いません」。切れました。\n\n「何も買いませんってば！」切れました。\n\n「衛生局の人が、私の下痢の話を聞きたいって？」少し沈黙がありました。「あなた！　早く！　やっと聞いてくれる人が来た！」それから四十分、家族五人の毎日の詳しい報告を受け取りました。犬の分までです。\n\n「世帯の人数」の欄で少し迷い、犬に線を引いて消しました。\n\n次の電話。調査票の最後に、聞いても聞かなくてもよさそうな欄が二つ残っています。「どこで働いていますか」「どこの学校に通っていますか」'),
    [
      pick('work', 'd.phone', T('每一通都問到底', 'Ask them on every call, to the very end', '毎回、最後まで尋ねる'), { add: { proof: 1 } }),
      pick('short', 'd.phone', T('太晚了，跳過。幸好別人有問', 'It is late. Skip them. Luckily the others did ask', 'もう遅いので飛ばす。幸い、ほかの人は尋ねていた')),
    ], { mood: 'calm', at: CITY }),
    'd.phone': deduce('single', T('把電話一戶一戶撥完，看比率怎麼穩下來。26% 的人水瀉，這一帶住了一百六十一萬人；平常每個月也有 0.5% 的人會水瀉，調查橫跨兩個月。因為這次疫情而生病的，大約是多少人？', 'Dial the homes one after another and watch the percentage settle down. Of those asked 26% had watery diarrhoea, and 1.61 million people live in the area. But in any ordinary month 0.5% of people have it too, and this covers two months. About how many fell ill because of the outbreak?', '一軒ずつ電話をかけ、割合が落ち着いていく様子を見てください。水のような下痢をした人は26％。この一帯の人口は百六十一万人です。ただ、ふだんの月でも0.5％の人に起こり、調査の対象は二か月分。今回の流行のせいで病気になったのは、およそ何人でしょうか。'), [
      ['lab', '739 人，實驗室驗出來的', '739, the number found by laboratories', '739人。検査で見つかった人数'],
      ['gross', '419,000 人，26% 直接乘上去', '419,000, which is 26% of everybody', '419,000人。26％をそのまま掛ける'],
      ['net', '403,000 人，要扣掉平常就會有的 16,000 人', '403,000, after taking off the 16,000 who would have had it anyway', '403,000人。ふだんでも起こる16,000人を引く'],
    ], 'net', T(
      '403,000。這是美國有紀錄以來最大的一次水媒疫情。\n\n它不是一個一個數出來的，是六百一十三戶人家接了電話，把很不好意思的事告訴陌生人，才算出來的。\n\n也因為是推估，它有誤差，而且沒有算進那些喝完水就回家的外地人。',
      '403,000. It is the largest waterborne outbreak on record in the United States.\n\nNobody counted them one by one. The figure exists because 613 households picked up the telephone and told a stranger something rather embarrassing.\n\nIt is an estimate, so it has a margin of error. And it leaves out the visitors who drank the water and went home.',
      '403,000人。記録に残る米国の水系感染で、最大の流行です。\n\n一人ずつ数えたのではありません。六百十三の家庭が電話を取り、ちょっと恥ずかしい話を見知らぬ人にしてくれたから、計算できた数です。\n\n推定なので誤差があります。水を飲んで家に帰った、よその街の人たちも入っていません。'), 'd.zone', { show: ['x.phone'] }),
    'd.zone': deduce('single', T('看分區表。南區最高，中間次之，北區再低。可是有一群人住在供水區外面，家裡喝的是別的水，卻也有 39% 水瀉。為什麼？', 'Look at the table by area. The south is highest, the middle next, the north lower. Yet one group lives outside the supply area and drinks other water at home, and 39% of them had watery diarrhoea. Why?', '地区別の表を見てください。南がいちばん高く、中間、北の順です。ところが、給水区域の外に住み、家では別の水を飲んでいるのに、39％が下痢をした人たちがいます。なぜでしょうか。'), [
      ['wind', '隱孢子蟲隨風飄過去', 'Cryptosporidium blew over on the wind', 'クリプトスポリジウムが風に乗って飛んできた'],
      ['work', '他們在南區上班，喝那裡的水', 'They worked on the south side and drank the water there', '南部で働いていて、そこの水を飲んでいた'],
      ['lie', '他們記錯了', 'They misremembered', '記憶違い'],
    ], 'work', T(
      '人不只住在家裡。住在外面、到南區上班的人，39% 水瀉；在別處上班的，15%。\n\n那兩格看起來可問可不問的欄位，解開了這張表上最後一個疙瘩。\n\n地圖畫的是住址，病走的是生活。',
      'People do not live only at home. Of those who lived outside but worked on the south side 39% were ill. Of those who worked elsewhere, 15%.\n\nTwo questions that looked optional untied the last knot in the table.\n\nMaps are drawn by address. Illness follows the way people live.',
      '人は、家だけで暮らしているわけではありません。区域の外に住み南部で働く人は39％、ほかで働く人は15％。\n\n聞いても聞かなくてもよさそうだった二つの欄が、この表の最後の結び目をほどきました。\n\n地図に描かれるのは住所。病がたどるのは、暮らしです。'), 'n.diner', { show: ['x.zones'] }),
    'n.diner': scene(T(
      '你和同事去吃午餐。\n\n女服務生拿著水壺走過來：「要水嗎？煮過的，真的，我自己煮的。」\n\n隔壁桌四個人，四隻手同時蓋住杯子。\n\n她苦笑：「官員說安全了，可是上次也說沒問題啊。」\n\n你低頭看菜單。水廠明天要開記者會，問你們衛生局有什麼建議。',
      `You go out to lunch with a colleague.\n\nThe waitress comes over with a jug. "Water? It has been boiled. Honestly. I did it myself."\n\nAt the next table four people put four hands over four glasses at the same moment.\n\nShe smiles wryly. "The officials say it is safe now. But then they said there was no problem last time."\n\nYou look down at the menu. The water works is holding a press conference tomorrow, and would like your suggestions.`,
      '同僚と昼食に出かけました。\n\nウェイトレスが水差しを持ってきます。「お水は？　沸かしてあります、本当に。私が沸かしたんです」\n\n隣の席の四人が、四つのコップに、四つの手を同時にかぶせました。\n\n彼女は苦笑します。「もう安全だって、お役所は言いますけど。この前も、問題ないって言ってましたよね」\n\nあなたはメニューに目を落としました。水道局が明日、記者会見を開きます。衛生局からの提案を聞きたいそうです。'),
    [
      pick('open', 'd.blood', T('每天公布兩座廠的濁度，旁邊畫上「它自己的十年」', 'Publish the turbidity of both plants every day, beside their own ten years', '二つの浄水場の濁度を毎日公表し、横に「自分自身の十年」を描く'), { add: { trust: 10 } }),
      pick('sip', 'd.blood', T('請官員在鏡頭前喝一大杯', 'Have an official drink a large glass for the cameras', '役人がカメラの前で大きなコップの水を飲み干す'), { add: { trust: -10 } }),
      pick('time', 'd.blood', T('不用特別做什麼，時間久了大家就忘了', 'Nothing special. In time people will forget', '特別なことはしない。時間がたてば忘れる')),
    ], { mood: 'hope', at: CITY }),
    /* ---------- Act V: what was kept ---------- */
    'd.blood': deduce('single', T('原來被留下來的，不只有冰。那年春天，很多孩子剛好抽血檢查血中的鉛，剩下的血漿留著。幾年後有人拿來驗隱孢子蟲的抗體。看表：這些血說了什麼？', 'Ice, it turns out, was not the only thing that had been kept. That spring many children happened to have blood taken to test for lead, and what was left over was saved. Years later somebody tested it for antibodies to Cryptosporidium. Look at the table. What does the blood say?', '残っていたのは、氷だけではありませんでした。あの春、多くの子どもが血液中の鉛を調べる採血を受け、余った血漿が保存されていました。数年後、それでクリプトスポリジウムの抗体が調べられます。表を見てください。血液は何を語っているでしょうか。'), [
      ['lead', '鉛會引起隱孢子蟲感染', 'Lead causes Cryptosporidium infection', '鉛がクリプトスポリジウム感染を引き起こす'],
      ['same', '南北沒有差別', 'North and south were the same', '南と北に差はない'],
      ['wide', '五週內，南區驗到的孩子大多數都有了抗體。感染的人，比任何人以為的都多', 'Within five weeks most of the children tested in the south had antibodies. Far more people were infected than anybody had thought', '五週間のうちに、調べた南部の子どもの大半が抗体を持つようになった。感染は、誰が思っていたよりも広かった'],
    ], 'wide', T(
      '那些血是為了鉛抽的。那些冰是為了賣的。沒有一樣是為了你們留下來的。\n\n過去不會消失，它只是放在別人的冷凍庫裡，標籤上寫著別的名字。\n\n你從此養成一個習慣：別人要丟東西以前，先問一句。',
      'The blood was taken for lead. The ice was made to be sold. Nobody kept either of them for you.\n\nThe past does not vanish. It sits in someone else\'s freezer, with another name on the label.\n\nFrom then on you have a habit. Before anyone throws something away, you ask about it first.',
      '血は鉛のために採られました。氷は売るために作られました。どれも、あなたたちのために取っておいたものではありません。\n\n過去は消えません。誰かの冷凍庫に、別の名前の札をつけて置いてあるだけです。\n\nそれ以来、癖がつきました。誰かが物を捨てる前に、まず一言尋ねるのです。'), 'n.cow', { show: ['x.blood'] }),
    'n.cow': scene(T(
      '時間倒回 1994 年。報告只剩最後一段：卵囊，最初是從哪裡進到湖裡的？\n\n嫌犯有好幾個。河邊的牛，屠宰場，人的污水。疫情那年春天，雨水加上融雪，可能把什麼都沖進湖裡。\n\n同事已經幫你打好了：「來源：牛。」\n\n「大家都這樣說，」他說，「而且牛又不會告我們。」\n\n窗外遠遠的，真的有一頭牛。牠在嚼草，什麼都沒說。',
      `Back to 1994. Only the last paragraph of the report is missing. How did the oocysts get into the lake in the first place?\n\nThere are several suspects. Cattle along the rivers, the slaughterhouses, human sewage. In the spring of the outbreak rain and melting snow could have washed any of it into the lake.\n\nA colleague has already typed it for you: "SOURCE: CATTLE."\n\n"Everybody says so," he explains. "And a cow cannot sue."\n\nFar off through the window there really is a cow. It is chewing, and makes no statement.`,
      '時を戻して1994年。報告書は、最後の一段落を残すだけ。オーシストは、そもそもどこから湖に入ったのか。\n\n容疑者は何人もいます。川沿いの牛、食肉処理場、人の下水。流行の年の春、雨と雪解けが、何もかもを湖へ流し込んだのかもしれません。\n\n同僚がもう打っておいてくれました。「感染源：牛」\n\n「みんなそう言ってる」と彼。「それに、牛は訴えてこない」\n\n窓のはるか向こうに、本当に牛が一頭いました。草をかんでいるだけで、何も語りません。'),
    [
      pick('unsure', 'd.geno', T('改成：「來源未能確定。菌株請留著。」', 'Change it to: "Source not determined. Please keep the isolates."', '書き直す。「感染源は特定できず。株は保存のこと」'), { add: { proof: 1 } }),
      pick('cow', 'd.geno', T('就寫牛吧，簽名', 'Leave it at cattle, and sign', '牛でいい。署名する'), { set: { cow: 1 } }),
    ], { mood: 'calm', at: CITY }),
    'd.geno': deduce('single', T('1997 年，有人分析了保存下來的四株。基因型只在人身上見過，也沒辦法讓小牛感染。最誠實的寫法是？', 'In 1997 somebody analyses four isolates that had been kept. They belong to a type seen only in people, and they cannot be made to infect a calf. What is the most honest way to put it?', '1997年、保存されていた四つの株が分析されました。遺伝子型は人でしか見つかっていないもので、子牛に感染させることもできません。いちばん正直な書き方はどれでしょうか。'), [
      ['human', '比較可能來自人的糞便。只有四株，也不知道是哪一條管子', 'It more likely came from human waste. There are only four isolates, and we do not know which pipe', '人の糞便から来た可能性が高い。ただし四株だけで、どの管からかは分からない'],
      ['proved', '已經證明是某一座污水廠', 'One particular sewage works has been proved responsible', 'ある下水処理場が原因だと証明された'],
      ['still', '還是牛，大家都這樣說', 'Cattle all the same. Everybody says so', 'やはり牛。みんなそう言っている'],
    ], 'human', T(
      '牛的嫌疑，輕了很多。\n\n後來又有人在城裡的污水中，找到和 1993 年病人序列相同的亞型。這支持「人」的那一邊，可是第一滴從哪裡流進去，到今天還是不知道。\n\n能留下一句「不知道」，是一種本事。它讓後來的人，還有位置可以寫。',
      'The case against the cattle is much weaker now.\n\nLater, a subtype was found in the city\'s sewage whose sequence matched that of the patients of 1993. That speaks for the human side. But where the first drop ran in, nobody knows to this day.\n\nIt takes some skill to leave the words "not known" on a page. They leave room for somebody later to write in.',
      '牛への疑いは、ずいぶん軽くなりました。\n\nのちに、街の下水から、1993年の患者と同じ配列の亜型も見つかります。「人」のほうを支える結果ですが、最初の一滴がどこから流れ込んだのかは、今も分かっていません。\n\n「分からない」と書き残すのは、一つの技術です。あとから来る誰かが書き込む場所を、空けておけるのですから。'), 'n.names'),
    'n.names': scene(T(
      '州裡寄來一箱影本：疫情前後各約兩年的死亡證明。\n\n疫情以前，寫著隱孢子蟲病的，四張。以後，五十四張。大多數，根本死因那一欄是愛滋病。\n\n四十萬人，多半不久就好了，變成飯桌上的笑話。這五十四張，沒有人在飯桌上講。\n\n你翻得很慢。你沒有問過那位先生的名字，所以你不知道自己在找什麼，也不知道找到了要怎麼辦。\n\n主管探頭進來：「摘要給我一句話就好。」',
      `The state has sent a box of photocopies: death certificates from about two years before the outbreak and two years after.\n\nBefore, four of them mention cryptosporidiosis. After, fifty-four. On most of these the underlying cause is AIDS.\n\nFour hundred thousand people, and most were soon well and had a funny story for the supper table. Nobody tells these fifty-four at supper.\n\nYou turn the pages slowly. You never asked the man on the telephone his name. So you do not know what you are looking for, or what you would do if you found it.\n\nYour supervisor looks in. "One sentence will do for the summary."`,
      '州から、コピーの入った箱が届きました。流行の前後、それぞれ約二年分の死亡診断書です。\n\n流行の前、クリプトスポリジウム症と書かれたものは四枚。あとは五十四枚。その大半は、原死因の欄がエイズでした。\n\n四十万人の多くはまもなく治り、食卓の笑い話になりました。この五十四枚を、食卓で話す人はいません。\n\nゆっくりめくります。あの電話の男性に、名前を聞いていませんでした。だから、自分が何を探しているのか、見つけたらどうするのかも分かりません。\n\n上司が顔を出しました。「要約は一文でいいよ」'),
    [
      pick('list', 'd.fix', T('寫一句，再附一張表：「下一次，先打給誰。」請病友團體和診所一起填', 'Write the sentence, and attach a form: WHOM WE CALL FIRST NEXT TIME. Ask patient groups and clinics to fill it in with you', '一文を書き、表を一枚添える。「次のとき、最初に電話する相手」。患者団体と診療所に、一緒に埋めてもらう'), { add: { care: 2 } }),
      pick('fifty', 'd.fix', T('「五十四人死亡，多為愛滋病患。」', '"Fifty-four died, most of them with AIDS."', '「五十四人が死亡、多くはエイズ患者」'), { add: { care: 1 } }),
      pick('mild', 'd.fix', T('「四十萬人生病，絕大多數症狀輕微。」', '"Four hundred thousand fell ill, the great majority mildly."', '「四十万人が発病、大多数は軽症」')),
    ], { mood: 'elegy', show: ['x.names'], at: CITY }),
    'd.fix': deduce('multi', T('要改善淨水場了。哪些做法真的擋得住它，或讓你們早一點知道？（可複選）', 'The water works are to be improved. Which of these would really stop it, or let you know sooner? (Choose all that apply)', '浄水場を改修します。本当に食い止められる、あるいはもっと早く気づける方法はどれでしょうか。（複数選択）'), [
      ['filter', '每一座濾池都連續測濁度，超過 0.3 就警報、自動停', 'Measure turbidity in every filter without a break. Above 0.3, sound the alarm and shut it off', 'ろ過池ごとに濁度を連続で測り、0.3を超えたら警報を鳴らして自動で止める'],
      ['chlorine', '氯加兩倍', 'Twice the chlorine', '塩素を倍にする'],
      ['ozone', '加裝臭氧', 'Add ozone', 'オゾン処理を加える'],
      ['phone', '水廠、醫院、衛生局先講好：什麼數字出現，誰打給誰', 'Water works, hospitals and Health Department agree beforehand: at which figure, who rings whom', '水道局、病院、衛生局があらかじめ決めておく。どの数字が出たら、誰が誰に電話するか'],
    ], ['filter', 'ozone', 'phone'], T(
      '這些都做了。沖洗濾池的水也不再回收；取水管後來往湖心多伸了一公里多。\n\n1998 年，全國的規定跟著改：大型淨水場過濾後的濁度，任何時候都不准超過 1。用那把新的尺去量，1993 年的南廠，不合格。\n\n水沒有變，尺變了。有些人，沒有等到那把尺。',
      'All of this was done. The water used to wash the filters is no longer fed back in, and the intake pipe now reaches more than a kilometre further into the lake.\n\nIn 1998 the national rule changed too. At large plants the turbidity of filtered water may never exceed 1 at any time. Measured with the new ruler, the south plant of 1993 fails.\n\nThe water had not changed. The ruler had. For some people it came too late.',
      'すべて実行されました。ろ過池を洗った水の再利用もやめ、取水管は一キロメートル余り沖へ延ばされました。\n\n1998年には国の規則も変わります。大規模な浄水場では、ろ過後の濁度がいかなるときも1を超えてはならない。新しい物差しで測れば、1993年の南の浄水場は不合格です。\n\n水が変わったのではなく、物差しが変わったのです。それに間に合わなかった人たちがいました。'), 'n.taipei', { show: ['x.fix'] }),
    /* ---------- Coda ---------- */
    'n.taipei': scene(T(
      '2015 年 8 月，台北。疾管署台北區管制中心。你的保溫瓶換過三只了。\n\n颱風剛走，南勢溪的水變成咖啡，濁度三萬九千三，破了紀錄。水龍頭流出來的是黃的。超市的瓶裝水，被搶得一箱不剩。\n\n自來水處說，出水已經降到 2 度以下，符合國家標準，請大家不用搶水。\n\n你笑了一下。好久不見，合格。\n\n手機響了，是你媽：「水黃黃的！我煮開了。我跟你說過什麼？水要煮開！」\n\n辦公室的電話也響了。一位太太問：「新聞說合格了，可是我家還是黃的。我先生在做化療。這個水，到底可不可以喝？」',
      `August 2015, Taipei. The Taipei Regional Center of Taiwan CDC. You are on your fourth flask.\n\nThe typhoon has just left. The Nanshi River has turned to coffee, at a turbidity of 39,300, a record. What comes out of the tap is yellow. Shoppers have cleared the supermarkets of bottled water.\n\nThe water department says that water leaving the plants is below 2 again and meets the national standard, and that nobody needs to hoard.\n\nYou have to smile. It has been a long time, IT PASSES.\n\nYour mobile rings. It is your mother. "The water is yellow! I boiled it. What have I always told you? Boil it!"\n\nThe office telephone rings as well. A woman says: "The news says it passes, but at home it is still yellow. My husband is on chemotherapy. Can we drink this water or not?"`,
      '2015年8月、台北。疾病管制署の台北区管制センター。魔法瓶は四代目になりました。\n\n台風が去ったばかりです。南勢渓の水はコーヒー色になり、濁度は三万九千三百。過去最高です。蛇口から出るのは黄色い水。スーパーのペットボトルの水は、買いだめで一箱も残っていません。\n\n水道局の発表では、浄水場を出る水はもう2度以下で、国の基準に適合、買いだめは不要とのこと。\n\n思わず笑いました。お久しぶりです、「合格」。\n\n携帯電話が鳴ります。母です。「水が黄色いよ！　沸かしたからね。いつも言ってるでしょう、水は沸かしなさいって！」\n\n事務所の電話も鳴りました。女性の声です。「ニュースでは合格だそうですが、うちはまだ黄色いんです。夫が化学療法を受けています。この水は、飲めるんですか、飲めないんですか」'),
    [
      pick('straight', 'n.gate', T('「出廠的水合格了，您家水塔裡可能還是前天的水。先放掉，再煮開。您先生的醫院，我現在就聯絡。」', '"The water leaving the plant passes. What is in the tank on your roof may be two days old. Let it out, and boil what comes next. I shall ring your husband\'s hospital now."', '「浄水場を出る水は合格です。でも、お宅の屋上のタンクには、おとといの水が残っているかもしれません。まず流して、それから沸かしてください。ご主人の病院には、今すぐ連絡します」'), { add: { care: 1, trust: 10 } }),
      pick('pass', 'n.gate', T('「合格就是可以喝，請放心。」', '"It passes, so you can drink it. Please do not worry."', '「合格ですから、飲めます。ご安心ください」'), { add: { trust: -10, proof: -1 } }),
      pick('keep', 'n.gate', T('「請先別喝。麻煩裝一瓶，寫上日期，冰起來。」', '"Please do not drink it yet. And would you fill a bottle, write the date on it and put it in the fridge?"', '「まだ飲まないでください。それから一本くんで、日付を書いて、冷蔵庫に入れておいていただけますか」'), { add: { proof: 1 } }),
    ], { mood: 'tension', show: ['x.taipei'], at: TAIPEI }),
    'n.gate': scene(T(
      '週末你回家看你媽。她正在清冰箱，地上鋪著報紙。\n\n「這個年糕是哪一年的？」她舉起一包白白的東西，兩個人都沒有答案。\n\n下一層是魚，再下一層也是魚，最下面有一包用紅白塑膠袋綁得很緊，誰也不敢開。\n\n「全部丟掉好了。」她說。\n\n「等一下，」你說，「先讓我看看。」',
      `At the weekend you go home to see your mother. She is cleaning out the fridge, with newspaper spread on the floor.\n\n"Which year is this rice cake from?" She holds up something white in a bag. Neither of you knows.\n\nOn the next shelf is a fish. On the one below it is another fish. At the very bottom lies something tied up tightly in a striped plastic bag, which nobody dares to open.\n\n"I had better throw it all out," she says.\n\n"Wait," you say. "Let me look first."`,
      '週末、母に会いに帰りました。床に新聞紙を敷いて、冷蔵庫を片づけています。\n\n「この餅、何年のだっけ」。白いものの入った袋を掲げましたが、二人とも答えられません。\n\n次の段には魚。その下の段にも魚。いちばん下には、縞のビニール袋で固く縛った包みがあり、誰も開ける勇気がありません。\n\n「全部捨てちゃおうか」と母が言います。\n\n「待って」とあなた。「先に、見せて」'),
    [
      pick('cow', 'e.cows', OPEN, { requires: [eq('cow', 1)] }),
      pick('dim', 'e.passed', OPEN, { requires: [eq('cow', 0), lt('proof', 8)] }),
      pick('word', 'e.word', OPEN, { requires: [eq('cow', 0), gte('proof', 8), lt('trust', 70)] }),
      pick('names', 'e.names', OPEN, { requires: [eq('cow', 0), gte('proof', 8), gte('trust', 70), lt('care', 3)] }),
      pick('ice', 'e.freezer', OPEN, { requires: [eq('cow', 0), gte('proof', 8), gte('trust', 70), gte('care', 3)] }),
    ], { mood: 'calm', at: TAIPEI }),
    /* ---------- Endings ---------- */
    'e.freezer': ending('e.freezer', 'triumphant', T('八月八日的冰', 'Ice of the Eighth of August', '八月八日の氷'), T(
      '最上層有一個製冰盒，冰是淡黃色的。旁邊貼著一張紙條，你媽的字：「8 月 8 日，颱風，水龍頭的水。先不要丟。」\n\n「你不是說過，」她說，「丟東西以前，要先問一下。」\n\n你蹲在冰箱前面，笑到站不起來。\n\n隔天你把它帶去實驗室。什麼都沒驗到。一盒冰太少，證明不了什麼，可是這次有人找過了。\n\n桌上還有一張表，你每年更新：「下一次，先打給誰。」第一版是 1990 年代，在密爾瓦基，一群人圍著一張桌子填的。最上面那一格，寫著一位先生的電話。你始終不知道他的名字。\n\n那天，那位太太又打來。「醫院說，你們比我還早打給他們。」\n\n她停了一下。「你們怎麼知道要先打？」',
      `On the top shelf is an ice tray, and the ice is a pale yellow. There is a note stuck beside it, in your mother's writing: "8 August. Typhoon. From the tap. Do not throw away yet."\n\n"You always say," she tells you, "that one should ask before throwing things out."\n\nYou crouch in front of the fridge and laugh until you cannot get up.\n\nThe next day you take it to the laboratory. They find nothing. One tray of ice is too little to prove much. But this time somebody looked.\n\nOn your desk there is a form that you bring up to date every year: WHOM WE CALL FIRST NEXT TIME. The first version was filled in by a group of people round a table in Milwaukee, in the 1990s. In the top box is a man's telephone number. You never did learn his name.\n\nThat day the woman rings again. "The hospital says you called them before I did."\n\nShe pauses. "How did you know to call first?"`,
      'いちばん上の段に、製氷皿がありました。氷は薄い黄色です。横に、母の字の紙が貼ってありました。「8月8日、台風、蛇口の水。まだ捨てないこと」\n\n「あんた、言ってたでしょう」と母。「捨てる前に、まず聞きなさいって」\n\n冷蔵庫の前にしゃがみ込み、笑いすぎて立てなくなりました。\n\n翌日、検査室に持っていきました。何も出ません。製氷皿一つでは、たいした証明にはなりません。でも今度は、探した人がいます。\n\n机には、毎年書き直している表があります。「次のとき、最初に電話する相手」。初版は1990年代、ミルウォーキーで、大勢でテーブルを囲んで埋めたものです。いちばん上の欄には、ある男性の電話番号。名前は、とうとう知らないままでした。\n\nその日、あの女性からまた電話がありました。「病院が言うんです。私より先に、そちらから電話があったって」\n\n少し間がありました。「どうして、先に電話しようと思ったんですか」'), [fx('clusterDetectionDays', -4), fx('trust', 6)]),
    'e.names': ending('e.names', 'bittersweet', T('每天八杯', 'Eight Glasses a Day', '毎日八杯'), T(
      '冷凍庫裡沒有什麼特別的東西。年糕是 2012 年的，你們決定不追究。\n\n你們的調查寫進了教科書：十年的濁度、護理之家、冰塊、電話。考試會考。學生都記得 403,000 這個數字。\n\n很少有人記得 54。\n\n你自己也是後來才發現的。當年那份報告有九十頁，談病友團體、談下次該先通知誰的，只有一行，寫在附錄。\n\n那天打電話來的太太，後來沒有再打。你查了一下，她先生的醫院，在她打來兩天以後，才收到一般公文。\n\n你媽把一杯水放在你面前，熱的。「想什麼？」\n\n「想一個人，」你說，「他很聽話，每天都喝八杯。」',
      `There is nothing out of the ordinary in the freezer. The rice cake is from 2012, and the two of you decide to let the matter rest.\n\nThe investigation is in the textbooks: ten years of turbidity, the nursing homes, the ice, the telephones. It comes up in examinations. Every student remembers the figure of 403,000.\n\nFew remember 54.\n\nYou noticed it late yourself. That report ran to ninety pages. On patient groups, and on whom to tell first next time, it had one line, in an appendix.\n\nThe woman who rang that day did not ring again. You look into it. Her husband's hospital had its notice by ordinary post, two days after her call.\n\nYour mother puts a glass of water in front of you. It is hot. "What are you thinking about?"\n\n"Somebody," you say. "He did as he was told. Eight glasses, every day."`,
      '冷凍庫に、変わったものはありませんでした。餅は2012年のもので、これ以上は追及しないことにしました。\n\nあの調査は教科書に載りました。十年分の濁度、介護施設、氷、電話。試験にも出ます。学生はみな、403,000という数字を覚えています。\n\n54を覚えている人は、ほとんどいません。\n\n自分でも、気づいたのはあとになってからでした。あの報告書は九十ページ。患者団体のこと、次は誰に先に知らせるべきかを書いたのは、付録の一行だけでした。\n\nあの日電話をくれた女性から、もう電話はありませんでした。調べてみると、ご主人の病院に通常の文書が届いたのは、彼女の電話の二日後でした。\n\n母が水を一杯、目の前に置きました。温かいお湯です。「何を考えてるの」\n\n「ある人のこと」とあなたは答えます。「言いつけを守って、毎日八杯、飲んでいた人」'), [fx('clusterDetectionDays', -2), fx('trust', 2)]),
    'e.word': ending('e.word', 'pyrrhic', T('這次是真的', 'This Time It Is True', '今度は本当です'), T(
      '冷凍庫塞得滿滿的，全是水。一瓶一瓶，你媽凍的。\n\n「新聞說可以喝了。」你說。\n\n「新聞上次也這樣說。」她關上門。\n\n你們什麼都查對了。水、廠、蟲、人數，一樣不差，論文寫得漂亮。可是當年在密爾瓦基，餐廳裡那四隻蓋住杯子的手，很久都沒有放開。\n\n證據可以花幾個星期補齊。一句說得不好的話，要花好幾年，有時候補不回來。\n\n你後來教新人寫新聞稿，第一課只有六個字，寫在白板上，不准擦。\n\n「我們還不知道。」\n\n新人舉手：「老師，那下面呢？」\n\n「下面寫，什麼時候會告訴他們。然後，要做到。」',
      `The freezer is packed full, and all of it is water. Bottle after bottle, frozen by your mother.\n\n"The news says it is safe to drink now," you say.\n\n"That is what the news said last time." She shuts the door.\n\nYou got everything right. The water, the plant, the parasite, the number: not one mistake, and a handsome paper. But in Milwaukee those four hands stayed over those four glasses for a very long time.\n\nEvidence can be made good in a few weeks. A careless sentence takes years, and sometimes it cannot be made good at all.\n\nNowadays you teach new staff how to write for the press. The first lesson is five words on the whiteboard, and nobody may wipe them off.\n\n"We do not know yet."\n\nA new recruit puts up a hand. "And what comes after that?"\n\n"When you will tell them," you say. "And then you do."`,
      '冷凍庫はぎっしり詰まっていました。全部、水です。母が一本ずつ凍らせたのです。\n\n「ニュースでは、もう飲めるって」とあなた。\n\n「この前も、ニュースはそう言ってた」。母は扉を閉めました。\n\n調査は全部、正しかったのです。水も、浄水場も、虫も、人数も、一つの間違いもなく、論文も立派でした。けれどミルウォーキーの食堂で、コップにかぶせられた四つの手は、長いこと離れませんでした。\n\n証拠は数週間でそろえられます。まずい一言を取り戻すには何年もかかり、取り戻せないこともあります。\n\n今は新人に、報道発表の書き方を教えています。最初の授業は、ホワイトボードに書いた一行だけ。消すのは禁止です。\n\n「まだ分かりません」\n\n新人が手を挙げました。「先生、その続きは？」\n\n「いつ伝えるかを書く」とあなたは言います。「そして、必ず守る」'), [fx('clusterDetectionDays', -1), fx('trust', -4)]),
    'e.cows': ending('e.cows', 'pyrrhic', T('牛的更正啟事', 'A Correction, on Behalf of the Cow', '牛のための訂正記事'), T(
      '冷凍庫最下面那一包，打開來，是牛肉。標籤上寫著 1997 年。\n\n你媽說是她寫反了，是 2014 年買的。可是你還是看了很久。\n\n那份報告有你的簽名：「來源：牛。」幾年後，基因說比較像人。更正登在很後面的地方，很小一塊。最前面那一版，早就被影印了幾千份。\n\n後來很多年，城裡談到保護湖水，大家想到的都是牧場的圍籬。污水管的預算，排在很後面。沒有人說謊，只是有一個空格，你填得太快。\n\n你在退休前的最後一堂課，放了一張投影片，是一頭牛，在嚼草。\n\n「這位，」你說，「我欠牠一個道歉。」\n\n全班都笑了。你等他們笑完。「欠大家的，比較多。」',
      `The parcel at the bottom turns out to be beef. The label says 1997.\n\nYour mother says she wrote it wrong and bought it in 2014. You look at it for a long time all the same.\n\nThe report carries your signature: "Source: cattle." A few years later the genes pointed to people instead. The correction appeared a long way back, and it was very small. The first version had already been photocopied by the thousand.\n\nFor years afterwards, when the city talked about protecting the lake, people thought of fences round pastures. The money for sewers came a long way down the list. Nobody had lied. There was an empty box, and you filled it in too soon.\n\nIn your last lecture before you retire there is a slide of a cow, chewing.\n\n"I owe this one an apology," you say.\n\nEverybody laughs. You wait until they have finished. "I owe the rest of you rather more."`,
      'いちばん下の包みを開けると、牛肉でした。ラベルには1997年とあります。\n\n母は、書き間違いで、買ったのは2014年だと言います。それでも、長いこと見つめていました。\n\nあの報告書には、あなたの署名があります。「感染源：牛」。数年後、遺伝子は、むしろ人のほうを指しました。訂正はずっと後ろのページに、ごく小さく載っただけ。最初の版は、もう何千部も写されていました。\n\nそれから何年も、湖を守る話になると、誰もが牧場の柵を思い浮かべました。下水管の予算は、ずっとあと回し。誰も嘘はついていません。空欄が一つあって、あなたが早く埋めすぎただけです。\n\n定年前の最後の講義で、スライドを一枚映しました。草をかむ牛です。\n\n「この方に」とあなたは言います。「私は謝らなければなりません」\n\n皆が笑いました。笑い終わるのを待って、続けます。「皆さんには、もっと」'), [fx('clusterDetectionDays', 1), fx('trust', -2)]),
    'e.passed': ending('e.passed', 'grim', T('合格', 'It Passes', '合格'), T(
      '你媽把東西全部倒進垃圾袋，打了一個很緊的結。你慢了一步。\n\n「有什麼要緊的嗎？」她問。\n\n「應該沒有。」你說。\n\n當年你們的報告，結論是「疑似與自來水有關」。中間少了好幾塊：該問的沒有問，該留的沒有留。有人問起，就說：當時的檢驗，全部合格。\n\n好幾年過去，別的城市也有人拉肚子，也有人打電話去水廠，對方也很客氣地傳真來一張蓋了章的紙。他們找到你們的報告，翻到最後一頁，沒有看到一個能用的數字。\n\n你倒了一杯水。煮過的。你從來沒有懷疑過自己這個習慣，只是忘了告訴別人為什麼。',
      `Your mother tips everything into a rubbish bag and ties it with a very tight knot. You are one step too late.\n\n"Was there anything important?" she asks.\n\n"I do not suppose so," you say.\n\nYour report concluded that the outbreak was "possibly related to tap water". Too many pieces were missing: questions not asked, things not kept. When people wanted to know, the answer was that every test at the time had passed.\n\nYears go by. In another city people have diarrhoea too, and somebody rings the water plant, and a polite voice faxes a sheet of paper with a stamp on it. They find your report and turn to the last page. There is not one figure there that they can use.\n\nYou pour a glass of water. It has been boiled. You never once doubted the habit. You only forgot to tell anyone why.`,
      '母は全部をごみ袋に入れ、固く口を結びました。一足遅かったのです。\n\n「大事なもの、あった？」と母が聞きます。\n\n「たぶん、ないよ」とあなたは答えました。\n\nあなたたちの報告書の結論は「水道水との関連が疑われる」。欠けた部分が多すぎました。聞くべきことを聞かず、残すべきものを残さなかったのです。尋ねられれば、こう答えます。当時の検査は、すべて合格でした。\n\n何年かが過ぎ、別の街でも人々がおなかを壊し、誰かが浄水場に電話をかけ、丁寧な声が判の押された紙をファクスしてきました。その人たちはあなたの報告書を見つけ、最後のページを開きます。使える数字は、一つもありませんでした。\n\n水を一杯注ぎます。沸かした水です。この習慣を疑ったことは一度もありません。ただ、理由を誰かに伝えるのを忘れていました。'), [fx('clusterDetectionDays', 3), fx('trust', -3)]),
    'e.timeout': ending('e.timeout', 'catastrophic', T('再等一下', 'A Little Longer', 'もう少しだけ'), T(
      '你們還在等。等通報，等培養，等水樣，等一張誰都不能反駁的紙。\n\n這段時間裡，密爾瓦基的每一個人，照常刷牙，照常泡奶粉，照常把水倒進咖啡機。學校的飲水機前面，照常排著隊。\n\n最後，叫大家煮水的不是你們。一位醫師受不了，自己打電話給電視台。全城在晚間新聞裡，第一次聽說這件事，然後轉頭問：衛生局呢？\n\n水樣的結果，在那之後才到。陽性。你們終於可以說話了。\n\n半夜有一通電話，聲音很輕，很有禮貌。「我只是想問，這件事，你們是什麼時候開始懷疑的？」\n\n你拿著話筒，看著桌上星期一早上的筆記。\n\n你什麼也沒說。你知道是哪一天。',
      `You are still waiting. For reports, for cultures, for water samples, for a sheet of paper that nobody can argue with.\n\nMeanwhile everyone in Milwaukee cleans their teeth as usual, mixes the baby's milk as usual, and pours water into the coffee machine as usual. At the school drinking fountains the children queue as usual.\n\nIn the end it is not you who tells them to boil the water. A doctor can stand it no longer and rings the television station. The city hears of it for the first time on the evening news. Then it turns round and asks: and where is the Health Department?\n\nThe water results arrive after that. Positive. At last you are allowed to speak.\n\nIn the middle of the night there is a call. The voice is soft, with beautiful manners. "I only wanted to ask. When did you people first begin to wonder?"\n\nYou hold the receiver and look at your notes from Monday morning.\n\nYou say nothing. You know exactly which day it was.`,
      'まだ待っています。報告を、培養を、水の検査を、誰も反論できない一枚の紙を。\n\nその間もミルウォーキーの人たちは、いつもどおり歯をみがき、いつもどおり赤ちゃんのミルクを作り、いつもどおりコーヒーメーカーに水を注ぎます。学校の水飲み場には、いつもどおりの列。\n\n結局、水を沸かすよう知らせたのは、あなたたちではありませんでした。たまりかねた一人の医師が、自分でテレビ局に電話したのです。街は夜のニュースで初めてそれを知り、振り返って尋ねました。衛生局は、何をしていたのか。\n\n水の検査結果が届いたのは、そのあとです。陽性。ようやく、話せるようになりました。\n\n夜中に電話が鳴りました。静かな、とても礼儀正しい声です。「一つだけ、伺いたかったんです。皆さんは、いつから疑っていたんですか」\n\n受話器を握ったまま、机の上の、月曜の朝のメモを見ます。\n\n何も言えませんでした。何日だったか、あなたは知っています。'), [fx('clusterDetectionDays', 6), fx('trust', -8)]),
  },
  exhibits: {
    'x.calls': table(T('星期一早上的電話', 'The calls of Monday morning', '月曜の朝の電話'),
      [T('誰打來', 'Who rang', '電話の相手'), T('說了什麼', 'What they said', '話の内容')],
      [[T('學校與職場', 'Schools and workplaces', '学校と職場'), T('大量缺席，學生和老師都有', 'Many absent, pupils and teachers alike', '欠席が多数。生徒も教師も')],
        [T('部分藥局', 'Some chemists', '一部の薬局'), T('止瀉藥賣完', 'Out of diarrhoea medicine', '下痢止めが売り切れ')],
        [T('醫院', 'Hospitals', '病院'), T('員工請假；部分實驗室的腸道細菌培養基不夠用', 'Staff off sick; some laboratories short of plates for gut bacteria', '職員が病欠。一部の検査室で腸内細菌用の培地が不足')],
        [T('報社、縣內其他衛生單位', 'A newspaper, other health offices in the county', '新聞社、郡内のほかの保健部門'), T('「你們知道發生什麼事嗎？」', '"Do you know what is going on?"', '「何が起きているか、ご存じですか」')]],
      T('依事後報告整理；電話中的對話為創作。', 'Compiled from later reports. The words spoken are invented.', '事後の報告をもとに整理。会話は創作。')),
    'x.lab': table(T('實驗室驗了什麼', 'What the laboratories tested for', '検査室が調べたもの'),
      [T('項目', 'Test', '検査'), T('期間', 'Period', '期間'), T('件數', 'Specimens', '件数'), T('陽性', 'Positive', '陽性')],
      [[T('沙門氏菌', 'Salmonella', 'サルモネラ'), T('3/1–4/16', '1 Mar to 16 Apr', '3/1〜4/16'), 2300, 20],
        [T('志賀氏菌', 'Shigella', '赤痢菌'), T('3/1–4/16', '1 Mar to 16 Apr', '3/1〜4/16'), 2300, 10],
        [T('彎曲桿菌', 'Campylobacter', 'カンピロバクター'), T('3/1–4/16', '1 Mar to 16 Apr', '3/1〜4/16'), 2300, 11],
        [T('隱孢子蟲（醫師指定才驗）', 'Cryptosporidium (only if ordered)', 'クリプトスポリジウム（指定時のみ）'), T('3/1–4/6', '1 Mar to 6 Apr', '3/1〜4/6'), 42, 12],
        [T('隱孢子蟲（改為全部都驗）', 'Cryptosporidium (every specimen)', 'クリプトスポリジウム（全検体）'), T('4/8–4/16', '8 to 16 Apr', '4/8〜4/16'), 1009, 331]],
      T('14 家實驗室中，12 家原本只在醫師指定時才驗隱孢子蟲。這張表是事後彙整的，你們當時手上只有其中一部分。', 'Twelve of 14 laboratories tested for Cryptosporidium only when asked. The table was put together afterwards. At the time you had only part of it.', '14の検査室のうち12は、指定がなければクリプトスポリジウムを調べていなかった。表は事後にまとめたもので、当時手元にあったのは一部だけ。')),
    'x.map': map(T('兩座淨水場，一座城市', 'Two plants, one city', '二つの浄水場、一つの街'), [43.02, -87.91], 12, [
      [43.066, -87.873, 'site', T('北廠', 'North plant', '北の浄水場')],
      [42.973, -87.92, 'source', T('南廠', 'South plant', '南の浄水場')],
      [43.0418, -87.9097, 'site', T('市衛生局', 'Health Department', '市衛生局')],
    ]),
    'x.stamp': doc(T('水質報告（傳真）', 'Water quality report (fax)', '水質報告（ファクス）'), T(
      '處理後水，兩廠。\n\n大腸桿菌群：未檢出。\n\n濁度：符合規定。\n\n結論：符合州標準。\n\n（格式為重建。1993 年 2 至 4 月，兩座廠的出水確實都沒有驗出大腸桿菌群，也都符合當時的州標準。）',
      'Treated water, both plants.\n\nColiform bacteria: not detected.\n\nTurbidity: within requirements.\n\nConclusion: meets state standards.\n\n(The layout is a reconstruction. From February to April 1993 no coliforms were in fact found in the treated water of either plant, and both met the state standards of the day.)',
      '処理後の水、両浄水場。\n\n大腸菌群：検出せず。\n\n濁度：規定の範囲内。\n\n結論：州の基準に適合。\n\n（書式は再現。1993年2〜4月、どちらの浄水場の処理水からも大腸菌群は実際に検出されず、当時の州の基準を満たしていた。）')),
    'x.turb': trend(T('南廠出水的濁度，三把尺', 'South plant turbidity, three rulers', '南浄水場の濁度、三つの物差し'), '1993-03-14', 'NTU', 2,
      [[0, 0.22], [1, 0.24], [2, 0.2], [3, 0.25], [4, 0.35, 1], [5, 0.3], [6, 0.33], [7, 0.35], [8, 0.38], [9, 0.55], [10, 0.6], [11, 0.75], [12, 0.9], [13, 1.2], [14, 1.7, 1], [15, 1.3], [16, 1.7, 1], [17, 0.9], [18, 0.5], [19, 0.47], [20, 0.7], [21, 1.1], [22, 1.5, 1]], [
        [T('州標準', 'State standard', '州の基準'), { stamp: T('合格', 'PASSES', '合格') }],
        [T('它自己的十年', 'Own ten years', '自分自身の十年'), { value: 0.4, line: T('十年最高 0.4', 'Ten-year high: 0.4', '十年間の最高 0.4') }],
        [T('北廠同期', 'North plant', '同じ時期の北'), { value: 0.45, line: T('北廠沒有超過 0.45', 'North never above 0.45', '北は0.45を超えず') }],
      ], T('實心點是文獻寫明的數值：3 月 18 日 0.35，28 日與 30 日 1.7，4 月 5 日 1.5。其他日子是依文字描述畫的示意。文獻只說符合當時的州標準，我們沒有讀到數值，所以那把尺上只有一個章。', 'Solid dots are values stated in the literature: 0.35 on 18 March, 1.7 on 28 and 30 March, 1.5 on 5 April. The other days are drawn from its description and are illustrative. The literature says that the state standards were met. We did not find the figure, so that ruler carries nothing but a stamp.', '塗りつぶした点は文献に明記された値。3月18日0.35、28日と30日1.7、4月5日1.5。ほかの日は記述をもとにした例示。文献には当時の州の基準に適合したとあるが、数値は確認できていないため、その物差しには判だけが押してある。')),
    'x.peaks': timeline(T('誰先知道？各種訊號的高峰', 'Who knew first? The peak of each signal', '誰が先に知ったのか。それぞれの信号のピーク'), [
      [T('3 月 28 日', '28 March', '3月28日'), T('南廠的濁度', 'Turbidity at the south plant', '南の浄水場の濁度')],
      [T('3 月 29 日', '29 March', '3月29日'), T('南區民眾打電話抱怨水質：一天 47 通，平常平均 0.6 通。疫情後才有人整理', 'Complaints about the water from the south side: 47 calls in one day, against an average of 0.6. Nobody added them up until afterwards', '南部の住民からの水の苦情。一日47件、ふだんは平均0.6件。集計されたのは流行のあと')],
      [T('4 月 3 日', '3 April', '4月3日'), T('水瀉發病（事後電話調查）', 'Onset of watery diarrhoea (from the later telephone survey)', '水のような下痢の発症（のちの電話調査）')],
      [T('4 月 4 日', '4 April', '4月4日'), T('南區急診的腸胃症狀', 'Stomach complaints in emergency rooms in the south', '南部の救急、胃腸の症状')],
      [T('4 月 5 日', '5 April', '4月5日'), T('南區護理之家的腹瀉', 'Diarrhoea in nursing homes in the south', '南部の介護施設の下痢')],
      [T('4 月 6 日', '6 April', '4月6日'), T('南區學校缺席', 'Absence from schools in the south', '南部の学校の欠席')],
      [T('4 月 12 日', '12 April', '4月12日'), T('實驗室確診，比民眾抱怨的高峰晚了兩個星期', 'Laboratory diagnoses, two weeks after the peak of the complaints', '検査による確定診断。苦情のピークから二週間後')],
    ]),
    'x.ice': table(T('冰塊裡的卵囊', 'Oocysts in the ice', '氷の中のオーシスト'),
      [T('製冰日期', 'Made on', '製造日'), T('融化的量', 'Melted', '溶かした量'), T('薄膜過濾（每 100 公升）', 'Membrane filter (per 100 litres)', '膜ろ過（100リットルあたり）'), T('濾芯過濾（每 100 公升）', 'Cartridge filter (per 100 litres)', 'カートリッジろ過（100リットルあたり）')],
      [[T('3 月 25 日', '25 March', '3月25日'), T('3 塊，639 公升', '3 blocks, 639 litres', '3個、639リットル'), 13.2, 2.6], [T('4 月 9 日', '9 April', '4月9日'), T('3 塊，639 公升', '3 blocks, 639 litres', '3個、639リットル'), 6.7, 0.7]],
      T('薄膜孔徑 0.45 微米，濾芯 1 微米。4 月 9 日是南廠關閉的那一天。作者認為，這些數字大幅低估了高峰時的濃度。', 'The membrane had pores of 0.45 micron, the cartridge 1 micron. The south plant closed on 9 April. The authors considered these figures far below the concentration at the peak.', '膜の孔径は0.45マイクロメートル、カートリッジは1マイクロメートル。4月9日は南の浄水場が止まった日。著者らは、ピーク時の濃度を大幅に下回る数字だと考えている。')),
    'x.phone': survey(T('隨機撥號', 'Dialling at random', '無作為に電話をかける'), { homes: 613, people: 1663, ill: 436, population: 1610000, usual: 16000 },
      T('一點是一個人，亮的是水瀉。先撥幾戶，再撥完全部，看推估的範圍怎麼縮小。總戶數、人數與病例數是史實，接電話的順序是示意。計算時先把比率取到整數；範圍是扣掉平常病例以前的。', 'One dot is one person, and the bright ones had watery diarrhoea. Dial a few homes, then all of them, and watch the range narrow. The totals of homes, people and cases are real. The order in which they answer is illustrative. The percentage is rounded before it is multiplied, and the range is before the usual cases are taken off.', '点は一人、明るい点は水のような下痢をした人。まず数軒、それから全部にかけて、推定の幅が狭まる様子を見てください。世帯数、人数、患者数は史実で、電話に出る順番は例示。割合を整数に丸めてから掛けており、範囲は、ふだんの分を引く前のものです。')),
    'x.zones': table(T('住在哪裡，在哪裡上班', 'Where they lived, and where they worked', '住んでいる場所と、働いている場所'),
      [T('誰', 'Who', '対象'), T('水瀉', 'Watery diarrhoea', '水のような下痢'), T('相對風險', 'Relative risk', '相対リスク')],
      [[T('住南廠供水區', 'Lived in the south plant\'s area', '南の給水区域に居住'), '52%', '3.6'], [T('住中間地帶，兩廠的水都有', 'Lived in the middle, with water from either', '中間の区域に居住（両方の水）'), '33%', '2.4'], [T('住北廠供水區', 'Lived in the north plant\'s area', '北の給水区域に居住'), '26%', '1.8'], [T('住供水區外（對照）', 'Lived outside (comparison)', '給水区域の外に居住（対照）'), '15%', '1'],
        [T('住在外面，在南區上班', 'Lived outside, worked in the south', '区域外に居住、南部で勤務'), '11 / 28 (39%)', '2.6'], [T('住在外面，在別處上班（對照）', 'Lived outside, worked elsewhere (comparison)', '区域外に居住、ほかで勤務（対照）'), '94 / 616 (15%)', '1']],
      T('前四列互相比較，最後兩列另外比較。期間為 1993 年 3 月 1 日至 4 月 28 日。', 'The first four rows are one comparison and the last two another. Period: 1 March to 28 April 1993.', '最初の四行で一つの比較、最後の二行で別の比較。期間は1993年3月1日〜4月28日。')),
    'x.blood': table(T('為了驗鉛而抽的血', 'Blood taken to test for lead', '鉛を調べるために採った血液'),
      [T('住在哪裡', 'Lived in', '住所'), T('兒童人數', 'Children', '子どもの人数'), T('一開始有抗體', 'Antibodies at first', '最初の抗体陽性率'), T('五週後', 'Five weeks later', '五週間後')],
      [[T('南區', 'South', '南部'), 218, '15%', '82%'], [T('北區', 'North', '北部'), 335, '20%', '43%']],
      T('對其中一種抗原的結果；另一種抗原的走勢相同（南區 17% 到 87%，北區 22% 到 46%）。1993 年 3 至 5 月採血，2001 年發表。', 'Results for one of two antigens. The other moved in the same way (south 17% to 87%, north 22% to 46%). Blood taken March to May 1993, published 2001.', '二種類の抗原のうち一つの結果。もう一つも同じ傾向（南17％から87％、北22％から46％）。採血は1993年3〜5月、発表は2001年。')),
    'x.names': table(T('死亡證明', 'Death certificates', '死亡診断書'),
      [T('期間', 'Period', '期間'), T('寫著隱孢子蟲病', 'Mentioning cryptosporidiosis', 'クリプトスポリジウム症の記載')],
      [[T('疫情前，約兩年', 'About two years before', '流行前、約二年'), 4], [T('疫情後，約兩年', 'About two years after', '流行後、約二年'), 54]],
      T('疫情後的 54 人中，85% 的根本死因是愛滋病。另外，疫情後半年內，沒有寫隱孢子蟲病的愛滋病死亡，也比預期多 19 人（95% 信賴區間 12–26）。不同文獻的死亡數從至少 50 人到超過 100 人都有，沒有單一的確定值。', 'Of the 54, 85% had AIDS as the underlying cause. In the first six months there were also 19 more AIDS deaths than expected that did not mention cryptosporidiosis (95% CI 12 to 26). Published counts of deaths run from at least 50 to more than 100. There is no single certain figure.', '流行後の54人のうち、85％は原死因がエイズ。さらに流行後の半年間、クリプトスポリジウム症の記載がないエイズによる死亡も、予測より19人多かった（95％信頼区間12〜26）。文献によって死者数は少なくとも50人から100人超まで幅があり、確かな一つの数字はない。')),
    'x.fix': timeline(T('尺是怎麼換的', 'How the ruler was changed', '物差しはこうして変わった'), [
      [T('1993 年', '1993', '1993年'), T('南廠：重新裝好監測儀，每座濾池連續測濁度，超過 0.3 NTU 就警報並停機；不再回收反沖洗水', 'South plant: the monitor is put in properly, every filter is measured without a break, and above 0.3 NTU it sounds an alarm and stops. Backwash water is no longer fed back', '南の浄水場：監視装置を正しく設置し、全ろ過池の濁度を連続測定。0.3NTUを超えると警報が鳴り停止。逆洗水の再利用を中止')],
      [T('1993 年 9 月起', 'From September 1993', '1993年9月から'), T('護理之家、實驗室與水質的長期監測；市、州與水廠事先約定通報順序', 'Lasting watch over nursing homes, laboratories and water. City, state and water works agree who tells whom', '介護施設、検査室、水質の長期監視。市、州、水道局が連絡の順序を取り決め')],
      [T('1998 年', '1998', '1998年'), T('兩座廠啟用臭氧。同年聯邦新規則，適用於大型系統：過濾水濁度每月至少 95% 的測量值不得超過 0.3 NTU，任何時候不得超過 1 NTU', 'Ozone at both plants. In the same year a new federal rule for large systems: at least 95% of each month\'s readings of filtered water no higher than 0.3 NTU, and none above 1 NTU', '両浄水場でオゾン処理を開始。同年、大規模な水道への連邦の新規則：ろ過水の濁度は毎月少なくとも95％の測定で0.3NTU以下、いかなるときも1NTUを超えない')],
      [T('2006 年', '2006', '2006年'), T('聯邦規則要求監測原水中的隱孢子蟲，污染較高者須增加處理', 'Federal rules require source water to be tested for Cryptosporidium, and more treatment where there is more of it', '連邦規則で、原水中のクリプトスポリジウムの監視と、汚染の多い水源での追加処理を義務づけ')],
      [T('2013 年', '2013', '2013年'), T('二十年來已投入 4.17 億美元，每年檢測超過 500 種物質', 'In twenty years 417 million dollars have been spent. More than 500 substances are tested for', '二十年間の投資は4億1,700万ドル。検査する物質は500種以上')],
    ]),
    'x.taipei': table(T('二十二年後，台北', 'Twenty-two years on, Taipei', '二十二年後、台北'),
      [T('什麼', 'What', '項目'), T('紀錄', 'On record', '記録')],
      [[T('原水濁度，2015 年 8 月 8 日', 'River water, 8 August 2015', '原水の濁度、2015年8月8日'), T('一小時內從 10,000 升到 39,300 NTU；淨水場約能處理 6,000', 'From 10,000 to 39,300 NTU within an hour. The plant can handle about 6,000', '一時間で10,000から39,300NTUへ。浄水場が処理できるのは約6,000')],
        [T('出水濁度，8 月 9 至 10 日', 'Treated water, 9 to 10 August', '処理水の濁度、8月9〜10日'), T('回到 2 度以下，官員表示符合國家標準；住家的水塔裡可能仍是先前的濁水', 'Below 2 again, which officials said met the national standard. Roof tanks might still hold the earlier cloudy water', '2度以下に回復し、当局は国の基準に適合と説明。住宅のタンクには、前の濁った水が残っている可能性があった')],
        [T('疾管署', 'Taiwan CDC', '疾病管制署'), T('建議煮沸後再飲用，或暫時改喝包裝水；檢查蓄水池', 'Advised boiling before drinking, or bottled water for the time being, and checking water tanks', '沸かしてから飲むか、当面はボトル入りの水を。貯水槽の点検も呼びかけ')],
        [T('飲用水水質標準（2027 年 1 月查）', 'Drinking water standards (read in January 2027)', '飲用水水質基準（2027年1月確認）'), T('濁度上限 2 NTU；暴雨使水源超過 1,500 NTU 時放寬為 4。項目中沒有看到隱孢子蟲', 'Turbidity limit 2 NTU, or 4 when storms push the source above 1,500. We did not see Cryptosporidium on the list', '濁度の上限は2NTU。豪雨で水源が1,500NTUを超えるときは4に緩和。項目にクリプトスポリジウムは見当たらない')]],
      T('我們沒有讀到這次濁水造成隱孢子蟲疫情的紀錄。打電話的太太和你媽的冷凍庫，都是虛構。', 'We found no record of a Cryptosporidium outbreak from this water. The caller and your mother\'s freezer are fiction.', 'この濁り水でクリプトスポリジウムの流行が起きたという記録は見つからなかった。電話の女性と母の冷凍庫は架空。')),
  },
  debrief: {
    history: T(
      '1993 年 3 月下旬，密爾瓦基南區 Howard Avenue 淨水場的出水濁度異常升高。4 月 5 日，市衛生局從學校與職場缺席、藥局止瀉藥短缺得知異常。次日，官方仍表示與自來水無關。4 月 7 日，兩家實驗室在 7 名成人的檢體中找到隱孢子蟲，市長當晚宣布先煮沸再飲用；4 月 9 日南廠關閉。\n\n護理之家的資料顯示，南區腹瀉盛行率是北區的六倍。南區一家公司在 3 月 25 日與 4 月 9 日製作的冰塊都驗出卵囊。隨機電話調查推估，約 403,000 人因疫情水瀉，是美國有紀錄以來最大的水媒疫情。約 4,400 人住院。\n\n疫情後約兩年內，54 張死亡證明記載隱孢子蟲病，85% 的根本死因為愛滋病；疫情前約兩年只有 4 張。卵囊最初從哪裡進入密西根湖，至今沒有確定；後來的基因分型顯示，較可能來自人類糞便。\n\n當時的水質，符合州與聯邦的規定。',
      `In late March 1993 the turbidity of water leaving the Howard Avenue plant, on the south side of Milwaukee, rose far beyond its usual range. On 5 April the city Health Department learned of trouble through absences from school and work and a shortage of diarrhoea medicine. The next day officials were still saying that the water was not involved. On 7 April two laboratories found Cryptosporidium in samples from seven adults, and that night the mayor told people to boil their water. The south plant closed on 9 April.\n\nIn nursing homes diarrhoea was six times as common in the south as in the north. Ice made by a company on the south side on 25 March and 9 April contained oocysts. A random telephone survey put the number with watery diarrhoea caused by the outbreak at about 403,000, the largest waterborne outbreak on record in the United States. About 4,400 were admitted to hospital.\n\nIn about two years after the outbreak 54 death certificates mentioned cryptosporidiosis, and on 85% of them the underlying cause was AIDS. In about two years before there were four. Where the oocysts first entered Lake Michigan was never established. Later genotyping points to human waste as the likelier source.\n\nThe water met the state and federal rules then in force.`,
      '1993年3月下旬、ミルウォーキー南部のハワード・アベニュー浄水場で、処理水の濁度がふだんの範囲を大きく超えました。4月5日、市衛生局は学校や職場の欠席と、薬局の下痢止め不足から異変を知ります。翌日になっても、当局は水道水との関係を否定していました。4月7日、二つの検査室が成人7人の検体からクリプトスポリジウムを見つけ、市長がその夜、水を沸かして飲むよう発表。4月9日、南の浄水場が止まりました。\n\n介護施設の下痢は、南が北の六倍でした。南部の会社が3月25日と4月9日に作った氷からも、オーシストが検出されます。無作為の電話調査から、流行による水のような下痢は約403,000人と推定され、記録に残る米国最大の水系感染となりました。入院は約4,400人。\n\n流行後の約二年間、クリプトスポリジウム症が記された死亡診断書は54枚で、85％の原死因はエイズでした。流行前の約二年間は4枚です。オーシストが最初にどこからミシガン湖に入ったのかは、特定されていません。のちの遺伝子型の解析では、人の糞便に由来する可能性が高いとされています。\n\n当時の水は、州と連邦の規則に適合していました。'),
    lessons: [
      T('藥局、學校、抱怨電話，往往比診斷書早。平常就講好誰把什麼數字告訴誰，出事時才來得及。', 'Chemists, schools and complaints often speak before the diagnoses do. Agree in quiet times who passes which figure to whom, or there will be no time when it matters.', '薬局、学校、苦情の電話は、診断書より早く知らせてくれることが多い。誰が何の数字を誰に伝えるか、平時に決めておく。'),
      T('「合格」只回答一個問題。再問一個：它還像平常的自己嗎？', '"It passes" answers one question. Ask another: is it still like itself?', '「合格」が答えるのは一つの問いだけ。もう一つ尋ねる。それは、いつもの姿か。'),
      T('聽到「沒有驗到」，先問有沒有找過。需要特別指定的檢驗，大規模水瀉時要主動做。', 'Before you accept "not found", ask whether anyone looked. Where a test must be specially ordered, order it yourself when many people have watery diarrhoea.', '「見つからない」と聞いたら、探したのかを尋ねる。指定しないと行われない検査は、下痢が大規模に広がったら自分から頼む。'),
      T('還不知道，就說還不知道，並說好什麼時候會再告訴大家。太早排除一個來源，會賠掉下一次警告。', 'If you do not know, say so, and say when you will tell people more. Rule out a source too soon and you pay for it with your next warning.', '分からないうちは「まだ分からない」と言い、次にいつ知らせるかを約束する。早すぎる否定は、次の警告の信用を失わせる。'),
      T('四十萬人裡，承受最重的是最脆弱的少數人。警告要先送到他們和照顧他們的人手上。', 'Among four hundred thousand, the heaviest burden fell on a small and vulnerable few. A warning must reach them, and those who care for them, first.', '四十万人の中で最も重い負担を負ったのは、少数の弱い立場の人たちだった。警告は、まずその人たちと、支える人たちに届ける。'),
    ],
    sources: [
      'Mac Kenzie WR et al. A massive outbreak in Milwaukee of cryptosporidium infection transmitted through the public water supply. N Engl J Med 1994;331:161-167',
      'Proctor ME, Blair KA, Davis JP. Surveillance data for waterborne illness detection. Epidemiol Infect 1998;120:43-54',
      'Corso PS et al. Cost of illness in the 1993 waterborne Cryptosporidium outbreak, Milwaukee, Wisconsin. Emerg Infect Dis 2003;9:426-431',
      'Hoxie NJ et al. Cryptosporidiosis-associated mortality following a massive waterborne outbreak in Milwaukee, Wisconsin. Am J Public Health 1997;87:2032-2035',
      'McDonald AC et al. Cryptosporidium parvum-specific antibody responses among children residing in Milwaukee during the 1993 waterborne outbreak. J Infect Dis 2001;183:1373-1379',
      'Peng MM et al. Genetic polymorphism among Cryptosporidium parvum isolates. Emerg Infect Dis 1997;3:567-573; Zhou L et al. J Clin Microbiol 2003;41:5254-5257',
      'Encyclopedia of Milwaukee, "Cryptosporidium"; Scientific American (2023), on the 30th anniversary',
      'US EPA. Interim Enhanced Surface Water Treatment Rule (1998); Long Term 2 Enhanced Surface Water Treatment Rule (2006)',
      'Taipei, August 2015: China Times, Liberty Times and The News Lens, 10 and 11 August 2015; Taiwan Drinking Water Quality Standards',
    ],
    dramatized: T(
      '你、你的保溫瓶、同事、檢驗師、操作員、打電話來的先生、製冰公司老闆與餐廳服務生的話，都是創作；我們讀到的資料沒有提到台灣人參與。有些片段由一兩句記載改編：市長問「你會喝嗎？」、疫學家回答「不會」，見於後來的報導；「先煮沸、丟掉冰塊」與大冰塊是史實，冰塊差點被丟掉則是虛構。\n\n時鐘是遊戲機制，不是史實的時間表；等待的小時數為自訂。護理之家的結果在煮沸建議的隔天才算出來，遊戲照這個順序。濁度圖的大部分日子與電話接通的順序是示意。「下一次，先打給誰」的表格、以牛為來源的報告與更正，以及台北的尾聲，都是虛構；2015 年颱風的濁度與疾管署的建議是史實。',
      'You, your flask, your colleagues, the technologist, the operator, the man on the telephone, and the words of the ice company\'s owner and the waitress are invented. Nothing we read mentions anyone from Taiwan. Some moments grow out of a line or two in print. The mayor\'s question, "Would you drink the water?", and the epidemiologist\'s answer come from later reporting. The advice to boil water and discard ice is real, and so are the large blocks of ice. That they were nearly thrown away is fiction.\n\nThe clock is a game device and not a record, and the hours lost by waiting are our own. In history, as here, the nursing home figures came the day after the advice to boil. Most days on the turbidity chart, and the order in which the telephones are answered, are illustrative. The form "Whom we call first next time", the report that blames cattle and its correction, and the coda in Taipei are fiction. The turbidity after the typhoon of 2015 and the advice of Taiwan CDC are real.',
      'あなたと魔法瓶、同僚、検査技師、操作員、電話の男性、そして製氷会社の社長やウェイトレスの言葉は創作です。読んだ資料に、台湾の人についての記述はありません。短い記述をもとにした場面もあります。市長の「あなたなら飲みますか」という問いと疫学者の答えは、のちの報道によるもの。水を沸かし氷を捨てるようにという呼びかけと、大きな氷の塊は史実ですが、危うく捨てられるところだったというのは創作です。\n\n時計はゲームの仕組みで、史実の時刻表ではありません。待つ時間の長さは独自に決めました。介護施設の結果が出たのは、史実でも沸騰の呼びかけの翌日です。濁度の図の大半の日と、電話に出る順番は例示。「次のとき、最初に電話する相手」の表、牛を感染源とした報告と訂正、台北の結びは架空です。2015年の台風後の濁度と、疾病管制署の呼びかけは史実です。'),
  },
};
