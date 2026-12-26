// Philippines 1 — Pagkatapos ng Bagyo / After the Storm.
// A typhoon, a flood, leptospirosis (real, expected) and behind it a fictional rodent-borne virus that also passes
// between people in crowded evacuation centres. The devolved health system at full stretch.
// Fictional: Typhoon Dalisay, the municipality of Santa Rosalia and its island barangays, Tagpuan virus (TGPV).
import { author, C, L, scenario, caseFile, xTable, xEpi } from '../shared-a.js';

const { E, END, MOD, events, id } = author('ph', 'bagyo');

// ---- Act 1: Signal No. 4 -------------------------------------------------------------------------------------------
E('e01', 1, 'lgu', { tags: 'typhoon evacuation', urgent: 1, major: 1 },
  ['四號風球', 'Signal No. 4', 'シグナル４'],
  ['氣象局對比科爾地區發布四號風球。聖羅莎莉亞鎮有四萬人，其中九千人住在海邊與三個離島村。鎮長可以下令強制撤離；去年有人因為怕家裡的豬與摩托車被偷而不肯走。',
    'The weather bureau raises Signal No. 4 over Bicol. Santa Rosalia has forty thousand people, nine thousand of them on the shore and in three island barangays. The mayor can order forced evacuation. Last year some refused to go for fear their pigs and motorcycles would be stolen.',
    '気象庁がビコール地方にシグナル４を出しました。サンタ・ロサリア町の人口は四万人、うち九千人が海沿いと三つの離島の村に住んでいます。町長は強制避難を命じることができます。去年は、豚とバイクを盗まれるのを心配して、避難を拒んだ人がいました。'],
  [C('early', ['提早一天撤離，村巡守隊留守看管財物，牲畜集中到高地', 'Evacuate a day early, leave the barangay watchmen to guard property, and move livestock to high ground', '一日早く避難させ、村の自警団が家財を見張り、家畜は高台に集める'], ['巡守隊長說：豬我顧，人你們帶走', 'The chief watchman says: I mind the pigs, you take the people', '自警団長は言う。豚は私が見る。人は連れていってくれ'], 'trust+.04 m.reach+5 m.coord+3 f.early_evac', { cost: [4, 1] }),
    C('order', ['下令強制撤離', 'Order forced evacuation', '強制避難を命じる'], ['警察一戶一戶敲門', 'The police knock on every door', '警察が一軒ずつ戸をたたく'], 'trust-.02 m.reach+3 m.front+4'),
    C('advise', ['勸導撤離', 'Advise evacuation', '避難を呼びかける'], ['走了六成', 'Six in ten go', '六割が避難した'], 'trust+.01 seed+4')]);

E('e02', 1, 'brgy', { tags: 'evacuation-centre crowding', major: 1 },
  ['有屋頂的籃球場', 'The covered court', '屋根付きのバスケットコート'],
  ['撤離所是各村的有頂籃球場與小學教室。中央村的球場收了一千一百人，廁所四間，水龍頭兩個。村長把籃框下面那一區留給長者，因為那裡不漏雨。',
    'The evacuation centres are each barangay\'s covered basketball court and the classrooms of the elementary school. The court in the central barangay holds eleven hundred people, with four lavatories and two taps. The barangay captain keeps the space under the hoop for the old people, because the roof does not leak there.',
    '避難所は、各村の屋根付きバスケットコートと小学校の教室です。中央の村のコートには千百人が入りました。トイレは四つ、蛇口は二つ。村長は、ゴール下の一角をお年寄りのために空けました。そこは雨漏りしないからです。'],
  [C('zone', ['分區：家庭為單位用塑膠布隔間，另闢發燒者區與哺乳區，加開兩所教堂與一間倉庫', 'Zone it: family bays partitioned with tarpaulin, a fever area and a nursing corner, and two chapels and a warehouse opened as well', '区画する。家族ごとにシートで仕切り、発熱者の区画と授乳の場所を設け、礼拝堂二つと倉庫一つも開ける'], ['神父說，教堂的長椅可以搬開', 'The priest says the pews can be moved', '神父は、長いすは動かしてよいと言った'], 'sim.source+2 trust+.03 m.reach+3 ho.seed-1 f.court_zoned', { cost: [3, 1] }),
    C('wash', ['只增設洗手站與流動廁所', 'Add hand-washing stations and portable lavatories only', '手洗い場と仮設トイレだけ増やす'], ['流動廁所第三天才到', 'The portable lavatories arrive on day three', '仮設トイレが届いたのは三日目'], 'sim.source+1', { cost: [2, 0] }),
    C('asis', ['能遮雨就好', 'A roof is enough', '雨をしのげれば十分とする'], ['一千一百人睡在同一片水泥地上', 'Eleven hundred people sleep on one concrete floor', '千百人が同じコンクリートの床で眠る'], 'seed+20 ho.seed+1')]);

E('e03', 1, 'lgu', { tags: 'devolution budget' },
  ['百分之五', 'Five per cent', '五パーセント'],
  ['地方政府每年提撥一部分收入作為災害基金，其中一塊是快速應變基金；照鎮上會計的理解，要宣布災難狀態後才能動用。鎮衛生官想先買多西環素、淨水錠與檢驗試劑；會計說，宣布之前，一披索都不能動。',
    'A local government sets aside part of its revenue each year as a disaster fund, and part of that is a quick response fund which, as the municipal accountant reads the rules, may be used only once a state of calamity is declared. The municipal health officer wants doxycycline, water purification tablets and test kits now. The accountant says not one peso moves before the declaration.',
    '地方政府は毎年、歳入の一部を災害基金に積み立てます。その一部が即応基金で、町の会計係の理解では、災害状態の宣言後でなければ使えません。町の保健官は、ドキシサイクリン、浄水剤、検査キットを先に買っておきたい考えです。会計係は、宣言の前には一ペソも動かせないと言います。'],
  [C('pre', ['用七成的防災整備額度預先採購', 'Buy ahead from the seventy per cent set aside for preparedness', '事前の備えに充てられる七割の枠から、先に調達する'], ['審計委員會的規則允許，只是很少人這樣用', 'The audit rules allow it. Few people use them this way', '会計検査の規則では認められている。そう使う人が少ないだけだ'], 'sim.care+1 m.reach+3 cred+.02 f.prepositioned', { cost: [5, 0] }),
    C('wait', ['等宣布災難狀態', 'Wait for the declaration', '災害状態の宣言を待つ'], ['宣布要鎮議會開會，議員有三位被困在離島', 'The declaration needs a council session, and three councillors are stuck on the islands', '宣言には町議会の開会が要る。議員三人が離島で足止めされている'], 'seed+8 m.front+3'),
    C('doh', ['向衛生部區域辦公室請求支援', 'Ask the DOH regional office for supplies', '保健省の地方事務所に支援を求める'], ['物資在區域倉庫，颱風後的路斷了', 'The supplies are in the regional warehouse and the road is cut', '物資は地方の倉庫にある。台風で道が切れている'], 'm.coord+3 seed+4')]);

E('e04', 1, 'ndrrmc', { tags: 'typhoon logistics archipelago', urgent: 1 },
  ['登陸', 'Landfall', '上陸'],
  ['達麗賽颱風在凌晨登陸。天亮後，三座橋斷了兩座，手機基地台倒了，三個離島村完全失聯。民防辦公室有一架直升機、兩艘海巡艇，要分給四個省。',
    'Typhoon Dalisay makes landfall before dawn. At daylight two of the three bridges are down, the cell towers are flat, and the three island barangays cannot be reached at all. The Office of Civil Defense has one helicopter and two coast guard boats for four provinces.',
    '台風ダリサイは未明に上陸しました。夜が明けると、三本の橋のうち二本が落ち、携帯電話の基地局は倒れ、三つの離島の村とはまったく連絡が取れません。民間防衛局が使えるのは、ヘリコプター一機と沿岸警備隊の船二隻。それを四つの州で分け合います。'],
  [C('boats', ['徵用漁民的動力小船，由村衛生員帶著衛星電話與急救箱先上島', 'Requisition fishermen\'s motor boats and send barangay health workers ahead with a satellite telephone and a medical kit', '漁師の動力船を借り上げ、村のヘルスワーカーが衛星電話と救急箱を持って先に島へ渡る'], ['船東只收油錢', 'The boat owners take money for fuel and nothing else', '船主が受け取ったのは燃料代だけだった'], 'm.reach+10 sim.ascertain+.05 trust+.03 ho.delay+1 f.island_link', { cost: [3, 1] }),
    C('wait', ['等中央的直升機', 'Wait for the national helicopter', '国のヘリコプターを待つ'], ['排在第三順位，五天後', 'Third in the queue, in five days', '順番は三番目。五日後になる'], 'm.reach-6 seed+10'),
    C('road', ['先搶通主要道路', 'Reopen the main road first', 'まず幹線道路を復旧させる'], ['路通了，島還是島', 'The road reopens. The islands are still islands', '道は通じた。島は島のままだ'], 'm.reach+3 econ+.003', { cost: [4, 0] })]);

E('e05', 1, 'brgy', { tags: 'bhw workforce' },
  ['村衛生員的筆記本', 'The health worker\'s notebook', 'ヘルスワーカーのノート'],
  ['每個村有幾位村衛生員，是領微薄津貼的志工，多數是五十歲以上的婦女，自己的家也淹了。她們知道誰懷孕、誰洗腎、誰家的孩子在發燒。鎮上的監測通報表有四頁，要用英文填。',
    'Each barangay has a few health workers: volunteers on a small honorarium, most of them women over fifty whose own houses have flooded. They know who is pregnant, who needs dialysis and whose child has a fever. The municipal surveillance form runs to four pages and is filled in in English.',
    'どの村にも数人のヘルスワーカーがいます。わずかな手当で働くボランティアで、多くは五十歳を超えた女性です。自分の家も水につかりました。誰が妊娠していて、誰が透析を受けていて、どの家の子が熱を出しているかを知っています。町の監視の報告様式は四ページで、英語で記入します。'],
  [C('simple', ['改成一頁的勾選表與每日簡訊回報，補發津貼並優先修她們的屋頂', 'Replace it with a one-page tick sheet and a daily text message, pay the honoraria now and repair their roofs first', '一ページのチェック表と毎日のメッセージ報告に改め、手当を支給し、彼女たちの屋根を優先して直す'], ['第一天就回了八十七封簡訊', 'Eighty-seven texts come back on the first day', '初日だけで、八十七通のメッセージが返ってきた'], 'sim.ascertain+.1 m.reach+6 m.front-5 trust+.03 ho.intel+1 f.bhw_paid', { cost: [3, 0] }),
    C('form', ['照原表填報', 'Use the existing form', '既存の様式で報告させる'], ['一週後收到十一份', 'Eleven arrive in a week', '一週間で届いたのは十一通'], 'sim.ascertain+.02 m.front+4'),
    C('nurses', ['改派護理師逐村訪視', 'Send nurses round the barangays instead', '代わりに看護師を村ごとに巡回させる'], ['全鎮的公衛護理師是六位', 'The municipality has six public health nurses', '町の公衆衛生看護師は六人だ'], 'sim.ascertain+.04 m.front+8')]);

