// Field investigations, second pack, VII: places and people the standard form was not designed for.
import { E, C } from '../dsl.js';

export const FIELD2_PEOPLE = [
  E('f2_pe_slaughter', '0-7', 'zoonotic', { pov: 'epi_physician', r: 'south', tags: 'streptococcus-suis abattoir hearing', w: 1.2 },
    ['屠宰場，凌晨兩點，他聽不見我', 'The abattoir at two in the morning; he cannot hear me', '午前二時の食肉処理場、彼には私の声が聞こえない'],
    ['豬鏈球菌腦膜炎，四十四歲，活下來了，左耳聽不見，右耳剩一半。他是分切手，手上永遠有新的小傷口，因為刀很快、豬很多、手套會滑。\n\n凌晨兩點我去看他的同事們工作。領班對著我吼，因為機器聲音很大。三十六個人，戴防割手套的有五個。領班說：「手套公司有發，戴了一小時少切二十頭。」薪水是算頭的。',
      'Streptococcus suis meningitis. He is forty-four, and he survived, with no hearing in the left ear and half of it in the right. He is a cutter. There are always small new cuts on his hands, because the knives are quick, the pigs are many, and gloves slip.\n\nAt two in the morning I go to watch his colleagues work. The foreman has to shout over the machinery. Of thirty-six people, five are wearing cut-proof gloves. "The company gives them out," he shouts. "Wear them and you do twenty fewer an hour." They are paid by the head.',
      '豚レンサ球菌による髄膜炎。四十四歳の彼は助かりましたが、左耳は聞こえず、右耳は半分です。仕事は解体。刀は速く、豚は多く、手袋は滑るので、手にはいつも新しい小さな傷があります。\n\n午前二時、同僚たちの作業を見に行きました。機械の音が大きく、班長は怒鳴るように話します。三十六人のうち、耐切創手袋をしているのは五人。「会社は配ってるよ。着けると一時間に二十頭減るんだ」。賃金は、頭数で決まります。'],
    [
      C('pay', ['找勞檢一起談：計件改成底薪加計件，手套算工具', 'Bring in the labour inspector: a base wage plus piecework, with gloves counted as equipment', '労働検査官と一緒に交渉する。基本給に出来高を加え、手袋は道具として扱う'], ['談了五個月。三十六雙手套，都舊了', 'It takes five months. All thirty-six pairs of gloves are now well worn', '五か月かかりました。三十六組の手袋は、どれも使い込まれています'], 'trust+.03@t burn+2 asc:14@t econ-.001@t', { cost: [0, 1], sets: 'f2_paid_by_head' }),
      C('wash', ['先做得到的：每四十頭停一次，沖手、換創可貼', 'Do what can be done now: stop every forty head to rinse hands and change dressings', 'できることから。四十頭ごとに止め、手を流し、絆創膏を替える'], ['停一次兩分鐘。領班用喊的提醒大家', 'Each stop is two minutes. The foreman shouts the reminder', '一度に二分。班長が大声で知らせます'], 'asc:14@t trust+.01@t data+1'),
      C('poster', ['貼海報：有傷口請勿作業', 'Put up a poster: do not work with open cuts', '「傷のある人は作業しないこと」の張り紙をする'], ['照海報做，當天沒有人可以上班', 'If anyone obeyed the poster there would be nobody at work today', '張り紙どおりなら、その日働ける人は一人もいません'], 'data-1 trust-.01@t'),
    ]),

  E('f2_pe_day_labour', '0-7', 'respiratory', { pov: 'investigator', months: [10, 12], tags: 'logistics warehouse day-labour contact-list', w: 1.3 },
    ['購物節，理貨中心，名單只有綽號', 'Sale season at the sorting centre, and the list is all nicknames', 'セールの季節の仕分けセンター、名簿はあだ名だけ'],
    ['雙十一的物流中心，一個晚上六百個臨時工，輸送帶不能停。確診的那一位站在第七線，旁邊是誰？領班給我一張點名單：阿猴、胖子、大學生、大學生二、彰化的。\n\n他們領現金，每天不一定是同一批人。領班不是在瞞，他真的不知道。「你問阿猴，」他說，「阿猴什麼都知道。」',
      'A logistics centre in the great November sale: six hundred casual workers a night, and a belt that cannot stop. The confirmed case was on line seven. Who was beside him? The foreman gives me the roll: Monkey, Fatty, Student, Student Two, the One from Changhua.\n\nThey are paid in cash, and not always the same people from night to night. The foreman is not hiding anything. He truly does not know. "Ask Monkey," he says. "Monkey knows everything."',
      '十一月の大セールの物流センター。一晩に六百人の臨時工、ベルトは止められません。陽性の人は七番ラインにいました。隣は誰だったのか。班長がくれた名簿にはこうあります。猿、でぶ、大学生、大学生二号、彰化の人。\n\n賃金は現金で、日によって顔ぶれも違います。班長は隠しているのではなく、本当に知らないのです。「猿に聞きな」と彼は言いました。「猿は何でも知ってる」。'],
    [
      C('monkey', ['去找阿猴，請他吃宵夜', 'Find Monkey, and buy him a late supper', '猿を探し、夜食をごちそうする'], ['他用筷子在桌上排出第七線。十一個人，他認得九個人的摩托車', 'He lays out line seven on the table with chopsticks. Eleven people, and he knows nine of them by their scooters', '彼は箸で、机の上に七番ラインを並べました。十一人。うち九人は、バイクでわかると言います'], 'data+5 trust+.02@t asc:14@t', { sets: 'f2_monkey' }),
      C('gate', ['在發薪水的桌子旁邊擺採檢站', 'Put a testing table beside the pay desk', '給料を渡す机の隣に、検査の机を置く'], ['領錢的隊伍，六百個人都會排', 'All six hundred of them will stand in that queue', '給料の列には、六百人全員が並びます'], 'data+4 asc:14@t', { cost: [1, 0], sets: 'f2_pay_desk' }),
      C('law', ['要求業者提供完整名冊，否則開罰', 'Require a full register from the operator, or issue a fine', '業者に完全な名簿を求め、なければ罰金を科す'], ['名冊兩天後來了，很完整。有四十個人叫王小明', 'The register arrives in two days, and it is complete. Forty of the men have the same name, the one used on sample forms', '名簿は二日後に届き、完璧でした。四十人が、記入例によくある同じ名前でした'], 'data-2 econ-.001@t'),
    ]),

  E('f2_pe_eid', '0-7', 'respiratory contact', { pov: 'investigator', months: [2, 5], tags: 'measles eid migrant community partnership', w: 1.2 },
    ['開齋節前三天，車站大廳', 'Three days before Eid, the station concourse', 'イードの三日前、駅の大広間'],
    ['一名麻疹個案，確診前一天在清真寺幫忙搬椅子。三天後是開齋節，會有幾萬人聚在車站和公園。長官傳訊息：「能不能勸他們不要辦？」\n\n教長看完我的名單，拿起電話，用三種語言各說了一分鐘。然後他問我：「你的疫苗可以打到幾點？我們晚上十點才吃完飯。」',
      'A measles case who spent the day before diagnosis carrying chairs at the mosque. In three days it is Eid, and tens of thousands will gather at the station and in the parks. A message arrives from above. "Can you persuade them not to hold it?"\n\nThe imam reads my list, picks up the telephone, and speaks for a minute in each of three languages. Then he asks me, "How late can you vaccinate? We do not finish eating until ten."',
      '麻疹の患者が一人。診断の前日、モスクで椅子運びを手伝っていました。三日後はイードで、数万人が駅や公園に集まります。上司からメッセージが来ました。「開催しないよう説得できませんか」。\n\nイマームは名簿に目を通すと電話を取り、三つの言語で一分ずつ話しました。それから私に尋ねます。「ワクチンは何時まで打てますか。私たちの食事が終わるのは、夜十時です」。'],
    [
      C('ten', ['打到凌晨一點，就在清真寺地下室', 'Until one in the morning, in the basement of the mosque', '午前一時まで打つ。モスクの地下で'], ['兩晚，八百六十人。節日照常，沒有第二代', 'Eight hundred and sixty people in two nights. Eid goes ahead, and there is no second generation', '二晩で八百六十人。祭りは予定どおり開かれ、二次感染は出ませんでした'], 'uptake:14@t trust+.03@t burn+3 asc:14@t', { sets: 'f2_mosque_night' }),
      C('list', ['先找那天搬椅子的人，還在七十二小時內', 'First find the people who carried chairs that day; they are still inside seventy-two hours', 'まず、あの日椅子を運んだ人たちを。まだ七十二時間以内だ'], ['十七位，教長一個一個打，半小時找齊', 'Seventeen. The imam rings them one by one, and has them all in half an hour', '十七人。イマームが一人ずつ電話し、三十分で全員見つかりました'], 'data+4 asc:14@t trust+.02@t'),
      C('cancel', ['轉達長官的意思', 'Pass on what the message said', '上司の意向を伝える'], ['教長點點頭，說會考慮。他們去了另一個公園，沒有告訴我', 'The imam nods, and says they will consider it. They hold it in another park, and do not tell me', 'イマームはうなずき、考えますと言いました。彼らは別の公園に集まり、私には知らせませんでした'], 'trust-.03@t data-2 p(.4){seed+8@r}'),
    ]),

  E('f2_pe_concert', '0-7', 'respiratory', { pov: 'bureau_chief', tags: 'measles concert mass-notification', w: 1.3 },
    ['四萬人的演唱會，搖滾區 B', 'Forty thousand at a concert, standing area B', '四万人のコンサート、スタンディングB区'],
    ['麻疹個案，可傳染期間去過體育場，站在搖滾區 B，唱了兩個半小時。露天、四萬人。要不要發細胞簡訊？\n\n發給四萬人，急診明天會爆。只發搖滾區 B，兩千四百人，可是他中場去排過廁所，隊伍穿過三個區。主辦單位問：「能不能不要寫歌手的名字？」',
      'A measles case who went to a stadium while infectious, stood in area B, and sang for two and a half hours. Open air, forty thousand people. Do we send a cell broadcast?\n\nSend it to forty thousand and the emergency departments will burst tomorrow. Send it only to area B, twenty-four hundred people, and leave out the fact that he queued for the toilet in the interval, through three areas. The organisers ask, "Could you leave out the singer\'s name?"',
      '麻疹の患者が、うつる時期にスタジアムへ行き、スタンディングB区で二時間半歌っていました。屋外、四万人。携帯の一斉通知を出すべきでしょうか。\n\n四万人に送れば、明日の救急はあふれます。B区の二千四百人だけに送るなら、彼が途中でトイレに並び、列が三つの区を通っていたことが抜け落ちます。主催者が聞きました。「歌手の名前は、伏せられませんか」。'],
    [
      C('three', ['分三層：B 區個別通知；全場發購票簡訊，只寫三件事；急診先收到我們的電話', 'Three layers: individual notices for area B; a message to every ticket holder with three facts; and we ring the emergency departments first', '三層に分ける。B区には個別通知、全員には購入者向けの短文で三つのことだけ、救急には先に電話する'], ['急診多了六十人，不是六千人。後來有兩位發病，都在 B 區', 'The emergency departments see sixty extra people, not six thousand. Two fall ill later, both from area B', '救急の増加は六千人ではなく六十人。のちに二人が発病し、どちらもB区でした'], 'data+3 trust+.03@t info-.02@t asc:14@t burn+2', { sets: 'f2_three_layers' }),
      C('all', ['發給所有人，寧可多不可少', 'Send it to everyone; better too many than too few', '全員に送る。少ないより多いほうがいい'], ['粉絲自己做了懶人包，比我們的清楚', 'The fans make their own summary, and it is clearer than ours', 'ファンが自分たちでまとめを作りました。こちらのより、わかりやすいものでした'], 'trust+.02@h info+.02 hcw-.01@t'),
      C('b', ['只通知搖滾區 B', 'Notify area B only', 'B区だけに通知する'], ['第三位發病的，是排在他後面等廁所的人', 'The third person to fall ill had been behind him in the queue for the toilet', '三人目の発病者は、トイレの列で彼の後ろにいた人でした'], 'data-1 seed+5@t trust-.01@t'),
    ]),

  E('f2_pe_stateless_child', '0-7', 'any', { pov: 'health_nurse', tags: 'stateless child vaccination undocumented fear', w: 1.2 },
    ['這個孩子，電腦裡查不到', 'There is no such child in the computer', 'この子は、コンピューターに出てこない'],
    ['里長太太帶來一個兩歲多的小女孩，說是朋友的孩子，借放一下。女孩會講三種語言，沒有健保卡，沒有手冊，一針都沒打過。\n\n系統要我輸入身分證字號。游標一直閃。里長太太站得很近，聲音很輕：「她媽媽在外面，不敢進來。她說，如果要填地址，她就帶走。」',
      'The village head\'s wife has brought in a girl of two, a friend\'s child, she says, whom she is minding for a while. The child speaks three languages. She has no health insurance card and no booklet, and has never had a single injection.\n\nThe system asks me for her national ID number. The cursor goes on blinking. The woman stands close and speaks softly. "Her mother is outside. She doesn\'t dare come in. She says that if you need an address, she will take her away."',
      '里長の奥さんが、二歳すぎの女の子を連れてきました。友人の子を少し預かっているのだと言います。女の子は三つの言葉を話し、保険証も手帳もなく、注射は一本も打っていません。\n\nシステムは身分証番号を求めます。カーソルが点滅しています。奥さんは近くに立ち、小さな声で言いました。「お母さんは外にいて、入れないの。住所を書くなら連れて帰る、って」。'],
    [
      C('jab', ['用紙本。先打，寫下孩子的名字和下一次的日期', 'Use paper. Vaccinate, and write down the child\'s name and the next date', '紙を使う。まず接種し、子どもの名前と次の日付だけを書く'], ['她自己選了左手。那張紙，她媽媽摺得很小，收進皮夾', 'She chooses the left arm herself. Her mother folds the sheet very small and puts it in her purse', '女の子は自分で左腕を選びました。その紙を、母親は小さく折って財布にしまいました'], 'trust+.03@t data+1 priv-1', { sets: 'f2_paper_card', next: 'f2_pe_stateless_back@75' }),
      C('go', ['走出去，站在騎樓，先跟媽媽說話，不帶任何表格', 'Go outside and talk to the mother under the arcade, with no forms in my hand', '外へ出て、軒下で母親と話す。書類は何も持たずに'], ['她只問：「打了會不會痛？」', 'She has only one question. "Will it hurt her?"', '彼女が聞いたのは一つだけでした。「痛いですか」'], 'trust+.03@t burn+1', { next: 'f2_pe_stateless_back@75' }),
      C('refer', ['請社會局先協助身分問題，再來接種', 'Refer them to social services for the question of status, and vaccinate afterwards', '先に社会局へつなぎ、身分の問題が片づいてから接種する'], ['轉介單開好的時候，騎樓已經沒有人了', 'By the time the referral is filled in there is nobody under the arcade', '紹介状を書き終えたとき、軒下にはもう誰もいませんでした'], 'trust-.02@t data-2 seed+2@t'),
    ]),

  E('f2_pe_stateless_back', '0-7', 'any', { pov: 'health_nurse', chain: true, tags: 'stateless callback vaccination' },
    ['約好的那一天，下著雨', 'It rains on the day we had agreed', '約束の日は、雨だった'],
    ['第二劑的日子，下大雨。我想她們不會來了，把冰箱門關上。四點五十分，玻璃門外站著三個大人、五個小孩，共用兩把傘。\n\n媽媽從皮夾拿出那張摺得很小的紙，指給我看日期。然後她指著後面，很慢地說：「這些，也是電腦裡沒有。」',
      'The day of the second dose, and it is pouring. They will not come, I think, and I shut the refrigerator. At ten to five there are three adults and five children outside the glass door, sharing two umbrellas.\n\nThe mother takes the tightly folded paper from her purse and points to the date. Then she points behind her, and says very slowly, "These ones, also not in the computer."',
      '二回目の日は大雨でした。もう来ないだろうと、冷蔵庫の扉を閉めました。四時五十分、ガラス戸の外に大人が三人、子どもが五人、傘は二本。\n\n母親は小さく折った紙を財布から出し、日付を指しました。それから後ろを指して、とてもゆっくり言いました。「この子たちも、コンピューターにいない」。'],
    [
      C('open', ['把冰箱打開，再拿五張紙', 'Open the refrigerator, and take out five more sheets of paper', '冷蔵庫を開け、紙をもう五枚出す'], ['五點半下班。那天七點才關燈', 'We finish at half past five. That day the lights go off at seven', '終業は五時半。その日、明かりを消したのは七時でした'], 'trust+.03@t uptake:7@t burn-1'),
      C('system', ['打完之後寫一份提案：給沒有號碼的孩子一個接種代碼', 'Vaccinate them, and then draft a proposal: a vaccination code for children with no number', '接種した後、提案を書く。番号のない子どもに、接種のためのコードを'], ['提案在三個部門之間走了十四個月，最後通過了', 'It goes back and forth between three departments for fourteen months, and then it is approved', '提案は三つの部署を十四か月行き来し、最後に通りました'], 'data+4 trust+.02@h burn+1'),
    ]),

  E('f2_pe_blind_masseur', '0-7', 'respiratory contact', { pov: 'investigator', tags: 'visually-impaired massage contact-memory', w: 1.1 },
    ['她記得每一個人的肩膀', 'She remembers everyone\'s shoulders', '彼女は一人ひとりの肩を覚えている'],
    ['視障按摩小站，按摩師確診流感併發肺炎，同事想知道自己有沒有被傳染，客人有誰。預約是現場排的，沒有名單。店長很抱歉：「我們看不到客人長什麼樣子。」\n\n她在病床上聽完我的問題，笑了一下。「星期二下午，第一位，右肩比左肩高，用綠油精，講話有台中腔。第二位，膝蓋開過刀。」她說了四十分鐘，中間沒有停。',
      'A massage station run by visually impaired therapists. One of them has influenza with pneumonia; her colleagues want to know whether they have caught it, and who the clients were. It is walk-in, and there is no list. The manager apologises. "We can\'t see what they look like."\n\nIn her hospital bed she hears my question and smiles. "Tuesday afternoon. The first one, right shoulder higher than the left, uses menthol oil, a Taichung accent. The second has had an operation on the knee." She talks for forty minutes without a pause.',
      '視覚障害のある人たちが働くマッサージの店で、一人がインフルエンザから肺炎になりました。同僚は自分にうつっていないか、客は誰だったのかを知りたがっています。予約は当日の先着順で、名簿はありません。店長は謝ります。「お客さんの顔は、私たちには見えないので」。\n\n病床の彼女は質問を聞いて、少し笑いました。「火曜の午後。一人目は右肩が左より高くて、ハッカ油のにおい、台中のなまり。二人目は膝を手術した人」。四十分、途切れずに話してくれました。'],
    [
      C('write', ['一字不漏記下來，下午坐在店門口等這些肩膀', 'Write down every word, and in the afternoon sit at the door and wait for those shoulders', '一言も漏らさず書き留め、午後は店の前で、その肩を待つ'], ['十四位認出十一位。綠油精那位說：「你怎麼知道是我？」', 'I recognise eleven of the fourteen. "How did you know it was me?" says the one with the menthol oil', '十四人のうち十一人がわかりました。ハッカ油の人が言いました。「どうして私だとわかったの」'], 'data+5 trust+.03@t', { sets: 'f2_shoulders' }),
      C('voice', ['請她錄成語音，讓同事聽，他們也認得', 'Have her record it for her colleagues, who will know them too', '録音してもらい、同僚に聞いてもらう。彼らにもわかるはずだ'], ['同事補了兩位。衛教也改成錄音，這是第一次有人想到', 'They add two more. The health advice goes out as a recording as well. Nobody had thought of that before', '同僚がさらに二人を足しました。案内も録音にしました。思いついたのは、これが初めてです'], 'data+4 trust+.02@t'),
      C('camera', ['調車站的監視器', 'Request the station\'s security footage', '駅の防犯カメラを調べる'], ['畫面很清楚。沒有人認得畫面裡的人', 'The pictures are very clear. Nobody knows the people in them', '映像は鮮明です。写っている人を、誰も知りませんでした'], 'data+1 priv+3'),
    ]),

  E('f2_pe_bruise', '0-7', 'any', { pov: 'health_nurse', tags: 'domestic-violence child mandatory-report home-visit', w: 1.2 },
    ['我是來問水痘的', 'I had come to ask about chickenpox', '私は水痘のことを聞きに来た'],
    ['居家訪視，八歲，水痘第四天。我請他把上衣拉起來，看疹子結痂了沒有。疹子旁邊有別的東西：長條形的、兩種顏色、新的疊著舊的。\n\n他很快把衣服放下來，看著門。爸爸在客廳喊：「好了沒？」我的表格上，下一題是：「同住家人有無類似症狀？」',
      'A home visit: eight years old, day four of chickenpox. I ask him to lift his shirt so that I can see whether the spots have crusted. Beside the spots there is something else. Long marks in two colours, new ones lying across old ones.\n\nHe pulls the shirt down quickly and looks at the door. "Finished yet?" his father calls from the living room. The next question on my form is, "Do other members of the household have similar symptoms?"',
      '家庭訪問、八歳、水痘の四日目です。かさぶたになったかを見るため、上着を上げてもらいました。発疹の横に、別のものがありました。細長く、二つの色で、新しいものが古いものに重なっています。\n\n彼はすぐに服を下ろし、扉を見ました。居間から父親の声がします。「まだですか」。私の調査票の次の問いは「同居の家族に、似た症状はありますか」です。'],
    [
      C('calm', ['照常把水痘問完，語氣不變；離開後立刻通報，並陪社工當天回來', 'Finish the chickenpox questions in the same voice; report it as soon as I leave, and come back that day with the social worker', '同じ声で水痘の質問を最後まで続ける。出たらすぐ通報し、その日のうちにソーシャルワーカーと戻る'], ['門第二次打開時，他先看了我的鞋子，再看我', 'When the door opens the second time he looks at my shoes first, and then at me', '二度目に扉が開いたとき、彼はまず私の靴を見て、それから私を見ました'], 'trust+.02@t burn+3', { sets: 'f2_came_back' }),
      C('hospital', ['說水痘有併發症的疑慮，今天要去醫院看一下', 'Say that there may be complications and he should be seen at the hospital today', '水痘の合併症が心配なので、今日のうちに病院で診てもらいましょう、と言う'], ['醫院那邊已經等著。他在車上問，他可不可以不要回家', 'The hospital is waiting. In the car he asks whether he has to go home', '病院は待っていてくれました。車の中で彼は、家に帰らなくてもいいか、と聞きました'], 'trust+.02@t burn+4 data+1'),
      C('ask', ['當場問爸爸，那是怎麼來的', 'Ask the father there and then how it happened', 'その場で父親に、どうしてついたのかを聞く'], ['「跌倒。」通報照樣送了。那天晚上，我一直看手機', '"He fell." I report it all the same. All that evening I keep looking at my phone', '「転んだんです」。通報はしました。その夜、私はずっと携帯を見ていました'], 'burn+6 trust-.02@t'),
    ]),

  E('f2_pe_repatriate', '0-7', 'any', { pov: 'investigator', urgent: true, tags: 'migrant employer retaliation airport', w: 1.3 },
    ['晚上九點四十五分的班機', 'The 21:45 flight', '夜九時四十五分の便'],
    ['傍晚六點，通譯阿姊傳來一張照片，一張機票，今晚九點四十五分。是我上週訪談過的印尼籍女工，她老實告訴我，宿舍裡有八個人在咳，廠方不讓請假。\n\n廠方說她是「自願提前解約」。她傳給我三個字的中文，應該是查了很久：「沒有自願。」到機場要五十分鐘。這不在我的職務說明裡。',
      'Six in the evening. The interpreter sends me a photograph of an air ticket, for 21:45 tonight. It belongs to the Indonesian worker I interviewed last week, who told me honestly that eight people in the dormitory were coughing and the factory would not give them leave.\n\nThe factory says she has "voluntarily ended her contract early." She has sent me a message of a few Chinese characters, and must have spent a long time looking them up. "Not voluntary." The airport is fifty minutes away. None of this is in my job description.',
      '夕方六時、通訳の女性から写真が届きました。今夜九時四十五分の航空券です。先週話を聞いたインドネシア人の女性工員のものでした。寮で八人が咳をしているのに会社が休ませてくれない、と正直に話してくれた人です。\n\n会社は「自主的な早期解約」だと言います。彼女から、短い中国語のメッセージが来ました。きっと長い時間をかけて調べたのでしょう。「自主的ではない」。空港まで五十分。私の職務規定には、何も書かれていません。'],
    [
      C('call', ['打 1955 移工專線，再打機場的解約驗證櫃台，今晚攔下來', 'Ring the 1955 worker hotline and then the airport service desk, and have it stopped tonight', '移住労働者の相談電話一九五五へ、続いて空港の窓口へ電話し、今夜止めてもらう'], ['九點零五分，她從隊伍裡被請出來。她抱著一個枕頭', 'At five past nine she is asked to step out of the queue. She is carrying a pillow', '九時五分、彼女は列から呼び出されました。枕を抱えていました'], 'trust+.03@h burn+2 data+2', { sets: 'f2_not_voluntary', next: 'f2_pe_repatriate_letter@55' }),
      C('drive', ['開車去', 'Drive there', '車で向かう'], ['我九點十八分到。她已經過了安檢，隔著玻璃，她把手掌貼上來', 'I arrive at eighteen minutes past nine. She is through security. She puts her palm against the glass', '九時十八分に着きました。彼女は保安検査の向こうでした。ガラス越しに、手のひらを当てました'], 'burn+4 trust+.01@t', { next: 'f2_pe_repatriate_letter@55' }),
      C('log', ['記錄下來，明天函請勞工單位查明', 'Record it, and write to the labour authorities tomorrow', '記録し、明日、労働の部局に調査を求める文書を出す'], ['公文寫得很好。宿舍裡剩下的七個人，後來都說沒有咳', 'It is a very good letter. The other seven in the dormitory all say now that they have no cough', '文書はよく書けました。寮に残った七人は、その後みな「咳はない」と言いました'], 'data-4 trust-.03@t'),
    ]),

  E('f2_pe_repatriate_letter', '0-7', 'any', { pov: 'investigator', chain: true, tags: 'migrant callback' },
    ['一封貼了花的郵票的信', 'A letter with a flower on the stamp', '花の切手が貼られた手紙'],
    ['辦公室很少收到手寫的信。裡面是阿姊幫她翻的，一頁：「先生女士您好，我的朋友們現在可以請假了。工廠換了新的組長。有人發燒的時候，她們說，就打給那個問問題的人。」\n\n最後一行沒有翻，附了一張便條：「這一句我不翻，你留著，等你學會了再看。」',
      'The office seldom gets a letter written by hand. Inside is one page, with the interpreter\'s translation. "Dear Sir or Madam, my friends can take leave now. The factory has a new team leader. When someone has a fever, they say, ring the person who asks questions."\n\nThe last line has not been translated. There is a note clipped to it. "I am not going to translate this one. Keep it, and read it when you have learned."',
      '事務所に手書きの手紙が届くことは、めったにありません。中の一枚には、通訳の女性の訳が添えてありました。「拝啓、私の友人たちは今、休みを取れるようになりました。工場には新しい班長が来ました。誰かが熱を出したら、あの質問をする人に電話しよう、とみんな言っています」。\n\n最後の一行だけ訳がなく、付箋がありました。「この一文は訳しません。取っておいて、読めるようになったら読んでください」。'],
    [
      C('learn', ['報名晚上的印尼語班', 'Sign up for the evening Indonesian class', '夜のインドネシア語講座に申し込む'], ['第十一堂課，我看懂了。我沒有告訴任何人', 'In the eleventh lesson I understand it. I have not told anyone what it says', '十一回目の授業で、読めました。何と書いてあったかは、誰にも言っていません'], 'burn-3 trust+.02@h'),
      C('wall', ['貼在會議室，寫上「個案回報管道」', 'Pin it up in the meeting room, under "reporting channels"', '会議室に貼り、「患者からの連絡経路」と書き添える'], ['新人都問，為什麼這張是手寫的', 'Every newcomer asks why that one is handwritten', '新人はみな、なぜこれだけ手書きなのかと聞きます'], 'burn-1 data+2'),
    ]),

  E('f2_pe_javanese', '0-7', 'any', { pov: 'investigator', tags: 'interpreter language comprehension', w: 1.2 },
    ['他一直點頭，每一題都點頭', 'He nods, and he nods at every question', '彼はずっとうなずいている。どの質問にも'],
    ['漁工，二十歲，住院第三天。印尼語通譯問得很清楚，他每一題都點頭。有沒有咳血？點頭。有沒有出過國？點頭。有沒有結婚？點頭。\n\n通譯把筆放下來，用另一種口音，慢慢問了一句很短的話。他的眼睛忽然亮了，說了一長串。通譯對我說：「他講爪哇話。印尼話，他聽得懂大概三成。他剛才點頭，是因為有禮貌。」',
      'A fisherman, twenty years old, on his third day in hospital. The interpreter puts everything clearly in Indonesian, and he nods at every question. Coughing blood? A nod. Been abroad? A nod. Married? A nod.\n\nThe interpreter puts down the pen. In a different accent, slowly, comes one short sentence. His eyes light up, and he talks and talks. "He speaks Javanese," the interpreter tells me. "He follows perhaps a third of the Indonesian. He was nodding to be polite."',
      '漁船員、二十歳、入院三日目です。インドネシア語の通訳ははっきり尋ね、彼はどの質問にもうなずきます。血の混じる咳は。うなずく。渡航歴は。うなずく。結婚は。うなずく。\n\n通訳がペンを置き、別の抑揚で、ゆっくり短い一言を尋ねました。彼の目がぱっと明るくなり、長く話し始めます。通訳が言いました。「ジャワ語なんです。インドネシア語は、わかって三割ほど。うなずいていたのは、礼儀正しいからです」。'],
    [
      C('again', ['從第一題，全部重來一次', 'Start again from question one', '最初の質問から、すべてやり直す'], ['全部不一樣，除了年紀', 'Every answer is different, except his age', '答えはすべて違いました。年齢のほかは'], 'data+5 trust+.03@t burn+1', { sets: 'f2_first_language' }),
      C('form', ['在疫調單上加一格：「在家裡說什麼話？」', 'Add a box to the form: "What do you speak at home?"', '調査票に欄を足す。「家では何語を話しますか」'], ['第一年，填出了十九種答案', 'In the first year it collects nineteen different answers', '最初の年、十九通りの答えが集まりました'], 'data+4 trust+.01@h', { sets: 'f2_first_language' }),
      C('key', ['時間不多，只重問最重要的三題', 'Time is short; ask only the three most important questions again', '時間がない。いちばん大事な三問だけ聞き直す'], ['三題都改了。其他二十題，我標上「不確定」', 'All three answers change. I mark the other twenty "uncertain"', '三問とも答えが変わりました。残る二十問には「不確か」と印をつけました'], 'data+3'),
    ]),

  E('f2_pe_live_van', '0-7', 'any', { pov: 'bureau_chief', urgent: true, tags: 'media before-notification family', w: 1.3 },
    ['電視比通報單早到四十分鐘', 'Television got there forty minutes before the notification', 'テレビは、届出より四十分早く来た'],
    ['我是在便利商店的電視上知道的。標題：「獨家：某國小驚傳不明死亡」。畫面是一扇鐵門，門前有一雙小小的雨鞋。\n\n通報單還沒有進系統。醫院說剛要送。記者的電話已經打來了，一通接一通，第四通是校長，第五通，是一個很平靜的聲音：「我是她媽媽。請問電視說的，是真的嗎？」',
      'I hear about it from a television in a convenience store. "Exclusive: unexplained death at a primary school." The picture is of an iron gate, with a very small pair of rain boots in front of it.\n\nThe notification is not in the system yet. The hospital says it was just about to send it. Reporters are ringing already, one after another. The fourth call is the head teacher. The fifth is a very calm voice. "I am her mother. What they are saying on television, is it true?"',
      '知ったのは、コンビニのテレビでした。「独自、ある小学校で原因不明の死亡」。画面には鉄の門と、その前に置かれた、小さな長靴が映っています。\n\n届出はまだシステムに入っていません。病院は、今送るところだったと言います。記者からの電話が次々に鳴り、四本目は校長、五本目は、とても静かな声でした。「あの子の母です。テレビで言っていることは、本当ですか」。'],
    [
      C('mother', ['其他電話都不接。跟她說我現在過去', 'Answer none of the others. Tell her I am coming now', 'ほかの電話には出ない。彼女に、今から伺いますと伝える'], ['我在她家的時候，手機震了六十一次', 'While I am at her house my phone vibrates sixty-one times', '彼女の家にいる間、携帯は六十一回震えました'], 'trust+.03@t burn+4 info+.01', { sets: 'f2_fifth_call' }),
      C('three', ['先給媒體三句話：我們知道什麼、不知道什麼、幾點再說；請他們撤走門口的鏡頭', 'Give the press three sentences first: what we know, what we do not, and when we will speak again. Ask them to take the cameras away from the gate', '先に報道へ三つの文を。わかっていること、わからないこと、次に話す時刻。そして門前のカメラを引いてもらう'], ['兩家撤了，一家沒有。雨鞋被打上了馬賽克', 'Two of them leave, and one does not. Somebody blurs the boots', '二社が引き、一社は残りました。長靴には、ぼかしが入りました'], 'info-.03@t trust+.02@t data+1'),
      C('hospital', ['先問醫院，為什麼電視先知道', 'First ask the hospital why television knew before we did', 'まず病院に、なぜテレビが先に知ったのかを問う'], ['查了兩週，沒有查出是誰。她媽媽後來是從重播知道死因的', 'Two weeks of inquiry do not find out who. The mother learns the cause of death from a repeat of the news', '二週間調べても、誰かはわかりませんでした。母親が死因を知ったのは、ニュースの再放送でした'], 'trust-.04@t hcw-.01@t'),
    ]),
];
