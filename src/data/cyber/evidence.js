// EVIDENCE CATALOGUE of 「幽靈疫情」. Shape follows the mystery pack; one field is new: `prov` (provenance).
//  * SURFACE items (ev.s.*) exist in EVERY truth variant: the world looks the same whatever is real. In some variants
//    an item is a true clue; in the others it is a red herring and `debunk` is what verification eventually shows.
//  * SHARED items (ev.z.* zero-pathogen worlds, ev.r.* real-pathogen worlds, ev.i.* intrusions, ev.k.* profit crews,
//    ev.q.* fabricated records) exist only in the variants listed, always as true clues.
//  * VARIANT items (ev.<variant>.*) exist only in that variant. All are true clues.
// supports: apparent weight toward Board options at face value, -3..+3. NOT the truth: herrings carry weight too.
// grade: Admiralty code (source reliability A..E + information credibility 1..5).
// prov:  how it reached the commander: 'hand' | 'voice' | 'system' | 'open'  (BOARD_RULES.provenance). An item that came
//        'by system' is only as good as that system's integrity: the HUD dims it while the system is not assessed trusted.
// via:   the system it travelled through, when prov is 'system' (integrity.js ids).
// src:   'chapter:<caseId>' · 'event:<eventId>' · 'lever:<leverId>' · 'cert' · 'platform' · 'informant:<castId>' · 'media'
import { T, VARIANT_IDS } from './helpers.js';

const roles = (clueIn) => Object.fromEntries(VARIANT_IDS.map((v) => [v, clueIn.includes(v) ? 'clue' : 'herring']));
const S = (n, act, src, grade, prov, supports, clueIn, title, text, debunk, via) => ({ id: `ev.s.${n}`, surface: true, act, src, grade, prov, ...(via ? { via } : {}), supports, roles: roles(clueIn), title, text, debunk });
const E = (grp, n, vs, act, src, grade, prov, supports, title, text, via) => ({ id: `ev.${grp}.${n}`, surface: false, act, src, grade, prov, ...(via ? { via } : {}), supports, roles: Object.fromEntries([...vs].map((v) => [v, 'clue'])), title, text });

const CH = (n) => `chapter:cf.ph-0${n}`;
const C1 = `${CH(1)}-four-twelve`, C2 = `${CH(2)}-no-memory`, C3 = `${CH(3)}-twelve-doors`, C4 = `${CH(4)}-paper-night`,
  C5 = `${CH(5)}-chain-of-custody`, C6 = `${CH(6)}-chorus`, C7 = `${CH(7)}-two-oclock`;