E('e06', 1, 'lgu', { tags: 'leptospirosis prophylaxis', major: 1 },
  ['涉水的人', 'People who waded', '水の中を歩いた人たち'],
  ['淹水退去前，幾乎每個人都涉過水。鉤端螺旋體病的預防性投藥，衛生部有指引：依暴露程度給多西環素。藥只夠三千人份。誰先？搶修電線的工人、搜救隊、還是在撤離所裡腳上有傷口的孩子？',
    'Before the flood drains nearly everyone has waded through it. For leptospirosis the DOH has guidance on prophylaxis: doxycycline according to exposure. There is enough for three thousand people. Who first: the linemen, the rescue teams, or the children in the evacuation centres with cuts on their feet?',
    '水が引くまでに、ほとんどの人が水の中を歩きました。レプトスピラ症の予防投与には保健省の指針があり、曝露の程度に応じてドキシサイクリンを使います。薬は三千人分しかありません。誰を先にしますか。電線の復旧作業員、救助隊、それとも避難所にいる足に傷のある子どもたちでしょうか。'],
  [C('risk', ['依指引分級：持續涉水的作業人員與有傷口者優先，孕婦與幼兒另依醫囑', 'Tier by the guidance: workers in continuous exposure and anyone with wounds first, with pregnant women and small children managed separately on medical advice', '指針に従って段階を分ける。水の中で作業を続ける人と傷のある人を先にし、妊婦と幼児は別に医師の判断による'], ['村衛生員拿著手電筒，一個一個看腳', 'The health workers go round with torches, looking at feet one by one', 'ヘルスワーカーが懐中電灯を手に、足を一人ずつ見て回る'], 'sim.care+1 trust+.03 cred+.02 m.reach+2 f.lepto_doxy', { cost: [2, 0] }),
    C('all', ['每人發一顆，發完為止', 'One capsule each until they run out', '一人一錠ずつ、なくなるまで配る'], ['公平，而且幾乎沒有效果', 'Fair, and almost useless', '公平だが、効果はほとんどない'], 'trust+.01 sim.theatre+1'),
    C('none', ['等病例出現再治療', 'Treat cases when they appear', '患者が出てから治療する'], ['洗腎機在省立醫院，隔著斷掉的橋', 'The dialysis machines are in the provincial hospital, beyond the fallen bridge', '透析の機械は州立病院にある。落ちた橋の向こうだ'], 'seed+6 trust-.02')]);

// ---- Act 2: Baha / The flood ----------------------------------------------------------------------------------------
E('e07', 2, 'lgu', { tags: 'signal clinical', major: 1 },
  ['不像鉤端螺旋體病', 'Not like leptospirosis', 'レプトスピラ症らしくない'],
  ['颱風後第十二天，鎮衛生所收了十四位發燒、肌肉痠痛的病人。大家都說是鉤端螺旋體病。鎮衛生官注意到三件事：沒有黃疸、三天內就喘不過氣、而且有一家四口同時發病，其中的嬰兒沒有涉過水。',
    'Twelve days after the typhoon the health unit has fourteen patients with fever and aching muscles. Everybody says leptospirosis. The municipal health officer notices three things: no jaundice, breathlessness within three days, and a family of four ill together, including a baby who never touched the floodwater.',
    '台風から十二日目、町の保健所に、発熱と筋肉痛の患者が十四人来ました。誰もがレプトスピラ症だと言います。町の保健官は三つのことに気づきました。黄疸がない。三日以内に息が苦しくなる。そして一家四人が同時に発症し、そのなかの赤ん坊は水に入っていない。'],
  [C('send', ['檢體送熱帶醫學研究所，同時以「不明原因群聚」通報流行病學局', 'Send specimens to RITM and report an unexplained cluster to the Epidemiology Bureau at the same time', '検体を熱帯医学研究所に送り、同時に「原因不明のクラスター」として疫学局に報告する'], ['檢體要搭渡輪、巴士、飛機，冰寶換三次', 'The specimens travel by ferry, bus and aeroplane, with three changes of ice pack', '検体はフェリー、バス、飛行機を乗り継ぐ。保冷剤は三度替える'], 'sim.ascertain+.08 ho.delay+2 ho.intel+2 cred+.02 f.early_send', { cost: [2, 0] }),
    C('lepto', ['依鉤端螺旋體病治療並通報', 'Treat and report as leptospirosis', 'レプトスピラ症として治療し、報告する'], ['抗生素對其中一半的人有效，那一半是真的鉤端螺旋體病', 'The antibiotics work in half of them, the half who really have leptospirosis', '抗菌薬は半分の人に効いた。その半分は、本当にレプトスピラ症だった'], 'seed+15 ho.delay-1 f.lepto_anchor'),
    C('refer', ['全部轉省立醫院', 'Refer them all to the provincial hospital', '全員を州立病院に紹介する'], ['渡輪一天一班', 'One ferry a day', 'フェリーは一日一便'], 'seed+8 sim.care+1 m.front+3')]);

E('e08', 2, 'ritm', { tags: 'lab logistics' },
  ['檢體的旅程', 'The journey of a specimen', '検体の旅'],
  ['熱帶醫學研究所在馬尼拉南方，離聖羅莎莉亞五百公里。區域的次國家實驗室可以做鉤端螺旋體與登革熱，做不了未知病原。研究所提議派一組行動實驗室進駐省會，需要兩週籌備與一台發電機。',
    'RITM stands south of Manila, five hundred kilometres from Santa Rosalia. The regional subnational laboratory can test for leptospirosis and dengue and can do nothing with an unknown agent. RITM proposes a mobile laboratory team in the provincial capital, which needs two weeks to prepare and a generator.',
    '熱帯医学研究所はマニラの南にあり、サンタ・ロサリアから五百キロ離れています。地方のサブナショナル検査室は、レプトスピラ症とデング熱の検査はできますが、未知の病原体には対応できません。研究所は、州都に移動検査チームを置くことを提案しています。準備に二週間、それに発電機が一台要ります。'],
  [C('mobile', ['同意，並請海巡隊每日固定一班船運送檢體', 'Agree, and ask the coast guard for a fixed daily boat for specimens', '同意し、沿岸警備隊に、検体を運ぶ船を毎日一便出してもらう'], ['發電機是向鎮上的碾米廠借的', 'The generator is borrowed from the town rice mill', '発電機は、町の精米所から借りた'], 'sim.ascertain+.1 surv.labnet+1 m.reach+4 ho.intel+1', { cost: [8, 1] }),
    C('courier', ['維持寄送，改善冷鏈', 'Keep sending, with a better cold chain', '送付を続け、保冷を改善する'], ['四天出報告', 'Results in four days', '結果まで四日'], 'sim.ascertain+.04', { cost: [2, 0] }),
    C('clinical', ['不等檢驗，用臨床定義', 'Do not wait for tests: use a clinical definition', '検査を待たず、臨床的な定義で対応する'], ['兩種病混在同一個數字裡', 'Two diseases share one figure', '二つの病気が一つの数字に混ざる'], 'sim.ascertain+.02 cred-.01')]);

E('e09', 2, 'eb', { tags: 'source rodents', major: 1 },
  ['老鼠也在避難', 'The rats are sheltering too', 'ネズミも避難している'],
  ['流行病學局的現場小組確認：一種新的鼠媒病毒。洪水把田鼠趕上高處，也就是撤離所、糧倉與救濟米的倉庫。米袋上有咬痕。更麻煩的是，病人咳嗽嚴重時，照顧者也會被感染。',
    'The Epidemiology Bureau\'s field team confirms a new rodent-borne virus. The flood has driven field rats up to high ground, which is to say the evacuation centres, the granaries and the warehouse of relief rice. There are gnaw marks on the sacks. Worse, when a patient coughs heavily those nursing them are infected too.',
    '疫学局の現地チームが、新しいげっ歯類媒介ウイルスを確認しました。洪水が野ネズミを高い場所へ追い上げました。つまり避難所、穀物倉、救援米の倉庫です。米袋にはかじった跡があります。さらに厄介なことに、患者のせきがひどいと、世話をする人にも感染します。'],
  [C('store', ['救濟物資改放密封桶並架高，撤離所設食物區，併用捕鼠與清掃時灑水戴口罩', 'Move relief goods into sealed drums off the floor, set a food area in each centre, and combine trapping with wet sweeping in masks', '救援物資を密閉容器に移して床から上げ、避難所に食事の区画を設け、ネズミの捕獲と、水をまいてマスクを着けての掃除を組み合わせる'], ['塑膠桶是向魚販公會借的', 'The plastic drums are borrowed from the fish vendors\' association', 'プラスチックの容器は、魚商の組合から借りた'], 'sim.source+2 trust+.02 m.reach+2 ho.seed-1 f.rats_managed', { cost: [4, 1] }),
    C('poison', ['大量投放滅鼠藥', 'Lay rat poison in quantity', '殺そ剤を大量にまく'], ['死老鼠在撤離所的排水溝裡', 'Dead rats lie in the drains of the evacuation centres', '避難所の排水溝に、死んだネズミが転がっている'], 'sim.source+1 trust-.02 p(.3){seed+10}{}', { cost: [2, 0] }),
    C('wait', ['等水退，老鼠自然回田裡', 'Wait for the water to fall and the rats to go back to the fields', '水が引き、ネズミが田に戻るのを待つ'], ['水還要退三週', 'The water has three more weeks to fall', '水が引くまで、あと三週間かかる'], 'seed+20 ho.seed+1')]);

E('e10', 2, 'brgy', { tags: 'caregiving isolation culture', major: 1 },
  ['不會讓家人一個人', 'Nobody is left alone', '家族を一人にはしない'],
  ['撤離所的發燒區沒有人願意去。一位祖母說得很清楚：「我的孫子生病，我就在他旁邊，這不用討論。」住院也一樣：醫院的每張病床旁都有一位家屬，負責餵飯、擦澡、跑藥局。',
    'Nobody will go to the fever area in the evacuation centre. A grandmother states her position: "If my grandson is ill I am beside him. There is nothing to discuss." Hospital is the same: beside every bed is a relative who feeds, washes and runs to the pharmacy.',
    '避難所の発熱者の区画には、誰も行きたがりません。あるおばあさんは、はっきり言います。「孫が病気なら、私はそばにいる。話し合うことじゃない」。入院でも同じです。病院のどのベッドのそばにも家族がいて、食事を食べさせ、体をふき、薬局へ走ります。'],
  [C('watcher', ['每位病人指定一位固定陪病者，教她戴口罩與洗手，並提供餐食', 'Name one fixed companion for each patient, teach her masks and hand washing, and feed her', '患者一人につき付き添いを一人に決め、マスクと手洗いを教え、食事を出す'], ['祖母學得比護理系學生還快', 'The grandmothers learn faster than the nursing students', 'おばあさんたちは、看護学生より覚えが早い'], 'sim.ipc+2 trust+.05 m.reach+4 sim.ascertain+.05 ho.seed-1 f.watcher_plan', { cost: [2, 0] }),
    C('strict', ['發燒者強制單獨隔離', 'Isolate fever cases alone, compulsorily', '発熱者を強制的に一人で隔離する'], ['發燒的人不再說自己發燒', 'People with fever stop saying so', '熱のある人が、熱があると言わなくなる'], 'sim.ascertain-.1 trust-.05 m.reach-5 seed+10'),
    C('home', ['讓發燒者回家', 'Send fever cases home', '発熱者を家に帰す'], ['家裡沒有屋頂', 'Home has no roof', '家には屋根がない'], 'seed+12 trust-.01')]);

