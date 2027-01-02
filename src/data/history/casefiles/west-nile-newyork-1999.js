// New York, summer 1999, and a coda in Tainan years later: the St. Louis encephalitis that was not, and the birds nobody would sign for.
// Two things run through it: "that is not ours" (whose bird is it?) and "a coincidence" (has anybody checked?).
// The player, a Taiwanese veterinarian in a department for people, is invented. Nobody is named. Facts: src/data/history/factcheck.js.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, eq, doc, table, timeline, panel, lightbox } from '../dsl.js';

const at = (lat, lon, place) => ({ lat, lon, place });
const CITY = at(40.7155, -74.0025, T('紐約曼哈頓，市衛生局', 'Manhattan, the city Health Department', 'ニューヨーク、マンハッタンの市衛生局'));
const QUEENS = at(40.765, -73.817, T('紐約皇后區北部', 'Northern Queens, New York', 'ニューヨーク、クイーンズ区北部'));
const ZOO = at(40.8506, -73.877, T('紐約布朗克斯，動物園', 'The Bronx, the zoo', 'ニューヨーク、ブロンクス区の動物園'));
const ALBANY = at(42.6526, -73.7562, T('紐約州奧爾巴尼，研討會', 'Albany, New York State, a scientific meeting', 'ニューヨーク州オールバニ、研究集会'));
const ISLAND = at(40.9, -72.75, T('長島，馬場（位置為示意）', 'Long Island, a stable (position illustrative)', 'ロングアイランド、厩舎（位置は例示）'));
const FORT = at(40.793, -73.777, T('皇后區，托登堡', 'Queens, Fort Totten', 'クイーンズ区、トッテン砦'));
const TAINAN = at(22.99, 120.2, T('台南，多年以後', 'Tainan, years later', '台南、何年ものち'));
const CASE = T('打開那份報告', 'Open the report', 'その報告書を開く');
const DRAWER = T('拉開抽屜', 'Pull open the drawer', '引き出しを開ける');

