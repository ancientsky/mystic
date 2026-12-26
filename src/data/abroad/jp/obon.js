// Japan 3 — 迎え火 / Welcome Fires.
// Obon homecoming in an ageing, depopulated valley: a measles-like rash fever finds the adults who had one dose or none,
// then the elderly everyone assumed were immune. One clinic, one public health nurse, one bus.
// Fictional: Okutsu town, its clinic, hospital and temple, and Okutsu rash fever virus.
import { author, C, L, scenario, caseFile, xTable } from '../shared-a.js';

const { E, END, MOD, events, id } = author('jp', 'obon');

// ---- Act 1: 盆の入り / The homecoming --------------------------------------------------------------------------------
E('e01', 1, 'hc', { tags: 'signal', urgent: 1, major: 1 },
  ['孫子與阿嬤', 'A grandson and his grandmother', '孫と祖母'],
  ['奧津町唯一的診所，七十二歲的院長打電話到保健所：從大阪回來過盂蘭盆的五歲男孩發燒出疹，三天後，七十九歲的阿嬤也是。「看起來像麻疹。但阿嬤那一輩小時候都得過，不該再得一次。」',
    'From the only clinic in Okutsu, its seventy-two-year-old doctor telephones the health centre. A five-year-old back from Osaka for Obon has fever and a rash, and three days later so does his grandmother, who is seventy-nine. "It looks like measles. Her generation all had it as children. She should not be getting it twice."',
    '奥津町でただ一つの診療所から、七十二歳の院長が保健所に電話してきました。お盆で大阪から帰省した五歳の男の子が発熱と発疹。三日後、七十九歳の祖母にも同じ症状が出ました。「麻しんに見えます。ただ、あの世代は子どものころに皆かかっている。二度かかるはずがないんです」。'],
  [C('measles', ['先當麻疹處理：當天啟動接觸者調查', 'Act as for measles: start contact tracing today', 'まず麻しんとして対応し、今日中に接触者調査を始める'], ['方向大致對，細節之後會被推翻', 'Roughly the right direction. The details will be overturned later', '方向はおおむね正しい。細部はあとで覆る'], 'sim.trace+1 m.front+5 ho.delay+1 f.acted_early'),
    C('lab', ['檢體送地方衛生研究所，等結果', 'Send specimens to the public health institute and wait', '検体を地方衛生研究所に送り、結果を待つ'], ['盂蘭盆期間收件，結果要四天', 'Received during the holiday: four days', 'お盆期間の受付。結果まで四日'], 'seed+20 m.front+1'),
    C('rest', ['請家屬讓兩人在家休息', 'Ask the family to keep both at home', '二人を自宅で休ませるよう家族に伝える'], ['那個家今晚有十四個人一起吃飯', 'Fourteen people are eating at that house tonight', 'その家では今夜、十四人が食卓を囲む'], 'seed+45 ho.seed+1 cred-.02')]);

E('e02', 1, 'hc', { tags: 'tracing airborne' },
  ['候診室的兩小時', 'Two hours in the waiting room', '待合室の二時間'],
  ['男孩在診所候診室坐了五十分鐘。那天上午掛號簿上有三十一個名字，多半是來拿高血壓藥的長者。保健師只有一位，她負責整個町，三千一百人。',
    'The boy sat in the clinic waiting room for fifty minutes. The register for that morning holds thirty-one names, mostly older people collecting blood-pressure tablets. There is one public health nurse, and she covers the whole town of 3,100.',
    '男の子は診療所の待合室に五十分いました。その日の午前、受付簿には三十一人の名前があります。大半は血圧の薬をもらいに来たお年寄りです。保健師は一人。人口三千百人の町全体を受け持っています。'],
  [C('all', ['三十一人全部當天聯絡，請縣派兩位保健師支援', 'Contact all thirty-one today and ask the prefecture for two more nurses', '三十一人全員に今日中に連絡し、県に保健師二人の応援を求める'], ['縣廳到這裡開車兩小時四十分', 'The prefectural office is two hours forty away by car', '県庁からここまで、車で二時間四十分'], 'sim.trace+1 m.coord+3 m.front-3 ho.seed-1', { cost: [2, 1] }),
    C('after', ['只聯絡男孩之後掛號的人', 'Contact only those who registered after the boy', '男の子より後に受付した人だけに連絡する'], ['省一半電話；空氣不照掛號順序', 'Half the calls. Air does not follow the register', '電話は半分で済む。空気は受付順に動かない'], 'm.front+2 seed+10'),
    C('notice', ['在診所門口貼公告', 'Put a notice on the clinic door', '診療所の入口に掲示を出す'], ['會看到公告的，是下一批來候診的人', 'Those who read it are the next people coming to wait', '掲示を見るのは、次に待合室へ来る人たち'], 'seed+25 trust-.01')]);

E('e03', 1, 'city', { tags: 'festival', urgent: 1, major: 1, fest: 'obon' },
  ['明晚的盆舞', 'Tomorrow night\'s Bon dance', '明日の夜の盆踊り'],
  ['明晚在廢校的操場有盆舞，這是一年裡町上人口加倍的唯一一晚。保存會的太鼓已經搬出來了，會長八十一歲，他說：「去年少了十一個人。今年能跳的人，我想讓他們跳。」',
    'Tomorrow night there is a Bon dance on the grounds of the closed school, the one night of the year when the town\'s population doubles. The preservation society has brought out the drum. Its chairman is eighty-one. "We lost eleven people last year. Those who can still dance, I want to let them."',
    '明日の夜、廃校の校庭で盆踊りがあります。一年のうち、町の人口が倍になるただ一晩です。保存会はもう太鼓を出しました。会長は八十一歳です。「去年は十一人減った。今年踊れる者には、踊らせてやりたい」。'],
  [C('small', ['各集落分開跳，返鄉者請先到保健中心確認接種紀錄', 'Dance hamlet by hamlet, and ask returnees to check their vaccination record at the health centre first', '集落ごとに分けて踊り、帰省者には先に保健センターで接種歴を確かめてもらう'], ['七個集落，七面太鼓，只有三個人會打', 'Seven hamlets, seven drums and three people who can play', '七つの集落、七つの太鼓、打てる人は三人'], 'trust+.03 m.request+4 seed+15 ho.seed-1 f.bon_split'),
    C('postpone', ['請保存會延到秋天', 'Ask the society to postpone until autumn', '保存会に秋への延期をお願いする'], ['秋天，返鄉的人不會再回來一次', 'In autumn the people who came home will not come again', '秋に、帰省した人がもう一度戻ることはない'], 'trust-.02 m.request-3 econ-.003 ho.seed-2 f.bon_off', { cost: [0, 2] }),
    C('dance', ['照常舉行', 'Go ahead', '予定どおり開く'], ['三百人圍著一座櫓台，轉了兩個小時', 'Three hundred people circle one tower for two hours', '三百人が一つのやぐらを囲み、二時間回り続ける'], 'trust+.01 seed+90 ho.seed+2 ho.var+1 f.bon_held')]);

E('e04', 1, 'city', { tags: 'vaccine records' },
  ['找不到的母子手冊', 'The mother-and-child handbooks nobody can find', '見つからない母子手帳'],
  ['三十五到五十五歲的人，小時候多半只打過一劑，有些人一劑都沒有。要確認得看母子健康手冊，而手冊在老家的佛壇抽屜裡、在搬家時丟了、或是被母親帶進了棺材。抗體檢查一次五千日圓，結果要一週。',
    'Most people aged thirty-five to fifty-five had one dose as children, and some had none. The proof is in the mother-and-child health handbook, which is in a drawer of the family altar, or was lost in a move, or went into the coffin with someone\'s mother. An antibody test costs five thousand yen and takes a week.',
    '三十五歳から五十五歳の人は、子どものころの接種が一回だけ、という人が大半で、一回も受けていない人もいます。確かめるには母子健康手帳が要ります。手帳は実家の仏壇の引き出しにあるか、引っ越しで失くしたか、母親の棺に入れられたかです。抗体検査は一回五千円、結果まで一週間です。'],
  [C('jab', ['紀錄不明者不驗抗體，直接接種', 'No record, no test: vaccinate', '記録の不明な人は、抗体検査をせずに接種する'], ['最快；疫苗用得最兇', 'Fastest, and hardest on the vaccine stock', '最も早い。ワクチンの消費も最も多い'], 'sim.quarantine_fix+1 grant:uptake:60 ho.seed-1 f.jab_first', { cost: [6, 0] }),
    C('test', ['先驗抗體再決定', 'Test first, then decide', 'まず抗体検査をして決める'], ['一週後，潛伏期已經過了一輪', 'In a week one incubation period has gone by', '一週間後には、潜伏期間が一巡している'], 'seed+20', { cost: [3, 0] }),
    C('kids', ['只確認兒童的接種', 'Check children only', '子どもの接種だけを確認する'], ['兒童的接種率是九成六，問題不在他們', 'Coverage in children is ninety-six per cent. They are not the problem', '子どもの接種率は九十六％。問題はそこではない'], 'seed+30 ho.seed+1')]);

E('e05', 1, 'pref', { tags: 'vaccine supply' },
  ['縣內庫存四百劑', 'Four hundred doses in the prefecture', '県内在庫、四百本'],
  ['麻疹德國麻疹混合疫苗的縣內流通庫存約四百劑，多數已被各診所預約給一歲幼兒。批發商說全國都在出貨調整。要把疫苗調到奧津町，就得從別的孩子手上調。',
    'About four hundred doses of measles-rubella vaccine are in circulation in the prefecture, most already booked by clinics for one-year-olds. The wholesalers say supply is being rationed nationally. Moving vaccine to Okutsu means taking it from other children.',
    '麻しん風しん混合ワクチンの県内の流通在庫は約四百本で、大半は各診療所が一歳児の予約用に押さえています。卸によれば、全国で出荷調整がかかっています。奥津町に回すということは、ほかの子どもの分から回すということです。'],
  [C('nation', ['請厚生勞動省協調廠商與鄰縣調撥', 'Ask the health ministry to arrange transfers from makers and neighbouring prefectures', '厚生労働省に、製造販売業者と近隣県からの融通の調整を求める'], ['三天後到貨，溫度紀錄器要跟著走', 'It arrives in three days, with a temperature logger in the box', '三日後に届く。温度記録計も一緒に運ぶ'], 'm.coord+4 grant:uptake:45', { cost: [3, 2] }),
    C('borrow', ['縣內調度：定期接種延後兩週', 'Reallocate within the prefecture and delay routine doses two weeks', '県内で融通し、定期接種を二週間遅らせる'], ['一歲的孩子晚兩週打，家長會記得', 'A one-year-old vaccinated two weeks late has parents who remember', '一歳児の接種が二週間遅れる。保護者は覚えている'], 'grant:uptake:30 trust-.02 m.coord-2'),
    C('wait', ['維持現狀，等下一批出貨', 'Leave it and wait for the next shipment', '現状のまま、次の出荷を待つ'], ['下一批是九月中', 'The next shipment is in mid September', '次の出荷は九月半ば'], 'seed+25 ho.seed+1')]);

