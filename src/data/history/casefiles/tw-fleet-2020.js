// Taiwan, April 2020: a COVID-19 cluster aboard a naval training flotilla. Told from the review panel, with the
// working hypothesis overturned halfway through. Institutions and people are kept generic where blame is involved.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, doc, table, epi, timeline } from '../dsl.js';

export default {
  id: 'cf.tw-fleet-2020', kind: 'historical', structure: 'nonlinear',
  era: { year: 2020, place: T('台灣與西太平洋航線', 'Taiwan and a western Pacific voyage', '台湾と西太平洋の航路'), lat: 22.61, lon: 120.26 },
  title: T('靠岸之後的三十天', 'The Thirty Days After the Port Call', '寄港のあとの三十日'),
  subtitle: T('2020 年海軍敦睦任務艦隊群聚事件', 'The 2020 cluster aboard a naval goodwill flotilla', '2020年 海軍の親善任務艦隊における集団感染'),
  teaser: T(
    '一艘幾百人的軍艦，離開最後一個停泊港之後，在海上將近三十天。返港後不久，數名實習生確診。那病毒是什麼時候上船的？',
    'A warship with several hundred people aboard, almost thirty days at sea after the last port call. Soon after the flotilla returns, several cadets test positive. When did the virus get aboard?',
    '数百人を乗せた軍艦が、最後の寄港のあと三十日近く洋上にありました。艦隊の帰港からまもなく、実習生数人が陽性となります。ウイルスはいつ乗り込んだのでしょうか。'),
  pov: T('疫情調查專家小組成員，在事件後的調查會議上', 'A member of the expert investigation panel, at the review after the event', '疫学調査の専門家小組の一員。事案後の調査会議にて'),
  difficulty: 4, minutes: 15, tags: ['covid-19', 'cluster', 'taiwan', 'closed-setting', 'serology', 'investigation'],
  vars: { evidence: 0, openness: 0 },
  start: 'n.panel',
  nodes: {
    'n.panel': scene(T(
      '調查會議的第一天。投影片上是一條時間線：出航、海外停靠、返港、確診。\n\n小組的任務不是懲處，而是回答三個問題：病毒什麼時候上船的？在船上怎麼傳的？下一次怎麼辦。\n\n召集人說：「先講我們現在相信的版本，然後我們一條一條去拆它。」',
      'Day one of the review. On the screen is a timeline: sailing, a port call abroad, return, confirmation.\n\nThe panel is not here to punish. It is here to answer three questions: when did the virus come aboard, how did it move on the ship, and what to do next time.\n\nThe convenor says: start with the version we currently believe, and then we will take it apart one piece at a time.',
      '調査会議の初日。画面には時系列が映っています。出航、海外での寄港、帰港、確定。\n\n小組の務めは処分ではなく、三つの問いに答えることです。ウイルスはいつ乗り込んだのか。艦内でどう伝播したのか。次はどうするのか。\n\n召集人が言います。まず我々が今信じている筋書きを述べ、それを一つずつ崩していきましょう。'),
    go('n.story', T('講出目前的版本', 'Give the current version', '現在の筋書きを述べる')), { mood: 'calm', speaker: T('專家小組召集人', 'The convenor of the expert panel', '専門家小組の召集人'), show: ['x.timeline'] }),
    'n.story': scene(T(
      '目前的版本很順：艦隊三月出航，中途在友邦停靠數日，官兵上岸活動；返港後開始出現病例，所以感染來自那次停靠。\n\n這個版本有三個好處：時間說得通、地點說得通，而且責任落在境外。',
      'The current version runs smoothly. The flotilla sailed in March, called at a friendly country for several days where the crew went ashore, and cases appeared after the return; so the infection came from the port call.\n\nThe version has three virtues: the timing works, the place works, and the responsibility lies abroad.',
      '現在の筋書きは滑らかです。艦隊は三月に出航し、途中で友好国に数日寄港して乗員が上陸、帰港後に患者が出た。ゆえに感染は寄港時のもの、というものです。\n\nこの筋書きには三つの利点があります。時期が通り、場所が通り、そして責任が国外に置かれることです。'),
    [
      pick('test', 'n.alert', T('先別接受它：把每一位官兵的發病日問出來，再看時間線對不對', 'Do not accept it yet: get an onset date for every member of the crew and see whether the timeline holds', 'まだ受け入れない。全乗員の発病日を聴き取り、時系列が合うかを見る'), { add: { evidence: 2 } }),
      pick('accept', 'n.alert', T('先以這個版本展開後續調查', 'Proceed with the investigation on that basis', 'この筋書きを前提に調査を進める'), {}),
    ], { mood: 'tension' }),
    'n.alert': scene(T(
      '倒帶到事件爆發的那一天。返港後，三名實習生確診，接著是第四位、第五位。\n\n艦上有數百人，分屬三艘船；他們已經下船，回到全台各地的家與營區。你必須同時做兩件事：把船上的人找回來採檢，以及找出他們下船後去過哪裡。',
      'Rewind to the day it broke. After the return, three cadets are confirmed, then a fourth and a fifth.\n\nThere are several hundred people aboard three ships. They have already disembarked, and gone home and to units all over the country. Two things must happen at once: bring them back for testing, and find out where they went after they left the ship.',
      '事案が表面化した日へ巻き戻します。帰港後、実習生三人が確定し、続いて四人目、五人目。\n\n艦には数百人が乗り、三隻に分かれていました。すでに下船し、全土の自宅や部隊に戻っています。同時に二つを行わねばなりません。乗員を呼び戻して検査すること、そして下船後の行動先を把握することです。'),
    [
      pick('publish', 'n.setting', T('公布足跡地點與時間，請曾在同時同地的人自我監測或採檢', 'Publish the places and times, and ask anyone who was there to watch for symptoms or be tested', '立ち寄り先と時間を公表し、同じ時刻に同じ場所にいた人に健康監視か検査を求める'), { add: { openness: 2 } }),
      pick('quiet', 'n.setting', T('只以個別通知處理，避免造成恐慌與標籤', 'Notify individuals only, to avoid panic and stigma', '個別通知にとどめ、恐慌と烙印を避ける'), { add: { openness: -1 } }),
    ], { mood: 'crisis' }),
    'd.setting': deduce('single', T('就傳染病而言，一艘長期航行的軍艦與一棟辦公大樓最關鍵的差別是什麼？', 'For an infectious disease, what is the critical difference between a warship long at sea and an office building?', '感染症から見て、長く航行する軍艦と事務所ビルの決定的な違いは何でしょうか。'), [
      ['closed', '人員固定、空間狹小且無法離開：同一群人反覆密切接觸，而且任務不能停', 'A fixed group in a small space that cannot be left: the same people in repeated close contact, with work that cannot stop', '構成員が固定され、空間が狭く、離れられない。同じ人々が繰り返し密に接触し、任務は止められない'],
      ['air', '軍艦的空調一定會把病毒送到每一個艙間', 'A warship\'s ventilation is certain to carry the virus into every compartment', '軍艦の空調は必ずウイルスをすべての区画へ送る'],
      ['young', '艦上都是年輕人，所以不會有傳播', 'Everyone aboard is young, so there will be no transmission', '乗員は若者ばかりなので伝播は起きない'],
      ['sea', '海上空氣流通，傳染病不會在船上傳播', 'The sea air circulates, so disease does not spread aboard', '洋上は空気が流れるため、船内で感染症は広がらない'],
    ], 'closed', T(
      '封閉社群的重點不在通風系統的細節，而在結構：固定的人、狹小的空間、無法離開、任務優先。這使得「有症狀就留在艙室休息」這句話在實務上極難執行。\n\n事後的調查認為，住宿艙間並非主要傳播地點，較可能是艦上活動空間狹小、人員密切接觸所致。侵襲率相對不高，推測與全艦戴口罩、分批用餐、加強消毒與每日量測體溫有關。',
      'What matters in a closed community is not the detail of the ventilation but the structure: a fixed group, a small space, no way out, and a mission that comes first. That makes "stay in your cabin if you have symptoms" extremely hard to carry out.\n\nThe later investigation held that sleeping quarters were not the main place of transmission; close contact in cramped working and living space was more likely. The attack rate was relatively low, which was attributed to masking throughout the ship, meals in shifts, intensified disinfection and daily temperature checks.',
      '閉じた集団で重要なのは換気設備の細部ではなく、構造です。固定された人員、狭い空間、離れられないこと、任務の優先。そのため「症状があれば居室で休む」ことが実務上きわめて難しくなります。\n\n事後の調査は、居住区画が主たる伝播の場ではなく、狭い活動空間での密接な接触によるものと考えました。侵襲率が比較的低かったのは、全艦でのマスク着用、分散しての食事、消毒の強化、毎日の検温によるものと推測されています。'), 'n.onset'),
    'n.setting': scene(T(
      '在調查方法上，第一件要想清楚的事，是這個場所到底特殊在哪裡。\n\n如果把它當成一般職場，你會去追「誰和誰吃過飯」；如果把它當成封閉社群，你要追的是整艘船的結構。',
      'The first thing to settle about method is what makes this setting particular.\n\nTreat it as an ordinary workplace and you will chase who ate with whom. Treat it as a closed community and you must look at the structure of the whole ship.',
      '方法の上でまず定めるべきは、この場所の何が特殊かということです。\n\n普通の職場として扱えば、誰が誰と食事をしたかを追うことになります。閉じた集団として扱うなら、艦全体の構造を見なければなりません。'),
    go('d.setting'), { mood: 'calm', show: ['x.ship'] }),
    'n.onset': scene(T(
      '發病日問完了。資料攤在桌上的時候，房間安靜了幾秒鐘。\n\n最早的一位有症狀者，發病日早於艦隊抵達友邦的日期。',
      'The onset dates are in. When the sheet is laid on the table the room is quiet for a few seconds.\n\nThe earliest symptomatic person fell ill before the flotilla reached the port of call.',
      '発病日が出そろいます。資料が机に置かれたとき、部屋は数秒間静まりました。\n\n最も早く症状が出た人の発病日は、艦隊が寄港地に着いた日より前でした。'),
    go('d.reversal'), { mood: 'crisis', show: ['x.onsets'] }),
    'd.reversal': deduce('single', T('最早的發病日早於停靠日。這對原本的版本意味著什麼？', 'The earliest onset precedes the port call. What does that do to the original version?', '最も早い発病日が寄港日より前でした。これは当初の筋書きに何を意味するでしょうか。'), [
      ['before', '病毒在出航前或航程早期就已經上船；停靠地可能完全不是感染來源', 'The virus was aboard before sailing or early in the voyage; the port call may not be the source at all', 'ウイルスは出航前か航海の初期にはすでに艦内にあり、寄港地は感染源ではない可能性がある'],
      ['wrong', '這位個案的發病日一定記錯了，應予排除', 'That onset date must be wrong and should be discarded', 'その症例の発病日は誤記に違いなく、除外すべきである'],
      ['two', '表示船上有兩種不同的病毒', 'It means there were two different viruses aboard', '艦内に二種類の異なるウイルスがあったことを示す'],
      ['none', '潛伏期可以任意長短，所以時間線不能用', 'Incubation periods vary freely, so timelines cannot be used', '潜伏期は任意に伸縮するため、時系列は使えない'],
    ], 'before', T(
      '一個不符合假設的資料點，不是雜訊，而是訊息。先驗證那個日期（病歷、同袍記憶、就醫紀錄），若站得住，就得換假設。\n\n本案的調查推論：最早的確定病例發病於抵達友邦之前，研判為在國內感染後於艦上發病，船上共發生數波人傳人。病毒序列與東南亞的株別較相似。\n\n換假設的代價不只是學術的：它把責任從「境外」移回「我們自己的系統」。',
      'A data point that does not fit the hypothesis is not noise; it is information. Verify the date first — notes, the memory of shipmates, any medical record — and if it stands, change the hypothesis.\n\nThe investigation concluded that the earliest confirmed case fell ill before arrival at the port of call, that infection had most likely occurred at home before sailing, and that several waves of person-to-person transmission followed aboard. The viral sequences resembled strains from Southeast Asia.\n\nChanging the hypothesis is not merely academic: it moves the responsibility from "abroad" back to our own system.',
      '仮説に合わない一点は雑音ではなく情報です。まずその日付を検証し（診療記録、同僚の記憶、受診歴）、持ちこたえるなら仮説のほうを替えます。\n\n本件の調査は、最も早い確定例の発病が寄港地到着より前であり、国内で感染したのち艦内で発病した可能性が高く、その後艦内で数波のヒト・ヒト感染が生じたと判断しました。ウイルスの配列は東南アジアの株に近いものでした。\n\n仮説を替える代償は学術的なものにとどまりません。責任が「国外」から「自分たちの仕組み」へ戻ってくるからです。'), 'n.recheck'),
    'n.recheck': scene(T(
      '假設換了，整個調查要重做一遍：出航前兩週的健康紀錄、港區的出入、受訓期間的住宿與用餐、出航前有沒有人帶著症狀上船。\n\n有人在會議上說：「這樣寫出去，外界會說我們自己出的問題。」',
      'With the hypothesis changed, the whole investigation must be done again: health records for the fortnight before sailing, movements in the port area, accommodation and meals during training, and whether anyone boarded with symptoms.\n\nSomebody says at the meeting: write it that way and the public will say the problem was ours.',
      '仮説が替われば、調査はやり直しです。出航前二週間の健康記録、港区域への出入り、訓練期間中の宿舎と食事、症状を抱えたまま乗艦した者がいなかったか。\n\n会議で誰かが言います。そう書けば、世間は我々自身の問題だと言うでしょう。'),
    [
      pick('redo', 'n.sero', T('重做，並在報告中寫明假設如何被推翻', 'Do it again, and write into the report how the hypothesis was overturned', 'やり直し、仮説がどう覆されたかを報告書に明記する'), { add: { evidence: 2, openness: 1 } }),
      pick('keep', 'n.sero', T('保留原結論，補充說明即可', 'Keep the original conclusion and add a note', '当初の結論を残し、補足説明にとどめる'), { add: { evidence: -2 } }),
    ], { mood: 'tension' }),
    'n.sero': scene(T(
      '還有一件事只有現在能做：抗體調查。核酸檢驗只看得到當下還帶著病毒的人；抗體看得到曾經感染過的人。\n\n全艦官兵的血液抗體報告出來：除了確診者之外，另有數名血清抗體陽性、研判為極可能病例。',
      'One thing can only be done now: a serological survey. Nucleic acid testing sees those who still carry the virus; antibodies see those who were infected at any point.\n\nThe antibody results for the whole ship\'s company come back: besides the confirmed cases, several more are seropositive and are judged probable cases.',
      '今しかできないことが一つあります。抗体調査です。核酸検査は今ウイルスを持つ人しか見えませんが、抗体はかつて感染した人を見ることができます。\n\n全乗員の血液抗体の結果が出ます。確定例のほかに、血清抗体が陽性で「可能性が高い例」と判断される人が数名いました。'),
    go('d.sero'), { mood: 'tension', show: ['x.counts'] }),
    'd.sero': deduce('multi', T('全艦抗體調查可以回答哪些問題？（可複選）', 'What can a whole-ship antibody survey answer? (Select all that apply)', '全艦の抗体調査は、どの問いに答えられるでしょうか（複数選択）。'), [
      ['attack', '這艘船實際的感染比例（含無症狀者），而不只是被驗到的人數', 'The true proportion infected aboard, including those without symptoms, not just those who happened to be tested', '艦内で実際に感染した割合（無症状を含む）。検査で見つかった人数にとどまらない'],
      ['asym', '無症狀感染在這個族群中的比重', 'How large a share symptomless infection took in this group', 'この集団における無症状感染の割合'],
      ['waves', '配合發病日與序列，推估船上發生過幾波傳播', 'With onset dates and sequences, how many waves of transmission occurred aboard', '発病日と配列と合わせて、艦内で何波の伝播があったかの推定'],
      ['who', '誰傳染給誰，可以據此追究個人責任', 'Who infected whom, so that individuals can be held responsible', '誰が誰にうつしたかを特定し、個人の責任を問うこと'],
    ], ['attack', 'asym', 'waves'], T(
      '血清學給的是群體的輪廓：多少人感染過、無症狀佔多少、傳播大致分幾波。它不給個人之間的箭頭，也不是責任判定的工具。\n\n這也是封閉場域調查最珍貴的地方：有完整的分母。在社區裡，你永遠不知道沒被驗到的人有多少。',
      'Serology gives the shape of the group: how many were infected, what share had no symptoms, roughly how many waves there were. It does not give arrows between individuals, and it is not an instrument for apportioning blame.\n\nThat is what makes a closed setting so valuable: there is a complete denominator. In the community you never know how many were never tested.',
      '血清学が与えるのは集団の輪郭です。何人が感染したか、無症状がどれだけを占めるか、伝播がおよそ何波であったか。個人間の矢印は与えませんし、責任を割り当てる道具でもありません。\n\n閉じた場の調査が貴重なのはそこです。完全な分母があるからです。地域では、検査されなかった人が何人いるかを知ることはできません。'), 'n.publish'),
    'n.publish': scene(T(
      '報告要定稿了。還有一段沒有人想寫：出航前與航程中的健康管理有哪些環節沒有做到。\n\n主管機關事後確實公開承認，艦上若干衛生作業未落實。問題是，這一段要寫成「某些人違規」，還是寫成「制度在這種情境下必然會失效的地方」。',
      'The report is nearly final. One passage nobody wants to write: which parts of health management before and during the voyage were not carried out.\n\nThe authorities did afterwards acknowledge publicly that several health procedures aboard had been flawed. The question is whether this passage reads "certain people broke the rules" or "here is where the system is bound to fail in this setting".',
      '報告は最終稿に近づいています。誰も書きたがらない一節が残っています。出航前と航海中の健康管理のどこが実行されなかったか。\n\n当局は事後、艦内の衛生上の手順のいくつかが徹底されていなかったと公に認めています。問題は、この一節を「一部の者が規則に違反した」と書くか、「この状況では制度が必ず破綻する箇所」と書くかです。'),
    [
      pick('system', 'n.blame', T('寫制度：指出在什麼條件下規定必然失效，並提出可執行的替代做法', 'Write the system: say under what conditions the rules are bound to fail, and propose something that can actually be done', '制度を書く。どの条件で規定が必ず破綻するかを示し、実行可能な代案を出す'), { add: { openness: 2, evidence: 1 } }),
      pick('person', 'n.blame', T('寫個人：列出未落實的人員與單位', 'Write the individuals: list the people and units that did not comply', '個人を書く。実行しなかった人員と部隊を列挙する'), { add: { openness: -2 } }),
    ], { mood: 'tension' }),
    'n.blame': scene(T(
      '最後一次會議。召集人問：「如果只能留下一句建議，你留哪一句？」',
      'The last meeting. The convenor asks: if only one recommendation could survive, which would you keep?',
      '最後の会議。召集人が問います。提言を一つだけ残せるとしたら、どれを残しますか。'),
    [
      pick('a', 'e.system', T('提出建議', 'Give the recommendation', '提言を述べる'), { requires: [gte('evidence', 4), gte('openness', 3)] }),
      pick('b', 'e.partial', T('提出建議', 'Give the recommendation', '提言を述べる'), { requires: [gte('evidence', 4), lt('openness', 3)] }),
      pick('c', 'e.partial', T('提出建議', 'Give the recommendation', '提言を述べる'), { requires: [lt('evidence', 4), gte('openness', 3)] }),
      pick('d', 'e.story', T('提出建議', 'Give the recommendation', '提言を述べる'), { requires: [lt('evidence', 4), lt('openness', 3)] }),
    ], { mood: 'elegy' }),
    'e.system': ending('e.system', 'bittersweet', T('寫下那句不好看的話', 'The Sentence That Does Not Look Good', '体裁の悪い一文'), T(
      '報告的結論從停靠地搬回了出航之前，並且寫明這個轉折是怎麼發生的：一個不符合假設的發病日，被查證之後推翻了整個版本。\n\n建議只留一句：任何不能離開的集體場域，都必須預先約定「有症狀的人要怎麼被容許退出」。沒有這一條，其餘所有規定都會在任務壓力下失效。\n\n外界確實批評了。但這份報告後來被其他封閉場域——漁船、工地宿舍、矯正機關——拿來當範本。',
      'The conclusion moved from the port call back to the days before sailing, and the report says exactly how the turn happened: one onset date that did not fit, verified, overturning the whole version.\n\nOnly one recommendation is kept: in any collective setting that cannot be left, it must be agreed in advance how a person with symptoms is allowed to withdraw. Without that, every other rule fails under the pressure of the mission.\n\nThe criticism came. The report was later used as a model for other closed settings: fishing vessels, construction dormitories, places of detention.',
      '結論は寄港地から出航前へと移り、その転回がどう起きたかも明記されました。仮説に合わない発病日が一つあり、裏づけが取れた結果、筋書き全体が覆ったのです。\n\n残した提言は一つ。離れることのできない集団の場では、症状のある人がどのように抜けてよいかを、あらかじめ取り決めておくこと。これがなければ、ほかのすべての規定は任務の圧力のもとで働かなくなります。\n\n批判は確かに来ました。しかしこの報告は、のちに漁船、工事現場の宿舎、矯正施設といった他の閉じた場の手本として使われました。'),
    [fx('closedSettingProtocol', 3), fx('publicTrust', 2)]),
    'e.partial': ending('e.partial', 'bittersweet', T('對了一半的報告', 'A Report Half Right', '半分正しい報告'), T(
      '時間線被修正了，或者責任被誠實地寫了，但不是兩者都有。\n\n報告在技術上站得住腳，讀起來卻像在繞過一個房間中央的東西。幾個月後，另一處封閉場域發生類似事件時，承辦人翻出這份報告，找到了數字，沒有找到做法。',
      'Either the timeline was corrected or the responsibility was written honestly, but not both.\n\nThe report stands up technically and reads like something walking around an object in the middle of the room. Months later, when a similar event occurs in another closed setting, the officer handling it finds the numbers in this report but not a way of working.',
      '時系列が正されたか、責任が誠実に書かれたか、そのどちらかだけでした。\n\n報告は技術的には成り立っていますが、部屋の中央にある何かを避けて歩いているように読めます。数か月後、別の閉じた場で似た事案が起きたとき、担当者はこの報告から数字は見つけ、やり方は見つけられませんでした。'),
    [fx('closedSettingProtocol', 1)]),
    'e.story': ending('e.story', 'grim', T('順的那個版本', 'The Version That Ran Smoothly', '滑らかな筋書き'), T(
      '最後定稿的版本仍然是那個順的版本：感染來自境外停靠，返國後擴散，接觸者已追蹤完畢。時間線上那個不合的日期被歸為記憶誤差。\n\n報告沒有引起爭議，也沒有改變任何事。隔年，另一個不能離開的集體場域出現群聚時，承辦的人以為那是第一次。',
      'The final version is the smooth one: infection abroad at the port call, spread after the return, contacts traced and closed. The date that did not fit was put down to faulty recollection.\n\nThe report caused no argument and changed nothing. The following year, when a cluster appeared in another collective setting that could not be left, the people handling it believed it was the first time.',
      '最終稿は滑らかな筋書きのままでした。感染は国外の寄港地で起き、帰国後に広がり、接触者の追跡は完了した、と。時系列に合わない日付は記憶違いとして処理されました。\n\n報告は議論を呼ばず、何も変えませんでした。翌年、離れることのできない別の集団の場で集団感染が起きたとき、担当者たちはそれを初めての出来事だと思っていました。'),
    [fx('closedSettingProtocol', -2), fx('publicTrust', -1)]),
  },
  exhibits: {
    'x.timeline': timeline(T('事件經過（公開資料整理）', 'The course of events, from public sources', '事案の経過（公開資料による整理）'), [
      [T('3 月上旬', 'Early March', '三月上旬'), T('艦隊出航執行遠航訓練任務', 'The flotilla sails on a long-range training mission', '艦隊が遠洋訓練任務のため出航')],
      [T('3 月中旬', 'Mid-March', '三月中旬'), T('在友邦停靠數日，官兵有上岸活動', 'A port call of several days at a friendly country, with crew ashore', '友好国に数日寄港し、乗員が上陸')],
      [T('4 月上旬至中旬', 'Early to mid-April', '四月上旬〜中旬'), T('艦隊返抵國內；各艦返港與人員下船日期在不同報導間有出入', 'The flotilla returns; reports differ on the dates of docking and disembarkation', '艦隊が帰国。各艦の帰港日と下船日は報道により差がある')],
      [T('4 月 18 日', '18 April', '四月十八日'), T('三名實習生確診，啟動全面疫調與採檢', 'Three cadets are confirmed; full investigation and testing begin', '実習生三人が確定し、全面的な調査と検査を開始')],
      [T('4 月下旬', 'Late April', '四月下旬'), T('確診數持續增加，公布官兵下船後的足跡地點', 'The count rises; the places visited after disembarkation are published', '確定者が増え、下船後の立ち寄り先が公表される')],
      [T('調查結果公布', 'When the findings were released', '調査結果の公表'), T('全艦血清抗體調查完成，推估艦上發生數波人傳人', 'The whole-ship antibody survey is completed; several waves of transmission aboard are inferred', '全艦の血清抗体調査が完了し、艦内で数波の伝播があったと推定')],
    ]),
    'x.onsets': epi(T('有症狀者的發病日分布（示意重建）', 'Onset dates among symptomatic cases (illustrative reconstruction)', '有症状者の発病日の分布（模式的な再構成）'), 'week', '2020-03-09', [
      1, 0, 2, 3, 6, 7, 4, 2,
    ], [[0, T('最早的發病日，早於停靠', 'The earliest onset, before the port call', '最も早い発病日。寄港より前')], [2, T('停靠期間', 'The port call', '寄港期間')], [5, T('返港、全面採檢', 'Return and mass testing', '帰港と全面検査')]]),
    'x.counts': table(T('調查所得的數字（公開資料；不同時點報導不一）', 'Figures from the investigation (public sources; reports differ by date)', '調査で得られた数字（公開資料。時点により報道が異なる）'),
      [T('項目', 'Item', '項目'), T('數值', 'Figure', '値'), T('說明', 'Note', '注')], [
        [T('艦隊人員', 'People in the flotilla', '艦隊の人員'), T('約 700–750', 'About 700 to 750', '約700〜750'), T('三艘船合計；不同報導引用 711、744 等數字', 'Three ships together; reports cite figures such as 711 and 744', '三隻の合計。報道では711、744などの数字が引用されている')],
        [T('確定病例', 'Confirmed cases', '確定例'), '36', T('最終累計；事件期間逐日增加', 'The final total; it rose daily during the event', '最終の累計。事案中は日々増加した')],
        [T('血清抗體陽性之極可能病例', 'Seropositive probable cases', '血清抗体陽性の可能性が高い例'), '8', T('全艦抗體調查所得', 'From the whole-ship antibody survey', '全艦の抗体調査による')],
        [T('有症狀者', 'Symptomatic', '有症状者'), '25', T('發病日自 3 月 10 日至 4 月 22 日', 'Onsets from 10 March to 22 April', '発病日は三月十日から四月二十二日まで')],
        [T('無症狀者', 'Without symptoms', '無症状者'), T('確診 11 人，另有極可能病例 3 人', '11 confirmed and 3 probable', '確定11人、可能性が高い例3人'), T('若無抗體調查，這群人多半不會被看見', 'Without the antibody survey most of these would never have been seen', '抗体調査がなければ、この人々の多くは見えなかった')],
      ], T('數字引自媒體與指揮中心公布內容，口徑與時點不一，供對照用，不宜逐項相加。', 'Figures are taken from media and command centre announcements with differing bases and dates; they are for comparison and should not simply be added together.', '数字は報道と指揮センターの公表によるもので、基準と時点が異なります。対照のためのもので、単純に足し合わせるべきではありません。')),
    'x.ship': doc(T('為什麼封閉場域的調查不一樣', 'Why an investigation in a closed setting is different', 'なぜ閉じた場の調査は違うのか'), T(
      '封閉場域（軍艦、漁船、宿舍、矯正機關、長照機構）共同的三個特徵：\n\n一、人員固定，分母完整。這使得感染率、無症狀比例與傳播波次都可以估計——在社區裡做不到。\n\n二、無法離開。隔離與分流只能在內部完成，因此「分艙」是唯一的工具，而它需要空間，空間往往不存在。\n\n三、任務優先於健康。這不是個人的怠惰，而是組織的設計：當任務不能停，有症狀的人就會傾向繼續工作。所有防疫規定若沒有處理這一點，都會在最需要的時候失效。',
      'Closed settings — warships, fishing vessels, dormitories, places of detention, long-term care homes — share three features.\n\nFirst, a fixed population and therefore a complete denominator. Attack rates, the share without symptoms and the number of waves can all be estimated, which is impossible in the community.\n\nSecond, there is no leaving. Separation can only be done inside, so zoning is the only tool, and zoning needs space, which is usually not there.\n\nThird, the mission comes before health. This is not individual laziness but organisational design: when the work cannot stop, a person with symptoms tends to carry on. Any set of control rules that does not address this will fail exactly when it is needed.',
      '閉じた場（軍艦、漁船、寮、矯正施設、長期ケア施設）に共通する特徴が三つあります。\n\n第一に、人員が固定され、分母が完全であること。感染率、無症状の割合、伝播の波数を推定できます。地域では不可能なことです。\n\n第二に、離れられないこと。分離は内部でしか行えず、区画分けが唯一の手段となりますが、それには空間が要り、その空間はたいてい存在しません。\n\n第三に、任務が健康に優先すること。これは個人の怠慢ではなく組織の設計です。仕事を止められないとき、症状のある人は働き続けようとします。この点を扱わない防疫規定は、最も必要なときに働きません。')),
  },
  debrief: {
    history: T(
      '2020 年 4 月，台灣海軍敦睦任務艦隊返國後發生新冠肺炎群聚。艦隊於 3 月出航，3 月中旬停靠帛琉數日，4 月上旬至中旬陸續返國（各艦返港與人員下船日期在不同報導間有出入）；4 月 18 日公布三名實習生確診，隨後確診人數持續增加，最終累計 36 例確定病例，另有 8 名血清抗體陽性之極可能病例。全艦官兵接受血液抗體調查，專家研判艦上共發生數波人傳人；最早的確定病例發病日早於艦隊抵達帛琉，推判為在國內感染後於艦上發病。調查認為住宿艙間非主要傳播地點，較可能與活動空間狹小、人員密切接觸有關；侵襲率未更高，推測與全艦戴口罩、分批用餐、加強消毒與每日量測體溫有關。病毒序列與東南亞株別較相似。國防主管機關事後公開表示，艦上若干衛生作業未落實。事件期間曾公布官兵下船後的足跡地點，供曾在同時同地者自我健康監測。',
      'In April 2020 a COVID-19 cluster followed the return of a Taiwanese naval goodwill flotilla. The ships sailed in March, called at Palau for several days in mid-March, and returned in early to mid-April; reports differ on the dates of docking and disembarkation. Three cadets were announced as confirmed on 18 April, the count rose, and the final total was 36 confirmed cases, with 8 further seropositive probable cases. The whole ship\'s company underwent antibody testing, and the experts concluded that several waves of person-to-person transmission had occurred aboard. The earliest confirmed case fell ill before the flotilla reached Palau, so infection was judged to have occurred at home before sailing. Sleeping quarters were not thought to be the main place of transmission; cramped working space and close contact were more likely. The attack rate was not higher, which was attributed to masking throughout the ship, meals in shifts, intensified disinfection and daily temperature checks. The viral sequences resembled strains from Southeast Asia. The defence authorities afterwards stated publicly that several health procedures aboard had not been carried out. During the event the places visited by the crew after disembarkation were published so that anyone who had been there at the same time could watch for symptoms.',
      '2020年4月、台湾海軍の親善任務艦隊の帰国後に新型コロナウイルスの集団感染が起きました。艦隊は三月に出航し、三月中旬にパラオへ数日寄港、四月上旬から中旬にかけて帰国しています（各艦の帰港日と下船日は報道により差があります）。4月18日に実習生三人の確定が公表され、その後確定者は増え続け、最終的に36例、さらに血清抗体陽性の可能性が高い例が8例ありました。全乗員が血液抗体の調査を受け、専門家は艦内で数波のヒト・ヒト感染が起きたと判断しています。最も早い確定例の発病日はパラオ到着より前で、出航前に国内で感染し艦内で発病したと判断されました。居住区画は主たる伝播の場ではなく、活動空間の狭さと密接な接触によるものと考えられています。侵襲率がより高くならなかったのは、全艦でのマスク着用、分散しての食事、消毒の強化、毎日の検温によると推測されています。ウイルスの配列は東南アジアの株に近いものでした。国防当局は事後、艦内の衛生上の手順のいくつかが実行されていなかったと公表しました。事案中、乗員の下船後の立ち寄り先が公表され、同じ時刻に同じ場所にいた人が健康監視を行えるようにされました。'),
    lessons: [
      T('不符合假設的那一筆資料，先查證，再決定是推翻資料還是推翻假設。多數時候該被推翻的是假設。', 'The data point that does not fit should be verified first; then decide whether to discard the point or the hypothesis. Most of the time it is the hypothesis.', '仮説に合わない一点は、まず裏づけを取り、その上で資料を捨てるか仮説を捨てるかを決めます。多くの場合、捨てられるべきは仮説です。'),
      T('把感染源放在境外，在政治上永遠比較輕鬆，所以更需要證據來支持或否定它。', 'Placing the source abroad is always politically easier, which is why it needs evidence to support or to refute it.', '感染源を国外に置くことは政治的に常に楽であり、だからこそ、それを支えるか否定するかの証拠が要ります。'),
      T('封閉場域有完整的分母，是研究傳播最寶貴的場合；同時也是最難落實隔離的場合。', 'A closed setting offers a complete denominator and is the most valuable place to study transmission; it is also the hardest place to carry out isolation.', '閉じた場は分母が完全であり、伝播を調べるうえで最も貴重です。同時に、隔離を実行するのが最も難しい場でもあります。'),
      T('任務不能停的地方，必須事先寫好「有症狀的人如何退出」。否則所有規定都只是紙。', 'Where the mission cannot stop, it must be written in advance how a person with symptoms withdraws. Otherwise every rule is only paper.', '任務を止められない場では、症状のある人がどう抜けるかを事前に定めておく必要があります。さもなければ規定はただの紙です。'),
    ],
    sources: [
      '中央流行疫情指揮中心：敦睦任務艦隊群聚事件調查結果說明（2020 年）',
      '國防主管機關：敦睦任務艦隊疫情檢討說明（2020 年）',
      '國內媒體對敦睦艦隊群聚事件的連續報導（2020 年 4 月至 6 月）',
    ],
    dramatized: T(
      '玩家角色、專家小組的會議場景與所有對話為創作。涉及責任的部分以機關通稱表示，不指名個人或單位主管。發病日曲線為示意重建，非官方統計；艦隊人數、返港與下船日期在不同報導間有出入，遊戲中以區間與「說法不一」處理。「只留一句建議」的收束方式為設計，真實的檢討報告包含多項建議。',
      'The player, the panel meetings and all dialogue are invented. Where responsibility is involved, institutions are named generically and no individual or commander is identified. The onset curve is an illustrative reconstruction, not official data; the size of the flotilla and the dates of docking and disembarkation differ between reports, and the game gives ranges and says so. The device of keeping only one recommendation is a design choice; the real review contained many.',
      'プレイヤー、専門家小組の会議の場面、すべての会話は創作です。責任に関わる部分は機関の総称で示し、個人や指揮官を特定していません。発病日の曲線は模式的な再構成であり、公式統計ではありません。艦隊の人数、帰港日、下船日は報道により差があり、本作では幅と「記述が一致しない」旨で扱っています。提言を一つだけ残すという締め方は演出で、実際の検討報告には多くの提言が含まれています。'),
  },
};
