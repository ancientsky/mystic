// Philadelphia, September 1918: a health director, a Liberty Loan parade, and the comparison with St. Louis.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, doc, table, epi, timeline } from '../dsl.js';

export default {
  id: 'cf.influenza-parade-1918', kind: 'historical', structure: 'clock',
  era: { year: 1918, place: T('美國費城', 'Philadelphia, United States', 'アメリカ・フィラデルフィア'), lat: 39.9526, lon: -75.1652 },
  title: T('自由公債大遊行', 'The Liberty Loan Parade', '自由公債パレード'),
  subtitle: T('1918 年流感與一位衛生局長', 'Influenza in 1918 and one health director', '1918年のインフルエンザと、ある衛生局長'),
  teaser: T(
    '戰爭需要錢，城市需要一場盛大的遊行。海軍船塢裡，水兵正一個接一個倒下。離遊行還有十天，決定權在你手上。',
    'The war needs money and the city wants a magnificent parade. In the Navy Yard, sailors are collapsing one after another. The parade is ten days away and the decision is yours.',
    '戦争には資金が、街には華やかなパレードが必要でした。海軍工廠では水兵が次々に倒れています。パレードまで十日。決めるのはあなたです。'),
  pov: T('費城公共衛生局長', 'Director of public health for the city of Philadelphia', 'フィラデルフィア市の公衆衛生局長'),
  difficulty: 3, minutes: 13, tags: ['influenza', 'npi', 'timing', 'risk-communication', 'politics'],
  clock: { unit: 'day', budget: 10, label: T('9 月 18 日起算', 'Days since 18 September', '9月18日からの日数') },
  vars: { early: 0, candor: 0 },
  start: 'n.intro',
  nodes: {
    'n.intro': scene(T(
      '1918 年 9 月 18 日。桌上有兩封電報。一封來自波士頓：流感在水兵與市民間蔓延，肺炎患者臉色發藍。另一封來自你自己的海軍船塢：十一天前從波士頓調來三百名水兵，現在六百人住院。\n\n秘書送來第三份文件，是 9 月 28 日自由公債遊行的隊伍配置圖。',
      '18 September 1918. Two telegrams lie on your desk. One is from Boston: influenza is spreading among sailors and civilians, and the pneumonia patients are turning blue. The other is from your own Navy Yard. Eleven days ago it took in three hundred sailors from Boston. Now about six hundred men are in hospital.\n\nYour secretary brings a third paper: the order of march for the Liberty Loan parade on 28 September.',
      '1918年9月18日。机の上に電報が二通あります。一通はボストンから。インフルエンザが水兵と市民に広がり、肺炎患者の顔が青く変わっていくとのこと。もう一通は市内の海軍工廠からです。十一日前にボストンから水兵三百人を受け入れ、今では約六百人が入院しています。\n\n秘書が三つ目の書類を持ってきました。9月28日の自由公債パレードの隊列図です。'),
    go('n.curve', T('看船塢的紀錄', 'Look at the Navy Yard records', '工廠の記録を見る')), { mood: 'tension', show: ['x.telegrams'] }),
    'n.curve': scene(T(
      '海軍醫官送來每日住院數。「民間目前還沒有多少病例，」他說，「不過，局長，我的弟兄們週末都進城。」',
      'The naval surgeon sends the daily admissions. "There is not much of it among civilians yet," he says. "But my men go into town at weekends, Director."',
      '海軍の軍医が日別の入院数を届けます。「民間にはまだあまり出ていません」と軍医は言います。「ただ局長、うちの者たちは週末には街へ出ています」'),
    go('d.curve'), { show: ['x.navy'] }),
    'd.curve': deduce('single', T('看住院曲線：大約幾天增加一倍？', 'Read the admissions curve. Roughly how fast is it doubling?', '入院の曲線を見てください。およそ何日で倍になっているでしょうか。'), [
      ['d2', '約 2–3 天', 'About every 2–3 days', '約2〜3日'], ['d7', '約 7 天', 'About every 7 days', '約7日'], ['d14', '約 14 天', 'About every 14 days', '約14日'], ['flat', '沒有成長', 'It is not growing', '増えていない'],
    ], 'd2', T(
      '從 5 到 10、20、40 左右，每一步只要兩三天。依此推算，到遊行當天還有三到四次倍增。你看到的住院數，反映的又是幾天前的感染。',
      'From about 5 to 10, 20 and 40, each step takes two or three days. That leaves three or four doublings before the parade. And admissions show infections from several days ago.',
      '約5人から10人、20人、40人へ、どの段階も2〜3日です。このままならパレードまでにさらに3〜4回倍増します。しかも入院数が示しているのは、数日前の感染です。'), 'n.committee'),
    'n.committee': scene(T(
      '公債委員會主席來訪。費城的配額是兩億多美元，遊行是整個募款活動的高潮，預計有二十萬人沿著布羅德街兩側觀看。\n\n「取消遊行，」他說，「就是告訴德國人我們怕了一場感冒。」你身邊兩位醫師則低聲說：那是一堆現成的燃料。',
      'The chairman of the Loan committee calls on you. The city\'s quota runs to more than two hundred million dollars, and the parade is the centrepiece. They expect two hundred thousand people along Broad Street.\n\n"Cancel it," he says, "and you tell the Kaiser we are afraid of a cold." Two physicians at your elbow murmur that it is a ready-made mass for burning.',
      '公債委員会の委員長が訪ねてきます。市の割当額は二億ドルを超え、パレードはその山場です。ブロード・ストリートの沿道には二十万人が見込まれています。\n\n「中止すれば、風邪ごときを怖がっているとドイツに教えるようなものだ」と委員長は言います。そばの医師二人は、あれは燃えるばかりの薪の山だとささやきます。'),
    [
      pick('cancel', 'n.cancel', T('取消遊行，公開說明理由', 'Cancel the parade and say publicly why', 'パレードを中止し、理由を公に説明する'), { cost: { time: 2 }, add: { early: 2, candor: 1 } }),
      pick('modify', 'n.modify', T('折衷：不辦遊行，改為分區認購、報紙與郵寄募款', 'Compromise: no parade; sell bonds by district, newspaper and post', '折衷案。パレードはやめ、地区別・新聞・郵便で公債を売る'), { cost: { time: 4 }, add: { early: 1, candor: 1 } }),
      pick('allow', 'n.parade', T('照常舉行：目前民間病例很少', 'Let it go ahead: civilian cases are still few', '予定どおり実施する。民間の患者はまだ少ない'), { cost: { time: 10 }, hint: T('歷史上的選擇', 'The historical choice', '史実の選択') }),
      pick('delay', 'n.parade', T('等更多資料再決定', 'Wait for more data before deciding', 'もっとデータがそろうまで決定を待つ'), { cost: { time: 10 }, add: { candor: 1 }, hint: T('不決定，也是一種決定', 'Not deciding is also a decision', '決めないことも、ひとつの決定です') }),
    ], { mood: 'tension', show: ['x.committee'] }),
    'n.cancel': scene(T(
      '隔天早報的標題是「衛生局長害怕打噴嚏」。市長辦公室不接你的電話。募款委員會公開質疑你的愛國心。\n\n九月最後一個星期六，布羅德街空蕩蕩的，陽光很好，看起來愚蠢極了。',
      'The morning headline reads "Health Chief Afraid of a Sneeze". The mayor\'s office will not take your calls. The Loan committee questions your patriotism in print.\n\nOn the last Saturday of September Broad Street is empty in brilliant sunshine. It looks extremely foolish.',
      '翌朝の見出しは「衛生局長、くしゃみを恐れる」。市長室は電話に出ません。公債委員会は紙上であなたの愛国心を疑います。\n\n九月最後の土曜日、ブロード・ストリートは快晴の下でがらんとしていました。ひどく間が抜けて見えます。'),
    go('n.october', T('等十月來', 'Wait for October', '十月を待つ')), { mood: 'tension' }),
    'n.modify': scene(T(
      '談判花了四天，最後雙方都不滿意。樂隊在各街口輪流演奏，認購員挨家挨戶拜訪。群眾沒有聚成一條街，而是散在一百個街角。\n\n募款額落後，但沒有歸零。',
      'Bargaining takes four days and leaves both sides unhappy. Bands play at one corner after another and volunteers go from door to door. The crowd is no longer one street but a hundred corners.\n\nSubscriptions lag, though they do not collapse.',
      '交渉に四日かかり、双方に不満が残りました。楽隊は街角を順に回り、募集員が一軒ずつ訪ねます。群衆は一本の通りではなく、百の街角に散りました。\n\n募集額は遅れますが、途絶えはしません。'),
    go('n.october')),
    'n.parade': scene(T(
      '9 月 28 日。隊伍綿延兩英里：童子軍、水兵、軍樂隊，還有一架放在卡車上的飛機。二十萬人肩並著肩，跟著唱歌。\n\n那是很美的一個下午。三天之內，全市三十一家醫院的病床都滿了。',
      '28 September. The column stretches two miles: Boy Scouts, sailors, bands, aeroplane parts on trucks. Two hundred thousand people stand shoulder to shoulder and sing.\n\nIt is a beautiful afternoon. Within three days every bed in the city\'s thirty-one hospitals is taken.',
      '9月28日。隊列は二マイルに及びました。ボーイスカウト、水兵、軍楽隊、トラックに載せた飛行機。二十万人が肩を寄せ合い、声を合わせて歌います。\n\n美しい午後でした。三日のうちに、市内三十一の病院のベッドはすべて埋まりました。'),
    go('n.october'), { mood: 'elegy' }),
    'n.october': scene(T(
      '10 月 1 日。單日新增通報數百例，聖路易傳來消息：他們的衛生局長史塔克洛夫準備在第一批市民病例出現後幾天內就關閉學校、劇院與教堂。\n\n商會請你三思。你的助理問：「我們也要關嗎？」',
      '1 October. Hundreds of new cases are reported in a day. Word comes from St. Louis that their health commissioner, Dr Starkloff, means to close schools, theatres and churches within days of the first civilian cases.\n\nThe Chamber of Commerce asks you to think twice. Your assistant asks: "Do we close too?"',
      '10月1日。一日で数百人の新患が届け出られました。セントルイスからは、衛生局長スタークロフ医師が、市民の初発例から数日のうちに学校、劇場、教会を閉鎖する構えだと伝わります。\n\n商工会議所は再考を求めています。助手が尋ねます。「うちも閉めますか」'),
    [
      pick('now', 'n.press', T('今天就關：學校、教堂、劇院、酒吧一起', 'Close today: schools, churches, theatres and saloons together', '今日閉める。学校、教会、劇場、酒場を一斉に'), { cost: { time: 1 }, add: { early: 1 } }),
      pick('partial', 'n.press', T('先關學校，其他再看', 'Close the schools and watch the rest', '学校だけ閉め、ほかは様子を見る'), { cost: { time: 5 } }),
      pick('wait', 'n.press', T('這是普通流感，不要製造恐慌', 'This is ordinary influenza. Do not start a panic', 'これは普通のインフルエンザだ。パニックを起こすな'), { cost: { time: 7 }, add: { early: -1, candor: -1 } }),
    ], { mood: 'crisis' }),
    'n.press': scene(T(
      '記者擠滿走廊。戰時新聞自律，報紙不太願意刊登壞消息。有人把一份擬好的聲明塞給你：「疫情已達高峰，不必擔憂。」',
      'Reporters crowd the corridor. Wartime self-censorship makes the papers shy of bad news. Someone presses a prepared statement on you: "The disease has reached its crest. There is no cause for alarm."',
      '記者が廊下を埋めています。戦時の自主規制で、新聞は悪い知らせを載せたがりません。誰かが用意済みの声明を押しつけてきます。「流行は頂点に達した。心配は無用である」'),
    [
      pick('truth', 'n.collapse', T('說實話：會更糟，請待在家，並告訴大家如何求助', 'Tell the truth: it will get worse, stay home, and here is where to get help', '真実を話す。まだ悪化する、家にいてほしい、助けを求める先はここだ'), { add: { candor: 2 } }),
      pick('calm', 'n.collapse', T('照念聲明', 'Read the statement', '声明を読み上げる'), { add: { candor: -2 } }),
    ], { mood: 'tension' }),
    'n.collapse': scene(T(
      '十月中旬。四分之一的醫師和更多護理師在軍中服役。電話公司因接線生病倒，只接緊急電話。太平間原本容納三十六具遺體。\n\n一個街區的女性自發煮湯，教會的神學生去挖墓，汽車俱樂部把車借給護理師。這些人都不歸你管。',
      'Mid-October. A quarter of the doctors and more of the nurses are away in the services. So many operators are ill that the telephone company takes only urgent calls. The city morgue was built for thirty-six bodies.\n\nWomen in one block have started a soup kitchen. Seminarians are digging graves. The automobile club lends its cars to nurses. None of these people answer to you.',
      '十月半ば。医師の四分の一と、それ以上の看護師が軍務で不在です。交換手が次々倒れ、電話会社は緊急の通話しか受けません。市の遺体安置所の定員は三十六体でした。\n\nある街区では女性たちが炊き出しを始め、神学生が墓を掘り、自動車クラブが看護師に車を貸しています。誰もあなたの部下ではありません。'),
    [
      pick('coordinate', 'n.compare', T('把這些志工編成分區網絡，設一支共用電話', 'Weave the volunteers into district teams with one shared telephone line', '志願者を地区ごとの組織にまとめ、共通の電話番号を設ける'), { add: { candor: 1 } }),
      pick('hospital', 'n.compare', T('專心增加臨時醫院病床', 'Concentrate on emergency hospital beds', '臨時病院のベッド増設に集中する')),
    ], { mood: 'crisis' }),
    'n.compare': scene(T(
      '十一月。死亡人數終於下降。統計員把兩座城市擺在同一張表上。',
      'November. Deaths are falling at last. Your statistician sets two cities side by side.',
      '十一月。死者がようやく減り始めました。統計係が二つの都市を一枚の表に並べます。'),
    go('d.compare'), { mood: 'elegy', show: ['x.cities'] }),
    'd.compare': deduce('multi', T('從兩市比較，哪些推論是合理的？（可複選）', 'Which inferences from the two cities are reasonable? (Select all that apply)', '二都市の比較から妥当な推論はどれでしょうか（複数選択）。'), [
      ['peak', '較早且多管齊下的措施，與較低的高峰相關', 'Earlier, layered measures were associated with a lower peak', '早期に複数の対策を重ねたことは、低いピークと関連していた'],
      ['total', '延緩也有價值：醫院在同一時間承受的壓力較小', 'Delay has value too: hospitals carry less at any one time', '遅らせることにも価値がある。病院に同時にかかる負担が小さくなる'],
      ['relax', '措施一解除就不會再有風險', 'Once measures are lifted there is no further risk', '対策を解除すれば、もう危険はない'],
      ['only', '遊行是兩市差異的唯一原因', 'The parade is the only reason the cities differed', 'パレードが二都市の差の唯一の原因である'],
    ], ['peak', 'total'], T(
      '後人分析多座城市，得到的是相關而非鐵證，但方向一致：早、多層、維持得夠久。聖路易放鬆後，病例再度上升，於是又關了一次。遊行確實危險，但病毒早已在城裡；真正昂貴的是遊行前後那兩個星期的沉默。',
      'Later studies of many cities found association rather than proof, but the direction agrees: early, layered, long enough. When St. Louis relaxed, cases rose and it closed again. The parade was dangerous, yet the virus was already in the city. The costliest thing was two weeks of silence around it.',
      '後の多都市の分析が示したのは確証ではなく関連ですが、方向は一致しています。早く、重ねて、十分に長く、です。セントルイスも緩和後に患者が増え、再び閉鎖しました。パレードは危険でしたが、ウイルスはすでに市内にいました。最も高くついたのは、その前後二週間の沈黙でした。'), 'n.reckon'),
    'n.reckon': scene(T(
      '停戰的消息傳來，人群又湧上布羅德街。你站在窗邊，看著他們擁抱。',
      'News of the Armistice brings the crowds back to Broad Street. You stand at the window and watch them embrace.',
      '休戦の知らせに、人々が再びブロード・ストリートへあふれ出します。あなたは窓辺に立ち、抱き合う人々を眺めています。'),
    [
      pick('a', 'e.flat', T('打開統計冊', 'Open the ledger', '統計簿を開く'), { requires: [gte('early', 2), gte('candor', 2)] }),
      pick('b', 'e.unthanked', T('打開統計冊', 'Open the ledger', '統計簿を開く'), { requires: [gte('early', 2), lt('candor', 2)] }),
      pick('c', 'e.late', T('打開統計冊', 'Open the ledger', '統計簿を開く'), { requires: [lt('early', 2), gte('candor', 0)] }),
      pick('d', 'e.silence', T('打開統計冊', 'Open the ledger', '統計簿を開く'), { requires: [lt('early', 2), lt('candor', 0)] }),
    ], { mood: 'elegy' }),
    'e.flat': ending('e.flat', 'bittersweet', T('壓低的曲線', 'The Flattened Curve', '低く抑えた曲線'), T(
      '數千人仍然死了。你壓低了高峰，醫院沒有崩潰，電話始終有人接。有位母親寫信來，說你讓她的兒子錯過一生難得的遊行。她的兒子十九歲，活著。你把信留在抽屜裡。',
      'Thousands have died all the same. But the peak was held down, the hospitals did not break, and there was always someone to answer the telephone. A mother writes that you cost her boy the parade of a lifetime. The boy is nineteen and alive. You keep the letter in your drawer.',
      'それでも数千人が亡くなりました。しかしピークは抑えられ、病院は崩壊せず、電話には必ず誰かが出ました。ある母親から、息子が一生に一度のパレードを見逃したと抗議の手紙が届きます。息子は十九歳。生きています。あなたはその手紙を引き出しにしまいました。'), [fx('trust', 4), fx('npiSpeed', 4)]),
    'e.unthanked': ending('e.unthanked', 'pyrrhic', T('正確，而且孤獨', 'Right, and Alone', '正しく、そして孤独に'), T(
      '數字證明你關得早。可是你沒告訴市民為什麼，只給了命令。店家記得的是損失，不是避免了什麼。第三波來時，市議會先問的不是疫情，是誰批准你這麼做。',
      'The figures say you closed early. But you gave the city orders and not reasons. The shopkeepers remember what they lost, not what was avoided. When the next wave comes, the council does not ask about influenza. It asks who authorised you.',
      '数字は、早く閉鎖したことを示しています。しかしあなたが市民に与えたのは命令で、理由ではありませんでした。店主たちが覚えているのは損失であって、避けられた被害ではありません。次の波が来たとき、市議会がまず問うたのは流行ではなく、誰の許可でやったのかということでした。'), [fx('npiSpeed', 3), fx('trust', -3)]),
    'e.late': ending('e.late', 'grim', T('六個星期', 'Six Weeks', '六週間'), T(
      '六週內超過一萬二千名費城人死亡，單日最高七百多人。你後來承認了錯誤，並把每一個分區的紀錄保存下來。九十年後，研究者會用你的表格證明：早幾天，差很多。',
      'More than twelve thousand Philadelphians die in six weeks, over seven hundred on the worst day. You admit the mistake and preserve the record of every district. Ninety years later researchers will use your tables to show how much a few days matter.',
      '六週間で一万二千人を超える市民が亡くなり、最悪の日には七百人以上に達しました。あなたは過ちを認め、全地区の記録を残します。九十年後、研究者たちはその表を使い、数日の早さがどれほど違いを生むかを示すことになります。'), [fx('npiSpeed', -2), fx('trust', -1)]),
    'e.silence': ending('e.silence', 'catastrophic', T('「不必擔憂」', '"No Cause for Alarm"', '「心配は無用」'), T(
      '報紙每天寫著高峰已過，窗外每天有平板車經過，趕車的人喊著把死者帶出來。市民很快學會了一件事：官方說的，反過來聽就對了。鄰居不敢互相敲門，有孩子餓死在父母的遺體旁邊。\n\n病毒帶走了生命。沉默帶走的，是人們彼此照顧的能力。',
      'Every day the papers say the crest has passed, and every day flat carts go by the window while the drivers call for the dead to be brought out. People learn to believe the opposite of whatever the city says. Neighbours are afraid to knock. Children starve beside their parents\' bodies.\n\nThe virus took lives. The silence took people\'s ability to look after one another.',
      '新聞は毎日、頂点は過ぎたと書きます。窓の外では毎日、死者を出してくださいと呼びかけながら荷馬車が通ります。市民は、当局の言葉は逆に取ればよいと覚えました。隣人は戸をたたくことを恐れ、両親の亡骸のそばで子どもが飢え死にしました。\n\nウイルスは命を奪いました。沈黙が奪ったのは、人々が支え合う力でした。'), [fx('trust', -8), fx('infodemic', 5)]),
    'e.timeout': ending('e.timeout', 'catastrophic', T('等到確定的那一天', 'The Day It Became Certain', '確かになった日'), T(
      '你要的證據後來都有了：病房的數字、軍營的報告、鄰市的來信。它們在十月第一週全部到齊，而那時每天已有數百人死去。\n\n流行曲線不等證據成熟。在倍增時間以天計的時候，等待本身就是一個決定——只是沒有人需要簽名的那一種。',
      'The evidence you wanted all arrived in the end: the ward counts, the camp reports, the letters from the next city. It was complete in the first week of October, by which time hundreds were dying every day.\n\nAn epidemic curve does not wait for evidence to mature. When the doubling time is counted in days, waiting is itself a decision — only the kind that nobody has to sign.',
      '求めていた証拠は、やがてすべて揃いました。病棟の数字、軍営の報告、隣市からの手紙。それらが揃ったのは十月の第一週で、そのときすでに毎日数百人が亡くなっていました。\n\n流行曲線は証拠が熟すのを待ちません。倍加時間が日の単位であるとき、待つこと自体が一つの決定です。ただし、誰も署名しなくてよい種類の決定です。'), [fx('npiSpeed', -3), fx('trust', -2)]),
  },
  exhibits: {
    'x.telegrams': doc(T('電報兩封', 'Two telegrams', '電報二通'), T(
      '波士頓：流感流行。水兵與市民皆受影響。許多青壯年罹病。肺炎病程迅速，患者發紺。建議避免集會。\n\n費城海軍船塢：9 月 7 日收波士頓調派人員 300 名。現住院約 600 名，院區滿床，部分轉送民間醫院。已有死亡。',
      'BOSTON: Influenza epidemic. Navy and civilians affected. Many vigorous young adults. Pneumonia rapid, patients cyanotic. Advise against gatherings.\n\nPHILADELPHIA NAVY YARD: Received 300 men from Boston 7 September. About 600 now in hospital. Wards full, some moved to civilian hospitals. Deaths have occurred.',
      'ボストン発：インフルエンザ流行。海軍・市民ともに罹患。壮健な若年成人に多数。肺炎の進行は急で、チアノーゼを呈する。集会は避けられたい。\n\nフィラデルフィア海軍工廠発：9月7日、ボストンより300名受け入れ。現在約600名入院。満床のため一部を民間病院へ移送。死亡例あり。')),
    'x.navy': epi(T('船塢每日新住院數（重建示意）', 'Navy Yard daily admissions (illustrative reconstruction)', '工廠の日別新規入院（再構成・模式）'), 'day', '1918-09-09', [2, 3, 5, 7, 10, 14, 20, 29, 41, 58], [[0, T('波士頓人員抵達後第 2 天', 'Two days after the Boston draft arrived', 'ボストンからの到着後2日')]]),
    'x.committee': table(T('你桌上的取捨', 'What is on the scales', '天秤にかかるもの'), [T('選項', 'Option', '選択肢'), T('立刻看得見的代價', 'Visible cost now', 'すぐ見える代償'), T('看不見的代價', 'Cost you cannot see yet', 'まだ見えない代償')], [
      [T('取消', 'Cancel', '中止'), T('募款、名聲、政治支持', 'Bond sales, reputation, political backing', '募集額、評判、政治的支持'), T('若疫情不來，你會成為笑柄', 'If nothing happens you will be a joke', '流行が来なければ笑い者になる')],
      [T('照辦', 'Proceed', '実施'), T('無', 'None', 'なし'), T('數天後的醫院', 'The hospitals, a few days later', '数日後の病院')],
    ]),
    'x.cities': table(T('兩座城市，1918 年秋', 'Two cities, autumn 1918', '二つの都市、1918年秋'),
      [T('項目', 'Measure', '項目'), T('費城', 'Philadelphia', 'フィラデルフィア'), T('聖路易', 'St. Louis', 'セントルイス')], [
        [T('首批市民病例', 'First civilian cases', '市民の初発例'), T('9 月 17 日前後', 'about 17 September', '9月17日頃'), T('10 月 5 日', '5 October', '10月5日')],
        [T('大規模關閉', 'Broad closures', '広範な閉鎖'), T('10 月 3 日', '3 October', '10月3日'), T('10 月 7 日', '7 October', '10月7日')],
        [T('間隔', 'Interval', '間隔'), T('約 16 天', 'about 16 days', '約16日'), T('約 2 天', 'about 2 days', '約2日')],
        [T('單週超額死亡高峰（每 10 萬人）', 'Peak weekly excess deaths per 100,000', '週間超過死亡のピーク（10万人対）'), 257, 31],
        [T('累計超額死亡（每 10 萬人，至 12 月下旬）', 'Cumulative excess deaths per 100,000 to late December', '累積超過死亡（10万人対、12月下旬まで）'), 719, 347],
      ], T('死亡率引自 Hatchett 等人 2007 年的分析。', 'Rates from Hatchett et al., 2007.', '死亡率はHatchettら（2007年）の分析による。')),
  },
  debrief: {
    history: T(
      '1918 年 9 月 28 日，費城在流感已於海軍船塢蔓延、並有醫師示警的情況下，舉行約二十萬人觀看的自由公債遊行。10 月 3 日全市關閉學校、教堂與娛樂場所。10 月 10 日單日死亡 759 人，六週內死亡超過 1.2 萬人。聖路易在首批市民病例約兩天後採取多項措施，單週超額死亡高峰約為費城的八分之一；放鬆後疫情回升，再度關閉。全球死亡估計差異很大，常見範圍為 1,700 萬至 5,000 萬，甚至更高。',
      'On 28 September 1918, with influenza spreading in the Navy Yard and physicians warning against it, Philadelphia held a Liberty Loan parade watched by some 200,000 people. Schools, churches and places of amusement closed on 3 October. On 10 October 759 people died; more than 12,000 died within six weeks. St. Louis layered measures about two days after its first civilian cases, and its peak weekly excess death rate was about one-eighth of Philadelphia\'s. It relaxed, saw a resurgence and closed again. Estimates of global deaths vary widely, commonly from 17 to 50 million or more.',
      '1918年9月28日、海軍工廠で流行が広がり医師らが警告するなか、フィラデルフィアでは約20万人が見守る自由公債パレードが行われました。10月3日に学校、教会、娯楽施設が閉鎖されます。10月10日には一日で759人が死亡し、六週間の死者は1万2千人を超えました。セントルイスは市民の初発例から約2日で複数の対策を重ね、週間超過死亡のピークはフィラデルフィアの約八分の一でしたが、緩和後に再燃し再び閉鎖しました。世界の死者数の推計は幅が大きく、1,700万〜5,000万人、あるいはそれ以上とされます。'),
    lessons: [
      T('在指數成長面前，「再等幾天看資料」本身就是代價高昂的選擇。', 'Against exponential growth, "a few more days of data" is an expensive choice.', '指数関数的な増加の前では、「あと数日データを待つ」こと自体が高くつく選択です。'),
      T('非藥物介入的效果取決於時機、層次與持續時間，並需要正當程序與清楚說明。', 'NPIs depend on timing, layering and duration, and on due process and clear explanation.', '非薬物的介入の効果は、時期、重層性、期間に左右され、正当な手続きと明確な説明を必要とします。'),
      T('風險溝通的第一原則是誠實。虛假的安撫會耗盡下一次警告的可信度。', 'The first rule of risk communication is honesty. False reassurance spends the credibility of the next warning.', 'リスクコミュニケーションの第一原則は誠実さです。偽りの安心は、次の警告の信頼性を使い果たします。'),
    ],
    sources: ['Hatchett RJ, Mecher CE, Lipsitch M. PNAS , 2007', 'Markel H et al. JAMA , 2007', 'Influenza Encyclopedia, University of Michigan: Philadelphia; St. Louis', 'Barry JM. The Great Influenza, 2004', 'Spreeuwenberg P et al. Am J Epidemiol , 2018 (global mortality)'],
    dramatized: T(
      '船塢的每日住院曲線是依已知敘述重建的示意資料，不是檔案數字。取消遊行與改辦分區募款是虛構的分歧。對話與報紙標題為創作；電報為綜合改寫。',
      'The daily Navy Yard curve is an illustrative reconstruction, not archival data. Cancelling the parade and the district campaign are fictional branches. Dialogue and headlines are invented; the telegrams are composites.',
      '工廠の日別入院曲線は記述に基づく模式的な再構成で、史料の数値ではありません。パレードの中止と地区別募集は架空の分岐です。会話と新聞の見出しは創作、電報は複数の資料をまとめたものです。'),
  },
};
