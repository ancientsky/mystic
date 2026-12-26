// Philippines 3 — Barko / The Ferry.
// Cholera of a fictional lineage travels the inter-island ferry routes of the central Philippines: one port, one ice
// plant, eleven islands. Then a cruise ship with a Filipino crew sails for Keelung.
// Fictional: Puerto Hermosa, the ferry MV Tala, the "Tala" lineage, the cruise ship. No real company or ship is named.
import { author, C, L, scenario, caseFile, xTable } from '../shared-a.js';

const { E, END, MOD, events, id } = author('ph', 'barko');

// ---- Act 1: Pantalan / The pier ------------------------------------------------------------------------------------
E('e01', 1, 'lgu', { tags: 'signal clinical', major: 1 },
  ['像洗米水一樣', 'Like rice water', '米のとぎ汁のように'],
  ['埃爾莫薩港的衛生所一個晚上收了九位嚴重水瀉的成人，其中兩位到院時已經摸不到脈搏。護理師說，糞便像洗米水。這個鎮上一次通報霍亂是十四年前。',
    'In one night the health centre at Puerto Hermosa admits nine adults with profuse watery diarrhoea, two of them without a pulse at the wrist on arrival. The nurse says the stool looks like rice water. The town last reported cholera fourteen years ago.',
    'プエルト・エルモサの保健センターに、一晩で、激しい水様の下痢の成人が九人運ばれました。うち二人は、着いたとき手首の脈が触れませんでした。看護師は、便が米のとぎ汁のようだと言います。この町が最後にコレラを届け出たのは、十四年前です。'],
  [C('treat', ['不等檢驗：依霍亂處置，設口服補液點，同時送檢並通報', 'Do not wait for the laboratory: treat as cholera, set up oral rehydration points, and send specimens and report at the same time', '検査を待たない。コレラとして対応し、経口補水の拠点を設け、同時に検体を送って報告する'], ['補液鹽是從產房的櫃子裡找出來的', 'The rehydration salts are found in a cupboard in the delivery room', '補水塩は、分娩室の戸棚から見つかった'], 'sim.care+2 ho.delay+2 ho.intel+1 trust+.02 f.early_ors', { cost: [2, 0] }),
    C('lab', ['等檢驗確認再宣布', 'Wait for laboratory confirmation', '検査で確定してから発表する'], ['培養要三天', 'Culture takes three days', '培養には三日かかる'], 'seed+20 ho.delay-1'),
    C('food', ['當作食物中毒', 'Treat it as food poisoning', '食中毒として扱う'], ['昨晚有一場婚宴，這是合理的猜測', 'There was a wedding feast last night. A reasonable guess', '昨夜は結婚の祝宴があった。もっともな推測ではある'], 'seed+35 ho.seed+1 cred-.02')]);

E('e02', 1, 'lgu', { tags: 'comms stigma economy', major: 1 },
  ['那兩個字', 'That word', 'あの二文字'],
  ['鎮長不想聽到「霍亂」。埃爾莫薩港是十一座島的轉運港，魚市場的貨每天空運到馬尼拉與國外。漁業合作社理事長說得很直接：「你一宣布，我們的螃蟹就只能自己吃了。」',
    'The mayor does not want to hear the word cholera. Puerto Hermosa is the interchange port for eleven islands, and the fish market\'s produce is flown daily to Manila and abroad. The chairman of the fishing cooperative is direct: "Announce it, and we shall be eating our crabs ourselves."',
    '町長は「コレラ」という言葉を聞きたがりません。プエルト・エルモサは十一の島の乗り継ぎ港で、魚市場の品は毎日、マニラと海外に空輸されています。漁業協同組合の理事長は率直です。「発表したら、うちのカニは自分たちで食べるしかなくなる」。'],
  [C('name', ['說出病名，同時說明：煮熟的海鮮安全，問題在水與冰', 'Name the disease and explain in the same breath that cooked seafood is safe and the trouble is water and ice', '病名を言い、同時に説明する。加熱した海産物は安全で、問題は水と氷にある'], ['理事長後來自己上廣播，示範怎麼蒸螃蟹', 'The chairman later goes on the radio himself to show how to steam a crab', '理事長はあとで自らラジオに出て、カニの蒸し方を実演した'], 'trust+.05 cred+.03 sim.ascertain+.08 econ-.004 ho.intel+2 f.named', { cost: [0, 2] }),
    C('awd', ['對外稱「急性水瀉」', 'Call it "acute watery diarrhoea" in public', '対外的には「急性水様性下痢」と呼ぶ'], ['各國的檢疫人員都知道這四個字的意思', 'Every quarantine officer abroad knows what the phrase means', 'この言葉の意味は、どの国の検疫官も知っている'], 'trust-.02 cred-.03 econ-.002 ho.intel-1 f.euphemism'),
    C('quiet', ['不對外說', 'Say nothing', '外には出さない'], ['第四天，一位乘客在另一座島的碼頭倒下', 'On the fourth day a passenger collapses on the pier of another island', '四日目、乗客の一人が、別の島の桟橋で倒れた'], 'trust-.06 cred-.05 seed+30 ho.seed+1 ho.intel-2 f.silent')]);

E('e03', 1, 'brgy', { tags: 'water refilling', major: 1 },
  ['加水站', 'The water refilling station', '給水スタンド'],
  ['鎮上沒有人喝自來水。大家買加水站的五加侖桶裝水，一桶二十五披索，三輪車送到家。全鎮有二十三家加水站，衛生所的衛生稽查員只有一位，上次全部檢驗是兩年前。',
    'Nobody in town drinks from the tap. People buy five-gallon containers from water refilling stations at twenty-five pesos, delivered by tricycle. There are twenty-three stations and one sanitary inspector, and it is two years since every station was last tested.',
    '町で水道の水を飲む人はいません。皆、給水スタンドで五ガロンの容器入りの水を買います。一本二十五ペソ、三輪タクシーが家まで届けます。スタンドは町に二十三軒。保健センターの衛生検査員は一人だけで、全軒の検査をしたのは二年前です。'],
  [C('test', ['三天內全部採樣，不合格者停業並公布合格名單，協助改善後復業', 'Sample all of them in three days, close the failures, publish the list of passes, and help the rest to reopen', '三日以内に全軒を採水し、不合格の店は休業とし、合格した店の一覧を公表して、改善と再開を手伝う'], ['合格的店把檢驗報告貼在三輪車上', 'The stations that pass paste their test reports on their tricycles', '合格した店は、検査結果を三輪タクシーに貼り出した'], 'sim.source+2 trust+.04 ho.seed-1 f.stations_tested', { cost: [3, 1] }),
    C('chlorine', ['全面發家用氯錠', 'Hand out household chlorine tablets to everyone', '全世帯に家庭用の塩素錠を配る'], ['有人說有味道，倒掉了', 'Some say it tastes and pour the water away', 'においがすると言って、水を捨てる人がいる'], 'sim.source+1', { cost: [2, 0] }),
    C('boil', ['呼籲煮沸', 'Tell people to boil water', '煮沸を呼びかける'], ['瓦斯一桶九百披索', 'A cylinder of gas costs nine hundred pesos', 'ガスボンベは一本九百ペソする'], 'sim.source+0.5 trust-.01')]);

E('e04', 1, 'eb', { tags: 'source ice ferry' },
  ['船上的冰', 'The ice on board', '船の氷'],
  ['流行病學局的現場小組畫出病例：十一座島裡有七座出現病例，彼此之間唯一的連結是渡輪「塔拉號」。船上販賣部賣冰飲與碎冰甜品。冰是每天早上在埃爾莫薩港的製冰廠裝的，同一家廠也供應魚市場。',
    'The Epidemiology Bureau\'s field team maps the cases: seven of the eleven islands are affected, and the only thing joining them is the ferry MV Tala. Its canteen sells iced drinks and shaved-ice desserts. The ice is loaded each morning from the ice plant at Puerto Hermosa, which also supplies the fish market.',
    '疫学局の現地チームが患者を地図に落としました。十一の島のうち七つで患者が出ています。島同士をつなぐものは、フェリー「タラ号」だけ。船内の売店では、冷たい飲み物とかき氷を売っています。氷は毎朝、プエルト・エルモサの製氷工場で積み込みます。同じ工場が、魚市場にも氷を卸しています。'],
  [C('plant', ['當天查封製氷廠水源並採樣，食用冰改由合格水源製作，魚市場用冰分開標示', 'Seal the ice plant\'s water source today and sample it, make edible ice from a tested source, and label fish-market ice separately', '今日のうちに製氷工場の水源を封鎖して採水し、食用の氷は検査済みの水で作り、魚市場用の氷は別に表示する'], ['原來食用冰與魚用冰，一直是同一批', 'Edible ice and fish ice turn out to have been one batch all along', '食用の氷と魚用の氷は、ずっと同じものだったと分かった'], 'sim.source+3 ho.seed-2 cred+.03 ho.intel+1 f.ice_fixed', { cost: [4, 1] }),
    C('canteen', ['只關閉船上販賣部', 'Close only the ship\'s canteen', '船の売店だけを閉める'], ['碼頭邊的小販還在賣同一家的冰', 'Vendors on the pier still sell the same plant\'s ice', '桟橋の物売りは、同じ工場の氷をまだ売っている'], 'sim.source+1 seed+10'),
    C('ferry', ['停駛塔拉號', 'Suspend the Tala', 'タラ号を運休させる'], ['十一座島的米、藥與老師，都靠這艘船', 'Eleven islands depend on this ship for rice, medicines and teachers', '十一の島の米も薬も教員も、この船が運んでいる'], 'm.reach-10 trust-.04 econ-.01 sim.source+1')]);

E('e05', 1, 'lgu', { tags: 'treatment access' },
  ['走不到衛生所的人', 'People who cannot reach the health centre', '保健センターまで行けない人たち'],
  ['霍亂病人可以在幾小時內脫水致死，也可以用幾包補液鹽救回來，差別只在來不來得及。最遠的島到衛生所要搭三小時的船，晚上沒有船。',
    'A cholera patient can die of dehydration in hours, or be saved with a few sachets of rehydration salts. The difference is getting them in time. From the farthest island the health centre is three hours by boat, and no boat sails at night.',
    'コレラの患者は、数時間で脱水のため亡くなることもあれば、補水塩の数袋で助かることもあります。違いは、間に合うかどうかだけです。最も遠い島から保健センターまでは船で三時間。夜は船が出ません。'],
  [C('orp', ['每個村設口服補液點，由村衛生員顧，重症由漁船夜間後送', 'Set up an oral rehydration point in every barangay, run by health workers, with severe cases moved at night by fishing boat', '村ごとに経口補水の拠点を設けてヘルスワーカーが受け持ち、重症者は夜間、漁船で搬送する'], ['補液點是一張桌子、一個水壺、一位不睡覺的阿姨', 'A rehydration point is a table, a jug and a woman who does not sleep', '補水の拠点は、机一つ、水差し一つ、そして眠らないおばさん一人だ'], 'sim.care+3 m.reach+8 trust+.04 f.orp_network', { cost: [4, 0] }),
    C('ctc', ['只在港鎮設一處霍亂治療中心', 'One cholera treatment centre, in the port town', '港町に、コレラ治療センターを一か所だけ設ける'], ['設備最好；到得了的人才用得到', 'The best equipment, for those who can get there', '設備は最も良い。使えるのは、たどり着けた人だけだ'], 'sim.care+1', { cost: [5, 0] }),
    C('boat', ['增開醫療船班', 'Add medical boat runs', '医療用の船便を増やす'], ['一天兩班', 'Two a day', '一日二便'], 'sim.care+1 m.reach+3')]);

