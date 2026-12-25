// ACT STRUCTURE, CINEMATIC BEATS and REVERSALS of 「幽靈疫情」.
// Narration lines are short, speakable and trilingual (audio.speak role 'narrator' unless noted).
// shots[] are director's notes for the cinematics team: globe camera targets in the renderer's flyTo vocabulary
// ({lat, lon, distance, seconds}) plus an English `note` (never shown). music uses audio.setMusicState moods.
// `national` gives the Taiwan-mode variation of a beat where it differs (same spine, different camera and line).
import { T } from './helpers.js';

export const START_ISO = '2033-11-07';   // campaign day 0 = the night the false alert appears (start of the influenza season)

const A = (id, index, days, name, premise, sim, chapters, checkpoint) => ({ id, index, days, name, premise, sim, chapters, checkpoint });

export const ACTS = [
  A('prologue', 0, [0, 0], T('序章　四點十二分', 'Prologue: 04:12', '序章　午前4時12分'),
    T('一則沒有人發布的警報，出現在兩個真的網站上。', 'An alert nobody issued appears on two genuine websites.', '誰も出していない警報が、二つの本物のサイトに現れる。'),
    'Sim paused on the night globe. No actions. Chapter 1 plays; its ending sets the first public stance and how long the false alert stood.',
    ['cf.ph-01-four-twelve'], null),
  A('act1', 1, [0, 2], T('第一幕　兩條曲線', 'Act I: Two Curves', '第一幕　二本の曲線'),
    T('一條是相信的人，一條是生病的人。你只看得見第一條。', 'One curve is people who believe; the other, people who are ill. You can see only the first.', '一本は信じる人々の曲線。もう一本は病む人々の曲線。あなたに見えるのは一本目だけだ。'),
    'HUD shows the narrative curve next to an EMPTY epidemiological panel labelled "unverified". Every feed is assessed "unknown". The Evidence Board opens at the uniform prior. Ends with Reversal 1.',
    ['cf.ph-02-no-memory'], 'act1'),
  A('act2', 2, [3, 7], T('第二幕　失明', 'Act II: Blind', '第二幕　失明'),
    T('螢幕一面一面暗下去。有些是被關掉的。有些是你自己關的。', 'The screens go dark one by one. Some were switched off for you. Some you switch off yourself.', '画面が一枚ずつ暗くなる。消されたものもある。あなたが自分で消すものもある。'),
    'The incident cascade (incidents.js days 3-7): hotline, account post, hospital systems, laboratory doubt, the minister\'s video, the forged alert, the dormitory. Each is a time-boxed crisis. Verification capacity (staff) becomes the binding constraint. Ends with Reversal 2.',
    ['cf.ph-04-paper-night', 'cf.ph-03-twelve-doors'], 'act2'),
  A('act3', 3, [8, 13], T('第三幕　用腳', 'Act III: On Foot', '第三幕　足で'),
    T('不經過任何網路的資料，只剩下人。', 'The only data that cross no network are people.', 'どのネットワークも通らないデータは、もう人間しか残っていない。'),
    'The human network is the instrument: telephone trees, sentinel roll-call, hand-carried specimens. The vendor notice widens doubt to every system. Commitment windows open on all four Board axes. Ends with Reversal 3.',
    ['cf.ph-05-chain-of-custody', 'cf.ph-06-chorus'], 'act3'),
  A('act4', 4, [14, 21], T('第四幕　開口', 'Act IV: The Statement', '第四幕　口を開く'),
    T('確認，否認，或是承認你還不知道。三種說法都有人會因此受害。', 'Confirm, deny, or admit that you still do not know. Each of the three will hurt somebody.', '確認するか、否定するか、まだ分からないと認めるか。三つのどれを選んでも、誰かが傷つく。'),
    'The press conference (chapter 7) fixes the final public stance; heavy levers resolve against the hidden truth. Reversal 4 (who is steering), then the reveal if earned.',
    ['cf.ph-07-two-oclock'], 'act4'),
  A('epilogue', 5, [56, 60], T('終章　第五十六天', 'Epilogue: Day Fifty-Six', '終章　56日目'),
    T('可信度不是用來贏這一次的。是用來撐到下一次的。', 'Credibility is not for winning this time. It is for lasting until the next.', '信用は今回勝つためのものではない。次の時まで持ちこたえるためのものだ。'),
    'The sim jumps to day 56. In variant G a real outbreak is seeded now and the opening days are played with whatever credibility is left. Then the AAR: truth variant, both curves, integrity truth vs assessment, statement ledger, calibration, fates, ending, sting.',
    [], null),
];

