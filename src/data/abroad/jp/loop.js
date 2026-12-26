// Japan 4 — 環状線 / The Loop Line.
// Scattered pneumonia across twenty-three Tokyo wards with nothing in common except a railway. The railway is not the
// answer. An international baseball tournament is three weeks away.
// Fictional: the Capital Loop Line, the dome tournament, and Musashino virus. No real railway or company is named.
import { author, C, L, scenario, caseFile, xTable } from '../shared-a.js';

const { E, END, MOD, events, id } = author('jp', 'loop');

// ---- Act 1: 散発 / Scattered -----------------------------------------------------------------------------------------
E('e01', 1, 'pref', { tags: 'signal governance', major: 1 },
  ['二十三個區，二十三份名冊', 'Twenty-three wards, twenty-three line lists', '二十三区、二十三の名簿'],
  ['東京的二十三個特別區各有自己的保健所。這兩週，九個區各自收到一兩例原因不明的重症肺炎，每一區都覺得是零星個案。都廳的疑似症監測畫面上，九個點排成了一個圓。',
    'Each of Tokyo\'s twenty-three special wards runs its own public health centre. In two weeks nine wards have each had one or two cases of severe pneumonia with no cause found, and each took them for isolated events. On the metropolitan government\'s syndromic screen the nine dots form a circle.',
    '東京の二十三の特別区は、それぞれ自前の保健所を持っています。この二週間、九つの区に原因不明の重症肺炎が一、二例ずつ届きました。どの区も、散発例だと考えています。都庁の疑似症サーベイランスの画面では、九つの点が円を描いています。'],
  [C('joint', ['都召集九區保健所，合併成一份名冊', 'The metropolitan government convenes the nine centres and merges one line list', '都が九区の保健所を集め、名簿を一本にまとめる'], ['各區的課長都很客氣，沒有人想先交出自己的資料', 'Every ward director is courteous. Nobody wants to hand over data first', '各区の課長は皆ていねいだ。先に自分のデータを出したい人はいない'], 'm.coord+6 sim.trace+1 ho.delay+1 f.one_list', { cost: [0, 2] }),
    C('ask', ['請各區自行調查後回報', 'Ask each ward to investigate and report back', '各区に調査と報告を依頼する'], ['九份報告，九種格式，兩週後', 'Nine reports in nine formats, two weeks on', '九通の報告、九通りの様式、二週間後'], 'm.coord+1 seed+30'),
    C('watch', ['繼續觀察', 'Keep watching', '引き続き注視する'], ['圓還在長大', 'The circle goes on growing', '円は大きくなり続ける'], 'seed+60 ho.seed+1 cred-.02')]);

E('e02', 1, 'hc', { tags: 'data workload' },
  ['九種試算表', 'Nine spreadsheets', '九種類の表計算シート'],
  ['九個區的病例調查表欄位都不一樣：有的寫「通勤路線」，有的寫「最近車站」，有的什麼都沒寫。一位區保健所的係長說：「我們的格式用了十二年，換格式要重新教三十個人。」',
    'The nine wards\' investigation forms all have different fields: one says "commuting route", one "nearest station", one neither. A section chief says: "We have used our form for twelve years. Changing it means retraining thirty people."',
    '九区の調査票は、項目がすべて違います。「通勤経路」と書く区、「最寄り駅」と書く区、どちらもない区。ある区の保健所の係長は言います。「この様式は十二年使っています。変えれば三十人に教え直しです」。'],
  [C('core', ['只統一十二個核心欄位，其餘照舊', 'Standardise twelve core fields and leave the rest', '中核の十二項目だけをそろえ、ほかは従来どおりとする'], ['沒有人完全滿意，三天內可以上線', 'Nobody is fully satisfied, and it is live in three days', '誰も完全には満足しない。三日で動き出す'], 'm.coord+4 sim.ascertain+.04 m.front+2 ho.intel+1'),
    C('new', ['全面改用都的新系統', 'Move everyone to the metropolitan system', '全区を都の新システムに切り替える'], ['理想的資料，三週後才有', 'Ideal data, in three weeks', '理想的なデータが、三週間後に手に入る'], 'm.coord-3 m.front+8 sim.ascertain+.02', { cost: [6, 1] }),
    C('retype', ['都廳派人逐份重打', 'Have metropolitan staff retype each form', '都庁の職員が一件ずつ打ち直す'], ['會打錯', 'There will be typing errors', '打ち間違いが出る'], 'm.front+4 sim.ascertain+.01', { cost: [1, 0] })]);

E('e03', 1, 'pref', { tags: 'comms misinformation', urgent: 1 },
  ['「環狀線肺炎」', '"Loop Line pneumonia"', '「環状線肺炎」'],
  ['有人把名冊的內容洩漏給週刊：二十一位病人全都搭首都環狀線通勤。標題是「環狀線肺炎」。鐵路業者的公關部一早就打電話來。問題是，東京有一半的上班族都搭那條線。',
    'Somebody has leaked the line list to a weekly magazine: all twenty-one patients commute on the Capital Loop Line. The headline is "Loop Line pneumonia". The railway\'s public relations office is on the telephone first thing. The difficulty is that half the office workers in Tokyo ride that line.',
    '名簿の中身が週刊誌に漏れました。患者二十一人は全員、首都環状線で通勤している。見出しは「環状線肺炎」です。鉄道事業者の広報が朝一番に電話してきました。困ったことに、東京の勤め人の半分はあの線に乗っています。'],
  [C('honest', ['說明：共同點已知，但乘客的比例本來就高，正在做對照比較', 'Explain: the common factor is known, riders are a large share of everyone anyway, and a comparison is under way', '説明する。共通点は把握しているが、利用者はもともと多く、対照との比較を進めている、と'], ['「對照」這個詞需要解釋三次', 'The word "comparison" needs explaining three times', '「対照」という言葉を三回説明することになる'], 'trust+.03 cred+.02 info-.02'),
    C('deny', ['斷言電車內沒有傳播', 'State that there is no spread on trains', '車内での感染はないと断言する'], ['現在還不能確定', 'It cannot yet be known', 'まだ分かっていないことだ'], 'econ+.004 p(.5){cred-.05 trust-.03}{cred+.01}'),
    C('silent', ['調查中，不予評論', 'Under investigation: no comment', '調査中につきコメントしない'], ['早上的車廂空了兩成，計程車招呼站大排長龍', 'Morning carriages are a fifth emptier and the taxi ranks overflow', '朝の車内は二割空き、タクシー乗り場に長い列ができる'], 'info+.05 econ-.006 trust-.02')]);

E('e04', 1, 'pref', { tags: 'privacy data', major: 1 },
  ['交通卡的紀錄', 'The travel-card records', '交通系ICカードの履歴'],
  ['病人的記憶有限，交通卡的進出站紀錄不會忘。鐵路業者說：有本人同意就可以提供本人的紀錄。至於「同一時段經過同一閘門的其他人」，法務部門的回答是一封很長的信。',
    'Patients remember only so much. A travel card forgets nothing. The railway says that with a patient\'s consent it will hand over that patient\'s records. As for "everyone else who passed the same gate in the same period", the legal department answers with a very long letter.',
    '患者の記憶には限りがありますが、交通系ICカードの入出場記録は忘れません。鉄道事業者は、本人の同意があれば本人分は提供すると言います。「同じ時間帯に同じ改札を通ったほかの人」については、法務部門から長い手紙が返ってきました。'],
  [C('consent', ['只取得同意病人的紀錄，用來比對時間與車站', 'Take consenting patients\' records only and compare times and stations', '同意した患者の履歴だけを受け取り、時刻と駅を突き合わせる'], ['二十一人裡有十八人同意', 'Eighteen of twenty-one agree', '二十一人のうち十八人が同意した'], 'sim.trace+1 trust+.02 ho.intel+1 f.card_consent'),
    C('bulk', ['依感染症法要求提供同時段所有乘客的紀錄', 'Demand all riders\' records for those periods under the infectious diseases law', '感染症法に基づき、同時間帯の全利用者の履歴を求める'], ['一天四十萬人次，沒有人知道該怎麼通知他們', 'Four hundred thousand journeys a day, and nobody knows how to notify them', '一日四十万件。その人たちにどう知らせるのか、誰にも分からない'], 'trust-.04 m.request-6 m.front+6 info+.03 f.card_bulk', { cost: [0, 3] }),
    C('memory', ['不用，靠訪談', 'Do without and rely on interviews', '使わず、聞き取りに頼る'], ['「上上週二你在哪裡？」', '"Where were you on Tuesday a fortnight ago?"', '「先々週の火曜、どこにいましたか」'], 'seed+20')]);

E('e05', 1, 'pref', { tags: 'economy movement' },
  ['早上八點十四分', 'Eight fourteen in the morning', '午前八時十四分'],
  ['尖峰時段的乘車率是百分之一百七十。知事可以呼籲企業採行錯峰通勤與遠距工作。經濟團體的回覆很快：願意配合，但請告訴我們理由和期限。兩樣你都還沒有。',
    'At the peak the trains run at 170 per cent of capacity. The governor can appeal to companies for staggered hours and remote work. The business federations answer quickly: they will cooperate, given a reason and an end date. You have neither yet.',
    'ピーク時の乗車率は百七十％。知事は企業に時差出勤とテレワークを呼びかけることができます。経済団体の返事は早いものでした。協力します。ただ、理由と期限を示してください。あなたはまだ、どちらも持っていません。'],
  [C('two', ['請求兩週，明說「原因未明，先降低密度」', 'Ask for two weeks and say plainly: cause unknown, density first', '二週間をお願いし、「原因は不明、まず混雑を下げる」と率直に言う'], ['大企業做得到，中小企業看老闆', 'Large firms can. Small ones depend on the boss', '大企業はできる。中小企業は社長しだい'], 'npi:work:1:14 econ-.006 m.request+3 fat+.01 ho.seed-1'),
    C('wait', ['等找到原因再請求', 'Wait until the cause is found', '原因が分かってからお願いする'], ['請求的次數有限，要省著用', 'Requests are a limited resource. Save them', '「お願い」は使える回数が限られる。温存する'], 'm.request+2 seed+25'),
    C('strong', ['請求一個月，並點名尖峰時段', 'Ask for a month and name the peak hours', '一か月をお願いし、ピークの時間帯を名指しする'], ['第三週，車廂又滿了', 'By the third week the carriages are full again', '三週目には車内がまた混んでいる'], 'npi:work:2:30 econ-.014 m.request-5 fat+.04')]);