E('e11', 2, 'lgu', { tags: 'politics relief' },
  ['救濟米上的名字', 'The name on the relief rice', '救援米に書かれた名前'],
  ['省長的團隊送來五千包救濟米，袋子上印著省長的名字與照片。鎮長與省長屬於不同陣營。鎮長的幕僚想重新分裝；村長們只想知道，今天下午到底發不發。',
    'The governor\'s people deliver five thousand packs of relief rice with the governor\'s name and photograph on the bag. Mayor and governor belong to different camps. The mayor\'s staff want to repack. The barangay captains want to know one thing: is it being handed out this afternoon or not?',
    '州知事の陣営から救援米五千袋が届きました。袋には知事の名前と写真が刷ってあります。町長と知事は別の陣営です。町長の側近は詰め替えたい考えです。村長たちが知りたいのは一つだけ。今日の午後、配るのか配らないのか。'],
  [C('give', ['原袋當天發放，並依村衛生員的名冊優先送到離島與行動不便者', 'Hand it out today as it is, with the islands and the housebound first from the health workers\' lists', 'そのまま今日中に配り、ヘルスワーカーの名簿に従って離島と体の不自由な人を優先する'], ['袋子上印誰的臉，煮出來的飯都一樣', 'Whoever\'s face is on the bag, the rice cooks the same', '袋に誰の顔が刷ってあっても、炊いたごはんは同じだ'], 'trust+.04 m.coord+5 m.reach+4'),
    C('repack', ['重新分裝', 'Repack it', '詰め替える'], ['晚了兩天，而且有人拍了影片', 'Two days late, and somebody films it', '二日遅れた。しかも誰かが動画を撮っていた'], 'trust-.04 m.coord-6 info+.03'),
    C('allies', ['先發給支持自己的村', 'Give it first to friendly barangays', '自分を支持する村から先に配る'], ['其他村的村衛生員不再回簡訊', 'Health workers in the other barangays stop texting back', 'ほかの村のヘルスワーカーが、メッセージに返信しなくなった'], 'trust-.05 m.reach-8 sim.ascertain-.06')]);

E('e12', 2, 'chd', { tags: 'devolution referral hospital' },
  ['省立醫院的六台呼吸器', 'Six ventilators in the provincial hospital', '州立病院の人工呼吸器六台'],
  ['鎮衛生所歸鎮長，省立醫院歸省長，區域醫學中心歸衛生部。重症病人需要呼吸器：省立醫院六台，區域醫學中心二十二台，在六小時車程外。三個層級的轉診，要三個人的簽名。',
    'The health unit answers to the mayor, the provincial hospital to the governor, and the regional medical centre to the DOH. Severe cases need ventilators: the provincial hospital has six, the regional centre twenty-two, six hours away by road. Referral through three tiers needs three signatures.',
    '町の保健所は町長、州立病院は州知事、地方医療センターは保健省の管轄です。重症者には人工呼吸器が要ります。州立病院に六台、地方医療センターに二十二台。センターまでは車で六時間です。三つの階層をまたぐ紹介には、三人の署名が必要です。'],
  [C('network', ['啟動省級醫療照護網絡的單一轉診中心，一通電話、一張表', 'Activate one referral centre under the province-wide health system: one telephone call and one form', '州単位の保健医療ネットワークのもとで紹介センターを一本化する。電話一本、様式一枚'], ['轉診中心設在省衛生辦公室的走廊，有三支手機', 'The centre sits in a corridor of the provincial health office with three mobile telephones', '紹介センターは州保健局の廊下に置かれ、携帯電話が三台ある'], 'sim.care+2 m.coord+8 m.front-3 trust+.02', { cost: [5, 2] }),
    C('doh', ['由衛生部區域辦公室直接指揮', 'Have the DOH regional office take direct charge', '保健省の地方事務所が直接指揮する'], ['省長說這是越權', 'The governor calls it overreach', '知事は、権限の逸脱だと言う'], 'sim.care+1 m.coord-5'),
    C('asis', ['照現行轉診', 'Refer as at present', '現行の手順で紹介する'], ['第三個簽名的人在開會', 'The third signatory is in a meeting', '三人目の署名者は会議中だ'], 'm.front+6 seed+5')]);

E('e13', 2, 'doh', { tags: 'comms rumour faith' },
  ['「水的詛咒」', '"The curse in the water"', '「水の呪い」'],
  ['社群上流傳：這種病是洪水帶來的詛咒，喝聖水可以治。也有人說是救濟米有毒。有民俗治療者在撤離所替人推拿。教區神父主動來問：主日彌撒有三千人，我可以幫你們說什麼？',
    'Online it is said that the illness is a curse the flood brought and that holy water cures it. Others say the relief rice is poisoned. A traditional healer is giving massage in the evacuation centre. The parish priest comes of his own accord: three thousand people attend Sunday Mass. What can I say for you?',
    'SNSでは、この病気は洪水がもたらした呪いで、聖水を飲めば治る、という話が流れています。救援米に毒が入っているという話もあります。避難所では、伝統的な治療師がマッサージをしています。教区の神父が自分から訪ねてきました。日曜のミサには三千人が来ます。皆さんのために、私から何を伝えましょうか。'],
  [C('pulpit', ['與神父、牧師、伊瑪目及治療者一起準備訊息：三個症狀、去哪裡、米怎麼存', 'Prepare the message with the priest, the pastors, the imam and the healers: three symptoms, where to go, how to store rice', '神父、牧師、イマーム、治療師と一緒に伝える内容を作る。三つの症状、行き先、米の保管のしかた'], ['治療者答應：喘的病人，她會親自帶去衛生所', 'The healer promises that anyone short of breath she will take to the health unit herself', '治療師は約束した。息が苦しい患者は、自分で保健所に連れていく'], 'trust+.05 info-.06 sim.ascertain+.06 m.reach+5 f.faith_allies'),
    C('fact', ['發事實查核圖卡', 'Publish fact-check cards', 'ファクトチェックの画像を出す'], ['基地台還沒修好', 'The cell towers are not yet repaired', '基地局はまだ直っていない'], 'info-.01'),
    C('ban', ['禁止治療者進入撤離所', 'Bar the healers from the centres', '治療師の避難所への立ち入りを禁じる'], ['病人改去治療者的家', 'Patients go to the healer\'s house instead', '患者は、治療師の家へ行くようになる'], 'trust-.04 sim.ascertain-.05 info+.03')]);

// ---- Act 3: Isla / The islands --------------------------------------------------------------------------------------
E('e14', 3, 'iatf', { tags: 'quarantine tiers economy', urgent: 1, major: 1 },
  ['社區隔離的等級', 'The quarantine tier', 'コミュニティ隔離の段階'],
  ['跨部會工作小組要決定比科爾地區的社區隔離等級。最嚴的等級禁止跨鎮移動，檢查哨由軍警把守。這裡的人靠每天的收入過日子：漁民、三輪車夫、市場小販。而重建需要的建材與工人，全都要跨鎮。',
    'The inter-agency task force must set the community quarantine tier for Bicol. The strictest bans movement between municipalities, with checkpoints held by police and soldiers. People here live by the day\'s earnings: fishermen, tricycle drivers, market vendors. And rebuilding needs materials and labour, all of which cross municipal lines.',
    '省庁間タスクフォースが、ビコール地方のコミュニティ隔離の段階を決めます。最も厳しい段階では町をまたぐ移動が禁じられ、検問所に警察と軍が立ちます。ここの人々は、その日の稼ぎで暮らしています。漁師、三輪タクシーの運転手、市場の物売り。そして復旧に必要な資材と人手は、どれも町の境を越えて来ます。'],
  [C('granular', ['採村級的局部管制：只管制有群聚的村，配套發放糧食與現金', 'Use granular controls: restrict only the barangays with clusters, with food and cash alongside', '村単位の限定的な規制にする。クラスターの出た村だけを対象とし、食料と現金の支給を合わせて行う'], ['管制線畫在一條河上，剛好也是村界', 'The line is drawn along a river, which happens to be the barangay boundary', '規制の線は川の上に引かれた。ちょうど村の境でもある'], 'sim.source+1 trust+.03 econ-.004 m.reach+3 ho.seed-1 f.granular', { cost: [12, 2] }),
    C('strict', ['全區最嚴等級四週', 'The strictest tier across the region for four weeks', '地方全体を最も厳しい段階に四週間置く'], ['檢查哨排了四公里的建材卡車', 'Four kilometres of lorries carrying building materials queue at the checkpoint', '検問所に、建築資材のトラックが四キロ並んだ'], 'post:.6:28 econ-.03 trust-.04 fat+.06 m.reach-6 f.hard_lockdown', { cost: [20, 3] }),
    C('none', ['不設管制', 'No restrictions', '規制を設けない'], ['重建很快，病也是', 'Rebuilding is quick. So is the disease', '復旧は早い。病気の広がりも早い'], 'econ+.006 seed+30 ho.seed+1')]);

E('e15', 3, 'brgy', { tags: 'bhert tracing' },
  ['村級應變小組', 'The barangay response team', '村の対応チーム'],
  ['每個村有一個衛生緊急應變小組：一位村幹部、一位巡守員、兩位衛生員。他們要每天探視被隔離的家庭、送飯、量體溫。一組人管三百戶，沒有交通工具，沒有防護裝備，有些人自己也住在撤離所。',
    'Each barangay has a health emergency response team: one official, one watchman and two health workers. Every day they are to visit quarantined households, bring food and take temperatures. One team has three hundred households, no transport and no protective equipment, and some of its members are living in an evacuation centre themselves.',
    'どの村にも保健緊急対応チームがあります。村の役員一人、自警団員一人、ヘルスワーカー二人。隔離中の家庭を毎日訪ね、食事を届け、体温を測ります。一つのチームが受け持つのは三百世帯。移動手段も防護具もなく、自分が避難所で暮らしている人もいます。'],
  [C('equip', ['配發口罩、體溫計、腳踏車與通話費，並把每組負責戶數減半', 'Issue masks, thermometers, bicycles and telephone credit, and halve each team\'s households', 'マスク、体温計、自転車、通話料を配り、一チームの担当世帯を半分にする'], ['腳踏車是鎮上中學的失物招領', 'The bicycles come from the high school\'s lost property', '自転車は、町の高校の落とし物だった'], 'sim.trace+2 sim.quarantine_fix+2 m.front-6 m.reach+5 ho.seed-1', { cost: [4, 0] }),
    C('police', ['由警察協助查核', 'Have the police help with checks', '警察に確認を手伝ってもらう'], ['警察來過的家，隔天沒有人應門', 'At houses the police have visited nobody answers the door next day', '警察が来た家では、翌日、誰も戸口に出てこない'], 'sim.quarantine_fix+1 trust-.03 m.reach-4'),
    C('asis', ['維持現狀', 'Leave it as it is', '現状のままにする'], ['第三週，小組長發燒了', 'In week three the team leader has a fever', '三週目、チームのリーダーが熱を出した'], 'm.front+8 seed+10')]);

