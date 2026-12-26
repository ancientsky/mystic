// Japan 1 — 雪あかりの咳 / Coughs in the Lantern Snow.
// A hot-spring town reports "legionella". It is not legionella. A snow-lantern festival is two weeks away.
// Fictional: the town of Shiranezawa, its inns, hospital and festival, and Shiramine virus. The institutions are real and
// are portrayed as they are constituted; see ../factcheck-a.js.
import { author, C, L, scenario, caseFile, xTable, xEpi } from '../shared-a.js';

const { E, END, MOD, events, id } = author('jp', 'onsen');

// ---- Act 1: 湯けむり / Steam ------------------------------------------------------------------------------------------
E('e01', 1, 'hc', { tags: 'signal', urgent: 1, major: 1 },
  ['三張發生屆，同一座浴場', 'Three notification forms, one bathhouse', '三枚の発生届、同じ浴場'],
  ['北信保健所的傳真機一早吐出三張肺炎的發生屆，診斷欄都寫著「疑似退伍軍人菌症」。三個人上週都泡過白嶺澤溫泉的共同浴場「鶴之湯」。培養結果要等七天，而三連休後天開始。',
    'The fax machine at the Hokushin public health centre prints three pneumonia notifications before nine. Each says "suspected legionellosis". All three patients bathed last week at Tsuru-no-yu, the communal bath in Shiranezawa. Culture takes seven days. A three-day weekend starts the day after tomorrow.',
    '北信保健所のファクスが、朝のうちに肺炎の発生届を三枚吐き出しました。診断欄はどれも「レジオネラ症疑い」。三人とも先週、白嶺沢温泉の共同浴場「鶴の湯」に入っています。培養の結果が出るまで七日。三連休は明後日からです。'],
  [C('ask', ['當天採水，並請浴場自主休業', 'Sample the water today and ask the bath to close voluntarily', '今日中に採水し、自主休業を要請する'], ['沒有強制力，但浴場主人多半會答應', 'No legal force, but the keeper will probably agree', '強制力はないが、たぶん応じてくれる'], 'trust+.02 m.request+3 econ-.005 f.bath_closed sim.source+1'),
    C('order', ['請縣府依公眾浴場法命令停業', 'Have the prefecture order closure under the Public Bath Houses Act', '公衆浴場法に基づく営業停止を県に求める'], ['證據還不夠，縣府法務會很為難', 'The evidence is thin and the prefecture will hesitate', '根拠が薄く、県の法務が渋る'], 'm.coord-5 m.request-4 f.bath_closed sim.source+1 cred-.01', { cost: [0, 3] }),
    C('wait', ['等培養結果', 'Wait for the culture', '培養結果を待つ'], ['這是程序上最站得住腳的做法', 'Procedurally the safest position', '手続きとしては最も無難'], 'seed+25 ho.seed+1 cred-.02')]);

E('e02', 1, 'hc', { tags: 'comms' },
  ['旅館公會的請託', 'A request from the innkeepers', '旅館組合からのお願い'],
  ['旅館公會理事長親自來到保健所，帶著一盒溫泉饅頭。他不是來抗議的：「名字能不能等連假過了再公布？這三天是我們一月唯一的收入。」所長看向你。',
    'The head of the innkeepers association comes to the health centre in person, with a box of steamed buns. He has not come to protest. "Could the name wait until after the holiday? These three days are all the income we have in January." The director looks at you.',
    '旅館組合の理事長が、温泉まんじゅうを一箱持って保健所に来ました。抗議ではありません。「名前の公表、連休明けまで待てませんか。この三日が一月の稼ぎのすべてなんです」。所長があなたを見ます。'],
  [C('name', ['今天公布浴場名稱與使用時段', 'Publish the bath and the hours today', '今日、浴場名と利用時間帯を公表する'], ['泡過的人才會知道要就醫', 'Bathers will know to seek care', '入浴した人が受診につながる'], 'trust+.03 econ-.01 sim.ascertain+.04 m.request-2 f.named ho.intel+1'),
    C('vague', ['只說「町內一處入浴設施」', 'Say only "a bathing facility in the town"', '「町内の入浴施設」とだけ発表する'], ['每一家旅館的電話都會響', 'Every inn in town gets the phone calls', '町じゅうの旅館に問い合わせが来る'], 'info+.03 econ-.008 trust-.01'),
    C('hold', ['連假後再公布', 'Publish after the holiday', '連休明けに公表する'], ['公會會記得這份人情', 'The association will remember the favour', '組合は恩に着る'], 'm.request+4 trust-.03 seed+15 cred-.02 f.held_name')]);

E('e03', 1, 'jihs', { tags: 'lab', major: 1 },
  ['尿中抗原：六件有五件陰性', 'Urinary antigen: five of six negative', '尿中抗原、六件中五件が陰性'],
  ['縣環境保健研究所的技師打電話來，聲音壓得很低：浴槽水確實驗出退伍軍人菌，但六位病人的尿中抗原只有一位陽性。胸部影像也不像。「可能是兩件事疊在一起。」',
    'The technician at the prefectural institute of public health calls, speaking quietly. The bath water does grow legionella. But only one of six patients has a positive urinary antigen, and the chest films do not look right. "It may be two things, one on top of the other."',
    '県環境保健研究所の技師が、声を落として電話してきました。浴槽水からレジオネラは出ています。ただ、患者六人の尿中抗原は陽性が一人だけ。胸の画像も合いません。「二つのことが重なっているのかもしれません」。'],
  [C('fetp', ['請知事向 JIHS 申請派遣實地疫學專家', 'Ask the governor to request a field epidemiology team from JIHS', '知事からJIHSに実地疫学専門家の派遣を要請してもらう'], ['承認縣內處理不了，需要一點勇氣', 'Admitting the prefecture needs help takes some nerve', '県だけでは手に負えないと認める勇気がいる'], 'm.coord+4 sim.trace+1 cred+.02 ho.delay+1 f.fetp', { cost: [2, 2] }),
    C('send', ['檢體送 JIHS 做病原體網羅檢查', 'Send specimens to JIHS for broad pathogen testing', '検体をJIHSに送り、網羅的な病原体検査を頼む'], ['冷藏宅配要兩天，但不必驚動任何人', 'Two days by chilled courier, and nobody is alarmed', 'クール便で二日。誰も騒がせずに済む'], 'cred+.01 f.sent_jihs', { cost: [1, 0] }),
    C('local', ['先照退伍軍人菌症處理', 'Keep treating it as legionellosis', 'レジオネラ症として対応を続ける'], ['浴場消毒完就可以結案', 'Disinfect the bath and close the file', '浴槽を消毒すれば終結できる'], 'seed+30 ho.seed+1 ho.intel-1 f.anchored')]);

E('e04', 1, 'hc', { tags: 'tracing' },
  ['十一個都道府縣、一百四十位房客', 'A hundred and forty lodgers in eleven prefectures', '十一都府県、百四十人の宿泊客'],
  ['積極的疫學調查的名單出來了：過去兩週住過溫泉街的房客共一百四十人，分散在十一個都道府縣。北信保健所負責四個町，保健師只有兩位，其中一位明天要去做三歲兒健診。',
    'The list for the active epidemiological investigation is ready: 140 guests who stayed in the hot-spring street over two weeks, now in eleven prefectures. The Hokushin centre covers four towns with two public health nurses, and one of them has the three-year-old health checks tomorrow.',
    '積極的疫学調査の名簿ができました。この二週間に温泉街に泊まった客は百四十人、十一の都府県に散っています。北信保健所は四つの町を受け持ち、保健師は二人。一人は明日、三歳児健診です。'],
  [C('iheat', ['啟動 IHEAT，請登錄的支援人員進駐', 'Activate IHEAT and bring in registered surge staff', 'IHEATを発動し、登録された応援要員に入ってもらう'], ['要先教他們這裡的表單', 'They must first learn the local forms', 'まずこちらの様式を覚えてもらう必要がある'], 'm.front-6 sim.trace+1 ho.intel+1', { cost: [3, 0] }),
    C('refer', ['依住址把名單移交各地保健所', 'Hand each name to the health centre where the guest lives', '居住地の保健所へ一件ずつ依頼する'], ['正規做法：十一封公文，十一種回覆速度', 'The proper way: eleven letters, eleven speeds of reply', '正規の方法。十一通の依頼文、十一通りの返事の速さ'], 'm.front+4 m.coord+2'),
    C('inns', ['請旅館自己打電話給房客', 'Ask the inns to telephone their own guests', '旅館から宿泊客に電話してもらう'], ['老闆娘記得每一位客人的臉', 'The proprietress remembers every face', '女将は客の顔を全部覚えている'], 'm.request+3 m.front-3 trust+.01 p(.35){info+.03}{}')]);

E('e05', 1, 'mhlw', { tags: 'surveillance' },
  ['這張表沒有這一格', 'There is no box for this', 'この様式に、その欄はない'],
  ['發生屆的病名欄只能勾選已知的疾病。診所醫師打電話來問：不像退伍軍人菌、流感快篩陰性、家人也在咳的肺炎，到底要報哪一格？厚生勞動省可以發一紙事務聯絡，請醫療機構以「疑似症」通報。',
    'The notification form only lists diseases that have names. A clinic doctor calls to ask which box to tick for a pneumonia that is not legionella, is flu-negative, and has a coughing family. The health ministry can issue an administrative notice asking for reports under suspected-syndrome surveillance.',
    '発生届の病名欄には、名前のある病気しか並んでいません。診療所の医師が電話で聞いてきます。レジオネラらしくなく、インフルエンザ迅速検査は陰性、家族も咳をしている肺炎は、どの欄ですか。厚生労働省は事務連絡を出し、疑似症としての届出を求めることができます。'],
  [C('wide', ['全縣醫療機構都以疑似症通報', 'Suspected-syndrome reports from every clinic in the prefecture', '県内すべての医療機関に疑似症の届出を求める'], ['報表會暴增，其中多數是普通感冒', 'A flood of forms, most of them colds', '届出が急増する。大半はただの風邪'], 'sim.ascertain+.08 m.front+7 surv.sentinel+1 ho.intel+1'),
    C('sentinel', ['只請定點醫療機構通報', 'Ask the sentinel sites only', '定点医療機関に限って求める'], ['看得到趨勢，看不到每一個人', 'You see the trend, not each person', '傾向は見えるが、一人ひとりは見えない'], 'sim.ascertain+.04 m.front+2'),
    C('none', ['等病原確定再說', 'Wait until there is a pathogen to name', '病原体が確定するまで待つ'], ['表單維持整潔', 'The forms stay tidy', '様式はきれいなまま'], 'ho.intel-1 cred-.01')]);

