// 「未明」 Chapter 7 — 只有一次 / One Shot (Act IV). TRUTH-PACKAGE VARIANT CHAPTER. This is Reversal 3.
// Six studies are proposed; there is money and political capital for one. In each truth exactly one design is
// decisive (see DECISIVE). The other five return honest, uninformative results.
import { T, ch, scene, deduce, ending, table, epi, PKG_VARS, PKG_IDS, fork } from '../helpers.js';

const V = (v, op, value) => ({ var: v, op, value });
const P = (p) => V(`pkg.${p}`, '==', true);

export const DECISIVE = { a: 'animal', b: 'sero', c: 'env', d: 'cc', e: 'env', f: 'phylo', g: 'cc', h: 'strat' };
const STUDIES = {
  animal: T('動物血清調查（巴特巴雅爾）', 'Animal serosurvey (Batbayar)', '動物の血清調査（バトバヤル）'),
  sero: T('殘餘血清的人群血清盛行率（霧島）', 'Population seroprevalence on residual sera (Kirishima)', '残余血清による住民の抗体保有率（霧島）'),
  env: T('環境採樣：對照設計（許靜嵐）', 'Environmental sampling with controls (Hsu)', '環境採取：対照を置いた設計（許静嵐）'),
  phylo: T('全基因體定序與分子時鐘（惠特洛克）', 'Whole-genome sequencing and molecular clock (Whitlock)', '全ゲノム解析と分子時計（ウィットロック）'),
  cc: T('病例對照研究：一百四十項暴露（早瀨）', 'Case-control study: 140 exposures (Hayase)', '症例対照研究：140項目の曝露（早瀬）'),
  strat: T('拆開病例定義重新分析（哈達德）', 'Re-analysis with the case definition split (Haddad)', '症例定義を分割した再解析（ハッダード）'),
};
// One hub choice per study and package: the decisive design goes to its own result, the rest to a shared null.
const pick = Object.entries(STUDIES).flatMap(([s, label]) => PKG_IDS.map((p) =>
  ch(`${s}-${p}`, DECISIVE[p] === s ? `n.hit-${p}` : `n.null-${s}`, label, { requires: [P(p)], set: { hit: DECISIVE[p] === s ? 1 : 0 } })));

const WK = '2031-02-17';
const CURVE = T('31-117：每週新增病例（依發病日）', '31-117: new cases by week of onset', '31-117：週別新規症例（発症日基準）');
const haddad = T('哈達德', 'Haddad', 'ハッダード');
const dataScene = (p, zh, en, ja) => scene(T(zh, en, ja), 'n.d-prereg', { mood: 'tension', speaker: haddad, show: [`x.curve-${p}`] });
const hit = (p, zh, en, ja) => scene(T(zh, en, ja), 'n.commit-hit', { mood: 'crisis', show: [`x.res-${p}`] });
const nul = (zh, en, ja) => scene(T(zh, en, ja), 'n.commit-null', { mood: 'elegy' });

