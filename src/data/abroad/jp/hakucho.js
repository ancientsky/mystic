// Japan 2 — 渡りの空 / The Sky Road.
// Highly pathogenic avian influenza on a layer farm in southern Kyushu: culling within 24 hours, a disaster-relief request
// to the Self-Defense Forces, three ministries with three maps, and wild birds that a January cold wave pushes further south (act 4 ends in January, before the northward return).
// Fictional: Kirio city, its farms and lake, and influenza A(H5N4) "Kirio clade". No detail of adaptation is given anywhere.
import { author, C, L, scenario, caseFile, xTable, xTimeline } from '../shared-a.js';

const { E, END, MOD, events, id } = author('jp', 'hakucho');

// ---- Act 1: 初動 / The first seventy-two hours ------------------------------------------------------------------------
E('e01', 1, 'maff', { tags: 'signal one-health', urgent: 1, major: 1 },
  ['十二萬隻蛋雞，簡易檢查陽性', 'A hundred and twenty thousand hens, rapid test positive', '採卵鶏十二万羽、簡易検査陽性'],
  ['清晨五點，霧生市一座蛋雞場通報死雞暴增。家畜保健衛生所的獸醫到場，十三隻裡十一隻簡易檢查陽性。基因檢查要到今晚才有結果，而縣對策本部的成立、人員的召集、掩埋地點的確認，每一項都要幾個小時。',
    'At five in the morning a layer farm in Kirio reports a jump in dead hens. The veterinarian from the livestock hygiene service centre finds eleven of thirteen rapid tests positive. Genetic confirmation comes tonight. Setting up the prefectural headquarters, calling in staff and confirming a burial site each take hours.',
    '午前五時、霧生市の採卵鶏農場から、死ぬ鶏が急に増えたと通報がありました。家畜保健衛生所の獣医師が入り、簡易検査は十三羽中十一羽が陽性。遺伝子検査の結果は今夜です。県対策本部の設置、動員、埋却地の確認には、どれも数時間かかります。'],
  [C('now', ['不等確診，立刻成立對策本部並召集人員', 'Set up headquarters and call in staff now, before confirmation', '確定を待たず、直ちに対策本部を設置して動員をかける'], ['如果是陰性，六百人白跑一趟', 'If it is negative, six hundred people came for nothing', '陰性なら、六百人が空振りになる'], 'm.coord+5 sim.source+1 ho.seed-1 f.early_hq', { cost: [4, 1] }),
    C('prep', ['只做準備：盤點防護衣與重機具，等結果', 'Prepare only: count suits and machinery, and wait', '準備だけ進める。防護服と重機を確認し、結果を待つ'], ['穩當；撲殺會晚半天開始', 'Sound. Culling starts half a day later', '堅実。殺処分の開始は半日遅れる'], 'm.coord+2 seed+2'),
    C('wait', ['等基因檢查確診', 'Wait for genetic confirmation', '遺伝子検査の確定を待つ'], ['雞舍的風扇整夜都在轉', 'The shed fans run all night', '鶏舎の換気扇は一晩じゅう回っている'], 'sim.source-1 seed+5 ho.seed+1 cred-.02')]);

E('e02', 1, 'pref', { tags: 'logistics workforce' },
  ['二十四小時撲殺，誰去', 'Culling within twenty-four hours: who goes', '二十四時間以内の殺処分、誰が行くか'],
  ['防疫指針的目標是二十四小時內完成撲殺、七十二小時內完成掩埋。算下來要六百人、三班輪替。縣府人事課有一份名冊：土木、稅務、圖書館，每個課都要派人。名冊裡有人五十九歲，有人有氣喘。',
    'The guideline sets a target of culling within 24 hours and burial within 72. That means six hundred people in three shifts. Personnel has a roster drawn from every division: civil works, tax, the library. Some on it are fifty-nine. Some have asthma.',
    '防疫指針の目安は、二十四時間以内の殺処分、七十二時間以内の埋却です。必要なのは六百人、三交代。人事課には全庁の動員名簿があります。土木、税務、図書館。名簿には五十九歳の人も、ぜんそくの人もいます。'],
  [C('screen', ['先做健康問診與防護衣穿脫訓練再上場', 'Health screening and suit training before anyone goes in', '問診と防護服の着脱訓練を済ませてから現場に入れる'], ['第一班晚三小時進場', 'The first shift enters three hours late', '第一班の入場が三時間遅れる'], 'sim.ipc+1 trust+.02 m.front+2 ho.seed-1 f.screened'),
    C('all', ['照名冊全員動員', 'Mobilise the whole roster as written', '名簿どおり全員を動員する'], ['趕得上二十四小時', 'The 24-hour target is met', '二十四時間の目安に間に合う'], 'sim.source+1 m.front+5 p(.4){seed+4 f.culler_ill}{}'),
    C('contract', ['委託民間業者為主，縣職員支援', 'Use contractors mainly, with prefectural staff in support', '民間事業者を主体とし、県職員は支援に回る'], ['業者的派遣工是誰、住哪裡，縣府不清楚', 'Who the contractor\'s casual workers are, and where they live, the prefecture does not know', '事業者の派遣作業員が誰でどこに住むのか、県は把握していない'], 'm.front-3 sim.trace-1 ho.intel-1', { cost: [12, 0] })]);

E('e03', 1, 'pref', { tags: 'sdf governance', major: 1 },
  ['災害派遣的三個要件', 'The three conditions for a disaster-relief dispatch', '災害派遣の三要件'],
  ['要不要請求自衛隊？危機管理監提醒知事：災害派遣看的是緊急性、公共性、非代替性。「非代替性」的意思是，你得先證明自己做不到。附近還有三座養雞場，共四十萬隻。',
    'Should the governor ask for the Self-Defense Forces? The crisis management director reminds him that a dispatch turns on urgency, public interest and the absence of any alternative. The last means showing first that you cannot do it yourselves. Three more farms nearby hold four hundred thousand birds.',
    '自衛隊に要請するか。危機管理監が知事に念を押します。災害派遣の要件は、緊急性、公共性、非代替性。「非代替性」とは、自分たちではできないと先に示すことです。近くにはあと三つの養鶏場があり、合わせて四十万羽います。'],
  [C('request', ['立刻請求，範圍限於撲殺支援七十二小時', 'Request now, limited to 72 hours of culling support', '直ちに要請する。殺処分の支援に限り、七十二時間'], ['隊員不做掩埋與消毒，那些仍是縣的工作', 'The troops do not bury or disinfect. That stays with the prefecture', '隊員は埋却と消毒はしない。そこは県の仕事として残る'], 'sim.source+1 m.front-6 m.coord+4 ho.seed-1 f.sdf', { cost: [0, 3] }),
    C('standby', ['先請聯絡官進駐，視第二場再請求', 'Ask for a liaison officer now and decide if a second farm falls', '連絡幹部の派遣だけ受け、二例目が出たら要請する'], ['省下政治成本，也省下六小時', 'It saves political cost. It also spends six hours', '政治的な負担は減る。六時間を使うことにもなる'], 'm.coord+2', { cost: [0, 1] }),
    C('own', ['這一場縣府自己來', 'The prefecture handles this one alone', 'この一例は県だけで対応する'], ['職員的第二班還沒到，第一班已經做了十四小時', 'The second shift has not arrived and the first has worked fourteen hours', '第二班が着く前に、第一班はもう十四時間働いている'], 'm.front+10 seed+4 p(.5){f.culler_ill}{}')]);

E('e04', 1, 'hc', { tags: 'workers surveillance equity' },
  ['十天的健康觀察', 'Ten days of health monitoring', '十日間の健康観察'],
  ['保健所要對所有進過雞舍的人做十天健康觀察。縣職員有名冊。農場自己的十四名員工裡有九位是越南與印尼籍的技能實習生，住在場內宿舍。監理團體的翻譯下週才有空。',
    'The health centre must monitor everyone who entered the sheds for ten days. The prefectural staff are on a roster. Of the farm\'s own fourteen workers, nine are technical intern trainees from Vietnam and Indonesia who live in a dormitory on site. The supervising organisation\'s interpreter is free next week.',
    '保健所は、鶏舎に入った全員を十日間、健康観察します。県職員は名簿があります。農場の従業員十四人のうち九人はベトナムとインドネシアからの技能実習生で、場内の寮に住んでいます。監理団体の通訳が空くのは来週です。'],
  [C('interp', ['當天找醫療通譯，用母語說明並每天聯絡', 'Find medical interpreters today and check in daily in their own languages', '今日中に医療通訳を手配し、母語で説明して毎日連絡する'], ['他們最想問的是：這幾週有沒有薪水', 'What they most want to know is whether they will be paid these weeks', '彼らが一番聞きたいのは、この数週間の賃金のこと'], 'trust+.02 sim.ascertain+.05 ho.intel+1 f.interns_ok', { cost: [2, 0] }),
    C('form', ['發日文健康觀察表，請場主代為轉達', 'Hand out the Japanese form and ask the owner to explain', '日本語の健康観察票を配り、農場主に説明を頼む'], ['表格每天都寫「無」', 'Every form says "none", every day', '票には毎日「なし」と書かれる'], 'sim.ascertain-.03 ho.intel-1'),
    C('staff', ['先顧縣職員，農場員工由場主負責', 'Cover the prefectural staff; leave farm workers to the owner', '県職員を優先し、農場の従業員は農場主に任せる'], ['暴露最久的是每天撿死雞的人', 'The longest exposure belongs to those who picked up dead hens every day', '最も長く曝露していたのは、毎日死んだ鶏を拾っていた人たち'], 'seed+3 trust-.02 f.interns_missed')]);

E('e05', 1, 'maff', { tags: 'logistics environment' },
  ['埋在哪裡', 'Where to bury them', 'どこに埋めるか'],
  ['農場預定的掩埋地挖到一公尺就出水。隔壁地主說：我的井在下游。市焚化爐一天只能多燒三萬隻，而且要和一般垃圾排隊。農林水產省可以調移動式焚化設備，三天後到。',
    'The farm\'s planned burial plot strikes water a metre down. The neighbouring landowner says his well is downstream. The city incinerator can take thirty thousand extra birds a day, queued behind household waste. The agriculture ministry can send mobile incinerators, arriving in three days.',
    '農場が確保していた埋却地は、一メートル掘ると水が出ました。隣の地主は言います。うちの井戸は下流だ。市の焼却施設で追加で焼けるのは一日三万羽、家庭ごみの後ろに並びます。農林水産省は移動式焼却装置を手配できますが、到着は三日後です。'],
  [C('public', ['改用縣有地，並向周邊住民說明、做水質監測', 'Move to prefectural land, brief the neighbours and monitor the water', '県有地に切り替え、周辺住民に説明して水質を監視する'], ['說明會開到晚上十一點', 'The residents meeting runs until eleven at night', '住民説明会は夜十一時まで続く'], 'trust+.02 m.coord+3 sim.source+1', { cost: [6, 1] }),
    C('burn', ['封進密閉容器，分批送焚化爐', 'Seal them in containers and send them to the incinerator in batches', '密閉容器に詰め、焼却施設へ分けて運ぶ'], ['七十二小時的目標守不住', 'The 72-hour target is missed', '七十二時間の目安は守れない'], 'sim.source+1 m.front+4 econ-.002', { cost: [9, 0] }),
    C('dig', ['原地掩埋，加鋪防水布', 'Bury on the farm with extra sheeting', '農場内に埋却し、防水シートを重ねる'], ['快。井水的事三個月後才會知道', 'Quick. The well will tell in three months', '早い。井戸のことは三か月後に分かる'], 'sim.source+1 p(.35){trust-.04 conf-.02}{}')]);

