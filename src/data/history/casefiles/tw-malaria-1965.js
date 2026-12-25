// Taiwan, 1946-1965: from a million cases a year to a WHO certificate, and what came after zero.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, doc, table, timeline } from '../dsl.js';

export default {
  id: 'cf.tw-malaria-1965', kind: 'historical', structure: 'threshold',
  era: { year: 1965, place: T('台灣屏東潮州', 'Chaozhou, Pingtung, Taiwan', '台湾・屏東県潮州'), lat: 22.55, lon: 120.54 },
  title: T('最後一片血片', 'The Last Blood Film', '最後の血液塗抹標本'),
  subtitle: T('台灣瘧疾根除，1946–1965', 'Malaria eradication in Taiwan, 1946–1965', '台湾のマラリア根絶、1946〜1965年'),
  teaser: T(
    '噴射隊的腳踏車後面綁著唧筒，一個村子一個村子噴過去。十幾年後，難的不是殺死蚊子，是證明沒有病例。',
    'The spray teams rode out with pumps strapped to their bicycles, village by village. Thirteen years on, the hard part is no longer killing mosquitoes. It is proving that there are no cases.',
    '噴霧班は自転車の荷台にポンプを括りつけ、村から村へ回りました。十数年後、難しいのはもう蚊を殺すことではありません。患者がいないと証明することです。'),
  pov: T('瘧疾研究所的防治技術人員', 'A technical officer at the malaria research institute', 'マラリア研究所の防疫技術者'),
  difficulty: 3, minutes: 12, tags: ['malaria', 'eradication', 'vector-control', 'surveillance', 'taiwan', 'success'],
  vars: { surv: 0, people: 0 },
  start: 'n.before',
  nodes: {
    'n.before': scene(T(
      '戰後初期的台灣，瘧疾是日常。發作的人躺在竹床上發抖，孩子的脾臟腫得摸得到。全島一年的病例數以百萬計。\n\n潮州的研究中心確認了一件關鍵的事：本地主要的病媒是矮小瘧蚊，而牠偏好停在室內的牆上。',
      'In the years after the war malaria is part of daily life in Taiwan. People shiver on bamboo beds; children\'s spleens can be felt through the skin. Cases across the island run into the millions each year.\n\nThe research centre at Chaozhou establishes one decisive fact: the principal vector here is Anopheles minimus, and it prefers to rest on walls indoors.',
      '戦後間もない台湾で、マラリアは日常の一部でした。人は竹の寝台で震え、子どもの脾臓は触れて分かるほど腫れています。島全体の患者数は年に百万単位でした。\n\n潮州の研究所が、決定的な事実を一つ突き止めます。この地の主要な媒介蚊はミニマスハマダラカで、屋内の壁に止まることを好むのです。'),
    go('d.vector'), { mood: 'calm', show: ['x.before'] }),
    'd.vector': deduce('single', T('「病媒偏好停在室內牆上」這項發現，為什麼能決定整個策略？', 'Why does "the vector rests on indoor walls" decide the whole strategy?', '「媒介蚊は屋内の壁に止まる」という発見が、なぜ戦略全体を決めるのでしょうか。'), [
      ['drain', '因為可以靠排乾所有水塘解決', 'Because draining every pond will solve it', 'すべての水たまりを干上がらせれば解決するから'],
      ['irs', '因為在牆面噴灑殘效殺蟲劑，就能持續殺死吸血後停留的母蚊，大幅縮短牠的壽命', 'Because residual spraying of walls kills blood-fed females as they rest, and shortens their lifespan drastically', '壁に残効性の殺虫剤を散布すれば、吸血後に止まる雌を継続的に殺し、寿命を大きく縮められるから'],
      ['net', '因為只要發蚊帳就夠了', 'Because handing out bed nets is enough', '蚊帳を配れば十分だから'],
    ], 'irs', T(
      '瘧原蟲在蚊子體內需要約十天以上才能發育到有感染力。只要母蚊活不到那麼久，傳播鏈就斷了。室內殘效噴灑不必殺光蚊子，只要讓牠們不夠長壽。',
      'The parasite needs ten days or more inside the mosquito before it can be passed on. If the female does not live that long, the chain breaks. Indoor residual spraying need not kill every mosquito, only keep them from growing old.',
      '原虫が感染力を持つまでには、蚊の体内で十日以上かかります。雌がそれほど長く生きられなければ、伝播の鎖は切れます。屋内残留噴霧は蚊を全滅させる必要はなく、長生きさせなければよいのです。'), 'n.attack'),
    'n.attack': scene(T(
      '1952 年起，全面噴灑展開。噴射隊把裝著藥液的唧筒放在腳踏車後架上，一村一村地噴。\n\n有人家裡供著祖先牌位，不願意讓陌生人進門；有人剛粉刷完牆壁；有人家的牛舍在屋後。噴灑隊的成敗，一半在化學，一半在敲門。',
      'From 1952 the spraying programme covers the island. Teams carry pumps on the carriers of their bicycles and work village by village.\n\nOne household has the ancestral tablets in the main room and will not let strangers in. Another has just whitewashed the walls. A third keeps the cattle behind the house. Half the success of a spray team is chemistry; the other half is knocking on doors.',
      '1952年から、全島での噴霧が始まります。班員は自転車の荷台にポンプを載せ、村を一つずつ回りました。\n\n正間に位牌を祀っていて他人を入れたがらない家、壁を塗り替えたばかりの家、裏に牛小屋のある家。噴霧班の成否は、半分が化学、もう半分は戸をたたくことにかかっています。'),
    [
      pick('explain', 'n.cover', T('先與村長、保甲與地方醫師合作，說明噴灑的意義與補救方式', 'Work through the village head, local leaders and doctors, explaining what the spraying does and what can be put right afterwards', '村長や地域の有力者、地元の医師と組み、噴霧の意味と後始末の方法を説明する'), { add: { people: 2 } }),
      pick('push', 'n.cover', T('依規定強制噴灑，進度最重要', 'Spray under the regulations; coverage is what counts', '規定に基づき強制的に噴霧する。進捗が何より重要だ'), { add: { people: -1 } }),
    ], { mood: 'tension' }),
    'n.cover': scene(T(
      '幾年之內，學童的脾腫率與帶原率大幅下降。噴灑隊走過的地方，發燒的人變少了。\n\n然後，進度報表上出現一個問題：病例數已經低到不能用「下降幅度」來管理了。接下來要管理的，是「每一個病例」。',
      'Within a few years spleen rates and parasite rates among schoolchildren fall steeply. Where the teams have been, there are fewer fevers.\n\nThen a problem appears in the returns: the numbers are now too low to manage by percentage falls. From here on, what must be managed is each individual case.',
      '数年のうちに、学童の脾腫率と原虫保有率は大きく下がりました。噴霧班が回った地域では、発熱する人が減っていきます。\n\nやがて報告に一つの問題が現れます。患者数が低くなりすぎ、「減少率」では管理できなくなったのです。これからは、一例ずつを管理することになります。'),
    go('d.phase'), { show: ['x.phases'] }),
    'd.phase': deduce('order', T('把根除計畫的四個階段依先後排序', 'Put the four phases of an eradication programme in order', '根絶計画の四つの段階を順に並べてください'), [
      ['consol', '肅清期：逐例偵測、治療與調查', 'Consolidation: detect, treat and investigate every case', '固定期：一例ごとに探知・治療・調査する'],
      ['maint', '保全期：維持監測，防範境外移入再傳播', 'Maintenance: keep surveillance to prevent re-establishment from imported cases', '維持期：監視を続け、輸入例からの再定着を防ぐ'],
      ['prep', '準備期：調查病媒、建立組織與訓練', 'Preparatory: study the vector, build the organisation, train', '準備期：媒介蚊を調べ、組織をつくり、訓練する'],
      ['attack', '攻擊期：全面室內殘效噴灑', 'Attack: island-wide indoor residual spraying', '攻撃期：全島での屋内残留噴霧'],
    ], ['prep', 'attack', 'consol', 'maint'], T(
      '攻擊期靠的是人力與藥劑，肅清期靠的是血片與腳。很多國家在攻擊期之後鬆手，病例就回來了——根除計畫真正的難關在後半段。',
      'The attack phase runs on manpower and insecticide; consolidation runs on blood films and legs. Many countries relaxed after the attack phase and the disease returned. The real difficulty of eradication lies in the second half.',
      '攻撃期を支えるのは人手と薬剤、固定期を支えるのは血液標本と足です。攻撃期のあとで手を緩め、患者が戻った国は少なくありません。根絶計画の本当の難所は後半にあります。'), 'n.consol'),
    'n.consol': scene(T(
      '肅清期的日常是這樣：各地衛生所與配合的醫師，對每一位發燒病人採血片；血片送到實驗室鏡檢；只要有一片陽性，就要去那個村子，問那一家人，查附近有沒有其他人發燒。\n\n一年可能要看幾十萬片血片，為了找出幾十個病例。',
      'Consolidation looks like this. Health stations and cooperating doctors take a blood film from every patient with a fever; the films go to the laboratory; one positive film sends somebody to that village, to that household, to ask whether anyone else has a fever.\n\nHundreds of thousands of films may be read in a year to find a few dozen cases.',
      '固定期の日常はこうです。保健所と協力医が発熱患者すべてから血液標本を採り、検査室へ送って鏡検する。一枚でも陽性が出れば、その村へ行き、その家を訪ね、近くに発熱者がいないかを調べる。\n\n年に何十万枚もの標本を読み、見つかるのは数十例です。'),
    [
      pick('invest', 'n.resist', T('維持血片監測網與逐例調查，即使看起來很浪費', 'Keep the film network and case investigations going, however wasteful they look', '無駄に見えても、血液標本の監視網と一例ごとの調査を維持する'), { add: { surv: 2 } }),
      pick('cut', 'n.resist', T('病例這麼少，縮減採血與人力', 'With so few cases, cut back the sampling and the staff', '患者がこれだけ少ないのだから、採血と人員を縮小する'), { add: { surv: -2 } }),
    ], { mood: 'calm', show: ['x.slides'] }),
    'n.resist': scene(T(
      '肅清期還有兩件讓人不安的事。第一，有些地區的病媒對藥劑的敏感度在改變；第二，有些病人並沒有完整服完治療的藥。\n\n一位同事說：只要再噴兩年，就沒事了。另一位說：噴灑只是手段，我們真正的目標是讓每一個病例都被找到。',
      'Two things trouble the consolidation phase. The vector\'s susceptibility to the insecticide is changing in some districts, and some patients do not finish their treatment.\n\nOne colleague says two more years of spraying will settle it. Another says spraying is only a means: the goal is that every case is found.',
      '固定期には不安材料が二つあります。一部の地域で媒介蚊の薬剤感受性が変化していること。そして、治療薬を飲みきらない患者がいることです。\n\nある同僚は、あと二年噴けば片がつくと言います。別の同僚は、噴霧は手段にすぎず、目標はすべての患者が見つかることだと言います。'),
    [
      pick('both', 'n.imported', T('兩者並行：監測抗藥性與服藥完成率，並維持逐例調查', 'Do both: watch resistance and treatment completion, and keep investigating every case', '双方を進める。耐性と服薬完了率を監視しつつ、一例ごとの調査を続ける'), { add: { surv: 1, people: 1 } }),
      pick('spray', 'n.imported', T('集中資源在噴灑', 'Concentrate on spraying', '噴霧に資源を集中する')),
    ], { mood: 'tension' }),
    'n.imported': scene(T(
      '一位從東南亞回來的工人發燒了，血片陽性。這是境外移入。\n\n問題不是他，是他住的那個村子：那裡還有瘧蚊，只要有人被叮，鏈就會重新接上。',
      'A worker back from Southeast Asia has a fever, and his film is positive. The case is imported.\n\nHe is not the problem. The village he lives in is: there are still anopheline mosquitoes there, and if one bites him, the chain is joined again.',
      '東南アジアから戻った労働者が発熱し、標本が陽性でした。輸入例です。\n\n問題は彼ではありません。彼の住む村です。そこにはまだハマダラカがおり、誰かが刺されれば、鎖はまたつながります。'),
    [
      pick('ring', 'n.lastvillage', T('立刻治療、周邊採血、評估病媒密度，必要時局部噴灑', 'Treat at once, take films around him, assess vector density and spray locally if needed', '直ちに治療し、周辺で採血し、媒介蚊の密度を評価し、必要なら局所噴霧を行う'), { add: { surv: 2, people: 1 } }),
      pick('treat', 'n.lastvillage', T('治療病人即可', 'Treating the patient is enough', '患者を治療すれば十分だ')),
      pick('network', 'n.network', T('啟動鏡檢網絡：由各地衛生所一週內回報所有發燒病人的血片結果', 'Call in the microscopy network: every health station reports films from all fever patients within a week', '鏡検の網を動かす。各地の保健所が一週間以内に発熱患者の標本の結果を報告する'), { requires: [gte('surv', 3)], hint: T('只有在鏡檢網絡還維持著的時候，這個選項才存在', 'This option exists only while the microscopy network is still standing', '鏡検の網が保たれている間だけ、この選択肢は存在します') }),
    ], { mood: 'tension' }),
    'n.network': scene(T(
      '一週之內，兩百多個衛生所回報了血片結果。其中一張來自鄰村的孩子：陽性，而且他沒有出過國。\n\n這張血片沒有出現在任何通報表上，因為那個孩子只是發燒，沒有人覺得需要通報。網絡找到了它，因為網絡看的是所有發燒的人，不是所有通報的人。',
      'Within a week more than two hundred health stations report their films. One of them is from a child in the next village: positive, and he has never left the country.\n\nThat film appears on no notification form, because the child merely had a fever and nobody thought it needed reporting. The network found it, because a network looks at everyone with a fever, not at everyone who was notified.',
      '一週間のうちに二百を超える保健所が標本の結果を報告します。そのうちの一枚は隣村の子どものものでした。陽性で、しかも彼は一度も国外へ出ていません。\n\nこの標本はどの届出書にも現れていません。その子はただ発熱しただけで、誰も届け出が要るとは思わなかったからです。網がそれを見つけたのは、網が見るのが届け出られた人ではなく、熱のあるすべての人だからです。'),
    go('n.lastvillage', T('繼續', 'Continue', '続ける'), { add: { surv: 2, people: 1 } }), { mood: 'tension' }),
    'n.lastvillage': scene(T(
      '肅清期的最後一年，最後幾個陽性血片出現在同一個山區鄉。你親自走了一趟：那裡的人到外地工作，回家時帶著原蟲，而村子四周的溪流正適合矮小瘧蚊。\n\n要讓最後一個村子歸零，靠的不是全島政策，是認識那條溪與那幾戶人家。',
      'In the last year of consolidation the remaining positive films come from one mountain township. You go yourself. People there work away from home and return carrying the parasite, and the streams around the village suit Anopheles minimus well.\n\nBringing the last village to zero is not a matter of national policy. It is a matter of knowing that stream and those few households.',
      '固定期の最終年、残った陽性標本は同じ山間の郷から出ていました。あなたは自ら足を運びます。住民は出稼ぎから原虫を持ち帰り、村を囲む渓流はミニマスハマダラカに好適でした。\n\n最後の一村をゼロにするのは、全島の政策ではありません。あの渓流と、あの数軒を知ることです。'),
    go('n.cert', T('留下來把那幾戶走完', 'Stay and finish those households', 'その数軒を回りきる'), { add: { people: 1, surv: 1 } }), { mood: 'calm' }),
    'n.cert': scene(T(
      '1965 年 12 月 4 日，世界衛生組織頒發瘧疾根除登錄證書。\n\n慶祝的場合上，有人問：那我們是不是可以把這些人力調去做別的？',
      'On 4 December 1965 the World Health Organization issues the certificate registering Taiwan as malaria-free.\n\nAt the celebration somebody asks whether the staff can now be moved to other work.',
      '1965年12月4日、世界保健機関がマラリア根絶の登録証書を交付します。\n\n祝賀の席で、誰かが尋ねます。この人員は、もう別の仕事に回してよいのでしょうか。'),
    go('d.after'), { mood: 'hope', show: ['x.timeline'] }),
    'd.after': deduce('multi', T('根除之後，哪些能力必須留著？（可複選）', 'After eradication, which capacities must be kept? (Select all that apply)', '根絶後も残すべき能力はどれでしょうか（複数選択）。'), [
      ['lab', '鏡檢與分子診斷能力', 'Microscopy and molecular diagnosis', '鏡検と分子診断の能力'],
      ['ento', '病媒監測：蚊種、密度與分布', 'Entomological surveillance: species, density, distribution', '昆虫学的監視。蚊種、密度、分布'],
      ['drug', '抗瘧藥物儲備與治療指引', 'Antimalarial stockpiles and treatment guidance', '抗マラリア薬の備蓄と治療指針'],
      ['none', '什麼都不必留，已經根除了', 'Nothing; it has been eradicated', '何も残す必要はない。根絶したのだから'],
    ], ['lab', 'ento', 'drug'], T(
      '根除的是本土傳播，不是蚊子，也不是世界其他地方的瘧疾。台灣至今仍每年有境外移入病例；維持診斷能力與病媒監測，是讓它們停在「移入」而不變成「本土」。',
      'What was eradicated is local transmission, not the mosquitoes, and not malaria elsewhere. Taiwan still records imported cases every year. Keeping diagnosis and vector surveillance is what keeps them imported rather than local.',
      '根絶されたのは国内伝播であって、蚊でも、世界のマラリアでもありません。台湾では今も毎年、輸入例が報告されます。診断能力と媒介蚊の監視を保つことが、それを「輸入」のまま「国内」にさせない手立てです。'), 'n.legacy'),
    'n.legacy': scene(T(
      '瘧疾研究所的人員與網絡沒有解散，而是轉向其他傳染病的防治：檢驗、疫調、噴灑、衛生教育。那套「一例一調查」的習慣，被帶進了往後數十年的防疫工作。\n\n你在交接清冊的最後一頁簽名。',
      'The institute\'s people and its network are not disbanded but turned to other diseases: laboratory work, field investigation, spraying, health education. The habit of investigating every single case goes with them into the decades that follow.\n\nYou sign the last page of the handover inventory.',
      '研究所の人員と組織は解散せず、ほかの感染症対策へ振り向けられました。検査、疫学調査、噴霧、衛生教育。「一例ごとに調査する」という習慣も、その後数十年の防疫業務へ受け継がれます。\n\nあなたは引継ぎ目録の最後のページに署名します。'),
    [
      pick('a', 'e.kept', T('交出鑰匙', 'Hand over the keys', '鍵を引き渡す'), { requires: [gte('surv', 3), gte('people', 2)] }),
      pick('b', 'e.thin', T('交出鑰匙', 'Hand over the keys', '鍵を引き渡す'), { requires: [gte('surv', 3), lt('people', 2)] }),
      pick('b2', 'e.thin', T('交出鑰匙', 'Hand over the keys', '鍵を引き渡す'), { requires: [lt('surv', 3), gte('people', 2)] }),
      pick('c', 'e.return', T('交出鑰匙', 'Hand over the keys', '鍵を引き渡す'), { requires: [lt('surv', 3), lt('people', 2)] }),
    ], { mood: 'elegy' }),
    'e.kept': ending('e.kept', 'triumphant', T('證書與習慣', 'A Certificate and a Habit', '証書と、習慣'), T(
      '證書掛在牆上，但真正留下來的是習慣：每一個發燒都值得一片血片，每一片陽性都值得一趟路。\n\n半個世紀後，台灣仍在瘧疾保全期，實驗室仍備有診斷能力與藥物。而當年那些踩著腳踏車、後架綁著唧筒的人，教會了後來的每一代疫調人員一件事：防疫的單位是一個家庭、一扇門。',
      'The certificate hangs on the wall, but what really remains is a habit: every fever deserves a blood film, and every positive film deserves a journey.\n\nHalf a century later Taiwan is still in the maintenance phase, with diagnosis and drugs kept ready. And the people who rode out with pumps on their bicycle carriers taught every later generation of investigators one thing: the unit of public health is a household, and a door.',
      '証書は壁に掛かっていますが、本当に残ったのは習慣です。発熱には一枚の血液標本を、陽性の一枚には一度の訪問を。\n\n半世紀後も台湾はマラリアの維持期にあり、検査室は診断能力と薬を備えています。そして、自転車の荷台にポンプを括りつけて走った人々は、のちのすべての疫学調査員に一つのことを教えました。公衆衛生の単位は、一つの家庭であり、一枚の扉である、と。'), [fx('surveillance', 5), fx('trust', 4)]),
    'e.thin': ending('e.thin', 'bittersweet', T('薄下來的網', 'A Thinner Net', '薄くなった網'), T(
      '根除達成了，但維持的人力一年比一年少。境外移入個案偶爾會晚幾天才被診斷出來；每一次都沒有造成本土傳播，每一次也都讓人冒一身冷汗。\n\n成功的制度最大的敵人，是成功本身。',
      'Eradication holds, but the staff kept for maintenance dwindle year by year. Now and then an imported case is diagnosed a few days late. Each time nothing follows; each time it is a cold sweat.\n\nThe great enemy of a successful programme is its own success.',
      '根絶は保たれましたが、維持にあてる人員は年々減っていきます。ときおり輸入例の診断が数日遅れます。そのたびに国内伝播には至りませんが、そのたびに冷や汗をかくことになります。\n\n成功した制度の最大の敵は、その成功そのものです。'), [fx('surveillance', 1)]),
    'e.return': ending('e.return', 'grim', T('回來的路', 'The Way Back', '戻ってくる道'), T(
      '鏡檢人力散了，病媒調查停了，藥品庫存過期沒有補。某一年，一位境外移入的病人在一個仍有瘧蚊的鄉鎮住了三個星期才被診斷出來；接著是他的鄰居。\n\n重新建立根除需要十幾年。拆掉它只需要幾個預算年度。',
      'The microscopists disperse, vector surveys stop, the drug stock expires and is not replaced. One year an imported case lives for three weeks, undiagnosed, in a township where anophelines persist. Then a neighbour.\n\nIt took more than a decade to reach zero. It takes a few budget cycles to undo.',
      '鏡検の担い手は散り、媒介蚊の調査は止まり、薬の在庫は期限切れのまま補充されません。ある年、輸入例の患者が、ハマダラカの残る郷鎮で三週間、診断されないまま暮らします。次に隣人が発病しました。\n\nゼロに到達するには十数年かかりました。それを崩すのに必要なのは、いくつかの予算年度だけです。'), [fx('surveillance', -5), fx('reestablishment', 4)]),
  },
  exhibits: {
    'x.before': doc(T('根除前的台灣（背景）', 'Taiwan before eradication (background)', '根絶以前の台湾（背景）'), T(
      '日治時期即有瘧疾防治，戰後疫情再度升高。1950 年代初，年病例數估計以百萬計（常見引用為約 120 萬例），全島人口約七百餘萬。\n主要病媒：矮小瘧蚊，偏好室內棲息。\n美援與世界衛生組織支持下，於屏東潮州設立瘧疾研究機構，確立防治策略。',
      'Malaria control dates from the Japanese period; the disease rose again after the war. In the early 1950s annual cases were estimated in the millions, a figure of about 1.2 million being commonly cited, in a population of some seven million.\nPrincipal vector: Anopheles minimus, which rests indoors.\nWith American aid and WHO support, a malaria research institute was established at Chaozhou in Pingtung, where the strategy was settled.',
      'マラリア対策は日本統治期からありましたが、戦後に再び流行が高まりました。1950年代初めの年間患者数は百万単位と推計され、約120万例という数字がよく引用されます。当時の人口は七百万人余りでした。\n主要な媒介蚊：ミニマスハマダラカ。屋内に止まる習性があります。\n米国の援助とWHOの支援のもと、屏東県潮州にマラリア研究機関が設けられ、ここで方針が定められました。')),
    'x.phases': table(T('根除計畫的四個階段', 'The four phases', '根絶計画の四段階'),
      [T('階段', 'Phase', '段階'), T('時間', 'Period', '時期'), T('主要工作', 'Main work', '主な作業')], [
        [T('準備期', 'Preparatory', '準備期'), T('1946–1952', '1946–1952', '1946〜1952'), T('病媒調查、組織建立、人員訓練、試驗區', 'Vector studies, organisation, training, pilot areas', '媒介蚊調査、組織づくり、人員訓練、試験地区')],
        [T('攻擊期', 'Attack', '攻撃期'), T('1952–1958', '1952–1958', '1952〜1958'), T('全島室內殘效噴灑', 'Island-wide indoor residual spraying', '全島での屋内残留噴霧')],
        [T('肅清期', 'Consolidation', '固定期'), T('1958–1964', '1958–1964', '1958〜1964'), T('逐例偵測、治療與調查；血片監測網', 'Case detection, treatment and investigation; the blood film network', '一例ごとの探知・治療・調査、血液標本の監視網')],
        [T('保全期', 'Maintenance', '維持期'), T('1965 年起', 'from 1965', '1965年以降'), T('防範境外移入再傳播，維持診斷與病媒監測', 'Preventing re-establishment; keeping diagnosis and vector surveillance', '再定着の防止、診断と媒介蚊監視の維持')]]),
    'x.slides': table(T('數字的盡頭（各時期可得資料）', 'Toward the end of the numbers (figures available at each stage)', '数字の終わりへ（各時期の資料）'),
      [T('時期', 'When', '時期'), T('指標', 'Measure', '指標'), T('數值', 'Figure', '値')], [
        [T('1950 年代初', 'Early 1950s', '1950年代初め'), T('全島估計年病例', 'Estimated cases a year, whole island', '全島の推計年間患者数'), T('約 120 萬', 'About 1.2 million', '約120万')],
        ['1952', T('旗山試驗區學童原蟲率', 'Parasite rate in schoolchildren, Chishan pilot area', '旗山試験地区の学童の原虫率'), '52.28%'],
        ['1956', T('同一地區學童原蟲率', 'Same area', '同地区の学童の原虫率'), '6.88%'],
        [T('全面噴灑後', 'After full-coverage spraying', '全面噴霧の後'), T('全島確認病例', 'Confirmed cases, whole island', '全島の確認患者'), '533']],
      T('指標不同，不可直接相減；重點是量級，以及管理單位從「比率」變成「一個一個的人」。', 'The measures differ and cannot be subtracted from one another. What matters is the order of magnitude, and that the unit of work changes from a rate to a person.', '指標が異なるため単純な引き算はできません。重要なのは桁の違いと、管理の単位が「率」から「一人ひとり」へ変わることです。')),
    'x.timeline': timeline(T('走到零', 'The road to zero', 'ゼロまでの道'), [
      [T('1946 年', '1946', '1946年'), T('戰後防治工作重啟', 'Post-war control work resumes', '戦後の対策が再開')],
      [T('1952 年', '1952', '1952年'), T('全島室內殘效噴灑展開', 'Island-wide indoor residual spraying begins', '全島での屋内残留噴霧を開始')],
      [T('1958 年', '1958', '1958年'), T('進入肅清期，逐例偵測與調查', 'Consolidation phase: case-by-case detection and investigation', '固定期に入り、一例ごとの探知と調査へ')],
      [T('1965 年 12 月 4 日', '4 December 1965', '1965年12月4日'), T('世界衛生組織頒發根除登錄證書', 'WHO issues the certificate of registration as malaria-free', 'WHOが根絶登録証書を交付')],
      [T('之後', 'Since', 'その後'), T('保全期：每年仍有境外移入病例，無本土傳播', 'Maintenance: imported cases every year, no local transmission', '維持期：毎年輸入例はあるが、国内伝播はなし')]]),
  },
  debrief: {
    history: T(
      '台灣的瘧疾根除是公共衛生史上的成功案例。戰後在美援與世界衛生組織支持下，於屏東潮州設立瘧疾研究機構，確認矮小瘧蚊為主要病媒且偏好室內棲息，據此自 1952 年起展開全島 DDT 室內殘效噴灑（攻擊期），1958 年轉入以逐例偵測、治療與調查為核心的肅清期。1965 年 12 月 4 日獲世界衛生組織頒發瘧疾根除登錄證書。此後台灣進入保全期，每年仍有境外移入病例，但未再出現本土傳播。防治體系與人力其後轉投入其他傳染病防治工作。',
      'Taiwan\'s malaria eradication is one of the successes of public health history. With American aid and WHO support a malaria research institute was set up at Chaozhou in Pingtung, where Anopheles minimus was identified as the principal vector and shown to rest indoors. Island-wide DDT indoor residual spraying began in 1952 (the attack phase), and in 1958 the programme moved to consolidation, built on detecting, treating and investigating every case. On 4 December 1965 WHO issued the certificate registering Taiwan as malaria-free. Taiwan has been in the maintenance phase since, with imported cases every year but no re-established local transmission. The staff and structures were afterwards turned to other communicable diseases.',
      '台湾のマラリア根絶は、公衆衛生史に残る成功例です。戦後、米国の援助とWHOの支援のもと屏東県潮州にマラリア研究機関が設けられ、主要な媒介蚊がミニマスハマダラカであり屋内に止まる習性を持つことが確認されました。これに基づき1952年から全島でDDTの屋内残留噴霧（攻撃期）が行われ、1958年には一例ごとの探知・治療・調査を柱とする固定期へ移行します。1965年12月4日、WHOがマラリア根絶の登録証書を交付しました。以後、台湾は維持期にあり、毎年輸入例はあるものの国内伝播の再定着はありません。対策の人員と体制は、その後ほかの感染症対策へ振り向けられました。'),
    lessons: [
      T('先了解病媒的行為，策略才有槓桿：室內殘效噴灑奏效，是因為矮小瘧蚊停在牆上。', 'Understand the vector first and the strategy gains leverage: indoor spraying worked because this mosquito rests on walls.', 'まず媒介蚊の行動を理解すれば、戦略に梃子が生まれます。屋内噴霧が効いたのは、この蚊が壁に止まるからです。'),
      T('根除計畫最難的不是攻擊期，是逐例調查的肅清期與看似無事的保全期。', 'The hard part of eradication is not the attack phase but consolidation, case by case, and a maintenance phase in which nothing seems to happen.', '根絶計画の難所は攻撃期ではなく、一例ずつを追う固定期と、何も起きていないように見える維持期です。'),
      T('達成零之後仍須維持診斷、病媒監測與藥品；根除的是傳播，不是風險。', 'After zero, keep diagnosis, vector surveillance and drugs. What is eradicated is transmission, not risk.', 'ゼロの後も診断、媒介蚊の監視、薬を維持する必要があります。根絶されるのは伝播であって、リスクではありません。'),
    ],
    sources: ['衛生福利部／疾病管制署：台灣瘧疾防治與根除史料', 'WHO. Malaria eradication certification: Taiwan, 1965', 'Progress reports of the Taiwan Malaria Research Institute, Bull WHO (1950s)', 'Yip K (ed). Disease, Colonialism and the State: Malaria in Modern East Asian History, 2009'],
    dramatized: T(
      '玩家角色、對話與各場景為創作。病例數表彙整不同來源的不同指標，不是連續的年度統計；1950 年代初期的病例數在不同資料中以「約 120 萬例」最常被引用，確切數字與年份界定仍有出入。噴射隊的腳踏車與唧筒描述取自公開回顧報導。',
      'The player, the dialogue and the scenes are invented. The table of figures gathers different measures from different sources and is not a continuous annual series. For the early 1950s the figure of about 1.2 million cases is the one most often cited, though sources differ on the exact number and year. The bicycles and pumps come from published recollections.',
      'プレイヤー、会話、各場面は創作です。患者数の表は異なる資料の異なる指標をまとめたもので、連続した年次統計ではありません。1950年代初頭の患者数は「約120万例」という数字が最もよく引用されますが、正確な値と対象年は資料により異なります。自転車とポンプの描写は公表された回顧記事によります。'),
  },
};
