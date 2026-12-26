// Japan — light events. Affectionate office comedy: seals, fax machines, circulating notice boards, convenience stores.
// The joke is always on paperwork, weather or logistics, never on people. No real company or product is named.
import { lightAuthor, C } from '../shared-a.js';

const { LT, list } = lightAuthor('jp');

LT('hanko', 'pref', { tags: 'paperwork' },
  ['居家辦公申請書', 'The telework application', 'テレワーク申請書'],
  ['為了減少進辦公室的人數，縣廳啟用居家辦公。申請書需要課長、次長與部長的印章。三位長官都在居家辦公。',
    'To thin out the office the prefecture introduces working from home. The application needs the seals of the section chief, the deputy director and the director. All three are working from home.',
    '出勤者を減らすため、県庁はテレワークを始めました。申請書には、課長、次長、部長の押印が必要です。三人とも、テレワーク中です。'],
  [C('e', ['改用電子簽核', 'Switch to electronic approval', '電子決裁に切り替える'], ['電子簽核的啟用申請書，需要三個印章', 'The form to activate electronic approval needs three seals', '電子決裁の利用申請書には、押印が三つ要る'], 'm.front-2 trust+.01'),
    C('bike', ['派人騎腳踏車去蓋', 'Send somebody round by bicycle', '自転車で回って押してもらう'], ['那個人今天騎了二十七公里', 'That somebody cycles twenty-seven kilometres today', 'その職員は今日、二十七キロ走った'], 'm.front+1'),
    C('later', ['先上班，事後補件', 'Start now and file the paper afterwards', '先に始めて、書類はあとで出す'], ['事後補件的理由書，也要蓋章', 'The statement of reasons for late filing needs a seal as well', '事後提出の理由書にも、押印が要る'], 'm.coord+1')]);

LT('fax', 'hc', { tags: 'paperwork' },
  ['確認傳真的電話', 'The call to confirm the fax', 'ファクス確認の電話'],
  ['保健所的慣例：傳真發出後，要打電話確認對方收到了。今天下午，傳真機卡紙。確認的電話照常打來了十一通，問的是一份沒有印出來的傳真。',
    'The health centre\'s custom is to telephone after sending a fax to confirm that it arrived. This afternoon the fax machine jams. Eleven confirming calls come in regardless, about faxes that never printed.',
    '保健所の慣例では、ファクスを送ったあと、届いたかどうかを電話で確かめます。今日の午後、ファクスが紙詰まりを起こしました。確認の電話は、いつもどおり十一本かかってきました。印字されなかったファクスについての問い合わせです。'],
  [C('phone', ['既然打來了，就在電話上問內容', 'Since they have rung, take the contents by telephone', 'せっかくの電話なので、内容を口頭で聞き取る'], ['十一份都抄下來了。字很漂亮', 'All eleven are taken down, in a beautiful hand', '十一件すべて書き取った。字はきれいだ'], 'sim.ascertain+.01 m.front+1'),
    C('fix', ['先修傳真機', 'Mend the fax machine first', 'まずファクスを直す'], ['卡住的是一張「傳真機使用注意事項」', 'What jammed it was a sheet headed "Notes on the use of the fax machine"', '詰まっていたのは、「ファクス使用上の注意」の紙だった'], 'm.front-1'),
    C('mail', ['請對方改寄電子郵件', 'Ask them to email instead', 'メールで送り直してもらう'], ['對方回答：那我先傳真通知您，郵件已寄出', 'They answer: then I shall fax to let you know the email has been sent', '相手は答えた。では、メールを送った旨をファクスでお知らせします'], 'm.coord+1')]);

LT('kairanban', 'city', { tags: 'community' },
  ['回覽板', 'The circulating notice board', '回覧板'],
  ['町內會的回覽板是一塊夾著通知的板子，由每一戶看完後送到隔壁。本週的防疫通知從一丁目出發，目前在第十四戶，據說那一家去溫泉旅行了。',
    'The neighbourhood association\'s notice board is a clipboard passed from house to house, each household reading it and taking it next door. This week\'s infection-control notice set out from the first block and is at the fourteenth house, where the family is said to be away at a hot spring.',
    '町内会の回覧板は、お知らせを挟んだ板を、読み終えた家が隣へ届けていく仕組みです。今週の感染対策のお知らせは一丁目を出発し、今は十四軒目にあります。そのお宅は温泉旅行に出かけているそうです。'],
  [C('both', ['回覽板照傳，同時在公布欄與自治會群組貼一份', 'Let the board go round, and post a copy on the notice stand and in the association\'s group chat', '回覧板はそのまま回し、掲示板と自治会のグループにも同じものを出す'], ['第二天，隔壁的奶奶替那一家代簽了', 'Next day the grandmother next door signs on the family\'s behalf', '翌日、隣のおばあさんが、その家の分も代わりに判を押した'], 'trust+.02 sim.ascertain+.01'),
    C('wait', ['等他們回來', 'Wait for them to come home', '帰りを待つ'], ['回覽板上多了一張溫泉饅頭的包裝紙', 'The board comes back with a hot-spring bun wrapper clipped to it', '回覧板には、温泉まんじゅうの包み紙が一枚増えていた'], 'trust+.01'),
    C('skip', ['跳過那一戶', 'Skip that house', 'その家を飛ばす'], ['他們回來後，花了三天追問自己錯過了什麼', 'On their return they spend three days asking what they missed', '帰ってきたその家は、三日かけて、何を見逃したのかを尋ねて回った'], 'trust-.01')]);