E('e16', 3, 'ndrrmc', { tags: 'logistics archipelago second-storm', urgent: 1 },
  ['第二個颱風', 'The second typhoon', '二つ目の台風'],
  ['氣象局說，另一個熱帶低氣壓三天後可能增強並掠過比科爾。撤離所裡已經有病人。再撤一次，要把健康的人和發燒的人擠進同樣的球場；不撤，沿海的臨時棚屋撐不住。',
    'The weather bureau says another tropical depression may strengthen and brush Bicol in three days. The evacuation centres already hold patients. Evacuate again and the well and the feverish go into the same courts. Do not, and the temporary shelters on the shore will not stand.',
    '気象庁によると、別の熱帯低気圧が三日後に発達し、ビコールをかすめるおそれがあります。避難所にはすでに患者がいます。もう一度避難させれば、元気な人と熱のある人を同じコートに詰め込むことになります。避難させなければ、海沿いの仮設の小屋はもちません。'],
  [C('split', ['提前分流：發燒者與陪病者進學校教室，其餘進球場與教堂，並請鄰鎮代收', 'Split in advance: fever cases and their companions into classrooms, everyone else into courts and chapels, and ask neighbouring towns to take some', '先に分ける。発熱者と付き添いは学校の教室へ、ほかの人はコートと礼拝堂へ。隣の町にも受け入れを頼む'], ['鄰鎮的鎮長回覆：送過來，我們有體育館', 'The neighbouring mayor replies: send them, we have a gymnasium', '隣の町長から返事が来た。こちらへどうぞ。体育館があります'], 'sim.source+1 trust+.03 m.coord+5 m.reach+3 ho.seed-1', { cost: [5, 2] }),
    C('same', ['照上次的方式撤離', 'Evacuate as last time', '前回と同じやり方で避難させる'], ['人命優先，這沒有錯', 'Lives first, and that is not wrong', '命が先。それは間違っていない'], 'seed+25 trust+.01'),
    C('stay', ['不撤離', 'Do not evacuate', '避難させない'], ['颱風偏北了。這一次', 'The typhoon veers north. This time', '台風は北にそれた。今回は'], 'p(.5){trust-.08 conf-.05}{trust+.01}')]);

E('e17', 3, 'chd', { tags: 'workforce nurses' },
  ['出國的護理師', 'Nurses who go abroad', '海外へ出る看護師'],
  ['省立醫院有三成護理職缺補不滿，因為受過訓練的護理師多數出國工作。衛生部可以從護理師派駐計畫調人支援，合約是短期的。一位護理長說：她們剛學會我們的病房，就走了。',
    'Thirty per cent of nursing posts at the provincial hospital stand empty, because most trained nurses work abroad. The DOH can send help from its nurse deployment programme on short contracts. A head nurse says: they have just learned our wards when they leave.',
    '州立病院の看護職は三割が欠員です。訓練を受けた看護師の多くが、海外で働いているからです。保健省は看護師派遣プログラムから応援を出せますが、契約は短期です。ある看護師長は言います。うちの病棟に慣れたころには、もういなくなるんです。'],
  [C('deploy', ['調派並延長合約至一年，提供危險津貼與住宿', 'Deploy them, extend contracts to a year, and provide hazard pay and lodging', '派遣し、契約を一年に延ばし、危険手当と宿舎を用意する'], ['宿舍是修好的那一半教師宿舍', 'The lodging is the repaired half of the teachers\' quarters', '宿舎は、修理の済んだ半分の教員住宅だ'], 'sim.care+2 m.front-8 trust+.02', { cost: [9, 1] }),
    C('students', ['動員護理系實習生', 'Mobilise nursing students on placement', '実習中の看護学生を動員する'], ['她們很認真，也很害怕', 'They are conscientious, and frightened', '彼女たちは真剣だ。そして怖がっている'], 'sim.care+1 m.front-2'),
    C('cope', ['由現有人力輪班', 'Roster the existing staff', '今いる職員で勤務を回す'], ['十六小時的班', 'Sixteen-hour shifts', '十六時間の勤務'], 'm.front+10 sim.care-1')]);

E('e18', 3, 'doh', { tags: 'data reporting' },
  ['兩套數字', 'Two sets of numbers', '二組の数字'],
  ['鎮上的每日簡訊統計說累計四百一十例；衛生部的全國系統顯示一百六十例，因為只算實驗室確診，而且有十天的登錄延遲。媒體把兩個數字並排，標題是「誰在說謊」。',
    'The municipality\'s daily text tally says 410 cases. The DOH national system shows 160, because it counts laboratory-confirmed cases only and runs ten days behind. The press prints the figures side by side under the headline "Who is lying?"',
    '町が毎日メッセージで集計している数字では累計四百十人。保健省の全国システムでは百六十人です。検査で確定した人だけを数え、登録が十日遅れているからです。報道は二つの数字を並べ、「うそをついているのは誰か」と見出しをつけました。'],
  [C('both', ['兩個數字都公布，分別標明「疑似」與「確診」及資料截止日', 'Publish both, labelled suspected and confirmed, each with its cut-off date', '二つとも公表し、「疑い」と「確定」の別と、それぞれの集計日を明記する'], ['圖表下面多了一行小字，記者真的讀了', 'There is a line of small print under the chart, and the reporters actually read it', 'グラフの下に小さな一行が加わった。記者は本当にそれを読んだ'], 'trust+.04 cred+.03 info-.04 m.coord+4 ho.intel+1'),
    C('official', ['只承認全國系統的數字', 'Recognise the national system\'s figure only', '全国システムの数字だけを認める'], ['村衛生員覺得自己的簡訊白發了', 'The health workers feel their texts were for nothing', 'ヘルスワーカーは、自分たちのメッセージは無駄だったと感じる'], 'trust-.04 m.reach-5 cred-.03'),
    C('local', ['讓地方自行公布', 'Let local governments publish their own', '地方に独自の公表を任せる'], ['每個鎮的定義都不一樣', 'Every municipality has its own definition', '町ごとに定義が違う'], 'm.coord-4 info+.02')]);

E('e19', 3, 'lgu', { tags: 'cockfight fiesta gatherings' },
  ['主保聖人日', 'The patron saint\'s day', '守護聖人の祝日'],
  ['下週是聖羅莎莉亞的主保聖人慶典。颱風之後，這是全鎮第一件值得期待的事：遊行、樂隊、每戶開門請客。鎮議會有人主張取消；神父說，取消的話，大家會在自己家裡辦，而且更擠。',
    'Next week is the feast of the town\'s patron saint. Since the typhoon it is the first thing anybody has had to look forward to: a procession, bands, every house open with food on the table. Some councillors want it cancelled. The priest says that if it is, people will hold it in their own houses, more crowded still.',
    '来週は、サンタ・ロサリアの守護聖人の祭りです。台風のあと、町の人たちが初めて楽しみにできる行事です。行列、楽隊、どの家も戸を開けて客をもてなします。町議会には中止を求める声があります。神父は言います。中止にすれば、皆それぞれの家でやるでしょう。もっと混み合います。'],
  [C('outdoor', ['照辦但改戶外：遊行拉長路線、彌撒在廣場、請客改成每戶門口擺桌', 'Hold it outdoors: a longer procession route, Mass in the plaza, and tables set at each front door', '開催するが屋外に移す。行列の道のりを延ばし、ミサは広場で行い、もてなしは各家の玄関先に卓を出す'], ['整條街都是桌子。烤乳豬只有一隻，大家輪流切', 'The whole street is tables. There is one roast pig, carved in turns', '通り全体に卓が並ぶ。豚の丸焼きは一頭だけ。順番に切り分ける'], 'trust+.05 fat-.04 seed+6 m.reach+4 f.fiesta_outdoor', { cost: [2, 1] }),
    C('cancel', ['取消', 'Cancel it', '中止する'], ['家家戶戶的客廳都滿了', 'Every living room in town is full', '町じゅうの家の居間が、人でいっぱいになった'], 'trust-.04 seed+15 fat+.03'),
    C('asusual', ['照往年方式', 'Hold it as in other years', '例年どおり行う'], ['教堂裡站了兩千人', 'Two thousand people stand in the church', '教会の中に二千人が立っている'], 'seed+30 trust+.02 ho.seed+1')]);

// ---- Act 4: Dagat / The sea -----------------------------------------------------------------------------------------
E('e20', 4, 'dmw', { tags: 'migrant-workers fishers', major: 1 },
  ['要出海的人', 'Men going to sea', '海に出る人たち'],
  ['颱風毀了漁船與椰子園。鎮上的年輕男性有兩百多人透過仲介應徵外國漁船，多數是台灣的近海與遠洋漁船，下個月陸續從馬尼拉飛高雄，再到東港與前鎮上船。對一個失去屋頂的家庭來說，這是唯一的收入。',
    'The typhoon destroyed the boats and the coconut groves. More than two hundred young men from the town have signed on through agencies for foreign fishing vessels, most of them Taiwanese coastal and distant-water boats. Next month they fly in groups from Manila to Kaohsiung and join ships at Donggang and Qianzhen. For a family without a roof it is the only income there is.',
    '台風は漁船とココナツ畑を壊しました。町の若い男性二百人余りが、仲介業者を通じて外国の漁船に応募しています。多くは台湾の沿岸・遠洋漁船です。来月から順にマニラから高雄へ飛び、東港と前鎮で船に乗ります。屋根を失った家族にとって、ただ一つの収入です。'],
  [C('clear', ['與移工部、仲介業者訂出發前健康確認：免費檢驗、發病者延後出發且保留工作', 'Agree a pre-departure health clearance with the Department of Migrant Workers and the agencies: free tests, and deferral with the job kept for anyone ill', '移住労働者省と仲介業者とで、出発前の健康確認を取り決める。検査は無料とし、発症した人は出発を延ばして、仕事は確保する'], ['「保留工作」那一條，仲介談了三次才同意', 'The agencies agree to "the job kept" at the third meeting', '「仕事は確保する」の一項に、仲介業者は三度目の話し合いでようやく同意した'], 'ho.seed-2 ho.intel+2 trust+.04 m.share+8 f.crew_cleared', { cost: [4, 2] }),
    C('cert', ['要求自費健檢證明', 'Require a medical certificate at their own expense', '自費での健康診断書を求める'], ['證明在馬尼拉的小診所買得到', 'Certificates can be bought at small clinics in Manila', '診断書は、マニラの小さな診療所で買える'], 'sim.theatre+1 trust-.02 ho.intel-1'),
    C('none', ['出國就業不在防疫範圍', 'Overseas employment is not a disease-control matter', '海外就労は感染対策の対象外とする'], ['發燒的人吃了退燒藥上飛機，因為仲介費已經借了', 'Men with fever take tablets and board, because the placement fee is already borrowed', '熱のある人が解熱剤を飲んで飛行機に乗る。仲介料は、もう借金して払ってある'], 'ho.seed+2 ho.intel-2 f.crew_blind')]);

