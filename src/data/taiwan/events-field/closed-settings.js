// Field investigations I: respiratory clusters in closed settings. Craft notes are in the hints.
import { E, C } from '../dsl.js';

export const FIELD_CLOSED = [
  E('fd_cs_three_questions', '1-5', 'respiratory', { pov: 'investigator', tags: 'craft long-term-care', w: 1.6 },
    ['最先問的三個問題', 'The first three questions', '最初に聞く三つの質問'],
    ['長照機構，二十七床，四位住民發燒。帶我的學姐說，到任何一個群聚現場，先問三件事：第一個生病的是誰、哪一天；他們共用什麼；還有誰今天沒有來上班。\n\n主任先給了我一疊床位表，三十頁。學姐把它放到一邊，問：「上禮拜，有沒有人請假？」主任愣住了，說：「阿鳳，她咳了很久，說是過敏。」',
      'A long-term care home, twenty-seven beds and four residents with fever. My senior colleague says that on arriving at any cluster you ask three things: who fell ill first and on what day, what they share, and who has not come to work today.\n\nThe superintendent hands me thirty pages of bed charts. She puts them aside and asks: "Has anyone been off sick this week?" He stops. "A-Feng. She\'s had a cough for ages. She says it\'s her allergy."',
      '介護施設、二十七床、四人の入居者が発熱しています。先輩は、どんな集団感染の現場でも、まず三つを聞くと言います。最初に発病したのは誰で、いつか。何を共有しているか。そして、今日出勤していないのは誰か。\n\n施設長が病床の表を三十ページ差し出しました。先輩はそれを脇に置き、聞きます。「今週、休んでいる人は？」。施設長が止まりました。「阿鳳さんです。ずっと咳をしていて、アレルギーだと言っていました」。'],
    [
      C('afeng', ['先找阿鳳，再看床位表', 'Find A-Feng before reading the charts', '表より先に阿鳳さんを探す'], ['指標個案常常不在病人名單上', 'The index case is often not on the patient list', '指標症例は、患者名簿にいないことが多い'], 'data+5 asc:14@t trust+.02@t', { sets: 'fd_three_q' }),
      C('charts', ['先把三十頁讀完，建立時間序', 'Read all thirty pages first and build a timeline', '三十ページを読み、時系列を作る'], ['兩小時後，答案還是同一個名字', 'Two hours later the answer is the same name', '二時間後、答えは同じ名前でした'], 'data+3 burn+2'),
      C('swab', ['全機構先採檢再說', 'Swab everyone first and ask questions later', 'まず全員の検体を採る'], ['八十七支棉棒，沒有人問阿鳳為什麼咳', 'Eighty-seven swabs, and nobody asks why A-Feng is coughing', '綿棒八十七本。阿鳳さんの咳の理由は、誰も聞きませんでした'], 'data+2 burn+3 p(.4){seed+9@t}'),
    ]),

  E('fd_cs_cram_school', '1-5', 'respiratory', { pov: 'investigator', tags: 'school cram-school', w: 1.4 },
    ['補習班，三樓沒有窗', 'The cram school on the third floor has no windows', '塾の三階に窓はない'],
    ['南陽街的補習班，一間教室五十個高三生，一天四節，坐同樣的位子。兩位確診，座號相鄰。班主任說：「二氧化碳偵測器我們有，在櫃子裡。」\n\n家長群組已經在問是哪一班。還有十九天學測。',
      'A cram school: fifty pupils in their last year of secondary school, four periods a day, the same seats each time. Two are positive and sit next to each other. "We have a carbon dioxide meter," says the manager. "It\'s in the cupboard."\n\nThe parents\' chat group is already asking which class. The university entrance exam is nineteen days away.',
      '塾の教室に、高校三年生が五十人。一日四コマ、座席はいつも同じです。二人が陽性で、席は隣同士。「二酸化炭素の測定器はあります。戸棚の中に」と教室長が言いました。\n\n保護者のグループでは、どのクラスかと話題になっています。大学入試まで、あと十九日です。'],
    [
      C('co2', ['把偵測器拿出來，依數值決定匡列範圍與換氣', 'Take the meter out, and let the readings set both the ventilation and the range of contacts', '測定器を出し、数値で換気と接触者の範囲を決める'], ['一千八百 ppm。全班都算接觸者', 'Eighteen hundred ppm. The whole class counts', '千八百ppm。クラス全員が接触者です'], 'data+5 npi:schools:1:10@t trust+.02@t', { sets: 'fd_co2' }),
      C('seats', ['依座位表匡列前後左右各一排', 'List one row each way from the two seats', '座席表に従い、前後左右一列を接触者とする'], ['第三位個案坐在第五排', 'The third case sits in row five', '三人目の患者は、五列目に座っていました'], 'data+2 npi:schools:1:7@t p(.4){seed+8@t}'),
      C('exam', ['維持上課，加強通風與口罩，每日量體溫', 'Keep the classes, open the windows, masks and daily temperatures', '授業は続け、換気とマスク、毎日の検温'], ['十九天，每天早上五十支額溫槍', 'Nineteen days, fifty foreheads every morning', '十九日間、毎朝五十人の額を測ります'], 'npi:masks:2:19@t econ+.001@t data+1'),
    ]),

  E('fd_cs_barracks', '1-5', 'respiratory', { pov: 'epi_physician', tags: 'military barracks', w: 1.3 },
    ['寢室，上下舖，四十八人', 'Forty-eight men, bunk beds, one room', '四十八人、二段ベッド、一部屋'],
    ['部隊來電，一個連隊十一人發燒。軍醫很配合，但是所有名單都要層層核准。我問寢室怎麼睡，輔導長立刻畫給我：上下舖，頭對頭。\n\n週五有人要放假回家，其中三位家裡有長輩。隊職官問我：「可不可以明天再公布？今天有長官來視察。」',
      'A call from a unit: eleven men in one company have fevers. The medical officer is helpful, but every list needs approval at three levels. I ask how the rooms are arranged, and an officer draws it at once: bunks, head to head.\n\nOn Friday men go home on leave, and three of them live with elderly relatives. "Could it be announced tomorrow?" asks the duty officer. "We have an inspection today."',
      '部隊から連絡。一個中隊で十一人が発熱しています。軍医は協力的ですが、名簿はどれも三段階の決裁が要ります。寝室の配置を聞くと、幹部がすぐ描いてくれました。二段ベッド、頭と頭が向かい合う形です。\n\n金曜には外出で帰省する隊員がいて、うち三人は高齢の家族と同居しています。当直幹部が聞きました。「公表は明日でもいいですか。今日は上官の視察があるので」。'],
    [
      C('leave', ['今天就處理返家問題：採檢後才放假，陽性者留營照護', 'Deal with the leave today: tests before anyone goes, and care for the positive on base', '帰省の問題を今日処理する。検査後に外出、陽性者は隊内で療養'], ['視察延期了。沒有人提起這件事', 'The inspection is postponed. No one mentions it', '視察は延期になりました。誰もそのことには触れません'], 'asc:14@t data+4 trust+.02@t', { sets: 'fd_leave_first' }),
      C('room', ['先換寢室配置：頭腳相反、隔床', 'Change the room first: head to foot, every other bunk', 'まず寝室を変える。頭と足を互い違いに、ベッドは一つおきに'], ['很簡單的事，沒有人想過', 'A simple thing that no one had thought of', '簡単なことですが、誰も考えていませんでした'], 'npi:hygiene:2:14@t data+2 p(.25){seed+6@t}'),
      C('channel', ['等公文核准名單', 'Wait for the list to be approved', '名簿の決裁を待つ'], ['週五下午，三位阿公在客廳等孫子回來', 'On Friday afternoon three grandfathers wait in their living rooms', '金曜の午後、三人の祖父が居間で孫を待っていました'], 'data+1 seed+12@r'),
    ]),

  E('fd_cs_prison', '2-5', 'respiratory contact', { pov: 'investigator', tags: 'prison', w: 1.3 },
    ['舍房、工場、接見室', 'Cells, workshop, visiting room', '居室、工場、面会室'],
    ['監所一百八十人的舍房區，三位收容人發燒。移監、接見、外醫，三條路都通外面。戒護科長說，隔離只能在獨居房，而獨居房也是懲罰用的房間。\n\n一位收容人小聲跟我說：「我不敢講我不舒服，講了就要關那裡。」',
      'A prison wing of a hundred and eighty, and three inmates with fever. Transfers, visits and outside hospital trips all lead beyond the walls. The security chief says isolation can only be in the single cells, which are also the punishment cells.\n\nOne man says quietly: "I don\'t say when I feel ill. If I do, that\'s where I go."',
      '収容者百八十人の区画で、三人が発熱しました。移送、面会、外部受診、どれも外につながる道です。警備の課長は、隔離できるのは単独室だけだと言います。その部屋は、懲罰にも使われます。\n\n一人の収容者が小声で言いました。「体調が悪くても言いません。言ったら、あそこに入れられるから」。'],
    [
      C('ward', ['把一間工場改成照護區，不扣探視與購物', 'Turn a workshop into a care area, with visits and purchases unaffected', '工場の一つを療養区域に変え、面会や購買は制限しない'], ['第二天，自己來報告不舒服的有十一位', 'Next day eleven men come forward to say they feel ill', '翌日、自分から体調不良を申し出た人が十一人いました'], 'data+6 asc:21@t trust+.03@t surge:14@t', { cost: [1, 0], sets: 'fd_tell_safely' }),
      C('video', ['接見改視訊，移監暫停', 'Visits by video and no transfers', '面会はビデオに、移送は停止'], ['有人兩年沒有看過孩子，螢幕很小', 'A man who has not seen his child for two years looks at a small screen', '二年子どもに会っていない人が、小さな画面を見つめます'], 'npi:gatherings:2:14@t data+2 trust-.02@t'),
      C('single', ['依規定送獨居房隔離', 'Isolate in the single cells, as the rules provide', '規定どおり単独室に隔離する'], ['之後兩週，沒有人再發燒。報告上是這樣寫的', 'For two weeks after that no one has a fever. That is what the report says', 'その後二週間、発熱者はゼロ。報告書には、そう書かれています'], 'data-4 p(.6){seed+20@t}'),
    ]),

  E('fd_cs_dorm_shifts', '2-5', 'respiratory', { pov: 'investigator', tags: 'dormitory migrant', w: 1.4 },
    ['一張床，兩個人', 'One bed, two people', '一つのベッドに二人'],
    ['電子廠宿舍，名冊上一間四人，實際上八個人輪流睡，日夜班剛好錯開。這不是誰在說謊，是宿舍不夠。\n\n枕頭套的數量、鞋櫃的鞋、牙刷杯裡的牙刷，都說八。仲介在旁邊一直說「名冊是四人」，而那四個人的名字，他念得很順。',
      'A factory dormitory. The register says four to a room. In fact eight sleep in turns, day shift and night shift neatly out of phase. Nobody is lying. There are not enough rooms.\n\nThe pillowcases, the shoes in the rack and the brushes in the cup all say eight. The broker keeps repeating that the register says four, and reads those four names very fluently.',
      '電子工場の寮。名簿では一部屋四人ですが、実際は八人が交代で眠っています。日勤と夜勤が、ちょうど入れ替わるのです。誰も嘘をついていません。部屋が足りないのです。\n\n枕カバーの数、靴箱の靴、コップの歯ブラシ。どれも八を示します。仲介業者は「名簿は四人です」と繰り返し、その四人の名前をすらすら読み上げました。'],
    [
      C('count', ['以牙刷和鞋子為準，請廠方另闢空間', 'Count brushes and shoes, and ask the plant for more space', '歯ブラシと靴で数え、別の場所を用意してもらう'], ['廠方當天租下一層旅館', 'The company takes a hotel floor that day', '会社はその日のうちに、ホテルの一フロアを借りました'], 'data+5 asc:14@t surge:14@t trust+.02@t', { sets: 'fd_count_brushes' }),
      C('interp', ['請獨立通譯，單獨訪談', 'Bring an independent interpreter and talk to people alone', '独立した通訳を頼み、一人ずつ話を聞く'], ['他們說的第一件事，不是床', 'The first thing they mention is not the beds', '最初に話したのは、ベッドのことではありませんでした'], 'data+4 trust+.04@t burn+1', { cost: [1, 0] }),
      C('list', ['依名冊匡列四人', 'List the four on the register', '名簿どおり四人を接触者とする'], ['另外四個人今天照常上夜班', 'The other four work the night shift as usual', '残りの四人は、いつもどおり夜勤に入りました'], 'data-3 seed+14@t'),
    ]),

  E('fd_cs_case_def', '2-5', 'respiratory', { pov: 'epi_physician', tags: 'craft case-definition', w: 1.5 },
    ['把定義收緊，還是放寬', 'Tighten the definition, or loosen it', '定義を狭めるか、広げるか'],
    ['機構群聚第五天。原本的定義是「發燒且咳嗽」，照這個定義，十一人。護理長說，老人家很多不發燒，只是不吃飯、不講話、跌倒。\n\n如果把定義放寬到「任何急性變化」，會變成二十九人，其中一部分是別的病。收緊，會漏掉真的；放寬，會關到無辜的人。',
      'Day five of a cluster in a care home. The definition is "fever and cough," which gives eleven. The head nurse says that many old people have no fever: they stop eating, stop talking, fall over.\n\nLoosen it to "any acute change" and it becomes twenty-nine, some of whom have something else. Tighten and you miss real cases; loosen and you confine people who are not ill.',
      '施設の集団感染、五日目。症例定義は「発熱かつ咳」で、該当は十一人。看護師長は、お年寄りは熱が出ないことが多く、食べない、話さない、転ぶ、と言います。\n\n「急な変化すべて」に広げれば二十九人になりますが、一部は別の病気です。狭めれば本当の患者を逃し、広げれば病気でない人を閉じ込めます。'],
    [
      C('two', ['用兩層定義：確定與疑似分開統計，行動按疑似', 'Use two layers: confirmed and suspected counted apart, but act on suspected', '二層にする。確定と疑いを分けて数え、行動は疑いに合わせる'], ['報告上兩個數字，決策只看大的那個', 'Two numbers in the report. Decisions follow the larger', '報告書には二つの数字。判断は、大きいほうに従います'], 'data+6 asc:14@t', { sets: 'fd_two_layer' }),
      C('wide', ['放寬，先求不漏', 'Loosen it: miss no one', '広げる。取りこぼさないことを優先'], ['三位長輩其實是尿路感染，被隔離了十天', 'Three of them have urinary infections, and spend ten days isolated', '三人は実は尿路感染で、十日間隔離されました'], 'asc:21@t trust-.02@t burn+2'),
      C('tight', ['維持原定義，數字才能比較', 'Keep it as it is, so the numbers stay comparable', '定義は変えない。数字を比較できるように'], ['第九天，一位沒發燒的阿嬤走了', 'On day nine a grandmother who never had a fever dies', '九日目、熱の出なかったおばあさんが亡くなりました'], 'data+2 p(.5){trust-.04@t hcw-.02@t}'),
    ]),

  E('fd_cs_curve', '2-6', 'any', { pov: 'epi_physician', tags: 'craft epi-curve', w: 1.5 },
    ['流行曲線的形狀', 'The shape of the curve', '流行曲線のかたち'],
    ['白板上兩張圖。左邊：一個高聳的單峰，三天內全部發病；右邊：一波一波，間隔大約五天。\n\n實習的學弟問哪一張比較嚴重。學姐說，這不是嚴重的問題，是問法的問題：左邊要去找那一餐、那一場、那一池水；右邊要去找人與人之間的鏈。我們手上的這一張，中間還有一個小尾巴。',
      'Two charts on the whiteboard. On the left a single tall peak, everyone ill within three days. On the right, waves about five days apart.\n\nThe trainee asks which is worse. It is not a question of worse, says my senior; it is a question of what to ask. The left sends you looking for one meal, one gathering, one tank of water. The right sends you looking for a chain of people. The chart we have has a small tail as well.',
      'ホワイトボードに図が二枚。左は高い単峰で、三日以内に全員が発病。右は五日ほどの間隔で、波が続きます。\n\n実習生が、どちらが重いのかと聞きました。重い軽いではなく、問いの違いだと先輩が答えます。左は、一回の食事、一つの集まり、一つの水槽を探せという形。右は、人から人への鎖を探せという形。手元の図には、さらに小さな尾がついていました。'],
    [
      C('tail', ['先追那個尾巴：它可能是第二代，也可能是別的來源', 'Go after the tail: it may be a second generation, or another source', '尾を追う。二次感染かもしれないし、別の感染源かもしれない'], ['尾巴是廚房的供應商，同一週送了兩家', 'The tail is the kitchen\'s supplier, who delivered to two places that week', '尾の正体は厨房の仕入れ先。その週、二か所に納品していました'], 'data+6 asc:14@t', { sets: 'fd_read_curve' }),
      C('point', ['當作單一來源，全力找那一餐', 'Treat it as a point source and hunt for the meal', '単一の感染源とみなし、その食事を探す'], ['找到了。尾巴還在長', 'You find it. The tail goes on growing', '見つかりました。尾は、まだ伸びています'], 'data+3 p(.4){seed+10@t}'),
      C('wait', ['再等三天，曲線會更清楚', 'Wait three days; the curve will be clearer', '三日待つ。曲線がはっきりする'], ['三天後非常清楚，也多了十四個人', 'In three days it is very clear, and fourteen people larger', '三日後、とてもはっきりしました。患者は十四人増えています'], 'data+4 seed+14@t'),
    ]),

  E('fd_cs_stop', '3-7', 'any', { pov: 'centre_director', tags: 'craft stop-tracing', w: 1.4 },
    ['什麼時候停止疫調', 'When to stop tracing', 'いつ疫学調査をやめるか'],
    ['每天八百例的時候，個案疫調的意義在哪裡？二十個人做到凌晨三點，只能完成兩百件，而且多半是已經知道的。\n\n學姐說，疫調從來不只是為了「找到」。它也會告訴我們哪一種場所在起火。但是現在，我們二十個人，每天在重複同一句開場白。',
      'At eight hundred cases a day, what is individual tracing for? Twenty people working until three in the morning can finish two hundred, and most of those tell us what we already know.\n\nTracing was never only about finding people, says my senior. It also tells us what kind of place is burning. But right now twenty of us repeat the same opening sentence all night.',
      '一日八百例になったとき、個別の疫学調査に何の意味があるのでしょう。二十人が午前三時まで働いて二百件、その多くは、すでにわかっていることです。\n\n調査は「見つける」ためだけのものではない、と先輩は言います。どんな場所が燃えているかも教えてくれる、と。けれど今、二十人が一晩中、同じ最初の一言を繰り返しています。'],
    [
      C('sample', ['改為抽樣深度疫調：每天三十件做到底，其餘自主回報', 'Switch to sampling: thirty deep interviews a day, the rest self-reported', '抽出に切り替える。毎日三十件を徹底的に、残りは自己申告'], ['三十件看得見的，比八百件看不見的多', 'Thirty you can see tell you more than eight hundred you cannot', '見える三十件は、見えない八百件より多くを語ります'], 'data+6 burn-6 surv.sentinel+1', { sets: 'fd_sampling' }),
      C('target', ['只做高風險場域：機構、醫院、工廠宿舍', 'Trace only high-risk settings: care homes, hospitals, dormitories', '高リスクの場だけ調査する。施設、病院、寮'], ['其他的，我們只知道數字', 'Of the rest we know only the number', 'ほかについて、わかるのは数字だけです'], 'data+4 burn-4 asc:21@r'),
      C('all', ['全部都做，人力不夠就加班', 'Do them all, and work longer to make up the gap', 'すべてやる。足りなければ残業する'], ['第十一天，有人在電話裡睡著了', 'On day eleven someone falls asleep mid-call', '十一日目、電話をしながら眠ってしまった人がいました'], 'burn+9 data+1 hcw-.03@r'),
    ]),

  E('fd_cs_my_safety', '2-6', 'respiratory contact', { pov: 'investigator', tags: 'craft safety', w: 1.3 },
    ['我自己的那一格', 'The box with my own name in it', '自分の名前が入る欄'],
    ['機構裡的走廊很窄，防護衣穿了五個小時，護目鏡起霧。脫的時候，手套外層勾到，口罩跟著歪了半秒。沒有人看見。\n\n今天晚上回家，我媽七十九歲，會坐在客廳等我吃宵夜。我的名字可以填在「接觸者」那一欄，也可以不填。沒有人會知道。',
      'The corridors are narrow, and I have been in the suit for five hours with my goggles fogged. Taking it off, the outer glove catches and my mask slips for half a second. Nobody sees.\n\nTonight my mother, who is seventy-nine, will be in the living room waiting to eat with me. I can write my own name in the contacts column, or not. Nobody would know.',
      '施設の廊下は狭く、防護服を着て五時間、ゴーグルは曇っています。脱ぐとき、外側の手袋が引っかかり、マスクが半秒ずれました。誰も見ていません。\n\n今夜、七十九歳の母が居間で夜食を一緒に食べようと待っています。接触者の欄に自分の名前を書くこともできるし、書かないこともできます。誰にもわかりません。'],
    [
      C('write', ['寫上去，今晚住宿舍，打電話回家', 'Write it in, sleep at the dormitory and ring home', '書く。今夜は宿舎に泊まり、家に電話する'], ['她在電話裡說，宵夜她會冰起來', 'She says on the phone that she will keep the supper in the fridge', '母は電話で「夜食は冷蔵庫に入れておく」と言いました'], 'hcw+.02@r data+3 trust+.01@t', { sets: 'fd_own_name' }),
      C('rule', ['提案：脫裝備一律兩人互相檢查', 'Propose it as a rule: no one takes equipment off alone', '提案する。防護具の脱衣は必ず二人一組で'], ['第一週，就互相抓到十九次', 'In the first week they catch each other nineteen times', '最初の一週間で、互いに十九回見つけ合いました'], 'hcw+.04@r supply-1 data+2', { sets: 'fd_own_name' }),
      C('skip', ['半秒而已，不寫', 'Half a second. Leave it out', '半秒だけだ。書かない'], ['九天後，我媽開始咳嗽', 'Nine days later my mother begins to cough', '九日後、母が咳をし始めました'], 'p(.3){hcw-.05@r trust-.03@t}{burn+2}'),
    ]),

  E('fd_cs_report', '3-7', 'any', { pov: 'investigator', tags: 'craft report uncertainty', w: 1.3 },
    ['報告裡的「可能」', 'The word "probably" in the report', '報告書の「おそらく」'],
    ['疫調報告第四頁，結論那一段。證據支持是中央廚房，但是沒有找到病原，環境檢體全陰性，而且有兩位沒吃那一餐的人也病了。\n\n長官在群組裡問：「所以到底是不是？」如果寫得太肯定，廚房會被處分；如果寫得太模糊，沒有人會改任何事情。',
      'Page four of the report, the paragraph with the conclusion. The evidence points to the central kitchen, but nothing has been isolated, the environmental samples are all negative, and two people who did not eat that meal also fell ill.\n\n"So was it or wasn\'t it?" asks a superior in the chat. Write it too firmly and the kitchen is punished. Write it too vaguely and nothing changes anywhere.',
      '調査報告の四ページ目、結論の段落です。証拠は中央調理場を指していますが、病原体は検出されず、環境検体はすべて陰性、しかもその食事をとっていない二人も発病しています。\n\n上司がグループで聞きます。「で、結局そうなの？」。断定すれば調理場が処分され、ぼかせば、どこも何も変えません。'],
    [
      C('both', ['寫「高度可能」，並列出三項不確定與各自的意義', 'Write "highly probable," and list three uncertainties and what each would mean', '「可能性が高い」と書き、三つの不確かさと、その意味を並べる'], ['廚房照著那三項改了兩項。第三項要花錢', 'The kitchen fixes two of the three. The third costs money', '調理場は三つのうち二つを直しました。三つ目には、お金がかかります'], 'data+6 cred+.02 trust+.02@t', { sets: 'fd_honest_report' }),
      C('firm', ['寫「確認」，才能要求改善', 'Write "confirmed," so that changes can be required', '「確認された」と書く。そうでなければ改善を求められない'], ['三個月後，另一家廚房出事，沒有人記得那兩位沒吃的人', 'Three months later another kitchen fails, and no one remembers the two who did not eat', '三か月後、別の調理場で事故が起きました。食べなかった二人のことは、誰も覚えていません'], 'asc:14@t cred-.02 data-2'),
      C('soft', ['寫「尚無法確認」', 'Write "not established"', '「確認できなかった」と書く'], ['報告歸檔。廚房的冰箱還是那一台', 'Filed. The kitchen keeps the same refrigerator', '報告書は保管されました。調理場の冷蔵庫は、同じままです'], 'data+1 p(.4){seed+12@r}'),
    ]),
];
