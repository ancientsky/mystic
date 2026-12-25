// ACT STRUCTURE and CINEMATIC BEATS of 「未明」.
// Narration lines are short, speakable and trilingual (written for voice-over; audio.speak role 'narrator' unless noted).
// shots[] are director's notes for the cinematics team: globe camera targets in the renderer's flyTo vocabulary
// ({lat, lon, distance, seconds}) plus an English `note` (never shown to the player). music uses audio.setMusicState moods.
import { T } from './helpers.js';

export const START_ISO = '2031-03-12';   // campaign day 0 = the night of the first call

export const ACTS = [
  {
    id: 'prologue', index: 0, days: [-3, 0], name: T('序章　訊號', 'Prologue: Signal', '序章　シグナル'),
    premise: T('高雄一家醫學中心的第七床。一通凌晨的電話。', 'Bed seven of a medical centre in Kaohsiung. A telephone call before dawn.', '高雄の医療センター、7番ベッド。夜明け前の一本の電話。'),
    sim: 'Sim paused on the title globe. No actions. Ends when chapter 1 ends; its effects set initial ascertainment and banked specimens.',
    chapters: ['cf.wm-01-bed-seven'], checkpoint: null,
  },
  {
    id: 'act1', index: 1, days: [0, 21], name: T('第一幕　輪廓', 'Act I: Outline', '第一幕　輪郭'),
    premise: T('七個人，一個病例定義，四個還空著的問題。', 'Seven people, one case definition, four questions still blank.', '七人の患者、一つの症例定義、まだ空白の四つの問い。'),
    sim: 'Globe opens on East Asia. Fog is heavy: only Kaohsiung reports. Player buys surveillance, deploys the first field team, opens the Evidence Board (all axes at uniform prior).',
    chapters: ['cf.wm-02-seven-histories'], checkpoint: 'act1',
  },
  {
    id: 'act2', index: 2, days: [22, 60], name: T('第二幕　確信', 'Act II: Conviction', '第二幕　確信'),
    premise: T('第二個點出現了。兩個點之間，只畫得出一條線。', 'A second point appears. Between two points only one line can be drawn.', '二つ目の点が現れた。二点の間に引ける線は、一本しかない。'),
    sim: 'Tomakomai lights up. Everything seems to converge on the ship. Governments press for a commitment; the first commitment window opens. Ends with Reversal 1.',
    chapters: ['cf.wm-03-second-point', 'cf.wm-04-manifest'], optionalChapters: ['cf.wm-04-manifest'], checkpoint: 'act2',
  },
  {
    id: 'act3', index: 3, days: [61, 110], name: T('第三幕　裂縫', 'Act III: Fracture', '第三幕　亀裂'),
    premise: T('你信任的那個聲音，開始出現雜訊。', 'The voice you trusted begins to carry noise.', '信頼していたあの声に、雑音が混じり始める。'),
    sim: 'Misallocation costs become visible on the globe (measures that do nothing, or the curve outrunning reports). Whistleblower, journalist and rival agency arcs open. Ends with Reversal 2.',
    chapters: ['cf.wm-05-notebook', 'cf.wm-06-quiet-protocol'], optionalChapters: ['cf.wm-06-quiet-protocol'], checkpoint: 'act3',
  },
  {
    id: 'act4', index: 4, days: [111, 170], name: T('第四幕　代價', 'Act IV: The Price', '第四幕　代価'),
    premise: T('資源只夠做一次決定性的檢驗。選錯，就再也不會知道。', 'There are resources for one decisive test. Choose wrongly and you will never know.', '決定的な検証に使える資源は一度分だけ。選び損ねれば、永遠に分からない。'),
    sim: 'The decisive-test slot (chapter 7). Targeted actions from commitments take effect for real: the hidden package decides whether they bend the curve. Ends with Reversal 3 (the reveal, if earned).',
    chapters: ['cf.wm-07-one-shot'], checkpoint: 'act4',
  },
  {
    id: 'act5', index: 5, days: [171, 240], name: T('第五幕　天光', 'Act V: First Light', '第五幕　夜明け'),
    premise: T('知道答案，和讓別人接受答案，是兩件事。', 'Knowing the answer and making others accept it are two different things.', '答えを知ることと、それを受け入れさせることは、別の問題だ。'),
    sim: 'Endgame: the hearing (chapter 8), final policy window, then the sim runs out to day 240 at 4x with the commander locked out except for emergencies.',
    chapters: ['cf.wm-08-hearing'], checkpoint: 'act5',
  },
  {
    id: 'epilogue', index: 6, days: [240, 240], name: T('終章　餘燼', 'Epilogue: Embers', '終章　残り火'),
    premise: T('事後檢討。真相在這裡第一次被說出來——無論你當時知不知道。', 'The after-action review. Here the truth is spoken for the first time, whether or not you knew it then.', '事後検証。真相はここで初めて語られる。あなたが当時それを知っていたかどうかに関わらず。'),
    sim: 'AAR: truth package revealed, truth vs reported curves, Board calibration chart, cast fate cards, ending, post-credits sting.',
    chapters: [], checkpoint: null,
  },
];

