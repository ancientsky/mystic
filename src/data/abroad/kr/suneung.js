// Korea 2 — D-30 / Thirty Days to the Exam.
// A fictional respiratory enterovirus with a rare paralytic complication moves through cram-school streets a month
// before the national university entrance examination. Fictional: Hangang enterovirus (HGEV), the Daechon academy
// district, the group "LUMEN" and its tour. No real academy, agency, artist or company is named.
import { author, C, L, scenario, caseFile, xTable } from '../shared-a.js';

const { E, END, MOD, events, id } = author('kr', 'suneung');

// ---- Act 1: 학원가 / The academy street ------------------------------------------------------------------------------
E('e01', 1, 'hosp', { tags: 'signal clinical', major: 1 },
  ['拿不住筆的手', 'A hand that cannot hold a pen', 'ペンを持てない手'],
  ['十月中，首爾一家兒童醫院的神經科在兩週內收了四位高三學生：感冒一週後，一隻手臂突然無力。四個人互不相識，但都在同一條補習街上課。主治醫師打電話給保健所。',
    'Mid-October. In two weeks the neurology unit of a Seoul children\'s hospital admits four final-year pupils: a week after a cold, sudden weakness in one arm. They do not know one another. All four attend academies in the same street. The consultant telephones the health centre.',
    '十月半ば、ソウルの小児病院の神経科に、二週間で高校三年生が四人入院しました。かぜの一週間後、片腕に急に力が入らなくなったのです。四人は互いに面識がありません。ただ、同じ予備校街に通っていました。主治医が保健所に電話をかけます。'],
  [C('report', ['立刻通報疾病管理廳並送驗呼吸道與糞便檢體', 'Report to the KDCA at once and send respiratory and stool specimens', '直ちに疾病管理庁に報告し、呼吸器と便の検体を送る'], ['麻痺出現時，鼻咽裡的病毒常常已經不見了', 'By the time paralysis appears the virus has often gone from the throat', 'まひが出るころには、のどのウイルスは消えていることが多い'], 'sim.ascertain+.06 ho.delay+2 ho.intel+1 cred+.02 f.early_report', { cost: [1, 0] }),
    C('wait', ['等第五例再說', 'Wait for a fifth case', '五例目を待つ'], ['四例，也許是巧合', 'Four may be a coincidence', '四例なら偶然かもしれない'], 'seed+25 ho.delay-1'),
    C('neuro', ['當作神經科的個案處理', 'Treat them as individual neurology cases', '神経科の個別の症例として扱う'], ['每一位都被照顧得很好', 'Each is looked after very well', '一人ひとりは、手厚く診てもらっている'], 'seed+40 ho.seed+1 cred-.02')]);

E('e02', 1, 'kdca', { tags: 'surveillance definition' },
  ['一千個感冒，一個麻痺', 'A thousand colds and one paralysis', 'かぜ千人、まひ一人'],
  ['病原是一種新的腸病毒，多數人只是感冒，約千分之一出現急性無力肢體麻痺。問題是要監測什麼：麻痺病例很明確但太晚，感冒病例很早但到處都是。',
    'The agent is a new enterovirus. Most people have a cold, and about one in a thousand develops acute flaccid paralysis. The question is what to watch: paralysis is unmistakable and late, colds are early and everywhere.',
    '病原体は新しいエンテロウイルスです。ほとんどの人はかぜで済み、千人に一人ほどが急性弛緩性まひを起こします。何を監視するかが問題です。まひははっきりしていますが遅く、かぜは早いけれどどこにでもあります。'],
  [C('both', ['麻痺全數通報，加上補習街周邊診所的定點採檢', 'Notify every paralysis case and add sentinel sampling at clinics around the academy street', 'まひは全数届出とし、予備校街周辺の診療所で定点採取を加える'], ['定點診所每週送二十支檢體，醫師要自己貼標籤', 'Each sentinel clinic sends twenty specimens a week, and the doctor sticks on the labels', '定点の診療所は週に二十検体。ラベルは医師が自分で貼る'], 'surv.sentinel+1 sim.ascertain+.08 ho.intel+1 m.front+3', { cost: [3, 0] }),
    C('afp', ['只監測麻痺', 'Watch paralysis only', 'まひだけを監視する'], ['你看到的永遠是三週前的事', 'What you see is always three weeks old', '見えるのは、いつも三週間前の出来事だ'], 'sim.ascertain+.02 seed+15'),
    C('all', ['所有感冒都驗', 'Test every cold', 'かぜをすべて検査する'], ['檢驗室在第四天被淹沒', 'The laboratories are swamped on day four', '検査室は四日目にあふれた'], 'm.front+12 sim.ascertain+.05', { cost: [8, 0] })]);

E('e03', 1, 'eis', { tags: 'source hagwon', major: 1 },
  ['晚上十點的補習街', 'The academy street at ten at night', '午後十時の予備校街'],
  ['大川洞補習街有四百家補習班，晚上十點下課時，人行道上站滿等孩子的家長與接送車。調查官發現病例集中在三棟大樓。大樓裡的教室沒有窗戶，一班六十人，冷氣是循環式的。',
    'The Daechon academy street has four hundred cram schools. At ten at night, when classes end, the pavements are full of waiting parents and shuttle vans. The investigation officer finds the cases concentrated in three buildings. The classrooms there have no windows, sixty to a class, and the air conditioning recirculates.',
    '大川洞の予備校街には、四百の予備校があります。午後十時に授業が終わると、歩道は迎えの保護者と送迎車でいっぱいになります。調査官は、患者が三つのビルに集中していることを突き止めました。教室に窓はなく、一クラス六十人、空調は循環式です。'],
  [C('pact', ['與補習班聯合會協議：減半上課、開新風、有症狀者線上上課不扣學費', 'Agree with the academies association: half-size classes, fresh air, and online lessons with no fee penalty for anyone with symptoms', '学習塾の連合会と取り決める。クラスは半分、外気を入れ、症状のある生徒は授業料を引かれずにオンラインで受ける'], ['聯合會長說：考前一個月，你知道你在要求什麼嗎', 'The association chairman says: a month before the exam, do you know what you are asking', '連合会長は言う。試験の一か月前に、何を求めているか分かっていますか'], 'sim.source+2 m.coord+4 trust+.02 econ-.004 ho.seed-1 f.hagwon_pact', { cost: [4, 2] }),
    C('close', ['命令三棟大樓的補習班停課兩週', 'Order the academies in the three buildings closed for two weeks', '三つのビルの予備校に二週間の休講を命じる'], ['學生隔天出現在隔壁大樓的自習咖啡廳', 'Next day the pupils turn up in the study café next door', '翌日、生徒たちは隣のビルのスタディカフェにいた'], 'sim.source+1 trust-.02 seed+15 f.hagwon_closed'),
    C('advise', ['發防疫指引', 'Send out guidance', '感染対策の指針を配る'], ['指引貼在電梯裡，電梯裡擠了十四個人', 'The guidance is posted in the lift. Fourteen people are in the lift', '指針はエレベーターに貼られた。エレベーターには十四人乗っている'], 'seed+30 ho.seed+1')]);

E('e04', 1, 'phc', { tags: 'students testing behaviour' },
  ['不能感冒的一個月', 'The month in which nobody may have a cold', 'かぜをひけない一か月'],
  ['保健所的免費篩檢沒有學生來。一位高三生說得很直接：「確診要隔離七天，我這個月一天都不能少。我會吃退燒藥去上課。」家長群組裡流傳的建議是：不要驗。',
    'No pupils come to the health centre\'s free testing. One final-year student puts it plainly: "A positive means seven days at home. I cannot lose a single day this month. I shall take something for the fever and go to class." The advice in the parents\' group chats is: do not get tested.',
    '保健所の無料検査に、生徒は来ません。ある高校三年生ははっきり言います。「陽性なら七日間の隔離です。今月は一日も落とせない。解熱剤を飲んで授業に出ます」。保護者のグループチャットで回っている助言は、検査を受けるな、です。'],
  [C('guarantee', ['與教育部共同保證：確診或隔離的考生一定能應考，並提供線上課程與模擬考補考', 'Guarantee with the education ministry that confirmed and quarantined candidates will sit the exam, with online lessons and make-up mock tests', '教育部と共同で保証する。陽性や隔離中の受験生も必ず受験でき、オンライン授業と模試の追試を用意する'], ['這個保證，考試當天要有人兌現', 'On the day somebody has to honour that guarantee', 'この保証は、試験当日に誰かが果たさなければならない'], 'sim.ascertain+.1 trust+.04 ho.seed-1 f.exam_guarantee', { cost: [3, 2] }),
    C('home', ['提供自行採檢組，結果不通報學校', 'Offer self-sampling kits with results kept from the school', '自己採取キットを配り、結果は学校に知らせない'], ['有人驗了；陽性的人照樣去上課', 'Some test. Those who are positive go to class all the same', '検査する人はいる。陽性でも授業には出る'], 'sim.ascertain+.04', { cost: [2, 0] }),
    C('mandate', ['規定有症狀者不得進入補習班', 'Bar anyone with symptoms from the academies', '症状のある人の予備校への立ち入りを禁じる'], ['退燒藥在藥局缺貨', 'Pharmacies sell out of fever medicine', '薬局で解熱剤が品切れになる'], 'sim.ascertain-.06 trust-.03 info+.02')]);

E('e05', 1, 'moe', { tags: 'governance schools' },
  ['教育部與教育廳', 'The ministry and the education offices', '教育部と教育庁'],
  ['學校歸十七個市道教育廳管，補習班歸教育支援廳登記，考試歸教育部與課程評價院，防疫歸疾病管理廳。首爾教育監想讓高三全面改線上；京畿教育監說，鄉下的學生家裡沒有安靜的房間。',
    'Schools answer to the seventeen provincial education offices, academies register with district education support offices, the examination belongs to the ministry and the curriculum institute, and disease control to the KDCA. The Seoul superintendent wants every final-year class online. The Gyeonggi superintendent says pupils in the countryside have no quiet room at home.',
    '学校は十七の市道教育庁、予備校の登録は教育支援庁、試験は教育部と教育課程評価院、防疫は疾病管理庁の所管です。ソウルの教育監は高校三年生を全面オンラインにしたい考えです。京畿の教育監は、地方の生徒の家には静かな部屋がないと言います。'],
  [C('frame', ['訂共同基準，讓各教育廳依發生率選擇，並開放學校自習室', 'Set a common framework, let each office choose by incidence, and keep school study rooms open', '共通の基準を定め、各教育庁が発生率に応じて選べるようにし、学校の自習室は開けておく'], ['自習室一人一桌、每桌間隔一點五公尺，數學老師量的', 'One desk each, a metre and a half apart, measured by the mathematics teacher', '自習室は一人一卓、間隔は一・五メートル。測ったのは数学の先生だ'], 'm.coord+8 trust+.02 sim.source+1', { cost: [2, 2] }),
    C('online', ['全國高三一律線上', 'All final-year classes online, nationwide', '全国の高校三年生を一律オンラインにする'], ['學校空了；補習班與自習咖啡廳滿了', 'The schools empty. The academies and study cafés fill', '学校は空になり、予備校とスタディカフェが満員になる'], 'npi:schools:2:21 seed+20 trust-.02 fat+.03'),
    C('each', ['各教育廳自行決定', 'Each office decides for itself', '各教育庁の判断に任せる'], ['十七種做法，家長比較了一整晚', 'Seventeen approaches, and parents compare them all night', '十七通りのやり方を、保護者が一晩じゅう見比べる'], 'm.coord-6 info+.03')]);

