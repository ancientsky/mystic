// 「未明」 Chapter 5 — 筆記本 / The Notebook (Act III). TRUTH-PACKAGE VARIANT CHAPTER.
// A retired Paiwan public health nurse has kept a notebook no system collects. What is in it depends on the hidden
// truth: earlier cases (a, b, c, d, f), a meaningful blank (e, g), or two sicknesses (h).
import { T, ch, scene, deduce, ending, doc, table, map, PKG_VARS, PKG_IDS, fork } from '../helpers.js';

const V = (v, op, value) => ({ var: v, op, value });
const P = (p) => V(`pkg.${p}`, '==', true);
// call: 1 = it began before the seven; 2 = nothing before 1 March, a sharp start; 3 = two illnesses under one name.
const RIGHT = { a: 1, b: 1, c: 1, d: 1, f: 1, e: 2, g: 2, h: 3 };
const judge = PKG_IDS.flatMap((p) => [
  ch(`ok-${p}`, 'n.end-heard', undefined, { requires: [P(p), V('call', '==', RIGHT[p])] }),
  ch(`no-${p}`, 'n.end-misread', undefined, { requires: [P(p), V('call', '!=', RIGHT[p])] }),
]);
const lj = T('勒法吾斯', 'Ljavaus', 'ラヴァウス');
const NB = T('勒法吾斯的筆記本（摘抄）', 'Ljavaus\'s notebook (extracts)', 'ラヴァウスのノート（抜粋）');
const STN = T('衛生所門診與死亡登記（一月一日至三月十五日）', 'Health station visits and death registrations (1 January to 15 March)', '衛生所の外来・死亡届（1月1日〜3月15日）');
const SCOLS = [T('項目', 'Item', '項目'), T('今年', 'This year', '今年'), T('前三年同期平均', 'Mean of same period, previous three years', '過去3年の同期平均'), T('備註', 'Note', '備考')];

