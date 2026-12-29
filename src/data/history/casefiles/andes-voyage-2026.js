// South Atlantic, April to May 2026: Andes virus on an expedition cruise. The camera follows the ship (`at` on a node).
// The ship, its operator and every private person stay unnamed. Facts: src/data/history/factcheck.js.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, doc, table, epi, map, timeline } from '../dsl.js';

const at = (lat, lon, place) => ({ lat, lon, place });
const SEA = at(-55.5, -52, T('南大西洋，南喬治亞島以西', 'South Atlantic, west of South Georgia', '南大西洋、サウスジョージア島の西'));
const TRISTAN = at(-37.07, -12.31, T('崔斯坦達庫尼亞島', 'Tristan da Cunha', 'トリスタンダクーニャ島'));
const HELENA = at(-15.92, -5.72, T('聖赫勒拿島', 'Saint Helena', 'セントヘレナ島'));
const JOBURG = at(-26.13, 28.23, T('南非約翰尼斯堡', 'Johannesburg, South Africa', '南アフリカ・ヨハネスブルク'));
const PRAIA = at(14.91, -23.51, T('維德角普拉亞外海', 'Off Praia, Cabo Verde', 'カーボベルデ・プライア沖'));
const TENERIFE = at(28.08, -16.49, T('西班牙特內里費島', 'Tenerife, Spain', 'スペイン・テネリフェ島'));
const ANSWER = T('接起電話', 'Answer the call', '電話を取る');