const shot = (lat, lon, distance, seconds, note) => ({ lat, lon, distance, seconds, note });
const B = (id, act, trigger, music, ambience, shots, narration, o = {}) => ({ id, act, trigger, letterbox: true, music, ambience, shots, narration, ...o });

export const BEATS = [
  B('beat.cold-open', 'prologue', 'campaign start', { mood: 'briefing', intensity: 0.1 }, 'space',
    [shot(20, 100, 4.4, 14, 'Night side of Earth. City lights. For six seconds nothing at all. Then, one by one, points of light begin to flicker that are NOT cities: handset screens waking. No map pulse, no red. The threat has no location.'),
      shot(46.2, 6.1, 2.2, 8, 'Drift to Geneva: a single cyan point. Global mode holds here.'),
      shot(25.04, 121.56, 1.8, 10, 'Ease east to Taipei: a second cyan point, three seconds late. National mode ends the move here.')],
    [T('每一場疫情，都從一則訊息開始。', 'Every outbreak begins with a message.', 'どの流行も、一つの知らせから始まる。'),
      T('二〇三三年十一月七日，凌晨四點十二分。', 'The seventh of November, 2033. Twelve minutes past four in the morning.', '2033年11月7日、午前4時12分。'),
      T('這一則訊息寫得很好。格式正確。署名的人確實在值班。', 'This message is well written. The format is correct. The officer who signed it really was on duty.', 'この知らせはよく書けている。書式は正しい。署名した当直官は、実際に勤務中だった。'),
      T('只有一個問題：沒有人寫過它。', 'There is one difficulty. Nobody wrote it.', '問題は一つだけ。誰もそれを書いていない。')]),
  B('beat.title', 'prologue', 'after chapter 1', { mood: 'tension', intensity: 0.3 }, 'ops-room',
    [shot(25.04, 121.56, 2.6, 8, 'Pull back. The globe is perfectly healthy: no hotspots anywhere. Title card over it: 幽靈疫情 / PHANTOM OUTBREAK. A handset notification chime, pitched down, is the only sound.')],
    [T('地球儀上沒有任何一個紅點。', 'There is not one red point on the globe.', '地球儀の上に、赤い点は一つもない。'),
      T('兩千萬支手機上，全部都是。', 'On twenty million handsets there is nothing else.', '2000万台の携帯の上は、赤い点で埋まっている。')]),
  B('beat.two-curves', 'act1', 'day 1, first HUD', { mood: 'tension', intensity: 0.35 }, 'ops-room',
    [shot(23.7, 121, 1.5, 10, 'Taiwan (national) or East Asia (global) from low orbit. Overlay two graph traces in screen space: one cyan line climbing steeply, labelled BELIEF; under it an empty axis labelled CASES (UNVERIFIED) with a blinking cursor and no line.')],
    [T('小野寺：「指揮官，我可以給你一條曲線。很漂亮的指數成長。」', 'Onodera: "Commander, I can give you a curve. A handsome exponential."', '小野寺「指揮官、曲線を一本お見せできます。きれいな指数的増加です」'),
      T('「但它不是病人的曲線。是相信的人的曲線。」', '"But it is not a curve of patients. It is a curve of people who believe."', '「ただし、患者の曲線ではありません。信じている人の曲線です」'),
      T('「病人的那一條，我畫不出來。我不知道它是零，還是我們看不見。」', '"The patients\' curve I cannot draw. I do not know whether it is zero or whether we cannot see it."', '「患者の方は描けません。ゼロなのか、私たちに見えていないだけなのか、分からないのです」')]),
  B('beat.reversal-1', 'act1', 'end of act I (Reversal 1)', { mood: 'tension', intensity: 0.55 }, 'ops-room',
    [shot(46.2, 6.1, 1.4, 6, 'Hard cut to Geneva, close. The cyan point turns amber.'), shot(25.04, 121.56, 1.4, 6, 'Hard cut to Taipei, close. Amber.')],
    [T('魏以珊：「不是相似網域。是真的那一個。」', 'Wei: "It is not a lookalike domain. It is the real one."', '魏以珊「類似ドメインではありません。本物のサイトです」'),
      T('「意思是，從現在起，你的網站說的話，包括你的更正啟事，都不算數。」', '"Which means that from now on, nothing your website says counts. Your correction included."', '「つまり今この時から、あなたのサイトが言うことは一切、数に入りません。訂正のお知らせも含めて」')]),
  B('beat.blind', 'act2', 'day 3, first incident', { mood: 'crisis', intensity: 0.5 }, 'ops-room',
    [shot(23.7, 121, 1.7, 12, 'Slow orbit. HUD panels at the frame edges switch, one after another, from data to a hatched "UNVERIFIED" state. Not red: grey. The fear here is not alarm, it is absence.')],
    [T('第三天。專線接通率，百分之六。', 'Day three. Hotline answer rate: six per cent.', '3日目。ホットラインの応答率、6%。'),
      T('第四天。官方帳號發了一則你們沒有發的貼文。', 'Day four. The official account publishes a post you did not publish.', '4日目。公式アカウントが、あなた方の出していない投稿を出した。'),
      T('第五天。七家醫院改用紙本。', 'Day five. Seven hospitals go to paper.', '5日目。7つの病院が紙の運用に切り替えた。'),
      T('你開始分不清楚：哪些螢幕是被人關掉的，哪些是你自己不敢再看的。', 'You begin to lose track of which screens were switched off by somebody and which you no longer dare to look at.', 'どの画面が誰かに消されたもので、どの画面が自分で見るのをやめたものか、あなたには区別がつかなくなり始める。')]),
  B('beat.reversal-2', 'act2', 'end of act II (Reversal 2)', { mood: 'crisis', intensity: 0.65 }, 'ops-room',
    [shot(24.08, 120.54, 0.9, 9, 'Close on central Taiwan (Changhua). For the first time a point appears on the CASES axis: a hollow outline, not filled. It is a number in a system, not yet a person.')],
    [T('數字長出來了。它現在住在你自己的系統裡。', 'The numbers have grown in. They live inside your own system now.', '数字が生えてきた。それは今、あなた自身のシステムの中に住んでいる。'),
      T('引用它，你就替它背書。不引用，你就是隱匿。', 'Quote them and you vouch for them. Do not, and you are concealing them.', '引用すれば、保証したことになる。引用しなければ、隠蔽したことになる。')]),
  B('beat.on-foot', 'act3', 'day 8, start of act III', { mood: 'calm', intensity: 0.3 }, 'none',
    [shot(24.08, 120.54, 0.6, 16, 'Lowest, slowest camera of the campaign: a ground-hugging drift over the Changhua plain at dawn. Draw the human network as thin warm lines (not cyan: amber-white) from the regional centre to county bureaus to clinics. They light one at a time, as calls are answered. Ambience drops to silence, then a ringing tone.')],
    [T('六個區管中心。二十二個衛生局。四百多位定點醫師。', 'Six regional centres. Twenty-two health bureaus. Four hundred and some sentinel doctors.', '6つの区管制センター。22の保健局。400人余りの定点医。'),
      T('這張網沒有頻寬，沒有儀表板，不能自動更新。', 'This network has no bandwidth and no dashboard, and it does not refresh.', 'この網には帯域もダッシュボードもない。自動更新もされない。'),
      T('它唯一的優點是：你認得電話那頭的聲音。', 'It has one virtue. You know the voice at the other end.', '長所は一つだけ。電話の向こうの声を、あなたは知っている。')],
    { national: { narration: [T('洪郁婷把保冰桶放上副駕駛座，發動車子。', 'Hung Yu-ting puts the cool box on the passenger seat and starts the car.', '洪郁婷は保冷箱を助手席に置き、エンジンをかけた。')] } }),
  B('beat.reversal-3', 'act3', 'end of act III (Reversal 3)', { mood: 'tension', intensity: 0.6 }, 'ops-room',
    [shot(24.08, 120.54, 0.8, 8, 'The hollow point on the CASES axis: in real-pathogen variants it FILLS (first verified case, red, small). In zero-pathogen variants it stays hollow and a different marker appears beside it in amber: a poisoning, a beating. Either way somebody is now really in hospital.')],
    [T('有一個是真的。', 'One of them is real.', '一人は、本物だった。'),
      T('不一定是你在找的那一種真。', 'Not necessarily real in the way you were looking for.', 'あなたが探していた種類の「本物」とは限らない。')]),
  B('beat.statement', 'act4', 'before chapter 7', { mood: 'tension', intensity: 0.7 }, 'ops-room',
    [shot(25.04, 121.56, 1.2, 12, 'Taipei (national) / Geneva (global). Steady push-in toward a podium-shaped glow. Both HUD curves are visible; the narrative curve is drawn with its uncertainty band, the case curve with whatever the player has verified. The clock reads 13:52.')],
    [T('下午一點五十二分。', 'Eight minutes to two.', '午後1時52分。'),
      T('白宗翰：「三個版本都印好了。確認的，否認的，還有四行的那個。」', 'Pai: "All three versions are printed. The confirmation, the denial, and the four-line one."', '白宗翰「3つの版、全部印刷してあります。確認、否定、それから4行のやつです」'),
      T('「你走上去的時候，只能帶一張。」', '"You can take only one up there with you."', '「壇上に持って上がれるのは、一枚だけです」')]),
  B('beat.reversal-4', 'act4', 'after chapter 7 (Reversal 4: who is steering)', { mood: 'crisis', intensity: 0.5 }, 'ops-room',
    [shot(10, 120, 3.6, 10, 'Pull far back. The swarm is drawn for the first time: a haze of points over the whole region. In steered variants thin lines converge on nothing visible (the origin is off-screen and stays there). In variant F there are no lines at all: the haze simply swirls.')],
    [T('魏以珊：「歸因信心：中等。這是我能給你的最後一個字。」', 'Wei: "Attribution confidence: moderate. That is the last word I can give you."', '魏以珊「帰属の確度：中程度。私から申し上げられるのは、これが最後です」')]),
  B('beat.reveal', 'epilogue', 'AAR opens', { mood: 'calm', intensity: 0.25 }, 'none',
    [shot(23.7, 121, 2.0, 14, 'Both curves redraw from day 0 with the TRUTH laid under the player\'s view: the real case curve (possibly flat zero), the true integrity state of each system as a strip chart, each public statement as a tick coloured by how it scored.')],
    [T('現在可以說了。', 'Now it can be said.', '今なら、語ることができる。'),
      T('這是當時真正發生的事。這是你當時以為的。', 'This is what was really happening. This is what you believed at the time.', 'これが、あの時実際に起きていたこと。これが、あの時あなたが信じていたこと。'),
      T('兩者之間的距離，就是這一場的成績。', 'The distance between the two is your score.', '両者の間の距離が、今回の成績だ。')]),
  B('beat.day-56', 'epilogue', 'day 56', { mood: 'tension', intensity: 0.4 }, 'ops-room',
    [shot(25.08, 121.23, 1.0, 10, 'Taoyuan airport (national) or the player\'s busiest hub (global). In variant G a single filled red point appears, with no narrative curve at all under it: nobody is talking about this one.')],
    [T('第五十六天。機場檢疫站來電。', 'Day fifty-six. The airport quarantine station is on the line.', '56日目。空港検疫所から入電。'),
      T('電話那頭的人你認得。你回撥了一次。是真的。', 'You know the voice. You ring back once to be sure. It is real.', '電話の向こうは、知っている声だ。あなたは一度かけ直して確かめた。本物だった。'),
      T('現在的問題是：你說的話，還有多少人會聽。', 'The question now is how many will still listen when you speak.', '今の問題は、あなたが語る時、まだどれだけの人が耳を傾けるかだ。')]),
];

