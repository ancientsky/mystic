// Philippines 2 — Bakuna / The Vaccine.
// A severe dengue season in a Visayan city, a new vaccine on offer, and a public that remembers being let down once
// before. The earlier loss of trust is referred to only in general terms: no product, person or case is named.
// Fictional: Villareal City, the "Sugbo" dengue lineage, the vaccine "DV-4N". No real company or person appears.
import { author, C, L, scenario, caseFile, xTable } from '../shared-a.js';

const { E, END, MOD, events, id } = author('ph', 'bakuna');

// ---- Act 1: Tag-ulan / The rains -----------------------------------------------------------------------------------
E('e01', 1, 'lgu', { tags: 'signal hospital', major: 1 },
  ['一張床，三個孩子', 'Three children to a bed', '一つのベッドに子ども三人'],
  ['雨季第六週，維拉雷亞爾市立醫院的兒科病房一張床躺三個孩子，走廊上擺著行軍床，點滴掛在窗框的釘子上。市流行病學監測單位的數字已經連續三週超過流行閾值。',
    'Week six of the rains. In the children\'s ward of Villareal city hospital there are three to a bed, camp beds in the corridor and drips hung from nails in the window frames. The city epidemiology and surveillance unit has been above the epidemic threshold for three weeks running.',
    '雨季の六週目。ビジャレアル市立病院の小児病棟では、一つのベッドに子どもが三人寝ています。廊下には簡易ベッドが並び、点滴は窓枠のくぎにつるしてあります。市の疫学監視ユニットの数字は、三週続けて流行の基準を超えています。'],
  [C('declare', ['宣布市級登革熱疫情並啟動快速應變基金', 'Declare a city dengue outbreak and release the quick response fund', '市としてデング熱の流行を宣言し、即応基金を使えるようにする'], ['宣布需要市議會決議，議長的孫子正好住院', 'The declaration needs a council resolution. The presiding officer\'s grandson happens to be in the ward', '宣言には市議会の決議が要る。議長の孫が、ちょうど入院している'], 'm.coord+5 funds+30 trust+.02 ho.delay+1 f.declared_early', { cost: [0, 2] }),
    C('quiet', ['加強防治但不宣布', 'Step up control without a declaration', '宣言せずに対策を強める'], ['觀光局鬆了一口氣', 'The tourism office is relieved', '観光局は胸をなで下ろす'], 'econ+.003 seed+10'),
    C('wait', ['再看一週', 'Watch another week', 'もう一週間様子を見る'], ['第七週，一張床四個', 'In week seven, four to a bed', '七週目、一つのベッドに四人'], 'seed+25 ho.seed+1 cred-.02')]);

E('e02', 1, 'brgy', { tags: 'vector source-reduction', major: 1 },
  ['下午四點', 'Four in the afternoon', '午後四時'],
  ['衛生部的登革熱策略叫 4S：找出並清除孳生源、自我保護、及早就醫、只在疫情時支持噴藥。村長可以號召每天下午四點全村同步清水，那是斑蚊最活躍的時間，也是大家煮飯與接孩子的時間。',
    'The DOH dengue strategy is the 4S: search and destroy breeding sites, self-protection, seek early consultation, and support fogging only in outbreaks. A barangay captain can call everyone out at four each afternoon to empty water together. That is when Aedes bites most, and also when people cook and fetch their children.',
    '保健省のデング熱対策は「4S」と呼ばれます。発生源を探してなくす、自分を守る、早めに受診する、噴霧は流行時だけ支持する。村長は、毎日午後四時に村じゅうで一斉に水を捨てるよう呼びかけることができます。ヤブカが最もよく刺す時間で、夕食の支度と子どもの迎えの時間でもあります。'],
  [C('weekly', ['改為每週六早上，村衛生員帶隊逐戶檢查並記錄每戶的容器', 'Make it Saturday mornings, with health workers leading house-to-house checks and recording each household\'s containers', '毎週土曜の朝に改め、ヘルスワーカーが先頭に立って一軒ずつ回り、家ごとの容器を記録する'], ['第三週，孩子們開始比賽誰找到的孑孓多', 'By the third week the children are competing to find the most wrigglers', '三週目には、子どもたちが、ボウフラを誰が多く見つけるかを競い始めた'], 'sim.source+2 trust+.03 m.reach+4 ho.seed-1 f.saturday_search', { cost: [2, 0] }),
    C('daily', ['每天下午四點', 'Every day at four', '毎日午後四時'], ['第一週很熱烈。第三週剩村幹部', 'Enthusiastic in week one. By week three only the officials come', '一週目は盛り上がった。三週目には、村の役員しか来ない'], 'sim.source+1 fat+.03'),
    C('poster', ['發海報', 'Put up posters', 'ポスターを貼る'], ['海報貼在積水的輪胎旁邊', 'The poster is stuck up beside a tyre full of water', 'ポスターは、水のたまったタイヤの横に貼られた'], 'seed+12')]);

E('e03', 1, 'lgu', { tags: 'fogging theatre politics' },
  ['噴藥車', 'The fogging truck', '噴霧車'],
  ['每個村都在要噴藥。噴藥看得見、聞得到，議員喜歡站在車旁拍照。昆蟲學家說：熱霧只殺得到飛著的成蚊，三天後又是一批；而且本市的蚊子對常用藥劑已有抗藥性。',
    'Every barangay is asking for fogging. It can be seen and smelt, and councillors like to be photographed beside the truck. The entomologist says thermal fog kills only adult mosquitoes on the wing, with a new brood three days later, and the city\'s mosquitoes are already resistant to the usual chemical.',
    'どの村も噴霧を求めています。噴霧は目に見え、においがし、議員は車の横で写真を撮りたがります。昆虫学者は言います。煙霧で殺せるのは飛んでいる成虫だけで、三日後には次の群れが出てくる。しかも市内の蚊は、よく使う薬剤にすでに抵抗性を持っている。'],
  [C('targeted', ['只在群聚病例周邊噴，並換藥劑；其餘預算轉給孳生源清除', 'Fog only round case clusters with a different chemical, and move the rest of the money to source reduction', 'クラスターの周辺だけに噴霧し、薬剤を替える。残りの予算は発生源対策に回す'], ['沒被噴到的村長打電話來抗議了一個上午', 'Captains of unfogged barangays telephone in protest all morning', '噴霧されなかった村の村長たちが、午前中ずっと抗議の電話をかけてきた'], 'sim.source+1 cred+.03 trust-.01 sim.theatre-1', { cost: [3, 1] }),
    C('everywhere', ['全市噴', 'Fog the whole city', '市内全域に噴霧する'], ['大家都滿意。蚊子三天後回來', 'Everybody is satisfied. The mosquitoes are back in three days', '誰もが満足する。蚊は三日で戻ってくる'], 'trust+.02 sim.theatre+2 seed+8', { cost: [8, 0] }),
    C('none', ['不噴', 'No fogging', '噴霧しない'], ['科學上說得通。廣播節目的來電很難聽', 'Scientifically defensible. The radio phone-ins are unkind', '科学的には筋が通る。ラジオに寄せられる電話は手厳しい'], 'trust-.04 cred+.01')]);

E('e04', 1, 'chd', { tags: 'water infrastructure' },
  ['藍色的水桶', 'The blue drums', '青い水おけ'],
  ['孳生源調查的結果讓大家安靜了：七成的孑孓來自家戶儲水的大藍桶。市區每天限水十二小時，不儲水就沒有水用。叫人倒掉儲水，等於叫人不要洗澡煮飯。',
    'The larval survey silences the room: seventy per cent of the wrigglers come from the big blue drums in which households store water. The city has water for twelve hours a day, and without storing there is none. Telling people to empty their drums is telling them not to wash or cook.',
    '発生源の調査結果に、部屋は静まり返りました。ボウフラの七割は、家庭が水をためておく大きな青いおけから見つかっています。市内は一日十二時間の給水制限で、ためておかなければ水は使えません。ためた水を捨てろと言うのは、体を洗うな、煮炊きするなと言うのと同じです。'],
  [C('covers', ['發放合身的桶蓋與濾網，並請自來水公司公布分區供水時刻表', 'Give out fitted lids and screens, and ask the water utility to publish a timetable of supply by district', 'ぴったり合うふたと網を配り、水道事業者に地区ごとの給水時間表を公表してもらう'], ['知道幾點來水，大家就不必儲那麼多', 'Once people know when the water comes they need not store so much', '水の来る時刻が分かれば、そんなにためなくて済む'], 'sim.source+2 trust+.04 m.coord+3 ho.seed-1 f.drum_lids', { cost: [6, 1] }),
    C('larvicide', ['發投入式殺孑孓劑', 'Give out larvicide for the drums', 'おけに入れる殺虫剤を配る'], ['有人擔心那是喝的水', 'Some worry that this is water they drink', 'それは飲み水だと心配する人がいる'], 'sim.source+1 trust-.01', { cost: [3, 0] }),
    C('fine', ['對有孑孓的家戶開罰', 'Fine households with larvae', 'ボウフラのいた家庭に罰金を科す'], ['稽查員不再被請進門', 'The inspectors are no longer asked in', '検査員は、家に入れてもらえなくなった'], 'trust-.05 m.reach-6 sim.source+0.5')]);

E('e05', 1, 'lgu', { tags: 'testing triage' },
  ['快篩與血球計數', 'Rapid tests and blood counts', '迅速検査と血球数'],
  ['衛生所的登革熱快篩在第二週用完。其實臨床處置靠的不是快篩，是每天的血球容積與警示徵象。可是沒有「陽性」兩個字，家長不相信，也不回診。',
    'The health centres run out of rapid dengue tests in the second week. Clinical care does not in fact depend on them, but on a daily haematocrit and the warning signs. Without the word "positive", though, parents neither believe nor come back.',
    '保健センターのデング熱迅速検査は、二週目になくなりました。実は、診療に必要なのは迅速検査ではなく、毎日のヘマトクリット値と警告サインです。それでも「陽性」の二文字がなければ、保護者は信じず、再診にも来ません。'],
  [C('card', ['發登革熱居家觀察卡：每天回診驗血，卡上圖示六個警示徵象', 'Issue a home-monitoring card: a blood count every day, with the six warning signs drawn on it', '自宅観察カードを配る。毎日再診して血液を調べ、カードには六つの警告サインを絵で示す'], ['卡片的圖是一位護理師畫的，肚子痛的那個小人畫得特別好', 'A nurse drew the pictures. The little figure with stomach ache is particularly good', '絵は看護師が描いた。おなかの痛い小さな人の絵が、とりわけよく描けている'], 'sim.care+2 trust+.03 sim.ascertain+.05 m.reach+3 f.warning_card', { cost: [2, 0] }),
    C('kits', ['緊急採購快篩', 'Buy rapid tests urgently', '迅速検査を緊急に調達する'], ['三週後到貨', 'They arrive in three weeks', '届くのは三週間後'], 'sim.ascertain+.04', { cost: [6, 0] }),
    C('refer', ['發燒一律轉醫院', 'Send every fever to hospital', '発熱者はすべて病院に回す'], ['一張床五個', 'Five to a bed', '一つのベッドに五人'], 'm.front+10 sim.care-1')]);