const shot = (lat, lon, distance, seconds, note) => ({ lat, lon, distance, seconds, note });

export const BEATS = [
  {
    id: 'beat.cold-open', act: 'prologue', trigger: 'campaign start', letterbox: true,
    music: { mood: 'briefing', intensity: 0.15 }, ambience: 'space',
    shots: [
      shot(10, 150, 4.2, 14, 'Night side of Earth, slow drift. City lights only. No UI. Hold in silence for four seconds before the first line.'),
      shot(22.6, 120.3, 1.6, 12, 'Long ease down to southern Taiwan. Kaohsiung harbour lights. A single cyan point appears; it does not pulse.'),
    ],
    narration: [
      T('每一場疫情，都從有人覺得「不太對」開始。', 'Every outbreak begins with someone thinking: that is not quite right.', 'どの流行も、誰かが「何かおかしい」と感じるところから始まる。'),
      T('二〇三一年三月十二日，凌晨兩點四十分。高雄。', 'The twelfth of March, 2031. Two-forty in the morning. Kaohsiung.', '2031年3月12日、午前2時40分。高雄。'),
      T('第七床的病人，和前面六床一樣：發燒，肺炎，然後不認得自己的家人。', 'The patient in bed seven is like the six before: fever, pneumonia, and then no longer knowing his own family.', '7番ベッドの患者は、前の6人と同じだった。発熱、肺炎、そして家族の顔が分からなくなる。'),
      T('沒有一項檢驗是陽性的。', 'Not one test is positive.', '陽性の検査は、一つもない。'),
    ],
  },
  {
    id: 'beat.title', act: 'prologue', trigger: 'after chapter 1', letterbox: true,
    music: { mood: 'tension', intensity: 0.3 }, ambience: 'ops-room',
    shots: [shot(22.6, 120.3, 2.4, 8, 'Pull back from Kaohsiung. Title card over the terminator line: 未明 / UNKNOWN. One low string note, nothing else.')],
    narration: [
      T('我們替它取了一個編號。我們還不知道它是什麼。', 'We gave it a number. We do not yet know what it is.', '私たちはそれに番号を付けた。それが何なのかは、まだ分からない。'),
      T('事件三一之一一七。病原：未明。', 'Event 31-117. Agent: unknown.', '事象31-117。病原体：不明。'),
    ],
  },
  {
    id: 'beat.board', act: 'act1', trigger: 'Evidence Board first opened', letterbox: false,
    music: { mood: 'calm', intensity: 0.25 }, ambience: 'ops-room',
    shots: [shot(23.5, 121, 2.0, 6, 'Globe dims 40%. The Board slides over it as a glass pane; four empty columns light one by one as Nwosu speaks (role: advisor).')],
    narration: [
      T('四個問題。它怎麼傳？從哪裡來？要多久才發病？為什麼會發生？', 'Four questions. How does it spread? Where does it come from? How long until illness? Why did it happen?', '問いは四つ。どう広がるのか。どこから来たのか。発症までどれだけかかるのか。なぜ起きたのか。'),
      T('你不必現在回答。但你每等一天，都有人替你回答。', 'You need not answer now. But each day you wait, someone answers for you.', '今すぐ答える必要はありません。ただ、一日待つごとに、誰かが代わりに答えを出します。'),
      T('告訴我你有幾成把握。不要告訴我你希望是什麼。', 'Tell me how sure you are. Do not tell me what you hope.', 'どの程度の確度かを教えてください。何を望んでいるかではなく。'),
    ],
  },
  {
    id: 'beat.second-point', act: 'act2', trigger: 'act 2 start', letterbox: true,
    music: { mood: 'tension', intensity: 0.5 }, ambience: 'ops-room',
    shots: [
      shot(22.6, 120.3, 1.8, 3, 'Hold on Kaohsiung.'),
      shot(42.6, 141.6, 1.8, 10, 'Travel north-east along the ship\'s track, drawn as a thin amber arc. Arrive at Tomakomai as a second point ignites. The arc stays lit: it looks like an answer.'),
    ],
    narration: [
      T('第二十二天。苫小牧。兩千四百公里外，同樣的病。', 'Day twenty-two. Tomakomai. Two thousand four hundred kilometres away, the same illness.', '22日目。苫小牧。2400キロ離れた場所で、同じ病。'),
      T('兩個港口之間，有一艘船。', 'Between the two ports there is a ship.', '二つの港の間には、一隻の船がある。'),
      T('當你只有兩個點的時候，任何一條線看起來都像答案。', 'When you have only two points, any line looks like an answer.', '点が二つしかない時、どんな線も答えに見える。'),
    ],
  },
  {
    id: 'beat.conviction', act: 'act2', trigger: 'first commitment on any axis', letterbox: false,
    music: { mood: 'tension', intensity: 0.6 }, ambience: 'ops-room',
    shots: [shot(30, 130, 2.6, 5, 'No camera move. The committed option on the Board locks with a soft mechanical sound; its thread to the globe hardens from dotted to solid.')],
    narration: [
      T('你下了判斷。從現在起，所有人都會照著它行動。', 'You have made a judgment. From now on everyone will act on it.', 'あなたは判断を下した。これからは、誰もがそれに従って動く。'),
      T('如果你是對的，這是提早了三個星期。如果你錯了，這是三個星期。', 'If you are right, this is three weeks gained. If you are wrong, it is three weeks.', '正しければ、3週間の先行だ。誤っていれば、ただの3週間だ。'),
    ],
  },
  {
    id: 'beat.reversal-1', act: 'act2', trigger: 'end of act 2 (Reversal 1: the anchor breaks)', letterbox: true,
    music: { mood: 'crisis', intensity: 0.45 }, ambience: 'none',
    shots: [
      shot(32, 131, 2.2, 6, 'The amber ship arc between the two ports. Music drops out entirely.'),
      shot(32, 131, 2.2, 8, 'Package-dependent: the arc flickers and goes dark (A, B, C, D, F, G, H), or it holds and FIVE further arcs fan out from the origin port (E). Then the first reveal line of the active package (packages.js reveal[0]) is spoken.'),
    ],
    narration: [
      T('有一個病例不合。', 'One case does not fit.', '合わない症例が、一つある。'),
      T('只有一個。但一個就夠了。', 'Only one. One is enough.', '一つだけ。だが、一つで十分だ。'),
    ],
  },
  {
    id: 'beat.fracture', act: 'act3', trigger: 'act 3 start', letterbox: true,
    music: { mood: 'tension', intensity: 0.55 }, ambience: 'ops-room',
    shots: [shot(25, 125, 3.2, 12, 'Wide, slow orbit. The reported-cases layer and (ghosted, barely visible) a second layer that does not match it. The player cannot yet tell which is real.')],
    narration: [
      T('第六十一天。我們知道的比兩個月前多，把握卻比兩個月前少。', 'Day sixty-one. We know more than we did two months ago, and are sure of less.', '61日目。2か月前より多くを知り、2か月前より確信が少ない。'),
      T('資料沒有說謊。資料只是不完整，而我們不知道缺的是哪一塊。', 'The data did not lie. The data were incomplete, and we did not know which piece was missing.', 'データは嘘をついていない。ただ不完全で、どこが欠けているのかが分からなかった。'),
    ],
  },
  {
    id: 'beat.reversal-2', act: 'act3', trigger: 'end of act 3 (Reversal 2: the reliable voice)', letterbox: true,
    music: { mood: 'crisis', intensity: 0.5 }, ambience: 'ops-room',
    shots: [shot(35.7, 139.7, 2.0, 7, 'Camera target is package-dependent (the base of whoever was wrong: Tokyo lab for C/E/H, HQ modelling room for A/B, Kaohsiung for D/F, Washington for G). Portrait of that cast member on the letterbox edge, lit from one side.')],
    narration: [
      T('不是有人騙了你。是你選擇了相信最確定的那個人。', 'Nobody deceived you. You chose to believe the person who sounded most certain.', '誰かに騙されたのではない。最も確信に満ちた人物を、あなたが信じることにしたのだ。'),
      T('確定，和正確，聽起來一模一樣。', 'Certain and correct sound exactly alike.', '確信と正確は、まったく同じ音がする。'),
    ],
  },
  {
    id: 'beat.one-shot', act: 'act4', trigger: 'chapter 7 start', letterbox: true,
    music: { mood: 'tension', intensity: 0.7 }, ambience: 'ops-room',
    shots: [shot(24, 122, 2.0, 6, 'The Board fills the frame. Six possible studies shown as six sealed envelopes along the bottom edge. Budget counter: 1.')],
    narration: [
      T('六種研究。經費只夠做一種。', 'Six possible studies. Money for one.', '六通りの調査。予算は一つ分。'),
      T('一個好的檢驗，是你事先就知道，哪一種結果會讓你改變主意。', 'A good test is one where you know beforehand which result would change your mind.', '良い検証とは、どの結果が出たら考えを変えるか、事前に分かっているものだ。'),
    ],
  },
  {
    id: 'beat.reveal', act: 'act4', trigger: 'decisive test aligned with the truth (Reversal 3)', letterbox: true,
    music: { mood: 'hope', intensity: 0.35 }, ambience: 'none',
    shots: [
      shot(22.6, 120.3, 1.5, 9, 'Return to the opening framing over Kaohsiung. The globe layer morphs from "reported" to "true" for the first time in the run: the player sees what was really there.'),
      shot(22.6, 120.3, 3.0, 10, 'Pull back. Speak reveal[1] and reveal[2] of the active package. No music under the last line.'),
    ],
    narration: [
      T('它一直都在那裡。', 'It was there all the time.', 'それは、ずっとそこにあった。'),
      T('不是我們沒有看到。是我們看到了，然後把它歸到別的地方去。', 'We did not fail to see it. We saw it, and filed it under something else.', '見えていなかったのではない。見えていたのに、別の棚に分類していたのだ。'),
    ],
  },
  {
    id: 'beat.no-reveal', act: 'act4', trigger: 'decisive test NOT aligned with the truth', letterbox: true,
    music: { mood: 'tension', intensity: 0.4 }, ambience: 'ops-room',
    shots: [shot(24, 122, 2.4, 8, 'The chosen envelope opens: a table of confidence intervals that all cross one. The other five envelopes fade.')],
    narration: [
      T('結果出來了。它什麼都沒有告訴我們。', 'The result is in. It tells us nothing.', '結果が出た。何も教えてはくれなかった。'),
      T('一個沒有結論的答案，也是花了同樣的錢買的。', 'An inconclusive answer costs exactly as much as a conclusive one.', '結論の出ない答えにも、同じだけの費用がかかっている。'),
    ],
  },
  {
    id: 'beat.hearing', act: 'act5', trigger: 'chapter 8 start', letterbox: true,
    music: { mood: 'briefing', intensity: 0.4 }, ambience: 'ops-room',
    shots: [shot(46.2, 6.1, 1.9, 10, 'Geneva at dusk. Then cut to the hearing-room interface: a horseshoe of name plates, one red recording light.')],
    narration: [
      T('第一百七十一天。理事會要一個答案。', 'Day one hundred and seventy-one. The Council wants an answer.', '171日目。理事会は答えを求めている。'),
      T('你可以說你知道的。你可以說你相信的。請不要把這兩者混在一起。', 'You may say what you know. You may say what you believe. Do not let the two run together.', '知っていることを述べてもいい。信じていることを述べてもいい。ただ、その二つを混ぜてはならない。'),
    ],
  },
  {
    id: 'beat.run-out', act: 'act5', trigger: 'after chapter 8: sim runs out to day 240', letterbox: true,
    music: { mood: 'calm', intensity: 0.3 }, ambience: 'space',
    shots: [shot(20, 140, 4.0, 30, 'Time-lapse: sun terminator sweeps the globe some sixty times. The epidemic layer evolves under whatever the player set in motion. No UI, no numbers.')],
    narration: [
      T('接下來的六十九天，世界照著你的判斷運轉。', 'For the next sixty-nine days the world runs on your judgment.', 'それからの69日間、世界はあなたの判断に従って回る。'),
      T('不論那個判斷是什麼。', 'Whatever that judgment was.', 'その判断が、どのようなものであれ。'),
    ],
  },
  {
    id: 'beat.aar', act: 'epilogue', trigger: 'AAR open', letterbox: true,
    music: { mood: 'calm', intensity: 0.2 }, ambience: 'none',
    shots: [shot(22.6, 120.3, 2.2, 10, 'Back over Kaohsiung at first light: the terminator is just crossing the harbour. The truth package name fades up, then its logline (packages.js).')],
    narration: [
      T('以下，是實際發生的事。', 'What follows is what actually happened.', '以下が、実際に起きたことである。'),
      T('你當時不可能全部知道。問題只在於：以你當時知道的，你有多誠實。', 'You could not have known all of it. The only question is how honest you were with what you did know.', 'すべてを知ることは不可能だった。問われるのはただ一つ。知っていたことに対して、どれだけ誠実だったか。'),
    ],
  },
  {
    id: 'beat.sting', act: 'epilogue', trigger: 'after credits', letterbox: true,
    music: { mood: 'tension', intensity: 0.2 }, ambience: 'space',
    shots: [shot(0, 160, 4.5, 12, 'Night side again, as in the cold open. Package sting text (endings.js STINGS[pkg]) typed in mono, then the universal sting. Cut to black on the telephone ring.')],
    narration: [
      T('天亮之前，總是最暗。也總有人醒著。', 'It is darkest before first light. And someone is always awake.', '夜明け前がいちばん暗い。そして、必ず誰かが起きている。'),
    ],
  },
];