E('e06', 1, 'hc', { tags: 'workers equity' },
  ['滑雪場員工宿舍', 'The staff dormitory at the ski area', 'スキー場の従業員寮'],
  ['白嶺高原滑雪場的員工宿舍住了九十位季節工：日本各地的打工族，還有十幾位持打工度假簽證的台灣、澳洲年輕人。四人一房。舍監說最近夜裡咳嗽聲很多，但沒有人請假，因為請假就沒有薪水。',
    'Ninety seasonal staff live in the dormitory at the Shiramine Kogen ski area: resort workers from all over Japan and a dozen young people on working-holiday visas from Taiwan and Australia. Four to a room. The warden says there is a lot of coughing at night, but nobody calls in sick, because a sick day is an unpaid day.',
    '白嶺高原スキー場の従業員寮には、季節スタッフが九十人。全国から来たリゾートバイトと、台湾やオーストラリアからのワーキングホリデーの若者が十数人。四人部屋です。寮監によれば、夜は咳がよく聞こえます。でも誰も休みません。休めば無給だからです。'],
  [C('paid', ['到宿舍採檢，並和業者談妥休養期間照付薪水', 'Test on site, and negotiate paid rest with the operator', '寮で検査し、療養中の賃金補償を事業者と取り決める'], ['業者要一份書面依據', 'The operator wants something in writing', '事業者は文書の根拠を求める'], 'trust+.02 sim.trace+1 econ-.004 ho.seed-1 f.dorm_care', { cost: [4, 1] }),
    C('leaflet', ['發多語單張，請有症狀者自行就醫', 'Hand out multilingual leaflets and ask the symptomatic to see a doctor', '多言語のチラシを配り、症状のある人に受診を勧める'], ['最近的診所要搭四十分鐘的公車', 'The nearest clinic is forty minutes away by bus', '最寄りの診療所はバスで四十分'], 'seed+20 ho.seed+1'),
    C('later', ['等病原確定後再處理宿舍', 'Leave the dormitory until the pathogen is known', '病原体が分かってから寮に対応する'], ['雪季的班表不受影響', 'The season rota is untouched', 'シーズンの勤務表は崩れない'], 'seed+45 ho.seed+2 trust-.02 f.dorm_missed')]);

E('e07', 1, 'dmat', { tags: 'hospital', urgent: 1 },
  ['四張感染症病床', 'Four infectious-disease beds', '感染症病床は四つ'],
  ['二次醫療圈唯一的感染症指定醫療機關是白嶺厚生醫院，感染症病床四張，已經用了三張。兩位八十多歲的病人需要呼吸器。外面在下雪，直升機今天不飛，最近的大學醫院走高速公路要兩個半小時。',
    'The only designated infectious-disease hospital in the medical district is Shiramine Kosei, with four such beds, three in use. Two patients in their eighties need ventilators. It is snowing, the medical helicopter is grounded, and the university hospital is two and a half hours away by expressway.',
    '二次医療圏で唯一の感染症指定医療機関、白嶺厚生病院。感染症病床は四つで、三つが埋まっています。八十代の二人に人工呼吸器が必要です。外は雪でドクターヘリは飛べず、大学病院までは高速で二時間半かかります。'],
  [C('convert', ['把一般病棟的一翼改成專區', 'Convert one wing of a general ward', '一般病棟の一角を専用区画に切り替える'], ['排好的手術要延期', 'Scheduled operations are postponed', '予定手術は延期になる'], 'sim.ipc+1 sim.care+1 m.front+4 econ-.003 f.wing'),
    C('convoy', ['由 DMAT 協調救護車雪地接力轉院', 'Have DMAT coordinate a relay of ambulances through the snow', 'DMATの調整で、雪道を救急車でリレー搬送する'], ['車上的兩個半小時，誰都不敢保證', 'Nobody can promise those two and a half hours', '車内の二時間半は誰にも保証できない'], 'sim.care+1 m.coord+3 p(.25){trust-.03 conf-.02}{trust+.01}', { cost: [3, 0] }),
    C('mix', ['暫時收在一般病房，拉上簾子', 'Admit them to an ordinary room behind curtains', '当面は一般病室にカーテンで入院させる'], ['同一個病房還有三位病人', 'Three other patients share the room', '同じ部屋に、ほかに三人いる'], 'seed+18 sim.ipc-1 trust-.02 f.ward_mixed')]);

// ---- Act 2: 雪あかり / Lantern snow -----------------------------------------------------------------------------------
E('e08', 2, 'jihs', { tags: 'science comms', major: 1 },
  ['它需要一個名字', 'It needs a name', '名前が必要になった'],
  ['JIHS 的定序結果確認了：一種沒有紀錄的呼吸道病毒，和浴槽裡的退伍軍人菌無關。電視台已經開始用「白嶺肺炎」。町長打電話來，語氣很客氣，但你聽得出他一夜沒睡。',
    'Sequencing at JIHS confirms it: a respiratory virus with no record, unrelated to the legionella in the bath. Television has started saying "Shiramine pneumonia". The mayor telephones. He is polite, and you can hear that he has not slept.',
    'JIHSの解析で確定しました。記録のない呼吸器ウイルスで、浴槽のレジオネラとは無関係です。テレビはもう「白嶺肺炎」と呼び始めています。町長から電話が来ました。丁寧な口調ですが、一睡もしていないのが分かります。'],
  [C('neutral', ['公布中性代號，並請媒體不用地名', 'Announce a neutral designation and ask the media to drop the place name', '中立的な呼称を発表し、地名を使わないよう報道各社に求める'], ['媒體不一定照辦，但町民會記得你試過', 'The media may not comply, but the town will remember you tried', '報道が従うとは限らない。それでも町は覚えている'], 'trust+.03 cred+.02 m.request+3 info-.02 f.neutral_name'),
    C('place', ['沿用地名，大家比較好懂', 'Keep the place name, since people understand it', '分かりやすいので地名のままにする'], ['全國的溫泉旅館都接到取消電話', 'Hot-spring inns everywhere get cancellations', '全国の温泉旅館にキャンセルの電話が入る'], 'econ-.012 trust-.02 m.request-5 info+.03'),
    C('share', ['同步把序列上傳公開資料庫', 'Also upload the sequence to a public database at once', '同時に配列を公開データベースに登録する'], ['鄰國的實驗室今晚就能設計檢驗', 'Laboratories next door can design a test tonight', '近隣国の検査室が今夜にも検査系を組める'], 'cred+.03 sol+.02 ho.intel+2 m.share+8 trust+.02 f.neutral_name f.seq_open', { cost: [0, 2] })]);

E('e09', 2, 'mhlw', { tags: 'law', major: 1 },
  ['指定感染症的政令', 'The cabinet order', '指定感染症の政令'],
  ['要對一種沒有名字的病勸告住院、公費負擔醫療，得先以政令把它定為「指定感染症」。一旦指定，所有確診者原則上都要住院，包括只有喉嚨痛的滑雪教練，而全縣的感染症病床是四十六張。',
    'To recommend hospital admission and pay for care from public funds, the disease must first be made a "designated infectious disease" by cabinet order. Once it is, every confirmed case is in principle admitted, including a ski instructor with a sore throat. The prefecture has forty-six infectious-disease beds.',
    '名前のない病気に入院を勧告し、医療費を公費で負担するには、まず政令で「指定感染症」に定めなければなりません。指定すれば、のどが痛いだけのスキー指導員も含め、確定患者は原則入院です。県の感染症病床は四十六床です。'],
  [C('flex', ['指定，但明定輕症可在住宿設施療養', 'Designate, and state that mild cases may recover in lodging facilities', '指定したうえで、軽症者の宿泊療養を明記する'], ['法條與現場之間要靠一紙通知銜接', 'A notice has to bridge the law and the ward', '条文と現場のあいだを通知一本でつなぐ'], 'sim.care+1 m.coord+3 m.front+3 f.designated f.flex', { cost: [0, 3] }),
    C('strict', ['指定，全數住院', 'Designate and admit everyone', '指定し、全員を入院させる'], ['隔離最徹底，兩週內病床就滿', 'The tightest isolation, and full wards within a fortnight', '隔離は最も確実。二週間で病床が埋まる'], 'sim.quarantine_fix+1 m.front+9 f.designated p(.5){trust-.03}{}', { cost: [0, 3] }),
    C('hold', ['再觀察兩週', 'Watch for two more weeks', 'あと二週間、様子を見る'], ['沒有法源，保健所只能「拜託」病人待在家', 'Without a legal basis the health centre can only ask patients to stay home', '根拠がなく、保健所は「お願い」するしかない'], 'seed+35 ho.seed+1 m.front+5 cred-.02')]);

E('e10', 2, 'pref', { tags: 'festival economy', urgent: 1, major: 1, fest: 'yukiakari' },
  ['雪燈祭前兩天', 'Two days before the lantern festival', '雪あかり祭まで、あと二日'],
  ['三千盞雪燈已經挖好，預估遊客四萬人。祭典占溫泉街年收入的六成。知事能做的只有「請求」：特措法還沒有適用到這個病，就算適用，也沒有禁止人出門的條文。實行委員長是豆腐店老闆，他說：「縣裡說停，我們就停。但請給我們一個可以跟大家交代的理由。」',
    'Three thousand snow lanterns are already dug. Forty thousand visitors are expected, and the festival is sixty per cent of the street\'s annual income. All the governor can do is ask: the special measures act does not yet apply to this disease, and even if it did, nothing in it forbids anyone from going out. The committee chair, who runs the tofu shop, says: "If the prefecture says stop, we stop. Give us a reason we can take back to people."',
    '雪灯籠は三千基、もう掘ってあります。人出の見込みは四万人。祭りは温泉街の年収の六割です。知事にできるのは「要請」だけ。特措法はまだこの病気に適用されておらず、適用されても外出を禁じる条文はありません。実行委員長は豆腐屋の主人です。「県が中止と言うなら中止します。ただ、皆に説明できる理由をください」。'],
  [C('cancel', ['請求中止，並由縣編列補償', 'Ask them to cancel, with prefectural compensation', '中止を要請し、県が補償を予算化する'], ['三千盞雪燈會在沒有人的街上亮一晚', 'Three thousand lanterns burn for one night in an empty street', '三千基の灯籠が、無人の通りで一晩だけ灯る'], 'econ-.015 trust+.02 m.request+5 ho.seed-2 ho.delay+2 f.fest_cancelled', { cost: [18, 4] }),
    C('outdoor', ['縮小為純戶外：不設室內休息所與甜酒攤', 'Scale down to outdoors only: no indoor rest areas, no amazake tents', '屋外のみに縮小する。屋内休憩所と甘酒の振る舞いは取りやめ'], ['零下八度，沒有人知道遊客會躲到哪裡取暖', 'At minus eight, nobody knows where visitors will go to warm up', '氷点下八度。客がどこで暖を取るかは誰にも分からない'], 'econ-.006 m.request+2 seed+40 ho.seed+1 f.fest_outdoor', { next: 'e11@6' }),
    C('go', ['照常舉行，入口量體溫', 'Go ahead, with temperature checks at the gates', '予定どおり開催し、入口で検温する'], ['量得到發燒，量不到潛伏期', 'You can measure a fever. You cannot measure an incubation period', '熱は測れる。潜伏期は測れない'], 'econ+.004 seed+140 ho.seed+3 ho.var+1 sim.theatre+1 f.fest_held', { next: 'e11@6' })]);