E('e06', 1, 'chd', { tags: 'devolution boundaries' },
  ['兩個省、一條航線', 'Two provinces, one route', '二つの州、一本の航路'],
  ['渡輪航線跨兩個省、三個區域辦公室的轄區。對岸的省衛生官還不知道這件事，因為通報是沿著行政層級往上，再往下。等公文走完，船已經來回六趟。',
    'The ferry route crosses two provinces and the territories of three regional offices. The provincial health officer on the far shore has not yet heard, because reports go up one administrative ladder and down another. By the time the paper has travelled the ship has made six round trips.',
    'フェリーの航路は二つの州にまたがり、三つの地方事務所の管轄を通ります。対岸の州の保健官は、まだこのことを知りません。報告は行政の階段を上り、また下りていくからです。文書が届くころには、船は六往復しています。'],
  [C('call', ['直接打電話，並建立沿線各鎮衛生官的群組', 'Telephone directly, and set up a group chat of the health officers along the route', '直接電話をかけ、航路沿いの町の保健官のグループチャットを作る'], ['群組的名字叫「塔拉號的朋友們」', 'The group is called "Friends of the Tala"', 'グループの名前は「タラ号の仲間たち」になった'], 'm.coord+10 sim.ascertain+.06 ho.delay+1 ho.intel+1 f.route_group'),
    C('formal', ['依程序逐級通報', 'Report through the proper channels', '手順どおり、順に報告する'], ['第六天送達', 'Delivered on day six', '六日目に届いた'], 'm.coord+2 seed+15'),
    C('own', ['只處理本鎮', 'Deal with this municipality only', '自分の町だけに対応する'], ['對岸的第一例被當成食物中毒', 'The first case on the far shore is taken for food poisoning', '対岸の一例目は、食中毒として扱われた'], 'm.coord-5 seed+25 ho.seed+1')]);

// ---- Act 2: Ruta / The routes --------------------------------------------------------------------------------------
E('e07', 2, 'ndrrmc', { tags: 'ferry manifests tracing', major: 1 },
  ['手寫的乘客名單', 'The handwritten manifest', '手書きの乗客名簿'],
  ['塔拉號核定載客四百人，旺季實際上更多。乘客名單是手寫的，有人只寫了綽號。海事機關要求名單要確實；船公司說，在碼頭邊排隊的人，下雨時沒有人願意慢慢寫。',
    'The Tala is licensed for four hundred passengers and carries more in the busy season. The manifest is handwritten and some people give only a nickname. The maritime authority requires accurate lists. The shipping line says nobody queueing on a pier in the rain cares to write slowly.',
    'タラ号の定員は四百人ですが、繁忙期の実際の乗客はそれより多くなります。乗客名簿は手書きで、あだ名しか書かない人もいます。海事当局は正確な名簿を求めています。船会社は言います。雨の桟橋で並んでいる人に、ゆっくり書けとは言えません。'],
  [C('ticket', ['改在售票時登記手機號碼，並在船上廣播症狀與補液點位置', 'Record a mobile number when the ticket is sold, and announce symptoms and rehydration points over the ship\'s loudspeaker', '切符を売るときに携帯電話の番号を控え、船内放送で症状と補水拠点の場所を伝える'], ['廣播是船長錄的，用三種方言', 'The captain records the announcement in three languages', '放送は船長が吹き込んだ。三つの言葉で'], 'sim.trace+2 sim.ascertain+.06 m.reach+5 ho.seed-1 ho.intel+1 f.manifest_fixed', { cost: [2, 1] }),
    C('enforce', ['嚴格執行名單，不寫完不准上船', 'Enforce the manifest: no complete entry, no boarding', '名簿を厳格に運用し、書き終えない人は乗せない'], ['船晚了兩小時開。有人改搭沒有執照的小船', 'The ship sails two hours late. Some take unlicensed boats instead', '船は二時間遅れて出た。無許可の小舟に乗り換えた人もいる'], 'sim.trace+1 trust-.03 m.reach-3'),
    C('asis', ['維持現狀', 'Leave it as it is', '現状のままにする'], ['名單上有十四個「阿弟」', 'There are fourteen passengers called "Boy" on the list', '名簿には「坊や」が十四人いる'], 'seed+10')]);

E('e08', 2, 'lgu', { tags: 'sanitation informal' },
  ['碼頭邊的人家', 'The houses by the pier', '桟橋のそばの家々'],
  ['碼頭邊的高腳屋社區住了三千人，廁所直接架在海面上。病例最集中的就是這裡。鎮議會有人提議趁機拆遷；社區的人靠碼頭搬貨與賣小吃維生。',
    'Three thousand people live in the stilt houses beside the pier, where the lavatories stand directly over the sea. The cases are thickest here. A councillor proposes using the moment to clear the settlement. Its people live by carrying cargo and selling food on the pier.',
    '桟橋のそばの高床の家々には三千人が暮らし、トイレは海の上に直接張り出しています。患者が最も集中しているのは、ここです。町議会には、この機に立ち退かせようという提案があります。住民は、桟橋の荷運びと食べ物売りで暮らしています。'],
  [C('with', ['不拆：與社區合作設公共廁所與洗手台、每日送水車，僱用居民維護', 'No clearance: build communal latrines and wash stands with the community, send a daily water tanker, and employ residents to maintain them', '立ち退かせない。住民と一緒に共同トイレと手洗い場を作り、毎日給水車を出し、維持には住民を雇う'], ['公廁的管理員是社區裡最兇的那位阿嬤', 'The latrine keeper is the fiercest grandmother in the settlement', '共同トイレの管理人は、集落でいちばんこわいおばあさんだ'], 'sim.source+2 trust+.05 m.reach+5 ho.seed-1 f.pier_latrines', { cost: [6, 1] }),
    C('clear', ['以防疫為由拆遷', 'Clear it on public health grounds', '感染対策を理由に立ち退かせる'], ['三千人散到全鎮的親戚家', 'Three thousand people scatter to relatives all over town', '三千人が、町じゅうの親戚の家に散っていった'], 'trust-.08 seed+25 m.reach-8 f.pier_cleared'),
    C('cordon', ['封鎖社區', 'Cordon the settlement', '集落を封鎖する'], ['晚上有人划船出去', 'At night people row out', '夜になると、舟をこいで出ていく人がいる'], 'trust-.05 seed+10 sim.ascertain-.06')]);

E('e09', 2, 'doh', { tags: 'vaccine allocation', major: 1 },
  ['八萬劑', 'Eighty thousand doses', '八万回分'],
  ['衛生部向全球口服霍亂疫苗儲備申請到八萬劑，全球供應吃緊，只能打一劑。受影響的十一座島有二十二萬人。先給誰：病例最多的港鎮、還沒有病例但衛生最差的離島，還是渡輪船員與碼頭工人？',
    'The DOH has obtained eighty thousand doses from the global oral cholera vaccine stockpile. World supply is tight and it must be a single-dose campaign. The eleven affected islands hold 220,000 people. Who first: the port town with the most cases, outlying islands with no cases yet and the poorest sanitation, or ferry crews and dock workers?',
    '保健省は、経口コレラワクチンの世界備蓄から八万回分を確保しました。世界的に供給が厳しく、一回接種で進めるしかありません。影響を受けた十一の島には二十二万人が住んでいます。誰を先にしますか。患者が最も多い港町か、まだ患者は出ていないが衛生状態が最も悪い離島か、フェリーの乗組員と港の作業員か。'],
  [C('mix', ['三者兼顧：港鎮高腳屋社區、船員碼頭工人，其餘給尚未有病例的兩座離島', 'All three: the stilt-house settlement, crews and dock workers, and the remainder to two outlying islands not yet affected', '三つを組み合わせる。港町の高床の集落、乗組員と港の作業員、残りはまだ患者の出ていない離島二つへ'], ['分配表改了五版，每一版都有人打電話來', 'The allocation goes through five drafts, with telephone calls after each', '配分表は五回書き直した。そのたびに電話がかかってきた'], 'sim.source+2 trust+.03 cred+.02 ho.seed-1 f.ocv_targeted', { cost: [6, 2] }),
    C('port', ['全部給港鎮', 'All to the port town', 'すべて港町に回す'], ['港鎮的疫情本來就快過高峰了', 'The outbreak in the port was near its peak anyway', '港町の流行は、もともとピークを過ぎかけていた'], 'sim.source+1 trust+.01', { cost: [5, 0] }),
    C('even', ['依人口平均分配', 'Share out by population', '人口に応じて均等に配る'], ['每個地方都打了三成六。沒有一個地方夠', 'Thirty-six per cent everywhere. Enough nowhere', 'どこも三十六％。どこも足りない'], 'sim.source+0.5 sim.theatre+1')]);

E('e10', 2, 'ritm', { tags: 'lab resistance' },
  ['抗生素沒有用', 'The antibiotic does not work', '抗菌薬が効かない'],
  ['熱帶醫學研究所的藥敏結果：這個菌株對第一線的多西環素有抗藥性。重症病人用的抗生素要換。新的藥比較貴，離島的衛生站沒有庫存。好消息是，補液仍然是關鍵，而補液不受影響。',
    'RITM\'s susceptibility results: the strain is resistant to doxycycline, the first-line drug. Severe cases need a different antibiotic, which costs more and which island health stations do not stock. The good news is that rehydration remains what matters most, and it is unaffected.',
    '熱帯医学研究所の薬剤感受性の結果が出ました。この菌株は、第一選択のドキシサイクリンに耐性があります。重症者に使う抗菌薬を替えなければなりません。新しい薬は高く、離島の保健ステーションには在庫がありません。良い知らせは、鍵となるのは今も補液で、補液には影響がないことです。'],
  [C('update', ['當天更新治療指引並配送替代藥物，同時公開菌株資料', 'Update the treatment guidance today, ship the alternative drug, and publish the strain data', '今日のうちに治療指針を改め、代わりの薬を届け、菌株のデータを公開する'], ['藥是搭塔拉號去的', 'The drug travels on the Tala', '薬は、タラ号で運ばれた'], 'sim.care+2 cred+.03 m.share+8 ho.intel+2 f.amr_shared', { cost: [5, 0] }),
    C('quiet', ['更新指引，不對外說', 'Update the guidance and say nothing publicly', '指針は改めるが、外には知らせない'], ['私人診所還在開舊藥', 'Private clinics go on prescribing the old drug', '民間の診療所は、古い薬を出し続けている'], 'sim.care+1 m.share-4'),
    C('ors', ['強調補液即可', 'Stress rehydration and leave it there', '補液を強調するにとどめる'], ['多數人沒事；重症的排菌期拖長', 'Most people do well. Severe cases shed bacteria for longer', '大半の人は大丈夫だ。重症者は、菌を出す期間が長引く'], 'seed+8')]);

