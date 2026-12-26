// 「未明」 Chapter 6 — 沒有通報的那一頁 / The Page That Was Not Filed (Acts III-IV). TRUTH-PACKAGE VARIANT CHAPTER.
// A biosafety officer hands over a real document. In every truth it is authentic and the cover-up is real.
// Whether it is the CAUSE depends on the hidden truth: f (containment incident), d (lot deviation), e (crate breach);
// in a, b, c, g, h it is a freezer failure: true, concealed, and irrelevant.
import { T, ch, scene, deduce, ending, doc, table, timeline, PKG_VARS, PKG_IDS, fork } from '../helpers.js';

const V = (v, op, value) => ({ var: v, op, value });
const P = (p) => V(`pkg.${p}`, '==', true);
// call: 1 = this is the cause, act on it; 2 = a real violation but not our cause.
const RIGHT = { a: 2, b: 2, c: 2, d: 1, e: 1, f: 1, g: 2, h: 2 };
const judge = PKG_IDS.flatMap((p) => [
  ch(`ok-s-${p}`, 'n.end-true-safe', undefined, { requires: [P(p), V('call', '==', RIGHT[p]), V('safe', '==', 1)] }),
  ch(`ok-b-${p}`, 'n.end-true-burned', undefined, { requires: [P(p), V('call', '==', RIGHT[p]), V('safe', '==', 0)] }),
  ch(`no-s-${p}`, 'n.end-false-safe', undefined, { requires: [P(p), V('call', '!=', RIGHT[p]), V('safe', '==', 1)] }),
  ch(`no-b-${p}`, 'n.end-false-burned', undefined, { requires: [P(p), V('call', '!=', RIGHT[p]), V('safe', '==', 0)] }),
]);
const teo = T('布蘭當', 'Brandão', 'ブランダン');
const IR = T('星槎生技高雄實驗室：內部事故報告', 'Asterion Biosciences, Kaohsiung laboratory: internal incident report', 'アステリオン・バイオサイエンス高雄ラボ：内部事故報告書');