/**
 * Twist architecture: at least three reversals in every run (four in most). `by` names the evidence item or incident
 * that delivers the reversal in each truth variant.
 */
export const REVERSALS = [
  { id: 'r1', act: 'act1', beat: 'beat.reversal-1',
    name: T('那是真的網站', 'It is the real website', 'それは本物のサイトだった'),
    rule: 'The comfortable first reading (a lookalike page somewhere on the internet) is destroyed: the alert stood on the authority\'s own site. From now on no official channel can vouch for itself. In E and F the same fact later inverts again: it was on our site because it was ours.',
    by: { a: 'ev.s.04', b: 'ev.s.04', c: 'ev.s.04', d: 'ev.s.04', e: 'ev.s.04', f: 'ev.s.04', g: 'ev.s.04', h: 'ev.s.04' } },
  { id: 'r2', act: 'act2', beat: 'beat.reversal-2',
    name: T('數字長在自己的系統裡', 'The numbers are inside our own system', '数字は自分たちのシステムの中にある'),
    rule: 'The hoax acquires official clothing: "cases" in the reporting system, positives in the laboratory system, or a ransom note where an outbreak was expected. What the player took for outside noise is now inside the walls, and its meaning depends on the truth.',
    by: { a: 'inc.report-anomaly', b: 'ev.q.01', c: 'ev.q.01', d: 'ev.d.03', e: 'inc.report-anomaly', f: 'ev.f.04', g: 'ev.g.02', h: 'ev.h.01' } },
  { id: 'r3', act: 'act3', beat: 'beat.reversal-3',
    name: T('有一個是真的', 'One of them is real', '一人は本物だった'),
    rule: 'Somebody is really in hospital. In C and D it is a true case, found by hand. In the zero-pathogen truths it is a victim of the hoax itself (poisoning, assault), and in G it is a "positive" that turns out to be a forgery of a laboratory result. The player who had settled on "all false" must ask what else they missed; the player who had settled on "real" must ask what kind.',
    by: { a: 'inc.cure-market', b: 'inc.cure-market', c: 'ev.c.02', d: 'ev.d.02', e: 'inc.scapegoat', f: 'inc.cure-market', g: 'ev.g.01', h: 'inc.hospital-it' } },
  { id: 'r4', act: 'act4', beat: 'beat.reversal-4',
    name: T('掌舵的人', 'The hand on the tiller', '舵を握る手'),
    rule: 'Who was steering is not who the player assumed in Act I. The well-resourced actor turns out to be a contractor with a grievance (E), a metric with no owner (F), a trading desk (B), or an actor whose aim was the reverse of the obvious (D, G, H). In A the reversal is that the obvious answer was right and still cannot be said aloud.',
    by: { a: 'ev.a.03', b: 'ev.b.02', c: 'ev.i.02', d: 'ev.d.04', e: 'ev.e.05', f: 'ev.f.02', g: 'ev.g.04', h: 'ev.h.02' } },
  { id: 'r5', act: 'epilogue', beat: 'beat.day-56',
    name: T('第五十六天', 'Day fifty-six', '56日目'),
    rule: 'Variant G only as a plot event (a real outbreak arrives); in every other variant day 56 is a quiet drill call that tests whether the call-back habit survived. The player cannot tell which it is until the call is answered.',
    by: { g: 'beat.day-56' } },
];
