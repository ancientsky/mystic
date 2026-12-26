// Korea 1 — 6인실 / The Six-Bed Room.
// A hospital-amplified coronavirus in the Seoul metropolitan area. The lessons are those Korea drew from MERS in 2015
// (hospital-to-hospital spread, multi-bed rooms, family caregiving, late disclosure), fictionalised: no real hospital,
// person or company appears. Fictional: Hansaem Medical Centre, Mirae University Hospital, the city of Seowon, HARS-CoV.
import { author, C, L, scenario, caseFile, xTable, xEpi } from '../shared-a.js';

const { E, END, MOD, events, id } = author('kr', 'ward');

// ---- Act 1: 첫 환자 / The first patient -------------------------------------------------------------------------------
E('e01', 1, 'phc', { tags: 'signal testing', urgent: 1, major: 1 },
  ['不在名單上的國家', 'A country that is not on the list', 'リストにない国'],
  ['瑞原市保健所接到一位內科診所院長的電話：六十八歲的男性，海外工地回國九天，高燒、肺炎，這段期間看過四家醫療機構。院長想送驗新型冠狀病毒，但病人待過的國家不在疾病管理廳的檢驗對象清單上。',
    'The Seowon public health centre takes a call from the head of an internal medicine clinic. A man of sixty-eight, nine days back from an overseas construction site, has high fever and pneumonia and has attended four medical facilities since landing. The doctor wants a test for a novel coronavirus. The country the man worked in is not on the KDCA list of places that qualify.',
    '瑞原市保健所に、内科医院の院長から電話が入りました。六十八歳の男性。海外の建設現場から帰国して九日、高熱と肺炎があり、この間に四つの医療機関を受診しています。院長は新型コロナウイルスの検査を求めていますが、男性が滞在した国は、疾病管理庁の検査対象国の一覧にありません。'],
  [C('test', ['不看清單，立刻送驗', 'Never mind the list: test now', '一覧にこだわらず、直ちに検査に回す'], ['流程外的檢體，要有人簽名負責', 'A specimen outside the protocol needs a signature', '手順外の検体には、責任者の署名が要る'], 'sim.ascertain+.06 ho.delay+2 cred+.02 f.tested_early', { cost: [1, 1] }),
    C('ask', ['向疾病管理廳請示', 'Refer the question to the KDCA', '疾病管理庁に判断を仰ぐ'], ['答覆是「先驗其他十二種呼吸道病毒」', 'The answer: test for the twelve other respiratory viruses first', '回答は「まずほかの十二種の呼吸器ウイルスを検査せよ」'], 'seed+12 m.coord+1'),
    C('criteria', ['依清單，不符合檢驗條件', 'By the list, he does not qualify', '一覧に従い、検査対象外とする'], ['他住的是六人病房', 'He is in a six-bed room', '彼がいるのは六人部屋だ'], 'seed+30 ho.seed+1 ho.delay-1 cred-.03 f.late_index')]);

E('e02', 1, 'eis', { tags: 'tracing definition', major: 1 },
  ['兩公尺、一小時', 'Two metres, one hour', '二メートル、一時間'],
  ['確診了。道的流行病學調查官要定義密切接觸者。手冊上寫的是「兩公尺內、接觸一小時以上」。照這個定義，同病房的五位病人與家屬共十一人。病房在八樓，整層樓共用一間茶水間和兩部電梯。',
    'It is confirmed. The provincial epidemiological investigation officer has to define a close contact. The manual says "within two metres for an hour or more". By that definition there are eleven: the five other patients in the room and their relatives. The room is on the eighth floor, where everyone shares one pantry and two lifts.',
    '確定しました。道の疫学調査官は、濃厚接触者を定義しなければなりません。手引きには「二メートル以内で一時間以上」とあります。この定義なら、同室の患者五人と家族で計十一人。病室は八階にあり、フロア全体で給湯室一つとエレベーター二基を共用しています。'],
  [C('floor', ['整層樓的病人、家屬、看護、訪客與醫護全部列入', 'List everyone on the floor: patients, relatives, hired caregivers, visitors and staff', 'フロア全体の患者、家族、付き添い、見舞客、医療者をすべて対象にする'], ['兩百四十人，其中訪客沒有任何登記', 'Two hundred and forty people, and no visitor was ever logged', '二百四十人。見舞客の記録は一切ない'], 'sim.trace+2 m.front+8 ho.seed-1 ho.delay+1 f.wide_def'),
    C('room', ['依手冊：同病房十一人', 'By the manual: the eleven in the room', '手引きどおり、同室の十一人'], ['手冊是依另一種病毒寫的', 'The manual was written for a different virus', '手引きは別のウイルスを想定して書かれた'], 'm.front+1 seed+25 ho.seed+1 f.narrow_def'),
    C('ward', ['同病房加上同一護理站的病人', 'The room, plus patients under the same nursing station', '同室に加え、同じナースステーションの患者まで'], ['折衷；在走廊上走動的家屬不在裡面', 'A compromise. Relatives who walked the corridor are not in it', '折衷案。廊下を歩いていた家族は入っていない'], 'sim.trace+1 m.front+4 seed+10')]);

E('e03', 1, 'hosp', { tags: 'hospital caregiving' },
  ['陪病床', 'The cot beside the bed', 'ベッドの脇の簡易寝台'],
  ['韓泉醫療院八樓，每張病床旁都有一張摺疊陪病床。照顧病人的是家屬，或家屬自費請的看護，她們輪流在各病房之間幫忙，不在醫院的任何名冊上。院長說：「沒有她們，護理人力只夠顧一半的病人。」',
    'On the eighth floor of Hansaem Medical Centre a folding cot stands beside every bed. Patients are looked after by relatives, or by caregivers the family hires privately, who help out from room to room and appear on no hospital list. The director says: "Without them my nurses could look after half these patients."',
    '韓泉医療院の八階では、どのベッドの脇にも折りたたみの簡易寝台があります。患者の世話をするのは家族か、家族が自費で雇った付き添いです。付き添いの人たちは病室を行き来して手伝い合い、病院のどの名簿にも載っていません。院長は言います。「あの人たちがいなければ、看護師だけでは患者の半分しか看られません」。'],
  [C('register', ['當天登記所有看護與陪病家屬，一床限一人並配發口罩', 'Register every caregiver and relative today, one per bed, with masks issued', '付き添いと家族を今日中に全員登録し、一床一人に限ってマスクを配る'], ['登記表的「所屬」一欄，多數人不知道該填什麼', 'Most do not know what to write in the box marked "employer"', '登録票の「所属」の欄に、何を書けばよいか分からない人が多い'], 'sim.ipc+1 sim.trace+1 trust+.02 ho.seed-1 f.caregivers_listed', { cost: [1, 0] }),
    C('ban', ['八樓全面禁止陪病與探病', 'Ban all caregiving and visits on the floor', '八階の付き添いと見舞いを全面禁止する'], ['當晚有兩位病人自己拔了管', 'That night two patients pull out their own lines', 'その夜、患者二人が自分で管を抜いた'], 'sim.ipc+1 trust-.03 m.front+6'),
    C('asis', ['維持現狀，加強洗手宣導', 'Leave things as they are and promote hand washing', '現状のまま、手洗いの呼びかけを強める'], ['看護明天會去另一家醫院接新的工作', 'Tomorrow a caregiver starts a new job at another hospital', '付き添いの一人は、明日から別の病院で新しい仕事に就く'], 'seed+35 ho.seed+1 f.caregivers_missed')]);

E('e04', 1, 'kdca', { tags: 'disclosure comms', urgent: 1, major: 1 },
  ['要不要說出醫院的名字', 'Whether to name the hospital', '病院名を公表するか'],
  ['記者會上，第一個問題是：「哪一家醫院？」公布院名，病人會逃離那家醫院，其他醫院會拒收從那裡轉出的人。不公布，同一時段去過急診的人不會知道自己要注意。',
    'At the briefing the first question is: "Which hospital?" Name it and patients will flee it, and other hospitals will refuse anyone transferred from it. Do not name it and people who were in its emergency department at the time will not know to watch themselves.',
    '会見で最初に出た質問は「どこの病院ですか」。病院名を出せば、患者はその病院から離れ、ほかの病院はそこからの転院を断るでしょう。出さなければ、同じ時間帯に救急外来にいた人は、自分が注意すべきだと知らないままです。'],
  [C('name', ['公布院名、樓層與暴露時段，並同步宣布醫院損失補償', 'Name the hospital, floor and exposure periods, and announce compensation for its losses in the same breath', '病院名、階、曝露の時間帯を公表し、同時に病院への損失補償を発表する'], ['院長在電視上看到自己醫院的名字，然後接到你的電話', 'The director sees his hospital\'s name on television, and then takes your call', '院長はテレビで自分の病院の名を見て、それからあなたの電話を受けた'], 'trust+.05 cred+.03 sim.ascertain+.08 econ-.004 ho.intel+2 ho.delay+1 f.named', { cost: [12, 2] }),
    C('clinicians', ['不對外公布，只透過健保查詢系統提示醫療人員', 'Do not publish; alert clinicians only, through the insurance eligibility system', '一般には公表せず、保険資格の照会システムを通じて医療者だけに知らせる'], ['醫師看得到提示，病人看不到', 'Doctors see the alert. Patients do not', '医師には表示が見える。患者には見えない'], 'sim.ascertain+.04 trust-.02 info+.04 ho.intel+1 f.half_named'),
    C('withhold', ['不公布，以免造成恐慌', 'Withhold it to avoid panic', '混乱を避けるため公表しない'], ['三天後，一份手打的醫院名單在通訊軟體上流傳，其中一半是錯的', 'Three days later a typed list of hospitals is going round the messaging apps, half of it wrong', '三日後、手打ちの病院リストがメッセージアプリで出回る。半分は誤りだ'], 'trust-.06 cred-.04 info+.08 seed+30 ho.seed+1 ho.intel-2 f.withheld')]);

E('e05', 1, 'sido', { tags: 'governance central-local' },
  ['深夜的記者會', 'A press conference at midnight', '深夜の記者会見'],
  ['晚上十點四十分，瑞原市長自行召開記者會，公布了一位自主隔離者去過的社區聚會人數，內容和中央的說法不一致。隔天，疾病管理廳內部有人主張發函糾正，有人說：市長做的，本來是我們該做的事。',
    'At 10.40 at night the mayor of Seowon holds his own press conference and gives the number of people at a community gathering attended by someone in self-quarantine. It does not match what the centre has said. Next day some at the KDCA want a letter of correction sent. Others say the mayor did what we should have done.',
    '午後十時四十分、瑞原市長が独自に会見を開き、自宅隔離の対象者が出席していた地域の集まりの人数を公表しました。内容は中央の説明と食い違っています。翌日、疾病管理庁の内部では、訂正を求める文書を出すべきだという声と、市長がしたのは本来われわれがすべきことだという声に分かれました。'],
  [C('protocol', ['訂定共同發布規則：中央與地方每天同一時間、同一份數字', 'Agree a joint protocol: centre and local government, the same hour and the same figures every day', '共同発表の取り決めを作る。中央と地方が毎日同じ時刻に、同じ数字を出す'], ['數字的截止時間談了三個小時：零時還是下午四時', 'Three hours on the cut-off for the figures: midnight or four in the afternoon', '数字の締め切りを零時にするか午後四時にするかで三時間かかった'], 'm.coord+8 trust+.03 info-.03 ho.intel+1', { cost: [0, 2] }),
    C('rebuke', ['公開要求地方勿自行發布', 'Publicly ask local governments not to publish on their own', '自治体に独自の発表を控えるよう公に求める'], ['隔天有三位市長也開了記者會', 'Next day three more mayors hold press conferences', '翌日、さらに三人の市長が会見を開いた'], 'm.coord-10 trust-.03 info+.04'),
    C('let', ['不回應', 'Say nothing', '反応しない'], ['每個市有自己的數字', 'Every city has its own numbers', '市ごとに数字が違う'], 'm.coord-4 info+.03')]);

