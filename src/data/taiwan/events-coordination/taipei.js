// Coordination, Taipei Region: two huge cities that share a river, and islands that share almost nothing.
// `rel` is the region's working relationship between the centre and its local bureaus (see dsl.js REL_FLAG).
import { E, C } from '../dsl.js';

export const COORD_TAIPEI = [
  E('co_tp_river', '1-5', 'any', { pov: 'investigator', r: 'taipei', c: 'TPE NWT', cast: 'tp_fen co_su', tags: 'jurisdiction tracing', w: 1.7 },
    ['一條河，兩個衛生局', 'One river, two health bureaus', '一本の川、二つの衛生局'],
    ['個案住三重，在大同區上班，發病那天在橋上。新北說：感染地在台北，台北主責。台北說：居住地在新北，新北主責。兩邊都引用同一份作業手冊，也都沒有錯。蘇科長在電話那頭嘆氣：「我不是不要接。我今天已經接了四十一件。」芬姐在白板上畫了河，然後畫了橋，問：「橋歸誰？」',
      'The patient lives in Sanchong, works in Datong District, and was on the bridge between them when the fever began. New Taipei says the infection happened in Taipei, so Taipei leads. Taipei says he lives in New Taipei, so New Taipei leads. Both cite the same manual, and both are right. "It isn\'t that I don\'t want it," sighs Section Chief Su on the phone. "I\'ve taken forty-one today." Sister Fen draws the river on the whiteboard, and then the bridge. "Who has the bridge?"',
      '患者は三重に住み、大同区で働き、発病したときは橋の上でした。新北市は「感染地は台北だから台北が担当」、台北市は「居住地は新北だから新北が担当」。同じ手引きを引用し、どちらも間違っていません。蘇課長が電話の向こうでため息をつきます。「引き受けたくないんじゃない。今日はもう四十一件引き受けたの」。芬さんはホワイトボードに川を描き、橋を描いて聞きました。「橋は、どっちのもの？」。'],
    [
      C('bridge', ['橋歸我們。區管主責這一案，兩局各出一人', 'The bridge is ours. The centre leads this one, with one person from each bureau', '橋は私たちのもの。この件は区管制センターが担当し、両局から一人ずつ出してもらう'], ['蘇科長傳來一個貼圖：一隻貓，在橋上', 'Su sends a sticker: a cat on a bridge', '蘇課長からスタンプが届きました。橋の上の猫です'], 'rel+1 local+2 asc:14@r burn+2', { sets: 'co_bridge_rule' }),
      C('home', ['依居住地，請新北主責，台北限時提供職場名單', 'By residence: New Taipei leads, and Taipei sends the workplace list by a set hour', '居住地に従い新北が担当、台北は時間を決めて職場の名簿を渡す'], ['第四十二件', 'Number forty-two', '四十二件目です'], 'data+2 local+1 burn+1'),
      C('wait', ['請兩局自行協調', 'Ask the two bureaus to settle it between them', '両局で調整してもらう'], ['他過了三次橋，才有人打給他', 'He crosses the bridge three more times before anyone rings', '誰かが電話するまでに、彼は橋をあと三回渡りました'], 'rel-1 local-2 seed+9@t'),
    ]),

  E('co_tp_twolists', '2-6', 'any', { pov: 'epi_physician', r: 'taipei', tags: 'data linelist', w: 1.4 },
    ['三十一，還是三十四', 'Thirty-one, or thirty-four', '三十一か、三十四か'],
    ['同一起群聚，中央的線列表三十一人，市府的三十四人。離記者會還有兩小時。蘇科長帶著筆電坐到我旁邊，我們一列一列對。多的三個人：一位重複採檢用了不同的證號，一位市府算進來因為他是接觸者的太太、症狀明顯但檢驗未出，一位是我們漏的。「所以是你錯一個，我錯一個，」蘇科長說，「還有一個，是定義。」',
      'One cluster. The central line list has thirty-one people and the city\'s has thirty-four, with the press conference two hours off. Section Chief Su sits down beside me with a laptop and we go through them row by row. Of the extra three, one was sampled twice under different ID numbers. One is a contact\'s wife, clearly ill, whose test is not back. One is somebody we missed. "So I got one wrong and you got one wrong," says Su. "And the third is a definition."',
      '同じクラスターなのに、中央の一覧は三十一人、市は三十四人。記者会見まで二時間です。蘇課長がパソコンを持って隣に座り、一行ずつ照合しました。多い三人のうち、一人は別の番号で二度検査した人、一人は接触者の妻で症状は明らかだが結果待ち、一人は私たちの漏れでした。「つまり、そっちが一つ、こっちが一つ間違えた」と蘇課長。「残る一つは、定義の問題ね」。'],
    [
      C('one', ['今後只留一份：市府建檔，中央覆核，定義寫在第一列', 'From now on keep one list: the city enters, the centre checks, and the definition is the first row', '今後は一覧を一つにする。市が入力、中央が確認し、定義を一行目に書く'], ['第一列後來改了六次，每次都有兩個人的簽名', 'The first row is changed six times, always with two signatures', '一行目は六回書き直され、毎回、二人の署名が入りました'], 'data+7 rel+1 local+2', { cost: [1, 0], sets: 'co_one_list' }),
      C('both', ['記者會兩個數字都說，並說明差在哪裡', 'Give both numbers at the press conference and explain the difference', '会見で両方の数字を示し、違いを説明する'], ['隔天只有一家報導了原因', 'Next day a single outlet reports the reason', '翌日、理由まで伝えたのは一社だけでした'], 'cred+.02 data+2 info+.01@r'),
      C('ours', ['以中央數字為準', 'The central figure stands', '中央の数字を正とする'], ['那位太太晚上確診了，市府沒有打來說', 'The wife tests positive that evening. The city does not ring to say so', 'その妻は夜に陽性となりました。市から連絡はありません'], 'rel-1 data-3 local-2'),
    ]),

  E('co_tp_1130', '2-6', 'any', { pov: 'bureau_chief', r: 'taipei', c: 'TPE NWT KEE', cast: 'co_su tp_wei', tags: 'press credit', w: 1.6 },
    ['十一點半，市府新聞稿', 'Half past eleven, the city\'s press release', '十一時半、市の報道発表'],
    ['我是蘇科長。市長室要在十一點半公布，因為足跡裡有一所國小，下午一點四十就有家長要決定去不去接孩子。中央要我們等到兩點，因為要統一說法，而且上週有個數字說錯了，全國亂了一晚。兩邊的理由，我都寫得出來。魏主任打來，沒有罵人，只問：「妳現在，是哪一邊壓力比較大？」',
      'I am Section Chief Su. The mayor\'s office wants to announce at half past eleven. There is a primary school on the route, and by twenty to two parents must decide whether to fetch their children. The centre wants us to wait until two, so that there is one message, because last week one wrong number cost the whole country a night\'s sleep. I could write out either case. Director Wei rings, and does not scold. "Which side is leaning on you harder just now?"',
      '蘇課長です。市長室は十一時半に公表したい。立ち寄り先に小学校があり、保護者は一時四十分までに迎えに行くか決めなければならないからです。中央は二時まで待てと言います。説明を一つにするため、そして先週、数字を一つ間違えて全国が一晩混乱したからです。どちらの言い分も、私には書けます。魏主任から電話が来ました。責めずに、一言だけ。「今、どちらからの圧力が強いですか」。'],
    [
      C('school', ['先通知那所學校的家長；數字留到兩點一起說', 'Tell that school\'s parents now and leave the figures for two o\'clock', 'その学校の保護者には今知らせ、数字は二時に一緒に発表する'], ['家長收到簡訊，市長收到一張空的講稿', 'The parents get a text. The mayor gets a shorter speech', '保護者にはメールが、市長には短くなった原稿が届きました'], 'trust+.03@t rel+1 local+3', { sets: 'co_same_line' }),
      C('city', ['十一點半照發，同時把全文傳給中央', 'Publish at 11:30 and send the centre the full text as you do', '十一時半に発表し、同時に全文を中央へ送る'], ['下午兩點，指揮官被問的第一題就是它', 'At two it is the first question the commander is asked', '午後二時、指揮官への最初の質問がそれでした'], 'trust+.02@t local-2 cred-.01'),
      C('hold', ['壓到兩點', 'Hold it until two', '二時まで待つ'], ['一點四十五分，校門口來了兩百位家長，沒有人說得清楚', 'At a quarter to two there are two hundred parents at the gate and no one who can explain', '一時四十五分、校門に二百人の保護者。説明できる人はいません'], 'trust-.03@t info+.03@t local+1'),
    ]),

  E('co_tp_keelung_five', '2-5', 'any', { pov: 'centre_director', r: 'taipei', c: 'KEE', cast: 'tp_wei co_su', tags: 'mutual-aid capacity', w: 1.3 },
    ['大局和小局', 'The big bureau and the small one', '大きな局と小さな局'],
    ['新北市有四十位疫調員，還有自己的系統工程師。隔壁基隆，五位，其中一位今天在急診陪爸爸。基隆的科長從不開口，每天傍晚準時回報「可處理」。芬姐把報表拿給我看，圈起時間：連續六天，都是凌晨四點十分上傳的。要派人去，得有人先承認那邊需要人。',
      'New Taipei has forty investigators and its own software engineers. Next door Keelung has five, and one of those is in an emergency department today with their father. The Keelung chief never asks for anything. Every evening, punctually, comes the word: "Coping." Sister Fen shows me the reports and circles the upload times. Six days in a row: ten past four in the morning. To send help, somebody must first admit that help is needed.',
      '新北市には疫学調査員が四十人、専属のシステム技術者もいます。隣の基隆は五人、うち一人は今日、父親に付き添って救急にいます。基隆の課長は決して頼まず、毎日夕方きっちり「対応可能」と報告してきます。芬さんが報告書を見せ、送信時刻に丸をつけました。六日続けて、午前四時十分。人を送るには、足りないと誰かが認めなければなりません。'],
    [
      C('swap', ['請新北以「見習」名義派四人，基隆出題、新北動手', 'Have New Taipei send four "trainees": Keelung directs, New Taipei does the legwork', '新北から「研修」の名目で四人出してもらう。基隆が指示し、新北が動く'], ['第三天，報表七點上傳。沒有人提起這件事', 'On day three the report arrives at seven in the evening. No one mentions it', '三日目、報告は夜七時に届きました。誰もそのことには触れません'], 'rel+2 asc:21@t burn-4 local+3', { sets: 'co_quiet_help' }),
      C('ask', ['直接打給他：「需要幾個人？」', 'Ring and ask straight out: "How many do you need?"', '直接電話して「何人必要ですか」と聞く'], ['沉默。「⋯⋯兩個。白天就好。」', 'A silence. "...Two. Days will do"', '沈黙のあと「⋯⋯二人。昼だけで」'], 'rel+1 asc:14@t burn-2', { cost: [1, 0] }),
      C('trust', ['他說可處理，就尊重他', 'If Keelung says it is coping, respect that', '対応可能と言うなら、尊重する'], ['第九天，報表沒有來', 'On day nine no report comes', '九日目、報告は届きませんでした'], 'burn+5 p(.4){seed+12@t data-3}{data-1}'),
    ]),

  E('co_tp_kinmen_share', '1-5', 'any', { pov: 'centre_director', r: 'taipei', c: 'KIN LIE', cast: 'tp_ma', tags: 'offshore ppe allocation', w: 1.2 },
    ['一萬劑，怎麼分', 'Ten thousand kits, and how to share them', '一万回分を、どう分けるか'],
    ['快篩到貨一萬劑。依人口分，連江縣拿十八劑。依病例分，連江縣拿零劑。連江衛生局來函要兩千劑，理由只有一行：「本縣無法隔天再來領。」台北市來函要六千劑，附了二十頁數據，每一頁都是真的。小馬沒有替家鄉說話，只把下週的風浪預報放在我桌上。',
      'Ten thousand rapid tests have come in. By population Lienchiang County would get eighteen. By cases it would get none. Its bureau asks for two thousand, with one line of explanation: "This county cannot come back for more tomorrow." Taipei City asks for six thousand and attaches twenty pages of data, every page of it true. Hsiao-Ma does not plead for home, but simply lays next week\'s sea forecast on my desk.',
      '迅速検査キットが一万回分届きました。人口で分ければ、連江県は十八回分。患者数で分ければ、ゼロです。連江の衛生局は二千回分を求め、理由は一行だけ。「本県は、明日また取りに来ることができません」。台北市は六千回分を求め、二十ページの資料を添えました。どのページも本当です。シャオマーは故郷の弁護をせず、来週の波の予報を私の机に置きました。'],
    [
      C('days', ['改用「撐得了幾天」來分：離島先補足十四天', 'Share by "how many days could you last": islands get fourteen days\' stock first', '「何日持つか」で分ける。離島にまず十四日分を渡す'], ['台北市的科長說：「早該這樣算。」', '"It should always have been worked out like that," says the city', '台北市の担当者は「最初からそう計算すべきでした」と言いました'], 'rel+1 trust+.03@t supply-1 local+2', { sets: 'co_days_rule' }),
      C('cases', ['依病例數，全力壓住台北', 'By cases: put everything into Taipei', '患者数で分け、台北に集中する'], ['停航第五天，南竿用棉花棒和祈禱', 'On the fifth day without a ferry Nangan is down to swabs and prayer', '欠航五日目、南竿に残るのは綿棒と祈りだけです'], 'data+3 p(.4){trust-.05@t rel-1}{local-1}'),
      C('buy', ['動用預備金加購，兩邊都給', 'Buy more from the reserve and give both what they need', '予備費で追加購入し、両方に渡す'], ['下個月的帳，下個月再說', 'Next month\'s accounts can wait for next month', '来月の会計は、来月考えます'], 'rel+1 supply+3 trust+.02@r', { cost: [4, 0] }),
    ]),

  E('co_tp_line', '1-7', 'any', { pov: 'investigator', r: 'taipei', cast: 'co_su tp_fen', tags: 'line-group privacy informal', w: 1.4 },
    ['「防疫一家親（237）」', '"One Big Family (237)"', '「防疫は家族（237）」'],
    ['公文走三天，LINE 走三秒。這個群組裡有區管、六個衛生局、四十家醫院的感管師，和一個沒有人知道是誰的「快樂小鳥」。昨晚有人為了趕時間，貼了個案的全名和公司。十一分鐘後收回，但截圖已經在論壇上。蘇科長私訊我：「是我們局的新人。二十四歲，哭到現在。拜託，別關掉這個群，沒有它我們不會動。」',
      'An official letter takes three days and LINE takes three seconds. In this chat group are the centre, six bureaus, the infection control nurses of forty hospitals, and somebody called Happy Little Bird whom no one can identify. Last night, in a hurry, someone posted a patient\'s full name and employer. It was deleted after eleven minutes. The screenshot is already on a forum. Su messages me privately: "It was our new recruit. Twenty-four, and still crying. Please don\'t close the group. Without it nothing moves."',
      '公文は三日、LINEは三秒。このグループには区管制センター、六つの衛生局、四十の病院の感染管理看護師、そして正体不明の「楽しい小鳥」がいます。昨夜、急いだ誰かが患者の氏名と勤務先を投稿しました。十一分後に消されましたが、画像はもう掲示板にあります。蘇課長から個別に連絡が来ました。「うちの新人です。二十四歳、まだ泣いています。お願い、グループは閉じないで。これがないと何も動かないの」。'],
    [
      C('rules', ['留著群組，清查成員，訂三條規則：不貼姓名、不當公文、不刪紀錄', 'Keep the group, check the members and set three rules: no names, no orders by chat, no deleting', 'グループは残し、参加者を確認し、三つの決まりを作る。氏名を書かない、公文の代わりにしない、記録を消さない'], ['「快樂小鳥」是已退休的局長。他自己退出了', 'Happy Little Bird turns out to be a retired bureau director, who leaves quietly', '「楽しい小鳥」は退職した元局長でした。自分から退出しました'], 'rel+1 priv+2 data+3 local+2', { sets: 'co_line_rules' }),
      C('secure', ['建置加密通訊平台，兩週後全面改用', 'Set up an encrypted platform and switch everyone in two weeks', '暗号化した連絡用システムを整え、二週間後に切り替える'], ['第三週，有人在新平台上問：「可以加 LINE 嗎？」', 'In week three someone asks on the new platform: "Can I add you on LINE?"', '三週目、新しいシステムで誰かが聞きました。「LINE、交換できますか」'], 'priv-3 data+2 local-1', { cost: [3, 0] }),
      C('close', ['立刻解散群組，一切走公文', 'Dissolve it at once; everything by official letter', 'すぐに解散し、すべて公文にする'], ['三天很長', 'Three days is a long time', '三日は長いものです'], 'priv-4 rel-1 local-4 data-3'),
    ]),

  E('co_tp_su_calls', '2-6', 'any', { pov: 'investigator', r: 'taipei', cast: 'co_su tp_fen', when: 'rel>=2', tags: 'payoff informal', w: 2.4 },
    ['蘇科長的「我沒有打這通電話」', '"I never made this call"', '「この電話は、かけていません」'],
    ['晚上十點四十。「我沒有打這通電話，」蘇科長說。「明天早上，我們會公布一起長照機構群聚，八個人。其實現在就知道了，但公文還在蓋章，蓋完是明天九點。床上的人等不到九點。」背景有電梯的聲音。這種電話不會打給陌生人。芬姐已經在找車鑰匙。',
      'Twenty to eleven at night. "I never made this call," says Section Chief Su. "Tomorrow morning we\'ll announce a cluster in a care home. Eight people. We know already, but the paper is still collecting stamps and won\'t be done until nine. The people in the beds can\'t wait until nine." There is the sound of a lift behind her words. Nobody makes a call like this to a stranger. Sister Fen is already looking for the car keys.',
      '夜十時四十分。「この電話は、かけていません」と蘇課長が言います。「明日の朝、介護施設のクラスターを公表します。八人。もうわかっているのに、書類がまだ押印の途中で、終わるのは明日の九時。ベッドの人たちは、九時まで待てません」。後ろでエレベーターの音がします。こういう電話は、知らない相手にはかけません。芬さんはもう車の鍵を探しています。'],
    [
      C('go', ['今晚就去，以「例行訪視」登記', 'Go tonight and log it as a routine visit', '今夜行く。記録は「定例訪問」とする'], ['九點公文到的時候，第八位已經在醫院吃早餐', 'When the paper arrives at nine, the eighth is having breakfast in hospital', '九時に文書が届いたとき、八人目は病院で朝食をとっていました'], 'rel+1 asc:21@t surge:14@t data+3 trust+.02@t'),
      C('formal', ['派人過去，同時請她補一份電子通報，免得她日後受罰', 'Send a team, and have Su file an electronic report tonight so that no one can be blamed for it later', '人を送り、同時に電子報告を出してもらう。後で蘇課長が責められないように'], ['「妳比我還怕我被罵。」', '"You\'re more afraid of my getting told off than I am"', '「私より、私が怒られるのを心配してる」'], 'rel+1 data+4 asc:14@t'),
      C('nine', ['謝謝她，等九點的公文', 'Thank Su and wait for the paper at nine', 'お礼を言い、九時の文書を待つ'], ['下一次，她真的沒有打', 'Next time Su really does not make the call', '次のとき、蘇課長は本当に電話をかけませんでした'], 'rel-2 seed+10@t'),
    ]),

  E('co_tp_letterhead', '2-6', 'any', { pov: 'centre_director', r: 'taipei', cast: 'tp_wei co_su', when: 'rel<=-2', tags: 'cold formal', w: 2.4 },
    ['「復貴中心某月某日函」', '"With reference to your letter of"', '「貴センター〇月〇日付文書について」'],
    ['我們發函請市府提供接觸者名冊。三天後，回函來了，格式完美：「名冊涉及個人資料，請貴中心敘明法源依據。」法源我們上個月就給過。他們上個月也來函問過我們，我們也是這樣回的。芬姐把兩份公文疊在一起對著燈看，連語氣都一樣。名冊上的人，此刻在搭捷運。',
      'We wrote to the city for a list of contacts. Three days later comes the reply, flawless in form: "As the list contains personal data, please state the legal basis of the request." We gave them the legal basis last month. Last month they had also written to us, and that was exactly how we answered. Sister Fen holds the two letters together against the light. Even the tone matches. At this moment the people on the list are riding the metro.',
      '市に接触者名簿を求める文書を送りました。三日後、完璧な書式の回答が届きます。「名簿は個人情報を含むため、法的根拠をお示しください」。根拠は先月伝えました。先月は向こうも同じように問い合わせてきて、私たちも、まさにこう返したのです。芬さんが二通を重ねて灯りに透かします。口調まで同じでした。名簿の人たちは今、地下鉄に乗っています。'],
    [
      C('walk', ['不回函。我自己走過去，帶兩杯咖啡和一句道歉', 'Send no letter. Walk over with two coffees and an apology', '返事は書かない。コーヒー二杯とおわびの言葉を持って、自分で歩いて行く'], ['名冊，是她從抽屜裡直接拿出來的', 'The list comes straight out of Su\'s drawer', '名簿は、蘇課長の引き出しからそのまま出てきました'], 'rel+3 local+3 data+2', { sets: 'co_apology' }),
      C('law', ['補上法源，限二十四小時內提供', 'Supply the legal basis and set a deadline of twenty-four hours', '根拠を示し、二十四時間以内の提出を求める'], ['第二十三小時五十分，寄來一份 PDF，是掃描的', 'At twenty-three hours and fifty minutes a PDF arrives. It is a scan', '二十三時間五十分後にPDFが届きました。スキャン画像です'], 'data+1 local-3 seed+6@t'),
      C('own', ['改用中央系統，自己拼出名冊', 'Piece the list together ourselves from central systems', '中央のシステムから自分たちで名簿を組み立てる'], ['拼出了八成。另外兩成，是最重要的', 'We get eighty per cent of it. The other twenty mattered most', '八割はそろいました。残りの二割が、いちばん重要でした'], 'burn+4 data-2 rel-1 seed+8@t'),
    ]),
];