E('e06', 1, 'city', { tags: 'community faith elderly' },
  ['住持的棚經', 'The priest\'s round of the household altars', '住職の棚経'],
  ['盂蘭盆的三天，寺裡的住持要到六十戶檀家誦經，每戶二十分鐘，喝一杯麥茶。住持三十八歲，是只打過一劑的那一代。他自己來保健中心問：「我去，會不會反而害了大家？」',
    'Over the three days of Obon the temple priest chants at the altars of sixty households, twenty minutes and a glass of barley tea in each. He is thirty-eight, of the one-dose generation. He comes to the health centre himself to ask: "If I go, might I be the one who harms them?"',
    'お盆の三日間、寺の住職は檀家六十軒を回って読経します。一軒二十分、麦茶を一杯。住職は三十八歳で、接種が一回だけの世代です。自分から保健センターに聞きに来ました。「私が回ることで、かえって皆さんに迷惑をかけませんか」。'],
  [C('porch', ['當天為住持接種，今年改在緣側誦經、不入內', 'Vaccinate him today, and this year he chants from the veranda without going in', '今日のうちに住職に接種し、今年は縁側からの読経にして家には上がらない'], ['檀家會說：住持想得周到', 'The households say the priest has thought it through', '檀家は言う。住職さんはよく考えてくださる'], 'trust+.03 m.request+4 ho.seed-1', { cost: [1, 0] }),
    C('temple', ['改為在本堂合同法要', 'Hold one joint service in the main hall instead', '本堂での合同法要に切り替える'], ['走不到寺裡的人，今年沒有人來誦經', 'For those who cannot walk to the temple, nobody chants this year', '寺まで歩けない人の家には、今年は誰も来ない'], 'trust-.01 seed+10'),
    C('usual', ['照往年的方式', 'As in other years', '例年どおりにする'], ['六十戶，平均年齡八十一歲', 'Sixty households with an average age of eighty-one', '六十軒、平均年齢は八十一歳'], 'seed+30 p(.3){ho.seed+1 trust-.03}{}')]);

E('e07', 1, 'dmat', { tags: 'hospital' },
  ['沒有負壓病房的醫院', 'A hospital with no negative-pressure room', '陰圧室のない病院'],
  ['町立奧津醫院六十床，沒有負壓病房。急診室和洗腎室共用一條走廊。今天又有兩位發燒出疹的病人自己開車來。最近的縣立中央醫院要九十分鐘。',
    'Okutsu municipal hospital has sixty beds and no negative-pressure room. The emergency room shares a corridor with the dialysis unit. Two more patients with fever and rash have driven themselves in today. The prefectural central hospital is ninety minutes away.',
    '町立奥津病院は六十床で、陰圧室はありません。救急外来と透析室は同じ廊下を使っています。今日も発熱と発疹の患者が二人、自分で車を運転して来ました。県立中央病院までは九十分です。'],
  [C('tent', ['在停車場設發燒門診，病人留在車上', 'Set up a fever clinic in the car park; patients stay in their cars', '駐車場に発熱外来を設け、患者は車内で待つ'], ['八月的車內，要有人每十分鐘去看一次', 'In August someone has to check each car every ten minutes', '八月の車内。十分おきに誰かが様子を見に行く'], 'sim.ipc+1 m.front+3 trust+.02 f.car_clinic', { cost: [2, 0] }),
    C('transfer', ['疑似病例一律轉送縣立中央醫院', 'Send every suspected case to the prefectural central hospital', '疑い例はすべて県立中央病院へ搬送する'], ['町上只有一輛救護車', 'The town has one ambulance', '町の救急車は一台'], 'sim.care+1 m.front+5 p(.3){trust-.03}{}', { cost: [3, 0] }),
    C('corridor', ['照常走急診', 'Use the emergency room as usual', '通常どおり救急外来で診る'], ['洗腎的病人每週來三次', 'The dialysis patients come three times a week', '透析の患者は週に三回通う'], 'seed+30 sim.ipc-1 f.dialysis_exposed')]);

// ---- Act 2: 送り火 / The send-off ------------------------------------------------------------------------------------
E('e08', 2, 'jihs', { tags: 'science comms vaccine', major: 1 },
  ['不是麻疹', 'It is not measles', '麻しんではなかった'],
  ['地方衛生研究所的麻疹 PCR 全部陰性。JIHS 的結果：與麻疹病毒相近但不同的病毒。這解釋了為什麼得過麻疹的長者也會發病。既有疫苗有沒有用，目前沒有人知道。',
    'Every measles PCR at the institute is negative. JIHS reports a virus close to measles and not the same. That explains why elderly people who had measles are falling ill. Whether the existing vaccine helps, nobody yet knows.',
    '地方衛生研究所の麻しんPCRはすべて陰性でした。JIHSの結果は、麻しんウイルスに近いが別のウイルス。子どものころ麻しんにかかった高齢者が発症する理由は、これで説明がつきます。今あるワクチンが効くのかどうかは、まだ誰にも分かりません。'],
  [C('candid', ['公開說明：是新病毒；疫苗可能有部分效果，仍建議補打；高齡者也要當心', 'Say it plainly: a new virus; the vaccine may partly work and is still advised; the elderly are not exempt', '率直に説明する。新しいウイルスであること。ワクチンは一部効く可能性があり、接種は引き続き勧めること。高齢者も例外ではないこと'], ['「可能」兩個字會被問一百次', 'You will be asked about the word "may" a hundred times', '「可能性」という言葉について、百回聞かれる'], 'trust+.04 cred+.03 m.share+8 ho.intel+2 info+.01 f.candid'),
    C('simple', ['只說「類似麻疹，請接種疫苗」', 'Say only "it resembles measles: please be vaccinated"', '「麻しんに似ています。ワクチンを受けてください」とだけ伝える'], ['好懂；長者會以為自己沒事', 'Easy to follow. The elderly will think they are safe', '分かりやすい。高齢者は自分は大丈夫だと思う'], 'grant:uptake:30 trust+.01 seed+20 f.elderly_assumed'),
    C('hold', ['等疫苗交叉保護的數據出來再說', 'Wait for data on cross-protection', 'ワクチンの交差防御のデータが出るまで待つ'], ['數據需要六週', 'The data need six weeks', 'データには六週間かかる'], 'cred-.03 info+.04 ho.intel-1 seed+25')]);

E('e09', 2, 'pref', { tags: 'movement', urgent: 1, major: 1 },
  ['回程的車潮', 'The return rush', 'Uターンラッシュ'],
  ['八月十六日，送火之後，返鄉的人要回大阪、廣島、東京。高速巴士、特急列車、出雲機場。知事沒有任何權限留住誰。能做的是在車站與道之驛擺一張桌子。',
    'On 16 August, after the send-off fires, those who came home go back to Osaka, Hiroshima and Tokyo by expressway coach, limited express and Izumo airport. The governor has no power to keep anybody. What can be done is to put a table at the station and at the roadside rest area.',
    '八月十六日、送り火のあと、帰省した人たちは大阪、広島、東京へ戻ります。高速バス、特急、出雲空港。知事に誰かを引き止める権限はありません。できるのは、駅と道の駅に机を一つ置くことです。'],
  [C('desk', ['設登記桌：留聯絡方式、發健康卡，並通知居住地保健所', 'A registration table: leave contact details, take a health card, and the home health centre is told', '受付机を置く。連絡先を預かり、健康カードを渡し、居住地の保健所に伝える'], ['七成的人會停下來登記', 'Seven in ten stop to register', '七割の人が足を止めて記入する'], 'sim.trace+1 m.share+6 ho.intel+2 ho.delay+1 f.return_desk', { cost: [2, 0] }),
    C('ask', ['呼籲有症狀者延後返程', 'Appeal to anyone with symptoms to delay the journey', '症状のある人に、帰りを遅らせるよう呼びかける'], ['星期一要上班', 'Work starts on Monday', '月曜から仕事がある'], 'm.request+2 seed+15'),
    C('none', ['不做', 'Do nothing', '何もしない'], ['車站很安靜', 'The station is peaceful', '駅は静かだ'], 'ho.seed+1 ho.intel-1 seed+30 f.returnees_untracked')]);

E('e10', 2, 'city', { tags: 'schools' },
  ['四十八個學生的學校', 'A school of forty-eight', '全校児童四十八人の学校'],
  ['奧津小學校八月二十五日開學，全校四十八人，兩位學生確診。教育委員會可以臨時停課。有校醫建議只讓沒有接種紀錄的孩子停止出席，全校有三位。',
    'Okutsu primary school reopens on 25 August with forty-eight pupils. Two are cases. The board of education may close it temporarily. A school doctor suggests excluding only the pupils with no vaccination record. There are three.',
    '奥津小学校の始業は八月二十五日。全校児童は四十八人で、二人が発症しています。教育委員会は臨時休業にできます。接種記録のない子どもだけを出席停止にしては、という学校医の意見もあります。該当するのは三人です。'],
  [C('close', ['全校停課一週，營養午餐改送便當到家', 'Close for a week and deliver school lunches to homes', '一週間の臨時休業とし、給食は弁当にして家に届ける'], ['送便當的人順便看看每個孩子', 'Whoever brings the lunch sees each child', '弁当を届ける人が、子ども一人ひとりの様子も見る'], 'sim.quarantine_fix+1 trust+.02 m.front+2 npi:schools:2:10', { cost: [1, 0] }),
    C('exclude', ['只讓三位未接種的學生停止出席', 'Exclude only the three unvaccinated pupils', '未接種の三人だけを出席停止にする'], ['全校都知道是哪三個人', 'The whole school knows which three', '誰の三人なのか、全校が知っている'], 'trust-.04 m.request-5 info+.03 f.kids_named'),
    C('open', ['照常開學，每天量體溫', 'Open as usual with daily temperature checks', '通常どおり始業し、毎朝検温する'], ['出疹前四天就有傳染力', 'They are infectious four days before the rash', '発疹の四日前から感染力がある'], 'seed+35 ho.seed+1')]);