E('e06', 1, 'dmat', { tags: 'hospital emergency' },
  ['第五家醫院', 'The fifth hospital', '五つ目の病院'],
  ['一位發燒、血氧偏低的病人在救護車上等了五十分鐘，被四家醫院婉拒。上週有一位急診醫師被感染，各院都怕。東京有協調急救收治的規則，但沒有人想當收下「環狀線肺炎」的那一家。',
    'A patient with fever and low oxygen waits fifty minutes in an ambulance while four hospitals decline. An emergency doctor was infected last week and every hospital is afraid. Tokyo has rules for coordinating emergency admissions. Nobody wants to be the hospital that takes "Loop Line pneumonia".',
    '発熱し、酸素の値が低い患者が、救急車の中で五十分待ちました。四つの病院に断られています。先週、救急医が一人感染し、どの病院も怖がっています。東京には救急の受け入れを調整するルールがあります。それでも、「環状線肺炎」を受ける病院になりたいところはありません。'],
  [C('rota', ['指定輪值醫院並給付空床與防護裝備費用', 'Designate a rota of hospitals and pay for held beds and protective equipment', '輪番の病院を指定し、空床と防護具の費用を支払う'], ['輪到的那一天，院長會親自到急診站著', 'On its day each director stands in the emergency room in person', '当番の日、院長は自ら救急外来に立つ'], 'sim.care+1 sim.ipc+1 m.coord+4 trust+.02', { cost: [12, 1] }),
    C('public', ['全部送都立醫院', 'Send them all to the metropolitan hospitals', 'すべて都立病院に搬送する'], ['三週後都立醫院的一般急診停了', 'Three weeks on, the metropolitan hospitals stop ordinary emergencies', '三週間後、都立病院の一般救急が止まる'], 'sim.care+1 m.front+8'),
    C('leave', ['照現行規則', 'Use the existing rules', '現行のルールで運用する'], ['下一輛救護車等了七十分鐘', 'The next ambulance waits seventy minutes', '次の救急車は七十分待った'], 'trust-.04 conf-.03 seed+10')]);

E('e07', 1, 'jihs', { tags: 'science method' },
  ['沒有假說的訪談', 'Interviewing without a hypothesis', '仮説なしの聞き取り'],
  ['實地疫學專家提議做「撈網式」訪談：不帶預設，請病人把發病前一週從起床到睡覺的每件事講一遍，一位病人要兩個小時。區保健所的人說，我們連標準問卷都問不完。',
    'The field epidemiologists propose a trawling interview: no assumptions, each patient talks through every day of the week before onset from waking to sleeping, two hours a patient. The ward staff say they cannot even get through the standard questionnaire.',
    '実地疫学の専門家は、仮説を置かない網羅的な聞き取りを提案します。発症前の一週間を、起きてから寝るまで順に話してもらう。患者一人に二時間です。区の保健所は、標準の質問票すら回り切らないと言います。'],
  [C('trawl', ['先對十位病人做，JIHS 與都的人員負責', 'Do ten patients first, with JIHS and metropolitan staff', 'まず患者十人に実施する。担当はJIHSと都の職員'], ['二十小時的錄音，只為了找一件大家都沒想到要問的事', 'Twenty hours of recordings to find the one thing nobody thought to ask', '二十時間の録音。誰も聞こうと思わなかった一つを探すために'], 'sim.trace+1 cred+.02 ho.delay+1 f.trawled', { cost: [2, 0] }),
    C('form', ['在標準問卷加十個問題', 'Add ten questions to the standard questionnaire', '標準の質問票に十問追加する'], ['你只會得到你問的東西', 'You get answers only to what you asked', '返ってくるのは、聞いたことへの答えだけ'], 'm.front+3 sim.trace+0.5'),
    C('rail', ['集中調查車廂與車站', 'Concentrate on carriages and stations', '車両と駅に絞って調べる'], ['方向明確', 'A clear direction', '方向ははっきりしている'], 'seed+30 ho.seed+1 f.rail_anchored')]);

// ---- Act 2: 喫煙所 / The smoking rooms -------------------------------------------------------------------------------
E('e08', 2, 'pref', { tags: 'source control', urgent: 1, major: 1 },
  ['六坪、十四個人', 'Twenty square metres and fourteen people', '二十平方メートルに十四人'],
  ['答案出來了：病人裡七成八是吸菸者，一般成人是一成七。感染發生在轉乘站內外的密閉吸菸室：口罩拿下、空間狹小、大家面對面。這些吸菸室分屬鐵路業者、區公所與大樓業主。關掉的話，吸菸的人會回到路上，而多數的區有路上吸菸罰則。',
    'There is an answer. Seventy-eight per cent of patients smoke, against seventeen per cent of adults. Infection is happening in the enclosed smoking rooms in and around interchange stations: masks off, little space, face to face. The rooms belong variously to the railway, the wards and building owners. Close them and smokers go back to the pavement, where most wards fine smoking in the street.',
    '答えが出ました。患者の七十八％が喫煙者で、成人全体では十七％です。感染が起きているのは、乗換駅の内外にある密閉型の喫煙所。マスクを外し、狭く、向かい合う場所です。喫煙所の持ち主は、鉄道事業者、区、ビルのオーナーとさまざまです。閉めれば喫煙者は路上に戻りますが、多くの区には路上喫煙の過料があります。'],
  [C('open', ['關閉密閉式吸菸室，同時請各區暫設開放式指定吸菸區', 'Close the enclosed rooms and ask wards to set up open-air designated areas at the same time', '密閉型の喫煙所を閉じ、同時に各区に開放型の指定喫煙場所を仮設してもらう'], ['有的區長說：我們花了十年才把菸趕進室內', 'A ward mayor says: it took us ten years to get smoking indoors', 'ある区長は言う。喫煙を屋内に入れるのに十年かかったんです'], 'sim.source+2 m.coord+3 m.request+4 ho.seed-2 ho.delay+1 f.rooms_closed', { cost: [4, 2] }),
    C('cap', ['不關，限制每間三人並加強換氣', 'Keep them open, cap each at three people and raise ventilation', '閉めずに、一か所三人までとし換気を強める'], ['門外排了十一個人，沒有人管得住隊伍', 'Eleven queue outside and nobody polices the queue', '外に十一人並ぶ。列を仕切る人はいない'], 'sim.source+1 seed+15'),
    C('shut', ['全部關閉，不設替代', 'Close everything with no alternative', 'すべて閉じ、代わりは設けない'], ['三天後，雜居大樓的逃生梯變成了吸菸室', 'Three days later the fire stairs of mixed-use buildings are the smoking rooms', '三日後、雑居ビルの非常階段が喫煙所になっている'], 'sim.source+1 m.request-6 seed+20 trust-.02 f.rooms_closed')]);

E('e09', 2, 'pref', { tags: 'stigma comms' },
  ['吸菸的同事', 'The colleague who smokes', 'たばこを吸う同僚'],
  ['消息公布後，有公司要求吸菸的員工在家上班，有餐廳貼出「吸菸者謝絕入內」。一位病人在訪談裡說：「我本來要跟你們講吸菸室的事，後來看到新聞就不敢講了。」',
    'After the announcement some companies tell staff who smoke to work from home, and a restaurant puts up "no smokers". A patient says in interview: "I was going to tell you about the smoking room. Then I saw the news and did not dare."',
    '公表のあと、喫煙する社員に在宅勤務を命じる会社や、「喫煙者お断り」を貼る飲食店が出ました。ある患者は聞き取りでこう言いました。「喫煙所のことを話すつもりでした。でもニュースを見て、言えなくなりました」。'],
  [C('place', ['把訊息改成「場所」：危險的是狹小密閉、拿下口罩的空間，不是哪一種人', 'Recast the message as a place: the risk is a small closed room with masks off, not a kind of person', '伝え方を「場所」に変える。危ないのは、狭く閉じた、マスクを外す空間であって、どんな人かではない'], ['同樣的條件，更衣室和休息室也符合', 'Changing rooms and rest rooms meet the same description', '同じ条件は、更衣室にも休憩室にも当てはまる'], 'trust+.03 sim.ascertain+.05 info-.03 m.request+3 f.place_frame'),
    C('quit', ['順勢推動戒菸', 'Use the moment to promote quitting', 'この機に禁煙を呼びかける'], ['出發點是好的；病人更不肯說了', 'Well meant. Patients say even less', '善意ではある。患者はますます話さなくなる'], 'sim.ascertain-.05 trust-.02 info+.02'),
    C('leave', ['不回應', 'Say nothing', '反応しない'], ['訪談的拒答率從一成升到四成', 'Refusals in interview go from one in ten to four in ten', '聞き取りの回答拒否が一割から四割に増える'], 'sim.ascertain-.08 sim.trace-1 info+.04')]);

E('e10', 2, 'hc', { tags: 'businesses inspection' },
  ['雜居大樓的四千個房間', 'Four thousand rooms in mixed-use buildings', '雑居ビルの四千の部屋'],
  ['車站的吸菸室只是一部分。依健康增進法，辦公大樓有吸菸專用室，小型酒吧可以申報為可吸菸店，全都內約四千處。區保健所的環境衛生監視員每區平均六人。',
    'Station rooms are only part of it. Under the Health Promotion Act office buildings have dedicated smoking rooms and small bars may register as premises where smoking is allowed: about four thousand places across the wards. Each ward health centre has on average six environmental health inspectors.',
    '駅の喫煙所は一部にすぎません。健康増進法のもと、オフィスビルには喫煙専用室があり、小さなバーは喫煙可能店として届け出ることができます。区部全体で約四千か所。区の保健所の環境衛生監視員は、一区あたり平均六人です。'],
  [C('assoc', ['透過大樓管理業與餐飲公會發自我檢核表，抽查一成', 'Send a self-check sheet through the building-management and restaurant associations and inspect a tenth', 'ビル管理業と飲食業の団体を通じて自己点検表を配り、一割を抜き打ちで確認する'], ['回收率六成，其中有人把二氧化碳濃度也量了', 'Sixty per cent return it, and some have measured carbon dioxide as well', '回収率は六割。二酸化炭素の濃度まで測ってきた店もある'], 'sim.source+1 m.request+4 m.front+3', { cost: [2, 0] }),
    C('all', ['全部實地檢查', 'Inspect every one', 'すべて立ち入りで確認する'], ['需要十一週', 'It takes eleven weeks', '十一週間かかる'], 'm.front+12 sim.source+1'),
    C('notice', ['發一紙通知', 'Issue a notice', '通知を一本出す'], ['通知寄到了大樓管理室的信箱', 'The notice reaches the building manager\'s pigeonhole', '通知はビルの管理室の郵便受けに届いた'], 'seed+20')]);