E('e06', 1, 'phc', { tags: 'quarantine support' },
  ['三百人的自主隔離', 'Three hundred in self-quarantine', '三百人の自宅隔離'],
  ['保健所要管理三百位自主隔離者，由公務員一對一每天兩通電話。其中一位自營業者說店不開就繳不出房租；一位獨居長者家裡沒有米；還有一位昨天搭高鐵去了釜山。',
    'The health centre must supervise three hundred people in self-quarantine, each with one official telephoning twice a day. One is self-employed and cannot pay rent with the shop shut. One lives alone and has no rice in the house. One took the high-speed train to Busan yesterday.',
    '保健所は、自宅隔離の三百人を管理しなければなりません。公務員が一対一で一日二回、電話をかけます。店を閉めれば家賃が払えないという自営業者。家に米のない独り暮らしの高齢者。そして昨日、高速鉄道で釜山に行った人。'],
  [C('support', ['生活支援金、食品箱與代購，並說明違反的法律後果', 'Living support payments, food boxes and errands, with the legal consequences of breaches explained', '生活支援金、食料品の箱、買い物の代行を用意し、違反した場合の法的責任も説明する'], ['食品箱裡有泡麵、罐頭和一包海苔', 'The box holds instant noodles, tins and a packet of seaweed', '箱の中身は即席めん、缶詰、のり一袋'], 'sim.quarantine_fix+2 trust+.03 m.front+3 ho.seed-1', { cost: [8, 0] }),
    C('police', ['請警方協助定位，違反者一律告發', 'Use police location checks and report every breach', '警察に位置確認を依頼し、違反はすべて告発する'], ['守規矩的兩百九十九人也覺得自己被當成嫌犯', 'The 299 who comply also feel like suspects', '守っている二百九十九人も、容疑者扱いされたと感じる'], 'sim.quarantine_fix+1 m.priv+8 trust-.03'),
    C('calls', ['維持每天兩通電話', 'Keep to the two calls a day', '一日二回の電話を続ける'], ['電話有人接。人在不在家是另一回事', 'The telephone is answered. Whether anyone is at home is another matter', '電話には出る。家にいるかどうかは別の話だ'], 'seed+20 m.front+4')]);

E('e07', 1, 'hosp', { tags: 'hospital emergency', major: 1 },
  ['急診走廊的兩天半', 'Two and a half days in the emergency corridor', '救急外来の廊下で二日半'],
  ['首爾未來大學醫院的急診室一天有兩百位病人，等病床的人躺在走廊上，平均停留十九小時。韓泉醫療院八樓出院的一位病人，三天前到這裡掛急診，在走廊躺了兩天半。',
    'The emergency department at Mirae University Hospital in Seoul sees two hundred patients a day. Those waiting for beds lie in the corridor for nineteen hours on average. A patient discharged from the eighth floor at Hansaem came here three days ago and lay in that corridor for two and a half days.',
    'ソウルの未来大学病院の救急外来には、一日二百人が来ます。入院待ちの患者は廊下に寝かされ、滞在は平均十九時間。韓泉医療院の八階を退院した患者の一人が、三日前にここを受診し、廊下で二日半過ごしていました。'],
  [C('tent', ['急診外設篩檢站，發燒與呼吸道病人分流，並限制急診停留二十四小時', 'A screening station outside, a separate stream for fever and respiratory patients, and a 24-hour limit on emergency stays', '救急外来の外に選別診療所を置き、発熱と呼吸器の患者を分け、救急での滞在を二十四時間までとする'], ['等不到床的病人要轉去哪裡，還沒有答案', 'Where patients with no bed are to go has no answer yet', 'ベッドの空かない患者をどこへ回すか、まだ答えはない'], 'sim.ipc+2 sim.ascertain+.04 m.front+4 ho.seed-1 f.er_screen', { cost: [6, 1] }),
    C('close', ['暫時關閉急診', 'Close the emergency department for now', '救急外来を一時閉鎖する'], ['它是首都圈西南部唯一的區域創傷中心', 'It is the only regional trauma centre in the south-west of the capital area', '首都圏南西部でただ一つの外傷センターだ'], 'sim.ipc+1 trust-.03 econ-.004 p(.3){conf-.04}{}'),
    C('trace', ['只追蹤那兩天半在走廊的人', 'Only trace those who were in the corridor in those two and a half days', 'その二日半に廊下にいた人だけを追跡する'], ['六百七十五位病人，訪客人數不明', 'Six hundred and seventy-five patients and an unknown number of visitors', '患者六百七十五人。見舞客の数は不明'], 'm.front+8 seed+30 ho.seed+1 f.er_missed')]);

// ---- Act 2: 병원에서 병원으로 / Hospital to hospital ------------------------------------------------------------------
E('e08', 2, 'eis', { tags: 'tracing privacy data', major: 1 },
  ['監視器、信用卡、基地台', 'Cameras, cards and cell towers', '防犯カメラ、カード、基地局'],
  ['京畿道只有兩位流行病學調查官。法律允許為了疫調取得監視器影像、信用卡與交通卡紀錄、手機位置資訊。有了這些，一位病人的動線十分鐘就能重建，不必靠他發著高燒回想。調查官說：「我可以做。我想先知道誰來決定什麼時候該停。」',
    'Gyeonggi has two epidemiological investigation officers. The law allows camera footage, card and transit records and mobile location data to be obtained for an investigation. With them a patient\'s movements can be rebuilt in ten minutes without asking him to remember through a fever. An officer says: "I can do it. First I would like to know who decides when it stops."',
    '京畿道の疫学調査官は二人だけです。法律は、疫学調査のために防犯カメラの映像、クレジットカードと交通カードの記録、携帯電話の位置情報を取得することを認めています。これがあれば、高熱の患者に思い出してもらわなくても、動線は十分で再現できます。調査官は言います。「やれます。ただ、いつやめるのかを誰が決めるのか、先に知っておきたい」。'],
  [C('bounded', ['使用，但訂定範圍：僅限確診者、保存十四天、每件留存查詢紀錄', 'Use it within limits: confirmed cases only, kept fourteen days, every query logged', '使う。ただし範囲を決める。確定患者に限り、保存は十四日、照会はすべて記録に残す'], ['個人資訊保護委員會要求每週看一次查詢紀錄', 'The Personal Information Protection Commission asks to see the query log weekly', '個人情報保護委員会が、照会記録を毎週確認したいと求めてくる'], 'sim.trace+2 m.front-6 m.priv+4 ho.delay+1 ho.intel+1 f.data_bounded', { cost: [2, 1] }),
    C('broad', ['全面使用，接觸者也查', 'Use it for everything, contacts included', '全面的に使い、接触者についても照会する'], ['最快；資料庫裡的人數一週內到了四萬', 'Fastest. Within a week the database holds forty thousand people', '最も早い。データベースの人数は一週間で四万人に達する'], 'sim.trace+3 m.front-8 m.priv+18 trust-.02 f.data_broad'),
    C('interview', ['只做訪談', 'Interviews only', '聞き取りだけにする'], ['病人記得自己去過醫院，不記得去過醫院地下街的理髮店', 'The patient remembers the hospital. He does not remember the barber in its basement arcade', '患者は病院に行ったことは覚えている。地下の理髪店に寄ったことは覚えていない'], 'm.front+8 seed+25 m.priv-3')]);

E('e09', 2, 'kdca', { tags: 'disclosure privacy' },
  ['動線公開的寫法', 'How to write a movement disclosure', '動線公開の書き方'],
  ['確診者的動線要公開，讓去過同一地點的人知道。問題是寫到多細。地方政府的版本寫著：「四十多歲男性，○○洞居民，週二晚上九點到十一點，三溫暖。」當晚，網路上就有人把他找了出來。',
    'A confirmed patient\'s movements are published so that others who were in the same place will know. The question is how much detail. One local government writes: "Male, forties, resident of such-and-such neighbourhood, a sauna, Tuesday from nine to eleven at night." By the same evening people online have worked out who he is.',
    '確定患者の動線は、同じ場所にいた人に知らせるために公開されます。問題は、どこまで細かく書くかです。ある自治体の発表にはこうありました。「四十代男性、○○洞在住、火曜の午後九時から十一時、サウナ」。その晩のうちに、ネットで本人が特定されました。'],
  [C('place', ['只公開場所與時段，不寫性別、年齡與居住地；接觸者全數掌握後即不公開', 'Publish places and times only, without sex, age or neighbourhood, and not at all once every contact is identified', '場所と時間帯だけを公開し、性別、年齢、居住地は書かない。接触者を全員把握できた場所は公開しない'], ['有人抱怨資訊變少了。他們要的資訊，本來就不是防疫用的', 'Some complain there is less to read. What they wanted was never there for infection control', '情報が減ったという不満が出る。その人たちが欲しかった情報は、もともと感染対策のためのものではない'], 'trust+.03 m.priv-8 sim.ascertain+.03 f.route_minimal'),
    C('full', ['維持詳細公開', 'Keep publishing in detail', '詳しい公開を続ける'], ['有人因為怕被公開而不去篩檢', 'Some people stop coming for tests for fear of being published', '公開されるのを恐れて検査を受けない人が出る'], 'm.priv+14 sim.ascertain-.06 info+.03 trust-.02 f.route_full'),
    C('none', ['停止公開動線', 'Stop publishing movements', '動線の公開をやめる'], ['同一家三溫暖的其他客人不會知道', 'The other customers of that sauna will not know', '同じサウナにいたほかの客は知らないままだ'], 'm.priv-12 sim.ascertain-.04 seed+15')]);

E('e10', 2, 'hosp', { tags: 'hospital data' },
  ['沒有附上說明的轉院單', 'A transfer note that leaves something out', '書かれていなかった紹介状'],
  ['一位在韓泉醫療院八樓住過的病人，被轉到大田的一家療養醫院，轉院單上沒有提到暴露史。大田的醫院九天後才知道。醫院之間沒有共通的方式，可以知道眼前這位病人是不是接觸者。',
    'A patient who had been on the eighth floor at Hansaem is transferred to a long-term care hospital in Daejeon with no mention of exposure on the referral. The Daejeon hospital finds out nine days later. Hospitals have no common way of knowing whether the patient in front of them is a contact.',
    '韓泉医療院の八階に入院していた患者が、大田の療養病院に転院しました。紹介状に曝露歴の記載はありません。大田の病院が知ったのは九日後です。病院同士には、目の前の患者が接触者かどうかを知る共通の手段がありません。'],
  [C('flag', ['在健保資格查詢畫面對接觸者顯示提示，僅在觀察期間內', 'Flag contacts on the insurance eligibility screen, for the monitoring period only', '保険資格の照会画面に接触者の表示を出す。観察期間中に限る'], ['掛號櫃檯的人會第一個看到，要教他們看到之後怎麼做', 'Reception staff will see it first, and must be taught what to do next', '最初に見るのは受付の職員だ。見たあとどうするかを教える必要がある'], 'sim.ipc+2 sim.ascertain+.05 m.priv+5 ho.seed-1 f.flag_system', { cost: [3, 1] }),
    C('ask', ['請各醫院加強問診', 'Ask hospitals to take a more careful history', '各病院に、より丁寧な問診を求める'], ['「最近有沒有去過其他醫院？」「沒有。」', '"Have you been in another hospital lately?" "No."', '「最近、ほかの病院にかかりましたか」「いいえ」'], 'sim.ipc+0.5 seed+15'),
    C('stop', ['禁止暴露醫院轉出任何病人', 'Forbid exposed hospitals to transfer anyone out', '曝露のあった病院からの転院を一切禁止する'], ['需要透析的病人無處可去', 'Patients who need dialysis have nowhere to go', '透析の必要な患者の行き場がなくなる'], 'sim.ipc+1 trust-.03 m.front+5')]);

