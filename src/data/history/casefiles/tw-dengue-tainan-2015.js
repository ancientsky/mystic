// Tainan, 2015: Taiwan's largest post-war dengue epidemic, and the water in the back lane.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, doc, table, epi, map } from '../dsl.js';

export default {
  id: 'cf.tw-dengue-tainan-2015', kind: 'historical', structure: 'clock',
  era: { year: 2015, place: T('台灣台南', 'Tainan, Taiwan', '台湾・台南'), lat: 22.9999, lon: 120.2269 },
  title: T('孳生源', 'The Breeding Site', '発生源'),
  subtitle: T('2015 年台南登革熱大流行', 'The Tainan dengue epidemic of 2015', '2015年 台南のデング熱大流行'),
  teaser: T(
    '一個病例、一桶水、一條巷子。你有兩天的時間，決定要噴藥，還是要蹲下來把水倒掉。',
    'One case, one bucket, one lane. You have two days to decide whether to spray, or to crouch down and tip the water out.',
    '一人の患者、一つのバケツ、一本の路地。噴霧するか、しゃがんで水を捨てるか。決めるのに二日しかありません。'),
  pov: T('台南市衛生局疫情調查與病媒防治人員', 'A dengue investigation and vector control officer in the Tainan city health bureau', '台南市衛生局の疫学調査・媒介対策担当者'),
  difficulty: 3, minutes: 13, tags: ['dengue', 'vector-control', 'taiwan', 'community', 'surveillance'],
  clock: { unit: 'day', budget: 9, label: T('自通報起算', 'Days since notification', '届出からの日数') },
  vars: { source: 0, community: 0 },
  start: 'n.case',
  nodes: {
    'n.case': scene(T(
      '五月，北區一位居民確診登革熱，無出國史。這是今年第一例本土病例。\n\n登革熱不會人傳人：病人被叮，蚊子活得夠久，再去叮別人。你有一個很短的窗口，趁病毒還沒進入更多蚊子之前。',
      'May. A resident of the North District is confirmed with dengue and has not been abroad. This is the first locally acquired case of the year.\n\nDengue does not pass between people: a mosquito bites the patient, lives long enough, and bites someone else. There is a short window before the virus gets into more mosquitoes.',
      '五月、北区の住民がデング熱と確定しました。渡航歴はありません。今年最初の国内感染例です。\n\nデング熱はヒトからヒトへはうつりません。蚊が患者を刺し、十分長く生き、次の人を刺します。ウイルスがより多くの蚊に入る前に、短い猶予があります。'),
    [
      pick('full', 'n.walk', T('立即進行病例周邊疫調：發病前後活動地點、同住與鄰近住戶', 'Start the investigation at once: where the patient was before and after onset, the household and the neighbours', '直ちに調査を始める。発病前後の行動先、同居者、近隣住民'), { cost: { time: 1 }, add: { source: 1 } }),
      pick('spray', 'n.walk', T('先噴藥再說，社區要看到我們在做事', 'Spray first; the neighbourhood needs to see us doing something', 'まず噴霧する。地域に動いている姿を見せねばならない'), { cost: { time: 1 }, add: { community: -1 } }),
    ], { mood: 'tension' }),
    'n.walk': scene(T(
      '你走進那條巷子。老舊的透天厝，頂樓加蓋，後巷堆著雜物。你蹲下來翻：澆花的水桶、破掉的保麗龍箱、廢輪胎、冷氣滴水的盤子、神明桌前的供花瓶、頂樓排水口的積葉。\n\n每一個小容器裡都可能有埃及斑蚊的幼蟲。牠不喜歡飛遠，一輩子大概就在這幾十公尺之內。',
      'You walk into the lane: old townhouses, rooftop extensions, clutter in the back alley. You crouch and turn things over. A watering bucket, a cracked polystyrene box, a disused tyre, the drip tray under an air conditioner, the flower vase on an altar, leaves blocking a roof drain.\n\nAny of these may hold Aedes aegypti larvae. The mosquito does not care to travel; it lives out its life within a few dozen metres.',
      '路地に入ります。古い長屋づくりの住宅、屋上の増築、裏通りに積まれた雑多な物。しゃがんで一つずつ返して見ます。水やり用のバケツ、割れた発泡スチロール箱、廃タイヤ、エアコンのドレン受け、仏前の花瓶、屋上の排水口に詰まった落ち葉。\n\nどれにもネッタイシマカの幼虫がいる可能性があります。この蚊は遠くへ飛びたがらず、生涯を数十メートルの範囲で過ごします。'),
    go('d.vector'), { mood: 'calm', show: ['x.containers'] }),
    'd.vector': deduce('single', T('依據病媒蚊的習性，最有效的第一步是什麼？', 'Given the mosquito\'s habits, what is the most effective first step?', '媒介蚊の習性を踏まえると、最も効果的な第一歩はどれでしょうか。'), [
      ['fog', '大範圍噴灑成蚊藥劑', 'Wide-area fogging against adult mosquitoes', '広域での成虫用殺虫剤の噴霧'],
      ['source', '清除病例住家周邊的積水容器，並同步查其他發燒個案', 'Remove standing water around the patient\'s home, and look for other fevers at the same time', '患者宅周辺の溜まり水を除去し、同時にほかの発熱者を探す'],
      ['repel', '發放防蚊液給全里', 'Hand out repellent to the whole neighbourhood', '地区全体に虫よけを配布する'],
    ], 'source', T(
      '噴藥只殺得到當下飛著的成蚊，幾天後幼蟲又羽化。孳生源清除才是真正改變蚊子數量的方法。噴藥有它的位置——在群聚周邊、短期壓低成蚊密度——但它不能取代倒掉那桶水。',
      'Fogging kills only the adults on the wing at that moment; in a few days the larvae emerge. Removing breeding sites is what changes mosquito numbers. Spraying has its place, around a cluster, to knock down adult density briefly, but it cannot replace tipping out the bucket.',
      '噴霧でしとめられるのはその瞬間に飛んでいる成虫だけで、数日後には幼虫が羽化します。蚊の数を本当に変えるのは発生源の除去です。噴霧にも役割はありますが（集団発生の周囲で成虫密度を一時的に下げる）、バケツの水を捨てることの代わりにはなりません。'), 'n.index'),
    'n.index': scene(T(
      '問題是，這巷子裡的積水有一半不在住家裡，而在無人管理的空地、空屋與工地。有些住戶不開門，有些開了門說：「上禮拜才來過。」\n\n里長在旁邊看著你。',
      'The trouble is that half the water in this lane is not inside homes but on vacant lots, in empty houses and on building sites. Some residents do not open the door; some open it and say they were visited only last week.\n\nThe neighbourhood head is watching you.',
      '問題は、この路地の溜まり水の半分が住宅の中ではなく、空き地、空き家、工事現場にあることです。扉を開けない住民もいれば、開けて「先週も来たでしょう」と言う人もいます。\n\n里長がその様子を見ています。'),
    [
      pick('together', 'n.cluster', T('請里長與志工一起走，把路線圖與清查結果公開在社區', 'Walk with the neighbourhood head and volunteers, and post the route and findings in the community', '里長と住民ボランティアとともに巡回し、経路と結果を地域に掲示する'), { cost: { time: 2 }, add: { community: 2, source: 1 } }),
      pick('fine', 'n.cluster', T('依法舉發並開罰', 'Issue notices and fines under the regulations', '法令に基づき指摘し、過料を科す'), { cost: { time: 1 }, add: { community: -1, source: 1 } }),
    ], { mood: 'tension' }),
    'n.cluster': scene(T(
      '七月，病例開始成群出現，分散在不同行政區。檢驗顯示主要型別為第二型。多數人是輕症，有人甚至沒就醫；但老年人與慢性病患者的風險高得多。\n\n通報的病例是你看得見的那一層；底下還有一層沒就醫、沒檢驗的人，而他們一樣會被叮。',
      'By July cases come in clusters across several districts. Typing shows mainly serotype 2. Most people are mildly ill and some never seek care, but for older people and those with chronic disease the risk is far higher.\n\nNotified cases are the layer you can see. Beneath it lies another, of people who did not attend and were never tested, and they are bitten all the same.',
      '七月、患者が複数の行政区でまとまって出始めます。型別では第2型が主体です。多くは軽症で受診しない人もいますが、高齢者や基礎疾患のある人のリスクははるかに高くなります。\n\n届出された患者は見えている層です。その下には、受診も検査もしていない層があり、その人たちも同じように刺されます。'),
    go('d.hidden'), { mood: 'crisis', show: ['x.curve'] }),
    'd.hidden': deduce('multi', T('要讓看不見的那一層浮上來，可以怎麼做？（可複選）', 'How can the hidden layer be brought into view? (Select all that apply)', '見えていない層を可視化するには、どうすればよいでしょうか（複数選択）。'), [
      ['ngs', '擴大基層診所的快速檢驗與通報', 'Extend rapid testing and notification to primary care clinics', '一次医療の診療所で迅速検査と届出を拡大する'],
      ['active', '在群聚周邊進行主動發燒調查與血清檢驗', 'Do active fever searches and serology around clusters', '集団発生の周囲で発熱の積極的探索と血清検査を行う'],
      ['edu', '衛教「發燒請就醫並告知住在哪裡」，降低就醫門檻', 'Tell people to seek care with a fever and say where they live, and make care easy to reach', '発熱したら受診し居住地を伝えるよう啓発し、受診しやすくする'],
      ['quar', '把病例集中隔離', 'Isolate cases in a central facility', '患者を一か所に集めて隔離する'],
    ], ['ngs', 'active', 'edu'], T(
      '登革熱不靠隔離病人來阻斷，因為傳播者是蚊子；但「早一天知道病人住在哪裡」就能早一天處理那一帶的孳生源。病例通報的價值在於它是一張地圖。',
      'Isolating patients does not break dengue transmission, because the vector is the mosquito. But knowing a day earlier where a patient lives means acting a day earlier on the water around that address. The value of notification here is that it is a map.',
      'デング熱は患者の隔離では断ち切れません。媒介するのは蚊だからです。しかし患者の居住地を一日早く知れば、その周辺の発生源に一日早く手をつけられます。ここでの届出の価値は、それが地図であることです。'), 'n.import'),
    'n.import': scene(T(
      '八月，你回頭看今年的第一批境外移入個案：來自東南亞的旅客與返鄉者，分散在幾個行政區。其中有幾位在發病期間並未被及時匡列。\n\n每一個沒被及時處理的境外移入個案，都可能是一次本土流行的火種。',
      'In August you look back at the year\'s imported cases: travellers and people returning from Southeast Asia, scattered across several districts. For a few of them, nothing was done around the address while they were still viraemic.\n\nEvery imported case not acted on in time is a possible spark for a local epidemic.',
      '八月、今年の輸入例を振り返ります。東南アジアからの旅行者や帰省者が、いくつかの行政区に散っていました。そのうち数人については、ウイルス血症の時期に周辺への対応がとられていません。\n\n間に合わなかった輸入例の一つひとつが、国内流行の火種になりえます。'),
    go('n.peak', T('把境外移入也納入每日地圖', 'Put imported cases on the daily map too', '輸入例も毎日の地図に載せる'), { cost: { time: 1 }, add: { source: 1 } }), { mood: 'tension' }),
    'n.peak': scene(T(
      '九月，單月病例破萬。醫院急診滿載，有些病人出現嚴重登革熱：腹痛、嘔吐、出血、血漿滲漏。死亡者多為高齡合併慢性病。\n\n市府成立前進指揮所。有人主張全面噴藥，有人主張全面清理。你手上的人力只有一份。',
      'September, and the monthly count passes ten thousand. Emergency departments are full, and some patients develop severe dengue: abdominal pain, vomiting, bleeding, plasma leakage. Those who die are mostly elderly with chronic disease.\n\nThe city sets up a forward command post. Some argue for spraying everywhere, some for clearing everywhere. You have one set of hands.',
      '九月、月間の患者が一万を超えます。救急は満杯となり、重症デングを呈する患者も出ます。腹痛、嘔吐、出血、血漿漏出。亡くなるのは多くが高齢で基礎疾患のある人です。\n\n市は前進指揮所を設けます。全面噴霧を主張する人もいれば、全面清掃を主張する人もいます。使える人手は一組だけです。'),
    [
      pick('risk', 'n.press', T('依風險分配：以病例地圖與容器指數鎖定熱區，集中清理與噴藥', 'Allocate by risk: use the case map and container indices to target hot areas for clearance and spraying', 'リスクに応じて配分する。患者地図と容器指数で重点地区を定め、清掃と噴霧を集中させる'), { cost: { time: 3 }, add: { source: 2 } }),
      pick('even', 'n.press', T('全市均等投入，以示公平', 'Spread the effort evenly across the city, to be fair', '公平を期して市内に均等に投入する'), { cost: { time: 3 } }),
    ], { mood: 'crisis', show: ['x.map'] }),
    'n.press': scene(T(
      '媒體追問：為什麼不像以前一樣，噴藥噴得更密一點？有民代要求公布每個里的病例數，也有里長反對，說公布了房子會租不出去。\n\n你知道，病例地圖如果只給自己看，社區就不會動起來。',
      'The press asks why there is not more spraying, as there used to be. A councillor wants weekly case counts published for every neighbourhood; a neighbourhood head objects that nobody will rent a house there afterwards.\n\nYou know that a case map kept to yourself will not make a community move.',
      '報道が問います。以前のようにもっと密に噴霧しないのはなぜか、と。議員は里ごとの患者数の公表を求め、里長は公表されれば家が借り手を失うと反対します。\n\n患者地図を自分たちだけで見ていては、地域は動かないと、あなたは知っています。'),
    [
      pick('publish', 'n.elder', T('公布分區病例數與清查進度，說明用途與限制', 'Publish case counts and clearance progress by area, with what the numbers do and do not mean', '地区別の患者数と清掃の進捗を公表し、数字の意味と限界も説明する'), { cost: { time: 1 }, add: { community: 1 } }),
      pick('internal', 'n.elder', T('只供內部使用', 'Keep it for internal use', '内部利用にとどめる')),
    ], { mood: 'tension' }),
    'n.elder': scene(T(
      '死亡個案的檢討讓人難受：許多人是在家裡撐了好幾天，直到血壓掉了才被送來。他們不是不知道登革熱，而是「不想麻煩孩子」。\n\n有人提議去里民活動中心、廟口、長青會辦說明會。',
      'The review of deaths is hard to read. Many stayed at home for days and came in only when their blood pressure fell. They knew about dengue; they did not want to trouble their children.\n\nSomeone suggests talking at the community centre, the temple forecourt, the elders\' club.',
      '死亡例の検証はつらいものでした。多くが自宅で数日耐え、血圧が下がってから運ばれています。デング熱を知らなかったのではありません。子どもに迷惑をかけたくなかったのです。\n\n誰かが、地区の集会所、廟の前、高齢者の集まりで説明会を開こうと言い出します。'),
    [
      pick('elders', 'n.hospital', T('把衛教帶到長輩真正會去的地方，並教家人注意警示徵象', 'Take the message where the elderly actually gather, and teach families the warning signs', '高齢者が実際に集まる場所へ出向き、家族に警告徴候を教える'), { cost: { time: 2 }, add: { community: 2 } }),
      pick('poster', 'n.hospital', T('印製海報與傳單發送', 'Print posters and leaflets', 'ポスターとチラシを配布する'), { cost: { time: 1 } }),
    ], { mood: 'elegy' }),
    'n.hospital': scene(T(
      '醫院方面也要處理：病床、輸液、血小板、檢驗量能，還有一件容易被忘記的事——住院的登革熱病人若被蚊子叮，蚊子就會把病毒帶出醫院。\n\n有家醫院的紗窗破了好幾個洞。',
      'The hospitals need attention too: beds, fluids, platelets, laboratory capacity, and one thing easily forgotten. A mosquito that bites an inpatient with dengue carries the virus back out of the hospital.\n\nAt one hospital the window screens have several holes in them.',
      '病院側にも対応が要ります。病床、輸液、血小板、検査能力。そして忘れられがちな一点。入院中のデング熱患者を刺した蚊は、ウイルスを院外へ運び出します。\n\nある病院では、網戸に穴がいくつも空いていました。'),
    [
      pick('screen', 'n.cold', T('要求收治醫院做好防蚊措施：紗窗、蚊帳、環境清查', 'Require mosquito-proofing in hospitals taking patients: screens, nets, a check of the grounds', '受け入れ病院に防蚊対策を求める。網戸、蚊帳、敷地の点検'), { cost: { time: 1 }, add: { source: 1 } }),
      pick('skip', 'n.cold', T('醫院的事交給醫院', 'Leave the hospitals to the hospitals', '病院のことは病院に任せる')),
    ], { mood: 'tension' }),
    'n.cold': scene(T(
      '十二月，氣溫下降，病媒蚊活動力減弱，曲線終於下來。全年台南累計超過兩萬例，全國四萬多例，死亡逾兩百人。\n\n冬天是唯一能夠整理環境、準備明年的時間。有人說：疫情結束了，可以休息了。',
      'In December the temperature falls, the mosquitoes slow and the curve comes down at last. Tainan has recorded more than twenty thousand cases, the country more than forty thousand, with over two hundred deaths.\n\nWinter is the only season in which to clear the ground and prepare for next year. Somebody says the outbreak is over and it is time to rest.',
      '十二月、気温が下がって蚊の活動が鈍り、曲線はようやく下向きになります。台南の累計は二万例を超え、全国では四万例あまり、死亡は二百人を超えました。\n\n冬は、環境を整え翌年に備えられる唯一の季節です。誰かが、流行は終わったのだから少し休もうと言います。'),
    [
      pick('a', 'e.winter', T('冬天就開始準備明年', 'Start next year in winter', '冬のうちから来年に備える'), { requires: [gte('source', 3), gte('community', 2)] }),
      pick('b', 'e.cycle', T('冬天就開始準備明年', 'Start next year in winter', '冬のうちから来年に備える'), { requires: [gte('source', 3), lt('community', 2)] }),
      pick('b2', 'e.cycle', T('冬天就開始準備明年', 'Start next year in winter', '冬のうちから来年に備える'), { requires: [lt('source', 3), gte('community', 2)] }),
      pick('c', 'e.repeat', T('冬天就開始準備明年', 'Start next year in winter', '冬のうちから来年に備える'), { requires: [lt('source', 3), lt('community', 2)] }),
    ], { mood: 'elegy', show: ['x.season'] }),
    'e.winter': ending('e.winter', 'bittersweet', T('冬天做的事', 'What Is Done in Winter', '冬にすること'), T(
      '你們在一月就開始：空地與空屋清冊、建築工地的積水稽查、里長與志工的例行走巡、基層診所的快速檢驗、病例地圖每日更新、長者衛教固定排進廟口的活動。\n\n隔年，第一例本土病例出現時，巷子裡已經沒有那麼多容器了。沒有人會為「沒發生的流行」頒獎，但是那條巷子的阿嬤記得你，每次見面都要塞一包餅乾給你。',
      'You begin in January: a register of vacant lots and empty houses, inspection of standing water on building sites, routine walks with the neighbourhood heads and volunteers, rapid tests in local clinics, a case map updated daily, talks for elders built into the temple\'s calendar.\n\nThe next year, when the first local case appears, there are far fewer containers in the lane. Nobody gives prizes for an epidemic that did not happen. But the grandmother in that lane remembers you, and presses a packet of biscuits on you every time.',
      '一月から始めました。空き地と空き家の台帳、工事現場の溜まり水の点検、里長と住民ボランティアによる定期巡回、診療所での迅速検査、毎日更新する患者地図、廟の行事に組み込んだ高齢者向けの説明。\n\n翌年、最初の国内感染例が出たとき、路地にはもう容器がそれほど残っていませんでした。「起きなかった流行」に賞は出ません。けれど、あの路地のおばあさんはあなたを覚えていて、会うたびにお菓子を一袋持たせてくれます。'), [fx('vectorControl', 5), fx('communityEngagement', 4)]),
    'e.cycle': ending('e.cycle', 'bittersweet', T('噴過的巷子', 'The Lane That Was Sprayed', '噴霧した路地'), T(
      '環境整治做得不錯，但社區的參與沒有留下來。隔年同樣要靠市府的人力去翻每一個水桶，而人力永遠不夠。\n\n蚊子的世代比預算週期短。只要沒有人在十二月去看那條巷子，它就會回來。',
      'The environmental work was decent, but the community never came along. The following year it is again the city\'s own staff who must turn over every bucket, and there are never enough of them.\n\nThe mosquito\'s generation is shorter than the budget cycle. As long as nobody looks at that lane in December, it comes back.',
      '環境整備はそれなりにできましたが、地域の参加は根づきませんでした。翌年もまた市の職員が一つずつバケツを返して回ることになり、人手はいつまでも足りません。\n\n蚊の世代は予算の周期より短いのです。十二月にあの路地を見に行く人がいない限り、また戻ってきます。'), [fx('vectorControl', 2)]),
    'e.repeat': ending('e.repeat', 'grim', T('明年見', 'See You Next Year', 'また来年'), T(
      '噴藥車每年夏天開進同一條巷子，白霧散去之後，後巷的水桶還在原地。有人開始對噴藥感到厭煩，有人關起窗說「又來了」。\n\n真正的失敗不是今年的病例數，是下一次我們又會從同一個地方開始。',
      'Each summer the fogging truck drives into the same lane, and when the white mist clears the bucket is still where it was. People grow tired of the spraying; windows close and someone says, here they come again.\n\nThe real failure is not this year\'s count. It is that next time we will begin from exactly the same place.',
      '毎年夏、噴霧車が同じ路地に入り、白い霧が晴れたあとも、裏通りのバケツはそのままです。噴霧にうんざりする人が出てきて、窓を閉めながら「また来た」とつぶやきます。\n\n本当の失敗は今年の患者数ではありません。次もまた、まったく同じ場所から始めることになる、ということです。'), [fx('vectorControl', -3), fx('communityEngagement', -3)]),
    'e.timeout': ending('e.timeout', 'grim', T('一代蚊子的時間', 'The Time of One Generation of Mosquitoes', '蚊一世代ぶんの時間'), T(
      '該做的事都列在計畫裡，只是做完的時候，病媒蚊已經換了一代，病例也換了一批。\n\n登革熱的時間單位不是公文的往返，是卵到成蚊的那幾天。慢一輪，就等於把整個巷子重新做一次——而且是在更熱的天氣裡。',
      'Everything that should be done was in the plan. Only, by the time it was done, the mosquitoes had turned over a generation and so had the cases.\n\nThe unit of time in dengue is not the circulation of a document; it is the few days from egg to adult. One round late means doing the whole lane again — in hotter weather.',
      'すべきことはすべて計画に載っていました。ただ、終えたときには媒介蚊が一世代入れ替わり、患者も入れ替わっていました。\n\nデング熱の時間の単位は文書の往復ではなく、卵から成虫までの数日です。一巡遅れることは、その路地をもう一度やり直すことであり、しかも、より暑い季節にやり直すことです。'), [fx('vectorReadiness', -2)]),
  },
  exhibits: {
    'x.containers': table(T('病例周邊容器調查（示意）', 'Container survey around cases (illustrative)', '患者周辺の容器調査（模式）'),
      [T('容器類型', 'Type of container', '容器の種類'), T('查獲數', 'Found', '発見数'), T('有幼蟲', 'With larvae', '幼虫あり')], [
        [T('廢棄保麗龍箱、桶、盆', 'Discarded boxes, buckets, basins', '廃棄された箱・バケツ・たらい'), 142, 38],
        [T('廢輪胎', 'Disused tyres', '廃タイヤ'), 36, 14], [T('冷氣滴水盤', 'Air-conditioner drip trays', 'エアコンのドレン受け'), 88, 21],
        [T('頂樓排水口、水塔週邊', 'Roof drains and around water tanks', '屋上排水口・受水槽の周囲'), 54, 19],
        [T('花瓶、盆栽底盤', 'Vases and plant saucers', '花瓶・鉢の受け皿'), 120, 25], [T('空地與工地積水', 'Standing water on vacant lots and building sites', '空き地・工事現場の溜まり水'), 47, 26]],
      T('空地與工地的陽性比例最高，卻最難處理，因為沒有住戶可以聯絡。', 'Vacant lots and building sites have the highest positive rate and are the hardest to deal with: there is no resident to call.', '空き地と工事現場は陽性率が最も高く、連絡できる住民がいないため最も扱いにくい。')),
    'x.curve': epi(T('每週本土病例（示意）', 'Weekly local cases (illustrative)', '週別の国内感染例（模式）'), 'week', '2015-05-24', [
      1, 0, 2, 3, 8, 18, 40, 85, 150, 260, 430, 700, 1100, 1800, 2600, 3400, 3900, 3500, 2800, 2000, 1300, 800, 450, 240, 120, 60, 30, 15, 6], [
      [0, T('首例本土病例', 'First local case', '最初の国内感染例')], [16, T('高峰', 'Peak', 'ピーク')], [23, T('氣溫下降', 'Temperatures fall', '気温の低下')]]),
    'x.map': map(T('病例分布與孳生熱區（示意）', 'Cases and breeding hot spots (schematic)', '患者分布と発生源の集中地区（模式）'), [23.0, 120.2], 12, [
      [23.012, 120.206, 'case', T('北區', 'North District', '北区'), 2100], [22.993, 120.196, 'case', T('中西區', 'West Central District', '中西区'), 1800],
      [22.978, 120.22, 'case', T('南區', 'South District', '南区'), 1400], [23.03, 120.24, 'case', T('東區與永康', 'East District and Yongkang', '東区・永康'), 1600],
      [23.005, 120.199, 'source', T('空屋與空地密集街廓', 'Blocks with many empty houses and vacant lots', '空き家・空き地の多い街区')],
      [22.996, 120.215, 'control', T('已完成孳生源清除區', 'Blocks cleared of breeding sites', '発生源除去を終えた街区')]]),
    'x.season': doc(T('年度防治節奏（工作筆記）', 'The year\'s rhythm (working notes)', '年間の対策リズム（作業メモ）'), T(
      '冬季（12–2 月）：全面環境整頓、空地空屋清冊、容器減量、人力訓練。這是唯一能做結構性工作的季節。\n春季（3–5 月）：病媒蚊密度監測、基層診所警覺度提升、首例應變演練。\n夏秋（6–11 月）：病例地圖每日更新、群聚 48 小時內完成孳生源清除、必要時化學防治。\n全年：境外移入個案為火種，應視為每一次本土流行的起點。',
      'Winter (December–February): thorough environmental clearance, a register of vacant lots and empty houses, reducing containers, training. This is the only season for structural work.\nSpring (March–May): vector density monitoring, raising alertness in primary care, rehearsing the response to a first case.\nSummer and autumn (June–November): a case map updated daily, breeding sites around a cluster cleared within 48 hours, chemical control where needed.\nAll year: every imported case is a spark and should be treated as the possible start of a local epidemic.',
      '冬（12〜2月）：環境の総点検、空き地・空き家の台帳整備、容器の削減、人員の訓練。構造的な作業ができる唯一の季節。\n春（3〜5月）：媒介蚊の密度監視、一次医療の警戒度向上、初発例への対応訓練。\n夏秋（6〜11月）：患者地図の毎日更新、集団発生の周囲は48時間以内に発生源を除去、必要に応じ化学的防除。\n通年：輸入例は火種であり、国内流行の起点になりうるものとして扱う。')),
  },
  debrief: {
    history: T(
      '2015 年台灣爆發二次大戰後規模最大的登革熱流行，全年本土病例逾 4.3 萬例，其中台南約 2.2 萬例、高雄約 2 萬例；與登革熱相關的死亡，疾管署於當年 12 月下旬公布 209 例，當時尚有個案待審；全年最後為 228 例。主要流行型別為第二型。前一年（2014 年）高雄也曾發生逾 1.5 萬例的大流行。防治以孳生源清除為主軸，輔以化學防治、病例地圖與社區動員；死亡者多為高齡併有慢性病、就醫較晚的患者。',
      'Taiwan\'s dengue epidemic of 2015 was the largest since the Second World War, with more than 43,000 locally acquired cases for the year: about 22,000 in Tainan and about 20,000 in Kaohsiung. Taiwan CDC had confirmed 209 dengue-associated deaths by late December, with others still under review; the total for the year came to 228. Serotype 2 predominated. Kaohsiung had already seen over 15,000 cases in 2014. Control rested on removing breeding sites, supported by chemical control, case mapping and community mobilisation. Most of those who died were elderly, had chronic disease and had presented late.',
      '2015年、台湾では第二次世界大戦後最大のデング熱流行が起き、年間の国内感染例は4万3千を超えました。台南が約2万2千例、高雄が約2万例です。デング熱関連死は、同年12月下旬の時点で台湾CDCが209例を確認し、ほかに審査中の例がありました。年間では228例となりました。主な血清型は2型でした。前年の2014年にも高雄で1万5千例を超える流行がありました。対策の柱は発生源の除去で、化学的防除、患者地図、地域の動員が支えました。死亡者の多くは高齢で基礎疾患があり、受診が遅れた人でした。'),
    lessons: [
      T('對登革熱而言，孳生源清除是治本，化學防治只是爭取時間。', 'For dengue, removing breeding sites is the cure; chemical control only buys time.', 'デング熱では、発生源の除去が根本対策であり、化学的防除は時間稼ぎにすぎません。'),
      T('空屋、空地與工地是最難處理也最重要的孳生源，需要跨局處與社區共同承擔。', 'Empty houses, vacant lots and building sites are the hardest and most important sites, and need other agencies and the community to share the load.', '空き家、空き地、工事現場は最も扱いにくく、最も重要な発生源です。他部局と地域が負担を分かち合う必要があります。'),
      T('死亡多發生在高齡與延遲就醫者，衛教要抵達長輩實際會去的地方。', 'Deaths concentrate among the elderly who come late. Education must reach where older people actually go.', '死亡は高齢で受診の遅れた人に集中します。啓発は、高齢者が実際に足を運ぶ場所へ届かねばなりません。'),
    ],
    sources: ['衛生福利部疾病管制署：2015 年登革熱疫情統計與防治工作報告', 'Wang SF et al. Consecutive large dengue outbreaks in Taiwan in 2014–2015. Emerg Microbes Infect, 2016', 'Chuang TW et al. Epidemiological characteristics and space-time analysis of the 2015 dengue outbreak in the metropolitan region of Tainan City, Taiwan. Int J Environ Res Public Health, 2018', 'WHO. Dengue guidelines for diagnosis, treatment, prevention and control'],
    dramatized: T(
      '容器調查、病例地圖與每週曲線為示意重建，數值非官方統計。玩家角色、里長、巷子與長者場景為創作綜合。真實防治由市府跨局處、中央、國軍與大量社區志工共同執行，遊戲中簡化為單一承辦人視角。',
      'The container survey, the case map and the weekly curve are illustrative reconstructions, not official figures. The player, the neighbourhood head, the lane and the scenes with elders are composites. In reality the response involved many city agencies, central government, the armed forces and large numbers of community volunteers; the game narrows this to one officer.',
      '容器調査、患者地図、週別曲線は模式的な再構成で、公式統計ではありません。プレイヤー、里長、路地、高齢者の場面は創作・合成です。実際の対策は市の複数部局、中央政府、軍、多数の地域ボランティアによるもので、ゲームでは一人の担当者の視点に絞っています。'),
  },
};
