// United States, October 1989 to July 1991, and a coda in Tainan in March 2024: eosinophilia-myalgia syndrome and L-tryptophan.
// The story is about one question, "Anything else?", asked of a patient, a label, a supply chain, a chromatogram and a mother.
// The manufacturer, brands, doctors and every private person stay unnamed. Facts: src/data/history/factcheck.js.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, table, links, timeline, trace } from '../dsl.js';

const at = (lat, lon, place) => ({ lat, lon, place });
const SANTA_FE = at(35.69, -105.94, T('美國新墨西哥州，聖塔菲', 'Santa Fe, New Mexico', '米国ニューメキシコ州サンタフェ'));
const ALBUQUERQUE = at(35.08, -106.65, T('新墨西哥州，阿布奎基', 'Albuquerque, New Mexico', 'ニューメキシコ州アルバカーキ'));
const MINNESOTA = at(44.95, -93.1, T('明尼蘇達州', 'Minnesota', 'ミネソタ州'));
const OREGON = at(45.52, -122.68, T('奧勒岡州', 'Oregon', 'オレゴン州'));
const JAPAN = at(36.2, 138.2, T('日本（位置為示意）', 'Japan (position illustrative)', '日本（位置は例示）'));
const ATLANTA = at(33.8, -84.33, T('美國亞特蘭大', 'Atlanta, United States', '米国アトランタ'));
const CAROLINA = at(34.0, -81.0, T('南卡羅來納州（位置為示意）', 'South Carolina (position illustrative)', 'サウスカロライナ州（位置は例示）'));
const CAPITOL = at(38.89, -77.01, T('華盛頓，1991 年 7 月', 'Washington, July 1991', 'ワシントン、1991年7月'));
const TAINAN = at(22.99, 120.21, T('台南，2024 年 3 月', 'Tainan, March 2024', '台南、2024年3月'));
const SHUT = T('把藥櫃關上', 'Close the cabinet', '薬の棚を閉める');

