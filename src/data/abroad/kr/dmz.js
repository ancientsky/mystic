// Korea 3 — 철책 / The Fence.
// One Health in the border counties: African swine fever in wild boar (an animal disease that does not infect people)
// collides with a fictional tick-borne fever that does. Three ministries, one army, one fence.
// Fictional: Imjin fever virus (IJFV), Haean county, the Dure pig cooperative. No real person or company is named.
import { author, C, L, scenario, caseFile, xTable } from '../shared-a.js';

const { E, END, MOD, events, id } = author('kr', 'dmz');

// ---- Act 1: 멧돼지 / The boar ----------------------------------------------------------------------------------------
E('e01', 1, 'phc', { tags: 'signal one-health', major: 1 },
  ['搜索隊的發燒', 'Fever in the search team', '捜索隊の発熱'],
  ['江原道海安郡。為了防堵非洲豬瘟，郡公所僱用獵人與居民組成搜索隊，進山找野豬屍體。五月，隊上三個人高燒、血小板下降，一人病危。保健所長翻了翻紀錄：三個人上週抬過同一頭野豬。',
    'Haean county, Gangwon. To hold back African swine fever the county pays hunters and residents to search the hills for wild boar carcasses. In May three of a team have high fever and falling platelets, and one is critical. The health centre director reads back through the records: last week all three carried the same boar.',
    '江原道の海安郡。アフリカ豚熱を食い止めるため、郡は猟師と住民を雇って捜索隊を組み、山でイノシシの死骸を探しています。五月、隊員三人が高熱と血小板の減少を起こし、一人は重体です。保健所長が記録をめくります。三人は先週、同じイノシシを運んでいました。'],
  [C('both', ['通報疾病管理廳，同時通知環境部與農林畜產食品部', 'Report to the KDCA and tell the environment and agriculture ministries at the same time', '疾病管理庁に報告し、同時に環境部と農林畜産食品部に知らせる'], ['三通電話，三種回答', 'Three telephone calls and three different answers', '電話三本、返事は三通り'], 'm.coord+5 ho.delay+2 ho.intel+1 sim.ascertain+.05 f.three_calls', { cost: [0, 1] }),
    C('kdca', ['只通報疾病管理廳', 'Report to the KDCA only', '疾病管理庁にだけ報告する'], ['搜索隊明天照常上山', 'The search team goes up as usual tomorrow', '捜索隊は明日も通常どおり山に入る'], 'ho.delay+1 seed+6'),
    C('sfts', ['當作一般的蜱媒病處理', 'Treat it as the usual tick-borne fever', '通常のマダニ媒介感染症として扱う'], ['每年都有幾例。只是三個人同時，沒有發生過', 'There are a few every year. Three at once has not happened before', '毎年数例はある。三人同時は、これまでなかった'], 'seed+12 ho.delay-1 cred-.02')]);

E('e02', 1, 'kdca', { tags: 'lab science comms' },
  ['不是豬瘟', 'It is not swine fever', '豚熱ではない'],
  ['檢驗結果：一種新的蜱媒病毒，暫名臨津熱病毒。野豬身上的蜱帶著它。非洲豬瘟不會感染人，這一點沒有變。但明天的新聞標題，會把兩件事寫成一件。',
    'The laboratory result: a new tick-borne virus, provisionally Imjin fever virus. The ticks on the boar carry it. African swine fever does not infect people, and that has not changed. Tomorrow\'s headlines will make the two things one.',
    '検査の結果、新しいマダニ媒介ウイルスが見つかりました。仮の名前は臨津熱ウイルス。イノシシに付いたマダニが持っています。アフリカ豚熱は人に感染しません。その点は変わっていません。それでも明日の見出しは、二つを一つにして書くでしょう。'],
  [C('joint', ['三部會聯合記者會：兩種病、兩種宿主、一種蜱，各說清楚', 'A joint briefing by three ministries: two diseases, two hosts and one tick, each explained in turn', '三つの部の合同会見を開く。二つの病気、二つの宿主、一種のマダニを、順に説明する'], ['圖卡畫了四個版本才定案', 'The explanatory card goes through four versions', '説明の図は四回描き直して、ようやく決まった'], 'trust+.04 info-.05 m.coord+4 cred+.02 econ+.003', { cost: [1, 2] }),
    C('kdca', ['由疾病管理廳單獨說明人的疾病', 'The KDCA explains the human disease by itself', '疾病管理庁が、人の病気についてだけ単独で説明する'], ['豬肉價格隔天跌了一成八', 'Pork prices fall eighteen per cent next day', '翌日、豚肉の価格は十八％下がった'], 'trust+.01 info+.03 econ-.006'),
    C('quiet', ['暫不公布，等更多資料', 'Hold it back for more data', 'データがそろうまで公表を控える'], ['獵人的群組已經在傳', 'It is already going round the hunters\' chat', '猟師のグループチャットでは、もう広まっている'], 'trust-.04 info+.06 cred-.03')]);

E('e03', 1, 'me', { tags: 'workers ppe one-health', major: 1 },
  ['抬屍體的人', 'The people who carry carcasses', '死骸を運ぶ人たち'],
  ['搜索隊按件計酬，找到一頭野豬屍體二十萬韓元，多數是六十歲以上的居民。環境部給的裝備是為了防豬瘟外帶設計的：雨鞋、手套、消毒噴霧。沒有防蜱的東西，因為豬瘟不靠蜱傳人。',
    'Searchers are paid by the piece, 200,000 won a carcass, and most are residents over sixty. The environment ministry\'s kit was designed to stop swine fever being carried out: boots, gloves, disinfectant spray. Nothing for ticks, because swine fever does not reach people that way.',
    '捜索隊の報酬は出来高制で、イノシシの死骸一頭につき二十万ウォン。多くは六十歳を超えた住民です。環境部が配る装備は、豚熱を外に持ち出さないためのものです。長靴、手袋、消毒スプレー。マダニよけはありません。豚熱はマダニで人にうつらないからです。'],
  [C('pause', ['暫停人工搜索一週，換發防蜱裝備並訓練，期間日薪照付', 'Stop manual searches for a week, issue tick protection and train, and pay day wages meanwhile', '人による捜索を一週間止め、マダニ対策の装備を配って研修を行う。その間も日当は払う'], ['那一週，豬瘟往南推進了四公里', 'In that week swine fever moves four kilometres south', 'その一週間で、豚熱は四キロ南へ進んだ'], 'sim.source+2 trust+.03 m.coord-2 ho.seed-1 f.searchers_protected', { cost: [5, 1] }),
    C('gear', ['不暫停，裝備隨到隨發', 'Do not stop: hand out kit as it arrives', '止めずに、装備が届きしだい配る'], ['裝備第九天才到齊', 'The kit is complete on day nine', '装備がそろったのは九日目だった'], 'sim.source+1 seed+8'),
    C('drone', ['改用無人機與搜索犬', 'Switch to drones and search dogs', 'ドローンと探索犬に切り替える'], ['找得到屍體；還是要有人去抬', 'They find the carcass. Somebody still has to carry it', '死骸は見つかる。運ぶのは、やはり人だ'], 'sim.source+1 m.front+3', { cost: [8, 0] })]);

E('e04', 1, 'mafra', { tags: 'livestock economy one-health' },
  ['養豬場的柵欄', 'The fence round the pig farm', '養豚場の柵'],
  ['農林畜產食品部的目標只有一個：不讓豬瘟進到養豬場。他們要求加速清除野豬。杜雷養豬合作社的理事長說：「人的病是你們的事。我們三百戶，倒一戶就是全部撲殺。」',
    'The agriculture ministry has one aim: keep swine fever out of the pig farms. It wants the boar cleared faster. The chairman of the Dure pig cooperative says: "The human disease is your affair. We are three hundred farms, and one outbreak means every pig is culled."',
    '農林畜産食品部の目標は一つ。豚熱を養豚場に入れないことです。イノシシの駆除を急ぐよう求めています。ドゥレ養豚協同組合の理事長は言います。「人の病気はそちらの話です。うちは三百戸。一戸で出れば、全頭殺処分なんです」。'],
  [C('table', ['設立三部會聯合現地本部，每天共用一張地圖：野豬、蜱、養豬場、人', 'Set up a joint field headquarters of the three ministries with one map each day: boar, ticks, farms and people', '三つの部の合同現地本部を置き、毎日一枚の地図を共有する。イノシシ、マダニ、養豚場、人'], ['地圖的底圖用誰的，談了一個下午', 'Whose base map to use takes an afternoon to settle', '誰の地図を下敷きにするかで、午後が一つつぶれた'], 'm.coord+10 sim.source+1 ho.intel+1 f.one_map', { cost: [3, 2] }),
    C('lanes', ['各部會依權責分工，每週開會一次', 'Each ministry in its own lane, meeting once a week', '各部がそれぞれの所管で動き、週に一度会議を開く'], ['每週的會，報告的是上週的事', 'The weekly meeting reports last week\'s news', '週一回の会議で報告されるのは、先週のことだ'], 'm.coord+2 seed+6'),
    C('pigs', ['以養豬業為優先', 'Put the pig industry first', '養豚業を優先する'], ['搜索加倍，發燒的人也加倍', 'Searches double. So do the fevers', '捜索は倍になり、発熱する人も倍になった'], 'econ+.004 seed+15 trust-.02')]);

E('e05', 1, 'mnd', { tags: 'military access', major: 1 },
  ['民統線以北', 'North of the Civilian Control Line', '民間人統制線の北'],
  ['野豬不看地圖。民間人出入統制線以北歸軍方管理，平民進不去，但野豬與蜱最多的就是那裡。駐軍的官兵也在巡邏鐵絲網時遇到野豬屍體。師部醫務官有三位發燒的士兵。',
    'Boar do not read maps. North of the Civilian Control Line the army is in charge and civilians may not go, yet that is where the boar and the ticks are thickest. Soldiers patrolling the fence come across carcasses too. The division medical officer has three soldiers with fever.',
    'イノシシは地図を読みません。民間人統制線の北は軍の管理下にあり、民間人は入れません。けれどイノシシとマダニが最も多いのは、その先です。鉄柵を巡回する兵士も、イノシシの死骸に出くわします。師団の医務官のもとには、発熱した兵士が三人います。'],
  [C('joint', ['軍民聯合調查：軍方採集蜱與屍體檢體，資料與疾病管理廳共享', 'A joint civil–military survey: the army collects ticks and carcass samples and shares the data with the KDCA', '軍と民の合同調査を行う。軍がマダニと死骸の検体を集め、データを疾病管理庁と共有する'], ['座標要先經過保密審查，去掉後四位', 'Coordinates pass a security review first and lose their last four digits', '座標はまず保安審査を通り、下四けたが削られる'], 'm.coord+6 sim.ascertain+.05 sim.source+1 ho.intel+2 f.army_data', { cost: [2, 2] }),
    C('army', ['軍方自行處理統制線以北', 'The army handles the area north of the line itself', '統制線の北は軍が独自に対応する'], ['軍醫院的病例不在全國統計裡', 'Cases in military hospitals are not in the national figures', '軍病院の患者は、全国の統計に入っていない'], 'm.coord-3 seed+8 ho.intel-1'),
    C('skip', ['不處理統制線以北', 'Leave the area north of the line alone', '統制線の北には手を付けない'], ['野豬每天晚上來回', 'The boar cross and recross every night', 'イノシシは毎晩、行き来している'], 'seed+15')]);