export default {
  id: 'cf.andes-voyage-2026', kind: 'historical', structure: 'gate',
  era: { year: 2026, place: T('南大西洋', 'South Atlantic Ocean', '南大西洋'), lat: -30, lon: -20 },
  title: T('沒有港口的船', 'A Ship Without a Harbour', '港のない船'),
  subtitle: T('2026 年 4 月至 7 月，探險郵輪上的安地斯病毒', 'Andes virus on an expedition cruise, April to July 2026', '2026年4月〜7月、探検クルーズ船のアンデスウイルス'),
  teaser: T(
    '一艘探險郵輪從世界的盡頭出發，往北航行。第十一天，船上有人過世。沒有檢體，沒有診斷，下一個港口還在幾天之外。',
    'An expedition ship leaves the end of the world and sails north. On the eleventh day somebody on board dies. There is no specimen, no diagnosis, and the next harbour is days away.',
    '一隻の探検クルーズ船が、世界の果てから北へ向かいます。十一日目、船内で一人が亡くなりました。検体も診断もなく、次の港まではまだ何日もかかります。'),
  pov: T('船舶遠距醫療顧問，後來加入跨國疫情協調小組（虛構的綜合角色）', 'A remote medical adviser to ships, later seconded to the international coordination team (an invented composite)', '船舶向けの遠隔医療顧問。のちに多国間の調整チームに加わる（架空の合成人物）'),
  difficulty: 4, minutes: 25, tags: ['hantavirus', 'andes-virus', 'cruise-ship', 'contact-tracing', 'quarantine', 'ihr'],
  vars: { chain: 0, care: 0 },   // chain: how well the chain can be followed and cut; care: how people were treated
  start: 'n.call',
  nodes: {
    /* ---------- Act I: the other end of the line ---------- */
    'n.call': scene(T(
      '2026 年 4 月 6 日。衛星電話有兩秒的延遲，所以每句話說完，你都要先聽一段海浪。\n\n船 4 月 1 日從烏斯懷亞出發，要穿越整個南大西洋，乘客平均約六十五歲，許多人是為了看鳥而來。船醫說，有位年長男性乘客發燒、頭痛、輕微腹瀉。「大概是腸胃炎。船上能驗的只有流感和新冠，都是陰性。」',
      `6 April 2026. The satellite line has a delay of two seconds, so after every sentence you listen to the sea.\n\nThe ship left Ushuaia on 1 April to cross the whole South Atlantic. Its passengers are about sixty-five on average, and many have come for the birds. The ship's doctor tells you about an older man with fever, headache and mild diarrhoea. "Probably a stomach bug. All we can test for on board is influenza and COVID, and both are negative."`,
      '2026年4月6日。衛星電話には二秒の遅れがあり、一言話すたびに、まず波の音を聞くことになります。\n\n船は4月1日にウシュアイアを出て、南大西洋を縦断します。乗客の平均年齢は約六十五歳。鳥を見に来た人も大勢います。船医によると、高齢の男性乗客に発熱、頭痛、軽い下痢があるとのこと。「おそらく胃腸炎です。船で検査できるのはインフルエンザと新型コロナだけで、どちらも陰性でした」'),
    [
      pick('history', 'n.history', T('「他上船之前，去過哪些地方？」', '"Where had he been before he boarded?"', '「乗船する前は、どこにいらしたのですか」'), { add: { chain: 1 } }),
      pick('fluids', 'n.death', T('「先補充水分、量體溫，明天再通一次電話。」', '"Fluids, a temperature chart, and call me again tomorrow."', '「まず水分補給と検温を。明日また電話をください」')),
      pick('isolate', 'n.death', T('「先請他留在艙房，照顧的人戴口罩和手套。」', '"Keep him in his cabin, and whoever looks after him wears a mask and gloves."', '「客室で休んでもらい、世話をする人はマスクと手袋を」'), { add: { chain: 1 } }),
    ], { mood: 'calm', show: ['x.route'], at: SEA }),
    'n.history': scene(T(
      '船醫回來時，紙張窸窣作響。「三個多月的公路旅行。阿根廷、智利、烏拉圭，和伴侶一起。」\n\n你把這行字抄下來，在旁邊畫了一個問號。這時候它還不代表什麼。每一條線索剛出現時，都長得像閒聊。',
      `You hear paper rustle when the doctor comes back. "More than three months on the road. Argentina, Chile, Uruguay, with his partner."\n\nYou copy the line down and put a question mark beside it. It means nothing yet. Every clue looks like small talk when it first arrives.`,
      '船医が戻ると、紙の擦れる音がしました。「三か月余りの車での旅だそうです。アルゼンチン、チリ、ウルグアイ。パートナーと一緒に」\n\nその一行を書き写し、横に疑問符をつけます。まだ何の意味もありません。手がかりは、現れたときにはたいてい雑談の顔をしています。'),
    go('n.death'), { mood: 'calm', at: SEA }),
    'n.death': scene(T(
      '4 月 11 日。電話比約定的時間早了六個小時。\n\n「他呼吸越來越急，然後就停了。我們盡力了。」兩秒。海浪。「他的伴侶還坐在旁邊。」\n\n船長需要對全船說話。他問你：死因該怎麼說？',
      `11 April. The call comes six hours early.\n\n"His breathing got faster and faster, and then it stopped. We did what we could." Two seconds. The sea. "His partner is still sitting with him."\n\nThe captain has to speak to the whole ship. You are asked what to say about the cause.`,
      '4月11日。電話は約束より六時間早く鳴りました。\n\n「呼吸がどんどん速くなって、止まりました。できることはしました」。二秒。波の音。「パートナーの方は、まだそばに座っています」\n\n船長は全船に話をしなければなりません。死因をどう伝えるべきかと、あなたに尋ねます。'),
    [
      pick('unknown', 'n.notice', T('「死因不明。請有發燒或不舒服的人立刻告訴我們。」', '"The cause is not known. If you have a fever or feel unwell, tell us at once."', '「死因は不明です。熱や体調不良のある方は、すぐに知らせてください」'), { add: { chain: 2, care: 1 } }),
      pick('natural', 'n.buffet', T('「自然死亡，沒有傳染性，請大家安心。」', '"Natural causes. Not infectious. Please do not worry."', '「自然死です。感染の心配はありません。ご安心ください」')),
      pick('seal', 'n.notice', T('「先不說死因，全船立刻關進艙房。」', '"Say nothing about the cause and confine everybody to their cabins now."', '「死因には触れず、全員を直ちに客室にとどめてください」'), { add: { chain: 2, care: -1 } }),
    ], { mood: 'elegy', at: SEA }),
    'n.buffet': scene(T(
      '廣播之後，日子照舊。自助餐檯前有人排隊，演講廳裡有人講信天翁，甲板上有人把望遠鏡借給陌生人。\n\n沒有人做錯事。他們聽到的是「沒有傳染性」，於是照著這句話生活。',
      `After the announcement, life goes on. There is a queue at the buffet, a lecture about albatrosses, and on deck people lend their binoculars to strangers.\n\nNobody is doing anything wrong. They were told it was not infectious, and they are living by that sentence.`,
      '放送のあとも、日常は続きます。ビュッフェには列ができ、講堂ではアホウドリの話があり、デッキでは見知らぬ人に双眼鏡を貸す姿があります。\n\n誰も間違ったことはしていません。「感染の心配はない」と聞き、その言葉のとおりに過ごしているだけです。'),
    go('d.sample'), { mood: 'tension', at: SEA }),
    'n.notice': scene(T(
      '船上安靜了一些。有人把椅子拉開，有人在餐廳門口放了一瓶乾洗手，瓶身用奇異筆寫著「企鵝也要洗手」。\n\n當天晚上有兩個人來報告自己喉嚨痛。隔天都好了。船醫說抱歉白忙一場。你說不會，這正是名單開始有用的樣子。',
      `The ship grows a little quieter. Chairs are moved apart. By the dining room somebody leaves a bottle of hand gel labelled in marker pen: PENGUINS WASH TOO.\n\nThat evening two people report a sore throat. Both are fine the next day. The doctor apologises for the false alarm. You say there is nothing to be sorry for: this is what a list looks like when it starts to work.`,
      '船内は少し静かになりました。椅子の間隔が空き、食堂の入り口には誰かが手指消毒液を置いています。ボトルにはマジックで「ペンギンも手洗い」。\n\nその晩、二人が喉の痛みを申し出ました。翌日には二人とも元気です。船医は空振りを詫びますが、あなたは首を振ります。名簿が働き始めるとは、こういうことです。'),
    go('d.sample'), { mood: 'hope', at: SEA }),
    'd.sample': deduce('single', T('船上驗不出原因，離實驗室有好幾天航程。今晚最不該錯過的是哪件事？', 'The ship cannot find the cause and is days from any laboratory. What must not be missed tonight?', '船内では原因を突き止められず、検査室までは何日もかかります。今夜、逃してはならないのはどれでしょうか。'), [
      ['clean', '趕快把艙房掃乾淨，恢復使用', 'Sweep the cabin out quickly and put it back in use', '客室を急いで掃き清め、使えるようにする'],
      ['keep', '在有防護下留取並冷凍保存檢體，記下時間與保存條件', 'With protection, take specimens and freeze them, noting the time and how they were kept', '防護をしたうえで検体を採って凍結し、時刻と保存条件を記録する'],
      ['wait', '等靠港再說，反正船上驗不了', 'Wait for a port, since nothing can be tested here', '寄港まで待つ。どうせ船では検査できない'],
    ], 'keep', T(
      '真實事件中，第一位病人始終沒有留下檢體，所以至今只能列為「極可能病例」。今天驗不了的東西，也許三週後有人驗得了，前提是它還在。',
      'In the real event no specimen from the first patient ever existed, which is why he can only be counted as a probable case. What cannot be tested today may be testable in three weeks, provided it still exists.',
      '実際の事例では、最初の患者の検体は残っておらず、今も「可能性の高い例」としか数えられません。今日調べられないものも、三週間後なら調べられるかもしれません。残っていれば、の話です。'), 'n.tristan'),
    'n.tristan': scene(T(
      '4 月 13 日。海平線上升起一座火山，山腳有一個村子。崔斯坦達庫尼亞，兩百二十一人，沒有機場，醫療團隊兩個人。\n\n對乘客來說，這是一輩子一次的登島。其中一位要在這裡下船。對島民來說，一艘剛有人死於不明原因的船，正要放下小艇。',
      `13 April. A volcano rises from the horizon with a village at its foot. Tristan da Cunha: 221 people, no airstrip, a medical team of two.\n\nFor the passengers this is the landing of a lifetime, and one of them is ending the voyage here. For the islanders, a ship on which somebody has just died of an unknown cause is lowering its boats.`,
      '4月13日。水平線に火山が現れ、ふもとに村が見えます。トリスタンダクーニャ、人口221人。滑走路はなく、医療チームは二人だけです。\n\n乗客にとっては一生に一度の上陸で、一人はここで船を降ります。島の人々にとっては、原因不明の死者が出たばかりの船が、ボートを下ろそうとしているところです。'),
    [
      pick('tell', 'n.helena', T('先把死亡事件告訴島上的醫療團隊，讓他們決定要不要開放登島', 'Tell the island\'s medical team about the death first, and let them decide about the landing', '先に島の医療チームへ死亡の件を伝え、上陸を認めるかどうかを判断してもらう'), { add: { chain: 1, care: 1 } }),
      pick('screen', 'n.helena', T('登島前量體溫，沒發燒就放行', 'Take temperatures before landing and let everybody without a fever go', '上陸前に検温し、熱がなければ許可する'), { add: { chain: 1 } }),
      pick('land', 'n.helena', T('照原訂行程登島，畢竟死因是「自然」', 'Land as planned; the death was "natural", after all', '予定どおり上陸する。死因は「自然」なのだから')),
    ], { mood: 'tension', at: TRISTAN }),
    'n.helena': scene(T(
      '4 月 24 日，聖赫勒拿島。這幾天有三十多人在這裡下船，回到十幾個國家。逝者也在這裡離船，他的伴侶陪著他。她說胃不太舒服。\n\n下船名單傳到你手上：姓名、艙房號。沒有電話，沒有下一班飛機，沒有目的地。',
      `24 April, Saint Helena. Over these days more than thirty people leave the ship here, bound for a dozen countries. The man who died leaves it too, and his partner goes with him. She says her stomach is unsettled.\n\nThe list of those going ashore reaches you: names and cabin numbers. No telephone numbers, no onward flights, no destinations.`,
      '4月24日、セントヘレナ島。この数日で三十人余りがここで船を降り、十数か国へ帰っていきます。亡くなった男性もここで船を離れ、パートナーが付き添います。胃の調子がよくないと言っています。\n\n下船者の名簿が届きました。氏名と客室番号だけ。電話番号も、次の便も、行き先もありません。'),
    [
      pick('full', 'n.flight', T('趁人還在島上，逐一補齊電話、航班與目的地', 'Complete it while they are still on the island: telephone, flights, destination, one by one', '島にいるうちに、電話、便名、行き先を一人ずつ埋めていく'), { add: { chain: 2 } }),
      pick('partner', 'n.flight', T('先請島上醫師看那位伴侶，勸她暫緩搭機', 'Ask the island\'s doctors to see his partner first, and advise her not to fly yet', 'まずパートナーを島の医師に診てもらい、搭乗を見合わせるよう勧める'), { add: { chain: 1, care: 1 } }),
      pick('leaflet', 'n.flight', T('發一張衛教單，請大家不舒服就近就醫', 'Hand out a leaflet: if unwell, see a doctor near you', '案内を一枚配る。体調が悪ければ最寄りの医療機関へ')),
    ], { mood: 'tension', at: HELENA }),
    'n.flight': scene(T(
      '你的電子郵件比那班飛機晚了一個小時。\n\n4 月 25 日，她在飛往約翰尼斯堡的航班上惡化。4 月 26 日，她在急診室過世。\n\n十五天前，她還坐在他的床邊。你在紀錄上寫下她的發病日，寫得很慢。',
      `Your e-mail is an hour behind the aircraft.\n\nOn 25 April she becomes gravely ill on the flight to Johannesburg. On 26 April she dies in an emergency department.\n\nFifteen days earlier she had been sitting at his bedside. You write the date her illness began into the record, and you write it slowly.`,
      'あなたのメールは、飛行機に一時間及びませんでした。\n\n4月25日、彼女はヨハネスブルク行きの機内で容体が悪化します。4月26日、救急外来で亡くなりました。\n\n十五日前には、彼のベッドのそばに座っていた人です。記録に発症日を書き入れます。ゆっくりと。'),
    go('d.interval', T('把日期排在一起', 'Put the dates side by side', '日付を並べてみる')), { mood: 'elegy', show: ['x.line'], at: JOBURG }),
    'd.interval': deduce('single', T('4 月 30 日，名單上有六個人。第一位與後面幾位的發病日，中間空了大約兩週半。最能解釋這段空白的是什麼？', 'By 30 April six people are on the list. Some two and a half weeks lie between the first onset and the others. What best explains the gap?', '4月30日、名簿には六人。最初の発症とその後の人たちの間には、およそ二週間半の空白があります。これを最もよく説明するのはどれでしょうか。'), [
      ['food', '同一餐食物中毒', 'Food poisoning from a single meal', '一度の食事による食中毒'],
      ['flu', '流感在船上一路傳開，只是沒人通報', 'Influenza spreading all along, only nobody reported it', 'インフルエンザが広がり続けていたが、誰も届け出なかった'],
      ['gen', '第一位傳給了後面的人，而這種病的潛伏期很長', 'The first patient passed it on, and the disease has a long incubation period', '最初の患者からうつり、その病気の潜伏期間が長い'],
    ], 'gen', T(
      '食物中毒會擠在幾小時到幾天內。流感兩、三天就一代，中間不會空這麼久。一個人，一段長長的沉默，然後一群人：這是「潛伏期很長的人傳人」留下的形狀。糟糕的是，這也代表今天覺得自己沒事的人，還要再等好幾週才知道。',
      'Food poisoning would crowd into hours or days. Influenza makes a new generation every two or three days and would leave no such hole. One person, a long silence, then a group: that is the shape left by person-to-person spread with a long incubation period. The hard part is what follows from it. Those who feel well today will not know for weeks.',
      '食中毒なら、数時間から数日に集中します。インフルエンザなら二、三日で次の世代が現れ、これほどの空白はできません。一人、長い沈黙、そして集団。潜伏期間の長い、人から人への感染が残す形です。つらいのは、その先です。今日元気な人も、自分がどうなるかは何週間も分かりません。'), 'n.email'),
    /* ---------- Act II: a name ---------- */
    'n.email': scene(T(
      '5 月 1 日，南非放假。一封電子郵件從英國寄到約翰尼斯堡一位感染症專家的信箱：有艘船，我們很擔心。\n\n那艘船有位乘客四天前從亞森欣島後送過來，現在躺在加護病房。所有常見的檢查都做了，全部陰性。你被拉進視訊會議，畫面裡每個人背後都是假日的客廳。',
      `1 May, a public holiday in South Africa. An e-mail from Britain reaches an infectious disease specialist in Johannesburg: there is a ship, and we are worried.\n\nOne of its passengers was flown out by way of Ascension Island and is now in intensive care there. Every usual test has been done. Every one is negative. You are pulled into a video call in which everybody has a holiday living room behind them.`,
      '5月1日、南アフリカは祝日です。英国からヨハネスブルクの感染症専門家に一通のメールが届きます。ある船のことで、とても心配しています、と。\n\nその船の乗客が一人、アセンション島を経て搬送され、いま集中治療室にいます。通常の検査はすべて行い、すべて陰性。あなたもビデオ会議に呼ばれました。画面の誰もが、祝日の居間を背にしています。'),
    go('d.pathogen', T('把陰性報告攤開', 'Spread out the negative reports', '陰性の報告を広げる')), { mood: 'crisis', show: ['x.neg'], at: JOBURG }),
    'd.pathogen': deduce('single', T('退伍軍人菌、流感、瘧疾都排除了。哪條線索最該讓漢他病毒登上名單？', 'Legionella, influenza and malaria have been ruled out. Which clue should put hantavirus on the list?', 'レジオネラ、インフルエンザ、マラリアは否定されました。ハンタウイルスを候補に載せるべき手がかりはどれでしょうか。'), [
      ['old', '病人年紀偏大', 'The patients are elderly', '患者が高齢であること'],
      ['ship', '發生在船上', 'It happened on a ship', '船で起きたこと'],
      ['trip', '最早的病人上船前在南美待了三個多月，而且肺部惡化得非常快', 'The first patient spent over three months in South America before boarding, and the lungs fail very fast', '最初の患者が乗船前に三か月余り南米に滞在し、しかも肺の悪化が非常に速いこと'],
    ], 'trip', T(
      '船上的呼吸道群聚，大家先想到的是退伍軍人菌和流感，這很合理。改變方向的是兩件事放在一起：旅遊史，以及病程的速度。當初那句像閒聊的「你去過哪裡」，在這裡變成了檢驗申請單上的一個勾。',
      'For a respiratory cluster at sea, everybody thinks first of Legionella and influenza, and rightly. What changed direction was two things together: the travel history and the speed of the illness. The question that sounded like small talk, "where had he been?", is now a tick on a laboratory form.',
      '船での呼吸器の集団感染なら、まずレジオネラとインフルエンザを考えます。もっともなことです。方向を変えたのは、渡航歴と病状の速さという二つの組み合わせでした。雑談のようだった「どこにいらしたのですか」が、ここで検査依頼書のチェック一つになります。'), 'n.tube'),
    'n.tube': scene(T(
      '有人想起另一位病人：在急診過世的那位女士。她應該有抽過血。\n\n醫院回電說，那管血還在，排在今天的銷毀清單上。',
      `Somebody remembers the other patient, the woman who died in the emergency department. Blood must have been taken.\n\nThe hospital rings back. The tube is still there. It is on today's list for destruction.`,
      '誰かがもう一人の患者を思い出します。救急外来で亡くなった女性です。採血はしていたはずだ、と。\n\n病院から折り返しがありました。その採血管はまだあります。今日の廃棄リストに載っています。'),
    [
      pick('run', 'n.name', T('請人立刻去醫院，路上再補公文', 'Send somebody to the hospital now and do the paperwork on the way', 'すぐに人を病院へ向かわせ、書類は道中で整える'), { add: { chain: 1 } }),
      pick('form', 'n.name', T('先跑完調閱檢體的公文，一式三份', 'Complete the request form first, in triplicate', 'まず検体の請求書類を整える。三部複写で')),
      pick('living', 'n.name', T('先專心救活著的那一位，檢體請同事處理', 'Concentrate on the patient who is alive and ask a colleague to see to the tube', '生きている患者に集中し、採血管は同僚に任せる'), { add: { care: 1 } }),
    ], { mood: 'crisis', at: JOBURG }),
    'n.name': scene(T(
      '那管血救回來了，靠的是一位同事和一點運氣。\n\n5 月 2 日，漢他病毒陽性。同一天，船上又有一位乘客過世。英國透過《國際衛生條例》窗口通報世界衛生組織。5 月 6 日，定序給了它完整的名字：安地斯病毒。\n\n會議裡安靜下來。漢他病毒有很多種，幾乎都是鼠傳人。已知會在人與人之間傳播的，只有這一種。',
      `The tube is saved, thanks to a colleague and a little luck.\n\n2 May: hantavirus, positive. That same day another passenger dies on board. The United Kingdom notifies the World Health Organization through its International Health Regulations channel. By 6 May sequencing has given the virus its full name: Andes virus.\n\nThe call goes quiet. There are many hantaviruses, and people catch nearly all of them from rodents. Only one is known to pass between people. This one.`,
      '採血管は救われました。一人の同僚と、少しの幸運のおかげです。\n\n5月2日、ハンタウイルス陽性。同じ日、船内でもう一人の乗客が亡くなります。英国は国際保健規則の窓口を通じて世界保健機関に通報しました。5月6日、遺伝子解析が正式な名を告げます。アンデスウイルス。\n\n会議が静まりました。ハンタウイルスには多くの種類があり、ほとんどはネズミから人にうつります。人から人への感染が知られているのは、ただ一種。これです。'),
    go('d.meaning'), { mood: 'crisis', show: ['x.epuyen'], at: JOBURG }),
    'd.meaning': deduce('single', T('記者問：「會人傳人，所以是下一場大流行嗎？」依照 2018 至 2019 年阿根廷那次疫情的資料，最誠實的回答是哪個？', 'A reporter asks: "It spreads between people, so is this the next pandemic?" Going by the Argentine outbreak of 2018 to 2019, which answer is the most honest?', '記者が尋ねます。「人から人にうつる。では次のパンデミックですか」。2018〜2019年のアルゼンチンの事例に照らして、最も誠実な答えはどれでしょうか。'), [
      ['yes', '是，必須立刻全面停航停飛', 'Yes. All ships and flights must stop at once', 'はい。船も飛行機も直ちに全面停止すべきです'],
      ['no', '完全不用擔心，回去上班吧', 'There is nothing at all to worry about. Go back to work', 'まったく心配いりません。仕事に戻ってください'],
      ['chain', '會傳，但靠隔離病人、追蹤接觸者，那次就斷了鏈；所以現在要找到每一個人', 'It can spread, but isolating patients and following contacts broke that chain. So now we have to find everybody', '感染は広がりますが、患者の隔離と接触者の追跡で前回の鎖は断たれました。だから今、一人残らず見つける必要があります'],
    ], 'chain', T(
      '那次疫情在採取措施前，每位病人平均傳給約 2.1 人；隔離與檢疫之後降到約 0.96，低於 1，鏈就斷了。同一個病毒，差別在於有沒有找到人。安心和恐慌都太快，名單比較慢，但有用。',
      'Before measures were taken in that outbreak, each patient infected about 2.1 others on average; after isolation and quarantine the figure fell to about 0.96. Below one, chains end. The virus was the same. The difference was whether people were found. Reassurance and panic are both quick. A list is slower, and it works.',
      'その事例では、対策前は患者一人から平均約2.1人に感染しましたが、隔離と検疫の後は約0.96に下がりました。1を下回れば、鎖は途切れます。ウイルスは同じ。違いは、人を見つけたかどうかです。安心も恐慌も手っ取り早い。名簿は遅いけれど、効きます。'), 'n.praia'),
    /* ---------- Act III: a harbour ---------- */
    'n.praia': scene(T(
      '船停在維德角外海，亮著燈，誰也靠不了岸。147 人，23 個國籍。港口沒有條件安全接下這麼多可能感染的人，只能送上補給、隔離空間和三趟醫護。\n\n5 月 6 日，你跟著一個小組搭小艇靠過去，沿著舷梯往上爬。你認得每一個聲音，從來沒見過任何一張臉。',
      `The ship lies off Cabo Verde with its lights on and cannot come in: 147 people, 23 nationalities. The port has no safe way to receive so many who may be infected. It sends what it can: supplies, an isolation area, medical staff who go out three times.\n\nOn 6 May you go alongside in a small boat with a team and climb the ladder. You know every voice on board. You have never seen a single face.`,
      '船はカーボベルデ沖に明かりを灯したまま、岸に着けずにいます。147人、23の国籍。港には、感染の疑いのあるこれだけの人を安全に受け入れる備えがありません。それでも物資と隔離場所を用意し、医療者が三度、船まで通いました。\n\n5月6日、あなたはチームとともに小さなボートで船に寄せ、舷梯を上ります。声はすべて知っています。顔は一つも見たことがありません。'),
    [
      pick('sick', 'n.cabin', T('先後送病人，包括病倒的船上醫護與嚮導', 'Evacuate the sick first, including the ship\'s own staff who fell ill caring for others', 'まず患者を搬送する。看護にあたって倒れた船のスタッフも含めて'), { add: { chain: 1, care: 1 } }),
      pick('zones', 'n.cabin', T('先分區：誰照顧過病人、誰同桌吃飯、誰同房', 'Zone the ship first: who nursed the sick, who shared a table, who shared a cabin', 'まず区分けする。誰が看護し、誰が同じ食卓を囲み、誰が同室だったか'), { add: { chain: 2 } }),
      pick('swab', 'n.cabin', T('先替全船每個人採檢，陰性的就可以放心', 'Test everybody first; those who are negative can relax', 'まず全員を検査する。陰性の人は安心してよい'), { add: { chain: 1 } }),
    ], { mood: 'tension', at: PRAIA }),
    'n.cabin': scene(T(
      '你一間一間敲門。有人拼完了一千片的企鵝拼圖，少一片，堅持那片在上一個港口下船了。有人每天在舷窗邊記錄海鳥，問你病毒學家是不是也有「生涯清單」。\n\n最後一間，門開了一條縫。「醫師，」裡面的人說，「請告訴我實話。我會不會是下一個？」',
      `You knock on one door after another. Somebody has finished a thousand-piece puzzle of penguins with one piece missing, and insists that it got off at the last port. Somebody logs seabirds from the porthole every day and asks whether virologists keep a life list too.\n\nThe last door opens a hand's breadth. "Doctor," says the person inside, "tell me the truth. Am I going to be next?"`,
      '一部屋ずつ扉をたたきます。千ピースのペンギンのパズルを仕上げた人がいます。一つだけ足りず、その一片は前の港で下船したのだと言い張ります。舷窓から毎日海鳥を記録している人は、ウイルス学者にも「生涯リスト」があるのかと尋ねました。\n\n最後の扉が、手のひらほど開きます。「先生」と中の人が言いました。「本当のことを教えてください。次は私でしょうか」'),
    [
      pick('truth', 'n.harbour', T('「我不知道。但接下來四十二天，每天都會有人問你好不好。」', '"I don\'t know. But every day for the next forty-two days, somebody will ask how you are."', '「分かりません。でもこれから四十二日間、毎日誰かがあなたの具合を尋ねます」'), { add: { care: 2 } }),
      pick('odds', 'n.harbour', T('「依目前資料，多數接觸者不會發病。」然後解釋數字', '"On present figures most contacts do not fall ill," and explain the numbers', '「今のデータでは、接触者の多くは発症しません」と、数字を説明する'), { add: { care: 1 } }),
      pick('fine', 'n.harbour', T('「放心，一定不會有事。」', '"Don\'t worry. You will certainly be fine."', '「大丈夫。絶対に何も起きません」'), { add: { care: -1 } }),
    ], { mood: 'elegy', at: PRAIA }),
    'n.harbour': scene(T(
      '接下來要去哪裡？西班牙同意在加那利群島接人，島上卻不是每個人都同意。居民記得六年前的事，地方政府公開反對。\n\n碼頭外有人舉著牌子，也有人默默放下一箱水果，沒有留名。',
      `Where next? Spain agrees to receive the passengers in the Canary Islands, but not everybody on the islands does. Residents remember what happened six years ago, and the regional government objects in public.\n\nOutside the port some people hold up signs. Somebody else sets down a crate of fruit and leaves no name.`,
      '次はどこへ向かうのか。スペインはカナリア諸島での受け入れに同意しましたが、島の全員が賛成しているわけではありません。住民は六年前を覚えており、地元の政府は公然と反対します。\n\n港の外にはプラカードを掲げる人がいます。果物の箱をそっと置き、名も告げずに去る人もいます。'),
    [
      pick('open', 'n.island', T('公開整套動線，親自到鎮上回答居民的問題', 'Publish the whole route and go into town to answer questions in person', '動線をすべて公開し、自ら町へ出向いて住民の質問に答える'), { add: { chain: 1, care: 2 } }),
      pick('night', 'n.quay', T('半夜悄悄靠岸，天亮前全部送走', 'Bring them in quietly at night and have everybody gone by dawn', '夜中にひそかに着け、夜明け前に全員を送り出す')),
      pick('sail', 'n.island', T('不要靠了，直接開回北歐，再多航行一週', 'Do not stop. Sail straight on to northern Europe, another week at sea', '寄港せず、そのまま北ヨーロッパへ。さらに一週間の航海を続ける'), { add: { chain: -1, care: -1 } }),
    ], { mood: 'tension', at: TENERIFE }),
    'n.quay': scene(T(
      '計畫在晚餐前就上了新聞。原本願意聽的人，現在只想知道你還瞞了什麼。\n\n你花了整個晚上，解釋一件用一張地圖、十分鐘就能說清楚的事。',
      `The plan is on the news before dinner. People who had been willing to listen now only want to know what else you are hiding.\n\nYou spend the whole night explaining something that a map and ten minutes would have made clear.`,
      '計画は夕食前にニュースになりました。耳を傾けてくれていた人たちも、今はほかに何を隠しているのかを知りたがるだけです。\n\n地図一枚と十分があれば済んだ説明に、一晩かかりました。'),
    go('n.island', T('把地圖貼出來', 'Put the map up', '地図を貼り出す'), { add: { care: -1 } }), { mood: 'crisis', at: TENERIFE }),
    'n.island': scene(T(
      '同一個週末，四月下船的那位乘客在崔斯坦達庫尼亞病倒了。島上的氧氣快用完，最近的港口要航行好幾天，而且沒有跑道。\n\n於是一架運輸機從英國起飛，在亞森欣島轉場，空中加油，再飛三千公里。六名傘兵、兩名軍醫護，和氧氣一起，跳進風裡。\n\n島上兩百二十一人，抬頭看著降落傘打開。',
      `That same weekend the passenger who left the ship in April lies ill on Tristan da Cunha. The island's oxygen is running out. The nearest port is days away by sea, and there is no runway.\n\nSo a transport aircraft leaves Britain, stages through Ascension Island, refuels in the air and flies another three thousand kilometres. Six paratroopers and two military clinicians jump into the wind, and the oxygen goes with them.\n\nTwo hundred and twenty-one islanders look up and watch the parachutes open.`,
      '同じ週末、四月に船を降りた乗客が、トリスタンダクーニャで病に伏していました。島の酸素は尽きかけています。最寄りの港まで船で何日もかかり、滑走路はありません。\n\nそこで一機の輸送機が英国を発ち、アセンション島を経由し、空中給油を受けて、さらに三千キロを飛びます。空挺隊員六人と軍の医療者二人が、酸素とともに風の中へ跳びました。\n\n島の二百二十一人が、開いていく落下傘を見上げています。'),
    go('d.order', T('回到特內里費', 'Back to Tenerife', 'テネリフェへ戻る')), { mood: 'hope', at: TRISTAN }),
    'd.order': deduce('order', T('5 月 10 日清晨，船在港外約五百公尺下錨。請排出下船的順序。', 'Dawn, 10 May. The ship anchors some five hundred metres off the port. Put the disembarkation in order.', '5月10日の夜明け、船は港の沖およそ五百メートルに錨を下ろしました。下船の手順を並べてください。'), [
      ['bus', '專車直接開到機場，不經過市區', 'Dedicated buses straight to the airport, not through town', '専用バスで空港へ直行し、市街地は通らない'],
      ['home', '回國後檢疫並每日追蹤，到第 42 天', 'Quarantine and daily follow-up at home until day 42', '帰国後に検疫と毎日の健康観察を行い、42日目まで続ける'],
      ['check', '在船上逐一評估症狀，有症狀者另外後送', 'Assess everybody on board; those with symptoms travel separately', '船内で一人ずつ症状を確認し、症状のある人は別に搬送する'],
      ['boat', '穿著防護、依航班分批搭小艇上岸，一人一個小包', 'In protective clothing, ashore by small boat in groups by flight, one small bag each', '防護具を着け、便ごとに分かれて小型ボートで上陸する。荷物は小さな鞄一つ'],
      ['plane', '搭包機回國，不搭一般航班', 'Home by chartered aircraft, never a scheduled flight', 'チャーター機で帰国する。一般の便は使わない'],
    ], ['check', 'boat', 'bus', 'plane', 'home'], T(
      '重點不在速度，而在每一步都沒有交叉。船沒有靠上碼頭，乘客沒有走進航廈，行李留在船上。只有最後一步最長，也最容易被忘記：下飛機之後，還有四十二天。',
      'The point is not speed but that no step crosses another. The ship never touches the quay, the passengers never enter a terminal, and the luggage stays behind. The last step is the longest and the easiest to forget. After the aircraft lands there are still forty-two days.',
      '大切なのは速さではなく、どの段階でも動線が交わらないことです。船は岸壁に着かず、乗客はターミナルに入らず、荷物は船に残ります。最後の段階がいちばん長く、いちばん忘れられやすい。飛行機を降りてから、まだ四十二日あるのです。'), 'n.rumour'),
    'n.rumour': scene(T(
      '船空了，網路滿了。有人說這是新的新冠，有人說是疫苗害的，有人在賣一種「專治漢他」的驅蟲藥。\n\n你有三十秒的電視時間。',
      `The ship empties and the internet fills. It is the new COVID, say some. Vaccines did it, say others. Somebody is selling a worming tablet as a cure for hantavirus.\n\nYou have thirty seconds on television.`,
      '船は空になり、ネットはあふれました。新しいコロナだと言う人、ワクチンのせいだと言う人、「ハンタに効く」と駆虫薬を売る人までいます。\n\nテレビで話せるのは三十秒です。'),
    [
      pick('clear', 'n.wait', T('「這不是另一場新冠。它靠密切而長時間的接觸傳播，目前沒有特效藥，我們正在追蹤每一位接觸者。」', '"This is not another COVID. It spreads through close, prolonged contact. There is no specific drug, and we are following every contact."', '「これは新たなコロナではありません。密接で長時間の接触でうつります。特効薬はなく、接触者を一人残らず追っています」'), { add: { chain: 1, care: 1 } }),
      pick('mock', 'n.wait', T('拿起那盒驅蟲藥開個玩笑', 'Hold up the worming tablets and make a joke', '駆虫薬の箱を手に、冗談を言う')),
      pick('silent', 'n.wait', T('不回應，免得替謠言打廣告', 'Say nothing, so as not to advertise the rumours', '反応しない。噂の宣伝になるだけだ'), { add: { care: -1 } }),
    ], { mood: 'tension', at: TENERIFE }),
    'n.wait': scene(T(
      '接下來是最不像電影的部分：等。三十三個國家與地區，六百五十多位接觸者，每天量體溫、每週抽血。\n\n5 月裡又有幾個人陽性，有些當時一點症狀也沒有。因為他們已經在檢疫中，曲線上多了幾格，新聞上少了幾條街。',
      `Then comes the part least like a film: waiting. Thirty-three countries and territories, more than 650 contacts, a temperature every day and blood every week.\n\nSeveral more people test positive in May, some without a single symptom at the time. They are already in quarantine. The curve gains a few squares, and the news loses a few streets.`,
      'ここから先は、いちばん映画らしくない場面です。待つこと。三十三の国と地域、六百五十人を超える接触者、毎日の検温と毎週の採血。\n\n5月にはさらに数人が陽性となりました。その時点で無症状の人もいます。すでに検疫中だったので、曲線のマスはいくつか増えても、ニュースに載る街は増えませんでした。'),
    go('d.origin', T('打開溯源報告', 'Open the report on the source', '感染源の報告を開く')), { mood: 'calm', show: ['x.voyage', 'x.curve', 'x.source'], at: TENERIFE }),
    'd.origin': deduce('single', T('報告最後一欄寫著「感染源」。依照手上的證據，該怎麼填？', 'The last field of the report reads "source of infection". On this evidence, what do you enter?', '報告書の最後の欄は「感染源」です。手元の証拠から、どう記入しますか。'), [
      ['tip', '烏斯懷亞的垃圾掩埋場，媒體都這樣說', 'The rubbish tip at Ushuaia, as the press has it', 'ウシュアイアの埋め立て地。報道はみなそう言っている'],
      ['open', '上船前在南美的陸地上感染；確切地點與時間尚未確定', 'Infected on land in South America before boarding; exact place and time not established', '乗船前に南米の陸上で感染。正確な場所と時期は未確定'],
      ['ship', '船上的老鼠', 'Rats on the ship', '船内のネズミ'],
    ], 'open', T(
      '船上沒有找到鼠類。烏斯懷亞附近捕到的老鼠，病毒是另一個變異型。基因體指向巴塔哥尼亞北部一帶的譜系，但旅程的日期和潛伏期對不起來，有的研究指向智利南部，有的不下結論。把「還不知道」寫清楚，下一個人才知道要從哪裡找起。',
      'No rodents were found on the ship. Those trapped near Ushuaia carried a different variant. The genomes point to a lineage around northern Patagonia, but the dates of the journey do not fit the incubation period well. One study points to southern Chile; others draw no conclusion. Write "not yet known" clearly, and the next person will know where to begin.',
      '船内からネズミは見つかりませんでした。ウシュアイア近郊で捕獲されたネズミのウイルスは別の変異型です。ゲノムはパタゴニア北部周辺の系統を示しますが、旅の日程と潜伏期間がうまく合いません。チリ南部を示す研究もあれば、結論を控える研究もあります。「まだ分からない」と明記しておけば、次の人がどこから探せばよいか分かります。'), 'n.gate'),
    'n.gate': scene(T(
      '7 月 2 日，世界衛生組織宣布疫情結束。13 位病人，3 位沒有回來。\n\n你的桌上還留著四月的那張便條，上面那個問號一直沒有擦掉。衛星電話又響了。是另一艘船，另一位乘客，發燒。\n\n兩秒的延遲。海浪。',
      `On 2 July the World Health Organization declares the outbreak over. Thirteen patients. Three did not come home.\n\nThe note from April is still on your desk, and its question mark was never rubbed out. The satellite telephone rings again. Another ship, another passenger, a fever.\n\nA delay of two seconds. The sea.`,
      '7月2日、世界保健機関が流行の終息を宣言しました。患者は十三人。三人は帰れませんでした。\n\n机にはまだ、四月のメモが残っています。あの疑問符は消さないままです。衛星電話がまた鳴りました。別の船、別の乗客、発熱。\n\n二秒の遅れ。波の音。'),
    [
      // one door on screen, five sets of conditions behind it: exactly one of them is ever open
      pick('names', 'e.names', ANSWER, { requires: [gte('chain', 9), gte('care', 5)] }),
      pick('list1', 'e.list', ANSWER, { requires: [gte('chain', 9), lt('care', 5)] }),
      pick('list2', 'e.list', ANSWER, { requires: [gte('chain', 6), lt('chain', 9)] }),
      pick('fruit', 'e.fruit', ANSWER, { requires: [lt('chain', 6), gte('care', 3)] }),
      pick('echo', 'e.echo', ANSWER, { requires: [lt('chain', 6), lt('care', 3)] }),
    ], { mood: 'elegy', show: ['x.timeline'], at: SEA }),
    /* ---------- Endings ---------- */
    'e.names': ending('e.names', 'triumphant', T('每一個名字', 'Every Name', 'すべての名前'), T(
      '名單上沒有一格是空的。每個下船的人都接到了電話，每扇艙門後面都有人知道實情。你沒能讓那三個人回家，但這條鏈停在你們看得見的地方。\n\n後來你在訓練教材的第一頁只放了一個問句。學員問這是什麼章節，你說：全部。',
      `There is not one empty field in the list. Everybody who left the ship was telephoned, and behind every cabin door somebody knew the truth. You could not bring those three people home, but the chain ended where you could all see it.\n\nLater you put a single question on the first page of the training manual. A student asks which chapter it belongs to. All of them, you say.`,
      '名簿に空欄は一つもありません。船を降りた人全員に電話がつながり、どの客室の扉の向こうでも、本当のことが伝わっていました。三人を帰すことはできませんでした。それでも鎖は、あなたたちの目の届く場所で止まりました。\n\n後にあなたは、研修教材の最初のページに問いを一つだけ載せます。どの章ですかと受講者に聞かれ、こう答えました。全部です。'), [fx('clusterDetectionDays', -4), fx('trust', 5)]),
    'e.list': ending('e.list', 'bittersweet', T('名單與空白', 'The List and Its Blanks', '名簿と空欄'), T(
      '鏈斷了，因為你們找得到人。可是有些人接起電話時，第一句話是：「為什麼現在才告訴我？」\n\n你把這句話也記進報告，放在「經驗與改進」那一欄。欄位很窄，你寫到了紙邊。',
      `The chain broke because you could find people. But some of them answered the telephone with the words: "Why are you only telling me now?"\n\nYou put that sentence in the report too, under "lessons and improvements". The box is narrow. You write to the edge of the paper.`,
      '鎖は切れました。人を見つけられたからです。けれども電話に出て、最初にこう言った人たちがいました。「どうして今ごろ教えるのですか」\n\nその言葉も報告書に書きました。「教訓と改善」の欄です。欄は狭く、紙の端まで書くことになりました。'), [fx('clusterDetectionDays', -2)]),
    'e.fruit': ending('e.fruit', 'pyrrhic', T('一箱水果', 'A Crate of Fruit', '果物ひと箱'), T(
      '你讓很多人覺得自己沒有被丟下。這件事很重要，許多年後還會有人寫信來。\n\n只是名單上有幾格一直空著。最後是別國的同事幫你們補上的，他們打了幾百通電話。疫情結束了，靠的有一部分是善意，有一部分是別人的加班。',
      `You made many people feel that they had not been abandoned. That mattered, and letters will still come years from now.\n\nBut some fields in the list stayed empty. In the end colleagues in other countries filled them, one telephone call at a time, hundreds of calls. The outbreak is over. Part of the credit goes to kindness, and part to other people's overtime.`,
      'あなたのおかげで、見捨てられていないと感じた人が大勢います。それは大切なことで、何年たっても手紙が届くでしょう。\n\nただ、名簿のいくつかの欄は空いたままでした。最後に埋めたのは他国の同僚です。何百本もの電話をかけてくれました。流行は終わりました。半分は善意のおかげ、半分は誰かの残業のおかげです。'), [fx('trust', 3)]),
    'e.echo': ending('e.echo', 'grim', T('兩秒的延遲', 'A Delay of Two Seconds', '二秒の遅れ'), T(
      '疫情還是結束了。大多數接觸者本來就不會發病，各國的醫院也接住了發病的人。報告的結論寫著「已獲控制」，沒有寫出靠了多少運氣。\n\n你在電話裡聽見新的船醫說：「大概是腸胃炎。」你張開嘴，想起自己上次怎麼回答。',
      `The outbreak ended all the same. Most contacts were never going to fall ill, and hospitals in many countries caught those who did. The report concludes "brought under control". It does not say how much of that was luck.\n\nOn the line a different ship's doctor is saying: "Probably a stomach bug." You open your mouth, and remember what you answered last time.`,
      'それでも流行は終わりました。接触者の多くはもともと発症せず、発症した人は各国の病院が受け止めました。報告書の結論は「制御された」。どれほど運に助けられたかは、書かれていません。\n\n電話の向こうで、別の船医が言います。「おそらく胃腸炎です」。口を開きかけて、前回どう答えたかを思い出しました。'), [fx('clusterDetectionDays', 3)]),
  },
  exhibits: {
    'x.route': map(T('預定航程', 'The planned voyage', '予定の航路'), [-20, -28], 7000, [
      [-54.8, -68.3, 'site', T('烏斯懷亞，4 月 1 日出發', 'Ushuaia, departed 1 April', 'ウシュアイア、4月1日出発')],
      [-54.28, -36.51, 'site', T('南喬治亞島', 'South Georgia', 'サウスジョージア島')],
      [-37.07, -12.31, 'site', T('崔斯坦達庫尼亞島', 'Tristan da Cunha', 'トリスタンダクーニャ島')],
      [-15.92, -5.72, 'site', T('聖赫勒拿島', 'Saint Helena', 'セントヘレナ島')],
      [-7.95, -14.36, 'site', T('亞森欣島', 'Ascension', 'アセンション島')],
      [14.91, -23.51, 'site', T('普拉亞，終點', 'Praia, the end of the voyage', 'プライア、終着')],
    ]),
    'x.voyage': map(T('實際航程', 'The voyage as it happened', '実際の航路'), [-8, -28], 9000, [
      [-54.8, -68.3, 'site', T('4/1 烏斯懷亞', '1 Apr Ushuaia', '4/1 ウシュアイア')],
      [-37.07, -12.31, 'site', T('4/13 崔斯坦', '13 Apr Tristan', '4/13 トリスタン')],
      [-15.92, -5.72, 'site', T('4/22 聖赫勒拿', '22 Apr Saint Helena', '4/22 セントヘレナ')],
      [-7.95, -14.36, 'site', T('4/27 亞森欣', '27 Apr Ascension', '4/27 アセンション')],
      [14.91, -23.51, 'site', T('5/3 普拉亞', '3 May Praia', '5/3 プライア')],
      [28.08, -16.49, 'site', T('5/10 特內里費', '10 May Tenerife', '5/10 テネリフェ')],
      [51.95, 4.14, 'site', T('5/18 鹿特丹', '18 May Rotterdam', '5/18 ロッテルダム')],
    ]),
    'x.neg': table(T('加護病房病人的檢驗（節錄）', 'Tests on the patient in intensive care (extract)', '集中治療室の患者の検査（抜粋）'),
      [T('項目', 'Test', '検査'), T('結果', 'Result', '結果')], [
        [T('呼吸道病原體套組', 'Respiratory pathogen panel', '呼吸器病原体パネル'), T('陰性', 'Negative', '陰性')],
        [T('瘧疾', 'Malaria', 'マラリア'), T('陰性', 'Negative', '陰性')],
        [T('退伍軍人菌尿液抗原', 'Legionella urinary antigen', 'レジオネラ尿中抗原'), T('陰性', 'Negative', '陰性')],
        [T('血液培養、黴菌標記', 'Blood cultures, fungal markers', '血液培養、真菌マーカー'), T('陰性', 'Negative', '陰性')],
        [T('第一張胸部 X 光', 'First chest X-ray', '最初の胸部X線'), T('沒有明顯異常', 'Unremarkable', '目立った異常なし')],
      ], T('項目依《新英格蘭醫學期刊》2026 年通訊整理。', 'Compiled from the 2026 letter in the New England Journal of Medicine.', '2026年のNEJM誌の短報にもとづく整理。')),
    'x.line': table(T('線列表：4 月 30 日為止', 'Line list to 30 April', '症例一覧（4月30日まで）'),
      [T('病例', 'Case', '症例'), T('身分', 'Role', '区分'), T('發病日', 'Onset', '発症日'), T('當時狀況', 'Then', '当時の状況')], [
        ['1', T('乘客', 'Passenger', '乗客'), T('4 月 6 日', '6 Apr', '4月6日'), T('4 月 11 日過世，無檢體', 'Died 11 April, no specimen', '4月11日死亡、検体なし')],
        ['2', T('乘客，病例 1 的伴侶', 'Passenger, partner of case 1', '乗客、症例1のパートナー'), T('4 月 22 日', '22 Apr', '4月22日'), T('4 月 26 日過世', 'Died 26 April', '4月26日死亡')],
        ['3', T('乘客', 'Passenger', '乗客'), T('4 月 21 日', '21 Apr', '4月21日'), T('約翰尼斯堡加護病房', 'Intensive care, Johannesburg', 'ヨハネスブルクで集中治療')],
        ['4', T('乘客', 'Passenger', '乗客'), T('4 月 23 日', '23 Apr', '4月23日'), T('船上，發燒後肺炎', 'On board, fever then pneumonia', '船内、発熱後に肺炎')],
        ['5', T('船員', 'Crew', '乗組員'), T('4 月 30 日', '30 Apr', '4月30日'), T('船上，曾照顧病人', 'On board, had cared for the sick', '船内、患者の看護にあたった')],
        ['6', T('船員', 'Crew', '乗組員'), T('4 月 28 日', '28 Apr', '4月28日'), T('船上', 'On board', '船内')],
      ], T('來源間有出入：病例 1 世衛記 4 月 6 日，後續論文記 4 月 3 日；病例 3、4 世衛記 4 月 24 日與 28 日。', 'Sources differ. For case 1 WHO gives 6 April and a later paper 3 April; for cases 3 and 4 WHO gives 24 and 28 April.', '出典により差があります。症例1はWHOが4月6日、後の論文が4月3日。症例3と4はWHOが4月24日と28日としています。')),
    'x.epuyen': table(T('上一次：阿根廷，2018 至 2019 年', 'The last time: Argentina, 2018 to 2019', '前回：アルゼンチン、2018〜2019年'),
      [T('項目', 'Item', '項目'), T('數值', 'Figure', '値')], [
        [T('確定病例', 'Confirmed cases', '確定例'), '34'],
        [T('死亡', 'Deaths', '死亡'), '11'],
        [T('採取措施前的再生數', 'Reproduction number before measures', '対策前の再生産数'), '2.12'],
        [T('隔離與檢疫後', 'After isolation and quarantine', '隔離・検疫後'), '0.96'],
        [T('潛伏期', 'Incubation period', '潜伏期間'), T('9 至 40 天', '9 to 40 days', '9〜40日')],
      ], T('那次從一次鼠傳人開始，經由聚會與照護在人與人之間傳開。', 'It began with one infection from a rodent and spread between people at gatherings and at bedsides.', 'ネズミからの一度の感染に始まり、集まりや看護を通じて人から人へ広がりました。')),
    'x.curve': epi(T('發病日曲線（每週，13 例）', 'Cases by week of onset (13 cases)', '発症週別の症例数（13例）'), 'week', '2026-03-30', [1, 0, 0, 3, 4, 1, 2, 0, 2], [
      [0, T('第一位病人', 'First patient', '最初の患者')], [4, T('5 月 2 日確認漢他病毒', '2 May: hantavirus confirmed', '5月2日 ハンタウイルス確認')], [6, T('下船與返國檢疫', 'Disembarkation and quarantine', '下船と帰国後の検疫')],
    ]),
    'x.source': doc(T('溯源：目前知道的事', 'The source: what is known', '感染源：分かっていること'), T(
      '船上：未發現鼠類。\n\n烏斯懷亞周邊：144 隻鼠類中 5 隻帶有漢他病毒，但與船上的病毒是不同變異型；未捕獲安地斯病毒的主要宿主長尾小稻鼠。\n\n基因體：各病例的病毒幾乎相同，與巴塔哥尼亞北部過去的病毒相近。\n\n行程：第一位病人經過可疑地區的時間，距發病約 62 至 66 天，超過一般認為的潛伏期。\n\n結論：未定。',
      'On board: no rodents found.\n\nAround Ushuaia: 5 of 144 rodents carried a hantavirus, but a different variant from the one on the ship. The main host of Andes virus, the long-tailed pygmy rice rat, was not caught.\n\nGenomes: the patients\' viruses are nearly identical, and close to viruses known from northern Patagonia.\n\nItinerary: the first patient passed through the suspected areas some 62 to 66 days before falling ill, longer than the accepted incubation period.\n\nConclusion: open.',
      '船内：齧歯類は見つからず。\n\nウシュアイア周辺：144匹のうち5匹がハンタウイルスを保有。ただし船のウイルスとは別の変異型。アンデスウイルスの主な宿主であるオナガコメネズミは捕獲されなかった。\n\nゲノム：患者のウイルスはほぼ同一で、パタゴニア北部で知られるものに近い。\n\n旅程：最初の患者が疑わしい地域を通ったのは発症の約62〜66日前で、一般に考えられる潜伏期間より長い。\n\n結論：未定。')),
    'x.timeline': timeline(T('一百天', 'A hundred days', '百日間'), [
      [T('4 月 1 日', '1 April', '4月1日'), T('離開烏斯懷亞', 'Departs Ushuaia', 'ウシュアイアを出港')],
      [T('4 月 11 日', '11 April', '4月11日'), T('第一位病人過世', 'The first patient dies', '最初の患者が死亡')],
      [T('4 月 26 日', '26 April', '4月26日'), T('第二位病人在約翰尼斯堡過世', 'The second dies in Johannesburg', '二人目がヨハネスブルクで死亡')],
      [T('5 月 2 日', '2 May', '5月2日'), T('確認漢他病毒；通報世衛；第三位病人過世', 'Hantavirus confirmed; WHO notified; the third patient dies', 'ハンタウイルス確認、WHOへ通報、三人目が死亡')],
      [T('5 月 6 日', '6 May', '5月6日'), T('確認為安地斯病毒；船離開維德角', 'Identified as Andes virus; the ship leaves Cabo Verde', 'アンデスウイルスと判明、船はカーボベルデを出発')],
      [T('5 月 10 日', '10 May', '5月10日'), T('在特內里費開始下船', 'Disembarkation begins at Tenerife', 'テネリフェで下船開始')],
      [T('5 月 18 日', '18 May', '5月18日'), T('船抵達鹿特丹', 'The ship reaches Rotterdam', '船がロッテルダムに到着')],
      [T('7 月 2 日', '2 July', '7月2日'), T('宣布疫情結束', 'The outbreak is declared over', '終息宣言')],
    ]),
  },
  debrief: {
    history: T(
      '2026 年 4 月 1 日，一艘荷蘭籍探險郵輪從阿根廷烏斯懷亞出發。一位乘客於 4 月初發病，4 月 11 日在船上過世，沒有留下檢體。船隻陸續停靠崔斯坦達庫尼亞、聖赫勒拿與亞森欣島，三十多人在途中下船。第二位病人於 4 月 26 日在約翰尼斯堡過世，第三位於 5 月 2 日在船上過世。5 月 2 日，南非國家傳染病研究所確認漢他病毒，英國通報世界衛生組織；5 月 6 日確認為安地斯病毒，是漢他病毒中唯一已知可在人與人之間傳播的一種。\n\n船在維德角外海停留後，於 5 月 10 日在特內里費外海下錨，乘客分批搭小艇上岸並以包機返國。最終共 13 例，其中 12 例確定、1 例極可能，3 人死亡。33 個國家與地區追蹤了 650 多位接觸者，最後幾例都是在檢疫或醫療追蹤期間發現的。世界衛生組織於 7 月 2 日宣布疫情結束。第一位病人在何時何地感染，至 2026 年底仍未確定。',
      'On 1 April 2026 a Dutch-flagged expedition cruise ship left Ushuaia, Argentina. One passenger fell ill in the first days of April and died on board on 11 April; no specimen was kept. The ship called at Tristan da Cunha, Saint Helena and Ascension, and more than thirty people left it on the way. A second patient died in Johannesburg on 26 April and a third on board on 2 May. On 2 May South Africa\'s National Institute for Communicable Diseases confirmed hantavirus and the United Kingdom notified WHO. By 6 May it had been identified as Andes virus, the only hantavirus known to pass between people.\n\nAfter lying off Cabo Verde the ship anchored off Tenerife on 10 May. Passengers went ashore in groups by small boat and flew home on chartered aircraft. In all there were 13 cases, 12 confirmed and one probable, and three deaths. Thirty-three countries and territories followed more than 650 contacts, and the last cases were found during quarantine or medical follow-up. WHO declared the outbreak over on 2 July. Where and when the first patient was infected had still not been established at the end of 2026.',
      '2026年4月1日、オランダ船籍の探検クルーズ船がアルゼンチンのウシュアイアを出港しました。乗客の一人が4月初めに発症し、4月11日に船内で亡くなります。検体は残されていません。船はトリスタンダクーニャ、セントヘレナ、アセンションの各島に寄り、途中で三十人余りが下船しました。二人目は4月26日にヨハネスブルクで、三人目は5月2日に船内で亡くなりました。5月2日、南アフリカ国立感染症研究所がハンタウイルスを確認し、英国がWHOに通報します。5月6日には、ハンタウイルスのうち唯一、人から人への感染が知られるアンデスウイルスと判明しました。\n\n船はカーボベルデ沖にとどまった後、5月10日にテネリフェ沖で錨を下ろし、乗客は小型ボートで順に上陸してチャーター機で帰国しました。最終的に13例（確定12例、可能性の高い例1例）、死亡は3人です。33の国と地域が650人を超える接触者を追跡し、最後の数例はいずれも検疫や健康観察の中で見つかりました。WHOは7月2日に終息を宣言します。最初の患者がいつどこで感染したのかは、2026年末の時点でも確定していません。'),
    lessons: [
      T('死因不明就說不明。一句過早的「沒有傳染性」，會決定接下來兩週所有人怎麼生活。', 'If the cause is unknown, say so. A premature "not infectious" decides how everybody lives for the next two weeks.', '死因が不明なら、不明と伝えることです。早すぎる「感染の心配はない」が、その後二週間の全員の暮らし方を決めてしまいます。'),
      T('旅遊史要問到上船之前。檢體今天驗不了，也要留。', 'Ask about travel before boarding, not only since. Keep the specimen even if nobody can test it today.', '渡航歴は乗船前までさかのぼって尋ねます。今日検査できなくても、検体は残しておくことです。'),
      T('潛伏期長、又沒有疫苗的病，下船名單就得頂上。電話與目的地，要在人還沒散開之前補齊。', 'When incubation is long and there is no vaccine, the passenger list has to do its work. Complete the numbers and destinations before people scatter.', '潜伏期間が長くワクチンもない病気では、下船者名簿がその代わりを務めます。電話番号と行き先は、人が散る前に埋めておきます。'),
      T('小地方也需要被告知。兩百多人的島嶼與大城市，有同樣的知情權。', 'Small places need to be told too. An island of two hundred people has the same right to know as a great city.', '小さな場所にも知らせる必要があります。二百人余りの島にも、大都市と同じ知る権利があります。'),
      T('「還不知道」也是結論。寫清楚，別人才能接著查。', '"Not yet known" is a finding too. Written clearly, it lets others carry on.', '「まだ分からない」も一つの結論です。明記してこそ、ほかの人が続きを調べられます。'),
    ],
    sources: [
      'WHO. Disease Outbreak News 2026-DON599, DON600, DON601, DON604, DON611 (4 May to 2 July 2026)',
      'Andes virus outbreak linked to expedition cruise ship travel, multi-country investigation and response, April to June 2026. Euro Surveill, 2026, with addendum',
      'Andes Virus Outbreak Working Group. Andes Hantavirus Outbreak on a Cruise Ship, 2026. N Engl J Med, 2026',
      'ECDC. Andes hantavirus outbreak in cruise ship (2026)',
      'UK Government. Military conducts parachute drop to deliver critical medical support to Tristan da Cunha (10 May 2026)',
      'Daily Maverick. How an SA team of scientists hunted a rare hantavirus strain (10 May 2026)',
      'Two studies on the origin and spread of the outbreak virus. Science, November 2026 (read in the press release)',
      'The origin of the outbreak. medRxiv preprint, November 2026 (not peer reviewed)',
      'On the Argentine outbreak of 2018 to 2019: N Engl J Med, 2020 (read in a News-Medical summary)',
    ],
    dramatized: T(
      '玩家角色、所有對話、廣播選項、企鵝拼圖、乾洗手瓶、水果箱、電視訪問與結局皆為創作。真實事件中，首例過世後船上曾告知乘客屬自然死亡且無傳染性，這是依一位乘客事後的公開說法；遊戲把這句話改成玩家的選擇，不評斷任何個人。崔斯坦達庫尼亞事前是否接獲通知、下船名單缺了哪些欄位，查無公開資料，屬於遊戲設定。4 月 6 日的船位為示意。乘客搭機前是否有人勸阻，也沒有公開紀錄。遊戲不寫出船名、公司與任何病人的身分。',
      'The player, all dialogue, the choice of announcement, the penguin puzzle, the hand gel, the crate of fruit, the television interview and the endings are invented. In the real event passengers were told after the first death that it was from natural causes and not infectious; this rests on one passenger\'s later public account. The game turns that sentence into the player\'s choice and passes judgement on nobody. We found no public record of whether Tristan da Cunha was told in advance, of which fields the list of departing passengers lacked, or of anybody advising a passenger not to fly; those are game design. The ship\'s position on 6 April is illustrative. The game names neither the ship, nor the company, nor any patient.',
      'プレイヤー、すべての会話、船内放送の選択肢、ペンギンのパズル、消毒液のボトル、果物の箱、テレビ出演、結末は創作です。実際の事例では、最初の死亡の後、自然死で感染の心配はないと乗客に伝えられました。これは乗客の一人が後に公に語った内容によります。本作はその一言をプレイヤーの選択に置き換えたもので、特定の個人を評価するものではありません。トリスタンダクーニャに事前の連絡があったか、下船者名簿に何が欠けていたか、搭乗を止めるよう勧めた人がいたかについては公開資料が見つからず、ゲーム上の設定です。4月6日の船の位置は目安です。船名、運航会社、患者の身元は記していません。'),
  },
};