export default {
  id: 'cf.wm-06-quiet-protocol',
  kind: 'mystery',
  era: { year: 2031, place: T('高雄，鼓山—旗津渡輪', 'The Gushan-Cijin ferry, Kaohsiung', '高雄、鼓山—旗津フェリー'), lat: 22.617, lon: 120.27 },
  title: T('沒有通報的那一頁', 'The Page That Was Not Filed', '届け出られなかった一枚'),
  subtitle: T('未明・第三幕', 'UNKNOWN: Act III', '未明・第三幕'),
  teaser: T('文件是真的。簽名是真的。被改過的日期也是真的。剩下的問題只有一個，也是最難的一個：它和這場病，有沒有關係？',
    'The document is genuine. So is the signature. So is the altered date. One question is left, and it is the hardest: has it anything to do with the disease?',
    '文書は本物だ。署名も本物。書き換えられた日付も本物。残る問いは一つだけ、そして最も難しい。それは、この病気と関係があるのか。'),
  pov: T('阿黛澤・恩沃蘇，MYSTIC副指揮官', 'Dr Adaeze Nwosu, MYSTIC deputy commander', 'アダエゼ・ンウォス　MYSTIC副指揮官'),
  difficulty: 4, minutes: 13,
  tags: ['mystery', 'whistleblower', 'biosafety', 'verification', 'ethics', 'variant'],
  vars: { ...PKG_VARS, call: 0, safe: 0 },
  start: 'n.message',
  nodes: {
    'n.message': scene(
      T('訊息是凌晨三點十一分進來的，寄到一個你只給過四個人的信箱。\n\n沒有署名。附件是一張掃描的表單，右上角的日期被立可白塗過，重寫了一個。\n\n你把它放大。舊的日期還看得見一半。',
        'The message arrives at eleven minutes past three in the morning, at an address you have given to four people only.\n\nIt is unsigned. The attachment is a scanned form. The date at the top right has been painted over with correction fluid and written again.\n\nYou enlarge it. Half of the old date still shows.',
        'メッセージは午前3時11分に届いた。4人にしか教えていないアドレス宛てだ。\n\n署名はない。添付は、スキャンされた書式が1枚。右上の日付が修正液で塗られ、書き直されている。\n\n拡大する。元の日付が、半分だけ見えている。'),
      'n.d-verify', { mood: 'tension', show: ['x.msg'] }),
    'n.d-verify': deduce(
      T('見面之前，哪些做法可以查證文件真偽，又不會暴露來源？（複選）', 'Before meeting him, which steps test the document without exposing the source? (Choose all that apply.)', '会う前に、情報源を危険にさらさずに文書の真偽を確かめられる方法はどれか。（複数選択）'),
      'multi',
      [['a', T('比對表單格式、編號規則與已知的真實文件', 'Compare the form layout and numbering with documents known to be genuine', '書式や番号の規則を、本物と分かっている文書と照合する')],
        ['b', T('用獨立的公開紀錄核對文件中的一項細節', 'Check one detail in it against an independent public record', '文書中の細部を一つ、独立した公開記録で確かめる')],
        ['c', T('把文件寄給星槎公關部請他們確認', 'Send the document to Asterion\'s press office for confirmation', '文書をアステリオンの広報部に送り、確認を求める')],
        ['d', T('把掃描檔轉寄給整個指揮小組徵求意見', 'Forward the scan to the whole command group for views', 'スキャンを指揮班の全員に転送し、意見を求める')],
        ['e', T('確認只有少數人能接觸到的細節，但不對外透露是哪一項', 'Identify a detail only a few people could know, and tell nobody which it is', 'ごく少数しか知り得ない細部を特定し、それがどれかは誰にも明かさない')]],
      ['a', 'b', 'e'],
      T('查證的目標是文件，不是人。格式比對與獨立紀錄都不必讓任何人知道文件在你手上。相反地，把文件原樣寄給公司，等於告訴他們誰有權限接觸這一頁；轉寄給一群人，等於讓它在你無法控制的地方被截圖。掃描檔本身也可能帶有可追溯到來源的痕跡：能不傳就不傳。',
        'You are verifying a document, not a person. Format comparison and independent records require nobody to learn that you hold it. To send it as it stands to the company, on the other hand, tells them who had access to that page; to forward it to a group lets it be copied where you have no control. A scan may itself carry marks that lead back to its source. Do not transmit it if you can avoid doing so.',
        '検証の対象は文書であって、人ではない。書式の照合も独立記録の確認も、文書があなたの手元にあることを誰にも知らせずにできる。逆に、文書をそのまま会社に送れば、そのページに誰がアクセスできたかを教えることになる。大勢に転送すれば、自分の管理の及ばない所で複製される。スキャン自体に、出所へたどれる痕跡が残っていることもある。送らずに済むなら、送らない。'),
      'n.ferry'),
    'n.ferry': scene(
      T('鼓山輪渡站，晚上十點。渡輪到旗津只要十分鐘，他已經來回坐了三趟。\n\n馬特烏斯・布蘭當，三十四歲，星槎高雄實驗室的生物安全官。他坐在下層機車區旁邊，手上一杯沒喝的冬瓜茶。\n\n「對不起，」這是他的第一句話。「我不知道這跟你們的病有沒有關係。我先說這個。我只知道，它應該被通報，而它沒有。」',
        'Gushan ferry pier, ten at night. The crossing to Cijin takes ten minutes and he has made it three times already.\n\nMateus Brandão, thirty-four, biosafety officer at Asterion\'s Kaohsiung laboratory. He sits by the scooter deck with a cup of winter-melon tea he has not touched.\n\n"I am sorry," are his first words. "I do not know whether this has anything to do with your disease. I say that first. I know only that it should have been reported, and it was not."',
        '鼓山フェリー乗り場、午後10時。旗津までは10分。彼はもう3往復していた。\n\nマテウス・ブランダン、34歳。アステリオン高雄ラボのバイオセーフティ責任者。下層のバイク甲板の脇に座り、手つかずの冬瓜茶を持っている。\n\n「すみません」。それが最初の言葉だった。「これがあなた方の病気と関係があるのか、私には分かりません。それを先に申し上げます。分かっているのは、これは報告されるべきだった、そして、されなかった、ということだけです」'),
      fork({ 'n.doc-f': 'f', 'n.doc-d': 'd', 'n.doc-e': 'e', 'n.doc-x': 'abcgh' }, T('「請說。」', '"Go on."', '「聞かせてください」')), { mood: 'tension', speaker: teo }),

    'n.doc-f': scene(
      T('「一月二十四日，高防護區的負壓警報響了十四分鐘。裡面有兩個人，正在處理野外監測計畫送來的檢體。我寫了事故報告，分類是『可能暴露』，依法七十二小時內要通報主管機關。\n\n「第二天，報告回到我桌上。分類改成『設備異常，無暴露』。日期改成一月十七日——那樣就落在上一次查核之前。\n\n「那兩個人，二月初都請了假。人資系統上寫的是特休。」',
        '"On the twenty-fourth of January the negative-pressure alarm in the high-containment suite sounded for fourteen minutes. Two people were inside, working on samples from a field surveillance project. I wrote the incident report and classed it as possible exposure. By law that goes to the regulator within seventy-two hours.\n\n"Next day the report was back on my desk. The class had become equipment anomaly, no exposure. The date had become the seventeenth of January, which puts it before the last inspection.\n\n"Both of those people took leave at the beginning of February. The personnel system has it as annual leave."',
        '「1月24日、高度封じ込め区域の陰圧警報が14分間鳴りました。中には2人いて、野外サーベイランス事業から届いた検体を扱っていました。私は事故報告書を書き、『曝露の可能性あり』に分類しました。法律上、72時間以内に監督官庁へ届け出るものです。\n\n「翌日、報告書が私の机に戻ってきました。分類は『機器の異常、曝露なし』に。日付は1月17日に変わっていました。そうすれば前回の査察より前になります。\n\n「その2人は、2月の初めに休みを取りました。人事システム上は、年次有給休暇です」'),
      'n.d-relevance', { mood: 'crisis', speaker: teo, show: ['x.ir-f'] }),
    'n.doc-d': scene(
      T('「我管的是生物安全，但偏差報告也會副知我。去年十月，律沛素有一批的原料換了供應商。新供應商的來源證明文件不完整。品保把那一批扣住了。\n\n「十一月三日，扣留被解除。簽核的不是品保主管，是執行長辦公室。理由欄寫：『商業時程』。\n\n「批號是 LC-3009。三萬八千支。我查過出貨單：十二月開始出，六個國家。」',
        '"Biosafety is my field, but deviation reports are copied to me. Last October one lot of Lumacell had a change of raw-material supplier. The new supplier\'s provenance papers were incomplete. Quality assurance put the lot on hold.\n\n"On the third of November the hold was lifted. The signature is not that of the head of quality. It is from the chief executive\'s office. The reason given: commercial schedule.\n\n"The lot is LC-3009. Thirty-eight thousand vials. I looked at the shipping notes. They went out from December, to six countries."',
        '「私の担当はバイオセーフティですが、逸脱報告も写しが回ってきます。昨年10月、ルマセルのあるロットで原料の仕入先が変わりました。新しい仕入先の由来証明書類は不完全でした。品質保証部がそのロットを保留にしました。\n\n「11月3日、保留が解除されました。署名は品質保証の責任者ではなく、CEO室です。理由欄には『商業上の日程』とあります。\n\n「ロット番号はLC-3009。3万8千本。出荷伝票を調べました。12月から、6か国に出ています」'),
      'n.d-relevance', { mood: 'crisis', speaker: teo, show: ['x.ir-d'] }),
    'n.doc-e': scene(
      T('「我們的極地站每年送凍土岩芯出來。裡面是幾千年沒有解凍過的東西，所以規定是：外箱一旦破損，就當作生物性洩漏處理——封鎖、通報、所有接觸者列冊。\n\n「三月一日，高雄港來電說第十四號箱裂了，有液體。我開了事故報告，分類是『潛在生物性釋出』。\n\n「三月二日，物流部把它改成『外箱受潮，凝結水』。我的版本從系統裡被撤回。剩下的二十三箱，照原定時程送出去了。」',
        '"Our polar station sends out permafrost cores every year. What is in them has not thawed for thousands of years. So the rule is: if an outer case is breached, treat it as a biological release. Cordon, notify, list everyone in contact.\n\n"On the first of March Kaohsiung harbour telephoned: crate 14 had split and there was liquid. I opened an incident report and classed it as potential biological release.\n\n"On the second of March logistics changed that to outer case damp, condensation. My version was withdrawn from the system. The other twenty-three crates went out on schedule."',
        '「うちの極地ステーションは毎年、凍土コアを送り出します。中身は数千年間、一度も融けていないものです。だから規則では、外装が破損したら生物学的漏出として扱う。封鎖、届出、接触者全員の名簿化です。\n\n「3月1日、高雄港から電話がありました。14番の箱が割れて、液体が出ていると。私は事故報告書を起こし、『生物学的放出の可能性』に分類しました。\n\n「3月2日、物流部がそれを『外装に湿り、結露』に書き換えました。私の版はシステムから取り下げられました。残りの23箱は、予定通り送り出されました」'),
      'n.d-relevance', { mood: 'crisis', speaker: teo, show: ['x.ir-e'] }),
    'n.doc-x': scene(
      T('「二月十九日，三樓一台超低溫冷凍櫃在週末故障。星期一早上發現的時候，裡面是室溫。\n\n「依規定要盤點、要寫事故報告、要記錄銷毀。我寫了。隔天報告回到我桌上，日期被改成二月五日——那樣就落在上一次查核之前，不必列入年度申報。銷毀紀錄那一欄是空的。\n\n「我問過裡面是什麼。他們說是細胞株和試劑。也許是。但日期被改了，而你們的病是三月開始的。我睡不著。」',
        '"On the nineteenth of February an ultra-low freezer on the third floor failed over the weekend. When it was found on the Monday it was at room temperature.\n\n"The rule is an inventory, an incident report and a record of destruction. I wrote the report. Next day it was back on my desk with the date changed to the fifth of February, which puts it before the last inspection and out of the annual return. The space for the destruction record is blank.\n\n"I asked what was in it. Cell lines and reagents, they said. Perhaps so. But the date was changed, and your disease began in March. I cannot sleep."',
        '「2月19日、3階の超低温フリーザーが週末に故障しました。月曜の朝に見つかった時、中は室温でした。\n\n「規則では、在庫の確認、事故報告、廃棄の記録が必要です。私は報告書を書きました。翌日、それは日付を2月5日に書き換えられて私の机に戻ってきました。そうすれば前回の査察より前になり、年次報告に載せずに済みます。廃棄記録の欄は空白です。\n\n「中身は何かと訊きました。細胞株と試薬だと言われました。そうかもしれません。でも日付は書き換えられ、あなた方の病気は3月に始まった。眠れないんです」'),
      'n.d-relevance', { mood: 'tension', speaker: teo, show: ['x.ir-x'] }),

    'n.d-relevance': deduce(
      T('假設這份文件完全屬實。要判斷它是不是「病因」，接下來最該查的是什麼？', 'Suppose the document is wholly true. To judge whether it is the cause, what most needs checking next?', 'この文書が完全に事実だとする。それが「原因」かどうかを判断するために、次に最も確かめるべきことは何か。'),
      'single',
      [['a', T('公司隱瞞的動機有多強', 'How strong the company\'s motive for concealment was', '会社が隠す動機がどれほど強かったか')],
        ['b', T('事件的時間、地點、人，能不能在合理的潛伏期內連到最早的病例', 'Whether the incident\'s time, place and people connect to the earliest cases within a plausible incubation period', '事故の時・場所・人が、妥当な潜伏期の範囲で最初の症例につながるか')],
        ['c', T('吹哨者的人格是否可靠', 'Whether the whistleblower is of good character', '告発者の人柄が信頼できるか')],
        ['d', T('媒體是否已經知道', 'Whether the press already knows', '報道機関がすでに知っているか')]],
      ['b'],
      T('「屬實」和「相關」是兩個問題。隱瞞的動機只能解釋為什麼日期被改；它無法告訴你那次事件有沒有讓任何人生病。要建立因果，得回到流行病學最基本的三件事：時間（事件是否早於最早的病例，且間隔符合潛伏期）、地點、人（暴露的人和生病的人，連得起來嗎）。一樁真實的弊案，完全可以與疫情無關。',
        '"True" and "relevant" are separate questions. A motive to conceal explains why a date was changed. It cannot tell you whether the incident made anyone ill. To establish cause, go back to the three plainest things in epidemiology: time (did the incident precede the earliest cases, by an interval that fits the incubation?), place, and person (can those exposed be joined to those who fell ill?). A real scandal may have nothing at all to do with the outbreak.',
        '「事実である」ことと「関係がある」ことは別の問いだ。隠蔽の動機が説明するのは、なぜ日付が書き換えられたかだけ。その事故で誰かが病気になったかどうかは教えてくれない。因果を立てるには、疫学の最も基本的な三つに戻る。時（事故は最初の症例より前か、間隔は潜伏期に合うか）、場所、人（曝露した人と発症した人はつながるか）。本物の不正が、流行とまったく無関係であることは十分にあり得る。'),
      'n.check'),
    'n.check': scene(
      T('你花了四天。不靠那份文件，只靠它指出的方向：公開的查核紀錄、交通卡資料、出貨單、勞保請假統計、港務公司的派工單。許靜嵐負責人，哈達德負責時間。',
        'You take four days over it, without using the document: using only where it points. Public inspection records, travel-card data, shipping notes, sick-leave statistics, the port company\'s work orders. Hsu Ching-lan takes person. Haddad takes time.',
        '4日かけた。文書そのものは使わず、それが指し示す方向だけを頼りに。公開されている査察記録、交通カードのデータ、出荷伝票、傷病休暇の統計、港湾会社の作業指示書。「人」は許静嵐が、「時」はハッダードが受け持った。'),
      fork({ 'n.chk-f': 'f', 'n.chk-d': 'd', 'n.chk-e': 'e', 'n.chk-x': 'abcgh' }, T('把結果排開', 'Lay the results out', '結果を並べる')), { mood: 'calm' }),
    'n.chk-f': scene(
      T('時間：事件在一月二十四日。星槎員工的病假在二月第一、二週升到平常的五倍。最早的社區病例在三月三日。中間剛好放得下四到五個世代。\n\n地點：最早十二名病例的住址，有九個落在園區接駁車沿線五百公尺內。\n\n人：病例名單上沒有任何一個星槎員工。一個都沒有。\n\n最該出現的人，全部不在名單上。這本身就是一筆資料。',
        'Time: the incident was on 24 January. Sick leave among Asterion staff rose to five times the usual in the first and second weeks of February. The earliest community case is 3 March. Four or five generations fit exactly in between.\n\nPlace: of the twelve earliest cases, nine live within five hundred metres of the science-park shuttle route.\n\nPerson: there is no Asterion employee on the line list. Not one.\n\nThe people who ought most to be there are all missing from it. That is itself a datum.',
        '時：事故は1月24日。アステリオン社員の病欠は、2月の第1・第2週に通常の5倍に上がった。最初の市中症例は3月3日。その間に、ちょうど4〜5世代が収まる。\n\n場所：最初の12症例の住所のうち9つが、パークのシャトルバス路線から500メートル以内にある。\n\n人：症例リストにアステリオンの社員は一人もいない。ただの一人も。\n\n最もいるはずの人々が、全員リストにいない。それ自体が一つのデータだ。'),
      'n.holmqvist', { mood: 'crisis', show: ['x.chk-f'] }),
    'n.chk-d': scene(
      T('時間：LC-3009 自十二月出貨。病例的注射日集中在十二月中到一月底，發病在二月底之後——間隔六到十一週，每一例都差不多。\n\n人：問得到注射史的四十六名病例，四十一名打過律沛素。同齡、同區的對照組，一百三十八人中九人。\n\n批號：四十一人之中，查得到批號的二十七人，二十七人都是 LC-3009。\n\n許靜嵐算了三次。勝算比超過一百。',
        'Time: LC-3009 shipped from December. The cases\' injection dates cluster from mid-December to the end of January; their onsets come after late February. An interval of six to eleven weeks, much the same in each.\n\nPerson: of forty-six cases whose injection history could be had, forty-one had been given Lumacell. Among controls of like age and district, nine of a hundred and thirty-eight.\n\nLot: for twenty-seven of the forty-one the lot can be traced. All twenty-seven are LC-3009.\n\nHsu Ching-lan works it three times. The odds ratio is over a hundred.',
        '時：LC-3009は12月から出荷。症例の注射日は12月中旬から1月末に集中し、発症は2月末以降。間隔は6〜11週で、どの症例もほぼ同じだ。\n\n人：注射歴を確認できた46症例のうち、41例がルマセルを打っていた。年齢と地区を揃えた対照群では、138人中9人。\n\nロット：41人のうち、ロット番号をたどれた27人は、27人ともLC-3009だった。\n\n許静嵐は三度計算した。オッズ比は100を超える。'),
      'n.holmqvist', { mood: 'crisis', show: ['x.chk-d'] }),
    'n.chk-e': scene(
      T('時間：第十四號箱在三月一日破損。三號艙的工人三月三、四日發病；海關查驗員的太太三月七日；海洋研究所四日開箱，志工導覽員八日發病。每一個日期，都落在一次「打開」之後的二到五天。\n\n地點：三個地址——冷藏艙、查驗棚、岩芯庫。\n\n人：這三個地方以外，一個續發病例都沒有。\n\n剩下的二十三箱，十一箱在高雄，十二箱已經到了苫小牧。',
        'Time: crate 14 was breached on 1 March. The men from Hold 3 fell ill on the 3rd and 4th; the customs examiner\'s wife on the 7th; the marine institute unpacked on the 4th and a volunteer guide fell ill on the 8th. Every date lies two to five days after something was opened.\n\nPlace: three addresses. The reefer hold, the inspection shed, the core store.\n\nPerson: beyond those three places there is not one secondary case.\n\nOf the other twenty-three crates, eleven are in Kaohsiung. Twelve have already reached Tomakomai.',
        '時：14番の箱が破損したのは3月1日。第3船倉の作業員は3月3日・4日に発症。税関検査官の妻は7日。海洋研究所は4日に開梱し、ボランティアの案内係が8日に発症した。どの日付も、何かが「開けられた」2〜5日後にある。\n\n場所：住所は三つ。冷蔵船倉、検査上屋、コア保管庫。\n\n人：この3か所の外には、二次症例が一例もない。\n\n残る23箱のうち、11箱は高雄にある。12箱はすでに苫小牧に着いている。'),
      'n.holmqvist', { mood: 'crisis', show: ['x.chk-e'] }),
    'n.chk-x': scene(
      T('時間：冷凍櫃在二月十五到十七日之間故障。這個日期早於你的病例——到這裡為止都還說得通。\n\n然後就說不通了。\n\n庫存：衛福部的臨時查核調出了盤點表。四百一十二項，逐項對過，一項不少；清單上沒有任何感染性材料。\n人：處理那台冷凍櫃的六名員工，無人請病假，血清全部陰性。\n地點：最早病例的住址，和園區沒有任何重疊。\n\n有人竄改了一份事故報告。這是真的，也是違法的。但你找不到任何一條線，從那台冷凍櫃通到任何一張病床。',
        'Time: the freezer failed between 15 and 17 February. That is before your cases. So far it holds.\n\nThen it stops holding.\n\nInventory: a snap inspection by the ministry produced the stock list. Four hundred and twelve items, checked one by one, none missing; and nothing infectious on the list.\nPerson: the six staff who dealt with the freezer took no sick leave, and their sera are all negative.\nPlace: the addresses of the earliest cases nowhere overlap the science park.\n\nSomebody falsified an incident report. That is true, and it is against the law. But you can find no line running from that freezer to any hospital bed.',
        '時：フリーザーの故障は2月15日から17日の間。症例より前だ。ここまでは筋が通る。\n\nそこから先が、通らない。\n\n在庫：衛生福利部の抜き打ち査察で在庫表が出た。412品目を一つずつ照合し、欠品はゼロ。リストに感染性の材料は一つもない。\n人：そのフリーザーを処理した社員6人に病欠はなく、血清は全員陰性。\n場所：最初の症例の住所は、サイエンスパークとどこも重ならない。\n\n誰かが事故報告書を改ざんした。それは事実で、違法だ。だが、あのフリーザーからどの病床へも、線は一本も引けない。'),
      'n.holmqvist', { mood: 'calm', show: ['x.chk-x'] }),

    'n.holmqvist': scene(
      T('第四天晚上，霍姆奎斯特從日內瓦打來。他的語氣和平常一樣愉快。\n\n「阿黛澤，我聽說妳最近對星槎很有興趣。只是提醒一下：我們定序平台三分之一的經費是他們的基金會出的。我不是說這會影響任何事。我是說，寫成文字之前，也許先讓我看一眼。」\n\n你沒有告訴過任何人你在查星槎。',
        'On the fourth evening Holmqvist rings from Geneva, as agreeable as ever.\n\n"Adaeze, I hear you have taken an interest in Asterion. Only a reminder: their foundation pays for a third of our sequencing platform. I am not saying that affects anything. I am saying that before anything goes into writing, you might let me have a look."\n\nYou have told nobody that you were looking into Asterion.',
        '4日目の夜、ホルムクヴィストがジュネーブから電話をかけてきた。いつもと同じ、愛想のいい声だ。\n\n「アダエゼ、最近アステリオンに関心をお持ちだと聞きました。念のためですが、うちのシーケンス基盤の予算の3分の1は、あちらの財団が出しています。それが何かに影響すると言うのではありません。文書にする前に、私に一度見せていただければ、という話です」\n\nアステリオンを調べていることは、誰にも話していない。'),
      [
        ch('ask', 'n.ask', T('「你是從誰那裡聽說的？」', '"From whom did you hear it?"', '「誰から聞いたのですか」'), { points: 5 }),
        ch('thanks', 'n.ask', T('「謝謝提醒。」然後掛斷', '"Thank you for the reminder." And ring off', '「ご忠告ありがとう」。そして切る')),
      ], { mood: 'tension', speaker: T('霍姆奎斯特（電話）', 'Holmqvist (telephone)', 'ホルムクヴィスト（電話）') }),
    'n.ask': scene(
      T('同一班渡輪。布蘭當這次沒有買茶。\n\n「公司在查是誰調過那份報告。有權限的人只有五個。」他看著對岸旗津的燈。「我不是英雄，博士。我有房貸。我只是想知道：妳用了它之後，我會怎麼樣？」',
        'The same ferry. This time Brandão has bought no tea.\n\n"The company is finding out who retrieved that report. Five people have access." He looks across at the lights of Cijin. "I am not a hero, Doctor. I have a mortgage. I only wish to know: when you have used it, what becomes of me?"',
        '同じフェリー。今回、ブランダンはお茶を買っていなかった。\n\n「会社は、あの報告書を誰が引き出したか調べています。権限があるのは5人だけです」。彼は対岸の旗津の灯りを見ていた。「私は英雄ではありません、博士。住宅ローンがあります。知りたいだけです。あなたがこれを使ったら、私はどうなりますか」'),
      [
        ch('protect', 'n.use', T('走法定的揭弊保護程序，由主管機關以自己的查核取得文件。慢兩個星期，但他不會出現在任何紀錄上', 'Use the statutory protected-disclosure route and let the regulator obtain the document by its own inspection. Two weeks slower; he appears in no record', '法定の公益通報者保護手続きを使い、監督官庁が独自の査察で文書を入手する形にする。2週間遅れるが、彼の名はどの記録にも残らない'), { set: { safe: 1 }, cost: {}, points: 5 }),
        ch('now', 'n.use', T('「我會把你的名字塗掉。」今晚就用', '"I shall black out your name." Use it tonight', '「あなたの名前は塗りつぶします」。今夜、使う')),
      ], { mood: 'elegy', speaker: teo }),
    'n.use': scene(
      T('你回到指揮中心。證據板上，「起源」那一欄還空著一半。你手上有一份真的文件，和四天的查核結果。',
        'You return to the command centre. On the Evidence Board the column for origin is still half empty. You have a genuine document and four days of checking.',
        '指揮センターに戻る。エビデンスボードの「起源」の列は、まだ半分空いている。手元には本物の文書と、4日分の検証結果がある。'),
      [
        ch('cause', 'n.judge', T('「這就是來源。」把它放上證據板的中央，據此行動', '"This is the source." Put it at the centre of the board and act on it', '「これが源だ」。ボードの中央に置き、それに基づいて動く'), { set: { call: 1 } }),
        ch('refer', 'n.judge', T('「這是一樁真實的違規，移送主管機關。它不是我們的病因。繼續找。」', '"This is a real breach; refer it to the regulator. It is not our cause. Keep looking."', '「これは現実の違反だ。監督官庁に送る。だが、我々の病因ではない。探し続ける」'), { set: { call: 2 } }),
        ch('bury', 'n.end-buried', T('不採用。來源單一、牽涉捐助者、風險太高', 'Do not use it. A single source, a donor involved, too much risk', '採用しない。単一の情報源、資金提供者の関与、リスクが高すぎる')),
      ], { mood: 'tension' }),
    'n.judge': scene(
      T('你在紀錄上寫下判斷，附上時間、地點、人三欄的查核結果，以及一行：「文件之真實性與其因果相關性，分別評定。」',
        'You enter your judgment in the record, with the results under time, place and person, and one line more: "The authenticity of the document and its causal relevance are assessed separately."',
        '判断を記録に書き込み、時・場所・人の三欄の検証結果を添え、もう1行加えた。「文書の真正性と因果関係上の関連性は、別個に評価する」'),
      judge, { mood: 'calm' }),

    'n.end-true-safe': ending('e.protocol-true-safe', 'triumphant',
      T('兩個星期', 'Two weeks', '2週間'),
      T('主管機關的無預警查核在第十三天進行。查核官「發現」了那份報告，就在它應該在的檔案夾裡。\n\n你的判斷是對的，而且沒有人知道第一個說出來的人是誰。\n\n這兩個星期不是免費的。有些事在這十三天裡繼續發生。你知道數字。你做了選擇。\n\n布蘭當還在上班。他開始在午休時間教新進人員填表。',
        'The regulator\'s unannounced inspection takes place on the thirteenth day. The inspectors "find" the report in the file where it ought to be.\n\nYour judgment was right, and nobody knows who spoke first.\n\nThe two weeks were not free. Certain things went on happening for those thirteen days. You know the figures. You made a choice.\n\nBrandão is still at work. At lunchtime he has begun teaching new staff how to fill in the forms.',
        '監督官庁の抜き打ち査察は13日目に行われた。査察官は、あるべきファイルの中に、あの報告書を「発見」した。\n\nあなたの判断は正しく、最初に声を上げたのが誰なのかは、誰も知らない。\n\nこの2週間は無償ではなかった。その13日の間にも、起き続けたことがある。数字は知っている。あなたは選んだのだ。\n\nブランダンは今も勤めている。昼休みに、新人に書類の書き方を教え始めた。'),
      [['flag.ch6_call_right', 1], ['flag.brandao_protected', 1], ['mys.cred', 5], ['mys.proof', 1], ['mys.days', 13]]),
    'n.end-true-burned': ending('e.protocol-true-burned', 'pyrrhic',
      T('五個人之中的一個', 'One of five', '5人のうちの1人'),
      T('你的判斷是對的，而且快了兩個星期。\n\n塗掉名字沒有用。有權限的只有五個人，公司花了一個下午就知道是誰。\n\n他被停職，然後被告。新聞稱他為「心懷不滿的員工」。他說的每一件事都是真的。\n\n下一個在凌晨三點猶豫要不要按下傳送的人，會記得他的下場。',
        'Your judgment was right, and two weeks quicker.\n\nBlacking out the name did nothing. Five people had access and the company needed one afternoon to know which.\n\nHe was suspended and then sued. The news calls him a disgruntled employee. Everything he said was true.\n\nThe next person hesitating over the send key at three in the morning will remember what became of him.',
        'あなたの判断は正しく、しかも2週間早かった。\n\n名前を塗りつぶしても無駄だった。権限があったのは5人。会社は午後のうちに誰かを突き止めた。\n\n彼は停職になり、訴えられた。報道は彼を「不満を抱いた社員」と呼ぶ。彼の語ったことは、すべて事実だった。\n\n次に午前3時、送信を押すかどうか迷う誰かは、彼がどうなったかを覚えているだろう。'),
      [['flag.ch6_call_right', 1], ['flag.brandao_exposed', 1], ['mys.cred', 4], ['mys.proof', 1], ['mys.trust', -4]]),
    'n.end-false-safe': ending('e.protocol-false-safe', 'grim',
      T('真的，但不是那一個', 'True, but not that', '本物だが、それではない'),
      T('文件是真的。你對它的判讀不是。\n\n時間、地點、人——三欄的結果其實已經在你桌上。你讀了，然後讓故事的重量蓋過了它們。一個是有人說謊的故事，一個是沒有人說謊的資料；前者總是比較響。\n\n至少，布蘭當是安全的。這一點你做對了。',
        'The document was genuine. Your reading of it was not.\n\nTime, place, person: the three columns were on your desk. You read them and let the weight of a story lie over them. One was a story in which somebody lied; the other was data in which nobody did. The first is always the louder.\n\nBrandão, at least, is safe. That much you did well.',
        '文書は本物だった。あなたの読みは、そうではなかった。\n\n時、場所、人。三欄の結果は机の上にあった。あなたは読み、そのうえで物語の重みにそれを覆わせた。誰かが嘘をついた物語と、誰も嘘をついていないデータ。声が大きいのは、いつも前者だ。\n\n少なくとも、ブランダンは無事だ。そこだけは正しくやった。'),
      [['flag.ch6_call_right', 0], ['flag.brandao_protected', 1], ['flag.asterion_misjudged', 1], ['mys.cred', -3], ['mys.days', 13]]),
    'n.end-false-burned': ending('e.protocol-false-burned', 'catastrophic',
      T('兩種代價', 'Two prices', '二つの代価'),
      T('你讀錯了那份文件，而且用它的時候沒有保護交給你的人。\n\n調查往錯的方向多走了幾個星期。布蘭當失去了工作，名字出現在不該出現的地方。\n\n他後來只對庫雷希說過一句話：「我以為她會查清楚再用。」',
        'You misread the document, and in using it you did not protect the man who gave it to you.\n\nThe inquiry went some weeks further the wrong way. Brandão lost his post, and his name appeared where it should never have been.\n\nAfterwards he said one thing only, to Qureshi: "I thought she would make sure before she used it."',
        'あなたは文書を読み違え、しかもそれを使う時、託してくれた人を守らなかった。\n\n調査は誤った方向へさらに数週間進んだ。ブランダンは職を失い、その名は出るべきでない場所に出た。\n\n彼は後に、クレシに一言だけ語った。「確かめてから使ってくれると思っていました」'),
      [['flag.ch6_call_right', 0], ['flag.brandao_exposed', 1], ['flag.asterion_misjudged', 1], ['mys.cred', -5], ['mys.trust', -5]]),
    'n.end-buried': ending('e.protocol-buried', 'grim',
      T('抽屜', 'The drawer', '引き出し'),
      T('你沒有回他的訊息。\n\n理由都站得住：單一來源、捐助者、法律風險。每一條單獨看都是審慎。\n\n布蘭當把那份報告鎖回抽屜，繼續上班。那一頁上面寫的事，不管它是什麼，都還在原地。\n\n幾個月後，它會以另一種方式出現。到時候會有人問：你們當時知道嗎？',
        'You did not answer his message.\n\nThe reasons all stand up: a single source, a donor, legal exposure. Each taken alone is prudence.\n\nBrandão locked the report back in his drawer and went on going to work. Whatever is written on that page, it is still where it was.\n\nIn some months it will come out another way. And then somebody will ask: did you know at the time?',
        'あなたは彼のメッセージに返信しなかった。\n\n理由はどれも成り立つ。単一の情報源、資金提供者、法的リスク。一つ一つを見れば、慎重さだ。\n\nブランダンは報告書を引き出しにしまい直し、出勤を続けた。あの一枚に何が書かれていようと、それは元の場所にある。\n\n数か月後、それは別の形で表に出る。その時、誰かが訊くだろう。当時、知っていたのですか、と。'),
      [['flag.brandao_ignored', 1], ['flag.ch6_call_right', 0], ['mys.pc', 2], ['mys.proof', -1]]),
  },
  exhibits: {
    'x.msg': doc(
      T('加密訊息（03:11）', 'Encrypted message (03:11)', '暗号化メッセージ（03:11）'),
      T('「恩沃蘇博士：\n\n很抱歉用這種方式打擾。我在星槎生技高雄實驗室工作。附件是一份內部事故報告。它上面的日期不是我寫的那一個。\n\n我不知道這是否與 31-117 有關。我不是流行病學家。我只知道這份報告依法應該通報，而它沒有。\n\n如果您願意聽，我每天晚上十點在鼓山輪渡站。我會坐下層。\n\n請不要把附件轉寄給任何人。掃描機是公司的。」',
        '"Dr Nwosu,\n\nI apologise for troubling you in this manner. I work at the Kaohsiung laboratory of Asterion Biosciences. Attached is an internal incident report. The date on it is not the date I wrote.\n\nI do not know whether this concerns 31-117. I am not an epidemiologist. I know only that by law this report should have been notified, and it was not.\n\nIf you are willing to listen, I am at the Gushan ferry pier at ten each evening. I shall sit on the lower deck.\n\nPlease do not forward the attachment to anyone. The scanner belongs to the company."',
        '「ンウォス博士\n\nこのような形でご連絡する失礼をお詫びします。私はアステリオン・バイオサイエンスの高雄ラボに勤めています。添付は内部の事故報告書です。そこにある日付は、私が書いた日付ではありません。\n\nこれが31-117に関係するのかどうか、私には分かりません。私は疫学者ではありません。分かっているのは、この報告書は法律上届け出られるべきだったのに、届け出られなかった、ということだけです。\n\nお聞きいただけるなら、毎晩10時に鼓山のフェリー乗り場にいます。下層に座ります。\n\n添付は誰にも転送なさらないでください。スキャナーは会社のものです」')),
    'x.ir-f': doc(IR, T(
      '編號：KHH-IR-31-004\n事件日期：2031-01-17（塗改；底下可辨識「01-24」）\n地點：高防護實驗區 3B\n內容：負壓異常警報持續 14 分鐘。區內人員 2 名，正進行野外監測檢體之例行處理。\n原始分類：可能暴露（依法 72 小時內通報）\n修訂分類：設備異常，無暴露\n修訂人：營運副總\n主管機關通報：未辦理\n後續健康監測：未辦理\n生物安全官簽名：M. Brandão（簽於原始版本）',
      'No.: KHH-IR-31-004\nDate of incident: 2031-01-17 (altered; "01-24" legible beneath)\nLocation: high-containment suite 3B\nSummary: negative-pressure alarm for 14 minutes. Two staff in the suite on routine handling of field surveillance samples.\nOriginal class: possible exposure (notifiable within 72 hours)\nRevised class: equipment anomaly, no exposure\nRevised by: Vice-President, Operations\nNotification to regulator: not made\nHealth follow-up: not done\nBiosafety officer: M. Brandão (signed on the original version)',
      '番号：KHH-IR-31-004\n事故日：2031-01-17（書き換え。下に「01-24」が判読可能）\n場所：高度封じ込め区域3B\n内容：陰圧異常警報が14分間継続。区域内に職員2名、野外サーベイランス検体の定常作業中。\n当初の分類：曝露の可能性あり（72時間以内の届出義務）\n修正後の分類：機器の異常、曝露なし\n修正者：業務担当副社長\n監督官庁への届出：未実施\n健康観察：未実施\nバイオセーフティ責任者の署名：M. Brandão（当初版に署名）')),
    'x.ir-d': doc(
      T('星槎再生醫學：品質偏差報告', 'Asterion Regenerative: quality deviation report', 'アステリオン再生医療：品質逸脱報告書'),
      T('編號：QD-30-117\n產品：律沛素注射劑　批號 LC-3009（38,000 支）\n偏差：原料供應商變更；新供應商之來源與篩檢證明文件不完整。\n品保處置（2030-10-21）：扣留，待補件。\n解除扣留（2030-11-03）：核准。\n核准人：執行長辦公室（代行）\n理由：「商業時程。文件將於出貨後補正。」\n補件紀錄：無\n副知：生物安全官 M. Brandão',
        'No.: QD-30-117\nProduct: Lumacell injection, lot LC-3009 (38,000 vials)\nDeviation: change of raw-material supplier; the new supplier\'s provenance and screening papers incomplete.\nQuality assurance action (2030-10-21): hold pending documents.\nRelease from hold (2030-11-03): approved.\nApproved by: Office of the Chief Executive (acting)\nReason: "Commercial schedule. Documents to be regularised after shipment."\nDocuments received: none\nCopied to: Biosafety Officer, M. Brandão',
        '番号：QD-30-117\n製品：ルマセル注射剤　ロットLC-3009（38,000本）\n逸脱：原料仕入先の変更。新仕入先の由来・スクリーニング証明書類が不完全。\n品質保証部の措置（2030-10-21）：書類が揃うまで保留。\n保留解除（2030-11-03）：承認。\n承認者：CEO室（代行）\n理由：「商業上の日程。書類は出荷後に補正する」\n書類の補正記録：なし\n写し：バイオセーフティ責任者 M. Brandão')),
    'x.ir-e': doc(IR, T(
      '編號：KHH-IR-31-009\n事件日期：2031-03-01\n地點：高雄港 68 號碼頭，北燕號三號冷藏艙\n內容：極地岩芯第 14 號箱外箱破裂，有融水流出。碼頭人員徒手搬運。\n原始分類：潛在生物性釋出（啟動封鎖、通報、接觸者列冊）\n修訂分類（03-02）：外箱受潮，凝結水\n修訂人：亞太物流部\n原始版本狀態：已自系統撤回\n其餘 23 箱：依原時程放行\n生物安全官簽名：M. Brandão（簽於原始版本）',
      'No.: KHH-IR-31-009\nDate of incident: 2031-03-01\nLocation: Berth 68, Port of Kaohsiung; MV Boreal Tern, Hold 3 reefer\nSummary: outer case of polar core crate 14 split; meltwater escaped. Handled by dock workers with bare hands.\nOriginal class: potential biological release (cordon, notify, list contacts)\nRevised class (03-02): outer case damp; condensation\nRevised by: Asia-Pacific logistics\nStatus of original version: withdrawn from system\nRemaining 23 crates: released on schedule\nBiosafety officer: M. Brandão (signed on the original version)',
      '番号：KHH-IR-31-009\n事故日：2031-03-01\n場所：高雄港68番埠頭、ボレアル・ターン号 第3冷蔵船倉\n内容：極地コア14番箱の外装が割れ、融解水が流出。港湾作業員が素手で運搬。\n当初の分類：生物学的放出の可能性（封鎖、届出、接触者の名簿化）\n修正後の分類（03-02）：外装に湿り、結露\n修正者：アジア太平洋物流部\n当初版の状態：システムから取り下げ\n残る23箱：予定通り出荷\nバイオセーフティ責任者の署名：M. Brandão（当初版に署名）')),
    'x.ir-x': doc(IR, T(
      '編號：KHH-IR-31-006\n事件日期：2031-02-05（塗改；底下可辨識「02-19」）\n地點：三樓儲存區，超低溫冷凍櫃 ULT-07\n內容：壓縮機於週末故障，週一發現時櫃內為室溫。內容物全數解凍。\n內容物：依盤點表（細胞株、試劑）\n銷毀紀錄：（空白）\n主管機關年度申報：未列入\n修訂人：營運副總\n生物安全官簽名：M. Brandão（簽於原始版本）',
      'No.: KHH-IR-31-006\nDate of incident: 2031-02-05 (altered; "02-19" legible beneath)\nLocation: third-floor storage, ultra-low freezer ULT-07\nSummary: compressor failed over the weekend; found at room temperature on Monday. Contents wholly thawed.\nContents: as per stock list (cell lines, reagents)\nRecord of destruction: (blank)\nAnnual return to regulator: not included\nRevised by: Vice-President, Operations\nBiosafety officer: M. Brandão (signed on the original version)',
      '番号：KHH-IR-31-006\n事故日：2031-02-05（書き換え。下に「02-19」が判読可能）\n場所：3階保管区域、超低温フリーザーULT-07\n内容：週末に圧縮機が故障。月曜の発見時、庫内は室温。内容物はすべて融解。\n内容物：在庫表の通り（細胞株、試薬）\n廃棄記録：（空白）\n監督官庁への年次報告：記載なし\n修正者：業務担当副社長\nバイオセーフティ責任者の署名：M. Brandão（当初版に署名）')),
    'x.chk-f': timeline(
      T('查核結果：時間', 'What the checking found: time', '検証結果：時'),
      [
        [T('一月二十四日', '24 January', '1月24日'), T('高防護區警報（文件原始日期）。', 'Containment alarm (the document\'s original date).', '封じ込め区域の警報（文書の当初の日付）。')],
        [T('二月一日至十四日', '1-14 February', '2月1〜14日'), T('星槎員工請假人次為平常的 5.2 倍；人資系統登記為特休。', 'Leave among Asterion staff at 5.2 times baseline; entered as annual leave.', 'アステリオン社員の休暇取得が通常の5.2倍。人事システム上は年次有給。')],
        [T('二月中旬', 'Mid-February', '2月中旬'), T('園區接駁車沿線診所「類流感」就診上升（未通報）。', 'Clinics along the park shuttle route see a rise in influenza-like illness (not notified).', 'パークのシャトル路線沿いの診療所で「インフルエンザ様疾患」の受診が増加（届出なし）。')],
        [T('三月三日', '3 March', '3月3日'), T('第一名列冊病例發病。最早 12 例中 9 例住在接駁車沿線 500 公尺內。', 'First listed case falls ill. Nine of the earliest twelve live within 500 m of the shuttle route.', 'リスト上の第1例が発症。最初の12例中9例がシャトル路線から500m以内に居住。')],
      ]),
    'x.chk-d': table(
      T('查核結果：律沛素注射史', 'What the checking found: Lumacell injection history', '検証結果：ルマセルの注射歴'),
      [T('組別', 'Group', '群'), T('人數', 'Number', '人数'), T('曾注射律沛素', 'Had Lumacell', 'ルマセル注射あり'), T('比例', 'Proportion', '割合')],
      [
        [T('病例（可取得注射史者）', 'Cases (history obtainable)', '症例（注射歴が判明した者）'), 46, 41, '89%'],
        [T('對照（同齡、同區）', 'Controls (same age band and district)', '対照（同年代・同地区）'), 138, 9, '6.5%'],
      ],
      T('勝算比約 118（95% 信賴區間 38–370）。41 名注射者中 27 名可查得批號：27 名皆為 LC-3009。注射至發病間隔：6–11 週。', 'Odds ratio about 118 (95% confidence interval 38 to 370). Lot traceable for 27 of the 41 injected: all 27 are LC-3009. Interval from injection to onset: 6-11 weeks.', 'オッズ比は約118（95%信頼区間38〜370）。注射を受けた41人中27人でロットを確認でき、27人ともLC-3009。注射から発症までの間隔：6〜11週。')),
    'x.chk-e': timeline(
      T('查核結果：每一次「打開」之後', 'What the checking found: after each opening', '検証結果：それぞれの「開封」の後'),
      [
        [T('三月一日', '1 March', '3月1日'), T('三號艙：第 14 號箱破裂，8 人徒手搬運。同日海關查驗棚開箱複驗。', 'Hold 3: crate 14 splits; eight men move it by hand. Same day, re-examined open in the customs shed.', '第3船倉：14番箱が割れ、8人が素手で運搬。同日、税関の検査上屋で開封して再検査。')],
        [T('三月三至四日', '3-4 March', '3月3〜4日'), T('三號艙工人 3 人發病（K-01 至 K-03）。', 'Three men from Hold 3 fall ill (K-01 to K-03).', '第3船倉の作業員3人が発症（K-01〜K-03）。')],
        [T('三月四日', '4 March', '3月4日'), T('高雄海洋研究所開箱。', 'Cores unpacked at the Kaohsiung marine institute.', '高雄海洋研究所で開梱。')],
        [T('三月七至十日', '7-10 March', '3月7〜10日'), T('查驗員之妻（K-05）、研究所志工（K-06）、在查驗棚領貨的進口商（K-07）發病。', 'The examiner\'s wife (K-05), an institute volunteer (K-06) and an importer collecting goods in the shed (K-07) fall ill.', '検査官の妻（K-05）、研究所のボランティア（K-06）、検査上屋で貨物を受け取った輸入業者（K-07）が発症。')],
        [T('三月十日', '10 March', '3月10日'), T('12 箱送達苫小牧。', 'Twelve crates delivered at Tomakomai.', '12箱が苫小牧に到着。')],
      ]),
    'x.chk-x': table(
      T('查核結果：冷凍櫃 ULT-07', 'What the checking found: freezer ULT-07', '検証結果：フリーザーULT-07'),
      [T('項目', 'Item', '項目'), T('結果', 'Finding', '結果')],
      [
        [T('盤點（主管機關臨時查核）', 'Stock count (regulator\'s snap inspection)', '在庫確認（監督官庁の抜き打ち査察）'), T('412 項，全數相符；無感染性材料', '412 items, all accounted for; nothing infectious', '412品目、すべて一致。感染性材料なし')],
        [T('處理人員（6 名）', 'Staff who handled it (6)', '処理に当たった職員（6名）'), T('無病假；血清全數陰性', 'No sick leave; all sera negative', '病欠なし。血清は全員陰性')],
        [T('最早 12 例住址與園區', 'Addresses of earliest 12 cases and the park', '最初の12例の住所とパーク'), T('無重疊', 'No overlap', '重なりなし')],
        [T('竄改日期', 'Altered date', '日付の改ざん'), T('屬實；已移送', 'Confirmed; referred', '事実。送致済み')],
      ]),
  },
  debrief: {
    history: T(
      '本章為虛構。真實世界裡，實驗室事故確實發生過，也確實曾被延遲通報：二〇〇三至二〇〇四年，新加坡、台北、北京先後發生研究人員感染SARS病毒的實驗室事件，其中北京事件造成社區續發病例與一人死亡；二〇一九年蘭州的布氏桿菌事件，是廠房消毒不全導致上萬居民血清陽性。產品端的例子則有二〇一二年美國真菌性腦膜炎疫情，源頭是一家調劑藥廠的汙染製劑。然而同樣真實的是：多數被揭發的違規，與正在調查的疫情並無因果關係。吹哨者保護之所以重要，正因為在查清楚之前，沒有人知道哪一份文件是關鍵的那一份。',
      'This chapter is fiction. In the real world laboratory incidents have happened, and notification has been delayed. In 2003 and 2004 laboratory workers were infected with the SARS virus in Singapore, Taipei and Beijing in turn; the Beijing incident led to community cases and one death. In Lanzhou in 2019 inadequate disinfection at a factory left more than ten thousand residents seropositive for Brucella. On the product side there is the 2012 fungal meningitis outbreak in the United States, traced to contaminated preparations from a compounding pharmacy. It is equally true that most breaches brought to light have no causal connection with the outbreak under investigation. Protection for those who report matters for exactly this reason: until the checking is done, nobody knows which document is the one that counts.',
      '本章はフィクションである。現実の世界でも、実験室事故は起きており、届出が遅れたこともある。2003〜2004年には、シンガポール、台北、北京で相次いで研究者がSARSウイルスに感染した。北京の事例では市中に続発例が出て、1人が死亡した。2019年の蘭州では、工場の消毒不備により1万人を超える住民がブルセラの抗体陽性となった。製品の側では、2012年の米国の真菌性髄膜炎があり、原因は調剤薬局の汚染製剤だった。しかし同じく事実なのは、告発された違反の大半が、調査中の流行と因果関係を持たないことだ。通報者の保護が重要なのは、まさにそのためである。調べ尽くすまで、どの文書が決定的な一枚なのかは誰にも分からない。'),
    lessons: [
      T('文件的真實性與它的因果相關性，是兩個獨立的問題。', 'A document\'s authenticity and its causal relevance are two independent questions.', '文書の真正性と、因果関係上の関連性は、独立した二つの問いである。'),
      T('因果要回到時間、地點、人；動機不是證據。', 'For cause, go back to time, place and person. Motive is not evidence.', '因果は、時・場所・人に立ち返って確かめる。動機は証拠ではない。'),
      T('最該出現卻不在名單上的人，本身就是資料。', 'People who ought to be on the list and are not are themselves data.', 'リストにいるはずなのにいない人々は、それ自体がデータである。'),
      T('保護來源不是禮貌，是下一個來源願不願意開口的前提。', 'Protecting a source is not courtesy. It decides whether the next source will speak.', '情報源の保護は礼儀ではない。次の情報源が口を開くかどうかの前提である。'),
    ],
    sources: [
      'WHO. China\'s latest SARS outbreak has been contained, but biosafety concerns remain. Update 7, 18 May 2004',
      'Lim PL et al. Laboratory-acquired severe acute respiratory syndrome. N Engl J Med 2004',
      'Pappas G. The Lanzhou Brucella leak: the largest laboratory accident in the history of infectious diseases? Clin Infect Dis 2022',
      'Smith RM et al. Fungal infections associated with contaminated methylprednisolone injections. N Engl J Med 2013',
      'WHO. Laboratory biosafety manual, 4th edition, 2020 (incident reporting and investigation)',
    ],
    dramatized: T('星槎生技、其人員、產品與所有文件皆為虛構，不影射任何真實公司。本章文件的內容，以及它是否為病因，隨隱藏的「真相包」而異；文件在每一個真相中都是真的。', 'Asterion Biosciences, its staff, its product and every document are invented and refer to no real company. What the document contains, and whether it is the cause, vary with the hidden truth package; in every truth the document is genuine.', 'アステリオン・バイオサイエンス、その職員、製品、すべての文書は架空であり、実在のいかなる企業も指していない。文書の内容と、それが原因かどうかは、隠された「真相パッケージ」によって変わる。ただし、どの真相においても文書は本物である。'),
  },
};
