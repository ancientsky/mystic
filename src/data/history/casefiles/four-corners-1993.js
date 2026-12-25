// Four Corners, USA, 1993: healthy young adults drown in their own lungs; mice, rain and pinon nuts.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, doc, table, map, timeline } from '../dsl.js';

export default {
  id: 'cf.four-corners-1993', kind: 'historical', structure: 'deduction',
  era: { year: 1993, place: T('美國西南部四角地區', 'Four Corners, southwestern United States', 'アメリカ南西部フォー・コーナーズ'), lat: 35.53, lon: -108.74 },
  title: T('沒有名字的病毒', 'The Virus Without a Name', '名もなきウイルス'),
  subtitle: T('1993 年四角地區漢他病毒', 'Hantavirus in the Four Corners, 1993', '1993年フォー・コーナーズのハンタウイルス'),
  teaser: T(
    '一位長跑選手在去未婚妻葬禮的路上停止呼吸。他十九歲。未婚妻五天前以同樣的方式過世。',
    'A young distance runner stops breathing on the way to his fiancée\'s funeral. He was nineteen. She had died in the same way five days earlier.',
    '若い長距離ランナーが、婚約者の葬儀へ向かう途中で呼吸を止めました。十九歳。婚約者も五日前、同じように亡くなっていました。'),
  pov: T('州衛生局流行病學家，與印第安衛生服務署及 CDC 合作', 'State epidemiologist working with the Indian Health Service and CDC', 'インディアン保健局・CDCと協働する州の疫学者'),
  difficulty: 3, minutes: 12, tags: ['hantavirus', 'zoonosis', 'one-health', 'stigma', 'climate'],
  vars: { respect: 0, field: 0 },
  start: 'n.road',
  nodes: {
    'n.road': scene(T(
      '1993 年 5 月 14 日，新墨西哥州蓋洛普。急診室搶救了一個多小時。X 光片上，十九歲跑者的兩片肺全白了，像溺水的人。\n\n法醫打電話給你：「我四月也看過一個這樣的。年輕、健康，肺重得不得了，全是水。」他頓了一下，「他的未婚妻，今天本來要下葬。」',
      '14 May 1993, Gallup, New Mexico. They worked on him in the emergency room for more than an hour. On the film both lungs of the nineteen-year-old runner are white, like those of someone who has drowned.\n\nThe medical investigator calls you. "I saw one like this in April. Young, healthy, lungs heavy with fluid." He pauses. "His fiancée was to be buried today."',
      '1993年5月14日、ニューメキシコ州ギャラップ。救急室での蘇生は一時間を超えました。X線写真では、十九歳のランナーの肺が両側とも真っ白です。溺れた人のように。\n\n検視官から電話が入ります。「四月にも同じような例を見ました。若くて健康で、肺が水で重くなっていた」。少し間を置いて続けます。「彼の婚約者は、今日埋葬されるはずでした」'),
    go('n.search', T('打電話給附近每一家醫院', 'Call every hospital in the area', '周辺のすべての病院に電話する')), { mood: 'elegy' }),
    'n.search': scene(T(
      '一位印第安衛生服務署的內科醫師已經先做了這件事。幾天內，名單上有了五位：都年輕，都原本健康，先像感冒，幾小時內呼吸衰竭。\n\n五人都死了。他們分住在四個州交界的高原上。',
      'A physician in the Indian Health Service has already begun. Within days there are five names: all young, all previously well, a flu-like illness and then respiratory failure within hours.\n\nAll five are dead. They lived scattered across the high plateau where four states meet.',
      'インディアン保健局のある内科医が、すでに同じことを始めていました。数日のうちに五人の名が挙がります。みな若く健康で、風邪のような症状から数時間で呼吸不全に陥っていました。\n\n五人とも亡くなっています。四つの州が接する高原に、離れ離れに暮らしていた人たちです。'),
    go('d.syndrome'), { mood: 'crisis', show: ['x.line'] }),
    'd.syndrome': deduce('single', T('線列表中，哪個模式最不像流感？', 'Which pattern in the line list looks least like influenza?', '症例一覧の中で、インフルエンザに最も似ていない特徴はどれでしょうか。'), [
      ['fever', '發燒、肌肉痠痛', 'Fever and muscle pain', '発熱と筋肉痛'],
      ['leak', '健康青壯年數小時內肺水腫，血小板下降、血液濃縮', 'Healthy young adults with lungs flooding in hours, falling platelets and concentrated blood', '健康な若年成人が数時間で肺水腫になり、血小板減少と血液濃縮を伴う'],
      ['season', '發生在春天', 'It happened in spring', '春に起きた'],
    ], 'leak', T(
      '肺沒有化膿，是血管漏水。同時出現血小板低與血球容積升高，表示血漿正從微血管大量流失。這種組合將成為臨床醫師的早期辨識線索。',
      'The lungs are not full of pus. The vessels are leaking. Low platelets with a rising haematocrit mean plasma is pouring out of the capillaries. This combination will become the clinicians\' early clue.',
      '肺に膿がたまっているのではなく、血管から漏れているのです。血小板減少とヘマトクリット上昇の同時出現は、血漿が毛細血管から大量に失われていることを示します。この組み合わせが、臨床医の早期発見の手がかりになります。'), 'n.media'),
    'n.media': scene(T(
      '全國版頭條用了「納瓦荷流感」。餐廳請納瓦荷客人離開，學校取消了孩子們的參訪，記者把攝影機架在喪家門前。\n\n按照納瓦荷傳統，四天內不該提起逝者的名字。電視上，那些名字正一再被念出來。',
      'A national headline calls it "Navajo flu". Restaurants turn Navajo customers away, a school trip is cancelled, and cameras are set up outside homes in mourning.\n\nBy Navajo custom the names of the dead should not be spoken for four days. On television they are being read out again and again.',
      '全国紙の見出しは「ナバホ風邪」と書きました。レストランはナバホの客を断り、学校は子どもたちの訪問を取りやめ、喪中の家の前にはカメラが並びます。\n\nナバホの習わしでは、死者の名を四日間は口にしないものとされています。テレビでは、その名が何度も読み上げられていました。'),
    [
      pick('council', 'n.elders', T('請納瓦荷部落政府共同主持調查，並公開反對以族名稱呼疾病', 'Ask the Navajo Nation to lead the inquiry with you, and object in public to naming a disease after a people', 'ナバホ・ネーションに調査の共同主導を依頼し、民族名を病名に使うことに公に反対する'), { add: { respect: 2 } }),
      pick('ignore', 'n.lab', T('不理會媒體，專注檢驗', 'Ignore the press and concentrate on the laboratory', '報道には構わず、検査に集中する')),
      pick('list', 'n.closed', T('公布病例所在社區，方便民眾避開', 'Publish the affected communities so the public can avoid them', '患者の出た地域を公表し、住民が避けられるようにする'), { add: { respect: -2 } }),
    ], { mood: 'tension' }),
    'n.closed': scene(T(
      '隔天，你的車停在路口，沒有人出來。門關著，狗在叫。同行的納瓦荷翻譯摘下帽子：「你把我們的家印在報紙上，現在你想進來問問題。」',
      'The next day you stop at a turning and nobody comes out. Doors are shut. Dogs bark. The Navajo interpreter who came with you takes off her hat. "You printed our homes in the newspaper," she says. "Now you want to come in and ask questions."',
      '翌日、分かれ道に車を停めても誰も出てきません。扉は閉まり、犬が吠えています。同行したナバホの通訳が帽子を取りました。「あなたは私たちの家を新聞に載せた。それで今度は、中に入って質問したいというのですね」'),
    go('n.lab', T('道歉，先退回實驗室', 'Apologise and withdraw to the laboratory', '謝罪し、いったん検査室に戻る')), { mood: 'elegy' }),
    'n.elders': scene(T(
      '長老們聽你說完，然後談起天氣。去年冬天的雪與春雨特別多，矮松結了滿樹的果實，老鼠到處都是。\n\n「這種年頭以前也有過，」一位長老說，「老人教我們，老鼠屬於夜晚和戶外的世界，不能讓牠們進到屋裡，碰過的衣服要燒掉。」',
      'The elders hear you out and then talk about the weather. Snow and spring rain were heavy, the pinon trees are loaded, and there are mice everywhere.\n\n"There have been such years before," one of them says. "We were taught that the mouse belongs to the night and the outdoors. It must not come into the home. If it touches your clothes, you burn them."',
      '長老たちはあなたの話を最後まで聞き、それから天気のことを語り始めました。去年の雪と春の雨は特別に多く、ピニョン松は実をたわわにつけ、ネズミがあちこちにいる、と。\n\n「こういう年は前にもあった」と一人の長老が言います。「ネズミは夜と外の世界のもの。家に入れてはならない、触れた服は焼きなさいと教えられてきた」'),
    go('n.lab', T('把這段話寫進調查紀錄', 'Write it into the investigation file', 'この話を調査記録に書き込む'), { add: { field: 1 } }), { mood: 'hope' }),
    'n.lab': scene(T(
      '檢體送到亞特蘭大。鼠疫、炭疽、流感、農藥、軍事基地的毒氣，一一排除。特殊病原體部門把血清丟進一長排病毒裡比對。\n\n6 月初，有一格亮了：漢他病毒。你以為弄錯了。漢他病毒在亞洲與歐洲引起腎臟出血熱，北美從沒有人因它死於肺病。',
      'The specimens go to Atlanta. Plague, anthrax, influenza, pesticides, gas from an army depot: each is ruled out. The special pathogens laboratory runs the sera against a long panel of viruses.\n\nEarly in June one square lights up: hantavirus. You think it a mistake. In Asia and Europe hantaviruses cause haemorrhagic fever with kidney disease. Nobody in North America has ever been known to die of one through the lungs.',
      '検体はアトランタへ送られました。ペスト、炭疽、インフルエンザ、農薬、軍施設の毒ガスが一つずつ否定されます。特殊病原体部門は、血清を多数のウイルスと照合しました。\n\n六月初め、一つの欄が反応します。ハンタウイルス。間違いだと思いました。アジアやヨーロッパでは腎症候性出血熱を起こすウイルスです。北米で、肺の病気として人が亡くなった例は知られていません。'),
    go('d.next'), { mood: 'tension', show: ['x.lab'] }),
    'd.next': deduce('single', T('血清只是「交叉反應」。漢他病毒屬的共同特徵是什麼，因此下一步該去找誰？', 'The sera merely cross-react. What do hantaviruses have in common, and so where do you look next?', '血清が示したのは交差反応にすぎません。ハンタウイルス属の共通点から考えて、次に何を調べるべきでしょうか。'), [
      ['mosq', '蚊子：捕捉並檢驗', 'Mosquitoes: trap and test them', '蚊。捕獲して検査する'],
      ['rodent', '嚙齒動物：每種漢他病毒都有各自的鼠類宿主', 'Rodents: each hantavirus has its own rodent host', '齧歯類。ハンタウイルスにはそれぞれ固有の齧歯類の宿主がいる'],
      ['water', '水源：檢驗水井', 'Water: test the wells', '水源。井戸を検査する'],
    ], 'rodent', T(
      '病毒的「家譜」替你縮小了範圍。人多半是因為吸入受污染的鼠類尿液、糞便或唾液揚起的微粒而感染。',
      'The family tree of the virus has narrowed the search. People are usually infected by breathing in particles stirred up from the urine, droppings or saliva of infected rodents.',
      'ウイルスの「家系」が調査範囲を絞ってくれました。人は多くの場合、感染した齧歯類の尿、糞、唾液から舞い上がった微粒子を吸い込んで感染します。'), 'n.trap', { wrongTo: 'n.wells' }),
    'n.wells': scene(T(
      '你把隊伍派去採水：井水、水塔、供水車。兩週後，所有的水樣都是陰性，而新的病例出現在一戶剛清掃過閒置穀倉的人家。\n\n實驗室打電話來，語氣很客氣：「你們要的那些水，我們驗完了。要不要看一下捕到的鼠？」',
      'You send the teams to sample water: wells, tanks, delivery trucks. A fortnight later every water sample is negative, and the new cases are in a household that had just cleaned out a disused grain store.\n\nThe laboratory telephones, politely: we have finished the water you asked for. Would you like to look at the rodents we trapped?',
      '班を送って水を採ります。井戸、貯水槽、給水車。二週間後、すべての水の検体は陰性で、新たな患者は、使われていなかった穀物小屋を片づけたばかりの家から出ます。\n\n検査室から丁重な電話が入ります。ご依頼の水は終わりました。捕まえた齧歯類のほうもご覧になりますか。'),
    go('n.trap', T('去看那些鼠', 'Go and look at the rodents', '齧歯類を見に行く'), { add: { field: -2 } }), { mood: 'tension' }),
    'n.trap': scene(T(
      '夜裡放下數百個捕鼠籠：住家裡、羊圈旁、廢棄的穀倉。你要不要同時去「沒有人生病的家」放籠子？隊員說那是浪費人力。',
      'By night you set hundreds of live traps: in houses, beside sheep pens, in disused barns. Should you also set traps at homes where nobody fell ill? The team says it is a waste of hands.',
      '夜、数百個の捕獲わなを仕掛けます。住宅の中、羊囲いのそば、使われていない納屋。病人の出ていない家にも仕掛けるべきでしょうか。班員は人手の無駄だと言います。'),
    [
      pick('control', 'n.mice', T('要。沒有對照，就不知道病例家有什麼不同', 'Yes. Without controls we cannot say what was different about the case homes', '仕掛ける。対照がなければ、患者の家の何が違ったのか分からない'), { add: { field: 2 } }),
      pick('casesonly', 'n.mice', T('只查病例家，節省時間', 'Case homes only. Save time', '患者の家だけにして時間を節約する')),
    ], { mood: 'tension' }),
    'n.mice': scene(T(
      '籠子裡最多的是鹿鼠，大眼睛、白肚子，看起來很可愛。大約三成帶有抗體，牠們自己不生病。',
      'Most of the traps hold deer mice: large eyes, white bellies, rather charming. About three in ten carry antibody. They are not sick at all.',
      'わなにかかったのは多くがシカネズミでした。大きな目に白い腹、愛らしい姿です。およそ三割が抗体を持っていました。ネズミ自身は病気になりません。'),
    go('d.risk'), { show: ['x.traps', 'x.map'] }),
    'd.risk': deduce('multi', T('依據資料，應該給居民哪些建議？（可複選）', 'Which advice to residents follows from the data? (Select all that apply)', 'データに基づき、住民に伝えるべき助言はどれでしょうか（複数選択）。'), [
      ['wet', '清理鼠糞前先通風，用稀釋漂白水潤濕，不要乾掃', 'Air the room and wet droppings with diluted bleach before cleaning; never sweep them dry', 'ネズミの糞は、換気し薄めた漂白剤で湿らせてから片づけ、乾いたまま掃かない'],
      ['seal', '封住孔洞，收好食物', 'Seal holes and put food away', '隙間をふさぎ、食べ物をしまう'],
      ['avoid', '避免與納瓦荷人接觸', 'Avoid contact with Navajo people', 'ナバホの人々との接触を避ける'],
      ['burn', '全面撲殺高原上的所有鹿鼠', 'Exterminate every deer mouse on the plateau', '高原のシカネズミをすべて駆除する'],
    ], ['wet', 'seal'], T(
      '風險在於密閉空間裡的鼠類，不在於族群。這個地區的病毒也沒有人傳人的證據（後來南美洲的安地斯病毒則是例外）。鹿鼠遍布整個北美，根除不可能，也沒有必要。',
      'The danger is mice in enclosed spaces, not a people. There was no evidence that this virus passes between persons, though the Andes virus of South America later proved an exception. Deer mice live across North America; exterminating them is neither possible nor needed.',
      '危険なのは閉ざされた空間のネズミであり、民族ではありません。このウイルスがヒトからヒトへ感染する証拠もありませんでした（後に南米のアンデスウイルスが例外と分かります）。シカネズミは北米全域に生息しており、根絶は不可能で、その必要もありません。'), 'n.name'),
    'n.name': scene(T(
      '病毒需要名字。先有人叫它「四角病毒」，當地居民反對；又有人提議附近一座峽谷的名字，納瓦荷人也反對，因為那裡是大屠殺的遺址。\n\n會議桌上一片安靜。',
      'The virus needs a name. "Four Corners virus" comes first, and local people object. Then the name of a canyon nearby, and the Navajo Nation objects: it is the site of a massacre.\n\nNobody at the table speaks.',
      'ウイルスには名前が必要です。はじめは「フォー・コーナーズウイルス」。住民が反対しました。次に近くの渓谷の名が挙がりますが、ナバホ・ネーションが反対します。虐殺のあった場所だからです。\n\n会議の席が静まり返ります。'),
    [
      pick('a', 'e.sinnombre', T('那就叫它「無名」', 'Then call it "without a name"', 'それなら「名なし」と呼ぼう'), { requires: [gte('respect', 1), gte('field', 2)] }),
      pick('b', 'e.half', T('先用編號，把重點放在防鼠宣導', 'Use a number for now and concentrate on advice about mice', 'ひとまず番号で呼び、ネズミ対策の啓発に集中する'), { requires: [gte('respect', 0)] }),
      pick('c', 'e.stigma', T('報紙已經替它取好名字了', 'The newspapers have already named it', '名前なら、もう新聞がつけてしまった'), { requires: [lt('respect', 0)] }),
    ], { mood: 'elegy', show: ['x.timeline'] }),
    'e.sinnombre': ending('e.sinnombre', 'bittersweet', T('無名病毒', 'Sin Nombre', 'シンノンブレ'), T(
      '它被命名為 Sin Nombre，西班牙文的「沒有名字」。長老的話被寫進了研究論文與衛教手冊，用納瓦荷語、英語各印一份。\n\n往後幾年仍有人死於它，但急診醫師認得出來了，會在肺全白之前就打電話。那位跑者的母親問你：這樣有幫助嗎？你說：有。',
      'It is called Sin Nombre, Spanish for "without a name". What the elders said goes into the papers and into leaflets printed in Navajo and in English.\n\nPeople still die of it in the years that follow, but emergency doctors know it now and call before the lungs turn white. The runner\'s mother asks whether any of this has helped. You tell her that it has.',
      'スペイン語で「名なし」を意味するシンノンブレと名づけられました。長老の言葉は論文にも、ナバホ語と英語で刷られた啓発冊子にも載りました。\n\nその後も亡くなる人はいますが、救急医はこの病気を見分けられるようになり、肺が真っ白になる前に電話をかけてきます。あのランナーの母親が、これは役に立ったのですかと尋ねました。あなたは、はいと答えます。'), [fx('trust', 5), fx('oneHealth', 4)]),
    'e.half': ending('e.half', 'bittersweet', T('捕鼠籠旁的問題', 'A Question Beside the Traps', 'わなのそばの問い'), T(
      '衛教單張發到了每個郵箱，病例逐漸減少。可是當有人問：為什麼是這一年、為什麼是這幾戶？你的資料答不完整。\n\n多年以後，生態學家根據雨量與鼠群數量重建了答案。長老們當年就說過了，只是那天你沒有去問，或者沒有把它量下來。',
      'Leaflets reach every mailbox and cases decline. But when people ask why this year, and why these homes, your data cannot give a full answer.\n\nYears later ecologists rebuild it from rainfall and mouse counts. The elders had known. Either you did not ask them, or you did not measure what they told you.',
      '啓発のチラシが全戸に届き、患者は減っていきました。しかし、なぜこの年なのか、なぜこれらの家なのかと問われると、あなたのデータでは十分に答えられません。\n\n何年もたって、生態学者が降水量とネズミの個体数から答えを組み立てます。長老たちはとうに知っていました。あなたが尋ねなかったか、聞いたことを測らなかっただけでした。'), [fx('oneHealth', 1), fx('trust', 1)]),
    'e.stigma': ending('e.stigma', 'grim', T('報上的名字', 'The Name in the Papers', '新聞がつけた名前'), T(
      '科學破解了，傷害卻留下來。那年夏天，觀光客繞過保留區，有些病人因為怕被指認，拖到呼吸困難才就醫。其中兩位原本可以更早轉到加護病房。\n\n檔案裡，病毒有了學名。街上，人們仍用那個舊名字。',
      'The science is solved and the harm remains. That summer tourists drive round the reservation. Some patients, afraid of being pointed at, wait until they cannot breathe. Two of them could have reached intensive care sooner.\n\nIn the files the virus has a proper name. In the street people go on using the other one.',
      '科学の謎は解けましたが、傷は残りました。その夏、観光客は居留地を避けて通り、後ろ指を恐れて、息ができなくなるまで受診しない患者もいました。そのうち二人は、もっと早く集中治療室へ運べたはずでした。\n\n記録上、ウイルスには学名がつきました。街では、今もあの名前で呼ばれています。'), [fx('trust', -6), fx('careDelayDays', 2)]),
  },
  exhibits: {
    'x.line': table(T('線列表（節錄，綜合重建）', 'Line list (extract, composite)', '症例一覧（抜粋・再構成）'),
      [T('編號', 'No.', '番号'), T('年齡', 'Age', '年齢'), T('既往病史', 'Past history', '既往歴'), T('前驅症狀', 'Prodrome', '前駆症状'), T('至呼吸衰竭', 'To respiratory failure', '呼吸不全まで'), T('結果', 'Outcome', '転帰')], [
        [1, 21, T('無', 'None', 'なし'), T('發燒、肌痛 4 天', 'Fever, myalgia 4 days', '発熱・筋肉痛4日'), T('約 12 小時', 'about 12 hours', '約12時間'), T('死亡', 'Died', '死亡')],
        [2, 19, T('無，長跑選手', 'None; distance runner', 'なし、長距離選手'), T('發燒、肌痛 5 天', 'Fever, myalgia 5 days', '発熱・筋肉痛5日'), T('數小時', 'hours', '数時間'), T('死亡', 'Died', '死亡')],
        [3, 32, T('無', 'None', 'なし'), T('發燒、嘔吐 3 天', 'Fever, vomiting 3 days', '発熱・嘔吐3日'), T('約 24 小時', 'about 24 hours', '約24時間'), T('死亡', 'Died', '死亡')],
        [4, 27, T('無', 'None', 'なし'), T('發燒、頭痛 4 天', 'Fever, headache 4 days', '発熱・頭痛4日'), T('約 10 小時', 'about 10 hours', '約10時間'), T('死亡', 'Died', '死亡')]],
      T('共通檢驗：血小板低、血球容積高、白血球上升。', 'Common findings: low platelets, high haematocrit, raised white cells.', '共通所見：血小板減少、ヘマトクリット上昇、白血球増多。')),
    'x.lab': doc(T('CDC 特殊病原體部門通知', 'CDC special pathogens notice', 'CDC特殊病原体部門からの通知'), T(
      '病人血清對三種已知漢他病毒呈弱陽性，屬交叉反應。研判為該屬中尚未描述的成員。\n\n已從肺組織放大出病毒核酸片段，序列與任何已知株不符。',
      'Patient sera react weakly with three known hantaviruses, consistent with cross-reaction. We interpret this as an undescribed member of the genus.\n\nViral sequence has been amplified from lung tissue. It matches no known strain.',
      '患者血清は既知のハンタウイルス三種と弱く反応し、交差反応と考えられる。本属の未記載種と判断する。\n\n肺組織からウイルス核酸断片の増幅に成功。配列は既知のいずれの株とも一致しない。')),
    'x.traps': table(T('捕鼠結果（示意）', 'Trapping results (illustrative)', '捕獲結果（模式）'), [T('地點', 'Site', '場所'), T('每百籠捕獲鹿鼠', 'Deer mice per 100 traps', '100わな当たりのシカネズミ'), T('抗體陽性率', 'Antibody positive', '抗体陽性率')], [
      [T('病例住家', 'Case homes', '患者の家'), 18, '30%'], [T('鄰近對照住家', 'Nearby control homes', '近隣の対照家屋'), 8, '29%'], [T('較遠對照住家', 'Distant control homes', '遠方の対照家屋'), 6, '27%']],
      T('差別主要在鼠的數量，而非帶病毒的比例。', 'The difference lies in the number of mice, not in the share infected.', '違いは主にネズミの数であり、感染割合ではない。')),
    'x.map': map(T('四角地區', 'The Four Corners', 'フォー・コーナーズ地域'), [36.3, -108.7], 220, [
      [35.53, -108.74, 'case', T('蓋洛普', 'Gallup', 'ギャラップ'), 2], [36.73, -108.22, 'case', T('法明頓一帶', 'Farmington area', 'ファーミントン周辺'), 2], [36.15, -109.55, 'case', T('欽利一帶', 'Chinle area', 'チンリー周辺'), 1], [37.0, -109.045, 'site', T('四州交界', 'Four-state boundary', '四州の境界')]]),
    'x.timeline': timeline(T('五週', 'Five weeks', '五週間'), [
      [T('5 月 14 日', '14 May', '5月14日'), T('跑者死亡，群聚被察覺', 'The runner dies; the cluster is noticed', 'ランナーが死亡、集団発生に気づく')],
      [T('5 月下旬', 'Late May', '5月下旬'), T('CDC 人員抵達', 'CDC staff arrive', 'CDC職員が到着')],
      [T('6 月上旬', 'Early June', '6月上旬'), T('血清指向漢他病毒', 'Serology points to a hantavirus', '血清検査がハンタウイルスを示す')],
      [T('6 月中旬', 'Mid-June', '6月中旬'), T('確認鹿鼠為宿主', 'Deer mouse identified as host', 'シカネズミが宿主と判明')]]),
  },
  debrief: {
    history: T(
      '1993 年春天，美國四角地區健康年輕人接連死於急性呼吸衰竭。印第安衛生服務署醫師、新墨西哥州法醫與衛生單位察覺群聚，CDC 在數週內確認為新的漢他病毒，並以鹿鼠為主要宿主。早期病例的致死率超過一半，後來約為三至四成。1991–92 年起的聖嬰現象帶來豐沛降水，食物增加後鼠群暴增。回溯檢驗證明病毒早已存在，納瓦荷口述傳統也有相應的防鼠智慧。',
      'In spring 1993 healthy young adults in the Four Corners region began dying of acute respiratory failure. An Indian Health Service physician, the New Mexico medical investigator and health departments recognised the cluster; within weeks CDC identified a new hantavirus carried mainly by the deer mouse. More than half of early patients died, and later about 35–40%. El Niño rains in 1991–93 had increased food and mouse numbers. Stored tissue showed the virus was not new, and Navajo oral tradition held matching advice about mice.',
      '1993年春、フォー・コーナーズ地域で健康な若者が急性呼吸不全で相次いで亡くなりました。インディアン保健局の医師、ニューメキシコ州の検視官、保健当局が集団発生に気づき、CDCは数週間で新しいハンタウイルスと、主な宿主がシカネズミであることを突き止めました。初期の致死率は半数を超え、その後は約35〜40%です。エルニーニョに伴う多雨で餌が増え、ネズミが急増していました。保存組織の検査からウイルスは以前から存在していたと分かり、ナバホの口承にもネズミを避ける知恵が伝わっていました。'),
    lessons: [
      T('聰明的第一步往往是一位臨床醫師打電話問：你那邊也有嗎？', 'The breakthrough is often one clinician telephoning another: have you seen this too?', '突破口は多くの場合、一人の臨床医の「そちらにもいますか」という電話です。'),
      T('生態與氣候資料是疫情預警的一部分，這就是防疫一體。', 'Ecology and climate belong in early warning. That is One Health.', '生態と気候の情報も早期警戒の一部です。それがワンヘルスの考え方です。'),
      T('以族群或地名稱呼疾病會延誤就醫，也會關上調查的門。', 'Naming a disease after a people or place delays care and closes doors to investigators.', '民族名や地名で病気を呼べば、受診が遅れ、調査の扉も閉ざされます。'),
    ],
    sources: ['CDC. Outbreak of acute illness, southwestern United States, 1993. MMWR , 1993', 'Nichol ST et al. Science , 1993', 'Duchin JS et al. N Engl J Med , 1994', 'Childs JE et al. J Infect Dis , 1994', 'Hjelle B, Glass GE. J Infect Dis , 2000 (El Niño)'],
    dramatized: T(
      '線列表與捕鼠數字為示意，僅保留方向（病例住家鼠較多）。長老的談話綜合自公開紀錄中的納瓦荷敘述，並非逐字引用。各結局中的個別病人為虛構。',
      'The line list and trapping figures are illustrative and keep only the direction (more mice in case homes). The elders\' words are a composite of published Navajo accounts, not quotation. Individual patients in the endings are fictional.',
      '症例一覧と捕獲数は模式的で、「患者の家にネズミが多い」という傾向のみを反映しています。長老の言葉は公表されたナバホの証言をまとめたもので、直接の引用ではありません。結末に登場する個々の患者は架空です。'),
  },
};