E('e06', 1, 'hosp', { tags: 'hospital nosocomial', urgent: 1 },
  ['急救時的血', 'Blood during resuscitation', '蘇生処置中の血液'],
  ['江原道的醫療院替一位重症病人插管急救，病人出血嚴重。九天後，參與急救的四位醫護人員發燒。他們沒有上過山。這個病毒，除了蜱以外，還有另一條路。',
    'A provincial medical centre in Gangwon intubates and resuscitates a critically ill patient who is bleeding heavily. Nine days later four of the staff involved have fever. None of them has been in the hills. This virus has a second route besides the tick.',
    '江原道の医療院で、出血のひどい重症患者に挿管と蘇生処置が行われました。九日後、処置に加わった医療者四人が発熱します。四人とも山には入っていません。このウイルスには、マダニ以外にもう一つの経路があります。'],
  [C('ipc', ['立刻發布全國指引：疑似病例採接觸與飛沫防護，急救加護目鏡與防水隔離衣', 'Issue national guidance at once: contact and droplet precautions for suspected cases, with eye protection and fluid-proof gowns for resuscitation', '直ちに全国指針を出す。疑い例には接触・飛沫予防策をとり、蘇生処置ではゴーグルと防水ガウンを加える'], ['鄉下醫院的護目鏡庫存，是兩副', 'A country hospital has two pairs of goggles in stock', '地方の病院にあるゴーグルの在庫は、二つだ'], 'sim.ipc+2 trust+.02 ho.intel+1 ho.seed-1 f.ipc_issued', { cost: [6, 1] }),
    C('local', ['先在該院調查', 'Investigate in that hospital first', 'まずその病院で調査する'], ['隔壁郡的醫院明天有一樣的病人', 'A hospital in the next county has the same kind of patient tomorrow', '隣の郡の病院に、明日、同じような患者が来る'], 'sim.ipc+1 seed+8'),
    C('transfer', ['重症一律轉送首爾', 'Transfer all severe cases to Seoul', '重症者はすべてソウルに搬送する'], ['救護車三小時，車上也會出血', 'Three hours by ambulance, and patients bleed there too', '救急車で三時間。車内でも出血は起きる'], 'sim.care+1 seed+10 m.front+5')]);

// ---- Act 2: 울타리 / The fence ---------------------------------------------------------------------------------------
E('e07', 2, 'me', { tags: 'wildlife fence one-health', major: 1 },
  ['一千八百公里的圍籬', 'Eighteen hundred kilometres of fencing', '千八百キロの柵'],
  ['環境部沿著山脊蓋了廣域圍籬，要把野豬擋在北邊。圍籬也擋住了山羚與獐。生態學者指出：野豬在圍籬邊聚集，密度更高，蜱也更多。村民則說，圍籬的門常常沒關，因為他們要上山採野菜。',
    'The environment ministry has run wide-area fencing along the ridges to hold the boar north. It holds back goral and water deer as well. Ecologists observe that boar gather along the fence at higher density, with more ticks. Villagers say the gates are often left open, because they go up for wild greens.',
    '環境部は尾根に沿って広域の柵を張り、イノシシを北側にとどめようとしています。柵はゴーラルやキバノロも止めてしまいます。生態学者は、イノシシが柵沿いに集まって密度が上がり、マダニも増えると指摘します。村人によれば、門はよく開けたままになっています。山菜採りに入るからです。'],
  [C('manage', ['維持圍籬但改為管理：門設自動關閉、沿線定期除草與蜱密度調查', 'Keep the fence and manage it: self-closing gates, regular mowing along it and tick-density surveys', '柵は維持し、管理に切り替える。門は自動で閉まるようにし、柵沿いの草刈りとマダニ密度の調査を定期的に行う'], ['除草的人也要穿防蜱裝備', 'The people who mow need tick protection as well', '草を刈る人にも、マダニ対策の装備が要る'], 'sim.source+2 m.coord+3 ho.seed-1 f.fence_managed', { cost: [9, 1] }),
    C('extend', ['再往南蓋第三道', 'Build a third line further south', 'さらに南に三本目の柵を築く'], ['每一道圍籬，野豬都在四個月內越過', 'The boar have crossed every line within four months', 'どの柵も、イノシシは四か月以内に越えている'], 'sim.theatre+1 econ-.002 sim.source+0.5', { cost: [20, 1] }),
    C('open', ['開放部分路段讓野生動物通行', 'Open sections for wildlife to pass', '一部の区間を開けて野生動物を通す'], ['養豬合作社在道廳前抗議', 'The pig cooperative demonstrates outside the provincial office', '養豚協同組合が道庁の前で抗議する'], 'trust-.02 econ-.004 m.coord-4')]);

E('e08', 2, 'me', { tags: 'hunting one-health' },
  ['獵人的獎金', 'The hunters\' bounty', '猟師への報奨金'],
  ['為了降低野豬密度，獵捕一頭的獎金提高到三十萬韓元。獵人會在現場放血、分解。疾病管理廳的資料顯示：獵人的感染風險是一般居民的四十倍。獵人協會說，沒有獎金，沒有人會進山。',
    'To thin the boar, the bounty goes up to 300,000 won a head. Hunters bleed and butcher on the spot. KDCA data put a hunter\'s risk of infection at forty times that of other residents. The hunters\' association says that without the bounty nobody will go into the hills.',
    'イノシシの密度を下げるため、捕獲一頭あたりの報奨金が三十万ウォンに上がりました。猟師は現場で血を抜き、解体します。疾病管理庁のデータでは、猟師の感染リスクは一般住民の四十倍です。猟友会は、報奨金がなければ誰も山に入らないと言います。'],
  [C('whole', ['獎金改為「整頭交付」：禁止現場解體，由防疫人員回收', 'Pay the bounty for whole animals only: no field butchery, with collection by disease-control staff', '報奨金を「丸ごと引き渡し」に改める。現場での解体を禁じ、防疫の担当者が回収する'], ['一頭一百公斤，要兩個人抬下山', 'A hundred kilos an animal, and two people to carry it down', '一頭百キロ。山から下ろすのに二人要る'], 'sim.source+2 trust+.01 ho.seed-1', { cost: [6, 1] }),
    C('train', ['維持獎金，加辦安全講習', 'Keep the bounty and add safety training', '報奨金はそのままに、安全講習を加える'], ['講習的出席率很高。現場的做法沒有變', 'Attendance is excellent. Practice in the field does not change', '講習の出席率は高い。現場のやり方は変わらない'], 'sim.source+0.5'),
    C('raise', ['再提高獎金', 'Raise the bounty again', '報奨金をさらに上げる'], ['鄰道的獵人也來了', 'Hunters arrive from the next province', '隣の道からも猟師が来た'], 'seed+15 econ+.002', { cost: [5, 0] })]);

E('e09', 2, 'kdca', { tags: 'science uncertainty' },
  ['蜱身上的豬瘟', 'Swine fever in a tick', 'マダニの中の豚熱'],
  ['研究團隊在野豬身上的蜱裡同時驗出兩種病毒的核酸。這不代表蜱能傳播豬瘟，但媒體會這樣寫。農林畜產食品部希望暫緩發表；研究者說，藏著被發現，更糟。',
    'A research team finds genetic material of both viruses in ticks taken from boar. This does not show that ticks transmit swine fever, and the press will say it does. The agriculture ministry would like publication held back. The researchers say that hiding it and being found out is worse.',
    '研究チームが、イノシシに付いていたマダニから、二つのウイルスの遺伝子を同時に検出しました。マダニが豚熱を媒介するという意味ではありませんが、報道はそう書くでしょう。農林畜産食品部は発表の先送りを望んでいます。研究者は、隠して見つかるほうが悪いと言います。'],
  [C('explain', ['發表，並由三部會共同說明「驗到核酸」與「能夠傳播」的差別', 'Publish, with the three ministries explaining together the difference between finding genetic material and being able to transmit', '発表する。三つの部が共同で、「遺伝子を検出した」と「媒介できる」の違いを説明する'], ['養豬合作社的獸醫在群組裡轉發了說明', 'The cooperative\'s vet forwards the explanation to the group chat', '養豚協同組合の獣医が、説明をグループチャットに転送した'], 'cred+.04 trust+.02 m.share+6 info-.02 ho.intel+1'),
    C('hold', ['暫緩，等傳播實驗結果', 'Hold it until the transmission experiments report', '媒介実験の結果が出るまで発表を見送る'], ['實驗要六個月', 'The experiments take six months', '実験には六か月かかる'], 'cred-.02 m.share-6 p(.4){trust-.05 info+.05}{}'),
    C('journal', ['只投稿期刊', 'Submit to a journal only', '学術誌への投稿だけにする'], ['記者是從摘要讀到的', 'Reporters read it in the abstract', '記者は要旨を読んで知った'], 'info+.03 cred+.01')]);

E('e10', 2, 'phc', { tags: 'elderly rural comms', major: 1 },
  ['採野菜的季節', 'The season for wild greens', '山菜の季節'],
  ['五、六月是採蕨菜與山蒜的季節。病例裡六成是七十歲以上、獨自上山的長者。保健所發了傳單，沒有用：山菜是這一帶長者一年裡最重要的現金收入，而且他們已經採了六十年。',
    'May and June are the season for bracken and wild garlic. Sixty per cent of cases are people over seventy who went up alone. The health centre\'s leaflets achieve nothing: wild greens are the largest cash income of the year for old people here, and they have been picking for sixty years.',
    '五月と六月は、ワラビや行者ニンニクの季節です。患者の六割は七十歳以上で、一人で山に入った人たちです。保健所はチラシを配りましたが、効きません。山菜はこのあたりの高齢者にとって一年で最も大きな現金収入で、しかも六十年採り続けてきたのです。'],
  [C('with', ['不叫他們別去：里長與保健診療所在登山口發防蜱袖套與驅蟲劑、下山後互相檢查', 'Do not tell them to stay away: village heads and health posts hand out sleeves and repellent at the trailheads and teach people to check each other afterwards', '行くなとは言わない。里長と保健診療所が登山口で腕カバーと虫よけを配り、下山後に互いに確かめ合うよう勧める'], ['登山口的長椅上，奶奶們互相翻衣領', 'On the bench at the trailhead the grandmothers turn back one another\'s collars', '登山口のベンチで、おばあさんたちが互いの襟をめくっている'], 'sim.source+2 trust+.04 m.front+2 ho.seed-1 f.grandmothers', { cost: [3, 0] }),
    C('ban', ['封山禁止入山', 'Close the hills', '入山を禁止する'], ['他們改走沒有登山口的路', 'They go up by paths that have no trailhead', '登山口のない道から入るようになる'], 'trust-.04 sim.ascertain-.05 seed+8'),
    C('buy', ['由郡公所收購山菜以補償收入', 'Have the county buy the greens to make up the income', '収入を補うため、郡が山菜を買い上げる'], ['收購的山菜，總要有人去採', 'Somebody still has to pick the greens the county buys', '買い上げる山菜も、誰かが採ってこなければならない'], 'trust+.01 seed+4', { cost: [6, 0] })]);