E('e11', 2, 'brgy', { tags: 'funerals culture' },
  ['守靈', 'The wake', '通夜'],
  ['這裡的守靈通常持續一週，親友從各島搭船來，家屬準備食物招待，遺體由家人清洗。一場守靈之後，三個島出現新病例。衛生官要去跟一個剛失去父親的家庭談這件事。',
    'A wake here usually lasts a week. Relatives come by boat from every island, the family feeds them, and the body is washed by its own people. After one wake, new cases appear on three islands. The health officer has to raise this with a family that has just lost its father.',
    'このあたりの通夜は、ふつう一週間続きます。親戚や友人が島々から船でやって来て、遺族が食事でもてなし、遺体は家族が清めます。ある通夜のあと、三つの島で新たな患者が出ました。保健官は、父親を亡くしたばかりの家族に、この話をしに行かなければなりません。'],
  [C('help', ['不禁止：派人協助遺體處理、提供洗手站與安全飲水，食物改熱食現煮', 'Do not forbid it: send help with preparing the body, provide wash stands and safe water, and keep the food hot and freshly cooked', '禁止しない。遺体の処置を手伝う人を送り、手洗い場と安全な飲み水を用意し、食事は作りたての温かいものにする'], ['衛生員留下來幫忙煮了三天的飯', 'The health worker stays three days and helps with the cooking', 'ヘルスワーカーは残って、三日間、食事作りを手伝った'], 'sim.source+2 trust+.05 m.reach+4 ho.seed-1', { cost: [2, 0] }),
    C('short', ['要求二十四小時內下葬', 'Require burial within twenty-four hours', '二十四時間以内の埋葬を求める'], ['下一個過世的人，家屬沒有通報', 'The next family does not report its death', '次に亡くなった人の家族は、届け出なかった'], 'trust-.06 sim.ascertain-.08 m.reach-5'),
    C('leave', ['不介入', 'Stay out of it', '関与しない'], ['再一場守靈，再三個島', 'One more wake, three more islands', '通夜がもう一つ、島がもう三つ'], 'seed+25')]);

E('e12', 2, 'lgu', { tags: 'street-food livelihoods' },
  ['碼頭的小吃攤', 'The food stalls on the pier', '桟橋の屋台'],
  ['碼頭上有六十個小吃攤：烤魚丸、切好的青芒果、碎冰甜品、塑膠袋裝的冷飲。這是最可能的傳播點，也是六十個家庭的收入。',
    'There are sixty food stalls on the pier: grilled fish balls, sliced green mango, shaved-ice desserts, cold drinks in plastic bags. This is the likeliest place for spread, and the income of sixty families.',
    '桟橋には屋台が六十あります。焼いた魚団子、切った青マンゴー、かき氷、ビニール袋入りの冷たい飲み物。感染が最も起きやすい場所であり、六十の家族の収入でもあります。'],
  [C('safe', ['不取締：只准賣現煮熱食與合格冰，發洗手桶與衛生合格牌', 'No crackdown: permit only freshly cooked hot food and tested ice, and issue wash buckets and a hygiene plate', '取り締まらない。作りたての温かい食べ物と検査済みの氷だけを認め、手洗い用のおけと衛生合格の札を配る'], ['賣碎冰甜品的攤子改賣熱的木薯甜湯，生意沒有變差', 'The shaved-ice stall turns to hot cassava soup and does no worse', 'かき氷の屋台は、温かいキャッサバのぜんざいに切り替えた。売り上げは落ちなかった'], 'sim.source+2 trust+.04 econ+.002 f.vendors_safe', { cost: [2, 0] }),
    C('ban', ['全面禁止攤販', 'Ban all vendors', '屋台をすべて禁止する'], ['攤販移到碼頭大門外，在稽查員看不到的地方', 'The vendors move outside the pier gate, out of the inspector\'s sight', '屋台は桟橋の門の外、検査員の目の届かない場所に移った'], 'trust-.05 sim.source+0.5 m.reach-4'),
    C('notice', ['張貼衛生須知', 'Post hygiene notices', '衛生の注意書きを貼る'], ['須知被用來包魚丸', 'The notices are used to wrap fish balls', '注意書きは、魚団子を包むのに使われた'], 'seed+10')]);

E('e13', 2, 'ndrrmc', { tags: 'weather logistics' },
  ['季風', 'The monsoon', '季節風'],
  ['西南季風增強，海巡隊對小型船隻發布停航令。補液鹽與靜脈輸液的庫存在港鎮，三座離島的補液點只剩兩天的量。塔拉號是大船，可以開，但船公司不想為了十箱貨跑一趟。',
    'The south-west monsoon strengthens and the coast guard stops small craft from sailing. The stocks of rehydration salts and intravenous fluid are in the port, and the rehydration points on three outlying islands have two days\' supply. The Tala is large enough to sail, and the line does not care to make a trip for ten boxes.',
    '南西の季節風が強まり、沿岸警備隊が小型船の出港を止めました。補水塩と点滴の在庫は港町にあり、三つの離島の補水拠点には二日分しか残っていません。タラ号は大きいので出られますが、船会社は、十箱の荷のために船を出したがりません。'],
  [C('charter', ['由災害基金包船，順便運米與藥', 'Charter the sailing from the disaster fund and carry rice and medicines as well', '災害基金で船を借り切り、米と薬も一緒に運ぶ'], ['船長說，既然要開，他順便載老師回島上', 'The captain says that since he is sailing he will take the teachers back to their islands', '船長は、どうせ出すなら、先生たちも島まで送ると言った'], 'sim.care+1 m.reach+8 trust+.03', { cost: [5, 0] }),
    C('navy', ['請海軍支援', 'Ask the navy', '海軍に支援を頼む'], ['三天後', 'In three days', '三日後になる'], 'm.reach+3 sim.care-1'),
    C('wait', ['等天氣好轉', 'Wait for the weather', '天候の回復を待つ'], ['第三天，補液點用椰子水撐著', 'On the third day the rehydration points make do with coconut water', '三日目、補水の拠点はココナツの水でしのいでいる'], 'sim.care-2 m.reach-6 trust-.03')]);

// ---- Act 3: Kalakalan / Trade --------------------------------------------------------------------------------------
E('e14', 3, 'doh', { tags: 'trade seafood international', urgent: 1, major: 1 },
  ['螃蟹與蝦', 'Crabs and prawns', 'カニとエビ'],
  ['埃爾莫薩港每天空運活蟹與冷藏蝦到東亞各地。有進口國的檢驗機關來函詢問。依科學證據，妥善處理與煮熟的海鮮風險很低；依過去的經驗，一旦被發現隱瞞，禁令會持續好幾年。',
    'Puerto Hermosa air-freights live crabs and chilled prawns across East Asia every day. An importing country\'s inspection agency writes to ask. On the scientific evidence, seafood properly handled and cooked carries little risk. On past experience, a country caught concealing faces a ban that lasts for years.',
    'プエルト・エルモサからは毎日、生きたカニと冷蔵のエビが東アジア各地に空輸されています。ある輸入国の検査機関から、問い合わせの文書が届きました。科学的な根拠に従えば、適切に扱い加熱した海産物のリスクは低い。過去の経験に従えば、隠していたと分かった場合の輸入禁止は何年も続きます。'],
  [C('open', ['主動通知進口國：疫情現況、製冰廠的改正、出口批次的檢驗結果', 'Tell importing countries first: the state of the outbreak, what was done at the ice plant, and test results for export lots', '輸入国に自分から知らせる。流行の現状、製氷工場の改善、輸出ロットの検査結果'], ['出口少了兩成，兩週後恢復', 'Exports fall by a fifth and recover in two weeks', '輸出は二割減り、二週間で元に戻った'], 'cred+.05 sol+.04 m.share+12 ho.intel+3 econ-.004 f.trade_open', { cost: [2, 2] }),
    C('answer', ['有問才答', 'Answer what is asked', '聞かれたことにだけ答える'], ['回函寫得很精確，也很短', 'The reply is very precise and very short', '返事は実に正確で、実に短い'], 'm.share+2 ho.intel+1 cred-.01'),
    C('deny', ['回覆「無異常」', 'Reply "nothing unusual"', '「異常なし」と回答する'], ['三週後，一批蝦在國外被驗出來', 'Three weeks later a consignment of prawns tests positive abroad', '三週間後、海外でエビの一ロットから菌が検出された'], 'cred-.06 sol-.05 m.share-12 ho.intel-3 p(.6){econ-.03}{} f.trade_denied')]);

E('e15', 3, 'iatf', { tags: 'movement quarantine islands', major: 1 },
  ['封島', 'Closing an island', '島を閉じる'],
  ['一位島上的鎮長宣布自行封島，拒絕塔拉號靠岸。接著又有兩位鎮長跟進。跨部會工作小組要決定是否支持。霍亂不是靠封鎖能擋的病：它跟著水與食物走，而且多數感染者沒有症狀。',
    'An island mayor closes his island on his own authority and refuses the Tala a berth. Two more mayors follow. The inter-agency task force must decide whether to back them. Cholera is not a disease that cordons stop: it travels with water and food, and most of those infected have no symptoms.',
    'ある島の町長が独自に島を閉じ、タラ号の接岸を拒みました。続いて二人の町長も同じことをします。省庁間タスクフォースは、これを支持するかどうかを決めなければなりません。コレラは、封鎖で止められる病気ではありません。水と食べ物と一緒に動き、感染者の大半には症状がないからです。'],
  [C('instead', ['不支持封島，但給鎮長們別的：補液點、疫苗、水質檢驗與碼頭洗手站', 'Do not back closure, and give the mayors something else: rehydration points, vaccine, water testing and wash stands on the piers', '封鎖は支持しない。代わりに町長たちへ別のものを渡す。補水の拠点、ワクチン、水質検査、桟橋の手洗い場'], ['鎮長說：我只是需要能跟鎮民說「我做了什麼」', 'A mayor says: I only needed to be able to tell people that I had done something', '町長は言う。町の人たちに「自分はこれをやった」と言えるものが欲しかっただけだ'], 'm.coord+8 trust+.04 m.reach+5 sim.theatre-1 ho.seed-1 f.no_island_closure', { cost: [6, 2] }),
    C('allow', ['尊重地方自治', 'Respect local autonomy', '地方自治を尊重する'], ['島上的米撐了九天', 'The island\'s rice lasts nine days', '島の米は九日もった'], 'm.coord-3 m.reach-10 trust-.03 econ-.006'),
    C('order', ['下令開放', 'Order the islands opened', '開放を命じる'], ['碼頭上有人拿著木板擋船', 'On the pier people hold up planks against the ship', '桟橋で、板を手に船を止めようとする人たちがいる'], 'm.coord-8 trust-.05')]);

