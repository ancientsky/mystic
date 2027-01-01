// Strings of the pacing director (docs/PACING.md): suggestions, the "what now?" list, micro-task chrome, closing.
// [zh-TW, en, ja]; registered once with addStrings, like the campaign string tables.
import { addStrings } from '../i18n/index.js';
import { microTaskStrings } from './microtasks.js';

const S = {
  'pace.next.alert': ['專家會議建議把警戒升到第 {n} 級。要不要現在決定？', 'The expert panel recommends raising the alert to level {n}. Decide now?', '専門家会議は警戒レベル {n} への引き上げを勧めています。今決めますか。'],
  'pace.next.tracing': ['疫調量能已用到 {pct}%。再不補人，接觸者會追不完。', 'Contact tracing is at {pct}% of capacity. Without more staff, contacts will go untraced.', '接触者調査は能力の {pct}% に達しました。増員しなければ追い切れません。'],
  'pace.next.ward': ['{region}的隔離病床已用 {pct}%。要調度嗎？', 'Isolation beds in {region} are {pct}% full. Redeploy?', '{region}の隔離病床は {pct}% 使用中。調整しますか。'],
  'pace.next.supplies': ['防疫物資存量只剩 {n}%。該啟動增產或配給了。', 'Protective supplies are down to {n}%. Time to raise production or ration.', '防疫物資は残り {n}%。増産か配給を。'],
  'pace.next.trust': ['民眾信任只有 {pct}%。一場誠實的記者會，比任何命令都有用。', 'Public trust is at {pct}%. One honest briefing does more than any order.', '市民の信頼は {pct}%。誠実な会見は、どんな命令より効きます。'],
  'pace.next.ease': ['已連續 {n} 天零本土病例。可以考慮降低警戒了。', '{n} {n|day|days} with no local case. Lowering the alert can be considered.', '国内感染ゼロが {n} 日続いています。警戒の引き下げを検討できます。'],
  'pace.next.border': ['境外有動靜，島內還沒有病例。趁現在檢查邊境檢疫與採檢量能。', 'Something is moving abroad and there is no case at home yet. Check border screening and testing capacity now.', '海外に動きがあり、国内はまだゼロです。今のうちに検疫と検査能力の確認を。'],
  'pace.next.brief': ['目前沒有急件。安排一場記者會，或巡一遍各縣市的數字。', 'Nothing urgent. Schedule a briefing, or walk through the county numbers.', '急ぎの案件はありません。会見を入れるか、各県市の数字を見て回りましょう。'],
  'pace.next.deploy': ['{country}近 7 日通報 {cases} 例，而你有 {n} 支防疫隊待命。', '{country} reported {cases} {cases|case|cases} this week, and {n} of your teams are standing by.', '{country}はこの 7 日で {cases} 例。待機中の防疫隊が {n} 隊あります。'],
  'pace.next.hospitals': ['已有 {n} 個國家的醫院超載。氧氣與增援可以救命。', 'Hospitals are over capacity in {n} {n|country|countries}. Oxygen and surge support save lives.', '{n} か国で病院が逼迫しています。酸素と増援が命を救います。'],
  'pace.next.trustGlobal': ['公眾信任掉到 {pct}%。沒有信任，任何措施都推不動。', 'Public trust is down to {pct}%. Without trust no measure holds.', '市民の信頼が {pct}% に落ちました。信頼なしに対策は続きません。'],
  'pace.next.infodemic': ['資訊疫情指數 {pct}%。謠言跑得比病毒快。', 'The infodemic index is at {pct}%. Rumour is outrunning the virus.', 'インフォデミック指数 {pct}%。流言がウイルスより速く走っています。'],
  'pace.next.vaccine': ['疫苗已可用，覆蓋率只有 {pct}%。檢查分配政策與冷鏈。', 'A vaccine is available and coverage is only {pct}%. Check allocation policy and the cold chain.', 'ワクチンは使えますが接種率は {pct}%。配分方針とコールドチェーンの確認を。'],
  'pace.next.pheic': ['疫情已波及 {n} 國。是否召開緊急委員會？', 'The outbreak has reached {n} {n|country|countries}. Convene the emergency committee?', '流行は {n} か国に及びました。緊急委員会を招集しますか。'],
  'pace.ui.now': ['現在可以做什麼', 'What you can do now', '今できること'],
  'pace.ui.nowKey': ['按 H 隨時查看', 'Press H at any time', 'H キーでいつでも'],
  'pace.ui.go': ['前往', 'Go there', '開く'],
  'pace.ui.later': ['稍後', 'Later', 'あとで'],
  'pace.ui.micro': ['桌上的小事', 'A small matter on the desk', '机の上の小さな案件'],
  'pace.ui.microNote': ['不影響時間流動，可以不理會。', 'Time keeps running; you may ignore this.', '時間は止まりません。無視しても構いません。'],
  'pace.ui.accel': ['時間加速中 {n}×', 'Time accelerated {n}×', '時間加速中 {n}×'],
  'pace.ui.accelWhy': ['目前沒有需要你決定的事。有狀況會自動回到 {n}×。', 'Nothing needs your decision. It drops back to {n}× when something happens.', '今は判断の要る案件がありません。何か起これば {n}× に戻ります。'],
  'pace.ui.accelStop': ['回到正常速度', 'Back to normal speed', '通常速度に戻す'],
  'pace.ui.accelDone': ['有新狀況——時間回到 {n}×', 'Something has come up: time is back to {n}×', '新しい動きです。時間を {n}× に戻しました'],
  'pace.ui.close': ['請求結案', 'Request to close the mission', '任務の終結を申請'],
  'pace.ui.closeWhy.zero': ['通報病例已歸零一段時間，結果大致底定。可以請求結案，直接進入最終評估。', 'Reported cases have been at zero for some time and the outcome is settled. You may close the mission and go to the final assessment.', '報告例はしばらくゼロで、結果はほぼ定まりました。任務を終結し、最終評価に進めます。'],
  'pace.ui.closeWhy.faded': ['疫情已降到高峰的二十分之一以下，結果大致底定。可以請求結案，直接進入最終評估。', 'The epidemic is below a twentieth of its peak and the outcome is settled. You may close the mission and go to the final assessment.', '流行はピークの二十分の一未満で、結果はほぼ定まりました。任務を終結し、最終評価に進めます。'],
  'pace.ui.closeConfirm': ['結案後時間會快轉到任務結束，期間的決定由幕僚依現行方針處理。', 'After closing, time runs forward to the end of the mission; decisions on the way are handled by staff under current policy.', '終結後は任務終了まで時間が進み、途中の判断は現行方針に従って幕僚が処理します。'],
  'pace.ui.closing': ['結案作業中', 'Closing the mission', '終結処理中'],
  'pace.ui.result': ['結果', 'Outcome', '結果'],
  'pace.ui.toResult': ['查看成績與能力積分', 'See your result and ability scores', '成績と能力スコアを見る'],
  'pace.ui.incoming': ['有一件事要請你決定', 'Something needs your decision', '判断の必要な案件があります'],
  'pace.ui.incomingWhy': ['你剛接連處理了兩件事，幕僚先擋在門口，讓你喘口氣。時間暫停，你可以先下別的指令。', 'You have just dealt with two things in a row, so staff are holding this one at the door for a moment. Time is held; you can give other orders meanwhile.', '続けて二件対応したので、スタッフが入口で少し止めています。時間は止まっています。その間に他の指示を出せます。'],
  'pace.ui.incomingIn': ['{n} 秒後送進來', 'coming in {n} s', '{n} 秒後に届きます'],
  'pace.ui.incomingNow': ['現在就看', 'Bring it in now', '今すぐ見る'],
  'pace.ui.slowed': ['決定來得太密，時間已回到 1×。', 'Decisions are coming thick and fast: time is back to 1×.', '判断が立て続けです。時間を 1× に戻しました。'],
  'pace.ui.slowedBack': ['回到 {n}×', 'Back to {n}×', '{n}× に戻す'],
  'pace.keys.now': ['現在可以做什麼', 'What can I do now?', '今できること'],
};
const tables = { 'zh-TW': {}, en: {}, ja: {} };
for (const [k, v] of Object.entries(S)) { tables['zh-TW'][k] = v[0]; tables.en[k] = v[1]; tables.ja[k] = v[2]; }
const mt = microTaskStrings();
let done = false;
/** Register the tables (idempotent). */
export function registerPacingStrings() {
  if (done) return; done = true;
  for (const l of ['zh-TW', 'en', 'ja']) { addStrings(l, tables[l]); addStrings(l, mt[l]); }
}
export const PACING_STRINGS = tables;