E('e11', 2, 'eis', { tags: 'tracing privacy rural' },
  ['手機沒有訊號的地方', 'Where the telephones have no signal', '携帯の電波が届かない場所'],
  ['首都圈那一套數位追蹤在這裡不管用：山上沒有基地台，長者不用信用卡，村裡唯一的監視器對著農協的提款機。調查官需要知道病人上了哪一座山。',
    'The digital tracing that works in the capital does nothing here: no cell towers in the hills, old people who do not use cards, and the village\'s one camera pointed at the cooperative\'s cash machine. The investigation officer needs to know which hill each patient climbed.',
    '首都圏のデジタル追跡は、ここでは役に立ちません。山に基地局はなく、高齢者はカードを使わず、村に一つだけの防犯カメラは農協の現金自動預け払い機を向いています。調査官は、患者がどの山に入ったかを知る必要があります。'],
  [C('map', ['帶紙本地圖逐戶訪談，請里長與山菜收購商幫忙標出各家的採集地', 'Go house to house with paper maps and ask village heads and greens buyers to help mark each family\'s picking grounds', '紙の地図を持って一軒ずつ訪ね、里長と山菜の買い付け業者に、各家の採取場所を書き入れてもらう'], ['每一家的採集地是不外傳的，收購商答應只告訴你', 'Picking grounds are family secrets. The buyer agrees to tell you and nobody else', '採取場所はよそには教えないものだ。業者は、あなたにだけ教えると約束した'], 'sim.trace+2 trust+.03 m.priv-3 ho.intel+1 f.paper_map', { cost: [1, 1] }),
    C('data', ['向電信業者調資料', 'Request data from the telecoms operators', '通信事業者にデータを求める'], ['最近的基地台涵蓋六座山', 'The nearest tower covers six hills', '最寄りの基地局は、山六つを受け持っている'], 'm.priv+8 sim.trace+0.5'),
    C('skip', ['不追來源，只追接觸者', 'Do not pursue the source, only the contacts', '感染源は追わず、接触者だけを追う'], ['下一位病人上的是同一座山', 'The next patient climbed the same hill', '次の患者も、同じ山に入っていた'], 'seed+10')]);

E('e12', 2, 'sido', { tags: 'tourism economy' },
  ['和平步道', 'The peace trail', '平和の道'],
  ['邊境地區的生態步道與賞鳥行程是這幾個郡僅有的觀光收入，每年春秋有大量外國賞鳥客。道知事不希望關閉步道，他請你告訴他「科學上」該怎麼做。',
    'Ecological trails and birdwatching tours are the only tourist income these counties have, and foreign birdwatchers come in numbers each spring and autumn. The governor does not want the trails closed and asks you what should be done "scientifically".',
    '境界地域のエコトレイルと探鳥ツアーは、この郡にとってただ一つの観光収入です。春と秋には、外国から多くの探鳥客が来ます。道知事はトレイルを閉じたくありません。「科学的には」どうすべきかを教えてほしい、と言います。'],
  [C('zoned', ['依蜱密度調查分區：高密度段暫停，其餘開放並要求嚮導隨行與裝備', 'Zone the trails by tick survey: close the dense sections, open the rest with guides and proper kit', 'マダニ密度の調査に基づいて区間を分ける。密度の高い区間は休止し、ほかはガイド同行と装備を条件に開ける'], ['嚮導的背包裡多了一支鑷子', 'The guides\' rucksacks now hold a pair of tweezers', 'ガイドのリュックに、ピンセットが一本加わった'], 'sim.source+1 econ+.003 trust+.02 ho.seed-1 f.trails_zoned', { cost: [3, 1] }),
    C('open', ['全面開放，加強宣導', 'Keep everything open with more publicity', '全面的に開け、注意喚起を強める'], ['告示牌是韓文的', 'The signs are in Korean', '案内板は韓国語だけだ'], 'econ+.005 seed+10 ho.seed+1 f.trails_open'),
    C('closed', ['全面關閉至秋天', 'Close everything until autumn', '秋まで全面閉鎖する'], ['民宿的訂房全數取消', 'Every guesthouse booking is cancelled', '民宿の予約がすべて取り消された'], 'econ-.008 trust-.02 ho.seed-1')]);

E('e13', 2, 'hosp', { tags: 'treatment ethics' },
  ['沒有藥', 'No drug', '薬がない'],
  ['沒有核准的特效藥。一家大學醫院想對重症病人試用一種抗病毒藥，動物實驗有效，人體資料不足。家屬說：請用。臨床試驗中心說：沒有對照組，我們永遠不會知道它有沒有用。',
    'There is no approved treatment. A university hospital wants to try an antiviral in severe cases: it works in animals and human data are thin. Families say: please use it. The clinical trials centre says: without a control group we shall never know whether it works.',
    '承認された治療薬はありません。ある大学病院が、重症者に抗ウイルス薬を試したいと考えています。動物実験では効きましたが、人でのデータは足りません。家族は、使ってくださいと言います。臨床試験センターは、対照群がなければ効くかどうかは永久に分からないと言います。'],
  [C('trial', ['啟動多中心隨機試驗，所有重症醫院都可加入', 'Start a multi-centre randomised trial open to every hospital treating severe cases', '多施設のランダム化試験を始め、重症者を診るすべての病院が参加できるようにする'], ['對家屬解釋「隨機」，是最難的一段', 'Explaining "randomised" to the families is the hardest part', '家族に「ランダム化」を説明するのが、いちばん難しい'], 'cred+.04 sim.care+1 m.share+8 ho.intel+2 f.trial_started', { cost: [8, 1] }),
    C('compassion', ['開放恩慈使用', 'Allow compassionate use', '人道的使用を認める'], ['用了的人有的好了，有的沒有。沒有人知道為什麼', 'Some who had it recovered and some did not. Nobody knows why', '使って良くなった人もいれば、そうでない人もいる。理由は誰にも分からない'], 'trust+.02 cred-.01', { cost: [4, 0] }),
    C('none', ['只做支持性治療', 'Supportive care only', '支持療法だけを行う'], ['誠實；家屬很難接受', 'Honest. Hard for the families to accept', '正直な対応だ。家族には受け入れがたい'], 'trust-.02')]);

// ---- Act 3: 원헬스 / One Health --------------------------------------------------------------------------------------
E('e14', 3, 'mafra', { tags: 'livestock cull one-health', urgent: 1, major: 1 },
  ['第一座養豬場', 'The first pig farm', '最初の養豚場'],
  ['豬瘟還是進了一座養豬場。依規定要撲殺半徑內所有豬隻，共四萬頭，需要五百名人力進場，掩埋坑要挖在山腳，那裡正是蜱密度最高的地方。動員來的多是外籍勞工與公務員。',
    'Swine fever has reached a pig farm after all. The rules require every pig within the radius to be culled, forty thousand in all, with five hundred people on site. The burial pits are to be dug at the foot of the hills, where the ticks are thickest. Most of those mobilised are migrant workers and civil servants.',
    '豚熱は結局、養豚場に入りました。規定では半径内の豚をすべて殺処分します。四万頭で、五百人の人手が現場に入ります。埋却地は山のふもとに掘る予定で、そこはマダニの密度が最も高い場所です。動員されるのは、多くが外国人労働者と公務員です。'],
  [C('safe', ['撲殺照做，但改用焚化與移動式處理，人員全數防蜱並登錄追蹤二十一天', 'Cull as required, with rendering and mobile disposal in place of pits, and tick protection, registration and twenty-one days of follow-up for all workers', '殺処分は行う。ただし埋却の代わりに焼却と移動式処理を使い、作業者全員にマダニ対策をとらせ、登録して二十一日間追跡する'], ['多語的追蹤簡訊有越南語、泰語、尼泊爾語', 'The follow-up text messages go out in Vietnamese, Thai and Nepali', '追跡のメッセージは、ベトナム語、タイ語、ネパール語でも送られる'], 'sim.source+1 trust+.03 m.coord+4 ho.seed-1 f.cull_safe', { cost: [14, 2] }),
    C('fast', ['依原規定以最快速度掩埋', 'Bury as fast as possible under the existing rules', '現行の規定どおり、最速で埋却する'], ['三天完成。第十天開始有人發燒', 'Done in three days. On day ten the fevers begin', '三日で終わった。十日目から発熱する人が出る'], 'econ+.004 seed+25 ho.seed+1 m.front+6 f.cull_fast'),
    C('narrow', ['縮小撲殺範圍至發病場', 'Narrow the cull to the infected farm', '殺処分の範囲を発生農場に絞る'], ['合作社的其他農戶不同意，他們怕下一個是自己', 'The cooperative\'s other farmers object, fearing they are next', '協同組合のほかの農家は反対する。次は自分かもしれないからだ'], 'm.coord-5 econ-.006 p(.4){econ-.02}{}')]);

E('e15', 3, 'mafra', { tags: 'workers mental-health' },
  ['撲殺之後', 'After the cull', '殺処分のあと'],
  ['參與撲殺的公務員與獸醫出現失眠與創傷反應。一位年輕的郡廳職員說，他負責計數，數到兩萬四千。外籍勞工是包商找來的，領完薪水就散了，沒有人知道他們去了哪裡、有沒有發燒。',
    'Civil servants and vets who took part in the cull report sleeplessness and trauma. A young county official says his job was to count, and he counted to twenty-four thousand. The migrant workers came through a contractor, were paid and dispersed. Nobody knows where they went or whether any of them has a fever.',
    '殺処分に加わった公務員と獣医に、不眠や心的外傷の反応が出ています。郡庁の若い職員は、自分は数える係で、二万四千まで数えたと話します。外国人労働者は請負業者が集めた人たちで、賃金を受け取ると散っていきました。どこへ行ったのか、熱が出ていないか、誰も知りません。'],
  [C('follow', ['心理支持制度化；透過移工支援中心與包商找回每一位勞工', 'Make psychological support standing practice, and find every worker through migrant support centres and the contractor', '心のケアを制度にし、外国人労働者の支援センターと請負業者を通じて、作業者を一人残らず探し出す'], ['支援中心的志工，比任何名冊都管用', 'The volunteers at the support centre prove more use than any list', '支援センターのボランティアは、どんな名簿よりも頼りになった'], 'trust+.04 sim.trace+1 m.front-4 ho.seed-1', { cost: [4, 1] }),
    C('staff', ['只處理公務員', 'Look after the civil servants only', '公務員にだけ対応する'], ['勞工裡有人去了京畿道的另一個工地', 'One of the workers has gone to another site in Gyeonggi', '作業者の一人は、京畿道の別の現場に移っていた'], 'm.front-2 seed+8'),
    C('none', ['工作已經結束', 'The job is done', '作業はもう終わっている'], ['明年沒有人願意再來', 'Next year nobody will come', '来年は、誰も来てくれない'], 'trust-.03 m.front+5')]);