export default {
  id: 'cf.wm-05-notebook',
  kind: 'mystery',
  era: { year: 2031, place: T('台灣屏東縣山地鄉', 'A mountain township, Pingtung County, Taiwan', '台湾・屏東県の山地郷'), lat: 22.53, lon: 120.64 },
  title: T('筆記本', 'The Notebook', 'ノート'),
  subtitle: T('未明・第三幕', 'UNKNOWN: Act III', '未明・第三幕'),
  teaser: T('通報系統從病人走進醫院那天開始算。山上有一本筆記本，從他們不去田裡那天開始算。',
    'The reporting system counts from the day a patient reaches a hospital. On the mountain there is a notebook that counts from the day he does not go to his field.',
    '届出システムは、患者が病院に着いた日から数える。山には、畑に出なくなった日から数えるノートがある。'),
  pov: T('許靜嵐，MYSTIC現場流行病學組；與野生動物獸醫巴特巴雅爾同行', 'Dr Hsu Ching-lan, MYSTIC field epidemiology, with the wildlife veterinarian Batbayar', '許静嵐　MYSTIC現地疫学班。野生動物獣医バトバヤルが同行'),
  difficulty: 3, minutes: 13,
  tags: ['mystery', 'community-surveillance', 'indigenous-health', 'source-grading', 'variant'],
  vars: { ...PKG_VARS, respect: 0, call: 0 },
  start: 'n.road',
  nodes: {
    'n.road': scene(
      T('過了隘寮溪，手機訊號剩一格。產業道路沿著山壁轉了四十幾個彎，巴特巴雅爾一路都在看窗外：芒果園、檳榔、溪床上的怪手、路邊一隻不肯讓路的黑狗。\n\n「妳們的系統裡，這個鄉有幾例？」她問。\n\n「零。」\n\n「零個病例，」她說，「還是零份報告？」',
        'Past the Ailiao river the telephone signal falls to one bar. The farm road takes forty-odd bends along the rock face, and Batbayar watches from the window the whole way: mango orchards, betel palms, excavators in the riverbed, a black dog that will not give up the road.\n\n"In your system, how many cases in this township?" she asks.\n\n"None."\n\n"No cases," she says, "or no reports?"',
        '隘寮渓を渡ると、携帯の電波は1本になった。農道は岩壁に沿って40回余り曲がる。バトバヤルはずっと窓の外を見ていた。マンゴー畑、ビンロウ、河床のショベルカー、道を譲ろうとしない黒い犬。\n\n「あなた方のシステムでは、この郷の症例は何例ですか」と彼女が訊く。\n\n「ゼロです」\n\n「症例がゼロなのか」と彼女は言った。「報告がゼロなのか」'),
      'n.tea', { mood: 'calm', show: ['x.map'] }),
    'n.tea': scene(
      T('勒法吾斯的家在教會下面，石板屋簷，門口曬著小米。她七十一歲，當了三十四年公衛護士。\n\n她沒有拿出筆記本。她先倒了茶，然後問你的名字、你是哪裡人、你媽媽還在不在。\n\n巴特巴雅爾蹲在院子裡，讓那隻狗聞她的手。',
        'Ljavaus lives below the church, under slate eaves, with millet drying by the door. She is seventy-one and was a public health nurse for thirty-four years.\n\nShe does not bring out the notebook. She pours tea first, and then asks your name, where your people are from, and whether your mother is living.\n\nBatbayar crouches in the yard and lets the old woman\'s dog smell her hand.',
        'ラヴァウスの家は教会の下にあった。スレートの軒、戸口には干した粟。71歳。34年間、保健師を務めた人だ。\n\n彼女はノートを出さない。まずお茶を注ぎ、それからあなたの名前を、どこの出身かを、母親は健在かを尋ねた。\n\nバトバヤルは庭にしゃがみ、彼女の犬に手の匂いを嗅がせている。'),
      [
        ch('sit', 'n.d-source', T('坐下來，一題一題回答', 'Sit down and answer, one question at a time', '腰を下ろし、一つずつ答える'), { set: { respect: 1 }, points: 5 }),
        ch('rush', 'n.d-source', T('「阿姨，我們時間不多。可以先看本子嗎？」', '"Auntie, we are short of time. Might we see the book first?"', '「おばさん、時間があまりないんです。先に帳面を見せてもらえますか」')),
      ], { mood: 'calm' }),
    'n.d-source': deduce(
      T('一本退休護士的手寫筆記本，不在任何官方系統裡。評估它時，哪一種做法是對的？', 'A retired nurse\'s handwritten notebook, in no official system. Which is the right way to assess it?', '退職した看護師の手書きのノート。どの公的システムにも入っていない。評価の仕方として正しいのはどれか。'),
      'single',
      [['a', T('非官方資料一律不採用', 'Unofficial material is never used', '非公式の資料は一律に採用しない')],
        ['b', T('把「來源的可靠度」與「內容的可信度」分開評，再找獨立資料查證', 'Grade the reliability of the source and the credibility of the content separately, then seek independent corroboration', '「情報源の信頼性」と「内容の確からしさ」を分けて評価し、独立した資料で裏付ける')],
        ['c', T('她是資深護理人員，內容全部照單全收', 'She is an experienced nurse; accept all of it', 'ベテランの看護師なのだから、内容はすべて受け入れる')],
        ['d', T('等她把筆記本輸入電腦再說', 'Wait until she has typed it into a computer', 'パソコンに入力してもらってから検討する')]],
      ['b'],
      T('情報評級把兩件事分開：這個來源過去準不準（可靠度），以及這一則內容本身合不合理、有沒有其他資料支持（可信度）。一位巡了三十四年部落的護士，可靠度很高；但她的每一筆紀錄，仍然要靠獨立的資料——門診紀錄、死亡登記、家屬的說法——來查證。尊重一個來源，和查證它，並不衝突。',
        'Intelligence grading keeps two things apart: how accurate this source has been before (reliability), and whether this particular item is plausible and supported elsewhere (credibility). A nurse who has walked these villages for thirty-four years is a highly reliable source. Each entry is still checked against independent material: clinic records, death registrations, what the families say. To respect a source and to verify it are not in conflict.',
        '情報の格付けは二つを分ける。この情報源は過去に正確だったか（信頼性）。そしてこの一件の内容は妥当で、他の資料に支持されているか（確からしさ）。34年間集落を回ってきた看護師の信頼性は高い。それでも一件一件の記録は、独立した資料——外来記録、死亡届、家族の話——で確かめる。情報源を尊重することと、検証することは矛盾しない。'),
      'n.open'),
    'n.open': scene(
      T('她終於把本子拿出來。A5，硬皮，用橡皮筋綁著，是第四十一本。\n\n「你們電視上說，三月三號開始。」她翻開。「我的本子不是這樣寫的。」',
        'At last she brings out the book. A5, hard covers, held with a rubber band. It is the forty-first.\n\n"On your television they say it began on the third of March." She opens it. "That is not what my book says."',
        'ようやく彼女は帳面を出した。A5判、硬い表紙、輪ゴムで留めてある。41冊目だという。\n\n「あんたたちのテレビは、3月3日に始まったと言ってる」。彼女は帳面を開いた。「あたしの帳面には、そうは書いてないよ」'),
      fork({ 'n.nb-a': 'a', 'n.nb-b': 'b', 'n.nb-c': 'c', 'n.nb-d': 'd', 'n.nb-f': 'f', 'n.nb-none': 'eg', 'n.nb-h': 'h' }, T('讀', 'Read', '読む')),
      { mood: 'tension', speaker: lj }),

    'n.nb-a': scene(
      T('一月底開始，同一個養鹿人家的名字出現了四次。先是鹿，然後是工人，然後是老闆娘。\n\n「今年的茸割得特別早，賣得特別便宜，」勒法吾斯說。「養鹿的人不會無緣無故賤賣。我去問，他說鹿沒有生病。他說的是真的。鹿都好好的。」\n\n巴特巴雅爾從院子裡抬起頭。「動物不生病，」她說，「不代表牠身上沒有東西。」',
        'From the end of January the name of one deer-farming household appears four times. First a deer, then a hired man, then the farmer\'s wife.\n\n"The velvet was cut very early this year and sold very cheap," says Ljavaus. "A deer farmer does not sell cheap for no reason. I went and asked. He said the deer were not sick. He was telling the truth. The deer are all well."\n\nBatbayar looks up from the yard. "An animal that is not sick," she says, "is not an animal that carries nothing."',
        '1月の末から、同じ養鹿農家の名前が4回出てくる。まず鹿、次に雇い人、それから農家のおかみさん。\n\n「今年は鹿茸を切るのがえらく早くて、えらく安く売ってた」とラヴァウスは言う。「鹿飼いは理由もなく安売りはしない。訊きに行ったら、鹿は病気じゃないと言う。本当のことさ。鹿はみんな元気だよ」\n\nバトバヤルが庭から顔を上げた。「動物が病気でないことは」と彼女は言った。「何も持っていないことを意味しません」'),
      'n.d-absence', { mood: 'tension', speaker: lj, show: ['x.nb-a'] }),
    'n.nb-b': scene(
      T('一月中開始。一個名字，然後空白三個多星期，然後是同一家的另一個名字；又是三個多星期，然後是隔壁。\n\n「每一次我都以為過去了，」勒法吾斯說。「我當護士的時候學的是：過了十四天沒事，就是沒事。這個東西不照書走。它很有耐心。」\n\n你數了那些空白：二十三天、二十五天、二十四天。',
        'It starts in mid-January. One name; then more than three weeks of nothing; then another name from the same house. Three weeks and more again; then the house next door.\n\n"Every time I thought it was over," says Ljavaus. "What I learnt as a nurse was: fourteen days and nothing, then it is nothing. This thing does not go by the book. It is very patient."\n\nYou count the gaps: twenty-three days, twenty-five, twenty-four.',
        '1月の半ばに始まる。名前が一つ。それから3週間余りの空白。そして同じ家の別の名前。また3週間余り空いて、今度は隣の家。\n\n「毎回、もう終わったと思ったんだよ」とラヴァウスは言う。「看護師の頃に習ったのは、14日たって何もなければ何もない、ってこと。こいつは教科書通りに動かない。とても辛抱強いんだ」\n\n空白を数える。23日、25日、24日。'),
      'n.d-absence', { mood: 'tension', speaker: lj, show: ['x.nb-b'] }),
    'n.nb-c': scene(
      T('最早的幾筆不是人。是狗。\n\n「二月十二號，東北風，溪床疏濬的土整個吹上來，曬的衣服都是黃的。過一個禮拜，阿財家的狗開始咳。然後是我的。」她指著院子裡那隻，牠的肋骨一根一根看得見。「狗的鼻子離地比較近。」\n\n人是三月才開始的。兩個都是在溪床開怪手的。\n\n巴特巴雅爾已經戴上手套，蹲在狗的旁邊。',
        'The earliest entries are not people. They are dogs.\n\n"The twelfth of February, wind from the north-east, and the spoil from the riverbed dredging blew right up here. The washing was yellow. A week later A-cai\'s dog began to cough. Then mine." She points to the one in the yard, whose ribs can be counted. "A dog\'s nose is nearer the ground."\n\nThe people begin in March. Both drive excavators in the riverbed.\n\nBatbayar already has gloves on and is crouching beside the dog.',
        '最初の何件かは人ではない。犬だ。\n\n「2月12日、北東の風で、河床の浚渫の土がここまで吹き上がってね。洗濯物が黄色くなった。1週間して、阿財のとこの犬が咳をし始めた。それからうちのも」。彼女は庭の犬を指した。肋骨が一本一本見える。「犬の鼻は、地面に近いからね」\n\n人が出るのは3月から。二人とも、河床でショベルカーに乗っている。\n\nバトバヤルはもう手袋をはめ、犬のそばにしゃがんでいた。'),
      'n.d-absence', { mood: 'tension', speaker: lj, show: ['x.nb-c'] }),
    'n.nb-d': scene(
      T('沒有哪一個星期特別多。十二月一筆，一月兩筆，二月兩筆，散得很開。都是六十歲上下，一開始她都寫「老了」「忘東忘西」。\n\n「後來我發現一件事，」勒法吾斯說。「這幾個都是長青會的。長青會每個月包遊覽車下山聽健康講座，聽完可以打一支營養針，第一次免費。夫妻一起去的，就夫妻一起忘。」\n\n她把一張傳單夾在那一頁。傳單上印著：律沛素。',
        'No week stands out. One entry in December, two in January, two in February, widely scattered. All are about sixty, and at first she wrote "getting old" and "forgetful".\n\n"Then I noticed something," says Ljavaus. "These are all in the seniors\' club. Once a month the club hires a coach down to town for a health talk. After the talk you may have a nutrition shot, the first one free. Husbands and wives who went together forgot together."\n\nShe has tucked a leaflet into the page. The leaflet says: Lumacell.',
        '特に多い週はない。12月に1件、1月に2件、2月に2件。ばらばらだ。みな60歳前後で、最初は「年だ」「物忘れ」と書いてある。\n\n「あとで気づいたことがあってね」とラヴァウスは言う。「この人たちはみんな長寿会の会員なんだ。長寿会は月に一度、貸切バスで町へ健康講座を聴きに行く。終わると栄養注射が打てる。初回は無料。夫婦で行った人は、夫婦で物忘れするようになった」\n\nそのページにチラシが一枚挟んであった。チラシには「ルマセル」と刷ってある。'),
      'n.d-absence', { mood: 'tension', speaker: lj, show: ['x.nb-d'] }),
    'n.nb-f': scene(
      T('二月九日。「阿蘭的女兒從橋頭回來，發燒，躺了八天。」\n二月十六日，她的 vuvu。二月二十二日，vuvu 的鄰居。每一筆之間隔六、七天，像有人在打拍子。\n\n「那個女孩在科學園區上班，」勒法吾斯說。「我叫她去衛生所。她說公司交代不用看醫生，在家休息就好，薪水照算。我當了三十四年護士，沒聽過哪個老闆這麼好心。」',
        '9 February. "A-lan\'s daughter home from Ciaotou with a fever. In bed eight days."\n16 February, her vuvu. 22 February, the vuvu\'s neighbour. Six or seven days between each entry, as if someone were beating time.\n\n"The girl works in the science park," says Ljavaus. "I told her to go to the health station. She said the company had told her there was no need to see a doctor, just rest at home, wages as usual. I was a nurse for thirty-four years. I never heard of an employer so kind."',
        '2月9日。「阿蘭の娘が橋頭から帰ってきた。熱。8日間寝込む」\n2月16日、その娘のvuvu（祖母）。2月22日、vuvuの隣人。どの記録も6、7日おきに並ぶ。誰かが拍子を取っているようだ。\n\n「あの子はサイエンスパークに勤めてる」とラヴァウスは言う。「衛生所へ行けと言ったんだ。そしたら、会社から受診しなくていい、家で休め、給料は出すと言われたって。34年看護師をやったけど、そんな親切な雇い主は聞いたことがないよ」'),
      'n.d-absence', { mood: 'tension', speaker: lj, show: ['x.nb-f'] }),
    'n.nb-none': scene(
      T('你從一月一日讀到三月二日。感冒、痛風、一個跌倒、兩個喪禮——都是八十幾歲，都是她預料中的。\n\n沒有一筆像。\n\n「電視說它已經在南部傳了好幾個禮拜，」勒法吾斯說。「我們這裡有十一個人在高雄港上班，每個禮拜回來。如果它一直在傳，我的本子會有。我的本子沒有。」\n\n她翻到三月三日。從那一頁開始，才有東西。\n\n「它不是慢慢來的。它是某一天來的。」',
        'You read from 1 January to 2 March. Colds, gout, a fall, two funerals: both in their eighties, both expected by her.\n\nNot one entry resembles it.\n\n"The television says it has been going round the south for weeks," says Ljavaus. "Eleven people from here work at Kaohsiung harbour and come home every week. If it had been going round, it would be in my book. It is not in my book."\n\nShe turns to 3 March. From that page on, there is something.\n\n"It did not come slowly. It came on a day."',
        '1月1日から3月2日まで読む。風邪、痛風、転倒が1件、葬儀が2件。どちらも80代で、彼女の予想の内だった。\n\n似た記録は一つもない。\n\n「テレビは、もう何週間も南部で広がってると言う」とラヴァウスは言う。「ここからは11人が高雄港に働きに出てて、毎週帰ってくる。ずっと広がってたなら、あたしの帳面に出る。出てないんだよ」\n\n彼女は3月3日のページを開いた。そこから先に、初めて何かがある。\n\n「これは、じわじわ来たんじゃない。ある日、来たんだ」'),
      'n.d-absence', { mood: 'tension', speaker: lj, show: ['x.nb-none'] }),
    'n.nb-h': scene(
      T('三月的那幾頁，她用尺在中間畫了一條直線。\n\n「這邊，」她指著左欄，「吃完飯幾個鐘頭就吐，然後不認得人。都是跟魚車買蛤蜊的，星期二、星期五。不咳。」\n\n「這邊，」右欄，「先發燒，咳，咳一個禮拜，腦筋清楚。跟魚車沒有關係。一個傳一個。」\n\n她把本子轉過來對著你。\n\n「這是兩種病。你們為什麼算成一種？」',
        'On the March pages she has ruled a straight line down the middle.\n\n"This side," she says of the left column, "they vomit a few hours after a meal, and then they do not know people. All bought clams from the fish lorry, Tuesdays and Fridays. No cough."\n\n"This side," the right, "fever first, then a cough, a week of coughing, heads quite clear. Nothing to do with the fish lorry. One gives it to the next."\n\nShe turns the book round to face you.\n\n"These are two sicknesses. Why do you count them as one?"',
        '3月のページには、真ん中に定規で縦線が一本引いてあった。\n\n「こっちは」と彼女は左の欄を指す。「食べて何時間かで吐いて、それから人の顔が分からなくなる。みんな魚屋のトラックからハマグリを買った人。火曜と金曜。咳はしない」\n\n「こっちは」と右の欄。「まず熱、それから咳。1週間咳をして、頭ははっきりしてる。魚屋のトラックとは関係ない。人から人へうつってる」\n\n彼女は帳面をこちらに向けた。\n\n「これは二つの病気だよ。あんたたちは、なんで一つに数えてるんだい」'),
      'n.d-absence', { mood: 'tension', speaker: lj, show: ['x.nb-h'] }),

    'n.d-absence': deduce(
      T('法定通報系統在三月三日以前，這個鄉的紀錄是零。這個「零」最可能代表什麼？', 'Before 3 March the notifiable-disease system shows nothing for this township. What does that nought most probably mean?', '3月3日以前、法定の届出システムにこの郷の記録はゼロだった。この「ゼロ」が最も示していそうなことは何か。'),
      'single',
      [['a', T('三月三日以前這裡沒有任何人生病', 'Nobody here was ill before 3 March', '3月3日以前、ここでは誰も病気にならなかった')],
        ['b', T('沒有人同時符合：去了會通報的醫院、被想到要檢驗、而且符合當時的病例定義', 'Nobody both reached a hospital that reports, was thought worth testing, and met the case definition then in force', '届出をする病院を受診し、検査が必要と判断され、かつ当時の症例定義を満たした人が、誰もいなかった')],
        ['c', T('通報系統故障', 'The reporting system was broken', '届出システムが故障していた')],
        ['d', T('這個鄉的居民有免疫力', 'The people of this township are immune', 'この郷の住民には免疫がある')]],
      ['b'],
      T('通報數字是金字塔的塔尖：生病的人當中，有人就醫；就醫的人當中，有人被檢驗；被檢驗的人當中，有人符合定義、被通報。每一層都會漏。「零通報」是關於系統的陳述，不是關於疾病的陳述。要知道塔底有什麼，就得去問住在塔底的人——或者，去讀她的筆記本。',
        'A notification count is the tip of a pyramid. Of those who fall ill, some seek care; of those, some are tested; of those, some meet the definition and are reported. Every layer leaks. "No notifications" is a statement about the system, not about the disease. To learn what lies at the base, ask someone who lives there. Or read her notebook.',
        '届出数はピラミッドの頂点だ。病気になった人の一部が受診し、受診した人の一部が検査され、検査された人の一部が定義を満たして届け出られる。どの層でも漏れる。「届出ゼロ」はシステムについての記述であって、病気についての記述ではない。底に何があるかを知るには、底に住む人に訊くしかない。あるいは、その人のノートを読むことだ。'),
      'n.verify'),
    'n.verify': scene(
      T('你請衛生所主任調出今年的門診日誌和死亡登記。不是不相信她——是因為明天會有人問你：除了一本筆記本，妳還有什麼？',
        'You ask the head of the health station to pull this year\'s clinic log and the death registrations. Not from disbelief: because tomorrow someone will ask what you have besides a notebook.',
        '衛生所長に頼み、今年の外来日誌と死亡届を出してもらう。彼女を疑っているのではない。明日、誰かに訊かれるからだ。ノート1冊のほかに、何があるのか、と。'),
      fork({ 'n.ver-early': 'abcdf', 'n.ver-none': 'eg', 'n.ver-h': 'h' }, T('逐筆核對', 'Check entry against entry', '一件ずつ照合する')), { mood: 'calm' }),
    'n.ver-early': scene(
      T('筆記本裡相關的五筆，衛生所的日誌對得上三筆——日期、姓名、主訴都對。診斷欄寫的是「上呼吸道感染」「疑似失智，轉介」「不明熱」。另外兩個人沒有來過衛生所。\n\n沒有一筆被通報。也沒有一筆應該被通報：三月三日以前，還沒有病例定義。\n\n她的本子比系統早了好幾個星期。',
        'Of the five relevant entries in the notebook, the station log matches three: date, name and complaint. The diagnosis column reads "upper respiratory infection", "possible dementia, referred", "fever of unknown origin". The other two never came to the station.\n\nNone was notified. None ought to have been: before 3 March there was no case definition.\n\nHer book was weeks ahead of the system.',
        'ノートの該当5件のうち、衛生所の日誌と3件が一致した。日付、氏名、主訴まで合う。診断欄には「上気道感染」「認知症疑い、紹介」「不明熱」とある。残る2人は衛生所に来ていない。\n\n届け出られたものは一件もない。届け出るべきものもなかった。3月3日以前には、症例定義がまだ存在しなかったのだから。\n\n彼女の帳面は、システムより何週間も先を行っていた。'),
      'n.promise', { mood: 'tension', show: ['x.stn-early'] }),
    'n.ver-none': scene(
      T('衛生所的日誌和她的本子一樣安靜。發燒就診人次在往年的範圍內，死亡人數也是。沒有不明原因的肺炎，沒有「突然忘東忘西」的轉介。\n\n這不是「沒有資料」。這是兩份獨立的資料，都說：三月以前，這裡什麼都沒有。\n\n一個持續在人群裡傳了好幾週的東西，不會留下這麼乾淨的一月和二月。',
        'The station log is as quiet as her book. Visits for fever lie within the range of other years. So do deaths. No unexplained pneumonia, no referral for "sudden forgetfulness".\n\nThis is not an absence of data. It is two independent records both saying that before March there was nothing here.\n\nSomething that had been passing among people for weeks would not leave so clean a January and February.',
        '衛生所の日誌も、彼女の帳面と同じく静かだった。発熱での受診は例年の範囲内。死亡数も同じ。原因不明の肺炎もなく、「急な物忘れ」での紹介もない。\n\nこれは「データがない」のではない。独立した二つの記録が、ともに、3月より前にここには何もなかったと言っている。\n\n何週間も人の間で広がっていたものが、これほどきれいな1月と2月を残すことはない。'),
      'n.promise', { mood: 'tension', show: ['x.stn-none'] }),
    'n.ver-h': scene(
      T('衛生所的日誌上，這些人全都掛在同一個診斷碼底下。但你照她畫的那條線重排一次，兩邊的樣子完全不同。\n\n左邊：七個人，集中在兩個日期之後的一天內發病，沒有任何家人被傳染。\n右邊：九個人，日期一路往後排，一家接一家。\n\n把它們加在一起，你得到一條誰也解釋不了的曲線。分開，是兩條教科書上的曲線。',
        'In the station log all these people sit under a single diagnosis code. But when you re-sort them along the line she drew, the two sides look nothing alike.\n\nLeft: seven people, falling ill within a day of two dates, and no relative infected.\nRight: nine people, their dates running steadily later, household after household.\n\nAdd them together and you have a curve nobody can explain. Apart, they are two curves from a textbook.',
        '衛生所の日誌では、この人々は全員、同じ診断コードの下に並んでいる。だが彼女が引いた線に沿って並べ直すと、両側はまるで違う姿をしていた。\n\n左：7人。二つの日付の翌日までに集中して発症し、家族への感染は一例もない。\n右：9人。日付は後ろへ後ろへと続き、家から家へと移っていく。\n\n足し合わせれば、誰にも説明できない曲線になる。分ければ、教科書通りの曲線が二本だ。'),
      'n.promise', { mood: 'tension', show: ['x.stn-h'] }),
    'n.promise': scene(
      T('天快黑了。勒法吾斯送你們到門口。\n\n「八八風災那一年，來了很多人，」她說。「抽血的、問卷的、照相的。大家都很客氣。然後就沒有人回來告訴我們，那些血驗出什麼。」\n\n她看著你手上的手機，裡面是她四十一本筆記本其中十二頁的照片。',
        'It is nearly dark. Ljavaus sees you to the door.\n\n"The year of the August flood, a great many people came," she says. "Blood samples, questionnaires, photographs. All very polite. And then nobody came back to tell us what the blood showed."\n\nShe looks at the telephone in your hand. It holds photographs of twelve pages from her forty-one notebooks.',
        '日が暮れかけていた。ラヴァウスが戸口まで送ってくれる。\n\n「八八水害の年には、大勢来たよ」と彼女は言った。「採血の人、アンケートの人、写真の人。みんな礼儀正しかった。それきり、あの血で何が分かったか、誰も教えに戻ってこなかった」\n\n彼女はあなたの手の中の携帯を見ている。そこには、彼女の41冊のノートのうち、12ページ分の写真が入っている。'),
      [
        ch('return', 'n.report', T('「結果出來，我自己上來講。不管是什麼結果。」', '"When there are results I shall come up and tell you myself. Whatever they are."', '「結果が出たら、私が自分で伝えに来ます。どんな結果でも」'), { add: { respect: 1 }, points: 5 }),
        ch('honest', 'n.report', T('「我不能保證。我會請衛生所轉達。」', '"I cannot promise. I shall ask the health station to pass it on."', '「約束はできません。衛生所から伝えてもらいます」')),
      ], { mood: 'elegy', speaker: lj }),
    'n.report': scene(
      T('下山的路上訊號回來了。恩沃蘇的訊息只有一行：「所以？」',
        'On the way down the signal comes back. Nwosu\'s message is one line: "Well?"',
        '山を下る途中で電波が戻った。ンウォスからのメッセージは1行だけ。「それで？」'),
      [
        ch('early', 'n.judge', T('「它在我們的七個人之前就開始了。三月三日不是起點，只是我們開始看的那一天。」', '"It began before our seven. The third of March is not where it started. It is where we began to look."', '「あの7人より前に始まっています。3月3日は起点ではなく、私たちが見始めた日です」'), { set: { call: 1 } }),
        ch('sharp', 'n.judge', T('「三月以前什麼都沒有，兩份獨立紀錄都這麼說。它有一個很銳利的起點。」', '"Before March there is nothing; two independent records agree. It has a very sharp beginning."', '「3月より前には何もありません。独立した二つの記録がそう言っています。鋭い起点があります」'), { set: { call: 2 } }),
        ch('two', 'n.judge', T('「我們的病例定義底下有兩種病。」', '"There are two diseases under our case definition."', '「私たちの症例定義の下に、二つの病気があります」'), { set: { call: 3 } }),
        ch('shelve', 'n.end-shelved', T('「一本手寫筆記，無法引用。列為參考。」', '"A handwritten notebook. It cannot be cited. Filed for reference."', '「手書きのノートです。引用はできません。参考扱いにします」')),
      ], { mood: 'tension' }),
    'n.judge': scene(
      T('你打完那一行字，又補了一句：「來源：一位退休公衛護理長的逐日紀錄，已與衛生所日誌核對。來源可靠度 B。」\n\n巴特巴雅爾在副駕駛座上，把一個採檢冰桶抱在腿上，像抱著一隻貓。',
        'You type the line and add another: "Source: daily record kept by a retired public health head nurse, checked against the station log. Source reliability B."\n\nIn the passenger seat Batbayar holds a specimen cool-box on her knees as one holds a cat.',
        'その1行を打ち、もう一文を添えた。「情報源：退職した保健師長による日々の記録。衛生所の日誌と照合済み。情報源の信頼性B」\n\n助手席のバトバヤルは、検体用のクーラーボックスを猫のように膝に抱えている。'),
      judge, { mood: 'calm' }),
    'n.end-heard': ending('e.notebook-heard', 'triumphant',
      T('第四十一本', 'The forty-first book', '41冊目'),
      T('證據板上多了一張手寫紙頁的照片，旁邊標著它的評級。這是板上第一件不是從機器裡出來的東西。\n\n它改變的不是答案，是問題。從今晚起，沒有人再問「三月三日發生了什麼」。\n\n勒法吾斯當晚在本子上寫：「下午，高雄來兩個人。一個會跟狗講話。」',
        'On the Evidence Board there is now a photograph of a handwritten page, with its grading beside it. It is the first thing on the board that did not come out of a machine.\n\nWhat it changes is not the answer. It is the question. From tonight nobody asks "what happened on the third of March".\n\nThat evening Ljavaus writes in her book: "Afternoon. Two people from Kaohsiung. One of them talks to dogs."',
        'エビデンスボードに、手書きのページの写真が一枚加わった。横に格付けが記されている。ボードの上で、機械から出てきたのではない最初のものだ。\n\n変わったのは答えではない。問いだ。今夜から、「3月3日に何が起きたのか」と訊く者はいない。\n\nラヴァウスはその晩、帳面に書いた。「午後、高雄から二人来る。一人は犬と話ができる」'),
      [['flag.notebook_trusted', 1], ['flag.ch5_read_right', 1], ['mys.cred', 4], ['mys.proof', 1], ['mys.trust', 3]]),
    'n.end-misread': ending('e.notebook-misread', 'pyrrhic',
      T('讀到了，沒讀懂', 'Read, not understood', '読んだが、読めていない'),
      T('你把筆記本帶回了指揮中心，這已經比大多數人做得多。\n\n但你轉述的那一句，不是她寫的那一句。你讀的時候，心裡已經有一個故事，於是那十二頁就成了那個故事的插圖。\n\n原件還在山上，橡皮筋綁著。它說的話沒有變。',
        'You brought the notebook back to the command center, which is more than most would have done.\n\nBut the sentence you reported is not the sentence she wrote. You read with a story already in mind, and so the twelve pages became illustrations to that story.\n\nThe original is still on the mountain under its rubber band. What it says has not changed.',
        'あなたはノートを指揮センターまで持ち帰った。大半の人より、ずっと多くのことをした。\n\nだが、あなたが伝えた一文は、彼女が書いた一文ではない。読む時、あなたの頭にはすでに物語があり、あの12ページはその物語の挿絵になった。\n\n原本はまだ山の上にあり、輪ゴムで留められている。そこに書かれた言葉は、変わっていない。'),
      [['flag.notebook_trusted', 1], ['flag.ch5_read_right', 0], ['mys.cred', 1], ['mys.believed', 3]]),
    'n.end-shelved': ending('e.notebook-shelved', 'grim',
      T('附件十七', 'Annex 17', '付属資料17'),
      T('筆記本的十二張照片被存進共享資料夾，檔名是日期加上「社區非正式紀錄」。\n\n沒有人說它不重要。只是每一次會議，它都排在議程的最後一項，而每一次會議都超時。\n\n幾個月後，有人在寫檢討報告時打開了那個資料夾，讀了十分鐘，然後很久沒有說話。',
        'The twelve photographs go into a shared folder under the date and the words "informal community record".\n\nNobody says it is unimportant. Only that at every meeting it is the last item on the agenda, and every meeting overruns.\n\nMonths later someone writing the after-action report opens the folder, reads for ten minutes, and says nothing for a long while.',
        'ノートの写真12枚は共有フォルダに保存された。ファイル名は日付と「地域の非公式記録」。\n\n重要でないと言った者はいない。ただ、どの会議でも議題の最後に置かれ、どの会議も時間を超過した。\n\n数か月後、検証報告を書いていた誰かがそのフォルダを開き、10分間読み、長い間黙っていた。'),
      [['flag.notebook_ignored', 1], ['mys.trust', -3], ['mys.days', 6]]),
  },
  exhibits: {
    'x.map': map(
      T('屏東山地鄉與高雄港', 'The Pingtung mountain township and Kaohsiung harbour', '屏東の山地郷と高雄港'),
      [22.58, 120.5], 45,
      [
        [22.53, 120.64, 'site', T('勒法吾斯的部落', 'Ljavaus\'s village', 'ラヴァウスの集落')],
        [22.55, 120.6, 'site', T('鄉衛生所', 'Township health station', '郷の衛生所')],
        [22.6, 120.56, 'site', T('隘寮溪疏濬工區', 'Ailiao river dredging works', '隘寮渓の浚渫工区')],
        [22.56, 120.32, 'site', T('高雄港', 'Port of Kaohsiung', '高雄港')],
        [22.76, 120.31, 'site', T('橋頭科學園區', 'Ciaotou science park', '橋頭サイエンスパーク')],
        [22.94, 120.46, 'site', T('內門', 'Neimen', '内門')],
      ]),
    'x.nb-a': doc(NB, T(
      '1/28　山下阿雄的鹿寮，死一頭公鹿。他說是打架。\n2/6　阿雄的工人（外地人）發燒，講話顛三倒四，躺一個禮拜。沒看醫生。\n2/14　阿雄的太太發燒、頭痛。去診所拿藥。\n2/20　今年鹿茸提早割。價錢比去年少三成。問阿雄，說鹿都好。去看，鹿真的都好。\n2/22　進香團去內門，吃桌。我們這裡去九個。有鹿茸酒。\n3/6　進香團的阿福發燒。3/8 送高雄。',
      '28 Jan. A-hsiung\'s deer shed down the hill. One stag dead. He says fighting.\n6 Feb. A-hsiung\'s hired man (not from here), fever, talking back to front, a week in bed. Saw no doctor.\n14 Feb. A-hsiung\'s wife, fever and headache. Fetched medicine from the clinic.\n20 Feb. Velvet cut early this year. Price thirty per cent below last year. Asked A-hsiung; says deer all well. Went to look. Deer are all well.\n22 Feb. Pilgrimage group to Neimen, banquet. Nine went from here. There was velvet wine.\n6 Mar. A-fu of the pilgrimage group, fever. 8 Mar, taken to Kaohsiung.',
      '1/28　下の阿雄の鹿小屋で雄鹿が1頭死ぬ。喧嘩だと言う。\n2/6　阿雄の雇い人（よその人）が熱。話があべこべ。1週間寝込む。医者にはかからず。\n2/14　阿雄のおかみさん、熱と頭痛。診療所で薬をもらう。\n2/20　今年は鹿茸を早く切った。値段は去年より3割安い。阿雄に訊くと、鹿はみんな元気だと言う。見に行った。本当にみんな元気。\n2/22　進香団が内門へ。宴席。ここから9人。鹿茸酒が出た。\n3/6　進香団の阿福が熱。3/8、高雄へ運ばれる。')),
    'x.nb-b': doc(NB, T(
      '1/15　頭目家的 vuvu 發燒，晚上不認得孫子。五天好。\n（空）\n2/7　頭目家的孫女（國中）發燒。離 vuvu 二十三天。\n（空）\n3/4　孫女的同學發燒。離孫女二十五天。\n3/4　vuvu 的教會朋友也是。離 vuvu 四十八天？中間還有人嗎？\n我以前學的是十四天。這個不是十四天。',
      '15 Jan. The vuvu at the headman\'s house, fever; at night did not know her grandson. Well in five days.\n(nothing)\n7 Feb. The headman\'s granddaughter (junior high), fever. Twenty-three days after the vuvu.\n(nothing)\n4 Mar. The granddaughter\'s classmate, fever. Twenty-five days after the granddaughter.\n4 Mar. The vuvu\'s friend from church too. Forty-eight days after the vuvu? Was there somebody in between?\nWhat I was taught was fourteen days. This is not fourteen days.',
      '1/15　頭目の家のvuvuが熱。夜、孫の顔が分からない。5日で治る。\n（なし）\n2/7　頭目の家の孫娘（中学生）が熱。vuvuから23日。\n（なし）\n3/4　孫娘の同級生が熱。孫娘から25日。\n3/4　vuvuの教会の友だちも。vuvuから48日？　間に誰かいたのか。\n昔習ったのは14日。これは14日じゃない。')),
    'x.nb-c': doc(NB, T(
      '2/12　東北風很大。溪床疏濬的土吹上來，衣服都黃。\n2/19　阿財家的狗咳，不吃。\n2/23　我的狗也咳。教會旁邊那隻也是。三隻。\n3/1　阿財的狗死。\n3/5　開怪手的阿明發燒、咳、頭痛。他太太沒事。\n3/9　另一個開怪手的也是。他們家五個人，只有他。\n去年二月也有一次。去年的本子第十六頁。',
      '12 Feb. Strong north-east wind. Spoil from the riverbed dredging blown up here. Washing all yellow.\n19 Feb. A-cai\'s dog coughing, off its food.\n23 Feb. My dog coughing too. And the one by the church. Three.\n1 Mar. A-cai\'s dog dead.\n5 Mar. A-ming, excavator driver: fever, cough, headache. His wife is well.\n9 Mar. Another excavator driver the same. Five in that house; only him.\nThere was a time like this last February. Last year\'s book, page 16.',
      '2/12　北東の風が強い。河床の浚渫の土が吹き上がる。洗濯物がみな黄色。\n2/19　阿財の犬が咳、食べない。\n2/23　うちの犬も咳。教会の横の犬も。3匹。\n3/1　阿財の犬が死ぬ。\n3/5　ショベルカーの阿明が熱、咳、頭痛。奥さんは何ともない。\n3/9　もう一人のショベルカーの人も同じ。5人家族で、その人だけ。\n去年の2月にも一度あった。去年の帳面の16ページ。')),
    'x.nb-d': doc(NB, T(
      '12/18　長青會遊覽車下山聽講座。三十二人。\n12/29　秀妹，六十一。鍋子燒乾兩次。老了。\n1/15　長青會，第二次。\n1/26　秀妹的先生，也開始忘。兩個人一起？\n2/3　阿菊，五十八。找不到回家的路。她不老。\n2/12　長青會，第三次。我問講座講什麼。說聽完可以打針，第一次不用錢。\n2/27　阿菊嗆到，肺炎，送屏東。\n秀妹、秀妹的先生、阿菊：三個都有打。沒去的人：沒有一個這樣。',
      '18 Dec. Seniors\' club coach down to town for a talk. Thirty-two went.\n29 Dec. Hsiu-mei, 61. Let the pan boil dry twice. Getting old.\n15 Jan. Seniors\' club, second trip.\n26 Jan. Hsiu-mei\'s husband begins to forget too. Both of them?\n3 Feb. A-chu, 58. Could not find the way home. She is not old.\n12 Feb. Seniors\' club, third trip. Asked what the talk is about. They say afterwards you may have an injection, first time free.\n27 Feb. A-chu choked; pneumonia; taken to Pingtung.\nHsiu-mei, her husband, A-chu: all three had the injection. Those who did not go: not one like this.',
      '12/18　長寿会が貸切バスで町の講座へ。32人。\n12/29　秀妹、61歳。鍋を二度空焚き。年だ。\n1/15　長寿会、2回目。\n1/26　秀妹の旦那も物忘れが始まる。二人そろって？\n2/3　阿菊、58歳。帰り道が分からなくなる。この人は年じゃない。\n2/12　長寿会、3回目。講座で何を話すのか訊いた。終わると注射が打てて、初回はただだと言う。\n2/27　阿菊がむせて肺炎。屏東へ運ばれる。\n秀妹、秀妹の旦那、阿菊：3人とも打っている。行かなかった人：こうなった人は一人もいない。')),
    'x.nb-f': doc(NB, T(
      '2/9　阿蘭的女兒從橋頭回來。發燒，咳。躺八天。公司說不用看醫生。\n2/16　阿蘭的 vuvu 發燒。離七天。\n2/22　vuvu 隔壁的阿嬤發燒。離六天。\n2/28　阿嬤的媳婦。離六天。\n3/3　電視說高雄有怪病。\n我們這裡的，是從橋頭回來的那個開始的。不是從港口。',
      '9 Feb. A-lan\'s daughter home from Ciaotou. Fever, cough. Eight days in bed. Company says no need for a doctor.\n16 Feb. A-lan\'s vuvu, fever. Seven days on.\n22 Feb. The old lady next door to the vuvu, fever. Six days on.\n28 Feb. The old lady\'s daughter-in-law. Six days on.\n3 Mar. Television says there is a strange disease in Kaohsiung.\nOurs began with the one who came home from Ciaotou. Not from the harbour.',
      '2/9　阿蘭の娘が橋頭から帰る。熱、咳。8日間寝込む。会社は医者にかからなくていいと言う。\n2/16　阿蘭のvuvuが熱。7日後。\n2/22　vuvuの隣のおばあさんが熱。6日後。\n2/28　おばあさんの嫁。6日後。\n3/3　テレビが、高雄で変な病気と言う。\nうちのは、橋頭から帰ってきたあの子から始まった。港からじゃない。')),
    'x.nb-none': doc(NB, T(
      '1/9　感冒三個。都是小孩。\n1/22　阿公（八十八）過世。心臟。等很久了。\n2/4　阿旺痛風。又喝。\n2/17　vuvu（八十四）過世。睡著走的。\n2/26　小學流鼻水，五個。\n3/2　沒有事。\n3/3　在港口上班的阿德發燒。他上禮拜六在高雄。\n3/4　在港口上班的另一個也是。同一天在高雄。\n三月以前：沒有。我每一頁都再看過一次。',
      '9 Jan. Three colds. All children.\n22 Jan. Grandfather (88) died. Heart. Long expected.\n4 Feb. A-wang\'s gout. Drinking again.\n17 Feb. A vuvu (84) died. In her sleep.\n26 Feb. Runny noses at the primary school, five.\n2 Mar. Nothing.\n3 Mar. A-te, who works at the harbour, fever. He was in Kaohsiung last Saturday.\n4 Mar. Another who works at the harbour, the same. In Kaohsiung the same day.\nBefore March: nothing. I have looked at every page again.',
      '1/9　風邪3人。みな子ども。\n1/22　おじいさん（88）が亡くなる。心臓。長く待っていた。\n2/4　阿旺の痛風。また飲んでいる。\n2/17　vuvu（84）が亡くなる。眠ったまま。\n2/26　小学校で鼻水、5人。\n3/2　何もなし。\n3/3　港で働く阿徳が熱。先週の土曜は高雄にいた。\n3/4　港で働くもう一人も同じ。同じ日に高雄にいた。\n3月より前：なし。全部のページをもう一度見た。')),
    'x.nb-h': doc(NB, T(
      '（左欄）\n3/4　阿美一家三個。中午吃蛤蜊湯，下午吐，晚上阿美不認得人。不咳。魚車星期二買的。\n3/7　阿順夫妻。一樣。魚車星期五。\n3/8　雜貨店老闆。一樣。\n\n（右欄）\n3/2　國小老師發燒，咳。腦筋清楚。\n3/8　老師的先生。\n3/13　老師隔壁。\n3/14　隔壁的小孩。\n\n左邊的不會傳。右邊的會。這是兩種病。',
      '(left column)\n4 Mar. A-mei\'s family, three of them. Clam soup at noon, vomiting by afternoon, by evening A-mei did not know people. No cough. Bought from the fish lorry on Tuesday.\n7 Mar. A-shun and his wife. The same. Fish lorry, Friday.\n8 Mar. The grocer. The same.\n\n(right column)\n2 Mar. Primary-school teacher, fever and cough. Head clear.\n8 Mar. The teacher\'s husband.\n13 Mar. The teacher\'s neighbour.\n14 Mar. The neighbour\'s child.\n\nThe left side does not pass on. The right side does. These are two sicknesses.',
      '（左の欄）\n3/4　阿美の一家3人。昼にハマグリ汁、午後に吐き、夜には阿美が人の顔を忘れる。咳なし。火曜に魚屋のトラックで買った。\n3/7　阿順夫婦。同じ。魚屋のトラック、金曜。\n3/8　雑貨屋の主人。同じ。\n\n（右の欄）\n3/2　小学校の先生が熱と咳。頭ははっきり。\n3/8　先生の旦那。\n3/13　先生の隣。\n3/14　隣の子ども。\n\n左はうつらない。右はうつる。これは二つの病気。')),
    'x.stn-early': table(STN, SCOLS, [
      [T('發燒就診人次', 'Visits for fever', '発熱での受診'), 61, 48, T('二月偏高', 'High in February', '2月に多い')],
      [T('「意識或記憶改變」轉介', 'Referrals for altered consciousness or memory', '「意識・記憶の変化」での紹介'), 4, 1, T('四筆中三筆見於筆記本', 'Three of the four are in the notebook', '4件中3件がノートにある')],
      [T('死亡登記', 'Deaths registered', '死亡届'), 7, 6, '-'],
      [T('法定傳染病通報', 'Notifications', '法定感染症の届出'), 0, 0, T('三月三日前無病例定義', 'No case definition before 3 March', '3月3日以前は症例定義なし')],
    ]),
    'x.stn-none': table(STN, SCOLS, [
      [T('發燒就診人次（至三月二日）', 'Visits for fever (to 2 March)', '発熱での受診（3月2日まで）'), 44, 48, T('在往年範圍內', 'Within the range of other years', '例年の範囲内')],
      [T('「意識或記憶改變」轉介（至三月二日）', 'Referrals for altered consciousness or memory (to 2 March)', '「意識・記憶の変化」での紹介（3月2日まで）'), 1, 1, T('八十四歲，已知失智', 'Aged 84, known dementia', '84歳、既知の認知症')],
      [T('死亡登記', 'Deaths registered', '死亡届'), 6, 6, '-'],
      [T('三月三日至十五日發燒就診', 'Visits for fever, 3-15 March', '3月3日〜15日の発熱受診'), 9, 7, T('其中四人在高雄港工作', 'Four of them work at Kaohsiung harbour', 'うち4人は高雄港勤務')],
    ]),
    'x.stn-h': table(
      T('依筆記本的分欄重新整理（三月一日至十五日）', 'Re-sorted by the notebook\'s two columns (1-15 March)', 'ノートの二つの欄で並べ直す（3月1日〜15日）'),
      [T('組別', 'Group', '群'), T('人數', 'People', '人数'), T('發病日', 'Dates of onset', '発症日'), T('家中續發', 'Later cases at home', '家庭内の続発'), T('主要表現', 'Main features', '主な症状')],
      [
        [T('左欄', 'Left column', '左の欄'), 7, T('三月四日、七至八日', '4 March; 7-8 March', '3月4日、7〜8日'), 0, T('嘔吐、失憶，不咳', 'Vomiting, memory loss, no cough', '嘔吐、健忘、咳なし')],
        [T('右欄', 'Right column', '右の欄'), 9, T('三月二日至十五日，持續出現', '2 to 15 March, continuing', '3月2日〜15日、継続'), 5, T('發燒、咳嗽，意識清楚', 'Fever, cough, lucid', '発熱、咳、意識清明')],
      ],
      T('衛生所日誌將十六人全部登記為同一診斷碼。', 'The station log records all sixteen under one diagnosis code.', '衛生所の日誌は16人全員を同じ診断コードで記録している。')),
  },
  debrief: {
    history: T(
      '本章為虛構，但社區裡的非正式觀察一再比正式系統更早看見疫情。一九九三年美國四角地區的漢他病毒肺症候群，納瓦荷族長者的口述傳統指出：松子豐收的年份，老鼠變多，接著就有人死——這個線索後來被生態學研究證實。一九八七年加拿大愛德華王子島的貽貝中毒事件，則是「吃了之後失憶」的食物中毒，與感染無關。台灣二〇〇九年莫拉克風災（八八風災）後，災區部落確實歷經大量外來調查；研究結果是否回到社區，至今仍是研究倫理的核心問題。',
      'This chapter is fiction, but informal observation in a community has repeatedly seen an outbreak before the formal system. In the 1993 hantavirus pulmonary syndrome outbreak in the Four Corners region of the United States, Navajo elders\' oral tradition held that in years of heavy pine-nut harvest the mice multiply and deaths follow; ecological studies later bore that out. The 1987 mussel poisoning on Prince Edward Island in Canada was a food intoxication that took away memory, and no infection at all. After Typhoon Morakot in Taiwan in 2009, indigenous villages in the disaster area did receive a great many outside investigators; whether findings go back to the community remains a central question of research ethics.',
      '本章はフィクションだが、地域の非公式な観察が、公式のシステムより先に流行を捉えた例は繰り返しある。1993年、米国フォーコーナーズ地域のハンタウイルス肺症候群では、ナバホの長老の口承が、松の実が豊作の年にはネズミが増え、続いて死者が出ると伝えていた。この手がかりは後に生態学研究で裏付けられた。1987年のカナダ・プリンスエドワード島のムール貝中毒は、「食べた後に記憶を失う」食中毒であり、感染症ではなかった。台湾では2009年のモーラコット台風（八八水害）の後、被災地の先住民集落に実際に多くの外部調査が入った。結果が地域に還元されるかどうかは、今も研究倫理の中心的な問いである。'),
    lessons: [
      T('零通報是關於系統的陳述，不是關於疾病的陳述。', 'No notifications is a statement about the system, not about the disease.', '届出ゼロは、システムについての記述であって、病気についての記述ではない。'),
      T('來源的可靠度與內容的可信度要分開評，並以獨立資料查證。', 'Grade a source\'s reliability and an item\'s credibility separately, and corroborate with independent records.', '情報源の信頼性と内容の確からしさは分けて評価し、独立した記録で裏付ける。'),
      T('乾淨的空白也是證據：兩份獨立紀錄都說「沒有」，就是一個發現。', 'A clean blank is evidence too: when two independent records both say "nothing", that is a finding.', 'きれいな空白も証拠である。独立した二つの記録がともに「なし」と言うなら、それは一つの所見だ。'),
      T('帶走資料的人，有責任把結果帶回來。', 'Whoever takes data away is obliged to bring the results back.', 'データを持ち去る者には、結果を持ち帰る責任がある。'),
    ],
    sources: [
      'Nichol ST et al. Genetic identification of a hantavirus associated with an outbreak of acute respiratory illness. Science 1993',
      'Stumpff CD. Hantavirus and the Navajo Nation: a double jeopardy disease. Indian Health Service Provider 2010',
      'Perl TM et al. An outbreak of toxic encephalopathy caused by eating mussels contaminated with domoic acid. N Engl J Med 1990',
      'WHO. Early detection, assessment and response to acute public health events: implementation of early warning and response with a focus on event-based surveillance, 2014',
    ],
    dramatized: T('勒法吾斯、她的部落與筆記本內容皆為虛構；排灣族親屬稱謂 vuvu（祖父母輩／孫輩）為真實用語。筆記本的內容隨隱藏的「真相包」而異。', 'Ljavaus, her village and the contents of the notebook are invented; the Paiwan kin term vuvu (grandparent or grandchild) is real. What the notebook contains varies with the hidden truth package.', 'ラヴァウス、彼女の集落、ノートの内容は架空である。パイワン語の親族呼称vuvu（祖父母／孫）は実在の言葉である。ノートの内容は、隠された「真相パッケージ」によって変わる。'),
  },
};
