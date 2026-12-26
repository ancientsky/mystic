// Korea — light events. The comedy of speed (laboratory turnaround), delivery data, alert texts and office dinners.
// The joke is on systems and logistics, never on people. No real company, app or product is named.
import { lightAuthor, C } from '../shared-a.js';

const { LT, list } = lightAuthor('kr');

LT('ppalli', 'kdca', { tags: 'lab speed' },
  ['再快一點', 'A little faster', 'もう少し早く'],
  ['檢驗結果從二十四小時縮到六小時之後，記者會上有人問：為什麼不是四小時？檢驗室主任說，可以，只要技師不睡覺。技師們正在看直播。',
    'With laboratory results down from twenty-four hours to six, somebody at the briefing asks why it is not four. The laboratory director says it could be, if the technicians did not sleep. The technicians are watching the broadcast.',
    '検査結果が二十四時間から六時間に縮まると、会見で質問が出ました。なぜ四時間ではないのですか。検査室長は答えます。できます。技師が眠らなければ。技師たちは、中継を見ています。'],
  [C('sleep', ['回答：六小時，而且技師有睡', 'Answer: six hours, and the technicians have slept', '六時間です。そして技師は眠っています、と答える'], ['技師休息室裡有人鼓掌', 'There is applause in the technicians\' rest room', '技師の休憩室で、拍手が起きた'], 'm.front-3 cred+.01'),
    C('five', ['答應五小時', 'Promise five hours', '五時間と約束する'], ['隔天的問題是：為什麼不是四小時半', 'Next day\'s question: why not four and a half', '翌日の質問は、「なぜ四時間半ではないのか」だった'], 'm.front+3 sim.ascertain+.01'),
    C('tour', ['邀請記者來看一輪檢驗', 'Invite the reporters to watch one run', '記者を招いて、検査の一工程を見てもらう'], ['看完之後，沒有人再問了', 'After watching, nobody asks again', '見終わったあと、同じ質問をする人はいなかった'], 'trust+.02 m.front-1')]);

LT('chimaek', 'kdca', { tags: 'modelling data' },
  ['炸雞外送指數', 'The fried-chicken delivery index', 'フライドチキン配達指数'],
  ['模型組發現，炸雞配啤酒的外送量比任何移動數據都更早反映「大家今晚待在家」。他們想把它放進預測模型。唯一的問題是：有球賽的晚上，指數會爆表，而且與疫情無關。',
    'The modelling team finds that deliveries of fried chicken and beer show "everybody is staying in tonight" earlier than any mobility data. They want it in the forecasting model. The one difficulty: on nights with a match the index goes off the scale for reasons unconnected with the outbreak.',
    'モデル班は、フライドチキンとビールの配達量が、どの移動データよりも早く「今夜は皆、家にいる」ことを映し出すと気づきました。予測モデルに組み込みたい考えです。問題は一つ。試合のある夜は、流行と関係なく指数が振り切れます。'],
  [C('adjust', ['加入球賽日程做校正', 'Add the fixture list as a correction', '試合日程を補正項として加える'], ['模型的輸入變數多了一項：「國家隊有沒有比賽」', 'The model gains an input: "Is the national team playing?"', 'モデルの入力に、一項目が加わった。「代表戦があるか」'], 'sim.ascertain+.02 cred+.01'),
    C('paper', ['寫成論文', 'Write it up', '論文にまとめる'], ['審稿人的意見：請補充醬料口味的分層分析', 'The reviewer asks for a stratified analysis by sauce', '査読者の意見。たれの味による層別解析を追加されたい'], 'cred+.01 m.front+1'),
    C('order', ['先訂一份來驗證', 'Order some, by way of validation', '検証のため、まず一つ注文する'], ['驗證了三次', 'It is validated three times', '検証は三回行われた'], 'm.front-3', { cost: [1, 0] })]);

LT('alerts', 'cdsc', { tags: 'comms alerts' },
  ['十四則災難簡訊', 'Fourteen emergency alerts', '緊急速報十四通'],
  ['中央災難安全對策本部開會時，全場的手機同時響了。各地方政府各自發送災難簡訊，今天下午到目前為止是十四則，其中三則是鄰市的。有人把手機調成靜音，然後錯過了地震通知。',
    'In the middle of a meeting of the disaster headquarters every telephone in the room sounds at once. Local governments each send their own emergency alerts: fourteen so far this afternoon, three of them from neighbouring cities. Somebody silences a telephone and then misses the earthquake notice.',
    '中央災難安全対策本部の会議中、部屋じゅうの携帯電話が一斉に鳴りました。自治体がそれぞれ緊急速報を送っていて、今日の午後だけで十四通。うち三通は隣の市からです。マナーモードにした人が、そのあとの地震の通知を見逃しました。'],
  [C('rule', ['訂發送準則：一天上限、夜間限緊急', 'Set rules: a daily cap, and emergencies only at night', '送信の基準を作る。一日の上限を設け、夜間は緊急のものに限る'], ['準則公布的通知，是用災難簡訊發的', 'The rules are announced by emergency alert', '基準を知らせる通知は、緊急速報で送られた'], 'trust+.02 info-.01 m.coord+1'),
    C('merge', ['合併成每天一則摘要', 'Merge them into one daily digest', '一日一通の要約にまとめる'], ['摘要太長，被分成三則', 'The digest is too long and goes out in three parts', '要約が長すぎて、三通に分かれた'], 'trust+.01'),
    C('leave', ['維持現狀', 'Leave it', '現状のままにする'], ['第十五則', 'A fifteenth', '十五通目'], 'fat+.01')]);

