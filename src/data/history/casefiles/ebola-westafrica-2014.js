// Guinea / Sierra Leone / Liberia, 2014: three months unseen, then a city.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, doc, table, epi, links, timeline } from '../dsl.js';

export default {
  id: 'cf.ebola-westafrica-2014', kind: 'historical', structure: 'threshold',
  era: { year: 2014, place: T('幾內亞梅良杜', 'Meliandou, Guinea', 'ギニア・メリアンドゥ'), lat: 8.62, lon: -10.07 },
  title: T('三個月', 'Three Months', '三か月'),
  subtitle: T('2014–2016 年西非伊波拉', 'West Africa, 2014–2016', '2014〜2016年 西アフリカ'),
  teaser: T(
    '一個兩歲男孩在十二月死去。直到三月，世界才知道那是伊波拉。中間的三個月裡，病毒學會了怎麼在城市裡生活。',
    'A boy of two dies in December. The world learns it was Ebola in March. In the three months between, the virus learned to live in cities.',
    '二歳の男の子が十二月に亡くなりました。それがエボラだと世界が知るのは三月です。その間の三か月で、ウイルスは都市での生き方を覚えました。'),
  pov: T('區域應變團隊的流行病學家', 'Epidemiologist on a regional response team', '地域対応チームの疫学者'),
  difficulty: 5, minutes: 15, tags: ['ebola', 'delayed-detection', 'community-engagement', 'safe-burial', 'cross-border'],
  vars: { trust: 0, reach: 0 },
  start: 'n.late',
  nodes: {
    'n.late': scene(T(
      '2014 年 3 月。你在幾內亞東南部的森林區，手上是一份回溯病例表。最早的病例是去年十二月，一個兩歲男孩；接著是他的母親、姊姊、祖母。祖母的葬禮來了很多人。\n\n當地的衛生所通報過「致命腹瀉」。三個月來，沒有人想到伊波拉——這個區域從未發生過。',
      'March 2014. You are in the forest region of southeastern Guinea with a retrospective line list. The earliest case is a two-year-old boy in December, then his mother, his sister, his grandmother. Many people came to the grandmother\'s funeral.\n\nThe health post had reported "fatal diarrhoea". For three months nobody thought of Ebola. It had never occurred in this region.',
      '2014年3月。ギニア南東部の森林地帯で、あなたは遡及的な症例一覧を手にしています。最も古い症例は十二月の二歳の男児、次いで母、姉、祖母。祖母の葬儀には大勢が集まりました。\n\n保健所は「致死性の下痢」として報告していました。三か月のあいだ、誰もエボラを思い浮かべませんでした。この地域で発生したことがなかったからです。'),
    go('d.why'), { mood: 'crisis', show: ['x.chain'] }),
    'd.why': deduce('multi', T('為什麼三個月沒被發現？（可複選）', 'Why did three months pass unnoticed? (Select all that apply)', 'なぜ三か月も気づかれなかったのでしょうか（複数選択）。'), [
      ['geo', '過去的疫情都在中非，臨床醫師沒有把它列入鑑別診斷', 'Previous outbreaks were in central Africa; clinicians did not have it on the list', '過去の流行は中部アフリカで、臨床医の鑑別診断に入っていなかった'],
      ['sym', '早期症狀像瘧疾、傷寒與腸胃炎', 'Early symptoms resemble malaria, typhoid and gastroenteritis', '初期症状はマラリア、腸チフス、胃腸炎に似ている'],
      ['sys', '衛生體系薄弱，通報與檢驗能力不足', 'Weak health systems with little reporting or laboratory capacity', '保健システムが脆弱で、報告・検査の能力が乏しい'],
      ['blame', '居民故意隱瞞', 'People deliberately concealed it', '住民が意図的に隠していた'],
    ], ['geo', 'sym', 'sys'], T(
      '「這裡不會有」是一種診斷盲點。7-1-7 的目標就是為了對抗它：7 天內察覺、1 天內通報、7 天內完成初期應變。這次，第一步花了大約 90 天。',
      '"It does not happen here" is a diagnostic blind spot. The 7-1-7 target exists to fight it: detect within 7 days, notify within 1, mount an early response within 7. Here the first step took about 90.',
      '「ここでは起きない」は診断上の盲点です。7-1-7の目標はこれに対抗するためのものです。7日以内に探知し、1日以内に通報し、7日以内に初動対応を完了する。今回、最初の段階に約90日を要しました。'), 'n.spread'),
    'n.spread': scene(T(
      '病毒已經不在森林裡了。這一帶的人每天跨越三國邊界去市集、看病、奔喪。首都的大型醫院開始出現發燒的轉診病人。\n\n你的應變計畫是按村莊寫的。',
      'The virus is no longer in the forest. People here cross three national borders every day for markets, for treatment, for funerals. Big hospitals in the capitals are seeing febrile patients sent up from the districts.\n\nYour response plan was written for villages.',
      'ウイルスはもう森の中にいません。この地域の人々は、市場へ、治療へ、葬儀へと、毎日三か国の国境を越えます。首都の大病院にも、地方から送られてきた発熱患者が現れ始めました。\n\nあなたの対応計画は、村を想定して書かれたものです。'),
    [
      pick('cross', 'n.burial', T('與鄰國共用同一張病例資料庫與同一套病例定義', 'Share one case database and one case definition with the neighbouring countries', '隣国と同一の症例データベースと症例定義を共有する'), { add: { reach: 2 } }),
      pick('own', 'n.burial', T('先顧好本國，資料日後再整合', 'Secure your own country first and reconcile the data later', 'まず自国を固め、データの統合は後回しにする')),
    ], { mood: 'crisis', show: ['x.curve'] }),
    'n.burial': scene(T(
      '一場葬禮可能產生數十例感染。遺體在死亡時病毒量最高，而當地習俗要由家人親手清洗、觸碰、告別。\n\n最初的安全埋葬隊穿著全身防護衣，把遺體裝進屍袋，裝上卡車，有時沒有告知埋葬地點。',
      'A single funeral can generate dozens of infections. Viral load is highest at death, and custom requires the family to wash, touch and take leave of the body.\n\nThe first safe-burial teams came in full protective suits, zipped the body into a bag, loaded it onto a truck and sometimes did not say where the grave would be.',
      '一度の葬儀が数十人の感染を生むことがあります。ウイルス量は死亡時に最も高く、一方で慣習では家族が遺体を洗い、触れ、別れを告げます。\n\n最初の安全埋葬班は全身防護服で現れ、遺体を納体袋に入れ、トラックに載せ、埋葬場所を伝えないこともありました。'),
    [
      pick('dignified', 'n.rumor', T('與宗教領袖、家屬共同設計「安全且有尊嚴」的流程：家屬可觀禮、祈禱、知道墓地位置', 'Design safe and dignified burial with religious leaders and families: they may witness, pray and know the grave', '宗教指導者と家族とともに「安全かつ尊厳ある埋葬」を設計する。立ち会い、祈り、墓所を知ることができるようにする'), { add: { trust: 3 } }),
      pick('enforce', 'n.rumor', T('以法規強制安全埋葬，違者究責', 'Make safe burial compulsory by law and hold violators to account', '法令で安全埋葬を義務づけ、違反者の責任を問う'), { add: { trust: -2 } }),
    ], { mood: 'elegy' }),
    'n.rumor': scene(T(
      '有村子傳說，治療中心是用來取器官的，因為進去的人沒有再出來。確實，早期的致死率很高，而且家屬看不見裡面。\n\n一支團隊在鄰國被憤怒的村民攻擊，有人遇害。',
      'In some villages it is said that the treatment centres take organs, because people who go in do not come out. It is true that early mortality was high and that families could not see inside.\n\nIn a neighbouring country an outreach team is attacked by angry villagers and members of it are killed.',
      '治療センターは臓器を取るためのものだ、という噂が流れた村があります。入った人が出てこないからです。実際、初期の致死率は高く、家族は中を見ることができませんでした。\n\n隣国では、啓発に入った班が怒った村人に襲われ、命を落とした人も出ました。'),
    [
      pick('window', 'n.border', T('治療中心加裝透明隔板與探視區，讓家屬看得見病人', 'Put transparent panels and a visitors\' area into the treatment centres so families can see the patients', '治療センターに透明の仕切りと面会区画を設け、家族が患者を見られるようにする'), { add: { trust: 2 } }),
      pick('survivor', 'n.border', T('聘請康復者擔任照顧者與說明員', 'Employ survivors as carers and as the people who explain', '回復者を介助者・説明役として雇用する'), { add: { trust: 2, reach: 1 } }),
      pick('police', 'n.border', T('以警力護送團隊進村', 'Escort the teams into the villages with police', '警察の護衛をつけて村に入る'), { add: { trust: -3 } }),
    ], { mood: 'crisis' }),
    'n.border': scene(T(
      '一位病人在邊境另一側的診所被發現，他是三週前某個病例的接觸者，名字在對面的名單上，卻不在你的名單上。兩國的欄位格式不同：一邊寫村名，一邊寫行政區編號。\n\n有人花了兩個晚上，把兩份名單手工對起來。',
      'A patient turns up at a clinic on the other side of the border. He was a contact of a case three weeks ago; his name is on their list and not on yours. The two countries use different fields: one records the village, the other an administrative code.\n\nSomebody spends two nights matching the lists by hand.',
      '国境の向こう側の診療所で、一人の患者が見つかりました。三週間前の症例の接触者で、名前は先方の名簿にはあるのに、こちらの名簿にはありません。二国で記入項目が違い、一方は村名、もう一方は行政区コードを記録していました。\n\n誰かが二晩かけて、二つの名簿を手作業で突き合わせました。'),
    [
      pick('joint', 'n.joint', T('提議設聯合追蹤小組：兩國共用一份名單與一套欄位', 'Propose a joint tracing cell: one list and one set of fields for both countries', '合同の追跡班を提案する。両国で一つの名簿と一つの記入様式を使う'), { requires: [gte('trust', 3)], hint: T('只有在雙方的社區都還願意報告的時候，這件事才做得成', 'This can only be built while the communities on both sides are still willing to report', '双方の地域がまだ報告してくれる間にだけ、これは成り立ちます') }),
      pick('crosswalk', 'n.cases', T('把手工對照表發給所有隊伍', 'Send the hand-made crosswalk to every team', '手作業の対応表を全班に配る'), { add: { reach: 1 } }),
    ], { mood: 'tension' }),
    'n.joint': scene(T(
      '聯合小組在邊境的一間小學裡成立：兩國的疫調人員坐同一張桌子，用同一份表格，每天晚上交換名單。\n\n第一週就發現十一個「兩邊都有、但兩邊都沒追到」的名字。沒有新的器材，也沒有新的經費——只是兩份名單終於用同一種寫法。',
      'The joint cell is set up in a primary school at the border: investigators from both countries at one table, one form, lists exchanged each evening.\n\nIn the first week it finds eleven names that both sides had and neither had followed. No new equipment, no new money — only two lists finally written the same way.',
      '合同班は国境の小学校に置かれました。両国の調査員が一つの机に着き、同じ様式を使い、毎晩名簿を交換します。\n\n最初の一週間で、双方が持っていながら双方とも追えていなかった十一の名前が見つかります。新しい機材も、新しい予算もありません。ただ、二つの名簿がようやく同じ書き方になっただけです。'),
    go('n.cases', T('繼續', 'Continue', '続ける'), { add: { reach: 2, trust: 1 } }), { mood: 'tension' }),
    'n.cases': scene(T(
      '八月，病例數在三國同時指數上升，治療床位不足，救護車排隊等待空床，有些病人在車上過世。\n\n有人建議：床不夠就不要再蓋了，改成教家庭如何在家隔離、如何取用防護物資。',
      'In August, cases rise exponentially in all three countries. There are not enough beds; ambulances queue for a space and some patients die in them.\n\nSomeone proposes that, instead of building beds that will never be enough, teams should teach households how to isolate at home and supply them with protective materials.',
      '八月、三か国で同時に患者が指数関数的に増えます。治療用のベッドは足りず、救急車は空きを待って列をつくり、その中で亡くなる患者もいました。\n\n誰かが提案します。足りないベッドを建て続けるより、家庭での隔離の仕方を教え、防護用品を配るべきではないか、と。'),
    go('d.beds'), { mood: 'crisis' }),
    'd.beds': deduce('single', T('在床位嚴重不足時，下列哪一種取捨最站得住腳？', 'With beds far short of need, which trade-off is most defensible?', 'ベッドが大きく不足する状況で、最も妥当な判断はどれでしょうか。'), [
      ['waitbeds', '集中所有資源蓋大型治療中心，其他暫緩', 'Put everything into large treatment centres and postpone the rest', '大型治療センターにすべての資源を集中し、ほかは後回しにする'],
      ['both', '同時擴充社區照護單位與家戶防護，先切斷傳播，再求治療', 'Expand community care units and household protection alongside, breaking transmission while treatment catches up', '地域ケア拠点と家庭での防護を並行して広げ、治療の整備を待たずに伝播を断つ'],
      ['nothing', '承認失控，撤離國際團隊', 'Accept that it is out of control and withdraw international teams', '制御不能と認め、国際チームを撤収させる'],
    ], 'both', T(
      '大型中心從動工到收治需要數週，而傳播以天計算。社區照護單位、安全埋葬與家戶防護可望更快降低傳染數，再由治療中心提升存活率。兩者缺一，疫情就不會轉彎。',
      'A large centre takes weeks from ground-breaking to admission; transmission is measured in days. Community care units, safe burial and household protection can bring the reproduction number down sooner, while treatment centres raise survival. Without both, the curve does not turn.',
      '大型センターは着工から受け入れまで数週間かかりますが、伝播は日単位で進みます。地域ケア拠点、安全な埋葬、家庭での防護は再生産数をより早く下げうる一方、治療センターは生存率を高めます。どちらを欠いても、曲線は曲がりません。'), 'n.decline'),
    'n.decline': scene(T(
      '十二月起，曲線開始下彎。多數分析認為，社區行為改變——改變葬禮方式、更早送醫、鄰里自主監測——的貢獻不亞於外來的床位與物資。\n\n但只剩幾條鏈時，最難的部分才開始。',
      'From December the curve bends down. Most analyses credit changes in community behaviour, in funerals, in how early people came forward, in neighbourhood watchfulness, as much as the beds and supplies flown in.\n\nBut when only a few chains are left, the hardest part begins.',
      '十二月から曲線が下を向き始めます。多くの分析は、葬儀のやり方、受診の早さ、近隣での見守りといった地域の行動の変化が、外から運ばれたベッドや物資に劣らず寄与したと評価しています。\n\nしかし、残る鎖がわずかになってからが、最も難しいのです。'),
    [
      pick('vax', 'n.ring', T('加入環狀疫苗試驗：為每個病例的接觸者與接觸者的接觸者接種', 'Join the ring vaccination trial: vaccinate the contacts of each case, and their contacts', 'リング接種試験に参加する。各症例の接触者と、その接触者に接種する'), { add: { reach: 2 } }),
      pick('classic', 'n.ring', T('只用傳統方法：追蹤、隔離、埋葬', 'Stay with tracing, isolation and burial alone', '従来の手法のみ。追跡、隔離、埋葬で進める')),
    ], { mood: 'hope', show: ['x.timeline'] }),
    'n.ring': scene(T(
      '最後一條鏈卡在一個小鎮。你們數到第四十天，然後出現一例：一位年輕母親，先生幾個月前康復出院。\n\n實驗室比對序列，與數月前的株幾乎相同。',
      'The last chain is stuck in a small town. You have counted to day forty when a case appears: a young mother whose husband recovered and was discharged months ago.\n\nSequencing shows the virus is nearly identical to a strain from months before.',
      '最後の鎖が、ある小さな町で止まっていました。四十日目を数えたところで一例が出ます。若い母親で、夫は数か月前に回復して退院していました。\n\n配列を比較すると、数か月前の株とほぼ同一でした。'),
    go('d.persist'), { mood: 'tension' }),
    'd.persist': deduce('single', T('序列幾乎相同，這代表什麼？', 'What does a nearly identical sequence mean?', 'ほぼ同一の配列は、何を意味するでしょうか。'), [
      ['new', '又有一次新的動物溢出', 'Another spillover from animals', '動物からの新たな溢出感染'],
      ['persist', '病毒在康復者體內某些部位持續存在，數月後仍可能傳播', 'The virus persisted in a survivor in a privileged site and could still be passed on months later', 'ウイルスが回復者の体内の一部に残存し、数か月後も伝播しうる'],
      ['lab', '實驗室污染', 'Laboratory contamination', '検査室での汚染'],
    ], 'persist', T(
      '伊波拉病毒可在精液等部位持續存在數月。此後的照護方案納入康復者門診、檢驗與衛教，並且必須在不污名化的前提下進行——康復者已經失去太多。',
      'Ebola virus can persist for months in semen and other privileged sites. Survivor clinics, testing and counselling became part of care afterwards, and had to be done without stigma. Survivors had already lost enough.',
      'エボラウイルスは精液など一部の部位に数か月残存することがあります。その後の対応には回復者外来、検査、相談が組み込まれました。しかも、烙印を押さない形で行う必要があります。回復者はすでに多くを失っているからです。'), 'n.end'),
    'n.end': scene(T(
      '最後一位病人出院，開始數四十二天。這是兩個最長潛伏期。\n\n你在白板上畫了四十二個方格。',
      'The last patient is discharged and the count to forty-two days begins: twice the longest incubation period.\n\nYou draw forty-two squares on the whiteboard.',
      '最後の患者が退院し、四十二日間の計算が始まります。最長潜伏期間の二倍です。\n\nあなたはホワイトボードに四十二個のマス目を描きました。'),
    [
      pick('a', 'e.zero', T('畫掉第一格', 'Cross off the first square', '最初のマスを消す'), { requires: [gte('trust', 4), gte('reach', 2)] }),
      pick('b', 'e.long', T('畫掉第一格', 'Cross off the first square', '最初のマスを消す'), { requires: [gte('trust', 0), lt('trust', 4)] }),
      pick('b2', 'e.long', T('畫掉第一格', 'Cross off the first square', '最初のマスを消す'), { requires: [gte('trust', 4), lt('reach', 2)] }),
      pick('c', 'e.collapse', T('畫掉第一格', 'Cross off the first square', '最初のマスを消す'), { requires: [lt('trust', 0)] }),
    ], { mood: 'hope' }),
    'e.zero': ending('e.zero', 'bittersweet', T('四十二格', 'Forty-two Squares', '四十二のマス'), T(
      '兩萬八千多人感染，一萬一千多人死亡，其中包括五百多名醫護人員——在醫師本就稀少的國家。\n\n疫情結束的那天，鎮上的婦女會唱歌到深夜。隔天早上，她們之中有人繼續做康復者訪視員，因為孤兒要有人照顧，而康復者是唯一不怕的人。',
      'More than 28,000 infected and over 11,000 dead, among them more than five hundred health workers, in countries that had few doctors to begin with.\n\nOn the day it ends the women of the town sing late into the night. The next morning some of them go back to work as survivor visitors, because the orphans need somebody, and survivors are the only people who are not afraid.',
      '感染者は二万八千人を超え、死者は一万一千人以上。その中には五百人を超える医療従事者が含まれます。もともと医師の少ない国々でのことです。\n\n終息の日、町の女性たちは夜更けまで歌いました。翌朝、何人かは回復者訪問員の仕事に戻ります。孤児には誰かが必要で、そして回復者だけが恐れずにいられるからです。'), [fx('trust', 6), fx('communityEngagement', 5)]),
    'e.long': ending('e.long', 'grim', T('數不完的四十二天', 'Forty-two Days, Again', '終わらない四十二日'), T(
      '三國之間先後四次宣布結束，又四次重新開始：有時是跨境的一條鏈，有時是康復者體內殘存的病毒。每一次重啟都要重新找回志工、重新募款、重新取得信任。\n\n最後它確實結束了。只是沒有人記得是哪一天。',
      'Between the three countries the end is declared four times and begins again four times: sometimes a chain across a border, sometimes virus persisting in a survivor. Each restart means finding the volunteers again, raising the money again, earning the trust again.\n\nIn the end it does finish. Nobody remembers the date.',
      '三か国では終息宣言が四度出され、四度やり直されました。国境をまたぐ一本の鎖のこともあれば、回復者の体内に残ったウイルスのこともあります。再開のたびに、志願者を集め直し、資金を募り直し、信頼を得直さねばなりません。\n\n最後には確かに終わりました。ただ、それが何日だったかを覚えている人はいません。'), [fx('communityEngagement', 1), fx('responseDurationDays', 180)]),
    'e.collapse': ending('e.collapse', 'catastrophic', T('比病毒更快的東西', 'Faster Than the Virus', 'ウイルスより速いもの'), T(
      '謠言比救護車快。病人躲起來，葬禮回到夜裡，治療中心空著床位，門外卻有人死去。醫院因醫護感染而一間間關閉，死於瘧疾、難產與結核的人，比死於伊波拉的還多。\n\n疫情的規模不只由病毒決定，也由人願不願意走進那扇門決定。',
      'Rumour outruns the ambulance. The sick hide, funerals return to the night, beds stand empty while people die outside the gate. Hospitals close one by one as their staff fall ill, and more people die of malaria, childbirth and tuberculosis than of Ebola.\n\nThe size of an epidemic is not set by the virus alone. It is also set by whether people will walk through that door.',
      '噂は救急車より速く広がります。病人は隠れ、葬儀は再び夜に行われ、治療センターのベッドは空いたまま、門の外で人が亡くなります。職員の感染で病院が次々に閉鎖され、マラリアや出産、結核で亡くなる人がエボラの死者を上回りました。\n\n流行の規模はウイルスだけが決めるのではありません。人がその扉をくぐる気になるかどうかも、同じように決めるのです。'), [fx('trust', -8), fx('excessMortality', 5)]),
  },
  exhibits: {
    'x.chain': links(T('最初的家族傳播鏈（依回溯調查重建）', 'The first family chain (retrospective reconstruction)', '最初の家族内伝播鎖（遡及調査による再構成）'), [
      ['idx', 'case', T('兩歲男童（2013 年 12 月）', 'Boy aged two (December 2013)', '二歳の男児（2013年12月）')], ['mum', 'case', T('母親', 'Mother', '母')],
      ['sis', 'case', T('姊姊', 'Sister', '姉')], ['gm', 'case', T('祖母', 'Grandmother', '祖母')], ['fun', 'event', T('葬禮', 'Funeral', '葬儀')],
      ['hw', 'case', T('照顧者與衛生所人員', 'Carers and health post staff', '介護者・保健所職員')], ['vill', 'place', T('鄰近村莊', 'Neighbouring villages', '近隣の村')]],
    [['idx', 'mum'], ['idx', 'sis'], ['mum', 'gm'], ['gm', 'fun'], ['fun', 'vill'], ['fun', 'hw'], ['hw', 'vill']]),
    'x.curve': epi(T('三國每週通報病例（示意）', 'Weekly reported cases, three countries (illustrative)', '三か国の週別報告症例数（模式）'), 'week', '2014-03-23', [
      12, 30, 45, 38, 25, 20, 28, 55, 120, 260, 450, 700, 980, 1100, 950, 760, 540, 380, 260, 170, 110, 70, 45, 30, 20, 12, 8, 5], [
      [0, T('WHO 接獲通報', 'WHO notified', 'WHOへの通報')], [12, T('宣布國際關注公共衛生緊急事件', 'PHEIC declared', 'PHEICの宣言')], [17, T('社區照護與安全埋葬覆蓋擴大', 'Community care and safe burial scale up', '地域ケアと安全な埋葬の拡大')]]),
    'x.timeline': timeline(T('關鍵時點', 'Key moments', '主な節目'), [
      [T('2013 年 12 月', 'December 2013', '2013年12月'), T('首例發病（事後回溯確認）', 'First case (established retrospectively)', '初発例（事後の遡及で確認）')],
      [T('2014 年 3 月 23 日', '23 March 2014', '2014年3月23日'), T('WHO 接獲通報，證實為伊波拉', 'WHO notified; Ebola confirmed', 'WHOへ通報、エボラと確認')],
      [T('2014 年 8 月 8 日', '8 August 2014', '2014年8月8日'), T('宣布國際關注公共衛生緊急事件', 'Public health emergency of international concern declared', '国際的に懸念される公衆衛生上の緊急事態を宣言')],
      [T('2015 年', '2015', '2015年'), T('環狀接種試驗顯示疫苗高度有效', 'Ring vaccination trial shows high efficacy', 'リング接種試験で高い有効性を確認')],
      [T('2016 年 6 月', 'June 2016', '2016年6月'), T('最後一國宣布疫情結束', 'The last country declares the outbreak over', '最後の国が終息を宣言')]]),
  },
  debrief: {
    history: T(
      '2013 年 12 月幾內亞梅良杜村出現首例，2014 年 3 月 23 日幾內亞通報 WHO 並確認為伊波拉病毒。疫情擴散至獅子山、賴比瑞亞及數個輸出國，WHO 於 8 月 8 日宣布國際關注公共衛生緊急事件。累計通報逾 28,600 例、逾 11,300 死（實際數字應更高）；超過 500 名醫護人員死亡。rVSV-ZEBOV 疫苗的環狀接種試驗在幾內亞顯示高度保護力。疫情也造成瘧疾、產科與疫苗接種等常規服務中斷的間接死亡。',
      'The first case occurred in Meliandou, Guinea, in December 2013; Guinea notified WHO on 23 March 2014 and Ebola was confirmed. The epidemic spread to Sierra Leone and Liberia and to several exporting countries, and WHO declared a public health emergency of international concern on 8 August 2014. More than 28,600 cases and over 11,300 deaths were reported, certainly undercounts, with over 500 health worker deaths. A ring vaccination trial in Guinea showed the rVSV-ZEBOV vaccine to be highly protective. Interruption of routine malaria, maternity and immunisation services caused further indirect deaths.',
      '最初の症例は2013年12月、ギニアのメリアンドゥ村で発生し、ギニアは2014年3月23日にWHOへ通報、エボラと確認されました。流行はシエラレオネ、リベリア、さらに複数の輸出先国に広がり、WHOは8月8日に国際的に懸念される公衆衛生上の緊急事態を宣言します。報告は28,600例超、死亡11,300人超（実数はさらに多いとみられます）、医療従事者の死亡は500人を超えました。ギニアでのリング接種試験では、rVSV-ZEBOVワクチンの高い予防効果が示されています。マラリア、産科、予防接種など通常医療の中断による間接的な死亡も生じました。'),
    lessons: [
      T('「這裡不會有」是最昂貴的診斷假設；7-1-7 的目的就是縮短那三個月。', '"It does not happen here" is the most expensive assumption in medicine. The 7-1-7 target exists to shorten those three months.', '「ここでは起きない」は最も高くつく前提です。7-1-7の目標は、あの三か月を縮めるためにあります。'),
      T('安全且有尊嚴的埋葬，是防疫措施，也是喪禮；兩者缺一都會失敗。', 'Safe and dignified burial must be both a control measure and a funeral. Drop either half and it fails.', '安全で尊厳ある埋葬は、対策であると同時に葬儀でもあります。どちらを欠いても失敗します。'),
      T('康復者既是傳播風險的一環，也是最有力的照顧者與說服者，兩者都要正視。', 'Survivors are both part of the residual risk and the most persuasive carers. Both facts deserve respect.', '回復者は残存リスクの一部であると同時に、最も説得力のある介助者でもあります。どちらの事実も軽んじてはなりません。'),
    ],
    sources: ['WHO. Ebola Situation Reports and final summary, 2016', 'Baize S et al. N Engl J Med, 2014', 'WHO Ebola Response Team. N Engl J Med, 2014', 'Henao-Restrepo AM et al. Lancet, 2017 (Ebola ça Suffit)', 'Nielsen CF et al. MMWR, 2015 (safe burial)', 'Frieden TR et al. BMJ Glob Health 2021 (7-1-7)'],
    dramatized: T(
      '曲線為示意重建，非官方週報數值。玩家角色、村莊場景與個別病人為虛構綜合；對團隊的攻擊事件取材自真實發生的事件類型，未對應特定地點。各國疫情時間並不同步，遊戲中壓縮為單一時間線。',
      'The curve is an illustrative reconstruction, not official weekly figures. The player, the village scenes and individual patients are composites. The attack on a team reflects events that really occurred but is not tied to a specific place. The three countries\' epidemics were not synchronous; the game compresses them into one timeline.',
      '曲線は模式的な再構成で、公式の週報の数値ではありません。プレイヤー、村の場面、個々の患者は合成です。チームへの襲撃は実際に起きた類型に基づきますが、特定の場所を指すものではありません。三か国の流行は同期しておらず、ゲームでは一本の時間軸に圧縮しています。'),
  },
};