E('e06', 1, 'pref', { tags: 'economy movement' },
  ['十公里內的雞蛋', 'Eggs within ten kilometres', '十キロ圏内の卵'],
  ['三公里內禁止移動，十公里內禁止運出。圈內有二十二座農場，每天產八十萬顆蛋。超市已經貼出「每人限購一盒」。業者可以申請例外協議，經檢查後出貨，但家畜保健衛生所的獸醫全在撲殺現場。',
    'Movement is banned within three kilometres and shipment within ten. Twenty-two farms inside the ring lay eight hundred thousand eggs a day. Supermarkets have put up "one carton per customer". Farms may apply for an exemption after inspection, but every veterinarian is at the culling site.',
    '三キロ圏は移動制限、十キロ圏は搬出制限。圏内には二十二の農場があり、一日八十万個の卵が出ます。スーパーには「お一人様一パック」の貼り紙。検査を受ければ例外協議で出荷できますが、家畜保健衛生所の獣医師は全員、殺処分の現場です。'],
  [C('vets', ['向鄰縣借調獸醫，專做例外檢查', 'Borrow veterinarians from neighbouring prefectures for exemption inspections', '近隣県から獣医師の応援を受け、例外協議の検査に充てる'], ['鄰縣也在候鳥的路線上', 'The neighbours lie under the same flyway', '隣県も同じ渡りのルートの下にある'], 'econ+.006 m.coord+3 m.request+3', { cost: [3, 1] }),
    C('strict', ['圈內一律停止出貨', 'Stop all shipments in the ring', '圏内の出荷をすべて止める'], ['蛋每天照下，倉庫第五天就滿', 'The hens keep laying and the stores fill on day five', '卵は毎日産まれ、倉庫は五日目に満杯になる'], 'econ-.01 sim.source+1 m.request-4'),
    C('paper', ['以書面審查放行', 'Clear shipments on paperwork alone', '書類審査だけで出荷を認める'], ['快；集蛋車會一天跑五座農場', 'Fast. An egg lorry visits five farms a day', '早い。集卵車は一日に五つの農場を回る'], 'econ+.008 sim.source-1 seed+3 f.paper_eggs')]);

E('e07', 1, 'pref', { tags: 'comms privacy' },
  ['直升機與農場的名字', 'The helicopter and the name of the farm', 'ヘリコプターと農場の名前'],
  ['縣府慣例只公布到市町村，不公布農場名。但電視台的直升機已經在上空盤旋，白色防護衣排成一列的畫面今晚會上全國新聞。場主的女兒在學校被同學問：那是不是你家？',
    'By custom the prefecture names the municipality and not the farm. A television helicopter is already circling, and tonight a line of white suits will be on the national news. At school the owner\'s daughter is asked whether that is her house.',
    '県の慣例では、公表は市町村名までで、農場名は出しません。けれどテレビ局のヘリコプターがもう上空を回っていて、白い防護服の列は今夜の全国ニュースに流れます。農場主の娘さんは学校で聞かれました。あれ、あなたの家でしょう。'],
  [C('ask', ['請媒體勿接近農場與空拍，每天定時提供畫面', 'Ask the media to keep away and not film from the air, and supply footage daily', '農場への接近と空撮の自粛を求め、毎日決まった時刻に映像を提供する'], ['多數媒體會配合', 'Most outlets will go along', '大半の社は応じる'], 'trust+.02 m.request+3 info-.02'),
    C('name', ['公布農場名，避免周邊農場被誤認', 'Name the farm, so that neighbours are not mistaken for it', '農場名を公表し、周辺農場が誤解されないようにする'], ['下一位發現死雞的場主會多想一晚', 'The next owner who finds dead hens will think about it for one more night', '次に死んだ鶏を見つけた農場主は、一晩余計に迷う'], 'trust-.01 sim.ascertain-.04 ho.seed+1 f.farm_named'),
    C('quiet', ['不回應媒體', 'Give the media nothing', '報道には対応しない'], ['直升機明天還會來', 'The helicopter will be back tomorrow', 'ヘリコプターは明日も来る'], 'info+.04 trust-.02')]);

// ---- Act 2: 災害派遣 / Dispatch ---------------------------------------------------------------------------------------
E('e08', 2, 'maff', { tags: 'policy economy' },
  ['第二場、第三場', 'The second farm, and the third', '二例目、三例目'],
  ['一週內又有兩座農場陽性，其中一座是八十萬隻的大型農場。業界提出「分割管理」：事先把雞舍分區、人車分流，出事時只撲殺發病的那一區。這座農場上個月提出了申請，文件還在審。',
    'Two more farms are positive within a week, one with eight hundred thousand birds. The industry has been asking for "compartmentalised management": sheds divided in advance, with separate staff and vehicles, so that only the affected section is culled. This farm applied last month. The papers are still under review.',
    '一週間でさらに二農場が陽性になりました。一つは八十万羽の大規模農場です。業界が求めてきたのが「分割管理」。あらかじめ鶏舎を区分し、人と車の動線を分けておけば、発生時の殺処分はその区画だけで済みます。この農場は先月申請を出していて、書類はまだ審査中です。'],
  [C('all', ['申請未核准，依規定全場撲殺', 'The application was not approved: cull the whole farm as the rule requires', '申請は未承認。規定どおり全羽を殺処分する'], ['八十萬隻，需要自衛隊再留五天', 'Eight hundred thousand birds, and five more days of troops', '八十万羽。自衛隊にあと五日残ってもらうことになる'], 'sim.source+2 econ-.012 m.front+8 ho.seed-1', { cost: [15, 2] }),
    C('split', ['現場查核動線，確實分離才認可分割', 'Inspect the flows on site and accept the split only if separation is real', '動線を現地で確認し、実際に分離されていれば分割を認める'], ['查核要一天。病毒不等人', 'The inspection takes a day. The virus is not waiting', '確認に一日。ウイルスは待ってくれない'], 'sim.source+1 econ-.004 m.request+4 p(.3){seed+5 sim.source-1}{}', { cost: [2, 1] }),
    C('trust', ['採信業者說法，只撲殺一區', 'Take the operator\'s word and cull one section', '事業者の説明を信じ、一区画だけ殺処分する'], ['蛋價會感謝你', 'The egg price will thank you', '卵の値段は感謝してくれる'], 'econ+.006 sim.source-2 seed+8 ho.seed+1 ho.var+1')]);

E('e09', 2, 'hc', { tags: 'cases workforce', urgent: 1, major: 1 },
  ['稅務課的人發燒了', 'A man from the tax division has a fever', '税務課の職員が発熱した'],
  ['撲殺後第四天，稅務課一位五十二歲的職員發燒到三十八度七。他在第一班，負責在雞舍內抓雞。他已經回辦公室上了兩天班。同一班還有四十人。',
    'Four days after the cull a fifty-two-year-old from the tax division has a temperature of 38.7. He was on the first shift, catching birds inside the shed. He has been back at his desk for two days. Forty others were on the same shift.',
    '殺処分から四日目、税務課の五十二歳の職員が三十八度七分の熱を出しました。第一班で、鶏舎の中で鶏を捕まえる係でした。すでに二日間、職場に戻って働いています。同じ班にはあと四十人います。'],
  [C('full', ['當天檢驗、住院，並對同班四十人投予預防性抗病毒藥', 'Test and admit today, and give the forty on his shift preventive antivirals', '当日中に検査と入院。同じ班の四十人に抗ウイルス薬を予防投与する'], ['同時通知全體動員人員：有同事發病了', 'And tell every mobilised worker that a colleague is ill', '動員された全員にも伝える。同僚が発症した、と'], 'sim.trace+1 sim.care+1 trust+.03 ho.seed-1 ho.intel+1 f.told_team', { cost: [4, 0] }),
    C('quiet', ['檢驗，但結果出來前不對外也不對內說', 'Test, and say nothing inside or outside until the result is in', '検査はする。結果が出るまで庁内にも外にも伏せる'], ['明天第三班就要進場，有人會聽到風聲', 'The third shift goes in tomorrow, and someone will have heard', '明日は第三班が入る。噂はもう届いている'], 'trust-.03 info+.03 m.front+4'),
    C('flu', ['先當季節流感，請他在家休息', 'Treat it as seasonal flu and send him home to rest', '季節性インフルエンザとみて、自宅で休ませる'], ['現在確實是流感季', 'It is, after all, the flu season', '実際、今はインフルエンザの季節だ'], 'seed+6 ho.seed+1 ho.intel-1 cred-.02 f.missed_case')]);

E('e10', 2, 'mhlw', { tags: 'law science', major: 1 },
  ['這個亞型不在條文裡', 'This subtype is not in the statute', 'この亜型は条文にない'],
  ['JIHS 確認：人類檢體為 A(H5N4)。感染症法的二類只列了 H5N1 與 H7N9，其他禽流感屬四類，不能勸告住院。病人願意住院，但他的太太今天早上也開始咳嗽。',
    'JIHS confirms A(H5N4) in the human specimen. The Infectious Diseases Control Law lists only H5N1 and H7N9 in category 2. Other avian influenza is category 4, with no power to recommend admission. The patient is willing to be admitted. This morning his wife began to cough.',
    'JIHSが確認しました。ヒトの検体はA(H5N4)。感染症法の二類にあるのはH5N1とH7N9だけで、ほかの鳥インフルエンザは四類、入院の勧告はできません。本人は入院に同意しています。けさ、奥さんも咳をし始めました。'],
  [C('designate', ['以政令定為指定感染症', 'Designate it by cabinet order', '政令で指定感染症に定める'], ['醫療費由公費負擔，住院勸告有了依據', 'Care is paid from public funds and admission can be recommended', '医療費は公費負担となり、入院勧告の根拠ができる'], 'sim.quarantine_fix+1 sim.care+1 m.coord+3 ho.intel+1 f.designated', { cost: [0, 3] }),
    C('voluntary', ['維持四類，靠本人同意與保健所的說服', 'Keep it in category 4 and rely on consent and persuasion', '四類のまま、本人の同意と保健所の説得に頼る'], ['目前每個人都同意。目前', 'So far everyone has agreed. So far', '今のところ全員が同意している。今のところ'], 'm.front+4 p(.35){seed+5}{}'),
    C('wait', ['等確認是否人傳人再決定', 'Decide once person-to-person spread is confirmed or excluded', '人から人への感染の有無が分かってから決める'], ['確認需要的，正是你還沒有的權限', 'Confirming it needs exactly the powers you do not yet have', '確認に必要なのは、まだ手元にない権限そのもの'], 'seed+4 cred-.02 ho.seed+1')]);