LT('ghost_ward', 'hosp', { tags: 'haunted ward' },
  ['空病房的呼叫鈴', 'The call bell in an empty room', '空き病室のナースコール'],
  ['封閉中的八樓病房，凌晨三點，護理站的呼叫燈亮了：八一四號房，第四床。那一層樓沒有病人。值班的護理師們看著彼此。工務課白天來查：床墊下的離床感應器受潮短路。',
    'On the closed eighth-floor ward, at three in the morning, a call light comes on at the nursing station: room 814, bed four. There are no patients on the floor. The nurses on duty look at one another. Engineering comes by day: the bed-exit sensor under the mattress has shorted with damp.',
    '閉鎖中の八階の病棟。午前三時、ナースステーションのコールが光りました。八一四号室、四番ベッド。この階に患者はいません。当直の看護師たちは顔を見合わせます。昼間、施設課が調べに来ました。マットレスの下の離床センサーが、湿気でショートしていました。'],
  [C('fix', ['換掉感應器', 'Replace the sensor', 'センサーを交換する'], ['燈不亮了。夜班還是兩個人一起去巡那一間', 'The light stays off. The night shift still checks that room in pairs', 'ランプは消えた。夜勤は今も、あの部屋を二人一組で見回る'], 'm.front-1 trust+.01'),
    C('pair', ['規定夜間巡房兩人一組', 'Rule that night rounds are done in pairs', '夜の見回りは二人一組と決める'], ['這條規定在感染管制上也是對的', 'The rule happens to be sound infection control as well', 'この決まりは、感染管理の面でも正しい'], 'sim.ipc+1 m.front+1'),
    C('log', ['記入異常事件簿', 'Enter it in the incident log', '異常の記録簿に書く'], ['事件類別欄填的是「設備」。有人用鉛筆在旁邊畫了一個小小的問號', 'The category given is "equipment". Somebody has pencilled a very small question mark beside it', '区分の欄は「設備」。その横に、誰かが鉛筆で小さな疑問符を書いた'], 'm.front-1')]);

LT('hoesik', 'sido', { tags: 'office dinner' },
  ['聚餐', 'The team dinner', '会食'],
  ['道廳的防疫課連續加班三週，課長想請大家吃一頓烤肉慰勞。問題是，本課上週才發文請全道的公務員暫停聚餐。',
    'The province\'s disease-control section has worked late for three weeks and the section chief would like to treat everyone to barbecue. The difficulty is that this very section wrote last week asking every civil servant in the province to suspend group dinners.',
    '道庁の防疫課は、三週間続けて残業しています。課長は、慰労に焼き肉をごちそうしたいと考えています。困ったことに、道内の公務員に会食の自粛を求める文書を先週出したのは、この課です。'],
  [C('box', ['改訂烤肉便當，各自在座位上吃', 'Order barbecue lunch boxes to be eaten at desks', '焼き肉弁当を取り、各自の席で食べる'], ['便當很好吃。少了剪肉的聲音，有點寂寞', 'The boxes are very good. It is a little lonely without the sound of scissors on meat', '弁当はおいしい。肉を切るはさみの音がないのが、少しさびしい'], 'm.front-3 cred+.01', { cost: [1, 0] }),
    C('later', ['記在帳上，疫情結束後補', 'Put it on account for when this is over', '貸しにしておき、流行が終わってからにする'], ['白板的角落寫著：「烤肉 ×1（課長請）」', 'In a corner of the whiteboard: "Barbecue ×1 (section chief paying)"', 'ホワイトボードの隅に書いてある。「焼き肉×一（課長のおごり）」'], 'm.front-1'),
    C('leave', ['提早一小時下班', 'Send everyone home an hour early', '一時間早く帰らせる'], ['最受歡迎的選項', 'The most popular option', 'いちばん喜ばれた選択肢'], 'm.front-4')]);

