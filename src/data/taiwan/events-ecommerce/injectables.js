// Cross-border commerce family II: unlicensed injectable products bought through an overseas
// marketplace and given in informal settings — contamination on one side, false protection on the other.
import { E, C } from '../dsl.js';

export const EC_INJECT = [
  E('ec_inj_arm', '0-4', 'contact any', { pov: 'epi_physician', tags: 'ecommerce injectables chain-head', w: 1.5 },
    ['手臂上的那一針', 'The injection in the arm', '腕に打たれた一本'],
    ['一位二十八歲女性因為手臂紅腫化膿住院，膿液培養長出不尋常的菌。她說那一針是在一間「工作室」打的，產品從境外電商平台代購，群組裡叫它「免疫加強針」。\n\n同一個群組有兩百多人。護理師問她知不知道那是什麼，她說：「賣家說是跟醫院一樣的東西，只是比較便宜。」',
      'A woman of twenty-eight is admitted with a red, swollen, suppurating arm, and the pus grows an unusual organism. The injection was given in a "studio"; the product was bought for her through an overseas marketplace, and the chat group calls it an "immune booster."\n\nThere are more than two hundred people in that group. The nurse asks whether she knew what it was. "The seller said it is the same as the hospitals use, only cheaper."',
      '二十八歳の女性が、腕の発赤、腫れ、化膿で入院しました。膿の培養から、見慣れない菌が出ます。注射を受けたのは「スタジオ」と呼ばれる部屋で、製品は国外の電子商取引の場を通じた代理購入、グループでは「免疫強化の注射」と呼ばれていました。\n\nそのグループには二百人以上がいます。何なのか知っていたかと看護師が聞くと、彼女は答えました。「病院と同じもので、安いだけだと売り手が言っていました」。'],
    [
      C('two', ['兩件事同時處理：這一批產品，和打過的人', 'Handle two things at once: this batch, and everyone who received it', '二つを同時に扱う。この製品群と、打たれた人たち'], ['第一天的名單有十九人，第三天變成六十四人', 'Nineteen names on day one, sixty-four by day three', '初日の名簿は十九人、三日目には六十四人になりました'], 'data+6 asc:14@t local+3', { sets: 'ec_inj_both', next: 'ec_inj_group@2' }),
      C('clinical', ['先把臨床處理與檢體保存做好', 'Get the clinical care and the specimens right first', 'まず臨床の処置と検体の保存をきちんとする'], ['膿液分離株留下來了。兩週後，它會是關鍵', 'The isolate is kept. In two weeks it will be the key', '分離株は保存されました。二週間後、これが鍵になります'], 'data+5 surv.labnet+1', { next: 'ec_inj_group@2' }),
      C('report', ['先通知食藥主管機關，由他們處理產品', 'Notify the medicines regulator and leave the product to them', '医薬品の規制当局に連絡し、製品はそちらに任せる'], ['公文很快。那一週，工作室照常營業', 'The letter goes quickly. That week the studio opens as usual', '文書は速く出ました。その週、スタジオは平常どおり営業しています'], 'data+3', { next: 'ec_inj_group@2' }),
    ]),

  E('ec_inj_group', '0-5', 'contact any', { pov: 'investigator', chain: true, tags: 'ecommerce injectables traceback', w: 1 },
    ['兩百人的群組', 'A group of two hundred', '二百人のグループ'],
    ['群組裡的人不是壞人，大多是互相推薦的朋友、同事、同學。接龍的訊息裡有金額、有時間、有「已收到」。\n\n但是他們也害怕：怕被罰、怕被公司知道、怕被說是笨。有人已經把對話刪掉了。要讓一群害怕的人說話，第一句話非常重要。',
      'The people in the group are not villains. They are friends, colleagues and classmates who recommended it to one another. The sign-up threads have amounts, times and "received."\n\nThey are also frightened: of penalties, of employers finding out, of being thought foolish. Some have already deleted the conversation. With frightened people the first sentence matters more than any other.',
      'グループの人たちは悪人ではありません。多くは互いに勧め合った友人、同僚、同級生です。申し込みの連なりには、金額と時刻と「受け取りました」が並びます。\n\n同時に、彼らは恐れています。罰せられること、勤め先に知られること、愚かだと言われること。すでに会話を消した人もいます。おびえている人たちに話してもらうには、最初の一言がいちばん大切です。'],
    [
      C('safe', ['公告：主動聯繫者不罰、免費檢查、不通知公司', 'Announce: come forward and you are not penalised, the tests are free, and no employer is told', '告知する。自分から連絡すれば罰しない、検査は無料、勤め先には知らせない'], ['兩天內，一百二十七人聯絡我們', 'A hundred and twenty-seven people make contact within two days', '二日で、百二十七人から連絡がありました'], 'data+7 trust+.03@r priv-2', { cost: [1, 0], sets: 'ec_inj_amnesty', next: 'ec_inj_studio@2' }),
      C('legal', ['循司法途徑調取群組與金流', 'Obtain the chat and the payments through the courts', '司法の手続きで、グループと資金の流れを取得する'], ['名單很完整。願意接電話的人，少了一半', 'A complete list. Half as many people answer the phone', '名簿は完全でした。電話に出る人は半分になりました'], 'data+5 priv+4 trust-.03@r', { next: 'ec_inj_studio@2' }),
      C('public', ['公開呼籲，請打過的人就醫', 'Appeal publicly for anyone who was injected to seek care', '打った人は受診するよう、公に呼びかける'], ['來的人大多不是那個群組的', 'Most of those who come were never in that group', '来たのは、そのグループではない人がほとんどでした'], 'info+.02@r data+3', { next: 'ec_inj_studio@2' }),
    ]),

  E('ec_inj_studio', '0-5', 'contact', { pov: 'investigator', chain: true, tags: 'ecommerce injectables site', w: 1 },
    ['沒有招牌的那一間', 'The room with no sign', '看板のない部屋'],
    ['工作室在住宅大樓的六樓，門口沒有招牌。裡面有一張美容床、一台小冰箱、一盒酒精棉、一個滿出來的鋒利物收集盒，還有一本手寫的預約簿。\n\n做事的人有護理背景。她說：「我知道這樣不對。可是她們本來就要打，去外面打更危險。」預約簿上，這三個月有一百八十六筆。',
      'The studio is on the sixth floor of a residential block, with no sign on the door. Inside: a treatment couch, a small refrigerator, a box of alcohol swabs, an overflowing sharps bin and a handwritten appointment book.\n\nThe person doing the injecting has nursing training. "I know it is wrong," she says. "But they were going to have it anyway, and outside it is more dangerous." The book holds a hundred and eighty-six appointments over three months.',
      'スタジオは住宅棟の六階にあり、扉に看板はありません。中には施術台が一台、小さな冷蔵庫、アルコール綿の箱、あふれた鋭利物の容器、そして手書きの予約帳。\n\n施術していた人には看護の経験があります。「いけないことだとわかっています。でも、どうせ打つのなら、よそで打つほうが危ない」。予約帳には、この三か月で百八十六件が記されていました。'],
    [
      C('book', ['保全預約簿與冰箱裡的產品，逐一回溯', 'Secure the book and the refrigerator, and work backwards through both', '予約帳と冷蔵庫の製品を保全し、一件ずつさかのぼる'], ['冰箱裡有四種產品，三種沒有中文標示', 'Four products in the refrigerator, three with no label in Chinese', '冷蔵庫には四種類、うち三種類には中国語の表示がありません'], 'data+7 asc:14@t', { sets: 'ec_inj_book', next: 'ec_inj_false@2' }),
      C('offer', ['告訴她：她的紀錄可以保護一百八十六個人', 'Tell her that her book can protect a hundred and eighty-six people', '彼女に伝える。あなたの記録が百八十六人を守る'], ['她把另一本也拿出來了，那一本在抽屜最裡面', 'She brings out a second book, from the back of a drawer', '彼女はもう一冊、引き出しの奥から出してきました'], 'data+8 trust+.02@t', { sets: 'ec_inj_book', next: 'ec_inj_false@2' }),
      C('seal', ['查封並移送，資料後續再說', 'Seal the place, refer her for prosecution, and get the records later', '封鎖して送致し、記録は後から'], ['第二天，預約簿不見了', 'The next day the book is gone', '翌日、予約帳はなくなっていました'], 'data-4 priv+2', { next: 'ec_inj_false@2' }),
    ]),

  E('ec_inj_false', '1-5', 'respiratory any', { pov: 'epi_physician', chain: true, tags: 'ecommerce injectables false-protection', w: 1 },
    ['以為自己有保護的人', 'People who believe they are protected', '守られていると思っている人'],
    ['更棘手的一半來了。那一批產品裡，有一種被當成某種疫苗在賣——打過的人以為自己已經有保護力，因此沒有接受正規接種。\n\n現在社區正好有一波可以靠疫苗預防的疾病在傳。對這群人而言，最大的風險不是那一針裡的東西，而是那一針給他們的錯覺。',
      'The harder half arrives. One of the products was sold as a vaccine, and those who received it believe they are protected, so they never took the real one.\n\nA vaccine-preventable disease is circulating right now. For this group the great risk is not what was in the syringe but what the syringe made them believe.',
      '難しいほうの半分が来ました。製品の一つはあるワクチンとして売られており、打った人は自分には免疫があると信じています。だから、正規の接種を受けていません。\n\nいま地域では、ワクチンで防げる病気が流行しています。この人たちにとって最大の危険は、注射の中身ではなく、注射が与えた思い込みのほうです。'],
    [
      C('revax', ['一律視為未接種，安排補種並說明為什麼', 'Treat everyone as unvaccinated, arrange the real doses and explain why', '全員を未接種として扱い、正規の接種を手配し、理由を説明する'], ['有人問：「那我之前打的是什麼？」這個問題沒有好答案', '"Then what was it that I had?" There is no good answer to that', '「では、前に打ったのは何だったんですか」。この問いに、良い答えはありません'], 'uptake:21@r data+6 vstock-2', { cost: [2, 0], sets: 'ec_inj_revax', next: 'ec_inj_trust@2' }),
      C('test', ['先驗抗體，有保護力的就不補種', 'Check antibodies first and spare those who are protected', 'まず抗体を調べ、免疫のある人には接種しない'], ['六十四人驗了三天。期間有兩位暴露', 'Sixty-four people, three days of testing. Two are exposed meanwhile', '六十四人の検査に三日。その間に二人が曝露しました'], 'data+4 seed+5@r supply-2', { next: 'ec_inj_trust@2' }),
      C('later', ['等這一波過去再處理', 'Deal with it after this wave', 'この波が過ぎてから対応する'], ['第十一天，其中一位住院', 'On day eleven one of them is admitted', '十一日目、そのうちの一人が入院しました'], 'seed+8@r data+1', { next: 'ec_inj_trust@2' }),
    ]),

  E('ec_inj_trust', '1-6', 'any', { pov: 'centre_director', chain: true, tags: 'ecommerce injectables risk-communication', w: 1.1 },
    ['真的疫苗怎麼辦', 'What becomes of the real vaccine', '本物のワクチンはどうなるか'],
    ['新聞標題是〈打到爛針〉。三天後，正規疫苗的預約量掉了兩成。有人在留言區說：「連政府都說有假的，那真的能信嗎？」\n\n這是這個事件最貴的部分：一支假產品，傷害的是真產品的信任。而信任掉下去的速度，永遠比爬上來快。',
      'The headline is "The Bad Needle." Three days later bookings for the real vaccine are down by a fifth. Someone writes: "Even the government says there are fakes. So can the real one be trusted?"\n\nThis is the most expensive part of the whole affair: one counterfeit damages confidence in the genuine. And confidence always falls faster than it climbs.',
      '見出しは「ひどい注射」。三日後、正規のワクチンの予約が二割落ちました。コメント欄にはこうあります。「政府自身が偽物があると言っている。では本物は信じられるのか」。\n\nこの事案でいちばん高くつくのは、ここです。偽の製品が傷つけるのは、本物への信頼です。そして信頼は、上がるよりいつも速く下がります。'],
    [
      C('separate', ['把兩件事徹底分開講：來源可查的疫苗，和沒有來源的注射', 'Separate the two completely: a vaccine you can trace, and an injection you cannot', '二つを徹底して分けて語る。出どころをたどれるワクチンと、たどれない注射'], ['記者會上放了兩張照片：一張有批號，一張沒有', 'Two photographs at the briefing: one with a batch number, one without', '会見で写真を二枚示しました。ロット番号のあるものと、ないもの'], 'cred+.04 info-.04@r uptake:21@r', { sets: 'ec_inj_separate', next: 'ec_inj_vendor@2' }),
      C('how', ['教民眾怎麼自己查：合格場所、批號、接種紀錄', 'Teach people how to check for themselves: licensed premises, batch numbers, the record', '自分で確かめる方法を教える。正規の施設、ロット番号、接種記録'], ['那一週，衛生所接到最多的問題是「怎麼查」', 'That week the commonest question at the health centres is how to check', 'その週、保健所に最も多かった問いは「どう確かめるのか」でした'], 'data+5 trust+.03@r info-.02@r', { next: 'ec_inj_vendor@2' }),
      C('silent', ['少講，怕越講越亂', 'Say less, for fear of making it worse', '語りすぎると混乱すると考え、口数を減らす'], ['沉默留下的空位，三天內就被填滿了', 'The space left by silence is filled within three days', '沈黙が残した空白は、三日で埋まりました'], 'info+.05@r cred-.03', { next: 'ec_inj_vendor@2' }),
    ]),

  E('ec_inj_vendor', '1-6', 'any', { pov: 'centre_director', chain: true, tags: 'ecommerce injectables supply-chain', w: 1 },
    ['往上游走三層', 'Three layers upstream', '三つ上の層へ'],
    ['往上游是：工作室、群組團主、代購、境外賣場，以及某個我們看不到的倉庫。每往上一層，能用的法律工具就少一些，能查的資料也少一些。\n\n檢調願意合作，但是他們要的是刑事證據；我們要的是「還有誰打了」。兩種需求可以互相幫忙，也可以互相絆住。',
      'Upstream it goes: the studio, the group organiser, the buying agent, the overseas marketplace, and some warehouse we cannot see. Each layer up, there are fewer legal tools and less data.\n\nThe prosecutors are willing, and what they want is criminal evidence; what we want is who else was injected. The two needs can help each other, or trip each other up.',
      '上流をたどると、スタジオ、グループの主催者、代理購入者、国外の販売の場、そして見えないどこかの倉庫へと続きます。一層上がるごとに、使える法的な道具も、見られるデータも減ります。\n\n検察は協力的で、求めているのは刑事の証拠。こちらが求めているのは「ほかに誰が打ったか」。二つの必要は、助け合うこともあれば、足を引っ張り合うこともあります。'],
    [
      C('mou', ['先和檢調講清楚：我們要名單，不要被告', 'Be explicit with the prosecutors: we want names to protect, not defendants', '検察にはっきり伝える。欲しいのは守るべき人の名簿で、被告ではない'], ['名單在第二天下午送來，個資欄位已經遮掉', 'The list arrives the next afternoon, with the personal fields masked', '名簿は翌日の午後に届きました。個人の欄は伏せられています'], 'data+7 priv-2 local+3', { sets: 'ec_inj_mou', next: 'ec_inj_second@2' }),
      C('parallel', ['兩條線各走各的', 'Let the two lines run separately', '二つの線を、それぞれ別に進める'], ['同一批人被問了兩次，其中一位再也不接電話', 'The same people are questioned twice; one of them stops answering', '同じ人たちが二度聞かれ、一人はもう電話に出なくなりました'], 'data+3 trust-.02@r', { next: 'ec_inj_second@2' }),
      C('wait', ['等司法程序結束再接手', 'Wait for the proceedings to finish', '司法手続きが終わるのを待つ'], ['三個月。那三個月裡，工作室搬了一次家', 'Three months. In those three months the studio moves once', '三か月。その間に、スタジオは一度引っ越しました'], 'data-3 seed+6@r', { next: 'ec_inj_second@2' }),
    ]),

  E('ec_inj_second', '1-6', 'contact', { pov: 'epi_physician', chain: true, tags: 'ecommerce injectables bloodborne', w: 1 },
    ['共用的那一瓶', 'The vial that was shared', '共用されていた一瓶'],
    ['預約簿顯示，有幾天的預約擠在同一個下午。那幾天的產品是多劑量瓶裝，而且只有一支抽取用的針頭。\n\n這代表的不只是那一種菌：還要考慮血液傳播的病毒。要通知的人，從「打過這批產品的人」變成「那幾個下午在場的人」。',
      'The book shows days when the appointments are packed into one afternoon. On those days the product came in multi-dose vials, and there was one drawing-up needle.\n\nThat means more than one organism: bloodborne viruses have to be considered too. The people to be told change from "everyone who had this product" to "everyone present on those afternoons."',
      '予約帳を見ると、ある日の予約が同じ午後に詰まっています。その日の製品は複数回分の瓶入りで、吸い上げ用の針は一本だけでした。\n\nこれが意味するのは、あの菌だけではありません。血液を介するウイルスも考えねばなりません。知らせるべき人は「この製品を打った人」から「その午後にいた人」へと変わります。'],
    [
      C('widen', ['擴大通知與篩檢範圍，並說明為什麼擴大', 'Widen the notification and screening, and explain why it widened', '通知と検査の範囲を広げ、なぜ広げたのかも説明する'], ['範圍從六十四人變成一百八十六人', 'From sixty-four people to a hundred and eighty-six', '六十四人から百八十六人へ'], 'data+7 asc:21@r trust+.02@r', { cost: [2, 0], sets: 'ec_inj_widen', next: 'ec_inj_victim@2' }),
      C('ask', ['先問每一位當天在場的人記得什麼', 'Ask everyone present that day what they remember', 'その日いた人に、覚えていることを聞く'], ['有三位記得「她換了針頭，但是沒有換那個瓶子」', 'Three remember that she changed the needle but not the vial', '三人が覚えていました。「針は替えたけれど、瓶は替えなかった」'], 'data+6', { next: 'ec_inj_victim@2' }),
      C('narrow', ['維持原範圍，避免過度恐慌', 'Keep the original scope, to avoid alarm', '範囲は変えず、過度の不安を避ける'], ['四個月後，兩位在捐血時被驗出來', 'Four months later two are found when they give blood', '四か月後、二人が献血の検査で見つかりました'], 'data-2 seed+4@r cred-.02', { next: 'ec_inj_victim@2' }),
    ]),

  E('ec_inj_victim', '2-6', 'any', { pov: 'health_nurse', chain: true, tags: 'ecommerce injectables stigma', w: 1 },
    ['她不想讓先生知道', 'She does not want her husband to know', '夫には知られたくない'],
    ['一位四十一歲的女性，需要三次追蹤抽血。她的問題不是治療，是：這件事會不會出現在任何一張單子上、會不會有人打電話到家裡、會不會在紀錄上留下什麼。\n\n她說：「我只是想讓自己好看一點，就這樣而已。」她哭的時候很小聲，怕被外面聽見。',
      'A woman of forty-one needs three follow-up blood tests. Her questions are not about treatment. Will this appear on any form, will anyone telephone the house, will anything stay in her record?\n\n"I only wanted to look a little better," she says. "That is all." She cries quietly, afraid of being heard outside.',
      '四十一歳の女性に、三回の追跡採血が必要です。彼女の問いは治療のことではありません。これはどこかの書類に載るのか、家に電話が来るのか、記録に何か残るのか。\n\n「少しきれいに見えたかっただけなんです。それだけで」。泣く声は小さく、外に聞こえるのを恐れていました。'],
    [
      C('design', ['設計一條不留痕跡的追蹤路徑：代碼、指定時段、單一聯絡人', 'Design a follow-up path that leaves no trace: a code, a set time slot, one contact person', '痕跡を残さない追跡の道をつくる。コード、指定の時間帯、窓口は一人'], ['一百八十六人裡，完成三次追蹤的有一百七十一位', 'Of the hundred and eighty-six, a hundred and seventy-one complete all three', '百八十六人のうち、三回とも完了したのは百七十一人でした'], 'data+7 trust+.04@r priv-4', { cost: [1, 0], sets: 'ec_inj_quiet_path', next: 'ec_inj_market@2' }),
      C('normal', ['照一般流程，由各院所自行追蹤', 'Use the ordinary route and let each clinic follow up', '通常の手順で、各医療機関が追跡する'], ['完成率六成一。缺的那四成，沒有人知道是誰', 'Sixty-one per cent complete. Nobody knows who the other thirty-nine are', '完了率は六十一％。残る三十九％が誰なのかは、誰にもわかりません'], 'data+3 asc:14@r', { next: 'ec_inj_market@2' }),
      C('mandate', ['全部強制納入通報系統', 'Put everyone into the notification system', '全員を届出のシステムに載せる'], ['第二天，有人在網路上問怎麼用別人的名字就醫', 'Next day someone asks online how to be seen under another name', '翌日、他人の名前で受診する方法を尋ねる書き込みが出ました'], 'priv+5 data+2 trust-.04@r', { next: 'ec_inj_market@2' }),
    ]),

  E('ec_inj_market', '2-6', 'any', { pov: 'centre_director', chain: true, tags: 'ecommerce injectables demand', w: 1 },
    ['需求不會因為查封而消失', 'Sealing the door does not remove the demand', '封鎖しても需要は消えない'],
    ['工作室關了，群組解散了。兩週後，另一個群組開了，名字不一樣，管理員是同一個人的另一個帳號。\n\n真正的問題在需求：價格、等待時間、以及「正規管道看起來很遠」。如果只處理供給，下一間工作室會開在隔壁巷子。',
      'The studio is closed and the group dissolved. A fortnight later another group opens under a different name, administered by the same person\'s second account.\n\nThe real problem is demand: price, waiting time, and how far away the proper route feels. Deal only with supply and the next studio opens in the next lane.',
      'スタジオは閉じられ、グループも解散しました。二週間後、別の名前のグループができます。管理人は、同じ人物の別のアカウントです。\n\n本当の問題は需要です。価格、待ち時間、そして「正規の窓口は遠い」という感覚。供給だけを断てば、次のスタジオは隣の路地に開きます。'],
    [
      C('access', ['把正規管道變近：延長時段、透明價格、合格名單上線', 'Bring the proper route closer: longer hours, clear prices, a published list of licensed places', '正規の窓口を近づける。時間を延ばし、価格を明示し、正規の一覧を公開する'], ['三個月後，那個群組的人數不再成長', 'Three months later the group stops growing', '三か月後、そのグループの人数は増えなくなりました'], 'trust+.04@r data+5 econ-.001@r', { cost: [3, 0], sets: 'ec_inj_access', next: 'ec_inj_close@3' }),
      C('police', ['加強取締，提高罰則', 'Step up enforcement and raise the penalties', '取り締まりを強め、罰則を引き上げる'], ['新的群組改成只收熟人介紹', 'The new group admits members by personal introduction only', '新しいグループは、知人の紹介だけを受け入れるようになりました'], 'data+2 priv+2 trust-.01@r', { next: 'ec_inj_close@3' }),
      C('educate', ['做一支短片：怎麼分辨合格的場所與產品', 'Make a short film on how to tell a licensed place and product', '短い動画を作る。正規の施設と製品の見分け方'], ['最多人問的問題是：「那為什麼正規的要等三個月？」', 'The commonest question it gets is why the proper route takes three months', '最も多かった質問は「では、なぜ正規は三か月待つのですか」でした'], 'info-.02@r data+3', { cost: [1, 0], next: 'ec_inj_close@3' }),
    ]),

  E('ec_inj_close', '2-7', 'any', { pov: 'centre_director', chain: true, tags: 'ecommerce injectables endgame', w: 1 },
    ['要寫進哪一本手冊', 'Which manual this goes into', 'どの手引きに書き入れるか'],
    ['事件收尾。感染的那一群人痊癒了十九位，兩位還在治療；補種的人完成了八成；正規疫苗的預約量花了七週才回到原來的水準。\n\n現在的問題是：這件事要留下什麼。它既不是純粹的傳染病事件，也不是純粹的藥政事件，所以它很容易變成沒有人的事。',
      'The event is closing. Nineteen of the infected have recovered and two are still being treated; eighty per cent of those who needed real doses have had them; bookings for the genuine vaccine took seven weeks to come back.\n\nThe question now is what to leave behind. This was neither purely a communicable disease event nor purely a regulatory one, which makes it very easy for it to become nobody\'s.',
      '事案は終わりに向かっています。感染した人のうち十九人が回復し、二人はまだ治療中。正規の接種が必要だった人の八割が完了し、本物のワクチンの予約が元の水準に戻るまでには七週間かかりました。\n\n問うべきは、何を残すかです。これは純粋な感染症の事案でも、純粋な薬事の事案でもありません。だからこそ、誰のものでもない事案になりやすいのです。'],
    [
      C('playbook', ['寫成一本共用腳本：衛生、藥政、檢調、地方各自的第一個二十四小時', 'Write a shared playbook: the first twenty-four hours for health, regulators, prosecutors and local bureaus', '共通の手順書にする。衛生、薬事、検察、地方、それぞれの最初の二十四時間'], ['隔年，另一種產品出現，第一個二十四小時只花了九小時', 'The next year another product appears, and the first twenty-four hours take nine', '翌年、別の製品が現れました。「最初の二十四時間」は九時間で終わりました'], 'data+8 local+5 cred+.03', { sets: 'ec_inj_playbook' }),
      C('close', ['結案，個案持續追蹤', 'Close the file and continue individual follow-up', '事案を終結し、個々の追跡は続ける'], ['追蹤做完了。手冊沒有改', 'The follow-up finished. No manual changed', '追跡は終わりました。手引きは変わりませんでした'], 'conf+2 data+2'),
      C('law', ['推動修法，提高罰則', 'Press for a change in the law and heavier penalties', '法改正を推し、罰則を強める'], ['三讀通過要兩年。那兩年，群組一直都在', 'The bill takes two years. In those two years the groups never stop', '成立まで二年。その二年、グループは途切れませんでした'], 'pc-2 data+1 p(.4){seed+6@r}', { cost: [0, 2] }),
    ]),
];