E('e11', 2, 'mhlw', { tags: 'comms one-health', major: 1 },
  ['兩個部會，一場還是兩場記者會', 'Two ministries: one press conference or two', '二つの省、会見は一つか二つか'],
  ['厚生勞動省要公布人類病例。農林水產省希望分開辦，並在新聞稿第一行寫上「食用雞肉與雞蛋不會感染」。兩句話都是真的，問題是哪一句放前面。',
    'The health ministry must announce a human case. The agriculture ministry would rather hold a separate conference and put "eating chicken and eggs does not cause infection" in the first line. Both sentences are true. The question is which goes first.',
    '厚生労働省はヒトの患者を公表します。農林水産省は会見を分け、発表文の一行目に「鶏肉や卵を食べて感染することはありません」と書きたいと言います。どちらの文も本当です。問題は、どちらを先に置くかです。'],
  [C('joint', ['聯合記者會：先說誰有風險，再說誰沒有', 'One joint conference: first who is at risk, then who is not', '合同会見にする。まず誰にリスクがあるか、次に誰にないか'], ['兩省的課長要花一晚對稿', 'Two directors spend the night agreeing the script', '両省の課長が一晩かけて原稿を合わせる'], 'trust+.04 cred+.02 m.coord+5 info-.03 f.joint_press', { cost: [0, 2] }),
    C('split', ['各辦各的', 'Each holds its own', 'それぞれ別に開く'], ['記者會把兩份新聞稿並排，找不一樣的地方', 'Reporters lay the two releases side by side and look for the differences', '記者は二つの発表文を並べ、食い違いを探す'], 'info+.04 trust-.02 m.coord-5'),
    C('food', ['以食品安全訊息為主，病例放在第三段', 'Lead with food safety and put the case in the third paragraph', '食品の安全を前面に出し、患者の件は三段落目に置く'], ['雞肉銷量守住了', 'Chicken sales hold', '鶏肉の売上は守られる'], 'econ+.006 trust-.04 cred-.03 ho.intel-1')]);

E('e12', 2, 'maff', { tags: 'economy incentives' },
  ['手當金的減額', 'Reducing the compensation', '手当金の減額'],
  ['撲殺的雞隻由國家支付手當金。調查發現第三座農場的防鳥網破了兩個月沒修，依規定可以減額。農政課長說：減了，下一位場主發現死雞時，會先想到這件事。',
    'The state pays compensation for culled birds. Investigators find that the third farm left its bird netting torn for two months, which under the rules allows a reduction. The head of the agriculture division says: reduce it, and the next owner who finds dead hens will think of this first.',
    '殺処分された鶏には、国から手当金が支払われます。調査の結果、三例目の農場は防鳥ネットの破れを二か月放置していました。規定上は減額の対象です。農政課長は言います。減額すれば、次に死んだ鶏を見つけた農場主は、まずこのことを思い出します。'],
  [C('report', ['飼養衛生缺失照減，但「主動及早通報」全額加回', 'Reduce for the hygiene lapse and restore it in full for prompt reporting', '衛生管理の不備は減額し、早期の自主通報には全額を上乗せして戻す'], ['公式要寫得讓場主一眼看懂', 'The formula must be one an owner can read at a glance', '農場主が一目で分かる計算式にしなければならない'], 'sim.ascertain+.06 m.request+5 ho.seed-1 f.report_reward', { cost: [5, 1] }),
    C('cut', ['依規定減額', 'Reduce it as the rules say', '規定どおり減額する'], ['公平。通報會慢下來', 'Fair. Reports will slow', '公平ではある。通報は遅くなる'], 'sim.ascertain-.05 m.request-5 ho.seed+1'),
    C('full', ['這次全額給付', 'Pay in full this once', '今回は全額を支払う'], ['防鳥網明年還是破的', 'Next year the netting is still torn', '来年も防鳥ネットは破れたまま'], 'm.request+2 sim.source-1', { cost: [8, 0] })]);

E('e13', 2, 'hc', { tags: 'workers equity' },
  ['不敢去看醫生的實習生', 'The trainee who is afraid to see a doctor', '受診をためらう実習生'],
  ['農場的一位技能實習生發燒三天，躲在宿舍裡。同鄉透過翻譯說：他怕被送回國，他還欠仲介一年的債。農場停業後，實習生的工作與住處都懸著。',
    'One of the farm\'s trainees has had a fever for three days and is hiding in the dormitory. A compatriot says through the interpreter that he is afraid of being sent home with a year of broker\'s debt still to pay. With the farm closed, the trainees\' work and housing are both in doubt.',
    '農場の技能実習生の一人が三日間熱を出し、寮にこもっています。同郷の仲間が通訳を通じて言いました。帰国させられるのが怖いんです。仲介業者への借金があと一年分残っています。農場が休業し、実習生の仕事も住まいも宙に浮いています。'],
  [C('assure', ['書面保證：就醫與檢驗不影響在留資格，醫療費公費，並協調轉職', 'Give written assurance: care does not affect residence status, costs are public, and help with a transfer of workplace', '書面で伝える。受診は在留資格に影響せず、医療費は公費。実習先の変更も調整する'], ['要出入國在留管理局與監理團體一起蓋章', 'Immigration and the supervising organisation must both stamp it', '出入国在留管理庁と監理団体、両方の印が要る'], 'trust+.03 sim.ascertain+.05 sim.trace+1 ho.seed-1 f.interns_ok', { cost: [2, 2] }),
    C('visit', ['保健師帶翻譯到宿舍訪視', 'A nurse visits the dormitory with an interpreter', '保健師が通訳を連れて寮を訪ねる'], ['他開了門', 'He opens the door', '彼はドアを開けた'], 'trust+.01 sim.ascertain+.03', { cost: [1, 0] }),
    C('owner', ['請場主帶他去診所', 'Ask the owner to take him to a clinic', '農場主に診療所へ連れて行くよう頼む'], ['場主自己也在應付銀行', 'The owner is busy with his bank', '農場主も銀行への対応で手一杯'], 'seed+4 trust-.02 ho.seed+1 f.interns_missed')]);

E('e14', 2, 'pref', { tags: 'workforce mental-health' },
  ['第三班回來以後', 'After the third shift came back', '第三班が戻ってから'],
  ['產業醫的報告：動員職員裡有三成說睡不著，有人聽到雞叫就想吐。圖書館的一位司書說她這輩子沒殺過任何東西。還有兩座農場等著處理，人事課問：同一批人還能不能再派一次？',
    'The occupational physician reports that three in ten mobilised staff cannot sleep and some feel sick at the sound of a hen. A librarian says she had never killed anything in her life. Two farms are still waiting. Personnel asks whether the same people can be sent again.',
    '産業医の報告です。動員された職員の三割が眠れないと訴え、鶏の声で吐き気がするという人もいます。図書館の司書は、生まれてから一度も生き物を殺したことがなかったと話しました。残る農場は二つ。人事課が聞きます。同じ職員をもう一度出せますか。'],
  [C('rotate', ['不重複派遣，改由其他縣與團體支援，並提供心理諮商', 'No second tours: bring in other prefectures and associations, and offer counselling', '再派遣はしない。他県や団体の応援を受け、心のケアを用意する'], ['進度慢一天', 'A day slower', '作業は一日遅れる'], 'm.front-6 trust+.02 m.coord+3', { cost: [4, 1] }),
    C('task', ['同一批人，但改派場外工作', 'The same people, on tasks outside the sheds', '同じ職員を、鶏舎の外の作業に回す'], ['場外也聽得到聲音', 'You can hear it from outside too', '外にいても声は聞こえる'], 'm.front+3'),
    C('again', ['照原名冊再派一次', 'Send the same roster again', '元の名簿でもう一度出す'], ['七十二小時守得住', 'The 72 hours are kept', '七十二時間は守れる'], 'sim.source+1 m.front+10 trust-.03 p(.3){f.culler_ill seed+3}{}')]);

// ---- Act 3: 一つの健康 / One Health -----------------------------------------------------------------------------------
E('e15', 3, 'pref', { tags: 'wildlife one-health environment', major: 1 },
  ['湖邊的餵食', 'Feeding at the lake', '湖畔の給餌'],
  ['霧生湖每年冬天有一萬隻雁鴨與三百隻白鳥，保存會餵了五十年。環境省把周邊十公里列為野鳥監視重點區域。停止餵食，鳥會分散到周邊農地與養雞場；繼續餵，鳥與賞鳥的人都擠在同一個岸邊。兩位專家的意見相反。',
    'Every winter Lake Kirio holds ten thousand ducks and geese and three hundred swans, and the preservation society has fed them for fifty years. The environment ministry has made the ten kilometres around it a priority wild-bird monitoring area. Stop the feeding and the birds disperse to farmland and poultry sheds. Keep it and birds and birdwatchers crowd one shore. Two experts disagree.',
    '霧生湖には毎冬、一万羽のガンカモと三百羽の白鳥が来ます。保存会は五十年、餌をやり続けてきました。環境省は周辺十キロを野鳥監視重点区域に指定しました。給餌をやめれば、鳥は周りの農地や養鶏場に散ります。続ければ、鳥も見物客も同じ岸に集まります。専門家二人の意見は正反対です。'],
  [C('reduce', ['逐步減量、分散餵食點，並封閉觀察步道', 'Reduce gradually, spread the feeding points and close the viewing path', '給餌を段階的に減らして場所を分散し、観察路を閉鎖する'], ['保存會的會長七十八歲，他每天清晨五點到', 'The society\'s chairman is seventy-eight and arrives at five every morning', '保存会の会長は七十八歳。毎朝五時に来る'], 'sim.source+1 trust+.02 m.coord+3 ho.seed-1 f.feed_managed', { cost: [2, 1] }),
    C('stop', ['立刻全面停止餵食', 'Stop all feeding at once', '直ちに給餌を全面的にやめる'], ['第三天，周邊的麥田出現了白鳥', 'On the third day there are swans in the wheat fields', '三日目、周辺の麦畑に白鳥が現れる'], 'sim.source-1 seed+3 ho.seed+1 f.birds_dispersed'),
    C('keep', ['照常餵食，只管制遊客', 'Keep feeding and manage the visitors only', '給餌は続け、見物客だけを規制する'], ['鳥留在湖上，病毒也是', 'The birds stay on the lake. So does the virus', '鳥は湖にとどまる。ウイルスも'], 'm.request+2 sim.source-1 ho.var+1')]);