E('e11', 2, 'pref', { tags: 'testing workers economy' },
  ['不敢驗的上班族', 'The office worker who dare not test', '検査を受けられない会社員'],
  ['車站前的免費檢驗站很冷清。訪談裡有人說：驗到陽性要休十天，客戶是我一個人在跑；有人說：課長說「不要給公司添麻煩」。傷病津貼只有薪水的三分之二，而且派遣員工常常領不到。',
    'The free testing booth outside the station is quiet. In interviews one man says a positive means ten days off, and his clients are his alone. Another says his section chief told him not to cause the company trouble. Sickness benefit is two thirds of pay, and agency workers often do not get it.',
    '駅前の無料検査所は閑散としています。聞き取りでは、陽性なら十日休むことになる、取引先は自分一人で回している、という声。課長に「会社に迷惑をかけるな」と言われた、という声。傷病手当金は給与の三分の二で、派遣で働く人は受け取れないことも少なくありません。'],
  [C('pledge', ['與經濟團體發表共同宣言：陽性者有薪休養、不影響考績', 'Issue a joint declaration with the business federations: paid rest for positives and no effect on appraisal', '経済団体と共同で宣言する。陽性者は有給で療養、人事評価に影響させない'], ['宣言沒有罰則，但有三百家企業的名字', 'The declaration has no penalties. It has three hundred company names', '宣言に罰則はない。三百社の名前はある'], 'sim.ascertain+.08 trust+.03 m.request+5 econ-.003 ho.seed-1', { cost: [0, 2] }),
    C('top', ['由都補足派遣與打工者的差額', 'The metropolitan government tops up agency and part-time workers', '派遣やアルバイトで働く人の差額を都が補う'], ['申請書四頁，要附雇主證明', 'A four-page form with an employer\'s certificate', '申請書は四ページ。雇用主の証明が要る'], 'sim.ascertain+.05 trust+.02', { cost: [14, 0] }),
    C('none', ['檢驗站繼續開著', 'Keep the booth open and leave it there', '検査所はそのまま開けておく'], ['一天十一個人', 'Eleven people a day', '一日十一人'], 'ho.intel-1 seed+25')]);

E('e12', 2, 'hc', { tags: 'nightlife trust', major: 1 },
  ['深夜的那條街', 'The street that stays up', '夜の街'],
  ['鬧區的小酒吧與深夜餐飲店陸續出現病例。店家不願提供客人名單，客人也不願說自己去過。區公所有兩條路：公布店名，或是和商店會坐下來談。',
    'Cases are appearing in the small bars and late restaurants of the entertainment district. Owners will not give customer lists and customers will not say where they have been. The ward has two courses: publish the names of premises, or sit down with the traders association.',
    '繁華街の小さなバーや深夜営業の飲食店で、患者が続いています。店は客の名簿を出したがらず、客は行ったことを話したがりません。区には二つの道があります。店名を公表するか、商店会と膝を交えて話すか。'],
  [C('table', ['和商店會訂約定：不公布店名，換取店員定期檢驗與如實配合調查', 'Agree with the association: no names published, in return for regular staff testing and honest cooperation', '商店会と取り決める。店名は公表しない。その代わり従業員は定期的に検査を受け、調査に正直に協力する'], ['區長親自去了三次，第三次有人泡茶給他', 'The ward mayor goes three times. On the third somebody makes him tea', '区長が自ら三度足を運んだ。三度目に、お茶が出た'], 'sim.trace+2 sim.ascertain+.06 trust+.03 m.request+5 ho.seed-1 f.street_pact', { cost: [3, 1] }),
    C('name', ['公布發生群聚的店名', 'Publish the names of premises with clusters', 'クラスターが出た店の名前を公表する'], ['那條街從此沒有人接保健所的電話', 'After that nobody in the street answers the health centre', 'それ以来、あの通りで保健所の電話に出る人はいない'], 'sim.trace-2 sim.ascertain-.08 trust-.03 info+.03 m.request-6 f.street_named'),
    C('close', ['請求整區深夜停業', 'Ask the whole district to close at night', '地区全体に深夜の休業を要請する'], ['客人換到隔壁區', 'The customers move to the next ward', '客は隣の区に移る'], 'econ-.01 npi:gatherings:2:21 seed+10 fat+.02')]);

E('e13', 2, 'caicm', { tags: 'law governance', major: 1 },
  ['東京要不要適用重點措施', 'Priority measures for Tokyo', '東京に重点措置を適用するか'],
  ['知事正式請求適用蔓延防止等重點措施。統括廳內部意見分歧：來源已經找到，關吸菸室比縮短營業時間有效；但不適用的話，知事對不配合的業者沒有任何後手。三週後，巨蛋有一場國際棒球賽。',
    'The governor formally requests priority measures. The cabinet agency is divided: the source has been found, and closing smoking rooms does more than shortening restaurant hours. Yet without the measures the governor has nothing in reserve for operators who refuse. In three weeks there is an international baseball tournament at the dome.',
    '知事が、まん延防止等重点措置の適用を正式に要請しました。統括庁の中で意見が割れています。感染源は分かっており、時短より喫煙所の閉鎖のほうが効く。一方、適用しなければ、応じない事業者に対して知事には次の手がありません。三週間後、ドームで国際野球大会が開かれます。'],
  [C('narrow', ['適用，但措施限於密閉吸菸設施與深夜營業', 'Apply them, limited to enclosed smoking facilities and late-night trading', '適用する。ただし措置は密閉型の喫煙施設と深夜営業に限る'], ['法條的用語沒有「吸菸室」，要靠基本對處方針寫明', 'The statute has no word for "smoking room". The basic response policy must spell it out', '条文に「喫煙所」という言葉はない。基本的対処方針で明記する'], 'sim.source+1 m.coord+5 econ-.005 m.request+2 ho.seed-1 f.juten', { cost: [10, 3] }),
    C('broad', ['適用，餐飲店全面縮短營業時間', 'Apply them with shortened hours for all restaurants', '適用し、飲食店に一律の時短を要請する'], ['熟悉的做法，打不到重點', 'A familiar measure aimed beside the target', '慣れた手法。的は外れている'], 'post:.35:28 econ-.02 fat+.04 m.request-4 sim.theatre+1 f.juten', { cost: [30, 3] }),
    C('no', ['不適用，由都自行處理', 'Do not apply them; leave it to the metropolitan government', '適用せず、都の対応に委ねる'], ['知事在記者會上說：我們被留在原地', 'At his press conference the governor says Tokyo has been left to itself', '知事は会見で言った。東京は置いていかれた'], 'm.coord-8 econ+.004 seed+25')]);

E('e14', 2, 'pref', { tags: 'coordination commuters' },
  ['一都三縣', 'One metropolis, three prefectures', '一都三県'],
  ['每天有兩百九十萬人從埼玉、千葉、神奈川進入東京上班。三位鄰縣知事的想法不一：一位想聯合發聲，一位說病例都在東京，一位正在選舉。',
    'Two million nine hundred thousand people come into Tokyo to work each day from Saitama, Chiba and Kanagawa. The three neighbouring governors differ: one wants a joint statement, one says the cases are all in Tokyo, one is in the middle of an election.',
    '埼玉、千葉、神奈川から、毎日二百九十万人が東京に通勤しています。三県の知事の考えはそろいません。共同で発信したい人、患者は東京にしかいないと言う人、選挙の最中の人。'],
  [C('four', ['花一週協調，四位知事共同請求、共用一份吸菸設施清單', 'Spend a week on it: four governors, one request and one shared list of smoking facilities', '一週間かけて調整し、四知事の共同要請と、喫煙施設の共通リストを作る'], ['共同記者會的座位順序談了兩天', 'The seating at the joint press conference takes two days to agree', '共同会見の席順を決めるのに二日かかった'], 'm.coord+8 m.request+5 sim.source+1 ho.seed-1', { cost: [0, 3] }),
    C('alone', ['東京先做，請三縣參考', 'Tokyo goes first and invites the others to follow', '東京が先に動き、三県には参考にしてもらう'], ['快；轉乘站的另一端沒有人管', 'Quick. Nobody is managing the far end of the interchange', '早い。乗換駅の向こう側は、誰も見ていない'], 'm.coord-2 seed+20'),
    C('centre', ['請中央出面協調', 'Ask the centre to coordinate', '国に調整を頼む'], ['中央說：這是地方自治', 'The centre says this is a matter of local autonomy', '国は言う。これは地方自治の問題です'], 'm.coord+1 seed+10', { cost: [0, 1] })]);

// ---- Act 3: 首都圏 / The capital region ------------------------------------------------------------------------------
E('e15', 3, 'dmat', { tags: 'hospital beds' },
  ['商務旅館的第四層', 'The fourth floor of a business hotel', 'ビジネスホテルの四階'],
  ['住院協調本部想租下車站前的商務旅館收治輕症。旅館願意，條件是不要用四樓，因為老員工說那一層「會出來」。DMAT 的後勤人員看了平面圖：四樓的排氣管線確實接錯了，房間的味道會跑到走廊。',
    'The admissions coordination centre wants to lease a business hotel by the station for mild cases. The hotel agrees, on condition that the fourth floor is not used, because long-serving staff say that floor "has visitors". A DMAT logistician reads the plans: the exhaust ducting on the fourth floor is indeed connected wrongly, and room air escapes into the corridor.',
    '入院調整本部は、駅前のビジネスホテルを軽症者用に借り上げたいと考えています。ホテルは了承しましたが、四階は使わないでほしいとのこと。古い従業員が、あの階は「出る」と言うからです。DMATのロジ担当が図面を見ました。四階の排気ダクトは確かに接続が誤っていて、客室の空気が廊下に漏れます。'],
  [C('fix', ['租下全館，四樓先修管線再啟用', 'Lease the whole building and repair the ducting before opening the fourth floor', '全館を借り、四階はダクトを直してから使う'], ['老員工後來說，修好之後就沒有再出來了', 'The old hands say that after the repair nobody visited again', '直してからは出なくなった、と古い従業員は言う'], 'sim.care+1 sim.quarantine_fix+1 sim.ipc+1 m.front-3 trust+.02', { cost: [12, 0] }),
    C('skip', ['租下，但不用四樓', 'Lease it and leave the fourth floor empty', '借りるが、四階は使わない'], ['少了三十二間房', 'Thirty-two rooms fewer', '三十二室少なくなる'], 'sim.care+1 sim.quarantine_fix+1', { cost: [10, 0] }),
    C('home', ['輕症居家療養', 'Mild cases recover at home', '軽症者は自宅療養とする'], ['東京的單身套房平均六坪', 'The average Tokyo studio is twenty square metres', '東京のワンルームは平均二十平方メートル'], 'm.front+6 seed+25 trust-.02')]);