E('e16', 3, 'cdsc', { tags: 'governance budget one-health', major: 1 },
  ['誰的預算', 'Whose budget', '誰の予算か'],
  ['蜱密度調查不屬於任何一個部會：疾病管理廳管人，環境部管野生動物，農林畜產食品部管家畜。蜱在三者之間。企劃財政部的問題很簡單：請告訴我這筆錢編在誰那裡。',
    'Tick surveys belong to no ministry. The KDCA has people, the environment ministry wildlife, the agriculture ministry livestock. The tick sits among the three. The finance ministry\'s question is simple: tell me whose budget this goes in.',
    'マダニ密度の調査は、どの部にも属していません。疾病管理庁は人、環境部は野生動物、農林畜産食品部は家畜の担当です。マダニは、その三つのあいだにいます。企画財政部の質問は単純です。この予算をどこに付けるのか教えてください。'],
  [C('joint', ['編列跨部會共同預算，設常設的人畜共通傳染病聯合調查班', 'Create a shared cross-ministry budget line and a standing joint zoonosis investigation team', '部をまたぐ共同の予算枠を設け、人獣共通感染症の合同調査班を常設する'], ['三個部會各出一個人，辦公室借在環境科學院的三樓', 'Each ministry lends one person, and the office is borrowed on the third floor of the environmental research institute', '三つの部が一人ずつ出し、事務室は環境科学院の三階を間借りした'], 'm.coord+12 sim.source+1 cred+.03 ho.intel+2 f.joint_team', { cost: [10, 4] }),
    C('kdca', ['由疾病管理廳吸收', 'The KDCA absorbs it', '疾病管理庁が引き受ける'], ['昆蟲學的人員編制是四個人', 'Its medical entomology staff numbers four', '衛生昆虫の担当は、定員四人だ'], 'm.coord+2 m.front+5', { cost: [5, 0] }),
    C('none', ['今年先不做', 'Not this year', '今年は見送る'], ['明年春天，蜱會自己出來', 'Next spring the ticks will come out regardless', '来年の春、マダニはひとりでに出てくる'], 'm.coord-4 seed+8')]);

E('e17', 3, 'kdca', { tags: 'pets misinformation' },
  ['狗', 'Dogs', '犬'],
  ['一則報導說，首爾一位女性被散步後的家犬身上的蜱叮咬而感染。這是事實，但只有一例。動物醫院的蜱藥被搶購，遺棄犬的通報在兩週內增加了三倍。',
    'A report says a woman in Seoul was infected by a tick her dog brought home from a walk. It is true, and it is one case. Tick treatments sell out at the vets, and reports of abandoned dogs treble in a fortnight.',
    'ソウルの女性が、散歩帰りの飼い犬に付いていたマダニにかまれて感染した、という報道が出ました。事実ですが、一例だけです。動物病院ではマダニの薬が売り切れ、捨て犬の通報は二週間で三倍になりました。'],
  [C('vets', ['與獸醫師會合作：說明風險、推廣定期防蜱與散步後檢查', 'Work with the veterinary association: explain the risk, promote regular tick prevention and checks after walks', '獣医師会と協力する。リスクを説明し、定期的なマダニ予防と散歩後の確認を広める'], ['動物醫院的候診室貼上了同一張圖卡', 'The same explanatory card goes up in veterinary waiting rooms', '動物病院の待合室に、同じ説明の図が貼られた'], 'info-.05 trust+.03 sim.source+0.5', { cost: [1, 0] }),
    C('correct', ['發新聞稿澄清', 'Issue a press release to clarify', '報道資料を出して説明する'], ['新聞稿的點閱數是原報導的百分之二', 'The release is read by two per cent as many people as the report', '報道資料の閲覧数は、元の記事の二％だった'], 'info-.01'),
    C('ignore', ['不回應', 'Say nothing', '反応しない'], ['收容所滿了', 'The shelters are full', '保護施設が満杯になった'], 'info+.04 trust-.02')]);

E('e18', 3, 'mnd', { tags: 'military transparency' },
  ['新兵訓練中心', 'The recruit training centre', '新兵訓練所'],
  ['邊境一個師的野外訓練後，十一名士兵發燒。軍方希望在軍醫院內處理，不計入對外公布的數字，理由是部隊位置與人數屬於機密。士兵的父母已經在入口網站的社群裡互相詢問。',
    'After field training in a border division eleven soldiers have fever. The army would prefer to deal with it in military hospitals and keep it out of the published figures, on the ground that unit locations and strengths are classified. The soldiers\' parents are already asking one another questions on the portal forums.',
    '境界地域のある師団で、野外訓練のあと兵士十一人が発熱しました。軍は、軍病院の中で対応し、公表する数字には含めたくない考えです。部隊の位置と人数は機密だという理由です。兵士の親たちは、すでにポータルサイトのコミュニティで尋ね合っています。'],
  [C('count', ['計入全國統計，只以道為單位公布，並由軍方主動向家屬說明', 'Count them in the national figures, published by province only, with the army itself telling the families', '全国の統計に含め、公表は道単位にとどめ、軍から家族に説明する'], ['師長親自打了十一通電話', 'The division commander makes eleven telephone calls himself', '師団長が自ら十一本の電話をかけた'], 'trust+.04 cred+.03 m.coord+4 ho.intel+1 f.army_counted'),
    C('separate', ['軍方數字另行管理', 'Keep military figures separately', '軍の数字は別に管理する'], ['兩週後被國會議員的資料要求揭露', 'Two weeks later a parliamentary request for documents brings it out', '二週間後、国会議員の資料要求で明るみに出た'], 'cred-.04 trust-.04 info+.04 m.coord-3'),
    C('halt', ['全軍暫停野外訓練', 'Suspend all field training', '全軍の野外訓練を中止する'], ['國防部長說：戰備不能談', 'The defence minister says readiness is not negotiable', '国防部長官は、即応態勢は交渉の対象ではないと言う'], 'sim.source+1 m.coord-6 trust-.01')]);

E('e19', 3, 'phc', { tags: 'workforce rural' },
  ['公眾保健醫師', 'The public health doctors', '公衆保健医'],
  ['邊境各郡的保健支所靠服替代役的公眾保健醫師撐著，這幾年人數逐年減少，海安郡十一個支所只剩四位。保健所長自己六十二歲，一個人管疫調、採檢、記者與郡議會。',
    'Health sub-centres in the border counties depend on public health doctors doing alternative service, and their numbers have fallen year after year: Haean\'s eleven sub-centres have four. The centre director is sixty-two and handles investigation, sampling, reporters and the county council alone.',
    '境界地域の郡の保健支所は、兵役の代替服務に就く公衆保健医に支えられてきました。この数年、その数は年々減り、海安郡では支所十一か所に四人しかいません。保健所長自身は六十二歳。疫学調査、検体採取、記者対応、郡議会への説明を一人でこなしています。'],
  [C('surge', ['中央派遣流行病學調查官與行政人力駐郡三個月', 'Second central investigation officers and administrative staff to the county for three months', '中央から疫学調査官と事務職員を三か月間、郡に派遣する'], ['派來的人第一週在學怎麼開山路', 'The newcomers spend their first week learning to drive the hill roads', '派遣された職員は、最初の一週間で山道の運転を覚えた'], 'm.front-10 sim.trace+1 sim.ascertain+.04 trust+.02', { cost: [6, 1] }),
    C('tele', ['以遠距醫療支援', 'Support by telemedicine', '遠隔医療で支援する'], ['支所的網路時有時無', 'The sub-centre\'s connection comes and goes', '支所の回線はつながったり切れたりする'], 'm.front-3', { cost: [2, 0] }),
    C('cope', ['請郡自行調度', 'Ask the county to manage', '郡の中でやりくりしてもらう'], ['所長在第六週住院', 'In week six the director is admitted to hospital', '六週目に、所長が入院した'], 'm.front+10 sim.ascertain-.04')]);

// ---- Act 4: 철새 / Birds of passage ----------------------------------------------------------------------------------
E('e20', 4, 'me', { tags: 'migratory birds science', major: 1 },
  ['候鳥身上的蜱', 'Ticks on migrating birds', '渡り鳥に付いたマダニ'],
  ['國立生物資源館在鐵原平原的候鳥繫放站，從過境的鶇與鵐身上採到帶病毒的幼蜱。這些鳥秋天往南飛，沿東亞－澳大拉西亞遷徙線經過日本西部、台灣與菲律賓。',
    'At a bird-ringing station on the Cheorwon plain the national biological resources institute collects virus-carrying larval ticks from thrushes and buntings on passage. In autumn these birds fly south along the East Asian–Australasian Flyway, through western Japan, Taiwan and the Philippines.',
    '国立生物資源館が鉄原平野の標識調査の拠点で、渡りの途中のツグミやホオジロの仲間から、ウイルスを持つ幼ダニを採取しました。これらの鳥は秋に南へ渡り、東アジア・オーストラリア地域フライウェイに沿って、西日本、台湾、フィリピンを通ります。'],
  [C('share', ['把資料與檢測方法分享給遷徙線沿線的繫放網絡與各國衛生機關', 'Share the data and the assay with ringing networks along the flyway and with health authorities', 'データと検査法を、フライウェイ沿いの標識調査のネットワークと各国の保健当局に共有する'], ['宜蘭的賞鳥協會回了信，附上他們的繫放日誌', 'A birdwatching society in Yilan writes back and attaches its ringing log', '宜蘭の野鳥の会から返信が届いた。標識調査の記録が添えてある'], 'm.share+15 ho.intel+4 sol+.03 cred+.03 ho.delay+1 f.flyway_shared', { cost: [2, 1] }),
    C('paper', ['先寫成論文', 'Write it up as a paper first', 'まず論文にまとめる'], ['候鳥不等審稿', 'The birds do not wait for peer review', '渡り鳥は査読を待たない'], 'm.share+3 ho.intel+1 cred+.01'),
    C('domestic', ['這是國內的野生動物資料', 'This is domestic wildlife data', 'これは国内の野生動物のデータである'], ['十月，第一批鳥過境', 'In October the first birds pass through', '十月、最初の群れが渡っていく'], 'm.share-8 ho.intel-2')]);

E('e21', 4, 'sido', { tags: 'tourism handoff', urgent: 1, major: 1 },
  ['賞鳥團', 'The birdwatching party', '探鳥ツアー'],
  ['一個二十四人的台灣賞鳥團在邊境地區拍了五天的丹頂鶴與白枕鶴。回國前一晚，領隊打電話到郡保健所：有一位團員在民宿洗澡時，發現腰上有一隻蜱，已經自己拔掉了。班機是明天早上。',
    'A party of twenty-four birdwatchers from Taiwan has spent five days photographing red-crowned and white-naped cranes in the border country. On the last evening the leader telephones the county health centre: in the shower at the guesthouse one of the party found a tick on his waist and pulled it off himself. The flight is tomorrow morning.',
    '台湾から来た二十四人の探鳥ツアーが、境界地域で五日間、タンチョウとマナヅルを撮影しました。帰国の前夜、添乗員が郡の保健所に電話をかけてきます。参加者の一人が民宿でシャワーを浴びているとき、腰にマダニを見つけ、自分で取ってしまったそうです。出発は明日の朝です。'],
  [C('card', ['當晚到民宿檢查全團、保存那隻蜱送驗，發多語觀察卡並通知台灣疾管署', 'Go to the guesthouse tonight, check the whole party, keep the tick for testing, hand out multilingual monitoring cards and tell Taiwan CDC', '今夜のうちに民宿へ行って全員を確認し、そのマダニを保存して検査に回し、多言語の健康観察カードを渡して、台湾の疾病管制署に連絡する'], ['所長開了四十分鐘的山路。蜱被放在民宿的醬料小碟裡', 'The director drives forty minutes over the hills. The tick is in one of the guesthouse\'s sauce dishes', '所長は山道を四十分走った。マダニは、民宿のたれ用の小皿に入れてあった'], 'ho.intel+4 ho.delay+3 ho.seed-1 m.share+10 trust+.02 f.tour_card', { cost: [1, 1] }),
    C('advise', ['電話上請他回國後注意發燒', 'Tell him by telephone to watch for fever at home', '帰国後の発熱に注意するよう、電話で伝える'], ['他記得了。台灣的醫師沒有聽過這個病', 'He remembers. His doctor in Taiwan has never heard of the disease', '彼は覚えていた。台湾の医師は、その病気を聞いたことがなかった'], 'ho.intel+1'),
    C('none', ['拔掉就好', 'Pulling it off is enough', '取ったのなら大丈夫だと伝える'], ['第八天，他在宜蘭的醫院急診室', 'On day eight he is in a hospital emergency room in Yilan', '八日目、彼は宜蘭の病院の救急外来にいる'], 'ho.seed+1 ho.intel-3 ho.delay-1 f.tour_missed')]);