E('e06', 1, 'phc', { tags: 'businesses study-cafe' },
  ['二十四小時自習咖啡廳', 'The twenty-four-hour study café', '二十四時間のスタディカフェ'],
  ['自習咖啡廳登記的是「空間租賃業」，不是補習班，也不是餐飲店。無人管理、刷卡進門、座位有隔板。保健所的衛生稽查表上找不到它該屬於哪一類。',
    'A study café is registered as "space rental": not an academy, not a place that serves food. Unstaffed, entry by card, desks with partitions. The health centre\'s inspection forms have no category for it.',
    'スタディカフェの業種は「スペースレンタル」で、予備校でも飲食店でもありません。無人運営、カードで入室、席には仕切りがあります。保健所の衛生点検票には、当てはまる区分がありません。'],
  [C('entry', ['請業者提供進出紀錄用於接觸者通知，並加裝二氧化碳顯示器', 'Ask operators for entry logs to notify contacts, and to fit carbon dioxide displays', '事業者に入退室記録を接触者への連絡用に提供してもらい、二酸化炭素の表示器を付けてもらう'], ['顯示器變紅時，學生會自己去開窗', 'When the display turns red the pupils open the window themselves', '表示が赤くなると、生徒が自分で窓を開けに行く'], 'sim.trace+1 sim.source+1 m.priv+3', { cost: [2, 0] }),
    C('class', ['比照補習班管理', 'Regulate them as academies', '予備校に準じて規制する'], ['法律依據要三個月', 'The legal basis takes three months', '法的根拠の整備に三か月かかる'], 'm.front+4 sim.source+0.5'),
    C('skip', ['不在本次範圍', 'Outside the present scope', '今回の対象外とする'], ['凌晨兩點，座位全滿', 'At two in the morning every desk is taken', '午前二時、席はすべて埋まっている'], 'seed+20')]);

// ---- Act 2: D-30 ---------------------------------------------------------------------------------------------------
E('e07', 2, 'moe', { tags: 'exam governance', urgent: 1, major: 1 },
  ['考試延不延', 'Whether to postpone the exam', '試験を延期するか'],
  ['大學修學能力試驗在十一月第三個星期四，五十萬人同一天應考。延期一個月，大學的招生時程、軍隊入伍、家教合約全部往後推。不延期，就要在一個月內準備出能讓確診者應考的考場。',
    'The College Scholastic Ability Test falls on the third Thursday of November: half a million candidates on one day. Postpone it a month and university admissions, military enlistment and tutoring contracts all slip with it. Hold the date and within a month there must be exam halls in which confirmed cases can sit.',
    '大学修学能力試験は十一月の第三木曜、五十万人が同じ日に受けます。一か月延ばせば、大学の選考日程も、兵役の入隊も、家庭教師の契約も、すべて後ろにずれます。延ばさないなら、一か月のうちに、陽性の受験生が受けられる試験場を用意しなければなりません。'],
  [C('hold', ['不延期，設置分流考場：一般、有症狀、隔離者、住院者', 'Hold the date with separate halls: general, symptomatic, quarantined and hospitalised', '延期しない。試験場を分ける。一般、有症状、隔離者、入院者'], ['需要多三千間教室與一萬兩千名監考人員', 'Three thousand more rooms and twelve thousand more invigilators', '教室が三千、監督者が一万二千人、余分に要る'], 'm.coord+6 trust+.03 m.front+6 ho.seed-1 f.exam_rooms', { cost: [25, 3] }),
    C('delay', ['延期兩週', 'Postpone by two weeks', '二週間延期する'], ['補習班宣布加開「延期特訓班」', 'The academies announce special "postponement" courses', '予備校が「延期特訓クラス」の開講を発表する'], 'trust-.02 econ-.006 seed+25 fat+.04 f.exam_delayed'),
    C('asis', ['照常舉行，確診者明年再考', 'Hold it as normal: confirmed cases may sit next year', '通常どおり行い、陽性者は来年受験とする'], ['沒有人會去驗', 'Nobody will get tested', '誰も検査を受けなくなる'], 'sim.ascertain-.12 trust-.06 seed+50 ho.seed+2 f.exam_exclude')]);

E('e08', 2, 'kdca', { tags: 'comms risk parents' },
  ['千分之一', 'One in a thousand', '千分の一'],
  ['家長問：我的孩子會不會麻痺？誠實的答案是：千分之一，而且目前無法預測是誰。有人建議不要強調這個數字，以免引發恐慌；小兒神經科學會則擔心，家長把手臂無力當成讀書太累。',
    'Parents ask: will my child be paralysed? The honest answer is one in a thousand, and nobody can yet say which one. Some advise against dwelling on the figure for fear of panic. The paediatric neurologists worry instead that parents will put a weak arm down to too much studying.',
    '保護者は尋ねます。うちの子はまひになりますか。正直な答えは、千人に一人、そして誰がなるかは今のところ予測できない、です。不安をあおらないよう数字を強調すべきでないという意見があります。小児神経の学会は逆に、腕の脱力が勉強疲れと受け取られることを心配しています。'],
  [C('signs', ['說出數字，並教家長三個警訊：手抬不起來、脖子撐不住、吞嚥變慢', 'Give the figure and teach three warning signs: an arm that will not lift, a neck that will not hold, slower swallowing', '数字を伝え、三つの兆候を教える。腕が上がらない、首が支えられない、飲み込みが遅い'], ['急診的非必要就診增加了兩成；麻痺病例的就醫提早了兩天', 'Needless emergency visits rise by a fifth. Paralysis cases arrive two days earlier', '不要不急の救急受診は二割増え、まひの患者の受診は二日早まった'], 'trust+.04 cred+.03 sim.care+1 m.front+3 info-.03 f.signs_taught'),
    C('soft', ['只說「絕大多數是輕症」', 'Say only that "the great majority are mild"', '「大多数は軽症」とだけ伝える'], ['這句話是對的。對那一位來說不是', 'The sentence is true. Not for the one', 'この言葉は正しい。その一人にとっては違う'], 'trust-.02 cred-.02 info+.02'),
    C('fear', ['強調嚴重性以促使配合', 'Stress the severity to win compliance', '重大さを強調して協力を促す'], ['兒童復健科的掛號排到三個月後', 'Children\'s rehabilitation clinics are booked three months ahead', '小児リハビリ科の予約は三か月先まで埋まった'], 'trust-.03 info+.05 fat+.03')]);

E('e09', 2, 'eis', { tags: 'privacy tracing students' },
  ['考生的動線', 'A candidate\'s movements', '受験生の動線'],
  ['一位確診的高三生去過兩家補習班、一家自習咖啡廳和一家網咖。依規定要公開場所。他的班導師打電話來：「同學已經猜到是誰了。距離考試還有二十三天，請不要讓他最後記得的是這件事。」',
    'A confirmed final-year pupil has been to two academies, a study café and an internet café. The rules say the places are to be published. His form teacher telephones: "His classmates have already guessed who it is. The exam is twenty-three days away. Please do not let this be what he remembers of it."',
    '陽性になった高校三年生は、予備校二か所、スタディカフェ一か所、ネットカフェ一か所に行っていました。規定では場所を公開します。担任の教師から電話が来ました。「同級生はもう誰だか見当をつけています。試験まであと二十三日。あの子が最後に覚えているのが、このことになりませんように」。'],
  [C('direct', ['未成年者不公開場所，改由業者的進出紀錄直接通知接觸者', 'Do not publish places for minors: notify contacts directly from the operators\' entry logs', '未成年者については場所を公開せず、事業者の入退室記録から接触者に直接知らせる'], ['通知簡訊裡不寫日期以外的任何線索', 'The text message gives no clue beyond a date', '通知のメッセージには、日付以外の手がかりを書かない'], 'm.priv-10 trust+.03 sim.ascertain+.05 sim.trace+1 f.minors_shielded', { cost: [1, 1] }),
    C('publish', ['照規定公開', 'Publish as the rules say', '規定どおり公開する'], ['網咖那一項，在班級群組裡被討論了三天', 'The internet café entry is discussed in the class chat for three days', 'ネットカフェの件は、クラスのチャットで三日間話題になった'], 'm.priv+12 sim.ascertain-.06 trust-.03'),
    C('school', ['交給學校通知', 'Leave notification to the school', '連絡は学校に任せる'], ['學校發了全校簡訊', 'The school texts everybody', '学校は全校にメッセージを送った'], 'm.priv+5 info+.02')]);

E('e10', 2, 'hosp', { tags: 'hospital capacity rehab' },
  ['兒童加護病床', 'Children\'s intensive care beds', '小児の集中治療病床'],
  ['麻痺累及呼吸肌的孩子需要呼吸器。全國的兒童加護病床集中在首都圈的幾家醫院，兒科住院醫師的招收率連年不足。一位濟州的病人需要轉院，海上起霧，直升機無法起飛。',
    'Children whose paralysis reaches the breathing muscles need ventilators. The country\'s paediatric intensive care beds are concentrated in a few hospitals in the capital area, and paediatric residencies have gone unfilled for years. A patient in Jeju needs transfer. There is fog over the strait and the helicopter cannot fly.',
    'まひが呼吸筋に及んだ子どもには人工呼吸器が要ります。全国の小児集中治療の病床は首都圏のいくつかの病院に集中しており、小児科の専攻医は何年も定員割れが続いています。済州の患者に転院が必要になりました。海には霧が出て、ヘリコプターは飛べません。'],
  [C('network', ['建立全國兒童重症轉送網，各區域指定一家，並派遣首都圈團隊支援', 'Set up a national paediatric critical-care transfer network with one hospital per region and teams sent out from the capital', '全国の小児重症搬送ネットワークを作り、地域ごとに一病院を指定して、首都圏からチームを派遣する'], ['派出去的醫師，原醫院要有人補', 'Somebody has to cover for the doctors who are sent', '派遣した医師の穴は、元の病院で誰かが埋める'], 'sim.care+2 m.front+5 trust+.02', { cost: [12, 1] }),
    C('capital', ['全部送首都圈', 'Send everyone to the capital', 'すべて首都圏に搬送する'], ['床位在第十天滿了', 'The beds are full by day ten', '十日目に病床が埋まった'], 'sim.care+1 m.front+8'),
    C('adult', ['由成人加護病房收治', 'Admit them to adult intensive care', '成人の集中治療室で受け入れる'], ['成人科醫師翻出了學生時代的兒科課本', 'The adult physicians dig out their student paediatric textbooks', '成人科の医師が、学生時代の小児科の教科書を引っぱり出した'], 'sim.care+0.5 m.front+4')]);