E('e16', 3, 'hc', { tags: 'data workload' },
  ['傳真機沒紙了', 'The fax machine is out of paper', 'ファクスの用紙が切れた'],
  ['區保健所一天收到四百張手寫發生屆，傳真機排紙匣滿到地上。線上通報系統存在，但診所醫師說輸入一筆要十五分鐘。有保健所請了十位臨時人員，專門把傳真打進電腦。',
    'A ward health centre receives four hundred handwritten notifications a day and the fax tray overflows on to the floor. An online system exists, but clinic doctors say one entry takes fifteen minutes. One centre has hired ten temporary staff solely to type faxes into a computer.',
    '区の保健所には、手書きの発生届が一日四百枚届き、ファクスの排紙トレーから床にあふれています。オンラインの届出システムはありますが、診療所の医師は、一件の入力に十五分かかると言います。ある保健所は臨時職員を十人雇い、ファクスの打ち込みだけを任せています。'],
  [C('slim', ['把線上必填欄位減到七項，傳真照收', 'Cut the mandatory online fields to seven and keep accepting faxes', 'オンラインの必須項目を七つに減らし、ファクスも受け付ける'], ['七項裡沒有「吸菸」，要另外問', 'Smoking is not among the seven. It must be asked separately', '七項目に「喫煙」は入っていない。別に尋ねる必要がある'], 'm.front-8 sim.ascertain+.04 ho.intel+1', { cost: [2, 0] }),
    C('ban', ['停收傳真，一律線上', 'Stop accepting faxes: online only', 'ファクスの受付をやめ、オンラインに一本化する'], ['有些診所乾脆不報了', 'Some clinics simply stop reporting', '届出そのものをやめる診療所が出る'], 'sim.ascertain-.06 m.front-4 m.request-4'),
    C('typists', ['繼續加聘打字人員', 'Hire more typists', '打ち込みの要員を増やす'], ['資料晚三天進系統', 'Data reach the system three days late', 'データがシステムに入るのは三日後'], 'm.front-4 sim.ascertain+.01', { cost: [5, 0] })]);

E('e17', 3, 'city', { tags: 'workers equity konbini' },
  ['便利商店的大夜班', 'The night shift at the convenience store', 'コンビニの深夜シフト'],
  ['城市停不下來的地方，便利商店也沒有停。深夜班多半是留學生，一個人顧店，店後面的休息室兼更衣室只有一坪半。有位留學生發燒三天仍在上班，他說每週工作時數有上限，少排一班房租就不夠。',
    'Where the city cannot stop, the convenience stores have not stopped either. Night shifts are worked largely by international students, alone in the shop, with a back room for rest and changing of five square metres. One student has worked three days with a fever. His weekly hours are capped by his visa, he says, and one shift fewer means no rent.',
    '街が止まれない場所では、コンビニも止まっていません。深夜のシフトに入るのは多くが留学生で、店番は一人。奥の休憩室は更衣室を兼ね、広さは五平方メートルです。三日間、熱を出したまま働いていた留学生がいます。就労時間には上限があり、一回休めば家賃が払えない、と彼は言います。'],
  [C('fund', ['多語諮詢窗口，並把休養補助擴及留學生打工者', 'Open a multilingual desk and extend the rest allowance to working students', '多言語の相談窓口を設け、療養の補助を留学生アルバイトにも広げる'], ['日本語學校的老師幫忙填了兩百份申請書', 'Teachers at the language schools help fill in two hundred forms', '日本語学校の教員が、申請書二百件の記入を手伝った'], 'trust+.03 sim.ascertain+.05 ho.seed-1', { cost: [5, 0] }),
    C('chain', ['請連鎖總部要求加盟店讓有症狀者停班', 'Ask the chains\' head offices to tell franchisees to stand down symptomatic staff', 'チェーン本部から加盟店に、症状のある従業員を休ませるよう求めてもらう'], ['加盟店主自己頂了四天夜班', 'The franchise owner covers four nights himself', '加盟店のオーナーが自分で四晩、夜勤に入った'], 'm.request+2 sim.ascertain+.02'),
    C('none', ['不屬於本次對策範圍', 'Outside the scope of this response', '今回の対策の範囲外とする'], ['那家店一晚有四百位客人', 'Four hundred customers pass through that shop in a night', 'その店には一晩に四百人の客が来る'], 'seed+25 trust-.02')]);

E('e18', 3, 'city', { tags: 'elderly care testing' },
  ['搭電車上班的照服員', 'Care workers who commute by train', '電車で通う介護職員'],
  ['多摩地區的高齡者設施還沒有病例，但照服員多數從二十三區搭電車通勤，其中吸菸的比例不低。設施想每週替職員檢驗，檢驗費用誰出，介護保險與醫療保險都說不是自己。',
    'Care homes in the Tama area have had no cases, but most of their staff commute by train from the wards and a fair number smoke. The homes want weekly tests for staff. Long-term care insurance and health insurance each say the cost is not theirs.',
    '多摩地域の高齢者施設にはまだ患者が出ていません。ただ、介護職員の多くは二十三区から電車で通っていて、喫煙する人も少なくありません。施設は職員を毎週検査したいと考えています。費用について、介護保険も医療保険も、うちではないと言います。'],
  [C('pay', ['由都編列預算，每週檢驗並提供休息室換氣改善補助', 'The metropolitan government budgets for weekly tests and a grant to ventilate staff rooms', '都が予算を組み、毎週の検査と、休憩室の換気改善の補助を行う'], ['職員休息室和吸菸室，是同一種房間', 'A staff rest room and a smoking room are the same kind of room', '職員の休憩室と喫煙所は、同じ種類の部屋だ'], 'sim.ipc+2 trust+.02', { cost: [9, 0] }),
    C('ask', ['請設施自行安排', 'Ask the homes to arrange it', '施設に自主的な対応を求める'], ['大型法人做了，小型的沒有', 'The large operators do. The small ones do not', '大きな法人はやった。小さな施設はやっていない'], 'sim.ipc+0.5 seed+8'),
    C('visit', ['改為禁止家屬會面', 'Ban family visits instead', '代わりに家族の面会を禁止する'], ['病毒不是跟著家屬進來的', 'The virus is not coming in with the families', 'ウイルスは家族と一緒に入ってくるのではない'], 'sim.theatre+1 trust-.03 fat+.02')]);

E('e19', 3, 'pref', { tags: 'misinformation theatre' },
  ['吊環', 'The hand straps', 'つり革'],
  ['儘管原因已經公布，「摸吊環會被傳染」仍然流傳。乘客戴著手套搭車，鐵路業者想每晚對全車吊環做消毒並拍成影片。專家說吊環不是問題，車窗打開才有用，但梅雨季開窗，乘客會抱怨。',
    'The cause has been announced, and "you catch it from the hand straps" still circulates. Passengers ride in gloves. The railway wants to disinfect every strap each night and film it. The experts say straps are not the problem and open windows are what help. In the rainy season passengers complain about open windows.',
    '原因は公表されたのに、「つり革でうつる」という話は消えません。乗客は手袋をして乗っています。鉄道事業者は、毎晩すべてのつり革を消毒し、その様子を動画にしたいと言います。専門家によれば、つり革は問題ではなく、効くのは窓開けです。ただ、梅雨の時期に窓を開ければ、乗客から苦情が来ます。'],
  [C('air', ['與業者合作：公布各車型的換氣次數，尖峰時段開窗十公分', 'Work with the railway: publish air changes for each type of carriage and open windows ten centimetres at the peak', '事業者と協力し、車種ごとの換気回数を公表して、ピーク時は窓を十センチ開ける'], ['靠窗的座位會濕一點', 'The window seats get a little wet', '窓際の席は少しぬれる'], 'trust+.03 info-.04 cred+.02 sim.source+0.5'),
    C('wipe', ['支持吊環消毒並協助宣傳', 'Back the strap disinfection and help publicise it', 'つり革の消毒を支持し、広報に協力する'], ['影片很好看', 'The film looks very good', '動画はよくできている'], 'sim.theatre+2 trust+.01 info+.02 cred-.02', { cost: [2, 0] }),
    C('leave', ['那是業者的事', 'That is the operator\'s business', 'それは事業者の判断とする'], ['手套賣到缺貨', 'Gloves sell out', '手袋が品切れになる'], 'info+.03')]);

E('e20', 3, 'pref', { tags: 'us-base coordination', major: 1 },
  ['基地外的居酒屋', 'The izakaya outside the base', '基地の外の居酒屋'],
  ['多摩西部一座美軍基地周邊的餐飲店出現群聚，客人包含基地人員。依地位協定，美軍人員經基地入境不適用日本的檢疫；傳染病資訊則有基地醫療機關與當地保健所互相通報的約定。保健所長說，那個約定平常用到的機會很少，窗口換過人。',
    'A cluster appears in restaurants near a United States base in western Tama, and the customers include base personnel. Under the status of forces agreement personnel entering through a base are outside Japanese quarantine. For infectious diseases there is an arrangement for base medical authorities and the local health centre to inform each other. The centre\'s director says it is rarely used and the contact has changed.',
    '多摩西部の米軍基地周辺の飲食店でクラスターが出ました。客には基地の関係者も含まれます。地位協定のもと、基地から入国する米軍関係者に日本の検疫は適用されません。感染症の情報については、基地の医療機関と地元の保健所が互いに通報する取り決めがあります。保健所長によれば、ふだん使う機会は少なく、担当者も替わっています。'],
  [C('joint', ['依約定重啟窗口，交換病例資訊，並與基地公共衛生部門共同追蹤接觸者', 'Reopen the channel under the arrangement, exchange case information and trace contacts jointly with base public health', '取り決めに基づいて窓口を開き直し、症例情報を交換して、基地の公衆衛生部門と共同で接触者を追う'], ['第一次會議有口譯，第二次雙方直接用店家的平面圖溝通', 'The first meeting has an interpreter. At the second both sides work from the restaurant floor plan', '一回目の会議には通訳がついた。二回目は、双方が店の見取り図で直接やり取りした'], 'm.coord+5 sim.trace+1 m.share+6 ho.intel+1 trust+.02 f.base_channel', { cost: [0, 2] }),
    C('local', ['只處理基地外的日本籍接觸者', 'Deal only with Japanese contacts outside the base', '基地の外の日本人接触者だけに対応する'], ['名單的一半是空白', 'Half the list is blank', '名簿の半分は空欄のまま'], 'sim.trace-1 seed+15'),
    C('public', ['公開要求基地提供資訊', 'Demand information from the base in public', '基地に情報提供を公開の場で求める'], ['新聞很大，資訊沒有變多', 'A large headline and no more information', '大きく報じられる。情報は増えない'], 'm.coord-4 info+.03 trust+.01')]);