E('e11', 2, 'hc', { tags: 'cluster tracing', chain: 1, urgent: 1 },
  ['祭典後第六天', 'Six days after the festival', '祭りから六日目'],
  ['祭典志工、接駁巴士司機、兩家旅館的宴會場，病例同時出現。回溯調查顯示，共同點不是雪地，而是人們躲進去取暖的那幾個房間。遊客已經回到二十幾個縣，還有三個旅行團回了台灣與香港。',
    'Festival volunteers, a shuttle-bus driver, two banquet halls: cases appear together. Tracing backwards shows that what they share is not the snow but the few rooms where people went in to get warm. The visitors have gone home to more than twenty prefectures, and three tour groups have returned to Taiwan and Hong Kong.',
    '祭りのボランティア、送迎バスの運転手、二軒の旅館の宴会場。患者が同時に出ました。さかのぼり調査によれば、共通点は雪の上ではなく、人が暖を取りに入ったいくつかの部屋です。客は二十を超える県に帰り、三つのツアーが台湾と香港に戻っています。'],
  [C('sites', ['公布場所與時段，請到過的人主動聯絡', 'Publish the places and times and ask those who were there to call', '場所と時間帯を公表し、居合わせた人に連絡を呼びかける'], ['電話會打爆保健所', 'The health centre lines will jam', '保健所の電話が鳴りやまなくなる'], 'sim.trace+1 sim.ascertain+.05 m.front+8 trust+.02 ho.intel+2 ho.delay+1'),
    C('known', ['只聯絡名單上查得到的人', 'Contact only those on the lists', '名簿で分かる人だけに連絡する'], ['名單只有預約過的人', 'The lists hold only those who booked', '名簿にあるのは予約した人だけ'], 'm.front+3 seed+30 ho.seed+1'),
    C('abroad', ['另外把海外旅行團名單交給檢疫所通知對方', 'Also pass the overseas tour lists to the quarantine station for notification abroad', '加えて、海外ツアーの名簿を検疫所経由で相手国に伝える'], ['要先和旅行社談個資', 'First a talk with the travel agencies about personal data', 'まず旅行会社と個人情報の扱いを詰める'], 'sim.trace+1 m.front+6 m.share+10 ho.intel+3 ho.delay+2 f.tours_notified', { cost: [1, 2] })]);

E('e12', 2, 'jihs', { tags: 'guidance comms' },
  ['更衣室、接駁車、宴會場', 'Changing rooms, shuttle buses, banquet halls', '脱衣所、送迎バス、宴会場'],
  ['實地疫學團隊把四十一個群聚畫在同一張紙上：幾乎都發生在通風差、人擠、近距離說話的室內。露天風呂和滑雪道上一個都沒有。厚生勞動省問，這能不能寫成一句國民聽得懂的話。',
    'The field team puts forty-one clusters on one sheet. Nearly all happened indoors, where ventilation was poor, people were packed and talking at close range. Not one happened in an open-air bath or on a ski run. The ministry asks whether this can be said in one sentence that people will understand.',
    '実地疫学チームが四十一のクラスターを一枚の紙に並べました。ほとんどが、換気が悪く、人が密集し、近くで話す屋内で起きています。露天風呂とゲレンデでは一件もありません。厚生労働省が聞きます。国民に分かる一文にできますか。'],
  [C('slogan', ['一句口號：避開這三種場合', 'One slogan: avoid these three conditions', '一つの標語にする。この三つの条件を避ける'], ['好記；例外也會被一起記住', 'Easy to remember, and so are its exceptions', '覚えやすい。例外も一緒に覚えられてしまう'], 'm.request+6 trust+.02 npi:gatherings:1:30 info-.02'),
    C('sector', ['分業種寫詳細指引', 'Write detailed guidance for each industry', '業種別に詳しいガイドラインを作る'], ['旅館業四十二頁，沒有人讀完', 'Forty-two pages for inns. Nobody finishes them', '旅館業向けは四十二ページ。最後まで読む人はいない'], 'm.request+2 econ+.003 m.front+3', { cost: [2, 0] }),
    C('wait', ['證據還不夠，先不發布', 'The evidence is incomplete, so hold it back', '根拠が足りないので、まだ出さない'], ['嚴謹，但其他人會替你下結論', 'Rigorous. Others will draw the conclusion for you', '厳密ではある。結論は他の誰かが出す'], 'info+.04 cred-.01 seed+20')]);

E('e13', 2, 'city', { tags: 'elderly community' },
  ['回覽板還傳不傳', 'Should the circulating notice still circulate', '回覧板を回すか、止めるか'],
  ['白嶺町六十五歲以上的居民占四成四，多數人不用智慧型手機。町內會長來問：回覽板要一戶一戶手遞手傳下去，現在還能傳嗎？不傳的話，防疫通知要怎麼送到獨居的老人家手上？',
    'Forty-four per cent of the town is over sixty-five and most do not use smartphones. The head of the neighbourhood association asks: the circulating notice board passes from hand to hand, house to house. Should it still go round? If not, how does a health notice reach people who live alone?',
    '白嶺町の高齢化率は四十四％。スマートフォンを使わない人が大半です。町内会長が聞きに来ました。回覧板は一軒ずつ手渡しで回します。今も回していいのでしょうか。止めるなら、独り暮らしのお年寄りにどうやって知らせますか。'],
  [C('phone', ['改由民生委員逐戶打電話，順便問候', 'Have the welfare commissioners telephone each household and check on them', '民生委員が一軒ずつ電話し、安否も確かめる'], ['一通電話平均十八分鐘', 'The average call lasts eighteen minutes', '電話は一件あたり平均十八分'], 'trust+.03 m.request+4 m.front+3 sim.ascertain+.03'),
    C('radio', ['用防災行政無線每天廣播兩次', 'Broadcast twice a day on the disaster-prevention radio', '防災行政無線で一日二回放送する'], ['山谷會有回音，聽不清楚的人不少', 'The valley echoes, and many cannot make out the words', '谷にこだまして、聞き取れない人も多い'], 'm.request+2 trust+.01'),
    C('pass', ['照傳，附一瓶酒精', 'Keep passing it, with a bottle of hand rub attached', '回覧を続け、消毒液を一本付ける'], ['回覽板到第七戶時，通知已經過期三天', 'By the seventh house the notice is three days old', '七軒目に届くころ、お知らせは三日遅れ'], 'm.request+1 sim.theatre+1')]);

E('e14', 2, 'quarantine', { tags: 'border airport' },
  ['檢疫是入境的事', 'Quarantine faces inward', '検疫は入国のためにある'],
  ['農曆春節前，地方機場每週有六班包機往返桃園、高雄與香港。檢疫所長提醒你：檢疫法是為入境者而設，對離境旅客沒有任何權限。能做的只有發健康卡片、拜託航空公司，以及通知對方。',
    'Before Lunar New Year the regional airport has six charter flights a week to Taoyuan, Kaohsiung and Hong Kong. The quarantine station chief reminds you that the Quarantine Act is written for arrivals. It gives no power over anyone leaving. What can be done is to hand out health cards, ask the airlines, and tell the other side.',
    '春節を前に、地方空港では桃園・高雄・香港とのチャーター便が週六便。検疫所長が念を押します。検疫法は入国者のための法律で、出国する人への権限は何もありません。できるのは、健康カードの配布、航空会社への依頼、そして相手側への連絡です。'],
  [C('cards', ['在出境大廳發多語健康卡，設自願檢測站', 'Hand out multilingual health cards in departures and set up a voluntary test booth', '出発ロビーで多言語の健康カードを配り、任意の検査ブースを置く'], ['願意在登機前驗的人不到一成', 'Fewer than one in ten want a test before boarding', '搭乗前に検査を受ける人は一割に満たない'], 'ho.seed-1 ho.intel+1 trust+.01 f.exit_cards', { cost: [3, 0] }),
    C('airline', ['請航空公司勸有症狀者改期，免收手續費', 'Ask the airlines to rebook symptomatic passengers without a fee', '症状のある人の便変更を、手数料なしで航空会社に頼む'], ['沒有法源，全看地勤人員怎麼開口', 'There is no legal basis. It rests on how the ground staff ask', '根拠はない。地上係員の声のかけ方しだい'], 'ho.seed-1 ho.delay+1 m.request+2 econ-.002', { cost: [0, 1] }),
    C('none', ['不是檢疫所的權限，不做', 'It is outside the station\'s powers. Do nothing', '権限の外なので、何もしない'], ['法律上完全正確', 'Entirely correct in law', '法律上は完全に正しい'], 'ho.seed+1 ho.intel-1')]);

// ---- Act 3: 要請 / The requests ---------------------------------------------------------------------------------------
E('e15', 3, 'caicm', { tags: 'law governance', major: 1 },
  ['知事的請求書', 'The governor\'s written request', '知事からの要請書'],
  ['病例擴及縣內三個醫療圈。知事正式請求中央對縣北三個市町村適用「蔓延防止等重點措施」。內閣感染症危機管理統括廳的課長向你說明：重點措施可以請求餐飲店縮短營業時間，對拒不配合又接到命令的業者才有行政罰鍰；對一般民眾，從頭到尾都只是請求。',
    'Cases have reached three medical districts. The governor formally asks the centre to apply "priority measures to prevent spread" to three northern municipalities. A director at the Cabinet Agency for Infectious Disease Crisis Management explains: under priority measures governors may ask restaurants to shorten hours, and only a business that refuses and then defies an order faces an administrative fine. For ordinary residents it is a request from beginning to end.',
    '患者は県内三つの医療圏に広がりました。知事は、県北の三市町村への「まん延防止等重点措置」の適用を国に正式に要請します。内閣感染症危機管理統括庁の課長が説明します。重点措置では飲食店に時短を要請でき、応じずに命令も守らない事業者に限って過料があります。住民に対しては、最初から最後まで「お願い」です。'],
  [C('apply', ['適用三個市町村，並發放協力金', 'Apply it to the three municipalities, with cooperation payments', '三市町村に適用し、協力金を支給する'], ['協力金按營業額計算要多兩週審核', 'Payments scaled to turnover take two more weeks to process', '売上に応じた協力金は、審査に二週間余計にかかる'], 'post:.35:30 econ-.012 m.coord+6 m.request+3 fat+.02 ho.seed-1 f.juten', { cost: [25, 4] }),
    C('own', ['不適用，由縣自行發布「警報」', 'Do not apply it; let the prefecture issue its own "alert"', '適用せず、県独自の「警報」を出してもらう'], ['沒有法源，也沒有協力金', 'No legal basis and no payments', '法的根拠も協力金もない'], 'post:.2:21 m.coord-6 m.request-3 econ-.004'),
    C('wide', ['直接對全縣適用', 'Apply it to the whole prefecture', '県全域に適用する'], ['南部的市長會說：我們一個病例都沒有', 'Mayors in the south will say they have not had one case', '県南の市長は言う。うちは一人も出ていない'], 'post:.4:30 econ-.025 m.coord-3 fat+.04 ho.seed-2 f.juten', { cost: [45, 6] })]);