E('e11', 2, 'kdca', { tags: 'testing speed lab' },
  ['四小時的報告', 'A report in four hours', '四時間で出る結果'],
  ['民間檢驗機構提出晚間採檢、隔天早上六點前出報告的方案，讓學生上學前就知道結果。品管部門說得保守：腸病毒的分型需要定序，快篩只能說「是腸病毒」。',
    'Commercial laboratories propose evening sampling with results before six next morning, so that pupils know before school. Quality assurance is cautious: typing an enterovirus needs sequencing, and the rapid assay can say only that it is an enterovirus.',
    '民間の検査機関が、夜に採取して翌朝六時までに結果を返す方式を提案しました。登校前に結果が分かります。精度管理部門は慎重です。エンテロウイルスの型別には配列解析が必要で、迅速検査で言えるのは「エンテロウイルスである」ことだけです。'],
  [C('two', ['兩段式：快篩先分流，陽性檢體抽樣定序', 'Two stages: the rapid assay to sort people, and a sample of positives sequenced', '二段階にする。迅速検査で振り分け、陽性検体の一部を配列解析する'], ['隔天早上六點，簡訊和鬧鐘一起響', 'At six next morning the text arrives with the alarm clock', '翌朝六時、メッセージと目覚ましが同時に鳴る'], 'sim.ascertain+.1 surv.genomics+1 m.front-4 ho.intel+1', { cost: [7, 0] }),
    C('rapid', ['只做快篩', 'Rapid assay only', '迅速検査だけにする'], ['普通腸病毒也算陽性，隔離人數多了三倍', 'Ordinary enteroviruses count as positives, and three times as many are sent home', 'ふつうのエンテロウイルスも陽性になり、隔離者は三倍になった'], 'sim.ascertain+.06 m.front+5 trust-.02'),
    C('seq', ['全部定序', 'Sequence everything', 'すべて配列解析する'], ['報告要等五天', 'Results take five days', '結果まで五日かかる'], 'surv.genomics+1 sim.ascertain+.02 seed+10', { cost: [9, 0] })]);

E('e12', 2, 'cdsc', { tags: 'economy hagwon equity' },
  ['補習班的退費', 'Refunds from the academies', '予備校の返金'],
  ['減班之後，補習班要求損失補償。另一邊，家長團體要求退費。還有一群人沒有出聲：上不起補習班的學生，他們唯一的自習空間是學校和公共圖書館，而圖書館上週關了。',
    'With classes halved the academies want compensation. Parents\' groups want refunds. A third group says nothing: pupils who cannot afford an academy, whose only places to study are school and the public library, and the libraries closed last week.',
    'クラスを減らした予備校は、損失補償を求めています。保護者の団体は返金を求めています。声を上げていない人たちもいます。予備校に通えない生徒です。自習できる場所は学校と公共図書館だけで、図書館は先週閉まりました。'],
  [C('library', ['重開公共圖書館自習室並延長至午夜，公共電視加開考前講座', 'Reopen public library study rooms until midnight and add revision lectures on public television', '公共図書館の自習室を再開して深夜零時まで延長し、公共放送で直前講座を増やす'], ['圖書館員自願排了夜班', 'The librarians volunteer for night shifts', '図書館の職員が、自ら夜のシフトに入った'], 'trust+.04 sim.source+0.5 cred+.02', { cost: [5, 1] }),
    C('comp', ['補償配合減班的補習班', 'Compensate academies that halved classes', 'クラスを減らした予備校に補償する'], ['配合度提高；公平的問題留著', 'Compliance improves. The question of fairness remains', '協力は進む。公平の問題は残る'], 'sim.source+1 econ+.002', { cost: [14, 0] }),
    C('market', ['由業者與家長自行協調', 'Leave it to operators and parents', '事業者と保護者の話し合いに任せる'], ['消費者保護院收到四千件申訴', 'The consumer agency receives four thousand complaints', '消費者保護の機関に四千件の申し立てが届く'], 'trust-.02 info+.02')]);

E('e13', 2, 'kdca', { tags: 'misinformation' },
  ['「增強免疫力」的點滴', 'The "immunity booster" drip', '「免疫力を高める」点滴'],
  ['補習街的診所開始推銷「考生免疫點滴」，一次十五萬韓元，宣稱可以預防麻痺。沒有任何證據。兒科醫學會請求處理，同時提醒：別讓家長覺得我們只會說「不行」。',
    'Clinics along the academy street start selling a "candidate\'s immunity drip" at 150,000 won a time, said to prevent paralysis. There is no evidence whatever. The paediatric society asks for action, and adds: do not let parents feel that all we ever say is no.',
    '予備校街の診療所が「受験生の免疫点滴」を売り始めました。一回十五万ウォン、まひを予防できるとうたっています。根拠は何もありません。小児科の学会は対応を求めつつ、こう付け加えます。保護者に、私たちは「だめ」しか言わないと思わせないでください。'],
  [C('instead', ['取締不實廣告，同時發布「真正有用的三件事」：睡眠、洗手、有症狀就休息', 'Act against the false advertising, and publish "three things that do help": sleep, hand washing, rest when ill', '虚偽広告を取り締まり、同時に「本当に役立つ三つ」を伝える。睡眠、手洗い、症状があれば休む'], ['「睡眠」那一項，考生看了都笑了', 'The candidates laugh at the one about sleep', '「睡眠」の項目を見て、受験生は笑った'], 'info-.05 trust+.03 cred+.02'),
    C('ban', ['只取締', 'Enforce only', '取り締まりだけ行う'], ['點滴改名叫「營養補給」', 'The drip is renamed "nutritional support"', '点滴は「栄養補給」に名前を変えた'], 'info-.01 trust-.01'),
    C('ignore', ['不處理', 'Leave it', '対応しない'], ['一位學生因為打了點滴而安心，發燒也沒有說', 'A pupil, reassured by the drip, says nothing about a fever', '点滴で安心した生徒が、熱が出ても黙っていた'], 'info+.04 seed+10')]);

// ---- Act 3: 수능 / Exam day -----------------------------------------------------------------------------------------
E('e14', 3, 'moe', { tags: 'exam logistics', major: 1 },
  ['醫院裡的考場', 'An exam hall in a hospital', '病院の中の試験場'],
  ['有三十七位住院中的考生想要應考，其中兩位在加護病房外的過渡病房，一隻手不能動。考試要用電腦閱卷的答案卡，必須用筆塗黑。',
    'Thirty-seven candidates in hospital want to sit the exam. Two are in a step-down unit outside intensive care with one arm that will not move. The exam uses machine-read answer sheets, which have to be filled in with a pen.',
    '入院中の受験生三十七人が、受験を希望しています。うち二人は集中治療室を出たばかりの病室にいて、片腕が動きません。試験は機械で読み取る解答用紙で、ペンで塗りつぶす必要があります。'],
  [C('ward', ['在醫院設考場，派監考官著防護裝備入內，並提供代筆與延長時間', 'Set up halls in hospitals with invigilators in protective equipment, scribes and extra time', '病院に試験場を設け、防護具を着けた監督者を入れ、代筆と時間延長を認める'], ['代筆的監考官事後說，那是他監考過最安靜的一場', 'The scribe says afterwards it was the quietest exam he ever invigilated', '代筆した監督者は、あれほど静かな試験は初めてだったと振り返った'], 'trust+.06 cred+.03 m.front+4 f.ward_exam', { cost: [4, 1] }),
    C('standard', ['可在醫院應考，但依一般規則', 'They may sit in hospital, under the ordinary rules', '病院で受験できるが、通常の規則による'], ['塗卡的手在發抖', 'The hand filling in the sheet is shaking', '解答用紙を塗る手が震えている'], 'trust+.01'),
    C('next', ['建議明年再考', 'Advise them to sit next year', '来年の受験を勧める'], ['他們準備了三年', 'They have prepared for three years', '彼らは三年間、準備してきた'], 'trust-.05 cred-.03')]);

E('e15', 3, 'sido', { tags: 'exam logistics workforce' },
  ['一萬兩千位監考老師', 'Twelve thousand invigilators', '一万二千人の監督者'],
  ['分流考場需要老師監考有症狀與隔離中的考生。教師工會提出三個條件：防護裝備、考後檢驗、以及萬一感染的公傷認定。有些老師家裡有小孩或年長的父母。',
    'The separate halls need teachers to invigilate symptomatic and quarantined candidates. The teachers\' unions set three conditions: protective equipment, testing afterwards, and recognition as an occupational injury if anyone is infected. Some teachers have small children or elderly parents at home.',
    '分けた試験場では、有症状や隔離中の受験生を監督する教員が必要です。教員組合は三つの条件を出しました。防護具、試験後の検査、そして感染した場合の公務災害の認定です。家に幼い子どもや高齢の親がいる教員もいます。'],
  [C('volunteer', ['全數接受，改採自願並給予津貼', 'Accept all three, call for volunteers and pay an allowance', '三つとも受け入れ、志願制にして手当を出す'], ['報名人數是需求的一點四倍', 'Volunteers come to 1.4 times the number needed', '志願者は必要数の一・四倍だった'], 'm.front-4 trust+.03 m.coord+3', { cost: [6, 0] }),
    C('assign', ['依年資指派', 'Assign by seniority', '年次順に割り当てる'], ['最年輕的老師們去了', 'The youngest teachers go', '最も若い教員たちが行った'], 'm.front+6 trust-.02'),
    C('officials', ['改派教育廳公務員', 'Send education office staff instead', '代わりに教育庁の職員を充てる'], ['他們沒有監考過', 'They have never invigilated', '監督の経験がない'], 'm.front+3 p(.3){cred-.03}{}')]);

