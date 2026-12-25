// Field investigations, second pack, I: the working year of a regional centre, October to September.
import { E, C } from '../dsl.js';

export const FIELD2_YEAR = [
  E('f2_yr_school_jab', '0-7', 'any', { pov: 'health_nurse', months: [10, 11], tags: 'influenza vaccination school anxiety', w: 1.3 },
    ['活動中心裡，第十七個倒下的孩子', 'The seventeenth child to faint in the gymnasium', '体育館で倒れた十七人目'],
    ['流感疫苗校園接種日。上午十點零五分，一個國二女生打完針，走了五步，軟了下去。她的臉色白，脈搏慢，兩分鐘就醒了。\n\n隊伍看得一清二楚。接下來四十分鐘，又有十六個孩子頭暈、手麻、喘不過氣，有三個根本還沒打。校門口已經有家長，也有一支手機在直播。',
      'Flu vaccination day at a school. At five past ten a girl in the second year has her injection, walks five steps and folds. She is pale, her pulse is slow, and she wakes within two minutes.\n\nThe whole queue saw it. In the next forty minutes sixteen more children feel dizzy, numb or short of breath, and three of them have not had the injection yet. There are parents at the gate, and one phone is streaming live.',
      '学校でのインフルエンザ予防接種の日です。午前十時五分、中学二年の女子生徒が接種を終え、五歩歩いて崩れました。顔は白く、脈は遅く、二分で目を覚まします。\n\n列の全員が見ていました。続く四十分で、さらに十六人がめまい、手のしびれ、息苦しさを訴えます。うち三人は、まだ打ってもいません。校門には保護者が集まり、携帯が一台、生中継をしています。'],
    [
      C('screen', ['暫停二十分鐘，拉起屏風、改成坐著打，逐一量血壓', 'Pause for twenty minutes, put up screens, seat everyone, and take each blood pressure', '二十分止め、ついたてを立て、座って接種し、一人ずつ血圧を測る'], ['沒有一個人的血氧掉下來。下午一點，隊伍重新開始', 'Nobody\'s oxygen level has dropped. At one o\'clock the queue starts again', '酸素の値が下がった子は一人もいません。午後一時、列はまた動き始めました'], 'trust+.02@t data+2 burn+1'),
      C('explain', ['先到校門口，把「緊張造成的反應」講給家長聽', 'Go to the gate first and explain to the parents what a stress response is', 'まず校門へ行き、緊張による反応だと保護者に説明する'], ['有一半的人聽進去了；另一半聽到的是「你說我小孩裝病」', 'Half of them take it in. The other half hear "you say my child is pretending"', '半分には伝わりました。残り半分には「うちの子が仮病だと言うのか」と聞こえました'], 'trust+.01@t info-.02@t burn+2'),
      C('stop', ['全校停打，等上級指示', 'Stop for the whole school and wait for instructions', '全校で中止し、上の指示を待つ'], ['隔天有十一所學校打電話來，問要不要也停', 'Next day eleven schools ring to ask whether they should stop too', '翌日、十一校から「うちも止めるべきか」と電話が来ました'], 'trust-.03@t info+.03 burn+1'),
    ]),

  E('f2_yr_severe_flu', '0-7', 'respiratory', { pov: 'epi_physician', months: [12, 3], tags: 'influenza severe antiviral', w: 1.3 },
    ['快篩陰性，第四天', 'Rapid test negative, day four', '迅速検査は陰性、四日目'],
    ['流感併發重症的通報單，四十六歲，沒有慢性病。第一天在診所快篩陰性，拿了退燒藥；第四天插管。\n\n我翻病程，看到一行字：「快篩陰性，暫不給抗病毒藥劑。」這一季，我已經在四張通報單上看過同一行字。它不是誰的錯，它是一種習慣。',
      'A notification of severe complicated influenza: forty-six years old, no chronic illness. Day one, rapid test negative at a clinic, sent home with something for the fever. Day four, intubated.\n\nI read back through the notes and find one line: "Rapid test negative; antiviral withheld." I have seen the same line on four notifications this season. It is nobody\'s crime. It is a habit.',
      'インフルエンザ重症合併症の届出です。四十六歳、持病なし。一日目、診療所の迅速検査は陰性で、解熱剤だけ。四日目に挿管。\n\n経過を読み返すと、一行ありました。「迅速検査陰性のため、抗ウイルス薬は見合わせ」。今季、同じ一行を四枚の届出で見ています。誰かの罪ではありません。習慣なのです。'],
    [
      C('visit', ['親自跑那四家醫療院所，只講這一行字', 'Visit all four providers in person and talk about that one line only', '四つの医療機関を自分で回り、その一行のことだけを話す'], ['第三位醫師說：「你是第一個不是來查帳的公務員。」', '"You are the first official," says the third doctor, "who has not come to audit me."', '三人目の医師が言いました。「監査以外で来た公務員は、あなたが初めてです」'], 'hcw+.02@t data+3 burn+2 tx:21@t'),
      C('letter', ['發一封致醫界通函：陰性不能排除，高風險者不必等結果', 'Send a letter to clinicians: a negative does not rule it out, and high-risk patients need not wait', '医療機関へ通知を出す。陰性でも否定できず、高リスクの人は結果を待たなくてよい'], ['通函編號是今年第三十八封', 'It is the thirty-eighth such letter this year', '今年三十八通目の通知でした'], 'data+1 tx:7@h'),
      C('review', ['把這位個案送專家審查，釐清延誤', 'Send this case for expert review of the delay', 'この症例を専門家の審査にかけ、遅れを検証する'], ['審查結論三個月後出來。流感季兩個月後就結束了', 'The review will report in three months. The season ends in two', '審査の結論は三か月後です。流行期は、あと二か月で終わります'], 'data+2 hcw-.01@t'),
    ]),

  E('f2_yr_new_year_eve', '0-7', 'any', { pov: 'investigator', fest: 'lny', tags: 'duty family lunar-new-year', w: 1.4 },
    ['除夕，輪值手機放在碗筷旁邊', 'New Year\'s Eve, the duty phone beside the chopsticks', '大晦日、当直の携帯は箸の横に'],
    ['圍爐開動前四分鐘，輪值手機響了。一家四代十九人，小年夜先吃過一輪，今天有八個人在吐。媽媽端著魚站在桌邊，用嘴型問：「要出去嗎？」\n\n診所到初四才開，急診要等五小時。電話那頭的阿嬤說，她已經把剩菜都收好了，明天還可以吃。',
      'Four minutes before the reunion dinner, the duty phone rings. A family of four generations, nineteen people, held their first big meal last night, and today eight of them are vomiting. My mother stands by the table holding the fish. "Do you have to go?" she mouths.\n\nThe clinics are shut until the fourth day of the new year, and the emergency department has a five-hour wait. The grandmother on the line says she has put all the leftovers away nicely. They will do for tomorrow.',
      '年越しの食卓を囲む四分前、当直の携帯が鳴りました。四世代十九人の家族が昨夜先に一度集まって食べ、今日は八人が吐いています。母は魚の皿を持ったまま、口の動きだけで聞きます。「出かけるの？」。\n\n診療所は正月四日まで休み、救急は五時間待ちです。電話の向こうのおばあさんは、残り物はきちんとしまったから明日も食べられる、と言いました。'],
    [
      C('phone', ['在陽台打四十分鐘電話，把能做的都交代完，再回來吃飯', 'Spend forty minutes on the balcony phone, cover everything that can be done, then go back in and eat', 'ベランダで四十分電話し、できることをすべて伝えてから食卓に戻る'], ['魚涼了。隔天那家人傳來訊息：第九個人沒有出現', 'The fish is cold. Next day the family sends a message: there was no ninth', '魚は冷めていました。翌日、その家から連絡が来ます。九人目は出ませんでした'], 'trust+.02@t data+2 burn+1'),
      C('go', ['出門，帶採檢管去', 'Go out, with specimen tubes', '検体の容器を持って出かける'], ['採到了檢體，也錯過了爸爸難得開口的那段話', 'The specimens are good. My father, who rarely talks, talked, and I missed it', '検体は採れました。めったに話さない父が話した時間を、逃しました'], 'data+5 burn+4 asc:7@t'),
      C('later', ['請他們多喝水，初二上班的人會接手', 'Tell them to drink water; whoever is on duty on the second will follow up', '水分をとるよう伝え、二日の当番に引き継ぐ'], ['剩菜在初一中午被端上桌', 'The leftovers go back on the table at noon on New Year\'s Day', '元日の昼、残り物はもう一度食卓に並びました'], 'seed+6@t data-1'),
    ]),

  E('f2_yr_cram_care', '0-7', 'enteric contact', { pov: 'bureau_chief', months: [4, 7], tags: 'enterovirus school-closure childcare', w: 1.3 },
    ['停課的孩子，下午四點都在同一間安親班', 'At four in the afternoon the suspended classes are all in one after-school room', '学級閉鎖の子どもが、午後四時に同じ学童教室にいた'],
    ['腸病毒，三所國小、五個班停課七天。停課單發出去，家長簽了名，數字很漂亮。\n\n第三天，我路過一間安親班，玻璃門裡坐著二十六個孩子。老闆娘很坦白：「停課的都送來我這裡啊，爸媽要上班。我多請了一個老師。」五個班，三所學校，在一張長桌上寫作業。',
      'Enterovirus: three primary schools, five classes suspended for seven days. The notices went out, the parents signed, and the figures look very good.\n\nOn day three I walk past an after-school centre. Behind the glass door sit twenty-six children. The owner is quite open about it. "The suspended ones all come to me. Their parents have to work. I took on an extra teacher." Five classes from three schools, doing homework at one long table.',
      'エンテロウイルスで、三つの小学校の五クラスを七日間閉鎖しました。通知を配り、保護者が署名し、数字はきれいです。\n\n三日目、ある学童教室の前を通ると、ガラス戸の中に二十六人の子どもがいました。経営者は隠しません。「閉鎖の子はみんなうちに来ますよ。親は仕事ですから。先生を一人増やしました」。三校五クラスが、一つの長机で宿題をしています。'],
    [
      C('zones', ['不關它：依學校分桌、分玩具、分廁所，並教老師看重症前兆', 'Leave it open: separate tables, toys and toilets by school, and teach the staff the warning signs', '閉めない。学校別に机、玩具、トイレを分け、重症の前触れの見方を教える'], ['第五天，那位多請的老師發現一個孩子一直驚跳，送對了醫院', 'On day five the extra teacher notices a child who keeps startling, and sends them to the right hospital', '五日目、増やした先生が、びくつきを繰り返す子に気づき、正しい病院へ送りました'], 'data+3 trust+.02@t asc:7@t local+1'),
      C('leave', ['替家長爭取防疫照顧假，由縣府發函給雇主', 'Press for care leave: the county writes to the employers', '保護者の看護休暇を求め、県から雇用主へ文書を出す'], ['大公司都准了。做小工的，沒有一個開口', 'The large firms all agree. Not one of the day labourers asks', '大きな会社は認めました。日雇いの人は、一人も言い出しませんでした'], 'econ-.001@t trust+.02@t', { cost: [1, 1] }),
      C('close', ['要求安親班一起停課', 'Order the after-school centre to close too', '学童教室にも閉鎖を求める'], ['孩子們改到阿嬤家、網咖，和另一間沒有立案的安親班', 'The children go to grandmothers, internet cafés, and another centre that has no licence', '子どもたちは祖母の家へ、ネットカフェへ、そして無認可の別の教室へ移りました'], 'data-3 seed+6@t trust-.01@t'),
    ]),

  E('f2_yr_varicella', '0-7', 'contact respiratory', { pov: 'health_nurse', months: [2, 5], tags: 'varicella pregnancy kindergarten', w: 1.2 },
    ['打過疫苗的水痘，和懷孕十八週的老師', 'Chickenpox in the vaccinated, and a teacher eighteen weeks pregnant', '接種済みの水痘と、妊娠十八週の先生'],
    ['幼兒園大班，七個孩子身上各有十幾顆小疹子，不太燒，照樣跑來跑去。大家都打過一劑水痘疫苗，所以園長說：「應該是蚊子咬的。」\n\n配班老師站在門口，手放在肚子上。她小時候在哪裡得過、有沒有得過，她媽媽已經不在了，沒有人可以問。',
      'The oldest kindergarten class: seven children with a dozen small spots each, hardly any fever, running about as usual. They have all had one dose of varicella vaccine, so the head says it must be mosquito bites.\n\nThe assistant teacher stands in the doorway with a hand on her belly. Whether she had chickenpox as a child, or where, only her mother knew, and her mother has died.',
      '幼稚園の年長組で、七人の体に十数個ずつ小さな発疹があります。熱はほとんどなく、いつも通り走り回っています。全員が水痘ワクチンを一回打っているので、園長は「蚊に刺されたのでしょう」と言いました。\n\n補助の先生が、お腹に手を当てて入り口に立っています。子どものころにかかったのか、どこでかかったのか、知っていた母親はもういません。'],
    [
      C('teacher', ['先送老師抽血驗抗體，今天就走，再處理全班', 'Send the teacher for an antibody test first, today, and then deal with the class', 'まず先生の抗体検査を今日のうちに。クラスはその後で'], ['她是陰性。預防處置的時間，還剩一天', 'She is not immune. There is one day left in which prevention is possible', '抗体はありませんでした。予防できる時間は、あと一日残っています'], 'trust+.03@t data+2'),
      C('class', ['先請七個孩子回家，到全部結痂再返校', 'Send the seven home first, until every spot has crusted over', 'まず七人を帰宅させ、すべてかさぶたになるまで休ませる'], ['班上止住了。老師三天後才想起要問自己的事', 'The class is contained. It is three days before the teacher thinks to ask about herself', 'クラスは収まりました。先生が自分のことを尋ねたのは、三日後でした'], 'asc:7@t data+1 trust-.01@t'),
      C('photo', ['拍照傳給皮膚科醫師，確定不是蚊子再說', 'Send photographs to a dermatologist and be sure it is not mosquitoes', '写真を皮膚科医に送り、蚊でないと確かめてから動く'], ['回覆很快：「是水痘，突破性感染。你們那邊有孕婦嗎？」', 'The reply is quick. "Breakthrough varicella. Is anyone there pregnant?"', '返事はすぐ来ました。「水痘です。接種後の感染。そちらに妊婦はいますか」'], 'data+3'),
    ]),

  E('f2_yr_lice', '0-7', 'contact', { pov: 'health_nurse', months: [9, 11], tags: 'head-lice stigma school', w: 1.1 },
    ['她把頭髮剪掉，剪得很短', 'She cut her hair, very short', '彼女は髪を切った。とても短く'],
    ['開學第三週，小三的一個班有九個人頭蝨。老師好意，把第一個被發現的女孩移到教室最後面，桌子和別人隔了一公尺。\n\n今天我去，她的頭髮沒了，參差不齊，像自己剪的。她問我：「護理師阿姨，現在可以坐回去了嗎？」頭蝨跟乾不乾淨沒有關係，但是沒有人跟她說過這句話。',
      'Third week of term, and nine children in one third-year class have head lice. The teacher meant well: the girl found first was moved to the back of the room, her desk a metre from the others.\n\nWhen I come today her hair is gone, in uneven steps, as if she did it herself. "Nurse," she asks, "can I go back to my seat now?" Head lice have nothing to do with being clean. Nobody has ever told her that.',
      '新学期の三週目、小学三年のあるクラスで九人に頭じらみが見つかりました。先生はよかれと思い、最初に見つかった女の子を教室のいちばん後ろへ移し、机を一メートル離しました。\n\n今日行くと、髪がありません。自分で切ったような、ふぞろいな切り口です。「看護師さん、もう席に戻っていいですか」。頭じらみは清潔さとは関係がありません。けれど、誰も彼女にそう言っていませんでした。'],
    [
      C('all', ['全班一起檢查、同一天用藥，我自己先坐下來讓大家檢查', 'Check and treat the whole class on one day, and sit down first to have my own head checked', '全員を同じ日に調べて薬を使う。まず自分が座って、頭を見てもらう'], ['她拿著梳子，第一個走過來檢查我', 'She takes the comb and is the first to come and inspect me', '彼女が櫛を持ち、最初に私を調べに来ました'], 'trust+.03@t asc:7@t'),
      C('teacher', ['下課後跟老師談那一公尺', 'Talk to the teacher after class about that one metre', '放課後、先生とその一メートルのことを話す'], ['老師哭了。隔天，全班的桌子重排了一次', 'The teacher cries. The next day every desk in the room is rearranged', '先生は泣きました。翌日、教室の机はすべて並べ直されました'], 'trust+.02@t local+1'),
      C('home', ['發通知單，請家長帶回去處理', 'Send a letter home for the parents to deal with it', '通知を配り、家庭で対応してもらう'], ['有四個孩子的家長沒有回；第五週，又是九個人', 'Four families do not reply. In week five it is nine children again', '四家庭から返事がありません。五週目、また九人でした'], 'data-1 seed+3@t'),
    ]),

  E('f2_yr_murine_typhus', '0-7', 'vector zoonotic', { pov: 'epi_physician', r: 'kaoping', cast: 'kp_kao', months: [4, 9], tags: 'murine-typhus fleas rodents', w: 1.2 },
    ['找了三遍，還是沒有焦痂', 'We have looked three times and there is no eschar', '三度探しても、刺し口がない'],
    ['高燒九天，頭痛，軀幹有淡淡的疹子。登革熱陰性，恙蟲病的焦痂，高醫師帶著實習醫師找了三遍，連肚臍都看了，沒有。\n\n病人在飼料行工作。他說最近沒有老鼠了。「上週才清過，抓了二十幾隻，都丟了。」老鼠沒有了，牠們身上的跳蚤，還在找下一個溫暖的東西。',
      'Nine days of high fever, headache, a faint rash on the trunk. Dengue is negative. Dr Kao and the junior doctor have looked three times for the eschar of scrub typhus, down to the navel, and there is none.\n\nThe patient works at an animal feed shop. There are no rats any more, he says. "We cleared them last week. Got twenty-odd, threw them all out." The rats have gone. The fleas that lived on them are looking for something else warm.',
      '高熱が九日続き、頭痛、体幹に淡い発疹。デング熱は陰性です。ツツガムシ病の刺し口は、高医師が研修医と三度、へその中まで探しましたが、ありません。\n\n患者は飼料店で働いています。最近ねずみはいないと言います。「先週片づけたんです。二十匹あまり捕って、全部捨てました」。ねずみはいなくなりました。その体にいたノミは、次の温かいものを探しています。'],
    [
      C('treat', ['不等檢驗，先用四環黴素類，同時送檢地方性斑疹傷寒', 'Start a tetracycline without waiting, and send tests for murine typhus', '検査を待たずテトラサイクリン系を始め、発疹熱の検査も出す'], ['四十八小時後退燒。檢驗在第九天才說：是', 'The fever is gone in forty-eight hours. The laboratory says yes on day nine', '四十八時間で熱が下がりました。検査が「陽性」と答えたのは九日後です'], 'data+4 tx:14@t rel+1', { sets: 'f2_fleas_first' }),
      C('order', ['去飼料行改順序：先除蚤，再滅鼠', 'Go to the shop and change the order: fleas first, then rats', '飼料店へ行き、順番を変える。先にノミ、次にねずみ'], ['老闆說從來沒有人告訴過他這有順序', 'Nobody had ever told the owner that there was an order', '順番があると教えてくれた人はいなかった、と店主は言いました'], 'asc:14@t trust+.01@t'),
      C('search', ['再找第四遍焦痂', 'Search a fourth time for the eschar', '刺し口を、四度目も探す'], ['沒有，因為這個病本來就沒有', 'There is none, because this disease does not make one', 'ありません。この病気には、もともと無いのです'], 'data-1 burn+1'),
    ]),

  E('f2_yr_pneumococcus', '0-7', 'respiratory', { pov: 'health_nurse', months: [11, 2], tags: 'pneumococcus elderly vaccination daycare', w: 1.2 },
    ['日照中心少了兩張椅子', 'Two empty chairs at the day centre', 'デイサービスの椅子が二つ空いた'],
    ['十二月，同一間日間照顧中心，兩位長輩在九天內因為侵襲性肺炎鏈球菌住院。一位回來了，一位沒有。血清型不同，嚴格說不是群聚。\n\n但是我在他們的健康紀錄裡看到同一格空白：肺炎鏈球菌疫苗。旁邊手寫著：「本人說他身體很好，不用。」每年都是同一個筆跡。是我的。',
      'December. Two elderly people from one day centre are admitted within nine days with invasive pneumococcal disease. One comes back and one does not. The serotypes differ, so strictly speaking this is not a cluster.\n\nBut their health records share an empty box: pneumococcal vaccine. Beside it, by hand: "Says he is in good health, no need." The same handwriting every year. Mine.',
      '十二月、同じデイサービスの高齢者二人が、九日のうちに侵襲性肺炎球菌感染症で入院しました。一人は戻り、一人は戻りませんでした。血清型が違うので、厳密には集団発生ではありません。\n\nけれど二人の記録には、同じ空欄がありました。肺炎球菌ワクチンです。横に手書きで「本人は健康だから不要とのこと」。毎年、同じ筆跡。私の字です。'],
    [
      C('chairs', ['下週帶疫苗來，不發傳單，先坐下來聽他們講那位朋友', 'Come back next week with vaccine and no leaflets; sit down and let them talk about their friend', '来週ワクチンを持って来る。配布物はなし。まず座って、友人の話を聞く'], ['三十四位裡，二十九位捲起了袖子', 'Of thirty-four, twenty-nine roll up a sleeve', '三十四人のうち、二十九人が袖をまくりました'], 'uptake:21@t trust+.02@t burn+1'),
      C('box', ['改掉那一格：「不用」之後，要寫下次再問的日期', 'Change the form: after "no need" there must be a date for asking again', '書式を変える。「不要」の後に、次に尋ねる日を書く'], ['一個小小的欄位，全縣用了三年', 'It is a small box. The county used it for three years', '小さな欄です。県全体で三年使われました'], 'data+3 local+2'),
      C('type', ['在報告寫：血清型不同，非群聚，結案', 'Write in the report: different serotypes, not a cluster, closed', '報告に書く。血清型が異なり集団発生ではない、終結'], ['每個字都對', 'Every word of it is correct', '一字一句、正しい報告でした'], 'data+1'),
    ]),

  E('f2_yr_band_cough', '0-7', 'respiratory', { pov: 'investigator', months: [11, 2], tags: 'pertussis adolescents infants', w: 1.2 },
    ['管樂社的長音，總是有人斷掉', 'Someone in the wind band always breaks off the long note', '吹奏楽部のロングトーンは、いつも誰かが途切れる'],
    ['高中管樂社，社長咳了五週，咳到吐。他沒請假，因為下週比賽。社團四十二人，咳超過兩週的有十三個。\n\n青少年的百日咳不太會死人，所以大家都很輕鬆。只有吹長笛的那個女生，問了我一句：「我弟弟七週大，還沒打針，我每天晚上抱他睡。這樣有關係嗎？」',
      'A high school wind band. The leader has been coughing for five weeks, sometimes until he is sick. He has not taken leave, because the competition is next week. Of forty-two members, thirteen have coughed for more than two weeks.\n\nPertussis seldom kills a teenager, so everybody is relaxed. Only the girl who plays the flute has a question. "My brother is seven weeks old. He hasn\'t had his injections. I hold him to sleep every night. Does that matter?"',
      '高校の吹奏楽部。部長は五週間、吐くほど咳をしています。来週がコンクールなので、休んでいません。部員四十二人のうち、二週間以上咳をしている人が十三人。\n\n十代の百日咳で命を落とすことはまれなので、みな気楽です。フルートの女子生徒だけが、一つ尋ねました。「弟が生後七週で、まだ注射を打ってないんです。毎晩抱いて寝かせてます。それって関係ありますか」。'],
    [
      C('babies', ['先列出四十二個家裡有嬰兒和孕婦的，今天就處理那幾戶', 'List which of the forty-two have a baby or a pregnant woman at home, and deal with those today', '四十二人のうち、家に乳児や妊婦のいる家庭を今日のうちに洗い出す'], ['六戶。長笛女生的弟弟住院四天，出院了', 'Six households. The flautist\'s brother spends four days in hospital, and goes home', '六世帯。フルートの子の弟は四日入院し、家に帰りました'], 'data+4 trust+.02@t asc:14@t'),
      C('contest', ['咳的人全部投藥，投藥滿五天前不能上台', 'Treat everyone who is coughing; nobody performs until five days of treatment are done', '咳のある全員に投薬し、五日間の服薬が済むまで舞台に上げない'], ['比賽棄權。社長一個學期沒有跟我說話', 'They withdraw from the competition. The leader does not speak to me for a term', '大会は棄権。部長は一学期、口をきいてくれませんでした'], 'asc:14@t trust-.02@t'),
      C('after', ['比賽後再說，先請大家戴口罩', 'Leave it until after the competition and ask them to wear masks', '大会の後にし、当面はマスクを頼む'], ['小號沒有辦法戴口罩', 'You cannot play the trumpet in a mask', 'トランペットは、マスクでは吹けません'], 'seed+8@t trust+.01@t'),
    ]),

  E('f2_yr_tetanus', '0-7', 'any', { pov: 'health_nurse', months: [6, 10], tags: 'tetanus typhoon elderly', w: 1.1 },
    ['颱風之後，他說只是釘子', 'After the typhoon he said it was only a nail', '台風の後、彼は「ただの釘だ」と言った'],
    ['阿公修屋頂，踩到一根鐵釘，用米酒沖一沖就穿鞋了。第八天，他嘴巴張不開，媳婦以為是牙痛。\n\n破傷風不會傳染，一張通報單，一位個案。可是那個村子，那個星期，每一片屋頂上都有人。',
      'The old man was mending his roof and trod on a nail. He rinsed the foot with rice wine and put his shoe back on. On the eighth day he cannot open his mouth, and his daughter-in-law takes it for toothache.\n\nTetanus does not spread. One notification, one case. But in that village, that week, there is somebody on every roof.',
      'おじいさんは屋根を直していて釘を踏み、米の酒で洗ってそのまま靴を履きました。八日目、口が開かなくなり、嫁は歯痛だと思いました。\n\n破傷風は人から人へうつりません。届出一枚、患者一人。けれどあの村では、あの週、どの屋根の上にも人がいました。'],
    [
      C('roofs', ['跟著里長一片屋頂一片屋頂走，帶著疫苗', 'Go roof to roof with the village head, carrying vaccine', '里長と一緒に、ワクチンを持って屋根を一軒ずつ回る'], ['一天半，七十三個人在梯子旁邊打了針', 'In a day and a half seventy-three people are vaccinated at the foot of a ladder', '一日半で七十三人が、はしごの横で接種しました'], 'trust+.03@t burn+2 local+2'),
      C('radio', ['請廣播在重播歌仔戲前，念三遍「釘子的事」', 'Ask the radio station to read the notice about nails three times, just before the opera repeat', '歌仔戯の再放送の前に、釘の話を三回読んでもらう'], ['第二天，門診前面排了十一個人，都拎著拖鞋', 'Next day eleven people are waiting at the clinic, carrying their slippers', '翌日、診療所の前にサンダルを提げた十一人が並びました'], 'trust+.02@t'),
      C('case', ['照規定完成個案疫調', 'Complete the case investigation as required', '規定どおり症例調査を終える'], ['個案調查很完整。村子裡又有一位，在第十二天', 'The investigation is complete. On day twelve there is one more in the village', '調査は完璧でした。十二日目、村でもう一人出ました'], 'data+2'),
    ]),

  E('f2_yr_dengue_flight', '0-7', 'vector', { pov: 'quarantine_officer', months: [6, 9], tags: 'dengue airport imported', w: 1.3 },
    ['他明天要去露營', 'He is going camping tomorrow', '彼は明日キャンプに行く'],
    ['紅外線門響了，三十八度四。快篩：登革熱 NS1 陽性。他很客氣，也很急：「我沒事，只是累。明天全家要去露營，訂了三個月。」\n\n他沒有傳染給任何人的能力，除非有一隻對的蚊子在接下來幾天咬他。營地在溪邊，海拔三百公尺，七月。',
      'The infrared gate sounds: 38.4 degrees. The rapid test is positive for dengue NS1. He is polite, and in a hurry. "I\'m fine, only tired. We are going camping tomorrow, the whole family. We booked three months ago."\n\nHe cannot infect anybody, unless the right mosquito bites him in the next few days. The camp site is beside a stream at three hundred metres, in July.',
      '赤外線のゲートが鳴りました。三十八度四分。迅速検査でデング熱のNS1が陽性です。彼は礼儀正しく、急いでいます。「大丈夫、疲れているだけです。明日、家族でキャンプなんです。三か月前に予約しました」。\n\n彼が誰かにうつすことはありません。これから数日のうちに、しかるべき蚊に刺されない限りは。キャンプ場は沢のそば、標高三百メートル、七月です。'],
    [
      C('deal', ['跟他談：晚一週去，我幫你打電話給營地改期', 'Make him an offer: go a week later, and I will ring the camp site about the dates', '提案する。一週間ずらしませんか、キャンプ場には私が電話します'], ['營主聽完說：「免手續費。拜託他不要來。」', 'The owner hears me out. "No charge. Please, tell him not to come."', '管理人は聞き終えて言いました。「手数料はいりません。頼むから来ないでと伝えて」'], 'trust+.02@t data+1 surv.border+1'),
      C('net', ['發防蚊液與蚊帳，請衛生所每天打電話', 'Give him repellent and a net, and have the health station ring daily', '虫よけと蚊帳を渡し、衛生所に毎日電話してもらう'], ['第三天電話沒有通。溪邊沒有訊號', 'On day three the phone does not connect. There is no signal by the stream', '三日目、電話がつながりません。沢には電波が届かないのです'], 'p(.35){seed+8@t}{data+1}'),
      C('letter', ['開衛教單，請他簽名', 'Give him the advice sheet and have him sign it', '注意書きを渡し、署名してもらう'], ['他簽了。單子留在計程車上', 'He signs. The sheet stays in the taxi', '署名はもらえました。紙はタクシーに置き忘れられました'], 'data+1 p(.5){seed+10@t}'),
    ]),

  E('f2_yr_mumps_dorm', '0-7', 'respiratory contact', { pov: 'investigator', months: [2, 3], tags: 'mumps university exchange-students language', w: 1.2 },
    ['宿舍七樓，十一種語言', 'Seventh floor of the hall, eleven languages', '学生寮の七階、十一の言語'],
    ['大學國際學舍，十九位學生單側臉頰腫痛。校方發了一封公告：中文、英文各四百字，標題是「腮腺炎防治注意事項」。\n\n我敲門問一位交換生看懂了沒有。他說懂：「我不能吃酸的東西。」公告裡，那是最後一行的小提醒。「要隔離」寫在第二段的中間。',
      'The international hall of a university: nineteen students with one swollen, painful cheek. The university has issued a notice, four hundred words in Chinese and four hundred in English, headed "Points for Attention in the Prevention of Mumps."\n\nI knock on a door and ask an exchange student whether it was clear. Yes, he says. "I must not eat sour things." In the notice that is a tip on the last line. "Isolate" is in the middle of the second paragraph.',
      '大学の国際学生寮で、十九人の頬が片側だけ腫れて痛んでいます。大学は通知を出しました。中国語と英語で各四百語、題は「流行性耳下腺炎予防の注意事項」。\n\nある交換留学生の部屋を訪ね、読めたかと聞きました。わかりました、と彼は言います。「すっぱい物を食べてはいけない」。通知では最後の行の補足です。「隔離」は第二段落の真ん中にありました。'],
    [
      C('three', ['重寫成三句話，請七樓的學生自己翻成十一種語言', 'Rewrite it as three sentences, and ask the seventh floor to translate them into its eleven languages', '三つの文に書き直し、七階の学生自身に十一の言語へ訳してもらう'], ['翻譯的人，變成了每一層樓的聯絡人', 'The translators turn into the contact for every floor', '訳してくれた人たちが、各階の連絡役になりました'], 'trust+.03@t data+3 asc:14@t'),
      C('vax', ['為沒有接種紀錄的人補打，先不追問原因', 'Vaccinate those with no record, and leave the reasons for later', '記録のない人に接種し、理由は後で聞く'], ['有人的紀錄，和他的家一起不在了', 'For one of them the record is gone, together with the house it was in', 'ある学生の記録は、家と一緒に失われていました'], 'uptake:14@t trust+.02@t', { cost: [1, 0] }),
      C('move', ['把腫臉的十九個人集中到三樓', 'Move the nineteen to the third floor', '症状のある十九人を三階に集める'], ['三樓只有一間廚房。齋戒月的第一週', 'The third floor has a single kitchen, and it is the first week of Ramadan', '三階の台所は一つ。ラマダンの最初の週でした'], 'asc:7@t trust-.03@t'),
    ]),
];