E('e16', 3, 'jihs', { tags: 'one-health pets jurisdiction' },
  ['沒有人管的貓', 'The cat that belongs to no ministry', 'どの省にも属さない猫'],
  ['農場附近一戶人家的貓死了，動物醫院送驗陽性。家畜歸農林水產省，野鳥歸環境省，人歸厚生勞動省。寵物貓不在任何一份通報體系裡。獸醫師會問：我們該向誰報告？',
    'A household cat near the farm has died and the animal hospital\'s specimen is positive. Livestock belong to the agriculture ministry, wild birds to the environment ministry, people to the health ministry. A pet cat is in nobody\'s reporting system. The veterinary association asks whom it should tell.',
    '農場の近くの家で飼い猫が死に、動物病院が出した検体が陽性でした。家畜は農林水産省、野鳥は環境省、人は厚生労働省。飼い猫は、どの届出の仕組みにも入っていません。獣医師会が聞いてきます。どこに報告すればいいですか。'],
  [C('desk', ['三省與縣設共同窗口，受理伴侶動物通報', 'Open one shared desk of the three ministries and the prefecture for companion animals', '三省と県で共同の窓口を設け、伴侶動物の報告を受ける'], ['誰出人、誰出錢，還要再開一次會', 'Who staffs it and who pays needs another meeting', '誰が人を出し、誰が費用を持つか、もう一度会議が要る'], 'm.coord+6 sim.ascertain+.04 cred+.02 ho.intel+2 f.one_desk', { cost: [3, 2] }),
    C('advise', ['只發飼主須知：貓請留在室內', 'Issue advice to owners only: keep cats indoors', '飼い主への注意喚起だけ出す。猫は室内で'], ['簡單，也確實有用', 'Simple, and it does help', '簡単で、実際に役に立つ'], 'trust+.01 sim.source+1'),
    C('none', ['個案，不處理', 'A single case; leave it', '単発の事例として扱わない'], ['飼主一家四口沒有人被問過有沒有發燒', 'Nobody asks the family of four whether anyone has a fever', '飼い主の一家四人に、熱があるか尋ねた人はいない'], 'seed+3 ho.intel-1 cred-.01')]);

E('e17', 3, 'jihs', { tags: 'science data-sharing', major: 1 },
  ['序列裡的一個變化', 'One change in the sequence', '配列のなかの一つの変化'],
  ['JIHS 在第二位病人的序列裡看到一個與哺乳類適應有關的變化，意義還不確定。研究團隊想先確認再對外說；另一組人已經在寫論文。台灣與韓國的對口單位今天都來信問，有沒有新的序列。',
    'In the second patient\'s sequence JIHS sees a change associated with adaptation to mammals. Its meaning is not yet clear. One team wants to confirm before saying anything. Another is already writing a paper. Counterparts in Taiwan and Korea both write today to ask whether there are new sequences.',
    'JIHSは、二人目の患者の配列に、哺乳類への適応に関わるとされる変化を見つけました。意味はまだ確かではありません。確認してから公表したいチームがあり、すでに論文を書き始めたチームもあります。台湾と韓国の担当機関から、今日、新しい配列はないかと問い合わせが来ました。'],
  [C('open', ['當天上傳公開資料庫，並註明「意義未定」', 'Upload it today, labelled "significance not yet known"', '今日中に公開データベースへ登録し、「意義は未確定」と明記する'], ['明天的標題會是「病毒變異」', 'Tomorrow\'s headline will say "the virus has mutated"', '明日の見出しは「ウイルスが変異」になる'], 'cred+.03 sol+.02 m.share+12 ho.intel+3 info+.02 f.seq_open'),
    C('peer', ['只提供給各國對口實驗室，暫不公開', 'Share with counterpart laboratories only, not publicly', '各国の担当検査機関にだけ提供し、公開は見送る'], ['該知道的人知道了', 'The people who need to know, know', '知るべき人には届く'], 'm.share+7 ho.intel+2 cred+.01'),
    C('paper', ['等論文投稿後再公開', 'Release when the paper is submitted', '論文を投稿してから公開する'], ['審稿要六週', 'Review takes six weeks', '査読には六週間かかる'], 'm.share-8 ho.intel-2 cred-.03 ho.var+1')]);

E('e18', 3, 'mhlw', { tags: 'vaccine stockpile' },
  ['倉庫裡的儲備疫苗', 'The stockpiled vaccine', '備蓄されているワクチン'],
  ['國家儲備有 H5 的大流行前疫苗，株別和這次不完全相同。專家會議意見分歧：有交叉保護的可能，但沒有人敢保證。要不要提供給撲殺人員與指定醫院的醫護？',
    'The national stockpile holds a pre-pandemic H5 vaccine made from a strain that is not quite this one. The expert panel is divided: cross-protection is possible and nobody will promise it. Should it be offered to cullers and to staff of the designated hospitals?',
    '国の備蓄には、H5のプレパンデミックワクチンがあります。株は今回のものと完全には一致しません。専門家会議は割れています。交差免疫の可能性はあるが、保証はできない。殺処分の従事者と指定医療機関の職員に提供しますか。'],
  [C('offer', ['自願接種，並清楚說明已知與未知', 'Offer it voluntarily, saying plainly what is known and what is not', '希望者に接種する。分かっていることと分かっていないことを明確に説明する'], ['同意書寫了四頁，有人讀完後決定不打', 'The consent form runs to four pages. Some read it all and decline', '同意書は四ページ。読み終えて、打たないと決める人もいる'], 'trust+.03 sim.ipc+1 cred+.01', { cost: [5, 1] }),
    C('mandate', ['列為上工條件', 'Make it a condition of deployment', '従事の条件とする'], ['沒有法源，工會會問', 'There is no legal basis, and the union will ask', '法的根拠がなく、組合が問いただす'], 'sim.ipc+1 trust-.04 m.front+4 m.request-5'),
    C('hold', ['株不符，暫不動用', 'The strain does not match: hold it', '株が合わないので使わない'], ['儲備疫苗的效期還有十四個月', 'The stockpile expires in fourteen months', '備蓄の有効期限はあと十四か月'], 'cred-.01')]);

E('e19', 3, 'hc', { tags: 'household schools' },
  ['同住家人', 'The household', '同居の家族'],
  ['第一位病人的太太檢驗陽性。她沒有進過雞舍。兩人有個念小學五年級的兒子，沒有症狀，班上下週要校外教學。保健所能做的是請求在家觀察，學校問：我們可以請他不要來嗎？',
    'The first patient\'s wife tests positive. She has never been in a poultry shed. They have a son in the fifth year of primary school with no symptoms, and his class has an outing next week. The health centre can ask the family to stay at home. The school asks whether it may tell him not to come.',
    '一人目の患者の妻が陽性でした。彼女は鶏舎に入ったことがありません。夫婦には小学五年生の息子がいて、症状はなく、来週はクラスの校外学習です。保健所にできるのは、自宅での健康観察のお願いです。学校が聞いてきます。登校を控えてもらってよいでしょうか。'],
  [C('support', ['請全家在家觀察十天，學校提供線上課程，不公布班級', 'Ask the family to stay home ten days, with lessons online and the class not named', '一家に十日間の自宅待機をお願いし、学校はオンライン授業を用意する。学級は公表しない'], ['同學會發現座位空了', 'His classmates will notice the empty desk', '同級生は空いた席に気づく'], 'sim.quarantine_fix+1 trust+.02 ho.seed-1 ho.intel+1'),
    C('test', ['孩子每天檢驗，陰性就照常上學', 'Test the boy daily; if negative he goes to school', '子どもは毎日検査し、陰性なら登校させる'], ['家長群組三天內就會知道是哪一家', 'The parents\' group chat will know which family within three days', '保護者のグループには三日で知れ渡る'], 'sim.ascertain+.03 info+.03 trust-.01', { cost: [1, 0] }),
    C('normal', ['沒有症狀，照常生活', 'No symptoms: life as normal', '症状がないので普段どおりにする'], ['校外教學的遊覽車坐四十人', 'The coach for the outing seats forty', '校外学習のバスは四十人乗り'], 'p(.3){seed+8 ho.seed+1 ho.var+1}{}')]);

E('e20', 3, 'pref', { tags: 'economy comms festival', fest: 'shogatsu' },
  ['聖誕節的炸雞與正月的年菜', 'Christmas chicken and New Year dishes', 'クリスマスのチキンと正月のおせち'],
  ['十二月是雞肉一年裡賣得最好的月份。學校營養午餐已有三個市停用雞肉，家長說「以防萬一」。縣養雞協會請知事在電視上吃一份南蠻雞。秘書課擔心：萬一隔天又出現病例，那段畫面會被播一百次。',
    'December is the best month of the year for chicken. Three cities have taken it off school lunch menus "to be on the safe side". The poultry association asks the governor to eat a plate of chicken nanban on television. His office worries that if a case appears the next day the clip will be shown a hundred times.',
    '十二月は、一年で鶏肉が最も売れる月です。すでに三つの市が学校給食から鶏肉を外しました。保護者は「念のため」と言います。県の養鶏協会は、知事にテレビでチキン南蛮を食べてほしいと頼んできました。秘書課は心配しています。翌日に患者が出たら、あの映像は百回流されます。'],
  [C('explain', ['由食品安全委員會與營養師到校說明，再恢復供應', 'Have the food safety commission and dietitians brief schools, then restore the menu', '食品安全委員会と栄養士が学校で説明し、そのうえで献立に戻す'], ['不上鏡頭，但家長聽得進去', 'Not telegenic. Parents listen', '絵にはならない。保護者には届く'], 'trust+.03 econ+.006 info-.03', { cost: [1, 0] }),
    C('eat', ['知事上電視吃南蠻雞', 'The governor eats chicken nanban on television', '知事がテレビでチキン南蛮を食べる'], ['他吃得很香', 'He plainly enjoys it', '実においしそうに食べた'], 'econ+.008 p(.4){trust-.04 cred-.02}{trust+.02}'),
    C('leave', ['交給各市教育委員會決定', 'Leave it to each city\'s board of education', '各市の教育委員会に任せる'], ['一月有九個市停用', 'By January nine cities have dropped it', '一月には九つの市が使用をやめた'], 'econ-.01 info+.03')]);

