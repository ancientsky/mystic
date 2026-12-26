// Micro-tasks: short optional choices the pacing director offers when a run goes quiet (docs/PACING.md).
// Pure data. Every option is a real trade through the engine's own effect list (sim.applyEffects: validated,
// deterministic, recorded in the timeline); nothing here blocks time and ignoring a task costs nothing.
// Strings are [zh-TW, en, ja] and are registered under pace.mt.<id>.* by pacing-strings.js.
//
// task: { id, cat, register: 'serious'|'human'|'light', stage: 'prep'|'active'|'closing'|'any', when?(view),
//         title, body, options: [{ id, label, result, effects }] , follows? (flag that must be set) }
const E = (v, x) => ({ op: 'add', v, x });
const F = (name) => ({ op: 'flag', name });
const flag = (view, name) => !!(view.flags && view.flags[name]);
const g = (view) => view.global || {};

export const MICRO_TASKS = Object.freeze([
  // ---------------------------------------------------------------- before the first case: preparedness that pays later
  { id: 'prep_drill', cat: 'lab', register: 'serious', stage: 'prep',
    title: ['實驗室通報演練', 'Laboratory reporting drill', '検査報告の訓練'],
    body: ['參考實驗室提議今晚做一次「不明檢體」通報演練。演練會花錢，也會找出平常看不到的漏洞。', 'The reference laboratory proposes an "unknown specimen" reporting drill tonight. It costs money, and it finds the holes nobody sees on a normal day.', 'リファレンスラボが今夜「不明検体」の報告訓練を提案しています。費用はかかりますが、普段は見えない穴が見つかります。'],
    options: [
      { id: 'run', label: ['核准演練', 'Approve the drill', '訓練を承認'], result: ['演練找到兩個通報斷點，已補上。真正的檢體進來時，會快一些。', 'The drill found two breaks in the reporting chain; both are fixed. A real specimen will move faster.', '報告経路の切れ目が二つ見つかり、塞ぎました。本物の検体はもっと速く流れます。'], effects: [E('funds', -8), F('pace.drill'), { op: 'grant', k: 'asc', days: 40 }] },
      { id: 'skip', label: ['這個月先不做', 'Not this month', '今月は見送る'], result: ['預算留著。漏洞也留著。', 'The budget stays. So do the holes.', '予算は残りました。穴も残りました。'], effects: [] }] },
  { id: 'prep_stock', cat: 'logistics', register: 'serious', stage: 'prep',
    title: ['防護裝備合約', 'Protective equipment contract', '防護具の契約'],
    body: ['採購組拿來一份預購合約：現在付訂金，緊急時優先出貨。沒有疫情時，這筆錢看起來像浪費。', 'Procurement brings an advance contract: a deposit now, priority delivery in an emergency. With no outbreak, it will look like waste.', '調達班が事前契約を持ってきました。今は手付金、緊急時は優先出荷。流行がなければ無駄に見えます。'],
    options: [
      { id: 'sign', label: ['簽約', 'Sign it', '契約する'], result: ['合約已簽。需要的那一天，貨會先到你這裡。', 'Signed. On the day it is needed, the shipment comes to you first.', '契約済み。必要な日には、荷はまずここに届きます。'], effects: [E('funds', -10), F('pace.ppe')] },
      { id: 'wait', label: ['等有需要再說', 'Wait until it is needed', '必要になってから'], result: ['訂金省下來了。到時候全世界會一起排隊。', 'The deposit is saved. When the time comes, the whole world will be in the same queue.', '手付金は浮きました。その時は世界中が同じ列に並びます。'], effects: [] }] },
  { id: 'prep_table', cat: 'governance', register: 'serious', stage: 'prep',
    title: ['部長級桌上推演', 'Ministers\' tabletop exercise', '閣僚級の机上演習'],
    body: ['幕僚建議請各國衛生部長做兩小時的桌上推演。部長們很忙，請他們來要用掉一些人情。', 'Staff suggest a two-hour tabletop exercise with health ministers. They are busy people; getting them into the room spends some goodwill.', '各国の保健相と二時間の机上演習を、と幕僚が提案。多忙な相手を集めるには、貸しを少し使います。'],
    options: [
      { id: 'hold', label: ['召開', 'Hold it', '開催する'], result: ['推演結束時，有三位部長交換了私人電話。', 'By the end, three ministers had exchanged private numbers.', '演習の終わりには、三人の大臣が私用の番号を交換していました。'], effects: [E('pc', -4), E('solidarity', 0.03), E('credibility', 0.02), F('pace.table')] },
      { id: 'memo', label: ['改發書面指引', 'Send written guidance instead', '文書の指針で済ませる'], result: ['指引寄出了。讀取回條有四成。', 'The guidance went out. Four in ten opened it.', '指針は送られました。開封は四割です。'], effects: [E('credibility', 0.005)] }] },
  { id: 'prep_rumour', cat: 'communication', register: 'serious', stage: 'prep',
    title: ['謠言監看值班', 'Rumour-watch rota', '流言監視の当番'],
    body: ['溝通組想在疫情之前就排好謠言監看班表。平時這個班沒事做。', 'Communications want a rumour-watch rota in place before anything happens. On a quiet day that shift has nothing to do.', '広報班は、何か起きる前に流言監視の当番表を組みたいと言います。平時、その当番は暇です。'],
    options: [
      { id: 'staff', label: ['編列人力', 'Staff it', '人を付ける'], result: ['班表排好了。第一個謠言出現時，會有人醒著。', 'The rota is set. When the first rumour appears, somebody will be awake.', '当番表ができました。最初の流言が出る時、誰かが起きています。'], effects: [E('funds', -5), F('pace.rumour')] },
      { id: 'later', label: ['有事再編', 'Staff it when needed', '必要になったら'], result: ['省了一筆。謠言不會等你編班。', 'Money saved. Rumours do not wait for a rota.', '節約できました。流言は当番表を待ってくれません。'], effects: [] }] },
  // ---------------------------------------------------------------- consequences of the preparedness choices (no choice: a pay-off)
  { id: 'pay_stock', cat: 'logistics', register: 'serious', stage: 'active', follows: 'pace.ppe', once: true, when: (v) => (g(v).repCases || 0) > 200,
    title: ['預購合約生效', 'The advance contract pays out', '事前契約が効いた'],
    body: ['當初簽的那份防護裝備合約啟動了：別人還在排隊，你的貨已經上了飛機。', 'The equipment contract you signed has been triggered: others are still queuing while your shipment is already in the air.', 'あの防護具の契約が発動しました。他が並んでいる間に、こちらの荷はもう空の上です。'],
    options: [{ id: 'ok', label: ['分送第一線', 'Send it to the front line', '最前線へ配る'], result: ['防護裝備已分送。', 'Protective equipment is on its way.', '防護具を配りました。'], effects: [{ op: 'grant', k: 'ppe', days: 45 }, E('confidence', 0.01)] }] },
  { id: 'pay_rumour', cat: 'communication', register: 'serious', stage: 'active', follows: 'pace.rumour', once: true, when: (v) => !!g(v).detected,
    title: ['值班的人醒著', 'Somebody was awake', '当番は起きていた'],
    body: ['凌晨兩點，第一則謠言開始擴散。謠言監看班在四十分鐘內發了澄清。', 'At two in the morning the first rumour began to spread. The rumour-watch shift had a correction out within forty minutes.', '午前二時、最初の流言が広がり始めました。監視当番は四十分で訂正を出しました。'],
    options: [{ id: 'ok', label: ['記一筆嘉獎', 'Note a commendation', '表彰を記録'], result: ['澄清比謠言早到。', 'The correction arrived before the rumour did.', '訂正が流言より先に届きました。'], effects: [E('infodemic', -0.03), E('credibility', 0.01)] }] },
  // ---------------------------------------------------------------- during the response
  { id: 'linelist', cat: 'epi', register: 'serious', stage: 'active',
    title: ['病例清單有異常', 'An anomaly in the line list', 'ラインリストの異常'],
    body: ['流病組標出三筆病例：發病日比通報的首例還早九天。可能是登打錯誤，也可能是更早的傳播鏈。', 'Epidemiology flags three cases with onset nine days before the first reported case. A typing error, or an earlier chain.', '疫学班が三件を指摘。発症日が最初の報告例より九日早い。入力ミスか、もっと前の伝播鎖か。'],
    options: [
      { id: 'trace', label: ['派人回溯', 'Send someone to trace back', '遡って調べる'], result: ['其中一筆是真的。通報定義已放寬。', 'One of them was real. The case definition has been widened.', '一件は本物でした。症例定義を広げました。'], effects: [E('funds', -4), { op: 'grant', k: 'asc', days: 14 }] },
      { id: 'note', label: ['標記，週會再看', 'Flag it for the weekly meeting', '印を付けて週次で'], result: ['已列入週會議程第七項。', 'It is item seven on the weekly agenda.', '週次会議の議題七番に入りました。'], effects: [] }] },
  { id: 'loan', cat: 'diplomacy', register: 'serious', stage: 'active',
    title: ['鄰國的請求', 'A neighbour asks', '隣国からの要請'],
    body: ['一個資源有限的鄰國請求檢驗試劑與訓練支援。答應要花錢；拒絕，別人會記得。', 'A neighbour with few resources asks for reagents and training. Saying yes costs money; saying no will be remembered.', '資源の乏しい隣国が、試薬と研修の支援を求めています。応じれば費用、断れば記憶に残ります。'],
    options: [
      { id: 'yes', label: ['核准支援', 'Approve the support', '支援を承認'], result: ['支援已啟程。對方衛生部長親自來電致謝。', 'The support has left. Their health minister called in person.', '支援は出発しました。先方の保健相が自ら電話をくれました。'], effects: [E('funds', -6), E('solidarity', 0.04)] },
      { id: 'no', label: ['婉拒', 'Decline politely', '丁重に断る'], result: ['婉拒信寫得很得體。對方還是讀懂了。', 'The letter was tactful. They understood it all the same.', '手紙は丁寧でした。それでも意味は伝わりました。'], effects: [E('solidarity', -0.02)] }] },
  { id: 'press', cat: 'communication', register: 'serious', stage: 'active',
    title: ['明天記者會的重點', 'Tomorrow\'s briefing: the emphasis', '明日の会見の重点'],
    body: ['發言人只有十分鐘。明天要把重點放在哪裡？', 'The spokesperson has ten minutes. Where does tomorrow\'s emphasis go?', '報道官の持ち時間は十分。明日の重点はどこに置きますか。'],
    options: [
      { id: 'numbers', label: ['數字與不確定性', 'The numbers and what we do not know', '数字と不確かさ'], result: ['記者會很誠實，也不太好聽。', 'The briefing was honest, and not easy listening.', '会見は誠実で、耳に心地よくはありませんでした。'], effects: [E('credibility', 0.02), E('confidence', -0.01)] },
      { id: 'calm', label: ['安定民心', 'Reassurance', '安心感'], result: ['大家今晚睡得比較好。數字沒有變。', 'People slept better tonight. The numbers did not change.', '今夜はよく眠れた人が多いでしょう。数字は変わっていません。'], effects: [E('confidence', 0.02), E('credibility', -0.01)] },
      { id: 'how', label: ['每個人能做什麼', 'What each person can do', '一人ひとりにできること'], result: ['三件事，講了三遍。', 'Three things, said three times.', '三つのことを、三回言いました。'], effects: [E('trust', 0.01), E('pc', -1)] }] },
  { id: 'nurse', cat: 'human', register: 'human', stage: 'active',
    title: ['第九天的夜班', 'Night shift, day nine', '九日目の夜勤'],
    body: ['巡視時，一位護理師在護理站睡著了，手上還握著筆。護理長說她已經連續上了九天班。', 'On the round, a nurse is asleep at the station, pen still in hand. The head nurse says it is her ninth shift in a row.', '巡回中、看護師がステーションで眠っていました。手にはペン。師長によれば九連勤です。'],
    options: [
      { id: 'rest', label: ['撥經費，強制輪休', 'Fund cover and order rest days', '予算を付け、休みを命じる'], result: ['代班人力明天到。她今晚回家。', 'Cover arrives tomorrow. She goes home tonight.', '代わりは明日来ます。彼女は今夜帰ります。'], effects: [E('funds', -3), E('fatigue', -0.01)] },
      { id: 'note', label: ['留一張字條與一杯熱茶', 'Leave a note and a cup of tea', 'メモと温かいお茶を置く'], result: ['字條上只寫了兩個字：謝謝。', 'The note had two words on it: thank you.', 'メモには一言だけ。ありがとう。'], effects: [E('confidence', 0.005)] }] },
  { id: 'hotwater', cat: 'infodemic', register: 'serious', stage: 'active',
    title: ['一則正在流傳的偏方', 'A remedy going round', '出回る民間療法'],
    body: ['社群上流傳一種「在家就能殺死病毒」的偏方，無害也無效。澄清會讓更多人看到它。', 'A harmless, useless "kills the virus at home" remedy is going round. Correcting it will also show it to more people.', '「家でウイルスを殺せる」という無害で無効な療法が出回っています。訂正すれば、さらに多くの目に触れます。'],
    options: [
      { id: 'correct', label: ['正式澄清', 'Correct it formally', '正式に訂正'], result: ['澄清稿發出。分享數是謠言的六分之一，但夠了。', 'The correction is out. A sixth of the rumour\'s shares, and enough.', '訂正を出しました。共有数は流言の六分の一、それで足ります。'], effects: [E('infodemic', -0.02), E('pc', -1)] },
      { id: 'ignore', label: ['不替它宣傳', 'Do not amplify it', '広めない'], result: ['三天後它自己退燒了。這次運氣不錯。', 'It faded by itself in three days. Lucky, this time.', '三日で自然に収まりました。今回は運が良かった。'], effects: [] }] },
  { id: 'gift', cat: 'economy', register: 'serious', stage: 'active',
    title: ['有條件的捐款', 'A donation with conditions', '条件付きの寄付'],
    body: ['一家企業願意捐一筆不小的款項，條件是記者會背板放上它的標誌。', 'A company offers a sizeable donation, on condition that its logo appears behind the podium.', 'ある企業がまとまった寄付を申し出ました。条件は、会見の背景に社のロゴを出すこと。'],
    options: [
      { id: 'take', label: ['收下', 'Accept', '受け取る'], result: ['款項入帳。記者問的第一個問題就是那個標誌。', 'The money is in. The first question from the press was about the logo.', '入金されました。記者の最初の質問は、あのロゴでした。'], effects: [E('funds', 12), E('credibility', -0.02)] },
      { id: 'refuse', label: ['婉拒條件', 'Decline the condition', '条件を断る'], result: ['對方最後還是捐了一半，沒有標誌。', 'They gave half in the end, with no logo.', '結局、半額をロゴなしで寄付してくれました。'], effects: [E('funds', 5), E('credibility', 0.01)] }] },
  { id: 'coffee', cat: 'office', register: 'light', stage: 'active',
    title: ['值班室的咖啡機', 'The duty-room coffee machine', '当直室のコーヒーメーカー'],
    body: ['值班室的咖啡機在第四十一個夜班後壞了。請購單在你桌上，旁邊畫了一個哭臉。', 'The duty-room coffee machine died after its forty-first night shift. The purchase form is on your desk, with a crying face drawn beside it.', '当直室のコーヒーメーカーが四十一回目の夜勤で壊れました。購入申請が机に。横に泣き顔の絵。'],
    options: [
      { id: 'buy', label: ['核銷', 'Approve the purchase', '購入を承認'], result: ['新機器到了。夜班的錯字率下降，原因不明。', 'The new machine has arrived. Typing errors on the night shift are down, cause unknown.', '新しい機械が届きました。夜勤の誤字が減りました。原因は不明です。'], effects: [E('funds', -1), E('fatigue', -0.005)] },
      { id: 'tea', label: ['大家改喝茶', 'Everyone switches to tea', 'みんなお茶にする'], result: ['值班室多了三種茶包和一張抗議便條。', 'The duty room now has three kinds of tea and one note of protest.', '当直室に三種類のティーバッグと、抗議のメモが一枚。'], effects: [] }] },
  // ---------------------------------------------------------------- the long tail: closing arcs
  { id: 'close_demob', cat: 'closing', register: 'serious', stage: 'closing',
    title: ['應變編組解編', 'Standing down the response', '対策班の縮小'],
    body: ['疫情持續下降。財政單位問：臨時編組什麼時候解編？太早，下一波來不及；太晚，錢與人都耗著。', 'Cases keep falling. Finance asks when the surge teams stand down. Too early and the next wave finds nobody; too late and money and people drain away.', '減少が続いています。財政当局は臨時班の縮小時期を尋ねています。早すぎれば次の波に間に合わず、遅すぎれば金も人も消耗します。'],
    options: [
      { id: 'half', label: ['解編一半，留下核心', 'Stand down half, keep the core', '半分を縮小し中核を残す'], result: ['一半的人回到原單位。核心班底留下來寫交接手冊。', 'Half go back to their own units. The core stays to write the handover.', '半数は元の部署へ。中核は引き継ぎ書を書くために残ります。'], effects: [{ op: 'income', mode: 'boost', days: 30 }, E('fatigue', -0.02), F('pace.demob')] },
      { id: 'keep', label: ['再維持一個月', 'Hold for another month', 'もう一か月維持'], result: ['編組維持。帳單也是。', 'The teams hold. So does the bill.', '体制は維持。請求書も維持です。'], effects: [E('funds', -6), E('confidence', 0.01)] }] },
  { id: 'close_hearing', cat: 'closing', register: 'serious', stage: 'closing',
    title: ['事後檢討聽證', 'The after-action hearing', '事後検証の公聴会'],
    body: ['議會要開檢討聽證。你可以交出完整的決策紀錄，包括那些後來證明是錯的；也可以只做內部檢討。', 'Parliament wants an after-action hearing. You can hand over the full decision record, including the calls that turned out wrong, or keep the review internal.', '議会が事後検証の公聴会を求めています。誤りと分かった判断も含めて全記録を出すか、内部検証に留めるか。'],
    options: [
      { id: 'open', label: ['全部公開', 'Open everything', 'すべて公開'], result: ['聽證會開了六個小時。最難回答的那一題，你回答了。', 'The hearing ran six hours. You answered the hardest question.', '公聴会は六時間。最も難しい質問にも答えました。'], effects: [E('credibility', 0.04), E('pc', -3), F('pace.hearing')] },
      { id: 'internal', label: ['內部檢討', 'Internal review', '内部検証'], result: ['報告列為機密。下一任指揮官讀得到嗎，沒有人確定。', 'The report is classified. Nobody is sure the next commander will get to read it.', '報告は機密扱い。次の指揮官が読めるかは、誰にも分かりません。'], effects: [E('pc', 2), E('credibility', -0.02)] }] },
  { id: 'close_verify', cat: 'closing', register: 'serious', stage: 'closing', when: (v) => (g(v).newCases7 || 0) < 50,
    title: ['清零查核', 'Verifying elimination', '排除の検証'],
    body: ['通報病例已接近零。要宣布之前，可以請獨立小組查核監測是否夠靈敏，也可以直接宣布。', 'Reported cases are close to zero. Before saying so, an independent panel could check that surveillance is sensitive enough. Or you could simply announce it.', '報告例はほぼゼロです。宣言の前に、監視の感度を独立パネルに検証させることも、そのまま宣言することもできます。'],
    options: [
      { id: 'panel', label: ['委託獨立查核', 'Commission the panel', '独立検証を依頼'], result: ['查核小組找到一個沒在通報的診所，補上了。現在的零，是查過的零。', 'The panel found one clinic that was not reporting, and fixed it. This zero has been checked.', 'パネルは未報告の診療所を一つ見つけ、是正しました。今のゼロは、確かめたゼロです。'], effects: [E('funds', -8), E('credibility', 0.03), E('confidence', 0.02), { op: 'grant', k: 'asc', days: 30 }] },
      { id: 'announce', label: ['直接宣布', 'Announce it', 'そのまま宣言'], result: ['宣布了。但願是真的。', 'Announced. Let us hope it is true.', '宣言しました。本当であることを願います。'], effects: [E('confidence', 0.015), E('credibility', -0.02)] }] },
  { id: 'close_lastmile', cat: 'closing', register: 'human', stage: 'closing', when: (v) => !!g(v).vaccine?.ready,
    title: ['最後一哩', 'The last mile', '最後の一マイル'],
    body: ['還沒接種的，多半是出不了門的長者與住在山上的人。行動接種車很貴，一天只能打幾十人。', 'Those still unvaccinated are mostly the housebound elderly and people up in the hills. Mobile teams are expensive and reach a few dozen a day.', '未接種の多くは、外出できない高齢者と山間の人々です。巡回接種は高く、一日に数十人しか打てません。'],
    options: [
      { id: 'vans', label: ['派出行動接種車', 'Send the mobile teams', '巡回接種を出す'], result: ['第一天打了三十七人。最年長的一位一百零二歲，堅持自己走上車。', 'Thirty-seven on the first day. The oldest was a hundred and two, and insisted on walking to the van.', '初日は三十七人。最高齢は百二歳で、車まで自分で歩くと言って譲りませんでした。'], effects: [E('funds', -10), { op: 'grant', k: 'uptake', days: 30 }, E('trust', 0.01)] },
      { id: 'wait', label: ['維持固定接種站', 'Keep to fixed sites', '固定会場のまま'], result: ['接種站每天開著。來的人越來越少。', 'The sites stay open every day. Fewer come each week.', '会場は毎日開いています。来る人は減る一方です。'], effects: [] }] },
  // ---------------------------------------------------------------- the two investigations: small desk questions that fit their fiction
  // (no engine lever worth the name: these are about how the room works, and they never touch the hidden cause)
  { id: 'unk_labels', scope: 'unknown', cat: 'lab', register: 'serious', stage: 'any',
    title: ['手寫標籤', 'Handwritten labels', '手書きのラベル'],
    body: ['送驗的檢體有三管標籤是手寫的，字跡像心電圖。可以退回重採，也可以打電話一管一管問。', 'Three of the specimen tubes have handwritten labels, in a hand that looks like an ECG. Send them back for new samples, or phone and ask about each one.', '届いた検体のうち三本はラベルが手書きで、字は心電図のようです。採り直しを求めるか、一本ずつ電話で確かめるか。'],
    options: [
      { id: 'call', label: ['一管一管打電話問', 'Phone about each tube', '一本ずつ電話で確認'], result: ['四十分鐘後，三管都對上了人。其中一管的採檢日，比紀錄早了兩天。', 'Forty minutes later all three have a name. One was drawn two days earlier than the record says.', '四十分後、三本とも持ち主が分かりました。一本は記録より二日早く採られていました。'], effects: [E('credibility', 0.01)] },
      { id: 'redo', label: ['退回重採', 'Ask for new samples', '採り直しを求める'], result: ['新檢體明天到。乾淨，但晚一天。', 'New samples arrive tomorrow. Clean, and a day late.', '新しい検体は明日届きます。きれいですが、一日遅れます。'], effects: [] }] },
  { id: 'unk_whiteboard', scope: 'unknown', cat: 'epi', register: 'light', stage: 'any',
    title: ['白板上的箭頭', 'Arrows on the whiteboard', 'ホワイトボードの矢印'],
    body: ['會議室白板上有人畫了一張關係圖，箭頭多到像捷運路網。清潔人員問今晚可不可以擦。', 'Someone has drawn a contact diagram on the meeting-room whiteboard with enough arrows for a metro map. The cleaner asks whether it can be wiped tonight.', '会議室のホワイトボードに、路線図のように矢印だらけの関係図が描かれています。清掃の方が今夜消してよいか尋ねています。'],
    options: [
      { id: 'photo', label: ['先拍照存檔再擦', 'Photograph it, then wipe', '撮影してから消す'], result: ['照片歸檔了。隔天有人指著其中一條箭頭說：這條是誰畫的？沒有人承認，但它是對的。', 'The photograph is filed. Next day someone points at one arrow and asks who drew it. Nobody owns up. It turns out to be right.', '写真は保存されました。翌日、誰かが一本の矢印を指して「これは誰が？」と尋ねます。名乗る人はいませんが、合っていました。'], effects: [E('confidence', 0.01)] },
      { id: 'keep', label: ['貼上「請勿擦拭」', 'Tape up "Do not wipe"', '「消さないで」と貼る'], result: ['紙條貼了三週。白板筆乾了，圖還在。', 'The note stays up for three weeks. The pens dry out. The diagram remains.', '貼り紙は三週間そのまま。ペンは乾き、図は残りました。'], effects: [] }] },
  { id: 'unk_family', scope: 'unknown', cat: 'human', register: 'human', stage: 'any',
    title: ['家屬的電話', 'A relative on the line', '家族からの電話'],
    body: ['一位病人的女兒連續第三天打來，問的是同一句：「到底是什麼？」你還沒有答案。', 'A patient\'s daughter has called for the third day running with the same question: "What is it?" You still have no answer.', 'ある患者の娘さんが三日続けて電話をかけ、同じことを尋ねます。「結局、何なんですか」。答えはまだありません。'],
    options: [
      { id: 'honest', label: ['親自回電：還不知道，但說明正在查什麼', 'Call back yourself: not known yet, and here is what is being checked', '自分で折り返す：まだ分からない、今調べていることを伝える'], result: ['電話講了十一分鐘。她最後說：謝謝你沒有隨便給我一個名字。', 'The call lasts eleven minutes. At the end she says: thank you for not just giving me a name.', '電話は十一分。最後に彼女は言いました。「適当な病名を言わないでくれて、ありがとう」。'], effects: [E('trust', 0.01)] },
      { id: 'script', label: ['請客服照稿回覆', 'Have the call centre read the script', 'コールセンターに定型文で'], result: ['她聽完稿子，說了聲好。第四天沒有再打來。', 'She listens to the script and says all right. On the fourth day she does not call.', '定型文を聞き終えて、彼女は「はい」と言いました。四日目、電話はありませんでした。'], effects: [] }] },
  { id: 'unk_hunch', scope: 'unknown', cat: 'governance', register: 'serious', stage: 'any',
    title: ['資深同仁的直覺', 'A senior colleague\'s hunch', 'ベテランの勘'],
    body: ['做了三十年的老同事在走廊攔住你：「我覺得就是那個。」他沒有證據，但他以前對過。', 'A colleague of thirty years stops you in the corridor: "I think it is that one." He has no evidence. He has been right before.', '三十年の同僚が廊下で呼び止めます。「あれだと思う」。証拠はありません。ただ、以前は当たっていました。'],
    options: [
      { id: 'note', label: ['記下來，請他寫成可以被推翻的說法', 'Write it down, and ask him to phrase it so it can be proved wrong', '記録し、反証できる形で書いてもらう'], result: ['他寫了半頁，最後一行是「若驗出下列結果，則我錯」。這半頁後來很有用。', 'He writes half a page ending "if the tests show the following, I am wrong." That half page proves useful.', '半ページの最後は「次の結果が出れば私の誤り」。この半ページは後で役に立ちました。'], effects: [E('confidence', 0.01)] },
      { id: 'thanks', label: ['謝謝他，照板子上的證據走', 'Thank him, and follow the board', '礼を言い、ボードの証拠に従う'], result: ['他點點頭走了。板子沒有變。', 'He nods and goes. The board is unchanged.', '彼はうなずいて去りました。ボードは変わりません。'], effects: [] }] },
  { id: 'unk_bento', scope: 'unknown', cat: 'office', register: 'light', stage: 'any',
    title: ['第十四個便當', 'The fourteenth lunchbox', '十四個目の弁当'],
    body: ['調查小組訂了十三個便當，來了十四個。大家開始認真討論「多出來的那個」是誰的，討論方式非常流行病學。', 'The investigation team ordered thirteen lunchboxes and fourteen arrived. The team is now discussing whose the extra one is, in a very epidemiological manner.', '調査班は弁当を十三個頼み、十四個届きました。「余った一個」が誰のものか、きわめて疫学的な議論が始まっています。'],
    options: [
      { id: 'linelist', label: ['拉一張名冊（line list）', 'Draw up a line list', 'ラインリストを作る'], result: ['名冊顯示：第十四個是昨天請假的人前天訂的。結案。全員對名冊這個工具的信心上升。', 'The line list shows the fourteenth was ordered the day before yesterday by someone off sick yesterday. Case closed. Faith in line lists rises.', 'リストの結果、十四個目は昨日休んだ人が一昨日頼んだものでした。終結。ラインリストへの信頼が上がりました。'], effects: [E('confidence', 0.01)] },
      { id: 'eat', label: ['給值夜班的人', 'Give it to the night shift', '夜勤の人に渡す'], result: ['夜班的人說這是本週唯一一件不需要調查的事。', 'The night shift calls it the only thing this week that needed no investigating.', '夜勤の人は「今週唯一、調査の要らなかった件」と言いました。'], effects: [] }] },
  { id: 'ph_screenshot', scope: 'phantom', cat: 'infodemic', register: 'serious', stage: 'any',
    title: ['長官傳來的截圖', 'A screenshot from upstairs', '上からのスクリーンショット'],
    body: ['一位長官在群組轉了一張「內部公文」截圖，問：「這是我們發的嗎？」字型不對，文號格式也不對。', 'A senior official forwards a screenshot of an "internal memo" to the group and asks: "Is this ours?" The typeface is wrong, and so is the reference number format.', '幹部がグループに「内部文書」の画像を転送し、「これはうちの？」と尋ねます。書体も文書番号の形式も違います。'],
    options: [
      { id: 'verify', label: ['回覆：不是，並附上辨識要點', 'Reply: no, and here is how to tell', '返信：違います、見分け方を添えて'], result: ['三分鐘後群組裡又有兩個人說自己也收到了。辨識要點被轉了出去，這次是真的。', 'Three minutes later two more people in the group say they received it too. The how-to-tell note gets forwarded on, and this one is real.', '三分後、同じ画像を受け取った人がさらに二人。見分け方のメモが転送されていきます。今度は本物です。'], effects: [E('credibility', 0.01)] },
      { id: 'later', label: ['先處理手上的事', 'Finish what is in hand first', '手元の作業を先に'], result: ['二十分鐘後回頭看，群組已經有十七則訊息在討論那張圖。', 'Twenty minutes later the group has seventeen messages about that picture.', '二十分後に見ると、あの画像についての書き込みが十七件になっていました。'], effects: [] }] },
  { id: 'ph_paper', scope: 'phantom', cat: 'logistics', register: 'serious', stage: 'any',
    title: ['紙本表單', 'Paper forms', '紙の様式'],
    body: ['值班護理長來電：系統還能用，但她想先把紙本通報單印出來放在護理站，「以防萬一」。影印機在另一棟樓。', 'A duty head nurse calls: the system still works, but she wants paper report forms printed and left at the station "just in case". The photocopier is in the other building.', '当直の看護師長から電話です。システムはまだ動いていますが、「念のため」紙の報告用紙を刷って置いておきたいとのこと。コピー機は別棟です。'],
    options: [
      { id: 'print', label: ['請她印，並通知其他院區照做', 'Tell her to print, and ask the other sites to do the same', '刷ってもらい、他の院区にも同じ依頼を'], result: ['凌晨有人推著一車紙走過連通道。那一車紙今晚可能用不到，也可能是唯一能用的東西。', 'Someone wheels a trolley of paper across the link bridge before dawn. It may not be needed tonight. It may be the only thing that works.', '夜明け前、誰かが紙を積んだ台車を渡り廊下で押していきます。今夜は要らないかもしれません。唯一使えるものになるかもしれません。'], effects: [E('confidence', 0.01)] },
      { id: 'wait', label: ['系統正常就先不用', 'Not while the system is up', 'システムが動くうちは不要'], result: ['她說好。掛電話前她補了一句：我還是先印我們這層的。', 'She says fine. Before hanging up she adds: I will print for our floor anyway.', '彼女は了解しました。切る前に一言。「うちの階の分だけは刷っておきます」。'], effects: [] }] },
  { id: 'ph_sticky', scope: 'phantom', cat: 'office', register: 'light', stage: 'any',
    title: ['螢幕旁的便利貼', 'The sticky note by the monitor', 'モニター横の付箋'],
    body: ['資安同仁巡了一圈應變中心，回來時手上有七張便利貼，每一張都寫著密碼。其中一張是你的。', 'The security officer does a round of the operations room and comes back holding seven sticky notes, each with a password on it. One of them is yours.', 'セキュリティ担当が対策室を一回りし、付箋を七枚持って戻ってきました。どれにもパスワードが書いてあります。一枚はあなたのです。'],
    options: [
      { id: 'own', label: ['承認，當場改掉', 'Own up and change it now', '認めて、その場で変更'], result: ['你改了密碼。另外六個人看到指揮官先改，也默默改了。', 'You change it. The other six, seeing the commander go first, quietly change theirs.', '変更しました。指揮官が先にやるのを見て、残りの六人も黙って変えました。'], effects: [E('credibility', 0.01)] },
      { id: 'whose', label: ['問：哪一張是我的？', 'Ask: which one is mine?', '「どれが私の？」と尋ねる'], result: ['資安同仁把寫著「Password123!」的那張遞給你，沒有說話。', 'The officer hands you the one that says "Password123!" and says nothing.', '担当者は「Password123!」と書かれた一枚を、何も言わずに差し出しました。'], effects: [] }] },
  { id: 'ph_phonetree', scope: 'phantom', cat: 'communication', register: 'serious', stage: 'any',
    title: ['電話樹', 'The phone tree', '電話連絡網'],
    body: ['如果通訊軟體的官方帳號不能信，還剩下什麼？有人從抽屜翻出一張二〇一九年的緊急聯絡電話樹，一半的號碼可能已經換了。', 'If the official messaging accounts cannot be trusted, what is left? Someone pulls a 2019 emergency phone tree out of a drawer. Half the numbers may have changed.', '公式アカウントが信用できないなら、何が残るのか。引き出しから二〇一九年の緊急電話連絡網が出てきました。番号の半分は変わっているかもしれません。'],
    options: [
      { id: 'test', label: ['現在就打一輪測試', 'Run a test round now', '今すぐ一巡テストする'], result: ['二十二通電話，十五通接通，三個人以為是詐騙。更新後的電話樹貼在牆上，用的是膠帶。', 'Twenty-two calls, fifteen answered, three people who took it for a scam. The updated tree goes on the wall, with tape.', '二十二本かけて十五本つながり、三人は詐欺だと思いました。更新した連絡網は、テープで壁に貼られました。'], effects: [E('trust', 0.01)] },
      { id: 'file', label: ['先收好，需要時再說', 'Put it away until it is needed', 'しまっておく'], result: ['它回到了抽屜裡，在訂書針和過期的潤喉糖中間。', 'It goes back in the drawer, between the staples and some expired throat lozenges.', '連絡網は引き出しに戻りました。ホチキスの針と期限切れののど飴の間です。'], effects: [] }] },
  { id: 'ph_bot', scope: 'phantom', cat: 'office', register: 'light', stage: 'any',
    title: ['太有禮貌的留言', 'A very polite comment', '礼儀正しすぎる書き込み'],
    body: ['小編回報：粉專底下有個帳號每四十秒留一則言，每則都以「身為一個關心公共衛生的普通民眾」開頭，而且從不打錯字。', 'The social media editor reports an account commenting on the page every forty seconds. Each comment begins "As an ordinary member of the public who cares about public health" and none has a typo.', 'SNS担当の報告です。四十秒ごとに書き込むアカウントがあり、毎回「公衆衛生を気にかける一般市民として」で始まり、誤字が一つもありません。'],
    options: [
      { id: 'report', label: ['截圖存證，依程序檢舉', 'Screenshot it and report it by the book', '証拠を保存し、手順どおり通報'], result: ['存證四十一張。小編說，這是她看過最有禮貌的攻擊。', 'Forty-one screenshots filed. The editor says it is the politest attack she has ever seen.', '保存した画像は四十一枚。担当者いわく「見たなかで一番礼儀正しい攻撃」。'], effects: [E('credibility', 0.01)] },
      { id: 'reply', label: ['請小編回一句「謝謝您的關心」', 'Have the editor reply "Thank you for your concern"', '「ご関心ありがとうございます」と返信'], result: ['四十秒後它回覆：「身為一個關心公共衛生的普通民眾，不客氣。」', 'Forty seconds later it replies: "As an ordinary member of the public who cares about public health, you are welcome."', '四十秒後、返信が来ました。「公衆衛生を気にかける一般市民として、どういたしまして」。'], effects: [] }] },
]);