E('e06', 1, 'lgu', { tags: 'hospital surge' },
  ['補水站', 'The hydration unit', '補液ステーション'],
  ['多數登革熱病人需要的是補液與密切觀察，不是住院病床。市衛生官想在各區的體育館設補水站，由護理師依流程照護。醫院院長擔心：出了事，責任算誰的？',
    'Most dengue patients need fluids and close watching, not a hospital bed. The city health officer wants hydration units in district gymnasiums, run by nurses to a protocol. The hospital director worries: if something goes wrong, whose responsibility is it?',
    'デング熱の患者の多くに必要なのは、入院のベッドではなく、補液と注意深い観察です。市の保健官は、各地区の体育館に補液ステーションを置き、看護師が手順に沿って診る形にしたいと考えています。病院長は心配しています。何か起きたら、誰の責任になるのか。'],
  [C('units', ['設置，由醫院醫師輪值督導並訂明轉送標準', 'Set them up, with hospital doctors supervising in rotation and written criteria for transfer', '設置する。病院の医師が交代で監督し、搬送の基準を文書で定める'], ['體育館的計分板被拿來寫床號', 'The gymnasium scoreboard is used for bed numbers', '体育館の得点板に、ベッド番号が書かれた'], 'sim.care+2 m.front-6 trust+.03', { cost: [6, 1] }),
    C('tents', ['在醫院停車場搭帳篷', 'Put up tents in the hospital car park', '病院の駐車場にテントを張る'], ['下午的雨把帳篷淹了', 'The afternoon rain floods the tents', '午後の雨で、テントが水浸しになった'], 'sim.care+1 m.front+2', { cost: [3, 0] }),
    C('asis', ['維持現狀', 'Carry on as now', '現状のままにする'], ['護理師一人顧四十床', 'One nurse to forty beds', '看護師一人で四十床'], 'm.front+10 sim.care-1')]);

E('e07', 1, 'doh', { tags: 'misinformation remedies' },
  ['葉子與血小板', 'Leaves and platelets', '葉っぱと血小板'],
  ['市場上一種藥草茶被搶購，據說能「拉高血小板」。社群上還流傳：登革熱要輸血小板才會好。捐血中心被家屬擠滿。兒科醫師說，真正救命的是適時適量的輸液，多數病人不需要輸血小板。',
    'A herbal tea said to "bring the platelets up" is selling out in the markets. Online, people say dengue is cured by platelet transfusion, and the blood centre is besieged by families. The paediatricians say what saves lives is the right fluid at the right time, and that most patients need no platelets at all.',
    '市場では、「血小板を上げる」という薬草茶が飛ぶように売れています。SNSには、デング熱は血小板を輸血すれば治るという話が流れ、血液センターに家族が詰めかけています。小児科医は言います。命を救うのは、適切な時期の適切な量の輸液で、大半の患者に血小板の輸血は要りません。'],
  [C('both', ['不嘲笑藥草茶：「可以喝，但要多喝水、每天回診」，並由兒科醫師說明血小板', 'Do not mock the tea: "Drink it if you like, drink plenty of water as well, and come back every day." Have paediatricians explain platelets', '薬草茶を笑わない。「飲んでもいい。ただし水をたくさん飲み、毎日受診を」。血小板については小児科医が説明する'], ['賣茶的攤販把回診卡夾在茶包裡一起賣', 'The tea vendors tuck the monitoring card in with the tea', 'お茶の露店が、観察カードをティーバッグに挟んで一緒に売っている'], 'info-.05 trust+.04 sim.care+1 m.reach+3'),
    C('debunk', ['發布「藥草茶無效」的聲明', 'State that the tea does not work', '「薬草茶は効かない」と声明を出す'], ['祖母們不同意，而且不再聽下一句', 'The grandmothers disagree, and stop listening to what comes next', 'おばあさんたちは納得せず、その先の話も聞かなくなる'], 'info-.01 trust-.03 m.reach-3'),
    C('ignore', ['不回應', 'Say nothing', '反応しない'], ['有孩子喝了三天茶才被帶來', 'A child is brought in after three days of tea', '三日間お茶を飲ませてから連れてこられた子がいる'], 'info+.04 sim.care-1')]);

// ---- Act 2: Bakuna / The vaccine -----------------------------------------------------------------------------------
E('e08', 2, 'doh', { tags: 'vaccine policy science', urgent: 1, major: 1 },
  ['桌上的疫苗', 'The vaccine on the table', '机の上のワクチン'],
  ['一支新的四價登革熱疫苗 DV-4N 取得食品藥物管理機關核准。臨床試驗結果良好，國際專家小組建議用於高流行地區的兒童。衛生部要決定是否納入公費接種。幾年前，另一項校園接種計畫中途喊停，那之後的調查裡，「非常同意疫苗很重要」的人從九成多掉到三成出頭。',
    'A new tetravalent dengue vaccine, DV-4N, has been approved by the food and drug regulator. The trial results are good, and an international expert group recommends its use in children where dengue is heavily endemic. The DOH must decide whether to offer it publicly. Some years ago another school-based vaccination programme was halted part-way through, and in surveys afterwards the share of people who strongly agreed that vaccines are important fell from more than nine in ten to about three in ten.',
    '新しい四価デング熱ワクチン「DV-4N」が、食品医薬品の規制当局に承認されました。臨床試験の結果は良好で、国際的な専門家グループは流行の激しい地域の子どもへの使用を勧めています。保健省は、公費接種に加えるかどうかを決めなければなりません。数年前、別の学校での接種計画が途中で中止になり、その後の調査では、「ワクチンは重要だ」と強く同意する人が九割強から三割ほどに下がりました。'],
  [C('careful', ['分階段：先在維拉雷亞爾試辦，設獨立安全監測委員會，資料每週公開', 'Go in stages: a pilot in Villareal first, an independent safety monitoring board, and data published weekly', '段階的に進める。まずビジャレアルで試行し、独立した安全性監視委員会を置き、データを毎週公開する'], ['慢。慢就是重點', 'Slow. Slow is the point', '遅い。遅いことに意味がある'], 'cred+.04 trust+.03 m.coord+3 ho.intel+1 f.vax_pilot', { cost: [10, 2] }),
    C('national', ['全國高風險區同步開打', 'Launch at once in every high-risk area', '全国の高リスク地域で一斉に始める'], ['最快。一個不良事件就會決定全部', 'Fastest. One adverse event will decide everything', '最も早い。有害事象一つで、すべてが決まる'], 'cred-.01 p(.5){trust-.08 info+.08}{trust+.02} f.vax_rushed', { cost: [30, 3] }),
    C('no', ['暫不採用', 'Do not adopt it for now', '当面は採用しない'], ['安全的決定。病房裡還是一床三個', 'The safe decision. In the ward there are still three to a bed', '安全な判断だ。病棟では今も、一つのベッドに三人'], 'trust+.01 cred-.02 f.vax_declined')]);

E('e09', 2, 'brgy', { tags: 'vaccine trust community', major: 1 },
  ['上一次', 'The last time', '前回のこと'],
  ['說明會上，一位母親站起來：「上一次也是你們說安全。我簽了同意書。後來電視上說有問題，沒有人來跟我解釋，我每天晚上看著我女兒睡覺。」會場很安靜。她沒有問任何問題。',
    'At the information meeting a mother stands up. "Last time it was you people who said it was safe. I signed the form. Then the television said something was wrong and nobody came to explain. I watched my daughter sleep every night." The room is silent. She has asked no question.',
    '説明会で、一人の母親が立ち上がりました。「前のときも、安全だと言ったのはあなたたちでした。私は同意書に署名しました。そのあとテレビで問題があると聞いたのに、誰も説明に来なかった。毎晩、娘の寝顔を見ていました」。会場は静まり返ります。彼女は、何も質問していません。'],
  [C('listen', ['先不談新疫苗：承認當時沒有人回去說明，安排上次接種者的追蹤門診與專線', 'Leave the new vaccine aside: admit that nobody came back to explain, and set up follow-up clinics and a telephone line for those vaccinated last time', '新しいワクチンの話はいったん置く。当時、誰も説明に戻らなかったことを認め、前回接種した人のための追跡外来と相談電話を設ける'], ['散會後，那位母親留下來，問了追蹤門診的時間', 'When the meeting ends the mother stays to ask when the clinic is', '会が終わったあと、その母親は残って、追跡外来の日時を尋ねた'], 'trust+.07 cred+.04 m.reach+6 info-.04 f.listened', { cost: [4, 2] }),
    C('data', ['用數據說明新疫苗不一樣', 'Explain with data that the new vaccine is different', '新しいワクチンは違うと、データで説明する'], ['數據是對的。她問的不是數據', 'The data are right. Data are not what she was asking about', 'データは正しい。彼女が尋ねていたのは、データのことではない'], 'trust-.02 cred+.01'),
    C('move', ['請她會後再談，繼續議程', 'Ask her to talk afterwards and move on', '続きは会のあとで、と伝えて議事を進める'], ['半個會場的人跟著她走了', 'Half the room leaves with her', '会場の半分が、彼女と一緒に出ていった'], 'trust-.07 m.reach-8 info+.05 f.dismissed')]);

E('e10', 2, 'doh', { tags: 'vaccine screening science' },
  ['先驗還是先打', 'Test first or vaccinate first', '先に検査か、先に接種か'],
  ['專家小組提醒：登革熱疫苗的效益與風險，可能因為孩子以前有沒有感染過而不同。最謹慎的做法是接種前先驗抗體，但一支檢驗的價格是疫苗的一半，而且結果要等。',
    'The expert panel points out that the benefits and risks of a dengue vaccine may differ according to whether a child has been infected before. The most cautious course is an antibody test before vaccination. A test costs half as much as the vaccine, and the result takes time.',
    '専門家の委員会が指摘します。デング熱ワクチンの利益とリスクは、その子が過去に感染したことがあるかどうかで変わる可能性があります。最も慎重なやり方は、接種の前に抗体を調べること。ただし検査一回の費用はワクチンの半分で、結果が出るまでに時間もかかります。'],
  [C('screen', ['接種前篩檢，結果與意義當面向家長說明', 'Screen before vaccination, and explain the result and what it means to parents face to face', '接種前に検査し、結果とその意味を保護者に直接説明する'], ['每位家長十五分鐘。這十五分鐘比疫苗貴', 'Fifteen minutes a parent. Those fifteen minutes cost more than the vaccine', '保護者一人に十五分。その十五分は、ワクチンより高くつく'], 'cred+.04 trust+.04 m.front+5 f.vax_screened', { cost: [10, 1] }),
    C('age', ['以年齡與地區流行率代替個別檢驗', 'Use age and local prevalence in place of individual tests', '個別の検査の代わりに、年齢と地域の流行状況で判断する'], ['專家小組也接受的替代方案；較難解釋', 'An alternative the expert group also accepts, and harder to explain', '専門家グループも認める代替案だが、説明は難しい'], 'cred+.01 trust+.01', { cost: [2, 0] }),
    C('skip', ['不篩檢', 'No screening', '検査しない'], ['省下來的錢可以多打一倍的人', 'The money saved vaccinates twice as many', '浮いた費用で、倍の人数に接種できる'], 'cred-.04 p(.4){trust-.08 info+.06}{}')]);

