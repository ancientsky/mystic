// Taiwan, 2018: one traveller, one aircraft, and 4,645 contacts.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, doc, table, epi, timeline } from '../dsl.js';

export default {
  id: 'cf.tw-measles-airline-2018', kind: 'historical', structure: 'deduction',
  era: { year: 2018, place: T('臺灣', 'Taiwan', '台湾'), lat: 25.08, lon: 121.23 },
  title: T('四千六百個名字', 'Four Thousand Six Hundred Names', '四千六百の名前'),
  subtitle: T('2018 年麻疹航空器群聚', 'The measles aircraft cluster of 2018', '2018年 航空機での麻疹集団発生'),
  teaser: T(
    '麻疹的基本再生數高到離譜，而一架飛機是一個密閉的房間。一位旅客的咳嗽，換來一份四千多人的接觸者名單。',
    'Measles has an absurdly high reproduction number, and an aircraft is a sealed room. One passenger\'s cough produces a contact list of more than four thousand names.',
    '麻疹の基本再生産数は桁違いに高く、航空機は密閉された一室です。一人の旅客の咳が、四千人を超える接触者名簿を生みます。'),
  pov: T('區管制中心的疫情調查人員', 'A field epidemiologist at a regional centre for disease control', '区管制センターの疫学調査員'),
  difficulty: 3, minutes: 12, tags: ['measles', 'contact-tracing', 'aviation', 'taiwan', 'nosocomial', 'immunity-gap'],
  clock: { unit: 'day', budget: 12, label: T('自通報起', 'Days since notification', '届出からの日数') },
  vars: { trace: 0, comms: 0 },
  start: 'n.notify',
  nodes: {
    'n.notify': scene(T(
      '三月底，一位三十多歲的男性經通報為麻疹確診。他三月初到泰國旅行，返臺後於三月中旬再搭機前往沖繩，在當地出疹並住院，之後回國。\n\n麻疹在出疹前四天到出疹後四天具傳染力。你把他的行程攤開，開始數日子。',
      'Late March. A man in his thirties is notified as a confirmed case of measles. He travelled to Thailand at the start of the month, came home, and in mid-March flew to Okinawa, where a rash appeared and he was admitted to hospital before returning to Taiwan.\n\nMeasles is infectious from four days before the rash to four days after. You lay out his itinerary and begin counting days.',
      '三月末、三十代の男性が麻疹の確定例として届け出られます。三月初めにタイを旅行して帰国し、三月中旬に改めて沖縄へ渡航、現地で発疹して入院し、その後帰国しました。\n\n麻疹の感染性は発疹の四日前から四日後までです。あなたは行程を広げ、日を数え始めます。'),
    go('d.window'), { mood: 'tension', show: ['x.timeline'] }),
    'd.window': deduce('single', T('接觸者匡列的時間範圍應該怎麼定？', 'How should the window for identifying contacts be set?', '接触者を特定する期間は、どう定めるべきでしょうか。'), [
      ['after', '只算出疹之後的接觸', 'Count only contacts after the rash appeared', '発疹後の接触だけを数える'],
      ['window', '出疹前四天至出疹後四天內的所有接觸', 'All contacts from four days before the rash to four days after', '発疹の四日前から四日後までのすべての接触'],
      ['month', '整趟旅程的所有接觸', 'Everyone on the entire trip', '旅程全体のすべての接触'],
    ], 'window', T(
      '麻疹在出疹前就已經具傳染力，而那段時間病人通常只覺得像感冒，照常上班、搭車、搭飛機。這就是麻疹難防的地方：最會傳染的那幾天，沒有人知道自己得了麻疹。',
      'Measles is infectious before the rash, and in those days the patient feels only as if he has a cold, so he goes to work, takes the train, boards the aircraft. That is what makes measles hard: on the days he spreads it best, nobody knows he has it.',
      '麻疹は発疹の前からすでに感染性があり、その時期の患者は風邪のようにしか感じないため、出勤し、電車に乗り、飛行機に乗ります。麻疹の難しさはここにあります。最もよく伝播する数日間、本人も周囲も気づいていないのです。'), 'n.aircraft', { wrongTo: 'n.wrongwindow' }),
    'n.wrongwindow': scene(T(
      '你把可傳染期定在出疹之後，名單就從那一天往後算。\n\n第九天，一位同班機的旅客發病——她的座位在走道另一側，而那段航程落在你的名單之外。回頭重算時，那幾天的接觸者已經散到五個縣市，其中一位在醫院的候診區坐了四十分鐘。',
      'You set the infectious period to begin after the rash, and the list is counted from that day forward.\n\nOn the ninth day a passenger from the same flight falls ill. Her seat was across the aisle, and that leg of the journey lay outside your list. By the time it is recalculated the contacts of those days have scattered across five counties, and one of them has sat for forty minutes in a hospital waiting area.',
      '感染性のある期間を発疹のあとと定め、名簿はその日から先を数えます。\n\n九日目、同じ便の乗客が発病します。座席は通路の反対側で、その区間はあなたの名簿の外にありました。数え直したときには、その数日の接触者は五つの県市に散っており、そのうちの一人は病院の待合で四十分を過ごしていました。'),
    go('n.aircraft', T('重做名單', 'Redo the list', '名簿を作り直す'), { add: { trace: -3 } }), { mood: 'crisis' }),
    'n.aircraft': scene(T(
      '最棘手的是那一段航程。同機旅客來自多國，座位表要向航空公司調，有些旅客已經轉機離境。\n\n麻疹的基本再生數估計在 12 到 18 之間：在一個沒有免疫力的人群裡，一位病人平均會傳給十幾個人。',
      'The hardest part is the flight. The passengers came from several countries, the seating plan must be obtained from the airline, and some have already connected onward.\n\nThe basic reproduction number of measles is put at 12 to 18: in a population without immunity one case infects more than a dozen others.',
      '最も厄介なのはその便です。同乗者は複数の国から来ており、座席表は航空会社から取り寄せねばならず、すでに乗り継いで出国した人もいます。\n\n麻疹の基本再生産数は12〜18と見積もられています。免疫のない集団では、一人の患者が平均で十数人にうつすということです。'),
    [
      pick('wide', 'n.hcw', T('匡列全機乘客與組員，並透過國際衛生條例窗口通知相關國家', 'Trace all passengers and crew, and notify the countries concerned through the International Health Regulations channel', '全乗客と乗員を対象とし、国際保健規則の窓口を通じて関係国へ通報する'), { cost: { time: 3 }, add: { trace: 2 } }),
      pick('narrow', 'n.hcw', T('只匡列鄰近座位的旅客', 'Trace only the passengers in nearby seats', '近接座席の旅客のみを対象とする'), { cost: { time: 1 } }),
    ], { mood: 'crisis', show: ['x.r0'] }),
    'n.hcw': scene(T(
      '然後出現第二層：醫護人員。病人返臺後曾就醫，急診與診間的工作人員都在名單上。\n\n麻疹在醫療院所特別容易擴散——病人會去那裡，而候診室裡坐著免疫力低下的人與未滿一歲的嬰兒。',
      'Then the second layer: health care workers. The patient attended hospital after returning, and the staff of the emergency department and clinics are on the list.\n\nMeasles spreads readily in health facilities, because that is where patients go, and in the waiting room sit the immunosuppressed and infants under one year old.',
      '次に第二の層が現れます。医療従事者です。帰国後に受診しており、救急と外来の職員が名簿に載ります。\n\n麻疹は医療機関で広がりやすいものです。患者が行く先であり、待合室には免疫の低下した人や一歳未満の乳児が座っているからです。'),
    go('d.hcw'), { mood: 'crisis' }),
    'd.hcw': deduce('multi', T('醫護人員的麻疹防護，應該包含哪些？（可複選）', 'What belongs in protecting health care workers from measles? (Select all that apply)', '医療従事者の麻疹対策に含めるべきものはどれでしょうか（複数選択）。'), [
      ['immune', '事先掌握員工的免疫狀態（接種紀錄或抗體），並補接種', 'Know staff immunity in advance, by record or serology, and offer vaccination', '職員の免疫状態を事前に把握し（記録または抗体）、必要に応じ接種する'],
      ['triage', '呼吸道症狀合併出疹者的動線分流與空氣傳播防護', 'Separate pathways and airborne precautions for rash with respiratory symptoms', '発疹と呼吸器症状のある患者の動線分離と空気感染対策'],
      ['exposed', '暴露後的接種或免疫球蛋白評估與工作限制', 'Post-exposure vaccination or immunoglobulin, and restriction from work where indicated', '曝露後の接種または免疫グロブリンの検討と、必要な就業制限'],
      ['mask', '只要病人戴口罩就夠了', 'A mask on the patient is enough', '患者がマスクをすれば十分である'],
    ], ['immune', 'triage', 'exposed'], T(
      '麻疹經空氣傳播，病人離開後病毒仍可在空氣中存留一段時間。靠病人戴口罩不足以保護候診室。醫療機構真正能做的，是「員工的免疫狀態」與「有出疹的人一進門就分流」。\n\n值得注意的是：即使曾接種過疫苗，極少數人仍可能感染，但症狀通常較輕、傳染力較低。',
      'Measles is airborne and the virus can persist in the air for a time after the patient has left, so a mask on the patient does not protect the waiting room. What a hospital can really do is know its staff\'s immunity and separate anyone with a rash at the door.\n\nNote too that a very few vaccinated people can still be infected, usually with milder illness and lower infectiousness.',
      '麻疹は空気感染し、患者が去った後もウイルスは一定時間空気中に残りえます。患者のマスクだけでは待合室を守れません。医療機関にできるのは、職員の免疫状態を把握することと、発疹のある人を入口で分けることです。\n\nまた、接種歴があってもごく一部は感染しうることにも注意が要ります。多くは症状が軽く、感染性も低くなります。'), 'n.lab'),
    'n.lab': scene(T(
      '實驗室把病毒基因型定出來，與鄰近國家同時期流行株一致。這讓你能判斷：哪些病例屬於同一條傳播鏈，哪些是各自境外移入。\n\n沒有定序，所有同時發生的病例看起來都像同一件事。',
      'The laboratory types the virus, and it matches the strain circulating in neighbouring countries at the time. That tells you which cases belong to one chain and which were separately imported.\n\nWithout sequencing, every case occurring at once looks like the same event.',
      '検査室がウイルスの遺伝子型を決定し、同時期に近隣国で流行していた株と一致しました。これにより、どの症例が同一の伝播鎖に属し、どれが別個の輸入例かを判断できます。\n\n配列解析がなければ、同時に起きた症例はすべて同じ出来事に見えてしまいます。'),
    go('n.scale', T('用基因型把傳播鏈分開', 'Use the genotype to separate the chains', '遺伝子型で伝播鎖を切り分ける'), { cost: { time: 2 }, add: { trace: 1 } }), { mood: 'calm' }),
    'n.scale': scene(T(
      '名單從八百多人，變成三千多人，再變成四千六百多人。每一位都要：確認免疫狀態、告知自主健康監測、說明該注意什麼、留下聯絡方式。\n\n人力不夠。你有三個選擇：全部自己來、找衛生局支援、或者把低風險接觸者改以簡訊與網站衛教處理。',
      'The list grows from eight hundred to three thousand and then past four thousand six hundred. Each one must have their immunity checked, be told to monitor their health, be told what to look for, and leave a contact number.\n\nThere are not enough people. Three choices: do it all yourselves, call in the city and county health bureaux, or handle the low-risk contacts by text message and a web page.',
      '名簿は八百人余りから三千人余りへ、さらに四千六百人を超えます。一人ひとりについて免疫状態を確認し、健康観察を依頼し、何に注意するかを伝え、連絡先を残してもらわねばなりません。\n\n人手が足りません。選択肢は三つ。すべて自前でやるか、地方の衛生局に応援を求めるか、低リスクの接触者は短信とウェブでの案内に切り替えるか。'),
    [
      pick('tier', 'n.border2', T('分層：高風險個別聯繫，低風險以簡訊與專線輔助，並請地方衛生局支援', 'Stratify: contact the high-risk individually, use texts and a hotline for the low-risk, and bring in the local health bureaux', '層別する。高リスクは個別に連絡し、低リスクは短信と相談窓口で対応し、地方衛生局の応援を得る'), { cost: { time: 4 }, add: { trace: 2, comms: 1 } }),
      pick('all', 'n.border2', T('全部個別電話聯繫', 'Telephone every single one', 'すべて個別に電話する'), { cost: { time: 8 } }),
    ], { mood: 'crisis', show: ['x.contacts'] }),
    'n.border2': scene(T(
      '另一個問題從機場傳來：要不要在入境時對所有旅客量體溫、發紅卡？\n\n麻疹的潛伏期長達三週，發燒時人早就入境了。邊境能做的，其實是把資訊給對的人：航班、座位、該注意什麼、哪裡可以問。',
      'Another question comes from the airport: should every arriving passenger have their temperature taken and be handed a card?\n\nWith an incubation of up to three weeks, a fever appears long after arrival. What the border can really do is get information to the right people: the flight, the seat, what to look for, where to ask.',
      '空港からもう一つ問いが来ます。入国時に全旅客の体温を測り、注意カードを配るべきか。\n\n潜伏期は最長三週間あり、発熱するころには入国を済ませています。水際で本当にできるのは、必要な人へ情報を届けることです。便名、座席、注意点、相談先。'),
    [
      pick('info', 'n.rumor', T('以航班與座位為基礎的個別通知，取代全面體溫篩檢', 'Replace blanket temperature screening with notification based on flight and seat', '一律の検温に代えて、便名と座席に基づく個別通知を行う'), { cost: { time: 1 }, add: { trace: 1, comms: 1 } }),
      pick('screen', 'n.rumor', T('全面量測體溫，看起來比較安心', 'Screen every temperature; it looks reassuring', '全員の検温を行う。その方が安心に見える')),
    ], { mood: 'tension' }),
    'n.rumor': scene(T(
      '社群媒體上開始流傳「某航班有麻疹」的截圖，接著是「某醫院封院」的假消息，再接著是一波搶打疫苗。\n\n疫苗庫存本來是按常規需求採購的。成人自費接種的需求在一週內暴增。',
      'Screenshots about "measles on a flight" circulate on social media, then a false report that a hospital has been sealed off, then a rush for vaccination.\n\nThe vaccine stock was bought for routine demand. Adult self-paid requests multiply within a week.',
      'SNSでは「ある便で麻疹」という画面写真が出回り、続いて「ある病院が封鎖された」という偽情報が流れ、さらにワクチンへの殺到が起きます。\n\nワクチンの在庫は通常の需要を前提に調達されています。成人の自費接種の希望が一週間で跳ね上がりました。'),
    [
      pick('target', 'n.gap', T('公布誰真正需要接種、誰已有免疫力，並優先保障高風險與醫護', 'Publish who really needs a dose and who is already immune, protecting supply for the high-risk and for health workers', '本当に接種が必要な人と、すでに免疫のある人を明示し、高リスクと医療従事者への供給を確保する'), { cost: { time: 1 }, add: { comms: 2 } }),
      pick('open', 'n.gap', T('開放所有人自費接種', 'Let anyone pay for a dose', '希望者すべてに自費接種を認める'), { cost: { time: 1 }, add: { comms: -1 } }),
    ], { mood: 'tension', show: ['x.who'] }),
    'n.gap': scene(T(
      '調查發現一件值得注意的事：部分病例是青壯年，而不是幼兒。\n\n在麻疹控制良好的地區，年輕成人可能既沒得過麻疹（自然免疫），接種後的免疫也可能隨時間減弱或本來就只打過一劑。免疫空隙移到了成年人身上。',
      'The investigation turns up something worth noting: several cases are young adults rather than small children.\n\nWhere measles has been well controlled, young adults may never have had the disease and may have had only one dose, or immunity that has waned. The immunity gap has moved into adulthood.',
      '調査で注目すべき点が見つかります。患者の一部は幼児ではなく若年成人でした。\n\n麻疹が十分に抑えられてきた地域では、若年成人は自然感染の経験がなく、接種も一回のみ、あるいは免疫が時とともに弱まっている場合があります。免疫の空白が成人へ移ったのです。'),
    [
      pick('policy', 'd.gap', T('建議檢討成人（特別是醫護與常出國者）的免疫評估與補接種政策', 'Recommend reviewing immunity assessment and catch-up doses for adults, especially health workers and frequent travellers', '成人、とくに医療従事者と頻繁に渡航する人の免疫評価と追加接種の方針を見直すよう提言する'), { cost: { time: 2 }, add: { trace: 1, comms: 1 } }),
      pick('child', 'd.gap', T('維持現行幼兒接種政策即可', 'Keep to the existing childhood schedule', '現行の小児の接種方針を維持する')),
    ], { mood: 'tension' }),
    'd.gap': deduce('multi', T('要補上成人的免疫空隙，哪些做法合理？（可複選）', 'Which are reasonable ways to close the adult immunity gap? (Select all that apply)', '成人の免疫の空白を埋める方法として妥当なものはどれでしょうか（複数選択）。'), [
      ['hcw', '醫療照護人員入職時評估免疫狀態並補接種', 'Assess and complete immunity for health care workers on appointment', '医療従事者の採用時に免疫状態を評価し、必要な接種を行う'],
      ['travel', '出國前的旅遊醫學門診評估與接種', 'Assessment and vaccination at travel clinics before departure', '渡航前の旅行医学外来での評価と接種'],
      ['record', '建立可查詢的個人接種紀錄，減少「不知道自己打過沒有」', 'Make personal immunisation records searchable, so fewer people simply do not know', '個人の接種記録を照会できるようにし、「自分が接種したか分からない」を減らす'],
      ['mass', '全體成人不分對象強制接種', 'Compulsory vaccination of all adults regardless', 'すべての成人に一律で接種を義務づける'],
    ], ['hcw', 'travel', 'record'], T(
      '成人補接種若不分對象，成本高而效益低，也會排擠供應。可行的做法是鎖定高暴露族群，並讓每個人查得到自己的紀錄——「不知道」本身就是一種免疫空隙。',
      'Vaccinating all adults indiscriminately costs much, achieves little and strains supply. What works is targeting the highly exposed and letting everyone look up their own record: not knowing is itself a kind of gap.',
      '対象を問わない成人への接種は、費用が大きく効果は乏しく、供給も圧迫します。有効なのは曝露の多い集団に的を絞ることと、各人が自分の記録を確認できるようにすることです。「分からない」こと自体が一種の空白です。'), 'n.close'),
    'n.close': scene(T(
      '最後一位接觸者的最長潛伏期過去，監測在五月初結束。這次航空器相關群聚共造成十餘例，全國該波疫情數十例，沒有死亡。\n\n你把四千六百多筆紀錄歸檔。',
      'The longest incubation period of the last contact passes and monitoring ends in early May. The aircraft cluster accounts for a dozen or so cases, the national wave for a few dozen, with no deaths.\n\nYou file four thousand six hundred records.',
      '最後の接触者の最長潜伏期が過ぎ、五月初めに観察が終わります。この航空機関連の集団発生は十数例、全国でのこの波は数十例で、死亡はありませんでした。\n\nあなたは四千六百件余りの記録を綴じます。'),
    [
      pick('a', 'e.machine', T('闔上卷宗', 'Close the file', '書類を閉じる'), { requires: [gte('trace', 4), gte('comms', 2)] }),
      pick('b', 'e.exhausted', T('闔上卷宗', 'Close the file', '書類を閉じる'), { requires: [gte('trace', 4), lt('comms', 2)] }),
      pick('b2', 'e.exhausted', T('闔上卷宗', 'Close the file', '書類を閉じる'), { requires: [lt('trace', 4), gte('comms', 2)] }),
      pick('c', 'e.spread', T('闔上卷宗', 'Close the file', '書類を閉じる'), { requires: [lt('trace', 4), lt('comms', 2)] }),
    ], { mood: 'elegy', show: ['x.curve'] }),
    'e.machine': ending('e.machine', 'triumphant', T('一部安靜的機器', 'A Quiet Machine', '静かな機械'), T(
      '沒有人死亡，沒有擴散到社區，沒有醫院停擺。外界看到的只有幾則新聞，然後是沉默。\n\n沉默就是成品。四千六百通電話、幾千筆免疫狀態查核、一份寫給航空公司的座位資料請求、一條被拆穿的假消息——這些都不會上頭版。你在交班紀錄最後寫下一行：下次把成人免疫評估提前到出國前，不要等到降落之後。',
      'Nobody died, nothing spread into the community, no hospital stopped. The public saw a few news items and then silence.\n\nThe silence is the product. Four thousand six hundred calls, thousands of immunity checks, a request to an airline for a seating plan, one false rumour corrected: none of it makes a front page. In the handover you write one line: next time, assess adult immunity before departure, not after landing.',
      '死者はなく、地域への拡大もなく、止まった病院もありません。外から見えたのは数本の報道と、その後の沈黙だけです。\n\nその沈黙こそ成果です。四千六百件の連絡、数千件の免疫状態の確認、航空会社への座席情報の照会、訂正した偽情報一件。どれも一面には載りません。引継ぎの最後に一行書きます。次は成人の免疫評価を、着陸後ではなく出国前に。'), [fx('contactTracing', 5), fx('trust', 3)]),
    'e.exhausted': ending('e.exhausted', 'pyrrhic', T('四千六百通電話', 'Four Thousand Six Hundred Calls', '四千六百件の連絡'), T(
      '疫情擋住了，代價是整個區管中心連續三週加班，其他工作停擺，兩位同仁在這之後離職。\n\n這一次撐過去了。但一個靠人硬撐的系統，撐不過第二次。檢討報告裡最該寫的一句是：人力與資訊系統，也是防疫設備。',
      'The outbreak was contained, at the price of three weeks of unbroken overtime across the whole regional centre, other work abandoned, and two colleagues who resigned afterwards.\n\nThis one was survived. A system carried on people\'s backs will not survive the second. The sentence most needed in the review is this: staffing and information systems are outbreak equipment too.',
      '流行は食い止めましたが、代償として区管センター全体が三週間休みなく残業し、他の業務は止まり、その後二人が職を辞しました。\n\n今回は乗りきりました。しかし人の踏ん張りで支える仕組みは、二度目には耐えられません。検証報告に最も必要な一文はこれです。人員と情報システムもまた、防疫の設備である。'), [fx('contactTracing', 3), fx('capacity', -3)]),
    'e.spread': ending('e.spread', 'grim', T('沒接到的那一通', 'The Call That Was Not Made', 'かけられなかった一本'), T(
      '名單縮小了，電話少打了幾通，其中一位是未滿一歲嬰兒的家長。那個孩子後來住進加護病房。\n\n麻疹不會讓你有第二次機會去補那一通電話。接觸者追蹤的困難從來不在找出最可能的人，而在不放掉最容易被漏掉的人。',
      'The list was trimmed and some calls were not made. One of them would have gone to the parent of an infant under one year old. That child later needed intensive care.\n\nMeasles gives no second chance to make the call. The difficulty of contact tracing is never finding the likeliest people. It is not letting go of the ones most easily missed.',
      '名簿は絞られ、いくつかの連絡は行われませんでした。そのうちの一件は、一歳未満の乳児の保護者へのものでした。その子はのちに集中治療を要しました。\n\n麻疹は、かけ損ねた一本をかけ直す機会を与えてくれません。接触者追跡の難しさは、可能性の高い人を見つけることではなく、最も漏れやすい人を手放さないことにあります。'), [fx('contactTracing', -4), fx('trust', -3)]),
    'e.timeout': ending('e.timeout', 'grim', T('潛伏期走完了', 'The Incubation Period Is Over', '潜伏期は終わった'), T(
      '名單在第十三天完成，疫苗在第十四天到位。麻疹的接觸後疫苗接種要在七十二小時內，免疫球蛋白要在六天內；超過這個時間，它們就只是衛教。\n\n第二代病例出現在三個不同的縣市，其中一位是尚未滿一歲、還不能接種的嬰兒。',
      'The list was finished on the thirteenth day and the vaccine was in place on the fourteenth. Post-exposure vaccination for measles must be given within seventy-two hours and immunoglobulin within six days; past that they are health education.\n\nThe second generation of cases appears in three different counties. One of them is an infant under a year old, too young to be vaccinated.',
      '名簿は十三日目に完成し、ワクチンは十四日目に揃いました。麻疹の曝露後のワクチン接種は七十二時間以内、免疫グロブリンは六日以内でなければなりません。それを過ぎれば、ただの保健指導です。\n\n二代目の患者は三つの異なる県市で現れます。そのうち一人は、まだ接種できない一歳未満の乳児でした。'), [fx('measlesControl', -2), fx('trust', -1)]),
  },
  exhibits: {
    'x.timeline': timeline(T('指標個案的時間軸（依公開報導整理）', 'Timeline of the index case (from published reports)', '指標症例の経過（公表報道より）'), [
      [T('3 月 1–4 日', '1–4 March', '3月1〜4日'), T('於泰國旅遊', 'Travelling in Thailand', 'タイを旅行')],
      [T('3 月 17 日', '17 March', '3月17日'), T('搭機前往沖繩（本案關鍵航程）', 'Flies to Okinawa (the flight in question)', '沖縄へ渡航（本件の該当便）')],
      [T('3 月 19 日', '19 March', '3月19日'), T('在當地出疹並住院', 'Rash appears; admitted to hospital there', '現地で発疹し入院')],
      [T('3 月 26 日', '26 March', '3月26日'), T('返臺後經通報為確診', 'Returns to Taiwan and is notified as confirmed', '帰国後、確定例として届出')],
      [T('5 月 7 日前後', 'around 7 May', '5月7日前後'), T('最後接觸者監測期滿，疫情告一段落', 'Monitoring of the last contacts ends; the episode closes', '最後の接触者の観察期間が終了し、一段落')]]),
    'x.r0': doc(T('為什麼麻疹這麼難擋', 'Why measles is so hard to stop', 'なぜ麻疹はこれほど止めにくいのか'), T(
      '基本再生數估計約 12–18，是常見傳染病中最高的一群。\n空氣傳播：病人離開後，病毒仍可在空氣中存留一段時間。\n傳染期始於出疹前四天——那時病人只覺得像感冒。\n潛伏期約 7–21 天，接觸者監測期長。\n\n要阻斷社區傳播，人群免疫力通常需達 95% 左右，且需兩劑。這個門檻高到幾乎不容許任何免疫空隙。',
      'The basic reproduction number is put at about 12–18, among the highest of common infections.\nIt is airborne: the virus can remain in the air after the patient leaves.\nInfectiousness begins four days before the rash, when the patient feels only as if he has a cold.\nIncubation is about 7–21 days, so contacts must be watched for a long time.\n\nInterrupting community transmission generally needs about 95% population immunity, with two doses. The threshold is high enough to leave almost no room for a gap.',
      '基本再生産数は約12〜18と見積もられ、一般的な感染症のなかでも最も高い部類です。\n空気感染し、患者が去った後も一定時間ウイルスが空気中に残りえます。\n感染性は発疹の四日前から始まり、その時期の本人は風邪のようにしか感じません。\n潜伏期は約7〜21日で、接触者の観察期間は長くなります。\n\n地域での伝播を断つには、通常95%程度の集団免疫が必要で、二回接種が前提です。免疫の空白をほとんど許さない高さです。')),
    'x.contacts': table(T('接觸者分層（示意作業表）', 'Stratifying contacts (illustrative worksheet)', '接触者の層別（模式的な作業表）'),
      [T('層級', 'Tier', '層'), T('對象', 'Who', '対象'), T('處置', 'Action', '対応')], [
        [T('高', 'High', '高'), T('同住者、未滿一歲嬰兒、孕婦、免疫低下者、無免疫力的醫護', 'Household members, infants under one, pregnant women, the immunosuppressed, non-immune health workers', '同居者、一歳未満の乳児、妊婦、免疫低下者、免疫のない医療従事者'), T('個別聯繫、評估暴露後預防、必要時工作或活動限制', 'Individual contact, assessment for post-exposure prophylaxis, restriction where indicated', '個別連絡、曝露後予防の検討、必要に応じた就業・活動制限')],
        [T('中', 'Medium', '中'), T('鄰近座位旅客、同診間候診者', 'Passengers in nearby seats, people in the same waiting area', '近接座席の旅客、同じ待合にいた人'), T('個別通知與自主健康監測', 'Individual notification and self-monitoring', '個別通知と健康観察')],
        [T('低', 'Low', '低'), T('同機其他旅客與組員、同時段院內其他區域人員', 'Other passengers and crew, others elsewhere in the facility at the time', 'その他の乗客・乗員、同時間帯に院内の別区域にいた人'), T('簡訊與公開資訊、設置諮詢專線', 'Text message and published information, with a hotline', '短信と公開情報、相談窓口の設置')]],
      T('分層只為配置人力，不代表低風險者可以忽略；任一層出現症狀都必須立即處理。', 'Stratification is for allocating staff, not for ignoring the low-risk; symptoms in any tier are acted on at once.', '層別は人員配分のためであり、低リスクを無視してよいという意味ではない。いずれの層でも症状が出れば直ちに対応する。')),
    'x.who': doc(T('誰需要接種、誰不需要（對外說明）', 'Who needs a dose and who does not (public explanation)', '接種が必要な人・不要な人（対外説明）'), T(
      '一般而言已有免疫力：曾經感染麻疹者；依公費時程完成兩劑含麻疹疫苗者（多數在特定年份之前出生者，因自然感染而具免疫力，實際情形依各國流行史而異）。\n建議評估的對象：醫療照護人員、經常出國者、計畫前往流行地區者、育齡婦女（需注意懷孕禁忌）。\n不建議接種：懷孕中、嚴重免疫低下（活性減毒疫苗禁忌）、未滿六個月嬰兒。\n\n疫情期間搶打會排擠真正需要的人；接種前應先確認自己的免疫狀態。',
      'Generally already immune: those who have had measles; those who completed two doses of a measles-containing vaccine on the national schedule. (People born before certain years are often immune through natural infection; this depends on each country\'s history.)\nWorth assessing: health care workers, frequent travellers, those going to areas with transmission, women of childbearing age, with the usual caution in pregnancy.\nNot for vaccination: pregnancy, severe immunosuppression (live attenuated vaccine is contraindicated), infants under six months.\n\nA rush during an outbreak crowds out those who truly need a dose. Check your own immunity first.',
      '一般に免疫があると考えられる人：麻疹に罹患したことがある人、公費の接種スケジュールで麻疹含有ワクチンを二回完了した人（ある年より前に生まれた人は自然感染で免疫を持つことが多いものの、各国の流行史により異なります）。\n評価を勧める人：医療従事者、頻繁に渡航する人、流行地へ行く予定の人、妊娠可能年齢の女性（妊娠中の禁忌に留意）。\n接種しない人：妊娠中、重度の免疫低下（生ワクチンは禁忌）、生後六か月未満。\n\n流行時の殺到は、本当に必要な人を押しのけます。接種の前に自分の免疫状態を確認してください。')),
    'x.curve': epi(T('本波每週通報病例（示意）', 'Weekly notified cases in this wave (illustrative)', 'この波の週別届出数（模式）'), 'week', '2018-03-18', [
      1, 3, 7, 9, 6, 4, 2, 1, 0, 0], [[1, T('航空器群聚通報', 'Aircraft cluster notified', '航空機集団発生の届出')], [4, T('醫護相關病例', 'Cases among health workers', '医療従事者の症例')]]),
  },
  debrief: {
    history: T(
      '2018 年三月，臺灣一名三十多歲男性自泰國旅遊返臺後，再搭機前往沖繩，在當地出疹住院，返臺後經通報確診麻疹。此一事件引發航空器相關群聚，包含數名機組人員；報導中該航空公司相關病例曾累計至十餘例。接觸者匡列規模由八百餘人擴大至三千餘人，再至四千六百餘人，監測於五月上旬結束。當時全國該波疫情累計數十例，另有醫護人員感染（其中一例曾於暴露後接種疫苗仍發病）。此案突顯：麻疹在出疹前即具傳染力、空氣傳播與極高傳染力、醫療院所與航空器的傳播風險，以及青壯年成人免疫空隙的問題。',
      'In March 2018 a Taiwanese man in his thirties travelled in Thailand, came home, then flew to Okinawa, developed a rash and was admitted there, and was notified as a confirmed case of measles after returning home. An aircraft-associated cluster followed, including several cabin crew; reports put the airline-associated cases in the double digits. Contact tracing grew from some eight hundred people to over three thousand and then past four thousand six hundred, with monitoring ending in early May. The national wave at that time numbered several dozen cases, with infections among health care workers, one of whom fell ill despite post-exposure vaccination. The episode illustrates infectiousness before the rash, airborne spread and very high transmissibility, the risk in health facilities and aircraft, and the immunity gap among young adults.',
      '2018年3月、台湾の三十代男性がタイ旅行から帰国した後、改めて沖縄へ渡航して発疹・入院し、帰国後に麻疹の確定例として届け出られました。これにより航空機関連の集団発生が生じ、複数の客室乗務員も含まれました。報道では同航空会社関連の症例は十数例に達しています。接触者の特定は八百人余りから三千人余り、さらに四千六百人超へと拡大し、観察は五月上旬に終了しました。当時の全国のこの波は数十例で、医療従事者の感染もありました（うち一例は曝露後に接種したものの発病しています）。本件は、発疹前からの感染性、空気感染と極めて高い伝播力、医療機関と航空機での伝播リスク、そして若年成人の免疫の空白を示しました。'),
    lessons: [
      T('麻疹在出疹前四天就有傳染力，接觸者匡列必須回溯到病人自己都還不知道的那幾天。', 'Measles is infectious four days before the rash, so tracing must reach back into days the patient did not know about.', '麻疹は発疹の四日前から感染性があり、接触者の特定は本人も気づいていなかった日まで遡らねばなりません。'),
      T('航空器與醫療院所是麻疹的高風險場域；醫護免疫狀態應事先掌握，而非事後補查。', 'Aircraft and health facilities are high-risk settings. Staff immunity should be known in advance, not chased afterwards.', '航空機と医療機関はリスクの高い場です。職員の免疫状態は事後に追うのではなく、事前に把握しておくべきです。'),
      T('疫情期間的疫苗需求暴增會排擠高風險族群，風險溝通要明確回答「誰不需要打」。', 'A surge in demand crowds out those at real risk; risk communication must say plainly who does not need a dose.', '流行時の需要急増は真に必要な人を押しのけます。リスクコミュニケーションは「接種が不要な人」を明示すべきです。'),
    ],
    sources: ['衛生福利部疾病管制署：2018 年麻疹疫情與接觸者追蹤相關新聞稿與疫情週報', 'WHO. Measles vaccines: WHO position paper, 2017', 'Guerra FM et al. The basic reproduction number (R0) of measles: a systematic review. Lancet Infect Dis , 2017', 'CDC (US). Measles: transmission and post-exposure prophylaxis guidance'],
    dramatized: T(
      '玩家角色、對話、分層作業表與每週曲線為創作或示意；病例數與接觸者規模依當時公開報導，不同時點的數字不同，文中已標示為「擴大至」的過程。結局中「嬰兒住進加護病房」為虛構情節，用以呈現漏列接觸者的後果，並非真實事件。',
      'The player, the dialogue, the stratification worksheet and the weekly curve are invented or illustrative. Case and contact numbers follow contemporary reporting and changed over time, which the text presents as a growing figure. The infant in intensive care in one ending is fictional, used to show the consequence of a missed contact, and did not occur.',
      'プレイヤー、会話、層別の作業表、週別曲線は創作または模式です。症例数と接触者数は当時の公表報道によりますが時点ごとに異なるため、本文では拡大の過程として示しています。結末の「乳児が集中治療を要した」は、接触者の漏れがもたらす結果を示すための創作であり、実際の出来事ではありません。'),
  },
};