/** Stage of the run for the catalogue: before the first case, during the response, or the long tail. */
export function stageOf(view) {
  const gl = g(view); if (!gl.detected) return 'prep';
  return tailOf(view).tail ? 'closing' : 'active';
}

/**
 * Is the outcome no longer in doubt? → { tail, decided, reason }
 * tail: the epidemic is past its peak and falling (closing arcs apply); decided: closing the mission may be offered.
 */
export function tailOf(view) {
  const gl = g(view); const n = view.national?.totals;
  if (!gl.detected || view.ended) return { tail: false, decided: false, reason: null };
  const since = view.day - (view.sevenOneSeven?.detected ?? view.day);
  const h = view.history; let peak = 0; let recent = 0;
  if (h && Array.isArray(h.repCases)) { for (let i = 0; i < h.repCases.length; i++) { const per = h.repCases[i] / Math.max(1, h.width?.[i] || 1); if (per > peak) peak = per; } }
  recent = (n ? n.newCases7 : gl.newCases7 || 0) / 7;
  const falling = peak > 0 && recent < peak * 0.25 && (gl.rt ? gl.rt.est < 0.95 : true);
  const zero = n ? (n.zeroDays || 0) >= 21 : (gl.newCases7 || 0) === 0 && since > 45;
  const tail = since > 60 && (falling || zero);
  const decided = since > 90 && (zero || (peak > 0 && recent < peak * 0.05 && (gl.rt ? gl.rt.hi < 1 : true)));
  return { tail, decided, reason: zero ? 'zero' : decided ? 'faded' : falling ? 'falling' : null };
}

