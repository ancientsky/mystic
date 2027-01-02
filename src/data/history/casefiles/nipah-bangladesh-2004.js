// Bangladesh, January 2004 to March 2010, and a coda in Hualien in December 2026: Nipah virus and raw date palm sap.
// The story is about who knows: the person who climbs the tree, the neighbour, the child's playmate. Listening opens doors (trust).
// Patients, families, the religious leader and the sap collectors stay unnamed; no faith is described. Facts: src/data/history/factcheck.js.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, eq, table, epi, links, map, timeline, nightcam } from '../dsl.js';

const at = (lat, lon, place) => ({ lat, lon, place });
const RAJBARI = at(23.73, 89.76, T('孟加拉，拉傑巴里縣', 'Rajbari District, Bangladesh', 'バングラデシュ、ラジバリ県'));
const FARIDPUR = at(23.6, 89.84, T('孟加拉，法里德普爾縣', 'Faridpur District, Bangladesh', 'バングラデシュ、ファリドプル県'));
const TANGAIL = at(24.22, 90.05, T('孟加拉，坦蓋爾縣', 'Tangail District, Bangladesh', 'バングラデシュ、タンガイル県'));
const DHAKA = at(23.78, 90.41, T('孟加拉，達卡', 'Dhaka, Bangladesh', 'バングラデシュ、ダッカ'));
const VILLAGE = at(23.5, 89.72, T('法里德普爾縣的村莊（位置為示意）', 'A village in Faridpur District (position illustrative)', 'ファリドプル県の村（位置は例示）'));
const HUALIEN = at(23.98, 121.61, T('花蓮，2026 年 12 月', 'Hualien, December 2026', '花蓮、2026年12月'));
const OPEN = T('把包裹拆開', 'Open the parcel', '小包を開ける');