E('e11', 2, 'city', { tags: 'vaccine-trust community', major: 1 },
  ['山上的那幾戶', 'The households up the valley', '谷の奥の数軒'],
  ['上游的集落有六戶移居者，出於各自的理由沒有讓孩子接種。其中一位母親是町上唯一的助產師。集落裡已有孩子發燒。町議員在議會上要求「公布地區名」。',
    'Six families who moved to the upper hamlet have, each for their own reasons, not vaccinated their children. One of the mothers is the town\'s only midwife. A child in the hamlet already has a fever. A councillor demands in the assembly that the district be named.',
    '上流の集落に、移住してきた家族が六軒あります。それぞれの事情で、子どもに予防接種を受けさせていません。母親の一人は、町でただ一人の助産師です。集落ではすでに子どもが熱を出しています。町議会で、ある議員が「地区名の公表」を求めました。'],
  [C('visit', ['由相熟的保健師登門，只帶體溫計與自己的電話號碼', 'Send the nurse they know to the door with a thermometer and her own telephone number', '顔なじみの保健師が訪ねる。持っていくのは体温計と、自分の電話番号だけ'], ['第一次她只坐了十五分鐘。第二次，是對方打來的', 'The first visit lasts fifteen minutes. The second time, they call her', '一度目は十五分だけ座って帰った。二度目は、向こうから電話が来た'], 'trust+.04 sim.ascertain+.05 sim.trace+1 m.request+4 ho.seed-1 f.valley_trust'),
    C('name', ['公布地區名並呼籲接種', 'Name the district and urge vaccination', '地区名を公表し、接種を呼びかける'], ['六戶都不再開門', 'Six doors stop opening', '六軒とも戸を開けなくなる'], 'trust-.05 sim.ascertain-.06 info+.04 m.request-6 ho.seed+1 f.valley_named'),
    C('letter', ['寄送正式的接種勸獎通知', 'Post a formal letter recommending vaccination', '接種勧奨の正式な通知を郵送する'], ['信會被讀，然後放進抽屜', 'The letter is read and put in a drawer', '通知は読まれ、引き出しにしまわれる'], 'seed+10')]);

E('e12', 2, 'city', { tags: 'elderly care' },
  ['日間照顧中心', 'The day-care centre', 'デイサービスセンター'],
  ['日間照顧中心每天接送四十位長者，上午泡澡、中午吃飯、下午唱歌。一位照服員確診。停辦的話，四十個家庭白天沒有人能照顧長者，其中十二位獨居。',
    'The day-care centre collects forty older people a day: a bath in the morning, lunch, singing in the afternoon. A care worker is a case. Close it, and forty households have nobody to look after an elder in the daytime. Twelve of the forty live alone.',
    'デイサービスセンターは毎日四十人のお年寄りを送迎します。午前は入浴、昼は食事、午後は歌です。介護職員の一人が発症しました。休止すれば、四十の家庭で日中の介護の担い手がいなくなります。うち十二人は独り暮らしです。'],
  [C('home', ['暫停到所服務，改為到宅訪視與送餐', 'Suspend attendance and switch to home visits and meals', '通所を休止し、訪問と配食に切り替える'], ['照服員一天能跑六戶', 'A care worker manages six homes a day', '職員一人が一日に回れるのは六軒'], 'sim.ipc+1 trust+.02 m.front+5 m.reach+0', { cost: [3, 0] }),
    C('small', ['分成每組八人，不唱歌', 'Split into groups of eight, and no singing', '八人ずつの組に分け、歌はやめる'], ['大家最期待的就是唱歌', 'The singing is what they come for', '皆が一番楽しみにしているのは歌'], 'sim.ipc+1 seed+8 fat+.01'),
    C('open', ['照常', 'As usual', '通常どおり'], ['接送車一趟坐八個人', 'The minibus seats eight', '送迎車は一度に八人を乗せる'], 'seed+35 p(.5){trust-.04 conf-.03}{}')]);

E('e13', 2, 'pref', { tags: 'workforce' },
  ['唯一的保健師', 'The only public health nurse', 'たった一人の保健師'],
  ['奧津町的保健師懷孕八個月，原訂下個月請產假。活疫苗她不能打。她說她可以做電話追蹤，但町上的人只認她的臉。縣可以派兩位支援保健師，他們不認得任何一條山路。',
    'The town\'s public health nurse is eight months pregnant and due to start leave next month. She cannot have a live vaccine. She says she can do the telephone follow-up, but hers is the face the town knows. The prefecture can send two nurses in support, who know none of the mountain roads.',
    '奥津町の保健師は妊娠八か月で、来月から産休の予定でした。生ワクチンは打てません。電話での追跡ならできると本人は言いますが、町の人が顔を知っているのは彼女だけです。県は応援の保健師を二人出せます。二人とも、山道は一本も知りません。'],
  [C('pair', ['她退到後方打電話，並把每一戶的事交代給支援人員', 'She moves to the telephones and briefs the newcomers on every household', '彼女は後方で電話を担当し、応援の二人に一軒ずつ引き継ぐ'], ['交接的筆記寫了四十頁，包括哪一家的狗會咬人', 'The handover notes run to forty pages, including whose dog bites', '引き継ぎのメモは四十ページ。どの家の犬がかむかまで書いてある'], 'm.front-6 trust+.03 sim.trace+1 m.coord+3', { cost: [2, 0] }),
    C('leave', ['請她立刻休假，支援人員接手', 'Send her on leave now and let the newcomers take over', '直ちに休んでもらい、応援の二人が引き継ぐ'], ['安全。第一週，沒有人替支援人員開門', 'Safe. For the first week nobody opens the door to the newcomers', '安全。最初の一週間、応援の二人に戸を開ける家はない'], 'm.front+2 sim.trace-1'),
    C('stay', ['尊重她的意願，讓她繼續外勤', 'Respect her wish and let her keep visiting', '本人の希望を尊重し、訪問を続けてもらう'], ['她沒有發病。這一次', 'She does not fall ill. This time', '彼女は発症しなかった。今回は'], 'sim.trace+1 p(.25){trust-.05 conf-.04 m.front+12}{}')]);

E('e14', 2, 'city', { tags: 'stigma misinformation' },
  ['外縣市車牌', 'Out-of-prefecture number plates', '県外ナンバー'],
  ['超市停車場有外縣市車牌的車被貼了紙條：「請回去」。被貼的其中一輛屬於來支援的保健師，另一輛屬於搬回來照顧父親的女兒。有人提議發「本町居民」貼紙。',
    'In the supermarket car park, cars with number plates from other prefectures have had notes stuck on them: "Go home." One belongs to a nurse sent in support. Another belongs to a daughter who moved back to care for her father. Somebody proposes issuing "resident of this town" stickers.',
    'スーパーの駐車場で、県外ナンバーの車に「帰ってください」という紙が貼られました。一台は応援に来た保健師の車、もう一台は父親の介護のために戻ってきた娘さんの車です。「町内在住者です」というステッカーを配ろうという案が出ています。'],
  [C('mayor', ['町長用防災無線親自廣播：病毒不看車牌', 'The mayor speaks on the disaster radio himself: the virus does not read number plates', '町長が自ら防災無線で話す。ウイルスはナンバープレートを見ません'], ['隔天，有人在那位女兒的車上放了一袋茄子', 'Next day somebody leaves a bag of aubergines on the daughter\'s car', '翌日、あの娘さんの車に、なすが一袋置かれていた'], 'trust+.04 info-.03 m.request+3'),
    C('sticker', ['發放居民貼紙', 'Issue resident stickers', '在住者ステッカーを配る'], ['等於承認沒有貼紙的車可以被貼紙條', 'It concedes that a car without one may be given a note', 'ステッカーのない車には紙を貼ってよい、と認めたことになる'], 'trust-.02 info+.02 sim.theatre+1'),
    C('ignore', ['不處理', 'Leave it', '対応しない'], ['支援保健師有一位請調回去', 'One of the support nurses asks to be sent back', '応援の保健師の一人が、戻りたいと申し出た'], 'info+.04 m.front+5 trust-.02')]);

// ---- Act 3: 過疎 / Thin country --------------------------------------------------------------------------------------
E('e15', 3, 'mhlw', { tags: 'law vaccine', major: 1 },
  ['用現有的疫苗，還是等', 'Use the vaccine we have, or wait', '今あるワクチンを使うか、待つか'],
  ['JIHS 的初步數據：打過兩劑麻疹疫苗的人，發病率低了大約六成，樣本很小。厚生勞動省可以依預防接種法啟動臨時接種，對象是只打過一劑或紀錄不明的成人。疫苗的全國供應量撐不起全部。',
    'Early data from JIHS: people with two doses of measles vaccine fall ill about sixty per cent less often, on small numbers. The ministry can open temporary vaccination under the Immunization Act for adults with one dose or no record. National supply cannot cover them all.',
    'JIHSの初期データでは、麻しんワクチンを二回受けた人の発症は六割ほど少ない。標本は小さいままです。厚生労働省は予防接種法に基づく臨時接種を始められます。対象は、一回接種か記録不明の成人。全国の供給量では全員には足りません。'],
  [C('ring', ['先打疫區與接觸者周圍，數據同步公開', 'Vaccinate the affected areas and around contacts first, and publish the data as it comes', '発生地域と接触者の周囲から接種し、データは随時公表する'], ['六成不是九成，要說清楚', 'Sixty is not ninety, and it has to be said', '六割は九割ではない。そこははっきり言う'], 'grant:uptake:90 sim.quarantine_fix+1 trust+.02 cred+.02 ho.seed-1 f.ring_vax', { cost: [14, 2] }),
    C('all', ['宣布全國一劑世代都可補打', 'Announce catch-up for the whole one-dose generation nationwide', '全国の一回接種世代を対象に追加接種を始めると発表する'], ['第二週，一歲幼兒的定期接種開始缺貨', 'In the second week routine doses for one-year-olds run short', '二週目、一歳児の定期接種分が不足し始める'], 'grant:uptake:60 trust-.03 m.front+6 m.coord-4', { cost: [20, 3] }),
    C('wait', ['等更完整的數據', 'Wait for fuller data', 'より確かなデータを待つ'], ['嚴謹的代價，是由奧津町的人付的', 'The price of rigour is paid by the people of Okutsu', '厳密さの代償を払うのは、奥津町の人たちだ'], 'seed+30 cred-.02 ho.seed+1')]);

