// Taiwan, January 2021: a nosocomial cluster in a regional hospital. The clock is the antagonist; the hospital and
// the people in it are kept generic, because this case is about a system under load, not about who to blame.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, doc, table, links, timeline } from '../dsl.js';

export default {
  id: 'cf.tw-hospital-2021', kind: 'frontline', structure: 'clock',
  era: { year: 2021, place: T('台灣北部某區域醫院', 'A regional hospital in northern Taiwan', '台湾北部のある地域病院'), lat: 24.99, lon: 121.31 },
  title: T('同一個護理站', 'The Same Nursing Station', '同じナースステーション'),
  subtitle: T('2021 年 1 月醫院內新冠肺炎群聚事件', 'The hospital COVID-19 cluster of January 2021', '2021年1月 病院内の新型コロナ集団感染'),
  teaser: T(
    '一位住院醫師確診。他照顧過一位境外移入的重症病人。從這一刻起，你要同時處理一家醫院、數千名接觸者，和一個沒有人說得準的潛伏期。',
    'A resident physician tests positive. He had cared for a severely ill imported case. From this moment you are handling a hospital, thousands of contacts, and an incubation period nobody can pin down.',
    '研修医が一人、陽性となります。彼は輸入例の重症患者を担当していました。この瞬間から、一つの病院と数千人の接触者、そして誰にも言い切れない潜伏期を同時に相手にすることになります。'),
  pov: T('區管制中心疫調人員，進駐醫院前進指揮所', 'An investigator from the regional centre for disease control, posted to the hospital command post', '区管制センターの疫学調査担当。病院の前進指揮所に入る'),
  difficulty: 5, minutes: 16, tags: ['covid-19', 'nosocomial', 'taiwan', 'frontline', 'zoning', 'contact-tracing'],
  clock: { unit: 'day', budget: 14, label: T('自第一位醫師確診起', 'Days since the first physician was confirmed', '最初の医師の確定からの日数') },
  vars: { ipc: 0, reach: 0 },
  start: 'n.first',
  nodes: {
    'n.first': scene(T(
      '一月中旬，深夜。這家區域醫院的一位住院醫師確診，是國內第一位染疫的醫師。他在前幾週照顧過一位自國外返台的重症病人。\n\n你抵達醫院時，大廳的燈還亮著。護理長把排班表攤在桌上：同一個護理站，同一批人，兩班輪。',
      'Mid-January, late at night. A resident physician at this regional hospital is confirmed, the first doctor in the country to be infected. Weeks earlier he had cared for a severely ill patient who had returned from abroad.\n\nWhen you arrive the lights in the lobby are still on. The head nurse spreads the rota on the table: one nursing station, the same people, two shifts.',
      '一月中旬の深夜。この地域病院の研修医が一人、確定しました。国内で最初に感染した医師です。数週間前、国外から帰国した重症患者を担当していました。\n\n到着すると、ロビーの明かりはまだついています。看護師長が勤務表を広げます。同じナースステーション、同じ顔ぶれ、二交代。'),
    [
      pick('both', 'd.chain', T('今晚同時做兩件事：畫出他的院內動線，並清查同一護理站的所有人員', 'Do two things tonight: map his movements inside the hospital, and list everyone at that nursing station', '今夜のうちに二つを行う。院内の動線を描き、同じナースステーションの全員を洗い出す'), { cost: { time: 1 }, add: { ipc: 1, reach: 1 } }),
      pick('wait', 'd.chain', T('先等基因定序與院方內部調查結果', 'Wait for the sequencing and the hospital\'s own inquiry', '配列解析と病院内部の調査結果を待つ'), { cost: { time: 1 } }),
    ], { mood: 'crisis', show: ['x.chain'] }),
    'd.chain': deduce('single', T('醫院內的傳播鏈，最應該先往哪裡找？', 'Where should you look first for the chain inside a hospital?', '院内の伝播鎖は、まずどこを探すべきでしょうか。'), [
      ['shared', '共用空間與共用人力：護理站、值班室、交班、茶水間——人在那裡脫下口罩、靠得很近、待得很久', 'Shared space and shared staff: the nursing station, the on-call room, handover, the tea room, where masks come off, people stand close and stay a long time', '共有の空間と共有の人員。ナースステーション、当直室、申し送り、給湯室。そこでマスクは外れ、距離は近く、滞在は長い'],
      ['ward', '只需追查確診病人住過的病房', 'Only the ward where the confirmed patient was treated needs tracing', '確定患者が入院していた病棟だけを追えばよい'],
      ['vent', '空調系統，因為病毒一定循風管傳播', 'The ventilation, because the virus must travel in the ducts', '空調設備。ウイルスは必ずダクトを通るから'],
      ['visitors', '只追查訪客，因為員工都有防護', 'Only visitors, since staff are protected', '面会者だけを追う。職員は防護しているから'],
    ], 'shared', T(
      '醫院裡最危險的地方往往不是病房，而是工作人員之間的共用空間：那裡沒有病人，所以沒有人把它當成照護場所，口罩因此被拿下來。\n\n這起事件的傳播被認為發生在同一護理站工作的人之間，並延伸到同住家人。追查要同時涵蓋「照顧病人的接觸」與「同事之間的接觸」。',
      'The most dangerous place in a hospital is often not the ward but the shared space between staff: there are no patients there, so nobody treats it as a care setting, and the masks come off.\n\nIn this event transmission was held to have occurred among people working at the same nursing station, and then to a household member. Tracing must cover both contact with patients and contact between colleagues.',
      '病院で最も危ういのは病室ではなく、職員同士の共有空間であることが多いのです。そこに患者はおらず、誰もケアの場とみなさないため、マスクが外れます。\n\nこの事案では、同じナースステーションで働く人々の間で伝播が起き、同居家族にも及んだと考えられています。追跡は、患者へのケアによる接触と、同僚同士の接触の両方を覆う必要があります。'), 'n.zone'),
    'n.zone': scene(T(
      '第二天早上。院方問：要不要把整家醫院分艙分流？\n\n分艙需要空間、人力與時間：專責病房、單獨動線、固定團隊、不同的更衣與休息區。做一半的分艙，有時比不做更危險，因為它讓人以為已經分開了。',
      'The second morning. The hospital asks whether to zone the whole building.\n\nZoning needs space, staff and time: dedicated wards, separate routes, fixed teams, separate changing and rest areas. Half-done zoning is sometimes more dangerous than none, because it persuades people they are already separated.',
      '二日目の朝。病院側が問います。全館を区画分けするべきか。\n\n区画分けには空間、人手、時間が要ります。専用病棟、独立した動線、固定チーム、別々の更衣と休憩の場所。中途半端な区画分けは、分かれていると思い込ませる分、何もしないより危ういことがあります。'),
    [
      pick('zone', 'n.staff', T('全院分艙分流，三天內完成專責病房與獨立動線', 'Zone the whole hospital: dedicated wards and separate routes within three days', '全館を区画分けし、三日以内に専用病棟と独立動線を整える'), { cost: { time: 3 }, add: { ipc: 2 } }),
      pick('ward', 'n.staff', T('只封閉受影響的病房，其餘照常運作', 'Close the affected ward only and keep the rest running', '影響を受けた病棟のみ閉鎖し、他は通常どおり運用する'), { cost: { time: 1 } }),
    ], { mood: 'crisis' }),
    'n.staff': scene(T(
      '人力是第一個撞牆的地方。同一護理站的人要隔離，剩下的人就得頂班；頂班的人累了，防護就會鬆。\n\n有人提議：乾脆讓已採檢陰性的同仁先回來上班。',
      'Staffing is the first wall you hit. The people from that nursing station must isolate, so the rest cover their shifts; tired people wear protection badly.\n\nSomebody proposes bringing colleagues with a negative test back to work early.',
      '最初にぶつかる壁は人手です。同じナースステーションの人員が隔離されれば、残りが穴を埋めます。疲れた人の防護は緩みます。\n\n検査が陰性だった同僚を先に復帰させてはどうか、という案が出ます。'),
    [
      pick('rotate', 'n.wide', T('向外調度人力並安排輪替休息，隔離期不以單次陰性縮短', 'Bring in staff from outside and rotate rest; do not shorten isolation on a single negative test', '外部から人員を調達し、休息の輪番を組む。一度の陰性で隔離期間を短縮しない'), { cost: { time: 2 }, add: { ipc: 1, reach: 1 } }),
      pick('recall', 'n.wide', T('讓採檢陰性者提前返回工作', 'Let those with a negative test come back early', '陰性の者を前倒しで復帰させる'), { cost: { time: 1 }, add: { ipc: -1 } }),
    ], { mood: 'crisis' }),
    'n.wide': scene(T(
      '第四天，確診擴及護理人員與主治醫師，一位確診者的同住家人也確診。\n\n現在的問題是匡列範圍。這段期間出院與轉院的病人散在各地；如果把他們全部納入居家隔離，數字會從幾百變成幾千，社會壓力會立刻湧上來。',
      'By the fourth day the confirmations include nursing staff and an attending physician, and a household member of one of them.\n\nNow the question is scope. Patients discharged or transferred during the period are scattered across the country. Include them all in home isolation and the number goes from hundreds to thousands, and the public pressure arrives at once.',
      '四日目、確定者は看護職員と主治医に及び、ある確定者の同居家族も確定します。\n\n次の問題は対象範囲です。この間に退院・転院した患者は各地に散っています。全員を自宅隔離の対象に含めれば、数は数百から数千になり、社会的な圧力がただちに押し寄せます。'),
    [
      pick('wide', 'd.scope', T('擴大匡列：涵蓋該期間曾在院內的病人、陪病者與出院轉院者', 'Widen the net: everyone who was in the building during the period, carers and discharged or transferred patients included', '対象を広げる。その期間に院内にいた患者、付き添い、退院・転院者まで含める'), { cost: { time: 3 }, add: { reach: 2 } }),
      pick('narrow', 'd.scope', T('只匡列同病房與直接照護接觸者', 'Limit it to the same ward and direct care contacts', '同じ病棟と直接ケアした接触者に限る'), { cost: { time: 1 } }),
    ], { mood: 'crisis', show: ['x.scale'] }),
    'd.scope': deduce('multi', T('在院內群聚中，哪些人應納入居家隔離？（可複選）', 'In a hospital cluster, who belongs in home isolation? (Select all that apply)', '院内集団感染で、自宅隔離の対象とすべきはどの人でしょうか（複数選択）。'), [
      ['staff', '確診者工作期間同一單位的人員，不論採檢結果', 'Staff of the same unit during the period concerned, whatever their test result', '該当期間に同じ部署にいた職員。検査結果にかかわらず'],
      ['pat', '同期間住在相關病房的病人與其陪病家屬', 'Patients on the relevant wards during the period, and their family carers', '同期間に関係病棟にいた患者と、その付き添い家族'],
      ['out', '同期間自該院出院或轉院、風險較高的病人', 'Higher-risk patients discharged or transferred from the hospital during the period', '同期間に当該病院から退院・転院した、よりリスクの高い患者'],
      ['all', '該院所在縣市的全部居民', 'Every resident of the county where the hospital stands', '当該病院の所在する県市の全住民'],
    ], ['staff', 'pat', 'out'], T(
      '單次陰性不能解除隔離：它只代表採檢當下。潛伏期之內，陰性是暫時的。\n\n出院與轉院的病人是最容易被漏掉的一群，他們把醫院帶回了家與另一家機構。實際事件中，特定期間內出院或轉院的高風險病人被納入居家隔離，居家隔離人數在數日內由兩千餘人增至四千餘人。\n\n把全縣市納入隔離不是防疫，是放棄分辨。',
      'A single negative does not end isolation: it describes the moment of sampling only. Inside the incubation period a negative is temporary.\n\nDischarged and transferred patients are the group most easily missed; they carry the hospital home and into another institution. In the real event, higher-risk patients discharged or transferred during a defined period were placed in home isolation, and the number under isolation rose from about two thousand to over four thousand within days.\n\nIsolating a whole county is not control; it is giving up on telling people apart.',
      '一度の陰性では隔離を解けません。それは採取した瞬間を表すだけです。潜伏期の内側では、陰性は一時的なものです。\n\n最も漏れやすいのは退院・転院した患者です。彼らは病院を自宅へ、そして別の施設へ持ち帰ります。実際の事案では、定められた期間に退院・転院した高リスクの患者が自宅隔離の対象となり、隔離対象者は数日で二千人余りから四千人余りへと増えました。\n\n県市の全住民を隔離することは防疫ではなく、見分けることをあきらめることです。'), 'n.evac'),
    'n.evac': scene(T(
      '第七天。指揮中心在醫院設前進指揮所。有人提出最重的那個選項：把病人清空。\n\n清空不是關門。它意味著把數百名住院病人一個一個評估、安排、轉送到其他醫院，同時不讓轉送本身變成下一條傳播鏈。',
      'Day seven. A forward command post is set up in the hospital. The heaviest option is on the table: empty the building of patients.\n\nEmptying is not closing. It means assessing several hundred inpatients one by one, arranging places and moving them to other hospitals, without the transfers becoming the next chain.',
      '七日目。指揮センターが院内に前進指揮所を置きます。最も重い選択肢が机に上ります。入院患者を空にすることです。\n\n空にするとは閉めることではありません。数百人の入院患者を一人ずつ評価し、受け入れ先を手配し、他院へ移すことです。しかも、その搬送自体が次の伝播鎖にならないようにしなければなりません。'),
    [
      pick('plan', 'n.comms', T('依風險分級清空，逐床評估、分流轉送並追蹤到院後狀況', 'Empty it by risk: assess bed by bed, route the transfers, and follow each patient at the receiving hospital', 'リスク別に空ける。病床ごとに評価し、搬送先を振り分け、受け入れ後の状況まで追う'), { cost: { time: 3 }, add: { ipc: 2, reach: 1 } }),
      pick('fast', 'n.comms', T('盡快清空，細節由各接收醫院自行處理', 'Empty it as fast as possible and leave the detail to the receiving hospitals', 'できるだけ早く空け、細部は受け入れ各院に委ねる'), { cost: { time: 2 } }),
    ], { mood: 'crisis' }),
    'n.comms': scene(T(
      '外面的世界也在運作。醫院的名字出現在新聞上，附近的店家開始拒絕醫護進門，有護理師的孩子在學校被同學躲開。\n\n同時，隔離中的四千多人需要知道：我被隔離多久？誰來送物資？我的工作怎麼辦？沒有人回答的時候，謠言會回答。',
      'The world outside is also at work. The hospital\'s name is in the news, nearby shops begin to turn staff away, and a nurse\'s child is avoided at school.\n\nMeanwhile four thousand people in isolation need to know how long, who brings supplies, what happens about work. When nobody answers, rumour answers.',
      '外の世界も動いています。病院の名が報道に出て、近隣の店が職員を断り始め、看護師の子どもが学校で避けられます。\n\n一方、隔離中の四千人余りは知る必要があります。いつまでなのか、物資は誰が届けるのか、仕事はどうなるのか。誰も答えないとき、噂が答えます。'),
    [
      pick('open', 'n.death', T('每天公布一次：匡列範圍、採檢進度、解隔條件，並設專線與物資支援', 'Publish once a day: the scope, the testing progress, the criteria for release, with a helpline and supplies', '日に一度公表する。対象範囲、検査の進捗、解除の条件。併せて専用電話と物資の支援を設ける'), { cost: { time: 2 }, add: { reach: 1 } }),
      pick('min', 'n.death', T('以最少的說明維持秩序，避免放大事件', 'Keep explanation to a minimum to hold order and not amplify the event', '説明を最小限にして秩序を保ち、事案を増幅させない'), { cost: { time: 1 }, add: { reach: -1 } }),
    ], { mood: 'tension' }),
    'n.death': scene(T(
      '第十一天，一位與這起事件相關的病人過世。\n\n前進指揮所裡沒有人說話。有人把白板上的數字改掉，然後繼續打電話。',
      'On the eleventh day a patient linked to the cluster dies.\n\nNobody in the command post says anything. Someone changes the number on the whiteboard and goes back to the telephone.',
      '十一日目、この事案に関係する患者が一人亡くなります。\n\n前進指揮所では誰も口を開きません。ホワイトボードの数字が書き換えられ、また電話がかけられます。'),
    go('d.learn', T('繼續', 'Continue', '続ける'), { cost: { time: 1 } }), { mood: 'elegy' }),
    'd.learn': deduce('single', T('事後最常見的說法是「這家醫院分艙分流沒做好」。對這句話，最準確的評論是什麼？', 'The commonest verdict afterwards is that the hospital failed at zoning. What is the most accurate comment on that?', '事後に最も多い評は「この病院は区画分けができていなかった」です。この言い方への最も正確な論評は何でしょうか。'), [
      ['capacity', '分艙分流需要空間、人力與可替換的班表；當這些條件不存在時，它是一個資源問題，不只是執行態度問題', 'Zoning needs space, staff and a rota that can be replaced; where those do not exist it is a question of resources, not only of diligence', '区画分けには空間、人手、差し替え可能な勤務表が要る。それらがなければ、態度の問題ではなく資源の問題である'],
      ['blame', '確實就是該院疏於執行，應以此為結論', 'The hospital was indeed negligent, and that should be the conclusion', '実際に当該病院の執行が不十分であり、それを結論とすべきである'],
      ['impossible', '醫院內感染無法預防，不必檢討', 'Hospital infection cannot be prevented, so there is nothing to review', '院内感染は防げないので、検討の必要はない'],
      ['luck', '這完全是運氣問題', 'It is purely a matter of luck', '完全に運の問題である'],
    ], 'capacity', T(
      '當時也有專家指出，把院內感染一律歸因於「分艙分流沒做好」是不準確的說法；醫界則指出人力不足使分艙難以落實。兩件事可以同時為真：執行有改善空間，而條件本身也不足。\n\n檢討若停在歸咎，下一家醫院得到的只有恐懼；檢討若指出需要多少空間、多少人力、多少錢，下一家醫院才拿得到工具。',
      'Experts at the time pointed out that putting every hospital infection down to "zoning not done properly" is inaccurate, while the profession pointed out that short staffing makes zoning hard to carry out. Both can be true: execution can improve and the conditions themselves are inadequate.\n\nA review that stops at blame gives the next hospital only fear. A review that states how much space, how many staff and how much money are needed gives the next hospital tools.',
      '当時、院内感染をすべて「区画分けの不備」に帰するのは正確でないと指摘する専門家がおり、医療界は人手不足が区画分けの実行を難しくしていると指摘しました。両方が同時に真でありえます。実行に改善の余地があり、かつ条件そのものが足りていない。\n\n責任追及で終わる検討は、次の病院に恐れだけを残します。必要な空間、人手、費用を示す検討は、次の病院に道具を渡します。'), 'n.reopen'),
    'n.reopen': scene(T(
      '一個多月後，醫院分階段恢復門診。走廊重新開放的那天，牆上還貼著動線指引的膠帶。\n\n最後一份報告要送出去了。',
      'More than a month later the hospital reopens in stages. On the day the corridors reopen, the tape marking the routes is still on the floor.\n\nThe final report is going out.',
      '一か月あまり後、病院は段階的に外来を再開します。廊下が開いた日、動線を示すテープはまだ床に残っています。\n\n最後の報告書が出ようとしています。'),
    [
      pick('a', 'e.held', T('送出報告', 'Send the report', '報告を送る'), { requires: [gte('ipc', 4), gte('reach', 2)] }),
      pick('b', 'e.late', T('送出報告', 'Send the report', '報告を送る'), { requires: [gte('ipc', 4), lt('reach', 2)] }),
      pick('c', 'e.late', T('送出報告', 'Send the report', '報告を送る'), { requires: [lt('ipc', 4), gte('reach', 2)] }),
      pick('d', 'e.spread', T('送出報告', 'Send the report', '報告を送る'), { requires: [lt('ipc', 4), lt('reach', 2)] }),
    ], { mood: 'calm', show: ['x.timeline'] }),
    'e.held': ending('e.held', 'bittersweet', T('二十一個名字', 'Twenty-one Names', '二十一の名前'), T(
      '這起群聚累計約二十餘例，包含一位病人死亡。它沒有擴散到社區，因為分艙、清空、擴大匡列與每天一次的說明同時做到了，而不是只做到其中一項。\n\n報告的最後寫著所需的條件：每一家收治高風險病人的醫院需要多少獨立動線、多少可替換的人力、多少經費。那一頁後來被引用在預算會議上。\n\n代價仍然留在原地：被躲開的孩子，被拒絕進門的護理師，以及那一位沒有回家的病人。',
      'The cluster came to some twenty cases and one patient died. It did not reach the community, because zoning, evacuation, a wide net and a daily explanation were all done, not only one of them.\n\nThe last page of the report sets out the conditions: how many separate routes, how much replaceable staffing, how much money a hospital receiving high-risk patients needs. That page was later quoted in budget meetings.\n\nThe cost stayed where it was: a child avoided at school, a nurse turned away at a shop door, and one patient who did not go home.',
      'この集団感染は二十例余りとなり、患者一人が亡くなりました。地域には広がりませんでした。区画分け、患者の搬出、広い対象設定、日々の説明のすべてが行われたからであり、どれか一つだけではなかったからです。\n\n報告の末尾には必要な条件が記されます。高リスクの患者を受け入れる病院に、独立した動線がいくつ、差し替え可能な人員がどれだけ、費用がいくら要るのか。その一枚は、のちに予算の会議で引用されました。\n\n代償はその場に残りました。学校で避けられた子ども、店先で断られた看護師、そして家に帰らなかった患者一人です。'),
    [fx('nosocomialControl', 3), fx('publicTrust', 1)]),
    'e.late': ending('e.late', 'pyrrhic', T('慢了幾天的那幾件事', 'The Things That Came a Few Days Late', '数日遅れた事ども'), T(
      '群聚最後停住了，但有幾件事慢了幾天：不是分艙慢了，就是匡列窄了，或者沒有人每天出來說明。\n\n後來的傳播鏈都發生在那幾天的縫隙裡，而且每一條都可以在事後畫出來。報告寫得很完整，讀的人記得的是數字，不是那幾天。',
      'The cluster did stop, but several things came a few days late: either the zoning, or the width of the net, or the daily explanation that nobody gave.\n\nEvery later chain happened in the gap of those days, and every one of them can be drawn afterwards. The report is thorough; what readers remember is the number, not the days.',
      '集団感染は止まりましたが、いくつかのことが数日遅れました。区画分けか、対象範囲の広さか、毎日の説明か。\n\nその後の伝播鎖はすべて、その数日の隙間で起きました。どれも事後に図示できます。報告は丁寧に書かれ、読む人が覚えているのは数字であって、その数日ではありません。'),
    [fx('nosocomialControl', 1)]),
    'e.spread': ending('e.spread', 'grim', T('出院的那些人', 'The Ones Who Were Discharged', '退院した人たち'), T(
      '匡列停在病房的門口，分艙停在紙上。兩週後，鄰近的兩家機構各自出現病例，而它們的共同點是：曾經接收過這家醫院轉出的病人。\n\n事後的檢討把責任寫給了個別人員。隔年，另一家醫院在同樣的條件下，走了同樣的路。',
      'The net stopped at the ward door and the zoning stayed on paper. A fortnight later two nearby institutions each had cases, and what they had in common was that both had received patients transferred from this hospital.\n\nThe review assigned responsibility to individuals. The following year another hospital, under the same conditions, went the same way.',
      '対象範囲は病棟の戸口で止まり、区画分けは紙の上に留まりました。二週間後、近隣の二つの施設でそれぞれ患者が出ます。共通点は、どちらもこの病院から転院した患者を受け入れていたことでした。\n\n事後の検討は責任を個々の職員に書きました。翌年、別の病院が同じ条件のもとで同じ道をたどります。'),
    [fx('nosocomialControl', -2), fx('publicTrust', -2)]),
    'e.timeout': ending('e.timeout', 'grim', T('時間先用完了', 'The Time Ran Out First', '先に尽きたのは時間'), T(
      '每一件事你都做得很仔細，而病毒的潛伏期不等人。當你還在逐床評估、逐戶通知的時候，第二代、第三代病例已經在院外出現了。\n\n疫調的難處從來不是不知道該做什麼，而是在同一天之內做不完所有該做的事。事後的時間軸上，每一個決定都正確，而順序錯了。',
      'Everything was done carefully, and the incubation period does not wait. While you were still assessing bed by bed and notifying household by household, second and third generation cases appeared outside the hospital.\n\nThe difficulty of field investigation is never in knowing what to do; it is that not all of it fits into the same day. On the timeline afterwards every decision is right, and the order is wrong.',
      'どれも丁寧に行われました。しかし潜伏期は待ってくれません。病床を一つずつ評価し、一軒ずつ連絡しているうちに、二代目、三代目の患者が院外に現れていました。\n\n疫学調査の難しさは、何をすべきか分からないことではなく、すべきことのすべてが同じ一日に収まらないことにあります。事後の時系列では、どの判断も正しく、順序だけが誤っています。'),
    [fx('nosocomialControl', -1), fx('timeLost', 1)]),
  },
  exhibits: {
    'x.chain': links(T('事件初期的關係圖', 'The relationships early in the event', '事案初期の関係図'),
      [['imported', 'case', T('境外移入重症病人', 'A severely ill imported case', '輸入例の重症患者')],
        ['doc', 'case', T('住院醫師（國內第一位確診醫師）', 'A resident physician, the first doctor confirmed in the country', '研修医（国内で最初に確定した医師）')],
        ['house', 'contact', T('同住家人（護理人員）', 'A household member, a nurse', '同居家族（看護職員）')],
        ['station', 'place', T('同一護理站', 'The same nursing station', '同じナースステーション')],
        ['nurse', 'contact', T('同站護理人員', 'Nursing staff at that station', '同じステーションの看護職員')],
        ['vs', 'contact', T('主治醫師', 'An attending physician', '主治医')],
        ['disch', 'contact', T('該期間出院與轉院病人', 'Patients discharged or transferred during the period', 'その期間に退院・転院した患者')]],
      [['imported', 'doc', T('照護接觸', 'Contact through care', 'ケアによる接触')],
        ['doc', 'house', T('同住', 'Household', '同居')],
        ['doc', 'station', T('工作地點', 'Place of work', '勤務先')],
        ['station', 'nurse', T('共用空間與交班', 'Shared space and handover', '共有空間と申し送り')],
        ['station', 'vs', T('共用空間', 'Shared space', '共有空間')],
        ['station', 'disch', T('最容易被漏掉的一層', 'The layer most easily missed', '最も漏れやすい層')]]),
    'x.scale': table(T('居家隔離人數的變化（公開報導整理）', 'People under home isolation, as reported', '自宅隔離の対象者数の推移（報道による整理）'),
      [T('時點', 'Date', '時点'), T('居家隔離人數', 'People under home isolation', '自宅隔離の人数'), T('說明', 'Note', '注')], [
        [T('擴大匡列後數日', 'A few days after the net was widened', '対象拡大の数日後'), T('約 2,900–3,500', 'About 2,900 to 3,500', '約2,900〜3,500'), T('不同日期的報導數字不同', 'Reports give different numbers on different days', '報道の日付により数字が異なる')],
        [T('再數日後', 'A few days later again', 'さらに数日後'), T('約 4,100', 'About 4,100', '約4,100'), T('納入特定期間出院與轉院的高風險病人', 'After including higher-risk patients discharged or transferred during a defined period', '定められた期間に退院・転院した高リスク患者を含めた後')],
        [T('事件累計確診', 'Cases in the cluster', '事案の累計確定者'), T('約 20 餘例', 'Some twenty cases', '二十例余り'), T('含一位相關病人死亡；中途各日報導數字不一', 'Including the death of one patient; daily figures during the event differ between reports', '関係する患者一人の死亡を含む。期間中の日別の数字は報道により異なる')],
      ], T('此表用於顯示匡列範圍擴大的速度，不作為官方統計。', 'This table shows how fast the net widened; it is not official statistics.', 'この表は対象範囲が広がる速さを示すものであり、公式統計ではありません。')),
    'x.timeline': timeline(T('事件經過', 'The course of events', '事案の経過'), [
      [T('1 月中旬', 'Mid-January', '一月中旬'), T('住院醫師確診；為國內第一位確診的醫師', 'A resident physician is confirmed, the first doctor in the country', '研修医が確定。国内で最初に確定した医師')],
      [T('數日內', 'Within days', '数日内'), T('同住家人與同護理站人員陸續確診', 'A household member and staff from the same nursing station are confirmed in turn', '同居家族と同じ station の職員が相次いで確定')],
      [T('約第 7 天', 'About day 7', '七日目ごろ'), T('指揮中心於醫院設前進指揮所', 'A forward command post is set up in the hospital', '指揮センターが院内に前進指揮所を設置')],
      [T('約第 10 天', 'About day 10', '十日目ごろ'), T('完成住院病人清空轉出', 'The evacuation and transfer of inpatients is completed', '入院患者の搬出・転院が完了')],
      [T('其後', 'Afterwards', 'その後'), T('特定期間出院、轉院的高風險病人納入居家隔離，隔離人數增至四千餘人', 'Higher-risk patients discharged or transferred during a defined period are placed in home isolation; the number rises past four thousand', '定められた期間に退院・転院した高リスク患者を自宅隔離の対象とし、対象者は四千人を超える')],
      [T('一個多月後', 'More than a month later', '一か月あまり後'), T('醫院分階段恢復服務', 'The hospital resumes services in stages', '病院が段階的に診療を再開')],
    ]),
  },
  debrief: {
    history: T(
      '2021 年 1 月，台灣北部一家部立醫院發生新冠肺炎院內群聚。指標事件為一位住院醫師確診（國內第一位確診醫師），他曾照顧一位境外移入的重症病人；其後同住家人（護理人員）、同一護理站的護理人員與主治醫師陸續確診。指揮中心於 1 月 18 日在醫院設置前進指揮所，1 月下旬完成住院病人清空轉出；並將特定期間（1 月 6 日至 19 日）自該院出院或轉院的高風險病人納入居家隔離，居家隔離人數在數日內由約兩千九百人增至四千餘人。事件累計約二十餘例確診，包含一位相關病人死亡；醫院於一個多月後分階段恢復服務。當時對「分艙分流是否落實」有不同意見：醫界指出人力不足使分艙難以執行，亦有專家認為把院內感染一律歸因於分艙未落實並不準確。',
      'In January 2021 a COVID-19 cluster occurred in a public regional hospital in northern Taiwan. It began with a resident physician, the first doctor confirmed in the country, who had cared for a severely ill imported case; a household member who was a nurse, nursing staff at the same nursing station and an attending physician were confirmed in turn. A forward command post was set up in the hospital on 18 January, the inpatients were evacuated by late January, and higher-risk patients discharged or transferred from the hospital between 6 and 19 January were placed in home isolation, so that the number under isolation rose from about two thousand nine hundred to over four thousand within days. The cluster came to some twenty confirmed cases including the death of one patient, and the hospital resumed services in stages more than a month later. Opinions differed at the time on whether zoning had been carried out: the profession pointed to short staffing as the obstacle, and some experts held that attributing every hospital infection to a failure of zoning was inaccurate.',
      '2021年1月、台湾北部のある公立地域病院で新型コロナウイルスの院内集団感染が起きました。発端は研修医の確定で、国内で最初に確定した医師です。彼は輸入例の重症患者を担当していました。その後、同居家族（看護職員）、同じナースステーションの看護職員、主治医が相次いで確定します。指揮センターは1月18日に院内へ前進指揮所を設置し、1月下旬には入院患者の搬出を完了、さらに1月6日から19日までの間に当該病院から退院・転院した高リスクの患者を自宅隔離の対象としたため、対象者は数日で約二千九百人から四千人超へ増えました。事案の確定者は二十例余りで、関係する患者一人が亡くなりました。病院は一か月あまり後に段階的に診療を再開しています。当時、区画分けが実行されていたかについては見解が分かれ、医療界は人手不足が実行を阻むと指摘し、院内感染をすべて区画分けの不備に帰するのは正確でないとする専門家もいました。'),
    lessons: [
      T('醫院裡最危險的地方常常是沒有病人的地方：護理站、值班室、交班與休息空間。', 'The most dangerous places in a hospital are often the ones without patients: the nursing station, the on-call room, handover and rest areas.', '病院で最も危ういのは、患者のいない場所であることが多いのです。ナースステーション、当直室、申し送りと休憩の空間。'),
      T('單次陰性不能縮短隔離；在潛伏期內，陰性只描述採檢的那一刻。', 'A single negative does not shorten isolation; inside the incubation period it describes only the moment of sampling.', '一度の陰性で隔離は短縮できません。潜伏期の内では、陰性は採取した瞬間を述べるにすぎません。'),
      T('出院與轉院的病人是最容易被漏掉的一層，他們把醫院帶進另一家機構。', 'Discharged and transferred patients are the layer most easily missed; they carry the hospital into another institution.', '退院・転院した患者は最も漏れやすい層で、病院を別の施設へ運びます。'),
      T('分艙分流是資源，不只是態度。檢討若只寫責任，下一家醫院拿不到任何工具。', 'Zoning is a resource, not only an attitude. A review that writes only responsibility leaves the next hospital with no tools.', '区画分けは態度だけでなく資源です。責任だけを書く検討は、次の病院に道具を残しません。'),
    ],
    sources: [
      '中央流行疫情指揮中心：2021 年 1 月醫院群聚事件相關新聞稿與居家隔離擴大公告',
      '衛生福利部：醫院群聚事件專區資料（2021 年）',
      '國內媒體對該次院內群聚的連續報導（2021 年 1 月至 2 月）',
    ],
    dramatized: T(
      '玩家角色、前進指揮所的場景與所有對話為創作。醫院與人員以通稱表示，不指名機構或個人。時鐘、節點成本與結局條件為遊戲設計，用以呈現「同一天之內做不完」的真實壓力，不對應實際決策時序。居家隔離人數與事件累計病例數引自不同日期的公開報導，彼此不完全一致，遊戲中以區間處理。',
      'The player, the command post scenes and all dialogue are invented. The hospital and its staff are described generically; no institution or individual is named. The clock, the cost of each step and the conditions for each ending are game design, meant to convey the real pressure of not fitting everything into one day, and do not correspond to the actual sequence of decisions. The isolation numbers and the case total come from public reports of different dates that do not fully agree, and the game gives ranges.',
      'プレイヤー、前進指揮所の場面、すべての会話は創作です。病院と職員は総称で示し、機関や個人を特定していません。時計、各手順の時間的な費用、結末の条件はゲーム上の設計であり、「すべてが同じ一日に収まらない」という現実の圧力を示すためのもので、実際の意思決定の時系列に対応するものではありません。自宅隔離の人数と累計確定者数は日付の異なる公開報道によるもので、完全には一致しないため、本作では幅で扱っています。'),
  },
};
