// Points of entry, early warning, imported cases.
import { E, C } from '../dsl.js';

export const BORDER_EVENTS = [
  E('midnight_post', '0', 'respiratory contact zoonotic', { tags: 'intel surveillance', w: 3, speaker: 'epi_intel', by: 't.airPax' },
    ['凌晨三點的一則貼文', 'A post at three in the morning', '午前三時の投稿'],
    ['值班防疫醫師在網路論壇看到一則轉貼：境外某城市的醫師在群組裡警告同行，急診出現多名不明肺炎病人，附上一張檢驗報告截圖。消息未經證實，貼文隨時可能被刪。依往例，國際通報管道最快也要數天才會有回音。值班室的電話就在手邊，而今晚還有七個航班從當地飛來。',
      'The duty physician spots a repost on a web forum: a doctor abroad is warning colleagues about several unexplained pneumonias in one emergency department, with a screenshot of a lab report. Nothing is confirmed, and the post could vanish at any moment. Official channels usually take days to answer. Seven more flights from that city are due tonight.',
      '当直の防疫医師が、ネット掲示板の転載投稿に目を留めました。国外のある都市の医師が、原因不明の肺炎患者が救急に相次いでいると同業者に警告し、検査報告の画像を添えています。真偽は不明で、投稿はいつ消えるかわかりません。公式ルートの回答には数日かかるのが通例です。今夜、その都市からの便があと七便到着します。'],
    [
      C('board', ['即刻啟動登機檢疫', 'Begin on-board quarantine checks tonight', '今夜から機内検疫を開始する'], ['搶下最早的時間，若是誤報將被批反應過度', 'Buys the earliest days; a false alarm will look like overreaction', '最も早い時間を稼げますが、誤報なら過剰反応と批判されます'],
        'npi:screening:2:30 pc-3 cred+.04 data+4 p(.25){info+.02 cred-.03}', { sets: 'early_boarding', next: 'who_silence@4' }),
      C('ask', ['先向對岸與世衛窗口查詢', 'Query the counterpart authority and WHO first', '先方当局とWHO窓口に照会する'], ['程序完備，但回覆時間不在你手上', 'Procedurally sound, but the clock is not yours', '手続きは万全ですが、回答の時期は選べません'],
        'intl+3 data+2 seed+3', { next: 'who_silence@5' }),
      C('watch', ['列入疫情監測日報持續觀察', 'Log it in the daily brief and watch', '監視日報に記載し経過を見る'], ['沒有人會責怪你，直到有人回頭翻這份日報', 'No one will blame you, until someone rereads this brief', '誰も責めません。この日報が読み返される日までは'],
        'seed+12 data-2', { sets: 'missed_signal' }),
    ]),

  E('who_silence', '0-1', 'any', { tags: 'international ihr', chain: true, speaker: 'diplomat' },
    ['沒有回音的電子郵件', 'The email that got no answer', '返信のないメール'],
    ['國家對口單位寄出的詢問信，世衛只回了一句「已收悉，將轉交專家」。信中你們特別提到「病患已隔離治療」，這六個字足以讓內行人聽出人傳人的疑慮。台灣不是會員國，無法進入成員國共用的事件資訊頁面。幕僚問：這封信，要不要公開？',
      'WHO acknowledged the query from your IHR contact point with a single line: received, forwarded to experts. Your letter had pointed out that patients were being isolated for treatment, a phrase any specialist would read as a hint of human-to-human spread. Taiwan is not a member state and cannot open the event page members share. Your staff ask whether the letter should be made public.',
      '照会に対するWHOの返信は「受領、専門家に転送した」の一文だけでした。書簡では「患者は隔離治療を受けている」と特に記し、専門家ならヒト・ヒト感染の懸念を読み取れる表現を選んでいます。台湾は加盟国ではなく、加盟国が共有する事案情報ページを閲覧できません。この書簡を公表すべきか、幕僚が尋ねています。'],
    [
      C('publish', ['公開信件原文', 'Publish the full text', '全文を公開する'], ['爭取國際理解，也可能激起外交口水戰', 'Wins sympathy and may start a diplomatic quarrel', '国際的な理解を得る一方、外交論争を招きかねません'], 'intl+6 cred+.02 pc-4 info+.01', { sets: 'letter_public' }),
      C('quiet', ['改走友好國家的雙邊管道', 'Work bilateral channels with friendly countries', '友好国との二国間ルートを使う'], ['不出聲，但能換到病毒序列與臨床資料', 'Quiet, but it yields sequences and clinical data', '目立ちませんが、配列情報や臨床データが得られます'], 'intl+9 data+5 surv.genomics+1', { cost: [6, 0], sets: 'bilateral_net' }),
      C('focus', ['不等了，照最壞情境整備', 'Stop waiting and prepare for the worst case', '待たずに最悪の想定で備える'], ['資源提前到位，機關開始抱怨', 'Resources move early; agencies start to grumble', '資源は早く動きますが、各機関から不満が出ます'], 'supply+8 alert+.08 local-2 econ-.005'),
    ]),

  E('charter_flight', '1-2', 'respiratory contact', { tags: 'border cross-strait', c: 'TAO', w: 2, speaker: 'border' },
    ['第一架包機', 'The first charter flight', '最初のチャーター便'],
    ['滯留疫區的台商與眷屬等著回家，第一架包機今晚降落桃園。名單直到起飛前還在變動，慢性病人與孩童的優先順序沒有完全落實。機上已有一人發燒。集中檢疫所的床位剛好夠這一班，第二班呢？',
      'Business people and families stranded in the affected area are waiting to come home, and the first charter lands at Taoyuan tonight. The manifest kept changing until departure; the chronically ill and children were not all given priority as agreed. One passenger already has a fever. The group quarantine site can hold exactly this one flight. What about the next?',
      '流行地に足止めされた台湾人駐在員と家族を乗せた最初のチャーター便が、今夜桃園に到着します。名簿は出発直前まで変わり続け、持病のある人や子どもを優先する合意も完全には守られませんでした。機内ではすでに一人が発熱しています。集中検疫所の空きはこの一便分だけです。次の便はどうしますか。'],
    [
      C('group', ['全員送集中檢疫所，後續班次照規格辦理', 'Group quarantine for all, and the same standard for later flights', '全員を集中検疫所へ。後続便も同基準とする'], ['最安全，花錢也花人', 'Safest, and expensive in money and staff', '最も安全ですが、費用も人手もかかります'], 'trust+.02 burn+5 cred+.02', { cost: [14, 0], sets: 'charter_standard' }),
      C('pause', ['這班之後先暫停，談妥名單再飛', 'Pause after this one until manifests are settled', 'この便で一旦止め、名簿の合意を待つ'], ['守住節奏，家屬會到指揮中心門口陳情', 'Keeps control; families will protest at your door', '主導権は保てますが、家族が抗議に訪れます'], 'trust-.02 pc-4 local+2'),
      C('home', ['無症狀者返家居家檢疫', 'Let the symptom-free quarantine at home', '無症状者は自宅で検疫する'], ['省下床位，賭的是每一戶都守規矩', 'Saves beds, and bets on every household following the rules', '病床は節約できますが、全世帯の順守に賭けることになります'], 'seed+14 trust-.01 burn+3'),
    ]),

  E('mini_links', '0-2', 'respiratory contact enteric', { tags: 'border cross-strait offshore', c: 'KIN LIE', w: 2, pick: 'random', speaker: 'border' },
    ['小三通要不要停', 'Suspending the Mini Three Links', '「小三通」を止めるか'],
    ['{country}碼頭的紅外線測溫儀前排著長龍，人龍裡有探親的、看病的、做生意的，還有要到對岸上學的孩子。離島只有一家地區醫院，負壓病房用一隻手就數得完。鄉親傳來兩種聲音：「快關，我們撐不住」以及「關了，我們吃什麼」。',
      'The queue at the thermal camera on the {country} pier holds relatives, patients, traders, and children who go to school on the other side. The island has one district hospital, and its negative-pressure rooms can be counted on one hand. Residents send two messages: "Close it now, we cannot cope," and "Close it and what do we live on?"',
      '{country}の埠頭では、サーモグラフィーの前に長い列ができています。親族訪問、受診、商売、対岸の学校に通う子ども。島の病院は一つだけで、陰圧室は片手で数えられるほどです。住民からは「早く閉めて、もう持たない」「閉めたら何で食べていくのか」という二つの声が届いています。'],
    [
      C('close', ['全面暫停小三通', 'Suspend all crossings', '全面停止する'], ['守住醫療量能，觀光與生計歸零', 'Protects the hospital; tourism and livelihoods drop to zero', '医療体制は守れますが、観光と生計は途絶えます'], 'npi:border:3:60@t econ-.08@t trust+.02@t local-2', { sets: 'links_closed' }),
      C('partial', ['保留貨運與人道事由，限額入境', 'Keep freight and humanitarian cases, cap arrivals', '貨物と人道目的に限り、人数を制限する'], ['較公平，也較難查核', 'Fairer, and harder to police', 'より公平ですが、確認は難しくなります'], 'npi:border:2:60@t econ-.03@t burn+2 seed+2'),
      C('open', ['維持通行，加派檢疫人員', 'Stay open and send more quarantine officers', '通航を維持し検疫官を増員する'], ['地方暫時滿意，風險由離島承擔', 'Popular for now, with the island carrying the risk', '当面は歓迎されますが、リスクは島が負います'], 'npi:screening:2:60@t seed+8 burn+3 econ+.01@t'),
    ]),

  E('cruise_docking', '1-2', 'respiratory enteric contact', { tags: 'border cruise', c: 'KEE KHH', w: 2, pick: 'random', urgent: true, speaker: 'border' },
    ['外海的白色巨輪', 'The white ship offshore', '沖合の白い客船'],
    ['一艘載有兩千多人的國際郵輪請求靠泊{country}。船醫回報二十餘人發燒，其中一人十天前下船後已在他國確診。船上有三百多名本國旅客，手機訊號一進港就開始湧出求救影片。港務、海巡、移民、檢疫的人都在碼頭上，等你一句話。',
      'An international cruise ship with more than two thousand people aboard asks to berth in {country}. The ship\'s doctor reports over twenty fevers, and a passenger who left ten days ago has since tested positive in another country. Over three hundred of your own nationals are aboard, and pleas for help are already flooding social media. Port, coast guard, immigration and quarantine officers are all on the quay, waiting for your word.',
      '二千人余りを乗せた国際クルーズ船が、{country}への接岸を求めています。船医によれば発熱者は二十人を超え、十日前に下船した乗客が他国で陽性と判明しました。船内には自国民が三百人以上おり、助けを求める動画が次々と投稿されています。港湾、海上保安、入管、検疫の担当者が岸壁であなたの指示を待っています。'],
    [
      C('test', ['泊外港，登船採檢，陰性者分批下船', 'Anchor offshore, test on board, disembark negatives in groups', '沖で停泊させ船内で検体を採取、陰性者から順次下船させる'], ['一夜的硬仗，換一個有憑據的決定', 'One brutal night in exchange for an evidence-based decision', '過酷な一夜と引き換えに、根拠ある判断が得られます'], 'cred+.04 burn+7 trust+.02 seed+2', { cost: [8, 0], sets: 'cruise_tested' }),
      C('refuse', ['拒絕靠泊', 'Refuse berthing', '接岸を拒否する'], ['國門無虞，船上的人被留在海上', 'The border holds; people are left at sea', '水際は守られますが、乗船者は海に取り残されます'], 'trust-.02 intl-6 npi:border:2:21', { sets: 'cruise_refused' }),
      C('land', ['准予靠泊，旅客照常通關並發衛教單', 'Allow normal landing with health leaflets', '接岸を認め、啓発資料を配って通常通関する'], ['今晚皆大歡喜', 'Everyone is happy tonight', '今夜は全員が満足します'], 'seed+25 econ+.004', { sets: 'cruise_landed', next: 'cruise_footprints@7' }),
    ]),

  E('cruise_footprints', '1-3', 'respiratory enteric contact', { tags: 'digital communication privacy', chain: true, c: 'KEE KHH TPE NWT', speaker: 'epi' },
    ['五十一個景點', 'Fifty-one stops in one day', '一日で五十一か所'],
    ['郵輪離港後確診數不斷上升，而那一天旅客早已搭遊覽車走遍夜市、老街、博物館與高樓觀景台。電信信令可以比對出當天同時段在附近停留過的民眾，人數可能達數十萬。技術上今晚就能發出細胞簡訊。法務提醒：這是第一次這樣使用。',
      'Case counts on the departed cruise ship keep climbing. On its day in port, passengers toured night markets, old streets, museums and an observation deck by coach. Mobile signalling data could identify everyone who lingered nearby at the same hours, perhaps several hundred thousand people, and alerts could go out tonight. Legal counsel points out that the data has never been used this way.',
      '出港したクルーズ船で陽性者が増え続けています。寄港したあの日、乗客はバスで夜市や旧市街、博物館、展望台を巡っていました。携帯電話の基地局データを使えば、同じ時間帯に近くにいた人を割り出せます。対象は数十万人に上る可能性があり、今夜にも通知を送れます。法務担当は、このような使い方は前例がないと指摘しています。'],
    [
      C('sms', ['發送細胞簡訊並公布足跡地圖', 'Send the alerts and publish the map', '通知を送信し、足取りの地図を公表する'], ['透明又快速，也開了先例', 'Fast and transparent, and it sets a precedent', '迅速で透明ですが、前例を作ることになります'], 'asc:21@r cred+.04 alert+.1 priv+8 econ-.01', { sets: 'cell_broadcast' }),
      C('map', ['只公布時間地點，不使用信令資料', 'Publish times and places only', '日時と場所だけを公表する'], ['保守穩妥，靠民眾自己對照', 'Cautious; relies on people checking for themselves', '穏当ですが、市民が自分で照合することになります'], 'asc:10@r trust+.01 alert+.05'),
      C('hold', ['避免恐慌，內部追蹤即可', 'Avoid panic and trace internally', '混乱を避け、内部で追跡する'], ['若被媒體先查出來，代價加倍', 'If the press finds it first, the price doubles', '報道が先なら代償は倍になります'], 'p(.6){cred-.08 trust-.04 info+.05}{econ+.003}', { sets: 'hid_footprints' }),
    ]),

  E('returning_students', '1-3', 'respiratory', { tags: 'border', c: 'TAO TPE NWT', w: 2, speaker: 'border' },
    ['返國潮', 'The rush home', '帰国ラッシュ'],
    ['歐美疫情一夕失控，留學生與旅客搶搭最後的班機返台。桃園機場入境大廳滿是拖著大行李的年輕人，檢疫站一晚後送採檢的人數超過平常一個月。輿論分成兩派：有人喊「回家不需要理由」，也有人在網路上數落他們「玩夠了才回來」。',
      'Outbreaks in Europe and North America spin out of control overnight, and students and travellers scramble for the last flights home. Taoyuan\'s arrivals hall is packed with young people and oversized luggage, and in one night the quarantine station refers more people for testing than in a normal month. Opinion splits: some say no one needs a reason to come home, while others online accuse them of returning only once the fun was over.',
      '欧米の流行が一夜で制御不能となり、留学生や旅行者が最後の便で帰国を急いでいます。桃園空港の到着ロビーは大きな荷物を引く若者であふれ、検疫所が一晩で検査に回した人数は普段の一か月分を超えました。世論は「帰国に理由はいらない」という声と、「遊び終えてから帰ってきた」と責める声に割れています。'],
    [
      C('welcome', ['擴大機場採檢，全員居家檢疫十四天', 'Expand airport testing and require 14 days of home quarantine', '空港検査を拡充し、全員に十四日間の在宅検疫を課す'], ['檢出率高，第一線會累垮', 'High detection, exhausted staff', '検出率は高まりますが、現場は疲弊します'], 'npi:screening:3:45 trust+.03 burn+8 data+3', { cost: [16, 0] }),
      C('hotel', ['徵用防疫旅館，不與家人同住', 'Requisition quarantine hotels so no one stays with family', '防疫ホテルを確保し、家族との同居を避ける'], ['阻斷家戶感染，費用與稽查都不輕', 'Blocks household spread; costly to run and inspect', '家庭内感染を防げますが、費用も監督も重くなります'], 'npi:border:2:45 trust+.01 econ+.005', { cost: [28, 3], sets: 'quarantine_hotels' }),
      C('fever', ['只採檢發燒者，其餘自主健康管理', 'Test only the febrile; the rest self-monitor', '発熱者のみ検査し、他は自主健康管理とする'], ['入境大廳很快就清空了', 'The hall clears quickly', '到着ロビーはすぐに空きます'], 'seed+30 trust-.01', { sets: 'soft_arrivals' }),
    ]),

  E('health_pass', '0-2', 'respiratory contact', { tags: 'digital border', w: 1.5, speaker: 'digital' },
    ['健保卡裡的旅遊史', 'Travel history on the health card', '健康保険カードの渡航歴'],
    ['資訊單位只花了一個週末，就把入出境紀錄串進健保系統：醫師一刷卡，畫面便跳出病人近期的旅遊史。基層診所拍手叫好，因為病人常忘了提，或者不敢提。民間團體則質問：資料存多久？誰看得到？疫情結束後會不會拆掉？',
      'In a single weekend, engineers linked entry-exit records to the national health insurance system. When a doctor inserts a card, recent travel now appears on screen. Clinics applaud, since patients often forget to mention a trip, or are afraid to. Civil groups ask how long the data is kept, who can see it, and whether the link will be cut once the outbreak is over.',
      '技術者たちは週末だけで出入国記録を健康保険システムに連結しました。医師がカードを読み取ると、患者の最近の渡航歴が画面に出ます。患者が言い忘れたり、言い出せなかったりすることが多いため、診療所は歓迎しています。一方、市民団体は、保存期間、閲覧できる人、流行終息後に切り離すのかを問いただしています。'],
    [
      C('sunset', ['上線，同時公布保存期限與退場條款', 'Launch with a published retention limit and sunset clause', '保存期限と終了条項を公表したうえで運用する'], ['慢兩天，但站得住腳', 'Two days slower, and defensible', '二日遅れますが、説明に耐えます'], 'asc:60@r data+8 trust+.02', { cost: [4, 2], sets: 'sunset_clause' }),
      C('now', ['立刻全面上線，其他之後再說', 'Launch everywhere now and settle the rest later', '直ちに全面運用し、残りは後で詰める'], ['明天就能攔到病人', 'It could catch a patient tomorrow', '明日にも患者を見つけられるかもしれません'], 'asc:60@r data+9 priv+9', { sets: 'nhi_link_raw' }),
      C('paper', ['維持醫師口頭詢問旅遊史', 'Keep relying on doctors asking', '医師による口頭の問診を続ける'], ['沒有爭議，也沒有把握', 'No controversy, and no certainty', '議論は起きませんが、確実さもありません'], 'seed+5 data-2'),
    ]),

  E('crew_exemption', '2-5', 'respiratory', { tags: 'border aviation', c: 'TAO TPE', w: 2.5, speaker: 'border' },
    ['機師的檢疫天數', 'How long should pilots quarantine?', 'パイロットの検疫日数'],
    ['貨機載著疫苗、晶片和口罩原料飛進飛出，機組員卻快被檢疫逼瘋了：有人一年裡有兩百天待在旅館房間。航空公司說，若維持現行天數，下個月就要減班。專家小組則指出，機組員在外站的感染風險正在上升，而新變異株的潛伏期更短。',
      'Freighters carry vaccines, chips and mask materials in and out, while their crews are being worn down by quarantine; some have spent two hundred days this year in hotel rooms. The airline says it will cut flights next month if the rules stay as they are. Your expert panel warns that infection risk at overseas layovers is rising and that the new variant incubates faster.',
      '貨物便はワクチンや半導体、マスク原料を運び続けていますが、乗務員は検疫で疲れ切っています。一年のうち二百日をホテルの部屋で過ごした人もいます。航空会社は、現行の日数が続けば来月から減便すると伝えてきました。専門家会議は、海外滞在先での感染リスクが高まっており、新しい変異株は潜伏期間も短いと指摘しています。'],
    [
      C('keep', ['維持天數，補貼人力與心理支持', 'Keep the length and fund relief crews and counselling', '日数を維持し、交代要員と心の支援を補助する'], ['貴，但沒有破口', 'Costly, but leaves no gap', '費用はかかりますが、穴は開きません'], 'econ-.004 trust+.01', { cost: [15, 2] }),
      C('three_eleven', ['縮短檢疫，改以頻繁採檢搭配', 'Shorten quarantine and test more often', '検疫を短縮し、検査の頻度を上げる'], ['看似兩全，成敗在執行細節', 'Looks like the best of both; depends on the details', '両立するように見えますが、運用の細部次第です'], 'econ+.004 p(.5){seed+20}{trust+.01}', { sets: 'crew_shortened', next: 'crew_breach@12' }),
      C('exempt', ['比照關鍵產業，免居家檢疫', 'Exempt crews as a critical industry', '基幹産業として検疫を免除する'], ['供應鏈感謝你', 'The supply chain thanks you', '供給網からは感謝されます'], 'econ+.008 seed+45 trust-.02', { sets: 'crew_shortened', next: 'crew_breach@8' }),
    ]),

  E('crew_breach', '2-5', 'respiratory', { tags: 'border aviation outbreak', chain: true, c: 'TAO TPE', urgent: true, speaker: 'epi' },
    ['防疫旅館的一樓與二樓', 'The first and second floors of the hotel', '防疫ホテルの一階と二階'],
    ['基因定序比對完成：一名貨機機師、一名旅館主管和他的家人，三人的病毒序列完全相同。那家旅館把檢疫機組員與一般旅客分住不同樓層，卻共用電梯與員工。已有七百多人在期間入住。記者會半小時後開始，第一個問題一定是：誰核准的？',
      'Sequencing is back: a freighter pilot, a hotel manager and the manager\'s family carry an identical virus. The hotel had kept quarantining crews and ordinary guests on different floors, sharing the same lifts and staff. More than seven hundred people stayed there in the period. The press conference is in half an hour, and the first question will be who approved this.',
      'ゲノム解析の結果が出ました。貨物便のパイロット、ホテルの管理職、その家族のウイルスの配列が完全に一致しています。このホテルは検疫中の乗務員と一般客を別の階に泊めながら、エレベーターも従業員も共用していました。該当期間の宿泊者は七百人を超えます。三十分後の記者会見では、最初に「誰が許可したのか」と問われるでしょう。'],
    [
      C('own', ['承認督導疏失，清空旅館並全數匡列', 'Admit the oversight failure, empty the hotel, trace everyone', '監督の不備を認め、ホテルを空にして全員を追跡する'], ['痛，但疫情還追得回來', 'It hurts, but the chain can still be caught', '痛みを伴いますが、連鎖はまだ追えます'], 'cred+.03 conf-.03 asc:21@r burn+6 trust+.01', { cost: [9, 0], sets: 'owned_breach' }),
      C('hotel', ['開罰旅館，強調規定早已寫明', 'Fine the hotel and stress that the rules were clear', 'ホテルに罰金を科し、規定は明確だったと強調する'], ['法律上沒錯，但地方會記得', 'Legally right; local governments will remember', '法的には正しくても、地方政府は忘れません'], 'local-7 trust-.02 cred-.02 seed+15'),
      C('lift', ['提升全國警戒並強化三級產業查核', 'Raise the national alert and inspect service venues', '全国の警戒を引き上げ、接客業の点検を強化する'], ['提前煞車，商家措手不及', 'Brakes early; businesses are caught off guard', '早めの抑制ですが、店舗は対応に追われます'], 'post:.42:21 econ-.02 trust+.01', { sets: 'early_brake' }),
    ]),

  E('hotel_vent', '1-5', 'respiratory', { tags: 'border quarantine', c: 'TPE TAO TXG KHH', pick: 'random', speaker: 'epi' },
    ['隔著一道牆的兩個人', 'Two people on either side of a wall', '壁を隔てた二人'],
    ['{country}一家防疫旅館，相鄰兩間房的檢疫者先後確診，他們從未見面，定序卻幾乎一致。調閱監視器，兩人只在同一分鐘內各開過一次門拿便當。工程團隊懷疑是走廊氣流，也可能是老舊的排風管道。全市還有四十三家同型旅館，裡面住著三千多人。',
      'In a quarantine hotel in {country}, guests in adjoining rooms fall ill one after another. They never met, yet their sequences nearly match. On camera, the two opened their doors once in the same minute to collect lunch. Engineers suspect corridor airflow, or perhaps old exhaust ducts. Forty-three similar hotels in the city hold more than three thousand people.',
      '{country}の防疫ホテルで、隣り合う部屋の入居者が相次いで陽性となりました。面識はないのに、配列はほぼ一致しています。監視カメラでは、同じ一分間にそれぞれ一度だけドアを開け、弁当を受け取っていました。技術班は廊下の気流か、古い排気ダクトを疑っています。市内には同型のホテルが四十三軒あり、三千人余りが滞在しています。'],
    [
      C('audit', ['全面氣流檢測，不合格即除名', 'Test airflow everywhere and delist failures', '全施設の気流を検査し、不合格は指定を外す'], ['房間數驟減，返國得排隊', 'Rooms shrink and returnees must wait', '部屋数が急減し、帰国者は順番待ちになります'], 'npi:border:3:28 trust+.02 local-3', { cost: [10, 0] }),
      C('door', ['統一錯開送餐，退房前加驗一次', 'Stagger meal delivery and add an exit test', '配膳時間をずらし、退所前検査を追加する'], ['便宜又務實，但仍留有風險', 'Cheap and practical, with some risk left', '安価で現実的ですが、リスクは残ります'], 'seed+3 data+3', { cost: [3, 0] }),
      C('isolated', ['定調為個案', 'Call it an isolated incident', '個別の事例と位置づける'], ['旅館業者鬆了一口氣', 'The hoteliers breathe out', 'ホテル業界は胸をなで下ろします'], 'seed+12 p(.4){cred-.05 info+.03}'),
    ]),

  E('efence_error', '1-4', 'respiratory contact', { tags: 'digital quarantine', pick: 'random', speaker: 'digital' },
    ['電子圍籬的誤報', 'When the electronic fence is wrong', '電子フェンスの誤作動'],
    ['清晨六點，{country}一名居家檢疫的單親爸爸被兩名員警的敲門聲驚醒。基地台訊號漂移，系統判定他「離開檢疫地」，而他整晚都在哄孩子睡。他把過程錄了影，天亮時已有百萬人看過。留言裡一半在罵你，另一半在問：那真正跑出去的人呢？',
      'At six in the morning, two police officers wake a single father in home quarantine in {country}. A drifting cell signal told the system he had left; he had been settling his child to sleep all night. He filmed it, and by daylight a million people have watched. Half the comments curse you. The other half ask about the people who really did slip out.',
      '午前六時、{country}で在宅検疫中のひとり親の父親が、二人の警察官のノックで起こされました。基地局の信号がずれ、システムが「検疫場所を離れた」と判定したのです。父親は一晩中、子どもを寝かしつけていました。その様子を撮った動画は、夜明けまでに百万回再生されました。コメントの半分はあなたへの非難、残り半分は「本当に抜け出した人はどうなった」という問いです。'],
    [
      C('sorry', ['公開致歉，改為先電話確認再訪查', 'Apologise and phone before visiting', '公に謝罪し、訪問前に電話で確認する'], ['多一道人工，少一次傷害', 'One more manual step, one less injury', '手間は増えますが、傷つく人は減ります'], 'trust+.03 burn+3 priv-4', { sets: 'humane_fence' }),
      C('defend', ['說明誤報率極低，系統照舊', 'Explain the error rate is tiny and change nothing', '誤報率はごく低いと説明し、運用を続ける'], ['數字是對的，語氣是冷的', 'The numbers are right and the tone is cold', '数字は正しくても、響きは冷たいものです'], 'trust-.02 priv+5 npi:border:2:21'),
      C('call', ['改由里幹事每日關懷電話為主', 'Rely mainly on daily calls from neighbourhood officers', '里幹事による毎日の電話を主とする'], ['有溫度，但漏得比較多', 'Warmer, and leakier', '温かみはありますが、漏れは増えます'], 'trust+.02 local+3 seed+8 burn+5'),
    ]),

  E('migrant_entry_ban', '2-5', 'respiratory', { tags: 'border migrant labour', c: 'TAO TXG NWT', speaker: 'economy' },
    ['暫停移工入境？', 'Suspend entry of migrant workers?', '移工の入国を停止するか'],
    ['連續三週，來自同一來源國的入境移工陽性率超過百分之五，當地的檢驗報告有一半對不起來。工廠、漁船和近二十萬個聘僱看護的家庭都在等人。一位照顧失智母親的女兒寫信給你：「我已經八個月沒有睡過一個完整的夜。」',
      'For three weeks running, over five per cent of migrant workers arriving from one country have tested positive, and half of their pre-departure reports do not check out. Factories, fishing boats and nearly two hundred thousand families employing carers are waiting. A daughter caring for a mother with dementia writes to you: "I have not slept through a night in eight months."',
      '同じ送出国から入国する移工の陽性率が三週続けて五パーセントを超え、出国前の検査報告の半数は裏付けが取れません。工場、漁船、そして介護労働者を雇う二十万近い家庭が人手を待っています。認知症の母を介護する娘から手紙が届きました。「八か月、一晩も通して眠れていません」。'],
    [
      C('halt', ['全面暫停，直到檢驗可信', 'Suspend until testing can be trusted', '検査が信頼できるまで停止する'], ['防線最穩，照顧者最苦', 'The strongest line, and the hardest on carers', '防御は最も堅く、介護者には最も過酷です'], 'npi:border:3:45 econ-.02 trust-.02', { sets: 'migrant_halt' }),
      C('caretaker', ['看護優先，集中檢疫加兩次採檢', 'Carers first, with group quarantine and two tests', '介護職を優先し、集中検疫と二回の検査を行う'], ['有人情味也有配套，容量有限', 'Humane and controlled, with limited places', '人道的で管理もできますが、受け入れ枠は限られます'], 'npi:border:2:45 trust+.03 econ-.006 seed+3', { cost: [12, 3] }),
      C('broker', ['要求仲介與雇主負擔檢疫後照常引進', 'Admit as usual, with brokers and employers paying for quarantine', '仲介業者と雇用主の費用負担で通常どおり受け入れる'], ['成本最後會落到最沒有聲音的人身上', 'The bill will land on those with the least voice', 'その負担は、最も声の小さい人に回ります'], 'econ+.005 seed+22 priv+1', { sets: 'migrant_cost_shift' }),
    ]),

  E('hcw_travel_ban', '0-2', 'respiratory contact', { tags: 'medical legal', speaker: 'legal', by: 't.pop' },
    ['醫護能不能出國', 'May health workers go abroad?', '医療従事者の出国を制限するか'],
    ['寒假將至，許多醫護早已訂好帶家人出遊的機票。幕僚試算：若一成醫護在返國後需檢疫十四天，部分醫院的加護病房將開不滿。限制出國的公文已經擬好，只是法律依據有些單薄。醫療群組裡有人寫道：「我們不是疫情才被想起來的零件。」',
      'Winter holidays are near, and many health workers booked family trips long ago. Your staff calculate that if one in ten must quarantine for fourteen days on return, some intensive care units cannot be fully staffed. An order restricting travel is drafted, though its legal footing is thin. A message in a medical chat group reads: "We are not spare parts you remember only when there is an outbreak."',
      '冬休みを前に、多くの医療従事者が家族旅行の航空券を予約済みです。試算では、一割が帰国後に十四日間の検疫となれば、一部の病院で集中治療室を維持できなくなります。出国制限の公文書案はできていますが、法的根拠はやや薄いのが実情です。医療者のグループには「私たちは、流行のときだけ思い出される部品ではない」と書かれていました。'],
    [
      C('compensate', ['限制出國，並全額補償退票損失', 'Restrict travel and fully compensate cancellations', '出国を制限し、キャンセル費用を全額補償する'], ['人力保住了，也算講道理', 'Keeps staff in place, and treats them fairly', '人員を確保でき、筋も通ります'], 'hcw+.03 trust+.01 burn+3', { cost: [10, 4], sets: 'hcw_compensated' }),
      C('ban', ['直接發文禁止', 'Simply issue the ban', '通達で禁止する'], ['快，而且他們會記得', 'Quick, and they will remember', '迅速ですが、彼らは覚えているでしょう'], 'hcw+.03 burn+10 ly-4', { sets: 'hcw_resent' }),
      C('appeal', ['以道德勸說為主，由各院自行協調', 'Appeal to conscience and let hospitals arrange cover', '自粛を呼びかけ、各病院の調整に任せる'], ['尊重專業，排班組長頭痛', 'Respects professionals and torments the schedulers', '専門職を尊重しますが、勤務調整役は苦労します'], 'hcw-.02 burn+2 trust+.01'),
    ]),

  E('naval_cluster', '1-3', 'respiratory', { tags: 'military outbreak transparency', c: 'KHH', w: 2, urgent: true, speaker: 'defense' },
    ['艦隊返航之後', 'After the squadron came home', '艦隊の帰港後'],
    ['一艘遠航訪問歸來的軍艦上，官兵下船返家後陸續確診。七百多人已經散回全國各地，有人去了婚宴，有人搭了高鐵。國防單位最初提供的航程紀錄語焉不詳，而發燒紀錄是在你追問第三次後才送來的。立委與媒體都想知道：軍方隱匿了嗎？',
      'Sailors from a warship back from a long goodwill voyage are testing positive after going home on leave. More than seven hundred have already scattered across the country; some attended weddings, some rode the high-speed rail. The first voyage record supplied by the military was vague, and the fever log arrived only after you asked a third time. Legislators and reporters all want to know whether the navy hid it.',
      '遠洋訪問から戻った軍艦の乗員が、下船して帰宅した後に相次いで陽性となりました。七百人余りがすでに全国に散り、結婚披露宴に出た人も高速鉄道に乗った人もいます。軍が当初提出した航海記録はあいまいで、発熱記録が届いたのは三度目の照会の後でした。議員も報道陣も、軍が隠したのかを知りたがっています。'],
    [
      C('recall', ['全員召回集中檢疫，公布足跡與航程', 'Recall everyone to quarantine and publish the voyage and movements', '全員を呼び戻して集中検疫とし、航程と足取りを公表する'], ['軍方難堪，防疫站得住', 'Embarrassing for the navy, sound for the response', '軍には不名誉ですが、対策としては筋が通ります'], 'cred+.05 asc:21@r alert+.05 pc-3', { cost: [10, 0], sets: 'navy_open' }),
      C('soft', ['集中檢疫，但航程以「軍事機密」處理', 'Quarantine them but classify the voyage', '集中検疫とするが、航程は軍事機密とする'], ['保住顏面，留下疑問', 'Saves face and leaves questions', '面目は保てますが、疑問が残ります'], 'trust-.02 info+.04 ly-5 asc:14@r', { sets: 'navy_secret', next: 'ly_hearing@8' }),
      C('unit', ['交由部隊自行管理', 'Leave it to the units', '各部隊の管理に委ねる'], ['軍令系統很有效率，至少紙上如此', 'The chain of command is efficient, on paper', '指揮系統は効率的です。少なくとも書面の上では'], 'seed+35 cred-.04', { sets: 'navy_secret' }),
    ]),
];