E('e21', 3, 'city', { tags: 'misinformation wildlife' },
  ['神社的鴿子', 'The pigeons at the shrine', '神社の鳩'],
  ['網路上流傳「鴿子和烏鴉都會傳染」。市公所接到三十通電話要求撲殺公園的鴿子，有人在神社撒了藥。野鳥會的會員在湖邊被陌生人罵。神社的宮司來問，初詣的時候該怎麼辦。',
    'A rumour says pigeons and crows all carry it. The city office takes thirty calls demanding that park pigeons be killed, and somebody has scattered poison at the shrine. Members of the wild bird society are shouted at beside the lake. The chief priest asks what to do about the New Year visits.',
    '「鳩もカラスもうつす」という話がネットで広がっています。市役所には、公園の鳩を駆除しろという電話が三十件。神社では誰かが薬をまきました。野鳥の会の会員が、湖畔で知らない人に怒鳴られました。宮司が相談に来ます。初詣はどうすればいいでしょう。'],
  [C('walk', ['請獸醫與野鳥會一起辦說明會，並在神社立告示', 'Hold a briefing with veterinarians and the bird society, and post a notice at the shrine', '獣医師と野鳥の会が合同で説明会を開き、神社に掲示を出す'], ['告示寫著：請不要餵食，也請不要傷害牠們', 'The notice reads: please do not feed them, and please do not hurt them', '掲示にはこうある。餌をやらないでください。傷つけないでください'], 'info-.04 trust+.02 m.request+3', { cost: [1, 0] }),
    C('police', ['請警方處理撒藥，其他不回應', 'Have the police deal with the poison and say nothing else', '薬をまいた件は警察に任せ、ほかは対応しない'], ['撒藥的人被找到了，謠言沒有', 'They find the man with the poison. They do not find the rumour', '薬をまいた人は見つかった。噂は見つからない'], 'info+.01'),
    C('cull', ['順應民意，驅除公園鴿群', 'Do as asked and clear the park pigeons', '要望に応じて公園の鳩を駆除する'], ['沒有防疫效果，而且確認了謠言', 'It protects nobody, and confirms the rumour', '防疫上の効果はなく、噂を裏づけてしまう'], 'sim.theatre+2 info+.04 cred-.03')]);

// ---- Act 4: 南へ / Southbound -----------------------------------------------------------------------------------------
E('e22', 4, 'pref', { tags: 'flyway data-sharing', major: 1 },
  ['發報器上的四十個點', 'Forty dots from the transmitters', '発信機の四十の点'],
  ['大學的研究室三年來在霧生湖的雁鴨身上裝了衛星發報器。一月的強烈寒流讓湖面結了冰。這一週，四十個點裡有二十六個開始往南移動，方向是沖繩、然後是台灣西海岸。教授說資料屬於一項國際合作計畫，公開要先問共同研究者。',
    'For three years a university laboratory has fitted satellite transmitters to ducks on Lake Kirio. A hard January cold wave has frozen the lake. This week twenty-six of forty dots have begun moving south, towards Okinawa and then the west coast of Taiwan. The professor says the data belong to an international project and its partners must be asked before release.',
    '大学の研究室は三年前から、霧生湖のカモに衛星発信機を付けてきました。一月の強い寒波で、湖が凍りました。今週、四十の点のうち二十六が南へ動き始めました。向かう先は沖縄、そして台湾の西海岸です。教授によれば、データは国際共同研究のもので、公開には共同研究者の了解が要ります。'],
  [C('share', ['當天取得同意，把即時軌跡與序列一併提供台灣的動物防疫機關', 'Get consent today and send live tracks and sequences to Taiwan\'s animal health authority', '今日中に了解を取り、リアルタイムの軌跡と配列を台湾の動物防疫当局に提供する'], ['雲林與彰化的養禽場會提早兩週收到通知', 'Poultry farms in Yunlin and Changhua hear two weeks early', '雲林と彰化の養鶏場に、二週間早く知らせが届く'], 'm.share+14 ho.intel+4 ho.delay+2 ho.seed-1 sol+.03 f.tracks_shared', { cost: [0, 2] }),
    C('woah', ['循世界動物衛生組織的正式通報', 'Notify formally through the World Organisation for Animal Health', '国際獣疫事務局への公式通報で伝える'], ['內容正確，沒有軌跡', 'Accurate, and without the tracks', '内容は正確。軌跡は含まれない'], 'm.share+5 ho.intel+1'),
    C('study', ['尊重研究倫理，等計畫發表', 'Respect the research agreement and wait for publication', '研究上の取り決めを尊重し、成果の発表を待つ'], ['雁鴨飛到台灣需要四天', 'A duck needs four days to reach Taiwan', 'カモが台湾に着くまで四日'], 'ho.intel-2 ho.delay-1 cred-.01')]);

E('e23', 4, 'maff', { tags: 'trade economy' },
  ['出口的種雞與蛋', 'Exports of chicks and eggs', '輸出されるひなと卵'],
  ['台灣這兩年缺蛋時向日本買過雞蛋與種雞。九州有兩家種雞場在管制區外，訂單下週出貨。依區域化原則，非疫區可以照常出口。業者說沒有問題；動物檢疫所說，文件上沒有問題。',
    'In the egg shortages of the past two years Taiwan has bought eggs and breeding stock from Japan. Two Kyushu hatcheries outside the restricted zones have orders shipping next week. Under regionalisation, exports from unaffected areas may continue. The operators say there is no problem. The animal quarantine service says there is no problem on paper.',
    'この二年、台湾は卵不足のたびに日本から卵と種鶏を買ってきました。九州の二つの種鶏場は制限区域の外にあり、来週、出荷の予定です。地域主義の原則では、非発生地域からの輸出は続けられます。事業者は問題ないと言い、動物検疫所は、書類上は問題ないと言います。'],
  [C('test', ['出貨前加做一次檢驗，結果附給對方', 'Add a pre-shipment test and send the result with the consignment', '出荷前に検査を一回追加し、結果を相手に添付する'], ['多三天，對方的防檢人員會安心很多', 'Three more days, and a much calmer inspector at the other end', '三日余計にかかる。相手の検疫官はずっと安心する'], 'm.share+6 ho.intel+1 ho.seed-1 econ-.001', { cost: [1, 0] }),
    C('pause', ['主動暫停九州全區出口兩週', 'Suspend all Kyushu exports voluntarily for two weeks', '九州全域からの輸出を二週間、自主的に止める'], ['台灣的蛋價會漲，日本的業者會抗議', 'Egg prices rise in Taiwan and Japanese operators protest', '台湾の卵は値上がりし、日本の事業者は抗議する'], 'econ-.006 ho.seed-1 sol+.01 m.request-4'),
    C('ship', ['依區域化原則照常出貨', 'Ship as usual under regionalisation', '地域主義に基づき、通常どおり出荷する'], ['合法、合規、合約', 'Lawful, compliant and contracted', '合法で、規則どおりで、契約どおり'], 'econ+.003 p(.2){ho.seed+2}{}')]);

E('e24', 4, 'quarantine', { tags: 'airport handoff', urgent: 1, major: 1 },
  ['回台灣過年的技師', 'A technician going home to Taiwan', '台湾へ帰る技術者'],
  ['一位台灣的自動集蛋設備技師在第一座農場工作了兩週，疫情前三天完工。他在健康觀察名單上，今天第八天，沒有症狀，訂了明天從福岡飛桃園的機票。保健所沒有理由留他，檢疫所沒有權限管出境。',
    'A Taiwanese technician for automatic egg-collection equipment worked on the first farm for two weeks and finished three days before the outbreak. He is on the monitoring list, on day eight, with no symptoms, and has a ticket from Fukuoka to Taoyuan tomorrow. The health centre has no reason to keep him and the quarantine station has no power over departures.',
    '台湾の自動集卵設備の技術者が、一例目の農場で二週間働き、発生の三日前に作業を終えていました。健康観察の対象で、今日が八日目。症状はなく、明日の福岡発桃園行きを予約しています。保健所に引き止める理由はなく、検疫所に出国を止める権限はありません。'],
  [C('handover', ['徵得本人同意，把觀察紀錄交接給台灣疾管署，請其接續到第十天', 'With his consent, hand the monitoring record to Taiwan CDC to continue to day ten', '本人の同意を得て、健康観察の記録を台湾の疾病管制署に引き継ぎ、十日目まで続けてもらう'], ['他說：好啊，反正我老婆也會每天問', 'He says: fine, my wife will be asking every day anyway', '彼は言う。いいですよ、どうせ妻も毎日聞いてきますから'], 'm.share+8 ho.intel+3 ho.seed-1 trust+.02 f.tech_handover'),
    C('delay', ['請他延後兩天，住宿由縣負擔', 'Ask him to wait two days at the prefecture\'s expense', '二日延ばしてもらう。宿泊費は県が持つ'], ['他會趕不上除夕的圍爐', 'He will miss the family dinner on New Year\'s Eve', '大晦日の家族の食卓には間に合わない'], 'ho.seed-1 ho.delay+1 trust-.01', { cost: [1, 0] }),
    C('go', ['沒有症狀，不介入', 'No symptoms: do not intervene', '症状がないので関与しない'], ['他的行李箱裡有一雙工作鞋', 'There is a pair of work boots in his suitcase', '彼のスーツケースには作業靴が一足入っている'], 'ho.seed+1 ho.intel-1 f.tech_unknown')]);

E('e25', 4, 'pref', { tags: 'exit-strategy budget' },
  ['畜魂碑前', 'At the memorial stone', '畜魂碑の前で'],
  ['最後一座農場解除移動限制。這個冬天，縣內撲殺了一百四十萬隻。縣府職員在畜魂碑前默禱了一分鐘。財政課說，明年度的預算只夠做一件事。',
    'Restrictions on the last farm are lifted. A million four hundred thousand birds were culled in the prefecture this winter. Staff stand for a minute of silence at the memorial stone for animals. Finance says next year\'s budget stretches to one thing.',
    '最後の農場の移動制限が解除されました。この冬、県内で殺処分された鶏は百四十万羽。県の職員が畜魂碑の前で一分間、黙とうしました。財政課によれば、来年度の予算でできることは一つだけです。'],
  [C('roster', ['常設防疫人員名冊、每年演練與防護衣訓練', 'A standing response roster with yearly drills and suit training', '防疫要員の常設名簿と、年一回の演習、防護服の訓練'], ['不起眼，但下次第一班不必現學', 'Unglamorous. Next time the first shift will not be learning on the day', '地味。次は第一班が当日に覚えなくて済む'], 'm.coord+6 m.front-4 cred+.02 trust+.02 ho.intel+1'),
    C('sheds', ['補助業者改建密閉式雞舍', 'Subsidise windowless sheds', '事業者のウインドウレス鶏舎への改修を補助する'], ['大農場受惠，小農場出不起自付額', 'Large farms benefit. Small ones cannot meet their share', '大規模農場は助かる。小規模農場は自己負担を出せない'], 'sim.source+1 econ+.006 m.request+3', { cost: [14, 0] }),
    C('birds', ['擴充野鳥監測與發報器計畫，資料即時公開', 'Expand wild-bird monitoring and tagging, with open live data', '野鳥の監視と発信機の調査を広げ、データを即時公開する'], ['鄰近國家的獸醫會每天早上打開這個網頁', 'Veterinarians in neighbouring countries will open the page every morning', '近隣の国の獣医師が、毎朝このページを開くようになる'], 'm.share+10 surv.ebs+1 ho.intel+2 sol+.02', { cost: [5, 0] })]);

