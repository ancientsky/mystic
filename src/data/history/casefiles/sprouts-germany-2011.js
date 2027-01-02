// Germany, May to July 2011: Shiga toxin-producing E. coli O104:H4. The story is about recall: a garnish nobody remembers.
// The farm, the restaurant, the importer, the exporter and every private person stay unnamed. Facts: src/data/history/factcheck.js.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, doc, table, map, links, timeline } from '../dsl.js';

const at = (lat, lon, place) => ({ lat, lon, place });
const BERLIN = at(52.54, 13.34, T('德國柏林', 'Berlin, Germany', 'ドイツ・ベルリン'));
const HAMBURG = at(53.57, 9.98, T('德國漢堡', 'Hamburg, Germany', 'ドイツ・ハンブルク'));
const FRANKFURT = at(50.11, 8.68, T('德國法蘭克福', 'Frankfurt, Germany', 'ドイツ・フランクフルト'));
const ALMERIA = at(36.84, -2.46, T('西班牙阿爾梅里亞', 'Almería, Spain', 'スペイン・アルメリア'));
const NORTH = at(53.9, 10.1, T('德國北部，一家餐廳', 'Northern Germany, a restaurant', 'ドイツ北部のレストラン'));
const SAXONY = at(52.8, 9.4, T('德國下薩克森邦', 'Lower Saxony, Germany', 'ドイツ・ニーダーザクセン州'));
const BORDEAUX = at(44.81, -0.55, T('法國波爾多近郊', 'Near Bordeaux, France', 'フランス・ボルドー近郊'));
const TAIPEI = at(25.04, 121.52, T('台北', 'Taipei', '台北'));
const DOOR = T('打開便當盒', 'Open the lunch box', '弁当箱を開ける');

