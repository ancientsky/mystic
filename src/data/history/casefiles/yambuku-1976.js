// Yambuku, Zaire, 1976: a mission hospital that amplified an unknown virus.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, doc, table, epi, map } from '../dsl.js';

export default {
  id: 'cf.yambuku-1976', kind: 'historical', structure: 'threshold',
  era: { year: 1976, place: T('薩伊楊布庫（今剛果民主共和國）', 'Yambuku, Zaire (now DR Congo)', 'ザイール・ヤンブク（現コンゴ民主共和国）'), lat: 2.823, lon: 22.224 },
  title: T('五支針筒', 'Five Syringes', '五本の注射器'),
  subtitle: T('1976 年楊布庫與伊波拉病毒', 'Yambuku 1976 and Ebola virus', '1976年ヤンブクとエボラウイルス'),
  teaser: T(
    '方圓百里最受信賴的醫院關上了大門，十七名員工中有十一人死去。村民說，去那裡看病的人都死了。他們說得沒錯。',
    'The most trusted hospital for a hundred kilometres has shut its doors. Eleven of its seventeen staff are dead. Villagers say that people who went there for treatment died. They are right.',
    '周囲百キロで最も信頼されていた病院が門を閉ざしました。職員17人のうち11人が亡くなっています。村人は、あそこで治療を受けた者が死んだと言います。その言葉は正しかったのです。'),
  pov: T('國際調查團的流行病學家', 'Epidemiologist on the international commission', '国際調査団の疫学者'),
  difficulty: 4, minutes: 13, tags: ['ebola', 'nosocomial', 'injection-safety', 'community', 'filovirus'],
  vars: { trust: 0, evidence: 0 },
  start: 'n.landing',
  nodes: {
    'n.landing': scene(T(
      '1976 年 10 月。飛機降落在本巴，螺旋槳沒有停，機組員想盡快離開。再往北一百公里就是楊布庫教會醫院，一百二十張病床，沒有醫師，由比利時修女與薩伊籍護理師經營。\n\n修女們在院外拉了一條紗布，請陌生人不要越過。她們讀到書上說，流行病時應該設置防疫線。那是她們僅有的工具。',
      'October 1976. The plane lands at Bumba and the crew keep the engines running; they want to be gone. A hundred kilometres north lies Yambuku Mission Hospital: 120 beds, no doctor, run by Belgian sisters and Zairian nurses.\n\nThe sisters have strung a line of gauze outside and ask strangers not to cross it. They had read that a cordon should be set up in an epidemic. It was the only instrument they had.',
      '1976年10月。飛行機がブンバに着陸しますが、乗員はエンジンを止めません。一刻も早く立ち去りたいのです。北へ百キロ、ヤンブク伝道病院。120床、医師はおらず、ベルギー人修道女とザイール人看護師が運営しています。\n\n修道女たちは外に一本のガーゼを張り、越えないでくださいと頼みます。流行時には防疫線を設けよ、と本で読んだのです。彼女たちにあったのは、それだけでした。'),
    [
      pick('village', 'n.chief', T('先去見村長與長老，再開始工作', 'See the chief and elders before starting work', '仕事を始める前に、村長と長老に会う'), { add: { trust: 2 } }),
      pick('hospital', 'n.sister', T('時間緊迫，直接進醫院查病歷', 'There is no time. Go straight into the hospital records', '時間がない。すぐ病院に入り、記録を調べる'), { add: { evidence: 1 } }),
    ], { mood: 'crisis', show: ['x.map'] }),
    'n.chief': scene(T(
      '長老聽完翻譯，點點頭。原來他們早已行動：村口架起木頭路障，生病的人搬到村外的小屋，由得過病而活下來的人送飯。\n\n「這是我們祖父對付天花的辦法。」他說。你在筆記本上寫：社區在我們抵達之前就開始隔離了。',
      'The elder hears the interpreter out and nods. They have already acted. Logs block the road into the village, and the sick are moved to huts outside where survivors bring them food.\n\n"It is what our grandfathers did for smallpox," he says. You write in your notebook: the community began isolation before we arrived.',
      '長老は通訳の話を最後まで聞き、うなずきます。村はもう動いていました。入り口に丸太を置いて道をふさぎ、病人を村外れの小屋へ移し、生き延びた人が食事を運んでいます。\n\n「祖父たちが天然痘のときにしたことだ」。あなたはノートに書きます。私たちが着く前に、住民は隔離を始めていた。'),
    go('n.sister'), { mood: 'hope' }),
    'n.sister': scene(T(
      '倖存的修女帶你走過空蕩蕩的病房。八月底，一位剛旅行回來的教師發燒，門診以為是瘧疾，替他打了氯奎寧。幾天後他出血、死亡。接著是他的家人，接著是同一天來看診的人。\n\n「我們照顧每一個人，」她說，「越照顧，死得越多。」',
      'A surviving sister walks you through the empty wards. At the end of August a teacher back from a journey came with fever. The clinic took it for malaria and gave him an injection of chloroquine. Days later he bled and died. Then his family. Then people who had attended the clinic around the same time.\n\n"We nursed every one of them," she says. "The more we nursed, the more died."',
      '生き残った修道女が、誰もいない病棟を案内します。八月末、旅から戻った教師が発熱で受診しました。外来ではマラリアと考え、クロロキンを注射します。数日後、彼は出血して亡くなりました。次に家族が、そして同じ頃に受診した人々が。\n\n「一人残らず看護しました」と彼女は言います。「看護するほど、亡くなる人が増えました」'),
    [
      pick('ask', 'n.syringe', T('輕聲問：針筒平常怎麼準備？', 'Ask gently: how were the syringes prepared each day?', '静かに尋ねる。注射器は毎日どう準備していましたか'), { add: { evidence: 1, trust: 1 } }),
      pick('records', 'n.records', T('請她把九月的門診紀錄拿出來', 'Ask for the September outpatient register', '九月の外来記録を見せてもらう'), { add: { evidence: 1 } }),
    ], { mood: 'elegy' }),
    'n.syringe': scene(T(
      '她打開消毒櫃。每天早上發出五支針筒，供整個門診使用，兩個病人之間用溫水沖一沖。一天結束時，有時候煮沸，有時候沒有燃料。\n\n每個月有好幾千人來看門診。她看著那五支針筒，很久沒有說話。你明白她懂了。',
      'She opens the steriliser cabinet. Five syringes were issued each morning for the whole outpatient clinic and rinsed in warm water between patients. At the end of the day they were sometimes boiled. Sometimes there was no fuel.\n\nThousands of people attend every month. She looks at the five syringes for a long time without speaking, and you see that she has understood.',
      '彼女が消毒棚を開けます。毎朝、外来全体に五本の注射器が渡され、患者と患者の間はぬるま湯ですすぐだけ。一日の終わりに煮沸することもあれば、燃料がない日もありました。\n\n外来には毎月、数千人が訪れます。彼女は五本の注射器を見つめ、長い間黙っていました。理解したのだと、あなたには分かりました。'),
    go('d.age'), { mood: 'elegy', show: ['x.cases'] }),
    'n.records': scene(T(
      '登記簿字跡工整。你注意到一件事：發病的年輕女性多得不成比例。她們多半不是來看病，而是來做產前檢查。產前門診例行會打一針維生素。',
      'The register is written in a careful hand. One thing stands out: far too many young women fell ill. Most had not come because they were sick. They had come for antenatal care, where a vitamin injection was routine.',
      '記録簿はていねいな字で書かれています。目につくのは、若い女性の発病が不釣り合いに多いことです。多くは病気で来たのではなく、妊婦健診でした。健診では、ビタミン剤の注射が習慣になっていました。'),
    go('d.age'), { mood: 'tension', show: ['x.cases'] }),
    'd.age': deduce('single', T('年輕女性發病特別多，最合理的解釋是什麼？', 'Why did so many young women fall ill?', '若い女性に発病が集中した理由として、最も妥当なものはどれでしょうか。'), [
      ['bio', '女性在生物學上較易感染', 'Women are biologically more susceptible', '女性は生物学的に感染しやすい'],
      ['inject', '產前門診的注射使她們大量暴露於受污染的針具', 'Injections at the antenatal clinic exposed them to contaminated needles', '妊婦健診の注射により、汚染された針に多く曝露した'],
      ['market', '她們常去市場', 'They go to market more often', '市場へ行く機会が多い'],
    ], 'inject', T(
      '年齡與性別的分布是暴露的影子。調查發現，凡是感染途徑只能歸於注射的病人全數死亡。照護與喪葬接觸則解釋了其餘的多數病例。',
      'The age and sex pattern is the shadow of an exposure. In the investigation, everyone whose infection was traced to injection died. Nursing and funeral contact explained most of the rest.',
      '年齢・性別の分布は、曝露の影です。調査では、感染経路が注射と判断された患者は全員亡くなっていました。残りの多くは、看護と葬儀での接触で説明できました。'), 'n.curve'),
    'n.curve': scene(T(
      '你把病例畫成曲線。醫院在九月底關閉，因為已經沒有人能工作了。',
      'You draw the cases as a curve. The hospital closed at the end of September because there was no one left to work.',
      '患者を曲線に描きます。病院は九月末に閉鎖されました。もう働ける人がいなかったからです。'),
    go('d.curve'), { show: ['x.curve'] }),
    'd.curve': deduce('single', T('醫院關閉後，曲線明顯下降。這說明什麼？', 'After the hospital closed, the curve fell sharply. What does this suggest?', '病院の閉鎖後、曲線は明らかに下がりました。ここから何が言えるでしょうか。'), [
      ['amp', '醫院是放大器；社區傳播鏈靠自身難以長久維持', 'The hospital was an amplifier; chains in the community could not sustain themselves for long', '病院が増幅装置だった。地域の伝播鎖だけでは長く続かない'],
      ['cure', '病人得到了有效的藥', 'Patients received an effective drug', '患者に有効な薬が投与された'],
      ['burn', '所有人都感染過了', 'Everyone had already been infected', '全員がすでに感染し終えていた'],
    ], 'amp', T(
      '家戶中的二代侵襲率並不高，主要發生在照顧者與處理遺體的人。停止不安全的注射之後，剩下的是可以逐戶阻斷的傳播鏈。',
      'The secondary attack rate in households was not high and fell mostly on carers and those who prepared the dead. Once unsafe injections stopped, what remained were chains that could be broken house by house.',
      '家庭内の二次発病率は高くなく、主に看護した人と遺体を整えた人に生じていました。安全でない注射が止まれば、残るのは一軒ずつ断ち切れる伝播鎖です。'), 'n.plan'),
    'n.plan': scene(T(
      '團隊在油燈下爭論。有五百多個村莊需要走訪。也有人主張先建一座現代化隔離中心，等器材空運過來。',
      'The team argues by the light of an oil lamp. More than five hundred villages need visiting. Some would rather build a modern isolation unit first and wait for the equipment to be flown in.',
      '石油ランプの下で議論が続きます。訪ねるべき村は五百以上。まず近代的な隔離施設を建て、機材の空輸を待つべきだと言う者もいます。'),
    [
      pick('teams', 'n.funeral', T('訓練當地人組成監測隊，一村一村走', 'Train local people as surveillance teams and walk from village to village', '地元の人々を調査班として訓練し、村から村へ歩く'), { requires: [gte('trust', 2)], add: { trust: 1, evidence: 1 }, hint: T('要有人願意帶路，這條路才走得通', 'This road is only passable if somebody is willing to lead the way', '案内してくれる人がいて初めて、この道は通れます') }),
      pick('escort', 'n.funeral', T('由隊伍自行進村，必要時請地方官員陪同', 'Send the team in by itself, with an official escort where necessary', '班だけで村に入り、必要に応じて役人に同行してもらう'), { requires: [lt('trust', 2)], add: { evidence: 1, trust: -1 } }),
      pick('center', 'n.funeral', T('等隔離中心完成再全面展開', 'Wait for the isolation unit before starting in earnest', '隔離施設の完成を待って本格的に始める'), { add: { trust: -1 } }),
    ], { mood: 'tension' }),
    'n.funeral': scene(T(
      '村裡有位母親死了。按照習俗，女眷要清洗她的身體，才能讓她體面地離開。她的女兒擋在門口，看著你們的白色防護衣。',
      'A mother has died in the village. By custom the women of the family wash her body so that she may leave with dignity. Her daughter stands in the doorway and looks at your white suits.',
      '村で一人の母親が亡くなりました。慣習では、親族の女性たちが体を清め、尊厳をもって送り出します。娘が戸口に立ち、あなたたちの白い防護服を見つめています。'),
    [
      pick('together', 'n.lab', T('坐下來，和家屬一起設計一個安全、仍然是葬禮的葬禮', 'Sit down with the family and work out a burial that is safe and still a funeral', '腰を下ろし、安全で、なおかつ葬儀であり続けるやり方を家族と考える'), { add: { trust: 2 } }),
      pick('seize', 'n.lab', T('說明危險後直接帶走遺體', 'Explain the danger and take the body away', '危険を説明し、遺体を引き取る'), { add: { trust: -2 } }),
    ], { mood: 'elegy' }),
    'n.lab': scene(T(
      '無線電傳來消息：安特衛普、波頓、亞特蘭大的實驗室都看到了長絲狀的病毒，和九年前的馬堡很像，卻不是它。必須取個名字。\n\n有人提議叫「楊布庫病毒」。',
      'News by radio. Laboratories in Antwerp, Porton Down and Atlanta have all seen a long, threadlike virus. It resembles the Marburg virus of nine years ago but is not the same. It needs a name.\n\nSomeone proposes "Yambuku virus".',
      '無線で知らせが届きます。アントワープ、ポートン、アトランタの研究室が、いずれも長い糸状のウイルスを確認しました。九年前のマールブルグによく似ていますが、別のものです。名前が要ります。\n\n誰かが「ヤンブクウイルス」を提案しました。'),
    go('d.name'), { mood: 'tension' }),
    'd.name': deduce('single', T('你怎麼回應這個命名提議？', 'How do you respond to the proposed name?', 'この命名案に、どう応じますか。'), [
      ['yambuku', '贊成，紀念這個地方', 'Agree. It honours the place', '賛成する。土地を記念することになる'],
      ['river', '改用附近一條河的名字，避免讓村子永遠背負這個病名', 'Use the name of a nearby river, so that the village does not carry the disease for ever', '近くの川の名を使い、村が病名を背負い続けないようにする'],
      ['nurse', '用第一位病人的名字', 'Use the name of the first patient', '最初の患者の名前を使う'],
    ], 'river', T(
      '團隊看著牆上一張小地圖，選了附近的伊波拉河。後來發現它其實不是最近的一條，但用意是對的。今天 WHO 的命名原則已明文避免使用地名與人名。',
      'Looking at a small map on the wall, the team chose the Ebola River. It later turned out not to be the closest, but the intention was sound. WHO naming guidance now avoids both places and people.',
      '調査団は壁の小さな地図を見て、近くのエボラ川を選びました。実は最も近い川ではなかったと後に分かりますが、趣旨は正しいものでした。現在のWHOの命名指針は、地名も人名も避けるよう求めています。'), 'n.count'),
    'n.count': scene(T(
      '11 月 5 日之後，沒有再出現新的死者。你們等了兩個最長潛伏期，再走了一遍村莊。',
      'After 5 November there are no more deaths. You wait out two of the longest incubation periods and walk the villages once more.',
      '11月5日を最後に、新たな死者は出ていません。最長潜伏期間の二倍を待ち、もう一度村々を歩きます。'),
    [
      pick('a', 'e.walk', T('走最後一個村莊', 'Walk to the last village', '最後の村へ歩く'), { requires: [gte('trust', 3), gte('evidence', 2)] }),
      pick('b', 'e.partial', T('走最後一個村莊', 'Walk to the last village', '最後の村へ歩く'), { requires: [gte('trust', 0), { var: 'trust', op: '<', value: 3 }] }),
      pick('b2', 'e.partial', T('走最後一個村莊', 'Walk to the last village', '最後の村へ歩く'), { requires: [gte('trust', 3), lt('evidence', 2)] }),
      pick('c', 'e.hidden', T('走最後一個村莊', 'Walk to the last village', '最後の村へ歩く'), { requires: [lt('trust', 0)] }),
    ], { mood: 'elegy' }),
    'e.walk': ending('e.walk', 'bittersweet', T('紗布之內', 'Inside the Gauze', 'ガーゼの内側'), T(
      '二百八十人死了。在最後一個村子，長老把路障搬開，請你們喝茶。修女站在門口，正把一張手寫的紙釘在新的消毒櫃上：每一位病人，一支針。\n\n這句話會需要很多年，才能傳到世界上每一間診所。',
      'Two hundred and eighty people have died. In the last village the elder rolls the logs aside and offers you tea. Back at the mission a sister is pinning a handwritten sheet to the new steriliser: one needle for each patient.\n\nIt will take many years for that sentence to reach every clinic in the world.',
      '二百八十人が亡くなりました。最後の村で、長老は丸太をどけ、お茶を出してくれます。伝道所では修道女が、新しい消毒棚に手書きの紙を貼っていました。患者一人に、針一本。\n\nこの一文が世界中の診療所に届くまでには、長い年月がかかります。'), [fx('trust', 4), fx('ipc', 4)]),
    'e.partial': ending('e.partial', 'grim', T('未填的格子', 'Blank Cells', '埋まらない欄'), T(
      '疫情結束了，但表格上還有許多空白。有些村莊說沒有人生病，可是地圖上的小路旁有新墳。你們知道病毒如何進入醫院，仍不知道它從哪裡來。飛機起飛時，你數著那些沒有名字的格子。',
      'The outbreak is over, but the tables still have gaps. Some villages reported no illness, though there were fresh graves beside the path. You know how the virus got through the hospital. You do not know where it came from. As the plane lifts off you count the cells without names.',
      '流行は終わりましたが、表には空欄が残っています。病人はいないと答えた村の小道の脇に、新しい墓がありました。病院での広がり方は分かりましたが、どこから来たのかは分からないままです。離陸する機内で、あなたは名前のない欄を数えます。'), [fx('trust', -1), fx('ipc', 2)]),
    'e.hidden': ending('e.hidden', 'catastrophic', T('夜裡的葬禮', 'Funerals by Night', '夜の葬儀'), T(
      '消息傳得比你們的車快：穿白衣的人會搶走死者。於是病人被藏起來，葬禮改在夜裡舉行。又過了三代傳播，疫情才在軍隊封鎖之下慢慢停止。\n\n你有正確的科學。你沒有得到使用它的許可。',
      'Word travels faster than your vehicle: the people in white steal the dead. So the sick are hidden and the funerals are held at night. The virus passes through three more generations before the outbreak dies away behind a military cordon.\n\nYou had the right science. You did not have permission to use it.',
      '噂は車より速く伝わりました。白い服の連中が死者を奪っていく、と。病人は隠され、葬儀は夜に行われます。軍の封鎖の中で流行がゆっくりと止まるまでに、感染はさらに三世代続きました。\n\n科学は正しかった。けれど、それを使う許しを得られなかったのです。'), [fx('trust', -8), fx('burialSafety', -4)]),
  },
  exhibits: {
    'x.map': map(T('本巴地區', 'The Bumba zone', 'ブンバ地域'), [2.6, 22.3], 120, [
      [2.823, 22.224, 'site', T('楊布庫教會醫院', 'Yambuku Mission Hospital', 'ヤンブク伝道病院')], [2.19, 22.47, 'control', T('本巴（機場、河港）', 'Bumba (airstrip, river port)', 'ブンバ（飛行場・河港）')],
      [2.9, 22.1, 'case', T('周邊村莊（示意）', 'Surrounding villages (schematic)', '周辺の村（模式）'), 20], [2.75, 22.35, 'case', T('周邊村莊（示意）', 'Surrounding villages (schematic)', '周辺の村（模式）'), 14]]),
    'x.cases': table(T('可判定來源的病例：接觸史', 'Cases with known history: type of contact', '接触歴の判明した症例'),
      [T('感染前的接觸', 'Contact before illness', '発病前の接触'), T('病例數', 'Cases', '症例数')], [
        [T('只有醫院注射', 'Injection only', '注射のみ'), 85], [T('只有與病人接觸', 'Contact with a patient only', '患者との接触のみ'), 149],
        [T('兩者皆有', 'Both', '両方'), 49], [T('不明或其他', 'Unknown or other', '不明・その他'), 5]],
      T('依 1978 年國際調查團報告整理。', 'After the International Commission report, 1978.', '国際調査団報告（1978年）による。')),
    'x.curve': epi(T('每週病例數（示意重建）', 'Weekly cases (illustrative reconstruction)', '週別症例数（模式的再構成）'), 'week', '1976-08-30', [3, 16, 52, 88, 81, 43, 20, 9, 5, 1], [[4, T('醫院關閉', 'Hospital closes', '病院閉鎖')], [6, T('調查團進駐', 'Commission arrives', '調査団到着')]]),
  },
  debrief: {
    history: T(
      '1976 年 9 月至 10 月，薩伊北部發生 318 例、280 死（88%）。楊布庫教會醫院每天只發五支針筒，在病人間重複使用；17 名員工中 13 人感染、11 人死亡，醫院於 9 月底、10 月初關閉。國際調查團走訪了五百多個村莊。幾乎同時，蘇丹恩札拉也爆發由另一種伊波拉病毒引起的疫情，284 例、151 死。病毒以附近的伊波拉河命名。',
      'In September and October 1976 there were 318 cases and 280 deaths (88%) in northern Zaire. Yambuku Mission Hospital issued five syringes a day and reused them between patients. Thirteen of its 17 staff were infected and 11 died; it closed around the turn of October. The International Commission visited more than 500 villages. At almost the same time a different Ebola virus caused 284 cases and 151 deaths around Nzara and Maridi in Sudan. The virus was named after the nearby Ebola River.',
      '1976年9月から10月にかけ、ザイール北部で318例・死亡280例（88%）が発生しました。ヤンブク伝道病院では一日五本の注射器を患者間で使い回しており、職員17人中13人が感染、11人が死亡し、9月末から10月初めに閉鎖されました。国際調査団は五百以上の村を訪ねています。ほぼ同時期に、スーダンのンザラ周辺でも別種のエボラウイルスにより284例・死亡151例の流行が起きました。ウイルス名は近くのエボラ川に由来します。'),
    lessons: [
      T('沒有感染管制的醫療機構會成為放大器。安全注射是最便宜的疫情防治。', 'Without infection control a health facility becomes an amplifier. Safe injection is the cheapest outbreak control there is.', '感染管理のない医療施設は増幅装置になります。安全な注射は最も安価な流行対策です。'),
      T('社區往往在外援抵達前就有自己的隔離智慧，先問，再教。', 'Communities often have their own isolation practices before outsiders arrive. Ask before you teach.', '外部の支援が来る前から、地域は独自の隔離の知恵を持っていることがあります。教える前に尋ねましょう。'),
      T('疾病命名會留下烙印，應避開地名與人名。', 'Disease names leave marks. Avoid places and people.', '病名は烙印を残します。地名や人名は避けるべきです。'),
    ],
    sources: ['International Commission. Ebola haemorrhagic fever in Zaire, 1976. Bull WHO , 1978', 'WHO/International Study Team. Ebola haemorrhagic fever in Sudan, 1976. Bull WHO , 1978', 'Breman JG et al. J Infect Dis , 2016', 'Piot P. No Time to Lose, 2012'],
    dramatized: T(
      '人物對話、葬禮場景與團隊爭論為創作。每週曲線是示意重建，總數與形狀參考報告，但非原始數字。真實調查並未出現「軍隊封鎖下又三代傳播」的情節。',
      'Dialogue, the funeral scene and the team debate are invented. The weekly curve is an illustrative reconstruction guided by the report, not its data. The ending with three more generations behind a military cordon did not happen.',
      '会話、葬儀の場面、調査団の議論は創作です。週別曲線は報告書を参考にした模式的な再構成で、原データではありません。軍の封鎖下で三世代の感染が続いた結末は、現実には起きていません。'),
  },
};