E('e16', 3, 'pref', { tags: 'workforce hospital' },
  ['院長也發燒了', 'The doctor has a fever too', '院長も熱を出した'],
  ['診所的院長發燒了，七十二歲。町上還能看診的醫師剩下醫院的三位，其中一位是下個月就要回大學的研修醫。這不是災害，DMAT 的派遣要件不一定符合。',
    'The clinic doctor, who is seventy-two, has a fever. That leaves three doctors at the hospital, one of them a trainee due back at the university next month. This is not a disaster, and the conditions for sending DMAT may not be met.',
    '診療所の院長が熱を出しました。七十二歳です。町で診察できる医師は病院の三人だけになり、一人は来月大学に戻る研修医です。これは災害ではなく、DMATの派遣要件に当たるとは限りません。'],
  [C('univ', ['請縣與大學醫局派兩位醫師輪駐，並開辦巡迴診療車', 'Have the prefecture and the university department rotate two doctors in, and start a mobile clinic', '県と大学医局から医師二人の交代派遣を受け、巡回診療車を走らせる'], ['醫局長說：只能兩週', 'The department head says two weeks, no more', '医局長は言う。二週間だけです'], 'sim.care+1 m.front-5 m.reach+6 m.coord+4', { cost: [6, 1] }),
    C('online', ['以線上診療支援偏遠集落', 'Support the outlying hamlets with online consultations', 'オンライン診療で遠い集落を支える'], ['上游集落的手機只有一格訊號', 'The upper hamlet gets one bar of signal', '上流の集落は電波が一本しか立たない'], 'sim.care+1 m.reach+2 p(.4){trust-.02}{}', { cost: [2, 0] }),
    C('send', ['病人一律請到縣立中央醫院', 'Send every patient to the prefectural central hospital', '患者はすべて県立中央病院へ行ってもらう'], ['九十分鐘的山路，司機自己也八十歲', 'Ninety minutes of mountain road with an eighty-year-old at the wheel', '九十分の山道。運転するのも八十歳'], 'm.front+4 trust-.03 seed+10')]);

E('e17', 3, 'city', { tags: 'logistics elderly reach' },
  ['一天兩班的公車', 'Two buses a day', '一日二便のバス'],
  ['町營公車一天兩班，唯一的司機確診了。上游三個集落共九十位長者，沒有車，也沒有人能載。疫苗在保健中心的冰箱裡，離他們十四公里。',
    'The town bus runs twice a day and its only driver is a case. Ninety older people in the three upper hamlets have no car and nobody to drive them. The vaccine is in the health centre refrigerator, fourteen kilometres away.',
    '町営バスは一日二便で、ただ一人の運転手が発症しました。上流の三集落には九十人のお年寄りがいて、車も、乗せてくれる人もありません。ワクチンは十四キロ先、保健センターの冷蔵庫の中です。'],
  [C('mobile', ['把疫苗裝進保冷箱，用農協的輕型貨車到各集會所接種', 'Pack the vaccine in cool boxes and take it to each hamlet hall in the farm cooperative\'s light truck', 'ワクチンを保冷箱に入れ、農協の軽トラックで各集会所を回って接種する'], ['集會所的冷氣壞了，大家各自帶了扇子', 'The hall\'s air conditioning is broken. Everyone brings a fan', '集会所の冷房は壊れている。皆、うちわを持ってくる'], 'm.reach+10 grant:uptake:45 trust+.03 ho.seed-1', { cost: [2, 0] }),
    C('taxi', ['發計程車券', 'Issue taxi vouchers', 'タクシー券を配る'], ['町上的計程車有兩輛', 'The town has two taxis', '町のタクシーは二台'], 'm.reach+3', { cost: [3, 0] }),
    C('wait', ['等司機康復', 'Wait for the driver to recover', '運転手の回復を待つ'], ['兩週', 'Two weeks', '二週間'], 'm.reach-8 seed+20 trust-.02')]);

E('e18', 3, 'dmat', { tags: 'hospital workforce' },
  ['三位護理師的抗體', 'Three nurses and their antibodies', '看護師三人の抗体'],
  ['醫院清查職員的免疫紀錄：三位護理師沒有兩劑紀錄，其中兩位在唯一的療養病棟。讓她們停止上班，病棟就排不出夜班，三十位住院長者要轉到別處。',
    'The hospital checks staff immunity. Three nurses have no record of two doses, and two of them work on the only long-stay ward. Take them off duty and the ward cannot staff its nights, and thirty elderly inpatients must go elsewhere.',
    '病院が職員の免疫の記録を調べました。看護師三人に二回接種の記録がなく、うち二人は一つしかない療養病棟の所属です。勤務から外せば夜勤が組めず、入院中の高齢者三十人をよそに移すことになります。'],
  [C('jab', ['立即接種並調到非臨床工作三週，請鄰町醫院支援夜班', 'Vaccinate at once, move them off the wards for three weeks and borrow night staff from the next town', '直ちに接種して三週間は臨床から外し、隣町の病院から夜勤の応援を受ける'], ['鄰町的院長說：我們也只有剛好的人數', 'The director next door says they too have exactly enough people', '隣町の院長は言う。うちもぎりぎりの人数です'], 'sim.ipc+2 m.coord+3 m.front+3', { cost: [3, 1] }),
    C('mask', ['戴 N95 繼續上班', 'Keep them working in N95 masks', 'N95マスクを着けて勤務を続けてもらう'], ['十二小時的夜班，口罩會歪', 'On a twelve-hour night a mask slips', '十二時間の夜勤で、マスクはずれる'], 'sim.ipc+0 p(.35){seed+30 trust-.04 f.ward_outbreak}{}'),
    C('close', ['關閉療養病棟，病人轉院', 'Close the ward and transfer the patients', '療養病棟を閉じ、患者を転院させる'], ['三十位長者，最近的空床在六十公里外', 'Thirty elderly patients, and the nearest free beds are sixty kilometres away', '高齢の患者三十人。最も近い空床は六十キロ先'], 'sim.ipc+1 trust-.03 econ-.003')]);

E('e19', 3, 'pref', { tags: 'students border', major: 1 },
  ['暑期交流課程', 'The summer exchange course', '夏期交流プログラム'],
  ['縣立大學的暑期日語課程有二十八位台灣學生，上週被帶到奧津町體驗盆舞，還穿了浴衣。課程八月底結束，他們要從岡山機場飛桃園。大學的國際交流室問：我們需要做什麼嗎？',
    'Twenty-eight Taiwanese students are on the prefectural university\'s summer Japanese course. Last week they were taken to Okutsu for the Bon dance, in yukata. The course ends at the close of August and they fly from Okayama to Taoyuan. The international office asks whether there is anything it should do.',
    '県立大学の夏期日本語プログラムには、台湾の学生が二十八人います。先週、奥津町の盆踊りの体験に出かけ、浴衣も着ました。プログラムは八月末で終わり、岡山空港から桃園へ帰ります。大学の国際交流室が聞いてきました。何かしたほうがいいでしょうか。'],
  [C('check', ['逐一確認接種紀錄與症狀，未滿兩劑者補打，名單與結果提供台灣', 'Check each student\'s record and symptoms, vaccinate those short of two doses, and send the list and results to Taiwan', '一人ずつ接種歴と症状を確かめ、二回未満の学生には接種し、名簿と結果を台湾に伝える'], ['學生的黃色接種卡在台灣的家裡，要請爸媽拍照傳來', 'Their yellow vaccination cards are at home in Taiwan. Parents photograph them and send them over', '学生の黄色い接種カードは台湾の実家にある。親に写真を撮って送ってもらう'], 'm.share+10 ho.intel+3 ho.seed-2 ho.delay+2 trust+.02 f.students_checked', { cost: [2, 1] }),
    C('advise', ['發健康注意事項，請有症狀者就醫', 'Give them health advice and ask anyone with symptoms to see a doctor', '健康上の注意を配り、症状のある人は受診するよう伝える'], ['他們正忙著買伴手禮', 'They are busy buying souvenirs', '学生たちはお土産を買うのに忙しい'], 'ho.intel+1'),
    C('none', ['課程照常結業', 'Let the course finish as planned', 'プログラムは予定どおり修了させる'], ['結業式有合照，二十八個人站成兩排', 'There is a group photograph at the closing ceremony: twenty-eight people in two rows', '修了式で集合写真を撮る。二十八人が二列に並ぶ'], 'ho.seed+2 ho.intel-2 f.students_unchecked')]);

E('e20', 3, 'mhlw', { tags: 'vaccine prioritisation national' },
  ['大阪與東京的病例', 'Cases in Osaka and Tokyo', '大阪と東京の患者'],
  ['返鄉者把病毒帶回都市，大阪十二例、東京七例，都是三十五到五十五歲。全國性報紙的標題是「來自過疏地的病毒」。都市的診所開始湧入要求補打疫苗的人，一歲幼兒的定期接種被排擠。',
    'Returnees have taken the virus back to the cities: twelve cases in Osaka and seven in Tokyo, all aged thirty-five to fifty-five. A national paper\'s headline reads "virus from the depopulated countryside". City clinics fill with adults asking for vaccine, and routine doses for one-year-olds are squeezed.',
    '帰省者が都市にウイルスを持ち帰りました。大阪で十二人、東京で七人。いずれも三十五歳から五十五歳です。全国紙の見出しは「過疎地発のウイルス」。都市の診療所には追加接種を求める大人が押し寄せ、一歳児の定期接種が圧迫されています。'],
  [C('order', ['公布優先順序：幼兒定期接種、疫區、醫療照護人員、其餘成人', 'Publish an order of priority: routine infant doses, affected areas, health and care staff, then other adults', '優先順位を示す。乳幼児の定期接種、発生地域、医療・介護従事者、その他の成人'], ['排在第四的人最多，聲音也最大', 'The fourth group is the largest, and the loudest', '四番目の人が最も多く、声も最も大きい'], 'trust+.02 cred+.02 m.coord+4 fat+.01', { cost: [0, 2] }),
    C('market', ['不介入，由各診所自行安排', 'Stay out of it and let clinics manage', '介入せず、各診療所の判断に任せる'], ['先打到的是最會上網預約的人', 'Vaccine goes first to those best at booking online', '先に打てるのは、ネット予約のうまい人'], 'trust-.03 seed+20 m.reach-4'),
    C('headline', ['先處理標題：要求媒體更正用語', 'Deal with the headline first: ask the press to change its wording', 'まず見出しに対処する。報道に表現の修正を求める'], ['奧津町的人會感謝；疫苗的事還在原地', 'Okutsu will be grateful. The vaccine question has not moved', '奥津町の人は感謝する。ワクチンの問題は動いていない'], 'trust+.02 info-.02')]);