E('e11', 2, 'brgy', { tags: 'workforce stigma bhw' },
  ['被關上的門', 'The closed door', '閉められた戸'],
  ['挨家挨戶通知的村衛生員被罵「你們又來拿我們的孩子做實驗」。有人被放狗追。她們當中有些人在上一次計畫裡親手發過同意書，自己的孫子也打了。',
    'The barangay health workers going door to door are told "you have come to experiment on our children again". One has dogs set on her. Some of them handed out the consent forms last time with their own hands, and had their own grandchildren vaccinated.',
    '一軒ずつ知らせて回る村のヘルスワーカーが、「また子どもを実験台にしに来たのか」とののしられています。犬をけしかけられた人もいます。彼女たちのなかには、前回の計画で自分の手で同意書を配り、自分の孫にも接種を受けさせた人がいます。'],
  [C('back', ['公開支持她們：市長與衛生官陪同家訪，並提供她們自己的諮詢與支持', 'Back them in public: the mayor and the health officer go on the visits with them, and they are given counselling and support of their own', '公の場で彼女たちを支える。市長と保健官が家庭訪問に同行し、彼女たち自身にも相談と支援の場を設ける'], ['市長被同一隻狗追了', 'The mayor is chased by the same dog', '市長も、同じ犬に追いかけられた'], 'trust+.04 m.reach+6 m.front-5', { cost: [2, 2] }),
    C('pause', ['暫停家訪，改發簡訊', 'Stop the visits and send texts instead', '家庭訪問を止め、メッセージの送信に切り替える'], ['簡訊沒有臉', 'A text message has no face', 'メッセージには顔がない'], 'm.reach-5 m.front-3'),
    C('push', ['要求她們達成家訪目標數', 'Require them to meet a quota of visits', '訪問件数の目標を課す'], ['十一位衛生員辭去志工', 'Eleven health workers resign as volunteers', 'ヘルスワーカー十一人が、ボランティアを辞めた'], 'm.reach-10 m.front+8 trust-.03')]);

E('e12', 2, 'chd', { tags: 'routine-immunisation measles', major: 1 },
  ['麻疹的缺口', 'The measles gap', '麻しんのすき間'],
  ['中米沙鄢區域辦公室送來另一張圖：因為對疫苗的不信任，這一區的麻疹疫苗接種率是六成二。登革熱疫苗的爭論每多一週，常規接種的門診就更冷清。護理師說：他們現在連卡介苗都要問三次。',
    'The Central Visayas regional office sends over a different chart: because of distrust of vaccines, measles coverage in the region stands at sixty-two per cent. Each further week of argument over the dengue vaccine empties the routine clinics a little more. A nurse says: now they ask three times even about BCG.',
    '中部ビサヤの地方事務所から、別のグラフが届きました。ワクチンへの不信から、この地方の麻しんワクチンの接種率は六十二％です。デング熱ワクチンをめぐる議論が一週間延びるごとに、定期接種の外来は少しずつ閑散としていきます。看護師は言います。今ではBCGでも三回は聞かれます。'],
  [C('separate', ['把常規接種與新疫苗明確分開：不同場地、不同日期，先補麻疹', 'Separate routine immunisation from the new vaccine clearly: different places, different days, and measles catch-up first', '定期接種と新しいワクチンをはっきり分ける。会場も日も別にし、まず麻しんの追加接種を進める'], ['「這是你小時候也打過的那一種」這句話最有用', '"This is the one you had yourself as a child" turns out the most useful sentence', '「これは、あなたが子どものころに打ったのと同じものです」という一言が、いちばん効いた'], 'trust+.04 sim.care+1 cred+.03 m.reach+4 f.routine_protected', { cost: [5, 1] }),
    C('bundle', ['同場接種以提高效率', 'Give both at the same session for efficiency', '効率のため、同じ会場で一緒に接種する'], ['不想打新疫苗的家長，整場都不來', 'Parents who do not want the new vaccine stay away from the whole session', '新しいワクチンを望まない保護者は、会場そのものに来ない'], 'trust-.04 p(.4){seed+20}{}'),
    C('later', ['登革熱優先，麻疹之後再說', 'Dengue first, measles later', 'デング熱を優先し、麻しんはあとにする'], ['麻疹不等人', 'Measles does not wait', '麻しんは待ってくれない'], 'cred-.03 p(.35){trust-.05 m.front+8}{}')]);

E('e13', 2, 'lgu', { tags: 'vaccine consent schools' },
  ['同意書', 'The consent form', '同意書'],
  ['接種在學校還是在衛生所？學校快而省事，同意書讓孩子帶回家簽。上一次就是這樣做的。教育部門的區督學說得很客氣：老師不想再當發同意書的人。',
    'Vaccinate at school or at the health centre? School is quick and easy, with the consent form sent home in the child\'s bag. That is how it was done last time. The schools division superintendent says, politely, that teachers would rather not be the people who hand out the forms again.',
    '接種は学校で行うか、保健センターで行うか。学校は早くて手間がなく、同意書は子どもに持ち帰らせて署名してもらえます。前回はそうしました。教育部門の地区の責任者は、ていねいにこう言います。教員は、もう同意書を配る役にはなりたくないのです。'],
  [C('centre', ['在衛生所，家長親自陪同，同意書用宿霧語，當場可以問、可以反悔', 'At the health centre, with a parent present and a consent form in Cebuano, where people may ask and may change their minds on the spot', '保健センターで行い、保護者が付き添う。同意書はセブアノ語で、その場で質問も取り消しもできる'], ['有三成的家長問完之後說「我再想想」。護理師說：好', 'Three in ten say afterwards, "I shall think about it." The nurse says: of course', '三割の保護者が、質問のあとで「もう少し考えます」と言った。看護師は「どうぞ」と答えた'], 'trust+.05 cred+.03 m.reach+3 f.consent_real', { cost: [3, 1] }),
    C('school', ['在學校，同意書帶回家簽', 'At school, with the form sent home', '学校で行い、同意書は家に持ち帰らせる'], ['回收率九成。有幾張的簽名很像孩子的字', 'Nine in ten come back. A few signatures look very like a child\'s hand', '回収率は九割。何枚かの署名は、子どもの字によく似ている'], 'trust-.03 p(.4){trust-.06 info+.05}{}'),
    C('optout', ['採「不反對即同意」', 'Use opt-out consent', '「反対しなければ同意」とする'], ['法律上站得住。信任上站不住', 'It stands in law. It does not stand in trust', '法的には成り立つ。信頼の上では成り立たない'], 'trust-.07 info+.06 cred-.03')]);

E('e14', 2, 'doh', { tags: 'vaccine aefi comms', urgent: 1, major: 1 },
  ['接種後第九天', 'Day nine after vaccination', '接種から九日目'],
  ['試辦區一位九歲的孩子在接種後第九天過世。初步資料：嚴重肺炎，接種前已經咳了一週。社群上的貼文在兩小時內分享四萬次，照片是孩子的制服。全國不良事件審議委員會最快要十天才能完成因果評估。',
    'A nine-year-old in the pilot area dies nine days after vaccination. First information: severe pneumonia, with a cough for a week before the dose. A post is shared forty thousand times in two hours, with a photograph of the child\'s school uniform. The national committee on adverse events needs ten days at the least to assess causation.',
    '試行地域で、九歳の子どもが接種から九日目に亡くなりました。初期の情報では重い肺炎で、接種の前から一週間せきが続いていました。SNSの投稿は二時間で四万回共有されます。写真は、その子の制服です。全国の有害事象の審議委員会が因果関係を評価するには、早くても十日かかります。'],
  [C('open', ['當天公開已知與未知、暫停該批號、邀家屬指定的醫師參與調查，承諾十天後公布結果', 'Say the same day what is and is not known, suspend that lot, invite a doctor of the family\'s choosing on to the investigation, and promise the findings in ten days', 'その日のうちに、分かっていることと分かっていないことを公表する。当該ロットを止め、家族が指名する医師に調査へ加わってもらい、十日後の結果公表を約束する'], ['衛生官去了守靈。沒有帶攝影機', 'The health officer goes to the wake. Without cameras', '保健官は通夜に足を運んだ。カメラは連れていかなかった'], 'trust+.05 cred+.05 info-.03 m.reach+3 f.aefi_open', { cost: [2, 3] }),
    C('defend', ['立刻聲明「與疫苗無關」', 'State at once that it has "nothing to do with the vaccine"', '直ちに「ワクチンとは無関係」と声明を出す'], ['可能是對的。沒有人相信一個十天後才會有的答案', 'It may be right. Nobody believes an answer that is ten days away', '正しいかもしれない。十日後にしか出ない答えを、今は誰も信じない'], 'trust-.08 cred-.05 info+.08 f.aefi_defended'),
    C('halt', ['全面停止接種', 'Halt all vaccination', '接種をすべて中止する'], ['停止被解讀成承認', 'The halt is read as an admission', '中止は、認めたものと受け取られる'], 'trust-.04 info+.05 cred-.02 f.vax_halted')]);

// ---- Act 3: Lungsod / The city --------------------------------------------------------------------------------------
E('e15', 3, 'doh', { tags: 'governance funds', major: 1 },
  ['全國登革熱疫情', 'A national dengue epidemic', '全国デング熱流行'],
  ['全國累計病例超過二十萬。衛生部長可以宣布全國登革熱疫情，讓地方政府動用快速應變基金，並由國家災害風險減少與管理委員會協調各部會。宣布之後，每一個數字都會被放大檢視。',
    'Cases nationwide pass two hundred thousand. The health secretary can declare a national dengue epidemic, which lets local governments use their quick response funds and brings in the national disaster council to coordinate the departments. After a declaration every figure will be examined under a glass.',
    '全国の累計患者が二十万人を超えました。保健大臣は全国デング熱流行を宣言できます。宣言すれば、地方政府が即応基金を使えるようになり、国家災害リスク削減管理評議会が各省を調整します。宣言のあとは、どの数字も細かく吟味されることになります。'],
  [C('declare', ['宣布，並公布各區的閾值與每週數字', 'Declare it, and publish each region\'s thresholds and weekly figures', '宣言し、地方ごとの基準値と毎週の数字を公表する'], ['地方的基金在三天內撥下來', 'Local funds are released within three days', '地方の基金は、三日以内に使えるようになった'], 'm.coord+8 funds+40 cred+.02 trust+.02 ho.intel+2 f.national_epidemic', { cost: [0, 3] }),
    C('regional', ['只宣布疫情最重的幾個區', 'Declare only the worst-hit regions', '流行の最も激しい地方に限って宣言する'], ['沒被宣布的區也在漲', 'Undeclared regions are rising too', '宣言されなかった地方でも増えている'], 'm.coord+3 funds+15'),
    C('alert', ['維持「全國警戒」', 'Stay at "national alert"', '「全国警戒」にとどめる'], ['警戒沒有預算', 'An alert has no budget', '警戒には予算が付かない'], 'm.coord-3 seed+15 econ+.003')]);

