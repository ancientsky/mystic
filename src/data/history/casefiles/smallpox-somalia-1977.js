// Merca, Somalia, October 1977: the last chain of naturally transmitted smallpox.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, doc, table, links, timeline } from '../dsl.js';

export default {
  id: 'cf.smallpox-somalia-1977', kind: 'historical', structure: 'clock',
  era: { year: 1977, place: T('索馬利亞梅爾卡', 'Merca, Somalia', 'ソマリア・メルカ'), lat: 1.716, lon: 44.771 },
  title: T('最後一例', 'The Last Case', '最後の患者'),
  subtitle: T('天花根除的終局', 'The endgame of smallpox eradication', '天然痘根絶の終局'),
  teaser: T(
    '一種殺死過數億人的疾病，現在只剩一條傳播鏈。它坐進了一輛車，車裡有位年輕的廚師，前後不過幾分鐘。',
    'A disease that killed hundreds of millions is down to one chain of transmission. It got into a vehicle with a young hospital cook, and stayed a few minutes.',
    '何億もの命を奪った病気に、残る伝播鎖はただ一本。それは一台の車に乗り、若い料理人と数分間を共にしました。'),
  pov: T('WHO 天花根除計畫駐索馬利亞流行病學家', 'WHO smallpox eradication epidemiologist in Somalia', 'ソマリア駐在のWHO天然痘根絶計画疫学者'),
  difficulty: 3, minutes: 12, tags: ['smallpox', 'ring-vaccination', 'eradication', 'contact-tracing', 'surveillance-containment'],
  clock: { unit: 'day', budget: 9, label: T('距最早可能的下一代發病', 'Days until the next generation could appear', '次の世代が発病しうるまでの日数') },
  vars: { ring: 0, trust: 0 },
  start: 'n.camp',
  nodes: {
    'n.camp': scene(T(
      '1977 年 10 月 12 日。庫爾圖瓦雷附近的游牧營地裡找到兩個出痘的孩子。司機要載他們去九十公里外的隔離營，途中在梅爾卡醫院停車問路。\n\n一位二十三歲的醫院廚師跳上車帶路。司機提醒他：車上有天花病人。「別擔心，」他說。車程只有幾分鐘。\n\n沒有人把他的名字寫下來。',
      '12 October 1977. Two children with rash are found in a nomad encampment near Kurtunawarey. The driver taking them to the isolation camp, some ninety kilometres off, stops at Merca hospital to ask the way.\n\nA hospital cook aged twenty-three jumps in to show him. The driver warns that there is smallpox in the vehicle. "Don\'t worry about that," says the cook. The ride takes a few minutes.\n\nNobody writes down his name.',
      '1977年10月12日。クルトゥンワレー近くの遊牧民の野営地で、発疹のある子ども二人が見つかりました。約九十キロ先の隔離施設へ運ぶ運転手が、途中メルカの病院で道を尋ねます。\n\n二十三歳の病院の料理人が車に飛び乗り、案内を買って出ました。運転手は、天然痘の患者がいると警告します。「気にしなくていいよ」と彼は答えました。乗っていたのは数分です。\n\n彼の名前を書き留めた人はいませんでした。'),
    go('n.find', T('十八天後', 'Eighteen days later', '十八日後')), { mood: 'calm' }),
    'n.find': scene(T(
      '10 月 30 日。你接到通報：那位廚師 22 日發燒，被當成瘧疾住院；26 日出疹，改診斷為水痘，回家休養。他自己覺得不像水痘，因為怕被送去隔離，沒有說出來。是一位同事來通報的。\n\n你掀開門簾。他的手掌上也有疹子。',
      '30 October. A report reaches you. The cook developed fever on the 22nd and was admitted as malaria. A rash came on the 26th; it was called chickenpox and he was sent home. He suspected otherwise, but feared the isolation camp and said nothing. A colleague reported him.\n\nYou lift the door curtain. There are spots on the palms of his hands.',
      '10月30日、通報が届きます。あの料理人は22日に発熱し、マラリアとして入院。26日に発疹が出て水痘と診断され、自宅へ帰されていました。本人は水痘ではないと感じながら、隔離を恐れて黙っていたのです。知らせたのは同僚でした。\n\n入り口の布をめくります。手のひらにも発疹がありました。'),
    go('d.dx'), { mood: 'crisis', show: ['x.rash'] }),
    'd.dx': deduce('multi', T('哪些特徵支持天花而非水痘？（可複選）', 'Which features favour smallpox over chickenpox? (Select all that apply)', '水痘ではなく天然痘を支持する特徴はどれでしょうか（複数選択）。'), [
      ['stage', '同一部位的皮疹處於相同階段', 'Lesions in one area are all at the same stage', '同じ部位の発疹がすべて同じ段階にある'],
      ['periph', '臉與四肢密集，手掌腳底也有', 'Dense on the face and limbs, including palms and soles', '顔と四肢に密で、手のひらと足の裏にもある'],
      ['itch', '軀幹為主，新舊皮疹並存', 'Mostly on the trunk, with new and old lesions side by side', '体幹中心で、新旧の発疹が混在する'],
      ['prod', '出疹前先發燒數日', 'Several days of fever before the rash', '発疹の前に数日間の発熱がある'],
    ], ['stage', 'periph', 'prod'], T(
      '三項都符合。這裡流行的是輕型天花，致死率約 1%，但它與重型一樣，接種過的人也可能傳播未察覺的感染。根除的標準是零，不是「輕微」。',
      'All three fit. The strain here is variola minor, which kills about one in a hundred. That changes nothing about the goal. Eradication means zero, not mild.',
      '三つとも合致します。この地域の株は小痘瘡で、致死率は約1%です。それでも目標は変わりません。根絶とは「軽い」ことではなく、ゼロのことです。'), 'n.window'),
    'n.window': scene(T(
      '你在紙上畫一條線。天花自發病後才有傳染力，出疹第一週最強。潛伏期大約 7 到 19 天。從 22 日起，他住過普通病房、在家接待過訪客。\n\n暴露後四天內接種，仍可能預防或減輕發病。時鐘從八天前就開始走了。',
      'You draw a line on paper. Smallpox becomes infectious only once illness begins, most of all in the first week of rash. Incubation runs from about 7 to 19 days. Since the 22nd he has lain in an open ward and received visitors at home.\n\nVaccination within about four days of exposure can still prevent or soften the disease. The clock started eight days ago.',
      '紙に一本の線を引きます。天然痘は発病して初めて感染力をもち、発疹後の一週間が最も強くなります。潜伏期間はおよそ7〜19日。22日以降、彼は一般病棟に入り、自宅でも見舞客を迎えていました。\n\n曝露から四日ほどの間に接種できれば、発病を防ぐか軽くできる可能性があります。時計は八日前から動いていました。'),
    [
      pick('ring', 'n.contacts', T('環狀圍堵：先找出每一位接觸者，再擴大到周圍', 'Ring containment: find every contact first, then widen the circle', '包囲接種。まず接触者を一人残らず探し、次に周囲へ広げる'), { cost: { time: 2 }, add: { ring: 2 } }),
      pick('mass', 'n.mass', T('全國大規模接種，不分遠近', 'Vaccinate the whole country at once', '遠近を問わず、全国で一斉に接種する'), { cost: { time: 7 } }),
    ], { mood: 'tension' }),
    'n.mass': scene(T(
      '疫苗與車輛散向四面八方。七天後你手上有一個漂亮的總數，但名單上的 161 位接觸者只找到一半。\n\n部門主管看著地圖：「我們把水灑滿整片草原，火卻在這間屋子裡。」',
      'Vaccine and vehicles scatter in every direction. A week later you have a handsome total, and have found only half of the 161 contacts on the list.\n\nYour field chief looks at the map. "We are watering the whole savanna," he says, "and the fire is in this house."',
      'ワクチンと車両が四方へ散っていきます。七日後、接種総数は立派ですが、接触者161人のうち見つかったのは半分だけでした。\n\n現場主任が地図を見て言います。「草原じゅうに水をまいているが、火事はこの家で起きている」'),
    go('n.contacts', T('調回隊伍，回到接觸者名單', 'Recall the teams and return to the list', 'チームを呼び戻し、接触者名簿に戻る'), { cost: { time: 1 }, add: { ring: 1 } }), { mood: 'tension' }),
    'n.contacts': scene(T(
      '名單逐漸成形：161 人，其中 91 人與他面對面接觸過，有些住在一百二十公里外。你要決定順序。',
      'The list takes shape: 161 people, of whom 91 had face-to-face contact. Some live a hundred and twenty kilometres away. You must decide the order.',
      '名簿が形になってきました。161人、うち91人は対面での接触があり、中には120キロ離れた場所に住む人もいます。順番を決めなければなりません。'),
    go('d.priority'), { show: ['x.contacts', 'x.links'] }),
    'd.priority': deduce('single', T('誰應該第一優先？', 'Who comes first?', '最優先すべきなのは誰でしょうか。'), [
      ['far', '住得最遠的人，因為路程最久', 'Those who live farthest away, because the journey is longest', '最も遠くに住む人。移動に時間がかかるため'],
      ['unvax', '發疹後面對面接觸、沒有接種痕跡的人', 'Those with face-to-face contact after the rash who have no vaccination scar', '発疹後に対面接触し、接種痕のない人'],
      ['staff', '只在車上短暫同乘、早已接種的司機', 'The vaccinated driver who shared the ride', '短時間同乗しただけで接種済みの運転手'],
    ], 'unvax', T(
      '風險＝暴露強度 × 易感性。沒有疤痕、近距離、在出疹期接觸，三項疊在一起的人，才是下一代病例可能出現的地方。真實的名單上，這樣的人大約有十二位。',
      'Risk is intensity of exposure times susceptibility. No scar, close range, contact during the rash: where all three meet is where the next generation would come from. On the real list there were about a dozen such people.',
      'リスクは曝露の強さと感受性の掛け算です。接種痕がなく、至近距離で、発疹期に接触した人。三つが重なるところから次の世代が生まれます。実際の名簿では、該当者は十二人ほどでした。'), 'n.cook'),
    'n.cook': scene(T(
      '你坐在廚師床邊。他在醫院工作，還當過接種員，手臂上卻沒有疤。「我怕痛，」他低聲說，「我看別人打，好像很痛。每次要打的時候，我就用手遮著這裡，說已經打過了。」\n\n他等著你發火。',
      'You sit beside the cook\'s bed. He works in a hospital and once helped as a vaccinator, yet there is no scar on his arm. "I was afraid," he says quietly. "It looked as though it hurt. When they came I held my hand over the place and said it had been done."\n\nHe waits for you to be angry.',
      'あなたは料理人の寝床のそばに座ります。病院で働き、接種を手伝ったこともあるのに、腕に痕はありません。「怖かったんです」と小さな声で言います。「痛そうに見えて。接種の順番が来るたび、ここを手で隠して、もう済んだと言いました」\n\nあなたが怒るのを、彼は待っています。'),
    [
      pick('thank', 'n.scars', T('謝謝他告訴你，然後問：還有誰也遮過手臂？', 'Thank him for telling you, and ask: who else covered an arm?', '話してくれたことに礼を言い、尋ねる。ほかにも腕を隠した人はいますか'), { add: { trust: 2, ring: 1 }, cost: { time: 1 } }),
      pick('scold', 'n.scars', T('責備他危及了十年的努力', 'Reproach him for endangering ten years of work', '十年の努力を危険にさらしたと責める'), { add: { trust: -2 } }),
    ], { mood: 'elegy' }),
    'n.scars': scene(T(
      '醫院關門，不再收新病人；原有病患留院隔離、全員接種。警察在步道與路口設檢查站，所有過路者都打。\n\n十四天內接種 54,777 人。但數字不會告訴你：有沒有人像他一樣，把手蓋在臂上？',
      'The hospital closes to new patients; those inside stay, isolated and vaccinated. Police set checkpoints on the roads and footpaths and everyone who passes is vaccinated.\n\nIn two weeks 54,777 people receive the vaccine. A total does not tell you whether somebody else is standing there, like him, with a hand over the arm.',
      '病院は新患の受け入れをやめ、入院中の人は隔離のうえ全員接種されました。警察が道路や小道に検問所を置き、通る人すべてに接種します。\n\n二週間で54,777人。しかし、彼のように腕を手で隠している人がいないかどうか、数字は教えてくれません。'),
    [
      pick('check', 'n.search', T('重新逐戶檢查疤痕，不問，只看', 'Go house to house again and look at the scars instead of asking', 'もう一度戸別に回り、聞くのではなく接種痕を見る'), { cost: { time: 3 }, add: { ring: 2 } }),
      pick('trustnum', 'n.search', T('總數已經足夠，把人力轉往下一省', 'The total is enough. Move the teams to the next province', '総数は十分。人員を次の州へ回す')),
    ], { mood: 'tension' }),
    'n.search': scene(T(
      '接下來是最難的部分：證明一個不存在的東西不存在。\n\n你可以提高通報獎金，走遍市場、學校、水井，拿著天花圖卡問每個人：有沒有見過這樣的疹子？',
      'Now comes the hardest part: proving that something is not there.\n\nYou can raise the reward and go to every market, school and well with a picture card, asking everyone: have you seen a rash like this?',
      'ここからが最も難しい仕事です。存在しないものが、存在しないと証明すること。\n\n報奨金を引き上げ、市場、学校、井戸を回り、写真カードを見せて一人ひとりに尋ねることができます。こんな発疹を見たことはありませんか、と。'),
    go('d.zero')),
    'd.zero': deduce('single', T('要多久沒有新病例，才能宣布一個地區的傳播中斷？根除計畫採用的標準是什麼？', 'How long without cases before transmission in an area can be declared interrupted? What standard did the programme use?', '患者がどれだけ出なければ、その地域の伝播は途絶えたと言えるでしょうか。根絶計画の基準はどれですか。'), [
      ['inc1', '一個潛伏期，約兩週', 'One incubation period, about two weeks', '潜伏期間1回分、約2週間'],
      ['two', '至少兩年，而且期間監測必須夠靈敏', 'At least two years, with surveillance sensitive enough to have found a case', '少なくとも2年。その間、患者がいれば見つけられるだけの監視体制が必要'],
      ['none', '最後一位病人康復當天', 'The day the last patient recovers', '最後の患者が回復した日'],
    ], 'two', T(
      '兩年的標準是為了給監測足夠的機會發現遺漏。沒有病例，與沒有人在找，看起來一模一樣。差別只在於你能不能證明自己找過。',
      'Two years gave surveillance ample chance to find what had been missed. No cases and no one looking appear exactly alike. The only difference is whether you can prove that you looked.',
      '二年という基準は、見落としを発見する機会を監視体制に十分与えるためのものです。患者がいないことと、誰も探していないことは、見た目には区別がつきません。違いは、探したと証明できるかどうかだけです。'), 'n.wait'),
    'n.wait': scene(T(
      '日子一天天過去。每通電話都讓你停下手上的事：麻疹、水痘、疥瘡。隊員跑了幾百公里，去看一個孩子的蚊子包。',
      'The days go by. Every telephone call makes you stop what you are doing: measles, chickenpox, scabies. A team drives hundreds of kilometres to look at a child\'s mosquito bites.',
      '日々が過ぎていきます。電話が鳴るたびに手が止まります。麻疹、水痘、疥癬。ある班は数百キロを走り、子どもの虫刺されを見に行きました。'),
    [
      pick('a', 'e.zero', T('接起下一通電話', 'Take the next call', '次の電話を取る'), { requires: [gte('ring', 4), gte('trust', 1)] }),
      pick('b', 'e.lucky', T('接起下一通電話', 'Take the next call', '次の電話を取る'), { requires: [gte('ring', 3), lt('trust', 1)] }),
      pick('b2', 'e.lucky', T('接起下一通電話', 'Take the next call', '次の電話を取る'), { requires: [{ var: 'ring', op: '==', value: 3 }, gte('trust', 1)] }),
      pick('c', 'e.chain', T('接起下一通電話', 'Take the next call', '次の電話を取る'), { requires: [lt('ring', 3)] }),
    ], { mood: 'tension', show: ['x.timeline'] }),
    'e.zero': ending('e.zero', 'triumphant', T('零', 'Zero', 'ゼロ'), T(
      '161 位接觸者，沒有一人發病。那位廚師康復了。\n\n1980 年 5 月 8 日，日內瓦，世界衛生大會宣布天花已從地球上消失。許多年後，廚師加入了小兒麻痺防治隊，挨家挨戶告訴猶豫的父母：我是最後一個得天花的人，因為我當年怕痛。別像我一樣。',
      'Of 161 contacts, not one falls ill. The cook recovers.\n\nOn 8 May 1980, in Geneva, the World Health Assembly declares that smallpox is gone from the earth. Many years later the cook works on the campaign against polio, going to the doors of hesitant parents. I was the last person to catch smallpox, he tells them, because I was afraid of a needle. Do not do what I did.',
      '161人の接触者のうち、発病した人は一人もいませんでした。料理人は回復します。\n\n1980年5月8日、ジュネーブ。世界保健総会は、天然痘が地球上から消えたと宣言しました。長い年月ののち、料理人はポリオ対策に加わり、ためらう親の戸口に立ってこう話します。私は天然痘にかかった最後の人間です。針が怖かったせいです。私のようにならないでください。'), [fx('trust', 8), fx('ringVaccination', 5)]),
    'e.lucky': ending('e.lucky', 'bittersweet', T('幸運也算數', 'Luck Counts Too', '運も数のうち'), T(
      '疫情停住了，但你知道其中有運氣。有三位接觸者是在第十九天之後才找到的，他們沒有發病，不是因為你的隊伍夠快。報告裡，你如實寫下這件事。下一個國家的隊伍，會需要知道哪裡差點失敗。',
      'It stops, but you know that luck was part of it. Three contacts were found only after the nineteenth day. They stayed well, though not because your teams were quick. You say so in the report. The people working in the next country will need to know where it nearly failed.',
      '流行は止まりました。ただ、運に助けられた面があることを、あなたは知っています。接触者のうち三人は、十九日を過ぎてから見つかりました。発病しなかったのは、班が速かったからではありません。報告書にはそのまま書きました。次の国の人々は、どこで失敗しかけたかを知る必要があるからです。'), [fx('ringVaccination', 3), fx('trust', 1)]),
    'e.chain': ending('e.chain', 'grim', T('又一年', 'Another Year', 'もう一年'), T(
      '第十六天，北方一座水井旁，有位母親帶著發疹的孩子。孩子的叔叔在梅爾卡醫院探過病。那位叔叔曾用手遮住手臂。\n\n全球倒數重新歸零。日內瓦準備好的公報退回抽屜，捐助國開始詢問還要多久。你收拾行囊，往北走。',
      'On the sixteenth day, beside a well in the north, a mother holds a child with a rash. The child\'s uncle had visited Merca hospital. He had held a hand over his arm.\n\nThe world\'s two-year count goes back to the beginning. The announcement drafted in Geneva returns to its drawer, and donors begin asking how much longer. You pack and go north.',
      '十六日目、北部の井戸のそばで、発疹の出た子を抱く母親が見つかりました。子どもの叔父はメルカの病院に見舞いに行っていました。その叔父も、腕を手で隠していたのです。\n\n世界の二年間の数え直しが始まります。ジュネーブで用意されていた声明文は引き出しに戻り、資金提供国はあとどれくらいかかるのかと尋ね始めました。あなたは荷物をまとめ、北へ向かいます。'), [fx('eradicationDelayDays', 365), fx('ringVaccination', -2)]),
    'e.timeout': ending('e.timeout', 'grim', T('潛伏期先走完', 'The Incubation Period Finished First', '先に満了した潜伏期'), T(
      '名單做得很完整，接種隊也編好了。只是在隊伍出發之前，下一代已經發病：十二天的潛伏期不會因為行政作業而延長。\n\n圍堵接種的全部意義，是趕在下一代之前抵達。遲到的疫苗不是比較差的疫苗，而是不同的東西——它保護的是下下一代。',
      'The list was complete and the vaccination teams were formed. Only, before they set out, the next generation had already fallen ill: twelve days of incubation are not extended by paperwork.\n\nThe whole point of containment vaccination is to arrive before the next generation. A late vaccine is not a worse vaccine; it is a different thing — it protects the generation after that.',
      '名簿は完全に整い、接種班も編成されました。ただ、班が出発する前に次の世代が発病していました。十二日の潜伏期は、事務手続きで延びはしません。\n\n封じ込め接種の意味はすべて、次の世代より先に着くことにあります。遅れたワクチンは劣ったワクチンではなく、別のものです。それが守るのは、その次の世代です。'), [fx('eradication', -2)]),
  },
  exhibits: {
    'x.rash': doc(T('現場診斷卡', 'Field recognition card', '現場診断カード'), T(
      '天花：發燒 2–4 天後出疹；先口腔與臉部，再向四肢擴散；手掌腳底可見；同區域皮疹同步發展；深、硬、圓。\n\n水痘：發燒與出疹幾乎同時；軀幹為主；新舊並存；淺而易破。',
      'SMALLPOX: rash follows 2–4 days of fever; begins in the mouth and on the face, then the limbs; palms and soles involved; lesions in one area develop together; deep, firm, round.\n\nCHICKENPOX: fever and rash nearly together; mostly on the trunk; new and old lesions side by side; superficial, easily broken.',
      '天然痘：2〜4日の発熱後に発疹。口腔と顔に始まり四肢へ広がる。手のひら・足の裏にも出る。同じ部位の発疹は同時に進行。深く、硬く、丸い。\n\n水痘：発熱と発疹がほぼ同時。体幹中心。新旧が混在。浅く破れやすい。')),
    'x.contacts': table(T('接觸者分級', 'Contacts by risk', '接触者の区分'), [T('類別', 'Category', '区分'), T('人數', 'People', '人数'), T('狀態', 'Status', '状況')], [
      [T('全部接觸者', 'All contacts', '接触者全体'), 161, T('追蹤中', 'Being followed', '追跡中')], [T('其中面對面接觸', 'Of these, face to face', 'うち対面接触'), 91, T('每日探視', 'Visited daily', '毎日訪問')],
      [T('其中無接種疤痕', 'Of these, no vaccination scar', 'うち接種痕なし'), T('約 12', 'about 12', '約12'), T('立即接種並隔離觀察', 'Vaccinate now and isolate', '直ちに接種し隔離観察')]]),
    'x.links': links(T('最後一條鏈', 'The last chain', '最後の伝播鎖'), [
      ['camp', 'place', T('游牧營地', 'Nomad encampment', '遊牧民の野営地')], ['kids', 'case', T('兩名兒童', 'Two children', '子ども二人')], ['ride', 'event', T('10 月 12 日 車程數分鐘', '12 October: a ride of minutes', '10月12日、数分の同乗')],
      ['cook', 'case', T('醫院廚師', 'Hospital cook', '病院の料理人')], ['ward', 'contact', T('病房同室者', 'Ward contacts', '病棟の接触者')], ['home', 'contact', T('親友訪客', 'Family and visitors', '親族・見舞客')]],
    [['camp', 'kids'], ['kids', 'ride'], ['ride', 'cook'], ['cook', 'ward', T('10 月 22–25 日', '22–25 October', '10月22〜25日')], ['cook', 'home', T('10 月 26–30 日', '26–30 October', '10月26〜30日')]]),
    'x.timeline': timeline(T('通往零的路', 'The road to zero', 'ゼロへの道'), [
      [T('1967 年', '1967', '1967年'), T('加強根除計畫啟動，31 國有本土天花', 'Intensified programme begins; smallpox endemic in 31 countries', '強化根絶計画の開始。31か国で常在')],
      [T('1975 年 10 月', 'October 1975', '1975年10月'), T('孟加拉：重型天花最後一例自然感染', 'Bangladesh: last natural case of variola major', 'バングラデシュで大痘瘡の最後の自然感染例')],
      [T('1977 年 10 月 26 日', '26 October 1977', '1977年10月26日'), T('梅爾卡：輕型天花最後一例自然感染（出疹日）', 'Merca: last natural case of variola minor (rash onset)', 'メルカで小痘瘡の最後の自然感染例（発疹日）')],
      [T('1979 年 12 月', 'December 1979', '1979年12月'), T('全球委員會認證根除', 'Global Commission certifies eradication', '世界委員会が根絶を認定')]]),
  },
  debrief: {
    history: T(
      '阿里・馬奧・馬阿林是全球最後一位自然感染天花的人，1977 年 10 月 26 日出疹，後來康復。他與兩名病童同車僅數分鐘。團隊找出 161 位接觸者，無人發病；兩週內接種 54,777 人。1978 年英國伯明罕曾發生一起實驗室相關感染，造成一人死亡。世界衛生大會於 1980 年 5 月 8 日宣布根除。馬阿林晚年投入小兒麻痺疫苗推廣，2013 年於工作期間因瘧疾去世。',
      'Ali Maow Maalin was the last person in the world to catch smallpox naturally. His rash appeared on 26 October 1977 and he recovered. He had shared a vehicle with two sick children for a few minutes. Teams found 161 contacts, none of whom fell ill, and vaccinated 54,777 people in two weeks. In 1978 a laboratory-associated infection in Birmingham, England, caused one death. The World Health Assembly declared eradication on 8 May 1980. Maalin later worked for polio vaccination and died of malaria in 2013 while on that campaign.',
      'アリ・マオ・マーランは、自然感染で天然痘にかかった世界最後の人です。1977年10月26日に発疹が現れ、のちに回復しました。患児二人と同乗したのはわずか数分でした。接触者161人が見つかり、発病者はなく、二週間で54,777人が接種を受けました。1978年には英国バーミンガムで実験室関連の感染が起き、一人が亡くなっています。世界保健総会は1980年5月8日に根絶を宣言しました。マーランは晩年ポリオワクチンの普及に携わり、2013年、その活動中にマラリアで亡くなりました。'),
    lessons: [
      T('監測加圍堵：找到病例、圍住接觸者，比盲目提高總接種數更有效率。', 'Surveillance and containment: finding cases and ringing their contacts beats raising the total blindly.', '監視と封じ込め。総接種数を闇雲に増やすより、患者を見つけて接触者を囲むほうが効率的です。'),
      T('醫療機構員工的接種狀態必須查證，不能只靠口頭回答。', 'Verify the vaccination of health facility staff. Do not rely on their word.', '医療機関職員の接種歴は、口頭の申告ではなく確認が必要です。'),
      T('天花能根除，因為沒有動物宿主、症狀明顯、疫苗穩定。並非每種疾病都具備這些條件。', 'Smallpox could be eradicated because it had no animal reservoir, visible disease and a stable vaccine. Few diseases offer all three.', '天然痘を根絶できたのは、動物宿主がなく、症状が明瞭で、安定したワクチンがあったからです。すべての病気がこの条件を満たすわけではありません。'),
    ],
    sources: ['Fenner F, Henderson DA et al. Smallpox and its Eradication. WHO, 1988 (ch. 22)', 'Deria A et al. The world\'s last endemic case of smallpox. Bull WHO , 1980', 'WHO. The Global Eradication of Smallpox: Final Report, 1980', 'Foege WH et al. Am J Trop Med Hyg , 1975 (surveillance-containment)'],
    dramatized: T(
      '對話為創作，但「遮住手臂」與怕痛的說法出自馬阿林本人受訪內容。大規模接種的分支與「又一年」結局是虛構的。時間壓力的天數為遊戲設計。',
      'Dialogue is invented, though the hand over the arm and the fear of pain come from Maalin\'s own interviews. The mass-vaccination branch and the "Another Year" ending are fictional, and the day budget is a game device.',
      '会話は創作ですが、腕を手で隠したことや痛みへの恐れは、マーラン本人の談話に基づきます。全国一斉接種の分岐と「もう一年」の結末は架空で、日数制限はゲーム上の設定です。'),
  },
};