/**
 * Pick the next task: right stage, conditions true, not done in this run, and not the category or register of the
 * last one when there is any other choice. `rand` is a number 0..1 (the caller supplies a seeded value).
 */
export function pickMicroTask(view, { done = [], lastCat = null, lastRegister = null, rand = 0, scope = 'office' } = {}) {
  const stage = stageOf(view);
  const ok = MICRO_TASKS.filter((t) => (t.scope || 'office') === scope && !done.includes(t.id) && (t.stage === stage || t.stage === 'any' || (!!t.follows && stage !== 'prep'))
    && (!t.follows || flag(view, t.follows)) && (!t.when || (() => { try { return !!t.when(view); } catch { return false; } })()));
  if (!ok.length) return null;
  const due = ok.filter((t) => t.follows);                         // a consequence the player earned comes first
  if (due.length) return due[0];
  const fresh = ok.filter((t) => t.cat !== lastCat && t.register !== lastRegister);
  const pool = fresh.length ? fresh : ok.filter((t) => t.cat !== lastCat).length ? ok.filter((t) => t.cat !== lastCat) : ok;
  return pool[Math.min(pool.length - 1, Math.floor(Math.max(0, Math.min(0.9999, rand)) * pool.length))];
}

/** String tables { 'zh-TW': {...}, en: {...}, ja: {...} } for the catalogue. */
export function microTaskStrings() {
  const out = { 'zh-TW': {}, en: {}, ja: {} }; const L = ['zh-TW', 'en', 'ja'];
  for (const t of MICRO_TASKS) {
    L.forEach((l, i) => { out[l][`pace.mt.${t.id}.t`] = t.title[i]; out[l][`pace.mt.${t.id}.b`] = t.body[i]; for (const o of t.options) { out[l][`pace.mt.${t.id}.o.${o.id}`] = o.label[i]; out[l][`pace.mt.${t.id}.r.${o.id}`] = o.result[i]; } });
  }
  return out;
}

/** The place a task's targeted effects (support packages) land: where the cases are, or failing that the first node. */
export function microTarget(view, world) {
  const list = view.national?.counties?.length ? view.national.counties : view.countries || [];
  const hot = list.slice().sort((a, b) => (b.newCases7 || 0) - (a.newCases7 || 0))[0];
  return hot?.id ?? world?.countries?.[0]?.id ?? null;
}