export default {
  id: 'cf.tryptophan-usa-1989', kind: 'historical', structure: 'reversal',
  era: { year: 1989, place: T('美國', 'United States', '米国'), lat: 35.69, lon: -105.94 },
  title: T('還有別的嗎？', 'Anything Else?', 'ほかには？'),
  subtitle: T('1989 年，美國 L-色胺酸與嗜酸性肌痛症候群', 'L-tryptophan and the eosinophilia-myalgia syndrome, United States, 1989', '1989年、米国のL-トリプトファンと好酸球増加・筋痛症候群'),
  teaser: T(
    '三位女士，痛到無法生活，所有檢查都正常，只有一個數字高得離譜。醫師問她們吃什麼藥，她們說沒有。直到有人多問了一句：還有別的嗎？近兩百個品牌、五十個州、一種還沒有名字的病，就從這句話開始。',
    'Three women in too much pain to live their lives. Every test is normal except one number, which is absurd. Asked what medicines they take, they say none. Then somebody asks one question more: anything else? Nearly two hundred brands, fifty states and a disease without a name all begin there.',
    '生活もままならないほどの痛みを抱えた三人の女性。検査はすべて正常で、一つの数字だけが桁外れでした。薬は、と聞かれれば「飲んでいません」。そこで誰かが、もう一言だけ尋ねます。ほかには？　二百近い銘柄、五十の州、まだ名前のない病気。すべては、この一言から始まりました。'),
  pov: T('在新墨西哥州衛生部門見習的台灣籍流行病學學員（虛構角色）', 'A trainee epidemiologist from Taiwan, attached to the state health office in New Mexico (invented)', 'ニューメキシコ州の衛生部門で研修中の、台湾出身の疫学研修生（架空の人物）'),
  difficulty: 3, minutes: 30, tags: ['supplement', 'case-definition', 'case-control', 'traceback', 'laboratory', 'recall', 'risk-communication'],
  // proof: how solid the evidence is; voice: how fairly and how soon it was told; ask: how often you asked "anything else?"
  vars: { proof: 0, voice: 0, ask: 0 },
  start: 'n.call',
  nodes: {
    /* ---------- Act I: nothing on the chart ---------- */
    'n.call': scene(T(
      '1989 年 10 月 30 日，聖塔菲。海拔兩千一百公尺，你爬一層樓還是會喘。\n\n桌上有一箱你媽從台灣寄來的東西：顧肝的、顧腰的、顧睡眠的，全是她聽電台買的。紙條上寫：「有病治病，沒病強身。」你還沒拆。\n\n電話響了。一位醫師，講得很快：三位女士，三十七到四十四歲，全身肌肉痛到無法生活，其中一位夏天還在打網球，現在連太陽眼鏡架在臉上都受不了。\n\n「所有檢查都正常，」對方說，「只有一個數字不對。嗜酸性白血球，八千以上。」\n\n你翻開課本。正常值是五十到三百五十。',
      `30 October 1989, Santa Fe. The town stands 2,100 metres up, and you still lose your breath on a flight of stairs.\n\nOn your desk is a box your mother posted from Taiwan: something for the liver, something for the back, something for sleep, all bought from a radio show. Her note says: "Cures the sick, and builds up the well." You have not opened it.\n\nThe telephone rings. It is a doctor, talking fast. Three women, aged thirty-seven to forty-four, with muscle pain so bad that they cannot live normally. One of them was playing tennis this summer. Now she cannot bear the weight of sunglasses on her face.\n\n"Every test is normal," says the doctor, "except one number. Eosinophils, over eight thousand."\n\nYou open the textbook. Normal is fifty to three hundred and fifty.`,
      '1989年10月30日、サンタフェ。標高二千百メートル。階段を一階分上るだけで、まだ息が切れます。\n\n机の上には、台湾の母から届いた箱。肝臓にいいもの、腰にいいもの、眠りにいいもの。全部ラジオの通販です。添えられた紙には「病気なら治り、元気ならもっと元気に」。まだ開けていません。\n\n電話が鳴りました。医師が早口で言います。三十七歳から四十四歳の女性が三人、生活もできないほどの全身の筋肉痛。一人はこの夏までテニスをしていたのに、今はサングラスの重みにも耐えられません。\n\n「検査は全部正常です。一つの数字以外は。好酸球が八千を超えています」\n\n教科書を開きます。正常値は、五十から三百五十。'),
    [
      pick('meds', 'd.normal', T('「她們在吃什麼藥？」', '"What medicines are they on?"', '「どんな薬を飲んでいますか」')),
      pick('else', 'd.normal', T('「除了處方藥，還有別的嗎？幫助睡眠的、補身體的都算。」', '"Apart from prescriptions, anything else? Something for sleep, something to build them up, all of it counts."', '「処方薬のほかには？　眠るためのもの、体にいいというもの、全部含めて」'), { add: { ask: 1, proof: 1 } }),
      pick('place', 'd.normal', T('「她們住在同一個地方嗎？彼此認識嗎？」', '"Do they live in the same place? Do they know one another?"', '「同じ場所に住んでいますか。知り合いですか」'), { add: { proof: 1 } }),
    ], { mood: 'tension', show: ['x.call'], at: SANTA_FE }),
    'd.normal': deduce('single', T('嗜酸性白血球從三百五十變成八千多。單看這張報告，能知道什麼？', 'The eosinophil count has gone from 350 at most to more than 8,000. What does this one result tell you?', '好酸球は、多くても三百五十のはずが八千以上。この一枚の結果から、何が分かるでしょうか。'), [
      ['worm', '一定是寄生蟲，課本都這樣寫', 'It must be a parasite. The textbook says so', '寄生虫に違いない。教科書にそう書いてある'],
      ['blood', '一定是白血病，要馬上通知病人', 'It must be leukaemia, and the patients should be told at once', '白血病に違いない。すぐ患者に知らせるべき'],
      ['odd', '事情很不尋常，但寄生蟲、過敏、藥物、腫瘤都可能，得一項一項排除', 'Something very unusual is going on, but parasites, allergy, drugs and tumours can all do it, so each has to be ruled out', 'ひどく異常だが、寄生虫、アレルギー、薬、腫瘍のどれでもありうる。一つずつ除いていくしかない'],
    ], 'odd', T(
      '這個數字像火災警報器：叫得很大聲，可是不會告訴你哪裡著火。\n\n醫師們已經查過寄生蟲、真菌、萊姆病、白血病，甚至開了刀進去看。什麼都沒有。能排除的都排除了，剩下的，就是課本還沒寫的那一頁。',
      'The number is like a fire alarm. It is very loud, and it does not say where the fire is.\n\nThe doctors have already looked for parasites, fungi, Lyme disease and leukaemia. They have even operated to look inside. Nothing. When everything in the textbook has been ruled out, what is left is the page nobody has written yet.',
      'この数字は火災報知器のようなものです。大きな音で鳴りますが、どこが燃えているかは教えてくれません。\n\n医師たちはもう、寄生虫も真菌もライム病も白血病も調べていました。手術で中まで見ています。何もなし。教科書にあるものを全部除いたあとに残るのは、まだ誰も書いていないページです。'), 'n.three'),
    'n.three': scene(T(
      '你慢慢問出這三通電話是怎麼連起來的。\n\n第一位病人換了醫師。新醫師陪她坐了很久，問到沒有東西可問了，她才說：「我晚上會吃一點幫助睡眠的。那不是藥，是天然的。」瓶子上寫著 L-色胺酸，健康食品店就買得到。巧的是，這位醫師的太太前一天才帶回同一種東西的單張。醫師掛了病房的電話，馬上打回家。\n\n隔天，另一個鎮的醫師轉來一位很像的病人。第三位出現時，醫師劈頭就問：「她有沒有吃色胺酸？」\n\n有。\n\n有位白血球專家在電話裡說：「閃電打一次，我有點懷疑。兩次，更懷疑。三次，最好非常認真。」',
      `Bit by bit you learn how the three telephone calls found one another.\n\nThe first patient changed doctors. The new one sat with her for a long time, until there was nothing left to ask, and then she said: "I take a little something at night to help me sleep. It is not medicine. It is natural." The bottle said L-tryptophan. Any health food shop sells it. As it happened, the doctor's wife had brought home a leaflet about the same stuff only the day before. The doctor put down the ward telephone and rang home at once.\n\nThe next day a doctor in another town referred a patient very like her. When a third turned up, the first thing her doctor was asked was: "Is she taking tryptophan?"\n\nShe was.\n\nA specialist in these white cells says down the line: "Lightning strikes once, I am a little suspicious. Twice, more so. Three times, we had better take it very seriously."`,
      '三本の電話がどうつながったのか、少しずつ聞き出しました。\n\n最初の患者は主治医が替わりました。新しい医師は長いこと隣に座り、もう聞くことがなくなったころ、彼女が言いました。「夜、眠れるように少し飲んでいるものがあります。薬じゃないんです、天然のもので」。瓶にはL-トリプトファン。健康食品店ならどこでも買えます。偶然にも、医師の妻が前の日に同じものの案内を持ち帰ったばかりでした。医師は病棟の電話を置き、すぐ自宅にかけます。\n\n翌日、別の町の医師から、よく似た患者が紹介されてきました。三人目が現れたとき、医師は開口一番こう聞きます。「トリプトファンを飲んでいますか」\n\n飲んでいました。\n\nこの白血球の専門家が、電話でこう言います。「雷が一度落ちたら、少し怪しむ。二度なら、もっと怪しむ。三度なら、本気で取り合ったほうがいい」'),
    [
      pick('solved', 'd.define', T('「破案了。明天就公布是色胺酸。」', '"Solved. Let us announce tomorrow that it is tryptophan."', '「解決ですね。明日、トリプトファンだと発表しましょう」'), { add: { proof: -1 } }),
      pick('blind', 'd.define', T('「先找出還有誰病了。找的時候，不要先問他們吃什麼。」', '"First find out who else is ill. And while we look, do not ask what they take."', '「まず、ほかに誰が病気なのかを探しましょう。探すときは、何を飲んでいるかを先に聞かないで」'), { add: { proof: 2 } }),
      pick('tell', 'd.define', T('「先發訊息給其他州：我們這裡有這種病人，你們有嗎？」', '"Send word to the other states: we have patients like this, have you?"', '「ほかの州に知らせましょう。こういう患者がいます、そちらにはいませんか、と」'), { add: { voice: 1, proof: 1 } }),
    ], { mood: 'hope', at: SANTA_FE }),
    'd.define': deduce('multi', T('沒有名字的病，要先寫「病例定義」，全國才能用同一把尺。哪些條件該寫進去？（可複選）', 'A disease with no name needs a case definition, so that the whole country measures with one ruler. Which of these belong in it? (Choose all that apply)', '名前のない病気には、まず「症例定義」が要ります。全国が同じ物差しで測るためです。入れるべき条件はどれでしょうか。（複数選択）'), [
      ['count', '嗜酸性白血球每微升一千以上', 'At least 1,000 eosinophils per microlitre', '好酸球が1マイクロリットルあたり千以上'],
      ['took', '吃過 L-色胺酸', 'Has taken L-tryptophan', 'L-トリプトファンを飲んだことがある'],
      ['pain', '嚴重到影響日常生活的全身肌痛', 'Generalised muscle pain, bad enough to affect daily life', '日常生活に支障が出るほどの全身の筋肉痛'],
      ['woman', '三十五歲以上的女性', 'A woman aged thirty-five or over', '三十五歳以上の女性'],
      ['none', '沒有能解釋症狀的感染或腫瘤', 'No infection or tumour that would explain it', '症状を説明できる感染症や腫瘍がない'],
    ], ['count', 'pain', 'none'], T(
      '把「吃過色胺酸」寫進定義，找到的病人當然百分之百都吃過。那不是證據，是回音。\n\nCDC 當年特別交代：病人有沒有吃，不該影響要不要通報。性別和年齡也一樣，先寫進去，就看不見男人和小孩。第一批名單裡，真的有四歲的孩子，也有七十八歲的男人。',
      'Put "has taken tryptophan" in the definition and of course every patient you find will have taken it. That is not evidence. It is an echo.\n\nCDC said so at the time: whether a patient took it should not influence whether the case is reported. Sex and age are the same. Write them in and you will never see the men and the children. The first list did include a child of four and a man of seventy-eight.',
      '定義に「トリプトファンを飲んだ」と書けば、見つかる患者は当然、全員飲んでいます。それは証拠ではなく、こだまです。\n\nCDCも当時、飲んでいたかどうかが報告の判断に影響してはならないと念を押しました。性別や年齢も同じです。先に書いてしまえば、男性や子どもは見えなくなります。最初の一覧には、実際に四歳の子も、七十八歳の男性もいました。'), 'n.labs'),
    'n.labs': scene(T(
      '問題來了：要怎麼找一種沒有名字的病？\n\n病歷上不會有它。那些人的診斷可能是肌炎、筋膜炎、旋毛蟲病，也可能只是一句「壓力太大」。診斷代碼查不到，因為代碼還沒發明。\n\n州裡的流行病學家把腳蹺在桌上，咬著鉛筆：「我們不能查病名，那能查什麼？」\n\n牆上貼著九家檢驗室的電話。印表機在角落吱吱叫，吐出兩側有孔的報表紙，像一條很長的圍巾。',
      `Now there is a problem. How do you look for a disease with no name?\n\nIt will not be in the records. Those people may be down as myositis, fasciitis or trichinosis, or simply as "under stress". There is no diagnosis code to search for, because nobody has invented it.\n\nThe state epidemiologist has both feet on the desk and a pencil between the teeth. "If we cannot look up the name, what can we look up?"\n\nOn the wall are the telephone numbers of nine laboratories. In the corner the printer squeals out paper with holes down both sides, like a very long scarf.`,
      '困ったことになりました。名前のない病気を、どうやって探せばいいのでしょう。\n\nカルテには載っていません。診断は筋炎、筋膜炎、旋毛虫症、あるいは一言「ストレス」かもしれません。診断コードでは引けません。まだ発明されていないのですから。\n\n州の疫学者が机に足をのせ、鉛筆をくわえています。「病名で調べられないなら、何で調べる？」\n\n壁には九つの検査室の電話番号。隅ではプリンターがきいきい鳴きながら、両側に穴の開いた紙を吐き出しています。長いマフラーのようです。'),
    [
      pick('labs', 'n.printout', T('跟九家檢驗室要報表：誰的嗜酸性白血球超過兩千？', 'Ask all nine laboratories for their printouts: whose eosinophils are over two thousand?', '九つの検査室に一覧を頼む。好酸球が二千を超えたのは誰か'), { add: { proof: 2 } }),
      pick('letter', 'n.printout', T('寫信給全州醫師，描述症狀，請他們回想', 'Write to every doctor in the state, describe the symptoms and ask them to think back', '州内の全医師に症状を書いた手紙を送り、思い出してもらう'), { add: { voice: 1 } }),
      pick('wait', 'n.printout', T('開一支專線，等病人自己打來', 'Open a telephone line and wait for patients to ring', '専用電話を設けて、患者からの連絡を待つ')),
    ], { mood: 'tension', at: ALBUQUERQUE }),
    'n.printout': scene(T(
      '最後還是得看報表。九家檢驗室，從五月一日開始，每一個血球數。\n\n你用尺壓著，一行一行往下移。看到第三晚，你閉上眼睛還看得到數字。同事說這叫專業，你覺得比較像飛蚊症。\n\n然後，一行，又一行。有人七月就超過兩千了。病歷上寫著：「查無異常，建議多休息。」\n\n你打過去。接電話的人安靜了很久。\n\n「每個醫師都說我沒事，」她說，「你是第一個自己打來的。」',
      `In the end somebody has to read the printouts. Nine laboratories, every blood count since the first of May.\n\nYou lay a ruler on the paper and move it down a line at a time. By the third night you can see figures with your eyes shut. A colleague says that is professionalism. It feels more like something to show an optician.\n\nThen a line. Then another. Somebody was over two thousand back in July. Her record says: "No abnormality found. Advised to rest."\n\nYou ring her. For a long time there is silence at the other end.\n\n"Every doctor has told me there is nothing wrong," she says. "You are the first one who ever called me."`,
      '結局、誰かが一覧を読まなければなりません。九つの検査室、5月1日からの血球数すべて。\n\n定規を当て、一行ずつ下へずらします。三晩目には、目を閉じても数字が見えるようになりました。同僚は「プロになった証拠だ」と言います。眼科に行くべき気もします。\n\nそして、一行。また一行。7月にはもう二千を超えていた人がいます。カルテには「異常なし。休養を勧める」。\n\n電話をかけました。相手は長いこと黙っています。\n\n「どの先生にも、何ともないと言われました」と彼女は言いました。「そちらからかけてきてくれたのは、あなたが初めてです」'),
    [
      pick('script', 'n.reporter', T('照問卷一題一題問，一題都不跳', 'Go through the questionnaire, item by item, skipping nothing', '調査票を一問ずつ、飛ばさずに聞く'), { add: { proof: 1 } }),
      pick('lead', 'n.reporter', T('「您是不是有吃色胺酸？」', '"You have been taking tryptophan, have you not?"', '「トリプトファンを飲んでいますよね？」'), { add: { proof: -1 } }),
      pick('else', 'n.reporter', T('先聽她說完。問卷問完以後，再問一句：「還有別的嗎？」', 'Let her finish first. Then the questionnaire. Then one thing more: "Anything else?"', 'まず最後まで話を聞く。調査票が終わったら、もう一言。「ほかには？」'), { add: { ask: 1, proof: 1, voice: 1 } }),
    ], { mood: 'elegy', show: ['x.labs'], at: ALBUQUERQUE }),
    'n.reporter': scene(T(
      '11 月 6 日。電話又來了，這次是本地報紙的記者，進報社才一年左右。\n\n「有三位醫師告訴我，他們的病人得了怪病，而且都吃同一種東西。我明天要登。你們要不要說點什麼？」\n\n辦公室裡大家互相看。研究還沒做完，沒有人喜歡在答案出來以前上報紙。有人用嘴型說：「說你在開會。」\n\n可是你在這通電話前面，剛跟一位從七月病到現在的人講完話。',
      `6 November. The telephone rings again. This time it is a reporter on the local paper, who has been there about a year.\n\n"Three doctors tell me their patients have a strange illness and have all been taking the same thing. I am running it tomorrow. Would you like to say anything?"\n\nEveryone in the office looks at everyone else. The study is not finished, and nobody likes being in the newspaper before the answer is in. Somebody mouths: "Say you are in a meeting."\n\nBut the call you took just before this one was with somebody who has been ill since July.`,
      '11月6日。また電話です。今度は地元紙の記者。入社して一年ほどだといいます。\n\n「三人の医師から聞きました。患者さんが奇妙な病気で、全員同じものを飲んでいたと。明日載せます。何かおっしゃることは？」\n\n部屋の全員が顔を見合わせます。調査はまだ途中。答えの出る前に新聞に載りたい人はいません。誰かが口の動きだけで言います。「会議中だと言え」\n\nけれど、この電話の直前まで話していたのは、7月からずっと具合の悪い人でした。'),
    [
      pick('meeting', 'd.control', T('「我們在開會。」', '"We are in a meeting."', '「会議中です」'), { add: { voice: -1 } }),
      pick('open', 'd.control', T('「有關聯的跡象，還沒有證實。有這些症狀又在吃的人，請先停用、看醫師。」', '"There are signs of a link, not yet proven. Anyone taking it who has these symptoms should stop and see a doctor."', '「関連をうかがわせる兆しはありますが、まだ証明されていません。飲んでいて同じ症状のある方は、いったんやめて受診してください」'), { add: { voice: 2 } }),
      pick('sure', 'd.control', T('「確定了，色胺酸有毒，全部丟掉。」', '"It is certain. Tryptophan is poisonous. Throw it all out."', '「確定です。トリプトファンは毒です。全部捨ててください」'), { add: { voice: -1, proof: -1 } }),
    ], { mood: 'tension', at: SANTA_FE }),
    'd.control': deduce('single', T('從檢驗室名單挑出的十二位病人，十二位都吃過色胺酸。這樣夠了嗎？', 'Twelve patients came from the laboratory lists. All twelve had taken tryptophan. Is that enough?', '検査室の一覧から選んだ患者は十二人。十二人全員がトリプトファンを飲んでいました。これで十分でしょうか。'), [
      ['enough', '夠了，百分之百還不夠嗎？', 'Yes. What more could you want than 100%?', '十分。百パーセントで何が足りないのか'],
      ['neighbour', '還要問沒生病的鄰居。說不定這裡每個人都在吃', 'Ask the neighbours who are not ill. Perhaps everybody here takes it', '病気でない近所の人にも聞く。このあたりでは皆が飲んでいるのかもしれない'],
      ['why', '要先弄懂它怎麼讓人生病，否則不算數', 'First find out how it makes people ill, or it does not count', 'まず、どうやって病気を起こすのかを解明する。それまでは証拠にならない'],
    ], 'neighbour', T(
      '十二位病人也都喝水，十二位也都住在新墨西哥州。百分之百，要放在別人旁邊才有意思。\n\n所以，每位病人配兩位鄰居：同樣年紀、同樣性別、同一個街區，只差沒有生病。',
      'All twelve patients also drink water, and all twelve live in New Mexico. A hundred per cent means something only when it stands beside somebody else.\n\nSo each patient is matched with two neighbours: the same age, the same sex, the same streets, and not ill.',
      '十二人は全員、水も飲みますし、全員ニューメキシコに住んでいます。百パーセントという数字は、ほかの人の横に置いて初めて意味を持ちます。\n\nそこで患者一人につき、近所の人を二人。同じ年ごろ、同じ性別、同じ界隈。違うのは、病気でないことだけです。'), 'n.neighbours'),
    'n.neighbours': scene(T(
      '你一家一家問，問了三十幾種東西：維他命、野味、井水、生菜、每一種藥。\n\n「你們是不是在查外星人？」一位老先生把門開了一條縫。這裡是新墨西哥，這個問題不算失禮。\n\n「不是，先生。請問您吃維他命嗎？」\n\n「外星人也會問這個。」他想了想，還是讓你進門，給你一碗燉菜，問你要紅辣椒還是綠辣椒。你說都可以。他看你的眼神，比剛才還懷疑。\n\n傍晚，所有問卷攤在桌上。三十二種東西，病人和鄰居都差不多。只有一種不一樣。',
      `You go from door to door with a list of more than thirty things: vitamins, game, well water, raw food, every kind of medicine.\n\n"Is this about the aliens?" An old man opens his door by a hand's width. This is New Mexico. The question is not impolite.\n\n"No, sir. Do you take any vitamins?"\n\n"That is just what an alien would ask." He thinks it over, lets you in all the same, hands you a bowl of stew and asks: red chile or green? You say you do not mind. He looks more suspicious than before.\n\nBy evening the questionnaires cover the table. For thirty-two things the patients and their neighbours are much alike. For one they are not.`,
      '一軒ずつ回り、三十以上の項目を尋ねます。ビタミン剤、猟の肉、井戸水、生もの、あらゆる薬。\n\n「宇宙人の調査かね」。老人がドアを細く開けました。ここはニューメキシコ。失礼な質問ではありません。\n\n「違います。ビタミン剤は飲まれますか」\n\n「宇宙人もそう聞くだろうな」。少し考えてから、それでも中に入れてくれ、煮込みを一杯よそって尋ねます。赤い唐辛子か、緑か。どちらでも、と答えると、さっきより疑わしそうな目で見られました。\n\n夕方、調査票を机に広げます。三十二項目は、患者も近所の人もほとんど同じ。一つだけ、違いました。'),
    go('n.recall', T('把兩個數字圈起來', 'Circle the two numbers', '二つの数字を丸で囲む')), { mood: 'hope', show: ['x.study'], at: SANTA_FE }),
    'n.recall': scene(T(
      '11 月中。十七個州，一百五十四位疑似病人，每天早上各州打電話報數字，每天都比昨天多。\n\n新墨西哥和明尼蘇達各做各的研究，答案一樣：病人全都吃過，健康的人幾乎沒有。\n\n可是沒有人說得出它怎麼害人。這個成分，人本來就需要，賣了很多年，很多人吃了好好的。\n\n會議電話上，一個聲音說：「沒有機轉，你們憑什麼要全國下架？等科學家弄清楚，才算負責任。」\n\n主管把話筒遮住，轉頭問你：「你怎麼看？」',
      `Mid-November. Seventeen states, 154 possible patients. Every morning the states telephone in their numbers, and every morning there are more.\n\nNew Mexico and Minnesota have each done a study of their own and got the same answer. The patients had all taken it. Healthy people had hardly taken it at all.\n\nBut nobody can say how it does harm. The body needs this substance. It has been on sale for years. Plenty of people take it and are perfectly well.\n\nOn the conference call a voice says: "You have no mechanism. On what grounds would you clear the shelves of a whole country? The responsible thing is to wait until science understands it."\n\nYour supervisor covers the mouthpiece and turns to you. "What do you think?"`,
      '11月半ば。十七の州に、疑いのある患者が百五十四人。毎朝、各州が電話で人数を知らせ、毎朝、昨日より増えています。\n\nニューメキシコとミネソタは別々に調査し、同じ答えを得ました。患者は全員飲んでいて、健康な人はほとんど飲んでいません。\n\nただ、どうやって害を及ぼすのか、誰にも説明できません。体に必要な成分で、何年も売られ、飲んでいても元気な人は大勢います。\n\n電話会議で声がします。「仕組みも分からないのに、何を根拠に全国の棚から下ろすのか。科学が解明するまで待つのが、責任ある態度だろう」\n\n上司が受話器を手でふさぎ、あなたを見ました。「どう思う？」'),
    [
      pick('now', 'n.turkey', T('「現在就停。弄不懂原因，不代表看不出關聯。」', '"Stop it now. Not understanding the cause is not the same as not seeing the link."', '「今すぐ止めるべきです。原因が分からないことと、関連が見えないことは違います」'), { add: { voice: 1, proof: 1 } }),
      pick('keep', 'n.turkey', T('「現在就停，也請大家把瓶子留著，不要丟。我們還需要它。」', '"Stop it now. And ask people to keep the bottle and not throw it away. We shall need it."', '「今すぐ止めて、瓶は捨てずに取っておくよう頼みましょう。まだ必要になります」'), { add: { voice: 1, proof: 2 } }),
      pick('wait', 'e.waiting', T('「對方說得有道理。等機轉清楚再說。」', '"That is a fair point. Let us wait until the mechanism is clear."', '「一理あります。仕組みが分かるまで待ちましょう」')),
    ], { mood: 'crisis', at: SANTA_FE }),
    'n.turkey': scene(T(
      '11 月 17 日，FDA 宣布全國回收。離第一通電話，十八天。同一天，這個病有了名字：嗜酸性肌痛症候群。\n\n六天後是感恩節。電話爆了。\n\n「火雞裡有色胺酸！電視上說的！我買了二十磅！」\n\n「我婆婆要來。您能不能告訴她，火雞是禁止的？」\n\n你媽也打來：「那箱裡面有沒有那個？」你翻遍每一個瓶子。有一瓶寫著「純天然，無副作用」，成分欄是空白的。\n\n「還有，」她說，「有吃火雞嗎？」',
      `17 November. The FDA announces a national recall. It is eighteen days since the first telephone call. On the same day the illness gets a name: eosinophilia-myalgia syndrome.\n\nThanksgiving is six days off. The switchboard melts.\n\n"There is tryptophan in turkey! It was on television! I have bought a twenty-pounder!"\n\n"My mother-in-law is coming. Could you tell her turkey has been banned?"\n\nYour own mother rings. "Is there any of that in the box I sent?" You go through every bottle. One says "All natural. No side effects." The space for ingredients is blank.\n\n"And another thing," she says. "Are you eating turkey?"`,
      '11月17日、FDAが全国での回収を発表。最初の電話から十八日。同じ日、病気に名前がつきました。好酸球増加・筋痛症候群。\n\n六日後は感謝祭です。電話が鳴りやみません。\n\n「七面鳥にトリプトファンが入ってるって、テレビで！　二十ポンドのを買ったのに！」\n\n「義母が来るんです。七面鳥は禁止だと言ってもらえませんか」\n\nあなたの母からも電話です。「送った箱の中に、それ入ってる？」。瓶を一本ずつ調べます。一本には「純天然、副作用なし」。成分の欄は空白でした。\n\n「それから」と母。「七面鳥は食べるの？」'),
    [
      pick('turkey', 'n.bottles', T('「火雞沒有問題，有問題的是瓶子裡的。食物裡的色胺酸，您每天都在吃。」', '"There is nothing wrong with the turkey. The trouble is in the bottles. You eat the tryptophan in food every day."', '「七面鳥は大丈夫です。問題は瓶の中身です。食べ物のトリプトファンは、毎日召し上がっています」'), { add: { voice: 1 } }),
      pick('ban', 'n.bottles', T('「保險起見，含色胺酸的食物都先別吃。」', '"To be safe, avoid all food with tryptophan in it."', '「念のため、トリプトファンを含む食べ物は全部控えてください」'), { add: { voice: -2 } }),
      pick('mil', 'n.bottles', T('「婆婆的事，不在我們的管轄範圍。火雞也是。都可以吃……都可以來。」', '"Mothers-in-law are outside our jurisdiction. So is turkey. You may eat... I mean, both are allowed."', '「お義母さんは管轄外です。七面鳥もです。どちらも食べて……いえ、どちらも問題ありません」'), { add: { voice: 1 } }),
    ], { mood: 'calm', show: ['x.define'], at: SANTA_FE }),
    /* ---------- Act II: two hundred brands ---------- */
    'n.bottles': scene(T(
      '十二月。通報的病人超過七百，已經有人過世。\n\n瓶子從各地寄來，用夾鏈袋裝著，貼了名字。你把它們一排一排放好，很快就沒有桌子可用了。\n\n大的、小的、印著山的、印著月亮的、印著微笑老奶奶的。一百毫克、五百毫克、錠劑、膠囊。全國通報的品牌，算一算，將近兩百種。\n\n「兩百個牌子同時出問題？」同事拿起一瓶，對著燈看，「那不是某一家的錯，是這東西本身有毒吧。」\n\n你看著一整面牆的瓶子。每一瓶的標籤都寫得很漂亮，沒有一瓶寫著裡面的粉是誰做的。',
      `December. More than seven hundred patients have been reported. Some have died.\n\nThe bottles arrive from everywhere, in sealed plastic bags with names on. You set them out in rows, and before long there are no tables left.\n\nBig ones and small ones. One has a mountain on it, one a moon, one a smiling grandmother. A hundred milligrams, five hundred, tablets, capsules. Across the country the patients have named nearly two hundred brands.\n\n"Two hundred makes going wrong at the same time?" A colleague holds a bottle up to the lamp. "Then it is not anybody's mistake. The stuff itself must be poisonous."\n\nYou look at the wall of bottles. Every label is beautifully written. Not one says who made the powder inside.`,
      '12月。報告された患者は七百人を超え、亡くなった方もいます。\n\n瓶が各地から届きます。密封袋に入り、名前が貼ってあります。一列ずつ並べていくと、たちまち机がなくなりました。\n\n大きいの、小さいの、山の絵、月の絵、ほほえむおばあさんの絵。百ミリグラム、五百ミリグラム、錠剤、カプセル。全国の患者が挙げた銘柄は、二百近く。\n\n「二百の銘柄が同時におかしくなる？」同僚が一本を明かりにかざします。「どこかの失敗じゃない。これ自体が毒なんだよ」\n\n壁一面の瓶を見つめます。どのラベルも立派な文句ばかり。中の粉を誰が作ったのか、書いてある瓶は一本もありません。'),
    [
      pick('toxic', 'd.compare', T('在白板寫下：「色胺酸有毒。」', 'Write on the board: TRYPTOPHAN IS POISONOUS', 'ボードに書く。「トリプトファンは毒」'), { add: { proof: -1 } }),
      pick('three', 'd.compare', T('在白板寫下三種可能：成分本身、混進去的雜質、做成藥錠時加的東西', 'Write three possibilities on the board: the substance itself, something mixed in with it, something added to make the tablet', 'ボードに三つの可能性を書く。成分そのもの、混じった不純物、錠剤にするときの添加物'), { add: { proof: 1 } }),
      pick('log', 'd.compare', T('先把每一瓶的品牌、批號、是誰的，抄下來', 'First copy down the brand, lot number and owner of every bottle', 'まず一本ずつ、銘柄とロット番号と持ち主を書き写す'), { add: { proof: 1 } }),
    ], { mood: 'tension', at: ALBUQUERQUE }),
    'd.compare': deduce('single', T('要分辨是「色胺酸」有問題，還是「某些色胺酸」有問題，病人該跟誰比？', 'Is it tryptophan that is at fault, or only some tryptophan? Whom should the patients be compared with?', '悪いのは「トリプトファン」なのか、「一部のトリプトファン」なのか。患者を誰と比べれば分かるでしょうか。'), [
      ['well', '也吃色胺酸、但沒有生病的人', 'People who also took tryptophan and did not fall ill', '同じくトリプトファンを飲んでいて、病気にならなかった人'],
      ['general', '一般民眾，越多越好', 'People in general, and as many as possible', '一般の人。多ければ多いほどよい'],
      ['severe', '病得更重的人', 'People who were even more ill', 'もっと重症の人'],
    ], 'well', T(
      '和一般人比，只會再一次得到「有吃、沒吃」。你已經知道這件事了。\n\n要問下一個問題，就要換一群人：大家都吃，為什麼你病了，他沒有？差別就藏在兩瓶之間。',
      'Compare them with people in general and you will only learn again who took it and who did not. You know that already.\n\nThe next question needs different company. Everybody here took it. Why did you fall ill, and not the person beside you? The answer lies somewhere between two bottles.',
      '一般の人と比べても、「飲んだか、飲まなかったか」がもう一度出るだけです。それはもう分かっています。\n\n次の問いには、別の相手が要ります。皆が飲んでいた。なのに、なぜあなたは病気になり、隣の人はならなかったのか。違いは、二本の瓶の間に隠れています。'), 'n.clues'),
    'n.clues': scene(T(
      '兩個州各自去找「吃了也沒事」的人。結果同一週傳來，兩張傳真並排貼在牆上。\n\n明尼蘇達說：問題在某一家製錠廠。\n\n奧勒岡說：問題在某一批貨，四千五百瓶。\n\n兩邊都很有把握。兩邊指的，不是同一個地方。\n\n電話會議裡，兩個州都很客氣，客氣到你覺得有點冷。明尼蘇達那邊本來就冷。',
      `Two states go looking for people who took it and stayed well. The results come in the same week, and the two faxes hang side by side on the wall.\n\nMinnesota says the trouble lies with one tablet maker.\n\nOregon says it lies with one lot, 4,500 bottles of it.\n\nBoth are sure. They are not pointing at the same place.\n\nOn the conference call the two states are very polite, so polite that you feel a chill. Although in Minnesota there usually is one.`,
      '二つの州が、それぞれ「飲んでも平気だった人」を探しました。結果は同じ週に届き、二枚のファクスが壁に並びます。\n\nミネソタ：問題は、ある錠剤メーカーにある。\n\nオレゴン：問題は、ある一つのロット、四千五百本にある。\n\nどちらも自信たっぷり。そして、指している場所が違います。\n\n電話会議では、両州ともとても丁寧です。丁寧すぎて、少し寒気がするほど。ミネソタは、もともと寒いのですが。'),
    [
      pick('minn', 'n.wall', T('支持明尼蘇達，全力查那家製錠廠', 'Side with Minnesota and put everything into that tablet maker', 'ミネソタを支持し、その錠剤メーカーに全力を注ぐ')),
      pick('ore', 'n.wall', T('支持奧勒岡，全力查那一批貨', 'Side with Oregon and put everything into that lot', 'オレゴンを支持し、そのロットに全力を注ぐ')),
      pick('both', 'n.wall', T('兩張都留著。也許他們各自摸到了同一隻大象', 'Keep both on the wall. Perhaps each has hold of a different part of the same elephant', '二枚とも残す。同じ象の、別々の場所を触っているのかもしれない'), { add: { proof: 1 } }),
    ], { mood: 'tension', show: ['x.states'], at: MINNESOTA }),
    'n.wall': scene(T(
      '奧勒岡把病人的瓶子，一瓶一瓶往上追。\n\n零售商，不一樣。經銷商，不一樣。批發商，不一樣。製錠廠，不一樣。膠囊廠，不一樣。進口商，也不一樣。\n\n每查一層，你就在紙上劃掉一條線。劃到最後，整張紙都是叉。\n\n電話那頭，業者的代表口氣很溫和：「你們看，沒有共同來源。也許該查的是病人的體質。」\n\n房間裡沒有人說話。你們花了好幾個星期相信的事，在紙上斷掉了。',
      `Oregon takes the patients' bottles and follows them back, one at a time.\n\nRetailers: different. Distributors: different. Wholesalers: different. Tablet makers: different. Capsule fillers: different. Importers: different too.\n\nAt every layer you cross out another line. In the end the whole sheet is crosses.\n\nOn the telephone a voice speaking for the trade is very gentle. "You see, there is no common source. Perhaps you should be looking into the patients' constitutions."\n\nNobody in the room says anything. What you have all believed for weeks has just come apart on paper.`,
      'オレゴンは、患者の瓶を一本ずつさかのぼりました。\n\n小売店、ばらばら。流通業者、ばらばら。卸、ばらばら。錠剤メーカー、ばらばら。カプセル業者、ばらばら。輸入業者も、ばらばら。\n\n一段調べるたびに、紙の線を一本消します。最後には、紙一面がばつ印になりました。\n\n電話の向こうで、業界の代表が穏やかに言います。「ご覧なさい、共通の出どころはないんですよ。調べるべきは、患者さんの体質では」\n\n部屋の誰も口をききません。何週間も信じてきたことが、紙の上で途切れてしまいました。'),
    [
      pick('else', 'd.up', T('盯著那張紙：「這上面，還有別的嗎？還有哪一層，我們沒寫上去？」', 'Stare at the sheet. "Is there anything else? What layer have we not written down?"', '紙を見つめる。「この上に、ほかには？　まだ書いていない段はありませんか」'), { add: { ask: 1, proof: 1 } }),
      pick('again', 'd.up', T('把整張紙重查一遍，也許有人抄錯', 'Check the whole sheet again. Perhaps somebody copied something wrong', '紙を最初から調べ直す。誰かが書き間違えたのかもしれない')),
      pick('stop', 'e.brands', T('「沒有共同來源，就是沒有。把報告寫一寫吧。」', '"No common source means no common source. Let us write it up."', '「共通の出どころがないなら、ないんです。報告書にまとめましょう」')),
    ], { mood: 'crisis', show: ['x.chain'], at: OREGON }),
    'd.up': deduce('order', T('一瓶保健食品，從你手上往回走，會經過哪些人？請由近到遠排好。', 'Walk one bottle of supplement backwards, starting from the hand that holds it. Whom do you pass? Put them in order, nearest first.', '健康食品の瓶を、手元から逆にたどると、誰を通るでしょうか。近い順に並べてください。'), [
      ['raw', '把細菌養在大槽裡，做出粉末的原料廠', 'The factory that grows bacteria in tanks and makes the powder', 'タンクで細菌を育て、粉末を作る原料工場'],
      ['shop', '賣給你的健康食品店', 'The health food shop that sold it', '売ってくれた健康食品店'],
      ['import', '把一桶桶粉末運進來的進口商', 'The importer who ships in the powder by the drum', '粉末を樽ごと運び込む輸入業者'],
      ['tablet', '把粉末壓成錠、貼上標籤的工廠', 'The plant that presses the powder into tablets and sticks on a label', '粉末を錠剤に固め、ラベルを貼る工場'],
    ], ['shop', 'tablet', 'import', 'raw'], T(
      '你們一路查到進口商就停了，因為單子到那裡就沒有了。可是粉末不是從海關長出來的。\n\n兩百個名字，是在最後一步才貼上去的。再往上一層，也許只有一扇門。',
      'You had stopped at the importers, because that is where the paperwork stopped. But powder does not grow in a customs shed.\n\nThe two hundred names were stuck on at the very last step. One layer further up there may be only one door.',
      '輸入業者で止まったのは、伝票がそこで終わっていたからです。けれど、粉は税関で生えてくるわけではありません。\n\n二百の名前は、いちばん最後に貼られたもの。もう一段さかのぼれば、扉は一つしかないのかもしれません。'), 'n.maker'),
    'n.maker': scene(T(
      '再往上一層。批號對批號，信對信，等對方翻倉庫的帳。\n\n能查到原料廠的病人，有四十六位。\n\n四十五位，同一家。\n\n沒有人歡呼。有個人慢慢坐下來，把眼鏡拿掉，揉眼睛。後來，明尼蘇達的答案也到了：三十位裡，二十九位，同一家。\n\n那張畫滿叉的紙還在牆上。你在最上面補了一個方框，把所有的線，接到同一個地方。',
      `One layer further up. Lot number against lot number, letter against letter, waiting while somebody goes through a warehouse ledger.\n\nFor forty-six patients the maker of the powder can be found.\n\nForty-five of them: the same one.\n\nNobody cheers. Somebody sits down slowly, takes off a pair of glasses and rubs both eyes. Later Minnesota's answer comes in. Of thirty patients, twenty-nine: the same one.\n\nThe sheet full of crosses is still on the wall. At the top you draw one more box, and run every line into it.`,
      'もう一段、上へ。ロット番号とロット番号、手紙と手紙を突き合わせ、相手が倉庫の帳簿をめくるのを待ちます。\n\n粉の製造元まで分かった患者は、四十六人。\n\nそのうち四十五人が、同じ一社。\n\n歓声は上がりません。一人がゆっくり腰を下ろし、眼鏡を外して目をこすりました。やがてミネソタの答えも届きます。三十人中、二十九人。同じ一社でした。\n\nばつ印だらけの紙は、まだ壁にあります。いちばん上に四角を一つ描き足し、すべての線をそこへつなぎました。'),
    go('d.share', T('等一下，對照組呢？', 'Wait. What about the controls?', '待って、対照の人たちは？')), { mood: 'hope', show: ['x.maker'], at: OREGON }),
    'd.share': deduce('single', T('業者指出：沒生病的使用者裡，也有將近一半用同一家的原料。這能證明原料沒問題嗎？', 'The trade points out that nearly half of the users who stayed well had powder from the same maker. Does that clear the powder?', '業界は指摘します。病気にならなかった利用者も、半分近くが同じ会社の原料を飲んでいた、と。これで原料の疑いは晴れるでしょうか。'), [
      ['clear', '能。吃了沒事，就是沒事', 'Yes. They took it and nothing happened', '晴れる。飲んで何ともなかったのだから'],
      ['void', '研究做壞了，對照組應該是零', 'No, the study is spoilt. The controls should be at zero', '研究の失敗。対照はゼロでなければならない'],
      ['biggest', '不能。它本來就是最大的供應商，一半是平常的樣子，九成八不是', 'No. It was the biggest supplier, so about half is what ordinary looks like. Ninety-eight per cent is not', '晴れない。もともと最大の供給元で、半分はふだんの姿。九割八分は、ふだんの姿ではない'],
    ], 'biggest', T(
      '對照組的工作，就是告訴你「平常」長什麼樣子。沒有他們，你會把「賣得多」誤認成「有問題」。\n\n至於吃了同一家卻沒事的人，他們也在說一件重要的事：不是每一批都一樣，也不是每個人都一樣。',
      'The whole job of a control group is to show you what ordinary looks like. Without it, "sells a lot" is easily mistaken for "is to blame".\n\nAnd those who took the same powder and stayed well are telling you something important too. Not every lot is the same. Not every person is the same.',
      '対照の人たちの役目は、「ふだん」がどんな姿かを見せてくれることです。いなければ、「よく売れている」を「悪い」と取り違えてしまいます。\n\n同じ粉を飲んで平気だった人たちも、大事なことを語っています。どのロットも同じではない。どの人も同じではない、と。'), 'n.process'),
    'n.process': scene(T(
      '海的另一邊，日本的一間工廠。大槽裡養著細菌，細菌做出色胺酸，已經做了好多年，一直沒事。\n\n所以問題變成：最近改了什麼？\n\n傳真一頁一頁吐出來。1988 年底，換了一株新的細菌，經過基因改造，產量更高。差不多同一段時間，純化用的活性碳減少了。有些批次，還略過一道過濾。\n\n跟病人有關的批次，大多在 1989 年 1 月到 6 月之間做的。\n\n你還沒看完，記者的電話就到了：「一句話就好：是基因改造害的，對不對？」',
      `Across the ocean, a factory in Japan. Bacteria live in great tanks and make tryptophan. They have done so for years without trouble.\n\nSo the question becomes: what has changed lately?\n\nThe fax feeds out page after page. At the end of 1988 came a new strain of the bacterium, genetically modified to produce more. At about the same time less activated carbon was used in the purifying. Some lots also skipped a filtering step.\n\nThe lots that go with patients were mostly made between January and June 1989.\n\nBefore you have finished reading, a reporter is on the line. "Just one sentence. It was the genetic engineering, was it not?"`,
      '海の向こう、日本のある工場。大きなタンクで育つ細菌がトリプトファンを作っています。もう何年も、問題なく。\n\nすると問いはこうなります。最近、何を変えたのか。\n\nファクスが一枚また一枚と出てきます。1988年の終わり、新しい菌株に切り替え。遺伝子を組み換え、生産量を上げたものです。ほぼ同じころ、精製に使う活性炭が減らされました。ろ過の工程を一つ飛ばしたロットもあります。\n\n患者に結びつくロットの多くは、1989年1月から6月に作られていました。\n\n読み終わらないうちに、記者から電話です。「一言だけ。遺伝子組み換えのせいですね？」'),
    [
      pick('gene', 'd.overlap', T('「對，就是它。」標題都替你想好了', '"Yes, that is it." The headline writes itself', '「はい、それです」。見出しまで目に浮かぶ'), { add: { voice: -1, proof: -1 } }),
      pick('mixed', 'd.overlap', T('「好幾樣東西同時改了，現在分不開。這句話比較長，但它是真的。」', '"Several things changed at once, and we cannot tell them apart yet. It is a longer sentence, but it is true."', '「いくつものことが同時に変わり、まだ切り分けられません。長い一言ですが、本当のことです」'), { add: { voice: 1, proof: 1 } }),
      pick('deny', 'd.overlap', T('「跟基因改造完全無關。」', '"It has nothing whatever to do with genetic engineering."', '「遺伝子組み換えとはまったく無関係です」'), { add: { voice: -1 } }),
    ], { mood: 'tension', show: ['x.process'], at: JAPAN }),
    'd.overlap': deduce('single', T('新菌株和活性碳減少，常常一起出現在同樣的批次。為什麼這很麻煩？', 'The new strain and the reduced carbon tend to turn up in the same lots. Why is that a problem?', '新しい菌株と活性炭の減量は、同じロットに重なることが多い。なぜ困るのでしょうか。'), [
      ['twice', '因為危險加倍，要回收兩次', 'Because the danger is doubled, and two recalls are needed', '危険が二倍になり、回収も二回必要だから'],
      ['tangled', '因為光看這些批次，分不出是誰的影響，也可能是兩個加起來', 'Because these lots alone cannot show which of the two mattered, or whether it took both', 'これらのロットだけでは、どちらの影響か、両方の重なりかを見分けられないから'],
      ['paper', '因為工廠的紀錄一定是假的', 'Because the factory records must be false', '工場の記録は偽物に違いないから'],
    ], 'tangled', T(
      '兩個嫌犯老是一起出門，只看監視器，你沒辦法知道是誰開的門。\n\n要分開它們，得有夠多「只改了一樣」的批次。可是工廠趕著生產，不會替你留這種東西。所以報告上只能寫：與這些製程變更有關。不能寫：是哪一個。',
      'Two suspects keep leaving the house together. From the camera alone you cannot tell which of them opened the door.\n\nTo separate them you would need plenty of lots in which only one thing had changed, and a busy factory does not keep those for your convenience. So the report can say: associated with these changes. It cannot say: this one did it.',
      '二人の容疑者は、いつも連れ立って外出します。防犯カメラだけでは、どちらがドアを開けたのか分かりません。\n\n切り分けるには、「一つだけ変えた」ロットが十分に必要です。生産を急ぐ工場は、そんなものを都合よく残してはくれません。だから報告書に書けるのは「これらの変更と関連がある」まで。「どれが」とは書けないのです。'), 'n.purity'),
    /* ---------- Act III: one part in ten thousand ---------- */
    'n.purity': scene(T(
      '1990 年，亞特蘭大。你跟著樣品一起來，冷藏箱放在膝蓋上，坐了一路。\n\n細菌，沒有。病毒，沒有。三十七種元素，都沒有超標。\n\n分析化學家把工廠的規格書推過來：「純度，百分之九十九。比我的咖啡乾淨。」\n\n機器把粉末拆開，讓成分一個一個跑出來，每個成分在紙上畫一個峰。你看到一根很高很高的峰，旁邊一片平坦。\n\n「看到了嗎？」對方說，「什麼都沒有。」',
      `1990, Atlanta. You travel with the samples, and the cool box sits on your knees all the way.\n\nBacteria: none. Viruses: none. Thirty-seven elements: none at a harmful level.\n\nThe analytical chemist slides over the factory's specification. "Purity, ninety-nine per cent. That is cleaner than my coffee."\n\nThe machine takes the powder apart and lets its ingredients out one after another, and each one draws a peak on the paper. You see one peak, very, very tall, and beside it nothing but flat.\n\n"There you are," says the chemist. "Nothing."`,
      '1990年、アトランタ。検体と一緒の旅でした。保冷箱は、道中ずっと膝の上です。\n\n細菌、なし。ウイルス、なし。三十七種類の元素、有害な量のものはなし。\n\n分析化学者が工場の規格書を差し出します。「純度、九十九パーセント。私のコーヒーよりきれいですよ」\n\n機械が粉を分け、成分を一つずつ送り出します。成分ごとに、紙の上に山が一つ。見えたのは、とてつもなく高い山が一本。その横は、どこまでも平らです。\n\n「ほらね」と化学者。「何もない」'),
    [
      pick('else', 'd.peak', T('「那剩下的百分之一呢？還有別的嗎？可以放大嗎？」', '"And the other one per cent? Is there anything else? Can you magnify it?"', '「残りの一パーセントは？　ほかには？　拡大できますか」'), { add: { ask: 1, proof: 1 } }),
      pick('old', 'd.peak', T('「工廠有留以前的樣品嗎？拿沒出事的批次來比。」', '"Did the factory keep old samples? Compare it with lots that did no harm."', '「工場に昔の検体は残っていますか。問題のなかったロットと比べましょう」'), { add: { proof: 2 } }),
      pick('clean', 'd.peak', T('「那就是乾淨的。」', '"Then it is clean."', '「では、きれいなんですね」'), { add: { proof: -1 } }),
    ], { mood: 'tension', show: ['x.trace'], at: ATLANTA }),
    'd.peak': deduce('single', T('看層析圖，把它放大。上面是早年的批次，下面是和病人有關的批次。哪一號峰最可疑？', 'Look at the chromatogram and magnify it. The upper strip is an early lot, the lower one a lot that goes with patients. Which peak is the suspect?', 'クロマトグラムを拡大して見てください。上は昔のロット、下は患者に結びつくロットです。どのピークがいちばん怪しいでしょうか。'), [
      ['p2', '第 2 號，最高的那一個', 'Peak 2, the tallest', 'ピーク2。いちばん高い'],
      ['p4', '第 4 號，以前幾乎沒有，後來才冒出來', 'Peak 4. It was hardly there before, and then it came up', 'ピーク4。以前はほとんどなく、あとから現れた'],
      ['p5', '第 5 號，以前比較高，後來變矮了', 'Peak 5. It used to be higher, and it has shrunk', 'ピーク5。以前は高かったのに、低くなった'],
    ], 'p4', T(
      '最高的不一定是兇手，它兩邊都在。要找的是「新來的」。\n\nCDC 比了 1985 到 1989 年的五十批，其中十三批和病人有關。有一個峰最能分辨它們，在 1989 年 3 月到 6 月之間急速升高。含量大約是萬分之一。\n\n百分之九十九是真的。只是，害人的東西，可以住在剩下的那一點點裡。',
      'The tallest need not be the culprit. It is there in both. What you want is the newcomer.\n\nCDC compared fifty lots made between 1985 and 1989, thirteen of them linked with patients. One peak told them apart better than any other, and it rose steeply between March and June 1989. It made up about one part in ten thousand.\n\nThe ninety-nine per cent was true. It is just that harm can live in what is left over.',
      'いちばん高いものが犯人とは限りません。両方にあるからです。探すのは「新入り」です。\n\nCDCは1985年から1989年までの五十ロットを比べました。うち十三ロットが患者に結びつきます。それを最もよく見分けるピークが一つあり、1989年3月から6月にかけて急に増えていました。量は、およそ一万分の一。\n\n九十九パーセントは本当でした。ただ、害をなすものは、残りのほんの少しの中に住むことができるのです。'), 'n.swap'),
    'n.swap': scene(T(
      '北方另一間實驗室也找到一個峰。他們叫它 E，這裡叫它 97。\n\n「你們的比較嚇人，還是我們的比較嚇人？」電話兩頭爭了一陣，最後決定，把樣品寄給對方。\n\n很可能是同一個東西，只是有兩個名字。\n\n萬分之一是多少？化學家抓了一大碗米，從裡面挑出一粒，放在你手心。「就這樣。然後我們要用這一點點，猜出它長什麼樣子。」\n\n他們猜了，猜錯一個接點，再自己合成一份來比，把它改對。是兩個色胺酸，手牽著手。\n\n「所以，」你問，「就是它？」',
      `Another laboratory, up north, has found a peak as well. They call it E. Here it is called 97.\n\n"Is yours the scarier one, or ours?" The two ends of the line argue for a while and then decide to post each other their samples.\n\nVery probably the same thing, with two names.\n\nHow much is one part in ten thousand? The chemist fills a large bowl with rice, picks out one grain and puts it in your palm. "That. And from that we have to guess what it looks like."\n\nThey guess. They get one join wrong, make some themselves to compare, and put it right. It is two tryptophans, holding hands.\n\n"So," you ask, "is that the one?"`,
      '北のほうの別の研究室でも、ピークが見つかっていました。向こうの呼び名はE、こちらでは97。\n\n「そちらのほうが怖いか、うちのほうが怖いか」。電話の両側でひとしきり言い合ったあと、互いの検体を送ることにしました。\n\nおそらく同じもの。名前が二つあっただけです。\n\n一万分の一とは、どのくらいか。化学者は大きな丼いっぱいの米から一粒をつまみ、あなたの手のひらにのせました。「これだけ。ここから、どんな形か当てなきゃならない」\n\n当てにいって、つなぎ目を一か所間違え、自分たちで合成したものと比べて直します。二つのトリプトファンが、手をつないだ形でした。\n\n「それで」とあなたは尋ねます。「犯人は、これですか」'),
    go('d.marker', T('看看手心裡的米', 'Look at the grain in your palm', '手のひらの米粒を見る')), { mood: 'hope', at: ATLANTA }),
    'd.marker': deduce('single', T('這個峰在病例的十二個批號裡出現九次，在對照的十一個批號裡也出現三次。最誠實的說法是？', 'The peak was present in nine of twelve lots used by patients, and in three of eleven used by controls. What is the most honest way to put it?', 'このピークは、患者のロット十二のうち九つ、対照のロット十一のうち三つにもありました。最も正直な言い方はどれでしょうか。'), [
      ['marker', '它可能是兇手，也可能只是跟兇手一起出現的腳印', 'It may be the culprit, or only a footprint left by whatever is', '犯人かもしれないし、犯人と一緒に現れる足跡にすぎないかもしれない'],
      ['proved', '已經證明它就是病因', 'It has been proved to be the cause', 'これが原因だと証明された'],
      ['useless', '不是百分之百，所以沒有用', 'It is not a perfect match, so it is useless', '完全に一致しないのだから、役に立たない'],
    ], 'marker', T(
      '當年的報告就是這樣寫的：致病物質，或是某個還沒找到的東西的標記。後來又找到好幾種雜質，動物實驗也只重現了一部分。\n\n直到今天，還沒有人能完整說出它怎麼讓人生病。「我們知道是哪裡來的，不知道是怎麼做到的。」這句話不漂亮，可是站得住。',
      'That is what the report said at the time: the cause, or a marker for something not yet found. Later several more impurities were linked with the illness, and animal experiments reproduced only part of it.\n\nTo this day nobody can say in full how it made people ill. "We know where it came from. We do not know how it did it." It is not an elegant sentence, but it stands up.',
      '当時の報告も、まさにそう書いています。原因物質か、まだ見つかっていない何かの目印か。その後、関連する不純物がさらにいくつか見つかり、動物実験で再現できたのも一部だけでした。\n\n今日に至るまで、どうやって人を病気にしたのかを、すべて説明できた人はいません。「どこから来たかは分かる。どうやったかは分からない」。美しくはありませんが、崩れない言葉です。'), 'n.clinic'),
    'n.clinic': scene(T(
      '南方的一座小城。一位精神科醫師很相信色胺酸，開給了好幾百位病人。\n\n對調查來說，這是很少見的機會：吃的人全在一本名冊裡，病的、沒病的都有。你們一位一位訪談，問到四百一十八位。\n\n對醫師來說，這是另外一回事。\n\n最後一天，診所關燈以後，對方還坐在那裡，名冊攤開著。「我是為了讓他們少吃一點藥。」停了很久。「這個是天然的，我跟每一個人都這樣說。」\n\n你不知道該把手放在哪裡。',
      `A small city in the South. A psychiatrist who believed in tryptophan gave it to hundreds of patients.\n\nFor an investigation this is a rare chance. Everybody who took it is in one register, the ill and the well alike. You interview them one by one and reach 418.\n\nFor the doctor it is something else.\n\nOn the last day the lights in the clinic have been turned off and the doctor is still sitting there, with the register open. "I wanted them to need fewer drugs." A long silence. "It is natural. I said that to every one of them."\n\nYou do not know where to put your hands.`,
      '南部の小さな町。ある精神科医がトリプトファンを信じ、何百人もの患者に勧めていました。\n\n調査にとっては、めったにない機会です。飲んだ人が一冊の名簿に全員いる。病気になった人も、ならなかった人も。一人ずつ話を聞き、四百十八人になりました。\n\n医師にとっては、まったく別の話です。\n\n最後の日、診療所の明かりが消えたあとも、医師は名簿を開いたまま座っていました。「薬を減らしてあげたかったんです」。長い沈黙。「これは天然のものですからと、一人ひとりにそう言いました」\n\nあなたは、手をどこに置けばいいのか分かりません。'),
    [
      pick('sit', 'd.count', T('陪對方坐著，然後說：「因為您有名冊，我們才找得到他們每一位。」', 'Sit down too, and after a while say: "Because you kept a register, we could find every one of them."', '隣に座り、しばらくして言う。「名簿をつけてくださっていたから、皆さんを見つけられたんです」'), { add: { voice: 1, proof: 1 } }),
      pick('blame', 'd.count', T('「您當初應該多問一句的。」', '"You ought to have asked one more question at the time."', '「あのとき、もう一言聞くべきでしたね」'), { add: { voice: -1 } }),
      pick('leave', 'd.count', T('說聲謝謝，把資料收進袋子', 'Say thank you and put the papers in your bag', 'お礼を言って、資料をかばんにしまう')),
    ], { mood: 'elegy', show: ['x.cohort'], at: CAROLINA }),
    'd.count': deduce('single', T('看這本名冊：符合全國通報定義的有四十七人，另外六十八人病了，但條件不完全符合。這告訴我們什麼？', 'Look at the register. Forty-seven people meet the national reporting definition. Another sixty-eight are ill but do not quite meet it. What does this tell us?', '名簿を見てください。全国の報告基準を満たすのは四十七人。ほかに六十八人が、具合は悪いものの基準を完全には満たしません。何が分かるでしょうか。'), [
      ['fake', '那六十八人是心理作用', 'The sixty-eight are imagining it', '六十八人は気のせいである'],
      ['fewer', '全國的通報數字高估了', 'The national figure is too high', '全国の報告数は多すぎる'],
      ['under', '全國通報的一千五百多例，可能只是一部分', 'The 1,500 or so cases reported nationally may be only part of the whole', '全国で報告された千五百例余りは、一部にすぎないかもしれない'],
    ], 'under', T(
      '通報用的定義故意訂得嚴，才不會把別的病算進來。代價是，有些人明明病了，卻不在數字裡。\n\n尺是用來量疫情的，不是用來決定誰在痛。這句話，你後來跟很多人說過。',
      'The reporting definition was made strict on purpose, to keep other illnesses out. The price is that some people are plainly ill and are not in the figure.\n\nThe ruler is for measuring the outbreak. It is not for deciding who is in pain. You have said that to a good many people since.',
      '報告用の定義は、ほかの病気が混じらないよう、わざと厳しくしてあります。その代わり、明らかに具合が悪いのに数字に入らない人が出ます。\n\n物差しは流行を測るためのもので、誰が痛いのかを決めるためのものではありません。この言葉を、あなたはその後、何人もの人に伝えてきました。'), 'n.hearing'),
    /* ---------- Act IV: what the label says ---------- */
    'n.hearing': scene(T(
      '1991 年 7 月，國會聽證會。三位病人到場，兩位坐輪椅，一位拄著柺杖。\n\n「政府早就知道有疑慮，」其中一位說，「動作太少，也太晚。」\n\n走廊上，有人舉著牌子：把我的維他命還給我。一位先生攔住你，很有禮貌：「我失眠二十年。只有那個有用。你們什麼時候還我？」\n\n業者的人也在，手上拿著厚厚的資料：別家的產品從來沒有出過事。\n\n主管要進去作證了。還有一分鐘。「給我一張紙就好，」對方說，「寫最重要的。」',
      `July 1991, a hearing in Congress. Three patients have come. Two are in wheelchairs, and one walks with a stick.\n\n"The government knew there were doubts," one of them says. "It did too little, and it did it too late."\n\nIn the corridor somebody holds up a sign: GIVE ME BACK MY VITAMINS. A man stops you, very courteously. "I have not slept for twenty years. That was the only thing that worked. When may I have it back?"\n\nThe trade is there too, with a thick folder. Other makers' products, it says, have never harmed anyone.\n\nYour supervisor is about to go in and testify. There is one minute left. "Give me one sheet of paper," comes the request. "Only what matters most."`,
      '1991年7月、議会の公聴会。患者が三人来ています。二人は車椅子、一人は杖をついています。\n\n「政府は前から疑問があると知っていました」と一人が言います。「対応は少なすぎたし、遅すぎました」\n\n廊下では、誰かが看板を掲げています。「私のビタミンを返せ」。一人の男性が、とても丁寧に呼び止めました。「二十年、眠れないんです。効いたのはあれだけでした。いつ返してもらえますか」\n\n業界の人も、分厚い資料を抱えて来ています。他社の製品では一度も問題が起きていない、と。\n\n上司がまもなく証言に立ちます。残り一分。「紙を一枚くれ」と言われました。「いちばん大事なことだけ書いて」'),
    [
      pick('honest', 'n.letter', T('三行：我們知道什麼、還不知道什麼、在知道以前該怎麼保護人', 'Three lines: what we know, what we do not know, and how to protect people until we do', '三行で。分かっていること、まだ分からないこと、分かるまでどう人を守るか'), { add: { voice: 2, proof: 1 } }),
      pick('strong', 'n.letter', T('一行：「凶手是基因改造的細菌，證據確鑿。」', 'One line: "The culprit is a genetically modified bacterium. The evidence is conclusive."', '一行で。「犯人は遺伝子組み換え細菌。証拠は決定的」'), { add: { voice: -1, proof: -1 } }),
      pick('numbers', 'n.letter', T('把全部統計表縮印成一張，字很小', 'Every statistical table, reduced to fit on one sheet, in very small print', '統計表を全部縮小して一枚に。字はとても小さい'), { add: { proof: 1 } }),
    ], { mood: 'crisis', show: ['x.count'], at: CAPITOL }),
    'n.letter': scene(T(
      '超過一千五百人通報，至少三十七人過世。\n\n停吃以後，很多人慢慢好轉，也有人沒有。神經的傷，兩年後大多還在。\n\n1994 年，美國通過新的法律。維他命和補充劑，上市前不必先經政府核准，安全由業者負責。有人說這是自由，有人說這是下一次的開頭。你兩邊的話都聽過，也都記得他們的臉。\n\n幾年後你要回台灣那天，收到一張卡片。是那位七月就病了的人。\n\n「我還是會痛。可是上星期，我戴太陽眼鏡出門了。整整一個下午。」',
      `More than 1,500 people were reported ill. At least thirty-seven died.\n\nAfter they stopped taking it many slowly improved, and some did not. Where nerves were damaged, most of the damage was still there two years later.\n\nIn 1994 the United States passed a new law. Vitamins and supplements need no approval from the government before they are sold, and safety is the maker's responsibility. Some people call it freedom. Some call it the beginning of the next time. You have listened to both, and you remember their faces.\n\nSome years later, on the day you leave for Taiwan, a card arrives. It is from the woman who had been ill since that July.\n\n"It still hurts. But last week I went out in my sunglasses. For a whole afternoon."`,
      '報告された患者は千五百人以上。少なくとも三十七人が亡くなりました。\n\n飲むのをやめたあと、多くの人は少しずつよくなり、そうでない人もいました。神経の傷は、二年たってもほとんど残っていました。\n\n1994年、米国で新しい法律ができます。ビタミン剤やサプリメントは、売る前に政府の承認は要らず、安全の責任は業者にある。自由だと言う人も、次の始まりだと言う人もいます。あなたは両方の話を聞き、どの顔も覚えています。\n\n数年後、台湾へ帰る日、カードが一枚届きました。あの7月から病んでいた人からです。\n\n「まだ痛みます。でも先週、サングラスをかけて出かけました。午後いっぱい、ずっと」'),
    go('n.tainan', T('很多年以後', 'Many years later', '長い年月のあと')), { mood: 'elegy', at: SANTA_FE }),
    'n.tainan': scene(T(
      '2024 年 3 月底，台南。你快退休了，在衛生局，抽屜裡還留著一把量報表的尺。\n\n日本有一家公司，正在回收紅麴保健食品，有人吃了以後腎臟出問題。食藥署查到，國內有兩家業者進口過同一家的原料。\n\n年輕的同事拿著手機衝進來，便當都還沒蓋上：「那邊說，有問題的批次，層析圖上多了一個不該有的峰！」\n\n你放下筷子。\n\n「怎麼了？」同事問。\n\n「沒事，」你說，「這個峰，我好像認識它阿公。」電話響了：「我們家的牌子不是那一牌，可以吃吧？」',
      `Late March 2024, Tainan. You are close to retirement, at the city health bureau, and in your drawer there is still a ruler for reading printouts.\n\nA company in Japan is recalling red yeast rice supplements. People who took them have developed kidney trouble. Taiwan's FDA has found two firms here that imported raw material from the same maker.\n\nA young colleague rushes in with a mobile in one hand and an open lunch box in the other. "They say the bad lots have a peak on the chromatogram that should not be there!"\n\nYou put down your chopsticks.\n\n"What is it?"\n\n"Nothing," you say. "I think I knew that peak's grandfather." The telephone rings: "Ours is a different brand, so it is safe to take, isn't it?"`,
      '2024年3月末、台南。定年も近いあなたは衛生局にいて、引き出しには今も、一覧表を読むための定規が入っています。\n\n日本のある会社が、紅麹のサプリメントを回収しています。飲んだ人に腎臓の障害が出たのです。台湾の食薬署は、同じ会社の原料を輸入した国内業者を二社確認しました。\n\n若い同僚が、スマホを片手に、蓋の開いた弁当を持ったまま駆け込んできました。「問題のロット、クロマトグラムに、あるはずのないピークが一本あったそうです！」\n\nあなたは箸を置きます。\n\n「どうしたんですか」\n\n「いや」とあなた。「そのピークの、おじいさんを知っている気がしてね」。電話が鳴りました。「うちのは別の銘柄だから、飲んでも大丈夫ですよね」'),
    [
      pick('raw', 'n.cabinet', T('「先別看牌子。請對一下公告的產品，吃了不舒服就停用，帶著瓶子去看醫師。」再請同事去追原料批號', '"Never mind the brand. Please check the official list. If you feel unwell, stop, and take the bottle with you to a doctor." Then send your colleague after the raw material lot numbers', '「銘柄だけでは分かりません。公表された製品一覧を確かめて、具合が悪ければやめて、瓶を持って受診してください」。同僚には、原料のロット番号を追ってもらう'), { add: { proof: 1, voice: 1 } }),
      pick('brand', 'n.cabinet', T('「不是那一牌就沒關係。」', '"If it is not that brand you are all right."', '「その銘柄でなければ大丈夫です」'), { add: { proof: -1, voice: -1 } }),
      pick('all', 'n.cabinet', T('「保健食品都不要吃，全部丟掉。」', '"Do not take any supplements at all. Throw everything away."', '「サプリは全部やめて、全部捨ててください」'), { add: { voice: -1 } }),
    ], { mood: 'tension', show: ['x.echo'], at: TAINAN }),
    'n.cabinet': scene(T(
      '那天晚上，你去看你媽。她九十歲，眼睛不好，耳朵很好，收音機開得很大聲。主持人正在唱歌，唱完要賣東西。\n\n「媽，妳現在有在吃什麼藥？」\n\n「沒有啊，」她說，「就血壓的。」\n\n廚房的櫃子開了一條縫。你看到至少七個瓶子，有一瓶上面印著微笑的老奶奶。\n\n她順著你的眼睛看過去，很快把門推上。「那個不是藥。」',
      `That evening you go and see your mother. She is ninety. Her eyes are poor and her ears are excellent, and the radio is very loud. The presenter is singing. When the song is over there will be something for sale.\n\n"Mum, what medicine are you taking these days?"\n\n"None," she says. "Only the one for blood pressure."\n\nThe kitchen cabinet is open a crack. You can see at least seven bottles. One has a smiling grandmother on it.\n\nShe follows your eyes and quickly pushes the door shut. "That is not medicine."`,
      'その晩、母を訪ねました。九十歳。目は弱くなりましたが耳は達者で、ラジオは大音量です。司会者が歌っています。歌が終われば、何かを売り始めます。\n\n「お母さん、今どんな薬を飲んでる？」\n\n「飲んでないよ」と母。「血圧のだけ」\n\n台所の棚が、少し開いていました。瓶が少なくとも七本。一本には、ほほえむおばあさんの絵があります。\n\n母はあなたの視線をたどり、すばやく扉を閉めました。「あれは薬じゃないから」'),
    [
      pick('else', 'n.gate', T('坐下來，把收音機轉小聲一點：「還有別的嗎？我陪妳一瓶一瓶看。」', 'Sit down and turn the radio low. "Anything else? Let us look at them together, one by one."', '座って、ラジオの音を少し下げる。「ほかには？　一本ずつ、一緒に見ようか」'), { add: { ask: 1, voice: 1 } }),
      pick('nod', 'n.gate', T('不說破，只問：「那我幫妳把櫃子整理一下？」', 'Say nothing about it, and only ask: "Shall I tidy the cabinet for you?"', '何も言わず、「棚、片づけてあげようか」とだけ聞く')),
      pick('scold', 'e.drawer', T('「妳怎麼又亂吃！」當場全部倒進垃圾袋', '"You have been taking rubbish again!" Sweep the lot into a bin bag', '「また変なものを飲んで！」。その場で全部ごみ袋に放り込む')),
    ], { mood: 'calm', at: TAINAN }),
    'n.gate': scene(T(
      '收音機還在唱。你把藥櫃的門打開，燈光照進去，瓶子一排一排，像很久以前那面牆。\n\n每一瓶都寫得很好聽。天然。純正。老字號。\n\n你媽把老花眼鏡遞給你。',
      'The radio sings on. You open the cabinet door and the light falls in. The bottles stand in rows, like a wall you knew long ago.\n\nEvery one of them reads beautifully. Natural. Pure. Established for generations.\n\nYour mother hands you her reading glasses.',
      'ラジオはまだ歌っています。棚の扉を開けると、明かりが差し込みました。瓶が並んでいます。ずっと昔の、あの壁のように。\n\nどれも、いいことばかり書いてあります。天然。純正。老舗。\n\n母が、老眼鏡を渡してくれました。'),
    [
      pick('else', 'e.else', SHUT, { requires: [gte('proof', 9), gte('voice', 6), gte('ask', 4)] }),
      pick('known', 'e.known', SHUT, { requires: [gte('proof', 9), gte('voice', 6), lt('ask', 4)] }),
      pick('label', 'e.label', SHUT, { requires: [gte('proof', 9), lt('voice', 6)] }),
      pick('soft', 'e.maybe', SHUT, { requires: [lt('proof', 9), gte('voice', 6)] }),
      pick('dim', 'e.label', SHUT, { requires: [lt('proof', 9), lt('voice', 6)] }),
    ], { mood: 'calm', at: TAINAN }),
    /* ---------- Endings ---------- */
    'e.else': ending('e.else', 'triumphant', T('還有別的嗎？', 'Anything Else?', 'ほかには？'), T(
      '你們看到第五瓶的時候，她自己說了：「還有一種，放在房間。隔壁鄰居給的，吃了膝蓋比較不痛。」停一下，「可是最近腳有點腫。」\n\n你沒有罵人。你把瓶子裝進夾鏈袋，寫上名字和日期，明天陪她帶去看醫師。\n\n三十五年前，有位醫師在病床邊多坐了一會兒，才聽到那句話。問一位病人，問一張標籤，問一條斷掉的線，問一片平坦的圖，再問自己的媽媽。你這輩子的工作，說起來就是這一句。\n\n「還有別的嗎？」你問。\n\n她想了想，從圍裙口袋摸出一顆糖：「這個給你。這個真的沒有副作用。」',
      `You are on the fifth bottle when she says it herself. "There is another one, in the bedroom. From the lady next door. It helps my knees." A pause. "But my feet have been a bit swollen lately."\n\nYou do not scold her. You put the bottle in a plastic bag and write on it her name and the date. Tomorrow you will take it, and her, to the doctor.\n\nThirty-five years ago a doctor sat a little longer by a bed, and only then was told. You have asked it of a patient, of a label, of a trail that broke off, of a flat line on a chart, and now of your own mother. When you come to think of it, that one sentence has been your working life.\n\n"Anything else?" you ask.\n\nShe thinks, feels in her apron pocket and brings out a sweet. "This is for you. This one really has no side effects."`,
      '五本目を見ているとき、母が自分から言いました。「もう一つ、部屋にあるの。お隣がくれたのよ、膝が楽になるって」。少し黙って、「でも最近、足がちょっとむくんでね」\n\nあなたは叱りません。瓶を袋に入れ、名前と日付を書きます。明日、一緒に病院へ持っていきます。\n\n三十五年前、ある医師がベッドのそばに少しだけ長く座り、それでようやく、あの一言を聞けたのです。患者に尋ね、ラベルに尋ね、途切れた線に尋ね、平らな図に尋ね、そして今、自分の母に尋ねました。思えばあなたの仕事は、ずっとこの一言でした。\n\n「ほかには？」\n\n母は少し考え、エプロンのポケットから飴を一つ出しました。「これ、あげる。これは本当に副作用なし」'), [fx('clusterDetectionDays', -4), fx('trust', 5)]),
    'e.known': ending('e.known', 'triumphant', T('十八天', 'Eighteen Days', '十八日間'), T(
      '你們沒有等到全部弄懂，就把瓶子從架上拿了下來。然後花了很多年，老老實實地說：這一段知道，那一段還不知道。\n\n回收以後，新的病人一下子少了。那些沒有發生的事，不會有人寄卡片來謝你。\n\n年輕的同事後來問，如果當年弄錯了呢？\n\n「那就道歉，把東西放回架上，」你說，「東西放得回去。」\n\n你把藥櫃關上。你媽在旁邊問：「所以可以吃嗎？」你說明天陪她問醫師。到了半夜，你才想到，有一句話忘了問。',
      `You did not wait to understand everything before you took the bottles off the shelf. Then you spent years saying honestly: this part we know, that part we do not.\n\nAfter the recall new patients quickly became few. Nobody sends a card to thank you for what did not happen.\n\nLater your young colleague asks: and if you had been wrong?\n\n"Then you apologise and put it back on the shelf," you say. "That can be put back."\n\nYou close the cabinet. "So may I take them?" asks your mother. You say you will go with her to ask the doctor tomorrow. In the middle of the night it comes to you that there was one thing you forgot to ask.`,
      'すべてが分かるのを待たずに、瓶を棚から下ろしました。それから何年もかけて、正直に言い続けました。ここまでは分かる、ここからは分からない、と。\n\n回収のあと、新しい患者はぐっと減りました。起こらなかったことに、お礼のカードは届きません。\n\n若い同僚が、あとで尋ねます。もし間違っていたら？\n\n「謝って、棚に戻す」とあなた。「品物は、戻せるからね」\n\n棚の扉を閉めます。「じゃあ飲んでいいの？」と母。明日一緒に先生に聞こう、と答えました。夜中になって、一つ聞き忘れたことに気づきます。'), [fx('clusterDetectionDays', -4), fx('trust', 5)]),
    'e.label': ending('e.label', 'bittersweet', T('標籤上沒有寫', 'Not on the Label', 'ラベルには書いていない'), T(
      '工廠找到了，東西下架了，論文也發表了。該做的事，最後都有人做完。\n\n只是有些話說得太滿，有些話說得太晚。後來有人到處說，凶手是基因改造，證據確鑿；也有人說，根本是政府要搶走大家的維他命。兩邊都引用過你們說的話。\n\n「電台說這個很好，」你媽指著一瓶，「你們說不好。到底要聽誰的？」\n\n你張開嘴，又閉上。這一題，你們三十五年前就該說清楚的。\n\n收音機唱完歌了。主持人的聲音，又溫暖，又確定。',
      `The factory was found, the shelves were cleared and the papers were published. Somebody did everything that had to be done, in the end.\n\nBut some things were said with too much certainty, and some were said too late. Afterwards there were people who told everyone it was genetic engineering, case closed, and people who told everyone the government was after their vitamins. Both of them quoted you.\n\n"The radio says this one is good." Your mother points to a bottle. "You people say it is bad. Whom am I to believe?"\n\nYou open your mouth and shut it again. That is something you should have made clear thirty-five years ago.\n\nThe song is over. The voice on the radio is warm, and very sure.`,
      '工場は見つかり、棚は空になり、論文も出ました。やるべきことは、最後には誰かがやり遂げました。\n\nただ、言い切りすぎた言葉があり、遅すぎた言葉がありました。その後、犯人は遺伝子組み換えで決まりだと触れ回る人も、政府がビタミンを取り上げようとしたのだと言う人も現れました。どちらも、あなたたちの言葉を引用していました。\n\n「ラジオは、これがいいって言うのよ」。母が一本を指さします。「あなたたちは、だめだって言う。どっちを信じればいいの」\n\n口を開きかけて、閉じました。三十五年前に、きちんと伝えておくべきことでした。\n\nラジオの歌が終わりました。司会者の声は温かく、そして自信たっぷりです。'), [fx('clusterDetectionDays', -2), fx('trust', -2)]),
    'e.maybe': ending('e.maybe', 'pyrrhic', T('大概是吧', 'Probably', 'たぶん'), T(
      '你們說得早，也說得誠懇，大家都聽了。\n\n可是每次有人追問「所以證據呢？」，你們拿出來的紙，總是少一頁。有些批號沒抄到，有些話是問的人先說出口的。補上那幾頁的，是別的州、別的實驗室。\n\n這一次，你們猜對了。你知道，猜對跟知道，是兩件事。\n\n你媽拿起一瓶：「這個有沒有問題？」\n\n「大概沒有吧。」你說。她看你一眼，把瓶子放下，改拿起電話，打給區公所，再打給藥師。她比你還會追。',
      `You spoke early and you spoke honestly, and people listened.\n\nBut whenever somebody pressed you, "and the evidence?", the papers you brought out were always a page short. Some lot numbers had never been copied down. Some answers had been put into people's mouths. It was other states and other laboratories that filled in the missing pages.\n\nThis time you guessed right. Guessing right and knowing are two different things, and you know that.\n\nYour mother holds up a bottle. "Is this one all right?"\n\n"Probably," you say. She gives you a look, puts it down, and picks up the telephone instead. First the district office, then the pharmacist. She is better at following a trail than you are.`,
      '早く、誠実に伝えました。人々も聞いてくれました。\n\nけれど「それで、証拠は？」と詰め寄られるたび、差し出す紙はいつも一枚足りません。書き写していないロット番号。聞く側が先に言ってしまった答え。足りないページを埋めてくれたのは、ほかの州と、ほかの研究室でした。\n\n今回は、当たりました。当てることと知っていることは違う。それは、あなたがいちばんよく分かっています。\n\n母が瓶を一本持ち上げます。「これは大丈夫？」\n\n「たぶんね」。母はあなたをちらりと見て瓶を置き、代わりに電話を取りました。まず区役所、次に薬剤師さん。追跡なら、母のほうが上手です。'), [fx('clusterDetectionDays', -1), fx('trust', 1)]),
    'e.waiting': ending('e.waiting', 'catastrophic', T('等機轉清楚', 'Until the Mechanism Is Clear', '仕組みが分かるまで'), T(
      '你們決定等。這個決定很科學，會議紀錄寫得很漂亮。\n\n每天早上，各州照樣打電話報數字。一天比一天多。架上的瓶子照樣賣，印著山的，印著月亮的。\n\n後來有人問你，到底要等多久，機轉才會清楚？\n\n你後來知道答案了。三十幾年過去，它到今天，還是沒有完全清楚。\n\n你還記得那位七月就病了的人，在電話裡說：「你是第一個自己打來的。」\n\n你一直沒有再打過去。你不知道要說什麼。',
      `You decided to wait. It was a very scientific decision, and the minutes read beautifully.\n\nEvery morning the states went on telephoning in their numbers, and every morning there were more. The bottles went on selling, the one with the mountain and the one with the moon.\n\nLater somebody asked you how long it would have taken for the mechanism to become clear.\n\nYou know the answer now. More than thirty years have gone by, and it is still not entirely clear today.\n\nYou remember the woman who had been ill since July, and what she said: "You are the first one who ever called me."\n\nYou never rang her again. You did not know what to say.`,
      '待つことに決めました。とても科学的な判断で、議事録も見事な出来でした。\n\n毎朝、各州はいつもどおり電話で人数を知らせてきます。日ごとに増えていきます。山の絵の瓶も、月の絵の瓶も、いつもどおり売れていきます。\n\nのちに、誰かに聞かれました。仕組みがはっきりするまで、いったい何年かかるのかと。\n\n今のあなたは答えを知っています。三十年以上たった今日も、まだ完全には分かっていません。\n\n7月から病んでいた人が電話で言った言葉を、覚えています。「そちらからかけてきてくれたのは、あなたが初めてです」\n\nあれきり、電話はしていません。何と言えばいいのか、分からないのです。'), [fx('clusterDetectionDays', 5), fx('trust', -6)]),
    'e.brands': ending('e.brands', 'grim', T('沒有共同來源', 'No Common Source', '共通の出どころはない'), T(
      '報告寫好了：近兩百種品牌，不同的進口商，不同的製錠廠。未發現共同來源。\n\n每一個字都是對的。\n\n幾個月後，別州的人打電話來，問你們有沒有查過原料是誰做的。房間裡安靜了一下。沒有。單子到進口商就沒有了，所以你們也停了。\n\n那張畫滿叉的紙，你一直留著。現在看，最上面有一大塊空白，剛好可以再畫一個方框。\n\n你帶新人的時候，會把它攤開，問他們：「少了什麼？」每一年，都有人一眼就看出來。',
      `The report is finished. Nearly two hundred brands. Different importers, different tablet makers. No common source was found.\n\nEvery word of it is correct.\n\nSome months later somebody rings from another state and asks whether you ever looked into who made the powder. The room goes quiet. No. The paperwork stopped at the importers, and so did you.\n\nYou have kept that sheet full of crosses. When you look at it now there is a wide blank space at the top, just big enough for one more box.\n\nWhen you train new people you spread it out and ask them: "What is missing?" Every year there is one who sees it at a glance.`,
      '報告書ができました。二百近い銘柄。異なる輸入業者、異なる錠剤メーカー。共通の出どころは認められない。\n\n一字一句、間違っていません。\n\n数か月後、別の州から電話がありました。原料を誰が作ったか、調べましたか、と。部屋が静まり返ります。調べていません。伝票が輸入業者で終わっていたので、あなたたちもそこで終わったのです。\n\nばつ印だらけの紙は、今も取ってあります。見返すと、いちばん上に大きな余白があります。四角をもう一つ描くのに、ちょうどいい広さです。\n\n新人が来ると、それを広げて尋ねます。「何が足りない？」。毎年、一目で気づく人がいます。'), [fx('clusterDetectionDays', 3), fx('trust', -2)]),
    'e.drawer': ending('e.drawer', 'bittersweet', T('不敢跟你說', 'She Did Not Like to Say', '言い出せなかったこと'), T(
      '七個瓶子，全部進了垃圾袋。你做得很快，像在清查現場。\n\n你媽坐在那裡看，沒有說話。收音機還在唱。\n\n過了一個月，你去拿她的棉被，抽屜最裡面，有一個用手帕包起來的小瓶子。\n\n「本來想跟你說，」她小聲講，「怕你又生氣。」\n\n你想起三十五年前，那位女士對醫師說：那不是藥，是天然的。大家都以為是她忘了說。也許，只是沒有人讓她覺得可以說。\n\n你把手帕摺好，坐下來。「媽，」你說，「我們重來一次。」',
      `Seven bottles, all in the bin bag. You work fast, as if it were an inspection.\n\nYour mother sits and watches and says nothing. The radio sings on.\n\nA month later you go to fetch her quilt, and at the very back of the drawer is a small bottle wrapped in a handkerchief.\n\n"I meant to tell you," she says, very low. "I was afraid you would be angry again."\n\nYou think of a woman thirty-five years ago who told her doctor: it is not medicine, it is natural. Everyone supposed she had forgotten to mention it. Perhaps nobody had made her feel that she could.\n\nYou fold the handkerchief and sit down. "Mum," you say, "let us start again."`,
      '瓶は七本とも、ごみ袋へ。立ち入り検査のような手際のよさでした。\n\n母は座ったまま、黙って見ていました。ラジオはまだ歌っています。\n\nひと月後、布団を取りに行くと、引き出しのいちばん奥に、ハンカチでくるんだ小瓶がありました。\n\n「言おうと思ってたのよ」と母が小さな声で言います。「また怒られると思って」\n\n三十五年前、医師に「薬じゃないんです、天然のもので」と言った女性を思い出します。言い忘れたのだと、皆が思っていました。言ってもいいと思わせてくれる人が、いなかっただけなのかもしれません。\n\nハンカチをたたみ、座り直しました。「お母さん。もう一回、最初からやらせて」'), [fx('clusterDetectionDays', -1), fx('trust', -3)]),
  },
  exhibits: {
    'x.call': table(T('電話旁的便條', 'Notes by the telephone', '電話の横のメモ'),
      [T('項目', 'Item', '項目'), T('三位病人', 'Three patients', '三人の患者'), T('正常', 'Normal', '正常')],
      [[T('年齡', 'Age', '年齢'), T('37–44 歲', '37 to 44', '37〜44歳'), '-'],
        [T('嗜酸性白血球（每微升）', 'Eosinophils (per microlitre)', '好酸球（1マイクロリットルあたり）'), T('超過 8,000', 'Over 8,000', '8,000超'), '50–350'],
        [T('肌肉痛', 'Muscle pain', '筋肉痛'), T('無法正常生活', 'Cannot live normally', '普通に生活できない'), T('無', 'None', 'なし')],
        [T('其他檢查', 'Other tests', 'その他の検査'), T('找不到原因', 'No cause found', '原因不明'), '-'],
        [T('處方藥', 'Prescriptions', '処方薬'), T('沒有特別的', 'Nothing of note', '特になし'), '-']]),
    'x.labs': table(T('從九家檢驗室找人', 'Searching nine laboratories', '九つの検査室から探す'),
      [T('步驟', 'Step', '手順'), T('做法', 'What was done', 'やり方')],
      [[T('一、在哪裡找', 'One: where', '一、どこで'), T('阿布奎基、聖塔菲、洛斯阿拉莫斯的九家檢驗室', 'Nine laboratories in Albuquerque, Santa Fe and Los Alamos', 'アルバカーキ、サンタフェ、ロスアラモスの九つの検査室')],
        [T('二、多久', 'Two: how far back', '二、いつから'), T('5 月 1 日到 11 月 11 日', '1 May to 11 November', '5月1日〜11月11日')],
        [T('三、條件', 'Three: the filter', '三、条件'), T('嗜酸性白血球 2,000 以上，沒有已知病因', 'Eosinophils of 2,000 or more, with no known cause', '好酸球2,000以上、既知の原因なし')],
        [T('四、然後', 'Four: then', '四、それから'), T('才去問：痛不痛？吃過什麼？', 'Only now ask: any pain? What have you taken?', 'ここで初めて尋ねる。痛みは？　何を飲みましたか？')]],
      T('病人是用血球數找出來的，不是因為誰先懷疑了色胺酸。到 11 月 13 日有 30 名可能病例，15 人住院。', 'These patients were found by their blood counts, not because anyone already suspected tryptophan. By 13 November there were 30 possible cases, 15 of them in hospital.', '患者は血球数で見つかったのであり、誰かが先にトリプトファンを疑ったからではない。11月13日までに可能性のある症例は30人、うち15人が入院。')),
    'x.study': table(T('兩個州，各做各的', 'Two states, two separate studies', '二つの州、別々の調査'),
      [T('吃過 L-色胺酸', 'Had taken L-tryptophan', 'L-トリプトファンを飲んだ'), T('病人', 'Patients', '患者'), T('沒生病的人', 'People who were well', '病気でない人')],
      [[T('新墨西哥州', 'New Mexico', 'ニューメキシコ州'), '12 / 12', '2 / 24'], [T('明尼蘇達州', 'Minnesota', 'ミネソタ州'), '12 / 12', '0 / 12']],
      T('新墨西哥州另外比較了 32 種因素，都沒有顯著差異。', 'New Mexico also compared 32 other factors. None differed significantly.', 'ニューメキシコ州はほかに32の要因も比べたが、有意な差はなかった。')),
    'x.define': timeline(T('替一種病取名字', 'Giving an illness a name', '病気に名前をつける'), [
      [T('10 月 30 日', '30 October', '10月30日'), T('州衛生單位接到三名病人的通報', 'The state health office is told of three patients', '州の衛生部門に三人の患者の報告')],
      [T('11 月 11 日', '11 November', '11月11日'), T('FDA 建議民眾停止服用', 'The FDA advises people to stop taking it', 'FDAが服用の中止を勧告')],
      [T('11 月 17 日', '17 November', '11月17日'), T('CDC 公布命名與病例定義；FDA 宣布全國回收', 'CDC publishes a name and a case definition. The FDA announces a national recall', 'CDCが名称と症例定義を公表。FDAが全国での回収を発表')],
      [T('11 月 24 日', '24 November', '11月24日'), T('定義簡化，不再要求旋毛蟲檢驗', 'The definition is simplified. A test for trichinosis is no longer required', '定義を簡素化。旋毛虫の検査は不要に')],
      [T('1990 年 3 月 22 日', '22 March 1990', '1990年3月22日'), T('回收擴大到幾乎所有劑量；嬰兒配方、靜脈營養等例外', 'The recall is widened to almost every dose. Infant formula, intravenous feeding and a few others are exempt', '回収をほぼすべての用量に拡大。乳児用調製乳や静脈栄養などは例外')],
    ]),
    'x.states': table(T('兩張不一樣的傳真', 'Two faxes that disagree', '食い違う二枚のファクス'),
      [T('發現', 'Finding', '分かったこと'), T('病人', 'Patients', '患者'), T('吃了沒事的人', 'Took it, stayed well', '飲んでも平気だった人')],
      [[T('明尼蘇達：同一家製錠廠', 'Minnesota: one tablet maker', 'ミネソタ：同じ錠剤メーカー'), '20 / 30 (67%)', '8 / 36 (22%)'],
        [T('奧勒岡：同一批 4,500 瓶（電話調查的對照）', 'Oregon: one lot of 4,500 bottles (telephone controls)', 'オレゴン：同じロット4,500本（電話調査の対照）'), '14 / 29 (48%)', '2 / 32 (6%)'],
        [T('奧勒岡：同一批（主動聯絡的對照）', 'Oregon: the same lot (volunteer controls)', 'オレゴン：同じロット（自ら連絡してきた対照）'), '14 / 29 (48%)', '2 / 24 (8%)']]),
    'x.chain': links(T('劃滿叉的那張紙（示意）', 'The sheet full of crosses (illustrative)', 'ばつ印だらけの紙（例示）'), [
      ['a', 'case', T('病人甲的瓶子', "Patient A's bottle", '患者Aの瓶')], ['b', 'case', T('病人乙的瓶子', "Patient B's bottle", '患者Bの瓶')], ['c', 'case', T('病人丙的瓶子', "Patient C's bottle", '患者Cの瓶')],
      ['t1', 'place', T('製錠廠一', 'Tablet maker 1', '錠剤メーカー1')], ['t2', 'place', T('膠囊廠', 'Capsule filler', 'カプセル業者')], ['t3', 'place', T('製錠廠二', 'Tablet maker 2', '錠剤メーカー2')],
      ['i1', 'place', T('進口商一', 'Importer 1', '輸入業者1')], ['i2', 'place', T('進口商二', 'Importer 2', '輸入業者2')], ['i3', 'place', T('進口商三', 'Importer 3', '輸入業者3')],
    ], [['a', 't1'], ['b', 't2'], ['c', 't3'], ['t1', 'i1'], ['t2', 'i2'], ['t3', 'i3']]),
    'x.maker': table(T('再往上一層', 'One layer further up', 'もう一段、上へ'),
      [T('用的是同一家原料', 'Powder from the one maker', '同じ会社の原料'), T('病人', 'Patients', '患者'), T('吃了沒事的人', 'Took it, stayed well', '飲んでも平気だった人')],
      [[T('奧勒岡（電話調查的對照）', 'Oregon (telephone controls)', 'オレゴン（電話調査の対照）'), '45 / 46 (98%)', '3 / 10 (30%)'],
        [T('奧勒岡（主動聯絡的對照）', 'Oregon (volunteer controls)', 'オレゴン（自ら連絡してきた対照）'), '45 / 46 (98%)', '15 / 31 (48%)'],
        [T('明尼蘇達', 'Minnesota', 'ミネソタ'), '29 / 30 (97%)', '21 / 35 (60%)']],
      T('這家是美國市場最大的供應商。當時共有六家製造商，只有這一家和疫情明確相關。', 'This was the largest supplier to the American market. There were six makers at the time. Only this one was clearly linked with the outbreak.', 'この会社は米国市場で最大の供給元だった。当時の製造元は六社で、流行との関連が明らかなのはこの一社だけ。')),
    'x.process': table(T('工廠改了什麼', 'What the factory changed', '工場が変えたこと'),
      [T('變更', 'Change', '変更点'), T('內容', 'Detail', '内容'), T('勝算比（95% 信賴區間）', 'Odds ratio (95% CI)', 'オッズ比（95％信頼区間）')],
      [[T('新菌株', 'New strain', '新しい菌株'), T('基因改造，提高產量，1988 年底起', 'Genetically modified to yield more, from late 1988', '遺伝子組み換えで増産、1988年末から'), '6.0 (0.8–51.8)'],
        [T('活性碳減量', 'Less activated carbon', '活性炭の減量'), T('純化時用得比較少', 'Less used in purifying', '精製での使用量を減らした'), '9.0 (1.1–84.6)'],
        [T('略過過濾', 'Filter bypassed', 'ろ過の省略'), T('部分批次', 'Some lots', '一部のロット'), '-']],
      T('前兩項常常一起出現，這批資料分不出各自的影響。', 'The first two tend to occur together, and these data cannot separate them.', '上の二つは重なることが多く、このデータでは切り分けられない。')),
    'x.trace': trace(T('把百分之九十九拆開來看', 'Taking ninety-nine per cent apart', '九十九パーセントを分けて見る'), 2500, 0.5,
      [['p1', 0.13], ['p2', 0.25], ['p3', 0.38], ['p4', 0.64], ['p5', 0.77], ['p6', 0.89]],
      [[T('早年的批次', 'An early lot', '昔のロット'), { p1: 0.018, p2: 0.036, p3: 0.005, p4: 0.0005, p5: 0.026, p6: 0.009 }],
        [T('和病人有關的批次', 'A lot linked with patients', '患者に結びつくロット'), { p1: 0.019, p2: 0.034, p3: 0.006, p4: 0.01, p5: 0.014, p6: 0.01 }]],
      T('按 ×2,500 把底部放大，再點每一個峰。圖形是示意，真實圖譜有更多峰；可疑峰約占 0.01%，這個數字有出處。', 'Press ×2,500 to magnify the foot of the trace, then touch each peak. The picture is illustrative, and real ones have many more peaks. The suspect peak at about 0.01% is as recorded.', '×2,500で底の部分を拡大し、ピークを一つずつ触ってください。図は例示で、実際のピークはもっと多い。疑わしいピークが約0.01％という数字は記録のとおり。')),
    'x.cohort': table(T('一本名冊', 'One register', '一冊の名簿'),
      [T('誰', 'Who', '対象'), T('人數', 'People', '人数'), T('確定', 'Definite', '確定'), T('可能', 'Possible', '可能性あり')],
      [[T('全部受訪的使用者', 'All users interviewed', '話を聞けた利用者全員'), 418, '47 (11%)', '68 (16%)'],
        [T('其中，用某一品牌', 'Of these, one brand', 'うち、ある銘柄'), 157, '45 (29%)', '36 (23%)'],
        [T('這個品牌，每天超過 4,000 毫克', 'That brand, over 4,000 mg a day', 'その銘柄を一日4,000ミリグラム超'), 38, '19 (50%)', '13 (34%)']],
      T('吃得越多，越容易生病。「可能」指有症狀，但不完全符合全國通報定義。', 'The more they took, the likelier they were to fall ill. "Possible" means symptoms that do not quite meet the national definition.', '多く飲むほど、発症しやすい。「可能性あり」は、症状はあるが全国の定義を完全には満たさない人。')),
    'x.count': table(T('數字怎麼長大', 'How the figures grew', '数字の増え方'),
      [T('截至', 'As of', '時点'), T('通報病例', 'Cases reported', '報告例数'), T('死亡', 'Deaths', '死亡')],
      [[T('1989 年 11 月 15 日', '15 November 1989', '1989年11月15日'), '154', '-'], [T('1989 年 12 月 6 日', '6 December 1989', '1989年12月6日'), '730', '4'], [T('1990 年 2 月 9 日', '9 February 1990', '1990年2月9日'), '1,269', '13'], [T('1990 年 8 月 24 日', '24 August 1990', '1990年8月24日'), '1,536', '27']],
      T('1990 年 2 月以後才發病的只有 8 例，主要是回收後仍繼續吃。有詳細資料者 83% 是女性，年齡中位數 48 歲。', 'Only eight people are known to have fallen ill on or after 1 February 1990, mainly because they went on taking it after the recall. Of patients with full records 83% were women, and the median age was 48.', '1990年2月以降の発症は8例だけで、主に回収後も飲み続けた人。詳しい記録のある患者の83％が女性、年齢の中央値は48歳。')),
    'x.echo': timeline(T('三十五年後的另一個峰', 'Another peak, thirty-five years on', '三十五年後の、もう一つのピーク'), [
      [T('2024 年 3 月 22 日', '22 March 2024', '2024年3月22日'), T('日本一家公司宣布回收紅麴保健食品，有人服用後出現腎臟疾病', 'A company in Japan recalls red yeast rice supplements after users develop kidney disease', '日本の企業が紅麹の健康食品を自主回収。摂取した人に腎臓の病気')],
      [T('3 月 25 日', '25 March', '3月25日'), T('台灣食藥署公布：兩家業者曾輸入同一公司的原料，要求停售、下架並回收', "Taiwan's FDA says two firms had imported raw material from the same company, and has products withdrawn and recalled", '台湾の食薬署が発表。同社の原料を輸入した二社に、販売中止と回収を求める')],
      [T('3 月 29 日', '29 March', '3月29日'), T('日本官方說明：有問題的批次多出一個原本不該有的峰，可能是軟毛青黴酸', 'Officials in Japan say the affected lots show an unplanned peak, possibly puberulic acid', '日本の当局が、問題のロットに想定外のピークがあり、プベルル酸の可能性があると説明')],
      [T('後來', 'Later', 'その後'), T('確認軟毛青黴酸會傷害腎臟，來源是工廠裡混入的青黴菌', 'Puberulic acid is confirmed to damage the kidney. A blue mould that got in at the factory had made it', 'プベルル酸が腎障害を起こすことを確認。工場で混入した青カビが作っていた')],
    ]),
  },
  debrief: {
    history: T(
      '1989 年 10 月 30 日，新墨西哥州衛生單位接獲三名病人的通報：嚴重肌痛、嗜酸性白血球極高，都服用 L-色胺酸。調查人員從九家檢驗室的紀錄找出更多病人，與鄰居比較後確認關聯。11 月 17 日，也就是通報後 18 天，FDA 宣布全國回收。\n\n病人用的品牌將近兩百種。奧勒岡州與明尼蘇達州改和「吃了沒事的人」比較，再追過進口商，才發現九成七以上的病例使用日本同一家製造商的原料，主要是 1989 年上半年的批次。當時工廠換了經基因改造的菌株，也減少了純化用的活性碳，兩者無法分開判斷。層析圖上找到與病例有關的微量雜質，典型含量約 0.01%。\n\nCDC 累計接獲超過 1,500 例通報，至少 37 人死亡，實際人數可能更多。確切的致病機轉至今沒有定論。',
      `On 30 October 1989 the health office of New Mexico was told of three patients with severe muscle pain and very high eosinophil counts, all of whom took L-tryptophan. Investigators found more patients in the records of nine laboratories and confirmed the link by comparing them with their neighbours. On 17 November, eighteen days after the report, the FDA announced a national recall.\n\nThe patients had used nearly two hundred brands. Oregon and Minnesota compared them with people who took it and stayed well, went on past the importers, and found that 97% or more of the cases had used powder from one manufacturer in Japan, mostly lots made in the first half of 1989. The factory had changed to a genetically modified strain and had also reduced the carbon used in purifying. The two cannot be judged separately. Chromatography found trace impurities associated with the cases, typically about 0.01%.\n\nCDC received reports of more than 1,500 cases and at least 37 deaths, and the true number was probably higher. Exactly how the illness was caused has never been settled.`,
      '1989年10月30日、ニューメキシコ州の衛生部門に三人の患者が報告されました。激しい筋肉痛、極端に高い好酸球数、そして全員がL-トリプトファンを飲んでいました。調査員は九つの検査室の記録からさらに患者を見つけ、近所の人と比べて関連を確かめます。報告から18日後の11月17日、FDAは全国での回収を発表しました。\n\n患者が使った銘柄は二百近く。オレゴン州とミネソタ州は「飲んでも平気だった人」と比べ、輸入業者のさらに先をたどり、症例の97％以上が日本の一社の原料を使っていたことを突き止めます。主に1989年前半のロットでした。工場は遺伝子組み換えの菌株に切り替え、精製用の活性炭も減らしており、両者は切り分けられません。クロマトグラムでは症例と関連する微量の不純物が見つかり、典型的な量は約0.01％でした。\n\nCDCへの報告は1,500例を超え、少なくとも37人が死亡。実際はさらに多かったとみられます。発症の正確な仕組みは、今も決着していません。'),
    lessons: [
      T('問用藥史時，要主動問到保健食品、草藥與助眠產品。病人常覺得「天然的不算藥」。', 'When you take a drug history, ask outright about supplements, herbal products and sleeping aids. Patients often feel that something natural does not count as medicine.', '服薬歴を聞くときは、健康食品、生薬、眠りを助ける製品まで、こちらから尋ねる。患者は「天然のものは薬ではない」と思っていることが多い。'),
      T('不要把懷疑的原因寫進病例定義，否則找到的一定是你想找的。', 'Do not write the suspected cause into the case definition, or you will find exactly what you set out to find.', '疑っている原因を症例定義に入れない。入れれば、探したいものしか見つからない。'),
      T('要分辨哪個產品有問題，就和「也用了但沒生病的人」比。品牌不同，不代表來源不同，要一路追到原料製造商。', 'To tell which product is at fault, compare patients with people who used it and stayed well. Different brands can have one source. Keep going up until you reach whoever made the raw material.', 'どの製品が悪いのかを見分けるには、「使ったが病気にならなかった人」と比べる。銘柄が違っても出どころは同じことがある。原料の製造元までさかのぼる。'),
      T('控制疫情不必等機轉完全清楚。這場疫情的機轉，到今天都還沒有完全清楚。純度 99% 也沒有回答「剩下的是什麼」，製程改變後要重新檢查雜質，並保留舊批次的樣品。', 'Control need not wait for the mechanism. In this outbreak it is still not fully understood today. Nor does a purity of 99% say what the rest is: after a change in the process, look at the impurities again, and keep samples of the old lots.', '対策は、仕組みの解明を待たなくてよい。この流行の仕組みは、今も完全には分かっていない。純度99％も「残りは何か」には答えていない。工程を変えたら不純物を調べ直し、古いロットの検体も残しておく。'),
      T('在台灣，懷疑健康食品或膠囊、錠狀食品引起不良反應，可以向衛福部食藥署的非預期反應通報系統通報。記得把剩下的產品和包裝留著。', "In Taiwan, suspected reactions to a health food, or to food in capsule or tablet form, can be reported to the Taiwan FDA's system for unexpected reactions. Keep what is left of the product, and its packaging.", '台湾では、健康食品やカプセル・錠剤状の食品による有害反応が疑われるとき、食薬署の「非予期反応通報システム」に報告できる。残った製品と包装は取っておくこと。'),
    ],
    sources: [
      'CDC. Eosinophilia-myalgia syndrome, New Mexico. MMWR 1989;38(45):765-767.',
      'CDC. Eosinophilia-myalgia syndrome and L-tryptophan-containing products: New Mexico, Minnesota, Oregon, and New York, 1989. MMWR 1989;38(46):785-788.',
      'CDC. Update: eosinophilia-myalgia syndrome associated with ingestion of L-tryptophan, United States, through August 24, 1990. MMWR 1990;39.',
      'CDC. Analysis of L-tryptophan for the etiology of eosinophilia-myalgia syndrome. MMWR 1990;39(34):589.',
      'Slutsker L, et al. Eosinophilia-myalgia syndrome associated with exposure to tryptophan from a single manufacturer. JAMA 1990;264:213-217 (abstract).',
      'Belongia EA, et al. An investigation of the cause of the eosinophilia-myalgia syndrome associated with tryptophan use. N Engl J Med 1990;323:357-365 (abstract).',
      'Kamb ML, et al. Eosinophilia-myalgia syndrome in L-tryptophan-exposed patients. JAMA 1992;267:77-82 (abstract).',
      'Hill RH, et al. Contaminants in L-tryptophan associated with eosinophilia myalgia syndrome. Arch Environ Contam Toxicol 1993;25:134-142 (abstract).',
      'US FDA. Questions and answers on dietary supplements.',
      'Taiwan FDA. Notice on the recall of red yeast rice products from Japan, 25 March 2024.',
      'Ministry of Health, Labour and Welfare, Japan. Reports on supplements containing red yeast rice, 2024 and 2025.',
    ],
    dramatized: T(
      '玩家、老先生、七月就病了的女士、她的卡片、感恩節的來電、會議上的對話、走廊上的先生、診所關燈後的談話都是創作，沒有資料顯示有台灣籍學員參與。三位醫師怎麼互相連上、太太帶回的單張、閃電的比喻、聽證會上的輪椅，來自使用者提供的整理（引述當年報導），製作時沒有讀到報導原文；人物一律不具名，引語是改寫。傳真與會議的順序為了敘事重新安排；「等機轉清楚」與「沒有共同來源」兩種結局沒有發生過，史實是 11 月 17 日宣布回收，原料廠也追到了。層析圖與追溯圖是示意。製造商不具名，工廠在地圖上的位置是示意。2024 年紅麴事件依公開資料，台南衛生局的場景、母親與她的瓶子純屬虛構，沒有影射任何產品；兩件事的雜質、器官與原因都不同，相像的只有「多出來的那個峰」。',
      `The player, the old man, the woman who had been ill since July and her card, the Thanksgiving calls, the talk on the conference line, the man in the corridor and the conversation in the darkened clinic are all invented, and there is no record of a trainee from Taiwan taking part. How the three doctors found one another, the leaflet the wife brought home, the remark about lightning and the wheelchairs at the hearing come from a compilation supplied for this case, which cites reports of the time. The original reports were not read. Nobody is named, and the quotations are reworded. The order of the faxes and meetings has been rearranged for the story. The endings in which everyone waits for the mechanism, or stops at "no common source", did not happen: in fact the recall was announced on 17 November and the maker was found. The chromatogram and the tracing chart are illustrative. The manufacturer is not named and the factory's place on the map is illustrative. The red yeast rice events of 2024 follow public records. The scene at the health bureau in Tainan, the mother and her bottles are fiction and refer to no real product. The two events differ in impurity, in organ and in cause. All they share is a peak that should not have been there.`,
      'プレイヤー、老人、7月から病んでいた女性と彼女のカード、感謝祭の電話、会議でのやり取り、廊下の男性、明かりの消えた診療所での会話はすべて創作で、台湾出身の研修生が加わった記録はありません。三人の医師がつながった経緯、妻が持ち帰った案内、雷のたとえ、公聴会の車椅子は、この事件のために提供された資料（当時の報道を引用）によるもので、報道の原文は読んでいません。人物はすべて匿名で、発言は言い換えています。ファクスや会議の順序は物語のために並べ替えました。「仕組みが分かるまで待つ」結末と「共通の出どころはない」で終わる結末は、実際には起きていません。史実では11月17日に回収が発表され、製造元も突き止められました。クロマトグラムと追跡図は例示です。製造元は名前を出さず、地図上の工場の位置も例示です。2024年の紅麹の件は公開資料に基づきますが、台南の衛生局の場面、母と瓶はすべて架空で、実在の製品を指すものではありません。二つの出来事は不純物も臓器も原因も異なります。似ているのは「余分なピークが一本あった」ことだけです。'),
  },
};