E('e22', 4, 'kdca', { tags: 'international ihr' },
  ['要不要通報', 'Whether to notify', '通報するかどうか'],
  ['依國際衛生條例，可能構成國際關注的事件應在評估後二十四小時內通報。目前是：新病毒、有人傳人、有醫護感染、可能經候鳥與旅客跨境。外交部門擔心豬肉出口與觀光；通報本身並不等於旅遊限制。',
    'Under the International Health Regulations an event that may be of international concern is to be notified within twenty-four hours of assessment. So far: a new virus, person-to-person spread, infected health workers, and a possible route across borders by birds and travellers. The foreign ministry worries about pork exports and tourism. Notification is not in itself a travel restriction.',
    '国際保健規則では、国際的な懸念となりうる事象は、評価から二十四時間以内に通報することになっています。現状は、新しいウイルス、人から人への感染、医療者の感染、そして渡り鳥と旅行者による越境の可能性。外交部門は豚肉の輸出と観光を心配しています。通報そのものは、渡航制限を意味しません。'],
  [C('notify', ['通報，並附完整的風險評估與序列', 'Notify, with a full risk assessment and sequences', '通報し、リスク評価と配列をすべて添える'], ['世界衛生組織的回信，第一句是感謝', 'The first sentence of the reply from WHO is thanks', 'WHOからの返信は、感謝の言葉で始まっていた'], 'cred+.05 sol+.04 m.share+12 ho.intel+3 econ-.003', { cost: [0, 2] }),
    C('informal', ['先非正式諮詢', 'Consult informally first', 'まず非公式に相談する'], ['兩週後正式通報', 'Formal notification follows a fortnight later', '二週間後、正式に通報することになった'], 'm.share+4 ho.intel+1 cred-.01'),
    C('wait', ['暫不通報', 'Do not notify for now', '当面は通報しない'], ['鄰國是從學術研討會的海報得知的', 'The neighbours find out from a poster at an academic conference', '近隣の国は、学会のポスター発表で知った'], 'cred-.05 sol-.04 m.share-10 ho.intel-3')]);

E('e23', 4, 'mafra', { tags: 'trade one-health' },
  ['豬肉與香腸', 'Pork and sausages', '豚肉とソーセージ'],
  ['兩種病在國外媒體上被混為一談，有國家宣布暫停進口韓國豬肉製品，理由寫的是「人類健康風險」。臨津熱不經食物傳播；豬瘟不感染人，但旅客行李裡的肉製品確實會把豬瘟帶進別國的養豬場。',
    'The foreign press has run the two diseases together, and one country suspends imports of Korean pork products citing "a risk to human health". Imjin fever is not food-borne. Swine fever does not infect people, yet meat products in travellers\' luggage really do carry it into other countries\' pig farms.',
    '海外の報道で二つの病気が混同され、ある国が「人の健康へのリスク」を理由に韓国産の豚肉製品の輸入を止めました。臨津熱は食品ではうつりません。豚熱は人に感染しませんが、旅行者の手荷物に入った肉製品が、よその国の養豚場に豚熱を持ち込むのは事実です。'],
  [C('both', ['分開說明兩種風險，並主動在機場對出境旅客宣導勿攜帶肉製品', 'Explain the two risks separately, and tell departing travellers at the airports not to carry meat products', '二つのリスクを分けて説明し、空港では出国する旅行者に、肉製品を持ち出さないよう進んで呼びかける'], ['出境大廳的告示：您的伴手禮可能是別國養豬戶的惡夢', 'A sign in departures: your souvenir may be another country\'s pig farmer\'s nightmare', '出発ロビーの掲示。そのお土産は、よその国の養豚農家にとって悪夢になるかもしれません'], 'cred+.03 sol+.03 econ+.004 m.share+6 ho.intel+1 f.meat_notice', { cost: [2, 1] }),
    C('protest', ['向該國提出抗議', 'Protest to the country concerned', '相手国に抗議する'], ['對方多禁了兩項', 'It bans two more products', '相手は禁止品目を二つ増やした'], 'sol-.03 econ-.004'),
    C('none', ['不回應', 'Say nothing', '反応しない'], ['混淆持續', 'The confusion persists', '混同は続く'], 'info+.03 econ-.003')]);

E('e24', 4, 'cdsc', { tags: 'aftermath one-health reform' },
  ['初霜', 'First frost', '初霜'],
  ['十月底下霜，蜱的活動停了。病例三百一十二人，死亡四十七人。圍籬還在，野豬還在，三部會的聯合現地本部租約到年底。有人問：明年四月，這張桌子還在不在？',
    'Frost at the end of October, and the ticks stop. There have been 312 cases and 47 deaths. The fence is still there and so are the boar. The lease on the joint field headquarters runs out at the end of the year. Somebody asks: will this table still be here next April?',
    '十月の終わりに霜が降り、マダニの活動は止まりました。患者三百十二人、死者四十七人。柵は残り、イノシシも残っています。三つの部の合同現地本部の賃貸契約は年末までです。誰かが尋ねます。来年の四月、この机はまだここにあるでしょうか。'],
  [C('law', ['立法設常設的跨部會人畜共通傳染病機制與共同資料庫', 'Legislate for a standing cross-ministry zoonosis body and a shared database', '法律で、部をまたぐ人獣共通感染症の常設の枠組みと共同データベースを設ける'], ['法案名稱有四十一個字', 'The title of the bill runs to forty-one characters', '法案の名前は四十一文字ある'], 'm.coord+10 cred+.04 ho.intel+1', { cost: [0, 4] }),
    C('mou', ['三部會簽合作備忘錄', 'The three ministries sign a memorandum', '三つの部が協力の覚書を結ぶ'], ['備忘錄沒有預算', 'A memorandum has no budget', '覚書に予算は付かない'], 'm.coord+4 cred+.01'),
    C('end', ['各自歸建', 'Everybody goes back to their own ministry', 'それぞれ元の部署に戻る'], ['地圖被捲起來，放在環境科學院三樓的櫃子上', 'The map is rolled up and left on a cabinet on the third floor', '地図は丸められ、環境科学院の三階の棚の上に置かれた'], 'm.coord-8')]);

E('e25', 4, 'phc', { tags: 'aftermath community' },
  ['搜索隊的慰靈碑', 'A memorial for the search team', '捜索隊の慰霊碑'],
  ['海安郡想為過世的搜索隊員與居民立一塊碑。碑文怎麼寫有爭議：有人想寫「防疫殉職」，環境部擔心這等於承認責任；家屬只想把名字刻上去。',
    'Haean county wants a memorial stone for the searchers and residents who died. The wording is disputed. Some want "died in the line of disease-control duty". The environment ministry fears this amounts to accepting liability. The families want only the names.',
    '海安郡は、亡くなった捜索隊員と住民のために碑を建てたいと考えています。碑文をめぐって意見が割れています。「防疫に殉じた」と刻みたい人がいます。環境部は、それでは責任を認めることになると心配しています。遺族は、ただ名前を刻んでほしいと言います。'],
  [C('names', ['刻上名字，並認定搜索隊員為職務災害，補償比照公務', 'Carve the names, recognise the searchers\' deaths as occupational, and compensate as for public servants', '名前を刻み、捜索隊員の死を業務上の災害と認め、公務に準じて補償する'], ['揭碑那天下了今年的第一場雪', 'The first snow of the year falls on the day it is unveiled', '除幕の日、その年初めての雪が降った'], 'trust+.06 cred+.03', { cost: [6, 2] }),
    C('plain', ['只刻名字', 'The names only', '名前だけを刻む'], ['家屬接受了。補償的事留給法院', 'The families accept. Compensation is left to the courts', '遺族は受け入れた。補償の話は裁判所に委ねられた'], 'trust+.02'),
    C('defer', ['等責任釐清再說', 'Wait until liability is settled', '責任がはっきりするまで待つ'], ['三年後還在等', 'Three years later they are still waiting', '三年たっても、まだ待っている'], 'trust-.05 cred-.02')]);

