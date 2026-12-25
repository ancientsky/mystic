// Taiwan, 1962: El Tor cholera returns after sixteen years. Told from the review of the following year, looking back.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, doc, table, timeline } from '../dsl.js';

export default {
  id: 'cf.tw-cholera-1962', kind: 'historical', structure: 'deduction',
  era: { year: 1962, place: T('臺灣西南沿海與各港埠', 'The southwestern coast and the ports of Taiwan', '台湾南西部の沿岸と各港'), lat: 23.46, lon: 120.16 },
  title: T('十六萬支棉棒', 'A Hundred and Sixty Thousand Swabs', '十六万本の綿棒'),
  subtitle: T('1962 年副霍亂（El Tor 型霍亂）疫情', 'The El Tor cholera epidemic of 1962, then called paracholera', '1962年のエルトール型コレラ（当時の「副霍乱」）'),
  teaser: T(
    '隔了十六年，米湯一樣的腹瀉又出現在港邊。這一次，病人之外還有另一群人：他們帶菌、排菌、走來走去，而且完全沒有不舒服。',
    'After sixteen years the rice-water stools are back on the waterfront. This time there is a second group beside the patients: people who carry the organism, shed it, walk about, and feel perfectly well.',
    '十六年ぶりに、米のとぎ汁のような下痢が港辺に戻ってきました。今回は患者のほかにもう一群がいます。菌を持ち、排出し、歩き回り、そして何の自覚症状もない人たちです。'),
  pov: T('省衛生處防疫人員，一年後在檢討會上回述', 'A provincial communicable disease officer, recounting the epidemic at the review a year later', '省衛生処の防疫担当者。一年後の検討会で当時を語る'),
  difficulty: 3, minutes: 14, tags: ['cholera', 'carriers', 'taiwan', 'sanitation', 'history', 'trade'],
  vars: { evidence: 0, consent: 0 },
  start: 'n.review',
  nodes: {
    'n.review': scene(T(
      '一九六三年的檢討會。桌上攤著去年的卷宗：疫區公告、檢體統計、日本方面的禁令公文，還有一疊沒有送出去的道歉信草稿。\n\n主席說：「請你從頭講。我們要知道的不是誰做錯，而是下一次還會不會這樣。」\n\n你翻開第一頁。那是七月。',
      'The review, 1963. On the table are last year\'s files: the emergency-area notices, the specimen tallies, the Japanese import bans, and a sheaf of apology letters that were never sent.\n\nThe chairman says: take it from the beginning. What we need is not who was at fault, but whether it will happen the same way next time.\n\nYou open the first page. It is July.',
      '一九六三年の検討会。机には昨年の記録が広げられています。疫区の告示、検体の集計、日本側の輸入禁止の公文、そして出されることのなかった詫び状の草稿の束。\n\n議長が言います。初めから話してください。知りたいのは誰の過ちかではなく、次も同じことになるのかどうかです。\n\nあなたは最初の一枚をめくります。七月でした。'),
    go('n.flash', T('回到那年七月', 'Back to that July', 'あの年の七月へ')), { mood: 'calm', speaker: T('檢討會主席', 'The chairman of the review', '検討会の議長'), show: ['x.timeline'] }),
    'n.flash': scene(T(
      '沿海鄉鎮的衛生所通報了幾名劇烈腹瀉的病人：大量水樣便，像洗米水，沒有腹痛也不太發燒，幾小時內脫水到眼窩凹陷、脈搏細弱。\n\n上一次本島出現霍亂是十六年前。醫師不太敢寫下那兩個字。',
      'Health stations in the coastal townships notify several patients with violent diarrhoea: copious watery stools like rice washing water, little pain, little fever, and within hours sunken eyes and a thready pulse.\n\nThe last cholera on the island was sixteen years ago. The doctors are reluctant to write the word.',
      '沿岸の郷鎮の衛生所から、激しい下痢の患者が数人届け出られます。米のとぎ汁のような大量の水様便、腹痛は乏しく発熱も強くない。数時間で眼窩がくぼみ、脈は細く弱くなります。\n\n島で前回コレラが出たのは十六年前。医師たちはその二文字を書くのをためらっています。'),
    [
      pick('culture', 'd.agent', T('先把檢體送到實驗室，確認菌型再說', 'Send specimens to the laboratory and settle the organism first', 'まず検体を検査室へ送り、菌型を確かめる'), { add: { evidence: 2 } }),
      pick('assume', 'd.agent', T('照霍亂處理，同時送驗', 'Treat it as cholera and send specimens at the same time', 'コレラとして対応しつつ、検体も送る'), { add: { evidence: 1, consent: 1 } }),
    ], { mood: 'crisis' }),
    'd.agent': deduce('single', T('實驗室分離出 El Tor 生物型霍亂弧菌。對防疫工作而言，這一點最重要的意義是什麼？', 'The laboratory isolates Vibrio cholerae of the El Tor biotype. What does that matter most for control?', '検査室はエルトール生物型のコレラ菌を分離しました。防疫にとって、この点の最も重要な意味は何でしょうか。'), [
      ['mild', '輕症與無症狀感染的比例高，通報的病例只是水面上的一角', 'A high proportion of mild and symptomless infections: the notified cases are only what shows above the water', '軽症と無症状感染の割合が高く、届出患者は水面に出た一角にすぎない'],
      ['lethal', '致死率遠高於古典型，必須集中資源救治', 'It is far more lethal than the classical biotype, so resources must go to treatment', '古典型よりはるかに致死率が高く、資源を治療に集中すべきである'],
      ['vector', '它由蚊蟲傳播，防治重點在病媒', 'It is spread by insects, so vector control is the priority', '昆虫によって媒介されるため、媒介対策が中心になる'],
      ['air', '它可經飛沫傳播，應以隔離病房為主', 'It spreads by droplets, so isolation wards are the main measure', '飛沫で伝播するため、隔離病室が主たる対策となる'],
    ], 'mild', T(
      'El Tor 型的特徵是輕症與無症狀帶菌者多。這決定了整個策略：如果只處理有症狀的病人，看到的永遠只是冰山一角，而傳播會在看不見的地方繼續。\n\n霍亂經糞口途徑傳播，主要經由受汙染的水與食物；致死率取決於補液是否及時，而不是生物型。',
      'The El Tor biotype produces many mild and symptomless infections. That decides the whole strategy: deal only with symptomatic patients and you will always be looking at the tip of an iceberg, while transmission continues where you cannot see it.\n\nCholera is faecal-oral, mainly through contaminated water and food, and the fatality depends on whether rehydration arrives in time, not on the biotype.',
      'エルトール型の特徴は、軽症と無症状の保菌者が多いことです。これが戦略全体を決めます。症状のある患者だけを扱えば、見えているのは常に氷山の一角で、見えないところで伝播が続きます。\n\nコレラは糞口感染であり、主に汚染された水と食品を介します。致死率は補液が間に合うかどうかで決まり、生物型では決まりません。'), 'n.swab'),
    'n.swab': scene(T(
      '於是有了那件後來被記得的事：大規模採便。衛生所人員、學校護士、徵調的學生，帶著棉棒進到村子裡，一戶一戶採樣。最後全年檢驗的直腸拭子與糞便檢體超過十六萬件。\n\n村子裡的人不懂為什麼沒生病也要被採。有人躲，有人罵，有人拿掃把。',
      'Then came the thing that is remembered: mass stool sampling. Health station staff, school nurses and conscripted students went into the villages with swabs, house by house. In all, more than a hundred and sixty thousand rectal swabs and stool specimens were examined.\n\nThe villagers did not see why people who were not ill should be swabbed. Some hid, some swore, one came out with a broom.',
      'そして後々まで語られることが起こります。大規模な便の採取です。衛生所の職員、学校の看護婦、動員された学生が綿棒を持って村に入り、一戸ずつ採取しました。検査された直腸拭子と便検体は、合わせて十六万件を超えます。\n\n村の人には、病気でもないのに採られる理由が分かりません。隠れる人、罵る人、箒を持ち出す人もいました。'),
    [
      pick('explain', 'd.carrier', T('先說明再採：為什麼採、結果怎麼用、陽性的人會得到什麼', 'Explain before swabbing: why, what the result is used for, and what a positive person receives', '採取の前に説明する。なぜ採るのか、結果をどう使うのか、陽性の人は何を受けられるのか'), { add: { consent: 2, evidence: 1 } }),
      pick('order', 'd.carrier', T('依法強制，時間不等人', 'Compel it under the regulations; there is no time', '法に基づき強制する。時間が足りない'), { add: { consent: -1, evidence: 1 } }),
    ], { mood: 'tension', show: ['x.counts'] }),
    'd.carrier': deduce('single', T('主要流行期（七至九月）確認病例 383 例，查出帶菌者 380 人。這個比例說明什麼？', 'In the main epidemic from July to September there were 383 confirmed cases and 380 carriers identified. What does that ratio mean?', '主要流行期（七〜九月）の確定患者は383例、確認された保菌者は380人でした。この比は何を示すでしょうか。'), [
      ['found', '查到的帶菌者至少與病例相當，而實際的帶菌者一定更多——找得到多少，取決於採檢做得多廣', 'Carriers found at least equal the cases, and the true number must be higher: how many you find depends on how widely you look', '見つかった保菌者は少なくとも患者と同数で、実際にはさらに多いはず。どれだけ見つかるかは、どれだけ広く採るかで決まる'],
      ['half', '感染者中恰好一半會發病，另一半成為帶菌者', 'Exactly half of those infected fall ill and the other half become carriers', '感染者のちょうど半数が発病し、残りが保菌者になる'],
      ['over', '採檢過度，多數陽性是檢驗偽陽性', 'The sampling was excessive and most positives are laboratory artefacts', '採取が過剰で、陽性の多くは検査上の偽陽性である'],
      ['done', '帶菌者數與病例數相當，表示疫情已經結束', 'Equal numbers of carriers and cases mean the epidemic is over', '保菌者数と患者数が同程度であることは、流行の終息を意味する'],
    ], 'found', T(
      '帶菌者的數字不是自然事實，而是採檢強度的函數：你採得越廣，查到的越多。383 比 380 不是生物學上的比例，而是那一年工作量的痕跡。\n\n同一份報告也注意到，年長者較常發展成有症狀的疾病，而非單純帶菌。',
      'A carrier count is not a fact of nature but a function of effort: the more widely you sample, the more you find. 383 against 380 is not a biological ratio; it is the footprint of that summer\'s work.\n\nThe same report noted that older people tended to develop clinical disease rather than simply to carry.',
      '保菌者の数は自然の事実ではなく、採取の強さの関数です。広く採るほど多く見つかります。383対380は生物学的な比ではなく、あの夏の仕事量の痕跡です。\n\n同じ報告は、年長者は単なる保菌よりも症状を伴う病気になりやすい傾向があったとも記しています。'), 'n.vaccine'),
    'n.vaccine': scene(T(
      '壓力從另一個方向來。日本先後禁止香蕉、蔬果與魚蝦貝類進口；農民與漁民的生計一夕之間斷掉。政府要求全民接種霍亂疫苗，好讓對方看見我們在做事。\n\n你知道那支疫苗的保護力有限、時間很短，而且不能阻止帶菌。',
      'Pressure comes from another direction. Japan bans bananas, then fruit and vegetables, then fish and shellfish; the livelihood of farmers and fishermen stops overnight. The government calls for mass cholera vaccination, so that the other side can see something being done.\n\nYou know the vaccine gives limited protection for a short time, and does not prevent carriage.',
      '圧力は別の方向からも来ます。日本はバナナ、続いて青果、さらに魚介類の輸入を禁じます。農民と漁民の生計が一夜で絶たれました。政府は全国民へのコレラ予防接種を求めます。相手に、何かをしている姿を見せるためです。\n\nあなたは、そのワクチンの防御が限られ、持続も短く、保菌を防げないことを知っています。'),
    [
      pick('honest', 'n.trade', T('接種可以做，但同時說清楚它不能取代安全飲水與衛生', 'Vaccinate, but say plainly that it cannot replace safe water and sanitation', '接種は行うが、安全な水と衛生の代わりにはならないと明言する'), { add: { evidence: 2, consent: 1 } }),
      pick('show', 'n.trade', T('全力推接種，先把貿易救回來', 'Push vaccination hard and save the trade first', '接種を全力で進め、まず貿易を取り戻す'), { add: { consent: -1 } }),
    ], { mood: 'tension', show: ['x.ban'] }),
    'n.trade': scene(T(
      '十月，新病例停了。有人主張立刻宣布疫情結束，好讓外銷恢復。\n\n但帶菌者的排菌可以持續數日到十幾日，而你手上的檢驗量能已經到頂。宣布結束之後，如果再冒出一例，付出的代價會比現在大得多。',
      'In October the new cases stop. There are those who want the epidemic declared over at once, so that exports may resume.\n\nBut carriers shed for days to a fortnight, and your laboratory capacity is at its ceiling. If a case appears after the declaration, the price will be far higher than it is now.',
      '十月、新たな患者が止まります。輸出を再開させるため、ただちに終息を宣言すべきだという声が上がります。\n\nしかし保菌者の排菌は数日から十数日続き、検査の能力はすでに限界です。宣言のあとに一例でも出れば、代償は今よりはるかに大きくなります。'),
    [
      pick('criteria', 'n.water', T('先訂出判定結束的條件並公開，再依條件宣布', 'Set and publish the criteria for declaring the end, then declare by them', '終息の判定条件を定めて公表し、その条件に従って宣言する'), { add: { evidence: 2 } }),
      pick('now', 'n.water', T('立刻宣布結束', 'Declare it over now', '直ちに終息を宣言する'), { add: { evidence: -1, consent: -1 } }),
    ], { mood: 'tension' }),
    'n.water': scene(T(
      '冬天，爭論轉到錢上。美援衛生計畫可以支持三件事：衛生廁所、改善水井、簡易自來水。這些東西慢，看不見，剪綵時沒有人會來。\n\n另一個選項是把錢放在明年的機動噴消與疫苗儲備——看得見，而且隨時可以展示。',
      'In winter the argument turns to money. The aid-funded health programme can support three things: sanitary latrines, improved wells, and simple piped water. These are slow, invisible, and nobody attends the opening.\n\nThe alternative is to put the money into mobile disinfection teams and vaccine stocks for next year, which are visible and can be shown to anyone at any time.',
      '冬、議論は費用に移ります。援助による衛生計画が支えられるのは三つ。衛生的な便所、井戸の改善、簡易水道です。いずれも遅く、目に見えず、落成式に人は来ません。\n\nもう一つの案は、来年のための機動消毒隊とワクチンの備蓄に充てることです。目に見え、いつでも示すことができます。'),
    [
      pick('water', 'd.root', T('把主力放在飲水與廁所', 'Put the main effort into water and latrines', '主力を飲み水と便所に置く'), { add: { evidence: 2, consent: 1 } }),
      pick('mobile', 'd.root', T('把主力放在機動應變', 'Put the main effort into the mobile response', '主力を機動的な対応に置く'), {}),
    ], { mood: 'calm' }),
    'd.root': deduce('multi', T('要讓本土霍亂不再回來，哪些條件是必要的？（可複選）', 'What is necessary if locally acquired cholera is not to return? (Select all that apply)', '国内由来のコレラを再び起こさないために必要な条件はどれでしょうか（複数選択）。'), [
      ['water', '安全飲水與排泄物的妥善處理', 'Safe drinking water and proper disposal of excreta', '安全な飲み水と、し尿の適切な処理'],
      ['surv', '持續的腹瀉監測與實驗室能量，能在第一例就認出來', 'Continuing surveillance of diarrhoea and laboratory capacity able to recognise the first case', '下痢の継続的な監視と、最初の一例を見分けられる検査能力'],
      ['port', '港埠檢疫與境外輸入的追蹤', 'Port health measures and follow-up of importation', '港湾の検疫と、国外からの持ち込みの追跡'],
      ['mass', '每年對全民接種霍亂疫苗', 'Annual cholera vaccination of the whole population', '毎年、全国民にコレラの予防接種を行うこと'],
    ], ['water', 'surv', 'port'], T(
      '霍亂是一種關於水與排泄物的病。疫苗在流行時可以是輔助，但沒有任何國家靠年年全民接種把霍亂擋在門外；把霍亂擋在門外的是自來水、廁所、以及一個能認出第一例的系統。\n\n臺灣此後數十年未再出現本土流行，一般認為飲水與環境衛生的改善是根本原因。',
      'Cholera is a disease about water and excreta. Vaccine can assist during an epidemic, but no country has kept cholera out by vaccinating everybody every year. What keeps it out is piped water, latrines, and a system able to recognise the first case.\n\nTaiwan saw no further local epidemic for decades, and the improvement of water and environmental sanitation is generally held to be the reason.',
      'コレラは水とし尿をめぐる病です。流行時にワクチンは補助になりえますが、毎年の全国民接種でコレラを締め出した国はありません。締め出すのは水道と便所、そして最初の一例を見分けられる仕組みです。\n\n台湾ではその後数十年、国内流行は起きていません。根本的な理由は飲み水と環境衛生の改善だと考えられています。'), 'n.back'),
    'n.back': scene(T(
      '檢討會的房間。你講完了，茶已經涼了。\n\n主席問最後一個問題：「那麼，依你看，去年的疫情為什麼會停？」\n\n這個答案會寫進報告，而報告會決定明年的預算放在哪裡。',
      'Back in the room. You have finished; the tea has gone cold.\n\nThe chairman asks one last question: in your view, why did last year\'s epidemic stop?\n\nThe answer goes into the report, and the report decides where next year\'s money goes.',
      '検討会の部屋。話し終えたころには、茶は冷めています。\n\n議長が最後の問いを発します。では、昨年の流行はなぜ止まったとお考えですか。\n\nこの答えは報告書に書かれ、報告書は来年の予算の行き先を決めます。'),
    go('d.verdict', T('回答', 'Answer', '答える')), { mood: 'tension', speaker: T('檢討會主席', 'The chairman of the review', '検討会の議長') }),
    'd.verdict': deduce('single', T('面對「疫情為什麼會停」，最誠實的答案是哪一個？', 'What is the most honest answer to "why did the epidemic stop"?', '「流行はなぜ止まったのか」に対して、最も誠実な答えはどれでしょうか。'), [
      ['several', '病例的發現與隔離、帶菌者的查出、季節轉涼與環境衛生同時在作用；哪一項貢獻最大，當時的資料無法分辨', 'Case finding and isolation, carrier detection, the turn of the season and sanitation were all at work, and the data of the time cannot say which mattered most', '患者の発見と隔離、保菌者の把握、季節の移り変わり、環境衛生が同時に働いており、どれが最大かは当時の資料では分けられない'],
      ['vaccine', '因為全民接種了疫苗', 'Because the population was vaccinated', '全国民が予防接種を受けたから'],
      ['swab', '因為採了十六萬件檢體，把帶菌者全部找了出來', 'Because a hundred and sixty thousand specimens found every carrier', '十六万件の検体を採り、保菌者をすべて見つけ出したから'],
      ['luck', '純屬運氣，防疫工作沒有影響', 'Pure luck; the control work made no difference', '運にすぎず、防疫の働きは影響していない'],
    ], 'several', T(
      '多項措施同時實施時，個別的功勞無法事後分割。承認這一點不是推卸，而是避免把資源押在一個未經證實的因素上。\n\n十六萬件檢體找出的是三百多名帶菌者；在一個上千萬人的島上，那不可能是全部。',
      'When many measures run together, credit cannot be divided afterwards. Admitting that is not evasion; it prevents the budget being staked on one unproven factor.\n\nA hundred and sixty thousand specimens found some three hundred carriers. On an island of more than ten million, that cannot have been all of them.',
      '複数の措置を同時に講じたとき、個々の功績を後から切り分けることはできません。それを認めるのは責任逃れではなく、未検証の要因に予算を賭けないためです。\n\n十六万件の検体が見つけた保菌者は三百余人。一千万人を超える島で、それがすべてであったはずはありません。'), 'n.write', { wrongTo: 'e.credit' }),
    'n.write': scene(T(
      '主席點頭，請你寫下建議事項。這一頁會被引用很多年。',
      'The chairman nods and asks you to write the recommendations. This page will be quoted for years.',
      '議長がうなずき、提言を書くよう求めます。この一枚は長く引用されることになります。'),
    [
      pick('both', 'e.kept', T('基礎建設與監測並列，並寫下強制採檢對民眾的代價與補救方式', 'Put infrastructure and surveillance side by side, and record what compulsory sampling cost people and how to do better', '基盤整備と監視を並べて書き、強制的な採取が人々に強いた負担と、その改め方も記す'), { requires: [gte('consent', 2), gte('evidence', 5)] }),
      pick('tech', 'e.ledger', T('以檢驗量能與疫苗儲備為主要建議', 'Make laboratory capacity and vaccine stocks the main recommendation', '検査能力とワクチン備蓄を主たる提言とする'), { requires: [lt('consent', 2)] }),
      pick('tech2', 'e.ledger', T('以疫苗儲備與國際通報為主要建議', 'Make vaccine stocks and international notification the main recommendation', 'ワクチン備蓄と国際通報を主たる提言とする'), { requires: [lt('evidence', 5), gte('consent', 2)] }),
    ], { mood: 'calm' }),
    'e.kept': ending('e.kept', 'bittersweet', T('寫進去的那一行', 'The Line That Went In', '書き込まれた一行'), T(
      '報告的建議第一條是自來水與衛生廁所，第二條是腹瀉監測與實驗室，第三條記下了那些被硬採的人：下一次，要先說明，要有補償，要讓人問得到問題。\n\n此後數十年，臺灣沒有再出現本土霍亂流行。沒有人為那件事剪綵。',
      'The first recommendation is piped water and sanitary latrines; the second is diarrhoea surveillance and laboratories; the third records the people who were swabbed against their will: next time, explain first, compensate, and leave somewhere for questions to go.\n\nFor decades afterwards Taiwan had no local cholera epidemic. Nobody cut a ribbon for it.',
      '提言の第一は水道と衛生的な便所、第二は下痢の監視と検査体制、そして第三には、意に反して採取された人々のことが記されます。次は、まず説明し、補償を用意し、問いを受ける場所を設けること。\n\nその後数十年、台湾で国内由来のコレラ流行は起きていません。そのために落成式が開かれたことはありません。'),
    [fx('surveillanceSustained', 2), fx('publicTrust', 2)]),
    'e.ledger': ending('e.ledger', 'bittersweet', T('買得到的東西', 'The Things That Can Be Bought', '買えるもの'), T(
      '建議事項寫的是檢驗量能與疫苗儲備——都是看得見、買得到、可以在預算表上列出的東西。它們後來確實派上用場。\n\n至於為什麼村子裡的人躲起來，報告沒有寫。下一次大規模採檢時，同樣的事再發生了一遍。',
      'The recommendations are laboratory capacity and vaccine stocks: visible, purchasable, listable on a budget sheet. They were in fact useful later.\n\nWhy the villagers hid is not in the report. The next time there was mass sampling, the same thing happened again.',
      '提言に書かれたのは検査能力とワクチンの備蓄でした。目に見え、買うことができ、予算書に並べられるものです。実際、のちに役立ちました。\n\n村の人がなぜ隠れたのかは、報告書にありません。次に大規模な採取を行ったとき、同じことがもう一度起こりました。'),
    [fx('surveillanceSustained', 1)]),
    'e.credit': ending('e.credit', 'pyrrhic', T('功勞歸於那支疫苗', 'The Credit Goes to the Vaccine', '功績はワクチンへ'), T(
      '報告寫下的結論是：全民接種阻止了疫情。這個說法簡單、有力，而且對外交很有用。\n\n於是明年的預算排在疫苗與宣導上，水井與廁所的那幾項被往後挪。十幾年後，當另一種經水傳播的疾病在同一片沿海地區出現，人們才又翻出這份報告，發現當年真正改變了什麼的，是那些沒有被寫進結論的工程。',
      'The report concludes that mass vaccination stopped the epidemic. It is simple, forceful and diplomatically useful.\n\nNext year\'s money therefore goes to vaccine and publicity, and the wells and latrines are deferred. More than a decade later, when another waterborne disease appears along the same coast, the report is taken out again, and people notice that what actually changed things was the work that never reached the conclusion.',
      '報告の結論は、全国民接種が流行を止めた、というものでした。単純で力強く、外交上も有用です。\n\n翌年の予算はワクチンと啓発に置かれ、井戸と便所は先送りになります。十数年後、同じ沿岸で別の水系感染症が現れたとき、この報告が引き出され、実際に状況を変えたのは結論に書かれなかった工事のほうだったと気づかれます。'),
    [fx('surveillanceSustained', -1), fx('publicTrust', -1)]),
  },
  exhibits: {
    'x.timeline': timeline(T('一九六二年（民國五十一年）', '1962', '一九六二年'), [
      [T('夏', 'Summer', '夏'), T('本島相隔約十六年再次出現霍亂', 'Cholera returns to the island after an absence of about sixteen years', '約十六年ぶりに島でコレラが発生')],
      [T('七月至九月', 'July to September', '七月〜九月'), T('主要流行期：確認病例 383 例，查出帶菌者 380 人', 'The main epidemic: 383 confirmed cases and 380 carriers identified', '主要流行期。確定患者383例、保菌者380人を確認')],
      [T('全年', 'Over the year', '通年'), T('檢驗直腸拭子與糞便檢體逾十六萬件', 'More than 160,000 rectal swabs and stool specimens examined', '直腸拭子・便検体を十六万件以上検査')],
      [T('疫情期間', 'During the epidemic', '流行期'), T('劃定緊急疫區，病人與疑似帶菌者隔離，並進行大規模接種', 'Emergency areas declared, patients and probable carriers isolated, mass vaccination carried out', '緊急疫区を指定し、患者と保菌の疑いのある者を隔離、大規模接種を実施')],
      [T('之後', 'Afterwards', 'その後'), T('在援助計畫下推動衛生廁所、水井改善與簡易自來水', 'Sanitary latrines, improved wells and simple piped water promoted under the aid programme', '援助計画のもとで衛生的な便所、井戸の改善、簡易水道を推進')],
    ]),
    'x.counts': table(T('一九六二年流行的數字（史料所載）', 'Figures for the 1962 epidemic as recorded', '一九六二年の流行の数字（記録による）'),
      [T('項目', 'Item', '項目'), T('數值', 'Figure', '値'), T('來源與說明', 'Source and note', '出典と注')], [
        [T('確認病例（七至九月）', 'Confirmed cases, July to September', '確定患者（七〜九月）'), '383', T('Yen 1964；另有資料以全年 383 例、死亡 24 例表述', 'Yen , 1964 other sources give 383 cases and 24 deaths for the year', 'Yen 1964。通年で383例・死亡24例とする資料もある')],
        [T('查出帶菌者', 'Carriers identified', '確認された保菌者'), '380', T('數字取決於採檢範圍，非感染者總數', 'The figure depends on how widely sampling was done; it is not the number infected', '採取の範囲に左右される数字であり、感染者総数ではない')],
        [T('檢驗檢體', 'Specimens examined', '検査した検体'), T('逾 160,000', 'More than 160,000', '十六万件以上'), T('直腸拭子與糞便檢體合計', 'Rectal swabs and stool specimens together', '直腸拭子と便検体の合計')],
        [T('死亡', 'Deaths', '死亡'), '24', T('衛生主管機關回顧資料；與病例數的計算期間可能不同', 'From a health authority review; the period counted may differ from that of the case total', '保健当局の回顧資料による。患者数と集計期間が異なる可能性がある')],
      ], T('不同來源的期間與口徑不一致，數字不可直接相除。', 'Sources differ in period and basis; these numbers should not simply be divided into one another.', '資料により期間と基準が異なり、単純に割り算してよい数字ではありません。')),
    'x.ban': doc(T('貿易與疫情', 'Trade and the epidemic', '貿易と流行'), T(
      '日本先後禁止香蕉、蔬果與魚蝦貝類進口。農漁產外銷是當時重要的外匯來源，禁令對農業的打擊被形容為巨大。\n\n政府推動全民接種與港口檢疫，部分目的在於挽回對日貿易。這是一個反覆出現的處境：防疫措施同時是經濟訊號，而兩者要求的東西並不總是一致。',
      'Japan banned bananas, then fruit and vegetables, then fish and shellfish. Agricultural and fishery exports were an important source of foreign exchange, and the blow to agriculture was described as enormous.\n\nMass vaccination and port health measures were pushed partly in order to recover that trade. It is a recurring situation: a control measure is also an economic signal, and the two do not always ask for the same thing.',
      '日本はバナナ、続いて青果、さらに魚介類の輸入を禁じました。農水産物の輸出は当時重要な外貨の源であり、農業への打撃は甚大と評されています。\n\n全国民接種と港湾検疫が進められた理由の一つは、対日貿易の回復でした。これは繰り返し現れる状況です。防疫の措置は同時に経済へのシグナルであり、両者が求めるものは必ずしも一致しません。')),
  },
  debrief: {
    history: T(
      '1962 年夏天，臺灣在相隔約十六年後再次出現霍亂，病原為 O1 型 El Tor 生物型霍亂弧菌，當時稱為「副霍亂」。依 Yen（1964）在世界衛生組織公報的報告，主要流行期（七至九月）確認病例 383 例、查出帶菌者 380 人，全年檢驗直腸拭子與糞便檢體超過十六萬件；衛生主管機關的回顧資料則記為 383 例、死亡 24 例。防治作為包括劃定緊急疫區、病人與疑似帶菌者的隔離、大規模接種與港埠檢疫。疫情對外銷造成重大衝擊，日本先後禁止多項農漁產品輸入。此後臺灣數十年未再發生本土霍亂流行，一般認為自來水、衛生廁所與環境衛生的改善是根本原因。',
      'In the summer of 1962 cholera returned to Taiwan after an absence of about sixteen years. The organism was Vibrio cholerae O1, El Tor biotype, then called paracholera. Yen\'s 1964 report in the WHO Bulletin records 383 confirmed cases and 380 carriers during the main epidemic from July to September, with more than 160,000 rectal swabs and stool specimens examined; a health authority review records 383 cases and 24 deaths. Control included declaring emergency areas, isolating patients and probable carriers, mass vaccination and port health measures. Exports suffered badly, with Japan banning several agricultural and fishery products in turn. Taiwan then went decades without a local cholera epidemic, and piped water, sanitary latrines and environmental sanitation are generally held to be the reason.',
      '1962年の夏、台湾では約十六年ぶりにコレラが発生しました。病原体はO1型エルトール生物型のコレラ菌で、当時は「副霍乱」と呼ばれました。Yen（1964年、WHO公報）の報告によれば、主要流行期（七〜九月）の確定患者は383例、確認された保菌者は380人で、通年で十六万件を超える直腸拭子と便検体が検査されました。保健当局の回顧資料では383例・死亡24例と記されています。対策は緊急疫区の指定、患者と保菌の疑いのある者の隔離、大規模接種、港湾検疫などでした。輸出への打撃は大きく、日本は農水産物の輸入を次々に禁じました。その後、台湾では数十年にわたり国内由来のコレラ流行は起きておらず、水道、衛生的な便所、環境衛生の改善がその根本的な理由と考えられています。'),
    lessons: [
      T('輕症與帶菌者多的病原，通報數字永遠低估實情；看到的多寡，取決於你採得多廣。', 'With an organism that produces many mild infections and carriers, notified numbers always understate the truth: what you see depends on how widely you look.', '軽症と保菌者が多い病原体では、届出の数字は常に実情を下回ります。見える量は、どれだけ広く採るかで決まります。'),
      T('大規模採檢是一種對身體的介入。事前說明、結果的用途與補償，決定下一次人們是躲還是來。', 'Mass sampling is an intervention on people\'s bodies. Explanation, the use of the result and compensation decide whether people hide or come forward next time.', '大規模な採取は身体への介入です。事前の説明、結果の用途、補償が、次に人が隠れるか出てくるかを決めます。'),
      T('防疫措施同時是經濟與外交訊號；把兩者混為一談，容易讓無效的措施取得正當性。', 'A control measure is also an economic and diplomatic signal; confusing the two easily lends legitimacy to measures that do not work.', '防疫の措置は経済と外交のシグナルでもあります。両者を混同すると、効かない措置に正当性を与えがちです。'),
      T('最後讓水媒疾病不再回來的，通常是沒有剪綵儀式的那些工程。', 'What finally keeps a waterborne disease away is usually the work that never gets an opening ceremony.', '水系感染症を最終的に遠ざけるのは、たいてい落成式のない工事です。'),
    ],
    sources: [
      'Yen CH. A recent study of cholera with reference to an outbreak in Taiwan in 1962. Bulletin of the World Health Organization, 1964',
      '衛生福利部疾病管制署：霍亂疫情歷史回顧資料',
      'Taiwan CDC. Review of cholera in Taiwan (383 cases, 24 deaths, 1962)',
    ],
    dramatized: T(
      '玩家角色、檢討會的場景與所有對話為創作。疫情的起點鄉鎮、村民的反應與預算爭論為綜合描寫，非特定事件。病例、帶菌者與檢體數引自文獻摘要，未逐筆核對原始統計；死亡數與病例數可能出自不同計算期間。日本禁令的品項與時序依二手報導整理。',
      'The player, the review meeting and all dialogue are invented. The township where the epidemic began, the villagers\' reactions and the budget argument are composite, not particular events. Case, carrier and specimen counts are taken from published abstracts and have not been checked against the original returns; the death count and the case count may come from different counting periods. The sequence of Japanese import bans is compiled from secondary reporting.',
      'プレイヤー、検討会の場面、すべての会話は創作です。流行の発端となった郷鎮、村人の反応、予算をめぐる議論は複合的な描写であり、特定の出来事ではありません。患者数・保菌者数・検体数は文献の要旨によるもので、原統計との逐一の照合はしていません。死亡数と患者数は集計期間が異なる可能性があります。日本の輸入禁止の品目と時系列は二次報道をもとに整理したものです。'),
  },
};
