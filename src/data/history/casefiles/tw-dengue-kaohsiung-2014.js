// Kaohsiung, 2014: dengue already running in a fishing port district when a gas explosion tears open the streets.
// A disaster response and an outbreak response in the same place, at the same time, with different clocks.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, doc, table, epi, map } from '../dsl.js';

export default {
  id: 'cf.tw-dengue-kaohsiung-2014', kind: 'frontline', structure: 'threshold',
  era: { year: 2014, place: T('台灣高雄', 'Kaohsiung, Taiwan', '台湾・高雄'), lat: 22.6, lon: 120.3 },
  title: T('工地、管溝、積水', 'Trenches, Conduits, Standing Water', '工事と管路と溜まり水'),
  subtitle: T('2014 年高雄登革熱疫情與氣爆災後的防治', 'The Kaohsiung dengue epidemic of 2014, and control work after the gas explosion', '2014年 高雄のデング熱流行と、ガス爆発後の防除'),
  teaser: T(
    '疫情從漁港開始，五月底就比往年早了兩個月。七月三十一日凌晨，市區的馬路被氣爆掀開。接下來的三個月，你要在一個被挖開的城市裡找積水。',
    'The outbreak began at the fishing port, two months earlier in the year than usual. In the small hours of 31 July the streets of the city are torn open by a gas explosion. For the next three months you must find standing water in a city that has been dug up.',
    '流行は漁港から始まり、例年より二か月早く五月末に動き出しました。七月三十一日未明、市街の道路がガス爆発で裂けます。これから三か月、掘り返された街で溜まり水を探すことになります。'),
  pov: T('高雄市衛生局與區管制中心的聯合防治人員', 'A joint control officer of the Kaohsiung city health bureau and the regional centre for disease control', '高雄市衛生局と台湾CDCの地方防疫センター（区管制センター）の合同防除担当'),
  difficulty: 4, minutes: 15, tags: ['dengue', 'vector-control', 'taiwan', 'frontline', 'disaster', 'cross-agency'],
  vars: { access: 0, source: 0 },
  start: 'n.port',
  nodes: {
    'n.port': scene(T(
      '五月下旬。前鎮區漁港附近，兩名工人先後發病確診登革熱，兩人在同一處工作。這比往年提早了約兩個月。\n\n你到現場，看到的是：廢棄的魚池、大型水桶、翻過來的底盤、堆在牆邊的廢棄漁具，每一樣都裝著水，而且已經有孑孓。',
      'Late May. Near the fishing port in Cianjhen district, two workers fall ill and are confirmed with dengue; both work at the same place. This is some two months earlier in the year than usual.\n\nOn site you find abandoned fish ponds, large water drums, upturned saucers, discarded fishing gear stacked against a wall. Every one of them holds water, and larvae are already in it.',
      '五月下旬。前鎮区の漁港付近で、同じ場所で働く作業員二人が相次いで発病し、デング熱と確定します。例年より二か月ほど早い動きです。\n\n現場に着くと、廃棄された養魚池、大型の水槽、ひっくり返った受け皿、壁際に積まれた漁具。どれも水をたたえ、すでにボウフラがいます。'),
    [
      pick('clear', 'n.early', T('立刻清除並要求業者負責後續維持，同時擴大周邊的孳生源巡查', 'Clear them now, make the operators responsible for keeping them clear, and widen the search around', 'ただちに除去し、以後の維持を事業者の責任とし、周辺の蚊の発生源の点検も広げる'), { add: { source: 2, access: 1 } }),
      pick('spray', 'n.early', T('先在周邊噴藥，孳生源之後再處理', 'Spray around the site first and deal with the breeding places later', 'まず周辺に薬剤を散布し、発生源は後で処理する'), { add: { source: -1 } }),
    ], { mood: 'tension', show: ['x.sites'] }),
    'n.early': scene(T(
      '六月、七月，病例沿著同一片工作與居住的區域往外長。三個月內超過七百例。\n\n這個階段還能逐案處理：每一個病例都有住址、工作地點、活動範圍，防治可以跟著走。你知道一旦跟不上，就會進入另一種狀態。',
      'Through June and July the cases grow outward along the same belt of work and housing: more than seven hundred within three months.\n\nAt this stage it is still case by case: every case has an address, a workplace, a range of movement, and control can follow. You know that once you fall behind, it becomes something else.',
      '六月、七月、患者は同じ仕事と住まいの帯に沿って外へ広がります。三か月で七百例を超えました。\n\nこの段階ではまだ一例ずつ追えます。どの患者にも住所と勤務先と行動範囲があり、防除はそれを追えます。遅れを取れば別の状態に入ることを、あなたは知っています。'),
    [
      pick('team', 'n.boom', T('向市府要求跨局處支援：環保、工務、都發、區公所一起編隊', 'Ask the city for cross-agency support: environment, public works, urban development and district offices in one team', '市に部局横断の支援を求める。環境、土木、都市開発、区役所で一つの班を編む'), { add: { access: 2 } }),
      pick('alone', 'n.boom', T('由衛生局自行調度現有人力', 'Keep it inside the health bureau with the staff already there', '衛生局が現有の人員で対応する'), {}),
    ], { mood: 'tension' }),
    'n.boom': scene(T(
      '七月三十一日深夜到八月一日凌晨。丙烯外洩引發連環氣爆，前鎮與苓雅的幾條主要道路被掀開數公里，三十餘人死亡、三百餘人受傷。\n\n天亮之後，那幾條街變成另一個樣子：管溝暴露、路面破碎、瓦礫與廢棄物成堆、臨時圍籬、搶修工班。你的孳生源清查路線，有一半不存在了。',
      'The small hours of 1 August. A propylene leak sets off a chain of explosions; kilometres of main road in Cianjhen and Lingya are torn open, more than thirty people are killed and more than three hundred injured.\n\nBy daylight those streets are something else: open conduits, broken surfaces, heaps of rubble and debris, temporary fencing, repair crews. Half of your container survey routes no longer exist.',
      '七月三十一日の深夜から八月一日の未明にかけて。プロピレンの漏出が連鎖的な爆発を起こし、前鎮と苓雅の幹線道路が数キロにわたって裂け、三十人余りが死亡、三百人余りが負傷します。\n\n夜が明けると、その通りは別の姿になっています。露出した管路、砕けた路面、積み上がった瓦礫と廃棄物、仮設の柵、復旧の作業班。発生源の巡回経路の半分は、もう存在しません。'),
    go('d.after', T('站在路口，先想清楚一件事', 'Standing at the junction, settle one thing first', '交差点に立ち、まず一つを定める')), { mood: 'crisis', show: ['x.map'] }),
    'd.after': deduce('multi', T('災後的環境，對登革熱防治造成哪些具體問題？（可複選）', 'What specific problems does a disaster site create for dengue control? (Select all that apply)', '災害後の環境は、デング熱の防除にどのような具体的問題を生むでしょうか（複数選択）。'), [
      ['water', '破損路面、管溝與瓦礫堆產生大量新的積水點，而且位置每天在變', 'Broken surfaces, conduits and rubble create many new places where water stands, and they move every day', '破損した路面、管路、瓦礫が新たな溜まり水を大量に生み、その位置は日々変わる'],
      ['access', '圍籬、搶修工區與危險區域使例行的戶內外巡查進不去', 'Fencing, repair zones and dangerous areas keep the routine inspections out', '柵、復旧工区、危険区域により、通常の屋内外の巡回が入れない'],
      ['people', '居民移動、臨時安置與作息改變，使病例的活動範圍難以還原', 'People move, are temporarily housed and change their routines, so a case\'s range of movement is hard to reconstruct', '住民の移動、仮住まい、生活の変化により、患者の行動範囲を再構成しにくい'],
      ['virus', '爆炸本身會使病毒的毒性增強', 'The explosion makes the virus itself more virulent', '爆発そのものがウイルスの毒性を強める'],
    ], ['water', 'access', 'people'], T(
      '災難改變的是環境與人的動線，不是病毒。\n\n研究對 2014 年高雄疫情的成因看法不一：有分析認為氣爆、較高的氣溫與較多的降雨可能共同促成，也有研究指出連續降雨日並不多、單靠雨量不足以解釋。可以確定的是，疫情在氣爆之前就已經在該區域擴散，而災後的環境使防治更難做。',
      'A disaster changes the environment and the way people move, not the virus.\n\nStudies differ on the causes of the 2014 Kaohsiung epidemic: some analyses hold that the explosion, higher temperatures and heavier rain may have acted together, while others note that consecutive rainy days were few and rainfall alone cannot explain it. What is clear is that the epidemic was already spreading in those districts before the explosion, and that the post-disaster environment made control harder.',
      '災害が変えるのは環境と人の動線であって、ウイルスではありません。\n\n2014年の高雄の流行の原因について、研究の見方は一致していません。爆発と高めの気温と多めの降雨が相乗したとする分析がある一方、連続した雨の日は多くなく降雨だけでは説明できないとする研究もあります。確かなのは、爆発の前からその地域で流行が広がっていたこと、そして災害後の環境が防除を難しくしたことです。'), 'n.press'),
    'n.press': scene(T(
      '災後第二週，媒體問了一個很合理的問題：為什麼在救災的同時還有登革熱？另一個版本是：是不是氣爆造成了疫情？\n\n你知道答案比較複雜：疫情在氣爆之前就已經在擴散，災後的環境讓它更難控制。這個答案不好講，因為它既不是「與災難無關」，也不是「災難造成的」。',
      'In the second week after the disaster the press asks a reasonable question: why is there dengue in the middle of a rescue? The other version is whether the explosion caused the epidemic.\n\nYou know the answer is more complicated: the epidemic was already spreading before the explosion, and the post-disaster environment made it harder to control. It is an awkward answer, because it is neither "nothing to do with the disaster" nor "caused by the disaster".',
      '災害の二週目、報道が至極もっともな問いを投げます。救援の最中になぜデング熱なのか。別の言い方では、爆発が流行を引き起こしたのか。\n\n答えがもっと込み入っていることを、あなたは知っています。流行は爆発の前から広がっており、災害後の環境がその制御を難しくしました。これは語りにくい答えです。「災害と無関係」でも「災害が原因」でもないからです。'),
    [
      pick('both', 'n.access', T('說明兩件事的時間順序，並把重點放在居民現在能做的事', 'Set out the order in which the two things happened, and put the emphasis on what residents can do now', '二つの出来事の時間順を示し、住民が今できることに重きを置く'), { add: { access: 1 } }),
      pick('short', 'n.access', T('簡短回應「兩者無關」，避免爭論', 'Answer briefly that the two are unrelated, and avoid the argument', '「両者は無関係」と短く答え、論争を避ける'), { add: { access: -1 } }),
    ], { mood: 'tension' }),
    'n.access': scene(T(
      '要進災區做孳生源清查，需要的不是決心，是通行權：工程單位的施工計畫、危險區域的管制、里長與自救會的信任、以及一套不會妨礙搶修的作業方式。\n\n你可以用公文要求，也可以自己走進去談。',
      'To survey for breeding sites inside the disaster zone you need not resolve but access: the engineers\' work schedules, the control of dangerous areas, the trust of the neighbourhood heads and residents\' committees, and a way of working that does not obstruct the repairs.\n\nYou can send a formal letter, or you can walk in and talk.',
      '被災地に入って発生源を調べるのに要るのは決意ではなく、通行の許可です。工事部門の施工計画、危険区域の規制、里長と住民の会の信頼、そして復旧の邪魔にならない作業の仕方。\n\n公文書で求めることもできますし、自分で入って話すこともできます。'),
    [
      pick('walk', 'n.gate', T('每天跟著工班走：共用施工圖，把清查排進他們的工序裡', 'Walk with the crews every day: share the works drawings and fit the survey into their sequence', '毎日作業班と歩く。施工図を共有し、点検を彼らの工程に組み込む'), { add: { access: 2, source: 1 } }),
      pick('letter', 'n.gate', T('行文各單位要求配合清查', 'Write to each agency asking for co-operation with the survey', '各部門へ文書で点検への協力を求める'), {}),
    ], { mood: 'tension' }),
    'n.gate': scene(T(
      '八月下旬。災區那八個里的病例開始明顯增加，全市平均一天新增二十餘例。\n\n手上的工具有兩套：一套是你能進得去的地方做的事，一套是你進不去的地方只能做的事。',
      'Late August. Cases in the eight neighbourhoods of the disaster zone rise sharply, and the city is averaging more than twenty new cases a day.\n\nYou have two sets of tools: what can be done where you can get in, and what is all that is left where you cannot.',
      '八月下旬。被災地の八つの里で患者が明らかに増え、市全体で一日平均二十例余りになります。\n\n手元の道具は二組です。入れる場所でできること、入れない場所でしかできないこと。'),
    [
      pick('inside', 'd.tools', T('進入管制區，與工程單位共同清除管溝與瓦礫間的積水', 'Go into the controlled zone and clear water from conduits and rubble together with the engineers', '規制区域へ入り、工事部門とともに管路と瓦礫の間の水を除く'), { requires: [gte('access', 3)], add: { source: 2 } }),
      pick('edge', 'd.tools', T('在管制區外圍加強病例周邊的化學防治與孳生源清除', 'Work the edge: chemical control and source reduction around cases outside the zone', '規制区域の外縁で、患者周辺の化学的防除と発生源の除去を強める'), { add: { source: 1 } }),
      pick('fog', 'd.tools', T('全區大規模噴霧，先讓居民看到行動', 'Fog the whole area so that residents see action', '全区域で大規模に噴霧し、まず住民に動きを見せる'), { add: { source: -1 } }),
    ], { mood: 'crisis' }),
    'd.tools': deduce('single', T('在這種環境裡，哪一種做法對降低傳播最有效？', 'In this environment, which approach does most to reduce transmission?', 'このような環境で、伝播を減らすのに最も有効なのはどれでしょうか。'), [
      ['source', '清除孳生源：沒有水就沒有下一代成蚊，效果持續到下一場雨為止', 'Source reduction: without water there is no next generation of adults, and the effect lasts until the next rain', '発生源の除去。水がなければ次の世代の成虫は生じず、効果は次の雨まで続く'],
      ['fog', '大規模空間噴霧：可以一次殺光整區的成蚊', 'Large-scale space spraying: it kills the adults across a whole district at once', '大規模な空間噴霧。一度に地域全体の成虫を殺せる'],
      ['screen', '對所有居民全面抽血篩檢', 'Blood screening of every resident', '全住民に対する一斉の採血検査'],
      ['wait', '等天氣轉涼', 'Waiting for the weather to cool', '気温が下がるのを待つ'],
    ], 'source', T(
      '空間噴霧殺的是當下飛著的成蚊，對卵與幼蟲幾乎無效；水還在，幾天後新一代就孵出來。它在病例周邊可以爭取時間，但不能取代清除孳生源。\n\n實務上的做法是分層：確診病例住家周邊一定距離內做室內化學防治，更大的範圍強制清除孳生源。在災區，後者需要的是進得去的通行權與工程單位的合作。',
      'Space spraying kills the adults flying at that moment and has almost no effect on eggs and larvae; the water is still there, and a new generation hatches within days. Around a case it buys time, but it cannot replace source reduction.\n\nThe practice is layered: indoor chemical control within a set distance of a confirmed case, compulsory removal of breeding sites over a wider radius. In a disaster zone the second needs access and the co-operation of the engineers.',
      '空間噴霧が殺すのはその瞬間に飛んでいる成虫で、卵と幼虫にはほとんど効きません。水が残れば数日で次の世代が羽化します。患者の周辺では時間を稼げますが、発生源の除去の代わりにはなりません。\n\n実務は層になっています。確定患者の住居から一定の距離内では屋内の化学的防除、より広い範囲では発生源の強制的な除去。被災地では、後者に通行の許可と工事部門の協力が要ります。'), 'n.sept'),
    'n.sept': scene(T(
      '九月、十月，疫情進入最高的那一段。病床、輸液、血小板、檢驗量能一起吃緊；登革出血熱的病例開始出現，其中有人死亡。\n\n臨床端問你一個很實際的問題：什麼時候該讓病人住院？',
      'September and October bring the highest part of the epidemic. Beds, fluids, platelets and laboratory capacity are all stretched; cases of dengue haemorrhagic fever appear, and some of them die.\n\nThe clinicians ask a practical question: when should a patient be admitted?',
      '九月と十月、流行は最も高い部分に入ります。病床、輸液、血小板、検査能力が同時に逼迫し、デング出血熱の患者が現れ、死亡する人も出ます。\n\n臨床側から実際的な問いが来ます。いつ入院させるべきか。'),
    [
      pick('warn', 'n.elder', T('推廣警示徵象與分級收治，讓重症及早被辨識', 'Spread the warning signs and a triage standard so that severe disease is recognised early', '警告徴候と段階的な受け入れ基準を広め、重症を早く見分ける'), { add: { source: 1, access: 1 } }),
      pick('all', 'n.elder', T('放寬收治，確診者盡量住院觀察', 'Admit liberally: keep confirmed cases in hospital for observation', '受け入れを緩め、確定者はできるだけ入院させて観察する'), {}),
    ], { mood: 'crisis', show: ['x.curve'] }),
    'n.elder': scene(T(
      '災區裡還有另一群人：房子受損、暫時安置、或者年紀大而不太出門的長輩。他們不會自己走到清查隊面前，也常常是最後才就醫的人。\n\n這一段需要的不是防治器材，是有人願意一戶一戶敲門。',
      'There is another group in the disaster zone: people whose homes were damaged, those in temporary housing, and old people who do not go out much. They will not walk up to a survey team, and they are often the last to seek care.\n\nWhat this needs is not equipment but somebody willing to knock on each door.',
      '被災地にはもう一群がいます。家屋が損壊した人、仮住まいの人、そしてあまり外出しない高齢者です。彼らが自分から点検班の前に来ることはなく、受診も最も遅れがちです。\n\nここで要るのは資材ではなく、一軒ずつ戸を叩く人です。'),
    [
      pick('knock', 'n.hand', T('與里長、志工與社工編隊入戶，兼做孳生源與健康關懷', 'Go in with neighbourhood heads, volunteers and social workers, doing the survey and the welfare check together', '里長、ボランティア、ソーシャルワーカーと組んで戸別に入り、発生源の点検と健康の見守りを同時に行う'), { add: { access: 2, source: 1 } }),
      pick('poster', 'n.hand', T('發放宣導單張與防蚊用品', 'Hand out leaflets and repellent', 'チラシと防蚊用品を配る'), {}),
    ], { mood: 'tension' }),
    'n.hand': scene(T(
      '十一月，中央支援的人力要歸建，市府的人力也撐了四個月。有人提出：疫情快下來了，先讓大家休息，明年春天再開始。\n\n你看著地圖上那幾塊沒有變淡的顏色。',
      'In November the staff seconded from the centre are due to go back, and the city\'s own people have been at it for four months. Somebody proposes letting everybody rest, since the epidemic is nearly over, and starting again in the spring.\n\nYou look at the patches of colour on the map that have not faded.',
      '十一月、中央から派遣された人員が原隊へ戻る時期になり、市の職員も四か月続けてきました。流行はほぼ収まるのだから、皆を休ませ、来年の春に再開してはどうか、という声が出ます。\n\nあなたは地図の上で、色の薄まらない区画を見ています。'),
    [
      pick('winterwork', 'n.winter', T('在冬天把空地、空屋與工程地段造冊，分配到人與單位', 'Spend the winter making a register of vacant lots, empty houses and works areas, with a person and an agency against each', '冬のうちに空き地、空き家、工事区間を台帳にし、担当者と部門を割り当てる'), { add: { source: 2, access: 1 } }),
      pick('rest', 'n.winter', T('讓人力休息，明年春天再重新佈署', 'Let the staff rest and deploy again in the spring', '人員を休ませ、春に改めて展開する'), {}),
    ], { mood: 'calm' }),
    'n.winter': scene(T(
      '十一月底，氣溫下降，曲線跟著下來。這一年高雄的本土病例以萬計，是當時的紀錄。\n\n十二月的檢討會上，有人把一句話寫在白板上：「明年夏天從哪一天開始？」',
      'By late November the temperature falls and the curve follows it down. Kaohsiung\'s local cases that year are counted in the tens of thousands, a record at the time.\n\nAt the December review somebody writes a sentence on the whiteboard: on what day does next summer begin?',
      '十一月末、気温が下がり、曲線もそれに従って下がります。この年の高雄の国内発生は万を数え、当時の記録となりました。\n\n十二月の検討会で、誰かがホワイトボードに一文を書きます。来年の夏は、どの日から始まるのか。'),
    [
      pick('a', 'e.register', T('回答', 'Answer', '答える'), { requires: [gte('access', 8), gte('source', 7)] }),
      pick('b', 'e.pockets', T('回答', 'Answer', '答える'), { requires: [gte('access', 8), lt('source', 7)] }),
      pick('c', 'e.pockets', T('回答', 'Answer', '答える'), { requires: [lt('access', 8), gte('source', 7)] }),
      pick('d', 'e.again', T('回答', 'Answer', '答える'), { requires: [lt('access', 8), lt('source', 7)] }),
    ], { mood: 'calm', show: ['x.counts'] }),
    'e.register': ending('e.register', 'bittersweet', T('一本冬天做的冊子', 'A Register Made in Winter', '冬につくられた台帳'), T(
      '答案是：從十二月開始。\n\n那個冬天，跨局處的隊伍把災區與漁港一帶的空地、空屋、廢棄池、工程管溝造了冊，標上誰負責、多久巡一次、雨後幾天內要複查。每一處都有一個人的名字。\n\n隔年夏天，病例仍然出現，但沒有再從同一塊地方長出來。登革熱不會被消滅；能被改變的是，它每年從哪裡開始。',
      'The answer is: in December.\n\nThat winter the cross-agency team made a register of the vacant lots, empty houses, abandoned ponds and works conduits around the disaster zone and the fishing port, with who is responsible for each, how often it is checked, and how many days after rain it is checked again. Each entry has a person\'s name on it.\n\nThe following summer there were still cases, but they did not grow out of the same ground. Dengue is not eliminated. What can be changed is where it starts each year.',
      '答えは、十二月から。\n\nその冬、市の部局横断の班は被災地と漁港一帯の空き地、空き家、廃棄された池、工事の管路を台帳にしました。誰が責任を持つか、どれだけの間隔で巡るか、雨のあと何日以内に再点検するか。どの項目にも人の名前が入っています。\n\n翌年の夏も患者は出ましたが、同じ土地から育つことはありませんでした。デング熱はなくなりません。変えられるのは、それが毎年どこから始まるかです。'),
    [fx('vectorReadiness', 3), fx('crossAgency', 2)]),
    'e.pockets': ending('e.pockets', 'bittersweet', T('剩下的那幾塊地', 'The Ground That Was Left', '残された土地'), T(
      '冬天做了一部分：該清的清了，或者該建立的關係建立了，但不是兩者都有。\n\n隔年的病例地圖上，熱點少了一些，但仍有幾塊顏色沒有變淡——都是沒有人認領的空地與工程未完成的地段。每年夏天，那幾塊地會先亮起來。',
      'Part of it was done that winter: either the clearing or the relationships, not both.\n\nOn next year\'s map there are fewer hot spots, but several patches of colour have not faded: unclaimed vacant land and stretches where the works were never finished. Every summer those patches light up first.',
      'その冬、半分は行われました。清掃か、関係づくりか、そのどちらかです。\n\n翌年の患者の地図では熱点はいくらか減りましたが、色の薄まらない区画がいくつか残ります。引き取り手のない空き地と、工事の終わらなかった区間です。毎年夏、そこから先に明るくなります。'),
    [fx('vectorReadiness', 1)]),
    'e.again': ending('e.again', 'grim', T('明年還是從漁港開始', 'Next Year It Starts at the Port Again', '来年もまた漁港から'), T(
      '冬天過去了，沒有人做那本冊子。災後重建把馬路鋪回去，瓦礫清掉了，廢棄的魚池還在原地。\n\n隔年五月，漁港附近又有人發病。你翻開去年的紀錄，發現那個地址你已經寫過一次。\n\n登革熱年年回來，不是因為蚊子特別聰明，而是因為水年年都在同一個地方。',
      'Winter passed and nobody made the register. The reconstruction laid the roads back, the rubble was taken away, and the abandoned fish ponds stayed where they were.\n\nThe following May somebody near the fishing port falls ill. You open last year\'s file and find that you have written that address before.\n\nDengue comes back every year, not because the mosquitoes are clever, but because the water is in the same place every year.',
      '冬が過ぎても、台帳をつくる人はいませんでした。復旧は道路を敷き直し、瓦礫は片づけられ、廃棄された養魚池はそのままでした。\n\n翌年五月、漁港の近くでまた発病者が出ます。昨年の記録をめくると、その住所はすでに一度書いたものでした。\n\nデング熱が毎年戻るのは、蚊が賢いからではありません。水が毎年同じ場所にあるからです。'),
    [fx('vectorReadiness', -2)]),
  },
  exhibits: {
    'x.sites': table(T('漁港一帶查獲的孳生源類型', 'Types of breeding site found around the fishing port', '漁港一帯で見つかった発生源の種類'),
      [T('類型', 'Type', '種類'), T('常見位置', 'Where they are', '多く見られる場所'), T('處理方式', 'What is done', '処理')], [
        [T('廢棄魚池', 'Abandoned fish ponds', '廃棄された養魚池'), T('停業或閒置的作業區', 'Disused or idle working areas', '休業中または放置された作業区'), T('抽乾、填平或責成管理', 'Drain, fill, or assign responsibility for upkeep', '排水、埋め立て、または管理責任の割り当て')],
        [T('大型水桶與儲水容器', 'Large drums and water containers', '大型の水槽・貯水容器'), T('工作場所與屋外', 'Workplaces and outdoors', '作業場と屋外'), T('加蓋、倒置或清除', 'Cover, invert or remove', '蓋をする、伏せる、除去する')],
        [T('底盤、容器與廢棄漁具', 'Saucers, containers, discarded gear', '受け皿、容器、廃棄された漁具'), T('牆邊、巷道、屋頂加蓋處', 'Against walls, in lanes, on roof extensions', '壁際、路地、屋上の増築部'), T('清除或翻倒，並請住戶每週巡一次', 'Remove or turn over, and ask the household to check weekly', '除去または伏せる。住民に週一回の点検を依頼する')],
        [T('管溝與破損路面積水', 'Water in conduits and broken road surfaces', '管路と破損路面の溜まり水'), T('災後與施工區域', 'Disaster and works areas', '被災地と工事区域'), T('需與工程單位共同處理', 'Must be handled with the engineers', '工事部門と共同で処理する必要がある')],
      ], T('前三類在氣爆之前已是該地區的主要孳生源；第四類是災後新增的。', 'The first three were already the main breeding sites in the area before the explosion; the fourth was added by the disaster.', '最初の三つは爆発前からこの地域の主な発生源であり、四つ目は災害によって加わったものです。')),
    'x.map': map(T('兩件事發生在同一塊地方', 'Two things in the same place', '同じ場所で起きた二つのこと'), [22.6, 120.31], 6, [
      [22.597, 120.315, 'source', T('漁港一帶：疫情起點（第 20 週前後）', 'The fishing port area: where the epidemic began, around week 20', '漁港一帯。流行の起点（第20週前後）')],
      [22.608, 120.317, 'site', T('氣爆主要受災路段之一', 'One of the main stretches damaged by the explosion', 'ガス爆発で被災した主要な区間の一つ')],
      [22.622, 120.313, 'site', T('災區周邊里別，病例明顯增加', 'Neighbourhoods around the disaster zone, where cases rose sharply', '被災地周辺の里。患者が明らかに増加')],
      [22.613, 120.305, 'control', T('管制與搶修區域：例行巡查進不去', 'Controlled and repair areas: the routine survey cannot enter', '規制・復旧区域。通常の巡回は入れない')],
      [22.59, 120.3, 'case', T('病例分布向外延伸的方向', 'The direction in which cases extended', '患者の分布が広がった方向')],
    ]),
    'x.curve': epi(T('每週本土病例（示意重建）', 'Weekly local cases (illustrative reconstruction)', '週別の国内発生（模式的な再構成）'), 'week', '2014-05-12', [
      2, 5, 9, 14, 22, 30, 45, 60, 80, 110, 160, 240, 380, 560, 820, 1150, 1480, 1700, 1620, 1380, 1080, 760, 480, 280, 150, 80, 40, 20,
    ], [[0, T('漁港首例群聚', 'The first cluster at the fishing port', '漁港での最初の集団発生')], [11, T('氣爆（第 31 週）', 'The gas explosion, week 31', 'ガス爆発（第31週）')], [17, T('疫情高峰期', 'The peak of the epidemic', '流行の最盛期')], [23, T('第 45 週前後開始緩降', 'The decline begins around week 45', '第45週前後から緩やかに下降')]]),
    'x.counts': table(T('2014 年的數字（文獻與公開資料）', 'Figures for 2014 (literature and public sources)', '2014年の数字（文献と公開資料）'),
      [T('項目', 'Item', '項目'), T('數值', 'Figure', '値'), T('說明', 'Note', '注')], [
        [T('全國本土病例', 'Local cases nationwide', '全国の国内発生'), T('約 15,700', 'About 15,700', '約15,700'), T('當年為戰後最大規模，次年再被超越', 'The largest since the war at the time, surpassed the following year', '当時としては戦後最大。翌年に更新される')],
        [T('高雄市', 'Kaohsiung', '高雄市'), T('約 15,000（占全國約 96%）', 'About 15,000, some 96 per cent of the national total', '約15,000（全国の約96％）'), T('不同研究引用 14,999、15,043 等數字', 'Studies cite figures such as 14,999 and 15,043', '研究により14,999、15,043などの数字が引用される')],
        [T('登革出血熱', 'Dengue haemorrhagic fever', 'デング出血熱'), T('全年 136 例，其中 20 例死亡', '136 cases with 20 deaths over the year', '年間136例、うち20例死亡'), T('一項研究的統計；另有研究為 132 例、19 死', 'From one study; another gives 132 cases and 19 deaths', 'ある研究の集計。別の研究では132例・死亡19例')],
        [T('氣爆', 'The gas explosion', 'ガス爆発'), T('7 月 31 日深夜起，30 餘人死亡、300 餘人受傷', 'From the night of 31 July: more than thirty killed and more than three hundred injured', '七月三十一日深夜以降。三十人余りが死亡、三百人余りが負傷'), T('前鎮、苓雅等區', 'In Cianjhen, Lingya and nearby districts', '前鎮、苓雅などの区')],
      ], T('不同來源的統計期間與口徑不同，數字略有出入。', 'Sources differ in period and basis and the numbers vary slightly.', '出典により集計期間と基準が異なり、数字にわずかな差があります。')),
  },
  debrief: {
    history: T(
      '2014 年高雄登革熱疫情是當時戰後最大規模的一次：全國本土病例約一萬五千七百例，其中高雄市約一萬五千例（約占全國 96%）。研究指出疫情起於前鎮區漁港一帶，兩名同一工作地點的工人於第 20 週（五月下旬）發病，第 24 週起快速擴散，比往年提早約兩個月；監察院調查亦記載該處查獲廢棄魚池與大型水桶等積水容器且已孳生大量病媒蚊。7 月 31 日深夜至 8 月 1 日凌晨，丙烯外洩引發連環氣爆，重創前鎮與苓雅等區，造成三十餘人死亡、三百餘人受傷；災後災區周邊數個里的病例明顯增加，全市一度平均每日新增二十餘例。研究對氣爆與疫情的關係看法不一：有分析認為氣爆、氣溫與降雨可能共同促成，另有研究指出連續降雨日有限，單以降雨不足以解釋。疫情約自第 45 週起緩降。防治作為以清除孳生源為核心，輔以病例周邊的化學防治；衛生單位並持續呼籲清除家戶積水容器。',
      'The Kaohsiung dengue epidemic of 2014 was the largest since the war up to that time: about 15,700 local cases nationwide, of which some 15,000, around 96 per cent, were in Kaohsiung. Research places the start near the fishing port in Cianjhen district, where two workers at the same workplace fell ill in week 20, in late May, with rapid spread from week 24, some two months earlier in the year than usual; an official investigation also records abandoned fish ponds and large water drums at the site, already breeding large numbers of vector mosquitoes. From the night of 31 July into 1 August a propylene leak set off a chain of explosions that devastated parts of Cianjhen and Lingya, killing more than thirty people and injuring more than three hundred. Cases then rose markedly in several neighbourhoods around the disaster zone, and the city at one point averaged more than twenty new cases a day. Studies differ on the relation between the explosion and the epidemic: some hold that the explosion, temperature and rainfall may have acted together, while others note that consecutive rainy days were limited and rainfall alone is not enough to explain it. The epidemic began to decline around week 45. Control rested on source reduction, with chemical control around cases, and the health authorities repeatedly called on households to empty water containers.',
      '2014年の高雄のデング熱流行は、当時としては戦後最大規模でした。全国の国内発生は約一万五千七百例、うち高雄市が約一万五千例（全国の約96％）です。研究は流行の起点を前鎮区の漁港一帯とし、同じ勤務先の作業員二人が第20週（五月下旬）に発病、第24週から急速に広がったとしています。例年より二か月ほど早い動きでした。監察院の調査も、その場所で廃棄された養魚池や大型水槽などの溜まり水の容器が見つかり、すでに媒介蚊が大量に発生していたと記しています。七月三十一日深夜から八月一日未明にかけ、プロピレンの漏出が連鎖的な爆発を起こし、前鎮・苓雅などに甚大な被害を与え、三十人余りが死亡、三百人余りが負傷しました。その後、被災地周辺の複数の里で患者が明らかに増え、市全体で一日平均二十例余りの時期もありました。爆発と流行の関係について研究の見方は分かれ、爆発・気温・降雨が相乗したとするものがある一方、連続した雨の日は限られ降雨だけでは説明できないとするものもあります。流行は第45週前後から緩やかに下降しました。防除は発生源の除去を中心に、患者周辺の化学的防除を併用し、保健当局は家庭での溜まり水の除去を繰り返し呼びかけました。'),
    lessons: [
      T('災難與疫情可以在同一塊地方同時進行，而它們的時鐘不一樣：搶修以小時計，病媒以天計，流行以週計。', 'A disaster and an outbreak can run in the same place at once, on different clocks: repairs in hours, mosquitoes in days, an epidemic in weeks.', '災害と流行は同じ場所で同時に進みえますが、時計が違います。復旧は時間、媒介蚊は日、流行は週の単位です。'),
      T('災後最缺的往往不是器材，而是通行權。進得去的前提是別人願意帶你進去。', 'What is short after a disaster is usually not equipment but access, and access means somebody willing to take you in.', '災害後に足りないのは資材より通行の許可で、それは誰かが連れて入ってくれることを意味します。'),
      T('噴藥殺的是今天的成蚊；水留在原地，下一代幾天後就會孵出來。', 'Spraying kills today\'s adults; the water stays, and the next generation hatches within days.', '散布が殺すのは今日の成虫です。水が残れば、次の世代は数日で羽化します。'),
      T('空地、空屋與沒有完成的工程，是每年夏天的起點。冬天做的冊子決定明年從哪裡開始。', 'Vacant land, empty houses and unfinished works are where each summer starts. The register made in winter decides where next year begins.', '空き地、空き家、終わらない工事が毎年の夏の起点です。冬につくる台帳が、来年どこから始まるかを決めます。'),
    ],
    sources: [
      '衛生福利部疾病管制署：2014 年登革熱疫情統計與防治說明',
      '監察院：高雄 2014 年登革熱疫情與氣爆事件相關調查報告',
      '關於 2014 年高雄登革熱疫情與氣爆、氣象因子關係的研究（含 2016 年前後發表之時空分析）',
    ],
    dramatized: T(
      '玩家角色、與工班同行、入戶關懷與檢討會等場景與對話為創作。每週病例曲線與地圖點位為示意重建，非官方統計或實際座標；病例數在不同研究與公告間有出入，遊戲中以約略值與區間處理。氣爆與疫情之間的因果關係在文獻中尚無定論，本案以「環境與動線改變使防治更困難」處理，未主張氣爆造成疫情。受災里別與管制範圍為概括描述，不對應特定行政區界。',
      'The player, walking with the repair crews, the household visits and the review meeting are invented, as is all dialogue. The weekly curve and the map points are illustrative reconstructions, not official statistics or real coordinates; case numbers differ between studies and announcements, and the game gives approximate values and ranges. The causal relation between the explosion and the epidemic is unsettled in the literature, and this case treats it as "the environment and people\'s movements changed, and control became harder", not as the explosion having caused the epidemic. The affected neighbourhoods and controlled areas are described in general terms and do not correspond to particular administrative boundaries.',
      'プレイヤー、作業班への同行、戸別の見守り、検討会の場面と会話はいずれも創作です。週別の曲線と地図の点は模式的な再構成であり、公式統計でも実際の座標でもありません。患者数は研究と公表の間で差があり、本作では概数と幅で扱っています。爆発と流行の因果関係は文献上なお定まっておらず、本作は「環境と動線が変わり、防除が難しくなった」として扱い、爆発が流行を引き起こしたとは述べていません。被災した里と規制範囲は概括的な記述であり、特定の行政区界に対応しません。'),
  },
};