// ---- Investigation scenes ------------------------------------------------------------------------------------------
const SCENES = [
  caseFile({
    id: 'ab-kr-dmz-same-boar', scenario: id, act: 1, year: 2032, place: ['韓國江原道・海安郡（虛構）', 'Haean county, Gangwon, Korea (fictional)', '韓国江原道・海安郡（架空）'], lat: 38.2, lon: 127.9,
    title: ['同一頭野豬', 'The same boar', '同じイノシシ'],
    teaser: ['三個人抬過同一頭野豬，三個人都發燒。兩個部會各有一個解釋，都只對了一半。', 'Three people carried one boar and all three have fever. Two ministries each have an explanation, and each is half right.', '同じイノシシを運んだ三人が、三人とも発熱した。二つの部にそれぞれ説明があり、どちらも半分だけ正しい。'],
    pov: ['海安郡保健所長', 'Director, Haean county health centre', '海安郡の保健所長'], tags: ['field-craft', 'one-health', 'vector-borne', 'line-list'], difficulty: 3,
    exhibit: xTable(['搜索隊十二人', 'The search team of twelve', '捜索隊十二人'],
      [['作業', 'Task', '作業'], ['人數', 'People', '人数'], ['發病', 'Ill', '発症'], ['備註', 'Note', '備考']],
      [[L(['抬屍體下山', 'Carried the carcass down', '死骸を担いで下山']), 3, 3, L(['屍體扛在肩上，穿短袖', 'On the shoulder, in short sleeves', '肩に担ぎ、半袖だった'])], [L(['現場消毒與採樣', 'Disinfected and sampled on site', '現場で消毒と採材']), 4, 0, L(['全身防護衣', 'Full protective suits', '全身の防護服'])], [L(['草叢搜索，未碰屍體', 'Searched undergrowth, did not touch it', 'やぶを捜索、死骸には触れず']), 5, 1, L(['穿長袖，褲管未紮', 'Long sleeves, trouser legs loose', '長袖、ズボンのすそは開いたまま'])]],
      ['野豬死於非洲豬瘟（已確認）。屍體約死亡兩天，尚未僵冷。', 'The boar died of African swine fever (confirmed). It had been dead about two days and was not yet cold.', 'イノシシの死因はアフリカ豚熱（確認済み）。死後およそ二日で、まだ冷え切っていなかった。']),
    intro: [['農林畜產食品部的人說：「豬瘟不感染人，這是巧合。」環境部的人說：「山上本來就有蜱。」', 'The agriculture ministry\'s man says: "Swine fever does not infect people. It is a coincidence." The environment ministry\'s says: "There have always been ticks in the hills."', '農林畜産食品部の担当者は言います。「豚熱は人にうつりません。偶然です」。環境部の担当者は言います。「山には、もともとマダニがいます」。'],
    [['table', ['把十二個人依作業內容分開看', 'Look at the twelve by what each of them did', '十二人を作業の内容ごとに分けて見る'], 2], ['asf', ['請實驗室再驗一次豬瘟', 'Ask the laboratory to test for swine fever again', '検査室に豚熱の再検査を頼む'], 0], ['tick', ['三位病人身上找蜱叮的痕跡', 'Look for tick bites on the three patients', '患者三人の体にマダニのかみ跡を探す'], 1]]],
    deduce: ['single', ['哪一個解釋最符合這張表？', 'Which explanation fits the table best?', 'この表に最もよく合う説明はどれですか。'],
      [['asf', '豬瘟病毒感染了人', 'Swine fever virus infected people', '豚熱ウイルスが人に感染した'], ['host', '剛死的宿主身上的蜱正在離開屍體，轉移到扛它的人身上', 'Ticks leaving a host that had just died moved on to the people carrying it', '死んだばかりの宿主からマダニが離れ、担いだ人に移った'], ['chance', '山上到處都有蜱，與野豬無關', 'Ticks are everywhere in the hills and the boar is irrelevant', '山のどこにでもマダニはいて、イノシシは関係ない']],
      'host', ['扛屍體的三人全部發病，穿防護衣處理同一頭屍體的四人無人發病，在草叢裡的五人只有一人。如果是「山上到處都有蜱」，草叢組應該最高。宿主死亡後體溫下降，蜱會離開尋找新的宿主：一具兩天的屍體，是一個正在疏散的蜱群。豬瘟殺死了野豬，野豬的死把蜱送到人身上。兩個部會說的都是事實，合起來才是答案。',
        'All three who carried the carcass fell ill. None of the four who handled the same carcass in protective suits did, and one of the five in the undergrowth. If ticks were simply everywhere, the undergrowth group would have the most. When a host dies and cools its ticks leave to find another: a carcass two days old is a tick population on the move. Swine fever killed the boar, and the boar\'s death delivered its ticks to people. Both ministries are stating facts, and only together do they make the answer.',
        '死骸を担いだ三人は全員発症し、同じ死骸を防護服で扱った四人は誰も発症せず、やぶにいた五人では一人だけです。「山のどこにでもマダニがいる」のなら、やぶの組が最も多いはずです。宿主が死んで体温が下がると、マダニは新しい宿主を探して離れます。死後二日の死骸は、移動を始めたマダニの群れです。豚熱がイノシシを殺し、イノシシの死がマダニを人に届けました。二つの部が言っていることはどちらも事実で、合わせて初めて答えになります。']],
    turn: [['兩位官員都安靜了。農林畜產食品部的人先開口：「所以我們叫他們去找的每一頭屍體，都是……」', 'Both officials are quiet. The agriculture ministry\'s man speaks first: "So every carcass we have sent them to find is…"', '二人の担当者は黙りました。農林畜産食品部の担当者が先に口を開きます。「つまり、私たちが探しに行かせた死骸は、どれも……」。'],
    [['yes', ['是。所以搜索要繼續，但做法要改，而且要三個單位一起改', 'Yes. So the searches go on, the method changes, and all three bodies change it together', 'はい。だから捜索は続けますが、やり方を変えます。それも、三つの機関が一緒に変えるのです'], 2], ['blame', ['是。這是你們的作業規範造成的', 'Yes. Your operating rules caused this', 'はい。これはそちらの作業基準が招いたことです'], 0]]],
    close: [['你要寫今晚的通報。', 'You write tonight\'s report.', '今夜の報告を書きます。'],
      ['三部會同時收文：機制、風險作業與建議的裝備', 'Addressed to all three ministries at once: the mechanism, the risky task and the recommended kit', '三つの部に同時に送る。仕組み、危険な作業、勧める装備'], ['只送疾病管理廳：三例蜱媒病', 'To the KDCA only: three tick-borne cases', '疾病管理庁にだけ送る。マダニ媒介の三例'], ['只送道廳：請加強宣導', 'To the province only: please step up publicity', '道庁にだけ送る。注意喚起の強化を依頼']],
    endings: {
      good: ['triumphant', ['三份副本', 'Three copies', '三通の写し'], ['隔週，全國的屍體搜索作業規範多了一頁。那一頁的標題是三個部會的名字並列，這是第一次。', 'The following week the national rules for carcass searches gain a page. Its heading carries the names of three ministries side by side, for the first time.', '翌週、全国の死骸捜索の作業基準に一ページが加わりました。その見出しには、三つの部の名前が並んでいます。初めてのことでした。'], [['ab.ho.delay', 2], ['ab.ho.seed', -1], ['ab.ho.intel', 1]]],
      mid: ['bittersweet', ['三例蜱媒病', 'Three tick-borne cases', 'マダニ媒介の三例'], ['疾病管理廳收到了。環境部的搜索隊，在另外四個郡照原來的方式又做了兩週。', 'The KDCA receives it. The environment ministry\'s search teams in four other counties carry on in the old way for two more weeks.', '疾病管理庁には届きました。環境部の捜索隊は、ほかの四つの郡で、さらに二週間、これまでどおりのやり方を続けました。'], [['ab.ho.seed', 1]]],
      bad: ['grim', ['加強宣導', 'More publicity', '注意喚起の強化'], ['傳單印了五千份：「上山請穿長袖」。傳單上沒有提到屍體。', 'Five thousand leaflets are printed: "Wear long sleeves in the hills." The leaflet does not mention carcasses.', 'チラシが五千枚刷られました。「山では長袖を」。チラシは、死骸のことには触れていませんでした。'], [['ab.ho.seed', 2], ['ab.ho.delay', -1]]],
    },
    debrief: {
      history: ['虛構案例。真實背景有兩項：非洲豬瘟自二〇一九年起在韓國北部的野豬與養豬場發生，不感染人；發熱伴血小板減少綜合症（SFTS）是東亞真實存在的蜱媒病毒病，在韓國為法定傳染病，並有經病人血液與體液造成院內感染的報告。本案的病毒是虛構的，兩種疾病之間的連結是為了教學而設計的。',
        'A fictional case with two real elements behind it. African swine fever has occurred in wild boar and pig farms in northern Korea since 2019 and does not infect people. Severe fever with thrombocytopenia syndrome (SFTS) is a real tick-borne viral disease of East Asia, notifiable in Korea, with reports of hospital transmission through patients\' blood and body fluids. The virus here is invented, and the link between the two diseases is a teaching device.',
        '架空の事例です。背景にある事実は二つ。アフリカ豚熱は二〇一九年以降、韓国北部の野生イノシシと養豚場で発生しており、人には感染しません。重症熱性血小板減少症候群（SFTS）は東アジアに実在するマダニ媒介のウイルス感染症で、韓国では届出の対象であり、患者の血液や体液による院内感染の報告もあります。本件のウイルスは架空で、二つの病気のつながりは教育のために作ったものです。'],
      lessons: [['One Health 的問題，常常每個單位都握有一半正確的事實。', 'In a One Health problem each agency often holds half of the truth.', 'ワンヘルスの問題では、それぞれの機関が正しい事実を半分ずつ握っていることがよくあります。'],
        ['一項防疫措施可能製造另一種暴露；要問的是「誰在替這項措施承擔風險」。', 'One control measure may create another exposure. Ask who is carrying the risk of the measure.', 'ある対策が、別の曝露を生むことがあります。問うべきは、その対策のリスクを誰が負っているかです。']],
      sources: ['WHO. Severe fever with thrombocytopenia syndrome (SFTS) — disease information', 'WOAH. African swine fever — disease card', 'Kim WY et al. Nosocomial transmission of severe fever with thrombocytopenia syndrome in Korea. Clin Infect Dis 2015;60:1681'],
      dramatized: ['郡、搜索隊、病毒與數字皆為虛構。', 'The county, the team, the virus and the figures are invented.', '郡、捜索隊、ウイルス、数字はすべて架空です。'],
    },
  }),
  caseFile({
    id: 'ab-kr-dmz-resus-bay', scenario: id, act: 2, year: 2032, place: ['韓國・江原道', 'Gangwon, Korea', '韓国・江原道'], lat: 37.88, lon: 127.73,
    title: ['急救室的十一個人', 'Eleven people in the resuscitation bay', '蘇生室の十一人'],
    teaser: ['四位醫護發燒。他們沒上過山。要找的是那天晚上誰站在哪裡、做了什麼。', 'Four staff have fever and none has been near the hills. What matters is who stood where that night, and did what.', '医療者四人が発熱した。山には入っていない。探すべきは、あの夜、誰がどこに立ち、何をしたかだ。'],
    pov: ['醫療院感染管制護理師', 'Infection control nurse at the medical centre', '医療院の感染管理看護師'], tags: ['field-craft', 'nosocomial', 'ppe', 'exposure-assessment'], difficulty: 3,
    exhibit: xTable(['急救當晚在場人員', 'Staff present at the resuscitation', '蘇生処置に立ち会った職員'],
      [['工作', 'Role', '役割'], ['人數', 'People', '人数'], ['發病', 'Ill', '発症'], ['防護', 'Protection', '防護']],
      [[L(['插管與抽吸', 'Intubation and suction', '挿管と吸引']), 2, 2, L(['外科口罩、手套', 'Surgical mask, gloves', 'サージカルマスク、手袋'])], [L(['胸外按壓（輪替）', 'Chest compressions (in turn)', '胸骨圧迫（交代）']), 3, 2, L(['外科口罩、手套', 'Surgical mask, gloves', 'サージカルマスク、手袋'])], [L(['給藥與記錄', 'Drugs and recording', '投薬と記録']), 3, 0, L(['外科口罩', 'Surgical mask', 'サージカルマスク'])], [L(['遺體護理', 'Care of the body', '死後の処置']), 3, 0, L(['隔離衣、面罩、手套', 'Gown, face shield, gloves', 'ガウン、フェイスシールド、手袋'])]],
      ['病人口鼻與穿刺處持續出血。沒有人戴護目鏡。', 'The patient bled continuously from mouth, nose and puncture sites. Nobody wore eye protection.', '患者は口、鼻、穿刺部から出血が続いていた。ゴーグルを着けた人はいなかった。']),
    intro: [['院長問：「是不是空氣傳染？要不要把整個急診的人都隔離？」急診當晚有六十人。', 'The director asks: "Is it airborne? Do we quarantine everyone who was in the emergency department?" There were sixty people there that night.', '院長が尋ねます。「空気感染なのか。救急にいた全員を隔離すべきか」。あの夜、救急には六十人いました。'],
    [['role', ['依每個人做的事與距離分組', 'Group people by what they did and how close they were', '一人ひとりの作業と距離で分ける'], 2], ['all', ['先全部隔離再說', 'Quarantine everyone first', 'まず全員を隔離する'], 1], ['air', ['請工務檢查空調', 'Have engineering check the air handling', '施設課に空調を点検してもらう'], 0]]],
    deduce: ['single', ['這張表最支持哪一種傳播方式？', 'Which mode of transmission does the table best support?', 'この表が最もよく支持する感染経路はどれですか。'],
      [['air', '空氣傳播，全急診都有風險', 'Airborne: the whole department was at risk', '空気感染。救急全体にリスクがあった'], ['blood', '直接接觸血液與體液噴濺，尤其是臉部', 'Direct contact with blood and splashes of body fluid, especially to the face', '血液や体液の飛まつへの直接接触。特に顔'], ['fomite', '共用的病歷與電腦鍵盤', 'Shared notes and keyboards', '共用のカルテとキーボード']],
      'blood', ['發病的四人全部在病人頭部與胸前工作，直接面對出血與抽吸的噴濺，而且眼睛沒有保護。站在兩公尺外給藥、記錄的三人同處一室卻無人發病：如果是空氣傳播，他們不會全身而退。做遺體護理的三人接觸最久，但穿了隔離衣與面罩，也無人發病。風險跟著「做了什麼、臉有沒有遮住」走，不跟著「在不在房間裡」走。',
        'All four who fell ill worked at the patient\'s head and chest, facing blood and spray from suction with nothing over their eyes. The three giving drugs and writing notes two metres away were in the same room and none fell ill, which would not be so if it were airborne. The three who laid out the body had the longest contact of all, wore gowns and face shields, and none fell ill either. Risk follows what people did and whether their faces were covered, not whether they were in the room.',
        '発症した四人は全員、患者の頭と胸のそばで作業し、出血と吸引の飛まつを正面から受けていました。目は守られていません。二メートル離れて投薬と記録をしていた三人は同じ部屋にいながら、誰も発症していません。空気感染なら、無事では済まなかったはずです。死後の処置をした三人は接触時間が最も長かったのに、ガウンとフェイスシールドを着けていて、やはり発症していません。リスクは「部屋にいたかどうか」ではなく、「何をしたか、顔を覆っていたか」に従っています。']],
    turn: [['院長鬆了口氣，然後又皺眉：「可是我們的護目鏡只有兩副。」', 'The director breathes out, then frowns again. "But we have two pairs of goggles."', '院長はほっと息をつき、それからまた眉をひそめます。「しかし、うちのゴーグルは二つしかない」。'],
    [['kit', ['今晚先用面罩替代，把急救防護包放在每一台急救車上，明天向道廳要貨', 'Use face shields tonight, put a resuscitation protection pack on every crash trolley, and ask the province for stock tomorrow', '今夜はフェイスシールドで代用し、蘇生用の防護セットをすべての救急カートに載せ、明日、道庁に物資を求める'], 2], ['refuse', ['在裝備到齊前不收疑似病例', 'Take no suspected cases until the equipment arrives', '装備がそろうまで、疑い例を受け入れない'], 0]]],
    close: [['你要決定隔離與追蹤的範圍。', 'You decide who is quarantined and who is followed.', '隔離と追跡の範囲を決めます。'],
      ['頭胸部作業者隔離觀察，其餘在場者自主健康監測，並寫成全院指引', 'Quarantine those who worked at head and chest, have the others monitor themselves, and write it up as hospital guidance', '頭と胸のそばで作業した人は隔離して観察し、ほかの立ち会い者は自己観察とする。これを院内の指針にまとめる'], ['當晚急診六十人全部隔離', 'Quarantine all sixty in the department that night', 'あの夜、救急にいた六十人を全員隔離する'], ['只追蹤已發病的四人', 'Follow only the four who are ill', '発症した四人だけを追跡する']],
    endings: {
      good: ['triumphant', ['急救車上的袋子', 'The bag on the crash trolley', '救急カートの上の袋'], ['急診沒有關。兩週後，同一間急救室又來了一位出血的病人，十個人上前，沒有人被感染。你寫的那一頁，被疾病管理廳拿去當全國指引的附件。', 'The emergency department stays open. Two weeks later another bleeding patient comes into the same bay, ten people step forward and nobody is infected. The KDCA takes your page as an annex to its national guidance.', '救急は閉じませんでした。二週間後、同じ蘇生室に、出血のある患者がまた運ばれてきます。十人が処置にあたり、誰も感染しませんでした。あなたの書いた一ページは、疾病管理庁の全国指針の付録になりました。'], [['ab.ho.seed', -1], ['ab.ho.intel', 2]]],
      mid: ['bittersweet', ['六十人', 'Sixty', '六十人'], ['六十人隔離十四天，沒有新增病例。這十四天，全郡唯一的急診室關著。有一位心肌梗塞的病人被送到九十分鐘外的醫院。', 'Sixty people are quarantined for fourteen days with no further cases. For those fourteen days the county\'s only emergency department is shut, and a patient with a heart attack is driven ninety minutes to another hospital.', '六十人が十四日間隔離され、新たな患者は出ませんでした。その十四日間、郡でただ一つの救急外来は閉じていました。心筋梗塞の患者が一人、九十分かけて別の病院に運ばれました。'], [['meter.front', 6]]],
      bad: ['grim', ['四個人', 'Four', '四人'], ['第五位是那天晚上負責抽吸、後來請假回老家的護理師。她在老家的醫院又做了一次同樣的事。', 'The fifth is a nurse who did the suction that night and then went on leave to her home town, where the same thing happened again in the local hospital.', '五人目は、あの夜に吸引を担当し、そのあと休暇で実家に帰った看護師でした。実家近くの病院で、同じことがもう一度起きました。'], [['ab.ho.seed', 2], ['ab.ho.var', 1]]],
    },
    debrief: {
      history: ['虛構案例，依據真實的 SFTS 院內感染報告改寫：感染者多為直接接觸病人血液或呼吸道分泌物的醫護人員，常發生在急救、插管等處置中。',
        'A fictional case modelled on real reports of hospital transmission of SFTS, in which those infected were mostly staff in direct contact with a patient\'s blood or respiratory secretions, often during resuscitation and intubation.',
        '架空の事例です。実際のSFTSの院内感染の報告をもとにしています。感染したのは、患者の血液や気道分泌物に直接触れた医療者が多く、蘇生や挿管などの処置の最中に起きています。'],
      lessons: [['暴露評估看的是「做了什麼」，不是「在不在場」。', 'Assess exposure by what a person did, not by whether they were present.', '曝露の評価は、「その場にいたか」ではなく「何をしたか」で行います。'],
        ['範圍訂得過大也有代價：一個郡唯一的急診室關門，本身就是一種傷害。', 'Too wide a net has a cost as well: closing a county\'s only emergency department is a harm in itself.', '範囲を広げすぎることにも代償があります。郡でただ一つの救急外来を閉じることは、それ自体が害です。']],
      sources: ['Kim WY et al. Nosocomial transmission of severe fever with thrombocytopenia syndrome in Korea. Clin Infect Dis 2015;60:1681', 'WHO. Infection prevention and control guidance for care of patients with suspected or confirmed viral haemorrhagic fever'],
      dramatized: ['醫院、人數與病毒皆為虛構。', 'The hospital, the numbers and the virus are invented.', '病院、人数、ウイルスはすべて架空です。'],
    },
  }),
];