E('e16', 3, 'lgu', { tags: 'vector urban' },
  ['輪胎、工地與墓園', 'Tyres, building sites and cemeteries', 'タイヤ、工事現場、墓地'],
  ['家戶清得差不多了，孑孓指數還是高。稽查員找到三種沒人管的地方：資源回收場的廢輪胎、停工的建案地下室、墓園的花瓶。諸聖節快到了，全市的人都會去墓園過夜。',
    'The houses are largely clear and the larval index is still high. The inspectors find three kinds of place that belong to nobody: scrap tyres at the junk shops, the basements of stalled building projects, and the flower vases in the cemeteries. All Saints\' Day is coming, when the whole city spends the night among the graves.',
    '家庭の掃除はほぼ済んだのに、ボウフラの指数は高いままです。検査員は、誰も面倒を見ていない場所を三種類見つけました。廃品回収場の古タイヤ、工事が止まった建物の地下、そして墓地の花立てです。もうすぐ万聖節。市じゅうの人が、墓地で夜を明かします。'],
  [C('all', ['三處都處理：輪胎打洞、工地抽水並通知業主、墓園花瓶改填濕沙', 'Deal with all three: holes drilled in tyres, basements pumped out and owners notified, and damp sand in place of water in the vases', '三つとも対処する。タイヤに穴を開け、工事現場は排水して所有者に通知し、墓地の花立てには水の代わりに湿った砂を入れる'], ['濕沙一樣能插花。掃墓的人說，花還開得比較久', 'Flowers stand just as well in damp sand. The families say they last longer', '湿った砂でも花は挿せる。墓参りの人たちは、花がかえって長持ちすると言う'], 'sim.source+2 trust+.02 ho.seed-1', { cost: [4, 1] }),
    C('cemetery', ['只在諸聖節前清墓園', 'Clear only the cemeteries before All Saints', '万聖節の前に、墓地だけを掃除する'], ['當天晚上蚊子少了；輪胎還在', 'Fewer mosquitoes that night. The tyres remain', 'その晩の蚊は減った。タイヤは残っている'], 'sim.source+1', { cost: [1, 0] }),
    C('owners', ['發函要求業主自行處理', 'Write to the owners to deal with it', '所有者に対処を求める文書を送る'], ['停工建案的業主在國外', 'The owner of the stalled project is abroad', '止まった工事の所有者は、国外にいる'], 'seed+10')]);

E('e17', 3, 'ritm', { tags: 'science innovation trust' },
  ['帶菌的蚊子', 'Mosquitoes with bacteria', '細菌を持つ蚊'],
  ['一個研究團隊提議在市內釋放帶有沃爾巴克氏菌的斑蚊，這種蚊子不易傳播登革熱，在其他國家的試驗結果很好。計畫的第一步是「釋放更多蚊子」。在一個剛剛失去對衛生單位信任的城市。',
    'A research group proposes releasing Aedes mosquitoes carrying Wolbachia in the city. Such mosquitoes transmit dengue poorly, and trials in other countries have gone very well. The first step of the plan is to release more mosquitoes. In a city that has only just lost its trust in the health authorities.',
    'ある研究チームが、ボルバキアという細菌を持つヤブカを市内に放つことを提案しています。この蚊はデング熱を媒介しにくく、ほかの国での試験の結果はとても良好です。計画の第一歩は、「蚊をもっと放す」こと。保健当局への信頼を失ったばかりの町で、です。'],
  [C('engage', ['先做一年的社區溝通與同意程序，由願意的村先開始', 'A year of community engagement and consent first, beginning with barangays that volunteer', 'まず一年かけて地域との対話と同意の手続きを行い、希望する村から始める'], ['第一個報名的，是週六清孑孓比賽冠軍的那個村', 'The first to volunteer is the barangay that won the Saturday wriggler contest', '最初に手を挙げたのは、土曜のボウフラ探しで優勝した村だった'], 'cred+.03 trust+.03 sim.source+1 ho.intel+1', { cost: [5, 1] }),
    C('now', ['疫情緊急，立刻釋放', 'It is an emergency: release now', '緊急事態なので、直ちに放す'], ['「政府放蚊子」的貼文，兩天十萬次分享', '"Government releases mosquitoes": a hundred thousand shares in two days', '「政府が蚊をばらまいている」という投稿が、二日で十万回共有された'], 'trust-.07 info+.08 sim.source+1 p(.3){m.reach-8}{}', { cost: [5, 0] }),
    C('no', ['現在不是時候', 'This is not the moment', '今はその時期ではない'], ['也許是對的', 'Perhaps so', 'そうかもしれない'], 'cred-.01')]);

E('e18', 3, 'lgu', { tags: 'workers night-shift' },
  ['凌晨三點下班的人', 'People who finish at three in the morning', '午前三時に仕事を終える人たち'],
  ['維拉雷亞爾有六萬人在客服外包中心上夜班，配合地球另一邊的時區。他們白天睡覺，那正是斑蚊叮人的時間。週六早上的清孑孓，他們剛下班。這個族群的發病率是其他成人的兩倍。',
    'Sixty thousand people in Villareal work nights in outsourced call centres, on the clock of the other side of the world. They sleep by day, which is when Aedes bites. On Saturday mornings, when the wriggler hunt is held, they have just come off shift. Their attack rate is twice that of other adults.',
    'ビジャレアルでは六万人が、地球の反対側の時刻に合わせて、コールセンターで夜勤をしています。昼間に眠りますが、それはヤブカが刺す時間です。土曜の朝のボウフラ探しのころ、彼らは仕事を終えたばかりです。この人たちの発症率は、ほかの成人の二倍です。'],
  [C('employers', ['與業者合作：宿舍裝紗窗、發驅蚊液、公司診間可驗血並給有薪病假', 'Work with the employers: screens on dormitory windows, repellent issued, blood counts in company clinics and paid sick leave', '事業者と協力する。寮の窓に網戸を付け、虫よけを配り、社内の診療所で血液検査ができるようにし、有給の病気休暇を認める'], ['人資主管算了一下：病假比缺勤便宜', 'The human resources manager does the sum: sick leave is cheaper than absence', '人事の責任者が計算してみた。病気休暇のほうが、欠勤より安い'], 'sim.source+1 sim.ascertain+.05 trust+.03 econ+.003 ho.seed-1', { cost: [2, 1] }),
    C('leaflet', ['發多語衛教單', 'Hand out health leaflets', '健康教育のチラシを配る'], ['放在茶水間的微波爐上', 'They are left on the pantry microwave', '給湯室の電子レンジの上に置かれている'], 'sim.source+0.5'),
    C('skip', ['成人病例不是重點', 'Adult cases are not the priority', '成人の患者は優先しない'], ['成人也會把病毒帶回有孩子的家', 'Adults also carry the virus home to their children', '成人も、子どものいる家にウイルスを持ち帰る'], 'seed+12')]);

E('e19', 3, 'doh', { tags: 'misinformation vaccine' },
  ['律師的記者會', 'The lawyers\' press conference', '弁護士たちの記者会見'],
  ['一個法律扶助團體宣布，將替「所有接種後死亡的孩子」提出告訴，並在鏡頭前展示遺體相驗的照片。因果評估委員會剛完成第一例的報告：與疫苗無關。報告四十頁，照片只要一秒。',
    'A legal aid group announces that it will bring cases for "every child who died after vaccination" and shows post-mortem photographs to the cameras. The causality committee has just finished its report on the first death: not related to the vaccine. The report is forty pages long. A photograph takes a second.',
    'ある法律扶助の団体が、「接種後に亡くなったすべての子ども」のために告訴すると発表し、カメラの前で検案の写真を示しました。因果関係の評価委員会は、ちょうど一例目の報告をまとめたところです。ワクチンとの関連はない、という結論でした。報告は四十ページ。写真は一秒で伝わります。'],
  [C('family', ['不與律師對辯：把完整報告先交給家屬並逐頁說明，再由獨立的兒科與病理醫師公開解讀', 'Do not debate the lawyers: give the family the whole report first and go through it page by page, then have independent paediatricians and pathologists explain it in public', '弁護士と論争しない。まず報告の全文を家族に渡して一ページずつ説明し、そのうえで独立した小児科医と病理医に公の場で解説してもらう'], ['孩子的父親在記者會上只說了一句：他們有來', 'At the press conference the father says one thing: they came', '記者会見で、その子の父親は一言だけ言った。あの人たちは来てくれた'], 'trust+.05 cred+.04 info-.05', { cost: [1, 2] }),
    C('rebut', ['召開記者會逐點反駁', 'Hold a press conference to rebut point by point', '記者会見を開き、一点ずつ反論する'], ['兩場記者會並排播出', 'The two press conferences are shown side by side', '二つの記者会見が、並べて放映された'], 'trust-.03 info+.04 cred+.01'),
    C('sue', ['控告散布不實訊息', 'Sue for spreading false information', '虚偽情報の流布で訴える'], ['政府告了替孩子說話的人。標題是這樣寫的', 'The government sues people who speak for children. So the headline runs', '政府が、子どもの代弁者を訴えた。見出しはそうなった'], 'trust-.07 info+.07 cred-.04')]);

E('e20', 3, 'eb', { tags: 'surveillance data' },
  ['星期一的數字', 'Monday\'s figures', '月曜日の数字'],
  ['流行病學局每週一公布各區病例數。因為通報延遲，最近兩週的數字永遠偏低，看起來像疫情正在下降。上週就有三位市長據此宣布「疫情趨緩」。',
    'The Epidemiology Bureau publishes regional figures each Monday. Because reports arrive late the latest two weeks are always too low, which looks like an outbreak in decline. Last week three mayors declared on that basis that things were easing.',
    '疫学局は毎週月曜に、地方ごとの患者数を公表します。報告の遅れのため、直近二週間の数字はいつも低めに出て、流行が下火になったように見えます。先週は、これをもとに三人の市長が「流行は落ち着いてきた」と発表しました。'],
  [C('nowcast', ['最近兩週以虛線與估計區間呈現，並附通報完成率', 'Show the latest two weeks as a dotted line with an estimated range, alongside the completeness of reporting', '直近二週間は点線と推定の幅で示し、報告の完了率を添える'], ['有一位市長打電話來問虛線是什麼。這是好事', 'A mayor telephones to ask what the dotted line is. A good sign', '点線とは何か、と電話で尋ねてきた市長がいる。良いことだ'], 'cred+.04 m.coord+4 info-.02 ho.intel+1', { cost: [1, 0] }),
    C('lag', ['延後兩週才公布', 'Publish two weeks in arrears', '二週間遅らせて公表する'], ['準確，而且沒有用', 'Accurate, and useless', '正確だが、役に立たない'], 'cred+.01 m.coord-3'),
    C('asis', ['照現行方式', 'Carry on as now', '現行どおり公表する'], ['每週都有人宣布趨緩', 'Every week somebody announces an easing', '毎週、誰かが「落ち着いてきた」と発表する'], 'cred-.03 seed+8')]);