export default {
  id: 'cf.west-nile-newyork-1999', kind: 'historical', structure: 'reversal',
  era: { year: 1999, place: T('美國紐約', 'New York, United States', '米国ニューヨーク'), lat: 40.75, lon: -73.85 },
  title: T('這隻鳥不歸我們管', 'Not Our Bird', 'うちの鳥ではありません'),
  subtitle: T('1999 年，紐約西尼羅病毒疫情', 'West Nile virus, New York, 1999', '1999年、ニューヨークの西ナイルウイルス流行'),
  teaser: T(
    '權威實驗室說，這是聖路易腦炎。市長宣布了，噴藥車也出發了，案子算是破了。只有一件小事對不上：烏鴉從六月起就一直死，而聖路易腦炎不會讓鳥死。整棟大樓只有你是獸醫。每一支電話都客氣地告訴你：「大概是巧合。」',
    'The best laboratory in the country says it is St. Louis encephalitis. The mayor has announced it, the spray trucks have gone out, and the case is as good as closed. One small thing does not fit. The crows have been dying since June, and St. Louis encephalitis does not kill birds. You are the only veterinarian in the building. And every voice on the telephone tells you politely: "Probably a coincidence."',
    '国でいちばん権威のある検査室が、セントルイス脳炎だと言いました。市長が発表し、薬剤散布車も出発。事件は解決したも同然です。合わないことが一つだけ。カラスは六月から死に続けていて、セントルイス脳炎で鳥は死なないのです。この建物に獣医師はあなた一人。どこに電話しても、丁寧にこう言われます。「たぶん偶然でしょう」'),
  pov: T('在紐約市衛生局受訓的台灣獸醫師，全局唯一看得懂鳥的人（虛構角色）', 'A veterinarian from Taiwan, training at the New York City Health Department, and the only one there who can read a bird (invented)', 'ニューヨーク市衛生局で研修中の、台湾から来た獣医師。局内でただ一人、鳥が分かる（架空の人物）'),
  difficulty: 3, minutes: 30, tags: ['west-nile', 'vector-borne', 'zoonosis', 'one-health', 'encephalitis', 'laboratory', 'surveillance', 'risk-communication'],
  // trust: will people believe the next announcement (on screen); sle: how much the name "St. Louis" still holds (on screen until it falls);
  // link: how many pieces reached the desk that needed them; cry: in Tainan you announced the worst before checking
  vars: { trust: 50, sle: 95, link: 0, cry: 0 },
  gauge: { var: 'sle', from: 'd.spray', done: 'n.flip', label: T('聖路易？', 'St. Louis?', 'セントルイス？') },
  start: 'n.desk',
  nodes: {
    /* ---------- Act I: two telephones ---------- */
    'n.desk': scene(T(
      '1999 年 8 月 23 日，紐約市衛生局。你來受訓第二個月，名牌上寫著「獸醫師」，所以大家都很好奇你在這裡做什麼。你也是。\n\n左邊的電話響。皇后區一家醫院的傳染科醫師：兩位年長病人，發燒、意識不清，手腳軟得抬不起來。會不會是肉毒桿菌？\n\n右邊的電話也響，轉給你，因為「跟動物有關」。一位皇后區的太太：「我家後院又死了一隻烏鴉。這星期第四隻了。」\n\n隔壁的同事摀住話筒，小聲說：「鳥不歸我們管。」然後遞來一張便條，上面是另一個機關的電話。',
      `23 August 1999, the New York City Health Department. It is your second month of training. Your badge says VETERINARIAN, so everybody is curious about what you are doing here. So are you.\n\nThe telephone on the left rings. It is an infectious disease doctor at a hospital in Queens. Two elderly patients, feverish and confused, with arms and legs too limp to lift. Could it be botulism?\n\nThe telephone on the right rings too. They put it through to you, because "it is about an animal". A lady in Queens says: "There is another dead crow in my back yard. That makes four this week."\n\nThe colleague beside you covers the receiver. "Birds are not ours," comes the whisper, along with a slip of paper bearing some other agency's number.`,
      '1999年8月23日、ニューヨーク市衛生局。研修に来て二か月目です。名札には「獣医師」とあるので、ここで何をしているのかと、みんなが不思議がります。あなたも不思議です。\n\n左の電話が鳴りました。クイーンズ区の病院の感染症科医です。高齢の患者が二人、発熱と意識の混濁があり、手足に力が入らず持ち上がらない。ボツリヌス症ではないか。\n\n右の電話も鳴ります。「動物のことだから」と、あなたに回されました。クイーンズ区の女性です。「うちの裏庭で、またカラスが死んでるの。今週で四羽目よ」\n\n隣の同僚が受話器を手でふさぎ、小声で言いました。「鳥はうちの担当じゃない」。差し出されたメモには、よその役所の電話番号がありました。'),
    [
      pick('same', 'd.cluster', T('把兩通電話記在同一頁：地址、日期、人、鳥', 'Write both calls on the same page: address, date, person, bird', '二本の電話を同じページに書く。住所、日付、人、鳥'), { add: { link: 1 } }),
      pick('pass', 'd.cluster', T('照便條唸號碼給她，祝她順利', 'Read her the number on the slip, and wish her luck', 'メモの番号を読み上げ、うまくいくといいですね、と言う')),
      pick('bare', 'd.cluster', T('「死了就丟掉吧。」先處理人', '"If it is dead, just throw it away." People come first', '「死んでいるなら捨ててください」。人のほうが先だ'), { add: { trust: -10 } }),
    ], { mood: 'calm', show: ['x.slips'], at: CITY }),
    'd.cluster': deduce('single', T('醫院把紀錄傳真過來。病人分別由不同的醫師照顧，每個人的初步診斷都不一樣。傳染科醫師是怎麼發現不對勁的？', 'The hospital faxes its records. The patients are under different doctors, and each has been given a different first diagnosis. How did the infectious disease doctor see that something was wrong?', '病院から記録がファクスで届きました。患者の担当医はばらばらで、最初の診断も一人ずつ違います。感染症科医は、どうやっておかしいと気づいたのでしょうか。'), [
      ['test', '某一項檢驗給了答案', 'One of the tests gave the answer', 'ある検査が答えを出した'],
      ['stack', '把病歷疊在一起看：平常一年兩三次的脊髓液檢查，兩週內做了好幾次', 'By laying the records on top of each other: a spinal fluid test needed two or three times a year had been ordered again and again within two weeks', 'カルテを重ねて見た。ふだん年に二、三回の髄液検査が、二週間で何度も行われていた'],
      ['worst', '因為有一位病人特別嚴重', 'Because one patient was especially ill', '一人だけ特に重症だったから'],
    ], 'stack', T(
      '一份病歷說：肺炎。一份說：格林－巴利症候群。一份說：再觀察。分開來看，每一份都很合理。\n\n疊在一起，就不合理了。\n\n同一個季節，同一家醫院，突然有好幾位長輩需要抽脊髓液。把分散在別人抽屜裡的東西放到同一張桌上，這個動作，你接下來會做很多次。',
      'One record says pneumonia. Another says Guillain-Barré syndrome. Another says: keep under observation. Taken one at a time, each is perfectly reasonable.\n\nTogether they are not.\n\nIn one season, at one hospital, several elderly people suddenly needed their spinal fluid tested. You will be doing this a great deal from now on: taking things out of other people\'s drawers and putting them on one table.',
      '一枚のカルテには、肺炎。別の一枚には、ギラン・バレー症候群。また別の一枚には、経過観察。一枚ずつなら、どれももっともです。\n\n重ねると、もっともではなくなります。\n\n同じ季節、同じ病院で、急に何人もの高齢者に髄液検査が必要になったのです。よその引き出しに散らばったものを、一つの机に並べる。この作業を、あなたはこれから何度もすることになります。'), 'n.ward', { show: ['x.taps'] }),
    'n.ward': scene(T(
      '8 月 28 日，皇后區的醫院。典型的腦炎病人常常躁動不安。這裡的病人卻很安靜，軟軟地躺著，有幾位靠呼吸器呼吸。\n\n你們在走廊訪談家屬。吃過什麼？出過國嗎？養寵物嗎？答案沒有一樣的。\n\n一位先生握著太太的眼鏡，一直擦。「她很少出門的，」他說，「她就喜歡她的番茄。」\n\n帶隊的流行病學家翻到問卷最後一頁，已經沒有題目了。',
      `28 August, the hospital in Queens. Patients with encephalitis are often restless. These are quiet. They lie there, quite limp, and several are breathing with the help of a machine.\n\nYou interview the families in the corridor. What did they eat? Have they been abroad? Any pets? No two answers match.\n\nOne man is holding his wife's spectacles and keeps on polishing them. "She hardly goes anywhere," he says. "She just loves her tomatoes."\n\nThe epidemiologist leading the visit turns to the last page of the form. There are no questions left.`,
      '8月28日、クイーンズ区の病院。脳炎の患者は落ち着きをなくすことがよくあります。でも、ここの患者は静かです。ぐったりと横たわり、何人かは人工呼吸器につながれています。\n\n廊下で家族に話を聞きます。何を食べましたか。外国へは。ペットは。同じ答えは一つもありません。\n\nある男性は、妻の眼鏡を握って、ずっと拭いていました。「めったに出かけないんです」と言います。「トマトの世話が、とにかく好きで」\n\n率いている疫学者が調査票の最後のページをめくりました。もう、質問はありません。'),
    [
      pick('dusk', 'd.dusk', T('「番茄種在哪裡？她都什麼時候去澆水？」', '"Where does she grow them? And what time does she water them?"', '「トマトはどこに植えているんですか。水やりは、いつごろ？」'), { add: { link: 1, trust: 10 } }),
      pick('food', 'd.dusk', T('食物再問一遍。一定是漏了什麼菜', 'Go through the food once more. Some dish must have been missed', '食べ物をもう一度聞く。何か一品、聞き漏らしたに違いない')),
      pick('trip', 'd.dusk', T('請他再想想，是不是有親戚剛從國外回來', 'Ask him to think again. Has some relative just come back from abroad?', 'もう一度思い出してもらう。最近外国から帰った親戚はいないか')),
    ], { mood: 'elegy', at: QUEENS }),
    'd.dusk': deduce('single', T('沒有共同的食物，沒有共同的旅行。比較一致的只有：多半是年長者，傍晚喜歡待在戶外。下一步去哪裡找？', 'No food in common, no journey in common. Only one thing keeps coming back: most are elderly and like to be outdoors in the evening. Where do you look next?', '共通の食べ物も、共通の旅行もありません。割と一致しているのは、高齢の人が多く、夕方は外で過ごすのが好きなこと。次はどこを探しますか。'), [
      ['shop', '附近的超市', 'The local supermarket', '近所のスーパー'],
      ['water', '他們家後院，和附近任何積水的地方', 'Their back yards, and anywhere nearby where water is standing', '患者の家の裏庭と、近くの水がたまっている場所すべて'],
      ['air', '醫院的空調', 'The air conditioning in the hospital', '病院の空調'],
    ], 'water', T(
      '傍晚、戶外、夏末。有一種動物的作息，跟這三個條件完全相同。\n\n牠很小，會飛，叫聲很煩。',
      'Evening, outdoors, late summer. There is an animal that keeps exactly those hours.\n\nIt is small, it flies, and it makes a most annoying noise.',
      '夕方、屋外、夏の終わり。この三つにぴったり合う暮らしをしている生き物がいます。\n\n小さくて、飛んで、羽音がとてもうるさい生き物です。'), 'n.yard'),
    'n.yard': scene(T(
      '皇后區，傍晚六點。後院有一個沒人要的兒童泳池，水是綠的。你蹲下來，孑孓一扭一扭地往下躲。\n\n你在台灣看過一萬次了。全世界的孑孓都長得一副「我什麼都沒做」的樣子。\n\n同事在數水桶。你退後一步，差點踩到東西。\n\n番茄架底下，一隻烏鴉側躺著，翅膀半開，沒有傷口。\n\n隔著籬笆，鄰居老先生喊：「喔，又一隻？從六月就這樣了。我打過電話，他們說會記下來。」',
      `Queens, six in the evening. In the yard stands a paddling pool nobody wants any more, and the water is green. You crouch down. Mosquito larvae wriggle away towards the bottom.\n\nYou have seen this ten thousand times in Taiwan. All over the world they have the same look: who, me?\n\nYour colleague is counting buckets. You take a step back and nearly tread on something.\n\nUnder the tomato frame a crow is lying on its side with one wing half open. There is no wound.\n\n"Oh, another one?" calls the old man next door, over the fence. "It has been like that since June. I rang up about it. They said they would make a note."`,
      'クイーンズ区、午後六時。裏庭に、もう誰も使わない子ども用プールがあり、水は緑色です。しゃがむと、ボウフラがくねくねと底へ逃げていきました。\n\n台湾で一万回は見た光景です。世界じゅうどこでも、ボウフラは「何もしてませんよ」という顔をしています。\n\n同僚はバケツを数えています。一歩下がったとき、何かを踏みそうになりました。\n\nトマトの支柱の下に、カラスが一羽、横たわっています。翼は半開きで、傷はありません。\n\n垣根の向こうから、隣のおじいさんが声をかけました。「ああ、またか。六月からずっとこうだよ。電話もしたんだがね、記録しておきますって言われたよ」'),
    [
      pick('bag', 'n.verdict', T('戴手套，把烏鴉裝進雙層袋，貼上地址和日期', 'Put on gloves, double-bag the crow, and label it with the address and the date', '手袋をして、カラスを二重の袋に入れ、住所と日付を書いて貼る'), { add: { link: 1 } }),
      pick('only', 'n.verdict', T('只採蚊子。你們是來找蚊子的', 'Take mosquitoes only. That is what you came for', '蚊だけを採る。蚊を探しに来たのだから')),
      pick('bin', 'n.verdict', T('幫忙丟進垃圾桶，順手做好事', 'Drop it in the dustbin for them, as a kindness', '親切のつもりで、ごみ箱に捨ててあげる'), { add: { trust: -10 } }),
    ], { mood: 'tension', at: QUEENS }),
    'n.verdict': scene(T(
      '9 月 3 日。聯邦蟲媒病毒實驗室的傳真到了：聖路易腦炎，抗體陽性。\n\n辦公室裡有人鼓掌。有名字了。有名字的東西，就有辦法對付。\n\n同一天，市長宣布疫情，噴藥車和直升機準備出發。電話那頭有市民抗議：「聖路易？我這輩子沒去過聖路易！」\n\n主管把白板上的問號擦掉，寫上「已確認」，把筆遞給你：「報告你來收尾。名字就寫這個。」\n\n你看著那三個字。州實驗室傳來的另一頁，不知道被誰壓在咖啡杯底下：聖路易腦炎 PCR，陰性。',
      `3 September. The fax comes in from the federal laboratory for insect-borne viruses. St. Louis encephalitis: antibodies POSITIVE.\n\nSomebody in the office claps. It has a name. What has a name can be dealt with.\n\nThat same day the mayor announces the outbreak, and spray trucks and helicopters get ready. A citizen is protesting on the line: "St. Louis? I have never been to St. Louis in my life!"\n\nYour chief wipes the question mark off the whiteboard, writes CONFIRMED, and holds the pen out to you. "You finish the report. That is the name."\n\nYou look at the word. Another sheet, from the state laboratory, has ended up under somebody's coffee cup. St. Louis encephalitis, PCR: NEGATIVE.`,
      '9月3日。昆虫媒介ウイルスを扱う連邦の検査室から、ファクスが届きました。セントルイス脳炎、抗体陽性。\n\n事務所で誰かが拍手しました。名前がついた。名前のあるものなら、手の打ちようがあります。\n\n同じ日、市長が流行を発表し、薬剤散布車とヘリコプターが準備に入ります。電話の向こうでは市民が抗議しています。「セントルイスだって？　生まれてこのかた、行ったこともないぞ！」\n\n上司がホワイトボードの疑問符を消し、「確定」と書いて、ペンをあなたに差し出しました。「報告書の仕上げは頼む。名前はこれで」\n\nその二文字を見つめます。州の検査室から来た別の一枚が、誰かのコーヒーカップの下敷きになっていました。セントルイス脳炎、PCR、陰性。'),
    [
      pick('pencil', 'd.spray', T('「噴藥照做。名字我先用鉛筆寫。」把那張陰性一起夾進去', '"Spray, by all means. The name I shall write in pencil." Clip the negative in with it', '「散布は進めましょう。名前は、鉛筆で書いておきます」。陰性の紙も一緒に綴じる'), { add: { sle: -10, link: 1 } }),
      pick('ink', 'd.spray', T('用原子筆寫。最好的實驗室都說了', 'Write it in ink. The best laboratory has spoken', 'ボールペンで書く。いちばんの検査室がそう言ったのだ')),
      pick('shout', 'd.spray', T('衝進記者會：「這個名字可能是錯的！」', 'Burst into the press conference: "That name may be wrong!"', '記者会見に飛び込む。「その名前は、間違いかもしれません！」'), { add: { sle: -10, trust: -20 } }),
    ], { mood: 'tension', show: ['x.igm'], at: CITY }),
    'd.spray': deduce('single', T('你對名字有疑問。那麼，今晚的滅蚊要不要先停下來等？', 'You have doubts about the name. Should tonight\'s mosquito spraying wait until they are settled?', '名前に疑問があります。では、今夜の蚊の駆除は、はっきりするまで待つべきでしょうか。'), [
      ['stop', '要。名字不確定，什麼都不能做', 'Yes. Without a certain name nothing can be done', '待つべき。名前が不確かなら、何もできない'],
      ['go', '不用。線索都指向蚊子，先切斷蚊子，同時繼續查名字', 'No. The signs all point to mosquitoes. Cut that route now, and go on checking the name', '待たなくていい。手がかりは蚊を指している。まず蚊を断ち、名前は並行して調べる'],
      ['name', '不用。名字已經確定，不必再查', 'No. The name is certain, and there is nothing more to check', '待たなくていい。名前は確定していて、もう調べることはない'],
    ], 'go', T(
      '你不必知道小偷叫什麼名字，也可以先把窗戶關上。\n\n後來證明，這是這場疫情中最幸運的錯誤：名字錯了，做的事卻對了。兩種病毒都靠蚊子傳播。\n\n但是你在便條上補了一行：「如果名字錯了，還有什麼會跟著錯？」',
      'You do not need the burglar\'s name to shut the window.\n\nIt proved to be the luckiest mistake of the whole outbreak. The name was wrong and the action was right, because both viruses travel by mosquito.\n\nBut you add a line to your notes. "If the name is wrong, what else is wrong with it?"',
      '泥棒の名前を知らなくても、窓は閉められます。\n\nのちに分かることですが、これは今回の流行でいちばん幸運な間違いでした。名前は違ったのに、やったことは正しかった。どちらのウイルスも、蚊が運ぶからです。\n\nただ、あなたはメモに一行書き足しました。「名前が間違っていたら、ほかに何が一緒に間違うだろう」'), 'n.hotline'),
    /* ---------- Act II: the bird that belonged to nobody ---------- */
    'n.hotline': scene(T(
      '防疫專線開張的第一個週末，電話像爆米花一樣。\n\n「防蚊液哪裡領？」「消防隊。」\n\n「我可以叫我先生睡外面嗎？他比較招蚊子。」「……不建議。」\n\n「你們的藥把我家的烏鴉毒死了！」\n\n最後這一種，你一個早上接了十一通。\n\n統計表上有五個格子：症狀、蚊子、積水、噴藥、其他。「其他」那一格，已經寫到紙的背面去了。',
      `It is the first weekend of the hotline, and the telephones are going off like popcorn.\n\n"Where do I get the repellent?" "At the fire station."\n\n"Can I make my husband sleep outside? They prefer him." "... We would not advise it."\n\n"Your spray has poisoned the crows in my yard!"\n\nOf that last kind you have taken eleven in one morning.\n\nThere are five boxes on the tally sheet: symptoms, mosquitoes, standing water, spraying, other. The box marked OTHER has run over on to the back of the page.`,
      '相談電話を開設して最初の週末。電話はポップコーンのように鳴り続けます。\n\n「虫よけはどこでもらえますか」「消防署です」\n\n「夫に外で寝てもらってもいい？　蚊に好かれるのは夫のほうなの」「……お勧めはしません」\n\n「おたくの薬で、うちのカラスが死んだ！」\n\n最後の種類の電話を、午前中だけで十一本受けました。\n\n集計表の欄は五つ。症状、蚊、たまり水、薬剤散布、その他。「その他」の欄は、もう紙の裏まではみ出しています。'),
    [
      pick('sixth', 'd.before', T('畫第六格：「鳥」。附上第一次看到的日期，傳給州裡和聯邦', 'Draw a sixth box: BIRDS, with the date first seen. Send it to the state and the federal teams', '六つ目の欄「鳥」を作る。最初に見た日付も聞き、州と連邦に送る'), { add: { link: 1, sle: -10 } }),
      pick('sorry', 'd.before', T('「很抱歉，噴藥難免有副作用。」', '"We are so sorry. Spraying does have side effects."', '「申し訳ありません。薬剤散布には副作用がつきものでして」'), { add: { trust: -10 } }),
      pick('other', 'd.before', T('全部寫「其他」，反正鳥不歸我們管', 'Put them all under OTHER. Birds are not ours', '全部「その他」に入れる。どうせ鳥は担当外だ')),
    ], { mood: 'tension', at: CITY }),
    'd.before': deduce('single', T('看這張時間表。噴藥從 9 月 3 日才開始。關於死掉的烏鴉，哪一句話站得住腳？', 'Look at the timeline. Spraying began only on 3 September. Which statement about the dead crows holds up?', '時系列を見てください。薬剤散布が始まったのは9月3日です。死んだカラスについて、成り立つのはどれでしょうか。'), [
      ['spray', '是噴藥造成的', 'The spraying did it', '薬剤散布のせいだ'],
      ['before', '噴藥前兩個月就在死了。而聖路易腦炎不會讓鳥大量死亡，所以名字和鳥，至少有一邊還沒解釋清楚', 'They were dying two months before the spraying. And St. Louis encephalitis is not known to kill birds in numbers, so either the name or the birds still need explaining', '散布の二か月前から死んでいた。しかもセントルイス脳炎で鳥が大量に死ぬとは知られていない。名前か鳥か、少なくとも一方はまだ説明がついていない'],
      ['apart', '聖路易腦炎不會殺鳥，所以鳥的事情一定無關', 'St. Louis encephalitis does not kill birds, so the birds must be another matter', 'セントルイス脳炎は鳥を殺さない。だから鳥は無関係に違いない'],
    ], 'before', T(
      '同一個事實，兩種讀法。\n\n聯邦的專家說：這個病不會殺鳥，所以死鳥是巧合。\n\n動物園的病理學家說：鳥死了，所以這可能不是這個病。\n\n兩邊的邏輯都通。差別只在於：你願意懷疑的，是鳥，還是名字？',
      'One fact can be read two ways.\n\nThe federal experts say: this disease does not kill birds, so the birds are a coincidence.\n\nThe pathologist at the zoo says: the birds are dead, so perhaps it is not this disease.\n\nBoth arguments are sound. The only difference is which you are willing to doubt, the birds or the name.',
      '一つの事実に、読み方が二つあります。\n\n連邦の専門家は言います。この病気は鳥を殺さない。だから鳥の死は偶然だ。\n\n動物園の病理専門医は言います。鳥が死んでいる。だから、この病気ではないのかもしれない。\n\nどちらも筋は通っています。違いは一つ。疑うのは、鳥か、名前か。'), 'n.zoo', { show: ['x.time'] }),
    'n.zoo': scene(T(
      '布朗克斯動物園，病理部門。解剖台上是一隻紅鶴，粉紅色的羽毛收得很整齊。旁邊的推車上，還有鸕鶿、雉雞、一隻白頭海鵰。\n\n病理主管沒有抬頭。「你是哪個單位的？」\n\n「市衛生局。」\n\n「人的那個？」她終於抬頭了。\n\n她牆上貼著一張通話紀錄，每一行都劃掉了。這裡不適合驗外來鳥類。請找農業部。請先取得同意。請填表。請稍候，接著是十分鐘的音樂。\n\n「那首歌，」她說，「我現在會唱了。」\n\n然後她問：「你們那些病人，腦子裡長什麼樣子？」',
      `The Bronx Zoo, department of pathology. On the table lies a flamingo, its pink feathers neatly folded. On the trolley beside it are a cormorant, a pheasant and a bald eagle.\n\nThe head of pathology does not look up. "Where are you from?"\n\n"The city Health Department."\n\n"The one for people?" Now she does.\n\nOn her wall is a list of telephone calls, and every line has been crossed out. We are not the right place for exotic birds. Try Agriculture. Get permission first. Fill in the form. Please hold, followed by ten minutes of music.\n\n"That tune," she says. "I can sing it now."\n\nThen she asks: "Those patients of yours. What do their brains look like?"`,
      'ブロンクス動物園の病理部門。解剖台にはフラミンゴが一羽、桃色の羽をきれいにたたまれて横たわっています。脇の台車には、鵜、キジ、そしてハクトウワシ。\n\n病理部門の責任者は、顔も上げません。「どちらの方？」\n\n「市の衛生局です」\n\n「人間のほうの？」初めて顔が上がりました。\n\n壁には通話の記録が貼ってあり、どの行も線で消されています。うちは外来の鳥には向きません。農務省へどうぞ。まず許可を取ってください。書類に記入を。少々お待ちください、のあとに音楽が十分間。\n\n「あの曲ね」と彼女。「もう歌えるようになった」\n\nそれから尋ねました。「そちらの患者さん、脳はどうなっているの」'),
    [
      pick('swap', 'd.species', T('把人的病理摘要攤開，放在鳥的切片旁邊：「我們交換。」', 'Lay the summary of the human findings beside the bird slides. "Let us swap."', '人の病理所見の要約を広げ、鳥の標本の横に置く。「交換しましょう」'), { add: { link: 1, sle: -15 } }),
      pick('formal', 'd.species', T('「我回去請主管發公文給您。」', '"I shall ask my chief to send you a formal letter."', '「戻って、上司から正式な文書を出してもらいます」'), { add: { sle: -5 } }),
      pick('chance', 'd.species', T('「專家說，大概是巧合。」', '"The experts say it is probably a coincidence."', '「専門家は、たぶん偶然だと言っています」')),
    ], { mood: 'crisis', show: ['x.calls'], at: ZOO }),
    'd.species': deduce('single', T('看解剖紀錄。烏鴉、水鳥、雉雞，腦和心臟都有病灶。這為什麼比「死了很多烏鴉」更重要？', 'Look at the post-mortem notes. Crows, water birds, a pheasant: all with damage to the brain and the heart. Why does this matter more than "many crows have died"?', '解剖記録を見てください。カラス、水鳥、キジ。どれも脳と心臓に病変があります。「カラスがたくさん死んだ」より、これが重要なのはなぜでしょうか。'), [
      ['rare', '因為動物園的鳥比較珍貴', 'Because zoo birds are more valuable', '動物園の鳥のほうが貴重だから'],
      ['many', '吃的、住的都不同，卻有相似的病灶。比起某一種毒餌，更像是一種能感染許多鳥種的病原', 'They eat and live quite differently, and yet the damage is alike. That looks less like some poisoned bait and more like an infection that can take many kinds of bird', '食べ物も暮らしも違うのに、病変は似ている。どこかの毒餌より、多くの種類の鳥に感染する病原体らしい'],
      ['flu', '因為這一定是禽流感', 'Because it must be bird flu', '鳥インフルエンザに違いないから'],
    ], 'many', T(
      '紅鶴不會跟烏鴉吃同一個垃圾桶。\n\n農業部後來逐一檢驗：新城病，陰性。禽流感，陰性。三種馬腦炎，陰性。\n\n你想起醫院那一疊「已排除」。人的那一邊，鳥的這一邊，都堆了滿滿的陰性。可是沒有人把兩疊放在一起過。',
      'Flamingos do not share a dustbin with crows.\n\nThe agriculture laboratory went on to test for one thing after another. Newcastle disease: negative. Avian influenza: negative. Three kinds of equine encephalitis: negative.\n\nYou remember the pile marked RULED OUT at the hospital. On the human side and on the bird side the negatives are stacked high. Nobody has ever put the two stacks together.',
      'フラミンゴは、カラスと同じごみ箱をあさりません。\n\nその後、農務省の検査室が一つずつ調べました。ニューカッスル病、陰性。鳥インフルエンザ、陰性。三種類の馬脳炎、陰性。\n\n病院にあった「除外済み」の束を思い出します。人の側にも鳥の側にも、陰性が山積みです。けれど、二つの山を並べた人は、まだいません。'), 'n.parcel', { show: ['x.birds'] }),
    'n.parcel': scene(T(
      '檢體裝箱了。問題是，寄給誰？\n\n管人的實驗室說：我們不收鳥。管雞的實驗室說：我們可以驗，但如果會傳染人，就要另外問。管野生動物的實驗室說：可以，不過剛放完連假，要排隊。軍方的實驗室說：你說你是哪裡？\n\n送件單上有一欄「物種」，只有兩個選項：人□　其他□。\n\n病理主管在「其他」旁邊用力寫上：「可能與人類腦炎有關。小心針扎。」前幾天，已經有一位同事被針扎到了。\n\n她把筆給你：「你要當寄件人嗎？」',
      `The specimens are packed. The question is where to send them.\n\nThe laboratory for people says: we do not take birds. The laboratory for poultry says: we can test them, but if it infects people we shall have to ask. The laboratory for wildlife says: certainly, only there is a queue after the holiday weekend. The army laboratory says: where did you say you were calling from?\n\nThe form has a line for SPECIES, with two boxes. Human. Other.\n\nBeside OTHER the pathologist writes, pressing hard: "May be connected with the human encephalitis. Beware of needle-sticks." One colleague has already been pricked.\n\nShe holds out the pen. "Would you like to be the sender?"`,
      '検体は箱に詰めました。問題は、どこに送るかです。\n\n人の検査室。鳥は受け付けていません。家禽の検査室。検査はできますが、人にうつるものなら、別途確認が必要です。野生動物の検査室。いいですよ、ただ、連休明けで順番待ちです。軍の検査室。どちらからのお電話でしたっけ。\n\n送付票には「動物種」の欄があり、選択肢は二つ。人□　その他□。\n\n病理の責任者は「その他」の横に、力を込めて書きました。「人の脳炎と関連の可能性。針刺しに注意」。数日前、同僚が一人、もう針を刺してしまっています。\n\n彼女がペンを差し出しました。「差出人になってくれる？」'),
    [
      pick('all', 'n.negative', T('簽名。分成幾箱，農業、野生動物、軍方各寄一份，副本給人的實驗室', 'Sign. Divide it up: one box each for agriculture, wildlife and the army, with copies of the papers to the laboratory for people', '署名する。箱を分け、農業、野生動物、軍に一つずつ。書類の写しは人の検査室にも'), { add: { link: 2, sle: -10 } }),
      pick('one', 'n.negative', T('寄給最權威的那一家，等他們回覆', 'Send it all to the most respected one, and wait to hear', 'いちばん権威のあるところに全部送り、返事を待つ')),
      pick('plain', 'n.negative', T('把「小心針扎」劃掉，不然沒人敢收', 'Cross out the part about needle-sticks, or nobody will dare to take it', '「針刺しに注意」を消す。でないと、誰も受け取ってくれない'), { add: { trust: -20, link: 1 } }),
    ], { mood: 'tension', at: ZOO }),
    'n.negative': scene(T(
      '9 月中，奧爾巴尼。這裡剛好在開一場研討會，題目是「不明原因的腦炎」。命運有時候很幽默。\n\n茶水間，州實驗室的人端著冷掉的咖啡：「聖路易的 PCR，陰性。再驗，陰性。再再驗，還是陰性。他們說，一定是我的手氣不好。」\n\n旁邊一位來自加州的研究者停下來：「你們用的引子，只認得聖路易吧？」\n\n「對啊。」\n\n「那它沒有騙你。」那個人說，「它一直在告訴你，這裡沒有聖路易。」',
      `Mid-September, Albany. There happens to be a scientific meeting here, and the subject is encephalitis of unknown cause. Fate has a sense of humour.\n\nAt the coffee table somebody from the state laboratory is holding a cup that went cold long ago. "PCR for St. Louis: negative. Again: negative. And again: still negative. They tell me I must have unlucky hands."\n\nA researcher from California stops beside you. "The primers you are using only recognise St. Louis, don't they?"\n\n"That's right."\n\n"Then they have not been lying to you. They keep telling you that St. Louis is not there."`,
      '9月半ば、オールバニ。ちょうど研究集会が開かれていて、テーマは「原因不明の脳炎」。運命には、ときどきユーモアがあります。\n\n休憩所で、州の検査室の人が冷めたコーヒーを手にしていました。「セントルイスのPCR、陰性。もう一回、陰性。もう一回やっても、まだ陰性。君の運が悪いんだろうって言われたよ」\n\nカリフォルニアから来た研究者が足を止めました。「使っているプライマーは、セントルイスしか見分けないんでしょう」\n\n「そうです」\n\n「それなら、嘘はついていませんよ。ここにセントルイスはいないと、ずっと言い続けているんです」'),
    [
      pick('wide', 'd.net', T('「那請你用廣譜的引子，看看這幾份腦組織。」', '"Then would you look at some of this brain tissue, with primers that cast a wider net?"', '「では、もっと広く拾うプライマーで、この脳組織を見てもらえませんか」'), { add: { link: 1, sle: -15 } }),
      pick('again', 'd.net', T('「同一個方法，再驗第五次。」', '"The same test, a fifth time."', '「同じ方法で、五回目をやりましょう」'), { add: { sle: -5 } }),
      pick('luck', 'd.net', T('「抗體都陽性了，PCR 應該是技術誤差。」', '"The antibodies are positive. The PCR must be a technical error."', '「抗体は陽性です。PCRは技術的な誤差でしょう」')),
    ], { mood: 'calm', show: ['x.pcr'], at: ALBANY }),
    'd.net': deduce('single', T('專一性的引子像一把鑰匙，只開得了一扇門。廣譜引子像什麼？為什麼這時候需要它？', 'A specific primer is like a key that fits a single door. What is a broad primer like, and why do we need one now?', '特異的なプライマーは、一つの扉しか開かない鍵のようなもの。では、広域プライマーは何に似ていて、なぜ今それが必要なのでしょうか。'), [
      ['louder', '像擴音器，把微弱的訊號放大，就會變陽性', 'A loudspeaker. It makes a faint signal louder until it turns positive', '拡声器。弱い信号を大きくすれば、陽性になる'],
      ['net', '像漁網，撈的是一整群病毒共有的片段。名單以外的，也有機會撈到', 'A net. It catches a stretch of gene shared by a whole group of viruses, so even one that is not on the list may be caught', '漁網。ウイルスの仲間全体に共通する配列を拾うので、名簿にないものもかかる可能性がある'],
      ['stamp', '像印章，蓋了就算確認', 'A rubber stamp. Once used, the matter is confirmed', '判子。押せば確定になる'],
    ], 'net', T(
      '有時候你問：「是不是他？」得到的永遠是「不是」。\n\n要換一個問法：「裡面有誰？」\n\n那幾份腦組織，被放進冰桶，搭飛機去了加州。送件單上，這次勾的是「人」。',
      'Sometimes you ask: "Is it him?" And the answer is always no.\n\nThen it is time to ask something else. "Who is in there?"\n\nThe tissue goes into a box of ice and flies to California. On this form, the box ticked is HUMAN.',
      '「あの人ですか」と聞き続けると、答えはいつまでも「違います」です。\n\n聞き方を変えなければなりません。「中にいるのは、誰ですか」\n\n脳組織は氷の入った箱に収まり、飛行機でカリフォルニアへ向かいました。今度の送付票で印がついたのは、「人」のほうです。'), 'n.conference'),
    'n.conference': scene(T(
      '9 月 21 日，每日電話會議。線上超過一百個人，已經開了一小時五十分鐘。\n\n有人在吃洋芋片。有人的狗在叫。主持人說：「請沒發言的人靜音。」狗繼續叫。\n\n你面前有三張紙。第一張，農業部從鳥身上養出一種病毒，電子顯微鏡下大約 40 奈米，看起來是黃病毒那一類。第二張，鄰州康乃狄克從死烏鴉和蚊子養出的病毒，看起來一樣。第三張，州裡的聖路易 PCR，從頭到尾都是陰性。\n\n這三張紙，來自三個沒有互相打過電話的單位。\n\n「如果沒有其他問題，」主持人說，「我們今天就到這裡？」',
      `21 September, the daily conference call. There are more than a hundred people on the line, and it has lasted an hour and fifty minutes.\n\nSomebody is eating crisps. Somebody's dog is barking. "Would those who are not speaking please mute," says the chair. The dog goes on.\n\nThere are three sheets in front of you. One: the agriculture laboratory has grown a virus from the birds. Under the electron microscope it is about 40 nanometres across and looks like a flavivirus or something of the kind. Two: next door in Connecticut they have grown viruses from a dead crow and from mosquitoes, and the two look the same. Three: the state's PCR for St. Louis has been negative from first to last.\n\nThe sheets come from three places that have never telephoned each other.\n\n"If there is nothing else," says the chair, "shall we leave it there for today?"`,
      '9月21日、毎日の電話会議。回線の向こうには百人以上、始まってから一時間五十分になります。\n\n誰かがポテトチップスを食べています。誰かの犬が吠えています。「発言しない方は消音にしてください」と司会。犬は吠え続けます。\n\n目の前に紙が三枚。一枚目、農務省の検査室が鳥からウイルスを培養。電子顕微鏡で約40ナノメートル、フラビウイルスの類に見える。二枚目、隣のコネチカット州が死んだカラスと蚊から培養したウイルスは、同じものに見える。三枚目、州のセントルイスのPCRは、最初から最後まで陰性。\n\nこの三枚は、互いに電話をかけたことのない三つの機関から来ています。\n\n「ほかになければ」と司会が言います。「今日はこのへんで」'),
    [
      pick('three', 'd.light', T('按開靜音：「有。三張紙，一分鐘。」逐張唸完', 'Unmute. "There is. Three sheets, one minute." Read them out', '消音を解く。「あります。紙が三枚、一分で」。順に読み上げる'), { add: { link: 1, sle: -20 } }),
      pick('mail', 'd.light', T('會後再寄信給大家，主旨：「一些想法」', 'Send everybody an e-mail afterwards. Subject: "Some thoughts"', '会議のあとで全員にメールする。件名「いくつかの考え」'), { add: { sle: -10 } }),
      pick('hush', 'd.light', T('不說話。大家都累了，狗也累了', 'Say nothing. Everybody is tired. So is the dog', '黙っている。みんな疲れている。犬も疲れている')),
    ], { mood: 'crisis', show: ['x.who'], at: CITY }),
    'd.light': deduce('single', T('打開燈箱，把各單位手上的投影片一張一張疊上去。疊完之後，最合理的判斷是？', 'Switch on the light table and lay each agency\'s sheet on top of the last. When they are all there, what is the most reasonable judgement?', 'ライトテーブルをつけ、各機関の透明シートを一枚ずつ重ねてください。全部重ねたとき、いちばん妥当な判断はどれでしょうか。'), [
      ['three', '三件事剛好發生在同一個夏天', 'Three things that happened to occur in the same summer', '三つの出来事が、たまたま同じ夏に起きた'],
      ['one', '人、鳥、蚊子很可能在同一條傳播鏈上，而那個名字要重新查', 'People, birds and mosquitoes are very probably on one chain, and the name has to be looked at again', '人と鳥と蚊は、同じ感染の鎖にいる可能性が高い。そして、あの名前は調べ直す必要がある'],
      ['crow', '是烏鴉咬了病人', 'The crows bit the patients', 'カラスが患者をつついた'],
    ], 'one', T(
      '每一張投影片都有人負責，做得都很好。\n\n只是沒有人負責「疊起來」。\n\n要注意的是，地圖重疊只能讓人起疑，不能證明。要證明，還得靠基因序列。所以你寫的不是「是」，而是「很可能」。',
      'Every sheet had somebody in charge of it, and every one was done well.\n\nNobody was in charge of laying them together.\n\nOne caution, though. Overlapping maps can raise a suspicion. They cannot prove it. That will take gene sequences. So the word you write is not "is" but "very probably".',
      'どのシートにも担当者がいて、どれもきちんとした仕事でした。\n\nただ、「重ねる」担当だけが、いなかったのです。\n\n一つ注意があります。地図の重なりは疑いを生みますが、証明はしません。証明には遺伝子の配列が要ります。だからあなたが書いたのは「である」ではなく、「可能性が高い」でした。'), 'n.reporter', { show: ['x.light'] }),
    'n.reporter': scene(T(
      '大樓門口，一位記者攔住你，手上的咖啡和錄音機一樣滿。\n\n「聽說鳥也在死。聽說連聯邦調查局都接到通知了。」錄音機湊過來，「是不是有人故意放的？」\n\n通知是真的，那是不明疫情的標準程序。故意，沒有任何證據。\n\n而名字可能錯了這件事，你手上有三張紙，沒有一張蓋了章。\n\n「隨便說一句，」記者說，「不會寫你的名字。」',
      `Outside the building a reporter steps into your path. The coffee is full and so is the tape recorder.\n\n"I hear birds are dying as well. I hear even the FBI has been told." The recorder comes closer. "Did somebody release this on purpose?"\n\nIt is true that they were told. That is standard practice. As for on purpose, there is no evidence whatever.\n\nAs for the name being wrong, you have three sheets of paper, and not one of them is stamped.\n\n"Just a sentence," says the reporter. "I shan't use your name."`,
      '建物の前で、記者に呼び止められました。コーヒーもテープレコーダーも、満タンです。\n\n「鳥も死んでいるそうですね。FBIにまで連絡が行ったとか」。レコーダーが近づきます。「誰かがわざとばらまいたんですか」\n\n連絡したのは本当です。正体の分からない流行では、決まった手順です。わざと、という証拠は何もありません。\n\n名前が違うかもしれないという話なら、手元に紙が三枚あります。どれにも、まだ判は押されていません。\n\n「ひと言でいいんです」と記者。「お名前は出しませんから」'),
    [
      pick('plain', 'n.flip', T('「沒有人為散布的證據。鳥的事我們在查，有結果會公布。不管它叫什麼，今晚都要防蚊。」', '"There is no evidence that anybody did this. We are looking into the birds and will publish what we find. Whatever it is called, keep the mosquitoes off tonight."', '「人為的にまかれたという証拠はありません。鳥のことは調べていて、結果は公表します。名前が何であれ、今夜は蚊に刺されないでください」'), { add: { trust: 10 } }),
      pick('mum', 'n.flip', T('「無可奉告。」快步離開', '"No comment." Walk away quickly', '「お話しできません」。足早に立ち去る'), { add: { trust: -10 } }),
      pick('leak', 'n.flip', T('「你沒聽我說過喔，聯邦搞錯了。而且，誰知道是不是有人放的。」', '"You did not hear it from me, but the federal people have got it wrong. And who knows, perhaps somebody did."', '「ここだけの話ですよ。連邦は間違えています。それに、誰かがまいたのかもしれないし」'), { add: { trust: -30 } }),
    ], { mood: 'tension', at: CITY }),
    'n.flip': scene(T(
      '9 月 24 日。電話響了，接著是另一支，然後整排都亮了。\n\n從鳥身上分離出來的病毒，定序結果出來了。幾乎同一時間，加州那邊也比對完人的腦組織。\n\n兩份傳真，一份在左手，一份在右手。上面的名字，都不是聖路易。\n\n西尼羅。\n\n辦公室裡沒有人鼓掌。有人去拿地球儀。這種病毒，從來沒有在西半球出現過。\n\n主管看著你：「那個鳥的資料夾，你有沒有留著？」',
      `24 September. A telephone rings, then another, and then the whole row lights up.\n\nThe virus grown from the birds has been sequenced. At almost the same time California has finished comparing the tissue from people.\n\nTwo faxes, one in your left hand and one in your right. What they point to is not St. Louis.\n\nWest Nile.\n\nNobody in the office claps. Somebody goes to fetch a globe. This virus has never been seen in the Western Hemisphere.\n\nYour chief looks at you. "That folder of yours, with the birds. Did you keep it?"`,
      '9月24日。電話が鳴り、もう一本鳴り、やがて一列すべてが光りました。\n\n鳥から分離したウイルスの配列が出ました。ほぼ同時に、カリフォルニアでも人の脳組織の比較が終わりました。\n\nファクスが二枚。左手に一枚、右手に一枚。どちらが指す名前も、セントルイスではありません。\n\n西ナイル。\n\n事務所で拍手する人はいません。誰かが地球儀を取りに行きました。このウイルスが西半球で見つかったことは、一度もないのです。\n\n上司があなたを見ました。「例の、鳥のファイル。取ってあるか」'),
    [
      pick('have', 'n.ready', DRAWER, { requires: [lt('sle', 51)], set: { sle: 0 }, add: { link: 1 } }),
      pick('bare', 'n.late', DRAWER, { requires: [gte('sle', 51)], set: { sle: 0 } }),
    ], { mood: 'crisis', at: CITY }),
    'n.ready': scene(T(
      '資料夾很厚，封面用鉛筆寫著「聖路易？」。問號畫得特別大。\n\n日期、地址、鳥種、電話紀錄、那張沾了咖啡漬的陰性報告，照順序排好了。\n\n主管翻了三頁，抬頭：「這些你什麼時候開始記的？」\n\n「第一天。」你說，「那天有一位太太打來。」\n\n傍晚，這份資料夾影印了二十份，寄給每一個曾經說過「不歸我們管」的單位。封面你重畫了，這次用原子筆。',
      `The folder is a thick one. On the cover, in pencil, it says "St. Louis?" The question mark is unusually large.\n\nDates, addresses, species, telephone notes and that negative report with the coffee stain are all there, in order.\n\nYour chief turns three pages and looks up. "When did you start on this?"\n\n"The first day," you say. "A lady rang up."\n\nBy evening there are twenty photocopies, one for every office that ever said it was not theirs. You have made a new cover. This time it is in ink.`,
      '分厚いファイルです。表紙には鉛筆で「セントルイス？」。疑問符が、ひときわ大きく書いてあります。\n\n日付、住所、鳥の種類、電話の記録、コーヒーの染みがついた陰性の報告書。順番どおりに並んでいます。\n\n上司は三ページめくって、顔を上げました。「いつから記録していたんだ」\n\n「初日からです」とあなた。「あの日、女の人から電話があって」\n\n夕方までに二十部のコピーができ、「うちの担当ではない」と言ったことのあるすべての機関に送られました。表紙は書き直しました。今度はボールペンで。'), go('d.panel'), { mood: 'hope', at: CITY }),
    'n.late': scene(T(
      '抽屜裡有幾張便條，日期不全。還有一張外賣菜單，背面寫著「烏鴉？」，後面沒有了。\n\n「我以為，」你說，「那個不歸我們管。」\n\n主管沒有罵你，因為三個星期前，大家都是這麼說的。\n\n你打電話給動物園。病理主管接起來，語氣很平靜：「我這裡都有。你們要哪一天的？」\n\n那一晚，你重新抄了三個星期的紀錄，用的是別人的筆跡。',
      `In the drawer are some slips, not all of them dated. There is also a takeaway menu with "Crows?" written on the back, and nothing after it.\n\n"I thought," you say, "that it was not ours."\n\nYour chief does not scold you. Three weeks ago everybody was saying so.\n\nYou ring the zoo. The head of pathology answers, and the voice is quite calm. "I have all of it here. Which day would you like?"\n\nThat night you copy out three weeks of records, from someone else's handwriting.`,
      '引き出しには、日付の抜けたメモが数枚。それから出前のメニューが一枚。裏に「カラス？」とあり、その先は何も書いてありません。\n\n「あれは」とあなたは言いました。「うちの担当ではないと思っていました」\n\n上司は叱りませんでした。三週間前は、誰もがそう言っていたからです。\n\n動物園に電話します。病理の責任者が出ました。とても静かな声です。「全部ありますよ。何日の分が要りますか」\n\nその夜、三週間分の記録を書き写しました。他人の筆跡から。'), go('d.panel'), { mood: 'elegy', at: CITY }),
    'd.panel': deduce('single', T('那麼，當初的檢驗為什麼會說「聖路易」？把抽屜裡的那一格加進檢驗清單，再看一次。', 'Then why did the first test say "St. Louis"? Take the well out of the drawer, add it to the panel, and look again.', 'では、最初の検査はなぜ「セントルイス」と答えたのでしょうか。引き出しの中の一枠を検査項目に加えて、もう一度見てください。'), [
      ['sloppy', '實驗室粗心，操作錯了', 'The laboratory was careless and did it wrong', '検査室が不注意で、操作を間違えた'],
      ['fake', '檢驗結果是假的', 'The result was made up', '結果が捏造された'],
      ['list', '兩種病毒是近親，抗體分不太清楚。而西尼羅不在清單上，所以最像的那一個就中選了', 'The two viruses are close relatives, and antibodies can hardly tell them apart. West Nile was not on the list, so its nearest likeness was chosen', '二つのウイルスは近い親戚で、抗体では見分けにくい。しかも西ナイルは項目になかったので、いちばん似たものが選ばれた'],
    ], 'list', T(
      '檢驗沒有說謊。你們問的是：「這幾個人裡面，最像誰？」\n\n它老實回答了。只是真正的那一位，不在照片裡。\n\n所以一份陽性報告，除了看它驗到什麼，還要看它問過什麼。名單之外的世界，永遠比名單大。',
      'The test did not lie. What you asked it was: "Which of these does it look like most?"\n\nIt gave an honest answer. Only the right one was not in the photographs.\n\nSo with a positive report, look not only at what it found but at what it was asked. The world outside the list is always larger than the list.',
      '検査は嘘をついていません。あなたたちが聞いたのは、「この中で、いちばん似ているのは誰ですか」。\n\n検査は正直に答えました。ただ、本人が写真の中にいなかったのです。\n\nだから陽性の報告書は、何が出たかだけでなく、何を尋ねたかも見なければなりません。名簿の外の世界は、いつだって名簿より広いのです。'), 'n.rename', { show: ['x.panel'] }),
    /* ---------- Act III: after the name ---------- */
    'n.rename': scene(T(
      '9 月 27 日，要對全市說：名字改了。\n\n噴藥沒有白費，可是單張已經印了七十五萬份，上面寫的是聖路易。\n\n新聞組的人頭痛：「大家會說，你們連病的名字都弄錯，還有什麼是對的？」\n\n有人提議，網頁悄悄換掉就好。有人提議，說我們其實一開始就懷疑了。\n\n「獸醫，」主管說，「你比較會跟不講話的對象溝通。你來寫第一句。」',
      `27 September. The whole city has to be told that the name has changed.\n\nThe spraying was not wasted. But 750,000 leaflets have been printed, and they all say St. Louis.\n\nThe press office has a headache. "People will say: if they cannot even get the name right, what can they get right?"\n\nSomebody suggests changing the web page quietly. Somebody else suggests saying that we had our doubts all along.\n\n"Vet," says your chief, "you are used to patients who do not talk back. Write me the first sentence."`,
      '9月27日。名前が変わったことを、市全体に伝えなければなりません。\n\n薬剤散布は無駄ではありませんでした。けれど、ちらしはもう七十五万枚刷られ、どれもセントルイスと書いてあります。\n\n広報の担当者は頭を抱えています。「病名さえ間違えるなら、何が正しいんだって言われますよ」\n\nウェブページをこっそり差し替えればいい、と誰か。実は最初から疑っていたと言おう、と別の誰か。\n\n「獣医さん」と上司が言いました。「口をきかない相手は得意だろう。最初の一文を書いてくれ」'),
    [
      pick('own', 'd.retest', T('「我們把名字弄錯了。以下是沒有變的事，以下是今天起要改的事。」', '"We had the name wrong. Here is what has not changed, and here is what changes from today."', '「病名を間違えていました。変わらないことはこちら、今日から変わることはこちらです」'), { add: { trust: 20 } }),
      pick('quiet', 'd.retest', T('悄悄把網頁換掉', 'Change the web page quietly', 'ウェブページをこっそり差し替える'), { add: { trust: -20 } }),
      pick('always', 'd.retest', T('「本局自始即持保留態度。」', '"This Department had reservations from the outset."', '「当局は当初より慎重な見方をしておりました」'), { add: { trust: -10 } }),
    ], { mood: 'tension', at: CITY }),
    'd.retest': deduce('single', T('冰箱裡還有一批舊檢體，當初用聖路易的抗原驗過，寫著「邊緣」或「陰性」，已經歸檔。現在該怎麼辦？', 'There are old specimens in the refrigerator. They were tested with St. Louis antigen, marked BORDERLINE or NEGATIVE, and filed away. What now?', '冷蔵庫に古い検体が残っています。セントルイスの抗原で調べて「境界」や「陰性」とされ、もう綴じられたものです。どうしますか。'), [
      ['filed', '陰性就是陰性，不用再驗', 'Negative is negative. Leave them', '陰性は陰性。調べ直す必要はない'],
      ['again', '用西尼羅的抗原全部重驗。問題換了，舊答案就不算數', 'Test them all again with West Nile antigen. The question has changed, so the old answers no longer count', '西ナイルの抗原で全部調べ直す。質問が変われば、古い答えは無効になる'],
      ['all', '把所有邊緣的都直接算成西尼羅', 'Count every borderline one as West Nile', '境界のものは、全部そのまま西ナイルに数える'],
    ], 'again', T(
      '重驗之後，十份「邊緣」、八份「陰性」的檢體，驗出了西尼羅的抗體。\n\n那是十八個被錯誤的名字送回家的答案。\n\n病例數從三十幾例跳到五十例。這不代表疫情又擴大了，主要是你們終於看見了。這次，兩者的差別你寫在新聞稿第一段。',
      'When they were tested again, ten borderline and eight negative specimens had antibodies to West Nile.\n\nEighteen answers had been sent home by the wrong name.\n\nThe count jumped from the thirties to fifty. That did not mean a growing outbreak. Mostly, you could see it at last. This time you put the difference into the first paragraph of the press release.',
      '調べ直すと、「境界」だった十件と「陰性」だった八件から、西ナイルの抗体が見つかりました。\n\n間違った名前のせいで、家に帰された十八の答えです。\n\n患者数は三十人台から五十人に跳ね上がりました。流行がまた広がったというより、多くは、やっと見えたのです。今度は、その違いを発表文の最初の段落に書きました。'), 'n.letter', { show: ['x.counts'] }),
    'n.letter': scene(T(
      '十月。一位先生打電話來。你認得這個聲音，在醫院走廊，握著一副眼鏡。\n\n「我太太的文件上，寫的是聖路易腦炎。」他停了很久，「報紙說不是。那她到底是什麼？」\n\n最後的統計，六十二位病人，七位過世。住院病人的年齡中位數是七十一歲。\n\n你手上沒有表格可以處理這通電話。沒有哪一個單位的業務，叫做「把名字還給人家」。',
      `October. A man telephones. You know the voice. It was in the hospital corridor, holding a pair of spectacles.\n\n"My wife's papers say St. Louis encephalitis." There is a long pause. "The newspaper says it was not. So what was it?"\n\nThe final count will be sixty-two patients, of whom seven died. Among those in hospital the median age was seventy-one.\n\nYou have no form for this call. No office lists among its duties: giving people back the right name.`,
      '十月。男性から電話がありました。聞き覚えのある声です。病院の廊下で、眼鏡を握っていた人です。\n\n「妻の書類に、セントルイス脳炎と書いてあるんです」。長い沈黙がありました。「新聞では、違うって。じゃあ、何だったんですか」\n\n最終的な数は、患者六十二人、亡くなった方が七人。入院した人の年齢の中央値は七十一歳でした。\n\nこの電話を処理する書式はありません。「正しい名前を返すこと」を業務に掲げる部署は、どこにもないのです。'),
    [
      pick('tell', 'n.doors', T('告訴他名字，慢慢解釋。然後一家一家打給其他人，不等他們來問', 'Tell him the name, and explain it slowly. Then ring the other families one by one, without waiting to be asked', '名前を伝え、ゆっくり説明する。それから、ほかの家族にも一軒ずつ電話する。聞かれるのを待たずに'), { add: { trust: 10 } }),
      pick('mail', 'n.doors', T('「我們會寄一份更正通知給您。」', '"We shall post you a notice of correction."', '「訂正の通知をお送りします」')),
      pick('same', 'n.doors', T('「其實治療都一樣，沒有差別。」', '"The treatment would have been the same. It makes no difference."', '「治療は同じですから、違いはありませんよ」'), { add: { trust: -10 } }),
    ], { mood: 'elegy', at: CITY }),
    'n.doors': scene(T(
      '醫院只看得到最重的人。到底有多少人被叮過、感染過？只能去敲門。\n\n皇后區，晚上七點。門開了一條縫。「你要抽我的血？你是醫師？」\n\n「我是獸醫。」話一出口，你就後悔了。\n\n門後面安靜了一下。一隻很大的貓走出來，看了看你，坐在你腳上。\n\n「牠喜歡你，」那位太太把門打開，「進來吧。先抽我的，再幫我看看牠的耳朵。」（抽血的是護理師，你負責貓。）\n\n名單上還有很多家，按了鈴沒有人應。',
      `Hospitals see only the most seriously ill. How many people were really bitten and infected? The only way to know is to knock on doors.\n\nQueens, seven in the evening. A door opens by a crack. "You want my blood? Are you a doctor?"\n\n"I am a vet." You regret it as soon as it is out.\n\nSilence behind the door. Then a very large cat walks out, inspects you, and sits down on your foot.\n\n"He likes you," says the woman, and opens the door. "Come in. Do me first, and then you can look at his ear." (The nurse draws the blood. You are responsible for the cat.)\n\nThere are many more homes on the list where you rang and nobody came.`,
      '病院に見えるのは、いちばん重い人だけです。実際に刺されて感染した人は、どれくらいいるのか。一軒ずつ訪ねるしかありません。\n\nクイーンズ区、午後七時。ドアが細く開きました。「血を採るって？　あなた、お医者さん？」\n\n「獣医です」。言ったとたんに後悔しました。\n\nドアの向こうが静かになります。やがて大きな猫が出てきて、あなたを眺め、足の上に座りました。\n\n「気に入られたみたいね」と女性がドアを開けます。「どうぞ。先に私の採血、そのあとでこの子の耳を見てちょうだい」（採血は看護師、あなたの担当は猫です）\n\n名簿には、呼び鈴を押しても返事のなかった家が、まだたくさん残っています。'),
    [
      pick('back', 'd.iceberg', T('換個時間再來。白天一次，晚上一次，週末再一次', 'Come back at other times: once by day, once in the evening, once at the weekend', '時間を変えてまた来る。昼に一度、夜に一度、週末にもう一度'), { add: { trust: 10 } }),
      pick('swap', 'd.iceberg', T('沒人在家就算了，改抽隔壁願意的那一家', 'If nobody is in, take the willing neighbours instead', '留守ならあきらめ、隣の協力的な家に替える')),
      pick('calls', 'd.iceberg', T('直接找打過專線的人，他們最配合', 'Go straight to people who rang the hotline. They are the most helpful', '相談電話をかけてきた人に直接頼む。いちばん協力的だから'), { add: { trust: -10 } }),
    ], { mood: 'hope', at: QUEENS }),
    'd.iceberg': deduce('single', T('看血清調查表。住院的有 59 人，推估感染的約 8,200 人。這告訴我們什麼？', 'Look at the results of the blood survey. Fifty-nine people were in hospital, and about 8,200 are estimated to have been infected. What does this tell us?', '血清調査の表を見てください。入院した人は59人、感染したと推定される人は約8,200人。ここから何が分かるでしょうか。'), [
      ['tip', '大多數感染的人沒有重症，甚至不知道。醫院看到的，不到百分之一', 'Most of those infected were never seriously ill, and many never knew. The hospitals saw fewer than one in a hundred', '感染した人の大半は重くならず、気づきもしなかった。病院に見えたのは百人に一人もいない'],
      ['doom', '還有八千人即將重症', 'Eight thousand more are about to fall gravely ill', 'あと八千人が、これから重症になる'],
      ['wrong', '兩個數字差這麼多，一定有一個錯', 'With such a gap, one of the figures must be wrong', 'これほど差があるなら、どちらかが間違っている'],
    ], 'tip', T(
      '459 戶人家，677 個人捲起袖子，其中 19 個人有抗體。\n\n從這 19 個人，推估出水面下的那座冰山。推估有很大的範圍：三千五百到一萬三千。你把範圍也寫上去了，因為單獨一個數字，看起來總是比實際上更有把握。',
      'In 459 homes 677 people rolled up their sleeves. Nineteen of them had antibodies.\n\nFrom those nineteen comes the estimate of what lay under the water. The range is a wide one, from 3,500 to 13,000. You write down the range as well. A number on its own always looks surer than it is.',
      '459世帯、677人が袖をまくってくれました。抗体があったのは、そのうち19人。\n\nその19人から、水面下の氷山の大きさを推定しました。幅はとても広く、三千五百から一万三千。あなたは幅も書きました。数字は、一つだけだと、いつも実際より自信ありげに見えるからです。'), 'd.reports', { show: ['x.homes'] }),
    'd.reports': deduce('single', T('死鳥專線也開了。全州通報 17,339 隻，新聞說「病毒橫掃紐約，死鳥破萬」。這樣寫有什麼問題？', 'There is a hotline for dead birds now. Across the state 17,339 have been reported. A headline says: VIRUS SWEEPS NEW YORK, BIRD DEATHS PASS TEN THOUSAND. What is wrong with that?', '死んだ鳥の通報窓口もできました。州全体で17,339羽。新聞は「ウイルスがニューヨークを席巻、鳥の死一万羽超」と書きました。どこがおかしいでしょうか。'), [
      ['none', '沒有問題，死鳥就是病毒造成的', 'Nothing. The virus is what killed them', 'おかしくない。死んだ鳥はウイルスのせいだ'],
      ['news', '通報不等於確診。上了新聞，大家才開始注意，通報就會變多。真正驗出病毒的，要看檢驗的那一欄', 'A report is not a diagnosis. Once it is in the news people start to look, and reports go up. For the virus itself, read the column of tests', '通報は診断ではない。ニュースになれば皆が気にし始め、通報は増える。ウイルスが出たかどうかは、検査の欄を見なければ分からない'],
      ['less', '死鳥沒有參考價值，不用看', 'Dead birds tell us nothing and can be ignored', '死んだ鳥は参考にならない。見なくていい'],
    ], 'news', T(
      '三州一共驗了 671 隻，295 隻有病毒，其中將近九成是烏鴉。\n\n通報的最高峰，就出現在「死鳥身上有病毒」上新聞之後。鳥不看報紙，可是人看。\n\n不能直接當成病例數，也不能丟掉。這兩件事同時成立。從六月就被丟進「其他」的那一格，現在有自己的表格了。',
      'In three states 671 were tested. The virus was in 295, and nearly nine in ten of those were crows.\n\nReports reached their peak right after the news that dead birds were carrying the virus. Birds do not read newspapers. People do.\n\nThe figure cannot be used as a count of cases, and it must not be thrown away. Both are true. The thing that had been dropped into OTHER since June now has a form of its own.',
      '三つの州で調べたのは671羽。295羽からウイルスが見つかり、その九割近くがカラスでした。\n\n通報が最も多くなったのは、「死んだ鳥からウイルス」と報じられた直後です。鳥は新聞を読みませんが、人は読みます。\n\nそのまま感染数とは数えられない。かといって、捨ててもいけない。どちらも本当です。六月からずっと「その他」に放り込まれていた欄が、自分の表を持つようになりました。'), 'n.horse', { show: ['x.reports'] }),
    'n.horse': scene(T(
      '長島，馬場。終於，一位你真正學過怎麼看的病人。\n\n牠後腿發軟，走路像喝醉。馬主很緊張：「別的國家說，不收我們這裡的馬了。這會傳給我女兒嗎？她每天幫牠刷毛。」\n\n你摸著馬的脖子。牠呼出一口很長的氣，噴得你滿臉都是。\n\n同一個馬廄裡還有三匹，看起來好得很，正在研究你口袋裡有沒有蘋果。',
      `Long Island, a stable. At last, a patient you were actually trained to treat.\n\nHis hind legs are weak and he walks as if he were drunk. The owner is worried. "Other countries say they will not take horses from here any more. Can my daughter catch it? She brushes him every day."\n\nYou stroke the horse's neck. He breathes out, at length, all over your face.\n\nThere are three more in the same stable, all looking splendid. They are investigating whether you have an apple in your pocket.`,
      'ロングアイランドの厩舎。ついに、あなたが本当に診方を習った患者です。\n\n後ろ脚に力が入らず、酔ったように歩きます。馬主は不安そうです。「よその国が、この辺りの馬は受け入れないって。娘にうつりますか。毎日ブラシをかけてやってるんです」\n\n馬の首をなでます。馬は長い息を吐き、それが全部、あなたの顔にかかりました。\n\n同じ厩舎にもう三頭。とても元気そうで、あなたのポケットにリンゴがないか、調査中です。'),
    [
      pick('mates', 'n.fort', T('告訴馬主：刷毛不會傳染，要防的是蚊子。三匹健康的也抽血，結果給農業和衛生兩邊', 'Explain that brushing is safe and mosquitoes are not. Test the three healthy ones too, and send the results to agriculture and health alike', 'ブラシではうつらない、防ぐのは蚊だと伝える。元気な三頭も採血し、結果は農業と衛生の両方へ'), { add: { link: 1, trust: 10 } }),
      pick('sick', 'n.fort', T('只驗生病的這一匹', 'Test only the sick one', '病気の一頭だけを調べる')),
      pick('away', 'n.fort', T('「保險起見，請您女兒離馬遠一點。」', '"To be on the safe side, keep your daughter away from him."', '「念のため、娘さんを馬に近づけないでください」'), { add: { trust: -10 } }),
    ], { mood: 'calm', show: ['x.horses'], at: ISLAND }),
    'n.fort': scene(T(
      '2000 年 2 月，零下的紐約。皇后區一座老堡壘，石牆厚得連手機都放棄了。\n\n你拿著手電筒和吸蚊器，一格一格照天花板。當年寫論文，沒有人告訴你，獸醫的職涯會走到「冬天在碉堡裡用吸塵器吸蚊子」這一步。\n\n牆角有一隻，一動也不動。再過去，一整片。\n\n牠們沒有死，只是在等春天。\n\n同事搓著手：「外面都結冰了。人類病例九月就停了。我們是不是可以說，結束了？」',
      `February 2000. New York is below freezing. You are in an old fort in Queens, with stone walls so thick that even your mobile telephone has given up.\n\nYou go over the ceiling with a torch and a suction tube, patch by patch. When you were writing your thesis, nobody told you that a veterinary career could lead to vacuuming mosquitoes in a bunker in winter.\n\nThere is one in the corner, quite still. Beyond it is a whole patch of them.\n\nThey are not dead. They are waiting for spring.\n\nYour colleague is rubbing cold hands together. "It is all ice out there. The human cases stopped in September. Can we say it is over?"`,
      '2000年2月、氷点下のニューヨーク。クイーンズ区の古い砦は、石の壁が厚すぎて、携帯電話もあきらめました。\n\n懐中電灯と吸虫器を手に、天井を少しずつ照らします。論文を書いていたころ、獣医の仕事が「冬の砦で掃除機を持って蚊を吸う」ところまで来るとは、誰も教えてくれませんでした。\n\n隅に一匹、じっと動きません。その先に、一面に。\n\n死んではいません。春を待っているだけです。\n\n同僚が手をこすり合わせます。「外は氷だらけ。人の患者は九月で止まった。もう終わりって言っていいんじゃない？」'),
    [
      pick('spring', 'd.winter', T('「先問牠們。」全部送驗，並邀人、鳥、馬、蚊子四邊的人，一起排春天的班表', '"Ask them first." Send them all for testing, and invite the people who watch humans, birds, horses and mosquitoes to draw up one rota for the spring', '「まず、この子たちに聞こう」。全部検査に回し、人、鳥、馬、蚊の担当者を集めて、春の当番表を一緒に作る'), { add: { link: 1 } }),
      pick('over', 'd.winter', T('「可以。大家都累了，發新聞稿吧。」', '"We can. Everybody is tired. Put out the press release."', '「いいと思う。みんな疲れている。発表文を出そう」'), { add: { trust: -10 } }),
    ], { mood: 'calm', at: FORT }),
    'd.winter': deduce('single', T('將近兩千四百隻越冬的蚊子，分成九十一池檢驗。三池有病毒的基因，其中一池養出了活的病毒。這代表什麼？', 'Nearly 2,400 wintering mosquitoes are tested in ninety-one pools. Three contain genes of the virus, and from one of those it grows alive. What does this mean?', '越冬中の蚊、約二千四百匹を九十一組に分けて検査しました。三組からウイルスの遺伝子、そのうち一組からは生きたウイルスが出ました。何を意味するでしょうか。'), [
      ['few', '只有三池，可以忽略', 'Only three. It can be ignored', 'たった三組。無視してよい'],
      ['abroad', '病毒每年都要重新從國外進來', 'The virus has to come in from abroad again each year', 'ウイルスは毎年、外国から入り直さなければならない'],
      ['stay', '病毒可以在這裡過冬。明年春天，不需要誰再把它帶進來', 'The virus can winter here. Next spring nobody has to bring it in again', 'ウイルスはここで冬を越せる。来年の春、誰かが持ち込む必要はもうない'],
    ], 'stay', T(
      '它搬進來了。\n\n後來的幾年，它一路往南、往西，到了另一邊的海岸，也進了加拿大和拉丁美洲。\n\n第一批從哪裡來？與以色列前一年的一株最接近，可是怎麼跨過大西洋，到今天還沒有答案。至於「有人故意放的」，調查過的單位都說，沒有證據。',
      'It had moved in.\n\nOver the next few years it travelled south and west until it reached the other ocean, and it went on into Canada and Latin America.\n\nWhere did the first of it come from? Its closest relative was a strain from Israel the year before. How it crossed the Atlantic, nobody knows to this day. As for somebody releasing it, those who investigated all said that there was no evidence.',
      'ウイルスは、住み着いたのです。\n\nその後の数年で南へ、西へと進み、反対側の海岸に達し、カナダやラテンアメリカにも入りました。\n\n最初の一群はどこから来たのか。いちばん近いのは、前の年のイスラエルの株でした。どうやって大西洋を越えたのかは、今も分かっていません。「誰かがまいた」という説については、調べた機関はいずれも、証拠はないとしています。'), 'n.tainan', { show: ['x.winter'] }),
    /* ---------- Coda ---------- */
    'n.tainan': scene(T(
      '很多年以後，六月，台南。疾管署南區管制中心。冷氣很強，外面的柏油路在冒煙。\n\n第一通電話，醫院：一位五十多歲的先生，發燒、意識不清，住在水田旁邊，血清的日本腦炎抗體陽性。日本腦炎在台灣每年五月到十月流行，六、七月最多。季節對，地點對，檢驗也對。\n\n第二通，轉到你這裡，因為「跟動物有關」。一位阿伯：「我家旁邊，今天死了六隻鳥啦。我打去問，伊講這毋是伊的業務。」\n\n年輕同事已經把報告打好了：「日本腦炎，結案？鳥的部分，我請他打別支電話？」\n\n西尼羅從來沒有在台灣出現過病例。你看著那兩張便條，手心有一點濕。',
      `Many years later. June, in Tainan. The Southern Regional Center of Taiwan CDC. The air conditioning is fierce, and outside the tarmac is steaming.\n\nThe first call is from a hospital. A man in his fifties, feverish and confused, who lives beside a rice field. His blood has antibodies to Japanese encephalitis. In Taiwan that disease comes every year from May to October, and mostly in June and July. The season fits. The place fits. The test fits.\n\nThe second call is put through to you, because "it is about an animal". An old farmer says: "Six birds dropped dead by my house today. I rang and asked. They told me it is not their job."\n\nYour young colleague has already typed the report. "Japanese encephalitis, close the case? And for the birds, shall I give him another number?"\n\nWest Nile has never caused a case in Taiwan. You look at the two slips of paper. Your palms are a little damp.`,
      '何年もたった六月、台南。疾病管制署の南区管制センター。冷房は強く、外のアスファルトからは湯気が立っています。\n\n一本目の電話は病院から。五十代の男性、発熱と意識の混濁。水田のそばに住み、血清の日本脳炎抗体が陽性。台湾の日本脳炎は毎年五月から十月、六月と七月がいちばん多い。季節も合う。場所も合う。検査も合っています。\n\n二本目は「動物のことだから」と、あなたに回されました。農家のおじいさんです。「うちの横で、今日だけで鳥が六羽死んどる。電話したら、うちの仕事じゃないって言われてな」\n\n若い同僚は、もう報告書を打ち終えています。「日本脳炎で、終了にしますか。鳥のほうは、別の番号を案内しましょうか」\n\n台湾で西ナイルの患者が出たことは、一度もありません。二枚のメモを見つめる手のひらが、少し湿っていました。'),
    [
      pick('check', 'n.glass', T('「名字先用鉛筆。血清留著做中和試驗。鳥，我現在就打給動保處，我們一起去。」', '"Write the name in pencil. Keep the serum for a neutralisation test. As for the birds, I am ringing the animal protection office now, and we shall go together."', '「名前は鉛筆で。血清は中和試験用に残して。鳥のほうは、今すぐ動物保護の部署に電話する。一緒に行こう」'), { add: { link: 1 } }),
      pick('close', 'n.glass', T('「季節到了，結案吧。鳥請他打別支。」', '"It is the season. Close it. Give him the other number."', '「季節だし、終了でいい。鳥は別の番号を案内して」'), { add: { trust: -10, link: -2 } }),
      pick('alarm', 'n.glass', T('「是西尼羅！馬上開記者會！」', '"It is West Nile! Call a press conference at once!"', '「西ナイルだ！　すぐに記者会見を！」'), { set: { cry: 1 } }),
    ], { mood: 'tension', show: ['x.tainan'], at: TAINAN }),
    'n.glass': scene(T(
      '你還是去看了一趟。阿伯家旁邊，剛蓋好一間民宿，整面都是鏡子玻璃，映著藍天和白雲，漂亮得不得了。\n\n牆腳下，草被壓平了一小塊。\n\n阿伯指著牆：「就佇遮。攏飛過來，碰一聲。」\n\n你站在玻璃前面，看見自己，看見天空，看見一隻白頭翁從很遠的地方，筆直地飛過來，在最後一刻轉彎。\n\n手機震動，是實驗室的報告。',
      `One way or another you go and look. Beside the old farmer's house somebody has just built a guest house. One whole wall is mirror glass. It shows a blue sky and white clouds, and it is extremely pretty.\n\nAt the foot of the wall a patch of grass has been flattened.\n\nThe old man points. "Right there. They come flying over, and bang."\n\nYou stand before the glass. You see yourself, and the sky, and a small bulbul flying straight at you from far away. It turns aside at the last moment.\n\nYour telephone buzzes. It is the report from the laboratory.`,
      '結局、現場を見に行きました。おじいさんの家の隣に、民宿が建ったばかりです。壁一面が鏡のようなガラスで、青空と白い雲を映し、たいそうきれいです。\n\n壁の足元で、草が少しだけ倒れていました。\n\nおじいさんが壁を指します。「ここだよ。飛んできて、どん、だ」\n\nガラスの前に立ちます。自分が見え、空が見え、遠くからまっすぐ飛んでくる一羽のシロガシラが見えました。最後の瞬間に、身をひるがえします。\n\n携帯電話が震えました。検査室からの報告です。'),
    [
      pick('cry', 'e.wolf', CASE, { requires: [eq('cry', 1)] }),
      pick('front', 'e.front', CASE, { requires: [eq('cry', 0), lt('trust', 30)] }),
      pick('both', 'e.coincidence', CASE, { requires: [eq('cry', 0), gte('trust', 80), gte('link', 10)] }),
      pick('link', 'e.doors', CASE, { requires: [eq('cry', 0), gte('trust', 30), lt('trust', 80), gte('link', 10)] }),
      pick('trust', 'e.late', CASE, { requires: [eq('cry', 0), gte('trust', 80), lt('link', 10)] }),
      pick('none', 'e.ours', CASE, { requires: [eq('cry', 0), gte('trust', 30), lt('trust', 80), lt('link', 10)] }),
    ], { mood: 'hope', at: TAINAN }),
    /* ---------- Endings ---------- */
    'e.coincidence': ending('e.coincidence', 'triumphant', T('這次真的是巧合', 'This Time It Really Was', '今度は本当に偶然でした'), T(
      '中和試驗：日本腦炎。\n\n名字從頭到尾都是對的。鳥是撞上玻璃。兩件事，真的沒有關係。\n\n年輕同事有點失望：「所以我們白跑一趟？」\n\n「沒有，」你說，「出門的時候，那叫猜的。現在，這叫巧合。」\n\n民宿老闆答應在玻璃上貼圖案。阿伯堅持要你們帶走一大袋芒果。動保處的人、農業局的人、醫院的人和你，站在樹蔭下吃，汁流到手肘。有人說，不如大家留個電話。\n\n回到辦公室，你把 1999 年那張便條從皮夾裡拿出來。上面那個號碼早就不通了。你在背面寫下今天的四個新號碼，貼在年輕同事的電話旁邊。\n\n隔天早上，你聽見那支電話被接起來。\n\n「死掉的鳥？」年輕同事說，「是，這歸我們管。您請說。」',
      `Neutralisation test: Japanese encephalitis.\n\nThe name had been right all along. The birds had flown into the glass. The two things really had nothing to do with each other.\n\nYour young colleague is a little disappointed. "So we came out for nothing?"\n\n"No," you say. "When we set out it was a guess. Now it is a coincidence."\n\nThe owner of the guest house agrees to put patterns on the glass. The old farmer insists that you take home a large bag of mangoes. Animal protection, agriculture, the hospital and you stand in the shade eating them, with juice running down to your elbows. Somebody says that you might as well exchange numbers.\n\nBack at the office you take a slip of paper out of your wallet. It is from 1999, and the number on it went dead long ago. On the back you write today's four new ones, and you stick it beside your young colleague's telephone.\n\nThe next morning you hear that telephone being answered.\n\n"Dead birds?" says your young colleague. "Yes, that is ours. Please go on."`,
      '中和試験の結果、日本脳炎。\n\n名前は最初から最後まで正しかったのです。鳥はガラスにぶつかっていました。二つの出来事は、本当に無関係でした。\n\n若い同僚は少しがっかりしています。「じゃあ、無駄足でしたか」\n\n「いや」とあなた。「出かけたときは、ただの推測だった。今は、偶然と言える」\n\n民宿の主人は、ガラスに模様を貼ると約束してくれました。おじいさんは、マンゴーを大きな袋いっぱい持たせると言って聞きません。動物保護の人、農業局の人、病院の人、そしてあなた。木陰に立って食べ、汁が肘まで垂れました。電話番号を交換しておきましょうか、と誰かが言います。\n\n事務所に戻り、財布から1999年のメモを取り出しました。そこにある番号は、とうの昔につながりません。裏に今日の四つの番号を書き、若い同僚の電話の横に貼りました。\n\n翌朝、その電話を取る声が聞こえました。\n\n「死んだ鳥ですか」と若い同僚。「はい、うちの担当です。お聞かせください」'), [fx('clusterDetectionDays', -4), fx('trust', 5)]),
    'e.doors': ending('e.doors', 'bittersweet', T('沒有人開門', 'Nobody Came to the Door', '誰もドアを開けない'), T(
      '報告沒有問題。日本腦炎，鳥是撞玻璃，兩件事無關。你查得很完整，每個單位的電話都打過了。\n\n可是民宿老闆看到你的背心，第一句話是：「又要來開單了？」鄰居把窗簾拉上。阿伯小聲說，他打電話以前想了三天，怕惹麻煩。\n\n你想起紐約。證據一件都沒有少，資料夾厚得像磚頭。但是有幾句話，你說得不好，或者該說的時候沒有說。後來單張發出去，很多人直接丟進回收桶。\n\n「你們上次連名字都講錯。」有人對你這樣說過，門就關上了。\n\n你現在會把東西查清楚，也會在門口多站一下。大部分的時候，門還是不開。\n\n今天，在你要走的時候，窗簾動了一下。',
      `The report is in order. It is Japanese encephalitis, the birds had flown into the glass, and the two are unconnected. You checked everything and telephoned every agency.\n\nBut when the owner of the guest house sees your official vest, the first words are: "Have you come to fine me again?" The neighbours draw their curtains. The old farmer says quietly that he thought about it for three days before he rang, because he did not want trouble.\n\nYou think of New York. No evidence was missing. The folder was as thick as a brick. But there were things you said badly, or did not say when they needed saying. When the next leaflet went out, a good many people put it straight into the recycling.\n\n"Last time you could not even get the name right," somebody told you once, and shut the door.\n\nThese days you get your facts straight, and then you stand on the doorstep a little longer. Mostly the door stays shut.\n\nToday, as you turn to go, a curtain moves.`,
      '報告に問題はありません。日本脳炎。鳥はガラスに衝突。二つは無関係。調査は行き届き、どの機関にも電話しました。\n\nけれど、民宿の主人はあなたのベストを見るなり言いました。「また罰金の話ですか」。隣の家はカーテンを閉めました。おじいさんは小声で、電話するまで三日迷ったと言います。面倒になるのが怖くて。\n\nニューヨークを思い出します。証拠は一つも欠けず、ファイルはれんがのように分厚かった。でも、言い方を誤った言葉があり、言うべきときに言わなかった言葉がありました。次のちらしを、多くの人がそのまま資源ごみに入れました。\n\n「この前は、名前さえ間違えたじゃないか」。そう言われて、ドアが閉まったこともあります。\n\n今のあなたは、きちんと調べ、それから玄関先に少し長く立ちます。たいてい、ドアは開きません。\n\n今日、帰ろうとしたとき、カーテンが少し動きました。'), [fx('clusterDetectionDays', -2), fx('trust', -2)]),
    'e.late': ending('e.late', 'pyrrhic', T('答對了，晚了', 'Right, and Late', '正解、ただし遅刻'), T(
      '報告寫著日本腦炎。鳥呢？你到的時候，清潔隊已經收走了。大概是撞到玻璃吧。大概。\n\n「大概」這兩個字，你很熟。\n\n在紐約，大家都喜歡你。你誠實，有耐心，記得家屬的名字。只是有些紙條，你沒有轉出去，有些人，你以為別人會通知。最後每個單位都答對了，在各自的走廊裡，比可以更早的那一天，晚了一些。\n\n晚了多少？這種事算不出來。沒有人能告訴你，如果那幾通電話早點打，會有什麼不同。你只知道，那幾天，傍晚的後院還有人在澆番茄。\n\n民宿的玻璃映著天空。你拍了一張照片，寫上日期，寄給動保處、農業局、醫院。\n\n主旨你想了很久，最後寫：「可能沒事。還是跟你們說一聲。」',
      `The report says Japanese encephalitis. And the birds? By the time you arrived the refuse truck had taken them. They probably flew into the glass. Probably.\n\nYou know that word well.\n\nIn New York everybody was fond of you. You were honest and patient, and you remembered the names of the families. But some slips of paper never left your desk, and some people, you supposed, would be told by somebody else. In the end every office found the right answer, each in its own corridor, somewhat later than the day when it could have been found.\n\nHow much later? That cannot be worked out. Nobody can tell you what would have been different if those calls had been made sooner. You only know that in those days there were still people out in their back yards at dusk, watering tomatoes.\n\nThe glass reflects the sky. You take a photograph, write the date on it, and send it to animal protection, to agriculture and to the hospital.\n\nYou think about the subject line for a long time. In the end you write: "Probably nothing. I am telling you all the same."`,
      '報告には日本脳炎とあります。鳥は？　着いたときには、もう清掃車が持っていったあとでした。たぶんガラスにぶつかったのでしょう。たぶん。\n\nその言葉なら、よく知っています。\n\nニューヨークで、あなたは皆に好かれていました。正直で、辛抱強く、家族の名前も覚えていた。ただ、回さなかったメモがあり、誰かが知らせるだろうと思った相手がいました。最後にはどの機関も正解にたどり着きました。それぞれの廊下で、たどり着けたはずの日より、いくらか遅れて。\n\nどれだけ遅れたのか。それは計算できません。あの電話をもっと早くかけていたら何が違ったのか、誰にも言えません。分かっているのは、あのころ、夕方の裏庭で、まだトマトに水をやる人がいたことだけです。\n\n民宿のガラスに空が映っています。写真を撮り、日付を書いて、動物保護の部署と、農業局と、病院に送りました。\n\n件名は長いこと考えて、こう書きました。「何でもないかもしれません。でも、お知らせします」'), [fx('clusterDetectionDays', 2), fx('trust', 2)]),
    'e.ours': ending('e.ours', 'grim', T('不歸我們管', 'Not Ours', '担当外'), T(
      '報告寫著日本腦炎。鳥沒有人驗。阿伯說算了，以後不打了。\n\n你在紐約的那一頁，後來被寫進一份檢討報告。沒有名字，只有機關：這個單位知道鳥的事，那個單位知道人的事，彼此都以為對方知道。\n\n你讀的時候，認出了自己的桌子。\n\n報告說，那一年教給大家的，是要建立溝通的管道。你在這句話下面畫了線，然後把它收進書架，和其他畫了線的報告放在一起。\n\n電話又響了。年輕同事看看你。\n\n「跟動物有關，要轉給誰？」\n\n你張開嘴。很多年了，那句話還是最順口的一句。',
      `The report says Japanese encephalitis. Nobody has tested the birds. The old farmer says never mind, he will not ring again.\n\nYour part in New York found its way into an official review. There were no names in it, only agencies. This one knew about the birds. That one knew about the people. Each supposed that the other had been told.\n\nAs you read it you recognised your own desk.\n\nThe lesson of that year, said the review, was that channels must be set up. You underlined the sentence. Then you put it on the shelf, with the other reports in which you have underlined things.\n\nThe telephone rings again. Your young colleague looks at you.\n\n"It is about an animal. Who shall I put it through to?"\n\nYou open your mouth. After all these years it is still the sentence that comes most easily.`,
      '報告には日本脳炎とあります。鳥は誰も調べていません。おじいさんは、もういい、次からは電話しない、と言いました。\n\nニューヨークでのあなたの一ページは、のちに検証報告書に載りました。人の名前はなく、機関の名前だけです。この機関は鳥のことを知っていた。あの機関は人のことを知っていた。どちらも、相手は知っているものと思っていた。\n\n読みながら、自分の机だと分かりました。\n\n報告書によれば、あの年の教訓は、連絡の経路を作っておくことでした。その一文に線を引き、本棚にしまいました。線を引いた、ほかの報告書の隣に。\n\nまた電話が鳴ります。若い同僚がこちらを見ました。\n\n「動物のことだそうです。どこに回しますか」\n\nあなたは口を開きます。何年たっても、いちばん滑らかに出てくるのは、あの一言でした。'), [fx('clusterDetectionDays', 4), fx('trust', -3)]),
    'e.front': ending('e.front', 'catastrophic', T('頭版', 'The Front Page', '一面トップ'), T(
      '報告寫著日本腦炎。可是沒有人等這份報告。\n\n阿伯的孫子已經把死鳥的照片貼上網，標題是：「政府不敢說的事」。留言有兩千多則。有人問，是不是像當年紐約那樣？\n\n當年紐約那樣。\n\n那一年，從衛生局傳出來的話，沒有幾句讓人放心。說錯的，沒說的，還有說到一半的，都被剪下來留著。每一次有新的疫情，它們就再出來走一圈。\n\n那個秋天，有人不肯開門讓人抽血，有人不相信噴藥的公告，有人對著長得像外國人的鄰居大吼。\n\n你在留言區打了很長的說明，附上文獻。底下第一則回覆是：「你誰啊？」\n\n你想了想，把它刪掉了。這個問題，你那時候就該先回答的。',
      `The report says Japanese encephalitis. But nobody is waiting for it.\n\nThe farmer's grandson has already put a photograph of the dead birds online, under the title WHAT THE GOVERNMENT WILL NOT TELL YOU. There are more than two thousand comments. Somebody asks whether it is like New York, back then.\n\nLike New York, back then.\n\nVery little that came out of the Health Department that year set anybody's mind at rest. What was said wrongly, what was not said, and what was only half said were all cut out and kept. With every new outbreak they get up and walk about again.\n\nThat autumn some people would not open the door to the blood survey. Some did not believe the notices about spraying. Some shouted at neighbours who looked foreign.\n\nYou type a long explanation into the comments, with references. The first reply is: "And who are you?"\n\nYou think about it, and delete what you wrote. That was the question you should have answered at the time.`,
      '報告には日本脳炎とあります。けれど、その報告を待っている人はいませんでした。\n\nおじいさんの孫が、死んだ鳥の写真をもうネットに載せていました。題は「政府が言えないこと」。コメントは二千件を超えています。昔のニューヨークみたいなやつ？　と誰かが書いていました。\n\n昔のニューヨーク。\n\nあの年、衛生局から出た言葉で、人を安心させたものはほとんどありません。間違って言ったこと、言わなかったこと、言いかけてやめたこと。どれも切り抜かれて残り、新しい流行のたびに起き上がって歩き回ります。\n\nあの秋、採血の調査にドアを開けない人がいました。薬剤散布のお知らせを信じない人もいました。外国人に見える隣人を怒鳴りつけた人もいました。\n\nコメント欄に、文献をつけて長い説明を書きました。最初の返信は「あんた誰？」でした。\n\n少し考えて、書いたものを消しました。その質問には、あのとき先に答えておくべきだったのです。'), [fx('trust', -8)]),
    'e.wolf': ending('e.wolf', 'pyrrhic', T('斑馬記者會', 'The Zebra Press Conference', 'シマウマの記者会見'), T(
      '中和試驗：日本腦炎。鳥：撞玻璃。\n\n你在十二台攝影機前面宣布「疑似西尼羅病毒首度入侵」，才過了沒多久。\n\n現在，超市的防蚊液賣光了，賽鴿協會打來十七通電話，有人把陽台上的鸚鵡送去收容所。民宿老闆的玻璃上了全國新聞，訂房反而滿了。\n\n醫學院教過：聽到蹄聲，先想馬，不要先想斑馬。你在紐約見過一次斑馬，從此看什麼都有條紋。\n\n在紐約，大家抱著第一個答案不放。你發誓不要變成那樣。結果你也抱著一個答案不放，只是比較刺激的那一個。\n\n晚上，你一個人寫更正稿。第一句你很熟：「我們把名字弄錯了。」\n\n年輕同事探頭進來，遞給你一顆芒果。「下次先打給我。我幫你查玻璃。」',
      `Neutralisation test: Japanese encephalitis. Birds: flew into the glass.\n\nIt is not long since you announced before twelve cameras that West Nile virus was suspected of reaching Taiwan for the first time.\n\nBy now the supermarkets are out of repellent, the racing pigeon association has rung seventeen times, and people are handing in their parrots at the shelter. The guest house with the glass wall has been on the national news and is fully booked.\n\nMedical schools teach it: when you hear hoofbeats, think of horses before zebras. Once, in New York, you met a zebra, and ever since then everything has had stripes.\n\nIn New York they held on to the first answer. You swore that you would never be like that. And here you are, holding on to an answer. It was merely the more exciting one.\n\nThat evening you sit down alone to write the correction. You know the first sentence well. "We had the name wrong."\n\nYour young colleague looks in and hands you a mango. "Next time, ring me first. I shall check the glass for you."`,
      '中和試験の結果、日本脳炎。鳥は、ガラスに衝突。\n\n十二台のカメラの前で「西ナイルウイルス初上陸の疑い」と発表してから、まだいくらもたっていません。\n\n今、スーパーの虫よけは売り切れ、レース鳩の協会から電話が十七本、ベランダのオウムを施設に預ける人も出ています。ガラス張りの民宿は全国ニュースに映り、予約で満室になりました。\n\n医学部で教わる言葉があります。ひづめの音を聞いたら、シマウマより先に馬を考えなさい。ニューヨークで一度シマウマに会ってから、あなたには何もかもが縞模様に見えていました。\n\nニューヨークでは、皆が最初の答えにしがみつきました。ああはなるまいと誓ったのに、あなたも一つの答えにしがみついたのです。刺激の強いほうの答えに。\n\n夜、一人で訂正文を書きます。最初の一文なら、よく知っています。「病名を間違えていました」\n\n若い同僚が顔を出し、マンゴーを一つくれました。「次は先に私に電話してください。ガラス、見てきますから」'), [fx('clusterDetectionDays', -1), fx('trust', -5)]),
  },
  exhibits: {
    'x.slips': doc(T('兩張留言條', 'Two telephone notes', '電話メモ二枚'), T(
      '左邊的電話。皇后區，醫院傳染科。兩位年長病人，發燒、意識改變、四肢極度無力。請問是否需要排除肉毒桿菌中毒？\n\n右邊的電話。皇后區，民眾。後院又有死烏鴉，沒有傷口。不是第一次。\n\n同事加註：鳥不歸我們管。\n\n（第一通依紀錄改寫；第二通與便條為創作。當年確實有許多居民通報死烏鴉。）',
      'Left telephone. Queens, hospital infectious disease service. Two elderly patients: fever, altered mental state, extreme weakness of arms and legs. Should botulism be ruled out?\n\nRight telephone. Queens, a resident. Another dead crow in the yard, no wound. Not the first.\n\nAdded by a colleague: birds are not ours.\n\n(The first call is adapted from the record. The second, and the slip, are invented. Many residents did report dead crows that summer.)',
      '左の電話。クイーンズ区、病院の感染症科。高齢の患者二人、発熱、意識の変化、手足の極度の脱力。ボツリヌス症を除外すべきか。\n\n右の電話。クイーンズ区、住民。裏庭にまた死んだカラス。傷なし。初めてではない。\n\n同僚の書き込み：鳥はうちの担当ではない。\n\n（一本目は記録をもとに改作。二本目とメモは創作。あの夏、死んだカラスの通報は実際に多数あった。）')),
    'x.taps': table(T('分散的病歷', 'Records on different desks', 'ばらばらのカルテ'),
      [T('線索', 'Clue', '手がかり'), T('分開看', 'On its own', '一つずつ見ると'), T('放在一起看', 'Together', '並べて見ると')],
      [[T('發燒、肺部陰影', 'Fever, shadow on the lung', '発熱、肺の影'), T('肺炎', 'Pneumonia', '肺炎'), T('同時有意識混亂', 'Confused as well', '意識の混濁もある')],
        [T('手腳無力', 'Limp arms and legs', '手足の脱力'), T('格林－巴利症候群', 'Guillain-Barré syndrome', 'ギラン・バレー症候群'), T('反射還在，不太像', 'Reflexes still there, so not quite', '反射は残っていて、合わない')],
        [T('脊髓液檢查', 'Spinal fluid test', '髄液検査'), T('這家醫院一年約兩、三例腦炎或腦膜炎', 'This hospital sees two or three cases of encephalitis or meningitis a year', 'この病院では脳炎や髄膜炎は年に二、三例'), T('一、兩週內就做了好幾次', 'Several within a week or two', '一、二週間で何度も')]],
      T('依事後報告整理。最初找到的 6 名腦炎病人中，5 名有嚴重肌無力，4 名需要呼吸支持；最早一批病例有 8 人住在皇后區北部約 3.2 公里見方的範圍內。', 'Compiled from later reports. Of the first 6 patients with encephalitis 5 had profound weakness and 4 needed help with breathing. Eight of the earliest patients lived within an area of 2 by 2 miles in northern Queens.', '事後の報告をもとに整理。最初に見つかった脳炎患者6人のうち5人に強い脱力、4人に呼吸の補助が必要だった。初期の患者のうち8人は、クイーンズ区北部の約3.2キロメートル四方に住んでいた。')),
    'x.igm': doc(T('檢驗報告（傳真）', 'Laboratory report (fax)', '検査報告（ファクス）'), T(
      '檢體：血清、腦脊髓液。\n\n方法：IgM 抗體捕捉酵素免疫分析法。檢驗項目：北美常見的蟲媒病毒。\n\n結果：聖路易腦炎病毒，陽性。\n\n另頁（州實驗室）：聖路易腦炎 PCR，陰性。\n\n（格式為重建。紐約市過去從來沒有記錄過本土感染的聖路易腦炎。）',
      'Specimens: serum and spinal fluid.\n\nMethod: IgM-capture ELISA. Tested for: the common North American insect-borne viruses.\n\nResult: St. Louis encephalitis virus, POSITIVE.\n\nSeparate sheet (state laboratory): PCR for St. Louis encephalitis, NEGATIVE.\n\n(The layout is a reconstruction. New York City had never recorded a case of St. Louis encephalitis caught locally.)',
      '検体：血清、髄液。\n\n方法：IgM捕捉ELISA。検査項目：北米でよく見られる節足動物媒介ウイルス。\n\n結果：セントルイス脳炎ウイルス、陽性。\n\n別紙（州の検査室）：セントルイス脳炎のPCR、陰性。\n\n（書式は再現。ニューヨーク市内で感染したセントルイス脳炎は、それまで一度も記録されていなかった。）')),
    'x.time': timeline(T('誰先倒下', 'Who fell first', '先に倒れたのは誰か'), [
      [T('6 月下旬', 'Late June', '6月下旬'), T('皇后區北部開始有人注意到死烏鴉特別多', 'People in northern Queens notice unusual numbers of dead crows', 'クイーンズ区北部で、死んだカラスの多さに人々が気づき始める')],
      [T('7 月至 8 月中', 'July to mid-August', '7月〜8月半ば'), T('州環保單位以「疑似鳥類中毒」調查', 'The state environmental agency investigates suspected bird poisoning', '州の環境部門が「鳥の中毒の疑い」として調査')],
      [T('8 月 2 日', '2 August', '8月2日'), T('最早一位病人發病，事後回溯才知道', 'The earliest patient falls ill, as is found out only afterwards', '最も早い患者が発病。分かったのはのちの調査で')],
      [T('8 月 19 日', '19 August', '8月19日'), T('動物園詢問死鳥結果，得到的答覆是「看不出共同點」', 'The zoo asks about its dead birds and is told there is "no common thread"', '動物園が死んだ鳥の結果を問い合わせ、「共通点は見当たらない」と返答される')],
      [T('8 月 23 日', '23 August', '8月23日'), T('皇后區的醫師通報兩名腦炎病人', 'A doctor in Queens reports two patients with encephalitis', 'クイーンズ区の医師が脳炎患者二人を報告')],
      [T('9 月 3 日', '3 September', '9月3日'), T('宣布聖路易腦炎，開始噴藥', 'St. Louis encephalitis is announced and spraying begins', 'セントルイス脳炎と発表、薬剤散布を開始')],
      [T('9 月初', 'Early September', '9月上旬'), T('動物園裡的鳥接連死亡', 'Birds inside the zoo die one after another', '動物園の中の鳥が相次いで死ぬ')],
    ]),
    'x.calls': table(T('動物園的通話紀錄', 'The zoo\'s list of calls', '動物園の通話記録'),
      [T('打給誰', 'Who was rung', '電話先'), T('得到的回答', 'The answer', '返事')],
      [[T('聯邦疾病管制機關，總部', 'Federal disease agency, headquarters', '連邦の疾病対策機関、本部'), T('轉到蟲媒病毒部門', 'Passed on to the insect-borne disease division', '節足動物媒介感染症の部門へ転送')],
        [T('蟲媒病毒部門', 'Insect-borne disease division', '節足動物媒介感染症の部門'), T('這裡不適合驗外來鳥類，建議找農業部', 'Not the right place for exotic birds. Try agriculture', 'ここは外来の鳥の検査には向かない。農務省を勧める')],
        [T('同一部門，第二次', 'The same division, second call', '同じ部門、二回目'), T('索取送件表格', 'Asked for the submission forms', '送付用の書類を請求')],
        [T('州政府農業獸醫師', 'State agriculture veterinarian', '州の農業担当獣医師'), T('徵求同意，才能送到農業部的實驗室', 'Permission needed before sending to the agriculture laboratory', '農務省の検査室に送るには同意が必要')],
        [T('大學獸醫學院', 'A university veterinary college', '大学の獣医学部'), T('建議找農業部', 'Suggested agriculture', '農務省を勧める')]],
      T('1999 年 9 月 8 至 10 日，依官方調查報告的時序改寫。等候音樂是創作。', 'From 8 to 10 September 1999, adapted from the chronology in the official review. The music on hold is invented.', '1999年9月8〜10日。公式の検証報告書の時系列をもとに改作。保留音は創作。')),
    'x.birds': table(T('鳥的解剖紀錄', 'Post-mortem notes on the birds', '鳥の解剖記録'),
      [T('鳥', 'Bird', '鳥'), T('在哪裡', 'Where', '場所'), T('看到什麼', 'Findings', '所見')],
      [[T('烏鴉', 'Crows', 'カラス'), T('野外，六月起', 'Wild, from June', '野外、6月から'), T('腦部出血、心臟病變', 'Bleeding in the brain, damage to the heart', '脳の出血、心臓の病変')],
        [T('鸕鶿 1', 'Cormorant, 1', '鵜 1羽'), T('動物園', 'Zoo', '動物園'), T('腦膜腦炎、嚴重心肌炎，程度不一', 'Inflammation of the brain and its lining, severe inflammation of the heart, in varying degree', '髄膜脳炎、重い心筋炎。程度はさまざま')],
        [T('智利紅鶴 2', 'Chilean flamingos, 2', 'チリーフラミンゴ 2羽'), T('動物園', 'Zoo', '動物園'), T('同上', 'The same', '同上')],
        [T('亞洲雉雞 1', 'Asian pheasant, 1', 'アジア産のキジ 1羽'), T('動物園', 'Zoo', '動物園'), T('同上', 'The same', '同上')],
        [T('白頭海鵰 1', 'Bald eagle, 1', 'ハクトウワシ 1羽'), T('動物園', 'Zoo', '動物園'), T('一併送驗', 'Sent for testing with the others', '一緒に検査へ')]],
      T('動物園的鳥死於 1999 年 9 月初。農業部檢測常見禽病與馬腦炎病毒，全部陰性。後續研究確認紐約 27 隻鳥死於西尼羅病毒，涵蓋 14 種。', 'The zoo birds died in early September 1999. Agriculture tested for common bird diseases and equine encephalitis viruses, all negative. A later study confirmed that 27 birds of 14 species in New York had died of West Nile virus.', '動物園の鳥は1999年9月上旬に死亡。農務省の検査では、主な鳥の病気と馬脳炎ウイルスはすべて陰性。のちの研究で、ニューヨークの14種27羽が西ナイルウイルスで死んだと確認された。')),
    'x.pcr': doc(T('州實驗室的筆記', 'State laboratory notes', '州の検査室の記録'), T(
      '人類檢體，聖路易腦炎專一性 PCR。\n\n9 月 1 日前：陰性。\n\n至 9 月中：全部陰性。\n\n中和試驗：聖路易腦炎抗體，濃度偏低。\n\n問題：抗體說是，基因說不是。應該相信誰？還是，我們問錯了問題？\n\n（格式為重建，最後一段為創作。）',
      'Human specimens, PCR specific to St. Louis encephalitis.\n\nBefore 1 September: negative.\n\nTo mid-September: all negative.\n\nNeutralisation test: antibodies to St. Louis encephalitis at low levels only.\n\nQuestion: the antibodies say yes and the genes say no. Which should we believe? Or are we asking the wrong question?\n\n(The layout is a reconstruction. The last paragraph is invented.)',
      '人の検体、セントルイス脳炎に特異的なPCR。\n\n9月1日まで：陰性。\n\n9月半ばまで：すべて陰性。\n\n中和試験：セントルイス脳炎の抗体は低い値のみ。\n\n疑問：抗体は「そうだ」と言い、遺伝子は「違う」と言う。どちらを信じるか。それとも、質問のほうが間違っているのか。\n\n（書式は再現。最後の段落は創作。）')),
    'x.who': timeline(T('誰，在哪一天，知道了什麼', 'Who knew what, and on which day', '誰が、いつ、何を知ったか'), [
      [T('9 月 1 日', '1 September', '9月1日'), T('州實驗室：聖路易 PCR 是陰性，已告知聯邦', 'State laboratory: PCR for St. Louis is negative. The federal laboratory is told', '州の検査室：セントルイスのPCRは陰性。連邦に連絡済み')],
      [T('9 月 4 日前後', 'About 4 September', '9月4日ごろ'), T('市衛生局：從專線與記者會的提問，才注意到大量死鳥', 'City Health Department: learns of the many dead birds, from hotline calls and questions at press conferences', '市衛生局：相談電話と記者会見の質問で、大量の鳥の死を知る')],
      [T('9 月 10 日', '10 September', '9月10日'), T('市衛生局問：死鳥和病人有關嗎？聯邦的生態學家答：大概是巧合', 'City asks whether birds and patients are connected. A federal ecologist answers that it is probably coincidental', '市衛生局が、鳥と患者は関係があるかと質問。連邦の生態学者の答えは「おそらく偶然」')],
      [T('9 月 14–15 日', '14 to 15 September', '9月14〜15日'), T('農業部：從鳥分離出病毒，約 40 奈米，像黃病毒或披膜病毒', 'Agriculture: a virus grown from birds, about 40 nanometres, resembling a flavivirus or togavirus', '農務省：鳥からウイルスを分離。約40ナノメートル、フラビウイルスかトガウイルスに似る')],
      [T('9 月 21 日', '21 September', '9月21日'), T('康乃狄克州：死烏鴉與蚊子的病毒看似相同', 'Connecticut: viruses from a dead crow and from mosquitoes look the same', 'コネチカット州：死んだカラスと蚊のウイルスは同じものに見える')],
      [T('9 月 22 日', '22 September', '9月22日'), T('市衛生局傳染病主管：第一次得知，州裡早已在死鳥身上發現腦炎', 'Head of communicable diseases in the city: hears for the first time that the state had already found encephalitis in dead birds', '市の感染症部門の責任者：州が死んだ鳥に脳炎を見つけていたことを、初めて知る')],
      [T('9 月 23–24 日', '23 to 24 September', '9月23〜24日'), T('兩個實驗室分別從鳥與人的檢體，得到同一個方向的答案', 'Two laboratories, one working on birds and one on people, arrive at the same answer', '二つの検査室が、鳥と人の検体から別々に、同じ方向の答えにたどり着く')],
    ]),
    'x.light': lightbox(T('三張投影片', 'Three sheets', '三枚の透明シート'), [
      [T('病人', 'Patients', '患者'), 'person', T('市與各郡衛生局', 'city and county health departments', '市と各郡の衛生局'), [
        [40.735, -73.815, T('皇后區', 'Queens', 'クイーンズ'), 26], [40.855, -73.865, T('布朗克斯', 'The Bronx', 'ブロンクス'), 9], [41.1, -73.79, T('威徹斯特', 'Westchester', 'ウエストチェスター'), 8],
        [40.73, -73.59, T('拿騷', 'Nassau', 'ナッソー'), 4], [40.785, -73.97, T('曼哈頓', 'Manhattan', 'マンハッタン'), 2], [40.64, -73.95, T('布魯克林', 'Brooklyn', 'ブルックリン'), 1]]],
      [T('死鳥', 'Dead birds', '死んだ鳥'), 'bird', T('動物園、州環保廳、農業部、野生動物中心', 'zoo, state environment agency, agriculture, wildlife centre', '動物園、州の環境部門、農務省、野生動物センター'), [
        [40.735, -73.815, T('皇后區', 'Queens', 'クイーンズ')], [40.855, -73.865, T('布朗克斯', 'The Bronx', 'ブロンクス')], [41.1, -73.79, T('威徹斯特', 'Westchester', 'ウエストチェスター')], [40.73, -73.59, T('拿騷', 'Nassau', 'ナッソー')],
        [41.15, -74.03, T('洛克蘭', 'Rockland', 'ロックランド')], [40.85, -73.2, T('沙福克', 'Suffolk', 'サフォーク')], [40.96, -74.08, T('紐澤西', 'New Jersey', 'ニュージャージー')], [41.14, -73.36, T('康乃狄克', 'Connecticut', 'コネチカット')]]],
      [T('蚊子', 'Mosquitoes', '蚊'), 'mosquito', T('市衛生局、康乃狄克農業試驗站', 'city, Connecticut agricultural station', '市衛生局、コネチカット農業試験場'), [
        [40.735, -73.815, T('皇后區', 'Queens', 'クイーンズ')], [40.855, -73.865, T('布朗克斯', 'The Bronx', 'ブロンクス')], [40.73, -73.59, T('拿騷', 'Nassau', 'ナッソー')], [40.64, -73.95, T('布魯克林', 'Brooklyn', 'ブルックリン')],
        [41.03, -73.63, T('格林威治', 'Greenwich', 'グリニッジ')]]],
    ], T('先看一張，再一張一張加上去。病人數為居住地，截至 1999 年 10 月 5 日；鳥與蚊子標的是驗出病毒的郡或地點，位置取大概的中心。這些資料在 9 月 21 日還沒有到齊，是事後補上的。', 'Look at one sheet, then add the others. Patients are shown by home, as of 5 October 1999. Birds and mosquitoes mark counties or places where the virus was found, at an approximate centre. Not all of this was known on 21 September. The rest was filled in later.', 'まず一枚、それから一枚ずつ重ねてください。患者数は居住地別、1999年10月5日時点。鳥と蚊は、ウイルスが見つかった郡や場所のおおよその中心。9月21日の時点ではまだそろっておらず、あとから補ったものを含む。')),
    'x.panel': panel(T('檢驗清單', 'The panel', '検査項目'), 20, [
      [T('聖路易', 'St. Louis', 'セントルイス'), true], [T('東方馬腦炎', 'Eastern equine', '東部馬脳炎'), true], [T('西方馬腦炎', 'Western equine', '西部馬脳炎'), true], [T('加州腦炎群', 'California group', 'カリフォルニア群'), true], [T('西尼羅', 'West Nile', '西ナイル'), false],
    ], [
      [T('當初的陽性', 'First called positive', '当初の陽性'), [52, 5, 4, 6, 88]], [T('當初的邊緣', 'Borderline', '当初の境界'), [19, 4, 5, 4, 61]], [T('當初的陰性', 'Negative', '当初の陰性'), [11, 5, 3, 4, 43]],
    ], T('長條的長度是示意，不是實測值。史實是：對聖路易有反應的檢體，換成西尼羅抗原後全部陽性，而且反應更強；另有 10 份邊緣、8 份陰性的檢體，改驗後變成陽性。當時的清單是「北美常見的蟲媒病毒」，確切項目沒有查到，這裡的四種是舉例。', 'The bars are illustrative, not measured values. What is on record is this: every specimen that reacted to St. Louis was positive with West Nile antigen, and more strongly. Another 10 borderline and 8 negative specimens turned out positive. The first panel covered "the common North American arboviruses". We did not find the exact list, so the four here are examples.', '棒の長さは例示で、実測値ではない。史実は次のとおり。セントルイスに反応した検体は、西ナイルの抗原ですべて陽性となり、反応はより強かった。さらに境界の10件と陰性の8件が陽性に変わった。当初の項目は「北米でよく見られる節足動物媒介ウイルス」。正確な一覧は確認できず、ここの四つは例。')),
    'x.counts': table(T('病例數怎麼變', 'How the count changed', '患者数の移り変わり'),
      [T('截至', 'As of', '時点'), T('病例', 'Cases', '患者'), T('死亡', 'Deaths', '死亡'), T('說明', 'Note', '説明')],
      [[T('1999/9/28', '28 Sep 1999', '1999/9/28'), 37, 4, T('17 例確定、20 例極可能', '17 confirmed, 20 probable', '確定17、可能性が高い20')], [T('1999/10/5', '5 Oct 1999', '1999/10/5'), 50, 5, T('增加主要來自重驗舊檢體與回溯', 'Mostly from retesting and looking back', '主に再検査とさかのぼり調査による増加')],
        [T('1999/10/19', '19 Oct 1999', '1999/10/19'), 56, 7, T('另有一名造訪紐約的加拿大人過世', 'A Canadian visitor to New York also died', 'ほかにニューヨークを訪れたカナダ人一人が死亡')], [T('最終', 'Final', '最終'), 62, 7, T('59 例住院，3 例未住院', '59 in hospital, 3 not', '入院59、入院せず3')]],
      T('住院 59 人的年齡中位數 71 歲；63% 有腦炎表現，27% 肌無力，10% 弛緩性麻痺。', 'The 59 in hospital had a median age of 71. Of these 63% had signs of encephalitis, 27% muscle weakness and 10% flaccid paralysis.', '入院した59人の年齢の中央値は71歳。63％に脳炎の症状、27％に筋力低下、10％に弛緩性麻痺。')),
    'x.homes': table(T('一家一家敲門', 'Door to door', '一軒ずつ訪ねて'),
      [T('項目', 'Item', '項目'), T('數字', 'Figure', '数')],
      [[T('參加的住戶', 'Households taking part', '参加した世帯'), 459], [T('抽血的人（5 歲以上）', 'People tested (aged 5 and over)', '採血した人（5歳以上）'), 677], [T('有近期感染的抗體', 'With antibodies', '抗体陽性'), 19], [T('加權盛行率', 'Weighted prevalence', '加重した陽性率'), '2.6% (1.2–4.1%)'],
        [T('推估總感染人數', 'Estimated infections in all', '推定感染者の総数'), '8,200 (3,500–13,000)'], [T('推估發燒人數', 'Estimated with fever', '推定発熱者数'), 1700], [T('住院病例', 'Cases in hospital', '入院患者'), 59]],
      T('1999 年秋天，皇后區疫情核心約 7.3 平方公里。括號為 95% 信賴區間或推估範圍。19 除以 677 是 2.8%，加權後為 2.6%。', 'Autumn 1999, in about 7.3 square kilometres at the centre of the outbreak in Queens. Brackets give the 95% confidence interval or the range of the estimate. Nineteen out of 677 is 2.8%, or 2.6% after weighting.', '1999年秋、クイーンズ区の流行の中心、約7.3平方キロメートル。括弧内は95％信頼区間または推定の幅。677人中19人は2.8％、加重後は2.6％。')),
    'x.reports': table(T('死鳥：通報與檢驗', 'Dead birds: reported and tested', '死んだ鳥：通報と検査'),
      [T('項目', 'Item', '項目'), T('數量', 'Number', '数')],
      [[T('紐約州通報的死鳥', 'Dead birds reported, New York State', 'ニューヨーク州で通報された鳥'), 17339], [T('其中烏鴉', 'Of these, crows', 'うちカラス'), '5,697 (33%)'], [T('三州送驗', 'Tested, three states', '三州で検査'), 671], [T('驗出病毒', 'Positive', '陽性'), 295], [T('陽性中的美洲烏鴉', 'American crows among the positive', '陽性のうちアメリカガラス'), '262 (89%)']],
      T('通報在「死鳥身上有西尼羅病毒」公布後立刻達到高峰。康乃狄克州與紐澤西州有帶病毒的死鳥，1999 年沒有人類病例。', 'Reports peaked as soon as it was announced that dead birds carried West Nile virus. Connecticut and New Jersey had infected birds but no human cases in 1999.', '「死んだ鳥から西ナイルウイルス」と公表された直後に通報が最多となった。コネチカット州とニュージャージー州では感染した鳥が見つかったが、1999年に人の患者はいない。')),
    'x.horses': table(T('長島的馬，1999 年', 'Horses on Long Island, 1999', 'ロングアイランドの馬、1999年'),
      [T('項目', 'Item', '項目'), T('數量', 'Number', '数')],
      [[T('檢驗確認的病馬', 'Sick horses, laboratory-confirmed', '検査で確定した病気の馬'), 20], [T('極可能病例', 'Probable cases', '可能性が高い例'), 5], [T('沒有症狀、一起驗的同廄馬', 'Healthy stablemates tested', '症状がなく検査した同じ厩舎の馬'), 69], [T('其中有抗體', 'Of these, with antibodies', 'うち抗体あり'), '20 (29%)']],
      T('第一匹馬在 8 月 26 日發病。人和馬血中的病毒量通常不足以再傳給蚊子，所以稱為終點宿主。', 'The first horse fell ill on 26 August. People and horses seldom carry enough virus in the blood to infect another mosquito, and are called dead-end hosts.', '最初の馬の発病は8月26日。人と馬は、血液中のウイルスが蚊に再びうつすほど多くならないのが普通で、終末宿主と呼ばれる。')),
    'x.winter': table(T('冬天的蚊子，2000 年 1 至 2 月', 'Winter mosquitoes, January to February 2000', '冬の蚊、2000年1〜2月'),
      [T('項目', 'Item', '項目'), T('數量', 'Number', '数')],
      [[T('採到的成蚊', 'Adults collected', '採集した成虫'), 2383], [T('檢驗的池數', 'Pools tested', '検査した組'), 91], [T('有病毒基因', 'With genes of the virus', 'ウイルス遺伝子あり'), 3], [T('養出活病毒', 'Live virus grown', '生きたウイルスを分離'), 1]],
      T('皇后區北部與布朗克斯南部。約 88% 的蚊子採自托登堡的老建築；下水道反而很少，研究者也覺得意外。', 'Northern Queens and the southern Bronx. About 88% came from the old structures of Fort Totten. The sewers held very few, which surprised the researchers too.', 'クイーンズ区北部とブロンクス区南部。約88％はトッテン砦の古い建造物で採集。下水道にはほとんどおらず、研究者にも意外だった。')),
    'x.tainan': table(T('台灣：已知的事', 'Taiwan: what is known', '台湾：分かっていること'),
      [T('項目', 'Item', '項目'), T('公開資料', 'On record', '公開資料')],
      [[T('日本腦炎', 'Japanese encephalitis', '日本脳炎'), T('每年 5 至 10 月流行，6、7 月最多；2022 至 2025 年，截至 7 月下旬各有 17、19、21、19 例', 'Season May to October, peak June and July. By late July there were 17, 19, 21 and 19 cases in 2022 to 2025', '流行期は5〜10月、ピークは6〜7月。2022〜2025年の7月下旬までの患者は17、19、21、19人')],
        [T('西尼羅熱', 'West Nile fever', '西ナイル熱'), T('第二類法定傳染病；台灣沒有出現過病例', 'Notifiable, category 2. No case has been recorded in Taiwan', '第2類の届出感染症。台湾での患者の記録はない')],
        [T('兩者的關係', 'How they are related', '両者の関係'), T('和聖路易腦炎一樣，同屬日本腦炎血清群，抗體可能交叉反應', 'Both belong, like St. Louis encephalitis, to the Japanese encephalitis group, and antibodies may cross-react', 'セントルイス脳炎と同じく日本脳炎血清群に属し、抗体が交差反応することがある')],
        [T('發現死鳥', 'If you find a dead bird', '死んだ鳥を見つけたら'), T('不要徒手碰觸；大量死亡時，通知當地衛生或農業單位', 'Do not touch it with bare hands. If many have died, tell the local health or agriculture authorities', '素手で触らない。大量に死んでいるときは、地元の衛生か農業の部門に連絡')]],
      T('疾管署公開資料，2027 年 1 月查；血清群一列依國際文獻。電話、病人、阿伯、民宿與檢驗結果都是虛構。', 'From Taiwan CDC, read in January 2027. The row on the group follows the international literature. The calls, the patient, the farmer, the guest house and the test result are fiction.', '疾病管制署の公開資料、2027年1月確認。血清群の行は国際的な文献による。電話、患者、おじいさん、民宿、検査結果はすべて架空。')),
  },
  debrief: {
    history: T(
      '1999 年夏天，紐約皇后區的烏鴉大量死亡。8 月 23 日，一位醫師向市衛生局通報腦炎病人。9 月 3 日，檢驗結果指向聖路易腦炎，紐約市開始滅蚊。\n\n但聖路易腦炎的 PCR 一再陰性，而且這種病不會讓鳥大量死亡。布朗克斯動物園的病理主管接連聯絡多個單位，請求檢驗死去的鳥。農業、野生動物、軍方、大學與鄰州的實驗室各自找到一部分答案。9 月 23 至 24 日，鳥與人的檢體分別定序，都指向西尼羅病毒，這是它首次在西半球被發現。9 月 27 日，當局宣布人類疫情的病因也是西尼羅病毒。\n\n最後統計 62 例，7 人死亡。皇后區的住戶血清調查推估，約 8,200 人感染。病毒在越冬的蚊子體內存活，幾年內傳遍美國本土，並進入加拿大與拉丁美洲。它怎麼來到紐約，至今不明；調查機關沒有發現人為散布的證據。',
      'In the summer of 1999 crows died in great numbers in Queens, New York. On 23 August a doctor reported patients with encephalitis to the city Health Department. On 3 September tests pointed to St. Louis encephalitis, and the city began to spray against mosquitoes.\n\nYet PCR for that virus was negative again and again, and the disease is not known to kill birds in numbers. The head of pathology at the Bronx Zoo rang one agency after another to have the dead birds tested. Laboratories for agriculture, wildlife and the army, a university and a neighbouring state each found part of the answer. On 23 and 24 September sequences from birds and from people, worked out separately, both pointed to West Nile virus, never before found in the Western Hemisphere. On 27 September it was announced as the cause of the human outbreak too.\n\nThe final count was 62 cases and 7 deaths. A survey of homes in Queens led to an estimate of about 8,200 infections. The virus survived the winter in mosquitoes, and within a few years it had crossed the continental United States and entered Canada and Latin America. How it reached New York is still unknown. Investigators found no evidence of deliberate release.',
      '1999年の夏、ニューヨークのクイーンズ区でカラスが大量に死にました。8月23日、ある医師が脳炎患者を市衛生局に報告。9月3日、検査結果はセントルイス脳炎を示し、市は蚊の駆除を始めます。\n\nしかし、セントルイス脳炎のPCRは何度やっても陰性で、この病気で鳥が大量に死ぬことも知られていません。ブロンクス動物園の病理責任者は、死んだ鳥を検査してもらおうと、次々に各機関へ連絡しました。農業、野生動物、軍、大学、隣の州の検査室が、それぞれ答えの一部を見つけます。9月23〜24日、鳥と人の検体の配列が別々に解読され、どちらも西ナイルウイルスを示しました。西半球で初めての発見です。9月27日、人の流行の原因も西ナイルウイルスだと発表されました。\n\n最終的な患者は62人、死亡は7人。クイーンズ区の世帯調査から、約8,200人が感染したと推定されています。ウイルスは越冬する蚊の中で生き延び、数年のうちに米国本土に広がり、カナダとラテンアメリカにも入りました。どうやってニューヨークに来たのかは今も不明です。調査機関は、人為的な散布の証拠を見つけていません。'),
    lessons: [
      T('抗體陽性，不一定等於確診。近親病毒會交叉反應；不尋常的疫情，要用病毒分離、定序或中和試驗確認。', 'A positive antibody test is not always a diagnosis. Related viruses cross-react. In an unusual outbreak, confirm by growing the virus, sequencing it, or a neutralisation test.', '抗体陽性が、そのまま確定診断とは限らない。近縁のウイルスは交差反応する。普通でない流行では、ウイルス分離、配列の解読、中和試験で確かめる。'),
      T('把對不上的陰性留下來。它常常是下一條線索。', 'Keep the negatives that do not fit. They are often the next clue.', '合わない陰性は捨てずに残す。次の手がかりになることが多い。'),
      T('人、動物、環境是同一件事。平時就要留好彼此的電話，不要等疫情來了才找表格。', 'People, animals and their surroundings belong to one story. Exchange numbers in quiet times, not when the outbreak is here and nobody can find the form.', '人、動物、環境は一つの話。電話番号は平時に交換しておく。流行が来てから書類を探すのでは遅い。'),
      T('病原還沒確定，也可以先切斷傳播途徑。行動可以快，名字可以慢。', 'You can cut the route before you are sure of the germ. Act quickly, and name it slowly.', '病原体が確定していなくても、感染経路は断てる。行動は速く、命名はゆっくりでいい。'),
      T('「巧合」是查完才能下的結論。懷疑也一樣：沒有證據以前，不要對外宣布最嚇人的那一個。', '"Coincidence" is a conclusion for after you have checked. The same goes for suspicion. Do not announce the most alarming answer before there is evidence for it.', '「偶然」は、調べ終えてから出す結論。疑いも同じ。証拠がないうちに、いちばん怖い答えを発表しない。'),
    ],
    sources: [
      'U.S. General Accounting Office. West Nile Virus Outbreak: Lessons for Public Health Preparedness. GAO/HEHS-00-180, 2000',
      'CDC. Outbreak of West Nile-like viral encephalitis, New York, 1999. MMWR 1999;48(38):845-849; updates 48(39):890-892 and 48(41)',
      'Nash D et al. The outbreak of West Nile virus infection in the New York City area in 1999. N Engl J Med 2001;344:1807-1814 (abstract)',
      'Mostashari F et al. Epidemic West Nile encephalitis, New York, 1999: household-based seroepidemiological survey. Lancet 2001;358:261-264 (abstract)',
      'Eidson M et al. Crow deaths as a sentinel surveillance system for West Nile virus. Emerg Infect Dis 2001;7:615-620',
      'Trock SC et al. West Nile virus outbreak among horses in New York State, 1999 and 2000. Emerg Infect Dis 2001;7:745-747',
      'Nasci RS et al. West Nile virus in overwintering Culex mosquitoes, New York City, 2000. Emerg Infect Dis 2001;7:742-744',
      'Lanciotti RS et al. Origin of the West Nile virus responsible for an outbreak of encephalitis in the northeastern United States. Science 1999;286:2333-2337 (abstract)',
      'Taiwan CDC. Questions and answers on West Nile fever; press releases on Japanese encephalitis, June and July 2026',
    ],
    dramatized: T(
      '玩家、同事、皇后區的太太、握著眼鏡的先生、鄰居、記者、馬主、貓，以及所有對話都是創作。動物園病理主管的通話對象與大意依官方報告，語句、等候音樂與解剖台前的會面是創作。「夾進報告的陰性」「鉛筆寫的名字」與二十份影本是創作。燈箱把後來才到齊的資料放在一起；檢驗清單的長條是示意。台南的整段尾聲是虛構，不代表任何真實病例或事件。真實人物一律不具名。',
      'The player, the colleagues, the lady in Queens, the man with the spectacles, the neighbour, the reporter, the horse owner, the cat and all the dialogue are invented. Whom the zoo\'s pathologist rang, and the gist of the answers, follow the official review. The wording, the music on hold and the meeting at the table are invented. So are the negative clipped into the report, the name in pencil and the twenty photocopies. The light table shows together what was complete only later, and the bars of the panel are illustrative. The whole coda in Tainan is fiction and stands for no real case or event. Real people are left unnamed.',
      'プレイヤー、同僚、クイーンズ区の女性、眼鏡を握る男性、隣人、記者、馬主、猫、そしてすべての会話は創作です。動物園の病理責任者の電話先と返事の大意は公式の報告書に基づき、言い回し、保留音、解剖台での対面は創作です。報告書に綴じた陰性、鉛筆書きの名前、二十部のコピーも創作です。ライトテーブルは、あとになってそろった資料を一緒に示しています。検査項目の棒の長さは例示です。台南の場面はすべて架空で、実在の患者や出来事を表すものではありません。実在の人物の名前は出していません。'),
  },
};
