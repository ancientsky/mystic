// The cell broadcast (災防告警細胞廣播) as a decision. The action `tw.act.cell_broadcast` or the scene `tw.cb_proposal`
// opens two pages: the wording (cb_draft) and the sending (cb_send). What it does then depends on how often it was used.
//
// Flags: tw.cbs.sent    broadcasts so far
//        tw.cbs.recent  broadcasts still ringing in people's ears; a ticker line lowers it 21 days after each one
//        tw.cbs.off     how many times the country has started to switch notices off
// Three landing lines are queued for every broadcast and only the one whose condition holds is shown (the engine drops the
// others): fresh (recent 1), tired (2), ignored (3 or more). A nationwide send counts twice.
//
// Sources and limits of what is claimed: factcheck.js, "Cell broadcast". The length limit is not quantified on purpose.
import { E, C, fx } from '../dsl.js';

export const CBS_FLAGS = { sent: 'tw.cbs.sent', recent: 'tw.cbs.recent', off: 'tw.cbs.off' };
export const FADE_DAYS = 21;
const flag = (name, x) => ({ op: 'flag', name: CBS_FLAGS[name], x, add: true });
const queue = (id, delay) => ({ op: 'trigger', id: `tw.cb_${id}`, delay });
const recent = (op, x) => ({ flag: CBS_FLAGS.recent, op, x });
/** What pressing "send" does, whatever the text. `n`: how much of people's patience it uses. */
export const broadcast = (n = 1, delay = 1) => [flag('sent', 1), flag('recent', n), ...['fresh', 'tired', 'ignored'].map((k) => queue(k, delay)), ...Array.from({ length: n }, () => queue('fade', FADE_DAYS))];
const plus = (choice, ...ops) => { choice.effects.push(...ops); return choice; };
const line = (id, effects, conditions, sev, title, body) => {
  const ev = E(`cb_${id}`, '0-7', 'any', { chain: true, once: false, tags: 'alert', speaker: 'comms' }, title, body, []);
  ev.trigger.conditions.push(...conditions); ev.effects = effects; ev.sev = sev; return ev;
};
const page = (id, o, title, body, choices) => E(`cb_${id}`, o.p || '0-7', o.q || 'any', { tags: 'alert communication', speaker: 'comms', ...o }, title, body, choices);

