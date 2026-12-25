// Taiwan, 2013: rabies found in wild ferret-badgers after half a century, and a country deciding not to panic.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, doc, table, map, timeline } from '../dsl.js';

export default {
  id: 'cf.tw-rabies-2013', kind: 'historical', structure: 'deduction',
  era: { year: 2013, place: T('臺灣', 'Taiwan', '台湾'), lat: 23.6, lon: 120.8 },
  title: T('標本櫃裡的消息', 'News from the Specimen Cabinet', '標本棚からの報せ'),
  subtitle: T('2013 年鼬獾狂犬病', 'Rabies in ferret-badgers, 2013', '2013年 タイワンイタチアナグマの狂犬病'),
  teaser: T(
    '牠們死了兩三年，泡在福馬林裡。研究生為了寫論文把牠們重新檢驗，結果跑出一個這座島已經半世紀沒看過的病毒。',
    'They had been dead for two or three years, lying in formalin. A graduate student retested them for a thesis, and out came a virus the island had not seen for half a century.',
    '二、三年前に死に、ホルマリンに浸かっていた個体でした。大学院生が論文のために再検査したところ、この島が半世紀見ていなかったウイルスが現れます。'),
  pov: T('跨部會應變小組中的人類健康端代表（疾病管制單位）', 'The human health representative (communicable disease service) on a cross-agency response team', '省庁横断の対応チームにおける人の健康側（感染症対策機関）の代表'),
  difficulty: 3, minutes: 12, tags: ['rabies', 'one-health', 'zoonosis', 'taiwan', 'risk-communication', 'vaccine-supply'],
  vars: { onehealth: 0, calm: 0 },
  start: 'n.lab',
  nodes: {
    'n.lab': scene(T(
      '2013 年七月，動物檢驗單位通知：三隻鼬獾的腦組織檢出狂犬病病毒。這些是前幾年採集的野生動物死亡個體。\n\n臺灣自 1959 年後沒有人的狂犬病本土病例，1961 年後沒有動物病例。這座島在官方紀錄上是「非疫區」已超過半世紀。',
      'July 2013. The animal health laboratory reports rabies virus in brain tissue from three ferret-badgers, wild animals found dead in earlier years.\n\nTaiwan has had no locally acquired human rabies case since 1959 and no animal case since 1961. For more than half a century the island has been officially free of the disease.',
      '2013年7月、動物検査機関から報せが入ります。タイワンイタチアナグマ三頭の脳組織から狂犬病ウイルスが検出されました。いずれも数年前に死亡個体として採集された野生動物です。\n\n台湾では1959年以降ヒトの国内感染例がなく、1961年以降は動物の発生もありません。公式には半世紀以上「非発生国」でした。'),
    [
      pick('joint', 'n.scope', T('立即與動物防疫、林務與地方政府組成跨部會應變', 'Set up a joint response at once with animal health, forestry and local government', '直ちに動物防疫、林業、地方自治体と省庁横断の対応体制をつくる'), { add: { onehealth: 2 } }),
      pick('wait', 'n.scope', T('先確認檢驗結果，暫不對外', 'Confirm the results first and say nothing yet', 'まず検査結果を確認し、当面は公表しない')),
    ], { mood: 'crisis' }),
    'n.scope': scene(T(
      '第一個問題不是「要不要緊張」，而是「這件事有多大」。\n\n病毒是最近傳入的，還是已經在野生動物族群裡安靜循環了很多年？這兩種情況的對策完全不同。',
      'The first question is not whether to be alarmed but how large this is.\n\nWas the virus introduced recently, or has it been circulating quietly in wildlife for many years? The two call for quite different responses.',
      '最初の問いは「慌てるべきか」ではなく、「これはどれほどの規模か」です。\n\nウイルスは最近持ち込まれたのか、それとも野生動物の集団の中で長年静かに循環していたのか。この二つでは対策がまったく異なります。'),
    go('d.origin'), { mood: 'tension' }),
    'd.origin': deduce('single', T('要回答「這病毒在這裡多久了」，最有力的證據是什麼？', 'What evidence best answers "how long has this virus been here"?', '「このウイルスはいつからここにいるのか」に最も強く答える証拠はどれでしょうか。'), [
      ['count', '統計今年通報的動物咬傷數', 'The number of animal bites reported this year', '今年届け出のあった動物咬傷の件数'],
      ['phylo', '病毒基因序列與其他地區株的親緣分析，推估分化時間', 'Genetic sequencing and phylogenetic analysis against strains elsewhere, to estimate divergence time', 'ウイルスの遺伝子配列と他地域株との系統解析による分岐年代の推定'],
      ['survey', '問當地居民有沒有看過怪異的動物', 'Asking residents whether they have seen animals behaving strangely', '住民に異常な行動の動物を見たことがあるか尋ねる'],
    ], 'phylo', T(
      '定序與親緣分析顯示，臺灣的鼬獾狂犬病毒自成一支，與鄰近地區的病毒株分化已久，顯示它在本地野生動物族群中已循環相當長的時間，而非近期新傳入。\n\n這個結論改變了整件事的性質：不是「堵住一個破口」，而是「與一個已存在的野生動物疫源共存並控制」。',
      'Sequencing and phylogenetic analysis showed the Taiwan ferret-badger virus to form its own lineage, long diverged from strains in neighbouring areas, indicating that it had been circulating in local wildlife for a considerable time rather than arriving recently.\n\nThat changes the nature of the problem: not plugging a breach, but living with and controlling an established wildlife reservoir.',
      '塩基配列と系統解析により、台湾のイタチアナグマ由来ウイルスは独自の系統をなし、近隣地域の株とは古く分岐していることが示されました。最近持ち込まれたのではなく、現地の野生動物の中で相当長く循環していたと考えられます。\n\nこれで問題の性質が変わります。「破れ口をふさぐ」のではなく、「すでに存在する野生動物の保有源と共存しつつ制御する」ことになります。'), 'n.panic', { wrongTo: 'n.breach' }),
    'n.breach': scene(T(
      '你以「新傳入」為前提佈署：加強邊境查驗、追查走私動物、把資源放在入境端。\n\n三週後，相隔兩百公里的另一個縣又送來一隻陽性鼬獾。走私解釋不了這個分布。你回頭看定序結果，發現答案一直在報告的第二頁：這支病毒在本地已經待了很久。',
      'You deploy on the assumption of a recent introduction: tighter border inspection, a hunt for smuggled animals, resources at the point of entry.\n\nThree weeks later another positive ferret-badger arrives from a county two hundred kilometres away. Smuggling does not explain that distribution. You go back to the sequencing and find the answer where it had been all along, on the second page of the report: this virus has been here a long time.',
      '「最近の持ち込み」を前提に展開します。国境での検査を強め、密輸動物を追い、資源を入り口に置く。\n\n三週間後、二百キロ離れた別の県から、また陽性のイタチアナグマが届きます。密輸ではこの分布を説明できません。配列解析の結果に戻ると、答えは初めから報告書の二ページ目にありました。このウイルスは、ここに長くいたのです。'),
    go('n.panic', T('重新佈署', 'Deploy again', '展開をやり直す'), { add: { onehealth: -3 } }), { mood: 'crisis' }),
    'n.panic': scene(T(
      '消息公開後，三件事同時發生：疫苗門診排隊、動物收容所被棄養的寵物塞爆、山區民眾打電話問能不能上山。\n\n有人把家裡養了十年的狗放在收容所門口。',
      'When the news breaks, three things happen at once. Queues form at the vaccination clinics, shelters fill with abandoned pets, and people in rural areas telephone to ask whether it is safe to go up the hill.\n\nSomebody leaves a dog of ten years at the shelter gate.',
      '公表後、三つのことが同時に起きます。ワクチン外来に行列ができ、動物収容施設は遺棄されたペットであふれ、山間部の住民からは山に入ってよいかという電話が相次ぎます。\n\n十年飼っていた犬を収容施設の門前に置いていく人もいました。'),
    [
      pick('frame', 'n.pep', T('明確說明風險輪廓：誰需要擔心、誰不需要、該做什麼', 'Set out the shape of the risk: who need worry, who need not, and what to do', 'リスクの輪郭を明示する。誰が心配すべきで、誰はその必要がなく、何をすればよいか'), { add: { calm: 2 } }),
      pick('vague', 'n.pep', T('請民眾「提高警覺、注意安全」', 'Ask the public to be vigilant and take care', '「警戒を高め、注意するように」と呼びかける'), { add: { calm: -1 } }),
    ], { mood: 'crisis', show: ['x.risk'] }),
    'n.pep': scene(T(
      '疫苗與免疫球蛋白的庫存有限，而現在每個被貓抓到的人都想打。\n\n你需要一份清楚的暴露後處置原則，而且要讓第一線急診醫師十秒鐘就能用。',
      'Stocks of vaccine and immunoglobulin are limited, and everyone scratched by a cat now wants a dose.\n\nYou need a clear rule for post-exposure management, usable by an emergency doctor in ten seconds.',
      'ワクチンと免疫グロブリンの在庫は限られていますが、猫にひっかかれた人まで接種を求めてきます。\n\n必要なのは、曝露後の対応について明確な原則であり、救急の医師が十秒で使えるものでなければなりません。'),
    go('d.pep'), { mood: 'tension', show: ['x.pep'] }),
    'd.pep': deduce('multi', T('暴露後處置的基本原則包含哪些？（可複選）', 'What belongs in post-exposure management? (Select all that apply)', '曝露後の対応に含まれる基本原則はどれでしょうか（複数選択）。'), [
      ['wash', '立即以大量清水與肥皂沖洗傷口十五分鐘以上', 'Wash the wound at once with plenty of water and soap for fifteen minutes or more', 'ただちに流水と石けんで十五分以上洗浄する'],
      ['risk', '依動物種類、地區風險與暴露等級決定是否接種', 'Decide on vaccination by the species, the local risk and the category of exposure', '動物の種類、地域のリスク、曝露の区分に応じて接種を判断する'],
      ['animal', '盡可能掌握咬人動物的去向與健康狀況', 'Find out, where possible, what became of the animal and how it is', '咬んだ動物の行方と健康状態を可能な限り把握する'],
      ['all', '所有動物抓咬傷一律全程接種', 'Give a full course for every bite or scratch from any animal', 'あらゆる咬傷・掻傷に一律で全接種を行う']],
      ['wash', 'risk', 'animal'], T(
      '傷口沖洗是最基本、也最常被忽略的一步。其餘的判斷必須按暴露等級與地區風險分層，否則有限的疫苗與免疫球蛋白會被低風險暴露用光，真正需要的人反而拿不到。',
      'Washing the wound is the most basic step and the most often skipped. The rest must be stratified by category of exposure and local risk; otherwise low-risk exposures consume the vaccine and immunoglobulin, and those who truly need them go without.',
      '創部の洗浄は最も基本的でありながら、最も省かれがちな手順です。それ以外は曝露の区分と地域のリスクで層別せねばなりません。さもなければ低リスクの曝露で在庫が尽き、本当に必要な人に届かなくなります。'), 'n.supply'),
    'n.supply': scene(T(
      '疫苗與免疫球蛋白的全球供應本來就緊。採購需要時間，而門診的隊伍每天都在。\n\n有兩種做法：公布每日可用劑量與分配原則，讓醫師與民眾知道怎麼排；或者先不說，怕引起搶打。',
      'World supply of vaccine and immunoglobulin is tight to begin with. Procurement takes time, and the queue is there every day.\n\nTwo ways: publish the doses available each day and the rule for allocating them, so that doctors and the public know where they stand; or say nothing, for fear of a rush.',
      'ワクチンと免疫グロブリンの世界的な供給はもともと逼迫しています。調達には時間がかかり、外来の行列は毎日続きます。\n\n方法は二つ。日々の利用可能量と配分の原則を公表し、医師と市民が見通しを持てるようにするか。あるいは殺到を恐れて公表しないか。'),
    [
      pick('open', 'n.dogs', T('公布劑量與分配原則，並說明低風險暴露為何可以等', 'Publish the doses and the rule, and explain why a low-risk exposure can wait', '量と配分原則を公表し、低リスク曝露がなぜ待てるのかを説明する'), { add: { calm: 2 } }),
      pick('quiet', 'n.dogs', T('不公布，以免搶打', 'Withhold it, to avoid a rush', '殺到を避けるため公表しない'), { add: { calm: -1 } }),
    ], { mood: 'tension' }),
    'n.dogs': scene(T(
      '動物端的核心工作：犬貓疫苗接種率。這是把人與野生動物疫源隔開的那道牆。\n\n偏鄉的犬隻、放養的狗、沒有飼主的流浪動物——牆上破洞最多的地方。',
      'On the animal side, the core work is dog and cat vaccination coverage. That is the wall between people and the wildlife reservoir.\n\nDogs in remote villages, free-roaming dogs, animals with no owner: that is where the wall has most holes.',
      '動物側の中心業務は、犬猫の予防接種率です。これが、人と野生動物の保有源を隔てる壁になります。\n\n山間の犬、放し飼いの犬、飼い主のいない動物。壁に穴が最も多いのは、そこです。'),
    [
      pick('outreach', 'd.cull', T('巡迴接種、下鄉、與地方獸醫及社區合作，免費或低價', 'Mobile clinics, village visits, work with local vets and communities, free or cheap', '巡回接種、山間部への出張、地元獣医と地域との連携、無料または低額で'), { add: { onehealth: 2, calm: 1 } }),
      pick('clinic', 'd.cull', T('請飼主自行帶往動物醫院', 'Ask owners to take their animals to a clinic', '飼い主に動物病院へ連れて行くよう求める')),
    ], { mood: 'tension', show: ['x.map'] }),
    'd.cull': deduce('single', T('有人主張大規模撲殺鼬獾，這在防疫上合理嗎？', 'Some call for a mass cull of ferret-badgers. Is that sound control?', 'イタチアナグマの大量駆除を求める声があります。防疫として妥当でしょうか。'), [
      ['cull', '合理：消滅宿主就消滅疾病', 'Sound: remove the host and you remove the disease', '妥当。宿主をなくせば病気もなくなる'],
      ['no', '不合理：撲殺會擾動族群、使動物遷移，反而可能擴大分布；且在生態與執行上皆不可行', 'Unsound: culling disturbs the population and disperses animals, which can widen the distribution; it is also ecologically and practically unworkable', '不適切。駆除は集団をかき乱して個体を分散させ、分布を広げうる。生態的にも実務的にも成り立たない'],
      ['maybe', '合理，只要只撲殺生病的個體', 'Sound, so long as only sick animals are culled', '病気の個体だけを駆除するなら妥当'],
    ], 'no', T(
      '野生動物疫源的控制，國際經驗靠的是口服疫苗餌劑、監測與家畜犬貓接種，不是撲殺。撲殺往往使動物四散，把病毒帶到原本沒有的地方；而且辨識「生病的個體」在野外幾乎做不到。',
      'International experience controls a wildlife reservoir with oral vaccine baits, surveillance and vaccination of domestic animals, not by culling. Culling tends to scatter animals and carry the virus where it was not; and recognising the sick ones in the field is barely possible.',
      '野生動物の保有源の制御は、国際的には経口ワクチン餌、監視、家庭動物への接種によって行われ、駆除によるのではありません。駆除は個体を散らし、ウイルスを未発生地へ運びがちです。また野外で「病気の個体」を見分けることはほぼ不可能です。'), 'n.human'),
    'n.human': scene(T(
      '整整這一年，沒有人類本土狂犬病病例。\n\n但有一群人暴露風險高：野生動物研究人員、動物收容與捕犬人員、獸醫、山區工作者。他們需要的是暴露前預防接種。',
      'Through the whole year there is no locally acquired human case.\n\nBut one group stands at higher risk: wildlife researchers, shelter and animal control staff, veterinarians, people who work in the hills. What they need is pre-exposure vaccination.',
      'この一年、ヒトの国内感染例は一件もありませんでした。\n\nしかし曝露リスクの高い集団があります。野生動物の研究者、収容施設と捕獲の担当者、獣医師、山間部で働く人々。彼らに必要なのは曝露前の予防接種です。'),
    [
      pick('pre', 'n.field', T('為高風險職業族群建立暴露前接種制度', 'Set up pre-exposure vaccination for the high-risk occupations', '高リスク職種に曝露前接種の制度を設ける'), { add: { onehealth: 1, calm: 1 } }),
      pick('later', 'n.field', T('等有病例再說', 'Wait until there is a case', '患者が出てから考える')),
    ]),
    'n.field': scene(T(
      '區管中心的同仁從山上回來，褲管都是泥。他說：那位被鼬獾咬到的阿伯，一開始不願意去打疫苗，說「牠只是咬一下」。我們陪他到衛生所，路上講了四十分鐘。\n\n他問：這算疫調嗎？\n\n你說：這就是疫調。',
      'A colleague from the regional centre comes back from the hills with mud to the knee. The old man bitten by the ferret-badger would not go for the vaccine at first, he says; it was only a nip. We walked him to the health station and talked for forty minutes on the way.\n\nHe asks: does that count as field investigation?\n\nYou say: that is exactly what it is.',
      '区管センターの同僚が、泥だらけの裾で山から戻ります。イタチアナグマに咬まれたご老人は、最初は接種を渋っていました。「ちょっと咬まれただけだ」と。保健所まで付き添い、道中四十分話しました、と彼は言います。\n\n彼が尋ねます。これも疫学調査に入るのでしょうか。\n\nあなたは答えます。それこそが疫学調査です。'),
    go('n.steady', T('把這類現場紀錄納入制度', 'Make records like this part of the system', 'こういう現場の記録を制度に組み込む'), { add: { calm: 1 } }), { mood: 'calm' }),
    'n.steady': scene(T(
      '一年後，鼬獾陽性個體累計數百隻，分布在中南部與東部山區；犬隻檢驗中只有極少數陽性；另有少數跨物種溢出（例如遭鼬獾咬傷的其他動物）。\n\n熱度退去，記者不再打電話。而病毒仍在山裡。',
      'A year on, several hundred ferret-badgers have tested positive, in the central, southern and eastern hills; among dogs tested, only a very few; and there have been a handful of spillovers into other species bitten by ferret-badgers.\n\nThe attention fades and the reporters stop calling. The virus is still in the hills.',
      '一年後、陽性のイタチアナグマは累計で数百頭に達し、中南部と東部の山地に分布していました。検査した犬のうち陽性はごくわずかで、イタチアナグマに咬まれた他の動物への種間伝播も数例ありました。\n\n関心は薄れ、記者からの電話も止みます。ウイルスは山に残ったままです。'),
    [
      pick('a', 'e.onehealth', T('寫年度建議', 'Write the year\'s recommendations', '年次の提言を書く'), { requires: [gte('onehealth', 4), gte('calm', 2)] }),
      pick('b', 'e.quiet', T('寫年度建議', 'Write the year\'s recommendations', '年次の提言を書く'), { requires: [gte('onehealth', 4), lt('calm', 2)] }),
      pick('b2', 'e.quiet', T('寫年度建議', 'Write the year\'s recommendations', '年次の提言を書く'), { requires: [lt('onehealth', 4), gte('calm', 2)] }),
      pick('c', 'e.gap', T('寫年度建議', 'Write the year\'s recommendations', '年次の提言を書く'), { requires: [lt('onehealth', 4), lt('calm', 2)] }),
    ], { mood: 'elegy', show: ['x.timeline'] }),
    'e.onehealth': ending('e.onehealth', 'bittersweet', T('一個健康', 'One Health', 'ワンヘルス'), T(
      '你們留下的不是一次成功的危機處理，是一組固定下來的機制：野生動物疾病監測與檢驗、犬貓接種率的逐鄉追蹤、人獸共通傳染病的跨部會會議、暴露後處置指引與疫苗調度、高風險職業的暴露前接種。\n\n幾年後，另一種來自動物的病原出現時，這套機制沒有從零開始。有人在會議上說：「上次狂犬病那份名單，還可以用。」',
      'What you leave is not a well-handled crisis but a set of standing arrangements: wildlife disease surveillance, dog and cat coverage tracked township by township, a standing cross-agency meeting on zoonoses, post-exposure guidance with vaccine allocation, and pre-exposure vaccination for high-risk work.\n\nYears later, when another pathogen from animals appears, none of this has to be built again. At the meeting somebody says: the list we made for rabies still works.',
      '残ったのは、うまく処理した一度の危機ではなく、定着した仕組みです。野生動物の疾病監視と検査、郷ごとに追跡する犬猫の接種率、人獣共通感染症に関する省庁横断の定例会議、曝露後対応の指針とワクチンの配分、高リスク職種への曝露前接種。\n\n数年後、別の動物由来病原体が現れたとき、これらを一から作る必要はありませんでした。会議で誰かが言います。狂犬病のときの名簿が、まだ使えます。'), [fx('oneHealth', 5), fx('trust', 3)]),
    'e.quiet': ending('e.quiet', 'bittersweet', T('山還在那裡', 'The Hills Are Still There', '山はそこにある'), T(
      '監測與接種做得紮實，但社會的理解沒有跟上。棄養潮過去了，恐懼留下來；山區的居民仍不確定自己該怕什麼。\n\n一個被誤解的風險，和一個沒被控制的風險，會造成同樣多的麻煩，只是種類不同。',
      'Surveillance and vaccination are solid, but public understanding does not keep up. The wave of abandonments passes and the fear remains; people in the hills are still unsure what they should be afraid of.\n\nA misunderstood risk and an uncontrolled risk cause about as much trouble, in different kinds.',
      '監視と接種は堅実に進みましたが、社会の理解は追いつきませんでした。遺棄の波は去り、恐れだけが残ります。山間部の住民は、何を恐れるべきか今も定かではありません。\n\n誤解されたリスクと、制御されていないリスクは、種類こそ違え、同じくらいの厄介を生みます。'), [fx('oneHealth', 3), fx('infodemic', 2)]),
    'e.gap': ending('e.gap', 'grim', T('牆上的洞', 'Holes in the Wall', '壁の穴'), T(
      '新聞熱度過去，跨部會會議愈開愈少，偏鄉犬隻接種率停在五成。野生動物監測因為「沒有病例」而縮編。\n\n狂犬病在人身上的致死率接近百分之百，而它唯一的好消息是：所有的預防手段都早就存在。失敗的理由從來不是沒有辦法，而是沒有繼續做。',
      'The news moves on, the joint meetings grow rarer, coverage in remote villages stops at half. Wildlife surveillance is cut back because there are no cases.\n\nHuman rabies is very nearly always fatal, and the one piece of good news about it is that every means of prevention already exists. The reason for failure is never that there is no method. It is that the work was not continued.',
      '報道の熱が引き、省庁横断の会議は間遠になり、山間部の犬の接種率は五割で止まります。野生動物の監視は「患者がいない」ことを理由に縮小されます。\n\nヒトの狂犬病は致死率がほぼ百パーセントです。唯一の朗報は、予防の手立てがすべてすでに存在することです。失敗の理由が手立ての欠如であったことはありません。続けなかっただけです。'), [fx('oneHealth', -4), fx('spilloverRisk', 3)]),
  },
  exhibits: {
    'x.risk': doc(T('風險輪廓（對外說明用）', 'The shape of the risk (for public explanation)', 'リスクの輪郭（対外説明用）'), T(
      '目前陽性動物以野生鼬獾為主，分布於部分山區。\n家中已完成疫苗接種、不放養的犬貓，風險極低；棄養反而增加流浪動物數量與風險。\n一般民眾在市區日常生活中的風險極低。\n風險較高者：在山區接觸野生動物者、動物收容與捕犬人員、獸醫、野生動物研究者。\n\n被任何哺乳動物抓咬：立即以肥皂與大量清水沖洗十五分鐘以上，盡速就醫評估，並盡可能提供動物資訊。',
      'Positive animals so far are chiefly wild ferret-badgers, in parts of the hill country.\nFor vaccinated pets kept at home the risk is very low; abandoning them raises the number of stray animals and the risk with it.\nFor the general public in towns, daily risk is very low.\nHigher risk: those who handle wildlife in the hills, shelter and animal control staff, veterinarians, wildlife researchers.\n\nBitten or scratched by any mammal: wash at once with soap and plenty of water for fifteen minutes or more, seek medical assessment promptly, and give what is known about the animal.',
      'これまでの陽性動物は主に野生のタイワンイタチアナグマで、一部の山地に分布しています。\n接種済みで屋内飼育の犬猫のリスクは極めて低く、遺棄はかえって放浪動物とリスクを増やします。\n市街地で暮らす一般の人の日常的なリスクは極めて低いものです。\nリスクが高いのは、山地で野生動物に接する人、収容・捕獲の担当者、獣医師、野生動物の研究者です。\n\n哺乳類に咬まれた・ひっかかれた場合：直ちに石けんと流水で十五分以上洗い、速やかに受診して評価を受け、動物について分かることを伝えてください。')),
    'x.pep': table(T('暴露分級與處置原則（教學用簡表）', 'Categories of exposure and what follows (teaching summary)', '曝露の区分と対応（教育用の要約）'),
      [T('分級', 'Category', '区分'), T('情形', 'Situation', '状況'), T('處置', 'Action', '対応')], [
        [T('I', 'I', 'I'), T('觸摸或餵食動物、完整皮膚被舔', 'Touching or feeding an animal; licking of intact skin', '動物に触れる・餌を与える、健常な皮膚をなめられる'), T('清潔即可', 'Washing suffices', '洗浄で足りる')],
        [T('II', 'II', 'II'), T('輕微抓傷、無出血的咬傷', 'Minor scratches or nibbling without bleeding', '軽度の掻傷、出血のない咬傷'), T('沖洗傷口並依風險評估接種疫苗', 'Wash and vaccinate according to risk assessment', '洗浄し、リスク評価に応じて接種')],
        [T('III', 'III', 'III'), T('穿透皮膚的咬傷、黏膜汙染、蝙蝠暴露', 'Bites through the skin, contamination of mucosa, bat exposure', '皮膚を貫く咬傷、粘膜の汚染、コウモリへの曝露'), T('沖洗、疫苗，並依指引評估免疫球蛋白', 'Wash, vaccinate, and assess immunoglobulin per guidance', '洗浄、接種、指針に沿って免疫グロブリンを検討')]],
      T('簡化自世界衛生組織分級，實際處置依當地主管機關最新指引。', 'Simplified from the WHO categories; actual management follows the current national guidance.', 'WHOの区分を簡略化したもの。実際の対応は各国の最新指針に従う。')),
    'x.map': map(T('陽性野生動物分布（示意）', 'Distribution of positive wildlife (schematic)', '陽性の野生動物の分布（模式）'), [23.6, 120.9], 160, [
      [23.7, 120.9, 'case', T('中部山區', 'Central hill country', '中部山地'), 120],
      [22.9, 120.6, 'case', T('南部山區', 'Southern hill country', '南部山地'), 95],
      [23.0, 121.1, 'case', T('東部山區', 'Eastern hill country', '東部山地'), 70],
      [25.03, 121.56, 'control', T('北部：未檢出', 'The north: none detected', '北部：検出なし')],
      [23.4, 120.5, 'source', T('鼬獾棲地與人居交界', 'Where ferret-badger habitat meets settlement', 'イタチアナグマの生息域と人の居住域の境')]]),
    'x.timeline': timeline(T('這一年', 'That year', 'その年'), [
      [T('2013 年 7 月', 'July 2013', '2013年7月'), T('三隻鼬獾檢出狂犬病病毒，公開發布', 'Rabies virus confirmed in three ferret-badgers and announced', '三頭のイタチアナグマから検出、公表')],
      [T('2013 年夏', 'Summer 2013', '2013年夏'), T('跨部會應變、犬貓加強接種、暴露後處置指引與疫苗調度', 'Joint response, intensified pet vaccination, post-exposure guidance and vaccine allocation', '省庁横断の対応、犬猫の強化接種、曝露後指針とワクチンの配分')],
      [T('2013–2014 年', '2013–2014', '2013〜2014年'), T('陽性鼬獾累計數百隻，另有少數跨物種溢出；犬隻陽性極少', 'Several hundred positive ferret-badgers and a few spillovers; positives in dogs very rare', '陽性のイタチアナグマは累計数百頭、種間伝播も数例。犬の陽性はごくまれ')],
      [T('其後', 'Since', 'その後'), T('野生動物監測與犬貓接種成為常態工作', 'Wildlife surveillance and pet vaccination become routine', '野生動物の監視と犬猫の接種が通常業務となる')]]),
  },
  debrief: {
    history: T(
      '2013 年 7 月，臺灣確認三隻鼬獾檢出狂犬病病毒，結束自 1961 年以來無動物狂犬病病例的紀錄（人的本土病例最後一例為 1959 年）。病毒基因分析顯示，臺灣鼬獾狂犬病毒自成一支、與鄰近地區病毒株分化已久，推論已在本地野生動物族群循環相當長時間。至 2014 年 12 月，累計陽性鼬獾逾四百隻，另有少數跨物種溢出個案與一隻錢鼠；大規模犬隻檢驗中陽性極少（在一項檢驗中 908 隻犬僅 1 隻陽性）。應變以跨部會合作、犬貓強化接種、野生動物監測、暴露後處置指引與疫苗調度為主。公開初期出現寵物棄養潮與疫苗門診擁擠，顯示風險溝通的重要性。',
      'In July 2013 Taiwan confirmed rabies virus in three ferret-badgers, ending a record of no animal rabies since 1961 (the last locally acquired human case was in 1959). Genetic analysis showed the Taiwan ferret-badger virus to be a distinct lineage, long diverged from strains in neighbouring regions, implying lengthy circulation in local wildlife. By December 2014 more than four hundred ferret-badgers had tested positive, with a few spillovers to other species and one shrew; positives among dogs were very rare (in one survey 1 of 908). The response combined cross-agency work, intensified vaccination of dogs and cats, wildlife surveillance, post-exposure guidance and vaccine allocation. The early days brought a wave of pet abandonment and crowded vaccination clinics, a lesson in risk communication.',
      '2013年7月、台湾は三頭のタイワンイタチアナグマから狂犬病ウイルスを確認し、1961年以来動物の発生がないという記録が途切れました（ヒトの国内感染最終例は1959年）。遺伝子解析では、台湾のイタチアナグマ由来ウイルスは独自系統で近隣地域の株と古く分岐しており、現地の野生動物内で長く循環していたと推定されます。2014年12月までに陽性のイタチアナグマは四百頭を超え、他種への伝播が数例、ジャコウネズミ一頭も確認されました。犬での陽性は極めてまれです（ある調査では908頭中1頭）。対応は省庁横断の連携、犬猫の強化接種、野生動物の監視、曝露後対応の指針とワクチンの配分を柱としました。公表直後にはペットの遺棄とワクチン外来の混雑が生じ、リスクコミュニケーションの重要性を示しました。'),
    lessons: [
      T('人獸共通傳染病需要動物端與人端同時處理；疫苗打在狗身上，保護的是人。', 'A zoonosis must be worked on both the animal and the human side. The vaccine goes into the dog and protects the person.', '人獣共通感染症は動物側と人側を同時に扱う必要があります。ワクチンは犬に打たれ、人を守ります。'),
      T('公布風險時要同時說清楚「誰不必擔心」，否則恐慌會製造新的風險（如棄養）。', 'When announcing a risk, say plainly who need not worry; otherwise panic creates new risks, such as abandoned animals.', 'リスクを公表するときは「心配の要らない人」も明示すべきです。さもないと不安が新たなリスク（遺棄など）を生みます。'),
      T('基因定序能回答「多久」與「從哪來」，而這個答案會改變整個策略。', 'Sequencing answers how long and from where, and that answer changes the whole strategy.', '塩基配列解析は「いつから」「どこから」に答え、その答えが戦略全体を変えます。'),
    ],
    sources: ['行政院農業委員會動植物防疫檢疫局與家畜衛生試驗所：2013 年鼬獾狂犬病疫情報告', 'Chiou HY et al. Molecular characterization of cryptically circulating rabies virus from ferret badgers, Taiwan. Emerg Infect Dis , 2014', '衛生福利部疾病管制署：狂犬病暴露後預防接種處置指引', 'WHO Expert Consultation on Rabies, third report (TRS 1012)'],
    dramatized: T(
      '玩家角色、對話與具體場景（收容所門口的狗、研究生重驗標本的細節）為創作或綜合。分布圖為示意。陽性動物累計數、犬隻陽性比例依公開報告，確切數字隨時間與統計口徑而異。暴露分級表為教學簡化版，臨床處置應依主管機關最新指引。',
      'The player, the dialogue and specific scenes (the dog at the shelter gate, the detail of a student retesting specimens) are invented or composite. The map is schematic. Cumulative positives and the proportion among dogs follow published reports and vary with date and definition. The exposure table is a teaching simplification; clinical management follows current official guidance.',
      'プレイヤー、会話、個々の場面（収容施設の門前の犬、大学院生が標本を再検査した経緯の細部）は創作または合成です。分布図は模式的です。陽性動物の累計や犬での陽性割合は公表資料によりますが、時期と集計の定義で変わります。曝露区分の表は教育用の簡略版であり、臨床対応は所管機関の最新指針に従ってください。'),
  },
};
