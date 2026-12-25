// Frontline vignettes, first person: Regional Control Centre field staff. Part A: calls, interviews, tracing.
import { E, C } from '../dsl.js';

export const FRONTLINE_A = [
  E('f_night_call', '0-3', 'any', { pov: 'epi_physician', r: 'central', tags: 'notification hospital', w: 2 },
    ['凌晨兩點十七分', 'Seventeen past two', '午前二時十七分'],
    ['手機在枕頭邊震動，是中部某醫學中心的感染科總醫師。「學長，我有一個病人，條件差一項，不符合通報定義，可是我覺得怪。」我坐在床沿，聽得見他身後監視器的聲音。三天高燒、肺部浸潤、沒有旅遊史，職業欄空白。通報定義是我們自己訂的，每一個字我都背得出來。',
      'The phone shakes beside my pillow. It is the chief infectious disease resident at a medical centre in central Taiwan. "I have a patient who misses the reporting definition by one criterion. But something is off." I sit on the edge of the bed and hear the monitor behind his voice. Three days of high fever, infiltrates, no travel, occupation left blank. We wrote that definition ourselves. I know it by heart.',
      '枕元で携帯が震えました。中部の医学センターの感染症科チーフレジデントです。「先生、届出基準に一項目だけ足りない患者がいるんです。でも、何か変なんです」。ベッドの端に座ると、彼の背後のモニター音が聞こえます。三日間の高熱、肺の浸潤影、渡航歴なし、職業欄は空白。あの基準は私たちが作りました。一字一句、暗記しています。'],
    [
      C('test', ['以「醫師高度懷疑」專案採檢，我現在就聯絡送驗', 'Accept it on clinical suspicion; I arrange the courier now', '「医師の強い疑い」として特例で検査し、今すぐ搬送を手配する'], ['實驗室會問我為什麼，我得有答案', 'The laboratory will ask why, and I will need an answer', '検査室に理由を聞かれます。答えが必要です'], 'asc:14@r data+3 burn+2', { sets: 'trusted_hunch' }),
      C('ask', ['先請他問清楚職業和同住者，天亮再決定', 'Ask him to find out occupation and household; decide at dawn', '職業と同居者を確認してもらい、夜明けに判断する'], ['四個小時，換一條完整的線索', 'Four hours for a complete lead', '四時間と引き換えに、確かな手がかりを得ます'], 'data+2 p(.3){seed+6@t}{asc:10@r}'),
      C('rule', ['不符合定義，請他持續觀察', 'It does not meet the definition; ask him to observe', '基準に合わないため、経過観察を求める'], ['我照規定回答，然後再也睡不著', 'I answer by the book, and do not sleep again', '規定どおりに答え、それきり眠れませんでした'], 'seed+12@t data-1', { sets: 'missed_hunch' }),
    ]),

  E('f_blank_two_hours', '1-4', 'any', { pov: 'investigator', r: 'taipei', tags: 'interview concealment', w: 2 },
    ['空白的兩個小時', 'The missing two hours', '空白の二時間'],
    ['第三次通話。他說週四下班後「直接回家」，可是悠遊卡在另一個方向的捷運站刷出，中間有兩個小時沒有著落。他的聲音變得很有禮貌，太有禮貌了。電話那頭有碗盤聲，還有人問「誰啊」。我忽然明白，他不是在騙我，是在騙坐在他旁邊的那個人。',
      'Third call. He says he went straight home on Thursday, but his travel card tapped out at a station in the opposite direction, and two hours are unaccounted for. His voice has become polite, too polite. I hear dishes, and someone asking who it is. It dawns on me that he is not lying to me. He is lying to the person sitting beside him.',
      '三度目の電話です。木曜は「まっすぐ帰宅した」と言いますが、交通カードは反対方向の駅の改札を出ていて、二時間が空白です。声が丁寧になりました。丁寧すぎるほどに。食器の音がして、誰かが「どなた？」と尋ねています。ふと気づきました。彼が嘘をついている相手は私ではなく、隣に座る人なのです。'],
    [
      C('sms', ['掛掉，傳簡訊：「方便一個人說話時打給我，我只問地點，不問原因」', 'Hang up and text: "Call when you are alone. I ask where, never why."', '電話を切り「お一人のときにお電話ください。伺うのは場所だけです。理由は聞きません」と送る'], ['我在賭他會打來', 'I am betting that he calls', '折り返しがあることに、賭けます'], 'p(.75){asc:21@r data+5 trust+.01@t}{seed+8@t}', { sets: 'ask_where_not_why' }),
      C('law', ['提醒依法須據實陳述，否則可處罰鍰', 'Remind him that the law requires a truthful answer, with a fine', '法律上、事実を述べる義務があり、罰金もあると告げる'], ['他會說出一個地點，不一定是真的', 'He will give me a place, not necessarily the true one', '場所は答えるでしょう。本当とは限りません'], 'data-2 seed+5@t burn+1'),
      C('cctv', ['請衛生局協調調閱車站周邊監視器', 'Ask the health bureau to obtain footage near the station', '衛生局に駅周辺の監視カメラの確認を依頼する'], ['找得到路線，找不到信任', 'It finds the route, not the trust', '経路はわかります。信頼は得られません'], 'data+3 priv+4 burn+2'),
    ]),

  E('f_gray_contact', '1-4', 'respiratory contact', { pov: 'investigator', r: 'kaoping', tags: 'contact-definition', w: 1.5 },
    ['十四分鐘', 'Fourteen minutes', '十四分'],
    ['接觸者的定義是十五分鐘。她在個案對面坐了十四分鐘，兩人都脫了口罩喝咖啡，這是店家監視器上的時間。她是單親媽媽，在加工出口區做時薪，隔離十四天等於少一個月房租。她問我：「小姐，那一分鐘是你決定的，對不對？」',
      'A contact is defined at fifteen minutes. She sat opposite the case for fourteen, both unmasked over coffee, according to the shop camera. She is a single mother on hourly pay in the export processing zone, and two weeks in isolation means a month\'s rent. She asks me: "That one minute is yours to decide, isn\'t it?"',
      '濃厚接触者の定義は十五分です。彼女が向かいに座っていたのは、店のカメラによれば十四分。二人ともマスクを外してコーヒーを飲んでいました。彼女はひとり親で、加工輸出区の時給の仕事をしています。二週間の隔離は、一か月分の家賃を失うことを意味します。彼女が私に聞きました。「その一分は、あなたが決めるんですよね」。'],
    [
      C('isolate', ['列為接觸者，並當場陪她填補償與急難申請', 'List her as a contact and fill in the aid forms with her on the spot', '接触者とし、その場で補償と緊急支援の申請を一緒に書く'], ['病毒不看碼表，房東也不看', 'The virus carries no stopwatch, nor does the landlord', 'ウイルスは時計を見ません。大家も見ません'], 'asc:10@t trust+.02@t burn+2', { cost: [1, 0] }),
      C('self', ['改列自主健康管理，第三天與第七天採檢', 'Self-monitoring, with tests on days three and seven', '自主健康管理とし、三日目と七日目に検査する'], ['我在表格備註欄寫了很長一段', 'I write a long paragraph in the remarks box', '備考欄に、長い一段落を書きました'], 'p(.2){seed+5@t data-1}{trust+.02@t}'),
      C('rule', ['十四分鐘就是不到十五分鐘，不列', 'Fourteen is less than fifteen; leave her off', '十四分は十五分未満。対象外とする'], ['她說謝謝，我希望我是對的', 'She thanks me. I hope I am right', '彼女は礼を言いました。正しい判断であることを願います'], 'p(.35){seed+9@t}{data+1}'),
    ]),

  E('f_interpreter', '1-4', 'any', { pov: 'investigator', r: 'north', tags: 'migrant interpretation', w: 2 },
    ['仲介翻譯的那句話', 'What the broker translated', '仲介業者が訳した一言'],
    ['宿舍交誼廳，越南籍作業員說了將近一分鐘，仲介翻成一句：「他說沒有不舒服。」我聽不懂越南語，但聽得懂「一分鐘」和「一句話」的差別。他一直看著自己的手機，不看我。牆上貼著中文公告：發燒請假者當月無全勤獎金。',
      'The dormitory lounge. The Vietnamese operator speaks for almost a minute, and the labour broker renders it as one sentence: "He says he feels fine." I do not understand Vietnamese, but I understand the difference between a minute and a sentence. He keeps looking at his phone, not at me. On the wall is a notice in Chinese: anyone taking fever leave loses the attendance bonus for the month.',
      '寮の談話室です。ベトナム籍の作業員が一分近く話し、仲介業者は一言に訳しました。「体調は悪くないそうです」。ベトナム語はわかりませんが、一分と一言の違いはわかります。彼は私を見ず、ずっと携帯を見ています。壁には中国語の掲示がありました。「発熱で休んだ者は当月の皆勤手当なし」。'],
    [
      C('line', ['請仲介離開，改用 1955 專線通譯三方通話', 'Ask the broker to step out and use the 1955 hotline interpreter', '仲介業者に席を外してもらい、1955ホットラインの通訳を入れる'], ['重問一次，從「你吃飯了沒」開始', 'Start again, from "Have you eaten?"', '「ご飯は食べましたか」から、もう一度聞き直します'], 'asc:21@t data+5 trust+.03@t', { sets: 'real_interpreter', next: 'f_twenty_eight@5' }),
      C('test', ['不問了，全棟採檢', 'Stop asking and test the whole building', '質問はやめ、寮全体を検査する'], ['檢體不需要翻譯，但接觸史需要', 'A swab needs no translation; a contact history does', '検体に通訳は要りませんが、接触歴には要ります'], 'asc:14@t burn+4 data+1', { cost: [2, 0] }),
      C('accept', ['照仲介翻譯記錄', 'Record what the broker said', '仲介業者の訳どおりに記録する'], ['表格填滿了，沒有一格是真的', 'The form is full and none of it is true', '用紙は埋まりました。真実は一つもありません'], 'seed+14@t data-5'),
    ]),

  E('f_twenty_eight', '1-5', 'any', { pov: 'investigator', r: 'north', tags: 'migrant undocumented', chain: true },
    ['第二十八個人', 'The twenty-eighth person', '二十八人目'],
    ['通譯轉述：宿舍登記二十七人，實際住了二十八個。多出來的那位是失聯移工，上週發燒，前天半夜走了，沒有人知道去哪裡，或者沒有人敢說。照規定，我得知失聯者應通報。可是我一通報，這棟樓從明天起不會再有人跟我說任何話。',
      'Through the interpreter it comes out: twenty-seven are registered in the dormitory, and twenty-eight live there. The extra one is an undocumented worker who had a fever last week and left in the middle of the night two days ago. Nobody knows where, or nobody dares to say. I am expected to report undocumented workers. If I do, no one in this building will tell me anything from tomorrow on.',
      '通訳を通じてわかりました。寮の登録は二十七人、実際に住んでいたのは二十八人。もう一人は失踪移工で、先週発熱し、おとといの夜中に出て行ったといいます。行き先は誰も知らない。あるいは、誰も言えない。規定では、失踪者を知れば通報することになっています。でも通報すれば、明日からこの建物の誰一人、私に口をきかなくなるでしょう。'],
    [
      C('health', ['託同鄉傳話：採檢與治療不通報身分，我在診所等', 'Pass word through friends: testing and care without reporting status; I will wait at the clinic', '同郷の人に伝言を頼む：検査と治療で身分は通報しない。診療所で待つ、と'], ['我需要上面有人替這句話撐腰', 'I need someone above me to stand behind that sentence', 'この言葉を、上の誰かに支えてもらう必要があります'], 'p(.65){asc:21@r trust+.04@t data+4}{seed+7@t}', { cost: [0, 2], sets: 'no_status_care' }),
      C('report', ['依規定通報移民署', 'Report to the immigration agency as required', '規定どおり移民署に通報する'], ['程序完成，線索也完成了', 'The procedure is finished, and so is the lead', '手続きは終わり、手がかりもそこで終わります'], 'seed+18@r trust-.04@t data-4'),
      C('note', ['在報告裡寫：「可能尚有未登記接觸者一名」', 'Write in the report: "possibly one unregistered contact"', '報告書に「未登録の接触者が一名いる可能性」と記す'], ['把難題，用正確的格式交給下一位', 'Hands the problem on in the correct format', '難題を、正しい書式で次の人に渡します'], 'data+1 seed+10@r'),
    ]),

  E('f_street', '1-4', 'respiratory contact', { pov: 'investigator', r: 'taipei', c: 'TPE', tags: 'homeless vulnerable', w: 1.5 },
    ['沒有居，怎麼居家隔離', 'Home isolation without a home', '家のない人の在宅隔離'],
    ['車站東側的柱子旁，他把紙板摺得整整齊齊。他是接觸者，沒有手機，沒有地址，身分證在五年前的某個公園裡弄丟了。通知書上「隔離地點」那一欄，我寫不下去。他很客氣地幫我想辦法：「不然你寫這根柱子？我都在這裡，很準時。」',
      'By a pillar on the east side of the station he has folded his cardboard very neatly. He is a contact. No phone, no address, his ID card lost in some park five years ago. On the notice there is a box for "place of isolation," and I cannot fill it in. He tries politely to help: "Why not write this pillar? I am always here. Very punctual."',
      '駅の東側の柱のそばで、その人は段ボールをきちんとたたんでいました。濃厚接触者です。携帯電話も住所もなく、身分証は五年前にどこかの公園でなくしたそうです。通知書の「隔離場所」の欄が、私には書けません。その人は丁寧に助け舟を出してくれました。「この柱って書いたらどうですか。いつもここにいますよ、時間どおりに」。'],
    [
      C('room', ['協調集中檢疫所床位，並請熟識的社工同行', 'Arrange a place at a quarantine site, with a social worker he knows', '集中検疫所の部屋を手配し、顔なじみのソーシャルワーカーに同行してもらう'], ['他只問了一件事：紙板可以帶嗎', 'He asks only one thing: can the cardboard come', '聞かれたのは一つだけ。段ボールは持って行けますか、と'], 'trust+.02@t asc:10@t burn+2', { cost: [1, 0], sets: 'cardboard_too' }),
      C('daily', ['每天早晚到柱子旁量體溫', 'Come to the pillar twice a day to take his temperature', '毎日朝夕、柱のそばまで体温を測りに行く'], ['我成了他的手機', 'I become his phone', '私が、その人の電話になります'], 'burn+3 data+1 p(.25){seed+6@t}{trust+.02@t}'),
      C('move', ['請警察協助勸離', 'Ask the police to move him on', '警察に立ち退きを促してもらう'], ['名單上少了一個接觸者，因為找不到了', 'One contact fewer, because he cannot be found', '接触者が一人減ります。見つからなくなるからです'], 'seed+8@t trust-.02@t'),
    ]),

  E('f_grandpa_alone', '1-5', 'respiratory', { pov: 'investigator', r: 'south', c: 'YUN CYQ', tags: 'elderly isolation', w: 1.5 },
    ['阿公家的收音機', "Grandpa's radio", 'おじいさんのラジオ'],
    ['居家隔離第六天，八十四歲，一個人住三合院。每天早上十點我打電話關懷，他都說「很好、很好」。今天沒有人接。衛生所的護理師在二十分鐘車程外，手上還有七戶。我從電腦裡聽著昨天的通話錄音，背景有收音機的歌仔戲，而今天那支電話一直響、一直響。',
      'Day six of home isolation. Eighty-four, living alone in an old courtyard house. Every morning at ten I call to check on him and he says, "Fine, fine." Today no one picks up. The public health nurse is twenty minutes away with seven homes still to visit. I replay yesterday\'s recording, with Taiwanese opera on a radio in the background. Today the phone rings, and rings.',
      '在宅隔離の六日目。八十四歳、古い三合院に一人暮らしです。毎朝十時に電話をかけると、いつも「元気、元気」と答えてくれました。今日は誰も出ません。保健師は車で二十分の場所にいて、まだ七軒残っています。昨日の録音を聞き直すと、後ろでラジオの歌仔戯が流れていました。今日の電話は、鳴って、鳴り続けています。'],
    [
      C('neighbor', ['請村長去敲門，教他戴好口罩、站在窗外', 'Ask the village head to knock, masked, from outside the window', '村長に頼み、マスクを着けて窓の外から声をかけてもらう'], ['三分鐘就到，離規定有一點距離', 'Three minutes away, and a little way from the rules', '三分で着きます。規定からは、少しだけ離れます'], 'trust+.03@t local+2 p(.1){seed+2@t}{conf+.005}', { sets: 'village_eyes' }),
      C('119', ['直接請消防隊破門', 'Send the fire service to force the door', '消防に頼み、扉を破ってもらう'], ['如果他只是在後院餵雞，我會很高興', 'If he is only out back feeding the chickens I shall be delighted', '裏庭で鶏に餌をやっているだけなら、心から喜びます'], 'trust+.01@t burn+1 local+1', { cost: [1, 0] }),
      C('wait', ['依流程一小時後再撥', 'Call again in an hour, as the procedure says', '手順どおり、一時間後にかけ直す'], ['流程沒有寫收音機的事', 'The procedure does not mention the radio', '手順書に、ラジオのことは書かれていません'], 'p(.45){trust-.04@t cred-.02 burn+4}{data+1}'),
    ]),

  E('f_hostess', '2-4', 'respiratory contact', { pov: 'investigator', r: 'taipei', tags: 'sex-work trust', w: 2 },
    ['她叫小雨，不是真名', 'She goes by Rain', '「小雨」という名の人'],
    ['約在公園，離店很遠。她用的名字是小雨，說如果我寫下「陪侍」兩個字，她就起身離開。她記得每一個客人的飲酒習慣，不知道任何一個人的姓名。她從包包拿出一本小手帳，上面記的是桌號、時間和小費。那是我這個月看過最完整的接觸者資料。',
      'We meet in a park, far from the venue. She goes by Rain, and says that if I write the word "hostess" she will get up and leave. She remembers how every customer drinks and knows none of their names. From her bag she takes a small notebook of table numbers, times and tips. It is the most complete contact record I have seen all month.',
      '店から遠い公園で会いました。名前は「小雨」。私が「接待」と書いたら席を立つ、と言います。客の酒の飲み方は全員分覚えていて、名前は一人も知りません。バッグから出した小さな手帳には、卓番号、時刻、チップの額が記されていました。今月見た中で、最も完全な接触者の記録です。'],
    [
      C('service', ['職業欄寫「餐飲服務」，手帳拍照後當面刪去無關頁', 'Write "food service," photograph the notebook, delete irrelevant pages in front of her', '職業欄は「飲食サービス」とし、手帳を撮影後、無関係な部分は目の前で消す'], ['資料少一點，下次她還會接電話', 'A little less data, and she will answer next time', '情報は少し減ります。次も電話に出てくれます'], 'asc:21@r data+6 trust+.03@t', { sets: 'rain_notebook', next: 'f_rain_calls@9' }),
      C('exact', ['說明職業對研判很重要，必須據實記載', 'Explain that occupation matters and must be recorded as it is', '職業は判断に重要で、事実どおり記載が必要だと説明する'], ['我說得沒錯，長椅空了', 'I am not wrong, and the bench is empty', '間違ってはいません。ベンチは空になりました'], 'data-3 seed+15@r'),
      C('subpoena', ['請警方依法取得店內帳冊', 'Ask the police to obtain the venue\'s books', '警察を通じて店の帳簿を取得する'], ['帳冊上寫的都是「王先生」', 'Every entry reads "Mr Wang"', '帳簿の客は、全員「王さん」でした'], 'priv+5 data-1 seed+12@r'),
    ]),

  E('f_rain_calls', '2-5', 'any', { pov: 'investigator', r: 'taipei', tags: 'trust victory', chain: true },
    ['她先打來了', 'She called first', '彼女のほうからの電話'],
    ['陌生號碼，早上七點。「你說過只問地點，不問原因，對吧？」是小雨。她替三個姊妹問：如果去採檢，會不會有警察？電話裡有車聲，她們已經在路上了。我看著牆上的關聯圖，那裡有一大片空白，空了十一天。',
      'An unknown number at seven in the morning. "You said you only ask where, never why. Right?" It is Rain. She is asking for three friends: if they come for a test, will there be police? I hear traffic; they are already on their way. I look at the link chart on the wall, at the large empty space that has been empty for eleven days.',
      '午前七時、知らない番号からの着信です。「聞くのは場所だけで、理由は聞かないって言ったよね」。小雨でした。三人の仲間の代わりに尋ねています。検査に行ったら、警察がいるのか、と。車の音がして、もう向かっているようです。壁の関連図を見上げました。十一日間、空白のままだった大きな余白があります。'],
    [
      C('door', ['我親自在側門等，免登記職業，看完就走', 'I wait at the side door myself; no occupation asked, in and out', '私が通用口で待つ。職業は聞かず、終わればすぐ帰ってもらう'], ['今天早上，圖上多了四條線', 'This morning the chart gains four lines', '今朝、図に四本の線が加わりました'], 'asc:28@r data+8 trust+.03@r burn-2', { sets: 'four_lines' }),
      C('site', ['請她們到公園篩檢站，人多比較不顯眼', 'Send them to the park testing site, where a crowd hides them', '公園の検査所を勧める。人が多く目立たない'], ['其中一個走到一半回頭了', 'One of them turned back halfway', '一人は、途中で引き返しました'], 'asc:14@r data+4 seed+3@t'),
    ]),

  E('f_teenager', '1-4', 'any', { pov: 'investigator', r: 'central', tags: 'minor confidentiality', w: 1.2 },
    ['不要告訴我媽', "Please don't tell my mother", '母には言わないで'],
    ['十六歲，視訊鏡頭只拍到天花板。媽媽在旁邊替他回答每一題。後來他用遊戲的私訊找到我：「我那天翹課，去網友家，那邊有七個人。你不要跟我媽說。」他還未成年，監護人有權知道；而這七個人裡，有兩個已經開始發燒了。',
      'Sixteen years old, with the camera pointed at the ceiling. His mother sits beside him and answers every question for him. Later he finds me through a game\'s chat: "I skipped school that day and went to an online friend\'s place. There were seven of us. Don\'t tell my mum." He is a minor and his guardian has a right to know. Of the seven, two already have a fever.',
      '十六歳。ビデオ通話の画面には天井しか映らず、隣の母親がすべての質問に代わって答えます。その後、彼はゲームのチャットで私を見つけました。「あの日、学校をサボってネットの友達の家に行った。七人いた。母さんには言わないで」。未成年なので保護者には知る権利があります。そして七人のうち二人は、すでに熱が出ています。'],
    [
      C('both', ['追蹤七人；告訴他我會請他自己說，我陪在線上', 'Trace the seven; tell him I will ask him to tell her himself, with me on the line', '七人を追跡し、「自分の口で話そう、私も通話でそばにいる」と伝える'], ['他打了四次草稿，第五次按了送出', 'He writes four drafts and sends the fifth', '四回書き直して、五回目に送信しました'], 'asc:14@t data+4 trust+.02@t burn+1', { sets: 'kept_teen_trust' }),
      C('tell', ['依規定告知監護人', 'Inform the guardian as required', '規定どおり保護者に伝える'], ['七個人之中，我只找到五個', 'Of the seven I find only five', '七人のうち、見つかったのは五人だけでした'], 'data+1 seed+6@t trust-.01@t'),
      C('keep', ['替他保密，只以「朋友聚會」記錄', 'Keep the secret and record it as "gathering of friends"', '秘密を守り「友人との集まり」とだけ記録する'], ['她兩天後會在群組裡知道', 'She will learn of it from a chat group in two days', '母親は二日後、グループチャットで知ることになります'], 'asc:14@t data-1 p(.5){trust-.03@t}{trust+.01@t}'),
    ]),

  E('f_refuse_isolation', '1-5', 'any', { pov: 'investigator', r: 'south', tags: 'legal empathy', w: 1.5 },
    ['果菜市場的早班', 'The early shift at the produce market', '青果市場の早番'],
    ['電子圍籬顯示他今早四點離開住處，五點零三分回來。我站在門外，防護衣裡全是汗。他沒有躲：「兩百箱高麗菜，不去卸，今天就爛在車上。我戴了兩層口罩，一個人卸的，沒有跟人講話。」罰單最低二十萬，他的車貸還有三年。',
      'The electronic fence shows that he left home at four this morning and returned at 5:03. I stand outside his door, soaked with sweat in my gown. He does not hide. "Two hundred crates of cabbage. If I hadn\'t unloaded them they\'d have rotted on the truck. Two masks, alone, spoke to nobody." The minimum fine is NT$200,000. He has three years left on the truck loan.',
      '電子フェンスの記録では、彼は今朝四時に家を出て、五時三分に戻っています。防護服の中は汗だくで、私は戸口に立っていました。彼は隠しません。「キャベツ二百箱、降ろさなきゃ車の上で腐ってた。マスクは二重、一人でやった。誰とも話してない」。罰金は最低二十万元。トラックのローンは、まだ三年残っています。'],
    [
      C('report', ['照實陳報，附上減輕情節與市場監視器佐證', 'Report it as it is, with mitigating facts and the market footage', '事実を報告し、酌量すべき事情と市場の映像を添える'], ['我不決定罰多少，但能決定寫下什麼', 'I do not set the fine, but I choose what gets written', '罰額は決められません。何を書くかは決められます'], 'data+3 trust+.01@t cred+.01', { sets: 'mitigation_noted' }),
      C('warn', ['口頭告誡，明早我找人替他卸貨', 'Warn him, and find someone to unload tomorrow', '口頭で注意し、明朝は代わりの人を探す'], ['如果被發現，該受罰的人會是我', 'If this comes out, the one punished will be me', '発覚すれば、罰せられるのは私です'], 'trust+.04@t burn+2 p(.25){cred-.03 ly-2}{local+1}'),
      C('move', ['改送集中檢疫，並依法裁罰', 'Move him to a quarantine site and impose the fine', '集中検疫所に移し、法に基づき処分する'], ['這條街明天起，沒有人敢說自己不舒服', 'From tomorrow no one on this street will admit to feeling ill', '明日から、この通りで体調不良を口にする人はいません'], 'trust-.04@t seed+7@t data-2 npi:border:1:7'),
    ]),

  E('f_hospital_refuse', '1-4', 'any', { pov: 'epi_physician', r: 'kaoping', tags: 'hospital negotiation', w: 2 },
    ['感管師的沉默', 'The infection control nurse says nothing', '感染管理看護師の沈黙'],
    ['會議室裡，副院長說病房只是「加強消毒，暫不停收」。住院醫師低頭看桌面，感管師坐在最後一排，沒有說話，只把一張紙翻過來推到我面前：七名發燒的護理人員，分屬三個病房。那張紙不在簡報裡。她還要在這家醫院工作二十年。',
      'In the meeting room the vice-superintendent says the ward will "step up disinfection" and go on admitting. The residents look at the table. The infection control nurse in the last row says nothing. She turns a sheet of paper over and slides it to me: seven nurses with fever, on three wards. It is not in the slides. She has to work in this hospital for another twenty years.',
      '会議室で、副院長は「消毒を強化し、入院の受け入れは続ける」と言いました。研修医たちは机を見つめています。最後列の感染管理看護師は何も言わず、一枚の紙を裏返して私の前に滑らせました。発熱した看護師が七人、三つの病棟にまたがっています。その紙は、説明資料にはありません。彼女はこの病院で、あと二十年働くのです。'],
    [
      C('own', ['說「我查房時發現」，把責任留在自己身上', 'Say "I found this on my ward round" and carry it myself', '「巡回中に私が気づいた」と述べ、責任を自分で引き受ける'], ['她沒有看我，把筆帽蓋上了', 'She does not look at me. She puts the cap back on her pen', '彼女は私を見ず、ペンのふたを閉めました'], 'asc:21@t data+5 trust+.01@t', { sets: 'protected_source' }),
      C('law', ['引用法規，要求四小時內提供全院員工健康監測', 'Cite the law and demand staff health records within four hours', '法令を示し、四時間以内に全職員の健康記録を求める'], ['我會拿到資料，以及一位不接電話的副院長', 'I will get the data, and a vice-superintendent who stops answering', '資料は手に入ります。副院長は電話に出なくなるでしょう'], 'asc:21@t data+4 local-3'),
      C('wait', ['請院方自行評估，明天再訪', 'Let the hospital assess itself; return tomorrow', '病院の自己評価に任せ、明日また訪問する'], ['明天，那張紙上會有十二個名字', 'Tomorrow there will be twelve names on that sheet', '明日、その紙の名前は十二になっています'], 'seed+20@t hcw-.02@t', { sets: 'sheet_ignored' }),
    ]),

  E('f_one_hour_number', '1-5', 'any', { pov: 'centre_director', r: 'taipei', tags: 'data pressure', w: 2 },
    ['一小時內給我數字', 'A number within the hour', '一時間以内に数字を'],
    ['下午一點。部裡群組：「兩點記者會要用，接觸者總數，現在。」我們有三份名冊，加起來四百一十二人，但有重複、有錯的電話，還有一個人叫「陳先生的朋友」。同仁抬頭看我。她從昨天早上七點坐到現在，螢幕上的試算表有十六個分頁。',
      'One in the afternoon. The ministry\'s chat group: "Needed for the two o\'clock press conference. Total contacts. Now." We have three rosters adding up to 412, with duplicates, wrong numbers, and one person listed as "friend of Mr Chen." My colleague looks up at me. She has been sitting there since seven yesterday morning, with sixteen tabs in her spreadsheet.',
      '午後一時。部のグループに連絡が入りました。「二時の会見で使う。接触者の総数を、今すぐ」。名簿は三つ、合計四百十二人。重複も、間違った電話番号も、「陳さんの友人」とだけ書かれた人もいます。同僚が顔を上げて私を見ました。昨日の朝七時から座りっぱなしで、画面の表には十六枚のシートが並んでいます。'],
    [
      C('range', ['回覆：「約三百五十至四百，去重複中，四點給確定數」', 'Reply: "About 350–400, removing duplicates, firm figure at four"', '「およそ三百五十〜四百。重複を除いており、四時に確定値を出す」と返信する'], ['長官不喜歡範圍，但範圍是真的', 'Superiors dislike a range, but the range is true', '上司は幅のある数字を嫌います。でも、それが真実です'], 'data+5 cred+.02 pc-1', { sets: 'gave_range' }),
      C('412', ['給四百一十二', 'Give them 412', '四百十二と答える'], ['晚上八點，我們得解釋那五十七個人去了哪裡', 'At eight tonight we must explain where fifty-seven people went', '夜八時、消えた五十七人について説明することになります'], 'data-5 info+.02 cred-.02 burn+3'),
      C('rest', ['我自己來回，請她去躺二十分鐘', 'I answer it myself and send her to lie down for twenty minutes', '返信は私が引き受け、同僚を二十分休ませる'], ['遲交了，她睡著了', 'It goes in late. She is asleep', '提出は遅れました。彼女は眠っています'], 'burn-5 conf-.01 data+2', { sets: 'twenty_minutes' }),
    ]),

  E('f_paper_night', '1-4', 'any', { pov: 'investigator', r: 'south', tags: 'system data', w: 1.5 },
    ['系統維護中', 'System under maintenance', 'システムメンテナンス中'],
    ['晚上九點，通報系統轉了三分鐘的圈，然後說「請稍後再試」。桌上還有六十八份疫調要登打。資深同仁從櫃子底層拿出一疊紙本疫調單，紙都黃了，右上角印著民國九十二年。她把原子筆分給每個人，像在發試卷：「字寫清楚。明天有人要靠這個救命。」',
      'Nine at night. The notification system spins for three minutes, then says "Please try again later." There are sixty-eight investigations still to enter. A senior colleague reaches to the bottom of a cabinet and brings out a stack of paper forms, yellowed, dated 2003 in the corner. She hands round ballpoint pens as if for an exam. "Write clearly. Someone will need this tomorrow to save a life."',
      '夜九時。通報システムは三分間ぐるぐる回った後、「しばらくしてからお試しください」と表示しました。入力待ちの調査票は六十八件。ベテランの同僚が棚の一番下から紙の調査票の束を出しました。紙は黄ばみ、右上に「民国九十二年」とあります。試験でも始めるように、全員にボールペンを配りました。「字は読めるように。明日、これで誰かの命が助かるんだから」。'],
    [
      C('paper', ['全員手寫，指定兩人複核，系統恢復後回填', 'All by hand, two people checking, back-enter when it returns', '全員で手書きし、二人が確認、復旧後に入力する'], ['手會痛，資料不會斷', 'Hands will ache and the data will not break', '手は痛みますが、データは途切れません'], 'data+4 burn+4', { sets: 'paper_night' }),
      C('excel', ['開共用試算表，各自填', 'Open a shared spreadsheet and fill it in together', '共有の表計算シートに各自で入力する'], ['凌晨一點，有人把第四十二列整列刪掉了', 'At one in the morning somebody deletes row 42', '午前一時、誰かが四十二行目を丸ごと消しました'], 'data-3 burn+2'),
      C('home', ['讓大家回家，明早再打', 'Send everyone home and enter it in the morning', '全員を帰宅させ、明朝入力する'], ['睡飽的人打字比較快，病毒沒有睡', 'Rested people type faster; the virus did not rest', 'よく眠った人は速く打てます。ウイルスは眠りません'], 'burn-5 seed+7@r data-1'),
    ]),

  E('f_airport_fever', '0-3', 'any', { pov: 'quarantine_officer', r: 'north', c: 'TAO', tags: 'airport tocc', w: 2.5 },
    ['三十八度一', 'Thirty-eight point one', '三十八度一分'],
    ['紅外線畫面裡，她是一塊比別人亮的顏色。我請她到旁邊，耳溫三十八度一。她說是更年期潮紅，接她的車在外面等，明天是兒子的婚禮。她背包側袋露出半排退燒藥，吃掉了四顆。後面同班機的一百六十人正在往前走，海關的燈一盞一盞是綠的。',
      'On the thermal screen she is a patch brighter than everyone else. I ask her aside: 38.1 by ear. She says it is a hot flush, her car is waiting, and her son is getting married tomorrow. A strip of antipyretics shows in the side pocket of her backpack, four of them gone. Behind her a hundred and sixty people from the same flight are walking on, and the customs lights are green, one after another.',
      'サーモグラフィーの画面で、彼女だけが周りより明るい色でした。脇へ呼んで測ると三十八度一分。更年期のほてりだと言います。迎えの車が待っていて、明日は息子の結婚式だそうです。リュックの脇のポケットから、四錠分が空いた解熱剤のシートがのぞいています。後ろでは同じ便の百六十人が歩いていき、税関の灯りは一つ、また一つと緑に変わっていきます。'],
    [
      C('hold', ['留下採檢，並請航空公司先保留全機聯絡資料', 'Hold her for a test and ask the airline to secure the whole contact list', '足止めして検体を採取し、航空会社に全乗客の連絡先を確保してもらう'], ['她哭了。我請同事去外面告訴她兒子', 'She cries. I send a colleague outside to tell her son', '彼女は泣きました。同僚に頼み、外の息子さんへ伝えてもらいます'], 'asc:14@r data+4 cred+.01', { sets: 'held_mother' }),
      C('card', ['採檢後先放行，給她衛教單與我的專線', 'Swab her, let her go with a leaflet and my direct line', '検体を採取したうえで通し、注意書きと私の直通番号を渡す'], ['結果六小時後出來，婚宴在十九小時後', 'The result comes in six hours; the banquet is in nineteen', '結果は六時間後、披露宴は十九時間後です'], 'p(.3){seed+12@r data+2}{trust+.01}', { sets: 'wedding_gamble' }),
      C('believe', ['記錄為「自述更年期潮紅」，放行', 'Record "reports hot flush" and let her pass', '「更年期のほてりとの申告」と記録して通す'], ['後面還有四班機', 'Four more flights are behind this one', 'この後、まだ四便あります'], 'p(.3){seed+26@r cred-.02}{trust+.005}'),
    ]),

  E('f_airline_list', '1-3', 'respiratory', { pov: 'quarantine_officer', r: 'north', c: 'TAO', tags: 'airport contact-tracing', w: 1.5 },
    ['前後兩排', 'Two rows either side', '前後二列'],
    ['航空公司傳來的旅客名單，座位和護照姓名對不起來：有三十幾位在起飛後換過位子。前後兩排是三十九人，全機是三百一十二人。客服說：「我們有給您資料了。」空服員的私人筆記本裡倒是記著，十八 C 的客人整晚站在廚房旁邊，跟四個人聊天。',
      'The passenger list from the airline does not match the seats: some thirty people moved after take-off. Two rows either side is thirty-nine people; the whole aircraft is 312. Customer service says: "We have given you the data." But a flight attendant\'s private notebook records that the passenger in 18C stood by the galley all night, talking with four others.',
      '航空会社から届いた名簿は、座席と旅券の氏名が一致しません。離陸後に三十人余りが席を移っていたのです。前後二列なら三十九人、全員なら三百十二人。窓口は「資料はお渡ししました」と言います。ところが客室乗務員の私的なメモには、18Cの客が一晩中ギャレーの脇に立ち、四人と話していたと書かれていました。'],
    [
      C('notebook', ['以兩排為基準，加上筆記本裡的四人與組員', 'Use the two-row rule, plus the four in the notebook and the crew', '前後二列を基準に、メモにある四人と乗務員を加える'], ['規則加上人，才是疫調', 'Rules plus people: that is an investigation', '規則に人を足して、初めて疫学調査になります'], 'asc:14@r data+5 burn+1', { sets: 'galley_four' }),
      C('all', ['全機三百一十二人全部匡列', 'List all 312', '三百十二人全員を接触者とする'], ['什麼都不漏，今晚什麼也做不完', 'Nothing missed and nothing finished tonight', '漏れはなく、今夜は何も終わりません'], 'asc:14@r burn+6 data+1 econ-.001'),
      C('rows', ['照作業規定，兩排', 'Two rows, as the guideline says', '作業規定どおり、前後二列とする'], ['那四個人裡，有一位住在離島', 'One of those four lives on an outlying island', 'その四人のうち一人は、離島に住んでいます'], 'seed+9@r data-1'),
    ]),
];