E('e11', 2, 'mohw', { tags: 'hospital closure economy', major: 1 },
  ['關掉一家兩千床的醫院', 'Closing a two-thousand-bed hospital', '二千床の病院を閉じる'],
  ['未來大學醫院的病例已有三十四人，包含醫師、保全與病人家屬。保健福祉部可以命令部分關閉。這家醫院每天有八千位門診病人，全國的癌症病人有一成在這裡治療。院方說，沒有損失補償，他們撐不了三週。',
    'Mirae University Hospital now has thirty-four cases, among them a doctor, a security guard and patients\' relatives. The Ministry of Health and Welfare can order a partial closure. The hospital sees eight thousand outpatients a day and treats a tenth of the country\'s cancer patients. Without compensation for losses, it says, it cannot last three weeks.',
    '未来大学病院の患者は三十四人になりました。医師、警備員、患者の家族が含まれます。保健福祉部は部分閉鎖を命じることができます。この病院の外来は一日八千人、全国のがん患者の一割がここで治療を受けています。病院側は、損失補償がなければ三週間もたないと言います。'],
  [C('partial', ['部分關閉：停收新病人與急診，住院與癌症治療照常，並公布損失補償原則', 'Partial closure: no new patients or emergencies, inpatient and cancer care continue, and the compensation principles are published', '部分閉鎖とする。新規患者と救急は停止、入院とがん治療は継続し、損失補償の原則を公表する'], ['補償的計算公式，日後成了法律的一條', 'The compensation formula later becomes an article of law', '補償の算定式は、のちに法律の一条になった'], 'sim.ipc+2 trust+.03 m.coord+3 econ-.006 ho.seed-1 f.partial_close', { cost: [30, 3] }),
    C('cohort', ['只對發生病例的樓層做同群隔離', 'Cohort-isolate only the floors with cases', '患者の出た階だけをコホート隔離する'], ['醫院照常營運，電梯也是', 'The hospital carries on. So do its lifts', '病院は通常どおり動く。エレベーターも'], 'sim.ipc+1 seed+25 econ-.002', { cost: [8, 0] }),
    C('trust', ['交由院方自行處理', 'Leave it to the hospital', '病院の自主的な対応に任せる'], ['院方的感染管制室有五個人，負責兩千張床', 'Its infection control office has five people for two thousand beds', '病院の感染管理室は五人。二千床を受け持っている'], 'seed+60 ho.seed+2 ho.var+1 cred-.03 f.hospital_unchecked')]);

E('e12', 2, 'hosp', { tags: 'workforce stigma' },
  ['護理師的孩子', 'The nurse\'s child', '看護師の子ども'],
  ['六月，穿著全套防護衣的護理師兩小時就濕透。一位護理師說，幼兒園打電話請她「暫時不要送孩子來」。另一位說，公寓電梯裡的鄰居看到她就退了出去。這一週有十一位護理師提出離職。',
    'In June a nurse in full protective clothing is soaked through in two hours. One says her child\'s nursery has telephoned asking her not to bring the child "for the time being". Another says a neighbour stepped back out of the lift on seeing her. Eleven nurses have handed in their notice this week.',
    '六月、防護服を着込んだ看護師は二時間でずぶぬれになります。ある看護師は、保育園から「しばらくお子さんの登園を控えてください」と電話があったと話します。別の看護師は、マンションのエレベーターで、隣人が自分を見て降りていったと言います。今週、看護師十一人が退職を申し出ました。'],
  [C('care', ['醫護子女的臨時托育、輪休與危險津貼，並由教育廳發函幼兒園', 'Emergency childcare for staff, rest rotations and hazard pay, and a letter from the education office to nurseries', '医療者の子どもの臨時保育、交代での休養、危険手当を整え、教育庁から保育園に文書を出す'], ['醫院門口開始出現手寫的加油卡片', 'Handwritten cards of thanks begin to appear at the hospital entrance', '病院の入口に、手書きの応援カードが並び始めた'], 'm.front-8 trust+.04 sim.care+1', { cost: [7, 1] }),
    C('hero', ['拍一支向醫護致敬的宣傳片', 'Make a film paying tribute to the staff', '医療者をたたえる広報映像を作る'], ['護理師說：我們要的是人，不是掌聲', 'A nurse says: we need people, not applause', '看護師は言う。欲しいのは拍手ではなく、人手です'], 'trust+.01 m.front+3 sim.theatre+1', { cost: [1, 0] }),
    C('order', ['發布醫療人員不得離職的行政命令', 'Issue an order forbidding staff to resign', '医療者の離職を禁じる行政命令を出す'], ['留下來了。帶著那樣的心情', 'They stay. In that frame of mind', '残りはした。あの気持ちのままで'], 'm.front+8 trust-.05 sim.care-1')]);

E('e13', 2, 'cdsc', { tags: 'governance alert economy', major: 1 },
  ['危機警報的顏色', 'The colour of the alert', '危機警報の色'],
  ['危機警報有四級：關注、注意、警戒、嚴重。目前是「注意」。升到「嚴重」，國務總理主持的中央災難安全對策本部就會啟動，各部會的人力與預算可以動用；觀光業說，升級的那一天，外國旅客的訂房會取消一半。',
    'The crisis alert has four levels: attention, caution, alert, serious. It stands at caution. At serious the Central Disaster and Safety Countermeasures Headquarters convenes under the Prime Minister and every ministry\'s people and money can be used. The tourism industry says that on the day it is raised half of foreign bookings will be cancelled.',
    '危機警報は四段階です。関心、注意、警戒、深刻。現在は「注意」。「深刻」に上げれば、国務総理が本部長を務める中央災難安全対策本部が動き、各部の人員と予算を使えるようになります。観光業界は、引き上げたその日に外国人客の予約が半分取り消されると言います。'],
  [C('raise', ['升至「嚴重」', 'Raise it to serious', '「深刻」に引き上げる'], ['名實相符。觀光的損失是真的', 'The name matches the facts. The tourism loss is real', '名実が一致する。観光の損失は現実のものだ'], 'm.coord+10 m.front-6 econ-.015 trust+.03 funds+40 ho.seed-1 f.level_red', { cost: [0, 5] }),
    C('act', ['維持「注意」，但比照「警戒」的規模運作', 'Stay at caution and operate as if at alert', '「注意」のまま、「警戒」に準じた体制で動く'], ['三個月後的國政調查會問：為什麼不升', 'In three months the parliamentary inquiry asks why it was not raised', '三か月後、国政調査で問われる。なぜ上げなかったのか'], 'm.coord+3 econ-.004 cred-.03 trust-.02 f.level_fudged', { cost: [0, 1] }),
    C('hold', ['維持「注意」', 'Stay at caution', '「注意」を維持する'], ['疫情僅限於醫院，這句話目前還是對的', 'The outbreak is confined to hospitals. For now the sentence is still true', '流行は病院内に限られている。今のところ、この言い方はまだ正しい'], 'econ+.004 m.coord-4 seed+20')]);

E('e14', 2, 'sido', { tags: 'schools' },
  ['兩千所停課的學校', 'Two thousand schools closed', '休校した二千校'],
  ['沒有任何一例是在學校感染的。但家長的群組一夜之間傳遍，京畿與首爾已有兩千所幼兒園與學校自行停課。教育監問疾病管理廳：你們建議停課嗎？還是建議復課？',
    'Not one case was infected in a school. Even so the parents\' group chats ran through the night, and two thousand nurseries and schools in Gyeonggi and Seoul have closed themselves. The superintendent of education asks the KDCA: do you advise closing, or reopening?',
    '学校で感染した患者は一人もいません。それでも保護者のグループチャットは一晩で広がり、京畿とソウルではすでに二千の幼稚園と学校が自主的に休校しています。教育監が疾病管理庁に尋ねます。休校を勧めるのですか。それとも再開を勧めるのですか。'],
  [C('reopen', ['明確建議復課，並說明傳播都發生在醫院', 'Advise reopening plainly, and explain that transmission is happening in hospitals', '再開をはっきり勧め、感染は病院で起きていると説明する'], ['需要有人願意第一個說', 'Somebody has to be willing to say it first', '最初に言う人が要る'], 'trust+.02 cred+.03 econ+.006 fat-.02 p(.2){trust-.04}{}'),
    C('local', ['由各校自行判斷', 'Leave it to each school', '各校の判断に任せる'], ['隔壁學校停了，沒停的學校要解釋', 'The school next door has closed, and the one that has not must explain itself', '隣の学校が休めば、休まない学校は説明を求められる'], 'econ-.006 fat+.03 info+.02'),
    C('close', ['建議首都圈停課一週', 'Advise a week of closure in the capital area', '首都圏に一週間の休校を勧める'], ['家長安心了，但祖父母要帶著孫子去醫院回診', 'Parents are reassured. Grandparents take the grandchildren along to hospital appointments', '保護者は安心する。祖父母は孫を連れて病院の再診に行く'], 'econ-.012 fat+.04 npi:schools:2:7 sim.theatre+1')]);

// ---- Act 3: 수도권 / The capital area --------------------------------------------------------------------------------
E('e15', 3, 'kdca', { tags: 'privacy backlash' },
  ['人權委員會的建議書', 'A recommendation from the Human Rights Commission', '人権委員会からの勧告'],
  ['國家人權委員會發出聲明：動線公開造成當事人被網路肉搜、店家被貼上標籤，請政府改善。同一天的民調顯示，七成八的民眾支持「更詳細地公開」。',
    'The National Human Rights Commission issues a statement: movement disclosures have led to people being hunted down online and to businesses being branded, and the government should do better. A poll the same day finds seventy-eight per cent of the public in favour of disclosing more.',
    '国家人権委員会が声明を出しました。動線の公開によって当事者がネットで特定され、店が烙印を押されている。政府は改善すべきだ、と。同じ日の世論調査では、七十八％が「もっと詳しく公開すべきだ」と答えています。'],
  [C('guideline', ['發布全國統一的公開準則，並設置受害申訴與店家消毒完成標章', 'Issue one national guideline, with a complaints desk and a "disinfected" mark for businesses', '全国共通の公開指針を出し、被害の相談窓口と、店舗の「消毒済み」表示を設ける'], ['標章貼上去之後，客人回來了三成', 'With the mark on the door, thirty per cent of the customers come back', '表示を貼ると、客は三割戻った'], 'm.priv-12 trust+.03 econ+.003 sim.ascertain+.03 f.route_minimal', { cost: [2, 1] }),
    C('poll', ['民意支持，維持現行做法', 'The public is in favour: carry on', '世論の支持があるので現行どおり続ける'], ['下一位有症狀的人，會先想到那位三溫暖的先生', 'The next person with symptoms will think first of the man from the sauna', '次に症状の出た人は、まずあのサウナの男性のことを思い出す'], 'm.priv+10 sim.ascertain-.05 trust-.01'),
    C('study', ['成立專案小組研議', 'Set up a task force to consider it', '検討のための作業部会を置く'], ['三個月後提出報告', 'It reports in three months', '報告は三か月後'], 'm.priv+3 cred-.01')]);

