// Non-COVID-like threats: dengue & other arboviruses, enterovirus, measles, avian influenza, food poisoning, zoonoses, mpox.
import { E, C } from '../dsl.js';

export const PATHOGEN_EVENTS = [
  E('dengue_spray', '2-4', 'vector', { tags: 'dengue vector-control', c: 'TNN KHH PIF', months: [6, 12], w: 4, pick: 'max', speaker: 'epi' },
    ['噴藥車與陽台上的蘭花', 'The fogging truck and the orchids on the balcony', '噴霧車とベランダの蘭'],
    ['{country}同一里內兩週出現二十三例登革熱。噴藥隊早上七點到，三樓的住戶拒絕開門：他養了二十年的蘭花、孩子有氣喘、隔壁上次噴完貓就死了。依法可以會同警察強制開鎖。衛生局老技正低聲說：「噴藥殺的是今天的成蚊，水桶裡明天又是一批。」',
      'Twenty-three dengue cases in two weeks in one neighbourhood of {country}. The fogging team arrives at seven. The household on the third floor refuses to open: twenty years of orchids, a child with asthma, and next door\'s cat died after the last round. The law lets you force the lock with police present. An old hand from the health bureau says quietly: "Spraying kills today\'s adults. Tomorrow another batch comes out of the bucket."',
      '{country}の同じ里で、二週間に二十三例のデング熱が出ました。噴霧班が到着した午前七時、三階の住民は戸を開けません。二十年育てた蘭があり、子どもはぜんそくで、前回の噴霧の後に隣の猫が死んだといいます。法律上は警察立ち会いで強制的に解錠できます。衛生局のベテラン技官が小声で言いました。「薬で死ぬのは今日の成虫です。バケツの中には、明日の分がいます」。'],
    [
      C('source', ['停噴一天，全里動員清除孳生源', 'Hold the spray one day and turn out the whole block to clear breeding sites', '噴霧を一日止め、里を挙げて発生源を除去する'], ['慢，但打在根上', 'Slower, and it strikes at the root', '時間はかかりますが、根元を断ちます'], 'npi:vector:3:35@r trust+.02 local+4 burn+4', { cost: [6, 0], sets: 'source_reduction', next: 'dengue_basement@9' }),
      C('force', ['依法強制進入噴藥', 'Enter by force and spray', '法に基づき強制的に立ち入り噴霧する'], ['蚊子死了，影片也傳開了', 'The mosquitoes die and the video spreads', '蚊は死に、動画は広まります'], 'npi:vector:2:14@t trust-.04@t local-2', { sets: 'forced_spray' }),
      C('skip', ['跳過該戶，其餘照噴', 'Skip that flat and spray the rest', 'その家を除いて噴霧する'], ['留下一個十五坪的保護區', 'Leaves a fifty-square-metre sanctuary', '五十平方メートルの保護区が残ります'], 'npi:vector:1:14@t seed+16@t'),
    ]),

  E('dengue_basement', '2-5', 'vector', { tags: 'dengue vector-control', chain: true, c: 'TNN KHH PIF', speaker: 'epi' },
    ['地下室的積水', 'Water in the basement', '地下室のたまり水'],
    ['掃了三輪，布氏指數降了，病例卻沒有停。昆蟲組的年輕技士掀開一棟大樓地下二樓的人孔蓋，手電筒一照，水面像在沸騰：全是孑孓。大樓管委會說那是建商的責任，建商三年前就倒了。同樣年份、同樣設計的大樓，這一區有四十一棟。',
      'After three rounds of clearing, the Breteau index has fallen but cases have not. A young entomology technician lifts a manhole cover on the second basement level of an apartment block and shines a torch. The water seems to boil: it is all larvae. The residents\' committee says it is the developer\'s responsibility, and the developer went bankrupt three years ago. This district has forty-one blocks of the same age and design.',
      '三巡の清掃で布氏指数は下がったのに、患者は減りません。昆虫班の若い技師が、ある集合住宅の地下二階でマンホールのふたを開け、懐中電灯で照らしました。水面が沸き立つように動いています。すべてボウフラでした。管理組合は建設会社の責任だと言い、その会社は三年前に倒産しています。この地区には、同じ年代、同じ設計の建物が四十一棟あります。'],
    [
      C('all', ['由政府代為抽水投藥，四十一棟一次處理，事後求償', 'Pump and treat all forty-one now and recover costs later', '行政が代行し四十一棟を一斉に排水・投薬、費用は後日請求する'], ['求償多半收不回來，但蚊子不會等', 'You will rarely recover the money, but mosquitoes do not wait', '費用はほぼ戻りませんが、蚊は待ってくれません'], 'npi:vector:3:45@r trust+.03 data+3', { cost: [9, 0], sets: 'basement_cleared' }),
      C('fine', ['開罰管委會，限期改善', 'Fine the committees and set a deadline', '管理組合に罰金を科し、期限までの改善を求める'], ['期限是十四天，孑孓變成蚊子只要七天', 'The deadline is fourteen days; a larva needs seven', '期限は十四日。ボウフラが蚊になるのは七日です'], 'seed+22@t local+1 trust-.01'),
      C('expert', ['擴編昆蟲專業人力與社區偵蚊站', 'Hire entomologists and set up neighbourhood trap stations', '昆虫の専門職を増やし、地域に捕獲監視点を置く'], ['為下一個夏天而做', 'An investment in next summer', '次の夏のための投資です'], 'surv.ebs+1 npi:vector:2:60@r', { cost: [14, 2], sets: 'mosquito_watch' }),
    ]),

  E('dengue_wards', '4', 'vector', { tags: 'dengue surge', c: 'TNN KHH', months: [8, 12], w: 3, urgent: true, speaker: 'medical' },
    ['急診走廊的點滴架', 'Drip stands in the emergency corridor', '救急の廊下に並ぶ点滴台'],
    ['{country}三家大型醫院的急診同時滿載。病人發燒第四天，退燒了，家屬以為好轉，醫師卻最怕這個時候：血漿滲漏、血壓往下掉。今天有兩位八十多歲的長者，就是在退燒後六小時走的。基層診所的 NS1 快篩已經斷貨。',
      'The emergency departments of three large hospitals in {country} are full at once. On day four the fever breaks and families think the patient is better, but this is the hour doctors fear most: plasma leaks and blood pressure falls. Two people in their eighties died today, six hours after their fever had gone. The clinics have run out of NS1 rapid tests.',
      '{country}の三つの大病院で、救急が同時に満床となりました。発熱四日目に熱が下がり、家族は良くなったと思います。しかし医師が最も恐れるのはこの時です。血漿が漏れ出し、血圧が下がります。今日、八十代の二人が、解熱の六時間後に亡くなりました。診療所のNS1迅速検査キットは在庫が切れています。'],
    [
      C('triage', ['設登革熱專責中心，長者住院觀察至退燒後四十八小時', 'Open dengue centres and keep the elderly until 48 hours after fever', 'デング熱専用センターを設け、高齢者は解熱後四十八時間まで入院観察とする'], ['床位撐得住就能救到人', 'Saves lives if the beds hold', '病床が持てば、命を救えます'], 'surge:30@t tx:30@t burn+5 trust+.02', { cost: [16, 0] }),
      C('clinic', ['緊急調度快篩給基層，警示徵象卡發到每一戶', 'Rush tests to clinics and a warning-sign card to every home', '診療所に検査キットを緊急配備し、警告症状カードを全戸に配る'], ['讓阿嬤的女兒知道什麼時候該回來', 'So that a daughter knows when to bring her mother back', '娘さんが、いつ連れて戻るべきかわかるように'], 'asc:35@r tx:21@r info-.02 trust+.01', { cost: [8, 0] }),
      C('transfer', ['跨區轉診至中北部', 'Transfer patients to central and northern hospitals', '中部・北部の病院へ転送する'], ['病人在高鐵沿線的救護車上', 'Patients in ambulances the length of the island', '患者は救急車で、島を縦断することになります'], 'funds-6 surge:21@t burn+4 local-3'),
    ]),

  E('chik_import', '1-3', 'vector', { tags: 'arbovirus chikungunya travel', c: 'KHH TNN PIF TAO', months: [4, 11], w: 2, speaker: 'epi' },
    ['痛到彎腰的旅行團', 'The tour group that could not stand straight', '腰を伸ばせないツアー客'],
    ['一團從東南亞海島回來的旅客，十六人裡有九人關節痛到無法站直。不是登革熱，檢驗結果是屈公病。其中三人住在{country}有埃及斑蚊的老社區，回國五天來每天傍晚都到公園運動。在台灣，絕大多數人沒有抗體。',
      'Of sixteen people back from a tour of a Southeast Asian island, nine have joint pain so bad they cannot stand upright. It is not dengue; the result is chikungunya. Three of them live in an old neighbourhood of {country} where Aedes aegypti is established, and have exercised in the park every evening since they returned five days ago. Almost no one in Taiwan has antibodies.',
      '東南アジアの島から戻ったツアー客十六人のうち九人が、関節の痛みでまっすぐ立てません。デング熱ではなく、検査の結果はチクングニア熱でした。うち三人はネッタイシマカが定着する{country}の古い住宅地に住み、帰国後五日間、毎夕公園で運動していました。台湾には、抗体を持つ人がほとんどいません。'],
    [
      C('ring', ['住家與公園周邊一百公尺立即清除與防蚊', 'Clear and protect within 100 metres of the homes and the park', '自宅と公園の周囲百メートルで直ちに発生源除去と防蚊を行う'], ['趁病毒還在人身上，沒到蚊子身上', 'While the virus is still in people and not in mosquitoes', 'ウイルスが人の中にあり、蚊に移る前に'], 'npi:vector:3:21@t asc:21@t', { cost: [4, 0], sets: 'chik_ring' }),
      C('airport', ['對流行地返國班機加強檢疫與防蚊宣導', 'Step up screening and mosquito advice for flights from affected areas', '流行地からの便で検疫と防蚊の啓発を強化する'], ['擋得住發燒的，擋不住還沒發燒的', 'Catches the febrile, not the not-yet-febrile', '発熱者は止められても、発熱前の人は止められません'], 'npi:screening:2:45 seed+5@t'),
      C('note', ['列入登革熱例行防治', 'Handle it within routine dengue control', '通常のデング熱対策の中で扱う'], ['名字很陌生，記者還沒問', 'The name is unfamiliar and no reporter has asked', '聞き慣れない病名で、記者もまだ尋ねてきません'], 'seed+18@t'),
    ]),

  E('ev71_class', '1-4', 'enteric contact', { tags: 'enterovirus children school', months: [4, 10], w: 4, by: 't.pop', speaker: 'epi' },
    ['嗜睡、肌躍型抽搐、持續嘔吐', 'Drowsiness, jerks, vomiting', '嗜眠、ミオクローヌス、続く嘔吐'],
    ['{country}一名一歲多的幼兒，手足口病第三天，夜裡一再驚跳，天亮前進了加護病房。檢驗是腸病毒七十一型，這是今年第四例重症。重症前兆只有四個，奶奶以為驚跳是「嚇到」，帶去收驚。同一間托嬰中心還有十一個孩子。',
      'In {country}, a child of just over one, on the third day of hand, foot and mouth disease, startled again and again through the night and was in intensive care before dawn. It is enterovirus A71, the fourth severe case this year. There are only four warning signs. The grandmother took the jerking for a fright and brought the child to a folk healer. Eleven more children attend the same nursery.',
      '{country}で、一歳を過ぎたばかりの子が手足口病の三日目、夜中に何度もびくっと体を震わせ、夜明け前に集中治療室へ入りました。検査結果はエンテロウイルスA71、今年四例目の重症例です。重症化の前兆は四つしかありません。祖母はその震えを「何かに驚いた」ためだと思い、お祓いに連れて行きました。同じ託児所には、あと十一人の子どもがいます。'],
    [
      C('close', ['該機構停托七天，全縣市啟動停課標準', 'Close the nursery for seven days and activate class-suspension rules', '施設を七日間休所とし、全域で学級閉鎖の基準を適用する'], ['家長得請假，請不到假的呢', 'Parents must take leave. Those who cannot?', '保護者は休みを取るしかありません。取れない人は？'], 'npi:schools:2:14@r npi:hygiene:3:28@r econ-.004@r trust+.01', { sets: 'ev_classes' }),
      C('grandma', ['製作台語、客語、族語版前兆宣導，走進宮廟與菜市場', 'Warning-sign campaign in Taiwanese, Hakka and Indigenous languages at temples and markets', '台湾語・客家語・先住民族語で前兆を伝え、廟や市場に出向く'], ['說給顧孩子的那個人聽', 'Speak to the person who actually minds the child', '実際に子どもを見ている人に届けます'], 'tx:45@r trust+.03 info-.02', { cost: [4, 0], sets: 'grandma_campaign' }),
      C('icu', ['啟動重症轉診綠色通道與責任醫院', 'Open a fast-track transfer lane to designated hospitals', '重症例の迅速搬送路と責任病院を稼働させる'], ['救得到走進醫院的孩子', 'Saves the children who reach a hospital', '病院にたどり着いた子は救えます'], 'tx:60@r surge:30@r burn+2', { cost: [7, 0] }),
    ]),

  E('ev_d68', '2-5', 'respiratory enteric', { tags: 'enterovirus children polio-like', months: [7, 11], w: 1.5, speaker: 'medical' },
    ['右手舉不起來的孩子', 'The child who could not lift her right hand', '右手が上がらない子'],
    ['一名五歲女童感冒好了一週後，右手突然舉不起來。急性無力肢體麻痺，每一位老醫師心裡都閃過同一個詞：小兒麻痺。採檢結果是腸病毒 D68。沒有疫苗，沒有特效藥，也沒有人能告訴她媽媽，那隻手會不會回來。全國已有第三例類似通報。',
      'A week after recovering from a cold, a five-year-old girl suddenly cannot lift her right hand. Acute flaccid paralysis: the same word crosses the mind of every older doctor. Polio. The result is enterovirus D68. There is no vaccine and no specific treatment, and no one can tell her mother whether the hand will come back. It is the third such report in the country.',
      'かぜが治って一週間後、五歳の女の子の右手が突然上がらなくなりました。急性弛緩性麻痺。年配の医師は皆、同じ言葉を思い浮かべました。ポリオです。検査結果はエンテロウイルスD68でした。ワクチンも特効薬もなく、その手が元に戻るのか、母親に答えられる人はいません。全国で三例目の同様の報告です。'],
    [
      C('afp', ['擴大急性無力肢體麻痺監測並回溯定序', 'Widen AFP surveillance and sequence past specimens', '急性弛緩性麻痺の監視を広げ、過去の検体も解析する'], ['先確定我們面對的是什麼', 'First be sure what we are facing', 'まず、相手が何かを確かめます'], 'surv.genomics+1 data+6', { cost: [9, 0], sets: 'afp_watch' }),
      C('rehab', ['成立復健與長期照護專案', 'Set up a rehabilitation and long-term support programme', 'リハビリと長期支援の事業を立ち上げる'], ['三個孩子，也值得一個專案', 'Three children are worth a programme', '三人の子どもにも、事業一つ分の価値があります'], 'trust+.03', { cost: [5, 0] }),
      C('calm', ['說明病例罕見，不必恐慌', 'Explain that cases are rare and there is no need to panic', 'まれな例であり、慌てる必要はないと説明する'], ['對兩千三百萬人是真的，對她不是', 'True for twenty-three million people, not for her', '二千三百万人には真実でも、この子には違います'], 'alert-.02 cred-.01'),
    ]),

  E('measles_crew', '1-3', 'respiratory', { tags: 'measles aviation contact-tracing', c: 'TAO KHH TPE', w: 4, urgent: true, speaker: 'epi' },
    ['空服員的第四天', 'The flight attendant on day four', '客室乗務員の四日目'],
    ['一名空服員出疹確診麻疹，可傳染期間飛了六個航段。麻疹在密閉空間可懸浮兩小時，沒有免疫力的人暴露後九成會發病。接觸者名單橫跨十一國、四千多人，其中有三名未滿周歲的嬰兒、一位化療中的病人。暴露後七十二小時內打疫苗還來得及。時鐘已經走了三十一小時。',
      'A flight attendant with a rash has measles, and flew six sectors while infectious. The virus can hang in enclosed air for two hours, and nine in ten susceptible people exposed will fall ill. The contact list covers eleven countries and over four thousand people, among them three babies under one and a patient on chemotherapy. Vaccine still works within seventy-two hours of exposure. Thirty-one have gone.',
      '発疹の出た客室乗務員が麻しんと確定しました。感染性のある期間に六区間を乗務しています。麻しんは密閉空間に二時間漂い、免疫のない人は曝露後に九割が発症します。接触者は十一か国、四千人余り。一歳未満の乳児三人と、化学療法中の患者一人も含まれます。曝露後七十二時間以内ならワクチンが間に合います。すでに三十一時間が過ぎました。'],
    [
      C('infant', ['先找嬰兒、孕婦與免疫低下者，給予免疫球蛋白', 'Find infants, pregnant women and the immunocompromised first; give immunoglobulin', '乳児、妊婦、免疫不全者を最優先で探し、免疫グロブリンを投与する'], ['名單很長，但不是每個名字一樣急', 'A long list, but not every name is equally urgent', '名簿は長くても、緊急度は同じではありません'], 'asc:21@r tx:14@r trust+.02 burn+4 data+2', { cost: [4, 0], sets: 'measles_triage' }),
      C('crew', ['要求航空公司全員查核抗體，未具免疫力者停飛', 'Check every crew member\'s immunity and ground the non-immune', '航空会社の全乗務員の抗体を確認し、免疫のない人は乗務停止とする'], ['下週會取消一百多個航班', 'Over a hundred flights will be cancelled next week', '来週は百便以上が欠航します'], 'econ-.006 seed+2 trust+.01', { sets: 'crew_immunity' }),
      C('sms', ['廣發簡訊請接觸者自主健康管理', 'Text all contacts to monitor themselves', '接触者全員にSMSを送り、自主健康管理を求める'], ['四千則訊息，一鍵送出', 'Four thousand messages at one click', '四千通が、一度のクリックで送れます'], 'seed+26 trust-.01'),
    ]),

  E('measles_ward', '2-4', 'respiratory', { tags: 'measles nosocomial', c: 'TAO TPE TXG KHH TNN', pick: 'random', w: 2, speaker: 'medical' },
    ['一九八一年以後出生的人', 'Those born after 1981', '一九八一年以降に生まれた人'],
    ['{country}某醫學中心急診出現院內麻疹群聚，已有六名醫護確診，都是三十歲上下。他們小時候都打過疫苗，抗體卻隨時間消退；而長輩們得過，反而安全。院方清查發現，一千九百名年輕同仁查無抗體。疫苗庫存不夠同時補打，也不夠給正在追的一歲幼兒。',
      'A medical centre in {country} has a measles cluster in its emergency department. Six staff are infected, all around thirty. They were vaccinated as children, but immunity has faded; their elders, who had the disease, are safer. The hospital finds nineteen hundred younger staff without antibodies. There is not enough vaccine to boost them all and also catch up the one-year-olds who are due.',
      '{country}のある医学センターの救急で、麻しんの院内クラスターが発生しました。感染した職員は六人、いずれも三十歳前後です。子どものころに接種を受けていても、抗体は時とともに弱まります。かつて罹患した年長者のほうが、かえって安全です。病院の調べで、若手職員千九百人に抗体がないとわかりました。全員への追加接種と、一歳児の定期接種を同時に賄うだけのワクチンはありません。'],
    [
      C('hcw', ['醫護優先補打，幼兒延後兩週', 'Boost staff first and delay toddlers two weeks', '医療者を優先し、幼児は二週間遅らせる'], ['守住醫院，欠孩子兩週', 'Protects the hospital; you owe the children two weeks', '病院は守れます。子どもたちには二週間の借りができます'], 'hcw+.04 seed+5 trust-.01', { sets: 'mmr_hcw' }),
      C('child', ['幼兒照常，醫護僅補高風險單位', 'Keep to schedule for toddlers; boost only high-risk units', '幼児は予定どおりとし、医療者は高リスク部署のみ接種する'], ['護住傳統，急診得戴著口罩賭一把', 'Keeps the promise to children; the emergency room gambles', '子どもとの約束を守り、救急は賭けに出ます'], 'hcw-.03 trust+.02 seed+8'),
      C('borrow', ['向友好國家緊急調借疫苗', 'Borrow vaccine from a friendly country', '友好国からワクチンを緊急に借り受ける'], ['十天後到，如果海關不出錯', 'Ten days, if customs makes no mistakes', '十日後に届きます。通関が順調なら'], 'p(.75){hcw+.04 trust+.02}{seed+14}', { cost: [6, 2] }),
    ]),

  E('h5_farm', '0-3', 'zoonotic respiratory', { tags: 'avian-influenza animal one-health', c: 'YUN CHA PIF CYQ TNN', months: [10, 4], w: 4, pick: 'random', speaker: 'animal' },
    ['雞舍的靜', 'The silence in the poultry shed', '静まり返った鶏舎'],
    ['{country}一座蛋雞場，主人早上走進去，覺得太安靜了。兩萬八千隻雞，一夜死了四千。動物防疫所驗出 H5 亞型。農業部主管動物，你主管人，而雞農、撲殺人員、化製車司機三邊都碰。雞農站在門口，手上還拿著昨天的進貨單，問：「補償是算今天的蛋價，還是上個月的？」',
      'A farmer in {country} walks into the layer shed one morning and finds it too quiet. Of twenty-eight thousand hens, four thousand have died overnight. The animal health office finds an H5 subtype. Agriculture is in charge of the birds and you are in charge of the people, while the farmer, the cullers and the rendering truck driver touch both. At the gate, still holding yesterday\'s delivery note, the farmer asks: "Is compensation at today\'s egg price or last month\'s?"',
      '{country}の採卵鶏農場で、ある朝、鶏舎に入った農場主は静かすぎることに気づきました。二万八千羽のうち、一晩で四千羽が死んでいたのです。動物防疫所の検査でH5亜型が確認されました。鳥は農業部門、人はあなたの担当ですが、農場主も殺処分の作業員も運搬車の運転手も、両方に触れています。農場主は昨日の納品書を握ったまま、門の前で尋ねました。「補償は今日の卵の値段ですか。それとも先月のですか」。'],
    [
      C('joint', ['人與動物聯合疫調，暴露者投藥並監測十天', 'Investigate people and animals together; prophylaxis and ten days\' monitoring', '人と動物を合同で調査し、曝露者に予防投薬、十日間健康観察を行う'], ['兩個部會第一次共用一張名單', 'Two ministries share one list for the first time', '二つの省庁が、初めて一つの名簿を共有します'], 'asc:21@t tx:14@t data+4 local+2', { cost: [6, 0], sets: 'one_health' }),
      C('pay', ['保證以疫前價格全額補償，鼓勵主動通報', 'Guarantee full compensation at pre-outbreak prices to encourage reporting', '発生前の価格で全額補償し、自主的な通報を促す'], ['讓下一座農場願意打電話', 'So that the next farm picks up the phone', '次の農場が、電話をかけてくれるように'], 'trust+.03@r data+5 surv.ebs+1', { cost: [16, 0], sets: 'farm_compensated' }),
      C('quiet', ['低調撲殺，避免蛋價恐慌', 'Cull quietly to avoid an egg panic', '卵の値上がりを避けるため、目立たず殺処分する'], ['野鳥不看新聞稿', 'Wild birds do not read press releases', '野鳥は発表文を読みません'], 'econ+.002 seed+10@t p(.5){cred-.05}{econ+.001}', { sets: 'farm_hushed', next: 'h5_worker@8' }),
    ]),

  E('h5_worker', '0-3', 'zoonotic respiratory', { tags: 'avian-influenza human-case', chain: true, c: 'YUN CHA PIF CYQ TNN', urgent: true, speaker: 'epi' },
    ['撲殺人員的體溫', "The culler's temperature", '殺処分作業員の体温'],
    ['一名臨時雇用的撲殺人員發燒咳嗽，自行在藥局買了退燒藥，照常去菜市場幫太太擺攤。他是人力公司派來的，名單上只有綽號和一支停話的門號。等找到他時，已經過了六天，檢體呈 H5 陽性。他的太太今天早上也開始咳嗽。',
      'A temporary culler came down with fever and cough, bought antipyretics at a pharmacy, and went on helping at his wife\'s market stall. He was sent by a labour agency whose list gave only a nickname and a disconnected number. It took six days to find him. His specimen is positive for H5. This morning his wife began to cough.',
      '臨時雇いの殺処分作業員が発熱と咳に見舞われ、薬局で解熱剤を買い、いつもどおり市場で妻の屋台を手伝っていました。派遣会社の名簿には、あだ名と使われていない電話番号しかありません。見つかるまで六日かかり、検体はH5陽性でした。今朝、妻も咳をし始めました。'],
    [
      C('novel', ['依新型A型流感流程通報 IHR，圍堵並公開', 'Notify under IHR as novel influenza A, contain and disclose', '新型インフルエンザとしてIHRに基づき通報し、封じ込めと公表を行う'], ['世界會看過來，這次他們會回信', 'The world will look your way, and this time write back', '世界が注目します。今度は返信も来るでしょう'], 'intl+8 cred+.04 asc:28@r alert+.12 econ-.008', { cost: [10, 3], sets: 'h5_notified' }),
      C('verify', ['先等太太的檢驗結果', 'Wait for the wife\'s result first', '妻の検査結果を待つ'], ['如果是陽性，那句話的分量完全不同', 'If she is positive, everything you say will weigh differently', '陽性なら、発表の重みはまるで変わります'], 'data+2 seed+10 cred-.02'),
      C('agency', ['要求人力公司負責造冊與監測', 'Make the labour agency register and monitor workers', '派遣会社に名簿の作成と健康観察を行わせる'], ['他們會再交一份綽號名單', 'They will hand in another list of nicknames', 'また、あだ名の名簿が届きます'], 'seed+18 data-3'),
    ]),

  E('bongkrek', '0-7', 'any', { tags: 'foodborne toxin', c: 'TPE NWT TXG KHH', w: 2, urgent: true, pick: 'random', speaker: 'epi' },
    ['沒有細菌的食物中毒', 'A food poisoning without bacteria', '細菌の見つからない食中毒'],
    ['{country}同一家餐廳的客人陸續出現嘔吐、肝衰竭，三天內兩人死亡。糞便培養全部陰性，檢體驗不出任何一種常見的菌。毒物科醫師凌晨傳來訊息：「症狀像粒線體被關掉了。去查河粉和泡發食材，問放了幾天、有沒有冰。」國內沒有這種毒素的標準品，最近的在國外一間大學實驗室。',
      'Diners at one restaurant in {country} develop vomiting and then liver failure; two are dead within three days. All stool cultures are negative, and none of the usual bacteria turn up. A toxicologist messages before dawn: "It looks as if someone switched off their mitochondria. Check the flat rice noodles and soaked ingredients. Ask how many days they sat, and whether they were chilled." Taiwan has no reference standard for this toxin; the nearest is in a university laboratory abroad.',
      '{country}の同じ飲食店の客に嘔吐と肝不全が相次ぎ、三日で二人が亡くなりました。便の培養はすべて陰性で、よくある菌は一つも検出されません。毒物専門医から未明に連絡がありました。「まるでミトコンドリアが止められたような症状です。ライスヌードルや水で戻した食材を調べ、何日置いたか、冷蔵したかを聞いてください」。国内にはこの毒素の標準品がなく、最も近いものは国外の大学の研究室にあります。'],
    [
      C('all', ['立即停業封存，公告同時段用餐者就醫，標準品以外交郵袋送來', 'Close and seal it, tell all diners from those days to seek care, fly in the standard by diplomatic bag', '直ちに営業停止・封鎖し、同時期の客に受診を呼びかけ、標準品を外交便で取り寄せる'], ['在還沒有答案時，先做對的事', 'Do the right thing before you have the answer', '答えが出る前に、正しいことを先に行います'], 'cred+.04 trust+.03 asc:14@t intl+2', { cost: [5, 2], sets: 'toxin_acted' }),
      C('wait', ['待檢驗確認後再公布店名', 'Name the restaurant only after laboratory confirmation', '検査で確定してから店名を公表する'], ['法務支持你，明天的晚餐客人不知道', 'Legal is with you; tomorrow\'s diners know nothing', '法務は支持します。明日の夕食の客は、何も知りません'], 'cred-.04 trust-.03', { sets: 'toxin_waited' }),
      C('local', ['食品安全屬地方權責，移請衛生局處理', 'Food safety is local; pass it to the health bureau', '食品安全は地方の所管として、衛生局に移管する'], ['組織圖是對的，病人不看組織圖', 'The chart is right; patients do not read charts', '組織図の上では正しい。患者は組織図を読みません'], 'local-6 trust-.02'),
    ]),

  E('noro_graduation', '0-7', 'enteric', { tags: 'foodborne waterborne school travel', c: 'PIF NAN ILA HUA', w: 4, pick: 'random', speaker: 'epi' },
    ['畢業旅行的第二夜', 'The second night of the graduation trip', '卒業旅行の二日目の夜'],
    ['{country}一家大型旅館，三所學校的畢旅學生半夜接連嘔吐，救護車來回跑了十一趟。發病曲線一柱擎天，像共同感染源；但有一所學校根本沒吃旅館的餐，只用過大廳的飲水機。旅館有三個水源：自來水、山泉水，以及老闆說「很久沒用了」的那口井。',
      'At a large hotel in {country}, students from three schools begin vomiting through the night, and ambulances make eleven trips. The epidemic curve is a single spike, as from a common source. But one school never ate at the hotel and used only the drinking fountain in the lobby. The hotel has three water sources: mains, a mountain spring, and a well the owner says has not been used for ages.',
      '{country}の大型ホテルで、三校の卒業旅行の生徒が夜中に次々と嘔吐し、救急車が十一往復しました。流行曲線は一本の鋭い山で、共通の感染源を示しています。ところが一校はホテルの食事をとっておらず、ロビーの給水機を使っただけでした。ホテルの水源は三つ。水道、湧き水、そして経営者が「ずっと使っていない」と言う井戸です。'],
    [
      C('water', ['封閉所有水源，採三處水樣與病患檢體比對', 'Shut every source and match samples from all three with patient specimens', '全水源を止め、三か所の水と患者検体を照合する'], ['證據會自己指出那口井', 'The evidence will point to the well by itself', '証拠がおのずと、あの井戸を指し示します'], 'data+6 cred+.02 npi:wash:3:21@t', { cost: [3, 0], sets: 'well_found' }),
      C('kitchen', ['先封廚房、採食餘檢體', 'Close the kitchen and sample leftovers', 'まず厨房を閉め、残った食品を採取する'], ['標準動作，方向錯了', 'Standard procedure in the wrong direction', '定石どおりですが、方向が違います'], 'seed+14 data-1'),
      C('home', ['讓學生盡快返家休息', 'Send the students home to rest', '生徒を早く帰宅させる'], ['病毒也搭上了遊覽車', 'The virus boards the coaches too', 'ウイルスも、バスに乗り込みます'], 'seed+20 seed+10@r trust-.01'),
    ]),

  E('melioidosis', '0-7', 'any', { tags: 'typhoon environmental', c: 'KHH PIF TNN', months: [6, 10], w: 1.5, pick: 'random', speaker: 'medical' },
    ['颱風過後的土味', 'The smell of earth after the typhoon', '台風の後の土の匂い'],
    ['颱風離開十天，{country}一家醫院送來八件通報，都是長者與糖尿病患者，肺炎惡化極快，已有三人過世。菌株是類鼻疽伯克氏菌，平常住在土裡，隨強風豪雨被捲進空氣和傷口。第一線慣用的抗生素無效，正確的藥在大醫院裡，而病人多半先去了巷口診所。',
      'Ten days after the typhoon, a hospital in {country} sends in eight notifications, all elderly or diabetic, with fast-moving pneumonia. Three have died. The organism is Burkholderia pseudomallei, which lives in soil until wind and rain carry it into air and wounds. The usual first-line antibiotics do not work. The right ones are at the big hospitals, and most patients went first to the clinic on the corner.',
      '台風が去って十日、{country}の病院から八件の届出がありました。いずれも高齢者か糖尿病患者で、肺炎が急速に進み、すでに三人が亡くなっています。原因は類鼻疽菌。ふだんは土の中にいて、暴風雨で空気中や傷口に入り込みます。通常の第一選択の抗菌薬は効きません。有効な薬は大病院にあり、患者の多くはまず街角の診療所を受診していました。'],
    [
      C('alert', ['對高屏與台南所有診所發布臨床警訊與用藥指引', 'Issue a clinical alert and treatment guide to every clinic in the south', '南部の全診療所に臨床警報と治療指針を出す'], ['一頁紙，寫清楚三件事', 'One page saying three things clearly', '一枚の紙に、三つのことを明確に書きます'], 'tx:30@r trust+.02 data+2', { cost: [1, 0], sets: 'melioid_alert' }),
      C('boots', ['災後清理人員發放雨鞋、口罩並宣導', 'Give clean-up crews boots, masks and advice', '災害清掃の従事者に長靴とマスクを配り、注意を呼びかける'], ['在疾病發生以前就出手', 'Acting before the disease does', '病気が起こる前に手を打ちます'], 'trust+.02@r', { cost: [2, 0] }),
      C('list', ['列入每週疫情週報', 'Include it in the weekly bulletin', '週報に掲載する'], ['醫師下週三會讀到', 'Doctors will read it next Wednesday', '医師が読むのは、来週の水曜日です'], 'trust-.01'),
    ]),

  E('hanta_rat', '0-7', 'zoonotic', { tags: 'rodent urban', c: 'TPE NWT KEE KHH', w: 3, pick: 'random', speaker: 'epi' },
    ['市場後巷的老鼠', 'Rats behind the market', '市場の裏通りのネズミ'],
    ['{country}一名傳統市場攤商確診漢他病毒出血熱，腎臟受損，目前洗腎中。住家與攤位周圍捕獲的二十一隻溝鼠，七隻驗出抗體。議員現場直播老鼠橫越水溝的畫面，標題寫著「鼠疫來了」。那是完全不同的病，但此刻沒有人想聽差別。',
      'A stallholder at a traditional market in {country} has hantavirus haemorrhagic fever and is on dialysis with kidney damage. Of twenty-one brown rats trapped around the home and stall, seven carry antibodies. A councillor livestreams a rat crossing the drain under the headline "The plague is here." That is an entirely different disease, but nobody wants to hear the distinction just now.',
      '{country}の市場の店主がハンタウイルス腎症候性出血熱と確定し、腎機能が低下して透析を受けています。自宅と店の周辺で捕獲したドブネズミ二十一匹のうち、七匹から抗体が検出されました。議員は側溝を横切るネズミを生中継し、「ペスト襲来」と題しました。まったく別の病気ですが、今は誰も違いを聞こうとしません。'],
    [
      C('clean', ['市場全面封食源、堵鼠洞，三十天複查', 'Remove food sources, block holes, recheck in thirty days', '市場全体で餌を断ち、穴をふさぎ、三十日後に再検査する'], ['不上鏡頭，但有效', 'Not photogenic, but it works', '絵にはなりませんが、効果はあります'], 'trust+.02 local+3 data+2', { cost: [4, 0], sets: 'rodent_control' }),
      C('poison', ['全市投放滅鼠藥', 'Put down rodenticide across the city', '市内全域に殺鼠剤を置く'], ['照片很好看，貓頭鷹先遭殃', 'Good pictures; the owls suffer first', '見栄えは良いのですが、先に犠牲になるのはフクロウです'], 'trust+.005 cred-.01', { cost: [3, 0] }),
      C('explain', ['開記者會說明漢他與鼠疫的不同', 'Hold a press conference on how hantavirus differs from plague', '会見でハンタとペストの違いを説明する'], ['科學課，學生不多', 'A science lesson with few students', '理科の授業です。生徒は多くありません'], 'info-.03 cred+.01'),
    ]),

  E('mpox_venue', '1-3', 'contact', { tags: 'mpox stigma community', c: 'TPE NWT TXG KHH TAO', pick: 'random', w: 5, speaker: 'epi' },
    ['診間裡的沉默', 'The silence in the consulting room', '診察室の沈黙'],
    ['{country}新增六例 M痘，其中四人不願說明接觸史。個管師知道原因：上一則新聞把疾病和性傾向綁在一起，留言區燒了三天。同志健康中心願意幫忙，條件是政府不要在週五晚上帶攝影機臨檢。每一位沉默的個案背後，可能有五到十位不知情的接觸者。',
      'Six new mpox cases in {country}, and four will not discuss their contacts. The case managers know why: the last news story tied the disease to sexual orientation, and the comments burned for three days. The LGBTQ+ health centre is willing to help, on condition that no one raids venues with cameras on a Friday night. Behind each silent case there may be five to ten contacts who do not know.',
      '{country}で新たに六例のエムポックスが確認され、四人が接触歴を話そうとしません。担当者には理由がわかっています。前回の報道が病気と性的指向を結びつけ、コメント欄が三日間荒れたのです。性的少数者の健康センターは、金曜の夜にカメラを連れて立ち入り検査をしないことを条件に、協力を申し出ています。沈黙する一人の背後に、何も知らない接触者が五人から十人いるかもしれません。'],
    [
      C('partner', ['由社群主導匿名通知與夜間接種站', 'Let the community lead anonymous notification and night vaccination', 'コミュニティ主導で匿名通知と夜間接種会場を運営する'], ['把鑰匙交給已經站在門裡的人', 'Give the key to those already inside the door', 'すでに扉の内側にいる人に、鍵を渡します'], 'asc:35@r uptake:45@r trust+.03 priv-5', { cost: [6, 1], sets: 'community_led' }),
      C('neutral', ['說明任何親密接觸都可能傳染，全民衛教', 'Stress that any close contact can transmit it; educate everyone', '誰でも密接な接触で感染し得ると説明し、広く啓発する'], ['正確，而最需要的人聽不見', 'Correct, and those who need it most cannot hear it', '正しい説明ですが、最も必要な人には届きません'], 'info-.02 trust+.01 seed+5'),
      C('raid', ['擴大稽查相關場所', 'Step up inspections of venues', '関連施設への立ち入りを強化する'], ['場所會搬家，名單不會跟著搬', 'Venues will move; the contact list will not follow', '店は移っても、名簿はついて来ません'], 'priv+8 trust-.03 seed+16 data-5', { sets: 'mpox_raids' }),
    ]),

  E('rabies_badger', '0-7', 'zoonotic', { tags: 'rabies wildlife indigenous', c: 'NAN TTT HUA PIF CYQ KHH', w: 3, pick: 'random', speaker: 'animal' },
    ['追著人跑的鼬獾', 'The ferret-badger that chased people', '人を追いかけるイタチアナグマ'],
    ['{country}山區一隻鼬獾白天闖進農舍，咬傷一位七十二歲的婦人後死亡。她用米酒沖了傷口，沒有告訴別人。獸醫隔天才在論壇上看到照片，檢驗是狂犬病陽性。發病後幾乎無藥可救，發病前打疫苗幾乎都來得及。附近三個部落，還有四十多隻沒打疫苗的獵犬。',
      'In the mountains of {country}, a ferret-badger enters a farmhouse in daylight, bites a seventy-two-year-old woman and dies. She rinses the wound with rice wine and tells no one. A vet sees the photograph on a forum the next day, and the animal tests positive for rabies. Once symptoms begin almost nothing can be done; before that, vaccine nearly always works. Three nearby villages keep more than forty unvaccinated hunting dogs.',
      '{country}の山あいで、昼間に農家へ入り込んだイタチアナグマが七十二歳の女性をかみ、その後死にました。女性は傷口を米酒で洗い、誰にも話しませんでした。翌日、獣医師がネットの掲示板で写真に気づき、検査で狂犬病陽性とわかりました。発症すればほぼ助かりませんが、発症前のワクチンはほとんど間に合います。近くの三つの部落には、未接種の猟犬が四十頭余りいます。'],
    [
      C('today', ['今日上山：為她接種，並替所有獵犬打疫苗', 'Go up today: treat her and vaccinate every hunting dog', '今日中に山へ入り、女性への接種と全猟犬の予防注射を行う'], ['獵人會先看你怎麼對待他們的狗', 'The hunters will first watch how you treat their dogs', '猟師たちはまず、犬の扱い方を見ています'], 'trust+.05@t data+2', { cost: [3, 0], sets: 'mountain_vet' }),
      C('mass', ['全國犬貓疫苗緊急調度與登記', 'Launch emergency dog and cat vaccination nationwide', '全国で犬猫の緊急接種と登録を進める'], ['都市的狗先排隊，因為主人先看到新聞', 'City dogs queue first, since their owners saw the news first', '先に並ぶのは都会の犬です。飼い主が先にニュースを見たからです'], 'trust+.02 alert+.03 supply-2', { cost: [10, 0] }),
      C('cull', ['獵捕山區鼬獾', 'Trap ferret-badgers in the hills', '山のイタチアナグマを捕獲する'], ['做了很多事的樣子', 'Looks like doing a great deal', '多くのことをしているように見えます'], 'funds-5 cred-.03 intl-2'),
    ]),

  E('je_pigfarm', '0-5', 'vector', { tags: 'japanese-encephalitis adult', c: 'KHH PIF TNN CHA TXG', months: [5, 8], w: 2, pick: 'random', speaker: 'epi' },
    ['五月的黃昏與水稻田', 'Rice fields at dusk in May', '五月の夕暮れと水田'],
    ['{country}今年首例日本腦炎，是一位五十多歲的業務主管，每天傍晚沿著水稻田慢跑，路的盡頭是豬舍。這一代人沒有打過足夠的疫苗。他醒過來了，但認不出太太。全國高風險區域的成年人約有數十萬，自費疫苗一劑一千多元。',
      'This year\'s first Japanese encephalitis case in {country} is a sales manager in his fifties who jogged every evening beside the rice fields, on a road that ends at a pig farm. His generation never had the full vaccine course. He has woken up, but does not recognise his wife. Several hundred thousand adults live in high-risk areas, and a private dose costs over NT$1,000.',
      '{country}で今年初の日本脳炎患者は、五十代の営業管理職です。毎日夕方、水田沿いを走り、道の終わりには豚舎がありました。この世代は十分な回数のワクチンを受けていません。意識は戻りましたが、妻の顔がわかりません。高リスク地域に住む成人は数十万人、自費の接種は一回千元を超えます。'],
    [
      C('target', ['補助豬舍、水田周邊高風險成人接種', 'Subsidise vaccine for adults near pig farms and paddies', '豚舎や水田周辺の高リスク成人の接種を補助する'], ['便宜的預防，看不見的成果', 'Cheap prevention with invisible results', '安価な予防です。成果は目に見えません'], 'uptake:45@t trust+.02', { cost: [7, 0] }),
      C('trap', ['加強誘蚊燈監測與畜舍周邊防治', 'Add light traps and control around the pens', 'ライトトラップの監視と畜舎周辺の防除を強化する'], ['早點知道，晚點發生', 'Know earlier, so that it happens later', '早く知れば、発生を遅らせられます'], 'npi:vector:2:45@r surv.ebs+1', { cost: [5, 0] }),
      C('advise', ['發布新聞稿：避免黃昏於畜舍附近活動', 'Issue a press release: avoid livestock areas at dusk', '報道発表を行い、夕方の畜舎付近を避けるよう呼びかける'], ['跑步的人不看新聞稿', 'Joggers do not read press releases', '走る人は、報道発表を読みません'], 'alert+.01'),
    ]),

  E('ebola_transit', '1', 'contact zoonotic', { tags: 'vhf border isolation', c: 'TAO', w: 6, urgent: true, speaker: 'border' },
    ['轉機旅客的二十一天', "A transit passenger's twenty-one days", '乗り継ぎ客の二十一日間'],
    ['一名從疫區國家轉機返台的志工醫師，抵達十小時後發燒三十八度六。這位醫師在當地照顧過一位後來死亡的病人，防護完整，只有一次「手套好像破了」。應變醫院的高規格隔離病房已經備妥，二十四位醫護自願報名，其中六位的家人打電話來，請你不要批准。',
      'A volunteer doctor who returned to Taiwan by way of an outbreak country develops a fever of 38.6 ten hours after landing. The doctor had cared for a patient who later died, in full protection, except for one moment when "the glove may have torn." The high-level isolation unit at the designated hospital is ready. Twenty-four staff have volunteered. The families of six of them have phoned to ask you not to approve it.',
      '流行国から乗り継いで帰国したボランティアの医師が、到着の十時間後に三十八度六分の熱を出しました。現地で、のちに亡くなった患者を診ており、防護は完全でしたが、一度だけ「手袋が破れたかもしれない」瞬間がありました。応変病院の高度隔離病室は準備が整い、二十四人の医療者が志願しています。そのうち六人の家族から、許可しないでほしいと電話がありました。'],
    [
      C('team', ['由受過訓練者依序編組，三人一班相互監看穿脫', 'Roster only the trained, three to a shift, watching each other gown and degown', '訓練を受けた者で編成し、三人一組で着脱を互いに確認する'], ['勇氣要靠程序保護', 'Courage needs procedure to protect it', '勇気は、手順によって守られます'], 'hcw+.03 cred+.03 trust+.02 burn+3', { cost: [9, 0], sets: 'hlcu_ready' }),
      C('nearest', ['就近送機場附近醫院', 'Send the patient to the nearest hospital', '空港近くの病院へ搬送する'], ['近二十分鐘，遠一個層級', 'Twenty minutes closer and one level below', '二十分近く、一段階低い設備です'], 'p(.35){seed+3 hcw-.06 conf-.06}{cred+.01}'),
      C('name', ['應媒體要求公布職業與服務機構', 'Give the press the patient\'s profession and institution', '報道の求めに応じ、職業と所属を公表する'], ['下一位志工會再想一想要不要說', 'The next volunteer will think twice before telling you', '次のボランティアは、申告をためらうでしょう'], 'priv+7 hcw-.03 trust-.01'),
    ]),
];