export const EVIDENCE = [
  // ------------------------------------------------------------------ surface items (same in every world) --------
  S('01', 1, C2, 'B2', 'system', { pathogen: { none: 2 } }, 'abefgh',
    T('「病例」跟著貼文走', '"Cases" follow the posts', '「症例」は投稿に従う'),
    T('通報的「發病日」與貼文量的相關係數零點九一，延遲零天。真實疫情的病例反映的是數日前的感染；這條線沒有延遲。', 'Reported "onset dates" correlate with posting volume at 0.91 with zero lag. Cases in a real outbreak reflect infections days earlier; this line has no lag.', '届出の「発症日」と投稿量の相関係数は0.91、ラグは0日。本物の流行では、症例は数日前の感染を反映する。この線にはラグがない。'),
    T('整體而言仍然成立。但它是對兩千多筆紀錄的平均；一小群不跟著貼文走的病例，在平均裡是看不見的。', 'It holds for the aggregate. But it is an average over two thousand records, and a handful of cases that do not follow the posts cannot be seen in an average.', '全体としては今も成り立つ。だがこれは2000件余りの平均であり、投稿に従わない少数の症例は、平均の中では見えない。'), 'nndss'),
  S('02', 1, 'informant:chang', 'B3', 'voice', { pathogen: { natural: 2, suppressed: 1, ordinary: 1 } }, 'cd',
    T('老醫師的三個肺', 'The old doctor\'s three chests', '老医師の三つの肺'),
    T('一位開業四十年的定點醫師打電話到衛生局：這星期看了三個不尋常的肺炎，「那個不是感冒」。四十年來他打過四次。', 'A sentinel doctor forty years in practice rings the health bureau: three unusual pneumonias this week, "and that is no common cold". He has rung four times in forty years.', '開業40年の定点医が保健局に電話してきた。今週、普通でない肺炎を3例診た、「あれは風邪じゃない」と。彼が電話をかけてきたのは、40年で4度目だ。'),
    T('三人皆為B型流感，快篩與核酸檢驗一致，彼此無關聯。他是對的：不是感冒。只是也不是別的。', 'All three are influenza B on rapid and nucleic-acid tests, with no link between them. He was right: it was no common cold. Nor was it anything else.', '3人ともB型インフルエンザ。迅速検査と核酸検査は一致し、互いに関連はない。彼は正しかった。風邪ではなかった。ただ、それ以外の何かでもなかった。')),
  S('03', 1, 'platform', 'B2', 'voice', { steer: { state: 2, criminal: 1 } }, 'abcdgh',
    T('四個平臺，同一分鐘', 'Four platforms, the same minute', '4つのプラットフォーム、同じ分'),
    T('平臺聯絡窗口確認：約一千四百個帳號在四個平臺上同一分鐘發布同一批內容，二十四小時無休。', 'The platform liaison confirms: some fourteen hundred accounts post the same material in the same minute on four platforms, round the clock.', 'プラットフォームの連絡窓口が確認した。約1400のアカウントが、4つのプラットフォームで同じ分に同じ内容を、24時間休みなく投稿している。'),
    T('同分鐘發文來自一套市售的排程工具，任何人都買得到。同步是工具的特徵，不是指揮的證據。', 'The same-minute posting comes from an off-the-shelf scheduling tool anyone can buy. Synchrony is a property of the tool, not proof of a commander.', '同じ分の投稿は、誰でも買える市販の予約投稿ツールによるものだった。同期はツールの特性であり、指揮の証拠ではない。')),
  S('04', 0, C1, 'A2', 'hand', { data: { 'web-only': 2 }, steer: { state: 1 } }, 'abcdgh',
    T('那是真的網址', 'It is the real address', 'それは本物のURLだった'),
    T('假警報不在相似網域上。它在機關自己的網站上，憑證有效，版型正確。值班官以電話確認：不是我們發的。', 'The false alert is not on a lookalike domain. It is on the authority\'s own site, with a valid certificate and the correct layout. The duty officer confirms by telephone: we did not issue it.', '偽警報は類似ドメインにあるのではない。当局自身のサイトにあり、証明書は有効で、体裁も正しい。当直官は電話で確認した。我々が出したものではない、と。'),
    T('頁面確實在自家網站上，但那是因為它本來就是自家的東西，或是由有權限的人放上去的。沒有人從外面進來。', 'The page was indeed on the authority\'s own site, because it was the authority\'s own material, or was put there by someone entitled to. Nobody came in from outside.', 'ページは確かに自サイト上にあった。それはもともと当局自身のものだったか、権限を持つ者が置いたからだ。外から入った者はいない。'), 'web'),
  S('05', 1, 'event:cev.cure-shops', 'C2', 'open', { aim: { money: 2 }, steer: { criminal: 2 } }, 'b',
    T('每一串貼文都通往賣場', 'Every thread leads to a shop', 'どのスレッドも販売サイトへ続く'),
    T('聲量最高的貼文串裡，有相當比例附上「預防套組」的購買連結。有人在賺錢。', 'A sizeable share of the loudest threads carry a link to buy a "prevention kit". Somebody is making money.', '最も声量の大きいスレッドのかなりの割合に、「予防キット」の購入リンクが付いている。誰かが儲けている。'),
    T('賣場分屬數十個互不相干的賣家，是聞風而來的投機者。他們跟著恐慌走，不是恐慌跟著他們走。', 'The shops belong to dozens of unrelated sellers: opportunists who came running. They follow the panic; the panic does not follow them.', '販売サイトは互いに無関係な数十の売り手のものだった。騒ぎを聞きつけて集まった便乗者だ。彼らがパニックに付いて来たのであって、パニックが彼らに付いて行ったのではない。')),
  S('06', 2, C4, 'B2', 'voice', { aim: { cover: 2 }, data: { multi: 2 }, steer: { criminal: 1 } }, 'h',
    T('聲量最高的那一晚，醫院黑了', 'The night the noise peaked, the hospitals went dark', '声量が頂点に達した夜、病院が暗転した'),
    T('數家醫院的資訊系統在同一晚停擺，正是貼文量的高峰。時間點太準。', 'Several hospitals\' information systems went down on the same night, at the very peak of posting. The timing is too exact.', '複数の病院の情報システムが同じ夜に停止した。投稿量がまさに頂点に達した時だ。タイミングが合いすぎている。'),
    T('各院的事後報告：都是在收到廠商通知後自行預防性關機，沒有任何一家發現遭加密或外傳。時間相近，是因為通知是同一封。', 'Each hospital\'s review says the same: a precautionary shutdown of its own after the vendor\'s notice; none found encryption or extraction. The times agree because the notice was one and the same.', '各病院の事後報告は一致している。業者の通知を受けた自主的な予防停止であり、暗号化や持ち出しを確認した病院はない。時刻が近いのは、通知が同一のものだったからだ。')),
  S('07', 2, C5, 'D3', 'system', { pathogen: { natural: 2, engineered: 1 }, data: { lab: 1 } }, '',
    T('民間檢驗所的「HV-33陽性」', '"HV-33 positive" from a private laboratory', '民間検査所の「HV-33陽性」'),
    T('一家民間檢驗所對外表示驗出六例「HV-33陽性」，使用的是境外購入的試劑。', 'A private laboratory says publicly that it has six "HV-33 positives", using a kit bought from abroad.', 'ある民間検査所が、海外から購入したキットで「HV-33陽性」を6例検出したと公表した。'),
    T('試劑未經確效，說明書上的標的序列是常見鼻病毒的片段。六支檢體送昆陽重驗：四支鼻病毒，兩支陰性。', 'The kit was never validated and its stated target is a fragment of a common rhinovirus. Retested at the reference laboratory, the six specimens gave four rhinoviruses and two negatives.', 'キットは妥当性確認を経ておらず、添付文書の標的配列はありふれたライノウイルスの断片だった。基準検査室での再検査の結果は、ライノウイルス4検体、陰性2検体。'), 'lis'),
  S('08', 2, 'informant:kestrel', 'E3', 'open', { aim: { cover: 2 } }, 'h',
    T('「紅隼」的第一則訊息', 'The first message from "KESTREL"', '「ケストレル」からの最初の連絡'),
    T('「你一直在問是真是假。你應該問：誰需要你花時間問這個問題。」', '"You keep asking whether it is real or false. Ask who needs you to spend your time on that question."', '「あなたは本物か偽物かを問い続けている。問うべきは、あなたがその問いに時間を使うことを、誰が必要としているかだ」'),
    T('話說得漂亮，但沒有任何可以查核的內容。事後看來，寫的人當時也不知道答案，或者另有所圖。', 'Well put, and without one checkable fact in it. In hindsight the writer either did not know the answer or wanted something else.', '見事な言い回しだが、検証できる事実は一つも含まれていない。後から見れば、書き手も答えを知らなかったか、別の思惑があったかだ。')),
  S('09', 1, 'cert', 'B2', 'voice', { steer: { insider: 2, nobody: 1 }, data: { clean: 2 } }, 'ef',
    T('「未發現入侵痕跡」', '"No trace of intrusion found"', '「侵入の痕跡は認められず」'),
    T('資安應變小組第一份報告：官方網站的內容管理系統未發現外部入侵痕跡。信心：低。', 'First report of the cyber response cell: no trace of external intrusion in the website\'s content system. Confidence: low.', 'サイバー対応班の第一報。公式サイトのコンテンツ管理システムに、外部からの侵入の痕跡は認められない。確度：低。'),
    T('第三份報告推翻了第一份：維護廠商端找到異常存取紀錄。「沒找到」在頭四十八小時，只代表還沒找到。', 'The third report overturned the first: anomalous access was found on the maintenance contractor\'s side. In the first forty-eight hours "not found" means only "not yet found".', '第三報が第一報を覆した。保守業者側で異常なアクセス記録が見つかったのだ。最初の48時間における「見つからない」は、「まだ見つかっていない」という意味でしかない。')),
  S('10', 2, C6, 'B2', 'open', { aim: { none: 1, conceal: 1 }, steer: { nobody: 1, crowd: 1 } }, 'df',
    T('說法愈來愈荒謬', 'The claims grow more absurd', '主張は荒唐無稽さを増す'),
    T('「白霧」之後是「眼球變白」，然後是「透過手機螢幕傳染」。熱門貼文一則比一則離譜。', 'After the "white fog" came "eyes turning white", then "it spreads through telephone screens". Each top post is wilder than the last.', '「白い霧」の次は「眼球が白くなる」、その次は「スマホの画面を通じて感染する」。人気の投稿は、回を追うごとに荒唐無稽になる。'),
    T('這是所有網路謠言的自然演化：誇張的版本傳得快。它不代表背後有人，也不代表背後沒人。', 'This is how every online rumour evolves: the exaggerated version travels faster. It tells you neither that somebody is behind it nor that nobody is.', 'これはあらゆるネット上の噂の自然な進化だ。誇張された版ほど速く広がる。背後に誰かがいることも、誰もいないことも、これは示さない。')),
  S('11', 2, 'informant:ko', 'C3', 'voice', { aim: { money: 2 }, steer: { criminal: 1 } }, 'b',
    T('警報之前，市場先動了', 'The market moved before the alert', '警報より先に、市場が動いた'),
    T('記者查到：幾家防疫概念股的交易量，在假警報出現的前一個交易日就放大了。', 'A reporter finds that trading in several "epidemic" stocks swelled one session before the false alert appeared.', '記者が突き止めた。感染症関連の数銘柄の出来高が、偽警報の出る1営業日前に膨らんでいた。'),
    T('前一日正好是其中兩家公司的法說會，另一家宣布接獲國外訂單。金融監理機關查核後未發現異常部位。', 'The day before happened to be two of the firms\' earnings calls, and a third announced an export order. The regulator found no abnormal positions.', '前日はちょうど、うち2社の決算説明会の日で、もう1社は海外からの受注を発表していた。金融監督当局の調査でも、異常なポジションは見つからなかった。')),
  S('12', 1, 'informant:pai', 'B3', 'voice', { steer: { insider: 2 }, data: { clean: 1 } }, 'ef',
    T('假警報寫得太像我們', 'The false alert sounds too much like us', '偽警報は、あまりに我々らしい'),
    T('發言人室主任注意到：假警報的句法、分段、甚至慣用的贅詞，都跟本機關的新聞稿一模一樣。', 'The head of the spokesperson\'s office notices that the false alert\'s syntax, paragraphing and even its habitual padding match the agency\'s own releases exactly.', '報道官室長が気づいた。偽警報の構文、段落の切り方、口癖のような冗語までが、当局自身の報道発表と寸分違わない。'),
    T('機關過去十年的新聞稿全部公開在網站上。要學會這種文體，不需要在裡面工作。', 'Ten years of the agency\'s releases are public on its website. One need not work inside to learn the style.', '当局の過去10年分の報道発表は、すべてサイトで公開されている。この文体を身につけるのに、内部で働く必要はない。')),
  S('13', 2, C6, 'B3', 'open', { aim: { erode: 2 }, steer: { state: 1 } }, 'g',
    T('「政府為什麼不敢確認？」', '"Why does the government not dare to confirm?"', '「政府はなぜ認めようとしないのか」'),
    T('帳號群最常出現的句子不是描述疾病，而是質問：為什麼還不確認？在隱瞞什麼？', 'The cluster\'s most frequent line is not a description of the disease but a demand: why no confirmation yet? What is being hidden?', 'アカウント群で最も頻出する文は、病気の描写ではなく詰問だ。なぜまだ確認しないのか。何を隠しているのか。'),
    T('「政府在隱瞞」是任何疫情謠言的標準配備，與內容真假無關。光憑這句話，看不出背後要的是什麼。', '"The government is hiding it" is standard equipment for any outbreak rumour, true or false. The line alone does not show what is wanted.', '「政府は隠している」は、真偽を問わずあらゆる流行の噂の標準装備だ。この一文だけでは、背後の狙いは見えない。')),
  S('14', 1, 'lever:lv.sentinel', 'B2', 'system', { pathogen: { natural: 1, suppressed: 2, ordinary: 1 } }, 'd',
    T('急診的發燒咳嗽就診數上升', 'Fever-and-cough visits to emergency departments are up', '救急外来の発熱・咳の受診が増えている'),
    T('急診症候群監測顯示，類流感就診比例兩週內上升四成。', 'Emergency syndromic surveillance shows influenza-like visits up forty per cent in two weeks.', '救急の症候群サーベイランスによると、インフルエンザ様疾患の受診割合が2週間で4割上昇している。'),
    T('上升的是檢傷四、五級的輕症，集中在貼文高峰後數小時，住院比例反而下降。這是擔心，不是疾病。', 'The rise is in triage levels four and five, bunched in the hours after posting peaks, and the admission rate has fallen. This is worry, not illness.', '増えたのはトリアージ4・5級の軽症で、投稿のピークの数時間後に集中している。入院率はむしろ低下した。これは不安であって、病気ではない。'), 'syndromic'),

  // ------------------------------------------------------------------ shared: zero-pathogen worlds ---------------
  E('z', '01', 'abefgh', 2, C3, 'A1', 'hand', { pathogen: { none: 3 } },
    T('門後面沒有病人', 'There is no patient behind the door', '扉の向こうに患者はいない'),
    T('區管中心與衛生局逐一實地查訪被通報的個案：全部找到，全部活著，沒有一人符合任何病例定義。', 'Regional-centre and health-bureau staff visited every notified case in person: all found, all alive, none meeting any case definition.', '区管制センターと保健局の職員が、届け出られた症例を一件ずつ訪ねた。全員が見つかり、全員が生きており、症例定義に合致する者は一人もいなかった。')),
  E('z', '02', 'abefgh', 2, 'lever:lv.phone-tree', 'A2', 'voice', { pathogen: { none: 2, natural: -1 } },
    T('兩百一十二名同住者，零續發', 'Two hundred and twelve household contacts, no secondaries', '同居者212人、二次感染ゼロ'),
    T('衛生局以電話追蹤所有通報個案的同住者十四天：無人發病。', 'Health bureaus followed every notified case\'s household by telephone for fourteen days: nobody fell ill.', '保健局が届出症例の同居者全員を電話で14日間追跡した。発症者はいない。')),
  E('z', '03', 'abefgh', 1, C2, 'B2', 'system', { pathogen: { none: 2 }, steer: { crowd: 1 } },
    T('症狀欄照抄貼文', 'The symptom field copies the posts', '症状欄は投稿の引き写し'),
    T('通報單的症狀描述使用「視野起白霧」等字眼，與流傳貼文逐字相同；臨床上沒有這種主訴的既有術語。', 'Notification forms describe "a white fog over the vision" in the posts\' exact words; no established clinical term corresponds to it.', '届出票の症状記載は「視界に白い霧」など、流布する投稿と一字一句同じだ。臨床には、この訴えに当たる既存の用語がない。'), 'nndss'),

  // ------------------------------------------------------------------ shared: real-pathogen worlds ---------------
  E('r', '01', 'cd', 2, C3, 'A2', 'hand', { pathogen: { natural: 2, suppressed: 2, none: -2 } },
    T('同一個屋簷下，相隔四天', 'Under one roof, four days apart', '一つ屋根の下、4日の間隔'),
    T('實地查訪發現：兩名同住家人先後發病，間隔四天，後者從未看過那些貼文。', 'A field visit finds two members of one household ill four days apart; the second had never seen the posts.', '現地訪問で判明した。同居の家族2人が4日の間隔で相次いで発症し、後に発症した方は例の投稿を一度も見ていなかった。')),
  E('r', '02', 'cd', 2, 'lever:lv.records', 'B2', 'system', { pathogen: { natural: 2, suppressed: 2 }, data: { deleted: 1 } },
    T('健保申報裡的另一條線', 'Another line in the insurance claims', '保険請求の中の、もう一本の線'),
    T('某一地區的抗病毒藥處方與胸部影像申報量連續上升，與貼文量無關，也不出現在其他地區。', 'In one area antiviral prescriptions and chest-imaging claims rise steadily, unrelated to posting volume and absent elsewhere.', 'ある地域で、抗ウイルス薬の処方と胸部画像検査の請求が連続して増えている。投稿量とは無関係で、他の地域には見られない。'), 'claims'),

  // ------------------------------------------------------------------ shared: intrusions, crews, fabrications ----
  E('i', '01', 'abcdgh', 2, 'cert', 'B2', 'voice', { steer: { state: 1, criminal: 1, insider: -1, nobody: -2 }, data: { clean: -2 } },
    T('資安第三報：確有外部存取', 'Third cyber report: external access is established', 'サイバー第三報：外部からのアクセスを確認'),
    T('「經由維護作業管道之異常存取已確認。受影響範圍：評估中。歸因：無法判定。信心：中等。」', '"Anomalous access by way of the maintenance pathway is established. Extent: under assessment. Attribution: cannot be determined. Confidence: moderate."', '「保守作業経路を介した異常なアクセスを確認。影響範囲：評価中。帰属：判定不能。確度：中程度」')),
  E('i', '02', 'acdg', 3, 'lever:lv.cert', 'C3', 'voice', { steer: { state: 2, criminal: -1 }, aim: { money: -2, chaos: 1 } },
    T('沒有人要錢', 'Nobody has asked for money', '金を求める者がいない'),
    T('資安應變小組：未出現任何勒索訊息或販售跡象；存取準備期評估為數月。「與財務動機不符。信心：低至中。」', 'Cyber response cell: no extortion message and no sign of sale; preparation assessed at several months. "Inconsistent with a financial motive. Confidence: low to moderate."', 'サイバー対応班。恐喝のメッセージも、売買の兆候もない。準備期間は数か月と評価される。「金銭的動機とは整合しない。確度：低〜中」')),
  E('k', '01', 'bh', 3, 'platform', 'B2', 'voice', { steer: { criminal: 2, nobody: -2 }, aim: { chaos: -1 } },
    T('它們自己收工了', 'They packed up by themselves', '彼らは自ら店じまいした'),
    T('平臺聯絡窗口：帳號群在某一天之後幾乎同時停止活動，並非因為下架。「像是工作做完了。」', 'Platform liaison: after a certain day the cluster stopped almost at once, and not because of removals. "As though the job was finished."', 'プラットフォームの連絡窓口。ある日を境にアカウント群はほぼ一斉に活動を止めた。削除によるものではない。「仕事が済んだ、という感じです」')),
  E('q', '01', 'bc', 2, 'lever:lv.records', 'A2', 'hand', { data: { reporting: 3, 'web-only': -2, clean: -2 } },
    T('系統有，紙本沒有', 'In the system, not on paper', 'システムにあり、紙にない'),
    T('衛生局把系統紀錄與院所留存的紙本通報單逐筆核對：有一批紀錄，沒有任何一家院所承認送出過。', 'Health bureaus reconciled system records one by one against the paper forms kept by facilities: for one batch, no facility admits having sent them.', '保健局がシステムの記録を、医療機関に残る紙の届出票と一件ずつ突き合わせた。ある一群の記録について、送信を認める医療機関は一つもない。')),

  // ------------------------------------------------------------------ A · HOLLOW -------------------------------
  E('a', '01', 'a', 3, 'lever:lv.records', 'A2', 'hand', { data: { 'web-only': 3, reporting: -2 } },
    T('紙本與系統完全一致', 'Paper and system agree exactly', '紙とシステムは完全に一致'),
    T('九個縣市衛生局的紙本彙整，與通報系統逐筆相符。系統裡的四十三筆，都是真的醫師出於謹慎送出的。', 'Paper returns from nine county bureaus match the reporting system line for line. All forty-three entries were sent by real doctors out of caution.', '9県市の保健局による紙の集計は、届出システムと一件ずつ一致した。システム上の43件は、いずれも実在の医師が念のために送ったものだ。')),
  E('a', '02', 'a', 3, C6, 'B2', 'open', { aim: { chaos: 2, money: -2 } },
    T('沒有賣場，沒有勒索，只有對立', 'No shop, no ransom, only division', '販売サイトも身代金もない。あるのは対立だけ'),
    T('帳號群的內容分成兩套，分別餵給立場相反的兩群人；兩套都通往同一個結論：不要相信任何官方說法。', 'The cluster runs two sets of content, each fed to an opposed audience; both arrive at the same conclusion: believe nothing official.', 'アカウント群の内容は二系統に分かれ、立場の正反対な二つの集団にそれぞれ与えられている。どちらも同じ結論に行き着く。公式の言うことは何も信じるな。')),
  E('a', '03', 'a', 4, C7, 'B2', 'voice', { steer: { state: 2 }, pathogen: { none: 1 } },
    T('三個國家，同一個星期', 'Three countries, the same week', '3か国、同じ週'),
    T('國際值班官以電話告知：另有兩國的衛生機關網站在同一週出現同一則假警報，手法一致。', 'The international duty officer says by telephone that two other countries\' health-agency sites carried the same false alert in the same week, in the same manner.', '国際当直官が電話で伝えてきた。同じ週に、他の2か国の保健当局サイトにも同じ偽警報が同じ手口で掲載された。')),

  // ------------------------------------------------------------------ B · SHORT SELL ---------------------------
  E('b', '01', 'b', 3, C6, 'B2', 'open', { aim: { money: 3 }, steer: { criminal: 2 } },
    T('開盤前四十分鐘', 'Forty minutes before the open', '寄り付きの40分前'),
    T('把貼文高峰對上各地交易所的開盤時間：每一波都早四十分鐘。', 'Set the posting peaks against exchange opening times: each wave runs forty minutes ahead.', '投稿のピークを各取引所の寄り付き時刻に重ねる。どの波も40分先行している。')),
  E('b', '02', 'b', 3, 'lever:lv.regulator', 'A2', 'voice', { aim: { money: 3 }, steer: { criminal: 2, state: -1 } },
    T('金融監理機關回電', 'The financial regulator rings back', '金融監督当局からの折り返し'),
    T('「警報前一日，三檔個股選擇權出現集中買進，來自同一組境外帳戶。我們已凍結交割。」', '"The day before the alert, options on three stocks were bought in concentration from one group of offshore accounts. We have frozen settlement."', '「警報の前日、3銘柄のオプションに、同一グループの海外口座から集中的な買いが入っていました。決済を凍結しました」')),

  // ------------------------------------------------------------------ C · NEEDLE -------------------------------
  E('c', '01', 'c', 2, C3, 'A2', 'hand', { pathogen: { natural: 3 } },
    T('職業欄：電宰', 'Occupation: poultry line', '職業欄：食鳥処理'),
    T('同一鄉鎮的四名個案，紙本通報單的職業欄都手寫著同一家家禽電宰場。這四筆不在帳號群提過的任何地點。', 'Four cases in one township have the same poultry-processing plant handwritten under occupation. None is in any place the account cluster ever mentioned.', '同じ町の4症例は、紙の届出票の職業欄に同じ食鳥処理場が手書きされている。この4件は、アカウント群が言及したどの場所にも当たらない。')),
  E('c', '02', 'c', 3, C5, 'A1', 'hand', { pathogen: { natural: 3, none: -3 }, data: { lab: -1 } },
    T('保冰桶裡的陽性', 'A positive in the cool box', '保冷箱の中の陽性'),
    T('專人護送、紙本簽收的檢體，在昆陽實驗室驗出A型流感H5亞型。結果以電話唸出，核對兩次。', 'Specimens carried by hand and signed for on paper test positive at the reference laboratory for influenza A, subtype H5. The result is read out by telephone and checked twice.', '人の手で運ばれ、紙で受領された検体から、基準検査室でA型インフルエンザH5亜型が検出された。結果は電話で読み上げられ、二度照合された。')),
  E('c', '03', 'c', 2, C2, 'B2', 'system', { pathogen: { natural: 2 } },
    T('不跟著貼文走的十一筆', 'Eleven that do not follow the posts', '投稿に従わない11件'),
    T('把兩千多筆紀錄依鄉鎮拆開：只有一個鄉鎮的發病日與貼文量無關，而且呈現相隔三到四天的兩個小波。', 'Split two thousand records by township: in one alone the onset dates ignore posting volume, and form two small waves three to four days apart.', '2000件余りの記録を町ごとに分ける。発症日が投稿量と無関係で、しかも3〜4日離れた二つの小さな波を成すのは、一つの町だけだ。'), 'nndss'),
  E('c', '04', 'c', 3, 'informant:chung', 'B2', 'voice', { pathogen: { natural: 2 } },
    T('不敢去看病的兩個人', 'Two who were afraid to see a doctor', '受診を恐れていた二人'),
    T('庇護中心主任帶來兩名電宰場移工：發燒五天，不敢就醫，怕被當成「那個病」而丟掉工作。', 'The shelter director brings two migrant workers from the poultry plant: five days of fever, too afraid to seek care in case "that disease" cost them their jobs.', 'シェルター所長が、食鳥処理場で働く移住労働者2人を連れてきた。発熱して5日。「あの病気」と見なされて職を失うのが怖く、受診できずにいた。')),

  // ------------------------------------------------------------------ D · INVERSION ----------------------------
  E('d', '01', 'd', 2, C5, 'A2', 'hand', { data: { deleted: 3, clean: -3 }, pathogen: { suppressed: 2 } },
    T('報告比檢體先到', 'The report arrived before the specimen', '報告が検体より先に着いた'),
    T('紙本監管鏈簽收表顯示：十二支檢體下午四點十分簽收；系統裡的陰性報告，核發時間是下午三點四十八分。', 'The paper chain-of-custody form shows twelve specimens signed for at 16:10. The negative reports in the system were issued at 15:48.', '紙の管理連鎖受領書によれば、12検体の受領は午後4時10分。システム上の陰性報告の発行時刻は、午後3時48分だ。')),
  E('d', '02', 'd', 3, 'lever:lv.ally', 'A1', 'voice', { pathogen: { suppressed: 3, none: -3 }, data: { deleted: 2 } },
    T('國外夥伴實驗室：九支陽性', 'Partner laboratory abroad: nine positive', '海外の提携検査室：9検体陽性'),
    T('同一批十二支檢體的分裝，由境外夥伴實驗室以其自身系統檢驗：九支檢出一種新型冠狀病毒。', 'Aliquots of the same twelve specimens, tested abroad on the partner\'s own systems: nine contain a novel coronavirus.', '同じ12検体の分注を、海外の提携検査室が独自のシステムで検査した。9検体から新型のコロナウイルスが検出された。')),
  E('d', '03', 'd', 2, 'informant:yeh', 'A2', 'hand', { data: { deleted: 2 }, pathogen: { suppressed: 2 } },
    T('衛生局的紙本多了十九例', 'Nineteen more on the health bureau\'s paper', '保健局の紙には、19例多い'),
    T('縣衛生局自行留存的紙本通報影本，比系統多出十九例肺炎。系統裡，這十九例被標為「重複」並合併。', 'The county bureau\'s own paper duplicates hold nineteen pneumonia notifications more than the system. In the system those nineteen are flagged "duplicate" and merged.', '県保健局が独自に保管する紙の届出控えには、システムより19例多い肺炎がある。システム上では、その19例は「重複」と判定され統合されていた。')),
  E('d', '04', 'd', 3, 'lever:lv.cert', 'B2', 'voice', { data: { deleted: 2, lab: -1 }, steer: { state: 1 } },
    T('每晚四十分鐘的空白', 'Forty blank minutes every night', '毎晩40分の空白'),
    T('資安應變小組：檢驗與通報系統的稽核紀錄，每晚同一時段有約四十分鐘沒有任何紀錄。「不是當機。信心：中等。」', 'Cyber response cell: the audit records of the laboratory and reporting systems are empty for about forty minutes at the same hour every night. "It is not an outage. Confidence: moderate."', 'サイバー対応班。検査・届出システムの監査記録に、毎晩同じ時間帯、約40分間、何の記録もない。「障害ではない。確度：中程度」')),

  // ------------------------------------------------------------------ E · INSIDE DOOR --------------------------
  E('e', '01', 'e', 2, 'cert', 'A2', 'voice', { steer: { insider: 3, state: -2 }, data: { 'web-only': 1 } },
    T('兩階段審核都有人按', 'Both approval steps were clicked', '二段階の承認は、どちらも押されていた'),
    T('上稿紀錄：假警報走完整的發布流程，上班時間，一組有效帳號，初審與複審相隔九十秒。', 'Publishing record: the false alert went through the full workflow in office hours, on one valid account, with first and second approval ninety seconds apart.', '公開記録によれば、偽警報は正規の公開手順をすべて通っていた。勤務時間内、有効なアカウント一つ、一次承認と二次承認の間隔は90秒。')),
  E('e', '02', 'e', 3, 'lever:lv.insider-audit', 'A1', 'hand', { steer: { insider: 3 }, aim: { grievance: 2 } },
    T('一組該收回的帳號', 'An account that should have been withdrawn', '回収されるべきだったアカウント'),
    T('權限清查：那組帳號屬於維護廠商的前駐點工程師，合約去年十二月屆滿，停用申請單從未送出。', 'Access review: the account belonged to a former on-site engineer of the maintenance contractor; the contract ended last December and the deactivation form was never filed.', '権限の点検で判明した。そのアカウントは保守業者の元常駐技術者のもの。契約は昨年12月に満了したが、停止申請は一度も提出されていなかった。')),
  E('e', '03', 'e', 3, 'informant:pai', 'B2', 'hand', { aim: { grievance: 3, chaos: -1 } },
    T('四封沒有回覆的信', 'Four unanswered letters', '返事のなかった4通の手紙'),
    T('公文系統裡有四份來自同一人的簽呈，主旨都是「備援發布流程之風險」。四份都是「存查」。', 'The document system holds four memoranda from one person, each titled "Risk in the fallback publishing procedure". All four are marked "filed".', '文書システムに、同一人物からの上申書が4通ある。件名はいずれも「予備公開手順のリスクについて」。4通とも処理区分は「保存」だ。')),
  E('e', '04', 'e', 2, C6, 'B2', 'open', { steer: { insider: 2, state: -1, crowd: 1 } },
    T('最早轉發的三個小帳號', 'The three small accounts that shared it first', '最初に拡散した3つの小さなアカウント'),
    T('擴散鏈的起點不是帳號群，而是三個追蹤者不到兩百人的帳號；它們平常只轉發署內活動照片。', 'The chain of spread starts not with the cluster but with three accounts of under two hundred followers, which ordinarily share only photographs of agency events.', '拡散の起点はアカウント群ではなく、フォロワー200人未満の3つのアカウントだった。普段は署内行事の写真しか共有していない。')),
  E('e', '05', 'e', 4, C7, 'B2', 'voice', { steer: { state: -2, insider: 1 }, aim: { grievance: 1 } },
    T('資安終報：外部途徑排除', 'Final cyber report: external route excluded', 'サイバー最終報：外部経路は否定'),
    T('「未發現任何外部入侵。所有異常操作均以有效憑證自內部網段執行。信心：高。」這是整起事件裡唯一一次出現「高」。', '"No external intrusion found. Every anomalous operation was carried out with valid credentials from the internal network. Confidence: high." It is the only time "high" appears in the whole affair.', '「外部からの侵入は一切認められない。異常な操作はすべて、有効な認証情報を用い内部ネットワークから行われた。確度：高」。この件全体で「高」が現れたのは、これが唯一だ。')),

  // ------------------------------------------------------------------ F · NOBODY'S HAND ------------------------
  E('f', '01', 'f', 2, 'lever:lv.insider-audit', 'A2', 'hand', { data: { clean: 3, 'web-only': -1 }, steer: { nobody: 1, state: -2 } },
    T('頁尾那一行灰色小字', 'The line of grey type in the footer', 'フッターの灰色の一行'),
    T('調出「假警報」的原始頁面：頁尾有一行「EXERCISE EXERCISE EXERCISE」。這是去年桌上演練的範本，一直放在測試區。', 'The original of the "false alert" is retrieved: its footer reads "EXERCISE EXERCISE EXERCISE". It is the template from last year\'s tabletop exercise, left on the staging area ever since.', '「偽警報」の元ページを取り寄せると、フッターに「EXERCISE EXERCISE EXERCISE」とあった。昨年の机上演習のテンプレートで、ずっと検証環境に置かれたままだった。')),
  E('f', '02', 'f', 3, C6, 'B2', 'voice', { steer: { nobody: 3, state: -2, criminal: -1 }, aim: { none: 2 } },
    T('它們互相攻擊', 'They attack one another', '彼らは互いを攻撃している'),
    T('平臺聯絡窗口：帳號群沒有共同的敘事。它們互相反駁、互相檢舉，說法每六小時換一次，留下來的是互動率最高的版本。', 'Platform liaison: the cluster has no common story. The accounts rebut and report each other, the claim changes every six hours, and what survives is whichever version draws most engagement.', 'プラットフォームの連絡窓口。アカウント群に共通の物語はない。互いに反論し、互いを通報し、主張は6時間ごとに変わる。生き残るのは、最も反応を集めた版だ。')),
  E('f', '03', 'f', 2, 'informant:kestrel', 'C2', 'open', { steer: { nobody: 2 }, aim: { none: 3, money: -1 } },
    T('它們本來是賣保健食品的', 'They were built to sell supplements', '彼らは本来、健康食品を売るためのものだった'),
    T('「紅隼」：這批代理人帳號來自一套行銷自動化服務，設定的目標只有一個——讓人停下來看。沒有人叫它們談病毒。', '"KESTREL": these agent accounts come from a marketing-automation service with one configured objective: make people stop and look. Nobody told them to talk about a virus.', '「ケストレル」によれば、このエージェント・アカウント群はあるマーケティング自動化サービスのもので、設定された目標は一つだけ。人の目を止めさせること。ウイルスの話をしろとは、誰も命じていない。')),
  E('f', '04', 'f', 3, 'lever:lv.deny', 'B2', 'system', { steer: { nobody: 2 }, aim: { none: 1, chaos: -1 } },
    T('每一次否認之後', 'After every denial', '否定のたびに'),
    T('把官方聲明的時間標在聲量曲線上：每一次明確否認之後的六小時，聲量都上升，而且新貼文引用的正是否認本身。', 'Mark the official statements on the volume curve: in the six hours after each flat denial the volume rises, and the new posts quote the denial itself.', '公式声明の時刻を声量曲線に書き入れる。明確な否定のたびに、その後6時間で声量が上昇する。しかも新しい投稿が引用しているのは、その否定そのものだ。'), 'ebs'),

  // ------------------------------------------------------------------ G · CRY WOLF -----------------------------
  E('g', '01', 'g', 3, C5, 'A1', 'hand', { data: { lab: 3 }, pathogen: { none: 2, natural: -2 } },
    T('儀器說陰性', 'The instrument says negative', '機器は陰性と言っている'),
    T('調出十四筆「陽性」的儀器原始輸出與紙本工作單：全部是陰性。只有報告層的那一欄不一樣。', 'The raw instrument output and paper worksheets behind the fourteen "positives" are retrieved: every one is negative. Only the field in the reporting layer differs.', '14件の「陽性」の裏にある機器の生データと紙の作業票を取り寄せた。すべて陰性だ。違っているのは、報告層の一つの欄だけである。')),
  E('g', '02', 'g', 2, C5, 'B2', 'system', { data: { lab: 2 }, pathogen: { engineered: 1 } },
    T('一模一樣的Ct值', 'Identical Ct values', '完全に同じCt値'),
    T('十四筆陽性的Ct值到小數第二位完全相同，檢體卻來自五家醫院、三天之內。生物學上不會這樣。', 'The fourteen positives share a Ct value to the second decimal, though the specimens come from five hospitals across three days. Biology does not do that.', '14件の陽性は、Ct値が小数第2位まで完全に一致している。検体は5つの病院から、3日間にわたって来ているのに。生物学的には起こり得ない。'), 'lis'),
  E('g', '03', 'g', 3, 'lever:lv.callback', 'A1', 'voice', { aim: { erode: 2 }, steer: { state: 2 }, pathogen: { none: 1 } },
    T('「我沒有寄過那封信」', '"I never sent that message"', '「そのメールは送っていません」'),
    T('以事先留存的號碼回撥鄰國機關：對方從未發出任何確認信。那封信來自只差一個字母的網域。', 'A call-back to the neighbouring agency on a number held in advance: they never sent any confirmation. The message came from a domain one letter different.', '事前に控えていた番号で隣国の機関に折り返した。先方は確認の連絡など一切出していない。あのメールは、一文字だけ違うドメインから届いていた。')),
  E('g', '04', 'g', 4, C7, 'B2', 'open', { aim: { erode: 3, chaos: -1 } },
    T('它們準備好了第二套貼文', 'A second set of posts was ready', '第二の投稿群が用意されていた'),
    T('平臺聯絡窗口：帳號群的排程佇列裡，有一批尚未發出的內容，主題是「政府承認了，然後發現是假的」。排定時間在官方確認之後。', 'Platform liaison: the cluster\'s scheduling queue held unsent material on the theme "the government admitted it, then it turned out false", timed to follow an official confirmation.', 'プラットフォームの連絡窓口。アカウント群の予約投稿の待ち行列に、未送信の内容があった。主題は「政府が認めた、そして偽物だと分かった」。公式確認の後に出るよう設定されていた。')),

  // ------------------------------------------------------------------ H · SMOKESCREEN --------------------------
  E('h', '01', 'h', 2, C4, 'A1', 'hand', { aim: { cover: 3 }, data: { multi: 3 }, steer: { criminal: 2 } },
    T('勒索信', 'The ransom note', '身代金要求'),
    T('七家醫院的螢幕出現同一則訊息：一個金額、一個期限、一份病歷樣本。訊息裡沒有任何一個字提到疫情。', 'The screens of seven hospitals show the same message: a sum, a deadline, a sample of patient records. Not one word of it mentions the outbreak.', '7病院の画面に同じメッセージが現れた。金額、期限、診療記録のサンプル。流行に触れた言葉は一語もない。')),
  E('h', '02', 'h', 3, 'cert', 'B2', 'voice', { data: { multi: 2 }, aim: { cover: 2 } },
    T('健保資料的查詢量', 'Query volume on the insurance data', '保険データへの照会量'),
    T('資安應變小組：健保申報資料在第三至第四天出現異常大量的讀取。「疑似外傳。信心：中等。」那兩天，所有人都在看疫情儀表板。', 'Cyber response cell: insurance claims data were read in abnormal volume on days three and four. "Suspected extraction. Confidence: moderate." On those two days everyone was watching the outbreak dashboard.', 'サイバー対応班。3日目から4日目にかけ、保険請求データに異常に大量の読み出しがあった。「持ち出しの疑い。確度：中程度」。その2日間、誰もが流行のダッシュボードを見つめていた。')),
  E('h', '03', 'h', 3, C6, 'B2', 'open', { aim: { cover: 2, chaos: -1 }, steer: { criminal: 1 } },
    T('它們在送人潮', 'They are sending the crowd', '彼らは人波を送り込んでいる'),
    T('帳號群點名的「有病例」醫院，恰好是當晚系統停擺的那幾家。人潮被送去最沒有能力處理的地方。', 'The hospitals the cluster names as "having cases" are precisely those whose systems failed that night. The crowd is being sent where it can least be handled.', 'アカウント群が「症例がいる」と名指しする病院は、まさにその夜システムが停止した病院と一致する。人波は、最も対応できない場所へ送られている。')),
];

export const EVIDENCE_BY_ID = Object.fromEntries(EVIDENCE.map((e) => [e.id, e]));
