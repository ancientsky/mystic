// Taiwan under Japanese rule, from 1896: plague arrives at Anping, and twenty years of rats, ports and household registers.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, doc, table, timeline } from '../dsl.js';

export default {
  id: 'cf.tw-plague-1896', kind: 'historical', structure: 'gate',
  era: { year: 1896, place: T('台灣安平與台南', 'Anping and Tainan, Taiwan', '台湾・安平および台南'), lat: 23.0, lon: 120.16 },
  title: T('從港口進來的東西', 'What Came In Through the Port', '港から入ってきたもの'),
  subtitle: T('台灣鼠疫，1896–1917', 'Plague in Taiwan, 1896–1917', '台湾のペスト、1896〜1917年'),
  teaser: T(
    '一艘戎克船靠岸，船艙裡有米、有布，也有老鼠。接下來二十年，這座島學會了一件事：防疫是一件要走進每一戶人家的工作。',
    'A junk ties up at the quay with rice, cloth and rats in its hold. For the next twenty years the island learns one thing: that controlling disease means walking into every house.',
    '一隻のジャンク船が接岸します。船倉には米と布、そして鼠がいました。この島はそれから二十年をかけて、一つのことを学びます。防疫とは、一軒ずつ家に入っていく仕事だということを。'),
  pov: T('台灣總督府防疫系統中的本地防疫人員', 'A local sanitary officer within the colonial administration\'s plague service', '総督府の防疫体制のなかで働く現地の防疫担当者'),
  difficulty: 4, minutes: 13, tags: ['plague', 'ports', 'quarantine', 'history', 'taiwan', 'colonial', 'ethics'],
  vars: { science: 0, consent: 0 },
  start: 'n.anping',
  nodes: {
    'n.anping': scene(T(
      '1896 年，安平。幾名碼頭附近的居民發高燒，鼠蹊部腫起拳頭大的硬塊，兩三天內死亡。\n\n前一年，廈門正在鼠疫流行。船每天都在兩地之間往返。',
      '1896, Anping. Several residents near the docks fall ill with high fever and swellings the size of a fist in the groin, dying within two or three days.\n\nThe year before, plague had been epidemic in Amoy. Ships pass between the two ports every day.',
      '1896年、安平。埠頭近くの住民が高熱を出し、鼠径部に拳ほどの硬い腫れができ、二、三日で死亡します。\n\n前年、厦門ではペストが流行していました。船は毎日、両港のあいだを往復しています。'),
    go('d.sign'), { mood: 'crisis', show: ['x.clinical'] }),
    'd.sign': deduce('single', T('臨床表現最符合哪一種疾病？', 'Which disease do these findings fit?', 'この所見に最も合致する疾患はどれでしょうか。'), [
      ['chol', '霍亂', 'Cholera', 'コレラ'],
      ['plague', '腺鼠疫', 'Bubonic plague', '腺ペスト'],
      ['typh', '傷寒', 'Typhoid fever', '腸チフス'],
    ], 'plague', T(
      '突發高燒、劇痛的淋巴結腫（腺腫）、極短的病程，加上來自流行地區的船運——腺鼠疫。這種病由鼠蚤叮咬傳播，病人周圍常先出現死鼠。',
      'Sudden high fever, an exquisitely painful swollen lymph node, a very short illness, and shipping from an area where the disease is epidemic: bubonic plague. It is carried by the bite of rat fleas, and dead rats often appear before the human cases.',
      '突然の高熱、激痛を伴うリンパ節の腫脹（腺腫）、きわめて短い経過、そして流行地からの船。腺ペストです。鼠に寄生するノミの刺咬で伝播し、患者より先に死んだ鼠が現れることがよくあります。'), 'n.rats'),
    'n.rats': scene(T(
      '你到病家附近查看。米店的角落有死老鼠，倉庫的樑上有鼠路，廚房地板下是中空的。鄰居說，這幾天死老鼠特別多。\n\n北里柴三郎與耶爾森於 1894 年在香港分離出鼠疫桿菌；鼠、蚤、人之間的傳播鏈在這個年代還正在被確立。但「死鼠多的地方人就會病」，碼頭工人早就知道。',
      'You look around the houses where the cases occurred. Dead rats in the corner of a rice shop, rat runs along the warehouse beams, a hollow space under the kitchen floor. Neighbours say there have been unusually many dead rats.\n\nKitasato and Yersin isolated the plague bacillus in Hong Kong in 1894; the chain from rat to flea to human is still being established in these years. But the dock workers have long known that where there are dead rats, people fall ill.',
      '患者の出た家の周りを見て回ります。米屋の隅には死んだ鼠、倉庫の梁には鼠の通り道、台所の床下は空洞になっています。近所の人は、この数日、死んだ鼠がやけに多いと言います。\n\n北里柴三郎とイェルサンが香港でペスト菌を分離したのは1894年。鼠・ノミ・ヒトの伝播の鎖は、この時代なお確立の途上にありました。しかし「死んだ鼠が多い所では人が病む」ことを、埠頭の労働者はとうに知っています。'),
    [
      pick('rat', 'n.port', T('以鼠為中心：捕鼠、檢驗鼠體、改善房屋結構與倉儲', 'Make the rat the centre: catch rats, examine them, change how houses and warehouses are built', '鼠を中心に据える。捕鼠、鼠体の検査、家屋と倉庫の構造の改善'), { add: { science: 2 } }),
      pick('miasma', 'n.port', T('以空氣與污穢為中心：大規模焚燒與消毒', 'Make foul air the centre: burning and disinfection on a large scale', '空気と汚穢を中心に据える。大規模な焼却と消毒')),
    ], { mood: 'tension', show: ['x.rats'] }),
    'n.port': scene(T(
      '要防止下一船再帶進來，需要港口檢疫：船舶申報、病人隔離、貨物與船艙處理、船員健康檢查。\n\n商人反對：一艘船停三天，貨就爛了。',
      'To stop the next ship bringing it in you need quarantine at the port: declarations, isolation of the sick, treatment of cargo and holds, inspection of crews.\n\nThe merchants object. Three days at anchor and the cargo spoils.',
      '次の船が持ち込むのを防ぐには、港での検疫が要ります。船舶の申告、病者の隔離、貨物と船倉の処理、乗員の健康検査。\n\n商人は反対します。三日止められれば、荷が傷むのだ、と。'),
    go('d.port'), { mood: 'tension' }),
    'd.port': deduce('multi', T('港口檢疫要有效，必須包含哪些？（可複選）', 'What must effective port quarantine include? (Select all that apply)', '港での検疫を有効にするには、何が必要でしょうか（複数選択）。'), [
      ['decl', '船舶健康申報與出港地疫情資訊', 'Health declarations and knowledge of conditions at the port of departure', '船の健康申告と、出港地の流行状況の把握'],
      ['rodent', '防鼠措施：繫纜擋鼠板、艙內滅鼠、貨物處理', 'Rodent measures: rat guards on mooring lines, deratting of holds, handling of cargo', '防鼠措置。係留索の鼠返し、船倉の駆鼠、貨物の処理'],
      ['care', '對被留置者提供食宿與醫療，否則他們會逃避檢疫', 'Food, shelter and care for those detained, or they will evade quarantine', '留め置かれた人への食事・宿泊・医療。なければ検疫を逃れる'],
      ['ban', '永久禁止所有船舶入港', 'A permanent ban on all shipping', 'すべての船舶の入港を恒久的に禁止する'],
    ], ['decl', 'rodent', 'care'], T(
      '檢疫的成敗往往不在法規，而在被留置者的處境。沒有食宿與醫療的隔離，會讓人想盡辦法躲開登記——這是一百多年來不曾改變的道理。',
      'Quarantine usually fails not in its rules but in the condition of those detained. Isolation without food, shelter and care drives people to avoid being registered at all. That has not changed in more than a century.',
      '検疫の成否は規則よりも、留め置かれる人の境遇に左右されます。食事も宿も医療もない隔離は、人を登録逃れへ向かわせます。これは百年以上変わらない道理です。'), 'n.house'),
    'n.house': scene(T(
      '陸上的工作更深入：以保甲為單位，逐戶檢查、申報病人、清掃、改建。還有獎金收購老鼠——交一隻鼠，給一份錢。\n\n這套制度有效，也嚴厲。有人因為家人被強制帶走而把病人藏在床下；有人因為房子被認定不合格而失去生計。',
      'Ashore the work goes deeper: through the household registration system, house-to-house inspection, notification of the sick, cleaning, rebuilding. And a bounty for rats, so much a head.\n\nThe system works, and it is harsh. A family hides a sick relative under the bed because the last one was taken away. A man loses his livelihood when his house is condemned.',
      '陸上の作業はさらに踏み込みます。保甲を単位とした戸別検査、病者の届出、清掃、改築。そして鼠の買い上げ。一匹いくらの懸賞金です。\n\nこの制度は効果を上げ、同時に厳しいものでした。家族を強制的に連れて行かれたために、病人を寝台の下に隠す家もあり、家屋が不合格とされて生計を失う人もいます。'),
    [
      pick('persuade', 'n.hide', T('同時提供補償、治療與回家的路徑，讓通報不等於失去一切', 'Offer compensation, treatment and a way home, so that reporting does not mean losing everything', '補償、治療、帰る道筋を同時に用意し、届け出が「すべてを失うこと」にならないようにする'), { add: { consent: 2 } }),
      pick('force', 'n.hide', T('加重罰則，強制執行', 'Increase the penalties and enforce them', '罰則を重くし、強制的に執行する'), { add: { consent: -2 } }),
    ], { mood: 'crisis', show: ['x.measures'] }),
    'n.hide': scene(T(
      '有一戶人家三天沒開門。你站在門外，裡面有咳嗽聲。\n\n如果踹開門，今天的病人會被找到，明天起這條街沒有人會再開門。如果不進去，病人可能死在裡面，而鼠蚤仍在屋內。',
      'One house has not opened its door for three days. You stand outside and hear coughing within.\n\nBreak the door down and today\'s patient is found; from tomorrow nobody in this street opens a door again. Leave it and the patient may die in there, with the fleas still in the house.',
      'ある家は三日間、戸を開けていません。外に立つと、中から咳が聞こえます。\n\n戸を蹴破れば今日の患者は見つかりますが、明日からこの通りの誰も戸を開けなくなります。入らなければ、患者は中で死ぬかもしれず、ノミは家に残ったままです。'),
    [
      pick('door', 'n.pneumonic', T('請保正與鄰人一起，先談條件：治療、照顧家人、不沒收房屋', 'Go with the neighbourhood head and neighbours, and begin with terms: treatment, care for the family, no seizure of the house', '保正と近隣の人とともに行き、まず条件を示す。治療、家族の世話、家屋を取り上げないこと'), { add: { consent: 2, science: 1 } }),
      pick('break', 'n.pneumonic', T('依法破門', 'Force the door under the regulations', '規定に基づき戸を破る'), { add: { consent: -2 } }),
    ], { mood: 'crisis' }),
    'n.pneumonic': scene(T(
      '有一組病例不一樣：沒有腺腫，而是咳嗽、咳血、兩天內死亡，照顧他的人也病了。\n\n這是肺鼠疫。它不需要老鼠與跳蚤，人就能直接傳給人。',
      'One group of cases is different: no buboes, but cough, blood-streaked sputum, death within two days, and the people who nursed them fall ill too.\n\nThis is pneumonic plague. It needs neither rat nor flea; it passes from person to person.',
      '一群の患者は様子が違いました。腺腫はなく、咳と血痰があり、二日で死亡し、看病した人も発病します。\n\n肺ペストです。鼠もノミも介さず、ヒトからヒトへ直接うつります。'),
    go('d.pneu'), { mood: 'crisis' }),
    'd.pneu': deduce('single', T('面對肺鼠疫，最優先的措施是？', 'What matters most against pneumonic plague?', '肺ペストに対し、最優先すべき措置はどれでしょうか。'), [
      ['rats', '加倍捕鼠', 'Double the rat catching', '捕鼠を倍にする'],
      ['contact', '找出並監測接觸者、照顧者的呼吸道防護、病人單獨照護', 'Identify and monitor contacts, protect the airways of carers, nurse patients separately', '接触者の把握と監視、看護者の気道の防護、患者の個別看護'],
      ['burn', '焚燒整個街區', 'Burn the whole block', '街区ごと焼き払う'],
    ], 'contact', T(
      '腺鼠疫與肺鼠疫的傳播途徑不同，措施也必須不同。這是流行病學最基本的紀律：先確定傳播途徑，再決定要做什麼。',
      'Bubonic and pneumonic plague travel by different routes, so the measures differ. This is the first discipline of epidemiology: establish the route, then choose the measure.',
      '腺ペストと肺ペストでは伝播経路が異なり、措置も異なります。これは疫学の最も基本的な規律です。まず経路を定め、それから手段を選ぶこと。'), 'n.serum'),
    'n.serum': scene(T(
      '來自日本本土的血清與疫苗送到了，數量有限。醫師說，血清對早期病人也許有幫助，但效果不確定；疫苗的保護力與期限同樣不確定。\n\n在證據不足的年代，你要決定把有限的劑量給誰。',
      'Serum and vaccine arrive from Japan in limited quantity. The physicians say the serum may help a patient treated early, though the effect is uncertain, and the vaccine\'s protection and its duration are equally uncertain.\n\nIn an age of thin evidence you must decide who receives the few doses.',
      '内地から血清とワクチンが届きますが、量は限られています。医師は、血清は早期の患者には役立つかもしれないが効果は不確かで、ワクチンの防御力も持続期間も同様に不確かだと言います。\n\n証拠の乏しい時代に、限られた分量を誰に使うかを決めねばなりません。'),
    [
      pick('record', 'n.years', T('優先給接觸者與照護人員，並詳細記錄結果以便日後判斷', 'Give priority to contacts and carers, and record the results carefully so that they can be judged later', '接触者と看護にあたる者を優先し、のちに判断できるよう結果を詳細に記録する'), { add: { science: 2 } }),
      pick('claim', 'n.years', T('公開宣稱血清有效，以安定人心', 'Announce that the serum works, to steady the public', '人心を鎮めるため、血清は有効だと公表する'), { add: { consent: -1 } }),
    ], { mood: 'tension' }),
    'n.years': scene(T(
      '疫情不是一次，而是一波又一波，持續二十年。1901 年與 1904 年是兩個高峰。1904 年上半年，光是收購的老鼠就超過兩百六十萬隻。\n\n每一年都有人說：今年會是最後一年。',
      'The epidemic is not one event but wave upon wave over twenty years, with peaks in 1901 and 1904. In the first half of 1904 alone, more than 2.6 million rats were bought in.\n\nEvery year somebody says that this will be the last.',
      '流行は一度きりではなく、二十年にわたり波を重ねます。1901年と1904年が二つの山でした。1904年の上半期だけで、買い上げられた鼠は二百六十万匹を超えます。\n\n毎年、誰かが言います。今年が最後になるだろう、と。'),
    [
      pick('persist', 'n.last', T('把捕鼠、檢疫與戶口調查變成例行制度，長期維持', 'Make rat control, quarantine and household inspection permanent routine', '捕鼠、検疫、戸別調査を恒常的な制度として長く続ける'), { add: { science: 2 } }),
      pick('surge', 'n.last', T('每次爆發時再加強，平時放鬆', 'Intensify at each outbreak and relax in between', '流行のたびに強化し、平時は緩める')),
    ], { mood: 'elegy', show: ['x.years'] }),
    'n.last': scene(T(
      '1917 年之後，台灣的鼠疫沉寂了將近三十年。\n\n幾十年後的防疫工作者回頭看這段歷史，會同時看見兩件事：一套有效的疾病控制體系，以及它建立在殖民統治的強制力之上。兩件事都是真的，而且必須一起被記住。',
      'After 1917 plague falls silent in Taiwan for nearly thirty years.\n\nPublic health workers looking back decades later will see two things at once: an effective system of disease control, and the colonial coercion it rested on. Both are true, and both must be remembered together.',
      '1917年以降、台湾のペストは三十年近く沈黙します。\n\n数十年後の防疫従事者がこの歴史を振り返るとき、二つのことを同時に見ることになります。有効な疾病対策の体系と、それが植民地統治の強制力の上に成り立っていたこと。どちらも事実であり、ともに記憶されねばなりません。'),
    [
      pick('a', 'e.both', T('寫下你的結語', 'Write your closing note', '結びを書く'), { requires: [gte('science', 3), gte('consent', 2)] }),
      pick('b', 'e.efficient', T('寫下你的結語', 'Write your closing note', '結びを書く'), { requires: [gte('science', 3), lt('consent', 2)] }),
      pick('b2', 'e.efficient', T('寫下你的結語', 'Write your closing note', '結びを書く'), { requires: [lt('science', 3), gte('consent', 2)] }),
      pick('c', 'e.fear', T('寫下你的結語', 'Write your closing note', '結びを書く'), { requires: [lt('science', 3), lt('consent', 2)] }),
    ], { mood: 'elegy', show: ['x.timeline'] }),
    'e.both': ending('e.both', 'bittersweet', T('兩件事一起記住', 'Both Things, Remembered Together', '二つのことを、ともに'), T(
      '你寫下的結語有兩段。\n第一段：鼠疫的控制靠的是正確的傳播途徑知識、持續的港口檢疫、逐戶的偵測與鼠類管理，以及長達二十年不鬆手。\n第二段：它同時留下了被強制搬遷、被破門、被隔離而無人照顧的人。效率不是唯一的指標；一個會讓人躲起來的制度，最終會失去它要找的病人。\n\n後來的人把第一段學起來，也把第二段記下來。',
      'Your closing note has two paragraphs.\nThe first: plague was controlled by correct knowledge of its routes, sustained port quarantine, house-by-house detection, rodent management, and twenty years without letting go.\nThe second: it also left people evicted, doors broken, and the isolated uncared for. Efficiency is not the only measure. A system that makes people hide will in the end lose the patients it is looking for.\n\nThose who come after learn the first paragraph and remember the second.',
      'あなたの結びは二段落になりました。\n第一段。ペストを制したのは、伝播経路についての正しい知識、継続的な港湾検疫、戸別の探知、鼠の管理、そして二十年手を緩めなかったことです。\n第二段。それは同時に、立ち退かされた人、戸を破られた人、隔離されて世話をされなかった人を残しました。効率だけが尺度ではありません。人を隠れさせる制度は、最後には探していた患者を取り逃がします。\n\nのちの人は第一段を学び、第二段を記憶しました。'), [fx('surveillance', 4), fx('trust', 3)]),
    'e.efficient': ending('e.efficient', 'pyrrhic', T('有效，而且被記得是可怕的', 'Effective, and Remembered as Frightening', '有効で、しかも恐ろしいものとして記憶される'), T(
      '數字很好看：捕鼠數、檢查戶數、隔離人數。病例確實下降了。\n\n但「衛生」這兩個字在許多人的記憶裡，從此和破門、焚屋、被帶走的親人連在一起。幾十年後，當另一種疾病需要民眾主動通報時，這份記憶仍然在門後面。',
      'The figures look well: rats caught, houses inspected, people isolated. Cases did fall.\n\nBut the word "sanitation" is thereafter bound, in many memories, to broken doors, burned houses and relatives taken away. Decades later, when another disease needs people to come forward of their own accord, that memory is still behind the door.',
      '数字は立派です。捕獲した鼠の数、検査した戸数、隔離した人数。患者は確かに減りました。\n\nしかし「衛生」という言葉は、多くの人の記憶の中で、破られた戸、焼かれた家、連れて行かれた身内と結びつきます。数十年後、別の疾患が人々の自発的な申告を必要としたとき、その記憶はなお扉の向こうに残っていました。'), [fx('surveillance', 3), fx('trust', -4)]),
    'e.fear': ending('e.fear', 'grim', T('關起來的門', 'The Doors That Closed', '閉ざされた戸'), T(
      '沒有正確的傳播途徑知識，力氣花在焚燒與消毒；沒有民眾的配合，病人被藏在屋裡。疫情拖得更久，死得更多。\n\n強制可以打開一扇門，打不開一條街。',
      'Without knowing how it travelled, the effort went into burning and disinfecting; without the people, patients stayed hidden indoors. The epidemic ran longer and killed more.\n\nForce can open one door. It cannot open a street.',
      '伝播経路を正しく知らないまま、力は焼却と消毒に費やされます。住民の協力がなければ、患者は家の中に隠されます。流行は長引き、死者は増えました。\n\n強制は一枚の戸を開けられます。一本の通りは開けられません。'), [fx('trust', -5), fx('surveillance', -2)]),
  },
  exhibits: {
    'x.clinical': doc(T('臨床速記', 'Clinical note', '臨床メモ'), T(
      '腺鼠疫：突發高燒、寒顫、虛脫；一至數日內出現極度疼痛的淋巴結腫（腺腫），多見於鼠蹊、腋下或頸部；未治療者病程短、致死率高。\n敗血性鼠疫：無明顯腺腫而全身惡化。\n肺鼠疫：咳嗽、血痰、呼吸困難，可由人直接傳人，病程最短。\n\n在抗生素出現之前（1940 年代起），治療幾乎無能為力，防治的全部重量都落在阻斷傳播上。',
      'Bubonic plague: abrupt fever, rigors, prostration; within a day or several, an exquisitely painful swollen node in the groin, axilla or neck; untreated, the course is short and fatality high.\nSepticaemic plague: deterioration without an obvious bubo.\nPneumonic plague: cough, bloody sputum, breathlessness, person-to-person spread, the shortest course of all.\n\nBefore antibiotics, from the 1940s, treatment could do almost nothing, so the entire weight of control fell on interrupting transmission.',
      '腺ペスト：突然の発熱、悪寒戦慄、虚脱。一日から数日で鼠径部・腋窩・頸部に激痛を伴うリンパ節腫脹（腺腫）が出現。無治療では経過が短く致死率が高い。\n敗血症型：明らかな腺腫を欠いたまま全身状態が悪化する。\n肺ペスト：咳、血痰、呼吸困難。ヒトからヒトへ伝播し、経過は最も短い。\n\n抗菌薬が現れる1940年代以前、治療にできることはほとんどなく、対策の重みはすべて伝播の遮断にかかっていました。')),
    'x.rats': table(T('鼠、蚤、人', 'Rat, flea, human', '鼠・ノミ・ヒト'),
      [T('環節', 'Link', '環'), T('發生什麼', 'What happens', '何が起きるか'), T('可以做什麼', 'What can be done', 'できること')], [
        [T('船與貨', 'Ships and cargo', '船と貨物'), T('鼠隨船與貨物移動', 'Rats travel with ships and cargo', '鼠が船と貨物とともに移動する'), T('港口檢疫、擋鼠板、艙內滅鼠', 'Port quarantine, rat guards, deratting of holds', '港湾検疫、鼠返し、船倉の駆鼠')],
        [T('鼠群', 'Rat populations', '鼠の集団'), T('鼠間流行，死鼠增多', 'An epizootic; dead rats accumulate', '鼠の間で流行し、死鼠が増える'), T('捕鼠、斷絕食物與巢穴、建築改善', 'Catching, denying food and harbourage, better buildings', '捕鼠、餌と巣の遮断、建築の改善')],
        [T('鼠蚤', 'Rat fleas', '鼠のノミ'), T('宿主死亡後轉而叮人', 'When the host dies the flea turns to people', '宿主が死ぬとヒトを刺す'), T('住居環境處理、避免徒手處理死鼠', 'Treating dwellings; not handling dead rats bare-handed', '住居環境の処理、死鼠を素手で扱わない')],
        [T('人', 'People', 'ヒト'), T('腺鼠疫；少數轉為肺鼠疫後人傳人', 'Bubonic plague; a few become pneumonic and spread person to person', '腺ペスト。一部が肺型となりヒト‐ヒト感染する'), T('偵測、照護、接觸者監測、呼吸道防護', 'Detection, care, contact monitoring, respiratory protection', '探知、看護、接触者の監視、気道の防護')]]),
    'x.measures': doc(T('當年採取的主要措施（史料整理）', 'The principal measures used (from the record)', '当時の主な措置（史料より）'), T(
      '海港檢疫法規與檢疫所；船舶申報與留置。\n以保甲組織進行逐戶檢查與病家申報。\n懸賞收購老鼠並檢驗鼠體，用以偵測鼠間流行。\n大清潔法：定期全面清掃、消毒、垃圾與污水處理。\n病患隔離與病家處理；部分地區進行房屋改建與市區改正。\n\n這些措施在流行病學上的方向大致正確，但執行上伴隨強制，並與殖民統治的權力結構密不可分。',
      'Maritime quarantine law and quarantine stations; declarations and detention of ships.\nHouse-to-house inspection and notification through the household registration system.\nA bounty on rats, with examination of carcasses to detect epizootics.\nThe general cleaning regulations: periodic thorough cleaning, disinfection, refuse and sewage.\nIsolation of patients and treatment of their houses; in places, rebuilding and street improvement.\n\nThe epidemiological direction was broadly right, but enforcement was coercive and inseparable from the structure of colonial power.',
      '海港検疫の法規と検疫所。船舶の申告と留置。\n保甲組織による戸別検査と患家の届出。\n懸賞による鼠の買い上げと鼠体の検査（鼠間流行の探知）。\n大清潔法：定期的な一斉清掃、消毒、塵芥と汚水の処理。\n患者の隔離と患家の処理。地域により家屋の改築と市区改正。\n\n疫学的な方向はおおむね正しいものでしたが、執行は強制を伴い、植民地統治の権力構造と不可分でした。')),
    'x.years': table(T('病例與死亡（史料所載）', 'Cases and deaths (as recorded)', '患者と死亡（史料の記載）'),
      [T('期間', 'Period', '期間'), T('病例', 'Cases', '患者'), T('死亡', 'Deaths', '死亡')], [
        ['1897–1901', '10,175', '7,922'], ['1901', '4,496', '3,670'], ['1904', '4,494', '3,370'], ['1896–1909', '28,668', '22,857']],
      T('各列期間互相重疊，不可相加。病例數以當時的通報為準，被藏匿者不在其中。', 'The periods overlap and must not be added together. The counts are of notified cases; those who were hidden are not in them.', '各行の期間は重なるため合算できません。患者数は当時の届出によるもので、隠された人は含まれません。')),
    'x.timeline': timeline(T('二十年', 'Twenty years', '二十年'), [
      [T('1896 年', '1896', '1896年'), T('鼠疫自對岸經船運傳入，安平與台南出現病例', 'Plague arrives by ship from the mainland; cases at Anping and Tainan', '対岸から船で侵入し、安平・台南で患者が出る')],
      [T('1897–1901 年', '1897–1901', '1897〜1901年'), T('累計逾一萬例，死亡逾七千；港口檢疫與保甲制度建立', 'Over 10,000 cases and over 7,000 deaths; port quarantine and the household system established', '累計一万例超、死亡七千超。港湾検疫と保甲制度が整う')],
      [T('1904 年', '1904', '1904年'), T('第二個高峰；上半年收購老鼠逾 264 萬隻', 'The second peak; over 2.64 million rats bought in the first half-year', '第二の山。上半期に264万匹超の鼠を買い上げ')],
      [T('1917 年', '1917', '1917年'), T('最後一批病例；1918 年至 1945 年未再出現', 'The last cases; none from 1918 to 1945', '最後の患者。1918年から1945年までは発生なし')]]),
  },
  debrief: {
    history: T(
      '1896 年鼠疫經由船運自對岸傳入台灣，首先出現於安平一帶，其後二十餘年間反覆流行。史料記載 1897 至 1901 年累計 10,175 例、死亡 7,922 例；1896 至 1909 年累計 28,668 例、死亡 22,857 例，以 1901 年（4,496 例、3,670 死）與 1904 年（4,494 例、3,370 死）為兩個高峰。總督府採取海港檢疫、保甲逐戶檢查與申報、懸賞收購並檢驗老鼠（1904 年上半年逾 264 萬隻）、大清潔法與市區改正等措施。1918 年至 1945 年未再出現病例；1946 年港口檢疫一度停頓，鼠疫再度侵入（14 例），1948 年起未再有病例通報。這套體系在疾病控制上有效，但建立於殖民統治的強制力之上，兩者應同時被理解。',
      'Plague reached Taiwan by ship from the mainland in 1896, first at Anping, and recurred for more than twenty years. The record gives 10,175 cases and 7,922 deaths from 1897 to 1901, and 28,668 cases with 22,857 deaths from 1896 to 1909, with peaks in 1901 (4,496 cases, 3,670 deaths) and 1904 (4,494 cases, 3,370 deaths). The colonial government used maritime quarantine, house-to-house inspection and notification through the household registration system, a bounty on rats with examination of carcasses (over 2.64 million in the first half of 1904), general cleaning regulations and street improvement. No cases were recorded from 1918 to 1945; in 1946, when port quarantine had lapsed, plague entered again (14 cases), and none has been notified since 1948. The system was effective at controlling disease and rested on colonial coercion; both belong in any account of it.',
      '1896年、ペストが対岸から船で台湾に入り、まず安平一帯で発生し、その後二十年以上にわたり流行を繰り返しました。史料では1897〜1901年に10,175例・死亡7,922例、1896〜1909年に28,668例・死亡22,857例とされ、1901年（4,496例・3,670死）と1904年（4,494例・3,370死）が二つの山です。総督府は海港検疫、保甲による戸別検査と届出、懸賞による鼠の買い上げと鼠体検査（1904年上半期で264万匹超）、大清潔法、市区改正などを実施しました。1918年から1945年まで発生はなく、港湾検疫が途絶えた1946年に再び侵入しましたが（14例）、1948年以降は届出がありません。この体系は疾病対策として有効でしたが、植民地統治の強制力の上に成り立っていました。その両面を併せて理解する必要があります。'),
    lessons: [
      T('傳播途徑決定措施：腺鼠疫要處理鼠與蚤，肺鼠疫要處理人與呼吸道。', 'The route decides the measure: bubonic plague calls for rats and fleas, pneumonic plague for people and airways.', '経路が措置を決めます。腺ペストでは鼠とノミを、肺ペストではヒトと気道を扱います。'),
      T('沒有照顧與補償的隔離會讓人躲起來，最後失去的是偵測能力。', 'Isolation without care or compensation makes people hide, and what is lost in the end is detection.', 'ケアも補償もない隔離は人を隠れさせ、最後に失われるのは探知能力です。'),
      T('歷史上有效的強制手段，留下的不只是數字，也留下長期的不信任。', 'Coercive measures that worked leave behind more than numbers; they leave long-lasting distrust.', '効果を上げた強制的手段が残すのは数字だけではありません。長く続く不信も残します。'),
    ],
    sources: ['台灣總督府：台灣總督府統計書、防疫相關報告（1896–1917）', '范燕秋等：日治時期台灣鼠疫防治與公共衛生相關研究', 'Yersin A (1894), Kitasato S (1894): discovery of the plague bacillus', 'WHO. Plague manual: epidemiology, distribution, surveillance and control'],
    dramatized: T(
      '玩家角色、所有對話與個別場景（米店的死鼠、三天未開的門）為創作。病例表引自二手文獻所載史料，未逐筆核對原始統計書；1896–1909 年與 1897–1901 年的統計區間不同，不可相加。本案旨在同時呈現防疫技術與殖民強制的雙重性，不為任何強制手段背書。',
      'The player, all dialogue and individual scenes (the dead rats in the rice shop, the door unopened for three days) are invented. The table of cases is taken from secondary literature and has not been checked line by line against the original yearbooks; the 1896–1909 and 1897–1901 totals cover overlapping periods and must not be added together. The case is written to hold both the technical achievement and the colonial coercion in view, and endorses neither coercion nor its methods.',
      'プレイヤー、すべての会話、個々の場面（米屋の死鼠、三日間開かない戸）は創作です。患者数の表は二次文献によるもので、原統計書との逐一の照合はしていません。1896〜1909年と1897〜1901年の集計は期間が重なるため合算できません。本編は防疫技術と植民地的強制の両面を同時に示すためのもので、強制的手段を是とするものではありません。'),
  },
};
