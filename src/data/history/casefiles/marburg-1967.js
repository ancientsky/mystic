// Marburg / Frankfurt / Belgrade, August 1967: a new disease among laboratory workers.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, doc, table, map, timeline } from '../dsl.js';

export default {
  id: 'cf.marburg-1967', kind: 'historical', structure: 'deduction',
  era: { year: 1967, place: T('西德馬堡', 'Marburg, West Germany', '西ドイツ・マールブルク'), lat: 50.8, lon: 8.77 },
  title: T('四號病房', 'The Isolation Ward', '隔離病棟'),
  subtitle: T('馬堡病毒的初次現身', 'The first appearance of Marburg virus', 'マールブルグウイルスとの最初の遭遇'),
  teaser: T(
    '一座安靜的大學城，三名疫苗工廠員工同時高燒。先懷疑是痢疾，再懷疑是傷寒。然後，他們開始出血。',
    'A quiet university town. Three vaccine workers develop high fever at the same time. First it looks like dysentery, then typhoid. Then they start to bleed.',
    '静かな大学町で、ワクチン工場の従業員三人が同時に高熱を出しました。はじめは赤痢、次に腸チフスが疑われます。やがて、出血が始まりました。'),
  pov: T('馬堡大學醫院的傳染病醫師，兼院內調查負責人', 'Infectious-disease physician at Marburg University Hospital, in charge of the investigation', 'マールブルク大学病院の感染症医で、調査の責任者'),
  difficulty: 4, minutes: 12, tags: ['marburg', 'filovirus', 'laboratory', 'zoonosis', 'ipc'],
  vars: { ipc: 0, network: 0 },
  start: 'n.ward',
  nodes: {
    'n.ward': scene(T(
      '1967 年 8 月中旬。三位病人都在鎮外的疫苗廠工作：高燒、劇烈頭痛、水瀉、結膜充血。第五天起皮疹，第七天，抽血的針孔止不住血。\n\n你翻遍教科書。黃熱病？他們沒離開過黑森邦。',
      'Mid-August 1967. The three patients all work at the vaccine plant outside town. High fever, violent headache, watery diarrhoea, reddened eyes. A rash on day five. On day seven the needle punctures will not stop bleeding.\n\nYou search the textbooks. Yellow fever? None of them has left Hesse.',
      '1967年8月中旬。患者は三人とも町外れのワクチン工場で働いています。高熱、激しい頭痛、水様性下痢、結膜充血。五日目に発疹が出て、七日目には採血した針の穴から血が止まらなくなりました。\n\n教科書をめくります。黄熱でしょうか。しかし、誰もヘッセン州を出ていません。'),
    [
      pick('isolate', 'n.line', T('先隔離：手套、口罩、隔離衣，減少抽血', 'Isolate first: gloves, masks, gowns, and fewer blood draws', 'まず隔離する。手袋、マスク、ガウンを徹底し、採血を減らす'), { add: { ipc: 2 } }),
      pick('diagnose', 'n.line', T('先找診斷：抽更多檢體送細菌室', 'Diagnosis first: draw more samples for bacteriology', 'まず診断をつける。検体を増やして細菌検査室へ送る'), { hint: T('每一管血，都要有人去抽', 'Somebody has to draw every tube', '採血のたびに、誰かが針を持ちます') }),
    ], { mood: 'crisis' }),
    'n.line': scene(T(
      '一週內病人增加到十幾名。你要求護理長停下所有推測，先做一件最古老的事：列名單。姓名、工作站、最後一次碰到什麼。',
      'Within a week there are more than a dozen. You ask the ward sister to stop guessing and do the oldest thing in the book: make a list. Name, work station, what they last touched.',
      '一週間で患者は十数人に増えました。あなたは看護師長に、推測をやめて最も古典的な作業を頼みます。一覧表を作ること。氏名、持ち場、最後に触れたもの。'),
    go('d.line'), { mood: 'tension', show: ['x.line'] }),
    'd.line': deduce('single', T('看線列表，最可疑的共同暴露是什麼？', 'Read the line list. What is the most suspicious common exposure?', '症例一覧を見てください。最も疑わしい共通の曝露は何でしょうか。'), [
      ['canteen', '員工餐廳的食物', 'Food in the staff canteen', '社員食堂の食事'],
      ['tissue', '猴子的血液、臟器或細胞培養', 'Blood, organs or cell cultures from the monkeys', 'サルの血液、臓器、または培養細胞'],
      ['cage', '與活猴同處一室', 'Being in the same room as live monkeys', '生きたサルと同じ部屋にいたこと'],
      ['town', '社區中的流行', 'Something circulating in town', '町での流行'],
    ], 'tissue', T(
      '同樣吃餐廳、同樣住在城裡的行政人員沒有生病；只負責餵食與清潔、沒有碰血與臟器的飼養員，也沒有。病人都在解剖台與培養瓶旁。這指向血液與組織接觸，而不是空氣。',
      'Clerks who ate in the same canteen and lived in the same town are well. So are the keepers who only fed the animals and touched no blood or organs. The sick worked at the dissecting table and the culture flasks. That points to contact with blood and tissue, not to the air.',
      '同じ食堂を使い同じ町に住む事務員は発病していません。餌やりと清掃だけで血液や臓器に触れない飼育員も無事です。患者がいたのは解剖台と培養瓶のそばでした。空気ではなく、血液・組織との接触が疑われます。'), 'n.phone'),
    'n.phone': scene(T(
      '電話響了。法蘭克福一家血清研究所也有員工出現同樣症狀。你忽然想到：如果是動物，牠們是從哪裡來的？還去了哪裡？\n\n廠方請你「暫時不要對外聲張」，因為小兒麻痺疫苗的供應全靠這些猴子的腎臟細胞。',
      'The telephone rings. A serum institute in Frankfurt has staff with the same illness. A thought strikes you. If it is the animals, where did they come from, and where else did they go?\n\nThe company asks you to keep this quiet for now. The polio vaccine supply depends on kidney cells from these monkeys.',
      '電話が鳴ります。フランクフルトの血清研究所でも、同じ症状の職員が出ています。ふと考えます。原因が動物なら、どこから来たのか。そして、ほかにどこへ送られたのか。\n\n工場側は「当面は公にしないでほしい」と言います。ポリオワクチンの供給が、このサルの腎臓細胞にかかっているからです。'),
    [
      pick('trace', 'n.trace', T('要求出貨單，並主動通知所有收到同批猴子的機構', 'Demand the shipping papers and warn every institution that received the same animals', '出荷伝票を求め、同じサルを受け取った全施設に知らせる'), { add: { network: 2 } }),
      pick('quiet', 'n.staff', T('先配合廠方，專心照顧自己的病人', 'Go along with the company and concentrate on your own patients', 'まず工場側に合わせ、自分の患者に専念する')),
    ], { mood: 'tension' }),
    'n.trace': scene(T(
      '出貨單上寫著：烏干達，非洲綠猴，數百隻，分批經倫敦轉運。收貨地有三個：馬堡、法蘭克福，還有貝爾格勒。\n\n你接通貝爾格勒。那邊沉默了一會兒，說：「我們有一位獸醫病了。昨天，他太太也發燒了。」',
      'The papers say: Uganda, African green monkeys, several hundred, shipped in batches by way of London. There are three consignees: Marburg, Frankfurt and Belgrade.\n\nYou get through to Belgrade. There is a silence, and then: "We have a veterinarian who is ill. Yesterday his wife developed a fever."',
      '伝票にはこうあります。ウガンダ産アフリカミドリザル数百頭、ロンドン経由で分割輸送。届け先は三か所。マールブルク、フランクフルト、そしてベオグラード。\n\nベオグラードに電話がつながります。しばらくの沈黙のあと、「こちらの獣医が一人、病気です。昨日、奥さんも熱を出しました」'),
    go('d.triad'), { mood: 'crisis', show: ['x.map'] }),
    'd.triad': deduce('single', T('三個城市、同一批動物、獸醫的太太。最後這一點告訴你什麼？', 'Three cities, one source of animals, and the veterinarian\'s wife. What does that last detail tell you?', '三つの都市、同じ供給元の動物、そして獣医の妻。最後の点は何を示しているでしょうか。'), [
      ['lab', '她一定也在實驗室工作', 'She must also have worked in the laboratory', '妻も研究所で働いていたに違いない'],
      ['p2p', '密切照護可以造成人傳人，但並非在社區中大量擴散', 'Close care can pass it from person to person, though it is not spreading freely in the community', '密接な看護によりヒトからヒトへ感染しうるが、地域で広く拡大しているわけではない'],
      ['air', '它像流感一樣經空氣傳播', 'It spreads through the air like influenza', 'インフルエンザのように空気を介して広がる'],
    ], 'p2p', T(
      '二代病例都是照顧者、抽血者或解剖人員。這對防護是好消息：切斷血液與體液的接觸，就能切斷傳播鏈。對每天抽血的醫護，則是迫切的警告。',
      'Secondary cases are carers, people who drew blood, people at autopsies. For control this is good news: stop the contact with blood and body fluids and the chain stops. For staff drawing blood every day it is an urgent warning.',
      '二次感染者は、看護をした人、採血をした人、解剖に関わった人でした。対策の面では朗報です。血液・体液との接触を断てば、伝播の鎖は断てます。一方、毎日採血する職員にとっては切迫した警告です。'), 'n.staff', { wrongTo: 'n.airborne' }),
    'n.airborne': scene(T(
      '你把病房當成空氣傳播來處理：關窗、換氣、全院戴上口罩，抽血照舊。\n\n三天後，一位沒有進過病房、卻在檢驗室處理血液檢體的技術員發病。你看著他的工作紀錄，發現自己把力氣花在走廊上，而傳播發生在試管裡。',
      'You treat the ward as though the disease were airborne: windows shut, ventilation changed, masks throughout the hospital, blood draws as before.\n\nThree days later a technician who never entered the ward, but who handled blood specimens in the laboratory, falls ill. Reading his work record you see that the effort went into the corridors while the transmission was in the tubes.',
      '病棟を空気感染として扱います。窓を閉め、換気を変え、院内全体でマスクを着け、採血は従来どおり。\n\n三日後、病棟に入ったことのない、検査室で血液検体を扱っていた技師が発病します。その作業記録を見て、力を廊下に注いでいた間に、伝播は試験管の中で起きていたと気づきます。'),
    go('n.staff', T('回到病房', 'Go back to the ward', '病棟へ戻る'), { add: { ipc: -3 } }), { mood: 'crisis' }),
    'n.staff': scene(T(
      '凌晨兩點，一位年輕住院醫師來敲你的門。他舉起手套，食指上有一個小孔。「剛才，」他說，「替七號床抽血的時候。」\n\n他二十八歲。沒有人知道該給他什麼藥。',
      'At two in the morning a young house physician knocks on your door. He holds up a glove. There is a small hole over the index finger. "Just now," he says. "Taking blood from bed seven."\n\nHe is twenty-eight. Nobody knows what to give him.',
      '午前二時、若い研修医があなたの部屋をノックします。差し出した手袋の人差し指に、小さな穴が空いていました。「ついさっき、七番ベッドの採血で」\n\n彼は二十八歳。何を投与すればよいのか、誰にも分かりません。'),
    [
      pick('watch', 'n.virus', T('立即隔離觀察，並把全院抽血減到最少、改由固定小組執行', 'Isolate and observe him, and cut blood draws across the ward to a minimum with a dedicated team', '直ちに隔離して経過を観察し、採血を最小限にして専任チームに任せる'), { add: { ipc: 2 } }),
      pick('reassure', 'n.home', T('請他先回去休息，有發燒再說', 'Send him home to rest and ask him to report any fever', '帰宅して休むように言い、熱が出たら連絡してもらう')),
    ], { mood: 'crisis' }),
    'n.home': scene(T(
      '他回到租屋處，沒有告訴任何人。第六天開始頭痛，他以為是值班太累。第七天，未婚妻替他擦汗、餵湯，然後打電話到醫院來。\n\n名單上多了兩個名字：一位病人，一位需要追蹤二十一天的接觸者。',
      'He goes back to his lodgings and tells nobody. On the sixth day his head aches and he blames the night shifts. On the seventh his fiancée wipes his face, feeds him soup and telephones the hospital.\n\nTwo names join your list: one patient, and one contact to be followed for twenty-one days.',
      '彼は下宿に戻り、誰にも話しませんでした。六日目に頭痛が始まりますが、当直の疲れだと思います。七日目、婚約者が汗を拭き、スープを飲ませ、病院に電話をかけてきました。\n\n名簿に二人が加わります。患者が一人、そして二十一日間の追跡が必要な接触者が一人。'),
    go('n.virus', T('去接他回來', 'Go and bring him in', '迎えに行く'), { add: { ipc: -2 } }), { mood: 'crisis' }),
    'n.virus': scene(T(
      '細菌培養全部陰性。天竺鼠接種病人血液後也發燒，血液又能傳給下一隻。病原體比細菌小，而且所有已知病毒的抗血清都對它沒有反應。\n\n接下來要由誰來找它？',
      'Every bacterial culture is negative. Guinea pigs given patients\' blood run a fever, and their blood passes it on. It is smaller than a bacterium, and no antiserum to any known virus recognises it.\n\nWho should go looking for it?',
      '細菌培養はすべて陰性です。患者の血液を接種したモルモットは発熱し、その血液は次の個体にも病気を移します。細菌より小さく、既知のどのウイルスの抗血清にも反応しません。\n\n次に、誰がこれを探すべきでしょうか。'),
    [
      pick('share', 'n.wait', T('把處理過的檢體分送具備相應能力的實驗室，共享所有結果', 'Share secured specimens with laboratories equipped for this, and pool every result', '安全に処理した検体を対応できる研究機関に分け、結果をすべて共有する'), { add: { network: 2 } }),
      pick('alone', 'n.wait', T('在本院實驗室自己完成，避免爭議', 'Finish it in your own laboratory and avoid disputes', '争いを避け、自分の研究室だけで完成させる')),
    ], { mood: 'tension' }),
    'n.wait': scene(T(
      '你決定先做不需要病毒名稱也能做的事。還有四十多位員工接觸過同批動物，倖存的猴子還在籠子裡。',
      'You turn to what can be done without a name for the virus. More than forty other staff have handled the same consignments, and the surviving monkeys are still in their cages.',
      'ウイルスの名前が分からなくてもできることから始めます。同じ荷のサルに触れた職員はほかに四十人以上おり、生き残ったサルはまだ檻の中です。'),
    go('d.order'), { mood: 'tension' }),
    'd.order': deduce('multi', T('病原體未知時，現在就該做哪些？（可複選）', 'With the agent still unknown, what should be done now? (Select all that apply)', '病原体が不明のまま、今すぐ行うべきことはどれでしょうか（複数選択）。'), [
      ['stop', '停用並安全處置同批動物與其組織', 'Stop using the consignments and dispose of animals and tissue safely', '同じ荷の動物と組織の使用を止め、安全に処分する'],
      ['follow', '追蹤所有暴露員工的體溫', 'Follow the temperature of every exposed worker', '曝露した全職員の体温を追跡する'],
      ['name', '等病毒命名後再採取措施', 'Wait until the virus has a name', 'ウイルスに名前がつくまで待つ'],
      ['ppe', '檢討處理靈長類組織的防護流程', 'Revise protection for handling primate tissue', '霊長類組織を扱う際の防護手順を見直す'],
    ], ['stop', 'follow', 'ppe'], T(
      '控制措施依據的是傳播途徑，不是分類學。1967 年的醫護正是在不知道病原體的情況下，用基本隔離讓疫情停了下來。',
      'Control rests on the route of transmission, not on taxonomy. In 1967 staff halted the outbreak with basic barrier nursing before anyone knew what it was.',
      '対策の根拠は感染経路であって、分類学ではありません。1967年の医療者も、病原体が分からないまま、基本的な隔離看護によって流行を止めました。'), 'n.november'),
    'n.november': scene(T(
      '十一月，電子顯微鏡的螢幕上出現一種從未見過的東西：細長、彎曲，有的像一根絲，有的捲成一個問號。\n\n你終於看見它了。距第一位病人入院，已經三個月。',
      'In November something nobody has seen before appears on the screen of the electron microscope: long, bent, some like threads, some curled into a question mark.\n\nThere it is at last. Three months have passed since the first patient came in.',
      '十一月、電子顕微鏡の画面に、誰も見たことのないものが現れました。細長く曲がり、糸のようなものもあれば、疑問符のように丸まったものもあります。\n\nついに姿を見ました。最初の患者が入院してから、三か月がたっていました。'),
    [
      pick('a', 'e.contained', T('清點損失', 'Count the losses', '被害を数える'), { requires: [gte('ipc', 2), gte('network', 2)] }),
      pick('b', 'e.ward', T('清點損失', 'Count the losses', '被害を数える'), { requires: [lt('ipc', 2)] }),
      pick('c', 'e.belgrade', T('清點損失', 'Count the losses', '被害を数える'), { requires: [gte('ipc', 2), lt('network', 2)] }),
    ], { mood: 'elegy', show: ['x.timeline'] }),
    'e.contained': ending('e.contained', 'bittersweet', T('一個城市的名字', 'The Name of a Town', '町の名前'), T(
      '七個人死了，但沒有第三代病例。你們公開了出貨紀錄與檢體，三國的實驗室寫出同一份描述。病毒以這座城市命名，鎮民並不高興。\n\n那位住院醫師在第十四天量了體溫，正常。他把手套釘在值班室牆上，沒有寫任何字。',
      'Seven people are dead, but there was no third generation. Shipping records and specimens were shared, and laboratories in several countries arrived at one description. The virus is named after the town, which does not please the town.\n\nOn day fourteen the house physician takes his temperature. It is normal. He pins the glove to the wall of the duty room and writes nothing under it.',
      '七人が亡くなりましたが、三次感染は起きませんでした。出荷記録と検体は共有され、各国の研究室が同じ記述にたどり着きます。ウイルスには町の名がつき、住民は喜びませんでした。\n\nあの研修医は十四日目に体温を測りました。平熱です。彼は手袋を当直室の壁に留め、何も書き添えませんでした。'), [fx('labNetwork', 4), fx('hcwProtection', 3)]),
    'e.ward': ending('e.ward', 'grim', T('照顧者', 'The Carers', '看護する人々'), T(
      '病毒找到了，但病房裡多了三張床，躺的是你的同事。所有人都說那是無法預料的事。你知道不是：針孔、手套、換班表，每一個都是你可以早三天決定的。',
      'The virus has been found. There are three more beds in the ward, and your colleagues are in them. Everyone says nobody could have known. You know better: the needles, the gloves, the rota. Each was something you could have settled three days sooner.',
      'ウイルスは見つかりました。しかし病棟にはベッドが三つ増え、そこにいるのは同僚たちです。誰もが予見できなかったと言います。そうではないと、あなたは知っています。針も手袋も勤務表も、三日早く決められたことでした。'), [fx('hcwInfections', 3), fx('trust', -2)]),
    'e.belgrade': ending('e.belgrade', 'pyrrhic', T('遲來的電報', 'A Late Telegram', '遅れた電報'), T(
      '馬堡守住了，你的病房沒有再增加感染。直到九月，你才從期刊的簡訊得知貝爾格勒也有病人。他們花了兩週獨自摸索，走過你早已走過的每一步。\n\n你本來只需要打一通電話。',
      'Marburg holds. There are no more infections on your ward. Only in September do you learn, from a short note in a journal, that Belgrade had patients too. They spent two weeks alone, retracing every step you had already taken.\n\nIt would have cost you one telephone call.',
      'マールブルクは持ちこたえ、病棟での感染も止まりました。九月になって、あなたは学術誌の短報で、ベオグラードにも患者がいたことを知ります。彼らは二週間、あなたがすでに通った道を独りで手探りしていました。\n\n電話を一本かければ済んだことでした。'), [fx('internationalAlertDays', 14), fx('hcwProtection', 2)]),
  },
  exhibits: {
    'x.line': table(T('線列表（節錄，化名重建）', 'Line list (extract, composite)', '症例一覧（抜粋・再構成）'),
      [T('編號', 'No.', '番号'), T('工作內容', 'Work', '作業内容'), T('接觸血液或臟器', 'Contact with blood or organs', '血液・臓器との接触'), T('結果', 'Status', '転帰')], [
        [1, T('猴隻解剖', 'Monkey dissection', 'サルの解剖'), T('有', 'Yes', 'あり'), T('發病', 'Ill', '発病')],
        [2, T('取腎臟', 'Kidney removal', '腎臓の摘出'), T('有', 'Yes', 'あり'), T('發病', 'Ill', '発病')],
        [3, T('細胞培養', 'Cell culture', '細胞培養'), T('有（培養物）', 'Yes (cultures)', 'あり（培養物）'), T('發病', 'Ill', '発病')],
        [4, T('清洗染血玻璃器材', 'Washing blood-stained glassware', '血液の付いたガラス器具の洗浄'), T('有', 'Yes', 'あり'), T('發病', 'Ill', '発病')],
        [5, T('餵食、打掃籠舍', 'Feeding, cage cleaning', '給餌・檻の清掃'), T('無', 'No', 'なし'), T('健康', 'Well', '健康')],
        [6, T('會計，常在員工餐廳用餐', 'Accounts, eats in canteen', '経理、社員食堂を利用'), T('無', 'No', 'なし'), T('健康', 'Well', '健康')],
      ]),
    'x.map': map(T('同一來源的猴隻運往三座城市', 'One source of animals, three cities', '同じ供給元から三都市へ'), [47.5, 14], 1200, [
      [50.8, 8.77, 'case', T('馬堡', 'Marburg', 'マールブルク'), 23], [50.11, 8.68, 'case', T('法蘭克福', 'Frankfurt', 'フランクフルト'), 6], [44.79, 20.45, 'case', T('貝爾格勒', 'Belgrade', 'ベオグラード'), 2],
      [51.47, -0.45, 'site', T('倫敦（轉運）', 'London (transit)', 'ロンドン（中継）')]]),
    'x.timeline': timeline(T('三個月', 'Three months', '三か月'), [
      [T('8 月上旬', 'Early August', '8月上旬'), T('首批員工發病', 'First workers fall ill', '最初の従業員が発病')],
      [T('8 月下旬', 'Late August', '8月下旬'), T('三座城市的關聯確立，動物停用', 'Link between three cities established; animals withdrawn', '三都市の関連が判明、動物の使用を中止')],
      [T('9 月', 'September', '9月'), T('急性期疫情結束', 'Acute outbreak ends', '急性期の流行が終息')],
      [T('11 月', 'November', '11月'), T('病毒以電子顯微鏡確認', 'Virus visualised by electron microscopy', '電子顕微鏡でウイルスを確認')],
      [T('數月後', 'Months later', '数か月後'), T('一名康復者的配偶感染，提示病毒可在精液中持續存在', 'The wife of a convalescent is infected, suggesting persistence in semen', '回復者の配偶者が感染し、精液中での残存が示唆される')]]),
  },
  debrief: {
    history: T(
      '1967 年 8 月，西德馬堡、法蘭克福與南斯拉夫貝爾格勒的實驗室人員在處理烏干達輸入的非洲綠猴後發病。一般文獻記載 31 例、7 死，其中約 25 例為直接暴露，6 例為二代感染（後續血清學研究另增一例）。約三個月後，西格特與斯倫茨卡等人確認了新病毒，這是人類認識的第一種絲狀病毒。九年後，它的近親在札伊爾與蘇丹出現。果蝠後來被確認為其自然宿主。',
      'In August 1967 laboratory workers in Marburg, Frankfurt and Belgrade fell ill after handling African green monkeys imported from Uganda. The usual count is 31 cases and 7 deaths: about 25 direct exposures and 6 secondary infections, with one more recognised later by serology. Some three months on, Siegert, Slenczka and colleagues identified the virus, the first known filovirus. Its relative appeared in Zaire and Sudan nine years later. Fruit bats were eventually shown to be a natural host.',
      '1967年8月、マールブルク、フランクフルト、ベオグラードの研究施設職員が、ウガンダから輸入されたアフリカミドリザルを扱った後に発病しました。一般に31例・死亡7例とされ、約25例が直接曝露、6例が二次感染です（後の血清調査で1例追加）。約三か月後、ジーゲルト、スレンツカらが新しいウイルスを確認しました。人類が知った最初のフィロウイルスです。近縁のウイルスは九年後にザイールとスーダンに現れ、のちにオオコウモリが自然宿主と示されました。'),
    lessons: [
      T('線列表要同時記錄「沒有生病的人」做了什麼，對照才有意義。', 'A line list also needs what the well people did. Without them there is no comparison.', '症例一覧には「発病しなかった人」の行動も必要です。比較の相手がいて初めて意味を持ちます。'),
      T('不明原因出血熱：先按接觸與飛沫防護，減少採血與銳器，再談診斷。', 'For an unexplained haemorrhagic fever, put contact and droplet precautions in place and cut sharps use before pursuing the name.', '原因不明の出血熱では、診断の前に接触・飛沫予防策をとり、採血と鋭利器材の使用を減らします。'),
      T('動物供應鏈橫跨國界，警報也必須如此。', 'Animal supply chains cross borders. Alerts must too.', '動物の供給網は国境を越えます。警報も越えなければなりません。'),
    ],
    sources: ['Siegert R et al. Dtsch Med Wochenschr , 1967', 'Martini GA, Siegert R (eds). Marburg Virus Disease, 1971', 'Slenczka W, Klenk HD. J Infect Dis , 2007', 'WHO: Marburg virus disease fact sheet', 'Towner JS et al. PLoS Pathog , 2009'],
    dramatized: T(
      '線列表為依文獻重建的綜合資料，非真實個案。住院醫師的針扎情節取材自真實的二代感染類型，但人物、對話與廠方要求保密的情節為創作。真實調查中，三地的聯繫在數週內建立。',
      'The line list is a composite, not real records. The needlestick is modelled on documented secondary infections, but the person, the dialogue and the company\'s request for silence are invented. In reality the three sites were linked within weeks.',
      '症例一覧は文献に基づく再構成で、実際の記録ではありません。針刺しの場面は実際の二次感染の類型を参考にしていますが、人物、会話、工場側の口止めは創作です。現実には三都市の関連は数週間のうちに判明しました。'),
  },
};
