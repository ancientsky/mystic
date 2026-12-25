// Taiwan, 1998: children with hand-foot-and-mouth disease dying within hours, and the birth of a surveillance system.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, doc, table, epi, timeline } from '../dsl.js';

export default {
  id: 'cf.tw-ev71-1998', kind: 'historical', structure: 'deduction',
  era: { year: 1998, place: T('臺灣', 'Taiwan', '台湾'), lat: 23.7, lon: 120.9 },
  title: T('夏天的孩子', 'The Children of That Summer', 'あの夏の子どもたち'),
  subtitle: T('1998 年腸病毒 71 型大流行', 'The enterovirus 71 epidemic of 1998', '1998年 エンテロウイルス71型の大流行'),
  teaser: T(
    '手足口病是每年都有的小病。今年不一樣：有些孩子在發燒三天後，於幾小時內因肺水腫死亡。沒有人知道為什麼。',
    'Hand-foot-and-mouth disease comes every year and is mild. Not this year. Some children, three days into a fever, die of pulmonary oedema within hours. Nobody knows why.',
    '手足口病は毎年ある軽い病気です。今年は違いました。発熱して三日目の子どもが、数時間のうちに肺水腫で亡くなります。理由は誰にも分かりません。'),
  pov: T('防疫單位的流行病學調查人員，與兒科醫師合作', 'An epidemiologist in the communicable disease service, working with paediatricians', '防疫当局の疫学調査員。小児科医と協働する'),
  difficulty: 3, minutes: 13, tags: ['enterovirus', 'paediatrics', 'surveillance', 'taiwan', 'case-definition', 'risk-communication'],
  vars: { surv: 0, clin: 0 },
  start: 'n.call',
  nodes: {
    'n.call': scene(T(
      '1998 年四月，一位南部的兒科醫師打電話來。「我這個月送走三個孩子，」他說，「手足口病，會走路、會說話，兩天內就走了。肺裡全是血水。」\n\n你查手上的資料：腸病毒不是法定傳染病，沒有常規通報。你知道的，只有醫師願意告訴你的。',
      'April 1998. A paediatrician in the south telephones. "I have lost three children this month," he says. "Hand-foot-and-mouth disease. They were walking and talking, and within two days they were gone. Their lungs filled with bloody fluid."\n\nYou check what you have. Enterovirus is not a notifiable disease and there is no routine reporting. You know only what doctors choose to tell you.',
      '1998年4月、南部の小児科医から電話が入ります。「今月、三人の子を見送りました」と彼は言います。「手足口病です。歩いて話していた子が、二日のうちに亡くなった。肺が血の混じった液で満たされていました」\n\n手元の資料を確認します。エンテロウイルスは法定の届出対象ではなく、定期的な報告もありません。分かるのは、医師が自発的に伝えてくれたことだけです。'),
    [
      pick('go', 'n.ward', T('立刻南下，到病房看病歷與孩子', 'Go south at once, to the ward, the records and the children', 'すぐ南部へ向かい、病棟でカルテと子どもを見る'), { add: { clin: 2 } }),
      pick('ask', 'n.ward', T('先發函請各醫院回報類似個案', 'Send a letter asking hospitals to report similar cases', 'まず各病院へ類似症例の報告を求める文書を出す'), { add: { surv: 1 } }),
    ], { mood: 'crisis' }),
    'n.ward': scene(T(
      '病歷攤在護理站。幾個孩子的病程驚人地一致：發燒、口腔潰瘍、手腳疹子；第二到三天出現肌抽躍、嗜睡、走路不穩；接著心跳加快、血壓上升、呼吸急促；然後是粉紅色的泡沫痰。\n\n加護病房的醫師說：「送來的時候都已經來不及了。我要的是更早的那幾個小時。」',
      'The notes are spread across the nurses\' station. The course is remarkably alike: fever, mouth ulcers, a rash on hands and feet; on the second or third day myoclonic jerks, drowsiness, an unsteady walk; then a racing heart, rising blood pressure, fast breathing; and then pink frothy sputum.\n\nThe intensivist says: "By the time they reach me it is too late. What I want is those earlier hours."',
      'カルテがナースステーションに並べられています。経過は驚くほど一致していました。発熱、口内の潰瘍、手足の発疹。二〜三日目に筋間代性けいれん、傾眠、歩行のふらつき。続いて頻脈、血圧上昇、呼吸促迫。そしてピンク色の泡沫状の痰。\n\n集中治療医は言います。「ここへ来るときには手遅れです。ほしいのは、その前の数時間です」'),
    go('d.stage'), { mood: 'crisis', show: ['x.stages'] }),
    'd.stage': deduce('order', T('把重症病程依時間先後排序（這決定衛教要教家長認什麼）', 'Put the stages of severe disease in order (this decides what parents must be taught to watch for)', '重症化の経過を時間順に並べてください（保護者に何を教えるかが決まります）。'), [
      ['auto', '心跳呼吸加快、冒冷汗、血壓變化', 'Rapid heart and breathing, cold sweat, changes in blood pressure', '頻脈・頻呼吸、冷汗、血圧の変動'],
      ['edema', '肺水腫與循環衰竭', 'Pulmonary oedema and circulatory collapse', '肺水腫と循環不全'],
      ['hfmd', '發燒與手足口症狀', 'Fever and hand-foot-and-mouth signs', '発熱と手足口病の症状'],
      ['cns', '肌抽躍、嗜睡、步態不穩、持續嘔吐', 'Myoclonic jerks, drowsiness, unsteady gait, persistent vomiting', '筋間代性けいれん、傾眠、ふらつき、持続する嘔吐'],
    ], ['hfmd', 'cns', 'auto', 'edema'], T(
      '關鍵在第二階段：中樞神經症狀出現時，離肺水腫通常只剩幾小時到一天。「嗜睡、肌躍型抽搐、持續嘔吐、呼吸急促、心跳過快」後來成為臺灣家長都聽過的五項重症前兆。能救命的不是加護病房的機器，是提早送醫的那幾個小時。',
      'The second stage is the key. Once there are signs from the central nervous system, pulmonary oedema is usually hours to a day away. Drowsiness, myoclonic jerks, persistent vomiting, fast breathing and a racing heart became the warning signs every parent in Taiwan would learn. What saves a child is not the machine in intensive care but those earlier hours.',
      '鍵は第二段階です。中枢神経症状が現れてから肺水腫までは、通常数時間から一日しかありません。傾眠、筋間代性けいれん、持続する嘔吐、呼吸促迫、頻脈。これらは後に、台湾の保護者なら誰もが知る重症化の前兆となりました。命を救うのは集中治療の機械ではなく、その前の数時間です。'), 'n.define'),
    'n.define': scene(T(
      '要找出全臺灣有多少這樣的孩子，得先回答一個問題：什麼叫「重症」？\n\n太寬，每間醫院的加護病房都會被塞滿；太窄，你會在統計上看不見正在死去的孩子。',
      'To learn how many such children there are in Taiwan, one question must be answered first: what counts as severe?\n\nToo wide, and every intensive care unit fills up. Too narrow, and the children who are dying will not appear in your figures.',
      '台湾全体でこうした子どもが何人いるかを知るには、まず一つの問いに答えねばなりません。「重症」とは何か。\n\n広すぎれば、どの集中治療室も埋まります。狭すぎれば、亡くなりつつある子どもが統計に現れません。'),
    [
      pick('two', 'n.lab', T('以臨床症候群定義重症（中樞神經或心肺侵犯），不等病毒分離', 'Define severe disease clinically, by the syndrome, without waiting for virus isolation', 'ウイルス分離を待たず、臨床症候群（中枢神経・心肺の所見）で重症を定義する'), { add: { surv: 2, clin: 1 } }),
      pick('lab', 'n.lab', T('必須有腸病毒 71 型實驗室證據才算', 'Require laboratory evidence of enterovirus 71', 'エンテロウイルス71型の検査所見を必須とする')),
    ], { mood: 'tension' }),
    'n.lab': scene(T(
      '實驗室從死亡病例的檢體中分離出腸病毒 71 型，也在輕症孩子身上分離到同一型。這代表病毒本身既能造成滿街的輕症，也能奪走少數孩子的生命。\n\n一位研究員問：那我們要通報的是病毒，還是症候群？',
      'The laboratory isolates enterovirus 71 from fatal cases, and the same type from children with mild illness. The virus can fill a street with minor cases and take the lives of a few.\n\nA laboratory scientist asks: are we notifying a virus, or a syndrome?',
      '検査室は死亡例の検体からエンテロウイルス71型を分離し、軽症の子どもからも同じ型を検出しました。このウイルスは、街じゅうの軽症を生むと同時に、わずかな子どもの命を奪います。\n\n研究員が尋ねます。私たちが届け出るのはウイルスでしょうか、それとも症候群でしょうか。'),
    go('n.sentinel', T('兩者都要，但先後不同', 'Both, but not at the same moment', 'どちらも必要だが、順番が違う'), { add: { clin: 1 } }), { mood: 'calm' }),
    'n.sentinel': scene(T(
      '接下來是更難的：全臺有多少輕症？沒有人會為了手足口病去大醫院，他們去的是巷口的診所。\n\n你需要一張覆蓋全島的網，而且要快。',
      'Then the harder question: how many mild cases are there? Nobody takes hand-foot-and-mouth disease to a teaching hospital. They take it to the clinic on the corner.\n\nYou need a net over the whole island, and you need it soon.',
      '次はさらに難しい問いです。軽症は全国にどれだけあるのか。手足口病で大病院へ行く人はいません。行くのは街角の診療所です。\n\n島全体を覆う網が必要で、しかも急がねばなりません。'),
    [
      pick('build', 'n.schools', T('建立定點醫師監視網：各地診所每週回報病例數', 'Build a sentinel network: clinics across the country report weekly counts', '定点医師による監視網をつくる。各地の診療所が週ごとに患者数を報告する'), { add: { surv: 2 } }),
      pick('hosp', 'n.schools', T('只用醫院通報，資料比較可靠', 'Rely on hospital notifications; the data are cleaner', '病院からの届出に限る。データの質が高い'), { add: { surv: -1 } }),
    ]),
    'n.schools': scene(T(
      '六月，疫情達到高峰。托兒所與幼稚園要不要停課？腸病毒主要在學齡前兒童之間傳播，經糞口、飛沫與接觸皰疹液。\n\n家長團體要求停課，業者反對，教育主管機關問你的意見。',
      'June, and the epidemic peaks. Should nurseries and kindergartens close? The virus spreads among preschool children by the faecal-oral route, by droplets and by contact with vesicle fluid.\n\nParents demand closure, operators object, and the education authorities ask what you think.',
      '六月、流行がピークを迎えます。保育所や幼稚園は休園すべきでしょうか。ウイルスは就学前の子どもの間で、糞口感染、飛沫、水疱の内容液との接触により広がります。\n\n保護者は休園を求め、事業者は反対し、教育当局はあなたの意見を尋ねます。'),
    go('d.closure'), { mood: 'tension', show: ['x.age'] }),
    'd.closure': deduce('multi', T('關於停課，哪些說法有依據？（可複選）', 'Which statements about closure are supported? (Select all that apply)', '休園について、根拠のある説明はどれでしょうか（複数選択）。'), [
      ['class', '以班級為單位的停課，比全面停課更能兼顧效果與成本', 'Closing by class balances effect and cost better than closing everything', '学級単位の休業は、全面休業より効果と負担の釣り合いがよい'],
      ['wash', '洗手、環境清消與生病在家，是日常最有效的措施', 'Hand washing, cleaning and keeping sick children at home are the mainstays', '手洗い、環境の清掃消毒、体調不良時の自宅待機が日常の柱である'],
      ['family', '家庭與社區傳播仍會持續，停課無法完全阻斷', 'Transmission continues in households and communities; closure cannot stop it all', '家庭や地域での伝播は続き、休業だけでは断ち切れない'],
      ['cure', '停課可以降低已發病孩子的死亡率', 'Closure lowers the fatality of children already ill', '休業は、すでに発病した子どもの致死率を下げる'],
    ], ['class', 'wash', 'family'], T(
      '降低死亡的關鍵是「早期辨識、及時後送、重症照護」，不是停課。停課能減少新感染，但無法救已經發病的孩子。兩者都要做，卻不能互相替代。',
      'What lowers deaths is early recognition, timely transfer and intensive care, not closure. Closing reduces new infections but cannot help a child already ill. Both are needed; neither substitutes for the other.',
      '死亡を減らす鍵は、早期の認識、速やかな搬送、重症管理であって、休業ではありません。休業は新たな感染を減らしますが、すでに発病した子どもを救うことはできません。両方が必要で、互いの代わりにはなりません。'), 'n.kinder', { wrongTo: 'n.closeall' }),
    'n.closeall': scene(T(
      '你把停課當成主要手段，全縣幼托園所一起關了。家長把孩子送到阿公阿嬤家、送到鄰居家、送到沒有登記的臨時托育。\n\n一週後，重症通報沒有減少，而通報的來源變得分散：孩子不在園所裡，誰先看出不對勁？那個「早一點送醫」的機會，被關在門外了。',
      'You make closure the main instrument and shut every kindergarten and nursery in the county at once. Parents take the children to grandparents, to neighbours, to unregistered childminders.\n\nA week later the notifications of severe cases have not fallen, and they come from more scattered places. With the children out of the nurseries, who notices first that something is wrong? The chance of arriving at hospital a little earlier has been shut outside the door.',
      '休業を主たる手段とし、県内の幼稚園・保育所を一斉に閉じます。保護者は子どもを祖父母のもとへ、近隣へ、届出のない一時預かりへ連れていきます。\n\n一週間後、重症の届出は減らず、届出の出どころは散らばります。子どもが園にいないとき、異変に最初に気づくのは誰でしょうか。「少し早く病院へ」という機会が、戸の外に締め出されました。'),
    go('n.kinder', T('繼續', 'Continue', '続ける'), { add: { clin: -3 } }), { mood: 'crisis' }),
    'n.kinder': scene(T(
      '一家托兒所的園長打電話來，語氣很為難：「我們照規定停課了，可是有家長把孩子帶來門口，說沒人可以顧。」\n\n防疫措施若沒有配套，受不了的人會先倒下。',
      'The head of a nursery telephones, uneasy. "We closed as instructed, but parents bring the children to the gate because there is nobody to mind them."\n\nWhere a measure comes without support, the people who cannot bear it give way first.',
      '保育所の園長から、困った様子で電話が入ります。「規定どおり休園しましたが、見てくれる人がいないと、保護者が門まで子どもを連れてきます」\n\n対策に支えがなければ、耐えられない人から先に崩れます。'),
    [
      pick('support', 'n.comm', T('協調替代照顧與請假方案，並明確停課的起訖與條件', 'Arrange alternative care and leave, and set out clearly when closure begins and ends', '代替保育と休暇の仕組みを調整し、休業の開始・終了条件を明示する'), { add: { clin: 1 } }),
      pick('strict', 'n.comm', T('重申規定', 'Restate the rule', '規定を再度通知する')),
    ], { mood: 'tension' }),
    'n.comm': scene(T(
      '記者會前十分鐘。你手上有兩張講稿。\n\n一張寫著：疫情嚴重，請家長注意。\n另一張寫著：絕大多數孩子會自己好；但出現這五個徵兆，請立刻帶到有兒科加護病房的醫院。',
      'Ten minutes before the press conference, with two drafts in your hand.\n\nOne says: the epidemic is serious, parents should be careful.\nThe other says: almost every child recovers on their own; but if you see these five signs, take the child at once to a hospital with a paediatric intensive care unit.',
      '記者会見の十分前、手元には二つの原稿があります。\n\n一つは「流行は深刻です。保護者はご注意ください」。\nもう一つは「ほとんどの子どもは自然に治ります。ただし、この五つの徴候が見えたら、すぐに小児集中治療室のある病院へ連れて行ってください」。'),
    [
      pick('actionable', 'n.transfer', T('用第二張：給家長可以執行的動作', 'Use the second: give parents something they can do', '二つ目を使う。保護者が実行できる行動を示す'), { add: { clin: 2 } }),
      pick('alarm', 'n.transfer', T('用第一張：強調嚴重性', 'Use the first: stress the gravity', '一つ目を使う。深刻さを強調する'), { add: { clin: -1 } }),
    ], { mood: 'tension' }),
    'n.transfer': scene(T(
      '一位地區醫院的小兒科醫師在深夜打來：他手上有個兩歲孩子，嗜睡、抽動、心跳一百八。最近的兒科加護病房在五十公里外，救護車要四十分鐘。\n\n他問的不是醫學問題，他問的是：我該現在送，還是先觀察？',
      'A paediatrician at a district hospital telephones at night. He has a two-year-old who is drowsy, jerking, with a heart rate of 180. The nearest paediatric intensive care unit is fifty kilometres away, forty minutes by ambulance.\n\nHis question is not clinical. It is: do I send the child now, or watch a while?',
      '地域病院の小児科医から深夜に電話が入ります。二歳の子が傾眠、筋の引きつり、心拍180。最寄りの小児集中治療室は五十キロ先、救急車で四十分かかります。\n\n彼の問いは医学的なものではありません。今すぐ送るべきか、しばらく様子を見るべきか、ということです。'),
    [
      pick('now', 'n.autumn', T('現在送，並建立「疑似重症直接轉診」的全國窗口與名單', 'Send now, and set up a national list and hotline for direct transfer of suspected severe cases', '今すぐ送る。そして重症疑い例を直接搬送できる全国の窓口と受入名簿を整える'), { add: { clin: 1 } }),
      pick('watch', 'n.autumn', T('先觀察，床位很珍貴', 'Watch a while; beds are scarce', '様子を見る。病床は貴重だ'), { add: { clin: -1 } }),
    ], { mood: 'crisis' }),
    'n.autumn': scene(T(
      '秋天來了，第二波比第一波小。定點醫師的曲線第一次讓你在高峰前兩週就看見它上升。\n\n年底統計出來：定點醫師通報的手足口病與疱疹性咽峽炎病例約十二萬九千多例，重症 405 例，死亡 78 例，絕大多數是五歲以下幼兒。研究者估計，真實的感染人數遠高於通報數。',
      'Autumn brings a second wave, smaller than the first. For the first time the sentinel curve shows you the rise two weeks before the peak.\n\nThe year\'s figures: sentinel physicians report about 129,000 cases of hand-foot-and-mouth disease or herpangina, 405 severe cases and 78 deaths, nearly all in children under five. Investigators judge that the true number infected was far higher than what was reported.',
      '秋に第二波が来ますが、第一波より小さなものでした。定点医師の曲線は初めて、ピークの二週間前に立ち上がりを見せてくれます。\n\n年末の集計は、定点医師が報告した手足口病・ヘルパンギーナが約12万9千例、重症405例、死亡78例。そのほとんどが五歳未満でした。研究者は、実際の感染者数は報告をはるかに上回ると見ています。'),
    [
      pick('a', 'e.system', T('寫下今年要留下的制度', 'Write down what this year must leave behind', '今年残すべき仕組みを書き出す'), { requires: [gte('surv', 3), gte('clin', 3)] }),
      pick('b', 'e.partial', T('寫下今年要留下的制度', 'Write down what this year must leave behind', '今年残すべき仕組みを書き出す'), { requires: [gte('surv', 3), lt('clin', 3)] }),
      pick('b2', 'e.partial', T('寫下今年要留下的制度', 'Write down what this year must leave behind', '今年残すべき仕組みを書き出す'), { requires: [lt('surv', 3), gte('clin', 3)] }),
      pick('c', 'e.blind', T('寫下今年要留下的制度', 'Write down what this year must leave behind', '今年残すべき仕組みを書き出す'), { requires: [lt('surv', 3), lt('clin', 3)] }),
    ], { mood: 'elegy', show: ['x.curve', 'x.after'] }),
    'e.system': ending('e.system', 'bittersweet', T('留給下一個夏天', 'For the Next Summer', '次の夏のために'), T(
      '七十八個孩子沒有長大。你們留下的是：定點醫師監視網、腸病毒重症通報與病例定義、兒科重症轉診與加護網絡、實驗室分型能力，以及一代家長都記得的五項警訊。\n\n多年後，臺灣仍每年有腸病毒流行，但重症與死亡遠少於 1998 年。有位母親在衛教場合說：我是看著電視學會那五個字的。那年夏天我妹妹走了，我的孩子沒有。',
      'Seventy-eight children did not grow up. What is left behind: a sentinel physician network, notification and a case definition for severe enterovirus disease, a paediatric critical care and transfer network, laboratory typing, and five warning signs that a generation of parents can recite.\n\nTaiwan still has enterovirus seasons, with far fewer severe cases and deaths than in 1998. At a parents\' meeting a woman says: I learned those five signs from the television. My sister died that summer. My child did not.',
      '七十八人の子どもが大人になれませんでした。残されたのは、定点医師の監視網、重症例の届出と症例定義、小児重症の搬送・集中治療ネットワーク、検査室の型別能力、そして一世代の保護者が暗唱できる五つの警告徴候です。\n\n台湾では今もエンテロウイルスの流行期がありますが、重症と死亡は1998年よりはるかに少なくなりました。ある保護者の集まりで、一人の女性が言いました。私はあの五つをテレビで覚えました。あの夏、妹は亡くなりました。私の子どもは生きています。'), [fx('surveillance', 5), fx('careDelayDays', -2)]),
    'e.partial': ending('e.partial', 'bittersweet', T('只做了一半', 'Half of It', '半分だけ'), T(
      '監視網建起來了，但家長不知道該看什麼；或者家長知道了，而基層診所沒有轉診的對象。每年夏天，總有幾個孩子在正確的方向上晚了一步。\n\n制度像一條鏈，缺哪一環，孩子就從那裡掉下去。',
      'Either the network is built and parents do not know what to look for, or the parents know and the clinic has nowhere to send them. Every summer a few children are a step behind in the right direction.\n\nThe system is a chain. Wherever a link is missing, that is where a child falls through.',
      '監視網はできたのに保護者は何を見ればよいか分からない。あるいは保護者は知っていても、診療所に送り先がない。毎年夏になると、正しい方向で一歩遅れる子どもが何人か出ます。\n\n制度は鎖です。欠けた環のところから、子どもは落ちていきます。'), [fx('surveillance', 2)]),
    'e.blind': ending('e.blind', 'grim', T('看不見的流行', 'An Epidemic You Cannot See', '見えない流行'), T(
      '沒有通報定義，就沒有數字；沒有數字，就沒有預算、沒有加護床、沒有衛教。隔年夏天，同樣的電話又響起，而你手上仍然只有醫師願意告訴你的那些。\n\n監視系統最大的價值，是在下一次來臨前就已經存在。',
      'Without a case definition there are no numbers; without numbers there is no budget, no intensive care bed, no public advice. The following summer the same telephone call comes, and you still have only what doctors choose to tell you.\n\nThe value of a surveillance system is that it already exists when the next one arrives.',
      '症例定義がなければ数字はなく、数字がなければ予算も、集中治療の病床も、啓発もありません。翌年の夏、同じ電話が鳴り、あなたの手元には相変わらず、医師が伝えてくれたことしかありません。\n\n監視システムの最大の価値は、次が来る前からそこにあることです。'), [fx('surveillance', -3), fx('careDelayDays', 2)]),
  },
  exhibits: {
    'x.stages': table(T('重症病程分期（臨床整理）', 'Stages of severe disease (clinical summary)', '重症化の病期（臨床のまとめ）'),
      [T('分期', 'Stage', '病期'), T('表現', 'Findings', '所見'), T('意義', 'Meaning', '意味')], [
        [T('一', 'I', 'I'), T('發燒、口腔潰瘍、手足皮疹', 'Fever, mouth ulcers, rash on hands and feet', '発熱、口内潰瘍、手足の発疹'), T('絕大多數停在這裡', 'Nearly all children stop here', 'ほとんどはここで終わる')],
        [T('二', 'II', 'II'), T('肌躍型抽搐、嗜睡、步態不穩、持續嘔吐', 'Myoclonic jerks, drowsiness, unsteady gait, persistent vomiting', '筋間代性けいれん、傾眠、ふらつき、持続する嘔吐'), T('中樞神經侵犯，應立即就醫', 'CNS involvement: seek care at once', '中枢神経への侵襲。直ちに受診')],
        [T('三', 'III', 'III'), T('心跳呼吸加快、冒冷汗、血壓升高', 'Rapid heart and breathing, cold sweat, raised blood pressure', '頻脈・頻呼吸、冷汗、血圧上昇'), T('自律神經失調，數小時內可惡化', 'Autonomic dysregulation; hours may matter', '自律神経の失調。数時間で悪化しうる')],
        [T('四', 'IV', 'IV'), T('肺水腫、循環衰竭', 'Pulmonary oedema, circulatory failure', '肺水腫、循環不全'), T('死亡率極高', 'Very high fatality', '致死率は極めて高い')]]),
    'x.age': table(T('重症與死亡的年齡分布（示意）', 'Age distribution of severe cases and deaths (illustrative)', '重症・死亡の年齢分布（模式）'),
      [T('年齡', 'Age', '年齢'), T('重症比例', 'Share of severe cases', '重症の割合'), T('死亡比例', 'Share of deaths', '死亡の割合')], [
        [T('未滿 1 歲', 'Under 1', '1歳未満'), '24%', '31%'], [T('1–2 歲', '1–2', '1〜2歳'), '42%', '45%'],
        [T('3–5 歲', '3–5', '3〜5歳'), '26%', '20%'], [T('6 歲以上', '6 and over', '6歳以上'), '8%', '4%']],
      T('比例為示意，用於顯示年齡越小風險越高。', 'Proportions are illustrative, showing that risk rises as age falls.', '割合は模式的で、年齢が低いほどリスクが高いことを示す。')),
    'x.curve': epi(T('定點醫師每週通報（示意）', 'Weekly sentinel reports (illustrative)', '定点医師の週別報告（模式）'), 'week', '1998-04-26', [
      800, 1500, 3000, 5200, 7600, 9800, 11200, 9400, 6800, 4200, 2600, 1800, 1500, 1200, 1000, 900, 900, 1000, 1200, 1500, 1900, 2400, 3000, 3400, 3000, 2200, 1500, 900], [
      [6, T('第一波高峰', 'First peak', '第一波のピーク')], [23, T('秋季第二波', 'Second wave in autumn', '秋の第二波')]]),
    'x.after': timeline(T('這一年留下的制度', 'What the year established', 'この年に生まれた仕組み'), [
      [T('1998 年', '1998', '1998年'), T('腸病毒感染併發重症列入法定傳染病通報', 'Severe complicated enterovirus infection becomes notifiable', '重症合併例が法定届出対象となる')],
      [T('1998 年起', 'from 1998', '1998年以降'), T('定點醫師監視擴大，每週公布流行曲線', 'Sentinel physician surveillance expanded, with weekly curves published', '定点医師による監視を拡大し、週ごとに流行曲線を公表')],
      [T('其後', 'Afterwards', 'その後'), T('兒科重症轉診網絡、實驗室分型與衛教警訊成為常規', 'Paediatric critical care referral, laboratory typing and the warning signs become routine', '小児重症の搬送網、検査室の型別、警告徴候の啓発が定着')],
      [T('2010 年代', '2010s', '2010年代'), T('腸病毒 71 型疫苗進入臨床試驗', 'Enterovirus 71 vaccines enter clinical trials', 'EV71ワクチンが臨床試験に入る')]]),
  },
  debrief: {
    history: T(
      '1998 年臺灣發生腸病毒 71 型大流行。定點醫師通報手足口病／疱疹性咽峽炎約 129,106 例（研究者認為可能不到真實數的一成），重症 405 例、死亡 78 例，絕大多數為五歲以下幼兒；病毒分離結果顯示，死亡病例中逾九成可分離出腸病毒 71 型。重症以腦幹腦炎合併神經性肺水腫為主。此次疫情促成腸病毒重症納入法定通報、定點醫師監視系統擴大、兒科重症轉診與加護網絡建立，以及家長衛教的重症前兆宣導。',
      'Taiwan\'s enterovirus 71 epidemic of 1998 was reported by sentinel physicians as about 129,106 cases of hand-foot-and-mouth disease or herpangina, which investigators thought was likely under a tenth of the true total, with 405 severe cases and 78 deaths, almost all in children under five. Enterovirus 71 was isolated from over 90% of fatal cases. Severe disease took the form of brainstem encephalitis with neurogenic pulmonary oedema. The epidemic led to notification of severe enterovirus disease, expansion of sentinel surveillance, a paediatric critical care referral network, and public education on the warning signs.',
      '1998年、台湾でエンテロウイルス71型の大流行が起きました。定点医師からの報告は手足口病・ヘルパンギーナが約129,106例（研究者は実数の一割に満たないと見ています）、重症405例、死亡78例で、そのほとんどが五歳未満でした。死亡例の九割超からEV71が分離されています。重症型は脳幹脳炎に神経原性肺水腫を伴うものでした。この流行を機に、重症例の法定届出化、定点監視の拡大、小児重症の搬送・集中治療網の整備、保護者への警告徴候の啓発が進みました。'),
    lessons: [
      T('沒有通報定義與監視系統，流行就不存在於數字裡——而預算只跟著數字走。', 'Without a case definition and surveillance, an epidemic does not exist in the figures, and budgets follow figures.', '症例定義と監視がなければ、流行は数字の上に存在しません。そして予算は数字に従います。'),
      T('風險溝通要給家長「可以做的動作」，而不只是「要小心」。', 'Risk communication should give parents something to do, not only something to fear.', 'リスクコミュニケーションは、保護者に「怖がること」ではなく「できること」を伝えるべきです。'),
      T('減少死亡靠的是早期辨識與重症照護鏈，停課只能減少新感染。', 'Deaths fall through early recognition and a critical care chain. Closures only reduce new infections.', '死亡を減らすのは早期発見と重症管理の連携です。休業が減らせるのは新規感染だけです。'),
    ],
    sources: ['Ho M et al. An epidemic of enterovirus 71 infection in Taiwan. N Engl J Med , 1999', 'Chang LY et al. Lancet , 1998 (fulminant neurogenic pulmonary oedema)', 'Lin TY et al. Emerg Infect Dis , 2003', '衛生福利部疾病管制署：腸病毒感染併發重症監視與防治資料'],
    dramatized: T(
      '玩家角色與兒科醫師對話為創作；年齡分布表與定點曲線為示意重建，非官方數值。歷史上重症通報與監視制度的建立歷經數年與多方努力，遊戲中壓縮為單一年度的決策。',
      'The player and the paediatrician\'s dialogue are invented; the age table and sentinel curve are illustrative, not official figures. In reality notification and surveillance were built over several years by many hands; the game compresses this into one season of decisions.',
      'プレイヤーと小児科医の会話は創作で、年齢分布表と定点曲線は模式的な再構成であり公式数値ではありません。史実では届出・監視制度の整備に数年と多くの関係者の努力を要しましたが、ゲームでは一年度の判断に圧縮しています。'),
  },
};