E('e16', 3, 'phc', { tags: 'workers equity tracing', major: 1 },
  ['名冊上沒有的看護', 'Caregivers on no list', '名簿にない付き添いの人たち'],
  ['醫院病房裡的看護多半由家屬透過仲介私下聘僱，許多是外籍或僑居的中高齡女性，沒有勞動契約。確診的看護中，有人三週內在四家醫院工作過。她們不敢出面，因為隔離等於沒有收入，有些人也擔心居留身分。',
    'Most caregivers on hospital wards are hired privately by families through brokers. Many are middle-aged and older women of foreign nationality or returned from overseas communities, working without contracts. Among those confirmed are some who worked in four hospitals in three weeks. They are afraid to come forward, because quarantine means no income, and some are anxious about their residence status.',
    '病室の付き添いの多くは、家族が仲介業者を通じて私的に雇っています。外国籍や海外同胞の中高年の女性が多く、労働契約はありません。確定した付き添いのなかには、三週間で四つの病院で働いていた人もいます。隔離されれば収入がなくなり、在留資格を心配する人もいて、名乗り出られずにいます。'],
  [C('amnesty', ['宣布：不問居留身分與契約，檢驗免費、隔離期間給付生活費，資料不提供出入境機關', 'Announce: whatever their status or contract, testing is free, quarantine is paid, and no data go to immigration', '発表する。在留資格や契約の有無を問わず、検査は無料、隔離中は生活費を支給し、情報は出入国当局に渡さない'], ['法務部同意了。同意書是手寫的一頁', 'The justice ministry agrees. The agreement is one handwritten page', '法務部は同意した。同意の文書は手書きの一枚だ'], 'sim.trace+2 sim.ascertain+.08 trust+.04 m.priv-4 ho.seed-2 f.caregiver_amnesty', { cost: [6, 3] }),
    C('brokers', ['要求仲介業者交出名冊', 'Order the brokers to hand over their lists', '仲介業者に名簿の提出を命じる'], ['名冊上的電話，三成打不通', 'Three in ten numbers on the lists do not connect', '名簿の電話番号の三割はつながらない'], 'sim.trace+1 m.priv+6 m.front+4'),
    C('ban', ['全國醫院禁止私聘看護', 'Ban privately hired caregivers in every hospital', '全国の病院で私的な付き添いを禁止する'], ['誰來餵飯、翻身、扶病人上廁所，沒有人回答', 'Who feeds, turns and walks patients to the lavatory, nobody says', '誰が食事を介助し、体位を変え、トイレに付き添うのか、誰も答えない'], 'sim.ipc+1 m.front+12 trust-.04')]);

E('e17', 3, 'kdca', { tags: 'testing speed' },
  ['快一點、再快一點', 'Faster, and faster again', '早く、もっと早く'],
  ['目前只有疾病管理廳與十七個市道保健環境研究院能檢驗，結果要等二十四小時。民間檢驗機構說，只要緊急使用核准，他們可以六小時出報告、一天兩萬件。品管負責人提醒：快和準，至少要先確認其中一樣。',
    'Only the KDCA and the seventeen provincial institutes of health and environment can test, and results take twenty-four hours. Commercial laboratories say that with an emergency use authorisation they can report in six hours and do twenty thousand a day. The head of quality assurance observes that of fast and accurate, one at least ought to be confirmed first.',
    '検査ができるのは、疾病管理庁と十七の市道保健環境研究院だけで、結果まで二十四時間かかります。民間の検査機関は、緊急使用の承認があれば六時間で結果を出し、一日二万件こなせると言います。精度管理の責任者は念を押します。速さと正確さ、せめてどちらかは先に確かめるべきです。'],
  [C('eua', ['緊急使用核准，同步用盲樣做外部品管', 'Grant emergency use, with blinded samples for external quality assessment alongside', '緊急使用を承認し、同時に盲検試料で外部精度管理を行う'], ['第一輪品管，有一家沒過，被暫停', 'In the first round one laboratory fails and is suspended', '初回の精度管理で一社が不合格となり、停止された'], 'sim.ascertain+.12 m.front-6 surv.labnet+1 cred+.02 ho.intel+1', { cost: [8, 1] }),
    C('fast', ['先核准，品管之後補', 'Authorise first and do quality assessment later', 'まず承認し、精度管理はあとで行う'], ['一週後出現一批偽陽性，三百人被白白隔離', 'A week later a batch of false positives puts three hundred people in quarantine for nothing', '一週間後に偽陽性がまとまって出て、三百人が無用の隔離を受けた'], 'sim.ascertain+.1 m.front-4 p(.45){cred-.05 trust-.04 m.front+6}{}', { cost: [6, 0] }),
    C('public', ['維持公家實驗室', 'Keep to the public laboratories', '公的な検査機関に限る'], ['技師連續上班第二十三天', 'The technicians are on their twenty-third day without a break', '検査技師は二十三日連続で出勤している'], 'm.front+8 seed+15 ho.intel-1')]);

E('e18', 3, 'mohw', { tags: 'death dignity' },
  ['二十四小時內火化', 'Cremation within twenty-four hours', '二十四時間以内の火葬'],
  ['指引要求病逝者在二十四小時內火化，遺體以雙層袋密封，家屬不能瞻仰遺容。一位女兒的母親在隔離病房過世，她自己也在自主隔離中。她在電話裡問：「我連送她都不行嗎？」',
    'The guideline requires the dead to be cremated within twenty-four hours in a sealed double bag, unseen by the family. A woman\'s mother has died in an isolation room while the daughter herself is in self-quarantine. On the telephone she asks: "Am I not even allowed to see her off?"',
    '指針では、亡くなった患者は二十四時間以内に火葬され、遺体は二重の袋に密封され、遺族は顔を見ることができません。ある女性の母親が隔離病室で亡くなりました。女性自身も自宅隔離中です。電話口で彼女は尋ねます。「見送ることもできないんですか」。'],
  [C('farewell', ['修訂指引：家屬可著防護裝備隔窗告別，隔離中的家屬以專車接送', 'Revise the guideline: relatives may say goodbye through a window in protective equipment, and those in quarantine are brought by a dedicated vehicle', '指針を改める。遺族は防護具を着けて窓越しに別れを告げられる。隔離中の遺族は専用車で送迎する'], ['一次告別需要四位工作人員、九十分鐘', 'One farewell takes four staff and ninety minutes', '一回の別れに、職員四人と九十分が要る'], 'trust+.05 m.front+3 cred+.02', { cost: [2, 1] }),
    C('video', ['提供視訊告別', 'Offer a farewell by video call', 'ビデオ通話での別れを用意する'], ['有總比沒有好。大概', 'Better than nothing. Probably', 'ないよりはいい。たぶん'], 'trust+.01'),
    C('rule', ['依指引辦理', 'Follow the guideline', '指針どおりに行う'], ['三年後，她在追悼會上說了這件事', 'Three years later she speaks of it at the memorial', '三年後、彼女は追悼式でこのことを語った'], 'trust-.05 fat+.02')]);

E('e19', 3, 'cdsc', { tags: 'economy comms' },
  ['不敢去醫院的人', 'People who dare not go to hospital', '病院に行けない人たち'],
  ['急診的心肌梗塞病人比去年同期少了四成。心臟沒有變好，只是大家不敢來。同時，市場、電影院、棒球場都空了，雖然沒有一例是在那些地方感染的。',
    'Emergency departments are seeing forty per cent fewer heart attacks than a year ago. Hearts have not improved. People are afraid to come. Markets, cinemas and baseball grounds are empty too, though nobody has been infected in any of them.',
    '救急外来の心筋梗塞の患者は、前年同期より四割少なくなっています。心臓が丈夫になったのではなく、来るのを怖がっているのです。一方で、市場も映画館も野球場もがらがらです。そうした場所で感染した人は一人もいないのに。'],
  [C('map', ['每天公布「感染發生在哪裡、沒有發生在哪裡」，並指定呼吸道病人分流的安心醫院', 'Publish each day where infection has and has not occurred, and designate "safe hospitals" with a separate respiratory stream', '「どこで感染が起き、どこでは起きていないか」を毎日公表し、呼吸器の患者を別の動線で診る安心病院を指定する'], ['全國兩百八十家醫院掛上了標示', 'Two hundred and eighty hospitals across the country put up the sign', '全国二百八十の病院が表示を掲げた'], 'trust+.04 econ+.008 sim.ipc+1 sim.care+1 info-.03 f.safe_hospitals', { cost: [10, 1] }),
    C('spend', ['推出消費振興券', 'Launch consumption vouchers', '消費喚起のクーポンを出す'], ['人們拿著券，還是不出門', 'People hold the vouchers and still stay in', 'クーポンを手にしても、人は外に出ない'], 'econ+.003 funds-10'),
    C('calm', ['呼籲民眾「不必過度恐慌」', 'Tell the public "there is no need for excessive fear"', '「過度に恐れる必要はない」と呼びかける'], ['這句話每說一次，恐慌就多一點', 'Each time the sentence is spoken there is a little more fear', 'この言葉は、口にするたびに不安を少し増やす'], 'trust-.03 info+.03')]);

E('e20', 3, 'hosp', { tags: 'hospital reform' },
  ['四人房的價格', 'The price of a four-bed room', '四人部屋の値段'],
  ['大家都同意多人病房與家屬陪病是問題所在。把六人房改成四人房，醫院每床每日少收的錢，健保要不要補？護理與照護整合服務可以取代家屬陪病，但全國缺兩萬名護理師。',
    'Everybody agrees that multi-bed rooms and family caregiving are where the problem lies. If six-bed rooms become four-bed rooms, will health insurance make up what the hospital loses per bed per day? Integrated nursing and care services could replace relatives at the bedside, and the country is twenty thousand nurses short.',
    '多床室と家族の付き添いに問題があることは、誰もが認めています。六人部屋を四人部屋にしたとき、病院の一床一日あたりの減収を健康保険が埋めるのか。看護・介護の統合サービスは家族の付き添いに代われますが、全国で看護師が二万人足りません。'],
  [C('pilot', ['疫情期間先在暴露醫院試辦整合照護，由健保給付', 'Pilot integrated care in the exposed hospitals during the outbreak, paid by insurance', '流行のあいだ、曝露のあった病院で統合ケアを試行し、健康保険で給付する'], ['試辦的病房，探病時間第一次有了門禁卡', 'On the pilot wards, visiting hours get a door card for the first time', '試行の病棟では、面会時間に初めて入館カードが導入された'], 'sim.ipc+2 trust+.02 m.front+3', { cost: [14, 1] }),
    C('visit', ['只限制探病：每日一次、一人、登記', 'Restrict visiting only: once a day, one person, logged', '見舞いだけを制限する。一日一回、一人、記帳'], ['便宜，而且立刻可行', 'Cheap, and possible at once', '安く、すぐにできる'], 'sim.ipc+1 sim.trace+1'),
    C('later', ['疫情結束後再討論', 'Discuss it after the outbreak', '流行が終わってから議論する'], ['疫情結束後，還有別的事要討論', 'After the outbreak there will be other things to discuss', '流行が終われば、議論すべきことはほかにも出てくる'], 'seed+15')]);