E('e16', 3, 'eb', { tags: 'surveillance deaths' },
  ['沒有進到衛生所的死亡', 'Deaths that never reached a health centre', '保健センターに届かなかった死'],
  ['官方的致死率是百分之零點八，看起來控制得很好。村衛生員的筆記本上，還有十九個在家裡或船上過世的人，沒有算在裡面。把他們算進去，致死率是百分之二點六。',
    'The official case fatality rate is 0.8 per cent, which looks like good control. The health workers\' notebooks record nineteen more people who died at home or on a boat and are not counted. With them the rate is 2.6 per cent.',
    '公式の致命率は〇・八％で、よく抑えられているように見えます。村のヘルスワーカーのノートには、自宅や船の上で亡くなった人が、ほかに十九人記されています。数に入っていない人たちです。この人たちを加えると、致命率は二・六％になります。'],
  [C('count', ['納入社區死亡，公布兩個數字與差距的原因', 'Count community deaths, and publish both figures with the reason for the gap', '地域での死亡を数に入れ、二つの数字と、その差の理由を公表する'], ['差距指出了補液點該設在哪裡', 'The gap shows where the rehydration points ought to be', 'その差が、補水の拠点をどこに置くべきかを示していた'], 'cred+.05 trust+.03 sim.care+1 ho.intel+1 f.deaths_counted'),
    C('facility', ['維持只計醫療機構內的死亡', 'Count deaths in facilities only', '医療機関での死亡だけを数える'], ['數字好看', 'The figure looks well', '数字の見栄えはいい'], 'cred-.03 sim.care-1'),
    C('study', ['委託學者研究', 'Commission a study', '研究者に調査を委託する'], ['明年發表', 'Published next year', '発表は来年'], 'cred+.01')]);

E('e17', 3, 'lgu', { tags: 'water utility' },
  ['水公司的管線', 'The water district\'s pipes', '水道事業体の配管'],
  ['自來水管線與排水溝平行，停水時負壓會把汙水吸進破裂的管線。水公司知道哪裡漏，只是沒有預算修。全鎮漏水率是四成。',
    'The water mains run beside the drains, and when supply stops, negative pressure draws sewage in through cracks. The water district knows where the leaks are and has no budget to mend them. Forty per cent of the town\'s water is lost.',
    '水道管は排水溝と並んで走っています。給水が止まると、管の中が負圧になり、割れ目から汚水が吸い込まれます。水道事業体は漏れている場所を知っていますが、直す予算がありません。町全体の漏水率は四割です。'],
  [C('fix', ['用災害基金先修病例最集中的三段，並維持管內二十四小時正壓', 'Use the disaster fund to mend the three stretches with the most cases, and keep the mains under pressure round the clock', '災害基金で、患者が最も集中する三つの区間を先に直し、管の中の圧力を二十四時間保つ'], ['修管線的工人，是高腳屋社區僱來的', 'The pipe-layers are hired from the stilt-house settlement', '配管の作業員は、高床の集落から雇った'], 'sim.source+2 trust+.03 econ+.002', { cost: [9, 1] }),
    C('chlor', ['提高加氯量', 'Raise the chlorine dose', '塩素の注入量を増やす'], ['管線末端測不到餘氯', 'No residual chlorine can be found at the ends of the mains', '管の末端では、残留塩素が検出されない'], 'sim.source+1', { cost: [1, 0] }),
    C('plan', ['列入明年度計畫', 'Put it in next year\'s plan', '来年度の計画に入れる'], ['明年', 'Next year', '来年'], 'seed+10')]);

E('e18', 3, 'doh', { tags: 'misinformation' },
  ['「疫苗會讓你拉肚子」', '"The vaccine gives you diarrhoea"', '「ワクチンで下痢になる」'],
  ['口服疫苗開打後，離島流傳：喝了疫苗的人才會得霍亂。起因是一個島在接種後一週出現病例，其實那些人在接種前就已經感染。另外也有人說疫苗是給「髒的地方」的，不肯去領。',
    'Once the oral vaccine campaign begins, a story runs through the islands that people who drink the vaccine are the ones who get cholera. It started when one island had cases a week after its campaign, among people in fact infected before their dose. Others say the vaccine is for "dirty places" and will not come for it.',
    '経口ワクチンの接種が始まると、離島に、ワクチンを飲んだ人がコレラになる、という話が広まりました。ある島で接種の一週間後に患者が出たのがきっかけです。実際には、その人たちは接種の前に感染していました。ワクチンは「汚い場所」のためのものだと言って、受け取りに来ない人もいます。'],
  [C('first', ['由鎮長、神父、船長與衛生員在碼頭上公開先喝', 'Have the mayor, the priest, the captain and the health workers drink it first, publicly, on the pier', '町長、神父、船長、ヘルスワーカーが、桟橋で皆の前で先に飲む'], ['船長喝完皺了眉頭，說味道像海水', 'The captain makes a face and says it tastes like the sea', '船長は飲み終えて顔をしかめ、海の水のような味だと言った'], 'trust+.05 info-.06 m.reach+5 sim.source+1', { cost: [0, 1] }),
    C('explain', ['發說明單解釋潛伏期', 'Hand out a leaflet explaining incubation', '潜伏期間を説明するチラシを配る'], ['說明單寫得很正確', 'The leaflet is entirely correct', 'チラシの内容は、実に正確だ'], 'info-.02'),
    C('ignore', ['不回應', 'Say nothing', '反応しない'], ['兩座島的接種率停在兩成', 'Coverage on two islands stops at twenty per cent', '二つの島で、接種率が二割で止まった'], 'info+.05 sim.source-1')]);

E('e19', 3, 'chd', { tags: 'workforce sanitary-inspectors' },
  ['一位衛生稽查員', 'One sanitary inspector', '衛生検査員は一人'],
  ['全鎮唯一的衛生稽查員五十八歲，二十三家加水站、六十個攤販、一座製冰廠、一個魚市場都歸他管。他有一台機車與一個採樣箱。區域辦公室問你需要什麼，他說：「一個可以交接的人。」',
    'The municipality\'s only sanitary inspector is fifty-eight and answers for twenty-three water stations, sixty vendors, an ice plant and a fish market. He has a motorcycle and a sampling box. The regional office asks what is needed, and he says: "Somebody to hand over to."',
    '町にただ一人の衛生検査員は五十八歳。給水スタンド二十三軒、屋台六十、製氷工場一つ、魚市場一つが、すべて彼の担当です。持っているのはバイク一台と採水箱一つ。地方事務所が、何が必要かと尋ねると、彼は答えました。「引き継げる相手です」。'],
  [C('hire', ['增聘兩位並由他帶訓，區域辦公室補助三年', 'Hire two more for him to train, with three years of support from the regional office', '二人を新たに雇って彼が育て、地方事務所が三年間、費用を補う'], ['他把二十年的檢查紀錄本交給新人，一共十四本', 'He hands the newcomers twenty years of inspection logbooks, fourteen in all', '彼は新人に、二十年分の検査記録を手渡した。全部で十四冊'], 'sim.source+1 m.front-8 cred+.02 trust+.02', { cost: [4, 1] }),
    C('students', ['請衛生學院實習生支援', 'Bring in students from the college of public health', '公衆衛生の学部の実習生に手伝ってもらう'], ['實習六週', 'A six-week placement', '実習は六週間'], 'm.front-3'),
    C('thanks', ['頒發感謝狀', 'Present a certificate of appreciation', '感謝状を贈る'], ['他把感謝狀放進採樣箱', 'He puts the certificate in the sampling box', '彼は、感謝状を採水箱にしまった'], 'm.front+4')]);

// ---- Act 4: Dagat / Open water -------------------------------------------------------------------------------------
E('e20', 4, 'boq', { tags: 'cruise ship crew', major: 1 },
  ['郵輪的船員', 'The cruise ship\'s crew', 'クルーズ船の乗組員'],
  ['一艘郵輪在馬尼拉換班，四百名船員上船，其中三十一人來自受影響的島。下一段航程：馬尼拉、佬沃、高雄、基隆、石垣。船員住在水線以下的四人艙，廚房有一半是他們。',
    'A cruise ship changes crew in Manila. Four hundred join, thirty-one of them from the affected islands. The next leg: Manila, Laoag, Kaohsiung, Keelung, Ishigaki. Crew live four to a cabin below the waterline, and they are half the galley.',
    'あるクルーズ船が、マニラで乗組員を交代させました。四百人が乗り込み、うち三十一人は影響を受けた島の出身です。次の航程は、マニラ、ラオアグ、高雄、基隆、石垣。乗組員は喫水線の下の四人部屋で暮らし、厨房の半分は彼らが担っています。'],
  [C('screen', ['與船公司合作：受影響地區船員上船前採檢、帶菌者治療後再上船且保留合約', 'Work with the line: test crew from affected areas before they board, treat carriers before they join, and keep their contracts', '船会社と協力する。影響地域の乗組員は乗船前に検査し、保菌者は治療のあとで乗船させ、契約は維持する'], ['船醫要了一份菌株的藥敏報告，夾在醫務室的板子上', 'The ship\'s doctor asks for the susceptibility report and clips it to the board in the sick bay', '船医は菌株の薬剤感受性の報告を求め、医務室のボードに挟んだ'], 'ho.seed-2 ho.intel+3 m.share+8 trust+.03 f.crew_screened', { cost: [2, 1] }),
    C('declare', ['請船員自行申報症狀', 'Ask crew to declare their own symptoms', '乗組員に、症状を自己申告してもらう'], ['申報有症狀的人會被留在岸上，沒有薪水', 'Anyone declaring symptoms is left ashore without pay', '症状を申告した人は陸に残され、賃金は出ない'], 'ho.intel+1 ho.seed+1'),
    C('none', ['船上的事歸船旗國', 'A ship is its flag state\'s business', '船内のことは旗国の所管とする'], ['廚房的冷盤區有六個人來自同一個村', 'Six people on the galley\'s cold section come from one barangay', '厨房の冷製料理の持ち場には、同じ村の出身者が六人いる'], 'ho.seed+2 ho.intel-2 f.crew_unscreened')]);