// ---- Investigation scenes ------------------------------------------------------------------------------------------
const SCENES = [
  caseFile({
    id: 'ab-jp-hakucho-doffing', scenario: id, act: 2, year: 2029, place: ['日本宮崎縣・霧生市（虛構）', 'Kirio, Miyazaki, Japan (fictional)', '宮崎県・霧生市（架空）'], lat: 32.05, lon: 131.3,
    title: ['脫下來的那五分鐘', 'The five minutes of taking it off', '脱ぐまでの五分間'],
    teaser: ['四十一個人穿著同樣的防護衣進了同一座雞舍。發病的三個人做的是不同的工作。', 'Forty-one people wore the same suits into the same shed. The three who fell ill did different jobs.', '四十一人が同じ防護服で同じ鶏舎に入った。発症した三人は、別々の作業をしていた。'],
    pov: ['保健所的防疫醫師', 'Medical officer at the health centre', '保健所の感染症担当医師'], tags: ['field-craft', 'attack-rate', 'ppe', 'zoonotic'], difficulty: 3,
    exhibit: xTable(['第一班：作業別與發病', 'First shift: task and illness', '第一班：作業別の発症状況'],
      [['作業', 'Task', '作業'], ['人數', 'People', '人数'], ['發病', 'Ill', '発症'], ['脫衣站', 'Doffing station', '脱衣場所']],
      [[L(['舍內抓雞', 'Catching inside', '鶏舎内で捕鳥']), 16, 1, 'A'], [L(['舍內搬運', 'Carrying inside', '鶏舎内で運搬']), 12, 0, 'A'], [L(['舍外裝袋', 'Bagging outside', '屋外で袋詰め']), 8, 0, 'B'], [L(['消毒與記錄', 'Disinfection and records', '消毒と記録']), 5, 2, 'B']],
      ['B 站在中午改設到鼓風機的下風處，沒有鏡子，也沒有協助脫衣的人。', 'At noon station B was moved downwind of the blower. It had no mirror and no one assisting.', 'B の脱衣場所は正午に送風機の風下へ移された。鏡も、脱衣の介助者もなかった。']),
    intro: [['發病的三人裡，兩位根本沒進雞舍。人事課說：「會不會是他們自己在別處感冒？」', 'Two of the three who fell ill never entered the shed. Personnel says: "Could they simply have caught a cold somewhere else?"', '発症した三人のうち二人は、鶏舎に入ってすらいません。人事課は言います。「別の場所で風邪をひいただけでは」。'],
    [['rate', ['算每種作業的發病率，再看脫衣站', 'Work out the attack rate by task, then look at the doffing stations', '作業別の発症率を出し、脱衣場所と突き合わせる'], 2], ['inside', ['集中調查舍內抓雞的十六人', 'Concentrate on the sixteen who caught birds inside', '鶏舎内で捕鳥した十六人に絞って調べる'], 1], ['cold', ['同意是普通感冒', 'Agree that it is a common cold', '普通の風邪だという見方に同意する'], 0]]],
    deduce: ['single', ['哪一組的發病率最高？', 'Which group has the highest attack rate?', '発症率が最も高いのはどの班ですか。'],
      [['catch', '舍內抓雞（16 人中 1 人）', 'Catching inside (1 of 16)', '鶏舎内で捕鳥（十六人中一人）'], ['record', '消毒與記錄（5 人中 2 人）', 'Disinfection and records (2 of 5)', '消毒と記録（五人中二人）'], ['bag', '舍外裝袋（8 人中 0 人）', 'Bagging outside (0 of 8)', '屋外で袋詰め（八人中〇人）']],
      'record', ['五人中兩人是百分之四十，抓雞組約百分之六。暴露最重的工作不一定最危險，脫衣的地方才是。消毒與記錄組在下風處的 B 站脫衣，而且他們是最後離場、幫別人噴消毒水的人。',
        'Two of five is forty per cent, against about six per cent for the catchers. The heaviest task is not necessarily the most dangerous. The place where suits come off is. The disinfection team undressed at station B, downwind, and were the last to leave after spraying everyone else down.',
        '五人中二人は四十％、捕鳥の班は約六％です。曝露が最も重い作業が、最も危険とは限りません。危ないのは防護服を脱ぐ場所です。消毒と記録の班は風下のBで脱ぎ、しかも最後まで残って他の人に消毒液をかけていました。']],
    turn: [['第二班明天清晨進場。現場指揮說脫衣站改不了，因為洗車機只有那一個位置接得到水。', 'The second shift goes in at dawn. The site commander says the station cannot be moved, because that is the only spot where the vehicle washer reaches water.', '第二班は明朝入ります。現場指揮は、脱衣場所は動かせないと言います。車両の洗浄機に水を引けるのがそこだけだからです。'],
    [['fix', ['關掉鼓風機、加派脫衣協助員與鏡子，並把發現告訴全體人員', 'Turn off the blower, add doffing assistants and mirrors, and tell everyone what was found', '送風機を止め、脱衣の介助者と鏡を置き、分かったことを全員に伝える'], 2], ['memo', ['寫進報告，下次改進', 'Put it in the report for next time', '報告書に書き、次回の改善点とする'], 0]]],
    close: [['你在晚上十點把報告交給對策本部。', 'At ten at night you hand your report to headquarters.', '夜十時、対策本部に報告を出します。'],
      ['附上表格與一張脫衣站的配置圖', 'Attach the table and a plan of the doffing station', '表と、脱衣場所の配置図を付ける'], ['建議加強防護衣穿脫訓練', 'Recommend more suit training', '防護服の着脱訓練の強化を提案する'], ['結論：無法判定暴露來源', 'Conclude that the source of exposure cannot be determined', '曝露源は特定できないと結論する']],
    endings: {
      good: ['triumphant', ['下風處', 'Downwind', '風下'], ['第二班到第九班，四百多人，沒有再出現病例。農林水產省把那張配置圖收進了下一版的防疫指針附錄。', 'From the second shift to the ninth, more than four hundred people, there is not another case. The agriculture ministry puts your plan in the annex of the next guideline.', '第二班から第九班まで四百人余り、患者は一人も出ませんでした。農林水産省は、あの配置図を次の版の防疫指針の付録に載せました。'], [['ab.ho.seed', -1], ['ab.ho.intel', 1], ['meter.front', -4]]],
      mid: ['bittersweet', ['訓練', 'Training', '訓練'], ['訓練加強了。第四班又有一人發病，還是 B 站。這一次沒有人再說是感冒。', 'Training is stepped up. On the fourth shift one more falls ill, again from station B. This time nobody says it is a cold.', '訓練は強化されました。第四班でまた一人発症します。やはりBでした。今度は誰も風邪だとは言いません。'], []],
      bad: ['grim', ['別處的感冒', 'A cold from somewhere else', 'よそでひいた風邪'], ['一週後，消毒組又有三人發燒。其中一位的太太在醫院的掛號櫃檯工作。', 'A week later three more of the disinfection team have fevers. The wife of one works at a hospital reception desk.', '一週間後、消毒の班でさらに三人が発熱しました。うち一人の妻は、病院の受付で働いています。'], [['ab.ho.seed', 1], ['ab.ho.var', 1]]],
    },
    debrief: {
      history: ['虛構案例。各國的禽流感撲殺作業與二〇一四年西非伊波拉疫情的經驗都指出同一件事：防護裝備最容易出錯的時刻是脫除，而且錯誤多半來自疲勞、環境與流程設計，不是個人疏忽。',
        'A fictional case. Experience from poultry culling in many countries and from the 2014 West African Ebola epidemic points the same way: protective equipment fails most often while it is being taken off, and the failures come mostly from fatigue, surroundings and the design of the procedure, not from individual carelessness.',
        '架空の事例です。各国の鳥インフルエンザの殺処分作業でも、二〇一四年の西アフリカのエボラ流行でも、同じことが指摘されています。防護具でいちばん失敗が起きるのは脱ぐときで、原因の多くは個人の不注意ではなく、疲労、環境、手順の設計です。'],
      lessons: [['用分母說話：先算每一組的發病率，再談誰危險。', 'Speak in denominators: work out the attack rate for each group before saying who is at risk.', '分母で語る。まず班ごとの発症率を出し、それから誰が危ないかを論じます。'],
        ['脫除區的風向、動線與協助人力，和防護衣的等級一樣重要。', 'Wind, flow and assistance at the doffing area matter as much as the grade of the suit.', '脱衣場所の風向き、動線、介助者は、防護服の等級と同じくらい重要です。']],
      sources: ['WHO. Personal protective equipment for use in a filovirus disease outbreak: rapid advice guideline, 2016', 'CDC. Avian influenza: information for people exposed to birds infected with avian influenza viruses'],
      dramatized: ['農場、班表與數字皆為虛構。', 'The farm, the shifts and the figures are invented.', '農場、班編成、数字はすべて架空です。'],
    },
  }),
  caseFile({
    id: 'ab-jp-hakucho-egg-lorry', scenario: id, act: 3, year: 2029, place: ['日本宮崎縣・霧生市（虛構）', 'Kirio, Miyazaki, Japan (fictional)', '宮崎県・霧生市（架空）'], lat: 32.05, lon: 131.3,
    title: ['候鳥不開車', 'Wild birds do not drive', '渡り鳥は車に乗らない'],
    teaser: ['三座農場都怪候鳥。其中兩座之間，每天有同一輛車往返。', 'Three farms blame wild birds. Between two of them the same lorry runs every day.', '三つの農場はどれも渡り鳥のせいだと言う。うち二つのあいだを、毎日同じ車が走っている。'],
    pov: ['農林水產省疫學調查小組成員', 'Member of the agriculture ministry\'s epidemiological investigation team', '農林水産省・疫学調査チームの一員'], tags: ['field-craft', 'timeline', 'one-health', 'fomites'], difficulty: 3,
    exhibit: xTimeline(['三座農場的時間軸', 'Timeline of three farms', '三農場の時系列'], [
      [['十一月二十八日', '28 November', '十一月二十八日'], ['湖畔發現死亡雁鴨，檢驗陽性。', 'A dead duck at the lake tests positive.', '湖畔で死んだカモが見つかり、陽性。']],
      [['十二月二日', '2 December', '十二月二日'], ['甲場（距湖一公里）死雞增加。', 'Farm A, one kilometre from the lake: deaths rise.', '甲農場（湖から一キロ）で死ぬ鶏が増える。']],
      [['十二月三日至六日', '3–6 December', '十二月三日〜六日'], ['同一輛集蛋車每天先到甲場、再到丙場（距湖十四公里）。', 'One egg lorry calls each day at farm A and then at farm C, fourteen kilometres from the lake.', '同じ集卵車が毎日、甲農場のあと丙農場（湖から十四キロ）に寄る。']],
      [['十二月八日', '8 December', '十二月八日'], ['乙場（距湖二公里）陽性。', 'Farm B, two kilometres from the lake: positive.', '乙農場（湖から二キロ）が陽性。']],
      [['十二月九日', '9 December', '十二月九日'], ['丙場陽性。病毒序列與甲場完全相同；乙場有三處差異。', 'Farm C positive. Its sequence is identical to farm A\'s. Farm B differs at three positions.', '丙農場が陽性。配列は甲農場と完全に一致。乙農場は三か所で異なる。']],
    ]),
    intro: [['縣府的新聞稿草稿寫著：「三場皆推定為野鳥帶入。」這句話對場主最溫和，也最不需要改變任何做法。', 'The prefecture\'s draft release says: "All three are presumed to have been introduced by wild birds." It is the kindest sentence for the owners, and the one that changes nothing.', '県の発表文の案には「三例とも野鳥による持ち込みと推定」とあります。農場主にいちばん優しい文で、何も変えずに済む文でもあります。'],
    [['seq', ['把時間軸與序列放在一起看', 'Read the timeline and the sequences together', '時系列と配列を並べて見る'], 2], ['dist', ['量每座農場到湖的距離', 'Measure each farm\'s distance from the lake', '各農場から湖までの距離を測る'], 1], ['sign', ['草稿沒問題，簽名', 'The draft is fine: sign it', '案のままでよいとして決裁する'], 0]]],
    deduce: ['single', ['丙場最可能的傳入途徑是？', 'What is the most likely route into farm C?', '丙農場への侵入経路として最も考えやすいのは。'],
      [['bird', '野鳥直接帶入', 'Direct introduction by wild birds', '野鳥による直接の持ち込み'], ['lorry', '由甲場經集蛋車帶入', 'From farm A by the egg lorry', '甲農場から集卵車を介して'], ['air', '從乙場隨風飄入', 'On the wind from farm B', '乙農場から風に乗って']],
      'lorry', ['丙場離湖最遠，序列卻和甲場完全相同，而且每天有同一輛車先到甲場再到丙場。乙場離湖近、序列不同，才像是另一次野鳥傳入。同一句「野鳥」蓋住了兩種不同的事。',
        'Farm C is farthest from the lake, yet its sequence is identical to farm A\'s, and one lorry called at A and then C every day. Farm B, near the lake with a different sequence, looks like a separate introduction from birds. One word, "wild birds", was covering two different things.',
        '丙農場は湖から最も遠いのに、配列は甲農場と完全に同じで、毎日同じ車が甲のあと丙に寄っていました。湖に近く、配列の違う乙農場は、野鳥による別の持ち込みに見えます。「野鳥」という一語が、二つの別の出来事を覆っていました。']],
    turn: [['集蛋業者的社長臉色發白：「我們有消毒，每一台車都有紀錄。」紀錄確實有。消毒槽的藥劑補充紀錄，最後一筆是十月。', 'The egg collector\'s president turns pale. "We disinfect. Every vehicle is logged." The logs exist. The last entry for refilling the disinfectant tank is in October.', '集卵業者の社長は青ざめました。「消毒はしています。全車両、記録があります」。記録は確かにあります。消毒槽の薬剤補充の記録は、十月が最後でした。'],
    [['route', ['當天調出那輛車兩週內跑過的所有農場，逐一檢查', 'Pull every farm that lorry visited in two weeks and inspect each today', 'その車が二週間に回った全農場を今日中に洗い出し、順に検査する'], 2], ['blame', ['公布業者名稱以示警惕', 'Name the company as a warning to others', '見せしめに事業者名を公表する'], 0]]],
    close: [['新聞稿今晚要發。', 'The release goes out tonight.', '発表は今夜です。'],
      ['改寫：兩種途徑、車輛消毒的緊急查核', 'Rewrite: two routes, and an urgent check of vehicle disinfection', '書き直す。二つの経路と、車両消毒の緊急点検'], ['加一句「不排除人車帶入」', 'Add "introduction by people or vehicles cannot be excluded"', '「人や車両による持ち込みも否定できない」と一文加える'], ['維持「推定為野鳥帶入」', 'Keep "presumed wild birds"', '「野鳥による持ち込みと推定」のままにする']],
    endings: {
      good: ['triumphant', ['十一座農場', 'Eleven farms', '十一の農場'], ['那輛車跑過十一座農場，其中一座在採樣當天下午陽性，撲殺比發病早了兩天。全縣的集蛋與飼料車在七十二小時內完成消毒查核。', 'The lorry had visited eleven farms. One tests positive the afternoon it is sampled, and is culled two days before it would have shown. Every egg and feed vehicle in the prefecture is checked within 72 hours.', 'その車が回っていた農場は十一。一つは採材した日の午後に陽性となり、症状が出る二日前に殺処分できました。県内の集卵車と飼料車は、七十二時間ですべて点検を終えました。'], [['ab.ho.seed', -1], ['ab.ho.delay', 1], ['meter.coord', 4]]],
      mid: ['bittersweet', ['不排除', 'Cannot be excluded', '否定できない'], ['那一句話加上去了。業界團體發了通知，大約一半的業者補了藥劑。', 'The sentence is added. The industry body circulates a notice and about half its members refill their tanks.', 'その一文は加えられました。業界団体が通知を出し、およそ半分の事業者が薬剤を補充しました。'], []],
      bad: ['grim', ['都是候鳥', 'All the birds', 'すべて渡り鳥'], ['新聞稿照發。兩週後，第四、第五、第六座農場陽性，全在同一條集蛋路線上。', 'The release goes out unchanged. Two weeks later a fourth, fifth and sixth farm are positive, all on the same collection round.', '発表は案のまま出ました。二週間後、四例目、五例目、六例目が陽性になります。すべて同じ集卵ルートの上でした。'], [['ab.ho.seed', 1], ['ab.ho.var', 1]]],
    },
    debrief: {
      history: ['虛構案例。高病原性禽流感的農場間傳播調查，常同時出現兩種途徑：野鳥造成的獨立傳入，以及人員、車輛、器材造成的場間擴散。基因序列加上車輛動線，是區分兩者最可靠的方法。',
        'A fictional case. Investigations of farm-to-farm spread of highly pathogenic avian influenza often find two routes at once: independent introductions from wild birds, and lateral spread by people, vehicles and equipment. Sequences read against vehicle movements are the most reliable way to tell them apart.',
        '架空の事例です。高病原性鳥インフルエンザの農場間伝播の調査では、二つの経路が同時に見つかることがよくあります。野鳥による独立した侵入と、人・車両・器材による農場間の広がりです。両者を見分けるいちばん確かな方法は、配列と車両の動きを突き合わせることです。'],
      lessons: [['最溫和的解釋不一定是錯的，但它不能免於檢驗。', 'The kindest explanation is not necessarily wrong. It is not exempt from being tested.', 'いちばん優しい説明が誤りとは限りません。ただ、検証を免れるわけでもありません。'],
        ['紀錄存在，不代表紀錄的那件事有做。', 'A log that exists does not mean the thing it logs was done.', '記録があることと、記録された作業が行われたことは別です。']],
      sources: ['WOAH. Terrestrial Animal Health Code, chapter on infection with high pathogenicity avian influenza viruses', 'EFSA Panel on Animal Health and Welfare. Avian influenza. EFSA Journal 2017;15(10):4991'],
      dramatized: ['農場、業者與序列差異皆為虛構。', 'The farms, the company and the sequence differences are invented.', '農場、事業者、配列の差はすべて架空です。'],
    },
  }),
];