E('e16', 3, 'city', { tags: 'elderly care' },
  ['特別養護老人院的玻璃門', 'The glass door at the nursing home', '特別養護老人ホームのガラス戸'],
  ['白嶺町的特別養護老人院「雪割草之家」有八十位住民，平均年齡八十八歲。施設長想全面禁止會面。一位女兒每天下午三點都來陪母親吃點心，她問：「隔著玻璃門也不行嗎？媽媽已經不太認得電話裡的聲音了。」',
    'The Yukiwariso nursing home in Shiranezawa has eighty residents with an average age of eighty-eight. The manager wants to stop all visits. A daughter comes every day at three to sit with her mother over a snack. She asks: "Not even through the glass door? She no longer recognises my voice on the telephone."',
    '白嶺町の特別養護老人ホーム「雪割草の家」。入所者は八十人、平均年齢は八十八歳です。施設長は面会の全面禁止を考えています。毎日午後三時に母親とおやつを食べに来る娘さんが聞きます。「ガラス越しでも駄目ですか。母はもう、電話の声では私だと分からないんです」。'],
  [C('window', ['隔窗會面，並每週篩檢工作人員', 'Visits at the window, and weekly screening of staff', '窓越しの面会にし、職員を毎週検査する'], ['病毒多半是跟著職員的通勤進來的', 'The virus mostly arrives with the staff commute', 'ウイルスはたいてい職員の通勤とともに入る'], 'trust+.03 sim.ipc+1 m.front+3', { cost: [3, 0] }),
    C('ban', ['全面禁止會面', 'Stop all visits', '面会を全面禁止する'], ['最安全，也最容易寫進通知', 'The safest, and the easiest to put in a notice', '最も安全で、通知にも書きやすい'], 'sim.ipc+1 trust-.02 fat+.02'),
    C('leave', ['交給各施設自行判斷', 'Leave it to each home', '各施設の判断に任せる'], ['八十位住民、夜班三個人', 'Eighty residents and three on the night shift', '入所者八十人に、夜勤は三人'], 'seed+25 p(.4){trust-.04 conf-.03}{}')]);

E('e17', 3, 'hc', { tags: 'tracing workload', major: 1 },
  ['保健所的白板寫不下了', 'The whiteboard is full', '保健所のホワイトボードが埋まった'],
  ['北信保健所每天新增六十位確診者，每一位要打二十通電話。保健師已經連續上班十九天，昨天有人在更衣室哭。所長拿著一份提案來找你：停止對所有接觸者的追蹤，只查醫療機構、高齡者施設與宿舍。',
    'The Hokushin centre takes sixty new cases a day and each needs twenty telephone calls. The nurses have worked nineteen days without a break and yesterday one was crying in the changing room. The director brings you a proposal: stop tracing every contact and investigate only hospitals, care homes and dormitories.',
    '北信保健所の新規患者は一日六十人。一人につき電話が二十本要ります。保健師は十九日連続で出勤していて、昨日は更衣室で泣いている人がいました。所長が案を持ってきます。接触者全員の追跡をやめ、医療機関と高齢者施設、寮に絞る案です。'],
  [C('focus', ['重點化：只查高風險場所', 'Prioritise: investigate high-risk settings only', '重点化する。リスクの高い場所だけを調べる'], ['有些傳播鏈會就此看不見', 'Some chains of transmission will go unseen', '見えなくなる感染の連鎖が出る'], 'm.front-12 sim.trace-1 sim.ipc+1 ho.intel-1 f.focused'),
    C('outsource', ['把健康觀察電話外包給客服中心', 'Contract a call centre for the daily health checks', '健康観察の電話をコールセンターに委託する'], ['招標要十天，緊急隨意契約要寫理由書', 'A tender takes ten days. An emergency contract needs a written justification', '入札なら十日。緊急の随意契約には理由書が要る'], 'm.front-8 sim.trace+1', { cost: [8, 1] }),
    C('keep', ['維持全數調查', 'Keep investigating every case', '全例の調査を続ける'], ['原則是對的，人已經撐不住了', 'The principle is right. The people are at their limit', '原則は正しい。人がもう持たない'], 'm.front+12 sim.trace+1 p(.45){sim.trace-2 trust-.02 f.nurse_quit}{}')]);

E('e18', 3, 'dmat', { tags: 'hospital beds' },
  ['關門的旅館，缺床的醫院', 'Closed inns, full wards', '休業中の旅館、足りない病床'],
  ['縣醫療調整本部的 DMAT 後勤人員指出一件事：溫泉街有十一家旅館正在休業，每間都有獨立浴廁；而輕症者占了病床的六成。民間醫院說，沒有空床補償就無法再騰出病床。',
    'A DMAT logistician at the prefectural medical coordination headquarters points something out: eleven inns in the hot-spring street are closed, every room with its own bathroom, while mild cases occupy sixty per cent of hospital beds. The private hospitals say they cannot free more beds without payment for keeping them empty.',
    '県の医療調整本部で、DMATのロジ担当が指摘します。温泉街では十一軒の旅館が休業中で、どの部屋にも風呂とトイレがある。一方、病床の六割は軽症者です。民間病院は、空床補償がなければこれ以上は空けられないと言います。'],
  [C('inns', ['租下休業旅館作為住宿療養設施', 'Lease the closed inns as lodging facilities for mild cases', '休業中の旅館を宿泊療養施設として借り上げる'], ['旅館有收入，病床也空出來', 'The inns earn, and the beds come free', '旅館に収入が入り、病床が空く'], 'sim.care+1 sim.quarantine_fix+1 econ+.004 m.request+4 m.front-3 f.inn_care', { cost: [14, 0] }),
    C('pay', ['對民間醫院發空床補償', 'Pay private hospitals to hold empty beds', '民間病院に空床補償を出す'], ['最快，也最貴', 'The fastest and the dearest', '最も早く、最も高い'], 'sim.care+1 m.coord+3', { cost: [26, 1] }),
    C('home', ['輕症一律居家療養', 'Send every mild case home', '軽症者はすべて自宅療養とする'], ['三代同堂的家裡沒有第二間浴室', 'A three-generation house has no second bathroom', '三世代同居の家に、二つ目の風呂はない'], 'seed+40 m.front+6 trust-.02')]);

E('e19', 3, 'mhlw', { tags: 'testing' },
  ['行政檢查的門檻', 'Who gets a test', '行政検査の入口'],
  ['目前的檢驗屬於行政檢查，要經保健所判斷才能做。診所醫師抱怨打了五通電話才幫病人排到。民間檢驗公司說，只要納入保險給付，下週產能就能增加五倍；地方衛生研究所擔心品質管不住。',
    'Testing is an administrative test, done only when the health centre decides. Clinic doctors complain that it takes five calls to get one patient tested. Commercial laboratories say that with insurance coverage they can raise capacity fivefold by next week. The public health institutes worry about quality.',
    '今の検査は行政検査で、保健所が必要と判断して初めて行われます。診療所の医師は、患者一人の検査に電話を五本かけたとこぼします。民間検査会社は、保険適用になれば来週には能力を五倍にできると言います。地方衛生研究所は精度管理を心配しています。'],
  [C('insure', ['納入保險，醫師判斷即可送驗，並做外部精度管理', 'Cover it by insurance, let doctors order it, and run external quality assessment', '保険適用とし、医師の判断で検査できるようにして、外部精度管理を行う'], ['陽性數會先暴增，新聞標題不會好看', 'Positives jump first, and the headlines will not be kind', 'まず陽性者数が跳ね上がる。見出しは厳しくなる'], 'sim.ascertain+.1 m.front-5 surv.labnet+1 conf-.02 ho.intel+1', { cost: [10, 1] }),
    C('gate', ['維持由保健所把關', 'Keep the health centres as gatekeepers', '保健所による判断を維持する'], ['數字漂亮，但數字不是疫情', 'Tidy numbers. The numbers are not the outbreak', '数字は整う。数字は流行そのものではない'], 'm.front+6 cred-.02 trust-.02 ho.intel-1'),
    C('drive', ['在滑雪場停車場設得來速採檢', 'Set up drive-through sampling in the ski-area car park', 'スキー場の駐車場にドライブスルー検体採取場を設ける'], ['零下的戶外，採檢人員每四十分鐘要換班', 'Below zero, the samplers change shift every forty minutes', '氷点下の屋外。採取の担当は四十分ごとに交代'], 'sim.ascertain+.06 trust+.02 m.front+2', { cost: [5, 0] })]);

E('e20', 3, 'pref', { tags: 'movement tourism' },
  ['縣境上的看板', 'The sign at the prefectural border', '県境の電光掲示板'],
  ['鄰縣知事在記者會上請縣民「暫緩跨越縣境的移動」，高速公路的電子看板當晚就換了字。滑雪協會來陳情：纜車是戶外的，危險的是餐廳和宿舍，請不要一句話把整個雪季關掉。',
    'The governor next door asks residents at a press conference to "refrain from travel across the prefectural border", and the expressway signs change that evening. The ski association comes with a petition: the lifts are outdoors, the risk is in the restaurants and dormitories, please do not close a whole season with one sentence.',
    '隣県の知事が会見で「県境をまたぐ移動の自粛」を県民に求め、高速道路の電光掲示板はその夜のうちに書き換わりました。スキー協会が陳情に来ます。リフトは屋外です。危ないのは食堂と寮です。一言でシーズンを丸ごと止めないでください。'],
  [C('targeted', ['與協會訂指引：纜車照開，餐廳限員，宿舍改兩人房', 'Agree guidelines: lifts run, restaurants cap numbers, dormitories go to two per room', '協会と指針を作る。リフトは運行、食堂は人数制限、寮は二人部屋に'], ['業者要多租一棟宿舍', 'The operators must rent a second dormitory', '事業者は寮をもう一棟借りることになる'], 'econ+.006 m.request+4 npi:gatherings:2:30 ho.seed-1', { cost: [6, 0] }),
    C('join', ['跟進，請縣民與遊客暫緩往來', 'Follow suit and ask residents and visitors to stay put', '同調し、県民と観光客に往来の自粛を求める'], ['雪季提前結束，季節工一夜之間失業', 'The season ends early and seasonal staff are out of work overnight', 'シーズンは打ち切り。季節スタッフは一夜で職を失う'], 'econ-.02 post:.3:21 fat+.03 ho.seed-1 p(.5){seed+30 ho.seed+1}{}'),
    C('open', ['不設限，呼籲各自注意', 'No limits; ask everyone to take care', '制限はせず、各自の注意を呼びかける'], ['訂房數回升得很快', 'Bookings recover quickly', '予約はすぐに戻る'], 'econ+.01 seed+60 ho.seed+2 m.coord-3')]);

E('e21', 3, 'pref', { tags: 'misinformation' },
  ['蒸氣能殺菌，溫泉水會傳染', 'Steam kills it; the spring water carries it', '湯けむりで殺菌、温泉水でうつる'],
  ['同一天，兩則相反的謠言都上了熱門：一則說去泡溫泉吸蒸氣可以殺死病毒，一則說病毒就是從溫泉水來的。前者讓澡堂大排長龍，後者讓九州的溫泉旅館也接到退訂。',
    'On the same day two opposite rumours trend. One says that breathing hot-spring steam kills the virus. The other says the virus comes from the spring water. The first fills the bathhouses with queues. The second brings cancellations to inns as far away as Kyushu.',
    '同じ日に、正反対の二つの噂が広がりました。一つは「温泉の湯けむりを吸えばウイルスは死ぬ」。もう一つは「ウイルスは温泉水から来た」。前者で銭湯に行列ができ、後者で九州の温泉旅館にまでキャンセルが出ています。'],
  [C('joint', ['與溫泉協會、JIHS 開聯合說明會', 'Hold a joint briefing with the hot-spring association and JIHS', '温泉協会、JIHSと合同で説明会を開く'], ['科學家說「目前沒有證據」，記者想聽「絕對安全」', 'The scientist says "no evidence so far". The reporters want "completely safe"', '科学者は「現時点で根拠はない」と言い、記者は「絶対安全」を聞きたがる'], 'info-.05 trust+.02 cred+.01 econ+.003', { cost: [1, 1] }),
    C('qa', ['只在官網貼問答集', 'Post a question-and-answer page on the website', '公式サイトにQ&Aを載せるだけにする'], ['三千次瀏覽，對上四百萬次轉貼', 'Three thousand views against four million shares', '閲覧三千回。対する拡散は四百万回'], 'info-.01'),
    C('ignore', ['不回應，以免幫謠言擴散', 'Say nothing, so as not to spread it further', '拡散を助けないよう、反応しない'], ['澡堂的隊伍排到了馬路上', 'The bathhouse queue reaches the road', '銭湯の行列は道路まで延びた'], 'info+.05 seed+20 econ-.004')]);

