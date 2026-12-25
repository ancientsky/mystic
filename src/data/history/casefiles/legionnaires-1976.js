// Philadelphia, summer 1976: pneumonia after a convention, and six months without an answer.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, eq, doc, table, epi } from '../dsl.js';

export default {
  id: 'cf.legionnaires-1976', kind: 'historical', structure: 'reversal',
  era: { year: 1976, place: T('美國費城', 'Philadelphia, United States', 'アメリカ・フィラデルフィア'), lat: 39.9489, lon: -75.1649 },
  title: T('退伍軍人大會', 'The Convention', '在郷軍人大会'),
  subtitle: T('一家飯店與六個月的沉默', 'A hotel and six months without an answer', 'あるホテルと、答えの出ない六か月'),
  teaser: T(
    '建國兩百週年的夏天，退伍軍人回到家後一個個死於肺炎。毒物？豬流感？恐怖攻擊？全國都在等你開口，而你只能說：我們還不知道。',
    'In the summer of the Bicentennial, veterans go home and die of pneumonia. Poison? Swine flu? Sabotage? The whole country is waiting for you to speak, and all you can say is: we do not know yet.',
    '建国二百年の夏、大会から戻った退役軍人が次々に肺炎で亡くなりました。毒物か、豚インフルエンザか、破壊工作か。国中があなたの言葉を待っています。言えるのは「まだ分かりません」だけです。'),
  pov: T('CDC 流行病情報員（EIS）', 'An officer of the CDC Epidemic Intelligence Service', 'CDCの疫学調査員（EISオフィサー）'),
  difficulty: 4, minutes: 13, tags: ['legionella', 'environmental', 'cohort-study', 'uncertainty', 'risk-communication'],
  vars: { candor: 0, open: 0 },
  start: 'n.call',
  nodes: {
    'n.call': scene(T(
      '1976 年 8 月 2 日。賓州一位退伍軍人協會的幹部打了一整天電話，發現參加過七月費城大會的弟兄已經死了十幾個。\n\n全國此刻正緊張地等著豬流感。你在當天深夜抵達哈里斯堡，州衛生局的電話沒有停過。',
      '2 August 1976. An American Legion official in Pennsylvania has spent the day on the telephone and found that more than a dozen men who attended the July convention in Philadelphia are dead.\n\nThe country is already braced for swine influenza. You reach the state health department that night. The telephones have not stopped.',
      '1976年8月2日。ペンシルベニア州在郷軍人会の役員が一日中電話をかけ、七月のフィラデルフィア大会に出た仲間が十数人亡くなっていることを突き止めました。\n\n全米が豚インフルエンザに身構えている時期です。その夜、州保健局に着くと、電話は鳴りやまないままでした。'),
    go('d.def', T('第一步：誰算病例？', 'First step: who counts as a case?', '第一歩。誰を症例とするか')), { mood: 'crisis' }),
    'd.def': deduce('single', T('病因未知，哪個初步病例定義最適合？', 'The cause is unknown. Which working case definition serves best?', '原因は不明です。暫定の症例定義として最も適切なものはどれでしょうか。'), [
      ['broad', '賓州今年夏天所有發燒的人', 'Anyone in Pennsylvania with a fever this summer', 'この夏、ペンシルベニア州で発熱したすべての人'],
      ['person', '大會或飯店相關者中，特定期間內出現發燒伴咳嗽或 X 光肺炎', 'People linked to the convention or hotel, in a defined period, with fever and cough or X-ray pneumonia', '大会またはホテルの関係者で、定めた期間内に発熱と咳、またはX線で肺炎を認めた人'],
      ['dead', '只收死亡個案', 'Deaths only', '死亡例のみ'],
    ], 'person', T(
      '好的定義包含人、時、地與臨床表現，並容許日後修正。太寬會淹沒訊號，只收死亡則會失去還能開口說話的病人。',
      'A good definition fixes person, place, time and clinical picture, and can be revised. Too broad and the signal drowns. Deaths only, and you lose the patients who can still talk to you.',
      '優れた定義は、人・時・場所・臨床像を定め、後から修正できます。広すぎれば信号が埋もれ、死亡例だけでは、まだ話を聞ける患者を失います。'), 'n.lists'),
    'n.lists': scene(T(
      '州內的公衛護理師走遍每個郡，帶回幾千份問卷：睡哪家飯店、在大廳待多久、搭過哪部電梯、喝過什麼水。你在走廊地板上把它們排成一堆一堆。',
      'Public health nurses drive to every county and bring back thousands of questionnaires. Which hotel, how long in the lobby, which lift, what water. You sort them into piles on the corridor floor.',
      '州の保健師が各郡を回り、数千枚の質問票を持ち帰りました。どのホテルに泊まり、ロビーに何分いて、どのエレベーターに乗り、どんな水を飲んだか。廊下の床に並べ、山に分けていきます。'),
    go('n.curve'), { show: ['x.attack'] }),
    'n.curve': scene(T('發病日期也排好了。', 'The dates of onset are in order too.', '発病日も並べ終わりました。'), go('d.curve'), { show: ['x.curve'] }),
    'd.curve': deduce('multi', T('從曲線與侵襲率，可以推論哪些？（可複選）', 'What can you infer from the curve and attack rates? (Select all that apply)', '流行曲線と発病率から推論できることはどれでしょうか（複数選択）。'), [
      ['common', '共同來源的暴露，集中在大會前後幾天', 'A common source, concentrated in the days around the convention', '大会前後の数日に集中した共通曝露である'],
      ['nop2p', '返家後沒有傳給家人，人傳人的可能性低', 'No spread to families at home, so person-to-person transmission is unlikely', '帰宅後に家族へうつっておらず、ヒトからヒトへの感染は考えにくい'],
      ['lobby', '在總部飯店大廳停留越久，風險越高', 'Risk rises with time spent in the headquarters hotel lobby', '本部ホテルのロビーに長くいた人ほどリスクが高い'],
      ['flu', '這是典型的流感', 'This is typical influenza', '典型的なインフルエンザである'],
    ], ['common', 'nop2p', 'lobby'], T(
      '單峰、約一週內集中發病、家人不受影響。大廳是線索，但路人也病了：有些病人從沒進過飯店，只是走過門前的人行道。來源可能隨空氣飄到了街上。',
      'One peak, most onsets within about a week, families spared. The lobby is a clue, but passers-by fell ill too: some patients never went in and had only walked along the pavement outside. Whatever it is may be drifting into the street.',
      '一つの山で、発病はおよそ一週間に集中し、家族は無事でした。ロビーは手がかりですが、通行人も発病しています。ホテルに入らず、前の歩道を歩いただけの患者もいました。原因は空気に乗って通りへ出ているのかもしれません。'), 'n.press'),
    'n.press': scene(T(
      '記者會上有八十支麥克風。實驗室排除了流感、鼠疫、傷寒、鸚鵡熱。有人喊：「是不是神經毒氣？」一位議員要求你在週五之前給出答案。',
      'Eighty microphones. The laboratory has ruled out influenza, plague, typhoid and psittacosis. Someone shouts: "Was it nerve gas?" A congressman wants an answer by Friday.',
      '記者会にはマイクが八十本並んでいます。検査室はインフルエンザ、ペスト、腸チフス、オウム病を否定しました。「神経ガスですか」と声が飛びます。ある議員は、金曜までに答えを出せと求めています。'),
    [
      pick('honest', 'n.tissue', T('說明已知、未知與下一步，並定下每日更新時間', 'Say what is known, what is not, what comes next, and set a daily briefing time', '分かっていること、いないこと、次の手順を述べ、毎日の定例説明を約束する'), { add: { candor: 2 } }),
      pick('nickel', 'n.nickel', T('提出目前最熱門的假說：可能是鎳中毒', 'Offer the leading theory: it may be nickel poisoning', '有力視されている説を示す。ニッケル中毒の可能性がある'), { add: { candor: -1 } }),
      pick('silence', 'n.tissue', T('在找到病因之前不再接受採訪', 'Give no more interviews until the cause is found', '原因が分かるまで取材に応じない'), { add: { candor: -1 } }),
    ], { mood: 'tension' }),
    'n.nickel': scene(T(
      '頭條登了三天。隨後你們發現，檢體中的鎳來自解剖器械的污染。\n\n改口不難，難的是之後每次開口，人們都記得你改過口。',
      'It makes the front pages for three days. Then you find that the nickel in the samples came from the autopsy instruments.\n\nTaking it back is easy enough. What is hard is that from now on, whenever you speak, people remember that you took it back.',
      '三日間、新聞の一面を飾りました。その後、検体中のニッケルは解剖器具からの混入だったと判明します。\n\n撤回するのは難しくありません。難しいのは、それ以降何を言っても、撤回したことを人々が覚えていることです。'),
    go('n.tissue')),
    'n.tissue': scene(T(
      '八月下旬。一位同事把肺組織接種到天竺鼠身上，尋找立克次體。他在切片裡看到幾根零星的桿菌。肺裡有細菌並不稀奇，他覺得是污染。\n\n他來問你：要不要記下來？',
      'Late August. A colleague has inoculated guinea pigs with lung tissue, looking for rickettsiae. In the smears he sees a few stray rods. Bacteria in such material are nothing special and he takes them for contaminants.\n\nHe asks you whether it is worth writing down.',
      '八月下旬。同僚が肺組織をモルモットに接種し、リケッチアを探しています。標本に、桿菌がわずかに見えました。こうした材料に細菌がいるのは珍しくなく、汚染だろうと彼は考えます。\n\n書き留めておくべきか、と尋ねてきました。'),
    [
      pick('log', 'n.empty', T('全部記下來，包括你認為不重要的', 'Write everything down, including what you think does not matter', 'すべて記録する。重要でないと思うことも含めて'), { set: { open: 1 } }),
      pick('drop', 'n.empty', T('先別分心，專注病毒與毒物', 'Do not be distracted. Stay with viruses and toxins', '気を散らさず、ウイルスと毒物に集中する')),
    ], { mood: 'calm' }),
    'n.empty': scene(T(
      '十一月，飯店因無人入住而歇業，七十二年的歷史結束了。屋頂上的冷卻水塔早已清洗過，沒有留下樣本。\n\n國會聽證會批評你們的調查。豬流感疫苗接種也在十二月中止。那年冬天，公共衛生的信用很薄。',
      'In November the hotel closes for want of guests, after seventy-two years. The cooling tower on the roof was cleaned long ago and nobody kept a sample.\n\nA congressional hearing criticises the investigation. The swine flu vaccination programme is suspended in December. That winter, public health has little credit left.',
      '十一月、ホテルは客足が途絶えて廃業し、七十二年の歴史を閉じます。屋上の冷却塔はとうに清掃され、検体は残っていません。\n\n議会の公聴会は調査を批判しました。豚インフルエンザの予防接種も十二月に中断されます。その冬、公衆衛生の信用は薄いものになっていました。'),
    [
      pick('reopen', 'n.christmas', T('耶誕假期，請大家回頭重看所有「不重要」的紀錄', 'Over Christmas, ask everyone to go back through everything marked unimportant', 'クリスマス休暇に、「重要でない」とした記録をすべて見直すよう頼む'), { requires: [eq('open', 1)] }),
      pick('file', 'n.shelf', T('把調查歸檔為「原因不明」', 'File the investigation as "cause undetermined"', '「原因不明」として調査を終える')),
      pick('retry', 'n.christmas', T('沒有新線索，仍請實驗室重做一次舊檢體', 'With no new lead, ask the laboratory to go over the old specimens once more', '新しい手がかりはないが、古い検体をもう一度調べるよう頼む'), { requires: [eq('open', 0), gte('candor', 1)] }),
    ], { mood: 'elegy' }),
    'n.shelf': scene(T(
      '箱子貼上標籤，送進庫房。\n\n你在走廊遇見一位遺孀，她專程搭巴士來。「我不怪你們，」她說，「我只想知道，我先生是不是做錯了什麼。」',
      'The boxes are labelled and sent to the store.\n\nIn the corridor you meet a widow who has come all this way by bus. "I do not blame you," she says. "I only want to know whether my husband did something wrong."',
      '箱にはラベルが貼られ、倉庫へ運ばれます。\n\n廊下で、バスを乗り継いで来た未亡人に会いました。「責めているのではありません」と彼女は言います。「ただ、夫が何か悪いことをしたのかどうか、それだけが知りたいのです」'),
    [
      pick('back', 'n.christmas', T('把箱子搬回來', 'Fetch the boxes back', '箱を運び戻す')),
      pick('sorry', 'e.shelved', T('告訴她：很抱歉，我們不知道', 'Tell her you are sorry, and that you do not know', '申し訳ありません、分からないのですと伝える')),
    ], { mood: 'elegy' }),
    'n.christmas': scene(T(
      '十二月底，實驗室只剩他一個人。他用不同的染色法重看那張八月的切片。桿菌不是零星幾根，在細胞裡，它們成叢地聚在一起。\n\n接下來要證明這不是巧合。',
      'Late December. He is alone in the laboratory, going back over an August slide with a different stain. The rods are not stray. Inside the cells they lie in clusters.\n\nNow you must show that this is no coincidence.',
      '十二月末、研究室に残っているのは彼一人。八月の標本を、別の染色法で見直しています。桿菌は散発的なものではありませんでした。細胞の中で、群れをなしていたのです。\n\n次は、偶然ではないと示さなければなりません。'),
    go('d.proof'), { mood: 'hope' }),
    'd.proof': deduce('multi', T('哪些證據能支持這種桿菌就是病因？（可複選）', 'Which evidence would support this bacillus as the cause? (Select all that apply)', 'この桿菌が原因であることを裏づける証拠はどれでしょうか（複数選択）。'), [
      ['sero', '康復者的血清抗體在發病後上升，健康者沒有', 'Antibodies rise after illness in survivors and not in healthy people', '回復者では発病後に抗体が上昇し、健康者では見られない'],
      ['bank', '過去原因不明疫情的庫存血清也呈陽性', 'Stored sera from an old unexplained outbreak are positive as well', '過去の原因不明の集団発生の保存血清も陽性である'],
      ['famous', '媒體認為合理', 'The press finds it plausible', '報道機関がもっともらしいと考えている'],
      ['animal', '天竺鼠接種後發病，並可再分離出同一種菌', 'Guinea pigs fall ill and the same organism is recovered', '接種したモルモットが発病し、同じ菌が再び分離される'],
    ], ['sero', 'bank', 'animal'], T(
      '1977 年 1 月 18 日，CDC 公布結果。冷凍庫裡 1968 年密西根州龐蒂亞克衛生大樓疫情，以及 1965 年華盛頓一間醫院疫情的血清，都回答了同一個答案。冰箱裡的舊檢體，是過去寫給未來的信。',
      'CDC announced the finding on 18 January 1977. Stored sera from a 1968 outbreak in a health department building in Pontiac, Michigan, and from a 1965 hospital outbreak in Washington gave the same answer. Old specimens in a freezer are letters from the past to the future.',
      'CDCは1977年1月18日に結果を発表しました。1968年にミシガン州ポンティアックの保健所庁舎で、1965年にワシントンの病院で起きた集団発生の保存血清も、同じ答えを返しました。冷凍庫の古い検体は、過去から未来への手紙なのです。'), 'n.after'),
    'n.after': scene(T(
      '你終於有了答案。最後一份報告要送出去之前，還有一件事：這種菌喜歡溫水，躲在冷卻水塔與熱水管線裡。全國有多少棟大樓？',
      'You have your answer. Before the final report goes out, one thing remains. This organism likes warm water. It lives in cooling towers and hot-water pipes. How many buildings does the country have?',
      'ようやく答えが出ました。最終報告を出す前に、もう一つ考えるべきことがあります。この菌はぬるい水を好み、冷却塔や給湯管に潜みます。全国に、いったい何棟の建物があるでしょうか。'),
    [
      pick('a', 'e.found', T('推動水塔維護標準與常規檢驗，並親自回信給家屬', 'Press for maintenance standards and routine testing, and write to the families yourself', '冷却塔の管理基準と定期検査を進め、遺族には自ら手紙を書く'), { requires: [gte('candor', 1)] }),
      pick('b', 'e.credit', T('推動水塔維護標準與常規檢驗', 'Press for maintenance standards and routine testing', '冷却塔の管理基準と定期検査を進める'), { requires: [lt('candor', 1)] }),
    ], { mood: 'hope' }),
    'e.found': ending('e.found', 'bittersweet', T('不是他們的錯', 'It Was Not Their Doing', '彼らのせいではない'), T(
      '你在信裡寫：您的先生沒有做錯任何事，他只是在一個炎熱的七月午後，走進一座涼爽的大廳。\n\n三十四條生命換來一個細菌的名字，和之後幾十年的水塔紀錄簿。遺孀們回了信。有一封只寫著：謝謝你們一直找。',
      'You write: your husband did nothing wrong. He walked into a cool lobby on a hot afternoon in July.\n\nThirty-four lives have bought the name of a bacterium and decades of logbooks beside cooling towers. The widows write back. One letter says only: thank you for going on looking.',
      '手紙にはこう書きました。ご主人は何も悪くありません。暑い七月の午後、涼しいロビーに入った、ただそれだけです。\n\n三十四の命と引き換えに得られたのは、一つの細菌の名前と、その後何十年も続く冷却塔の管理簿でした。未亡人たちから返事が届きます。一通にはただ、探し続けてくれてありがとう、とありました。'), [fx('trust', 4), fx('labNetwork', 3)]),
    'e.credit': ending('e.credit', 'pyrrhic', T('答案來得太晚', 'An Answer Too Late to Be Heard', '遅すぎた答え'), T(
      '科學沒有問題。只是有一半的人已經相信那是毒氣，或是掩蓋。你站在台上宣布結果，台下的第一個問題是：「這次你們確定嗎？」\n\n新標準花了好幾年才被接受，期間又有幾棟大樓出事。',
      'The science is sound. But half the public already believes it was gas, or a cover-up. You announce the result, and the first question from the floor is: "Are you sure this time?"\n\nThe new standards take years to be accepted. In the meantime there are other buildings.',
      '科学に問題はありません。しかし、人々の半分はすでに毒ガスか隠蔽だと信じていました。結果を発表すると、会場からの最初の質問は「今度は確かなんですか」でした。\n\n新しい基準が受け入れられるまでに何年もかかり、その間にも別の建物で患者が出ました。'), [fx('trust', -3), fx('labNetwork', 3)]),
    'e.shelved': ending('e.shelved', 'grim', T('原因不明', 'Cause Undetermined', '原因不明'), T(
      '她點點頭，去趕回程的巴士。\n\n切片留在抽屜裡。幾年後，另一座城市、另一家飯店、另一座水塔。有人翻出你的檔案，在第一頁讀到你自己寫的字：無法解釋的桿菌，疑似污染。',
      'She nods and goes to catch her bus.\n\nThe slide stays in its drawer. Some years later: another city, another hotel, another tower. Somebody opens your file and finds a line in the margin. Rods seen, probably contamination.',
      '彼女はうなずき、帰りのバスへ急ぎました。\n\n標本は引き出しに残されました。数年後、別の町、別のホテル、別の冷却塔。誰かがあなたの記録を開き、余白の一行を見つけます。桿菌を認める、おそらく汚染。'), [fx('clusterDetectionDays', 5), fx('trust', -3)]),
  },
  exhibits: {
    'x.attack': table(T('暴露與發病（示意資料，方向依原始研究）', 'Exposure and illness (illustrative, direction as in the original study)', '曝露と発病（模式データ、傾向は原著に準拠）'),
      [T('暴露', 'Exposure', '曝露'), T('有暴露：病／總數', 'Exposed: ill/total', '曝露あり：発病／総数'), T('無暴露：病／總數', 'Unexposed: ill/total', '曝露なし：発病／総数')], [
        [T('在總部飯店大廳停留超過一小時', 'Over an hour in the headquarters hotel lobby', '本部ホテルのロビーに1時間超滞在'), '90/900', '20/800'],
        [T('與病人同房', 'Shared a room with a case', '患者と同室'), '8/140', '102/1560'],
        [T('在飯店內用餐', 'Ate in the hotel', 'ホテル内で食事'), '55/850', '55/850']]),
    'x.curve': epi(T('發病日期（示意，大會 7 月 21–24 日）', 'Onset dates (illustrative; convention 21–24 July)', '発病日（模式、大会は7月21〜24日）'), 'day', '1976-07-20', [1, 1, 3, 9, 19, 27, 30, 26, 20, 15, 10, 8, 5, 4, 2, 1, 1], [[1, T('大會開幕', 'Convention opens', '大会開幕')], [4, T('大會閉幕', 'Convention closes', '大会閉幕')], [13, T('協會通報', 'Legion raises the alarm', '在郷軍人会が通報')]]),
  },
  debrief: {
    history: T(
      '1976 年 7 月 21 至 24 日，美國退伍軍人協會賓州分會在費城貝爾維尤－斯特拉特福飯店舉行大會。相關病例共 221 例、34 死，包括 39 名只在飯店附近出現過的「寬街肺炎」病人。CDC 的麥克戴德與雪柏德於 1977 年 1 月宣布分離出一種新細菌，後命名為嗜肺性退伍軍人桿菌。飯店的冷卻水塔被認為是最可能的來源，但因未保留適當檢體而無法直接證實。',
      'The Pennsylvania American Legion met at the Bellevue-Stratford Hotel in Philadelphia on 21–24 July 1976. In all, 221 cases and 34 deaths were linked to it, including 39 people with "Broad Street pneumonia" who had only been near the building. In January 1977 Joseph McDade and Charles Shepard of CDC announced a new bacterium, later named Legionella pneumophila. The cooling system was thought the likeliest source, but no suitable samples had been kept and it was never proved directly.',
      '1976年7月21日から24日、アメリカ在郷軍人会ペンシルベニア支部がフィラデルフィアのベルビュー・ストラトフォード・ホテルで大会を開きました。関連症例は221例、死亡34例で、ホテルの近くにいただけの「ブロード・ストリート肺炎」39例を含みます。1977年1月、CDCのマクデイドとシェパードが新しい細菌の分離を発表し、後にLegionella pneumophilaと命名されました。空調の冷却設備が最も疑われましたが、適切な検体が残っておらず、直接の証明はできませんでした。'),
    lessons: [
      T('調查初期就要保存環境檢體；清洗之後，證據就消失了。', 'Keep environmental samples at the start. Once the tank is cleaned, the evidence is gone.', '環境検体は調査の初期に確保します。清掃されれば証拠は消えます。'),
      T('「我們還不知道」是可以說的，前提是同時說明正在做什麼、何時再報告。', '"We do not know yet" is an acceptable answer if you add what you are doing and when you will report again.', '「まだ分かりません」と言ってよいのです。何をしているか、次にいつ報告するかを添えるならば。'),
      T('保存血清與舊紀錄能讓今日的發現回答昨日的謎。', 'Serum banks and old records let today\'s discovery answer yesterday\'s mystery.', '保存血清と古い記録があれば、今日の発見が昨日の謎に答えてくれます。'),
    ],
    sources: ['Fraser DW et al. Legionnaires\' disease: description of an epidemic of pneumonia. N Engl J Med , 1977', 'McDade JE et al. N Engl J Med , 1977', 'CDC. MMWR 18 January 1977', 'Glick TH et al. Pontiac fever. Am J Epidemiol , 1978'],
    dramatized: T(
      '暴露表與流行曲線為示意數字，僅反映原始研究的方向。遺孀、議員對話與聽證會細節為創作；歷史上，回頭重看切片的是麥克戴德本人，並非玩家要求。',
      'The exposure table and curve use illustrative numbers that keep only the direction of the original findings. The widow, the congressman and the hearing dialogue are invented. In reality it was McDade himself who went back to the slides.',
      '曝露表と流行曲線は模式的な数値で、原著の傾向のみを反映しています。未亡人、議員、公聴会の会話は創作です。実際に標本を見直したのはマクデイド本人であり、誰かの指示によるものではありません。'),
  },
};