E('e21', 4, 'boq', { tags: 'airport seaport' },
  ['檢疫局的表格', 'The quarantine bureau\'s form', '検疫局の様式'],
  ['檢疫局在機場收健康聲明卡。對這個潛伏期長達三週的病，出境時的體溫沒有太大意義。真正有用的是名單：誰來自疫區、搭哪一班、上哪一艘船。',
    'The Bureau of Quarantine collects health declarations at the airport. For a disease with an incubation period of up to three weeks a temperature at departure means little. What would help is a list: who comes from the affected area, on which flight, to which vessel.',
    '検疫局は空港で健康申告書を集めています。潜伏期間が三週間に及ぶこの病気では、出国時の体温にあまり意味はありません。本当に役立つのは名簿です。誰が流行地から来て、どの便に乗り、どの船に乗るのか。'],
  [C('manifest', ['建立疫區出境船員名冊，經國際衛生條例窗口提供目的地，並直接聯繫馬尼拉經濟文化辦事處與台灣疾管署', 'Compile a list of departing crew from the affected area, pass it to destinations through the IHR focal point, and contact the representative office and Taiwan CDC directly', '流行地から出国する船員の名簿を作り、国際保健規則の窓口を通じて渡航先に提供し、代表事務所と台湾の疾病管制署にも直接連絡する'], ['名冊的最後一欄是「船名」，這一欄最有用', 'The last column is "vessel", and it is the most useful one', '名簿の最後の欄は「船名」だ。いちばん役に立つ欄だった'], 'm.share+14 ho.intel+4 ho.delay+2 sol+.03 f.crew_list', { cost: [2, 1] }),
    C('thermal', ['加強出境體溫篩檢', 'Step up exit temperature screening', '出国時の体温スクリーニングを強める'], ['看得見的措施', 'A measure that can be seen', '目に見える対策'], 'sim.theatre+1 ho.intel+1', { cost: [2, 0] }),
    C('card', ['照常收健康聲明卡', 'Collect declarations as usual', '通常どおり健康申告書を集める'], ['卡片堆在倉庫', 'The cards pile up in a storeroom', '申告書は倉庫に積まれていく'], 'ho.intel-1')]);

E('e22', 4, 'dmw', { tags: 'workers rights ship', major: 1 },
  ['船上的三十天', 'Thirty days aboard', '船の上の三十日'],
  ['遠洋漁船一出海就是幾個月，船員艙十二個人睡三坪。如果有人在海上發病，離最近的港口可能要五天。船東協會願意談，條件是不要讓整艘船被扣在港裡。',
    'A distant-water boat is at sea for months, with twelve men sleeping in ten square metres. If somebody falls ill out there the nearest port may be five days off. The owners\' association will talk, provided whole vessels are not detained in port.',
    '遠洋漁船は、一度出れば数か月は戻りません。船員室では十二人が十平方メートルに寝ます。沖で誰かが発症すれば、最寄りの港まで五日かかることもあります。船主の団体は話し合いに応じる構えです。条件は、船ごと港に留め置かれないこと。'],
  [C('protocol', ['與台灣方面及船東協商共同規範：出海前岸上觀察十四天、船上通報義務、發病不扣薪不遣返', 'Negotiate a shared protocol with the Taiwanese side and the owners: fourteen days of observation ashore before sailing, a duty to report from sea, and no docked wages or repatriation for illness', '台湾側と船主とで共通の取り決めを協議する。出港前に陸上で十四日間観察し、船からの報告を義務とし、発症しても賃金を引かず、送還もしない'], ['岸上觀察的宿舍，是東港一間漁會的活動中心', 'The observation lodging is a fishermen\'s association hall in Donggang', '陸上観察の宿舎は、東港の漁業組合の集会所だ'], 'ho.seed-2 ho.delay+2 ho.intel+2 m.share+10 trust+.03 f.ship_protocol', { cost: [3, 3] }),
    C('advise', ['發船員健康手冊', 'Issue a health booklet for crew', '船員向けの健康手帳を配る'], ['手冊是英文的。船上通用的是他加祿語、印尼語和手勢', 'The booklet is in English. On board they use Tagalog, Indonesian and gestures', '手帳は英語だ。船で通じるのはタガログ語とインドネシア語と身ぶりである'], 'ho.intel+1'),
    C('owners', ['交由船東自行處理', 'Leave it to the owners', '船主の対応に任せる'], ['發病的人被留在船艙裡', 'The sick man is left in the cabin', '発症した人は、船員室に残された'], 'ho.seed+1 ho.var+1 trust-.03')]);

E('e23', 4, 'doh', { tags: 'international ihr science' },
  ['給世界的資料', 'Data for the world', '世界に渡すデータ'],
  ['熱帶醫學研究所完成了病毒定序。有國外團隊想合作發表，條件是他們當第一作者。衛生部內有人主張先留著，等本國研究者寫完論文；也有人說，鄰國現在就需要檢驗方法。',
    'RITM has sequenced the virus. A foreign group offers a joint paper with themselves as first authors. Some in the DOH want the data kept until Filipino researchers have written it up. Others say the neighbours need the assay now.',
    '熱帯医学研究所がウイルスの配列を決定しました。海外の研究チームが共同発表を持ちかけています。条件は、自分たちが筆頭著者になること。保健省には、国内の研究者が論文を書き終えるまで手元に置くべきだという意見があります。近隣の国は今すぐ検査法を必要としている、という意見もあります。'],
  [C('share', ['序列與檢驗方法立即公開，並在公開資料庫註明本國團隊為來源', 'Release sequence and assay at once, with the national team credited as the source in the public database', '配列と検査法を直ちに公開し、公共データベースに自国チームを提供元として明記する'], ['第一個下載的是高雄的一間實驗室', 'The first download is by a laboratory in Kaohsiung', '最初にダウンロードしたのは、高雄の検査室だった'], 'm.share+15 ho.intel+4 cred+.04 sol+.04 f.assay_shared'),
    C('partner', ['接受合作條件', 'Accept the joint paper on their terms', '共同発表の条件を受け入れる'], ['論文很快；研究所的年輕人很沉默', 'The paper is quick. The institute\'s junior staff are very quiet', '論文は早く出る。研究所の若手は黙り込んだ'], 'm.share+8 ho.intel+2 cred+.01 trust-.02'),
    C('hold', ['等本國論文完成', 'Wait for the national paper', '国内の論文の完成を待つ'], ['兩個月', 'Two months', '二か月'], 'm.share-10 ho.intel-3 cred-.03')]);

E('e24', 4, 'lgu', { tags: 'recovery housing' },
  ['不回海邊', 'Not back to the shore', '海辺には戻らない'],
  ['重建計畫要把沿海的住戶遷到三公里內陸的安置區。那裡沒有老鼠，也沒有海。漁民說：我們每天凌晨三點要出海，你要我們走三公里？',
    'The rebuilding plan moves shoreline families to a resettlement site three kilometres inland. No rats there, and no sea. The fishermen say: we put out at three in the morning. You want us to walk three kilometres?',
    '復興計画では、海沿いの住民を三キロ内陸の移転地に移します。そこにはネズミもいませんが、海もありません。漁師たちは言います。毎朝三時に船を出すんだ。三キロ歩けというのか。'],
  [C('codesign', ['與漁民共同設計：住家內遷，海邊保留船屋與魚寮，安置區設防鼠穀倉', 'Design it with the fishermen: houses inland, boat sheds and landing huts kept on the shore, and a rat-proof granary at the new site', '漁師と一緒に設計する。住まいは内陸に移し、海辺には船小屋と作業小屋を残し、移転地にネズミよけの穀物倉を設ける'], ['穀倉的柱子上套了鐵皮，這是老人家教的', 'The granary posts wear metal collars, as the old people advised', '穀物倉の柱には、鉄板が巻いてある。お年寄りが教えてくれたやり方だ'], 'trust+.05 sim.source+1 m.reach+4 econ+.003', { cost: [8, 2] }),
    C('move', ['依計畫遷村', 'Relocate as planned', '計画どおり移転させる'], ['一年後，一半的人搬回海邊', 'A year later half have moved back to the shore', '一年後、半分の人が海辺に戻っていた'], 'trust-.04 econ-.003'),
    C('rebuild', ['原地重建', 'Rebuild where they were', '元の場所に再建する'], ['下一個颱風季是七個月後', 'The next typhoon season is seven months away', '次の台風の季節は七か月後だ'], 'trust+.02 seed+5')]);

E('e25', 4, 'doh', { tags: 'aftermath devolution' },
  ['旱季', 'The dry season', '乾季'],
  ['水退了，老鼠回到田裡，病例歸零。全國性的檢討會上，討論的是老問題：衛生事務下放給地方三十年，窮的鎮和富的市差距越來越大。聖羅莎莉亞的鎮衛生官被邀請上台，她有五分鐘。',
    'The water has gone, the rats are back in the fields and there are no cases. The national review turns to the old question: thirty years after health was devolved to local governments, the gap between poor municipalities and rich cities keeps widening. The health officer of Santa Rosalia is invited to speak. She has five minutes.',
    '水は引き、ネズミは田に戻り、患者はゼロになりました。全国の検証会議で議論されたのは、昔からの問題です。保健行政が地方に移されて三十年。貧しい町と豊かな市の差は広がるばかりです。サンタ・ロサリアの町の保健官が登壇を求められました。持ち時間は五分です。'],
  [C('bhw', ['她說：請把村衛生員納入正式編制並給薪', 'She says: put the barangay health workers on the payroll', '彼女は言う。村のヘルスワーカーを正規の職員にして、給与を払ってください'], ['會後，有三位省長來要她的簡訊回報表', 'Afterwards three governors ask for her text-message tally sheet', '会議のあと、三人の州知事が、彼女のメッセージ報告の表を求めてきた'], 'cred+.04 trust+.04 m.reach+6 ho.intel+1', { cost: [0, 2] }),
    C('fund', ['她說：請讓防災基金可以在宣布前動用', 'She says: let the disaster fund be used before a declaration', '彼女は言う。災害基金を、宣言の前に使えるようにしてください'], ['審計委員會的代表點了點頭，做了筆記', 'The audit commission\'s representative nods and makes a note', '会計検査の代表がうなずき、メモを取った'], 'cred+.03 m.coord+5'),
    C('thanks', ['她說：謝謝大家的支援', 'She says: thank you all for your support', '彼女は言う。皆さんのご支援に感謝します'], ['掌聲很熱烈', 'The applause is warm', '大きな拍手が起きた'], 'trust+.01')]);

