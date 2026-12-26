// 「未明」 Chapter 8 — 聽證 / The Hearing (Act V). TRUTH-PACKAGE VARIANT CHAPTER. This stages Reversal 4:
// the cost of the answer. The chapter judges HOW the player testifies (candour, restraint, independence); the
// campaign ending separately weighs whether the answer was right (see endings.js).
// Variants: the offer on the eve (d, e, f: from Asterion; others: from a Council member) and the demand to name
// someone (g: a state; others: a culprit).
import { T, ch, scene, deduce, ending, doc, table, PKG_VARS, fork } from '../helpers.js';

const V = (v, op, value) => ({ var: v, op, value });
const chair = T('理事會主席', 'The Chair', '理事会議長');

export default {
  id: 'cf.wm-08-hearing',
  kind: 'mystery',
  era: { year: 2031, place: T('日內瓦，全球衛生安全理事會', 'Global Health Security Council, Geneva', 'ジュネーブ、世界健康安全保障理事会'), lat: 46.226, lon: 6.14 },
  title: T('聽證', 'The Hearing', '公聴会'),
  subtitle: T('未明・第五幕', 'UNKNOWN: Act V', '未明・第五幕'),
  teaser: T('疫情調查的最後一步不在實驗室，在一張長桌前。他們會問你知道什麼。更難的是，他們會問你：是誰的錯。',
    'The last step of an outbreak investigation is not taken in a laboratory. It is taken before a long table. They will ask what you know. Harder: they will ask whose fault it was.',
    'アウトブレイク調査の最後の一歩は、検査室ではなく、長い机の前で踏み出される。何を知っているかを訊かれる。もっと難しいのは、誰の責任かを訊かれることだ。'),
  pov: T('阿黛澤・恩沃蘇，MYSTIC副指揮官', 'Dr Adaeze Nwosu, MYSTIC deputy commander', 'アダエゼ・ンウォス　MYSTIC副指揮官'),
  difficulty: 4, minutes: 13,
  tags: ['mystery', 'accountability', 'risk-communication', 'attribution', 'governance', 'variant'],
  vars: { ...PKG_VARS, candour: 0, deal: 0, named: 0 },
  start: 'n.eve',
  nodes: {
    'n.eve': scene(
      T('聽證前一晚，日內瓦下著雨。你的陳述稿改到第九版，桌上是一百七十一天的紀錄：每一次評估、每一次修正、每一個你們說過「中度信心」的句子。\n\n十一點，有人敲門。',
        'The night before the hearing it rains in Geneva. Your statement is in its ninth draft. On the desk lie a hundred and seventy-one days of record: every assessment, every revision, every sentence in which you said "moderate confidence".\n\nAt eleven someone knocks.',
        '公聴会の前夜、ジュネーブは雨だった。陳述原稿は第9稿。机の上には171日分の記録がある。すべての評価、すべての修正、「確度は中程度」と述べたすべての文。\n\n11時、誰かがドアを叩いた。'),
      fork({ 'n.eve-deal': 'def', 'n.eve-trade': 'abcgh' }, T('開門', 'Open the door', 'ドアを開ける')), { mood: 'calm', show: ['x.ledger'] }),
    'n.eve-deal': scene(
      T('艾奇遜，星槎的執行長，一個人來，沒帶律師。他把一個信封放在桌上，沒有推過來。\n\n「公司會全面配合：回收、賠償基金、開放所有紀錄。今晚就簽。條件只有一個——妳明天的證詞用『製程偏差』『物流事件』這樣的詞。不要用『隱瞞』。\n\n「妳要的是把事情處理好，還是要一個壞人？我可以給妳前者，而且比任何法院都快三年。」',
        'Acheson, chief executive of Asterion, comes alone, without lawyers. She lays an envelope on the desk and does not push it across.\n\n"The company will co-operate in full: recall, a compensation fund, every record opened. Signed tonight. One condition. In your evidence tomorrow you use words such as \'process deviation\' and \'logistics event\'. You do not use \'concealment\'.\n\n"Do you want the thing put right, or do you want a villain? I can give you the first, three years sooner than any court."',
        'アステリオンのCEO、アチソンは、弁護士を連れず一人で来た。封筒を机に置いたが、こちらへ押しやりはしない。\n\n「会社は全面的に協力します。回収、補償基金、全記録の開示。今夜、署名します。条件は一つだけ。明日の証言では『工程上の逸脱』『物流上の事象』といった言葉を使っていただく。『隠蔽』は使わない。\n\n「あなたが望むのは、事態の収拾ですか。それとも悪役ですか。私は前者を差し上げられる。どの裁判所よりも3年早く」'),
      [
        ch('refuse', 'n.d-statement', T('「回收和賠償是你們的義務，不是籌碼。我會照紀錄作證。」', '"Recall and compensation are your obligations, not your stake. I shall give evidence as the record stands."', '「回収と補償はあなた方の義務であって、取引材料ではない。私は記録の通りに証言します」'), { points: 5 }),
        ch('accept', 'n.d-statement', T('收下信封。病人等不了三年', 'Take the envelope. The patients cannot wait three years', '封筒を受け取る。患者は3年も待てない'), { set: { deal: 1 } }),
      ], { mood: 'tension', speaker: T('艾奇遜', 'Acheson', 'アチソン'), show: ['x.offer-deal'] }),
    'n.eve-trade': scene(
      T('霍姆奎斯特，帶著一瓶你不會打開的酒。\n\n「我算過票了，阿黛澤。延續授權，我們少兩票。有一位理事願意帶三票過來。他只要求一件事：報告裡關於『初期各國延遲通報』的那一節，改放附錄，措辭中性一點。他的國家在那一節裡不太好看。\n\n「沒有人要妳說謊。只是換個位置。MYSTIC活下來，才有下一次。」',
        'Holmqvist, with a bottle you will not be opening.\n\n"I have counted, Adaeze. For renewal we are two votes short. One member is willing to bring three. He asks one thing: that the section of the report on early delays in national notification go into an annex, in more neutral words. His country does not look well in that section.\n\n"Nobody asks you to lie. Only to move something. If MYSTIC lives, there is a next time."',
        'ホルムクヴィストが、あなたが開けるはずのない酒を1本提げて立っていた。\n\n「票を読みましたよ、アダエゼ。権限の延長には2票足りない。3票をまとめて持ってくると言う理事が一人います。彼の要求は一つだけ。報告書の『初期における各国の通報の遅れ』の節を付属資料に移し、表現をもう少し中立にすること。あの節では、彼の国の見栄えがよくないのです。\n\n「嘘をつけと言う者はいません。場所を移すだけです。MYSTICが生き残ってこそ、次がある」'),
      [
        ch('refuse', 'n.d-statement', T('「那一節留在正文。票不夠，就不夠。」', '"That section stays in the body. If the votes are not there, they are not there."', '「あの節は本文に残します。票が足りないなら、足りないまでです」'), { points: 5 }),
        ch('accept', 'n.d-statement', T('「只是換個位置。」答應', '"Only moving something." Agree', '「場所を移すだけ」。応じる'), { set: { deal: 1 } }),
      ], { mood: 'tension', speaker: T('霍姆奎斯特', 'Holmqvist', 'ホルムクヴィスト'), show: ['x.offer-trade'] }),
    'n.d-statement': deduce(
      T('你的開場陳述只有四分鐘。請排出順序。', 'Your opening statement has four minutes. Put it in order.', '冒頭陳述の持ち時間は4分。順番に並べよ。'),
      'order',
      [['next', T('下一次更新的時間，以及什麼會讓結論改變', 'When the next update will come, and what would change the conclusion', '次の更新の時期と、何があれば結論が変わるか')],
        ['unknown', T('我們還不知道的事', 'What we do not yet know', 'まだ分かっていないこと')],
        ['known', T('我們知道的事，以及我們怎麼知道的', 'What we know, and how we know it', '分かっていること、およびその根拠')],
        ['doing', T('我們正在做的事，以及它的代價', 'What we are doing, and what it costs', '現在行っていること、およびその代価')]],
      ['known', 'unknown', 'doing', 'next'],
      T('先說已知與其根據，再說未知，再說行動，最後說何時更新、什麼會讓你改口。把「未知」放在「行動」之前，是為了讓聽的人明白：行動是在不確定之下做的決定，而不是確定之後的執行。把「什麼會讓結論改變」說出口，等於事先替下一次修正鋪好路——那不是示弱，那是在保護下一次修正的可信度。',
        'First what is known and on what grounds; then what is not known; then what is being done; lastly when you will report again and what would make you change your account. The unknown goes before the action so that the listener understands the action as a decision taken under uncertainty, not as the execution of a certainty. To say aloud what would change the conclusion prepares the ground for the next revision. That is not weakness. It protects the credibility of the revision to come.',
        'まず分かっていることとその根拠。次に分かっていないこと。それから行っていること。最後に、次はいつ報告するか、何があれば見解を改めるか。「未知」を「行動」の前に置くのは、聞き手に、その行動が確実性の執行ではなく、不確実性の下での決定だと理解してもらうためだ。「何があれば結論が変わるか」を口に出すことは、次の修正への地ならしになる。弱さではない。次の修正の信頼性を守る行為である。'),
      'n.chamber'),
    'n.chamber': scene(
      T('理事會議事廳。馬蹄形的長桌，三十四個席位，六種語言的口譯。旁聽席上有庫雷希，有沈部長，有十幾位你不認識、穿著黑色衣服的人。\n\n主席敲了一下議事槌。\n\n「恩沃蘇博士。本會不是法庭。但請妳理解，今天坐在後面的家屬，是把它當成法庭來的。第一個問題：因為貴單位初期評估的錯誤，多死了多少人？」',
        'The Council chamber. A horseshoe table, thirty-four seats, interpretation in six languages. In the gallery sit Qureshi, Minister Shen, and a dozen people in black whom you do not know.\n\nThe Chair taps the gavel once.\n\n"Dr Nwosu. This Council is not a court. But please understand that the families seated behind you have come as to a court. The first question. Because of the errors in your early assessment, how many more people died?"',
        '理事会の議場。馬蹄形の長い机、34の席、6言語の同時通訳。傍聴席にはクレシがいて、沈部長がいて、黒い服を着た見知らぬ人々が十数人いる。\n\n議長が槌を一度鳴らした。\n\n「ンウォス博士。本理事会は法廷ではありません。しかし、後ろに座っておられるご遺族は、法廷のつもりで来ておられる。そのことをご理解ください。最初の質問です。貴機関の初期評価の誤りによって、何人が余計に亡くなりましたか」'),
      [
        ch('number', 'n.q2', T('說出哈達德的估計值與它的區間，以及這個數字是怎麼算的', 'Give Haddad\'s estimate with its interval, and say how the figure was reached', 'ハッダードの推定値とその区間、そして算出方法を述べる'), { add: { candour: 1 }, points: 5 }),
        ch('context', 'n.q2', T('「以當時可得的資訊，那些判斷是合理的。」', '"On the information then available, those judgments were reasonable."', '「当時入手できた情報に照らせば、あの判断は妥当でした」')),
        ch('deflect', 'n.q2', T('「執行措施的是各會員國，不是MYSTIC。」', '"The measures were carried out by member states, not by MYSTIC."', '「措置を実施したのは各加盟国であり、MYSTICではありません」')),
      ], { mood: 'crisis', speaker: chair, show: ['x.agenda'] }),
    'n.q2': scene(
      T('下一位證人是惠特洛克。他的投影片很漂亮。\n\n「我無意批評同行。我只是指出：我的機構在第十九天就提出了另一種判讀。如果理事會當時有一個更靈活、不受多邊程序拖累的夥伴——」他讓這句話懸在那裡。\n\n主席轉向你。「博士，妳要回應嗎？」',
        'The next witness is Whitlock. His slides are handsome.\n\n"I have no wish to criticise colleagues. I observe only that my institution offered a different reading on day nineteen. Had the Council then had a more agile partner, unencumbered by multilateral procedure..." He lets the sentence hang.\n\nThe Chair turns to you. "Doctor, do you wish to reply?"',
        '次の証人はウィットロックだった。スライドは見事な出来だ。\n\n「同業者を批判するつもりはありません。ただ指摘しておきます。私の機関は19日目に、別の解釈を提示していました。もし理事会にあの時、多国間の手続きに縛られない、より機動的なパートナーがいたなら——」。彼はその文を宙に浮かせた。\n\n議長がこちらを向く。「博士、反論なさいますか」'),
      [
        ch('fair', 'n.d-attrib', T('逐項說明：他哪幾點是對的，哪幾點不是，各有什麼紀錄可查', 'Go through it: where he was right, where he was not, and the record for each', '一つずつ述べる。彼のどの点が正しく、どの点が違ったか、それぞれの記録とともに'), { add: { candour: 1 }, points: 5 }),
        ch('attack', 'n.d-attrib', T('「惠特洛克先生的機構從未公開過任何原始資料。」', '"Mr Whitlock\'s institution has never published one line of raw data."', '「ウィットロック氏の機関は、生データを一行たりとも公開したことがありません」')),
        ch('pass', 'n.d-attrib', T('「不回應。」', '"No reply."', '「反論はありません」')),
      ], { mood: 'tension', speaker: T('惠特洛克', 'Whitlock', 'ウィットロック') }),
    'n.d-attrib': deduce(
      T('休息時間，法律顧問提醒你：下午一定會有人要你「指名」。在歸責時，「與某假設相容」和「證明某假設」的差別是什麼？',
        'In the recess counsel warns you that this afternoon someone is bound to ask for a name. In assigning responsibility, what separates "consistent with" a hypothesis from "demonstrating" it?',
        '休憩中、法律顧問が念を押した。午後には必ず誰かが「名指し」を求めてくる。責任を帰する際、仮説と「両立する」ことと、仮説を「証明する」ことの違いは何か。'),
      'single',
      [['a', T('沒有差別，只是語氣強弱', 'None; it is a matter of emphasis', '違いはない。語調の強弱にすぎない')],
        ['b', T('「相容」表示證據沒有排除它；「證明」表示證據排除了其他合理的解釋', '"Consistent" means the evidence has not excluded it; "demonstrates" means the evidence has excluded the other reasonable explanations', '「両立する」は証拠がそれを排除していないこと。「証明する」は証拠が他の合理的な説明を排除したこと')],
        ['c', T('「證明」需要當事人自白', '"Demonstrates" requires a confession', '「証明する」には当事者の自白が必要')],
        ['d', T('「相容」是科學用語，「證明」是法律用語，不能比較', 'One is a scientific term and the other legal; they cannot be compared', '前者は科学用語、後者は法律用語であり、比較できない')]],
      ['b'],
      T('一組證據可以同時與好幾個互斥的說法「相容」。歸責——尤其是對一個國家、一家公司、一群人——需要的是排除：其他合理的解釋，一個一個被證據否定。在那之前，誠實的說法是把還活著的解釋全部列出來，並說明哪一項證據可以把它們分開。在政治場合，「相容」兩個字會在走出會議室之前就被聽成「就是」。',
        'One body of evidence can be consistent with several mutually exclusive accounts at once. To assign responsibility, above all to a state, a company or a group of people, takes exclusion: the other reasonable explanations refuted by evidence one by one. Until then the honest course is to list every account still standing and say what evidence would part them. In a political room the words "consistent with" are heard as "it was" before anyone has reached the door.',
        '一組の証拠が、互いに相容れない複数の説明と同時に「両立する」ことはある。責任を帰するには——とりわけ国家、企業、ある集団に対しては——排除が要る。他の合理的な説明が、証拠によって一つずつ否定されることだ。それまでの誠実な言い方は、まだ生き残っている説明をすべて挙げ、どの証拠がそれらを分けるかを述べることである。政治の場では、「両立する」という言葉は、会議室を出る前に「そうだった」と聞き取られる。'),
      'n.recess'),
    'n.recess': scene(
      T('下午兩點，復會。旁聽席比上午更滿。', 'Two in the afternoon; the sitting resumes. The gallery is fuller than in the morning.', '午後2時、再開。傍聴席は午前より埋まっている。'),
      fork({ 'n.name-g': 'g', 'n.name-x': 'abcdefh' }, T('回到座位', 'Return to your seat', '席に戻る')), { mood: 'tension' }),
    'n.name-g': scene(
      T('一位代表舉起一份文件——就是那份外洩的檔案。\n\n「博士，三個城市、同一株菌、同一個星期。這份文件上有一個國家實驗室的編號。全世界都看到了。我的政府只問一個問題，請回答是或不是：這是不是那個國家做的？」\n\n議事廳裡沒有任何聲音。你知道那個編號格式在兩年前就停用了。你也知道，這不能證明任何人是清白的。',
        'A delegate holds up a paper: the leaked file.\n\n"Doctor: three cities, one strain, one week. This paper bears the code of a state laboratory. The whole world has seen it. My government has one question and asks for yes or no. Did that state do this?"\n\nThere is no sound in the chamber. You know that the code format was retired two years ago. You know too that this proves nobody innocent.',
        '一人の代表が文書を掲げた。あの流出ファイルだ。\n\n「博士。3つの都市、同じ菌株、同じ週。この文書には、ある国の研究所のコードがあります。世界中が見ました。我が国政府の質問は一つだけ。はいか、いいえでお答えください。あれは、あの国の仕業ですか」\n\n議場は物音一つしない。あのコードの書式が2年前に廃止されたことを、あなたは知っている。それが誰の潔白も証明しないことも、知っている。'),
      [
        ch('restraint', 'n.annex', T('「這是蓄意事件，這一點有證據。是誰做的，現有證據無法判定；那份文件有三處與真實文件不符。我不會指名。」', '"That this was deliberate, there is evidence. Who did it cannot be determined on the evidence we have; that file departs from genuine documents in three respects. I shall not name anyone."', '「これが意図的な事件であることには、証拠があります。誰の仕業かは、現在の証拠では判定できません。あの文書は3点で本物の文書と食い違います。私は誰の名も挙げません」'), { add: { candour: 1 }, points: 10 }),
        ch('name', 'n.annex', T('「現有證據與該國涉入的假設相容。」', '"The present evidence is consistent with the hypothesis that that state was involved."', '「現在の証拠は、当該国が関与したという仮説と両立します」'), { set: { named: 1 } }),
      ], { mood: 'crisis', speaker: T('代表', 'A delegate', 'ある代表'), show: ['x.leak'] }),
    'n.name-x': scene(
      T('一位代表把一疊剪報放在桌上。\n\n「博士，我的國家有四百一十二個家庭在等一個名字。港口？船公司？農民？那家藥廠？還是貴單位自己？報紙已經各自選好了。請妳告訴本會：該負責的是誰？」\n\n你知道哪幾個決定、由誰、在哪一天做的，有紀錄可查。你也知道，哪一個名字說出來，今晚就會有人去砸誰的玻璃。',
        'A delegate lays a sheaf of cuttings on the table.\n\n"Doctor, in my country four hundred and twelve families are waiting for a name. The port? The shipping line? The farmers? That drug company? Or your own office? The newspapers have each made their choice. Tell this Council: who is responsible?"\n\nYou know which decisions were taken, by whom and on what day; there are records. You know also that whichever name is spoken, somebody\'s windows will be broken tonight.',
        '一人の代表が、新聞の切り抜きの束を机に置いた。\n\n「博士、私の国では412の家族が、一つの名前を待っています。港ですか。海運会社ですか。農家ですか。あの製薬会社ですか。それとも、あなた方自身ですか。新聞はめいめい、もう選び終えています。本理事会にお答えください。責任を負うべきは誰ですか」\n\nどの決定が、誰によって、いつ下されたか。記録がある。そして、どの名を口にしても、今夜誰かの家の窓が割られることも、分かっている。'),
      [
        ch('restraint', 'n.annex', T('不給一個名字。逐一說明：哪幾個決定、在哪一天、由哪個職位做成、有什麼紀錄——包括MYSTIC自己的', 'Give no single name. Set out which decisions, on which days, by which office, on what record: MYSTIC\'s own included', '一つの名前は挙げない。どの決定が、いつ、どの職位によって、どの記録に基づいて下されたかを順に述べる。MYSTIC自身のものも含めて'), { add: { candour: 1 }, points: 10 }),
        ch('name', 'n.annex', T('給他們一個名字。他們需要一個', 'Give them a name. They need one', '名前を一つ与える。彼らには必要なのだ'), { set: { named: 1 } }),
      ], { mood: 'crisis', speaker: T('代表', 'A delegate', 'ある代表'), show: ['x.cuttings'] }),
    'n.annex': scene(
      T('議程只剩二十分鐘。你的資料夾裡還有一頁：附件十七，一位屏東退休護士的筆記本。秘書處建議「書面提交即可」。\n\n沈部長從旁聽席看著你，幾乎看不出來地點了一下頭。',
        'Twenty minutes of the sitting remain. One page is left in your folder: Annex 17, the notebook of a retired nurse in Pingtung. The secretariat suggests that it "be taken as read".\n\nFrom the gallery Minister Shen looks at you and nods, almost imperceptibly.',
        '残り時間は20分。フォルダーにはまだ1枚ある。付属資料17、屏東の退職した看護師のノートだ。事務局は「書面提出で足りる」と勧めている。\n\n傍聴席から沈部長がこちらを見て、ほとんど分からないほど小さくうなずいた。'),
      [
        ch('read', 'n.close', T('唸出來。用她的原話', 'Read it aloud, in her own words', '読み上げる。彼女の言葉のままで'), { points: 5 }),
        ch('skip', 'n.close', T('書面提交。時間留給結論', 'Take it as read. Keep the time for the conclusion', '書面提出にとどめる。時間は結論のために残す')),
      ], { mood: 'elegy', show: ['x.annex17'] }),
    'n.close': scene(
      T('主席：「博士，最後一個問題，請簡短。如果明天又出現一個沒有名字的病——本會憑什麼再相信你們一次？」',
        'The Chair: "Doctor, a last question, and briefly please. If tomorrow another disease without a name appears, on what grounds should this Council believe you a second time?"',
        '議長：「博士、最後の質問です。手短に願います。もし明日、また名前のない病気が現れたら——本理事会は何を根拠に、もう一度あなた方を信じればよいのですか」'),
      [
        ch('ledger', 'n.vote', T('「不必相信我們。請看這份紀錄：我們每一次說了什麼、有多少把握、後來對或錯。下一次，照樣公開。」', '"Do not believe us. Read this record: what we said each time, how sure we were, whether we proved right or wrong. Next time it will be published in the same way."', '「私たちを信じる必要はありません。この記録をご覧ください。その都度何を言い、どれほどの確度で、結果として正しかったか誤っていたか。次回も、同じように公開します」'), { add: { candour: 1 }, points: 5 }),
        ch('certain', 'n.vote', T('「因為這一次，我們找到了答案。」', '"Because this time we found the answer."', '「今回、私たちは答えを見つけたからです」')),
        ch('plead', 'n.vote', T('「因為沒有別人了。」', '"Because there is nobody else."', '「ほかに誰もいないからです」')),
      ], { mood: 'tension', speaker: chair }),
    'n.vote': scene(
      T('表決採唱名。三十四個名字，六種語言。你把手放在桌面下，發現它在抖。',
        'The vote is by roll-call. Thirty-four names, six languages. You put your hands beneath the table and find that they are shaking.',
        '採決は点呼で行われた。34の名前、6つの言語。両手を机の下に置くと、震えているのが分かった。'),
      [
        ch('v-named', 'n.end-named', undefined, { requires: [V('named', '==', 1)] }),
        ch('v-hollow', 'n.end-hollow', undefined, { requires: [V('named', '==', 0), V('deal', '==', 1)] }),
        ch('v-truth', 'n.end-truth', undefined, { requires: [V('named', '==', 0), V('deal', '==', 0), V('candour', '>=', 4)] }),
        ch('v-renewed', 'n.end-renewed', undefined, { requires: [V('named', '==', 0), V('deal', '==', 0), V('candour', '==', 3)] }),
        ch('v-cond', 'n.end-conditional', undefined, { requires: [V('named', '==', 0), V('deal', '==', 0), V('candour', '==', 2)] }),
        ch('v-diss', 'n.end-dissolved', undefined, { requires: [V('named', '==', 0), V('deal', '==', 0), V('candour', '<=', 1)] }),
      ], { mood: 'crisis' }),

    'n.end-truth': ending('e.hearing-truth', 'bittersweet',
      T('紀錄在案', 'On the record', '記録に残る'),
      T('二十一票對十三票。授權延續。\n\n決議有一項附帶條件，在你走進議事廳之前就已經談好：副指揮官一職，換人。你說了那個數字。說出數字的人，不能繼續坐在那個位子上。這很公平。你甚至覺得，這是對的。\n\n那份紀錄——每一次評估、每一個信心程度、每一次錯——從今天起成為常設制度。下一個坐在這裡的人，會被同一把尺量。\n\n你走出萬國宮的時候，雨停了。庫雷希在門口等你。她沒有拿錄音筆。',
        'Twenty-one to thirteen. The mandate is renewed.\n\nThe resolution carries a condition settled before you entered the chamber: the post of deputy commander changes hands. You spoke the number. Whoever speaks the number cannot go on sitting in that chair. That is fair. You even think it right.\n\nThe record, every assessment, every stated confidence, every error, becomes standing practice from today. Whoever sits here next will be measured with the same rule.\n\nWhen you leave the Palais the rain has stopped. Qureshi is waiting at the door. She has no recorder in her hand.',
        '21対13。権限は延長された。\n\n決議には、あなたが議場に入る前にすでに決まっていた条件が付いていた。副指揮官の交代だ。あなたは、あの数字を口にした。数字を口にした者は、あの席に座り続けることはできない。公平なことだ。正しいとさえ、あなたは思う。\n\nあの記録——すべての評価、すべての確度、すべての誤り——は、今日から常設の制度になる。次にここに座る者は、同じ物差しで測られる。\n\nパレ・デ・ナシオンを出ると、雨は上がっていた。入口でクレシが待っていた。レコーダーは持っていなかった。'),
      [['flag.hearing_candid', 1], ['flag.nwosu_resigned', 1], ['mys.cred', 8], ['mys.trust', 8], ['mandate', 1]]),
    'n.end-renewed': ending('e.hearing-renewed', 'triumphant',
      T('一票', 'One vote', '1票'),
      T('十八票對十六票。授權延續十二個月，預算削減三成，每季向理事會報告一次。\n\n沒有人鼓掌。這不是那種勝利。\n\n你回到指揮中心。證據板還亮著。有人已經在上面開了一個新的檔案編號，四個軸，四十個籌碼，平均分布。\n\n你看了很久，然後開始工作。',
        'Eighteen to sixteen. The mandate is renewed for twelve months, the budget cut by three tenths, with a report to the Council every quarter.\n\nNobody applauds. It is not that sort of victory.\n\nYou go back to the command centre. The Evidence Board is still lit. Somebody has already opened a new file number on it: four axes, forty chips, evenly spread.\n\nYou look at it for a long time, and then begin to work.',
        '18対16。権限は12か月延長、予算は3割削減、四半期ごとに理事会へ報告。\n\n拍手する者はいない。そういう種類の勝利ではない。\n\n指揮センターに戻る。エビデンスボードはまだ灯っている。誰かがもう、新しい事案番号を立てていた。4つの軸、40枚のチップ、均等に置かれている。\n\n長い間それを見つめ、それから仕事を始めた。'),
      [['flag.hearing_candid', 1], ['mys.cred', 5], ['mys.trust', 4], ['mys.funds', -30], ['mandate', 1]]),
    'n.end-conditional': ending('e.hearing-conditional', 'pyrrhic',
      T('觀察名單', 'Probation', '保護観察'),
      T('表決延後。理事會成立一個「獨立檢討小組」，六個月後提出報告；在那之前，MYSTIC的每一項對外評估，都要先經秘書處核閱。\n\n核閱平均需要九天。\n\n你今天沒有說任何假話。你只是在幾個可以說清楚的地方，選了比較安全的句子。安全的句子不會輸掉表決，也不會贏。\n\n下一次疫情的第一份評估，會晚九天。',
        'The vote is deferred. The Council sets up an independent review panel to report in six months; until then every external assessment by MYSTIC goes first to the secretariat for clearance.\n\nClearance takes nine days on average.\n\nYou said nothing false today. In places where you could have been plain, you chose the safer sentence. Safe sentences do not lose votes. They do not win them.\n\nThe first assessment of the next outbreak will be nine days late.',
        '採決は延期された。理事会は「独立検証パネル」を設置し、6か月後に報告させる。それまで、MYSTICの対外評価はすべて、事前に事務局の審査を受ける。\n\n審査には平均9日かかる。\n\n今日、あなたは偽りを一つも述べなかった。はっきり言えたはずの何か所かで、より安全な文を選んだだけだ。安全な文は採決に負けない。勝ちもしない。\n\n次のアウトブレイクの最初の評価は、9日遅れる。'),
      [['flag.hearing_guarded', 1], ['mys.cred', -2], ['mys.days', 9], ['mandate', 1]]),
    'n.end-dissolved': ending('e.hearing-dissolved', 'grim',
      T('授權終止', 'Mandate ended', '権限の終了'),
      T('十四票對二十票。MYSTIC的授權在本月底終止，其職能「由各會員國及有意願之夥伴機構承接」。\n\n惠特洛克在走廊上向你伸出手。他的同情是真心的，這讓事情更難受。\n\n你今天為自己辯護了三次，每一次都有道理。理事會要的不是道理。他們要的是一個理由，相信你們下一次會說實話。你沒有給。\n\n指揮中心的證據板在月底關機。上面最後一個檔案，還沒有結案。',
        'Fourteen to twenty. MYSTIC\'s mandate ends with the month; its functions are "to be assumed by member states and willing partner institutions".\n\nIn the corridor Whitlock holds out his hand. His sympathy is sincere, which makes it worse.\n\nThree times today you defended yourself, each time with reason. The Council was not asking for reasons. It wanted grounds to believe that next time you would tell it the truth. You gave none.\n\nThe Evidence Board in the command centre is switched off at the end of the month. The last file on it has not been closed.',
        '14対20。MYSTICの権限は今月末で終了し、その機能は「加盟国および意欲あるパートナー機関が引き継ぐ」。\n\n廊下で、ウィットロックが手を差し出した。その同情は本心からのものだった。だからこそ、なおつらい。\n\n今日、あなたは3度自分を弁護した。どれにも理があった。理事会が求めていたのは理ではない。次はあなた方が真実を語ると信じるための根拠だ。あなたは、それを与えなかった。\n\n指揮センターのエビデンスボードは月末に電源を落とされる。最後の事案は、まだ閉じられていない。'),
      [['flag.hearing_defensive', 1], ['mys.cred', -8], ['mandate', 0]]),
    'n.end-hollow': ending('e.hearing-hollow', 'pyrrhic',
      T('換個位置', 'Moving something', '場所を移す'),
      T('二十三票對十一票。授權延續，預算不變。這是今天最漂亮的數字。\n\n報告在一週後公布。它的每一句話都是真的。有一節在附錄裡，有幾個詞被換成了比較溫和的同義詞。\n\n庫雷希花了十一天，把兩個版本逐字比對。她的報導標題只有四個字。\n\n你保住了MYSTIC。下一次你說「紀錄在此」，會有人問：是哪一個版本？',
        'Twenty-three to eleven. The mandate renewed, the budget untouched. It is the handsomest figure of the day.\n\nThe report is published a week later. Every sentence in it is true. One section is in an annex, and a few words have given place to gentler synonyms.\n\nQureshi takes eleven days to compare the two versions word by word. Her headline is two words long.\n\nYou have kept MYSTIC. The next time you say "here is the record", someone will ask: which version?',
        '23対11。権限は延長、予算は据え置き。今日いちばん見栄えのいい数字だ。\n\n報告書は1週間後に公表された。どの文も真実だ。一つの節が付属資料に回り、いくつかの語が、より穏やかな同義語に置き換わっている。\n\nクレシは11日かけて、二つの版を一語ずつ照合した。彼女の記事の見出しは、たった4文字だった。\n\nあなたはMYSTICを守った。次に「記録はここにあります」と言う時、誰かが訊くだろう。どの版ですか、と。'),
      [['flag.hearing_deal', 1], ['flag.deal_asterion', 1], ['mys.pc', 6], ['mys.trust', -8], ['mys.cred', -4], ['mandate', 1]]),
    'n.end-named': ending('e.hearing-named', 'catastrophic',
      T('一個名字', 'A name', '一つの名前'),
      T('你說出口的時候，句子裡有「相容」兩個字。走出議事廳之前，它們就不見了。\n\n當晚的頭條只有那個名字。四十八小時內：兩國召回大使，一處倉庫被縱火，一個姓氏相同的家庭搬離了住了三十年的街。\n\n之後的幾個月，證據往哪個方向走，已經不重要。更正啟事從來追不上頭條。\n\n他們要一個名字。你給了。那是整場疫情裡，你做過最快的一個決定。',
        'When you said it, the sentence contained the words "consistent with". They were gone before you had left the chamber.\n\nThat night\'s headlines carried the name and nothing else. Within forty-eight hours two governments had recalled ambassadors, a warehouse had been set on fire, and a family with the same surname had left a street it had lived in for thirty years.\n\nWhich way the evidence went in the following months ceased to matter. A correction never overtakes a headline.\n\nThey wanted a name. You gave one. It was the quickest decision you took in the whole outbreak.',
        'あなたが口にした時、その文には「両立する」という言葉が入っていた。議場を出る前に、その言葉は消えていた。\n\nその夜の見出しは、あの名前だけだった。48時間以内に、2か国が大使を召還し、倉庫が1棟放火され、同じ姓を持つ一家が、30年暮らした通りを去った。\n\nその後の数か月、証拠がどちらを向いたかは、もはや問題ではなかった。訂正記事は、決して見出しに追いつかない。\n\n彼らは名前を求めた。あなたは与えた。この流行を通じて、あなたが下した最も速い決断だった。'),
      [['flag.hearing_named', 1], ['flag.attributed_wrong', 1], ['mys.believed', 10], ['mys.trust', -10], ['mys.cred', -6], ['mandate', 1]]),
  },
  exhibits: {
    'x.ledger': table(
      T('MYSTIC評估紀錄（31-117）', 'MYSTIC assessment ledger (31-117)', 'MYSTIC評価記録（31-117）'),
      [T('日', 'Day', '日'), T('對外陳述', 'Statement made', '対外的な陳述'), T('當時標示的信心', 'Confidence stated', '当時示した確度'), T('現況', 'Status now', '現在の状態')],
      [
        [0, T('不明原因腦炎肺炎群聚，七例', 'Cluster of unexplained encephalitis and pneumonia; seven cases', '原因不明の脳炎・肺炎の集積、7例'), T('確定', 'Confirmed', '確定'), T('維持', 'Stands', '維持')],
        [10, T('對傳播方式的初步傾向', 'Preliminary leaning on mode of transmission', '伝播様式についての暫定的な見立て'), T('中度', 'Moderate', '中程度'), T('見第 118 日', 'See day 118', '118日目を参照')],
        [33, T('對北燕號的處置建議', 'Recommendation on MV Boreal Tern', 'ボレアル・ターン号に関する勧告'), T('低至中度', 'Low to moderate', '低〜中程度'), T('見檢討報告第 4 節', 'See review, section 4', '検証報告 第4節を参照')],
        [60, T('第一次公開修正', 'First public revision', '最初の公式な修正'), '-', T('已公開', 'Published', '公表済み')],
        [118, T('委託單一決定性研究', 'Single decisive study commissioned', '決定的研究1件を委託'), '-', T('結果已提交本會', 'Result laid before the Council', '結果は本理事会に提出済み')],
        [165, T('最終評估', 'Final assessment', '最終評価'), T('如報告所載', 'As stated in the report', '報告書に記載の通り'), T('今日審議', 'Before the Council today', '本日審議')],
      ],
      T('全部紀錄共 171 日、214 筆陳述；其中 31 筆事後修正，修正日期與理由均列於附件三。', 'The full ledger covers 171 days and 214 statements, of which 31 were later revised; dates and reasons for each revision are in Annex 3.', '全記録は171日間・陳述214件。うち31件が後に修正された。各修正の日付と理由は付属資料3に記載。')),
    'x.offer-deal': doc(
      T('星槎生技：合作備忘錄（草案）', 'Asterion Biosciences: memorandum of co-operation (draft)', 'アステリオン・バイオサイエンス：協力覚書（草案）'),
      T('一、本公司將於簽署後 24 小時內啟動全球回收，並設立受害者補償基金。\n二、本公司將向MYSTIC開放相關期間之全部紀錄。\n三、雙方同意於一切公開陳述中，以「製程偏差」「物流事件」描述相關事實，並避免使用具有法律評價意涵之用語，包括但不限於「隱瞞」「竄改」「過失」。\n四、本備忘錄之存在及內容應予保密。',
        '1. Within 24 hours of signature the Company will begin a worldwide recall and establish a compensation fund for those harmed.\n2. The Company will open to MYSTIC all records for the relevant period.\n3. The parties agree that in all public statements the relevant facts shall be described as "process deviation" or "logistics event", and that terms carrying legal characterisation shall be avoided, including but not limited to "concealment", "falsification" and "negligence".\n4. The existence and contents of this memorandum shall be confidential.',
        '一、当社は署名後24時間以内に全世界での回収を開始し、被害者補償基金を設立する。\n二、当社は当該期間の全記録をMYSTICに開示する。\n三、両者は、あらゆる公的な陳述において関連事実を「工程上の逸脱」「物流上の事象」と表現し、法的評価を含意する用語（「隠蔽」「改ざん」「過失」を含むがこれらに限らない）の使用を避けることに合意する。\n四、本覚書の存在および内容は秘密とする。')),
    'x.offer-trade': doc(
      T('手寫便條（無署名）', 'Handwritten note (unsigned)', '手書きのメモ（署名なし）'),
      T('「第六節〈初期通報時序〉→ 移至附件九。\n『延遲』→『時序差異』\n『未依規定通報』→『通報程序進行中』\n表 6-2（各國通報日與首例發病日之間隔）→ 刪除，或改為區域合計。\n\n以上調整後，三票可確保。\n\n沒有人要求更動任何事實。」',
        '"Section 6, \'Chronology of early notification\': move to Annex 9.\n\'Delay\' to read \'difference in timing\'.\n\'Did not notify as required\' to read \'notification in process\'.\nTable 6-2 (interval from first onset to notification, by country): delete, or give regional totals.\n\nWith these changes, three votes are assured.\n\nNobody is asking for any fact to be altered."',
        '「第6節『初期通報の時系列』→ 付属資料9へ移す。\n『遅延』→『時期の相違』\n『規定通りに通報せず』→『通報手続き進行中』\n表6-2（各国の初発例発症日から通報日までの間隔）→ 削除、または地域別合計に変更。\n\n以上の調整で、3票は確保できる。\n\n事実の変更は、誰も求めていない」')),
    'x.agenda': doc(
      T('全球衛生安全理事會　第 41 次特別會議　議程', 'Global Health Security Council: 41st special session: order of business', '世界健康安全保障理事会　第41回特別会合の議事次第'),
      T('一、事件 31-117 之最終評估（MYSTIC副指揮官報告）\n二、質詢\n三、外部證人陳述（全球生物威脅評估中心）\n四、歸責與究責事項\n五、附件之提交\n六、表決：MYSTIC授權之延續\n\n旁聽：受影響會員國代表、家屬代表、經認證之媒體。',
        '1. Final assessment of event 31-117 (report by the MYSTIC deputy commander)\n2. Questions\n3. Statement by an external witness (Global Biothreat Assessment Center)\n4. Matters of attribution and accountability\n5. Tabling of annexes\n6. Vote: renewal of the MYSTIC mandate\n\nIn attendance: representatives of affected member states, representatives of families, accredited press.',
        '一、事案31-117の最終評価（MYSTIC副指揮官による報告）\n二、質疑\n三、外部証人の陳述（グローバル生物脅威評価センター）\n四、原因の帰属および責任に関する事項\n五、付属資料の提出\n六、採決：MYSTICの権限の延長\n\n傍聴：影響を受けた加盟国の代表、遺族代表、認定を受けた報道機関。')),
    'x.leak': doc(
      T('外洩檔案（真實性評估摘要）', 'The leaked file (summary of authenticity assessment)', '流出ファイル（真正性評価の要約）'),
      T('來源：匿名，經三家媒體同步刊出。\n內容：一頁表單，載有某國國家實驗室之內部編號與菌株代號。\n\n評估：\n一、編號格式為該機構二〇二九年以前所用；現行格式不同。\n二、表單字體與該機構已知真實文件不符。\n三、所載菌株為全球四十餘個菌種中心均有保存之通用參考株，無法指向任何單一持有者。\n\n結論：本文件不足以支持任何歸責。亦不足以排除任何一方。\n文件出現的時機與方式，本身值得調查。',
        'Source: anonymous; published simultaneously by three outlets.\nContent: a one-page form bearing an internal code of a state laboratory and a strain designation.\n\nAssessment:\n1. The code format is that used by the institution before 2029; the present format differs.\n2. The typeface does not match documents of the institution known to be genuine.\n3. The strain named is a common reference strain held by forty-odd culture collections worldwide and points to no single holder.\n\nConclusion: this document supports no attribution. Nor does it exclude any party.\nThe timing and manner of its appearance themselves merit investigation.',
        '出所：匿名。3つの報道機関が同時に掲載。\n内容：1ページの書式。ある国の国立研究所の内部コードと菌株名が記載されている。\n\n評価：\n一、コードの書式は同機関が2029年以前に使用していたもので、現行の書式とは異なる。\n二、書体が、同機関の本物と確認されている文書と一致しない。\n三、記載の菌株は、世界の40余りの菌株保存機関が保有する一般的な標準株であり、特定の保有者を指し示さない。\n\n結論：本文書は、いかなる帰属も支持しない。いずれの当事者も除外しない。\n文書が現れた時期と方法そのものが、調査に値する。')),
    'x.cuttings': doc(
      T('剪報（七國，同一週）', 'Press cuttings (seven countries, one week)', '新聞の切り抜き（7か国、同じ週）'),
      T('「港口放行的那一天：誰簽的字？」\n「專家早就警告過——為什麼沒有人聽？」\n「他們把病帶進來」（配圖：某一群人的市場）\n「藥廠知情？內部文件曝光」\n「MYSTIC錯了四個月」\n「農民：我們是代罪羔羊」\n「部長該下台嗎？本報民調」\n\n（七則標題指向七個不同的對象。）',
        '"The day the port let her go: who signed?"\n"Experts warned long ago. Why did nobody listen?"\n"They brought the disease in" (pictured: one community\'s market)\n"Did the drug firm know? Internal papers revealed"\n"MYSTIC was wrong for four months"\n"Farmers: we are the scapegoats"\n"Should the minister go? Our poll"\n\n(Seven headlines point at seven different targets.)',
        '「港が船を通した日：署名したのは誰か」\n「専門家は以前から警告していた——なぜ誰も聞かなかったのか」\n「病気を持ち込んだのは彼らだ」（写真：ある集団の市場）\n「製薬会社は知っていた？　内部文書が明るみに」\n「MYSTICは4か月間、誤っていた」\n「農家：我々はスケープゴートだ」\n「大臣は辞任すべきか　本紙世論調査」\n\n（7本の見出しが、7つの異なる相手を指している。）')),
    'x.annex17': doc(
      T('附件十七：社區紀錄（屏東，退休公衛護理長）', 'Annex 17: community record (retired public health head nurse, Pingtung)', '付属資料17：地域の記録（屏東、退職した保健師長）'),
      T('「你們的電腦要等人去醫院才算數。我的本子，從他們不去田裡那天就開始算。\n\n我不是要說誰做錯。我是要說，我寫的東西，沒有地方可以交。衛生所有表格，表格上沒有我看到的那一欄。\n\n下一次，請不要等到它有名字。」\n\n——勒法吾斯・嘉瑪發，口述，二〇三一年八月',
        '"Your computers count a person when he reaches the hospital. My book counts from the day he does not go to his field.\n\nI am not here to say who did wrong. I am here to say that there was nowhere to hand in what I wrote. The health station has forms. The forms have no box for what I saw.\n\nNext time, please do not wait until it has a name."\n\nLjavaus Tjamatjakan, oral statement, August 2031',
        '「あんたたちのコンピュータは、病院に来た人しか数えない。あたしの帳面は、畑に出なくなった日から数える。\n\n誰が間違ったかを言いたいんじゃない。あたしが書いたものには、出す先がなかった、と言いたいんだ。衛生所には書式がある。その書式に、あたしが見たものを書く欄はない。\n\n次は、名前がつくまで待たないでおくれ」\n\n——ラヴァウス・チャマチャカン、口述、2031年8月')),
  },
  debrief: {
    history: T(
      '本章為虛構，所描繪的壓力則是真實的。二〇〇三年SARS之後，台灣、香港、加拿大都進行了公開檢討；加拿大的坎貝爾委員會報告以「預警原則」為核心結論。二〇一五年西非伊波拉之後的多份獨立檢討，直指通報延遲與政治顧慮。二〇〇一年美國炭疽信件事件的調查歷時七年，其間一位科學家被公開指為「關係人」，後來獲得政府賠償——過早指名的代價是真實的。疫情中把疾病與特定族群、地方掛勾所造成的傷害，也促使世界衛生組織於二〇一五年訂出新疾病的命名原則。',
      'This chapter is fiction; the pressures in it are real. After SARS in 2003, Taiwan, Hong Kong and Canada each held public reviews; Canada\'s Campbell Commission took the precautionary principle as its central conclusion. Several independent reviews after the West African Ebola epidemic pointed plainly at delayed notification and political hesitation. The inquiry into the 2001 anthrax letters in the United States lasted seven years, in the course of which one scientist was publicly called a "person of interest" and later received a settlement from the government: the price of naming too soon is real. The harm done when a disease is tied to a particular people or place also led the World Health Organization in 2015 to set principles for naming new diseases.',
      '本章はフィクションだが、描かれた圧力は現実のものだ。2003年のSARSの後、台湾、香港、カナダはそれぞれ公開の検証を行った。カナダのキャンベル委員会報告は「予防原則」を中心的な結論とした。西アフリカのエボラ流行後の複数の独立検証は、通報の遅れと政治的な躊躇を率直に指摘した。2001年の米国炭疽菌事件の捜査は7年に及び、その間に一人の科学者が公に「重要参考人」と名指しされ、後に政府から和解金を受け取った。早すぎる名指しの代価は現実のものだ。病気を特定の人々や土地と結びつけることの害は、2015年に世界保健機関が新しい疾患の命名原則を定める契機にもなった。'),
    lessons: [
      T('先說已知與根據，再說未知，再說行動，最後說何時更新、什麼會讓你改口。', 'Say what is known and on what grounds, then what is not known, then what is being done, then when you will report again and what would change your account.', '分かっていることと根拠、分かっていないこと、行っていること、そして次の報告時期と見解を改める条件、の順に述べる。'),
      T('「相容」不是「證明」。歸責需要排除其他合理解釋。', '"Consistent with" is not "demonstrates". Attribution requires that the other reasonable explanations be excluded.', '「両立する」は「証明する」ではない。責任の帰属には、他の合理的な説明の排除が要る。'),
      T('究責要對準決定與制度，並附上紀錄；一個名字不是答案。', 'Direct accountability at decisions and systems, with the record attached. A name is not an answer.', '責任は、記録を添えて、決定と制度に向ける。名前一つは、答えではない。'),
      T('機構的可信度來自公開的對錯紀錄，而不是來自從不出錯。', 'An institution\'s credibility comes from a public record of being right and wrong, not from never being wrong.', '機関の信頼は、誤らないことからではなく、正誤の公開記録から生まれる。'),
    ],
    sources: [
      'Campbell A. The SARS Commission: Spring of Fear. Final Report. Ontario, 2006',
      'Moon S et al. Will Ebola change the game? Ten essential reforms before the next pandemic. Lancet 2015',
      'National Research Council. Review of the scientific approaches used during the FBI\'s investigation of the 2001 anthrax letters. National Academies Press, 2011',
      'WHO. Best practices for the naming of new human infectious diseases, 2015',
      'WHO. Outbreak communication guidelines, 2005',
    ],
    dramatized: T('全球衛生安全理事會、MYSTIC、所有人物與表決皆為虛構。本章前夜的提議與下午的質詢隨隱藏的「真相包」而異。', 'The Global Health Security Council, MYSTIC, every person and the vote are invented. The offer on the eve and the afternoon\'s question vary with the hidden truth package.', '世界健康安全保障理事会、MYSTIC、すべての人物と採決は架空である。前夜の申し出と午後の質問は、隠された「真相パッケージ」によって変わる。'),
  },
};
