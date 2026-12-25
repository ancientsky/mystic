// Taiwan, 1984: vaccinating every newborn against a cancer, and waiting twenty years to find out whether it worked.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, doc, table, timeline } from '../dsl.js';

export default {
  id: 'cf.tw-hepb-1984', kind: 'historical', structure: 'gate',
  era: { year: 1984, place: T('臺灣', 'Taiwan', '台湾'), lat: 23.7, lon: 120.9 },
  title: T('二十年後才知道答案', 'An Answer Twenty Years Away', '答えが出るのは二十年後'),
  subtitle: T('1984 年新生兒 B 型肝炎疫苗接種計畫', 'The newborn hepatitis B immunisation programme, 1984', '1984年 新生児B型肝炎ワクチン接種事業'),
  teaser: T(
    '你要替一群還沒出生的孩子，預防一種他們四十歲才會得的癌症。而且你必須在今年就做決定。',
    'You are to prevent, in children not yet born, a cancer they would develop at forty. And you must decide this year.',
    'まだ生まれていない子どもたちに、四十歳で発症する癌を予防しようというのです。しかも決断は今年しなければなりません。'),
  pov: T('衛生主管機關的防疫與政策規劃人員', 'A planner in the national health administration', '衛生当局の防疫・政策立案担当者'),
  difficulty: 4, minutes: 13, tags: ['hepatitis-b', 'vaccination', 'cancer-prevention', 'policy', 'taiwan', 'evaluation'],
  vars: { evidence: 0, trust: 0 },
  start: 'n.problem',
  nodes: {
    'n.problem': scene(T(
      '1980 年代初的臺灣，B 型肝炎帶原率高得驚人：成人中約每六、七人就有一位是帶原者。肝硬化與肝細胞癌是中壯年男性的主要死因之一。\n\n而研究顯示：帶原者裡有很大一部分，是在出生前後、或幼年時期感染的。',
      'In early 1980s Taiwan the hepatitis B carrier rate is remarkable: something like one adult in six or seven. Cirrhosis and liver cancer are among the leading causes of death in middle-aged men.\n\nAnd the research shows that a large share of carriers were infected around birth or in early childhood.',
      '1980年代初めの台湾で、B型肝炎のキャリア率は際立って高いものでした。成人のおよそ六、七人に一人です。肝硬変と肝細胞癌は中高年男性の主要な死因の一つでした。\n\nそして研究は、キャリアの多くが出生前後あるいは幼少期に感染していることを示していました。'),
    go('d.age'), { mood: 'calm', show: ['x.carrier'] }),
    'd.age': deduce('single', T('為什麼「幾歲感染」決定了一切？', 'Why does the age at infection decide everything?', 'なぜ「何歳で感染したか」がすべてを決めるのでしょうか。'), [
      ['dose', '因為嬰兒接觸到的病毒量比較大', 'Because infants are exposed to a larger dose of virus', '乳児はより多くのウイルスに曝されるから'],
      ['chronic', '因為感染年齡越小，變成慢性帶原的機率越高；成人感染多半會自行清除', 'Because the younger the age at infection, the higher the chance of becoming a chronic carrier; adults usually clear the virus', '感染時の年齢が低いほど慢性キャリアになる確率が高く、成人の感染は多くが自然に排除されるから'],
      ['vax', '因為疫苗只對嬰兒有效', 'Because the vaccine works only in infants', 'ワクチンは乳児にしか効かないから'],
    ], 'chronic', T(
      '周產期感染者成為慢性帶原的機率極高，而幼年感染的機率也遠高於成人。慢性帶原是日後肝硬化與肝癌的根源。\n\n所以阻斷的關鍵時刻，是出生後的幾小時。',
      'Infection around birth very often becomes chronic, and infection in early childhood far more often than in adults. Chronic carriage is the root of later cirrhosis and liver cancer.\n\nSo the moment at which to intervene is the first hours after birth.',
      '周産期の感染は高い確率で慢性化し、幼少期の感染も成人よりはるかに慢性化しやすいものです。慢性キャリアが、のちの肝硬変と肝癌の源になります。\n\nしたがって断ち切るべき時点は、出生後の数時間です。'), 'n.decide'),
    'n.decide': scene(T(
      '會議室裡的爭論很實際：\n\n疫苗是血漿衍生的，來自帶原者的血漿，雖經去活化處理，社會接受度未知。\n成本很高，而效益要二、三十年後才看得到。\n沒有任何國家做過全國性的新生兒全面接種。',
      'The argument in the room is practical.\n\nThe vaccine is plasma-derived, made from carriers\' plasma and inactivated, and public acceptance is unknown.\nThe cost is high and the benefit will not be visible for twenty or thirty years.\nNo country has ever vaccinated all its newborns.',
      '会議室での議論は現実的です。\n\nワクチンは血漿由来で、キャリアの血漿から作られ不活化処理を経ていますが、社会の受け入れは未知数です。\n費用は大きく、便益が見えるのは二、三十年先です。\nどの国も新生児全員への接種を行ったことがありません。'),
    [
      pick('go', 'n.mother', T('推動全面新生兒接種，並從一開始就設計好長期評估', 'Go ahead with universal newborn vaccination, and design the long-term evaluation from the start', '新生児への全面接種を進め、長期評価を初めから設計に組み込む'), { add: { evidence: 2 } }),
      pick('target', 'n.mother', T('只對帶原母親的新生兒接種', 'Vaccinate only babies of carrier mothers', 'キャリアの母から生まれた新生児にのみ接種する'), { add: { evidence: 1 } }),
    ], { mood: 'tension' }),
    'n.mother': scene(T(
      '要辨認哪些母親是高傳染性帶原者，需要產前檢驗。這意味著：全國孕婦的 B 型肝炎表面抗原與 e 抗原篩檢。\n\n產科醫師問：驗出來又怎樣？我要跟產婦說什麼？',
      'Finding which mothers are highly infectious carriers means antenatal testing: surface antigen and e antigen screening for pregnant women nationwide.\n\nThe obstetricians ask what the result is for. What am I to tell the mother?',
      '高い感染性を持つキャリアの母を見分けるには、妊婦健診での検査、すなわち全国の妊婦に対するHBs抗原・HBe抗原の検査が必要です。\n\n産科医は問います。調べてどうするのか。産婦に何と言えばよいのか。'),
    go('d.ppx'), { show: ['x.ppx'] }),
    'd.ppx': deduce('multi', T('對高傳染性帶原母親所生的新生兒，正確的處置包含哪些？（可複選）', 'For a baby born to a highly infectious carrier mother, what is correct? (Select all that apply)', '感染性の高いキャリアの母から生まれた新生児への正しい対応はどれでしょうか（複数選択）。'), [
      ['hbig', '出生後儘早給予 B 型肝炎免疫球蛋白', 'Hepatitis B immunoglobulin as soon as possible after birth', '出生後できるだけ早期にB型肝炎免疫グロブリンを投与する'],
      ['vax', '出生後儘早接種第一劑疫苗，並完成後續劑次', 'The first dose of vaccine as soon as possible after birth, and completion of the series', '出生後できるだけ早期に初回接種を行い、以降の回数を完了する'],
      ['follow', '後續追蹤其血清學結果，確認是否成功保護', 'Serological follow-up to confirm that protection succeeded', '血清学的に追跡し、防御が成立したか確認する'],
      ['nobf', '禁止哺乳', 'Forbid breastfeeding', '授乳を禁止する'],
    ], ['hbig', 'vax', 'follow'], T(
      '在適當的免疫預防下，母乳哺育並非禁忌。時間才是關鍵：免疫球蛋白與第一劑疫苗越早越好，因為病毒與免疫正在賽跑。\n\n「驗出來要怎麼處置」必須在開始篩檢之前就回答清楚，否則篩檢只會製造焦慮。',
      'With proper immunoprophylaxis, breastfeeding is not contraindicated. Timing is what matters: immunoglobulin and the first dose as early as possible, because the virus and the immune response are racing each other.\n\nWhat to do with a positive result must be settled before screening begins, or screening only manufactures anxiety.',
      '適切な免疫予防のもとでは、母乳育児は禁忌ではありません。重要なのは時間です。免疫グロブリンと初回接種は早いほどよい。ウイルスと免疫が競走しているからです。\n\n「陽性と出たらどうするか」は検査を始める前に答えておかねばなりません。さもないと検査は不安を作るだけです。'), 'n.plasma'),
    'n.plasma': scene(T(
      '血漿衍生疫苗的疑慮浮上檯面：來源是帶原者的血漿，而那幾年國際上正因為另一種經血液傳播的病毒而人心惶惶。\n\n技術上，製程包含多重去活化步驟。但「技術上安全」與「家長願意讓剛出生的孩子接種」是兩件事。',
      'Doubts about the plasma-derived vaccine surface: it comes from carriers\' plasma, and these are the years in which another blood-borne virus is frightening the world.\n\nTechnically the process includes several inactivation steps. But technically safe and a parent willing to let a newborn be injected are two different things.',
      '血漿由来ワクチンへの懸念が表に出ます。原料はキャリアの血漿であり、折しも別の血液媒介ウイルスが世界を不安にしていた時期でした。\n\n技術的には製造工程に複数の不活化段階があります。しかし「技術的に安全」と「親が生まれたばかりの子に接種させる気になる」は別のことです。'),
    [
      pick('explain', 'n.rollout', T('公開製程與安全性資料，並由產兒科第一線醫師說明', 'Publish the process and the safety data, and let the obstetricians and paediatricians explain it at the bedside', '製造工程と安全性のデータを公開し、産科・小児科の第一線の医師から説明してもらう'), { add: { trust: 2 } }),
      pick('quiet', 'n.rollout', T('低調推動，不多做說明', 'Proceed quietly without much explanation', '多くを説明せず、静かに進める'), { add: { trust: -2 } }),
    ], { mood: 'tension' }),
    'n.rollout': scene(T(
      '1984 年七月，計畫開始，先從帶原母親的新生兒做起，再逐步擴及所有新生兒與學齡前兒童。\n\n實務上的障礙很具體：有些嬰兒在小診所出生、有些在家中出生、有些家庭在接種第二劑之前就搬家了。',
      'In July 1984 the programme begins, first with the babies of carrier mothers and then widening to all newborns and preschool children.\n\nThe practical obstacles are concrete: some babies are born in small clinics, some at home, and some families move house before the second dose.',
      '1984年7月、事業が始まります。まずキャリアの母から生まれた新生児を対象とし、順次すべての新生児と就学前児へ広げていきました。\n\n実務上の障害は具体的です。小さな診療所で生まれる子、自宅で生まれる子、二回目の接種の前に引っ越す家庭。'),
    [
      pick('card', 'n.cost', T('建立接種紀錄與追蹤機制，讓每個孩子的劑次都看得到', 'Build records and follow-up so that every child\'s doses can be seen', '接種記録と追跡の仕組みをつくり、各児の接種回数が見えるようにする'), { add: { evidence: 2, trust: 1 } }),
      pick('push', 'n.cost', T('衝第一劑涵蓋率，後續劑次交給家長', 'Push coverage of the first dose and leave the rest to parents', '初回接種率を上げ、以降は保護者に任せる')),
    ], { mood: 'tension' }),
    'n.cost': scene(T(
      '財政單位要一份數字：這個計畫要花多少錢，省下多少錢。\n\n困難在於，省下的錢出現在二、三十年後的醫院帳單裡，而花的錢是今年的預算。',
      'The finance ministry wants figures: what the programme costs and what it saves.\n\nThe difficulty is that the savings appear in hospital bills twenty or thirty years hence, and the cost is in this year\'s budget.',
      '財政当局が数字を求めます。この事業にいくらかかり、いくら節約できるのか。\n\n難しいのは、節約が二、三十年後の病院の請求書に現れるのに対し、費用は今年度の予算だという点です。'),
    [
      pick('model', 'n.watch', T('提出長期成本效益推估，並說明不確定性區間', 'Present a long-run cost-effectiveness estimate, with its range of uncertainty', '長期の費用対効果の推計を示し、不確実性の幅も説明する'), { add: { evidence: 1, trust: 1 } }),
      pick('moral', 'n.watch', T('只訴諸道德理由', 'Argue on moral grounds alone', '道義的な理由のみを訴える')),
    ], { mood: 'tension' }),
    'n.watch': scene(T(
      '然後是最難的部分：等待。\n\n接種計畫的效果要看什麼指標？帶原率？抗體陽性率？肝癌發生率？前兩者幾年內就看得到，最後一個要等二、三十年。',
      'Then the hardest part: waiting.\n\nBy what measure is the programme judged? Carrier rate? Antibody positivity? Liver cancer incidence? The first two can be seen within a few years. The last takes twenty or thirty.',
      '次が最も難しい部分です。待つこと。\n\n事業の効果を何で測るか。キャリア率か、抗体陽性率か、肝癌の発生率か。前の二つは数年で見えますが、最後の一つには二、三十年かかります。'),
    go('d.eval'), { show: ['x.indicators'] }),
    'd.eval': deduce('order', T('把評估指標依「能看到結果的時間」由早到晚排序', 'Put the measures in order, from the soonest result to the latest', '結果が見えるまでの時間が短い順に並べてください'), [
      ['cancer', '兒童與青少年肝細胞癌發生率', 'Hepatocellular carcinoma incidence in children and adolescents', '小児・青年期の肝細胞癌の発生率'],
      ['cover', '接種涵蓋率與完成率', 'Coverage and completion of the schedule', '接種率と完了率'],
      ['carrier', '兒童 B 型肝炎帶原率', 'Carrier rate in children', '小児のB型肝炎キャリア率'],
    ], ['cover', 'carrier', 'cancer'], T(
      '好的公共衛生計畫會同時盯三種指標：做了沒有（過程）、有沒有效（中間結果）、最終影響（疾病負擔）。只看第一種，會以為自己成功；只等第三種，會在中途失去支持。',
      'A sound programme watches three kinds of measure at once: whether it was done (process), whether it worked (intermediate outcome), and the final burden of disease. Watch only the first and you will think you have succeeded; wait only for the third and you will lose support along the way.',
      '優れた公衆衛生事業は三種類の指標を同時に見ます。実施できたか（過程）、効いたか（中間結果）、最終的な疾病負担はどうか。最初だけを見れば成功したつもりになり、最後だけを待てば途中で支持を失います。'), 'n.fail'),
    'n.fail': scene(T(
      '追蹤資料顯示，仍有少數高傳染性帶原母親所生的孩子，儘管完整接種，仍成為帶原者。\n\n這不是計畫失敗，而是任何介入都會有殘餘風險。重要的是：你要不要把這件事說出來。',
      'The follow-up shows that a few children of highly infectious carrier mothers become carriers despite completing the schedule.\n\nThat is not a failed programme; every intervention leaves a residual risk. The question is whether you say so.',
      '追跡データは、感染性の高いキャリアの母から生まれた子のうち少数が、完全に接種してもキャリアになることを示します。\n\nこれは事業の失敗ではなく、どの介入にも残余リスクがあるということです。問題は、それを公に述べるかどうかです。'),
    [
      pick('say', 'n.result', T('公開殘餘風險與後續追蹤建議，讓臨床端知道要追蹤什麼', 'Publish the residual risk and the follow-up advice, so clinicians know what to watch', '残余リスクと追跡の助言を公表し、臨床側が何を追うべきか分かるようにする'), { add: { trust: 1, evidence: 1 } }),
      pick('hide', 'n.result', T('不強調，以免影響接種意願', 'Keep quiet, lest uptake suffer', '接種意欲に響かぬよう強調しない'), { add: { trust: -1 } }),
    ], { mood: 'tension' }),
    'n.result': scene(T(
      '結果陸續出來。\n\n兒童的帶原率大幅下降。接著，1997 年一篇發表在新英格蘭醫學期刊的研究顯示：6 至 14 歲兒童的肝細胞癌年發生率，從計畫前的每十萬人 0.70，降到 0.57，再降到 0.36。\n\n這是人類第一次用疫苗證明可以預防一種癌症。',
      'The results come in.\n\nThe carrier rate among children falls steeply. Then, in 1997, a paper in the New England Journal of Medicine reports that the annual incidence of hepatocellular carcinoma in children aged 6 to 14 fell from 0.70 per 100,000 before the programme to 0.57 and then 0.36.\n\nIt is the first demonstration in human history that a vaccine can prevent a cancer.',
      '結果が次々に出てきます。\n\n小児のキャリア率が大きく下がります。そして1997年、ニューイングランド・ジャーナル・オブ・メディシン誌の論文が、6〜14歳の肝細胞癌の年間発生率が事業開始前の10万人あたり0.70から0.57、さらに0.36へ低下したと報告しました。\n\nワクチンで癌を予防できることを人類が初めて示した瞬間です。'),
    [
      pick('a', 'e.proof', T('讀完最後一行', 'Read the last line', '最後の一行まで読む'), { requires: [gte('evidence', 4), gte('trust', 2)] }),
      pick('b', 'e.works', T('讀完最後一行', 'Read the last line', '最後の一行まで読む'), { requires: [gte('evidence', 4), lt('trust', 2)] }),
      pick('b2', 'e.works', T('讀完最後一行', 'Read the last line', '最後の一行まで読む'), { requires: [lt('evidence', 4), gte('trust', 2)] }),
      pick('c', 'e.unknown', T('讀完最後一行', 'Read the last line', '最後の一行まで読む'), { requires: [lt('evidence', 4), lt('trust', 2)] }),
    ], { mood: 'hope', show: ['x.hcc', 'x.timeline'] }),
    'e.proof': ending('e.proof', 'triumphant', T('證明', 'The Proof', '証明'), T(
      '因為從第一天就建立了接種紀錄、血清學追蹤與癌症登記的連結，你們不只做了一件好事，還能證明它是好事。\n\n這個證據被其他國家引用，世界衛生組織後來建議全球新生兒普遍接種 B 型肝炎疫苗。多年後的一場研討會上，一位年輕醫師問：「當年你們怎麼有把握？」\n\n你說：我們沒有把握。我們只是把能夠事後驗證的設計，放進了計畫裡。',
      'Because records, serological follow-up and the cancer registry were linked from the first day, you did not merely do a good thing. You could prove it.\n\nThe evidence is cited by other countries, and WHO later recommends universal infant hepatitis B vaccination worldwide. Years afterwards a young doctor at a conference asks how you could be so certain.\n\nYou say: we were not certain. We only built into the programme the means of finding out afterwards.',
      '初日から接種記録、血清学的追跡、癌登録を結びつけていたため、良いことをしただけでなく、それが良いことだったと証明できました。\n\nこの証拠は各国に引用され、WHOはのちに全世界の乳児へのB型肝炎ワクチン接種を勧告します。何年ものち、研究会で若い医師が尋ねます。当時、どうして確信が持てたのですか。\n\nあなたは答えます。確信などありませんでした。ただ、あとから検証できる設計を計画の中に入れておいたのです。'), [fx('immunisationCoverage', 5), fx('evidence', 5), fx('trust', 3)]),
    'e.works': ending('e.works', 'bittersweet', T('有效，但說不清楚', 'It Worked, but It Could Not Be Shown', '効いたが、示せなかった'), T(
      '帶原率確實下降了，肝癌的發生率多年後也下降了。但因為紀錄分散、追蹤不完整，很難把下降歸功於這個計畫，也很難回答「哪一群孩子沒被保護到」。\n\n做得好而說不清楚，下一個計畫就要從零開始爭取預算。',
      'The carrier rate did fall, and years later so did liver cancer. But with scattered records and incomplete follow-up it is hard to attribute the fall to the programme, and harder to say which children were left unprotected.\n\nTo do well without being able to show it is to begin the next programme arguing for its budget from nothing.',
      'キャリア率は確かに下がり、何年ものちには肝癌も減りました。しかし記録が分散し追跡も不完全だったため、その低下を事業に帰することは難しく、「どの子が守られなかったか」にも答えられません。\n\nうまくやっても示せなければ、次の事業はまた一から予算を争うことになります。'), [fx('immunisationCoverage', 3)]),
    'e.unknown': ending('e.unknown', 'bittersweet', T('沒有被回答的問題', 'The Question Left Unanswered', '答えられなかった問い'), T(
      '疫苗打下去了，但沒有紀錄、沒有血清追蹤、也沒有好好對社會說明。幾年後出現關於疫苗來源的傳言，沒有資料可以回應；關於計畫成效的質疑，也只能靠推論。\n\n公共衛生計畫有兩個產出：健康，以及證據。少了後者，前者遲早會被懷疑。',
      'The vaccine was given, with no records, no serological follow-up and no proper explanation to the public. Years later a rumour about the source of the vaccine circulates and there is nothing to answer it with; questions about effectiveness can be met only with inference.\n\nA public health programme produces two things: health, and evidence. Without the second, the first will sooner or later be doubted.',
      'ワクチンは接種されましたが、記録も血清学的追跡もなく、社会への説明も十分ではありませんでした。数年後、ワクチンの由来についての噂が流れても答える資料がなく、有効性への疑問にも推論でしか応じられません。\n\n公衆衛生事業の産物は二つあります。健康と、証拠です。後者を欠けば、前者もいずれ疑われます。'), [fx('vaccineConfidence', -3), fx('evidence', -3)]),
  },
  exhibits: {
    'x.carrier': doc(T('為什麼是新生兒', 'Why newborns', 'なぜ新生児か'), T(
      '感染年齡與慢性化：周產期感染後成為慢性帶原的比例極高；幼兒期感染次之；成人期感染多數可自行清除。\n傳播途徑：母嬰垂直傳播、血液與體液接觸、家庭內水平傳播。\n後果：慢性帶原者終其一生有顯著比例發展為肝硬化或肝細胞癌。\n\n因此，介入的最佳時機是出生當下，而不是日後的任何一次門診。',
      'Age and chronicity: infection around birth becomes chronic in a very high proportion of cases; infection in early childhood less so; most adult infections are cleared.\nRoutes: mother-to-child, blood and body fluids, horizontal spread within households.\nConsequence: a substantial share of chronic carriers develop cirrhosis or hepatocellular carcinoma in the course of life.\n\nThe best moment to intervene is therefore the moment of birth, not any later clinic visit.',
      '感染年齢と慢性化：周産期の感染は非常に高い割合で慢性化し、幼少期はそれに次ぎ、成人期の感染は多くが自然に排除されます。\n経路：母子感染、血液・体液との接触、家庭内の水平伝播。\n帰結：慢性キャリアの相当割合が生涯のうちに肝硬変または肝細胞癌を発症します。\n\nしたがって介入の最適な時点は出生のその時であり、のちの外来受診ではありません。')),
    'x.ppx': table(T('新生兒處置原則（依母親狀態）', 'What is done for the newborn, by the mother\'s status', '母の状態に応じた新生児への対応'),
      [T('母親狀態', 'Mother\'s status', '母の状態'), T('新生兒處置', 'For the newborn', '新生児への対応'), T('後續', 'Afterwards', 'その後')], [
        [T('表面抗原陽性且 e 抗原陽性（高傳染性）', 'Surface antigen positive and e antigen positive (highly infectious)', 'HBs抗原陽性かつHBe抗原陽性（感染性が高い）'), T('儘早給予免疫球蛋白並接種第一劑疫苗', 'Immunoglobulin and the first dose as soon as possible', '早期に免疫グロブリンと初回接種'), T('完成疫苗劑次並做血清學追蹤', 'Complete the series, with serological follow-up', '接種を完了し、血清学的に追跡')],
        [T('表面抗原陽性、e 抗原陰性', 'Surface antigen positive, e antigen negative', 'HBs抗原陽性、HBe抗原陰性'), T('儘早接種第一劑疫苗（免疫球蛋白依指引評估）', 'First dose as soon as possible; immunoglobulin per guidance', '早期に初回接種（免疫グロブリンは指針に従い検討）'), T('完成疫苗劑次', 'Complete the series', '接種を完了')],
        [T('表面抗原陰性', 'Surface antigen negative', 'HBs抗原陰性'), T('依常規時程接種', 'Vaccinate on the routine schedule', '通常の時程で接種'), T('完成疫苗劑次', 'Complete the series', '接種を完了')]],
      T('教學用簡表；實際處置依主管機關最新指引。', 'A teaching summary; actual practice follows current official guidance.', '教育用の要約。実際の対応は所管機関の最新指針による。')),
    'x.indicators': doc(T('三層指標', 'Three layers of measure', '三層の指標'), T(
      '過程指標：涵蓋率、完成率、第一劑在出生後多少小時內完成。看得最快，但不等於有效。\n中間結果：兒童帶原率、抗體陽性率、母嬰阻斷失敗率。數年內可見。\n最終影響：肝硬化與肝細胞癌發生率、相關死亡率。需要數十年與癌症登記的串接。\n\n三層都要，而且要在計畫開始前就決定怎麼測量。',
      'Process: coverage, completion, how many hours after birth the first dose is given. Visible soonest, but not the same as effective.\nIntermediate outcome: carrier rate in children, antibody positivity, failures of mother-to-child prophylaxis. Visible within years.\nFinal impact: incidence of cirrhosis and hepatocellular carcinoma and the associated mortality. Needs decades and linkage to a cancer registry.\n\nAll three are required, and how they will be measured must be settled before the programme begins.',
      '過程指標：接種率、完了率、初回接種が出生後何時間以内に行われたか。最も早く見えますが、有効性と同義ではありません。\n中間結果：小児のキャリア率、抗体陽性率、母子感染予防の失敗率。数年で見えます。\n最終的影響：肝硬変・肝細胞癌の発生率と関連死亡率。数十年と癌登録との連結が必要です。\n\n三層すべてが必要で、測り方は事業開始前に決めておかねばなりません。')),
    'x.hcc': table(T('6–14 歲兒童肝細胞癌年平均發生率', 'Average annual incidence of hepatocellular carcinoma, ages 6–14', '6〜14歳の肝細胞癌の年平均発生率'),
      [T('期間', 'Period', '期間'), T('每十萬人', 'Per 100,000', '10万人あたり')], [
        ['1981–1986', '0.70'], ['1986–1990', '0.57'], ['1990–1994', '0.36']],
      T('資料來源：Chang 等人，1997 年。肝癌在兒童極為少見，須以全國登記資料累積多年才看得出變化。', 'Source: Chang et al., 1997. Liver cancer is very rare in children; only years of national registry data make the change visible.', '出典：Chang ら、1997年。小児の肝癌は極めてまれで、全国登録を何年も積み重ねて初めて変化が見えます。')),
    'x.timeline': timeline(T('一個世代', 'One generation', '一世代'), [
      [T('1984 年 7 月', 'July 1984', '1984年7月'), T('新生兒 B 型肝炎疫苗接種計畫開始', 'The newborn hepatitis B immunisation programme begins', '新生児B型肝炎ワクチン接種事業が開始')],
      [T('1986 年', '1986', '1986年'), T('接種對象擴及所有新生兒', 'Extended to all newborns', '対象をすべての新生児へ拡大')],
      [T('1990 年代', '1990s', '1990年代'), T('兒童帶原率顯著下降；血漿衍生疫苗轉為基因重組疫苗', 'Carrier rates in children fall markedly; plasma-derived vaccine replaced by recombinant', '小児のキャリア率が大きく低下。血漿由来から遺伝子組換えワクチンへ')],
      [T('1997 年', '1997', '1997年'), T('兒童肝細胞癌發生率下降的研究發表', 'The study on falling childhood liver cancer incidence is published', '小児肝細胞癌の発生率低下に関する研究が発表')],
      [T('其後', 'Since', 'その後'), T('世界衛生組織建議全球新生兒普遍接種', 'WHO recommends universal infant vaccination worldwide', 'WHOが全世界の乳児への普遍的接種を勧告')]]),
  },
  debrief: {
    history: T(
      '臺灣於 1984 年 7 月開始推行新生兒 B 型肝炎疫苗接種計畫，初期以帶原母親所生新生兒為對象，1986 年擴及所有新生兒，是全球最早的全國性新生兒 B 型肝炎接種計畫之一。計畫同時包含孕婦產前篩檢、高傳染性帶原母親新生兒給予免疫球蛋白、以及長期血清學與癌症登記追蹤。1997 年 Chang M-H 等人於新英格蘭醫學期刊發表研究，顯示 6–14 歲兒童的肝細胞癌年發生率由計畫前的每十萬人 0.70 降至 0.57，再降至 0.36，成為以疫苗預防人類癌症的首個群體證據。此後世界衛生組織建議各國實施新生兒普遍接種。',
      'Taiwan began its newborn hepatitis B immunisation programme in July 1984, at first for babies born to carrier mothers and from 1986 for all newborns: among the first nationwide newborn hepatitis B programmes anywhere. It included antenatal screening, immunoglobulin for babies of highly infectious carrier mothers, and long-term serological and cancer-registry follow-up. In 1997 Chang M-H and colleagues reported in the New England Journal of Medicine that the annual incidence of hepatocellular carcinoma in children aged 6–14 had fallen from 0.70 per 100,000 before the programme to 0.57 and then 0.36: the first population-level evidence that a vaccine can prevent a human cancer. WHO subsequently recommended universal infant vaccination.',
      '台湾は1984年7月に新生児B型肝炎ワクチン接種事業を開始しました。当初はキャリアの母から生まれた新生児を対象とし、1986年からはすべての新生児へ拡大しています。全国規模の新生児B型肝炎接種としては世界で最も早い部類に属します。事業には妊婦健診での検査、感染性の高いキャリアの母から生まれた新生児への免疫グロブリン投与、長期の血清学的追跡と癌登録との連結が組み込まれていました。1997年、Chang M-Hらはニューイングランド・ジャーナル・オブ・メディシン誌で、6〜14歳の肝細胞癌の年間発生率が事業前の10万人あたり0.70から0.57、さらに0.36へ低下したと報告し、ワクチンがヒトの癌を予防しうる最初の集団レベルの証拠となりました。WHOはのちに乳児への普遍的接種を勧告しています。'),
    lessons: [
      T('介入要放在生物學上最有效的時點：B 型肝炎是出生後的幾小時，不是日後的門診。', 'Place the intervention where biology makes it effective: for hepatitis B that is the hours after birth, not a later clinic visit.', '介入は生物学的に最も効く時点に置きます。B型肝炎では出生後の数時間であり、のちの外来ではありません。'),
      T('長期計畫必須在開始前就設計好評估方式，否則成效無法被證明，也無法被守護。', 'A long programme must have its evaluation designed before it starts, or its benefit can be neither shown nor defended.', '長期の事業は開始前に評価の設計を済ませておかねばなりません。さもなければ成果を示すことも守ることもできません。'),
      T('疫苗政策同時是科學問題與信任問題；來源與製程的疑慮必須被正面回答。', 'Vaccine policy is a question of trust as much as of science; doubts about source and process must be answered directly.', 'ワクチン政策は科学の問題であると同時に信頼の問題です。由来と製造工程への疑問には正面から答える必要があります。'),
    ],
    sources: ['Chang M-H et al. Universal hepatitis B vaccination in Taiwan and the incidence of hepatocellular carcinoma in children. N Engl J Med , 1997', 'Chen D-S. Hepatitis B vaccination: the key towards elimination and eradication of hepatitis B. J Hepatol 2009', '衛生福利部疾病管制署：B 型肝炎預防接種政策沿革', 'WHO. Hepatitis B vaccines: WHO position paper'],
    dramatized: T(
      '玩家角色、會議與所有對話為創作。本案描述的政策時序（1984 年起、1986 年擴及全體新生兒）依公開資料；「全球最早之一」是常見的描述，但不同國家的計畫起始與範圍定義不一，是否為「世界第一」應以原始文獻查證。肝癌發生率數值引自 1997 年發表研究；成人帶原率「約六至七人有一位」為當年常見引述的概略值，精確數字依調查年份與族群而異。',
      'The player, the meetings and all dialogue are invented. The policy chronology (from 1984, extended to all newborns in 1986) follows published sources; "among the first in the world" is the common description, but countries differ in when and how broadly their programmes began, and any claim to be first should be checked against primary sources. The liver cancer incidence figures are from the 1997 paper. The adult carrier rate of "one in six or seven" is the approximate figure commonly quoted at the time; precise values vary by survey year and population.',
      'プレイヤー、会議、すべての会話は創作です。政策の時系列（1984年開始、1986年に全新生児へ拡大）は公表資料によります。「世界で最も早い部類」は一般的な表現ですが、各国で事業の開始時期と対象範囲の定義が異なるため、「世界初」という主張は原典で確認すべきです。肝癌発生率の数値は1997年の論文によります。成人キャリア率「六、七人に一人」は当時よく引用された概数で、正確な値は調査年と対象集団により異なります。'),
  },
};