// ---- Investigation scenes ------------------------------------------------------------------------------------------
const SCENES = [
  caseFile({
    id: 'ab-ph-bagyo-two-curves', scenario: id, act: 2, year: 2030, place: ['菲律賓比科爾・聖羅莎莉亞（虛構）', 'Santa Rosalia, Bicol, Philippines (fictional)', 'フィリピン・ビコール地方サンタ・ロサリア（架空）'], lat: 13.4, lon: 123.6,
    title: ['一條曲線，兩種病', 'One curve, two diseases', '一本の曲線、二つの病気'],
    teaser: ['颱風後的發燒，大家都說是鉤端螺旋體病。曲線的右邊多出了一個不該有的肩膀。', 'After the typhoon everyone calls the fever leptospirosis. On the right of the curve is a shoulder that should not be there.', '台風のあとの発熱を、誰もがレプトスピラ症だと言う。曲線の右側に、あるはずのない肩ができている。'],
    pov: ['聖羅莎莉亞鎮衛生官', 'Municipal health officer, Santa Rosalia', 'サンタ・ロサリア町の保健官'], tags: ['field-craft', 'epi-curve', 'point-source', 'propagated'], difficulty: 3,
    exhibit: xEpi(['發燒病例：颱風後日數', 'Fever cases by days since the typhoon', '発熱患者：台風からの日数'], 'day', '2030-11-12', [0, 0, 1, 2, 5, 9, 12, 8, 4, 3, 4, 6, 9, 13, 18], [[6, ['第一個高峰', 'First peak', '最初のピーク']], [14, ['仍在上升', 'Still rising', 'まだ増えている']]]),
    intro: [['已知：鉤端螺旋體病的潛伏期多為五到十四天，不會人傳人。淹水在第零天，水在第四天退到腳踝以下。',
      'Known: leptospirosis usually incubates for five to fourteen days and does not pass between people. The flood came on day zero, and by day four the water was below the ankle.',
      '分かっていること。レプトスピラ症の潜伏期間は多くが五日から十四日で、人から人へはうつりません。浸水は〇日目、水は四日目に足首より下まで引きました。'],
    [['shape', ['看曲線的形狀，而不是總數', 'Read the shape of the curve, not the total', '合計ではなく、曲線の形を見る'], 2], ['total', ['看累計總數', 'Read the cumulative total', '累計の数を見る'], 0], ['house', ['把第十天以後的病例依家戶畫出來', 'Plot the cases after day ten by household', '十日目以降の患者を世帯ごとに書き出す'], 2]]],
    deduce: ['single', ['哪一個說法最符合這條曲線？', 'Which account fits the curve best?', 'この曲線に最もよく合う説明はどれですか。'],
      [['one', '一次共同暴露（洪水），病例正在自然減少', 'One common exposure (the flood), with cases now falling away', '一度の共通曝露（洪水）で、患者は自然に減っている'], ['two', '一次共同暴露之後，接著是另一種會持續傳播的疾病', 'A common exposure followed by a second disease that keeps spreading', '共通曝露のあとに、広がり続ける別の病気が続いている'], ['late', '鉤端螺旋體病的潛伏期比想像的長', 'Leptospirosis incubates longer than was thought', 'レプトスピラ症の潜伏期間が想定より長い']],
      'two', ['第一個峰在第六、七天，升得快、降得快，符合一次洪水暴露。如果只有這一種病，第九天之後應該繼續下降。但曲線從第十天起重新上升，而且每幾天就更高：這是持續傳播的形狀，不是一次暴露的尾巴。水在第四天就退了，第十四天的病人不可能是在洪水裡感染鉤端螺旋體的最常見時程。',
        'The first peak, on days six and seven, rises and falls fast: one flood exposure. If that were the only disease, cases would go on falling after day nine. From day ten the curve climbs again and is higher every few days, which is the shape of continuing transmission and not the tail of a single exposure. The water had gone by day four, and day fourteen is late for the usual course of leptospirosis caught in the flood.',
        '最初のピークは六日目と七日目で、急に上がって急に下がります。一度の洪水による曝露の形です。病気がこれ一つなら、九日目以降も減り続けるはずです。ところが曲線は十日目から再び上がり、数日ごとに高くなっています。広がり続けている形で、一度の曝露の裾ではありません。水は四日目に引いており、十四日目の患者は、洪水でレプトスピラに感染したにしては遅すぎます。']],
    turn: [['省衛生辦公室的人在電話裡說：「颱風後都是這樣，鉤端螺旋體病的尾巴很長。你們人手夠嗎？不要自己嚇自己。」', 'The provincial health office says by telephone: "It is always like this after a typhoon. Leptospirosis has a long tail. Have you enough staff? Do not frighten yourselves."', '州の保健局の担当者が電話で言います。「台風のあとはいつもこうです。レプトスピラ症は尾を引きます。人手は足りていますか。自分たちで怖がりすぎないように」。'],
    [['family', ['「第十天以後的病例裡，有六戶是全家發病，包括沒涉水的嬰兒。我今天就送檢體。」', '"After day ten, six households are ill together, including babies who never touched the water. I am sending specimens today."', '「十日目以降の患者には、家族全員が発症した世帯が六つあります。水に入っていない赤ん坊もいます。今日、検体を送ります」'], 2], ['defer', ['「好，我們再觀察一週。」', '"Very well. We shall watch another week."', '「分かりました。もう一週間、様子を見ます」'], 0]]],
    close: [['渡輪下午兩點開。', 'The ferry leaves at two.', 'フェリーは午後二時に出ます。'],
      ['檢體上船，附上曲線圖與六戶的家系圖', 'Specimens aboard, with the curve and the six household charts', '検体を船に載せ、曲線と六世帯の図を添える'], ['檢體上船，只附通報表', 'Specimens aboard with the notification form only', '検体を船に載せ、届出の様式だけ添える'], ['下週再送', 'Send them next week', '来週送る']],
    endings: {
      good: ['triumphant', ['肩膀', 'The shoulder', '曲線の肩'], ['熱帶醫學研究所的人後來說，他們先看了那張手畫的曲線圖，才決定用不一樣的方式處理那箱檢體。四天後，病毒有了名字。', 'RITM said later that they looked at the hand-drawn curve first, and only then decided to handle the box of specimens differently. Four days later the virus had a name.', '熱帯医学研究所の職員は、のちにこう話しました。先にあの手書きの曲線を見て、それからその検体の箱を別の手順で扱うと決めたのだ、と。四日後、ウイルスに名前がつきました。'], [['ab.ho.delay', 2], ['ab.ho.intel', 2]]],
      mid: ['bittersweet', ['通報表', 'The notification form', '届出の様式'], ['檢體被排進鉤端螺旋體病的例行檢驗，陰性。又過了九天，才有人想到要驗別的。', 'The specimens join the routine leptospirosis queue and come back negative. Nine more days pass before anybody thinks of testing for something else.', '検体はレプトスピラ症の通常検査に回され、陰性でした。別の検査を思いつく人が出るまで、さらに九日かかりました。'], [['ab.ho.delay', -1]]],
      bad: ['grim', ['很長的尾巴', 'A long tail', '長い尾'], ['那一週，撤離所的發燒區從一個角落變成半個球場。', 'In that week the fever area in the evacuation centre grows from a corner to half the court.', 'その一週間で、避難所の発熱者の区画は、片隅からコートの半分に広がりました。'], [['ab.ho.seed', 2], ['ab.ho.delay', -2]]],
    },
    debrief: {
      history: ['虛構案例。菲律賓在颱風與洪水後確實常見鉤端螺旋體病的爆發（例如二〇〇九年馬尼拉都會區的水災之後），衛生部訂有暴露後預防性投藥的指引。災後「已知會發生的病」容易成為思考的錨點，蓋住另一個同時發生的問題。',
        'A fictional case. Outbreaks of leptospirosis really do follow typhoons and floods in the Philippines, as after the Metro Manila floods of 2009, and the DOH has guidance on prophylaxis after exposure. After a disaster the disease everyone expects readily becomes an anchor that hides a second problem arriving with it.',
        '架空の事例です。フィリピンでは、台風や洪水のあとにレプトスピラ症の流行が実際によく起こります（二〇〇九年のマニラ首都圏の水害のあとなど）。保健省は曝露後の予防投与の指針を定めています。災害のあとでは、「起こると分かっている病気」が考えの錨になり、同時に起きている別の問題を隠してしまいがちです。'],
      lessons: [['流行曲線的形狀本身就是證據：單峰快升快降是共同暴露，一波比一波高是持續傳播。', 'The shape of an epidemic curve is evidence in itself: one sharp peak means a common exposure, wave upon higher wave means continuing spread.', '流行曲線の形は、それ自体が証拠です。鋭い単峰は共通曝露、波が次々に高くなるのは持続的な伝播を示します。'],
        ['「災後都是這樣」是一句需要每次都檢查的話。', '"It is always like this after a disaster" is a sentence to check every time.', '「災害のあとはいつもこうだ」は、毎回確かめるべき言葉です。']],
      sources: ['WHO. Leptospirosis fact sheet (Western Pacific Region)', 'Amilasan AT et al. Outbreak of leptospirosis after flood, the Philippines, 2009. Emerg Infect Dis 2012;18:91', 'Department of Health (Philippines). Guidelines on the prevention and control of leptospirosis'],
      dramatized: ['颱風、城鎮、病毒與數字皆為虛構。', 'The typhoon, the town, the virus and the figures are invented.', '台風、町、ウイルス、数字はすべて架空です。'],
    },
  }),
  caseFile({
    id: 'ab-ph-bagyo-rice-store', scenario: id, act: 3, year: 2030, place: ['菲律賓比科爾・聖羅莎莉亞（虛構）', 'Santa Rosalia, Bicol, Philippines (fictional)', 'フィリピン・ビコール地方サンタ・ロサリア（架空）'], lat: 13.4, lon: 123.6,
    title: ['四個撤離所', 'Four evacuation centres', '四つの避難所'],
    teaser: ['四個撤離所，一樣擠，一樣漏雨。其中一個幾乎沒有病人。差別在一件很小的事。', 'Four evacuation centres, equally crowded, equally leaky. One has hardly any cases. The difference is something very small.', '四つの避難所。同じように混み、同じように雨が漏る。一つだけ、患者がほとんどいない。違いは、ごく小さなことにある。'],
    pov: ['流行病學局現場小組', 'Epidemiology Bureau field team', '疫学局の現地チーム'], tags: ['field-craft', 'attack-rate', 'environment', 'rodent-borne'], difficulty: 2,
    exhibit: xTable(['撤離所比較', 'The centres compared', '避難所の比較'],
      [['撤離所', 'Centre', '避難所'], ['人數', 'People', '人数'], ['病例', 'Cases', '患者'], ['救濟米存放', 'Relief rice kept', '救援米の保管'], ['睡覺的地方', 'Sleeping', '寝る場所']],
      [[L(['中央村球場', 'Central court', '中央の村のコート']), 1100, 66, L(['舞台上，麻袋堆放', 'On the stage, in sacks', '舞台の上に麻袋で積む']), L(['地面草蓆', 'Mats on the floor', '床にござ'])], [L(['河口村球場', 'Rivermouth court', '河口の村のコート']), 800, 52, L(['看台下，麻袋堆放', 'Under the stands, in sacks', '観客席の下に麻袋で積む']), L(['地面草蓆', 'Mats on the floor', '床にござ'])], [L(['山腳小學', 'Foothill school', '山すその小学校']), 600, 31, L(['教室角落，紙箱', 'Classroom corner, in boxes', '教室の隅に段ボール箱']), L(['地面草蓆', 'Mats on the floor', '床にござ'])], [L(['聖母堂', 'Lady chapel', '聖母堂']), 500, 3, L(['鐘樓，塑膠桶吊掛', 'Bell tower, in hung plastic drums', '鐘楼に、プラスチック容器をつるす']), L(['長椅上', 'On the pews', '長いすの上'])]],
      ['四處的廁所、水源與擁擠程度相近。', 'Lavatories, water and crowding are much alike in all four.', '四か所とも、トイレ、水、混み具合はほぼ同じ。']),
    intro: [['鎮長想知道該把錢花在哪裡：更多廁所、更多口罩，還是別的。', 'The mayor wants to know where to spend: more lavatories, more masks, or something else.', '町長は、どこにお金を使うべきかを知りたがっています。トイレを増やすか、マスクを増やすか、それともほかの何かか。'],
    [['rate', ['先算每一處的發病率', 'Work out the attack rate at each centre', 'まず避難所ごとの発症率を出す'], 2], ['visit', ['晚上去聖母堂看一眼', 'Go and look at the chapel at night', '夜、聖母堂を見に行く'], 2], ['mask', ['建議全面發口罩', 'Recommend masks for all', '全員へのマスク配布を勧める'], 0]]],
    deduce: ['multi', ['聖母堂與其他三處的差別，哪些最可能解釋發病率的差異？', 'Which differences between the chapel and the other three most probably explain the gap in attack rates?', '聖母堂とほかの三か所の違いのうち、発症率の差を最もよく説明しそうなものはどれですか。'],
      [['store', '糧食離地、密封存放', 'Food stored sealed and off the ground', '食料を床から離し、密閉して保管'], ['sleep', '人不睡在地面', 'People not sleeping on the floor', '人が床に寝ていない'], ['size', '人數較少', 'Fewer people', '人数が少ない'], ['pray', '每晚有祈禱', 'Prayers every night', '毎晩祈りがある']],
      ['store', 'sleep'], ['發病率分別是百分之六、六點五、五點二與零點六。山腳小學人數與聖母堂相近，發病率卻高了八倍，所以人數不是答案。聖母堂的米吊在鐘樓、人睡在長椅上：老鼠沒有理由進到人睡覺的地方，就算來了，也碰不到人的臉與手邊的食物。這不是教堂的奇蹟，是一位管鐘樓的老先生怕米受潮。',
        'The attack rates are 6, 6.5, 5.2 and 0.6 per cent. The foothill school has about as many people as the chapel and eight times the rate, so numbers are not the answer. In the chapel the rice hangs in the bell tower and people sleep on pews: rats have no reason to come where people sleep, and if they do they cannot reach faces or the food beside them. No miracle of the church: an old man who looks after the bell tower was afraid the rice would get damp.',
        '発症率はそれぞれ六％、六・五％、五・二％、〇・六％です。山すその小学校は聖母堂と人数が近いのに、発症率は八倍。人数は答えではありません。聖母堂では米が鐘楼につるされ、人は長いすの上で寝ています。ネズミには、人の寝る場所に来る理由がありません。来たとしても、顔や手元の食べ物には届きません。教会の奇跡ではなく、鐘楼を預かるおじいさんが、米が湿るのを心配しただけです。']],
    turn: [['管鐘樓的老先生有點不好意思：「我只是照我父親教的做。以前穀倉都是架高的。」', 'The old man of the bell tower is a little embarrassed. "I only did as my father taught me. Granaries used to be built off the ground."', '鐘楼のおじいさんは、少し照れています。「父に教わったとおりにしただけです。昔の穀物倉は、みんな床を高くしていました」。'],
    [['teach', ['請他去另外三個撤離所示範', 'Ask him to show the other three centres how', 'ほかの三か所で、やり方を見せてもらえるよう頼む'], 2], ['memo', ['把做法寫成公文發下去', 'Write the method into a memorandum and send it down', 'やり方を文書にして通知する'], 1]]],
    close: [['你要給鎮長一個建議。', 'You owe the mayor a recommendation.', '町長に提言を出します。'],
      ['錢花在密封桶、吊繩與架高的睡鋪，今天就做', 'Spend on sealed drums, rope and raised sleeping platforms, starting today', '密閉容器、つり縄、床から上げた寝床にお金を使う。今日から始める'], ['錢花在滅鼠藥', 'Spend on rat poison', '殺そ剤にお金を使う'], ['錢花在口罩與消毒水', 'Spend on masks and disinfectant', 'マスクと消毒液にお金を使う']],
    endings: {
      good: ['triumphant', ['鐘樓', 'The bell tower', '鐘楼'], ['兩週後，四個撤離所的新增病例加起來是五例。老先生在三個球場各待了一個下午，教年輕人打吊桶的繩結。', 'Two weeks later the four centres have five new cases between them. The old man has spent an afternoon at each of the three courts teaching the young the knot for hanging a drum.', '二週間後、四つの避難所の新しい患者は合わせて五人でした。おじいさんは三つのコートで午後を一つずつ使い、若い人たちに、容器をつるす結び方を教えました。'], [['ab.ho.seed', -2], ['ab.ho.intel', 1]]],
      mid: ['bittersweet', ['滅鼠藥', 'Rat poison', '殺そ剤'], ['老鼠少了一些。米還在地上，新的老鼠從田裡來。', 'There are somewhat fewer rats. The rice is still on the floor, and new rats come in from the fields.', 'ネズミは少し減りました。米は床に置かれたままで、新しいネズミが田からやって来ます。'], []],
      bad: ['grim', ['口罩', 'Masks', 'マスク'], ['每個人都戴上了口罩，睡在米袋旁邊。', 'Everybody wears a mask and sleeps beside the rice sacks.', '全員がマスクを着け、米袋のそばで眠っています。'], [['ab.ho.seed', 2]]],
    },
    debrief: {
      history: ['虛構案例。鼠媒病毒（如漢他病毒）主要經由吸入或接觸受鼠類排泄物汙染的塵埃與食物而感染；防治的核心是把人、食物與鼠類分開，而不是只靠撲殺。',
        'A fictional case. Rodent-borne viruses such as hantaviruses are caught chiefly by breathing or touching dust and food contaminated by rodent excreta. Control rests on keeping people, food and rodents apart, and killing rodents is not enough.',
        '架空の事例です。ハンタウイルスなどのげっ歯類媒介ウイルスは、主に、ネズミの排せつ物で汚れたほこりや食品を吸い込んだり触れたりして感染します。対策の中心は、人と食料とネズミを離すことで、駆除だけでは足りません。'],
      lessons: [['找出「為什麼這裡沒事」，常常比找出「為什麼那裡出事」更快得到答案。', 'Asking why one place is spared often gets to the answer faster than asking why the others are struck.', '「なぜここは無事なのか」を探すほうが、「なぜあそこで起きたのか」を探すより早く答えに届くことがよくあります。'],
        ['在地的老做法有時就是對的，值得先問。', 'Old local practice is sometimes simply right, and worth asking about first.', '土地の古いやり方が、そのまま正しいことがあります。まず尋ねる価値があります。']],
      sources: ['WHO. Hantavirus disease fact sheet', 'WHO. Rodent control in emergencies (technical note for emergencies)'],
      dramatized: ['地點、人數與病毒皆為虛構。', 'The places, numbers and virus are invented.', '場所、人数、ウイルスはすべて架空です。'],
    },
  }),
];