// ---- Act 4: Pasko / Christmas --------------------------------------------------------------------------------------
E('e21', 4, 'dmw', { tags: 'ofw travel holiday', major: 1 },
  ['回家過聖誕', 'Home for Christmas', 'クリスマスの帰省'],
  ['菲律賓的聖誕季從九月就開始。十二月，在海外工作的人大批返鄉，其中有在台灣的工廠作業員與看護工，一月初再飛回高雄與台南。維拉雷亞爾這一季的流行株是一個新的譜系，台灣沒有見過。',
    'Christmas in the Philippines begins in September. In December those working overseas come home in great numbers, among them factory operatives and caregivers from Taiwan, who fly back to Kaohsiung and Tainan early in January. This season\'s virus in Villareal is a new lineage that Taiwan has not seen.',
    'フィリピンのクリスマスは九月に始まります。十二月には、海外で働く人たちが大勢帰省します。台湾の工場で働く人や介護の仕事をする人もいて、一月の初めに高雄や台南へ戻ります。今季ビジャレアルで流行している株は新しい系統で、台湾ではまだ見つかっていません。'],
  [C('kit', ['在機場與移工部的行前講習發「返程包」：驅蚊液、症狀卡（他加祿語、中文、英文）與台灣的就醫資訊', 'Hand out a "return pack" at the airport and at the Department of Migrant Workers\' briefings: repellent, a symptom card in Tagalog, Chinese and English, and how to see a doctor in Taiwan', '空港と移住労働者省の出発前講習で「帰りのセット」を配る。虫よけ、症状カード（タガログ語・中国語・英語）、台湾での受診の案内'], ['卡片背面寫著：發燒不會讓你丟工作。這句是台灣那邊堅持要加的', 'The back of the card says: a fever will not cost you your job. The Taiwanese side insisted on that line', 'カードの裏には、「熱が出ても仕事は失いません」とある。台湾側が、どうしても入れたいと求めた一文だ'], 'ho.intel+3 ho.seed-1 m.share+10 trust+.03 sol+.03 f.return_pack', { cost: [2, 1] }),
    C('screen', ['出境發燒篩檢', 'Fever screening at departure', '出国時の発熱スクリーニング'], ['登革熱有一半的人沒有症狀', 'Half of dengue infections show no symptoms', 'デング熱は、半分の人に症状が出ない'], 'sim.theatre+1 ho.intel+1', { cost: [2, 0] }),
    C('none', ['不處理', 'Do nothing', '何もしない'], ['聖誕快樂', 'Merry Christmas', 'メリークリスマス'], 'ho.seed+1 ho.intel-1')]);

E('e22', 4, 'ritm', { tags: 'science data-sharing', major: 1 },
  ['蘇格布譜系', 'The Sugbo lineage', 'スグボ系統'],
  ['熱帶醫學研究所確認：本季的病毒是第二型裡一個新的譜系，重症比例較高。台灣南部多數成人感染過第一型或第二型的舊譜系。這個資訊對高雄與台南的醫師判斷重症風險很重要。',
    'RITM confirms that this season\'s virus is a new lineage within serotype 2 with a higher proportion of severe disease. Most adults in southern Taiwan have had serotype 1 or older lineages of serotype 2. For doctors in Kaohsiung and Tainan judging the risk of severe illness, this matters.',
    '熱帯医学研究所が確認しました。今季のウイルスは2型のなかの新しい系統で、重症の割合が高めです。台湾南部の成人の多くは、1型か、2型の古い系統に感染したことがあります。高雄と台南の医師が重症化のリスクを判断するうえで、重要な情報です。'],
  [C('share', ['序列與臨床重症資料同步公開，並直接通知台灣疾管署與高雄、台南的衛生局', 'Release sequences and clinical severity data together, and inform Taiwan CDC and the Kaohsiung and Tainan health bureaus directly', '配列と重症度の臨床データを同時に公開し、台湾の疾病管制署と、高雄・台南の衛生局に直接知らせる'], ['台南的回信附了一份他們二〇一五年的檢討報告：「也許對你們有用」', 'Tainan\'s reply attaches its own review of 2015: "This may be of use to you"', '台南からの返信には、二〇一五年の検証報告が添えてあった。「お役に立つかもしれません」'], 'm.share+15 ho.intel+4 cred+.04 sol+.04 f.lineage_shared'),
    C('who', ['只經世界衛生組織西太平洋區域辦公室通報', 'Report through the WHO Western Pacific office only', 'WHO西太平洋地域事務局を通じてのみ報告する'], ['正式而間接', 'Formal, and indirect', '公式で、間接的だ'], 'm.share+6 ho.intel+1'),
    C('hold', ['等發表', 'Wait for publication', '発表まで待つ'], ['五月', 'May', '五月になる'], 'm.share-8 ho.intel-3 cred-.02')]);

E('e23', 4, 'doh', { tags: 'tourism economy' },
  ['海灘度假村', 'The beach resorts', 'ビーチリゾート'],
  ['維拉雷亞爾外海的度假島是東亞旅客的冬季熱門地點，直飛台灣每天四班。度假村協會不希望看到「登革熱」三個字出現在任何旅遊資訊上。協會願意自費做蚊蟲防治，條件是低調。',
    'The resort island off Villareal is a winter favourite with travellers from East Asia, with four direct flights a day to Taiwan. The resort association would rather the word dengue appeared in no travel information at all. It will pay for its own mosquito control, on condition that things are kept quiet.',
    'ビジャレアル沖のリゾートの島は、東アジアからの旅行者に冬の人気の行き先で、台湾への直行便が一日四便あります。リゾートの協会は、旅行情報に「デング熱」の文字が出ることを望んでいません。蚊の対策は自費で行う、ただし目立たないように、というのが協会の条件です。'],
  [C('standard', ['訂公開的度假村防蚊標準與認證，旅客資訊如實寫明', 'Set a public mosquito-control standard and certification for resorts, and state the facts in information for travellers', 'リゾートの蚊対策について公開の基準と認証を設け、旅行者向けの情報には事実を明記する'], ['認證標章是一隻被劃掉的蚊子。訂房沒有少', 'The certificate shows a mosquito crossed out. Bookings do not fall', '認証のマークは、線で消された蚊の絵だ。予約は減らなかった'], 'sim.source+1 cred+.03 econ+.003 ho.seed-1 ho.intel+1 f.resort_standard', { cost: [2, 1] }),
    C('quiet', ['接受協會的條件', 'Accept the association\'s terms', '協会の条件を受け入れる'], ['防治做了。旅客不知道要擦防蚊液', 'The control is done. The guests do not know to use repellent', '対策は行われた。旅行者は、虫よけを塗るべきだと知らない'], 'sim.source+1 econ+.004 ho.intel-2 cred-.02'),
    C('warn', ['發布旅遊健康警示', 'Issue a travel health warning', '渡航に関する健康上の注意を出す'], ['協會撤回了自費防治', 'The association withdraws its offer', '協会は、自費での対策を取り下げた'], 'econ-.008 ho.intel+1 m.coord-3')]);

E('e24', 4, 'doh', { tags: 'vaccine outcome' },
  ['試辦一年', 'One year of the pilot', '試行から一年'],
  ['獨立安全監測委員會提交年度報告。不論你當初怎麼決定，現在都要面對同一個問題：接下來怎麼辦。記者會的第一排坐著家長團體，其中有那位在說明會上站起來的母親。',
    'The independent safety monitoring board presents its annual report. Whatever was decided at the start, the same question now has to be faced: what next. In the front row of the press conference sit the parents\' groups, among them the mother who stood up at the meeting.',
    '独立した安全性監視委員会が、年次報告を出しました。最初にどう決めたにせよ、今は同じ問いに向き合うことになります。これからどうするのか。記者会見の最前列には保護者の団体が座っていて、説明会で立ち上がったあの母親もいます。'],
  [C('report', ['全文公開，包含不利的資料，並請家長團體推派代表加入委員會', 'Publish it whole, the unfavourable data included, and ask the parents\' groups to nominate a member of the board', '不利なデータも含めて全文を公開し、保護者の団体に、委員会に加わる代表を出してもらう'], ['那位母親接受了委員的位子。她說：我要看每一頁', 'The mother accepts the seat. She says: I want to see every page', 'あの母親は、委員の席を引き受けた。「全部のページを見ます」と彼女は言った'], 'trust+.06 cred+.05 m.reach+5 ho.intel+1 f.parents_on_board', { cost: [0, 2] }),
    C('summary', ['公布摘要', 'Publish a summary', '要約を公表する'], ['摘要是對的。沒有人相信摘要', 'The summary is accurate. Nobody trusts a summary', '要約は正しい。要約を信じる人はいない'], 'trust-.02 cred+.01'),
    C('expand', ['直接宣布擴大接種', 'Announce expansion straight away', '接種の拡大をそのまま発表する'], ['太快了', 'Too fast', '早すぎる'], 'trust-.04 p(.5){info+.05}{}')]);

E('e25', 4, 'lgu', { tags: 'aftermath trust' },
  ['旱季的門診', 'The clinic in the dry season', '乾季の外来'],
  ['三月，雨停了，病房一床一個。市衛生所的常規接種門診，星期三早上。護理師數了一下排隊的人數，寫在白板上。',
    'March. The rain has stopped and the ward has one child to a bed. At the city health centre it is Wednesday morning and the routine immunisation clinic. The nurse counts the queue and writes the number on the whiteboard.',
    '三月。雨はやみ、病棟は一つのベッドに一人になりました。市の保健センターの定期接種の外来、水曜の朝。看護師は並んでいる人の数を数え、ホワイトボードに書き入れます。'],
  [C('keep', ['把週六清孑孓與追蹤門診變成常設', 'Make the Saturday search and the follow-up clinic permanent', '土曜のボウフラ探しと追跡外来を、常設にする'], ['白板上的數字，比去年同一天多了十一個', 'The figure on the board is eleven more than on the same day last year', 'ホワイトボードの数字は、去年の同じ日より十一人多い'], 'trust+.04 sim.source+1 m.reach+5 cred+.02', { cost: [3, 0] }),
    C('review', ['辦一場檢討會', 'Hold a review meeting', '検証の会を開く'], ['檢討會很完整', 'The review is thorough', '検証は行き届いている'], 'cred+.02 m.coord+3'),
    C('rest', ['讓大家休息', 'Let everybody rest', '皆を休ませる'], ['他們需要休息。雨季在六月', 'They need it. The rains come in June', '休みは必要だ。雨季は六月に来る'], 'm.front-8')]);

