// Cross-border commerce family I: companion animals of unknown provenance, bought through
// an overseas marketplace, and the zoonosis that arrives with them. Chain: ec_pet_video -> … -> ec_pet_close.
import { E, C } from '../dsl.js';

export const EC_PETS = [
  E('ec_pet_video', '0-4', 'zoonotic contact', { pov: 'investigator', tags: 'ecommerce pets chain-head', w: 1.5 },
    ['短影音上的那隻小動物', 'The small animal in the short video', '短い動画の、あの小さな動物'],
    ['一支十五秒的影片在這個月被播放了四百萬次：一隻毛茸茸、眼睛很大的小動物，坐在女孩的手心。底下的留言都在問同一句話：「哪裡買？」\n\n答案是一個境外電商平台，和幾個跨境代購的社群團購群組。牠不在合法輸入的名單上，但是包裹會到。本週，動保處接到第一通電話：一位買家說，他的兩隻都死了，而他自己發燒。',
      'A fifteen-second video has been watched four million times this month: a furry, large-eyed little animal sitting in a girl\'s palm. The comments all ask the same thing: where can I buy one?\n\nThe answer is an overseas marketplace and a handful of group-buying chats. The species is not on any import list, and the parcels arrive all the same. This week the animal protection office takes its first call: a buyer says both of his died, and that he has a fever.',
      '十五秒の動画が、今月だけで四百万回再生されました。毛のふさふさした、目の大きな小さな動物が、女の子の手のひらに座っています。コメント欄は同じ質問ばかりです。「どこで買えますか」。\n\n答えは、国外の電子商取引の場と、いくつかの代理購入のグループです。この種は正規の輸入リストにありません。それでも小包は届きます。今週、動物保護の窓口に最初の電話が入りました。二匹とも死に、自分は熱がある、という買い主からです。'],
    [
      C('joint', ['當天就找防檢、動保、關務一起坐下來', 'Get the plant and animal health, animal protection and customs services round one table today', '動植物検疫、動物保護、税関に、今日集まってもらう'], ['四個單位，四套資料，第一次拼在同一張表上', 'Four services, four datasets, put on one sheet for the first time', '四つの機関、四つのデータ。初めて一枚の表に並びました'], 'data+6 local+4 surv.ebs+1', { sets: 'ec_pet_table', next: 'ec_pet_parcels@2' }),
      C('case', ['先把這一位買家的病看清楚', 'Start with this one buyer\'s illness', 'まず、この買い主の病気をきちんと診る'], ['發燒、淋巴結腫大、手上有兩處水泡', 'Fever, swollen nodes, two blisters on the hand', '発熱、リンパ節の腫れ、手に水疱が二つ'], 'data+5 asc:14@t', { sets: 'ec_pet_index', next: 'ec_pet_parcels@3' }),
      C('watch', ['先觀察，等更多通報', 'Wait and see whether more calls come', '様子を見て、ほかの通報を待つ'], ['三天後，第二通電話來自一間寵物咖啡廳', 'Three days later the second call comes from a pet café', '三日後、二本目の電話はペットカフェからでした'], 'data+2 seed+6@r', { next: 'ec_pet_parcels@3' }),
    ]),

  E('ec_pet_parcels', '0-5', 'zoonotic contact', { pov: 'investigator', chain: true, tags: 'ecommerce pets traceback', w: 1 },
    ['幾百個包裹，和一張不存在的清單', 'Hundreds of parcels, and a list that does not exist', '数百の小包と、存在しない名簿'],
    ['沒有進口紀錄，就沒有名單。能查的是：同一個賣場頁面的評論、團購群組的接龍、以及買家願意告訴我們的事。\n\n關務的同仁說，這一類包裹申報的品名通常是「玩具」或「寵物用品」，開箱率有限。動保處則說：「現在最怕的是——我們一講，大家就把牠們丟到公園。」',
      'With no import record there is no list. What can be read is the review thread on one marketplace page, the sign-up lines in the group chats, and whatever buyers are willing to tell us.\n\nCustoms say parcels like these are usually declared as "toys" or "pet supplies," and only a share can be opened. Animal protection says: "What I fear most is that the moment we speak, people start leaving them in the parks."',
      '輸入記録がなければ、名簿もありません。たどれるのは、販売ページのレビュー、グループの申し込みの連なり、そして買い主が話してくれることだけです。\n\n税関の担当は、この種の小包は「おもちゃ」や「ペット用品」として申告されることが多く、開けられるのは一部だと言います。動物保護の担当はこう言いました。「いちばん怖いのは、こちらが何か言った瞬間に、みんなが公園に捨て始めることです」。'],
    [
      C('amnesty', ['公告「主動聯繫不罰、提供免費檢查與照護」', 'Announce that those who come forward are not penalised, with free examination and care', '「自分から連絡した人は罰しない、検査と治療は無料」と告知する'], ['第一週，一百三十七位買家自己打了電話', 'In the first week a hundred and thirty-seven buyers ring in', '最初の一週間で、百三十七人の買い主が自分から電話してきました'], 'data+7 trust+.03@r priv-2', { cost: [2, 0], sets: 'ec_pet_amnesty', next: 'ec_pet_vet@2' }),
      C('page', ['從賣場頁面的評論與群組接龍逆向整理名單', 'Build the list backwards from the reviews and the group sign-ups', 'レビューと申し込みの連なりから、逆向きに名簿を作る'], ['兩天，拼出八十九個暱稱，二十一個真名', 'Two days, eighty-nine nicknames and twenty-one real names', '二日かけて、八十九のハンドルネームと二十一の本名'], 'data+5 burn+3 priv+2', { next: 'ec_pet_vet@2' }),
      C('penalty', ['先宣布開罰，嚇阻後續購買', 'Announce penalties first, to deter further buying', 'まず罰則を告知し、以後の購入を抑える'], ['隔天早上，公園裡出現十九隻', 'Next morning there are nineteen of them in the parks', '翌朝、公園に十九匹が現れました'], 'trust-.03@r seed+10@r', { sets: 'ec_pet_dumped', next: 'ec_pet_vet@2' }),
    ]),

  E('ec_pet_vet', '0-5', 'zoonotic', { pov: 'epi_physician', chain: true, tags: 'ecommerce pets one-health', w: 1 },
    ['獸醫診所的候診區', 'The waiting room at the veterinary clinic', '動物病院の待合室'],
    ['第一個發現不對勁的，是一位獸醫。她在兩週內看了九隻同一種小動物，其中六隻死亡，病理上是一致的。她自己手上也有一個潰瘍。\n\n她說：「我有通報，可是我不知道要報給誰。動物的通報系統，和人的通報系統，不是同一條線。」',
      'The first person to notice was a vet. In a fortnight she saw nine of these small animals, six of which died, with the same findings. She has an ulcer on her own hand.\n\n"I did report it," she says. "I just didn\'t know who to report it to. The animal system and the human system are not the same line."',
      '最初に異変に気づいたのは、ある獣医でした。二週間で同じ種の小動物を九匹診て、六匹が死に、所見は一致しています。彼女自身の手にも潰瘍が一つあります。\n\n「届け出ました。ただ、どこへ届ければいいのかわからなくて。動物の届出と人の届出は、同じ線ではないんです」。'],
    [
      C('line', ['當場建立一條共用的通報管道與共用個案定義', 'Create one shared notification route and one shared case definition, today', 'その場で、共通の届出経路と共通の症例定義をつくる'], ['兩週內，三十四位獸醫用了它', 'Thirty-four vets use it within a fortnight', '二週間で、三十四人の獣医が使いました'], 'data+7 local+4 surv.sentinel+1', { sets: 'ec_pet_oneline', next: 'ec_pet_lab@2' }),
      C('ppe', ['先處理獸醫與助理的暴露與防護', 'Deal first with exposure and protection for vets and their assistants', 'まず獣医と助手の曝露と防護に対応する'], ['她的潰瘍兩週後結痂。另外兩位助理也驗了', 'Her ulcer scabs over in a fortnight. Two assistants are tested as well', '彼女の潰瘍は二週間でかさぶたに。助手二人も検査を受けました'], 'hcw+.03@r tx:14@t data+3', { next: 'ec_pet_lab@2' }),
      C('later', ['先專心處理人的個案', 'Concentrate on the human cases for now', '当面は人の患者に集中する'], ['那九隻的檢體，兩天後被丟掉了', 'The specimens from those nine are discarded two days later', '九匹の検体は、二日後に廃棄されました'], 'data-3', { next: 'ec_pet_lab@2' }),
    ]),

  E('ec_pet_lab', '1-5', 'zoonotic', { pov: 'epi_physician', chain: true, tags: 'ecommerce pets laboratory', w: 1 },
    ['實驗室要先知道要找什麼', 'The laboratory needs to know what to look for', '検査室は、何を探すのかを先に知りたい'],
    ['檢體送到昆陽。問題是：一隻來源不明的外來小動物，可能帶的東西很多——從痘病毒、沙門氏菌、漢他病毒，到我們沒有想過的。\n\n常規套組全部陰性。要往下走，就要用不限定對象的定序，成本高、時間長，而且可能什麼都沒有。',
      'The specimens go to the national laboratory. The difficulty is that an imported animal of unknown origin can carry a long list — poxviruses, salmonellae, hantaviruses, and things nobody has thought of.\n\nThe routine panels are all negative. To go further means untargeted sequencing: expensive, slow, and possibly for nothing.',
      '検体は国の実験室へ送られます。問題は、出どころのわからない外来の小動物が運び得るものの幅です。ポックスウイルス、サルモネラ、ハンタウイルス、そして誰も思いつかなかったもの。\n\n定型の検査はすべて陰性。先へ進むには、対象を限定しない塩基配列解析が要ります。費用がかかり、時間もかかり、何も出ないかもしれません。'],
    [
      C('seq', ['做不限定對象的定序，並與動物檢體配對', 'Run untargeted sequencing, paired with the animal specimens', '対象を限定しない解析を、動物の検体と対にして行う'], ['第六天，人與動物的序列對上了', 'On day six the human and animal sequences match', '六日目、人と動物の配列が一致しました'], 'data+8 surv.genomics+1 cred+.02', { cost: [3, 0], sets: 'ec_pet_seq', next: 'ec_pet_school@2' }),
      C('pox', ['先用已知的鑑別診斷順序逐一排除', 'Work down the known differential one by one', '既知の鑑別診断を順に除外していく'], ['第四個才對。那四天，又賣出了六隻', 'The fourth one fits. In those four days six more are sold', '四つ目で当たりました。その四日で、さらに六匹売れています'], 'data+4 seed+5@r', { next: 'ec_pet_school@2' }),
      C('ship', ['把檢體送到國外參考實驗室', 'Send the specimens to an overseas reference laboratory', '検体を国外の参照実験室へ送る'], ['十一天。報告很漂亮，也很晚', 'Eleven days. A beautiful report, and a late one', '十一日。美しい報告書が、遅れて届きました'], 'intl+4 data+5 seed+4@r', { cost: [2, 0], next: 'ec_pet_school@2' }),
    ]),

  E('ec_pet_school', '1-5', 'zoonotic contact', { pov: 'investigator', chain: true, tags: 'ecommerce pets school', w: 1 },
    ['班級寵物', 'The class pet', 'クラスの動物'],
    ['其中一隻被家長捐給國小當班級寵物，已經在二年三班待了十九天。三十一個孩子輪流餵、輪流抱、輪流清籠子。\n\n校長問的第一個問題是：「要不要停課？」第二個問題是：「可以不要講是哪一班嗎？」',
      'One of them was donated to a primary school as a class pet and has been in class 2-3 for nineteen days. Thirty-one children have taken turns to feed it, hold it and clean the cage.\n\nThe head teacher\'s first question is whether to close the class. The second is whether the class can be left unnamed.',
      'そのうちの一匹は、保護者から小学校に寄贈され、二年三組で十九日過ごしています。三十一人の子どもが、交代で餌をやり、抱き、籠を掃除しました。\n\n校長の最初の問いは「学級閉鎖しますか」。二つ目は「クラス名は伏せられますか」でした。'],
    [
      C('check', ['不停課：逐一健康檢查、教正確洗手、動物由獸醫接手照顧', 'No closure: check every child, teach handwashing, and let a vet take over the animal', '閉鎖しない。全員を健康確認し、手洗いを教え、動物は獣医が預かる'], ['三十一個孩子裡，兩位手上有小水泡', 'Two of the thirty-one have small blisters on their hands', '三十一人のうち二人の手に、小さな水疱がありました'], 'data+6 asc:14@t trust+.03@t', { sets: 'ec_pet_school_ok', next: 'ec_pet_dump@2' }),
      C('close', ['停課兩週', 'Close the class for two weeks', '二週間の学級閉鎖'], ['孩子們回家了，牠也被帶回其中一個家', 'The children go home, and so does the animal, to one of their houses', '子どもたちは帰宅し、動物も、そのうちの一軒へ引き取られました'], 'npi:schools:2:14@t data+2 seed+4@t', { next: 'ec_pet_dump@2' }),
      C('quiet', ['低調處理，不通知其他家長', 'Handle it quietly and tell no other parents', '目立たないように処理し、ほかの保護者には知らせない'], ['第五天，一位家長在社群上貼了照片', 'On day five a parent posts a photograph online', '五日目、ある保護者が写真を投稿しました'], 'info+.04@r trust-.04@t', { next: 'ec_pet_dump@2' }),
    ]),

  E('ec_pet_dump', '1-6', 'zoonotic', { pov: 'centre_director', chain: true, tags: 'ecommerce pets risk-communication', w: 1 },
    ['公園裡的籠子', 'The cages in the park', '公園に置かれた籠'],
    ['新聞出來之後的第二天早上，公園、校園角落、河堤邊，一共撿到四十一隻。有的在籠子裡，有的沒有。\n\n棄養讓事情變得更難：動物散開、接觸者變多、撿到的人不知道風險。訊息的下一句話，會決定明天會不會有第二波。',
      'The morning after the news breaks, forty-one animals are collected from parks, school grounds and the river bank. Some are in cages, some are not.\n\nAbandonment makes everything harder: the animals disperse, the contacts multiply, and whoever picks one up does not know the risk. The next sentence of the message decides whether there is a second wave tomorrow.',
      '報道の翌朝、公園、校庭の隅、河川敷で、合わせて四十一匹が回収されました。籠に入っているものも、いないものもあります。\n\n遺棄はすべてを難しくします。動物は散らばり、接触者は増え、拾った人は危険を知りません。次に発する一文が、明日の第二波の有無を決めます。'],
    [
      C('bring', ['公告收容管道：帶來就收、不留資料、不罰，並提供替代照護', 'Announce a surrender route: bring it in, no details taken, no penalty, and care provided', '引き取りの窓口を告知する。持ってくれば受け取る、記録も罰もなし、世話も引き受ける'], ['第三天，收容量從四十一變成一百零六，公園是零', 'By day three the shelters hold a hundred and six, and the parks none', '三日目、収容は四十一から百六に、公園はゼロになりました'], 'trust+.04@r data+6 econ-.001@r', { cost: [3, 0], sets: 'ec_pet_surrender', next: 'ec_pet_platform@2' }),
      C('fine', ['強調棄養違法，加強稽查', 'Stress that abandonment is illegal and step up enforcement', '遺棄は違法だと強調し、取り締まりを強める'], ['籠子變少了，動物沒有', 'Fewer cages, and the same number of animals', '籠は減りました。動物は減っていません'], 'trust-.02@r seed+8@r', { next: 'ec_pet_platform@2' }),
      C('care', ['請獸醫公會協助設置臨時照護點', 'Ask the veterinary association to help run temporary care points', '獣医師会に、臨時の預かり拠点を手伝ってもらう'], ['十一家診所自願加入，排班表是他們自己排的', 'Eleven clinics volunteer, and write their own rota', '十一の動物病院が名乗り出て、当番表は自分たちで作りました'], 'local+4 data+4 hcw+.02@r', { cost: [2, 0], next: 'ec_pet_platform@2' }),
    ]),

  E('ec_pet_platform', '1-6', 'zoonotic', { pov: 'centre_director', chain: true, tags: 'ecommerce pets governance', w: 1 },
    ['平台在國外，包裹在這裡', 'The platform is abroad; the parcels are here', 'プラットフォームは国外、小包はここ'],
    ['那個境外電商平台設在另一個國家，客服只有線上表單。我們可以請求下架，但是沒有管轄權；可以請海關加強，但是品名寫「玩具」。\n\n法務同仁說了一句很實際的話：「我們改不了平台，我們可以改的是：買的人在哪裡被攔下來，以及他知不知道自己在買什麼。」',
      'The marketplace is registered in another country and its only support channel is a web form. We can request removal without jurisdiction to compel it; we can ask customs to look harder at parcels declared as "toys."\n\nThe legal officer puts it plainly: "We cannot change the platform. We can change where the buyer is stopped, and whether the buyer knows what they are buying."',
      'その電子商取引の場は別の国に登記され、窓口は入力フォームだけです。掲載の削除を求めることはできても、強制する管轄はありません。税関に強化を頼むことはできますが、品名は「おもちゃ」です。\n\n法務の担当が現実的なことを言いました。「プラットフォームは変えられません。変えられるのは、買い手がどこで止められるかと、自分が何を買っているかを知っているかどうかです」。'],
    [
      C('customs', ['與關務建立風險指標，針對特定寄件型態提高查驗', 'Work with customs on risk indicators for certain consignment patterns', '税関と危険指標をつくり、特定の発送の型の検査を増やす'], ['第一個月，攔下十九個包裹，其中四個是活體', 'In the first month nineteen parcels are stopped, four of them with live animals', '最初の一か月で十九個を差し止め、うち四個は生きた動物でした'], 'surv.border+1 data+6 local+3', { sets: 'ec_pet_border', next: 'ec_pet_influencer@2' }),
      C('takedown', ['正式請求下架並知會國際窗口', 'Make a formal removal request and notify the international channel', '正式に削除を要請し、国際的な窓口にも通報する'], ['頁面下架了。三天後，同樣的照片出現在另一個網域', 'The page comes down. Three days later the same photographs appear on another domain', 'ページは消えました。三日後、同じ写真が別のドメインに現れます'], 'intl+3 data+2 info+.01@r', { next: 'ec_pet_influencer@2' }),
      C('ban', ['要求全面禁止所有外來寵物交易', 'Demand a blanket ban on all exotic pet trading', 'すべての外来ペット取引の全面禁止を求める'], ['合法的業者先受影響，地下的沒有', 'The licensed traders feel it first. The underground ones do not', '先に影響を受けたのは正規の業者で、地下のほうではありません'], 'econ-.002@r trust-.02@r data+1', { next: 'ec_pet_influencer@2' }),
    ]),

  E('ec_pet_influencer', '1-6', 'zoonotic', { pov: 'centre_director', chain: true, tags: 'ecommerce pets communication', w: 1 },
    ['拍那支影片的人', 'The person who made the video', 'あの動画を撮った人'],
    ['那支四百萬次的影片，是一位二十三歲的創作者拍的。她沒有賣動物，也沒有拿錢，她只是覺得牠可愛。現在留言區在罵她。\n\n她主動寫信給我們，問：「我可以做什麼？」這是一個真正的機會，也可能變成另一場災難——如果我們把她當成被告。',
      'The four-million-view video was made by a creator of twenty-three. She sold nothing and was paid nothing; she simply thought the animal was sweet. Now her comments are full of abuse.\n\nShe writes to us herself and asks what she can do. This is a real opportunity, and it can become another disaster if we treat her as a defendant.',
      '四百万回の動画を撮ったのは、二十三歳の投稿者でした。動物を売ってもおらず、報酬も受けていません。かわいいと思っただけです。今、コメント欄は彼女への非難で埋まっています。\n\n彼女のほうから手紙が来ました。「私に何ができますか」。これは本当の好機であり、彼女を被告のように扱えば、もう一つの災いにもなります。'],
    [
      C('with', ['和她一起做三支短片：怎麼照顧、怎麼就醫、不要棄養', 'Make three short videos with her: how to care, when to see a doctor, do not abandon', '彼女と一緒に短い動画を三本作る。世話の仕方、受診の目安、手放さないこと'], ['第一支片三天一百二十萬次。收容量的曲線當週下降', 'The first is seen 1.2 million times in three days. The surrender curve falls that week', '一本目は三日で百二十万回。その週、持ち込みの曲線が下がりました'], 'info-.05@r trust+.04@r data+4', { sets: 'ec_pet_creator', next: 'ec_pet_second@2' }),
      C('official', ['發布官方新聞稿與懶人包', 'Publish an official release and an explainer', '公式の発表資料とまとめを出す'], ['寫得很好。觸及人數是三萬', 'Very well written. It reaches thirty thousand people', 'よく書けています。届いたのは三万人でした'], 'info-.02@r data+2', { next: 'ec_pet_second@2' }),
      C('blame', ['公開點名該影片是疫情源頭', 'Name the video publicly as the origin of the outbreak', 'その動画を感染の発端として公に名指しする'], ['那天晚上，她把帳號關了。留言的人去找下一個', 'That night she closes her account. The commenters find someone else', 'その夜、彼女はアカウントを消しました。非難する人たちは、次の誰かを探します'], 'info+.04@r trust-.03@r', { next: 'ec_pet_second@2' }),
    ]),

  E('ec_pet_second', '2-6', 'zoonotic contact', { pov: 'epi_physician', chain: true, tags: 'ecommerce pets transmission', w: 1 },
    ['第一個沒有碰過動物的人', 'The first patient who never touched an animal', '動物に触れていない最初の患者'],
    ['第十九位個案是一位七十歲的女性，她沒有養、沒有摸、沒有去過寵物店。她的孫女上個月住過她家五天。\n\n這代表什麼，要很小心地說：有限度的人傳人，和「會像流感一樣傳開」，是完全不同的兩件事；但是如果我們說得太保守，照顧者就不會戴手套。',
      'Case nineteen is a woman of seventy who kept no animal, touched none, and never went to a pet shop. Her granddaughter stayed with her for five days last month.\n\nWhat this means must be said carefully. Limited person-to-person transmission and "spreading like influenza" are entirely different things; but if it is put too cautiously, carers will not wear gloves.',
      '十九例目は七十歳の女性です。飼ってもおらず、触れてもおらず、ペット店にも行っていません。先月、孫娘が五日間泊まっていました。\n\nこれが何を意味するかは、慎重に言わねばなりません。限定的な人から人への感染と、「インフルエンザのように広がる」ことは、まったく別です。ただ、控えめに言いすぎれば、介護する人は手袋をしません。'],
    [
      C('both', ['同時說兩句話：傳播有限、但是照顧者要有防護與指引', 'Say both things: transmission is limited, and carers need protection and guidance', '二つを同時に言う。感染は限定的、ただし介護する人には防護と手引きが要る'], ['家屬指引當晚發出，第二天有四十通詢問電話', 'The guidance goes out that night; forty calls come the next day', '家族向けの手引きをその夜に出すと、翌日、問い合わせが四十件ありました'], 'data+6 trust+.03@r hcw+.02@r', { sets: 'ec_pet_h2h', next: 'ec_pet_close@3' }),
      C('calm', ['強調「不會人傳人」，避免恐慌', 'Insist that it does not pass between people, to avoid panic', '「人から人にはうつらない」と強調し、不安を避ける'], ['第二十三例是照顧她的媳婦', 'Case twenty-three is the daughter-in-law who cared for her', '二十三例目は、彼女を介護していた嫁でした'], 'info-.02@r seed+7@r cred-.03', { next: 'ec_pet_close@3' }),
      C('wait', ['等更多證據再說明', 'Wait for more evidence before saying anything', 'もっと証拠がそろってから説明する'], ['媒體先說了，而且說錯了', 'The media say it first, and say it wrong', '先に言ったのは報道で、しかも誤っていました'], 'info+.03@r cred-.02', { next: 'ec_pet_close@3' }),
    ]),

  E('ec_pet_close', '2-7', 'zoonotic', { pov: 'centre_director', chain: true, tags: 'ecommerce pets endgame', w: 1 },
    ['最後一隻找不到的動物', 'The last animal that cannot be found', '最後まで見つからない一匹'],
    ['九十四隻裡找到八十九隻。剩下五隻：兩隻據說被放到山區，一隻賣到另一個縣市，兩隻完全沒有下落。\n\n疫情的尾巴已經很細了，但是尾巴從來不是零。現在要決定的是：什麼時候停止、用什麼條件停止，以及留下什麼給下一次。',
      'Eighty-nine of ninety-four animals have been found. Of the remaining five, two are said to have been released in the hills, one was sold on to another county, and two are simply gone.\n\nThe tail of the outbreak is thin now, and a tail is never zero. What must be decided is when to stop, on what conditions, and what to leave behind for next time.',
      '九十四匹のうち八十九匹が見つかりました。残り五匹のうち二匹は山に放されたと言われ、一匹は別の県市へ転売され、二匹は行方がわかりません。\n\n流行の尾は細くなりましたが、尾がゼロになることはありません。決めるべきは、いつ、どんな条件で終えるか、そして次のために何を残すかです。'],
    [
      C('rules', ['收尾並留下制度：共用通報線、海關風險指標、不罰的收容管道、獸醫的個案定義', 'Close it, and leave the system: one notification line, customs risk indicators, a no-penalty surrender route, a case definition for vets', '収束させ、仕組みを残す。共通の届出線、税関の危険指標、罰しない引き取り窓口、獣医向けの症例定義'], ['隔年，另一種動物的風潮來了。這一次，第一通電話在第三天就打進來', 'The next year another craze arrives. This time the first call comes on day three', '翌年、別の動物の流行が来ました。今度は、最初の電話が三日目に入りました'], 'data+8 local+5 trust+.04@r surv.ebs+1', { sets: 'ec_pet_legacy' }),
      C('declare', ['宣布疫情結束，維持被動監測', 'Declare the outbreak over and keep passive surveillance', '終息を宣言し、受動的な監視を続ける'], ['四個月後，山區出現兩例，沒有人記得那兩隻', 'Four months later two cases appear in the hills. Nobody remembers those two animals', '四か月後、山間部で二例。あの二匹のことは、誰も覚えていません'], 'conf+3 p(.45){seed+9@r}'),
      C('hunt', ['投入資源繼續找那五隻', 'Keep spending to find the last five', '残り五匹を探し続けるために資源を投じる'], ['找到一隻。另外四隻的時間，花掉了下一季的預算', 'One is found. The other four cost the next quarter\'s budget', '一匹見つかりました。残り四匹に、翌期の予算が消えました'], 'funds-4 data+2 burn+4', { cost: [4, 0] }),
    ]),
];
