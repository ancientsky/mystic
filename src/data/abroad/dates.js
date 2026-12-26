// The calendar of the 19 scenarios abroad (integrator; docs/ABROAD_INTEGRATION.md §11). The packs give a start date
// and name festivals by month; this table fixes the festival windows by date, names the window in which each handoff
// happens (start date + span), and replaces handoff wording that named a date the clock cannot reach.
//   fest     engine calendar entries: flag ab.fest.<id> is 1 from `before` days ahead to `after` days past the date
//   start    start date in place of the pack's (only where the handoff has to meet a fixed festival in Taiwan)
//   span     length of the phase abroad in place of the pack's (same reason; the last act is shortened, not cut)
//   handoff  [from, to] 'MM-DD': the phase abroad ends inside this window (a test holds every scenario to it)
//   season   what the handoff window is, in words, for the handoff card
//   route / cine   date-true wording in place of the pack's (same facts, the right month)
const L = (zh, en, ja) => ({ zh, en, ja });
const F = (id, m, d, before, after, name) => ({ id, solar: [m, d], before, after, name });

export const DATES = Object.freeze({
  'ab.jp.onsen': {
    fest: [F('yukiakari', 2, 5, 14, 3, L('雪燈祭', 'Snow-lantern festival', '雪あかり祭り')), F('hanami', 4, 5, 20, 10, L('賞櫻', 'Cherry-blossom viewing', '花見'))],
    handoff: ['04-01', '04-20'], season: L('雪季結束、清明連假後', 'the end of the ski season, just after the Qingming holiday', 'スキーシーズンの終わり、清明節の連休明け'),
    route: {
      title: L('雪季結束返台的打工度假者與賞櫻旅行團', 'Working-holiday staff going home at the end of the season, and cherry-blossom tours', 'シーズン終了で帰国するワーキングホリデーのスタッフと花見ツアー'),
      text: L('滑雪場四月初收纜車，在那裡工作了一個冬天的台灣季節工搭同一班包機回桃園；清明連假出發的賞櫻旅行團也在同一週返台，各自回家吃一頓遲來的團圓飯。',
        'The lifts close in early April, and the Taiwanese seasonal staff who worked the winter there fly home to Taoyuan on one charter. Cherry-blossom tours that left over the Qingming holiday return the same week, and each person goes home to a family dinner that waited all winter.',
        'スキー場は四月初めにリフトを止め、ひと冬働いた台湾の季節スタッフが同じチャーター便で桃園へ帰ります。清明節の連休に出発した花見ツアーも同じ週に帰国し、それぞれが冬のあいだ待っていた家族の食卓へ向かいます。'),
    },
    cine: L('天亮前的地方機場，跑道邊還有殘雪，一輛除冰車繞著包機轉。三個半小時後，桃園機場的空橋口站著兩名穿背心的檢疫人員。他們手上有沒有一份名單，取決於你這個冬天做了什麼。',
      'A regional airport before dawn, old snow at the edge of the runway, a de-icing truck circling a charter aircraft. Three and a half hours later two quarantine officers in vests stand at an air bridge in Taoyuan. Whether they are holding a list depends on what you did this winter.',
      '夜明け前の地方空港。滑走路の端に残雪があり、除氷車がチャーター機の周りを回っています。三時間半後、桃園空港の搭乗橋にベスト姿の検疫官が二人立っています。その手に名簿があるかどうかは、この冬のあなた次第です。'),
  },
  'ab.jp.hakucho': {
    fest: [F('shogatsu', 1, 1, 10, 6, L('新年', 'New Year', '正月'))],
    // pack A's season fix: four acts in 52 days; a January cold wave freezes the lake and moves the ducks south
    handoff: ['01-15', '01-31'], season: L('一月下旬、寒流過後', 'late January, after the cold wave', '一月下旬、寒波のあと'),
  },
  'ab.jp.obon': {
    fest: [F('obon', 8, 15, 4, 1, L('盂蘭盆節', 'Obon', 'お盆'))],
    handoff: ['10-10', '10-31'], season: L('十月下旬、期中考週', 'late October, midterm week', '十月下旬、中間試験の週'),
    route: {
      title: L('結束秋季見習返台的交換學生', 'Exchange students returning after an autumn placement', '秋の実習を終えて帰国する交換留学生'),
      text: L('二十八名在奧津跳過盆舞的台灣交換學生，留下來做完秋季見習，十月下旬從岡山飛桃園，回到台中的大學宿舍，正好趕上期中考週，圖書館和自習室每晚客滿。',
        'Twenty-eight Taiwanese exchange students who joined the Bon dance in Okutsu stayed on for an autumn placement. In late October they fly from Okayama to Taoyuan and return to a university dormitory in Taichung in midterm week, when the library and the study rooms are full every night.',
        '奥津で盆踊りに加わった台湾の交換留学生二十八人は、秋の実習を終えるまで残りました。十月下旬に岡山から桃園へ飛び、台中の大学寮へ戻ります。ちょうど中間試験の週で、図書館も自習室も毎晩満席です。'),
    },
    cine: L('兩個月後，台中。期中考週的大學宿舍，走廊堆著還沒拆的行李箱。有人把一件摺好的浴衣掛上衣架。隔壁房間傳來一聲咳嗽。',
      'Two months later, Taichung. A university dormitory in midterm week, the corridor stacked with suitcases not yet unpacked. Somebody hangs a folded yukata on a hanger. From the next room comes a cough.',
      '二か月後、台中。中間試験の週の大学寮。廊下にはまだ開けていないスーツケースが積まれています。誰かが畳んだ浴衣をハンガーに掛けます。隣の部屋から咳が聞こえます。'),
  },
  'ab.jp.loop': { handoff: ['08-01', '08-20'], season: L('八月中旬、暑假尾聲', 'mid-August, the end of the summer holidays', '八月中旬、夏休みの終わり') },
  'ab.kr.ward': { handoff: ['07-25', '08-15'], season: L('八月上旬', 'early August', '八月上旬') },
  'ab.kr.suneung': {
    fest: [F('suneung', 11, 14, 30, 1, L('大學修學能力試驗', 'College Scholastic Ability Test', '大学修学能力試験'))],
    handoff: ['12-05', '12-24'], season: L('十二月中旬、考試結束一個月後', 'mid-December, a month after the exam', '十二月中旬、試験の一か月後'),
  },
  'ab.kr.dmz': { handoff: ['10-15', '11-05'], season: L('十月下旬、候鳥南下', 'late October, as the birds go south', '十月下旬、渡り鳥が南へ向かう頃') },
  'ab.ph.bagyo': {
    fest: [F('pasko', 12, 25, 9, 7, L('聖誕節', 'Christmas', 'クリスマス'))],
    handoff: ['02-01', '02-20'], season: L('二月上旬、年後第一批船員報到', 'early February, the first crews after Lunar New Year', '二月上旬、旧正月明け最初の乗組員の着任'),
  },
  'ab.ph.bakuna': {
    fest: [F('pasko', 12, 25, 9, 7, L('聖誕節', 'Christmas', 'クリスマス'))],
    handoff: ['01-05', '01-20'], season: L('一月中旬、聖誕假期後返台', 'mid-January, the return after Christmas', '一月中旬、クリスマス休暇明けの帰任'),
  },
  'ab.ph.barko': {
    fest: [F('pista', 10, 12, 14, 3, L('主保聖人慶典', 'Patronal fiesta', '守護聖人の祭り'))],
    handoff: ['10-15', '11-05'], season: L('十月下旬、東北季風剛起', 'late October, the first of the north-east monsoon', '十月下旬、北東季節風の吹き始め'),
  },
  'ab.sc.sg_block_nine': { handoff: ['05-15', '06-05'], season: L('五月下旬', 'late May', '五月下旬') },
  'ab.sc.sg_airside': { handoff: ['11-05', '11-30'], season: L('十一月中旬、霾季尾聲', 'mid-November, the end of the haze', '十一月中旬、ヘイズの季節の終わり') },
  'ab.sc.sg_stall_seventeen': { handoff: ['08-01', '08-20'], season: L('八月上旬、中秋禮盒開始預購', 'early August, as Mid-Autumn gift boxes go on sale', '八月上旬、中秋の贈答品の予約が始まる頃') },
  // one step is one week: 140 weeks from October 2028
  'ab.sc.us_long_season': { handoff: ['05-20', '06-30'], weeks: true, season: L('第三個獵季之前的初夏', 'early summer, before the third hunting season', '三度目の狩猟期を前にした初夏') },
  'ab.sc.us_blue_ribbon': { handoff: ['10-25', '11-15'], season: L('十一月初、輪調包機', 'early November, the rotation charter', '十一月初め、交代要員のチャーター便') },
  'ab.sc.us_transfer_orders': { handoff: ['05-05', '05-30'], season: L('五月中旬', 'mid-May', '五月中旬') },
  'ab.sc.uk_winter_pressures': {
    start: '2030-11-29', span: 52, fest: [F('christmas', 12, 25, 7, 7, L('聖誕與新年假期', 'Christmas and New Year', 'クリスマスと新年'))],
    handoff: ['01-16', '01-22'], season: L('農曆除夕前兩天', 'two days before Lunar New Year\'s Eve', '旧暦の大晦日の二日前'),
  },
  // one step is one week: 52 weeks from April 2029
  'ab.sc.uk_hedgerow': { handoff: ['03-20', '04-15'], weeks: true, season: L('隔年春天', 'the following spring', '翌年の春') },
  'ab.sc.uk_freshers': { handoff: ['11-05', '11-25'], season: L('十一月中旬、學期過半', 'mid-November, half-way through term', '十一月中旬、学期の半ば') },
});

const iso = (d) => `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
/** The story date after `steps` engine days ('YYYY-MM-DD'); a weekly scenario moves seven days a step. */
export function storyDate(startISO, steps, weekly = false) {
  const d = new Date(`${startISO}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + Math.round(steps) * (weekly ? 7 : 1)); return iso(d);
}
/** Is the date inside a ['MM-DD', 'MM-DD'] window (which may wrap the new year)? */
export function inWindow(dateISO, [from, to]) { const md = dateISO.slice(5); return from <= to ? md >= from && md <= to : md >= from || md <= to; }
/** 'winter' | 'spring' | 'summer' | 'autumn' in the northern hemisphere. */
export function seasonOf(dateISO) { const m = Number(dateISO.slice(5, 7)); return m <= 2 || m === 12 ? 'winter' : m <= 5 ? 'spring' : m <= 8 ? 'summer' : 'autumn'; }