// ---- Investigation scenes ------------------------------------------------------------------------------------------
const SCENES = [
  caseFile({
    id: 'ab-ph-bakuna-blue-drums', scenario: id, act: 1, year: 2029, place: ['菲律賓・維拉雷亞爾市（虛構）', 'Villareal City, Philippines (fictional)', 'フィリピン・ビジャレアル市（架空）'], lat: 10.3, lon: 123.9,
    title: ['蚊子是從哪裡來的', 'Where the mosquitoes come from', '蚊はどこから来るのか'],
    teaser: ['全村清了兩千個容器，指數降了一半，病例沒有降。數容器，和數蚊子，是兩回事。', 'The barangay cleared two thousand containers. The index halved and the cases did not. Counting containers and counting mosquitoes are different things.', '村は二千個の容器を片づけた。指数は半分になり、患者は減らなかった。容器を数えることと蚊を数えることは、別のことだ。'],
    pov: ['市衛生辦公室的病媒調查員', 'Vector surveyor, city health office', '市保健局の媒介蚊調査員'], tags: ['field-craft', 'vector', 'pupal-survey', 'pareto'], difficulty: 2,
    exhibit: xTable(['一百戶的容器調查', 'Container survey of a hundred households', '百世帯の容器調査'],
      [['容器種類', 'Container', '容器の種類'], ['有水容器數', 'With water', '水のある容器'], ['有孑孓', 'With larvae', 'ボウフラあり'], ['蛹數', 'Pupae', 'さなぎの数']],
      [[L(['椰殼、瓶蓋、小罐', 'Coconut shells, caps, small tins', 'ヤシ殻、ふた、小さな缶']), 420, 60, 35], [L(['花盆底盤', 'Plant saucers', '植木鉢の受け皿']), 180, 30, 40], [L(['廢輪胎', 'Scrap tyres', '古タイヤ']), 25, 15, 95], [L(['儲水大桶（200 公升）', 'Storage drums (200 litres)', '貯水おけ（二百リットル）']), 140, 45, 830]],
      ['上週的清除行動處理了椰殼、瓶罐與底盤，共約兩千個。儲水桶沒有動，因為「那是要用的水」。', 'Last week\'s clean-up dealt with shells, tins and saucers, about two thousand in all. The drums were not touched, "because that is water we use".', '先週の一斉清掃で片づけたのは、ヤシ殻、缶、受け皿など約二千個。貯水おけには手を付けていない。「使う水だから」。']),
    intro: [['村長很沮喪：「我們清了兩千個，你還要我們怎樣？」', 'The barangay captain is discouraged. "We cleared two thousand. What more do you want of us?"', '村長は肩を落としています。「二千個も片づけたんだ。これ以上、どうしろと言うんですか」。'],
    [['pupae', ['看最右邊那一欄', 'Read the right-hand column', 'いちばん右の列を見る'], 2], ['count', ['看有孑孓的容器數', 'Read the number of containers with larvae', 'ボウフラのいた容器の数を見る'], 1], ['more', ['請他們再清一次', 'Ask them to clear again', 'もう一度片づけてもらう'], 0]]],
    deduce: ['single', ['哪一種容器產出了大多數即將羽化的成蚊？', 'Which container produces most of the mosquitoes about to emerge?', '間もなく羽化する蚊の大半を生み出しているのは、どの容器ですか。'],
      [['small', '小容器（數量最多）', 'Small containers (the most numerous)', '小さな容器（数が最も多い）'], ['drum', '儲水大桶（蛹的 83%）', 'Storage drums (83% of pupae)', '貯水おけ（さなぎの八十三％）'], ['tyre', '廢輪胎（陽性率最高）', 'Tyres (the highest positive rate)', '古タイヤ（陽性率が最も高い）']],
      'drum', ['蛹共一千個，儲水桶佔八百三十個。蛹幾乎都會變成成蚊，所以數蛹最接近數蚊子。小容器數量多、好清、清了很有成就感，但只貢獻百分之三點五的蛹。上週的行動讓「容器指數」降了一半，卻只移除了不到一成的蚊子。',
        'There are a thousand pupae and 830 are in the drums. Nearly every pupa becomes an adult, so counting pupae is the nearest thing to counting mosquitoes. Small containers are many, easy to clear and satisfying, and hold 3.5 per cent of the pupae. Last week\'s effort halved the container index and removed less than a tenth of the mosquitoes.',
        'さなぎは全部で千個、そのうち八百三十個が貯水おけにいます。さなぎはほぼすべて成虫になるので、さなぎを数えることが、蚊を数えることに最も近いのです。小さな容器は数が多く、片づけやすく、達成感もありますが、そこにいるさなぎは三・五％だけ。先週の清掃で「容器の指数」は半分になりましたが、取り除けた蚊は一割に届きません。']],
    turn: [['村長說：「你要我叫大家把水倒掉？這裡一天只來十二小時的水。」', 'The captain says: "You want me to tell people to pour their water away? We have water twelve hours a day here."', '村長は言います。「水を捨てろと言えというんですか。ここは一日十二時間しか水が来ないんです」。'],
    [['lid', ['不倒水：加蓋、加網，一百四十個桶，比兩千個椰殼容易', 'Keep the water: lids and screens on a hundred and forty drums, which is easier than two thousand coconut shells', '水は捨てません。ふたと網を付けます。おけは百四十個。ヤシ殻二千個より楽です'], 2], ['empty', ['每週倒掉重裝', 'Empty and refill every week', '毎週捨てて、ため直す'], 0]]],
    close: [['你要向市衛生官建議下週的做法。', 'You recommend next week\'s plan to the city health officer.', '市の保健官に、来週のやり方を提案します。'],
      ['預算用在桶蓋與濾網，指標改用蛹數', 'Spend on lids and screens, and measure by pupae', '予算をふたと網に使い、指標をさなぎの数に変える'], ['繼續清小容器，加上噴藥', 'Go on clearing small containers and add fogging', '小さな容器の片づけを続け、噴霧も加える'], ['維持現行做法與指標', 'Keep the present method and index', '今のやり方と指標を続ける']],
    endings: {
      good: ['triumphant', ['一百四十個蓋子', 'A hundred and forty lids', '百四十枚のふた'], ['三週後，蛹數降了八成，病例跟著降。村長把舊的容器指數圖從公布欄拿下來，換上新的。', 'Three weeks later pupae are down by eighty per cent and cases follow. The captain takes the old container-index chart off the notice board and pins up the new one.', '三週間後、さなぎの数は八割減り、患者も続いて減りました。村長は掲示板から古い容器指数のグラフを外し、新しいものに貼り替えました。'], [['ab.ho.seed', -1], ['ab.ho.intel', 1]]],
      mid: ['bittersweet', ['更多椰殼', 'More coconut shells', 'さらにヤシ殻'], ['全村又清了一千五百個小容器。大家很累，蚊子不累。', 'The barangay clears fifteen hundred more small containers. Everybody is tired. The mosquitoes are not.', '村はさらに千五百個の小さな容器を片づけました。皆は疲れています。蚊は疲れていません。'], []],
      bad: ['grim', ['指數很好看', 'The index looks very well', '指数は見栄えがいい'], ['容器指數是全市最低。病例是全市第二高。', 'The container index is the lowest in the city. The case count is the second highest.', '容器指数は市内で最も低く、患者数は市内で二番目に多くなりました。'], [['ab.ho.seed', 1]]],
    },
    debrief: {
      history: ['虛構案例。病媒調查的傳統指標（住宅指數、容器指數、布氏指數）只看「有沒有」孑孓；蛹調查則估計各類容器實際產出的成蚊量。在許多城市，少數幾類容器（常是儲水容器）貢獻了絕大多數的蚊子。',
        'A fictional case. The traditional indices of vector surveys (house, container and Breteau) record only whether larvae are present. A pupal survey estimates how many adults each kind of container really produces. In many cities a few kinds of container, often those used to store water, account for the great majority of mosquitoes.',
        '架空の事例です。媒介蚊の調査で昔から使われてきた指数（住宅指数、容器指数、ブルトー指数）は、ボウフラが「いるかいないか」だけを見ます。さなぎ調査は、容器の種類ごとに、実際にどれだけ成虫が生まれるかを見積もります。多くの都市で、ごく少数の種類の容器（多くは水をためる容器）が、蚊の大半を生み出しています。'],
      lessons: [['量什麼，人就會去做什麼。指標要選最接近真正目標的那一個。', 'People do what is measured. Choose the measure nearest the real goal.', '人は、測られることをします。本当の目標に最も近い指標を選びます。'],
        ['問題出在「必需品」上時，答案是改造它，不是禁止它。', 'When the problem lies in something people need, the answer is to adapt it, not forbid it.', '問題が「なくては困るもの」にあるときは、禁じるのではなく、作り変えます。']],
      sources: ['WHO. Dengue: guidelines for diagnosis, treatment, prevention and control, 2009', 'Focks DA. A review of entomological sampling methods and indicators for dengue vectors. WHO/TDR, 2003'],
      dramatized: ['城市、村與數字皆為虛構。', 'The city, the barangay and the figures are invented.', '市、村、数字はすべて架空です。'],
    },
  }),
  caseFile({
    id: 'ab-ph-bakuna-background-rate', scenario: id, act: 2, year: 2029, place: ['菲律賓・維拉雷亞爾市（虛構）', 'Villareal City, Philippines (fictional)', 'フィリピン・ビジャレアル市（架空）'], lat: 10.3, lon: 123.9,
    title: ['接種之後，不等於因為接種', 'After is not because of', '「あとに」は「せいで」ではない'],
    teaser: ['四萬個孩子打了疫苗，三十天內有三個孩子過世。這個數字該讓你擔心嗎？先問：沒打的時候，是幾個。', 'Forty thousand children vaccinated and three deaths within thirty days. Should the number worry you? First ask what it is without the vaccine.', '四万人の子どもが接種を受け、三十日以内に三人が亡くなった。この数字を心配すべきか。まず、接種していないときは何人なのかを確かめる。'],
    pov: ['區域不良事件調查小組的流行病學護理師', 'Epidemiology nurse, regional adverse events investigation team', '地方の有害事象調査チームの疫学看護師'], tags: ['field-craft', 'aefi', 'background-rate', 'causality'], difficulty: 3,
    exhibit: xTable(['已知的數字', 'What is known', '分かっている数字'],
      [['項目', 'Item', '項目'], ['數值', 'Value', '値']],
      [[L(['試辦區接種人數（九至十四歲）', 'Children vaccinated in the pilot (ages 9–14)', '試行地域の接種者数（九〜十四歳）']), 40000], [L(['接種後三十天內死亡', 'Deaths within thirty days of a dose', '接種後三十日以内の死亡']), 3], [L(['該年齡層平時的年死亡率', 'Usual annual death rate at these ages', 'この年齢層の平時の年間死亡率']), L(['每十萬人 60', '60 per 100,000', '十万人あたり六十'])], [L(['三例的初步診斷', 'Provisional diagnoses of the three', '三例の暫定診断']), L(['肺炎、車禍、登革熱重症', 'Pneumonia, a road crash, severe dengue', '肺炎、交通事故、重症デング熱'])]],
      ['登革熱重症那一例：第一劑後第十二天發病。', 'The severe dengue case fell ill twelve days after the first dose.', '重症デング熱の一例は、一回目の接種から十二日目に発症した。']),
    intro: [['電台主持人在節目上問：「三個孩子！你們還要打嗎？」', 'A radio presenter asks on air: "Three children! Are you going to carry on?"', 'ラジオの司会者が番組で尋ねます。「子どもが三人も！　それでも続けるんですか」。'],
    [['expect', ['先算出不接種時預期會有幾例', 'First work out how many would be expected without vaccination', 'まず、接種しない場合に見込まれる数を出す'], 2], ['each', ['逐例看診斷', 'Look at the diagnosis of each', '一例ずつ診断を見る'], 2], ['zero', ['回答「疫苗是安全的」', 'Answer that "the vaccine is safe"', '「ワクチンは安全です」と答える'], 0]]],
    deduce: ['single', ['四萬名這個年齡的孩子，平時三十天內預期有幾人死亡？', 'Among forty thousand children of this age, how many deaths would be expected in an ordinary thirty days?', 'この年齢の子ども四万人では、平時の三十日間に何人の死亡が見込まれますか。'],
      [['zero', '接近零', 'Close to none', 'ほぼゼロ'], ['two', '約兩人', 'About two', '約二人'], ['twenty', '約二十人', 'About twenty', '約二十人']],
      'two', ['每十萬人每年六十人，四萬人就是每年二十四人，三十天約是十二分之一：兩人。觀察到三人，與預期的兩人相比，沒有超出隨機波動的範圍。這不能證明疫苗安全，只能說總數本身不是警訊。真正要看的是每一例：車禍與疫苗無關；肺炎發病在接種前；剩下的登革熱重症，才是需要委員會仔細評估的那一例。',
        'Sixty per 100,000 a year is twenty-four a year among forty thousand, and thirty days is about a twelfth of that: two. Three observed against two expected is within the play of chance. It does not prove the vaccine safe. It says only that the total is no signal in itself. What matters is each case. The crash has nothing to do with a vaccine. The pneumonia began before the dose. The severe dengue is the one the committee has to assess with care.',
        '十万人あたり年六十人なら、四万人では年に二十四人。三十日はそのおよそ十二分の一で、二人です。観察された三人は、見込みの二人と比べて、偶然のゆらぎの範囲に収まります。ワクチンが安全だという証明にはなりません。合計の数そのものは警告ではない、と言えるだけです。本当に見るべきは一例ずつです。交通事故はワクチンと関係がありません。肺炎は接種の前に始まっていました。残る重症デング熱の一例こそ、委員会が丁寧に評価すべきものです。']],
    turn: [['組長問：「所以對外怎麼說？兩個無關、一個待查？還是等十天後一起說？」', 'Your team leader asks: "What do we say, then? Two unrelated and one under review? Or all of it together in ten days?"', 'チームのリーダーが尋ねます。「それで、外にはどう言う。二例は無関係、一例は調査中か。それとも十日後にまとめて言うか」。'],
    [['now', ['現在就說，包含「有一例我們還不知道」', 'Say it now, including "there is one we do not yet know about"', '今言う。「一例はまだ分からない」も含めて'], 2], ['wait', ['等十天', 'Wait the ten days', '十日待つ'], 0]]],
    close: [['你要寫給家長的一頁說明。', 'You write a one-page note for parents.', '保護者に向けた一ページの説明を書きます。'],
      ['寫出預期數、三例各自的情況、仍未知的事，以及何時會再說明', 'Give the expected number, what happened in each of the three, what is still unknown, and when you will report again', '見込みの数、三例それぞれの経過、まだ分かっていないこと、そして次の説明の時期を書く'], ['只寫「經評估與疫苗無關」', 'Write only "assessed as unrelated to the vaccine"', '「評価の結果、ワクチンとは無関係」とだけ書く'], ['只寫「調查中」', 'Write only "under investigation"', '「調査中」とだけ書く']],
    endings: {
      good: ['triumphant', ['還不知道的那一例', 'The one not yet known', 'まだ分からない一例'], ['十天後，委員會的結論是「無法判定」，並建議加強接種前篩檢。因為你十天前就說過「有一例還不知道」，這個結論沒有變成醜聞。', 'Ten days later the committee finds the case "indeterminate" and recommends stronger screening before vaccination. Because you said ten days ago that one case was not yet understood, the finding does not become a scandal.', '十日後、委員会の結論は「判定不能」で、接種前の検査を強めるよう勧告しました。あなたが十日前に「一例はまだ分からない」と伝えていたので、この結論は騒ぎになりませんでした。'], [['ab.ho.intel', 2], ['meter.share', 5]]],
      mid: ['bittersweet', ['調查中', 'Under investigation', '調査中'], ['十天裡，「調查中」被填上了各種答案，沒有一個是你寫的。', 'For ten days "under investigation" is filled in with all manner of answers, none of them written by you.', '十日のあいだ、「調査中」の空白には、さまざまな答えが書き込まれました。あなたが書いたものは一つもありません。'], []],
      bad: ['grim', ['無關', 'Unrelated', '無関係'], ['委員會的「無法判定」在十天後公布。標題是：「衛生單位曾稱無關」。', 'The committee\'s "indeterminate" is published ten days later. The headline: "Health authorities had said unrelated".', '十日後、委員会の「判定不能」が公表されました。見出しは「保健当局は無関係と説明していた」。'], [['ab.ho.intel', -1], ['meter.share', -5]]],
    },
    debrief: {
      history: ['虛構案例。接種後不良事件（AEFI）的因果評估，第一步是比較觀察數與背景發生率，第二步是逐例依世界衛生組織的分類判定（一致、不確定、不一致、無法分類）。大規模接種時，時間上的巧合必然發生；溝通的難處在於同時說清楚「總數不異常」與「個案仍需查明」。',
        'A fictional case. Assessing causation in adverse events following immunisation begins by comparing what is observed with the background rate, and then classifies each case by WHO\'s scheme (consistent, indeterminate, inconsistent, unclassifiable). In a mass campaign coincidences in time are certain to occur. The hard part of communication is saying at once that the total is not unusual and that an individual case still has to be understood.',
        '架空の事例です。予防接種後の有害事象（AEFI）の因果関係の評価では、まず観察された数を背景の発生率と比べ、次に一例ずつ、WHOの分類（一致、不確定、不一致、分類不能）に沿って判定します。大規模な接種では、時期の偶然の一致が必ず起こります。伝えるうえで難しいのは、「合計は異常ではない」ことと「個別の例はなお調べる必要がある」ことを、同時に説明することです。'],
      lessons: [['「接種後發生」不等於「因接種發生」；先算背景值。', '"After vaccination" is not "because of vaccination". Work out the background first.', '「接種のあとに起きた」は「接種のせいで起きた」と同じではありません。まず背景の値を出します。'],
        ['說出「我們還不知道」的時機，是在別人替你說之前。', 'The time to say "we do not yet know" is before somebody says it for you.', '「まだ分かりません」と言うべき時期は、ほかの誰かが代わりに言う前です。']],
      sources: ['WHO. Causality assessment of an adverse event following immunization (AEFI): user manual for the revised WHO classification, 2nd ed., 2019', 'WHO. Vaccine safety events: managing the communications response, 2013'],
      dramatized: ['疫苗、城市、人數與個案皆為虛構。', 'The vaccine, the city, the numbers and the cases are invented.', 'ワクチン、市、人数、症例はすべて架空です。'],
    },
  }),
];