E('e22', 3, 'pref', { tags: 'workers border equity', major: 1 },
  ['想在除夕前回家的人', 'People who want to be home by New Year\'s Eve', '大晦日までに帰りたい人たち'],
  ['雪季提前收尾，滑雪場的打工度假員工想在農曆除夕前回台灣。十四人裡有四人在咳嗽。他們的簽證不能領失業給付，宿舍下週就要清空。台北駐日經濟文化代表處的窗口打來問：有沒有我們幫得上忙的地方？',
    'The season is winding down early and the working-holiday staff want to be back in Taiwan by Lunar New Year\'s Eve. Four of the fourteen are coughing. Their visas give no right to unemployment benefit and the dormitory empties next week. A contact at the Taipei Economic and Cultural Representative Office in Japan calls to ask whether there is anything they can do.',
    'シーズンが早めに終わり、ワーキングホリデーの従業員たちは旧暦の大晦日までに台湾へ帰りたがっています。十四人のうち四人が咳をしています。この在留資格では失業給付は受けられず、寮は来週で閉まります。台北駐日経済文化代表処の担当者から電話が入りました。何か手伝えることはありますか。'],
  [C('managed', ['安排登機前檢驗、陽性者免費住宿療養，並把名單交給對方', 'Arrange pre-flight tests, free lodging for those positive, and share the list with the other side', '搭乗前検査と陽性者の無料宿泊療養を手配し、名簿を相手側に渡す'], ['要本人同意，也要有人半夜開車載他們去機場', 'It needs their consent, and someone to drive them to the airport at night', '本人の同意と、夜中に空港まで送る運転手が要る'], 'trust+.03 m.share+10 ho.seed-2 ho.intel+3 ho.delay+2 f.managed_return', { cost: [5, 2] }),
    C('stay', ['提供宿舍延住，請他們症狀緩解後再走', 'Extend the dormitory and ask them to leave once they are well', '寮の延長を用意し、回復してからの帰国を勧める'], ['有人會留下，有人會改搭明天的早班機', 'Some will stay. Some will take tomorrow\'s first flight', '残る人もいる。明日の始発便に変える人もいる'], 'ho.seed-1 ho.delay+1 trust+.01', { cost: [2, 0] }),
    C('self', ['這是個人的旅行，不介入', 'It is private travel; do not intervene', '個人の旅行なので関与しない'], ['四個咳嗽的人，三個半小時的航程', 'Four people coughing on a flight of three and a half hours', '咳をする四人、三時間半のフライト'], 'ho.seed+2 ho.intel-2 f.unmanaged_return')]);

// ---- Act 4: 春節の便 / The New Year flights ---------------------------------------------------------------------------
E('e23', 4, 'mhlw', { tags: 'ihr data-sharing', major: 1 },
  ['這份名單能不能出國', 'Can this list leave the country', 'この名簿は国外に出せるか'],
  ['國際衛生條例的國家對口單位設在厚生勞動省，對世界衛生組織的通報已經完成。問題是台灣：祭典後回台的旅客與接觸者共七十三人，台灣不是世衛會員。法務擔心個人資料保護法，國際課說可以走日本台灣交流協會的管道，但從來沒有傳過病例名冊。',
    'The national focal point under the International Health Regulations sits in the health ministry, and WHO has been notified. The question is Taiwan: seventy-three travellers and contacts went back after the festival, and Taiwan is not a WHO member. The lawyers worry about the personal information act. The international division says the Japan–Taiwan Exchange Association channel exists but has never carried a line list.',
    '国際保健規則の連絡窓口は厚生労働省にあり、WHOへの通報は済んでいます。問題は台湾です。祭りの後に台湾へ戻った旅行者と接触者は七十三人。台湾はWHOに加盟していません。法務は個人情報保護法を気にしています。国際課によれば、日本台湾交流協会の経路はあるものの、患者の名簿を送った前例はありません。'],
  [C('full', ['以公共衛生例外提供完整名冊與座位表', 'Send the full list and seat maps under the public-health exception', '公衆衛生上の例外として、名簿と座席表をすべて提供する'], ['需要局長簽字，以及一份事後向國會說明的備忘錄', 'It needs the director-general\'s signature and a memo for the Diet afterwards', '局長の決裁と、後日国会に説明するためのメモが要る'], 'm.share+15 ho.intel+4 ho.delay+2 sol+.03 cred+.02 f.list_shared', { cost: [0, 4] }),
    C('aggregate', ['只提供去識別化的彙總資料', 'Send de-identified aggregates only', '匿名化した集計だけを提供する'], ['對方知道有多少人，不知道是誰', 'They learn how many, not who', '相手は人数を知るが、誰かは知らない'], 'm.share+6 ho.intel+1'),
    C('who', ['一切經由世衛管道', 'Everything through WHO channels', 'すべてWHO経由とする'], ['訊息抵達台北時，潛伏期已經過了', 'By the time it reaches Taipei the incubation period is over', '台北に届くころには潜伏期間が過ぎている'], 'm.share-6 ho.intel-2 ho.delay-1 cred-.01')]);

E('e24', 4, 'quarantine', { tags: 'airport handoff', urgent: 1, major: 1 },
  ['四十七號登機門', 'Gate forty-seven', '四十七番搭乗口'],
  ['飛往桃園的包機，一百八十位旅客都在白嶺澤住過三晚。登機前四十分鐘，地勤回報有三位旅客發燒，其中一位是領隊。機長有權拒絕搭載，檢疫所沒有。領隊說：「我要是不上去，這一團四十個長輩誰帶回家？」',
    'A charter to Taoyuan carries 180 passengers who all spent three nights in Shiranezawa. Forty minutes before boarding the ground staff report three with fever, one of them the tour leader. The captain may refuse carriage. The quarantine station may not. The tour leader says: "If I do not board, who takes these forty old people home?"',
    '桃園行きのチャーター便。乗客百八十人は全員、白嶺沢に三泊しています。搭乗四十分前、地上係員から、発熱者が三人いると連絡が入りました。一人は添乗員です。搭乗を断る権限は機長にあり、検疫所にはありません。添乗員は言います。「私が乗らなかったら、このお年寄り四十人を誰が連れて帰るんですか」。'],
  [C('offload', ['協調三人改搭後續班機：免費檢驗與住宿，旅行社派代理領隊', 'Arrange for the three to fly later: free tests and lodging, and a replacement leader from the agency', '三人を後の便に振り替える。検査と宿泊は無料、旅行会社が代わりの添乗員を出す'], ['航班延誤七十分鐘', 'The flight leaves seventy minutes late', '出発は七十分遅れる'], 'ho.seed-2 ho.delay+2 ho.intel+1 trust+.02 econ-.002', { cost: [3, 1] }),
    C('notify', ['讓班機起飛，同時把座位表與症狀紀錄傳給台灣疾管署', 'Let it depart, and send the seat map and symptom notes to Taiwan CDC', '出発させ、座席表と症状の記録を台湾の疾病管制署に送る'], ['桃園的檢疫官會在空橋口等', 'Quarantine officers will be waiting at the air bridge in Taoyuan', '桃園の検疫官がボーディングブリッジで待つ'], 'ho.intel+3 m.share+6 ho.seed+1', { req: '!f.unmanaged_return' }),
    C('fly', ['不介入，照常起飛', 'Do not intervene; depart on time', '関与せず、定刻で出発させる'], ['三個半小時後，一百八十個人各自回到六個縣市', 'Three and a half hours later, 180 people scatter to six counties', '三時間半後、百八十人は六つの県市に散る'], 'ho.seed+3 ho.intel-1 f.flew_blind')]);

E('e25', 4, 'pref', { tags: 'exit-strategy festival', fest: 'hanami' },
  ['櫻花預測', 'The cherry-blossom forecast', '桜の開花予想'],
  ['重點措施到期日是三月二十一日，氣象公司的開花預測是三月二十六日。新增病例降到高峰的四分之一，但保健所的人力還沒有恢復。商店街的布條已經印好了：「今年也請來賞花」。',
    'The priority measures expire on 21 March. The forecast for the first blossom is 26 March. New cases are a quarter of the peak, but the health centres have not got their people back. The shopping street has already printed its banner: "Come and see the blossom again this year."',
    '重点措置の期限は三月二十一日。民間の開花予想は三月二十六日です。新規患者はピークの四分の一まで減りましたが、保健所の人手はまだ戻っていません。商店街の横断幕はもう刷り上がっています。「今年もお花見にどうぞ」。'],
  [C('staged', ['依指標分階段解除，賞花請「邊走邊看」', 'Lift in stages by indicator, and ask people to view the blossom on the move', '指標に沿って段階的に解除し、花見は「歩きながら」をお願いする'], ['指標一次只有一半的人看得懂', 'Only half the audience follows the indicators at any one time', '指標を理解できる人は、いつも半分ほど'], 'post:.15:21 econ+.008 m.request+3 fat-.02 trust+.02'),
    C('date', ['依原訂日期全面解除', 'Lift everything on the promised date', '約束の期日に全面解除する'], ['守信用。病毒不看日曆', 'A promise kept. The virus does not read calendars', '約束は守られる。ウイルスは暦を読まない'], 'econ+.015 fat-.04 m.request+2 seed+50 ho.seed+1'),
    C('extend', ['延長兩週，跨過賞花季', 'Extend two weeks, past the blossom', '二週間延長し、花見の時期をまたぐ'], ['請求的效力一次比一次弱', 'Each request works a little less than the last', '要請の効き目は、回を重ねるごとに弱まる'], 'econ-.012 fat+.05 m.request-8 ho.seed-1 trust-.02')]);