export default {
  id: 'cf.wm-07-one-shot',
  kind: 'mystery',
  era: { year: 2031, place: T('日內瓦，MYSTIC指揮中心', 'MYSTIC command centre, Geneva', 'ジュネーブ、MYSTIC指揮センター'), lat: 46.23, lon: 6.13 },
  title: T('只有一次', 'One Shot', '一度きり'),
  subtitle: T('未明・第四幕', 'UNKNOWN: Act IV', '未明・第四幕'),
  teaser: T('六份研究計畫，一份的經費。選對了，你會知道答案。選錯了，你會得到一份誠實、嚴謹、什麼都沒說的報告。',
    'Six study proposals; funding for one. Choose well and you will have the answer. Choose badly and you will have an honest, rigorous report that says nothing.',
    '研究計画は六つ。予算は一つ分。正しく選べば答えが分かる。誤れば、誠実で、厳密で、何も語らない報告書が届く。'),
  pov: T('阿黛澤・恩沃蘇，MYSTIC副指揮官', 'Dr Adaeze Nwosu, MYSTIC deputy commander', 'アダエゼ・ンウォス　MYSTIC副指揮官'),
  difficulty: 5, minutes: 15,
  tags: ['mystery', 'study-design', 'hypothesis-testing', 'epicurve', 'decision', 'variant'],
  vars: { ...PKG_VARS, hit: 0 },
  start: 'n.room',
  nodes: {
    'n.room': scene(
      T('第一百一十八天。理事會的決議只有一段：再核撥一筆經費，足以支應「一項」大規模研究；十四天後聽取結果，並據以決定MYSTIC的授權是否延續。\n\n桌上有六份計畫書。每一份的主持人都相信自己是對的。每一份，單獨來看，都是好科學。\n\n你只能簽一份。',
        'Day one hundred and eighteen. The Council\'s resolution is one paragraph: one further tranche, enough for a single study at scale; results to be heard in fourteen days, and MYSTIC\'s mandate to be decided upon them.\n\nSix proposals lie on the table. Each principal investigator believes that he or she is right. Each, taken alone, is good science.\n\nYou can sign one.',
        '118日目。理事会の決議は1段落だけだった。追加予算を一度だけ承認する。大規模研究「一件」を賄える額だ。14日後に結果を聴取し、それに基づいてMYSTICの権限を延長するかを決める。\n\n机の上には計画書が6通。どの責任者も、自分が正しいと信じている。どれも、単独で見れば、良い科学だ。\n\n署名できるのは、1通だけ。'),
      'n.d-decisive', { mood: 'tension', show: ['x.proposals'] }),
    'n.d-decisive': deduce(
      T('什麼樣的研究，才稱得上「決定性」？', 'What makes a study decisive?', '「決定的」と呼べる研究とは、どのようなものか。'),
      'single',
      [['a', T('樣本數最大的', 'The one with the largest sample', 'サンプル数が最も多いもの')],
        ['b', T('技術最先進的', 'The one with the most advanced technology', '技術が最も先進的なもの')],
        ['c', T('還活著的幾個假設，對它的結果做出不同預測的', 'The one for whose result the surviving hypotheses predict different things', '生き残っている仮説が、その結果について異なる予測をするもの')],
        ['d', T('最可能支持目前主流假設的', 'The one likeliest to support the leading hypothesis', '現在の有力仮説を最も支持しそうなもの')]],
      ['c'],
      T('一項研究的價值，不在它多大或多新，而在它能不能把假設分開。如果不管哪個假設為真，結果看起來都一樣，那麼再大的樣本也只是把同一句廢話說得更精確。選擇之前，先問每一個還活著的假設：「如果你是對的，這項研究會看到什麼？」答案不同的地方，就是該花錢的地方。',
        'The worth of a study lies neither in its size nor its novelty, but in whether it can part the hypotheses. If the result would look the same whichever were true, a larger sample merely says the same nothing with greater precision. Before choosing, ask of every surviving hypothesis: "If you are right, what will this study see?" Where the answers differ is where the money should go.',
        '研究の価値は、規模や新しさではなく、仮説を分けられるかどうかにある。どの仮説が真でも結果が同じに見えるなら、サンプルをいくら増やしても、同じ無意味をより精密に述べるだけだ。選ぶ前に、生き残っている仮説の一つ一つに問う。「あなたが正しいなら、この研究は何を見るはずか」。答えが分かれる所が、金を使うべき所だ。'),
      'n.data'),
    'n.data': scene(
      T('哈達德把最新的曲線投在牆上。她這幾個星期瘦了，話也變少了。\n\n「在你們吵之前，」她說，「先看形狀。形狀不會替任何人說話。」',
        'Haddad puts the latest curve on the wall. She has grown thinner these past weeks, and says less.\n\n"Before you all argue," she says, "look at the shape. A shape takes nobody\'s side."',
        'ハッダードが最新の曲線を壁に映した。この数週間で彼女は痩せ、口数も減った。\n\n「議論を始める前に」と彼女は言った。「まず形を見てください。形は、誰の味方もしません」'),
      fork(Object.fromEntries(PKG_IDS.map((p) => [`n.data-${p}`, p])), T('看', 'Look', '見る')), { mood: 'calm', speaker: haddad }),

    'n.data-a': dataScene('a',
      '「四個月，沒有成長，也沒有消失。鋸齒狀。每一次我們以為壓下去了，它又從別的地方冒出來。\n\n「人傳人的東西會成長或熄滅。這個東西兩樣都不做。像是有一個水龍頭一直在滴，而我們一直在拖地。」',
      '"Four months. No growth and no extinction. A sawtooth. Each time we think we have it down, it comes up somewhere else.\n\n"Something passing between people grows or dies out. This does neither. It is as if a tap were dripping and we kept mopping the floor."',
      '「4か月、増えもせず、消えもしない。のこぎりの歯の形です。抑え込んだと思うたびに、別の場所から出てくる。\n\n「人から人へうつるものは、増えるか消えるかします。これはどちらもしない。蛇口がずっと滴っているのに、私たちは床を拭き続けている。そんな感じです」'),
    'n.data-b': dataScene('b',
      '「平滑的指數曲線，每一週都落在線上。問題是：它在五個彼此沒有航班往來的城市同時出現。\n\n「還有，家戶內的發病間隔接近零。照這個間隔推算的繁殖數是荒謬的。要嘛我的模型錯了，要嘛我們看到的『現在』，其實是很久以前。」',
      '"A smooth exponential, every week on the line. The trouble is that it appears at once in five cities with no flights between them.\n\n"And within households the interval between onsets is close to nought. The reproduction number that implies is absurd. Either my model is wrong, or the present we are looking at is in truth a long while ago."',
      '「滑らかな指数曲線で、どの週も線の上に乗ります。問題は、互いに航空便のない5都市で同時に現れていることです。\n\n「それに、家庭内の発症間隔がほぼゼロです。そこから逆算した再生産数は馬鹿げた値になる。私のモデルが間違っているか、私たちが見ている『現在』が、実はずっと昔のものか、どちらかです」'),
    'n.data-c': dataScene('c',
      '「四個高峰。我把氣象署的風向和碼頭的卸料日疊上去：每一個高峰，都在一次乾燥的強風或大量卸料之後二到四週。\n\n「隔離政策是第三週上路的。曲線完全不理它。我試過把隔離效果設成零，模型反而比較貼。」',
      '"Four peaks. I laid the weather administration\'s wind record and the berth\'s unloading days over them: every peak comes two to four weeks after a dry gale or a heavy unloading.\n\n"Isolation began in week three. The curve takes no notice of it. I tried setting the effect of isolation to nought, and the model fitted better."',
      '「山が四つあります。気象署の風向データと、埠頭の荷揚げ日を重ねました。どの山も、乾いた強風か大量の荷揚げの2〜4週間後に来ています。\n\n「隔離政策は第3週に始まりました。曲線はそれをまったく意に介していません。隔離の効果をゼロに設定してみたら、モデルはかえってよく合いました」'),
    'n.data-d': dataScene('d',
      '「一個又寬又慢的土丘。沒有世代，沒有波。我們做過的每一件事——隔離、停課、封港——在這條曲線上找不到任何轉折。\n\n「而且沒有小孩。一個都沒有。三百多例，最年輕的三十一歲。什麼樣的傳染病不碰小孩？」',
      '"One broad, slow mound. No generations, no waves. Nothing we have done, isolation, school closure, the port, shows as any bend in this curve.\n\n"And there are no children. Not one. Over three hundred cases and the youngest is thirty-one. What infection leaves children alone?"',
      '「幅が広く、ゆっくりした丘が一つ。世代もなく、波もない。私たちがやったこと——隔離、休校、港の閉鎖——は、この曲線のどこにも折れ目を作っていません。\n\n「それに、子どもがいません。一人も。300例を超えて、最年少は31歳です。子どもを避ける感染症とは、何でしょうか」'),
    'n.data-e': dataScene('e',
      '「兩根針，緊挨著，然後幾乎是平的。第一根在三月第一週，高雄；第二根在隔週，苫小牧。之後是零零星星的尾巴，幾週一例，拖到現在。\n\n「這不是傳播。這是有東西被打開了兩次。我擔心的是那條尾巴——它為什麼還沒結束？」',
      '"Two needles side by side, and then almost flat. The first in the first week of March, Kaohsiung; the second a week later, Tomakomai. After that a straggling tail, a case every few weeks, down to today.\n\n"This is not spread. Something was opened, twice. What troubles me is the tail. Why has it not ended?"',
      '「針が2本並び、あとはほぼ平らです。1本目は3月の第1週、高雄。2本目はその翌週、苫小牧。その後はぽつぽつと尾が続き、数週間に1例、今日まで延びています。\n\n「これは伝播ではありません。何かが、2度開けられたのです。気がかりなのは尾の方です。なぜ、まだ終わらないのか」'),
    'n.data-f': dataScene('f',
      '「典型的增殖型曲線，世代間隔六到七天，然後在介入之後下降。到這裡，都是教科書。\n\n「可是把它往回推，曲線在二月中就應該有病例了。我們的名單上，二月是空的。第一代不見了。不是沒有發生——是沒有被記下來。」',
      '"A classic propagated curve, six or seven days to a generation, falling after intervention. So far, the textbook.\n\n"But run it backwards and there ought to be cases by mid-February. On our list February is empty. The first generation is missing. Not because it did not happen. Because it was not written down."',
      '「典型的な増殖型の曲線です。世代間隔は6〜7日、介入後に下がる。ここまでは教科書通りです。\n\n「でも逆向きにたどると、2月中旬には症例がいたはずです。私たちのリストでは、2月は空白です。第一世代が消えている。起きなかったのではありません。記録されなかったのです」'),
    'n.data-g': dataScene('g',
      '「三個城市：高雄、苫小牧、釜山。彼此沒有共同的病例、航班或貨物。\n\n「我把三條曲線依第一例對齊。它們不是相似。它們是同一條。同樣的上升、同樣的高峰日、同樣的寬度。自然界不會把同一件事做三次，做得一模一樣。」',
      '"Three cities: Kaohsiung, Tomakomai, Busan. No case, flight or cargo in common.\n\n"I aligned the three curves on the first case. They are not alike. They are the same. The same rise, the same peak day, the same width. Nature does not do one thing three times over and do it identically."',
      '「3つの都市。高雄、苫小牧、釜山。共通の症例も、航空便も、貨物もありません。\n\n「3本の曲線を初発例で揃えました。似ているのではありません。同じなのです。同じ立ち上がり、同じピーク日、同じ幅。自然は、同じことを3度、寸分違わず繰り返したりしません」'),
    'n.data-h': dataScene('h',
      '「前面是兩根針。然後是一條不肯躺平的尾巴——最近八個星期，它一直在往上爬。我花了兩個星期想用一個模型把它擬合出來。擬合不出來。\n\n「年齡是雙峰的。潛伏期是雙峰的。實驗室有一半的檢體全陰性。每一樣東西都是兩個。我開始懷疑，我們數的不是一種東西。」',
      '"Two needles at the start. Then a tail that will not lie down: for the last eight weeks it has been climbing. I spent a fortnight trying to fit it with one model. It will not fit.\n\n"Age is bimodal. Incubation is bimodal. Half the laboratory\'s specimens are negative for everything. There are two of everything. I begin to doubt that we are counting one thing."',
      '「最初に針が2本。その後、尾が寝てくれません。この8週間、ずっと上り続けています。2週間、一つのモデルで当てはめようとしました。当てはまりません。\n\n「年齢は二峰性。潜伏期も二峰性。検査室では検体の半分がすべて陰性。何もかもが二つあるのです。私たちが数えているのは一つのものではないのではないか、と疑い始めています」'),

    'n.d-prereg': deduce(
      T('簽字之前，你要求每位主持人先交一張紙。那張紙上最該寫的是什麼？', 'Before signing, you ask each investigator for one sheet of paper. What most needs to be on it?', '署名の前に、各責任者に紙を1枚出させる。そこに最も書かれるべきことは何か。'),
      'single',
      [['a', T('研究團隊的學經歷', 'The team\'s qualifications', '研究チームの経歴')],
        ['b', T('預期會得到的正面結果', 'The positive result expected', '期待される肯定的な結果')],
        ['c', T('事先寫明：什麼樣的結果會讓我們放棄這個假設', 'A statement made in advance of what result would make us abandon the hypothesis', 'どんな結果が出たらこの仮説を捨てるかを、事前に明記したもの')],
        ['d', T('新聞稿的草稿', 'A draft press release', 'プレスリリースの草稿')]],
      ['c'],
      T('在看到資料之前，先寫下「什麼結果算是否定」。事後才決定如何解讀的研究，永遠都能被解讀成支持——那不是檢驗，是裝飾。預先登記判準，保護的不只是科學，也是決策者：十四天後，你要能對理事會說，這個結果在我們開始之前就已經定義好意義了。',
        'Before seeing data, write down what result will count against. A study whose interpretation is settled afterwards can always be read as support, and that is ornament, not test. Fixing the criteria beforehand protects the science, and it protects the decision-maker too: in fourteen days you must be able to tell the Council that the meaning of this result was defined before we began.',
        'データを見る前に、「どんな結果なら否定とみなすか」を書いておく。解釈を後から決める研究は、いつでも支持と読める。それは検証ではなく、飾りだ。判定基準の事前登録は、科学だけでなく意思決定者も守る。14日後、あなたは理事会に言えなければならない。この結果の意味は、始める前に定義してありました、と。'),
      'n.hub'),
    'n.hub': scene(
      T('六張紙排在桌上。凌晨一點。你拿起筆。', 'Six sheets in a row on the table. One in the morning. You pick up the pen.', '6枚の紙が机に並ぶ。午前1時。ペンを取る。'),
      pick, { mood: 'crisis' }),

    // ---- decisive results ------------------------------------------------------------------------------------
    'n.hit-a': hit('a',
      '第十二天。巴特巴雅爾的報告只有兩頁。\n\n養鹿場九處，採血四百一十二頭：兩百五十一頭抗體陽性。沒有一頭發燒，沒有一頭有任何症狀。\n\n豬、蝙蝠、鼠類：全部陰性。\n\n病毒不在港口，不在船上。牠們一直站在山腳下的鹿寮裡，很健康，看著我們。',
      'Day twelve. Batbayar\'s report is two pages.\n\nNine deer farms, 412 animals bled: 251 antibody-positive. Not one febrile. Not one with any sign of illness.\n\nPigs, bats, rodents: all negative.\n\nThe virus is not in the port and not in the ship. They have been standing all this while in sheds at the foot of the hills, in excellent health, watching us.',
      '12日目。バトバヤルの報告書は2ページだった。\n\n養鹿場9か所、412頭から採血。251頭が抗体陽性。発熱した個体はゼロ。何らかの症状を示す個体もゼロ。\n\n豚、コウモリ、げっ歯類：すべて陰性。\n\nウイルスは港にも、船にもいなかった。山のふもとの鹿小屋に、ずっと立っていたのだ。すこぶる健康なまま、こちらを見ながら。'),
    'n.hit-b': hit('b',
      '第十一天。霧島的報告一如往常，沒有形容詞。只有一張表。\n\n高雄，一月的殘餘血清——在第一名病例發病之前六個星期——百分之一點九陽性。\n\n你把人口數乘上去。那不是七個人。那是五萬人。\n\n我們一直以為自己站在起點。我們站在第五個星期。',
      'Day eleven. Kirishima\'s report has, as ever, no adjectives. Only a table.\n\nKaohsiung, residual sera from January, six weeks before the first case fell ill: 1.9% positive.\n\nYou multiply by the population. That is not seven people. It is fifty thousand.\n\nWe believed we were standing at the beginning. We were standing in week five.',
      '11日目。霧島の報告書には、いつも通り形容詞がない。表が一つあるだけだ。\n\n高雄、1月の残余血清——最初の症例が発症する6週間前——1.9%が陽性。\n\n人口を掛ける。7人ではない。5万人だ。\n\n私たちは、起点に立っているつもりだった。立っていたのは、5週目だった。'),
    'n.hit-c': hit('c',
      '第十三天。許靜嵐的採樣設計很笨，也很對：懷疑的地方採，不懷疑但條件相同的地方也採。\n\n六十二號碼頭的木片堆、隘寮溪的疏濬土方：培養陽性。對照的四個堆置場：全部陰性。下風處的空氣採樣器，只有在乾燥的東北風日才陽性。\n\n病人身上分離到的，和土裡的，是同一種東西。\n\n沒有人把它傳給任何人。風把它帶來，而我們隔離了三千個人。',
      'Day thirteen. Hsu Ching-lan\'s sampling design is plodding and correct: sample where you suspect, and where you do not suspect but conditions are alike.\n\nThe wood-chip pile at Berth 62 and the dredge spoil on the Ailiao river: culture positive. Four control stockpiles: all negative. The air sampler downwind is positive only on days of dry north-easterly wind.\n\nWhat was isolated from the patients and what is in the soil are one and the same.\n\nNobody gave it to anybody. The wind brought it, and we isolated three thousand people.',
      '13日目。許静嵐の採取設計は、愚直で、正しかった。疑わしい場所を採る。疑わしくないが条件の同じ場所も採る。\n\n62番埠頭の木材チップの山、隘寮渓の浚渫土：培養陽性。対照の集積場4か所：すべて陰性。風下の大気サンプラーは、乾いた北東風の日にだけ陽性になった。\n\n患者から分離されたものと、土の中のものは、同じだった。\n\n誰も、誰にもうつしていない。風が運び、私たちは3千人を隔離した。'),
    'n.hit-d': hit('d',
      '第十四天。早瀨的問卷有一百四十題。一百三十九題沒有差別。\n\n第九十七題：「過去六個月是否接受過任何注射型保健或美容製劑？」\n\n病例：百分之八十九。對照：百分之六點五。打得越多次，風險越高，一階一階往上。\n\n批號只有一個。最後一支，是十一天前打出去的。\n\n病例早就在人的身體裡了。唯一還能改變的，是還沒打的那一針。',
      'Day fourteen. Hayase\'s questionnaire has 140 items. On 139 there is no difference.\n\nItem 97: "In the past six months have you received any injectable health or cosmetic preparation?"\n\nCases: 89%. Controls: 6.5%. And the more injections, the higher the risk, step by step.\n\nThere is one lot number. The last vial was given eleven days ago.\n\nThe cases were inside people long since. The only thing left to change is the injection not yet given.',
      '14日目。早瀬の質問票は140項目。139項目に差はなかった。\n\n第97問：「過去6か月間に、健康または美容目的の注射製剤を受けましたか」\n\n症例：89%。対照：6.5%。回数が多いほどリスクが高く、段を追って上がっていく。\n\nロット番号は一つだけ。最後の1本は、11日前に打たれていた。\n\n症例は、とうに人の体の中にあった。今から変えられるのは、まだ打たれていない一本だけだ。'),
    'n.hit-e': hit('e',
      '第十天。許靜嵐從三號艙集水井的沉積物、第十四號箱的內襯，培養出同一種細菌——和那三套被當成汙染丟掉的血瓶裡的，一模一樣。\n\n未破損的箱體外側：陰性。所以不是船。是箱子裡面的東西。\n\n她加採了一管沒有破的岩芯。也是陽性。\n\n同一個採樣季的岩芯，現在躺在五個國家的冷凍櫃裡。而在北方，那片正在融化的土地上，兩千頭馴鹿已經死了。',
      'Day ten. From the sediment in the Hold 3 sump and from the liner of crate 14 Hsu Ching-lan has grown one organism, identical with that in the three sets of blood bottles thrown away as contaminated.\n\nThe outsides of the undamaged crates: negative. So it is not the ship. It is what is inside the crates.\n\nShe took one further sample, from a core that never broke. Positive too.\n\nCores from the same season now lie in freezers in five countries. And in the north, on the ground that is thawing, two thousand reindeer are already dead.',
      '10日目。許静嵐は、第3船倉のビルジの沈殿物と、14番箱の内張りから、同じ細菌を培養した。汚染として捨てられた3セットの血液培養ボトルのものと、完全に一致する。\n\n破損していない箱の外側：陰性。つまり船ではない。箱の中身だ。\n\n彼女は、割れていないコアからも1本、追加で採っていた。それも陽性だった。\n\n同じ採取シーズンのコアが今、5か国のフリーザーに眠っている。そして北では、融けていくあの大地で、すでに2千頭のトナカイが死んでいる。'),
    'n.hit-f': hit('f',
      '第九天。惠特洛克親自打來，沒有寒暄。\n\n「一百八十七條基因體，幾乎沒有差異。一次引入，一個源頭。分子時鐘把共同祖先放在一月二十日到二十八日之間。\n\n「你們名單上的第一個人，那時候還沒有任何症狀。\n\n「還有一件事。資料庫裡最接近的序列，相似度百分之九十九點九八，是去年上傳的一筆野外監測資料。上傳單位，妳自己看。」',
      'Day nine. Whitlock rings in person, with no preliminaries.\n\n"A hundred and eighty-seven genomes with next to no difference between them. One introduction, one source. The clock puts the common ancestor between the twentieth and the twenty-eighth of January.\n\n"The first person on your list had no symptoms then.\n\n"One thing more. The nearest sequence in the database, 99.98% identical, is a field surveillance record uploaded last year. See for yourself who submitted it."',
      '9日目。ウィットロックが自ら電話をかけてきた。前置きはない。\n\n「ゲノム187本、差はほとんどない。侵入は1回、源は一つだ。分子時計は、共通祖先を1月20日から28日の間に置いている。\n\n「君たちのリストの最初の人物は、その時まだ何の症状もなかった。\n\n「もう一つ。データベースで最も近い配列は、相同性99.98%。昨年登録された野外サーベイランスの記録だ。登録機関は、自分の目で見てくれ」'),
    'n.hit-g': hit('g',
      '第十四天。早瀨的問卷有一百四十題。職業、飲食、動物、旅遊——沒有一項有差別。\n\n第一百一十二題是後來才加的：「三月一日傍晚，你人在哪裡？」\n\n高雄的病例：九成一在港邊展覽館，C區。\n苫小牧：二月二十七日，渡輪大廈的物產展。\n釜山：三月二日，國際水產博覽會。\n\n他們沒有共同的網絡。他們只是在同一個時間，站在同一個房間裡。\n\n這不是一場疫情。這是三起事件。',
      'Day fourteen. Hayase\'s questionnaire has 140 items. Occupation, food, animals, travel: no difference on any.\n\nItem 112 was added late: "Where were you on the evening of 1 March?"\n\nKaohsiung cases: 91% in the harbour exhibition hall, Zone C.\nTomakomai: 27 February, a produce fair at the ferry terminal.\nBusan: 2 March, the international seafood expo.\n\nThey share no network. They merely stood in the same room at the same hour.\n\nThis is not an epidemic. It is three incidents.',
      '14日目。早瀬の質問票は140項目。職業、飲食、動物、旅行。どれにも差はなかった。\n\n第112問は、後から追加したものだ。「3月1日の夕方、どこにいましたか」\n\n高雄の症例：91%が港の展示ホール、ゾーンCにいた。\n苫小牧：2月27日、フェリーターミナルの物産展。\n釜山：3月2日、国際水産博覧会。\n\n彼らに共通のネットワークはない。同じ時刻に、同じ部屋に立っていただけだ。\n\nこれは流行ではない。3件の事件だ。'),
    'n.hit-h': hit('h',
      '第八天。哈達德沒有採任何新的檢體。她只做了一件事：把病例定義切成兩半，把同一批資料重跑一次。\n\n一邊：失憶、不咳。一根針狀的曲線，零續發，九成四吃過同一家加工廠的蛤蜊。\n另一邊：咳嗽、意識清楚。一條每九天翻倍的指數曲線，家戶續發率百分之十四。\n\n合在一起，它們互相遮住了對方。\n\n「我們解開了一個謎，就會停止尋找，」她說。「另一個，正在翻倍。」',
      'Day eight. Haddad collected no new specimen. She did one thing: cut the case definition in two and ran the same data again.\n\nOne side: memory loss, no cough. A needle of a curve, no secondary cases, 94% had eaten clams from one processing plant.\nThe other: cough, lucid. An exponential doubling every nine days, with a household attack rate of 14%.\n\nTogether, each hid the other.\n\n"When we solve one mystery we shall stop looking," she says. "The other is doubling."',
      '8日目。ハッダードは新しい検体を一つも採らなかった。したことは一つだけ。症例定義を二つに切り、同じデータをもう一度走らせた。\n\n片方：健忘、咳なし。針のような曲線、二次症例ゼロ。94%が同じ加工場のハマグリを食べていた。\nもう片方：咳、意識清明。9日ごとに倍になる指数曲線、家庭内発病率14%。\n\n合わせると、互いが互いを隠していた。\n\n「一つの謎が解けたら、私たちは探すのをやめてしまう」と彼女は言った。「もう一つは、倍々で増えています」'),

    // ---- honest nulls ----------------------------------------------------------------------------------------
    'n.null-animal': nul(
      '第十二天。巴特巴雅爾的報告很完整：豬、禽、蝙蝠、鼠類、流浪犬貓，一千一百件檢體，方法無可挑剔。\n\n沒有任何一項指向答案。\n\n「這不代表動物不重要，」她在電話裡說，聲音很累。「這代表這一次，牠們沒有東西可以告訴我們。對不起。」\n\n經費用完了。',
      'Day twelve. Batbayar\'s report is thorough: pigs, poultry, bats, rodents, stray dogs and cats; eleven hundred specimens; methods beyond reproach.\n\nNothing in it points to an answer.\n\n"That does not mean animals are unimportant," she says on the telephone, sounding tired. "It means that this time they have nothing to tell us. I am sorry."\n\nThe money is spent.',
      '12日目。バトバヤルの報告書は周到だった。豚、家禽、コウモリ、げっ歯類、野良の犬猫。検体1,100件。方法に非の打ち所はない。\n\n答えを指し示すものは、何もなかった。\n\n「動物が重要でない、という意味ではありません」。電話口の声は疲れていた。「今回は、彼らに語るべきことがなかった、という意味です。申し訳ない」\n\n予算は尽きた。'),
    'n.null-sero': nul(
      '第十一天。霧島的報告一如往常，沒有形容詞。\n\n四個城市，一萬兩千件殘餘血清。結果與已通報的病例數一致，沒有看不見的大規模感染。\n\n這是一個乾淨、可信、有用的陰性結果。它排除了一種可能。\n\n它沒有告訴你，剩下的哪一種是真的。\n\n經費用完了。',
      'Day eleven. Kirishima\'s report has, as ever, no adjectives.\n\nFour cities, twelve thousand residual sera. The findings agree with the notified case counts. There is no great unseen wave of infection.\n\nIt is a clean, credible and useful negative. It excludes one possibility.\n\nIt does not say which of the others is true.\n\nThe money is spent.',
      '11日目。霧島の報告書には、いつも通り形容詞がない。\n\n4都市、残余血清1万2千件。結果は届出症例数と整合する。目に見えない大規模な感染の波はない。\n\nきれいで、信頼でき、有用な陰性結果だ。可能性を一つ、除外した。\n\n残りのどれが真実かは、教えてくれない。\n\n予算は尽きた。'),
    'n.null-env': nul(
      '第十三天。許靜嵐採了四百件：碼頭、船艙、堆置場、倉庫、通風管，每一處都配了對照。\n\n全部陰性，或者與對照沒有差別。\n\n「我採的地方是我想得到的地方，」她說。「如果它在一個我沒想到的地方，這四百件什麼都不會告訴我。」她停了一下。「我本來很確定的。」\n\n經費用完了。',
      'Day thirteen. Hsu Ching-lan took four hundred samples: quays, holds, stockpiles, warehouses, ventilation ducts, each matched with a control.\n\nAll negative, or no different from the controls.\n\n"I sampled the places I could think of," she says. "If it is somewhere I did not think of, these four hundred tell me nothing." She pauses. "I had been so sure."\n\nThe money is spent.',
      '13日目。許静嵐は400件を採取した。埠頭、船倉、集積場、倉庫、換気ダクト。どれにも対照を付けた。\n\nすべて陰性か、対照と差がなかった。\n\n「採ったのは、私が思いついた場所です」と彼女は言う。「私が思いつかなかった場所にあるなら、この400件は何も教えてくれません」。少し間があった。「確信していたんです」\n\n予算は尽きた。'),
    'n.null-phylo': nul(
      '第九天。惠特洛克的團隊做得又快又漂亮：所有能取得的檢體都定了序，分析流程公開，圖很美。\n\n結論的第一行是：「現有資料與一種以上的情境相容。」信賴區間很寬。樹狀圖沒有說謊，它只是說不出更多。\n\n「更多的序列會有幫助，」惠特洛克說。他沒有說的是：沒有更多經費了。',
      'Day nine. Whitlock\'s team has worked fast and handsomely: every obtainable specimen sequenced, the pipeline public, the figures beautiful.\n\nThe first line of the conclusion reads: "The present data are compatible with more than one scenario." The intervals are wide. The tree does not lie. It simply cannot say more.\n\n"More sequences would help," says Whitlock. What he does not say is that there is no more money.',
      '9日目。ウィットロックのチームの仕事は、速く、見事だった。入手できた検体はすべて解読され、解析手順は公開され、図は美しい。\n\n結論の1行目はこうだ。「現在のデータは、複数のシナリオと両立する」。信頼区間は広い。系統樹は嘘をついていない。ただ、これ以上は語れないのだ。\n\n「配列がもっとあれば、役に立つ」とウィットロックは言う。彼が言わなかったのは、予算はもうない、ということだ。'),
    'n.null-cc': nul(
      '第十四天。早瀨的問卷有一百四十題，訪了兩百名病例、六百名對照。這是一項紮實的研究。\n\n你原本就知道的事，它確認了。你原本不知道的事，沒有一項達到顯著。\n\n「病例對照研究只能回答我們想得到要問的問題，」早瀨說。「如果答案不在這一百四十題裡面——那它就不在這裡面。」\n\n經費用完了。',
      'Day fourteen. Hayase\'s questionnaire has 140 items; two hundred cases and six hundred controls were interviewed. It is a sound piece of work.\n\nWhat you knew already, it confirms. Of what you did not know, nothing reaches significance.\n\n"A case-control study can answer only the questions we thought to put," says Hayase. "If the answer is not among these hundred and forty, then it is not among them."\n\nThe money is spent.',
      '14日目。早瀬の質問票は140項目。症例200人、対照600人に聞き取った。堅実な研究だ。\n\nすでに知っていたことは、確認された。知らなかったことで、有意に達したものは一つもない。\n\n「症例対照研究が答えられるのは、こちらが思いついて尋ねた問いだけです」と早瀬は言う。「答えがこの140項目の中にないのなら——ここには、ないのです」\n\n予算は尽きた。'),
    'n.null-strat': nul(
      '第八天。哈達德把病例定義切成兩半：神經症狀先出現的，和呼吸道症狀先出現的。同一批資料，重跑一次。\n\n兩邊的曲線形狀相同，暴露史相同，年齡分布相同。\n\n「是一種病，」她說。「我原本以為切開會看到什麼。沒有。至少我們現在知道定義沒有問題。」\n\n這是一個答案。不是你需要的那一個。經費用完了。',
      'Day eight. Haddad cut the case definition in two: those whose neurological signs came first, and those whose respiratory signs did. The same data, run again.\n\nThe two sides have the same curve, the same exposures, the same ages.\n\n"It is one disease," she says. "I thought that cutting it would show something. It does not. At least we know now that the definition is sound."\n\nThat is an answer. It is not the one you needed. The money is spent.',
      '8日目。ハッダードは症例定義を二つに切った。神経症状が先に出た群と、呼吸器症状が先に出た群。同じデータを、もう一度走らせた。\n\n両者の曲線の形は同じ。曝露歴も同じ。年齢分布も同じ。\n\n「一つの病気です」と彼女は言った。「切れば何か見えると思っていました。見えません。少なくとも、定義に問題がないことは分かりました」\n\nそれは一つの答えだ。あなたが必要としていた答えではない。予算は尽きた。'),

    // ---- commitment ------------------------------------------------------------------------------------------
    'n.commit-hit': scene(
      T('結果在你手上。距離理事會聽證還有四天。\n\n霧島的訊息：「單一研究。未經重複。我建議在對外說明之前，由第二個實驗室獨立確認。需時十天。」\n\n沈部長的訊息：「我下午兩點要面對鏡頭。妳讓我說什麼？」',
        'The result is in your hands. The Council hearing is four days off.\n\nFrom Kirishima: "A single study, not replicated. I advise independent confirmation by a second laboratory before any public statement. Ten days."\n\nFrom Minister Shen: "I face the cameras at two this afternoon. What will you have me say?"',
        '結果は手の中にある。理事会の公聴会まで、あと4日。\n\n霧島から：「単一の研究です。再現されていません。対外説明の前に、第二の検査機関による独立した確認を勧めます。所要10日」\n\n沈部長から：「午後2時にカメラの前に立ちます。私に何を言わせますか」'),
      [
        ch('commit', 'n.end-proof', T('今天就公布，並據此改變所有措施。同時啟動重複驗證', 'Publish today and change every measure accordingly. Start the replication at the same time', '今日公表し、それに基づいてすべての措置を改める。同時に再現検証を始める')),
        ch('wait', 'n.end-replicate', T('等十天。先確認，再開口', 'Wait ten days. Confirm first, then speak', '10日待つ。確認してから、口を開く')),
      ], { mood: 'crisis' }),
    'n.commit-null': scene(
      T('結果在你手上：一份誠實的、什麼都沒有分開的報告。距離理事會聽證還有四天。\n\n霍姆奎斯特在走廊上攔住你，聲音很低。\n\n「沒有人需要知道它是陰性的，阿黛澤。『結果與目前的主要假設相容』——這句話每一個字都是真的。理事會要的是方向。給他們一個。」',
        'The result is in your hands: an honest report that parts nothing. The Council hearing is four days off.\n\nHolmqvist stops you in the corridor and keeps his voice down.\n\n"Nobody need know it was a null, Adaeze. \'The findings are compatible with the present leading hypothesis.\' Every word of that is true. The Council wants a direction. Give them one."',
        '結果は手の中にある。誠実で、何も分けなかった報告書だ。理事会の公聴会まで、あと4日。\n\n廊下でホルムクヴィストがあなたを呼び止めた。声は低い。\n\n「陰性だったことを、誰も知る必要はありませんよ、アダエゼ。『結果は現在の有力仮説と両立する』。この文の一語一語は真実です。理事会が欲しいのは方向です。与えてやりなさい」'),
      [
        ch('honest', 'n.end-miss', T('照實報告：我們選錯了研究，它沒有回答問題', 'Report it as it is: we chose the wrong study and it did not answer the question', 'ありのまま報告する。研究の選択を誤り、問いに答えは出なかった')),
        ch('bluff', 'n.end-bluff', T('「結果與目前的主要假設相容。」', '"The findings are compatible with the present leading hypothesis."', '「結果は現在の有力仮説と両立する」')),
      ], { mood: 'tension', speaker: T('霍姆奎斯特', 'Holmqvist', 'ホルムクヴィスト') }),

    'n.end-proof': ending('e.one-shot-proof', 'triumphant',
      T('形狀', 'The shape', '形'),
      T('沈部長下午兩點站上講台。他的第一句話是：「過去四個月，我們有一部分做錯了。今天我要告訴各位，是哪一部分，以及我們怎麼知道的。」\n\n有些措施在當天解除。有些新的措施在當天開始。那些被錯的措施耽誤、傷害的人，不會因為今天的記者會而復原。\n\n但從今天起，曲線開始回應你們做的事。\n\n十天後，第二個實驗室的報告送到。一樣。',
        'At two o\'clock Minister Shen goes to the podium. His first sentence is: "For the past four months we have been wrong in part. Today I shall tell you in which part, and how we know."\n\nSome measures are lifted that day. Some new ones begin that day. Those who were delayed or harmed by the wrong measures are not made whole by a press conference.\n\nBut from today the curve begins to answer to what you do.\n\nTen days later the second laboratory reports. The same.',
        '午後2時、沈部長が演壇に立った。最初の一文はこうだった。「この4か月、私たちは一部で誤っていました。今日は、どの部分が誤りだったか、そしてなぜそれが分かったかを、お話しします」\n\nその日のうちに解除された措置があり、その日のうちに始まった措置がある。誤った措置で待たされ、傷ついた人々が、今日の会見で元に戻るわけではない。\n\nだが今日から、曲線はあなた方のすることに応え始める。\n\n10日後、第二の検査機関の報告が届いた。同じだった。'),
      [['flag.decisive_hit', 1], ['flag.decisive_published', 1], ['mys.proof', 2], ['mys.cred', 8], ['mys.believed', 6], ['sim.source', 1]]),
    'n.end-replicate': ending('e.one-shot-replicate', 'bittersweet',
      T('十天', 'Ten days', '10日間'),
      T('你等了。第二個實驗室的結果在第十天送到，和第一個一樣。現在沒有人能說它是僥倖。\n\n聽證會上，你拿出的是兩份獨立的報告。理事會沒有一個人質疑結論。\n\n那十天裡，錯的措施繼續執行，對的措施還沒開始。哈達德算過那十天的代價。她把數字寫在一張紙上，對摺，放在你桌上，沒有說話。\n\n你到現在還沒有打開。',
        'You waited. The second laboratory reported on the tenth day, and agreed with the first. Nobody can call it a fluke now.\n\nAt the hearing you produce two independent reports. Not one member of the Council questions the conclusion.\n\nFor those ten days the wrong measures went on and the right ones had not begun. Haddad has worked out what the ten days cost. She wrote the figure on a sheet of paper, folded it, laid it on your desk and said nothing.\n\nYou have not opened it yet.',
        'あなたは待った。第二の検査機関の結果は10日目に届き、最初のものと一致した。もう誰も、まぐれとは言えない。\n\n公聴会で、あなたは独立した二つの報告書を示した。理事会の誰一人、結論に異を唱えなかった。\n\nその10日間、誤った措置は続き、正しい措置は始まっていなかった。ハッダードは、その10日間の代価を計算した。数字を紙に書き、二つに折り、何も言わずにあなたの机に置いた。\n\nあなたは、まだそれを開いていない。'),
      [['flag.decisive_hit', 1], ['flag.decisive_replicated', 1], ['mys.proof', 3], ['mys.cred', 6], ['mys.days', 10]]),
    'n.end-miss': ending('e.one-shot-miss', 'grim',
      T('誠實的空手', 'Honestly empty-handed', '誠実な空手'),
      T('你在聽證會上說了實話：這項研究做得很好，而我們選錯了問題。\n\n會議室很安靜。有人在記筆記。有人已經在看手機。\n\n你失去了經費，也許還有授權。你沒有失去的是：下一次你說「我們知道了」的時候，那句話還值錢。\n\n答案還在外面。它不在乎你有沒有經費。',
        'At the hearing you told the truth: the study was well done, and we chose the wrong question.\n\nThe room is quiet. Someone takes notes. Someone is already looking at a telephone.\n\nYou have lost the funding and perhaps the mandate. What you have not lost is this: the next time you say "we know", the words will still be worth something.\n\nThe answer is still out there. It does not care whether you are funded.',
        '公聴会で、あなたは本当のことを言った。研究はよくできていた。そして我々は、問いの選択を誤った。\n\n会議室は静かだった。誰かがメモを取っている。誰かはもう携帯を見ている。\n\n予算を失い、おそらく権限も失う。失わなかったものがある。次にあなたが「分かりました」と言う時、その言葉にはまだ値打ちがある。\n\n答えは、まだ外にある。あなたに予算があるかどうかなど、気にも留めずに。'),
      [['flag.decisive_hit', 0], ['flag.decisive_honest_null', 1], ['mys.cred', 2], ['mys.funds', -30], ['mys.pc', -6], ['mys.trust', 3]]),
    'n.end-bluff': ending('e.one-shot-bluff', 'catastrophic',
      T('每一個字都是真的', 'Every word of it true', '一語一語は真実'),
      T('「結果與目前的主要假設相容。」\n\n理事會聽到的是：證實了。媒體寫的是：證實了。七個國家依據一項什麼都沒有分開的研究，把同樣的措施再延長了六個星期。\n\n你沒有說謊。你只是讓一個句子去做一件它做不到的事。\n\n霧島在聽證會後寄來一封信，只有一行：「請將我的名字自報告中移除。」',
        '"The findings are compatible with the present leading hypothesis."\n\nWhat the Council heard was: confirmed. What the press wrote was: confirmed. On a study that parted nothing, seven governments extended the same measures for six weeks more.\n\nYou did not lie. You merely let a sentence do what it could not do.\n\nAfter the hearing Kirishima sent a message of one line: "Please remove my name from the report."',
        '「結果は現在の有力仮説と両立する」\n\n理事会が聞いたのは、「確認された」だった。報道が書いたのも、「確認された」だった。何も分けなかった研究を根拠に、7か国は同じ措置をさらに6週間延長した。\n\nあなたは嘘をついていない。一つの文に、それができないことをさせただけだ。\n\n公聴会の後、霧島から1行だけのメッセージが届いた。「報告書から私の名前を削除してください」'),
      [['flag.decisive_hit', 0], ['flag.decisive_bluff', 1], ['mys.believed', 8], ['mys.cred', -10], ['mys.morale', -6], ['sim.misalloc', 1]]),
  },
  exhibits: {
    'x.proposals': table(
      T('六份研究計畫', 'The six proposals', '六つの研究計画'),
      [T('計畫', 'Proposal', '計画'), T('主持人', 'Lead', '責任者'), T('它問的問題', 'The question it puts', '問い'), T('需時', 'Days', '所要日数')],
      [
        [T('動物血清調查', 'Animal serosurvey', '動物の血清調査'), T('巴特巴雅爾', 'Batbayar', 'バトバヤル'), T('有沒有動物帶著它而不發病？', 'Is some animal carrying it without falling ill?', '発症せずにこれを保有している動物はいるか'), 12],
        [T('人群血清盛行率', 'Population seroprevalence', '住民の抗体保有率'), T('霧島怜', 'Kirishima', '霧島 怜'), T('感染的人是不是遠比我們看到的多、也早？', 'Are far more people infected, and far earlier, than we see?', '感染者は、見えているよりはるかに多く、はるかに早くからいたのか'), 11],
        [T('環境採樣', 'Environmental sampling', '環境採取'), T('許靜嵐', 'Hsu Ching-lan', '許静嵐'), T('它是不是在某個地方，而不是在人身上？', 'Is it in a place, and not in people?', '人ではなく、どこかの場所にあるのか'), 13],
        [T('基因體與分子時鐘', 'Genomes and molecular clock', 'ゲノムと分子時計'), T('惠特洛克', 'Whitlock', 'ウィットロック'), T('它是什麼時候、分幾次進到人群的？', 'When did it enter people, and how many times?', 'いつ、何回、人の集団に入ったのか'), 9],
        [T('病例對照研究', 'Case-control study', '症例対照研究'), T('早瀨岳', 'Hayase', '早瀬 岳'), T('病人做過什麼，是沒生病的人沒做過的？', 'What did the sick do that the well did not?', '患者がしていて、健康な人がしていなかったことは何か'), 14],
        [T('拆分定義再分析', 'Split-definition re-analysis', '定義を分割した再解析'), T('哈達德', 'Haddad', 'ハッダード'), T('我們數的是一種病嗎？', 'Is it one disease that we are counting?', '私たちが数えているのは、一つの病気なのか'), 8],
      ],
      T('理事會核撥之經費僅足以支應其中一項。', 'The Council\'s tranche will pay for one of these only.', '理事会が承認した予算で賄えるのは、このうち一件だけである。')),
    'x.curve-a': epi(CURVE, 'week', WK, [2, 5, 3, 9, 4, 6, 14, 5, 7, 6, 11, 5, 8, 4, 12, 6, 5, 9, 7, 6], [[2, T('病例定義公布', 'Case definition issued', '症例定義を公表')], [6, T('醫院群聚', 'Hospital cluster', '院内クラスター')]]),
    'x.curve-b': epi(CURVE, 'week', WK, [1, 1, 2, 3, 4, 6, 9, 13, 19, 27, 39, 56, 80, 115, 165, 236, 338, 484, 693, 992], [[2, T('病例定義公布', 'Case definition issued', '症例定義を公表')], [5, T('十四天檢疫上路', '14-day quarantine begins', '14日間の検疫を開始')]]),
    'x.curve-c': epi(CURVE, 'week', WK, [0, 3, 9, 6, 2, 1, 8, 14, 5, 2, 1, 0, 4, 10, 6, 1, 0, 3, 9, 5], [[0, T('二月十二日東北風（前一週）', 'North-easterly of 12 February (previous week)', '2月12日の北東風（前週）')], [3, T('隔離政策上路', 'Isolation policy begins', '隔離政策を開始')], [4, T('東北風', 'North-easterly', '北東風')], [10, T('木片大量卸料', 'Heavy wood-chip unloading', '木材チップの大量荷揚げ')], [15, T('焚風', 'Dry foehn wind', '乾いたフェーン')]]),
    'x.curve-d': epi(CURVE, 'week', WK, [2, 5, 9, 15, 22, 28, 33, 35, 33, 28, 24, 18, 14, 10, 8, 6, 4, 3, 3, 2], [[3, T('隔離', 'Isolation', '隔離')], [5, T('停課', 'Schools closed', '休校')], [7, T('港區管制', 'Port restrictions', '港湾規制')]]),
    'x.curve-e': epi(CURVE, 'week', WK, [0, 0, 9, 12, 3, 1, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0], [[2, T('高雄', 'Kaohsiung', '高雄')], [3, T('苫小牧', 'Tomakomai', '苫小牧')]]),
    'x.curve-f': epi(CURVE, 'week', WK, [0, 0, 7, 16, 35, 74, 150, 140, 121, 98, 80, 66, 51, 40, 33, 25, 19, 14, 10, 8], [[0, T('名單上無病例', 'No cases on the list', 'リスト上の症例なし')], [6, T('全面介入', 'Full intervention', '全面的な介入')]]),
    'x.curve-g': epi(T('31-117：三城市依第一例對齊後疊合（每週）', '31-117: three cities aligned on the first case and overlaid (weekly)', '31-117：3都市を初発例で揃えて重ねたもの（週別）'), 'week', WK, [0, 0, 93, 36, 9, 3, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [[2, T('三城市高峰同週', 'All three cities peak in the same week', '3都市のピークが同じ週')]]),
    'x.curve-h': epi(CURVE, 'week', WK, [1, 22, 6, 2, 25, 6, 2, 2, 1, 0, 1, 1, 2, 3, 4, 6, 9, 15, 26, 40], [[1, T('針狀高峰', 'Spike', '針状のピーク')], [4, T('針狀高峰', 'Spike', '針状のピーク')], [12, T('持續上升', 'Sustained rise', '持続的な上昇')]]),
    'x.res-a': table(
      T('動物血清調查結果', 'Animal serosurvey: results', '動物の血清調査：結果'),
      [T('物種', 'Species', '動物種'), T('檢驗數', 'Tested', '検査数'), T('抗體陽性', 'Antibody-positive', '抗体陽性'), T('比例', 'Proportion', '割合'), T('臨床症狀', 'Clinical signs', '臨床症状')],
      [
        [T('圈養鹿（9 場）', 'Farmed deer (9 farms)', '飼育シカ（9農場）'), 412, 251, '61%', T('無', 'None', 'なし')],
        [T('豬', 'Pigs', '豚'), 200, 0, '0%', '-'],
        [T('蝙蝠', 'Bats', 'コウモリ'), 150, 0, '0%', '-'],
        [T('鼠類', 'Rodents', 'げっ歯類'), 338, 0, '0%', '-'],
        [T('養鹿場工作者（人）', 'Deer-farm workers (human)', '養鹿場の従事者（ヒト）'), 87, 20, '23%', T('多數不記得生過病', 'Most recall no illness', '大半は病気の記憶なし')],
      ]),
    'x.res-b': table(
      T('殘餘血清盛行率', 'Seroprevalence on residual sera', '残余血清の抗体保有率'),
      [T('城市與採血月份', 'City and month of collection', '都市と採血月'), T('檢驗數', 'Tested', '検査数'), T('陽性', 'Positive', '陽性'), T('比例', 'Proportion', '割合'), T('當時累計通報病例', 'Cases notified by then', 'その時点の累積届出数')],
      [
        [T('高雄，一月', 'Kaohsiung, January', '高雄、1月'), 3000, 57, '1.9%', 0],
        [T('高雄，三月', 'Kaohsiung, March', '高雄、3月'), 3000, 192, '6.4%', 41],
        [T('台北，三月', 'Taipei, March', '台北、3月'), 3000, 33, '1.1%', 0],
        [T('札幌，三月', 'Sapporo, March', '札幌、3月'), 3000, 24, '0.8%', 7],
      ],
      T('檢驗法特異度 99.7%（以二〇二九年血清 2,000 件驗證，偽陽性 6 件）。', 'Assay specificity 99.7% (validated on 2,000 sera from 2029; 6 false positives).', '検査法の特異度99.7%（2029年の血清2,000件で検証、偽陽性6件）。')),
    'x.res-c': table(
      T('環境採樣結果（配對對照）', 'Environmental sampling: results (matched controls)', '環境採取の結果（対照と対比）'),
      [T('採樣點', 'Site', '採取地点'), T('檢體數', 'Samples', '検体数'), T('培養陽性', 'Culture-positive', '培養陽性')],
      [
        [T('62 號碼頭木片堆', 'Wood-chip pile, Berth 62', '62番埠頭の木材チップ'), 40, 23],
        [T('隘寮溪疏濬土方', 'Dredge spoil, Ailiao river', '隘寮渓の浚渫土'), 40, 17],
        [T('對照堆置場（4 處）', 'Control stockpiles (4)', '対照の集積場（4か所）'), 80, 0],
        [T('北燕號船艙', 'Holds of MV Boreal Tern', 'ボレアル・ターン号の船倉'), 60, 0],
        [T('下風處空氣採樣：東北風日', 'Air sampler downwind: north-easterly days', '風下の大気サンプラー：北東風の日'), 9, 7],
        [T('下風處空氣採樣：其他日', 'Air sampler downwind: other days', '風下の大気サンプラー：その他の日'), 33, 0],
      ],
      T('病人分離株與環境分離株之基因型相符（11／11）。', 'Patient isolates and environmental isolates are of matching genotype (11 of 11).', '患者由来株と環境由来株の遺伝子型が一致（11件中11件）。')),
    'x.res-d': table(
      T('病例對照研究：第 97 題', 'Case-control study: item 97', '症例対照研究：第97問'),
      [T('注射次數（六個月內）', 'Injections in six months', '注射回数（6か月以内）'), T('病例（200）', 'Cases (200)', '症例（200）'), T('對照（600）', 'Controls (600)', '対照（600）'), T('勝算比', 'Odds ratio', 'オッズ比')],
      [
        [T('0 次', 'None', '0回'), 22, 561, T('1（基準）', '1 (reference)', '1（基準）')],
        [T('1–2 次', '1-2', '1〜2回'), 41, 27, '39'],
        [T('3–5 次', '3-5', '3〜5回'), 68, 9, '193'],
        [T('6 次以上', '6 or more', '6回以上'), 69, 3, '586'],
      ],
      T('趨勢檢定 p < 0.001。可追溯批號者 131 人，全數為 LC-3009。其餘 139 題無顯著差異。', 'Test for trend p < 0.001. Lot traceable for 131; every one LC-3009. No significant difference on the other 139 items.', '傾向検定 p < 0.001。ロットを追跡できた131人は全員LC-3009。他の139項目に有意差なし。')),
    'x.res-e': table(
      T('環境採樣結果（配對對照）', 'Environmental sampling: results (matched controls)', '環境採取の結果（対照と対比）'),
      [T('採樣點', 'Site', '採取地点'), T('檢體數', 'Samples', '検体数'), T('培養陽性', 'Culture-positive', '培養陽性')],
      [
        [T('三號艙集水井沉積物', 'Hold 3 sump sediment', '第3船倉ビルジの沈殿物'), 12, 11],
        [T('第 14 號箱內襯', 'Liner of crate 14', '14番箱の内張り'), 6, 6],
        [T('海關查驗棚地面', 'Customs shed floor', '税関検査上屋の床'), 20, 8],
        [T('未破損箱體外側（對照）', 'Outside of undamaged crates (control)', '破損のない箱の外側（対照）'), 22, 0],
        [T('一、二號艙（對照）', 'Holds 1 and 2 (control)', '第1・第2船倉（対照）'), 40, 0],
        [T('未破損岩芯內部（第 9 號箱）', 'Interior of an unbroken core (crate 9)', '破損のないコアの内部（9番箱）'), 4, 3],
      ],
      T('環境分離株與病人血液分離株（僅存之一株）基因體相符。同一採樣季之岩芯已送往 5 國 9 個機構。', 'Environmental isolates match the one surviving patient blood isolate by genome. Cores from the same field season have gone to nine institutions in five countries.', '環境由来株は、唯一残っていた患者血液由来株とゲノムが一致。同じ採取シーズンのコアは、5か国9機関に送られている。')),
    'x.res-f': table(
      T('基因體分析摘要', 'Genomic analysis: summary', 'ゲノム解析の要約'),
      [T('項目', 'Item', '項目'), T('結果', 'Finding', '結果')],
      [
        [T('基因體數', 'Genomes', 'ゲノム数'), '187'],
        [T('兩兩最大差異', 'Largest pairwise difference', '最大のペア間差異'), T('4 個位點', '4 sites', '4か所')],
        [T('引入次數', 'Introductions', '侵入回数'), T('1 次', 'One', '1回')],
        [T('共同祖先時間（95% 區間）', 'Common ancestor (95% interval)', '共通祖先の時期（95%区間）'), T('一月二十日至二十八日', '20 to 28 January', '1月20日〜28日')],
        [T('名單上最早發病日', 'Earliest onset on the line list', 'リスト上の最初の発症日'), T('三月三日', '3 March', '3月3日')],
        [T('資料庫最近序列', 'Nearest database sequence', 'データベース上の最近縁配列'), T('相似度 99.98%；二〇三〇年野外監測計畫上傳；上傳單位：星槎生技', '99.98% identity; a 2030 field surveillance record; submitter: Asterion Biosciences', '相同性99.98%。2030年の野外サーベイランス記録。登録機関：アステリオン・バイオサイエンス')],
        [T('動物檢體（1,100 件）', 'Animal specimens (1,100)', '動物検体（1,100件）'), T('全數陰性', 'All negative', 'すべて陰性')],
      ]),
    'x.res-g': table(
      T('病例對照研究：第 112 題', 'Case-control study: item 112', '症例対照研究：第112問'),
      [T('城市', 'City', '都市'), T('場所與時間', 'Venue and time', '場所と日時'), T('病例在場比例', 'Cases present', '症例の在場割合'), T('對照在場比例', 'Controls present', '対照の在場割合')],
      [
        [T('高雄', 'Kaohsiung', '高雄'), T('港邊展覽館 C 區，三月一日 17–21 時', 'Harbour exhibition hall, Zone C, 1 March, 17:00-21:00', '港の展示ホール ゾーンC、3月1日 17〜21時'), '91%', '2%'],
        [T('苫小牧', 'Tomakomai', '苫小牧'), T('渡輪大廈物產展，二月二十七日下午', 'Produce fair, ferry terminal, afternoon of 27 February', 'フェリーターミナルの物産展、2月27日午後'), '88%', '3%'],
        [T('釜山', 'Busan', '釜山'), T('國際水產博覽會第二館，三月二日上午', 'International seafood expo, Hall 2, morning of 2 March', '国際水産博覧会 第2ホール、3月2日午前'), '93%', '1%'],
      ],
      T('三地病例之職業、年齡、飲食、動物接觸均無共同點。三地分離株之基因體彼此相同，並與一株通用參考株相同。', 'Cases in the three cities share no occupation, age, food or animal contact. Isolates from all three are genomically identical with one another and with a common reference strain.', '3都市の症例に、職業・年齢・飲食・動物接触の共通点はない。3都市の分離株はゲノムが互いに同一で、広く使われる標準株とも同一である。')),
    'x.res-h': table(
      T('拆分病例定義後', 'After splitting the case definition', '症例定義を分割した後'),
      [T('項目', 'Item', '項目'), T('甲型：失憶、不咳', 'Type 1: memory loss, no cough', '1型：健忘、咳なし'), T('乙型：咳嗽、意識清楚', 'Type 2: cough, lucid', '2型：咳、意識清明')],
      [
        [T('病例數', 'Cases', '症例数'), 58, 96],
        [T('曲線形狀', 'Shape of curve', '曲線の形'), T('針狀，兩次', 'Spikes, twice', '針状、2回'), T('指數，九天翻倍', 'Exponential, doubling in nine days', '指数的、9日で倍増')],
        [T('年齡中位數', 'Median age', '年齢中央値'), 57, 29],
        [T('家戶續發率', 'Household attack rate', '家庭内発病率'), '0%', '14%'],
        [T('共同暴露', 'Shared exposure', '共通の曝露'), T('94% 食用同一加工廠之蛤蜊', '94% ate clams from one processing plant', '94%が同一加工場のハマグリを摂食'), T('無；沿通勤路線分布', 'None; follows commuting routes', 'なし。通勤経路に沿って分布')],
        [T('新型病毒核酸', 'Novel virus nucleic acid', '新規ウイルスの核酸'), T('全數未檢出', 'None detected', 'すべて不検出'), T('91% 陽性', '91% positive', '91%が陽性')],
        [T('留樣蛤蜊之海洋生物毒素', 'Marine biotoxin in retained clams', '保存ハマグリの海洋性自然毒'), T('超過管制值 12 倍', 'Twelve times the regulatory limit', '規制値の12倍'), '-'],
      ]),
  },
  debrief: {
    history: T(
      '本章為虛構，但每一種「決定性研究」都有真實的原型。一九七六年退伍軍人病：環境與旅館暴露的流行病學分析指向大樓本身，半年後才分離出病原。一九九九年紐約的西尼羅病毒：一位獸醫病理學家堅持烏鴉和人死於同一種病，改寫了診斷。二〇〇九年H1N1與二〇二〇年COVID-19：血清調查顯示感染數遠高於通報數。二〇一二年真菌性腦膜炎：病例對照研究在數日內指向單一藥廠的注射劑。一九八七年加拿大的貽貝中毒：把「腦病變」與「腸胃炎」分開看，才看到毒素。研究設計的選擇，從來不是技術問題，而是「你認為還有哪些可能」的問題。',
      'This chapter is fiction, but each "decisive study" has a real prototype. Legionnaires\' disease, 1976: the epidemiology of place and hotel exposure pointed at the building itself, half a year before the organism was isolated. West Nile virus in New York, 1999: a veterinary pathologist insisted that crows and people were dying of one thing, and rewrote the diagnosis. H1N1 in 2009 and COVID-19 in 2020: serosurveys showed infections far beyond notifications. Fungal meningitis, 2012: a case-control study pointed within days to one pharmacy\'s injections. Mussel poisoning in Canada, 1987: only when encephalopathy was looked at apart from gastroenteritis did the toxin come into view. The choice of a study design is never a technical matter. It is a matter of what you believe is still possible.',
      '本章はフィクションだが、どの「決定的研究」にも現実の原型がある。1976年の在郷軍人病では、場所とホテルでの曝露の疫学が建物そのものを指し示した。病原体が分離される半年前のことだ。1999年、ニューヨークのウエストナイルウイルスでは、一人の獣医病理学者が、カラスと人は同じもので死んでいると主張し続け、診断を書き換えた。2009年のH1N1と2020年のCOVID-19では、血清調査が、届出数をはるかに上回る感染を示した。2012年の真菌性髄膜炎では、症例対照研究が数日で一つの薬局の注射剤を指し示した。1987年のカナダのムール貝中毒では、脳症を胃腸炎から切り離して見た時に初めて、毒素が視野に入った。研究デザインの選択は、技術の問題ではない。「まだ何があり得ると考えているか」の問題である。'),
    lessons: [
      T('決定性的研究，是幾個假設對它的結果預測不同的研究。', 'A decisive study is one for whose result the hypotheses predict different things.', '決定的な研究とは、仮説ごとに結果の予測が異なる研究である。'),
      T('看資料之前，先寫下什麼結果會讓你改變想法。', 'Before seeing the data, write down what result would change your mind.', 'データを見る前に、どんな結果なら考えを改めるかを書いておく。'),
      T('陰性結果要照實報告。「與假設相容」不等於「支持假設」。', 'Report a null as a null. "Compatible with" is not "supports".', '陰性結果は陰性として報告する。「仮説と両立する」は「仮説を支持する」ではない。'),
      T('流行曲線的形狀本身就是證據：點源、增殖、持續暴露，長得不一樣。', 'The shape of an epidemic curve is itself evidence: point source, propagated and continuing exposure look different.', '流行曲線の形は、それ自体が証拠である。単一曝露、増殖型、持続曝露は、形が違う。'),
      T('單一研究需要重複；但等待重複也有代價。兩者都要明說。', 'A single study needs replication; waiting for replication has a cost too. State both.', '単一の研究には再現が要る。だが再現を待つことにも代価がある。その両方を明言する。'),
    ],
    sources: [
      'Fraser DW et al. Legionnaires\' disease: description of an epidemic of pneumonia. N Engl J Med 1977',
      'Lanciotti RS et al. Origin of the West Nile virus responsible for an outbreak of encephalitis in the northeastern United States. Science 1999',
      'Kainer MA et al. Fungal infections associated with contaminated methylprednisolone in Tennessee. N Engl J Med 2012',
      'Perl TM et al. An outbreak of toxic encephalopathy caused by eating mussels contaminated with domoic acid. N Engl J Med 1990',
      'Platt JR. Strong inference. Science 1964',
      'Nosek BA et al. The preregistration revolution. Proc Natl Acad Sci USA 2018',
    ],
    dramatized: T('所有研究、數據、機構與人物皆為虛構。本章的流行曲線與「決定性研究」隨隱藏的「真相包」而異：每一個真相中，六項研究只有一項能把假設分開。', 'Every study, figure, institution and person is invented. The epidemic curve and the decisive study in this chapter vary with the hidden truth package: in each truth only one of the six designs can part the hypotheses.', '研究、数値、機関、人物はすべて架空である。本章の流行曲線と「決定的研究」は、隠された「真相パッケージ」によって変わる。どの真相でも、仮説を分けられるのは6つの設計のうち一つだけである。'),
  },
};