E('e16', 3, 'cdsc', { tags: 'exam-day quiet', festival: 0 },
  ['全國安靜的三十五分鐘', 'Thirty-five minutes of national quiet', '国じゅうが静かになる三十五分'],
  ['考試當天，上班時間延後一小時，英語聽力測驗的三十五分鐘內全國飛機禁止起降，警車待命接送快遲到的考生。今年多了一個問題：隔離中的考生要怎麼到考場？他們不能搭大眾運輸。',
    'On exam day offices open an hour late, no aircraft takes off or lands anywhere in the country during the thirty-five minutes of the English listening test, and police cars stand by for candidates running late. This year there is one more question: how do quarantined candidates reach their halls? They may not use public transport.',
    '試験当日は出勤時刻が一時間遅くなり、英語のリスニング試験の三十五分間は全国で航空機の離着陸が止まり、遅れそうな受験生のためにパトカーが待機します。今年はもう一つ問題があります。隔離中の受験生は、どうやって試験場へ行くのか。公共交通機関は使えません。'],
  [C('fleet', ['消防救護車與防疫計程車專車接送，家長自駕者提供專用動線', 'Fire service ambulances and dedicated quarantine taxis, with a separate route for parents who drive', '消防の救急車と防疫タクシーで送迎し、保護者が車で送る場合は専用の動線を設ける'], ['一位消防員說，這是他載過最緊張的乘客', 'A firefighter says he has never carried so nervous a passenger', 'ある消防隊員は、あれほど緊張した乗客を乗せたことはないと言った'], 'trust+.04 m.coord+4 sim.quarantine_fix+1 ho.seed-1', { cost: [5, 1] }),
    C('parents', ['請家長自行接送', 'Ask parents to drive them', '保護者に送迎を頼む'], ['沒有車的家庭打電話到保健所', 'Families without cars telephone the health centre', '車のない家庭が保健所に電話をかけてくる'], 'trust-.02 m.front+4 seed+8'),
    C('walk', ['請考生步行或自行設法', 'Ask candidates to walk or make their own way', '徒歩か、各自での移動を求める'], ['有人搭了地鐵', 'Somebody takes the underground', '地下鉄に乗った受験生がいた'], 'seed+25 trust-.03')]);

E('e17', 3, 'moe', { tags: 'exam fairness' },
  ['考試院的申訴', 'The appeal', '異議の申し立て'],
  ['考試結束。有症狀考場的一位考生申訴：監考官的防護衣在聽力測驗時發出摩擦聲。另一位申訴：一般考場鄰座的人一直咳嗽。律師已經在補習街發名片。',
    'The exam is over. A candidate from the symptomatic hall appeals: the invigilator\'s protective suit rustled during the listening test. Another appeals that the person at the next desk in a general hall coughed throughout. Lawyers are already handing out cards in the academy street.',
    '試験が終わりました。有症状者の試験場にいた受験生が申し立てます。リスニングの最中、監督者の防護服がこすれる音がした。別の受験生は、一般の試験場で隣の席の人がずっとせきをしていたと訴えます。予備校街では、もう弁護士が名刺を配っています。'],
  [C('review', ['設獨立審查委員會，逐件審理並公開結論', 'Set up an independent panel to hear each case and publish its conclusions', '独立した審査委員会を置き、一件ずつ審理して結論を公表する'], ['四百件申訴，成立的有七件', 'Four hundred appeals, seven upheld', '申し立て四百件のうち、認められたのは七件'], 'trust+.03 cred+.02', { cost: [2, 1] }),
    C('reject', ['一律駁回', 'Reject them all', '一律に退ける'], ['行政訴訟打了兩年', 'The administrative lawsuits run for two years', '行政訴訟は二年続いた'], 'trust-.03 cred-.02'),
    C('bonus', ['有症狀考場全體加分', 'Add marks for everyone in the symptomatic halls', '有症状者の試験場の全員に加点する'], ['一般考場的五十萬人不同意', 'The half million in the general halls disagree', '一般の試験場の五十万人は納得しない'], 'trust-.05 info+.04')]);

E('e18', 3, 'kdca', { tags: 'behaviour release' },
  ['考完的那個晚上', 'The night it is over', '試験が終わった夜'],
  ['考試結束的晚上，五十萬個十八歲的人同時走出考場。練歌房、烤肉店、網咖、演唱會門票預售。三年來第一次，他們沒有任何事要做。病毒在這個年齡層還在傳。',
    'On the evening the exam ends, half a million eighteen-year-olds walk out at once. Singing rooms, barbecue restaurants, internet cafés, concert tickets on advance sale. For the first time in three years they have nothing they must do. The virus is still moving in their age group.',
    '試験が終わった夜、五十万人の十八歳が一斉に試験場を出ます。カラオケ、焼き肉店、ネットカフェ、コンサートの先行販売。三年ぶりに、しなければならないことが何もありません。ウイルスは、この年代でまだ広がっています。'],
  [C('with', ['不禁止：與業者合作設「考生之夜」，戶外場地、延長營業、免費檢驗站', 'Do not forbid it: work with businesses on a "candidates\' night" with outdoor venues, late opening and free testing', '禁止しない。事業者と組んで「受験生の夜」を設け、屋外会場、営業延長、無料の検査所を用意する'], ['漢江邊的草地上坐滿了人，風很冷，沒有人在意', 'The grass beside the river is full of people. The wind is cold and nobody minds', '川べりの芝生は人でいっぱいだ。風は冷たいが、誰も気にしていない'], 'trust+.04 seed+10 sim.ascertain+.04 fat-.03 ho.seed-1', { cost: [3, 1] }),
    C('ask', ['呼籲考生直接回家', 'Ask candidates to go straight home', '受験生に、まっすぐ帰宅するよう呼びかける'], ['沒有人回家', 'Nobody goes home', '誰も帰らない'], 'seed+30 fat+.03'),
    C('curfew', ['當晚娛樂場所限制營業', 'Restrict entertainment venues for the night', 'その夜は遊興施設の営業を制限する'], ['聚會移到了某個同學家的客廳', 'The party moves to somebody\'s living room', '集まりは、誰かの家の居間に移った'], 'seed+25 trust-.04 npi:gatherings:2:3')]);

E('e19', 3, 'hosp', { tags: 'rehab long-term' },
  ['復健的名額', 'Places in rehabilitation', 'リハビリの枠'],
  ['累計麻痺病例達到一百四十人。急性期過後，恢復要靠數個月到數年的復健，部分人需要神經轉位手術。兒童復健醫院全國只有幾家。家長互助會成立了，第一封信是寄給你的。',
    'Paralysis cases have reached 140. After the acute phase recovery takes months or years of rehabilitation, and some will need nerve transfer surgery. The country has only a handful of children\'s rehabilitation hospitals. The parents have formed an association, and its first letter is addressed to you.',
    'まひの患者は累計百四十人になりました。急性期を過ぎると、回復には数か月から数年のリハビリが必要で、神経移行術が要る人もいます。小児のリハビリ病院は全国に数えるほどしかありません。保護者の会ができました。最初の手紙の宛先は、あなたです。'],
  [C('registry', ['建立病例登錄與長期追蹤，復健費用由國家負擔，並與家長會定期會面', 'Set up a registry and long-term follow-up, have the state bear rehabilitation costs, and meet the parents regularly', '症例登録と長期の追跡を始め、リハビリ費用は国が負担し、保護者の会と定期的に会う'], ['第一次會面排了一小時，開了三小時', 'The first meeting is booked for an hour and lasts three', '最初の面会は一時間の予定が、三時間になった'], 'trust+.05 cred+.03 sim.care+1 ho.intel+1 f.afm_registry', { cost: [10, 2] }),
    C('insure', ['依現行健保辦理', 'Handle it under existing health insurance', '現行の健康保険で対応する'], ['自付額一年約八百萬韓元', 'The family\'s share is about eight million won a year', '自己負担は年におよそ八百万ウォン'], 'trust-.03'),
    C('reply', ['回一封慰問信', 'Reply with a letter of sympathy', 'お見舞いの手紙を返す'], ['信寫得很好', 'It is a well-written letter', '手紙はよく書けている'], 'trust-.04 cred-.02')]);

// ---- Act 4: 투어 / The tour ------------------------------------------------------------------------------------------
E('e20', 4, 'kdca', { tags: 'entertainment cluster', major: 1 },
  ['練習室', 'The practice room', '練習室'],
  ['偶像團體 LUMEN 的經紀公司通報：兩位成員與五位伴舞感冒，其中一位伴舞的左肩無力。他們四天後要開始亞洲巡演，第二站是高雄，兩場共兩萬四千人。練習室在地下二樓，每天排練十小時。',
    'The agency of the idol group LUMEN reports that two members and five dancers have colds, and one dancer has a weak left shoulder. Their Asian tour starts in four days. The second stop is Kaohsiung: two nights, twenty-four thousand people. The practice room is two floors underground and they rehearse ten hours a day.',
    'アイドルグループLUMENの所属事務所から連絡が入りました。メンバー二人とダンサー五人がかぜをひき、ダンサーの一人は左肩に力が入りません。四日後にアジアツアーが始まります。二か所目は高雄で、二公演、計二万四千人。練習室は地下二階にあり、毎日十時間リハーサルをしています。'],
  [C('full', ['全團與工作人員一百二十人檢驗，陽性者不隨團，結果通知各站衛生機關', 'Test the whole company of 120, leave positives behind, and send the results to the health authorities at each stop', 'メンバーとスタッフ百二十人を全員検査し、陽性者は同行させず、結果を各公演地の保健当局に伝える'], ['經紀公司的回覆只有一行：我們照做', 'The agency replies in one line: we shall do as you say', '事務所の返事は一行だった。そのとおりにします'], 'sim.ascertain+.05 ho.seed-2 ho.intel+3 m.share+10 f.tour_tested', { cost: [2, 1] }),
    C('members', ['只驗成員', 'Test the members only', 'メンバーだけ検査する'], ['舞台組、燈光、化妝、保全共九十人', 'Stage, lighting, make-up and security come to ninety people', '舞台、照明、メイク、警備で九十人いる'], 'ho.seed-1 ho.intel+1'),
    C('trust', ['交由經紀公司自主管理', 'Leave it to the agency', '事務所の自主管理に任せる'], ['公司的健康管理員是一位二十六歲的經紀人', 'The agency\'s health officer is a manager aged twenty-six', '事務所の健康管理の担当は、二十六歳のマネージャーだ'], 'ho.seed+1 ho.intel-1 f.tour_untested')]);