export default {
  id: 'cf.nipah-bangladesh-2004', kind: 'historical', structure: 'threshold',
  era: { year: 2004, place: T('孟加拉', 'Bangladesh', 'バングラデシュ'), lat: 23.6, lon: 89.84 },
  title: T('天亮以前的那一杯', 'The Cup Before Sunrise', '夜明け前の一杯'),
  subtitle: T('2004 至 2005 年，孟加拉立百病毒與生椰棗汁', 'Nipah virus and raw date palm sap, Bangladesh, 2004 to 2005', '2004〜2005年、バングラデシュのニパウイルスとナツメヤシの生の樹液'),
  teaser: T(
    '三個地方，同一種病毒，三個不一樣的答案。十二位病人，只留下三份血清。課本說去找豬，問卷說去找樹，只有爬上樹的人知道，每天半夜是誰先喝了那一罐。問題是，他肯不肯告訴你。',
    'Three places, one virus and three different answers. Twelve patients, and only three samples of blood. The textbook says look for pigs. The questionnaire says look for trees. Only the man who climbs the tree knows who drinks from it first, in the middle of the night. The question is whether he will tell you.',
    '三つの土地、同じウイルス、三つの違う答え。患者は十二人、残された血清は三人分だけ。教科書は「豚を探せ」と言い、調査票は「木を探せ」と言います。夜中に誰が先に飲んでいるのかを知っているのは、木に登る人だけ。問題は、その人が話してくれるかどうかです。'),
  pov: T('派到達卡支援的台灣疫調人員，前一年才跑完 SARS（虛構角色）', 'A field investigator from Taiwan on loan to Dhaka, one year after SARS (invented)', 'ダッカに派遣された台湾の疫学調査員。前の年にSARSを経験したばかり（架空の人物）'),
  difficulty: 3, minutes: 32, tags: ['zoonosis', 'one-health', 'person-to-person', 'case-control', 'anthropology', 'field-epidemiology', 'intervention-trial'],
  // trust: how much people are willing to tell you (on screen); proof: how solid the evidence is; keep: how much of the remedy is theirs; cup: you drank it, and the waiting is not over
  vars: { trust: 50, proof: 0, keep: 0, cup: 0 },
  start: 'n.boy',
  nodes: {
    /* ---------- Act I: the boys in the trees ---------- */
    'n.boy': scene(T(
      '2004 年 1 月底，達卡往西，渡輪加吉普車，半天的路。\n\n主管說好是兩個星期。你行李裡有一半是口罩，去年 SARS 剩下的習慣。\n\n鄉醫療站的醫師把登記簿轉過來給你看。1 月 17 日，一個九歲的孩子，發燒三天，神智越來越不清楚。家人一路抱來的。\n\n「從進門到最後，十五分鐘。」醫師的手指停在那一行，沒有移開。「我還沒問完他叫什麼名字。」\n\n兩個村子，十二個人病了，大多是男孩。已經走了十個。',
      `Late January 2004. West of Dhaka, half a day by ferry and jeep.\n\nYour supervisor promised it would be two weeks. Half of your suitcase is masks, a habit left over from SARS last year.\n\nThe doctor at the local health centre turns the register round for you to see. 17 January: a child of nine, three days of fever, more and more confused. The family had carried him all the way.\n\n"From the door to the end, fifteen minutes." The doctor's finger rests on that line and does not move. "I had not finished asking his name."\n\nTwo villages. Twelve people ill, most of them boys. Ten have died.`,
      '2004年1月末。ダッカから西へ、フェリーとジープで半日の道のりです。\n\n上司は「二週間だけ」と言いました。荷物の半分はマスク。去年のSARSで身についた癖です。\n\n地域の医療センターの医師が、台帳をこちらに向けました。1月17日、九歳の子ども。熱が三日続き、意識がだんだん遠のいていった。家族が、ずっと抱いてきたそうです。\n\n「入り口から最期まで、十五分でした」。医師の指はその行に置かれたまま、動きません。「名前を、まだ聞き終えていなかった」\n\n二つの村で、十二人が発病。ほとんどが男の子。十人が、もう亡くなっていました。'),
    [
      pick('name', 'd.pigs', T('「他叫什麼名字？」先把名字補上去', '"What was his name?" Fill that in first', '「お名前は？」。まず、その欄を埋める'), { add: { trust: 5 } }),
      pick('line', 'd.pigs', T('畫一張表：誰、哪一天、做過什麼、碰過誰', 'Draw up a table: who, which day, what they did, whom they touched', '表を作る。誰が、いつ、何をして、誰に触れたか'), { add: { proof: 1 } }),
      pick('mask', 'd.pigs', T('先發口罩，發到自己也沒有了', 'Hand out masks until you have none left yourself', 'まずマスクを配る。自分の分がなくなるまで')),
    ], { mood: 'elegy', show: ['x.map'], at: RAJBARI }),
    'd.pigs': deduce('single', T('化驗結果：立百病毒。課本只有一章，1998 到 1999 年的馬來西亞，病人大多在養豬場。可是這兩個村子，沒有一位病人碰過豬。該怎麼想？', 'The laboratory says Nipah virus. The textbook has one chapter on it: Malaysia, 1998 to 1999, where most patients lived or worked on pig farms. Yet in these two villages not one patient has been near a pig. What do you make of it?', '検査の結果はニパウイルス。教科書には一章だけ、1998〜1999年のマレーシアの話が載っています。患者のほとんどは養豚場の人でした。ところがこの二つの村では、豚に触れた患者が一人もいません。どう考えますか。'), [
      ['hide', '他們一定是不好意思說，再問一次豬', 'They must be too embarrassed to say so. Ask about pigs again', '言いにくいだけに違いない。豚のことをもう一度聞く'],
      ['other', '病毒一樣，路可以不一樣。把這裡的人做過的事，從頭問起', 'The same virus can take a different road. Start again with what people here actually do', 'ウイルスは同じでも、道は違うかもしれない。ここの人が何をしたのか、最初から聞く'],
      ['lab', '檢驗一定弄錯了', 'The laboratory must have made a mistake', '検査が間違っているに違いない'],
    ], 'other', T(
      '馬來西亞的路是：狐蝠、豬、人。那是一條路，不是唯一的路。\n\n這裡的病人沒碰過豬，可是頭頂上一樣有狐蝠。課本寫的是上一次。你手上的，是這一次。',
      'In Malaysia the road ran from flying foxes to pigs to people. That was one road. It was never the only one.\n\nNo patient here had been near a pig, but flying foxes pass overhead all the same. The textbook describes last time. What you have is this time.',
      'マレーシアでの道は、オオコウモリから豚、豚から人でした。それは一つの道であって、唯一の道ではありません。\n\nここの患者は豚に触れていませんが、頭の上には同じようにオオコウモリがいます。教科書に書いてあるのは「前回」。あなたの手にあるのは「今回」です。'), 'n.trees'),
    'n.trees': scene(T(
      '每位病人配三位沒生病的人，一題一題問。\n\n「爬樹嗎？」男孩子全都笑了。這個季節，哪有人不爬樹？摘果子，看誰爬得高。有個七歲的當場爬給你看，你在下面伸著兩隻手，冷汗直流。\n\n結果出來：病人比較常爬樹，也比較常碰過別的病人。這兩項差很多。\n\n表格最底下還有一行。病人也比較常喝一種冬天的樹汁，只是差得不夠多，說不準。有人順口講：「蝙蝠也愛喝那個。有的人會在罐子上蓋塊布。」\n\n車子在按喇叭了。',
      `Three healthy people for every patient, and the same questions for all of them.\n\n"Do you climb trees?" All the boys laugh. Who does not, at this time of year? For fruit, and to see who gets highest. A seven-year-old shows you on the spot, while you stand underneath with both arms out, in a cold sweat.\n\nThe answers come in. Patients had climbed trees more often, and more often been near somebody else who was ill. Both differences are large.\n\nAt the very bottom of the table is one more line. Patients were also likelier to have drunk a kind of winter tree sap, but the difference is too small to be sure of. Somebody mentions in passing: "The bats like it too. Some people put a cloth over the pot."\n\nThe jeep is sounding its horn.`,
      '患者一人につき、病気でない人を三人。同じことを、一問ずつ尋ねます。\n\n「木登りはする？」。男の子たちがいっせいに笑いました。この季節、しない子がいるものか。果物を取り、誰がいちばん高く登れるかを競う。七歳の子がその場で登ってみせ、あなたは下で両手を広げたまま、冷や汗をかきました。\n\n結果が出ました。患者のほうが木登りをした人が多く、ほかの病人に触れた人も多い。どちらも大きな差です。\n\n表のいちばん下に、もう一行あります。冬に採れる木の樹液を飲んだ人も、患者のほうがやや多い。ただ、確かとは言えない差です。誰かが何気なく言いました。「コウモリもあれが好きでね。壺に布をかける人もいるよ」\n\nジープがクラクションを鳴らしています。'),
    [
      pick('tree', 'n.faridpur', T('結論寫：「爬樹。」報告一行就好', 'Write the conclusion: CLIMBING TREES. One line will do', '結論は「木登り」。報告書は一行で足りる'), { add: { proof: -1 } }),
      pick('keep', 'n.faridpur', T('爬樹、病人、樹汁、蓋布，四件事都寫下來。最後兩件後面打個問號', 'Write down all four: trees, patients, sap, the cloth. Put a question mark after the last two', '木登り、病人、樹液、布。四つとも書く。あとの二つには疑問符をつける'), { add: { proof: 2 } }),
      pick('cloth', 'n.faridpur', T('叫車子等一下，去找那個蓋布的人', 'Make the jeep wait, and go and find the person with the cloth', 'ジープを待たせて、布をかけるという人を探しに行く'), { add: { proof: 1, trust: 5 } }),
    ], { mood: 'hope', show: ['x.rajbari'], at: RAJBARI }),
    /* ---------- Act II: those who came to visit ---------- */
    'n.faridpur': scene(T(
      '4 月，隔壁的法里德普爾縣。「兩個星期」已經快滿三個月了。\n\n病房裡，照顧病人的不是護理師，是家人。媽媽把兒子的頭抱在腿上，用湯匙餵水。他咳，她擦，用自己的衣角。晚上她就睡在他旁邊，同一張床。\n\n你想起去年的台灣。隔著玻璃，家屬一整排，誰也進不去。你那時候負責跟他們說不行。\n\n同事小聲問：「要請她離開嗎？」媽媽抬頭看你。',
      `April, in Faridpur, the next district. The "two weeks" are nearly three months old.\n\nIn the ward it is not the nurses who look after the patients. It is the families. A mother holds her son's head in her lap and gives him water with a spoon. He coughs, and she wipes his mouth with a corner of her own clothes. At night she sleeps beside him, in the same bed.\n\nYou think of Taiwan last year: a row of relatives behind the glass, and nobody allowed in. It was your job to tell them no.\n\n"Shall we ask her to leave?" a colleague says softly. The mother looks up at you.`,
      '4月、隣のファリドプル県。「二週間」は、そろそろ三か月になります。\n\n病室で世話をしているのは看護師ではなく、家族です。母親が息子の頭を膝にのせ、匙で水を飲ませています。咳き込むと、自分の服の端で口もとを拭いてやる。夜は隣で、同じ寝台で眠ります。\n\n去年の台湾を思い出しました。ガラスの向こうに並ぶ家族。誰も中に入れない。「だめです」と言うのが、あなたの仕事でした。\n\n同僚がささやきます。「出てもらいますか」。母親が顔を上げ、あなたを見ました。'),
    [
      pick('out', 'd.curve', T('「家屬全部離開，不准再碰病人。」', '"All relatives out. Nobody is to touch the patients."', '「ご家族は全員外へ。患者さんに触れてはいけません」'), { add: { trust: -10 } }),
      pick('soap', 'd.curve', T('蹲下來，遞給她口罩和肥皂：「您繼續照顧他。我教您怎麼保護自己。」', 'Crouch down and hand her a mask and some soap. "Go on looking after him. Let me show you how to protect yourself."', 'しゃがんで、マスクと石けんを渡す。「そのまま、そばにいてあげてください。ご自分を守る方法をお教えします」'), { add: { trust: 10 } }),
      pick('pass', 'd.curve', T('移開眼睛，先去抄病歷', 'Look away, and go to copy out the records', '目をそらし、先にカルテを写しに行く')),
    ], { mood: 'tension', at: FARIDPUR }),
    'd.curve': deduce('single', T('把三十六位病人的發病日排成一張圖。看它的形狀，最像哪一種情形？', 'Set out the days on which the thirty-six patients fell ill. From its shape, what does this look like?', '三十六人の発病日を一枚の図に並べました。形から見て、どれにいちばん近いでしょうか。'), [
      ['meal', '大家在同一天吃了同一樣東西', 'Everybody ate the same thing on the same day', '全員が同じ日に同じものを口にした'],
      ['waves', '一個傳幾個，隔一兩個星期，再傳下一批', 'One person passes it to a few, and a week or two later they pass it on again', '一人から数人へ、一、二週間おいて、また次の人たちへ'],
      ['chance', '只是剛好，沒有關係', 'Coincidence. They are not connected', 'たまたま重なっただけで、関係はない'],
    ], 'waves', T(
      '一起吃壞肚子的圖，像一座山。這張圖像樓梯：停一下，又上去一階，每一階之間差不多隔著一段潛伏期。\n\n三十六個人裡，有三十三個在發病前，近距離接觸過另一位病人。在馬來西亞，人傳人不是主要的路。在這裡，它是。',
      'A shared meal gone wrong draws a hill. This one is more like a staircase: a pause, then a step up, with about one incubation period between steps.\n\nThirty-three of the thirty-six had been in close contact with another patient before they fell ill. In Malaysia, person to person was not the main road. Here it is.',
      '同じ食べ物で当たったときの図は、山の形になります。これは階段です。少し止まり、また一段上がる。段と段の間は、およそ潜伏期間一つ分。\n\n三十六人のうち三十三人が、発病の前に別の患者と身近に接していました。マレーシアでは、人から人へは主な道ではありませんでした。ここでは、それが道でした。'), 'n.chain', { show: ['x.curveF'] }),
    'n.chain': scene(T(
      '你們一戶一戶走，把名字連成線。\n\n病人甲，由媽媽、兒子、阿姨、鄰居照顧。四個人都病了。阿姨的兄弟從半小時車程外的村子趕來照顧她，回家以後也病了。\n\n他是地方上受敬重的宗教領袖。消息傳開，來探望的人排到院子外面，握他的手，靠近他的臉聽他說話。\n\n三十六位病人，有二十二位，在發病前接觸過他。\n\n有個年輕人在門邊問你：「外面的人說，是他害了大家。你們也要這樣寫嗎？」他的眼睛是紅的。',
      `You go from house to house and join the names with lines.\n\nPatient A was nursed by a mother, a son, an aunt and a neighbour. All four fell ill. The aunt's brother came from a village half an hour away to look after her. He went home, and he fell ill too.\n\nHe was a religious leader, respected in the district. When word got out, visitors stood in line beyond the yard. They held his hand. They bent close to his face to hear what he said.\n\nOf the thirty-six patients, twenty-two had been in contact with him before they fell ill.\n\nA young man by the door asks you: "People outside say he did this to everyone. Is that what you are going to write?" His eyes are red.`,
      '一軒ずつ歩き、名前と名前を線で結んでいきます。\n\n患者Aの世話をしたのは、母、息子、おば、近所の人。四人とも発病しました。おばの兄弟が、車で三十分ほど離れた村から看病に駆けつけ、家に戻ってから、彼も倒れます。\n\n地域で敬われている宗教指導者でした。知らせが広まると、見舞いの列は庭の外まで続きました。皆が手を握り、声を聞こうと顔を寄せます。\n\n三十六人の患者のうち二十二人が、発病前に彼と接していました。\n\n戸口で、若い男性が尋ねます。「外では、あの人がみんなを病気にしたと言っています。あなたたちも、そう書くんですか」。目が赤くなっていました。'),
    [
      pick('loved', 'n.bed', T('「我會寫：很多人敬愛他，所以很多人來看他。病毒走的是那條路，不是他的錯。」', '"I shall write that many people loved him, and so many people came. The virus took that road. He is not to blame."', '「こう書きます。多くの人に慕われていたから、多くの人が来た。ウイルスはその道を通ったのであって、あの人のせいではない、と」'), { add: { trust: 10, proof: 1 } }),
      pick('spread', 'n.bed', T('「數字就是數字。他是超級傳播者。」', '"The figures are the figures. He was a superspreader."', '「数字は数字です。あの人はスーパースプレッダーでした」'), { add: { trust: -10, proof: 1 } }),
      pick('quiet', 'n.bed', T('把筆蓋上，陪他站一會兒', 'Put the cap on your pen and stand with him for a while', 'ペンにふたをして、しばらく一緒に立っている'), { add: { trust: 5 } }),
    ], { mood: 'elegy', show: ['x.chain'], at: FARIDPUR }),
    'n.bed': scene(T(
      '有一個人接不上任何一條線。\n\n他到醫院看太太和女兒，十天後病倒，走了。大家以為是太太傳給他的。可是檢驗回來，太太和女兒都是陰性。\n\n「那就不是醫院。」有人準備把他的名字移到「來源不明」。\n\n你看著病房。白天一床躺一個人，晚上呢？他家很遠，住外面又要錢。',
      `One man does not fit on any line.\n\nHe went to the hospital to visit his wife and daughter. Ten days later he fell ill, and he died. Everyone took it that his wife had passed it on. But the results come back, and wife and daughter are both negative.\n\n"Then it was not the hospital." Somebody is about to move his name to SOURCE UNKNOWN.\n\nYou look at the ward. By day there is one person to a bed. And by night? His home is a long way off, and lodgings cost money.`,
      'どの線にもつながらない人が、一人います。\n\n妻と娘の見舞いに病院へ来て、十日後に倒れ、亡くなりました。妻からうつったのだと、皆が思っていました。ところが検査の結果、妻も娘も陰性だったのです。\n\n「じゃあ、病院じゃないな」。誰かが彼の名前を「感染源不明」に移そうとしています。\n\n病室を見渡します。昼は、一つの寝台に一人。では、夜は？　家は遠く、宿にはお金がかかります。'),
    [
      pick('night', 'd.define', T('「那天晚上，他睡在哪裡？」', '"Where did he sleep that night?"', '「その晩、どこで寝たんですか」'), { add: { proof: 2 } }),
      pick('unknown', 'd.define', T('「先放『來源不明』，下一個。」', '"Put him under SOURCE UNKNOWN. Next."', '「『感染源不明』にしておこう。次」'), { add: { proof: -1 } }),
      pick('retest', 'd.define', T('「請太太和女兒再驗一次。」', '"Test the wife and daughter once more."', '「奥さんと娘さんを、もう一度検査しましょう」')),
    ], { mood: 'tension', at: FARIDPUR }),
    'd.define': deduce('multi', T('後來有人問出來：那一晚，他和一位朋友同睡一張床，而朋友是確診病人。線接上了。可是還有人來不及採檢就過世，要不要算進來？「可能病例」該看哪些條件？（可複選）', 'In the end somebody asks. That night he had shared a bed with a friend, and the friend was a confirmed patient. The line joins up. But others died before anyone could take a sample. Do they count? Which of these belong in a definition of a probable case? (Choose all that apply)', 'やがて分かりました。その晩、彼は友人と同じ寝台で眠っていたのです。友人は、感染が確認された患者でした。線がつながりました。けれど、検体を採る前に亡くなった人もいます。数に入れるべきでしょうか。「可能性の高い症例」の条件はどれですか。（複数選択）'), [
      ['place', '和確診病人住在同一個村子', 'Lived in the same village as a confirmed patient', '確定患者と同じ村に住んでいた'],
      ['brain', '發燒，而且意識改變', 'Fever, with a change in consciousness', '発熱があり、意識に変化があった'],
      ['blood', '一定要有陽性的血清', 'Must have a positive blood test', '血清検査が陽性でなければならない'],
      ['leader', '見過那位宗教領袖', 'Had met the religious leader', 'あの宗教指導者に会っていた'],
    ], ['place', 'brain'], T(
      '要求一定有血清，等於說：走得太快的人不算。有九位，就是在採檢以前過世的。\n\n把「見過他」寫進定義也不行。那樣找到的人當然都見過他，你就永遠不知道他是不是關鍵。\n\n最後是三十六例：二十三位確診，十三位可能病例。二十七位過世。',
      'Insist on a blood test, and you are saying that those who died too quickly do not count. Nine of them died before anyone could take a sample.\n\nNor can "had met him" go into the definition. Everyone you found would then have met him, and you would never learn whether he mattered.\n\nIn the end there are thirty-six: twenty-three confirmed and thirteen probable. Twenty-seven have died.',
      '血清を必須にすれば、「早く亡くなりすぎた人は数えない」と言うのと同じです。九人は、検体を採る前に亡くなっていました。\n\n「彼に会っていた」を入れるのもいけません。見つかる人は当然みな会っていて、彼が本当に鍵だったのかは永遠に分からなくなります。\n\n最終的に三十六例。確定が二十三人、可能性の高い症例が十三人。二十七人が亡くなりました。'), 'n.swab'),
    'n.swab': scene(T(
      '5 月初。疫情停了。你們回到醫院，拿著棉棒，擦牆、擦床架、擦水果、擦樹、擦樹下的蝙蝠糞便。四百六十八根。\n\n「我讀了那麼多年醫學，」同事舉著棉棒說，「現在在幫一棵樹採檢。」\n\n陽性十一根。全部來自同一張床，和床邊那面牆。那位病人 4 月 6 日住在這裡，已經過了五個星期。牆上的污漬還在。院方說，沒有人清過。\n\n記者在門口等：「所以，病毒在牆上活了五個星期？」',
      `Early May. The outbreak is over. You go back to the hospital with swabs and wipe the walls, the bed frames, the fruit, the trees and the bat droppings underneath them. Four hundred and sixty-eight swabs.\n\n"All those years of medical school," says a colleague, holding one up, "and here I am taking a specimen from a tree."\n\nEleven are positive. All of them come from one bed and the wall beside it. That patient was here on 6 April, five weeks ago. The stains are still there. Nobody has cleaned it, the hospital says.\n\nA reporter is waiting at the door. "So the virus lived on the wall for five weeks?"`,
      '5月の初め。流行は止まりました。病院に戻り、綿棒で壁を、寝台の枠を、果物を、木を、木の下のコウモリの糞を拭いて回ります。四百六十八本。\n\n「あんなに何年も医学を勉強して」と同僚が綿棒を掲げます。「今、木の検体を採ってる」\n\n陽性は十一本。すべて、一つの寝台とその横の壁からでした。その患者がここにいたのは4月6日。もう五週間たっています。壁の汚れは残ったまま。誰も掃除していないと、病院は言います。\n\n入り口で記者が待っていました。「つまり、ウイルスは壁で五週間も生きていたんですね？」'),
    [
      pick('rna', 'n.soap', T('「驗到的是病毒的遺傳物質，不一定還活著。但是牆要洗，今天就洗。」', '"What we found is its genetic material. That does not mean it was alive. But the wall needs washing, and it will be washed today."', '「見つかったのは遺伝物質で、生きていたとは限りません。でも壁は洗います。今日、洗います」'), { add: { proof: 1, trust: 5 } }),
      pick('alive', 'n.soap', T('「對，醫院是病毒的溫床。」', '"Yes. The hospital is a breeding ground."', '「はい、病院はウイルスの温床です」'), { add: { proof: -1, trust: -5 } }),
      pick('nothing', 'n.soap', T('「只是牆而已，沒有意義。」', '"It is only a wall. It means nothing."', '「ただの壁です。意味はありません」'), { add: { proof: -1 } }),
    ], { mood: 'tension', show: ['x.swab'], at: FARIDPUR }),
    'n.soap': scene(T(
      '最後一件事，是回村子裡說清楚：怎麼照顧生病的人，自己才不會病。\n\n問卷裡有一行字，你看了很久。見過那位領袖，但是保持一點距離、事後洗了手的人，比較少生病。\n\n院子裡坐滿了人。有人說病是看不見的東西帶來的，有人去找了治病的師傅。一位奶奶先開口：「你是不是要叫我們，不要管自己的孩子？」',
      `One thing is left: to go back to the village and explain how to nurse somebody without falling ill yourself.\n\nThere is one line in the questionnaire that you have looked at for a long time. Of those who met the leader, the ones who kept a little distance and washed their hands afterwards fell ill less often.\n\nThe yard is full. Some say the illness was brought by something unseen, and some have been to a healer. An old woman speaks first. "Have you come to tell us to leave our own children alone?"`,
      '最後の仕事は、村に戻って伝えること。病気の人をどう看病すれば、自分はかからずにすむのか。\n\n調査票に、長いこと眺めていた一行があります。あの指導者に会っていても、少し距離を置き、あとで手を洗った人は、発病が少なかったのです。\n\n庭は人でいっぱいです。目に見えないものが病を運んできたと言う人、癒やし手を訪ねた人もいます。おばあさんが、真っ先に口を開きました。「自分の子をほうっておけと、言いに来たのかい」'),
    [
      pick('how', 'n.tangail', T('「不是。請繼續照顧。餵完、擦完，用肥皂洗手。杯子分開，睡覺時頭離遠一點。」', '"No. Go on looking after them. When you have fed them and wiped them, wash your hands with soap. Use separate cups. When you sleep, keep your heads apart."', '「いいえ。どうか看病を続けてください。食べさせたあと、拭いたあとは石けんで手を洗う。コップは別に。寝るときは、頭を少し離して」'), { add: { trust: 10, proof: 1 } }),
      pick('dont', 'n.tangail', T('「對，病人一律不要碰，也不要相信那些師傅。」', '"Yes. Do not touch anybody who is ill. And stop believing those healers."', '「そうです。病人には一切触らないこと。癒やし手も信じないでください」'), { add: { trust: -10 } }),
      pick('paper', 'n.tangail', T('發一張單子，上面什麼都寫了，然後趕下一個村', 'Hand out a leaflet with everything on it and hurry on to the next village', '何でも書いてある紙を配り、次の村へ急ぐ')),
    ], { mood: 'calm', at: FARIDPUR }),
    /* ---------- Act III: twelve patients, three samples ---------- */
    'n.tangail': scene(T(
      '2005 年 1 月。你媽在電話裡問，兩個星期到底是幾個星期。\n\n坦蓋爾縣。一個星期裡，八個本來好好的人過世了。\n\n衛生人員在附近找出一百二十四個發燒的人，符合條件的十二位。十一位走了，從不舒服到最後，一半的人不超過五天。\n\n血清，三份。\n\n「三份，」檢驗室的人把冷藏盒打開又關上，好像多看一次會多一管，「其中一份還是陰性。這樣要怎麼查？」',
      `January 2005. On the telephone your mother asks exactly how many weeks there are in two weeks.\n\nTangail District. Within one week eight people who had been perfectly well have died.\n\nHealth workers find 124 people in the area with fever. Twelve meet the definition. Eleven have died, half of them within five days of first feeling ill.\n\nSamples of blood: three.\n\n"Three." Somebody from the laboratory opens the cool box and shuts it again, as if another look might produce another tube. "And one of those is negative. How are we supposed to investigate that?"`,
      '2005年1月。電話の向こうで母が尋ねます。二週間って、結局何週間なの。\n\nタンガイル県。一週間のうちに、元気だった八人が亡くなりました。\n\n保健員がこのあたりで見つけた発熱者は百二十四人。条件に合うのは十二人。十一人が亡くなり、その半数は、具合が悪くなってから五日以内でした。\n\n血清は、三人分。\n\n「三本だけ」。検査室の人が保冷箱を開け、また閉じます。もう一度見れば増えるとでもいうように。「しかも一本は陰性。これでどう調べろっていうんです」'),
    [
      pick('two', 'd.sera', T('「那就只查有陽性的那兩位。」', '"Then we look into the two who are positive."', '「では、陽性の二人だけを調べましょう」'), { add: { proof: -1 } }),
      pick('twelve', 'd.sera', T('「十二位都查。走得快，不代表沒來過。」', '"All twelve. They died quickly, but they were here."', '「十二人、全員です。早く亡くなっても、いなかったことにはなりません」'), { add: { proof: 1, trust: 5 } }),
      pick('others', 'd.sera', T('「另外那些只發燒的人，也抽幾位來驗，當作比較。」', '"Let us also test some of those who had only a fever, for comparison."', '「熱だけだった人たちも、比べるために何人か検査しましょう」'), { add: { proof: 1 } }),
    ], { mood: 'crisis', show: ['x.sera'], at: TANGAIL }),
    'd.sera': deduce('single', T('看血清表：那份陰性，是一位二十五歲的病人，發病沒兩天就抽的血。該怎麼解讀？', 'Look at the table of samples. The negative one is from a patient of twenty-five, and the blood was taken only two days into the illness. How do you read that?', '血清の表を見てください。陰性の一本は二十五歳の患者のもので、発病からわずか二日で採った血です。どう読みますか。'), [
      ['clear', '不是立百，把名字劃掉', 'It was not Nipah. Cross the name out', 'ニパではない。名前を消す'],
      ['early', '抽得太早，身體可能還沒來得及做出抗體', 'Taken too early. The body may not have had time to make antibodies', '採るのが早すぎた。体がまだ抗体を作れていなかったのかもしれない'],
      ['swap', '檢體一定是拿錯了', 'The tubes must have been mixed up', '検体を取り違えたに違いない'],
    ], 'early', T(
      '抗體像遲到的證人。太早問，它還沒到。\n\n另外兩份，一份隔了兩個多星期才採，一份隔了八天，都是陽性。陰性，只表示「那個時候沒有」，不表示「從來沒有」。\n\n另外二十位只有發燒的居民，全部陰性。時間、地點、症狀、季節，都對得上。你們決定往下查。',
      'Antibodies are witnesses who arrive late. Ask too soon and they are not there yet.\n\nThe other two samples were taken more than two weeks, and eight days, into the illness, and both are positive. Negative means "not at that moment". It does not mean "never".\n\nTwenty residents who had only a fever were all negative. The time, the place, the symptoms and the season fit. You decide to go on.',
      '抗体は、遅れてくる証人です。早く聞きすぎると、まだ着いていません。\n\nほかの二本は、発病から二週間あまりと八日後に採ったもので、どちらも陽性でした。陰性とは「その時点ではなかった」ということ。「一度もなかった」ではありません。\n\n熱だけだった二十人の住民は、全員陰性。時期、場所、症状、季節、どれも合います。調査を続けることにしました。'), 'd.shape'),
    'd.shape': deduce('single', T('把坦蓋爾的發病日也排出來，和法里德普爾那張放在一起看。差在哪裡？', 'Set out the onset days in Tangail as well, and lay the chart beside the one from Faridpur. What is different?', 'タンガイルの発病日も並べて、ファリドプルの図の隣に置いてみましょう。どこが違いますか。'), [
      ['same', '一樣，都是探病傳開的', 'Nothing. Both spread among visitors', '同じ。どちらも見舞いで広がった'],
      ['source', '大多擠在十天裡，像是同一個來源，不像一個傳一個', 'Most fall within ten days. It looks like one source, not one person after another', 'ほとんどが十日間に集中している。人から人へではなく、同じ一つの源のように見える'],
      ['small', '人數太少，什麼都看不出來', 'The numbers are too small to show anything', '人数が少なすぎて、何も分からない'],
    ], 'source', T(
      '同一種病毒，相隔九個月，形狀完全不同。法里德普爾是樓梯，這裡是一座小山丘。\n\n你在兩張圖中間寫了一句話：「不要拿上一次的答案，來回答這一次。」\n\n寫完才發現，這句話你去年 1 月就該貼在額頭上。',
      `The same virus, nine months later, and quite another shape. Faridpur was a staircase. This is a small hill.\n\nBetween the two charts you write one sentence: "Do not answer this outbreak with the last one."\n\nThen it strikes you that you should have stuck that on your own forehead last January.`,
      '同じウイルスが、九か月後には、まったく違う形を見せました。ファリドプルは階段。ここは小さな丘です。\n\n二枚の図の間に、一文を書き込みました。「前回の答えで、今回に答えるな」\n\n書いてから気づきます。これは去年の1月に、自分のおでこに貼っておくべき言葉でした。'), 'n.oldform', { show: ['x.curveT'] }),
    'n.oldform': scene(T(
      '桌上有兩疊紙。\n\n左邊是舊問卷，很完整：牛、豬、爬樹、碰過病人。影印好了，明天一早就能出發。\n\n右邊是白紙。一位人類學家坐在旁邊，慢慢喝茶：「這裡的人冬天早上都在做什麼，你知道嗎？」\n\n你說知道，起床。\n\n「然後呢？」',
      `Two piles of paper lie on the table.\n\nOn the left is the old questionnaire, and it is thorough: cattle, pigs, climbing trees, contact with patients. The copies are ready. You could set out at dawn.\n\nOn the right the paper is blank. Beside it sits an anthropologist, drinking tea without hurry. "What do people here do on a winter's morning? Do you know?"\n\nYou say you do. They get up.\n\n"And then?"`,
      '机の上に、紙の束が二つあります。\n\n左は、前からの調査票。よくできています。牛、豚、木登り、病人との接触。コピーも済んで、明日の朝いちばんに出られます。\n\n右は、白紙。隣で人類学者が、ゆっくりお茶を飲んでいます。「ここの人たちが冬の朝に何をしているか、知っていますか」\n\n知っています、とあなたは答えました。起きます。\n\n「それから？」'),
    [
      pick('old', 'e.form', T('「沒時間了，用舊的。」', '"There is no time. We use the old one."', '「時間がありません。前のを使います」')),
      pick('listen', 'n.cup', T('把舊問卷收起來：「然後呢？我不知道。我們去聽。」', 'Put the old forms away. "And then? I do not know. Let us go and listen."', '古い調査票をしまう。「それから……分かりません。聞きに行きましょう」'), { add: { trust: 5, proof: 1 } }),
      pick('both', 'n.cup', T('「先去聽，聽完再把舊問卷改掉。」', '"First we listen. Then we rewrite the old form."', '「まず話を聞いて、それから前の調査票を書き直しましょう」'), { add: { proof: 2 } }),
    ], { mood: 'tension', at: TANGAIL }),
    'n.cup': scene(T(
      '清晨五點半，霧很大，冷得像合歡山的停車場。\n\n主人家招手要你坐。這家剛辦完喪事，可是客人來了，不能沒有東西。他從鋁桶裡舀了一杯，雙手遞過來，有一點濁，冒著涼氣。\n\n「早上才有，」翻譯說，「要趁新鮮。」\n\n聞起來很甜。你是台灣人，第一個念頭是：全糖，少冰。\n\n所有的人都看著你。人類學家也看著你，眼神很難形容。',
      `Half past five in the morning. Thick fog, and as cold as a mountain car park.\n\nThe head of the house waves you to a seat. This family has just held a funeral, but a guest has come, and a guest must be given something. He dips a glass into an aluminium vessel and holds it out to you with both hands. It is a little cloudy, and the cold comes off it.\n\n"Only in the early morning," says the interpreter. "It has to be fresh."\n\nIt smells sweet. You come from Taiwan, the land of bubble tea, and your first thought is: full sugar, light ice.\n\nEveryone is watching you. So is the anthropologist, with an expression that is hard to describe.`,
      '朝の五時半。霧が濃く、高い山の駐車場のような寒さです。\n\n家の主人が、座れと手招きします。お葬式を終えたばかりの家。それでも、客が来て何も出さないわけにはいきません。アルミの桶から一杯すくい、両手で差し出してくれました。少し濁っていて、ひんやりした空気が立ちのぼります。\n\n「早朝だけのものです」と通訳。「新鮮なうちに、と」\n\n甘い香りがします。台湾の人間として、最初に浮かんだのはドリンクスタンドの注文でした。砂糖は全量、氷は少なめ。\n\n皆が見ています。人類学者も見ています。何とも言えない表情で。'),
    [
      pick('drink', 'd.proxy', T('雙手接過來，喝完', 'Take it in both hands and drink it all', '両手で受け取り、飲み干す'), { add: { trust: 10 }, set: { cup: 1 } }),
      pick('ask', 'd.proxy', T('雙手捧著，先問：「這是從哪裡來的？可以讓我看它怎麼做的嗎？」', 'Hold it in both hands, and ask first: "Where does this come from? Would you show me how it is made?"', '両手で包むように持ち、まず尋ねる。「これは、どこから来るんですか。どうやって作るのか、見せてもらえませんか」'), { add: { trust: 5, proof: 2 } }),
      pick('pour', 'd.proxy', T('趁沒有人注意，倒在椅子後面', 'When nobody is looking, pour it away behind your chair', '誰も見ていないすきに、椅子の後ろに捨てる'), { add: { trust: -10 } }),
    ], { mood: 'calm', show: ['x.sap'], at: TANGAIL }),
    'd.proxy': deduce('multi', T('新問卷寫好了，多了一題：「喝過早上的生椰棗汁嗎？」可是十二位病人走了十一位。一個十二歲的孩子吃過什麼，該去問誰？（可複選）', 'The new questionnaire is ready, with one question more: "Did you drink raw date palm sap?" But eleven of the twelve patients have died. Whom do you ask what a child of twelve ate and drank? (Choose all that apply)', '新しい調査票ができました。一問増えています。「ナツメヤシの生の樹液を飲みましたか」。けれど、十二人のうち十一人は亡くなっています。十二歳の子が何を口にしたか、誰に聞けばいいでしょうか。（複数選択）'), [
      ['mother', '同住的媽媽', 'The mother, who lived in the same house', '一緒に暮らしていた母親'],
      ['friend', '每天一起玩的朋友', 'The friend who played with the child every day', '毎日一緒に遊んでいた友だち'],
      ['chief', '村長，因為他最會講話', 'The village headman, because he speaks so well', '村長。話がいちばん上手だから'],
      ['guess', '不用問，照常理填就好', 'Nobody. Fill in whatever seems likely', '誰にも聞かず、ありそうな答えを書く'],
    ], ['mother', 'friend'], T(
      '孩子在外面吃了什麼，媽媽不一定知道，玩伴一定知道。你小時候也是這樣。\n\n所以要替病人找代答的人，而且得是親眼看過他過日子的。有一位病人，怎麼找都找不到這樣的人，只好不列入比較。\n\n十一位。剩下的，要靠身邊的人記得。',
      'A mother does not always know what her child had to eat outside the house. The playmate always does. You were a child once yourself.\n\nSo for each patient you look for people to answer, and they must have seen with their own eyes how that patient lived. For one patient no such person can be found, and that one has to be left out of the comparison.\n\nEleven, then. The rest depends on what those around them remember.',
      '子どもが外で何を食べたか、母親が知っているとは限りません。遊び仲間は必ず知っています。あなたの子どものころも、そうでした。\n\nだから患者の代わりに答えてくれる人を探します。その暮らしを、自分の目で見ていた人に限ります。一人だけ、どうしてもそういう人が見つからず、比較から外すほかありませんでした。\n\n十一人。あとは、そばにいた人たちの記憶が頼りです。'), 'd.control'),
    'd.control': deduce('single', T('接著要找沒生病的人來比。找誰最好？', 'Next you need people who did not fall ill. Who would be best?', '次に、病気にならなかった人を探して比べます。誰がいちばんよいでしょうか。'), [
      ['city', '達卡的大學生，很好找', 'University students in Dhaka. They are easy to find', 'ダッカの大学生。集めやすい'],
      ['next', '從病人家走出去，最近的那一戶，年紀最接近的那個人', "Walk out of the patient's door to the nearest house, and ask the person closest in age", '患者の家を出て、いちばん近い家の、いちばん年の近い人'],
      ['healthy', '村裡最健壯的年輕人', 'The strongest young people in the village', '村でいちばん丈夫な若者たち'],
    ], 'next', T(
      '同樣的霧，同樣的樹，同樣的蝙蝠從屋頂飛過。環境都一樣，剩下不一樣的，才看得見。\n\n你們一戶一戶走，每戶只收一位，每位病人找三位。訪員不知道你在懷疑什麼，這是故意的。\n\n第三十三位受訪者是個小妹妹。她反問你：「你們那裡的人，早上喝什麼？」你說豆漿。她很同情你。',
      `The same fog, the same trees, the same bats over the roof. When the surroundings are equal, whatever differs can be seen.\n\nYou walk from door to door, one person from each house, three for every patient. The interviewers do not know what you suspect. That is deliberate.\n\nThe thirty-third is a little girl, who has a question of her own. "What do people drink in the morning where you live?" Soya milk, you say. She is very sorry for you.`,
      '同じ霧、同じ木、屋根の上を飛ぶ同じコウモリ。まわりがそろっていれば、残った違いが見えてきます。\n\n一軒ずつ歩き、一軒から一人だけ、患者一人につき三人。聞き取りをする人には、あなたが何を疑っているかを教えていません。わざとです。\n\n三十三人目は、小さな女の子でした。逆に聞かれます。「あなたの国の人は、朝、何を飲むの？」。豆乳、と答えると、とても気の毒そうな顔をされました。'), 'd.odds'),
    'd.odds': deduce('single', T('問卷全部回來了。喝過生椰棗汁的，病人十一位裡有七位，鄰居三十三位裡有六位。勝算比大約是多少？（喝過的人數 ÷ 沒喝的人數，兩邊相除）', 'The questionnaires are all in. Seven of the eleven patients had drunk raw sap, and six of the thirty-three neighbours. What is the odds ratio, roughly? (Drank divided by did not drink, one side over the other)', '調査票がそろいました。生の樹液を飲んだ人は、患者十一人のうち七人、近所の三十三人のうち六人。オッズ比は、およそいくつでしょうか。（飲んだ人数÷飲まなかった人数を、両側で割る）'), [
      ['o1', '約 1.2', 'About 1.2', '約1.2'],
      ['o3', '約 3.5', 'About 3.5', '約3.5'],
      ['o8', '約 7.9', 'About 7.9', '約7.9'],
    ], 'o8', T(
      '七比四，對六比二十七。大約 7.9。所有問題裡，只有這一項的差別大到不像運氣。\n\n考慮到有三位病人住在同一家，再算一次，還有 5.6。\n\n也有四位病人，問卷上寫著沒喝過。數字不會把每件事都說完。但是它指了一個方向：往上，往樹上。',
      'Seven to four, against six to twenty-seven: about 7.9. Of all the questions, this is the only one with a difference too large to look like luck.\n\nThree of the patients lived in one household. Allow for that, and it is still 5.6.\n\nFor four patients the form says they had not drunk it. Figures never tell you everything. But these do point somewhere: up, into the tree.',
      '七対四と、六対二十七。およそ7.9です。すべての質問のうち、偶然とは思えないほどの差が出たのは、これだけでした。\n\n患者のうち三人が同じ家に住んでいたことを考えに入れて計算し直しても、5.6。\n\n四人の患者については、調査票に「飲んでいない」とあります。数字がすべてを語ることはありません。けれど、一つの方向を指しています。上へ。木の上へ。'), 'n.table', { show: ['x.study'] }),
    'n.table': scene(T(
      '問卷攤在煤油燈下，飛蛾一直撞燈罩。\n\n碰過豬的，病人零，鄰居零。爬樹的，兩邊差不多。去年那個答案，這一次不管用。\n\n你拿筆的手停了一下。一年前，那張表的最底下，也有「樹汁」這一行。\n\n人類學家遞給你一杯熱茶，滾過的。你看著「喝過」那一欄，十三個名字。',
      `The questionnaires lie open under an oil lamp. Moths keep striking the glass.\n\nContact with pigs: patients none, neighbours none. Climbing trees: much the same on both sides. Last year's answer is no use this time.\n\nYour pen stops. A year ago that line about sap stood at the very bottom of another table.\n\nThe anthropologist hands you a glass of hot tea. It has been boiled. You look at the column headed DRANK. Thirteen names.`,
      '石油ランプの下に、調査票を広げます。蛾が何度もガラスにぶつかっています。\n\n豚に触れた人。患者ゼロ、近所の人ゼロ。木に登った人、どちらもほぼ同じ。去年の答えは、今回は役に立ちません。\n\nペンを持つ手が止まりました。一年前、あの表のいちばん下にも、「樹液」の行があったのです。\n\n人類学者が、熱いお茶を一杯渡してくれました。しっかり沸かしたお茶です。「飲んだ」の欄を見つめます。名前は、十三。'),
    [
      pick('count', 'n.days', T('想起那天清晨，自己喝的那一杯。開始數日子', 'Remember the glass you drank that morning, and begin to count the days', 'あの朝、自分が飲んだ一杯を思い出す。日を数え始める'), { requires: [eq('cup', 1)] }),
      pick('go', 'n.yard', T('喝完茶，去找採椰棗汁的人', 'Finish the tea and go to find the man who collects the sap', 'お茶を飲み終え、樹液を採る人を訪ねる'), { requires: [eq('cup', 0)] }),
    ], { mood: 'hope', at: TANGAIL }),
    'n.days': scene(T(
      '三天到十四天，你自己在單子上寫過的。\n\n你早晚量體溫，記在問卷背面。三十六度四。三十六度六。第六天頭痛，你在床上躺到天亮，聽外面的蝙蝠，想著要怎麼跟你媽說。結果只是沒睡好。\n\n第十四天，三十六度五。\n\n人類學家說：「大多數的杯子都沒事。所以才沒有人相信，會有一杯有事。」\n\n你忽然懂了。你是疫調人員，你看過那本登記簿，可是那天早上，你還是喝了。',
      `Three to fourteen days. You have written that on leaflets yourself.\n\nYou take your temperature morning and evening and note it on the back of a questionnaire. 36.4. 36.6. On the sixth day your head aches, and you lie awake till dawn listening to the bats and wondering how to tell your mother. It was only lack of sleep.\n\nThe fourteenth day: 36.5.\n\n"Most glasses do no harm," says the anthropologist. "That is why nobody believes in the one that does."\n\nAll at once you understand. You are an investigator. You had seen that register. And still, that morning, you drank it.`,
      '三日から十四日。自分で説明の紙に書いた数字です。\n\n朝晩の体温を、調査票の裏に書きつけます。36度4分。36度6分。六日目に頭痛がして、夜明けまで横になったまま、外のコウモリの声を聞いていました。母に何と言おうかと考えながら。ただの寝不足でした。\n\n十四日目、36度5分。\n\n「ほとんどの杯は、何ともないんです」と人類学者が言います。「だから、何かある一杯のことを、誰も信じない」\n\nふいに分かりました。あなたは調査員で、あの台帳も見ていた。それでもあの朝、飲んだのです。'),
    go('n.yard', T('去找採椰棗汁的人', 'Go to find the man who collects the sap', '樹液を採る人を訪ねる'), { set: { cup: 0 } }), { mood: 'tension', at: TANGAIL }),
    'n.yard': scene(T(
      '採椰棗汁的人家，院子掃得很乾淨。陶罐洗好了，倒扣在牆邊，一排。\n\n他的兒子，是十二位裡的一位。\n\n問卷上，這一家寫的是「沒喝過」。可是人類學家之前來坐了一個下午，聽到的不是這樣。\n\n男主人站在門口看你。這一年，你在這幾個縣說過的話、做過的事，跑得比你的吉普車快。他已經聽說過你了。',
      `The collector's yard has been swept clean. The clay pots have been washed and stand upside down along the wall, in a row.\n\nHis son was one of the twelve.\n\nOn the questionnaire this family's answer is "did not drink". But the anthropologist sat here for a whole afternoon and heard something else.\n\nThe man stands in the doorway and looks at you. What you have said and done in these districts over the past year travels faster than your jeep. He has heard of you already.`,
      '樹液を採る人の家。庭はきれいに掃かれ、洗った素焼きの壺が、壁ぎわに伏せて並んでいます。\n\n息子さんは、十二人のうちの一人でした。\n\n調査票では、この家の答えは「飲んでいない」。けれど人類学者がここで午後いっぱい座っていたとき、聞いた話は違いました。\n\n主人が戸口に立ち、あなたを見ています。この一年、あなたがこの土地で言ったこと、したことは、ジープよりも速く伝わります。彼はもう、あなたのことを聞いていました。'),
    [
      pick('sit', 'n.gift', T('他搬了一張凳子出來，放在你旁邊', 'He brings out a stool and sets it down beside you', '主人が腰掛けを一つ運んできて、隣に置いた'), { requires: [gte('trust', 70)], add: { proof: 1 } }),
      pick('door', 'n.shut', T('他說：「該說的，都寫在紙上了。」', 'He says: "Everything there is to say is on your paper."', '主人は言う。「言うことは、全部その紙に書いてある」'), { requires: [lt('trust', 70)] }),
    ], { mood: 'elegy', at: TANGAIL }),
    'n.gift': scene(T(
      '他坐下來，很久才開口。\n\n「他每天早上第一個醒。在樹下等我，還沒倒進桶子，就先喝一杯。」\n\n他說，這個冬天，晚上聽得到蝙蝠在樹上。罐子外面有糞便，裡面有時候也有。以前也有過，濾一濾就好了，大家都這樣。\n\n「那幾天的特別甜。我送了一些去親戚家。」\n\n那一家病了三個人，走了兩個。\n\n他看著牆邊的陶罐。「你們是來告訴我，是我，對不對？」',
      `He sits down, and it is a long time before he speaks.\n\n"He was always the first one awake. He waited for me under the tree, and had a glass before I had even poured it into the vessel."\n\nThis winter, he says, you could hear bats in the tree at night. There were droppings on the pots, and sometimes inside them. It had happened before. You strain it, and that is that. Everybody does.\n\n"It was very sweet those days. I sent some to our relatives."\n\nIn that house three fell ill, and two of them died.\n\nHe looks at the pots along the wall. "You have come to tell me that it was me. Is that not so?"`,
      '彼は腰を下ろし、長いこと黙っていました。\n\n「毎朝、いちばんに起きるのはあの子でした。木の下で待っていて、桶に移す前に、まず一杯飲むんです」\n\nこの冬は、夜になると木の上でコウモリの音がしたそうです。壺の外には糞があり、中にも時々。前からあることで、こせばいい。皆そうしている、と。\n\n「あのころのは、とりわけ甘くてね。親戚の家にも届けました」\n\nその家では三人が病気になり、二人が亡くなりました。\n\n壁ぎわの壺を見つめています。「私のせいだと、言いに来たんでしょう」'),
    [
      pick('notyou', 'd.map', T('「您送的是一年裡最好的東西。這件事，沒有人知道。您現在告訴我們，以後就有人知道了。」', '"You gave them the best thing of the whole year. Nobody knew. Because you have told us, people will know."', '「あなたが贈ったのは、一年でいちばんいいものです。誰も知らなかったんです。今話してくださったから、これからは知る人ができます」'), { add: { trust: 10, keep: 1 } }),
      pick('silent', 'd.map', T('把問卷翻過去，蓋在膝蓋上，陪他坐到太陽下山', 'Turn the questionnaire face down on your knee and sit with him until the sun goes down', '調査票を膝の上に伏せ、日が沈むまで一緒に座っている'), { add: { trust: 5, keep: 1 } }),
      pick('fact', 'd.map', T('「從證據來看，是的。」', '"On the evidence, yes."', '「証拠から見れば、そうです」'), { add: { trust: -15 } }),
    ], { mood: 'elegy', at: TANGAIL }),
    'n.shut': scene(T(
      '門關上了，很輕，很有禮貌。\n\n你在外面站了一會兒。你想起病房裡抬頭看你的那位媽媽，還有院子裡那位奶奶。這種事，原來真的會傳到下一個縣。\n\n過了好幾天，你們才從另一頭拼出來：有一戶人家，三個人病了。疫情前幾天，有親戚送來一罐剛採的椰棗汁。送的人，就是剛才那一家的父親。\n\n他沒有說。大家都以為是他的問題。你知道，那扇門，有一半是你關的。',
      `The door closes, very softly and very politely.\n\nYou stand outside for a while. You think of the mother who looked up at you in the ward, and of the old woman in the yard. So that kind of thing really does reach the next district.\n\nIt takes several more days to piece it together from the other end. In one household three people fell ill. A few days before the outbreak a relative had sent them fresh sap. He was the father of the family you have just left.\n\nHe had not told you. Everyone takes that to be his fault. You know that half of that door was closed by you.`,
      '戸が閉まりました。とても静かに、とても丁寧に。\n\nしばらく外に立っていました。病室で顔を上げた、あの母親。庭にいた、あのおばあさん。こういうことは、本当に隣の県まで届くのです。\n\n何日もかけて、ようやく反対側から話がつながりました。ある家で、三人が病気になった。流行の数日前、親戚が採れたての樹液を届けてくれたという。届けたのは、さっきの家の父親でした。\n\n彼は話してくれませんでした。皆は、彼のせいだと思っています。あの戸の半分を閉めたのは自分だと、あなたは知っています。'),
    go('d.map', T('把兩戶人家連起來', 'Join the two houses with a line', '二軒の家を線で結ぶ')), { mood: 'elegy', at: TANGAIL }),
    'd.map': deduce('single', T('喝過的十三個人裡，十一個人知道來源，其中十個都說是同一個村子。受訪的人沒有一個採過樹汁，也沒有人直接從罐子喝。這說明什麼？', 'Of the thirteen who drank it, eleven know where it came from, and ten of those name one and the same village. Nobody in the study had collected sap, and nobody had drunk straight from the pot. What does that tell you?', '飲んだ十三人のうち、十一人が出どころを知っていて、そのうち十人が同じ一つの村の名を挙げました。調べた人の中に、樹液を採った人も、壺からじかに飲んだ人もいません。何が分かりますか。'), [
      ['climb', '問題在爬樹採汁的時候碰到蝙蝠', 'The danger lies in meeting a bat while up the tree', '木に登って採るとき、コウモリに触れるのが危険'],
      ['cup', '問題就在喝下去的樹汁，它已經倒進桶子、賣到各家了', 'The danger is in the sap itself, which has been poured together and sold from house to house', '危険なのは飲んだ樹液そのもの。桶に集められ、家々に売られたあとだった'],
      ['village', '那個村子的人體質比較弱', 'The people of that village are weaker', 'その村の人は体が弱い'],
    ], 'cup', T(
      '不用爬樹，不用碰到蝙蝠，只要在早上買一杯。\n\n採汁的人把好幾棵樹的汁倒進同一個桶子。一棵樹出了事，一整桶都一樣。\n\n去年的男孩在樹上，今年連家裡的老人也病了。路換了一條，起點卻很像同一個：夜裡，有人比你先到。',
      'You need not climb a tree. You need never go near a bat. You only have to buy a glass in the morning.\n\nThe collector pours the sap of many trees into one vessel. If something is wrong with one tree, it is wrong with the whole vessel.\n\nLast year it was boys in the branches. This year even old people at home fell ill. The road is different, but it seems to start in the same place: in the night, somebody gets there before you.',
      '木に登らなくても、コウモリに触れなくてもいい。朝、一杯買うだけで足りるのです。\n\n採る人は、何本もの木の樹液を一つの桶に集めます。一本に何かあれば、桶ごと同じになります。\n\n去年は木の上の少年たち。今年は、家にいたお年寄りまで。道は違っても、始まりは同じ場所のようです。夜のうちに、誰かが先に来ているのです。'), 'n.nosample'),
    'n.nosample': scene(T(
      '還有一個洞，補不起來。\n\n等你們查到椰棗汁的時候，已經沒有新的病人，那幾天的汁也早就喝完、賣完、發酵完了。沒有一滴可以送驗。\n\n會議上有人問：「樹汁裡沒有驗到病毒，你要怎麼說是樹汁？」\n\n另一個人說：「不如直接禁掉，罐子全部打破，最快。」\n\n窗外有人在叫賣，聲音拖得很長，很好聽。這個季節，還沒有結束。',
      `There is one hole you cannot mend.\n\nBy the time you got to the sap there were no new patients, and the sap of those days had long since been drunk, sold or left to ferment. There is not one drop to send to the laboratory.\n\n"You have not found any virus in the sap," somebody says at the meeting. "How can you say it was the sap?"\n\n"Simply ban it," says somebody else. "Break all the pots. That would be quickest."\n\nOutside a seller is calling, a long, drawn-out, lovely sound. The season is not over yet.`,
      '埋められない穴が、一つ残っています。\n\n樹液にたどり着いたときには、新しい患者はもう出ておらず、あのころの樹液は飲まれ、売られ、発酵しきったあとでした。検査に送れるものは、一滴もありません。\n\n会議で誰かが言います。「樹液からウイルスは出ていない。なのに、なぜ樹液だと言えるんです」\n\n別の誰かが言います。「いっそ禁止にして、壺を全部割ればいい。それがいちばん早い」\n\n窓の外で、物売りの声がします。長く伸びる、いい声です。この季節は、まだ終わっていません。'),
    [
      pick('tell', 'n.gachhi', T('「現在就說：這個冬天先別生喝，煮過的可以。沒有驗到病毒，這一點也要照實說。」', '"We say it now: do not drink it raw this winter. Boiled is all right. And we say plainly that we have not found the virus in it."', '「今すぐ伝えましょう。この冬は生で飲まないで、煮れば大丈夫、と。ウイルスが見つかっていないことも、正直に」'), { add: { proof: 1, trust: 5 } }),
      pick('ban', 'n.gachhi', T('「禁掉，把罐子收走。」', '"Ban it, and take the pots away."', '「禁止して、壺を回収しましょう」'), { add: { trust: -15, keep: -1 } }),
      pick('wait', 'e.wait', T('「等驗到病毒再說。」', '"We wait until the virus has been found in it."', '「ウイルスが見つかるまで、待ちましょう」')),
    ], { mood: 'crisis', at: DHAKA }),
    /* ---------- Act IV: the people who climb ---------- */
    'n.gachhi': scene(T(
      '兩年過去。安靜了一個冬天，病人又出現了。椰棗汁還是有人生喝，大概永遠都會有人生喝。\n\n2007 年 2 月，你又來了。這次要問的不是病人，是爬樹的人，六個村子，二十七位。\n\n「蝙蝠？」一位老師傅哼了一聲，「我討厭牠們，比你討厭得早。牠們偷喝，還在裡面大便。害我賣不到好價錢。」\n\n你忽然想到：這幾年，你們一直在想怎麼說服他們。從來沒有人問過，他們自己有沒有辦法。',
      `Two years go by. After one quiet winter there are patients again. People still drink the sap raw, and probably somebody always will.\n\nIn February 2007 you are back. This time it is not the patients you want to ask. It is the people who climb: twenty-seven of them, in six villages.\n\n"Bats?" An old hand snorts. "I hated them long before you did. They steal the sap and then they foul it. It ruins my price."\n\nIt strikes you that all this time you have been thinking about how to persuade these men. Nobody has ever asked whether they had an answer of their own.`,
      '二年が過ぎました。静かな冬が一度あって、また患者が現れました。樹液を生で飲む人は今もいて、たぶんこれからも、ずっといるのでしょう。\n\n2007年2月、あなたはまたやって来ました。今度話を聞くのは患者ではなく、木に登る人たち。六つの村の、二十七人です。\n\n「コウモリ？」。年配の職人が鼻を鳴らしました。「あんたよりずっと前から嫌いだよ。盗み飲みしたうえに、中に糞をする。おかげで値が下がる」\n\nふと気づきます。ずっと、どう説得するかばかり考えていました。自分たちなりの方法はないのかと尋ねた人は、一人もいませんでした。'),
    [
      pick('show', 'n.bana', T('「那您都怎麼對付牠們？」他看了你一會兒，說：「你跟我來。」', '"So what do you do about them?" He considers you for a moment. "Come with me."', '「それで、どうやって追い払うんですか」。職人はしばらくこちらを見て、言った。「ついて来な」'), { requires: [gte('trust', 70)], add: { keep: 1 } }),
      pick('polite', 'n.camera', T('「那您都怎麼對付牠們？」他聳聳肩：「沒怎麼辦。」話就到這裡', '"So what do you do about them?" He shrugs. "Nothing much." And that is all you get', '「それで、どうやって追い払うんですか」。職人は肩をすくめた。「別に」。話はそこで終わった'), { requires: [lt('trust', 70)] }),
      pick('teach', 'n.camera', T('拿出掛圖，從病毒的構造開始講', 'Unroll your wall chart and begin with the structure of the virus', '掛け図を広げ、ウイルスの構造から説明を始める'), { add: { trust: -5 } }),
    ], { mood: 'calm', at: VILLAGE }),
    'n.bana': scene(T(
      '他帶你繞到屋後，從柴堆裡抽出一片竹編的東西，破了一角，像一件很小的裙子。\n\n「我爸編的。圍在樹上，蝙蝠就進不來。」\n\n「那為什麼不用了？」\n\n「編一個要好久，」他說，「編了，汁也沒有賣比較貴。」他把它遞給你，「你們不是有錢？你們來算算看，值不值得。」\n\n你在台灣的辦公室寫過四十頁的介入計畫。沒有一頁，比這塊破竹子清楚。',
      `He takes you round behind the house and pulls something out of the woodpile. It is woven from bamboo, with one corner broken, and it looks like a very small skirt.\n\n"My father made it. You tie it round the tree, and the bats cannot get in."\n\n"Why did you stop?"\n\n"It takes a long time to weave one," he says. "And with it on, nobody pays me more for the sap." He hands it to you. "You people have money, do you not? You work out whether it is worth it."\n\nIn your office in Taiwan you once wrote a forty-page plan for an intervention. Not one of those pages was as clear as this broken piece of bamboo.`,
      '家の裏に回り、薪の山から何かを引き抜きました。竹で編んだもので、隅が一つ破れています。とても小さなスカートのようです。\n\n「親父が編んだんだ。木に巻くと、コウモリが入れない」\n\n「なぜ、やめてしまったんですか」\n\n「一つ編むのに、えらく時間がかかる」と彼は言います。「編んだところで、樹液が高く売れるわけじゃない」。そして、それを渡してくれました。「あんたたち、金はあるんだろ。割に合うかどうか、計算してみてくれ」\n\n台湾の事務所で、四十ページの介入計画を書いたことがあります。この破れた竹より分かりやすいページは、一枚もありませんでした。'),
    go('n.camera', T('抱著那塊竹子，坐上吉普車', 'Climb into the jeep with the bamboo in your arms', '竹を抱えて、ジープに乗る')), { mood: 'hope', at: VILLAGE }),
    'n.camera': scene(T(
      '要擋住蝙蝠，得先知道牠們在哪裡下口。\n\n大家都說：罐子。蝙蝠從罐子裡喝。\n\n可是人一走近，牠們就飛了，很難看清楚。所以你們把紅外線攝影機綁到樹上，不出聲，從傍晚五點，拍到早上六點。\n\n「去年 SARS，我在病房裝監視器，」你一邊綁一邊說，早就不是去年了，「今年，在樹上裝。」\n\n樹的主人在下面喊：「要不要順便拍一下，是誰偷我的雞？」',
      `To keep the bats off you first have to know where they drink.\n\nThe pot, everybody says. They drink from the pot.\n\nBut when a person comes near they fly away, and it is hard to be sure. So you tie infrared cameras to the trees, without a sound, from five in the evening until six in the morning.\n\n"Last year, with SARS, I was putting cameras in hospital wards," you say as you tie the knots, although it has not been last year for a long time. "This year, in a tree."\n\n"While you are up there," the owner calls from below, "could you find out who is stealing my chickens?"`,
      'コウモリを防ぐには、どこから飲んでいるのかを知らなければなりません。\n\n壺だ、と皆が言います。壺から飲んでいる、と。\n\nけれど、人が近づくと飛んでいってしまい、はっきりとは見えません。そこで、赤外線カメラを木にくくりつけました。音も立てず、夕方の五時から朝の六時まで。\n\n「去年はSARSで、病室にカメラをつけていたんです」と、結びながら言います。もうとっくに「去年」ではないのですが。「今年は、木の上です」\n\n木の持ち主が下から叫びました。「ついでに、うちの鶏を盗むやつも撮ってくれないか」'),
    [
      pick('pot', 'd.lick', T('鏡頭對準罐子就好', 'Aim the camera at the pot', 'レンズは壺に合わせる')),
      pick('all', 'd.lick', T('從樹頂的切面一路拍到罐子，全部入鏡', 'Get everything in the picture, from the cut at the top down to the pot', '木の切り口から壺まで、全部を画面に収める'), { add: { proof: 2 } }),
      pick('chicken', 'd.lick', T('樹拍完整，角落再留一點給雞舍', 'The whole tree, with the hen house in the corner', '木を全部、隅に鶏小屋も少しだけ'), { add: { proof: 1, trust: 5 } }),
    ], { mood: 'hope', at: VILLAGE }),
    'd.lick': deduce('single', T('把紅外線畫面從傍晚放到天亮，看看蝙蝠都停在哪裡。防護最該擋住什麼地方？', 'Run the infrared film from dusk to dawn, and see where the bats settle. What must the barrier cover above all?', '赤外線の映像を夕方から明け方まで流し、コウモリがどこに来るかを見てください。何よりもふさがなければならないのは、どこでしょうか。'), [
      ['lid', '罐口，加個蓋子就好', 'The mouth of the pot. A lid will do', '壺の口。ふたをすれば足りる'],
      ['cut', '樹幹上削開的那一面，一路包到罐口', 'The shaved face of the trunk, and everything from there down to the pot', '幹を削った面。そこから壺の口まで、すべて'],
      ['leaf', '整棵樹的葉子', 'All the leaves of the tree', '木の葉、全部'],
    ], 'cut', T(
      '二十個夜晚，有十四夜拍到蝙蝠。造訪一百三十二次，九十一次停在削開的樹面上，四次碰到流下來的汁。管子和罐子，零次。\n\n大家說的沒有錯，蝙蝠真的在喝。只是這幾夜拍到的，不是罐子那裡。\n\n如果只做蓋子，就會做出一個很完美、什麼也擋不住的蓋子。',
      'On fourteen nights out of twenty the cameras saw bats. There were 132 visits. Ninety-one were to the shaved face of the trunk, and four to the stream of sap running down. To the tap and the pot: none.\n\nPeople were right that the bats were drinking. But on these nights it was not from the pot.\n\nHad you made only a lid, it would have been a perfect lid, and it would have kept nothing out.',
      '二十夜のうち十四夜、コウモリが写っていました。訪れたのは百三十二回。うち九十一回は幹の削った面に、四回は流れ落ちる樹液に。管と壺には、ゼロ回。\n\nコウモリが飲んでいる、という話は正しかったのです。ただ、この幾晩かに写っていたのは、壺ではありませんでした。\n\nふただけを作っていたら、完璧で、何一つ防げないふたができていたはずです。'), 'n.skirt', { show: ['x.night'] }),
    'n.skirt': scene(T(
      '2009 年初，第一次正式試驗。二十棵樹，每棵拍兩夜，一夜穿裙子，一夜不穿。\n\n沒有裙子的夜晚，百分之八十五有蝙蝠碰到汁。有裙子的，百分之三十五。\n\n有人嘆氣：「還是擋不住嘛。」\n\n你把畫面倒回去，一格一格看。一隻蝙蝠從竹片旁邊的縫，把頭伸進去，不慌不忙。樹有胖有瘦，切面有大有小，有的裙子就是不夠寬。\n\n你不得不承認，問題在哪裡，牠找得比你們快。',
      `Early 2009, the first proper trial. Twenty trees, filmed for two nights each: one night with a skirt, one without.\n\nWithout a skirt, bats reached the sap on 85 per cent of nights. With one, on 35 per cent.\n\n"So it does not work," somebody sighs.\n\nYou wind back and go through the pictures one by one. In no hurry at all, a bat puts its head in through the gap at the side. There are fat trees and thin trees, large cuts and small ones, and some of the skirts are simply not wide enough.\n\nYou have to admit that the bat found the fault before you did.`,
      '2009年の初め、初めての本格的な試験。二十本の木を二晩ずつ撮ります。一晩はスカートあり、一晩はなし。\n\nスカートのない夜は、八十五パーセントでコウモリが樹液に触れました。ある夜は、三十五パーセント。\n\n「やっぱり防げないか」と誰かがため息をつきます。\n\n映像を巻き戻し、一こまずつ見ました。一匹が竹の脇のすき間から、あわてず騒がず頭を入れています。木には太いのも細いのもあり、切り口も大小さまざま。幅の足りないスカートがあったのです。\n\n認めるほかありません。欠陥を見つけるのは、向こうのほうが早かったのです。'),
    [
      pick('sizes', 'd.trial', T('請師傅們來看影片，一起改：小、中、大，三種尺寸', 'Ask the collectors to watch the film, and change it together: small, medium and large', '職人たちに映像を見てもらい、一緒に直す。小、中、大の三つの大きさに'), { add: { keep: 1, proof: 1, trust: 5 } }),
      pick('order', 'd.trial', T('自己畫好新圖，發下去照做', 'Draw a new design yourself and send it out to be followed', '自分で新しい図面を描き、そのとおり作るよう配る'), { add: { proof: 1 } }),
      pick('quit', 'd.trial', T('報告寫「效果有限」，換別的題目。後來是同事接手改好的', 'Report that the effect is limited, and move on. It is a colleague who puts it right', '報告書に「効果は限定的」と書き、別の課題に移る。直したのは、引き継いだ同僚だった'), { add: { keep: -1, proof: -1 } }),
    ], { mood: 'tension', at: VILLAGE }),
    'd.trial': deduce('single', T('隔年再試：六十棵樹不穿，五十棵被蝙蝠碰到；竹子、田菁、塑膠布做的裙子各十五件，全部零次；黃麻稈十五件，有縫，被碰到一次。最誠實的結論是？', 'The next season you try again. Of sixty trees without a skirt, bats reached the sap on fifty. Skirts of bamboo, of dhoincha stalks and of plastic sheet, fifteen each: none. Fifteen of jute stalks, which left a gap: one. What is the most honest conclusion?', '次の冬、もう一度試しました。スカートのない六十本のうち、五十本でコウモリが樹液に触れました。竹、セスバニアの茎、ビニールのスカート、各十五本はすべてゼロ。黄麻の茎の十五本は、すき間から一度だけ。最も正直な結論はどれですか。'), [
      ['saved', '裙子已經證明可以救命', 'The skirts are proved to save lives', 'スカートが命を救うと証明された'],
      ['access', '裙子擋得住蝙蝠碰到汁。能不能減少病人，還沒有量過', 'The skirts keep bats off the sap. Whether fewer people fall ill has not been measured', 'スカートはコウモリを樹液から遠ざける。患者が減るかどうかは、まだ測っていない'],
      ['jute', '黃麻失敗一次，所以整個方法不行', 'Jute failed once, so the whole idea is no good', '黄麻が一度失敗したので、この方法はだめだ'],
    ], 'access', T(
      '量了什麼，就說什麼。你們量的是蝙蝠的舌頭，不是人的命。\n\n還有一件事，表格上也有：穿了裙子的樹，汁沒有變多，價錢也幾乎沒有變。好處是大家的，工夫是一個人的。\n\n那些師傅早就算過了。',
      'Say what you measured. You measured the reach of a bat, not human lives.\n\nThere is something else in the figures. Trees with a skirt gave no more sap, and it sold for hardly any more. The benefit belongs to everyone. The work falls to one man.\n\nThe collectors had done that sum long ago.',
      '測ったことだけを、言う。測ったのはコウモリの舌が届くかどうかで、人の命ではありません。\n\n数字には、もう一つ大事なことがありました。スカートをつけた木の樹液は、量も増えず、値段もほとんど変わりませんでした。得をするのは皆で、手間をかけるのは一人。\n\n職人たちは、とっくに計算を済ませていたのです。'), 'n.message', { show: ['x.trial'] }),
    'n.message': scene(T(
      '推廣的結果也回來了。花最多力氣的村子，十個師傅有八個至少用過一次。\n\n整個冬天從頭用到尾的，百分之十五。\n\n「他們就是不聽話。」新來的同事說。\n\n你想起台灣的海報，你自己也貼過很多：請勿、切勿、嚴禁。貼得很滿，大家走過去，買一杯飲料，再走回來。\n\n明年要印新的海報，只有一句話的位置。',
      `The results of the promotion come back too. In the villages where most effort was spent, eight collectors in ten had used a skirt at least once.\n\nFrom the first day of the season to the last: 15 per cent.\n\n"They simply do not listen," says a new colleague.\n\nYou think of the posters at home. You have put up plenty of them yourself. Do not. Never. Strictly forbidden. The walls were full of them, and people walked past, bought a drink and walked back.\n\nNext year there will be a new poster. It has room for one sentence.`,
      '普及活動の結果も届きました。いちばん力を入れた村では、職人の十人に八人が、少なくとも一度は使っていました。\n\n冬の初めから終わりまで使い続けた人は、十五パーセント。\n\n「言うことを聞かない人たちですね」と、新しく来た同僚が言います。\n\n台湾のポスターを思い出しました。自分でも、ずいぶん貼ったものです。ご遠慮ください、絶対に、厳禁。壁いっぱいのポスターの前を、人々は通り過ぎ、飲み物を買って、また戻ってきました。\n\n来年、新しいポスターを刷ります。載せられるのは、一文だけです。'),
    [
      pick('never', 'n.hualien', T('「絕對不要喝椰棗汁。」', '"Never drink date palm sap."', '「ナツメヤシの樹液は、絶対に飲まないこと」'), { add: { trust: -5 } }),
      pick('safe', 'n.hualien', T('「最好別生喝。要喝，就選圍了裙子的，或煮開的。」', '"Better not raw. If you must, choose sap from a skirted tree, or boil it."', '「生では飲まないのがいちばん。飲むなら、スカートを巻いた木のものか、煮たものを」'), { add: { keep: 1, trust: 5 } }),
      pick('theirs', 'n.hualien', T('請師傅自己想。他寫：「我的樹有穿裙子。」', 'Ask the collector to write it. He puts: "My tree wears a skirt."', '職人に考えてもらう。彼が書いたのは、「うちの木は、スカートをはいている」'), { add: { keep: 2 } }),
    ], { mood: 'calm', at: VILLAGE }),
    /* ---------- Coda ---------- */
    'n.hualien': scene(T(
      '2026 年 12 月，花蓮，疾管署東區管制中心。「兩個星期」是二十二年前的事了。你再過幾年退休，抽屜裡還有一小塊破掉的竹子。\n\n今年 4 月，立百病毒正式列為第五類法定傳染病。國內還沒有病例，人沒有，動物也沒有。\n\n電話響了。一位先生很急：「我家門口行道樹上有蝙蝠！很大隻！狐狸臉的！地上都是牠吐的果渣。我有看新聞，那個會死人。你們今天能不能來把樹砍掉？」\n\n那是台灣狐蝠。六年前，花蓮只剩大約五十隻。現在兩百多隻。\n\n「還有，」他壓低聲音，「我孫子說牠很可愛，想養。」',
      `December 2026, Hualien, the Eastern Regional Center of Taiwan CDC. The "two weeks" are twenty-two years behind you. You will retire before long, and in your drawer there is still a small piece of broken bamboo.\n\nIn April Nipah virus infection became a Category 5 notifiable disease in Taiwan. There has been no case here, in people or in animals.\n\nThe telephone rings. A man is in a great hurry. "There are bats in the tree outside my door! Huge ones! With faces like foxes! The pavement is covered in the fruit they spit out. I saw the news. That thing kills people. Can you come and cut the tree down today?"\n\nThey are Formosan flying foxes. Six years ago there were about fifty left in Hualien. Now there are more than two hundred.\n\n"And another thing." He lowers his voice. "My grandson says they are cute. He wants one."`,
      '2026年12月、花蓮。疾病管制署の東区管制センター。「二週間」は、もう二十二年前のことです。定年も近いあなたの引き出しには、小さな竹の切れ端が今も入っています。\n\n今年の4月、ニパウイルス感染症は台湾で第五類の法定伝染病になりました。国内では、人でも動物でも、まだ一例も出ていません。\n\n電話が鳴りました。男性がひどく慌てています。「うちの前の街路樹にコウモリがいる！　でかい！　キツネみたいな顔の！　道じゅう、吐き出した果物のかすだらけだ。ニュースで見たぞ、あれは人が死ぬんだろう。今日、木を切りに来てくれないか」\n\nタイワンオオコウモリです。六年前、花蓮には五十匹ほどしか残っていませんでした。今は二百匹を超えています。\n\n「それからね」と声をひそめます。「孫が、かわいいから飼いたいって言うんだ」'),
    [
      pick('explain', 'n.gate', T('「樹不用砍。果渣別用手摸，碰到了就用肥皂洗手。台灣送驗過的狐蝠檢體都是陰性，我們會繼續驗。養，真的不行。」', `"The tree can stay. Do not pick up the fruit with bare hands, and if you touch it, wash with soap. Every flying fox sample tested in Taiwan so far has been negative, and the testing goes on. As for a pet, really, no."`, '「木は切らなくて大丈夫です。果物のかすは素手で触らず、触ったら石けんで手を洗ってください。台湾でこれまで調べたオオコウモリの検体は全部陰性で、検査は続けています。飼うのは、本当にだめです」'), { add: { proof: 1, trust: 5 } }),
      pick('cut', 'n.gate', T('「好，我請人去砍，順便把蝙蝠趕走。」', '"Very well, I shall have it cut down, and the bats driven off."', '「分かりました。木を切って、コウモリも追い払いましょう」'), { add: { trust: -10, proof: -1, keep: -1 } }),
      pick('zero', 'n.gate', T('「放心，台灣的蝙蝠絕對沒有病毒。」', `"Do not worry. There is absolutely no virus in Taiwan's bats."`, '「ご安心ください。台湾のコウモリには、ウイルスは絶対にいません」'), { add: { proof: -2 } }),
    ], { mood: 'calm', show: ['x.echo'], at: HUALIEN }),
    'n.gate': scene(T(
      '掛上電話，同事抱了一個包裹進來，郵票貼得滿滿的，從孟加拉寄來。\n\n「海關拆過了，」同事說，「好香。」\n\n窗外天快黑了。行道樹的葉子動了一下，又動了一下。',
      `As you hang up, a colleague comes in with a parcel, covered all over in stamps. It is from Bangladesh.\n\n"Customs have opened it," says your colleague. "It has come a long way."\n\nOutside it is getting dark. The leaves of the tree by the road stir, and stir again.`,
      '電話を切ると、同僚が小包を抱えて入ってきました。切手がびっしり貼ってあります。バングラデシュからです。\n\n「税関が一度開けています」と同僚。「ずいぶん遠くから来ましたね」\n\n窓の外は暮れかけています。街路樹の葉が揺れ、もう一度、揺れました。'),
    [
      pick('cup', 'e.cup', OPEN, { requires: [gte('proof', 9), gte('trust', 80), gte('keep', 4)] }),
      pick('known', 'e.known', OPEN, { requires: [gte('proof', 9), gte('trust', 80), lt('keep', 4)] }),
      pick('far', 'e.far', OPEN, { requires: [gte('proof', 9), lt('trust', 80)] }),
      pick('soft', 'e.maybe', OPEN, { requires: [lt('proof', 9), gte('trust', 80)] }),
      pick('dim', 'e.far', OPEN, { requires: [lt('proof', 9), lt('trust', 80)] }),
    ], { mood: 'calm', at: HUALIEN }),
    /* ---------- Endings ---------- */
    'e.cup': ending('e.cup', 'triumphant', T('煮過的，放心', 'Boiled. Do Not Worry.', '煮てあるから、安心して'), T(
      '是一塊椰棗糖，深褐色，包得很仔細。椰棗汁熬上大半天，熬到剩這麼一塊。\n\n裡面有張照片：一排椰棗樹，每棵都圍著竹裙子，有一件還鑲了紅邊。一位老師傅站在最前面，旁邊的年輕人手上也拿著一件，編到一半。\n\n背面寫著：「煮過的，放心。」\n\n你們沒有趕走蝙蝠，也沒有收走那一杯。你們只是花了很多年，弄清楚夜裡是誰先到，然後請那個爬樹的人，把門關好。\n\n你掰了一小塊給同事。同事問：「這個，可以做微糖的嗎？」',
      `It is a block of date palm sugar, dark brown and carefully wrapped. You boil the sap for hours, and this is what is left.\n\nThere is a photograph with it: a row of date palms, every one in a bamboo skirt, and one of the skirts has a red hem. An old collector stands in front. The young man beside him is holding another, half woven.\n\nOn the back it says: "Boiled. Do not worry."\n\nYou did not drive away the bats, and you did not take away the cup. You only spent a good many years finding out who got there first in the night, and then you asked the man who climbs the tree to shut the door.\n\nYou break off a piece for your colleague, who asks: "Does it come in low sugar?"`,
      'ナツメヤシの砂糖でした。濃い茶色の塊が、丁寧に包んであります。樹液を何時間も煮つめて、残るのがこれだけ。\n\n写真が一枚入っていました。並んだナツメヤシの木が、どれも竹のスカートをはいています。一つには赤い縁取りまで。いちばん前に立つ年老いた職人。隣の若者の手にも、編みかけが一つ。\n\n裏に、こう書いてありました。「煮てあるから、安心して」\n\nコウモリを追い払ったのでも、あの一杯を取り上げたのでもありません。夜、誰が先に来ているのかを何年もかけて突き止め、それから、木に登る人に頼んだのです。戸を閉めておいてください、と。\n\nひとかけら割って同僚に渡すと、こう聞かれました。「これ、甘さ控えめはありますか」'), [fx('clusterDetectionDays', -4), fx('trust', 6)]),
    'e.known': ending('e.known', 'bittersweet', T('百分之十五', 'Fifteen Per Cent', '十五パーセント'), T(
      '是一塊椰棗糖，和一疊剪報。\n\n你們的證據很完整，大家也願意聽。論文被引用了很多次，還寫進課本。\n\n可是裙子是你們的裙子。計畫結束，車子開走，竹子就慢慢回到柴堆裡。剪報上，今年年初又有一位女士過世。她連著好些天，喝過好幾次生椰棗汁。\n\n你把那塊竹子從抽屜拿出來，翻到背面。有一行小字，你當年沒有注意，請同事找人翻譯。\n\n「編的人也要吃飯。」\n\n你看了很久，打開電腦，寫一封很長的信。這次，第一段是問句。',
      `It is a block of date palm sugar, with a bundle of newspaper cuttings.\n\nYour evidence was complete, and people were willing to listen. The paper has been cited many times, and it is in the textbooks now.\n\nBut the skirts were your skirts. The project ended, the jeep drove off, and little by little the bamboo went back to the woodpile. According to the cuttings a woman died early this year. She had drunk raw sap again and again over two weeks.\n\nYou take the piece of bamboo out of the drawer and turn it over. There is a line of small writing that you had never noticed. You ask a colleague to have it translated.\n\n"Whoever weaves must also eat."\n\nYou look at it for a long time. Then you switch on the computer and write a very long letter. This time it begins with a question.`,
      'ナツメヤシの砂糖と、新聞の切り抜きの束でした。\n\n証拠はそろい、人々も耳を傾けてくれました。論文は何度も引用され、教科書にも載っています。\n\nけれど、あのスカートは「あなたたちのスカート」でした。計画が終わり、ジープが去ると、竹は少しずつ薪の山に戻っていきます。切り抜きによれば、今年の初めにも女性が一人亡くなりました。二週間ほどの間に、何度も生の樹液を飲んでいたそうです。\n\n引き出しから竹の切れ端を取り出し、裏返しました。小さな文字が一行。あのころは気づかなかったものです。同僚に頼み、訳してもらいました。\n\n「編む者にも、飯が要る」\n\n長いこと見つめてから、パソコンを開き、とても長い手紙を書きました。今度は、問いかけから始まる手紙です。'), [fx('clusterDetectionDays', -3), fx('trust', 2)]),
    'e.far': ending('e.far', 'grim', T('沒有人告訴你', 'Nobody Told You', '誰も教えてくれなかった'), T(
      '是你自己的舊問卷。一整箱，當年留在村裡的，有人整理倉庫，寄還給你。\n\n你一張一張翻。「沒喝過。」「沒喝過。」「不知道。」\n\n有些紙的邊邊，有別人用孟加拉文補的小字。同事找人翻譯：\n\n「其實有喝。怕被罵。」\n\n「有喝。那個人講話很大聲。」\n\n「有喝。沒有人問我兒子叫什麼名字。」\n\n該做的表都做了，該算的也算了。有一些答案，從一開始就在那裡。只是沒有人告訴你。\n\n天黑了。窗外有翅膀的聲音。你拿起電話，回撥給那位先生：「不好意思，剛剛我講得太快了。您孫子叫什麼名字？」',
      `They are your own old questionnaires, a whole box of them, left behind in the village all those years ago. Somebody was clearing out a storeroom and has sent them back to you.\n\nYou go through them one by one. "Did not drink." "Did not drink." "Do not know."\n\nIn the margins of some there is small writing in Bengali, in another hand. Your colleague has it translated.\n\n"They did drink. Afraid of being scolded."\n\n"Did drink. That person talks very loudly."\n\n"Did drink. Nobody asked my son's name."\n\nYou filled in all the tables, and you did all the sums. Some of the answers had been lying there from the beginning. It was only that nobody told you.\n\nIt is dark now. There are wings outside the window. You pick up the telephone and ring the man back. "I am sorry. I was talking too fast just now. What is your grandson's name?"`,
      '自分の、昔の調査票でした。あのころ村に残してきたものが、一箱まるごと。倉庫を片づけた人が、送り返してくれたのです。\n\n一枚ずつめくります。「飲んでいない」「飲んでいない」「分からない」\n\n何枚かの余白に、別の人の手で、ベンガル語の小さな書き込みがありました。同僚が訳してもらってくれます。\n\n「本当は飲んだ。叱られるのが怖くて」\n\n「飲んだ。あの人は声が大きい」\n\n「飲んだ。息子の名前を、誰も聞いてくれなかった」\n\n表はすべて埋め、計算もしました。答えのいくつかは、最初からそこにあったのです。ただ、誰も教えてくれなかった。\n\n日が暮れて、窓の外で羽音がします。受話器を取り、さっきの男性にかけ直しました。「すみません、先ほどは早口になってしまって。お孫さんのお名前は、何とおっしゃるんですか」'), [fx('clusterDetectionDays', 1), fx('trust', -4)]),
    'e.maybe': ending('e.maybe', 'pyrrhic', T('大家都說是蝙蝠', 'Everyone Says It Was the Bats', 'みんな、コウモリのせいだと言う'), T(
      '是一塊椰棗糖，和一封很長的信。大家都還記得你，問你胖了沒有。\n\n信的後半段說：後來有人砍樹，說樹上有蝙蝠。有人在罐子上加了很漂亮的蓋子，蝙蝠照樣來。也有人說，反正當年沒有查清楚，就繼續喝。\n\n你知道哪裡少了。那幾個沒有問到底的問題，那幾句講得太滿的話。大家相信的是你這個人，不是你的證據。你離開以後，就只剩下「聽說」。\n\n「花要結果，很多要靠蝙蝠，」你在回信裡寫，「不要砍樹。蓋子不夠，要圍到切口。為什麼呢，我這次把圖也寄給你們。」\n\n你畫了一整晚。狐狸臉的部分，你畫得特別仔細。',
      `It is a block of date palm sugar with a very long letter. Everyone remembers you. They want to know whether you have put on weight.\n\nThe second half of the letter says that later on some people cut down trees because there were bats in them. Some put beautiful lids on their pots, and the bats came just the same. And some said that since nothing had really been settled at the time, they might as well go on drinking.\n\nYou know what was missing: the questions you did not follow to the end, and the things you said with too much certainty. People believed in you, not in your evidence. When you left, all that remained was hearsay.\n\n"Many flowers need the bats if they are to bear fruit," you write back. "Do not cut down the trees. A lid is not enough. You must cover the cut. Why? This time I am sending you the drawing."\n\nYou draw all evening. You take special care over the foxy face.`,
      'ナツメヤシの砂糖と、とても長い手紙でした。皆あなたを覚えていて、少しは太ったかと尋ねています。\n\n手紙の後半には、こうありました。その後、コウモリがいるからと木を切った人がいる。壺に立派なふたをつけた人もいるが、コウモリは相変わらず来る。どうせはっきりしなかったのだからと、飲み続けている人もいる。\n\n何が足りなかったのか、分かっています。最後まで追わなかった問い。言い切りすぎた言葉。皆が信じたのは、あなたという人であって、あなたの証拠ではなかった。去ったあとに残ったのは、「聞いた話」だけでした。\n\n「花が実を結ぶのに、コウモリの助けが要る木はたくさんあります」と返事を書きます。「木は切らないで。ふただけでは足りません。切り口まで覆ってください。なぜかというと。今度は、図も送ります」\n\n一晩かけて描きました。キツネ顔のところは、特に丁寧に。'), [fx('clusterDetectionDays', -1), fx('trust', 1)]),
    'e.form': ending('e.form', 'grim', T('一份很完整的問卷', 'A Very Thorough Questionnaire', 'とてもよくできた調査票'), T(
      '隔天一早出發，三天就做完了，效率很高。\n\n牛，沒有差別。豬，沒有人碰過。爬樹，沒有差別。碰過病人，也不是。\n\n結論寫：「未發現危險因子。」每一個字都是對的。\n\n最後一天收拾東西，有位老太太送你們到路口，說：「這麼冷還讓你們跑，也沒請你們喝一杯。」\n\n「喝什麼？」你隨口問。車子已經發動了，你沒聽清楚她的回答。\n\n那一題，不在問卷上。\n\n後來的冬天，電話又響了。另一個縣，另一群人。這次，你出發前把所有的影本都留在桌上，只帶了一本空白的筆記本。',
      `You set out early the next day and finish in three. It is most efficient.\n\nCattle: no difference. Pigs: nobody had been near one. Climbing trees: no difference. Contact with patients: not that either.\n\nThe conclusion reads: "No risk factor was identified." Every word of it is correct.\n\nOn the last day, as you pack up, an old woman walks with you as far as the road. "All this way in the cold," she says, "and we never even gave you a glass."\n\n"A glass of what?" you ask, for something to say. The engine is already running, and you do not catch the answer.\n\nThat question was not on the form.\n\nIn a later winter the telephone rings again. Another district, other people. This time you leave every photocopy on the desk and take only a notebook with nothing in it.`,
      '翌朝早く出発し、三日で終わりました。とても効率的です。\n\n牛、差はなし。豚、触れた人はいない。木登り、差はなし。病人との接触、これも違う。\n\n結論にはこう書きました。「危険因子は認められない」。一字一句、間違っていません。\n\n最後の日、荷物をまとめていると、おばあさんが道まで見送ってくれました。「こんなに寒いのに来てもらって、一杯もごちそうしなかったねえ」\n\n「一杯って、何をですか」と何気なく尋ねました。エンジンがもうかかっていて、答えは聞き取れませんでした。\n\nその質問は、調査票になかったのです。\n\nのちの冬、また電話が鳴りました。別の県の、別の人たちです。今度はコピーを全部机に置き、何も書いていない手帳を一冊だけ持って出ました。'), [fx('clusterDetectionDays', 4), fx('trust', -2)]),
    'e.wait': ending('e.wait', 'catastrophic', T('等驗到再說', 'Until It Is Found', '見つかるまでは'), T(
      '大家決定等。這很合理，沒有驗到，就不能亂講。\n\n可是要驗到，得先有人在對的晚上，接到對的那一罐。而那一罐，通常早上就喝完了。\n\n叫賣的聲音照樣從巷口傳來，拖得很長，很好聽。\n\n安靜了一陣子，又有人病了。後來的冬天也是。每一次，你們都趕到了；每一次，都晚了幾天；每一次，都沒有留下一滴。\n\n你後來才懂，那十一個人和三十三位鄰居，就是證據。他們已經說了，你們還在等別人來說。\n\n抽屜裡有一份沒發出去的草稿，只有一句話：「這個冬天，請先不要生喝。」',
      `Everybody decides to wait. It is quite reasonable. You cannot go about saying things that have not been found.\n\nBut to find it, somebody has to get hold of the right pot on the right night. And that pot has usually been drunk by morning.\n\nThe seller's call goes on coming from the end of the lane, as long and lovely as ever.\n\nFor a time it is quiet. Then people fall ill again, that winter and in winters after it. Each time you get there. Each time you are a few days late, and each time there is not one drop left.\n\nOnly much later do you see that those eleven people and their thirty-three neighbours were the evidence. They had already spoken. You were still waiting for somebody else to say it.\n\nIn your drawer is a draft that was never sent. It is one sentence long: "This winter, please do not drink it raw."`,
      '待つことに決まりました。もっともな判断です。見つかってもいないことを、言うわけにはいきません。\n\nけれど見つけるには、誰かが正しい夜に、正しい一壺を手に入れなければなりません。そしてその一壺は、たいてい朝のうちに飲み干されています。\n\n路地の向こうから、相変わらず物売りの声が聞こえます。長く伸びる、いい声です。\n\nしばらくは静かでした。やがてまた人が倒れ、そのあとの冬も同じでした。毎回駆けつけ、毎回数日遅れ、毎回、一滴も残っていませんでした。\n\nずっとあとになって分かりました。あの十一人と、三十三人の近所の人たちが、証拠だったのです。彼らはもう語っていたのに、あなたたちはまだ、ほかの誰かが言うのを待っていました。\n\n引き出しに、出さなかった下書きがあります。たった一文。「この冬は、どうか生で飲まないでください」'), [fx('clusterDetectionDays', 6), fx('trust', -5)]),
  },
  exhibits: {
    'x.map': map(T('三個縣，同一種病毒', 'Three districts, one virus', '三つの県、同じウイルス'), [23.85, 90.0], 75, [
      [23.73, 89.76, 'death', T('拉傑巴里', 'Rajbari', 'ラジバリ'), 12],
      [23.6, 89.84, 'death', T('法里德普爾', 'Faridpur', 'ファリドプル'), 36],
      [24.22, 90.05, 'death', T('坦蓋爾', 'Tangail', 'タンガイル'), 12],
      [23.78, 90.41, 'site', T('達卡', 'Dhaka', 'ダッカ')],
    ]),
    'x.rajbari': table(T('拉傑巴里：病人和沒生病的人', 'Rajbari: patients and people who were well', 'ラジバリ：患者と、病気でない人'),
      [T('做過什麼', 'Exposure', 'したこと'), T('病人（12 人）', 'Patients (12)', '患者（12人）'), T('對照（36 人）', 'Controls (36)', '対照（36人）'), T('勝算比', 'Odds ratio', 'オッズ比')],
      [[T('接觸過其他病人', 'Contact with another patient', 'ほかの患者との接触'), '67%', '9%', '21.4'],
        [T('爬樹', 'Climbed trees', '木登り'), '83%', '51%', '8.2'],
        [T('接觸豬', 'Contact with pigs', '豚との接触'), '0', '0', '-'],
        [T('喝或採椰棗汁', 'Drank or collected date palm sap', 'ナツメヤシの樹液を飲んだ、採った'), T('較多', 'More', 'やや多い'), T('較少', 'Fewer', 'やや少ない'), T('差異不顯著', 'Not significant', '有意差なし')]],
      T('12 人中 4 人有檢體並確診，其餘 8 人是可能病例。另外檢驗 300 位居民，沒有發現無症狀或輕症感染。', 'Four of the 12 had samples and were confirmed. The other eight are probable. Tests on 300 residents found no silent or mild infection.', '12人のうち検体があり確定したのは4人、ほかの8人は可能性の高い症例。住民300人の検査では、無症状や軽症の感染は見つからなかった。')),
    'x.curveF': epi(T('法里德普爾的發病日（示意，依報告的間隔重建）', 'Onset days in Faridpur (illustrative, rebuilt from reported intervals)', 'ファリドプルの発病日（例示、報告の間隔から再構成）'), 'day', '2004-02-19',
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 0, 2, 3, 3, 4, 2, 2, 2, 2, 1, 0, 0, 1, 1, 1, 0, 0, 0, 2, 0, 0, 0, 1],
      [[0, T('最早的病人', 'The first patient', '最初の患者')], [31, T('宗教領袖發病', 'The religious leader falls ill', '宗教指導者が発病')], [46, T('縣裡通報', 'The district reports it', '県が報告')], [58, T('最後一位', 'The last patient', '最後の患者')]]),
    'x.chain': links(T('探病的路', 'The road the visitors took', '見舞いの道'), [
      ['a', 'case', T('病人甲', 'Patient A', '患者A')],
      ['b', 'case', T('阿姨', 'The aunt', 'おば')], ['m', 'case', T('媽媽、兒子、鄰居', 'Mother, son, neighbour', '母、息子、近所の人')],
      ['f', 'case', T('宗教領袖', 'The religious leader', '宗教指導者')],
      ['h', 'case', T('家人：10 人中 8 人', 'Household: 8 of 10', '家族：10人中8人')], ['t', 'case', T('遠道來的兩位兄弟', 'Two brothers from far away', '遠くから来た兄弟二人')], ['g', 'case', T('一位信徒', 'A follower', '信徒の一人')],
      ['s', 'case', T('攙扶他的人', 'The man who held him up', '体を支えた人')], ['d', 'case', T('三輪車伕', 'The rickshaw driver', '三輪車の運転手')],
    ], [['a', 'b', T('照顧', 'Nursed', '看病')], ['a', 'm', T('照顧', 'Nursed', '看病')], ['b', 'f', T('照顧', 'Nursed', '看病')], ['f', 'h'], ['f', 't', T('探望 6 小時', 'A 6-hour visit', '6時間の見舞い')], ['f', 'g'], ['g', 's'], ['g', 'd', T('送醫', 'To hospital', '病院へ')]]),
    'x.swab': table(T('四百六十八根棉棒', 'Four hundred and sixty-eight swabs', '四百六十八本の綿棒'),
      [T('擦了哪裡', 'Where', '拭いた場所'), T('件數', 'Swabs', '本数'), T('陽性', 'Positive', '陽性')],
      [[T('兩家醫院', 'Two hospitals', '二つの病院'), 137, 11], [T('病人住家', 'Homes of patients', '患者の家'), 57, 0], [T('蝙蝠覓食的樹與水果', 'Trees and fruit where bats fed', 'コウモリが餌を取る木と果物'), 150, 0], [T('蝙蝠排泄物', 'Bat droppings and urine', 'コウモリの排泄物'), 98, 0], [T('其他', 'Other', 'その他'), 26, 0]],
      T('11 件陽性全部來自同一位病人的床架與床邊牆面。驗到的是病毒 RNA，不能證明仍有感染力，也沒有證據顯示有人經由這裡感染。', "All 11 came from one patient's bed frame and the wall beside it. The test finds viral RNA. It does not show that the virus could still infect, and there is no evidence that anyone caught it this way.", '陽性の11本はすべて、一人の患者の寝台の枠と脇の壁から。検出したのはウイルスのRNAで、感染力が残っていた証明にはならず、ここから感染した人がいたという証拠もない。')),
    'x.sera': table(T('坦蓋爾的三份血清', 'Three samples from Tangail', 'タンガイルの三本の血清'),
      [T('年齡', 'Age', '年齢'), T('發病', 'Fell ill', '発病'), T('採血', 'Blood taken', '採血'), T('抗體', 'Antibodies', '抗体'), T('結果', 'Outcome', '転帰')],
      [['6', T('12 月 31 日', '31 December', '12月31日'), T('1 月 17 日', '17 January', '1月17日'), T('陽性', 'Positive', '陽性'), T('存活，十二人中唯一一位', 'Survived, the only one of the twelve', '生存。十二人でただ一人')],
        ['25', T('1 月 9 日', '9 January', '1月9日'), T('1 月 11 日', '11 January', '1月11日'), T('陰性', 'Negative', '陰性'), T('死亡', 'Died', '死亡')],
        ['12', T('1 月 16 日', '16 January', '1月16日'), T('1 月 24 日', '24 January', '1月24日'), T('陽性', 'Positive', '陽性'), T('死亡', 'Died', '死亡')]],
      T('另外 20 位只有發燒、不符合病例定義的居民，全部陰性。', 'Twenty residents who had a fever but did not meet the case definition were all negative.', '発熱だけで症例定義に合わなかった住民20人は、全員陰性。')),
    'x.curveT': epi(T('坦蓋爾的發病日（示意，總數與期間依報告）', 'Onset days in Tangail (illustrative; total and range as reported)', 'タンガイルの発病日（例示、総数と期間は報告どおり）'), 'day', '2004-12-31',
      [1, 0, 1, 2, 2, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 1],
      [[0, T('六歲的孩子，後來活了下來', 'The child of six, who survived', '六歳の子。のちに回復')], [11, T('衛生人員通報', 'Health workers report it', '保健員が報告')]]),
    'x.sap': timeline(T('一杯椰棗汁的一天', 'A day in the life of a glass of sap', '一杯の樹液ができるまで'), [
      [T('傍晚', 'Late afternoon', '夕方'), T('爬上椰棗樹，把靠近樹頂的一塊樹皮削成 V 字形，插上竹管，掛上 2 至 4 公升的陶罐', 'Climb the palm, shave a V-shaped patch of bark near the top, fit a bamboo tap and hang up a clay pot of 2 to 4 litres', '木に登り、てっぺん近くの樹皮をV字に削り、竹の管を差し、2〜4リットルの素焼きの壺をつるす')],
      [T('整夜', 'All night', '一晩じゅう'), T('樹汁沿著管子，一滴一滴落進罐子。樹的主人常聽見蝙蝠', 'The sap runs down the tap, drop by drop, into the open pot. The owners often hear bats', '樹液が管を伝い、ひとしずくずつ壺に落ちる。持ち主はよくコウモリの音を聞く')],
      [T('清晨五到六點', 'Five to six in the morning', '早朝五時から六時'), T('收罐，把好幾棵樹的汁倒進 22 公升的鋁桶', 'The pots are brought down and the sap of many trees is poured into a 22-litre aluminium vessel', '壺を下ろし、何本もの木の樹液を22リットルのアルミの桶に集める')],
      [T('上午十點以前', 'Before ten', '午前十時まで'), T('趁新鮮賣完，每公升 8 到 10 塔卡。過了十點，價錢剩一半', 'Sold fresh, at 8 to 10 taka a litre. After ten it fetches half as much', '新鮮なうちに売り切る。1リットル8〜10タカ。十時を過ぎると半値')],
      [T('剩下的', 'What is left', '残った分'), T('放著會發酵；也可以熬成糖', 'Left to stand it ferments. Or it is boiled down to sugar', '置けば発酵する。煮つめて砂糖にもする')],
    ]),
    'x.study': table(T('坦蓋爾：病人和隔壁的鄰居', 'Tangail: patients and the people next door', 'タンガイル：患者と隣の人'),
      [T('做過什麼', 'Exposure', 'したこと'), T('病人（11 人）', 'Patients (11)', '患者（11人）'), T('鄰居（33 人）', 'Neighbours (33)', '近所の人（33人）')],
      [[T('喝生椰棗汁', 'Drank raw date palm sap', 'ナツメヤシの生の樹液を飲んだ'), '7 / 11 (64%)', '6 / 33 (18%)'],
        [T('碰過生病的動物', 'Touched a sick animal', '病気の動物に触れた'), '4 / 11 (36%)', '4 / 33 (12%)'],
        [T('爬樹', 'Climbed trees', '木登り'), '3 / 11 (27%)', '11 / 33 (33%)'],
        [T('碰過豬或果蝠', 'Touched pigs or fruit bats', '豚やコウモリに触れた'), '0 / 11', '0 / 33'],
        [T('碰過後來過世的發燒病人', 'Touched someone with fever who later died', '発熱し、のちに亡くなった人に触れた'), '0 / 11', '7 / 33 (21%)']],
      T('只有生椰棗汁的差別達到統計顯著（95% 信賴區間 1.6–38）。採汁者的三位親屬，訪談時說喝過，正式問卷卻答沒喝；這張表用的是問卷的答案。', 'Only raw sap shows a statistically significant difference (95% CI 1.6 to 38). Three relatives of a collector spoke of drinking in the long interviews, and denied it on the questionnaire. This table uses the questionnaire.', '統計的に有意な差があったのは生の樹液だけ（95％信頼区間1.6〜38）。樹液を採る人の親族三人は、聞き取りでは飲んだと話し、調査票では飲んでいないと答えた。この表は調査票の答えによる。')),
    'x.night': nightcam(T('樹上的一夜', 'One night in the tree', '木の上の一夜'), [17, 30], [
      [T('沒有防護', 'No barrier', '覆いなし'), { cut: 91, stream: 4, pot: 0, near: 37 }],
      [T('圍上竹裙子', 'Bamboo skirt', '竹のスカート'), { cut: 0, stream: 0, pot: 0 }, true],
    ], T('把時間拉到天亮，再換成竹裙子比較。次數是多夜合計，不是一夜；圍竹裙子的有 4 夜，蝙蝠都碰不到樹汁，飛過幾次沒有讀到紀錄。造訪的時刻和畫面是示意。同一隻蝙蝠可能被算好幾次，畫面也看不出牠有沒有帶病毒。', 'Drag the time to dawn, then switch to the skirt and compare. The visits are totals over many nights, not one. On the four nights with a skirt no bat reached the sap; we found no count of those flying by. The times and the picture are illustrative. One bat may be counted more than once, and no picture shows whether it carried the virus.', '時刻を明け方まで動かし、スカートに切り替えて比べてください。回数は幾晩もの合計で、一夜の数ではありません。スカートをつけた4夜は樹液に届かず、近くを飛んだ回数の記録は確認できていません。訪れた時刻と絵は例示。同じ一匹が何度も数えられた可能性があり、ウイルスを持っていたかどうかは映像からは分かりません。')),
    'x.trial': table(T('裙子改好以後', 'After the skirts were altered', 'スカートを直したあと'),
      [T('樹穿什麼', 'What the tree wore', '木の覆い'), T('蝙蝠碰到樹汁的觀測夜', 'Nights when bats reached the sap', 'コウモリが樹液に触れた夜')],
      [[T('2009 年：沒有', '2009: nothing', '2009年：なし'), '85%'], [T('2009 年：竹裙', '2009: bamboo', '2009年：竹'), '35%'],
        [T('2010 年：沒有', '2010: nothing', '2010年：なし'), '50 / 60 (83%)'], [T('2010 年：竹片', '2010: bamboo', '2010年：竹'), '0 / 15'], [T('2010 年：田菁（當地植物）', '2010: dhoincha, a local plant', '2010年：セスバニア（地元の植物）'), '0 / 15'], [T('2010 年：塑膠布', '2010: plastic sheet', '2010年：ビニール'), '0 / 15'], [T('2010 年：黃麻稈', '2010: jute stalks', '2010年：黄麻の茎'), '1 / 15 (7%)']],
      T('2009 年的 20 件裙子，只有 13 件夠寬而且裝對。2010 年改成小、中、大三種。試驗量的是蝙蝠有沒有碰到樹汁，沒有量病人有沒有變少。', 'Only 13 of the 20 skirts in 2009 were wide enough and properly fitted. In 2010 there were three sizes. The trials measured whether bats reached the sap, not whether fewer people fell ill.', '2009年のスカート20枚のうち、十分な幅で正しくつけられていたのは13枚だけ。2010年は小・中・大の三種類にした。試験で測ったのはコウモリが樹液に触れたかどうかで、患者が減ったかどうかではない。')),
    'x.echo': table(T('二十二年後', 'Twenty-two years on', '二十二年後'),
      [T('哪裡', 'Where', '場所'), T('紀錄', 'On record', '記録')],
      [[T('孟加拉，2001 至 2026 年初', 'Bangladesh, 2001 to early 2026', 'バングラデシュ、2001年〜2026年初め'), T('348 例，250 人死亡（72%）', '348 cases, 250 deaths (72%)', '348例、死亡250人（72％）')],
        [T('孟加拉，2026 年 1 月', 'Bangladesh, January 2026', 'バングラデシュ、2026年1月'), T('一位女士多次喝生椰棗汁後發病過世；追蹤 35 位接觸者，沒有新病例', 'A woman died after repeatedly drinking raw sap. Thirty-five contacts were followed up, and no further case was found', '生の樹液を繰り返し飲んだ女性が死亡。接触者35人を追跡し、新たな患者はなし')],
        [T('台灣，2026 年 4 月 2 日', 'Taiwan, 2 April 2026', '台湾、2026年4月2日'), T('列為第五類法定傳染病，24 小時內通報；國內無人類或動物確定病例', 'Made a Category 5 notifiable disease, to be reported within 24 hours. No confirmed case in people or animals', '第五類の法定伝染病に指定、24時間以内に報告。国内で人・動物の確定例はなし')],
        [T('台灣，2021 至 2026 年初', 'Taiwan, 2021 to early 2026', '台湾、2021年〜2026年初め'), T('狐蝠食渣與屍體檢體 194 件，全部陰性', '194 samples of flying fox food scraps and carcasses, all negative', 'オオコウモリの食べかすと死骸の検体194件、すべて陰性')],
        [T('花蓮市，2026 年 11 月', 'Hualien City, November 2026', '花蓮市、2026年11月'), T('台灣狐蝠約 210 隻，六年前約 50 隻；不打燈、不接觸、不打擾', 'About 210 Formosan flying foxes, up from about 50 six years before. No lights, no touching, no disturbing', 'タイワンオオコウモリ約210匹、六年前は約50匹。照らさない、触らない、邪魔しない')]]),
  },
  debrief: {
    history: T(
      '2004 年 1 月，拉傑巴里縣 12 人感染立百病毒，10 人死亡，多為男孩，與爬樹、接觸病人有關。2 至 4 月，法里德普爾縣 36 例、27 人死亡，調查人員逐戶重建出人傳人的鏈：22 位病人曾接觸同一位重病的宗教領袖。\n\n2005 年 1 月，坦蓋爾縣通報 12 例、11 人死亡，只有 3 人留下血清。研究人員先做深度訪談，再設計問卷，請熟悉死者的人代答，並以鄰居作為對照，發現病例比較常喝生椰棗汁（64% 對 18%，勝算比 7.9）。等鎖定椰棗汁時，已經沒有樹汁可以檢驗。\n\n之後的紅外線攝影顯示，蝙蝠接觸的多半是樹幹的削皮切面，不是罐子。竹裙改良尺寸後，在 2010 年的試驗中幾乎完全擋住蝙蝠。不過在推廣計畫裡，整季都用的採汁者只有 15%。\n\n孟加拉自 2001 年到 2026 年初累計 348 例、250 人死亡。目前沒有核准的疫苗或專用藥物。',
      `In January 2004 twelve people in Rajbari District were infected with Nipah virus and ten died. Most were boys, and illness went with climbing trees and with contact with patients. From February to April there were 36 cases and 27 deaths in Faridpur District. Going from house to house, investigators rebuilt a chain of person-to-person spread: 22 of the patients had been in contact with one gravely ill religious leader.\n\nIn January 2005 Tangail District reported 12 cases and 11 deaths, and only three people left a blood sample. Researchers held long interviews before they wrote a questionnaire, asked people who had known the dead to answer for them, and used neighbours as controls. Patients were likelier to have drunk raw date palm sap (64% against 18%, odds ratio 7.9). By the time the sap was identified there was none left to test.\n\nInfrared cameras later showed that the bats mostly went to the shaved face of the trunk, not the pot. Once their sizes had been altered, bamboo skirts kept bats out almost completely in a trial in 2010. But in a programme to promote them only 15% of collectors used a skirt all season.\n\nFrom 2001 to early 2026 Bangladesh recorded 348 cases and 250 deaths. There is still no licensed vaccine or specific treatment.`,
      '2004年1月、ラジバリ県で12人がニパウイルスに感染し、10人が死亡しました。多くは少年で、木登りと患者との接触に関連がありました。2月から4月にはファリドプル県で36例、27人が死亡。調査員は一軒ずつ訪ね、人から人への鎖を組み立てます。22人が、重い病の床にあった一人の宗教指導者と接していました。\n\n2005年1月、タンガイル県で12例、11人の死亡が報告されます。血清が残ったのは3人だけでした。研究者は先にじっくり話を聞いてから調査票を作り、亡くなった人をよく知る人に代わりに答えてもらい、近所の人と比べます。患者は生の樹液を飲んだ割合が高いと分かりました（64％対18％、オッズ比7.9）。樹液にたどり着いたときには、検査できるものはもう残っていませんでした。\n\nその後の赤外線カメラで、コウモリが触れていたのは主に幹を削った面で、壺ではなかったことが分かります。竹のスカートは大きさを改良し、2010年の試験ではコウモリをほぼ完全に防ぎました。ただし普及活動で、季節を通して使い続けた人は15％にとどまりました。\n\nバングラデシュでは2001年から2026年初めまでに348例、250人の死亡が記録されています。承認されたワクチンも特効薬も、まだありません。'),
    lessons: [
      T('先聽，再寫問卷。沒有寫在問卷上的問題，永遠不會有答案。', 'Listen first, and write the questionnaire afterwards. A question that is not on the form will never be answered.', 'まず聞き、それから調査票を書く。載っていない質問に、答えが返ってくることはない。'),
      T('檢體很少，仍然可以查出途徑：清楚的病例定義、熟悉逝者的代答人、隔壁的對照。發病初期抽的血，感染了也可能是陰性。', 'You can find the route with very few samples: a clear definition, people who knew the dead, and controls from next door. Blood taken very early in the illness may be negative all the same.', '検体が少なくても感染経路は突き止められる。明確な症例定義、故人をよく知る人の証言、隣の家の対照。発病直後の血液は、感染していても陰性になりうる。'),
      T('同一種病毒，每一次疫情都要重新判斷。流行曲線的形狀，是分辨「共同來源」和「人傳人」的第一個線索。', 'Judge every outbreak afresh, even when the virus is the same. The shape of the epidemic curve is the first clue to whether there was one source or spread from person to person.', '同じウイルスでも、流行のたびに判断し直す。流行曲線の形は、共通の源か、人から人へかを見分ける最初の手がかりになる。'),
      T('家屬會照顧病人，要教的是怎麼安全照顧：用肥皂洗手、分開杯子、睡覺時不要臉靠著臉。', 'Families will look after their own. Teach them to do it safely: soap, separate cups, and no sleeping face to face.', '家族は必ず看病する。伝えるべきは、安全な看病の仕方。石けんでの手洗い、コップは別に、寝るときは顔を近づけない。'),
      T('擋住蝙蝠，不要傷害蝙蝠。牠們替植物授粉、散布種子；要處理的是蝙蝠和食物接觸的那一點。', 'Keep bats off the food, and leave the bats alone. They pollinate plants and spread seeds. What needs dealing with is the one point where bat and food meet.', '防ぐのであって、コウモリを傷つけるのではない。植物の受粉や種まきを担う生き物である。対処すべきは、コウモリと食べ物が触れる、その一点。'),
    ],
    sources: [
      'Luby SP, et al. Foodborne transmission of Nipah virus, Bangladesh. Emerg Infect Dis 2006;12:1888-1894.',
      'Gurley ES, et al. Person-to-person transmission of Nipah virus in a Bangladeshi community. Emerg Infect Dis 2007;13:1031-1037.',
      'Montgomery JM, et al. Risk factors for Nipah virus encephalitis in Bangladesh. Emerg Infect Dis 2008;14:1526-1532.',
      'WHO. Nipah virus outbreak(s) in the Republic of Bangladesh, January-April 2004. Euro Surveill 2004;8(17):2451 (abstract).',
      'Luby SP, et al. Recurrent zoonotic transmission of Nipah virus into humans, Bangladesh, 2001-2007. Emerg Infect Dis 2009;15:1229-1235.',
      'Nahar N, et al. Date palm sap collection: exploring opportunities to prevent Nipah transmission. EcoHealth 2010;7:196-203 (abstract).',
      "Khan MS, et al. Use of infrared camera to understand bats' access to date palm sap. EcoHealth 2010;7:517-525 (abstract).",
      'Khan SU, et al. A randomized controlled trial of interventions to impede date palm sap contamination by bats. PLoS One 2012;7:e42689.',
      'Nahar N, et al. Piloting the promotion of bamboo skirt barriers to prevent Nipah virus transmission through date palm sap in Bangladesh. Glob Health Promot 2014;21:7-15 (abstract).',
      'WHO. Nipah virus infection, Bangladesh. Disease Outbreak News, February 2026.',
      'Taiwan CDC. Nipah virus infection listed as a Category 5 notifiable disease, 2026.',
      'Central News Agency, Taiwan. Formosan flying foxes in Hualien, 6 November 2026.',
    ],
    dramatized: T(
      '玩家是虛構角色，沒有資料顯示有台灣人員參與這幾次調查。醫療站的醫師、病房裡的母親、門邊的年輕人、院子裡的奶奶、老師傅和他父親編的竹裙、人類學家這個角色、會議上的對話、玩家喝下那一杯與之後的日子、花蓮的來電與包裹，都是創作；病人、家屬與採汁者一律不具名，情節依論文中的紀錄改寫。採汁者的兒子每天喝樹汁、父親送樹汁給親戚、那一戶三人發病兩人死亡、採汁者親屬在訪談與問卷中答案不同，都出自論文，但對話是虛構的，說「沒喝」的是不是同一家，論文沒有寫明。「他肯不肯說」取決於信任，是遊戲的設計，不是史實。「未發現危險因子」與「等驗到再說」兩種結局沒有發生過。為了敘事，2004 到 2010 年由同一個人走完；紅外線攝影研究排在 2007 年的訪談之後，確切拍攝日期沒有查到；比較不同宣導訊息的試驗實際上在 2012 至 2014 年。兩張發病曲線、攝影機畫面與造訪時刻都是示意。花蓮的數字與法定傳染病公告有公開資料；那通電話純屬虛構。',
      `The player is invented, and there is no record of anybody from Taiwan taking part in these investigations. The doctor at the health centre, the mother in the ward, the young man by the door, the old woman in the yard, the old collector and his father's bamboo skirt, the anthropologist as a character, the talk at the meetings, the glass the player drinks and the days that follow, and the call and the parcel in Hualien are all fiction. Patients, families and collectors are unnamed, and events are reworked from the published papers. That a collector's son drank sap every day, that the father sent some to relatives, that three in that house fell ill and two died, and that relatives of a collector answered differently in interviews and on the questionnaire are in the paper. The words spoken are not, and the paper does not say whether the family that answered "no" was the same one. That he speaks only if he trusts you is the game's design, not history. The endings "no risk factor" and "until it is found" did not happen. One person is made to live through everything from 2004 to 2010. The camera study is placed after the interviews of 2007, although we did not find its exact dates, and the trial that compared different messages ran from 2012 to 2014. Both epidemic curves, the camera picture and the times of the visits are illustrative. The Hualien numbers and the notifiable disease listing are on public record. The telephone call is pure fiction.`,
      'プレイヤーは架空の人物で、台湾の人員がこれらの調査に加わった記録はありません。医療センターの医師、病室の母親、戸口の若者、庭のおばあさん、年配の職人と父親の編んだ竹のスカート、登場人物としての人類学者、会議でのやり取り、プレイヤーが飲んだ一杯とその後の日々、花蓮の電話と小包は、すべて創作です。患者、家族、樹液を採る人は全員匿名とし、論文の記録をもとに書き直しました。採る人の息子が毎日樹液を飲んでいたこと、父親が親戚に贈ったこと、その家で三人が発病し二人が亡くなったこと、採る人の親族の答えが聞き取りと調査票で違ったことは論文にありますが、会話は架空で、「飲んでいない」と答えたのが同じ家かどうかは論文に書かれていません。「話してくれるかどうか」が信頼で決まるのは、ゲームの設計であって史実ではありません。「危険因子なし」と「見つかるまでは」の結末は、実際には起きていません。物語のため、2004年から2010年までを一人の人物が経験する形にしました。赤外線カメラの研究は2007年の聞き取りのあとに置きましたが、正確な撮影時期は確認できていません。伝え方を比べた試験は、実際には2012〜2014年です。二枚の流行曲線、カメラの映像、訪れた時刻は例示です。花蓮の数字と法定伝染病の指定は公開資料によりますが、電話はまったくの創作です。'),
  },
};