E('e21', 3, 'kdca', { tags: 'misinformation' },
  ['「醫院名單」的訊息', 'The "hospital list" message', '「病院リスト」のメッセージ'],
  ['通訊軟體上流傳一份「絕對不要去的二十家醫院」，其中十二家沒有任何病例。有人提議依法追究散布者。公關室的年輕職員說：那份名單會流傳，是因為我們的名單出得太晚。',
    'A list of "twenty hospitals you must never go to" is circulating on messaging apps. Twelve of them have had no case at all. Somebody proposes prosecuting those who spread it. A junior in the press office says: that list is going round because ours came out too late.',
    'メッセージアプリで「絶対に行ってはいけない二十の病院」が出回っています。うち十二には患者が一人も出ていません。拡散した人を法的に追及すべきだという意見が出ます。広報室の若手職員は言います。あのリストが広がったのは、こちらのリストが遅すぎたからです。'],
  [C('correct', ['逐一比對並公布正確名單，請被誤列的醫院院長一同出席', 'Check it line by line, publish the correct list, and invite the directors of wrongly listed hospitals to stand beside you', '一件ずつ照合して正しい一覧を公表し、誤って挙げられた病院の院長にも同席してもらう'], ['十二位院長站成一排，場面有點尷尬，但有效', 'Twelve directors in a row: a little awkward, and effective', '十二人の院長が一列に並ぶ。少し気まずいが、効果はある'], 'info-.06 trust+.03 cred+.02 econ+.002'),
    C('punish', ['宣布嚴懲散布不實訊息者', 'Announce severe punishment for spreading false information', '虚偽情報の拡散を厳しく処罰すると発表する'], ['訊息改用截圖傳，傳得更快', 'The message now travels as a screenshot, and faster', 'メッセージはスクリーンショットになり、さらに速く広がる'], 'info+.05 trust-.04 cred-.02'),
    C('ignore', ['不回應', 'Say nothing', '反応しない'], ['十二家醫院的門診少了六成', 'Outpatient visits at the twelve hospitals fall by sixty per cent', '十二の病院の外来が六割減った'], 'info+.03 econ-.004')]);

// ---- Act 4: 의료관광 / Medical travel --------------------------------------------------------------------------------
E('e22', 4, 'kdca', { tags: 'medical-tourism data-sharing', major: 1 },
  ['國際健檢中心的名單', 'The list from the international health-check centre', '国際健診センターの名簿'],
  ['未來大學醫院九樓是國際健檢中心。暴露期間有四十七位外國病人在那裡，其中十九位來自台灣，由醫療觀光仲介安排健檢與手術。部分人已回國。仲介業者說名單是商業機密。',
    'The ninth floor of Mirae University Hospital is its international health-check centre. Forty-seven foreign patients were there in the exposure period, nineteen of them from Taiwan, their check-ups and operations arranged by medical travel facilitators. Some have already gone home. The facilitators say their client lists are commercially confidential.',
    '未来大学病院の九階は国際健診センターです。曝露の期間中、外国人の患者四十七人がそこにいました。うち十九人は台湾から来た人で、医療観光の仲介業者が健診と手術を手配していました。すでに帰国した人もいます。仲介業者は、顧客名簿は営業秘密だと言います。'],
  [C('share', ['依法取得名單，經國際衛生條例窗口通報各國，並直接通知台灣疾管署', 'Obtain the lists under the law, notify each country through the IHR focal point, and tell Taiwan CDC directly', '法律に基づいて名簿を取得し、国際保健規則の窓口から各国に通報し、台湾の疾病管制署には直接知らせる'], ['直接通知的管道，是兩邊的流行病學調查官在研討會上交換的名片', 'The direct channel is a business card two investigators exchanged at a conference', '直接の連絡経路は、双方の疫学調査官が学会で交換した名刺だった'], 'm.share+15 ho.intel+4 ho.delay+2 sol+.03 cred+.02 f.list_shared', { cost: [0, 2] }),
    C('ihr', ['只走正式的國際衛生條例通報', 'Use the formal IHR notification only', '国際保健規則の公式通報だけにする'], ['台灣收到的時候，是轉了兩手的摘要', 'What reaches Taiwan is a summary passed through two pairs of hands', '台湾に届くのは、二度の伝聞を経た要約だ'], 'm.share+5 ho.intel+1'),
    C('agents', ['請仲介業者自行通知客戶', 'Ask the facilitators to tell their own clients', '仲介業者から顧客に連絡してもらう'], ['仲介發了一則訊息：「近期如有不適請就醫」', 'The facilitator sends one message: "If you feel unwell, please see a doctor"', '仲介業者は一通送った。「体調が悪ければ受診してください」'], 'm.share-5 ho.intel-2 ho.seed+1 f.agents_only')]);

E('e23', 4, 'kdca', { tags: 'airport handoff border', urgent: 1, major: 1 },
  ['想回台北休養的病人', 'A patient who wants to recover in Taipei', '台北で療養したい患者'],
  ['一位五十四歲的台灣女性在九樓做完手術，正在飯店休養，被列為接觸者，今天是第六天，沒有發燒。她和陪同的女兒訂了明天從金浦飛松山的機票。法律允許對接觸者禁止出境。她說：「我在這裡誰都不認識，我想回家躺著。」',
    'A Taiwanese woman of fifty-four had an operation on the ninth floor and is convalescing in a hotel. She is a listed contact, on day six, with no fever. She and the daughter travelling with her have tickets from Gimpo to Songshan tomorrow. The law allows a contact to be barred from leaving. She says: "I do not know anybody here. I want to lie down in my own home."',
    '五十四歳の台湾人女性が九階で手術を受け、ホテルで静養しています。接触者として登録されていて、今日が六日目。熱はありません。付き添いの娘さんと、明日の金浦発松山行きを予約しています。法律上、接触者の出国を禁止することはできます。彼女は言います。「ここには知り合いが一人もいません。自分の家で横になりたいんです」。'],
  [C('stay', ['禁止出境至觀察期滿，提供中文口譯、住宿與術後回診，並通知台灣方面', 'Bar departure until monitoring ends, provide a Mandarin interpreter, lodging and post-operative care, and inform the Taiwanese side', '観察期間の終了まで出国を禁止し、中国語の通訳、宿泊、術後の診察を用意して、台湾側に連絡する'], ['第九天她發燒了。那時她在負壓病房裡，女兒在隔壁', 'On day nine she has a fever. By then she is in a negative-pressure room, with her daughter next door', '九日目に彼女は発熱した。そのとき彼女は陰圧室にいて、娘さんは隣の部屋にいた'], 'ho.seed-3 ho.delay+3 ho.intel+2 trust+.02 m.share+6 f.patient_held', { cost: [3, 2] }),
    C('handover', ['同意出境，安排機上隔離座位，並把資料交接給台灣疾管署', 'Let her leave with isolated seating on board, and hand her file to Taiwan CDC', '出国を認め、機内に隔離席を手配し、資料を台湾の疾病管制署に引き継ぐ'], ['松山機場的檢疫人員會直接送她到指定醫院', 'Quarantine officers at Songshan take her straight to a designated hospital', '松山空港の検疫官が、彼女を指定病院へ直接送る'], 'ho.intel+4 m.share+8 ho.seed-1 f.patient_handover'),
    C('miss', ['名單還沒整理到她', 'The list has not got as far as her', '名簿の整理が彼女まで届いていない'], ['她照原訂班機回到台北，三天後去住家附近的診所看咳嗽', 'She flies as booked, and three days later sees a clinic near home about a cough', '彼女は予定どおりの便で台北に戻り、三日後、せきで近所の診療所を受診した'], 'ho.seed+2 ho.intel-3 ho.delay-1 f.patient_left')]);

E('e24', 4, 'kdca', { tags: 'science international' },
  ['聯合評估團', 'The joint mission', '合同評価団'],
  ['世界衛生組織提議派聯合評估團。接受的話，外部專家會看到每一個做錯的地方，報告會公開。拒絕的話，各國的旅遊警示會繼續以「資訊不足」為由維持。',
    'WHO proposes a joint mission. Accept, and outside experts will see everything that went wrong and the report will be public. Decline, and other countries will keep their travel warnings in place on the ground of insufficient information.',
    'WHOが合同評価団の派遣を提案しています。受け入れれば、外部の専門家が誤りをすべて目にし、報告は公開されます。断れば、各国は「情報が不十分」を理由に渡航の注意喚起を続けるでしょう。'],
  [C('open', ['接受，提供完整病例名冊與序列，報告全文公開', 'Accept, provide the full line list and sequences, and publish the report in full', '受け入れ、症例の名簿と配列をすべて提供し、報告は全文公開する'], ['報告的第一項建議是「及早公開資訊」', 'The first recommendation in the report is "disclose information early"', '報告の第一の勧告は「情報の早期公開」だった'], 'cred+.05 sol+.04 m.share+12 ho.intel+2 econ+.006 trust+.02', { cost: [0, 2] }),
    C('limited', ['接受，但限定參訪範圍', 'Accept, with the visit restricted', '受け入れるが、視察の範囲を限る'], ['報告裡有一句「未能取得部分資料」', 'The report includes the words "some data could not be obtained"', '報告には「一部の資料は入手できなかった」とある'], 'cred+.01 m.share+4'),
    C('decline', ['婉拒', 'Decline politely', '丁重に断る'], ['旅遊警示多維持了五週', 'The travel warnings last five weeks longer', '渡航の注意喚起は五週間長く続いた'], 'cred-.04 sol-.03 econ-.008 m.share-8 ho.intel-2')]);

E('e25', 4, 'cdsc', { tags: 'exit-strategy reform' },
  ['什麼時候算結束', 'When it counts as over', 'いつ終わりとするか'],
  ['最後一位病人還在住院，病毒檢驗時陰時陽。國際慣例是最後一位病人轉陰後，過兩個最長潛伏期才宣布結束。經濟部門希望現在就宣布「實質結束」。同時，白皮書的編輯小組在問：三項改革建議，預算只夠先做一項，先做哪一項。',
    'The last patient is still in hospital, testing negative one day and positive the next. The international convention is to wait two maximum incubation periods after the last patient clears the virus. The economic ministries want a "de facto end" declared now. Meanwhile the white paper\'s editors ask which of three reforms should come first, since the budget covers one.',
    '最後の患者はまだ入院中で、検査は陰性と陽性を行き来しています。国際的な慣例では、最後の患者が陰性になってから最長潜伏期間の二倍を待って終息を宣言します。経済官庁は、今すぐ「事実上の終息」を宣言したい考えです。同時に、白書の編集班が尋ねています。改革案は三つ、予算は一つ分。どれを先にしますか。'],
  [C('officers', ['照慣例等待；優先擴編流行病學調查官', 'Wait by the convention, and put epidemiological investigation officers first', '慣例どおり待つ。疫学調査官の増員を最優先にする'], ['下一次，京畿道不會只有兩個人', 'Next time Gyeonggi will not have just two', '次のとき、京畿道が二人だけということはない'], 'cred+.03 sim.trace+1 m.front-6 trust+.02 ho.intel+1'),
    C('rooms', ['宣布實質結束；優先增設負壓隔離病床與急診分流', 'Declare a de facto end, and put isolation beds and emergency triage first', '事実上の終息を宣言する。陰圧隔離病床と救急の動線分離を最優先にする'], ['看得見的建設，預算最好爭取', 'Visible building is the easiest thing to get money for', '目に見える整備は、予算が最も取りやすい'], 'econ+.008 sim.ipc+1 sim.care+1 cred-.01'),
    C('care', ['照慣例等待；優先推動照護整合，讓家屬不必陪病', 'Wait by the convention, and put integrated care first so that relatives need not stay at the bedside', '慣例どおり待つ。家族が付き添わなくて済むよう、統合ケアを最優先にする'], ['最慢、最貴，也最接近問題的根', 'The slowest and dearest, and nearest the root', '最も遅く、最も高く、問題の根に最も近い'], 'cred+.02 sim.ipc+2 trust+.03 funds-20')]);

