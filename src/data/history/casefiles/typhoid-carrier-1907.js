// New York, 1906-1915: tracing a healthy carrier, and what a city may do to her.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, doc, table, links, timeline } from '../dsl.js';

export default {
  id: 'cf.typhoid-carrier-1907', kind: 'historical', structure: 'branching',
  era: { year: 1907, place: T('美國紐約', 'New York, United States', 'アメリカ・ニューヨーク'), lat: 40.7128, lon: -74.006 },
  title: T('廚娘', 'The Cook', '料理人'),
  subtitle: T('健康帶菌者與「傷寒瑪麗」', 'The healthy carrier called "Typhoid Mary"', '健康保菌者「チフスのメアリー」'),
  teaser: T(
    '一棟乾淨的避暑別墅，水沒問題，牛奶也沒問題，十一個人裡卻有六個得了傷寒。唯一不見的，是那位從來沒生過病的廚娘。',
    'A spotless summer house. The water is clean, the milk is clean, and six of eleven people have typhoid. The only one missing is the cook, who has never been ill.',
    '清潔な避暑用の別荘。水にも牛乳にも問題はないのに、11人中6人が腸チフスになりました。姿を消したのはただ一人、一度も病気をしたことのない料理人です。'),
  pov: T('受屋主聘僱的衛生工程師，後與紐約市衛生局合作', 'A sanitary engineer hired by the landlord, later working with the city health department', '家主に雇われ、のちに市衛生局と協力する衛生技師'),
  difficulty: 3, minutes: 13, tags: ['typhoid', 'carrier', 'ethics', 'isolation', 'traceback'],
  vars: { trust: 0, rigor: 0 },
  start: 'n.house',
  nodes: {
    'n.house': scene(T(
      '1906 年冬天，長島牡蠣灣。屋主找你來，因為這棟房子再也租不出去了。\n\n夏天時一位銀行家一家住在這裡，連同僕人共十一人。8 月 27 日起一星期內，六人發燒倒下：傷寒。前面的調查員查過水井、下水道、牛奶，連海灣裡的軟殼蛤都懷疑過，什麼也沒找到。',
      'Oyster Bay, Long Island, winter of 1906. The owner has sent for you because nobody will rent this house again.\n\nA banker\'s household of eleven spent the summer here, servants included. Within a week from 27 August, six of them came down with typhoid fever. Earlier investigators examined the well, the drains, the milk and even the soft clams from the bay. They found nothing.',
      '1906年の冬、ロングアイランドのオイスター・ベイ。もう誰もこの家を借りてくれないと、家主があなたを呼びました。\n\n夏の間、ここには銀行家の一家が使用人も含めて11人で暮らしていました。8月27日からの一週間で、そのうち6人が腸チフスに倒れます。先に来た調査員は井戸も下水も牛乳も、湾で採れる貝まで調べましたが、何も見つかりませんでした。'),
    [
      pick('retest', 'n.water', T('不相信前人，重新檢查水和下水道', 'Trust nobody. Re-examine the water and drains', '前任者を信用せず、水と下水を調べ直す'), { add: { rigor: 1 } }),
      pick('people', 'n.household', T('先問：那段時間，家裡的人有什麼變動？', 'Ask first: who came or went in this household?', 'まず尋ねる。その頃、家の人の出入りはあったか')),
    ], { mood: 'calm', show: ['x.house'] }),
    'n.water': scene(T(
      '染料倒進馬桶，沒有出現在井裡。水樣乾淨。前人的工作其實做得不差。你花了一週，換來一個有用的否定：病不是從管線來的。',
      'You pour dye into the lavatory and none of it reaches the well. The samples are clean. The earlier men did decent work. A week has bought you one useful negative: this did not come through the pipes.',
      '便器に色素を流しても、井戸には現れません。水の検体も清潔です。前任者の仕事は悪くなかったのです。一週間かけて得たのは、役に立つ否定ひとつ。病は配管から来たのではありません。'),
    go('n.household', T('把目光從房子移到人身上', 'Turn from the house to its people', '家から人へ目を移す'))),
    'n.household': scene(T(
      '女主人想了很久。「我們 8 月 4 日換了廚娘。她手藝很好，尤其是蜜桃冰淇淋。家裡有人生病後大約三個星期，她就走了，沒留地址。」\n\n她補了一句：「她很健康，先生。強壯得很。」',
      'The lady of the house thinks for a while. "We changed cooks on the fourth of August. She was good, above all with ice cream and fresh peaches. About three weeks after the illness began she left. No address."\n\nShe adds: "She was perfectly healthy, sir. A strong woman."',
      '夫人はしばらく考えます。「8月4日に料理人を替えました。腕がよくて、とくに生の桃を入れたアイスクリームは見事でした。病人が出て三週間ほどすると、行き先も告げずに辞めてしまいました」\n\nそしてこう付け加えます。「とても健康な人でしたよ。丈夫そのものでした」'),
    go('d.incub')),
    'd.incub': deduce('single', T(
      '廚娘 8 月 4 日到職，首位病人 8 月 27 日發病。傷寒潛伏期通常約 1–3 週。這代表什麼？',
      'The cook arrived on 4 August; the first onset was 27 August. Typhoid usually incubates for one to three weeks. What follows?',
      '料理人の着任は8月4日、最初の発病は8月27日です。腸チフスの潜伏期間は通常1〜3週間です。ここから何が言えるでしょうか。'), [
      ['rule', '時間不合，可以排除她', 'The timing does not fit; exclude her', '時期が合わないので除外できる'],
      ['fit', '時間吻合：她到職後才暴露，並經過一個潛伏期', 'The timing fits: exposure after her arrival, then one incubation period', '時期は合う。着任後に曝露し、潜伏期間を経て発病した'],
      ['proof', '證明就是她', 'It proves she is the source', '彼女が感染源だと証明された'],
    ], 'fit', T(
      '時序相符只是必要條件。但還有一個線索：熱湯熱菜會殺死細菌，生桃與冰淇淋不會。',
      'Matching time order is necessary, not sufficient. There is another clue, though. Hot dishes kill the bacillus. Raw peaches and ice cream do not.',
      '時間関係の一致は必要条件にすぎません。ただ、手がかりはもう一つあります。熱い料理なら菌は死にますが、生の桃とアイスクリームでは死にません。'), 'n.agency'),
    'n.agency': scene(T(
      '你去了職業介紹所，把她過去的雇主一個個找出來。幾個月後，桌上排出一張表。每一戶都有體面的房子、乾淨的廚房，以及同樣的一年四季裡某一次說不清的傷寒。',
      'You go to the employment agency and find her former employers one after another. Months later a table lies on your desk: respectable houses, clean kitchens, and in nearly every one an unexplained outbreak of typhoid.',
      '職業紹介所を訪ね、彼女の以前の雇い主を一人ずつ探し出します。数か月後、机の上に一枚の表ができました。立派な家、清潔な台所、そしてほとんどの家で起きていた、原因不明の腸チフスです。'),
    go('d.trace'), { mood: 'tension', show: ['x.jobs', 'x.chain'] }),
    'd.trace': deduce('multi', T('要讓「廚娘是共同來源」站得住腳，你還需要哪些資料？（可複選）', 'To make the case that the cook is the common source, what else do you need? (Select all that apply)', '「料理人が共通の感染源である」と言うために、さらに必要な情報はどれでしょうか（複数選択）。'), [
      ['lab', '她的糞便檢體培養', 'Culture of her stool specimens', '本人の便検体の培養'],
      ['back', '一般家庭同期發生傷寒的背景頻率', 'How often typhoid occurs in comparable households anyway', '同時期の一般家庭における腸チフスの発生頻度'],
      ['origin', '她的國籍與信仰', 'Her nationality and religion', '本人の国籍と信仰'],
      ['order', '每一戶中，她到職與首例發病的先後', 'In each house, whether she arrived before the first onset', '各家庭で、着任が初発より先だったかどうか'],
    ], ['lab', 'back', 'order'], T(
      '實驗室證據、背景發生率、時序，三者缺一不可。至於她是愛爾蘭移民，報紙會很感興趣，但那與因果無關。',
      'Laboratory evidence, background frequency and time order all matter. That she is an Irish immigrant will interest the newspapers. It has nothing to do with causation.',
      '検査による証拠、背景の発生頻度、時間的な前後関係のいずれも欠かせません。彼女がアイルランド移民であることに新聞は飛びつくでしょうが、因果関係とは無関係です。'), 'n.kitchen'),
    'n.kitchen': scene(T(
      '1907 年 3 月，公園大道一戶人家。兩人感染傷寒，其中一名年輕女兒正在死去。你在廚房見到她：三十多歲，高大，手上沾著麵粉。\n\n她從不覺得自己病過。你準備怎麼開口？',
      'March 1907, a house on Park Avenue. Two people have typhoid and the young daughter is dying. In the kitchen you meet her at last: in her late thirties, tall, flour on her hands.\n\nShe has never believed she was ill. How do you begin?',
      '1907年3月、パーク街のある邸宅。二人が腸チフスにかかり、若い娘は死に瀕しています。台所で、ついに彼女に会いました。三十代後半、背が高く、手には小麦粉がついています。\n\n本人は自分が病気だと思ったことがありません。どう切り出しますか。'),
    [
      pick('blunt', 'n.fork', T('直說：妳在傳播傷寒，我需要妳的糞便、尿液和血液', 'Say it plainly: you are spreading typhoid and I need your faeces, urine and blood', '率直に言う。あなたは腸チフスを広めている、便と尿と血液が必要だ'), { add: { trust: -2 }, hint: T('歷史上，調查者就是這麼做的', 'This is what the historical investigator did', '史実の調査者はこうしました') }),
      pick('explain', 'n.talk', T('先說明「健康的人也可能帶菌」，請她單獨談談', 'Explain first that a healthy person can carry the germ, and ask to talk in private', '「健康な人も菌を持つことがある」とまず説明し、二人で話したいと頼む'), { add: { trust: 1 } }),
      pick('baker', 'n.talk', T('請衛生局派一位女醫師同行', 'Ask the health department to send a woman physician with you', '衛生局に女性医師の同行を頼む'), { add: { trust: 1, rigor: 1 } }),
    ], { mood: 'tension' }),
    'n.fork': scene(T(
      '她抓起一把切肉叉朝你走來。你退出走廊、穿過鐵門，跑到人行道上。\n\n從她的角度看，一個陌生男人闖進她工作的地方，說她是兇手，還要她的排泄物。',
      'She takes up a carving fork and comes at you. You retreat down the hall, through the iron gate and onto the pavement.\n\nFrom where she stands, a strange man has walked into her workplace, called her a killer and demanded her excrement.',
      '彼女は肉用の大きなフォークをつかみ、向かってきました。あなたは廊下を後ずさりし、鉄の門を抜けて歩道へ逃げ出します。\n\n彼女から見れば、見知らぬ男が職場に押し入り、人殺し呼ばわりし、排泄物をよこせと言ったのです。'),
    go('n.force', T('向衛生局報告', 'Report to the health department', '衛生局に報告する')), { mood: 'crisis' }),
    'n.talk': scene(T(
      '她沒有趕你走，但也沒有相信。「我從沒得過傷寒。水裡、牛奶裡到處都是，為什麼偏偏是我？」\n\n這問題問得合理。1907 年，美國還沒有人被追查出是健康帶菌者。她要是答應，就等於承認自己不能再靠唯一的手藝吃飯。',
      'She does not throw you out, nor does she believe you. "I never had typhoid in my life. It is in the water, in the milk, it is everywhere. Why me?"\n\nIt is a fair question. In 1907 nobody in America has been traced as a healthy carrier. To agree with you is to give up the only trade that feeds her.',
      '追い出されはしませんでしたが、信じてもらえたわけでもありません。「腸チフスになったことなんて一度もないわ。水にも牛乳にも、どこにでもあるものでしょう。どうして私なの」\n\nもっともな問いです。1907年のアメリカでは、健康保菌者として突き止められた人はまだいません。認めれば、唯一の生計の手段を失うことになります。'),
    [
      pick('offer', 'n.sample', T('提出條件：檢驗費用與轉業期間的工資由市府負擔', 'Make an offer: the city pays for the tests and her wages while she finds other work', '条件を示す。検査費と転職までの賃金は市が負担する'), { add: { trust: 2 } }),
      pick('order', 'n.force', T('警告她，不配合就會動用警察', 'Warn her that refusal means the police', '拒めば警察を呼ぶと警告する'), { add: { trust: -1 } }),
    ], { mood: 'tension' }),
    'n.sample': scene(T(
      '她沉默了很久，最後把圍裙摘下來。「一次。就一次。」\n\n市府的預算官員後來氣得拍桌，但檢體進了實驗室。',
      'She is silent for a long time and then takes off her apron. "Once. Only the once."\n\nThe city comptroller will be furious, but the specimen reaches the laboratory.',
      '長い沈黙のあと、彼女はエプロンを外しました。「一度だけ。一度だけよ」\n\n市の会計担当者はのちに激怒しますが、検体は検査室に届きました。'),
    go('d.lab'), { mood: 'hope' }),
    'n.force': scene(T(
      '衛生局的女醫師約瑟芬・貝克帶著五名警員到場。廚娘翻過後窗，躲了三個小時，最後因門縫露出一角印花布而被找到。貝克後來寫道，一路上她坐在她身上，「像和一頭憤怒的獅子關在同一個籠子裡」。\n\n檢體取得了。用的是這種方式。',
      'The department\'s Dr Josephine Baker arrives with five policemen. The cook goes out through the back and hides for three hours, until a scrap of calico caught in a door gives her away. Baker will write that she sat on her all the way to the hospital, and that it was like being in a cage with an angry lion.\n\nYou have your specimens. This is how you got them.',
      '衛生局のジョセフィン・ベーカー医師が警官五人を連れて来ました。料理人は裏から逃げて三時間隠れましたが、扉に挟まった布の端で見つかります。ベーカーは後に、病院までずっと彼女の上に座り、「怒ったライオンと同じ檻にいるようだった」と書いています。\n\n検体は手に入りました。こういうやり方で。'),
    go('d.lab'), { mood: 'crisis' }),
    'd.lab': deduce('single', T('培養結果：糞便中有大量傷寒桿菌，她本人毫無症狀。這項發現改變了什麼？', 'Culture: abundant typhoid bacilli in the stool of a woman with no symptoms. What does this change?', '培養の結果、無症状の本人の便から大量のチフス菌が検出されました。この発見で何が変わるでしょうか。'), [
      ['sick', '她其實有病，只是不肯說', 'She is ill and is concealing it', '実は病気だが隠している'],
      ['symptom', '只隔離有症狀者，無法完全阻斷傳播', 'Isolating only people with symptoms cannot stop all transmission', '症状のある人だけを隔離しても、伝播は断ち切れない'],
      ['nothing', '沒有症狀就沒有傳染力，與她無關', 'No symptoms means no infectiousness, so she is not involved', '無症状なら感染力はないので、彼女は無関係である'],
    ], 'symptom', T(
      '今天我們知道，未治療的傷寒患者約 1–5% 會成為長期帶菌者，細菌往往藏在膽囊裡。這個觀念在 1907 年還是全新的，而它一出現，就帶來了一個公衛至今仍在回答的問題。',
      'We now know that roughly 1 to 5% of untreated typhoid patients become long-term carriers, often with the organism in the gallbladder. In 1907 the idea was new. With it came a question public health is still answering.',
      '現在では、未治療の患者のおよそ1〜5%が長期保菌者となり、菌は胆嚢に潜むことが多いと分かっています。1907年には新しい考えでした。そしてそれは、公衆衛生が今も答え続けている問いを連れてきました。'), 'n.island'),
    'n.island': scene(T(
      '她被送到東河上的北兄弟島，住在傳染病院旁的一間小屋裡。沒有受審，沒有刑期。病人越來越少來找她，報紙則越來越常寫她。\n\n1909 年她向法院請求釋放。法官問衛生局：她可以住在島外嗎？局裡來問你的意見。',
      'She is taken to North Brother Island in the East River, to a cottage beside the isolation hospital. There has been no trial and there is no term. The newspapers write about her more and more.\n\nIn 1909 she petitions a court for release. The judge asks the department whether she could live off the island. The department asks you.',
      '彼女はイースト川のノース・ブラザー島へ送られ、感染症病院の脇の小屋に住まわされました。裁判もなく、期限もありません。新聞は彼女のことを書き立てます。\n\n1909年、彼女は裁判所に釈放を求めました。裁判官は衛生局に、島の外で暮らせないのかと尋ねます。衛生局はあなたの意見を求めてきました。'),
    [
      pick('compare', 'd.fair', T('先查：市內其他已知帶菌者是怎麼處理的？', 'First find out how other known carriers in the city are treated', 'まず調べる。市内のほかの保菌者はどう扱われているのか'), { add: { rigor: 1 } }),
      pick('keep', 'e.keep', T('繼續隔離，風險太高', 'Keep her there. The risk is too great', '隔離を続ける。危険が大きすぎる')),
    ], { mood: 'elegy', show: ['x.law'] }),
    'd.fair': deduce('single', T('衛生局陸續發現更多健康帶菌者，但多數沒有被長期拘禁。以下哪個原則最適合用來審視她的處境？', 'More healthy carriers are being found, and most are not confined for long. Which principle best tests her treatment?', '健康保菌者は次々に見つかっていますが、多くは長期収容されていません。彼女の処遇を検討するのに最も適した原則はどれでしょうか。'), [
      ['fame', '名氣越大，管制應越嚴', 'The better known the case, the stricter the control', '有名であるほど厳しく管理すべきである'],
      ['least', '在能控制風險的前提下採取限制最少的手段，並提供支持與申訴', 'Use the least restrictive means that controls the risk, with support and a right of review', 'リスクを抑えられる範囲で最も制限の少ない手段をとり、支援と不服申立ての機会を保障する'],
      ['zero', '只要風險不是零，就不得釋放', 'No release unless the risk is zero', 'リスクがゼロでない限り釈放しない'],
    ], 'least', T(
      '風險在於「替別人準備食物」，不在於「走在街上」。必要性、比例性、最小限制、互惠補償，是今日隔離檢疫的倫理基準。對照其他帶菌者，她的處境更像是因為不信任與階級，而不只是因為細菌。',
      'The danger lay in cooking for others, not in walking down a street. Necessity, proportionality, least restriction and reciprocity are today\'s ethical tests for isolation and quarantine. Set beside other carriers, her confinement looks as much a matter of distrust and class as of bacteria.',
      '危険なのは「他人の食事を作ること」であり、「街を歩くこと」ではありません。必要性、比例性、最小限の制限、互恵性は、今日の隔離・検疫の倫理的な基準です。ほかの保菌者と比べると、彼女の収容は細菌だけでなく、不信と階級の問題でもあったように見えます。'), 'n.release'),
    'n.release': scene(T(
      '1910 年，新任衛生局長同意放人，條件是她不再當廚師，並定期報到。\n\n廚娘月薪可觀，洗衣婦的收入只有它的一小部分。她簽了字，看著你：「那我要靠什麼過活？」',
      'In 1910 a new commissioner agrees to release her if she gives up cooking and reports regularly.\n\nA good cook earns well. A laundress earns a fraction of it. She signs and looks at you. "And what am I to live on?"',
      '1910年、新しい衛生局長は、料理の仕事をやめ定期的に出頭することを条件に釈放を認めました。\n\n腕のよい料理人の賃金は高く、洗濯婦の収入はその何分の一かです。彼女は署名し、あなたを見ます。「それで、私は何で食べていけばいいの」'),
    [
      pick('support', 'n.support', T('說服市府給她安置津貼、職業訓練與固定的聯絡人', 'Persuade the city to provide an allowance, retraining and one steady contact', '市を説得し、手当と職業訓練、決まった担当者を用意する'), { add: { trust: 2 } }),
      pick('sign', 'n.vanish', T('有簽名就夠了，案件結束', 'The signature is enough. Close the file', '署名があれば十分。案件を終える')),
    ], { mood: 'tension' }),
    'n.support': scene(T(
      '津貼不多，聯絡人是一位肯聽她抱怨的公衛護理師。頭一年，她每次都準時來。\n\n然後，市府換了預算。',
      'The allowance is small. The contact is a public health nurse willing to listen to her complaints. For a year she comes on time, every time.\n\nThen the city changes its budget.',
      '手当はわずかでしたが、担当は彼女の不満に耳を傾ける保健師でした。最初の一年、彼女は毎回きちんと姿を見せます。\n\nそして、市の予算が変わりました。'),
    [
      pick('fight', 'e.bridge', T('公開為這筆小錢爭取', 'Fight for the small sum in public', 'このわずかな予算のために公の場で闘う'), { requires: [gte('trust', 3)] }),
      pick('fightlate', 'n.vanish', T('去爭取，但她已經不相信你了', 'Try to fight, but she no longer believes you', '闘おうとするが、彼女はもうあなたを信じていない'), { requires: [lt('trust', 3)] }),
      pick('letgo', 'n.vanish', T('接受裁減', 'Accept the cut', '削減を受け入れる')),
    ], { mood: 'tension' }),
    'n.vanish': scene(T(
      '她停止報到，從名冊上消失。\n\n1915 年，曼哈頓一家婦產醫院爆發傷寒：25 人感染，多半是醫護，2 人死亡。同事們私下替廚房那位「布朗太太」取了個綽號，叫她傷寒瑪麗。那本來只是玩笑。',
      'She stops reporting and drops off the register.\n\nIn 1915 typhoid breaks out in a Manhattan maternity hospital: 25 cases, most of them staff, and two deaths. The others in the building have a joking nickname for the cook, a Mrs Brown. They call her Typhoid Mary.',
      '彼女は出頭しなくなり、名簿から消えました。\n\n1915年、マンハッタンの産科病院で腸チフスが発生します。感染者は25人、多くは職員で、2人が亡くなりました。同僚たちは厨房の「ブラウンさん」に冗談であだ名をつけていました。チフスのメアリー、と。'),
    [
      pick('return', 'e.return', T('承認她違反承諾，將她送回島上', 'She broke her word. Send her back to the island', '約束を破ったとして、島へ送り返す')),
      pick('review', 'e.review', T('送回島上，同時要求檢討：為什麼五年間沒有人找她？', 'Send her back, and demand to know why nobody looked for her in five years', '島へ戻す。同時に、五年間なぜ誰も探さなかったのか検証を求める'), { requires: [gte('rigor', 1)] }),
    ], { mood: 'crisis', show: ['x.timeline'] }),
    'e.keep': ending('e.keep', 'grim', T('沒有刑期的刑罰', 'A Sentence Without a Term', '刑期のない刑'), T(
      '她留在島上。沒有新病例可以歸到她名下，衛生局視為成功。可是全市的帶菌者都讀了報紙。從此，敲門時應門的人更少，說實話的人也更少。你控制了一個人，失去了看見其他人的機會。',
      'She stays on the island. No new cases are laid at her door and the department calls it a success. But every carrier in the city reads the papers. Fewer doors open when you knock, and fewer people behind them tell the truth. You have controlled one person and lost sight of the rest.',
      '彼女は島に残されました。新たな患者が彼女に結びつくことはなく、衛生局は成功とみなします。しかし市内の保菌者はみな新聞を読んでいました。戸をたたいても出てくる人は減り、本当のことを話す人はさらに減ります。一人を管理した代わりに、ほかの人々が見えなくなりました。'), [fx('trust', -5), fx('contactCooperation', -3)]),
    'e.return': ending('e.return', 'grim', T('北兄弟島', 'North Brother Island', 'ノース・ブラザー島'), T(
      '她在島上又住了二十三年，1938 年去世。她始終沒有接受自己帶菌的說法。「傷寒瑪麗」成了一句罵人的話，用來形容故意散播疾病的人。沒有人記得，城市曾經有過幾次可以選擇別的做法的機會。',
      'She lives there for another twenty-three years and dies in 1938, never having accepted that she carried the disease. "Typhoid Mary" becomes an insult for someone who spreads harm on purpose. Few remember that the city had several chances to do otherwise.',
      '彼女はそれから二十三年を島で過ごし、1938年に亡くなりました。自分が菌を持っていることを、最後まで受け入れませんでした。「チフスのメアリー」は、故意に害を広める者への蔑称になります。市に別の道を選ぶ機会が何度かあったことを、覚えている人はほとんどいません。'), [fx('trust', -3)]),
    'e.review': ending('e.review', 'bittersweet', T('名冊上的名字', 'Names on the Register', '名簿の名前'), T(
      '她回到島上，你沒能改變這件事。但檢討報告列出了缺口：沒有津貼、沒有聯絡人、沒有人追蹤。帶菌者登記制度從此改為定期訪視與轉業協助。此後被找到的數百名帶菌者，大多能過著普通的生活。',
      'She goes back to the island; you could not change that. But the review names the gaps: no allowance, no contact person, no follow-up. The carrier register is rebuilt around visits and help with new work. Most of the hundreds found afterwards live ordinary lives.',
      '彼女は島へ戻りました。それは変えられませんでした。しかし検証報告は不備を挙げます。手当も担当者も追跡もなかったのです。保菌者の登録制度は、定期訪問と転職支援を軸に改められました。その後見つかった数百人の保菌者の多くは、普通の暮らしを送ることができました。'), [fx('trust', 2), fx('contactCooperation', 2)]),
    'e.bridge': ending('e.bridge', 'triumphant', T('一筆小錢', 'A Small Sum', 'わずかな予算'), T(
      '你在市政會議上念了一個數字：一場傷寒住院的費用，足以支付她五年的津貼。預算保住了。她後來開了一間小小的縫紉鋪，每三個月來交一次檢體，每次都抱怨一番。\n\n1915 年那家婦產醫院平靜無事。沒有人知道，也沒有人感謝你。這就是預防。',
      'At the council you read out one comparison: what a single typhoid ward admission costs, and what five years of her allowance costs. The money is kept. She opens a small sewing shop, brings her specimen every three months, and complains every time.\n\nIn 1915 nothing happens at that maternity hospital. Nobody knows and nobody thanks you. That is what prevention looks like.',
      '市議会で、あなたはひとつの比較を読み上げました。腸チフスの入院にかかる費用と、彼女の五年分の手当です。予算は守られました。彼女は小さな仕立て屋を開き、三か月ごとに検体を持ってきては、そのたびに文句を言います。\n\n1915年、あの産科病院では何も起きませんでした。誰も知らず、誰も感謝しません。それが予防というものです。'), [fx('trust', 6), fx('contactCooperation', 4)]),
  },
  exhibits: {
    'x.house': table(T('牡蠣灣住戶（1906 年夏）', 'The Oyster Bay household, summer 1906', 'オイスター・ベイの世帯（1906年夏）'),
      [T('檢查項目', 'Item examined', '調査項目'), T('結果', 'Result', '結果')], [
        [T('住戶', 'Household', '世帯人数'), T('11 人，6 人患傷寒', '11 people, 6 with typhoid', '11人、うち6人が腸チフス')],
        [T('首例發病', 'First onset', '初発'), T('8 月 27 日', '27 August', '8月27日')],
        [T('井水、下水道', 'Well and drains', '井戸・下水'), T('無污染證據', 'No evidence of contamination', '汚染の証拠なし')],
        [T('牛奶', 'Milk', '牛乳'), T('與鄰近住戶同一來源，鄰居未發病', 'Same supply as neighbours, who were not ill', '近隣と同じ供給元だが、近隣に患者なし')],
        [T('當地其他病例', 'Other local cases', '地域のほかの患者'), T('同期無', 'None at the time', '同時期になし')],
      ]),
    'x.jobs': table(T('廚娘的工作紀錄與傷寒', 'The cook\'s employment and typhoid', '料理人の勤務歴と腸チフス'),
      [T('時間', 'Period', '時期'), T('地點', 'Place', '場所'), T('已知病例', 'Known cases', '判明した患者')], [
        ['1900', T('紐約州馬馬羅內克', 'Mamaroneck, New York', 'ニューヨーク州ママロネック'), 1],
        ['1901-02', T('紐約市', 'New York City', 'ニューヨーク市'), 1],
        ['1902', T('緬因州達克港', 'Dark Harbor, Maine', 'メイン州ダークハーバー'), 9],
        ['1904', T('長島沙點', 'Sands Point, Long Island', 'ロングアイランド、サンズポイント'), 4],
        ['1906', T('長島牡蠣灣', 'Oyster Bay, Long Island', 'ロングアイランド、オイスター・ベイ'), 6],
        ['1906-07', T('塔克西多公園與公園大道', 'Tuxedo Park and Park Avenue', 'タキシード・パーク、パーク街'), 3],
      ], T('依索柏的回溯調查整理；各戶病例數在不同文獻略有出入。', 'After Soper\'s tracing; household counts vary slightly between accounts.', 'ソーパーの追跡調査に基づく。各戸の患者数は文献により若干異なる。')),
    'x.chain': links(T('共同的一個人', 'One person in common', '共通する一人'), [
      ['cook', 'contact', T('廚娘（無症狀）', 'The cook (no symptoms)', '料理人（無症状）')], ['me', 'place', T('緬因州', 'Maine', 'メイン州')],
      ['sp', 'place', T('沙點', 'Sands Point', 'サンズポイント')], ['ob', 'place', T('牡蠣灣', 'Oyster Bay', 'オイスター・ベイ')], ['pa', 'place', T('公園大道', 'Park Avenue', 'パーク街')]],
    [['cook', 'me', T('1902，約 9 例', '1902, about 9 cases', '1902年、約9例')], ['cook', 'sp', T('1904，4 例', '1904, 4 cases', '1904年、4例')], ['cook', 'ob', T('1906，6 例', '1906, 6 cases', '1906年、6例')], ['cook', 'pa', T('1907，2 例 1 死', '1907, 2 cases, 1 death', '1907年、2例・死亡1')]]),
    'x.law': doc(T('大紐約市憲章（摘要）', 'Greater New York Charter (summary)', '大ニューヨーク市憲章（要旨）'), T(
      '衛生局得採取一切合理手段查明威脅生命或健康之疾病，並得將罹患傳染性疾病之人移送至適當處所。\n\n旁註：條文說的是「患病之人」。她並沒有生病。',
      'The board of health shall use all reasonable means to ascertain the existence of disease dangerous to life or health, and may remove to a proper place any person sick with a contagious disease.\n\nMarginal note: the text says "sick". She is not sick.',
      '衛生局は、生命または健康を脅かす疾病の存在を確認するためあらゆる合理的手段をとり、伝染性の疾病にかかった者を適切な場所へ移すことができる。\n\n余白の書き込み：条文には「病気の者」とある。彼女は病気ではない。')),
    'x.timeline': timeline(T('八年', 'Eight years', '八年間'), [
      [T('1907 年 3 月', 'March 1907', '1907年3月'), T('被帶離工作地點，隨後送往北兄弟島', 'Removed from her workplace, later sent to North Brother Island', '勤務先から連行され、のちノース・ブラザー島へ')],
      [T('1909 年', '1909', '1909年'), T('向法院聲請釋放，被駁回', 'Petition for release denied', '釈放の申立てが棄却される')],
      [T('1910 年 2 月', 'February 1910', '1910年2月'), T('承諾不再從事烹飪後獲釋', 'Released on a promise not to cook', '料理をしないと約束して釈放')],
      [T('1915 年', '1915', '1915年'), T('婦產醫院群聚：25 例，2 死', 'Maternity hospital outbreak: 25 cases, 2 deaths', '産科病院で集団発生。25例、死亡2')],
    ]),
  },
  debrief: {
    history: T(
      '衛生工程師喬治・索柏於 1907 年把七戶人家中的二十多例傷寒連到廚娘瑪麗・馬龍。她在北兄弟島被隔離至 1910 年，獲釋後改名重操舊業；1915 年史隆婦產醫院發生 25 例、2 死之後，她再度被隔離，直到 1938 年去世，兩次合計約 26 年。一般歸因於她的病例約五十例、死亡 3 例，實際數字無法確知。紐約後來登記了數百名帶菌者，其中有人也違反規定並造成疫情，卻沒有被終身隔離。',
      'In 1907 the sanitary engineer George Soper linked some two dozen typhoid cases in seven households to the cook Mary Mallon. She was held on North Brother Island until 1910, released, and returned to cooking under another name. After 25 cases and 2 deaths at the Sloane Hospital for Women in 1915 she was isolated again until her death in 1938, about 26 years in all. Around fifty cases and three deaths are usually attributed to her; the true number is unknown. New York later registered hundreds of carriers. Some also broke the rules and caused outbreaks, and were not confined for life.',
      '衛生技師ジョージ・ソーパーは1907年、七つの家庭で起きた二十数例の腸チフスを料理人メアリー・マローンに結びつけました。彼女は1910年までノース・ブラザー島に隔離され、釈放後は偽名で料理の仕事に戻ります。1915年にスローン産科病院で25例・死亡2例が出たのち再び隔離され、1938年に亡くなるまで、合計約26年に及びました。彼女に帰せられるのは通常およそ50例、死亡3例ですが、実数は分かりません。ニューヨークはその後数百人の保菌者を登録し、中には規則を破って集団発生を起こした人もいましたが、終身隔離はされませんでした。'),
    lessons: [
      T('無症狀傳播會讓只靠症狀的監測失靈。', 'Transmission without symptoms defeats surveillance that looks only for symptoms.', '無症状者からの伝播は、症状だけを頼りにした監視をすり抜けます。'),
      T('隔離檢疫要符合必要性、比例性與最小限制，並附帶補償與救濟途徑。', 'Isolation and quarantine must be necessary, proportionate and least restrictive, with support and a route of appeal.', '隔離・検疫には、必要性、比例性、最小限の制限に加え、補償と救済の手段が求められます。'),
      T('污名化一個人，會讓其他人躲起來。疫調時不要用姓名或綽號代稱疾病。', 'Stigmatise one person and the rest go into hiding. Never name a disease after a patient.', '一人に烙印を押せば、ほかの人々は隠れます。病名の代わりに個人名やあだ名を使ってはなりません。'),
    ],
    sources: ['Soper GA. The work of a chronic typhoid germ distributor. JAMA , 1907', 'Soper GA. The curious career of Typhoid Mary. Bull N Y Acad Med , 1939', 'Baker SJ. Fighting for Life, 1939', 'Leavitt JW. Typhoid Mary: Captive to the Public\'s Health, 1996', 'Marineli F et al. Ann Gastroenterol , 2013'],
    dramatized: T(
      '玩家角色合併了索柏與衛生局人員。市府津貼、轉業協助與「一筆小錢」結局是虛構的；真實歷史中並未提供足夠的協助。對話為創作，但切肉叉、五名警員與貝克的描述出自當事人的回憶。',
      'The player combines Soper with health department staff. The allowance, retraining and the "Small Sum" ending are fiction; no adequate support was offered in reality. Dialogue is invented, though the carving fork, the five policemen and Baker\'s description come from the participants\' own accounts.',
      'プレイヤーはソーパーと衛生局職員を合わせた人物です。手当、転職支援、「わずかな予算」の結末は架空で、現実には十分な支援は行われませんでした。会話は創作ですが、肉用フォーク、警官五人、ベーカーの描写は当事者の回想によります。'),
  },
};
