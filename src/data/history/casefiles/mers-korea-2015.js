// Republic of Korea, May-July 2015: emergency rooms, "hospital shopping", and the price of not naming hospitals.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, doc, table, epi, links } from '../dsl.js';

export default {
  id: 'cf.mers-korea-2015', kind: 'historical', structure: 'gate',
  era: { year: 2015, place: T('韓國首爾與京畿道', 'Seoul and Gyeonggi, Republic of Korea', '韓国・ソウルと京畿道'), lat: 37.5665, lon: 126.978 },
  title: T('走廊上的推床', 'The Trolley in the Corridor', '廊下のストレッチャー'),
  subtitle: T('2015 年韓國 MERS', 'MERS in the Republic of Korea, 2015', '2015年 韓国のMERS'),
  teaser: T(
    '一個人在急診室走廊上待了兩天，之後有八十幾人因此感染。病毒沒有變，變的是它進入了一個「逛醫院」與陪病文化的醫療體系。',
    'One man spends two days in an emergency department corridor and more than eighty people are infected. The virus had not changed. What changed was that it entered a health system of hospital shopping and family caregiving.',
    '一人の男性が救急室の廊下で二日間を過ごし、八十人以上が感染しました。ウイルスが変わったのではありません。変わったのは、それが「病院めぐり」と家族付き添いの医療体系に入り込んだことでした。'),
  pov: T('中央防疫對策本部的疫調官', 'An epidemiological officer at the central response headquarters', '中央防疫対策本部の疫学調査官'),
  difficulty: 4, minutes: 13, tags: ['mers', 'coronavirus', 'nosocomial', 'super-spreading', 'transparency'],
  vars: { open: 0, tempo: 0 },
  start: 'n.index',
  nodes: {
    'n.index': scene(T(
      '2015 年 5 月 20 日。一名六十八歲男性確診 MERS，四月底至五月中旬曾赴中東四國。他在發燒後十天內看過四家醫療機構，才被懷疑。\n\n你拿到他的就醫紀錄。問題不是他去了哪裡，而是他在每個地方停留了多久、那裡的空間長什麼樣子。',
      '20 May 2015. A man of sixty-eight is confirmed with MERS. He had travelled to four Middle Eastern countries from late April to mid-May. In the ten days after his fever began he attended four health facilities before anyone suspected it.\n\nYou have his records. The question is not only where he went, but how long he stayed in each place and what the space was like.',
      '2015年5月20日、六十八歳の男性がMERSと確定しました。四月末から五月中旬にかけ、中東四か国を訪れています。発熱後の十日間で四つの医療機関を受診し、ようやく疑われました。\n\n受診記録が手元にあります。問うべきは、どこへ行ったかだけではありません。それぞれにどれだけ滞在し、その空間がどんな造りだったかです。'),
    go('d.why'), { mood: 'crisis', show: ['x.path'] }),
    'd.why': deduce('multi', T('為什麼第一位病人花了十天才被診斷？（可複選）', 'Why did ten days pass before the first patient was diagnosed? (Select all that apply)', 'なぜ最初の患者の診断に十日かかったのでしょうか（複数選択）。'), [
      ['travel', '旅遊史詢問未涵蓋全部中東國家，病例定義太窄', 'The travel history question did not cover all the countries; the case definition was too narrow', '渡航歴の確認が一部の国に限られ、症例定義が狭すぎた'],
      ['shop', '病人在多家機構之間移動，沒有一處看見完整病程', 'He moved between facilities and no single one saw the whole illness', '複数の施設を移動し、どこも経過の全体を見ていなかった'],
      ['common', '發燒咳嗽在五月非常常見', 'Fever and cough are very common in May', '発熱と咳は五月にはごくありふれている'],
      ['lie', '病人說謊', 'The patient lied', '患者が嘘をついた'],
    ], ['travel', 'shop', 'common'], T(
      '病例定義是一道閘門：太窄會漏掉病人，太寬會淹沒檢驗量能。當醫療體系允許病人自由在機構間流動時，單一機構永遠看不到完整的曲線——這正是「醫療機構間資料互通」的價值。',
      'A case definition is a gate: too narrow and patients slip through, too wide and the laboratory drowns. Where patients move freely between facilities, no single one ever sees the whole course. That is the value of records that follow the patient.',
      '症例定義は門のようなものです。狭すぎれば患者を見落とし、広すぎれば検査能力が溢れます。患者が施設間を自由に移動する体制では、どの施設も経過の全体を見られません。だからこそ、患者に付いて回る記録が重要なのです。'), 'n.ed'),
    'n.ed': scene(T(
      '5 月下旬，第十四號病人。他發燒後到一家大型醫院的急診，在走廊的推床上待了兩天多。那間急診每天數百人次，陪病家屬與訪客自由進出，隔簾之間不到一公尺。\n\n兩週後，與他相關的病例超過八十人。',
      'Late May, patient fourteen. Feverish, he went to the emergency department of a large hospital and spent more than two days on a trolley in the corridor. The department sees hundreds of people a day; families and visitors come and go; the curtains are less than a metre apart.\n\nTwo weeks later more than eighty cases are linked to him.',
      '五月下旬、十四番目の患者。発熱して大規模病院の救急室を受診し、廊下のストレッチャーで二日余りを過ごしました。そこは一日数百人が訪れ、付き添いや見舞客が自由に出入りし、カーテンの間隔は一メートルもありません。\n\n二週間後、彼に関連する患者は八十人を超えていました。'),
    [
      pick('close', 'n.name', T('要求該院急診暫停收治、全院員工與在院者造冊監測', 'Have the department stop taking patients, and register and monitor all staff and those inside', '当該救急室の受け入れを停止し、職員と在院者を名簿化して監視する'), { add: { tempo: 2 } }),
      pick('trace', 'n.name', T('只追蹤有症狀者，避免影響醫院營運', 'Trace only symptomatic people, to avoid disrupting the hospital', '有症状者のみ追跡し、病院の運営への影響を避ける'), { add: { tempo: -1 } }),
    ], { mood: 'crisis', show: ['x.ssi'] }),
    'n.name': scene(T(
      '民眾開始問：哪些醫院有病人？政府起初不公布，理由是避免恐慌與歧視，也擔心民眾不敢就醫。\n\n於是網路上流傳好幾份名單，有真有假。有家完全沒有病例的醫院門可羅雀，另一家真的有群聚的卻照常營業。',
      'People begin to ask which hospitals have cases. At first the government does not say, to avoid panic and stigma and to keep people from avoiding care.\n\nSo several lists circulate online, some true and some not. A hospital with no cases at all stands empty, while one with a real cluster carries on as usual.',
      '市民は、どの病院に患者がいるのかと問い始めます。政府は当初、混乱と差別を避け、受診控えを防ぐためとして公表しませんでした。\n\nその結果、真偽入り混じった名簿がいくつもネットで出回ります。患者が一人もいない病院から客足が消え、実際にクラスターのある病院は平常どおり診療を続けていました。'),
    [
      pick('publish', 'n.list', T('公布院名、相關日期與該做什麼，並同步設立就醫替代管道', 'Publish the hospitals, the relevant dates and what to do, with alternative routes to care', '病院名と該当期間、取るべき行動を公表し、代替の受診ルートも同時に用意する'), { add: { open: 2, tempo: 1 } }),
      pick('hold', 'n.list', T('繼續不公布，加強個別通知', 'Continue to withhold the names and rely on notifying individuals', '公表は控え、個別の通知を強化する'), { add: { open: -2 } }),
    ], { mood: 'tension' }),
    'n.list': scene(T(
      '不論你怎麼決定，名單都已經存在了——差別只在於，它是你寫的，還是別人寫的。\n\n現在要處理第二個問題：幾千名接觸者要居家隔離十四天。他們要吃飯、領薪水、照顧小孩。',
      'Whatever you decide, a list exists. The only question is whether you wrote it or somebody else did.\n\nNow the second problem: thousands of contacts must stay home for fourteen days. They need food, wages and somebody to mind the children.',
      'どう決めようと、名簿はすでに存在します。違いは、それを書いたのがあなたか、ほかの誰かかという点だけです。\n\n次は二つ目の問題です。数千人の接触者が十四日間の自宅待機を求められます。食事も、賃金も、子どもの世話も必要です。'),
    [
      pick('support', 'n.camel', T('提供生活支援、補償與每日聯絡人', 'Provide living support, compensation and a daily point of contact', '生活支援、補償、毎日の連絡担当を用意する'), { add: { open: 1, tempo: 1 } }),
      pick('rule', 'n.camel', T('以罰則確保遵守', 'Rely on penalties to secure compliance', '罰則によって遵守を確保する'), { add: { open: -1 } }),
    ]),
    'n.camel': scene(T(
      '記者問：是不是駱駝？要不要禁止進口駱駝奶？農場需不需要消毒？\n\n你知道答案，但答案很不上鏡頭：韓國境內沒有駱駝傳播，病毒是搭飛機來的，然後在醫院裡長大。',
      'A reporter asks about camels. Should camel milk be banned? Should farms be disinfected?\n\nYou know the answer and it does not make good television. There is no camel transmission in Korea. The virus came by aeroplane and then grew up inside hospitals.',
      '記者がラクダについて尋ねます。ラクダ乳の輸入を禁じるべきか、農場を消毒すべきか、と。\n\n答えは分かっていますが、絵になりません。韓国国内にラクダからの感染はなく、ウイルスは飛行機で来て、病院の中で育ったのです。'),
    go('d.vector'), { mood: 'tension' }),
    'd.vector': deduce('single', T('在這場疫情中，公共衛生資源最應該放在哪裡？', 'Where should public health resources go in this outbreak?', 'この流行で、公衆衛生の資源はどこに投じるべきでしょうか。'), [
      ['farm', '動物與食品管制', 'Animal and food controls', '動物・食品の規制'],
      ['hosp', '醫療機構感染管制與接觸者追蹤', 'Infection control in health facilities and contact tracing', '医療機関の感染管理と接触者追跡'],
      ['border', '全面入境禁令', 'A blanket entry ban', '全面的な入国禁止'],
    ], 'hosp', T(
      '把力氣放在實際發生傳播的地方，是流行病學最基本的紀律。動物源頭在國外，而每一分鐘的人力都該用在走廊與病房裡。',
      'Putting effort where transmission actually happens is the most basic discipline in epidemiology. The animal source was abroad; every available hour belonged in the corridors and the wards.',
      '実際に伝播が起きている場所に力を注ぐことは、疫学の最も基本的な規律です。動物由来の源は国外にあり、使える人手は廊下と病棟に向けるべきでした。'), 'n.third'),
    'n.third': scene(T(
      '6 月上旬，病毒傳到第三代、第四代：一位在第一家醫院被感染的病人，轉院到南部另一家醫學中心，又在那裡的急診待了一天。\n\n這像一場接力賽，而棒子是醫療體系自己遞過去的。',
      'Early June: third and fourth generations. A patient infected at the first hospital is transferred to a medical centre in the south and spends a day in its emergency department.\n\nIt is a relay, and the health system itself is passing the baton.',
      '六月上旬、三次・四次感染が起きます。最初の病院で感染した患者が南部の医療センターへ転院し、そこでも救急室で一日を過ごしました。\n\nまるでリレーです。しかもバトンを渡しているのは、医療体制そのものでした。'),
    go('d.fix'), { mood: 'crisis', show: ['x.gen'] }),
    'd.fix': deduce('multi', T('要切斷院內放大，哪些措施最直接有效？（可複選）', 'To stop amplification inside hospitals, which measures act most directly? (Select all that apply)', '院内での増幅を断つのに、最も直接効く対策はどれでしょうか（複数選択）。'), [
      ['triage', '急診前設分流與發燒動線，具旅遊史者另行處置', 'Triage before the emergency department, with a separate route for fever and travel history', '救急室の手前で分流し、発熱・渡航歴のある人を別の動線に乗せる'],
      ['share', '跨院即時查詢病人近期就醫與旅遊紀錄', 'Let any hospital see a patient\'s recent visits and travel at once', '患者の直近の受診歴・渡航歴を、どの病院でも即時に照会できるようにする'],
      ['visit', '限制探病與陪病人數，造冊管理', 'Limit and register visitors and family caregivers', '見舞い・付き添いを制限し、名簿で管理する'],
      ['mass', '全民大規模篩檢', 'Mass screening of the whole population', '全国民への大規模スクリーニング'],
    ], ['triage', 'share', 'visit'], T(
      '這場疫情沒有社區大流行：幾乎所有感染都發生在醫療機構。因此槓桿點在門口、在走廊、在陪病床，而不是在整個社會。韓國此後建立了跨院就醫史查詢（DUR/ITS）與急診分流制度。',
      'There was no community epidemic. Almost every infection happened inside a health facility. The levers were therefore at the door, in the corridor and at the carer\'s bedside, not across society. Korea afterwards built a system letting hospitals check a patient\'s recent visits, and reorganised emergency triage.',
      'この流行に市中感染の拡大はありませんでした。感染のほとんどが医療機関内で起きています。したがって要点は入り口、廊下、付き添いの寝床にあり、社会全体にあるのではありません。韓国はその後、受診歴を病院間で照会できる仕組みと、救急のトリアージ体制を整えました。'), 'n.schools'),
    'n.schools': scene(T(
      '六月中，全國停課的學校與幼兒園一度將近三千所，口罩在藥局缺貨，觀光客取消行程。可是你的資料顯示：到目前為止，沒有發現任何一例是在學校感染的。\n\n校長們問你，什麼時候可以復課。',
      'By mid-June nearly three thousand schools and kindergartens have been closed, masks are out of stock and tourists have cancelled. Yet so far your data have not linked a single case to a school.\n\nThe principals ask when they may reopen.',
      '六月半ば、全国で休校した学校と幼稚園は一時三千近くに達し、薬局のマスクは品切れ、観光客は予約を取り消しました。しかし今のところ、あなたのデータに学校での感染と確認された例はありません。\n\n校長たちが、いつ再開できるのかと尋ねてきます。'),
    [
      pick('reopen', 'n.hcw', T('依資料建議復課，並說明理由與監測方式', 'Advise reopening on the evidence, and explain the reasoning and the monitoring', 'データに基づき再開を勧め、理由と監視方法を説明する'), { add: { open: 2 } }),
      pick('keep', 'n.hcw', T('維持停課，以免被指責', 'Keep them closed, to avoid being blamed', '非難を避けるため休校を続ける'), { add: { open: -1 } }),
    ], { mood: 'tension' }),
    'n.hcw': scene(T(
      '一位護理師在居家隔離期滿後回到崗位，同事不敢和她共用茶水間。她的孩子被幼兒園請回家。\n\n她問你一句話：「我做錯了什麼嗎？」',
      'A nurse returns to work after her quarantine ends, and her colleagues avoid the tea room. Her child is sent home from nursery.\n\nShe asks you one question. "What did I do wrong?"',
      '自宅待機を終えた看護師が職場に戻ると、同僚は給湯室を一緒に使おうとしません。子どもは保育園から帰されました。\n\n彼女は一言だけ尋ねます。「私は何か悪いことをしたのでしょうか」'),
    [
      pick('stand', 'n.end', T('公開說明醫護的隔離與復工標準，並由機關首長陪同她回到單位', 'Publish the standard for quarantine and return to work, and have the head of the agency walk back into the ward with her', '医療者の待機と復職の基準を公表し、機関の長が彼女とともに職場へ戻る'), { add: { open: 1 } }),
      pick('quiet', 'n.end', T('私下安慰她，不對外處理', 'Comfort her privately and leave it there', '個人的に励まし、公にはしない')),
    ], { mood: 'elegy' }),
    'n.end': scene(T(
      '七月下旬，最後一位病人之後的計數開始。總計 186 例、38 死，超過一萬六千人被隔離。調查沒有發現社區持續傳播的證據。\n\n監察報告要你回答一個問題：如果再來一次，哪一天會不一樣？',
      'Late July. The count after the last patient begins. In all, 186 cases, 38 deaths and more than sixteen thousand people quarantined. The investigation found no evidence of sustained spread in the community.\n\nThe review asks you one question: if it happened again, which day would be different?',
      '七月下旬、最後の患者からの計算が始まります。累計186例、死亡38人、隔離された人は一万六千人を超えました。調査では、市中で持続的な伝播が起きた証拠は見つかりませんでした。\n\n検証では、こう問われます。もう一度起きたとして、違うのはどの日か、と。'),
    [
      pick('a', 'e.reform', T('回答', 'Answer', '答える'), { requires: [gte('open', 3), gte('tempo', 2)] }),
      pick('b', 'e.contained', T('回答', 'Answer', '答える'), { requires: [gte('open', 0), lt('open', 3)] }),
      pick('b2', 'e.contained', T('回答', 'Answer', '答える'), { requires: [gte('open', 3), lt('tempo', 2)] }),
      pick('c', 'e.rumor', T('回答', 'Answer', '答える'), { requires: [lt('open', 0)] }),
    ], { mood: 'elegy', show: ['x.curve'] }),
    'e.reform': ending('e.reform', 'bittersweet', T('第一天', 'The First Day', '最初の一日'), T(
      '你寫下：第一天。如果那天有人問出完整的旅遊史，如果下一家醫院看得到他前一天去過哪裡，後面的一百八十五例都不會存在。\n\n改革照著這個答案進行：跨院就醫史查詢、急診分流、陪病管理、公開疫情資訊。五年後，另一種冠狀病毒來臨時，這些東西已經在那裡了。',
      'You write: the first day. If the full travel history had been taken, if the next hospital could have seen where he had been the day before, the other hundred and eighty-five cases would not exist.\n\nThe reforms follow that answer: shared records of recent visits, emergency triage, control of bedside carers, published outbreak information. Five years later, when another coronavirus arrives, these things are already in place.',
      'あなたはこう書きます。最初の一日だ、と。あの日に渡航歴を最後まで聞き取れていたら、次の病院が前日の受診先を見られていたら、残る百八十五例は存在しなかったはずです。\n\n改革はこの答えに沿って進みました。受診歴の施設間照会、救急のトリアージ、付き添いの管理、流行情報の公開。五年後、別のコロナウイルスが現れたとき、それらはすでにそこにありました。'), [fx('nosocomialControl', 5), fx('trust', 3)]),
    'e.contained': ending('e.contained', 'pyrrhic', T('一萬六千人的代價', 'Sixteen Thousand People', '一万六千人の代償'), T(
      '疫情結束了，靠的是大量隔離與停課：很多措施其實打在空處。觀光與內需損失以十億美元計，而真正的槓桿——急診的那條走廊——到很後面才被處理。\n\n你在報告裡誠實寫下這一點。有人說你太苛刻；也有人把那一頁影印下來，貼在自己的辦公室裡。',
      'It ends, by way of mass quarantine and school closures, much of which struck empty air. Losses to tourism and spending run to billions, and the real lever, that corridor in the emergency department, was not addressed until late.\n\nYou say so in the report. Some call you harsh. Somebody else photocopies that page and pins it up in their own office.',
      '流行は終わりました。大量の隔離と休校によってですが、その多くは空を切っていました。観光と消費の損失は数十億ドルに及び、本当の要点である救急室のあの廊下に手がついたのは、ずっと後のことでした。\n\n報告書には、そのとおり書きました。厳しすぎると言う人もいます。一方で、そのページを複写して自分の部屋に貼る人もいました。'), [fx('nosocomialControl', 2), fx('economy', -3)]),
    'e.rumor': ending('e.rumor', 'grim', T('別人寫的名單', 'Somebody Else\'s List', '誰かが書いた名簿'), T(
      '你沒有公布名單，但名單仍然存在，只是錯的。有發燒的人不敢去醫院，心肌梗塞的病人繞過最近的急診，死在路上。歧視落在無辜的醫院與他們的員工身上。\n\n下一次你再說「請相信官方資訊」時，會發現那句話已經很難說出口。',
      'You did not publish a list. A list existed anyway, and it was wrong. Feverish people stayed away from hospitals; a man having a heart attack passed the nearest emergency department and died on the road. The stigma fell on innocent hospitals and their staff.\n\nNext time you ask people to trust official information, you will find the sentence hard to say.',
      '名簿を公表しなかっただけで、名簿そのものはありました。しかも誤ったものが。発熱した人は病院を避け、心筋梗塞の男性は最寄りの救急室を通り過ぎ、路上で亡くなりました。差別は何の落ち度もない病院とその職員に向かいます。\n\n次に「公式情報を信じてください」と言おうとしたとき、その一言がひどく重いことに気づくはずです。'), [fx('trust', -6), fx('infodemic', 4)]),
  },
  exhibits: {
    'x.path': table(T('指標個案的就醫路徑（示意）', 'The index patient\'s route through care (illustrative)', '指標症例の受診経路（模式）'),
      [T('日', 'Day', '日'), T('地點類型', 'Type of facility', '施設の種類'), T('停留', 'Time spent', '滞在'), T('當時的懷疑', 'What was suspected', 'そのときの疑い')], [
        [1, T('診所', 'Clinic', '診療所'), T('門診', 'Outpatient visit', '外来'), T('上呼吸道感染', 'Upper respiratory infection', '上気道感染')],
        [4, T('地區醫院', 'District hospital', '地域病院'), T('住院 3 天', 'Admitted 3 days', '入院3日'), T('肺炎', 'Pneumonia', '肺炎')],
        [7, T('醫學中心急診', 'Medical centre emergency department', '医療センター救急室'), T('數小時', 'Hours', '数時間'), T('肺炎', 'Pneumonia', '肺炎')],
        [9, T('醫學中心', 'Medical centre', '医療センター'), T('住院', 'Admitted', '入院'), T('首次詢問完整旅遊史', 'Full travel history taken at last', '初めて渡航歴を詳しく聴取')]]),
    'x.ssi': table(T('傳播的集中程度（示意）', 'Concentration of transmission (illustrative)', '伝播の集中度（模式）'),
      [T('傳播者', 'Source patients', '感染源となった患者'), T('續發病例', 'Secondary cases', '二次感染者数')], [
        [T('第 1 位（指標）', 'Patient 1 (index)', '1例目（指標）'), T('約 28', 'about 28', '約28')], [T('第 14 位', 'Patient 14', '14例目'), T('逾 80', 'over 80', '80超')],
        [T('第 16 位', 'Patient 16', '16例目'), T('約 23', 'about 23', '約23')], [T('其餘多數病例', 'Most other patients', 'その他の大半の患者'), 0]]),
    'x.gen': links(T('醫療機構之間的接力', 'A relay between facilities', '施設間のリレー'), [
      ['a', 'place', T('醫院 A（急診走廊）', 'Hospital A (emergency corridor)', '病院A（救急の廊下）')], ['b', 'place', T('醫院 B', 'Hospital B', '病院B')], ['c', 'place', T('醫院 C（南部）', 'Hospital C (south)', '病院C（南部）')],
      ['p14', 'case', T('第 14 位病人', 'Patient 14', '14例目')], ['p16', 'case', T('第 16 位病人', 'Patient 16', '16例目')], ['fam', 'contact', T('陪病家屬與訪客', 'Family carers and visitors', '付き添い・見舞客')]],
    [['p14', 'a'], ['a', 'fam'], ['a', 'p16'], ['p16', 'c'], ['a', 'b']]),
    'x.curve': epi(T('每週確診數（示意）', 'Weekly confirmed cases (illustrative)', '週別確定症例数（模式）'), 'week', '2015-05-18', [3, 22, 69, 56, 24, 8, 3, 1], [
      [1, T('急診群聚發生', 'Emergency department cluster', '救急室でのクラスター')], [3, T('大規模接觸者隔離', 'Mass contact quarantine', '大規模な接触者隔離')]]),
  },
  debrief: {
    history: T(
      '2015 年 5 月至 7 月，韓國發生 MERS 疫情，共 186 例確診、38 死，逾 1.6 萬人被隔離，涉及多家醫療機構。指標個案自中東返國後十天、經四家醫療機構才被診斷。傳播高度不均：少數病人造成多數感染，第 14 號病人與一家大型醫院急診相關的病例超過八十例。事後韓國改革了急診分流、陪病與探病管理、醫療機構間就醫史查詢，並調整疫情資訊公開政策。整體社會成本（觀光、消費）估計達數十億美元。',
      'Between May and July 2015 the Republic of Korea recorded 186 MERS cases and 38 deaths, with more than 16,000 people quarantined and many hospitals involved. The index patient was diagnosed ten days and four facilities after returning from the Middle East. Transmission was highly uneven: a few patients caused most infections, and patient 14, linked to a large hospital\'s emergency department, was associated with more than eighty cases. Korea afterwards reformed emergency triage, the management of visitors and family caregivers, and access to patients\' recent care records, and changed its policy on publishing outbreak information. Economic losses ran into billions of dollars.',
      '2015年5月から7月にかけ、韓国でMERSの流行が発生し、確定186例・死亡38人、隔離対象は1万6千人を超え、多数の医療機関が関与しました。指標症例は中東からの帰国後10日、四つの施設を経てようやく診断されています。伝播は大きく偏り、少数の患者が感染の大半を生みました。大規模病院の救急室に関連する14例目では、八十を超える症例が関連づけられています。韓国はその後、救急のトリアージ、見舞い・付き添いの管理、受診歴の照会を改革し、情報公開の方針も改めました。経済的損失は数十億ドル規模と推計されています。'),
    lessons: [
      T('醫療體系的結構會決定病毒的流行病學：同一種病毒，在不同的急診裡會有不同的 R。', 'The structure of a health system shapes the epidemiology. The same virus has a different R in a different emergency department.', '医療体制の構造が疫学を形づくります。同じウイルスでも、救急室が違えばRは変わります。'),
      T('旅遊史與近期就醫史是最便宜的診斷工具，前提是問得完整、看得到。', 'Travel history and recent care history are the cheapest diagnostic tools there are, provided they are asked in full and can be seen.', '渡航歴と直近の受診歴は最も安価な診断ツールです。最後まで聴き取り、共有できることが前提ですが。'),
      T('隱瞞地點不會消滅名單，只會讓錯誤的名單取代正確的名單。', 'Withholding place names does not remove the list. It replaces a correct list with a wrong one.', '場所を伏せても名簿は消えません。正しい名簿が誤った名簿に置き換わるだけです。'),
    ],
    sources: ['Korea Centers for Disease Control and Prevention. MERS outbreak in the Republic of Korea, 2015. Osong Public Health Res Perspect, 2015', 'WHO. MERS-CoV Joint Mission to the Republic of Korea, June 2015', 'Cho SY et al. Lancet, 2016', 'Kim KH et al. J Hosp Infect, 2017'],
    dramatized: T(
      '玩家角色為綜合人物；對話、校長的詢問與結局中的個別事件為創作。就醫路徑表與曲線為示意重建，病人編號與續發數採公開報告的量級，非逐例資料。停課學校與幼兒園在 6 月 12 日達 2,903 所（教育部統計，轉引自新聞報導）；當時調查未見社區持續傳播的證據，這個對照確有其事。',
      'The player is a composite; dialogue, the principals\' question and individual events in the endings are invented. The care-route table and curve are illustrative; patient numbers and secondary counts follow the order of magnitude in published reports rather than case-level data. Closures reached 2,903 schools and kindergartens on 12 June (education ministry tally, as reported in the press), while investigators found no evidence of sustained community transmission: that contrast is real.',
      'プレイヤーは合成人物で、会話、校長の問い、結末の個別の出来事は創作です。受診経路の表と曲線は模式的で、患者番号や二次感染者数は公表報告の桁に従ったもので、個票データではありません。休校した学校と幼稚園は6月12日に2,903に達し（教育部の集計、報道による）、当時の調査では市中での持続的な伝播の証拠は確認されませんでした。この対比は事実です。'),
  },
};
