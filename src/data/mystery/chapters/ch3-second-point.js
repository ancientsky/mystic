// 「未明」 Chapter 3 — 第二個點 / The Second Point (Act II, Tomakomai). TRUTH-PACKAGE VARIANT CHAPTER.
// Clinical and laboratory chapter. The onset dates relative to the ship's arrival, and what the laboratory finds,
// depend on the hidden truth.
import { T, ch, scene, deduce, ending, doc, map, timeline, PKG_VARS, PKG_IDS, fork } from '../helpers.js';

const V = (v, op, value) => ({ var: v, op, value });
const P = (p) => V(`pkg.${p}`, '==', true);

const LAB = { 'n.lab-vir': 'abf', 'n.lab-c': 'c', 'n.lab-d': 'd', 'n.lab-e': 'e', 'n.lab-g': 'g', 'n.lab-h': 'h' };
const toLab = (prefix, label, o) => Object.entries(LAB).flatMap(([to, pk]) => [...pk].map((p) => ch(`${prefix}-${p}`, to, label, { ...o, requires: [P(p)] })));
// call: 1 = "the ship brought it here", 2 = "the ship cannot explain Tomakomai". Right answer: 1 only in E.
const judge = PKG_IDS.flatMap((p) => {
  const right = p === 'e' ? 1 : 2;
  return [
    ch(`ok-${p}`, 'n.end-true', undefined, { requires: [P(p), V('call', '==', right)] }),
    ch(`no-${p}`, 'n.end-anchored', undefined, { requires: [P(p), V('call', '!=', right)] }),
  ];
});
const kiri = T('霧島怜（視訊）', 'Rei Kirishima (video link)', '霧島 怜（ビデオ通話）');

