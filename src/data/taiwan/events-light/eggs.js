// TW_EASTER_EGGS: small surprises, as data. The HUD and meta layers implement them; nothing here runs by itself.
//
// Each egg: { id, kind, clock, trigger, where, limit, payload, note, text? }
//   kind     'date' | 'time' | 'input' | 'state' | 'idle' | 'name'
//   clock    'real' = the player's own clock or hands; 'game' = the campaign's calendar and state.
//            Only 'game' eggs may carry payload.effects (engine effects DSL), so seeds and replays stay honest.
//   trigger  one of: { monthDay: ['MM-DD', …] } · { festival } (tw.fest.<id> is up) · { hour, minute } ·
//            { taps: [ms gaps], tolerance } · { clicks, on } · { idleSeconds } · { nameIs: […] } · { typed: […] } · { when: condition }
//   where    screens: 'title' | 'campaign' | 'briefing' | 'debrief' | 'any'
//   limit    'once' (per career) | 'session' | 'day' | 'run'
//   payload  any of toast, ticker, sfx, music, visual, cursor, prop, effects. Strings for toast / ticker are in `text`.
// Rules for every implementer: never block input; no strobing; skip movement under reduced motion (the text still shows);
// stay silent while a grim milestone or a death report is on screen; player text is never spoken aloud (voiced: false).
// Melodies are nineteenth-century pieces in the public domain, to be synthesised from the score. No recordings.
import { L } from '../dsl.js';

const egg = (id, kind, clock, trigger, where, limit, payload, note, text = {}) => ({
  id: `tw.egg.${id}`, kind, clock, trigger, where: where.split(' '), limit, payload: { voiced: false, ...payload }, note,
  text: Object.fromEntries(Object.entries(text).map(([k, v]) => [k, L(v)])),
});
const V = (v, op, x) => ({ v, op, x });
const M = (piece, composer, how) => ({ piece, composer, how });
const TRUCK_A = M('Für Elise, opening phrase', 'L. van Beethoven', 'thin, slightly out of tune electronic chime; pans left to right over 12 s, muffled as if two lanes away');
const TRUCK_B = M('The Maiden\'s Prayer, main theme', 'T. Bądarzewska', 'the same chime, further off; fades under the city ambience');