E('e21', 4, 'kdca', { tags: 'fans travel data-sharing' },
  ['跟著巡演飛的人', 'The people who fly with the tour', 'ツアーと一緒に飛ぶ人たち'],
  ['除了團體本身，還有約三千名韓國歌迷訂了高雄場的套裝行程，多數是剛考完的十八、九歲。旅行社有名單。同時，台灣的歌迷也有人飛來首爾看首場。',
    'Besides the group itself, about three thousand fans from Korea have booked packages to the Kaohsiung shows, most of them eighteen or nineteen and just out of the exam. The travel agencies have lists. Fans from Taiwan are also flying to Seoul for the opening night.',
    'グループ本体のほかに、韓国のファン約三千人が高雄公演のツアーを予約しています。多くは試験を終えたばかりの十八、九歳です。旅行会社は名簿を持っています。一方、台湾のファンにも、初日公演を見にソウルへ来る人がいます。'],
  [C('notice', ['請旅行社轉發多語健康通知與出發前免費檢驗，並把人數與航班提供台灣疾管署', 'Have the agencies send a multilingual health notice and offer free tests before departure, and give Taiwan CDC the numbers and flights', '旅行会社から多言語の健康案内と出発前の無料検査を伝えてもらい、人数と便名を台湾の疾病管制署に提供する'], ['通知的最後一句是歌迷自己加的：為了他們，也為了我們', 'The last line of the notice is added by the fans themselves: for them, and for us', '案内の最後の一文は、ファンが自分たちで付け加えた。彼らのために、そして私たちのために'], 'm.share+10 ho.intel+3 ho.seed-1 ho.delay+1 sol+.02 f.tour_shared', { cost: [2, 1] }),
    C('airport', ['只在機場設發燒篩檢', 'Fever screening at the airport only', '空港での発熱スクリーニングだけ行う'], ['這個病毒，多數人不發燒', 'With this virus most people have no fever', 'このウイルスでは、多くの人は熱が出ない'], 'sim.theatre+1 ho.intel+1'),
    C('none', ['出境旅客不在管轄範圍', 'Outbound travellers are outside our remit', '出国する旅行者は所管外とする'], ['三千人，四個航班', 'Three thousand people on four flights', '三千人、四便'], 'ho.seed+2 ho.intel-2 f.tour_blind')]);

E('e22', 4, 'cdsc', { tags: 'culture economy', urgent: 1, major: 1 },
  ['首爾首場', 'Opening night in Seoul', 'ソウル初日'],
  ['巡演首場在首爾的室內體育館，一萬五千人，全場跟唱。文化體育觀光部說這是今年最大的文化輸出。疾病管理廳的模型估計：照常舉行，會多出三百到九百個感染。',
    'The tour opens in an indoor arena in Seoul: fifteen thousand people singing along from start to finish. The Ministry of Culture, Sports and Tourism calls it the year\'s largest cultural export. The KDCA model estimates three hundred to nine hundred additional infections if it goes ahead unchanged.',
    'ツアー初日はソウルの屋内アリーナで、一万五千人が最初から最後まで一緒に歌います。文化体育観光部は、今年最大の文化輸出だと言います。疾病管理庁のモデルでは、そのまま開催すれば感染が三百から九百人増える見込みです。'],
  [C('adapt', ['照常舉行，但加大換氣、入場前快篩、改用應援棒不跟唱', 'Go ahead with more ventilation, rapid tests at the door, and light sticks in place of singing along', '開催する。換気を強め、入場前に迅速検査を行い、合唱の代わりにペンライトで応援する'], ['一萬五千支應援棒同時變色，據說比跟唱更壯觀', 'Fifteen thousand light sticks change colour together, which they say outdoes the singing', '一万五千本のペンライトが同時に色を変える。合唱より壮観だったという'], 'econ+.006 trust+.03 seed+10 ho.seed-1 f.show_adapted', { cost: [4, 2] }),
    C('online', ['改為線上直播場', 'Make it an online broadcast', 'オンライン配信に切り替える'], ['退票四十億韓元；高雄場照原訂計畫', 'Four billion won in refunds. Kaohsiung goes ahead as planned', '払い戻しは四十億ウォン。高雄公演は予定どおり'], 'econ-.008 trust-.02 ho.seed-1'),
    C('full', ['照原訂計畫', 'As planned', '予定どおり行う'], ['安可唱了四首', 'There are four encores', 'アンコールは四曲あった'], 'econ+.01 seed+60 ho.seed+2 ho.var+1 f.show_full')]);

E('e23', 4, 'kdca', { tags: 'handoff airport', urgent: 1, major: 1 },
  ['高雄的電話', 'The call from Kaohsiung', '高雄からの電話'],
  ['出發前一晚，高雄市衛生局透過台灣疾管署來電，問了三個很具體的問題：哪些人驗過、什麼時候驗的、舞台組住哪一家飯店。他們想在小港機場與巨蛋各設一條動線。',
    'On the eve of departure the Kaohsiung health bureau calls through Taiwan CDC with three precise questions: who has been tested, when, and which hotel the stage crew is using. They want to set up separate routes at Xiaogang airport and at the arena.',
    '出発の前夜、高雄市の衛生局が台湾の疾病管制署を通じて電話をかけてきました。質問は具体的に三つ。誰が検査を受けたか、いつ受けたか、舞台スタッフはどのホテルに泊まるか。小港空港とアリーナのそれぞれに、動線を一本ずつ設けたいとのことです。'],
  [C('answer', ['三個問題都回答，並派一位流行病學調查官隨團', 'Answer all three and send an investigation officer with the tour', '三つすべてに答え、疫学調査官を一人ツアーに同行させる'], ['調查官的行李裡有檢驗試劑和一支應援棒', 'The officer\'s luggage holds test kits and one light stick', '調査官の荷物には、検査キットとペンライトが一本入っている'], 'm.share+12 ho.intel+4 ho.seed-1 ho.delay+2 sol+.03 f.kh_liaison', { cost: [2, 1] }),
    C('paper', ['以書面回覆彙總數字', 'Reply in writing with totals', '集計した数字を文書で回答する'], ['飯店名稱屬於個人資料，未提供', 'The hotel is treated as personal data and left out', 'ホテル名は個人情報として伏せられた'], 'm.share+3 ho.intel+1'),
    C('defer', ['請對方洽經紀公司', 'Refer them to the agency', '事務所に問い合わせるよう伝える'], ['經紀公司的窗口正在飛機上', 'The agency\'s contact is on the aeroplane', '事務所の担当者は機内にいる'], 'm.share-6 ho.intel-2 f.kh_deferred')]);

E('e24', 4, 'moe', { tags: 'admissions aftermath' },
  ['申論與面試', 'Essays and interviews', '論述と面接'],
  ['考完學測，還有各大學的申論與面試，考生要在兩週內跑遍全國。確診者能不能參加，各大學說法不一：有的提供視訊，有的說「依校內規定」。',
    'After the national exam come the universities\' own essay tests and interviews, and candidates travel the country for a fortnight. Whether a confirmed case may take part depends on the university: some offer video, some say "as our regulations provide".',
    '共通試験のあとには、各大学の論述試験と面接があり、受験生は二週間で全国を回ります。陽性者が受けられるかどうかは大学によって違います。ビデオ面接を用意する大学もあれば、「学内規定による」と言う大学もあります。'],
  [C('standard', ['與大學教育協議會訂共同原則：確診者以視訊或分區應試，不得拒絕', 'Agree a common rule with the council for university education: confirmed cases sit by video or in a separate room and may not be refused', '大学教育の協議会と共通原則を定める。陽性者はビデオまたは別室で受験し、拒否は認めない'], ['有一所大學的視訊面試，背景是病房的窗簾', 'At one university the interview backdrop is a ward curtain', 'ある大学のビデオ面接では、背景が病室のカーテンだった'], 'trust+.03 sim.ascertain+.05 m.coord+3', { cost: [0, 2] }),
    C('each', ['尊重大學自主', 'Respect the universities\' autonomy', '大学の自主性を尊重する'], ['考生又開始不驗了', 'Candidates stop testing again', '受験生は、また検査を受けなくなった'], 'sim.ascertain-.06 seed+15'),
    C('skip', ['不介入', 'Stay out of it', '関与しない'], ['同上', 'The same', '上に同じ'], 'sim.ascertain-.08 seed+20 trust-.02')]);

E('e25', 4, 'cdsc', { tags: 'aftermath reform' },
  ['明年的考生', 'Next year\'s candidates', '来年の受験生'],
  ['冬天過去，病例歸零。這個病毒很可能每隔一兩年的秋天回來。補習街恢復了六十人一班。有人提議趁現在修法，把補習班教室的換氣基準訂進去。',
    'Winter passes and cases fall to nothing. The virus will very probably return in the autumn every year or two. The academy street is back to sixty in a class. Somebody proposes amending the law now to set a ventilation standard for academy classrooms.',
    '冬が過ぎ、患者はゼロになりました。このウイルスは、一、二年おきの秋に戻ってくる可能性が高いとみられます。予備校街は一クラス六十人に戻りました。今のうちに法律を改め、予備校の教室の換気基準を定めようという提案が出ています。'],
  [C('vent', ['修法訂定教室換氣與人數基準，三年緩衝', 'Amend the law to set ventilation and occupancy standards, with three years to comply', '法律を改め、教室の換気と人数の基準を定める。猶予は三年'], ['沒有窗戶的教室，要開始裝新風機', 'Classrooms without windows start fitting fresh-air units', '窓のない教室で、外気を取り入れる装置の取り付けが始まる'], 'sim.source+2 cred+.03 econ-.002', { cost: [0, 3] }),
    C('playbook', ['把分流考場與考生保證寫成常設手冊', 'Write the separate halls and the candidates\' guarantee into a standing manual', '試験場の分離と受験生への保証を、常設の手引きにまとめる'], ['下一次只要翻到第三章', 'Next time, turn to chapter three', '次のときは、第三章を開けばいい'], 'm.coord+6 trust+.02 ho.intel+1'),
    C('close', ['結束應變', 'Stand the response down', '対応を終了する'], ['明年十月，有人會再打一次同樣的電話', 'Next October somebody will make the same telephone call again', '来年の十月、誰かがまた同じ電話をかける'], 'm.front-4 cred-.02')]);