E('e21', 3, 'city', { tags: 'economy' },
  ['梨子熟了', 'The pears are ripe', '梨が熟れた'],
  ['九月是觀光梨園的旺季，今年的預約取消了八成。梨子不會等。農協提議改成宅配與無人販賣，需要町公所幫忙協調採收人手，因為往年來幫忙的是返鄉的子女。',
    'September is the season for pick-your-own pear orchards, and eight in ten bookings have been cancelled. Pears do not wait. The cooperative proposes mail order and unstaffed stalls, and needs the town office to help find pickers, since the usual helpers are the sons and daughters who came home.',
    '九月は観光梨園のかき入れ時ですが、今年は予約の八割が取り消されました。梨は待ってくれません。農協は宅配と無人販売への切り替えを提案しています。収穫の人手は役場に調整してほしいとのこと。例年手伝うのは、帰省した子どもたちだからです。'],
  [C('ship', ['補助宅配運費，並請已康復與已接種的居民協助採收', 'Subsidise delivery and ask recovered and vaccinated residents to help pick', '宅配の送料を補助し、回復した人と接種済みの住民に収穫を手伝ってもらう'], ['紙箱上印了一句話：奧津的梨子，今年也很甜', 'The boxes are printed with one line: Okutsu pears are sweet again this year', '箱には一言刷ってある。奥津の梨は、今年も甘い'], 'econ+.006 trust+.03 m.request+3', { cost: [3, 0] }),
    C('open', ['梨園照常開放', 'Open the orchards as usual', '梨園を通常どおり開く'], ['來的客人不多，來的病毒也許不少', 'Few visitors come. Perhaps rather more virus', '客はあまり来ない。ウイルスはそうでもないかもしれない'], 'econ+.003 seed+20'),
    C('nothing', ['這不是防疫的事', 'This is not a health matter', '感染症対策の仕事ではない'], ['十月，兩戶梨農決定不再種了', 'In October two growers decide to stop', '十月、二軒の梨農家がやめると決めた'], 'econ-.006 trust-.02')]);

// ---- Act 4: 帰りの便 / The flight home --------------------------------------------------------------------------------
E('e22', 4, 'mhlw', { tags: 'data-sharing', major: 1 },
  ['給台灣的那封信', 'The letter to Taiwan', '台湾への一通'],
  ['台灣把麻疹列為需要通報的傳染病，但這不是麻疹。台灣的實驗室沒有這個病毒的檢驗方法，醫師看到發燒出疹的大學生，驗出來會是陰性，然後讓他回宿舍。',
    'Measles is notifiable in Taiwan. This is not measles. Taiwan\'s laboratories have no assay for this virus, and a doctor who sees a university student with fever and rash will get a negative result and send the student back to the dormitory.',
    '台湾で麻しんは届出の対象です。しかし、これは麻しんではありません。台湾の検査機関にはこのウイルスの検査法がなく、発熱と発疹の大学生を診た医師は、陰性の結果を見て、学生を寮に帰すことになります。'],
  [C('assay', ['提供引子序列、陽性對照與病例定義', 'Send primer sequences, a positive control and the case definition', 'プライマー配列、陽性コントロール、症例定義を提供する'], ['陽性對照要用乾冰空運，報關文件有九張', 'The control travels on dry ice with nine customs forms', '陽性コントロールはドライアイスで空輸。通関書類は九枚'], 'm.share+15 ho.intel+4 ho.delay+2 sol+.03 cred+.02 f.assay_shared', { cost: [2, 2] }),
    C('paper', ['只寄病例定義與臨床說明', 'Send only the case definition and clinical notes', '症例定義と臨床の説明だけを送る'], ['醫師知道要懷疑，實驗室驗不出來', 'Doctors know to suspect it. The laboratory cannot confirm it', '医師は疑うことを知る。検査機関は確かめられない'], 'm.share+6 ho.intel+1'),
    C('journal', ['等論文刊出', 'Wait for the paper', '論文の掲載を待つ'], ['預計十一月', 'Expected in November', '掲載は十一月の見込み'], 'm.share-8 ho.intel-2 cred-.02')]);

E('e23', 4, 'quarantine', { tags: 'airport handoff', urgent: 1, major: 1 },
  ['岡山機場，二十八件浴衣', 'Okayama airport, twenty-eight yukata', '岡山空港、二十八枚の浴衣'],
  ['交流課程的學生在岡山機場託運行李，每個人的箱子裡都有一件浴衣。帶隊老師傳訊息給國際交流室：有一位學生昨晚開始發燒，今天早上脖子後面有紅點。「她說她沒事，她想回家。」',
    'The exchange students are checking in at Okayama, each with a yukata in the suitcase. Their teacher messages the international office: one student has had a fever since last night and this morning has red spots on the back of her neck. "She says she is fine. She wants to go home."',
    '交流プログラムの学生たちが岡山空港で荷物を預けています。どのスーツケースにも浴衣が一枚入っています。引率の教員から国際交流室にメッセージが届きました。昨夜から熱のある学生が一人いて、けさ、首の後ろに赤い発疹が出ています。「本人は大丈夫だと言っています。家に帰りたいそうです」。'],
  [C('stay', ['請她與同寢室的兩位留下，大學負擔食宿與改票，並通知家長與台灣疾管署', 'Ask her and her two room-mates to stay; the university pays board and rebooking, and tells the parents and Taiwan CDC', '本人と同室の二人に残ってもらう。滞在費と航空券の変更は大学が負担し、保護者と台湾の疾病管制署に連絡する'], ['她在電話裡哭了，媽媽說：聽老師的話', 'She cries on the telephone. Her mother says: do as your teacher tells you', '彼女は電話口で泣いた。母親は言った。先生の言うとおりにしなさい'], 'ho.seed-2 ho.delay+2 ho.intel+2 trust+.02 f.student_held', { cost: [2, 1] }),
    C('notify', ['讓全團登機，把座位表與症狀傳給台灣', 'Let them all board and send Taiwan the seat map and symptoms', '全員を搭乗させ、座席表と症状を台湾に伝える'], ['桃園會有人在等她', 'Somebody will be waiting for her at Taoyuan', '桃園で、誰かが彼女を待っている'], 'ho.intel+3 m.share+6 ho.seed+1'),
    C('board', ['尊重本人意願', 'Respect her wishes', '本人の意思を尊重する'], ['飛機上她旁邊坐著一位抱嬰兒的母親', 'On the aircraft she sits next to a mother with a baby', '機内で彼女の隣に座ったのは、赤ん坊を抱いた母親だった'], 'ho.seed+3 ho.var+1 ho.intel-1 f.student_flew')]);

E('e24', 4, 'pref', { tags: 'exit-strategy' },
  ['四週沒有新病例', 'Four weeks without a case', '四週間、新しい患者なし'],
  ['最後一位病例發病至今二十六天。觀光協會希望知事在秋祭前宣布「終息」。保健所說，麻疹的慣例是等四週，但這個病毒的潛伏期上限還不確定。',
    'It is twenty-six days since the last case fell ill. The tourism association wants the governor to declare the outbreak over before the autumn festival. The health centre says the convention for measles is four weeks, and the upper limit of this virus\'s incubation period is not yet certain.',
    '最後の患者の発症から二十六日。観光協会は、秋祭りの前に知事が「終息」を宣言することを望んでいます。保健所によれば、麻しんの慣例は四週間ですが、このウイルスの潜伏期間の上限はまだ確定していません。'],
  [C('six', ['等滿六週，期間每週公布監測結果', 'Wait six weeks and publish surveillance results each week', '六週間待ち、その間は毎週、監視の結果を公表する'], ['秋祭照辦，只是不叫「終息紀念」', 'The festival goes ahead. It is not called a celebration of the end', '秋祭りは開く。「終息記念」とは呼ばない'], 'cred+.03 trust+.02 econ-.002 ho.intel+1'),
    C('four', ['滿四週即宣布', 'Declare at four weeks', '四週間で宣言する'], ['多半沒事', 'It will probably be fine', 'たぶん大丈夫だろう'], 'econ+.005 p(.25){cred-.05 trust-.04 seed+20}{trust+.01}'),
    C('now', ['現在就宣布', 'Declare now', '今すぐ宣言する'], ['觀光協會的海報今晚就能送印', 'The tourism posters can go to print tonight', '観光協会のポスターは今夜にも印刷に回せる'], 'econ+.008 cred-.03 p(.4){seed+30 trust-.05}{}')]);

E('e25', 4, 'city', { tags: 'aftermath budget' },
  ['院長的信', 'The doctor\'s letter', '院長からの手紙'],
  ['診所院長康復了。他寫信給町長：他想在明年春天退休，除非有人來接。町的預算委員會上，有三個提案，錢只夠一個。',
    'The clinic doctor has recovered. He writes to the mayor that he means to retire next spring unless somebody comes to take over. The budget committee has three proposals and money for one.',
    '診療所の院長は回復しました。そして町長に手紙を書きました。後任が来ないかぎり、来春で引退したい、と。町の予算委員会には案が三つあり、予算は一つ分しかありません。'],
  [C('doctor', ['醫師招募與診所承接的補助', 'A grant to recruit a doctor and hand on the clinic', '医師の招へいと診療所の承継への補助'], ['下一次，第一通電話還是會從這間診所打出來', 'Next time the first telephone call will still come from this clinic', '次のときも、最初の電話はこの診療所からかかってくる'], 'trust+.04 m.reach+6 sim.care+1', { cost: [0, 0] }),
    C('registry', ['成人接種紀錄數位化，與母子手冊連結', 'Digitise adult vaccination records and link them to the handbooks', '成人の接種記録を電子化し、母子手帳とつなぐ'], ['下一次，不必再去翻佛壇的抽屜', 'Next time nobody has to search the altar drawer', '次は、仏壇の引き出しを探さなくて済む'], 'm.share+6 cred+.02 ho.intel+1'),
    C('nurse', ['增聘一位保健師', 'Hire a second public health nurse', '保健師を一人増やす'], ['下一次，她不必一個人記住三千一百個人', 'Next time she will not have to hold 3,100 people in her head alone', '次は、彼女が一人で三千百人を覚えていなくて済む'], 'm.front-8 sim.trace+1 trust+.02')]);

