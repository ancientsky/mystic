// 「未明」 Chapter 2 — 七個人的來歷 / Seven Histories (Act I). TRUTH-PACKAGE VARIANT CHAPTER.
// The same seven patients; what the deeper interviews find depends on the hidden truth (vars pkg.a … pkg.h).
import { T, ch, scene, deduce, ending, table, links, PKG_VARS, PKG_IDS } from '../helpers.js';

const V = (v, op, value) => ({ var: v, op, value });
const P = (p) => V(`pkg.${p}`, '==', true);

// One hidden hub choice per package for a lead: same label, package-specific destination.
const lead = (id, flag, label, map, days) => {
  const out = [];
  for (const [to, pk] of Object.entries(map)) {
    for (const p of pk) out.push(ch(`${id}-${p}`, to, label, { requires: [P(p), V(flag, '==', 0)], set: { [flag]: 1 }, add: { done: 1 }, cost: { time: days } }));
  }
  return out;
};
// Which reading of the evidence is right in each truth: 1 = mainly person to person, 2 = mainly a source, 3 = more than one process.
const RIGHT = { a: 2, b: 1, c: 2, d: 2, e: 2, f: 1, g: 2, h: 3 };
const judge = PKG_IDS.flatMap((p) => [
  ch(`ok-${p}`, 'n.end-true', undefined, { requires: [P(p), V('lean', '==', RIGHT[p])] }),
  ch(`no-${p}`, 'n.end-skew', undefined, { requires: [P(p), V('lean', '!=', RIGHT[p])] }),
]);

const COLS = [T('組別', 'Group', '群'), T('追蹤人數', 'Followed', '追跡人数'), T('發病', 'Ill', '発症'), T('續發率', 'Attack rate', '発病率'), T('備註', 'Note', '備考')];
const hh = T('同住接觸者', 'Household contacts', '同居接触者'), hcw = T('照護過病例的醫護', 'Health workers who cared for cases', '症例を担当した医療従事者');
const CONTACT_TITLE = T('接觸者追蹤（截至第十天）', 'Contact follow-up (to day 10)', '接触者追跡（10日目まで）');

