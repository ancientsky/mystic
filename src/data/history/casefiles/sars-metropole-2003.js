// Hong Kong, February-April 2003: one hotel floor, one housing block, and a disease that flew.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, doc, table, epi, links, map } from '../dsl.js';

export default {
  id: 'cf.sars-metropole-2003', kind: 'historical', structure: 'retrospective',
  era: { year: 2003, place: T('香港', 'Hong Kong', '香港'), lat: 22.3193, lon: 114.1694 },
  title: T('九樓', 'The Ninth Floor', '九階'),
  subtitle: T('2003 年 SARS 的超級傳播與全球播種', 'Super-spreading and global seeding in SARS, 2003', '2003年SARSのスーパースプレッディングと世界への拡散'),
  teaser: T(
    '一位教授在飯店九樓住了一晚。十天內，七個國家與地區同時出現同一種肺炎。你要在旅客名單過期之前，弄清楚那一晚發生了什麼。',
    'A professor spends one night on the ninth floor of a hotel. Within ten days the same pneumonia appears in seven places at once. You have until the guest list goes cold to work out what happened that night.',
    'ある教授がホテルの九階で一晩を過ごしました。十日のうちに、同じ肺炎が七つの国・地域で同時に現れます。宿泊者名簿が古くなる前に、その夜何が起きたのかを突き止めなければなりません。'),
  pov: T('香港衛生署疫調人員，與 WHO 團隊合作', 'An investigator with the Hong Kong health authority, working alongside a WHO team', '香港衛生当局の調査員。WHOチームと協働する'),
  difficulty: 4, minutes: 14, tags: ['sars', 'coronavirus', 'super-spreading', 'hotel', 'aviation', 'environment'],
  vars: { speed: 0, candor: 0 },
  start: 'n.alert',
  nodes: {
    'n.alert': scene(T(
      '2003 年 3 月中。河內一位醫師通報了一種不尋常的肺炎，隨後他自己也病倒了。新加坡、多倫多、台北、河內、香港同時出現病例。\n\n這些病人彼此不認識。唯一的共通點，是 2 月下旬都在香港同一家飯店住過。',
      'Mid-March 2003. A physician in Hanoi reported an unusual pneumonia and then fell ill himself. Cases appear at once in Singapore, Toronto, Taipei, Hanoi and Hong Kong.\n\nThe patients do not know one another. The one thing they share is a stay in late February at the same Hong Kong hotel.',
      '2003年3月中旬。ハノイの医師が異常な肺炎を報告し、その後自身も倒れました。シンガポール、トロント、台北、ハノイ、香港で同時に患者が現れます。\n\n患者同士に面識はありません。共通点はただ一つ、2月下旬に香港の同じホテルに泊まっていたことでした。'),
    go('d.first', T('先確認一件事', 'First, settle one thing', 'まず一つ確かめる')), { mood: 'crisis', show: ['x.guests'] }),
    'd.first': deduce('single', T('在飯店名單的所有欄位中，最該先確定的是什麼？', 'Of all the fields on the guest list, which matters most first?', '宿泊者名簿の項目のうち、最初に確かめるべきものはどれでしょうか。'), [
      ['nation', '國籍', 'Nationality', '国籍'],
      ['floor', '房號與樓層，以及入住日期區間', 'Room number and floor, and the dates of stay', '部屋番号と階、そして滞在期間'],
      ['price', '房價等級', 'Room rate', '室料の区分'],
    ], 'floor', T(
      '空間與時間能把一群陌生人變成一次事件。把房號排好，圖形立刻跳出來：十幾位後來發病的人，全都在同一層樓，而且都在 2 月 21 日前後。',
      'Space and time turn a set of strangers into an event. Sort by room and the pattern leaps out: more than a dozen people who later fell ill were all on one floor, and all there around 21 February.',
      '空間と時間は、見知らぬ人の集まりを一つの出来事に変えます。部屋番号で並べ替えると、形がすぐ浮かび上がりました。後に発病した十数人は、全員が同じ階におり、しかも2月21日前後に滞在していたのです。'), 'n.floor'),
    'n.floor': scene(T(
      '九樓。走廊、電梯口、幾個房間。指標個案是一位從廣東來的六十四歲醫師，他在家鄉照顧過非典型肺炎病人，抵達當天已經發燒。他只住了一晚，隔天就住進醫院。\n\n飯店員工說，他曾在走廊上咳得很厲害。',
      'The ninth floor. A corridor, a lift lobby, a handful of rooms. The index patient is a doctor of sixty-four from Guangdong who had cared for atypical pneumonia patients at home. He had a fever when he arrived, stayed one night and was admitted to hospital the next day.\n\nStaff recall that he coughed badly in the corridor.',
      '九階。廊下、エレベーターホール、いくつかの客室。指標症例は広東省から来た六十四歳の医師で、地元で非定型肺炎の患者を診ていました。到着時にはすでに発熱しており、一泊して翌日入院しています。\n\n従業員は、彼が廊下でひどく咳き込んでいたと話します。'),
    [
      pick('env', 'n.env', T('在走廊、地毯、電梯按鈕採環境檢體', 'Take environmental samples from the corridor, carpet and lift buttons', '廊下、カーペット、エレベーターのボタンから環境検体を採る'), { add: { speed: 1 } }),
      pick('guests', 'n.flights', T('立刻找出同期所有住客，不論是否發病', 'Find every guest from those dates, sick or not', '発病の有無を問わず、同時期の宿泊者をすべて洗い出す'), { add: { speed: 2 } }),
    ], { mood: 'tension' }),
    'n.env': scene(T(
      '幾週後，地毯與電梯口的樣本驗出病毒核酸。這證明病人曾在那裡，不能證明傳播是怎麼發生的。你還是得去找人。',
      'Weeks later the carpet and lift lobby yield viral nucleic acid. That proves a patient was there; it does not show how transmission happened. You still have to find the people.',
      '数週間後、カーペットとエレベーターホールからウイルス核酸が検出されました。患者がそこにいた証拠にはなりますが、どう伝播したかは示しません。やはり人を探さねばなりません。'),
    go('n.flights')),
    'n.flights': scene(T(
      '同期住客來自十幾個國家。有人已經回國，有人正在轉機。你需要航班座位表、入境資料和各國的聯絡窗口，而這些都不在你手上。\n\n飯店不願提供完整名單，擔心倒閉。',
      'The guests came from more than a dozen countries. Some have flown home; some are in transit. You need seat maps, immigration records and a contact in each country, and none of these is yours to command.\n\nThe hotel is reluctant to hand over the full list. It fears closure.',
      '同時期の宿泊者は十数か国から来ていました。すでに帰国した人も、乗り継ぎ中の人もいます。座席表、入国記録、各国の連絡窓口が必要ですが、どれもあなたの手元にはありません。\n\nホテルは廃業を恐れ、名簿全体の提出をためらっています。'),
    [
      pick('share', 'n.wards', T('立即把資料與 WHO 全球警報網分享，不等完整', 'Share with the WHO global alert network at once, without waiting for completeness', '完全を待たず、直ちにWHOの世界警戒網と情報を共有する'), { add: { speed: 2, candor: 2 } }),
      pick('verify', 'n.wards', T('先內部查證再對外，以免誤傷飯店名譽', 'Verify internally first, to protect the hotel from an unjust blow', 'ホテルの名誉を損なわぬよう、まず内部で確認する'), { add: { candor: -1 } }),
    ], { mood: 'crisis', show: ['x.seeds'] }),
    'n.wards': scene(T(
      '同一時間，香港的醫院開始倒下。某間醫院的內科病房一天通報十幾位醫護發燒。一位病人曾接受噴霧治療，那間病房後來感染了數十人。\n\n醫護人員問你：這病到底怎麼傳？你還不能肯定。',
      'At the same time the hospitals begin to fall. One medical ward reports a dozen febrile staff in a day. A patient there had received nebuliser treatment; dozens in that ward were infected.\n\nThe staff ask you how it spreads. You cannot yet say for certain.',
      '同じ頃、香港の病院が次々に倒れていきます。ある内科病棟では一日に十数人の職員が発熱を届け出ました。その病棟ではネブライザー治療を受けた患者がおり、数十人が感染しています。\n\n職員に、どうやってうつるのかと問われます。まだ断定はできません。'),
    go('d.ssi'), { mood: 'crisis' }),
    'd.ssi': deduce('multi', T('少數病人傳給很多人，多數病人幾乎沒傳。哪些因素可能造成這種差異？（可複選）', 'A few patients infect many; most infect almost nobody. What can produce that? (Select all that apply)', 'ごく一部の患者が多数に感染させ、大半はほとんど感染させません。この差を生みうる要因はどれでしょうか（複数選択）。'), [
      ['viral', '病毒量在發病第二週達高峰，病人此時多已在醫院', 'Viral load peaks in the second week, when patients are usually already in hospital', 'ウイルス量は発病第2週にピークとなり、その頃患者は多く入院している'],
      ['proc', '產生飛沫微粒的醫療處置', 'Procedures that generate aerosols', 'エアロゾルを発生させる医療処置'],
      ['env', '通風不良與擁擠環境', 'Poor ventilation and crowding', '換気の悪さと過密'],
      ['moral', '病人不守規矩', 'Patients who misbehave', '患者が規則を守らないこと'],
    ], ['viral', 'proc', 'env'], T(
      'SARS 的傳播高度不均：少數事件造成大部分感染。這帶來一個殘酷的好消息，也是它最終被壓制的原因：如果能早期辨識、隔離、保護醫護，鏈就會斷。另外，病毒量在發病後才升高，這讓發燒篩檢與症狀監測真的有用；COVID-19 的情況就不同了。',
      'SARS spread very unevenly: a few events produced most infections. That carries a cruel kind of good news, and it is why SARS was finally stopped. Identify early, isolate, protect staff, and the chains break. Because viral load rose after symptoms began, fever screening and symptom surveillance genuinely worked. With COVID-19 that would no longer hold.',
      'SARSの伝播は非常に偏っており、少数の事象が感染の大半を生みました。そこには残酷な形の朗報があり、最終的に抑え込めた理由でもあります。早期に見つけ、隔離し、医療者を守れば、鎖は切れるのです。ウイルス量が発病後に上昇するため、発熱スクリーニングや症候サーベイランスが実際に機能しました。COVID-19ではそうはいきませんでした。'), 'n.amoy'),
    'n.amoy': scene(T(
      '3 月下旬，一座高密度住宅社區在兩週內出現三百多例，集中在同一座大樓的垂直方向：許多病例住在同一排、不同樓層。\n\n這不是一般的飛沫傳播形態。有人說是老鼠，有人說是空氣，有人說是管道。',
      'Late March. In a dense housing estate more than three hundred cases appear within two weeks, concentrated vertically in one block: many of them in the same column of flats on different floors.\n\nThis is not an ordinary droplet pattern. Some say rats, some say air, some say the pipes.',
      '3月下旬、高密度の住宅団地で二週間に三百人を超える患者が発生します。それも一棟の中で垂直方向に集中し、多くは同じ並びの別の階の住戸でした。\n\n通常の飛沫感染の形ではありません。ネズミだという人も、空気だという人も、配管だという人もいます。'),
    [
      pick('engineer', 'n.plumb', T('找建築與環境工程師一起進場勘查', 'Bring building and environmental engineers into the investigation', '建築・環境の技術者とともに現地を調べる'), { add: { speed: 1 } }),
      pick('epi', 'n.plumb', T('只用流病方法：逐戶問卷與空間分析', 'Stay with epidemiology: household questionnaires and spatial analysis', '疫学的手法に徹する。戸別調査と空間分析を行う')),
    ], { mood: 'crisis', show: ['x.amoy'] }),
    'n.plumb': scene(T(
      '勘查發現：許多浴室的地漏存水彎已經乾涸，排氣扇運轉時把浴室抽成負壓，污水立管裡的含病毒氣溶膠被吸進屋內，再經由天井擴散到上下樓層。\n\n一個失去水封的 U 形管，讓三百多人染病。',
      'The survey finds that many bathroom floor drains have dried out. When the extractor fan runs it draws the bathroom into negative pressure, pulling virus-bearing aerosols from the soil stack back into the flat; the light well carries them to floors above and below.\n\nA U-bend that lost its water seal infected more than three hundred people.',
      '調査の結果、多くの浴室の床排水口で封水が干上がっていました。換気扇を回すと浴室が陰圧になり、汚水立管からウイルスを含むエアロゾルを室内へ引き込みます。それがライトウェルを通じて上下階へ広がったのです。\n\n封水を失った一つのU字管が、三百人以上を感染させました。'),
    go('d.lesson'), { mood: 'tension' }),
    'd.lesson': deduce('single', T('從這起事件該得到的主要結論是什麼？', 'What is the main conclusion to draw from this event?', 'この事例から導くべき主な結論はどれでしょうか。'), [
      ['always', 'SARS 一向經空氣遠距傳播', 'SARS always spreads through the air over long distances', 'SARSは常に空気を介して遠くまで伝播する'],
      ['context', '在特定環境條件下可發生遠距氣溶膠傳播，建築與通風是公衛問題', 'Under particular conditions aerosols can travel; buildings and ventilation are a public health matter', '特定の条件下ではエアロゾルが遠くまで達しうる。建物と換気は公衆衛生の問題である'],
      ['rare', '這是無法解釋的異常，不必列入考量', 'An unexplained anomaly, not worth considering', '説明のつかない例外であり、考慮に値しない'],
    ], 'context', T(
      '這起事件讓「建築物是傳染病的一部分」進入公衛主流。此後，醫院負壓病房、通風換氣率與汙水管線設計，成為防疫計畫的常規項目。',
      'This event brought buildings into mainstream public health. Negative-pressure rooms, air change rates and the design of drainage became routine items in preparedness plans.',
      'この事例によって、建物が感染症対策の一部であるという認識が公衆衛生の主流になりました。陰圧室、換気回数、排水設備の設計は、以後、備えの計画における定番の項目となります。'), 'n.decision'),
    'n.decision': scene(T(
      '要不要公布這座社區的名字、全棟隔離、公開飯店樓層？每一個決定都會傷害一群人，也可能救另一群人。\n\n上級希望你「先不要引起恐慌」。',
      'Do you name the estate, isolate the whole block, publish the hotel floor? Each decision harms some people and may save others.\n\nYour superiors would rather you did not cause alarm.',
      '団地名を公表するか、棟全体を隔離するか、ホテルの階を明らかにするか。どの判断も誰かを傷つけ、誰かを救いうるものです。\n\n上層部は「まず混乱を招かないように」と言っています。'),
    [
      pick('open', 'n.who', T('公開：說明地點、風險、依據與配套安置', 'Be open: give the place, the risk, the evidence and the support arrangements', '公表する。場所、リスク、根拠、そして受け入れ態勢を示す'), { add: { candor: 2 } }),
      pick('partial', 'n.who', T('只通知相關住戶，不對外公布地點', 'Tell the residents concerned and keep the location from the public', '該当住民だけに知らせ、場所は公表しない')),
      pick('hide', 'e.spread', T('延後公布，等疫情清楚一點', 'Delay, until the picture is clearer', '状況がはっきりするまで公表を遅らせる'), { add: { candor: -2 } }),
    ], { mood: 'tension' }),
    'n.who': scene(T(
      '3 月 12 日，WHO 發出全球警報；3 月 15 日，首次為一種新疾病發布旅遊建議。十一國的實驗室透過每日電話會議共用序列與抗體結果，不爭先發表。\n\n4 月中旬，病原確認為一種新的冠狀病毒。這是人類史上從發現新疾病到確認病原最快的一次。',
      'On 12 March WHO issued a global alert; on 15 March, for the first time, travel advice for a new disease. Laboratories in eleven countries shared sequences and serology on a daily telephone conference instead of racing to publish.\n\nIn mid-April the agent is confirmed as a new coronavirus: the fastest identification of a new disease agent in history to that point.',
      '3月12日、WHOは世界への警報を発し、15日には新しい疾患として初めて渡航に関する勧告を出しました。11か国の研究室は毎日の電話会議で配列や血清の結果を共有し、発表を競いませんでした。\n\n4月中旬、病原体は新種のコロナウイルスと確認されます。新しい疾患の病原体同定としては、当時史上最速でした。'),
    [
      pick('a', 'e.contained', T('繼續追下去', 'Keep going', '追跡を続ける'), { requires: [gte('speed', 3), gte('candor', 1)] }),
      pick('b', 'e.cost', T('繼續追下去', 'Keep going', '追跡を続ける'), { requires: [lt('speed', 3)] }),
      pick('c', 'e.cost', T('繼續追下去', 'Keep going', '追跡を続ける'), { requires: [gte('speed', 3), lt('candor', 1)] }),
    ], { mood: 'hope', show: ['x.curve'] }),
    'e.contained': ending('e.contained', 'bittersweet', T('最後一條鏈', 'The Last Chain', '最後の鎖'), T(
      '7 月 5 日，WHO 宣布人際傳播鏈已被切斷。全球 8,096 例、774 死，其中五分之一是醫護人員。沒有疫苗，沒有特效藥；靠的是找出病人、隔離、追蹤接觸者、保護醫護、誠實公布。\n\n一位護理長把那層樓的平面圖收進檔案夾。她說，下一次要在發現第一例的那一天就拿出來。',
      'On 5 July WHO declared the chains of human transmission broken. In all, 8,096 cases and 774 deaths; one in five of the sick were health workers. There was no vaccine and no specific drug. What worked was finding cases, isolating them, tracing contacts, protecting staff and telling the truth.\n\nA ward sister files the floor plan. Next time, she says, it comes out on the first day.',
      '7月5日、WHOはヒトからヒトへの伝播鎖が断たれたと宣言しました。世界で8,096例、774人が死亡し、患者の五人に一人が医療従事者でした。ワクチンも特効薬もありません。効いたのは、患者を見つけ、隔離し、接触者を追い、医療者を守り、正直に伝えることでした。\n\n看護師長はあの階の見取り図をファイルにしまいます。次は、最初の一例が出た日に取り出すのだと言って。'), [fx('trust', 5), fx('contactTracing', 4)]),
    'e.cost': ending('e.cost', 'pyrrhic', T('慢了十天', 'Ten Days Late', '十日の遅れ'), T(
      '疫情最終仍被壓制，但代價寫在醫院的名牌上：你認識的人裡有三位沒有回來。多等的那十天，讓三架班機、兩家醫院和一個家族完成了傳播。\n\n事後報告會用「不可避免」這個詞。坐在會議室裡的你知道，那十天不是不可避免的。',
      'It is contained in the end, but the cost is written on hospital name badges. Three people you knew did not come back. The ten days you waited were enough for three flights, two hospitals and one family.\n\nThe review will use the word unavoidable. Sitting in that room, you know the ten days were not.',
      '流行は最終的に抑え込まれましたが、その代償は病院の名札に刻まれました。あなたの知る三人が戻りませんでした。待った十日間は、三便の航空機と二つの病院、そして一つの家族が伝播を完了するのに十分でした。\n\n事後の報告書は「避けられなかった」と書くでしょう。あの部屋に座るあなたは、あの十日間は避けられたと知っています。'), [fx('internationalAlertDays', 10), fx('hcwInfections', 3)]),
    'e.spread': ending('e.spread', 'grim', T('沉默的代價', 'What Silence Buys', '沈黙が買うもの'), T(
      '延後公布換來三天的平靜，和一個再也無法收回的印象：政府會隱瞞。後來每一次呼籲就醫、每一次要求配合疫調，都要先跨過這個印象。\n\n疫情結束後，一位記者問你：如果當時說了，會怎麼樣？你答不上來，因為沒有人能知道沒發生的事。',
      'The delay buys three quiet days and one impression that cannot be withdrawn: the authorities conceal. Every later appeal to come forward, every request to cooperate with tracing, must first cross that impression.\n\nAfterwards a reporter asks what would have happened if you had spoken. You have no answer. Nobody can know what did not happen.',
      '公表の先送りは、三日間の静けさと、取り消せない印象を一つ残しました。当局は隠す、という印象です。その後の受診の呼びかけも、疫学調査への協力依頼も、まずこの印象を越えねばなりません。\n\n流行が終わったあと、ある記者に問われます。あのとき公表していたらどうなっていたか。答えられません。起きなかったことは、誰にも分からないのです。'), [fx('trust', -6), fx('infodemic', 4)]),
  },
  exhibits: {
    'x.guests': table(T('飯店同期住客（重建示意）', 'Guests in the same period (illustrative reconstruction)', '同時期の宿泊者（模式的再構成）'),
      [T('編號', 'No.', '番号'), T('樓層', 'Floor', '階'), T('入住', 'Nights', '宿泊'), T('後續', 'What followed', 'その後')], [
        ['A', 9, T('2/21', '21 Feb', '2月21日'), T('指標個案，隔日住院', 'Index case, admitted next day', '指標症例、翌日入院')],
        ['B', 9, T('2/20–2/22', '20–22 Feb', '2月20〜22日'), T('返國後發病，引發當地院內群聚', 'Fell ill at home, started a hospital cluster', '帰国後に発病、現地で院内クラスター')],
        ['C', 9, T('2/21–2/23', '21–23 Feb', '2月21〜23日'), T('返國後發病', 'Fell ill at home', '帰国後に発病')],
        ['D', 9, T('2/21', '21 Feb', '2月21日'), T('發病，入住本地醫院', 'Fell ill, admitted locally', '発病、現地の病院に入院')],
        ['E', 11, T('2/21–2/24', '21–24 Feb', '2月21〜24日'), T('未發病', 'Did not fall ill', '発病せず')],
        ['F', 5, T('2/20–2/23', '20–23 Feb', '2月20〜23日'), T('未發病', 'Did not fall ill', '発病せず')]]),
    'x.seeds': links(T('一個樓層，數個國家', 'One floor, several countries', '一つの階、複数の国'), [
      ['hk', 'place', T('香港飯店九樓', 'Ninth floor, Hong Kong hotel', '香港のホテル九階')], ['hosp', 'place', T('香港醫院群聚', 'Hong Kong hospital cluster', '香港の院内クラスター')],
      ['vn', 'place', T('河內', 'Hanoi', 'ハノイ')], ['sg', 'place', T('新加坡', 'Singapore', 'シンガポール')], ['ca', 'place', T('多倫多', 'Toronto', 'トロント')], ['tw', 'place', T('台北', 'Taipei', '台北')]],
    [['hk', 'hosp'], ['hk', 'vn'], ['hk', 'sg'], ['hk', 'ca'], ['hk', 'tw']]),
    'x.amoy': map(T('住宅社區病例的垂直分布（示意）', 'Vertical distribution of cases in the estate (schematic)', '団地における症例の垂直分布（模式）'), [22.286, 114.214], 1.5, [
      [22.2862, 114.2141, 'source', T('污水立管與天井', 'Soil stack and light well', '汚水立管とライトウェル')],
      [22.2864, 114.2143, 'case', T('同一立面中段樓層', 'Middle floors of one face', '同じ面の中層階'), 110],
      [22.2860, 114.2139, 'case', T('同一立面高樓層', 'Upper floors of the same face', '同じ面の高層階'), 70],
      [22.2857, 114.2147, 'case', T('鄰棟', 'Neighbouring block', '隣棟'), 25]]),
    'x.curve': epi(T('全球每週通報病例（示意）', 'Weekly reported cases worldwide (illustrative)', '世界の週別報告症例数（模式）'), 'week', '2003-02-16', [20, 60, 180, 420, 760, 1100, 1250, 980, 620, 330, 150, 60, 20, 5], [
      [3, T('WHO 全球警報', 'WHO global alert', 'WHOの世界警報')], [6, T('多國同步管制與隔離', 'Coordinated control and isolation', '各国で同時に管理・隔離')], [11, T('最後一批傳播鏈', 'Last chains', '最後の伝播鎖')]]),
  },
  debrief: {
    history: T(
      '2003 年 2 月 21 日，一位來自廣東的醫師入住香港京華國際酒店九樓，至少十餘位同層住客與訪客受到感染，並把病毒帶往越南、新加坡、加拿大與台灣等地。3 月中旬 WHO 發布全球警報與旅遊建議，並召集多國實驗室網絡；4 月中旬確認新型冠狀病毒。淘大花園社區累計三百多例，調查認為乾涸的地漏存水彎、浴室負壓與天井氣流造成含病毒氣溶膠擴散。全球通報 8,096 例、774 死，醫護人員約占兩成。7 月 5 日宣布傳播鏈中斷。',
      'On 21 February 2003 a physician from Guangdong stayed on the ninth floor of a Hong Kong hotel. At least a dozen other guests and visitors on that floor were infected and carried the virus to Vietnam, Singapore, Canada and Taiwan among others. WHO issued a global alert and travel advice in mid-March and convened a multi-country laboratory network; a new coronavirus was confirmed in mid-April. The Amoy Gardens estate recorded over three hundred cases; investigators concluded that dried floor-drain traps, negative pressure in bathrooms and airflow in the light well spread virus-laden aerosols. Worldwide, 8,096 cases and 774 deaths were reported, about a fifth of patients being health workers. Transmission was declared broken on 5 July.',
      '2003年2月21日、広東省から来た医師が香港のホテル九階に宿泊しました。同じ階の宿泊者・訪問者少なくとも十数人が感染し、ベトナム、シンガポール、カナダ、台湾などへウイルスを運びます。WHOは3月中旬に世界警報と渡航勧告を出し、多国間の検査ネットワークを招集、4月中旬に新型コロナウイルスを確認しました。アモイガーデンでは三百例を超え、干上がった床排水トラップ、浴室の陰圧、ライトウェルの気流によりウイルスを含むエアロゾルが拡散したと結論づけられました。世界の報告は8,096例・774人死亡、患者の約二割が医療従事者です。7月5日に伝播鎖の遮断が宣言されました。'),
    lessons: [
      T('超級傳播事件意味著：少數場合決定大局，早期辨識與場所管理的報酬極高。', 'Super-spreading means a few settings decide the outcome. Early recognition and managing places pay enormous dividends.', 'スーパースプレッディングとは、少数の場面が全体を決めるということです。早期の発見と場の管理は極めて大きな見返りをもたらします。'),
      T('建築、通風與排水屬於防疫範疇；疫調團隊應納入工程專業。', 'Buildings, ventilation and drainage are outbreak matters. Investigation teams need engineers.', '建物、換気、排水も感染症対策の範囲です。調査チームには技術者が必要です。'),
      T('跨國資料共享的速度，直接決定別國能否爭取到緩衝時間。', 'The speed of cross-border data sharing decides whether other countries get any margin at all.', '国境を越えた情報共有の速さが、他国に猶予が生まれるかどうかを決めます。'),
    ],
    sources: ['WHO. Summary of probable SARS cases, 2003', 'WHO. Consensus document on the epidemiology of SARS, 2003', 'Yu ITS et al. N Engl J Med , 2004 (Amoy Gardens)', 'Hong Kong Department of Health. Outbreak of SARS at Amoy Gardens: main findings, 2003', 'Lipsitch M et al. Science , 2003'],
    dramatized: T(
      '住客表、社區分布與全球曲線皆為示意重建，數值不是原始統計。玩家角色是綜合人物；對話與「延後公布」分支為虛構。真實的香港與 WHO 在三月中旬即公開警示。',
      'The guest table, estate distribution and global curve are illustrative reconstructions, not source figures. The player is a composite; dialogue and the "delay" branch are fiction. In reality Hong Kong and WHO warned publicly in mid-March.',
      '宿泊者表、団地の分布、世界の曲線はいずれも模式的な再構成で、原データではありません。プレイヤーは合成人物であり、会話と「公表を遅らせる」分岐は創作です。実際には香港とWHOは3月中旬に公に警告しています。'),
  },
};