// ---- Investigation scenes ------------------------------------------------------------------------------------------
const SCENES = [
  caseFile({
    id: 'ab-jp-obon-waiting-room', scenario: id, act: 1, year: 2029, place: ['日本島根縣・奧津町（虛構）', 'Okutsu, Shimane, Japan (fictional)', '島根県・奥津町（架空）'], lat: 35.05, lon: 132.6,
    title: ['掛號簿', 'The register', '受付簿'],
    teaser: ['男孩十點零五分進候診室，十點五十五分離開。誰算是接觸者？', 'The boy entered the waiting room at 10.05 and left at 10.55. Who counts as a contact?', '男の子は十時五分に待合室に入り、十時五十五分に出た。接触者は誰か。'],
    pov: ['奧津町的保健師', 'The public health nurse of Okutsu', '奥津町の保健師'], tags: ['field-craft', 'airborne', 'exposure-window', 'line-list'], difficulty: 2,
    exhibit: xTable(['當日上午掛號簿（摘錄）', 'That morning\'s register (extract)', '当日午前の受付簿（抜粋）'],
      [['掛號時間', 'Registered', '受付時刻'], ['離開時間', 'Left', '退出時刻'], ['人數', 'People', '人数']],
      [['09:00–09:55', '09:20–10:00', 9], ['10:05–10:55', '10:30–11:40', 11], ['11:00–12:50', '11:30–13:10', 8], ['13:00–', '13:20–', 3]],
      ['候診室沒有窗戶，冷氣為循環式。男孩 10:05 到、10:55 離開。', 'The waiting room has no window and the air conditioner recirculates. The boy arrived at 10.05 and left at 10.55.', '待合室に窓はなく、冷房は循環式。男の子は十時五分に来て、十時五十五分に出た。']),
    intro: [['院長把掛號簿影印給你。「和他同時在候診室的有十一個人。」他說。你記得麻疹的指引上寫的不只是「同時」。', 'The doctor gives you a photocopy of the register. "Eleven people were in the waiting room with him," he says. You remember that the measles guidance says more than "with".', '院長が受付簿のコピーをくれました。「同じ時間に待合室にいたのは十一人です」。あなたは、麻しんの手引きに書いてあるのが「同じ時間」だけではないことを覚えています。'],
    [['window', ['把他離開後兩小時內進來的人也算進去', 'Include those who came in during the two hours after he left', '彼が出たあと二時間以内に入った人も含める'], 2], ['same', ['先聯絡同時在場的十一人', 'Start with the eleven who were there with him', 'まず同じ時間にいた十一人に連絡する'], 1], ['next', ['只聯絡坐在他旁邊的人', 'Contact only those who sat next to him', '隣に座った人だけに連絡する'], 0]]],
    deduce: ['single', ['依空氣傳播疾病的做法，需要聯絡的人數是？', 'By the practice for airborne disease, how many people need to be contacted?', '空気感染する病気の考え方では、連絡すべき人数は。'],
      [['11', '11 人', '11', '十一人'], ['19', '19 人', '19', '十九人'], ['31', '31 人', '31', '三十一人']],
      '19', ['同時在場的十一人，加上他離開後兩小時內（到 12:55）掛號的八人。九點那一批在他抵達前就離開了，下午一點的三人已超過兩小時。病毒可以在沒有人的房間裡等人。',
        'The eleven who were present, plus the eight who registered within two hours of his leaving, up to 12.55. The nine o\'clock group had gone before he came, and the three at one o\'clock were past the two hours. A virus can wait for people in an empty room.',
        '同じ時間にいた十一人と、彼が出たあと二時間以内（十二時五十五分まで）に受付した八人です。九時台の人は彼が来る前に帰っており、午後一時の三人は二時間を過ぎています。ウイルスは、誰もいない部屋で人を待つことができます。']],
    turn: [['十九人裡有十四位超過七十歲。院長說：「長輩小時候都得過麻疹，不用管。」阿嬤的例子在你腦子裡。', 'Fourteen of the nineteen are over seventy. The doctor says: "The old ones all had measles as children. Leave them." You are thinking of the grandmother.', '十九人のうち十四人は七十歳を超えています。院長は言います。「年配の方は子どものころに皆かかっている。放っておいていい」。あなたの頭には、あの祖母のことがあります。'],
    [['everyone', ['不論年齡，十九人全部做健康觀察', 'Monitor all nineteen whatever their age', '年齢にかかわらず、十九人全員を健康観察する'], 2], ['young', ['只追五位七十歲以下的', 'Follow only the five under seventy', '七十歳未満の五人だけを追う'], 0]]],
    close: [['當晚你寫了給保健所的報告。', 'That evening you write to the health centre.', 'その晩、保健所あての報告を書きます。'],
      ['十九人、全年齡、附註「高齡者亦發病」', 'Nineteen people, all ages, with the note "an elderly person has also fallen ill"', '十九人、全年齢。「高齢者も発症」と付記する'], ['十九人，高齡者列為低風險', 'Nineteen people, with the elderly marked low risk', '十九人。高齢者は低リスクと記す'], ['十一人', 'Eleven people', '十一人']],
    endings: {
      good: ['triumphant', ['附註', 'The note', '付記'], ['那一行附註讓保健所的醫師多看了兩眼，把檢體直接送去了 JIHS。十九人裡後來有六人發病，全部在第一天就被找到。', 'The note makes the medical officer look twice and send the specimens straight to JIHS. Six of the nineteen later fall ill, and every one was found on the first day.', 'その一行の付記で、保健所の医師は立ち止まり、検体を直接JIHSに送りました。十九人のうち六人がのちに発症しましたが、全員、最初の日に把握されていました。'], [['ab.ho.delay', 1], ['ab.ho.seed', -1]]],
      mid: ['bittersweet', ['低風險', 'Low risk', '低リスク'], ['十九人都在名單上，但長者沒有人天天打電話問。兩位長者發病後在家躺了四天才被發現。', 'All nineteen are on the list, but nobody telephones the older ones each day. Two of them lie ill at home for four days before anyone knows.', '十九人は名簿に載りましたが、高齢者に毎日電話する人はいませんでした。二人が発症し、自宅で四日間寝込んでから見つかりました。'], []],
      bad: ['grim', ['同時在場', 'Present at the same time', '同じ時間にいた人'], ['十一人都聯絡到了。另外的八個人裡，有一位是日間照顧中心的照服員。', 'All eleven are reached. Among the other eight is a care worker from the day-care centre.', '十一人には連絡がつきました。残りの八人のなかに、デイサービスセンターの介護職員がいました。'], [['ab.ho.seed', 1]]],
    },
    debrief: {
      history: ['虛構案例。麻疹病毒可在密閉空間的空氣中存留，最長約兩小時；因此接觸者的定義包括病人離開後一段時間內進入同一空間的人。這是醫療機構候診室反覆發生群聚的原因。',
        'A fictional case. Measles virus can remain in the air of an enclosed space for up to about two hours, so contacts include people who entered the same space for a period after the patient left. It is why waiting rooms produce clusters again and again.',
        '架空の事例です。麻しんウイルスは、閉じた空間の空気中に最長で二時間ほど残ることがあります。そのため接触者には、患者が去ったあとしばらくのあいだに同じ空間に入った人も含まれます。医療機関の待合室で集団発生が繰り返される理由です。'],
      lessons: [['空氣傳播的接觸者，用「空間與時間」定義，不是用「距離」。', 'For airborne spread, define contacts by space and time, not by distance.', '空気感染の接触者は「距離」ではなく「空間と時間」で定義します。'],
        ['「這一群人應該有免疫」是假設，需要被眼前的病例檢驗。', '"These people must be immune" is an assumption, to be tested against the case in front of you.', '「この人たちには免疫があるはず」は仮定であり、目の前の症例で確かめるものです。']],
      sources: ['WHO. Measles fact sheet', 'CDC. Interim infection prevention and control recommendations for measles in healthcare settings'],
      dramatized: ['診所、掛號簿與人數皆為虛構。', 'The clinic, the register and the numbers are invented.', '診療所、受付簿、人数はすべて架空です。'],
    },
  }),
  caseFile({
    id: 'ab-jp-obon-birth-years', scenario: id, act: 2, year: 2029, place: ['日本島根縣・奧津町（虛構）', 'Okutsu, Shimane, Japan (fictional)', '島根県・奥津町（架空）'], lat: 35.05, lon: 132.6,
    title: ['出生年', 'Years of birth', '生まれ年'],
    teaser: ['如果這是麻疹，病例的年齡分布應該只有一個缺口。這張表有兩個。', 'If this were measles the age distribution would show one gap. This table shows two.', '麻しんなら、年齢分布の穴は一つのはず。この表には二つある。'],
    pov: ['JIHS 派遣的實地疫學專家', 'A field epidemiologist sent by JIHS', 'JIHSから派遣された実地疫学専門家'], tags: ['field-craft', 'attack-rate', 'immunity-gap', 'vaccine-preventable'], difficulty: 3,
    exhibit: xTable(['盆舞參加者的發病率', 'Attack rates among people at the Bon dance', '盆踊り参加者の発症率'],
      [['年齡層', 'Age group', '年齢層'], ['參加', 'Attended', '参加'], ['發病', 'Ill', '発症'], ['背景', 'Background', '背景']],
      [['0–19', 46, 2, L(['兩劑世代', 'Two-dose generation', '二回接種世代'])], ['20–34', 38, 3, L(['兩劑或補種', 'Two doses or catch-up', '二回または追加接種'])], ['35–55', 74, 22, L(['一劑或零劑', 'One dose or none', '一回または未接種'])], ['56–69', 52, 4, L(['自然感染', 'Natural infection', '自然感染'])], ['70+', 90, 27, L(['自然感染', 'Natural infection', '自然感染'])]]),
    intro: [['縣府的簡報已經寫好標題：「一劑世代的麻疹」。簡報很順，只有最後一列不聽話。', 'The prefecture\'s briefing already has its title: "Measles in the one-dose generation". It reads well. Only the last row will not behave.', '県の説明資料の題はもう決まっています。「一回接種世代の麻しん」。筋はよく通っています。言うことを聞かないのは、最後の行だけです。'],
    [['rates', ['每一列都算出發病率', 'Work out the attack rate for every row', 'すべての行で発症率を出す'], 2], ['mid', ['集中看 35–55 歲', 'Concentrate on ages 35 to 55', '三十五〜五十五歳に絞って見る'], 1], ['title', ['標題沒問題', 'The title is fine', '題はこのままでよい'], 0]]],
    deduce: ['single', ['哪一列最不符合「這是麻疹」的假設？', 'Which row fits worst with the idea that this is measles?', '「これは麻しんだ」という仮説に最も合わない行は。'],
      [['kids', '0–19 歲：4%', 'Ages 0–19: 4%', '〇〜十九歳：四％'], ['mid', '35–55 歲：30%', 'Ages 35–55: 30%', '三十五〜五十五歳：三十％'], ['old', '70 歲以上：30%', 'Ages 70 and over: 30%', '七十歳以上：三十％']],
      'old', ['七十歲以上的人幾乎都在童年得過麻疹，終身免疫，發病率應該接近零。這裡卻和一劑世代一樣高。可能的解釋：這不是麻疹病毒，而自然感染留下的免疫比兩劑疫苗更早消退或更窄。五十六到六十九歲較低，可能只是他們比較少進到室內休息區。',
        'Almost everyone over seventy had measles in childhood and should be immune for life, with an attack rate near zero. Here it is as high as in the one-dose generation. A possible explanation: this is not measles virus, and immunity from old natural infection is narrower or has faded further than that from two doses. The lower figure at 56 to 69 may only mean they spent less time in the indoor rest area.',
        '七十歳以上はほぼ全員が子どものころ麻しんにかかっており、終生免疫で発症率はゼロに近いはずです。ここでは一回接種世代と同じ高さです。考えられる説明は、これは麻しんウイルスではなく、昔の自然感染による免疫は二回接種より狭いか、弱まっている、というものです。五十六〜六十九歳が低いのは、屋内の休憩所にあまり入らなかっただけかもしれません。']],
    turn: [['縣的課長不太高興：「你的意思是，我們叫大家打的疫苗可能沒用？」', 'The prefectural director is not pleased. "Are you telling me the vaccine we are asking everyone to take may not work?"', '県の課長は不機嫌です。「つまり、皆に勧めているワクチンは効かないかもしれない、と言いたいのか」。'],
    [['nuance', ['不是：兩劑世代的發病率明顯較低。疫苗有用，但長者不能被排除在外', 'No: the two-dose generation is clearly doing better. The vaccine helps, and the elderly cannot be left out', '違います。二回接種世代の発症率は明らかに低い。ワクチンは役に立ちます。ただ、高齢者を対象外にはできません'], 2], ['back', ['退一步：樣本太小，不下結論', 'Step back: the numbers are small and no conclusion can be drawn', '一歩引く。標本が小さく、結論は出せない'], 0]]],
    close: [['簡報要在一小時後送給知事。', 'The briefing goes to the governor in an hour.', '説明資料は一時間後に知事へ上がります。'],
      ['改題：「非典型：高齡者亦為高風險」，並建議送 JIHS 定序', 'New title: "Atypical: the elderly are also at high risk", with a recommendation to sequence at JIHS', '題を変える。「非典型：高齢者も高リスク」。JIHSでの配列解析を提案する'], ['維持標題，加註「高齡病例待查」', 'Keep the title and add "elderly cases under review"', '題はそのまま、「高齢の症例は調査中」と注記する'], ['維持原樣', 'Leave it as it is', '元のままにする']],
    endings: {
      good: ['triumphant', ['第五列', 'The fifth row', '五行目'], ['知事問了一個問題：「所以日間照顧中心也要管？」你說是。那天下午，照顧中心改成了到宅服務。', 'The governor asks one question: "So the day-care centre has to be dealt with too?" You say yes. That afternoon the centre switches to home visits.', '知事の質問は一つでした。「ということは、デイサービスも対象か」。はい、とあなたは答えます。その日の午後、センターは訪問に切り替わりました。'], [['ab.ho.delay', 1], ['ab.ho.intel', 1], ['ab.ho.seed', -1]]],
      mid: ['bittersweet', ['待查', 'Under review', '調査中'], ['註記留在第七頁。四天後 JIHS 的結果出來，所有人回頭去找那一頁。', 'The note stays on page seven. Four days later the JIHS result arrives and everyone goes back to find that page.', '注記は七ページ目に残りました。四日後にJIHSの結果が届き、皆がそのページを探しに戻りました。'], []],
      bad: ['grim', ['一劑世代的麻疹', 'Measles in the one-dose generation', '一回接種世代の麻しん'], ['簡報很成功。全町的長者都聽到了同一句話：您小時候得過，不用擔心。', 'The briefing is a success. Every older person in town hears the same sentence: you had it as a child, there is nothing to worry about.', '説明はうまくいきました。町じゅうのお年寄りが同じ言葉を聞きます。子どものころにかかっていますから、ご心配なく。'], [['ab.ho.seed', 1], ['ab.ho.intel', -1]]],
    },
    debrief: {
      history: ['虛構案例。真實世界中，日本曾因部分世代僅接種一劑而在成人間發生麻疹流行，並於二〇一五年獲世界衛生組織認定消除本土麻疹；此後的群聚多由境外移入引發。本案例的病毒與數字為虛構。',
        'A fictional case. In reality Japan saw measles among adults of generations given a single dose, and was verified by WHO in 2015 as having eliminated endemic measles; clusters since then have mostly followed importation. The virus and figures here are invented.',
        '架空の事例です。現実の日本でも、接種が一回だけだった世代の成人で麻しんの流行が起きました。二〇一五年にはWHOから土着の麻しんの排除を認定され、その後の集団発生は主に輸入例がきっかけです。この事例のウイルスと数字は架空です。'],
      lessons: [['一個漂亮的標題最危險的地方，是它讓人不再看不合的那一列。', 'The danger in a good title is that people stop reading the row that does not fit.', 'よくできた題の危うさは、合わない行を誰も見なくなることです。'],
        ['向決策者報告不確定性時，同時說清楚「哪些建議不變」。', 'When you report uncertainty to a decision-maker, say at the same time which advice does not change.', '不確かさを報告するときは、「変わらない助言はどれか」も同時に伝えます。']],
      sources: ['WHO Western Pacific Region. Japan verified as achieving measles elimination, 2015', 'WHO. Measles fact sheet'],
      dramatized: ['表中人數與病毒皆為虛構。', 'The numbers in the table and the virus are invented.', '表の人数とウイルスは架空です。'],
    },
  }),
];

