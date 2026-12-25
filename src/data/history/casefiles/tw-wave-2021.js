// Taiwan, May 2021: the first large community wave. Halfway through, the curve you have been reading turns out to be
// the wrong shape. Institutions are generic where blame is involved; the people are described by what they do.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, doc, table, epi, timeline } from '../dsl.js';

export default {
  id: 'cf.tw-wave-2021', kind: 'frontline', structure: 'reversal',
  era: { year: 2021, place: T('台北與新北', 'Taipei and New Taipei', '台北と新北'), lat: 25.037, lon: 121.5 },
  title: T('看起來在下降的那條線', 'The Line That Looked Like It Was Falling', '下がって見えた線'),
  subtitle: T('2021 年 5 月社區流行與校正回歸', 'The community wave of May 2021 and the backdated correction', '2021年5月の市中流行と「校正回帰」'),
  teaser: T(
    '一年多以來，本土病例幾乎是零。這個星期，熱區篩檢站的陽性率是百分之三到百分之十。而你手上的每日數字，正在說一個不完整的故事。',
    'For more than a year local cases were almost nil. This week the positivity at the testing stations in the hot areas runs between three and ten per cent. And the daily number in your hand is telling an incomplete story.',
    '一年あまり、国内発生はほぼゼロでした。今週、流行地域の検査所の陽性率は三％から十％です。そして手元の日々の数字は、不完全な物語を語っています。'),
  pov: T('區管制中心疫調人員，支援雙北熱區', 'An investigator from the regional centre for disease control, supporting the hot areas of Taipei and New Taipei', '区管制センターの疫学調査担当。台北・新北の流行地域を支援する'),
  difficulty: 5, minutes: 16, tags: ['covid-19', 'community-transmission', 'taiwan', 'frontline', 'data', 'stigma'],
  vars: { data: 0, reach: 0 },
  start: 'n.quiet',
  nodes: {
    'n.quiet': scene(T(
      '五月初。一年多來，台灣的本土病例累計只有約一百例，其餘確診者幾乎都是境外移入；人們在餐廳裡吃飯，在廟口看戲，口罩戴著，但日子是日子。\n\n然後，幾起看似無關的群聚在同一週被串起來：一個社團的聚會、幾家茶藝館的工作人員與客人。基因定序顯示為 Alpha 變異株。',
      'Early May. For more than a year Taiwan has had only about a hundred local cases in total, nearly all its other confirmed cases being imported; people eat in restaurants and watch opera in the temple square, masked, but life is life.\n\nThen, in one week, several apparently unrelated clusters are linked: a civic club gathering, and the staff and visitors of a handful of tea houses. Sequencing shows the Alpha variant.',
      '五月初め。一年あまり、台湾の国内発生は累計で約百例にすぎず、ほかの確定例のほとんどは輸入例でした。人々は店で食事をし、廟の前で芝居を見ます。マスクはしていても、日常は日常です。\n\nそしてある一週間、無関係に見えた複数の集団感染が結びつきます。ある団体の集まり、そして数軒の茶芸館の従業員と客。配列解析はアルファ変異株を示しました。'),
    [
      pick('deep', 'n.interview', T('立刻組隊進熱區：把群聚之間的關聯查清楚，並評估已經傳了幾代', 'Send teams into the hot area at once: establish how the clusters connect and how many generations have passed', '直ちに班を流行地域へ入れる。集団間の関連を明らかにし、何代伝わったかを評価する'), { add: { data: 2 } }),
      pick('count', 'n.interview', T('先穩住通報與統計，等資料完整再判斷', 'Steady the notification and statistics first, and judge when the data are complete', 'まず届出と統計を安定させ、資料が揃ってから判断する'), { add: { data: -1 } }),
    ], { mood: 'tension', show: ['x.timeline'] }),
    'n.interview': scene(T(
      '疫調的第一個障礙不是病毒，是沉默。茶藝館的客人與工作人員不願意說出去過哪裡、和誰在一起；有人給了假的電話，有人直接掛斷。\n\n不是因為他們不在乎，而是因為說出來的代價：家庭、工作、鄰居的眼光，以及第二天的新聞標題。',
      'The first obstacle is not the virus but silence. Patrons and staff at the tea houses will not say where they were or who they were with; some give a false number, some hang up.\n\nNot because they do not care, but because of what saying it costs: a family, a job, the neighbours, and tomorrow\'s headline.',
      '最初の障害はウイルスではなく沈黙です。茶芸館の客と従業員は、どこにいたか、誰といたかを語ろうとしません。偽の番号を告げる人もいれば、電話を切る人もいます。\n\n関心がないからではありません。語ることの代償があるからです。家庭、仕事、近所の目、そして翌日の見出し。'),
    [
      pick('safe', 'd.silence', T('先承諾不公開個人可辨識資訊，說明資料的用途與保存期限，再問', 'Promise first that nothing identifying will be published, explain what the information is for and how long it is kept, then ask', 'まず個人を特定しうる情報は公表しないと約束し、情報の用途と保存期間を説明してから尋ねる'), { add: { reach: 2, data: 1 } }),
      pick('press', 'd.silence', T('以法定調查權要求配合，不配合者依法處理', 'Require co-operation under the statutory powers and deal with refusal accordingly', '法定の調査権限で協力を求め、応じない場合は法に従って処理する'), { add: { reach: -2 } }),
    ], { mood: 'crisis' }),
    'd.silence': deduce('single', T('在帶有汙名的場所做疫調，最有效的做法是什麼？', 'In a setting that carries stigma, what works best in an investigation?', '烙印を伴う場での調査で、最も有効なのは何でしょうか。'), [
      ['confid', '先把保密與用途講清楚：資料不作他用、不公開個人身分，並在陳述上避免可識別的細節', 'Make confidentiality and purpose explicit: the information is not used for anything else, no identity is published, and identifying detail is kept out of statements', 'まず守秘と用途を明確にする。他の目的に使わず、身元は公表せず、発表からは識別しうる細部を除く'],
      ['name', '公布場所名稱與時間，讓社會壓力促使接觸者出面', 'Publish the names of the venues and the times so that social pressure brings contacts forward', '場所の名称と時間を公表し、社会的圧力で接触者を名乗り出させる'],
      ['fine', '加重罰則，直到民眾願意說實話', 'Raise the penalties until people tell the truth', '罰則を強化し、人々が真実を語るまで続ける'],
      ['skip', '跳過疫調，直接全面篩檢', 'Skip the investigation and test everyone', '調査を飛ばして全面検査を行う'],
    ], 'confid', T(
      '汙名會讓傳播鏈潛入地下。真正的風險不是有人不說，而是有人從此不敢就醫、不敢採檢。\n\n公布地點與時間在部分情境下是必要的——例如無法逐一聯繫到接觸者時——但公布的是「時間與地點」，不是「哪一種人」。兩者的差別決定下一波有沒有人願意出面。\n\n當時的報告也記下，茶藝館相關的客人與工作人員常不願意提供接觸與旅遊史，這正是疫調最吃力的部分。',
      'Stigma drives a chain underground. The real risk is not that somebody will not talk; it is that somebody will stop seeking care or testing altogether.\n\nPublishing places and times is sometimes necessary, when contacts cannot be reached individually, but what is published is a time and a place, not a kind of person. The difference decides whether anybody comes forward in the next wave.\n\nThe reports of the time record that patrons and staff connected with the tea houses were often unwilling to give their contact and travel histories; that was the hardest part of the work.',
      '烙印は伝播鎖を地下へ潜らせます。本当の危険は、誰かが語らないことではなく、誰かが受診も検査もしなくなることです。\n\n場所と時間の公表は、接触者に個別に連絡できない場合など、必要なこともあります。しかし公表するのは「時間と場所」であって「どのような人か」ではありません。この違いが、次の波で名乗り出る人がいるかどうかを決めます。\n\n当時の報告も、茶芸館に関係する客と従業員が接触歴・渡航歴の提供をためらうことが多かったと記しています。そこが調査の最も難しい部分でした。'), 'n.queue'),
    'n.queue': scene(T(
      '五月中旬，熱區的篩檢站前排起長隊。有人站了四個小時，有人中途離開，有人在隊伍裡咳嗽。\n\n篩檢站本身也可能變成傳播場所。同時，檢驗端已經塞車：採檢量遠超過實驗室一天能跑完的量。',
      'Mid-May, and the queues at the testing stations in the hot areas are long. People stand four hours, some leave, some cough in the line.\n\nA testing station can itself become a place of transmission. And the laboratories are already jammed: far more specimens arrive each day than can be run.',
      '五月中旬、流行地域の検査所の前に長い列ができます。四時間立つ人、途中で帰る人、列の中で咳をする人。\n\n検査所そのものが伝播の場になりえます。同時に検査側はすでに詰まっています。採取量が、検査室が一日に処理できる量を大きく超えているのです。'),
    [
      pick('design', 'n.fall', T('重新設計：分流動線、預約與社區定點、把量能留給高風險者', 'Redesign it: separate the flows, appointments and neighbourhood sites, and keep capacity for those at highest risk', '設計を改める。動線を分け、予約と地域の定点を設け、能力を高リスクの人のために残す'), { add: { reach: 2, data: 1 } }),
      pick('more', 'n.fall', T('增加篩檢站數量，先把排隊人數消化掉', 'Open more stations and work the queues down first', '検査所を増やし、まず行列を解消する'), {}),
    ], { mood: 'crisis' }),
    'n.fall': scene(T(
      '五月下旬的某一天，每日公布的本土病例數比前一天少。隔天又少一些。\n\n會議室裡有人鬆了一口氣，說疫情可能到頂了。你看著那條線，心裡不太舒服：這幾天送驗的檢體量，比驗出來的結果多很多。',
      'One day in late May the daily local case count is lower than the day before, and lower again the next day.\n\nSomebody in the meeting room breathes out and says the wave may have peaked. You look at the line and feel uneasy: far more specimens went to the laboratories in those days than results have come back.',
      '五月下旬のある日、日々公表される国内発生の数が前日より少なくなります。翌日はさらに少し減ります。\n\n会議室の誰かが息をつき、流行は頂点を越えたのかもしれないと言います。あなたはその線を見て落ち着きません。ここ数日に検査へ回された検体の量は、返ってきた結果よりずっと多いのです。'),
    go('d.backlog', T('看一下送驗與結果的差', 'Look at the gap between specimens sent and results returned', '検査依頼と結果の差を見る')), { mood: 'tension', show: ['x.curve'] }),
    'd.backlog': deduce('single', T('送驗量遠大於每日公布的確診數，而曲線正在下降。最可能的解釋是什麼？', 'Far more specimens are being sent than cases are being announced, and the curve is falling. What is the most likely explanation?', '検査依頼の量が公表される確定数を大きく上回り、しかも曲線は下がっています。最も妥当な説明は何でしょうか。'), [
      ['lag', '檢驗與通報塞車：曲線反映的是「報告日」，不是「發病日」或「採檢日」，積壓的結果還沒有回到曲線上', 'A backlog in testing and reporting: the curve shows the date of report, not of onset or of sampling, and the queued results have not yet reached it', '検査と届出の滞留。曲線が示すのは「報告日」であって発病日でも採取日でもなく、滞留した結果はまだ線に戻っていない'],
      ['peak', '疫情確實到頂了', 'The epidemic has genuinely peaked', '流行は実際に頂点を越えた'],
      ['measures', '措施已經生效，兩天內壓下了傳播', 'The measures have worked and cut transmission within two days', '措置が効き、二日で伝播を抑え込んだ'],
      ['fewer', '民眾不再採檢，所以病例自然變少', 'People have stopped seeking tests, so cases are naturally fewer', '人々が検査を受けなくなったので、患者が自然に減った'],
    ], 'lag', T(
      '任何一條流行曲線都要先問：橫軸是什麼日期？報告日受檢驗量能與行政流程影響，發病日才接近真實的傳播。\n\n當結果回來時，必須把它們放回真正的那一天——這就是「校正回歸」。做這件事會讓今天的數字看起來變大，也會引來「數字是不是被動過」的質疑；不做，決策者會以為疫情在下降。\n\n2021 年 5 月 22 日起，台灣的疫情報告開始公布校正回歸後的數字。',
      'Of any epidemic curve, ask first what the horizontal axis is. A date of report is shaped by laboratory capacity and administration; a date of onset is closer to the transmission itself.\n\nWhen the results come back they must be put on the day they belong to; that is backdated correction. Doing it makes today\'s number look larger and invites the suspicion that the figures have been handled. Not doing it leaves decision makers believing the epidemic is receding.\n\nFrom 22 May 2021 Taiwan\'s reports began to publish backdated corrections.',
      'どの流行曲線についても、まず横軸が何の日付かを問うことです。報告日は検査能力と事務手続きに左右され、発病日のほうが実際の伝播に近いものです。\n\n結果が返ったら、それを本来の日に戻さねばなりません。これが「校正回帰」です。これを行えば今日の数字は大きく見え、数字を操作したのではという疑いを招きます。行わなければ、意思決定者は流行が収まりつつあると信じてしまいます。\n\n2021年5月22日以降、台湾の疫情報告は校正回帰後の数字を公表するようになりました。'), 'n.explain'),
    'n.explain': scene(T(
      '把積壓的結果放回原本的日期，今天公布的數字會多出幾百例，而且昨天、前天的數字都要往上修。\n\n記者會上一定會被問：「所以之前的數字是假的嗎？」',
      'Putting the queued results back on their own dates adds hundreds to today\'s figure, and yesterday\'s and the day before\'s have to be revised upwards too.\n\nAt the press conference somebody will certainly ask whether the earlier numbers were false.',
      '滞留していた結果を本来の日付へ戻せば、今日の数字は数百例増え、昨日も一昨日も上方修正することになります。\n\n記者会見では必ず問われます。ではこれまでの数字は偽りだったのか、と。'),
    [
      pick('method', 'n.dates', T('同時公布方法與原始資料：報告日與發病日兩條曲線並列，說明為什麼要修正', 'Publish the method and the underlying data: both curves, by report date and by onset date, and why the correction is needed', '方法と元資料を同時に示す。報告日と発病日の二本の曲線を並べ、なぜ修正が要るのかを説明する'), { add: { data: 2, reach: 1 } }),
      pick('quiet', 'n.dates', T('低調修正，不特別說明', 'Make the correction quietly without drawing attention', '目立たせずに修正し、特段の説明はしない'), { add: { data: -2 } }),
    ], { mood: 'crisis' }),
    'n.dates': scene(T(
      '修正之後，有人問了一個更根本的問題：我們每天看的到底是哪一條線？\n\n白板上畫了三條：發病日、採檢日、報告日。三條線的形狀不一樣，而所有的政策都掛在其中一條上。',
      'After the correction somebody asks a more basic question: which line is it that we look at every day?\n\nThree are drawn on the whiteboard: by onset, by sampling, by report. The three have different shapes, and every policy hangs on one of them.',
      '修正のあと、より根本的な問いが出ます。我々が毎日見ているのは、どの線なのか。\n\nホワイトボードに三本が描かれます。発病日、採取日、報告日。三本の形は異なり、あらゆる政策はそのいずれかに掛かっています。'),
    [
      pick('three', 'n.ltc', T('三條都畫，並在每日報告中固定呈現兩條', 'Draw all three, and show two of them in the daily report as a fixed practice', '三本とも描き、日々の報告では二本を定型として示す'), { add: { data: 2 } }),
      pick('one', 'n.ltc', T('維持單一條報告日曲線，避免混淆', 'Keep the single report-date curve, to avoid confusion', '混乱を避けるため報告日の一本を維持する'), {}),
    ], { mood: 'tension', show: ['x.lag'] }),
    'n.ltc': scene(T(
      '真正的重量在另一個地方。病例迅速從茶藝館的工作年齡人口，走向他們的家人、鄰居，以及住在長照機構裡的長輩。\n\n這一波的死亡率偏高，很大一部分來自最後這一段。',
      'The weight is elsewhere. Cases move quickly from the working-age people of the tea houses to their families, their neighbours, and the old people in long-term care homes.\n\nThe high fatality of this wave comes largely from that last step.',
      '本当の重さは別のところにあります。患者は茶芸館の働く世代から、その家族、近隣、そして長期ケア施設の高齢者へと急速に移っていきます。\n\nこの波の致死率の高さは、その最後の段に多くを負っています。'),
    [
      pick('ltc', 'n.home', T('把人力、快篩與疫苗優先給長照機構與住宿式機構', 'Give staff, rapid tests and vaccine first to long-term and residential care', '人手、迅速検査、ワクチンを長期ケアと入所型施設に優先する'), { add: { reach: 2 } }),
      pick('ban', 'n.home', T('全面禁止探視，其餘照舊', 'Ban visiting outright and otherwise carry on', '面会を全面的に禁じ、他は従来どおりとする'), { add: { reach: -1 } }),
    ], { mood: 'crisis' }),
    'n.home': scene(T(
      '醫院滿了。確診者在家裡等病床，有人等到血氧掉到看不見的程度才被發現；救護車在路上，電話那頭的人數著呼吸。\n\n指揮中心問：在家等待的人，要怎麼辦？',
      'The hospitals are full. Confirmed patients wait at home for a bed, and some are found only when their oxygen saturation has fallen out of sight; ambulances are on the road while somebody counts breaths down the telephone.\n\nThe command centre asks what is to be done for those waiting at home.',
      '病院は満床です。確定した人が自宅で病床を待ち、血中酸素が見えないところまで落ちてようやく気づかれる人もいます。救急車は路上にあり、電話の向こうで誰かが呼吸を数えています。\n\n指揮センターが問います。自宅で待つ人たちをどうするのか。'),
    [
      pick('oxy', 'd.learn', T('建立居家血氧監測、遠距評估與加強版防疫旅館，並排序轉送', 'Set up home oximetry, remote assessment and enhanced quarantine hotels, and triage the transfers', '自宅での血中酸素の監視、遠隔評価、強化版の防疫ホテルを整え、搬送に優先順位をつける'), { add: { reach: 2, data: 1 } }),
      pick('bed', 'd.learn', T('等病床，依通報順序轉送', 'Wait for beds and transfer in the order of notification', '病床を待ち、届出の順に搬送する'), {}),
    ], { mood: 'crisis' }),
    'd.learn': deduce('multi', T('這一波之後，哪些事情應該被制度化？（可複選）', 'After this wave, what should be made permanent? (Select all that apply)', 'この波のあと、制度として残すべきことはどれでしょうか（複数選択）。'), [
      ['date', '以發病日與採檢日為主的分析，公布時同時說明報告日的限制', 'Analysis based on onset and sampling dates, published with an explanation of the limits of report dates', '発病日・採取日を軸とした分析と、公表時における報告日の限界の説明'],
      ['cap', '可快速擴充的檢驗與通報量能，避免積壓改變決策', 'Testing and reporting capacity that can expand quickly, so that a backlog does not change decisions', '迅速に拡張できる検査・届出の能力。滞留が判断を変えないために'],
      ['ltc', '長照與住宿式機構的常備防護：人力、篩檢、疫苗與安全探視', 'Standing protection for long-term and residential care: staff, testing, vaccine and safe visiting', '長期ケアと入所型施設の常備の防護。人手、検査、ワクチン、安全な面会'],
      ['name', '公布確診者姓名與職業，以加速接觸者追蹤', 'Publishing the names and occupations of cases to speed up tracing', '追跡を速めるため、確定者の氏名と職業を公表すること'],
    ], ['date', 'cap', 'ltc'], T(
      '日期的定義、量能的彈性與機構的防護，是這一波留下的三件事。\n\n公布個人身分不會加速追蹤，只會讓下一個人不願意接電話。疫調的效率，長期來說建立在願意說話的人身上。',
      'The definition of a date, the elasticity of capacity, and the protection of institutions: those are what this wave leaves behind.\n\nPublishing identities does not speed up tracing; it makes the next person decline the call. In the long run the efficiency of an investigation rests on people who are willing to talk.',
      '日付の定義、能力の弾力性、施設の防護。この波が残したのはその三つです。\n\n個人の身元の公表は追跡を速めません。次の人が電話に出なくなるだけです。調査の効率は、長い目で見れば、話してくれる人の上に成り立っています。'), 'n.after'),
    'n.after': scene(T(
      '七月下旬，警戒降級。這一波累計一萬三千多例、八百餘人死亡，致死率高得刺眼。\n\n你把那幾週的筆記整理成一份東西，交出去之前最後看一眼。',
      'In late July the alert level comes down. The wave totals over thirteen thousand cases and more than eight hundred deaths, with a fatality that is painful to look at.\n\nYou turn those weeks of notes into something, and look at it once before sending it.',
      '七月下旬、警戒が引き下げられます。この波は累計一万三千例余り、八百人余りの死亡となり、致死率は目を射るほど高いものでした。\n\nあなたはその数週間の記録を一つの文書にまとめ、送る前にもう一度だけ目を通します。'),
    [
      pick('a', 'e.honest', T('交出去', 'Send it', '提出する'), { requires: [gte('data', 6), gte('reach', 5)] }),
      pick('b', 'e.numbers', T('交出去', 'Send it', '提出する'), { requires: [gte('data', 6), lt('reach', 5)] }),
      pick('c', 'e.numbers', T('交出去', 'Send it', '提出する'), { requires: [lt('data', 6), gte('reach', 5)] }),
      pick('d', 'e.silence', T('交出去', 'Send it', '提出する'), { requires: [lt('data', 6), lt('reach', 5)] }),
    ], { mood: 'elegy', show: ['x.outcome'] }),
    'e.honest': ending('e.honest', 'bittersweet', T('兩條曲線並排', 'Two Curves Side by Side', '並べられた二本の曲線'), T(
      '最後交出去的東西裡，有兩條並排的曲線：一條按報告日，一條按發病日。下面寫著一句話：決策請看第二條，溝通請解釋第一條。\n\n茶藝館的那一段，寫的是場所與時間，沒有寫任何一種人。後來有人說，那是這份文件最重要的部分——因為第二年，當另一波來的時候，接電話的人還願意說話。\n\n八百多個死亡沒有因此變少。那是已經發生的事。',
      'What finally goes out contains two curves side by side: one by date of report, one by date of onset. Beneath them a sentence: decide from the second, explain the first.\n\nThe passage about the tea houses gives places and times and no kind of person. Somebody said later that this was the most important part of the document, because when the next wave came, people still answered the telephone.\n\nThe eight hundred deaths are not fewer for it. They had already happened.',
      '最終的に提出された文書には、二本の曲線が並んでいます。一方は報告日、他方は発病日。その下に一文。判断は二本目で、説明は一本目で。\n\n茶芸館に関する記述は、場所と時間だけを示し、どのような人かは書いていません。のちに誰かが、それがこの文書で最も重要な部分だったと言いました。翌年、次の波が来たとき、人々はまだ電話に出てくれたからです。\n\n八百人余りの死が減るわけではありません。それはすでに起きたことです。'),
    [fx('dataIntegrity', 3), fx('publicTrust', 3)]),
    'e.numbers': ending('e.numbers', 'pyrrhic', T('做對了一半', 'Half of It Done Right', '半分だけ正しく'), T(
      '該修正的數字修正了，或者該保護的人被保護了，但不是兩者都有。\n\n報告在技術上無懈可擊。第二年，當疫調人員再打電話到同一個街區時，接起來的人比上一次少。',
      'The numbers that needed correcting were corrected, or the people who needed protecting were protected, but not both.\n\nThe report is technically beyond reproach. The following year, when investigators telephoned the same neighbourhood again, fewer people picked up.',
      '直すべき数字は直されたか、守るべき人は守られたか、そのどちらかだけでした。\n\n報告は技術的には非の打ちどころがありません。翌年、調査員が同じ街区へ電話をかけたとき、出てくれた人は前回より少なくなっていました。'),
    [fx('dataIntegrity', 1)]),
    'e.silence': ending('e.silence', 'grim', T('沒有人接電話', 'Nobody Picks Up', '誰も電話に出ない'), T(
      '曲線按報告日公布，沒有修正；茶藝館的客人在新聞裡被描述成一種人。\n\n兩個星期後，熱區的疫調接通率掉到一半以下。病例沒有因此減少，只是不再從電話裡出現——它們從急診出現，而且來得比較晚。',
      'The curve was published by date of report and never corrected; the patrons of the tea houses were described in the news as a kind of person.\n\nA fortnight later, fewer than half the calls in the hot area are answered. The cases did not decrease; they simply stopped coming through the telephone. They came through the emergency department instead, and later.',
      '曲線は報告日のまま公表され、修正されませんでした。茶芸館の客は、報道の中で一つの類型として語られました。\n\n二週間後、流行地域で電話がつながる割合は半分を下回ります。患者が減ったわけではありません。電話からは現れなくなっただけです。彼らは救急から、しかもより遅れて現れました。'),
    [fx('dataIntegrity', -2), fx('publicTrust', -3)]),
  },
  exhibits: {
    'x.timeline': timeline(T('二〇二一年五月', 'May 2021', '二〇二一年五月'), [
      [T('五月上旬', 'Early May', '五月上旬'), T('數起群聚被串連，包含一個社團聚會與數家茶藝館', 'Several clusters are linked, including a civic club gathering and a number of tea houses', '団体の集まりと数軒の茶芸館を含む複数の集団感染が結びつく')],
      [T('5 月 14 日', '14 May', '五月十四日'), T('單日本土病例 29 例，為當時新高；萬華設立社區篩檢站', '29 local cases in one day, a record at the time; community testing stations open in Wanhua', '一日の国内発生29例で当時の最多。万華に地域検査所を設置')],
      [T('5 月 15 日', '15 May', '五月十五日'), T('單日本土病例 180 例；雙北提升至第三級警戒', '180 local cases in one day; Taipei and New Taipei go to alert level three', '一日の国内発生180例。台北・新北が第三級警戒へ')],
      [T('5 月 19 日', '19 May', '五月十九日'), T('第三級警戒擴及全國', 'Alert level three is extended nationwide', '第三級警戒を全国へ拡大')],
      [T('5 月中旬', 'Mid-May', '五月中旬'), T('單日公布的本土病例一度逾三百例', 'Announced local cases exceed three hundred in a day', '一日の公表国内発生が三百例を超える')],
      [T('5 月 22 日起', 'From 22 May', '五月二十二日以降'), T('疫情報告開始公布校正回歸後的數字', 'The reports begin to publish backdated corrections', '疫情報告が校正回帰後の数字の公表を開始')],
      [T('7 月 27 日', '27 July', '七月二十七日'), T('警戒降為第二級', 'The alert comes down to level two', '警戒が第二級へ引き下げられる')],
    ]),
    'x.curve': epi(T('每日本土病例（依當日公布數重建，未含校正回歸）', 'Daily local cases as first announced, before backdated corrections (reconstruction)', '日別の国内発生（当日の公表数による再構成、校正回帰は含まない）'), 'day', '2021-05-11', [
      7, 16, 13, 29, 180, 206, 333, 240, 267, 286, 312, 321, 287, 334, 281, 302,
    ], [[4, T('群聚串連、病例跳升；雙北第三級警戒', 'The clusters are linked and the count jumps; level three in Taipei and New Taipei', '集団感染が結びつき、数が跳ね上がる。台北・新北で第三級警戒')], [8, T('全國第三級警戒', 'Level three nationwide', '全国で第三級警戒')], [11, T('開始公布校正回歸：前幾日的數字向上修正', 'Backdated corrections begin: earlier days are revised upwards', '校正回帰の公表開始。前の日々の数字が上方修正される')]]),
    'x.lag': doc(T('同一波疫情的三種日期', 'Three dates for the same wave', '同じ波の三つの日付'), T(
      '發病日：病人自述症狀開始的日期。最接近傳播的時間，但要靠回溯詢問，且無症狀者沒有這個日期。\n\n採檢日：檢體採集的日期。受到民眾何時願意就醫、篩檢站何時開放的影響。\n\n報告日：結果被判讀、通報、納入統計的日期。受檢驗量能與行政流程影響最大，也是最容易被誤讀成「疫情趨勢」的一條。\n\n實務上三條曲線都要畫。決策看發病日，溝通解釋報告日，量能管理看採檢日與結果之間的時間差——那個差距變大的時候，曲線會開始說謊。',
      'Date of onset: when the patient says the symptoms began. Closest to the transmission, but it has to be asked for, and people without symptoms do not have one.\n\nDate of sampling: when the specimen was taken. Shaped by when people are willing to come, and when the stations are open.\n\nDate of report: when the result was read, notified and entered into the statistics. The most sensitive to laboratory capacity and administration, and the one most easily misread as the trend of an epidemic.\n\nIn practice draw all three. Decide from onset, explain by report, and manage capacity by the gap between sampling and result. When that gap widens, the curve begins to lie.',
      '発病日。患者が症状の始まりを述べた日です。伝播に最も近い一方、遡って尋ねる必要があり、無症状の人にはこの日付がありません。\n\n採取日。検体が採られた日です。人がいつ受診する気になるか、検査所がいつ開いているかに左右されます。\n\n報告日。結果が判読され、届け出られ、統計に入った日です。検査能力と事務手続きの影響を最も強く受け、「流行の趨勢」と誤読されやすい線でもあります。\n\n実務では三本とも描くことです。判断は発病日で、説明は報告日で、能力の管理は採取と結果の時間差で。その差が広がり始めたとき、曲線は嘘をつき始めます。')),
    'x.outcome': table(T('這一波的結果（文獻與公開資料）', 'The outcome of this wave (literature and public sources)', 'この波の結果（文献と公開資料）'),
      [T('項目', 'Item', '項目'), T('數值', 'Figure', '値'), T('說明', 'Note', '注')], [
        [T('累計病例', 'Cases', '累計患者'), '13,795', T('一篇研究對 2021 年 5 月至 6 月這一波的統計；依截止日不同而有差異', 'From a study of the May to June 2021 wave; the figure varies with the cut-off date', '2021年5〜6月の波に関する研究による。締め日により異なる')],
        [T('死亡', 'Deaths', '死亡'), '820', T('同一來源', 'Same source', '同じ出典')],
        [T('致死率', 'Case fatality', '致死率'), '5.95%', T('高於其後各波，與長者與長照機構感染比例、以及當時尚未普及的疫苗有關', 'Higher than in later waves, reflecting infections among the old and in care homes, and the vaccine not yet widely available', '以後の波より高い。高齢者と施設での感染の割合、当時まだ行き渡っていなかったワクチンが関係する')],
        [T('變異株', 'Variant', '変異株'), 'Alpha (B.1.1.7)', T('研究指出帶有 D614G 與 M1237I 變異', 'A study reports the D614G and M1237I mutations', '研究はD614GとM1237Iの変異を伴うと報告')],
      ], T('不同研究與公告的截止日不同，數字略有出入。', 'Studies and announcements use different cut-off dates and the numbers differ slightly.', '研究と公表では締め日が異なり、数字にわずかな差があります。')),
  },
  debrief: {
    history: T(
      '2021 年 5 月，台灣出現第一波大規模社區流行。在此之前一年多，本土病例累計僅約一百例（截至 5 月 10 日全部確診 1,199 例，多為境外移入）。疫情與台北市萬華區茶藝館相關群聚及新北某社團聚會有關，病毒為 Alpha（B.1.1.7）變異株；研究指出該株帶有 D614G 與 M1237I 變異。5 月 15 日單日本土病例 180 例，雙北同日提升至第三級警戒，5 月 19 日擴及全國；熱區篩檢站的陽性率一度達數個百分點以上。由於採檢量遠超過檢驗量能，確診結果出現積壓，自 5 月 22 日起疫情報告開始公布「校正回歸」後的數字，將延遲的結果放回原本的日期。一篇研究統計這一波累計 13,795 例、820 人死亡，致死率 5.95%。疫調的主要困難之一是與茶藝館相關的客人與工作人員不願提供接觸與旅遊史。',
      'In May 2021 Taiwan saw its first large community wave. For more than a year before it, local cases had totalled only about a hundred (of 1,199 confirmed cases by 10 May, most were imported). The outbreak was associated with clusters among tea houses in the Wanhua district of Taipei and a civic club gathering in New Taipei; the virus was the Alpha (B.1.1.7) variant, which one study reports as carrying the D614G and M1237I mutations. On 15 May there were 180 local cases in a day, and Taipei and New Taipei went to alert level three the same day; the alert was extended nationwide on 19 May. Positivity at testing stations in the hot areas ran at several per cent or more. Because specimens far outran laboratory capacity, confirmations backed up, and from 22 May the reports published backdated corrections, returning delayed results to the days they belonged to. One study counts 13,795 cases and 820 deaths in this wave, a case fatality of 5.95 per cent. One of the main difficulties of the investigation was that patrons and staff associated with the tea houses were unwilling to give contact and travel histories.',
      '2021年5月、台湾で初の大規模な市中流行が起きました。それ以前の一年あまり、国内発生は累計で約百例にすぎません（5月10日までの確定例1,199例の大半は輸入例）。流行は台北市萬華区の茶芸館に関わる集団感染と、新北のある団体の集まりに関連し、ウイルスはアルファ（B.1.1.7）変異株でした。ある研究は、この株がD614GとM1237Iの変異を伴うと報告しています。5月15日の国内発生は一日180例で、台北・新北が同日に第三級警戒へ移行し、5月19日に全国へ拡大されました。流行地域の検査所の陽性率は一時、数パーセント以上に達しています。採取量が検査能力を大きく上回ったため確定結果が滞留し、5月22日以降、疫情報告は遅れた結果を本来の日付へ戻す「校正回帰」後の数字を公表するようになります。ある研究はこの波を累計13,795例、死亡820人、致死率5.95％と集計しています。調査上の大きな困難の一つは、茶芸館に関係する客と従業員が接触歴・渡航歴の提供をためらったことでした。'),
    lessons: [
      T('看一條流行曲線之前，先問橫軸是哪一種日期；報告日的下降可能只是塞車。', 'Before reading an epidemic curve, ask which date the axis is; a fall in report dates may only be a backlog.', '流行曲線を読む前に、横軸がどの日付かを問うことです。報告日の減少は、滞留にすぎないかもしれません。'),
      T('修正數字會讓今天看起來更糟，不修正會讓決策建立在幻覺上。公開方法比公開數字更重要。', 'Correcting the figures makes today look worse; not correcting builds decisions on an illusion. Publishing the method matters more than publishing the number.', '数字を直せば今日はより悪く見え、直さなければ判断は幻の上に立ちます。数字より方法を公開することのほうが大切です。'),
      T('汙名會把傳播鏈趕進地下。公布的應該是時間與地點，不是哪一種人。', 'Stigma drives chains underground. Publish a time and a place, never a kind of person.', '烙印は伝播鎖を地下へ追いやります。公表すべきは時間と場所であって、どのような人かではありません。'),
      T('工作年齡人口的流行，兩週後會變成長照機構的死亡。機構的防護必須在那兩週之前就備好。', 'An epidemic among working-age people becomes deaths in care homes a fortnight later. The protection of those homes has to be ready before the fortnight.', '働く世代の流行は、二週間後に施設の死となって現れます。施設の防護は、その二週間より前に整えておかねばなりません。'),
    ],
    sources: [
      '中央流行疫情指揮中心：2021 年 5 月疫情記者會與每日疫情報告（含校正回歸說明）',
      'Akhmetzhanov AR et al. / 相關研究：2021 年 4 月至 8 月台灣疫情的有效再生數與防疫措施評估，Emerging Infectious Diseases, 2022',
      'Identification and analysis of SARS-CoV-2 alpha variants in the largest Taiwan COVID-19 outbreak in 2021, Frontiers in Medicine, 2022（含 13,795 例、820 死、致死率 5.95% 之統計）',
    ],
    dramatized: T(
      '玩家角色、會議與所有對話為創作。茶藝館相關人員的處境為綜合描寫，不指涉特定個人或店家；遊戲中僅以場所類型表示。每日病例曲線依當日公布的數字重建，未納入後來的回溯修正，其中數日未能逐日查核，不宜作為統計引用。長照機構、居家等待病床與篩檢站的情節取材自當時的公開報導與檢討，但具體場景為創作。',
      'The player, the meetings and all dialogue are invented. The situation of the people connected with the tea houses is a composite and refers to no particular person or establishment; the game names only a type of venue. The daily curve is rebuilt from the figures announced each day, without the later backdated corrections; several days could not be checked individually, so it should not be quoted as data. The long-term care, waiting-at-home and testing-station passages draw on public reporting and reviews of the time, but the scenes are invented.',
      'プレイヤー、会議、すべての会話は創作です。茶芸館に関係する人々の状況は複合的な描写であり、特定の個人や店舗を指しません。本作では場所の種類のみを示しています。日別の曲線は当日公表の数字から再構成したもので、後日の遡及修正は含みません。個別に確認できなかった日もあるため、統計として引用すべきではありません。長期ケア施設、自宅での病床待機、検査所の場面は当時の公開報道と検討をもとにしていますが、具体的な場面は創作です。'),
  },
};