// ---- Investigation scenes ------------------------------------------------------------------------------------------
const SCENES = [
  caseFile({
    id: 'ab-kr-suneung-iceberg', scenario: id, act: 1, year: 2029, place: ['韓國・首爾', 'Seoul, Korea', '韓国・ソウル'], lat: 37.49, lon: 127.06,
    title: ['四個人不是四個人', 'Four is not four', '四人は四人ではない'],
    teaser: ['四位麻痺的學生。如果千分之一會麻痺，那麼這條街上有多少人已經被感染了？', 'Four pupils with paralysis. If one in a thousand is paralysed, how many in this street are already infected?', 'まひの生徒が四人。千人に一人がまひになるなら、この街ではすでに何人が感染しているのか。'],
    pov: ['疾病管理廳流行病學調查官', 'KDCA epidemiological investigation officer', '疾病管理庁の疫学調査官'], tags: ['field-craft', 'iceberg', 'severity', 'surveillance'], difficulty: 2,
    exhibit: xTable(['已知的數字', 'What is known', '分かっている数字'],
      [['項目', 'Item', '項目'], ['數值', 'Value', '値']],
      [[L(['麻痺病例（兩週）', 'Paralysis cases (two weeks)', 'まひの患者（二週間）']), 4], [L(['感染到麻痺的比例（文獻估計）', 'Infections per paralysis (published estimate)', '感染者に対するまひの割合（文献の推定）']), L(['約 1/1000', 'about 1 in 1,000', '約千分の一'])], [L(['感染到出現麻痺的時間', 'Time from infection to paralysis', '感染からまひまでの日数']), L(['約 10 天', 'about 10 days', '約十日'])], [L(['補習街每日學生數', 'Pupils in the street each day', '予備校街の一日の生徒数']), 38000], [L(['倍增時間（估計）', 'Doubling time (estimate)', '倍加時間（推定）']), L(['約 5 天', 'about 5 days', '約五日'])]],
      ['比例來自相近病毒的文獻，可能有數倍誤差。', 'The proportion is taken from the literature on related viruses and may be wrong by a factor of several.', '割合は近縁ウイルスの文献によるもので、数倍の誤差がありえます。']),
    intro: [['課長問：「四個病例，要不要先觀察？」', 'Your section chief asks: "Four cases. Should we watch for now?"', '課長が尋ねます。「患者は四人。まずは様子を見るか」。'],
    [['back', ['先估計四例背後的感染人數', 'First estimate the infections behind the four', 'まず、四人の背後にいる感染者の数を見積もる'], 2], ['four', ['專心調查這四位', 'Concentrate on the four', 'この四人の調査に集中する'], 1], ['watch', ['同意先觀察', 'Agree to watch', '様子見に同意する'], 0]]],
    deduce: ['single', ['十天前與現在，補習街的感染人數最接近哪一組？', 'Which pair is nearest to the number infected in the street ten days ago and now?', '十日前と現在の予備校街の感染者数として、最も近い組み合わせはどれですか。'],
      [['a', '十天前 4 人、現在約 16 人', '4 then, about 16 now', '十日前四人、現在およそ十六人'], ['b', '十天前約 4,000 人、現在約 16,000 人', 'about 4,000 then, about 16,000 now', '十日前およそ四千人、現在およそ一万六千人'], ['c', '十天前約 400 人、現在約 400 人', 'about 400 then, about 400 now', '十日前およそ四百人、現在もおよそ四百人']],
      'b', ['四例麻痺乘以一千，是約四千個感染，而且那是十天前的事。十天是兩個倍增時間，所以現在大約是四倍：一萬六千人，將近補習街學生的一半。麻痺病例是冰山露出水面的那一角，而且你看到的是十天前的冰山。',
        'Four paralysis cases times a thousand is about four thousand infections, and that was ten days ago. Ten days is two doubling times, so the figure is now about four times as large: sixteen thousand, nearly half the pupils in the street. The paralysis cases are the tip of the iceberg, and the iceberg you can see is ten days old.',
        'まひ四人に千を掛けると、およそ四千人の感染です。しかもそれは十日前の話です。十日は倍加時間二回分なので、現在はその約四倍、一万六千人。予備校街の生徒の半分近くにあたります。まひの患者は氷山の一角で、しかも見えているのは十日前の氷山です。']],
    turn: [['課長沉默了一下：「誤差有幾倍，你自己也說了。」', 'Your chief is silent for a moment. "You said yourself it could be out by a factor of several."', '課長は少し黙ってから言います。「誤差が数倍あると、自分でも言っただろう」。'],
    [['range', ['是。即使少算五倍，也有三千人。兩種情況下，該做的事一樣', 'Yes. If it is five times too high, that is still three thousand. Either way the action is the same', 'はい。五倍多く見積もっていたとしても三千人です。どちらの場合でも、やるべきことは同じです'], 2], ['retreat', ['那就等更準確的數字', 'Then let us wait for a better figure', 'では、より正確な数字を待ちましょう'], 0]]],
    close: [['你要寫下給疾病管理廳長的一句話。', 'You write one sentence for the Commissioner.', '疾病管理庁長に宛てて、一文を書きます。'],
      ['「這不是四個病例，是一場已經擴散的流行，估計範圍三千到兩萬人。」', '"This is not four cases. It is an established epidemic of an estimated three to twenty thousand."', '「これは四例ではなく、すでに広がった流行です。推定三千から二万人」'], ['「四例麻痺，建議加強監測。」', '"Four paralysis cases. Recommend stronger surveillance."', '「まひ四例。監視の強化を提案します」'], ['「四例，持續觀察。」', '"Four cases. Continuing to watch."', '「四例。引き続き注視します」']],
    endings: {
      good: ['triumphant', ['冰山', 'The iceberg', '氷山'], ['定點採檢在三天後證實：補習街周邊診所的感冒病人裡，三成是這個病毒。應變比曲線早了兩週。', 'Three days later sentinel sampling confirms it: thirty per cent of patients with colds at clinics round the academy street carry this virus. The response is two weeks ahead of the curve.', '三日後、定点採取で裏づけられました。予備校街周辺の診療所でかぜと診断された患者の三割から、このウイルスが見つかったのです。対応は曲線より二週間先を行きました。'], [['ab.ho.delay', 2], ['ab.ho.intel', 1]]],
      mid: ['bittersweet', ['加強監測', 'Stronger surveillance', '監視の強化'], ['監測加強了。下一批麻痺病例在十天後準時出現，十六人。', 'Surveillance is strengthened. The next batch of paralysis cases arrives on schedule ten days later: sixteen.', '監視は強化されました。次のまひ患者は予定どおり十日後に現れます。十六人でした。'], []],
      bad: ['grim', ['四例', 'Four cases', '四例'], ['報告被歸在「神經科通報」的資料夾裡。三週後有人把它找出來，那時是六十四例。', 'The report is filed under "neurology notifications". Somebody digs it out three weeks later, by which time there are sixty-four.', '報告は「神経科からの届出」のフォルダに収められました。三週間後に誰かが探し出したとき、患者は六十四人になっていました。'], [['ab.ho.seed', 1], ['ab.ho.delay', -1]]],
    },
    debrief: {
      history: ['虛構案例，但邏輯來自真實的腸病毒流行病學。腸病毒 D68 在二〇一四年起於北美與歐洲造成每兩年一次的秋季流行，與兒童急性無力脊髓炎的增加在時間上相關；小兒麻痺病毒的監測同樣仰賴「每一例麻痺背後有數百至上千個無麻痺感染」的觀念。',
        'A fictional case built on real enterovirus epidemiology. From 2014 enterovirus D68 caused autumn epidemics every second year in North America and Europe, coinciding with rises in acute flaccid myelitis in children. Poliovirus surveillance rests on the same idea: behind each case of paralysis stand hundreds to a thousand infections without it.',
        '架空の事例ですが、考え方は実際のエンテロウイルスの疫学に基づいています。エンテロウイルスD68は二〇一四年以降、北米と欧州で一年おきの秋に流行し、小児の急性弛緩性脊髄炎の増加と時期が重なりました。ポリオの監視も、「まひ一例の背後に、まひのない感染が数百から千ある」という考えに立っています。'],
      lessons: [['只能看見重症時，要把病例數除以重症比例，再依延遲時間往前推。', 'When only severe disease is visible, divide the cases by the severe fraction, then project forward by the delay.', '重症しか見えないときは、患者数を重症の割合で割り、遅れの分だけ先へ進めて考えます。'],
        ['誤差很大不是不行動的理由：把上下限都算出來，看決定會不會改變。', 'A wide margin of error is no reason for inaction: work out both ends and see whether the decision changes.', '誤差が大きいことは、動かない理由になりません。上限と下限を出し、判断が変わるかを確かめます。']],
      sources: ['WHO. Poliomyelitis fact sheet', 'Messacar K et al. Enterovirus D68 and acute flaccid myelitis: evaluating the evidence for causality. Lancet Infect Dis 2018;18:e239'],
      dramatized: ['病毒、地點與數字皆為虛構。', 'The virus, the place and the figures are invented.', 'ウイルス、場所、数字はすべて架空です。'],
    },
  }),
  caseFile({
    id: 'ab-kr-suneung-room-b2', scenario: id, act: 4, year: 2029, place: ['韓國・首爾', 'Seoul, Korea', '韓国・ソウル'], lat: 37.52, lon: 127.04,
    title: ['地下二樓的排練表', 'The rehearsal schedule on basement level two', '地下二階のリハーサル表'],
    teaser: ['七個人生病。經紀公司說是一起吃的那頓宵夜。排練表說的是另一件事。', 'Seven people are ill. The agency blames a late supper they shared. The rehearsal schedule says something else.', '七人が体調を崩した。事務所は、一緒に食べた夜食のせいだと言う。リハーサル表は別のことを語っている。'],
    pov: ['首爾市流行病學調查官', 'Epidemiological investigation officer, Seoul', 'ソウル市の疫学調査官'], tags: ['field-craft', 'cohort', 'attack-rate', 'ventilation'], difficulty: 3,
    exhibit: xTable(['巡演團隊：暴露別發病', 'Tour company: illness by exposure', 'ツアーの一行：曝露別の発症'],
      [['暴露', 'Exposure', '曝露'], ['有暴露：發病/人數', 'Exposed: ill / total', '曝露あり：発症／人数'], ['無暴露：發病/人數', 'Not exposed: ill / total', '曝露なし：発症／人数']],
      [[L(['週三宵夜（炸雞）', 'Wednesday supper (fried chicken)', '水曜の夜食（フライドチキン）']), '6/40', '1/80'], [L(['B2 練習室排練', 'Rehearsal in room B2', '地下二階の練習室でのリハーサル']), '7/22', '0/98'], [L(['同一輛接駁車', 'Same shuttle van', '同じ送迎車']), '3/12', '4/108']],
      ['吃宵夜的四十人裡，有二十人是 B2 排練結束後一起去的。', 'Of the forty at the supper, twenty went together straight from rehearsal in B2.', '夜食を食べた四十人のうち二十人は、地下二階でのリハーサルのあと、そのまま一緒に行った人たちです。']),
    intro: [['經紀公司的理事很誠懇：「一定是那家炸雞。我們已經換店了。」', 'The agency\'s director is earnest: "It must have been that fried chicken. We have already changed restaurants."', '事務所の理事は真剣です。「あのフライドチキンに違いありません。店はもう替えました」。'],
    [['table', ['先把每一列的發病率算出來', 'First work out the attack rates in every row', 'まず各行の発症率を出す'], 2], ['chicken', ['同意，去查炸雞店', 'Agree and go to inspect the restaurant', '同意して、チキンの店を調べに行く'], 0], ['van', ['先查接駁車', 'Look at the shuttle van first', 'まず送迎車を調べる'], 1]]],
    deduce: ['single', ['哪一項暴露最能解釋這七位病例？', 'Which exposure best explains the seven cases?', '七人の患者を最もよく説明する曝露はどれですか。'],
      [['chicken', '宵夜（15% 對 1.3%）', 'The supper (15% against 1.3%)', '夜食（十五％対一・三％）'], ['b2', 'B2 練習室（32% 對 0%）', 'Room B2 (32% against 0%)', '地下二階の練習室（三十二％対〇％）'], ['van', '接駁車（25% 對 3.7%）', 'The van (25% against 3.7%)', '送迎車（二十五％対三・七％）']],
      'b2', ['七位病例全部都在 B2 排練過，沒去過 B2 的九十八人無人發病。宵夜看起來有關，是因為吃宵夜的人有一半剛從 B2 出來：這是干擾。要分開看：去吃宵夜但沒去 B2 的二十人裡，沒有人生病。',
        'All seven cases rehearsed in B2, and none of the ninety-eight who did not go there fell ill. The supper looks guilty because half of those who ate it had just come out of B2. That is confounding. Separate the two: among the twenty who ate the supper and had not been in B2, nobody is ill.',
        '七人の患者は全員、地下二階でリハーサルをしていました。そこに行かなかった九十八人からは、発症者が出ていません。夜食が怪しく見えるのは、食べた人の半分が地下二階から出てきたばかりだったからです。これが交絡です。分けて見ます。夜食を食べたが地下二階には行かなかった二十人に、発症者はいません。']],
    turn: [['理事問：「所以要關掉練習室？巡演四天後就開始了。」', 'The director asks: "So we close the practice room? The tour starts in four days."', '理事が尋ねます。「練習室を閉めろということですか。ツアーは四日後に始まります」。'],
    [['move', ['不必停止排練：改到一樓有窗的大排練室，分組、每五十分鐘休息通風', 'No need to stop rehearsing: move to the ground-floor room with windows, split into groups and air it every fifty minutes', 'リハーサルを止める必要はありません。窓のある一階の大きな部屋に移り、組に分け、五十分ごとに休憩して換気します'], 2], ['stop', ['全面停止排練', 'Stop all rehearsals', 'リハーサルをすべて中止する'], 1]]],
    close: [['你要給疾病管理廳與高雄方面各一份摘要。', 'You owe one summary to the KDCA and one to Kaohsiung.', '疾病管理庁と高雄側に、それぞれ要約を一通送ります。'],
      ['寫明：暴露在 B2 練習室，名單二十二人，其中七人已發病', 'State it: the exposure was room B2, twenty-two people listed, seven already ill', '明記する。曝露は地下二階の練習室、対象は二十二人、うち七人がすでに発症'], ['寫明：團隊內有群聚，原因調查中', 'State: a cluster in the company, cause under investigation', '記す。一行のなかでクラスター発生、原因は調査中'], ['寫明：疑似食物相關', 'State: suspected food-related', '記す。食品との関連が疑われる']],
    endings: {
      good: ['triumphant', ['二十二人', 'Twenty-two', '二十二人'], ['B2 的二十二人留在首爾。巡演帶著替補伴舞出發，高雄方面拿到一份只有一頁的名單，上面的每個名字都有檢驗日期。', 'The twenty-two from B2 stay in Seoul. The tour leaves with replacement dancers, and Kaohsiung receives a one-page list with a test date against every name.', '地下二階の二十二人はソウルに残りました。ツアーは代役のダンサーとともに出発し、高雄側には一枚の名簿が届きます。どの名前にも検査日が添えてありました。'], [['ab.ho.seed', -2], ['ab.ho.intel', 2]]],
      mid: ['bittersweet', ['調查中', 'Under investigation', '調査中'], ['巡演出發時，B2 排練過的人有九位在飛機上。', 'When the tour flies, nine people who rehearsed in B2 are on the aeroplane.', 'ツアーが出発したとき、地下二階でリハーサルをした人のうち九人が機内にいました。'], [['ab.ho.seed', 1]]],
      bad: ['grim', ['炸雞店', 'The chicken shop', 'チキンの店'], ['炸雞店停業三天，衛生檢查完全合格。B2 照常排練到出發前一晚。', 'The chicken shop closes for three days and passes its inspection in full. Rehearsals in B2 go on until the night before departure.', 'チキンの店は三日間休業し、衛生検査に完全に合格しました。地下二階でのリハーサルは、出発の前夜まで続きました。'], [['ab.ho.seed', 2], ['ab.ho.intel', -1]]],
    },
    debrief: {
      history: ['虛構案例。世代研究（cohort study）適用於名單明確的小群體：每一項暴露都算出暴露者與未暴露者的發病率。兩項暴露高度重疊時，要分層檢視，才能分辨哪一個是原因、哪一個只是同行。',
        'A fictional case. A cohort study suits a small group with a known roster: for each exposure, work out the attack rate in those exposed and in those not. When two exposures overlap heavily they have to be stratified to tell the cause from its travelling companion.',
        '架空の事例です。コホート研究は、名簿のはっきりした小さな集団に向いています。曝露ごとに、曝露した人としなかった人の発症率を出します。二つの曝露が大きく重なるときは、層に分けて見ないと、原因と、たまたま同行していただけのものを見分けられません。'],
      lessons: [['看起來有關的暴露，先問：它是不是只是跟著真正的暴露一起出現？', 'Of an exposure that looks guilty, ask first whether it is merely keeping company with the real one.', '関連がありそうな曝露については、まず、本当の曝露に付いてきただけではないかを確かめます。'],
        ['「未暴露者零發病」是很強的線索。', '"Nobody unexposed fell ill" is a very strong clue.', '「曝露していない人の発症がゼロ」は、とても強い手がかりです。']],
      sources: ['Gregg MB (ed). Field Epidemiology, 3rd ed. Oxford University Press, 2008'],
      dramatized: ['團體、經紀公司、練習室與數字皆為虛構。', 'The group, the agency, the room and the figures are invented.', 'グループ、事務所、練習室、数字はすべて架空です。'],
    },
  }),
];