// ---- Investigation scenes ------------------------------------------------------------------------------------------
const SCENES = [
  caseFile({
    id: 'ab-kr-ward-two-metres', scenario: id, act: 1, year: 2031, place: ['韓國京畿道・瑞原市（虛構）', 'Seowon, Gyeonggi, Korea (fictional)', '韓国京畿道・瑞原市（架空）'], lat: 37.21, lon: 127.05,
    title: ['手冊上的兩公尺', 'The two metres in the manual', '手引きの二メートル'],
    teaser: ['定義內的接觸者有十一人。兩週後的病例，多數不在這十一人之中。', 'The definition yields eleven contacts. Two weeks later most of the cases are not among them.', '定義に当てはまる接触者は十一人。二週間後の患者の多くは、その十一人のなかにいない。'],
    pov: ['京畿道流行病學調查官', 'Epidemiological investigation officer, Gyeonggi Province', '京畿道の疫学調査官'], tags: ['field-craft', 'case-definition', 'nosocomial', 'attack-rate'], difficulty: 3,
    exhibit: xTable(['八樓：位置別續發病例', 'Eighth floor: secondary cases by location', '八階：場所別の二次感染'],
      [['位置', 'Location', '場所'], ['人數', 'People', '人数'], ['發病', 'Ill', '発症'], ['符合定義', 'Meets definition', '定義に該当']],
      [[L(['同病房（病人與家屬）', 'Same room (patients and relatives)', '同室（患者と家族）']), 11, 4, 'Y'], [L(['同樓層其他病房', 'Other rooms on the floor', '同じ階の別の病室']), 86, 12, 'N'], [L(['輪值各房的看護', 'Caregivers moving between rooms', '病室を行き来する付き添い']), 14, 5, 'N'], [L(['其他樓層', 'Other floors', '他の階']), 310, 1, 'N']],
      ['指標病人咳嗽嚴重，曾在走廊步行、到茶水間取水，並在護理站前等候檢查。', 'The index patient coughed heavily, walked the corridor, fetched water from the pantry and waited for tests in front of the nursing station.', '初発患者はせきがひどく、廊下を歩き、給湯室で水をくみ、ナースステーションの前で検査を待っていた。']),
    intro: [['上級來電：「依手冊，接觸者十一人，隔離十一人，就這樣。」你手上有八樓的名冊。', 'Headquarters calls: "By the manual there are eleven contacts. Quarantine the eleven. That is all." You are holding the list for the floor.', '上から電話です。「手引きに従えば接触者は十一人。その十一人を隔離する。以上だ」。あなたの手元には、八階の名簿があります。'],
    [['rates', ['先算每一列的發病率', 'First work out the attack rate in each row', 'まず各行の発症率を出す'], 2], ['room', ['先處理同病房的十一人', 'Deal with the eleven in the room first', 'まず同室の十一人に対応する'], 1], ['obey', ['照指示辦', 'Do as instructed', '指示どおりにする'], 0]]],
    deduce: ['multi', ['哪些群體的發病率遠高於背景值（其他樓層），卻不在定義內？', 'Which groups have attack rates far above background (other floors) and yet fall outside the definition?', '発症率が背景値（他の階）よりはるかに高いのに、定義の外にある集団はどれですか。'],
      [['floor', '同樓層其他病房（14%）', 'Other rooms on the floor (14%)', '同じ階の別の病室（十四％）'], ['care', '輪值看護（36%）', 'Caregivers (36%)', '付き添い（三十六％）'], ['other', '其他樓層（0.3%）', 'Other floors (0.3%)', '他の階（〇・三％）'], ['room', '同病房（36%）', 'Same room (36%)', '同室（三十六％）']],
      ['floor', 'care'], ['同病房百分之三十六，在定義之內。問題是同樓層百分之十四與看護百分之三十六：兩者都遠高於其他樓層的百分之零點三，卻都不算接觸者。定義把十七位病例裡的十七位都漏掉了。一個定義如果漏掉大多數病例，該改的是定義。',
        'The room, at thirty-six per cent, is inside the definition. The trouble is the rest of the floor at fourteen per cent and the caregivers at thirty-six: both far above the 0.3 per cent on other floors, and neither counted as contacts. The definition missed all seventeen of those seventeen cases. When a definition misses most of the cases, it is the definition that has to change.',
        '同室の三十六％は定義の中にあります。問題は、同じ階の十四％と付き添いの三十六％です。どちらも他の階の〇・三％よりはるかに高いのに、接触者に数えられていません。この十七人の患者を、定義は一人残らず取りこぼしました。大半の患者を取りこぼす定義は、定義のほうを改めるべきです。']],
    turn: [['你回電上級。對方沉默了幾秒：「你知道把定義擴大到整層樓，代表要隔離多少人嗎？」', 'You call headquarters back. A few seconds of silence. "Do you know how many people we quarantine if the definition covers the whole floor?"', '上に電話をかけ直します。数秒の沈黙のあと、「定義をフロア全体に広げたら、何人を隔離することになるか分かっているのか」。'],
    [['say', ['知道：兩百四十人。不擴大的話，兩週後是兩千四百人', 'I do: two hundred and forty. If we do not, in two weeks it is two thousand four hundred', '分かっています。二百四十人です。広げなければ、二週間後には二千四百人になります'], 2], ['yield', ['那就先維持，再觀察幾天', 'Then let us keep it for now and watch a few days', 'では当面は維持し、数日様子を見ましょう'], 0]]],
    close: [['報告要在今晚送出。', 'The report goes in tonight.', '報告は今夜出します。'],
      ['建議：以「同一空間、同一時段」取代距離與時間', 'Recommend replacing distance and duration with "same space, same period"', '提案する。距離と時間の代わりに「同じ空間、同じ時間帯」で定義する'], ['建議：同病房加護理站', 'Recommend the room plus the nursing station', '提案する。同室とナースステーションまで'], ['依手冊：十一人', 'By the manual: eleven', '手引きどおり、十一人']],
    endings: {
      good: ['triumphant', ['改掉的定義', 'The definition that changed', '改められた定義'], ['新的定義在三天後成為全國指引。後來的統計顯示，八成的續發病例都落在舊定義之外。你那一晚的報告，被收進了流行病學調查官的訓練教材。', 'Three days later the new definition is national guidance. Later figures show that eighty per cent of secondary cases fell outside the old one. The report you wrote that night goes into the training material for investigation officers.', '三日後、新しい定義は全国の指針になりました。のちの集計では、二次感染の八割が旧定義の外にありました。あの晩の報告は、疫学調査官の研修教材に収められています。'], [['ab.ho.seed', -1], ['ab.ho.delay', 1], ['ab.ho.intel', 1]]],
      mid: ['bittersweet', ['護理站', 'The nursing station', 'ナースステーション'], ['範圍擴大了一些。看護仍然不在裡面，她們隔天去了別的醫院。', 'The scope widens a little. The caregivers are still outside it, and next day they go to other hospitals.', '範囲は少し広がりました。付き添いの人たちは依然として対象外で、翌日、別の病院へ向かいました。'], [['ab.ho.seed', 1]]],
      bad: ['grim', ['十一人', 'Eleven', '十一人'], ['十一人被隔離得很徹底。八樓的其他人照常出院、轉院、回家。', 'The eleven are quarantined very thoroughly. Everyone else on the floor is discharged, transferred or goes home as usual.', '十一人は徹底して隔離されました。八階のほかの人たちは、いつもどおり退院し、転院し、家に帰りました。'], [['ab.ho.seed', 2], ['ab.ho.var', 1]]],
    },
    debrief: {
      history: ['情節虛構，教訓是真的。二〇一五年韓國的 MERS 疫情共一百八十六例、三十八人死亡，幾乎全是院內感染。初期的密切接觸者定義過窄（以距離與接觸時間為準），多數續發病例落在定義之外；世界衛生組織與韓國的聯合評估也指出多人病房、家屬陪病與探病、就醫時輾轉多家醫院是擴大的原因。',
        'The story is invented and the lesson is real. Korea\'s MERS outbreak in 2015 produced 186 cases and 38 deaths, almost all acquired in hospital. The early definition of a close contact, by distance and duration, was too narrow and most secondary cases fell outside it. The joint WHO–Korea mission also named multi-bed rooms, relatives staying with and visiting patients, and moving between hospitals as reasons it grew.',
        '筋は架空ですが、教訓は事実です。二〇一五年の韓国のMERSでは患者百八十六人、死者三十八人で、ほぼすべてが院内感染でした。当初の濃厚接触者の定義（距離と接触時間による）は狭すぎ、二次感染の多くが定義の外にありました。WHOと韓国の合同評価も、多床室、家族の付き添いと見舞い、複数の病院を渡り歩く受診を拡大の要因に挙げています。'],
      lessons: [['病例定義與接觸者定義是假設，要用實際病例去驗證，而且要快。', 'Case and contact definitions are hypotheses. Test them against real cases, and quickly.', '症例定義も接触者定義も仮説です。実際の患者で、早く検証します。'],
        ['在醫院裡，「誰在病房裡走動」比「誰住在病房裡」更重要。', 'In a hospital, who moves about the ward matters more than who is admitted to it.', '病院では、「病室に誰が入院しているか」より「病棟を誰が動き回っているか」が重要です。']],
      sources: ['WHO. Summary and risk assessment of current situation in Republic of Korea and China: MERS-CoV, 3 June 2015', 'Korea Centers for Disease Control and Prevention. Middle East respiratory syndrome coronavirus outbreak in the Republic of Korea, 2015. Osong Public Health Res Perspect 2015;6:269', 'Ki M. 2015 MERS outbreak in Korea: hospital-to-hospital transmission. Epidemiol Health 2015;37:e2015033'],
      dramatized: ['醫院、樓層、人數與病毒皆為虛構。', 'The hospital, floor, numbers and virus are invented.', '病院、階、人数、ウイルスはすべて架空です。'],
    },
  }),
  caseFile({
    id: 'ab-kr-ward-corridor-days', scenario: id, act: 2, year: 2031, place: ['韓國・首爾', 'Seoul, Korea', '韓国・ソウル'], lat: 37.5, lon: 127.03,
    title: ['走廊上的哪一天', 'Which day in the corridor', '廊下にいた、どの日か'],
    teaser: ['三十四位病例，一條曲線。暴露是哪幾天，決定你要找的是六百人還是六千人。', 'Thirty-four cases and one curve. Which days the exposure fell on decides whether you are looking for six hundred people or six thousand.', '患者三十四人、曲線は一本。曝露がどの日だったかで、探す相手は六百人にも六千人にもなる。'],
    pov: ['疾病管理廳中央流行病學調查班', 'Central epidemiological investigation team, KDCA', '疾病管理庁・中央疫学調査班'], tags: ['field-craft', 'epi-curve', 'incubation', 'superspreading'], difficulty: 3,
    exhibit: xEpi(['未來大學醫院：發病日別病例數', 'Mirae University Hospital: cases by day of onset', '未来大学病院：発症日別の患者数'], 'day', '2031-06-01', [0, 0, 1, 1, 3, 6, 8, 7, 4, 2, 1, 1, 0, 0], [[6, ['高峰：六月七日', 'Peak: 7 June', 'ピーク：六月七日']]]),
    intro: [['已知：這個病毒的潛伏期是二到十四天，最常見約六天。一位重度咳嗽的病人在五月二十七日至二十九日躺在急診走廊。院方想把調查範圍訂為「五月全月的急診病人」，共六千人。',
      'Known: the incubation period is two to fourteen days, most often about six. A patient with a heavy cough lay in the emergency corridor from 27 to 29 May. The hospital proposes investigating "every emergency patient in May": six thousand people.',
      '分かっていること。このウイルスの潜伏期間は二日から十四日で、最も多いのは六日前後。せきのひどい患者が、五月二十七日から二十九日まで救急外来の廊下に寝ていました。病院は調査範囲を「五月の救急患者全員」、六千人にしようとしています。'],
    [['back', ['從高峰往回推算暴露日', 'Work back from the peak to the exposure dates', 'ピークからさかのぼって曝露日を推定する'], 2], ['may', ['同意查五月全月', 'Agree to cover all of May', '五月全体を対象にすることに同意する'], 1], ['day', ['只查五月二十七日', 'Cover 27 May only', '五月二十七日だけを対象にする'], 0]]],
    deduce: ['single', ['曲線最支持哪一段暴露期間？', 'Which exposure period does the curve best support?', '曲線が最もよく支持する曝露期間はどれですか。'],
      [['w1', '五月一日至十日', '1–10 May', '五月一日〜十日'], ['w2', '五月二十七日至二十九日', '27–29 May', '五月二十七日〜二十九日'], ['w3', '六月三日至五日', '3–5 June', '六月三日〜五日']],
      'w2', ['高峰在六月七日，往回減最常見的六天，落在六月一日前後；最早的病例是六月三日，減最短的兩天，是六月一日；最晚的是六月十二日，減最長的十四天，是五月二十九日。三個條件同時成立的範圍，就是五月底那三天。單峰、對稱、約十天內結束，是一次集中暴露的形狀。',
        'The peak is 7 June; six days back, the commonest incubation, is about 1 June. The first case is 3 June; two days back, the shortest, is 1 June. The last is 12 June; fourteen days back, the longest, is 29 May. The range that satisfies all three is those three days at the end of May. One peak, symmetrical, over in about ten days: the shape of a single concentrated exposure.',
        'ピークは六月七日。最も多い六日を引くと六月一日前後。最初の患者は六月三日で、最短の二日を引くと六月一日。最後の患者は六月十二日で、最長の十四日を引くと五月二十九日。三つの条件を同時に満たすのは、五月末のあの三日間です。単峰で左右対称、約十日で終わる形は、一度の集中した曝露を示します。']],
    turn: [['範圍縮到三天，六百七十五位病人。但訪客與陪病家屬沒有登記。保全室說監視器影像保存三十天，還在。', 'The scope shrinks to three days and 675 patients. Visitors and accompanying relatives were never logged. Security says camera footage is kept thirty days and is still there.', '範囲は三日間、患者六百七十五人に絞られました。ただ、見舞客と付き添いの家族は記録がありません。警備室によれば、防犯カメラの映像は三十日保存で、まだ残っています。'],
    [['cctv', ['調閱那三天急診區的影像，只用來清點人數與停留時間', 'Pull the footage for those three days, to count people and time spent and nothing else', 'その三日間の救急エリアの映像を確認する。使うのは人数と滞在時間の把握だけ'], 2], ['listonly', ['只追蹤有掛號紀錄的病人', 'Trace only patients with a registration record', '受付記録のある患者だけを追跡する'], 0]]],
    close: [['你要向中央防疫對策本部報告調查範圍。', 'You report the scope to the Central Disease Control Headquarters.', '中央防疫対策本部に調査範囲を報告します。'],
      ['三天、急診區、病人加訪客，附推算過程', 'Three days, the emergency area, patients and visitors, with the working shown', '三日間、救急エリア、患者と見舞客。推定の過程を添える'], ['三天、僅病人', 'Three days, patients only', '三日間、患者のみ'], ['五月全月、僅病人', 'All of May, patients only', '五月全体、患者のみ']],
    endings: {
      good: ['triumphant', ['三天', 'Three days', '三日間'], ['範圍內共一千五百六十五人，九天內聯絡到九成五。之後發病的人，有八成是在隔離中發病的。', 'The scope holds 1,565 people and ninety-five per cent are reached within nine days. Of those who fall ill afterwards, eighty per cent do so already in quarantine.', '範囲内は千五百六十五人。九日間で九十五％に連絡がつきました。その後に発症した人の八割は、隔離中の発症でした。'], [['ab.ho.seed', -2], ['ab.ho.intel', 1]]],
      mid: ['bittersweet', ['病人名冊', 'The patient list', '患者の名簿'], ['六百七十五位病人都找到了。後來的病例裡，有一半是當時陪在旁邊的家屬。', 'All 675 patients are found. Half the later cases are the relatives who sat beside them.', '患者六百七十五人は全員見つかりました。その後の患者の半分は、あのとき脇に付き添っていた家族でした。'], [['ab.ho.seed', 1]]],
      bad: ['grim', ['六千人', 'Six thousand', '六千人'], ['六千通電話打了三週。真正被暴露的人排在名單的第四千多位。', 'Six thousand telephone calls take three weeks. The people actually exposed are somewhere past number four thousand.', '六千件の電話に三週間かかりました。実際に曝露した人たちは、名簿の四千番台にいました。'], [['ab.ho.seed', 2], ['ab.ho.delay', -1]]],
    },
    debrief: {
      history: ['情節虛構。真實的二〇一五年疫情中，一位病人在大型醫院急診室停留數日，造成八十餘人感染，是該次疫情最大的單一事件。流行曲線加上潛伏期分布，可以把「可能的暴露期間」從數週縮到數日。',
        'The story is invented. In the real outbreak of 2015 one patient who spent several days in the emergency department of a large hospital infected more than eighty people, the largest single event of the epidemic. An epidemic curve read against the distribution of incubation periods can narrow a possible exposure period from weeks to days.',
        '筋は架空です。実際の二〇一五年の流行では、大病院の救急外来に数日間とどまった一人の患者から八十人余りが感染し、流行で最大の単一事例となりました。流行曲線と潜伏期間の分布を合わせれば、「曝露の可能性のある期間」を数週間から数日に絞れます。'],
      lessons: [['用最短、最常見、最長三個潛伏期往回推，交集就是暴露期間。', 'Work back with the shortest, commonest and longest incubation periods. Where the three overlap is the exposure period.', '最短、最頻、最長の三つの潜伏期間でさかのぼります。三つが重なるところが曝露期間です。'],
        ['範圍訂得太大和訂得太小一樣危險：資源會被稀釋到找不到真正的人。', 'Too wide a scope is as dangerous as too narrow: effort is spread so thin that the people who matter are not found.', '範囲が広すぎるのは、狭すぎるのと同じくらい危険です。力が薄まり、本当に探すべき人に届かなくなります。']],
      sources: ['Cho SY et al. MERS-CoV outbreak following a single patient exposure in an emergency room in South Korea. Lancet 2016;388:994', 'WHO. Middle East respiratory syndrome coronavirus (MERS-CoV) fact sheet'],
      dramatized: ['醫院、日期與數字皆為虛構。', 'The hospital, dates and figures are invented.', '病院、日付、数字はすべて架空です。'],
    },
  }),
];

