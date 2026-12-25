// Taipei, April 2003: a municipal hospital sealed with everybody inside.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, doc, table, epi, timeline } from '../dsl.js';

export default {
  id: 'cf.tw-sars-heping-2003', kind: 'historical', structure: 'threshold',
  era: { year: 2003, place: T('台灣台北', 'Taipei, Taiwan', '台湾・台北'), lat: 25.0375, lon: 121.5083 },
  title: T('封院', 'Sealing the Hospital', '病院閉鎖'),
  subtitle: T('2003 年 SARS 與台北市立和平醫院', 'SARS and Taipei Municipal Hoping Hospital, 2003', '2003年のSARSと台北市立和平病院'),
  teaser: T(
    '上午十一點，廣播要求所有員工返院。中午，大門上了鎖。一千多人在裡面，其中有人已經發燒，有人只是來看牙齒。',
    'At eleven in the morning the broadcast calls all staff back to the hospital. By noon the gates are locked. More than a thousand people are inside: some already febrile, one of them there only for a dental appointment.',
    '午前十一時、全職員に帰院を求める放送が流れました。正午、門に鍵がかかります。中には千人を超える人がいます。すでに発熱している人も、歯の治療に来ただけの人も。'),
  pov: T('疾病管制單位派駐該院的防疫醫師', 'A public health physician assigned to the hospital by the communicable disease authority', '防疫当局から当該病院に派遣された医師'),
  difficulty: 5, minutes: 15, tags: ['sars', 'nosocomial', 'quarantine', 'ethics', 'taiwan', 'risk-communication'],
  vars: { trust: 0, ipc: 0 },
  start: 'n.laundry',
  nodes: {
    'n.laundry': scene(T(
      '2003 年 4 月中旬。台灣已經連續多日零新增，有人開始說「三零紀錄」。\n\n然後，一名洗衣工發燒、腹瀉，急診來回三次，仍繼續上班。幾天後，同一棟樓的病人、家屬與醫護陸續發燒。通報系統裡只看得到一兩個零星個案；病房裡的護理長卻說，她這幾天已經數到十幾個人不對勁。',
      'Mid-April 2003. Taiwan has gone days without a new case and people are talking about the run of zeros.\n\nThen a laundry worker develops fever and diarrhoea, attends the emergency department three times and stays on duty. Within days patients, families and staff in the same building begin running fevers. The notification system shows one or two scattered cases. The ward sister says she has counted more than a dozen people who are not right.',
      '2003年4月中旬。台湾では新規症例ゼロの日が続き、連続記録が話題になっていました。\n\nそこへ、洗濯係の職員が発熱と下痢を起こします。救急外来を三度受診しながら勤務を続けました。数日のうちに、同じ建物の患者、家族、医療者が次々に発熱します。届出システムに見えるのは一、二例ですが、病棟の看護師長はこの数日で十数人の異変を数えたと言います。'),
    [
      pick('ward', 'n.count', T('先進病房，自己數一次', 'Go into the wards and count for yourself', '病棟に入り、自分で数え直す'), { add: { ipc: 1, trust: 1 } }),
      pick('report', 'n.count', T('先回辦公室整理通報資料', 'Go back to the office and work through the notifications', '事務室に戻り、届出データを整理する')),
    ], { mood: 'crisis', show: ['x.notify'] }),
    'n.count': scene(T(
      '你自己列出的名單比通報系統多了一倍。發燒的人散在不同樓層、不同科別：洗衣房、內科病房、急診、行政。\n\n這不是一條鏈，這是一棟樓。',
      'Your own list is twice as long as the notified one. The febrile are scattered across floors and departments: the laundry, a medical ward, the emergency department, the administration office.\n\nThis is not a chain. It is a building.',
      '自分で作った名簿は、届出の倍の長さでした。発熱者は階も診療科もばらばらです。洗濯室、内科病棟、救急、事務。\n\nこれは一本の鎖ではありません。一棟の建物です。'),
    go('d.spread'), { mood: 'crisis', show: ['x.floors'] }),
    'd.spread': deduce('multi', T('院內大規模擴散，最可能的促成因素有哪些？（可複選）', 'What most likely drove the spread inside the hospital? (Select all that apply)', '院内での大規模な拡大を促した要因として考えられるものはどれでしょうか（複数選択）。'), [
      ['ipc', '當時尚無完整的呼吸道防護與分流動線', 'There was as yet no full respiratory protection or separated patient flow', '当時は呼吸器防護と動線分離が十分に整っていなかった'],
      ['stay', '發燒員工未停止上班，缺乏有薪病假與替代人力', 'Febrile staff kept working; there was no paid sick leave or relief cover', '発熱した職員が勤務を続け、有給の病気休暇も代替要員もなかった'],
      ['visit', '陪病與探病文化，病房人流密集', 'Family caregiving and visiting kept the wards full of people', '付き添い・見舞いの習慣により病棟の人の出入りが多かった'],
      ['fate', '只是運氣不好', 'Simply bad luck', '単に運が悪かった'],
    ], ['ipc', 'stay', 'visit'], T(
      '院內感染幾乎總是制度問題，不是個人疏失。「帶病上班」在人力吃緊的醫院是常態，除非制度讓他能不來。這一點在二十年後仍然適用。',
      'Hospital outbreaks are almost always institutional, not personal. Working while ill is normal where staffing is tight, unless the system lets people stay away. That is as true twenty years later.',
      '院内感染はほぼ常に制度の問題であり、個人の落ち度ではありません。人手の足りない病院では、体調が悪くても出勤するのが普通です。休める仕組みがない限り。これは二十年後も変わりません。'), 'n.decide'),
    'n.decide': scene(T(
      '4 月 24 日上午，決策在幾個小時內形成。選項擺在桌上：\n\n一、全院人員就地管制，不得進出。\n二、分區管制：把疑似者與密切接觸者移出到專責處所，其餘人員分組隔離、分流解除。\n三、停止收治新病人、原有病人轉出，人員居家隔離。\n\n電話那端在等。',
      'The morning of 24 April. The decision takes shape in a few hours. The options are on the table.\n\nOne: control everyone where they are; nobody in or out.\nTwo: zone it. Move suspected cases and close contacts to a dedicated site, cohort the rest and release them in groups.\nThree: stop admissions, transfer the patients out, send staff into quarantine at home.\n\nThe telephone is waiting.',
      '4月24日の午前。決定は数時間のうちに形づくられます。卓上の選択肢は三つ。\n\n一、全員をその場で管理し、出入りを禁じる。\n二、区域を分ける。疑い例と濃厚接触者を専用施設へ移し、残りは班ごとに隔離して順次解除する。\n三、新規受け入れを止め、入院患者を転院させ、職員は自宅待機とする。\n\n電話の向こうが、答えを待っています。'),
    [
      pick('seal', 'n.inside', T('一：全院就地管制', 'One: control everyone where they are', '一、全員をその場で管理する'), { hint: T('歷史上的決定', 'The historical decision', '史実の決定') }),
      pick('zone', 'n.zone', T('二：分區管制與分流解除', 'Two: zone and release in groups', '二、区域分けと段階的な解除'), { requires: [gte('trust', 1)], add: { ipc: 2, trust: 1 }, hint: T('只有在你已經掌握誰在哪一區、誰接觸過誰的時候，這個方案才提得出來', 'This can only be proposed if you already know who is in which zone and who has been near whom', '誰がどの区域にいて、誰が誰と接したかを把握しているときにだけ、この案は出せます') }),
      pick('blind', 'n.zone', T('二（折衷）：只依樓層粗分，名冊邊做邊補', 'Two, roughly: divide by floor alone and fill in the register as you go', '二（折衷）：階ごとに大まかに分け、名簿は作りながら補う'), { requires: [lt('trust', 1)], add: { ipc: 1, trust: -1 } }),
      pick('empty', 'n.zone', T('三：清空並轉出', 'Three: empty the hospital and transfer out', '三、院内を空にして転院させる'), { add: { ipc: 1 } }),
    ], { mood: 'crisis', show: ['x.options'] }),
    'n.inside': scene(T(
      '門鎖上了。裡面是上千名員工、病人、陪病家屬，還有當天剛好來看門診的人。\n\n沒有人分得出誰是密切接觸者、誰不是；沒有足夠的隔離衣；沒有把健康者與發燒者分開的空間。那天夜裡，有人在窗邊舉起紙板，上面寫著一句話。',
      'The gates are locked. Inside are over a thousand staff, patients, family carers and people who had merely come to a clinic that morning.\n\nNobody can say who is a close contact and who is not. There are not enough gowns. There is no space to put the well apart from the febrile. That night someone holds a sheet of cardboard to a window with one sentence on it.',
      '門に鍵がかかりました。中には千人を超える職員、患者、付き添いの家族、そしてその朝たまたま外来に来ただけの人がいます。\n\n誰が濃厚接触者で誰がそうでないのか、区別できません。隔離衣も足りません。健康な人と発熱者を分ける空間もありません。その夜、誰かが窓辺に段ボールを掲げました。一行だけ書かれています。'),
    go('d.quarantine'), { mood: 'crisis' }),
    'd.quarantine': deduce('single', T('把易感者與感染者關在同一個空間裡，從傳染病學看會發生什麼？', 'What happens, epidemiologically, when the susceptible and the infected are confined together?', '感受性のある人と感染者を同じ空間に閉じ込めると、疫学的には何が起きるでしょうか。'), [
      ['stop', '傳播立刻停止', 'Transmission stops at once', '伝播は直ちに止まる'],
      ['amp', '對外傳播被限制，對內傳播被放大，且檢疫時鐘不斷重設', 'Spread outwards is limited, spread inwards is amplified, and the quarantine clock keeps resetting', '外への拡大は抑えられるが、内部では増幅し、検疫の起算も繰り返し振り出しに戻る'],
      ['same', '沒有差別', 'It makes no difference', '違いはない'],
    ], 'amp', T(
      '這正是檢疫（分開尚未發病的暴露者）與群聚隔離（把人放在一起）的根本差別。封院的代價會落在裡面的人身上，而他們多半沒有選擇的餘地。',
      'This is the difference between quarantine, which separates exposed people, and cohorting, which puts them together. The cost falls on the people inside, who usually had no say.',
      'これが、曝露者を分ける「検疫」と、人をひとまとめにする「集団隔離」の決定的な違いです。代償は中にいる人々が負い、その多くには選ぶ余地がありませんでした。'), 'n.inside2'),
    'n.inside2': scene(T(
      '你在裡面。能做的事只剩下最基本的：把發燒的人移到同一區、把沒發燒的人分散開、讓每個人都有口罩、把名單每天更新一次。\n\n有人在走廊上哭，有人在打電話交代後事，也有護理師繼續在病房裡工作。',
      'You are inside. What is left to do is elementary: move the febrile into one area, spread the others out, get a mask onto every face, update the list once a day.\n\nSomeone is crying in the corridor. Someone is on the telephone putting their affairs in order. And nurses are still working the wards.',
      'あなたは中にいます。できることは基本的なことだけです。発熱者を一区画にまとめ、そうでない人を分散させ、全員にマスクを配り、名簿を一日一回更新する。\n\n廊下で泣いている人がいます。電話で身辺のことを頼んでいる人がいます。そして看護師は、今も病棟で働いています。'),
    [
      pick('organise', 'n.release', T('在院內建立紅黃綠分區、班表與物資配送，並每天向院內公布資訊', 'Set up red, yellow and green zones inside, with rotas, supplies and a daily briefing for everyone in the building', '院内に赤・黄・緑の区分、勤務表、物資配送を整え、毎日院内向けに情報を公表する'), { add: { ipc: 2, trust: 2 } }),
      pick('wait', 'n.release', T('等候外部指示', 'Wait for instructions from outside', '外部からの指示を待つ'), { add: { trust: -2 } }),
    ], { mood: 'crisis' }),
    'n.zone': scene(T(
      '分區與轉出同樣不輕鬆：要在幾小時內找到負壓床、說服其他醫院收治、安排救護車、通知家屬。有兩家醫院拒絕接收。\n\n但至少，健康的人開始離開發燒的人身邊。',
      'Zoning and transfer are no easier: negative-pressure beds must be found in hours, other hospitals persuaded, ambulances arranged, families told. Two hospitals refuse.\n\nBut at least the well begin to move away from the febrile.',
      '区域分けや転院も容易ではありません。数時間で陰圧ベッドを探し、他院を説得し、救急車を手配し、家族に伝えねばなりません。二つの病院が受け入れを断りました。\n\nそれでも少なくとも、健康な人は発熱者のそばから離れ始めます。'),
    go('n.release', T('繼續', 'Continue', '続ける'), { add: { ipc: 1 } }), { mood: 'tension' }),
    'n.release': scene(T(
      '一週後，疫情從這裡擴散到其他醫院：轉出的病人、離開的人員、求醫的家屬，把病毒帶進另外幾家醫院的急診室。全國進入最緊張的階段：醫院分艙分流、發燒篩檢站、居家隔離、量體溫、口罩。\n\n一位住在裡面的員工問你：「我們是被保護的，還是被犧牲的？」',
      'A week later the outbreak reaches other hospitals: transferred patients, departing staff, relatives seeking care carry the virus into other emergency departments. The country enters its tightest phase: hospital zoning, fever screening stations, home quarantine, temperature checks, masks.\n\nA member of staff inside asks you: "Are we being protected, or spent?"',
      '一週間後、流行はここから他の病院へ広がります。転院した患者、退出した職員、受診した家族が、別の救急室へウイルスを持ち込みました。国は最も緊張した局面に入ります。院内のゾーニング、発熱スクリーニング、自宅隔離、検温、マスク。\n\n中にいる職員の一人が尋ねます。「私たちは守られているのですか、それとも使い捨てにされているのですか」'),
    [
      pick('answer', 'n.outside', T('誠實回答，並承諾把他們的名字與處境寫進報告', 'Answer honestly, and promise that their names and their situation will be in the report', '正直に答え、彼らの名前と置かれた状況を報告書に記すと約束する'), { add: { trust: 2 } }),
      pick('duty', 'n.outside', T('以專業職責回應', 'Answer in terms of professional duty', '専門職としての責務として答える'), { add: { trust: -1 } }),
    ], { mood: 'elegy', show: ['x.curve'] }),
    'n.outside': scene(T(
      '院外的工作同樣急迫：封院前幾天出院的病人、轉院的病人、來探過病的人，各自回到自己的生活裡。你們要把這些人一個一個找出來，請他們居家隔離，並且說明為什麼。\n\n有人在電話裡問：「我是不是害了我媽？」',
      'Outside, the work is just as urgent. Patients discharged in the days before, patients transferred, people who came to visit, have all gone back into their own lives. Each must be found, asked to stay at home, and told why.\n\nOn the telephone someone asks: "Did I give it to my mother?"',
      '院外の仕事も同じように切迫しています。閉鎖の数日前に退院した患者、転院した患者、見舞いに来た人々は、それぞれの生活に戻っています。一人ずつ探し出し、自宅待機を求め、その理由を説明しなければなりません。\n\n電話の向こうで、ある人が尋ねます。「私が母にうつしたのでしょうか」'),
    [
      pick('line', 'n.hotline', T('設專線與固定聯絡人，每位居家隔離者每天有人打電話', 'Set up a line and named contacts: somebody telephones every person in quarantine each day', '専用回線と固定の担当者を置き、自宅待機者全員に毎日電話する'), { add: { trust: 1 } }),
      pick('mass', 'n.hotline', T('以公告方式請相關民眾自行就醫通報', 'Issue a public notice asking those concerned to come forward', '公告を出し、該当する人に自ら申し出てもらう')),
    ], { mood: 'tension' }),
    'n.hotline': scene(T(
      '專線第一天接了幾百通電話，其中大多數不是接觸者，只是害怕的人。有人問口罩要怎麼戴，有人問孩子能不能上學，有人只是想找個人說話。\n\n你發現，疫調人力的一半花在安撫上。這不是浪費。',
      'The line takes hundreds of calls on the first day. Most are not contacts at all, only frightened people. How should a mask be worn? May the children go to school? Some simply want to talk to somebody.\n\nHalf your tracing effort goes into reassurance. It is not wasted.',
      '専用回線には初日だけで数百件の電話が入りました。その多くは接触者ではなく、ただ不安な人たちです。マスクはどう着けるのか、子どもを学校へやってよいのか。誰かと話したいだけの人もいます。\n\n疫学調査の人手の半分が、安心のために使われていると気づきます。それは無駄ではありません。'),
    go('n.aftermath', T('把這件事也寫進紀錄', 'Put that in the record too', 'このことも記録に残す')), { mood: 'calm' }),
    'n.aftermath': scene(T(
      '7 月，世界衛生組織把台灣自「近期有本土傳播」的地區名單中除名，是最後一個。經實驗室複核後，這一年全台確認 SARS 病例 346 例、73 人死亡（其中 37 人直接死於 SARS），其中醫療人員占相當比例。\n\n檢討會要討論的不是「誰下的命令」，而是：下一次，我們要用什麼取代那把鎖？',
      'In July WHO takes Taiwan off its list of areas with recent local transmission, the last place to come off it. After laboratory review the year stands at 346 SARS cases and 73 deaths, 37 of them directly due to SARS; a considerable share of the sick are health workers.\n\nThe review is not really about who gave the order. It is about what will replace that lock next time.',
      '七月、WHOは「最近の地域内伝播がある地域」の一覧から台湾を外します。最後の一か所でした。検査による再検討の後、この年の患者は346例、死亡73人（うち37人がSARSによる直接の死亡）と確定しました。患者のかなりの割合を医療従事者が占めました。\n\n検証会で論じるべきは「誰が命じたか」ではありません。次はあの錠前の代わりに何を置くのか、ということです。'),
    [
      pick('a', 'e.build', T('提出建議', 'Put forward your recommendations', '提言を示す'), { requires: [gte('ipc', 3), gte('trust', 2)] }),
      pick('b', 'e.rebuild', T('提出建議', 'Put forward your recommendations', '提言を示す'), { requires: [gte('ipc', 3), lt('trust', 2)] }),
      pick('b2', 'e.rebuild', T('提出建議', 'Put forward your recommendations', '提言を示す'), { requires: [lt('ipc', 3), gte('trust', 2)] }),
      pick('c', 'e.scar', T('提出建議', 'Put forward your recommendations', '提言を示す'), { requires: [lt('ipc', 3), lt('trust', 2)] }),
    ], { mood: 'elegy', show: ['x.after'] }),
    'e.build': ending('e.build', 'bittersweet', T('留下來的東西', 'What Was Left Behind', '残されたもの'), T(
      '你的建議多數被採納：負壓隔離病房、感染管制專責人力、醫院分艙分流與動線設計、通報定義與資訊系統、醫護的隔離補償與有薪病假、以及一條最重要的原則——隔離必須把人分開，而不是把人關在一起。\n\n十七年後的冬天，當另一種冠狀病毒出現時，台灣的反應之所以快，一部分來自這座醫院的那幾個星期。沒有人會說這是值得的。但他們沒有白白待在裡面。',
      'Most of your recommendations are adopted: negative-pressure rooms, dedicated infection control staff, hospital zoning and patient flow, notification definitions and an information system, compensation and paid sick leave for health workers, and above all the principle that isolation must separate people rather than shut them in together.\n\nSeventeen winters later, when another coronavirus appears, part of the speed of the response comes from those weeks in this hospital. Nobody will say it was worth it. But the people inside were not inside for nothing.',
      '提言の多くが採り入れられました。陰圧隔離病室、感染管理の専従要員、院内のゾーニングと動線設計、届出定義と情報システム、医療者への補償と有給の病気休暇。そして何より、隔離とは人を分けることであって、まとめて閉じ込めることではないという原則です。\n\n十七年後の冬、別のコロナウイルスが現れたとき、対応の速さの一部は、この病院のあの数週間から来ていました。報われたと言う人はいないでしょう。けれど、中にいた人たちは無駄に中にいたのではありません。'), [fx('nosocomialControl', 6), fx('trust', 3)]),
    'e.rebuild': ending('e.rebuild', 'pyrrhic', T('硬體到了，信任還沒', 'The Hardware Arrives First', '設備は届いたが'), T(
      '負壓病房一間間蓋起來，演習一年一度。但院內的人記得的是當時沒有人回答他們的問題。幾位當事人多年後仍在陳情，有人離開了這一行。\n\n下一次演習時，有護理師低聲問：這次我們可以先知道計畫嗎？',
      'Negative-pressure rooms are built and drills are held every year. What the staff remember is that nobody answered their questions. Years later some of them are still petitioning; some have left the profession.\n\nAt the next exercise a nurse asks quietly whether, this time, they might be told the plan first.',
      '陰圧病室が次々に整備され、訓練も毎年行われます。しかし職員が覚えているのは、誰も自分たちの問いに答えてくれなかったことです。何年たっても陳情を続ける人がおり、この仕事を離れた人もいます。\n\n次の訓練のとき、ある看護師が小さな声で尋ねます。今度は先に計画を教えてもらえますか、と。'), [fx('nosocomialControl', 3), fx('trust', -3)]),
    'e.scar': ending('e.scar', 'grim', T('鎖', 'The Lock', '錠前'), T(
      '檢討報告寫得很厚，結論停在責任歸屬。醫院重新開張，換了名字的病房，走廊還是原來的走廊。\n\n許多年後，當人們提起這座醫院，想到的仍是那扇門，而不是門後的人做了什麼。那才是真正沒有被修好的東西。',
      'The review is thick and ends on the question of blame. The hospital reopens, a ward is renamed, and the corridor is the same corridor.\n\nYears later, when people mention this hospital, they still think of the gate rather than of what the people behind it did. That is the thing that was never repaired.',
      '検証報告は分厚く、結論は責任の所在で止まりました。病院は再開し、病棟の名前は変わり、廊下は以前のままです。\n\n何年もたって、この病院の名が出るとき、人が思い浮かべるのはいまだにあの門であり、門の内側にいた人々が何をしたかではありません。本当に直されなかったのは、そこでした。'), [fx('trust', -6), fx('hcwRetention', -4)]),
  },
  exhibits: {
    'x.notify': doc(T('通報與實況的落差（調查筆記）', 'The gap between notifications and the wards (field notes)', '届出と現場の差（調査メモ）'), T(
      '通報系統：符合當時通報定義（發燒＋呼吸道症狀＋旅遊或接觸史）者才會被登錄。\n現場：多數早期病人沒有旅遊史，接觸史就是「在這棟樓工作或住院」。\n\n結論：病例定義若以境外移入為前提，就看不見本土院內感染的第一週。',
      'Notification system: only those meeting the definition of the time (fever plus respiratory symptoms plus travel or contact history) were entered.\nThe wards: most early patients had no travel history. Their contact history was simply working or lying in this building.\n\nConclusion: a case definition built around importation cannot see the first week of a hospital outbreak.',
      '届出システム：当時の定義（発熱＋呼吸器症状＋渡航歴または接触歴）に合致した人のみが登録される。\n現場：初期患者の多くに渡航歴はない。接触歴は「この建物で働いている、または入院している」ことだけ。\n\n結論：輸入例を前提とした症例定義では、院内感染の最初の一週間は見えない。')),
    'x.floors': table(T('發燒者分布（示意重建）', 'Distribution of febrile people (illustrative reconstruction)', '発熱者の分布（模式的再構成）'),
      [T('區域', 'Area', '区域'), T('發燒人數', 'Febrile', '発熱者'), T('已通報', 'Notified', '届出済み')], [
        [T('洗衣房與後勤', 'Laundry and support services', '洗濯・後方部門'), 4, 1], [T('內科病房', 'Medical ward', '内科病棟'), 9, 1],
        [T('急診', 'Emergency department', '救急'), 3, 0], [T('陪病家屬', 'Family carers', '付き添い家族'), 5, 0], [T('行政與其他', 'Administration and others', '事務・その他'), 2, 0]]),
    'x.options': table(T('三個選項的代價', 'What each option costs', '三つの選択肢の代償'),
      [T('選項', 'Option', '選択肢'), T('對外風險', 'Risk outwards', '外部へのリスク'), T('對內風險', 'Risk inwards', '内部へのリスク'), T('前提條件', 'What it requires', '前提条件')], [
        [T('全院就地管制', 'Confine everyone in place', '全員その場で管理'), T('短期降低', 'Reduced in the short term', '短期的に低下'), T('大幅升高', 'Greatly increased', '大幅に上昇'), T('幾乎無', 'Almost nothing', 'ほぼ不要')],
        [T('分區與分流解除', 'Zoning and phased release', '区域分けと段階的解除'), T('中等', 'Moderate', '中程度'), T('降低', 'Reduced', '低下'), T('空間、物資、人力、名冊', 'Space, supplies, staff, a register', '空間・物資・人員・名簿')],
        [T('清空轉出', 'Empty and transfer', '空にして転院'), T('較高', 'Higher', 'やや高い'), T('最低', 'Lowest', '最も低い'), T('其他醫院的量能與配合', 'Capacity and cooperation elsewhere', '他院の受け入れ能力と協力')]]),
    'x.curve': epi(T('全台每週通報可能病例（示意）', 'Weekly probable cases nationwide (illustrative)', '全国の週別報告（模式）'), 'week', '2003-03-16', [
      2, 3, 5, 6, 10, 28, 62, 86, 71, 40, 20, 9, 3, 1], [[5, T('醫院群聚被察覺', 'Hospital cluster recognised', '院内クラスターの発覚')], [6, T('封院', 'Hospital sealed', '病院閉鎖')], [8, T('全國分艙分流與篩檢站', 'National hospital zoning and screening stations', '全国で院内ゾーニングとスクリーニング')]]),
    'x.after': timeline(T('之後', 'Afterwards', 'その後'), [
      [T('2003 年 7 月', 'July 2003', '2003年7月'), T('台灣自旅遊警示名單移除', 'Taiwan removed from the travel advisory list', '渡航勧告の対象から除外')],
      [T('2003–2004 年', '2003–2004', '2003〜2004年'), T('負壓隔離病房與感染管制人力擴充', 'Negative-pressure rooms and infection control staff expanded', '陰圧隔離病室と感染管理要員を拡充')],
      [T('之後數年', 'Following years', 'その後数年'), T('傳染病防治法修正、指揮中心機制與通報系統強化', 'Communicable disease law amended; command centre mechanism and notification systems strengthened', '感染症法の改正、指揮センターの仕組みと届出システムの強化')],
      [T('2020 年', '2020', '2020年'), T('新型冠狀病毒疫情中，上述制度成為初期應變的基礎', 'In the COVID-19 pandemic these arrangements underpinned the early response', 'COVID-19では、これらの制度が初動対応の基盤となった')]]),
  },
  debrief: {
    history: T(
      '2003 年 4 月下旬，台北市立和平醫院發生 SARS 院內感染，4 月 24 日實施全院人員就地管制（通稱封院），院內員工、病患與家屬逾千人受到影響。依媒體與回顧整理，該院員工約 57 人感染、7 人死亡，院內民眾約 97 人感染、24 人死亡；學術回顧另有「137 例可能病例、26 死」的統計口徑。各口徑的收案範圍與時點不同，不可相加。疫情並不止於一家醫院：4 月 29 日台北市仁濟醫院亦封院 14 天；高雄長庚醫院在 4 月底至 5 月下旬間發生院內群聚，一項研究辨識出 44 名具流行病學關聯的病患。2003 年全台病例經 PCR 或血清學複核後確認 346 例、死亡 73 例，其中 37 例直接死於 SARS。此事件促成負壓隔離病房擴建、感染管制制度化、醫院分艙分流、通報系統與指揮中心機制的改革；國家人權機關後來也受理當事人對封院的陳情。',
      'In late April 2003 a SARS outbreak took hold in Taipei Municipal Hoping Hospital. On 24 April everybody inside was confined on the spot, affecting more than a thousand staff, patients and family carers. Media and retrospective accounts record about 57 infections and 7 deaths among staff and about 97 infections and 24 deaths among patients and others inside; an academic review counts 137 probable cases and 26 deaths for the same outbreak on a different basis. These counts differ in whom and when they include, and cannot be added. It did not stop at one hospital. On 29 April Jen Chi Hospital in Taipei was also closed, for 14 days, and between late April and late May a cluster took hold in Kaohsiung Chang Gung Memorial Hospital, where one study identified 44 epidemiologically linked patients. After review by PCR and serology Taiwan counted 346 cases and 73 deaths in 2003, 37 of them directly due to SARS. The episode drove the building of negative-pressure isolation rooms, formal infection control, hospital zoning, and reform of notification and command arrangements; the national human rights body later received petitions from people confined there.',
      '2003年4月下旬、台北市立和平病院でSARSの院内感染が発生し、4月24日に院内の全員をその場で管理する措置（いわゆる封院）がとられました。対象は職員、患者、付き添い家族など千人を超えます。報道や回顧記事によれば、職員は約57人が感染し7人が死亡、院内の患者らは約97人が感染し24人が死亡しました。学術的な総説では同じ流行を「可能性例137例、死亡26例」と集計しています。各集計は対象と時点が異なり、足し合わせることはできません。流行は一つの病院にとどまりませんでした。4月29日には台北市の仁済医院も14日間封鎖され、高雄長庚医院では4月末から5月下旬にかけて院内集団感染が起こり、ある研究は疫学的関連のある患者44人を特定しています。2003年の台湾全体では、PCRと血清検査による再検討を経て346例、死亡73例（うちSARSによる直接の死亡37例）と確定しました。この出来事は陰圧隔離病室の整備、感染管理の制度化、院内のゾーニング、届出制度と指揮体制の改革を促しました。のちに国家人権機関が、閉鎖の対象となった人々からの申立てを受理しています。'),
    lessons: [
      T('隔離是把人分開，不是把人關在一起；若無法分開，就必須把人移出去。', 'Isolation separates people; it does not shut them in together. Where separation is impossible, people must be moved out.', '隔離とは人を分けることであり、まとめて閉じ込めることではありません。分けられないなら、外へ移す必要があります。'),
      T('病例定義若綁住旅遊史，就看不見本土院內感染的起點。', 'A case definition tied to travel history is blind to the start of a hospital outbreak.', '渡航歴に縛られた症例定義では、院内感染の起点は見えません。'),
      T('讓醫療人員能夠生病，是感染管制的一部分：有薪病假、替代人力與補償都是防疫設備。', 'Letting health workers be ill is part of infection control. Paid sick leave, relief staff and compensation are outbreak equipment.', '医療者が病気になれることも感染管理の一部です。有給の病気休暇、代替要員、補償は防疫の設備にほかなりません。'),
      T('被隔離者需要資訊與參與。沒有解釋的強制，代價會在下一次疫情中償還。', 'People under restriction need information and a voice. Coercion without explanation is repaid in the next outbreak.', '制限を受ける人には情報と関与が必要です。説明のない強制は、次の流行で代償を払うことになります。'),
    ],
    sources: ['CDC (US). Severe acute respiratory syndrome — Taiwan, 2003. MMWR, 2003', 'Twu SJ et al. Control measures for severe acute respiratory syndrome in Taiwan. Emerg Infect Dis, 2003', 'WHO. Summary of probable SARS cases, 2003', '衛生福利部疾病管制署：SARS 大事記與防疫檢討資料', '《報導者》SARS 和平醫院封院專題報導'],
    dramatized: T(
      '玩家角色為綜合人物；對話、院內分區的執行細節與三選項的呈現方式為創作。發燒者分布表與全國曲線為示意重建，非官方統計。歷史上並未提供「分區管制」作為正式選項；各項數字在不同資料來源之間有出入，遊戲中以保守敘述處理。',
      'The player is a composite; dialogue, the details of zoning inside and the presentation of three options are invented. The table of febrile staff and the national curve are illustrative, not official statistics. No formal "zoning" option was in fact tabled, and the figures differ between sources, so the text is deliberately conservative.',
      'プレイヤーは合成人物で、会話、院内の区分けの詳細、三つの選択肢の提示の仕方は創作です。発熱者の表と全国の曲線は模式的で、公式統計ではありません。史実では「区域分け」が正式な選択肢として示されたわけではなく、数字も資料によって異なるため、本文では控えめな記述にしています。'),
  },
};