const ENDINGS = [
  END('every_page', 'triumphant', { priority: 40, when: 'f.listened f.aefi_open f.parents_on_board trust>=.55', ho: { delay: 1, seed: -1, intel: 2 } },
    ['每一頁', 'Every page', 'すべてのページ'],
    ['登革熱疫苗最後打了多少人，不是這個故事的重點。重點是星期三早上的常規接種門診，排隊的人回來了。信任沒有修好，但有人開始修了。',
      'How many were finally given the dengue vaccine is not the point of this story. The point is the routine clinic on Wednesday morning, where the queue has come back. Trust is not mended. Somebody has begun to mend it.',
      'デング熱ワクチンを結局何人が受けたかは、この話の要点ではありません。要点は、水曜の朝の定期接種の外来に、列が戻ってきたことです。信頼は直っていません。けれど、直し始めた人がいます。'],
    ['台灣拿到譜系資料與一張三語的症狀卡。五月，高雄的第一例本土病例在發病第二天就被通報，因為病人的看護工認得那些症狀。', 'Taiwan has the lineage data and a symptom card in three languages. In May the first local case in Kaohsiung is reported on the second day of illness, because the patient\'s caregiver recognises the signs.', '台湾には、系統のデータと三言語の症状カードが届きました。五月、高雄で最初の国内感染例が、発症二日目に届け出られます。患者の介護をしていた人が、その症状を知っていたからです。']),
  END('second_silence', 'grim', { priority: 38, when: 'f.dismissed f.aefi_defended', ho: { seed: 1, intel: -2 } },
    ['第二次沉默', 'The second silence', '二度目の沈黙'],
    ['疫苗沒有問題。問題是沒有人再相信說這句話的人。麻疹在隔年春天回來，從沒有打常規疫苗的那一屆開始。',
      'There was nothing wrong with the vaccine. What was wrong was that nobody any longer believed the people saying so. Measles came back the following spring, beginning with the year that had missed its routine doses.',
      'ワクチンに問題はありませんでした。問題は、そう言う人たちを、もう誰も信じなくなったことです。翌年の春、麻しんが戻ってきました。定期接種を受けなかった学年からでした。'],
    ['返台的移工沒有拿到任何資訊。有人發燒不敢說，因為聽說過有人因為生病被解約。', 'Workers returning to Taiwan were given no information. Some hide their fevers, having heard of contracts ended over illness.', '台湾に戻る労働者には、何の情報も渡されませんでした。熱が出ても言い出せない人がいます。病気を理由に契約を切られた人がいると、聞いたことがあるからです。']),
  END('fog', 'pyrrhic', { priority: 30, when: '!f.drum_lids !f.saturday_search', ho: { seed: 1 } },
    ['煙霧', 'Fog', '煙霧'],
    ['全市噴了十四輪。照片很多。蚊子在藍色的水桶裡，照常長大。',
      'The city was fogged fourteen times. There are a great many photographs. In the blue drums the mosquitoes grew up as usual.',
      '市内には十四回、噴霧が行われました。写真はたくさん残っています。青いおけの中では、蚊がいつもどおり育ちました。'],
    ['疫情拖到十二月還沒結束，返台的人帶著病毒的機率更高。', 'The outbreak drags on through December, and those returning to Taiwan are more likely to carry the virus.', '流行は十二月になっても終わらず、台湾に戻る人がウイルスを持っている可能性は高くなりました。']),
  END('dry_march', 'bittersweet', { priority: 10, when: 'day>=0', ho: {} },
    ['三月', 'March', '三月'],
    ['雨停了，蚊子少了，病房空了。疫苗的事沒有結論。雨季在六月。',
      'The rain stopped, the mosquitoes thinned and the ward emptied. The matter of the vaccine was left unresolved. The rains come in June.',
      '雨がやみ、蚊が減り、病棟は空きました。ワクチンのことは、結論が出ないままです。雨季は六月に来ます。'],
    ['台灣經世界衛生組織得知新譜系。高雄與台南照往年的方式準備夏天。', 'Taiwan learns of the new lineage through WHO. Kaohsiung and Tainan prepare for summer as they do every year.', '台湾は、WHOを通じて新しい系統のことを知りました。高雄と台南は、例年どおりに夏の備えを進めます。']),
];