E('e21', 4, 'boq', { tags: 'ihr ship-sanitation handoff', urgent: 1, major: 1 },
  ['海事健康聲明書', 'The Maritime Declaration of Health', '海事衛生申告書'],
  ['離開佬沃後第二天，郵輪船醫記錄到十四例腹瀉，其中三例嚴重。依國際衛生條例，船長抵港前要向下一港提交海事健康聲明書。船公司的岸上辦公室問船長：能不能寫「腸胃炎」？下一港是高雄，再下一港是基隆。',
    'Two days out of Laoag the ship\'s doctor logs fourteen cases of diarrhoea, three of them severe. Under the International Health Regulations the master submits a Maritime Declaration of Health to the next port before arrival. The line\'s office ashore asks him: could it say "gastroenteritis"? The next port is Kaohsiung, and the one after is Keelung.',
    'ラオアグを出て二日目、クルーズ船の船医が、下痢の患者十四人を記録しました。うち三人は重症です。国際保健規則では、船長は到着の前に、次の港へ海事衛生申告書を出します。船会社の陸上の事務所が、船長に尋ねます。「胃腸炎」と書けないか。次の港は高雄、その次は基隆です。'],
  [C('truth', ['檢疫局直接聯繫船長與台灣疾管署：如實申報，並把菌株、藥敏與船員名單先傳過去', 'The Bureau of Quarantine contacts the master and Taiwan CDC directly: declare it as it is, and send the strain, susceptibilities and crew list ahead', '検疫局が船長と台湾の疾病管制署に直接連絡する。ありのままに申告し、菌株、薬剤感受性、乗組員の名簿を先に送る'], ['船長的回覆：我開了三十年的船，我知道哪一種謊會沉船', 'The master replies: I have been thirty years at sea and know which lies sink ships', '船長の返事。三十年船に乗ってきた。どの種類のうそが船を沈めるかは知っている'], 'm.share+15 ho.intel+5 ho.delay+3 ho.seed-1 sol+.04 cred+.04 f.ship_declared', { cost: [0, 2] }),
    C('flag', ['通知船旗國處理', 'Notify the flag state', '旗国に通知して対応を委ねる'], ['船旗國的辦公室在另一個時區', 'The flag state\'s office is in another time zone', '旗国の事務所は、別の時間帯にある'], 'm.share+3 ho.intel+1'),
    C('silent', ['船已離境', 'The ship has left our waters', '船はすでに出国した'], ['基隆港的引水人上船時，自助餐廳正在供應午餐', 'When the Keelung pilot comes aboard the buffet is serving lunch', '基隆港の水先人が乗り込んだとき、ビュッフェでは昼食を出していた'], 'ho.seed+2 ho.intel-3 ho.delay-2 ho.var+1 f.ship_silent')]);

E('e22', 4, 'dmw', { tags: 'seafarers rights' },
  ['被留在岸上的船員', 'Crew left ashore', '陸に残された乗組員'],
  ['帶菌的船員被留在馬尼拉治療。合約規定「不適航」者不支薪。對一位船員來說，一個月的薪水是全家半年的開銷。下一次，還會有人願意說自己拉肚子嗎？',
    'Crew found to be carriers stay in Manila for treatment. The contract says those "unfit for sea service" are not paid. A month\'s wages keep a seafarer\'s family for half a year. Next time, will anybody admit to diarrhoea?',
    '保菌者と分かった乗組員は、治療のためマニラに残されました。契約では、「乗船に適さない」者に賃金は支払われません。船員にとって一か月分の賃金は、家族の半年分の生活費です。次のとき、下痢をしていると言い出す人はいるでしょうか。'],
  [C('pay', ['與移工部、船員工會及仲介協議：治療期間支薪並保證復職', 'Agree with the Department of Migrant Workers, the seafarers\' union and the manning agencies: pay during treatment and a guaranteed return to the ship', '移住労働者省、船員の組合、配乗会社と取り決める。治療中も賃金を払い、復職を保証する'], ['工會代表說，這一條他們爭取了十年', 'The union representative says they have been asking for this for ten years', '組合の代表は、この一項を十年求めてきたと言う'], 'trust+.05 sim.ascertain+.08 ho.seed-1 ho.intel+1 sol+.02 f.seafarer_pay', { cost: [3, 2] }),
    C('aid', ['提供一次性補助', 'A one-off payment', '一回限りの給付を出す'], ['夠兩週', 'Enough for two weeks', '二週間分にはなる'], 'trust+.01', { cost: [2, 0] }),
    C('contract', ['依合約辦理', 'As the contract says', '契約どおりに扱う'], ['下一艘船上沒有人通報', 'On the next ship nobody reports anything', '次の船では、誰も申告しなかった'], 'trust-.04 sim.ascertain-.08 ho.seed+1')]);

E('e23', 4, 'ritm', { tags: 'science data-sharing' },
  ['塔拉譜系', 'The Tala lineage', 'タラ系統'],
  ['基因定序顯示：這個菌株與近年在南亞、東非流行的譜系相近，很可能是經由船舶壓艙水或旅客帶入。研究所想把序列放進公開資料庫，讓各國的港口檢疫可以比對。',
    'Sequencing shows the strain to be close to lineages lately circulating in South Asia and East Africa, very probably brought in by ships\' ballast water or by travellers. The institute wants the sequences in a public database, so that port health authorities elsewhere can compare.',
    '遺伝子配列を調べると、この菌株は、近年南アジアと東アフリカで流行している系統に近いことが分かりました。船のバラスト水か旅行者によって持ち込まれた可能性が高いとみられます。研究所は、各国の港の検疫が照合できるよう、配列を公開データベースに登録したい考えです。'],
  [C('share', ['公開', 'Release them', '公開する'], ['基隆的檢疫人員兩天後就用上了', 'Port health in Keelung is using them two days later', '基隆の検疫は、二日後にはもう使っていた'], 'm.share+12 ho.intel+3 cred+.04 sol+.03 f.seq_shared'),
    C('delay', ['等論文', 'Wait for the paper', '論文を待つ'], ['四個月', 'Four months', '四か月'], 'm.share-6 ho.intel-2'),
    C('restrict', ['只提供給世界衛生組織', 'Give them to WHO only', 'WHOにだけ提供する'], ['安全而緩慢', 'Safe and slow', '安全で、遅い'], 'm.share+4 ho.intel+1')]);

E('e24', 4, 'lgu', { tags: 'festival fiesta', fest: 'pista' },
  ['海上遊行', 'The procession on the water', '海の上の行列'],
  ['埃爾莫薩港的主保慶典有一場海上遊行：兩百艘船載著聖像繞港一周，岸上辦流水席。疫情已經趨緩，但還沒結束。鎮民問的是：今年辦不辦？',
    'The patronal feast of Puerto Hermosa includes a procession on the water: two hundred boats carry the image round the harbour while the shore keeps open table. The outbreak has eased and is not over. The townspeople want to know whether it is on this year.',
    'プエルト・エルモサの守護聖人の祭りには、海の上の行列があります。二百隻の船が聖像を乗せて港を一周し、岸ではごちそうが振る舞われます。流行は落ち着いてきましたが、まだ終わっていません。町の人たちが知りたいのは、今年はやるのかどうかです。'],
  [C('hot', ['照辦：流水席只出熱食與合格水，每個村的桌邊設洗手桶，補液點照開', 'Hold it: hot food and tested water only at the tables, a wash bucket beside each barangay\'s table, and the rehydration points open', '開催する。ごちそうは温かい料理と検査済みの水だけにし、村ごとの卓のそばに手洗いのおけを置き、補水の拠点は開けておく'], ['聖像上船前，神父先在碼頭的洗手站洗了手', 'Before the image goes aboard, the priest washes his hands at the stand on the pier', '聖像を船に乗せる前に、神父は桟橋の手洗い場で手を洗った'], 'trust+.06 fat-.04 seed+5 m.reach+4 f.feast_safe', { cost: [2, 1] }),
    C('cancel', ['取消', 'Cancel it', '中止する'], ['各家各自辦，沒有洗手桶', 'Every house holds its own, without wash buckets', 'それぞれの家で行われた。手洗いのおけはない'], 'trust-.04 seed+15'),
    C('normal', ['照往年辦', 'As in other years', '例年どおり行う'], ['碎冰甜品回來了', 'The shaved-ice desserts are back', 'かき氷が戻ってきた'], 'seed+35 ho.seed+1 trust+.02')]);

E('e25', 4, 'doh', { tags: 'aftermath wash' },
  ['最後一例之後', 'After the last case', '最後の患者のあと'],
  ['連續四週沒有新病例。衛生部要寫結案報告。有人提醒：霍亂離開的方式和它來的方式一樣，只要水和廁所沒變，它就會回來。報告的建議欄，預算只夠認真寫一項。',
    'Four weeks without a case. The DOH has a closing report to write. Somebody observes that cholera leaves the way it came, and that so long as water and lavatories are unchanged it will come back. In the recommendations there is budget to mean one of them seriously.',
    '新たな患者のない週が四週続きました。保健省は終結の報告を書きます。誰かが指摘します。コレラは来たときと同じ道で去っていく。水とトイレが変わらないかぎり、また戻ってくる。報告の提言の欄で、予算の裏付けをもって書けるのは一項目だけです。'],
  [C('water', ['管線、加水站檢驗與碼頭公廁的常設預算', 'A standing budget for mains, water station testing and the pier latrines', '配管、給水スタンドの検査、桟橋の共同トイレのための恒常的な予算'], ['最不起眼的一項', 'The least conspicuous of the three', 'いちばん目立たない項目だ'], 'sim.source+2 cred+.03 trust+.03', { cost: [8, 1] }),
    C('port', ['港口衛生與船舶名單的制度化', 'Make port health and passenger lists permanent arrangements', '港の衛生と乗船名簿の仕組みを制度にする'], ['塔拉號的售票窗口多了一本簿子', 'The Tala\'s ticket window acquires a ledger', 'タラ号の切符売り場に、帳面が一冊加わった'], 'sim.trace+1 m.coord+5 ho.intel+1', { cost: [3, 1] }),
    C('ocv', ['建立國家級口服疫苗儲備', 'Build a national stockpile of oral vaccine', '経口ワクチンの国家備蓄を作る'], ['下次會用得上。下次會有的', 'It will be needed next time. There will be a next time', '次のときに役立つ。次は、必ずある'], 'sim.source+1 cred+.02')]);

