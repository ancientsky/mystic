// Coordination, Eastern Region: two small bureaus, a centre of twelve, and everyone wearing three hats.
import { E, C } from '../dsl.js';

export const COORD_EAST = [
  E('co_ea_december', '0-7', 'any', { pov: 'bureau_chief', r: 'east', c: 'TTT HUA', months: [10, 12], cast: 'co_pan', tags: 'contract-staff turnover', w: 1.6 },
    ['十二月三十一日到期的人', 'The people who expire on 31 December', '十二月三十一日で切れる人たち'],
    ['我是台東的潘科長。疾病管制科九個人，四個是計畫約聘，契約每年十二月三十一日到期，中央的計畫核定函通常隔年二月才來。所以每年一月，我最會疫調的四個人是「志工」。今年阿慧懷孕了，她問我：「科長，一月我還有勞保嗎？」疫情不知道會計年度。我也不知道該怎麼回答她。',
      'I am Section Chief Pan, in Taitung. Of my nine staff in disease control, four are on project contracts that expire every year on 31 December. The central approval for next year usually arrives in February. So every January my four best investigators are "volunteers." This year A-Hui is pregnant. "Chief," she asks, "will I still be insured in January?" An epidemic knows nothing of the fiscal year. And I do not know what to tell her.',
      '台東の潘課長です。疾病管制課の九人のうち、四人は事業契約の職員で、契約は毎年十二月三十一日に切れます。翌年分の中央の承認は、たいてい二月に届きます。だから毎年一月、うちでいちばん調査のうまい四人は「ボランティア」です。今年は阿慧さんが妊娠しています。「課長、一月も労働保険はありますか」。感染症は会計年度を知りません。私も、どう答えればいいかわかりません。'],
    [
      C('bridge', ['請區管出面，向中央爭取跨年度契約，一次簽三年', 'Ask the centre to fight in Taipei for contracts that run three years', '区管制センターに頼み、三年契約を中央に掛け合ってもらう'], ['江主任去了台北四趟，每趟來回十二小時', 'Director Chiang goes to Taipei four times, twelve hours there and back', '江主任は台北へ四回行きました。一往復十二時間です'], 'rel+2 burn-4 local+4 hcw+.03@r pc-1', { sets: 'co_three_years' }),
      C('gap', ['用縣府預備金先墊一、二月', 'Cover January and February from the county reserve', '一月と二月は県の予備費で立て替える'], ['縣長簽了，順便問：「那衛生所屋頂呢？」', 'The magistrate signs, and asks: "And the health station roof?"', '県長は署名し、ついでに聞きました。「それで、衛生所の屋根は？」'], 'burn-2 trust+.01@t', { cost: [1, 0] }),
      C('hope', ['「應該沒問題，往年都有下來。」', '"It should be fine. It has always come through."', '「たぶん大丈夫。毎年、結局は下りてきたから」'], ['一月三日，她去了民宿櫃台上班', 'On 3 January A-Hui starts at a guest-house reception', '一月三日、阿慧さんは民宿の受付で働き始めました'], 'burn+4 data-3 local-1'),
    ]),

  E('co_ea_county_line', '1-5', 'any', { pov: 'investigator', r: 'east', c: 'HUA TTT', cast: 'ea_panay co_pan', tags: 'county-line handoff indigenous', w: 1.5 },
    ['縣界在一座橋的中間', 'The county line is in the middle of a bridge', '県境は、橋の真ん中'],
    ['豐濱和長濱，兩個鄉，兩個縣，中間一座橋。巴奈說，她阿姨家的廚房在花蓮，菜園在台東。這家人有四個確診，兩個在北邊就醫，兩個在南邊。花蓮以為台東會打電話，台東以為花蓮打了。打電話的其實是第五個人，家裡的阿嬤，她問：「是不是要有人來看我們？還是我們自己去？」',
      'Fengbin and Changbin are two townships in two counties with a bridge between them. At her aunt\'s, says Panay, the kitchen is in Hualien and the vegetable garden in Taitung. Four of the family are positive. Two went north for treatment and two went south. Hualien thought Taitung would ring. Taitung thought Hualien had. In the end the one who rang was a fifth: the grandmother. "Is someone meant to come and see us? Or do we come to you?"',
      '豊浜と長浜。二つの郷、二つの県、間に橋が一本。パナイさんのおばの家は、台所が花蓮、畑が台東だそうです。この家族の四人が陽性になりました。二人は北で、二人は南で受診。花蓮は台東が電話すると思い、台東は花蓮がもう電話したと思っていました。電話をかけたのは五人目、家のおばあさんです。「誰か見に来てくれるの？　それとも、こっちから行くの？」。'],
    [
      C('bridge', ['兩縣科長在橋上碰面，當場定下：以家為單位，誰先知道誰負責到底', 'The two chiefs meet on the bridge and settle it: the household is one unit, and whoever hears first sees it through', '両県の課長が橋の上で会い、その場で決める。家族を一つの単位とし、先に知ったほうが最後まで担当する'], ['協議寫在便當盒蓋上，後來印成了公文', 'It is written on the lid of a lunch box, and later printed as an official letter', '取り決めは弁当のふたに書かれ、後に公文になりました'], 'rel+2 asc:21@r trust+.03@r local+3', { sets: 'co_household_rule' }),
      C('panay', ['請巴奈跑這一家，她本來就要去吃飯', 'Send Panay, who was going there for dinner anyway', 'パナイさんに任せる。もともと食事に行く予定だった'], ['她帶回四份疫調和一鍋飛魚湯', 'Panay comes back with four interviews and a pot of flying-fish soup', 'パナイさんは四人分の調査票と、トビウオのスープを一鍋持ち帰りました'], 'data+3 trust+.04@t burn+1', { sets: 'ea_panay_path' }),
      C('north', ['依戶籍地，由花蓮處理', 'By household registration, Hualien handles it', '戸籍地に従い、花蓮が担当する'], ['花蓮的人開了兩小時車，到了橋邊，手機沒訊號', 'Hualien\'s people drive two hours to the bridge and have no signal', '花蓮の職員は二時間走り、橋のそばで携帯が圏外になりました'], 'data+1 burn+2 p(.4){seed+8@t}{rel+1}'),
    ]),

  E('co_ea_lanyu_who', '1-6', 'any', { pov: 'epi_physician', r: 'east', c: 'TTT', cast: 'co_pan', tags: 'orchid-island authority evacuation', w: 1.4 },
    ['蘭嶼的病人，誰可以決定', 'Who may decide for a patient on Orchid Island', '蘭嶼の患者、決められるのは誰か'],
    ['蘭嶼衛生所屬於縣府，醫師的公費由中央出，直升機由另一個部會派，加護病床在民間醫院。凌晨一點，病人喘。衛生所醫師要送，審核中心要更多檢驗值，島上驗不出來。縣府說尊重醫療專業，中央說尊重地方判斷。每個單位都在尊重別人。我在視訊裡，聽見那位醫師說：「有沒有人，可以不要尊重我，直接說好？」',
      'The health station on Orchid Island belongs to the county. Its doctor is paid for by central government. The helicopter is sent by another ministry, and the intensive care bed is in a private hospital. At one in the morning a patient is struggling to breathe. The doctor wants a transfer. The review desk wants more results, which the island cannot produce. The county respects medical judgement. The capital respects local judgement. Everybody is respecting somebody. On the video link I hear the doctor say: "Could somebody please stop respecting me and just say yes?"',
      '蘭嶼の衛生所は県の施設、医師の給与は中央の負担、ヘリは別の省庁、集中治療のベッドは民間病院です。午前一時、患者の息が苦しくなりました。衛生所の医師は搬送を求め、審査の窓口は追加の検査値を求めます。島では測れません。県は「医療の専門性を尊重」、中央は「地方の判断を尊重」。皆が誰かを尊重しています。画面越しに、医師の声が聞こえました。「誰か、私を尊重するのをやめて、いいよと言ってもらえませんか」。'],
    [
      C('yes', ['「好。我負責。飛。」文件我來補', '"Yes. On my authority. Fly." I will do the papers', '「いいです。私が責任を持ちます。飛ばしてください」。書類は後で私が書く'], ['文件寫了三天。病人八天後自己走下飛機', 'The papers take three days. Eight days later the patient walks off the plane', '書類に三日かかりました。八日後、患者は自分の足で飛行機を降りました'], 'trust+.04@t rel+1 hcw+.02@t tx:7@t', { sets: 'co_just_yes' }),
      C('rule', ['當晚先送，隔天和三個單位訂規則：離島醫師說送，就送', 'Send this one tonight, and tomorrow agree a rule with all three: if the island doctor says go, it goes', '今夜は送り、翌日三者で規則を決める。離島の医師が「送る」と言えば、送る'], ['規則只有一行。沒有人知道為什麼以前沒有', 'The rule is one line long. No one can say why it did not exist before', '規則は一行だけ。なぜ今までなかったのか、誰にもわかりません'], 'trust+.03@t local+4 rel+1 surge:14@t', { cost: [0, 1], sets: 'co_just_yes' }),
      C('values', ['請醫師先補齊檢驗值', 'Ask the doctor to complete the results first', '医師に、先に検査値をそろえてもらう'], ['四點，風起來了', 'At four the wind gets up', '四時、風が出てきました'], 'rel-1 p(.55){hcw-.05@t trust-.05@t}{data+1}'),
    ]),

  E('co_ea_tribe_name', '2-5', 'any', { pov: 'centre_director', r: 'east', c: 'HUA TTT', cast: 'ea_panay ea_chiang', tags: 'naming stigma press', w: 1.5 },
    ['新聞稿上的部落名字', 'The village\'s name in the press release', '発表文の中の部落の名前'],
    ['台北的草稿寫著：「某某部落爆發群聚。」部落會議來函，請求不要寫名字；縣府轉來，加了一句「建請審酌」。但是上週，平地一家餐廳的名字，我們公布了，因為需要找客人。巴奈問我：「主任，那家餐廳，明年換個招牌就好了。我們換不了名字。」電視台的車已經到橋頭，記者早就知道是哪裡。',
      'The draft from Taipei reads: "Cluster erupts in" such-and-such a village. The village council asks us not to print the name. The county passes the letter on and adds: "for your consideration." But last week we did name a restaurant on the plain, because we had to find its customers. "That restaurant can put up a new sign next year, Director," says Panay. "We can\'t change our name." The television van is already at the bridge. The reporters have known where it is all along.',
      '台北の原稿には「〇〇部落でクラスター発生」とあります。部落会議から、名前を書かないでほしいと文書が来ました。県は「ご検討を」と一言添えて回してきました。でも先週、平地の食堂の名前は公表しています。客を探す必要があったからです。パナイさんが言いました。「主任、あの食堂は来年、看板を替えれば済みます。私たちは、名前を替えられません」。テレビ局の車はもう橋のたもと。記者は、場所をとっくに知っています。'],
    [
      C('test', ['用同一個標準問兩次：「不公布，會有人找不到嗎？」不會，就不寫', 'Ask the same question of both: "If we don\'t name it, will someone go unfound?" No. So leave it out', '同じ基準で両方に問う。「公表しなければ、見つからない人が出るか」。出ない。だから書かない'], ['部落自己開了記者會，用族語，有字幕', 'The village holds its own press conference, in its own language, with subtitles', '部落は自分たちで会見を開きました。自分たちの言葉で、字幕をつけて'], 'trust+.06@r rel+1 local+2 info+.01@r', { sets: 'co_name_test ea_panay_path' }),
      C('town', ['只寫到鄉鎮', 'Name only the township', '郷の名前までにとどめる'], ['隔壁三個部落，接到了退房電話', 'Three neighbouring villages get calls cancelling rooms', '隣の三つの部落に、宿の取り消しの電話が来ました'], 'trust+.01@r econ-.001@t info+.01@t'),
      C('print', ['照稿發布，資訊公開', 'Release it as drafted, in the name of openness', '情報公開のため、原稿どおり発表する'], ['第二天，山下的早餐店不賣早餐給他們的孩子', 'Next day a breakfast shop down the hill will not serve their children', '翌日、ふもとの朝食店は、部落の子どもたちに朝食を売りませんでした'], 'trust-.07@r rel-1 cred+.01', { sets: 'ea_panay_gone' }),
    ]),

  E('co_ea_sat_phone', '0-3', 'any', { pov: 'investigator', r: 'east', cast: 'ea_te co_pan', tags: 'tabletop earthquake drill', w: 1.5 },
    ['演習：道路中斷，通訊中斷', 'Exercise: roads cut, lines down', '演習：道路寸断、通信途絶'],
    ['複合式災害推演。主持人說：「假設電話不通。」潘科長拿出衛星電話，開機，沒電。備用電池在倉庫，倉庫鑰匙在總務那裡，總務今天請假，因為他女兒畢業。大家都笑了，笑到一半停下來。阿德從後面走過來，在桌上放一張手畫的地圖：每個部落裡，誰有無線電、誰有發電機、誰會先去敲誰的門。十四年畫的。',
      'A drill for an epidemic during an earthquake. "Assume the phones are dead," says the moderator. Section Chief Pan brings out the satellite phone and switches it on. The battery is flat. The spare is in the storeroom, the storeroom key is with the office manager, and the office manager is on leave, because a daughter is graduating. Everyone laughs, and halfway through stops. From the back of the room A-Te comes forward and lays a hand-drawn map on the table: in every village, who has a radio, who has a generator, and whose door each of them would knock on first. It took fourteen years to draw.',
      '地震と感染症が重なる想定の演習です。進行役が「電話は通じないとします」と言いました。潘課長が衛星電話の電源を入れると、電池切れ。予備は倉庫、鍵は総務係、その人は今日、娘さんの卒業式で休みです。皆が笑い、途中で笑いが止まりました。後ろから阿徳さんが来て、机に手描きの地図を置きます。どの部落の誰が無線機を、誰が発電機を持ち、誰がまず誰の戸をたたくか。十四年かけて描いたものです。'],
    [
      C('map', ['以阿德的地圖改寫整份計畫，每月充電、每季走一次', 'Rewrite the whole plan around A-Te\'s map; charge the phone monthly and walk the route each quarter', '阿徳さんの地図をもとに計画を書き直す。毎月充電し、三か月に一度は実際に歩く'], ['計畫從一百八十頁，變成一張地圖和四頁', 'The plan shrinks from a hundred and eighty pages to one map and four', '計画は百八十ページから、地図一枚と四ページになりました'], 'data+5 local+4 rel+1 trust+.02@r', { sets: 'co_te_map ea_te_care' }),
      C('buy', ['每個衛生所配一支衛星電話和一組太陽能板', 'Give every health station a satellite phone and a solar panel', '各衛生所に衛星電話と太陽光パネルを配る'], ['廠商說十二週。地震沒有說', 'The supplier says twelve weeks. The earthquake does not say', '業者は十二週間かかると言います。地震は、何も言いません'], 'data+3 surge:14@r', { cost: [3, 0] }),
      C('pass', ['紀錄寫「通訊測試：已辦理」', 'Write "Communications test: conducted"', '記録に「通信試験：実施済み」と書く'], ['確實辦理了', 'And so it was', '確かに、実施はしました'], 'data-3 local-1'),
    ]),

  E('co_ea_password', '2-6', 'any', { pov: 'centre_director', r: 'east', cast: 'ea_chiang co_pan', tags: 'informal friendship data no-win', w: 1.4 },
    ['老同學的密碼', 'An old classmate\'s password', '同級生のパスワード'],
    ['我和潘科長是大學同學，睡過上下舖。疫情最緊的那三週，我把自己的系統帳號給了潘科長，因為縣府的權限申請要十個工作天，而病人只有一個晚上。那三週，台東沒有漏掉任何一個人。今天資安稽核來了，問：「凌晨三點，江主任同時在花蓮和台東登入，請說明。」潘科長在電話裡說：「推給我。」',
      'Section Chief Pan and I were at university together, in the same bunk bed. In the three worst weeks I gave Pan my login to the system. The county\'s application for access takes ten working days, and the patients had one night. In those three weeks Taitung missed no one. Today the security auditors are here. "At three in the morning Director Chiang was logged in from Hualien and Taitung at once. Please explain." "Put it on me," says Pan on the phone.',
      '潘課長とは大学の同級生で、寮の二段ベッドの上と下でした。いちばん苦しかった三週間、私は自分のシステムのアカウントを潘課長に渡しました。県の権限申請には十営業日かかり、患者には一晩しかなかったからです。その三週間、台東は一人も取りこぼしませんでした。今日、情報セキュリティの監査が来ました。「午前三時、江主任は花蓮と台東で同時にログインしています。ご説明を」。潘課長は電話で言いました。「私のせいにして」。'],
    [
      C('own', ['「是我給的，我接受處分。請順便看看那個十個工作天。」', '"I gave it out, and I accept the penalty. While you are here, please look at those ten working days."', '「私が渡しました。処分は受けます。ついでに、あの十営業日も見てください」'], ['記過一次。權限申請，現在一小時', 'One demerit. Access now takes an hour', '処分一回。権限の申請は、今では一時間です'], 'priv+3 rel+2 data+4 conf-.01', { sets: 'co_one_hour_access' }),
      C('split', ['兩個人都寫報告，誰也不推給誰', 'We both write statements, and neither blames the other', '二人とも報告書を書き、互いのせいにしない'], ['兩份報告都寫著：「是我的主意。」', 'Each statement says: "It was my idea"', 'どちらの報告書にも「私の発案でした」とありました'], 'priv+3 rel+1 data+1 local+1'),
      C('pan', ['照潘科長說的做', 'Do as Pan says', '潘課長の言うとおりにする'], ['潘科長調去管公墓。我們還是會通電話，談天氣', 'Pan is moved to cemeteries. We still ring each other, and talk about the weather', '潘課長は墓地の担当に移りました。今も電話はします。天気の話を'], 'rel-3 priv+1 data-2 hcw-.02@r', { sets: 'co_pan_lost' }),
    ]),

  E('co_ea_lend_back', '2-6', 'any', { pov: 'centre_director', r: 'east', c: 'HUA', cast: 'co_pan ea_chiang', when: 'rel>=2', tags: 'payoff reversed-support', w: 2.4 },
    ['地方支援中央', 'The county comes to the centre\'s aid', '地方が中央を支援する'],
    ['中心十二個人，今天早上病倒五個。我正在寫請求中央支援的公文，寫到「擬請」兩個字，樓下有人按喇叭。潘科長帶著三個人，從台東開了三個半小時的車，後座是資料夾和一鍋綠豆湯。「公文上說中央支援地方，」潘科長把電腦插上電，「沒有說不能反過來。你們的電話，哪一支最吵？我坐那裡。」',
      'There are twelve of us at the centre, and this morning five are ill. I am drafting a request for support from Taipei and have got as far as "We respectfully" when a horn sounds below. Section Chief Pan and three others have driven three and a half hours from Taitung, with folders and a pot of mung-bean soup on the back seat. "The rules say the centre supports the counties," says Pan, plugging in a laptop. "They don\'t say it can\'t go the other way. Which of your phones rings most? I\'ll sit there."',
      'センターの十二人のうち、今朝五人が倒れました。中央に応援を求める文書を「つきましては」まで書いたところで、下でクラクションが鳴りました。潘課長が三人を連れ、台東から三時間半運転して来たのです。後部座席には資料と、緑豆のスープが一鍋。「規定には、中央が地方を支援するとある」と、潘課長はパソコンの電源をつなぎました。「逆はだめだとは、書いてない。いちばんうるさい電話はどれ？　そこに座るから」。'],
    [
      C('sit', ['指著最吵的那支。然後去盛綠豆湯', 'Point to the noisiest one. Then go and ladle out the soup', 'いちばんうるさい電話を指す。それから、スープをよそいに行く'], ['那篇公文，到現在還停在「擬請」', 'The letter still stands at "We respectfully"', 'あの文書は、今も「つきましては」で止まっています'], 'burn-6 asc:21@r rel+1 hcw+.03@r', { sets: 'co_soup' }),
      C('swap', ['從此每月互換一人，區管去縣府，縣府來區管', 'From now on exchange one person every month', 'これからは毎月一人ずつ、互いに職員を交換する'], ['第一位交換的人，迷上了台東的早餐，不肯回來', 'The first of ours to go falls in love with breakfast in Taitung and will not come home', '最初に行った職員は、台東の朝食が気に入り、帰りたがりません'], 'burn-3 data+3 local+4 rel+1', { sets: 'co_exchange' }),
      C('decline', ['「你們也缺人，回去吧。」', '"You\'re short yourselves. Go home."', '「そちらも人が足りないでしょう。帰って」'], ['他們留下綠豆湯，開了三個半小時回去', 'They leave the soup and drive three and a half hours back', 'スープを置いて、また三時間半かけて帰っていきました'], 'burn+3 rel-1 local-1'),
    ]),

  E('co_ea_after_funeral', '2-7', 'any', { pov: 'bureau_chief', r: 'east', c: 'TTT HUA', cast: 'co_pan', when: 'rel<=-2', tags: 'cold late-letter', w: 2.4 },
    ['「請於三日內函復」', '"Kindly reply within three days"', '「三日以内に回答されたい」'],
    ['公文送到的那天，伍奶奶已經下葬了。內容是同意我們申請的那台製氧機，並「請於三日內函復需求數量」。發文日期是兩週前；我們的收文章是今天；中間它去過台北、花蓮，又回到台北一次，因為附件少蓋一個章。我是潘科長。我看著那張紙，格式完全正確，然後把回函寫好：需求數量，零。',
      'By the day the letter arrives, Granny Wu has been buried. It approves the oxygen machine we applied for, and adds: "Kindly reply within three days stating the quantity required." It was dated two weeks ago. Our stamp of receipt is today\'s. In between it went to Taipei, to Hualien, and back to Taipei, because one enclosure lacked a seal. I am Section Chief Pan. I look at the letter, which is correct in every particular, and write our reply. Quantity required: none.',
      '文書が届いた日、伍おばあさんはもう埋葬されていました。申請していた酸素濃縮器を認め、「必要数を三日以内に回答されたい」とあります。日付は二週間前、受付印は今日。その間に台北、花蓮、もう一度台北へと回りました。添付書類の印が一つ足りなかったからです。潘です。書式は完璧でした。私は返事を書きました。必要数、ゼロ。'],
    [
      C('walk', ['不寄。開車去區管，把兩張紙放在江主任桌上，坐下來', 'Don\'t post it. Drive to the centre, lay both papers on Director Chiang\'s desk and sit down', '送らない。センターまで運転し、二枚を江主任の机に置いて座る'], ['江主任看了很久。隔天，製氧機先到，公文後補', 'Chiang reads for a long time. Next day the machine comes first and the letter follows', '江主任は長い間読んでいました。翌日から、機械が先、文書は後になりました'], 'rel+3 local+4 surge:14@r hcw+.01@r', { sets: 'co_machine_first' }),
      C('send', ['寄出去：「零」', 'Post it: "None"', '「ゼロ」と書いて送る'], ['三天後收到回覆：「洽悉。」', 'Three days later comes the acknowledgement: "Noted"', '三日後の返事は「了承」の二文字でした'], 'rel-1 trust-.03@t local-3'),
      C('order', ['改寫為十，留給下一個人用', 'Change it to ten, for the next person', '「十」と書き直す。次の人のために'], ['十台都來了，附件一個章都沒少', 'All ten come, every enclosure sealed', '十台とも届きました。印は一つも欠けていません'], 'surge:21@r supply-1 trust+.01@t'),
    ]),
];