const ENDINGS = [
  END('one_table', 'triumphant', { priority: 40, when: 'f.one_map f.joint_team f.searchers_protected m.coord>=65', ho: { delay: 2, seed: -1, intel: 2 }, twFlags: ['tw.f.ab_one_health_model'] },
    ['一張桌子', 'One table', '一つの机'],
    ['三個部會的人在同一張地圖前面坐了五個月。野豬還在，豬瘟還在，蜱明年還會出來。不一樣的是，明年四月有人知道該打給誰。',
      'People from three ministries sat in front of one map for five months. The boar are still there, swine fever is still there, and the ticks will be back next year. What is different is that next April somebody will know whom to ring.',
      '三つの部の職員が、五か月のあいだ、同じ地図の前に座りました。イノシシも豚熱も残っていて、マダニは来年また出てきます。違うのは、来年の四月、誰に電話すればいいかを知っている人がいることです。'],
    ['台灣拿到的不只是病例定義，還有一份三個部會共同署名的作業指引。農業部、環境部與疾管署的窗口，第一次被放在同一封信的收件人欄。', 'Taiwan receives more than a case definition: an operating guide signed by three ministries. Its own agriculture ministry, environment ministry and CDC appear together, for the first time, as recipients of one letter.', '台湾が受け取ったのは症例定義だけではなく、三つの部が連名で出した作業指針でした。台湾の農業部、環境部、疾病管制署の窓口が、初めて同じ手紙の宛先に並びました。']),
  END('pigs_saved', 'pyrrhic', { priority: 35, when: 'f.cull_fast m.coord<45', ho: { seed: 1, intel: -1 } },
    ['保住了豬', 'The pigs were saved', '豚は守られた'],
    ['豬瘟被擋在三座養豬場之內，這是了不起的成績。代價記在另一本帳上：搜索隊、獵人、撲殺人員，共四十七人。那本帳不歸農林畜產食品部管。',
      'Swine fever was held to three farms, which is a considerable achievement. The price is entered in another ledger: searchers, hunters and cull workers, forty-seven in all. That ledger does not belong to the agriculture ministry.',
      '豚熱は三つの養豚場までで食い止められました。見事な成果です。代償は別の帳簿に記されています。捜索隊、猟師、殺処分の作業者、合わせて四十七人。その帳簿は、農林畜産食品部のものではありません。'],
    ['台灣收到的是兩份互不提及的通報：一份談豬，一份談人。把它們放在一起讀的，是一位宜蘭的獸醫。', 'Taiwan receives two notices that do not mention each other: one about pigs, one about people. The person who reads them side by side is a vet in Yilan.', '台湾に届いたのは、互いに触れていない二つの通報でした。一つは豚の話、一つは人の話。その二つを並べて読んだのは、宜蘭の獣医でした。']),
  END('classified', 'grim', { priority: 36, when: '!f.army_counted !f.flyway_shared m.share<35', ho: { delay: -1, seed: 1, intel: -3, var: 1 } },
    ['機密', 'Classified', '機密'],
    ['統制線以北的數字沒有出現在任何報告裡。候鳥的資料留在研究者的硬碟裡。對外的說法始終是「國內的蜱媒病，例年水準」。',
      'The figures from north of the line appeared in no report. The bird data stayed on a researcher\'s hard disk. The line to the outside world remained: a domestic tick-borne disease, at the usual level.',
      '統制線の北の数字は、どの報告にも載りませんでした。渡り鳥のデータは、研究者のハードディスクに残されたままです。対外的な説明は最後まで、「国内のマダニ媒介感染症、例年並み」でした。'],
    ['宜蘭的醫院收到一位高燒出血的賞鳥客時，沒有人知道該懷疑什麼。急救室裡沒有人戴護目鏡。', 'When a hospital in Yilan admits a birdwatcher with high fever and bleeding, nobody knows what to suspect. Nobody in the resuscitation bay is wearing eye protection.', '宜蘭の病院に、高熱と出血のある探鳥客が運ばれてきたとき、何を疑えばよいのか誰にも分かりませんでした。蘇生室でゴーグルを着けている人はいませんでした。']),
  END('first_frost', 'bittersweet', { priority: 10, when: 'day>=0', ho: {} },
    ['初霜', 'First frost', '初霜'],
    ['霜降之後，事情自己停了。三個部會各自寫了自己的檢討報告，三份報告的建議事項，有七成是一樣的。',
      'After the frost it stopped by itself. Each of the three ministries wrote its own review, and seven in ten of the recommendations in the three reports are the same.',
      '霜が降りると、事態はひとりでに止まりました。三つの部はそれぞれ自分の検証報告を書きました。三つの報告の提言は、七割が同じです。'],
    ['台灣收到一張健康卡與一份延遲的通報。夠讓急診醫師問出「你最近有沒有去山上」。', 'Taiwan receives a health card and a late notice. Enough for an emergency doctor to ask, "Have you been in the hills lately?"', '台湾に届いたのは、健康カード一枚と、遅れた通報です。救急の医師が「最近、山に入りましたか」と尋ねるには足ります。']),
];