export default {
  id: 'cf.wm-02-seven-histories',
  kind: 'mystery',
  era: { year: 2031, place: T('台灣高雄', 'Kaohsiung, Taiwan', '台湾・高雄'), lat: 22.63, lon: 120.3 },
  title: T('七個人的來歷', 'Seven Histories', '七人の来歴'),
  subtitle: T('未明・第一幕', 'UNKNOWN: Act I', '未明・第一幕'),
  teaser: T('同樣的七個人。這一次，你問得更深。病人不會說謊，但他們只回答你問的問題。',
    'The same seven people. This time you ask more deeply. Patients do not lie. They only answer the question you asked.',
    '同じ七人。今度は、もっと深く訊く。患者は嘘をつかない。ただ、訊かれたことにしか答えない。'),
  pov: T('許靜嵐，借調MYSTIC現場流行病學組', 'Dr Hsu Ching-lan, seconded to MYSTIC field epidemiology', '許静嵐　MYSTIC現地疫学班（出向）'),
  difficulty: 3, minutes: 14,
  tags: ['mystery', 'contact-tracing', 'secondary-attack-rate', 'exposure-history', 'variant'],
  clock: { unit: 'day', budget: 10, label: T('第一次對外評估前', 'Days until the first public assessment', '最初の対外評価まで') },
  vars: { ...PKG_VARS, done: 0, didCon: 0, didNur: 0, didShip: 0, lean: 0 },
  start: 'n.brief',
  nodes: {
    'n.brief': scene(
      T('區管中心三樓，白板上貼著七張便利貼。恩沃蘇從日內瓦飛了十六個小時，外套還沒脫。\n\n「十天後，我要對七個國家說一句話：這東西主要是人傳給人，還是人從別的地方得到的。妳是唯一跟七個人都講過話的人。妳需要什麼？」\n\n你需要的是三十天。你有十天。',
        'Third floor of the regional center; seven sticky notes on a whiteboard. Nwosu has flown sixteen hours from Geneva and still has her coat on.\n\n"In ten days I must tell seven governments one thing: whether people mainly get this from each other or from something else. You are the only person who has spoken to all seven. What do you need?"\n\nWhat you need is thirty days. You have ten.',
        '区管制センターの3階。ホワイトボードに付箋が7枚。ンウォスはジュネーブから16時間飛んできて、まだ上着も脱いでいない。\n\n「10日後、私は7か国に一つのことを伝えねばなりません。これは主にヒトからヒトへうつるのか、それとも別の何かから得ているのか。7人全員と話したのは、あなただけです。何が必要ですか」\n\n必要なのは30日。あるのは10日だ。'),
      'n.d-sar', { mood: 'calm', speaker: T('恩沃蘇', 'Nwosu', 'ンウォス'), show: ['x.links'] }),
    'n.d-sar': deduce(
      T('要判斷「會不會人傳人」，你最想先拿到哪一個數字？', 'To judge whether it passes from person to person, which number do you most want first?', '「ヒトからヒトへうつるか」を判断するために、まず欲しい数字はどれか。'),
      'single',
      [['a', T('累計病例數', 'The cumulative case count', '累積症例数')],
        ['b', T('致死率', 'The case-fatality ratio', '致命率')],
        ['c', T('同住接觸者在明確追蹤期內的續發率', 'The secondary attack rate in household contacts over a defined follow-up', '定めた追跡期間内の、同居接触者の二次発病率')],
        ['d', T('病例的平均年齡', 'The mean age of cases', '症例の平均年齢')]],
      ['c'],
      T('病例數告訴你規模，致死率告訴你嚴重度，兩者都不告訴你傳播方式。續發率問的是：和病人住在一起、卻沒有共同暴露的人，之後有沒有生病？要注意兩個陷阱：追蹤期必須比潛伏期長（而你還不知道潛伏期）；以及「同時」發病的家人，可能是一起暴露，而不是互相傳染。',
        'A case count gives scale and a fatality ratio gives severity. Neither says how it spreads. A secondary attack rate asks: did people who lived with a patient, but shared no exposure, fall ill afterwards? Two traps. The follow-up must be longer than the incubation period, which you do not yet know. And relatives who fall ill "together" may have been exposed together and not infected by one another.',
        '症例数は規模を、致命率は重症度を示す。どちらも伝播様式は教えてくれない。二次発病率が問うのは、患者と同居しながら共通の曝露はなかった人々が、その後発症したかどうかだ。落とし穴は二つ。追跡期間は潜伏期より長くなければならない（その潜伏期を、まだ知らない）。そして「同時に」発症した家族は、互いにうつしたのではなく、一緒に曝露した可能性がある。'),
      'n.hub'),
    'n.hub': scene(
      T('三條線。每一條要三天。', 'Three lines of inquiry. Each takes three days.', '調べる筋は三つ。それぞれ3日かかる。'),
      [
        ...lead('con', 'didCon', T('接觸者：七戶人家，逐一追蹤', 'Contacts: seven households, followed one by one', '接触者：7世帯を一軒ずつ追跡する'), { 'n.con-a': 'a', 'n.con-b': 'b', 'n.con-f': 'f', 'n.con-none': 'cdeg', 'n.con-h': 'h' }, 3),
        ...lead('nur', 'didNur', T('護理師 K-05：她到底接觸過誰', 'The nurse, K-05: whom did she actually meet', '看護師K-05：実際に誰と接したのか'), { 'n.nur-a': 'a', 'n.nur-b': 'b', 'n.nur-c': 'c', 'n.nur-d': 'd', 'n.nur-e': 'e', 'n.nur-f': 'f', 'n.nur-g': 'g', 'n.nur-h': 'h' }, 4),
        ...lead('ship', 'didShip', T('碼頭：三名工人與那艘船', 'The docks: three stevedores and that ship', '埠頭：3人の作業員とあの船'), { 'n.ship-e': 'e', 'n.ship-x': 'abcdfgh' }, 5),
        ch('synth', 'n.d-hcw', T('時間到了。整理你手上有的', 'Time is up. Put together what you have', '時間切れだ。手元にあるものを整理する'), { requires: [V('done', '>=', 2)] }),
      ], { mood: 'tension' }),

    // ---- lead 1: contacts ------------------------------------------------------------------------------------
    'n.con-a': scene(
      T('五十二名同住者，十天內兩人發病。兩人都是貼身照顧病人、替他擦澡餵食的配偶。其餘五十人——包括同桌吃飯的孩子——都好好的。\n\n會傳。但傳得很勉強。這樣的續發率，撐不起一場疫情。那麼，前面七個人是從哪裡來的？',
        'Fifty-two household members; two ill within ten days. Both are spouses who nursed the patient hands-on, washing and feeding him. The other fifty, children at the same table included, are well.\n\nIt can pass. It passes reluctantly. A secondary attack rate like this cannot sustain an outbreak. Then where did the first seven come from?',
        '同居者52人のうち、10日以内に2人が発症。どちらも患者の体を拭き、食事を介助した配偶者だ。残る50人は——同じ食卓の子どもも含め——元気だ。\n\nうつる。だが、かろうじてだ。この二次発病率では流行は支えられない。では、最初の7人はどこから来たのか。'),
      'n.hub', { mood: 'calm', show: ['x.con-a'] }),
    'n.con-b': scene(
      T('四十八名同住者，六人發病。乍看是百分之十二點五。\n\n但你把日期排開：這六個人的發病日，和家裡的第一個病人只差零到三天。沒有任何傳染病的序列間隔這麼短。他們不像是被家人傳染的。他們像是和家人在同一段時間、被同一個你還沒找到的東西感染的。\n\n而且這七戶人家彼此之間，過去兩週毫無交集。',
        'Forty-eight household members; six ill. At a glance, 12.5%.\n\nBut you lay the dates out. Each of the six fell ill within zero to three days of the first patient at home. No infection has a serial interval that short. They do not look as if a relative infected them. They look as if they and the relative were infected over the same period, by something you have not found.\n\nAnd over the past fortnight these seven households have nothing whatever in common.',
        '同居者48人のうち、6人が発症。一見、12.5%。\n\nだが日付を並べてみる。6人の発症日は、家の最初の患者と0〜3日しか違わない。発症間隔がこれほど短い感染症はない。家族からうつされたようには見えない。家族と同じ時期に、まだ見つかっていない同じ何かから感染したように見える。\n\nしかも、この7世帯は過去2週間、互いに何の接点もない。'),
      'n.hub', { mood: 'tension', show: ['x.con-b'] }),
    'n.con-f': scene(
      T('五十名同住者，九人發病——百分之十八。發病日落在家中第一例之後的第五到第八天，整整齊齊。兩名照顧過 K-02 的護理師，也在第六天發燒。\n\n教科書上的人傳人，就長這個樣子。\n\n你反而覺得哪裡不對：一個這麼會傳的東西，前面七個人之間卻找不到任何關聯。第一代在哪裡？',
        'Fifty household members; nine ill: 18%. Their onsets fall five to eight days after the first case at home, as neat as you like. Two nurses who cared for K-02 were febrile on day six.\n\nThis is what person-to-person spread looks like in a textbook.\n\nAnd that is what troubles you. Something that spreads this readily, and yet nothing links the first seven to one another. Where is the generation before them?',
        '同居者50人のうち、9人が発症——18%。発症日は家庭内の初発例の5〜8日後に、きれいに並ぶ。K-02を担当した看護師2人も、6日目に発熱した。\n\n教科書通りのヒト-ヒト感染は、こういう形をしている。\n\nだからこそ引っかかる。これほどうつりやすいのに、最初の7人の間には何の接点も見つからない。その前の世代は、どこにいるのか。'),
      'n.hub', { mood: 'tension', show: ['x.con-f'] }),
    'n.con-none': scene(
      T('六十一名同住者，十天：零。照顧過這七個人的醫護四十四名：零。\n\n你把追蹤表翻了兩次，確認沒有漏填。和病人同床的配偶、餵他吃飯的女兒、替他抽痰的護理師——沒有一個人有事。\n\n十天也許還不夠長。但是零就是零。',
        'Sixty-one household members over ten days: none. Forty-four health workers who cared for the seven: none.\n\nYou go through the follow-up sheets twice to be sure nothing was left blank. The wife who shared his bed, the daughter who fed him, the nurse who suctioned his airway: not one of them is ill.\n\nTen days may not be long enough. But nought is nought.',
        '同居者61人、10日間：ゼロ。7人を担当した医療従事者44人：ゼロ。\n\n記入漏れがないか、追跡票を二度めくって確かめる。同じベッドで寝ていた妻、食事を介助した娘、痰を吸引した看護師——誰一人、何ともない。\n\n10日では足りないのかもしれない。だが、ゼロはゼロだ。'),
      'n.hub', { mood: 'calm', show: ['x.con-none'] }),
    'n.con-h': scene(
      T('你照例把七戶合在一起算：六十一人，四人發病，百分之六點六。一個不上不下的數字。\n\n然後你注意到，四個人全部來自同三戶——K-05、K-06、K-07的家。三名碼頭工人和船員的家裡，一個都沒有。\n\n你在表上畫了一條橫線，把七戶分成兩半，各算一次。',
        'As usual you pool the seven households: sixty-one people, four ill, 6.6%. A number that says neither one thing nor the other.\n\nThen you notice that all four come from the same three homes: those of K-05, K-06 and K-07. In the homes of the three dockers and the seaman there is not one.\n\nYou rule a line across the sheet, divide the seven households in two, and work each half separately.',
        'いつも通り7世帯を合算する。61人中4人が発症、6.6%。どちらとも言えない数字だ。\n\nそこで気づく。4人全員が同じ3世帯——K-05、K-06、K-07の家——から出ている。港湾労働者3人と船員の家からは、一人も出ていない。\n\n表に横線を一本引き、7世帯を二つに分け、それぞれ計算し直す。'),
      'n.hub', { mood: 'tension', show: ['x.con-h'] }),

    // ---- lead 2: the nurse -----------------------------------------------------------------------------------
    'n.nur-a': scene(
      T('所有人都假設她是在病房被感染的。你調了排班表：K-05在骨科病房，發病前從未進過五樓，也沒有照顧過任何一名病例。\n\n她清醒的時候，你問她二月最後一個週末做了什麼。她想了一下：「回內門幫我爸。他養鹿。那兩天在割茸，人手不夠。」',
        'Everyone has assumed she caught it on the ward. You pull the rota: K-05 works in orthopaedics, had never set foot on the fifth floor before she fell ill, and nursed none of the cases.\n\nIn a lucid spell you ask her what she did on the last weekend of February. She thinks. "Went home to Neimen to help my father. He keeps deer. They were cutting velvet those two days and were short of hands."',
        '誰もが、彼女は病棟で感染したと思い込んでいた。勤務表を取り寄せる。K-05は整形外科病棟の所属で、発症前に5階へ入ったことはなく、どの症例も担当していない。\n\n意識がはっきりした時に、2月最後の週末に何をしたか訊いた。少し考えて、彼女は言った。「内門の実家を手伝いに帰りました。父が鹿を飼っていて。あの2日間は鹿茸の採取で、人手が足りなかったんです」'),
      'n.hub', { mood: 'tension' }),
    'n.nur-b': scene(
      T('所有人都假設她是在病房被感染的。你調了排班表：K-05在骨科病房，發病前從未接觸過任何一名病例。\n\n你把她過去十四天的行蹤排了三次：上班、回家、超市、一次家庭聚餐。沒有港口，沒有船，沒有任何已知病例。\n\n你在她的疫調單上寫下「感染源不明」。這是你今年第一次寫這四個字。你有預感，不會是最後一次。',
        'Everyone has assumed she caught it on the ward. You pull the rota: K-05 works in orthopaedics and had no contact with any case before her own illness.\n\nThree times you rebuild her last fourteen days: work, home, supermarket, one family dinner. No harbour, no ship, no known case.\n\nOn her form you write "source unknown". It is the first time this year you have written those words. You suspect it will not be the last.',
        '誰もが、彼女は病棟で感染したと思い込んでいた。勤務表を取り寄せる。K-05は整形外科病棟の所属で、発症前にどの症例とも接していない。\n\n過去14日間の行動を三度組み立て直す。職場、自宅、スーパー、家族との食事が一度。港もない。船もない。既知の症例もない。\n\n調査票に「感染源不明」と書く。今年初めて書く言葉だ。これが最後にはならない、という予感がする。'),
      'n.hub', { mood: 'tension' }),
    'n.nur-c': scene(
      T('所有人都假設她是在病房被感染的。你調了排班表：K-05在兒科病房，發病前從未接觸過任何一名病例。\n\n你去了她家。小港，老公寓五樓。她先生帶你到陽台：晾衣架、三盆九層塔，欄杆外面，正對著六十二號碼頭的卸料機。\n\n「二月中那幾天，衣服收進來都要再洗一次，」他說，「上面一層灰。」',
        'Everyone has assumed she caught it on the ward. You pull the rota: K-05 works in paediatrics and had no contact with any case before her own illness.\n\nYou go to her flat. Siaogang, fifth floor of an old block. Her husband shows you the balcony: a drying rack, three pots of basil, and beyond the railing, straight ahead, the unloader at Berth 62.\n\n"Those days in mid-February," he says, "we had to wash the laundry again when we brought it in. It had a film of dust on it."',
        '誰もが、彼女は病棟で感染したと思い込んでいた。勤務表を取り寄せる。K-05は小児科病棟の所属で、発症前にどの症例とも接していない。\n\n彼女の自宅を訪ねる。小港、古い集合住宅の5階。夫がベランダに案内してくれた。物干し、バジルの鉢が三つ。手すりの向こう、真正面に62番埠頭のアンローダーが見える。\n\n「2月の中頃は、取り込んだ洗濯物をもう一度洗っていました」と夫は言う。「うっすら粉が積もっていて」'),
      'n.hub', { mood: 'tension' }),
    'n.nur-d': scene(
      T('所有人都假設她是在病房被感染的。你調了排班表：K-05在骨科病房，發病前從未接觸過任何一名病例。\n\n她的同事提了一句：她晚上在外面的診所兼差，還房貸。\n\n那家診所在前鎮，做的是醫美和「機能恢復點滴」。櫃檯小姐說得很自然：「員工下班可以免費打一支律沛素啊，這是福利。她幾乎每次都打。」',
        'Everyone has assumed she caught it on the ward. You pull the rota: K-05 works in orthopaedics and had no contact with any case before her own illness.\n\nA colleague mentions that she works evenings at an outside clinic, for the mortgage.\n\nThe clinic is in Cianjhen: aesthetics and "recovery drips". The receptionist says it quite naturally: "Staff can have a Lumacell shot free after their shift. It is a perk. She has one nearly every time."',
        '誰もが、彼女は病棟で感染したと思い込んでいた。勤務表を取り寄せる。K-05は整形外科病棟の所属で、発症前にどの症例とも接していない。\n\n同僚が一言漏らした。彼女は夜、外のクリニックで副業をしている。住宅ローンのためだ。\n\nそのクリニックは前鎮にあり、美容医療と「機能回復点滴」を扱う。受付の女性はごく自然に言った。「スタッフは勤務後にルマセルを1本、無料で打てるんです。福利厚生で。彼女はほぼ毎回打っていましたよ」'),
      'n.hub', { mood: 'tension' }),
    'n.nur-e': scene(
      T('所有人都假設她是在病房被感染的。你調了排班表：K-05在骨科病房，發病前從未接觸過任何一名病例。\n\n她先生來探病，穿著海關的制服。你問他三月一號在哪裡。\n\n「六十八號碼頭，查驗一艘北歐來的船。有一箱研究用的冷凍樣本外箱破了，我們開箱複驗。」他停了一下。「那天的制服濕了一塊，回家是她幫我手洗的。她說味道很怪。」',
        'Everyone has assumed she caught it on the ward. You pull the rota: K-05 works in orthopaedics and had no contact with any case before her own illness.\n\nHer husband visits in a customs uniform. You ask where he was on 1 March.\n\n"Berth 68, examining a ship from northern Europe. One crate of frozen research samples had a split outer case, so we opened it to re-examine." He stops. "My uniform got a wet patch that day. She washed it for me by hand when I got home. She said it smelt odd."',
        '誰もが、彼女は病棟で感染したと思い込んでいた。勤務表を取り寄せる。K-05は整形外科病棟の所属で、発症前にどの症例とも接していない。\n\n見舞いに来た夫は、税関の制服を着ていた。3月1日はどこにいたか、と訊く。\n\n「68番埠頭で、北欧から来た船の検査です。研究用の冷凍試料の箱が一つ、外装が破れていたので、開けて再検査しました」。彼は言葉を切った。「あの日、制服が一か所濡れて。帰ってから妻が手洗いしてくれました。変な臭いがすると言っていました」'),
      'n.hub', { mood: 'tension' }),
    'n.nur-f': scene(
      T('所有人都假設她是在病房被感染的。你調了排班表：K-05在骨科病房，發病前從未接觸過任何一名病例。\n\n她住橋頭，和一位室友合租。室友在科學園區上班，哪一家公司，她說不方便講。\n\n「她二月中感冒了一個多禮拜，燒得很厲害，」K-05說。「公司叫她在家休息，不用去看醫生，說會算特休。我還覺得她們公司人很好。」',
        'Everyone has assumed she caught it on the ward. You pull the rota: K-05 works in orthopaedics and had no contact with any case before her own illness.\n\nShe lives in Ciaotou and shares a flat. The flatmate works in the science park; at which firm, she would rather not say.\n\n"She had a cold for over a week in mid-February, a really high fever," says K-05. "Her company told her to rest at home, no need to see a doctor, and they would put it down as annual leave. I thought how decent of them."',
        '誰もが、彼女は病棟で感染したと思い込んでいた。勤務表を取り寄せる。K-05は整形外科病棟の所属で、発症前にどの症例とも接していない。\n\n彼女は橋頭に住み、ルームメイトと部屋を借りている。ルームメイトの勤め先はサイエンスパーク。どの会社かは言いにくい、という。\n\n「2月の中頃、あの子は1週間以上風邪をひいていました。熱もひどくて」とK-05は言う。「会社からは、自宅で休むように、受診はしなくていい、有給扱いにするからと言われたそうです。親切な会社だなと思いました」'),
      'n.hub', { mood: 'tension' }),
    'n.nur-g': scene(
      T('所有人都假設她是在病房被感染的。你調了排班表：K-05在骨科病房，發病前從未接觸過任何一名病例。\n\n你請她打開手機行事曆，一天一天往回看。三月一號那格寫著：「展覽館 救護站 17–21」。\n\n「海事博覽會，醫院派我們去支援救護站。就在C區入口旁邊。那天很無聊，只處理了一個扭到腳的。」\n\n三名碼頭工人的太太都說過同一句話：那天下班，他們去看船的模型。',
        'Everyone has assumed she caught it on the ward. You pull the rota: K-05 works in orthopaedics and had no contact with any case before her own illness.\n\nYou ask her to open her telephone calendar and go back through it a day at a time. The square for 1 March reads: "Exhibition hall, first-aid post, 17-21".\n\n"The maritime expo. The hospital sent us to staff the first-aid post, right beside the Zone C entrance. A dull evening. One twisted ankle."\n\nThe wives of all three dockers said the same thing: after the shift that day, the men went to look at ship models.',
        '誰もが、彼女は病棟で感染したと思い込んでいた。勤務表を取り寄せる。K-05は整形外科病棟の所属で、発症前にどの症例とも接していない。\n\n携帯のカレンダーを開いてもらい、一日ずつ遡る。3月1日の欄にはこうあった。「展示ホール　救護所　17–21」。\n\n「海事博覧会です。病院から救護所の応援に出されました。ゾーンCの入口のすぐ横です。退屈な夜でした。足首の捻挫が一人だけ」\n\n港湾労働者3人の妻は、同じことを言っていた。あの日は仕事の後、船の模型を見に行った、と。'),
      'n.hub', { mood: 'tension' }),
    'n.nur-h': scene(
      T('所有人都假設她是在病房被感染的。你調了排班表：K-05在胸腔內科病房——但不是五樓，是另一棟。\n\n你重讀她的病歷。發燒、乾咳、雙側肺炎、頭痛。「意識改變」那一欄打了勾，旁邊的護理紀錄寫的是「高燒時嗜睡，退燒後對答切題」。她從頭到尾都認得人。\n\n你回頭翻三名碼頭工人的病歷。他們記不得當天早餐吃了什麼，記不得醫師五分鐘前說過的話。\n\n這是同一種病嗎？',
        'Everyone has assumed she caught it on the ward. You pull the rota: K-05 does work in chest medicine, though not on the fifth floor: in another building.\n\nYou read her chart again. Fever, dry cough, bilateral pneumonia, headache. The box for "altered consciousness" is ticked; the nursing note beside it reads "drowsy at peak fever; answers appropriately once afebrile". She has known everyone throughout.\n\nYou turn back to the three dockers\' charts. They cannot recall what they had for breakfast. They cannot recall what the doctor said five minutes ago.\n\nIs this one disease?',
        '誰もが、彼女は病棟で感染したと思い込んでいた。勤務表を取り寄せる。K-05は呼吸器内科病棟の所属だった。ただし5階ではなく、別棟だ。\n\n彼女のカルテを読み直す。発熱、乾いた咳、両側肺炎、頭痛。「意識変容」の欄にチェックがあるが、横の看護記録には「高熱時に傾眠、解熱後は応答適切」とある。彼女は終始、相手が誰か分かっていた。\n\n港湾労働者3人のカルテに戻る。その日の朝食を思い出せない。医師が5分前に言ったことを思い出せない。\n\nこれは、同じ病気なのか。'),
      'n.hub', { mood: 'tension' }),

    // ---- lead 3: the docks -----------------------------------------------------------------------------------
    'n.ship-e': scene(
      T('裝卸公司的派工單攤在桌上。三名病例都在第七班；三月一日下午，第七班被派去北燕號三號冷藏艙。\n\n班長還沒發病，但他已經燒了兩天。「那個艙底有水。有一箱的外箱裂了，裡面一管一管的，像泥巴凍成的冰棒。我們用手搬的。」\n\n八個人進過那個艙。三個在加護病房，兩個在發燒。',
        'The stevedoring company\'s work orders are spread on the table. All three cases are in Gang 7; on the afternoon of 1 March Gang 7 was sent to the Hold 3 reefer of the Boreal Tern.\n\nThe ganger is not yet a case, but he has had a fever for two days. "There was water in the bottom of that hold. One crate had a split case. Inside, tubes, like ice lollies made of mud. We shifted them by hand."\n\nEight men went into that hold. Three are in intensive care. Two have fevers.',
        '荷役会社の作業指示書を机に広げる。3症例はいずれも第7班。3月1日の午後、第7班はボレアル・ターン号の第3冷蔵船倉に回されていた。\n\n班長はまだ症例ではないが、2日前から熱がある。「あの船倉は底に水が溜まってた。箱が一つ、外装が割れててな。中は筒がずらっと。泥を凍らせたアイスキャンディーみたいなやつだ。手で運んだよ」\n\nあの船倉に入ったのは8人。3人がICUにいて、2人が発熱している。'),
      'n.hub', { mood: 'crisis', show: ['x.gang-e'] }),
    'n.ship-x': scene(
      T('裝卸公司的派工單攤在桌上。你原本以為會看到三個名字排在同一格。\n\n沒有。三月一日，K-01在北燕號二號艙，K-02在岸邊接貨，K-03休假。那天參與北燕號作業的四十一人中兩人發病；公司其餘五十五人中也有一人。破掉的那一箱在三號艙，進過三號艙的八個人都沒事。\n\n船上確實有奇怪的東西：一箱滲水的岩芯、一櫃溫度紀錄有缺口的生技冷藏品。奇怪，不等於有關。',
        'The stevedoring company\'s work orders are spread on the table. You had expected three names in the same box.\n\nThey are not. On 1 March K-01 was in Hold 2 of the Boreal Tern, K-02 was receiving cargo on the quay, and K-03 was on leave. Of the forty-one men who worked the ship that day two are ill; so is one of the company\'s other fifty-five. The broken crate was in Hold 3; the eight men who went into Hold 3 are all well.\n\nThere are strange things aboard: a crate of cores that leaked, a container of refrigerated biotech goods with a gap in its temperature record. Strange is not the same as relevant.',
        '荷役会社の作業指示書を机に広げる。三つの名前が同じ欄に並んでいるはずだ、と思っていた。\n\n並んでいない。3月1日、K-01はボレアル・ターン号の第2船倉、K-02は岸壁で貨物の受け取り、K-03は休みだった。その日この船の作業に就いた41人のうち発症は2人。会社の残り55人からも1人出ている。破損した箱は第3船倉にあり、そこに入った8人は全員無事だ。\n\n船には確かに妙なものがある。水の漏れたコアの箱。温度記録に空白のあるバイオ系の冷蔵コンテナ。だが、妙であることと、関係があることは違う。'),
      'n.hub', { mood: 'calm', show: ['x.gang-x'] }),

    // ---- synthesis -------------------------------------------------------------------------------------------
    'n.d-hcw': deduce(
      T('七名病例中有一名護理師。在評估報告裡，這件事能證明什麼？', 'One of the seven cases is a nurse. In the assessment, what does that fact establish?', '7症例の中に看護師が1人いる。評価報告において、この事実は何を証明するか。'),
      'single',
      [['a', T('證明有院內人傳人', 'That there is person-to-person spread in hospital', '院内でのヒト-ヒト感染があること')],
        ['b', T('證明病原經空氣傳播', 'That the agent is airborne', '病原体が空気感染すること')],
        ['c', T('在確認她是否暴露於病例之前，什麼都不能證明', 'Nothing, until it is known whether she was exposed to a case', '彼女が症例に曝露したか確認されるまでは、何も証明しない')],
        ['d', T('證明醫院防護不足', 'That hospital precautions were inadequate', '病院の感染対策が不十分だったこと')]],
      ['c'],
      T('職業不是暴露。「醫護人員感染」之所以是人傳人的警訊，是因為他們照顧了病人——所以要先確認：她照顧過嗎？什麼時候？有沒有其他解釋？護理師也有家、有週末、有通勤路線。把職業當成暴露史，是疫調最常見的捷徑，也是最容易把整個調查帶偏的一個。',
        'An occupation is not an exposure. An infected health worker signals person-to-person spread because health workers nurse the sick. So establish first: did she? When? Is there another account? Nurses also have homes, weekends and a way to work. Taking the job for the exposure history is the commonest short cut in field investigation, and the one most apt to bend a whole inquiry.',
        '職業は曝露ではない。「医療従事者の感染」がヒト-ヒト感染の警告とされるのは、彼らが患者を看るからだ。だからまず確かめる。彼女は看たのか。いつ。他の説明はないか。看護師にも家があり、週末があり、通勤経路がある。職業をそのまま曝露歴とみなすのは、現場調査で最もよくある近道であり、調査全体を最も歪めやすい近道でもある。'),
      'n.board'),
    'n.board': scene(
      T('第十天。恩沃蘇把筆遞給你。\n\n「我不要結論。我要妳的傾向，和妳的把握。」',
        'Day ten. Nwosu hands you the pen.\n\n"I do not want a conclusion. I want your leaning, and how sure you are of it."',
        '10日目。ンウォスがペンを差し出す。\n\n「結論は要りません。あなたの見立てと、その確度を聞かせてください」'),
      [
        ch('p2p', 'n.judge', T('「主要是人傳人。」', '"Mainly person to person."', '「主にヒトからヒトへ」'), { set: { lean: 1 } }),
        ch('src', 'n.judge', T('「主要是人從某個來源得到的，人傳人很少或沒有。」', '"Mainly acquired from some source; little or no spread between people."', '「主に何らかの源から得ている。ヒト-ヒトはわずか、または皆無」'), { set: { lean: 2 } }),
        ch('mix', 'n.judge', T('「我認為這裡不只一件事。」', '"I think there is more than one thing here."', '「ここで起きていることは、一つではないと思います」'), { set: { lean: 3 } }),
        ch('open', 'n.end-open', T('「現在說都太早。我可以給妳機率，不能給妳方向。」', '"It is too early for any of them. I can give you odds. I cannot give you a direction."', '「どれも時期尚早です。確率は出せます。方向は出せません」')),
      ], { mood: 'tension', speaker: T('恩沃蘇', 'Nwosu', 'ンウォス') }),
    'n.judge': scene(
      T('恩沃蘇把你的話一字不改地寫進評估報告的第一段，然後在後面加了括號：「（初步，中度信心）」。\n\n「這句話今晚會到七個首都，」她說。「我們來看看它能撐多久。」',
        'Nwosu writes your words unaltered into the first paragraph of the assessment, and adds in brackets: "(preliminary; moderate confidence)".\n\n"That sentence will be in seven capitals tonight," she says. "Let us see how long it stands."',
        'ンウォスはあなたの言葉を一字も変えずに評価報告書の第1段落に書き込み、括弧を添えた。「（暫定、確度は中程度）」。\n\n「この一文は今夜、7つの首都に届きます」と彼女は言った。「どこまで持ちこたえるか、見てみましょう」'),
      judge, { mood: 'calm' }),
    'n.end-true': ending('e.outline-true', 'triumphant',
      T('輪廓', 'Outline', '輪郭'),
      T('你還不知道它是什麼。但你問對了問題，而且沒有讓一個方便的假設替你回答。\n\n證據板上，「傳播方式」那一欄第一次不再是平均分布。這只是輪廓。輪廓是可以錯的。但從今天起，資源開始往一個方向流，而那個方向是對的。',
        'You still do not know what it is. But you asked the right questions and did not let a convenient assumption answer for you.\n\nOn the Evidence Board the column for mode of transmission is, for the first time, no longer flat. It is only an outline, and outlines can be wrong. But from today resources begin to flow one way, and it is the right way.',
        '正体はまだ分からない。だが正しい問いを立て、都合のいい仮定に答えを代弁させなかった。\n\nエビデンスボードの「伝播様式」の列は、初めて均等分布ではなくなった。まだ輪郭にすぎない。輪郭は誤ることもある。だが今日から資源は一つの方向へ流れ始め、その方向は正しい。'),
      [['flag.ch2_lean_right', 1], ['mys.cred', 5], ['mys.proof', 1], ['mys.days', 10]]),
    'n.end-skew': ending('e.outline-skewed', 'pyrrhic',
      T('一條畫歪的線', 'A line drawn askew', '歪んで引かれた線'),
      T('你的判斷是合理的。以你這十天看到的東西，多數人會下同樣的結論。\n\n它今晚抵達七個首都，明天變成七份指引。幾個星期後，當不合的病例一個一個出現，沒有人會記得那個括號裡寫著「初步」。他們只會記得第一句話。',
        'Your judgment was reasonable. On what you saw in those ten days most people would have concluded the same.\n\nTonight it reaches seven capitals. Tomorrow it becomes seven sets of guidance. Weeks from now, when the cases that do not fit turn up one after another, nobody will remember that the brackets said "preliminary". They will remember the first sentence.',
        'あなたの判断は妥当だった。この10日間に見たものからは、大半の人が同じ結論を出しただろう。\n\nそれは今夜7つの首都に届き、明日には7通りの指針になる。数週間後、合わない症例が一つ、また一つと現れる頃、括弧の中に「暫定」とあったことを覚えている者はいない。覚えているのは、最初の一文だけだ。'),
      [['flag.ch2_lean_right', 0], ['flag.early_misdirection', 1], ['mys.cred', 2], ['mys.believed', 4], ['mys.days', 10]]),
    'n.timeout': ending('e.timeout', 'grim',
      T('第十天，白板還沒寫完', 'Day Ten, the Whiteboard Unfinished', '10日目、書きかけのホワイトボード'),
      T('三條線你都想追到底。第十天早上，第三條還在路上：訪談排到後天，資料要到下週才調得出來。\n\n對外評估的時間不會等。恩沃蘇走進來，看了一眼白板，沒有問你的傾向。她拿走的是一份沒有傾向的摘要，附註寫著「調查進行中」。\n\n下午的記者會上，這五個字被解讀成十種意思。你並沒有說錯什麼。你只是沒有來得及說。',
        'You meant to run all three lines to the end. On the morning of day ten the third is still on the road: the interviews are booked for the day after tomorrow, and the records will not be released before next week.\n\nThe public assessment does not wait. Nwosu comes in, looks at the whiteboard, and does not ask for your leaning. What she takes away is a summary with no leaning in it and a note: "investigation continuing".\n\nAt the afternoon press conference those two words are read ten different ways. You said nothing wrong. You did not get to say anything.',
        '三つの線を、すべて最後まで追うつもりだった。10日目の朝、三つ目はまだ途中だ。聞き取りは明後日、記録が出てくるのは来週になる。\n\n対外評価は待ってくれない。ンウォスが入ってきて、ホワイトボードを一目見て、あなたの見立ては尋ねなかった。彼女が持っていったのは、見立てのない要約と、「調査継続中」という注記だった。\n\n午後の記者会見で、その五文字は十通りに読まれた。あなたは何も間違ったことを言っていない。言う機会がなかっただけだ。'),
      [['flag.ch2_lean_open', 1], ['mys.cred', -2], ['mys.believed', -3], ['mys.days', 2]]),
    'n.end-open': ending('e.outline-open', 'bittersweet',
      T('誠實的空白', 'An honest blank', '誠実な空白'),
      T('恩沃蘇看了你很久，然後點頭。評估報告的第一段寫的是：「傳播方式尚無法判定。」\n\n這是真話。它的代價是：今晚，七個國家各自做了自己的假設。有的假設最壞的情況，有的假設最方便的情況。\n\n你沒有說錯任何一句話。你也沒有替任何人省下任何一天。',
        'Nwosu looks at you for a long moment and nods. The first paragraph of the assessment reads: "Mode of transmission cannot yet be determined."\n\nIt is the truth. Its cost is that tonight seven governments each make an assumption of their own. Some assume the worst case. Some assume the most convenient.\n\nYou said nothing that was wrong. Nor did you save anyone a single day.',
        'ンウォスは長い間あなたを見つめ、うなずいた。評価報告書の第1段落はこうなった。「伝播様式は現時点で判定できない」。\n\n真実だ。その代価として、今夜、7か国はそれぞれ独自の仮定を置いた。最悪を仮定した国もあれば、最も都合のいい仮定を置いた国もある。\n\nあなたは誤ったことを何一つ言わなかった。誰の一日も、節約しなかった。'),
      [['flag.ch2_lean_open', 1], ['mys.cred', 3], ['mys.believed', -4], ['mys.days', 10]]),
  },
  exhibits: {
    'x.links': links(
      T('七名病例的已知關聯（第零天）', 'Known links among the seven cases (day 0)', '7症例の既知のつながり（0日目）'),
      [
        ['k1', 'case', T('K-01 裝卸工', 'K-01 stevedore', 'K-01 荷役作業員')], ['k2', 'case', T('K-02 裝卸工', 'K-02 stevedore', 'K-02 荷役作業員')], ['k3', 'case', T('K-03 裝卸工', 'K-03 stevedore', 'K-03 荷役作業員')],
        ['k4', 'case', T('K-04 輪機員', 'K-04 ship\'s engineer', 'K-04 機関士')], ['k5', 'case', T('K-05 護理師', 'K-05 nurse', 'K-05 看護師')], ['k6', 'case', T('K-06 退休教師', 'K-06 retired teacher', 'K-06 元教員')], ['k7', 'case', T('K-07 飼料進口商', 'K-07 feed importer', 'K-07 飼料輸入業者')],
        ['dock', 'place', T('高雄港碼頭', 'Kaohsiung docks', '高雄港の埠頭')], ['ship', 'place', T('北燕號', 'MV Boreal Tern', 'ボレアル・ターン号')],
        ['hosp', 'place', T('醫學中心', 'Medical centre', '医療センター')], ['flight', 'event', T('二月二十六日澎湖班機', 'Penghu flight, 26 February', '2月26日 澎湖便')],
      ],
      [
        ['k1', 'dock', T('同一家裝卸公司', 'Same stevedoring company', '同じ荷役会社')], ['k2', 'dock'], ['k3', 'dock'],
        ['k4', 'ship', T('船員', 'Crew', '乗組員')], ['ship', 'dock', T('二月二十八日靠港', 'Berthed 28 February', '2月28日入港')],
        ['k7', 'dock', T('常到碼頭領貨', 'Often collects cargo at the docks', '貨物の受け取りで頻繁に来港')],
        ['k5', 'hosp', T('員工', 'Employee', '職員')], ['k6', 'flight'], ['k7', 'flight'],
      ]),
    'x.con-a': table(CONTACT_TITLE, COLS, [
      [hh, 52, 2, '3.8%', T('兩人皆為貼身照顧的配偶', 'Both are spouses giving hands-on care', '2人とも身体介護をした配偶者')],
      [hcw, 44, 0, '0%', T('全程著防護裝備', 'In protective equipment throughout', '終始、防護具を着用')],
    ]),
    'x.con-b': table(CONTACT_TITLE, COLS, [
      [hh, 48, 6, '12.5%', T('六人的發病日與家中首例相差 0–3 天', 'All six fell ill 0-3 days from the first case at home', '6人とも家庭内初発例から0〜3日で発症')],
      [hcw, 44, 0, '0%', T('追蹤僅十天', 'Followed for ten days only', '追跡は10日間のみ')],
    ], T('七戶之間，過去十四天無任何共同場所或接觸。', 'No shared place or contact between the seven households in the previous fourteen days.', '7世帯の間に、過去14日間の共通の場所・接触は一切ない。')),
    'x.con-f': table(CONTACT_TITLE, COLS, [
      [hh, 50, 9, '18%', T('發病於家中首例後第 5–8 天', 'Onset 5-8 days after the first case at home', '家庭内初発例の5〜8日後に発症')],
      [hcw, 44, 2, '4.5%', T('兩人皆於抽痰時未戴N95', 'Both suctioned an airway without an N95', '2人とも吸引時にN95未着用')],
    ]),
    'x.con-none': table(CONTACT_TITLE, COLS, [
      [hh, 61, 0, '0%', T('含同床配偶十一人', 'Includes eleven spouses sharing a bed', '同じ寝床の配偶者11人を含む')],
      [hcw, 44, 0, '0%', T('含未著完整防護者九人', 'Includes nine without full protection', '防護が不十分だった9人を含む')],
    ]),
    'x.con-h': table(CONTACT_TITLE, COLS, [
      [T('K-01 至 K-04 的同住者', 'Households of K-01 to K-04', 'K-01〜K-04の同居者'), 33, 0, '0%', T('病例表現：失憶、抽搐為主', 'Cases present mainly with memory loss and seizures', '症例の主症状：健忘、けいれん')],
      [T('K-05 至 K-07 的同住者', 'Households of K-05 to K-07', 'K-05〜K-07の同居者'), 28, 4, '14.3%', T('病例表現：咳嗽、肺炎為主；發病於首例後第 4–7 天', 'Cases present mainly with cough and pneumonia; onset 4-7 days after the first case', '症例の主症状：咳、肺炎。初発例の4〜7日後に発症')],
    ], T('合併計算：61 人中 4 人，6.6%。', 'Pooled: 4 of 61, 6.6%.', '合算：61人中4人、6.6%。')),
    'x.gang-e': table(
      T('三月一日北燕號作業派工', 'Work orders, MV Boreal Tern, 1 March', '3月1日 ボレアル・ターン号 作業割当'),
      [T('作業區', 'Work area', '作業区画'), T('人數', 'Men', '人数'), T('病例', 'Cases', '症例'), T('發燒觀察中', 'Febrile, under watch', '発熱・観察中')],
      [
        [T('三號冷藏艙（第七班）', 'Hold 3 reefer (Gang 7)', '第3冷蔵船倉（第7班）'), 8, 3, 2],
        [T('一、二號艙', 'Holds 1 and 2', '第1・第2船倉'), 21, 0, 0],
        [T('甲板與岸邊', 'Deck and quay', '甲板・岸壁'), 12, 0, 0],
      ],
      T('三號艙侵襲率：8 人中 3 人確定（37.5%），若計入發燒者為 62.5%。其餘 33 人：0。', 'Hold 3 attack rate: 3 of 8 confirmed (37.5%); 62.5% counting the febrile. The other 33 men: none.', '第3船倉の発病率：8人中3人確定（37.5%）、発熱者を含めれば62.5%。残る33人：ゼロ。')),
    'x.gang-x': table(
      T('三月一日北燕號作業派工', 'Work orders, MV Boreal Tern, 1 March', '3月1日 ボレアル・ターン号 作業割当'),
      [T('作業區', 'Work area', '作業区画'), T('人數', 'Men', '人数'), T('病例', 'Cases', '症例'), T('發燒觀察中', 'Febrile, under watch', '発熱・観察中')],
      [
        [T('三號冷藏艙（第七班）', 'Hold 3 reefer (Gang 7)', '第3冷蔵船倉（第7班）'), 8, 0, 0],
        [T('一、二號艙', 'Holds 1 and 2', '第1・第2船倉'), 21, 1, 0],
        [T('甲板與岸邊', 'Deck and quay', '甲板・岸壁'), 12, 1, 0],
        [T('當日未參與該船作業', 'Not on this ship that day', '当日この船の作業に不参加'), 55, 1, 0],
      ],
      T('參與該船作業者 41 人中 2 人發病（4.9%）；未參與者 55 人中 1 人（1.8%）。相對風險 2.7，95% 信賴區間約 0.3–29：無法區分關聯與巧合。', 'Worked the ship: 2 of 41 ill (4.9%). Did not: 1 of 55 (1.8%). Relative risk 2.7, 95% confidence interval roughly 0.3 to 29: association and coincidence cannot be told apart.', 'この船の作業に就いた41人中2人が発症（4.9%）。就かなかった55人中1人（1.8%）。相対危険度2.7、95%信頼区間はおよそ0.3〜29。関連と偶然を区別できない。')),
  },
  debrief: {
    history: T(
      '本章為虛構，但「同樣的病人，問得更深就得到不同的答案」是真實疫調的日常。二〇一二年美國的真菌性腦膜炎疫情，最初被當成零星的感染，直到有人問了所有病人同一個問題：最近有沒有做過脊椎注射？一九七六年費城的退伍軍人病，調查人員花了數月追查人傳人，最後發現所有人只是待過同一棟旅館。醫護人員感染常被視為人傳人的鐵證，但真實案例中也有護理人員的感染源其實在院外。',
      'This chapter is fiction, but "the same patients, asked more deeply, give a different answer" is everyday field epidemiology. The 2012 fungal meningitis outbreak in the United States looked like scattered infections until every patient was asked one question: had they had a spinal injection lately? In Philadelphia in 1976 investigators of Legionnaires\' disease spent months on person-to-person spread before finding that everyone had simply been in one hotel. An infected health worker is often taken as proof of person-to-person spread; there are real cases where the nurse\'s source lay outside the hospital.',
      '本章はフィクションだが、「同じ患者に深く訊けば、違う答えが返る」のは現場疫学の日常である。2012年の米国の真菌性髄膜炎は、全患者に一つの質問——最近、脊椎への注射を受けたか——をするまで、散発的な感染に見えていた。1976年のフィラデルフィアの在郷軍人病では、調査官は数か月間ヒト-ヒト感染を追い、最後に全員が同じホテルにいただけだと分かった。医療従事者の感染はヒト-ヒト感染の決定的証拠とされがちだが、感染源が院外にあった実例もある。'),
    lessons: [
      T('續發率要看分母、追蹤期與發病間隔；「同時發病」多半是共同暴露。', 'Read a secondary attack rate with its denominator, its follow-up and its intervals; "simultaneous" illness usually means shared exposure.', '二次発病率は分母・追跡期間・発症間隔とともに読む。「同時発症」は多くの場合、共通曝露である。'),
      T('職業不是暴露史。要問她做了什麼，而不是她是什麼。', 'An occupation is not an exposure history. Ask what she did, not what she is.', '職業は曝露歴ではない。何者かではなく、何をしたかを訊く。'),
      T('把資料合併會掩蓋異質性；先分開算，再決定能不能合。', 'Pooling hides heterogeneity. Work the groups separately first; then decide whether they may be pooled.', '合算は異質性を隠す。まず分けて計算し、それから合算してよいか決める。'),
      T('初步判斷要附信心程度，並預先想好：哪一種新資料會讓你改口。', 'State a confidence level with a preliminary judgment, and decide beforehand what new finding would make you change it.', '暫定判断には確度を添え、どんな新知見が出たら改めるかを事前に決めておく。'),
    ],
    sources: [
      'Smith RM et al. Fungal infections associated with contaminated methylprednisolone injections. N Engl J Med 2013',
      'Fraser DW et al. Legionnaires\' disease: description of an epidemic of pneumonia. N Engl J Med 1977',
      'WHO. Outbreak investigation: household transmission investigation protocols (Unity Studies), 2020',
      'Gregg MB (ed). Field Epidemiology, 3rd ed. Oxford University Press, 2008',
    ],
    dramatized: T('全部人物、病例、數字、船舶、公司與產品皆為虛構。本章內容隨隱藏的「真相包」而異：同一批病人，在不同真相下有不同的暴露史。', 'All persons, cases, figures, the ship, the company and the product are invented. The content of this chapter varies with the hidden truth package: the same patients have different exposure histories under different truths.', '人物、症例、数値、船舶、企業、製品はすべて架空である。本章の内容は隠された「真相パッケージ」によって変わる。同じ患者が、真相ごとに異なる曝露歴を持つ。'),
  },
};