// ---- Investigation scenes ------------------------------------------------------------------------------------------
const SCENES = [
  caseFile({
    id: 'ab-jp-onsen-bathwater', scenario: id, act: 1, year: 2028, place: ['日本長野縣・白嶺澤溫泉', 'Shiranezawa hot spring, Nagano, Japan', '長野県・白嶺沢温泉'], lat: 36.86, lon: 138.37,
    title: ['浴槽裡有答案，但不是這一題的', 'The bath holds an answer to a different question', '浴槽に答えはある。ただし別の問いの'],
    teaser: ['浴槽水驗出退伍軍人菌。六位病人，五位的檢驗對不上。你有一張名單和一個下午。', 'The bath water grows legionella. Five of six patients do not match. You have one line list and one afternoon.', '浴槽水からレジオネラ。患者六人のうち五人は検査が合わない。手元には名簿が一枚と、午後が半日。'],
    pov: ['北信保健所的保健師', 'A public health nurse at the Hokushin health centre', '北信保健所の保健師'], tags: ['field-craft', 'anchoring', 'line-list', 'respiratory'], difficulty: 3, minutes: 8,
    exhibit: xTable(['六位病人', 'Six patients', '患者六人'],
      [['編號', 'No.', '番号'], ['年齡', 'Age', '年齢'], ['入浴', 'Bathed', '入浴'], ['尿中抗原', 'Urinary antigen', '尿中抗原'], ['家人發病', 'Family ill', '家族の発症'], ['發病距入浴（日）', 'Days from bath to onset', '入浴から発症（日）']],
      [[1, 81, 'Y', '+', 0, 6], [2, 74, 'Y', '-', 2, 4], [3, 46, 'Y', '-', 1, 5], [4, 39, 'N', '-', 3, 0], [5, 68, 'Y', '-', 2, 4], [6, 23, 'N', '-', 0, 0]],
      ['四號是浴場對面食堂的員工，六號是滑雪場宿舍的季節工，兩人都沒有入浴。', 'No. 4 works in the canteen opposite the bath and No. 6 is a seasonal worker in the ski dormitory. Neither bathed.', '四番は浴場の向かいの食堂の従業員、六番はスキー場の寮の季節スタッフ。どちらも入浴していない。']),
    intro: [['所長說：「浴槽有菌、病人有肺炎，這不就結了？」名單在你桌上。退伍軍人菌症不會人傳人。',
      'The director says: "Bacteria in the bath, pneumonia in the patients. Is that not the end of it?" The line list is on your desk. Legionellosis does not pass from person to person.',
      '所長は言います。「浴槽に菌、患者に肺炎。それで終わりじゃないか」。名簿はあなたの机の上です。レジオネラ症は、人から人へはうつりません。'],
    [['family', ['先看「家人發病」那一欄', 'Start with the "family ill" column', 'まず「家族の発症」の欄を見る'], 2], ['bath', ['先確認每個人泡了哪一池', 'First establish which pool each person used', 'まず各人がどの浴槽に入ったかを確かめる'], 1], ['close', ['同意所長，準備結案報告', 'Agree with the director and draft the closing report', '所長に同意し、終結の報告書を準備する'], 0]]],
    deduce: ['multi', ['哪些觀察和「單純的退伍軍人菌症集體感染」不相容？', 'Which observations do not fit a simple legionellosis outbreak?', '「単純なレジオネラ症の集団発生」と合わない所見はどれですか。'],
      [['fam', '四位病人的家人接連發病', 'Relatives of four patients fell ill in turn', '患者四人の家族が次々に発症している'], ['nobath', '兩位病人沒有入浴', 'Two patients never bathed', '二人は入浴していない'], ['old', '一號病人八十一歲', 'Patient 1 is eighty-one', '一番の患者は八十一歳'], ['water', '浴槽水培養出退伍軍人菌', 'The bath water grows legionella', '浴槽水からレジオネラが培養された']],
      ['fam', 'nobath'], ['家人接連發病代表人傳人；沒入浴的人發病代表暴露不在水裡。浴槽的菌是真的，一號病人可能真的是退伍軍人菌症。兩件事同時為真，才是最容易看漏的情況。',
        'Relatives falling ill in turn means person-to-person spread. Illness in people who never bathed means the exposure is not in the water. The bacteria in the bath are real and patient 1 may truly have legionellosis. Two true things at once is the case most easily missed.',
        '家族が次々に発症するのは、人から人への感染を意味します。入浴していない人の発症は、曝露が水の中にないことを意味します。浴槽の菌は本物で、一番の患者は本当にレジオネラ症かもしれません。二つが同時に本当である場合が、いちばん見落とされます。']],
    turn: [['你把想法告訴所長。他沉默了一會兒：「如果你是對的，連假三天有四千個人住進這條街。如果你錯了，我們就是把一條溫泉街嚇空的保健所。」',
      'You tell the director what you think. He is silent for a while. "If you are right, four thousand people stay in this street over the holiday. If you are wrong, we are the health centre that emptied a hot-spring town for nothing."',
      'あなたは所長に考えを伝えます。所長はしばらく黙っていました。「君が正しければ、連休の三日間で四千人がこの通りに泊まる。間違っていたら、うちは温泉街を空にした保健所だ」。'],
    [['both', ['兩件事都處理：浴場消毒，同時把檢體送去做網羅檢查', 'Handle both: disinfect the bath and send specimens for broad testing', '両方に対応する。浴槽を消毒し、同時に検体を網羅的検査に出す'], 2], ['bathonly', ['先把浴場處理好再說', 'Deal with the bath first', 'まず浴槽の対応を済ませる'], 0]]],
    close: [['傍晚，環境保健研究所的技師回電。', 'In the evening the technician at the institute calls back.', '夕方、環境保健研究所の技師から折り返しの電話が来ます。'],
      ['把兩條線都寫進給縣府的報告', 'Put both lines in the report to the prefecture', '二つの線をどちらも県への報告に書く'], ['寫下疑點，建議觀察', 'Note the doubt and recommend watching', '疑問点を記し、経過観察を提案する'], ['以退伍軍人菌症結案', 'Close it as legionellosis', 'レジオネラ症として終結する']],
    endings: {
      good: ['triumphant', ['兩件事', 'Two things', '二つのこと'], ['報告的第一行寫著：「本件可能為兩起獨立事件之重疊。」六天後，JIHS 回報了一種沒有紀錄的病毒。那時白嶺町已經比全國早六天開始找人。',
        'The first line of the report reads: "This may be two independent events overlapping." Six days later JIHS reports a virus with no record. By then Shiranezawa has been looking for people for six days longer than anyone else.',
        '報告の一行目にはこうあります。「本件は、独立した二つの事象が重なっている可能性がある」。六日後、JIHSから記録のないウイルスの報告が届きました。その時点で白嶺町は、全国より六日早く人を探し始めていました。'], [['ab.ho.delay', 1], ['ab.ho.intel', 1], ['meter.front', -3]]],
      mid: ['bittersweet', ['備註欄', 'The remarks box', '備考欄'], ['疑點寫進了備註欄。備註欄通常沒有人讀，但這一次縣府的防疫醫師讀了，三天後打電話來。晚了三天，不算太晚。',
        'The doubt goes into the remarks box. Nobody usually reads the remarks box. This time the prefectural medical officer does, and calls three days later. Three days late is not too late.',
        '疑問点は備考欄に書かれました。備考欄はふつう誰も読みません。今回は県の防疫担当医が読み、三日後に電話をくれました。三日遅れは、手遅れではありません。'], [['ab.ho.intel', 0]]],
      bad: ['grim', ['結案', 'Closed', '終結'], ['浴場消毒完成，報告結案。連假照常，四千人住進溫泉街。兩週後，十一個都道府縣的保健所各自收到一張看不懂的肺炎發生屆。',
        'The bath is disinfected and the file closed. The holiday goes ahead and four thousand people stay in the street. Two weeks later health centres in eleven prefectures each receive a pneumonia notification they cannot explain.',
        '浴槽の消毒が終わり、報告は終結しました。連休は予定どおりで、四千人が温泉街に泊まりました。二週間後、十一の都府県の保健所に、説明のつかない肺炎の発生届が一枚ずつ届きます。'], [['ab.ho.seed', 1], ['ab.ho.delay', -1]]],
    },
    debrief: {
      history: ['虛構案例。它借用的是真實的調查教訓：一九七六年費城退伍軍人大會的肺炎，花了半年才找到病原；而在溫泉與循環式浴槽，退伍軍人菌本來就不罕見，驗出來不代表它就是這一次的原因。',
        'A fictional case. It borrows a real lesson: the pneumonia at the 1976 legionnaires convention in Philadelphia took half a year to explain, and legionella is not rare in hot springs and recirculating baths, so finding it does not make it the cause this time.',
        '架空の事例です。下敷きにしたのは実際の教訓です。一九七六年、フィラデルフィアの在郷軍人大会の肺炎は、原因の特定に半年かかりました。そして温泉や循環式浴槽でレジオネラは珍しくなく、検出されたからといって今回の原因とは限りません。'],
      lessons: [['環境檢體陽性只代表「那裡有」，不代表「就是它」。病人檢體才能回答病因。', 'A positive environmental sample says "it is there", not "it did this". Only patient specimens answer the question of cause.', '環境検体の陽性は「そこにある」を示すだけで、「それが原因」を示しません。原因に答えるのは患者の検体です。'],
        ['名單裡不合群的那一兩個人，往往是整件事的鑰匙。', 'The one or two people on the list who do not fit are often the key to the whole thing.', '名簿のなかで収まりの悪い一人か二人が、しばしば全体の鍵です。']],
      sources: ['Fraser DW et al. Legionnaires disease: description of an epidemic of pneumonia. N Engl J Med 1977;297:1189', 'WHO. Legionellosis fact sheet'],
      dramatized: ['白嶺澤溫泉、浴場與所有人物皆為虛構。', 'Shiranezawa, the bathhouse and every person are invented.', '白嶺沢温泉、浴場、登場人物はすべて架空です。'],
    },
  }),
  caseFile({
    id: 'ab-jp-onsen-warm-rooms', scenario: id, act: 2, year: 2028, place: ['日本長野縣・白嶺澤溫泉', 'Shiranezawa hot spring, Nagano, Japan', '長野県・白嶺沢温泉'], lat: 36.86, lon: 138.37,
    title: ['零下八度的夜晚，人會去哪裡', 'Where people go on a night of minus eight', '氷点下八度の夜、人はどこへ行くか'],
    teaser: ['四萬人在戶外看雪燈。病例卻集中在少數幾個人身上。往前追，不如往回追。', 'Forty thousand people watched lanterns outdoors. The cases cluster on a few. Tracing forwards is less use than tracing back.', '四万人が屋外で灯籠を見た。患者は少数の人に集中している。前へ追うより、さかのぼる。'],
    pov: ['JIHS 派遣的實地疫學專家', 'A field epidemiologist sent by JIHS', 'JIHSから派遣された実地疫学専門家'], tags: ['field-craft', 'overdispersion', 'backward-tracing', 'epi-curve'], difficulty: 3, minutes: 8,
    exhibit: xEpi(['祭典後每日發病數', 'Onsets per day after the festival', '祭り後の発症日別患者数'], 'day', '2028-02-06', [0, 1, 2, 9, 21, 14, 6, 4, 3, 2], [[0, ['祭典第二晚', 'Second festival night', '祭りの二日目の夜']], [4, ['高峰', 'Peak', 'ピーク']]]),
    intro: [['六十二位病例裡，四十九位沒有再傳給任何人。剩下的十三位之中，有三位各自傳給十人以上。保健所想把每位病例的接觸者都追完，人手只夠追一半。',
      'Of sixty-two cases, forty-nine passed it to nobody. Of the other thirteen, three each infected ten or more. The health centre wants to trace every contact of every case and has the staff for half.',
      '六十二人の患者のうち、四十九人は誰にもうつしていません。残る十三人のうち三人が、それぞれ十人以上にうつしています。保健所は全患者の接触者を追いたいのですが、人手は半分しかありません。'],
    [['back', ['問每位病例：發病前五天，你在哪裡待過', 'Ask each case where they spent time in the five days before onset', '各患者に、発症前の五日間どこにいたかを聞く'], 2], ['fwd', ['照順序追每位病例的接觸者', 'Trace each case\'s contacts in order', '患者ごとに接触者を順に追う'], 1], ['all', ['請四萬名遊客全部自我觀察', 'Ask all forty thousand visitors to watch themselves', '四万人の来場者全員に健康観察を求める'], 0]]],
    deduce: ['single', ['這條流行曲線的形狀，最像哪一種情況？', 'What does the shape of this curve most resemble?', 'この流行曲線の形は、どれに最も近いですか。'],
      [['point', '集中在一兩晚的共同暴露，之後有少量續發', 'A common exposure on one or two nights, with a few secondary cases', '一、二晩の共通曝露と、その後の少数の二次感染'], ['prop', '一代接一代、逐漸放大的持續傳播', 'Sustained spread growing generation by generation', '世代を重ねて拡大する持続的な伝播'], ['cont', '持續存在的環境來源', 'A continuing environmental source', '持続する環境中の感染源']],
      'point', ['陡升、單峰、四到五天後回落：暴露集中在祭典那兩晚。尾巴上的少數病例是家內續發。這告訴你該回頭找的是「那兩晚的哪幾個房間」。',
        'A steep rise, one peak, a fall four or five days later: exposure was concentrated on the two festival nights. The few cases in the tail are household secondaries. It tells you to go back and look for which rooms on those two nights.',
        '急な立ち上がり、単峰、四、五日で下降。曝露は祭りの二晩に集中しています。尾の部分の少数は家庭内の二次感染です。探すべきは「あの二晩の、どの部屋か」です。']],
    turn: [['回溯訪談指向三個地方：甜酒休息所、接駁巴士三號車、「松之間」宴會場。休息所的名單是空的，因為進去不用登記。實行委員長說，志工有排班表，而且每位志工都記得自己倒過幾桶甜酒。',
      'The backward interviews point to three places: the amazake rest hut, shuttle bus number three and the Matsu banquet room. There is no list for the hut, because nobody signed in. The committee chair says the volunteers have a rota, and each remembers how many urns of amazake they poured.',
      'さかのぼりの聞き取りは三か所を指しました。甘酒の休憩所、送迎バス三号車、宴会場「松の間」。休憩所には名簿がありません。記帳なしで入れたからです。実行委員長によれば、ボランティアには当番表があり、甘酒を何杯分ついだかも各自が覚えています。'],
    [['rota', ['用志工排班表重建休息所的時段，公布時段請人自己聯絡', 'Rebuild the hut\'s time slots from the rota and publish them so people come forward', '当番表から休憩所の時間帯を再構成し、公表して申し出を呼びかける'], 2], ['skip', ['沒有名單的地方先放掉', 'Set aside the place with no list', '名簿のない場所は後回しにする'], 0]]],
    close: [['第三天晚上，你要向知事報告。', 'On the third evening you report to the governor.', '三日目の夜、知事への報告です。'],
      ['三個場所、兩個時段、一句話', 'Three places, two time slots, one sentence', '三つの場所、二つの時間帯、一つの文'], ['報告已追蹤的接觸者人數', 'Report the number of contacts traced', '追跡できた接触者数を報告する'], ['報告：範圍太大，無法界定', 'Report that the scope is too wide to define', '範囲が広すぎて特定できないと報告する']],
    endings: {
      good: ['triumphant', ['回頭看', 'Looking back', 'ふり返って見る'], ['公布時段後兩天，三百一十人主動聯絡，其中四十四人已有症狀。這些人如果等保健所一個一個找，需要十一天。知事問你這個方法叫什麼，你說它沒有很帥的名字。',
        'Two days after the slots are published 310 people call, forty-four already with symptoms. Found one by one, they would have taken eleven days. The governor asks what the method is called. You say it does not have a glamorous name.',
        '時間帯の公表から二日で三百十人が申し出て、うち四十四人にはすでに症状がありました。保健所が一人ずつ探していたら十一日かかったはずです。知事に、この方法の名前を聞かれました。格好のいい名前はありません、とあなたは答えます。'], [['ab.ho.delay', 1], ['ab.ho.seed', -1], ['ab.ho.intel', 1]]],
      mid: ['bittersweet', ['一半', 'Half', '半分'], ['追到的接觸者有九百人，幾乎都沒有發病。真正被感染的人在沒有名單的那個房間裡，他們是自己看新聞才去就醫的。',
        'Nine hundred contacts are traced and almost none are ill. The people who were infected were in the room with no list. They saw the news and went to a doctor by themselves.',
        '追跡できた接触者は九百人。ほとんど発症していません。実際に感染した人は、名簿のないあの部屋にいました。彼らはニュースを見て、自分で受診しました。'], []],
      bad: ['grim', ['四萬人', 'Forty thousand', '四万人'], ['「請四萬名遊客自我觀察」的新聞稿發出去了。沒有人知道自己算不算。兩週後，二十三個縣各自從頭開始。',
        'The press release asking forty thousand visitors to watch themselves goes out. Nobody knows whether it means them. Two weeks later twenty-three prefectures start from the beginning, each alone.',
        '「来場者四万人は健康観察を」という発表が出ました。自分が当てはまるのか、誰にも分かりません。二週間後、二十三の県がそれぞれ一からやり直すことになります。'], [['ab.ho.seed', 1], ['ab.ho.var', 1]]],
    },
    debrief: {
      history: ['虛構案例。回溯調查是日本在二〇二〇年群聚對策中公開說明過的做法：當少數病例造成多數傳播時，先找出感染者的共同來源，比逐一追蹤每個人的接觸者更有效率。',
        'A fictional case. Retrospective tracing is the approach Japan described publicly for its cluster response in 2020: when a few cases cause most transmission, finding the common source of infection is more efficient than following every contact of every case.',
        '架空の事例です。さかのぼり調査は、二〇二〇年のクラスター対策で日本が公に説明した方法です。少数の患者が大半の伝播を起こすとき、感染者の共通の感染源を探すほうが、全員の接触者を追うより効率的です。'],
      lessons: [['傳播高度不均勻時，往回追比往前追划算。', 'When transmission is highly uneven, tracing backwards pays better than tracing forwards.', '伝播の偏りが大きいときは、前向きよりさかのぼりの追跡が効きます。'],
        ['沒有名單的場所，用時段代替名單，讓人自己站出來。', 'Where there is no list, publish the time slot instead and let people come forward.', '名簿のない場所では、時間帯を名簿の代わりにして、本人に名乗り出てもらいます。']],
      sources: ['Oshitani H; Expert Members of the National COVID-19 Cluster Taskforce. Cluster-based approach to COVID-19 response in Japan. Jpn J Infect Dis 2020;73:491', 'Endo A et al. Wellcome Open Res 2020;5:67 (overdispersion)'],
      dramatized: ['祭典、場所與數字皆為虛構。', 'The festival, the venues and the figures are invented.', '祭り、会場、数字はすべて架空です。'],
    },
  }),
];