export default scenario({
  id, key: 'bakuna', country: 'PHL', cc: 'ph', difficulty: 3,
  title: L(['疫苗', 'The Vaccine', 'ワクチン']),
  tagline: L(['「上一次，也是你們說安全。」', '"Last time it was you people who said it was safe."', '「前のときも、安全だと言ったのはあなたたちでした」']),
  synopsis: L(['二〇二九年雨季，米沙鄢的維拉雷亞爾市。兒科病房一張床躺三個孩子。蚊子住在每戶人家儲水的藍色大桶裡，因為這座城市一天只供水十二小時。桌上有一支新的登革熱疫苗，數據很好。台下坐著的家長，記得上一次。你是村長、市長、衛生部。聖誕節，在台灣工作的人會回家，一月再飛回去。',
    'The rainy season of 2029 in Villareal City, in the Visayas. Three children to a bed in the children\'s ward. The mosquitoes live in the blue drums where every household stores water, because the city has water twelve hours a day. On the table is a new dengue vaccine with good data. In the audience sit parents who remember the last time. You are barangay captain, mayor and DOH. At Christmas those who work in Taiwan come home, and in January they fly back.',
    '二〇二九年の雨季、ビサヤ地方のビジャレアル市。小児病棟では、一つのベッドに子どもが三人寝ています。蚊は、どの家も水をためている青い大きなおけに住んでいます。この町の給水は一日十二時間だけだからです。机の上には、データの良い新しいデング熱ワクチン。客席には、前回のことを覚えている保護者たち。あなたは村長、市長、保健省の立場に立ちます。クリスマスには台湾で働く人たちが帰省し、一月にまた戻っていきます。']),
  era: { year: 2029, startISO: '2029-07-16' },
  setting: { place: L(['菲律賓中米沙鄢（虛構的維拉雷亞爾市）', 'Central Visayas, Philippines (the fictional Villareal City)', 'フィリピン中部ビサヤ（架空のビジャレアル市）']), lat: 10.3, lon: 123.9, focus: ['PH-07'], spread: ['PH-06', 'PH-08', 'PH-00'] },
  pathogen: {
    id: 'ab-ph-sugbo', base: 'dengue', fictional: true,
    over: { r0: 2.6, hosp: 0.1, ifr: 0.003, ifrPoor: 0.008, ageSkew: -0.5, mut: 0.3, seedInf: 200, preDays: 30, tags: ['vector', 'viral', 'dengue', 'urban'] },
    name: L(['登革熱（蘇格布譜系）', 'Dengue (Sugbo lineage)', 'デング熱（スグボ系統）']), agentName: L(['登革病毒第二型蘇格布譜系（虛構的譜系）', 'Dengue virus serotype 2, Sugbo lineage (a fictional lineage)', 'デングウイルス2型スグボ系統（架空の系統）']),
    syndrome: L(['高燒、頭痛、肌肉關節痛；退燒前後可能出現血漿滲漏與休克', 'High fever, headache, muscle and joint pain, with plasma leakage and shock possible around the time the fever breaks', '高熱、頭痛、筋肉痛と関節痛。熱が下がる前後に、血漿漏出とショックが起こりうる']),
    desc: L(['真實存在的疾病，虛構的譜系。由斑蚊傳播；二次感染不同血清型時重症風險較高。', 'A real disease in a fictional lineage. Spread by Aedes mosquitoes, with a higher risk of severe illness on second infection with a different serotype.', '実在する病気の、架空の系統。ヤブカが媒介し、別の血清型に二度目に感染したときに重症化のリスクが高まります。']),
  },
  desks: ['ph.brgy', 'ph.lgu', 'ph.chd', 'ph.eb', 'ph.ritm', 'ph.doh', 'ph.dmw'],
  start: { funds: 170, pc: 50, meters: { coord: -5, front: 15 }, flags: [] },
  acts: [
    { id: 1, days: [0, 30], title: L(['雨季', 'The rains', '雨季']), brief: L(['蚊子、水桶與一床三個孩子。', 'Mosquitoes, drums and three children to a bed.', '蚊、水おけ、一つのベッドに子ども三人。']) },
    { id: 2, days: [30, 75], title: L(['疫苗', 'The vaccine', 'ワクチン']), brief: L(['一支新疫苗與上一次的記憶。', 'A new vaccine and the memory of the last time.', '新しいワクチンと、前回の記憶。']) },
    { id: 3, days: [75, 130], title: L(['城市', 'The city', '都市']), brief: L(['全國疫情、夜班工人與星期一的數字。', 'A national epidemic, night workers and Monday\'s figures.', '全国的な流行、夜勤で働く人たち、月曜の数字。']) },
    { id: 4, days: [130, 180], title: L(['聖誕節', 'Christmas', 'クリスマス']), brief: L(['回家的人，與回去的人。', 'Those who come home, and those who go back.', '帰ってくる人と、戻っていく人。']) },
  ],
  cine: {
    opening: L(['下午四點，雨剛停。巷子裡每一戶門口都有一個藍色的大桶，水面映著天空。一隻蚊子停在桶緣。屋裡傳來孩子的咳嗽聲，和一位母親哼歌的聲音。', 'Four in the afternoon, the rain just over. At every door along the lane stands a big blue drum with the sky in it. A mosquito settles on a rim. From inside comes a child\'s cough and a mother humming.', '午後四時、雨が上がったばかりです。路地のどの家の戸口にも、青い大きなおけがあり、水面に空が映っています。おけの縁に、蚊が一匹とまりました。家の中から、子どものせきと、母親の鼻歌が聞こえます。']),
    handoff: L(['一月的高雄小港機場。入境大廳裡，雇主舉著寫了名字的紙板。出來的人推著貼滿膠帶的紙箱，裡面是芒果乾與家鄉的零食。有人的口袋裡，有一張三種語言的卡片。', 'Xiaogang airport, Kaohsiung, in January. In arrivals, employers hold up cards with names. The people coming through push boxes bound in tape, full of dried mango and snacks from home. In some pockets is a card in three languages.', '一月の高雄小港空港。到着ロビーでは、雇い主が名前を書いた紙を掲げています。出てくる人たちは、テープでぐるぐる巻きにした段ボール箱を押しています。中身はドライマンゴーと故郷のお菓子。何人かのポケットには、三つの言語で書かれたカードが入っています。']),
  },
  events, scenes: SCENES, endings: ENDINGS,
  handoff: {
    route: { kind: 'holiday-returnees', title: L(['聖誕返鄉後回台的移工與度假旅客', 'Migrant workers returning after Christmas, and holidaymakers', 'クリスマス帰省から戻る移住労働者と、休暇の旅行者']),
      text: L(['在台灣工作的工廠作業員與看護工於聖誕返鄉，一月初飛回高雄與台南；同期還有自度假島返台的旅客。少數人在病毒血症期入境。冬天蚊子少，病毒以零星傳播撐過春天，五月雨季一到才浮現。', 'Factory operatives and caregivers working in Taiwan go home for Christmas and fly back to Kaohsiung and Tainan early in January, along with holidaymakers returning from the resort island. A few arrive while the virus is in their blood. There are few mosquitoes in winter, so the virus gets through spring in scattered transmission and surfaces when the rains come in May.', '台湾で働く工場の作業員や介護の仕事をする人たちがクリスマスに帰省し、一月の初めに高雄と台南に戻ります。同じ時期に、リゾートの島から戻る旅行者もいます。何人かは、血液中にウイルスがある時期に入国します。冬は蚊が少ないため、ウイルスは散発的な感染で春を越し、五月に雨季が来て初めて表に出ます。']) },
    entry: { port: L(['高雄小港機場', 'Kaohsiung Xiaogang Airport', '高雄小港空港']), county: 'TW-KHH', second: { county: 'TW-TNN', share: 0.4, minSeed: 6 } },
    taiwan: { scenario: 'tw.sc.southern_summer', simScenario: 'dengue', overrides: { r0: 2.6, hosp: 0.1 },
      note: L(['接續「南方的夏天」。差別是譜系較毒，而且第一批病人裡有看護工與她們照顧的長者。如果玩家在菲律賓處理過信任問題，會帶著「發燒不會丟工作」這張卡進入台灣階段。', 'Continues as "Southern Summer". The differences are a more severe lineage and a first wave that includes caregivers and the old people they look after. A player who dealt with trust in the Philippines enters the Taiwan phase holding the card that says a fever will not cost you your job.', '「南の夏」に接続します。違いは、系統の病原性が強いことと、最初の患者に、介護で働く人と、その人が世話をしている高齢者が含まれることです。フィリピンで信頼の問題に取り組んだプレイヤーは、「熱が出ても仕事は失わない」というカードを持って台湾編に入ります。']) },
    base: { arrivalDay: 20, seed: 6, intel: 45 },
    modifiers: [
      MOD('pack', 'f.return_pack', { intel: 12, seedMul: 0.7, twFlag: 'tw.f.ab_worker_card' }, ['返程包與三語症狀卡。', 'The return pack and the three-language symptom card.', '帰りのセットと、三言語の症状カード。']),
      MOD('lineage', 'f.lineage_shared', { intel: 15, twFlag: 'tw.f.ab_lineage_known' }, ['新譜系與重症資料已直接送達高雄、台南。', 'The new lineage and severity data reached Kaohsiung and Tainan directly.', '新しい系統と重症度のデータが、高雄と台南に直接届いた。']),
      MOD('resort', 'f.resort_standard', { seedMul: 0.8, intel: 4 }, ['度假村有公開的防蚊標準。', 'The resorts have a public mosquito-control standard.', 'リゾートに、公開の蚊対策の基準がある。']),
      MOD('drums', 'f.drum_lids', { seedMul: 0.7, twFlag: 'tw.f.ab_container_lesson' }, ['維拉雷亞爾的疫情在十二月前已壓低；「數蛹不數容器」的做法可供台灣參考。', 'Villareal\'s outbreak was down before December, and "count pupae, not containers" is available for Taiwan to borrow.', 'ビジャレアルの流行は十二月までに抑えられた。「容器ではなく、さなぎを数える」やり方を、台湾も参考にできる。']),
      MOD('national', 'f.national_epidemic', { intel: 5 }, ['全國疫情宣布後，各國都收到正式通報。', 'With the national declaration every country receives formal notice.', '全国流行の宣言により、各国に公式の通報が届いた。']),
      MOD('rushed', 'f.vax_rushed', { intel: -5, twFlag: 'tw.f.ab_vaccine_doubt' }, ['疫苗爭議的訊息也隨著返台者傳進移工社群。', 'Word of the vaccine controversy travels back into the migrant community as well.', 'ワクチンをめぐる騒ぎの話も、戻ってくる人たちと一緒に、移住労働者のコミュニティに伝わる。']),
    ],
    variants: [{ id: 'sugbo-2', minVar: 2, over: { hosp: 0.14 }, name: L(['蘇格布譜系（重症比例更高）', 'Sugbo lineage (more severe)', 'スグボ系統（重症の割合がさらに高い）']) }],
  },
});
