// Risk communication, infodemic, privacy, digital tools, international standing.
import { E, C } from '../dsl.js';

export const COMMUNICATION_EVENTS = [
  E('pundits', '1-6', 'any', { tags: 'infodemic media', w: 2, once: false, speaker: 'comms' },
    ['晚間九點的公衛專家', "The nine o'clock epidemiologists", '夜九時の感染症専門家たち'],
    ['談話節目今晚有四位來賓：一位藝人、一位股市老師、一位退休官員，以及一位真的懂的感染科醫師，他有四十秒。跑馬燈打著：「獨家！內部人士爆：真實數字是三倍。」那個數字來自你們自己的模型，是未採取任何介入時的最壞情境。',
      'Tonight\'s talk show has four guests: an entertainer, a stock market guru, a retired official, and an infectious disease physician who truly knows the subject and gets forty seconds. The ticker reads: "Exclusive! Insider says real figure is triple." The number comes from your own model; it is the worst case with no intervention at all.',
      '今夜の討論番組の出演者は四人。タレント、株式評論家、元官僚、そして本当に詳しい感染症科医で、その持ち時間は四十秒です。画面には「独占！ 内部関係者が暴露、実数は三倍」と流れています。その数字はあなた方のモデルによるもので、何の対策もとらない場合の最悪の想定です。'],
    [
      C('release', ['公布模型、假設與程式碼', 'Publish the model, its assumptions and the code', 'モデルと前提条件、コードを公開する'], ['有人會誤讀，也有人會幫你找到錯誤', 'Some will misread it, and some will find your mistakes for you', '誤読する人も、誤りを見つけてくれる人もいます'], 'info-.03 cred+.04 data+3 alert+.03', { sets: 'open_model' }),
      C('brief', ['每週開放專家背景說明，請真正懂的人上節目', 'Hold weekly expert backgrounders and help real experts on air', '毎週専門家向けの説明会を開き、本当の専門家の出演を支える'], ['把四十秒變成四分鐘', 'Turns forty seconds into four minutes', '四十秒を四分に延ばします'], 'info-.05 trust+.01', { cost: [3, 0] }),
      C('ncc', ['函請主管機關查處不實報導', 'Refer the report to the broadcasting regulator', '主管機関に虚偽報道の調査を求める'], ['罰單三個月後到，來賓明晚就到', 'The fine arrives in three months; the guests are back tomorrow', '処分は三か月後、出演者は明日の夜にはまた来ます'], 'info-.01 priv+3 ly-3 cred-.01'),
    ]),

  E('foreign_disinfo', '1-6', 'any', { tags: 'infodemic security', w: 2, by: 't.pop', speaker: 'intel' },
    ['一夜之間的一萬則貼文', 'Ten thousand posts overnight', '一夜にして一万の投稿'],
    ['凌晨兩點起，數百個帳號用同一句話貼出「某醫院棄置大量遺體」的影片。用字不像本地人，影片則是三年前國外一場地震的畫面。國安單位研判是境外協同操作；到早上，已有真實的本地網友在轉發，包括一位很有影響力的家長社團版主。',
      'From two in the morning, hundreds of accounts post a video with the same sentence: a hospital is dumping bodies. The wording does not sound local, and the footage is from an earthquake abroad three years ago. Security agencies judge it a coordinated foreign operation. By morning real local users are sharing it, including the influential moderator of a large parents\' group.',
      '午前二時ごろから、数百のアカウントが同じ一文を添えて「ある病院が大量の遺体を遺棄している」という動画を投稿しました。言い回しは地元のものらしくなく、映像は三年前に国外で起きた地震のものです。安全保障当局は国外からの組織的な工作とみています。朝には本物の国内利用者も拡散しており、影響力のある保護者グループの管理人も含まれていました。'],
    [
      C('prebunk', ['一小時內公布影片出處與傳播路徑，不點名轉傳者', 'Within an hour, show the source and spread, without naming sharers', '一時間以内に映像の出所と拡散経路を示し、転載者は名指ししない'], ['澄清事實，也留給人台階', 'Correct the facts and leave people a way back', '事実を正し、人には引き返す道を残します'], 'info-.07 trust+.02 cred+.02', { cost: [3, 0], sets: 'prebunk' }),
      C('call', ['請版主一起開直播破解', 'Invite the group moderator to debunk it live with you', '管理人を招き、生配信で一緒に検証する'], ['最好的澄清，來自剛剛相信過的人', 'The best correction comes from someone who just believed it', '最良の訂正は、つい先ほどまで信じていた人から出ます'], 'info-.06 trust+.03 pc-1'),
      C('takedown', ['要求平台立即下架', 'Demand immediate takedowns', 'プラットフォームに即時削除を求める'], ['影片消失了，「被消失」成為新的故事', 'The video vanishes; its vanishing becomes the new story', '動画は消え、「消された」が新たな物語になります'], 'info-.02 priv+5 trust-.01'),
    ]),

  E('doxxed', '1-4', 'any', { tags: 'privacy stigma', w: 2.5, speaker: 'legal' },
    ['被肉搜的案號', 'The case number they hunted down', '特定された症例番号'],
    ['你們公布的足跡少了姓名，但有時間、店名和「四十多歲、從事業務」。網友花了四小時找出這個人的社群帳號、孩子的學校和公司門口的照片。留言有三千則，按讚最多的那些，一句比一句難聽。個案在病房裡讀完，然後不再接疫調電話。',
      'The movements you published had no name, only times, shop names, and "forties, works in sales." It took the internet four hours to find a social media page, the children\'s school and a photograph of the office door. There are three thousand comments, and the most-liked are the cruellest. The patient read them all in the ward, and has stopped answering the investigators\' calls.',
      '公表した足取りに氏名はなく、時刻と店名、そして「四十代、営業職」とだけ記されていました。ネットの人々は四時間で、その人のSNS、子どもの学校、会社の入口の写真を突き止めました。コメントは三千件、「いいね」が多いものほど残酷です。本人は病室ですべて読み、疫学調査の電話に出なくなりました。'],
    [
      C('reform', ['即日起只公布場所與時段，不連結個人', 'From today publish places and times only, unlinked to any person', '本日から場所と時間帯だけを公表し、個人とは結びつけない'], ['少了故事，多了合作', 'Fewer stories and more cooperation', '物語は減り、協力は増えます'], 'priv-9 data+5 trust+.02', { sets: 'footprint_reform' }),
      C('speak', ['在記者會上說：「病毒是敵人，病人不是」', 'Say at the podium: "The virus is the enemy. The patient is not."', '会見で「敵はウイルスです。患者ではありません」と語る'], ['一句話擋不住三千則，但得有人說', 'One sentence cannot stop three thousand, but someone must say it', '一言で三千件は止まりません。それでも誰かが言わなければ'], 'priv-4 trust+.03 info-.01'),
      C('police', ['移送恐嚇留言者', 'Refer the threats to the police', '脅迫的な投稿者を警察に告発する'], ['有些人會發現，自己寫過那種話', 'Some will discover that they wrote such things', '自分がそんな言葉を書いたと、気づく人もいます'], 'priv-3 trust+.01 burn+1'),
      C('more', ['回應透明訴求，公布更詳細的足跡', 'Answer the call for openness with even more detail', '透明性を求める声に応え、さらに詳しく公表する'], ['點閱率會很高', 'The page views will be excellent', '閲覧数は伸びるでしょう'], 'priv+10 data-7 seed+15 alert+.03', { sets: 'hunt_culture' }),
    ]),

  E('sign_language', '1-5', 'any', { tags: 'communication inclusion', w: .9, speaker: 'comms' },
    ['畫面右邊的那雙手', 'The hands on the right of the screen', '画面の右側の両手'],
    ['每天兩點，手語翻譯員站在你右邊，把「社區傳播鏈」翻成看得懂的動作。今天有電視台把翻譯員裁出畫面，好放更大的數字。聾人協會來信：「那個小框，是我們唯一的窗。」新住民團體也問，越南語、印尼語的版本為什麼總是晚一天。',
      'Every day at two, a sign language interpreter stands at your right, turning "chain of community transmission" into movements people can read. Today one network cropped the interpreter out to fit bigger numbers. A deaf association writes: "That small frame is our only window." Migrant groups ask why the Vietnamese and Indonesian versions always come a day late.',
      '毎日二時、手話通訳者があなたの右に立ち、「市中感染の連鎖」を目で読める動きに変えています。今日、ある局が大きな数字を載せるため、通訳者を画面から切りました。ろう者団体から手紙が届きます。「あの小さな枠が、私たちの唯一の窓です」。新住民の団体も、ベトナム語版とインドネシア語版はなぜいつも一日遅れるのかと尋ねています。'],
    [
      C('standard', ['訂定轉播規範，七種語言與手語同步發布', 'Set a broadcast standard: sign and seven languages at once', '放送基準を設け、手話と七言語で同時に発信する'], ['沒有人該晚一天知道', 'No one should learn a day late', '一日遅れで知る人があってはなりません'], 'trust+.03 intl+2 info-.02', { cost: [4, 0], sets: 'seven_languages' }),
      C('thank', ['在記者會請翻譯員說一段自己的話', 'Invite the interpreter to say something of their own', '会見で通訳者自身の言葉を語ってもらう'], ['全國第一次認真看著右邊', 'For the first time the nation looks to the right', '国中が初めて、右側をじっと見つめます'], 'trust+.02 fat-.01'),
      C('note', ['請電視台改進，列入追蹤', 'Ask the networks to improve and log it', '放送局に改善を求め、経過を追う'], ['追蹤表的第一百四十七項', 'Item 147 on the follow-up list', '追跡リストの百四十七番目です'], 'trust-.005'),
    ]),

  E('briefing_fatigue', '2-6', 'any', { tags: 'communication fatigue', w: 2, speaker: 'comms' },
    ['第一百六十一場記者會', 'Press conference number 161', '百六十一回目の記者会見'],
    ['今天沒有新增個案。記者席只坐了一半，有人問午餐吃什麼。收視率從最高峰掉了七成，但每天兩點仍有一群長輩準時坐在電視機前，說看到你們五個人坐在那裡就覺得安心。幕僚建議改為每週兩場，好讓大家喘口氣。',
      'There are no new cases today. Half the press seats are empty and someone asks what you had for lunch. Ratings have fallen seventy per cent from the peak, yet every day at two a group of elderly viewers still sit down in front of the television. Seeing the five of you there, they say, puts them at ease. Your staff suggest cutting to twice a week so that everyone can breathe.',
      '今日は新規感染者がいません。記者席は半分しか埋まらず、昼食に何を食べたかという質問まで出ました。視聴率はピークから七割下がりましたが、毎日二時になるとテレビの前に座り、「五人が並んでいるのを見ると安心する」と言う高齢者たちがいます。幕僚は、皆が一息つけるよう、週二回に減らすことを提案しています。'],
    [
      C('weekly', ['改為每週二次，平日以圖卡與數據頁更新', 'Go to twice weekly, with daily graphics and data', '週二回とし、平日は図解とデータページで更新する'], ['省下的時間，給疫調也給睡眠', 'The hours saved go to tracing, and to sleep', '浮いた時間は、調査と睡眠に充てます'], 'burn-7 cred-.005 fat-.02', { sets: 'briefing_weekly' }),
      C('kids', ['讓學童提問：「男生可以戴粉紅色口罩嗎？」', 'Take questions from children: "Can boys wear pink masks?"', '子どもの質問を受ける：「男の子がピンクのマスクをしてもいい？」'], ['五個大人明天都會戴粉紅色', 'Tomorrow five grown-ups will wear pink', '明日は大人五人が、そろってピンクを着けます'], 'trust+.04 fat-.03 info-.01', { sets: 'pink_masks' }),
      C('daily', ['每天照開，天天見面', 'Keep it daily', '毎日続ける'], ['儀式感也是一種防疫物資', 'Ritual is also a kind of medical supply', '習慣もまた、一つの防疫物資です'], 'trust+.01 burn+5'),
    ]),

  E('commander_storm', '2-6', 'any', { tags: 'scandal personal', w: 1.5, speaker: 'comms' },
    ['你自己的照片', 'A photograph of you', 'あなた自身の写真'],
    ['週刊今晚出刊，封面是你。上個月某場會議結束後的聚餐，桌上十一個人，當時的規定是十人，你沒有戴口罩，正在笑。照片是真的，角度也刻意。女兒傳來訊息：「我同學都在問，那是你嗎？」發言人準備了三份稿子。',
      'A weekly magazine is out tonight with you on the cover: a dinner after a meeting last month, eleven people at a table when the rule was ten, you unmasked and laughing. The photograph is genuine, and the angle is deliberate. Your daughter texts: "My classmates are all asking if that\'s you." Your spokesperson has prepared three statements.',
      '今夜発売の週刊誌の表紙は、あなたです。先月、会議の後の会食で、当時の規則は十人までなのに食卓には十一人。あなたはマスクを外して笑っています。写真は本物で、撮り方には意図があります。娘からメッセージが来ました。「クラスのみんなが、あれは本人なのかって聞いてくる」。報道官は三種類の原稿を用意しました。'],
    [
      C('fine', ['主動繳交罰鍰並道歉', 'Pay the fine voluntarily and apologise', '自ら罰金を納め、謝罪する'], ['規定對你和對攤販一樣', 'The rule is the same for you as for a street vendor', '規則は、屋台の店主にもあなたにも同じです'], 'conf-.02 cred+.03 trust+.01', { sets: 'paid_own_fine' }),
      C('context', ['說明那是工作會議的延伸', 'Explain that it was an extension of a work meeting', '仕事の会議の延長だったと説明する'], ['技術上可以這麼說', 'Technically it can be put that way', '厳密に言えば、そうも言えます'], 'conf-.05 cred-.06 trust-.03 info+.03', { sets: 'excuse' }),
      C('resign', ['向院長口頭請辭，由院長決定', 'Offer your resignation and let the Premier decide', '行政院長に辞意を伝え、判断を委ねる'], ['有時候留下來需要先放下', 'Sometimes you must let go before you can stay', '留まるために、一度手放すことが必要なときもあります'], 'p(.8){conf+.05 cred+.03 pc-4}{conf-.12}', { sets: 'offered_resign' }),
    ]),

  E('wha_shut', '1-7', 'any', { tags: 'international diplomacy', months: [4, 5], w: 3, speaker: 'diplomat' },
    ['日內瓦門外', 'Outside the door in Geneva', 'ジュネーブの扉の外'],
    ['世界衛生大會下週開幕，邀請函今年仍然沒有來。友邦會替你們發言兩分鐘，記者證也被拒發。你們準備了一整套本土群聚的資料，這可能是全球最早觀察到無症狀傳播的完整疫調之一。代表團問：是站在門外舉牌，還是把資料直接給全世界？',
      'The World Health Assembly opens next week, and again no invitation has come. Friendly states will speak for you for two minutes, and your journalists have been refused accreditation. You have a full set of local cluster data, possibly among the earliest complete investigations anywhere to show asymptomatic spread. Your delegation asks: stand outside with a placard, or hand the data straight to the world?',
      '世界保健総会は来週開幕しますが、今年も招待状は届きませんでした。友好国が二分間代弁してくれる予定で、記者証の発給も拒まれています。手元には国内クラスターの一連のデータがあります。無症状者からの感染を示した、世界でも最も早い時期の調査の一つかもしれません。代表団が尋ねます。扉の外で訴えるか、それともデータを世界に直接届けるか。'],
    [
      C('publish', ['論文與去識別化資料同步公開', 'Publish the paper with de-identified data', '論文と匿名化したデータを同時に公開する'], ['科學沒有會員資格的問題', 'Science has no membership', '科学に、加盟資格は要りません'], 'intl+10 data+4 cred+.02', { sets: 'open_science' }),
      C('forum', ['在場外舉辦「台灣經驗」論壇', 'Hold a side forum on the Taiwan experience', '会場外で「台湾の経験」フォーラムを開く'], ['來的人比預期多，合照比簽約多', 'More people than expected; more photos than agreements', '予想より人は来ます。協定より記念写真のほうが多いでしょう'], 'intl+6 pc+3 trust+.01', { cost: [5, 0] }),
      C('skip', ['今年低調，把力氣留在國內', 'Keep a low profile and save your strength for home', '今年は控えめにし、力を国内に注ぐ'], ['沒有人會注意到缺席，這正是問題', 'No one will notice the absence, which is the problem', '不在に気づく人はいません。そこが問題なのです'], 'intl-4 burn-3'),
    ]),

  E('mask_gift', '1-5', 'respiratory', { tags: 'diplomacy supplies', w: 1.5, when: 'm.supply>58', speaker: 'diplomat' },
    ['要不要印上那幾個字', 'What to print on the box', '箱に何と記すか'],
    ['第一批援外口罩已經裝箱。邦交國要兩百萬片，歐洲三個國家也在問。外交部想在箱子上印「Taiwan Can Help」，有評論者覺得像廣告；國內則有人在排隊，問自己買不到的那兩片去了哪裡。',
      'The first donated masks are boxed. A diplomatic ally has asked for two million, and three European countries are asking as well. The foreign ministry wants "Taiwan Can Help" on every box; some commentators say it looks like advertising. Meanwhile someone in a queue at home asks where the two masks they could not buy have gone.',
      '最初の支援用マスクが箱詰めされました。外交関係のある国が二百万枚を求め、欧州の三か国からも打診があります。外交部は箱に「Taiwan Can Help」と記したいと言い、宣伝のようだという論評もあります。一方、国内で列に並ぶ人は、自分が買えなかった二枚はどこへ行ったのかと尋ねています。'],
    [
      C('send', ['送，並同步調高國內配額', 'Send them and raise the home ration at the same time', '送ると同時に、国内の割当を増やす'], ['兩件事同一天宣布', 'Announce both on the same day', '二つを同じ日に発表します'], 'intl+12 supply-7 trust+.01', { cost: [8, 2], sets: 'mask_diplomacy' }),
      C('quiet', ['送，但不印字、不發新聞稿', 'Send them, with nothing printed and no press release', '送るが、何も印字せず報道発表もしない'], ['對方會記得，別人不會知道', 'They will remember, and no one else will know', '相手は覚えています。ほかの誰も知りません'], 'intl+8 supply-5'),
      C('home', ['國內優先，暫緩援外', 'Home first; postpone the donations', '国内を優先し、支援は見送る'], ['合理，而機會只有這一季', 'Reasonable, and the chance lasts only this season', '合理的です。ただし機会は今季限りです'], 'intl-6 trust+.01 supply+2'),
    ]),

  E('sms_checkin', '2-5', 'respiratory', { tags: 'digital privacy', w: 2, speaker: 'digital' },
    ['十五位數字的簡訊', 'A fifteen-digit text message', '十五桁の数字のメッセージ'],
    ['民間工程師三天做出簡訊實聯制：掃碼、傳到 1922，不必下載任何東西。店家留的只是一組代碼，不必再傳閱那本寫滿電話的簿子。上線兩週後，一位法官公開投書：警方以搜索票調閱這些簡訊，追的不是病毒，是人。你在上線那天說過：只供疫調使用。',
      'Volunteer engineers built a text check-in in three days: scan a code, send it to 1922, nothing to download. Shops no longer pass round a notebook full of phone numbers. Two weeks later a judge writes publicly that police have used warrants to pull these messages, tracing not a virus but a person. On launch day you said: for contact tracing only.',
      '有志の技術者が三日でSMSによる連絡先登録を作り上げました。コードを読み取って1922に送るだけで、アプリは要りません。電話番号の並ぶ帳面を店で回す必要もなくなりました。開始から二週間後、ある裁判官が新聞に投稿しました。警察が令状でこれらのメッセージを取得し、追っているのはウイルスではなく人だ、と。開始の日、あなたは「疫学調査にのみ使う」と言いました。'],
    [
      C('wall', ['明定不得作犯罪偵查，二十八天刪除並受稽核', 'Bar use in criminal cases, delete after 28 days, invite audit', '捜査目的の利用を禁じ、二十八日で削除、監査を受け入れる'], ['守住當初那句話', 'Keep the sentence you said on day one', '初日に言った言葉を守ります'], 'priv-10 trust+.04 asc:45@r', { cost: [2, 5], sets: 'data_wall' }),
      C('serious', ['僅重大刑案得依法調閱', 'Allow access only in serious criminal cases', '重大犯罪に限り、法に基づく取得を認める'], ['聽起來合理，而破例正是這樣開始的', 'Sounds reasonable, which is how exceptions begin', 'もっともらしく聞こえます。例外はそうやって始まります'], 'priv+5 asc:30@r trust-.01'),
      C('scrap', ['停用實聯制', 'Scrap the check-in system', '連絡先登録を廃止する'], ['隱私保住了，疫調少了一隻眼睛', 'Privacy is safe and tracing loses an eye', '個人情報は守られ、調査は片目を失います'], 'priv-8 data-7 seed+12'),
    ]),

  E('apps', '1-5', 'respiratory', { tags: 'digital privacy', w: 1, speaker: 'digital' },
    ['藍牙擦肩而過', 'Passing by on Bluetooth', 'Bluetoothのすれ違い'],
    ['「社交距離」App 不蒐集姓名、不記錄位置，只讓手機之間交換隨機代碼。問題是下載率要到兩成才有感，現在是百分之六。資安團隊說它是所有工具裡最乾淨的一個；疫調同仁說它也是最沒用的一個，因為誰都不知道是誰。兩邊都說對了。',
      'The exposure app collects no names and no locations; phones simply exchange random codes. The trouble is that it needs twenty per cent uptake to matter, and it has six. The security team calls it the cleanest tool you own. The investigators call it the least useful, because nobody knows who anybody is. Both are right.',
      '接触通知アプリは氏名も位置情報も集めず、端末同士が無作為な符号を交換するだけです。効果が出るには普及率二割が必要ですが、今は六パーセントです。セキュリティ担当は最も安全な道具だと言い、調査員は最も役に立たない道具だと言います。誰が誰なのか、わからないからです。どちらも正しいのです。'],
    [
      C('promote', ['結合電信業者推廣，公開原始碼', 'Promote it with carriers and publish the source', '通信事業者と普及を進め、ソースコードを公開する'], ['用透明換下載', 'Trade transparency for downloads', '透明性と引き換えに普及を図ります'], 'asc:60@r priv-3 trust+.01', { cost: [6, 0], sets: 'app_open' }),
      C('merge', ['要求加入實名與定位', 'Add names and locations', '実名と位置情報を加える'], ['疫調好用了，下載率歸零', 'Useful to investigators, and downloads fall to zero', '調査には便利になり、利用者はいなくなります'], 'priv+11 data+2 trust-.03'),
      C('leave', ['維持現狀，不強推', 'Leave it as it is', '現状のまま、無理に進めない'], ['它安靜地待在百分之六的手機裡', 'It sits quietly on six per cent of phones', '六パーセントの端末の中で、静かに眠ります'], 'data+1'),
    ]),
];