E('e21', 3, 'mhlw', { tags: 'science data-sharing' },
  ['一份很好寫的論文', 'A paper that writes itself', '書きやすい論文'],
  ['「吸菸室」的發現很漂亮，JIHS 與都的團隊都想發表。韓國、台灣、新加坡的對口單位都有類似的密閉吸菸設施，來信詢問細節：空間大小、換氣量、停留時間。',
    'The smoking-room finding is elegant and both JIHS and the metropolitan team want to publish. Counterparts in Korea, Taiwan and Singapore have similar enclosed smoking facilities and write to ask for the detail: room size, ventilation, time spent inside.',
    '「喫煙所」の発見はきれいな結果で、JIHSも都のチームも論文にしたいと考えています。韓国、台湾、シンガポールの担当機関にも似た密閉型の喫煙施設があり、詳細を問い合わせてきました。広さ、換気量、滞在時間。'],
  [C('brief', ['先發技術通報給各國，論文之後再寫', 'Send a technical brief to counterparts now and write the paper afterwards', 'まず各国に技術的な速報を送り、論文はあとで書く'], ['期刊編輯說這不影響投稿', 'The journal editor says it does not affect submission', '学術誌の編集者は、投稿には影響しないと言う'], 'm.share+12 ho.intel+3 sol+.03 cred+.02 f.brief_sent'),
    C('preprint', ['發預印本', 'Post a preprint', 'プレプリントを公開する'], ['兩週後', 'In two weeks', '二週間後'], 'm.share+6 ho.intel+1 cred+.01'),
    C('journal', ['等正式刊出', 'Wait for publication', '正式な掲載を待つ'], ['三個月後', 'In three months', '三か月後'], 'm.share-8 ho.intel-2 cred-.02')]);

// ---- Act 4: 国際大会 / The tournament --------------------------------------------------------------------------------
E('e22', 4, 'pref', { tags: 'mass-gathering economy festival', urgent: 1, major: 1 },
  ['巨蛋的四萬五千個座位', 'Forty-five thousand seats in the dome', 'ドームの四万五千席'],
  ['亞洲棒球邀請賽下週在巨蛋開打，四國六天。台灣隊帶來三千名球迷，還有整團的應援團與喇叭。巨蛋是室內場館，場內有十一處吸菸室。主辦單位說門票已經售完，退票要賠四十億日圓。',
    'The Asian baseball invitational opens at the dome next week: four nations over six days. The team from Taiwan brings three thousand supporters, a full cheering squad and its trumpets. The dome is an indoor arena with eleven smoking rooms. The organisers say every ticket is sold and refunds would cost four billion yen.',
    'アジア野球招待大会が来週、ドームで開幕します。四か国、六日間。台湾チームには三千人の応援団と、チアとトランペットの一団がついてきます。ドームは屋内で、場内に喫煙所が十一か所あります。主催者は、チケットは完売、払い戻せば四十億円の損失だと言います。'],
  [C('adapt', ['照常舉行：關閉場內吸菸室、開最大換氣、增設戶外休息區，應援照舊', 'Play on: close the smoking rooms, run ventilation at maximum, add outdoor rest areas, and let the cheering go ahead', '開催する。場内の喫煙所を閉じ、換気を最大にし、屋外の休憩所を増やす。応援はそのまま'], ['台灣應援團的喇叭在三壘側吹了九局', 'The trumpets from Taiwan play on the third-base side for nine innings', '台湾の応援団のトランペットは、三塁側で九回まで鳴り続けた'], 'econ+.006 sim.source+1 trust+.02 seed+15 f.dome_adapted', { cost: [3, 1] }),
    C('half', ['請求觀眾減半、不加油', 'Ask for half capacity and no cheering', '観客を半分にし、声を出す応援の自粛を求める'], ['沒有應援的台灣隊比賽，球迷說像在看練習', 'A Taiwan game without the cheering, the fans say, is like watching practice', '応援のない台湾戦は練習を見ているようだ、とファンは言う'], 'econ-.008 m.request-4 seed+8 ho.seed-1 fat+.02'),
    C('full', ['不設任何條件', 'No conditions', '条件を付けない'], ['第七局，吸菸室外排了六十個人', 'In the seventh inning sixty people queue outside a smoking room', '七回、喫煙所の外に六十人が並んでいた'], 'econ+.01 seed+90 ho.seed+3 ho.var+1 f.dome_full')]);

E('e23', 4, 'pref', { tags: 'sport testing' },
  ['準決賽前的陽性', 'A positive before the semi-final', '準決勝前の陽性'],
  ['準決賽前一晚，台灣隊的一位打擊教練檢驗陽性，沒有症狀。大會規則沒有寫這種情況。教練和全隊同吃同住了十天。對手的領隊很有風度：「我們想在球場上贏，不想這樣贏。」',
    'On the eve of the semi-final a batting coach with the Taiwan team tests positive with no symptoms. The tournament rules do not cover it. He has eaten and lodged with the whole team for ten days. The opposing manager is gracious: "We want to win on the field. Not like this."',
    '準決勝の前夜、台湾チームの打撃コーチが陽性になりました。症状はありません。大会規則に、この場合の定めはありません。コーチは十日間、チーム全員と寝食をともにしてきました。相手チームの監督は潔い人です。「グラウンドで勝ちたい。こういう勝ち方はしたくない」。'],
  [C('daily', ['教練隔離，全隊每日檢驗，陰性者出賽，結果同步通知台灣', 'Isolate the coach, test the squad daily, let negatives play, and keep Taiwan informed as results arrive', 'コーチを隔離し、全員を毎日検査して陰性者は出場させる。結果はその都度、台湾に伝える'], ['比賽照打。台灣隊九局下逆轉', 'The game is played. Taiwan come from behind in the bottom of the ninth', '試合は行われた。台湾は九回裏に逆転した'], 'trust+.03 m.share+8 ho.intel+2 ho.seed-1 sol+.02 f.team_tested', { cost: [1, 0] }),
    C('forfeit', ['全隊列為接觸者，不得出賽', 'Treat the whole team as contacts: they may not play', 'チーム全員を接触者とし、出場を認めない'], ['三千位球迷當晚的心情，會記在這座城市頭上', 'Three thousand supporters will hold their feelings that night against this city', '三千人のファンのあの夜の気持ちは、この街の記憶として残る'], 'ho.seed-1 trust-.04 sol-.03 m.share-6 ho.intel-1'),
    C('quiet', ['低調處理，不對外說', 'Handle it quietly and tell nobody', '内々に処理し、外には出さない'], ['三天後，台灣的體育記者先報了出來', 'Three days later a sports reporter in Taiwan breaks it first', '三日後、台湾のスポーツ記者が先に報じた'], 'cred-.04 ho.intel-2 info+.03 f.team_hushed')]);

E('e24', 4, 'quarantine', { tags: 'airport handoff', urgent: 1, major: 1 },
  ['球迷包機', 'The supporters\' charters', 'ファンのチャーター便'],
  ['決賽後，三千位台灣球迷分搭十一班飛機回松山與桃園。許多人六天裡每天都在巨蛋待五個小時。檢疫所仍然沒有出境的權限。台灣疾管署的聯絡官傳來一句話：你們能給我們什麼，我們就能準備什麼。',
    'After the final, three thousand supporters fly home on eleven flights to Songshan and Taoyuan. Many spent five hours a day in the dome for six days. The quarantine station still has no power over departures. Taiwan CDC\'s liaison officer sends one line: whatever you can give us, we can prepare for.',
    '決勝のあと、台湾のファン三千人が十一便に分かれて松山と桃園へ帰ります。六日間、毎日五時間ドームにいた人も少なくありません。検疫所には、今も出国に関する権限がありません。台湾の疾病管制署の連絡官から一行だけ届きました。そちらが出せるものがあれば、こちらはその分だけ備えられます。'],
  [C('package', ['在巨蛋出口設自願檢驗站，並把座位區、班機與陽性結果整批提供台灣', 'Set up voluntary testing at the dome exits and send Taiwan seat blocks, flights and positive results as one package', 'ドームの出口に任意の検査所を設け、座席ブロック、搭乗便、陽性の結果をまとめて台湾に提供する'], ['排隊檢驗的人裡，有人還穿著球衣', 'Some in the testing queue are still in their team shirts', '検査の列には、ユニフォームのままの人もいる'], 'm.share+12 ho.intel+4 ho.seed-2 ho.delay+2 f.fans_package', { cost: [4, 2] }),
    C('advice', ['發健康卡，請返台後自主觀察', 'Hand out health cards and ask people to watch themselves at home', '健康カードを配り、帰国後の健康観察を呼びかける'], ['卡片上有二維碼，連到一個只有日文的網頁', 'The card has a code that leads to a page in Japanese only', 'カードの二次元コードは、日本語だけのページにつながる'], 'ho.intel+1'),
    C('none', ['比賽結束了', 'The tournament is over', '大会は終わった'], ['十一班飛機，三千個人，隔天回到各自的辦公室', 'Eleven flights and three thousand people, back at their desks the next day', '十一便、三千人。翌日にはそれぞれの職場に戻る'], 'ho.seed+2 ho.intel-2 f.fans_blind')]);

E('e25', 4, 'pref', { tags: 'aftermath governance' },
  ['出梅', 'The end of the rainy season', '梅雨明け'],
  ['氣象廳宣布出梅。新增病例降到個位數。九個區的保健所長在都廳開最後一次聯合會議，有人提議：既然名冊已經合併了，以後就不要再分開了吧。',
    'The weather agency declares the rainy season over. New cases are in single figures. The nine ward directors hold their last joint meeting at the metropolitan government, and somebody says: the line list is merged now, so perhaps it need not be separated again.',
    '気象庁が梅雨明けを発表しました。新規の患者は一桁です。九区の保健所長が都庁で最後の合同会議を開きました。ある所長が言います。名簿はもう一本になったのだから、この先も分けずにおきませんか。'],
  [C('keep', ['常設都區共用的病例名冊與核心欄位', 'Make the shared line list and core fields permanent', '都と区の共通名簿と中核項目を常設にする'], ['各區的十二年格式，成了附錄', 'Each ward\'s twelve-year-old form becomes an annex', '各区の十二年物の様式は、付録になった'], 'm.coord+8 m.share+6 cred+.03 ho.intel+1', { cost: [0, 2] }),
    C('rooms', ['修訂吸菸設施的換氣與人數基準', 'Revise the ventilation and occupancy standards for smoking facilities', '喫煙施設の換気と人数の基準を見直す'], ['下一個病毒也許不走這條路', 'The next virus may not come this way', '次のウイルスは、この道を通らないかもしれない'], 'sim.source+1 trust+.02 m.request+3'),
    C('back', ['各區回到原來的做法', 'Each ward goes back to its own practice', '各区とも元のやり方に戻る'], ['下一次，圓又要重新畫一遍', 'Next time the circle will have to be drawn all over again', '次のときも、円を一から描き直すことになる'], 'm.coord-6 m.front-3')]);