const ENDINGS = [
  END('seven_drums', 'triumphant', { priority: 40, when: 'f.valley_trust f.candid m.reach>=50 trust>=.55', ho: { delay: 2, seed: -1, intel: 2 } },
    ['七面太鼓', 'Seven drums', '七つの太鼓'],
    ['奧津町的病例停在六十一人，三人過世，都超過八十五歲。隔年的盂蘭盆，七個集落照舊分開跳了一晚，因為大家發現這樣離家比較近。',
      'Cases in Okutsu stopped at sixty-one. Three people died, all over eighty-five. At the next Obon the seven hamlets danced separately again, having found it was closer to home that way.',
      '奥津町の患者は六十一人で止まりました。亡くなったのは三人、いずれも八十五歳を超えていました。翌年のお盆、七つの集落は今度も別々に踊りました。そのほうが家から近いと分かったからです。'],
    ['台灣在學生返國前就收到檢驗方法與名單。台中的大學健康中心知道要找誰，也知道驗什麼。', 'Taiwan had the assay and the list before the students flew. The university health centre in Taichung knows whom to look for and what to test.', '台湾は、学生の帰国前に検査法と名簿を受け取っていました。台中の大学の保健センターは、誰を探し、何を検査すればよいかを知っています。']),
  END('named_valley', 'grim', { priority: 35, when: 'f.valley_named', ho: { seed: 1, intel: -1 } },
    ['被點名的山谷', 'The valley that was named', '名指しされた谷'],
    ['上游集落的六戶在冬天前搬走了四戶，其中包括町上唯一的助產師。疫情結束了。隔年，奧津町出生的孩子是零個，不過這和病毒的關係，沒有人說得清楚。',
      'Four of the six families in the upper hamlet moved away before winter, among them the town\'s only midwife. The outbreak ended. The following year no child was born in Okutsu, though how much that has to do with the virus nobody can say.',
      '上流の集落の六軒のうち四軒が、冬が来る前に引っ越しました。町でただ一人の助産師もそのなかにいます。流行は終わりました。翌年、奥津町で生まれた子どもはゼロでした。それがウイルスとどこまで関係するのか、誰にも言えません。'],
    ['台灣收到的病例定義裡有一句「疫苗猶豫族群」。這句話被媒體先讀到了。', 'The case definition Taiwan receives contains the words "vaccine-hesitant group". The press reads that phrase first.', '台湾に届いた症例定義には「ワクチンをためらう集団」という一節がありました。その言葉を、まず報道が読みました。'], ),
  END('ward_lost', 'grim', { priority: 30, when: 'f.ward_outbreak', ho: { seed: 1, var: 1 } },
    ['療養病棟', 'The long-stay ward', '療養病棟'],
    ['療養病棟的三十位住院長者裡，十九位發病，七位過世。醫院在十一月關閉了那個病棟，之後沒有再開。',
      'Of the thirty elderly patients on the long-stay ward, nineteen fell ill and seven died. The hospital closed the ward in November and has not reopened it.',
      '療養病棟に入院していた高齢者三十人のうち、十九人が発症し、七人が亡くなりました。病院は十一月にその病棟を閉じ、再開していません。'],
    ['台灣的醫院感染管制師讀到這份報告時，第一件事是去查自己院內的職員接種紀錄。', 'When hospital infection-control nurses in Taiwan read the report, the first thing they do is check their own staff vaccination records.', '台湾の病院の感染管理担当者は、この報告を読んで、まず自院の職員の接種記録を確かめに行きました。']),
  END('send_off', 'bittersweet', { priority: 10, when: 'day>=0', ho: {} },
    ['送火', 'The send-off fires', '送り火'],
    ['疫情跟著返鄉的人離開了山谷，在都市裡又繞了兩個月才平息。奧津町比全國早一個月恢復平靜。平靜在這裡，本來就不是稀有的東西。',
      'The outbreak left the valley with the people going home and went round the cities for two more months before it settled. Okutsu was quiet a month before the rest of the country. Quiet was never in short supply here.',
      '流行は、帰っていく人たちとともに谷を離れ、都市でさらに二か月巡ってから収まりました。奥津町は全国より一か月早く静けさを取り戻しました。静けさは、もともとここで不足していたものではありません。'],
    ['台灣拿到一份完整但遲到的報告。學生已經回到宿舍兩週了。', 'Taiwan receives a complete report, late. The students have been back in their dormitory for a fortnight.', '台湾に届いた報告は、完全で、遅れていました。学生たちが寮に戻って、もう二週間です。']),
];