export const TW_EASTER_EGGS = [
  // ---- dates in the campaign calendar
  egg('moon_grill', 'date', 'game', { festival: 'midautumn' }, 'campaign', 'run', { toast: 'line', prop: 'ops_room_grill', visual: 'warm_smoke_low', effects: [{ op: 'add', v: 'confidence', x: 0.01 }] },
    'Mid-Autumn: a small charcoal grill glows by the ops room window and somebody has hung a pomelo skin on the globe stand.',
    { line: ['中秋快樂。窗邊那台烤肉架，不在財產清冊上', 'Happy Mid-Autumn. That grill by the window is not on the inventory', '中秋おめでとうございます。窓辺の炉は、備品台帳にありません'] }),
  egg('red_packets', 'date', 'game', { festival: 'lny' }, 'campaign', 'run', { ticker: 'line', toast: 'packet', sfx: 'paper_soft', visual: 'red_paper_slow', effects: [{ op: 'add', v: 'pc', x: 3 }] },
    'Lunar New Year: the ticker opens with a greeting, and a red envelope holds a little political capital.',
    { line: ['恭喜發財，健康第一', 'Prosperity to all, and health before prosperity', '恭喜発財、まずは健康第一'], packet: ['紅包一封，內含政治資本，請省著用', 'One red envelope, containing political capital. Spend it slowly', 'お年玉を一封。中身は政治的資本です。大切にお使いください'] }),
  egg('riddle', 'date', 'game', { festival: 'lantern' }, 'campaign', 'run', { toast: 'line', visual: 'paper_lantern_on_globe' },
    'Lantern Festival: a lantern hangs on the home marker with a riddle; clicking it shows the answer.',
    { line: ['燈謎：每天下午兩點出現，問的人比答的人多。猜一種會', 'A riddle: it appears daily at two, with more questions than answers. What is it?', 'なぞなぞ。毎日午後二時に現れ、答えより質問が多いものは'], answer: ['記者會', 'The briefing', '記者会見'] }),
  egg('dumpling_poll', 'date', 'game', { festival: 'dragonboat' }, 'campaign', 'run', { toast: 'line', prop: 'two_dumplings_on_desk' },
    'Dragon Boat: two dumplings sit on the desk, one from each camp. Clicking either gives the same sentence.',
    { line: ['本中心對粽子不持立場。兩顆都很好吃', 'This centre has no position on dumplings. Both are very good', '本センターはちまきについて立場を持ちません。どちらもおいしいです'] }),
  egg('quiet_offering', 'date', 'game', { festival: 'ghost' }, 'campaign', 'run', { ticker: 'line', prop: 'biscuits_and_flowers' },
    'Ghost month: a tidy offering table by the door, shown with respect. No jump scares, no sound.',
    { line: ['大樓普渡，餅乾飲料已備妥，請分批上香', 'The building\'s offerings are laid out. Please come up a few at a time', '供え物の用意ができました。お参りは順番にどうぞ'] }),
  egg('mazu_map', 'date', 'game', { festival: 'mazu' }, 'campaign', 'run', { toast: 'line', visual: 'slow_gold_trail_west_coast' },
    'Pilgrimage season: for a few seconds a thin line of light walks down the west coast at walking pace.',
    { line: ['有一條光，正在用走的', 'There is a light on the map, and it is walking', '地図の上を、光が歩いています'] }),
  egg('solstice_bowl', 'date', 'game', { when: { all: [V('month', '==', 12), V('dayOfMonth', '>=', 21), V('dayOfMonth', '<=', 22)] } }, 'campaign', 'run', { toast: 'line', prop: 'bowl_of_dumplings' },
    'Winter solstice: a steaming bowl on the desk.',
    { line: ['吃了湯圓，就多一歲。這條本中心不受理訴願', 'Eat one and you are a year older. No appeals will be heard', '食べると一つ年を取ります。異議は受け付けません'] }),
  egg('receipt_day', 'date', 'game', { when: { all: [V('dayOfMonth', '==', 25), { any: [1, 3, 5, 7, 9, 11].map((m) => V('month', '==', m)) }] } }, 'campaign', 'run', { ticker: 'line' },
    'The 25th of odd months: the receipt lottery is drawn. The funds counter flickers by two hundred and thinks better of it.',
    { line: ['今天開獎。會計室全員低頭，不是在算帳', 'The receipt lottery is drawn today. Accounts have their heads down, and it is not the accounts', '今日はレシートくじの日。会計は全員下を向いていますが、計算中ではありません'] }),

  // ---- dates and hours on the player's own clock
  egg('april_first', 'date', 'real', { monthDay: ['04-01'] }, 'title', 'day', { toast: 'line', visual: 'pineapple_on_wordmark' },
    'On 1 April a small pineapple rests on the wordmark until the first click.',
    { line: ['本日公告均經查證，除了這一則', 'All of today\'s notices have been verified, except this one', '本日のお知らせは全て確認済みです。これを除いて'] }),
  egg('two_oclock', 'time', 'real', { hour: 14, minute: 0 }, 'any', 'day', { toast: 'line', sfx: 'briefing_chime' },
    'At 14:00 local time: a soft two-note chime, original to the game, and the podium light comes on.',
    { line: ['下午兩點。手語老師已經站好了', 'Two o\'clock. The interpreter is already in place', '午後二時。手話通訳の方は、もう立っています'] }),
  egg('lunch_box', 'time', 'real', { hour: 12, minute: 0 }, 'campaign', 'day', { toast: 'line', prop: 'lunch_box_on_desk' },
    'At noon a lunch box appears on the desk. Pork chop or chicken leg is decided by the seed.',
    { line: ['便當到了。你也該吃飯了', 'Lunch is here. You should eat too', '弁当が来ました。あなたも食べてください'] }),
  egg('midnight_clerk', 'time', 'real', { hour: 3, minute: 0 }, 'any', 'day', { toast: 'line', sfx: 'door_chime_generic' },
    'At 03:00 a shop door slides open somewhere (an original three-note chime, imitating no real shop).',
    { line: ['大夜班店員說：你也還沒睡喔？', '"You\'re still up too?" says the night clerk', '夜勤の店員が言いました。「あなたも、まだ起きてるんですね」'] }),
  egg('first_of_month', 'date', 'real', { monthDay: ['01-01'] }, 'title', 'day', { ticker: 'line', visual: 'sunrise_grade' },
    'New Year\'s Day: the title globe turns until the first light touches the east coast.',
    { line: ['新年快樂。冰箱說它也是', 'Happy new year. The fridge says likewise', '新年おめでとうございます。冷蔵庫からも、よろしくとのことです'] }),

  // ---- hands on the keyboard
  egg('door_chime', 'input', 'real', { taps: [180, 180, 360, 180, 180], tolerance: 90 }, 'any', 'session', { toast: 'line', sfx: 'door_chime_generic' },
    'Six taps of any one letter key in a short-short-long rhythm. The rhythm and the chime are original to the game.',
    { line: ['歡迎光臨。繳費、寄件，還是疫調？', 'Welcome. Paying a bill, sending a parcel, or tracing contacts?', 'いらっしゃいませ。お支払い、宅配、それとも接触者調査ですか'] }),
  egg('cut_spicy', 'input', 'real', { typed: ['jipai', '雞排'] }, 'campaign', 'session', { toast: 'line' },
    'Typing the word anywhere outside a text field (or in the name field) brings the vendor\'s three questions.',
    { line: ['要切嗎？要辣嗎？小心燙', 'Cut? Spicy? Careful, it\'s hot', '切る？ 辛くする？ 熱いから気をつけて'] }),
  egg('three_blocks', 'input', 'real', { clicks: 3, on: 'announcement_seal' }, 'briefing', 'session', { visual: 'moon_blocks_settle', toast: 'line' },
    'Three quick clicks on the seal of an announcement: a pair of moon blocks settles beside it. The outcome changes nothing.',
    { line: ['神明請你先核對第四段的數字', 'The god suggests that you check the figure in paragraph four', '神様は、四段目の数字を先に確かめるようおっしゃいました'] }),
  egg('green_snack', 'input', 'real', { clicks: 5, on: 'server_status_light' }, 'campaign', 'once', { prop: 'green_packet_on_rack', toast: 'line' },
    'Five clicks on the data-quality light: a small green packet, with no brand, sits on the rack from then on.',
    { line: ['有效期限：請自行確認', 'Best before: please check', '期限は各自ご確認ください'] }),
  egg('please_note', 'input', 'real', { typed: ['請 查照', '請查照'] }, 'any', 'session', { toast: 'line', visual: 'space_blinks_once' },
    'Typing the closing phrase of an official letter. With the space, thanks. Without it, the letter comes back.',
    { line: ['已悉。中間那一格很重要', 'Noted. The space in the middle matters', '承知しました。真ん中の空白が大切です'] }),

  // ---- the commander's name (never spoken by the narration)
  egg('warden', 'name', 'real', { nameIs: ['里長', '里長伯'] }, 'any', 'session', { cursor: 'megaphone', toast: 'line' },
    'A commander named "borough warden" gets a megaphone for a cursor. Provide the normal cursor under high contrast.',
    { line: ['各位里民早安，擴音器測試', 'Good morning, neighbours. Testing, testing', '皆さん、おはようございます。拡声器の試験です'] }),
  egg('grandma', 'name', 'real', { nameIs: ['阿嬤', '阿媽'] }, 'any', 'session', { toast: 'line', visual: 'lotus_corner' },
    'A commander named Grandma receives a good-morning card, with lotus.',
    { line: ['早安。天冷，多穿一件。認同請分享', 'Good morning. It\'s cold, so wear another layer. Share if you agree', 'おはよう。寒いからもう一枚着てね。賛同する方は共有を'] }),
  egg('bento_name', 'name', 'real', { nameIs: ['便當', '排骨便當', '雞腿便當'] }, 'any', 'session', { toast: 'line' },
    'A commander named after lunch.',
    { line: ['指揮官到了，會議可以開始了', 'The commander is here. The meeting may begin', '指揮官が到着しました。会議を始められます'] }),

  // ---- leaving the desk
  egg('truck_far', 'idle', 'real', { idleSeconds: 180 }, 'campaign title', 'session', { music: TRUCK_A, toast: 'line' },
    'Three quiet minutes: the refuse truck passes two lanes away. Any input lets it fade out over two seconds.',
    { line: ['垃圾車過去了。你還坐在這裡', 'The refuse truck has gone by. You are still sitting here', 'ごみ収集車が通り過ぎました。あなたはまだ座っています'] }),
  egg('truck_second', 'idle', 'real', { idleSeconds: 420 }, 'campaign title', 'session', { music: TRUCK_B, toast: 'line' },
    'Seven minutes: the second truck, the recycling, with the other tune.',
    { line: ['這台是回收車', 'This one is for recycling', 'こちらは資源ごみの車です'] }),
  egg('pigeon', 'idle', 'real', { idleSeconds: 90 }, 'campaign', 'session', { prop: 'pigeon_on_sill' },
    'Ninety seconds: a pigeon lands on the window sill and clocks in. It leaves at the first click.'),

  // ---- states of the campaign
  egg('phrase_collector', 'state', 'game', { when: { flag: 'tw.lt.seen', op: '>=', x: 5 } }, 'campaign debrief', 'run', { toast: 'line', prop: 'phrase_album' },
    'After five light scenes the desk drawer holds an album of office phrases; the debrief lists those met: under study, rolling adjustments, deployed ahead, backfilled, for your attention.',
    { line: ['公文用語集點卡，已集滿五格', 'Office phrase stamp card: five stamps', '役所言葉の台紙、五つ目の印がたまりました'] }),
  egg('scooter_monday', 'state', 'game', { when: { all: [V('detected', '==', 1), V('stringency', '<', 0.08), { flag: 'tw.phase', op: '>=', x: 6 }] } }, 'campaign', 'run', { toast: 'line', visual: 'headlight_river_taipei' },
    'Recovery with nearly everything open: at dawn a river of headlights runs over the bridge into Taipei.',
    { line: ['瀑布回來了', 'The waterfall is back', '滝が戻ってきました'] }),
  egg('dont_say_it', 'state', 'game', { when: { all: [V('detected', '==', 1), V('daysSinceDetection', '>=', 60), V('cases7', '==', 0)] } }, 'campaign', 'run', { toast: 'line', prop: 'crate_marked_yellow_fruit' },
    'A full week without cases, two months in: a crate of yellow fruit is delivered. Nobody says its name.',
    { line: ['七天零確診。有人送來一箱……黃色水果', 'Seven days without a case. Someone has sent a crate of, let us say, yellow fruit', '七日間ゼロ。誰かから一箱届きました。ええ、黄色い果物です'] }),
  egg('late_shift', 'state', 'game', { when: { all: [{ flag: 'tw.m.burn', op: '>=', x: 60 }, { flag: 'tw.phase', op: '!=', x: 4 }] } }, 'campaign', 'run', { toast: 'line', prop: 'hand_cream_and_note', effects: [{ op: 'flag', name: 'tw.m.burn', x: -2, add: true }] },
    'When the front line is worn out, a tube of hand cream and a note appear on the duty desk.',
    { line: ['便條：「先去睡，剩下的我來。」沒有署名', 'A note: "Go and sleep. I\'ll do the rest." It is not signed', '書き置き。「先に寝て。残りはやるから」。名前はありません'] }),
];