// ---- Investigation scenes ------------------------------------------------------------------------------------------
const SCENES = [
  caseFile({
    id: 'ab-jp-loop-denominator', scenario: id, act: 1, year: 2030, place: ['日本・東京都', 'Tokyo, Japan', '東京都'], lat: 35.68, lon: 139.76,
    title: ['每個人都搭電車', 'Everybody takes the train', '誰もが電車に乗る'],
    teaser: ['二十一位病人全都搭環狀線。這句話聽起來像答案，除非你知道沒生病的人搭不搭。', 'All twenty-one patients ride the Loop Line. It sounds like an answer until you ask whether the people who are not ill ride it too.', '患者二十一人は全員、環状線に乗っている。答えのように聞こえる。病気でない人も乗っているのかを確かめるまでは。'],
    pov: ['東京都的實地疫學調查員', 'A field epidemiologist for the metropolitan government', '東京都の実地疫学調査員'], tags: ['field-craft', 'case-control', 'odds-ratio', 'respiratory'], difficulty: 3,
    exhibit: xTable(['病例與對照', 'Cases and controls', '症例と対照'],
      [['暴露', 'Exposure', '曝露'], ['病例 21 人', 'Cases (21)', '症例（二十一人）'], ['對照 84 人', 'Controls (84)', '対照（八十四人）']],
      [[L(['搭環狀線通勤', 'Commutes on the Loop Line', '環状線で通勤']), 21, 76], [L(['尖峰時段搭車', 'Travels at the peak', 'ピーク時に乗車']), 15, 58], [L(['每日吸菸', 'Smokes daily', '毎日喫煙']), 16, 14], [L(['常去立食蕎麥麵店', 'Uses standing noodle bars', '立ち食いそばを利用']), 9, 31]],
      ['對照取自同區、同年齡層、同性別的居民。', 'Controls are residents of the same ward, age group and sex.', '対照は同じ区、同じ年齢層、同じ性別の住民から選んだ。']),
    intro: [['記者會三小時後開。都廳的長官想知道：能不能說是電車？', 'The press conference is in three hours. Your superiors want to know whether they can say it is the trains.', '会見は三時間後です。都庁の幹部は知りたがっています。電車だと言ってよいか。'],
    [['compare', ['每一列都和對照組比', 'Compare every row with the controls', 'すべての行を対照と比べる'], 2], ['rail', ['只看第一列：21 人中 21 人', 'Look at the first row only: 21 of 21', '一行目だけを見る。二十一人中二十一人'], 0], ['peak', ['細分尖峰時段的車次', 'Break the peak down by train', 'ピーク時を列車ごとに細かく分ける'], 1]]],
    deduce: ['single', ['哪一項暴露在病例與對照之間差異最大？', 'Which exposure differs most between cases and controls?', '症例と対照の差が最も大きい曝露はどれですか。'],
      [['loop', '搭環狀線（100% 對 90%）', 'Loop Line (100% against 90%)', '環状線（百％対九十％）'], ['smoke', '每日吸菸（76% 對 17%）', 'Daily smoking (76% against 17%)', '毎日喫煙（七十六％対十七％）'], ['soba', '立食蕎麥麵（43% 對 37%）', 'Standing noodle bars (43% against 37%)', '立ち食いそば（四十三％対三十七％）']],
      'smoke', ['病例裡十六人吸菸、五人不吸；對照裡十四人吸、七十人不吸。勝算比是 (16×70)/(5×14)，等於十六。搭環狀線的人在對照組也有九成：它是所有人的共同點，不是病人的特徵。',
        'Sixteen cases smoke and five do not. Fourteen controls smoke and seventy do not. The odds ratio is (16 × 70) / (5 × 14), which is sixteen. Ninety per cent of controls ride the Loop Line too. It is something everybody has in common, not a mark of the patients.',
        '症例は喫煙十六人、非喫煙五人。対照は喫煙十四人、非喫煙七十人。オッズ比は (16×70)/(5×14) で十六です。環状線の利用者は対照でも九割。それは誰にでも共通することで、患者の特徴ではありません。']],
    turn: [['長官皺眉：「吸菸會得傳染病？這說不通。」', 'Your superior frowns. "Smoking gives you an infection? That makes no sense."', '幹部は眉をひそめます。「喫煙で感染症になるのか。筋が通らない」。'],
    [['where', ['吸菸本身不是途徑。問題是：他們都在哪裡吸', 'Smoking is not the route. The question is where they all smoke', '喫煙そのものが経路ではありません。問題は、皆がどこで吸っているかです'], 2], ['lungs', ['也許吸菸者的肺比較容易重症', 'Perhaps smokers\' lungs make them more severely ill', '喫煙者の肺は重症化しやすいのかもしれません'], 0]]],
    close: [['距離記者會還有四十分鐘。', 'Forty minutes to the press conference.', '会見まであと四十分です。'],
      ['建議說法：共同點在場所，正在確認是哪些吸菸室', 'Suggested line: the common factor is a place, and we are confirming which smoking rooms', '説明案：共通点は場所にあり、どの喫煙所かを確認している'], ['建議說法：尚無結論', 'Suggested line: no conclusion yet', '説明案：まだ結論は出ていない'], ['建議說法：與環狀線有關', 'Suggested line: it is linked to the Loop Line', '説明案：環状線との関連がある']],
    endings: {
      good: ['triumphant', ['分母', 'The denominator', '分母'], ['隔天，十八位同意提供交通卡紀錄的病人裡，十五位在發病前都在同兩個轉乘站停留超過十分鐘。那兩個站各有一間吸菸室。', 'Next day, of the eighteen patients who released their travel-card records, fifteen had spent more than ten minutes at the same two interchange stations before falling ill. Each station has one smoking room.', '翌日、ICカードの履歴の提供に同意した患者十八人のうち十五人が、発症前に同じ二つの乗換駅に十分以上とどまっていたことが分かりました。どちらの駅にも、喫煙所が一つあります。'], [['ab.ho.delay', 1], ['ab.ho.seed', -1], ['ab.ho.intel', 1]]],
      mid: ['bittersweet', ['尚無結論', 'No conclusion yet', '結論はまだ'], ['記者會平安結束。答案晚了五天，是一位區保健所的保健師在午休時自己想到的。', 'The press conference passes off. The answer arrives five days late, from a ward nurse who thought of it over lunch.', '会見は無事に終わりました。答えは五日遅れで届きます。ある区の保健師が、昼休みに自分で思いついたのでした。'], []],
      bad: ['grim', ['環狀線肺炎', 'Loop Line pneumonia', '環状線肺炎'], ['都廳宣布加強車廂消毒。接下來兩週，乘客少了三成，病例多了一倍。', 'The metropolitan government announces more disinfection of carriages. Over the next fortnight ridership falls by thirty per cent and cases double.', '都は車両の消毒強化を発表しました。その後の二週間で、乗客は三割減り、患者は倍になりました。'], [['ab.ho.seed', 1], ['ab.ho.var', 1]]],
    },
    debrief: {
      history: ['虛構案例。它示範的是流行病學最基本的一課：病例全都具備的特徵，如果一般人也幾乎都具備，就什麼都說明不了。要有對照組，才看得出哪一項暴露屬於病人。',
        'A fictional case. It shows the first lesson of epidemiology: a feature that every case has explains nothing if nearly everyone else has it too. Only with a comparison group can you see which exposure belongs to the patients.',
        '架空の事例です。示しているのは疫学の最初の教えです。症例の全員に当てはまる特徴でも、一般の人のほとんどに当てはまるなら、何も説明しません。対照群があって初めて、どの曝露が患者のものかが見えます。'],
      lessons: [['「病人全都……」之後，一定要接著問「那沒生病的人呢」。', 'After "all the patients…" always ask "and the people who are not ill?"', '「患者は全員……」と聞いたら、必ず「では病気でない人は」と続けます。'],
        ['統計上的關聯指向的常是場所與行為，不是人的種類。', 'A statistical association usually points to a place and a behaviour, not to a kind of person.', '統計上の関連が指すのは、多くの場合、場所と行動であって、人の種類ではありません。']],
      sources: ['Gregg MB (ed). Field Epidemiology, 3rd ed. Oxford University Press, 2008', 'WHO. Outbreak investigation: case-control studies (training materials)'],
      dramatized: ['環狀線、病例數與調查結果皆為虛構。', 'The line, the case numbers and the findings are invented.', '環状線、症例数、調査結果はすべて架空です。'],
    },
  }),
  caseFile({
    id: 'ab-jp-loop-eleven-rooms', scenario: id, act: 4, year: 2030, place: ['日本・東京都', 'Tokyo, Japan', '東京都'], lat: 35.705, lon: 139.752,
    title: ['十一間吸菸室', 'Eleven smoking rooms', '十一の喫煙所'],
    teaser: ['巨蛋的管理者說每一間吸菸室都符合換氣基準。基準沒有錯，只是基準問的不是這一題。', 'The dome\'s managers say every smoking room meets the ventilation standard. The standard is not wrong. It answers a different question.', 'ドームの管理者は、どの喫煙所も換気の基準を満たしていると言う。基準は正しい。ただ、基準が答えているのは別の問いだ。'],
    pov: ['區保健所的環境衛生監視員', 'An environmental health inspector at the ward health centre', '区保健所の環境衛生監視員'], tags: ['field-craft', 'ventilation', 'mass-gathering', 'rates'], difficulty: 3,
    exhibit: xTable(['巨蛋吸菸室（局間休息）', 'Dome smoking rooms (between innings)', 'ドームの喫煙所（イニング間）'],
      [['區域', 'Area', '区域'], ['面積 m²', 'Area m²', '面積 m²'], ['同時人數', 'People at once', '同時利用者数'], ['每人換氣量 m³/h', 'Air per person m³/h', '一人あたり換気量 m³/h']],
      [[L(['一壘側 A', 'First base A', '一塁側 A']), 40, 18, 62], [L(['三壘側 B', 'Third base B', '三塁側 B']), 40, 44, 25], [L(['外野 C', 'Outfield C', '外野 C']), 25, 30, 20], [L(['貴賓層 D', 'Suite level D', 'スイート階 D']), 30, 6, 140]],
      ['設計基準以「菸不外漏」為目標：入口風速達標即可，不看室內人數。', 'The design standard aims to stop smoke escaping: the air speed at the door must meet a figure, and occupancy does not enter into it.', '設計基準の目的は「煙を外に漏らさない」こと。入口の風速が基準を満たせばよく、室内の人数は問わない。']),
    intro: [['管理者把檢查合格書放在桌上：十一間全部合格。開幕戰是後天。', 'The manager puts the inspection certificates on the table: all eleven pass. The opening game is the day after tomorrow.', '管理者が検査合格証を机に並べました。十一か所すべて合格です。開幕戦は明後日です。'],
    [['perhead', ['看每人換氣量，不看合格書', 'Read air per person, not the certificates', '合格証ではなく、一人あたりの換気量を見る'], 2], ['size', ['看面積', 'Read floor area', '面積を見る'], 1], ['pass', ['全部合格，不必再查', 'They all pass: no more to do', '全部合格なので、これ以上は調べない'], 0]]],
    deduce: ['multi', ['哪些吸菸室的條件最接近車站那兩間出事的？', 'Which rooms are closest to the conditions in the two station rooms where infection occurred?', '感染が起きた駅の二か所と条件が最も近い喫煙所はどれですか。'],
      [['a', '一壘側 A', 'First base A', '一塁側 A'], ['b', '三壘側 B', 'Third base B', '三塁側 B'], ['c', '外野 C', 'Outfield C', '外野 C'], ['d', '貴賓層 D', 'Suite level D', 'スイート階 D']],
      ['b', 'c'], ['B 與 C 的每人換氣量只有 A 的三分之一、D 的六分之一，而且人擠人。合格書證明的是菸不會飄出門外，它沒有說門裡面的人吸到的是誰吐出來的空氣。三壘側是客隊球迷區。',
        'Rooms B and C give each person a third of the air of A and a sixth of D, and they are crowded. The certificate proves that smoke does not drift out of the door. It says nothing about whose breath the people inside are breathing. The third-base side is where the visiting supporters sit.',
        'BとCの一人あたり換気量はAの三分の一、Dの六分の一で、しかも混み合っています。合格証が示すのは、煙が外に出ないことです。中にいる人が誰の吐いた空気を吸っているかについては、何も言っていません。三塁側はビジターの応援席です。']],
    turn: [['管理者說：「關掉 B 和 C，客隊球迷會覺得只針對他們。」他說得沒有錯。', 'The manager says: "Close B and C and the visiting supporters will feel singled out." He has a point.', '管理者は言います。「BとCを閉めれば、ビジターのファンは自分たちだけ狙われたと感じます」。もっともな指摘です。'],
    [['fair', ['全部十一間都關，場外設開放式區域，三種語言公告理由', 'Close all eleven, open outdoor areas, and explain why in three languages', '十一か所すべてを閉じ、場外に開放型の場所を設け、理由を三つの言語で掲示する'], 2], ['two', ['只關 B 和 C', 'Close only B and C', 'BとCだけ閉める'], 0]]],
    close: [['你要在今晚把意見書交給區長。', 'Tonight your recommendation goes to the ward mayor.', '今夜、意見書を区長に出します。'],
      ['附上每人換氣量的表與場外配置圖', 'Attach the air-per-person table and a plan of the outdoor areas', '一人あたり換気量の表と、場外の配置図を付ける'], ['建議限制各室人數', 'Recommend occupancy limits for each room', '各室の人数制限を提案する'], ['結論：設施符合基準', 'Conclude that the facilities meet the standard', '施設は基準に適合していると結論する']],
    endings: {
      good: ['triumphant', ['門裡面', 'Inside the door', '扉の内側'], ['六天的賽事，場內沒有群聚。台灣球迷在場外吸菸區和日本球迷交換了應援毛巾。賽後，巨蛋把「每人換氣量」寫進了自己的管理規程。', 'Six days of games with no cluster in the arena. In the outdoor smoking area supporters from Taiwan and Japan swap cheering towels. Afterwards the dome writes "air per person" into its own operating rules.', '六日間の大会で、場内のクラスターはありませんでした。場外の喫煙場所では、台湾と日本のファンが応援タオルを交換していました。大会後、ドームは「一人あたり換気量」を自らの管理規程に書き入れました。'], [['ab.ho.seed', -2], ['ab.ho.intel', 1]]],
      mid: ['bittersweet', ['限十人', 'Ten at a time', '十人まで'], ['人數限制貼出來了。第五局結束時，沒有人有辦法在門口數人頭。病例有，但不多。', 'The limits are posted. At the end of the fifth inning nobody can count heads at the door. There are cases, though not many.', '人数制限は掲示されました。五回が終わったとき、入口で人数を数えられる人はいません。患者は出ましたが、多くはありません。'], []],
      bad: ['grim', ['全部合格', 'All eleven pass', '全部合格'], ['三壘側 B 室在六天裡成了這次疫情最大的單一群聚。病人的國籍有四個。', 'Over six days room B on the third-base side becomes the largest single cluster of the outbreak. The patients hold four nationalities.', '三塁側のBは、六日間で今回最大の単一クラスターになりました。患者の国籍は四つにわたります。'], [['ab.ho.seed', 2], ['ab.ho.var', 1]]],
    },
    debrief: {
      history: ['虛構案例。吸菸室的設計基準通常以防止菸害外洩為目的；而呼吸道傳染病的風險取決於室內每個人分到多少新鮮空氣，以及人與人的距離。兩者量的是不同的東西。',
        'A fictional case. Design standards for smoking rooms are generally written to stop smoke escaping. The risk of respiratory infection depends on how much fresh air each person inside receives and how close people stand. The two measure different things.',
        '架空の事例です。喫煙室の設計基準は、ふつう煙の漏れを防ぐために作られています。呼吸器感染症のリスクは、室内の一人ひとりが受け取る新鮮な空気の量と、人と人との距離で決まります。両者が測っているのは別のものです。'],
      lessons: [['「合格」之前，先問這個基準當初是為了回答什麼問題。', 'Before accepting "it passes", ask what question the standard was written to answer.', '「合格」を受け入れる前に、その基準がどんな問いのために作られたかを確かめます。'],
        ['公平的措施比精準的措施更容易被遵守。', 'A fair measure is more readily kept than a precise one.', '公平な措置は、精密な措置より守られやすいものです。']],
      sources: ['WHO. Roadmap to improve and ensure good indoor ventilation in the context of COVID-19, 2021', 'WHO. Key planning recommendations for mass gatherings in the context of COVID-19'],
      dramatized: ['巨蛋、賽事與數值皆為虛構。', 'The dome, the tournament and the figures are invented.', 'ドーム、大会、数値はすべて架空です。'],
    },
  }),
];