export default {
  id: 'cf.wm-03-second-point',
  kind: 'mystery',
  era: { year: 2031, place: T('日本北海道苫小牧', 'Tomakomai, Hokkaido, Japan', '日本・北海道苫小牧'), lat: 42.63, lon: 141.6 },
  title: T('第二個點', 'The Second Point', '二つ目の点'),
  subtitle: T('未明・第二幕', 'UNKNOWN: Act II', '未明・第二幕'),
  teaser: T('兩千四百公里外，同樣的病。所有人都在說那艘船。你只想知道一件事：哪一個症狀先來。',
    'Two thousand four hundred kilometres away, the same illness. Everyone is talking about the ship. You want to know one thing only: which symptom came first.',
    '2400キロ離れた場所で、同じ病。誰もがあの船の話をしている。あなたが知りたいのは一つだけ。どの症状が先だったのか。'),
  pov: T('早瀨岳，苫小牧市立醫院神經內科醫師', 'Dr Gaku Hayase, neurologist, Tomakomai municipal hospital', '早瀬 岳　苫小牧市立病院 脳神経内科医'),
  difficulty: 3, minutes: 14,
  tags: ['mystery', 'clinical', 'laboratory', 'timeline', 'autopsy', 'variant'],
  vars: { ...PKG_VARS, tissue: 0, open: 0, call: 0 },
  start: 'n.arrive',
  nodes: {
    'n.arrive': scene(
      T('四月初，苫小牧還在下雪。四樓東側病房，七張床，七個你叫得出名字的人。\n\n道廳、厚勞省、MYSTIC的電話從早上響到現在，問的都是同一件事：那艘船三月九日靠港，是不是它帶來的？\n\n你不知道。你是神經內科醫師。你知道的是，這七份病歷的摘要寫得一模一樣，而摘要從來不是病歷。',
        'Early April, and it is still snowing in Tomakomai. East wing, fourth floor: seven beds, seven people you know by name.\n\nThe prefecture, the ministry and MYSTIC have been on the telephone since morning with one question. The ship berthed on 9 March. Did she bring it?\n\nYou do not know. You are a neurologist. What you know is that the summaries of these seven charts read identically, and a summary has never been a chart.',
        '4月初め、苫小牧はまだ雪だ。4階東病棟、ベッド7床。全員、名前で呼べる人たちだ。\n\n道庁、厚労省、MYSTICからの電話が朝から鳴り続けている。訊かれるのは同じこと。あの船は3月9日に入港した。船が持ち込んだのか。\n\n分からない。自分は神経内科医だ。分かっているのは、7冊のカルテのサマリーが一字一句同じだということ。そしてサマリーは、カルテそのものではない。'),
      'n.d-ship', { mood: 'calm', show: ['x.map'] }),
    'n.d-ship': deduce(
      T('「那艘船把它帶到苫小牧」如果為真，下列哪一項必須成立？', 'If "the ship brought it to Tomakomai" is true, which of these must hold?', '「あの船が苫小牧に持ち込んだ」が真なら、次のうち必ず成り立つのはどれか。'),
      'single',
      [['a', T('苫小牧的病例都是碼頭工人', 'Every Tomakomai case is a dock worker', '苫小牧の症例は全員が港湾労働者である')],
        ['b', T('苫小牧最早的發病日，不能早於三月九日加上最短潛伏期', 'The earliest Tomakomai onset cannot precede 9 March plus the minimum incubation', '苫小牧の最初の発症日は、3月9日＋最短潜伏期より前であってはならない')],
        ['c', T('苫小牧的病例數必須比高雄少', 'Tomakomai must have fewer cases than Kaohsiung', '苫小牧の症例数は高雄より少なくなければならない')],
        ['d', T('船員必須全部發病', 'The whole crew must have fallen ill', '乗組員は全員発症していなければならない')]],
      ['b'],
      T('一個假設最有用的地方，是它禁止什麼。「船帶來的」禁止的是時間順序上的矛盾：果不能早於因。職業、病例數、船員侵襲率都可以有例外；時間不行。所以第一件事不是採檢，是把七個人真正的發病日找出來——不是住院日，不是通報日。',
        'The most useful thing about a hypothesis is what it forbids. "The ship brought it" forbids a contradiction in time: an effect cannot precede its cause. Occupation, case numbers and crew attack rates can all have exceptions. Time cannot. So the first task is not sampling. It is to find the seven true dates of onset: not of admission, not of notification.',
        '仮説の最も有用な点は、それが何を禁じるかだ。「船が持ち込んだ」が禁じるのは時間の矛盾である。結果は原因に先行できない。職業、症例数、乗組員の発病率には例外があり得る。時間にはない。だから最初にすべきは検体採取ではない。7人の本当の発症日を突き止めることだ。入院日でも、届出日でもなく。'),
      'n.charts'),
    'n.charts': scene(
      T('你把七份病歷搬進值班室，不看摘要，只看護理紀錄與家屬填的問診單上的時間戳。花了一整夜。',
        'You carry the seven charts into the on-call room and ignore the summaries. You read only the timestamps: nursing notes, and the intake forms the families filled in. It takes all night.',
        '7冊のカルテを当直室に運び込み、サマリーは見ない。見るのはタイムスタンプだけ。看護記録と、家族が記入した問診票。一晩かかった。'),
      fork({ 'n.dates-e': 'e', 'n.dates-x': 'abcdfgh' }, T('把日期排在一條線上', 'Lay the dates out on one line', '日付を一本の線に並べる')), { mood: 'tension' }),
    'n.dates-e': scene(
      T('七個人的發病日：三月十二日到十五日。全部在船到之後。\n\n而且七個人的工作證是同一個顏色——港區低溫科學研究所。三月十日，研究所收到一批北燕號卸下的凍土岩芯。開箱日是十日與十一日。\n\n兩到五天。乾淨得不像真的。',
        'The seven onsets: 12 to 15 March. Every one after the ship.\n\nAnd the seven staff passes are all one colour: the institute of low-temperature science by the harbour. On 10 March the institute took delivery of permafrost cores landed from the Boreal Tern. They were unpacked on the 10th and 11th.\n\nTwo to five days. Almost too clean to be true.',
        '7人の発症日：3月12日から15日。全員、船の後だ。\n\nしかも7人の職員証は同じ色——港湾地区の低温科学研究所だ。3月10日、研究所はボレアル・ターン号から陸揚げされた凍土コアを受け取った。開梱は10日と11日。\n\n2日から5日。出来すぎなほど、きれいだ。'),
      'n.family', { mood: 'crisis', show: ['x.tl-e'] }),
    'n.dates-x': scene(
      T('七個人的發病日：最早的一位是三月二日。\n\n入院日是三月十四日，所以所有的報告都寫「三月中旬發病」。但她女兒的問診單上寫得很清楚：「二號開始不對勁，一直以為是感冒。」另外兩位是四日和六日。\n\n北燕號三月九日才靠港。果，比因早了一個星期。',
        'The seven onsets: the earliest is 2 March.\n\nShe was admitted on the 14th, so every report says "mid-March". But her daughter\'s intake form is plain: "Not herself from the 2nd. We took it for a cold." Two others date from the 4th and the 6th.\n\nThe Boreal Tern berthed on 9 March. The effect is a week ahead of the cause.',
        '7人の発症日：最も早い人は3月2日だった。\n\n入院は3月14日。だからどの報告書にも「3月中旬」とある。しかし娘が書いた問診票には、はっきりこうある。「2日からおかしかった。ずっと風邪だと思っていた」。ほかの2人は4日と6日。\n\nボレアル・ターン号の入港は3月9日。結果が、原因より1週間早い。'),
      'n.family', { mood: 'crisis', show: ['x.tl-x'] }),
    'n.family': scene(
      T('凌晨四點，三號床的病人過世。六十二歲。\n\n他的太太和兒子坐在會談室。你需要組織——腦、肺、淋巴結。到目前為止，兩個國家、十四名死者，沒有一例解剖。\n\n她先開口：「醫師，他已經被扎了那麼多針。可以讓他回家了嗎？」',
        'At four in the morning the man in bed three dies. He was sixty-two.\n\nHis wife and son are in the interview room. You need tissue: brain, lung, lymph node. So far, across two countries and fourteen deaths, there has not been one autopsy.\n\nShe speaks first. "Doctor, he has had so many needles. May he come home now?"',
        '午前4時、3番ベッドの患者が亡くなった。62歳だった。\n\n妻と息子が面談室に座っている。組織が必要だ。脳、肺、リンパ節。これまで2か国で14人が亡くなり、解剖は一例もない。\n\n先に口を開いたのは妻だった。「先生、あの人はもう、たくさん針を刺されました。家に帰らせてやってもいいでしょうか」'),
      [
        ...toLab('ask', T('坐下來，說明為什麼需要，並說：由您決定', 'Sit down, explain why it is needed, and say: the decision is yours', '腰を下ろし、なぜ必要かを説明し、「決めるのはご家族です」と伝える'), { set: { tissue: 1 }, points: 5 }),
        ...toLab('no', T('「可以。讓他回家。」', '"Yes. Let him go home."', '「ええ。お帰りいただきましょう」'), {}),
      ], { mood: 'elegy' }),

    // ---- laboratory variants ---------------------------------------------------------------------------------
    'n.lab-vir': scene(
      T('霧島的報告在傍晚抵達。一如往常，沒有形容詞。\n\n腦脊髓液淋巴球增多。泛病毒科引子在三名病人的檢體出現弱陽性；定序片段與任何已知人類病毒都不完全相符。配對血清抗體上升四倍以上。\n\n「我可以說：檢出一種未曾描述過的病毒的核酸。我不能說：它是病因。這兩句話之間，還差一個對照組。」',
        'Kirishima\'s report arrives towards evening. As ever, it has no adjectives.\n\nLymphocytic CSF. A pan-family primer set is weakly positive in three patients; the sequenced fragments match no known human virus exactly. Paired sera show a rise of fourfold or more.\n\n"I can say: nucleic acid of a virus not previously described has been detected. I cannot say: it is the cause. Between those two sentences there is a control group still to be had."',
        '霧島の報告は夕方に届いた。いつも通り、形容詞はない。\n\n髄液はリンパ球優位。ウイルス科共通プライマーで3人の検体が弱陽性。配列断片は既知のどのヒトウイルスとも完全には一致しない。ペア血清で抗体価は4倍以上に上昇。\n\n「申し上げられるのは、未記載のウイルスの核酸を検出した、ということです。それが原因だ、とは申し上げられません。その二つの文の間には、まだ対照群が一つ足りません」'),
      'n.d-order', { mood: 'tension', speaker: kiri, show: ['x.lab-vir'] }),
    'n.lab-c': scene(
      T('霧島的報告在傍晚抵達：病毒總基因體定序，七例全數未檢出。\n\n但你的住院醫師多開了幾項流程外的檢驗。β-D-葡聚醣：七人中六人陽性。嗜酸性球偏高。而上週接受類固醇脈衝的三個人，三個都惡化了。\n\n霧島沉默了很久。「那些不在我的流程裡。」她說。「這不是辯解。這是問題所在。」',
        'Kirishima\'s report arrives towards evening: viral metagenomics, nothing detected in any of the seven.\n\nBut your resident ordered a few tests outside the algorithm. Beta-D-glucan: positive in six of seven. Eosinophils raised. And of the three patients given pulse steroids last week, all three are worse.\n\nKirishima is silent for a long time. "Those are not in my algorithm," she says. "That is not a defence. That is the problem."',
        '霧島の報告は夕方に届いた。ウイルスのメタゲノム解析、7例とも不検出。\n\nだが研修医が、手順にない検査をいくつか追加していた。β-D-グルカン：7人中6人が陽性。好酸球増多。そして先週ステロイドパルスを受けた3人は、3人とも悪化している。\n\n霧島は長い間黙っていた。「それらは私の手順に入っていません」と彼女は言った。「弁解ではありません。それこそが問題なのです」'),
      'n.d-order', { mood: 'tension', speaker: kiri, show: ['x.lab-c'] }),
    'n.lab-d': scene(
      T('霧島的報告在傍晚抵達：血液、呼吸道檢體，全數未檢出。腦脊髓液有淋巴球與寡株帶——免疫系統在腦裡面對著某個東西，而它不在血裡。\n\n你把七個人的時間軸疊在一起。七個人，都是先說錯話、先迷路、先認不得人；咳嗽與發燒是三到五天之後的事。胸部影像的陰影都在下肺、背側。\n\n那不是肺炎引起腦病變。那是神智不清的人，把東西嗆進了肺裡。\n\n札幌血液中心來了一通電話，問的是另一件事。',
        'Kirishima\'s report arrives towards evening: blood and airway samples, nothing detected. The CSF has lymphocytes and oligoclonal bands. The immune system is confronting something inside the brain, and it is not in the blood.\n\nYou overlay the seven timelines. All seven first said the wrong words, lost their way, failed to know a face. Cough and fever came three to five days later. The chest shadows are all low and posterior.\n\nThis is not pneumonia causing encephalopathy. It is confused people inhaling what they should have swallowed.\n\nThe Sapporo blood centre telephones about something else.',
        '霧島の報告は夕方に届いた。血液、気道検体、すべて不検出。髄液にはリンパ球とオリゴクローナルバンド。免疫系は脳の中で何かと対峙している。それは血液中にはいない。\n\n7人の時間軸を重ねる。7人とも、まず言い間違え、道に迷い、人の顔が分からなくなった。咳と発熱は、その3〜5日後だ。胸部画像の影はどれも下肺の背側にある。\n\n肺炎が脳症を起こしたのではない。意識の混濁した人が、誤嚥したのだ。\n\n札幌の血液センターから、別件で電話が入った。'),
      'n.d-order', { mood: 'tension', speaker: kiri, show: ['x.lab-d'] }),
    'n.lab-e': scene(
      T('霧島的報告在傍晚抵達：病毒檢驗，全數未檢出。\n\n你盯著胸部X光片。七個人之中五個，肺野其實不髒——寬的是縱膈。兩個人的腰椎穿刺抽出來的是血性的腦脊髓液。\n\n你打電話給自己醫院的細菌室，問血液培養。對方翻了一下：「有三套長了革蘭氏陽性桿菌，兩天就長出來了。我們報了汙染。這種菌通常都是汙染。」\n\n三個不同的病人，同一種汙染。',
        'Kirishima\'s report arrives towards evening: viral tests, nothing detected.\n\nYou stare at the chest films. In five of the seven the lung fields are not really dirty. What is wide is the mediastinum. In two, lumbar puncture produced bloody spinal fluid.\n\nYou ring your own hospital\'s bacteriology bench about blood cultures. They look it up. "Three sets grew Gram-positive rods, up within two days. We reported contamination. That organism usually is."\n\nThree different patients. The same contamination.',
        '霧島の報告は夕方に届いた。ウイルス検査、すべて不検出。\n\n胸部X線を見つめる。7人中5人、肺野は実はさほど汚れていない。広がっているのは縦隔だ。2人の腰椎穿刺では、血性の髄液が引けた。\n\n自院の細菌検査室に電話し、血液培養を尋ねる。相手は記録をめくった。「3セットでグラム陽性桿菌が発育しています。2日で生えました。汚染として報告済みです。この菌はたいてい汚染ですから」\n\n別々の3人の患者に、同じ汚染。'),
      'n.d-order', { mood: 'crisis', speaker: kiri, show: ['x.lab-e'] }),
    'n.lab-g': scene(
      T('霧島的報告在傍晚抵達：病毒檢驗，全數未檢出。\n\n但延長培養到第五天，兩套血瓶長出一種挑剔的小型革蘭氏陰性菌。鑑定結果讓細菌室主任親自打了電話：這種菌，北海道的三月不該有，港口城市不該有，七個互不相識的人更不該同時有。\n\n而它對抗生素有反應。昨晚換藥的兩個人，今天早上退燒了。\n\n霧島只說了一句：「基因體與標準參考株一致。請不要從這句話推論任何事。」',
        'Kirishima\'s report arrives towards evening: viral tests, nothing detected.\n\nBut on the fifth day of extended culture two bottle sets grow a small, fastidious Gram-negative organism. The identification brings the head of bacteriology to the telephone in person. This organism should not occur in Hokkaido in March, nor in a port town, and least of all in seven strangers at once.\n\nAnd it answers to antibiotics. The two patients switched last night are afebrile this morning.\n\nKirishima says one thing. "The genome matches a standard reference strain. Please infer nothing from that sentence."',
        '霧島の報告は夕方に届いた。ウイルス検査、すべて不検出。\n\nだが培養を5日目まで延長すると、2セットから、発育に手のかかる小型のグラム陰性菌が生えた。同定結果を見て、細菌検査室長が自ら電話をかけてきた。この菌は、3月の北海道にいるはずがない。港町にいるはずがない。まして、互いに面識のない7人に同時にいるはずがない。\n\nそして、抗菌薬に反応する。昨夜薬を切り替えた2人は、今朝解熱した。\n\n霧島は一言だけ述べた。「ゲノムは標準株と一致します。この一文から、何も推論なさらないでください」'),
      'n.d-order', { mood: 'crisis', speaker: kiri, show: ['x.lab-g'] }),
    'n.lab-h': scene(
      T('霧島的報告在傍晚抵達：七例之中三例檢出一種新的呼吸道病毒核酸。其餘四例，全數未檢出。\n\n「四例陰性，我判斷是採檢時機或檢體品質的問題，」霧島說。「請重新採檢。」\n\n你看著病床。檢出陽性的三個人在咳，喘，神智清楚。陰性的四個人不咳——他們只是每隔五分鐘問你一次今天星期幾。\n\n你不覺得那四管檢體有問題。你覺得那四個人，得的是另一種病。',
        'Kirishima\'s report arrives towards evening: in three of the seven, nucleic acid of a new respiratory virus. In the other four, nothing detected.\n\n"I judge the four negatives to be a matter of timing or specimen quality," says Kirishima. "Please re-collect."\n\nYou look along the beds. The three positives cough, labour for breath, and are clear in their minds. The four negatives do not cough. They merely ask you every five minutes what day it is.\n\nYou do not think there is anything wrong with those four tubes. You think those four people have a different disease.',
        '霧島の報告は夕方に届いた。7例中3例から、新しい呼吸器ウイルスの核酸を検出。残る4例は、すべて不検出。\n\n「陰性の4例は、採取時期か検体の質の問題と判断します」と霧島は言う。「再採取をお願いします」\n\nベッドを見渡す。陽性の3人は咳をし、息が苦しそうで、意識ははっきりしている。陰性の4人は咳をしない。ただ5分おきに、今日は何曜日かと訊いてくる。\n\nあの4本の検体に問題があるとは思えない。あの4人は、別の病気なのだと思う。'),
      'n.d-order', { mood: 'tension', speaker: kiri, show: ['x.lab-h'] }),

    // ---- shared second half ----------------------------------------------------------------------------------
    'n.d-order': deduce(
      T('兩國所有的病例摘要都寫著「發燒、肺炎、腦病變」。這樣的摘要，丟掉了哪一項最關鍵的臨床資訊？',
        'Every case summary in both countries reads "fever, pneumonia, encephalopathy". What clinical information, the most important of all, does such a summary throw away?',
        '両国のどの症例サマリーにも「発熱、肺炎、脳症」とある。こうしたサマリーが切り捨てている、最も重要な臨床情報は何か。'),
      'single',
      [['a', T('病人的身高體重', 'The patient\'s height and weight', '患者の身長・体重')],
        ['b', T('症狀出現的先後順序與間隔', 'The order of the symptoms and the intervals between them', '症状が現れた順番と、その間隔')],
        ['c', T('主治醫師的姓名', 'The name of the attending physician', '主治医の氏名')],
        ['d', T('住院的病房號碼', 'The ward number', '病棟の番号')]],
      ['b'],
      T('「有哪些症狀」是一張清單；「哪一個先來」才是一個機轉。肺炎之後才神智不清，和神智不清之後才肺炎，是兩種完全不同的病——後者的肺炎很可能只是嗆入。病例定義為了好用，把順序壓平了。當一個定義把不同的時間順序收在同一個名字底下，它也可能把不同的病收在一起。',
        '"Which symptoms" is a list. "Which came first" is a mechanism. Pneumonia and then confusion, and confusion and then pneumonia, are two wholly different illnesses; in the second the pneumonia may be no more than aspiration. A case definition, to be usable, flattens sequence. When one definition holds different sequences under a single name, it may be holding different diseases there too.',
        '「どんな症状があるか」はリストだ。「どれが先か」は機序だ。肺炎の後に意識が混濁するのと、意識混濁の後に肺炎になるのとは、まったく別の病気である。後者の肺炎は、単なる誤嚥かもしれない。症例定義は使いやすさのために順番を平らにする。一つの定義が異なる時間経過を同じ名前の下に収める時、異なる病気も一緒に収めているかもしれない。'),
      'n.kirishima'),
    'n.kirishima': scene(
      T('視訊結束前，霧島問你：「正式報告，我只會寫『檢出』與『未檢出』。還有一些東西，不屬於任何一欄——不在流程裡的結果、被判為汙染的結果、我無法解釋的結果。你要我怎麼處理？」',
        'Before the call ends Kirishima asks: "In the formal report I shall write only detected and not detected. There are other things that belong in no column: results from outside the algorithm, results called contamination, results I cannot explain. What would you have me do with them?"',
        '通話を終える前に、霧島が尋ねた。「正式な報告書には『検出』と『不検出』しか書きません。ほかに、どの欄にも属さないものがあります。手順外の結果、汚染と判定された結果、私には説明のつかない結果。それらをどう扱えばよろしいですか」'),
      [
        ch('annex', 'n.report', T('「另附一頁：『目前無法解釋的發現』。全部列出來。」', '"Attach a page: \'Findings not at present explained\'. List all of them."', '「別紙を付けてください。『現時点で説明できない所見』。すべて列挙を」'), { set: { open: 1 }, points: 5 }),
        ch('clean', 'n.report', T('「只報確定的。不確定的東西會被斷章取義。」', '"Report only what is certain. The uncertain will be quoted out of context."', '「確実なものだけを。不確かなものは、文脈を外して引用されます」')),
      ], { mood: 'calm', speaker: kiri }),
    'n.report': scene(
      T('天亮了。MYSTIC要你的現場評估，一句話：苫小牧的病例，和那艘船是什麼關係？\n\n你想起那七個發病日排在一條線上的樣子。',
        'It is light. MYSTIC wants your field assessment in a sentence: what is the relation between the Tomakomai cases and the ship?\n\nYou think of the seven onset dates as they lay along one line.',
        '夜が明けた。MYSTICは現場評価を一文で求めている。苫小牧の症例とあの船は、どういう関係にあるのか。\n\n一本の線に並んだ7つの発症日を思い浮かべる。'),
      [
        ch('ship', 'n.judge', T('「時序與暴露相符：是那艘船的貨帶來的。」', '"Timing and exposure agree: it came with that ship\'s cargo."', '「時系列と曝露が一致する。あの船の貨物が持ち込んだ」'), { set: { call: 1 } }),
        ch('notship', 'n.judge', T('「最早的病例早於靠港日：那艘船解釋不了苫小牧。」', '"The earliest case precedes her arrival: the ship cannot explain Tomakomai."', '「最初の症例は入港より前だ。あの船では苫小牧を説明できない」'), { set: { call: 2 } }),
        ch('silent', 'n.end-silent', T('「我是臨床醫師。這不是我該下的判斷。」', '"I am a clinician. That judgment is not mine to make."', '「私は臨床医です。それは私が下すべき判断ではありません」')),
      ], { mood: 'tension' }),
    'n.judge': scene(
      T('你按下傳送。走廊盡頭，早班的護理師正在交班。有人拉開窗簾，雪停了。',
        'You press send. At the end of the corridor the day nurses are taking handover. Somebody draws back a curtain. The snow has stopped.',
        '送信を押す。廊下の突き当たりで、日勤の看護師が申し送りを受けている。誰かがカーテンを開けた。雪はやんでいた。'),
      judge, { mood: 'calm' }),
    'n.end-true': ending('e.second-true', 'triumphant',
      T('時間戳', 'Timestamps', 'タイムスタンプ'),
      T('你的評估只有四行，附了七個日期和它們的出處。\n\n它不是所有人想聽的答案，但它是病歷上寫的答案。兩千四百公里外，證據板上的一條線因此被重畫。\n\n你回到病房。第一欄，你開始改問同一個問題：哪一個先來？',
        'Your assessment is four lines long, with seven dates and where each came from.\n\nIt is not the answer everyone wanted. It is the answer written in the charts. Two thousand four hundred kilometres away a line on the Evidence Board is redrawn because of it.\n\nYou go back to the ward. In the first field of every chart you now ask one question: which came first?',
        'あなたの評価は4行。7つの日付と、それぞれの出典が添えてある。\n\n誰もが聞きたかった答えではない。だが、カルテに書いてある答えだ。2400キロ先で、エビデンスボードの線が一本、それによって引き直された。\n\n病棟に戻る。カルテの最初の欄で、あなたは同じことを訊くようになった。どれが先でしたか。'),
      [['flag.ch3_ship_right', 1], ['mys.cred', 5], ['mys.proof', 1], ['flag.tomakomai_dates', 1]]),
    'n.end-anchored': ending('e.second-anchored', 'pyrrhic',
      T('兩個點之間', 'Between two points', '二点の間'),
      T('你的評估很快被引用了。它和大家已經相信的事情一致，所以沒有人回頭去核對那七個日期。\n\n日期還在病歷裡。它們不會消失，只是在接下來的幾個星期，沒有人再把它們排在同一條線上。',
        'Your assessment was quoted quickly. It agreed with what everyone already believed, so nobody went back to check the seven dates.\n\nThe dates are still in the charts. They will not vanish. It is only that for some weeks to come nobody will lay them along one line again.',
        'あなたの評価は、すぐに引用された。皆がすでに信じていたことと一致していたので、7つの日付を確かめ直す者はいなかった。\n\n日付はカルテの中に残っている。消えはしない。ただ、この先数週間、それを一本の線に並べ直す者がいないだけだ。'),
      [['flag.ch3_ship_right', 0], ['flag.ship_fixation', 1], ['mys.believed', 4], ['mys.cred', 1]]),
    'n.end-silent': ending('e.second-silent', 'bittersweet',
      T('不屬於任何一欄', 'Belonging in no column', 'どの欄にも属さない'),
      T('你把七個日期原封不動地附在報告後面，沒有加任何一句判斷。\n\n那是誠實的。它也意味著：要有另一個人，在另一個時區，願意打開附件，並且看懂。\n\n有時候會有那個人。',
        'You attach the seven dates to the report as they stand and add no word of judgment.\n\nThat is honest. It also means that someone else, in another time zone, must be willing to open the attachment, and able to read it.\n\nSometimes there is such a person.',
        '7つの日付をそのまま報告書に添付し、判断の言葉は一つも加えなかった。\n\n誠実な対応だ。同時にそれは、別の誰かが、別の時間帯で、添付を開き、読み解いてくれなければならない、ということでもある。\n\nそういう人がいることも、ある。'),
      [['flag.tomakomai_dates', 1], ['mys.cred', 2], ['mys.days', 5]]),
  },
  exhibits: {
    'x.map': map(
      T('苫小牧：相關地點', 'Tomakomai: places of interest', '苫小牧：関連地点'),
      [42.63, 141.62], 12,
      [
        [42.640, 141.605, 'site', T('市立醫院', 'Municipal hospital', '市立病院')],
        [42.632, 141.628, 'site', T('西港：北燕號三月九日靠泊處', 'West Port: MV Boreal Tern berthed here on 9 March', '西港：ボレアル・ターン号が3月9日に着岸')],
        [42.636, 141.642, 'site', T('渡輪大廈', 'Ferry terminal', 'フェリーターミナル')],
        [42.627, 141.652, 'site', T('木片堆置場', 'Wood-chip yard', '木材チップヤード')],
        [42.622, 141.615, 'site', T('低溫科學研究所', 'Institute of low-temperature science', '低温科学研究所')],
        [42.668, 141.585, 'site', T('蝦夷鹿加工場', 'Venison processing plant', 'エゾシカ加工場')],
        [42.646, 141.598, 'site', T('站前診所', 'Station-front clinic', '駅前クリニック')],
      ]),
    'x.tl-e': timeline(
      T('苫小牧七例：真正的發病日', 'The seven Tomakomai cases: true dates of onset', '苫小牧7例：本当の発症日'),
      [
        [T('三月九日', '9 March', '3月9日'), T('北燕號靠泊西港。', 'MV Boreal Tern berths at West Port.', 'ボレアル・ターン号、西港に着岸。')],
        [T('三月十日', '10 March', '3月10日'), T('凍土岩芯十二箱送達低溫科學研究所；當日與次日開箱。', 'Twelve crates of permafrost cores reach the institute; unpacked that day and the next.', '凍土コア12箱が低温科学研究所に到着。当日と翌日に開梱。')],
        [T('三月十二至十三日', '12-13 March', '3月12〜13日'), T('四人發病（皆為岩芯庫人員）。', 'Four onsets, all core-repository staff.', '4人発症（全員コア保管庫の職員）。')],
        [T('三月十四至十五日', '14-15 March', '3月14〜15日'), T('三人發病（兩名技術員、一名清潔人員）。', 'Three onsets: two technicians and a cleaner.', '3人発症（技術員2人、清掃員1人）。')],
      ]),
    'x.tl-x': timeline(
      T('苫小牧七例：真正的發病日', 'The seven Tomakomai cases: true dates of onset', '苫小牧7例：本当の発症日'),
      [
        [T('三月二日', '2 March', '3月2日'), T('第一例發病（家屬問診單）；三月十四日才住院。', 'First onset, from the family\'s intake form; not admitted until 14 March.', '第1例発症（家族の問診票による）。入院は3月14日。')],
        [T('三月四日、六日', '4 and 6 March', '3月4日、6日'), T('第二、第三例發病。', 'Second and third onsets.', '第2・第3例発症。')],
        [T('三月九日', '9 March', '3月9日'), T('北燕號靠泊西港。', 'MV Boreal Tern berths at West Port.', 'ボレアル・ターン号、西港に着岸。')],
        [T('三月十日至十六日', '10-16 March', '3月10〜16日'), T('其餘四例發病。', 'The remaining four onsets.', '残る4例が発症。')],
      ]),
    'x.lab-vir': doc(
      T('MYSTIC參考實驗室報告 TKY-31-0412', 'MYSTIC Reference Laboratory report TKY-31-0412', 'MYSTICリファレンスラボ報告 TKY-31-0412'),
      T('檢體：腦脊髓液 5、血清（配對）7、呼吸道 7。\n\n腦脊髓液：白血球 40–180／μL，淋巴球為主；蛋白輕度上升；葡萄糖正常。\n泛病毒科核酸檢驗：3／7 弱陽性。定序片段 312 bp，與資料庫最近序列相似度 78%。\n配對血清（間隔 14 日）：5／7 抗體效價上升 ≥4 倍。\n細菌培養：未檢出。\n\n結論：檢出一種未曾描述之病毒核酸。因果關係：未確立。',
        'Specimens: CSF 5; paired sera 7; respiratory 7.\n\nCSF: white cells 40-180 per microlitre, lymphocytes predominant; protein mildly raised; glucose normal.\nPan-family viral nucleic-acid assay: weakly positive in 3 of 7. Sequenced fragment 312 bp; nearest database match 78% identity.\nPaired sera (14 days apart): fourfold or greater rise in 5 of 7.\nBacterial culture: nothing detected.\n\nConclusion: nucleic acid of a virus not previously described is detected. Causation: not established.',
        '検体：髄液5、ペア血清7、気道7。\n\n髄液：白血球40〜180/μL、リンパ球優位。蛋白軽度上昇。糖は正常。\nウイルス科共通核酸検査：7例中3例で弱陽性。配列断片312bp、データベース上の最近縁配列との相同性78%。\nペア血清（14日間隔）：7例中5例で抗体価4倍以上の上昇。\n細菌培養：不検出。\n\n結論：未記載のウイルスの核酸を検出。因果関係：未確立。')),
    'x.lab-c': doc(
      T('院內追加檢驗（流程外）', 'Additional in-house tests (outside the algorithm)', '院内追加検査（手順外）'),
      T('病毒總基因體定序（MYSTIC）：7／7 未檢出。\n\n血清 β-D-葡聚醣：6／7 陽性（>80 pg/mL）。\n周邊血嗜酸性球：5／7 高於 8%。\n腦脊髓液：淋巴球增多，葡萄糖偏低，蛋白上升。\n常規真菌培養：培養中（需時 2–4 週）。\n\n治療紀錄：類固醇脈衝 3 人，72 小時內 3 人惡化。未用類固醇 4 人，1 人惡化。\n\n開單者註記：「這些不在建議檢驗清單上。我只是覺得不像病毒。」',
        'Viral metagenomics (MYSTIC): nothing detected, 7 of 7.\n\nSerum beta-D-glucan: positive in 6 of 7 (over 80 pg/mL).\nPeripheral eosinophils: above 8% in 5 of 7.\nCSF: lymphocytosis, low glucose, raised protein.\nRoutine fungal culture: in progress (2-4 weeks).\n\nTreatment record: pulse steroids in 3; all 3 worse within 72 hours. No steroids in 4; 1 worse.\n\nNote by the requesting doctor: "These are not on the recommended list. It simply did not look viral to me."',
        'ウイルスのメタゲノム解析（MYSTIC）：7例とも不検出。\n\n血清β-D-グルカン：7例中6例で陽性（80pg/mL超）。\n末梢血好酸球：7例中5例で8%超。\n髄液：リンパ球増多、糖低下、蛋白上昇。\n一般真菌培養：培養中（2〜4週間）。\n\n治療記録：ステロイドパルス3人、72時間以内に3人とも悪化。非投与4人、悪化1人。\n\n依頼医の注記：「推奨リストにない検査です。ただ、ウイルスらしく見えなかったので」')),
    'x.lab-d': doc(
      T('北海道血液中心來電紀錄', 'Telephone note: Hokkaido blood centre', '北海道赤十字血液センター 電話記録'),
      T('來電者：安全管理課。\n\n「貴院三號床的患者去年十二月曾來捐血，問診時回答曾注射人類胎盤素製劑，依規定未予採血。我們是為了確認回溯調查的必要性而來電。\n\n另外，系統顯示同一地址還有一位，今年一月因相同理由被婉拒。請問是否也是貴院的患者？」\n\n（經查：為五號床。兩人為夫妻。病房訪談追問後，七名患者中五名的家屬表示，患者曾在站前同一家診所接受「律沛素」點滴。）',
        'Caller: safety management section.\n\n"The patient in your bed three came to give blood last December. At interview he said he had received a human-placenta-derived injection, and under the rules no donation was taken. We are calling to establish whether a look-back is needed.\n\nOur system also shows another person at the same address deferred for the same reason this January. Is that person a patient of yours as well?"\n\n(On checking: bed five. They are husband and wife. On further questioning, the families of five of the seven patients say the patient had "Lumacell" drips at the same clinic by the station.)',
        '発信者：安全管理課。\n\n「貴院3番ベッドの患者様は、昨年12月に献血に来られ、問診でヒト胎盤由来製剤の注射歴があるとお答えになったため、規定により採血をお断りしました。遡及調査の要否を確認するためのお電話です。\n\nなお、同じ住所でもうお一方、今年1月に同じ理由でお断りした記録がございます。その方も貴院の患者様でしょうか」\n\n（確認の結果：5番ベッド。二人は夫婦。病棟で改めて聞き取ると、7人中5人の家族が、患者は駅前の同じクリニックで「ルマセル」の点滴を受けていたと答えた。）')),
    'x.lab-e': doc(
      T('細菌檢驗室：血液培養紀錄（調閱）', 'Bacteriology bench: blood-culture log (retrieved)', '細菌検査室：血液培養記録（照会）'),
      T('四號床　3/13 採檢　2 套 4 瓶皆陽性（18 小時）　革蘭氏陽性大型桿菌　報告：疑似汙染菌　菌株：已丟棄\n一號床　3/14 採檢　2 套 4 瓶皆陽性（22 小時）　革蘭氏陽性大型桿菌　報告：疑似汙染菌　菌株：已丟棄\n六號床　3/16 採檢　2 套 3 瓶陽性（20 小時）　革蘭氏陽性大型桿菌　報告：疑似汙染菌　菌株：冷藏中\n\n檢驗室備註：「單一血瓶長出此類桿菌多為皮膚或環境汙染。」\n\n（你在頁邊寫下：兩套都長、不到一天就長、三個病人。這不是汙染會有的樣子。）',
        'Bed 4. Drawn 13 March. Both sets, 4 of 4 bottles positive (18 h). Large Gram-positive rods. Reported: probable contaminant. Isolate: discarded.\nBed 1. Drawn 14 March. Both sets, 4 of 4 bottles positive (22 h). Large Gram-positive rods. Reported: probable contaminant. Isolate: discarded.\nBed 6. Drawn 16 March. Both sets, 3 of 4 bottles positive (20 h). Large Gram-positive rods. Reported: probable contaminant. Isolate: refrigerated.\n\nBench note: "Rods of this kind in a single bottle are mostly skin or environmental contamination."\n\n(You write in the margin: both sets, within a day, three patients. This is not how contamination behaves.)',
        '4番ベッド　3/13採取　2セット4本すべて陽性（18時間）　グラム陽性大型桿菌　報告：汚染菌疑い　菌株：廃棄済み\n1番ベッド　3/14採取　2セット4本すべて陽性（22時間）　グラム陽性大型桿菌　報告：汚染菌疑い　菌株：廃棄済み\n6番ベッド　3/16採取　2セット中3本陽性（20時間）　グラム陽性大型桿菌　報告：汚染菌疑い　菌株：冷蔵保存中\n\n検査室の注記：「この種の桿菌がボトル1本から発育した場合、多くは皮膚または環境由来の汚染である」\n\n（余白に書き込む。2セットとも陽性、1日以内に発育、患者は3人。汚染の振る舞いではない。）')),
    'x.lab-g': doc(
      T('細菌檢驗室：延長培養報告', 'Bacteriology bench: extended-culture report', '細菌検査室：延長培養報告'),
      T('血液培養（延長至 7 日）：2／7 於第 5 日陽性，小型、染色淡之革蘭氏陰性球桿菌，生長條件挑剔。\n鑑定：一種通常由動物傳給人的細菌；本地無自然病例紀錄。依規定已通報並移至高防護實驗室。\n藥敏：對數類常用抗生素敏感。\n臨床：4/4 晚間改用敏感藥物 2 人，4/5 晨皆退燒。\n\nMYSTIC參考實驗室補充：全基因體與一株一九五〇年代建立之標準參考株一致（0 SNP）。該株為全球教學與品管常用株。',
        'Blood culture (extended to 7 days): 2 of 7 positive on day 5. Small, faintly staining Gram-negative coccobacilli, fastidious.\nIdentification: a bacterium ordinarily passed from animals to people; no natural case on record locally. Notified as required and moved to high containment.\nSusceptibility: sensitive to several common antibiotic classes.\nClinical: two patients switched to an active agent on the evening of 4 April; both afebrile on the morning of the 5th.\n\nAddendum, MYSTIC Reference Laboratory: whole genome identical (0 SNPs) to a standard reference strain established in the 1950s, in common use worldwide for teaching and quality control.',
        '血液培養（7日間に延長）：7例中2例が5日目に陽性。小型で染色性の弱いグラム陰性球桿菌、発育条件が厳しい。\n同定：通常は動物からヒトに感染する細菌。当地に自然感染例の記録なし。規定により届出の上、高度封じ込め施設へ移送。\n薬剤感受性：複数の一般的な抗菌薬系統に感性。\n臨床：4/4夜に感性薬へ変更した2人が、4/5朝に解熱。\n\nMYSTICリファレンスラボ追記：全ゲノムは1950年代に確立された標準株と一致（SNP 0）。同株は教育・精度管理用として世界中で広く使われている。')),
    'x.lab-h': doc(
      T('MYSTIC參考實驗室報告 TKY-31-0419', 'MYSTIC Reference Laboratory report TKY-31-0419', 'MYSTICリファレンスラボ報告 TKY-31-0419'),
      T('新型呼吸道病毒核酸檢驗（呼吸道檢體）：\n一號床　陽性　　臨床：咳嗽、雙側肺炎、意識清楚\n二號床　未檢出　臨床：順向失憶、抽搐、無咳嗽\n三號床　陽性　　臨床：咳嗽、肺炎、高燒時嗜睡\n四號床　未檢出　臨床：順向失憶、嘔吐、無咳嗽\n五號床　未檢出　臨床：失去定向感、失憶、無咳嗽\n六號床　陽性　　臨床：咳嗽、呼吸衰竭、意識清楚\n七號床　未檢出　臨床：失憶、抽搐；後續嗆入性肺炎\n\n實驗室意見：4 例陰性疑為採檢時機或檢體品質所致，建議重採。\n\n（你在頁邊寫下：陰性的四個人，發病前一天都在渡輪大廈的同一家食堂吃過午餐。）',
        'Nucleic-acid assay for the novel respiratory virus (airway samples):\nBed 1. Positive. Clinical: cough, bilateral pneumonia, lucid.\nBed 2. Not detected. Clinical: anterograde amnesia, seizures, no cough.\nBed 3. Positive. Clinical: cough, pneumonia, drowsy at peak fever.\nBed 4. Not detected. Clinical: anterograde amnesia, vomiting, no cough.\nBed 5. Not detected. Clinical: disorientation, amnesia, no cough.\nBed 6. Positive. Clinical: cough, respiratory failure, lucid.\nBed 7. Not detected. Clinical: amnesia, seizures; aspiration pneumonia later.\n\nLaboratory opinion: the four negatives are probably due to timing or specimen quality; re-collection advised.\n\n(You write in the margin: the four negatives all had lunch at the same canteen in the ferry terminal on the day before they fell ill.)',
        '新規呼吸器ウイルス核酸検査（気道検体）：\n1番ベッド　陽性　　臨床：咳、両側肺炎、意識清明\n2番ベッド　不検出　臨床：前向性健忘、けいれん、咳なし\n3番ベッド　陽性　　臨床：咳、肺炎、高熱時に傾眠\n4番ベッド　不検出　臨床：前向性健忘、嘔吐、咳なし\n5番ベッド　不検出　臨床：見当識障害、健忘、咳なし\n6番ベッド　陽性　　臨床：咳、呼吸不全、意識清明\n7番ベッド　不検出　臨床：健忘、けいれん。後に誤嚥性肺炎\n\n検査室の意見：陰性4例は採取時期または検体の質によるものと考えられる。再採取を推奨。\n\n（余白に書き込む。陰性の4人は全員、発症の前日にフェリーターミナルの同じ食堂で昼食をとっていた。）')),
  },
  debrief: {
    history: T(
      '本章為虛構，素材來自真實教訓。二〇〇一年美國炭疽信件事件中，第一位診斷出吸入性炭疽的醫師，是因為沒有把腦脊髓液裡的革蘭氏陽性桿菌當成汙染；芽孢桿菌屬在血液培養中確實常被視為汙染菌。二〇一二年真菌性腦膜炎疫情提醒臨床：類固醇對某些感染是火上加油。日本的捐血問診確實自二〇〇六年起詢問人類胎盤素注射史（基於對變異型庫賈氏病的理論風險）。而「果不能早於因」——以發病日檢驗假設——是流行病學最古老也最有力的工具之一。',
      'This chapter is fiction built on real lessons. In the 2001 anthrax letters in the United States, the first inhalational case was diagnosed because a physician did not dismiss Gram-positive rods in spinal fluid as contamination; Bacillus species in blood culture are indeed often treated as contaminants. The 2012 fungal meningitis outbreak reminded clinicians that for some infections steroids are fuel. Japanese blood-donor screening has in fact asked about human-placenta-derived injections since 2006, on account of a theoretical risk of variant CJD. And "an effect cannot precede its cause", the testing of a hypothesis against dates of onset, is among the oldest and strongest tools epidemiology has.',
      '本章はフィクションだが、素材は現実の教訓である。2001年の米国炭疽菌事件で最初の吸入炭疽が診断されたのは、医師が髄液中のグラム陽性桿菌を汚染として片付けなかったからだ。バチルス属は血液培養で実際に汚染菌とみなされやすい。2012年の真菌性髄膜炎は、ある種の感染症にはステロイドが火に油となることを臨床家に思い出させた。日本の献血問診は2006年以降、実際にヒト胎盤由来製剤の注射歴を尋ねている（変異型クロイツフェルト・ヤコブ病の理論的リスクのため）。そして「結果は原因に先行しない」——発症日で仮説を検証すること——は、疫学の最も古く、最も強力な道具の一つである。'),
    lessons: [
      T('用發病日（不是住院日、通報日）檢驗假設：果不能早於因。', 'Test a hypothesis against dates of onset, not of admission or notification: an effect cannot precede its cause.', '仮説は発症日（入院日や届出日ではなく）で検証する。結果は原因に先行しない。'),
      T('症狀的順序是機轉；清單不是。', 'The order of symptoms is a mechanism. A list is not.', '症状の順番は機序を語る。リストは語らない。'),
      T('陰性結果要問：流程問了對的問題嗎？被判為「汙染」的結果，在不明疫情中要留下來。', 'Of a negative result ask whether the algorithm put the right question. In an unexplained outbreak, results called "contamination" are kept.', '陰性結果には、手順が正しい問いを立てていたかを問う。原因不明の流行では、「汚染」とされた結果も残す。'),
      T('解剖是一項請求，不是一項權利。組織很重要；家屬的決定也是。', 'An autopsy is a request, not a right. Tissue matters. So does the family\'s decision.', '解剖は依頼であって、権利ではない。組織は重要だ。遺族の決定も同じく重要だ。'),
    ],
    sources: [
      'Bush LM et al. Index case of fatal inhalational anthrax due to bioterrorism in the United States. N Engl J Med 2001',
      'Kainer MA et al. Fungal infections associated with contaminated methylprednisolone in Tennessee. N Engl J Med 2012',
      'Japanese Red Cross Society: blood donor eligibility criteria (human placenta-derived injection deferral, since 2006)',
      'Perl TM et al. An outbreak of toxic encephalopathy caused by eating mussels contaminated with domoic acid. N Engl J Med 1990',
      'Hill AB. The environment and disease: association or causation? Proc R Soc Med 1965 (temporality)',
    ],
    dramatized: T('醫院、研究所、診所、產品「律沛素」、船舶與所有病例皆為虛構。本章的發病日與檢驗結果隨隱藏的「真相包」而異。', 'The hospital, institute, clinic, the product "Lumacell", the ship and every case are invented. Onset dates and laboratory findings in this chapter vary with the hidden truth package.', '病院、研究所、クリニック、製品「ルマセル」、船舶、症例はすべて架空である。本章の発症日と検査結果は、隠された「真相パッケージ」によって変わる。'),
  },
};