const ENDINGS = [
  END('every_seat', 'triumphant', { priority: 40, when: 'f.exam_rooms f.exam_guarantee f.ward_exam trust>=.55', ho: { delay: 2, seed: -1, intel: 2 } },
    ['每一個座位', 'Every seat', 'すべての席'],
    ['五十萬人在同一天考完了試，包括三十七位在病房裡的。沒有人因為生病而失去那一天。病毒在冬天退去，留下一百多個要復健很久的孩子，以及一份有人會每個月打開的登錄名冊。',
      'Half a million sat the exam on the same day, thirty-seven of them in hospital rooms. Nobody lost the day to illness. The virus receded in winter, leaving a hundred and more children with long rehabilitation ahead, and a registry that somebody will open every month.',
      '五十万人が同じ日に試験を終えました。病室で受けた三十七人も含めてです。病気のためにあの日を失った人はいません。ウイルスは冬に引き、長いリハビリを続ける百人余りの子どもと、誰かが毎月開く登録簿が残りました。'],
    ['高雄在巡演抵達前就有名單、檢驗日期與一位隨團的調查官。演唱會照常舉行。', 'Kaohsiung has the list, the test dates and an investigation officer travelling with the tour before it lands. The concerts go ahead.', '高雄には、ツアーの到着前に、名簿と検査日、そして同行する調査官がそろっていました。コンサートは予定どおり行われました。']),
  END('hidden_fever', 'grim', { priority: 38, when: 'f.exam_exclude', ho: { delay: -1, seed: 2, intel: -2, var: 1 } },
    ['吃了退燒藥的考場', 'A hall full of fever medicine', '解熱剤を飲んだ試験場'],
    ['確診者不能應考，所以沒有確診者。考場裡每個人都很健康，至少紙面上是。兩週後的麻痺病例數，是全年最高的一週。',
      'Confirmed cases could not sit, so there were no confirmed cases. Everybody in the halls was well, on paper at least. Two weeks later came the week with the most paralysis cases of the year.',
      '陽性者は受験できないので、陽性者はいませんでした。試験場の全員が健康でした。少なくとも書類の上では。二週間後、まひの患者数は一年で最も多い週を迎えました。'],
    ['沒有人知道誰被感染，包括上飛機的那些人。高雄拿到的名單是空白的。', 'Nobody knows who is infected, those boarding aeroplanes included. The list Kaohsiung receives is blank.', '誰が感染しているのか、誰にも分かりません。飛行機に乗る人たちも含めてです。高雄に届いた名簿は白紙でした。']),
  END('encore', 'pyrrhic', { priority: 35, when: 'f.show_full f.tour_untested', ho: { seed: 2, var: 1 }, twFlags: ['tw.f.ab_superspread_known'] },
    ['安可', 'Encore', 'アンコール'],
    ['考試辦得很好。然後是演唱會。巡演在第三站中止，那時已經經過兩個國家。',
      'The exam was handled well. Then came the concerts. The tour was halted at its third stop, by which time it had passed through two countries.',
      '試験はうまくいきました。そのあとがコンサートでした。ツアーは三か所目で中止になります。そのときには、すでに二つの国を通っていました。'],
    ['高雄巨蛋的兩場演唱會，是台灣疫情的起點。歌迷社團自己整理出了座位區與症狀的對照表，比官方早兩天。', 'The two nights at the Kaohsiung arena are where Taiwan\'s outbreak begins. A fan club compiles its own table of seat blocks and symptoms two days ahead of the authorities.', '高雄アリーナの二公演が、台湾での流行の起点になりました。ファンクラブは、座席ブロックと症状の対照表を自分たちでまとめました。当局より二日早く。'], ),
  END('next_october', 'bittersweet', { priority: 10, when: 'day>=0', ho: {} },
    ['明年十月', 'Next October', '来年の十月'],
    ['考試辦完了，冬天過去了。補習街的教室還是沒有窗戶。',
      'The exam was held and the winter passed. The classrooms in the academy street still have no windows.',
      '試験は終わり、冬は過ぎました。予備校街の教室には、今も窓がありません。'],
    ['台灣收到書面通報與彙總數字。高雄市衛生局自己打了很多通電話。', 'Taiwan receives a written notice and totals. The Kaohsiung health bureau makes a great many telephone calls of its own.', '台湾には文書の通報と集計の数字が届きました。高雄市の衛生局は、自分たちで何本も電話をかけました。']),
];