const ENDINGS = [
  END('named_early', 'triumphant', { priority: 40, when: 'f.named f.wide_def f.caregiver_amnesty m.priv<40 trust>=.55', ho: { delay: 2, seed: -1, intel: 2 } },
    ['第一天就說出口的名字', 'A name spoken on the first day', '初日に口にした名前'],
    ['疫情停在三家醫院、六十二人。韓泉醫療院在四十一天後重新開張，開張那天，市長、院長和八樓的護理長站在門口，沒有人致詞，只有鞠躬。',
      'The outbreak stopped at three hospitals and sixty-two people. Hansaem Medical Centre reopened after forty-one days. On that day the mayor, the director and the head nurse of the eighth floor stood at the door. Nobody made a speech. They bowed.',
      '流行は三つの病院、六十二人で止まりました。韓泉医療院は四十一日後に再開します。その日、市長と院長と八階の看護師長が玄関に立ちました。あいさつはなく、ただ頭を下げました。'],
    ['台灣在病人入境前就拿到完整名單。松山機場的檢疫官知道她的座位，台北的醫院已經把負壓病房空出來了。', 'Taiwan had the full list before the patient landed. The officers at Songshan knew her seat, and a hospital in Taipei had a negative-pressure room ready.', '台湾は、患者の到着前に完全な名簿を受け取っていました。松山空港の検疫官は彼女の座席を知っており、台北の病院は陰圧室を空けて待っていました。']),
  END('glass_city', 'pyrrhic', { priority: 35, when: 'f.data_broad m.priv>=60', ho: { delay: 1, seed: -1, intel: 1 }, twFlags: ['tw.f.ab_privacy_warning'] },
    ['透明的城市', 'The transparent city', '透明な都市'],
    ['疫調從來沒有這麼快過。每一位病例的動線都在十分鐘內重建完成，每一位都被公開。疫情結束後，資料庫裡留著九萬人的位置紀錄，國會花了兩年討論它該不該刪。',
      'Investigation had never been so fast. Each patient\'s movements were rebuilt in ten minutes and each was published. When it was over the database held the location records of ninety thousand people, and the National Assembly spent two years debating whether to delete them.',
      '疫学調査がこれほど速かったことはありません。どの患者の動線も十分で再現され、どれも公開されました。流行が終わったとき、データベースには九万人の位置情報が残っていました。それを消すべきかどうか、国会は二年かけて議論しました。'],
    ['台灣拿到的資料很完整，連病人在首爾吃了哪一家蔘雞湯都有。指揮中心的第一場記者會，有記者問：我們也要這樣做嗎？', 'What Taiwan receives is very complete, down to which ginseng chicken restaurant the patient visited in Seoul. At the command centre\'s first press conference a reporter asks: are we going to do this too?', '台湾に届いた資料は実に詳細で、患者がソウルでどの店の参鶏湯を食べたかまで載っていました。指揮センターの最初の会見で、記者が尋ねます。台湾も同じことをするのですか。']),
  END('eighteen_days', 'grim', { priority: 38, when: 'f.withheld', ho: { delay: -2, seed: 2, intel: -3, var: 1 } },
    ['沒有名字的醫院', 'The hospital with no name', '名前のない病院'],
    ['院名在十八天後公布，那時已經是十七家醫院。所有人早就從別的地方知道了，只是知道的版本各不相同。',
      'The hospitals were named after eighteen days, by which time there were seventeen. Everybody had long since found out from somewhere else, and everybody had found out something different.',
      '病院名が公表されたのは十八日後で、そのときには十七の病院になっていました。誰もがとうに別のところから知っていました。ただ、知っている内容が人によって違っていました。'],
    ['台灣是從病人家屬的社群貼文得知的。指揮中心成立時，那位病人已經在兩家診所候過診。', 'Taiwan learns of it from a relative\'s social media post. By the time the command centre forms, the patient has sat in the waiting rooms of two clinics.', '台湾がこの件を知ったのは、患者の家族のSNS投稿からでした。指揮センターが立ち上がったとき、その患者はすでに二つの診療所の待合室で過ごしていました。'], ),
  END('white_paper', 'bittersweet', { priority: 10, when: 'day>=0', ho: {} },
    ['白皮書', 'The white paper', '白書'],
    ['疫情在兩個半月後結束。白皮書有四百七十頁，列出四十四項建議。編輯小組在序言寫道：這些事，上一次的報告裡多半也寫了。',
      'The outbreak ended after two and a half months. The white paper runs to 470 pages and makes forty-four recommendations. Its editors write in the preface that most of these things were in the last report too.',
      '流行は二か月半で終わりました。白書は四百七十ページ、勧告は四十四項目。編集班は序文にこう書いています。これらの大半は、前回の報告書にも書かれていた。'],
    ['台灣收到的是正式通報與一份延遲的名單。夠用，但每一步都慢半拍。', 'Taiwan receives a formal notification and a late list. It will do, and every step is half a beat behind.', '台湾に届いたのは、公式の通報と、遅れた名簿です。使えますが、どの段階も半拍遅れます。']),
];