LT('konbini', 'hc', { tags: 'food night' },
  ['凌晨兩點的關東煮', 'Oden at two in the morning', '午前二時のおでん'],
  ['保健所對面的便利商店，店長發現最近每天凌晨兩點都有同一批人來買關東煮。今天他把蘿蔔留了十二塊，還附了一張紙條：「辛苦了，湯可以多加。」',
    'The manager of the convenience store opposite the health centre has noticed the same people coming in for oden at two each morning. Today he has kept back twelve pieces of radish and left a note: "Thank you for your work. Extra broth is allowed."',
    '保健所の向かいのコンビニの店長は、このところ毎晩午前二時に、同じ顔ぶれがおでんを買いに来ることに気づきました。今日は大根を十二個取り置き、メモを添えています。「お疲れさまです。つゆは多めにどうぞ」。'],
  [C('thanks', ['全課寫一張感謝卡', 'The whole section signs a card of thanks', '課の全員で、お礼のカードを書く'], ['卡片被貼在收銀機旁邊，直到現在', 'The card is still taped up beside the till', 'カードは今も、レジの横に貼ってある'], 'm.front-3 trust+.01'),
    C('rota', ['排一張買宵夜的輪值表', 'Draw up a rota for fetching supper', '夜食の買い出し当番表を作る'], ['輪值表需要課長的印章', 'The rota needs the section chief\'s seal', '当番表には、課長の押印が要る'], 'm.front-2'),
    C('egg', ['蘿蔔很好，但請問蛋還有嗎', 'The radish is excellent, but is there any egg left', '大根はありがたい。ところで、卵は残っていますか'], ['店長說：蛋是一點補貨', 'The manager says: eggs are restocked at one', '店長は言う。卵の補充は一時です'], 'm.front-2')]);

LT('ghost_room', 'pref', { tags: 'haunted lodging' },
  ['沒有人訂的那間房', 'The room nobody books', '誰も予約しない部屋'],
  ['縣租下一間老旅館當隔離住宿。老闆娘交接時特別交代：二樓最裡面那間「請不要用」，因為半夜走廊的感應燈會自己亮。後勤人員量了一下：那間房的窗框有縫，風一吹，窗簾就會動。',
    'The prefecture leases an old inn as isolation lodging. Handing over, the landlady asks particularly that the end room on the first floor "not be used", because at night the corridor\'s sensor light comes on by itself. The logistics officer takes a measurement: the window frame in that room has a gap, and when the wind blows the curtain moves.',
    '県は、古い旅館を隔離用の宿泊施設として借り上げました。引き継ぎのとき、おかみさんが念を押します。二階のいちばん奥の部屋は「使わないでください」。夜中に、廊下の人感センサーの明かりがひとりでにつくからです。ロジ担当が測ってみました。その部屋の窓枠にはすき間があり、風が吹くとカーテンが揺れます。'],
  [C('fix', ['把窗縫補起來', 'Seal the gap', '窓のすき間をふさぐ'], ['燈不亮了。老闆娘還是在門口放了一小碟鹽', 'The light stays off. The landlady puts a small dish of salt at the door all the same', '明かりはつかなくなった。それでもおかみさんは、戸口に小皿の盛り塩を置いた'], 'sim.quarantine_fix+1 trust+.01'),
    C('respect', ['尊重老闆娘，那間不用', 'Respect her wishes and leave the room empty', 'おかみさんの意向を尊重し、その部屋は使わない'], ['少一間房。換氣最好的就是那一間', 'One room fewer. It was the best ventilated of all', '一部屋減った。換気がいちばん良いのは、その部屋だった'], 'trust+.02'),
    C('store', ['拿來放防護衣', 'Use it to store protective clothing', '防護服の保管に使う'], ['半夜，白色的防護衣掛在窗邊，被路過的人看到了', 'At night somebody passing sees white suits hanging at the window', '夜中、窓辺につるした白い防護服を、通りがかりの人が見てしまった'], 'info+.01 m.front-1')]);