export default scenario({
  id, key: 'obon', country: 'JPN', cc: 'jp', difficulty: 3,
  title: L(['迎火', 'Welcome Fires', '迎え火']),
  tagline: L(['一年裡只有這三天，山谷的人口會加倍。', 'For three days a year the valley\'s population doubles.', '一年のうち三日だけ、谷の人口は倍になる。']),
  synopsis: L(['二〇二九年八月，島根縣山區的奧津町，人口三千一百、高齡化率五成一。盂蘭盆返鄉的孩子帶回一種像麻疹的出疹熱，先找上只打過一劑的中年人，再找上大家以為有免疫的長者。一間診所、一位保健師、一天兩班公車。八月底，一群來體驗盆舞的台灣學生要飛回桃園。',
    'August 2029, in Okutsu in the hills of Shimane: 3,100 people, fifty-one per cent of them over sixty-five. A child home for Obon brings a rash fever that looks like measles. It finds the middle-aged who had one dose, then the elderly whom everyone thought immune. One clinic, one public health nurse, two buses a day. At the end of August a group of Taiwanese students who came for the Bon dance fly home to Taoyuan.',
    '二〇二九年八月、島根県の山あいの奥津町。人口三千百人、高齢化率五十一％。お盆に帰省した子どもが、麻しんに似た発疹熱を持ち帰ります。まず一回接種の中年世代に、次に、免疫があると思われていた高齢者に広がります。診療所は一つ、保健師は一人、バスは一日二便。八月末、盆踊りを体験しに来た台湾の学生たちが桃園へ帰ります。']),
  era: { year: 2029, startISO: '2029-08-11' },
  setting: { place: L(['日本島根縣山區（虛構的奧津町）', 'Upland Shimane, Japan (the fictional town of Okutsu)', '島根県の山間部（架空の奥津町）']), lat: 35.05, lon: 132.6, focus: ['JP-32'], spread: ['JP-27', 'JP-34', 'JP-13'] },
  pathogen: {
    id: 'ab-jp-okutsu', base: 'measles', fictional: true,
    over: { r0: 6.5, latent: 8, incub: 11, infectious: 7, serial: 12, presym: 0.5, asymp: 0.05, hosp: 0.12, hospDays: 7, ifr: 0.006, ifrPoor: 0.02, ageSkew: 0.9, disp: 0.5,
      routes: { resp: 0.3, air: 0.6, contact: 0.1, fecal: 0, vector: 0, fluid: 0 }, noso: 0.25, spill: 0, mut: 0.2, seedInf: 4, preDays: 8,
      counter: { dx: false, vax: { ve: 0.6, stock: 400, rate: 60 }, tx: null, vaxBaseDay: null, txBaseDay: null }, tags: ['respiratory', 'viral', 'airborne', 'vaccine-preventable', 'novel'] },
    name: L(['奧津出疹熱', 'Okutsu rash fever', '奥津発疹熱']), agentName: L(['奧津出疹熱病毒（虛構，與麻疹病毒相近）', 'Okutsu rash fever virus (fictional, related to measles virus)', '奥津発疹熱ウイルス（架空、麻しんウイルスの近縁）']),
    syndrome: L(['高燒、咳嗽、全身紅疹，高齡者易併發肺炎', 'High fever, cough and a generalised rash, with pneumonia in the old', '高熱、咳、全身の発疹。高齢者では肺炎を合併しやすい']),
    desc: L(['虛構病毒。經空氣傳播，既有麻疹疫苗兩劑約有六成保護力，童年自然感染的免疫保護不足。', 'A fictional virus. It is airborne. Two doses of existing measles vaccine give about sixty per cent protection, and immunity from childhood infection is not enough.', '架空のウイルス。空気感染します。既存の麻しんワクチン二回で約六割の防御があり、子どものころの自然感染による免疫では不十分です。']),
  },
  desks: ['jp.hc', 'jp.city', 'jp.pref', 'jp.jihs', 'jp.mhlw', 'jp.quarantine', 'jp.dmat'],
  start: { funds: 110, pc: 45, meters: { front: 15, request: 5 }, flags: [] },
  acts: [
    { id: 1, days: [0, 6], title: L(['返鄉', 'The homecoming', '盆の入り']), brief: L(['町的層級。盂蘭盆的三天。', 'The town. Three days of Obon.', '町の目線。お盆の三日間。']) },
    { id: 2, days: [6, 22], title: L(['送火', 'The send-off', '送り火']), brief: L(['病毒有了名字，返鄉的人回去了。', 'The virus gets a name and the visitors go back.', 'ウイルスに名前がつき、帰省した人は戻っていく。']) },
    { id: 3, days: [22, 45], title: L(['過疏', 'Thin country', '過疎']), brief: L(['人手、路程與疫苗。', 'People, distance and vaccine.', '人手と、道のりと、ワクチン。']) },
    { id: 4, days: [45, 70], title: L(['回程的班機', 'The flight home', '帰りの便']), brief: L(['學生、檢驗方法與終息宣言。', 'Students, an assay and the declaration.', '学生、検査法、終息の宣言。']) },
  ],
  cine: {
    opening: L(['山谷的傍晚。每一戶門口都點起了迎火，小小的，用的是麻稈。高速巴士的車燈從隘口那邊一輛接一輛下來。', 'Evening in the valley. A welcome fire of hemp stalks burns at every door, each one small. Down from the pass come the headlights of the expressway coaches, one after another.', '谷の夕暮れ。どの家の門口にも、おがらの迎え火が小さく燃えています。峠の向こうから、高速バスのライトが一台また一台と下りてきます。']),
    handoff: L(['兩週後，台中。開學前的大學宿舍，走廊上堆著還沒拆的行李箱。有人把一件摺好的浴衣掛上了衣架。隔壁寢室傳來咳嗽聲。', 'Two weeks later, Taichung. A university dormitory before term, the corridor stacked with suitcases not yet unpacked. Somebody hangs a folded yukata on a hanger. From the next room comes a cough.', '二週間後、台中。新学期前の大学の寮。廊下には、まだ開けていないスーツケースが積まれています。誰かが、畳んだ浴衣をハンガーに掛けました。隣の部屋から咳が聞こえます。']),
  },
  events, scenes: SCENES, endings: ENDINGS,
  handoff: {
    route: { kind: 'returning-students', title: L(['暑期交流結束返台的學生', 'Students returning from a summer exchange', '夏期交流を終えて帰国する学生']),
      text: L(['二十八位台灣學生在奧津町體驗盆舞後，由岡山飛桃園，回到台中的大學宿舍，正好趕上開學與新生訓練。', 'Twenty-eight Taiwanese students who joined the Bon dance in Okutsu fly from Okayama to Taoyuan and return to a university dormitory in Taichung, in time for the start of term and freshman orientation.', '奥津町で盆踊りを体験した台湾の学生二十八人が、岡山から桃園へ飛び、台中の大学の寮に戻ります。ちょうど新学期と新入生オリエンテーションの時期です。']) },
    entry: { port: L(['桃園國際機場', 'Taoyuan International Airport', '桃園国際空港']), county: 'TW-TXG', second: { county: 'TW-TAO', share: 0.25, minSeed: 6 } },
    taiwan: { scenario: 'tw.sc.white_coat', simScenario: 'measles', overrides: { r0: 6.5, counter: { dx: false, vax: { ve: 0.6, stock: 20000, rate: 4000 }, tx: null, vaxBaseDay: null, txBaseDay: null } },
      note: L(['接續「白袍之下」：以院內與校園傳播為主的短篇。差別是台灣的麻疹檢驗會是陰性，除非玩家在日本把檢驗方法送出去。', 'Continues as "Under the White Coat": a short scenario of hospital and campus spread. The difference is that Taiwan\'s measles tests come back negative unless the player sent the assay from Japan.', '「白衣の下」に接続します。院内と学内の伝播が中心の短編です。違うのは、プレイヤーが日本から検査法を送っていないかぎり、台湾の麻しん検査が陰性になることです。']) },
    base: { arrivalDay: 6, seed: 4, intel: 45 },
    modifiers: [
      MOD('assay', 'f.assay_shared', { intel: 18, delay: 2, twFlag: 'tw.f.ab_test_ready' }, ['檢驗方法已提供：台灣可以確診。', 'The assay was shared: Taiwan can confirm cases.', '検査法を提供済み。台湾は確定診断ができる。']),
      MOD('checked', 'f.students_checked', { seedMul: 0.4, intel: 8 }, ['學生已逐一確認並補種。', 'The students were checked and vaccinated one by one.', '学生は一人ずつ確認し、追加接種を済ませた。']),
      MOD('held', 'f.student_held', { seedMul: 0.5, delay: 4 }, ['發病學生留在日本治療。', 'The ill student stayed in Japan for care.', '発症した学生は日本に残って治療を受けた。']),
      MOD('flew', 'f.student_flew', { seedMul: 1.8, delay: -2, twFlag: 'tw.f.ab_inflight_exposure' }, ['發病學生登機：機上接觸者一百六十人。', 'The ill student flew: 160 contacts on board.', '発症した学生が搭乗した。機内の接触者は百六十人。']),
      MOD('candid', 'f.candid', { intel: 6 }, ['日本公開了不確定性：台灣的醫師知道長者也有風險。', 'Japan was open about what it did not know: Taiwan\'s doctors know the elderly are at risk too.', '日本が不確かさを公表した。台湾の医師は高齢者にもリスクがあると知っている。']),
    ],
    variants: [],
  },
});
