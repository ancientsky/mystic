// Field investigations, second pack, X: small early choices that come back later, by themselves.
import { E, C } from '../dsl.js';

export const FIELD2_CALLBACKS = [
  E('f2_cb_rights_card', '2-7', 'any', { pov: 'investigator', when: 'f.f2_rights_card', tags: 'callback migrant rights quiet-good', w: 2 },
    ['那張圖卡，護貝過了', 'Somebody had laminated the card', 'あの絵カードは、ラミネートされていた'],
    ['另一個縣市，另一間工廠，另一位疫調員。她傳照片給我：「這是你們做的嗎？」\n\n宿舍門後，貼著那張三種語言的圖卡，護貝過，邊角都磨白了。有人在最下面用原子筆加了第四種語言，還加了一句我們沒有寫的話。她請通譯翻給我看：「不要怕，先問。」',
      'Another county, another factory, another investigator, who sends me a photograph. "Did you people make this?"\n\nOn the back of a dormitory door is the picture card in three languages. It has been laminated, and the corners have worn white. At the bottom somebody has added a fourth language in ballpoint, and one sentence that we did not write. She has had it translated for me. "Don\'t be afraid. Ask first."',
      '別の県、別の工場、別の調査員から写真が届きました。「これ、そちらで作ったものですか」。\n\n寮の扉の裏に、三つの言語の絵カードがありました。ラミネートされ、角は白くすり切れています。下のほうに、誰かがボールペンで四つ目の言語を書き足し、私たちが書いていない一文も添えていました。通訳に訳してもらったそうです。「こわがらないで、まず聞いて」。'],
    [
      C('print', ['照他們的版本重印，那句話放最上面', 'Reprint it their way, with that sentence at the top', '彼らの版で刷り直し、その一文をいちばん上に置く'], ['五種語言，兩萬張。作者欄寫：很多人', 'Five languages, twenty thousand copies. Under "author" it says: many people', '五つの言語で二万枚。作成者の欄には「たくさんの人」'], 'trust+.03@h data+2', { cost: [1, 0] }),
      C('keep', ['把照片洗出來，放在抽屜裡', 'Have the photograph printed, and keep it in the drawer', '写真を焼き、引き出しにしまっておく'], ['很累的那種日子，我會打開抽屜', 'On a certain kind of tired day I open that drawer', 'ひどく疲れた日には、その引き出しを開けます'], 'burn-6 trust+.01@t'),
    ]),

  E('f2_cb_notebook', '2-7', 'enteric contact any', { pov: 'health_nurse', when: 'f.f2_her_notebook', tags: 'callback disability early-warning', w: 2 },
    ['「阿勇今天又沒有去摸魚缸。」', '"Yung didn\'t touch the fish tank today."', '「阿勇さん、今日また水槽に触りません」'],
    ['下午四點，教養院的教保員自己打來。沒有人發燒，沒有人拉肚子。她只有這一句話。\n\n系統裡沒有這種通報項目。我翻了整個下拉選單，最接近的是「其他」。她在電話那頭有點不好意思：「可能沒什麼啦。可是上次，也是從這個開始的。」',
      'Four in the afternoon. The care worker at the residential home has rung of her own accord. Nobody has a fever, nobody has diarrhoea. She has only this one sentence.\n\nThe system has no such category. I go through the whole menu, and the closest is "other." She sounds a little embarrassed. "It\'s probably nothing. But last time it started with this too."',
      '午後四時、施設の職員が自分から電話をくれました。熱のある人も、下痢の人もいません。伝えたいのは、この一言だけでした。\n\nシステムにそんな届出項目はありません。一覧を最後まで見ても、いちばん近いのは「その他」です。電話の向こうで、彼女は少し恥ずかしそうでした。「何でもないかもしれません。でも前も、ここから始まったんです」。'],
    [
      C('go', ['選「其他」，然後出門', 'Choose "other," and set out', '「その他」を選び、出かける'], ['這一次在第二例就停住了。她在筆記本上寫：阿勇，摸魚缸，三次', 'This time it stops at the second case. In her notebook she writes: Yung, fish tank, three times', '今回は二例目で止まりました。彼女の手帳には「阿勇、水槽、三回」とありました'], 'data+4 asc:14@t trust+.02@t'),
      C('field', ['替系統爭取一個新欄位：「跟平常不一樣」', 'Get the system a new field: "different from usual"', 'システムに新しい欄を求める。「いつもと違う」'], ['加上了。第一年，最常使用它的是幼兒園老師', 'They add it. In the first year the people who use it most are kindergarten teachers', '加わりました。最初の年、いちばん使ったのは幼稚園の先生でした'], 'surv.ebs+1 data+2 burn+1'),
    ]),

  E('f2_cb_monkey', '2-7', 'any', { pov: 'investigator', when: 'f.f2_monkey', tags: 'callback logistics informal-network', w: 2 },
    ['阿猴傳來一段語音', 'A voice message from Monkey', '猿からの音声メッセージ'],
    ['凌晨一點十二分，語音，背景是輸送帶。「欸，我阿猴啦。你上次說有怪怪的就跟你講。今天來五個新的，從別的倉過來的，三個在咳，那邊的領班叫他們不要講。」\n\n他停了一下，壓低聲音：「我沒有要害人家沒工作喔。你處理的時候，漂亮一點。」',
      'Twelve minutes past one in the morning, a voice message, with the belt running behind it. "Hey, it\'s Monkey. You said to tell you if anything was funny. Five new ones today, from another warehouse. Three of them are coughing. Their foreman told them to keep quiet."\n\nHe waits a moment and lowers his voice. "I don\'t want anyone losing their job over this. So when you deal with it, do it nicely."',
      '午前一時十二分の音声。後ろでベルトが動いています。「もしもし、猿だけど。変なことがあったら言えって言ってたろ。今日、別の倉庫から新しいのが五人来て、三人咳してる。向こうの班長に、黙ってろって言われたんだと」。\n\n少し間があり、声が低くなります。「誰かの仕事をなくしたいわけじゃない。だからさ、うまくやってくれよ」。'],
    [
      C('nice', ['兩個倉庫同一天做「例行健檢」，有薪', 'A "routine health check" at both warehouses on the same day, on paid time', '二つの倉庫で同じ日に「定期の健診」。有給で'], ['沒有人知道是誰說的。阿猴傳來一個貼圖，是一隻猴子在鞠躬', 'Nobody knows who told. Monkey sends a sticker: a monkey, bowing', '誰が話したかは、知られませんでした。猿から届いたのは、お辞儀をする猿のスタンプです'], 'data+5 trust+.03@t asc:14@t', { cost: [1, 0] }),
      C('three', ['先聯絡那三位，請他們今晚就篩檢', 'Contact those three first and get them tested tonight', 'まずその三人に連絡し、今夜検査を受けてもらう'], ['三位都陽性。另一個倉庫的領班，第二天查了通話紀錄', 'All three are positive. The next day the foreman at the other warehouse goes through the call records', '三人とも陽性。翌日、向こうの倉庫の班長は通話記録を調べました'], 'data+4 asc:7@t trust-.01@t'),
      C('raid', ['會同勞檢，直接進那間倉庫', 'Go straight into that warehouse with the labour inspectors', '労働検査官とともに、その倉庫へ直接入る'], ['抓到了違規。阿猴的語音，再也沒有來過', 'We find the violations. There are no more voice messages from Monkey', '違反は見つかりました。猿からの音声は、二度と来ませんでした'], 'asc:14@t data-3 econ-.001@t'),
    ]),

  E('f2_cb_first_language', '2-7', 'any', { pov: 'investigator', when: 'f.f2_first_language', tags: 'callback interpreter language', w: 2 },
    ['第十九種答案', 'The nineteenth answer', '十九番目の答え'],
    ['「在家裡說什麼話？」那一格，今天寫著一個我沒有聽過的名字。查了，使用人口四千，在一座島上。\n\n病人八十一歲，是跟著女兒來的外婆，除了女兒，全台灣沒有人聽得懂她。而女兒，正是我們懷疑把病傳給她的人。女兒說：「你問，我翻。我一個字都不會改。」',
      'In the box marked "What do you speak at home?" there is a name I have never heard. I look it up. Four thousand people speak it, on one island.\n\nThe patient is eighty-one, a grandmother who came here with her daughter. Apart from the daughter there is nobody in Taiwan who can understand her. And the daughter is the person we think infected her. "You ask, and I\'ll translate," the daughter says. "I won\'t change a word."',
      '「家では何語を話しますか」の欄に、今日、聞いたことのない名前がありました。調べると、話す人は四千人、一つの島だけの言葉です。\n\n患者は八十一歳、娘についてきたおばあさんでした。娘のほかに、台湾で彼女の言葉がわかる人はいません。その娘が、うつした可能性のある人なのです。娘は言いました。「聞いてください、私が訳します。一字も変えません」。'],
    [
      C('trust', ['相信她。請她翻，也請她知道答案可能讓她難過', 'Trust her. Let her translate, and tell her that some of the answers may be hard to hear', '彼女を信じる。訳してもらい、つらい答えがあるかもしれないと先に伝える'], ['第六題，她停了很久，然後照原話翻了', 'At the sixth question she stops for a long time. Then she translates exactly what was said', '六つ目の質問で、彼女は長く止まりました。それから、そのままの言葉を訳しました'], 'data+4 trust+.03@t burn+1'),
      C('island', ['打視訊到那座島，找到衛生所的護理師幫忙', 'Make a video call to the island and find a nurse at the clinic to help', 'その島へビデオ電話をかけ、診療所の看護師に手伝ってもらう'], ['護理師認識她。她們先聊了二十分鐘的天氣和雞', 'The nurse knows her. For the first twenty minutes they talk about the weather and the chickens', '看護師は彼女の知り合いでした。最初の二十分は、天気と鶏の話でした'], 'data+4 intl+1 trust+.02@t', { cost: [1, 0] }),
      C('daughter', ['直接問女兒就好，不用再問外婆', 'Just ask the daughter; there is no need to go through her mother', '娘にだけ聞く。おばあさんには聞かない'], ['資料完整。外婆拉著我的袖子說了一句話，沒有人翻', 'The data are complete. The grandmother takes hold of my sleeve and says something. Nobody translates it', '記録はそろいました。おばあさんが私の袖を引いて何か言いました。誰も訳しませんでした'], 'data+1 trust-.02@t'),
    ]),

  E('f2_cb_paid_by_head', '3-7', 'any', { pov: 'epi_physician', r: 'south', when: 'f.f2_paid_by_head', tags: 'callback abattoir hearing occupational', w: 2 },
    ['他用剩下的那隻耳朵，聽完了簡報', 'He listened to the briefing with the ear he had left', '残ったほうの耳で、彼は説明を聞いた'],
    ['屠宰業安全講習，全縣七間場一起辦。講師生病請假，領班推了一個人上台：那位左耳聽不見的分切手，現在負責新人訓練。\n\n他不用投影片。他舉起一隻舊手套，給每個人看上面的刀痕：「這一刀，本來在我手上。」台下兩百個人。他說話很大聲，因為他聽不到自己。',
      'Safety training for the meat trade, all seven plants in the county together. The speaker is off sick, and the foreman pushes somebody on to the stage: the cutter who lost the hearing in his left ear, and who now trains the new people.\n\nHe has no slides. He holds up an old glove and shows everyone the knife marks on it. "This cut was going to be in my hand." There are two hundred people in front of him. He speaks very loudly, because he cannot hear himself.',
      '食肉処理業の安全講習、県内七か所の合同です。講師が病気で休み、班長が一人を壇上に押し出しました。左耳の聴力を失った、あの解体の職人です。今は新人の指導をしています。\n\nスライドはありません。古い手袋を掲げ、刃物の跡を皆に見せました。「この一太刀は、俺の手に入るはずだった」。客席は二百人。声がとても大きいのは、自分の声が聞こえないからです。'],
    [
      C('film', ['徵得他同意，錄下來，發到全國的場', 'With his consent, record it and send it to every plant in the country', '本人の同意を得て録画し、全国の処理場に送る'], ['一年後，豬鏈球菌的通報少了一半。影片音量不用調', 'A year later notifications of Streptococcus suis have halved. Nobody ever has to turn the volume up', '一年後、豚レンサ球菌の報告は半分になりました。音量を上げる必要は、ありません'], 'trust+.02@h data+2 asc:7@r'),
      C('aid', ['幫他申請職災補助，配助聽器', 'Help him claim occupational injury benefit and get a hearing aid', '労災の給付を申請し、補聴器を手に入れる手伝いをする'], ['他戴上之後說的第一句話是：「這裡怎麼這麼吵。」', 'The first thing he says when he puts it in is, "Is it always this noisy here?"', 'つけて最初の一言は「ここ、こんなにうるさかったのか」でした'], 'trust+.02@t burn-4'),
    ]),
];
