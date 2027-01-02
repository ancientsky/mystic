// Coordination, Central Region: a special municipality with better analysts than the center, and a mountain county with one nurse per valley.
import { E, C } from '../dsl.js';

export const COORD_CENTRAL = [
  E('co_ce_chi_curve', '2-5', 'any', { pov: 'epi_physician', r: 'central', c: 'TXG', cast: 'ce_lin co_chi', tags: 'expertise data', w: 1.6 },
    ['小紀的曲線比較準', 'Hsiao-Chi\'s curve is better', '小紀さんの曲線のほうが正しい'],
    ['我是林醫師。視訊會議上，我報告中區疫情下週達到高峰。台中市衛生局的小紀開了麥克風，聲音很小：「不好意思，您的發病日用的是採檢日。週末診所沒開，所以會有假的高峰。我把它拆開重做了一次。」螢幕上多了一條線。小紀是約聘人員，三十一歲，薪水是我的一半。那條線是對的。會議室裡有四十個人。',
      'I am Dr Lin. In a video meeting I report that the central region will peak next week. Hsiao-Chi of the Taichung bureau switches on a microphone and says, very quietly: "Excuse me. Your onset dates are really test dates. Clinics close at the weekend, and that makes a false peak. I separated them and ran it again." A second line appears on the screen. Hsiao-Chi is on a yearly contract, thirty-one years old, and earns half of what I do. The line is right. Forty people are in the meeting.',
      '林医師です。ビデオ会議で、中区は来週ピークを迎えると報告しました。台中市衛生局の小紀さんがマイクを入れ、小さな声で言います。「すみません。先生の発病日は、実は検査日です。週末は診療所が閉まるので、偽のピークができます。分けて計算し直しました」。画面に線が一本増えました。小紀さんは契約職員、三十一歳、給料は私の半分です。その線が、正しい。会議には四十人がいます。'],
    [
      C('yes', ['「小紀是對的，我錯了。請用這一條線，並請小紀主講。」', '"Hsiao-Chi is right and I was wrong. Please use this line, and let Hsiao-Chi present it."', '「小紀さんが正しく、私が間違っていました。この線を使い、説明も小紀さんにお願いします」'], ['高峰晚了九天。床位剛好夠', 'The peak comes nine days later. There are just enough beds', 'ピークは九日遅れました。病床は、ちょうど足りました'], 'data+7 rel+2 surge:21@r', { sets: 'co_chi_heard' }),
      C('later', ['謝謝小紀，會後再討論', 'Thank Hsiao-Chi and take it up after the meeting', 'お礼を言い、会議の後で話し合う'], ['會後，兩個人改到晚上十點', 'After the meeting the two of us work on it until ten', '会議の後、二人で夜十時まで直しました'], 'data+4 rel+1 burn+1'),
      C('table', ['「中央模型有統一方法。」下一題', '"The center\'s model follows a standard method." Next item', '「中央のモデルは統一された方法です」。次の議題へ'], ['小紀把麥克風關掉了，後來也沒有再開過', 'Hsiao-Chi mutes the microphone, and does not switch it on again', '小紀さんはマイクを切りました。その後、もう入れることはありませんでした'], 'data-3 rel-2 hcw-.02@r', { sets: 'co_chi_muted' }),
    ]),

  E('co_ce_market', '2-5', 'any', { pov: 'bureau_chief', r: 'central', c: 'CHA', tags: 'market closure refusal', w: 1.5 },
    ['縣長說，不關', 'The magistrate says no', '県長は「閉めない」と言った'],
    ['我是彰化的科長。區管建議果菜市場休市三天，數字上有道理：九例，都在卸貨區。縣長聽完問我：「休市三天，兩千個菜農的高麗菜要放哪裡？」也有道理。溪湖今天的菜價，一把已經比菜籃便宜。我手上兩張紙，一張寫著九，一張寫著兩千。區管的主任在線上等，沒有催。',
      'I run disease control for Changhua. The center recommends closing the produce market for three days, and the figures support it: nine cases, all on the unloading bays. The magistrate hears me out. "Three days. And where do two thousand farmers put their cabbages?" That is sound too. In Hsihu today a bunch of greens costs less than the basket. I have two sheets of paper, one with a nine on it and one with two thousand. The center director is holding on the line, without pressing.',
      '彰化の課長です。センターは青果市場の三日間休業を勧めています。数字の上では筋が通ります。患者は九人、全員が荷下ろし場です。県長は聞き終えて言いました。「三日閉めたら、二千人の農家のキャベツはどこへ置くんだ」。それも筋が通っています。渓湖では今日、野菜一束がかごより安いのです。手元の紙は二枚。一枚には九、もう一枚には二千。センター長は電話の向こうで、急かさず待っています。'],
    [
      C('bays', ['請區管一起來看現場：只關卸貨區，改在停車場分時段卸貨', 'Ask the center to come and look: close only the bays, and unload in the car park by time slot', 'センターに現場を見に来てもらう。荷下ろし場だけ閉め、駐車場で時間を分けて荷を下ろす'], ['主任凌晨三點到，穿雨鞋，搬了兩簍高麗菜', 'The director comes at three in the morning in rubber boots and carries two crates of cabbage', 'センター長は午前三時に長靴で現れ、キャベツを二かご運びました'], 'rel+1 local+3 npi:gatherings:1:14@t econ-.001@t', { sets: 'co_bays' }),
      C('close', ['說服縣長：休市，但中央出錢收購', 'Persuade the magistrate: close, and let central government buy the crop', '県長を説得する。休業し、中央が作物を買い取る'], ['那一週，全國的營養午餐都是高麗菜', 'That week every school lunch in the country is cabbage', 'その週、全国の給食がキャベツになりました'], 'npi:gatherings:2:7@t local+2 trust+.02@t', { cost: [4, 1] }),
      C('no', ['照縣長的意思回覆：不關', 'Reply as the magistrate wishes: it stays open', '県長の意向どおり、閉めないと答える'], ['菜賣掉了。第二週，九變成六十一', 'The cabbages are sold. In the second week nine becomes sixty-one', 'キャベツは売れました。二週目、九は六十一になりました'], 'econ+.002@t local-2 seed+22@t'),
    ]),

  E('co_ce_three_systems', '2-6', 'any', { pov: 'health_nurse', r: 'central', c: 'CHA NAN', tags: 'health-station burnout data', w: 1.5 },
    ['同一個人，打三次', 'The same man, typed three times', '同じ人を、三回入力する'],
    ['晚上九點，衛生所。王伯伯，陽性。我先在中央的系統打一次：姓名、證號、發病日。再到縣府的系統打一次，因為縣長的看板要即時。然後是區管的表格，因為中央的系統還沒有「同住失智」那一欄，而區管覺得那一欄很重要。他們說得對，每一個都很重要。王伯伯本人，我今天還沒有時間打電話給他。',
      'Nine at night at the health station. Uncle Wang, positive. First I type him into the central system: name, number, date of onset. Then into the county\'s, because the magistrate\'s dashboard must be live. Then into the regional center\'s form, because the central system has no box for "lives with someone with dementia," and the center thinks that box matters. They are right. Every box matters. I haven\'t had time today to telephone Uncle Wang.',
      '夜九時、衛生所。王おじさん、陽性。まず中央のシステムに、氏名、番号、発病日を入力します。次に県のシステム。県長の画面は即時表示だからです。それからセンターの表。中央のシステムには「認知症の同居人」の欄がなく、センターはそれが大事だと考えているからです。そのとおりです。どの欄も大事です。ただ今日、王おじさん本人に電話する時間が、まだありません。'],
    [
      C('api', ['衛生所只輸入一次，縣府與區管的系統自動介接', 'The station types once; county and center systems pull from it', '入力は衛生所の一回だけ。県とセンターのシステムは自動で受け取る'], ['她打給王伯伯，講了二十分鐘。他太太走失過兩次', 'She rings Uncle Wang and they talk for twenty minutes. His wife has wandered off twice', '看護師は王おじさんに電話し、二十分話しました。奥さんは二度、行方不明になっていました'], 'data+6 burn-5 rel+2 local+3', { cost: [3, 1], sets: 'co_type_once' }),
      C('drop', ['區管先撤回自己的表格', 'The center withdraws its own form', 'センターが、まず自分の表を取り下げる'], ['少打一次。少了那一欄', 'One fewer to type. One box fewer', '入力が一回減り、欄も一つ減りました'], 'burn-3 rel+1 data-1'),
      C('temp', ['派工讀生協助登打', 'Send temporary typists', '入力を手伝うアルバイトを送る'], ['工讀生打得很快，把王伯伯打成了汪伯伯', 'They type fast. Wang becomes Wong', '入力は速いのですが、「王」が「汪」になっていました'], 'burn-2 data-2', { cost: [1, 0] }),
    ]),

  E('co_ce_ten_nurses', '3-5', 'any', { pov: 'centre_director', r: 'central', cast: 'ce_kun co_chi', tags: 'manpower allocation no-win', w: 1.4 },
    ['十位護理師，三個縣市', 'Ten nurses, three local governments', '看護師十人、三つの県市'],
    ['中央撥給中區十位支援護理師。台中要八位，因為病人最多。彰化要六位，因為養護機構最多。南投要三位，因為仁愛鄉現在一位都沒有。加起來十七。坤哥把三封來函攤在桌上，說：「主任，這三封，都是我認識的人寫的，沒有一封灌水。」窗外開始下雨，山上的雨會更大。',
      'We have been given ten extra nurses for the central region. Taichung wants eight, having the most patients. Changhua wants six, having the most care homes. Nantou wants three, because Renai Township now has none at all. That makes seventeen. Brother Kun spreads the three letters on my desk. "I know the people who wrote these, Director. Not one of them is padding." It has begun to rain. It will be raining harder in the mountains.',
      '中央から中区に応援の看護師十人が割り当てられました。台中は八人、患者が最も多いから。彰化は六人、介護施設が最も多いから。南投は三人、仁愛郷には今、一人もいないからです。合わせて十七人。坤さんが三通の文書を机に広げました。「主任、三通とも知り合いが書いた。水増しは一つもない」。外は雨が降り始めました。山の雨は、もっと強いはずです。'],
    [
      C('open', ['三位科長上同一條線，數字全攤開，由他們自己分', 'Put all three chiefs on one line, lay out every figure, and let them divide the ten', '三人の課長を一つの回線につなぎ、数字をすべて見せ、自分たちで分けてもらう'], ['四、三、三。台中先讓的', 'Four, three, three. Taichung gave way first', '四、三、三。先に譲ったのは、台中でした'], 'rel+2 local+4 surge:21@r burn-1', { sets: 'co_open_split' }),
      C('mountain', ['南投三位先拿足，其餘依重症數分', 'Nantou gets its three first; the rest go by severe cases', '南投にまず三人。残りは重症者数で分ける'], ['彰化的科長沒有抗議。她只是問，下次排第幾', 'Changhua does not protest, and only asks where it will stand next time', '彰化は抗議しませんでした。ただ、次は何番目かと尋ねました'], 'surge:21@t local-1 trust+.02@r'),
      C('numbers', ['依確診數比例分配：七、二、一', 'By share of cases: seven, two, one', '患者数に比例して分ける。七、二、一'], ['最公平的公式。仁愛鄉的那一位，第四天病倒了', 'The fairest of formulas. On day four the one in Renai falls ill', '最も公平な式です。仁愛郷の一人は、四日目に倒れました'], 'data+1 rel-1 p(.5){hcw-.04@r}{surge:14@r}'),
    ]),

  E('co_ce_scope', '1-4', 'respiratory contact', { pov: 'investigator', r: 'central', c: 'TXG', cast: 'co_chi ce_kun', tags: 'contact-range disagreement', w: 1.4 },
    ['二十二人，或一千一百人', 'Twenty-two people, or eleven hundred', '二十二人か、千百人か'],
    ['百貨公司週年慶，專櫃小姐確診。市府要匡列同樓層一千一百人，因為「寧可多一點，市民安心」。我們的標準是十五分鐘、兩公尺，算起來二十二人，因為「一千一百人裡有一千零幾十個，會白白關十天」。小紀夾在中間，私下問我：「有沒有可能，我們都是在怕不同的東西？」',
      'The department store\'s anniversary sale, and an assistant at a counter tests positive. The city wants to quarantine all eleven hundred people who were on that floor, because "better too many, and the public can rest easy." Our rule is fifteen minutes within two metres. That gives twenty-two, because "more than a thousand of the others would lose ten days for nothing." Hsiao-Chi, caught between us, asks me privately: "Could it be that we\'re each afraid of a different thing?"',
      '百貨店の創業祭で、売り場の店員が陽性に。市は同じ階にいた千百人全員を接触者にしたい。「多めのほうが市民は安心する」。私たちの基準は二メートル以内で十五分、数えると二十二人。「残りの千人余りが、十日間を無駄にする」からです。間に立つ小紀さんが、そっと聞きました。「もしかして、それぞれ違うものを怖がっているだけなんでしょうか」。'],
    [
      C('tier', ['分三層：二十二人隔離，兩百人採檢，其餘簡訊提醒', 'Three tiers: isolate twenty-two, test two hundred, and text the rest', '三段階に分ける。二十二人は隔離、二百人は検査、残りはメールで注意を促す'], ['第二十三個人，是在兩百人裡找到的', 'The twenty-third is found among the two hundred', '二十三人目は、二百人の中にいました'], 'rel+1 data+4 asc:14@t trust+.02@t', { sets: 'co_tiers' }),
      C('wide', ['配合市府，一千一百人全部隔離', 'Go along with the city and isolate all eleven hundred', '市に合わせ、千百人全員を隔離する'], ['中秋檔期，一百四十個專櫃沒有人', 'For the holiday season a hundred and forty counters stand empty', '書き入れ時に、百四十の売り場が無人になりました'], 'npi:screening:2:10@t econ-.003@t burn+4 local+1'),
      C('narrow', ['堅持二十二人', 'Hold to twenty-two', '二十二人を譲らない'], ['我們是對的，差一個人', 'We are right, but for one', '正しかったのです。一人を除けば'], 'data+1 rel-1 local-1 p(.35){seed+14@t trust-.03@t}{econ+.001@t}'),
    ]),

  E('co_ce_plaque', '6-7', 'any', { pov: 'centre_director', r: 'central', cast: 'ce_kun co_chi', tags: 'credit aftermath', w: 1.7 },
    ['一面獎牌，兩個名字的寬度', 'A plaque with room for two names', '名前二つ分の幅の記念盾'],
    ['疫情過後，中央頒獎，中區管制中心「防疫績優」。獎牌很重，底座可以刻兩行字。坤哥翻著通訊錄，說：「真的要刻，要刻三百六十個人。」他唸：仁愛的阿玲、大城的淑芬、市府打到燒聲的小紀、幫忙開門的鎖匠。典禮在台北，來函註明：「請派代表一名。」',
      'After the epidemic there are awards, and the Central Regional Center is cited for outstanding service. The plaque is heavy, and there is room on its base for two lines. Brother Kun turns the pages of his address book. "If you did it properly you\'d need three hundred and sixty." He reads: A-Ling in Renai, Shu-Fen in Dacheng, Hsiao-Chi at the city who lost a voice on the phone, the locksmith who opened doors. The ceremony is in Taipei. "Kindly send one representative," says the letter.',
      '流行が収まり、中央の表彰で中区管制センターが「防疫功労」に選ばれました。盾は重く、台座には二行彫れます。坤さんが連絡帳をめくりました。「本当に彫るなら、三百六十人だな」。読み上げます。仁愛の阿玲さん、大城の淑芬さん、電話で声をからした市の小紀さん、扉を開けてくれた鍵屋さん。式は台北。案内には「代表者一名」とあります。'],
    [
      C('tour', ['請小紀上台領獎，獎牌輪流放在每間衛生所一個月', 'Have Hsiao-Chi go up to receive it, then lend it to each health station for a month', '小紀さんに受け取ってもらい、盾は各衛生所に一か月ずつ回す'], ['兩年後，它還沒有回到我們這裡', 'Two years on it has still not come back to us', '二年たっても、まだ私たちのところへ戻っていません'], 'rel+2 local+4 hcw+.04@r', { sets: 'co_shared_credit' }),
      C('letter', ['我代表領獎，回來寫三百六十封信', 'I go and collect it, and come home to write three hundred and sixty letters', '私が代表で受け取り、戻って三百六十通の手紙を書く'], ['寫到第兩百封，手會抖', 'By the two-hundredth the hand shakes', '二百通目で、手が震えてきました'], 'rel+1 hcw+.03@r burn+1'),
      C('wall', ['掛在中心大廳', 'Hang it in our lobby', 'センターのロビーに飾る'], ['市府的人來開會，看了一眼，沒有說話', 'People from the city come for a meeting, glance at it and say nothing', '会議に来た市の職員がちらりと見て、何も言いませんでした'], 'rel-1 local-2 cred+.01'),
    ]),

  E('co_ce_maybe_wrong', '2-6', 'any', { pov: 'epi_physician', r: 'central', c: 'TXG CHA', cast: 'co_chi ce_lin', when: 'rel>=2', tags: 'payoff early-warning', w: 2.4 },
    ['主旨：我可能錯了', 'Subject: I may be wrong', '件名：間違っているかもしれません'],
    ['小紀寄來的信，凌晨一點十二分。「林醫師，我可能錯了，所以沒有給長官看。大肚山兩側的藥局，止咳藥這四天多賣了三成，可是通報數是平的。如果是我多心，請刪掉這封信。」附件是一張圖，畫得很乾淨。人只會把「可能錯了」的東西，寄給不會笑自己的人。',
      'A message from Hsiao-Chi, sent at twelve minutes past one in the morning. "Dr Lin, I may be wrong, so I haven\'t shown my superiors. On both sides of Dadu Mountain the pharmacies have sold thirty per cent more cough medicine over four days, but reported cases are flat. If I\'m imagining it, please delete this." Attached is one very clean chart. People send things that may be wrong only to someone who will not laugh.',
      '小紀さんからのメール、午前一時十二分。「林先生、間違っているかもしれないので、上司には見せていません。大肚山の両側の薬局で、この四日間、咳止めの売り上げが三割増えています。でも報告数は横ばいです。考えすぎでしたら、このメールは消してください」。添付は、とてもきれいな図が一枚。「間違っているかもしれない」ものを、人は、笑わない相手にしか送りません。'],
    [
      C('test', ['「沒有多心。天亮前，我們挑十家診所採檢。」', '"You\'re not imagining it. We\'ll choose ten clinics to sample before dawn."', '「考えすぎではありません。夜明けまでに、検査する診療所を十か所選びましょう」'], ['十家，七家有。提早了八天', 'Seven of the ten. Eight days early', '十か所のうち七か所で見つかりました。八日早く'], 'surv.sentinel+1 data+5 asc:14@r rel+1', { sets: 'co_chi_heard' }),
      C('credit', ['立刻往上報，署名寫小紀', 'Report it upwards at once, over Hsiao-Chi\'s name', 'すぐ上に報告し、名前は小紀さんとする'], ['市府的長官第一次知道，自己局裡有這個人', 'The city\'s leaders learn for the first time whom they employ', '市の幹部は、自分の局にこういう人がいることを初めて知りました'], 'data+4 local+2 rel+1 asc:14@t'),
      C('wait', ['先觀察一週', 'Watch it for a week', '一週間、様子を見る'], ['八天後，證明小紀沒有錯', 'Eight days later Hsiao-Chi is proved right', '八日後、小紀さんが正しかったと証明されました'], 'seed+20@r rel-1'),
    ]),

  E('co_ce_own_screening', '2-6', 'any', { pov: 'centre_director', r: 'central', c: 'CHA TXG', when: 'rel<=-2', tags: 'cold autonomy testing', w: 2.4 },
    ['他們自己驗了四千人', 'They tested four thousand on their own', '彼らは独自に四千人を検査した'],
    ['我從報紙上知道，縣衛生局沒有照中央的採檢標準，自己驗了四千名無症狀的人，找到十一位。中央很生氣：「各做各的，數字會亂，檢驗量能也會被吃光。」縣裡的回答也很清楚：「我們三週前建議過放寬，沒有收到回覆。」我去翻收文紀錄。真的有。那封信躺在我們中心，狀態是：處理中。',
      'I learn it from the newspaper. A county bureau has ignored the national testing criteria, tested four thousand people without symptoms, and found eleven. The capital is furious: "If everyone goes their own way the numbers are chaos, and there go our laboratories." The county\'s answer is just as plain: "Three weeks ago we proposed wider testing. We had no reply." I look through the register of incoming mail. It is true. The letter is here, in our center. Status: being processed.',
      '新聞で知りました。県の衛生局が中央の検査基準に従わず、無症状の四千人を独自に検査し、十一人を見つけたのです。中央は怒っています。「各自が勝手にやれば、数字は混乱し、検査能力も食いつぶされる」。県の答えもはっきりしています。「三週間前に基準の緩和を提案したが、返事がなかった」。受付記録を調べると、本当でした。その文書はうちのセンターにあり、状態は「処理中」です。'],
    [
      C('own', ['公開承認信在我們這裡卡住，請縣府分享資料與方法', 'Say publicly that the letter stuck with us, and ask the county to share its data and method', '文書が私たちの所で止まっていたと公に認め、データと方法の共有を県に頼む'], ['標準在下一次會議改了。沒有人道賀，也沒有人受罰', 'The criteria change at the next meeting. No one is congratulated and no one is punished', '基準は次の会議で改められました。祝う人も、罰せられる人もいません'], 'rel+3 data+5 local+4 conf-.01', { sets: 'co_apology' }),
      C('quiet', ['私下補回覆，請雙方低調', 'Reply to the letter now, and ask both sides to say no more', '今から返事を出し、双方に静かにしてもらう'], ['報紙兩天後就忘了。縣裡的人沒有', 'The papers forget in two days. The county does not', '新聞は二日で忘れました。県の人たちは、忘れていません'], 'local+1 data+1'),
      C('probe', ['依中央指示，啟動行政調查', 'Open an administrative inquiry, as the capital instructs', '中央の指示どおり、行政調査を始める'], ['十一位已經隔離。下一個縣市，發現了也不會說', 'The eleven are in isolation. The next county to find something will not say so', '十一人は隔離されています。次に何かを見つけた県は、黙っているでしょう'], 'rel-1 local-6 data-4 trust-.02@r'),
    ]),
];
