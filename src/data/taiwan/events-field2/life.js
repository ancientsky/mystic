// Field investigations, second pack, IX: the investigator's own life, and what is handed on.
import { E, C } from '../dsl.js';

export const FIELD2_LIFE = [
  E('f2_li_first_child', '0-7', 'any', { pov: 'centre_director', tags: 'child-death staff-care supervision', w: 1.2 },
    ['她把那張單子填得非常整齊', 'She filled in the form very neatly', '彼女はその用紙を、とても丁寧に書いた'],
    ['疫調員小寧，二十六歲，第一次遇到孩子過世。四歲，從發病到離開三十一個小時。小寧昨天去了醫院、去了家裡、去了幼兒園，晚上十一點把報告交出來，一個錯字都沒有。\n\n今天早上她準時上班，幫大家買了早餐。她在影印機前面站著，機器印完很久了，她沒有把紙拿起來。',
      'Hsiao-Ning is twenty-six, and this was the first time a child had died. Four years old, thirty-one hours from the first symptom to the end. Yesterday Hsiao-Ning went to the hospital, the home and the kindergarten, and handed in the report at eleven at night without a single wrong character.\n\nThis morning Hsiao-Ning came in on time, with breakfast for everybody, and is now standing at the copier. It finished some time ago. The paper is still lying there.',
      '調査員の小寧さんは二十六歳。子どもの死に向き合うのは初めてでした。四歳、発症から三十一時間。昨日は病院と家と幼稚園を回り、夜十一時に、誤字一つない報告書を出しました。\n\n今朝は時間どおりに来て、皆の朝食まで買ってきてくれました。今、コピー機の前に立っています。印刷はとうに終わっているのに、紙を取ろうとしません。'],
    [
      C('walk', ['把紙拿起來，說：「陪我去走一走。」什麼都不問', 'Pick up the paper. "Come for a walk with me." Ask nothing', '紙を取って言う。「少し一緒に歩こう」。何も聞かない'], ['走到第二圈，小寧說：「幼兒園的室內鞋櫃，還有她的名字。」', 'On the second time round Hsiao-Ning says, "Her name is still on the shoe cupboard at the kindergarten."', '二周目で、小寧さんが言いました。「幼稚園の靴箱に、まだ名前があるんです」'], 'burn-6 ly+1', { sets: 'f2_second_lap', next: 'f2_li_handover@90' }),
      C('mine', ['跟小寧講我的第一個，我還記得那個孩子的生日', 'Tell Hsiao-Ning about my own first. I still know that child\'s birthday', '私の最初の子の話をする。誕生日を、今も覚えている'], ['小寧問：「會過去嗎？」我說不會，但是會找到地方放', '"Does it pass?" "No," I say. "But you find somewhere to put it."', '「いつか消えますか」。消えない、でも置き場所は見つかる、と答えました'], 'burn-5 hcw+.01@t', { next: 'f2_li_handover@90' }),
      C('work', ['派件輕一點的工作給小寧，讓小寧忙一點', 'Give Hsiao-Ning something lighter, and keep the days busy', '軽めの仕事を渡し、忙しくしていてもらう'], ['小寧做得很好，一直都做得很好。三個月後遞了辭呈', 'Hsiao-Ning does it well, as always. Three months later there is a letter of resignation', '小寧さんはよくやりました。いつもそうでした。三か月後、辞表が出ました'], 'burn+4 data+1'),
    ]),

  E('f2_li_handover', '0-7', 'any', { pov: 'investigator', chain: true, tags: 'mentoring callback' },
    ['影印機前面，站著另一個人', 'Someone else is standing at the copier', 'コピー機の前に、別の人が立っている'],
    ['這一次是新來的同事，第一個孩子，兩歲。他把報告交得很整齊。他站在影印機前面，機器已經停了。\n\n我還沒有站起來，小寧已經走過去了。小寧把紙拿起來，說：「陪我去走一走。」他們出門的時候，我看見小寧回頭，看了我一眼。',
      'This time it is a new colleague, and a first child, aged two. The report is very neat. He is standing at the copier, and the machine has stopped.\n\nBefore I am out of my chair Hsiao-Ning has walked over and picked up the paper. "Come for a walk with me." On the way out Hsiao-Ning turns round and looks at me, once.',
      '今度は新しい同僚でした。初めての子どもの死、二歳です。報告書はとても丁寧でした。彼はコピー機の前に立ち、機械はもう止まっています。\n\n私が立ち上がる前に、小寧さんが歩いて行きました。紙を取って言います。「少し一緒に歩こう」。出て行くとき、小寧さんは振り向いて、一度だけ私を見ました。'],
    [
      C('stay', ['留在座位上，幫他們接電話', 'Stay at my desk and answer their telephones', '席に残り、二人の電話に出る'], ['一共十一通。沒有一通不能等', 'Eleven calls. Not one of them could not have waited', '全部で十一本。待てない電話は、一本もありませんでした'], 'burn-6 ly+1'),
      C('write', ['把這件事寫進新人手冊，只寫一行', 'Put it in the newcomers\' handbook, in one line', '新人の手引きに、一行だけ書き加える'], ['「機器停了還站著的人，去陪他走一走。」', '"If someone is still standing there after the machine has stopped, take them for a walk."', '「機械が止まっても立っている人がいたら、一緒に歩くこと」'], 'burn-4 hcw+.01@h data+1'),
    ]),

  E('f2_li_sued', '0-7', 'any', { pov: 'investigator', tags: 'complaint lawsuit legal-support', w: 1.1 },
    ['掛號信，收件人是我的名字', 'A registered letter, addressed to me by name', '書留。宛名は、私の名前'],
    ['不是寄給機關，是寄給我。一位隔離過的民眾告我妨害自由，附上四十頁，其中有一頁是我那天打給他的電話逐字稿。我說：「先生，這是規定。」我說了四次。\n\n法制說這很常見，不會有事。可是傳票上的日期，是我女兒畢業典禮那天。',
      'It has not been sent to the agency. It has been sent to me. A man who was quarantined is suing me for unlawful restraint, with forty pages attached. One of them is a transcript of the call I made to him that day. "Sir, those are the rules," I said. I said it four times.\n\nThe legal office says it is common, and nothing will come of it. The date on the summons is the day of my daughter\'s graduation.',
      '機関宛てではなく、私宛てでした。隔離を受けた男性が、自由を侵害されたとして私を訴えています。添付は四十ページ。その一枚は、あの日の電話の書き起こしです。「規則ですので」と私は言っていました。四度も。\n\n法務は、よくあることで大丈夫だと言います。でも出頭の日は、娘の卒業式の日でした。'],
    [
      C('read', ['把那頁逐字稿讀完，然後寫一封信給他，不是答辯', 'Read the transcript to the end, and then write to him. It is not a defence', '書き起こしを最後まで読み、彼に手紙を書く。答弁ではなく'], ['他撤了。他說他只是想聽一次，不是「這是規定」的話', 'He withdraws it. All he had wanted, he says, was to hear once something that was not "those are the rules"', '彼は訴えを取り下げました。「規則です」ではない言葉を、一度聞きたかっただけだと'], 'trust+.02@h burn-1', { sets: 'f2_not_the_rules' }),
      C('office', ['請機關律師出庭，並要求建立同仁涉訟的協助制度', 'Have the agency\'s lawyer appear, and ask for a system to support staff who are sued', '機関の弁護士に出てもらい、職員が訴えられたときの支援制度を求める'], ['不起訴。我坐在第三排，看到女兒上台', 'The case is dropped. I am in the third row when my daughter walks on to the stage', '不起訴になりました。三列目から、壇上の娘を見ました'], 'burn-3 ly+1', { cost: [1, 0] }),
      C('alone', ['自己處理，不要讓大家擔心', 'Deal with it myself, and not worry anyone', '自分で対処する。皆に心配をかけない'], ['不起訴。之後每次打電話，我都先想一下會不會被錄音', 'The case is dropped. Every time I ring somebody now, I first think about being recorded', '不起訴でした。それ以来、電話のたびに、録音されているかを先に考えます'], 'burn+5 data-1'),
    ]),

  E('f2_li_after_festival', '0-7', 'any', { pov: 'bureau_chief', urgent: true, tags: 'neutrality political-pressure disclosure timing', w: 1.3 },
    ['「可不可以，等燈會結束再講？」', '"Could it wait until the lantern festival is over?"', '「灯会が終わってから、では駄目か」'],
    ['首長沒有叫我隱瞞，他很小心，他說的是「時機」。燈會還有三天，三百攤，兩年的準備，很多人靠這三天過這一年。群聚目前是六個人，也許真的不會變大。\n\n他的幕僚把門關上，說：「沒有人要你說謊。」我桌上有兩份稿子，內容一字不差，只有日期不一樣。',
      'The mayor has not asked me to hide anything. The word used, with some care, was "timing." The lantern festival has three days to run: three hundred stalls, two years of preparation, many people who live all year on these three days. The cluster is six people, and perhaps it really will not grow.\n\nAn aide closes the door. "Nobody is asking you to lie." There are two drafts on my desk. They are the same, word for word. Only the date is different.',
      '首長は、隠せとは言いませんでした。慎重に選んだ言葉は「時機」です。灯会はあと三日。屋台は三百、準備に二年、この三日で一年を暮らす人も大勢います。集団発生は今のところ六人で、本当に広がらないかもしれません。\n\n側近が扉を閉めて言いました。「嘘をつけとは、誰も言っていません」。机には原稿が二つあります。一字一句同じで、違うのは日付だけです。'],
    [
      C('today', ['今天發。同時端出能讓燈會繼續辦的做法', 'Issue it today, together with a way for the festival to go on', '今日出す。あわせて、灯会を続けられる方法も示す'], ['首長生了兩天氣。第三天，他在會場幫忙發口罩', 'The mayor is angry for two days, and on the third is at the site, handing out masks', '首長は二日間怒り、三日目には会場でマスクを配っていました'], 'trust+.03@h conf+1 local-1 pc-1 data+2', { sets: 'f2_same_words' }),
      C('minute', ['請他把「等燈會結束」寫成書面', 'Ask for "until the festival is over" in writing', '「灯会が終わってから」を、書面にしてもらう'], ['他看了我很久，說：「那就今天發吧。」', 'A long look, and then, "Issue it today, then."', '首長は長いあいだ私を見て、言いました。「では、今日出そう」'], 'trust+.02@h local-2 ly+1'),
      C('wait', ['三天而已，也許真的不會變大', 'It is only three days, and perhaps it will not grow', 'たった三日だ。本当に広がらないかもしれない'], ['沒有變大。從那天起，他們知道我可以等', 'It does not grow. From that day on, they know that I can be made to wait', '広がりませんでした。その日から、彼らは私が待てる人間だと知りました'], 'trust-.02@h conf-1 local+2 p(.35){seed+12@r trust-.03@h}'),
    ]),

  E('f2_li_paper', '0-7', 'any', { pov: 'epi_physician', tags: 'publication consent identifiability ethics', w: 1.2 },
    ['論文裡，那位五十七歲的女性', 'The fifty-seven-year-old woman in the paper', '論文の中の、五十七歳の女性'],
    ['國際期刊接受了，條件是「請補充個案細節」。審查人是對的，細節會讓別的國家更早認出這個病。\n\n我寫：五十七歲女性，某山區，養蘭花，獨居，先生三年前過世。沒有名字。可是那個村只有四十戶，只有一個人養蘭花。英文期刊，村裡沒有人會看。我是這樣告訴自己的。',
      'An international journal has accepted it, on condition that we "provide further clinical detail." The reviewer is right. The detail will help other countries to recognise the disease sooner.\n\nI write: a fifty-seven-year-old woman from a mountain area, a grower of orchids, living alone, widowed three years ago. There is no name. But there are forty households in that village, and one of them grows orchids. It is an English journal. Nobody there will read it. That is what I tell myself.',
      '国際誌に採用されました。条件は「症例の詳細を補うこと」。査読者は正しいのです。詳しく書けば、ほかの国がこの病気に早く気づけます。\n\n私は書きます。五十七歳女性、ある山間部、蘭の栽培、一人暮らし、三年前に夫と死別。名前はありません。でもあの村は四十戸で、蘭を育てているのは一人だけです。英語の雑誌だから、村では誰も読まない。そう自分に言い聞かせています。'],
    [
      C('ask', ['帶著翻譯好的稿子去找她，一段一段唸給她聽', 'Take her the manuscript in translation, and read it to her paragraph by paragraph', '訳した原稿を持って彼女を訪ね、一段落ずつ読んで聞かせる'], ['她刪掉了先生，留下了蘭花：「那個可以寫，我種得很好。」', 'She takes out her husband, and leaves in the orchids. "You can put that. I grow them well."', '彼女は夫のくだりを消し、蘭は残しました。「それは書いていいよ。上手に育ててるから」'], 'trust+.02@t intl+2 data+2 burn+1', { sets: 'f2_orchids', next: 'f2_li_paper_reader@60' }),
      C('blur', ['年齡改區間，刪掉蘭花與喪偶，跟編輯解釋理由', 'Give an age range, cut the orchids and the widowhood, and tell the editor why', '年齢は幅にし、蘭と死別を削り、編集者に理由を説明する'], ['編輯同意了，並且改了投稿須知', 'The editor agrees, and changes the instructions for authors', '編集者は了承し、投稿規定を改めました'], 'intl+3 data+2 priv-1', { next: 'f2_li_paper_reader@60' }),
      C('full', ['照審查意見補上，匿名就夠了', 'Add it as the reviewer asks. Anonymity is enough', '査読者の求めどおり書き足す。匿名で十分だ'], ['她女兒在國外念書。她女兒看得懂英文', 'Her daughter is studying abroad. Her daughter reads English', '彼女の娘は外国で勉強しています。娘は、英語が読めます'], 'intl+3 data+3 priv+4 trust-.03@t'),
    ]),

  E('f2_li_paper_reader', '0-7', 'any', { pov: 'epi_physician', chain: true, tags: 'publication callback international' },
    ['凌晨三點，一封來自另一個半球的信', 'Three in the morning, a letter from the other hemisphere', '午前三時、もう一つの半球からの手紙'],
    ['一間小醫院的醫師，在我找了一下才找到的國家。「我們有三位病人，和您論文裡寫的一樣。我們本來以為是別的病。他們現在好多了。」\n\n附件有一張照片，三個人站在病房外面，臉都仔細地遮起來了。信的最後寫著：「謝謝您寫了您不確定的部分。我就是在那一段認出來的。」',
      'A doctor in a small hospital, in a country that I had to look up. "We have three patients like the one in your paper. We had thought it was something else. They are much better now."\n\nAttached is a photograph of three people standing outside a ward, their faces carefully covered. The letter ends, "Thank you for writing about the parts you were not sure of. That was where I recognised it."',
      '地図で探してようやく見つけた国の、小さな病院の医師からでした。「先生の論文と同じ患者が三人います。別の病気だと思っていました。今はずいぶん良くなりました」。\n\n添付の写真には、病室の外に立つ三人。顔は丁寧に隠してあります。手紙の最後にはこうありました。「確かでない部分も書いてくださって、ありがとうございました。私が気づいたのは、あの段落でした」。'],
    [
      C('share', ['把信轉給全隊，還有那位村裡的個案', 'Send it to the whole team, and to the patient in the village', '手紙をチーム全員と、あの村の患者に届ける'], ['她問：那個國家，能不能種蘭花？', 'She asks whether orchids will grow in that country', '彼女は尋ねました。その国では、蘭は育つのかね'], 'burn-5 intl+2 trust+.01@t'),
      C('data', ['立刻回信，交換資料與檢體方法', 'Reply at once, and exchange data and testing methods', 'すぐに返信し、データと検査法を交換する'], ['一年後，我們一起寫了第二篇。第一作者是那位醫師', 'A year later we write the second paper together. That doctor is the first author', '一年後、二本目を一緒に書きました。筆頭著者は、あの医師です'], 'intl+4 data+3'),
    ]),

  E('f2_li_credit', '0-7', 'any', { pov: 'centre_director', tags: 'credit local-bureau partnership', w: 1.2 },
    ['新聞稿第一段，要放誰的名字', 'Whose name goes in the first paragraph', '発表文の一段目に、誰の名前を置くか'],
    ['八天，群聚結束，二十三人全部康復。署裡的新聞稿寫：「在本署區管中心迅速介入下」。迅速是真的。\n\n可是第一個發現的，是鄉衛生所的一位約聘人員，她覺得那兩張就診單太像了，自己騎車去問。她的約，年底到期。稿子下午三點發，署裡說文字已經核定。',
      'Eight days, and the cluster is over. All twenty-three have recovered. The agency\'s press release begins, "Thanks to the swift intervention of our regional centre." Swift is true.\n\nBut the first to see it was a contract worker at a township health station, who thought that two outpatient slips looked too much alike and rode off on her scooter to ask. Her contract ends in December. The release goes out at three, and headquarters says the wording is already approved.',
      '八日で集団発生は終わり、二十三人全員が回復しました。署の発表文はこう始まります。「当署の区管理センターの迅速な介入により」。迅速だったのは本当です。\n\nただ、最初に気づいたのは郷の衛生所の契約職員でした。二枚の受診票が似すぎていると思い、自分でスクーターに乗って聞きに行ったのです。契約は年末まで。発表は午後三時で、文面はもう決裁済みだと署は言います。'],
    [
      C('first', ['打電話給署裡，把第一段換成衛生所，我們放第三段', 'Ring headquarters: the health station goes in the first paragraph, and we go in the third', '署に電話し、一段目を衛生所に、私たちは三段目にしてもらう'], ['她把報紙剪下來，貼在衛生所的冰箱上。年底，續約了', 'She cuts it out and sticks it on the health station refrigerator. In December her contract is renewed', '彼女は切り抜いて、衛生所の冷蔵庫に貼りました。年末、契約は更新されました'], 'local+4 trust+.01@t ly-1 hcw+.01@h', { sets: 'f2_first_paragraph' }),
      C('letter', ['稿子照發，另外寫一封信給她的鄉長，副本給人事', 'Let it go out, and write to her township chief, with a copy to personnel', '発表はそのままにし、郷長へ手紙を書く。写しは人事へ'], ['信比新聞稿留得久', 'The letter lasts longer than the press release', '手紙のほうが、発表文より長く残りました'], 'local+3 burn-1'),
      C('leave', ['已經核定了，大家也都累了', 'It has been approved, and everyone is tired', '決裁済みだし、皆も疲れている'], ['明年二月，兩張很像的就診單放在一起，沒有人注意到', 'Next February two very similar slips lie side by side, and nobody notices', '翌年二月、よく似た受診票が二枚並び、誰も気づきませんでした'], 'local-3 data-2 ly+1'),
    ]),

  E('f2_li_own_error', '0-7', 'any', { pov: 'investigator', tags: 'error report honesty learning', w: 1.3 },
    ['檢討報告第七頁，是我', 'Page seven of the review is me', '検証報告の七ページ目は、私だ'],
    ['事情結束了，結果不算壞。寫檢討報告時我重看錄音，第二天的訪談，個案說：「還有我表姊，不過她應該不算。」我說：「好，那我們繼續。」\n\n表姊是第十九例。沒有人發現，錄音只有我聽過，報告上寫的是「個案未提及」。主任經過我旁邊，說：「寫得很好，可以送了。」',
      'It is over, and it did not end badly. Writing the review, I listen to the recordings again. In the interview on day two the patient says, "And there\'s my cousin, but I suppose she doesn\'t count." And I say, "Fine. Let\'s go on."\n\nThe cousin was case nineteen. Nobody has noticed. Nobody but me has heard the tape, and the report says, "Not mentioned by the patient." The director stops beside my desk. "This is very good. You can send it."',
      '事は終わり、結果も悪くはありませんでした。検証報告を書くため、録音を聞き直しました。二日目の聞き取りで、患者が言っています。「あと、いとこもいますけど、数には入りませんよね」。私は「はい、では続けましょう」と答えていました。\n\nいとこは十九例目でした。誰も気づいていません。録音を聞いたのは私だけで、報告には「患者からの申告なし」とあります。主任が通りかかって言いました。「よく書けてる。もう出していいよ」。'],
    [
      C('write', ['改成：「個案提及，訪談者未追問。」訪談者是我', 'Change it to "Mentioned by the patient; not followed up by the interviewer." The interviewer is me', '書き直す。「患者は述べたが、聞き手が追って尋ねなかった」。聞き手は、私です'], ['主任看完，在旁邊加了一行：「我第一年也是。」', 'The director reads it and adds a line in the margin. "So did I, in my first year."', '主任は読んで、余白に一行書き足しました。「私も一年目にやった」'], 'data+4 ly+2 burn-2', { sets: 'f2_page_seven' }),
      C('teach', ['報告不改，但是把那段錄音拿來教新人', 'Leave the report, but use the recording to teach newcomers', '報告は直さないが、その録音を新人の教材にする'], ['「這是誰的聲音？」有人問。我說，是一個很累的人', '"Whose voice is that?" someone asks. "Somebody very tired," I say', '「これは誰の声ですか」と聞かれました。とても疲れていた人、と答えました'], 'data+2 burn+1'),
      C('send', ['送出去', 'Send it', '提出する'], ['被評為優良報告。我沒有再聽過那捲錄音', 'It is commended. I have not listened to that recording again', '優良報告に選ばれました。あの録音は、二度と聞いていません'], 'data-2 burn+4'),
    ]),

  E('f2_li_last_week', '0-7', 'any', { pov: 'investigator', r: 'kaoping', cast: 'kp_kao', tags: 'retirement tacit-knowledge handover', w: 1.1 },
    ['她的最後一個星期五', 'Her last Friday', '彼女の最後の金曜日'],
    ['淑珍姊做了三十四年疫調，今天是最後一個星期五。人事請她填離職交接清單：鑰匙、公務手機、三本檔案夾。她很快就填完了。\n\n高醫師靠在門邊，看著那張清單，說：「她知道哪一位里長要先問候他太太，哪一間廟要等擲筊，哪一位醫師說『還好』的時候，就是不好。這要寫在哪一欄？」',
      'Shu-chen has done field investigations for thirty-four years, and this is her last Friday. Personnel wants a handover list: keys, work telephone, three ring binders. It does not take her long.\n\nDr Kao is leaning in the doorway, looking at the list. "She knows which village head you have to ask about his wife first. She knows which temple has to throw the divining blocks before it answers. She knows which doctor means \'bad\' when he says \'not too bad.\' Which column does that go in?"',
      '淑珍さんは三十四年、疫学調査を続けてきました。今日が最後の金曜日です。人事から引き継ぎの一覧を求められました。鍵、公用携帯、ファイル三冊。すぐに書き終わりました。\n\n高医師が戸口にもたれ、その一覧を見て言います。「どの里長には、先に奥さんの具合を聞くべきか。どの廟は、ポエ占いを待たないと返事をくれないか。どの医師の『まあまあ』が、悪いという意味か。彼女は知ってる。それは、どの欄に書くんだ」。'],
    [
      C('ride', ['請她最後這一天，帶兩個新人把整個轄區開一圈', 'Ask her to spend this last day driving two newcomers round the whole district', '最後の一日、新人二人を連れて、管内を車で一周してもらう'], ['兩百二十公里。她每經過一個地方就說一個人的名字', 'Two hundred and twenty kilometres. At each place they pass she says somebody\'s name', '二百二十キロ。通り過ぎる場所ごとに、彼女は一人の名前を言いました'], 'data+4 rel+2 burn-3 local+1', { sets: 'f2_names_on_road' }),
      C('note', ['請她用寫的，寫多少算多少', 'Ask her to write it down, however much she can', '書いてもらう。書けるだけでいい'], ['她寫了十一頁。最後一頁是一張手繪的地圖，標著哪裡有狗', 'Eleven pages. The last is a map, drawn by hand, that shows where the dogs are', '十一ページ。最後は手描きの地図で、犬のいる場所が書いてありました'], 'data+3 rel+1'),
      C('cake', ['買蛋糕，拍合照，祝她退休愉快', 'Buy a cake, take a photograph, and wish her a happy retirement', 'ケーキを買い、写真を撮り、おめでとうと送り出す'], ['很溫馨。兩週後，我們第一次在那間廟門口等了四個小時', 'It is a lovely afternoon. Two weeks later, for the first time, we wait four hours outside that temple', '温かい午後でした。二週間後、私たちは初めて、あの廟の前で四時間待ちました'], 'burn-1 data-2'),
    ]),

  E('f2_li_own_child', '0-7', 'any', { pov: 'investigator', urgent: true, tags: 'family duty childcare single-parent', w: 1.2 },
    ['幼兒園打來，這次是我的孩子', 'The kindergarten is ringing. This time it is my child', '幼稚園からの電話。今度は、うちの子だ'],
    ['我正在別人的學校，勸別人的家長把發燒的孩子帶回家休息。手機震了，是我兒子的幼兒園：「媽媽，弟弟三十八度六，可以來接嗎？」\n\n這裡還有十九位家長在等我說明。我手上那張衛教單，第一行是我寫的：「孩子生病時，最需要的是您在身邊。」',
      'I am at somebody else\'s school, asking other people\'s parents to take a feverish child home to rest. My telephone vibrates. It is my son\'s kindergarten. "He is at 38.6. Could you come and fetch him?"\n\nThere are nineteen parents still waiting here for me to explain. The first line of the leaflet in my hand is one that I wrote. "When your child is ill, what they need most is you."',
      '私はよその学校で、よその保護者に、熱のある子を連れて帰って休ませてくださいと話しているところです。携帯が震えました。息子の幼稚園です。「三十八度六分です。お迎えに来られますか」。\n\nここでは、まだ十九人の保護者が説明を待っています。手にした案内の一行目は、私が書いたものでした。「お子さんが病気のとき、いちばん必要なのは、あなたがそばにいることです」。'],
    [
      C('tell', ['把話說清楚：「我兒子也發燒了。我講五分鐘，然後我要去接他。」', 'Say it plainly: "My son has a fever too. I will talk for five minutes, and then I am going to fetch him."', '正直に言う。「うちの息子も熱を出しました。五分だけ話して、迎えに行きます」'], ['沒有人有意見。十七位家長當天就把孩子帶回家了', 'Nobody minds. Seventeen parents take their children home that same day', '誰も何も言いませんでした。十七人の保護者が、その日のうちに子どもを連れて帰りました'], 'trust+.03@t burn+1 asc:7@t', { sets: 'f2_five_minutes' }),
      C('swap', ['請同事來接手，我現在就走', 'Ask a colleague to take over, and leave now', '同僚に代わってもらい、今すぐ出る'], ['同事三十分鐘到。弟弟在門口抱著書包，睡著了', 'My colleague is there in half an hour. My son is asleep at the kindergarten door with his arms round his bag', '同僚は三十分で来てくれました。息子は玄関で、かばんを抱えて眠っていました'], 'burn-1 data-1'),
      C('finish', ['請媽媽去接，我講完再走', 'Have my mother fetch him, and finish here', '母に迎えを頼み、最後まで話す'], ['晚上十點我到家，他燒退了。他問我，今天是哪個小朋友生病', 'I get home at ten, and the fever is gone. He asks me which child was ill today', '夜十時に帰ると、熱は下がっていました。今日はどの子が病気だったの、と彼が聞きました'], 'burn+4 data+2 trust+.01@t'),
    ]),

  E('f2_li_neighbour', '0-7', 'any', { pov: 'investigator', tags: 'confidentiality neighbour inside-information', w: 1.2 },
    ['電梯裡的鄰居問：「內部是不是說……」', 'The neighbour in the lift: "On the inside, are they saying..."', 'エレベーターの隣人が聞く。「内部では、もしかして……」'],
    ['晚上十一點半，電梯裡，十樓的鄰居壓低聲音：「我不會說出去。你們內部，是不是比新聞講的嚴重？」他太太懷孕七個月，手上提著六瓶酒精。\n\n新聞講的就是我們知道的，真的沒有更多了。但是如果我說「沒有」，他會覺得我不能講。如果我停一秒，他會覺得有。',
      'Half past eleven at night, in the lift. The neighbour from the tenth floor lowers his voice. "I won\'t tell anyone. On the inside, are they saying it\'s worse than the news?" His wife is seven months pregnant. He is carrying six bottles of alcohol.\n\nWhat is on the news is what we know. There truly is nothing more. But if I say no, he will think that I am not allowed to tell him. If I wait for one second, he will think there is.',
      '夜十一時半、エレベーターの中。十階の隣人が声を落とします。「誰にも言いませんから。内部では、ニュースより深刻だって話になってませんか」。奥さんは妊娠七か月。彼は消毒用アルコールを六本提げています。\n\nニュースで言っていることが、私たちの知っているすべてです。本当に、それ以上はありません。でも「ない」と言えば、言えないのだと思われます。一秒黙れば、あるのだと思われます。'],
    [
      C('do', ['「我跟你說我自己家怎麼做。」然後講給他聽', '"I\'ll tell you what we do in my own home." And I do', '「うちがどうしているか、話しますね」。そして話す'], ['他在九樓按了開門鍵，聽完才上去。群組裡後來傳的是洗手的步驟', 'He holds the door open at the ninth floor until I have finished. What goes round the residents\' chat is how to wash your hands', '彼は九階で「開」を押したまま、最後まで聞きました。住民のグループに流れたのは、手の洗い方でした'], 'trust+.02@t info-.02@t', { sets: 'f2_ninth_floor' }),
      C('wife', ['問他太太：最近睡得好嗎？', 'Ask after his wife: is she sleeping?', '奥さんのことを聞く。最近、眠れていますか'], ['他放下酒精，說她整晚都在滑手機。我給了他產檢醫院的諮詢電話', 'He puts the bottles down. She is on her phone all night, he says. I give him the number of the maternity advice line', '彼は瓶を置き、一晩中携帯を見ているんです、と言いました。産科の相談電話を教えました'], 'trust+.02@t burn-1'),
      C('smile', ['笑一笑：「我不方便說。」', 'Smile. "I really can\'t say."', '笑って言う。「ちょっと、言えないんです」'], ['隔天早上，超市的米賣完了', 'By morning the supermarket has sold out of rice', '翌朝、スーパーの米が売り切れていました'], 'info+.03@t trust-.01@t'),
    ]),

  E('f2_li_quiet_monday', '0-7', 'any', { pov: 'investigator', tags: 'quiet-outcome prevention gratitude', w: 1.3 },
    ['星期一，什麼事都沒有發生', 'Monday, and nothing has happened', '月曜日、何も起こらなかった'],
    ['我追蹤的四十二個接觸者，今天全部期滿。沒有人發燒，沒有人生病，沒有新聞。四十二通電話，四十二個人說「還好啊」，有人已經忘記我是誰。\n\n最後一通，一位奶奶問：「所以以後你不會打來了？」我說對，恭喜您。她說：「那，你有吃飯嗎？」',
      'The forty-two contacts I have been following all come to the end of their time today. Nobody has had a fever, nobody has fallen ill, and there is nothing in the news. Forty-two calls, and forty-two people say they are fine. Some have forgotten who I am.\n\nThe last is an old lady. "So you won\'t be ringing any more?" No, I say, congratulations. "Well," she says, "have you eaten?"',
      '追っていた四十二人の接触者が、今日、全員期間を終えました。発熱も、発病も、ニュースもありません。四十二本の電話に、四十二人が「元気ですよ」と答えました。私が誰か、もう忘れている人もいます。\n\n最後はおばあさんでした。「じゃあ、もう電話は来ないの」。はい、おめでとうございます、と答えると、彼女は言いました。「それで、あんた、ご飯は食べたの」。'],
    [
      C('eat', ['「還沒。」然後跟她聊了十分鐘', '"Not yet." And we talk for ten minutes', '「まだです」。そして十分、話をする'], ['她教我怎麼煮菜脯蛋。那天，我第一次準時下班', 'She teaches me to make a radish omelette. For the first time I go home on time', '切り干し大根の卵焼きの作り方を教わりました。その日、初めて定時に帰りました'], 'burn-8 trust+.01@t', { sets: 'f2_have_you_eaten' }),
      C('board', ['在白板寫上「四十二，零」，讓大家看見', 'Write "42, 0" on the whiteboard, where everyone can see it', 'ホワイトボードに「四十二、ゼロ」と書き、皆に見えるようにする'], ['有人在旁邊畫了一朵花。沒有人擦掉', 'Somebody draws a flower beside it. Nobody wipes it off', '誰かが横に花を描きました。誰も消しませんでした'], 'burn-5 ly+1'),
      C('next', ['結案，打開下一個檔案', 'Close the file and open the next', '終結し、次のファイルを開く'], ['五十七人。第一通沒有人接', 'Fifty-seven people. The first does not pick up', '五十七人。一人目は、電話に出ませんでした'], 'data+2 burn+1'),
    ]),
];
