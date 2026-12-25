// Vaccines and antivirals: procurement, EUA, allocation, safety communication.
import { E, C } from '../dsl.js';

export const VACCINE_EVENTS = [
  E('contract_wording', '2-5', 'respiratory', { tags: 'vaccine procurement diplomacy', w: 4, by: 't.pop', speaker: 'diplomat' },
    ['新聞稿裡的兩個字', 'Two words in a press release', '発表文の中の一語'],
    ['疫苗合約談到最後一版，數量、價格、交期都定了，雙方連新聞稿都已互相確認。四小時後，原廠來信希望修改稿中的「我國」一詞。你們改了，對方說要重新評估全球供應。再後來，信件不再有人回。外面的人只知道一件事：別的國家在打，我們沒有。',
      'The vaccine contract has reached its final draft. Quantity, price and delivery are settled, and both sides have even approved the press release. Four hours later the manufacturer asks you to change the words "our country." You change them. It then says it must reassess global supply. After that, the emails stop being answered. The public knows only one thing: other countries are vaccinating and we are not.',
      'ワクチン契約は最終版まで進みました。数量、価格、納期が固まり、双方で報道発表文まで確認済みでした。四時間後、メーカーから文中の「我が国」という表現の修正を求められます。修正に応じると、今度は世界全体の供給を再評価すると言われました。その後、メールの返信は途絶えました。外の人々が知っているのは一つだけです。よその国は打っている。私たちは打っていない。'],
    [
      C('civil', ['授權民間企業與基金會代表政府洽購', 'Authorise private firms and a foundation to negotiate for the state', '民間企業と財団に、政府を代表して交渉する権限を与える'], ['承認此路不通，換一扇門敲', 'Admits this road is closed and knocks on another door', 'この道は塞がれたと認め、別の扉をたたきます'], 'pc-3 ly+5 trust+.03 vstock+3000000', { cost: [40, 0], sets: 'civil_procurement', next: 'donated_labels@25' }),
      C('allies', ['向友好國家請求剩餘劑量', 'Ask friendly countries for surplus doses', '友好国に余剰分の提供を求める'], ['欠人情，有時候比簽合約快', 'A debt of gratitude can be faster than a contract', '恩義のほうが、契約より早いこともあります'], 'intl+8 vstock+2400000 trust+.03', { sets: 'friend_doses' }),
      C('tell', ['公開談判受阻經過', 'Tell the public how the talks were blocked', '交渉が阻まれた経緯を公表する'], ['真相大白，合約也永遠死了', 'The truth is out, and the contract is dead for good', '真相は明らかになり、契約は完全に消えます'], 'cred+.02 ly-3 intl-3 info+.03', { sets: 'contract_exposed' }),
    ]),

  E('donated_labels', '3-6', 'respiratory', { tags: 'vaccine', chain: true, by: 't.pop', speaker: 'logistics' },
    ['停機坪上的白色貨櫃', 'White containers on the tarmac', '駐機場の白いコンテナ'],
    ['民間捐贈的第一批疫苗抵台，瓶身標籤是原廠的外文版本，為了搶時間沒有重貼。捐贈企業希望員工優先，宗教團體希望偏鄉優先，網路上則有人說「這一批是別人不要的」。冷鏈紀錄完整，效期還有三個月，離第一針開打還有三十六小時。',
      'The first donated vaccines land. The vials carry foreign-language labels, because relabelling would have cost weeks. The donor company would like its staff to go first, the charity wants remote areas first, and someone online says this batch is one nobody else wanted. The cold-chain log is complete, the doses have three months left, and the first injection is thirty-six hours away.',
      '民間から寄贈された最初のワクチンが到着しました。貼り替えには数週間かかるため、ラベルはメーカーの外国語版のままです。寄贈企業は自社の従業員を、宗教団体は僻地を優先してほしいと望み、ネットには「よそで要らなくなった分だ」と書く人もいます。低温管理の記録は完全で、有効期限はあと三か月。最初の接種まで三十六時間です。'],
    [
      C('order', ['依既定優先順序，公開每一批的檢驗與效期', 'Follow the published order and post test results and expiry for every lot', '既定の優先順位を守り、全ロットの検査結果と期限を公開する'], ['捐贈者或許失望，但會懂', 'Donors may be disappointed and will understand', '寄贈者は落胆するかもしれませんが、理解してくれます'], 'trust+.04 info-.02 cred+.02', { sets: 'order_kept' }),
      C('share', ['提撥一成給捐贈企業的第一線員工', 'Set aside ten per cent for the donor\'s frontline staff', '一割を寄贈企業の現場従業員に充てる'], ['人情與公平之間的一成', 'Ten per cent between gratitude and fairness', '恩義と公平のあいだにある一割です'], 'ly-3 trust-.01 econ+.004'),
      C('rush', ['設大型接種站，七天打完', 'Open mass sites and finish in seven days', '大規模会場を設け、七日で打ち切る'], ['速度本身就是一種療效', 'Speed is itself a kind of efficacy', '速さそのものが、一つの効果です'], 'vrate:1.25 burn+6 local+3 trust+.02', { cost: [12, 0] }),
    ]),

  E('domestic_eua', '3-5', 'respiratory', { tags: 'vaccine regulation', w: 3, by: 't.pop', speaker: 'medical' },
    ['免疫橋接', 'Immunobridging', '免疫ブリッジング'],
    ['國產疫苗二期期中分析完成，安全性良好，中和抗體效價不劣於已上市疫苗。但沒有三期保護力數據。審查委員二十一人，今晚投票。支持者說疫情等不了三期；反對者說標準不能為任何人而改，尤其不能為自己人。門外有兩群抗議者，舉著內容相反的標語。',
      'The interim phase II analysis of a domestic vaccine is in. Safety is good and neutralising antibody titres are non-inferior to a licensed vaccine, but there are no phase III efficacy data. Twenty-one reviewers vote tonight. Supporters say the epidemic cannot wait for phase III. Opponents say standards must not bend for anyone, least of all our own. Outside stand two groups of protesters with opposite signs.',
      '国産ワクチンの第二相中間解析がまとまりました。安全性は良好で、中和抗体価は承認済みワクチンに劣りません。ただし、第三相の有効性データはありません。今夜、二十一人の審査委員が投票します。賛成派は「流行は第三相を待ってくれない」と言い、反対派は「基準は誰のためにも曲げてはならない。身内ならなおさらだ」と言います。外では二つの抗議団体が、正反対のプラカードを掲げています。'],
    [
      C('independent', ['不介入投票，全文公開審查報告與委員意見', 'Stay out of the vote; publish the full review and opinions', '投票に介入せず、審査報告と委員の意見を全文公開する'], ['無論結果如何，程序站得住', 'Whatever the result, the process stands', '結果がどうであれ、手続きは守られます'], 'cred+.04 p(.65){vstock+1500000 ly-2}{trust-.01}', { sets: 'eua_clean' }),
      C('push', ['對外表態支持國產，並承諾率先接種', 'Publicly back it and pledge to take the first dose', '国産支持を表明し、最初に接種すると約束する'], ['鼓舞一半的人，激怒另一半', 'Inspires half the country and enrages the other half', '国の半分を励まし、残り半分を怒らせます'], 'vstock+2500000 cred-.03 ly-6 info+.03 trust+.01', { sets: 'eua_pushed' }),
      C('wait', ['要求完成三期再審', 'Require phase III first', '第三相の完了を条件とする'], ['標準清清楚楚，疫苗遙遙無期', 'The standard is clear; the vaccine is far away', '基準は明確に、ワクチンは遠のきます'], 'cred+.02 trust-.01 alert+.02'),
    ]),

  E('priority_list', '4-5', 'respiratory', { tags: 'vaccine ethics', w: 4, by: 't.pop', speaker: 'medical' },
    ['第一類到第十類', 'Category one to category ten', '第一類から第十類まで'],
    ['首批疫苗只夠百分之二的人。名單上醫護第一，這點沒有爭議；接下來，每一個團體都帶著很好的理由走進你的辦公室：警消、機組員、長照、孕婦、七十五歲以上、教師、菜市場、殯葬、監所。ACIP 的老委員提醒：「順序就是一份誰先活下來的名單，別假裝它是行政作業。」',
      'The first doses cover two per cent of the population. Health workers come first, and no one disputes it. After that every group walks into your office with a good reason: police and firefighters, flight crews, care homes, pregnant women, over-75s, teachers, markets, funeral workers, prisons. An old hand on the advisory committee reminds you: "An order of priority is a list of who gets to live first. Do not pretend it is paperwork."',
      '最初のワクチンは人口の二パーセント分しかありません。医療従事者が一番目であることに異論はありませんが、その先はどの団体も正当な理由を携えてやって来ます。警察・消防、乗務員、介護施設、妊婦、七十五歳以上、教師、市場、葬祭業、刑務所。諮問委員会の古参委員が言いました。「優先順位とは、誰が先に生き延びるかの名簿です。事務手続きのふりをしてはいけません」。'],
    [
      C('risk', ['以重症死亡風險排序：高齡與長照優先', 'Rank by risk of death: the elderly and care homes first', '死亡リスク順とし、高齢者と介護施設を優先する'], ['救最多命，路上看不出來', 'Saves the most lives, invisibly', '最も多くの命を救いますが、街では目に見えません'], 'uptake:60@r trust+.02 seed+6', { sets: 'prio_elderly' }),
      C('spread', ['以傳播風險排序：接觸頻繁的工作者優先', 'Rank by transmission: high-contact workers first', '感染拡大のリスク順とし、接触の多い職種を優先する'], ['曲線變慢，長輩得再等', 'The curve slows; the elders wait', '曲線は緩やかになり、高齢者は待つことになります'], 'vrate:1.1 trust-.01 econ+.006', { sets: 'prio_workers' }),
      C('local', ['授權地方依需要彈性調整', 'Let local governments adjust as they need', '地方の裁量で調整を認める'], ['彈性的另一個名字是特權', 'Another name for flexibility is privilege', '柔軟さの別名は、特権です'], 'local+6 trust-.02', { sets: 'prio_flexible', next: 'vip_shots@10' }),
    ]),

  E('vip_shots', '4-6', 'any', { tags: 'vaccine scandal', chain: true, c: 'TPE NWT TAO TXG', pick: 'random', speaker: 'legal' },
    ['名單上不該出現的人', 'Names that should not be on the list', '名簿にあるはずのない人々'],
    ['{country}一家診所在開放施打前，已為上千名「志工」接種，其中有名人、有董事長、有某些人的家人。接種紀錄上的職業欄整整齊齊寫著：醫事人員。真正的志工在電視前看見名單，一位八十三歲的老先生在排隊時對鏡頭說：「我不怕死，我怕被當傻瓜。」',
      'A clinic in {country} has vaccinated over a thousand "volunteers" before it was open to them: celebrities, company chairs, certain people\'s relatives. The occupation column on every record reads, neatly: medical personnel. The real volunteers see the list on television. An eighty-three-year-old man in the queue tells a camera: "I am not afraid of dying. I am afraid of being taken for a fool."',
      '{country}のある診療所が、対象拡大の前に千人を超える「ボランティア」に接種していました。有名人、企業の会長、ある人々の家族。記録の職業欄には、きれいにそろって「医療従事者」とあります。本物のボランティアたちは、その名簿をテレビで知りました。列に並ぶ八十三歳の男性がカメラに言いました。「死ぬのは怖くない。ばかにされるのが怖いんだ」。'],
    [
      C('open', ['移送檢調，並公開全國接種紀錄稽核結果', 'Refer it to prosecutors and publish a nationwide audit', '検察に送致し、全国の接種記録の監査結果を公表する'], ['會查到不想查到的人', 'It will turn up people you would rather not find', '見つけたくない人まで見つかります'], 'cred+.04 trust+.02 local-5 ly+3 pc-4', { sets: 'vip_exposed' }),
      C('fine', ['依法裁罰診所，到此為止', 'Fine the clinic and leave it there', '診療所を処分し、そこで終える'], ['處罰了一家店，沒處理一種感覺', 'Punishes a clinic, not a feeling', '一つの店を罰しても、わだかまりは残ります'], 'trust-.03 info+.02'),
      C('explain', ['說明「總比浪費掉好」', 'Say it was better than wasting them', '「無駄にするよりはよい」と説明する'], ['老先生也聽見了這句話', 'The old man heard that sentence too', 'あの男性も、その言葉を聞きました'], 'trust-.06 cred-.04 conf-.03', { sets: 'vip_excused' }),
    ]),

  E('ae_panic', '4-5', 'respiratory', { tags: 'vaccine safety infodemic', w: 4, urgent: true, by: 't.pop', speaker: 'medical' },
    ['長輩開打後的第三天', 'Three days after the elderly began', '高齢者接種の三日目'],
    ['開打三天，通報接種後死亡六十七例。電視台在畫面左上角放了一個計數器，隨時更新。流病組拿出背景值：台灣七十五歲以上長者，每天本來就約有三百人過世。數字沒有錯，但有一位女兒打進談話節目，說：「我爸昨天還在澆花。」今早的預約取消率是三成。',
      'Three days in, sixty-seven deaths after vaccination have been reported. A news channel has put a live counter in the corner of the screen. Your epidemiologists bring the background rate: about three hundred people over seventy-five die in Taiwan on any ordinary day. The figure is right. But a daughter has phoned in to a talk show: "My father was watering the plants yesterday." This morning thirty per cent of bookings were cancelled.',
      '接種開始から三日で、接種後の死亡報告は六十七件。あるテレビ局は画面の左上に刻々と増える数字を出しています。疫学班は背景値を示しました。台湾では七十五歳以上の方が、普段から一日におよそ三百人亡くなっています。数字に誤りはありません。しかし、ある娘さんが討論番組に電話をかけてきました。「父は昨日まで、花に水をやっていたんです」。今朝は予約の三割が取り消されました。'],
    [
      C('both', ['先悼念，再說背景值；七日內完成個案審議', 'Grieve first, then explain the background rate; review every case in seven days', 'まず悼み、それから背景値を説明し、七日以内に全例を審議する'], ['順序就是溝通的全部', 'In communication, order is everything', '伝える順番が、すべてです'], 'trust+.03 info-.03 uptake:45@r data+3 burn+4', { cost: [5, 0], sets: 'ae_humane' }),
      C('numbers', ['以圖表說明死亡率並未高於背景值', 'Show charts proving mortality is no higher than expected', '死亡率が背景値を上回らないことを図表で示す'], ['正確，而女兒不是圖表', 'Correct, and the daughter is not a chart', '正確です。けれど、娘さんは図表ではありません'], 'trust-.02 cred+.01 info+.01'),
      C('pause', ['暫停施打一週，全面檢視', 'Pause for a week and review everything', '一週間接種を止め、全面的に検証する'], ['停一週很容易，再開始很難', 'Stopping for a week is easy; starting again is not', '一週間止めるのは簡単です。再開は難しい'], 'vrate:0.7 trust-.03 seed+20 info+.03', { sets: 'ae_paused' }),
    ]),

  E('leftover_doses', '4-5', 'respiratory', { tags: 'vaccine queue', w: 1.5, pick: 'random', by: 't.pop', speaker: 'local' },
    ['殘劑', 'The leftover doses', '余ったワクチン'],
    ['{country}接種站收工前，總會剩下幾劑開瓶六小時內必須用掉的疫苗。診所電話被打爆，年輕人騎車在城裡追著殘劑跑，有護理師被罵「留給自己人」。昨晚有十一劑過了時限被丟掉，照片被拍了下來。',
      'At the end of each day the vaccination site in {country} has a few doses that must be used within six hours of opening. Clinic phones ring without stopping, young people ride scooters across the city chasing leftovers, and nurses are accused of saving them for friends. Last night eleven doses expired and were thrown away. Someone took a photograph.',
      '{country}の接種会場では、毎日の終わりに、開封後六時間以内に使わなければならないワクチンが数回分残ります。診療所の電話は鳴りやまず、若者はバイクで街中を回って残りを探し、看護師は「身内に回している」と責められます。昨夜は十一回分が期限切れで廃棄され、その様子が撮影されました。'],
    [
      C('queue', ['開放線上候補登記，系統隨機通知', 'Open an online standby list with random call-up', 'オンラインの補欠登録を設け、無作為に連絡する'], ['每一劑都有名字，沒有人情', 'Every dose has a name on it, and no favours', 'どの一回分にも名前がつき、情実は入りません'], 'vrate:1.05 trust+.03 data+2', { cost: [3, 0] }),
      C('police', ['優先給警消與校園工作者', 'Give them to police, firefighters and school staff', '警察・消防・学校職員に優先して回す'], ['名單現成，今晚就能用', 'The list exists; it can start tonight', '名簿はすでにあり、今夜から使えます'], 'trust+.01 local+2'),
      C('discard', ['嚴格依對象施打，過期就銷毀', 'Stick strictly to the categories and destroy what expires', '対象者を厳守し、期限切れは廃棄する'], ['規則無瑕，照片很難看', 'Flawless rules and an ugly photograph', '規則は完璧で、写真は最悪です'], 'trust-.03 cred-.01'),
    ]),

  E('elder_hesitancy', '4-6', 'respiratory', { tags: 'vaccine equity', w: 3, c: 'YUN CYQ PIF NAN CHA TNN HUA TTT', pick: 'random', speaker: 'local' },
    ['七十五歲以上的四成', 'Forty per cent of the over-75s', '七十五歳以上の四割'],
    ['{country}七十五歲以上長者仍有四成一劑都沒打。理由寫在訪視表上：「行動不便」「兒子說等別的牌子」「我這個歲數，免了」。公衛護理師騎機車一天只能跑九戶，路最遠的那戶要一個小時。流行正在往南走，預估三週後抵達。',
      'In {country} forty per cent of people over seventy-five have not had a single dose. The reasons are on the visit forms: "hard to get about," "my son says wait for the other brand," "at my age, don\'t bother." A public health nurse on a scooter can reach nine homes a day; the farthest is an hour away. The epidemic is moving south, and is expected in three weeks.',
      '{country}では、七十五歳以上の四割がまだ一度も接種していません。理由は訪問票に書かれています。「足が悪い」「息子が別のメーカーを待てと言う」「この年だから、もういい」。バイクで回る保健師が訪問できるのは一日九軒、最も遠い家までは一時間かかります。流行は南下しており、到達は三週間後と見込まれます。'],
    [
      C('door', ['到宅接種，請熟識的村里長與醫師陪同', 'Vaccinate at home, with a village chief and doctor they know', '顔なじみの村里長と医師が同行し、自宅で接種する'], ['一天九戶，一戶一戶', 'Nine homes a day, one at a time', '一日九軒、一軒ずつ'], 'uptake:60@t trust+.04@t burn+6 local+4', { cost: [14, 0], sets: 'door_to_door' }),
      C('gift', ['發放五百元禮券', 'Offer NT$500 vouchers', '五百元の商品券を配る'], ['很有效，也有人覺得被看輕', 'Works well, and some feel cheapened', 'よく効きますが、軽んじられたと感じる人もいます'], 'uptake:40@r vrate:1.08 trust-.005', { cost: [16, 0], sets: 'gift_vouchers' }),
      C('pass', ['推動疫苗通行證', 'Introduce a vaccine pass', 'ワクチン接種証明の提示を求める'], ['公園裡下棋不需要通行證', 'No one needs a pass to play chess in the park', '公園の将棋に、証明書は要りません'], 'uptake:30@r priv+6 trust-.02 ly-3', { cost: [0, 5] }),
      C('respect', ['尊重個人意願，加強宣導', 'Respect individual choice and keep advising', '本人の意思を尊重し、啓発を続ける'], ['海報貼在他們走不到的地方', 'The posters hang where they cannot walk to', 'ポスターは、彼らが歩いて行けない場所に貼られます'], 'trust+.005 seed+8'),
    ]),

  E('child_vaccine', '4-6', 'respiratory', { tags: 'vaccine school communication', w: 2, by: 't.pop', speaker: 'medical' },
    ['家長同意書', 'The consent form', '保護者の同意書'],
    ['校園接種同意書今天發下去，家長群組一夜沒睡。有人整理論文，有人傳來來源不明的錄音，也有人只問：「老師，你自己的孩子會打嗎？」兒童重症很少，但不是零；心肌炎更少，也不是零。你被要求在一張 A4 紙上，把這兩個「不是零」說清楚。',
      'School vaccination consent forms go home today, and the parents\' chat groups have been up all night. Some compile papers, some forward a recording of unknown origin, and some ask only: "Teacher, will your own child have it?" Severe illness in children is rare but not zero. Myocarditis is rarer, and not zero either. You are asked to explain these two "not zeros" on one sheet of A4.',
      '学校での接種同意書が今日配られ、保護者のグループは一晩中眠りませんでした。論文をまとめる人、出所不明の音声を転送する人、そしてただ一言「先生、ご自分のお子さんには打ちますか」と尋ねる人。子どもの重症化はまれですが、ゼロではありません。心筋炎はさらにまれで、これもゼロではありません。この二つの「ゼロではない」を、A4一枚で説明しなければなりません。'],
    [
      C('honest', ['並列風險與效益，開設家長問答夜', 'Set risks beside benefits and hold a parents\' question night', 'リスクと利益を並べて示し、保護者の質問会を夜に開く'], ['願意回答到最後一題的人，最有說服力', 'The one who stays for the last question persuades most', '最後の質問まで残る人が、最も信頼されます'], 'trust+.04 uptake:45@r burn+3 info-.03', { sets: 'parents_night' }),
      C('school', ['統一校園施打，不願者另行登記', 'Vaccinate at school by default, with opt-out', '学校での一斉接種を基本とし、希望しない人は別途申告する'], ['涵蓋率高，不同意的孩子會被看見', 'High coverage; the child who opts out is noticed', '接種率は上がりますが、受けない子は目立ちます'], 'vrate:1.12 priv+3 trust-.005'),
      C('clinic', ['僅提供診所施打', 'Offer it only at clinics', '診療所でのみ接種する'], ['沒有爭議，也沒有涵蓋率', 'No controversy, no coverage', '議論はなく、接種率も上がりません'], 'trust+.005 seed+15'),
    ]),

  E('flu_shortage', '0-7', 'any', { tags: 'vaccine influenza', fest: 'fluvax', w: 2.5, by: 't.pop', speaker: 'logistics' },
    ['秋天的排隊', 'The autumn queue', '秋の行列'],
    ['公費流感疫苗開打第五天，往年要三個月才打完的量，今年用掉一半。大家怕流感和另一種病混在一起。學生的份、長者的份、五十歲以上的份正在互相調撥。自費診所喊到一劑兩千元。有學校打電話來問：明天說好的那一車，還來不來？',
      'Five days into the publicly funded influenza campaign, half the usual three-month supply is gone. People fear catching flu on top of the other disease. Doses for pupils, for the elderly and for the over-fifties are being shuffled back and forth. Private clinics ask NT$2,000 a shot. A school calls: is tomorrow\'s delivery still coming?',
      '公費のインフルエンザワクチン接種が始まって五日目、例年なら三か月かけて使う量の半分がなくなりました。もう一つの病気と同時にかかることを、誰もが恐れています。児童・生徒用、高齢者用、五十歳以上用の分をやりくりしている状態です。自費の診療所では一回二千元の値がつきました。ある学校から電話です。「明日届くはずの分は、本当に来ますか」。'],
    [
      C('elder', ['暫緩五十至六十四歲，確保長者與幼兒', 'Pause the 50–64s to protect the elderly and infants', '五十〜六十四歳を一時停止し、高齢者と幼児の分を確保する'], ['會有五百萬人不太高興', 'Several million people will be displeased', '数百万人が不満を抱くでしょう'], 'trust-.01 cred+.02 supply+3', { sets: 'flu_staged' }),
      C('school', ['優先完成校園集中施打', 'Finish the school programme first', '学校での集団接種を優先して終える'], ['孩子是流感的引擎', 'Children are the engine of influenza', '子どもはインフルエンザ流行の原動力です'], 'trust+.01 seed+2 local+2'),
      C('buy', ['加價緊急追加採購', 'Pay extra for an emergency order', '割高でも緊急に追加調達する'], ['貨在十二月到，流行也在十二月到', 'It arrives in December, and so does the flu', '届くのは十二月。流行も十二月です'], 'p(.6){supply+8 trust+.02}{supply+1 cred-.02}', { cost: [16, 0] }),
    ]),

  E('expiring_stock', '5-7', 'respiratory', { tags: 'vaccine waste', w: 2, speaker: 'logistics' },
    ['倉庫裡的倒數', 'A countdown in the warehouse', '倉庫の中の秒読み'],
    ['一年前全國吵著要疫苗，如今冷藏庫裡有數百萬劑將在八週內到期。審計單位來函詢問採購數量的依據；友邦願意接收，但運抵時只剩五週效期。倉管人員每天早上更新白板上的數字，那塊板子沒有人願意拍照。',
      'A year ago the whole country was shouting for vaccine. Now millions of doses in cold storage will expire within eight weeks. Auditors have written to ask how the quantities were decided. A diplomatic ally would take some, but only five weeks would be left on arrival. Every morning a warehouse worker updates the number on a whiteboard that nobody wants photographed.',
      '一年前、国中がワクチンを求めて声を上げていました。今、冷蔵庫の数百万回分が八週間以内に期限を迎えます。会計監査からは調達数量の根拠を問う文書が届きました。友好国は受け入れる意向ですが、到着時の残り期間は五週間です。倉庫の担当者が毎朝書き換えるホワイトボードの数字は、誰も写真に撮らせたがりません。'],
    [
      C('admit', ['公布報廢量，說明「寧可多買」的決策依據', 'Publish the wastage and explain why you chose to overbuy', '廃棄量を公表し、「多めに買う」と判断した根拠を説明する'], ['保險沒用到，不代表買錯', 'Unused insurance was not a mistake', '使わなかった保険は、誤りではありません'], 'cred+.03 ly-2 trust+.01', { sets: 'waste_admitted' }),
      C('donate', ['由專機儘速援贈', 'Fly them out as aid at once', '専用機で直ちに提供する'], ['五週，剛好夠一個小國', 'Five weeks is just enough for a small country', '五週間あれば、小さな国には足ります'], 'intl+9', { cost: [8, 2] }),
      C('drive', ['開放第四劑並設夜市接種車', 'Open a further booster with vans at the night markets', '追加接種を広げ、夜市に接種車を出す'], ['打一針，送一份鹽酥雞', 'One jab, one bag of popcorn chicken', '一回打てば、台湾唐揚げを一袋'], 'vrate:1.1 trust+.02 local+2', { cost: [7, 0], sets: 'night_market_van' }),
      C('hide', ['列為機密，內部處理', 'Classify it and deal with it internally', '機密扱いとし、内部で処理する'], ['白板終究會有人拍', 'Someone will photograph that whiteboard', 'あのホワイトボードは、いずれ誰かが撮ります'], 'p(.7){cred-.07 ly-8 trust-.03}{ly-1}'),
    ]),

  E('vicp_letter', '5-7', 'respiratory', { tags: 'vaccine justice', w: 1.5, speaker: 'legal' },
    ['「無法確定」四個字', 'The words "indeterminate"', '「判定不能」という四文字'],
    ['預防接種受害救濟審議小組今天審了三十七件，十九件的結論是「無法確定」。一位先生收到公文，他的太太在接種後二十天中風。公文有三頁，沒有任何一句「很遺憾」。他把信寄回來，在空白處寫著：「請告訴我，她是為大家打的嗎？」',
      'The vaccine injury compensation panel reviewed thirty-seven claims today; nineteen were ruled "indeterminate." A man has received his letter. His wife had a stroke twenty days after her injection. The letter is three pages long and nowhere says "we are sorry." He has posted it back with a line written in the margin: "Please tell me. Did she take it for everyone?"',
      '予防接種被害救済の審議会は今日三十七件を審査し、十九件を「判定不能」としました。ある男性に通知が届きました。妻は接種の二十日後に脳卒中で倒れました。通知は三ページありますが、「お悔やみ」の一言もありません。男性は余白に一行書いて送り返してきました。「教えてください。妻は、みんなのために打ったのですか」。'],
    [
      C('reform', ['放寬舉證並加速審議，公文改由人來寫', 'Ease the burden of proof, speed up reviews, have humans write the letters', '立証の負担を軽くし審議を早め、通知は人の言葉で書く'], ['群體免疫的帳單，應該由群體來付', 'The bill for herd immunity belongs to the herd', '集団免疫の代価は、集団が払うべきものです'], 'trust+.03 ly+3 cred+.02', { cost: [18, 3], sets: 'vicp_reform' }),
      C('call', ['親自打電話給他', 'Call him yourself', '自ら電話をかける'], ['你準備了稿子，後來沒有用到', 'You prepare notes, and never use them', '原稿は用意しました。結局、使いませんでした'], 'trust+.01 burn+1 conf+.01'),
      C('keep', ['維持科學判定標準', 'Maintain the scientific standard', '科学的な判定基準を維持する'], ['科學沒有說不能道歉', 'Science never said you could not say sorry', '謝ってはいけないと、科学は言っていません'], 'trust-.02 ly-2'),
    ]),
];
