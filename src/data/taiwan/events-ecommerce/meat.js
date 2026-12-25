// Cross-border commerce family III: meat and animal products of unknown origin bought through
// group-buying and overseas parcels — a human outbreak entangled with an animal-health emergency.
import { E, C } from '../dsl.js';

export const EC_MEAT = [
  E('ec_meat_group', '0-4', 'enteric zoonotic', { pov: 'investigator', tags: 'ecommerce meat chain-head', w: 1.5 },
    ['團購的那批香腸', 'The sausages from the group buy', '共同購入のソーセージ'],
    ['社群團購裡的「家鄉口味手工香腸」，一次兩百份，宅配到府。三週後，四個縣市出現十一位病人：發燒、肌肉痛、眼眶周圍水腫，其中兩位住進加護病房。\n\n賣家是一個社群帳號，貨從境外寄來，包裹上寫「食品樣品」。團主自己也吃了，她說：「我以為是朋友自己做的。」',
      'A group buy on a social platform: "home-style handmade sausages," two hundred orders in one round, delivered to the door. Three weeks later eleven patients in four counties have fever, muscle pain and swelling around the eyes; two are in intensive care.\n\nThe seller is a social media account, the goods came from abroad, and the parcels were labelled "food samples." The organiser ate them too. "I thought a friend had made them," she says.',
      'SNSの共同購入で、「故郷の味の手作りソーセージ」が一度に二百件、宅配されました。三週間後、四つの県市で十一人の患者。発熱、筋肉痛、目のまわりのむくみ。二人は集中治療室に入っています。\n\n売り手はSNSのアカウント、品物は国外から送られ、小包には「食品サンプル」と書かれていました。まとめ役自身も食べています。「友人の手作りだと思っていました」。'],
    [
      C('both', ['同時啟動：人的疫調，與動物及食品主管機關的來源追查', 'Start both at once: the human investigation, and a traceback with the food and animal authorities', '同時に始める。人の疫学調査と、食品・動物の当局による出どころの追跡'], ['兩張名單在同一天晚上併在一起', 'The two lists are merged the same evening', '二つの名簿は、その晩のうちに一つになりました'], 'data+6 local+4 surv.ebs+1', { sets: 'ec_meat_joint', next: 'ec_meat_clinic@2' }),
      C('clinical', ['先把臨床樣貌問清楚：吃了什麼、幾天後、哪些症狀', 'Pin down the clinical picture first: what was eaten, how long after, which symptoms', 'まず臨床像を詰める。何を食べ、何日後に、どんな症状が出たか'], ['十一個人裡，有九個人說「沒有煮很久，怕變硬」', 'Nine of the eleven say they did not cook them long, for fear of toughness', '十一人のうち九人が「硬くなるのが嫌で、長くは火を通さなかった」と答えました'], 'data+6 asc:14@r', { sets: 'ec_meat_clinic_first', next: 'ec_meat_clinic@2' }),
      C('recall', ['先公告回收，其他的之後再說', 'Announce a recall first and sort the rest out later', 'まず回収を告知し、あとのことは後で'], ['公告發了。沒有人知道貨在誰家的冷凍庫裡', 'The notice goes out. Nobody knows whose freezer the rest is in', '告知は出ました。残りがどの家の冷凍庫にあるのかは、誰も知りません'], 'info+.01@r data+2', { next: 'ec_meat_clinic@2' }),
    ]),

  E('ec_meat_clinic', '0-5', 'enteric zoonotic', { pov: 'epi_physician', chain: true, tags: 'ecommerce meat diagnosis', w: 1 },
    ['不是食物中毒的那一種', 'Not the kind of food poisoning they expected', '思っていたのとは違う食中毒'],
    ['這不是幾小時就發作的食物中毒：潛伏期是一到兩週，症狀是發燒、肌肉痛、眼眶水腫，血液檢查有一個很突出的指標。\n\n第一位病人看過三家診所，第一家說是感冒，第二家說是過敏，第三家開了止痛藥。沒有人問他最近吃了什麼不一樣的東西。',
      'This is not the food poisoning that starts in hours: the incubation is one to two weeks, the symptoms are fever, muscle pain and swelling around the eyes, and one blood value stands out.\n\nThe first patient saw three clinics. The first said influenza, the second an allergy, the third prescribed painkillers. Nobody asked him whether he had eaten anything unusual.',
      '数時間で始まる食中毒ではありません。潜伏期は一〜二週間、症状は発熱、筋肉痛、目のまわりのむくみ、血液検査では一つの値が際立ちます。\n\n最初の患者は三つの診療所を受診しました。一つ目は風邪、二つ目はアレルギー、三つ目は鎮痛剤。最近、変わったものを食べなかったかと聞いた人はいません。'],
    [
      C('alert', ['發出臨床警訊：發燒＋肌肉痛＋眼眶水腫，請問飲食史', 'Send a clinical alert: fever, muscle pain and periorbital swelling — ask about food', '臨床への注意喚起を出す。発熱＋筋肉痛＋眼周囲のむくみでは、食歴を聞くこと'], ['四十八小時內，又通報了七例', 'Seven more are notified within forty-eight hours', '四十八時間で、さらに七例が届け出られました'], 'data+7 surv.sentinel+1 asc:21@r', { sets: 'ec_meat_alert', next: 'ec_meat_parcel@2' }),
      C('serum', ['保存急性期血清，兩週後再採一次', 'Keep acute-phase serum and take a second sample in two weeks', '急性期の血清を保存し、二週間後にもう一度採る'], ['成對血清後來解決了三個「可能」', 'The paired sera later resolve three "probables"', '対の血清が、のちに三つの「疑い」を解決しました'], 'data+6 surv.labnet+1', { next: 'ec_meat_parcel@2' }),
      C('wait', ['等實驗室確認再通知臨床', 'Wait for laboratory confirmation before telling clinicians', '検査が確定してから臨床に知らせる'], ['五天。第五天，第十二位病人回到第一家診所', 'Five days. On the fifth, the twelfth patient goes back to that first clinic', '五日。五日目、十二人目の患者が、最初の診療所に戻りました'], 'data+2 seed+5@r', { next: 'ec_meat_parcel@2' }),
    ]),

  E('ec_meat_parcel', '0-5', 'enteric zoonotic', { pov: 'investigator', chain: true, tags: 'ecommerce meat traceback', w: 1 },
    ['兩百個包裹', 'Two hundred parcels', '二百個の小包'],
    ['團主有一張訂購表：兩百筆，有姓名、電話、地址。問題是，其中六十一筆是「幫同事代訂」，真正吃的人不在表上。\n\n另一個問題是冷凍庫：很多人只吃了一半，剩下的還在家裡。那是證據，也是下一個病人。',
      'The organiser has an order sheet: two hundred lines with names, telephone numbers and addresses. Sixty-one of them say "ordered for a colleague," and the people who ate are not on the sheet.\n\nThe other problem is freezers. Many households ate half and kept the rest. That is evidence, and it is also the next patient.',
      'まとめ役の注文表には二百件、氏名、電話、住所が並びます。ただし六十一件は「同僚の分を代わりに」とあり、実際に食べた人は表にいません。\n\nもう一つの問題は冷凍庫です。半分だけ食べて、残りを取っておいた家が多いのです。それは証拠であり、同時に、次の患者でもあります。'],
    [
      C('freezer', ['請每一戶把剩下的留著、裝袋、冷凍，我們去收', 'Ask every household to bag what is left, keep it frozen, and we will collect it', '各家庭に、残りは袋に入れて冷凍したまま保管してもらい、こちらが回収する'], ['收回四十三包。其中十一包，是解開這件事的關鍵', 'Forty-three packets come back. Eleven of them are the key', '四十三袋が戻りました。そのうち十一袋が、鍵になります'], 'data+7 asc:14@r', { cost: [1, 0], sets: 'ec_meat_freezer', next: 'ec_meat_amnesty@2' }),
      C('colleagues', ['逐一問出「代訂」背後真正吃的人', 'Work out who actually ate behind each "ordered for a colleague"', '「代わりに注文」の裏で、実際に食べた人を一件ずつ聞き出す'], ['六十一筆，問出一百四十七個人', 'Sixty-one lines yield a hundred and forty-seven people', '六十一件から、百四十七人が出てきました'], 'data+7 burn+3 asc:14@r', { next: 'ec_meat_amnesty@2' }),
      C('discard', ['請大家把剩下的全部丟掉', 'Tell everyone to throw the rest away', '残りはすべて捨てるよう伝える'], ['丟掉了。病原的來源，從此只能用推論的', 'They throw it away. From here the source can only be inferred', '捨てられました。これ以降、感染源は推論でしか語れません'], 'data-4 asc:7@r', { next: 'ec_meat_amnesty@2' }),
    ]),

  E('ec_meat_amnesty', '1-5', 'enteric zoonotic', { pov: 'centre_director', chain: true, tags: 'ecommerce meat enforcement', w: 1 },
    ['要罰，還是要名單', 'Penalties, or the list', '罰するのか、名簿を得るのか'],
    ['團主很害怕：她沒有食品業登記，賣過三次，每次賺不到三千元。依法她有責任，而她手上有唯一完整的名單與對話紀錄。\n\n法規科說：「不能說不罰，那會變成開先例。」防疫這邊說：「現在每多一個小時，就多一個冷凍庫沒有被清空。」',
      'The organiser is frightened. She has no food business registration, she ran three rounds and made less than three thousand dollars each time. The law holds her responsible, and she holds the only complete list and the only chat log.\n\nThe legal section says we cannot promise immunity; that would set a precedent. The outbreak side says every hour costs another freezer left unemptied.',
      'まとめ役はおびえています。食品営業の登録はなく、三回販売して、一回の利益は三千元に届きません。法律上の責任は彼女にあり、完全な名簿とやり取りの記録を持っているのも彼女だけです。\n\n法規の担当は「罰しないとは言えません。前例になります」。防疫の側は「一時間ごとに、空にならない冷凍庫が一つ増えます」。'],
    [
      C('cooperate', ['公告：主動提供名單與配合回收者，從輕並協助輔導', 'Announce that those who hand over lists and help with the recall will be treated leniently and supported', '告知する。名簿を提供し回収に協力する人は、情状を酌量し、指導も行う'], ['當天下午，另外兩位團主自己打電話進來', 'That afternoon two other organisers ring in themselves', 'その日の午後、ほかのまとめ役が二人、自分から電話してきました'], 'data+8 trust+.03@r local+3', { sets: 'ec_meat_amnesty_set', next: 'ec_meat_asf@2' }),
      C('fine', ['依法先處分，名單另循程序取得', 'Penalise first and obtain the list through the formal route', '法に従ってまず処分し、名簿は別の手続きで得る'], ['名單四天後到。那四天，又有三位發病', 'The list arrives in four days. In those four days three more fall ill', '名簿は四日後に届きました。その四日で、三人が発病しています'], 'data+3 trust-.03@r seed+6@r', { next: 'ec_meat_asf@2' }),
      C('later', ['先不談罰則，之後再說', 'Leave penalties aside for now', '罰則の話は、今はしない'], ['她願意講。三個月後，她收到一張罰單，從此不再回電話', 'She talks. Three months later she receives a penalty notice, and never answers a call again', '彼女は話してくれました。三か月後に過料の通知が届き、以後、電話には出ません'], 'data+6 trust-.02@r', { next: 'ec_meat_asf@2' }),
    ]),

  E('ec_meat_asf', '1-6', 'zoonotic', { pov: 'centre_director', chain: true, tags: 'ecommerce meat animal-health', w: 1.1 },
    ['另一場不是人的疫情', 'The other emergency, which is not about people', '人ではないほうの非常事態'],
    ['同一批包裹裡，另一種肉品的檢體驗出了動物疫病的病毒基因。那是一種會毀掉整個養豬產業、但是不會感染人的疾病。\n\n兩件事現在綁在一起：人的疫情，和農業的緊急狀態。記者會上最容易出錯的一句話，就是把牠們講成同一件事。',
      'In the same consignment, another meat product tests positive for the genome of an animal disease: one that can destroy a whole pig industry and does not infect people.\n\nThe two are now tied together: a human outbreak, and an agricultural emergency. The easiest mistake at the briefing is to speak of them as if they were one thing.',
      '同じ便の別の肉製品から、ある家畜の病気のウイルス遺伝子が検出されました。養豚産業を丸ごと壊し得る病気ですが、人には感染しません。\n\n二つの事態が結びつきました。人の流行と、農業の緊急事態。会見で最も起こりやすい誤りは、この二つを一つのものとして語ることです。'],
    [
      C('two_lines', ['兩件事分開講，但是一起行動：共同的包裹追查、各自的風險說明', 'Speak of them separately and act together: one traceback, two risk messages', '語るときは分け、動くときは一緒に。追跡は共同、リスクの説明はそれぞれ'], ['隔天的頭條沒有把兩件事混在一起。這很少見', 'The next day\'s headlines keep them apart. That is rare', '翌日の見出しは、二つを混ぜませんでした。珍しいことです'], 'cred+.04 info-.03@r local+4 data+5', { sets: 'ec_meat_two_lines', next: 'ec_meat_kitchen@2' }),
      C('ag_first', ['以農業防疫為主，衛生單位協助', 'Let the agriculture side lead, with health assisting', '農業の防疫を主とし、衛生は補助に回る'], ['豬場守住了。人的那一邊，名單慢了五天', 'The farms hold. On the human side the list is five days late', '農場は守られました。人の側の名簿は、五日遅れました'], 'local+3 data+2 seed+5@r', { next: 'ec_meat_kitchen@2' }),
      C('merge', ['合併成一個「肉品疫情」對外說明', 'Merge them into one "meat outbreak" for the public', '対外的には「食肉の流行」として一つにまとめる'], ['當週，豬肉銷量掉三成，而且有人以為吃豬肉會得那個病', 'Pork sales fall by a third that week, and people believe pork gives you that disease', 'その週、豚肉の売上が三割落ち、豚肉を食べるとその病気になると信じる人が出ました'], 'econ-.003@r info+.04@r cred-.03', { next: 'ec_meat_kitchen@2' }),
    ]),

  E('ec_meat_kitchen', '1-6', 'enteric zoonotic', { pov: 'investigator', chain: true, tags: 'ecommerce meat food-safety', w: 1 },
    ['廚餘、砧板、與那一鍋湯', 'Food waste, the chopping board, and the pot of soup', '残飯、まな板、そしてあの鍋'],
    ['回收回來的包裝上，沒有製造商、沒有批號、沒有保存條件。有些人把它切了做火鍋，有些人灌進香腸，有些人把剩下的餵了家裡的狗。\n\n還有一位在夜市擺攤的小販，用它做了三天的炒飯配料。他說：「真空包裝的，看起來很乾淨。」',
      'The packaging that comes back has no manufacturer, no batch number and no storage conditions. Some people sliced it into a hotpot, some stuffed it into sausages, and some gave what was left to the dog.\n\nOne night-market trader used it in his fried rice for three days. "It was vacuum packed," he says. "It looked very clean."',
      '戻ってきた包装には、製造者も、ロット番号も、保存条件もありません。鍋に切って入れた人、ソーセージに詰めた人、残りを飼い犬に与えた人がいます。\n\n夜市の屋台では、三日間、炒飯の具に使われていました。「真空パックで、きれいに見えたんです」と店主は言います。'],
    [
      C('night', ['先追夜市那一攤的三天份顧客與廚房流程', 'Start with the trader: three days of customers, and the kitchen routine', 'まず屋台を。三日分の客と、厨房の手順'], ['那三天，他做了九百多份', 'In those three days he made more than nine hundred portions', 'その三日で、彼は九百食以上を作っていました'], 'data+7 asc:21@r', { sets: 'ec_meat_vendor', next: 'ec_meat_pets@2' }),
      C('teach', ['針對自製香腸與火鍋，發出具體的加熱與分切建議', 'Issue specific advice on cooking and cutting for home sausages and hotpot', '自家製ソーセージや鍋向けに、加熱と切り分けの具体的な助言を出す'], ['那一句「中心要熟透」，比「不要吃」有用', '"Cooked through to the centre" works better than "do not eat"', '「中心まで火を通す」は、「食べないで」より効きました'], 'data+5 trust+.03@r', { next: 'ec_meat_pets@2' }),
      C('ban', ['全面呼籲不要食用任何團購肉品', 'Call on the public not to eat any group-bought meat at all', '共同購入の食肉は一切食べないよう呼びかける'], ['合法的小農跟著受傷，而那一攤還在賣', 'Licensed small producers are hurt too, and that stall is still trading', '正規の小規模生産者も傷つき、あの屋台は営業を続けています'], 'econ-.002@r data+2', { next: 'ec_meat_pets@2' }),
    ]),

  E('ec_meat_pets', '1-6', 'zoonotic', { pov: 'epi_physician', chain: true, tags: 'ecommerce meat raw-pet-food', w: 1 },
    ['餵狗的那一半', 'The half that went to the dog', '犬に与えたほうの半分'],
    ['有十七戶把剩下的肉餵了家裡的狗貓，其中三戶是「生食飼餵」的愛好者，長期在同一個群組裡交換來源不明的生肉。\n\n動物吃了可能沒事，也可能帶菌；而牠們舔了小孩的手。這一條路線，在人的疫調表上沒有欄位。',
      'Seventeen households gave what was left to their dogs and cats, and three of them feed raw as a matter of principle, trading raw meat of unknown origin in the same chat group.\n\nThe animals may be unharmed and may still shed. And they lick children\'s hands. There is no box for this route on the human investigation form.',
      '十七世帯が残りを犬や猫に与えていました。そのうち三世帯は生食給餌の愛好者で、出どころのわからない生肉を同じグループでやり取りしています。\n\n動物は無事かもしれませんが、菌を出すこともあります。そして子どもの手をなめます。この経路の欄は、人の調査票にはありません。'],
    [
      C('addbox', ['在疫調表加上「寵物飲食與接觸」一欄，並與動保聯繫', 'Add a box for pet diet and contact, and link up with the animal service', '調査票に「ペットの食事と接触」の欄を加え、動物の部局とつなぐ'], ['第一週就問出兩例與寵物有關的家庭群聚', 'In the first week it finds two household clusters linked to pets', '最初の一週間で、ペットに関係する家庭内の集団が二つ見つかりました'], 'data+7 local+3 surv.sentinel+1', { sets: 'ec_meat_petbox', next: 'ec_meat_platform@2' }),
      C('advise', ['對生食飼餵者提供具體建議，不說教', 'Give raw feeders practical advice, without lecturing', '生食給餌の人に、説教ではなく実際的な助言をする'], ['群組管理員自己貼了我們的圖卡', 'The group\'s administrator posts our card themselves', 'グループの管理人が、こちらの図版を自分で貼りました'], 'trust+.03@r data+4', { next: 'ec_meat_platform@2' }),
      C('ignore', ['先集中在人身上', 'Concentrate on people for now', '当面は人に集中する'], ['兩週後，一個四歲孩子發病，家裡沒有人吃過那批肉', 'Two weeks later a four-year-old falls ill. Nobody in that house ate the meat', '二週間後、四歳の子が発病します。その家で肉を食べた人はいません'], 'seed+6@r data+1', { next: 'ec_meat_platform@2' }),
    ]),

  E('ec_meat_platform', '2-6', 'enteric zoonotic', { pov: 'centre_director', chain: true, tags: 'ecommerce meat governance', w: 1 },
    ['寄件人地址是一間雜貨店', 'The sender\'s address is a corner shop', '発送元の住所は、よろず屋だった'],
    ['包裹的寄件資料查到最後，是另一個國家一間雜貨店的地址，品名欄寫「乾貨」。那個境外電商平台的賣場頁面，三天前已經關閉，同一批照片出現在兩個新的帳號。\n\n關務同仁說：「我們可以把這個型態做成風險指標。但是我需要你們告訴我，指標長什麼樣子。」',
      'The sender details end at the address of a corner shop in another country, with "dried goods" in the description box. The marketplace page closed three days ago, and the same photographs are on two new accounts.\n\nCustoms say: "We can turn this pattern into a risk indicator. But you have to tell us what the indicator looks like."',
      '発送元をたどると、別の国のよろず屋の住所に行き着き、品名欄には「乾物」とあります。販売ページは三日前に閉じられ、同じ写真が二つの新しいアカウントに出ています。\n\n税関の担当は言います。「この型を危険指標にできます。ただ、その指標がどんな形かは、そちらに教えてもらわないと」。'],
    [
      C('indicator', ['一起把指標寫出來：重量、品名、寄件型態、收件分散度', 'Write the indicator together: weight, description, consignment pattern, how scattered the recipients are', '一緒に指標をつくる。重量、品名、発送の型、受取人の散らばり方'], ['第一個月，攔下三十一件，其中九件是肉品', 'Thirty-one parcels are stopped in the first month, nine of them meat', '最初の一か月で三十一件を差し止め、うち九件が食肉でした'], 'surv.border+1 data+7 local+4', { sets: 'ec_meat_indicator', next: 'ec_meat_second@2' }),
      C('intl', ['透過國際窗口通報該國與平台所在國', 'Notify the country of origin and the platform\'s country through the international channel', '国際的な窓口から、産品の国とプラットフォームの国に通報する'], ['兩週後收到回覆，很客氣，沒有名字', 'A courteous reply comes in two weeks, with no names in it', '二週間後、丁寧な返信が来ました。名前はありません'], 'intl+5 data+3', { next: 'ec_meat_second@2' }),
      C('nothing', ['查不下去了，先結這一條線', 'It cannot be taken further; close this line', 'これ以上は追えない。この線は閉じる'], ['六週後，同樣的照片，第三個帳號', 'Six weeks later, the same photographs, on a third account', '六週間後、同じ写真が三つ目のアカウントに'], 'data+1 p(.4){seed+8@r}', { next: 'ec_meat_second@2' }),
    ]),

  E('ec_meat_second', '2-6', 'enteric zoonotic', { pov: 'epi_physician', chain: true, tags: 'ecommerce meat severity', w: 1 },
    ['第二十九位病人', 'Patient twenty-nine', '二十九人目の患者'],
    ['第二十九位是一位六十三歲的男性，他沒有買，也沒有吃那批香腸。他在夜市買了炒飯。\n\n這一例把事件從「一次團購」變成「一條供應鏈」：同一批肉已經進入商業廚房。接下來的問題是，還有多少家。',
      'Patient twenty-nine is a man of sixty-three who bought nothing and ate none of the sausages. He bought fried rice at the night market.\n\nThis case turns the event from one group buy into a supply chain: the same meat has reached commercial kitchens. The question now is how many.',
      '二十九人目は六十三歳の男性で、ソーセージを買ってもいなければ、食べてもいません。夜市で炒飯を買っただけです。\n\nこの一例が、事案を「一回の共同購入」から「一本の流通」に変えます。同じ肉が業務用の厨房に入っているのです。次の問いは、何軒あるか、です。'],
    [
      C('chain', ['往下游查：誰還跟同一個賣家買過', 'Work downstream: who else bought from the same seller', '下流をたどる。同じ売り手から買った人は、ほかに誰か'], ['九家小吃店、兩間餐廳、一家自助餐', 'Nine food stalls, two restaurants and one canteen', '九軒の食堂、二軒のレストラン、一軒のビュッフェ'], 'data+8 asc:21@r econ-.001@r', { sets: 'ec_meat_downstream', next: 'ec_meat_close@3' }),
      C('public', ['公布賣家帳號與產品外觀，請民眾檢查冰箱', 'Publish the seller\'s account and the look of the product, and ask people to check their freezers', '売り手のアカウントと製品の見た目を公表し、冷凍庫を確認してもらう'], ['當天晚上，三百多通電話；其中十九通有用', 'Three hundred calls that night, nineteen of them useful', 'その夜、三百件以上の電話。役に立ったのは十九件でした'], 'info+.01@r data+5 trust+.02@r', { next: 'ec_meat_close@3' }),
      C('hold', ['等檢驗確定再公布', 'Wait for confirmation before publishing anything', '確定してから公表する'], ['確定在第五天。那五天，炒飯照賣', 'Confirmation on day five. For five days the fried rice is still sold', '確定は五日目。その五日、炒飯は売られ続けました'], 'data+2 seed+9@r', { next: 'ec_meat_close@3' }),
    ]),

  E('ec_meat_close', '2-7', 'enteric zoonotic', { pov: 'centre_director', chain: true, tags: 'ecommerce meat endgame', w: 1 },
    ['留下什麼給下一批包裹', 'What to leave for the next consignment', '次の小包に、何を残すか'],
    ['三十四位病人，兩位重症康復，沒有人死亡。動物那一邊守住了，沒有擴散到場區。那個賣家還在，只是換了名字。\n\n接下來要決定的是：這件事要變成制度，還是變成一則新聞。',
      'Thirty-four patients; two severe cases recovered; nobody died. The animal side held, and nothing reached the farms. The seller is still trading under another name.\n\nWhat has to be decided now is whether this becomes a system, or a news item.',
      '患者は三十四人、重症の二人も回復し、死亡はありません。動物の側は守られ、農場への拡大はありませんでした。売り手は今も、名前を変えて商いを続けています。\n\n決めるべきは、これを仕組みにするか、一本のニュースで終わらせるかです。'],
    [
      C('system', ['留下三樣：海關風險指標、臨床警訊卡、團購主的合作與輔導管道', 'Leave three things: the customs indicator, the clinical alert card, and a cooperation route for group organisers', '三つを残す。税関の危険指標、臨床向けの注意カード、まとめ役への協力と指導の窓口'], ['隔年，一次類似的團購在第六天就被攔住，病人兩位', 'The next year a similar group buy is stopped on day six, with two patients', '翌年、似た共同購入が六日目に止められました。患者は二人'], 'data+8 local+5 surv.border+1 trust+.03@r', { sets: 'ec_meat_legacy' }),
      C('news', ['開記者會，提醒民眾注意來源不明的肉品', 'Hold a press conference warning the public about meat of unknown origin', '記者会見を開き、出どころ不明の食肉に注意を呼びかける'], ['提醒了。三個月後，另一個群組開了團', 'The warning is given. Three months later another group opens a round', '注意は伝えました。三か月後、別のグループが共同購入を始めます'], 'info-.01@r conf+2 data+2'),
      C('prosecute', ['全力追訴那位賣家', 'Put everything into prosecuting the seller', '売り手の訴追に力を注ぐ'], ['跨境，兩年，沒有結果。那兩年，風險指標沒有人寫', 'Across a border, two years, and no result. In those two years nobody writes the indicator', '国をまたぎ、二年、結果は出ませんでした。その二年、危険指標を書いた人はいません'], 'funds-3 data+1 p(.4){seed+7@r}', { cost: [3, 0] }),
    ]),
];