export default scenario({
  id, key: 'suneung', country: 'KOR', cc: 'kr', difficulty: 3,
  title: L(['考前三十天', 'Thirty Days to the Exam', '試験まで三十日']),
  tagline: L(['這個月，全國沒有人敢感冒。', 'This month nobody in the country dares have a cold.', '今月、この国でかぜをひける人はいない。']),
  synopsis: L(['二〇二九年十月，首爾。四位高三學生感冒之後一隻手臂抬不起來，他們都在同一條補習街上課。距離大學修學能力試驗還有三十天，五十萬名考生只想知道一件事：確診了還能不能考。你是保健所、疾病管理廳與教育部。考完之後，一個偶像團體要出發巡演，第二站是高雄。',
    'October 2029, Seoul. Four final-year pupils cannot lift an arm after a cold, and all attend academies in the same street. The College Scholastic Ability Test is thirty days off, and half a million candidates want to know one thing: if I test positive, may I still sit it? You are the health centre, the KDCA and the education ministry. When the exam is over an idol group leaves on tour, and its second stop is Kaohsiung.',
    '二〇二九年十月、ソウル。高校三年生四人が、かぜのあと片腕を上げられなくなりました。四人とも同じ予備校街に通っています。大学修学能力試験まで三十日。五十万人の受験生が知りたいのは一つだけです。陽性になっても受験できるのか。あなたは保健所、疾病管理庁、教育部の立場に立ちます。試験のあと、あるアイドルグループがツアーに出ます。二か所目は高雄です。']),
  era: { year: 2029, startISO: '2029-10-15' },
  setting: { place: L(['韓國首爾（虛構的大川洞補習街）', 'Seoul, Korea (the fictional Daechon academy street)', '韓国ソウル（架空の大川洞予備校街）']), lat: 37.49, lon: 127.06, focus: ['KR-11'], spread: ['KR-41', 'KR-28', 'KR-26', 'KR-49'] },
  pathogen: {
    id: 'ab-kr-hgev', base: 'evd68', fictional: true,
    over: { r0: 2.6, latent: 2, incub: 4, infectious: 7, serial: 5, presym: 0.3, asymp: 0.45, hosp: 0.004, hospDays: 12, ifr: 0.00003, ifrPoor: 0.0001, ageSkew: -0.8, disp: 0.5,
      season: { amp: 0.35, mode: 'winter' }, routes: { resp: 0.6, air: 0.2, contact: 0.2, fecal: 0, vector: 0, fluid: 0 }, noso: 0.03, spill: 0, mut: 0.4, seedInf: 60, preDays: 21, tags: ['respiratory', 'viral', 'enterovirus', 'paediatric', 'novel'] },
    name: L(['漢江腸病毒感染症', 'Hangang enterovirus disease', '漢江エンテロウイルス感染症']), agentName: L(['漢江腸病毒（HGEV，虛構）', 'Hangang enterovirus (HGEV, fictional)', '漢江エンテロウイルス（HGEV、架空）']),
    syndrome: L(['多數為感冒症狀；約千分之一在一週後出現急性無力肢體麻痺', 'A cold in most people, with acute flaccid paralysis about a week later in roughly one in a thousand', '大半はかぜ症状。約千人に一人が、一週間ほどあとに急性弛緩性まひを起こす']),
    desc: L(['虛構的呼吸道腸病毒，秋季流行，主要感染兒童與青少年。', 'A fictional respiratory enterovirus that circulates in autumn, chiefly among children and adolescents.', '架空の呼吸器系エンテロウイルス。秋に流行し、主に子どもと十代に感染します。']),
  },
  desks: ['kr.hosp', 'kr.phc', 'kr.eis', 'kr.sido', 'kr.moe', 'kr.kdca', 'kr.cdsc'],
  start: { funds: 220, pc: 55, meters: { coord: -5 }, flags: [] },
  acts: [
    { id: 1, days: [0, 10], title: L(['補習街', 'The academy street', '予備校街']), brief: L(['四個病例背後的流行。', 'The epidemic behind four cases.', '四人の背後にある流行。']) },
    { id: 2, days: [10, 30], title: L(['D-30', 'D-30', 'D-30']), brief: L(['延不延、驗不驗、說不說。', 'Postpone or not, test or not, tell or not.', '延期するか、検査するか、伝えるか。']) },
    { id: 3, days: [30, 40], title: L(['考試日', 'Exam day', '試験の日']), brief: L(['五十萬人與三十七間病房。', 'Half a million people and thirty-seven hospital rooms.', '五十万人と、三十七の病室。']) },
    { id: 4, days: [40, 60], title: L(['巡演', 'The tour', 'ツアー']), brief: L(['考完之後，病毒跟著誰走。', 'After the exam, who the virus travels with.', '試験のあと、ウイルスは誰と旅をするか。']) },
  ],
  cine: {
    opening: L(['晚上十點，補習街。四百棟大樓同時下課，白色的日光燈一層一層暗下來。人行道上，家長握著保溫杯。一個學生走出來，把書包換到左肩，因為右手今天有點怪。', 'Ten at night in the academy street. Four hundred buildings let out at once, and the white strip lights go dark floor by floor. Parents on the pavement hold flasks. A pupil comes out and shifts her bag to her left shoulder, because her right arm feels odd today.', '午後十時、予備校街。四百のビルで一斉に授業が終わり、白い蛍光灯が一階ずつ消えていきます。歩道では保護者が保温ボトルを握っています。一人の生徒が出てきて、かばんを左肩に掛け替えました。今日は右腕が少しおかしいのです。']),
    handoff: L(['高雄小港機場，入境大廳。接機的歌迷舉著手幅，安靜地排成四列，這是他們自己訂的規矩。自動門打開。走出來的有一百二十人，還是九十八人？', 'Xiaogang airport, Kaohsiung, the arrivals hall. Fans holding banners wait in four quiet rows, a rule they made themselves. The automatic doors open. Do a hundred and twenty people come through, or ninety-eight?', '高雄小港空港の到着ロビー。出迎えのファンがスローガンを手に、静かに四列で並んでいます。自分たちで決めたルールです。自動ドアが開きます。出てくるのは百二十人でしょうか。それとも九十八人でしょうか。']),
  },
  events, scenes: SCENES, endings: ENDINGS,
  handoff: {
    route: { kind: 'concert-tour', title: L(['偶像團體亞洲巡演與隨行歌迷', 'An idol group\'s Asian tour and the fans who follow it', 'アイドルグループのアジアツアーと同行するファン']),
      text: L(['一百二十人的巡演團隊與約三千名隨行歌迷飛抵高雄，兩場室內演唱會共兩萬四千人，散場後歌迷搭高鐵回到全台。', 'A touring company of 120 and about three thousand travelling fans fly into Kaohsiung for two indoor concerts with twenty-four thousand people in all. Afterwards the audience goes home across Taiwan by high-speed rail.', '百二十人のツアー一行と約三千人の同行ファンが高雄に到着し、屋内で二公演、計二万四千人。終演後、観客は高速鉄道で台湾各地に帰ります。']) },
    entry: { port: L(['高雄小港機場', 'Kaohsiung Xiaogang Airport', '高雄小港空港']), county: 'TW-KHH', second: { county: 'TW-TPE', share: 0.3, minSeed: 10 } },
    taiwan: { scenario: 'tw.sc.summer_classroom', simScenario: 'evd68', overrides: { r0: 2.6, season: { amp: 0.2, mode: 'winter' } },
      note: L(['沿用「夏天的教室」的校園規則，病原改為 evd68。台灣的對應情境是補習班與國中會考、學測前的自習室。', 'Uses the school rules of "The Summer Classroom" with the pathogen switched to evd68. The Taiwan parallel is the cram school and the study room before the national examinations.', '「夏の教室」の学校ルールを引き継ぎ、病原体を evd68 に替えます。台湾での対応する場面は、学習塾と、全国試験前の自習室です。']) },
    base: { arrivalDay: 5, seed: 14, intel: 45 },
    modifiers: [
      MOD('tested', 'f.tour_tested', { seedMul: 0.4, intel: 10 }, ['全團檢驗，陽性者未隨行。', 'The whole company was tested and positives stayed behind.', '一行全員を検査し、陽性者は同行しなかった。']),
      MOD('shared', 'f.tour_shared', { intel: 10, seedMul: 0.8 }, ['隨行歌迷的人數與航班已提供。', 'Numbers and flights for travelling fans were supplied.', '同行ファンの人数と便名が提供された。']),
      MOD('liaison', 'f.kh_liaison', { intel: 12, delay: 3, twFlag: 'tw.f.ab_bilateral_channel' }, ['調查官隨團，與高雄市衛生局直接合作。', 'An investigation officer travels with the tour and works directly with the Kaohsiung health bureau.', '調査官が同行し、高雄市衛生局と直接協力する。']),
      MOD('adapted', 'f.show_adapted', { seedMul: 0.8, twFlag: 'tw.f.ab_venue_model' }, ['首爾場的換氣與應援棒做法可直接沿用。', 'The Seoul arrangements for ventilation and light sticks can be reused as they stand.', 'ソウル公演の換気とペンライトの方式を、そのまま使える。']),
      MOD('blind', 'f.tour_blind', { seedMul: 1.6, intel: -8 }, ['隨行歌迷沒有任何資訊。', 'Nothing is known about the travelling fans.', '同行ファンについての情報は何もない。']),
      MOD('deferred', 'f.kh_deferred', { intel: -8, delay: -1 }, ['高雄的提問沒有得到回答。', 'Kaohsiung\'s questions went unanswered.', '高雄からの質問に答えは返らなかった。']),
    ],
    variants: [{ id: 'hgev-n', minVar: 2, over: { hosp: 0.008 }, name: L(['漢江腸病毒 N 型（麻痺比例較高）', 'Hangang enterovirus type N (more paralysis)', '漢江エンテロウイルスN型（まひの割合が高い）']) }],
  },
});