// ---- Investigation scenes ------------------------------------------------------------------------------------------
const SCENES = [
  caseFile({
    id: 'ab-ph-barko-seven-islands', scenario: id, act: 1, year: 2031, place: ['菲律賓・埃爾莫薩港（虛構）', 'Puerto Hermosa, Philippines (fictional)', 'フィリピン・プエルト・エルモサ（架空）'], lat: 11.2, lon: 124.4,
    title: ['七座島的共同點', 'What seven islands share', '七つの島に共通するもの'],
    teaser: ['七座島同一週出現霍亂，各島有各島的水井。把它們連起來的東西，會融化。', 'Seven islands with cholera in one week, each with its own wells. What links them melts.', '七つの島で、同じ週にコレラが出た。井戸は島ごとに別々だ。島々をつなぐものは、溶けてなくなる。'],
    pov: ['流行病學局現場小組', 'Epidemiology Bureau field team', '疫学局の現地チーム'], tags: ['field-craft', 'case-control', 'common-source', 'food-water'], difficulty: 3,
    exhibit: xTable(['病例與對照：發病前五天', 'Cases and controls: the five days before illness', '症例と対照：発症前の五日間'],
      [['暴露', 'Exposure', '曝露'], ['病例 40 人', 'Cases (40)', '症例（四十人）'], ['對照 80 人', 'Controls (80)', '対照（八十人）']],
      [[L(['搭乘塔拉號', 'Travelled on the Tala', 'タラ号に乗船']), 36, 40], [L(['在船上吃熱食（泡麵、白飯）', 'Ate hot food on board (noodles, rice)', '船内で温かい食事（即席めん、ごはん）']), 20, 24], [L(['在船上喝含冰飲料或吃碎冰甜品', 'Had iced drinks or shaved ice on board', '船内で氷入りの飲み物か、かき氷']), 33, 10], [L(['喝自家井水', 'Drank from the household well', '自宅の井戸水を飲んだ']), 22, 45]],
      ['船上的冰每天早上於埃爾莫薩港裝載。', 'The ship\'s ice is loaded each morning at Puerto Hermosa.', '船の氷は、毎朝プエルト・エルモサで積み込む。']),
    intro: [['船公司的經理說：「我們的船很乾淨。問題一定在各島的水井。」', 'The line\'s manager says: "Our ship is clean. The trouble must be the wells on the islands."', '船会社の支配人は言います。「うちの船は清潔です。問題は島の井戸にあるはずです」。'],
    [['odds', ['每一列都算勝算比', 'Work out an odds ratio for every row', 'すべての行でオッズ比を出す'], 2], ['wells', ['去各島採井水', 'Go and sample the wells', '島々の井戸水を採りに行く'], 1], ['ship', ['建議停駛', 'Recommend suspending the ship', '運休を提案する'], 0]]],
    deduce: ['single', ['哪一項暴露最能解釋這次疫情？', 'Which exposure best explains the outbreak?', '今回の流行を最もよく説明する曝露はどれですか。'],
      [['ship', '搭船本身', 'Travelling on the ship', '乗船そのもの'], ['ice', '船上的冰', 'The ice on board', '船内の氷'], ['well', '自家井水', 'Household wells', '自宅の井戸水']],
      'ice', ['冰：病例三十三比七，對照十比七十，勝算比 (33×70)/(7×10)，等於三十三。搭船：(36×40)/(4×40)，等於九，看似很高，但那是因為冰只有船上有。熱食的勝算比是二點三；井水反而小於一。船是通道，冰才是載體，而冰來自港口。停駛沒有用：同一家製冰廠還供應碼頭的攤販。',
        'Ice: cases 33 to 7, controls 10 to 70, an odds ratio of (33 × 70) / (7 × 10), which is thirty-three. The ship: (36 × 40) / (4 × 40), which is nine, apparently high, but only because the ice is to be had nowhere else. Hot food gives 2.3, and well water less than one. The ship is the route and the ice the vehicle, and the ice comes from the port. Suspending the ship would do nothing: the same ice plant supplies the vendors on the pier.',
        '氷：症例は三十三対七、対照は十対七十で、オッズ比は (33×70)/(7×10) で三十三。乗船：(36×40)/(4×40) で九。高く見えますが、それは氷が船の中にしかないからです。温かい食事のオッズ比は二・三、井戸水は一を下回ります。船は通り道で、運び手は氷。そして氷は港から来ています。運休させても意味はありません。同じ製氷工場が、桟橋の屋台にも氷を卸しているからです。']],
    turn: [['製冰廠的老闆很配合，帶你看了水源：一口井，離碼頭公廁的化糞池十二公尺。', 'The ice plant\'s owner is helpful and shows you the source: a well twelve metres from the septic tank of the pier lavatories.', '製氷工場の主人は協力的で、水源を見せてくれました。井戸が一つ。桟橋のトイレの浄化槽から十二メートルのところにあります。'],
    [['fix', ['當場封井採樣，協助他今天就接上合格水源', 'Seal and sample the well on the spot, and help him connect to a tested supply today', 'その場で井戸を封鎖して採水し、今日のうちに検査済みの水源へつなぎ替えるのを手伝う'], 2], ['close', ['勒令停業', 'Order the plant closed', '営業停止を命じる'], 1]]],
    close: [['你要發一份通報給沿線各鎮。', 'You send a notice to every town on the route.', '航路沿いのすべての町に、通知を送ります。'],
      ['寫明：來源是港口製冰廠的井，船與碼頭攤販的冰都受影響，熱食安全', 'State it: the source is the ice plant\'s well at the port, ice on the ship and on the pier is affected, and hot food is safe', '明記する。感染源は港の製氷工場の井戸。船と桟橋の屋台の氷が影響を受けており、温かい食事は安全'], ['寫明：與渡輪有關，請旅客注意', 'State: linked to the ferry, travellers should take care', '記す。フェリーとの関連あり、乗客は注意を'], ['寫明：請各島加強井水消毒', 'State: islands should disinfect their wells', '記す。各島は井戸水の消毒を強めること']],
    endings: {
      good: ['triumphant', ['會融化的證據', 'Evidence that melts', '溶けてなくなる証拠'], ['製冰廠隔天接上了水公司的管線。新增病例在五天後開始下降，七座島同時。', 'Next day the ice plant is connected to the water district\'s main. Five days later new cases begin to fall on all seven islands together.', '翌日、製氷工場は水道事業体の配管につながりました。五日後、新たな患者は、七つの島で同時に減り始めました。'], [['ab.ho.seed', -2], ['ab.ho.delay', 1], ['ab.ho.intel', 1]]],
      mid: ['bittersweet', ['請旅客注意', 'Travellers should take care', '乗客は注意を'], ['旅客很注意。他們不搭船上的販賣部，改在碼頭買了一袋冰飲再上船。', 'The travellers do take care. They avoid the ship\'s canteen and buy an iced drink in a bag on the pier before boarding.', '乗客は注意しました。船の売店を避け、桟橋で袋入りの冷たい飲み物を買ってから乗り込みました。'], [['ab.ho.seed', 1]]],
      bad: ['grim', ['井水', 'Well water', '井戸水'], ['七座島的井都加了氯。冰照常每天早上裝船。', 'The wells of seven islands are chlorinated. The ice is loaded as usual every morning.', '七つの島の井戸に、塩素が入れられました。氷は、いつもどおり毎朝船に積み込まれています。'], [['ab.ho.seed', 2], ['ab.ho.delay', -1]]],
    },
    debrief: {
      history: ['虛構案例。冰是霍亂與其他腸道傳染病真實的傳播載具：冷凍不會殺死霍亂弧菌。病例對照研究的要點是把「通道」（大家都經過的地方）與「載體」（實際帶菌的東西）分開。',
        'A fictional case. Ice is a real vehicle for cholera and other enteric infections: freezing does not kill Vibrio cholerae. The art of a case-control study here is separating the route, where everybody passes, from the vehicle, which is what actually carries the organism.',
        '架空の事例です。氷は、コレラをはじめとする腸管感染症の、現実の運び手です。凍らせてもコレラ菌は死にません。症例対照研究の要点は、「通り道」（誰もが通る場所）と「運び手」（実際に菌を運ぶもの）を分けることです。'],
      lessons: [['兩項暴露綁在一起時，找出只有其中一項的人來比較。', 'When two exposures travel together, find the people who had only one and compare.', '二つの曝露が一緒に動くときは、片方だけに当てはまる人を探して比べます。'],
        ['找到來源之後，問它還供應給誰。', 'Once the source is found, ask whom else it supplies.', '感染源が分かったら、ほかに誰へ供給しているかを確かめます。']],
      sources: ['WHO. Cholera fact sheet', 'Global Task Force on Cholera Control. Cholera outbreak response field manual, 2019'],
      dramatized: ['港口、渡輪、製冰廠與數字皆為虛構。', 'The port, the ferry, the ice plant and the figures are invented.', '港、フェリー、製氷工場、数字はすべて架空です。'],
    },
  }),
  caseFile({
    id: 'ab-ph-barko-three-hours', scenario: id, act: 3, year: 2031, place: ['菲律賓・埃爾莫薩港外島（虛構）', 'The outer islands off Puerto Hermosa, Philippines (fictional)', 'フィリピン・プエルト・エルモサ沖の離島（架空）'], lat: 11.0, lon: 124.7,
    title: ['三小時的船程', 'Three hours by boat', '船で三時間'],
    teaser: ['同一種菌，四座島，死亡率差了十倍。不是菌不一樣。', 'One organism, four islands, and a tenfold difference in deaths. The organism is not what differs.', '同じ菌、四つの島。死亡する割合には十倍の開きがある。菌が違うのではない。'],
    pov: ['衛生部區域辦公室的流行病學護理師', 'Epidemiology nurse, DOH regional office', '保健省地方事務所の疫学看護師'], tags: ['field-craft', 'case-fatality', 'access', 'equity'], difficulty: 2,
    exhibit: xTable(['四座島的比較', 'Four islands compared', '四つの島の比較'],
      [['島', 'Island', '島'], ['病例', 'Cases', '患者'], ['死亡（含在家）', 'Deaths (incl. at home)', '死亡（自宅を含む）'], ['到最近補液點', 'Nearest rehydration', '最寄りの補水拠点まで'], ['夜間有船', 'Boats at night', '夜の船']],
      [[L(['港鎮', 'The port', '港町']), 420, 3, L(['步行十分鐘', '10 minutes on foot', '徒歩十分']), '—'], [L(['北島', 'North island', '北の島']), 150, 2, L(['村內', 'In the barangay', '村の中']), 'Y'], [L(['東島', 'East island', '東の島']), 90, 6, L(['船程一小時', '1 hour by boat', '船で一時間']), 'N'], [L(['外礁島', 'Outer reef island', '外の環礁の島']), 60, 8, L(['船程三小時', '3 hours by boat', '船で三時間']), 'N']],
      ['四座島的菌株相同，病人年齡分布相近。', 'The strain is the same on all four islands, and the patients\' ages are much alike.', '四つの島とも菌株は同じで、患者の年齢の分布もほぼ同じ。']),
    intro: [['主任想把新到的靜脈輸液全部放在港鎮的治療中心：「病人最多的地方，需求最大。」', 'Your chief wants all the newly arrived intravenous fluid kept at the treatment centre in the port. "Where the patients are most, the need is greatest."', '主任は、新しく届いた点滴を、すべて港町の治療センターに置きたいと考えています。「患者が最も多い場所が、最も必要としている」。'],
    [['cfr', ['先算各島的致死率', 'Work out each island\'s case fatality rate first', 'まず島ごとの致命率を出す'], 2], ['cases', ['依病例數分配', 'Allocate by number of cases', '患者数に応じて配分する'], 0], ['night', ['看死亡發生在一天的什麼時候', 'Look at the time of day of the deaths', '死亡が一日のどの時間帯に起きたかを見る'], 2]]],
    deduce: ['single', ['什麼最能解釋各島致死率的差異？', 'What best explains the difference in fatality between islands?', '島ごとの致命率の違いを最もよく説明するものはどれですか。'],
      [['strain', '菌株毒性不同', 'A difference in virulence', '菌株の毒性の違い'], ['access', '到補液點的時間，尤其在夜間', 'Time to rehydration, above all at night', '補水拠点までの時間。特に夜間'], ['number', '病例越多，死亡越多', 'More cases, more deaths', '患者が多いほど、死亡も多い']],
      'access', ['致死率：港鎮百分之零點七，北島一點三，東島六點七，外礁島十三點三。病例最多的港鎮死得最少。菌株相同、年齡相近，剩下的差別是多久能喝到補液。霍亂的死亡幾乎都是可以避免的：適當補液下致死率應低於百分之一。外礁島的八個人裡，有六個在晚上過世，那時候沒有船。',
        'Fatality: the port 0.7 per cent, North island 1.3, East island 6.7, the outer reef 13.3. The port, with the most cases, has the fewest deaths. With the strain the same and the ages alike, what is left is how long it takes to reach rehydration. Deaths from cholera are nearly all avoidable: with proper rehydration fatality should be under one per cent. Of the eight on the outer reef six died at night, when no boat sails.',
        '致命率は、港町〇・七％、北の島一・三％、東の島六・七％、外の環礁の島十三・三％。患者が最も多い港町で、死亡が最も少なくなっています。菌株は同じ、年齢も近い。残る違いは、補液を口にできるまでの時間です。コレラによる死亡は、ほぼすべて防げます。適切に補液すれば、致命率は一％を下回るはずです。外の環礁の島の八人のうち六人は、夜に亡くなりました。船が出ない時間です。']],
    turn: [['主任看著表：「可是外礁島只有六十個病例。」', 'Your chief looks at the table. "But the outer reef has only sixty cases."', '主任は表を見ています。「しかし、外の環礁の島の患者は六十人だけだ」。'],
    [['lives', ['「六十個病例、八個死亡。同樣一箱輸液，放在那裡救的人最多。」', '"Sixty cases and eight deaths. The same box of fluid saves most lives there."', '「患者六十人で、死亡が八人です。同じ一箱の点滴なら、あそこに置くのが最も多くの命を救います」'], 2], ['split', ['「那就各島平均分。」', '"Then share it equally among the islands."', '「では、島ごとに均等に分けましょう」'], 1]]],
    close: [['你要寫配送單。', 'You write the dispatch note.', '配送の指示書を書きます。'],
      ['外礁島與東島設駐點補液站並配靜脈輸液與受訓人員，港鎮維持現量', 'Staffed rehydration posts with intravenous fluid and trained people on the outer reef and East island, and the port kept at its present level', '外の環礁の島と東の島に、点滴と研修を受けた人員を備えた常駐の補水所を置く。港町は現状の量を保つ'], ['各島平均', 'Equal shares', '島ごとに均等'], ['全部留在港鎮', 'Everything stays in the port', 'すべて港町に置く']],
    endings: {
      good: ['triumphant', ['晚上的那張桌子', 'The table that is there at night', '夜もそこにある机'], ['外礁島的補液站設在小學教室，一位護理師、兩位衛生員輪班。接下來的四十個病例裡，沒有人過世。', 'The post on the outer reef is set up in a schoolroom, with a nurse and two health workers in shifts. Of the next forty cases, nobody dies.', '外の環礁の島の補水所は、小学校の教室に置かれました。看護師一人とヘルスワーカー二人が交代で詰めます。その後の患者四十人のうち、亡くなった人はいません。'], [['meter.reach', 8], ['ab.ho.intel', 1]]],
      mid: ['bittersweet', ['平均', 'Equal shares', '均等'], ['每座島都拿到了一些。外礁島的那一份，三天就用完了。', 'Every island gets something. The outer reef\'s share is gone in three days.', 'どの島にも、いくらかは届きました。外の環礁の島の分は、三日で使い切りました。'], [['meter.reach', 2]]],
      bad: ['grim', ['庫存充足', 'Ample stocks', '在庫は十分'], ['港鎮治療中心的倉庫很滿。外礁島又有五個人在夜裡過世。', 'The store at the port treatment centre is full. On the outer reef five more people die in the night.', '港町の治療センターの倉庫は、いっぱいです。外の環礁の島では、さらに五人が夜のうちに亡くなりました。'], [['meter.reach', -8]]],
    },
    debrief: {
      history: ['虛構案例。霍亂的致死率是衡量治療可近性的指標，不是衡量病原毒性的指標。全球霍亂防治的原則是把口服補液點設在社區內，讓病人在發病後很短的時間內就能開始補液。',
        'A fictional case. The case fatality rate of cholera measures access to treatment, not the virulence of the organism. The principle of cholera control worldwide is to put oral rehydration points inside communities, so that patients begin fluids very soon after falling ill.',
        '架空の事例です。コレラの致命率は、病原体の毒性ではなく、治療の受けやすさを測る指標です。世界のコレラ対策の原則は、経口補水の拠点を地域の中に置き、患者が発症後ごく短い時間で補液を始められるようにすることです。'],
      lessons: [['資源跟著「可避免的死亡」走，不是跟著病例數走。', 'Resources follow avoidable deaths, not case counts.', '資源は、患者数ではなく、「防げる死」に合わせて配ります。'],
        ['問「什麼時候死的」，常常就知道缺的是什麼。', 'Asking when people died often shows what is missing.', '「いつ亡くなったのか」を尋ねると、何が足りないかが分かることがよくあります。']],
      sources: ['WHO. Cholera fact sheet', 'Global Task Force on Cholera Control. Ending cholera: a global roadmap to 2030'],
      dramatized: ['島嶼與數字皆為虛構。', 'The islands and the figures are invented.', '島と数字はすべて架空です。'],
    },
  }),
];

