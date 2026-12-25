// 「幽靈疫情」 Chapter 4 — 紙本之夜 / Paper Night (Act II).
// A medical centre's information systems stop on the very night the posts peak. Seen from the wards, every variant
// looks the same for the first hour. What it IS differs: in H it is extortion that covers something else; elsewhere
// the systems were isolated as a precaution. Either way the patients are real, and the risk accumulates (threshold).
import { T, ch, scene, fork, deduce, ending, doc, table, VARIANT_VARS } from '../helpers.js';

const SU = T('蘇芷寧', 'Su Chih-ning', '蘇芷寧');
const WEI = T('魏以珊', 'Wei Yi-shan', '魏以珊');
const NS = T('夜班護理長', 'Night nursing supervisor', '夜勤看護師長');

export default {
  id: 'cf.ph-04-paper-night',
  kind: 'mystery',
  structure: 'threshold',
  era: { year: 2033, place: T('臺中', 'Taichung', '台中'), lat: 24.16, lon: 120.65 },
  title: T('紙本之夜', 'Paper Night', '紙の夜'),
  subtitle: T('幽靈疫情・第二幕', 'PHANTOM OUTBREAK: Act II', '幻影のアウトブレイク・第二幕'),
  teaser: T('晚上十一點四十分，醫學中心的螢幕停了。同一個小時，網路上說這家醫院「有病例」。九百張病床上的人是真的。',
    'At 23:40 the screens of a medical centre stop. In the same hour the internet says that this hospital "has cases". The people in its nine hundred beds are real.',
    '午後11時40分、医療センターの画面が止まった。同じ1時間のうちに、ネットはこの病院に「患者がいる」と言い始めた。900床にいる人々は、本物だ。'),
  pov: T('蘇芷寧，醫學中心資訊長', 'Su Chih-ning, chief information officer of a medical centre', '蘇芷寧　医療センター最高情報責任者'),
  difficulty: 3, minutes: 13,
  tags: ['downtime-procedures', 'hospital', 'continuity', 'patient-safety', 'hybrid-threat'],
  clock: { unit: 'hour', budget: 8, label: T('距離早班交班', 'Hours until the day shift', '日勤の引き継ぎまで') },
  vars: { ...VARIANT_VARS, risk: 0 },
  start: 'n.night',
  nodes: {
    'n.night': scene(
      T('晚上十一點四十分，你的手機同時響了三種鈴聲。\n\n急診：掛號畫面不動。藥局：自動調劑櫃打不開。檢驗科：報告發不出去。\n\n你到機房的時候，值班工程師指著監控牆。牆上不是紅的，是灰的。灰色的意思是：連壞了沒有，都不知道。\n\n你是資訊長。這棟樓裡有九百一十二個住院病人，其中六十一個在加護病房。',
        'At 23:40 your telephone rings in three tones at once.\n\nEmergency: the registration screen has frozen. Pharmacy: the automated dispensing cabinets will not open. Laboratory: reports cannot be released.\n\nWhen you reach the machine room the duty engineer points at the monitoring wall. It is not red. It is grey. Grey means that nobody knows even whether anything is broken.\n\nYou are the chief information officer. There are 912 inpatients in this building, sixty-one of them in intensive care.',
        '午後11時40分、あなたの携帯が3種類の着信音で同時に鳴った。\n\n救急：受付画面が動かない。薬局：自動調剤庫が開かない。検査科：報告が出せない。\n\n機械室に着くと、当直のエンジニアが監視パネルを指さした。壁は赤くない。灰色だ。灰色とは、壊れているのかどうかさえ分からない、という意味である。\n\nあなたは最高情報責任者だ。この建物には入院患者が912人、うち61人が集中治療室にいる。'),
      'n.d-first', { mood: 'crisis', show: ['x.card'] }),
    'n.d-first': deduce(
      T('接下來一小時，請把這四件事排出先後。',
        'Put these four things in order for the next hour.',
        'これからの1時間について、次の四つを優先順に並べよ。'),
      'order',
      [['d', T('開始搶修與復原系統', 'Begin repairing and restoring the systems', 'システムの修復と復旧に着手する')],
        ['b', T('派人走遍病房，逐床確認高風險輸注、呼吸器與下一劑給藥時間', 'Send people round every ward to confirm, bed by bed, high-risk infusions, ventilators and the time of the next dose', '全病棟を回らせ、高リスクの点滴、人工呼吸器、次回投与時刻を病床ごとに確認する')],
        ['a', T('宣布全院「系統停機」，啟用紙本作業包', 'Declare hospital-wide "system downtime" and bring out the paper packs', '全院に「システム停止」を宣言し、紙の業務キットを使い始める')],
        ['c', T('通知衛生局與緊急醫療調度：本院目前狀態', 'Tell the health bureau and ambulance dispatch what state the hospital is in', '保健局と救急指令に、当院の現状を伝える')]],
      ['a', 'b', 'c', 'd'],
      T('資訊人的本能是先修。但是系統停一小時不會死人，一劑沒人知道該不該給的胰島素會。先讓全院知道「現在是紙本」，這樣沒有人會等螢幕回來；再去確認最不能出錯的那些病床；然後讓外面的人知道不要把病人往這裡送。修系統排最後，不是因為它不重要，而是因為其他三件事，只有現在做才有用。',
        'The instinct of an information officer is to repair first. But an hour without systems kills nobody; one dose of insulin that nobody knows whether to give can. First let the whole hospital know that it is on paper, so that nobody waits for a screen to return. Then confirm the beds where an error would matter most. Then let those outside know not to send patients here. Repair comes last, not as the least important, but because the other three are of use only if done now.',
        '情報部門の人間の本能は、まず直すことだ。だが、システムが1時間止まっても人は死なない。打つべきかどうか誰にも分からない1回分のインスリンは、人を死なせ得る。まず全院に「今は紙だ」と知らせる。そうすれば、誰も画面の復帰を待たない。次に、最も誤りの許されない病床を確認する。それから、外部に、ここへ患者を送らないよう知らせる。修復が最後なのは、重要でないからではない。他の三つは、今やらなければ意味がないからだ。'),
      'n.paper'),
    'n.paper': scene(
      T('停機作業包是每個護理站一個紅色資料夾：空白醫囑單、給藥紀錄單，還有一張「最近一次住院病人清單」。\n\n夜班護理長把十二樓的那張拿給你看。列印時間：下午五點四十分。六個小時前。\n\n「這六個小時，十二樓轉進三床、轉出兩床，改了四個人的胰島素劑量。」她說。「紙上都沒有。我的人記得一部分。」',
        'The downtime pack is a red folder at each nursing station: blank order sheets, medication charts, and a "most recent inpatient list".\n\nThe night nursing supervisor shows you the one from the twelfth floor. Printed at 17:40. Six hours ago.\n\n"In those six hours the twelfth floor took three transfers in and sent two out, and four patients had their insulin changed," she says. "None of it is on the paper. My people remember some of it."',
        '停止時用の業務キットは、各ナースステーションに一冊ある赤いファイルだ。白紙の指示票、与薬記録票、そして「直近の入院患者一覧」が入っている。\n\n夜勤の看護師長が、12階のものを見せてくれた。印刷時刻は午後5時40分。6時間前だ。\n\n「この6時間に、12階では転入が3床、転出が2床、インスリンの量を変えた人が4人います」と彼女は言った。「紙にはどれも載っていません。うちのスタッフが、一部は覚えています」'),
      [
        ch('walk', 'n.walk', T('全院走一遍：每個護理站兩人一組，逐床對人、對藥、對手圈', 'Walk the whole hospital: two to a nursing station, checking patient, drug and wristband at every bed', '全院を回る。各ナースステーション二人一組で、病床ごとに本人、薬、リストバンドを照合する'), { cost: { time: 2 }, points: 5 }),
        ch('print', 'n.print', T('先用下午的清單，有疑問的再個別確認', 'Work from the afternoon list and confirm individually where there is doubt', 'まず午後の一覧を使い、疑問のあるものだけ個別に確認する'), { add: { risk: 2 } }),
      ], { mood: 'tension', speaker: NS, show: ['x.census'] }),
    'n.walk': scene(
      T('兩個小時。四十一個護理站，每一床都有人站在床邊，唸手圈，對輸液幫浦上的數字，問清醒的病人：「你今天晚上打過針了嗎？」\n\n對出十七處和下午清單不一樣的地方。其中三處，是劑量。\n\n護理長把手寫的新清單貼在護理站的玻璃上。「現在這張是真的。」她說。「因為每一行都有人簽名。」',
        'Two hours. Forty-one nursing stations, and at every bed somebody stands, reads the wristband, checks the figure on the infusion pump, and asks the patients who are awake: "Have you had your injection tonight?"\n\nSeventeen points differ from the afternoon list. Three of them are doses.\n\nThe supervisor tapes the new handwritten list to the glass of the station. "This one is true now," she says. "Every line has a signature."',
        '2時間。41のナースステーションで、すべての病床の脇に誰かが立ち、リストバンドを読み上げ、輸液ポンプの数値を照合し、起きている患者に尋ねた。「今夜、注射はもう打ちましたか」\n\n午後の一覧と食い違う点が17か所見つかった。うち3か所は、投与量だった。\n\n看護師長は、手書きの新しい一覧をナースステーションのガラスに貼った。「今は、これが本物です」と彼女は言った。「どの行にも、署名がありますから」'),
      'n.ed', { mood: 'hope', speaker: NS }),
    'n.print': scene(
      T('下午的清單影印了四十一份，發下去。大部分是對的。\n\n凌晨兩點，九樓的護理師打電話到機房，聲音很緊：「十四床的胰島素，紙上寫十二單位。我記得傍晚醫師改過，可是我不確定改成多少。原本的醫囑在系統裡。」\n\n你沒有答案。系統裡有，而系統是灰色的。',
        'Forty-one copies of the afternoon list go out. Most of it is right.\n\nAt two in the morning a nurse on the ninth floor rings the machine room, her voice tight. "Bed fourteen\'s insulin: the paper says twelve units. I remember the doctor changing it in the evening, but I am not sure to what. The order itself is in the system."\n\nYou have no answer. The system has it, and the system is grey.',
        '午後の一覧を41部コピーして配った。大半は正しかった。\n\n午前2時、9階の看護師が機械室に電話してきた。声が張りつめている。「14床のインスリン、紙には12単位とあります。夕方に先生が変更したのを覚えているんですが、いくつに変えたのか、確信がありません。元の指示はシステムの中です」\n\nあなたには答えがない。システムにはある。そのシステムは、灰色だ。'),
      'n.ed', { mood: 'crisis' }),
    'n.ed': scene(
      T('急診的問題不在裡面，在外面。\n\n十一點五十分起，候診區的人數每二十分鐘增加四十個。他們沒有生病。他們是看到貼文來的：貼文說這家醫院「已經收了白霧熱病人，院方封鎖消息」。\n\n急診主任：「檢傷四級五級佔九成。真正的胸痛和中風被淹在裡面。而且我現在沒有電腦可以叫號。」',
        'The trouble in the emergency department is not inside but outside.\n\nSince 23:50 the waiting area has grown by forty people every twenty minutes. They are not ill. They have come because of the posts, which say that this hospital "has already admitted Whitefog patients and is suppressing the news".\n\nThe head of emergency: "Nine in ten are triage level four or five. The real chest pains and strokes are drowning among them. And I have no computer to call numbers with."',
        '救急外来の問題は、中ではなく外にあった。\n\n午後11時50分以降、待合の人数は20分ごとに40人ずつ増えている。彼らは病気ではない。投稿を見て来たのだ。投稿には、この病院が「すでに白霧熱の患者を受け入れ、情報を封鎖している」とある。\n\n救急部長が言う。「トリアージ4と5が9割です。本物の胸痛と脳卒中が、その中に埋もれています。しかも今、番号を呼ぶためのコンピューターがありません」'),
      [
        ch('tent', 'n.what', T('大門外設紙本檢傷站：兩位資深護理師站第一線，分流輕症', 'A paper triage desk outside the main door: two senior nurses at the front, turning the minor cases aside', '正面玄関の外に紙のトリアージ窓口を設ける。ベテラン看護師2人が最前線に立ち、軽症を振り分ける'), { cost: { time: 1 }, points: 4 }),
        ch('divert', 'n.what', T('請緊急醫療調度將救護車轉送他院', 'Ask ambulance dispatch to divert to other hospitals', '救急指令に、救急車の他院への搬送変更を要請する'), { cost: { time: 1 }, add: { risk: 1 }, hint: T('最近的另一家醫學中心在二十五分鐘車程外。', 'The nearest other medical centre is twenty-five minutes away by road.', '最寄りの別の医療センターは、車で25分の距離にある。') }),
        ch('doors', 'n.what', T('急診暫停收治，只留搶救室', 'Close emergency to new arrivals, keeping only resuscitation', '救急の新規受け入れを止め、蘇生室のみを残す'), { add: { risk: 2 } }),
      ], { mood: 'crisis', show: ['x.ed'] }),
    'n.what': scene(
      T('凌晨一點二十分。你終於有五分鐘可以問那個從一開始就該問的問題：這到底是什麼？',
        'Twenty past one. At last you have five minutes for the question that should have come first: what is this, in fact?',
        '午前1時20分。最初に問うべきだった問いに、ようやく5分を割ける。これは、いったい何なのか。'),
      fork({ 'n.note': 'h', 'n.isolated': 'abcdefg' }), { mood: 'tension' }),
    'n.note': scene(
      T('一點二十二分，全院還亮著的螢幕同時換成同一個畫面。\n\n一個金額。一個期限。一份附件：一位真實病人的病歷，三頁。\n\n你把那段文字讀了兩遍。它從頭到尾沒有提到疫情，沒有提到白霧熱，沒有提到政府。它只談錢。\n\n院長在五分鐘後打來：「董事會的意思是，付。九百個病人，我們賭不起。」',
        'At 01:22 every screen in the hospital that is still lit changes to the same picture.\n\nA sum. A deadline. One attachment: the record of a real patient, three pages.\n\nYou read the text twice. From beginning to end it does not mention the outbreak, does not mention Whitefog, does not mention the government. It talks about money and nothing else.\n\nThe superintendent rings five minutes later. "The board\'s view is: pay. Nine hundred patients. We cannot gamble."',
        '午前1時22分、院内でまだ点いていた画面が、一斉に同じ表示に切り替わった。\n\n金額が一つ。期限が一つ。添付が一つ。実在する患者の診療録、3ページ。\n\nあなたはその文面を二度読んだ。最初から最後まで、流行にも、白霧熱にも、政府にも触れていない。語っているのは、金のことだけだ。\n\n5分後、院長から電話が入った。「理事会の意向は、支払う、です。患者は900人。賭けはできません」'),
      [
        ch('cert', 'n.gateway', T('先打給資安應變小組，並請工程師確認：除了被鎖住的，還有什麼在動？', 'Ring the cyber response cell first, and have the engineers check: apart from what is locked, what is still moving?', 'まずサイバー対応班に電話し、エンジニアに確認させる。ロックされたもの以外に、何が動いているのか'), { cost: { time: 1 }, points: 6 }),
        ch('pay', 'n.e-paid', T('同意院長：付', 'Agree with the superintendent: pay', '院長に同意する。支払う')),
        ch('restore', 'n.d-public', T('不付；直接用昨晚的備份還原', 'Do not pay; restore at once from last night\'s backup', '支払わない。昨夜のバックアップから直ちに復元する'), { add: { risk: 2 }, hint: T('最快。沒有人檢查過那份備份是否乾淨。', 'The quickest way. Nobody has checked whether that backup is clean.', '最も早い。そのバックアップが汚染されていないか、誰も確認していない。') }),
      ], { mood: 'crisis', show: ['x.note'] }),
    'n.gateway': scene(
      T('魏以珊在第二聲就接了。她聽完，問了一個你沒想到的問題：「你們的健保申報閘道，現在是停的還是動的？」\n\n工程師去看了。它是動的。它是整個機房裡唯一還在正常運作的東西，而且比平常忙得多。\n\n「所有人都在看螢幕上那張勒索信。」魏以珊說。「我比較在意沒有人在看的那一臺。先不要動它，我的人四十分鐘到。還有，付不付是你們的決定，但我的建議是不付：付了，不保證拿得回來；而被拿走的東西，付了也不會還。信心：高。」',
        'Wei Yi-shan answers on the second ring. She hears you out and asks a question you did not expect. "Your insurance-claims gateway: is it stopped or running?"\n\nAn engineer goes to look. It is running. It is the one thing in the machine room still working normally, and it is far busier than usual.\n\n"Everybody is looking at the ransom note on the screens," Wei says. "I am more interested in the machine nobody is looking at. Leave it as it is for now; my people will be with you in forty minutes. One more thing. Whether to pay is your decision, but my advice is not to: paying guarantees no recovery, and what has been taken is not returned by paying. Confidence: high."',
        '魏以珊は2コール目で出た。話を聞き終えると、あなたが予想していなかったことを尋ねた。「そちらの健保請求ゲートウェイは今、止まっていますか、動いていますか」\n\nエンジニアが見に行った。動いていた。機械室の中で唯一、正常に稼働を続けているもので、しかも普段よりはるかに忙しく動いている。\n\n「皆さん、画面の脅迫文を見ています」と魏以珊は言った。「私が気になるのは、誰も見ていない方の1台です。ひとまず触らないでください。うちの者が40分で着きます。それと、支払うかどうかはそちらの判断ですが、私の助言は、支払わないことです。支払っても復旧の保証はなく、持ち出されたものは、支払っても戻りません。確度：高」'),
      [
        ch('hold', 'n.d-public', T('不付。逐區檢查後再還原，在那之前全院維持紙本', 'Do not pay. Restore area by area after checking; the whole hospital stays on paper until then', '支払わない。区画ごとに点検してから復元し、それまでは全院を紙で運用する'), { points: 5 }),
        ch('pay', 'n.e-paid', T('還是付：董事會已經決定了', 'Pay all the same: the board has decided', 'それでも支払う。理事会はすでに決めている')),
      ], { mood: 'tension', speaker: WEI }),
    'n.isolated': scene(
      T('沒有勒索信。沒有任何訊息。\n\n一點二十五分，魏以珊回電：「我先講我知道的。維護廠商在十一點三十一分發了一份通知，說它自己的遠端維護環境可能有狀況，然後把它對所有客戶醫院的連線一次切斷。你們的系統有一半的功能要經過那條線做驗證，所以停了。」\n\n「所以我們沒有被攻擊？」\n\n「我沒有這樣說。我說的是：你們停機的直接原因，是預防性的隔離。至於隔離之前有沒有東西進來過，我不知道。信心：低。」\n\n網路上，這一段已經變成：「醫院被駭，病人正在死亡。」',
        'There is no ransom note. No message of any kind.\n\nAt 01:25 Wei Yi-shan rings back. "First, what I know. At 23:31 the maintenance vendor issued a notice that its own remote-maintenance environment might be affected, and cut its links to every client hospital at one stroke. Half the functions of your systems authenticate over that link, so they stopped."\n\n"So we have not been attacked?"\n\n"I did not say that. I said that the immediate cause of your stoppage is a precautionary isolation. Whether anything came in before the isolation, I do not know. Confidence: low."\n\nOnline this has already become: "Hospital hacked, patients dying."',
        '脅迫文はない。メッセージは一切ない。\n\n午前1時25分、魏以珊から折り返しの電話が入った。「まず、分かっていることを申し上げます。保守業者が午後11時31分に通知を出しました。自社の遠隔保守環境に問題が生じた可能性がある、と。そして、顧客の全病院への接続を一斉に遮断しました。そちらのシステムは機能の半分がその回線経由で認証を行うので、止まったのです」\n\n「では、うちは攻撃されていないんですね」\n\n「そうは言っていません。申し上げたのは、停止の直接の原因は予防的な隔離だ、ということです。隔離の前に何かが入り込んでいたかどうかは、分かりません。確度：低」\n\nネット上では、この件はすでにこうなっている。「病院がハッキングされ、患者が死につつある」'),
      [
        ch('verify', 'n.d-public', T('維持紙本，等資安小組逐一檢查後再接回', 'Stay on paper and reconnect only as the cyber cell clears each system', '紙の運用を続け、サイバー対応班が一つずつ点検した後に再接続する'), { cost: { time: 2 }, points: 5 }),
        ch('reconnect', 'n.d-public', T('請廠商立刻恢復連線：既然只是預防，就沒有理由讓九百個病人陪著等', 'Ask the vendor to restore the link at once: if it is only a precaution, nine hundred patients need not wait on it', '業者に直ちに接続を戻させる。予防にすぎないなら、900人の患者を待たせる理由はない'), { add: { risk: 2 }, hint: T('兩小時內恢復正常。如果裡面是乾淨的。', 'Back to normal inside two hours. If it is clean in there.', '2時間以内に平常に戻る。中が汚染されていなければ、だが。') }),
      ], { mood: 'tension', speaker: WEI, show: ['x.vendor'] }),
    'n.d-public': deduce(
      T('凌晨三點，公關室問：外面在傳「醫院被駭，病人正在死亡」。醫院今晚對外該說哪一句？',
        'At three in the morning the press office asks: word outside is "hospital hacked, patients dying". Which line should the hospital give tonight?',
        '午前3時、広報室が尋ねる。外では「病院がハッキングされ、患者が死につつある」と言われている。今夜、病院は対外的にどう述べるべきか。'),
      'single',
      [['a', T('「本院一切正常，請勿聽信謠言。」', '"All is normal at this hospital. Do not believe rumours."', '「当院はすべて正常です。噂を信じないでください」')],
        ['b', T('「本院資訊系統自昨晚十一點四十分起停機，目前以紙本作業。急重症照常收治。截至凌晨三點，無病人因此受到傷害。上午八點再說明。」', '"This hospital\'s information systems have been down since 23:40 and we are working on paper. Emergencies and the critically ill are being treated as usual. As of 03:00 no patient has come to harm as a result. We shall speak again at 08:00."', '「当院の情報システムは昨夜11時40分から停止しており、現在は紙で運用しています。救急・重症は通常どおり受け入れています。午前3時現在、これによる患者への被害はありません。午前8時に改めて説明します」')],
        ['c', T('「本院遭境外駭客攻擊。」', '"This hospital has been attacked by hackers from abroad."', '「当院は国外のハッカーによる攻撃を受けました」')],
        ['d', T('不回應', 'No comment', '回答しない')]],
      ['b'],
      T('「一切正常」是假的，門口三百個人都看得到護理師拿著紙板在叫名字。「境外駭客」是你不知道的事。不回應，就是讓那句「病人正在死亡」獨自在外面跑。乙版只說了四件你查證過的事，並且附上時間：停機是事實、紙本是事實、急重症照收是事實、截至三點沒有人受害是事實。',
        '"All is normal" is false, and the three hundred at the door can see nurses calling names from clipboards. "Hackers from abroad" is something you do not know. No comment leaves "patients dying" to run about by itself. Version B says four things you have verified, each with its time: the stoppage is a fact, paper working is a fact, emergencies being treated is a fact, and nobody harmed as of three o\'clock is a fact.',
        '「すべて正常」は嘘だ。玄関の300人には、看護師がクリップボードを手に名前を呼んでいるのが見えている。「国外のハッカー」は、あなたの知らないことだ。回答しなければ、「患者が死につつある」という言葉を、外で独り歩きさせることになる。乙版が述べているのは、確認済みの四つの事柄だけで、時刻も添えてある。停止は事実、紙での運用は事実、救急・重症の受け入れは事実、3時現在で被害者がいないことも事実だ。'),
      'n.dawn'),
    'n.dawn': scene(
      T('天亮了。早班的人從停車場走進來，在門口被塞了一張手寫的交班單。\n\n夜班護理長把整夜的異常事件單放在你桌上。你一張一張數。',
        'Daybreak. The day shift comes in from the car park and has a handwritten handover sheet pressed on it at the door.\n\nThe night supervisor lays the night\'s incident forms on your desk. You count them one at a time.',
        '夜が明けた。日勤の職員が駐車場から入ってきて、入口で手書きの引き継ぎ票を渡される。\n\n夜勤の看護師長が、一晩分のインシデント報告票をあなたの机に置いた。あなたは一枚ずつ数える。'),
      [
        ch('low', 'n.e-held', T('數完', 'The count', '数え終える'), { requires: [{ var: 'risk', op: '<=', value: 1 }] }),
        ch('mid', 'n.e-near', T('數完', 'The count', '数え終える'), { requires: [{ var: 'risk', op: '>=', value: 2 }, { var: 'risk', op: '<=', value: 3 }] }),
        ch('high', 'n.e-harm', T('數完', 'The count', '数え終える'), { requires: [{ var: 'risk', op: '>=', value: 4 }] }),
      ], { mood: 'calm', speaker: NS }),
    'n.e-held': ending('e.ph4-held', 'triumphant',
      T('每一行都有人簽名', 'A Signature on Every Line', 'どの行にも署名がある'),
      T('異常事件單：零張與給藥有關。\n\n九百一十二個病人，過了一個不知道自己過了什麼的晚上。門口的人潮在凌晨四點散去，兩位資深護理師在冷風裡站了五個小時。\n\n系統還沒有回來。你不知道它什麼時候回來，也還不知道這一切到底是什麼。但你知道一件事：這家醫院不靠螢幕，也知道每一張床上躺的是誰、下一劑是什麼、幾點給。\n\n交班的時候，護理長把那個紅色資料夾還給你。「下次演習，」她說，「清單請改成每兩小時印一次。」',
        'Incident forms: none concerning medication.\n\nNine hundred and twelve patients have passed a night without knowing what kind of night it was. The crowd at the door thinned at four; two senior nurses stood five hours in the cold wind.\n\nThe systems are not back. You do not know when they will be, nor yet what all this is. One thing you do know: without a screen, this hospital can still say who lies in every bed, what the next dose is, and at what hour.\n\nAt handover the supervisor returns the red folder. "At the next drill," she says, "have the list printed every two hours."',
        'インシデント報告：与薬に関するものは、ゼロ。\n\n912人の患者は、どんな夜だったかを知らないまま、その夜を越えた。玄関の人波は午前4時に引いた。ベテラン看護師2人が、寒風の中に5時間立ち続けた。\n\nシステムはまだ戻らない。いつ戻るのかも、これがいったい何なのかも、まだ分からない。だが一つだけ分かっている。この病院は、画面がなくても、どの病床に誰がいて、次の薬は何で、何時に投与するのかを把握している。\n\n引き継ぎの時、看護師長があの赤いファイルを返してきた。「次の訓練では」と彼女は言った。「一覧は2時間ごとに印刷するようにしてください」'),
      [['ev.s.06', 1], ['ev.h.01', 1], ['ev.h.02', 1], ['cyb.harm', -4], ['cyb.trust', 3], ['cyb.cred', 2], ['cyb.fog', -4], ['flag.paper_mode', 1], ['flag.hospital_held', 1], ['sys.his.downtime', 1]]),
    'n.e-near': ending('e.ph4-near', 'bittersweet',
      T('差一點', 'A Near Thing', 'あと一歩で'),
      T('異常事件單：四張。兩張是差點給錯的劑量，被第二個人攔下來。一張是延遲了九十分鐘的抗生素。一張是一位胸痛病人，在別家醫院的急診多等了二十五分鐘車程。\n\n沒有人死。有人差一點。\n\n你把四張單子攤在桌上。每一張都可以追到昨晚的某一個決定，而那個決定在當下都很合理：省兩個小時，省一些人力，快一點恢復正常。\n\n「差一點」不會出現在任何新聞裡。它只會出現在這四張紙上，和你接下來幾個晚上的睡眠裡。',
        'Incident forms: four. Two are doses that were nearly given wrong and stopped by a second person. One is an antibiotic ninety minutes late. One is a patient with chest pain who waited twenty-five minutes\' further drive at another hospital\'s emergency department.\n\nNobody died. Somebody nearly did.\n\nYou spread the four forms on the desk. Each can be traced to a decision of last night, and each decision seemed sensible when taken: two hours saved, some hands spared, normality a little sooner.\n\n"Nearly" will appear in no news report. It will appear on these four sheets, and in your sleep for the next few nights.',
        'インシデント報告：4件。2件は、あと少しで誤った量を投与するところを、二人目が止めたもの。1件は、90分遅れた抗菌薬。1件は、胸痛の患者が、車で25分先の別の病院の救急で余計に待たされたもの。\n\n誰も死ななかった。あと一歩だった人が、いた。\n\nあなたは4枚の報告票を机に広げた。どれも、昨夜のいずれかの判断にたどり着く。そしてどの判断も、その時点では理にかなっていた。2時間の節約、人手の節約、少しでも早い平常化。\n\n「あと一歩」は、どのニュースにも載らない。載るのはこの4枚の紙と、これから数日のあなたの眠りの中だけだ。'),
      [['ev.s.06', 1], ['ev.h.01', 1], ['cyb.harm', 3], ['cyb.fog', -2], ['flag.paper_mode', 1], ['flag.hospital_near_miss', 1], ['sys.his.downtime', 1]]),
    'n.e-harm': ending('e.ph4-harm', 'grim',
      T('十四床', 'Bed Fourteen', '14床'),
      T('異常事件單：十一張。\n\n第七張是九樓十四床。凌晨兩點四十分，依下午的清單給了胰島素。傍晚醫師其實已經把劑量減半。病人在四點十分被發現意識不清，現在在加護病房。\n\n網路上說這家醫院「病人正在死亡」的時候，那是假的。現在它有一部分是真的了。讓它變成真的的，不是貼文，也不是讓螢幕變灰的不管什麼東西。是昨晚幾個為了快一點而做的決定。\n\n護理長沒有看你。她在寫第十二張。',
        'Incident forms: eleven.\n\nThe seventh is bed fourteen on the ninth floor. At 02:40 insulin was given according to the afternoon list. The doctor had in fact halved the dose that evening. The patient was found confused at 04:10 and is now in intensive care.\n\nWhen the internet said that patients at this hospital were dying, it was false. Now part of it is true. What made it true was not the posts, nor whatever turned the screens grey. It was a few decisions last night made for the sake of speed.\n\nThe supervisor does not look at you. She is writing the twelfth.',
        'インシデント報告：11件。\n\n7枚目は、9階の14床だ。午前2時40分、午後の一覧に従ってインスリンが投与された。実際には、医師が夕方に投与量を半分に減らしていた。患者は4時10分に意識がもうろうとした状態で見つかり、今は集中治療室にいる。\n\nネットがこの病院で「患者が死につつある」と言った時、それは嘘だった。今、その一部が本当になった。それを本当にしたのは、投稿でも、画面を灰色にした何かでもない。昨夜、少しでも早くと下された、いくつかの判断だ。\n\n看護師長はあなたを見なかった。12枚目を書いている。'),
      [['ev.s.06', 1], ['ev.h.01', 1], ['cyb.harm', 9], ['cyb.trust', -5], ['cyb.cred', -2], ['flag.hospital_harm', 1], ['sys.his.assume', 1]]),
    'n.e-paid': ending('e.ph4-paid', 'pyrrhic',
      T('付了', 'Paid', '支払った'),
      T('早上六點，款項匯出。九點，收到一組據稱可以解鎖的東西。工程師試了一整天：大約六成的資料回得來，其餘的是壞的。\n\n醫院還是紙本作業了九天。\n\n第三天，柯乃文的報導登出來：〈醫學中心付了贖金〉。第四天，另外兩家醫院收到同樣的畫面，金額是你們的兩倍。\n\n魏以珊後來只跟你說了一句話：「那天晚上，你們的申報閘道一直是動的。你們付錢買回來的那些，不是他們要的東西。」',
        'At six in the morning the money goes. At nine something arrives that is said to unlock the files. The engineers work on it all day: about six-tenths of the data comes back, and the rest is damaged.\n\nThe hospital is on paper for nine days all the same.\n\nOn the third day Ko Nai-wen\'s report appears: "Medical centre paid ransom". On the fourth, two more hospitals see the same screen, with twice your figure on it.\n\nAfterwards Wei Yi-shan says one thing to you. "Your claims gateway was running that whole night. What you paid to get back was not what they were after."',
        '午前6時、送金された。9時、ロックを解除できるというものが届いた。エンジニアが丸一日かけて試した。戻ったのはデータの約6割で、残りは壊れていた。\n\n病院は結局、9日間、紙で運用した。\n\n3日目、柯乃文の記事が出た。「医療センター、身代金を支払う」。4日目、別の2病院に同じ画面が現れた。金額は、あなたたちの2倍だった。\n\n後日、魏以珊があなたに言ったのは、一言だけだ。「あの夜、そちらの請求ゲートウェイはずっと動いていました。皆さんがお金を払って取り戻したものは、彼らが欲しかったものではありません」'),
      [['ev.s.06', 1], ['ev.h.01', 1], ['cyb.funds', -12], ['cyb.cred', -4], ['cyb.harm', 4], ['cyb.fog', 2], ['flag.ransom_paid', 1], ['flag.paper_mode', 1]]),
  },
  exhibits: {
    'x.card': doc(
      T('護貝卡：資訊系統停機第一小時', 'Laminated card: the first hour of system downtime', 'ラミネートカード：システム停止の最初の1時間'),
      T('一、宣布。全院廣播「系統停機」。從這一刻起，沒有人等螢幕。\n二、紙本。每個護理站取出紅色資料夾。醫囑手寫、雙人核對、複誦。\n三、高風險。逐床確認：胰島素、抗凝血劑、升壓劑、鎮靜劑、化療、呼吸器、洗腎排程。\n四、檢驗與藥局。危急值以電話通報並複誦；藥局改人工調劑，雙人覆核。\n五、對外。通知衛生局與緊急醫療調度本院狀態；指定一人對外說明。\n六、紀錄。每一筆紙本醫囑與給藥，保留原件，待系統恢復後補登。\n\n（背面手寫：上次全院停機演習：兩年前。）',
        '1. Declare. Announce "system downtime" to the whole hospital. From this moment nobody waits for a screen.\n2. Paper. Every nursing station takes out the red folder. Orders by hand, checked by two people, read back.\n3. High risk. Confirm at each bed: insulin, anticoagulants, vasopressors, sedatives, chemotherapy, ventilators, dialysis schedule.\n4. Laboratory and pharmacy. Critical values by telephone, read back; pharmacy dispenses by hand with a second check.\n5. Outside. Tell the health bureau and ambulance dispatch the state of the hospital; name one person to speak publicly.\n6. Record. Keep the original of every paper order and administration for entry once the systems return.\n\n(Handwritten on the back: last hospital-wide downtime drill: two years ago.)',
        '1．宣言。全院放送で「システム停止」を告げる。この瞬間から、誰も画面を待たない。\n2．紙。各ナースステーションは赤いファイルを取り出す。指示は手書き、二人で照合、復唱する。\n3．高リスク。病床ごとに確認：インスリン、抗凝固薬、昇圧薬、鎮静薬、化学療法、人工呼吸器、透析の予定。\n4．検査と薬局。パニック値は電話で伝え、復唱する。薬局は手作業の調剤に切り替え、二人で監査する。\n5．対外。保健局と救急指令に当院の状況を伝える。対外説明の担当を一人決める。\n6．記録。紙の指示と与薬記録はすべて原本を保管し、システム復旧後に入力する。\n\n（裏面に手書き：前回の全院停止訓練は、2年前。）')),
    'x.census': table(
      T('十二樓：下午清單與實際情況', 'Twelfth floor: the afternoon list against the facts', '12階：午後の一覧と実際の状況'),
      [T('項目', 'Item', '項目'), T('17:40 列印清單', 'List printed 17:40', '17時40分印刷の一覧'), T('23:40 實際', 'Actual at 23:40', '23時40分の実際')],
      [
        [T('住院人數', 'Inpatients', '入院患者数'), 38, 39],
        [T('其後轉入', 'Transferred in since', 'その後の転入'), '-', 3],
        [T('其後轉出', 'Transferred out since', 'その後の転出'), '-', 2],
        [T('胰島素醫囑變更', 'Insulin orders changed', 'インスリン指示の変更'), '-', 4],
        [T('新開立抗凝血劑', 'Anticoagulants newly ordered', '抗凝固薬の新規指示'), '-', 1],
      ],
      T('全院四十一個護理站。下午清單為每日一次自動列印。', 'Forty-one nursing stations in the hospital. The afternoon list is printed automatically once a day.', '院内のナースステーションは41。午後の一覧は1日1回、自動で印刷される。')),
    'x.ed': table(
      T('急診到院人數（紙本檢傷登記）', 'Emergency arrivals (paper triage register)', '救急外来の来院数（紙のトリアージ台帳）'),
      [T('時段', 'Period', '時間帯'), T('到院', 'Arrivals', '来院数'), T('檢傷一至三級', 'Triage levels 1 to 3', 'トリアージ1〜3'), T('檢傷四至五級', 'Triage levels 4 to 5', 'トリアージ4〜5'), T('主訴含「白霧」', 'Complaint mentions "white fog"', '主訴に「白い霧」')],
      [['22:00-23:00', 21, 9, 12, 0], ['23:00-00:00', 64, 8, 56, 41], ['00:00-01:00', 131, 11, 120, 104], ['01:00-02:00', 118, 10, 108, 97]],
      T('一至三級（需緊急處置）的人數整晚持平。增加的全部是四至五級。', 'Levels 1 to 3 (needing urgent treatment) were level all night. The whole increase is in levels 4 and 5.', '1〜3（緊急処置を要する）の人数は一晩中横ばい。増加分はすべて4〜5である。')),
    'x.note': doc(
      T('螢幕上的訊息（01:22）', 'The message on the screens (01:22)', '画面上のメッセージ（午前1時22分）'),
      T('（畫面內容摘錄，資訊室抄錄）\n\n貴院檔案目前無法使用。\n金額：（略）\n期限：七十二小時。\n附件：一份病歷，三頁，確為本院真實病人。\n\n全文未提及疫情、政府或任何訴求。\n\n資訊室註：同一時間，另有六家醫院回報出現相同畫面。被點名「收治白霧熱病人」的醫院共七家。兩份名單完全相同。',
        '(Extract from the screen, copied down by the information office.)\n\nYour hospital\'s files are at present unavailable.\nSum: (omitted)\nDeadline: seventy-two hours.\nAttachment: one medical record, three pages, confirmed as a real patient of this hospital.\n\nNowhere does the text mention the outbreak, the government, or any demand other than money.\n\nInformation office note: at the same time six other hospitals report the same screen. Seven hospitals in all were named online as "treating Whitefog patients". The two lists are identical.',
        '（画面内容の抜粋。情報室が書き写したもの）\n\n貴院のファイルは現在、利用できません。\n金額：（省略）\n期限：72時間。\n添付：診療録1件、3ページ。当院の実在の患者のものと確認。\n\n文面は、流行にも、政府にも、金銭以外の要求にも一切触れていない。\n\n情報室注：同時刻、他の6病院からも同じ画面が出たとの報告がある。ネット上で「白霧熱の患者を受け入れている」と名指しされた病院は、計7つ。二つの一覧は、完全に一致する。')),
    'x.vendor': doc(
      T('資安狀況報告 第七號（01:25，電話口述抄錄）', 'Cyber situation report no. 7 (01:25, taken down from a telephone call)', 'サイバー状況報告 第7号（午前1時25分、電話での口述を筆記）'),
      T('一、已知：維護廠商於 23:31 通知客戶，其遠端維護環境「可能受影響」，並主動中斷對全部客戶院所之連線。\n二、已知：貴院停機之直接原因為該連線中斷。\n三、未知：中斷前是否有未經授權之存取。\n四、未知：同一廠商維護之其他系統是否受影響。\n五、網路流傳「醫院被駭、病人死亡」之說法：就本小組所知，無任何根據。\n\n建議：恢復連線前，請容本小組逐一檢視。此建議會讓貴院多維持紙本作業十二至二十四小時。這個代價由貴院承擔，決定權在貴院。\n\n歸因：無法判定。\n信心：低。',
        '1. Known: at 23:31 the maintenance vendor told its clients that its remote-maintenance environment "may be affected", and of its own accord cut its links to every client facility.\n2. Known: the immediate cause of your stoppage is the loss of that link.\n3. Not known: whether there was unauthorised access before the cut.\n4. Not known: whether other systems maintained by the same vendor are affected.\n5. The claim circulating online, "hospital hacked, patients dead": to this cell\'s knowledge, without any foundation.\n\nRecommendation: allow this cell to examine each system before links are restored. This will keep your hospital on paper for a further twelve to twenty-four hours. That cost falls on you, and the decision is yours.\n\nAttribution: cannot be determined.\nConfidence: low.',
        '1．既知：保守業者は23時31分、自社の遠隔保守環境が「影響を受けた可能性がある」と顧客に通知し、全顧客施設への接続を自ら遮断した。\n2．既知：貴院の停止の直接原因は、当該接続の遮断である。\n3．未知：遮断前に不正なアクセスがあったかどうか。\n4．未知：同じ業者が保守する他のシステムが影響を受けているかどうか。\n5．ネット上で流布している「病院がハッキングされ、患者が死亡」との言説：当班の知る限り、根拠は一切ない。\n\n勧告：接続を戻す前に、当班による個別の点検を認められたい。この勧告に従うと、貴院の紙での運用はさらに12〜24時間続く。その負担を負うのは貴院であり、決定権も貴院にある。\n\n帰属：判定不能。\n確度：低。')),
  },
  debrief: {
    history: T(
      '本章為虛構，但醫院資訊系統停擺的後果有真實紀錄。二〇一七年五月十二日，一起全球性的勒索軟體事件波及英格蘭的國民保健署：英國國家審計署的調查指出，至少八十個醫療信託受到影響，估計約一萬九千個門診與手術預約被取消，部分急診必須將病人轉送他院。二〇二一年五月十四日，愛爾蘭衛生服務署遭勒索軟體攻擊，全國醫療資訊系統停擺，院所回到紙本作業數週；事後的獨立檢討報告指出，平時的停機演練與紙本備援，決定了各院所受衝擊的程度。兩起事件中，官方的立場都是不支付贖金。',
      'This chapter is fiction, but what happens when hospital systems stop is on record. On 12 May 2017 a worldwide ransomware incident reached the National Health Service in England: the National Audit Office found that at least eighty trusts were affected, that an estimated 19,000 appointments and operations were cancelled, and that some emergency departments had to divert patients elsewhere. On 14 May 2021 Ireland\'s Health Service Executive was struck by ransomware; health information systems across the country went down and facilities worked on paper for weeks. The independent review that followed found that routine downtime drills and paper fall-backs determined how hard each facility was hit. In both cases the official position was not to pay.',
      '本章は創作だが、病院の情報システムが止まった時に何が起きるかは、記録に残っている。2017年5月12日、世界規模のランサムウェア事案がイングランドの国民保健サービスに及んだ。英国会計検査院の調査によれば、少なくとも80のトラストが影響を受け、推計約1万9000件の予約と手術が取り消され、一部の救急部門は患者を他院へ回さざるを得なかった。2021年5月14日には、アイルランドの保健サービス委員会がランサムウェア攻撃を受け、全国の医療情報システムが停止し、医療機関は数週間にわたり紙で運用した。その後の独立検証報告は、平時の停止訓練と紙の予備手段が、各施設の被害の程度を左右したと指摘している。どちらの事案でも、当局の立場は、身代金を支払わないというものだった。'),
    lessons: [
      T('停機的第一小時，先宣布、先顧病人、再通知外界，最後才修系統。', 'In the first hour of downtime: declare, look to the patients, tell the outside world, and only then repair.', '停止の最初の1時間は、まず宣言し、患者を守り、外部に知らせ、修復は最後にする。'),
      T('紙本備援的價值取決於它有多新。六小時前的清單，在胰島素面前是舊聞。', 'A paper fall-back is worth as much as it is fresh. Where insulin is concerned, a list six hours old is old news.', '紙の予備手段の価値は、その新しさで決まる。インスリンの前では、6時間前の一覧は古い情報だ。'),
      T('大家都盯著的那個畫面，不一定是事情發生的地方。問一句：還有什麼在動？', 'The screen everybody is watching is not necessarily where things are happening. Ask: what else is moving?', '皆が見つめている画面が、事が起きている場所とは限らない。こう問うこと。他に何が動いているのか。'),
      T('對外只說查證過的事，並附上時間：「截至幾點，情況是什麼」。', 'Say publicly only what has been verified, and time-stamp it: "as of such an hour, the position is this".', '対外的には確認済みのことだけを述べ、時刻を添える。「何時現在、状況はこうである」。'),
    ],
    sources: [
      'UK National Audit Office. Investigation: WannaCry cyber attack and the NHS. HC 414, 27 October 2017',
      'PwC for the HSE Board. Independent post incident review of the May 2021 cyber attack on the HSE. December 2021',
      'US Department of Health and Human Services, ASPR TRACIE. Healthcare System Cybersecurity: Readiness and Response Considerations. 2021',
      'The Joint Commission. Sentinel Event Alert 67: Preserving patient safety after a cyberattack. August 2023',
    ],
    dramatized: T('醫院、人物、廠商、事件經過與所有數字均為虛構。本章不描述任何攻擊手法，只描述醫院看到的後果。', 'The hospital, people, vendor, course of events and every figure are invented. The chapter describes no method of attack, only the consequences a hospital sees.', '病院、人物、業者、出来事の経過、すべての数字は創作である。本章は攻撃の手口を一切描かず、病院から見える結果のみを描いている。'),
  },
};