/** Reversal architecture (see MYSTERY_BIBLE §7). `by` gives the package-dependent content. */
export const REVERSALS = [
  {
    id: 'r1', act: 'act2', beat: 'beat.reversal-1',
    name: T('錨點斷裂', 'The anchor breaks', '錨が切れる'),
    rule: 'The consensus of Act II (the ship) is contradicted by one well-documented case. In E the ship survives and the surprise is its scale.',
    by: { a: 'ev.a.02', b: 'ev.b.09', c: 'ev.c.09', d: 'ev.d.06', e: 'ev.e.07', f: 'ev.f.10', g: 'ev.g.05', h: 'ev.h.03' },
  },
  {
    id: 'r2', act: 'act3', beat: 'beat.reversal-2',
    name: T('可靠的聲音', 'The reliable voice', '信頼できる声'),
    rule: 'The person whose work the player leaned on turns out to have been wrong or compromised, for reasons visible in hindsight.',
    by: { a: 'hsu', b: 'haddad', c: 'kirishima', d: 'holmqvist', e: 'kirishima', f: 'holmqvist', g: 'whitlock', h: 'kirishima' },
  },
  {
    id: 'r3', act: 'act4', beat: 'beat.reveal',
    name: T('決定性的檢驗', 'The decisive test', '決定的な検証'),
    rule: 'One study can be afforded. If its design matches the hidden truth the package is confirmed (proof +2); otherwise the result is inconclusive and the truth arrives late or never.',
    by: { a: 'animal-serology', b: 'serosurvey', c: 'environmental', d: 'case-control', e: 'environmental', f: 'phylodynamics', g: 'case-control', h: 'stratified' },
  },
  {
    id: 'r4', act: 'act5', beat: 'beat.hearing',
    name: T('答案的代價', 'The cost of the answer', '答えの代価'),
    rule: 'Even with the truth in hand, the remedy is partial, late or politically unaffordable; the hearing decides how much of it survives contact with the Council.',
    by: {},
  },
];
