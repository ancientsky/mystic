// Taiwan, 1982: the largest poliomyelitis outbreak in the island's history, and the children who were missed.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, doc, table, epi, map } from '../dsl.js';

export default {
  id: 'cf.tw-polio-1982', kind: 'historical', structure: 'reversal',
  era: { year: 1982, place: T('台灣', 'Taiwan', '台湾'), lat: 23.4, lon: 120.3 },
  title: T('沒有打到的那一群', 'The Ones Who Were Missed', '届かなかった子どもたち'),
  subtitle: T('1982 年小兒麻痺大流行', 'The poliomyelitis epidemic of 1982', '1982年 ポリオの大流行'),
  teaser: T(
    '疫苗早就有了，接種率報表上的數字也很好看。那年夏天，一千多個孩子的腿停了下來。',
    'The vaccine had existed for years and the coverage returns looked good. That summer, more than a thousand children\'s legs stopped working.',
    'ワクチンはとうにあり、接種率の報告も立派な数字でした。その夏、千人を超える子どもの脚が動かなくなりました。'),
  pov: T('省衛生主管機關的防疫技正', 'A public health officer in the provincial health administration', '省の衛生主管機関の防疫担当技官'),
  difficulty: 3, minutes: 12, tags: ['polio', 'immunisation', 'coverage', 'taiwan', 'surveillance', 'equity'],
  vars: { data: 0, reach: 0 },
  start: 'n.first',
  nodes: {
    'n.first': scene(T(
      '1982 年五月底，南部幾家醫院同時出現發燒後肢體無力的幼童。幾天內，通報湧入。\n\n台灣自 1960 年代起就有口服小兒麻痺疫苗，1970 年代後期幾乎沒有大流行。許多年輕醫師沒有親眼見過急性弛緩性麻痺。',
      'Late May 1982. Several hospitals in the south report young children with limb weakness after fever. Within days the notifications pour in.\n\nOral polio vaccine has been used in Taiwan since the 1960s, and there had been no major outbreak since the late 1970s. Many younger doctors have never seen acute flaccid paralysis.',
      '1982年5月末、南部の複数の病院から、発熱後に四肢の脱力をきたした幼児の報告が相次ぎます。数日のうちに届出が殺到しました。\n\n台湾では1960年代から経口ポリオワクチンが使われ、1970年代後半以降、大きな流行はありませんでした。急性弛緩性麻痺を実際に見たことのない若い医師も少なくありません。'),
    [
      pick('define', 'n.list', T('立刻發出病例定義與通報格式，請各院回報', 'Issue a case definition and reporting form at once', '直ちに症例定義と報告様式を示し、各院に報告を求める'), { add: { data: 2 } }),
      pick('lab', 'n.list', T('先等病毒分離結果再公告', 'Wait for virus isolation before announcing anything', 'ウイルス分離の結果を待ってから公表する')),
    ], { mood: 'crisis' }),
    'n.list': scene(T(
      '病例表很快堆起來：大多是三歲以下幼兒，男女都有，分布在西部多個縣市。你在每一欄旁邊加上一個問題：這個孩子打過幾劑？\n\n護理人員拿著接種卡一個一個核對。',
      'The list grows quickly: mostly children under three, boys and girls, across many western counties. Beside every row you add one question. How many doses did this child receive?\n\nNurses go through the vaccination cards one by one.',
      '症例表はすぐに積み上がります。多くは三歳未満の幼児で、男女を問わず、西部の多くの県市に分布していました。あなたは各行の横に一つ問いを足します。この子は何回接種したか。\n\n看護師が接種カードを一枚ずつ照合していきます。'),
    go('d.doses'), { mood: 'tension', show: ['x.doses'] }),
    'd.doses': deduce('single', T('接種史資料指向哪一個結論？', 'What do the vaccination histories point to?', '接種歴のデータは何を示しているでしょうか。'), [
      ['failure', '疫苗失效：打了也沒用', 'Vaccine failure: the doses did not work', 'ワクチンの失敗。接種しても効かなかった'],
      ['missed', '接種失敗：未接種或劑次不足的孩子占了絕大多數', 'Failure to vaccinate: the unvaccinated and under-vaccinated make up the great majority', '接種の失敗。未接種または回数不足の子どもが大半を占める'],
      ['new', '出現了新的病毒型別，疫苗完全無效', 'A new serotype against which the vaccine is useless', 'ワクチンがまったく効かない新しい型が出現した'],
    ], 'missed', T(
      '約半數病例從未接種，完成三劑以上者只占極少數。問題不在疫苗，在於疫苗沒有到達這些孩子。',
      'About half the cases had never been vaccinated and only a small fraction had received three or more doses. The problem was not the vaccine but that it had not reached these children.',
      '約半数は未接種で、三回以上接種した子どもはごくわずかでした。問題はワクチンではなく、ワクチンがこの子たちに届いていなかったことです。'), 'n.coverage'),
    'n.coverage': scene(T(
      '可是報表上的接種率有八成以上。你把報表與實際的接種卡對照，發現幾件事：分母用的是戶籍人口，有些孩子根本不在戶籍地；有些鄉鎮的紀錄只到入學前；還有一群孩子，家裡搬了三次。\n\n高的是平均數。低的是某些角落。',
      'Yet the returns show coverage above eighty per cent. Comparing them with the actual cards, you find several things. The denominator is the registered population, and some children do not live where they are registered. Some townships keep records only until school entry. And some families have moved three times.\n\nThe average is high. Certain corners are low.',
      'しかし報告上の接種率は八割を超えています。報告と実際の接種カードを突き合わせると、いくつか分かってきました。分母は住民登録人口で、登録地に住んでいない子どもがいること。就学前までしか記録のない郷鎮があること。そして、三度引っ越した家庭があること。\n\n高いのは平均値です。低いのは、いくつかの片隅です。'),
    [
      pick('granular', 'n.labtype', T('把接種率拆到村里層級，找出覆蓋最低的區塊', 'Break coverage down to village level and find the lowest blocks', '接種率を村里の単位まで分解し、最も低い区画を特定する'), { add: { data: 2, reach: 1 } }),
      pick('average', 'n.labtype', T('依全縣平均分配疫苗與人力', 'Allocate vaccine and staff by county averages', '県の平均値に基づきワクチンと人員を配分する')),
    ], { mood: 'tension', show: ['x.map'] }),
    'n.labtype': scene(T(
      '實驗室從病童糞便檢體中分離出野生株第一型小兒麻痺病毒。這個結果把「不明原因麻痺」變成一個有名字的敵人，也讓你知道該用哪一種疫苗、該怎麼解釋給社會聽。\n\n診斷確立之後，下一個問題是分母：到底有多少孩子沒有保護？',
      'The laboratory isolates wild type 1 poliovirus from stool. The result turns an unexplained paralysis into a named adversary, tells you which vaccine is needed, and gives you something to say to the public.\n\nWith the diagnosis settled, the next question is the denominator: how many children are unprotected?',
      '検査室が患児の便からポリオウイルス1型の野生株を分離します。この結果により「原因不明の麻痺」は名前のある相手に変わり、どのワクチンを使うべきか、社会にどう説明するかも定まります。\n\n診断が固まれば、次は分母です。守られていない子どもは何人いるのか。'),
    go('n.reversal', T('把分母找出來', 'Find the denominator', '分母を突き止める'), { add: { data: 1 } }), { mood: 'tension' }),
    'n.reversal': scene(T(
      '你的工作假設是：病例會集中在接種率最低的村里。依這個假設排好的補種順序，第一週就遇到了麻煩。\n\n新增的病例裡，有幾位來自紀錄上接種率並不低的鄉鎮。假設被推翻了一半：問題可能不只是「誰沒有打」，還包括「打了的那一針，是不是有效」——冷運鏈、間隔、劑次與紀錄本身，都要重新看一遍。',
      'Your working hypothesis is that the cases will concentrate in the villages with the lowest coverage. The catch-up schedule built on that hypothesis runs into trouble in its first week.\n\nSeveral of the new cases come from townships whose recorded coverage is not low at all. Half the hypothesis is overturned: the question may not only be who went unvaccinated, but whether the doses that were given worked — the cold chain, the intervals, the number of doses, and the records themselves all have to be looked at again.',
      'あなたの作業仮説は、患者が接種率の最も低い村里に集まるというものでした。その仮説に沿って組んだ追加接種の順序は、最初の一週間でつまずきます。\n\n新たな患者の何人かは、記録上の接種率が決して低くない郷鎮から出ています。仮説は半ば覆りました。問うべきは「誰が打っていないか」だけでなく、「打たれたその一本は有効だったか」かもしれません。冷蔵の流れ、接種の間隔、回数、そして記録そのものを、もう一度見直す必要があります。'),
    [
      pick('cold', 'n.round', T('同時查核冷運鏈、接種間隔與紀錄品質，再重排補種順序', 'Check the cold chain, the intervals and the quality of the records together, then redo the catch-up order', '冷蔵の流れ、接種間隔、記録の質を併せて検証し、追加接種の順序を組み直す'), { add: { data: 2, reach: 1 } }),
      pick('push', 'n.round', T('維持原本的補種順序，先把數量做出來', 'Keep the original order and get the numbers up first', '当初の順序を維持し、まず数を積み上げる'), { add: { data: -1 } }),
    ], { mood: 'crisis' }),
    'n.round': scene(T(
      '六月，全國性加強接種展開：學校、衛生所、廟口、市場、工地宿舍。有些家長問：「不是小時候打過了嗎？」有些問：「現在打還來得及嗎？」\n\n也有人說：我們這裡沒有人生病，不用打。',
      'In June a nationwide intensified campaign begins: schools, health stations, temple forecourts, markets, workers\' dormitories. Some parents ask whether their child did not have it as a baby. Some ask whether it is not too late.\n\nAnd some say that nobody here is ill, so there is no need.',
      '六月、全国的な強化接種が始まります。学校、保健所、廟の前、市場、作業員の宿舎。「赤ん坊のときに受けたのでは」と尋ねる保護者もいれば、「今からでも間に合うのか」と問う人もいます。\n\nそして「ここでは誰も病気になっていないから必要ない」と言う人もいます。'),
    go('d.why'), { mood: 'tension' }),
    'd.why': deduce('multi', T('「這裡沒有人生病」為什麼不是安全的理由？（可複選）', 'Why is "nobody here is ill" not a reason to feel safe? (Select all that apply)', '「ここでは誰も病気になっていない」が安全の理由にならないのはなぜでしょうか（複数選択）。'), [
      ['silent', '多數感染不會造成麻痺，病毒可以安靜地流行', 'Most infections cause no paralysis; the virus can circulate silently', '多くの感染は麻痺を起こさず、ウイルスは静かに流行しうる'],
      ['import', '病毒會從其他地區帶入', 'The virus can be brought in from elsewhere', 'ウイルスは他地域から持ち込まれる'],
      ['pocket', '免疫空隙會隨著新生兒累積，等到足夠大就會爆發', 'Immunity gaps build up with each birth cohort until they are big enough to burn', '新生児とともに免疫の空白が積み上がり、十分大きくなれば燃え上がる'],
      ['luck', '因為運氣不會一直好', 'Because luck does not hold', '運はいつまでも続かないから'],
    ], ['silent', 'import', 'pocket'], T(
      '小兒麻痺的麻痺型病例大約只占感染的極小部分；一個麻痺病例背後，是數以百計的無症狀感染。所以「沒有病例」常常只是「還沒看到」。',
      'Paralytic cases are a very small fraction of infections: behind one paralysed child are hundreds of silent infections. "No cases" usually means "not yet seen".',
      '麻痺を伴う症例は感染のごく一部にすぎません。麻痺した子ども一人の背後には、数百の無症状感染があります。「患者がいない」は多くの場合「まだ見えていない」という意味です。'), 'n.doubt'),
    'n.doubt': scene(T(
      '加強接種進行到一半，傳出「打了疫苗反而生病」的說法。你知道口服疫苗極罕見情況下可能造成疫苗相關麻痺，但本次流行的絕大多數病例是未接種者。\n\n一位地方人士要求暫停接種，直到「查清楚」。',
      'Halfway through the campaign, word spreads that the vaccine itself causes the disease. You know that in very rare instances oral vaccine can cause vaccine-associated paralysis, and that the great majority of cases in this outbreak were unvaccinated.\n\nA local figure demands that vaccination stop until matters are cleared up.',
      '強化接種の半ばで、「接種したから病気になった」という話が広まります。経口ワクチンがごくまれに関連麻痺を起こしうることは承知していますが、今回の流行の大半は未接種者です。\n\n地元の有力者が、はっきりするまで接種を止めるよう求めます。'),
    [
      pick('explain', 'n.rehab', T('公開說明極罕見風險與當前流行的實際風險，不中斷接種', 'Explain the very rare risk and the present risk side by side, and do not stop the campaign', 'ごくまれなリスクと現在の流行のリスクを並べて説明し、接種は止めない'), { add: { reach: 1 } }),
      pick('pause', 'n.rehab', T('暫停幾天以平息疑慮', 'Pause a few days to calm things', '数日中断して懸念を鎮める'), { add: { reach: -1 } }),
    ], { mood: 'tension' }),
    'n.rehab': scene(T(
      '夏天過去，新病例停了。可是一千多個孩子裡，有許多人留下了永久的肢體障礙。\n\n復健、輔具、學校無障礙、家庭照顧、就業——這些不在你的防疫計畫裡，但它們是這場疫情的一部分。',
      'The summer passes and new cases stop. But among the thousand and more children, many are left with permanent disability.\n\nRehabilitation, braces, accessible schools, family care, employment: none of this is in your outbreak plan, and all of it is part of this epidemic.',
      '夏が過ぎ、新たな患者は止まりました。しかし千人を超える子どもの多くに、永続的な障害が残ります。\n\nリハビリテーション、装具、学校のバリアフリー、家族の介護、就労。どれもあなたの防疫計画には書かれていませんが、すべてこの流行の一部です。'),
    [
      pick('include', 'n.school', T('把復健與長期照顧納入疫情應變，並建立個案追蹤', 'Build rehabilitation and long-term care into the response, with follow-up of each child', 'リハビリと長期ケアを対応に組み込み、個々の子どもを追跡する'), { add: { reach: 2 } }),
      pick('hand', 'n.school', T('交給醫療體系，防疫單位專注於接種', 'Leave it to the health services and keep the outbreak team on vaccination', '医療側に委ね、防疫は接種に専念する')),
    ], { mood: 'elegy' }),
    'n.school': scene(T(
      '九月開學。有學校問：班上有位小兒麻痺的孩子，可不可以來上學？\n\n答案在醫學上很清楚：麻痺階段過後，孩子不再是傳染源，而且他需要同學。難的是怎麼讓一整間學校都明白這件事。',
      'School returns in September. One school asks whether a child with poliomyelitis may attend.\n\nMedically the answer is plain: after the paralytic stage the child is no longer a source of infection, and he needs his classmates. The difficulty is making a whole school understand that.',
      '九月、学校が始まります。ある学校から、ポリオの子どもが登校してよいかと問い合わせがありました。\n\n医学的な答えは明快です。麻痺の時期を過ぎれば感染源ではなくなり、その子には同級生が必要です。難しいのは、学校全体にそれを理解してもらうことです。'),
    [
      pick('teach', 'n.system', T('到學校說明，並協助無障礙與同儕支持', 'Go and explain at the school, and help with access and support from classmates', '学校へ出向いて説明し、バリアフリーと同級生の支えを整える'), { add: { reach: 1 } }),
      pick('letter', 'n.system', T('發一紙公文即可', 'A circular will do', '通知文書を一通出せば足りる')),
    ], { mood: 'elegy' }),
    'n.system': scene(T(
      '秋天，檢討開始。有三件事可以做：把例行接種的紀錄系統改掉；建立急性弛緩性麻痺的長期監測；或是把疫苗政策整個重新檢討一遍。\n\n預算只夠認真做兩件。',
      'In autumn the review begins. Three things could be done: rebuild the records system for routine immunisation; set up long-term surveillance for acute flaccid paralysis; or reconsider the vaccination policy as a whole.\n\nThe budget will do two of them properly.',
      '秋、検証が始まります。できることは三つ。定期接種の記録システムを作り直す。急性弛緩性麻痺の長期監視を立ち上げる。あるいはワクチン政策全体を見直す。\n\n予算でまともにできるのは二つです。'),
    [
      pick('reg', 'n.decade', T('接種紀錄系統 ＋ 急性弛緩性麻痺監測', 'Immunisation records plus acute flaccid paralysis surveillance', '接種記録システム＋急性弛緩性麻痺の監視'), { add: { data: 2, reach: 1 } }),
      pick('policy', 'n.decade', T('疫苗政策檢討 ＋ 急性弛緩性麻痺監測', 'Policy review plus acute flaccid paralysis surveillance', 'ワクチン政策の見直し＋急性弛緩性麻痺の監視'), { add: { data: 1 } }),
    ]),
    'n.decade': scene(T(
      '往後十幾年，每一個急性弛緩性麻痺的孩子都要採檢、分型、追蹤六十天。沒有病例的日子，監測系統看起來像在浪費錢。\n\n2000 年，世界衛生組織西太平洋區宣布根除小兒麻痺，台灣在其中。',
      'For the next decade and more, every child with acute flaccid paralysis is tested, typed and followed for sixty days. On the days with no cases, the system looks like money being wasted.\n\nIn 2000 the Western Pacific Region of WHO is declared free of poliomyelitis. Taiwan is part of that.',
      'その後十数年にわたり、急性弛緩性麻痺の子どもはすべて検体を採り、型別し、六十日間追跡されます。患者のいない日には、この仕組みは金の無駄に見えます。\n\n2000年、WHO西太平洋地域はポリオの根絶を宣言します。台湾もその一部でした。'),
    [
      pick('a', 'e.reach', T('翻到檔案的第一頁', 'Turn to the first page of the file', '記録の最初のページを開く'), { requires: [gte('data', 4), gte('reach', 2)] }),
      pick('b', 'e.numbers', T('翻到檔案的第一頁', 'Turn to the first page of the file', '記録の最初のページを開く'), { requires: [gte('data', 4), lt('reach', 2)] }),
      pick('b2', 'e.numbers', T('翻到檔案的第一頁', 'Turn to the first page of the file', '記録の最初のページを開く'), { requires: [lt('data', 4), gte('reach', 2)] }),
      pick('c', 'e.again', T('翻到檔案的第一頁', 'Turn to the first page of the file', '記録の最初のページを開く'), { requires: [lt('data', 4), lt('reach', 2)] }),
    ], { mood: 'hope', show: ['x.curve'] }),
    'e.reach': ending('e.reach', 'bittersweet', T('最後一哩', 'The Last Mile', '最後の一マイル'), T(
      '接種紀錄從鄉鎮一路連到個人，漏打的孩子會跳出來；監測系統每年都在空轉，而空轉正是它的工作。\n\n多年後，一位當年的病童坐著輪椅來演講。他說：我不希望有人因為我的故事而害怕疫苗；我希望有人因為我的故事，去把巷子最裡面那戶人家的孩子找出來。',
      'The records now run from the township down to the individual, and a child who missed a dose shows up. The surveillance system turns over year after year with nothing to find, which is its job.\n\nYears later one of those children comes to speak, in a wheelchair. I do not want anyone to fear vaccines because of my story, he says. I want somebody to go and find the child in the last house down the lane.',
      '接種記録は郷鎮から個人まで一本につながり、打ち漏らした子どもが浮かび上がるようになりました。監視システムは何も見つからないまま毎年回り続けます。それこそがこの仕組みの仕事です。\n\n何年ものち、当時の患児の一人が車いすで講演に来ました。私の話のせいでワクチンを怖がってほしくはありません、と彼は言います。私の話をきっかけに、路地のいちばん奥の家の子を探しに行ってほしいのです。'), [fx('immunisationCoverage', 5), fx('surveillance', 4)]),
    'e.numbers': ending('e.numbers', 'bittersweet', T('平均數', 'The Average', '平均値'), T(
      '全國接種率報表一年比一年漂亮，而你心裡清楚，報表上的平均數裡藏著幾個不會說話的角落：移動的家庭、新遷入的社區、沒有戶籍的孩子。\n\n後來十幾年沒有再爆發，部分是因為制度，部分是因為運氣。你從來不確定是哪一部分比較多。',
      'The national coverage returns look better every year, and you know that inside the average there are corners that make no noise: families on the move, new settlements, children with no registration.\n\nThere is no outbreak for more than a decade, partly through the system and partly through luck. You were never sure which share was larger.',
      '全国の接種率は年々立派になります。しかしあなたは、その平均値の中に声を上げない片隅があることを知っています。移動する家族、新しくできた集落、戸籍のない子ども。\n\nその後十数年、流行は起きませんでした。制度のおかげでもあり、運のおかげでもあります。どちらの割合が大きかったのか、確信は持てないままでした。'), [fx('immunisationCoverage', 2), fx('surveillance', 2)]),
    'e.again': ending('e.again', 'grim', T('下一個夏天的某個角落', 'Some Corner, Some Summer', 'いつかの夏の、どこかの片隅'), T(
      '檢討報告歸檔，加強接種結束，衛生所回到日常。接種率的數字繼續好看。\n\n免疫空隙不會發出聲音。它只是慢慢長大，等著某一年的某一個夏天。',
      'The review is filed, the campaign ends, the health stations return to their routine. The coverage figures go on looking fine.\n\nAn immunity gap makes no sound. It simply grows, and waits for a summer.',
      '検証報告は書庫に収められ、強化接種は終わり、保健所は日常に戻ります。接種率の数字は相変わらず立派です。\n\n免疫の空白は音を立てません。ただ静かに育ち、いつかの夏を待っています。'), [fx('immunisationCoverage', -3), fx('surveillance', -2)]),
  },
  exhibits: {
    'x.doses': table(T('病例的接種史', 'Vaccination history of cases', '症例の接種歴'),
      [T('接種劑次', 'Doses received', '接種回数'), T('占有紀錄病例的比例', 'Share of cases with a known history', '接種歴が判明した症例に占める割合')], [
        [T('未接種', 'None', '未接種'), T('約一半', 'About half', '約半数')],
        [T('1–2 劑', '1–2 doses', '1〜2回'), T('其餘大部分', 'Most of the remainder', '残りの大半')],
        [T('3 劑以上', '3 or more doses', '3回以上'), T('約一成', 'About one in ten', '約一割')]],
      T('依美國 CDC MMWR 對本次流行的整理：901 名有接種史紀錄者中，約半數未接種，9.7% 曾接種三劑以上。', 'After the US CDC MMWR account: of 901 cases with a known history, about half were unvaccinated and 9.7% had three or more doses.', '米国CDCのMMWRの記載による。接種歴が判明した901例のうち約半数が未接種、9.7%が3回以上。')),
    'x.map': map(T('疫情分布與接種覆蓋（示意）', 'Cases and coverage (schematic)', '患者分布と接種カバー率（模式）'), [23.4, 120.4], 150, [
      [22.99, 120.21, 'case', T('西南部縣市', 'Southwestern counties', '南西部の県市'), 320],
      [23.48, 120.45, 'case', T('中南部縣市', 'South-central counties', '中南部の県市'), 260],
      [24.15, 120.67, 'case', T('中部縣市', 'Central counties', '中部の県市'), 180],
      [23.1, 120.35, 'source', T('接種覆蓋最低的村里', 'Villages with the lowest coverage', '接種率が最も低い村里')],
      [25.03, 121.56, 'control', T('都會區（覆蓋較高）', 'Metropolitan area (higher coverage)', '都市部（カバー率は高い）')]]),
    'x.curve': epi(T('每週通報麻痺病例（示意）', 'Weekly paralytic cases notified (illustrative)', '週別の麻痺症例の届出（模式）'), 'week', '1982-05-16', [
      6, 18, 45, 88, 132, 156, 140, 112, 80, 58, 40, 26, 16, 10, 6, 3, 2, 1], [
      [3, T('全國加強接種開始', 'Intensified campaign begins', '全国強化接種の開始')], [5, T('高峰', 'Peak', 'ピーク')]]),
  },
  debrief: {
    history: T(
      '1982 年 5 月下旬至 10 月下旬，台灣發生史上規模最大的小兒麻痺流行，通報麻痺型病例 1,031 例，其中 95 人死亡，發生率約每十萬人 5.8。美國 CDC 的整理指出：在 901 名有接種史的病例中，約半數完全未接種，僅 9.7% 接種三劑以上，顯示問題在於「未接種」而非「疫苗失效」；流行前當地 12–35 個月幼兒接種兩劑以上的比例調查為 83–98%。此後台灣強化例行接種與紀錄系統，並長期執行急性弛緩性麻痺監測；WHO 西太平洋區於 2000 年宣布根除小兒麻痺。',
      'From late May to late October 1982 Taiwan had the largest poliomyelitis outbreak in its history: 1,031 paralytic cases notified, 95 of them fatal, and an attack rate of about 5.8 per 100,000. The US CDC account records that of 901 cases with a known history about half had received no vaccine and only 9.7% three or more doses, so the problem was failure to vaccinate rather than vaccine failure; pre-outbreak surveys had found 83–98% of children aged 12–35 months with two or more doses. Taiwan afterwards strengthened routine immunisation and its records, and ran long-term surveillance for acute flaccid paralysis. The WHO Western Pacific Region was certified polio-free in 2000.',
      '1982年5月下旬から10月下旬にかけ、台湾史上最大のポリオ流行が起きました。届出された麻痺症例は1,031例、うち95人が死亡し、罹患率は10万人あたり約5.8です。米国CDCの記載によれば、接種歴の判明した901例のうち約半数が未接種、3回以上の接種は9.7%にとどまり、問題は「ワクチンの失敗」ではなく「接種されなかったこと」でした。流行前の調査では、12〜35か月児の83〜98%が2回以上接種していたとされます。台湾はその後、定期接種と記録システムを強化し、急性弛緩性麻痺の長期監視を実施しました。WHO西太平洋地域は2000年にポリオ根絶を宣言しています。'),
    lessons: [
      T('高的平均接種率可以掩蓋深的免疫空隙；覆蓋率要看最小的行政單位。', 'A high average coverage can hide a deep immunity gap. Look at coverage in the smallest unit you can.', '高い平均接種率は、深い免疫の空白を覆い隠します。カバー率は可能な限り小さな単位で見るべきです。'),
      T('「疫苗失效」與「沒有接種」是兩個完全不同的問題，對策也完全不同。', 'Vaccine failure and failure to vaccinate are different problems with different remedies.', '「ワクチンの失敗」と「接種の失敗」はまったく別の問題で、対策も異なります。'),
      T('疫情的代價包括長期失能；復健與社會支持應視為應變的一部分。', 'The cost of an epidemic includes lasting disability. Rehabilitation and social support belong in the response.', '流行の代償には長期の障害も含まれます。リハビリと社会的支援も対応の一部です。'),
    ],
    sources: ['CDC (US). Poliomyelitis outbreak — Taiwan. MMWR, 1982', 'CDC (US). Update: Poliomyelitis outbreak — Taiwan. MMWR, 1983', 'Kim-Farley RJ et al. Outbreak of paralytic poliomyelitis, Taiwan. Lancet, 1984', '衛生福利部疾病管制署：小兒麻痺症防治與根除紀錄', 'WHO. Certification of poliomyelitis eradication, Western Pacific Region, 2000'],
    dramatized: T(
      '玩家角色、對話與預算取捨情節為創作。地圖與每週曲線為示意重建，非原始統計。死亡人數採美國疾病管制中心當年報告（截至 10 月 26 日，1,031 例中 95 人死亡），其後的研究有不同的總數。接種率拆解到村里層級的做法，是依據公共衛生實務的合理化呈現，並非 1982 年既有制度的描述。',
      'The player, the dialogue and the budget dilemma are invented. The map and weekly curve are illustrative reconstructions, not source data. The number of deaths follows the US CDC report of the time (95 of 1,031 cases reported up to 26 October); later studies give different totals. Breaking coverage down to village level is presented as sound practice rather than as a description of what existed in 1982.',
      'プレイヤー、会話、予算の選択の場面は創作です。地図と週別曲線は模式的な再構成で原データではありません。死亡数は当時の米国CDCの報告（10月26日までの1,031例中95例）によります。後の研究では総数が異なります。接種率を村里単位まで分解する手法は、公衆衛生の実務として妥当な形で示したものであり、1982年当時の制度の描写ではありません。'),
  },
};
