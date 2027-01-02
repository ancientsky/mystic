// Callbacks: agreements made in one coordination event return, sometimes in another region, because habits travel by telephone.
import { E, C } from '../dsl.js';

export const COORD_CALLBACKS = [
  E('co_cb_days_rule', '3-6', 'any', { pov: 'bureau_chief', r: 'kaoping', c: 'PEN', cast: 'co_yen', when: 'f.co_days_rule', tags: 'callback allocation', w: 2 },
    ['從連江傳來的算法', 'A sum that came from Matsu', '連江から伝わった計算式'],
    ['我是澎湖的顏科長。抗病毒藥要分了，我準備好要吵架，寫了三頁。結果配發表先到，欄位不是人口，也不是病例數，是「撐得了幾天」。澎湖那一格，已經填好十四天。我打去問是誰想的，區管說：「台北區先用的，為了連江。」我從來沒有見過連江的人。我把三頁撕掉，然後看到綠島只有五天。',
      'Section Chief Yen, Penghu. Antivirals are to be shared out, and I have three pages ready for a fight. The table arrives first. Its columns are neither population nor cases but "how many days could you last." Beside Penghu someone has already entered fourteen. I ring to ask whose idea it was. "The Taipei Regional Center started it," they say, "for Matsu." I have never met anyone from Matsu. I tear up the three pages. Then I notice that Green Island has only five.',
      '澎湖の顔課長です。抗ウイルス薬の配分が始まるので、争うつもりで三ページ書きました。ところが配分表が先に届き、欄は人口でも患者数でもなく「何日持つか」。澎湖の欄には、もう十四日と入っていました。誰の案かと電話で聞くと「台北区が連江のために始めた」とのこと。連江の人には会ったこともありません。三ページは破りました。そして、緑島が五日しかないことに気づきました。'],
    [
      C('give', ['「我們十天就夠。四天給綠島。」', '"Ten will do for us. Give four to Green Island."', '「うちは十日で足ります。四日分は緑島へ」'], ['綠島回了一箱魚。寄錯地方，寄到連江去了', 'Green Island sends a crate of fish in thanks. By mistake it goes to Matsu', '緑島からお礼の魚が一箱。間違って連江に届きました'], 'rel+1 trust+.03@r local+3 tx:14@t'),
      C('keep', ['十四天收下，寫信請中央補綠島', 'Take the fourteen, and write asking the capital to make up Green Island\'s share', '十四日分を受け取り、緑島の分を補うよう中央に手紙を書く'], ['補了。晚了九天', 'It is made up, nine days late', '補われました。九日遅れで'], 'tx:21@t local+1'),
    ]),

  E('co_cb_one_visit', '3-6', 'any', { pov: 'health_nurse', r: 'south', c: 'TNN CYI YUN', cast: 'so_yu', when: 'f.co_one_visit', tags: 'callback quiet-good', w: 2 },
    ['只按一次門鈴', 'The bell rings once', '呼び鈴は一度だけ'],
    ['新規定：一戶只按一次門鈴，一組人，代表三個單位。今天輪到我，衛生所的。背心上有三個標誌，縫得有點歪，是玉姐自己縫的。開門的先生剛失去弟弟，他往我身後看，問：「其他人呢？」我說沒有其他人了，只有我。他站了一會兒，把門整個打開：「那妳進來坐。我只想講一次。」',
      'The new rule: one household, one ring of the bell, one team speaking for three agencies. Today it is my turn, from the health station. There are three badges on my vest, a little crooked, because Sister Yu sewed them on herself. The man who opens the door has just lost his brother. He looks past me. "Where are the others?" There are no others, I say, only me. He stands there for a moment, and then opens the door wide. "Come in and sit down, then. I only want to tell it once."',
      '新しい決まりです。一軒につき呼び鈴は一度、一組が三つの機関を代表する。今日は衛生所の私の番です。ベストの三つの記章が少し曲がっているのは、玉さんが自分で縫いつけたから。扉を開けたのは、弟さんを亡くしたばかりの男性でした。私の後ろを見て「ほかの人は？」と聞きます。いません、私だけです。彼はしばらく立ち、それから扉を大きく開けました。「じゃあ、入って座ってください。一度だけ、話したいんです」。'],
    [
      C('listen', ['坐下，先不拿出表格', 'Sit down, and leave the form in the bag for now', '座る。調査票は、まだ出さない'], ['他講了一小時。十七題，他自己全部回答了', 'He talks for an hour and answers all seventeen questions unasked', '一時間話しました。十七の質問に、聞かれる前に全部答えて'], 'data+5 trust+.04@t rel+1 asc:14@t'),
      C('photo', ['請他先說說弟弟', 'Ask him to tell you about his brother first', 'まず、弟さんのことを聞かせてもらう'], ['冰箱上有照片。背景是我們一直找不到的那間卡拉OK', 'There is a photograph on the fridge. Behind him is the karaoke bar we have been looking for', '冷蔵庫に写真がありました。背景は、ずっと探していたカラオケ店でした'], 'data+3 trust+.03@t asc:21@t burn+1'),
    ]),

  E('co_cb_who_by_when', '7', 'any', { pov: 'centre_director', r: 'south', cast: 'co_hou', when: 'f.co_who_by_when', tags: 'callback aftermath quiet-good', w: 3 },
    ['第一條的測試', 'Line one is put to the test', '一行目が試される日'],
    ['一年後，另一所國小，另一位孩子發燒。我還沒看完通報，系統已經跳出一行字：「決定人：侯局長。期限：今日十六時。」十五點四十分，另一行字出現：「停課兩班。侯。」沒有會議，沒有「研議」。我打電話去，侯局長說：「我手有點抖。原來一個人決定，是這種感覺。」我說我知道。我們兩個都沒有掛電話。',
      'A year later, at another primary school, another child has a fever. Before I finish reading the report a line appears on the screen. "Decision: Director Hou. By: 16:00 today." At twenty to four there is another. "Close two classes. Hou." No meeting, and no "under study." I ring. "My hand shook a little," says Hou. "So this is what it\'s like when one person decides." I know, I say. Neither of us hangs up.',
      '一年後、別の小学校で、別の子どもが熱を出しました。報告を読み終える前に、画面に一行現れます。「決定者：侯局長。期限：本日十六時」。十五時四十分、もう一行。「二クラス休み。侯」。会議も「検討中」もありません。電話をかけると、侯局長が言いました。「手が少し震えたよ。一人で決めるというのは、こういう感じなんだな」。わかります、と答えました。二人とも、電話を切りませんでした。'],
    [
      C('stay', ['「不是一個人。下次震的時候，打給我。」', '"You weren\'t alone. Next time it shakes, ring me."', '「一人ではありません。次に震えたら、電話をください」'], ['那個孩子三天後退燒了。她不知道這一切', 'Three days later the child\'s fever is gone. She knows nothing of any of this', 'その子の熱は三日後に下がりました。こんなことがあったとは、知りません'], 'rel+2 local+4 hcw+.03@r'),
      C('all', ['把這一條寫進全國範本', 'Write that line into the national template', 'この一行を全国のひな形に入れる'], ['有三個縣市來電，問可不可以寫「某單位」。不可以', 'Three counties ring to ask if it may say "the relevant unit." It may not', '三つの県市から「担当部署」と書いてよいかと問い合わせが来ました。だめです'], 'data+4 local+3 cred+.01', { cost: [0, 1] }),
    ]),

  E('co_cb_household', '3-6', 'any', { pov: 'investigator', r: 'north', c: 'MIA HSQ', cast: 'co_fan no_peng', when: 'f.co_household_rule', tags: 'callback jurisdiction', w: 2 },
    ['便當盒蓋上的規則', 'The rule from the lid of a lunch box', '弁当のふたに書かれた規則'],
    ['范科長傳來一張模糊的照片：一個便當盒蓋，上面用原子筆寫著「以家為單位，誰先知道誰負責到底」。「東部那邊傳來的，」范科長小聲說，「我和新竹縣覺得可以照抄。」今天正好有一家人，爸爸在頭份，媽媽帶孩子住竹東，奶奶住三灣。照舊的分法，這一家要拆成三個案子。彭姐問：「他們家，今天是誰先接到電話？」',
      'Section Chief Fan sends a blurred photograph of a lunch-box lid. On it, in ballpoint: "The household is one unit, and whoever hears first sees it through." "It came from the east," says Fan softly. "Hsinchu County and I think we could simply copy it." As it happens, there is a family today. The father is in Toufen, the mother lives with the children in Zhudong, and the grandmother is in Sanwan. By the old rule they would be three separate files. "Who took the first call about them?" asks Sister Peng.',
      '范課長からぼやけた写真が届きました。弁当のふたに、ボールペンで「家族を一つの単位とし、先に知ったほうが最後まで担当する」。「東部から回ってきたんです」と范課長が小声で言います。「新竹県と、そのまままねようかと」。ちょうど今日、そういう家族がいました。父は頭份、母と子は竹東、祖母は三湾。これまでの分け方なら三つの案件です。彭さんが聞きました。「この一家、今日最初に電話を受けたのは誰？」。'],
    [
      C('peng', ['「是我。」彭姐接下全家，三地只當她的手腳', '"I did." Sister Peng takes the whole family, and the three offices act as hands and feet', '「私です」。彭さんが一家を引き受け、三つの役所は手足として動く'], ['媽媽說，這是第一次沒有人問她「請問您是哪一案」', 'It is the first time, says the mother, that no one has asked which case she is', '母親は、「どの案件の方ですか」と聞かれなかったのは初めてだと言いました'], 'rel+1 data+4 trust+.03@r asc:14@r'),
      C('trial', ['先試辦一個月，再正式簽', 'Try it for a month before signing', '一か月試してから、正式に取り決める'], ['一個月後，沒有人記得以前是怎麼分的', 'A month later no one remembers how it used to be divided', '一か月後、前の分け方を覚えている人はいませんでした'], 'local+3 data+2'),
    ]),
];