LT('kimjang', 'phc', { tags: 'community food' },
  ['醃泡菜的季節', 'Kimchi-making season', 'キムジャンの季節'],
  ['十一月是各家醃過冬泡菜的時候。里的婦女會想替自主隔離的獨居長者醃一批，需要保健所的同意：四十個人、三百顆白菜、一個活動中心。',
    'November is when every household makes its winter kimchi. The village women\'s association wants to make a batch for old people living alone in self-quarantine and needs the health centre\'s consent: forty people, three hundred cabbages and one community hall.',
    '十一月は、どの家でも冬越しのキムチを漬ける時期です。里の婦人会は、自宅隔離中の独り暮らしのお年寄りのために漬けたいと考えていて、保健所の了承が必要です。四十人、白菜三百個、集会所一つ。'],
  [C('outdoor', ['同意，改在戶外停車場，分四班', 'Agree, in the car park outdoors and in four shifts', '了承する。屋外の駐車場で、四班に分けて行う'], ['保健所長也被分配了二十顆白菜', 'The health centre director is allotted twenty cabbages of his own', '保健所長にも、白菜二十個が割り当てられた'], 'trust+.03 sim.quarantine_fix+1'),
    C('buy', ['由公所購買現成的配送', 'Have the office buy ready-made and deliver it', '役所が市販のものを買って届ける'], ['長輩們很客氣地說：「也不錯。」', 'The old people say, very politely: "It is not bad either"', 'お年寄りたちは、ていねいに言った。「これも悪くないですね」'], 'trust+.01', { cost: [1, 0] }),
    C('no', ['今年暫停', 'Not this year', '今年は見送る'], ['會長的沉默很長', 'The chairwoman is silent for a long time', '会長の沈黙は長かった'], 'trust-.02')]);

LT('lift', 'hosp', { tags: 'theatre' },
  ['電梯按鈕', 'The lift buttons', 'エレベーターのボタン'],
  ['醫院電梯的按鈕上貼了抗菌膜，旁邊放了一盒牙籤讓人戳按鈕，再旁邊放了一個丟牙籤的盒子。感染管制室的人算了一下：碰到牙籤盒的人，比碰到按鈕的人多。',
    'The hospital\'s lift buttons have antimicrobial film on them, beside it a box of toothpicks for pressing the buttons, and beside that a box for used toothpicks. Infection control does the sum: more people touch the toothpick box than ever touched the buttons.',
    '病院のエレベーターのボタンには、抗菌フィルムが貼られています。横には、ボタンを押すためのつまようじの箱。その隣に、使ったつまようじを捨てる箱。感染管理室が数えてみました。つまようじの箱に触る人のほうが、ボタンに触る人より多くなっています。'],
  [C('gel', ['全部撤掉，換成乾洗手', 'Take it all away and put up hand rub', 'すべて撤去し、手指消毒剤を置く'], ['有人問牙籤去哪了', 'Somebody asks where the toothpicks went', 'つまようじはどこへ行ったのか、と尋ねる人がいた'], 'sim.ipc+1 sim.theatre-1'),
    C('keep', ['留著，大家安心', 'Keep it: people feel safer', 'そのままにする。皆が安心するので'], ['牙籤一天用掉兩千支', 'Two thousand toothpicks a day', 'つまようじは一日二千本なくなる'], 'sim.theatre+1 trust+.01'),
    C('elbow', ['貼一張「請用手肘」的圖', 'Put up a picture saying "please use your elbow"', '「ひじで押してください」の絵を貼る'], ['圖裡的小人姿勢很難模仿', 'The little figure\'s posture is hard to copy', '絵の中の小さな人の姿勢は、まねしにくい'], 'sim.theatre-1')]);

LT('bubble_tea', 'kdca', { tags: 'taiwan easter-egg' },
  ['台灣同行的伴手禮', 'A present from the Taiwanese colleagues', '台湾の仲間からの手土産'],
  ['來交流的台灣流行病學調查人員帶了一箱茶包與一袋黑糖粉圓，說是「熬夜用的」。流行病學調查班沒有人煮過粉圓。說明書是中文的。',
    'Field epidemiologists visiting from Taiwan have brought a box of tea bags and a sack of brown-sugar tapioca pearls, "for the late nights". Nobody in the investigation team has ever cooked tapioca. The instructions are in Chinese.',
    '交流に来た台湾の実地疫学の担当者が、ティーバッグ一箱と黒糖タピオカ一袋を持ってきました。「夜更かし用です」。疫学調査班に、タピオカをゆでたことのある人はいません。説明書は中国語です。'],
  [C('ask', ['請對方視訊教學', 'Ask them for a lesson by video call', 'ビデオ通話で作り方を教わる'], ['教學三十分鐘，其中二十五分鐘在聊接觸者追蹤', 'A thirty-minute lesson, twenty-five of them about contact tracing', '三十分のレッスンのうち二十五分は、接触者追跡の話だった'], 'm.share+3 m.front-2 sol+.01'),
    C('try', ['自己試', 'Have a go', '自分たちで試す'], ['第一鍋變成一整塊。第二鍋很成功', 'The first pan sets solid. The second is a success', '一回目はひとかたまりになった。二回目はうまくいった'], 'm.front-2'),
    C('return', ['回贈柚子茶', 'Send citron tea in return', 'お返しに柚子茶を送る'], ['對方回信：「這個也很適合熬夜。」', 'The reply: "This suits late nights as well"', '返信が来た。「これも夜更かしに合いますね」'], 'm.share+3', { cost: [1, 0] })]);

export const LIGHT = list;
export default list;