const ENDINGS = [
  END('bayanihan', 'triumphant', { priority: 40, when: 'f.bhw_paid f.watcher_plan f.rats_managed m.reach>=60 trust>=.55', ho: { delay: 2, seed: -1, intel: 2 } },
    ['大家一起抬', 'Carried together', '皆で担ぐ'],
    ['聖羅莎莉亞沒有等馬尼拉。村衛生員的簡訊、漁民的船、鐘樓的吊桶、祖母們的口罩。中央來的人後來說，他們學到的比帶來的多。',
      'Santa Rosalia did not wait for Manila. Health workers\' texts, fishermen\'s boats, drums hung in a bell tower, grandmothers in masks. The people from the centre said afterwards that they had learned more than they brought.',
      'サンタ・ロサリアは、マニラを待ちませんでした。ヘルスワーカーのメッセージ、漁師の船、鐘楼につるした容器、マスクを着けたおばあさんたち。中央から来た人たちは、あとでこう言いました。持ってきたものより、学んだことのほうが多かった。'],
    ['東港的漁會在第一批船員抵達前就拿到名冊與檢驗方法。岸上觀察的十四天，有人教他們唱台語歌。', 'The fishermen\'s association in Donggang has the list and the assay before the first crew arrive. In the fourteen days of observation ashore somebody teaches them songs in Taiwanese.', '東港の漁業組合は、最初の船員が着く前に、名簿と検査法を受け取っていました。陸上での十四日間の観察のあいだ、誰かが彼らに台湾語の歌を教えました。']),
  END('checkpoint', 'pyrrhic', { priority: 35, when: 'f.hard_lockdown trust<.45', ho: { delay: 1, intel: -1 } },
    ['檢查哨', 'The checkpoint', '検問所'],
    ['病例壓下來了。四週之間，沒有建材進得來，沒有魚賣得出去。解封那天，離開的年輕人比任何一年都多。',
      'Cases came down. For four weeks no building materials came in and no fish went out. On the day restrictions lifted more young people left than in any year before.',
      '患者は抑え込まれました。四週間、建築資材は一つも入らず、魚は一匹も売れませんでした。規制が解けた日、町を出ていく若者は、これまでのどの年よりも多くなりました。'],
    ['兩百多人變成四百多人。仲介的生意很好。台灣收到的名冊，一半的地址寫的是撤離所。', 'Two hundred men become four hundred. The agencies do well. On the list Taiwan receives, half the addresses are evacuation centres.', '二百人余りが、四百人余りになりました。仲介業者は繁盛しています。台湾に届いた名簿では、住所の半分が避難所でした。']),
  END('fever_at_sea', 'grim', { priority: 38, when: 'f.crew_blind !f.ship_protocol', ho: { delay: -2, seed: 2, intel: -3, var: 1 } },
    ['海上的發燒', 'Fever at sea', '海の上の発熱'],
    ['沒有人問他們從哪裡來。他們吃了退燒藥，上了飛機，上了船。',
      'Nobody asked where they had come from. They took something for the fever, boarded the aeroplane and boarded the ship.',
      'どこから来たのか、誰も尋ねませんでした。彼らは解熱剤を飲み、飛行機に乗り、船に乗りました。'],
    ['一艘漁船在出港第六天折返東港，船上十四人，九人發燒。碼頭上的人不知道該不該讓他們下船。', 'Six days out a fishing boat turns back to Donggang with fourteen aboard, nine of them feverish. On the quay nobody knows whether to let them land.', '出港から六日目、一隻の漁船が東港に引き返してきました。乗っているのは十四人、うち九人に熱があります。岸壁の人たちは、下船させてよいのか分かりません。']),
  END('dry_season', 'bittersweet', { priority: 10, when: 'day>=0', ho: {} },
    ['旱季', 'The dry season', '乾季'],
    ['水退了，事情也就過去了。屋頂修了一半。下一個颱風季之前，還有七個月。',
      'The water went down and so did the trouble. Half the roofs are mended. There are seven months to the next typhoon season.',
      '水が引き、事態も過ぎていきました。屋根は半分直りました。次の台風の季節まで、あと七か月あります。'],
    ['台灣收到健康聲明卡的影本與一份正式通報。屏東縣衛生局自己去問了仲介。', 'Taiwan receives copies of health declarations and a formal notice. The Pingtung health bureau goes and asks the agencies itself.', '台湾に届いたのは、健康申告書の写しと公式の通報です。屏東県の衛生局は、自分で仲介業者に問い合わせました。']),
];

