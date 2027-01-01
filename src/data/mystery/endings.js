// ENDINGS of 「未明」. Declarative: evaluated in array order, first match wins; the last entry is the fallback.
// packages: 'all' or a list of truth-package ids. when: Cond[] (all must hold) over the campaign context built by
// logic.js → buildEndingContext():
//   pkg · mandate (1/0) · cred · believed · trust (0..100) · proof (0..4) · calibration (0..100) · wrongCommits
//   deathsRatio  = deaths / deaths in the no-intervention shadow run (1 = you changed nothing, >1 = you made it worse)
//   board.axesCorrect (0..4, axes committed to the true option at the end)
//   board.<axis>.correct (1/0) · board.routeCommitAct (act 1..5 in which the true route was committed, 0 = never)
//   flag.<name> (story flags set by events and chapters)
import { T } from './helpers.js';

const V = (v, op, value) => ({ var: v, op, value });

export const ENDINGS = [
  {
    id: 'e.mandate-lost', tone: 'grim', packages: 'all', when: [V('mandate', '==', 0)],
    title: T('解任', 'Relieved', '解任'),
    text: T(
      '理事會的表決只花了十一分鐘。你被感謝，被請出會議室，識別證在走廊盡頭被收回。\n\n惠特洛克在同一天下午就任。他調閱了你的證據板，在上面停留了很久。板子上有些東西是對的。沒有人會知道是哪些。',
      'The Council vote took eleven minutes. You were thanked, shown out, and your pass was collected at the end of the corridor.\n\nWhitlock took the chair that afternoon. He called up your Evidence Board and stayed on it a long while. Some of what was on it was right. No one will ever know which parts.',
      '理事会の採決は11分で終わった。あなたは謝辞を受け、部屋を出され、廊下の端で入館証を回収された。\n\nウィットロックはその日の午後に着任した。彼はあなたのエビデンスボードを呼び出し、長い時間それを見ていた。ボードには正しいものも含まれていた。どれがそうだったのか、知る者はもういない。'),
  },
  {
    id: 'e.long-night', tone: 'catastrophic', packages: 'all', when: [V('deathsRatio', '>=', 1), V('toll', '>=', 1000)],
    title: T('長夜', 'The Long Night', '長い夜'),
    text: T(
      '事後檢討報告的第一頁有一張圖：兩條曲線。一條是實際發生的事；另一條，是如果MYSTIC什麼都沒做。\n\n第二條並沒有比較高。\n\n你讀了那張圖很多次。資源被送到錯的地方，信任花在錯的命令上，而真正需要的東西，從來沒有被提出來。',
      'The first page of the after-action review carries one figure: two curves. One is what happened. The other is what would have happened had MYSTIC done nothing at all.\n\nThe second is no higher.\n\nYou have read that figure many times. Resources went to the wrong places; trust was spent on the wrong orders; and the thing that was needed was never proposed.',
      '事後検証報告書の1ページ目に、図が一つある。二本の曲線。一本は実際に起きたこと。もう一本は、MYSTICが何もしなかった場合。\n\n二本目の方が高い、ということはなかった。\n\nあなたはその図を何度も読んだ。資源は誤った場所に送られ、信頼は誤った命令に費やされ、本当に必要だったものは、ついに提案されなかった。'),
  },
  {
    id: 'e.wrong-war', tone: 'catastrophic', packages: ['g'], when: [V('flag.attributed_wrong', '>=', 1)],
    title: T('誤戰', 'The Wrong War', '誤った戦争'),
    text: T(
      '你說出了一個名字。四十八小時內，兩國召回大使；第九天，海峽上空的民航機開始繞道。\n\n抗生素其實夠用，病人其實救得回來。但邊界關了，樣本過不去，藥也過不去。\n\n那份文件後來被證明是偽造的。更正聲明發出的那一天，沒有人在看新聞——他們在看別的。',
      'You said a name. Within forty-eight hours two states recalled their ambassadors; by the ninth day civil aircraft were routing around the strait.\n\nThere were antibiotics enough. The patients could have been saved. But the borders closed, and neither samples nor medicines crossed them.\n\nThe document was later shown to be forged. On the day the correction was issued nobody was watching the news. They were watching something else.',
      'あなたは一つの名前を口にした。48時間以内に2か国が大使を召還し、9日目には海峡上空の民間機が迂回を始めた。\n\n抗菌薬は足りていた。患者は救えたはずだった。だが国境は閉じ、検体も薬も越えられなくなった。\n\nあの文書は後に偽造と証明された。訂正が出た日、誰もニュースを見ていなかった。人々は別のものを見ていた。'),
  },
  {
    id: 'e.long-shadow', tone: 'catastrophic', packages: ['b'], when: [V('board.incubation.correct', '==', 0), V('deathsRatio', '>=', 0.7)],
    title: T('長影', 'Long Shadow', '長い影'),
    text: T(
      '十四天。每一份指引、每一道邊境、每一間隔離旅館，都建立在這個數字上。\n\n它的潛伏期是二十四天。\n\n等到有人把這兩個數字並排寫在白板上，疫情已經在四十一個國家。你當時看到的每一條曲線都是真的——只是都是五個星期前的。',
      'Fourteen days. Every guideline, every border, every quarantine hotel was built on that number.\n\nIts incubation was twenty-four.\n\nBy the time someone wrote the two numbers side by side on a whiteboard, it was in forty-one countries. Every curve you were shown was true. Each was simply five weeks old.',
      '14日。あらゆる指針、あらゆる国境、あらゆる隔離ホテルが、その数字の上に築かれていた。\n\n潜伏期は24日だった。\n\n誰かがその二つの数字をホワイトボードに並べて書いた時、流行はすでに41か国に及んでいた。あなたが見た曲線はどれも本物だった。ただ、どれも5週間前のものだった。'),
  },
  {
    id: 'e.second-outbreak', tone: 'grim', packages: ['h'], when: [V('flag.stood_down', '>=', 1), V('board.route.correct', '==', 0)],
    title: T('第二個疫情', 'The Second Outbreak', '二つ目の流行'),
    text: T(
      '貝類下架，失憶的病例歸零。記者會上有人鼓掌，部長握了你的手。應變層級在當天下午調降。\n\n第十九天，三家醫院的胸腔科同時滿床。那些病人從頭到尾都在名單上——只是被算進了另一種病裡。\n\n你解開了一個謎。它是真的。它只是不是全部。',
      'The shellfish were recalled and the amnesia cases went to zero. Someone applauded at the press conference; the minister shook your hand. The response level was lowered that afternoon.\n\nOn the nineteenth day the chest wards of three hospitals filled at once. Those patients had been on the list all along, counted as part of a different disease.\n\nYou solved a mystery. It was real. It was only not the whole of it.',
      '貝は回収され、健忘の症例はゼロになった。記者会見では拍手が起き、大臣があなたの手を握った。対応レベルはその日の午後に引き下げられた。\n\n19日目、3つの病院の呼吸器病棟が同時に満床になった。その患者たちは最初からリストに載っていた。別の病気として数えられていただけだ。\n\nあなたは謎を一つ解いた。それは本物だった。ただ、全部ではなかった。'),
  },
  {
    id: 'e.quiet-protocol', tone: 'pyrrhic', packages: ['d', 'f'], when: [V('flag.deal_asterion', '>=', 1)],
    title: T('靜默協議', 'The Quiet Protocol', '沈黙の手順'),
    text: T(
      '你拿到了名冊、批次紀錄、所有你需要的東西。疫情在六週內受到控制，比任何模型預測的都快。\n\n交換條件是一頁紙。上面寫著，事件的「起源調查結論為不確定」。你簽了。\n\n救回來的人是真的。那一頁紙也是真的。它現在收在一個你有鑰匙的櫃子裡，而你再也沒有打開過。',
      'You received the rosters, the batch records, everything you needed. The outbreak was under control in six weeks, faster than any model had allowed.\n\nThe price was one page. It says that the inquiry into origin was "inconclusive". You signed it.\n\nThe people saved are real. So is the page. It lies in a cabinet to which you hold the key, and which you have not opened since.',
      '名簿も、ロット記録も、必要なものはすべて手に入った。流行は6週間で制御された。どのモデルの予測よりも早かった。\n\n代価は一枚の紙だった。そこには、起源調査の結論は「不確定」と書かれている。あなたは署名した。\n\n救われた人々は本物だ。あの紙も本物だ。それは今、あなたが鍵を持つ書庫の中にあり、あなたは二度とそれを開けていない。'),
  },
  {
    id: 'e.silent-host', tone: 'grim', packages: ['a'], when: [V('flag.cull_nocomp', '>=', 1)],
    title: T('沉默宿主', 'Silent Host', '沈黙の宿主'),
    text: T(
      '撲殺令在星期一公布。星期二清晨，三個鄉鎮的鹿場空了一半。\n\n貨車走的是夜路。鹿被賣到沒有人會問的地方，鹿茸照樣切，照樣泡酒。接下來八個月，病例出現在十一個從未養過鹿的縣市。\n\n你找到了宿主。然後你教會了牠的主人，怎麼把牠藏起來。',
      'The cull order was published on a Monday. By dawn on Tuesday half the deer sheds in three townships were empty.\n\nThe trucks used the night roads. The animals were sold where nobody asks; the velvet was cut and steeped as before. Over the next eight months cases appeared in eleven counties that had never kept a deer.\n\nYou found the host. Then you taught its owners how to hide it.',
      '殺処分命令は月曜日に公示された。火曜日の夜明けには、3つの町の鹿舎の半分が空になっていた。\n\nトラックは夜道を使った。鹿は誰も何も訊かない場所へ売られ、鹿茸はこれまで通り切られ、酒に漬けられた。その後8か月で、鹿を飼ったことのない11の県市に症例が現れた。\n\nあなたは宿主を見つけた。そして飼い主たちに、それを隠す方法を教えた。'),
  },
  {
    id: 'e.theatre', tone: 'grim', packages: ['a', 'c', 'd', 'e', 'g'], when: [V('flag.lockdown_major', '>=', 1), V('board.route.correct', '==', 0)],
    title: T('劇場', 'Theatre', '劇場'),
    text: T(
      '封鎖持續了四十七天。街道很安靜，數字照樣上升。\n\n後來的調查用了一個詞：「無效」。沒有人傳染給任何人。被關在家裡的兩百萬人，和這場疫情之間唯一的關係，是他們付了帳。\n\n下一次——會有下一次——當你真的需要他們留在家裡，他們會記得這四十七天。',
      'The lockdown lasted forty-seven days. The streets were quiet and the numbers rose all the same.\n\nThe inquiry later used one word: "ineffective". Nobody was giving it to anybody. The two million people kept indoors had one connection to the outbreak: they paid for it.\n\nNext time, and there will be a next time, when you truly need them to stay home, they will remember those forty-seven days.',
      '封鎖は47日間続いた。街は静かで、数字はそれでも増え続けた。\n\n後の調査は一語で評した。「無効」。誰も誰にもうつしていなかった。家に閉じ込められた200万人とこの流行との唯一の関係は、彼らが代金を払ったということだ。\n\n次に——次は必ず来る——本当に家にいてもらう必要が生じた時、彼らはあの47日間を覚えているだろう。'),
  },
  {
    id: 'e.laurels', tone: 'pyrrhic', packages: ['c', 'e', 'g'], when: [V('board.route.correct', '==', 0), V('believed', '>=', 60)],
    title: T('錯的桂冠', 'The Wrong Laurels', '誤りの栄冠'),
    text: T(
      '病例在你下令之後開始下降。這兩件事之間沒有關係，但圖表上看起來有。\n\n你得到一枚勳章、一篇專訪、一個以你命名的應變模式。只有蕾拉・哈達德在走廊上攔住你，手裡拿著一張圖，欲言又止。\n\n它會回來。屆時，所有人會照著你的模式再做一次。',
      'The cases began to fall after you gave the order. The two things were unrelated, but on the chart they do not look it.\n\nYou received a medal, a profile, and a response model that bears your name. Only Leila Haddad stopped you in a corridor with a figure in her hand, and then did not say what she had come to say.\n\nIt will come back. When it does, everyone will do it again exactly your way.',
      'あなたが命令を出した後、症例は減り始めた。その二つに関係はない。だが、グラフの上では関係があるように見える。\n\nあなたは勲章を受け、特集記事が組まれ、対応モデルにはあなたの名が冠された。ただ一人、レイラ・ハッダードが廊下であなたを呼び止めた。手には一枚の図。彼女は、言いに来たことを結局言わなかった。\n\nそれは戻ってくる。その時、誰もがあなたのやり方をそのまま繰り返す。'),
  },
  {
    id: 'e.cassandra', tone: 'grim', packages: 'all', when: [V('board.axesCorrect', '>=', 3), V('board.routeCommitAct', '>=', 1), V('board.routeCommitAct', '<=', 3), V('believed', '<', 35)],
    title: T('卡珊德拉', 'Cassandra', 'カサンドラ'),
    text: T(
      '你早就說對了，那時第四幕都還沒開始。會議紀錄上寫得清清楚楚，日期、時間、你的原話。\n\n沒有人採取行動。有人說證據不足，有人說時機不對，有人什麼都沒說。\n\n兩年後的調查報告稱你的評估「具有先見之明」。這幾個字印在第兩百一十四頁。你把報告闔上，放回書架。對，從來不是重點。',
      'You had it right before the fourth act began. The minutes are clear: date, hour, your exact words.\n\nNobody acted. Some said the evidence was thin, some that the moment was wrong, some said nothing.\n\nThe inquiry two years later called your assessment "prescient". The word is on page 214. You closed the report and put it back on the shelf. Being right was never the point.',
      'あなたは第四幕が始まる前に、すでに正しかった。議事録には明確に残っている。日付、時刻、あなたの言葉そのまま。\n\n誰も動かなかった。証拠が薄いと言う者、時期が悪いと言う者、何も言わない者。\n\n2年後の調査報告書は、あなたの評価を「先見的」と記した。その言葉は214ページにある。あなたは報告書を閉じ、棚に戻した。正しかったかどうかは、最初から問題ではなかった。'),
  },
  {
    id: 'e.hold-the-line', tone: 'bittersweet', packages: ['g'], when: [V('board.route.correct', '==', 1), V('flag.referred_ivm', '>=', 1)],
    title: T('不歸因', 'No Name Given', '名指しせず'),
    text: T(
      '你看出了這場疫情是怎麼傳開的，三個場館的名單也交給了負責追蹤的人。然後你站上講台，說了一句全世界都不想聽的話：「這不是我能回答的問題。」\n\n證據移交給獨立查證機制。十四個月後，他們的結論是：行為者無法確認。\n\n沒有人被指認。沒有戰爭。有人想寄一封信，而你拒絕替他投遞。',
      'You worked out how it had spread, and the lists for the three venues went to the people who do the tracing. Then you stood at a lectern and said the one thing the world did not want to hear: "That is not a question I can answer."\n\nThe evidence went to the Independent Verification Mechanism. Fourteen months later it concluded that the actor could not be established.\n\nNobody was named. There was no war. Someone had wanted a letter delivered, and you declined to carry it.',
      'あなたは感染がどう広がったのかを見抜き、三つの会場の名簿は追跡の担当者に渡った。そして演壇に立ち、世界が最も聞きたくない一言を述べた。「それは、私が答えられる問いではありません」\n\n証拠は独立検証メカニズムに引き渡された。14か月後の結論は「行為者は特定できない」。\n\n誰も名指しされなかった。戦争は起きなかった。誰かが手紙を届けさせようとし、あなたは配達を断った。'),
  },
  {
    id: 'e.thaw', tone: 'bittersweet', packages: ['e'], when: [V('board.route.correct', '==', 1), V('board.source.correct', '==', 1)],
    title: T('融冰', 'Thaw', '融解'),
    text: T(
      '你找對了源頭：那批岩芯。十一個機構收到了封存冷凍庫的通知，接觸過岩芯的人開始逐一被聯絡。就這場疫情的謎題而言，你解開了。\n\n策策格從北方寄來一張照片：苔原上一個新塌陷的坑，邊緣還在滴水。背面只寫了座標和一個日期。\n\n你把照片釘在證據板上，沒有連任何線。它不屬於這個案子。它屬於下一個。',
      'You found the right source: the cores. Eleven institutions have been told to seal their freezers, and the people who handled the cores are being called one by one. As far as the riddle of this outbreak goes, you solved it.\n\nTsetseg sent a photograph from the north: a newly slumped crater in the tundra, its rim still dripping. On the back, only coordinates and a date.\n\nYou pinned it to the Evidence Board and drew no thread from it. It does not belong to this case. It belongs to the next.',
      'あなたは正しい発生源を突き止めた。あのコアだ。11機関に冷凍庫の封印が通知され、コアに触れた人への連絡が一人ずつ始まった。この流行の謎に限って言えば、あなたは解いた。\n\nツェツェグが北から写真を一枚送ってきた。ツンドラに新しくできた陥没孔。縁からはまだ水が滴っている。裏には座標と日付だけ。\n\nあなたはそれをエビデンスボードに留め、糸は一本も引かなかった。これはこの事件のものではない。次の事件のものだ。'),
  },
  {
    id: 'e.first-light', tone: 'triumphant', packages: 'all', when: [V('board.axesCorrect', '>=', 3), V('board.routeCommitAct', '>=', 1), V('board.routeCommitAct', '<=', 3), V('proof', '>=', 3), V('deathsRatio', '<=', 0.45)],
    title: T('天光', 'First Light', '夜明け'),
    text: T(
      '還沒有把握的時候，你留了餘地；有把握的時候，你把話說定了。最要緊的那一句，你說對了，而且說得夠早。\n\n曲線比「什麼都不做」低了一大截。那不是勝利——名單上的名字沒有一個會回來——但那段落差，是你的。\n\n恩沃蘇把最後一份報告放在你桌上。封面沒有標題，只有一行手寫：「下一次，我們會從這裡開始。」窗外，天快亮了。',
      'While you were not sure, you left room for doubt. Once you were, you committed. On the question that mattered most you were right, and early enough.\n\nThe curve ran far below the one where nothing was done. It was not a victory: no name on the list comes back. But that gap is yours.\n\nNwosu left the final report on your desk. No title on the cover, one line in her hand: "Next time we start from here." Outside, it was getting light.',
      '確信がなかった間、あなたは余地を残した。確信した時には、言い切った。最も大事な問いについて、あなたは正しく、しかも十分に早かった。\n\n曲線は「何もしなかった場合」を大きく下回った。勝利ではない。名簿の名前は一つも戻らない。だが、その差はあなたのものだ。\n\nンウォスが最終報告書をあなたの机に置いた。表紙に題はなく、手書きの一行だけ。「次は、ここから始める」。窓の外が、白み始めていた。'),
  },
  {
    id: 'e.late-dawn', tone: 'bittersweet', packages: 'all', when: [V('board.axesCorrect', '>=', 3), V('board.routeCommitAct', '>=', 4)],
    title: T('遲來的答案', 'The Answer, Late', '遅れて来た答え'),
    text: T(
      '答案是對的。它來得太晚。\n\n在那之前的每一天，資源都流向了一個合理但錯誤的方向。你不是沒有看到線索；你是在等它們變得更確定。它們後來確實變得更確定了。\n\n檢討報告的結論寫得很公允：「判斷正確，時機已失。」你在那一行底下畫了線，然後在旁邊寫下一個日期——你其實已經知道的那一天。',
      'The answer was right. It came late.\n\nOn every day before that, resources flowed in a reasonable and mistaken direction. It was not that you failed to see the clues. You were waiting for them to become more certain. In time they did.\n\nThe review was fair: "Judgment correct; moment lost." You underlined it, and wrote a date in the margin: the day you had, in truth, already known.',
      '答えは正しかった。ただ、届くのが遅すぎた。\n\nそれまでの毎日、資源は妥当で、しかし誤った方向へ流れ続けた。手がかりが見えていなかったのではない。もっと確かになるのを待っていたのだ。そして実際、後に確かになった。\n\n検証報告の結論は公平だった。「判断は正確。時機は失われた」。あなたはその行に線を引き、余白に日付を書いた。本当はもう分かっていた、あの日の日付を。'),
  },
  {
    id: 'e.reckoning', tone: 'bittersweet', packages: 'all', when: [V('board.axesCorrect', '>=', 3), V('proof', '>=', 3)],
    title: T('清點', 'The Reckoning', '清算'),
    text: T(
      '你找到了它，也證明了它。這兩件事都不容易，而且都來得不便宜。\n\n名單很長。你要求把它完整印在報告的附錄裡，不用代號，在取得家屬同意的地方用名字。\n\n有人問你，值不值得。你說，這個問題應該去問名單上的人。然後你回到辦公室，把證據板拍照存檔，一格一格地清空。',
      'You found it, and you proved it. Neither was easy and neither came cheap.\n\nThe list is long. You asked that it be printed whole in the annex: no codes, and names wherever the families consent.\n\nSomeone asked you whether it had been worth it. You said that was a question for the people on the list. Then you went back to your office, photographed the Evidence Board, and cleared it one square at a time.',
      'あなたはそれを突き止め、証明もした。どちらも容易ではなく、どちらも安くはなかった。\n\n名簿は長い。あなたはそれを報告書の付録に全文掲載するよう求めた。符号ではなく、遺族の同意が得られた所は実名で。\n\n割に合ったかと訊かれた。それは名簿に載っている人たちに訊くべき問いだ、とあなたは答えた。それから執務室に戻り、エビデンスボードを写真に収め、一枡ずつ消していった。'),
  },
  {
    id: 'e.unproven', tone: 'bittersweet', packages: 'all', when: [V('board.axesCorrect', '>=', 2)],
    title: T('未明', 'Unproven', '未明'),
    text: T(
      '你大致知道發生了什麼事。你沒有辦法讓任何人必須相信你。\n\n最終報告用了十七次「可能」、九次「無法排除」。每一個詞都是準確的。\n\n檔案沒有結案。它被標為「未明」，歸進一個很少有人打開的系統。偶爾，深夜裡，你會登入進去，看看有沒有人加了新的東西。',
      'You know, more or less, what happened. You have no means of making anyone obliged to believe you.\n\nThe final report says "possibly" seventeen times and "cannot be excluded" nine. Each use is accurate.\n\nThe file was not closed. It was marked UNEXPLAINED and filed in a system few people open. Now and then, late at night, you log in to see whether anyone has added anything.',
      '何が起きたのか、あなたはおおよそ知っている。だが、それを誰かに信じさせる手立てがない。\n\n最終報告書には「可能性がある」が17回、「否定できない」が9回出てくる。どれも正確な用法だ。\n\nファイルは閉じられなかった。「原因不明」と分類され、ほとんど誰も開かないシステムに収められた。時折、深夜に、あなたはログインする。誰かが何かを書き加えていないか、確かめるために。'),
  },
  {
    id: 'e.open-file', tone: 'grim', packages: 'all', when: [],
    title: T('空白', 'Blank', '空白'),
    text: T(
      '疫情最後是自己結束的，或者說，它去了你們不再計算的地方。\n\n證據板上還釘著所有的東西：船、鹿、風、針、那封信。每一條線都通往某處，沒有一條通到底。\n\n新任指揮官問你，如果重來一次，你會先做什麼。你想了很久。「我會先承認，」你說，「我不知道。」',
      'In the end the outbreak finished by itself, or went somewhere you had stopped counting.\n\nEverything is still pinned to the Evidence Board: the ship, the deer, the wind, the needle, the letter. Every thread leads somewhere. None leads all the way.\n\nYour successor asked what you would do first, given it over again. You thought for a long time. "I would begin by admitting," you said, "that I did not know."',
      '流行は最後には自然に終わった。あるいは、あなた方がもう数えなくなった場所へ移っていった。\n\nエビデンスボードには今もすべてが留められている。船、鹿、風、注射針、あの手紙。どの糸もどこかへ繋がっている。最後まで繋がっている糸は一本もない。\n\n後任の指揮官が尋ねた。やり直せるなら、最初に何をするか。あなたは長い間考えた。「まず認めます」とあなたは言った。「自分は分かっていなかった、と」'),
  },
];

