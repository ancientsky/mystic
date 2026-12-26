// PLAYER LEVERS of 「幽靈疫情」 — everything the commander can do. All defender-side and non-technical: the commander
// decides, coordinates, verifies and speaks; the cyber agency, the platforms and the hospitals do their own work.
// tool:    response class (variants.js `tools` says what the class really achieves in each hidden truth)
// cost:    hours of the response clock, staff = person-shifts of the human network, funds (US$ M), pc
// effects: what the lever does at once (fx notation of helpers.js). Its real worth is decided by the hidden truth.
// channel: verification channel it runs (integrity.js CHANNELS), where it is a verification
import { T, fx } from './helpers.js';

const L = (id, tool, cat, cost, cooldown, effects, name, desc, o = {}) => ({ id: `lv.${id}`, tool, cat, cost: { hours: 0, staff: 0, funds: 0, pc: 0, ...cost }, cooldown, effects: fx(effects), name, desc, ...o });

export const LEVERS = [
  // ---- verify ------------------------------------------------------------------------------------------------
  L('phone-tree', 'oob_verify', 'verify', { hours: 3, staff: 2 }, 0, 'fog-3',
    T('啟動電話樹', 'Run the telephone tree', '電話連絡網を回す'),
    T('區管中心打給衛生局，衛生局打給院所。問的是：你手上的紙，寫了什麼？', 'Regional centres ring health bureaus; bureaus ring facilities. The question is: what does the paper in your hand say?', '区管制センターが保健局へ、保健局が医療機関へ電話する。尋ねるのは一つ。手元の紙には何と書いてあるか。'), { channel: 'phone' }),
  L('sentinel', 'sentinel', 'verify', { hours: 6, staff: 3 }, 1, 'fog-4',
    T('定點醫師點名', 'Sentinel roll-call', '定点医への一斉確認'),
    T('請每一位定點醫師回答：這一週，你親眼看到幾個？', 'Ask every sentinel doctor: this week, how many have you seen yourself?', 'すべての定点医に尋ねる。今週、自分の目で何人診たか。'), { channel: 'sentinel' }),
  L('field', 'field', 'verify', { hours: 12, staff: 5, funds: 1 }, 0, 'fog-3',
    T('派員實地查證', 'Send investigators on foot', '調査員を現地へ送る'),
    T('一個地址，一個人，一扇門。慢，而且沒有別的東西可以取代。', 'One address, one person, one door. Slow, and nothing replaces it.', '一つの住所、一人の人間、一枚の扉。遅い。だが代わりになるものはない。'), { channel: 'field' }),
  L('coc-retest', 'lab_coc', 'verify', { hours: 18, staff: 4, funds: 2 }, 0, 'fog-3',
    T('監管鏈重驗', 'Chain-of-custody retest', '管理連鎖（CoC）付き再検査'),
    T('重新採檢，專人護送，第二實驗室，紙本簽收。結果用電話唸，不用系統傳。', 'Fresh specimens, a courier you know, a second laboratory, signatures on paper. The result is read out by telephone, not sent through the system.', '検体を採り直し、顔の分かる運搬者が運び、第二の検査室で紙に署名する。結果はシステムではなく電話で読み上げる。'), { channel: 'lab' }),
  L('records', 'oob_verify', 'verify', { hours: 8, staff: 3 }, 0, 'fog-4',
    T('紙本與稽核紀錄比對', 'Reconcile against paper and audit records', '紙記録・監査記録との突合'),
    T('把系統裡的數字，和不住在系統裡的紀錄對一遍。', 'Set what the system says against records that do not live in it.', 'システムの数字を、システムの外にある記録と突き合わせる。'), { channel: 'records' }),
  L('callback', 'callback', 'verify', { hours: 1, staff: 1 }, 0, 'fog-1',
    T('回撥確認', 'Call back', '折り返し確認'),
    T('掛掉，用你原本就有的號碼打回去。', 'Hang up. Ring back on the number you already had.', '一度切る。以前から持っている番号にかけ直す。'), { channel: 'callback' }),
  L('ally', 'ally_confirm', 'verify', { hours: 36, staff: 2, pc: 3 }, 0, 'fog-2',
    T('請盟友獨立確認', 'Ask an ally to confirm independently', '友好機関に独立確認を依頼する'),
    T('把檢體或問題交給一個用不同系統的人。代價是承認你不信任自己的系統。', 'Hand the specimens, or the question, to someone on different systems. The price is admitting you do not trust your own.', '検体か、あるいは問いそのものを、別のシステムを使う相手に託す。代価は、自分のシステムを信用していないと認めることだ。'), { channel: 'ally' }),
  L('insider-audit', 'insider_audit', 'verify', { hours: 10, staff: 2, pc: 2 }, 0, 'fog-2 morale-3',
    T('清查內部與廠商權限', 'Review internal and contractor access', '内部・委託先のアクセス権を点検する'),
    T('誰有權限發布？誰的權限早該收回？這個問題會讓同事彼此多看一眼。', 'Who may publish? Whose access should have been withdrawn long ago? Asking makes colleagues look twice at each other.', '誰に公開の権限があるのか。誰の権限がとうに回収されているべきだったのか。この問いは、同僚同士に互いを見直させる。')),

  // ---- operate under attack ----------------------------------------------------------------------------------
  L('downtime', 'downtime', 'operate', { hours: 2, staff: 4, funds: 3 }, 0, 'fog-2 trust+1',
    T('啟動停機作業程序', 'Activate downtime procedures', 'ダウンタイム手順を発動する'),
    T('把不能信的系統關掉，改用紙本。慢四倍，但每一個數字都有人簽名。', 'Switch off the system that cannot be trusted and go to paper. Four times slower, and every figure carries a signature.', '信用できないシステムを止め、紙に切り替える。4倍遅い。だが、すべての数字に誰かの署名が付く。')),
  L('diversion', 'diversion', 'operate', { hours: 2, staff: 2, pc: 1 }, 1, 'harm-3 trust-1',
    T('啟動急診分流與轉院', 'Activate emergency diversion', '救急の振り分け・転送を発動する'),
    T('把救護車導向系統還在運作的醫院，並公布哪幾家可以去。', 'Route ambulances to hospitals whose systems still work, and say publicly which those are.', '救急車をシステムが稼働している病院へ誘導し、受け入れ可能な病院を公表する。')),
  L('hotline', 'hotline_surge', 'operate', { hours: 2, staff: 6, funds: 1 }, 2, 'trust+2 panic-2',
    T('專線加開與備援', 'Surge and fallback lines', 'ホットラインの増設と予備回線'),
    T('開放縣市備援號碼，調人接聽。接電話的人，就不是查證的人。', 'Open county fallback numbers and move staff to answer. Those answering are not verifying.', '自治体の予備番号を開放し、応対に人を回す。電話に出る者は、確認に回れない。')),
  L('cert', 'cert', 'operate', { hours: 1, staff: 1 }, 1, 'fog-2',
    T('與資安應變單位聯合指揮', 'Joint command with the cyber incident team', 'サイバー対応チームとの合同指揮'),
    T('要一份每十二小時更新、寫明信心程度的狀況報告。不要技術細節，要「什麼不能信」。', 'Ask for a situation report every twelve hours with stated confidence. Not the technical detail: what must not be trusted.', '12時間ごとに更新され、確度が明記された状況報告を求める。技術的な詳細ではなく、「何を信用してはならないか」を。')),
  L('keep-alerts', 'keep_alerts', 'operate', { hours: 0, staff: 1 }, 3, 'flag:alerts_kept',
    T('維持自動警報', 'Keep automated alerting on', '自動警報を維持する'),
    T('通道留著。每一則正式警報加上回撥號碼與驗證語。', 'The channel stays. Every genuine alert now carries a call-back number and the agreed phrase.', '経路は残す。正規の警報には必ず折り返し番号と合言葉を添える。')),
  L('pause-alerts', 'pause_alerts', 'operate', { hours: 0, staff: 0, pc: 1 }, 3, 'flag:alerts_paused panic-2',
    T('暫停自動警報', 'Pause automated alerting', '自動警報を停止する'),
    T('不會再有假的借用這條通道。也不會有真的。', 'No forgery will borrow the channel again. Nor will anything genuine use it.', '偽物がこの経路を借りることは、もうない。本物が通ることも、ない。')),

  // ---- the platforms and the law -----------------------------------------------------------------------------
  L('platform-channel', 'platform', 'platform', { hours: 2, staff: 1, pc: 1 }, 1, 'nar:lag:-1',
    T('開啟平台危機聯繫管道', 'Open the platform crisis channel', 'プラットフォームとの危機連絡チャネルを開く'),
    T('平台的信任與安全團隊有自己的流程、法務與證據門檻。給他們可以據以行動的東西：哪些帳號冒用了誰。', 'Trust-and-safety teams have their own process, lawyers and evidence thresholds. Give them what they can act on: which accounts impersonate whom.', 'トラスト＆セーフティ部門には独自の手続きと法務、証拠の基準がある。彼らが動ける材料を渡す。どのアカウントが誰になりすましているのか。')),
  L('takedown', 'takedown', 'platform', { hours: 3, staff: 2 }, 1, 'nar:takedown:0.5',
    T('提出下架請求', 'File removal requests', '削除要請を出す'),
    T('冒名、詐騙賣場、協同不實行為。生效要等；而且只對「有人在管」的帳號有效。', 'Impersonation, fraudulent shops, coordinated inauthentic behaviour. It takes time to bite, and only bites on accounts somebody controls.', 'なりすまし、詐欺的な販売サイト、組織的な不正行為。効くまでに時間がかかる。しかも、誰かが管理しているアカウントにしか効かない。')),
  L('legal', 'legal', 'platform', { hours: 6, staff: 1, pc: 3 }, 3, 'nar:takedown:0.2 trust-2',
    T('依法要求限制接取', 'Seek a legal restriction order', '法令に基づく接続制限を求める'),
    T('有法源，有程序，也有代價：你會被拿來和你不想被比較的政府相比。', 'There is a statute and a procedure, and a price: you will be compared with governments you would rather not resemble.', '根拠法も手続きもある。代価もある。比べられたくない政府と、比べられることになる。')),
  L('regulator', 'market_regulator', 'platform', { hours: 2, staff: 1, pc: 2 }, 3, 'flag:regulator_told',
    T('通報金融監理與消費者保護機關', 'Notify the financial and consumer regulators', '金融監督・消費者保護当局に通報する'),
    T('如果有人從恐慌賺錢，錢會留下衛生機關看不見的痕跡。', 'If someone is making money from the panic, the money leaves tracks a health agency cannot see.', '誰かがパニックで儲けているなら、金は保健当局には見えない足跡を残す。')),

  // ---- speak -------------------------------------------------------------------------------------------------
  L('auth', 'auth_msgs', 'speak', { hours: 4, staff: 2, pc: 1 }, 0, 'cred+3 flag:auth_msgs',
    T('啟用官方訊息驗證約定', 'Bring in authenticated official messaging', '公式メッセージの認証取り決めを発動する'),
    T('公開宣布：真的公告只會同時出現在這三個地方、由這幾位發言人、附這支回撥號碼。其餘都不是。', 'Announce it publicly: a genuine notice appears in these three places at once, from these named speakers, with this call-back number. Anything else is not ours.', '公に宣言する。本物の告知は、この3か所に同時に、指名された発表者から、この折り返し番号付きで出る。それ以外は当局のものではない。')),
  L('prebunk', 'prebunk', 'speak', { hours: 3, staff: 2, funds: 1 }, 2, 'nar:prebunk:0.25',
    T('預先揭露手法', 'Pre-bunk the technique', '手口を先回りして知らせる'),
    T('不是逐條闢謠，而是先告訴大家：接下來你會看到什麼樣的假東西，以及它為什麼長那樣。', 'Not rebutting item by item: telling people beforehand what kind of forgery they are about to see, and why it looks as it does.', '一件ずつ打ち消すのではない。これからどんな偽物を目にするのか、なぜそう見えるのかを、先に伝える。')),
  L('counter', 'counter', 'speak', { hours: 2, staff: 2 }, 0, 'nar:counter:0.4',
    T('澄清與反制訊息', 'Counter-messaging', '打ち消しの発信'),
    T('它的力量和你的可信度成正比。可信度是花出去的，不是用不完的。', 'Its force is in proportion to your credibility, and credibility is spent, not inexhaustible.', 'その力はあなたの信用に比例する。そして信用は使えば減るもので、無尽蔵ではない。')),
  L('starve', 'starve', 'speak', { hours: 1, staff: 1 }, 1, 'nar:counter:0.15 flag:starved',
    T('不餵養：每日一次定時公告', 'Do not feed it: one bulletin a day', '餌を与えない：1日1回の定時発表'),
    T('停止逐則回應。每天固定時間，只說已查證的事。對一個靠你的反應成長的東西，沉默的紀律是武器。', 'Stop answering post by post. One fixed hour a day, verified facts only. Against something that grows on your reactions, disciplined quiet is a weapon.', '投稿ごとの応酬をやめる。毎日決まった時刻に、確認済みの事実だけを述べる。こちらの反応を糧に育つ相手には、規律ある沈黙が武器になる。')),
  L('hold', 'holding', 'speak', { hours: 1, staff: 1 }, 0, 'say:verifying:0.5',
    T('「我們正在查證」', '"We are verifying"', '「確認中です」'),
    T('說出你知道的、不知道的、正在做什麼、下次什麼時候說。只能撐一段時間：沒有新事實的第三次「查證中」，就是沉默。', 'Say what you know, what you do not, what you are doing and when you will speak next. It holds for a while: a third "we are verifying" with no new fact is silence.', '分かっていること、分かっていないこと、いま何をしているか、次にいつ話すかを述べる。もつのはしばらくの間だけだ。新しい事実のない3度目の「確認中」は、沈黙と同じである。')),
  L('deny', 'deny_fast', 'speak', { hours: 1, staff: 1 }, 0, 'say:deny:0.95',
    T('「這是假的」', '"This is false"', '「これは偽情報です」'),
    T('快、清楚、有力。如果裡面有任何一部分是真的，這句話會被重播一輩子。', 'Fast, clear, strong. If any part of it is true, the clip will be replayed for the rest of your life.', '速く、明快で、力強い。だが、もし一部でも真実が含まれていたら、この映像は一生繰り返し流される。')),
  L('confirm', 'confirm_fast', 'speak', { hours: 1, staff: 1 }, 0, 'say:confirm:0.9',
    T('「我們確認有疫情」', '"We confirm an outbreak"', '「流行を確認しました」'),
    T('寧可信其有。如果它不是真的，你剛剛用自己的名字替它簽了名。', 'Better safe than sorry. If it is not real, you have just signed it with your own name.', '念のため、信じておく。もし本物でなければ、あなたは今、それに自分の名で署名したことになる。')),
  L('protect', 'protect', 'speak', { hours: 3, staff: 3, pc: 1 }, 1, 'nar:protect:0.5 trust+1',
    T('保護被指責的社群', 'Protect the blamed community', '標的にされた集団を守る'),
    T('指名道姓地說「不是他們」，請警方巡守，找雇主與社群領袖，保證就醫不問身分。', 'Say by name that it is not them, ask for police patrols, talk to employers and community leaders, guarantee care with no questions about status.', '名指しで「彼らではない」と述べる。警察に巡回を求め、雇用主と地域の代表に会い、在留資格を問わない受診を保証する。')),
  L('poison', 'poison_control', 'speak', { hours: 2, staff: 2 }, 1, 'nar:poison:0.5 harm-2',
    T('毒物與藥局警示', 'Poison-centre and pharmacy warning', '中毒情報センター・薬局からの警告'),
    T('讓毒物諮詢中心、藥師與急診醫師說話。他們說「這個會瞎」比你說「這是假的」有用。', 'Let the poison centre, pharmacists and emergency doctors speak. Their "this will blind you" does more than your "this is false".', '中毒情報センター、薬剤師、救急医に語ってもらう。彼らの「これで失明します」は、あなたの「これは偽情報です」より効く。')),

  // ---- the heavy instruments ---------------------------------------------------------------------------------
  L('npi', 'lockdown', 'heavy', { hours: 2, staff: 2, funds: 20, pc: 8 }, 7, 'flag:lockdown trust-2',
    T('實施社區管制措施', 'Order community restrictions', '地域の行動制限を発令する'),
    T('停課、限制集會、居家令。如果病毒是真的，這是責任。如果不是，這是對方想要的畫面。', 'School closures, gathering limits, stay-at-home orders. If the virus is real this is duty. If not, it is the picture the other side wanted.', '休校、集会制限、外出自粛令。ウイルスが本物なら、これは責務だ。本物でないなら、相手が望んだ絵そのものである。')),
  L('attribute', 'attribution_public', 'heavy', { hours: 1, staff: 0, pc: 6 }, 14, 'flag:attributed',
    T('公開指名攻擊者', 'Name the attacker in public', '攻撃者を公に名指しする'),
    T('資安單位給你的是「中等信心」。你一旦說出一個名字，它就不再是中等。', 'The cyber agency gave you "moderate confidence". Once you say a name it stops being moderate.', 'サイバー当局が示したのは「確度：中程度」だ。一度名前を口にすれば、それはもう中程度ではなくなる。')),
];

export const LEVER_BY_ID = Object.fromEntries(LEVERS.map((l) => [l.id, l]));
export const LEVER_CATS = ['verify', 'operate', 'platform', 'speak', 'heavy'];

/**
 * The truthful-uncertainty rules of the press stance (logic.js applies them).
 *  - Every public statement is logged with the confidence it expressed and scored against the truth at the reveal.
 *  - "verifying" is honest uncertainty: it scores modestly whatever the truth, but it decays (see holdingDecay).
 *  - "deny" while part of the story is real is the catastrophic move; "confirm" while none is real signs the hoax.
 *  - "silent" is not neutral: counter-messaging counts for nothing that day and trust erodes.
 */
export const PRESS_RULES = {
  scale: 25,             // points for a certain and correct statement; minus this for a certain and wrong one
  holdingDecay: 2,       // credibility lost per consecutive "verifying" after the second with no newly verified fact
  holdingFree: 2,        // number of consecutive holding statements that cost nothing
  silentCred: 1,         // credibility lost per silent day while the narrative is above `silentAbove`
  silentAbove: 0.05,
  revealCredScale: 0.6,  // credibility change at the reveal = scale × statement points
  partRealThreshold: 0,  // any real component makes "there is something real" true
};