export default scenario({
  id, key: 'bagyo', country: 'PHL', cc: 'ph', difficulty: 4,
  title: L(['風災之後', 'After the Storm', '嵐のあと']),
  tagline: L(['洪水把所有人趕到高處。老鼠也是。', 'The flood drove everyone to high ground. The rats as well.', '洪水は、誰もかれもを高い場所へ追い上げた。ネズミも。']),
  synopsis: L(['二〇三〇年十一月，比科爾。四號風球之後，聖羅莎莉亞鎮的九千人住進有屋頂的籃球場。大家等著鉤端螺旋體病，它來了；跟在後面的另一種病，沒有人在等。你是村長、鎮長、衛生部區域辦公室，最後是跨部會工作小組。衛生事務在這裡是地方的事，而地方剛剛失去屋頂。下個月，鎮上兩百個年輕人要飛去台灣上漁船。',
    'November 2030, Bicol. After Signal No. 4 nine thousand people of Santa Rosalia are living in covered basketball courts. Everybody is waiting for leptospirosis, and it comes. Nobody is waiting for what follows it. You are barangay captain, mayor, DOH regional office and at last the inter-agency task force. Health here belongs to local government, and local government has just lost its roof. Next month two hundred young men from the town fly to Taiwan to join fishing boats.',
    '二〇三〇年十一月、ビコール地方。シグナル４のあと、サンタ・ロサリア町の九千人が、屋根付きのバスケットコートで暮らしています。誰もがレプトスピラ症を待ち構え、それは来ました。そのあとに続く別の病気を、待っていた人はいません。あなたは村長、町長、保健省の地方事務所、そして最後に省庁間タスクフォースの立場に立ちます。ここでは保健は地方の仕事で、その地方は屋根を失ったばかりです。来月、町の若者二百人が、漁船に乗るため台湾へ飛びます。']),
  era: { year: 2030, startISO: '2030-11-10' },
  setting: { place: L(['菲律賓比科爾地區（虛構的聖羅莎莉亞鎮）', 'Bicol Region, Philippines (the fictional municipality of Santa Rosalia)', 'フィリピン・ビコール地方（架空のサンタ・ロサリア町）']), lat: 13.4, lon: 123.6, focus: ['PH-05'], spread: ['PH-08', 'PH-40', 'PH-00'] },
  pathogen: {
    id: 'ab-ph-tagpuan', base: 'plague', fictional: true,
    over: { r0: 1.3, latent: 9, incub: 14, infectious: 7, serial: 16, presym: 0, asymp: 0.1, hosp: 0.35, hospDays: 10, ifr: 0.08, ifrPoor: 0.15, ageSkew: 0.4, disp: 0.4,
      season: { amp: 0.4, mode: 'rainy' }, routes: { resp: 0.35, air: 0.05, contact: 0.3, fecal: 0, vector: 0, fluid: 0.3 }, noso: 0.2, spill: 0.8, mut: 0.2, seedInf: 8, preDays: 12, tags: ['rodent-borne', 'viral', 'zoonotic', 'respiratory', 'novel'] },
    name: L(['塔格潘熱', 'Tagpuan fever', 'タグプアン熱']), agentName: L(['塔格潘病毒（TGPV，虛構）', 'Tagpuan virus (TGPV, fictional)', 'タグプアンウイルス（TGPV、架空）']),
    syndrome: L(['發燒、肌肉痠痛，數日後迅速出現呼吸窘迫；無黃疸', 'Fever and aching muscles, then rapid respiratory distress within days, without jaundice', '発熱と筋肉痛。数日後に急速な呼吸困難。黄疸はない']),
    desc: L(['虛構的鼠媒病毒。主要經受鼠類汙染的食物與塵埃感染，密切照顧重症病人時也可人傳人。', 'A fictional rodent-borne virus, caught mainly from food and dust contaminated by rodents and also passed on in close care of the severely ill.', '架空のげっ歯類媒介ウイルス。主にネズミに汚染された食品やほこりから感染し、重症者を間近で世話する際には人から人にもうつります。']),
  },
  desks: ['ph.brgy', 'ph.lgu', 'ph.chd', 'ph.eb', 'ph.ritm', 'ph.doh', 'ph.ndrrmc', 'ph.iatf', 'ph.boq', 'ph.dmw'],
  start: { funds: 150, pc: 45, meters: { coord: -10, front: 15, reach: -5 }, flags: [] },
  acts: [
    { id: 1, days: [0, 10], title: L(['四號風球', 'Signal No. 4', 'シグナル４']), brief: L(['撤離、球場與百分之五。', 'Evacuation, the court and the five per cent.', '避難、コート、そして五％。']) },
    { id: 2, days: [10, 30], title: L(['洪水', 'The flood', '洪水']), brief: L(['等著的病，和沒等著的病。', 'The disease expected, and the other.', '待っていた病気と、待っていなかった病気。']) },
    { id: 3, days: [30, 60], title: L(['島', 'The islands', '島']), brief: L(['隔離等級、第二個颱風與慶典。', 'Quarantine tiers, a second typhoon and a feast day.', '隔離の段階、二つ目の台風、祭り。']) },
    { id: 4, days: [60, 90], title: L(['海', 'The sea', '海']), brief: L(['出海的人與交出去的資料。', 'Men going to sea, and data handed on.', '海に出る人たちと、引き渡すデータ。']) },
  ],
  cine: {
    opening: L(['籃球場。風把鐵皮屋頂吹得像鼓。一千個人坐在地上，沒有人說話。籃框下面，一個孩子把球抱在懷裡。停電了，有人點起一根蠟燭，然後是第二根。', 'A basketball court. The wind drums on the iron roof. A thousand people sit on the floor and nobody speaks. Under the hoop a child holds the ball in his arms. The power fails. Somebody lights a candle, and then a second.', 'バスケットコート。風がトタン屋根を太鼓のように鳴らしています。千人が床に座り、誰も口をききません。ゴールの下で、子どもがボールを抱えています。電気が消えました。誰かがろうそくに火をつけ、それから二本目がともります。']),
    handoff: L(['東港，清晨的漁港。拍賣場的鐘響了，黑鮪魚一條一條排在地上。碼頭邊，二十個揹著行李的年輕人下了仲介的廂型車，抬頭看他們要住三個月的船。船長手上有沒有一張名單？', 'Donggang, the fishing harbour at first light. The auction bell rings and bluefin tuna lie in rows on the floor. On the quay twenty young men with bags climb out of an agency van and look up at the boat they will live on for three months. Has the skipper a list in his hand or not?', '東港、夜明けの漁港。競りの鐘が鳴り、クロマグロが一本ずつ床に並んでいます。岸壁では、荷物を背負った若者二十人が仲介業者のワゴン車を降り、これから三か月暮らす船を見上げます。船長の手に、名簿はあるでしょうか。']),
  },
  events, scenes: SCENES, endings: ENDINGS,
  handoff: {
    route: { kind: 'migrant-fishers', title: L(['赴台工作的漁船船員', 'Crew travelling to work on Taiwanese fishing boats', '台湾の漁船で働くために渡航する船員']),
      text: L(['受災鎮的年輕男性經仲介由馬尼拉飛抵高雄，分赴東港與前鎮漁港上船。潛伏期長，可能在岸上宿舍或出海後才發病；船員艙狹小，返港時整船已暴露。', 'Young men from the stricken town fly through agencies from Manila to Kaohsiung and join boats at Donggang and Qianzhen. Incubation is long, and illness may begin in a shore dormitory or after sailing. Crew quarters are cramped, and by the time a boat returns everyone aboard has been exposed.', '被災した町の若い男性が、仲介業者を通じてマニラから高雄に飛び、東港と前鎮の漁港で船に乗ります。潜伏期間が長く、陸の宿舎で、あるいは出港後に発症することがあります。船員室は狭く、帰港するころには全員が曝露しています。']) },
    entry: { port: L(['高雄小港機場與東港漁港', 'Kaohsiung Xiaogang Airport and Donggang fishing harbour', '高雄小港空港と東港漁港']), county: 'TW-PIF', second: { county: 'TW-KHH', share: 0.4, minSeed: 4 } },
    taiwan: { scenario: 'tw.sc.twenty_one_days', simScenario: 'plague', overrides: { r0: 1.3, incub: 14, ifr: 0.08, spill: 0 },
      note: L(['沿用「二十一天」的接觸者追蹤規則，病原以 plague 為底並套用上列參數。台灣階段的核心是移工：語言、仲介、船東與「發病會不會被遣返」。', 'Uses the contact-tracing rules of "Twenty-One Days" on a plague base with the parameters above. The Taiwan phase turns on migrant workers: language, agencies, owners, and whether falling ill means being sent home.', '「二十一日間」の接触者追跡ルールを引き継ぎ、病原体は plague を土台に上記の設定を適用します。台湾での中心は移住労働者です。言葉、仲介業者、船主、そして「発症したら送還されるのか」。']) },
    base: { arrivalDay: 10, seed: 4, intel: 40 },
    modifiers: [
      MOD('cleared', 'f.crew_cleared', { seedMul: 0.4, intel: 8 }, ['出發前健康確認，發病者延後且保留工作。', 'Pre-departure clearance, with the sick deferred and their jobs kept.', '出発前に健康を確認し、発症者は出発を延ばして仕事を確保した。']),
      MOD('list', 'f.crew_list', { intel: 15, delay: 3, twFlag: 'tw.f.ab_bilateral_channel' }, ['船員名冊含船名，已送達台灣。', 'The crew list, with vessel names, has reached Taiwan.', '船名入りの船員名簿が、台湾に届いている。']),
      MOD('protocol', 'f.ship_protocol', { seedMul: 0.5, delay: 4, twFlag: 'tw.f.ab_shore_observation' }, ['出海前岸上觀察十四天；發病不扣薪不遣返。', 'Fourteen days of observation ashore before sailing, and no docked wages or repatriation for illness.', '出港前に陸上で十四日間観察。発症しても賃金を引かず、送還もしない。']),
      MOD('assay', 'f.assay_shared', { intel: 12, twFlag: 'tw.f.ab_test_ready' }, ['檢驗方法已公開，高雄的實驗室可以驗。', 'The assay is public and a laboratory in Kaohsiung can run it.', '検査法が公開され、高雄の検査室で検査できる。']),
      MOD('blind', 'f.crew_blind', { seedMul: 2, intel: -10, twFlag: 'tw.f.ab_hidden_fever' }, ['船員隱瞞發燒出發。', 'Crew left hiding their fevers.', '船員は発熱を隠して出発した。']),
      MOD('lockdown', 'f.hard_lockdown', { seedMul: 1.4 }, ['封鎖後離鄉出海的人數倍增。', 'After the lockdown twice as many left home for the boats.', '封鎖のあと、故郷を離れて船に乗る人が倍になった。']),
    ],
    variants: [],
  },
});