export default scenario({
  id, key: 'ward', country: 'KOR', cc: 'kr', difficulty: 4,
  title: L(['六人病房', 'The Six-Bed Room', '六人部屋']),
  tagline: L(['病毒沒有走出醫院。它只是從一家醫院走到另一家。', 'The virus never left hospital. It went from one hospital to the next.', 'ウイルスは病院の外に出なかった。病院から病院へ移っただけだ。']),
  synopsis: L(['二〇三一年五月，京畿道一家醫院的六人病房裡，躺著一位剛從海外回國的肺炎病人。兩週內，病例出現在首爾最大的大學醫院急診室。你是保健所、流行病學調查官、疾病管理廳，最後是中央災難安全對策本部：要不要說出醫院的名字，要不要調手機定位，要不要關掉一家兩千床的醫院。九樓的國際健檢中心裡，有十九位來自台灣的病人。',
    'May 2031. In a six-bed room of a hospital in Gyeonggi lies a man with pneumonia, just back from overseas. Within two weeks there are cases in the emergency department of the largest university hospital in Seoul. You are the health centre, the investigation officer, the KDCA and finally the Central Disaster and Safety Countermeasures Headquarters: whether to name the hospital, whether to pull mobile location data, whether to close a hospital of two thousand beds. On the ninth floor, in the international health-check centre, are nineteen patients from Taiwan.',
    '二〇三一年五月、京畿道のある病院の六人部屋に、海外から帰国したばかりの肺炎患者が寝ています。二週間のうちに、ソウル最大の大学病院の救急外来で患者が出ます。あなたは保健所、疫学調査官、疾病管理庁、そして最後に中央災難安全対策本部の立場に立ちます。病院名を公表するか。携帯電話の位置情報を使うか。二千床の病院を閉じるか。九階の国際健診センターには、台湾から来た患者が十九人います。']),
  era: { year: 2031, startISO: '2031-05-19' },
  setting: { place: L(['韓國首都圈（虛構的瑞原市與兩家醫院）', 'The Seoul capital area, Korea (the fictional city of Seowon and two fictional hospitals)', '韓国首都圏（架空の瑞原市と二つの病院）']), lat: 37.4, lon: 127.0, focus: ['KR-41', 'KR-11'], spread: ['KR-28', 'KR-30', 'KR-26'] },
  pathogen: {
    id: 'ab-kr-hars', base: 'mers', fictional: true,
    over: { r0: 0.9, latent: 4, incub: 6, infectious: 9, serial: 12, presym: 0.05, asymp: 0.15, hosp: 0.6, hospDays: 18, ifr: 0.15, ifrPoor: 0.25, ageSkew: 1.3, disp: 0.12,
      routes: { resp: 0.55, air: 0.15, contact: 0.3, fecal: 0, vector: 0, fluid: 0 }, noso: 0.7, spill: 0, mut: 0.3, seedInf: 3, preDays: 9, setting: 'hospital', tags: ['respiratory', 'viral', 'coronavirus', 'nosocomial', 'novel'] },
    name: L(['院內關聯呼吸道症候群（HARS）', 'Hospital-associated respiratory syndrome (HARS)', '院内関連呼吸器症候群（HARS）']), agentName: L(['HARS 冠狀病毒（虛構）', 'HARS coronavirus (fictional)', 'HARSコロナウイルス（架空）']),
    syndrome: L(['發燒、咳嗽，迅速進展為重症肺炎；高齡與慢性病患者死亡率高', 'Fever and cough progressing quickly to severe pneumonia, with high mortality in the old and chronically ill', '発熱とせきから急速に重症肺炎へ進む。高齢者と持病のある人で致命率が高い']),
    desc: L(['虛構的冠狀病毒。社區中幾乎不傳播，但在擁擠的急診室與多人病房裡，一位病人可以感染數十人。', 'A fictional coronavirus. It hardly spreads in the community, but in a crowded emergency department or a multi-bed room one patient can infect dozens.', '架空のコロナウイルス。市中ではほとんど広がりませんが、混み合った救急外来や多床室では、一人の患者が数十人に感染させることがあります。']),
  },
  desks: ['kr.phc', 'kr.eis', 'kr.sido', 'kr.hosp', 'kr.kdca', 'kr.mohw', 'kr.cdsc'],
  start: { funds: 240, pc: 55, meters: { coord: -5, priv: 5 }, flags: [] },
  acts: [
    { id: 1, days: [0, 12], title: L(['第一位病人', 'The first patient', '最初の患者']), brief: L(['保健所與流行病學調查官。', 'The health centre and the investigation officer.', '保健所と疫学調査官。']) },
    { id: 2, days: [12, 30], title: L(['從醫院到醫院', 'Hospital to hospital', '病院から病院へ']), brief: L(['資料、公開與關院。', 'Data, disclosure and closure.', 'データ、公開、そして閉鎖。']) },
    { id: 3, days: [30, 55], title: L(['首都圈', 'The capital area', '首都圏']), brief: L(['隱私的代價、看護、死亡與日常。', 'The price of privacy, caregivers, death and ordinary life.', 'プライバシーの代償、付き添い、死、そして日常。']) },
    { id: 4, days: [55, 80], title: L(['醫療觀光', 'Medical travel', '医療観光']), brief: L(['外國病人與對外通報。', 'Foreign patients and telling other countries.', '外国人患者と国外への通報。']) },
  ],
  cine: {
    opening: L(['凌晨兩點的病房。六張床，六張陪病床，十二個人的呼吸聲。靠窗那一床的咳嗽，每隔幾分鐘響一次。護理站的燈亮著，沒有人抬頭。', 'A ward at two in the morning. Six beds, six cots and the breathing of twelve people. Every few minutes a cough from the bed by the window. The nursing station is lit, and nobody looks up.', '午前二時の病室。ベッドが六つ、簡易寝台が六つ、十二人の寝息。窓際のベッドから、数分おきにせきが聞こえます。ナースステーションには明かりがついていて、誰も顔を上げません。']),
    handoff: L(['金浦機場，清晨的出境大廳。一位坐著輪椅的女士，腿上蓋著飯店的毛毯，女兒推著她走向報到櫃檯。櫃檯人員掃了護照，螢幕停了兩秒。接下來發生什麼，取決於那兩秒裡系統顯示的是什麼。', 'Gimpo airport, the departure hall in the early morning. A woman in a wheelchair with a hotel blanket over her knees is pushed by her daughter towards the check-in desk. The agent scans the passport and the screen pauses for two seconds. What happens next depends on what the system shows in those two seconds.', '金浦空港、早朝の出発ロビー。車いすの女性がホテルの毛布をひざに掛け、娘さんに押されてチェックインカウンターへ向かいます。係員がパスポートを読み取ると、画面が二秒止まりました。この先どうなるかは、その二秒のあいだにシステムが何を表示するかで決まります。']),
  },
  events, scenes: SCENES, endings: ENDINGS,
  handoff: {
    route: { kind: 'medical-tourism', title: L(['赴韓健檢與手術的醫療觀光病人', 'A medical-travel patient returning from a check-up and surgery', '健診と手術を受けた医療観光の患者']),
      text: L(['在大學醫院國際健檢中心接受手術的台灣病人與陪同家屬，由金浦飛抵松山，返家休養，數日後到住家附近的診所與醫院就醫。', 'A Taiwanese patient who had surgery at the university hospital\'s international centre flies with a relative from Gimpo to Songshan, goes home to recover, and some days later attends a clinic and a hospital near her home.', '大学病院の国際健診センターで手術を受けた台湾人患者と付き添いの家族が、金浦から松山へ飛び、自宅で静養し、数日後に近所の診療所と病院を受診します。']) },
    entry: { port: L(['台北松山機場', 'Taipei Songshan Airport', '台北松山空港']), county: 'TW-TPE', second: { county: 'TW-NWT', share: 0.4, minSeed: 5 } },
    taiwan: { scenario: 'tw.sc.white_coat', simScenario: 'mers', overrides: { r0: 0.9, disp: 0.12, noso: 0.7, setting: 'hospital' },
      note: L(['沿用「白袍之下」的院內傳播規則與目標，但病原改為 mers 並套用上列參數。台灣的醫院同樣有多人病房、陪病與看護。', 'Uses the hospital-transmission rules and objectives of "Under the White Coat", with the pathogen switched to mers and the parameters above. Taiwan\'s hospitals have multi-bed rooms, relatives at the bedside and hired caregivers too.', '「白衣の下」の院内伝播のルールと目標を引き継ぎつつ、病原体を mers に替えて上記の設定を適用します。台湾の病院にも、多床室、家族の付き添い、雇われた付き添いがあります。']) },
    base: { arrivalDay: 4, seed: 2, intel: 45 },
    modifiers: [
      MOD('list', 'f.list_shared', { intel: 18, delay: 2, twFlag: 'tw.f.ab_bilateral_channel' }, ['名單直接送達台灣疾管署。', 'The list reached Taiwan CDC directly.', '名簿が台湾の疾病管制署に直接届いた。']),
      MOD('held', 'f.patient_held', { seedMul: 0.3, delay: 6 }, ['病人留在韓國觀察至期滿。', 'The patient stayed in Korea until monitoring ended.', '患者は観察期間の終了まで韓国にとどまった。']),
      MOD('handover', 'f.patient_handover', { seedMul: 0.5, intel: 10 }, ['病人經交接返台，直送指定醫院。', 'The patient was handed over and taken straight to a designated hospital.', '患者は引き継ぎのうえ帰国し、指定病院に直接搬送された。']),
      MOD('left', 'f.patient_left', { seedMul: 2.5, intel: -8, twFlag: 'tw.f.ab_clinic_exposure' }, ['病人未被掌握即返台，先到了診所。', 'The patient returned unnoticed and went first to a clinic.', '患者は把握されないまま帰国し、まず診療所を受診した。']),
      MOD('agents', 'f.agents_only', { seedMul: 1.5, intel: -6 }, ['只有仲介的一則訊息。', 'Only a facilitator\'s message.', '仲介業者からの一通だけ。']),
      MOD('flag', 'f.flag_system', { intel: 5, twFlag: 'tw.f.ab_flag_model' }, ['健保畫面提示的做法，被台灣直接參考。', 'Taiwan borrows the eligibility-screen flag as it stands.', '保険資格画面への表示という方法を、台湾がそのまま取り入れた。']),
    ],
    variants: [],
  },
});