LT('mascot', 'pref', { tags: 'comms committee' },
  ['洗手吉祥物', 'The hand-washing mascot', '手洗いのゆるキャラ'],
  ['宣導洗手需要一個吉祥物。設計委員會開了四次會，目前的方案是一塊有手有腳的肥皂。農政課希望牠頭上戴著本縣特產的柿子；觀光課希望牠泡在溫泉裡。',
    'Promoting hand washing calls for a mascot. The design committee has met four times, and the current proposal is a bar of soap with arms and legs. The agriculture section wants it to wear the prefecture\'s famous persimmon on its head. The tourism section wants it sitting in a hot spring.',
    '手洗いの啓発には、ゆるキャラが必要です。デザイン委員会は四回開かれ、今の案は、手足のついたせっけんです。農政課は、県特産の柿を頭に載せてほしいと言います。観光課は、温泉につかっていてほしいと言います。'],
  [C('all', ['全部加上去', 'Add everything', '全部載せる'], ['一塊戴著柿子、泡在溫泉裡的肥皂。孩子們很喜歡', 'A bar of soap in a hot spring with a persimmon on its head. The children love it', '柿を載せて温泉につかるせっけん。子どもたちには大人気だ'], 'trust+.02 info-.01', { cost: [1, 0] }),
    C('plain', ['維持一塊單純的肥皂', 'Keep it a plain bar of soap', 'ただのせっけんのままにする'], ['第五次會議', 'A fifth meeting', '五回目の会議'], 'm.coord+1'),
    C('kids', ['請小學生畫', 'Ask primary school pupils to draw it', '小学生に描いてもらう'], ['入選作品是一隻在洗手的熊。沒有人反對熊', 'The winner is a bear washing its hands. Nobody objects to a bear', '選ばれたのは、手を洗うクマだった。クマに反対する人はいない'], 'trust+.02')]);

LT('taiso', 'mhlw', { tags: 'office' },
  ['對策本部的廣播體操', 'Radio exercises at headquarters', '対策本部のラジオ体操'],
  ['對策本部連續開了二十天。一位資深職員提議每天下午三點全員做廣播體操。提案在會議上無異議通過，因為沒有人有力氣反對。',
    'The response headquarters has sat for twenty days without a break. A senior official proposes radio exercises for all at three each afternoon. The proposal is carried without objection, since nobody has the strength to object.',
    '対策本部は、二十日間休みなく続いています。あるベテラン職員が、毎日午後三時に全員でラジオ体操をしようと提案しました。提案は異議なく通りました。反対する元気のある人が、いなかったからです。'],
  [C('do', ['照做', 'Do them', 'やる'], ['第二節的跳躍，樓下的統計課來抗議了', 'At the jumping in the second set, the statistics section downstairs comes up to complain', '第二の跳躍のところで、下の階の統計課から苦情が来た'], 'm.front-3'),
    C('seated', ['改成坐著做的版本', 'Do the seated version', '座ってできる版にする'], ['有三個人做到睡著', 'Three people fall asleep doing it', '三人が、体操をしながら眠ってしまった'], 'm.front-2'),
    C('nap', ['改成十五分鐘午睡', 'Make it a fifteen-minute nap instead', '十五分の昼寝に変える'], ['全票通過', 'Carried unanimously', '全会一致で可決'], 'm.front-4')]);

LT('pineapple', 'mhlw', { tags: 'taiwan easter-egg' },
  ['來自台灣的鳳梨酥', 'Pineapple cakes from Taiwan', '台湾からのパイナップルケーキ'],
  ['台灣疾管署的聯絡官寄來三盒鳳梨酥，附一張寫著「加油」的卡片。對策本部有六個課、四十一個人、三十六塊鳳梨酥。總務課開始起草分配要領。',
    'Taiwan CDC\'s liaison officer sends three boxes of pineapple cakes with a card that says "jiayou". The headquarters has six sections, forty-one people and thirty-six cakes. General affairs begins drafting distribution guidelines.',
    '台湾の疾病管制署の連絡官から、パイナップルケーキが三箱届きました。「加油」と書いたカードが添えてあります。対策本部には六つの課、四十一人、ケーキは三十六個。総務課が、配分要領の起案を始めました。'],
  [C('night', ['全部留給夜班', 'Keep them all for the night shift', 'すべて夜勤に回す'], ['夜班正好三十六人次', 'The night shift comes to exactly thirty-six', '夜勤は、延べでちょうど三十六人だった'], 'm.front-3 m.share+2'),
    C('half', ['切半', 'Cut them in half', '半分に切る'], ['切鳳梨酥用的是量體溫的那把尺', 'The cakes are cut along the ruler used for the temperature charts', '切るのに使ったのは、体温表の線を引く定規だ'], 'm.front-2 m.share+2'),
    C('reply', ['先回禮再說', 'Send a return gift first', 'まずお返しを送る'], ['回禮是羊羹。對方的課有四十四個人，羊羹切成四十四片', 'The return gift is yokan. Their section has forty-four people, and it is cut into forty-four slices', 'お返しは、ようかん。先方の課は四十四人で、ようかんは四十四切れになった'], 'm.share+4 sol+.01', { cost: [1, 0] })]);

export const LIGHT = list;
export default list;