const ENDINGS = [
  END('found_room', 'triumphant', { priority: 40, when: 'f.rooms_closed f.place_frame f.street_pact trust>=.5', ho: { delay: 2, seed: -1, intel: 2 } },
    ['找到那個房間', 'Finding the room', 'あの部屋を見つけた'],
    ['東京沒有停下來。電車照開，便利商店照亮，棒球賽打完了六天。被關掉的只有幾千個很小的房間。事後有人問，為什麼這麼簡單的答案花了五週才找到。',
      'Tokyo did not stop. The trains ran, the convenience stores stayed lit and the baseball was played for six days. All that closed was a few thousand very small rooms. Afterwards somebody asked why so simple an answer had taken five weeks to find.',
      '東京は止まりませんでした。電車は走り、コンビニの明かりは消えず、野球は六日間行われました。閉じられたのは、数千の、ごく小さな部屋だけです。あとになって誰かが尋ねました。こんなに単純な答えに、なぜ五週間かかったのか、と。'],
    ['台灣在球迷返國前就收到技術通報。各縣市衛生局連夜清查了車站、科學園區與醫院的吸菸室。', 'Taiwan had the technical brief before the supporters flew home. County health bureaus spent a night listing the smoking rooms in stations, science parks and hospitals.', '台湾は、ファンの帰国前に技術的な速報を受け取っていました。各県市の衛生局は一晩で、駅、サイエンスパーク、病院の喫煙所を洗い出しました。']),
  END('wrong_target', 'pyrrhic', { priority: 30, when: 'f.rail_anchored m.request<45', ho: { seed: 1, intel: -1 } },
    ['消毒過的吊環', 'Disinfected hand straps', '消毒されたつり革'],
    ['東京把電車擦得很乾淨，把餐廳的營業時間縮得很短。兩件事都做得很徹底，兩件事都沒有打中。疫情最後是自己慢慢退掉的。',
      'Tokyo wiped its trains very clean and shortened its restaurant hours a great deal. Both were done thoroughly and neither hit the mark. In the end the outbreak ebbed by itself.',
      '東京は電車を念入りに拭き、飲食店の営業時間を大きく縮めました。どちらも徹底して行われ、どちらも的を外しました。流行は最後に、ひとりでに引いていきました。'],
    ['台灣收到的建議是「加強大眾運輸消毒」。台北捷運擦了三週的扶手。', 'The advice Taiwan receives is to step up the disinfection of public transport. The Taipei metro wipes its handrails for three weeks.', '台湾に届いた助言は「公共交通機関の消毒強化」でした。台北のMRTは三週間、手すりを拭き続けました。']),
  END('full_dome', 'grim', { priority: 35, when: 'f.dome_full', ho: { delay: -2, seed: 2, var: 1 }, twFlags: ['tw.f.ab_superspread_known'] },
    ['滿場', 'A full house', '満員'],
    ['決賽是一場好比賽。接下來的兩週，四個國家的衛生機關各自在追同一座巨蛋的同一個晚上。',
      'The final was a fine game. For the two weeks after it the health authorities of four countries were each tracing the same night in the same dome.',
      '決勝はいい試合でした。その後の二週間、四つの国の保健当局が、それぞれ同じドームの同じ夜を追いかけることになりました。'],
    ['三千位球迷回到台灣各地。第一起群聚發生在一家運動酒吧的冠軍賽轉播派對，其實冠軍不是台灣。', 'Three thousand supporters go home across Taiwan. The first cluster is at a sports bar showing the final, which Taiwan did not in fact win.', '三千人のファンが台湾各地に戻りました。最初のクラスターは、決勝戦を放映していたスポーツバーで起きます。優勝したのは、実は台湾ではありませんでした。'], ),
  END('rainy_season', 'bittersweet', { priority: 10, when: 'day>=0', ho: {} },
    ['梅雨', 'The rainy season', '梅雨'],
    ['梅雨結束時，疫情也差不多結束了。九個區的名冊後來又各自分開，直到下一次。',
      'When the rains ended the outbreak was more or less over too. The nine wards\' line lists later went their separate ways again, until the next time.',
      '梅雨が明けるころ、流行もおおむね終わっていました。九区の名簿は、その後また別々に戻りました。次のときまで。'],
    ['台灣拿到一份預印本與幾張健康卡。夠開始，不夠安心。', 'Taiwan has a preprint and a handful of health cards. Enough to begin with. Not enough for comfort.', '台湾の手元には、プレプリント一本と健康カードが数枚。始めるには足ります。安心するには足りません。']),
];

