// Supplies, festivals, everyday life, community clusters.
import { E, C } from '../dsl.js';

export const COMMUNITY_EVENTS = [
  E('mask_rush', '0-2', 'respiratory', { tags: 'supplies', w: 3, by: 't.pop', speaker: 'logistics' },
    ['藥妝店門口的隊伍', 'The line outside the pharmacy', 'ドラッグストアの行列'],
    ['清晨五點，超商店員剛拆箱，口罩三分鐘內就賣光。網路賣家把五十片喊到兩千元，醫院的庫存只夠用兩週。國內每日產量不到兩百萬片，而全國有兩千三百萬張臉。經濟部、財政部與地方政府都在線上，等你決定口罩算是商品，還是戰備物資。',
      'At five in the morning a convenience store clerk opens a box of masks, and three minutes later they are gone. Online sellers want NT$2,000 for fifty, while hospitals have two weeks of stock. Domestic output is under two million a day for a country of twenty-three million faces. Economic affairs, finance and local governments are on the line, waiting for you to decide whether a mask is merchandise or materiel.',
      '午前五時、コンビニの店員が箱を開けると、マスクは三分で売り切れました。ネットでは五十枚が二千元で出品され、病院の在庫は二週間分しかありません。国内の生産は一日二百万枚足らず、対して人口は二千三百万人です。経済部、財政部、各自治体が、マスクを商品とみなすのか戦略物資とみなすのか、あなたの判断を待っています。'],
    [
      C('requisition', ['全面徵用，禁止出口，醫護優先', 'Requisition output, ban exports, supply health workers first', '全量を徴用し輸出を禁止、医療従事者を優先する'], ['強力而明確，補償金額之後有得吵', 'Strong and clear; compensation will be argued over later', '強力で明確ですが、補償額は後で争いになります'], 'supply+14 hcw+.02 trust+.02 intl-3', { cost: [24, 6], sets: 'mask_requisition', next: 'mask_name_system@5' }),
      C('price', ['限價限量，由通路自行販售', 'Cap prices and quantities and leave sales to retailers', '価格と数量を制限し、販売は小売に任せる'], ['介入最少，排隊最長', 'Least intervention, longest queues', '介入は最小、行列は最長になります'], 'supply+4 trust-.03 info+.03', { next: 'mask_name_system@9' }),
      C('calm', ['宣導「健康的人不需要戴口罩」', 'Tell the public that healthy people need no mask', '「健康な人にマスクは不要」と呼びかける'], ['把庫存留給醫院，但這句話會跟著你很久', 'Saves stock for hospitals, and the sentence will follow you', '在庫は病院に回せますが、この一言は長くつきまといます'], 'supply+7 cred-.04 trust-.02', { sets: 'said_no_mask' }),
    ]),

  E('mask_name_system', '0-3', 'respiratory', { tags: 'supplies digital', chain: true, by: 't.pop', speaker: 'digital' },
    ['實名制上線前夜', 'The night before name-based rationing', '実名制開始の前夜'],
    ['六千多家健保特約藥局明早將依身分證尾數分流販售口罩。系統壓力測試失敗兩次；民間工程師主動把庫存做成即時地圖，一小時內被點擊了上百萬次。藥師公會來電：「我們願意做，但不要讓我們又包裝、又挨罵。」現在是晚上十一點四十分。',
      'Tomorrow morning more than six thousand contracted pharmacies will sell masks by the last digit of the ID number. The system has failed two load tests. Volunteer engineers have turned stock data into a live map that drew a million clicks in an hour. The pharmacists\' association calls: "We will do it, but do not leave us to do the packing and take the abuse as well." It is 11:40 p.m.',
      '明朝から、六千を超える保険薬局が身分証番号の末尾に応じてマスクを販売します。負荷試験は二度失敗しました。一方、有志の技術者が在庫を示すリアルタイム地図を作り、一時間で百万回以上のアクセスを集めています。薬剤師会からは「引き受けます。ただ、袋詰めも罵声も全部こちらに、というのはやめてください」と電話がありました。時刻は午後十一時四十分です。'],
    [
      C('open_data', ['開放庫存資料給民間，派替代役支援包裝', 'Open the stock data and send service conscripts to help pack', '在庫データを公開し、代替役を袋詰めの応援に出す'], ['讓社會一起把系統撐起來', 'Lets society hold the system up with you', '社会全体で仕組みを支えます'], 'supply+8 trust+.04 data+3 cred+.02', { cost: [6, 0], sets: 'open_data' }),
      C('delay', ['延後三天，把系統修好', 'Delay three days and fix the system', '三日延期してシステムを直す'], ['工程師感謝你，排隊的人不會', 'Engineers will thank you; the people in line will not', '技術者は感謝しますが、並ぶ人はそうはいきません'], 'supply+6 trust-.03 info+.02'),
      C('go', ['照原計畫上線', 'Launch as planned', '予定どおり開始する'], ['有一半的機率是災難，另一半是傳奇', 'Half a chance of disaster, half a chance of legend', '半分の確率で惨事、半分の確率で語り草になります'], 'supply+7 p(.5){trust-.04 local-4 burn+3}{trust+.03 cred+.03}'),
    ]),

  E('mask_team', '0-3', 'respiratory', { tags: 'supplies industry', c: 'TAO CHA TNN NWT', speaker: 'economy' },
    ['口罩國家隊', 'The national mask team', 'マスク国家チーム'],
    ['工具機公會的老師傅放下訂單，要在四十天內替國家組出六十條口罩生產線。零件散在十幾家工廠，熔噴不織布則掐在上游手裡。國軍已經進廠幫忙裝箱。有人提議把第一批成品送給友好國家，也有人說，家裡的老人還買不到。',
      'Veteran machinists from the machine-tool association set aside their own orders to assemble sixty mask lines in forty days. Parts are scattered across a dozen factories, and melt-blown fabric is held up upstream. Soldiers are already packing boxes on the shop floor. Some propose sending the first batch to friendly countries; others say their grandparents still cannot buy any.',
      '工作機械組合の熟練工たちが自社の注文を脇に置き、四十日で六十本のマスク生産ラインを組み上げようとしています。部品は十数社に散らばり、メルトブロー不織布は川上で滞っています。軍の兵士も工場で箱詰めを手伝っています。最初の製品を友好国に送ろうという声もあれば、家の年寄りがまだ買えないという声もあります。'],
    [
      C('build', ['全額投資設備，產能歸國家調度', 'Fund the lines fully and let the state direct output', '設備に全額投資し、生産は国が差配する'], ['四十天後，我們就不必再求人', 'In forty days we will not have to beg', '四十日後には、誰にも頼らずに済みます'], 'supply+20 econ+.004 conf+.02', { cost: [30, 3], sets: 'mask_team' }),
      C('share', ['擴產並承諾固定比例援外', 'Expand and pledge a share for other countries', '増産し、一定割合の対外支援を約束する'], ['世界會記得，國內要多解釋', 'The world remembers; home needs explaining', '世界は忘れませんが、国内には説明が必要です'], 'supply+12 intl+10 trust-.01', { cost: [30, 4], sets: 'mask_diplomacy' }),
      C('import', ['改向國外大量採購', 'Buy in bulk abroad', '海外から大量に調達する'], ['便宜，前提是別國不搶', 'Cheaper, if no one else is buying', '安く済みますが、争奪がなければの話です'], 'funds-14 p(.45){supply+12}{supply-4 cred-.03}'),
    ]),

  E('mask_fraud', '1-5', 'respiratory contact', { tags: 'supplies integrity', c: 'NWT TAO CHA', w: .8, speaker: 'legal' },
    ['混進國家隊的進口貨', 'Imports in national-team boxes', '国産に紛れた輸入品'],
    ['藥師發現實名制口罩的鋼印模糊，觸感粗糙。追查後證實，某家徵用廠商以非醫用的進口口罩混充國產交貨，數量超過百萬片，其中一部分可能已經送進醫院。檢調準備搜索，消息今晚就會見報。',
      'A pharmacist notices that some rationed masks have a blurred stamp and a coarse feel. The trail shows that one requisitioned manufacturer passed off imported non-medical masks as domestic product, over a million of them, and some may have reached hospitals. Prosecutors are preparing a search, and the story will break tonight.',
      '薬剤師が、実名制で販売されたマスクの刻印がぼやけ、手触りも粗いことに気づきました。調べた結果、徴用業者の一社が医療用ではない輸入マスクを国産と偽って百万枚以上納入しており、一部は病院に届いた可能性があります。検察が捜索を準備しており、今夜にも報道されます。'],
    [
      C('recall', ['搶先公布，全面回收可疑批號並提供換貨', 'Announce first, recall every suspect batch, offer exchanges', '先に公表し、疑わしいロットを全て回収・交換する'], ['一次痛完', 'Take the pain once', '痛みは一度で済ませます'], 'cred+.03 supply-6 trust+.01', { cost: [7, 0] }),
      C('hospital', ['先換醫院，民眾部分等檢驗結果', 'Replace hospital stock first; wait for tests on the rest', '病院分を先に交換し、市民分は検査結果を待つ'], ['優先順序正確，說明很難', 'Right priorities, hard explanation', '優先順位は正しくても、説明は難しくなります'], 'supply-3 hcw+.01 trust-.02'),
      C('blame', ['交給司法，指揮中心不評論', 'Leave it to the courts without comment', '司法に委ね、指揮センターはコメントしない'], ['程序正確的沉默', 'Procedurally correct silence', '手続き上は正しい沈黙です'], 'cred-.05 info+.04 ly-4'),
    ]),

  E('toilet_paper', '0-4', 'respiratory enteric', { tags: 'infodemic supplies', w: .9, by: 't.pop', speaker: 'comms' },
    ['衛生紙之亂', 'The toilet paper panic', 'トイレットペーパー騒動'],
    ['一則訊息在家族群組瘋傳：「做口罩的原料跟衛生紙一樣，快去買！」三小時後，全國賣場的衛生紙貨架清空，連泡麵也遭殃。其實兩者原料完全不同，國內庫存也足夠。經濟部的梗圖小編舉手：給我二十分鐘。',
      'A message races through family chat groups: "Masks use the same raw material as toilet paper. Go buy some now!" Within three hours the shelves are bare nationwide, and instant noodles are going too. In fact the materials are unrelated, and domestic stocks are ample. The ministry\'s meme editor raises a hand: give me twenty minutes.',
      '「マスクの原料はトイレットペーパーと同じ。早く買って！」というメッセージが、家族のグループチャットで一気に広まりました。三時間後には全国の売り場の棚が空になり、即席麺まで消え始めています。実際には原料はまったく別で、国内の在庫も十分です。経済部の画像担当者が手を挙げました。「二十分ください」。'],
    [
      C('meme', ['放手讓小編出圖：「咱們只有一粒卡臣」', 'Let the editor post: "We each have only one bum"', '担当者に任せる：「お尻は一人に一つだけ」'], ['用幽默跑贏謠言', 'Outrun the rumour with humour', 'ユーモアで噂を追い抜きます'], 'info-.06 trust+.02 cred+.01', { sets: 'humor_over_rumor' }),
      C('restock', ['請通路連夜補貨並直播倉庫庫存', 'Ask retailers to restock overnight and livestream the warehouse', '小売に夜通し補充を頼み、倉庫を生中継する'], ['眼見為憑', 'Seeing is believing', '百聞は一見にしかず、です'], 'info-.04 supply+2', { cost: [2, 0] }),
      C('police', ['依法偵辦造謠者', 'Prosecute the rumour-mongers', 'デマの発信者を法に基づき捜査する'], ['抓到的是一位轉傳訊息的阿嬤', 'The person you catch is a grandmother who forwarded it', '捕まるのは、転送しただけのおばあさんです'], 'info-.02 trust-.03 priv+3'),
    ]),

  E('lny_exodus', '1-5', 'respiratory enteric contact', { tags: 'festival mobility', fest: 'lny', w: 5, by: 't.pop', speaker: 'epi' },
    ['春節返鄉', 'Going home for New Year', '春節の帰省'],
    ['除夕前三天，台鐵與高鐵已售出逾三百萬張車票。模型顯示，若不介入，春節後兩週各縣市的群聚將同步出現。但圍爐是一年一次，許多長輩等的就是這一晚。有里長傳話：「你可以叫我們戴口罩，不要叫我們不要回家。」',
      'Three days before New Year\'s Eve, over three million rail tickets are already sold. The model shows that without intervention, clusters will appear in every county at once two weeks after the holiday. But the reunion dinner comes once a year, and many elders wait for that single night. A neighbourhood chief passes on a message: "You can tell us to wear masks. Do not tell us not to go home."',
      '大晦日の三日前、鉄道の切符はすでに三百万枚以上売れています。モデルによれば、対策をとらない場合、休暇の二週間後に全国で同時にクラスターが発生します。しかし一家団らんの食卓は年に一度きりで、その夜だけを待つ高齢者も大勢います。ある里長から「マスクをしろと言うのはいい。帰るなとは言わないでくれ」と伝言が届きました。'],
    [
      C('safe', ['不禁返鄉：禁站票、車廂禁食、廣設快篩', 'Allow travel: no standing tickets, no eating on board, tests everywhere', '帰省は認める：立ち席と車内飲食を禁止し、検査を拡充する'], ['守住團圓，也守住八成', 'Keeps the reunion, and most of the line', '団らんを守り、防御も八割方は守れます'], 'npi:masks:3:21 trust+.03 seed+18 burn+3', { cost: [14, 0] }),
      C('stay', ['呼籲視訊拜年，公費補貼退票', 'Urge video greetings and refund tickets', 'オンラインでの挨拶を呼びかけ、払い戻しを補助する'], ['冷清的年，溫和的曲線', 'A quiet New Year and a gentle curve', '寂しい正月と、緩やかな曲線になります'], 'npi:gatherings:2:21 trust-.02 fat+.05 econ-.015', { cost: [18, 4] }),
      C('normal', ['一切照舊，節後再加強監測', 'Carry on as normal and step up surveillance afterwards', '例年どおりとし、休暇後に監視を強める'], ['今晚沒有人恨你', 'Nobody hates you tonight', '今夜は誰にも恨まれません'], 'seed+70 seed+30@r econ+.01', { sets: 'lny_open' }),
    ]),

  E('qingming', '1-5', 'respiratory enteric', { tags: 'festival mobility', fest: 'qingming', w: 4, c: 'PIF HUA TTT NAN', pick: 'random', speaker: 'epi' },
    ['清明連假的人潮', 'The holiday crowds', '清明節連休の人出'],
    ['連假第一天，{country}的老街擠得水洩不通，照片在一小時內登上所有新聞。離這裡最近、有負壓病房的醫院，車程要一個多小時。國家警報已經準備好，可以在今天下午對各大景區同步發送。觀光業者懇求：「這是我們今年第一個有客人的週末。」',
      'On the first day of the long weekend, the old street in {country} is packed solid, and within an hour the photographs are on every news channel. The nearest hospital with negative-pressure rooms is over an hour away by road. A national alert is ready to go to every tourist area this afternoon. Local businesses plead: "This is our first weekend with customers all year."',
      '連休初日、{country}の旧市街は身動きが取れないほど混雑し、その写真は一時間もたたずに全てのニュースで流れました。陰圧室のある最寄りの病院までは車で一時間以上かかります。午後には各観光地へ一斉に緊急警報を送れる準備ができています。観光業者は「今年初めて客の来た週末なんです」と訴えています。'],
    [
      C('alert', ['發送國家警報，熱門景點即時總量管制', 'Send the alert and cap visitor numbers', '緊急警報を送り、観光地の入場を制限する'], ['人潮退得很快，臉色也變得很快', 'Crowds thin fast, and so do smiles', '人波はすぐ引き、笑顔も消えます'], 'npi:gatherings:2:10 alert+.08 econ-.01 local-3', { sets: 'national_alert' }),
      C('distance', ['現場人員引導分流並全面戴口罩', 'Staff on site to disperse crowds and enforce masks', '現場職員が誘導して分散させ、マスク着用を徹底する'], ['折衷方案，辛苦的是警察與店家', 'A compromise borne by police and shopkeepers', '折衷案ですが、苦労するのは警察と店主です'], 'npi:masks:2:14 seed+10 burn+3'),
      C('ignore', ['戶外風險低，不另做處理', 'Outdoor risk is low; do nothing more', '屋外のリスクは低いとして追加対応をしない'], ['科學上大致說得通', 'Scientifically, mostly defensible', '科学的には、おおむね筋が通ります'], 'seed+24 econ+.01 cred-.01'),
    ]),

  E('mazu', '0-5', 'respiratory enteric contact', { tags: 'festival religion gathering', c: 'TXG MIA CHA YUN CYQ', fest: 'mazu', w: 6, by: 't.pop', speaker: 'local' },
    ['媽祖要不要出門', 'Should Mazu set out?', '媽祖は出立するのか'],
    ['九天八夜，三百多公里，上百萬名信徒，這是台灣春天最長的一條人龍。廟方董事會說，要擲筊請示媽祖；公衛學者連署要求停辦；沿途縣市首長沒有一位願意先開口。一位跟了三十年的老香客說：「媽祖救苦救難，不會怪我們今年待在家，只怕是你們先怪我們。」',
      'Nine days, eight nights, over three hundred kilometres and a million followers: this is the longest human procession of Taiwan\'s spring. The temple board says it will ask Mazu by casting divination blocks. Public health scholars have signed a petition to cancel, and not one mayor or magistrate along the route will speak first. A pilgrim of thirty years tells you: "Mazu relieves suffering. She will not blame us for staying home. We are more afraid that you will."',
      '九日八夜、三百キロ余り、百万人の信徒。台湾の春で最も長い人の列です。廟の理事会は神杯を投げて媽祖の意向を伺うといい、公衆衛生の研究者は中止を求める署名を集め、沿道の首長は誰も先に口を開こうとしません。三十年歩き続けた信徒が言いました。「媽祖様は苦しむ人を救う神様です。今年は家にいても怒りません。怒るのは、あなた方のほうでしょう」。'],
    [
      C('talk', ['親赴廟方溝通，請其自行宣布延期', 'Visit the temple in person and ask it to announce a postponement', '自ら廟を訪ね、廟から延期を発表してもらう'], ['給神明台階，也給人台階', 'Leaves dignity for the goddess and for the people', '神にも人にも、面目を残します'], 'trust+.04 local+5 econ-.006', { cost: [0, 8], sets: 'mazu_postponed', next: 'mazu_return@60' }),
      C('ban', ['依傳染病防治法公告禁止', 'Prohibit it under the Communicable Disease Control Act', '伝染病防治法に基づき禁止を公告する'], ['法律站在你這邊，香火不在', 'The law is with you; the incense is not', '法律は味方ですが、信仰の火は味方しません'], 'npi:gatherings:3:28 trust-.04@r local-6 cred+.02', { sets: 'mazu_banned' }),
      C('small', ['神轎車隊遶境，信徒線上隨行', 'The palanquin travels by motorcade; followers join online', '神輿を車列で巡らせ、信徒はオンラインで参加する'], ['每個路口還是會有人跪著等', 'People will still kneel at every crossroads', 'それでも、辻々にひざまずいて待つ人がいます'], 'seed+22@r trust+.02 burn+3'),
      C('go', ['尊重信仰，如期舉行', 'Respect the faith and let it proceed', '信仰を尊重し、予定どおり行う'], ['百萬人同行，病毒也同行', 'A million walk together, and so does the virus', '百万人が歩けば、ウイルスも共に歩きます'], 'seed+90 seed+45@r trust+.02 econ+.008', { sets: 'mazu_full' }),
    ]),

  E('mazu_return', '2-7', 'any', { tags: 'festival religion', chain: true, c: 'TXG MIA CHA YUN CYQ', speaker: 'local' },
    ['延後的起駕', 'The postponed departure', '延期された出立'],
    ['疫情趨緩，廟方遵守承諾等了兩個月，如今再度來電：能不能走？陣頭已經練習，沿途人家備好了點心桌。數字確實好看，但監測有七到十天的落差。你答應過會給他們一個日子。',
      'The epidemic is easing. The temple kept its word and waited two months, and now it calls again: may we go? The troupes have rehearsed and households along the route have set out tables of food. The numbers do look good, though surveillance lags by seven to ten days. You promised them a date.',
      '流行は落ち着いてきました。廟は約束を守って二か月待ち、再び電話をかけてきました。「もう出立してもよいでしょうか」。芸能の一座は稽古を重ね、沿道の家々は接待の支度を整えています。数字は確かに良好ですが、監視には七日から十日の遅れがあります。あなたは、日取りを示すと約束していました。'],
    [
      C('yes', ['核准，縮小規模並全程實聯制', 'Approve a smaller procession with contact registration', '規模を縮小し、連絡先登録を条件に認める'], ['守信用，是最便宜的信任', 'Keeping a promise is the cheapest trust there is', '約束を守ることは、最も安上がりな信頼です'], 'trust+.05 local+5 seed+9 econ+.005', { sets: 'mazu_kept_word' }),
      C('wait', ['再等一個月', 'Ask for one more month', 'もう一か月待ってもらう'], ['謹慎，但人家也會老', 'Prudent, but people are growing older', '慎重ですが、待つ人も年を取ります'], 'trust-.03 local-4 fat+.03'),
    ]),

  E('king_boat', '1-5', 'respiratory enteric', { tags: 'festival religion gathering', c: 'PIF', months: [9, 11], w: 3, speaker: 'local' },
    ['三年一科的王船', 'The King Boat, once in three years', '三年に一度の王船'],
    ['東港的木匠花了一年，才把這艘王船造好。送王那夜，數萬人會聚在沙灘上，看著船與瘟疫一起燒向天際。這是一場起源於驅逐瘟神的儀式，如今瘟疫真的來了，人們反而不能靠近。大總理問你：「不燒，怎麼送走？」',
      'The carpenters of Donggang spent a year building this King Boat. On the final night, tens of thousands gather on the beach to watch the ship burn, carrying pestilence away with it. The rite began as a way to drive out plague. Now that plague has truly come, the people may not draw near. The chief organiser asks you: "If we do not burn it, how do we send it away?"',
      '東港の大工たちは、一年をかけてこの王船を造り上げました。送りの夜には数万人が浜に集まり、船が疫病とともに燃え上がるのを見届けます。疫病神を送り出すために始まった儀式なのに、本当に疫病が来た今、人々は近づくことができません。総代があなたに尋ねました。「燃やさずに、どうやって送り出すのですか」。'],
    [
      C('closed', ['閉門祭典，全程直播，只留轎班與道士', 'Hold it closed and broadcast it, with only bearers and priests', '関係者のみで執り行い、全編を中継する'], ['火光從螢幕裡照出來', 'Firelight, through a screen', '炎の光は画面越しに届きます'], 'trust+.03 local+4 econ-.01@t', { cost: [2, 3] }),
      C('allow', ['開放，但分區管制人數', 'Open it with zoned crowd limits', '区域ごとに人数を制限して開放する'], ['沙灘很大，風也很大', 'The beach is wide, and so is the wind', '浜は広く、風も強く吹きます'], 'seed+28 trust+.02 econ+.01@t'),
      C('postpone', ['要求延到明年', 'Ask for a one-year delay', '来年への延期を求める'], ['神明的行事曆不歸行政院管', "The gods' calendar does not answer to the Cabinet", '神々の暦は行政院の管轄外です'], 'trust-.04@t local-6'),
    ]),

  E('bbq_moon', '2-5', 'respiratory enteric', { tags: 'festival gathering', fest: 'midautumn', w: 4, by: 't.pop', speaker: 'comms' },
    ['中秋烤肉', 'Moon Festival barbecues', '中秋節のバーベキュー'],
    ['賣場的木炭和甜不辣已經堆到天花板。各縣市規定不一：有的禁止河濱烤肉，有的騎樓也不行，有的只說「請自律」。民眾打 1922 詢問：在自家頂樓、跟對面鄰居隔一條巷子一起烤，算不算群聚？',
      'Charcoal and fishcake are stacked to the ceiling in the supermarkets. Every county has its own rule: some ban riverside barbecues, some ban arcades too, and some merely ask for self-restraint. A caller to the 1922 hotline asks: if I grill on my own rooftop while the neighbours across the lane grill on theirs, is that a gathering?',
      '売り場には木炭と練り物が天井まで積み上がっています。規制は自治体ごとにまちまちで、河川敷を禁じるところ、軒先も禁じるところ、「自粛を」と言うだけのところもあります。1922には「自宅の屋上で焼きながら、路地向かいの隣人と一緒に楽しむのは集会に当たりますか」という問い合わせが来ています。'],
    [
      C('unify', ['全國統一：限同住家人，公共場所禁烤', 'One national rule: household members only, none in public', '全国統一：同居家族に限り、公共の場では禁止とする'], ['規則終於清楚了，月亮也比較冷清', 'Clear at last, under a lonelier moon', 'ようやく明確になり、月も少し寂しくなります'], 'npi:gatherings:2:10 local+3 fat+.03 econ-.004'),
      C('guide', ['公布簡單三原則，尊重地方加嚴', 'Publish three simple principles and let counties go further', '簡潔な三原則を示し、地方の上乗せは尊重する'], ['大家都能接受，也都能解讀', 'Everyone can accept it, and interpret it', '誰もが受け入れられ、誰もが解釈できます'], 'trust+.01 seed+12 local+2'),
      C('free', ['不作規範', 'Set no rule', '規制を設けない'], ['煙霧一路飄到兩週後', 'The smoke drifts two weeks ahead', '煙は二週間先まで漂います'], 'seed+38 econ+.005'),
    ]),

  E('nye_party', '1-5', 'respiratory contact', { tags: 'festival gathering', fest: 'nye', c: 'TPE TXG KHH TAO', w: 5, pick: 'random', speaker: 'local' },
    ['倒數計時', 'The countdown', 'カウントダウン'],
    ['{country}的跨年舞台已經搭好，煙火也運到了。三天前出現一例感染源不明的本土個案，曾在附近的百貨公司停留兩小時。市府說要等你裁示，你的幕僚則說，這屬於地方自治事項。十二萬人的派對，此刻沒有主人。',
      'The New Year\'s Eve stage in {country} is built and the fireworks have arrived. Three days ago a local case of unknown source spent two hours in a nearby department store. City hall says it is waiting for your ruling; your staff say it falls under local autonomy. Right now, a party for a hundred and twenty thousand people has no host.',
      '{country}の年越しステージは完成し、花火も搬入されました。三日前、感染経路不明の国内例が見つかり、その人は近くの百貨店に二時間滞在していました。市はあなたの裁定を待つと言い、幕僚は地方自治の範囲だと言います。十二万人のパーティーに、今は主催者がいません。'],
    [
      C('online', ['建議改線上，中央補貼已支出費用', 'Recommend going online and reimburse sunk costs', 'オンライン開催を勧め、支出済みの費用を中央が補助する'], ['共同承擔，誰都不輸', 'Share the cost and no one loses face', '負担を分かち合い、誰の面目もつぶしません'], 'local+6 trust+.01 econ-.004', { cost: [9, 3] }),
      C('rules', ['照辦：實聯制、戴口罩、禁飲食', 'Proceed with registration, masks and no food', '連絡先登録、マスク、飲食禁止を条件に開催する'], ['倒數時，沒有人記得禁飲食', 'At midnight no one remembers the food rule', '零時の瞬間、飲食禁止を覚えている人はいません'], 'seed+26 trust+.02 econ+.004'),
      C('pass', ['回覆：尊重地方權責', 'Reply that it is for the city to decide', '「地方の権限を尊重する」と回答する'], ['把麥克風遞回去', 'Hand the microphone back', 'マイクを相手に返します'], 'local-7 seed+34 cred-.02'),
    ]),

  E('election_rally', '1-5', 'respiratory contact', { tags: 'festival politics gathering', fest: 'election', w: 4, by: 't.pop', speaker: 'legal' },
    ['選前之夜', 'The night before the vote', '投票前夜'],
    ['投票日將近，各陣營都申請了數萬人的造勢晚會，每一方都在看你會不會先對另一方說不。隔離中的選民有數萬人，依規定不得外出，等於無法投票。選務人員問：發燒的人來領票，我們怎麼辦？無論怎麼做，都會有人說你有政治目的。',
      'Election day is near, and every camp has applied for rallies of tens of thousands, each watching to see whether you say no to the other side first. Tens of thousands of voters are in isolation and may not go out, which means they cannot vote. Poll workers ask what to do when someone with a fever asks for a ballot. Whatever you decide, someone will call it political.',
      '投票日が近づき、各陣営が数万人規模の集会を申請しています。どの陣営も、あなたが先に相手側を止めるかどうかを見ています。隔離中の有権者は数万人に上り、外出できないため事実上投票できません。選挙事務の職員は、発熱した人が来たらどうすべきかと尋ねています。何を決めても、政治的だと言う人が出るでしょう。'],
    [
      C('uniform', ['對所有陣營適用同一人數上限，並公布依據', 'Apply one cap to all camps and publish the reasoning', '全陣営に同じ上限を適用し、根拠を公表する'], ['各方都不滿意，也許這就是公平', 'Nobody is satisfied, which may be what fairness looks like', '誰も満足しません。それが公平なのかもしれません'], 'npi:gatherings:2:14 cred+.03 ly-2 seed+8', { sets: 'election_neutral' }),
      C('fever', ['設置發燒選民專用動線，隔離者仍不得外出', 'Create a separate route for febrile voters; isolation stands', '発熱者専用の動線を設け、隔離者の外出は認めない'], ['保護多數人，也剝奪了一些人', 'Protects most and disenfranchises some', '多数を守り、一部の人の権利を奪います'], 'burn+3 priv+4 trust-.01 seed+15', { cost: [5, 0], sets: 'isolated_no_vote' }),
      C('self', ['請各陣營自律', 'Ask the camps to restrain themselves', '各陣営に自制を求める'], ['選前沒有自律這兩個字', 'There is no restraint before an election', '選挙前に「自制」という言葉はありません'], 'seed+55 cred-.02'),
    ]),

  E('teahouse', '2-4', 'respiratory contact', { tags: 'outbreak stigma', c: 'TPE NWT TAO', w: 3, urgent: true, speaker: 'epi' },
    ['茶室裡的人際網', 'The web inside the teahouse', '茶室の人間関係'],
    ['最早確診的幾位長者都說「沒去哪裡」。直到第三次電話，才有人低聲提到萬華的一間茶室。阿公店裡沒有實名，小姐一天轉好幾檯，許多人怕丟工作、怕家人知道，寧可不說。基因定序顯示，病毒可能已經在這裡傳了兩週以上。媒體已經有人用「破口」來稱呼這個社區。',
      'The first few elderly patients all say they have "not been anywhere." Only on the third call does one murmur the name of a teahouse in Wanhua. These places keep no names, hostesses move among several tables a day, and many would rather stay silent than lose work or let their families know. Sequencing suggests the virus has circulated here for over two weeks. Some reporters already call the neighbourhood "the breach."',
      '最初に陽性となった高齢者たちは、そろって「どこにも行っていない」と答えました。三度目の電話で、ようやく一人が万華の茶室の名を小声で口にします。店に名簿はなく、女性たちは一日にいくつもの席を回り、多くの人は仕事を失うことや家族に知られることを恐れて口を閉ざします。解析からは、すでに二週間以上広がっていた可能性が示されました。報道の一部は、この街を「突破口」と呼び始めています。'],
    [
      C('amnesty', ['不追究身分與行業，設社區匿名篩檢站', 'Ask no questions about status or trade; open anonymous testing', '身分や職業を問わず、匿名の検査所を設ける'], ['讓人敢來，才追得到病毒', 'People must dare to come before you can trace the virus', '人が来られて初めて、ウイルスを追えます'], 'asc:35@r trust+.03 data+6 burn+4', { cost: [12, 2], sets: 'anonymous_testing' }),
      C('close', ['全國八大行業即刻停業', 'Close all entertainment venues nationwide at once', '全国の接待業を直ちに休業とする'], ['必要的一刀，下面有人的生計', 'A necessary cut, with livelihoods under it', '必要な措置ですが、その下には人の生計があります'], 'npi:gatherings:3:35 econ-.015 trust+.01 seed+8', { sets: 'venues_closed', next: 'hostess_letter@14' }),
      C('name', ['公布店名與足跡，要求接觸者出面', 'Publish the venues and tell contacts to come forward', '店名と足取りを公表し、接触者に名乗り出るよう求める'], ['最快，也最會讓人躲起來', 'Fastest, and the surest way to make people hide', '最も早く、最も人を隠れさせます'], 'asc:10@r priv+10 trust-.03@t seed+30', { sets: 'wanhua_stigma', next: 'wanhua_stigma@8' }),
    ]),

  E('hostess_letter', '2-6', 'any', { tags: 'stigma relief', chain: true, c: 'TPE NWT TAO', speaker: 'comms' },
    ['沒有勞保的人', 'People without labour insurance', '労働保険のない人々'],
    ['一封手寫信轉到你桌上。寫信的人在阿公店工作二十年，沒有勞保、沒有薪資證明，填不了紓困表格上任何一欄。「你們關店我認同，但沒有人告訴我們要怎麼活。鄰居看到我就把門關上。」信末沒有署名。',
      'A handwritten letter reaches your desk. The writer has worked in a teahouse for twenty years, with no labour insurance and no payslips, and cannot fill in a single box on the relief form. "I agree you had to close us. But no one told us how to live. The neighbours shut their doors when they see me." It is unsigned.',
      '手書きの手紙があなたの机に届きました。茶室で二十年働いてきた人からで、労働保険も給与明細もなく、救済申請書の欄を一つも埋められないといいます。「店を閉めるのは仕方ないと思います。でも、どう生きればいいのか誰も教えてくれません。近所の人は、私を見ると戸を閉めます」。署名はありませんでした。'],
    [
      C('fund', ['開辦免證明的急難救助，由社福團體代辦', 'Offer emergency aid without paperwork through social groups', '証明不要の緊急支援を設け、福祉団体を通じて給付する'], ['會被說浮濫，但能救到人', 'It will be called lax, and it will reach people', '甘いと言われますが、人には届きます'], 'trust+.03 priv-3 ly-2', { cost: [15, 2], sets: 'invisible_relief' }),
      C('reply', ['在記者會上唸出這封信', 'Read the letter aloud at the press conference', '記者会見でこの手紙を読み上げる'], ['改變不了制度，也許能改變幾扇門', 'It will not change the system, but perhaps a few doors', '制度は変わらなくても、いくつかの戸は開くかもしれません'], 'trust+.03 info-.02 cred+.01'),
      C('rules', ['依現行規定函復', 'Reply according to existing rules', '現行規定に基づき回答する'], ['公文會在十四天後送達', 'The official reply will take fourteen days', '公文書は十四日後に届きます'], 'trust-.02 seed+6'),
    ]),

  E('wanhua_stigma', '2-6', 'any', { tags: 'stigma privacy', chain: true, c: 'TPE NWT TAO', speaker: 'comms' },
    ['外送員不進的巷子', 'The lane couriers will not enter', '配達員が入らない路地'],
    ['被點名的社區成了孤島：外送平台不接單，外地的公司要求住在這裡的員工「先不要來」，學生在群組裡被改了綽號。篩檢站的隊伍反而變短，因為沒有人想被看見站在那裡。老里長說：「病毒走了，名字還會留著。」',
      'The named neighbourhood has become an island. Delivery apps refuse orders, employers elsewhere tell staff who live here to stay away for now, and children have been given new nicknames in class chats. The queue at the testing site has grown shorter, because no one wants to be seen in it. An old neighbourhood chief says: "The virus will leave. The name will stay."',
      '名指しされた街は孤島になりました。宅配は注文を断り、他地域の会社はここに住む社員に「しばらく来ないで」と告げ、子どもたちはグループチャットで不名誉なあだ名をつけられています。検査所の列はかえって短くなりました。並んでいる姿を見られたくないからです。古参の里長が言いました。「ウイルスは去っても、名前は残る」。'],
    [
      C('visit', ['親自到現場，與居民一起排隊篩檢', 'Go there and queue for a test with the residents', '現地に赴き、住民とともに検査の列に並ぶ'], ['一張照片，抵得過一週的宣導', 'One photograph worth a week of messaging', '一枚の写真が、一週間の広報に勝ります'], 'trust+.03 asc:21@t priv-4 pc-2', { sets: 'stood_in_line' }),
      C('rename', ['停用地名稱呼群聚，改用編號', 'Stop naming clusters after places and use numbers', 'クラスターを地名で呼ぶのをやめ、番号にする'], ['晚了，但是對的', 'Late, and right', '遅くなりましたが、正しい対応です'], 'trust+.01 priv-3 data+2'),
      C('law', ['重申歧視者最高可罰十五萬元', 'Remind everyone that discrimination can be fined up to NT$150,000', '差別には最高十五万元の罰金が科されると改めて告げる'], ['法條寫得清楚，人心寫不清楚', 'The statute is clear; hearts are not', '条文は明確でも、人の心はそうではありません'], 'priv-2 trust+.005'),
    ]),

  E('night_market', '2-5', 'respiratory enteric', { tags: 'economy', c: 'TPE NWT KEE TXG TNN KHH CYI HUA', pick: 'random', w: 1.5, speaker: 'economy' },
    ['夜市的燈', 'The lights of the night market', '夜市の灯り'],
    ['{country}的夜市自治會開到半夜。邊走邊吃是夜市的靈魂，也是傳播的溫床。攤商願意裝隔板、設洗手台、單向動線，但有兩個條件：不要突然喊停，也不要讓百貨美食街先開。阿姨指著鍋子說：「油一熱就不能關，跟你們的政策一樣。」',
      'The night market association in {country} meets past midnight. Eating as you stroll is the soul of the place, and also how things spread. Vendors will put up screens, sinks and one-way lanes on two conditions: no sudden shutdowns, and no letting department store food courts reopen first. A vendor points at her wok: "Once the oil is hot you cannot just switch it off. Same as your policies."',
      '{country}の夜市の自治会は深夜まで続きました。食べ歩きは夜市の魂であり、感染の温床でもあります。屋台の店主たちは仕切り、手洗い場、一方通行に応じるといいますが、条件が二つあります。突然の休業命令を出さないこと、百貨店のフードコートを先に再開させないこと。店主の一人が鍋を指して言いました。「油は一度熱くなったら急には止められない。あなた方の政策と同じだよ」。'],
    [
      C('pact', ['簽訂分級營業公約，停業三天前預告', 'Agree tiered operating rules with three days\' notice of closure', '段階別の営業協定を結び、休業は三日前に予告する'], ['把規則寫在燈亮之前', 'Write the rules before the lights go on', '灯りがともる前に、規則を決めておきます'], 'trust+.03 local+4 npi:hygiene:3:45 econ+.003', { cost: [6, 3], sets: 'market_pact' }),
      C('takeout', ['只准外帶', 'Takeaway only', '持ち帰りのみとする'], ['病毒少了，味道也少了一半', 'Less virus, and half the flavour', 'ウイルスは減り、味わいも半減します'], 'npi:gatherings:2:28@r econ-.012@r'),
      C('close', ['封街四週', 'Close the street for four weeks', '四週間閉鎖する'], ['有些招牌不會再亮', 'Some signs will never light again', '二度と灯らない看板も出ます'], 'npi:gatherings:3:28@t econ-.05@t trust-.03@t'),
    ]),

  E('wholesale_market', '2-5', 'respiratory', { tags: 'outbreak supply', c: 'TPE NWT TXG KHH', w: 2, urgent: true, speaker: 'epi' },
    ['凌晨兩點的批發市場', 'The wholesale market at 2 a.m.', '午前二時の卸売市場'],
    ['這裡供應大台北三分之一的蔬菜。拍賣場裡聲音很吵，口罩拉到下巴才喊得出價，搬運工多半領日薪。三天內驗出四十一人陽性，菜車仍在排隊進場。關場，明天菜價就會漲三成；不關場，這條鏈子會通往每一個傳統市場。',
      'This market supplies a third of greater Taipei\'s vegetables. It is loud on the auction floor, bids are shouted with masks pulled under the chin, and most porters are paid by the day. Forty-one have tested positive in three days, and the trucks are still queuing to get in. Close it and vegetables rise thirty per cent tomorrow. Leave it open and the chain leads to every neighbourhood market.',
      'ここは台北圏の野菜の三分の一を供給しています。競り場は騒がしく、マスクを顎まで下げなければ声が届きません。荷運びの多くは日雇いです。三日で四十一人の陽性が確認されましたが、野菜を積んだトラックはまだ入場を待っています。閉めれば明日の野菜は三割上がり、閉めなければ、連鎖は街のあらゆる市場へとつながります。'],
    [
      C('rotate', ['分區輪休三天，全員採檢並優先接種', 'Close section by section for three days; test and vaccinate all', '区画ごとに三日ずつ休場し、全員の検査と優先接種を行う'], ['菜沒斷，人也沒斷', 'Food keeps moving and so do people', '野菜も人も途切れません'], 'asc:21@r econ-.004 burn+4 trust+.02', { cost: [11, 0], sets: 'market_rotated' }),
      C('shut', ['全場關閉一週徹底清消', 'Close for a week and disinfect', '一週間全面閉鎖し、徹底消毒する'], ['乾淨俐落，菜價不會等你', 'Clean and decisive; prices will not wait', 'すっきりしますが、野菜の値段は待ってくれません'], 'npi:work:2:7@t econ-.015@r trust-.02 info+.02'),
      C('local', ['地方權責，請市府處理', 'Leave it to city hall', '市の責任として対応を任せる'], ['公文往返要兩天，病毒不用', 'Paperwork takes two days; the virus does not', '公文書の往復には二日。ウイルスには要りません'], 'local-9 seed+45 seed+20@r cred-.03'),
    ]),

  E('gym_choir', '2-4', 'respiratory', { tags: 'outbreak ventilation', c: 'TPE NWT TAO HSZ TXG TNN KHH', pick: 'random', w: 1.2, speaker: 'epi' },
    ['沒有窗戶的教室', 'A room without windows', '窓のない教室'],
    ['{country}一間地下室運動教室，兩堂課、三十八名學員，二十六人確診，包括坐在最遠角落、從未與指標個案說話的那位。通風量測結果是每小時換氣不到一次。專家小組對「空氣傳播」四個字該不會太早，討論了整整兩小時。',
      'In a basement fitness studio in {country}, two classes, thirty-eight students and twenty-six infections, including the one in the farthest corner who never spoke to the index case. Ventilation measures less than one air change an hour. Your expert panel has spent two full hours on whether it is too early to say the word "airborne."',
      '{country}の地下にある運動教室で、二コマ三十八人の受講者のうち二十六人が感染しました。最も遠い隅にいて、初発例と一度も話していない人も含まれます。測定した換気は一時間に一回未満でした。専門家会議は「空気感染」という言葉を使うのは早すぎないか、二時間も議論しています。'],
    [
      C('say', ['明說空氣傳播，推動通風標準', 'Say "airborne" plainly and set ventilation standards', '空気感染と明言し、換気基準を設ける'], ['承認過去的指引不夠', 'Admits past guidance fell short', 'これまでの指針が不十分だったと認めることになります'], 'cred+.03 npi:masks:3:45 econ-.003', { cost: [8, 2], sets: 'airborne_said' }),
      C('hedge', ['改稱「特定密閉環境之氣膠風險」', 'Call it "aerosol risk in certain enclosed settings"', '「特定の密閉環境におけるエアロゾルのリスク」と表現する'], ['每個字都對，沒有人聽得懂', 'Every word is right and nobody understands it', '一語一句正しく、誰にも伝わりません'], 'npi:masks:2:30 info+.01'),
      C('close', ['所有室內運動場館停業', 'Close every indoor sports venue', '全ての屋内運動施設を休業とする'], ['處理了場所，沒處理空氣', 'Deals with the venue, not the air', '場所には対処しても、空気には対処していません'], 'npi:gatherings:2:28 econ-.007 fat+.03'),
    ]),
];