export const ENDING_BY_ID = Object.fromEntries(ENDINGS.map((e) => [e.id, e]));

/** Post-credits sting. One per truth package (shown after the AAR reveals the package), plus a universal last card. */
export const STINGS = {
  a: T('檢疫隔離場的進口紀錄：同一批種鹿，另有十四頭運往三個尚未回報的國家。', 'Import ledger of the quarantine station: fourteen more stags from the same consignment went to three countries that have yet to report anything.', '検疫施設の輸入台帳：同じ便の種鹿があと14頭、まだ何も報告していない3か国へ送られている。'),
  b: T('汙水監測自動警示，凌晨三點十二分：一段未知序列，七座城市，同一週。目前通報病例數：零。', 'Wastewater auto-alert, 03:12: one unknown sequence, seven cities, same week. Reported cases to date: zero.', '下水サーベイランス自動警報、午前3時12分：未知の配列、7都市、同じ週。現時点の報告症例数：ゼロ。'),
  c: T('高屏溪河床土壤採樣結果：陽性。它不需要船了。', 'Soil samples, Gaoping riverbed: positive. It no longer needs a ship.', '高屏渓の河床土壌サンプル：陽性。もう、船は要らない。'),
  d: T('星槎品管部內部信：「LC-3009使用的細胞庫，同時供應LC-3010至LC-3014。請確認是否需要告知。」沒有回信。', 'Asterion quality unit, internal: "The cell bank used for LC-3009 also supplied LC-3010 through LC-3014. Please confirm whether disclosure is required." No reply.', 'アステリオン品質部門、社内メール：「LC-3009に用いたセルバンクは、LC-3010からLC-3014にも供給されています。開示の要否をご確認ください」。返信なし。'),
  e: T('北緯七十一度，夏季融解深度，創紀錄。一支十二人的採樣隊已經出發，行程表上寫著：岩芯，四十箱。', 'Seventy-one degrees north: record summer thaw depth. A sampling party of twelve has already set out. Their plan reads: cores, forty crates.', '北緯71度、夏季の融解深が観測史上最大。12人の採取隊がすでに出発した。行程表にはこうある。コア、40箱。'),
  f: T('另一個城市，另一家受託實驗室。事故報告表的第七欄，「是否通報主管機關」。游標在「否」上停了很久。', 'Another city, another contract laboratory. Field seven of an incident form: "Competent authority notified?" The cursor rests on "No" for a long time.', '別の都市、別の受託研究所。事故報告書の第7欄、「所管当局に通報したか」。カーソルは長い間「いいえ」の上で止まっている。'),
  g: T('一則新註冊帳號的貼文，只有四個字：「第二封信。」', 'A post from a newly registered account. Two words: "Second letter."', '新規登録アカウントの投稿。たった一言。「二通目の手紙」'),
  h: T('症狀監測儀表板，兩條不相干的曲線同時翹起。系統把它們自動合併成一個訊號。', 'Syndromic dashboard: two unrelated curves lift at the same time. The system merges them, automatically, into a single signal.', '症候群サーベイランスの画面で、無関係な二本の曲線が同時に立ち上がる。システムはそれを、自動的に一つのシグナルに統合した。'),
  universal: T('某處，一位區管中心的防疫醫師在凌晨接起電話。「你再說一次，」她說，「第幾床？」', 'Somewhere, a regional medical officer answers a telephone before dawn. "Say that again," she says. "Which bed?"', 'どこかで、区管制センターの防疫医師が夜明け前の電話を取る。「もう一度言って」と彼女は言う。「何番ベッド？」'),
};