const ENDINGS = [
  END('one_map', 'triumphant', { priority: 40, when: 'f.joint_press f.one_desk m.share>=60 m.coord>=60', ho: { delay: 2, seed: -1, intel: 2 } },
    ['同一張地圖', 'One map', '一枚の地図'],
    ['三個省廳與一個縣，最後用的是同一張地圖。人類病例停在四人，沒有人死亡。春天，霧生湖的白鳥北返，保存會的會長在岸邊數了數：三百零二隻。',
      'Three ministries and one prefecture ended up working from a single map. Human cases stopped at four and nobody died. In spring the swans of Lake Kirio flew north, and the chairman of the preservation society counted them from the shore: three hundred and two.',
      '三つの省と一つの県は、最後には同じ一枚の地図を使っていました。ヒトの患者は四人で止まり、亡くなった人はいません。春、霧生湖の白鳥は北へ帰りました。保存会の会長が岸で数えました。三百二羽。'],
    ['台灣在候鳥抵達前兩週就拿到了軌跡與序列。雲林的養禽戶在雞還沒死之前，就已經接過三次電話。', 'Taiwan had the tracks and sequences two weeks before the birds. Poultry farmers in Yunlin had been telephoned three times before a single hen died.', '台湾は、渡り鳥が着く二週間前に軌跡と配列を受け取っていました。雲林の養鶏農家には、鶏が一羽も死なないうちに三度、電話が入っていました。']),
  END('eggs_first', 'pyrrhic', { priority: 30, when: 'f.paper_eggs econ>=.9', ho: { seed: 1, intel: -1 } },
    ['蛋價守住了', 'The price of eggs held', '卵の値段は守られた'],
    ['超市的雞蛋從來沒有斷貨。撲殺數是一百九十萬隻，比鄰縣多三成。檢討報告用了「兼顧」這個詞十一次。',
      'The supermarkets never ran out of eggs. A million nine hundred thousand birds were culled, thirty per cent more than in the neighbouring prefecture. The review uses the word "balance" eleven times.',
      'スーパーの卵が切れたことは一度もありませんでした。殺処分は百九十万羽で、隣県より三割多い数字です。検証報告には「両立」という言葉が十一回出てきます。'],
    ['台灣收到的是一份正式通報，沒有細節。防檢人員只知道病毒在路上，不知道走哪一條路。', 'Taiwan receives a formal notification without detail. Its inspectors know the virus is coming and not by which road.', '台湾に届いたのは、詳細のない公式通報でした。検疫官は、ウイルスが向かっていることは知っていても、どの道を通るかは知りません。']),
  END('silent_dorm', 'grim', { priority: 35, when: 'f.interns_missed f.missed_case', ho: { delay: -1, seed: 2, var: 1, intel: -2 } },
    ['沒有人問過的宿舍', 'The dormitory nobody asked', '誰も尋ねなかった寮'],
    ['等到有人去敲宿舍的門，九位實習生裡已經有五位發過燒又好了。沒有人知道這條傳播鏈有多長，只知道它在兩家醫院各留下了一位重症病人。',
      'By the time someone knocked on the dormitory door, five of the nine trainees had already had a fever and recovered. Nobody knows how long the chain was. It left one critically ill patient in each of two hospitals.',
      '誰かが寮の戸を叩いたとき、九人の実習生のうち五人は、すでに熱を出して治っていました。この連鎖がどこまで続いていたのかは分かりません。分かっているのは、二つの病院に重症の患者が一人ずつ残されたことです。'],
    ['台灣面對的是一株已經在人身上繞過幾圈的病毒，而且沒有人說得出它繞了幾圈。', 'Taiwan faces a virus that has already been round several people, and nobody can say how many.', '台湾が向き合うのは、すでに何人かの体を巡ったウイルスです。何人を巡ったのか、誰にも言えません。'], ),
  END('winter_passed', 'bittersweet', { priority: 10, when: 'day>=0', ho: {} },
    ['冬天過去了', 'The winter passed', '冬は過ぎた'],
    ['撲殺、掩埋、消毒、解除。每一步都照著指針做完，每一步都比指針慢了一點。畜魂碑前多了一束花，沒有署名。',
      'Culling, burial, disinfection, release. Every step was done by the guideline, and every step a little slower than it says. There is a new bunch of flowers at the memorial stone, unsigned.',
      '殺処分、埋却、消毒、解除。どの段階も指針どおりに、どの段階も指針より少し遅れて終わりました。畜魂碑の前に、名前のない花束が一つ増えています。'],
    ['台灣拿到的資訊中規中矩。候鳥照樣飛來，剩下的要靠自己的監測網。', 'Taiwan gets what the forms provide. The birds come regardless, and the rest depends on its own surveillance.', '台湾に届いた情報は型どおりです。渡り鳥は変わらずやって来ます。あとは自前の監視網しだいです。']),
];

