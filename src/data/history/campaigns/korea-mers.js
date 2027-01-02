// 2015 MERS outbreak in the Republic of Korea: the long-form national replay (docs/HISTORY_BIBLE.md, section on Korea).
// Day 0 is 20 May 2015, the day the first patient was confirmed. Every date, number and event in a chapter's body is
// in factcheck.js; the desks, the voices and every option that history did not take are invented. No hospital, village,
// official, clinician or patient is named, on purpose.
//
// Hints that start with "flag:" set a story flag (events.js). Three of them scale the scripted hospital clusters of the
// player's own run (era.pulses[].by, SIM_API §18): 100 = the cluster does not happen, negative = it is larger.
//   mers.er        the emergency room, days 9–11      mers.dj        the two hospitals of Daejeon, days 5–10
//   mers.late      the later chains, days 15–36       mers.dialysis  the dialysis unit, days 25–28
// The others only decide which ending is told: mers.open (candour), mers.care (care for people), mers.city (closing down).
import { T, beat, opt, day } from './_dsl.js';

const locked = (o, requires) => ({ ...o, requires });

export const MERS_KOREA_2015 = {
  id: 'camp.merskorea2015', mode: 'national', longForm: true,          // up to 20 chapters
  pace: { secondsPerDay: 5 },                                               // 83 days: a chapter every few days, so a day lasts longer than the usual 1.5 s
  era: { year: 2015, label: T('高度發展的醫療體系', 'A highly developed health system', '高度に発達した医療体制') },
  title: T('2015：急診室的五十八小時', '2015: Fifty-eight Hours in the Emergency Room', '2015年：救急外来の五十八時間'),
  subtitle: T('韓國中東呼吸症候群冠狀病毒疫情', 'The MERS coronavirus outbreak in the Republic of Korea', '韓国におけるMERSコロナウイルスの流行'),
  briefing: T(
    '2015 年 5 月 20 日。一位從中東返國的旅客確診，這時離他發病已經九天。發燒的九天裡，他看過診所，住過院，又到首都求診，一路上沒有人把旅遊史和這個病連在一起。\n\n這個國家有世界一流的設備、充足的病床、隨到隨看的急診。這一次，優點全部反過來：擠滿人的急診室、多人病房、陪病的家人、探病的朋友，還有為了安心多跑一家醫院的習慣。\n\n你坐進中央的指揮桌。沒有疫苗，沒有特效藥。你手上有的，是一份名單、一支電話，和要不要說實話。\n\n接下來的十二週，大部分的感染不會發生在街上，而會發生在醫院裡。有幾場可以避免，如果有人早幾天打那通電話。',
    'It is 20 May 2015. A traveller back from the Middle East has just been confirmed, nine days after he fell ill. In those nine days he went to a clinic, was admitted to a hospital and then looked for help in the capital, and nobody connected his journey with his illness.\n\nThis country has first-class equipment, ample beds and emergency rooms open to all. This time every strength turns around: crowded emergency rooms, shared wards, relatives who stay to nurse, friends who visit, and the habit of trying one more hospital to be sure.\n\nYou take the national command desk. There is no vaccine and no specific drug. What you have is a list, a telephone, and the choice of whether to tell the truth.\n\nOver the next twelve weeks most infections will happen in hospitals, not in the street. Some of them can be avoided, if somebody makes the call a few days sooner.',
    '2015年5月20日。中東から帰国した旅行者の感染が確定しました。発症から九日がたっています。その九日間に診療所にかかり、入院し、さらに首都の病院を頼りましたが、渡航歴とこの病気を結びつけた人はいませんでした。\n\nこの国には一流の設備と十分な病床、いつでも診てくれる救急があります。今回は、その長所がすべて裏返ります。混み合う救急、大部屋の病室、付き添う家族、見舞いの友人、念のためもう一軒の病院へ行く習慣。\n\nあなたは中央の指揮席につきます。ワクチンも特効薬もありません。手元にあるのは、名簿と、電話と、本当のことを言うかどうかの選択です。\n\nこれからの十二週間、感染の大半は街ではなく病院の中で起こります。そのいくつかは避けられます。誰かが数日早く電話をかければ。'),
  pathogen: {
    name: T('MERS 冠狀病毒', 'MERS coronavirus', 'MERSコロナウイルス'),
    r0: 0.6, r0Range: [0.4, 1.3], latent: 3, incub: 5, infectious: 9, serial: 7, presym: 0.05, asymp: 0.1,
    hosp: 0.75, hospDays: 18, ifr: 0.14, ifrRange: [0.1, 0.4], ageSkew: 1,
    routes: { resp: 0.45, air: 0.1, contact: 0.45, fecal: 0, vector: 0, fluid: 0 },
    season: { amp: 0, mode: 'none' }, waning: 0, noso: 0.85, disp: 1.3,
    note: T('在社區幾乎不傳播，在醫院卻能大規模擴散；本役的有效再生數幾乎完全由感染管制決定。', 'It barely spreads in the community and spreads widely in hospitals; here the effective reproduction number is set almost entirely by infection control.', '地域ではほとんど伝播せず、病院では大きく広がります。本シナリオの実効再生産数は、ほぼ感染管理のみで決まります。'),
    sources: ['Korea Centers for Disease Control and Prevention. Osong Public Health Res Perspect, 2015', 'Cowling BJ et al. Euro Surveill, 2015'],
  },
  origin: { country: 'KOR', node: 'KR-CAP', city: 'Seoul metropolitan area', startDate: '2015-05-20', seedInf: 1, preDays: 9,
    note: T('指標個案有中東旅遊史，確診前曾於多家醫療機構就醫。', 'The index case had travelled in the Middle East and attended several facilities before diagnosis.', '指標症例は中東への渡航歴があり、診断前に複数の医療機関を受診していました。') },
  eraRules: {
    unavailable: ['vx.mrna', 'vx.vector', 'vx.inact', 'vax.campaign', 'tx.antiviral'],
    weakened: { 'tx.mab': 0.2, 'rd.start': 0.3 },
    travelScale: 0.9, travelMode: 'jet-air', infoSpeedDays: 0.3,
    special: { nosocomialDominant: true, hospitalShopping: { enabled: true, effect: +0.4 }, caregiverCulture: { enabled: true, effect: +0.3 }, disclosure: { hospitalNames: 'player-decision' } },
    note: T('沒有疫苗、沒有特效藥：本役的全部槓桿在偵測速度與感染管制。', 'No vaccine and no specific treatment: every lever here is speed of detection and infection control.', 'ワクチンも特効薬もありません。本シナリオの梃子はすべて、探知の速さと感染管理にあります。'),
  },
  victory: {
    primary: T('在院內群聚接連引爆之前，把該接到電話的人都找到。', 'Reach everyone who should get the call, before the hospital clusters go off one after another.', '院内の集団感染が次々に起こる前に、電話を受けるべき人すべてに連絡をつけること。'),
    secondary: [T('讓被隔離的人和照顧他們的人，都不必獨自承擔。', 'Leave neither the quarantined nor those who care for them to carry it alone.', '隔離された人にも、支える人にも、独りで背負わせないこと。')],
    fail: T('應變失去信任，指揮權被收回。', 'The response loses its trust and command is withdrawn.', '対応が信頼を失い、指揮権を解かれること。') },
  historicalOutcome: { cases: T('186 例確診（含 1 例在中國確診）', '186 confirmed cases, one of them confirmed in China', '確定186例（うち1例は中国で確定）'),
    deaths: T('38 例死亡', '38 deaths', '38例の死亡'),
    duration: T('2015 年 5 月 20 日至 7 月 28 日事實上結束；超過 16,000 人被隔離', '20 May to the de facto end on 28 July 2015; more than 16,000 people quarantined', '2015年5月20日〜7月28日の事実上の終息。16,000人を超える隔離'),
    uncertainty: T('院內感染占比極高，但各醫院的個別貢獻與隔離措施的邊際效益難以精確拆分。被隔離的人數，各來源也略有出入。', 'The nosocomial share was very high, but the contribution of individual hospitals and the marginal benefit of quarantine are hard to separate precisely. Sources also differ slightly on the number quarantined.', '院内感染の割合は極めて高いものの、各病院の寄与や隔離の限界的効果を正確に分けることは困難です。隔離人数も資料により多少異なります。'),
    sources: ['KCDC. Osong Public Health Res Perspect, 2015', 'Cho SY et al. Lancet, 2016', 'Nam HS et al. Emerg Infect Dis, 2017', 'WHO. MERS-CoV situation reports, Republic of Korea, 2015', 'Board of Audit and Inspection of Korea, January 2016 (press reports)'] },
  beats: [
    beat('b.contact', day(1), T('兩公尺、一小時', 'Two Metres, One Hour', '二メートル、一時間'), T(
      '指引寫得很清楚：和病人相距兩公尺以內、待滿一小時，才算密切接觸者。照這個定義，同一層樓的其他病房沒有人在名單上，同一部電梯裡的人也沒有。\n\n病毒沒有讀過指引。現場同仁攤開病房平面圖，問你要圈到哪裡。',
      'The guideline is clear. A close contact is someone within two metres of the patient for a full hour. By that rule nobody in the other rooms on the same floor is on the list, nor anyone who shared the lift.\n\nThe virus has not read the guideline. The field team unrolls the ward plan and asks how wide to draw the circle.',
      '指針は明快です。患者から二メートル以内に一時間以上いた人だけが濃厚接触者です。この定義では、同じ階のほかの病室の人は誰も名簿に載りません。同じエレベーターに乗った人も同じです。\n\nウイルスは指針を読んでいません。現場の職員が病棟の平面図を広げ、どこまで囲むかを尋ねています。'), { choices: [
      opt('floor', T('整層樓都算：病人、家屬、看護、清潔人員，一個一個打電話', 'Count the whole floor: patients, relatives, carers and cleaners, and phone each one', '階全体を対象にする。患者、家族、付添人、清掃員まで一人ずつ電話する'), { detection: +2, socialCost: +1, cost: 'medium', 'flag:mers.wide': 1, 'flag:mers.er': 30, 'flag:mers.dj': 35, 'flag:mers.open': 1 }),
      opt('room', T('加上同病房的人，其餘先觀察', 'Add the people in the same room and wait on the rest', '同じ病室の人を加え、ほかは様子を見る'), { detection: +1, 'flag:mers.er': 5, 'flag:mers.dj': 15 }),
      opt('rule', T('照指引：兩公尺、一小時', 'Follow the guideline: two metres, one hour', '指針どおり、二メートル・一時間とする'), { detection: -0.3 })] }),
    beat('b.list', day(3), T('不在名單上的國家', 'A Country Not on the List', '一覧にない国'), T(
      '回頭看紀錄，醫院在確診前兩天就來電申請檢驗。得到的回覆是：病人去過的巴林不是中東呼吸症候群的發生國，請先查別的呼吸道病毒。檢體在一天多以後才送到。\n\n同樣的電話明天還會打來。櫃台需要一個新的答案。',
      'Going back over the log, the hospital had asked for the test two days before the confirmation. The answer was that Bahrain, where the patient had been, was not a country with MERS, so please rule out other respiratory viruses first. The specimen arrived more than a day later.\n\nThe same call will come again tomorrow. The desk needs a new answer.',
      '記録をさかのぼると、病院は確定の二日前に検査を申し込んでいました。返ってきたのは、患者が滞在したバーレーンはMERSの発生国ではないので、まずほかの呼吸器ウイルスを調べてほしい、という答えです。検体が届いたのは一日以上あとでした。\n\n同じ電話は明日もかかってきます。窓口には新しい答えが必要です。'), { choices: [
      opt('open', T('整個中東都算，醫師覺得不對勁就驗', 'Treat the whole Middle East as a risk, and test whenever a doctor is uneasy', '中東全域を対象とし、医師が疑えば検査する'), { detection: +2, workload: +1, cost: 'low', 'flag:mers.er': 5, 'flag:mers.dj': 15, 'flag:mers.open': 1 }),
      opt('update', T('把巴林補進名單，其餘條件不變', 'Add Bahrain to the list and leave the other criteria alone', 'バーレーンを一覧に加え、ほかの条件は変えない'), { detection: +1 }),
      opt('keep', T('名單有名單的道理，照舊', 'The list exists for a reason. Keep it', '一覧には理由がある。変えない'), { detection: -0.3, trust: -1 })] }),
    beat('b.camel', day(5), T('請勿接觸駱駝', 'Please Avoid Camels', 'ラクダに触れないでください'), T(
      '衛教單印好了。病毒圖、洗手圖，還有一行大字：避免接觸駱駝。\n\n這一行沒有錯，病毒確實和駱駝有關。只是在這座城市，要遇到一頭駱駝得先買動物園的票，要遇到一間擠滿人的急診室，只要發燒就行了。',
      'The leaflet is back from the printer. A drawing of the virus, a drawing of clean hands, and one line in large type: avoid contact with camels.\n\nThe line is not wrong. The virus does have to do with camels. It is just that in this city, meeting a camel takes a zoo ticket, and meeting a crowded emergency room only takes a fever.',
      '啓発チラシが刷り上がりました。ウイルスの絵、手洗いの絵、そして大きな文字で一行。「ラクダとの接触を避けてください」。\n\nこの一行は間違っていません。ウイルスは確かにラクダと関わりがあります。ただこの街でラクダに会うには動物園の入場券が要り、混み合う救急に出会うには熱が出るだけで足ります。'), { choices: [
      opt('rewrite', T('重印：發燒又去過這些地方，先打電話，不要直接進急診', 'Reprint it: if you have a fever and have been to these places, phone first and do not walk into the ER', '刷り直す。発熱し該当の場所にいた人は、まず電話を。救急へ直接行かないで'), { trust: +1, detection: +1, cost: 'low', 'flag:mers.er': 5, 'flag:mers.late': 5, 'flag:mers.open': 1 }),
      opt('both', T('駱駝留著，下面加一行：「沒有駱駝？那請看背面」', 'Keep the camel and add a line: "No camel nearby? Please turn over"', 'ラクダは残し、一行足す。「ラクダがいない方は裏面へ」'), { trust: +2, credibility: -1, 'flag:mers.camel': 1, 'flag:mers.open': 1 }),
      opt('print', T('印都印了，發出去', 'It is printed. Send it out', 'もう刷ってしまった。そのまま配る'), { rumor: +1, trust: -1 })] }),
    beat('b.er', day(7), T('急診室的五十八小時', 'Fifty-eight Hours in the Emergency Room', '救急外来の五十八時間'), T(
      '一位肺炎病人住進首都一家大型醫院的急診室。他先前住過的醫院，正是第一位病人待過的那一家，兩人在同一層樓。沒有人通知過急診室。照「兩公尺、一小時」的定義，他不算接觸者。\n\n急診沒有空的隔離室。他在走道和觀察床之間咳了兩天多，身邊來來去去的有病人、家屬、看護和醫護，加起來超過一千五百人。',
      'A man with pneumonia is admitted to the emergency room of a large hospital in the capital. He had been in the same hospital as the first patient, on the same floor. Nobody has warned the emergency room. By the rule of two metres and one hour, he does not count as a contact.\n\nNo isolation room is free. For more than two days he coughs between the corridor and an observation bed, while patients, relatives, carers and staff come and go around him: more than fifteen hundred people.',
      '肺炎の患者が、首都の大病院の救急外来に入りました。以前入院していたのは最初の患者がいた病院で、二人は同じ階にいました。救急には誰も知らせていません。二メートル・一時間の定義では、接触者に当たらないからです。\n\n隔離室は空いていません。患者は廊下と観察用の寝台のあいだで二日以上せき込み、その周りを患者、家族、付添人、職員が行き来します。合わせて千五百人を超えます。'), { choices: [
      locked(opt('call', T('你的名單上有他。現在就打電話給那間急診室', 'He is on your list. Phone that emergency room now', 'あなたの名簿には載っている。いますぐその救急に電話する'), { detection: +2, 'flag:mers.er': 60, 'flag:mers.late': 15, 'flag:mers.called': 1, 'flag:mers.care': 1 }), { flag: 'mers.wide' }),
      opt('triage', T('通令全國急診：肺炎病人先戴口罩、先分流、先問住過哪裡', 'Order every ER: mask, separate and question each pneumonia patient first', '全国の救急に指示。肺炎の患者にはまずマスク、別室、入院歴の確認を'), { nosocomial: -0.3, cost: 'high', 'flag:mers.er': 40, 'flag:mers.late': 10, 'flag:mers.care': 1 }),
      opt('wait', T('等檢驗結果出來再說', 'Wait for the test result', '検査結果を待つ'), {})] }),
    beat('b.flight', day(9), T('飛往香港的班機', 'The Flight to Hong Kong', '香港行きの便'), T(
      '一位接觸者三天前飛往香港，再轉巴士進入廣東。出發的時候，沒有人攔下他。今天，中國確診了他。\n\n鄰居們在同一個上午打來電話。香港在找同機的旅客，台灣在問首都有哪些醫院。',
      'Three days ago a contact flew to Hong Kong and went on by bus into Guangdong. When he left, nobody stopped him. Today China confirmed his infection.\n\nThe neighbours all phone on the same morning. Hong Kong is looking for the other passengers. Taiwan is asking which hospitals in the capital are involved.',
      '三日前、接触者の一人が香港へ飛び、バスで広東省へ入りました。出発のとき、止めた人はいませんでした。今日、中国でその人の感染が確定しました。\n\n同じ朝に近隣から次々と電話が入ります。香港は同じ便の乗客を捜し、台湾は首都のどの病院なのかを尋ねています。'), { choices: [
      opt('share', T('座位表、旅程、醫院名稱，今天全部給鄰國', 'Give the neighbours the seating plan, the route and the hospital names today', '座席表、行程、病院名を、今日のうちに近隣へすべて渡す'), { diplomacy: +3, detection: +1, trust: +1, 'flag:mers.open': 1, 'flag:mers.late': 5 }),
      opt('partial', T('給座位表；醫院名稱「尚未公開」', 'Give the seating plan; the hospital names are "not yet public"', '座席表は渡す。病院名は「未公表」と答える'), { diplomacy: +1, criticism: +1 }),
      opt('blame', T('發新聞稿，說明是他自己沒有申報', 'Issue a press release saying that he failed to declare it', '本人が申告しなかった、と発表する'), { diplomacy: -2, stigma: +2, hiding: +2, 'flag:mers.open': -1, 'flag:mers.care': -1, 'flag:mers.late': -10 })] }),
    beat('b.daejeon', day(11), T('大田的兩間醫院', 'Two Hospitals in Daejeon', '大田の二つの病院'), T(
      '往南一百多公里的大田。一位病人先後住進兩家醫院，都是多人病房。追到他的時候，兩間病房裡的室友大多已經受到感染。\n\n當地的提議是把整棟病房連人帶醫護一起隔離十四天。院長問：裡面的人要多久才能出來？家屬問：那我們呢？',
      'Daejeon, well over a hundred kilometres to the south. One patient has stayed in two hospitals, both times in a shared room. By the time he is traced, most of the people who shared those rooms are infected.\n\nThe local proposal is to quarantine the whole ward for fourteen days, patients and staff together. The director asks how long before they can come out. The families ask: and what about us?',
      '南へ百数十キロの大田。一人の患者が二つの病院に続けて入院し、いずれも大部屋でした。追跡が届いたとき、同室だった人の多くはすでに感染していました。\n\n現地の案は、病棟ごと、患者も職員も一緒に十四日間隔離することです。院長は、いつ出られるのかと尋ねます。家族は、私たちはどうなるのかと尋ねます。'), { choices: [
      opt('cohort', T('整棟隔離，同時送進人力、物資、視訊和每天一通電話', 'Quarantine the ward, and send in staff, supplies, video calls and one phone call a day', '病棟ごと隔離し、人員、物資、ビデオ通話、毎日一本の電話も届ける'), { chains: -0.3, trust: +1, cost: 'high', 'flag:mers.late': 25, 'flag:mers.care': 2 }),
      opt('seal', T('整棟隔離，門先關上，其他的再想辦法', 'Quarantine the ward. Close the doors first and work out the rest later', '病棟ごと隔離する。まず扉を閉め、あとのことはそれから'), { chains: -0.2, hcwBurnout: +2, 'flag:mers.late': 20, 'flag:mers.care': -1 }),
      opt('move', T('只移走確診者，其他人轉到別的醫院', 'Move only the confirmed cases and send the others to other hospitals', '確定例だけを移し、ほかの人は別の病院へ転院させる'), { chains: +0.3, 'flag:mers.late': -30 })] }),
    beat('b.678', day(13), T('六百七十八人，給了一百一十七個', '678 Names, 117 Delivered', '六百七十八人のうち百十七人'), T(
      '急診室的事終於瞞不住了。那家醫院手上有六百七十八名接觸者，先交出來的名單只有一百一十七人，其餘的說還在整理。昨天，第一批病人過世了。\n\n每晚一天，就有人帶著咳嗽走進下一家醫院。',
      'What happened in the emergency room can no longer be hidden. The hospital has 678 contacts on its books. The first list it hands over has 117. The rest, it says, is still being tidied up. Yesterday the first deaths were reported.\n\nEvery day of delay sends someone with a cough into the next hospital.',
      '救急で起きたことは、もう隠せません。その病院が把握する接触者は六百七十八人。最初に渡された名簿には百十七人しか載っていません。残りは整理中だといいます。昨日、最初の死亡例が報告されました。\n\n一日遅れるごとに、せきをした誰かが次の病院の扉を開けます。'), { choices: [
      opt('enter', T('疫調人員今晚就進駐，坐在病歷室裡一起整理', 'Send investigators in tonight to sit in the records room and finish it with them', '疫学調査員を今夜のうちに送り、記録室で一緒に仕上げる'), { detection: +2, politicalCapital: -1, cost: 'medium', 'flag:mers.late': 30, 'flag:mers.open': 1 }),
      opt('share', T('先把這一百一十七個人交給各地衛生所，其餘邊收邊發', 'Send the 117 to the local health centres now and pass on the rest as they come', 'まず百十七人分を各地の保健所へ送り、残りは届きしだい回す'), { detection: +1, 'flag:mers.late': 15 }),
      opt('wait', T('等名單齊了，核對無誤再發下去', 'Wait until the list is complete and checked, then send it out', '名簿がそろい、照合が済んでから配る'), { detection: -0.3, trust: -1 })] }),
    beat('b.map', day(14), T('別人畫的地圖', 'The Map Someone Else Drew', 'ほかの誰かが描いた地図'), T(
      '一個民間網站上線了。網友把自己和親友去過的醫院標上地圖，有錯的就請人檢舉，檢舉滿五次撤下。上面有十四家醫院。\n\n你的抽屜裡也有一張地圖，標題寫著「不對外公開」。新聞稿的草稿寫著：請勿轉傳未經證實的消息。',
      'A website goes live. Citizens mark the hospitals that they or their relatives have been to. If something is wrong, others report it, and five reports take it down. Fourteen hospitals are on the map.\n\nThere is a map in your drawer as well, marked "not for release". The draft press release says: please do not pass on unconfirmed information.',
      '市民のサイトが公開されました。自分や身内が行った病院を地図に記し、誤りがあれば通報し、五件たまれば消える仕組みです。地図には十四の病院が載っています。\n\nあなたの引き出しにも地図があります。表紙には「非公開」。報道発表の下書きには、未確認の情報を転送しないでください、とあります。'), { choices: [
      opt('open', T('打開抽屜，把官方的地圖也放上去，附上日期和該怎麼做', 'Open the drawer. Publish the official map too, with dates and what to do', '引き出しを開ける。公式の地図も、日付と取るべき行動を添えて公開する'), { trust: +3, detection: +2, hospitalEconomy: -1, 'flag:mers.late': 20, 'flag:mers.open': 2, 'flag:mers.map': 1 }),
      opt('verify', T('先不公布，但私下聯絡製作的人，幫他們改錯', 'Do not publish yet, but quietly contact the makers and correct their mistakes', 'まだ公表はしないが、作り手にひそかに連絡し、誤りを直す手助けをする'), { trust: +1, detection: +1, 'flag:mers.late': 10, 'flag:mers.map': 1 }),
      opt('rumour', T('這是謠言，請大家不要轉傳', 'Call it a rumour and ask people not to share it', 'うわさとして扱い、転送しないよう呼びかける'), { rumor: +3, trust: -2, 'flag:mers.open': -2 })] }),
    beat('b.night', day(16), T('深夜十點半的記者會', 'The Press Conference at Half Past Ten', '夜十時半の記者会見'), T(
      '晚上十點半，首都的市政府自己開了記者會：一位醫護人員確診前，參加過一場一千五百多人的集會，市府要逐一聯絡。\n\n電視把畫面切成兩半，左邊是市府，右邊是你的發言人。兩邊的數字對不上。當事人說，報導裡有些事不是那樣。',
      'At half past ten at night the city government of the capital holds a press conference of its own. Before being confirmed, a health worker attended a meeting of more than fifteen hundred people, and the city will contact them all.\n\nTelevision splits the screen: the city on the left, your spokesperson on the right. The numbers do not agree. The health worker says that some of what is being reported is not what happened.',
      '夜十時半、首都の市が独自に記者会見を開きました。感染が確定する前、ある医療従事者が千五百人あまりの集まりに出ていた。市が全員に連絡する、という内容です。\n\nテレビは画面を二つに割り、左に市、右にあなたの広報担当を映します。数字が合いません。当の医療従事者は、報道の一部は事実と違うと話しています。'), { choices: [
      opt('joint', T('明天起同一張桌子、同一份數字，每天兩次', 'From tomorrow: one table, one set of figures, twice a day', '明日から、同じ机、同じ数字で一日二回'), { coordination: +3, trust: +2, 'flag:mers.open': 1, 'flag:mers.late': 10 }),
      opt('respect', T('先補一句：公布行程，不公布人。然後把資料對齊', 'Say first: we publish places, not persons. Then reconcile the data', 'まず一言。公表するのは行程で、個人ではない。そのうえでデータを合わせる'), { trust: +1, stigma: -2, 'flag:mers.care': 1, 'flag:mers.open': 1, 'flag:mers.late': 5 }),
      opt('rebut', T('連夜發稿反駁，指市府造成恐慌', 'Issue an overnight rebuttal accusing the city of causing panic', 'その夜のうちに反論を出し、市が不安をあおったと批判する'), { coordination: -3, trust: -2, panic: +1, 'flag:mers.open': -1 })] }),
    beat('b.text', day(17), T('全國的手機同時響起', 'Every Phone at Once', '全国の携帯が一斉に鳴る'), T(
      '早上十一點，全國的手機一起大叫。大家低頭看：請勤洗手，咳嗽掩口鼻，避免前往人多的地方。\n\n確診已經是十七天前的事了。有人在留言區寫：謝謝提醒，我媽昨天就傳給我了，還附貼圖。下一則簡訊，輪到你寫。',
      'At eleven in the morning every phone in the country screams. People look down: wash your hands often, cover your coughs, avoid crowded places.\n\nThe first case was confirmed seventeen days ago. Someone writes underneath: thank you, my mother sent me this yesterday, with a sticker. The next message is yours to write.',
      '午前十一時、全国の携帯が一斉に叫びました。人々が画面を見ます。手をよく洗い、せきのときは口と鼻を覆い、人混みを避けてください。\n\n最初の確定は十七日前のことです。誰かが書き込みました。ありがとう、昨日母が送ってくれました、スタンプつきで。次の一通は、あなたが書きます。'), { choices: [
      opt('useful', T('只寄給需要的人：去過哪裡、哪幾天、打哪支電話', 'Send it only to those who need it: which places, which days, which number to call', '必要な人だけに送る。どの場所に、どの日にいたか、どこへ電話するか'), { detection: +2, trust: +2, cost: 'low', 'flag:mers.late': 15, 'flag:mers.open': 1 }),
      opt('mum', T('全國發送，但請長輩審稿：看不懂的字一律刪掉', 'Send it nationwide, but let someone\'s mother edit it: cut whatever she cannot understand', '全国に送るが、お母さん世代に校閲してもらう。分からない言葉はすべて削る'), { trust: +2, rumor: -1, 'flag:mers.late': 5 }),
      opt('again', T('同一則再發一次，音量調大', 'Send the same one again, louder', '同じ文面をもう一度、もっと大きな音で'), { panic: +2, trust: -1, 'flag:mers.city': 1 })] }),
    beat('b.names', day(18), T('二十四個名字', 'Twenty-four Names', '二十四の名前'), T(
      '正式名單定稿了：二十四家醫療機構，今天上午公布。工讀生舉手說，名單上有一個區，這座城市裡並不存在；還有一家診所，被放到了別的城市。\n\n記者已經坐滿。改一個字，要重跑三個單位的簽核。',
      'The official list is final: twenty-four medical facilities, to be published this morning. An intern raises a hand. One district on the list does not exist in this city, and one clinic has been put in the wrong town.\n\nThe press room is full. Changing one character means going back through three offices for signatures.',
      '正式な名簿が固まりました。二十四の医療機関を、今日の午前に公表します。アルバイトの学生が手を挙げました。名簿にある区の一つは、この市に存在しません。診療所の一つは、別の市に置かれています。\n\n記者席は埋まっています。一文字直すには、三つの部署の決裁をもう一度回さなければなりません。'), { choices: [
      opt('check', T('延後兩小時，逐家打電話核對；台上先說為什麼要等', 'Delay two hours and phone every one of them. Tell the room why it is waiting', '二時間延ばし、一軒ずつ電話で確かめる。会見場には待つ理由を先に話す'), { credibility: +3, trust: +2, 'flag:mers.late': 15, 'flag:mers.open': 1 }),
      locked(opt('crowd', T('請畫地圖的那群人一起校對，他們找錯字的速度比公文快', 'Ask the people who drew the map to proofread. They find errors faster than any memo', '地図を描いた人たちに校正を頼む。間違いを見つけるのは公文書より速い'), { credibility: +2, trust: +3, 'flag:mers.late': 20, 'flag:mers.open': 2 }), { flag: 'mers.map' }),
      opt('publish', T('準時公布，錯了再改', 'Publish on time and correct it later', '予定どおり公表し、誤りはあとで直す'), { detection: +1, credibility: -2, confusion: +1, 'flag:mers.late': 5 })] }),
    beat('b.schools', day(20), T('兩千所沒有鐘聲的學校', 'Two Thousand Schools Without a Bell', 'チャイムの鳴らない二千校'), T(
      '停課的學校超過兩千所，而且還在增加。你的疫調表上，至今沒有一條感染鏈經過教室。\n\n校長們不是不懂，他們是接了太多電話。家長問的是同一句話：萬一呢？',
      'More than two thousand schools are closed, and the number is still rising. So far, on your charts, not one chain of infection runs through a classroom.\n\nIt is not that the principals do not understand. They have answered too many phone calls, and every parent asks the same thing: but what if?',
      '休校は二千校を超え、なお増えています。あなたの調査票では、これまでのところ、教室を通った感染の連鎖は一つもありません。\n\n校長たちは分かっていないのではありません。電話を受けすぎたのです。保護者の問いはどれも同じです。もしものことがあったら。'), { choices: [
      opt('reopen', T('拿出感染鏈的圖，請學校復課，並派人到校門口回答問題', 'Show the transmission charts, ask schools to reopen, and post someone at the gate to answer questions', '感染の連鎖図を示して再開を求め、校門に質問に答える人を置く'), { trust: +2, economy: +1, cost: 'low', 'flag:mers.open': 1, 'flag:mers.city': -1 }),
      opt('local', T('尊重各校決定，提供判斷標準', 'Leave it to each school and give them criteria', '各校の判断に委ね、目安だけを示す'), { trust: +1 }),
      opt('close', T('乾脆全國停課一週，大家安心', 'Close every school for a week, so that everyone can relax', 'いっそ全国で一週間休校にし、安心してもらう'), { economy: -2, socialCost: +2, panic: +1, 'flag:mers.city': 2 })] }),
    beat('b.village', day(22), T('梅雨前的村子', 'The Village Before the Rains', '梅雨入り前の村'), T(
      '南方一個村子，出現一名確診的長者之後，整村封了起來。路口擺了路障，有防疫人員守著。正是農忙的時候，田裡沒有人。\n\n村民沒有鬧。他們只是每天傍晚走到路口，看看今天有沒有人來。',
      'In a village in the south, one older resident was confirmed and the whole village was closed off. A barricade stands at the entrance, with quarantine workers beside it. It is the busy season, and there is nobody in the fields.\n\nThe villagers do not protest. Every evening they simply walk to the junction to see whether anyone has come today.',
      '南部のある村で高齢の住民一人の感染が確定し、村全体が封じられました。入口には柵が置かれ、防疫の職員が立っています。農繁期ですが、畑には誰もいません。\n\n村の人は騒ぎません。ただ毎日夕方になると入口まで歩き、今日は誰か来たかを見に行きます。'), { choices: [
      opt('stand', T('公家收購作物、送餐送藥、每天早晚各一通電話', 'Buy the harvest, deliver meals and medicine, and phone every home morning and evening', '作物を公費で買い取り、食事と薬を届け、朝晩に電話をかける'), { adherence: +3, trust: +2, cost: 'medium', 'flag:mers.care': 2 }),
      opt('home', T('撤掉路障，改成有接觸的人居家隔離', 'Remove the roadblock and quarantine only the contacts, at home', '封鎖を解き、接触者だけを自宅で隔離する'), { trust: +1, 'flag:mers.care': 1, 'flag:mers.city': -1 }),
      opt('cordon', T('維持封鎖，十四天很快就過了', 'Keep the cordon. Fourteen days will pass quickly', '封鎖を続ける。十四日はすぐに過ぎる'), { adherence: -2, trust: -1, 'flag:mers.care': -2, 'flag:mers.city': 1 })] }),
    beat('b.dialysis', day(24), T('不能停的機器', 'The Machines That Cannot Stop', '止められない機械'), T(
      '一位在透析室洗腎的病人確診了。同一間透析室的病友一百多人，每週要來三次。他們不能不來，也沒有別的醫院敢收。\n\n護理長說：要在這裡繼續做，我需要更多機器和人。她停了一下，又說：人我去問問看。',
      'A patient in a dialysis unit is confirmed. More than a hundred others use the same unit three times a week. They cannot stay away, and no other hospital dares to take them.\n\nThe head nurse says: to go on doing it here I need more machines and more people. She pauses. I will ask around for the people.',
      '透析室に通う患者の感染が確定しました。同じ透析室の患者は百人を超え、週に三回通わなければなりません。来ないわけにはいかず、受け入れる病院もほかにありません。\n\n看護師長が言います。ここで続けるには、機械と人が足りません。少し黙って、続けました。人は、私が聞いてみます。'), { choices: [
      opt('cohort', T('調來可攜式透析機，在隔離病房裡一床一機，人力由志願者支援', 'Bring in portable machines, one per isolation bed, staffed by volunteers', '可搬型の透析装置を集め、隔離の病床ごとに一台。人手は志願者が支える'), { nosocomial: -0.2, continuity: +2, cost: 'medium', 'flag:mers.dialysis': 92, 'flag:mers.care': 2 }),
      opt('split', T('原地繼續，但分班、分區、全員戴口罩', 'Carry on in place, with separate shifts and zones and masks for all', 'その場で続け、時間と区域を分け、全員がマスクを着ける'), { nosocomial: -0.1, 'flag:mers.dialysis': 55 }),
      opt('close', T('關閉透析室，請病人自己找醫院', 'Close the unit and ask patients to find another hospital', '透析室を閉め、患者に別の病院を探してもらう'), { patientHarm: +3, trust: -2, 'flag:mers.dialysis': 20, 'flag:mers.care': -2, 'flag:mers.late': -15 })] }),
    beat('b.close', day(26), T('關掉半家醫院', 'Closing Half a Hospital', '病院を半分閉じる'), T(
      '那家大型醫院又有一名運送人員確診。往回追，他接觸過四百多人。院方的提議是：不收新病人，停掉非緊急手術，急診關門。\n\n門關上，裡面還有病人，外面也有。',
      'One of the porters at the large hospital has been confirmed as well. Tracing back, he had been in contact with more than four hundred people. The hospital proposes to take no new patients, stop non-urgent surgery and shut the emergency room.\n\nWhen the doors close there will still be patients inside, and there will be patients outside as well.',
      'あの大病院で、搬送係の一人の感染も確定しました。さかのぼると、接触した人は四百人を超えます。病院の案は、新しい患者を受けず、急ぎでない手術を止め、救急を閉じることです。\n\n扉を閉めても、中には患者がいます。外にもいます。'), { choices: [
      opt('partial', T('部分關閉，由你安排轉院和復原的條件', 'Close part of it, and take charge of transfers and the conditions for reopening', '一部を閉じ、転院と再開の条件はあなたが取り仕切る'), { chains: -0.3, continuity: +2, 'flag:mers.late': 25, 'flag:mers.care': 1 }),
      opt('full', T('全院關閉，一個人都不留', 'Close it entirely and move everyone out', '全館を閉鎖し、全員を移す'), { chains: -0.3, patientHarm: +3, hospitalEconomy: -2, 'flag:mers.late': 20, 'flag:mers.city': 2 }),
      opt('open', T('照常營運，避免引起恐慌', 'Keep it running so as not to cause alarm', '不安を招かないよう、通常どおり続ける'), { chains: +0.3, trust: -2, 'flag:mers.late': -50, 'flag:mers.open': -1 })] }),
    beat('b.geneva', day(28), T('日內瓦的答案', 'The Answer from Geneva', 'ジュネーブの答え'), T(
      '世界衛生組織的緊急委員會開完會了：這不構成國際關注公共衛生緊急事件，也不建議任何旅行或貿易限制。\n\n機場卻是空的，十萬名旅客取消了行程。台灣把首都圈列為第二級警示。觀光部門拿著一張海報進來，上面寫：韓國很安全。',
      'The WHO Emergency Committee has met. This is not a public health emergency of international concern, and no travel or trade restriction is advised.\n\nThe airport is empty all the same. A hundred thousand visitors have cancelled. Taiwan has put the capital area on its level 2 alert. The tourism office comes in with a poster that reads: Korea is safe.',
      '世界保健機関の緊急委員会が終わりました。国際的に懸念される公衆衛生上の緊急事態には当たらず、渡航や貿易の制限も勧めない、という結論です。\n\nそれでも空港は空のままです。十万人の旅行者が予定を取り消しました。台湾は首都圏を第二級の警戒としています。観光の担当者が一枚のポスターを持ってきました。「韓国は安全です」。'), { choices: [
      opt('data', T('海報先收著。每天公布病例線列資料和病毒序列，讓鄰國自己判斷', 'Put the poster away. Publish the line list and the sequences daily and let the neighbours judge', 'ポスターはしまう。症例一覧と塩基配列を毎日公表し、判断は近隣に任せる'), { diplomacy: +3, disclosure: +2, evidence: +2, 'flag:mers.open': 2 }),
      opt('later', T('等連續兩週沒有新病例，再請大家回來', 'Wait for two weeks without a case, then invite people back', '二週間新たな患者が出なければ、そのとき呼び戻す'), { diplomacy: +1, 'flag:mers.open': 1 }),
      opt('poster', T('貼上海報，要求鄰國降低警示', 'Put up the poster and demand that the neighbours lower their alerts', 'ポスターを貼り、近隣に警戒の引き下げを求める'), { diplomacy: -2, credibility: -2, economy: +1, 'flag:mers.open': -1 })] }),
    beat('b.lift', day(34), T('電梯裡的護理師', 'The Nurse in the Lift', 'エレベーターの看護師'), T(
      '一位護理師下了大夜班。鄰居看到她按電梯，全部退了出去。她孩子的幼兒園打電話來，請孩子先不要上學。\n\n她沒有生氣，只是問主管：明天可不可以從後門進出。',
      'A nurse comes off the night shift. The neighbours see her press the button and step out of the lift, all of them. Her child\'s kindergarten phones to ask that the child stay at home for now.\n\nShe is not angry. She only asks her supervisor whether she may use the back door tomorrow.',
      '看護師が夜勤を終えて帰りました。エレベーターのボタンを押す姿を見て、乗っていた住民は全員降りました。子どもの通う幼稚園からは、しばらく休ませてほしいと電話が来ます。\n\n怒ってはいませんでした。ただ上司に尋ねました。明日は裏口から出入りしてもいいですか、と。'), { choices: [
      opt('front', T('明天早上你站在正門口，等她下班', 'Tomorrow morning you stand at the front door and wait for her shift to end', '明日の朝、あなたが正面玄関に立ち、勤務明けを待つ'), { stigma: -3, trust: +2, hcwBurnout: -1, 'flag:mers.care': 2 }),
      opt('rules', T('發函：拒絕醫護子女入學者依法處理，並安排宿舍與補助', 'Write to the schools that turning away these children has consequences, and arrange housing and support', '医療者の子の登園を断れば法に基づき対処すると通知し、宿舎と手当を用意する'), { stigma: -2, cost: 'low', 'flag:mers.care': 1 }),
      opt('back', T('體諒大家的不安，請她走後門', 'People are anxious. Ask her to use the back door', '皆の不安も分かる。裏口を使ってもらう'), { stigma: +2, hcwBurnout: +2, 'flag:mers.care': -3 })] }),
    beat('b.zero', day(50), T('零', 'Zero', 'ゼロ'), T(
      '新增病例：零。前天是零，昨天也是零。隔離病房裡，還有人靠著呼吸器。\n\n辦公室裡有人問：什麼時候可以說「結束」？商圈在等，學校在等，那些病房裡的家屬也在聽。',
      'New cases: zero. Yesterday was zero, and so was the day before. In the isolation wards some people are still on ventilators.\n\nSomeone in the office asks when we can say that it is over. The shops are waiting and the schools are waiting. The families outside those wards are listening too.',
      '新たな患者はゼロ。昨日もゼロ、おとといもゼロでした。隔離病棟には、まだ人工呼吸器につながれた人がいます。\n\n誰かが尋ねます。いつ「終わった」と言えますか。商店街が待ち、学校が待っています。その病室の家族も、耳を澄ませています。'), { choices: [
      opt('two', T('分兩句話說：日常可以恢復；最後一位病人還沒出院，就不說結束', 'Say it in two sentences: daily life can resume, and it is not over while a patient is still in hospital', '二つに分けて言う。日常は戻してよい。最後の患者が病院にいるうちは、終わったとは言わない'), { trust: +2, credibility: +2, 'flag:mers.care': 1, 'flag:mers.open': 1 }),
      opt('wait', T('等最後一位病人陰性後，再數滿二十八天', 'Count twenty-eight days after the last patient tests negative', '最後の患者が陰性になってから、二十八日を数える'), { credibility: +1, economy: -1, 'flag:mers.care': 1 }),
      opt('now', T('今天就宣布結束', 'Declare it over today', '今日、終息を宣言する'), { economy: +1, credibility: -2, 'flag:mers.care': -1, 'flag:mers.open': -1 })] }),
    beat('b.after', day(69), T('之後', 'Afterwards', 'そののち'), T(
      '政府告訴國民，可以恢復日常生活了。桌上有兩疊文件：一疊是改革方案，急診分流、負壓病房、疫調人力、二十四小時的指揮中心；另一疊是結案報告，只差一個章。\n\n新聞的版面已經開始縮小了。',
      'The government tells people that they can return to daily life. Two piles lie on the desk. One is the reform plan: triage in emergency rooms, negative-pressure rooms, more field epidemiologists, a command center open round the clock. The other is the closing report, which needs only a stamp.\n\nThe story is already moving off the front page.',
      '政府は国民に、日常に戻ってよいと伝えました。机には書類の束が二つ。一つは改革案で、救急のトリアージ、陰圧室、疫学調査の人員、二十四時間の指揮センター。もう一つは最終報告書で、あとは判を押すだけです。\n\n記事の扱いは、もう小さくなり始めています。'), { choices: [
      opt('reform', T('兩疊都做，而且先做改革那一疊', 'Do both, and do the reform first', '両方やる。それも、改革のほうを先に'), { futureReadiness: +4, cost: 'high', 'flag:mers.reform': 2 }),
      opt('drill', T('預算有限：先保住疫調人力和每年一次的演練', 'Money is short: protect the epidemiologists and one exercise a year', '予算は限られる。まず疫学調査の人員と、年に一度の訓練を守る'), { futureReadiness: +2, 'flag:mers.reform': 1 }),
      opt('file', T('蓋章，歸檔，讓大家休息', 'Stamp it, file it and let everyone rest', '判を押し、綴じて、皆を休ませる'), { futureReadiness: -3, 'flag:mers.reform': -1 })] }),
  ],

  // Named endings: the first whose `when` holds is told. x = { verdict, open, care, city, reform, called, camel, share }
  // (sums of the story flags above; share = your deaths / the deaths of the no-action line). A run that is taken away part-way
  // keeps the common "command withdrawn" ending.
  endings: [
    { id: 'first-day', tone: 'triumphant', when: (x) => x.verdict === 'lower' && x.called > 0 && x.share < 0.35 && x.care >= 3, title: T('沒有發生的那三天', 'The Three Days That Did Not Happen', '起こらなかった三日間'), text: T(
      '電話在急診室響了三聲。接的人說：好，我們把他移到單人房。然後那一天就和平常一樣，沒有人記得。\n\n這是防疫最安靜的樣子：做對的時候，看起來像什麼都沒發生。只有你知道，走道上那一千五百個人，後來都回家吃了晚飯。',
      'The phone in the emergency room rang three times. Whoever picked up said: all right, we will move him to a single room. After that it was a day like any other, and nobody remembers it.\n\nThis is what outbreak control looks like at its quietest. When it is done right, nothing seems to have happened. Only you know that the fifteen hundred people in that corridor all went home to dinner.',
      '救急の電話は三回鳴りました。出た人は言いました。分かりました、個室に移します。そのあとは普段と変わらない一日で、覚えている人はいません。\n\nこれが、防疫のいちばん静かな姿です。うまくいったときは、何も起きなかったように見えます。あの廊下の千五百人が、みな家に帰って夕食をとったことを、知っているのはあなただけです。') },
    { id: 'empty-city', tone: 'pyrrhic', when: (x) => x.city >= 4, title: T('空蕩的城市', 'The Empty City', 'からっぽの街'), text: T(
      '學校關了，醫院關了，村子關了。大部分的門後面，從來沒有過病毒。\n\n疫情在七月停下。市場裡賣小菜的攤位，有三分之一沒有再開。沒有人能證明那些門不該關，也沒有人能把那個夏天還回去。',
      'The schools closed, the hospital closed, the village closed. Behind most of those doors there had never been any virus.\n\nThe outbreak stopped in July. A third of the food stalls in the market did not open again. Nobody can prove that the doors should have stayed open, and nobody can give that summer back.',
      '学校が閉まり、病院が閉まり、村が閉まりました。その扉の大半の向こうに、ウイルスがいたことは一度もありません。\n\n流行は七月に止まりました。市場の惣菜の屋台は、三軒に一軒が二度と開きませんでした。閉めるべきでなかったと証明できる人はいません。あの夏を返せる人もいません。') },
    { id: 'their-map', tone: 'grim', when: (x) => x.open <= 0, title: T('別人寫的名單', 'The List Somebody Else Wrote', 'ほかの誰かが書いた名簿'), text: T(
      '疫情結束了。人們手機裡存著的，還是那張網友畫的地圖。官方的名單後來也出了，更完整，也更正確，只是沒有人回頭去看。\n\n信任不是在宣布結束的那天失去的。它是在抽屜關著的那幾天，一個人一個人走掉的。',
      'The outbreak is over. The map people still keep on their phones is the one that strangers drew. The official list came out in the end, fuller and more accurate, and nobody went back to look.\n\nTrust was not lost on the day the end was announced. It left one person at a time, on the days when the drawer stayed shut.',
      '流行は終わりました。人々の携帯に残っているのは、見知らぬ誰かが描いたあの地図です。公式の名簿もやがて出ました。より詳しく、より正確でした。けれど、見に戻る人はいませんでした。\n\n信頼は、終息を告げた日に失われたのではありません。引き出しが閉じていた日々に、一人ずつ去っていったのです。') },
    { id: 'back-door', tone: 'grim', when: (x) => x.care <= -1, title: T('後門', 'The Back Door', '裏口'), text: T(
      '數字下來了。九月的排班表上，那個樓層少了十一個名字。離職單的理由欄寫得很客氣：家庭因素、個人規劃、想休息一下。\n\n後門後來裝了一盞感應燈，走過去就會亮。大家都說，這樣很貼心。',
      'The numbers came down. On the September roster that floor is eleven names shorter. The reasons on the forms are polite: family matters, personal plans, a need to rest for a while.\n\nThe back door has since been fitted with a light that comes on when someone walks past. Everybody says how thoughtful that is.',
      '数字は下がりました。九月の勤務表では、あの階から十一人の名前が消えています。退職届の理由は、どれも丁寧な言葉でした。家庭の事情、今後の計画、少し休みたい。\n\n裏口にはその後、人が通ると灯る照明がつきました。みな、気が利いていると言います。') },
    { id: 'heavier', tone: 'catastrophic', when: (x) => x.verdict === 'higher' || x.share > 0.65, title: T('走道比病房長', 'The Corridor Was Longer Than the Ward', '病室より長い廊下'), text: T(
      '每一次，病毒都比名單早一步到下一家醫院。你後來把整張傳播圖畫完了，畫得很漂亮，每條線都有日期。\n\n那是一張很好的圖。它晚了兩個星期。',
      'Every time, the virus reached the next hospital one step before the list did. In the end you finished the transmission chart. It is a handsome piece of work, with a date on every line.\n\nIt is a very good chart. It is two weeks late.',
      'いつもウイルスのほうが、名簿より一足早く次の病院に着きました。あなたはのちに、伝播の図を最後まで描き上げました。見事な出来で、どの線にも日付があります。\n\nとても良い図です。二週間、遅れました。') },
    { id: 'drawer', tone: 'grim', when: (x) => x.reform < 0, title: T('第三個抽屜', 'The Third Drawer', '三番目の引き出し'), text: T(
      '結案報告很厚，裝訂得很好，放在第三個抽屜。隔年的預算會議上，有人問：還需要這麼多疫調人員嗎？去年一整年都沒有事。\n\n沒有事，就是他們做的事。這句話，會議紀錄沒有寫進去。',
      'The closing report is thick and nicely bound, and it lives in the third drawer. At the next budget meeting someone asks whether so many epidemiologists are still needed. Nothing happened all last year.\n\nNothing happening is what they do. That sentence did not make it into the minutes.',
      '最終報告書は厚く、きれいに製本され、三番目の引き出しに入っています。翌年の予算会議で、誰かが尋ねました。疫学調査員はまだこんなに必要ですか。去年は一年じゅう、何もなかったでしょう。\n\n何もないようにするのが、あの人たちの仕事です。その一言は、議事録に残りませんでした。') },
    { id: 'relay', tone: 'bittersweet', when: (x) => x.care >= 7, title: T('接力賽', 'The Relay', 'リレー'), text: T(
      '透析機旁邊的志願者，每天打電話的公務員，把菜送到路口的司機，站在正門口的你。沒有一個人跑完全程，棒子也沒有掉。\n\n這場疫情沒有英雄的照片，因為每個人都戴著口罩。後來她在電梯裡遇到同一位鄰居。鄰居替她按了樓層。',
      'The volunteers beside the dialysis machines, the clerk who phoned every day, the driver who brought vegetables to the roadblock, and you at the front door. No one ran the whole distance, and no one dropped the baton.\n\nThere is no photograph of the heroes, because everyone wore a mask. Some time later she met the same neighbour in the lift. The neighbour pressed her floor for her.',
      '透析装置のそばの志願者、毎日電話をかけた職員、封鎖の入口まで野菜を運んだ運転手、正面玄関に立ったあなた。最後まで走った人は一人もいません。バトンも落ちませんでした。\n\nこの流行に英雄の写真はありません。みなマスクをしていたからです。のちに、あの看護師は同じ住民とエレベーターで乗り合わせました。住民は、看護師の階のボタンを押してくれました。') },
    { id: 'september', tone: 'bittersweet', when: (x) => x.reform >= 2, title: T('三年後的九月', 'Three Years Later, in September', '三年後の九月'), text: T(
      '2018 年 9 月，一位從中東回來的旅客身體不適，下飛機後直接去了醫院。醫院問了旅遊史，馬上隔離。隔天確診。\n\n這是真實發生的事。那一次，只有一個病人，二十一位密切接觸者，沒有第二例。新聞只報了幾天。那是改革最好的成績單。',
      'In September 2018 a traveller back from the Middle East felt unwell and went straight from the airport to a hospital. The hospital asked about travel and isolated the patient at once. Confirmation came the next day.\n\nThis really happened. That time there was one patient, twenty-one close contacts and no second case. It was in the news for a few days. No reform ever had a better report card.',
      '2018年9月、中東から帰国した旅行者が体調を崩し、空港からまっすぐ病院へ向かいました。病院は渡航歴を尋ね、すぐに隔離しました。確定は翌日です。\n\nこれは実際にあったことです。そのときの患者は一人、濃厚接触者は二十一人、二人目は出ませんでした。報道は数日で終わりました。改革にとって、これ以上の成績表はありません。') },
  ],
  coda: { when: (x) => x.camel > 0, text: T(
    '附註：那年六月，動物園裡的兩頭駱駝也被隔離檢查，結果陰性，很快就解除了。牠們沒有收到衛教單。',
    'P.S. That June two camels in a zoo were quarantined and tested as well. Both were negative and were soon let out. They never received the leaflet.',
    '追記：その年の六月、動物園の二頭のラクダも隔離され、検査を受けました。結果は陰性で、まもなく解除されました。チラシは、二頭には届いていません。') },
};