// ---- Endings abroad ------------------------------------------------------------------------------------------------
const ENDINGS = [
  END('quiet_snow', 'triumphant', { priority: 40, when: 'f.fest_cancelled trust>=.55 m.share>=55 ho.seed<=-3', ho: { delay: 3, seed: -1, intel: 2 } },
    ['無人看見的雪燈', 'Lanterns nobody saw', '誰も見なかった雪灯籠'],
    ['三千盞雪燈在空無一人的溫泉街亮了一晚，町公所的職員拍下照片寄給每一戶。疫情在縣北止住，四月，鶴之湯重新開張，第一位客人是豆腐店老闆。',
      'Three thousand lanterns burned for one night in an empty street, and the town office staff photographed them and posted a print to every household. The outbreak stopped in the north of the prefecture. In April Tsuru-no-yu reopened, and the first customer was the man from the tofu shop.',
      '三千基の灯籠は、誰もいない温泉街で一晩だけ灯りました。役場の職員が写真に撮り、全戸に配りました。流行は県北で止まり、四月、鶴の湯は営業を再開します。最初の客は豆腐屋の主人でした。'],
    ['台灣在第一位病例入境前三週就拿到了序列與名冊。桃園機場的檢疫官知道要找哪一班飛機、哪幾排座位。', 'Taiwan had the sequence and the lists three weeks before its first case arrived. The officers at Taoyuan knew which flight to meet and which rows to ask for.', '台湾は、最初の患者が入国する三週間前に配列と名簿を受け取っていました。桃園空港の検疫官は、どの便の、どの列を探せばよいかを知っていました。']),
  END('asked_nicely', 'bittersweet', { priority: 30, when: 'f.juten m.request>=45 trust>=.45', ho: { delay: 1, intel: 1 } },
    ['拜託了一整個冬天', 'A winter of asking', 'お願いし続けた冬'],
    ['沒有一道命令，只有一次又一次的請求。多數人照做了，原因大概不是法律。雪季少了三成收入，十一家旅館撐了過來，兩家沒有。',
      'There was not one order, only request after request. Most people complied, and probably not because of the law. The season lost thirty per cent of its income. Eleven inns came through and two did not.',
      '命令は一つもなく、あったのは繰り返しの「お願い」でした。大半の人が応じました。理由はおそらく法律ではありません。シーズンの収入は三割減り、十一軒の旅館は持ちこたえ、二軒は持ちこたえられませんでした。'],
    ['台灣收到的資訊足夠，但晚了幾天。指揮中心開局時，手上有一份別人寫好的群聚場所清單。', 'Taiwan received enough, a few days late. The command centre opens its game holding a list of cluster settings that someone else has already written.', '台湾に届いた情報は十分でしたが、数日遅れました。指揮センターは、他人がすでに書いてくれたクラスター発生場所の一覧を手に始まります。']),
  END('festival_wave', 'grim', { priority: 35, when: 'f.fest_held', ho: { delay: -2, seed: 2, var: 1 }, twFlags: ['tw.f.ab_superspread_known'] },
    ['四萬人回家的路', 'Forty thousand ways home', '四万人の帰り道'],
    ['祭典很成功。接下來的三週，全國的保健所都在問同一個問題：二月五日晚上，你在不在白嶺澤？重點措施擴大到九個縣，而它本來可以只是一個町的事。',
      'The festival was a success. For the three weeks that followed, health centres across the country asked the same question: were you in Shiranezawa on the night of 5 February? Priority measures spread to nine prefectures. It could have stayed the business of one town.',
      '祭りは成功でした。その後の三週間、全国の保健所が同じ質問をしました。二月五日の夜、白嶺沢にいましたか。重点措置は九県に広がりました。一つの町の出来事で済んだはずでした。'],
    ['三個旅行團把病毒帶回台灣，比任何通知都早。台灣的第一起群聚發生在一場尾牙上，指揮中心成立時，病例已經分布在三個縣市。', 'Three tour groups carried the virus to Taiwan ahead of any notification. Taiwan\'s first cluster is at a year-end company banquet, and by the time the command centre forms there are cases in three counties.', '三つのツアーが、どの通知よりも早くウイルスを台湾に運びました。台湾で最初のクラスターは忘年会で起き、指揮センターが立ち上がるころには三つの県市に患者がいます。']),
  END('closed_file', 'grim', { priority: 25, when: 'f.anchored m.share<45', ho: { delay: -1, seed: 1, intel: -3 } },
    ['結案的那一件', 'The file that was closed', '終結したはずの一件'],
    ['它被當成退伍軍人菌症處理了十二天。浴場消毒得很徹底，報告也寫得很整齊。等到名字改掉的時候，沒有人說得清楚它是從哪一天開始的。',
      'It was handled as legionellosis for twelve days. The bath was disinfected thoroughly and the report was neat. By the time the name changed, nobody could say on which day it had begun.',
      '十二日間、レジオネラ症として扱われました。浴槽は念入りに消毒され、報告書は整っていました。名前が変わったとき、それがいつ始まったのかを言える人はいませんでした。'],
    ['台灣從新聞得知這件事。入境旅客沒有名冊可對，指揮中心只能從第一位自己走進急診的病人開始回推。', 'Taiwan learns of it from the news. There is no list to check arrivals against, and the command centre has to work backwards from the first patient who walks into an emergency department.', '台湾はこの件を報道で知りました。照合する名簿はなく、指揮センターは、自分で救急外来に来た最初の患者からさかのぼるしかありません。']),
  END('thin_ice', 'pyrrhic', { priority: 10, when: 'day>=0', ho: {} },
    ['薄冰', 'Thin ice', '薄氷'],
    ['疫情過去了，沒有人說得出是哪一項措施奏效。保健所有三位保健師在春天遞了辭呈，縣議會決定明年度增加兩個員額。',
      'The outbreak passed and nobody could say which measure had worked. Three public health nurses resigned in the spring, and the prefectural assembly voted two new posts for the next year.',
      '流行は過ぎました。どの対策が効いたのか、誰にも言えません。春に保健師が三人辞表を出し、県議会は来年度の定数を二人増やすと決めました。'],
    ['台灣拿到的是一份零散的紀錄。夠用，但每一個數字都要自己再確認一次。', 'Taiwan gets a patchy record. It will do, but every figure has to be checked again.', '台湾に届いたのは断片的な記録です。使えますが、数字は一つずつ確かめ直す必要があります。']),
];