export default {
  id: 'cf.sprouts-germany-2011', kind: 'historical', structure: 'reversal',
  era: { year: 2011, place: T('德國北部', 'Northern Germany', 'ドイツ北部'), lat: 53.57, lon: 9.98 },
  title: T('沒有人記得的配菜', 'The Garnish Nobody Remembered', '誰も覚えていない付け合わせ'),
  subtitle: T('2011 年 5 月至 7 月，德國腸道出血性大腸桿菌 O104:H4', 'E. coli O104:H4 in Germany, May to July 2011', '2011年5月〜7月、ドイツの腸管出血性大腸菌O104:H4'),
  teaser: T(
    '健康的成年人一個接一個腎衰竭。他們住在不同城市，吃過不同餐廳。番茄、小黃瓜、萵苣都有嫌疑，整個歐洲都在丟沙拉。真正的線索，是病人說「沒有，我沒吃」的那一樣東西。',
    'Healthy adults are going into kidney failure, one after another. They live in different cities and ate in different places. Tomatoes, cucumbers and lettuce are all under suspicion, and Europe is throwing its salad away. The real clue is the one thing the patients say they never ate.',
    '健康な大人が、次々と腎不全に陥ります。住む街も、食べた店もばらばら。トマト、キュウリ、レタスが疑われ、ヨーロッパ中でサラダが捨てられています。本当の手がかりは、患者たちが「食べていません」と答えた、ある一品でした。'),
  pov: T('台灣派去德國實習的疫調人員，被編進聯邦調查小組（虛構角色）', 'A Taiwanese field epidemiologist on a training posting, drafted into the German federal team (invented)', '研修でドイツに派遣され、連邦の調査班に加わった台湾の疫学調査員（架空の人物）'),
  difficulty: 4, minutes: 30, tags: ['stec', 'e-coli', 'foodborne', 'traceback', 'case-control', 'cohort', 'recall-bias', 'risk-communication'],
  vars: { proof: 0, voice: 0 },   // proof: how solid the evidence is; voice: how honestly the uncertainty was told
  start: 'n.mail',
  nodes: {
    /* ---------- Act I: who falls ill ---------- */
    'n.mail': scene(T(
      '2011 年 5 月 19 日，柏林。你來聯邦的公共衛生研究所實習，剛學會兩件事：會議真的會準時開始，還有傳真機才是這棟樓最資深的同事。\n\n漢堡衛生單位寄來一封電子郵件：同一家醫院，三個孩子，溶血性尿毒症候群。先是血便，接著紅血球破裂、腎臟停擺。\n\n帶你的組長把信轉寄過來，只加了一行字：「明天去漢堡。」',
      `19 May 2011, Berlin. You are on a posting at the federal public health institute and have learnt two things so far: meetings really do start on time, and the fax machine is the most senior colleague in the building.\n\nAn e-mail arrives from the health authority in Hamburg. One hospital, three children, haemolytic uraemic syndrome. First bloody diarrhoea, then the red cells break up and the kidneys stop.\n\nYour team leader forwards it with a single line: "Hamburg, tomorrow."`,
      '2011年5月19日、ベルリン。連邦の公衆衛生研究所で研修中のあなたが、これまでに学んだことは二つ。会議は本当に時間どおり始まること。そして、この建物でいちばんの古株はファクス機だということ。\n\nハンブルクの保健当局からメールが届きます。一つの病院に、子どもが三人。溶血性尿毒症症候群。血便に始まり、赤血球が壊れ、腎臓が止まります。\n\n指導役の班長が一行だけ添えて転送してきました。「明日、ハンブルクへ」'),
    [
      pick('adults', 'n.ward', T('出發前先打電話：「成人病房有沒有一樣的病人？」', 'Ring ahead: "Are there patients like this on the adult wards?"', '出発前に電話をかける。「成人病棟にも同じ患者さんはいませんか」'), { add: { proof: 1 } }),
      pick('pack', 'n.ward', T('收拾行李，把兒童問卷印好', 'Pack, and print the questionnaire for children', '荷造りをして、子ども用の調査票を印刷する')),
      pick('wait', 'n.ward', T('先等正式通報送到，看看全國的數字', 'Wait for the formal notifications and look at the national figures first', '正式な届出を待ち、まず全国の数字を見る')),
    ], { mood: 'tension', at: BERLIN }),
    'n.ward': scene(T(
      '5 月 20 日，漢堡。你們在兒童病房只待了二十分鐘，成人部的醫師就來敲門。\n\n「你們是來看孩子的？」對方說，「那請跟我來。」\n\n走廊另一頭，病床上躺的是老師、會計、剛跑完半程馬拉松的人。大多數是女性。上星期她們都很健康。',
      `20 May, Hamburg. You have been on the children's ward for twenty minutes when a doctor from the adult side knocks.\n\n"You came for the children?" the doctor says. "Then please come with me."\n\nAt the other end of the corridor the beds hold a teacher, an accountant, somebody who has just run a half-marathon. Most of them are women. Last week they were well.`,
      '5月20日、ハンブルク。小児病棟に入って二十分、成人部門の医師が扉をたたきました。\n\n「お子さんを診に来られたのですか」と医師は言います。「では、こちらへ」\n\n廊下の先のベッドにいたのは、教師、会計士、ハーフマラソンを走り終えたばかりの人。ほとんどが女性です。先週までは、みな元気でした。'),
    go('d.unusual', T('翻開過去十年的紀錄', 'Open the records of the past ten years', '過去十年の記録を開く')), { mood: 'crisis', show: ['x.usual'], at: HAMBURG }),
    'd.unusual': deduce('single', T('和過去十年相比，這次哪一點最能指引調查方向？', 'Set against the past ten years, which feature says most about where to look?', '過去十年と比べて、調査の方向を最もよく示す特徴はどれでしょうか。'), [
      ['bloody', '病人有血便', 'The patients have bloody diarrhoea', '血便があること'],
      ['grown', '病人大多是成年人，而且以女性居多', 'Most patients are adults, and most of those are women', '患者の多くが大人で、しかも女性が多いこと'],
      ['city', '病人住在大城市', 'The patients live in a big city', '患者が大都市に住んでいること'],
    ], 'grown', T(
      '過去十年，這種病有 69% 是五歲以下的孩子；這一次只占 2%。是誰生病，往往先告訴你東西是誰吃的。這指向成年人常吃、孩子常從盤子裡挑掉的食物。但這只是方向，還不是答案。',
      'In the previous ten years 69% of patients with this syndrome were under five. This time it is 2%. Who falls ill is often the first hint of who ate the thing. It points to a food that adults choose and children pick off the plate. That is a direction, not yet an answer.',
      '過去十年、この病気の69％は五歳未満の子どもでした。今回は2％です。誰が病気になったかは、誰がそれを食べたかを最初に教えてくれます。大人が好んで食べ、子どもが皿の端によけるもの。ただし、これは方向であって、まだ答えではありません。'), 'n.beds'),
    'n.beds': scene(T(
      '你坐在床邊問：「發病前幾天，您吃了什麼？」\n\n試試看。十天前的午餐，你記得嗎？她閉著眼睛想了很久：「麵包……番茄。沙拉，好像有小黃瓜。」她很努力。你跟她說，想不起來很正常。\n\n晚上你們把十二份深入訪談攤在旅館的燙衣板上。生菜幾乎人人都提到。生肉和生乳幾乎沒有人吃。芽菜？十二個人裡，只有三個說有。',
      `You sit at the bedside and ask: "What did you eat in the days before you fell ill?"\n\nTry it. Lunch, ten days ago. Do you remember? She closes her eyes and thinks for a long time. "Bread... tomatoes. A salad. I think there was cucumber." She is trying very hard. You tell her it is normal not to remember.\n\nThat night you spread twelve long interviews over the hotel ironing board. Nearly everybody mentions raw salad vegetables. Hardly anybody ate raw meat or raw milk. Sprouts? Three of the twelve.`,
      'ベッドのそばに座って尋ねます。「発症の前の数日、何を召し上がりましたか」\n\n試してみてください。十日前の昼食を覚えていますか。彼女は目を閉じ、長いこと考えました。「パンと……トマト。サラダ。キュウリが入っていたような」。懸命に思い出そうとしてくれます。思い出せないのは普通ですよ、とあなたは伝えます。\n\nその夜、十二人分の聞き取りをホテルのアイロン台に広げました。生野菜はほぼ全員。生肉と生乳はほとんどいません。スプラウトは、十二人のうち三人だけでした。'),
    [
      pick('keep', 'n.canteen', T('芽菜留在問卷裡，加註「常被忘記，請追問配菜」', 'Keep sprouts on the questionnaire with a note: "easily forgotten, ask about garnishes"', 'スプラウトを調査票に残し、「忘れられやすい。付け合わせも確認」と書き添える'), { add: { proof: 2 } }),
      pick('drop', 'n.canteen', T('刪掉。三個人解釋不了整場疫情，問卷要短', 'Take them off. Three people cannot explain an outbreak, and the form must be short', '外す。三人では流行を説明できないし、調査票は短いほうがいい')),
      pick('paper', 'n.canteen', T('請家屬找出收據、行事曆和手機照片', 'Ask families to look for receipts, calendars and photographs on their phones', '家族に、レシートや予定表、携帯の写真を探してもらう'), { add: { proof: 2 } }),
    ], { mood: 'elegy', at: HAMBURG }),
    'n.canteen': scene(T(
      '法蘭克福也傳來消息。離漢堡將近四百公里，一家公司的兩間員工餐廳，六十名員工出現血便，十八人併發溶血性尿毒症候群。\n\n你差點在電話裡笑出來，因為德國同事說：「他們吃飯是刷卡的。」\n\n記憶會騙人。收銀機不會，它只是很無聊。',
      `News comes from Frankfurt too, nearly four hundred kilometres away. In two canteens of one company sixty employees have had bloody diarrhoea, and eighteen have gone on to haemolytic uraemic syndrome.\n\nYou almost laugh out loud on the telephone, because your German colleague says: "They pay for lunch by card."\n\nMemory can mislead. A till cannot. It is merely very dull.`,
      'フランクフルトからも知らせが入ります。ハンブルクから四百キロ近く離れた会社の、二つの社員食堂。従業員六十人に血便があり、十八人が溶血性尿毒症症候群に進みました。\n\n電話口で、思わず笑いそうになりました。ドイツの同僚がこう言ったからです。「昼食はカード払いなんです」\n\n記憶は人を惑わせます。レジは惑わせません。ただ、とても退屈なだけです。'),
    go('d.canteen', T('調出刷卡紀錄', 'Pull the card records', 'カードの記録を取り寄せる')), { mood: 'tension', show: ['x.canteen'], at: FRANKFURT }),
    'd.canteen': deduce('single', T('刷卡紀錄顯示，病人買沙拉的比例明顯較高。今天最站得住腳的結論是哪個？', 'The card records show that patients were much more likely to have bought salad. Which conclusion holds up today?', '記録では、患者のほうがサラダを買った割合が明らかに高くなっています。今日の時点で成り立つ結論はどれでしょうか。'), [
      ['lettuce', '兇手是萵苣，因為沙拉裡一定有萵苣', 'It is the lettuce, because every salad has lettuce', '犯人はレタス。サラダには必ず入っているから'],
      ['cook', '廚師沒洗手，把病傳給大家', 'The cook did not wash their hands and infected everybody', '料理人が手を洗わず、全員にうつした'],
      ['bar', '問題出在沙拉吧上的某一樣東西，但收據分不出是哪一樣', 'It was something on the salad bar, but a receipt cannot say which item', 'サラダバーの何かが原因。ただしレシートでは、どれかまでは分からない'],
    ], 'bar', T(
      '收據上寫的是「沙拉」，不是「番茄四片、某種芽一小撮」，而沙拉吧上有三十種東西。證據能回答到哪裡，話就說到哪裡。這裡還有另一個提示：兩座相隔這麼遠的城市同時出事，東西應該是從上游一起送下來的。',
      'The receipt says "salad". It does not say "four slices of tomato and a pinch of something green", and there were thirty items on the bar. Go as far as the evidence goes and stop there. There is a second hint here: when two cities so far apart are struck together, whatever it is probably came down the supply chain to both.',
      'レシートには「サラダ」とあるだけで、「トマト四切れと、何かの芽を一つまみ」とは書かれていません。しかもサラダバーには三十品が並んでいました。証拠が答えられるところまで話し、そこで止まること。もう一つ手がかりがあります。これほど離れた二つの街で同時に起きたのなら、原因は流通の上流から一緒に届いたのでしょう。'), 'n.advice'),
    'n.advice': scene(T(
      '5 月 25 日。漢堡的第一個病例對照研究出爐：二十五位病人、九十六位健康的人。病人吃生番茄、小黃瓜和萵苣的比例都明顯較高。\n\n加護病房快滿了。今天一定要說些什麼，可是你們還不知道是哪一種、從哪裡來。新聞稿最後一段空著，游標在閃。',
      `25 May. The first case-control study in Hamburg is ready: twenty-five patients and ninety-six healthy people. The patients were clearly more likely to have eaten raw tomatoes, cucumbers and lettuce.\n\nIntensive care is nearly full. Something has to be said today, and you still do not know which food it is or where it came from. The last paragraph of the press release is empty. The cursor blinks.`,
      '5月25日。ハンブルクで最初の症例対照研究がまとまりました。患者二十五人と健康な人九十六人。患者のほうが、生のトマト、キュウリ、レタスを食べた割合が明らかに高いのです。\n\n集中治療室はほぼ満床。今日、何かを伝えなければなりません。けれど、どの野菜なのか、どこから来たのかは分かっていません。発表文の最後の段落は空欄のまま、カーソルが点滅しています。'),
    [
      pick('caveat', 'n.cucumber', T('「北部請暫時別生吃這三種。是不是它們，我們還不確定，也可能是別的食物。」', '"In the north, please do not eat these three raw for now. We are not sure it is them. It may be another food."', '「北部では当面、この三つを生で食べないでください。これらが原因かどうかは未確定で、別の食品の可能性もあります」'), { add: { voice: 2 } }),
      pick('bold', 'n.cucumber', T('「病源就是番茄、小黃瓜和萵苣。」講清楚大家才會照做', '"Tomatoes, cucumbers and lettuce are the source." Be definite or nobody will act', '「原因はトマト、キュウリ、レタスです」。言い切らなければ、誰も従わない'), { add: { voice: -2 } }),
      pick('quiet', 'n.cucumber', T('先不發布，等找到確切食物再說', 'Publish nothing until the exact food is known', '食品が特定できるまで発表しない'), { add: { voice: -1 } }),
    ], { mood: 'crisis', show: ['x.advice'], at: BERLIN }),
    /* ---------- Act II: the cucumber ---------- */
    'n.cucumber': scene(T(
      '5 月 26 日，漢堡。實驗室在市場抽驗的小黃瓜上找到腸道出血性大腸桿菌，其中有來自西班牙的。\n\n辦公室裡有人鼓掌，有人倒了咖啡。終於有一個可以拍照的嫌犯，綠色的，長條形的，不會請律師。\n\n漢堡已經對外公布。記者打來問聯邦小組：「所以就是它了？」可是菌型還沒比對，病人身上的是 O104。',
      `26 May, Hamburg. The laboratory has found enterohaemorrhagic E. coli on cucumbers sampled at the market, some of them from Spain.\n\nSomebody claps. Somebody pours coffee. At last there is a suspect that can be photographed: long, green, and unlikely to call a lawyer.\n\nHamburg has already announced it. A reporter rings the federal team: "So that's it, then?" But nobody has compared the types yet. What the patients carry is O104.`,
      '5月26日、ハンブルク。市場で採ったキュウリから、検査室が腸管出血性大腸菌を見つけました。スペイン産も含まれています。\n\n拍手する人、コーヒーを注ぐ人。ようやく写真に撮れる容疑者が現れたのです。緑色で、細長くて、弁護士を呼ぶ心配もありません。\n\nハンブルクはすでに公表しました。記者が連邦の班に電話してきます。「では、これで決まりですね」。けれども型の照合はまだです。患者から出ているのはO104です。'),
    [
      pick('pending', 'n.fields', T('「驗到的是同一類細菌，是不是同一株還不知道。結果出來會再說明。」', '"It is the same kind of bacterium. Whether it is the same strain we do not know. We will tell you when we do."', '「見つかったのは同じ種類の細菌です。同じ株かどうかはまだ分かりません。結果が出たらお伝えします」'), { add: { voice: 2 } }),
      pick('type', 'n.fields', T('「無可奉告。」掛掉電話，催實驗室先做菌型比對', '"No comment." Hang up, and press the laboratory for the type', '「お答えできません」。電話を切り、検査室に型の照合を急いでもらう'), { add: { proof: 1 } }),
      pick('name', 'n.fields', T('「對，西班牙小黃瓜。請大家不要買。」', '"Yes. Spanish cucumbers. Please do not buy them."', '「はい、スペイン産のキュウリです。買わないでください」'), { add: { voice: -3 } }),
    ], { mood: 'tension', at: HAMBURG }),
    'n.fields': scene(T(
      '標題跑得比任何一份檢驗報告都快。\n\n阿爾梅里亞的溫室裡，採收的人還在工作，卡車卻不來了。整箱整箱的小黃瓜被倒進溝裡，在太陽下慢慢變軟。接著是番茄、萵苣，然後是別國的菜。俄羅斯先擋下德國與西班牙的番茄、小黃瓜和萵苣，三天後擴大到歐盟所有新鮮蔬菜。\n\n一位農民對著鏡頭咬了一口自己種的小黃瓜，嚼了很久。沒有人問他叫什麼名字。',
      `Headlines travel faster than any laboratory report.\n\nIn the greenhouses of Almería people are still picking, but the lorries have stopped coming. Crate after crate of cucumbers is tipped into a ditch and goes soft in the sun. Then tomatoes, then lettuce, then other countries' vegetables. Russia turns back tomatoes, cucumbers and lettuce from Germany and Spain, and three days later all fresh vegetables from the European Union.\n\nIn front of a camera a grower bites into one of his own cucumbers and chews for a long time. Nobody asks his name.`,
      '見出しは、どんな検査報告よりも速く走ります。\n\nアルメリアの温室では収穫が続いているのに、トラックが来なくなりました。箱という箱のキュウリが溝に捨てられ、日差しの下で柔らかくなっていきます。次にトマト、レタス、そして他の国の野菜。ロシアはまずドイツとスペインのトマト、キュウリ、レタスを止め、三日後にはEU産の生鮮野菜すべてに広げました。\n\n生産者の一人がカメラの前で自分のキュウリをかじり、長いこと噛んでいました。名前を尋ねる人はいませんでした。'),
    go('n.reversal'), { mood: 'elegy', at: ALMERIA }),
    'n.reversal': scene(T(
      '聯邦實驗室的比對結果送到了。四件小黃瓜檢體，兩件帶有會產毒的大腸桿菌。都不是 O104:H4。\n\n辦公室很安靜。白板上，「小黃瓜」三個字被圈了好幾天，圈得很粗。組長拿起板擦，又放下。\n\n6 月 1 日，歐盟撤銷對西班牙小黃瓜的警示。而病人還在增加。',
      `The federal laboratory has finished comparing. Of four cucumber samples, two carry a toxin-producing E. coli. None is O104:H4.\n\nThe office is very quiet. The word CUCUMBER has been circled on the whiteboard for days, thickly. Your team leader picks up the eraser and puts it down again.\n\nOn 1 June the European Union withdraws its alert on Spanish cucumbers. The number of patients is still rising.`,
      '連邦の検査室から照合の結果が届きました。キュウリの検体四つのうち、二つから毒素を作る大腸菌。どれもO104:H4ではありません。\n\n部屋は静まり返っています。ホワイトボードの「キュウリ」の文字は、何日も太い丸で囲まれたままです。班長は黒板消しを手に取り、また置きました。\n\n6月1日、EUはスペイン産キュウリへの警報を取り下げます。患者はまだ増えています。'),
    [
      pick('own', 'd.missing', T('公開說明：小黃瓜不是病源，這個消息傷到了人，我們從頭查起', 'Say it in public: the cucumbers were not the source, the news has hurt people, and we are starting again', '公に説明する。キュウリは原因ではなかった。この報道で傷ついた人がいる。調査は最初からやり直す'), { add: { voice: 2 } }),
      pick('fade', 'd.missing', T('更新網頁上的一行字，不特別提起', 'Change one line on the website and do not draw attention to it', 'ウェブサイトの一行を更新し、特に触れない'), { add: { voice: -2 } }),
      pick('blame', 'd.missing', T('強調當初是地方發布的，不是聯邦', 'Stress that it was the city that announced it, not the federal side', '発表したのは市であって連邦ではない、と強調する'), { add: { voice: -1 } }),
    ], { mood: 'crisis', show: ['x.cuke'], at: BERLIN }),
    'd.missing': deduce('single', T('番茄、小黃瓜、萵苣在研究裡都「有關」，卻都說不通。還有哪種解釋符合手上的線索？', 'In the study tomatoes, cucumbers and lettuce are all "associated", and none of them quite fits. What explanation is left?', '研究ではトマトもキュウリもレタスも「関連あり」なのに、どれも決め手になりません。残る説明はどれでしょうか。'), [
      ['all', '三種蔬菜剛好同時被污染', 'All three vegetables happened to be contaminated at once', '三つの野菜が、たまたま同時に汚染された'],
      ['rides', '有一樣東西常和它們放在同一盤，病人吃了卻不記得', 'Something often shares the plate with them, and people eat it without remembering', 'それらと同じ皿によく載っていて、食べたのに覚えていないものがある'],
      ['none', '研究做錯了，和食物無關', 'The study was wrong, and food has nothing to do with it', '研究が間違っていて、食べ物は関係ない'],
    ], 'rides', T(
      '會和真兇一起出現的東西，在統計上也會看起來有嫌疑。問卷只能比較有問到的、而且有人記得的食物。想不起來的那一樣，會安靜地躲在它旁邊的小黃瓜後面。',
      'Whatever keeps company with the culprit looks guilty in the statistics too. A questionnaire can only compare the foods it asks about and people remember. The one nobody recalls hides quietly behind the cucumber next to it.',
      '真犯人といつも一緒にいるものは、統計の上では同じように怪しく見えます。調査票が比べられるのは、質問した食品で、しかも覚えていてもらえたものだけ。思い出されない一品は、隣のキュウリの陰に静かに隠れています。'), 'n.plasma'),
    'n.plasma': scene(T(
      '深夜，漢堡的大學醫院。每天約六十位病人需要血漿置換，血漿一天要備四百單位。心臟科和麻醉科的人都來幫忙推機器。\n\n一位護理師靠在販賣機旁邊，咖啡已經涼了。「家屬一直問我，那到底什麼能吃？」她說，「我今天說了三種不同的答案，都是電視上看來的。」',
      `Late at night in Hamburg's university hospital. About sixty patients a day need plasma exchange, and four hundred units of plasma must be ready daily. People from cardiology and anaesthesia have come to help run the machines.\n\nA nurse is leaning on the vending machine with a cup of cold coffee. "The families keep asking me what is safe to eat," the nurse says. "I have given three different answers today, all of them from the television."`,
      '深夜、ハンブルクの大学病院。一日に約六十人が血漿交換を必要とし、毎日四百単位の血漿を用意しなければなりません。循環器科や麻酔科からも、機械を動かす手伝いが来ています。\n\n自動販売機にもたれた看護師の手で、コーヒーはもう冷めています。「ご家族に何度も聞かれるんです。結局、何なら食べていいのかって。今日は三通りの答えをしました。どれもテレビで見たものです」'),
    [
      pick('sheet', 'd.curve', T('坐下來一起寫一張「知道的、不知道的、現在能做的」', 'Sit down and write one sheet together: what we know, what we do not, what you can do now', '一緒に座って一枚にまとめる。分かっていること、分からないこと、今できること'), { add: { voice: 1 } }),
      pick('hands', 'd.curve', T('提醒洗手與照顧者防護：這種菌也會在家裡人傳人', 'Remind everyone about hands and care at home: this bacterium passes between people too', '手洗いと看護する人の防護を伝える。この菌は家庭で人から人へもうつる'), { add: { voice: 1 } }),
      pick('refer', 'd.curve', T('「請他們看官網。」', '"Tell them to look at the website."', '「公式サイトを見るように伝えてください」')),
    ], { mood: 'elegy', ambience: 'hospital-night', at: HAMBURG }),
    'd.curve': deduce('single', T('有人指著報表說：「發病在 5 月 22 日左右達到高峰，後來慢慢變少。25 日的飲食建議奏效了！」你們估計，從吃下去到腹瀉，中位數是 8 天。該怎麼回答？', 'Somebody points at the chart: "Onsets peaked around 22 May and then fell. The advice of the 25th worked!" You estimate a median of 8 days from eating to diarrhoea. What do you say?', '誰かが図を指して言います。「発症は5月22日ごろが頂点で、その後は減っている。25日の呼びかけが効いたんだ」。食べてから下痢が始まるまでは、中央値で8日と推定されています。どう答えますか。'), [
      ['worked', '對，證明就是那三種蔬菜', 'Yes, and it proves the three vegetables were to blame', 'そのとおり。三つの野菜が原因だった証拠です'],
      ['before', '高峰時發病的人，大多在 14 日前後就吃下去了；感染在建議發布前就已經減少', 'Those who fell ill at the peak mostly ate it around the 14th. Infections were falling before the advice', '頂点で発症した人の多くは、14日前後に食べています。感染は呼びかけの前から減っていました'],
      ['over', '疫情已經結束，可以回家了', 'The outbreak is over and we can go home', '流行は終わったので、もう帰れます'],
    ], 'before', T(
      '22 日減 8 天，是 14 日。事後推算，感染最多的日子是 5 月 12 至 14 日，九成重症病人在 23 日前就已經吃到。數字下降是好消息，卻不能證明小黃瓜有罪，也不代表源頭已經停了。',
      'Take 8 days from the 22nd and you reach the 14th. Later estimates put the heaviest days of infection at 12 to 14 May, and nine in ten of the gravely ill had been exposed before the 23rd. A falling curve is good news. It does not convict the cucumber, and it does not show that the source has stopped.',
      '22日から8日引くと、14日。後の推計では、感染が最も多かったのは5月12日から14日で、重症者の九割は23日より前に口にしていました。減っているのは良い知らせです。しかしキュウリの有罪を示すものではなく、源が止まった証拠でもありません。'), 'n.genome'),
    'n.genome': scene(T(
      '6 月 2 日。漢堡的大學醫院與深圳一家研究機構，只花幾天就讀出這株菌的基因體，然後做了一件當時很少見的事：直接放上網路，誰都可以下載。\n\n你們手上也有檢驗結果。組長把咖啡推到一旁：「我們的也放上去嗎？拿掉所有能認出病人的資料。」\n\n會議室分成兩派。一派說會被搶先發表，另一派說，病床已經滿了。',
      `2 June. In only a few days the university hospital in Hamburg and a research institute in Shenzhen have read the genome of the strain. Then they do something rare for the time: they put it on the internet for anyone to download.\n\nYou have laboratory results too. Your team leader pushes the coffee aside. "Do we post ours as well? With everything that could identify a patient taken out."\n\nThe room divides. One side says others will publish first. The other side says the beds are full.`,
      '6月2日。ハンブルクの大学病院と深圳の研究機関が、わずか数日でこの菌のゲノムを読み取り、当時としては珍しいことをしました。誰でもダウンロードできるよう、そのままネットに公開したのです。\n\nこちらの手元にも検査結果があります。班長がコーヒーを脇へ寄せました。「うちのも載せる？　患者さんを特定できる情報は全部外して」\n\n会議室は二つに割れます。一方は、先に論文を出されてしまうと言い、もう一方は、もうベッドが満床だと言います。'),
    [
      pick('open', 'n.crowd', T('放上去，註明檢驗方法，請大家一起看', 'Post them, say how the tests were done, and ask everyone to look', '公開する。検査方法も添えて、みんなに見てもらう'), { add: { voice: 1, proof: 1 } }),
      pick('ask', 'n.crowd', T('先不放我們的，但派人守著網路上的討論，把有用的帶回來', 'Hold ours back for now, but have somebody follow the discussion and bring back what is useful', '自分たちの分は控えるが、ネット上の議論を追う係を置き、役立つものを持ち帰る')),
      pick('shut', 'n.recount', T('基因體是實驗室的事，我們專心查食物', 'Genomes are for the laboratory. We look for the food', 'ゲノムは検査室の仕事。こちらは食品に集中する')),
    ], { mood: 'hope', at: HAMBURG }),
    'n.crowd': scene(T(
      '天還沒亮，協作網頁已經長出十幾個段落。\n\n英國有人在拼接序列，澳洲有人剛起床接手，德國這邊的人正要去睡。沒有人是誰的長官。有人更正了別人的錯字，也有人更正了別人的結論，兩者用的是同樣禮貌的語氣。\n\n你在留言區看到一句話：「我只是個研究生，不過你們看這一段。」底下有六個人回：「看到了。」',
      `Before dawn the shared page has grown a dozen sections.\n\nSomebody in Britain is assembling the sequence. Somebody in Australia has just got up and taken over. In Germany they are about to go to bed. Nobody is anybody's boss. One person corrects another's spelling, another corrects somebody's conclusion, and both use the same polite tone.\n\nIn the comments you read: "I'm only a graduate student, but look at this stretch." Six people have answered: "Seen it."`,
      '夜明け前、共同作業のページには十いくつもの項目が並んでいました。\n\nイギリスの誰かが配列をつなぎ、起きたばかりのオーストラリアの誰かが引き継ぎ、ドイツの人たちはこれから眠るところです。誰も誰の上司でもありません。誤字を直す人もいれば、結論を直す人もいて、どちらも同じ丁寧な口調です。\n\nコメント欄に一文がありました。「ただの大学院生ですが、この部分を見てください」。その下に、六人が返事をしています。「見ました」'),
    go('d.hybrid', T('看他們找到了什麼', 'See what they found', '何が見つかったのかを見る')), { mood: 'hope', show: ['x.genome'], at: BERLIN }),
    'd.hybrid': deduce('single', T('這株菌有志賀毒素基因 stx2，卻沒有典型出血性大腸桿菌常見的 eae。對各地醫院和檢驗室，最要緊的提醒是什麼？', 'The strain has the Shiga toxin gene stx2 but lacks eae, which typical enterohaemorrhagic strains carry. What is the most urgent message for hospitals and laboratories?', 'この株は志賀毒素の遺伝子stx2を持つ一方、典型的な腸管出血性大腸菌によく見られるeaeがありません。病院と検査室に最も急いで伝えるべきことはどれでしょうか。'), [
      ['lab', '它一定是人工製造的', 'It must have been made on purpose', '人工的に作られたに違いない'],
      ['miss', '只找 O157 或只看 eae 的檢驗會漏掉它；請直接驗志賀毒素', 'Tests that look only for O157 or for eae will miss it. Test for the Shiga toxin itself', 'O157だけ、あるいはeaeだけを調べる検査では見逃す。志賀毒素そのものを調べてほしい'],
      ['mild', '少了 eae，病情應該比較輕', 'Without eae the illness ought to be milder', 'eaeがないのだから、症状は軽いはずだ'],
    ], 'miss', T(
      '它的骨架是另一類大腸桿菌，原本就擅長黏在腸壁上；後來又從噬菌體得到毒素基因。這種基因交換在自然界常有，不是誰動了手腳。麻煩的是，照舊流程找 O157 的檢驗室會回報「陰性」，而病人就在隔壁病房。',
      'Its backbone is a different kind of E. coli, one already good at clinging to the gut wall. Later it picked up the toxin gene from a virus that infects bacteria. Genes are traded like this all the time in nature, and nobody had to tamper with it. The trouble is that a laboratory looking for O157 in the usual way will report "negative" while the patient lies in the next ward.',
      '骨格は別の種類の大腸菌で、もともと腸の壁に張りつくのが得意です。そこへ、細菌に感染するウイルスから毒素の遺伝子が加わりました。こうした遺伝子のやり取りは自然界でよくあることで、誰かの細工ではありません。困るのは、いつもの手順でO157を探す検査室が「陰性」と返してしまうこと。患者は隣の病棟にいるのに、です。'), 'n.recount'),
    'n.recount': scene(T(
      '同一週，同事在北部三個城市做第二個病例對照研究：二十六位住院病人，八十一位年齡、性別、住處相近的健康人。這次芽菜在問卷上。\n\n結果出來，會議室裡有人呻吟了一聲。小黃瓜又回來了，還站在第一排。\n\n你們回頭再問一次當初說「沒吃芽菜」或「不確定」的人。八位病人裡，三位改口：「啊，對，上面那個。」三十七位健康人，沒有一位改口。',
      `That same week colleagues run a second case-control study in three northern cities: twenty-six patients in hospital and eighty-one healthy people of similar age, sex and neighbourhood. This time sprouts are on the form.\n\nWhen the results arrive somebody in the meeting room groans. The cucumber is back, and in the front row.\n\nYou go back to people who had said "no sprouts" or "not sure". Of eight patients, three change their answer: "Oh. Yes. Those things on top." Of thirty-seven healthy people, not one does.`,
      '同じ週、同僚たちが北部の三つの街で二つ目の症例対照研究を行います。入院患者二十六人と、年齢・性別・居住地の近い健康な人八十一人。今回はスプラウトも調査票に入っています。\n\n結果を見て、会議室でうめき声が上がりました。キュウリが戻ってきたのです。しかも最前列に。\n\n「スプラウトは食べていない」「分からない」と答えた人に、もう一度尋ねます。患者八人のうち三人が答えを変えました。「ああ、そうだ、上に載っていたあれ」。健康な人三十七人では、一人もいません。'),
    go('d.recount', T('兩欄數字放在一起看', 'Put the two columns side by side', '二つの列を並べて見る')), { mood: 'tension', show: ['x.recount'], at: NORTH }),
    'd.recount': deduce('single', T('88% 的病人吃過小黃瓜，只有 25% 說吃過芽菜。接下來怎麼做最好？', '88% of patients had eaten cucumber. Only 25% said they had eaten sprouts. What is the best next step?', '患者の88％がキュウリを食べ、スプラウトを食べたと答えたのは25％だけ。次の一手として最もよいのはどれでしょうか。'), [
      ['cuke', '回頭再抓小黃瓜，88% 比 25% 多得多', 'Go back to the cucumber. 88% is far more than 25%', 'キュウリに戻る。88％は25％よりずっと多い'],
      ['bigger', '同一份問卷再問五百個人', 'Put the same questionnaire to five hundred more people', '同じ調査票で、あと五百人に聞く'],
      ['place', '找一個不靠記憶也知道每個人吃了什麼的地方', 'Find a place where what each person ate is known without relying on memory', '記憶に頼らなくても、一人ひとりが何を食べたか分かる場所を探す'],
    ], 'place', T(
      '健康的人也有 66% 吃小黃瓜，因為大家本來就愛吃。芽菜的比例低，但病人是健康人的將近三倍，而且一追問就往上跳。問更多人，只會得到更多模糊的回憶。研究還發現，在外面吃生菜的人風險特別高。答案在某個廚房裡，那裡有訂位簿，也有食譜。',
      'Of the healthy people 66% had eaten cucumber too; people simply like it. The figure for sprouts is low, but among patients it is nearly three times as high, and it climbs as soon as you ask again. More people would only mean more blurred memories. The study also found a much higher risk in those who ate raw vegetables away from home. The answer is in a kitchen somewhere, one with a bookings ledger and recipes.',
      '健康な人も66％がキュウリを食べていました。単に、みんな好きなのです。スプラウトの割合は低いものの、患者では健康な人の三倍近く、聞き直すとさらに上がります。人数を増やしても、ぼやけた記憶が増えるだけ。この研究では、外食で生野菜を食べた人のリスクが特に高いことも分かりました。答えはどこかの厨房にあります。予約帳と、レシピのある場所に。'), 'n.table'),
    /* ---------- Act III: the chef ---------- */
    'n.table': scene(T(
      '6 月初，德國北部一家餐廳。5 月 12 日到 16 日，十組客人在這裡用餐，之後陸續有人病倒。有的同桌全病了，有的整桌沒事。\n\n桌布換過了，菜單還是同一份。問客人吃了什麼，他們會說：「排餐。」配什麼？「就……配菜啊。」\n\n你想起台灣的喜酒。你也說不出第六道菜旁邊擺了什麼。',
      `Early June, a restaurant in northern Germany. Between 12 and 16 May ten parties ate here, and in the days that followed people began to fall ill. At some tables nearly everybody; at others nobody.\n\nThe tablecloths have been changed. The menu is the same. Ask the guests what they ate and they say: "The steak." With what? "With... you know. What comes with it."\n\nYou think of wedding banquets at home. You could not say what lay beside the sixth course either.`,
      '6月初め、ドイツ北部のレストラン。5月12日から16日にかけて十組の客が食事をし、その後、体調を崩す人が出ました。ほぼ全員が倒れた席もあれば、誰も何ともない席もあります。\n\nテーブルクロスは替わりましたが、メニューは同じです。何を食べたか尋ねると、客は答えます。「ステーキです」。添えてあったのは？「ええと……付け合わせ、ですね」\n\n台湾の結婚披露宴を思い出しました。六品目の横に何があったか、あなたにも答えられません。'),
    [
      pick('chef', 'n.chef', T('別再逼客人回想。客人只要認出點了哪道菜，配料去問廚師', 'Stop straining their memory. Let guests say which dish they ordered, and ask the chef what was in it', '客の記憶にこれ以上頼らない。注文した料理だけ確かめ、中身は料理長に聞く'), { add: { proof: 3 } }),
      pick('photo', 'n.chef', T('拿菜色照片請客人指認，再對照訂位單', 'Show guests photographs of the dishes and check them against the bookings', '料理の写真を見せて選んでもらい、予約表と照らし合わせる'), { add: { proof: 2 } }),
      pick('again', 'n.chef', T('把問卷加長到一百二十題，再問一輪', 'Lengthen the questionnaire to a hundred and twenty questions and go round again', '調査票を百二十問に増やし、もう一度聞いて回る')),
    ], { mood: 'calm', at: NORTH }),
    'n.chef': scene(T(
      '不管前面怎麼問，最後你們還是坐在廚房裡。\n\n主廚一道一道背出來，克數精準得像在報實驗條件。番茄幾片、醬汁幾匙。組長問：「就這些？」\n\n「就這些。」主廚停了一下，「喔，上面會撒一點芽菜。那不算食材，那是裝飾。」\n\n沒有人說話。你的原子筆在紙上停了三秒，然後你問：「請問，哪幾道菜有裝飾？」',
      `However the questions were asked, you all end up in the kitchen.\n\nThe chef recites the dishes one by one, with the grams, as if reading out laboratory conditions. So many slices of tomato, so many spoons of sauce. "Is that everything?" asks your team leader.\n\n"That's everything." A pause. "Oh, a few sprouts on top. That isn't an ingredient. That's decoration."\n\nNobody speaks. Your pen stays on the paper for three seconds. Then you ask: "Which dishes, please, are decorated?"`,
      'どう尋ねて回ったにせよ、最後は厨房に座ることになりました。\n\n料理長は一皿ずつ、グラム数まで挙げていきます。まるで実験条件の読み上げです。トマトは何切れ、ソースは何さじ。「以上ですか」と班長が尋ねます。\n\n「以上です」。少し間がありました。「ああ、上にスプラウトを少し散らします。あれは材料じゃありません。飾りです」\n\n誰も口を開きません。ペン先が紙の上で三秒止まり、それからあなたは尋ねました。「飾りが載るのは、どの料理でしょうか」'),
    go('d.cohort', T('把每道菜的配料填進表格', 'Fill in the table, dish by dish', '料理ごとの材料を表に入れる')), { mood: 'tension', show: ['x.cohort'], at: NORTH }),
    'd.cohort': deduce('single', T('看這張表。為什麼芽菜比番茄更像真正的病源？', 'Look at the table. Why do sprouts look more like the source than tomatoes do?', '表を見てください。トマトよりスプラウトのほうが原因らしいといえるのはなぜでしょうか。'), [
      ['rate', '吃番茄的人有 28% 病倒，比吃芽菜的 27% 還高，所以應該是番茄', 'They do not. 28% of those served tomatoes fell ill against 27% for sprouts, so it is the tomatoes', '逆です。トマトの人の発症は28％で、スプラウトの27％より高いので、トマトです'],
      ['zero', '盤子裡沒有芽菜的 37 人，一個都沒病；沒吃番茄的人，卻還有 17% 病倒', 'Of the 37 who were served no sprouts nobody fell ill, while 17% of those without tomatoes did', 'スプラウトが出なかった37人は誰も発症していない。トマトがなかった人では17％が発症している'],
      ['many', '吃芽菜的人比較多', 'More people were served sprouts', 'スプラウトを食べた人のほうが多いから'],
    ], 'zero', T(
      '關鍵藏在「沒吃」的那一欄。番茄如果是真兇，就得解釋那 17 位沒吃番茄的病人。芽菜不必解釋任何人：31 位病人全部都有。很多人到最後仍說自己沒吃過芽菜。他們沒有說謊，只是沒有人會記得裝飾。',
      'The answer is in the column of people who did not eat it. If tomatoes did it, somebody must explain the 17 patients who had none. Sprouts leave nobody unexplained: all 31 patients had been served them. Many still said they had never eaten sprouts. They were not lying. Nobody remembers decoration.',
      '鍵は「食べなかった人」の列にあります。トマトが犯人なら、トマトを食べずに発症した17人を説明しなければなりません。スプラウトなら、説明できない人は一人もいません。31人全員に出ていました。最後まで「食べていない」と言った人も大勢います。嘘ではありません。飾りを覚えている人はいないのです。'), 'n.wall'),
    'n.wall': scene(T(
      '柏林，跨部會的追查小組。牆上貼滿送貨單：員工餐廳、餐廳、丹麥遊客停過的高速公路休息站、旅館、派對。\n\n有些單子是傳真，有些沾著美乃滋，有一張寫在啤酒杯墊背面。沒有現成的軟體，同事就邊查邊寫：每家業者填同一份試算表，上一手是誰、下一手是誰、批號、數量。公司名稱有五種拼法，程式一一揪出來。\n\n電腦還在跑，負責畫線的人等不及，先用烤肉棉繩拉。螢幕上的箭頭和牆上的棉繩，漸漸朝同一個方向彎。',
      `Berlin, the joint task force. The wall is covered with delivery notes: the canteens, the restaurant, a motorway stop used by Danish tourists, hotels, parties.\n\nSome came by fax, some have mayonnaise on them, one is written on the back of a beer mat. There is no software for this, so colleagues write it as they go. Every business fills in the same spreadsheet: who supplied you, whom did you supply, lot number, quantity. One company turns up in five spellings, and the program catches them all.\n\nThe computer is still working. Whoever is in charge of the wall cannot wait and has started with kitchen string. On the screen and on the wall, the lines begin to bend the same way.`,
      'ベルリン、省庁合同の追跡班。壁一面に納品書が貼られています。社員食堂、レストラン、デンマークの旅行者が立ち寄った高速道路の休憩所、ホテル、パーティー。\n\nファクスで届いたもの、マヨネーズの染みがついたもの、ビールのコースターの裏に書かれたもの。使えるソフトがないので、調べながら自分たちで作ります。どの業者にも同じ表に記入してもらいます。仕入れ先、納品先、ロット番号、数量。一つの会社に綴りが五通りあり、プログラムが残らず見つけ出しました。\n\n計算はまだ終わりません。壁の担当者は待ちきれず、料理用のたこ糸で線を引き始めました。画面の矢印も壁の糸も、やがて同じ方向へ曲がり始めます。'),
    go('d.trace', T('決定追查順序', 'Decide the order of the trace', '追跡の順序を決める')), { mood: 'hope', show: ['x.links'], at: BERLIN }),
    'd.trace': deduce('order', T('把追查的步驟排出來，從病人到源頭。', 'Put the steps of the trace in order, from the patients to the source.', '患者から源まで、追跡の手順を順に並べてください。'), [
      ['forward', '從共同的生產者往下游查，確認其他群聚也收過貨', 'Follow the shared producer downstream and check that the other clusters were supplied too', '共通の生産者から下流へたどり、ほかの集団にも納品されていたか確かめる'],
      ['place', '挑出只在一個地點一起用餐的群聚', 'Pick clusters of people who shared only one place and meal', '一つの場所の食事だけを共にした集団を選び出す'],
      ['seed', '再往上，查生產者用了哪幾批種子', 'Go further up and find which seed lots the producer used', 'さらに上流へ。生産者が使った種子のロットを調べる'],
      ['paper', '收集那幾天的進貨單，往上找中盤商與生產者', 'Collect the delivery notes for those days and go up through distributors to producers', 'その数日の納品書を集め、卸から生産者へとさかのぼる'],
    ], ['place', 'paper', 'forward', 'seed'], T(
      '先找暴露地點單純的群聚，再用單據往上追；找到交會點後，一定要回頭往下查一次，看它能不能解釋其他群聚。6 月 10 日時，這位生產者可以解釋 55 個群聚中的 26 個；追查完成後，列入分析的 41 個群聚全部連得上。',
      'Begin with clusters whose exposure is simple, then climb by the paperwork. Once the lines meet, always turn round and trace downwards, to see whether the same point explains the rest. On 10 June one producer could account for 26 of 55 clusters. When the work was finished it accounted for all 41 in the analysis.',
      'まず、接点が単純な集団から始め、書類を頼りに上流へたどります。線が交わったら、必ず折り返して下流へ。その一点でほかの集団も説明できるかを確かめます。6月10日の時点で、この生産者は55の集団のうち26を説明できました。追跡を終えたとき、分析した41の集団はすべてつながりました。'), 'n.farm'),
    'n.farm': scene(T(
      '下薩克森邦，一座種芽菜的農場。沒有你想像中的骯髒，地板刷得很乾淨。種子泡過水，在溫暖潮濕的地方待上幾天，長成一盒一盒的翠綠。\n\n你忽然想起小學自然課：濕棉花、綠豆、窗台。全班都在比誰的長得高。沒有人告訴你，適合綠豆的環境，細菌也很喜歡。\n\n採樣結果回來，一件又一件：陰性。',
      `Lower Saxony, a farm that grows sprouts. It is not the dirty place you had pictured; the floors are scrubbed. The seeds are soaked, kept warm and damp for a few days, and become box after box of bright green.\n\nYou remember a primary school lesson in Taiwan: wet cotton wool, mung beans, a window sill, and the whole class competing to grow the tallest. Nobody mentioned that what suits a bean also suits bacteria.\n\nThe samples come back, one after another. Negative.`,
      'ニーダーザクセン州、スプラウトを育てる農場。想像していたような不潔な場所ではなく、床はきれいに磨かれています。種を水に浸し、暖かく湿った場所に数日置くと、箱いっぱいの鮮やかな緑になります。\n\n台湾の小学校の理科を思い出しました。湿らせた脱脂綿、緑豆、窓辺。誰のがいちばん伸びるか、クラス中で競ったものです。豆に心地よい環境は細菌にも心地よいのだと、教えてくれた人はいませんでした。\n\n検体の結果が次々に届きます。陰性。また陰性。'),
    [
      pick('people', 'd.negative', T('除了芽菜，也驗員工的檢體、查每一批種子的使用日期', 'Besides the sprouts, test the staff and find out when each seed lot was used', 'スプラウトだけでなく従業員の検体も調べ、種子のロットごとの使用日を洗い出す'), { add: { proof: 2 } }),
      pick('swab', 'd.negative', T('再採三百件，總會驗到', 'Take three hundred more samples. One is bound to be positive', 'さらに三百検体。いつかは見つかるはず')),
      pick('owner', 'd.negative', T('先聽經營者說說怎麼種的，再決定採哪裡', 'Let the growers explain how it is done before choosing where to sample', 'まず生産者に育て方を聞き、採取する場所を決める'), { add: { proof: 1, voice: 1 } }),
    ], { mood: 'tension', at: SAXONY }),
    'd.negative': deduce('single', T('農場的檢體全部陰性。這代表什麼？', 'Every sample from the farm is negative. What does that mean?', '農場の検体はすべて陰性でした。何を意味するのでしょうか。'), [
      ['clear', '芽菜是清白的，換下一個嫌犯', 'The sprouts are innocent. Next suspect', 'スプラウトは無実。次の容疑者へ'],
      ['gone', '可能問題批次已經用完，也可能菌量太少；要和流行病學證據一起看', 'The bad lot may be used up, or the bacteria too few to find. Weigh it with the epidemiology', '問題のロットは使い切られたか、菌が少なすぎるのかもしれない。疫学の証拠と合わせて判断する'],
      ['hide', '農場一定藏了什麼', 'The farm must be hiding something', '農場が何かを隠しているに違いない'],
    ], 'gone', T(
      '等病人發病、就醫、確診、回想，已經過了好幾週，那批貨早就吃完了。農場前後驗了九百多件，都沒有找到這株菌。後來倒是有三位常吃自家芽菜的員工，檢體呈陽性。沒驗到，不等於沒有；也不等於有人說謊。',
      'By the time people have fallen ill, seen a doctor, been diagnosed and been asked, weeks have gone by and the batch has been eaten. More than nine hundred samples were tested at the farm and the strain was never found there. Three of its staff, who often ate the sprouts, did test positive. Not found does not mean not there. Nor does it mean that anybody lied.',
      '発症し、受診し、診断され、聞き取りを受けるころには、何週間もたっています。その品はとうに食べられてしまいました。農場では九百を超える検体を調べましたが、この株は一度も見つかりません。一方、自家のスプラウトをよく食べていた従業員三人からは検出されました。見つからないことは、ないことと同じではありません。誰かが嘘をついた証拠でもありません。'), 'n.decide'),
    'n.decide': scene(T(
      '6 月 9 日晚上，柏林。\n\n桌上有三份證據：餐廳的配料表、牆上的棉繩、農場一整疊陰性報告。下薩克森邦已經先建議大家別吃芽菜，聯邦還沒表態。沒有細菌，沒有可以舉起來給攝影機看的東西。\n\n有人小聲說：「上次我們有細菌，結果是錯的。」\n\n另一個人說：「這次沒有細菌，可是每一條線都對。」\n\n明天早上有聯合記者會。',
      `The evening of 9 June, Berlin.\n\nThree things lie on the table: the chef's ingredients, a photograph of the string on the wall, and a thick pile of negative reports from the farm. Lower Saxony has already advised people not to eat sprouts; the federal side has not yet taken a position. There is no bacterium, nothing to hold up to a camera.\n\n"Last time we had a bacterium," somebody says quietly, "and we were wrong."\n\n"This time we have none," says somebody else, "and every line fits."\n\nThere is a joint press conference in the morning.`,
      '6月9日の夜、ベルリン。\n\n机の上の証拠は三つ。料理長の材料表、壁のたこ糸の写真、そして農場の分厚い陰性報告。ニーダーザクセン州はすでにスプラウトを避けるよう呼びかけましたが、連邦はまだ立場を示していません。細菌はなく、カメラに掲げて見せられるものもありません。\n\n誰かが小声で言います。「前回は細菌があったのに、間違っていた」\n\n別の誰かが言います。「今回は細菌がない。でも、どの線も合っている」\n\n明日の朝は合同記者会見です。'),
    [
      pick('both', 'n.bin', T('公布芽菜，同時解除對番茄、小黃瓜、萵苣的建議，並說明還沒驗到菌', 'Name the sprouts, lift the advice on tomatoes, cucumbers and lettuce, and say the strain has not been found there', 'スプラウトを公表し、トマト、キュウリ、レタスへの呼びかけは解除する。菌が未検出であることも伝える'), { add: { voice: 2, proof: 1 } }),
      pick('pile', 'n.bin', T('公布芽菜，其他蔬菜的警告也先留著，比較保險', 'Name the sprouts and keep the other warnings too, to be on the safe side', 'スプラウトを公表し、ほかの野菜への注意も念のため残す'), { add: { voice: -1 } }),
      pick('hold', 'n.waiting', T('等驗到細菌再公布，不能再錯一次', 'Wait until the bacterium is found. We cannot be wrong twice', '菌が見つかるまで待つ。二度は間違えられない')),
    ], { mood: 'crisis', at: BERLIN }),
    'n.waiting': scene(T(
      '又過了三天。農場的報告再來四十件，都是陰性。\n\n電話響了。一位地方衛生單位的同事說，轄區有戶人家全家病倒，冰箱裡還有半盒芽菜。「有一個邦說別吃，你們什麼都沒說。到底能不能吃？」對方問得很客氣。\n\n你看著牆上的棉繩。它三天前就指向那裡了。',
      `Three more days. Forty more reports from the farm, all negative.\n\nThe telephone rings. A colleague at a local health office has a whole family ill, and half a box of sprouts in their refrigerator. "One state says not to eat them, and you have said nothing. Which is it?" The question is put very politely.\n\nYou look at the string on the wall. It was pointing there three days ago.`,
      'さらに三日。農場から四十件の報告が届き、すべて陰性でした。\n\n電話が鳴ります。地方の保健所の同僚からで、管内の一家が全員倒れ、冷蔵庫にスプラウトが半箱残っているそうです。「食べるなと言う州があるのに、そちらからは何も出ていません。結局、食べていいんですか」。とても丁寧な聞き方でした。\n\n壁のたこ糸を見ます。三日前から、そこを指していました。'),
    [
      pick('now', 'n.bin', T('現在就公布，並說明為什麼晚了三天', 'Publish now, and explain why it is three days late', '今すぐ公表し、三日遅れた理由も説明する'), { add: { voice: -1 } }),
      pick('still', 'e.culture', T('再等一批結果', 'Wait for one more batch of results', 'もう一回分の結果を待つ')),
    ], { mood: 'crisis', at: BERLIN }),
    'n.bin': scene(T(
      '公布之後，最有說服力的檢體來自一個廚房的垃圾桶。\n\n北萊茵－西伐利亞邦，一戶病人家裡，一包打開過的芽菜還沒倒掉。實驗室在裡面找到了 O104:H4，和病人身上的一樣。\n\n組長看完報告，只說了一句：「幸好他們那天懶得倒垃圾。」然後坐下來，把臉埋進手裡很久。',
      `After the announcement, the most convincing sample of all comes from a kitchen bin.\n\nIn North Rhine-Westphalia, in the home of a family who had fallen ill, an opened packet of sprouts has not yet been thrown out. In it the laboratory finds O104:H4, the same as in the patients.\n\nYour team leader reads the report. "Thank goodness nobody took the rubbish out." Then your team leader sits down and stays for a long time with both hands over their face.`,
      '公表の後、最も説得力のある検体が出たのは、ある台所のごみ箱でした。\n\nノルトライン＝ヴェストファーレン州の、患者が出た家庭。開封済みのスプラウトが一袋、まだ捨てられずに残っていました。検査室はそこからO104:H4を見つけます。患者のものと一致しました。\n\n班長は報告を読み、一言だけ言いました。「ごみ出しをさぼってくれて、本当によかった」。それから腰を下ろし、長いこと両手で顔を覆っていました。'),
    go('n.france'), { mood: 'hope', show: ['x.statement'], at: BERLIN }),
    /* ---------- Act IV: the seed ---------- */
    'n.france': scene(T(
      '6 月 24 日。你正在收行李，法國傳來通報。\n\n波爾多近郊，一間兒童休閒中心 6 月 8 日辦開放日，冷盤上撒了自己種的芽菜。現在大人接連病倒，也是 O104:H4。\n\n那裡從來沒有進過德國農場的貨。',
      `24 June. You are packing when a report comes in from France.\n\nNear Bordeaux a children's recreation centre held an open day on 8 June, with a cold buffet decorated with sprouts grown on the spot. Now adults are falling ill. O104:H4 again.\n\nNothing from the German farm was ever delivered there.`,
      '6月24日。荷造りの最中に、フランスから通報が入ります。\n\nボルドー近郊の児童レクリエーション施設が6月8日に開いた公開行事で、冷たい軽食に自家栽培のスプラウトが散らされていました。いま大人たちが次々に倒れています。またO104:H4です。\n\nドイツの農場からそこへ納品されたことは、一度もありません。'),
    go('d.common'), { mood: 'crisis', at: BORDEAUX }),
    'd.common': deduce('single', T('兩地沒有共同的農場、廚房或客人。接下來最該比對什麼？', 'The two places share no farm, no kitchen and no guests. What should be compared next?', '二つの場所に、共通の農場も厨房も客もありません。次に比べるべきものはどれでしょうか。'), [
      ['guest', '兩地客人有沒有搭過同一班飛機', 'Whether guests in both places had taken the same flight', '両方の客が同じ飛行機に乗っていないか'],
      ['water', '兩地的自來水', 'The tap water in both places', '両方の水道水'],
      ['lot', '兩地芽菜用的種子種類與批號', 'The kinds and lot numbers of the seeds used in both', '両方で使われた種子の種類とロット番号'],
    ], 'lot', T(
      '法國的共同食物指向葫蘆巴芽；德國農場的綜合芽菜裡也有葫蘆巴。歐洲食品安全局把兩邊的單據接起來，交會在同一批葫蘆巴種子：批號 48088，十五公噸，2009 年底從埃及運出。問題不在德國農場，也不在法國那間中心，而在它們上游更遠的地方。',
      'In France the food in common was fenugreek sprouts, and the German farm\'s mixtures held fenugreek too. When the European Food Safety Authority joined the paperwork from both sides, it met at one lot of fenugreek seed: number 48088, fifteen tonnes, shipped from Egypt at the end of 2009. The trouble had not begun at the German farm or the French centre, but somewhere far upstream of both.',
      'フランスで共通していたのはフェヌグリークの芽。ドイツの農場の混合品にもフェヌグリークが入っていました。欧州食品安全機関が両国の書類をつなぐと、一つのロットで交わります。番号48088、十五トン、2009年末にエジプトから出荷されたフェヌグリークの種子です。始まりはドイツの農場でもフランスの施設でもなく、その両方のはるか上流でした。'), 'n.seed'),
    'n.seed': scene(T(
      '7 月 5 日。歐盟下令回收那批種子，並暫停從埃及進口多種種子與豆類。\n\n可是種子怎麼驗都驗不到菌。埃及農業部也否認，說乾燥的種子上，細菌不可能活那麼久。\n\n報告要定稿了。「來源」那一欄，你要怎麼寫？',
      `5 July. The European Union orders the lot recalled and suspends imports of a range of seeds and beans from Egypt.\n\nYet no test finds the bacterium on the seeds. Egypt's agriculture ministry rejects the finding too: on dry seed, it says, bacteria could not have lived so long.\n\nThe report is being finished. What do you write under "source"?`,
      '7月5日。EUはこのロットの回収を命じ、エジプトからの各種の種子と豆の輸入を一時停止します。\n\nところが種子からは、何度調べても菌が出ません。エジプト農業省も、乾いた種子の上で細菌がそれほど長く生きられるはずがないと否定しました。\n\n報告書は仕上げの段階です。「感染源」の欄に、どう書きますか。'),
    [
      pick('likely', 'n.taipei', T('「最可能是這批種子。依據是追查紀錄；種子未驗出菌，在哪裡被污染仍不清楚。」', '"Most likely this lot of seed, on the strength of the trace. The strain was not found on it, and where it was contaminated is unknown."', '「この種子ロットである可能性が最も高い。根拠は追跡記録。種子から菌は検出されず、汚染された場所は不明」'), { add: { voice: 2 } }),
      pick('proven', 'n.taipei', T('「已證實來自埃及。」一句話，大家都看得懂', '"Proven to come from Egypt." One sentence everybody can understand', '「エジプト産と証明された」。誰にでも分かる一文で'), { add: { voice: -2 } }),
      pick('blank', 'n.taipei', T('「來源不明。」沒驗到菌就不寫', '"Source unknown." If it was not cultured, leave it out', '「感染源は不明」。菌が出ていないなら書かない'), { add: { proof: -1 } }),
    ], { mood: 'tension', show: ['x.seeds'], at: BERLIN }),
    'n.taipei': scene(T(
      '七月底，台北。你一下飛機就被熱氣糊了一臉眼鏡。\n\n疾病管制局在疫情期間也沒閒著：取得 O104 菌株與抗血清、建立檢驗、放寬通報定義。當時沒有確定病例。\n\n長官遞來便利貼：「心得報告，一頁。」學姐補了一句：「重點是，如果明天換成我們，你要先改哪一件事？」樓下便當店的老闆正在探頭：「今天要不要加菜？」',
      `Late July, Taipei. You step off the aeroplane and your glasses fog over.\n\nTaiwan's Centers for Disease Control was not idle during the outbreak. It obtained the O104 strain and antisera, set up the test and widened the definition for reporting. At that point there had been no confirmed case.\n\nYour chief hands you a sticky note: "Lessons learnt, one page." A senior colleague adds: "What matters is this. If it were us tomorrow, what would you change first?" The owner of the lunch-box shop downstairs puts his head round the door: "Anything extra today?"`,
      '7月末、台北。飛行機を降りた途端、熱気で眼鏡が曇りました。\n\n流行の間、台湾CDCも手をこまねいてはいませんでした。O104の菌株と抗血清を入手し、検査を立ち上げ、届出の定義を広げています。その時点で確定例はありませんでした。\n\n上司が付箋を渡します。「所感報告、一ページ」。先輩が付け足しました。「大事なのはね、明日うちで起きたら、まず何を変えるか」。下の弁当屋の主人が顔をのぞかせます。「今日はおかず、追加する？」'),
    [
      pick('kit', 'n.gate', T('疫調工具箱：除了問卷，還要拿菜單、食譜、收據和進貨單', 'The field kit: besides the questionnaire, take menus, recipes, receipts and delivery notes', '調査の道具箱。調査票に加えて、メニュー、レシピ、レシート、納品書を集める'), { add: { proof: 1 } }),
      pick('one', 'n.gate', T('對外說法：中央和地方先對過，再一起說，連「不知道」也一起說', 'One account: centre and local offices check with each other first and speak together, including "we do not know"', '対外説明。中央と地方がすり合わせてから一緒に話す。「分からない」も一緒に'), { add: { voice: 1 } }),
      pick('fast', 'n.gate', T('通報速度：成人的溶血性尿毒症候群，當天就要打電話', 'Speed: an adult with haemolytic uraemic syndrome means a telephone call the same day', '通報の速さ。大人の溶血性尿毒症症候群は、その日のうちに電話で'), { add: { proof: 1 } }),
    ], { mood: 'calm', at: TAIPEI }),
    'n.gate': scene(T(
      '7 月 26 日，德國宣布疫情結束。三千八百多人生病，五十三人過世。\n\n中午，同事幫你訂的便當送到了。主菜、三樣配菜、白飯。角落裡有一小撮綠色的東西。\n\n你打開蓋子，看了很久。',
      `On 26 July Germany declares the outbreak over. More than three thousand eight hundred people had fallen ill. Fifty-three had died.\n\nAt noon the lunch box a colleague ordered for you arrives. A main dish, three vegetables, white rice. In the corner, a pinch of something green.\n\nYou look at it for a long time.`,
      '7月26日、ドイツは流行の終息を宣言しました。三千八百人余りが発症し、五十三人が亡くなりました。\n\n昼、同僚が頼んでくれた弁当が届きます。主菜、おかずが三品、白いご飯。隅のほうに、緑色のものが一つまみ。\n\nあなたは長いこと、それを見つめていました。'),
    [
      // one door on screen, four sets of conditions behind it: exactly one of them is ever open
      pick('plate', 'e.plate', DOOR, { requires: [gte('proof', 6), gte('voice', 4)] }),
      pick('found', 'e.found', DOOR, { requires: [gte('proof', 6), lt('voice', 4)] }),
      pick('borrowed', 'e.borrowed', DOOR, { requires: [lt('proof', 6), gte('voice', 4)] }),
      pick('summer', 'e.summer', DOOR, { requires: [lt('proof', 6), lt('voice', 4)] }),
    ], { mood: 'elegy', show: ['x.timeline'], at: TAIPEI }),
    /* ---------- Endings ---------- */
    'e.plate': ending('e.plate', 'triumphant', T('盤子上的每一樣東西', 'Everything on the Plate', '皿の上のすべて'), T(
      '你們找到了沒有人記得的那樣東西，也沒有讓別人替它背太久的罪。報告裡，知道的、不知道的，各有自己的段落。\n\n後來你教新進人員問診，第一題永遠一樣：「昨天午餐，旁邊那個綠綠的是什麼？」全班安靜。你說：「很好，現在我們去找廚師。」\n\n至於小學自然課，你寫信建議教科書加一行：種完可以觀察，不要生吃。',
      `You found the thing nobody remembered, and you did not let others carry its guilt for long. In the report, what is known and what is not each have a paragraph of their own.\n\nYears later you teach new investigators to take a history, and the first question never changes. "Yesterday's lunch. What was the green thing at the side?" The class falls silent. "Good," you say. "Now let us go and find the cook."\n\nAs for the mung beans, you write to suggest one more line for the school textbook: for looking at, not for eating raw.`,
      '誰も覚えていなかったものを見つけ、その罪をほかの誰かに長く背負わせることもしませんでした。報告書では、分かっていることと分からないことに、それぞれ段落があります。\n\nのちに新人へ聞き取りを教えるとき、最初の問いはいつも同じです。「昨日の昼、脇にあった緑のものは何でしたか」。教室が静まります。「よろしい。では、料理人を探しに行きましょう」\n\n小学校の緑豆については、教科書に一行足すよう手紙を書きました。観察用です。生では食べないこと。'), [fx('clusterDetectionDays', -4), fx('trust', 5)]),
    'e.found': ending('e.found', 'bittersweet', T('找到了，也弄丟了', 'Found, and Lost', '見つけて、失って'), T(
      '答案是對的，證據一條都不缺。可是公布那天，很多人的反應是：「上次說小黃瓜，這次又是什麼？」\n\n你在市場看見一塊手寫的牌子：「本攤小黃瓜已經道歉過了。」大家都笑了，你也笑了一下。然後你買了兩條，走了很遠才想起來，該道歉的不是它。',
      `The answer is right and no piece of evidence is missing. But on the day it is announced many people say: "Last time it was cucumbers. What is it now?"\n\nAt a market you see a handwritten sign: OUR CUCUMBERS HAVE ALREADY APOLOGISED. Everybody laughs, and so do you, a little. You buy two. You have walked a long way before it strikes you that it was never the cucumbers who owed an apology.`,
      '答えは正しく、証拠にも欠けはありません。それでも公表の日、多くの人はこう言いました。「前はキュウリで、今度は何？」\n\n市場で手書きの札を見かけます。「当店のキュウリは、もう謝りました」。みんな笑い、あなたも少し笑いました。二本買って、ずいぶん歩いてから気づきます。謝るべきだったのは、キュウリではありません。'), [fx('clusterDetectionDays', -3), fx('trust', -3)]),
    'e.borrowed': ending('e.borrowed', 'pyrrhic', T('借來的答案', 'A Borrowed Answer', '借りてきた答え'), T(
      '你從頭到尾都說實話，民眾記得這一點。有位病人寄來明信片，上面寫著：「謝謝你說不知道。」\n\n只是最後把線接起來的，多半是別組的配料表、別國的批號。你把他們的名字一個一個寫進致謝，然後在自己的筆記本第一頁寫下：問廚師。\n\n字寫得很大，怕下次又忘記。',
      `You told the truth from beginning to end, and people remember that. One patient sends a postcard: "Thank you for saying you did not know."\n\nBut in the end the lines were joined mostly by another team's recipes and another country's lot numbers. You write each of their names into the acknowledgements. Then, on the first page of your own notebook: ASK THE COOK.\n\nYou write it very large, for fear of forgetting again.`,
      '最初から最後まで本当のことを話し、人々はそれを覚えていてくれました。ある患者から葉書が届きます。「分からないと言ってくれて、ありがとう」\n\nただ、最後に線をつないだのは、多くが別の班の材料表であり、別の国のロット番号でした。謝辞に一人ずつ名前を書き、それから自分の手帳の最初のページにこう書きます。料理人に聞くこと。\n\nまた忘れないように、とても大きな字で。'), [fx('trust', 4)]),
    'e.summer': ending('e.summer', 'grim', T('小黃瓜的夏天', 'The Summer of the Cucumber', 'キュウリの夏'), T(
      '疫情結束了。那批種子用完了，生病的人不再增加，報告上寫著「已獲控制」。\n\n很多年後，你在夜市聽見有人說：「德國那次喔，不就是小黃瓜嗎？」你放下筷子想解釋，對方已經在聊別的了。\n\n更正啟事登在第十四版。小黃瓜登在頭版。',
      `The outbreak ends. The seed is used up, the number of patients stops rising, and the report says "brought under control".\n\nMany years later, at a night market, you overhear somebody: "That business in Germany? That was cucumbers, wasn't it?" You put down your chopsticks to explain, but they are already talking about something else.\n\nThe correction ran on page fourteen. The cucumber had the front page.`,
      '流行は終わりました。種子は使い切られ、患者は増えなくなり、報告書には「制御された」とあります。\n\n何年もたって、夜市で誰かの声が耳に入ります。「ドイツのあれでしょ。キュウリだったよね」。説明しようと箸を置いたときには、もう別の話題に移っていました。\n\n訂正記事は十四面。キュウリは一面でした。'), [fx('clusterDetectionDays', 2), fx('trust', -4)]),
    'e.culture': ending('e.culture', 'grim', T('等待陽性', 'Waiting for a Positive', '陽性を待ちながら'), T(
      '你又等了一批，再等了一批。農場的報告疊到九百多件，沒有一件是陽性。\n\n最後各邦等不下去，各自發布，說法都不一樣。你們的聲明隔天才發，內容完全正確，沒有人讀。\n\n你曾經因為太快而害怕犯錯，後來才明白，慢也是一種錯，只是它不會上頭條，只會出現在病歷上的發病日。',
      `You wait for another batch, and then another. The reports from the farm pass nine hundred. Not one is positive.\n\nIn the end the states stop waiting and each publishes its own advice, no two the same. Your statement follows a day later. Every word of it is correct, and nobody reads it.\n\nHaving once been wrong by being quick, you were afraid. Later you understood that slowness is a mistake too. It makes no headlines. It only shows in the dates of onset in the patients' notes.`,
      'もう一回分、さらにもう一回分と待ちました。農場の報告は九百件を超え、陽性は一件もありません。\n\nついに各州が待ちきれなくなり、それぞれ違う内容の助言を出します。あなたたちの声明は翌日に出ました。内容は完全に正しく、誰も読みませんでした。\n\n急いで間違えたことがあったから、怖かったのです。後になって分かりました。遅いことも一つの間違いです。見出しにはならず、ただ診療録の発症日に現れるだけです。'), [fx('clusterDetectionDays', 4), fx('trust', -3)]),
  },
  exhibits: {
    'x.usual': table(T('溶血性尿毒症候群：平常與這一次', 'Haemolytic uraemic syndrome: usually, and this time', '溶血性尿毒症症候群：例年と今回'),
      [T('項目', 'Item', '項目'), T('2001–2010 年', '2001–2010', '2001〜2010年'), T('2011 年疫情', '2011 outbreak', '2011年の流行')], [
        [T('五歲以下的比例', 'Share under five years old', '五歳未満の割合'), '69%', '2%'],
        [T('年齡中位數', 'Median age', '年齢の中央値'), T('未列出', 'Not given', '記載なし'), T('42 歲', '42 years', '42歳')],
        [T('女性比例', 'Share of women and girls', '女性の割合'), T('未列出', 'Not given', '記載なし'), '68%'],
      ], T('依羅伯特・科赫研究所事後的總結報告整理；5 月 20 日當天還沒有這麼完整的數字。', 'From the final report of the Robert Koch Institute. Figures this complete did not exist on 20 May.', 'ロベルト・コッホ研究所の最終報告による。5月20日の時点では、ここまでの数字はそろっていませんでした。')),
    'x.canteen': table(T('員工餐廳：誰買了沙拉', 'The canteens: who bought salad', '社員食堂：サラダを買った人'),
      [T('組別', 'Group', '群'), T('人數', 'People', '人数'), T('買過沙拉', 'Bought salad', 'サラダを購入')], [
        [T('病人', 'Ill', '患者'), 23, T('20（87%）', '20 (87%)', '20（87％）')],
        [T('健康同事', 'Well', '健康な同僚'), 30, T('約 16（53%）', 'about 16 (53%)', '約16（53％）')],
      ], T('勝算比約 5.8。健康同事的 16 人是由報告公布的勝算比回推，報告摘要未直接列出。', 'Odds ratio about 5.8. The figure of 16 well colleagues is worked back from the published odds ratio; we did not find it printed.', 'オッズ比は約5.8。健康な同僚の16人は、公表されたオッズ比から逆算した値で、直接の記載は確認できていません。')),
    'x.advice': doc(T('聯合意見，5 月 25 日（摘要改寫）', 'Joint opinion, 25 May (paraphrased)', '共同見解 5月25日（要約）'), T(
      '對象：漢堡 25 位溶血性尿毒症候群病人，96 位年齡、性別與住處相近的健康者。\n\n發現：病人生吃番茄、小黃瓜與綠葉沙拉的比例顯著較高。\n\n建議：在進一步通知前，不要生吃這些蔬菜，尤其是德國北部。\n\n限制：尚未確定其中任何一種與疫情有關；研究只在漢堡進行；其他食物也可能是來源。',
      'Who: 25 patients with haemolytic uraemic syndrome in Hamburg and 96 healthy people of similar age, sex and neighbourhood.\n\nFinding: the patients had eaten raw tomatoes, cucumbers and green salad significantly more often.\n\nAdvice: until further notice do not eat these raw, above all in northern Germany.\n\nLimits: it is not established that any of them is linked to the outbreak. The study was done only in Hamburg. Other foods may also be the source.',
      '対象：ハンブルクの溶血性尿毒症症候群の患者25人と、年齢・性別・居住地の近い健康な人96人。\n\n結果：患者は、生のトマト、キュウリ、葉物サラダを食べた割合が有意に高かった。\n\n助言：追って知らせるまで、特に北部ではこれらを生で食べないこと。\n\n限界：いずれかが流行に関係しているとは確定していない。調査はハンブルクのみ。ほかの食品が原因の可能性もある。')),
    'x.cuke': table(T('小黃瓜檢體的菌型比對', 'Typing the cucumber samples', 'キュウリ検体の型の照合'),
      [T('項目', 'Item', '項目'), T('件數', 'Samples', '検体数')], [
        [T('送驗小黃瓜', 'Cucumbers tested', '検査したキュウリ'), 4],
        [T('帶有其他產志賀毒素大腸桿菌', 'Carrying another Shiga toxin-producing E. coli', '別の志賀毒素産生性大腸菌を検出'), 2],
        [T('帶有疫情菌株 O104:H4', 'Carrying the outbreak strain O104:H4', '流行株O104:H4を検出'), 0],
      ], T('依聯邦風險評估研究所 2011 年 6 月 1 日新聞稿。', 'From the press release of the Federal Institute for Risk Assessment, 1 June 2011.', 'ドイツ連邦リスク評価研究所、2011年6月1日の発表による。')),
    'x.genome': table(T('這株菌是誰', 'What this strain is', 'この株の正体'),
      [T('特徵', 'Feature', '特徴'), T('結果', 'Result', '結果'), T('意思', 'Meaning', '意味')], [
        [T('志賀毒素基因 stx2', 'Shiga toxin gene stx2', '志賀毒素遺伝子 stx2'), T('有', 'Present', 'あり'), T('能傷害腸道、血球與腎臟', 'Can harm gut, blood cells and kidneys', '腸、血球、腎臓を傷つける')],
        [T('附著基因 eae', 'Attachment gene eae', '付着遺伝子 eae'), T('無', 'Absent', 'なし'), T('不是典型的出血性大腸桿菌', 'Not a typical enterohaemorrhagic strain', '典型的な腸管出血性大腸菌ではない')],
        [T('譜系', 'Lineage', '系統'), T('腸道聚集型', 'Enteroaggregative', '腸管凝集性'), T('本來就善於黏附腸壁', 'Already good at clinging to the gut', 'もともと腸壁に付着しやすい')],
        [T('抗生素', 'Antibiotics', '抗菌薬'), T('帶 ESBL', 'Carries ESBL', 'ESBL産生'), T('多種常用藥無效', 'Several common drugs fail', 'よく使う薬の多くが効かない')],
      ], T('依國家參考實驗室 5 月 23 日的檢驗，與公開基因體的分析整理。', 'From the national reference laboratory on 23 May and the open genome analyses.', '国の基準検査室の5月23日の検査と、公開ゲノムの解析にもとづく整理。')),
    'x.recount': table(T('第二個病例對照研究：誰說自己吃過', 'The second case-control study: who said they ate it', '二つ目の症例対照研究：食べたと答えた人'),
      [T('食材', 'Food', '食品'), T('病人', 'Patients', '患者'), T('健康的人', 'Healthy people', '健康な人')], [
        [T('小黃瓜', 'Cucumber', 'キュウリ'), T('22／25（88%）', '22 / 25 (88%)', '22／25（88％）'), T('52／79（66%）', '52 / 79 (66%)', '52／79（66％）')],
        [T('芽菜', 'Sprouts', 'スプラウト'), T('6／24（25%）', '6 / 24 (25%)', '6／24（25％）'), T('7／80（9%）', '7 / 80 (9%)', '7／80（9％）')],
        [T('追問後改口說吃過芽菜', 'Changed to "yes, sprouts" when asked again', '再質問で「食べた」に変えた人'), T('3／8', '3 / 8', '3／8'), T('0／37', '0 / 37', '0／37')],
      ], T('依羅伯特・科赫研究所總結報告。', 'From the final report of the Robert Koch Institute.', 'ロベルト・コッホ研究所の最終報告による。')),
    'x.cohort': table(T('以食譜重建的餐廳世代研究', 'The restaurant cohort, rebuilt from recipes', 'レシピから再現したレストランのコホート研究'),
      [T('食材', 'Ingredient', '食材'), T('有供應：病／總', 'Served: ill / all', '提供あり：発症／全体'), T('沒供應：病／總', 'Not served: ill / all', '提供なし：発症／全体'), T('相對風險', 'Relative risk', '相対危険度')], [
        [T('芽菜', 'Sprouts', 'スプラウト'), T('31／115（27%）', '31 / 115 (27%)', '31／115（27％）'), T('0／37（0%）', '0 / 37 (0%)', '0／37（0％）'), '14.2'],
        [T('番茄', 'Tomatoes', 'トマト'), T('14／50（28%）', '14 / 50 (28%)', '14／50（28％）'), T('17／102（17%）', '17 / 102 (17%)', '17／102（17％）'), '1.7'],
      ], T('這是後來定稿的數字，共分析 152 人。6 月 10 日首次公布時是 112 人，吃芽菜的風險為 8.6 倍。', 'These are the final figures, for 152 people. When first announced on 10 June the study had 112 people and a risk 8.6 times higher for sprouts.', '後に確定した数字で、分析対象は152人。6月10日の最初の発表では112人、スプラウトのリスクは8.6倍でした。')),
    'x.links': links(T('牆上的棉繩', 'The string on the wall', '壁のたこ糸'), [
      ['canteen', 'place', T('法蘭克福員工餐廳', 'Frankfurt canteens', 'フランクフルトの社員食堂')],
      ['table', 'place', T('北部餐廳', 'Restaurant in the north', '北部のレストラン')],
      ['road', 'place', T('高速公路休息站', 'Motorway stop', '高速道路の休憩所')],
      ['trade', 'contact', T('中盤商', 'Distributors', '卸売業者')],
      ['farm', 'event', T('下薩克森邦芽菜農場', 'Sprout farm, Lower Saxony', 'ニーダーザクセン州のスプラウト農場')],
      ['home', 'case', T('自己在家種芽菜的病人', 'Patients who grew their own sprouts', '自宅でスプラウトを育てた患者')],
      ['seed', 'event', T('種子？', 'The seeds?', '種子？')],
    ], [
      ['canteen', 'trade'], ['table', 'trade'], ['road', 'trade'], ['trade', 'farm', T('進貨單', 'delivery notes', '納品書')],
      ['farm', 'seed', T('使用批次', 'lots used', '使用ロット')], ['home', 'seed', T('沒買過農場的貨', 'never bought from the farm', '農場の品は買っていない')],
    ]),
    'x.statement': doc(T('聯合聲明，6 月 10 日（摘要改寫）', 'Joint statement, 10 June (paraphrased)', '共同声明 6月10日（要約）'), T(
      '不再需要避免生吃番茄、小黃瓜與萵苣。\n\n請勿生吃芽菜。家中與餐飲業的存貨，以及可能碰過它的食物，都請丟棄。\n\n下薩克森邦一家農業業者的芽菜，可以解釋五個邦 55 個群聚中的 26 個。\n\n目前為止，在該業者的檢體中尚未找到病原菌。\n\n隔天，聯邦風險評估研究所確認：一戶病人家中已開封的芽菜，驗出 O104:H4。',
      'There is no longer any need to avoid raw tomatoes, cucumbers and lettuce.\n\nDo not eat raw sprouts. Households and caterers should throw away what they have, and any food that may have touched it.\n\nSprouts from one agricultural business in Lower Saxony can explain 26 of 55 clusters in five states.\n\nSo far the organism has not been found in samples from that business.\n\nThe next day the Federal Institute for Risk Assessment confirmed O104:H4 in an opened packet of sprouts from the home of patients.',
      '生のトマト、キュウリ、レタスを避ける必要はなくなりました。\n\nスプラウトは生で食べないでください。家庭と飲食店の在庫、触れた可能性のある食品は廃棄してください。\n\nニーダーザクセン州の農業事業者のスプラウトで、五つの州の55の集団のうち26を説明できます。\n\nこれまでのところ、この事業者の検体から病原体は見つかっていません。\n\n翌日、連邦リスク評価研究所は、患者の家庭にあった開封済みのスプラウトからO104:H4を確認しました。')),
    'x.seeds': map(T('批號 48088 走過的路', 'The road taken by lot 48088', 'ロット48088の道のり'), [43, 14], 2600, [
      [30.5, 31, 'source', T('埃及，2009 年 11 月出貨', 'Egypt, shipped November 2009', 'エジプト、2009年11月出荷')],
      [51.95, 4.14, 'site', T('鹿特丹港', 'Port of Rotterdam', 'ロッテルダム港')],
      [51, 9, 'site', T('德國進口商，2009 年 12 月', 'German importer, December 2009', 'ドイツの輸入業者、2009年12月')],
      [52.8, 9.4, 'site', T('下薩克森邦農場', 'Farm in Lower Saxony', 'ニーダーザクセン州の農場')],
      [52.2, 0.5, 'site', T('英國分裝商，2010 年 1 月', 'British packager, January 2010', '英国の小分け業者、2010年1月')],
      [44.81, -0.55, 'case', T('波爾多近郊', 'Near Bordeaux', 'ボルドー近郊')],
    ]),
    'x.timeline': timeline(T('八十天', 'Eighty days', '八十日間'), [
      [T('5 月 8 日', '8 May', '5月8日'), T('疫情最早的發病日', 'Earliest onset in the outbreak', '流行で最も早い発症日')],
      [T('5 月 19 日', '19 May', '5月19日'), T('漢堡通知聯邦；隔天小組抵達', 'Hamburg alerts the federal institute; a team arrives next day', 'ハンブルクが連邦に連絡、翌日に調査班が到着')],
      [T('5 月 22 日', '22 May', '5月22日'), T('發病高峰', 'Onsets peak', '発症の頂点')],
      [T('5 月 25 日', '25 May', '5月25日'), T('建議不要生吃番茄、小黃瓜、萵苣', 'Advice against raw tomatoes, cucumbers and lettuce', '生のトマト、キュウリ、レタスを避けるよう助言')],
      [T('5 月 26 日', '26 May', '5月26日'), T('漢堡公布在西班牙小黃瓜上驗出大腸桿菌', 'Hamburg reports E. coli on Spanish cucumbers', 'ハンブルクがスペイン産キュウリからの検出を公表')],
      [T('6 月 1 日', '1 June', '6月1日'), T('菌型不符，歐盟撤銷警示', 'The type does not match; the EU alert is withdrawn', '型が一致せず、EUが警報を取り下げ')],
      [T('6 月 2 日', '2 June', '6月2日'), T('菌株基因體公開上網', 'The genome of the strain is put online', '株のゲノムがネットに公開')],
      [T('6 月 5 日', '5 June', '6月5日'), T('下薩克森邦建議不要吃芽菜', 'Lower Saxony advises against sprouts', 'ニーダーザクセン州がスプラウトを避けるよう助言')],
      [T('6 月 10 日', '10 June', '6月10日'), T('聯合聲明：不要生吃芽菜，其他蔬菜解除', 'Joint statement: no raw sprouts, other vegetables cleared', '共同声明。スプラウトの生食を避け、ほかの野菜は解除')],
      [T('6 月 24 日', '24 June', '6月24日'), T('波爾多群聚確認為同一血清型', 'The Bordeaux cluster is confirmed as the same type', 'ボルドーの集団が同じ型と確認')],
      [T('7 月 5 日', '5 July', '7月5日'), T('歐洲食品安全局指向同一批葫蘆巴種子', 'The European Food Safety Authority points to one lot of fenugreek seed', '欧州食品安全機関が一つのフェヌグリーク種子ロットを指摘')],
      [T('7 月 26 日', '26 July', '7月26日'), T('德國宣布疫情結束', 'Germany declares the outbreak over', 'ドイツが終息を宣言')],
    ]),
  },
  debrief: {
    history: T(
      '2011 年 5 月至 7 月，德國爆發腸道出血性大腸桿菌 O104:H4 疫情。羅伯特・科赫研究所的總結為 3,842 例，其中 855 例併發溶血性尿毒症候群，53 人死亡。病人多為成人，併發重症者 68% 是女性。\n\n5 月 19 日漢堡通報三名兒童重症，聯邦小組隔天抵達。早期訪談中，十二位病人只有三位提到芽菜，因此第一個病例對照研究沒有檢驗這個假設，結果指向番茄、小黃瓜與萵苣。5 月 26 日，漢堡公布在西班牙小黃瓜上驗出大腸桿菌；數天後比對，菌型與病人不符，6 月 1 日歐盟撤銷警示。西班牙與其他國家的農民已經受到重創，歐盟後來以最高 2.1 億歐元支持蔬菜生產者。\n\n突破來自一家餐廳。調查人員改為詢問客人點了哪道菜，再向主廚問出每道菜的配料。被供應芽菜的 115 人中有 31 人發病，沒有供應的 37 人無人發病。追查單據後，41 個群聚全部連到下薩克森邦的同一家芽菜生產者。\n\n6 月法國波爾多近郊也出現群聚。歐洲食品安全局比對兩國紀錄，認為一批 2009 年由埃及進口的葫蘆巴種子是最可能的共同來源。疫情菌株始終沒有在種子上驗出，埃及當局也否認，所以這個結論依據的是流行病學與追查紀錄。',
      'From May to July 2011 Germany suffered an outbreak of enterohaemorrhagic E. coli O104:H4. The final count of the Robert Koch Institute is 3,842 cases, 855 of them with haemolytic uraemic syndrome, and 53 deaths. Most patients were adults, and 68% of those with the syndrome were women or girls.\n\nOn 19 May Hamburg reported three gravely ill children, and a federal team arrived the next day. In early interviews only three of twelve patients mentioned sprouts, so the first case-control study did not test that idea. Its results pointed to tomatoes, cucumbers and lettuce. On 26 May Hamburg announced E. coli on Spanish cucumbers. Days later the type proved not to match the patients\', and on 1 June the European Union withdrew its alert. Growers in Spain and elsewhere had already been hit hard, and the EU later supported vegetable producers with up to 210 million euros.\n\nThe breakthrough came from one restaurant. Investigators asked guests only which dish they had ordered, and asked the chef what went into each. Of 115 people served sprouts 31 fell ill; of 37 who were not, none did. Delivery records then tied all 41 clusters in the analysis to one sprout producer in Lower Saxony.\n\nIn June a cluster appeared near Bordeaux in France. Comparing records from both countries, the European Food Safety Authority judged one lot of fenugreek seed, imported from Egypt in 2009, to be the most likely common source. The outbreak strain was never found on the seed, and the Egyptian authorities rejected the finding. The conclusion rests on epidemiology and tracing.',
      '2011年5月から7月にかけて、ドイツで腸管出血性大腸菌O104:H4の流行が起きました。ロベルト・コッホ研究所の最終集計では3,842例、うち855例が溶血性尿毒症症候群を併発し、53人が亡くなりました。患者の多くは大人で、同症候群の68％が女性でした。\n\n5月19日、ハンブルクが重症の子ども三人を報告し、翌日には連邦の班が到着します。初期の聞き取りでスプラウトを挙げたのは十二人中三人だけだったため、最初の症例対照研究ではこの仮説は検証されず、結果はトマト、キュウリ、レタスを指しました。5月26日、ハンブルクがスペイン産キュウリからの大腸菌検出を公表します。数日後、患者の型とは一致しないことが分かり、6月1日にEUは警報を取り下げました。スペインなどの生産者はすでに大きな打撃を受けており、EUは後に最大2億1,000万ユーロで野菜生産者を支援しました。\n\n突破口は一軒のレストランでした。客には注文した料理だけを尋ね、材料は料理長から聞き出したのです。スプラウトが出た115人のうち31人が発症し、出なかった37人では一人も発症していませんでした。納品記録をたどると、分析した41の集団すべてが、ニーダーザクセン州の同じスプラウト生産者につながりました。\n\n6月にはフランスのボルドー近郊でも集団が発生します。欧州食品安全機関は両国の記録を照合し、2009年にエジプトから輸入されたフェヌグリークの種子の一ロットを、最も可能性の高い共通の感染源と判断しました。種子から流行株が検出されたことはなく、エジプト当局も否定しています。この結論は、疫学と追跡記録にもとづくものです。'),
    lessons: [
      T('病人不記得，不代表沒吃。菜單、食譜、收據、照片和進貨單，都可以替記憶作證。', 'Not remembered does not mean not eaten. Menus, recipes, receipts, photographs and delivery notes can speak for memory.', '覚えていないことは、食べていないことと同じではありません。メニュー、レシピ、レシート、写真、納品書が、記憶の代わりに証言してくれます。'),
      T('在食物上找到「同一類」細菌還不夠，要比對到同一株。資料越早去識別後公開，能幫忙看的人越多。', 'Finding the same kind of bacterium on a food is not enough. Compare it down to the strain. The sooner data are shared, with patients\' identities removed, the more people can help look.', '食品から「同じ種類」の細菌が出ただけでは足りません。同じ株かどうかまで照合します。個人を特定できない形でデータを早く公開するほど、一緒に見てくれる人が増えます。'),
      T('驗不到菌時，一致的流行病學證據仍足以採取行動；同時要說清楚還缺什麼。', 'When nothing can be cultured, consistent epidemiology is still enough to act on. Say at the same time what is missing.', '菌が検出されなくても、一貫した疫学の証拠があれば行動できます。同時に、何が足りないかも明らかにします。'),
      T('警告指名的食物和地方，背後都有人。措辭要配得上證據，錯了要用同樣的音量更正。', 'Behind every food and place named in a warning there are people. Match the words to the evidence, and correct mistakes as loudly as they were made.', '警告で名指しする食品や土地の向こうには、人がいます。言葉は証拠に見合うものにし、誤りは同じ音量で訂正します。'),
      T('芽菜在溫暖潮濕中生長，種子上少量的細菌也會跟著增加。煮熟再吃最安心，長者、幼兒、孕婦與免疫力較弱的人尤其要注意。', 'Sprouts grow in warmth and damp, and a few bacteria on the seed will multiply with them. Cooking them through is safest, above all for older people, small children, pregnant women and anyone with weakened immunity.', 'スプラウトは暖かく湿った環境で育つため、種子についた少しの細菌も一緒に増えます。十分に加熱するのが最も安心です。高齢者、幼児、妊婦、免疫の弱い人は特に注意が必要です。'),
    ],
    sources: [
      'Rohde H, et al. Open-Source Genomic Analysis of Shiga-Toxin-Producing E. coli O104:H4. N Engl J Med, 2011',
      'Weiser AA, et al. Trace-Back and Trace-Forward Tools Developed Ad Hoc and Used During the STEC O104:H4 Outbreak 2011 in Germany. Foodborne Pathog Dis, 2013',
      'Robert Koch Institute. Final presentation and evaluation of epidemiological findings in the EHEC O104:H4 outbreak, Germany 2011',
      'Buchholz U, et al. German Outbreak of Escherichia coli O104:H4 Associated with Sprouts. N Engl J Med, 2011',
      'BfR and RKI. Preliminary results of the EHEC/HUS study. Joint Opinion No. 014/2011 (25 May 2011)',
      'BfR. EHEC germs on Spanish cucumbers do not correspond to the pathogen type of the patients concerned (1 June 2011)',
      'BfR, BVL and RKI. Joint statement (10 June 2011); BfR. Contamination of sprouts with O104:H4 confirmed (11 June 2011)',
      'BfR. EHEC outbreak 2011: investigation of the outbreak along the food chain',
      'EFSA. Task force on the E. coli O104:H4 outbreaks in Germany and France (5 July 2011), read partly in a CIDRAP report',
      'Santé publique France. Outbreak linked to sprouted seeds, Bègles, June 2011',
      'Commission Implementing Regulation (EU) No 585/2011',
      'Taiwan CDC. Taiwan Epidemiology Bulletin, 21 June 2011, and a review of the German investigation, 9 June 2015',
    ],
    dramatized: T(
      '玩家是虛構角色，查無台灣人員加入德國調查小組的紀錄。所有對話、組長、護理師、主廚、便當店老闆、農民咬小黃瓜的鏡頭、啤酒杯墊與棉繩都是創作。是否分享小組檢驗結果的爭論、網頁上的留言也是創作；基因體確實在 6 月 2 日公開，並由多國研究者協作分析。「芽菜是裝飾」這句話也是創作；真實報告只記載芽菜是部分菜色的配料。小黃瓜消息實際由漢堡公布，病人的職業與生活細節也是虛構。遊戲讓玩家決定聯邦小組如何回應，不評斷任何個人。公布前多等幾天的路線、地方衛生單位的來電與該結局是假設情境。農場、餐廳、進口商、分裝商與出口商都不寫出名稱；地圖上部分位置為示意，餐廳、農場、進口商、分裝商與埃及的座標不代表實際地點。全國確切的每日發病數未收錄，因為我們沒有讀到可引用的逐日數字。',
      'The player is invented; we found no record of anybody from Taiwan on the German team. All dialogue, the team leader, the nurse, the chef, the owner of the lunch-box shop, the grower biting a cucumber, the beer mat and the string are invented. So are the argument over sharing the team\'s results and the comments on the shared page; the genome really was released on 2 June and analysed together by researchers in several countries. The remark that sprouts are decoration is invented too; the real report records only that they went with certain dishes. The cucumber finding was in fact announced by Hamburg. The patients\' occupations and personal details are invented too. The game lets the player decide how the federal team responds and passes judgement on nobody. The route that waits longer before publishing, the call from a local health office and the ending it leads to are hypothetical. The farm, the restaurant, the importer, the packager and the exporter are not named. Some places on the maps are illustrative: the positions of the restaurant, farm, importer, packager and Egyptian origin are not real addresses. We give no daily case curve, because we found no day-by-day figures that could be quoted.',
      'プレイヤーは架空の人物で、台湾の職員がドイツの調査班に加わった記録は見つかっていません。会話、班長、看護師、料理長、弁当屋の主人、キュウリをかじる生産者、ビールのコースター、たこ糸はすべて創作です。班の結果を公開するかどうかの議論や、ページのコメントも創作です。ゲノムが6月2日に公開され、各国の研究者が共同で解析したことは事実です。「スプラウトは飾り」という言葉も創作で、実際の報告には、一部の料理に添えられていたとあるだけです。キュウリの件を実際に公表したのはハンブルクです。患者の職業や私生活の描写も創作です。本作は連邦の班がどう応じるかをプレイヤーに委ねたもので、特定の個人を評価するものではありません。公表をさらに待つ道筋、保健所からの電話、その結末は仮定です。農場、レストラン、輸入業者、小分け業者、輸出業者の名は記していません。地図の一部は目安で、レストラン、農場、輸入業者、小分け業者、エジプトの位置は実際の所在地ではありません。日別の発症数は、引用できる数字を確認できなかったため載せていません。'),
  },
};
