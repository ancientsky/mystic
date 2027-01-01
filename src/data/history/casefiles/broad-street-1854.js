// Broad Street, Soho, London, 1854: the pump, the outliers and the limits of a triumphant story.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, visited, doc, table, epi, map } from '../dsl.js';

export default {
  id: 'cf.broad-street-1854', kind: 'historical', structure: 'threshold',
  era: { year: 1854, place: T('英國倫敦蘇活區', 'Soho, London, United Kingdom', 'イギリス・ロンドン、ソーホー地区'), lat: 51.5133, lon: -0.1367 },
  title: T('寬街的水泵', 'The Pump on Broad Street', 'ブロード・ストリートのポンプ'),
  subtitle: T('1854 年倫敦霍亂', 'London cholera, 1854', '1854年 ロンドンのコレラ'),
  teaser: T(
    '十天之內，倫敦蘇活區幾條街上死了五百多人。人人都說是空氣的錯。你手上只有一份死亡名冊、一張地圖，和一個沒有人相信的想法。',
    'In ten days more than five hundred people die within a few streets of Soho. Everyone blames the air. You have a list of the dead, a map, and an idea nobody believes.',
    '十日間で、ソーホーの数本の通りから五百人を超える死者が出ました。誰もが空気のせいだと言います。あなたの手にあるのは死亡者名簿と一枚の地図、そして誰も信じない仮説だけです。'),
  pov: T('住在蘇活區附近、懷疑霍亂經水傳播的醫師', 'A physician living near Soho who suspects that cholera travels in water', 'ソーホーの近くに住み、コレラの水系感染を疑う医師'),
  difficulty: 2, minutes: 14, tags: ['cholera', 'waterborne', 'spot-map', 'outliers', 'natural-experiment'],
  vars: { evidence: 0, tact: 0 },
  start: 'n.intro',
  nodes: {
    'n.intro': scene(T(
      '1854 年 9 月 3 日，星期日。靈車不夠用了，有人用推車運走死者。寬街兩側的窗板都關著，能走的家庭已經走了。\n\n你研究霍亂多年，認為它是吞下去的，不是吸進去的。衛生當局不這麼想：他們往街上灑氯化石灰，要壓住「瘴氣」。你的寓所離這裡只有幾條街。',
      'Sunday, 3 September 1854. There are not enough hearses; some of the dead leave by handcart. The shutters on Broad Street are closed, and the families who could go have gone.\n\nYou have studied cholera for years and believe it is swallowed, not inhaled. The authorities disagree. They are spreading chloride of lime in the gutters to hold down the miasma. You live a few streets away.',
      '1854年9月3日、日曜日。霊柩馬車が足りず、手押し車で運ばれる遺体もあります。ブロード・ストリートの鎧戸は閉ざされ、逃げられる家族はもう町を離れました。\n\nあなたは長年コレラを研究し、この病は吸い込むのではなく飲み込むものだと考えています。当局の見方は違います。「瘴気」を抑えるため、側溝に塩化石灰をまいています。あなたの住まいは、ここからほんの数本先の通りです。'),
    [
      pick('pump', 'n.pump', T('先去看寬街的公用水泵', 'Go to the public pump on Broad Street first', 'まずブロード・ストリートの共同ポンプを見に行く')),
      pick('registrar', 'n.registrar', T('先向戶籍總署索取死亡登記', 'Ask the General Register Office for the death returns first', 'まず総登録局（General Register Office）で死亡登録を請求する'), { add: { evidence: 1 } }),
    ], { mood: 'crisis' }),
    'n.pump': scene(T(
      '你打了一瓶水對著光看。水很清澈，只有幾點白色絮狀物。附近的人說這口井的水比別處好喝，有人專程繞路來取。\n\n你的顯微鏡看不出決定性的東西。以 1854 年的儀器，水本身不會招供。',
      'You draw a bottle and hold it to the light. The water is clear, with a few small white flecks. People nearby say it tastes better than other pumps, and some walk out of their way for it.\n\nYour microscope shows nothing decisive. With the instruments of 1854, the water will not confess.',
      '瓶に水を汲み、光にかざします。水は澄んでいて、白い綿のようなものがわずかに浮いているだけです。近所の人によれば、ここの水はほかのポンプの水よりおいしく、わざわざ遠回りして汲みに来る人もいるそうです。\n\n顕微鏡でも決定的なものは見えません。1854年の器具では、水そのものは何も語ってくれないのです。'),
    go('n.registrar', T('既然水不說話，就去問死者', 'If the water will not speak, ask the dead', '水が語らないなら、死者に尋ねる'))),
    'n.registrar': scene(T(
      '書記官抄給你截至 9 月 2 日那一週、本區登記的霍亂死亡：83 人，集中在三天內。你帶著名單挨家挨戶敲門，只問一個問題：他們喝哪裡的水？',
      'The clerk copies out the cholera deaths registered here for the week ending 2 September: 83, packed into three days. You take the list from door to door and ask one question. Where did they get their water?',
      '書記官は、9月2日までの一週間にこの地区で登録されたコレラ死亡83件を書き写してくれました。三日間に集中しています。あなたは名簿を手に一軒ずつ扉をたたき、ひとつだけ尋ねます。どこの水を飲んでいましたか、と。'),
    go('d.first'), { show: ['x.interviews'] }),
    'd.first': deduce('single', T('從訪查結果看，哪一個說法最站得住腳？', 'Which statement do the interviews best support?', '聞き取り結果から最も確かに言えることはどれでしょうか。'), [
      ['proof', '水泵已被證明是死因', 'The pump is proven to be the cause of death', 'ポンプの水が死因だと証明された'],
      ['assoc', '死亡集中在喝這口井的人，連住得較遠的死者也多半與它有關', 'Deaths concentrate among people who used this pump, and most of the distant deaths also link back to it', '死亡はこのポンプの利用者に集中し、離れた場所の死者の多くもポンプと結びつく'],
      ['near', '住得近就會死，所以是當地的空氣', 'Living nearby is what kills, so it is the local air', '近くに住むこと自体が危険なので、原因は地域の空気である'],
    ], 'assoc', T(
      '這是強烈的關聯，但還不是證明。關鍵在那 10 位住得離別的水泵更近的死者：其中 8 位仍查得出與寬街井水有關。若原因是空氣，距離應該說明一切；事實上說明一切的是水。',
      'This is a strong association, not yet proof. The telling group is the ten who lived nearer another pump: eight of them can still be tied to Broad Street water. If air were the cause, distance would explain everything. What explains it is the water.',
      '強い関連ですが、まだ証明ではありません。注目すべきは、別のポンプのほうが近かった10人です。そのうち8人は、それでもブロード・ストリートの水とのつながりが確認できます。原因が空気なら距離ですべて説明できるはずですが、実際に説明するのは水でした。'), 'n.map'),
    'n.map': scene(T(
      '你把死亡一戶一戶點在街道圖上。黑點沿著寬街堆積起來，在水泵旁最密。\n\n但反對你的人也會看地圖。他們會說：瘴氣不就是從一個中心散開的嗎？要說服他們，你需要的不是更多黑點，而是那些「應該有黑點卻沒有」的地方。',
      'You mark the deaths on a street plan, house by house. The black marks pile up along Broad Street and are thickest beside the pump.\n\nYour opponents can read a map too. Does miasma not also spread from a centre? To persuade them you do not need more marks. You need the places where there ought to be marks and are none.',
      '死亡を一軒ずつ街路図に記していきます。黒い印はブロード・ストリートに沿って積み重なり、ポンプのそばで最も密になります。\n\nしかし反対派も地図は読めます。瘴気だって中心から広がるではないか、と。説得に必要なのは、印を増やすことではありません。印があるはずなのに、ない場所です。'),
    [
      pick('workhouse', 'n.workhouse', T('走進波蘭街的濟貧院', 'Go into the workhouse on Poland Street', 'ポーランド・ストリートの救貧院に入る'), { add: { evidence: 1 } }),
      pick('brewery', 'n.brewery', T('去寬街上的啤酒廠', 'Visit the brewery on Broad Street', 'ブロード・ストリートの醸造所を訪ねる'), { add: { evidence: 1 } }),
      pick('straight', 'n.guardians', T('時間緊迫，直接去見教區委員會', 'There is no time. Go straight to the parish board', '時間がない。すぐに教区の委員会へ向かう')),
    ], { mood: 'tension', show: ['x.map'] }),
    'n.workhouse': scene(T(
      '濟貧院四面都是死過人的房子，裡面住了 535 人，全是倫敦最貧弱的一群。你預期會看到慘況，管理員卻告訴你只有 5 人死於霍亂。\n\n「我們有自己的井，」他說，「也接了自來水公司的水。從來不去寬街打水。」',
      'The workhouse is hemmed in by houses where people have died. It holds 535 inmates, among the frailest poor in London. You expect the worst. The master tells you five have died of cholera.\n\n"We have our own well," he says, "and the water company supplies us. We never send to Broad Street."',
      '救貧院は、死者の出た家々に囲まれています。収容者は535人、ロンドンで最も弱い立場の人々です。惨状を覚悟していましたが、コレラで亡くなったのは5人だけだといいます。\n\n「うちには専用の井戸があります」と管理人は言います。「水道会社の水も引いています。ブロード・ストリートへ汲みに行くことはありません」'),
    [
      pick('calc', 'd.rate', T('算一算：如果他們跟街坊一樣喝井水呢？', 'Do the sum: what if they had shared the neighbourhood risk?', '計算してみる。近隣と同じ危険にさらされていたら？')),
    ], { show: ['x.sites'] }),
    'd.rate': deduce('single', T(
      '濟貧院 535 人中死 5 人；雷管工廠約 200 名工人喝廠內兩桶寬街井水，死了 18 人。工廠的死亡比例約是濟貧院的幾倍？',
      'Five of 535 workhouse inmates died. In the percussion-cap factory, about 200 workers drank from two tubs of Broad Street water and 18 died. Roughly how many times higher was the factory\'s death proportion?',
      '救貧院では535人中5人が死亡しました。雷管工場では約200人の工員がブロード・ストリートの水を入れた二つの桶から飲み、18人が死亡しました。工場の死亡割合は救貧院のおよそ何倍でしょうか。'), [
      ['two', '約 2 倍', 'About 2 times', '約2倍'], ['four', '約 4 倍', 'About 4 times', '約4倍'], ['ten', '約 10 倍', 'About 10 times', '約10倍'], ['forty', '約 40 倍', 'About 40 times', '約40倍'],
    ], 'ten', T(
      '18／200＝9.0%，5／535＝0.93%，相差近十倍。兩群人呼吸同一條街的空氣，水卻不同。後人稱這種比較為「自然實驗」。',
      '18/200 is 9.0%; 5/535 is 0.93%. That is almost a tenfold difference between two groups breathing the same street air and drinking different water. Later generations would call this a natural experiment.',
      '18／200は9.0%、5／535は0.93%で、ほぼ10倍の差です。同じ通りの空気を吸い、違う水を飲んでいた二つの集団の比較であり、後に「自然実験」と呼ばれる考え方です。'), 'n.afterwork'),
    'n.afterwork': scene(T(
      '你把這組數字抄成乾淨的一頁。還有時間再走一處。',
      'You copy the figures onto one clean page. There is time for one more visit.',
      'この数字を一枚の紙に清書します。あと一か所、訪ねる時間があります。'),
    [
      pick('brewery', 'n.brewery', T('去啤酒廠', 'Visit the brewery', '醸造所へ行く'), { add: { evidence: 1 }, requires: [{ var: 'evidence', op: '<', value: 3 }] }),
      pick('widow', 'n.widow', T('追查漢普斯特德一位孤立的死者', 'Follow up a lone death in Hampstead', 'ハムステッドの孤立した死亡例を追う'), { add: { evidence: 2 } }),
      pick('board', 'n.guardians', T('去見教區委員會', 'Go to the parish board', '教区の委員会へ行く')),
    ]),
    'n.brewery': scene(T(
      '啤酒廠就在水泵旁邊。老闆數了數，七十多名工人，沒有一個死於霍亂。\n\n「廠裡每天發給他們一份麥酒，」他說，「我想他們根本不喝水。真要喝，廠內有深井。」他看著你的筆，有點得意：「所以醫生，啤酒能治霍亂？」',
      'The brewery stands almost beside the pump. The proprietor counts: more than seventy men, and not one dead of cholera.\n\n"They get an allowance of malt liquor every day," he says. "I do not believe they drink water at all. If they did, we have a deep well." He eyes your pen with some pride. "So, Doctor. Beer cures cholera?"',
      '醸造所はポンプのすぐ隣です。主人が数えると、七十人余りの働き手のうち、コレラで死んだ者は一人もいません。\n\n「毎日、麦芽酒を支給していますからね」と主人は言います。「水なんて飲まないと思いますよ。飲むとしても、うちには深井戸があります」。そしてあなたのペンを見て、少し得意げに続けます。「先生、ビールはコレラに効くんですか」'),
    [
      pick('explain', 'd.outliers', T('整理：哪些例外真正考驗了你的假說？', 'Take stock: which exceptions really test your hypothesis?', '整理する。仮説を本当に試す例外はどれか')),
    ]),
    'd.outliers': deduce('multi', T(
      '下列觀察中，哪些能區分「水」與「空氣」兩種解釋？（可複選）',
      'Which of these observations can separate the water explanation from the air explanation? (Select all that apply)',
      '「水」説と「空気」説を区別できる観察はどれでしょうか（複数選択）。'), [
      ['brew', '緊鄰水泵的啤酒廠無人死亡，工人不喝井水', 'No deaths at the brewery beside the pump, where men did not drink from it', 'ポンプの隣の醸造所では死者がなく、働き手はその水を飲んでいなかった'],
      ['dense', '水泵周圍死亡最密集', 'Deaths are densest around the pump', 'ポンプの周囲で死亡が最も密である'],
      ['far', '遠處的死者曾特地飲用寬街井水', 'People who died far away had deliberately drunk Broad Street water', '遠方の死者がわざわざブロード・ストリートの水を飲んでいた'],
      ['smell', '附近下水道氣味難聞', 'The local sewers smell bad', '近くの下水道が悪臭を放っている'],
    ], ['brew', 'far'], T(
      '密集與臭味，兩種理論都能解釋，所以沒有鑑別力。真正有用的是「近而不飲、遠而飲」的人：前者應死而未死，後者不應死卻死了。例外不是雜訊，例外是檢驗。',
      'Both theories can explain density and stench, so neither helps. What discriminates is the people who were near and did not drink, and those who were far and did. Exceptions are not noise. They are the test.',
      '密集も悪臭も、どちらの説でも説明できるため識別力がありません。役に立つのは「近くにいて飲まなかった人」と「遠くにいて飲んだ人」です。例外は雑音ではありません。例外こそが検証なのです。'), 'n.lead'),
    'n.lead': scene(T(
      '名冊邊緣有一筆奇怪的紀錄：9 月 2 日，漢普斯特德，一名老婦死於霍亂。那是城北的高地，空氣清新，附近沒有任何病例。',
      'At the margin of the returns is an odd entry: 2 September, Hampstead, an elderly widow, cholera. That is high ground north of the city, good air, no other cases nearby.',
      '名簿の端に奇妙な記録があります。9月2日、ハムステッド、高齢の未亡人、コレラ。市の北にある高台で空気もよく、周囲に患者は一人もいません。'),
    [
      pick('widow', 'n.widow', T('坐馬車去漢普斯特德', 'Take a cab to Hampstead', '馬車でハムステッドへ向かう'), { add: { evidence: 2 } }),
      pick('board', 'n.guardians', T('一個離群個案不值得花半天，去見委員會', 'One outlier is not worth half a day. Go to the board', '外れ値一例に半日は割けない。委員会へ向かう')),
    ], { mood: 'tension' }),
    'n.widow': scene(T(
      '死者的兒子接待你。母親以前住在寬街，搬走多年，還是愛那口井的味道。每天有一輛馬車從寬街來，順道替她帶一大瓶水。\n\n水是 8 月 31 日星期四送到的。她當晚喝了，隔天也喝，星期六去世。來探望她的姪女也喝了，回到伊斯林頓後同樣死於霍亂。那兩個地區當時都沒有別的霍亂病例。',
      'Her son receives you. His mother had once lived near Broad Street and, years after moving, still liked the taste of that pump. A cart went out from Broad Street daily and brought her a large bottle.\n\nThe water came on Thursday, 31 August. She drank it that evening and on Friday, and died on Saturday. A visiting niece drank it too, went home to Islington, and also died of cholera. Neither district had any other case.',
      '応対してくれたのは息子です。母親は以前ブロード・ストリートの近くに住み、引っ越して何年たっても、あのポンプの水の味を好んでいました。毎日ブロード・ストリートから来る荷車が、大きな瓶に入れて届けてくれていたのです。\n\n水が届いたのは8月31日の木曜日。母親はその晩と翌日に飲み、土曜日に亡くなりました。見舞いに来た姪も同じ水を飲み、イズリントンに戻ってからコレラで亡くなりました。どちらの地区にも、ほかの患者はいませんでした。'),
    go('d.widow'), { mood: 'elegy', show: ['x.widow'] }),
    'd.widow': deduce('single', T(
      '為什麼這兩位婦人的死，比寬街上的一百個黑點更有說服力？',
      'Why do these two deaths carry more weight than a hundred marks on Broad Street?',
      'この二人の死が、ブロード・ストリートの百の印より説得力を持つのはなぜでしょうか。'), [
      ['class', '因為她們家境較好', 'Because they were better off', '二人が比較的裕福だったから'],
      ['separ', '因為她們只接觸到水，沒有接觸到當地的空氣、街道或病人', 'Because they shared only the water, not the air, the street or the sick', '共有していたのは水だけで、現地の空気にも通りにも患者にも触れていなかったから'],
      ['date', '因為她們死得最早', 'Because they died first', '最も早く亡くなったから'],
    ], 'separ', T(
      '蘇活區居民同時暴露於空氣、擁擠、病人與水。這一瓶水把其中一項單獨送到了數英里外，等於替你做了實驗。',
      'Residents of Soho were exposed to air, crowding, the sick and the water all at once. One bottle carried a single exposure miles away and left the rest behind. It ran your experiment for you.',
      'ソーホーの住民は、空気、過密、患者、水のすべてに同時に曝露していました。一本の瓶は、そのうち水だけを数マイル先へ運びました。あなたの代わりに実験をしてくれたのです。'), 'n.guardians'),
    'n.guardians': scene(T(
      '9 月 7 日星期四晚間，聖詹姆斯教區的委員們正在開會。桌邊都是疲憊的人，有幾位這週參加過葬禮。你被允許發言。',
      'Thursday evening, 7 September. The Board of Guardians of St James\'s parish is in session. The men around the table are exhausted; several have been to funerals this week. You are allowed to speak.',
      '9月7日、木曜日の夜。セント・ジェームズ教区の委員会が開かれています。席に着く人々は疲れきっており、今週葬儀に出た者も何人かいます。あなたは発言を許されました。'),
    [
      pick('numbers', 'n.vote', T('只談事實：誰喝了、誰沒喝、誰死了，請他們拆掉水泵把手', 'Stay with the facts: who drank, who did not, who died. Ask them to take off the pump handle', '事実だけを語る。誰が飲み、誰が飲まず、誰が死んだか。そのうえでポンプの取っ手を外すよう求める'), { add: { tact: 1 } }),
      pick('theory', 'n.vote', T('從瘴氣學說的謬誤講起', 'Begin with the errors of the miasma theory', '瘴気説の誤りから説き起こす'), { add: { tact: -1 } }),
      pick('wait', 'e.late', T('承認證據不足，要求再調查一個月', 'Admit the evidence is thin and ask for another month to investigate', '証拠不足を認め、もう一か月の調査を求める'), { requires: [lt('evidence', 2)] }),
    ], { mood: 'tension' }),
    'n.vote': scene(T(
      '一位委員問：「醫師，就算您錯了，拆掉把手會害死誰嗎？」\n\n會議室安靜下來。這是今晚最好的問題。',
      'One of the guardians asks: "Doctor, if you are mistaken, will removing the handle kill anybody?"\n\nThe room goes quiet. It is the best question of the evening.',
      '一人の委員が尋ねます。「先生、もしあなたが間違っていたとして、取っ手を外したせいで誰か死にますか」\n\n部屋が静まり返ります。今夜いちばんの質問でした。'),
    [
      pick('persuaded', 'n.handle', T('「不會。附近還有別的水泵。」', '"No. There are other pumps close by."', '「いいえ。近くにほかのポンプがあります」'), { requires: [gte('evidence', 2)] }),
      pick('thin', 'n.handle', T('「不會。我的資料還不完整，但等待有代價。」', '"No. My figures are incomplete, but waiting has a price."', '「いいえ。資料はまだ不完全ですが、待つことには代償があります」'), { requires: [lt('evidence', 2), gte('tact', 1)] }),
      pick('lost', 'e.refused', T('繼續爭辯學說', 'Go on arguing the theory', '学説の議論を続ける'), { requires: [lt('evidence', 2), lt('tact', 1)] }),
    ], { mood: 'tension' }),
    'n.handle': scene(T(
      '隔天，9 月 8 日，把手拆掉了。新病例很少。街坊開始說起一位醫師拆下把手、救了蘇活區的故事。\n\n你翻開自己記的發病日期，那條曲線卻讓你停下筆。',
      'The next day, 8 September, the handle is gone. New cases are few. The neighbourhood begins to tell of a doctor who took off a pump handle and saved Soho.\n\nYou open your own record of onset dates, and the curve makes you put down the pen.',
      '翌9月8日、取っ手が外されました。新しい患者はわずかです。町では、ポンプの取っ手を外してソーホーを救った医師の話が語られ始めます。\n\nあなたは自分の記録した発病日を開き、その曲線を見てペンを止めました。'),
    go('d.curve'), { mood: 'hope', show: ['x.curve'] }),
    'd.curve': deduce('single', T('關於拆除把手的效果，流行曲線允許你說什麼？', 'What does the epidemic curve allow you to say about removing the handle?', '取っ手を外した効果について、流行曲線から言えることは何でしょうか。'), [
      ['ended', '拆除把手終止了這場流行', 'Removing the handle ended the epidemic', '取っ手の撤去が流行を終わらせた'],
      ['falling', '流行在拆除前已大幅下降，拆除主要是防止再度爆發', 'The epidemic had already fallen steeply; removal mainly guarded against a second wave', '流行は撤去前に大きく下がっており、撤去の意義は主に再燃の防止にある'],
      ['useless', '拆除毫無意義', 'Removal was pointless', '撤去はまったく無意味だった'],
    ], 'falling', T(
      '發病高峰在 9 月 1 日，單一來源暴露後快速上升、快速下降；約四分之三的居民也已逃離。真正的斯諾也誠實寫下：他無法斷定井水當時是否仍含有致病物質。好的調查者不會搶走曲線的功勞。',
      'Onsets peaked on 1 September: the fast rise and fall of a common source. Perhaps three-quarters of residents had also fled. The real John Snow said honestly that he could not decide whether the well still held the poison by then. A good investigator does not take credit from the curve.',
      '発病のピークは9月1日で、共通曝露源に特有の急な上昇と下降を示しています。住民の約四分の三はすでに避難していました。実際のスノウも、その時点で井戸水にまだ病毒が含まれていたかは決められないと率直に書いています。優れた調査者は、曲線の手柄を横取りしません。'), 'n.cesspool'),
    'n.cesspool': scene(T(
      '起初反對你的教區助理牧師懷海德花了幾個月挨家查訪，反而一步步證實了你的說法。他找到寬街 40 號一名女嬰：她在流行爆發前就生病，母親把洗尿布的水倒進屋前的化糞池，那個池子離井不到一公尺，磚壁已經朽壞。\n\n可是委員會已打算把水泵恢復使用。',
      'The curate Henry Whitehead set out to disprove you. Months of house-to-house questioning turned him, step by step, into your strongest witness. He finds a baby girl at 40 Broad Street who fell ill before the outbreak. Her mother rinsed the napkins into a cesspool in front of the house, less than a metre from the well, its brickwork decayed.\n\nMeanwhile the parish is preparing to put the pump back into use.',
      '教区の副牧師ホワイトヘッドは、当初あなたの説を否定するつもりでした。しかし何か月も戸別訪問を重ねるうちに、最も強力な証人に変わっていきます。彼はブロード・ストリート40番地で、流行の前に発病した女の赤ちゃんを見つけました。母親はおむつを洗った水を家の前の汚水溜めに捨てており、そこは井戸から1メートルと離れておらず、れんがの壁は朽ちていました。\n\nその一方で、教区はポンプを再び使う準備を進めています。'),
    [
      pick('publish', 'e.founder', T('與懷海德合作，把方法和不確定性一起發表', 'Work with Whitehead and publish the method together with its uncertainties', 'ホワイトヘッドと協力し、方法と不確実性をあわせて公表する'), { requires: [gte('evidence', 3)] }),
      pick('partial', 'e.handle', T('發表手邊的資料，雖然還有缺口', 'Publish what you have, gaps and all', '欠けがあっても、手元の資料を公表する'), { requires: [lt('evidence', 3)] }),
      pick('legend', 'e.legend', T('讓「拆把手救了蘇活區」的故事流傳下去', 'Let the story stand: the handle came off and Soho was saved', '「取っ手を外してソーホーを救った」という物語をそのまま広める')),
    ], { mood: 'tension', show: ['x.cesspool'] }),
    'e.founder': ending('e.founder', 'bittersweet', T('方法留了下來', 'The Method Survives', '方法は残った'), T(
      '官方的調查委員會讀了你的報告，仍寫下「看不出理由採信」。你會在四年後去世，沒等到平反。但你留下了一套做法：數清楚死者，找出他們共有的東西，然後認真對待每一個例外。一百多年後，世界各地的疫調人員仍然從這條街開始學起。',
      'The official inquiry reads your report and sees "no reason to adopt this belief". You will die four years later, unvindicated. But you have left a way of working: count the dead, find what they shared, and take every exception seriously. More than a century later, field epidemiologists all over the world still begin on this street.',
      '公式の調査委員会は報告を読み、それでも「この見解を採る理由は見当たらない」と記しました。あなたは四年後、名誉を回復されないまま世を去ります。しかし、やり方は残りました。死者を数え、共有していたものを探し、あらゆる例外を真剣に扱うこと。百年以上たった今も、世界中の疫学調査員はこの通りから学び始めます。'), [fx('investigationSkill', 3), fx('trust', 1)]),
    'e.handle': ending('e.handle', 'bittersweet', T('把手拆了，問題還在', 'The Handle Is Off, the Question Remains', '取っ手は外れたが、問いは残る'), T(
      '你的報告有理，卻缺了最關鍵的比較。對手逐一指出漏洞：濟貧院呢？漢普斯特德呢？把手拆下，後來又裝回去。要再等一次流行，才會有人願意把這條線走完。',
      'Your report is sensible, but the decisive comparisons are missing. Critics go straight to the gaps. What of the workhouse? What of Hampstead? The handle comes off, and in time it goes back on. It will take another epidemic before anyone follows the line to its end.',
      '報告は筋が通っていますが、決め手となる比較が欠けています。批判者はその穴を突きます。救貧院はどうなのか。ハムステッドは。取っ手は外されましたが、やがて元に戻されました。この線を最後までたどる者が現れるには、次の流行を待たねばなりません。'), [fx('investigationSkill', 1)]),
    'e.legend': ending('e.legend', 'pyrrhic', T('一個太好的故事', 'Too Good a Story', '出来すぎた物語'), T(
      '你成了傳奇，但有人翻出曲線：高峰早在拆把手前一週就過了。原本可靠的證據，跟著誇大的故事一起被懷疑。下水道與化糞池的改革又耽擱了一季。',
      'You become a legend. Then somebody produces the curve: the peak had passed a week before the handle came off. Sound evidence is now doubted along with the inflated story, and reform of the cesspools loses another season.',
      'あなたは伝説になりました。しかし誰かが曲線を持ち出します。ピークは取っ手を外す一週間も前に過ぎていたのです。確かだった証拠までもが誇張された物語とともに疑われ、汚水溜めの改善はまた一季節遅れました。'), [fx('trust', -2)]),
    'e.refused': ending('e.refused', 'grim', T('氯化石灰的氣味', 'The Smell of Chloride of Lime', '塩化石灰の匂い'), T(
      '委員們要的是一個可以採取的行動，你給了他們一場學術爭論。水泵照常使用，街上繼續灑石灰。流行最後自己平息了，所有人都相信是石灰的功勞。',
      'The guardians wanted something they could do. You gave them an academic quarrel. The pump stays in use, lime is spread in the streets, and when the epidemic burns out on its own everyone credits the lime.',
      '委員たちが求めていたのは実行できる対策でした。あなたが渡したのは学説論争でした。ポンプは使われ続け、通りには石灰がまかれ、流行が自然に収まると、誰もが石灰のおかげだと信じました。'), [fx('trust', -1), fx('clusterDetectionDays', 3)]),
    'e.late': ending('e.late', 'grim', T('等待更好的證據', 'Waiting for Better Evidence', 'より良い証拠を待って'), T(
      '你說得很誠實，也很安全。一個月後你有了完整的表格，教區則多了一批新墳。沒有人責怪你，那正是最難受的部分。',
      'What you said was honest, and it was safe. A month later you have a complete table and the parish has more graves. Nobody blames you. That is the hardest part.',
      '誠実で、そして無難な答えでした。一か月後、あなたの手元には完全な表があり、教区には新しい墓が増えていました。誰もあなたを責めません。それがいちばんつらいことでした。'), [fx('clusterDetectionDays', 4)]),
  },
  exhibits: {
    'x.interviews': table(T('逐戶訪查：83 名死者的飲水來源', 'House-to-house enquiry: water source of 83 deaths', '戸別調査：死者83人の飲料水'),
      [T('分組', 'Group', '区分'), T('人數', 'Deaths', '人数'), T('結果', 'Finding', '結果')], [
        [T('住在寬街水泵附近', 'Lived near the Broad Street pump', 'ブロード・ストリートのポンプの近くに居住'), 73, T('61 人確知飲用該井水；6 人未飲；6 人不明', '61 known to drink from it; 6 did not; 6 unknown', '61人が飲用と判明、6人は飲まず、6人は不明')],
        [T('住得離其他水泵更近', 'Lived nearer another pump', '別のポンプのほうが近い'), 10, T('5 人的家庭固定到寬街取水；3 名兒童上學途中會經過', '5 were in families that always sent to Broad Street; 3 were children at school nearby', '5人の家庭は常にブロード・ストリートから取水、3人は近くの学校に通う児童')],
      ], T('資料取自斯諾 1855 年著作。', 'From Snow\'s 1855 monograph.', 'スノウの1855年の著書による。')),
    'x.map': map(T('蘇活區死亡分布（示意）', 'Deaths in Soho (schematic)', 'ソーホーの死亡分布（模式図）'), [51.5133, -0.1367], 0.4, [
      [51.5133, -0.1367, 'source', T('寬街水泵', 'Broad Street pump', 'ブロード・ストリートのポンプ')],
      [51.5135, -0.1362, 'death', T('寬街東段', 'Broad Street, east', 'ブロード・ストリート東側'), 40], [51.5131, -0.1373, 'death', T('寬街西段', 'Broad Street, west', 'ブロード・ストリート西側'), 35],
      [51.5128, -0.1360, 'death', T('劍橋街一帶', 'Cambridge Street area', 'ケンブリッジ・ストリート周辺'), 22], [51.5139, -0.1358, 'death', T('波特蘭街一帶', 'Portland Street area', 'ポートランド・ストリート周辺'), 16],
      [51.5143, -0.1372, 'site', T('濟貧院：535 人，5 死', 'Workhouse: 535 inmates, 5 deaths', '救貧院：535人中5人死亡')],
      [51.5134, -0.1356, 'site', T('啤酒廠：0 死', 'Brewery: no deaths', '醸造所：死者なし')],
      [51.5116, -0.1385, 'control', T('另一口水泵', 'Another pump', '別のポンプ')],
    ]),
    'x.sites': table(T('同一條街，不同的水', 'Same street, different water', '同じ通り、違う水'),
      [T('地點', 'Place', '場所'), T('人數', 'People', '人数'), T('霍亂死亡', 'Cholera deaths', 'コレラ死亡'), T('飲水', 'Water', '飲料水')], [
        [T('波蘭街濟貧院', 'Poland Street workhouse', 'ポーランド・ストリートの救貧院'), 535, 5, T('自有水井與自來水', 'Own well and piped supply', '専用井戸と水道')],
        [T('雷管工廠', 'Percussion-cap factory', '雷管工場'), T('約 200', 'about 200', '約200'), 18, T('寬街井水', 'Broad Street pump', 'ブロード・ストリートのポンプ')],
      ]),
    'x.widow': doc(T('訪談筆記：漢普斯特德', 'Interview notes: Hampstead', '聞き取りメモ：ハムステッド'), T(
      '死者：寡婦，曾居寬街附近。\n距蘇活區：數英里，數月未曾前往。\n飲水：每日由馬車送達的寬街井水一大瓶。\n8 月 31 日（四）送達，當晚及翌日飲用；9 月 2 日（六）死亡。\n姪女：同飲，返回伊斯林頓後死亡。\n當地其他病例：無。',
      'Deceased: widow, formerly of the Broad Street neighbourhood.\nDistance from Soho: several miles; had not been there for months.\nWater: a large bottle from the Broad Street pump, carted daily.\nDelivered Thu 31 Aug, drunk that evening and next day; died Sat 2 Sept.\nNiece: drank the same water, died after returning to Islington.\nOther local cases: none.',
      '死亡者：未亡人、以前ブロード・ストリート付近に居住。\nソーホーとの距離：数マイル。数か月訪れていない。\n飲料水：毎日荷車で届くブロード・ストリートのポンプの水、大瓶一本。\n8月31日（木）到着、当夜と翌日に飲用。9月2日（土）死亡。\n姪：同じ水を飲み、イズリントンに帰宅後死亡。\n現地のほかの患者：なし。')),
    'x.curve': epi(T('每日發病數（死亡個案）', 'Daily onsets among fatal attacks', '日別発病数（死亡例）'), 'day', '1854-08-30', [8, 56, 143, 116, 54, 46, 36, 20, 28, 12, 11, 5, 5, 1], [
      [2, T('高峰', 'Peak', 'ピーク')], [9, T('拆除把手', 'Handle removed', '取っ手を撤去')]]),
    'x.cesspool': doc(T('井與化糞池開挖紀錄', 'Excavation of the well and cesspool', '井戸と汚水溜めの掘削記録'), T(
      '寬街 40 號屋前化糞池與水井相距不足 3 英尺。池壁磚塊鬆動，池水長期滲入土中，井壁外側可見滲漏痕跡。女嬰發病早於 8 月 31 日爆發。',
      'The cesspool in front of 40 Broad Street lies less than three feet from the well. Its bricks are loose; its contents have long seeped into the soil, and there are traces of leakage towards the well lining. The infant fell ill before the outburst of 31 August.',
      'ブロード・ストリート40番地前の汚水溜めは、井戸から3フィートと離れていない。壁のれんがは緩み、汚水は長期にわたり土に染み込んでおり、井戸の外壁に漏出の跡が認められる。女児の発病は8月31日の爆発的発生より前である。')),
  },
  debrief: {
    history: T(
      '1854 年 8 月底至 9 月，蘇活區寬街一帶約 616 人死於霍亂。斯諾向戶籍總署取得死亡資料，訪查飲水來源，9 月 7 日向聖詹姆斯教區委員會說明，把手於 8 日拆除。當時疫情已在下降，斯諾自己也承認這一點。衛生總局的調查不接受水媒理論；牧師懷海德後來的訪查則支持了它，並指出寬街 40 號女嬰可能是源頭。1883 年，柯霍團隊在埃及與印度確認霍亂弧菌（義大利人帕齊尼早在 1854 年就已描述）。',
      'About 616 people died of cholera around Broad Street in late August and September 1854. Snow obtained the death returns, traced drinking water and addressed the St James\'s guardians on 7 September; the handle was removed on the 8th. The epidemic was already falling, as Snow himself acknowledged. The General Board of Health inquiry rejected the water theory. Whitehead\'s later enquiries supported it and pointed to the infant at number 40 as the probable source. Koch\'s team identified the bacillus in 1883; Filippo Pacini had described it in 1854.',
      '1854年8月末から9月にかけて、ブロード・ストリート周辺で約616人がコレラにより死亡しました。スノウは死亡登録を入手して飲料水を調べ、9月7日に教区の委員会で説明し、翌8日に取っ手が外されました。流行がすでに下降していたことは、スノウ自身も認めています。保健総局の調査は水系感染説を退けましたが、ホワイトヘッドの後の調査はこれを支持し、40番地の乳児が発端であった可能性を示しました。コレラ菌は1883年にコッホらが同定しましたが、パチーニが1854年にすでに記載していました。'),
    lessons: [
      T('地圖提出假說，離群值檢驗假說。漢普斯特德的寡婦與啤酒廠比密集的點更有價值。', 'Maps raise hypotheses; outliers test them. The Hampstead widow and the brewery were worth more than the densest cluster.', '地図は仮説を生み、外れ値が仮説を試します。ハムステッドの未亡人と醸造所は、密集した点よりも価値がありました。'),
      T('不必等知道病原體才採取行動；低成本、可回復的措施門檻應該更低。', 'You need not know the agent before acting. The threshold should be lower for cheap, reversible measures.', '病原体が分からなくても対策は打てます。安価で元に戻せる措置なら、実施の敷居は低くてよいのです。'),
      T('評估介入成效時要看曲線：措施之前疫情是否已經下降？', 'When judging an intervention, read the curve. Was it already falling?', '介入の効果を評価するときは曲線を確認します。対策の前から下がっていなかったでしょうか。'),
    ],
    sources: ['Snow J. On the Mode of Communication of Cholera, 2nd ed., 1855', 'Whitehead H. The Broad Street Pump: an episode in the cholera epidemic of 1854 (1865)', 'Brody H et al. Map-making and myth-making in Broad Street, Lancet, 2000', 'Vinten-Johansen P et al. Cholera, Chloroform, and the Science of Medicine, 2003'],
    dramatized: T(
      '對話與拜訪順序為創作；「再等一個月」的選項與其後果是虛構。地圖為示意，點位與分區人數並非斯諾原圖；曲線依斯諾發表的逐日表整理。懷海德與斯諾的合作實際上發生在 1855 年的教區調查中。',
      'Dialogue and the order of visits are invented, as is the option of waiting a month and its consequences. The map is schematic: positions and grouped counts are not Snow\'s original plot. The curve follows his published daily table. Whitehead\'s collaboration in fact came through the parish inquiry of 1855.',
      '会話と訪問の順序は創作です。「もう一か月待つ」選択とその結果も架空です。地図は模式図で、位置と区画別の人数はスノウの原図とは異なります。曲線はスノウの日別表に基づきます。ホワイトヘッドとの協力は、実際には1855年の教区調査の中で進みました。'),
  },
};