export default scenario({
  id, key: 'onsen', country: 'JPN', cc: 'jp', difficulty: 3,
  title: L(['雪燈之咳', 'Coughs in the Lantern Snow', '雪あかりの咳']),
  tagline: L(['浴槽裡驗出了細菌。病人得的不是那個。', 'They found bacteria in the bath. That is not what the patients have.', '浴槽から菌が出た。患者の病気は、それではなかった。']),
  synopsis: L(['二〇二八年一月，長野縣北部的溫泉町通報三例疑似退伍軍人菌症。兩週後有四萬人要來看雪燈。你先是保健所，後來是縣府與中央：手上有的是請求，沒有命令。病毒最後搭上春節包機飛往桃園。',
    'January 2028. A hot-spring town in northern Nagano reports three suspected cases of legionellosis. In two weeks forty thousand people are coming to see the snow lanterns. You are first the health centre, then the prefecture and the centre, holding requests and no orders. In the end the virus boards a Lunar New Year charter to Taoyuan.',
    '二〇二八年一月、長野県北部の温泉町から、レジオネラ症疑いが三例届きます。二週間後には四万人が雪灯籠を見に来ます。あなたは最初は保健所、のちに県と国の立場に立ちます。手にあるのは要請で、命令ではありません。ウイルスは最後に、春節のチャーター便で桃園へ向かいます。']),
  era: { year: 2028, startISO: '2028-01-21' },
  setting: { place: L(['日本長野縣北部（虛構的白嶺町）', 'Northern Nagano, Japan (the fictional town of Shiranezawa)', '長野県北部（架空の白嶺町）']), lat: 36.86, lon: 138.37, focus: ['JP-20'], spread: ['JP-15', 'JP-10', 'JP-13'] },
  pathogen: {
    id: 'ab-jp-shiramine', base: 'sarsx', fictional: true,
    over: { r0: 2.3, latent: 3, incub: 4.5, infectious: 6, serial: 5, presym: 0.35, asymp: 0.3, hosp: 0.04, hospDays: 9, ifr: 0.004, ifrPoor: 0.007, ageSkew: 1.2, disp: 0.3,
      season: { amp: 0.25, mode: 'winter' }, routes: { resp: 0.5, air: 0.35, contact: 0.15, fecal: 0, vector: 0, fluid: 0 }, noso: 0.12, spill: 0, mut: 0.8, seedInf: 9, preDays: 12, tags: ['respiratory', 'viral', 'novel'] },
    name: L(['白嶺病毒感染症', 'Shiramine virus disease', '白嶺ウイルス感染症']), agentName: L(['白嶺病毒（SRMV，虛構）', 'Shiramine virus (SRMV, fictional)', '白嶺ウイルス（SRMV、架空）']),
    syndrome: L(['發燒、乾咳，高齡者易併發肺炎', 'Fever and dry cough, with pneumonia in the old', '発熱と乾いた咳。高齢者では肺炎を合併しやすい']),
    desc: L(['虛構的新型呼吸道病毒。多數感染者不傳給別人，少數人在通風不良的室內一次傳給十幾人。', 'A fictional novel respiratory virus. Most of those infected pass it to nobody. A few pass it to a dozen at once in poorly ventilated rooms.', '架空の新型呼吸器ウイルス。感染者の多くは誰にもうつさず、少数が換気の悪い室内で一度に十数人にうつします。']),
  },
  desks: ['jp.hc', 'jp.pref', 'jp.city', 'jp.jihs', 'jp.mhlw', 'jp.caicm', 'jp.quarantine', 'jp.dmat'],
  start: { funds: 160, pc: 50, meters: { front: 10 }, flags: [] },
  acts: [
    { id: 1, days: [0, 12], title: L(['湯煙', 'Steam', '湯けむり']), brief: L(['保健所的層級。一種被叫錯名字的病。', 'The health centre. A disease with the wrong name.', '保健所の目線。名前を間違えられた病気。']) },
    { id: 2, days: [12, 28], title: L(['雪燈', 'Lantern snow', '雪あかり']), brief: L(['縣府的層級。祭典辦或不辦。', 'The prefecture. A festival to hold or not.', '県の目線。祭りを開くか、やめるか。']) },
    { id: 3, days: [28, 55], title: L(['請求', 'The requests', '要請']), brief: L(['中央與縣。沒有命令的防疫。', 'Centre and prefecture. A response without orders.', '国と県。命令のない対策。']) },
    { id: 4, days: [55, 80], title: L(['春節的班機', 'The New Year flights', '春節の便']), brief: L(['檢疫所與對外通報。', 'The quarantine station and the outward notice.', '検疫所と国外への通報。']) },
  ],
  cine: {
    opening: L(['雪落在溫泉街的屋頂上。浴場的燈還亮著。保健所二樓，一台傳真機開始轉動。', 'Snow settles on the roofs of the hot-spring street. The bathhouse lights are still on. On the first floor of the health centre a fax machine begins to turn.', '温泉街の屋根に雪が積もります。浴場の明かりはまだついています。保健所の二階で、ファクスが動き始めました。']),
    handoff: L(['凌晨的地方機場，除冰車繞著一架包機。三個半小時後，桃園的空橋口站著兩位穿背心的檢疫官。他們手上有沒有名單，取決於你這個冬天做過的事。', 'A regional airport before dawn, a de-icing truck circling a charter aircraft. Three and a half hours later two quarantine officers in vests stand at an air bridge in Taoyuan. Whether they are holding a list depends on what you did this winter.', '夜明け前の地方空港。除氷車がチャーター機のまわりを回っています。三時間半後、桃園のボーディングブリッジに、ベスト姿の検疫官が二人立っています。その手に名簿があるかどうかは、この冬のあなたの仕事しだいです。']),
  },
  events, scenes: SCENES, endings: ENDINGS,
  handoff: {
    route: { kind: 'charter-flight', title: L(['春節包機與打工度假返鄉', 'Lunar New Year charters and returning working-holiday staff', '春節のチャーター便とワーキングホリデーの帰国']),
      text: L(['祭典旅行團與滑雪場的台灣籍季節工，在除夕前搭包機經桃園返台，各自回家吃年夜飯。', 'Festival tour groups and Taiwanese seasonal staff from the ski area fly home through Taoyuan before New Year\'s Eve, and each goes to a family reunion dinner.', '祭りのツアー客と、スキー場で働いていた台湾の季節スタッフが、大晦日の前にチャーター便で桃園へ戻り、それぞれ家族の年越しの食卓に着きます。']) },
    entry: { port: L(['桃園國際機場', 'Taoyuan International Airport', '桃園国際空港']), county: 'TW-TAO', second: { county: 'TW-KHH', share: 0.3, minSeed: 10 } },
    taiwan: { scenario: 'tw.sc.first_flight', simScenario: 'sarsx', overrides: { r0: 2.3, disp: 0.3, ifr: 0.004 },
      note: L(['接續「第一班飛機」：台灣在境外整備期開局。不同的是，這一次的鄰國願意說多少，是玩家自己決定的。', 'Continues as "The First Flight": Taiwan opens in the pre-arrival phase. The difference is that how much the neighbour is willing to say was decided by the player.', '「最初の便」に接続します。台湾は国内侵入前の段階から始まります。違うのは、隣国がどこまで話してくれるかを、プレイヤー自身が決めてきたことです。']) },
    base: { arrivalDay: 14, seed: 8, intel: 50 },
    modifiers: [
      MOD('seq_open', 'f.seq_open', { intel: 12, twFlag: 'tw.f.ab_test_ready' }, ['序列已公開：台灣在首例入境前就有檢驗試劑。', 'The sequence was public: Taiwan has a test before its first case.', '配列が公開済み。台湾は最初の患者の前に検査系を持つ。']),
      MOD('tours', 'f.tours_notified', { delay: 4, seedMul: 0.7, intel: 6 }, ['旅行團名單已通知：返台旅客在入境時即被匡列。', 'Tour lists were sent: returning travellers are met on arrival.', 'ツアー名簿を通知済み。帰国者は入国時に把握される。']),
      MOD('dorm', 'f.dorm_missed', { seedMul: 1.5, delay: -2 }, ['宿舍群聚未處理：返鄉的季節工帶著病毒回家。', 'The dormitory cluster was missed: seasonal staff carry it home.', '寮のクラスターを見逃した。帰国する季節スタッフがウイルスを持ち帰る。']),
      MOD('blind', 'f.flew_blind', { seedMul: 1.6, intel: -6 }, ['包機未經任何處置起飛。', 'The charter left with nothing done.', 'チャーター便は何の対応もなく出発した。']),
      MOD('managed', 'f.managed_return', { seedMul: 0.6, intel: 6, twFlag: 'tw.f.ab_bilateral_channel' }, ['返鄉經雙方協調：建立了直接聯絡窗口。', 'The return was managed by both sides: a direct channel now exists.', '帰国を双方で調整した。直通の連絡窓口ができた。']),
    ],
    variants: [{ id: 'srmv-b', minVar: 2, over: { r0: 2.7 }, name: L(['白嶺病毒 B 系統（傳播力略增）', 'Shiramine lineage B (somewhat more transmissible)', '白嶺ウイルスB系統（伝播力がやや高い）']) }],
  },
});