const ENDINGS = [
  END('clean_ice', 'triumphant', { priority: 40, when: 'f.named f.ice_fixed f.orp_network f.ship_declared trust>=.5', ho: { delay: 2, seed: -1, intel: 2 } },
    ['乾淨的冰', 'Clean ice', 'きれいな氷'],
    ['埃爾莫薩港說出了那兩個字，然後一件一件地修：一口井、二十三家加水站、六十個攤販、十一座島上的補液桌。螃蟹照常空運。塔拉號每天照常開。',
      'Puerto Hermosa said the word, and then mended things one at a time: a well, twenty-three water stations, sixty food stalls, rehydration tables on eleven islands. The crabs were flown out as usual. The Tala sailed every day.',
      'プエルト・エルモサはあの二文字を口にし、それから一つずつ直していきました。井戸一つ、給水スタンド二十三軒、屋台六十、十一の島の補水の机。カニはいつもどおり空輸され、タラ号は毎日、いつもどおりに出港しました。'],
    ['基隆港在郵輪靠岸前六小時就拿到了菌株資料、藥敏報告與船員名單。檢疫人員登船時，船醫已經在舷梯口等著。', 'Keelung has the strain data, the susceptibility report and the crew list six hours before the ship berths. When the quarantine officers board, the ship\'s doctor is waiting at the head of the gangway.', '基隆港は、クルーズ船の接岸の六時間前に、菌株のデータ、薬剤感受性の報告、乗組員の名簿を受け取っていました。検疫官が乗り込むと、船医がタラップの上で待っていました。']),
  END('awd', 'pyrrhic', { priority: 34, when: 'f.euphemism f.trade_denied', ho: { delay: -1, seed: 1, intel: -2 } },
    ['急性水瀉', 'Acute watery diarrhoea', '急性水様性下痢'],
    ['疫情是控制住了。那兩個字始終沒有出現在任何一份公文上。三週後，國外的實驗室替埃爾莫薩港說了出來，附帶一張為期兩年的進口禁令。',
      'The outbreak was controlled. The word never appeared in a single official paper. Three weeks later a laboratory abroad said it on Puerto Hermosa\'s behalf, with a two-year import ban attached.',
      '流行は抑えられました。あの二文字は、最後までどの公文書にも出てきませんでした。三週間後、海外の検査機関が、プエルト・エルモサの代わりにそれを口にしました。二年間の輸入禁止を添えて。'],
    ['台灣是從邊境查驗的冷藏蝦得知的。食藥署與疾管署同一天各開了一場記者會。', 'Taiwan finds out from chilled prawns at border inspection. Its food and drug agency and its CDC each hold a press conference on the same day.', '台湾がこのことを知ったのは、水際検査の冷蔵エビからでした。食品薬物管理署と疾病管制署が、同じ日にそれぞれ記者会見を開きました。']),
  END('buffet', 'grim', { priority: 38, when: 'f.ship_silent f.crew_unscreened', ho: { delay: -2, seed: 2, intel: -3, var: 1 } },
    ['自助餐', 'The buffet', 'ビュッフェ'],
    ['聲明書上寫的是腸胃炎。郵輪在高雄停了十個小時，在基隆停了十四個小時，兩千名旅客下船觀光，然後回船上吃晚餐。',
      'The declaration said gastroenteritis. The ship lay ten hours at Kaohsiung and fourteen at Keelung. Two thousand passengers went ashore to see the sights and came back aboard for dinner.',
      '申告書には、胃腸炎と書かれていました。クルーズ船は高雄に十時間、基隆に十四時間停泊しました。乗客二千人が観光のために下船し、夕食をとりに船へ戻りました。'],
    ['基隆廟口夜市的一家攤位、兩輛遊覽車、三家醫院的急診。指揮中心成立時，船已經在石垣島。', 'One stall at the Keelung temple night market, two tour coaches, three hospital emergency departments. By the time the command centre forms the ship is at Ishigaki.', '基隆の廟口夜市の屋台一軒、観光バス二台、三つの病院の救急外来。指揮センターが立ち上がったとき、船はもう石垣島にいました。']),
  END('last_case', 'bittersweet', { priority: 10, when: 'day>=0', ho: {} },
    ['最後一例', 'The last case', '最後の患者'],
    ['四週沒有新病例。碼頭邊的高腳屋還在，廁所還架在海上。',
      'Four weeks without a case. The stilt houses still stand by the pier, their lavatories still over the sea.',
      '新たな患者のない週が、四週続きました。桟橋のそばの高床の家々は今もあり、トイレは今も海の上に張り出しています。'],
    ['台灣經國際衛生條例窗口收到通報。基隆港依一般程序檢疫那艘郵輪。', 'Taiwan is notified through the IHR focal point. Keelung inspects the cruise ship under its ordinary procedure.', '台湾は、国際保健規則の窓口を通じて通報を受けました。基隆港は、通常の手順であのクルーズ船を検疫しました。']),
];