export default scenario({
  id, key: 'hakucho', country: 'JPN', cc: 'jp', difficulty: 3,
  title: L(['候鳥的天空', 'The Sky Road', '渡りの空']),
  tagline: L(['撲殺要在二十四小時內完成。候鳥不看時鐘。', 'Culling must finish within twenty-four hours. The birds keep no clock.', '殺処分は二十四時間以内に。渡り鳥は時計を見ない。']),
  synopsis: L(['二〇二八年十二月，南九州一座蛋雞場爆發高病原性禽流感。你要在三天內調來六百人、決定要不要請求自衛隊，然後面對第一位發燒的撲殺人員。農政、環境與衛生三個部門各有一張地圖。湖上的雁鴨正要往南飛，下一站是台灣西海岸。',
    'December 2028. Highly pathogenic avian influenza strikes a layer farm in southern Kyushu. You must find six hundred people in three days, decide whether to ask for the Self-Defense Forces, and then face the first culler with a fever. Agriculture, environment and health each have a map. The ducks on the lake are about to fly south, and the next stop is the west coast of Taiwan.',
    '二〇二八年十二月、南九州の採卵鶏農場で高病原性鳥インフルエンザが発生します。三日のうちに六百人を集め、自衛隊に要請するかを決め、やがて発熱した最初の作業従事者と向き合います。農政、環境、保健はそれぞれ別の地図を持っています。湖のカモはまもなく南へ飛び立ちます。次の寄港地は台湾の西海岸です。']),
  era: { year: 2028, startISO: '2028-12-02' },
  setting: { place: L(['日本宮崎縣（虛構的霧生市）', 'Miyazaki, Japan (the fictional city of Kirio)', '宮崎県（架空の霧生市）']), lat: 32.05, lon: 131.3, focus: ['JP-45'], spread: ['JP-46', 'JP-43'] },
  pathogen: {
    id: 'ab-jp-kirio-h5', base: 'fluh5', fictional: true,
    over: { r0: 0.6, latent: 1.5, incub: 3, infectious: 5, serial: 4, presym: 0.1, asymp: 0.15, hosp: 0.35, hospDays: 12, ifr: 0.08, ifrPoor: 0.14, ageSkew: 0.2, disp: 0.4,
      season: { amp: 0.3, mode: 'winter' }, routes: { resp: 0.45, air: 0.15, contact: 0.4, fecal: 0, vector: 0, fluid: 0 }, noso: 0.2, spill: 1.2, mut: 1.2, seedInf: 2, preDays: 4, tags: ['respiratory', 'viral', 'influenza', 'zoonotic', 'novel'] },
    name: L(['新型禽流感 A(H5N4)', 'Avian influenza A(H5N4)', '鳥インフルエンザA(H5N4)']), agentName: L(['A(H5N4) 霧生分支（虛構）', 'A(H5N4) Kirio clade (fictional)', 'A(H5N4) 霧生クレード（架空）']),
    syndrome: L(['高燒、結膜炎，部分迅速惡化為重症肺炎', 'High fever and conjunctivitis, with rapid severe pneumonia in some', '高熱と結膜炎。一部は急速に重症肺炎へ進む']),
    desc: L(['虛構的禽流感亞型。主要由禽類傳給密切接觸者，人傳人效率低，但每多一次人類感染，就多一次適應的機會。', 'A fictional avian influenza subtype. It passes mainly from birds to people in close contact, and poorly between people, but each human infection is one more chance to adapt.', '架空の鳥インフルエンザ亜型。主に鳥から濃厚接触者へうつり、人から人への効率は低いものの、ヒトの感染が一つ増えるたびに適応の機会も一つ増えます。']),
  },
  desks: ['jp.maff', 'jp.pref', 'jp.hc', 'jp.city', 'jp.jihs', 'jp.mhlw', 'jp.quarantine'],
  start: { funds: 150, pc: 50, meters: { coord: -5 }, flags: [] },
  acts: [
    { id: 1, days: [0, 4], title: L(['初動', 'The first seventy-two hours', '初動']), brief: L(['家畜保健衛生所與縣對策本部。', 'The livestock hygiene service centre and the prefectural headquarters.', '家畜保健衛生所と県対策本部。']) },
    { id: 2, days: [4, 20], title: L(['災害派遣', 'Dispatch', '災害派遣']), brief: L(['更多農場，第一位人類病例。', 'More farms, and the first human case.', '増える農場、最初のヒト患者。']) },
    { id: 3, days: [18, 32], title: L(['健康一體', 'One Health', '一つの健康']), brief: L(['三個省廳、野鳥、一隻貓。', 'Three ministries, wild birds and a cat.', '三つの省、野鳥、一匹の猫。']) },
    { id: 4, days: [32, 52], title: L(['往南', 'Southbound', '南へ']), brief: L(['候鳥、出口與交接。', 'Flyways, exports and handovers.', '渡りのルート、輸出、引き継ぎ。']) },
  ],
  cine: {
    opening: L(['天還沒亮，雞舍的燈一排一排亮起來。今天的蛋比昨天少了兩千顆。場主蹲下來，撿起第一隻。', 'Before dawn the shed lights come on row by row. There are two thousand fewer eggs than yesterday. The owner crouches and picks up the first bird.', '夜明け前、鶏舎の明かりが一列ずつついていきます。今日の卵は昨日より二千個少ない。農場主がしゃがみ、最初の一羽を拾い上げます。']),
    handoff: L(['四天後，台灣雲林的海邊。同一群雁鴨落在魚塭旁的休耕田裡。堤防後面，一排蛋雞舍的鐵皮屋頂正反射著夕陽。', 'Four days later, on the Yunlin coast of Taiwan, the same flock settles in a fallow field beside the fish ponds. Behind the dyke, the tin roofs of a row of layer sheds catch the evening sun.', '四日後、台湾・雲林の海辺。同じ群れのカモが、養魚池のそばの休耕田に降りました。堤防の向こうで、採卵鶏舎のトタン屋根が夕日を返しています。']),
  },
  events, scenes: SCENES, endings: ENDINGS,
  handoff: {
    route: { kind: 'migratory-birds', title: L(['東亞—澳大拉西亞遷飛路線上的雁鴨', 'Ducks on the East Asian–Australasian Flyway', '東アジア・オーストラリア地域フライウェイのカモ']),
      text: L(['一月的寒流把帶毒雁鴨推向更南方，經沖繩南下，落在雲林、彰化沿海的魚塭與休耕田，旁邊就是蛋雞場。另有一位在疫區工作過的台籍技師返台過年。', 'A January cold wave pushes infected ducks further south by way of Okinawa, and they settle on fish ponds and fallow fields along the Yunlin and Changhua coast, next to layer farms. Separately, a Taiwanese technician who worked in the affected area flies home for the New Year.', '一月の寒波に押されて、ウイルスを持つカモが沖縄経由でさらに南下し、雲林・彰化沿岸の養魚池や休耕田に降ります。すぐ隣は採卵鶏農場です。これとは別に、発生地で働いた台湾人技術者が正月に帰国します。']) },
    entry: { port: L(['雲林沿海濕地（無口岸）', 'Yunlin coastal wetlands (no port of entry)', '雲林沿岸の湿地（入国地点なし）']), county: 'TW-YUN', second: { county: 'TW-CHA', share: 0.35, minSeed: 4 } },
    taiwan: { scenario: 'tw.sc.silent_sheds', simScenario: 'fluh5', overrides: { r0: 0.9, spill: 1.5 },
      note: L(['接續「安靜的雞舍」：台灣從禽場疫情與第一位發燒的撲殺人員開局。玩家在日本學到的三張地圖問題，會原封不動再來一次。', 'Continues as "The Silent Sheds": Taiwan opens with farm outbreaks and its first febrile culler. The problem of three maps that the player met in Japan comes round again unchanged.', '「静かな鶏舎」に接続します。台湾は養鶏場での発生と、発熱した最初の作業従事者から始まります。日本で出会った「三枚の地図」の問題が、そのままもう一度やって来ます。']) },
    base: { arrivalDay: 10, seed: 3, intel: 50 },
    modifiers: [
      MOD('tracks', 'f.tracks_shared', { delay: 6, seedMul: 0.6, intel: 12, twFlag: 'tw.f.ab_flyway_alert' }, ['候鳥軌跡已提供：沿海禽場提前加強防鳥與消毒。', 'Flyway tracks were shared: coastal farms tighten netting and disinfection early.', '渡りの軌跡を提供済み。沿岸の農場は防鳥と消毒を前倒しで強化する。']),
      MOD('seq', 'f.seq_open', { intel: 10, twFlag: 'tw.f.ab_test_ready' }, ['序列已公開：台灣實驗室可立即比對。', 'Sequences were public: Taiwan\'s laboratories can match at once.', '配列が公開済み。台湾の検査機関はすぐに照合できる。']),
      MOD('tech', 'f.tech_unknown', { seedMul: 1.4, county: 'TW-CHA' }, ['技師未交接：第一位人類病例出現在彰化的家庭聚餐後。', 'The technician was not handed over: the first human case follows a family dinner in Changhua.', '技術者の引き継ぎなし。最初のヒト患者は、彰化の家族の食事会のあとに出る。']),
      MOD('dispersed', 'f.birds_dispersed', { seedMul: 1.3, delay: -2 }, ['餵食驟停，鳥群提早四散南下。', 'Feeding stopped abruptly and the flocks scattered south early.', '給餌を急にやめたため、群れは早く散って南下した。']),
      MOD('desk', 'f.one_desk', { intel: 6, twFlag: 'tw.f.ab_one_health_model' }, ['共同窗口的做法被台灣的農政與衛生單位直接沿用。', 'Taiwan\'s agriculture and health agencies adopt the shared desk as it stands.', '共同窓口の方式を、台湾の農政・保健当局がそのまま取り入れる。']),
    ],
    variants: [{ id: 'kirio-m', minVar: 2, over: { r0: 1.5 }, name: L(['霧生分支・哺乳類適應型（虛構）', 'Kirio clade, mammal-adapted (fictional)', '霧生クレード・哺乳類適応型（架空）']) }],
  },
});