export default scenario({
  id, key: 'loop', country: 'JPN', cc: 'jp', difficulty: 4,
  title: L(['環狀線', 'The Loop Line', '環状線']),
  tagline: L(['病人全都搭同一條電車。沒生病的人也是。', 'Every patient rides the same railway. So does everyone who is well.', '患者は全員、同じ電車に乗っている。病気でない人も。']),
  synopsis: L(['二〇三〇年六月，東京。九個特別區各自收到一兩例重症肺炎，唯一的共同點是首都環狀線。你先是都廳，要讓二十三個保健所用同一份名冊；再來是統括廳，決定要不要動用特措法。答案不在車廂裡。三週後，巨蛋有一場國際棒球賽，台灣隊帶了三千名球迷。',
    'June 2030, Tokyo. Nine special wards each record a case or two of severe pneumonia, with the Capital Loop Line the only thing in common. You are first the metropolitan government, getting twenty-three health centres on to one line list, and then the cabinet agency, deciding whether to invoke the special measures act. The answer is not in the carriages. In three weeks there is an international baseball tournament at the dome, and Taiwan is bringing three thousand supporters.',
    '二〇三〇年六月、東京。九つの特別区に重症肺炎が一、二例ずつ届きます。共通点は首都環状線だけ。あなたはまず都庁の立場で二十三の保健所に同じ名簿を使ってもらい、次に統括庁の立場で特措法を使うかどうかを決めます。答えは車内にはありません。三週間後、ドームで国際野球大会があり、台湾チームは三千人の応援団を連れてきます。']),
  era: { year: 2030, startISO: '2030-06-03' },
  setting: { place: L(['日本東京都與首都圈', 'Tokyo and the capital region, Japan', '東京都と首都圏']), lat: 35.68, lon: 139.76, focus: ['JP-13'], spread: ['JP-11', 'JP-12', 'JP-14'] },
  pathogen: {
    id: 'ab-jp-musashino', base: 'sarsx', fictional: true,
    over: { r0: 1.9, latent: 4, incub: 6, infectious: 6, serial: 6.5, presym: 0.3, asymp: 0.25, hosp: 0.07, hospDays: 10, ifr: 0.006, ifrPoor: 0.01, ageSkew: 0.8, disp: 0.15,
      season: { amp: 0.1, mode: 'none' }, routes: { resp: 0.4, air: 0.5, contact: 0.1, fecal: 0, vector: 0, fluid: 0 }, noso: 0.12, spill: 0, mut: 0.6, seedInf: 14, preDays: 18, tags: ['respiratory', 'viral', 'novel'] },
    name: L(['武藏野病毒感染症', 'Musashino virus disease', '武蔵野ウイルス感染症']), agentName: L(['武藏野病毒（MSNV，虛構）', 'Musashino virus (MSNV, fictional)', '武蔵野ウイルス（MSNV、架空）']),
    syndrome: L(['發燒、呼吸困難，中年人也會發生重症肺炎', 'Fever and breathlessness, with severe pneumonia even in middle age', '発熱と息苦しさ。中年でも重症肺炎になりうる']),
    desc: L(['虛構的呼吸道病毒。傳播極不均勻：絕大多數病例不傳人，傳播集中在狹小、密閉、不戴口罩的空間。', 'A fictional respiratory virus with very uneven transmission. The great majority of cases infect nobody, and spread concentrates in small closed rooms where masks come off.', '架空の呼吸器ウイルス。伝播の偏りが非常に大きく、大多数の患者は誰にもうつしません。感染は、狭く閉じた、マスクを外す空間に集中します。']),
  },
  desks: ['jp.pref', 'jp.hc', 'jp.city', 'jp.jihs', 'jp.mhlw', 'jp.caicm', 'jp.quarantine', 'jp.dmat'],
  start: { funds: 260, pc: 55, meters: { coord: -10, front: 5 }, flags: [] },
  acts: [
    { id: 1, days: [0, 14], title: L(['散發', 'Scattered', '散発']), brief: L(['都廳與二十三個保健所。', 'The metropolitan government and twenty-three health centres.', '都庁と二十三の保健所。']) },
    { id: 2, days: [14, 30], title: L(['吸菸室', 'The smoking rooms', '喫煙所']), brief: L(['找到來源之後的難題。', 'What is hard after the source is found.', '感染源が分かってからの難しさ。']) },
    { id: 3, days: [30, 50], title: L(['首都圈', 'The capital region', '首都圏']), brief: L(['病床、資料與沒被看見的人。', 'Beds, data and people nobody sees.', '病床、データ、見えていない人たち。']) },
    { id: 4, days: [50, 70], title: L(['國際賽', 'The tournament', '国際大会']), brief: L(['巨蛋與回程的班機。', 'The dome and the flights home.', 'ドームと帰りの便。']) },
  ],
  cine: {
    opening: L(['清晨五點，第一班電車駛出車庫。車廂是空的，吊環整齊地搖著。月台邊，吸菸室的燈自動亮了。', 'Five in the morning. The first train leaves the depot, empty, its hand straps swinging in step. Beside the platform the lights of the smoking room come on by themselves.', '午前五時、始発電車が車庫を出ます。車内は空で、つり革がそろって揺れています。ホームの脇で、喫煙所の明かりが自動でつきました。']),
    handoff: L(['松山機場，入境大廳。三千件藍色球衣分批走出來，有人還在唱應援曲。接機的家人舉著手機。檢疫櫃檯後面，有沒有一份座位區的名單？', 'Songshan airport, arrivals. Three thousand blue team shirts come through in batches, some still singing the chants. Families hold up their telephones. Behind the quarantine counter, is there a list of seat blocks or not?', '松山空港の到着ロビー。青いユニフォーム三千着が、何組にも分かれて出てきます。まだ応援歌を歌っている人もいます。迎えの家族がスマートフォンを掲げています。検疫カウンターの奥に、座席ブロックの一覧はあるでしょうか。']),
  },
  events, scenes: SCENES, endings: ENDINGS,
  handoff: {
    route: { kind: 'sports-tournament', title: L(['棒球邀請賽的球迷與球隊', 'Supporters and squad from a baseball tournament', '野球招待大会のファンとチーム']),
      text: L(['三千名球迷與球隊在巨蛋待了六天，分搭十一班飛機返抵松山與桃園，隔天各自回到公司與學校。', 'Three thousand supporters and the squad spend six days in the dome, fly back on eleven flights to Songshan and Taoyuan, and return to their offices and schools the next day.', '三千人のファンとチームが六日間ドームで過ごし、十一便で松山と桃園に戻って、翌日にはそれぞれの職場と学校に帰ります。']) },
    entry: { port: L(['台北松山機場', 'Taipei Songshan Airport', '台北松山空港']), county: 'TW-TPE', second: { county: 'TW-NWT', share: 0.4, minSeed: 6 } },
    taiwan: { scenario: 'tw.sc.unnamed', simScenario: 'diseasex', overrides: { archetype: 'respiratory', r0: 1.9, disp: 0.15, ifr: 0.006 },
      note: L(['接續「尚未命名」，但病原固定為呼吸道型。若玩家在東京找到並說出「場所」，台灣開局就握有這條線索；否則要自己再找一次。', 'Continues as "Not Yet Named" with the pathogen fixed as respiratory. If the player found the place in Tokyo and said so, Taiwan opens holding that clue. If not, it has to be found again.', '「名前のない病」に接続しますが、病原体は呼吸器型に固定します。プレイヤーが東京で「場所」を見つけて伝えていれば、台湾はその手がかりを持って始まります。そうでなければ、もう一度探すことになります。']) },
    base: { arrivalDay: 3, seed: 10, intel: 45 },
    modifiers: [
      MOD('brief', 'f.brief_sent', { intel: 15, seedMul: 0.8, twFlag: 'tw.f.ab_setting_known' }, ['技術通報已送達：台灣知道要查吸菸室。', 'The technical brief arrived: Taiwan knows to look at smoking rooms.', '技術的な速報が届いた。台湾は喫煙所を調べるべきだと知っている。']),
      MOD('package', 'f.fans_package', { intel: 12, delay: 4, seedMul: 0.6 }, ['球迷資訊整批提供：返國者依座位區被聯絡。', 'The supporters\' package was sent: returnees are contacted by seat block.', 'ファンの情報を一括提供。帰国者は座席ブロックごとに連絡を受ける。']),
      MOD('adapted', 'f.dome_adapted', { seedMul: 0.6 }, ['巨蛋關閉吸菸室並加強換氣。', 'The dome closed its smoking rooms and raised ventilation.', 'ドームは喫煙所を閉じ、換気を強化した。']),
      MOD('hushed', 'f.team_hushed', { intel: -10, twFlag: 'tw.f.ab_distrust' }, ['教練陽性被隱瞞：台灣媒體對日方資訊失去信任。', 'The coach\'s result was hidden: Taiwan\'s press no longer trusts information from Japan.', 'コーチの陽性を伏せた。台湾の報道は日本側の情報を信用しなくなった。']),
      MOD('blind', 'f.fans_blind', { seedMul: 1.5, delay: -1 }, ['球迷返國時沒有任何資訊。', 'The supporters went home with nothing.', 'ファンは何の情報もなく帰国した。']),
    ],
    variants: [{ id: 'msnv-2', minVar: 2, over: { r0: 2.3, disp: 0.25 }, name: L(['武藏野病毒第二系統（傳播較均勻）', 'Musashino lineage 2 (more even transmission)', '武蔵野ウイルス第二系統（伝播の偏りが小さい）']) }],
  },
});