export default scenario({
  id, key: 'dmz', country: 'KOR', cc: 'kr', difficulty: 4,
  title: L(['鐵絲網', 'The Fence', '鉄柵']),
  tagline: L(['豬瘟不感染人。替豬瘟上山的人，被別的東西感染了。', 'Swine fever does not infect people. The people sent into the hills because of it caught something else.', '豚熱は人にうつらない。豚熱のために山へ入った人たちが、別のものに感染した。']),
  synopsis: L(['二〇三二年五月，江原道邊境。為了防堵非洲豬瘟而上山搜尋野豬屍體的居民，開始高燒、出血。病原是蜱帶著的一種新病毒。環境部管野豬，農林畜產食品部管養豬場，疾病管理廳管人，軍方管鐵絲網以北。你要讓他們坐在同一張地圖前。秋天，候鳥往南飛，還有一個台灣賞鳥團。',
    'May 2032, on the border in Gangwon. Residents sent into the hills to find wild boar carcasses, to hold back African swine fever, begin to run high fevers and bleed. The cause is a new virus carried by ticks. The environment ministry has the boar, the agriculture ministry the pig farms, the KDCA the people, and the army everything north of the fence. Your task is to get them in front of one map. In autumn the birds fly south, and there is a party of birdwatchers from Taiwan.',
    '二〇三二年五月、江原道の境界地域。アフリカ豚熱を防ぐためにイノシシの死骸を探して山に入った住民が、高熱と出血を起こし始めます。原因は、マダニが運ぶ新しいウイルス。イノシシは環境部、養豚場は農林畜産食品部、人は疾病管理庁、鉄柵の北は軍の担当です。あなたの仕事は、全員を一枚の地図の前に座らせること。秋には渡り鳥が南へ向かい、台湾から来た探鳥ツアーもいます。']),
  era: { year: 2032, startISO: '2032-05-10' },
  setting: { place: L(['韓國江原道與京畿道北部邊境（虛構的海安郡）', 'The border counties of Gangwon and northern Gyeonggi, Korea (fictional Haean county)', '韓国江原道と京畿道北部の境界地域（架空の海安郡）']), lat: 38.2, lon: 127.9, focus: ['KR-42'], spread: ['KR-41', 'KR-11', 'KR-43'] },
  pathogen: {
    id: 'ab-kr-imjin', base: 'nipah', fictional: true,
    over: { r0: 0.5, latent: 5, incub: 8, infectious: 8, serial: 11, presym: 0, asymp: 0.15, hosp: 0.6, hospDays: 12, ifr: 0.15, ifrPoor: 0.25, ageSkew: 1.2, disp: 0.3,
      season: { amp: 0.6, mode: 'summer' }, routes: { resp: 0, air: 0, contact: 0.15, fecal: 0, vector: 0.7, fluid: 0.15 }, noso: 0.35, spill: 0.6, mut: 0.2, seedInf: 3, preDays: 10, tags: ['vector', 'tick-borne', 'viral', 'zoonotic', 'haemorrhagic', 'novel'] },
    name: L(['臨津熱', 'Imjin fever', '臨津熱']), agentName: L(['臨津熱病毒（IJFV，虛構）', 'Imjin fever virus (IJFV, fictional)', '臨津熱ウイルス（IJFV、架空）']),
    syndrome: L(['高燒、血小板與白血球減少、腸胃道症狀，重症出現出血與多重器官衰竭', 'High fever, low platelets and white cells, gut symptoms, and in severe cases bleeding and multi-organ failure', '高熱、血小板と白血球の減少、消化器症状。重症では出血と多臓器不全']),
    desc: L(['虛構的蜱媒病毒。主要經蜱叮咬感染，也可經病人血液與體液在照護時傳播。', 'A fictional tick-borne virus, acquired chiefly from tick bites and also from patients\' blood and body fluids during care.', '架空のマダニ媒介ウイルス。主にマダニにかまれて感染し、看護や処置の際に患者の血液・体液からもうつります。']),
  },
  desks: ['kr.phc', 'kr.eis', 'kr.kdca', 'kr.me', 'kr.mafra', 'kr.mnd', 'kr.sido', 'kr.hosp', 'kr.cdsc'],
  start: { funds: 200, pc: 50, meters: { coord: -15, front: 10 }, flags: [] },
  acts: [
    { id: 1, days: [0, 14], title: L(['野豬', 'The boar', 'イノシシ']), brief: L(['一個郡的保健所與三個部會。', 'One county health centre and three ministries.', '一つの郡の保健所と、三つの部。']) },
    { id: 2, days: [14, 45], title: L(['圍籬', 'The fence', '柵']), brief: L(['獵人、長者、步道與急救室。', 'Hunters, old people, trails and the resuscitation bay.', '猟師、高齢者、トレイル、蘇生室。']) },
    { id: 3, days: [45, 100], title: L(['One Health', 'One Health', 'ワンヘルス']), brief: L(['撲殺、預算與機密。', 'The cull, the budget and the classified.', '殺処分、予算、機密。']) },
    { id: 4, days: [100, 170], title: L(['候鳥', 'Birds of passage', '渡り鳥']), brief: L(['往南飛的，不只是鳥。', 'More than birds is flying south.', '南へ向かうのは、鳥だけではない。']) },
  ],
  cine: {
    opening: L(['清晨的山脊，霧還沒散。一道鐵絲網沿著稜線向兩邊延伸到看不見的地方。網子這一邊，三個穿雨鞋的人用一根木棍扛著什麼，慢慢往下走。', 'A ridge at dawn with the mist still on it. A wire fence runs along the crest out of sight in both directions. On this side three people in rubber boots carry something slung from a pole, slowly, downhill.', '明け方の尾根。霧はまだ晴れていません。鉄柵が稜線に沿って、両側とも見えなくなるまで続いています。柵のこちら側を、長靴の三人が、棒に何かをつるして担ぎ、ゆっくり下りていきます。']),
    handoff: L(['十月，鐵原平原。上千隻鶴同時從收割後的稻田起飛，轉向南方。同一個早晨，仁川機場，二十四個背著長鏡頭的人在排隊託運腳架。兩條路線，在蘭陽平原交會。', 'October on the Cheorwon plain. A thousand cranes and more rise at once from the stubble and turn south. The same morning at Incheon, twenty-four people with long lenses queue to check in their tripods. The two routes meet on the Lanyang plain.', '十月、鉄原平野。千羽を超えるツルが、刈り入れの済んだ田から一斉に飛び立ち、南へ向きを変えます。同じ朝、仁川空港では、長いレンズを背負った二十四人が、三脚を預ける列に並んでいます。二つの経路は、蘭陽平野で交わります。']),
  },
  events, scenes: SCENES, endings: ENDINGS,
  handoff: {
    route: { kind: 'eco-tour-and-flyway', title: L(['賞鳥團返國，以及候鳥攜帶的蜱', 'A returning birdwatching party, and ticks carried by migrating birds', '帰国する探鳥ツアーと、渡り鳥が運ぶマダニ']),
      text: L(['被蜱叮咬的賞鳥團員返回宜蘭後發病並就醫；同一個月，帶著幼蜱的候鳥抵達蘭陽溪口與關渡的濕地。前者是立即的院內風險，後者是明年春天的問題。', 'A birdwatcher bitten by a tick falls ill after returning to Yilan and goes to hospital. In the same month birds carrying larval ticks reach the wetlands at the Lanyang estuary and Guandu. The first is an immediate risk in hospital. The second is next spring\'s problem.', 'マダニにかまれた探鳥客が、宜蘭に戻ってから発症し、受診します。同じ月、幼ダニを付けた渡り鳥が、蘭陽渓の河口と関渡の湿地に着きます。前者は今すぐの院内リスク、後者は来年の春の問題です。']) },
    entry: { port: L(['桃園國際機場（賞鳥團）與蘭陽溪口濕地（候鳥）', 'Taoyuan International Airport (the party) and the Lanyang estuary wetland (the birds)', '桃園国際空港（ツアー）と蘭陽渓河口の湿地（渡り鳥）']), county: 'TW-ILA', second: { county: 'TW-TPE', share: 0.3, minSeed: 3 } },
    taiwan: { scenario: 'tw.sc.twenty_one_days', simScenario: 'nipah', overrides: { r0: 0.5, noso: 0.35, spill: 0.3, routes: { resp: 0, air: 0, contact: 0.15, fecal: 0, vector: 0.7, fluid: 0.15 } },
      note: L(['沿用「二十一天」的高致死率接觸者追蹤規則，加上蜱媒溢出。台灣階段的 One Health 對口是農業部、環境部與疾管署，並有本土的蜱與山羌、野豬。', 'Uses the high-fatality contact-tracing rules of "Twenty-One Days" with tick-borne spillover added. The One Health counterparts in the Taiwan phase are the agriculture ministry, the environment ministry and Taiwan CDC, with local ticks, muntjac and wild boar.', '「二十一日間」の、致命率の高い感染症の接触者追跡ルールを引き継ぎ、マダニからの感染を加えます。台湾でのワンヘルスの相手は農業部、環境部、疾病管制署で、在来のマダニ、キョン、イノシシがいます。']) },
    base: { arrivalDay: 8, seed: 1, intel: 40 },
    modifiers: [
      MOD('card', 'f.tour_card', { intel: 18, delay: 3, seedMul: 0.6, twFlag: 'tw.f.ab_bilateral_channel' }, ['賞鳥團全員有觀察卡，蜱已送驗，台灣疾管署已獲通知。', 'Every member of the party has a monitoring card, the tick has been tested and Taiwan CDC has been told.', 'ツアーの全員が観察カードを持ち、マダニは検査済みで、台湾の疾病管制署にも連絡が届いている。']),
      MOD('missed', 'f.tour_missed', { intel: -10, seedMul: 2, twFlag: 'tw.f.ab_clinic_exposure' }, ['沒有任何提醒。宜蘭的急診室不知道該防什麼。', 'No warning at all. The emergency room in Yilan does not know what to guard against.', '注意喚起は何もない。宜蘭の救急外来は、何に備えるべきかを知らない。']),
      MOD('ipc', 'f.ipc_issued', { intel: 8, twFlag: 'tw.f.ab_ipc_guidance' }, ['急救防護指引可直接沿用。', 'The resuscitation precautions can be adopted as they stand.', '蘇生時の防護指針を、そのまま使える。']),
      MOD('flyway', 'f.flyway_shared', { intel: 10, twFlag: 'tw.f.ab_flyway_alert' }, ['候鳥繫放站已知道要採蜱。', 'The bird-ringing stations know to collect ticks.', '標識調査の拠点は、マダニを採るべきだと知っている。']),
      MOD('trial', 'f.trial_started', { intel: 5, twFlag: 'tw.f.ab_trial_open' }, ['治療試驗開放台灣的醫院加入。', 'The treatment trial is open to hospitals in Taiwan.', '治療の臨床試験に、台湾の病院も参加できる。']),
      MOD('trails', 'f.trails_open', { seedMul: 1.5 }, ['步道全面開放，團員暴露機會較高。', 'The trails were fully open and the party\'s exposure was higher.', 'トレイルは全面開放で、参加者が曝露する機会が多かった。']),
    ],
    variants: [],
  },
});
