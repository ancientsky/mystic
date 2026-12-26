// 「未明」: the long middle of Act IV (days 124-170) and the run-out of Act V (days 186-238).
// Twelve beats, each written twice. Which version a commander meets depends on what they did earlier: what they banked
// on the first night, whether they briefed honestly, whether anything stands committed on the Evidence Board, whether
// they sealed districts, whom they trusted. `trigger.slot` names the beat (only one event of a slot ever fires);
// `trigger.when` is the condition on the campaign so far (flags as `flag.<name>`, `commits` = axes committed,
// `commit.<axis>` = 0 | 1). None of these beats knows the hidden truth, and none of them states it.
import { T, fx } from './helpers.js';

const C = (id, label, hint, effects = '') => ({ id, label, hint, effects: fx(effects) });
const W = (v, op, value) => ({ var: v, op, value });
const EV = (id, act, speaker, slot, day, when, title, body, choices) => ({
  id: `mev.${id}`, act, packages: 'all', speaker, trigger: { slot, day, when }, title, body, choices,
});

export const EVENTS_FILL = [
  // ---- 1. the freezer: evidence that re-reads the first night -----------------------------------------------------
  EV('freezer-kept', 4, 'kirishima', 'freezer', [124, 133], [W('flag.banked_broad', '>=', 1)],
    T('第一晚留下的東西', 'What Was Kept the First Night', '最初の夜に残したもの'),
    T('霧島來電，聲音和平常一樣平。「第一晚，你要求把所有還在的檢體都留下來，不只留我們當時想驗的。冷凍櫃裡有四十一管，從來沒有人開過。」\n\n她停了一下。「我們那時不知道該問什麼。現在的問題不一樣了。這些檢體，可以拿來回答現在的問題。」',
      'Kirishima calls, her voice as level as ever. "On the first night you asked for every remaining specimen to be kept, not only the ones we meant to test. There are forty-one tubes in the freezer that nobody has opened."\n\nA pause. "We did not know then what to ask. The question is different now. These can answer today\'s question."',
      '霧島から電話が来た。声はいつも通り平らだ。「最初の夜、あなたは残っている検体をすべて保存するよう求めました。当時調べるつもりだったものだけでなく。冷凍庫に41本あります。誰も開けていません」\n\n少し間があった。「あのときは、何を問うべきか分かっていませんでした。今は問いが変わっています。あの検体で、今の問いに答えられます」'),
    [
      C('all', T('全部重驗，用現在的問題', 'Re-test all of them against today\'s question', 'すべてを、今の問いで調べ直す'), T('花錢、花一個星期。得到的是發病第一週的答案，而且沒有人能說你事後挑過。', 'Money and a week. What you get is an answer from the first week of illness, and nobody can say you picked afterwards.', '費用と1週間。得られるのは発症第1週の答えで、後から選んだとは誰にも言わせない。'), 'funds-20 days+2 proof+1 cred+2 flag:freezer_retested'),
      C('index', T('只驗最早的七管', 'Only the seven earliest tubes', '最も早い7本だけ調べる'), T('省錢。七個人的答案，很難說服七個人以外的人。', 'Cheaper. An answer from seven people rarely persuades anyone beyond the seven.', '安く済む。7人から得た答えは、その7人の外をなかなか説得できない。'), 'funds-6 cred+1 flag:freezer_retested'),
      C('keep', T('先不動：留給決定性的那一次', 'Leave them sealed for now', '今は封を切らない'), T('檢體只能用一次。留著，也表示現在不知道。', 'A specimen can be used once. Keeping it also means not knowing yet.', '検体は一度しか使えない。残すことは、今は分からないままでいることでもある。'), 'morale-1'),
    ]),
  EV('freezer-empty', 4, 'kirishima', 'freezer', [124, 133], [W('flag.banked_broad', '==', 0)],
    T('第一晚沒有留下的東西', 'What Was Not Kept the First Night', '最初の夜に残さなかったもの'),
    T('霧島來電。「我想重驗最早那一批檢體。清單在我手上：第一晚留下來的，只有當時打算驗的那幾項。其餘的在第三天依規定銷毀了。」\n\n她沒有責備誰的意思。她只是把事實說完。「我們留下的，是我們當時以為的答案。」',
      'Kirishima calls. "I wanted to re-test the earliest specimens. I have the inventory in front of me. What was kept from the first night is what we then intended to test. The rest was destroyed on day three, as the rules require."\n\nShe is not blaming anyone. She is finishing the fact. "We kept the answer we expected."',
      '霧島から電話が来た。「最初の検体を調べ直したかったのです。台帳が手元にあります。最初の夜に残されたのは、当時調べるつもりだった項目の分だけ。残りは3日目に、規定どおり廃棄されています」\n\n誰かを責めているのではない。事実を最後まで述べているだけだ。「私たちが残したのは、当時の私たちが予想していた答えでした」'),
    [
      C('blocks', T('向各醫院調病理蠟塊與剩餘血清', 'Ask the hospitals for pathology blocks and leftover sera', '各病院に病理ブロックと残余血清を求める'), T('慢，而且不完整。但那是唯一還留著第一週的地方。', 'Slow and incomplete. It is the only place the first week still exists.', '遅く、不完全だ。だが第1週がまだ残っている場所は、そこしかない。'), 'funds-12 days+4 proof+1 flag:freezer_retested'),
      C('rule', T('不追了；改掉規定：以後一律全留', 'Let it go; change the rule so that everything is kept next time', '追わない。次からはすべて残すよう規定を改める'), T('對這一次沒有幫助。對下一次有。', 'No help this time. Some help next time.', '今回の役には立たない。次回の役には立つ。'), 'cred+1 morale+1 flag:rule_keep_all'),
      C('silent', T('這件事不必寫進週報', 'This need not go into the weekly report', 'この件は週報に書かなくてよい'), T('霧島會照做。她會記得。', 'Kirishima will comply. She will remember.', '霧島は従う。そして覚えている。'), 'cred-2 morale-2'),
    ]),

  // ---- 2. a confident wrong theory from a credible colleague -----------------------------------------------------
  EV('towers-committed', 4, 'hsu', 'towers', [130, 141], [W('commit.route', '==', 1)],
    T('冷卻水塔', 'The Cooling Towers', '冷却塔'),
    T('許靜嵐把一張地圖攤在你桌上，上面畫了十一個圈。「冷卻水塔。港區三座、醫院兩座、科學園區六座。那個船員驗出退伍軍人菌，不是嗎？我把病例住址疊上去，七成落在圈裡。」\n\n她很少這麼確定。問題是，你已經對外說過另一件事了。而一張地圖上只要圈畫得夠多，什麼都會落在圈裡。',
      'Hsu Ching-lan spreads a map on your desk with eleven circles on it. "Cooling towers. Three at the harbour, two at the hospital, six in the science park. The crewman had Legionella, did he not? I laid the case addresses over it. Seventy per cent fall inside a circle."\n\nShe is seldom this sure. The trouble is that you have already told the world something else. And draw enough circles on a map and everything falls inside one.',
      '許静嵐があなたの机に地図を広げた。円が11個描いてある。「冷却塔です。港に3基、病院に2基、サイエンスパークに6基。あの船員からはレジオネラが出ましたよね。患者の住所を重ねました。7割が円の中です」\n\n彼女がここまで言い切るのは珍しい。問題は、あなたがすでに別のことを公に述べていることだ。そして、地図に円を十分な数だけ描けば、何でも円の中に入る。'),
    [
      C('test', T('花三天把它驗掉：採水、對照、算期望值', 'Spend three days testing it: water samples, controls, expected counts', '3日かけて検証する：採水、対照、期待値の計算'), T('你的立場不變，但你認真對待了一個反對它的假設。', 'Your position stands, and you took a rival hypothesis seriously.', '立場は変えない。ただ、対立する仮説を真剣に扱った。'), 'funds-8 days+3 cred+3 morale+2 flag:towers_tested'),
      C('dismiss', T('「我們已經有結論了。」', '"We already have our answer."', '「結論はもう出ています」'), T('省下三天。她以後會少拿一點東西來給你看。', 'Three days saved. She will bring you a little less from now on.', '3日を節約できる。彼女は今後、あなたに見せるものを少し減らすだろう。'), 'morale-4 cred-1 flag:towers_dismissed'),
      C('second', T('對外增列為「第二條調查方向」', 'Announce it as a "second line of inquiry"', '「第二の調査方針」として公表する'), T('看起來很開放。聽起來像是你自己也不信第一條。', 'It looks open-minded. It sounds as if you no longer believe the first line yourself.', '開かれた姿勢に見える。第一の方針を自分でも信じていないように聞こえる。'), 'believed-4 cred-3 heat+3 sim:theatre:1 flag:towers_announced'),
    ]),
  EV('towers-open', 4, 'hsu', 'towers', [130, 141], [W('commit.route', '==', 0)],
    T('冷卻水塔', 'The Cooling Towers', '冷却塔'),
    T('許靜嵐把一張地圖攤在你桌上，上面畫了十一個圈。「冷卻水塔。那個船員驗出退伍軍人菌，不是嗎？病例住址有七成落在圈裡。」\n\n四個月了，證據板上「傳播方式」那一欄還開著。沈部長的幕僚已經聽說了這張圖。一個空著的欄位，誰先放東西進去，就是誰的。',
      'Hsu Ching-lan spreads a map on your desk with eleven circles on it. "Cooling towers. The crewman had Legionella, did he not? Seventy per cent of the case addresses fall inside a circle."\n\nFour months in, the "route" column on the Evidence Board is still open. Minister Shen\'s staff have already heard about the map. An empty column belongs to whoever fills it first.',
      '許静嵐があなたの机に地図を広げた。円が11個描いてある。「冷却塔です。あの船員からはレジオネラが出ましたよね。患者の住所の7割が円の中です」\n\n4か月が過ぎ、エビデンス・ボードの「伝播経路」の列はまだ開いたままだ。沈部長の側近は、すでにこの地図の話を聞いている。空いた列は、最初に何かを置いた者のものになる。'),
    [
      C('test', T('先驗，三天；在那之前誰都不准宣布', 'Test first, three days; nobody announces anything before then', 'まず検証に3日。それまでは誰にも発表させない'), T('你擋下了一場記者會。部長不會感謝你，至少這個星期不會。', 'You have stopped a press conference. The minister will not thank you, at least not this week.', '記者会見を一つ止めた。部長は感謝しないだろう。少なくとも今週は。'), 'funds-8 days+3 pc-3 cred+3 flag:towers_tested'),
      C('announce', T('讓部長宣布：全市水塔清消', 'Let the minister announce it: disinfect every tower in the city', '部長に発表させる：市内全域の冷却塔を消毒'), T('民眾看得見有人在做事。做的事對不對，是另一回事。', 'The public can see that something is being done. Whether it is the right thing is another matter.', '市民には、何かが行われているのが見える。それが正しいことかどうかは、別の話だ。'), 'believed+4 cred-6 funds-15 sim:theatre:1 sim:misalloc:1 flag:towers_announced'),
      C('odds', T('「這是一個假設。我給它一成五。」', '"It is a hypothesis. I give it fifteen per cent."', '「これは仮説です。確率は15％と見ます」'), T('沒有人喜歡聽到機率。但這是你唯一說得出口的真話。', 'Nobody likes to be given odds. It is the only true thing you can say.', '確率を聞かされて喜ぶ者はいない。だが、あなたに言える本当のことはそれだけだ。'), 'cred+2 believed-2 flag:gave_odds'),
    ]),

  // ---- 3. families asking for an answer that does not exist ------------------------------------------------------
  EV('families-candid', 4, 'hsu', 'families', [137, 148], [W('flag.honest_brief', '>=', 1)],
    T('家屬的信', 'The Families\' Letter', '家族からの手紙'),
    T('四十三個家庭聯名寫了一封信，沒有透過律師，也沒有給記者。信很短：\n\n「第一場記者會，您說『我們還不知道』。我們當時很生氣。後來發現，只有您沒有改過口。所以想請您親自來一趟，把現在知道的、和還不知道的，當面告訴我們。」\n\n許靜嵐把信放下。「妳沒有答案可以給他們。」',
      'Forty-three families have signed a letter. It did not come through a lawyer and it did not go to a reporter. It is short:\n\n"At the first press conference you said, \'We do not know yet.\' We were angry then. Since then we have noticed that you are the only one who has not had to change the story. We ask you to come in person and tell us, face to face, what is known now and what is not."\n\nHsu puts the letter down. "You have no answer to give them."',
      '43の家族が連名で手紙を寄せた。弁護士を通してもいないし、記者にも渡していない。短い手紙だ。\n\n「最初の記者会見で、あなたは『まだ分かりません』と言いました。あのときは腹が立ちました。その後、言うことを変えずに済んでいるのはあなただけだと気づきました。どうか一度おいでになり、今分かっていることと、まだ分かっていないことを、直接話してください」\n\n許静嵐が手紙を置いた。「あなたには、渡せる答えがありません」'),
    [
      C('go', T('去。帶著那張寫了「不知道」的清單', 'Go, and take the list of what is not known', '行く。「分かっていないこと」の一覧を持って'), T('三個小時，沒有講稿。有人會哭，有人會罵。沒有人提早離開。', 'Three hours without a script. Some will weep and some will shout. Nobody will leave early.', '3時間、原稿なし。泣く人も、怒鳴る人もいる。途中で帰る人はいない。'), 'trust+5 morale+2 heat+2 days+1 flag:met_families'),
      C('write', T('回一封同樣短的信', 'Answer with a letter as short as theirs', '同じくらい短い手紙で返事をする'), T('字句都是對的。只是他們要的是你這個人到場。', 'Every word of it will be right. What they asked for was you in the room.', '言葉はどれも正しい。ただ、彼らが求めたのは、あなたがその場に来ることだった。'), 'trust-1 cred+1'),
      C('wait', T('等有答案再去', 'Go when there is an answer', '答えが出てから行く'), T('這個理由很正當。也可能永遠沒有那一天。', 'A respectable reason. That day may never come.', '筋の通った理由だ。その日は、来ないかもしれない。'), 'trust-4 morale-1'),
    ]),
  EV('families-quoted', 4, 'hsu', 'families', [137, 148], [W('flag.honest_brief', '==', 0)],
    T('家屬的信', 'The Families\' Letter', '家族からの手紙'),
    T('四十三個家庭聯名寫了一封信。信的第一頁不是他們的話，是你的：第一場記者會的逐字稿，其中一句用螢光筆畫了起來。\n\n第二頁只有一行。「請您親自來，把這句話當面再說一次，或者告訴我們，現在該改成什麼。」\n\n許靜嵐沒有看你。「妳現在也沒有答案可以給他們。」',
      'Forty-three families have signed a letter. Its first page is not in their words. It is in yours: the transcript of the first press conference, with one sentence marked in highlighter.\n\nThe second page has a single line. "Please come in person and say that sentence to us again, or tell us what it should now be changed to."\n\nHsu does not look at you. "You still have no answer to give them."',
      '43の家族が連名で手紙を寄せた。1枚目は彼らの言葉ではない。あなたの言葉だ。最初の記者会見の逐語録で、一つの文に蛍光ペンが引いてある。\n\n2枚目は一行だけ。「どうか直接おいでになり、この一文をもう一度私たちの前で言うか、今は何と言い直すべきなのかを教えてください」\n\n許静嵐はあなたを見ない。「今も、渡せる答えはありません」'),
    [
      C('own', T('去。先唸那一句，再說它哪裡說得太早', 'Go. Read the sentence aloud, then say where it spoke too soon', '行く。まずその一文を読み上げ、どこが早すぎたのかを述べる'), T('這是你這四個月最難的三個小時。走出來的時候，有人跟你握手。', 'The hardest three hours of these four months. On your way out, somebody shakes your hand.', 'この4か月で最もつらい3時間になる。帰り際に、誰かがあなたの手を握る。'), 'trust+4 cred+3 heat+3 days+1 flag:met_families flag:owned_first_brief'),
      C('write', T('回信，附上更正後的說法', 'Reply in writing, with the corrected wording', '書面で返事をし、訂正した表現を添える'), T('更正是對的。信也會被畫上螢光筆。', 'The correction is right. The letter, too, will be highlighted.', '訂正は正しい。その手紙にも、蛍光ペンが引かれるだろう。'), 'trust-1 cred+1'),
      C('lawyers', T('交給法務處理', 'Pass it to the legal office', '法務に回す'), T('法務會寫出一封沒有任何錯誤的信。', 'Legal will produce a letter with no errors in it.', '法務は、誤りの一つもない手紙を書くだろう。'), 'trust-6 heat+2 morale-2'),
    ]),

  // ---- 4. a chance to retract: the price of what is, or is not, on the Board ---------------------------------------
  EV('press-week', 4, 'nwosu', 'retract', [143, 154], [W('commits', '>=', 1)],
    T('便宜的一個星期', 'The Cheap Week', '安く済む一週間'),
    T('恩沃蘇把門帶上。「期中報告下週一送印。印出來以後，證據板上你承諾過的每一項，都會變成白紙黑字，附上日期。」\n\n她把草稿推過來，你承諾的那幾行用鉛筆框著。「如果你對哪一項的把握已經不如當時，這個星期改，代價最小。下週以後就不是修正了，是翻案。」',
      'Nwosu closes the door. "The interim report goes to press on Monday. Once it is printed, everything you have committed to on the Evidence Board is in black and white, with a date beside it."\n\nShe pushes the draft across. Your commitments are boxed in pencil. "If you are less sure of any of these than you were, this is the week when changing it costs least. After Monday it is no longer a correction. It is a reversal."',
      'ンウォスがドアを閉めた。「中間報告は月曜に印刷へ回ります。刷り上がれば、エビデンス・ボードであなたがコミットした項目は、すべて日付つきで活字になります」\n\n彼女が草稿を押しやる。あなたのコミットは鉛筆で囲んである。「どれかについて、確信が当時より薄れているなら、今週のうちに改めるのが一番安く済みます。月曜を過ぎれば、それは訂正ではありません。撤回です」'),
    [
      C('stand', T('「照印。」', '"Print it as it stands."', '「このまま刷ってください」'), T('你把名字和日期一起交了出去。', 'You hand over your name and the date together.', '名前と日付を、ともに差し出した。'), 'believed+2 flag:stood_by_board'),
      C('caveat', T('照印，但每一項後面加上把握程度', 'Print it, with a confidence level after each item', '刷るが、各項目に確信度を付記する'), T('多一欄數字。日後有人會拿這一欄來檢驗你，那正是它的用途。', 'One more column of numbers. Somebody will one day hold you to it, which is what it is for.', '数字の列が一つ増える。いつか誰かが、その列であなたを検証する。それがこの列の役目だ。'), 'cred+3 believed-1 flag:stated_confidence'),
      C('reopen', T('延後一週：我要回去看證據板', 'Delay a week: I want to go back to the Board', '1週間延ばす：ボードを見直したい'), T('延後本身就是新聞。但你還來得及改。', 'The delay is itself a story. You still have time to change your mind.', '延期そのものがニュースになる。だが、まだ考えを改める時間はある。'), 'days+5 pc-3 heat+2 flag:reopened_board'),
    ]),
  EV('press-week-empty', 4, 'nwosu', 'retract', [143, 154], [W('commits', '==', 0)],
    T('空著的那一頁', 'The Page Left Blank', '空白のままのページ'),
    T('恩沃蘇把門帶上。「期中報告下週一送印。第三章的標題是『目前評估』。」她把草稿翻到那一頁。那一頁是空的。\n\n「四個月，證據板上沒有一項承諾。我不是說你錯。不確定就說不確定，這是我來這裡的理由。但是空白頁印出去，別人會替你填。惠特洛克已經寄了一段文字過來，說可以『暫用』。」',
      'Nwosu closes the door. "The interim report goes to press on Monday. Chapter three is headed \'Current assessment\'." She turns the draft to that page. It is blank.\n\n"Four months, and not one commitment on the Evidence Board. I am not saying you are wrong. Saying you are unsure when you are unsure is why I came here. But print a blank page and somebody else will fill it. Whitlock has already sent a paragraph we may \'use for the time being\'."',
      'ンウォスがドアを閉めた。「中間報告は月曜に印刷へ回ります。第3章の表題は『現時点の評価』です」。彼女は草稿のそのページを開いた。白紙だった。\n\n「4か月で、エビデンス・ボードにコミットは一つもありません。あなたが間違っていると言うのではありません。確信がないときにそう言う。私はそのためにここへ来ました。ですが、白紙のまま刷れば、誰かが代わりに埋めます。ウィットロックはもう、『当面お使いください』という一段落を送ってきています」'),
    [
      C('odds', T('寫機率：每一欄，每個選項，照證據板現在的樣子', 'Print the odds: every column, every option, as the Board stands today', '確率を載せる：各列・各選択肢を、今のボードのとおりに'), T('這不是結論，可是是你的。四張表，沒有一個形容詞。', 'It is not a conclusion, but it is yours. Four tables and not one adjective.', '結論ではない。だが、あなたのものだ。表が四つ、形容詞は一つもない。'), 'cred+4 believed-2 flag:gave_odds flag:stated_confidence'),
      C('blank', T('空白就是事實，照印', 'The blank is the fact. Print it', '白紙が事実だ。そのまま刷る'), T('誠實，而且沒有人看得懂。', 'Honest, and nobody will know how to read it.', '誠実で、しかも誰にも読み方が分からない。'), 'believed-5 heat+3'),
      C('whitlock', T('用惠特洛克那一段，註明來源', 'Use Whitlock\'s paragraph, attributed', 'ウィットロックの一段落を、出典つきで使う'), T('那一頁不再空白。那一頁也不再是你的。', 'The page is no longer blank. Nor is it yours.', 'ページは白紙ではなくなる。あなたのものでもなくなる。'), 'pc+3 cred-5 flag:gbac_lead'),
    ]),

  // ---- 5. a small human moment --------------------------------------------------------------------------------------
  EV('parcel', 4, 'hayase', 'human-4', [149, 160], [W('flag.team_stayed', '==', 0)],
    T('苫小牧寄來的箱子', 'A Box from Tomakomai', '苫小牧から届いた箱'),
    T('一個紙箱從苫小牧寄到指揮中心，寄件人是早瀨醫師。裡面是三盒奶油夾心餅乾，和一張便條：「夜班用。請勿當作檢體。」\n\n箱子在海關多留了四天。申報單上「內容物」一欄，有人認真地寫了：「不明。來自疫區。」\n\n這是四個月來，辦公室第一次有人笑出聲。',
      'A cardboard box reaches the command centre from Tomakomai, sent by Dr Hayase. Inside are three boxes of butter sandwich biscuits and a note: "For the night shift. Not to be treated as specimens."\n\nCustoms held it for four extra days. Under "Contents" on the declaration somebody has written, in all seriousness: "Unknown. From an affected area."\n\nFor the first time in four months, somebody in the office laughs out loud.',
      '苫小牧から指揮センターに、段ボール箱が一つ届いた。差出人は早瀬医師。中身はバターサンドのビスケットが3箱と、メモが1枚。「夜勤用。検体として扱わないこと」\n\n箱は税関で4日余計に留め置かれた。申告書の「内容物」の欄には、誰かが大まじめにこう書いている。「不明。流行地域より」\n\nこの4か月で初めて、事務室で誰かが声を出して笑った。'),
    [
      C('share', T('拆開，夜班每人一塊；回一張便條', 'Open it, one each for the night shift, and send a note back', '開けて夜勤に一つずつ配り、返事のメモを送る'), T('十分鐘。沒有人談病例。', 'Ten minutes. Nobody mentions a case.', '10分間。誰も症例の話をしない。'), 'morale+4 flag:biscuits_shared flag:laughed'),
      C('log', T('請許靜嵐給它一個編號，再拆', 'Have Hsu give it a number first, then open it', '許静嵐に番号を振ってもらってから開ける'), T('她真的編了：31-117-餅-001。保管鏈完整。', 'She does. 31-117-BISC-001. The chain of custody is unbroken.', '彼女は本当に番号を振った。31-117-BISC-001。証拠保全の連鎖は途切れていない。'), 'morale+5 flag:biscuits_shared flag:laughed'),
      C('later', T('先放著，等這一波忙完', 'Put it aside until this push is over', 'この山場が終わるまで置いておく'), T('這一波不會忙完。箱子會在櫃子上放到最後一天。', 'This push will not be over. The box will sit on the cabinet until the last day.', 'この山場は終わらない。箱は最後の日まで、棚の上に置かれたままになる。'), 'morale-1'),
    ]),
  EV('boots', 4, 'batbayar', 'human-4', [149, 160], [W('flag.team_stayed', '>=', 1)],
    T('門口的靴子', 'The Boots by the Door', '戸口の長靴'),
    T('巴特巴雅爾從山區回來，把沾滿泥的雨鞋留在指揮中心門口。第二天早上，雨鞋還在，旁邊多了一張保管鏈標籤，是許靜嵐的字：\n\n「品項：雨鞋一雙。來源：獸醫。可靠度：A。內容：未知，疑似泥土。」\n\n巴特巴雅爾看了很久，拿筆在下面補了一行：「已洗。兩次。」\n\n這是四個月來，辦公室第一次有人笑出聲。',
      'Batbayar comes back from the hills and leaves her mud-caked boots at the door of the command centre. Next morning the boots are still there, with a chain-of-custody tag beside them in Hsu\'s handwriting:\n\n"Item: one pair of rubber boots. Source: veterinarian. Reliability: A. Contents: unknown, suspected soil."\n\nBatbayar studies it for a long time, then takes a pen and adds a line: "Washed. Twice."\n\nFor the first time in four months, somebody in the office laughs out loud.',
      'バトバヤルが山から戻り、泥だらけの長靴を指揮センターの戸口に置いていった。翌朝、長靴はまだそこにあり、横に証拠保全のタグが付いていた。許静嵐の字だ。\n\n「品目：長靴一足。出所：獣医師。信頼度：A。内容：不明、土の疑い」\n\nバトバヤルは長いことそれを眺め、ペンを取って一行書き足した。「洗浄済み。2回」\n\nこの4か月で初めて、事務室で誰かが声を出して笑った。'),
    [
      C('tag', T('在標籤上簽名：「指揮官已閱」', 'Sign the tag: "Seen by the commander"', 'タグに署名する：「指揮官確認済み」'), T('標籤會在門口掛到最後一天。', 'The tag will hang by the door until the last day.', 'タグは最後の日まで戸口に下がっている。'), 'morale+5 flag:boots_tagged flag:laughed'),
      C('tea', T('請兩個人喝茶，順便聽山區的事', 'Give them both tea and hear about the hills', '二人にお茶を出し、山の話を聞く'), T('二十分鐘。你聽到三件沒有寫進報告的事。', 'Twenty minutes. You hear three things that never reached a report.', '20分。報告書には書かれなかったことを、三つ聞く。'), 'morale+3 cred+1 flag:boots_tagged flag:laughed'),
      C('move', T('請她把鞋收好；這裡是指揮中心', 'Ask her to put the boots away; this is a command centre', '長靴を片づけるよう頼む。ここは指揮センターだ'), T('你說得對。辦公室又安靜了。', 'You are right. The office is quiet again.', 'あなたの言う通りだ。事務室はまた静かになる。'), 'morale-2'),
    ]),

  // ---- 6. the bill for what was, or was not, sealed -----------------------------------------------------------------
  EV('wardens-sealed', 4, 'shen', 'bill', [159, 169], [W('flag.lockdown_major', '>=', 1)],
    T('十四位里長', 'Fourteen Ward Chiefs', '14人の里長'),
    T('封區已經進入第三個月。十四位里長一起到指揮中心，沒有帶布條，帶的是帳本：停業的攤商、退租的店面、三個月沒有收入的碼頭臨時工。\n\n帶頭的那位很客氣。「當初說封，我們配合。現在只想問一句：封了以後，病例有比較少嗎？有的話，我們回去跟里民說。沒有的話，也請告訴我們。」\n\n沈部長看著你。這個問題，只有你答得出來。',
      'The sealed districts are in their third month. Fourteen ward chiefs come to the command centre together. They carry no banners. They carry ledgers: stalls closed, shop leases surrendered, casual dockers three months without pay.\n\nTheir spokesman is courteous. "When you said seal, we went along. We have one question now. Since the sealing, have there been fewer cases? If so, we will go back and tell our people. If not, please tell us that too."\n\nMinister Shen looks at you. Only you can answer.',
      '区域封鎖は3か月目に入った。14人の里長がそろって指揮センターに来た。横断幕は持っていない。持ってきたのは帳簿だ。休業した屋台、返された店舗、3か月収入のない港の日雇い。\n\n先頭の一人は丁寧だった。「封鎖と言われて、私たちは協力しました。今お聞きしたいのは一つだけです。封鎖してから、患者は減りましたか。減ったのなら、戻って住民にそう伝えます。減っていないのなら、それも教えてください」\n\n沈部長があなたを見る。答えられるのは、あなただけだ。'),
    [
      C('data', T('把封區前後的曲線攤開給他們看', 'Lay the curves before and after the sealing in front of them', '封鎖前後の曲線を、彼らの前に広げる'), T('不管曲線長什麼樣子，他們看到的是同一張圖。', 'Whatever the curves show, they will be looking at the same chart you are.', '曲線がどんな形であれ、彼らはあなたと同じ図を見ることになる。'), 'trust+4 cred+3 heat+2 flag:showed_wardens'),
      C('lift', T('分階段解封，條件寫明', 'Lift in stages, with the conditions in writing', '条件を明記して段階的に解除する'), T('等於承認有些區不必封那麼久。', 'It concedes that some districts need not have been sealed so long.', '一部の地区は、これほど長く封鎖する必要がなかったと認めることになる。'), 'trust+3 pc-3 cred-1 sim:lockdown:-1 flag:lifted_staged'),
      C('hold', T('「現在解封，前功盡棄。」', '"Lift it now and everything so far is wasted."', '「今解除すれば、これまでの努力が無駄になります」'), T('他們會回去照這句話轉述。帳本還是會繼續記。', 'They will go home and repeat it word for word. The ledgers will go on being kept.', '彼らは戻って、その言葉どおりに伝える。帳簿は付けられ続ける。'), 'trust-5 heat+3 sim:theatre:1'),
    ]),
  EV('wardens-open', 4, 'shen', 'bill', [159, 169], [W('flag.lockdown_major', '==', 0)],
    T('十四位里長', 'Fourteen Ward Chiefs', '14人の里長'),
    T('十四位里長一起到指揮中心。他們帶的是連署書：四千多個簽名，要求比照國外，把港區三個里封起來。\n\n帶頭的那位很客氣。「我們不懂傳染病。我們只知道，別的地方都有在封，我們這裡什麼都沒有。里民問我，是不是我們不重要？」\n\n沈部長看著你。封，至少看得見。',
      'Fourteen ward chiefs come to the command centre together. They carry a petition: more than four thousand signatures asking that three harbour wards be sealed, as is done abroad.\n\nTheir spokesman is courteous. "We do not understand infectious disease. We only know that other places are sealing, and here there is nothing. My people ask me whether we do not matter."\n\nMinister Shen looks at you. A cordon, at least, can be seen.',
      '14人の里長がそろって指揮センターに来た。持ってきたのは署名簿だ。4千人余りが、外国にならって港の三つの里を封鎖するよう求めている。\n\n先頭の一人は丁寧だった。「私たちは感染症のことは分かりません。分かっているのは、よそでは封鎖していて、ここでは何もしていないということだけです。住民に聞かれるのです。私たちは大事ではないのか、と」\n\n沈部長があなたを見る。封鎖なら、少なくとも目に見える。'),
    [
      C('explain', T('到里民大會去，說明為什麼不封', 'Go to the ward meeting and explain why not', '住民集会に出向き、なぜ封鎖しないのかを説明する'), T('兩個晚上。你會被問到三個你答不出來的問題。', 'Two evenings. You will be asked three questions you cannot answer.', '二晩かかる。答えられない質問を三つ受けるだろう。'), 'trust+4 cred+2 heat+2 days+1 flag:explained_no_seal'),
      C('visible', T('改派巡迴採檢車與衛教站進駐', 'Send mobile testing vans and information posts instead', '代わりに巡回検査車と相談所を配置する'), T('看得見，也有點用。至少不是一道牆。', 'Visible, and of some use. At least it is not a wall.', '目に見え、多少は役に立つ。少なくとも壁ではない。'), 'funds-12 trust+3 sim:ascertain:0.05 flag:vans_sent'),
      C('seal', T('封三個里，兩週', 'Seal the three wards for two weeks', '三つの里を2週間封鎖する'), T('連署的人會安心。有沒有用，兩週後也未必看得出來。', 'The petitioners will feel safer. Whether it helps may not be visible even after two weeks.', '署名した人々は安心する。効果があるかどうかは、2週間後にも見えないかもしれない。'), 'believed+3 trust+1 cred-3 funds-15 sim:lockdown:0.5 sim:theatre:1 flag:sealed_on_petition'),
    ]),

  // ---- 7. one daughter, one question --------------------------------------------------------------------------------
  EV('daughter-answer', 5, 'hsu', 'daughter', [187, 197], [W('flag.decisive_hit', '>=', 1)],
    T('一位女兒', 'A Daughter', 'ある娘'),
    T('三月底過世的一位病人，是退休的公車司機。他的女兒在指揮中心一樓等了兩個小時。她沒有預約。\n\n她只問一件事。「死亡證明書上寫的是『不明原因肺炎』。我父親開了三十一年公車，每一站的站名都背得出來。他不該用『不明』兩個字收尾。現在，您知道了嗎？」\n\n你知道了。只是報告要三個星期後才公布。',
      'One of the patients who died at the end of March was a retired bus driver. His daughter has waited two hours on the ground floor of the command centre. She has no appointment.\n\nShe asks one thing. "The death certificate says \'pneumonia, cause unknown\'. My father drove a bus for thirty-one years and knew the name of every stop. He should not end on the word \'unknown\'. Do you know now?"\n\nYou do. The report is not due out for three weeks.',
      '3月の末に亡くなった患者の一人は、元バス運転手だった。その娘が、指揮センターの1階で2時間待っていた。予約はない。\n\n尋ねたのは一つだけだった。「死亡診断書には『原因不明の肺炎』と書いてあります。父は31年間バスを運転し、停留所の名前をすべてそらで言えました。『不明』という言葉で終わるべき人ではありません。今は、お分かりですか」\n\nあなたは知っている。ただ、報告書の公表は3週間先だ。'),
    [
      C('tell', T('現在告訴她，請她在公布前先不對外說', 'Tell her now, and ask her to keep it until publication', '今伝え、公表までは外に話さないよう頼む'), T('她點頭，把那幾個字抄在手心大小的紙上。她沒有對任何人說。', 'She nods and copies the words onto a slip of paper the size of her palm. She tells no one.', '彼女はうなずき、手のひらほどの紙にその言葉を書き写した。誰にも話さなかった。'), 'trust+4 morale+2 flag:told_daughter'),
      C('amend', T('告訴她，並且今天就申請更正死亡證明', 'Tell her, and apply today to amend the certificate', '伝えたうえで、今日のうちに死亡診断書の訂正を申請する'), T('文件要跑六個單位。這是這四個月裡，你簽得最久的一份公文。', 'The paper must pass six offices. No document in these four months takes you longer to sign.', '書類は六つの部署を回る。この4か月で、署名に最も時間がかかった文書になる。'), 'trust+5 cred+2 pc-2 days+1 flag:told_daughter flag:certificates_amended'),
      C('wait', T('「三個星期後，報告會寫清楚。」', '"In three weeks the report will set it out."', '「3週間後、報告書に明記されます」'), T('程序上無可挑剔。她又等了三個星期。', 'Procedurally beyond reproach. She waits another three weeks.', '手続きとしては非の打ちどころがない。彼女はさらに3週間待った。'), 'trust-3 morale-2'),
    ]),
  EV('daughter-unknown', 5, 'hsu', 'daughter', [187, 197], [W('flag.decisive_hit', '==', 0)],
    T('一位女兒', 'A Daughter', 'ある娘'),
    T('三月底過世的一位病人，是退休的公車司機。他的女兒在指揮中心一樓等了兩個小時。她沒有預約。\n\n她只問一件事。「死亡證明書上寫的是『不明原因肺炎』。我父親開了三十一年公車，每一站的站名都背得出來。他不該用『不明』兩個字收尾。現在，您知道了嗎？」\n\n你不知道。你有一個最可能的解釋，和一張寫滿已經排除的東西的清單。',
      'One of the patients who died at the end of March was a retired bus driver. His daughter has waited two hours on the ground floor of the command centre. She has no appointment.\n\nShe asks one thing. "The death certificate says \'pneumonia, cause unknown\'. My father drove a bus for thirty-one years and knew the name of every stop. He should not end on the word \'unknown\'. Do you know now?"\n\nYou do not. You have a most likely explanation, and a long list of things ruled out.',
      '3月の末に亡くなった患者の一人は、元バス運転手だった。その娘が、指揮センターの1階で2時間待っていた。予約はない。\n\n尋ねたのは一つだけだった。「死亡診断書には『原因不明の肺炎』と書いてあります。父は31年間バスを運転し、停留所の名前をすべてそらで言えました。『不明』という言葉で終わるべき人ではありません。今は、お分かりですか」\n\nあなたは知らない。あるのは、最も有力な説明が一つと、除外できたものを書き連ねた長い一覧だ。'),
    [
      C('ruled', T('「還不知道。這是我們已經確定『不是』的東西。」', '"Not yet. This is what we are now certain it was not."', '「まだです。これは、違うと確かめられたものの一覧です」'), T('她把清單看完，摺好，收進皮包。「至少這些，不用再想了。」', 'She reads the list through, folds it and puts it in her bag. "At least I need not wonder about these."', '彼女は一覧を最後まで読み、畳んで鞄にしまった。「少なくとも、これについてはもう考えなくていいんですね」'), 'trust+3 cred+2 flag:told_daughter'),
      C('likely', T('把最可能的解釋當成答案告訴她', 'Give her the most likely explanation as the answer', '最も有力な説明を、答えとして伝える'), T('她得到了一個詞。這個詞日後要是改了，她會是第一個知道的人。', 'She has a word at last. If the word later changes, she will be the first to know.', '彼女は言葉を一つ手に入れた。その言葉が後で変われば、最初に知るのは彼女だ。'), 'believed+2 trust+1 cred-4 flag:overclaimed'),
      C('refer', T('請醫院的家屬聯絡窗口接手', 'Ask the hospital\'s family liaison to take over', '病院の家族連絡窓口に引き継ぐ'), T('窗口很專業。她要找的不是窗口。', 'The liaison office is professional. It is not what she came for.', '窓口は専門的だ。彼女が訪ねてきたのは、窓口ではない。'), 'trust-4 morale-2'),
    ]),

  // ---- 8. the notebook again: evidence that re-reads an earlier clue -----------------------------------------------
  EV('notebook-line', 5, 'ljavaus', 'notebook', [196, 207], [W('flag.notebook_trusted', '>=', 1)],
    T('沒有人問過的那一行', 'The Line Nobody Asked About', '誰も尋ねなかった一行'),
    T('勒法吾斯打電話來。「你們上次來，問的都是誰生病。我的本子裡還有一欄，你們沒有問。」\n\n她停了一下，像是在翻頁。「我每一頁的最下面，都會寫一行『這個禮拜跟平常不一樣的事』。三十四年的習慣。二月有三行。你們要不要聽？」\n\n許靜嵐已經在找車鑰匙了。',
      'Ljavaus telephones. "When you came, all your questions were about who was ill. There is another column in my book that you never asked about."\n\nA pause, as if she is turning pages. "At the foot of every page I write one line: \'what was different from usual this week\'. A habit of thirty-four years. February has three lines. Do you want to hear them?"\n\nHsu is already looking for the car keys.',
      'ラヴァウスから電話が来た。「この前あなた方が来たとき、尋ねたのは誰が病気になったかばかりでした。私のノートにはもう一つ欄があります。そこは聞かれませんでした」\n\nページをめくるような間があった。「どのページにも、一番下に一行書くんです。『今週、いつもと違ったこと』。34年の習慣です。2月は三行あります。聞きますか」\n\n許静嵐はもう、車の鍵を探している。'),
    [
      C('drive', T('開車上山，把三行抄回來，逐行查證', 'Drive up, copy the three lines and verify each one', '山へ車を走らせ、三行を写して一行ずつ裏を取る'), T('兩天。三行裡有一行，讓證據板上一張舊卡片換了意思。', 'Two days. One of the three lines changes the meaning of an old card on the Board.', '2日かかる。三行のうち一行が、ボードの古いカード1枚の意味を変える。'), 'days+2 proof+1 cred+2 cast:ljavaus:heard flag:notebook_reread'),
      C('phone', T('請她在電話裡唸', 'Ask her to read them over the telephone', '電話で読み上げてもらう'), T('她唸了。你記下來了。有些東西，要看到她怎麼寫，才知道她有多確定。', 'She reads them. You write them down. Some things you can only weigh by seeing how she wrote them.', '彼女は読み上げ、あなたは書き取った。彼女がどう書いたかを見なければ、確かさを測れないこともある。'), 'cred+1 flag:notebook_reread'),
      C('late', T('「報告已經定稿了，謝謝您。」', '"The report is already final. Thank you."', '「報告書はもう確定しています。ありがとうございます」'), T('她說好。她沒有再打來。', 'She says very well. She does not call again.', '彼女は分かりましたと言った。二度と電話は来なかった。'), 'trust-2 morale-2'),
    ]),
  EV('notebook-post', 5, 'ljavaus', 'notebook', [196, 207], [W('flag.notebook_trusted', '==', 0)],
    T('寄來的筆記本', 'The Notebook, by Post', '郵送されてきたノート'),
    T('一個牛皮紙袋寄到指揮中心，寄件地址是屏東山區的一個衛生室。裡面是一本筆記本的影本，每一頁都影印得很仔細，還附了一張字條：\n\n「春天的時候，我請衛生所轉告，說我有東西想給你們看。你們很忙，沒有來。現在大概比較有空了。——勒法吾斯」\n\n許靜嵐翻到二月那幾頁，很久沒有說話。',
      'A manila envelope reaches the command centre from a health station in the Pingtung hills. Inside is a photocopy of a notebook, every page copied with care, and a slip of paper:\n\n"In the spring I asked the health station to pass on that I had something to show you. You were busy and did not come. You may have more time now. Ljavaus"\n\nHsu turns to the pages for February and says nothing for a long while.',
      '屏東の山あいの衛生室から、指揮センターに茶封筒が届いた。中身はノートのコピーで、どのページも丁寧に写してある。紙切れが1枚添えてあった。\n\n「春に、お見せしたいものがあると衛生所に言づてを頼みました。皆さんはお忙しく、来られませんでした。今なら少しは時間がおありでしょう。ラヴァウス」\n\n許静嵐は2月のページを開き、長いあいだ何も言わなかった。'),
    [
      C('go', T('親自上山道謝，並把她的紀錄列入正式證據', 'Go up to thank her in person, and enter her record as formal evidence', '自ら山へ礼を言いに行き、彼女の記録を正式な証拠に加える'), T('晚了五個月。她還是倒了茶。', 'Five months late. She pours the tea all the same.', '5か月遅れた。それでも彼女はお茶を出してくれた。'), 'days+2 proof+1 trust+3 cred+2 cast:ljavaus:heard flag:notebook_reread flag:thanked_ljavaus'),
      C('annex', T('列入報告附錄，註明收到的日期', 'Put it in an annex, with the date it was received', '報告書の付録に収め、受領日を明記する'), T('日期會告訴讀者，它本來可以早五個月。', 'The date will tell every reader that it could have come five months sooner.', '日付は読む者に、これが5か月早く手に入ったはずだと教える。'), 'cred+2 heat+1 flag:notebook_reread'),
      C('file', T('歸檔', 'File it', 'ファイルに綴じる'), T('牛皮紙袋會被放進第十四號檔案櫃。', 'The envelope goes into filing cabinet fourteen.', '茶封筒は14番のキャビネットに収まる。'), 'cred-2 morale-3'),
    ]),

  // ---- 9. the rival is certain --------------------------------------------------------------------------------------
  EV('cosign', 5, 'whitlock', 'rival', [205, 216], [W('flag.gbac_access', '>=', 1)],
    T('請在這裡簽名', 'Sign Here, Please', 'こちらに署名を'),
    T('惠特洛克親自送來一份文件。封面：《31-117事件：最終評估》。聯合署名欄有兩行，他的已經簽了。\n\n「我們合作得很愉快。我想，結論由我們一起說，比較有分量。」他的語氣像是在幫你的忙。「內容你大致都同意。第四頁那個『高度信心』，只是措辭。」\n\n你翻到第四頁。那不只是措辭。',
      'Whitlock brings the document himself. The cover reads "Event 31-117: Final Assessment". There are two lines for joint signature, and his is already signed.\n\n"We have worked well together. A conclusion carries more weight, I think, when we give it jointly." He sounds as if he is doing you a favour. "You agree with most of it. The \'high confidence\' on page four is only wording."\n\nYou turn to page four. It is more than wording.',
      'ウィットロックが自ら文書を届けに来た。表紙には「31-117事案：最終評価」とある。連名の署名欄は2行で、彼の署名はもう入っている。\n\n「良い協力関係でした。結論は、我々が共同で述べた方が重みが出ると思いましてね」。恩を売るような口調だ。「内容にはおおむね同意でしょう。4ページの『高い確信』は、言い回しの問題にすぎません」\n\n4ページを開く。言い回しの問題ではなかった。'),
    [
      C('dissent', T('簽，但第四頁加註不同意見與你的把握程度', 'Sign, with a dissent and your own confidence level noted on page four', '署名するが、4ページに異論と自分の確信度を注記する'), T('他不喜歡註腳。註腳會被讀得比正文還仔細。', 'He dislikes footnotes. The footnote will be read more closely than the text.', '彼は脚注を嫌う。その脚注は、本文より念入りに読まれる。'), 'cred+3 pc-2 flag:dissent_noted'),
      C('refuse', T('不簽；發表你自己的版本', 'Do not sign; publish your own version', '署名せず、自分の版を公表する'), T('兩份報告，同一天。記者會先問哪裡不一樣。', 'Two reports on the same day. The press will ask first where they differ.', '同じ日に報告書が二つ。記者はまず、どこが違うのかを尋ねる。'), 'cred+2 pc-4 heat+3 sim:solidarity:-0.5 flag:own_report'),
      C('sign', T('簽', 'Sign', '署名する'), T('一個聲音，很有分量。那個聲音說的，比你知道的多。', 'One voice, and a weighty one. It says more than you know.', '声は一つになり、重みがある。その声は、あなたが知っている以上のことを語る。'), 'pc+4 believed+3 cred-6 flag:cosigned_gbac flag:overclaimed'),
    ]),
  EV('rival-report', 5, 'whitlock', 'rival', [205, 216], [W('flag.gbac_access', '==', 0)],
    T('另一份最終評估', 'The Other Final Assessment', 'もう一つの最終評価'),
    T('全球生物威脅評估中心在你的報告出爐前三週，發表了自己的《最終評估》。四十頁，「高度信心」出現了十一次。\n\n惠特洛克在記者會上很客氣。「MYSTIC的同仁非常辛苦。我們只是認為，世界不該再等下去了。」\n\n他的結論，和證據板上現在的樣子，有兩欄對不上。記者已經在問，哪一份才算數。',
      'Three weeks before your report is due, the Global Biothreat Assessment Center publishes its own "Final Assessment". It runs to forty pages, and "high confidence" appears eleven times.\n\nAt the press conference Whitlock is gracious. "Our colleagues at MYSTIC have worked extremely hard. We simply felt the world should not be kept waiting."\n\nHis conclusion differs from the Evidence Board, as it stands today, in two columns. Reporters are already asking which document counts.',
      'あなたの報告書が出る3週間前に、グローバル生物脅威評価センターが独自の「最終評価」を公表した。40ページで、「高い確信」という語が11回出てくる。\n\n記者会見でのウィットロックは丁重だった。「MYSTICの皆さんは大変な努力をされました。ただ、世界をこれ以上待たせるべきではないと考えたのです」\n\n彼の結論は、今のエビデンス・ボードと二つの列で食い違う。記者はもう、どちらの文書が正式なのかと尋ねている。'),
    [
      C('table', T('發一張對照表：兩份評估，逐欄，各自的證據', 'Publish a comparison: both assessments, column by column, with the evidence for each', '対照表を出す：二つの評価を列ごとに、それぞれの証拠つきで'), T('一張表。不評論他，只列證據。', 'One table. No comment on him, only the evidence.', '表を一つ。彼への論評はなく、証拠だけを並べる。'), 'funds-5 cred+4 heat+2 flag:compared_reports'),
      C('call', T('私下打給他，要求看他的原始資料', 'Ring him privately and ask to see his raw data', '内々に電話し、元データを見せるよう求める'), T('他答應得很爽快。資料什麼時候會到，他沒有說。', 'He agrees at once. He does not say when the data will arrive.', '彼は二つ返事で承諾した。データがいつ届くのかは言わなかった。'), 'pc-1 cred+1 sim:solidarity:0.5'),
      C('ignore', T('不回應；三週後用報告說話', 'No response; let the report speak in three weeks', '反応しない。3週間後に報告書で語る'), T('三週很長。這三週裡，世界只有一份最終評估。', 'Three weeks is a long time. For those three weeks the world has one final assessment.', '3週間は長い。その間、世界にある最終評価は一つだけだ。'), 'believed-5 cred-1'),
    ]),

  // ---- 10. the errata -----------------------------------------------------------------------------------------------
  EV('errata-open', 5, 'haddad', 'errata', [213, 224], [W('flag.revised_publicly', '>=', 1)],
    T('勘誤表', 'The Errata', '正誤表'),
    T('哈達德在白板上畫了一張表，兩欄：「我們說過」和「後來發現」。左欄十四行，右欄十四行。\n\n「你在四月公開修正過一次，所以這張表有一行已經是公開的。期刊問我們，願不願意把整張表當成論文的附錄。」她轉著筆。「如果……我們是唯一一個把自己的錯誤列成資料集的機構，那麼下一次，別人至少知道該從哪裡懷疑我們。」',
      'Haddad has drawn a table on the whiteboard with two columns: "What we said" and "What we later found". Fourteen rows on the left, fourteen on the right.\n\n"You corrected yourself in public once, back in April, so one row of this is public already. The journal asks whether we would attach the whole table as a supplement." She turns her pen over. "If we are the only agency that publishes its own errors as a data set, then next time people will at least know where to start doubting us."',
      'ハッダードがホワイトボードに表を描いた。列は二つ、「私たちが言ったこと」と「後で分かったこと」。左に14行、右に14行。\n\n「あなたは4月に一度、公に訂正しています。だからこの表の一行は、すでに公開済みです。学術誌から、表の全体を論文の付録にしないかと打診がありました」。彼女はペンを回した。「もし……自分たちの誤りをデータセットとして公表する機関が私たちだけなら、次のとき、人々は少なくとも、私たちのどこから疑えばいいのかを知っていることになります」'),
    [
      C('all', T('十四行全部公開', 'Publish all fourteen rows', '14行すべてを公表する'), T('其中三行很難看。那三行會是被引用最多的。', 'Three of them are ugly. Those three will be the most cited.', 'うち3行は見苦しい。最も引用されるのは、その3行だ。'), 'cred+5 heat+3 morale+2 flag:errata_published'),
      C('some', T('公開影響決策的那六行', 'Publish the six rows that changed a decision', '判断に影響した6行を公表する'), T('合理的範圍。誰來決定哪六行，是下一個問題。', 'A reasonable scope. Who chose the six is the next question.', '妥当な範囲だ。その6行を誰が選んだのか、が次の問いになる。'), 'cred+2 heat+1 flag:errata_published'),
      C('none', T('內部存查就好', 'Keep it for internal reference', '内部資料にとどめる'), T('哈達德把白板擦掉了。她擦得很慢。', 'Haddad wipes the whiteboard. She takes her time over it.', 'ハッダードはホワイトボードを消した。ゆっくりと消した。'), 'cred-1 morale-3'),
    ]),
  EV('errata-history', 5, 'haddad', 'errata', [213, 224], [W('flag.revised_publicly', '==', 0)],
    T('版本紀錄', 'The Version History', '変更履歴'),
    T('哈達德把筆電轉過來。螢幕上是MYSTIC網站一頁說明文件的版本紀錄。\n\n「一個研究生寫信來。她比對了我們網站上『目前評估』那一頁的存檔。五月初，有一段被改掉了，沒有公告，沒有註記。」她沒有看你。「如果她把這個寫成論文，標題不會是我們錯了，會是我們改了卻沒說。」',
      'Haddad turns her laptop round. On the screen is the version history of an explanatory page on the MYSTIC website.\n\n"A graduate student has written to us. She compared archived copies of our \'Current assessment\' page. Early in May one paragraph was changed, with no announcement and no note." She does not look at you. "If she writes this up, the headline will not be that we were wrong. It will be that we changed it and said nothing."',
      'ハッダードがノートパソコンをこちらへ向けた。画面にはMYSTICのウェブサイトにある説明ページの変更履歴が出ている。\n\n「大学院生から手紙が来ました。当サイトの『現時点の評価』のページを、保存された過去の版と比べたそうです。5月の初めに、一つの段落が書き換えられていました。告知も注記もありません」。彼女はあなたを見ない。「彼女がこれを論文にすれば、見出しは『誤っていた』にはなりません。『黙って書き換えた』になります」'),
    [
      C('notice', T('現在補發更正公告，註明原本的日期', 'Issue the correction notice now, giving the original date', '今から訂正告知を出し、元の日付を明記する'), T('晚了四個月的公告。晚了，但是有。', 'A notice four months late. Late, but it exists.', '4か月遅れの告知。遅れたが、出された。'), 'cred+2 believed-2 heat+2 flag:errata_published flag:late_notice'),
      C('thank', T('回信感謝她，並邀她一起整理完整的勘誤表', 'Write to thank her, and invite her to help compile a full errata', '礼状を書き、完全な正誤表の作成に加わるよう招く'), T('她答應了。她的論文多了一位不好應付的共同作者：你們的紀錄。', 'She accepts. Her paper gains an awkward co-author: your own records.', '彼女は応じた。彼女の論文には、手ごわい共著者が加わった。あなた方自身の記録だ。'), 'cred+4 heat+2 morale+2 flag:errata_published'),
      C('quiet', T('那是例行更新，不需要回應', 'It was a routine update and needs no reply', '定例の更新であり、回答は不要だ'), T('技術上沒有說謊。存檔網站不會忘記。', 'Technically no lie. The web archive does not forget.', '厳密には嘘ではない。ウェブのアーカイブは忘れない。'), 'cred-4 heat+3'),
    ]),

  // ---- 11. the whiteboard -------------------------------------------------------------------------------------------
  EV('whiteboard', 5, 'hsu', 'human-5', [221, 231], [W('flag.laughed', '==', 0)],
    T('七張便利貼', 'Seven Sticky Notes', '7枚の付箋'),
    T('區管中心三樓的白板，從第一天到現在沒有人擦過。七張便利貼還在，邊角都捲起來了，K-03那一張掉過兩次，是用膠帶貼回去的。\n\n負責打掃的阿姨今天第三次來問：「這個到底可不可以擦？我在這裡做了十九年，沒看過一塊白板可以髒這麼久。」\n\n許靜嵐站在白板前面，像在守一個犯罪現場。「不行。」她想了想。「……至少讓我先拍照。」她已經拍過三次了。',
      'Nobody has wiped the whiteboard on the third floor of the regional center since the first day. The seven sticky notes are still there, their corners curled. K-03\'s has fallen off twice and is held on with tape.\n\nThe cleaner asks today for the third time: "Can this be wiped or not? I have worked here nineteen years and never seen a whiteboard stay dirty this long."\n\nHsu stands in front of it as if guarding a crime scene. "No." She thinks. "At least let me photograph it first." She has photographed it three times already.',
      '区管制センター3階のホワイトボードは、初日から誰も消していない。7枚の付箋はまだ貼ってあり、角が丸まっている。K-03の1枚は二度落ちて、テープで留め直してある。\n\n清掃のおばさんが、今日三度目の質問に来た。「これ、結局消していいんですか。ここで19年働いていますけど、こんなに長く汚れたままのホワイトボードは初めてです」\n\n許静嵐は、事件現場を守るようにボードの前に立っている。「だめです」。少し考えた。「……せめて、先に写真を撮らせてください」。写真は、もう3回撮ってある。'),
    [
      C('archive', T('整塊白板拆下來，列入事件檔案', 'Take the whole board down and enter it in the event file', 'ボードごと取り外し、事案記録に加える'), T('阿姨得到一塊新白板。許靜嵐得到一個檔案編號。兩個人都很滿意。', 'The cleaner gets a new whiteboard. Hsu gets a file number. Both are content.', '清掃のおばさんは新しいボードを、許静嵐は記録番号を手に入れた。二人とも満足している。'), 'morale+4 cred+1 flag:whiteboard_kept'),
      C('stay', T('留著，直到最後一天', 'Leave it until the last day', '最後の日まで残す'), T('阿姨嘆了一口氣，把白板四周擦得特別乾淨。', 'The cleaner sighs and wipes round the board with particular care.', '清掃のおばさんはため息をつき、ボードの周りをとりわけ丁寧に拭いた。'), 'morale+3 flag:whiteboard_kept'),
      C('wipe', T('拍完第四次，就擦掉吧', 'After the fourth photograph, wipe it', '4回目の写真を撮ったら、消そう'), T('七張便利貼被收進一個信封。白板很白。', 'The seven notes go into an envelope. The whiteboard is very white.', '7枚の付箋は封筒に収められた。ボードはとても白い。'), 'morale+1'),
    ]),
  EV('eighth-note', 5, 'hsu', 'human-5', [221, 231], [W('flag.laughed', '>=', 1)],
    T('第八張便利貼', 'The Eighth Sticky Note', '8枚目の付箋'),
    T('區管中心三樓的白板，從第一天到現在沒有人擦過。七張便利貼還在，邊角都捲起來了。\n\n現在有第八張。不是病例。是那天辦公室裡有人笑出聲的時候，不知道誰順手貼上去的，上面只有一行：「今天有人笑了。」沒有署名，字跡不是許靜嵐的。她查過了。\n\n負責打掃的阿姨今天第三次來問：「這個到底可不可以擦？」她指著第八張。「這一張我覺得可以留。」',
      'Nobody has wiped the whiteboard on the third floor of the regional center since the first day. The seven sticky notes are still there, their corners curled.\n\nThere is now an eighth. It is not a case. Somebody stuck it up on the day the office laughed out loud, and it has one line on it: "Today somebody laughed." It is unsigned, and the handwriting is not Hsu\'s. She has checked.\n\nThe cleaner asks today for the third time: "Can this be wiped or not?" She points at the eighth note. "This one I think can stay."',
      '区管制センター3階のホワイトボードは、初日から誰も消していない。7枚の付箋はまだ貼ってあり、角が丸まっている。\n\n今は8枚目がある。症例ではない。事務室で誰かが声を出して笑ったあの日に、誰かがついでに貼ったものだ。書いてあるのは一行だけ。「今日、誰かが笑った」。署名はなく、許静嵐の字でもない。彼女は調べたそうだ。\n\n清掃のおばさんが、今日三度目の質問に来た。「これ、結局消していいんですか」。そして8枚目を指さした。「これは、残していいと思いますけど」'),
    [
      C('archive', T('八張一起，連白板列入事件檔案', 'All eight, board and all, into the event file', '8枚とも、ボードごと事案記録に加える'), T('檔案清點表上寫著：便利貼八張。稽核的人日後會問第八張是什麼。', 'The inventory reads: sticky notes, eight. An auditor will one day ask what the eighth is.', '目録にはこう書かれた。付箋、8枚。いつか監査の担当者が、8枚目は何かと尋ねるだろう。'), 'morale+4 cred+1 flag:whiteboard_kept'),
      C('stay', T('留著，直到最後一天', 'Leave it until the last day', '最後の日まで残す'), T('阿姨點點頭，把白板四周擦得特別乾淨。', 'The cleaner nods and wipes round the board with particular care.', '清掃のおばさんはうなずき、ボードの周りをとりわけ丁寧に拭いた。'), 'morale+3 flag:whiteboard_kept'),
      C('who', T('請許靜嵐別再查是誰寫的', 'Ask Hsu to stop investigating who wrote it', '誰が書いたのか、許静嵐に調べるのをやめてもらう'), T('她很不情願地結案了。來源欄填的是：「不明。良性。」', 'She closes the case with great reluctance. Under "Source" she enters: "Unknown. Benign."', '彼女はしぶしぶ調査を打ち切った。出所の欄にはこう記入した。「不明。良性」'), 'morale+5 flag:whiteboard_kept'),
    ]),

  // ---- 12. the last snapshot of the Board ---------------------------------------------------------------------------
  EV('last-column', 5, 'nwosu', 'snapshot', [229, 238], [W('commits', '>=', 3)],
    T('最後一欄', 'The Last Column', '最後の列'),
    T('恩沃蘇把證據板的最後一張快照印出來，準備收進正式紀錄。四欄裡，你已經關了至少三欄。\n\n「報告的讀者會先看這一頁。」她用筆尖點著。「他們想看到四個答案。我想看到的是：每一個答案後面，有沒有寫『什麼證據出現，我們就會改變看法』。」\n\n她抬頭。「這一行，你寫，還是不寫？」',
      'Nwosu prints the last snapshot of the Evidence Board for the formal record. Of the four columns you have closed at least three.\n\n"Readers of the report will look at this page first." She taps it with her pen. "They want to see four answers. What I want to see, after each answer, is whether it says what evidence would make us change our mind."\n\nShe looks up. "That line. Do you write it, or not?"',
      'ンウォスが、エビデンス・ボードの最後のスナップショットを印刷した。正式な記録に収めるためだ。四つの列のうち、あなたは少なくとも三つを閉じている。\n\n「報告書の読み手は、まずこのページを見ます」。ペン先で紙を叩く。「彼らが見たいのは四つの答えです。私が見たいのは、それぞれの答えの後ろに『どんな証拠が出たら私たちは見解を改めるか』が書いてあるかどうかです」\n\n彼女は顔を上げた。「その一行を、書きますか、書きませんか」'),
    [
      C('write', T('每一欄都寫', 'Write it for every column', 'すべての列に書く'), T('四行。日後要是有人證明你錯了，用的會是你自己寫下的標準。', 'Four lines. If anyone ever proves you wrong, it will be by the standard you wrote down yourself.', '4行。いつか誰かがあなたの誤りを証明するなら、使われるのはあなた自身が書いた基準だ。'), 'cred+4 morale+1 flag:falsifiers_written'),
      C('weak', T('只在最沒把握的那一欄寫', 'Only for the column you are least sure of', '最も確信のない列にだけ書く'), T('誠實地指出了最弱的地方。其餘三欄，看起來比實際上更硬。', 'An honest pointer to the weakest place. The other three look firmer than they are.', '最も弱い箇所を正直に示した。残りの三つは、実際より固く見える。'), 'cred+2 flag:falsifiers_written'),
      C('none', T('不寫：結論就是結論', 'Leave it out: a conclusion is a conclusion', '書かない：結論は結論だ'), T('頁面很乾淨。恩沃蘇把筆蓋上了。', 'The page is clean. Nwosu puts the cap back on her pen.', 'ページはすっきりしている。ンウォスはペンに蓋をした。'), 'believed+2 cred-3'),
    ]),
  EV('open-columns', 5, 'nwosu', 'snapshot', [229, 238], [W('commits', '<=', 2)],
    T('還開著的欄位', 'The Columns Still Open', '開いたままの列'),
    T('恩沃蘇把證據板的最後一張快照印出來，準備收進正式紀錄。四欄裡，至少有兩欄到今天還開著。\n\n「我不要你為了報告好看，在最後一週把它們關起來。」她把紙放在你面前。「我要的是另一段：這幾欄為什麼開到最後，以及當初缺了什麼證據，才讓它們關不起來。」\n\n「那一段，是下一次事件的人最需要讀的。」',
      'Nwosu prints the last snapshot of the Evidence Board for the formal record. Of the four columns, at least two are still open today.\n\n"I do not want you to close them in the final week so that the report looks tidy." She puts the sheet in front of you. "I want a different paragraph: why these columns stayed open to the end, and what evidence was missing that would have let them close."\n\n"That paragraph is the one the people at the next event will most need to read."',
      'ンウォスが、エビデンス・ボードの最後のスナップショットを印刷した。正式な記録に収めるためだ。四つの列のうち、少なくとも二つは今日もまだ開いている。\n\n「報告書の見栄えのために、最後の週になって閉じてほしくはありません」。彼女は紙をあなたの前に置いた。「欲しいのは別の段落です。この列がなぜ最後まで開いていたのか、どんな証拠が欠けていたために閉じられなかったのか」\n\n「次の事案に当たる人たちが、一番読む必要があるのはその段落です」'),
    [
      C('missing', T('寫：缺了什麼、為什麼缺、下次要先留什麼', 'Write it: what was missing, why, and what to secure first next time', '書く：何が欠け、なぜ欠け、次は何を先に確保すべきか'), T('一頁半。沒有結論，但每一句都用得上。', 'A page and a half. It has no conclusion, and every sentence in it can be used.', '1ページ半。結論はないが、どの文も役に立つ。'), 'cred+4 morale+2 flag:falsifiers_written'),
      C('blame', T('寫：資料取得受阻，責任不在本中心', 'Write that access to data was obstructed and the fault lies elsewhere', '書く：データの入手を妨げられ、責任は当センターにはない'), T('有一部分是真的。讀的人會自己判斷是哪一部分。', 'Part of it is true. Readers will decide for themselves which part.', '一部は事実だ。どの部分がそうなのかは、読む者が自分で判断する。'), 'cred-3 pc-2 heat+3'),
      C('close', T('還是關起來：選最可能的', 'Close them after all, on the likeliest option', 'やはり閉じる：最も有力な選択肢で'), T('報告有了四個答案。其中幾個，是最後一週才出現的。', 'The report has its four answers. Some of them appeared only in the final week.', '報告書には四つの答えがそろった。そのいくつかは、最後の週になって現れたものだ。'), 'believed+3 cred-4 flag:overclaimed'),
    ]),
];