export const ALERT_CORE = [
  page('proposal', { p: '1-4', w: 1.4, when: '!f.act_cell_broadcast t.cases7>5' },
    ['要不要讓全縣的手機一起響', 'Should every phone in the county ring?', '県内の携帯を一斉に鳴らすか'],
    ['{country}的病例還在增加，幕僚提議發送細胞廣播。幾秒鐘內，基地台範圍裡的手機都會響，不必知道號碼。資深同仁只提醒一句：「這個聲音，用一次就少一次。」', 'Cases are still rising in {country}, and the staff propose a cell broadcast. Within seconds every phone in range of the masts will sound, with no need to know a number. An old hand has one reminder. "Each time we use that sound, there is a little less of it left."', '{country}の患者が増え続け、職員が緊急速報の発信を提案しました。番号を知らなくても、基地局の圏内にある携帯が数秒で鳴ります。古参の職員が一言だけ添えました。「この音は、使うたびに減っていくんです」。'],
    [C('send', ['準備發送，先看草稿', 'Prepare to send. Show me the drafts', '発信の準備を。まず文案を見る'], ['三份草稿已經在桌上了', 'Three drafts are already on the table', '三つの文案が、もう机にあります'], 'burn+1', { next: 'cb_draft@1' }),
      C('quiet', ['改用里長廣播、群組與記者會', 'Use wardens, group chats and the briefing instead', '里長の放送、グループ、会見で伝える'], ['比較慢，但是有人可以問問題', 'Slower, but people can ask questions', '時間はかかりますが、質問ができます'], 'local+3 npi:hygiene:2:14@t burn+1'),
      C('criteria', ['先訂好：什麼情況才可以響', 'First, decide when it may ring at all', '先に、どんなときに鳴らすかを決める'], ['一頁紙，貼在發送鍵旁邊', 'One page, taped beside the button', '一枚の紙を、発信釦の横に貼りました'], 'cred+.02 data+2')]),
  page('draft', { chain: true, once: false },
    ['同一件事，三種寫法', 'One message, three drafts', '一つの知らせ、三つの文案'],
    ['字數有限，而每一位都想再加一句。第一份什麼都說清楚了，但是超過上限。第二份很短，短到看不出要做什麼。第三份只講該做的事，沒有說為什麼。游標在閃，等你決定。', 'There is a limit on length, and everybody wants to add a line. The first draft says it all and is too long. The second is short, so short that nobody could tell what to do. The third says only what to do and not why. The cursor blinks, waiting for you.', '字数に限りがあるのに、皆がもう一言足したがります。一つ目は全て書いてあり、長すぎます。二つ目は短く、何をすればいいか分かりません。三つ目は行動だけで、理由がありません。カーソルが点滅し、決断を待っています。'],
    [C('full', ['刪到剩時間、地點、對象，其餘放網址', 'Cut it to when, where and who, and put the rest behind a link', '時間、場所、対象だけ残し、あとはリンク先に'], ['最精確。前提是網站撐得住', 'The most precise, provided the website holds', '一番正確です。サイトが持ちこたえれば'], 'cred+.02 info-.03 p(.35){burn+4 data-3}{data+1}', { next: 'cb_send@1' }),
      C('short', ['「疫情嚴峻，請提高警覺。」', '"The outbreak is serious. Please be vigilant."', '「感染が拡大中です。警戒してください」'], ['十秒寫好。專線會替你把其餘的講完', 'Written in ten seconds. The hotline will have to supply the rest', '十秒で書けます。残りは電話相談が説明することに'], 'info+.03 burn+4', { next: 'cb_send@1' }),
      C('action', ['「請勿聚會，發燒先打一九二二。」', '"Please do not gather. Fever? Call one-nine-two-two first."', '「集まりは控えて。発熱はまず一九二二へ」'], ['大家知道該做什麼，然後開始問為什麼', 'Everyone knows what to do, and then asks why', '何をすべきかは伝わり、次に理由を聞かれます'], 'npi:gatherings:2:7 trust-.005', { next: 'cb_send@1' })]),
  page('send', { chain: true, once: false, by: 't.cases7' },
    ['凌晨兩點，手指在按鍵上', 'Two in the morning, a finger on the button', '午前二時、指は釦の上'],
    ['現在發，看到的人最早，被吵醒的人也最多。發送範圍照基地台走，不照縣市界，訊號一定會越過橋。系統最後問一次：「確定發送？」房間裡沒有人說話。', 'Send now, and it is seen soonest and wakes the most people. The area follows the masts, not the county line, and the signal will certainly cross the bridge. The system asks one last time: "Send?" Nobody in the room speaks.', '今送れば一番早く伝わり、一番多くの人を起こします。範囲は基地局で決まり、県境どおりにはなりません。電波は必ず橋を越えます。システムが最後に尋ねます。「送信しますか」。誰も口を開きません。'],
    [plus(C('now', ['現在就發，只發這個範圍', 'Send now, to this area only', '今すぐ、この範囲だけに送る'], ['快，也可能有錯字', 'Fast, and possibly with a typing error', '速いけれど、誤字があるかもしれません'], 'npi:gatherings:2:7@t trust-.01@t burn+1'), ...broadcast(1), { op: 'chance', p: 0.25, then: [queue('typo', 2)], else: [] }),
      plus(C('morning', ['早上七點發，先請第二個人唸一遍', 'Send at seven, after a second person has read it aloud', '朝七時に。その前に、別の人に声に出して読んでもらう'], ['少了五小時，也少了一個錯字', 'Five hours lost, and one typing error', '五時間遅れ、誤字が一つ減りました'], 'cred+.015 npi:gatherings:1:7@t'), ...broadcast(1)),
      plus(C('joint', ['和縣市一起定稿，鄰近縣市也先通知', 'Agree the text with the county, and warn its neighbours first', '県市と文面を決め、隣の県市にも先に知らせる'], ['他們改了兩個字，改得很對', 'They change two words, and are right to', '二文字直されました。正しい直しでした'], 'local+6 npi:gatherings:2:7@t', { cost: [0, 2] }), ...broadcast(1)),
      plus(C('nation', ['全國一起發', 'Send it to the whole country', '全国に送る'], ['每個人都知道了，包括跟這件事無關的人', 'Now everyone knows, including those it does not concern', '全員に伝わります。関係のない人にも'], 'npi:gatherings:2:10 npi:hygiene:3:14 info+.02 local-3'), ...broadcast(2))]),
  line('fresh', fx('npi:hygiene:3:14 npi:gatherings:2:7 cred+.01'), [recent('==', 1)], 'warn',
    ['手機同時響了', 'The phones rang together', '携帯が一斉に鳴りました'], ['幾秒之內，大家停下來，看了同一段字。', 'Within seconds everyone stopped, and read the same few lines.', '数秒のうちに、皆が手を止め、同じ数行を読みました。']),
  line('tired', fx('npi:hygiene:2:7 trust-.01 conf-.01'), [recent('==', 2)], 'info',
    ['手機又響了', 'The phones rang again', '携帯がまた鳴りました'], ['有人看了，有人先按掉，打算等一下再看。', 'Some read it. Some swiped it away, meaning to look later.', '読んだ人も、あとで見ようと閉じた人もいます。']),
  line('ignored', [...fx('trust-.03 conf-.03 cred-.02 info+.02'), flag('off', 1)], [recent('>=', 3)], 'warn',
    ['怎麼關掉通知，成為熱門搜尋', 'How to turn it off is trending', '通知の切り方が検索の上位に'], ['下一次真的需要的時候，會有人聽不到。', 'Next time, when it truly matters, some people will not hear.', '次に本当に必要なとき、聞こえない人が出ます。']),
  line('fade', [flag('recent', -1), ...fx('conf+.005')], [], 'info',
    ['警報聲慢慢被忘記了', 'The sound is fading from memory', 'あの音の記憶が薄れてきました'], ['這是好事。下次響的時候，大家會再抬頭。', 'That is a good thing. Next time, heads will turn again.', '良いことです。次に鳴れば、また皆が顔を上げます。']),
  page('typo', { chain: true, once: false },
    ['日期寫成了昨天', 'The date says yesterday', '日付が昨日になっていました'],
    ['訊息的日期打錯了一天。截圖已經傳開，有人以為是舊聞，有人以為自己錯過了什麼。更正需要再響一次，每一支手機，再一次。', 'The date in the message is wrong by a day. Screenshots are everywhere. Some think it is old news, others that they have missed something. To correct it would mean ringing every phone once more.', '文面の日付が一日違っていました。画像はもう広まり、古い知らせだと思う人も、何か見逃したと思う人もいます。訂正するには、全ての携帯をもう一度鳴らすことになります。'],
    [plus(C('again', ['再發一次更正，並道歉', 'Send a correction, with an apology', 'お詫びとともに訂正を送る'], ['難堪，但是清楚', 'Embarrassing, and clear', '恥ずかしいけれど、はっきりします'], 'cred+.01 info-.03'), ...broadcast(1)),
      C('brief', ['用記者會、網站和地方管道更正', 'Correct it at the briefing, online and through the counties', '会見、サイト、地方の窓口で訂正する'], ['比較安靜，也比較慢', 'Quieter, and slower', '静かですが、時間がかかります'], 'info+.02 trust-.01 local+1')]),
  page('footprint', { p: '1-4', w: 1.3, when: 't.cases7>0' },
    ['「曾於某時段到過某處者」', '"Anyone who was at this place, at this time"', '「ある時間帯に、ある場所にいた方へ」'],
    ['要不要用細胞廣播提醒到過{country}某市場的人自主健康管理？工程師先澄清：廣播只會到「現在」在那裡的手機，不知道誰「曾經」去過。市場自治會長站在門口，問會不會寫出名字。', 'Should a broadcast ask everyone who visited a certain market in {country} to monitor their health? The engineer makes one thing clear. It reaches phones that are there now. It has no idea who was there before. The head of the traders\' association stands in the doorway and asks if the market will be named.', '{country}のある市場にいた人へ、健康観察を呼びかける速報を出すか。技術者がまず説明します。届くのは「今」そこにいる携帯だけで、「以前」いた人は分かりません。市場の自治会長が入り口に立ち、名前は出るのかと尋ねました。'],
    [plus(C('time', ['廣播只寫時段與症狀，店名放在公布網頁', 'Broadcast the hours and the symptoms; put the place on the web page', '速報は時間帯と症状だけ。場所はサイトに載せる'], ['會長點點頭，把網址抄下來', 'The head of the association nods, and copies down the address', '会長はうなずき、アドレスを書き写しました'], 'surv.ebs+1 trust+.01 burn+2'), ...broadcast(1)),
      plus(C('name', ['寫出市場名稱，範圍擴大到全縣', 'Name the market, and send it county-wide', '市場の名を出し、県全体に送る'], ['來篩檢的人多了，買菜的人沒了', 'More people come for tests. Nobody comes for vegetables', '検査に来る人は増え、買い物客は消えました'], 'surv.ebs+2 trust-.03@t local-4 econ-.003@t'), ...broadcast(1)),
      C('trace', ['不廣播，請攤商一起回想誰來過', 'No broadcast. Ask the traders to recall who came', '速報は出さず、店の人たちと来た人を思い出す'], ['他們記得的，比基地台多', 'They remember more than the masts do', '基地局より、多くを覚えていました'], 'surv.ebs+1 trust+.02@t burn+3')]),
  page('county_words', { p: '1-5', w: 1.1 },
    ['「我們要自己寫」', '"We would like our own wording"', '「文面は、こちらで書きたい」'],
    ['{country}希望用自己的文字發送：地名要寫在地的說法，語氣要像他們平常講話。中央的版本全國一致，不會有兩種解讀。兩份稿子並排在螢幕上，意思相同，讀起來是兩個地方。', '{country} wants to write its own alert: place names as people really say them, in the tone they are used to. The national version is the same everywhere and leaves no room for two readings. Side by side on the screen the drafts mean the same thing, and sound like two different places.', '{country}は自分たちの言葉で送りたいと言います。地名は地元の呼び方で、口調もいつもどおりに。中央の文面は全国同じで、解釈が割れません。画面に並ぶ二つの文案は意味が同じで、別の土地の声に聞こえます。'],
    [C('frame', ['固定格式：該做什麼由中央定，地名與聯絡方式由地方寫', 'A fixed frame: we set the instruction, they write the places and contacts', '型を決める。行動は中央、地名と連絡先は地方が書く'], ['兩邊都少寫了一半，剛好放得下', 'Each side writes half as much, and it fits', '双方とも半分の量になり、ちょうど収まりました'], 'local+7 cred+.02', { cost: [0, 2] }),
      C('theirs', ['讓地方自己寫，自己發', 'Let the county write and send it', '県市に書いて送ってもらう'], ['在地人一看就懂，外地人一看就迷路', 'Locals understand at once. Visitors are lost at once', '地元の人はすぐ分かり、よその人はすぐ迷います'], 'local+5 trust+.01@t info+.01'),
      C('ours', ['全國用同一份', 'One text for the whole country', '全国同じ文面にする'], ['沒有歧義，也沒有路名', 'No ambiguity, and no street names', '解釈は割れず、道の名もありません'], 'cred+.01 local-4')]),
  page('languages', { p: '1-5', w: 1.2, c: 'TAO TXG HSZ NWT KHH' },
    ['響了，但是看不懂', 'It rang, and they could not read it', '鳴ったけれど、読めませんでした'],
    ['{country}的宿舍裡，兩百支手機同時響起，螢幕上是中文，下面一行英文。一位印尼籍移工截圖問翻譯：「是地震，還是要我們走？」翻譯志工在四個群組裡，已經打字打了一小時。', 'In a dormitory in {country} two hundred phones ring at once. The screen shows Chinese, with a line of English below. An Indonesian worker sends the interpreter a screenshot. "Is it an earthquake, or do they want us to leave?" The volunteer has been typing in four group chats for an hour.', '{country}の寮で、二百台の携帯が一斉に鳴りました。画面は中国語、下に英語が一行。インドネシア人の労働者が、通訳に画像を送ります。「地震ですか、それとも出て行けということですか」。奉仕の通訳は、四つのグループで一時間打ち続けています。'],
    [C('pair', ['每次發送，同步發出越、印、泰、菲語版本到各群組', 'With every alert, send Vietnamese, Indonesian, Thai and Filipino versions to the group chats', '発信のたび、ベトナム、インドネシア、タイ、フィリピンの言葉で各グループへ同時に送る'], ['翻譯先看稿，也先抓到一個錯字', 'The interpreters see the text first, and catch a mistake', '通訳が先に読み、誤字も一つ見つけました'], 'trust+.03@t comms:60 info-.02', { cost: [3, 0] }),
      C('icon', ['先做一張看圖就懂的對照卡，貼在宿舍', 'Post a picture card in the dormitories first', 'まず、絵で分かる早見表を寮に貼る'], ['哪一種聲音，做哪一件事', 'Which sound, and what to do', 'どの音で、何をするか'], 'trust+.015@t npi:hygiene:2:14@t'),
      C('line', ['請志工繼續翻，付他們薪水', 'Keep the volunteers, and pay them', '奉仕の人に続けてもらい、報酬を払う'], ['他們終於可以說「我在上班」', 'At last they can say, "I\'m at work"', 'やっと「仕事中です」と言えます'], 'trust+.02@t burn-2', { cost: [2, 0] })]),
  page('night_well', { p: '1-5', w: 1.2, q: 'enteric zoonotic contact', pick: 'random' },
    ['凌晨兩點十分，水不能喝', 'Ten past two, and the water is not safe', '午前二時十分、水が飲めません'],
    ['檢驗結果半夜才出來：{country}一處簡易自來水受到污染。五點，第一批人會起床煮粥。現在響，全鄉都會被嚇醒；等天亮，有些鍋子已經上桌。', 'The result has come in the middle of the night: a small village water supply in {country} is contaminated. At five the first people will get up and cook porridge. Ring now, and the whole township wakes in fright. Wait for daylight, and some of the pots will already be on the table.', '検査結果が夜中に出ました。{country}の簡易水道が汚染されています。五時には、早起きの人がおかゆを炊き始めます。今鳴らせば村じゅうが驚いて目を覚まし、朝を待てば、もう食卓に並ぶ鍋があります。'],
    [plus(C('ring', ['現在響', 'Ring now', '今、鳴らす'], ['有人罵，有人把水倒掉。粥沒有煮', 'Some curse. Some pour the water away. Nobody cooks', '怒る人も、水を捨てる人もいます。おかゆは炊かれませんでした'], 'npi:wash:3:14@t trust+.01@t burn+1'), ...broadcast(1)),
      C('doors', ['四點半，村長、警察與衛生所挨家敲門', 'At half past four, go door to door with the warden, the police and the health station', '四時半、村長、警察、衛生所が一軒ずつ回る'], ['一百一十二戶。最後一戶，水剛剛燒開', 'A hundred and twelve houses. At the last, the water has just boiled', '百十二軒。最後の家では、湯が沸いたところでした'], 'npi:wash:2:14@t trust+.03@t local+4 burn+5'),
      C('dawn', ['六點再發，語氣和緩', 'Wait until six, and word it gently', '六時まで待ち、穏やかな文面で送る'], ['沒有人被嚇到。有七個人已經吃過了', 'Nobody is frightened. Seven people have already eaten', '驚いた人はいません。七人は、もう食べていました'], 'seed+7 trust-.01@t conf+.005')]),
];