export default scenario({
  id, key: 'barko', country: 'PHL', cc: 'ph', difficulty: 3,
  title: L(['渡輪', 'The Ferry', 'フェリー']),
  tagline: L(['十一座島，一艘船，一塊冰。', 'Eleven islands, one ship, one block of ice.', '十一の島、一隻の船、一塊の氷。']),
  synopsis: L(['二〇三一年八月，菲律賓中部。轉運港埃爾莫薩一個晚上收了九位嚴重水瀉的病人。鎮長不想聽到那兩個字，因為這裡的螃蟹每天空運到國外。渡輪塔拉號每天把人、米、藥與冰送到十一座島。你是鎮長、流行病學局、衛生部，最後是檢疫局。一艘郵輪剛在馬尼拉換了船員，下兩站是高雄與基隆。',
    'August 2031, the central Philippines. In one night the interchange port of Puerto Hermosa admits nine people with profuse watery diarrhoea. The mayor does not want to hear the word, because the crabs here are flown abroad every day. Each day the ferry MV Tala carries people, rice, medicines and ice to eleven islands. You are the mayor, the Epidemiology Bureau, the DOH and at last the Bureau of Quarantine. A cruise ship has just changed crew in Manila, and its next two calls are Kaohsiung and Keelung.',
    '二〇三一年八月、フィリピン中部。乗り継ぎ港プエルト・エルモサに、一晩で、激しい水様の下痢の患者が九人運ばれました。町長は、あの二文字を聞きたがりません。ここのカニは毎日、海外に空輸されているからです。フェリー「タラ号」は毎日、人と米と薬と氷を十一の島に届けます。あなたは町長、疫学局、保健省、そして最後に検疫局の立場に立ちます。マニラで乗組員を交代させたばかりのクルーズ船がいます。次の二つの寄港地は、高雄と基隆です。']),
  era: { year: 2031, startISO: '2031-08-04' },
  setting: { place: L(['菲律賓東米沙鄢（虛構的埃爾莫薩港與十一座島）', 'Eastern Visayas, Philippines (the fictional Puerto Hermosa and its eleven islands)', 'フィリピン東部ビサヤ（架空のプエルト・エルモサと十一の島）']), lat: 11.2, lon: 124.4, focus: ['PH-08'], spread: ['PH-07', 'PH-13', 'PH-00'] },
  pathogen: {
    id: 'ab-ph-tala', base: 'cholera', fictional: true,
    over: { r0: 2.2, hosp: 0.2, ifr: 0.01, ifrPoor: 0.04, mut: 0.2, seedInf: 30, preDays: 8, tags: ['enteric', 'bacterial', 'waterborne', 'cholera'] },
    name: L(['霍亂（塔拉譜系）', 'Cholera (Tala lineage)', 'コレラ（タラ系統）']), agentName: L(['霍亂弧菌 O1 塔拉譜系（虛構的譜系）', 'Vibrio cholerae O1, Tala lineage (a fictional lineage)', 'コレラ菌O1 タラ系統（架空の系統）']),
    syndrome: L(['大量水瀉與嘔吐，數小時內可致嚴重脫水', 'Profuse watery diarrhoea and vomiting, with severe dehydration possible in hours', '大量の水様の下痢と嘔吐。数時間で重い脱水に至ることがある']),
    desc: L(['真實存在的疾病，虛構的譜系。經受汙染的水、冰與食物傳播；及時補液幾乎都能救回。', 'A real disease in a fictional lineage, spread by contaminated water, ice and food. With timely rehydration nearly everyone survives.', '実在する病気の、架空の系統。汚染された水、氷、食品で広がります。すぐに補液すれば、ほぼ全員が助かります。']),
  },
  desks: ['ph.brgy', 'ph.lgu', 'ph.chd', 'ph.eb', 'ph.ritm', 'ph.doh', 'ph.ndrrmc', 'ph.iatf', 'ph.boq', 'ph.dmw'],
  start: { funds: 160, pc: 50, meters: { coord: -10, reach: -5 }, flags: [] },
  acts: [
    { id: 1, days: [0, 10], title: L(['碼頭', 'The pier', '桟橋']), brief: L(['病名、水與冰。', 'The name, the water and the ice.', '病名、水、そして氷。']) },
    { id: 2, days: [10, 30], title: L(['航線', 'The routes', '航路']), brief: L(['名單、疫苗、守靈與季風。', 'Manifests, vaccine, wakes and the monsoon.', '名簿、ワクチン、通夜、季節風。']) },
    { id: 3, days: [30, 55], title: L(['貿易', 'Trade', '貿易']), brief: L(['螃蟹、封島與沒被算到的死亡。', 'Crabs, closed islands and uncounted deaths.', 'カニ、島の封鎖、数えられなかった死。']) },
    { id: 4, days: [55, 80], title: L(['外海', 'Open water', '外海']), brief: L(['郵輪與一張聲明書。', 'A cruise ship and one declaration.', 'クルーズ船と、一枚の申告書。']) },
  ],
  cine: {
    opening: L(['清晨五點的碼頭。製冰廠的鐵門拉開，白色的冰塊沿著木槽滑下來，冒著冷氣。工人用鐵鉤把它們拖上渡輪。汽笛響了。十一座島在晨霧裡，一座接一座。', 'The pier at five in the morning. The ice plant\'s shutter goes up and white blocks slide down the wooden chute, smoking with cold. Men drag them aboard the ferry with hooks. The whistle sounds. Eleven islands lie in the morning mist, one beyond another.', '午前五時の桟橋。製氷工場のシャッターが上がり、白い氷の塊が、冷気を上げながら木の樋を滑り下りてきます。作業員が鉄のかぎで、それをフェリーに引き上げます。汽笛が鳴りました。朝もやの中に、十一の島が一つ、また一つと並んでいます。']),
    handoff: L(['基隆港，清晨。雨。白色的郵輪從防波堤外慢慢轉進來，比港邊所有的建築都高。引水船靠了上去。西岸碼頭上，檢疫人員撐著傘，手上有沒有一份傳真？', 'Keelung harbour, early morning, in rain. A white cruise ship turns slowly in past the breakwater, taller than every building on the waterfront. The pilot boat goes alongside. On the west quay a quarantine officer stands under an umbrella. Is there a fax in that hand or not?', '基隆港、早朝。雨。白いクルーズ船が、防波堤の外からゆっくり入ってきます。港のどの建物よりも高い船です。水先人の船が横づけしました。西岸の岸壁で、検疫官が傘を差して立っています。その手に、一枚のファクスはあるでしょうか。']),
  },
  events, scenes: SCENES, endings: ENDINGS,
  handoff: {
    route: { kind: 'cruise-ship', title: L(['停靠高雄與基隆的郵輪，以及冷藏海鮮', 'A cruise ship calling at Kaohsiung and Keelung, and chilled seafood', '高雄と基隆に寄港するクルーズ船と、冷蔵の海産物']),
      text: L(['在馬尼拉換班的郵輪載著帶菌的廚房船員北上，旅客在基隆下船觀光、搭遊覽車到九份與台北；同期有來自疫區的冷藏蝦蟹進口。前者是幾天內的群聚，後者是邊境查驗與食品安全的問題。', 'A cruise ship that changed crew in Manila sails north with carriers in its galley. At Keelung the passengers go ashore and take coaches to Jiufen and Taipei. Over the same period chilled prawns and crabs arrive from the affected area. The first means a cluster within days. The second is a matter of border inspection and food safety.', 'マニラで乗組員を交代させたクルーズ船が、厨房に保菌者を乗せたまま北上します。乗客は基隆で下船し、観光バスで九份や台北へ向かいます。同じ時期に、流行地から冷蔵のエビやカニが輸入されます。前者は数日以内のクラスター、後者は水際検査と食品安全の問題です。']) },
    entry: { port: L(['基隆港', 'Port of Keelung', '基隆港']), county: 'TW-KEE', second: { county: 'TW-NWT', share: 0.35, minSeed: 6 } },
    taiwan: { scenario: 'tw.sc.unnamed', simScenario: 'cholera', overrides: { archetype: 'enteric', r0: 1.4, ifr: 0.002 },
      note: L(['接續「尚未命名」，病原固定為腸道型並以 cholera 為底。台灣的自來水與汙水系統使持續傳播的機會低，重點是找出共同來源、港口檢疫，以及食藥署與疾管署的分工。', 'Continues as "Not Yet Named" with the pathogen fixed as enteric on a cholera base. Taiwan\'s water and sewerage make sustained spread unlikely, so the phase turns on finding the common source, port health, and the division of labour between the food and drug agency and Taiwan CDC.', '「名前のない病」に接続し、病原体は腸管型に固定して cholera を土台にします。台湾の上下水道では感染が続きにくいため、焦点は、共通の感染源の特定、港の検疫、そして食品薬物管理署と疾病管制署の役割分担です。']) },
    base: { arrivalDay: 6, seed: 10, intel: 40 },
    modifiers: [
      MOD('declared', 'f.ship_declared', { intel: 20, delay: 2, seedMul: 0.4, twFlag: 'tw.f.ab_ship_warning' }, ['海事健康聲明書如實申報，資料提前六小時送達。', 'The Maritime Declaration of Health told the truth, and the data arrived six hours ahead.', '海事衛生申告書が事実どおりに出され、資料は六時間前に届いた。']),
      MOD('screened', 'f.crew_screened', { seedMul: 0.4, intel: 6 }, ['受影響地區的船員上船前已採檢。', 'Crew from the affected area were tested before boarding.', '影響地域の乗組員は、乗船前に検査を受けた。']),
      MOD('silent', 'f.ship_silent', { seedMul: 2, intel: -12, twFlag: 'tw.f.ab_distrust' }, ['聲明書寫的是腸胃炎。', 'The declaration said gastroenteritis.', '申告書には、胃腸炎と書かれていた。']),
      MOD('trade', 'f.trade_open', { intel: 8, twFlag: 'tw.f.ab_food_channel' }, ['出口批次資料已主動提供，邊境查驗有的放矢。', 'Export lot data were volunteered, so border inspection knows where to look.', '輸出ロットのデータが進んで提供され、水際検査は的を絞れる。']),
      MOD('denied', 'f.trade_denied', { intel: -8, seedMul: 1.3, twFlag: 'tw.f.ab_food_scare' }, ['冷藏蝦在邊境被驗出，食安恐慌與疫情同時發生。', 'Chilled prawns test positive at the border, and a food scare arrives with the outbreak.', '冷蔵エビから水際で菌が検出され、食の不安と流行が同時に起きる。']),
      MOD('seq', 'f.seq_shared', { intel: 8, twFlag: 'tw.f.ab_test_ready' }, ['序列與藥敏資料公開，治療不會用錯藥。', 'Sequences and susceptibilities are public, so the wrong antibiotic is not used.', '配列と薬剤感受性のデータが公開され、誤った薬が使われることはない。']),
    ],
    variants: [],
  },
});
