// Field investigations II: foodborne and waterborne outbreaks. Questionnaire craft, attack rates, sampling.
import { E, C } from '../dsl.js';

export const FIELD_FOOD = [
  E('fd_fb_questionnaire', '1-6', 'enteric', { pov: 'investigator', tags: 'craft questionnaire', w: 1.6 },
    ['問卷上的第十七道菜', 'The seventeenth dish on the questionnaire', '調査票の十七品目'],
    ['辦桌，二十八桌，九十一人腹瀉。菜單上十二道菜，我照著做了問卷。學姐看了一眼，加了三行：飯前的瓜子、席間的冰塊、以及「有沒有打包帶回家」。\n\n「菜單是主人記得的，」她說，「吃的是客人記得的。」第十七項是打包的米糕，隔天早上微波過。',
      'A banquet: twenty-eight tables and ninety-one people with diarrhoea. The menu has twelve dishes, and I built the questionnaire from it. My senior glances at it and adds three lines: the melon seeds before the meal, the ice in the drinks, and "did you take food home?"\n\n"The menu is what the host remembers," she says. "What matters is what the guests remember." Item seventeen is the glutinous rice taken home and reheated the next morning.',
      '宴席、二十八卓、九十一人が下痢。献立は十二品で、それをもとに調査票を作りました。先輩はひと目見て、三行足します。食前のかぼちゃの種、飲み物の氷、そして「持ち帰ったか」。\n\n「献立は主人が覚えていること。大事なのは、客が覚えていること」。十七項目目は、持ち帰って翌朝温め直したおこわでした。'],
    [
      C('add', ['把三行加進去，重新問九十一個人', 'Add the three lines and ask all ninety-one again', '三行を足し、九十一人に聞き直す'], ['米糕的相對風險是十一點四', 'The rice gives a relative risk of 11.4', 'おこわの相対危険度は十一・四'], 'data+6 asc:14@t', { sets: 'fd_ask_guests' }),
      C('ten', ['先問十個人試做，再定版', 'Pilot it on ten people before finalising it', '十人に試してから確定する'], ['第四個人就提到了米糕', 'The fourth person mentions the rice', '四人目が、おこわの話をしました'], 'data+5 burn+1', { sets: 'fd_ask_guests' }),
      C('menu', ['照菜單十二道菜發出去', 'Send it out with the twelve dishes', '献立の十二品で配る'], ['十二道菜的相對風險，都不到二', 'None of the twelve gives a relative risk above two', '十二品のどれも、相対危険度は二に届きません'], 'data+1 burn+2 p(.4){seed+8@t}'),
    ]),

  E('fd_fb_incubation', '1-6', 'enteric', { pov: 'epi_physician', tags: 'craft incubation', w: 1.6 },
    ['兩小時，還是三十小時', 'Two hours, or thirty', '二時間か、三十時間か'],
    ['便當工廠供應的午餐，下午一到三點，四十七人嘔吐，幾乎沒有發燒，大多六小時內就好了。另一群人，隔天半夜才開始，水瀉、發燒、肚子絞痛。\n\n同一個便當，兩種故事。病原不會看時鐘，但是它們各有各的節奏：有的是吃下毒素，有的是吃下細菌再等它長大。',
      'Lunch from a bento factory. Between one and three in the afternoon forty-seven people vomit, with almost no fever, and most are well within six hours. Another group begins in the small hours of the next day with watery diarrhoea, fever and cramps.\n\nOne lunch box, two stories. Pathogens do not read clocks, but each has its own rhythm: some are a toxin already made, others are bacteria that must grow in you first.',
      '弁当工場の昼食です。午後一時から三時にかけて四十七人が嘔吐し、熱はほとんどなく、多くは六時間で回復しました。別の一群は、翌日の深夜に水様の下痢、発熱、腹痛で始まります。\n\n同じ弁当、二つの物語。病原体は時計を読みませんが、それぞれの調子があります。できあがった毒素を食べた場合と、細菌を食べて体内で増えるのを待つ場合です。'],
    [
      C('split', ['當作兩起事件分開分析，分別採檢', 'Treat them as two outbreaks, analysed and sampled apart', '二つの事例として分けて分析し、別々に検体を採る'], ['一邊是炒飯放了四小時，一邊是生熟食共用的那塊砧板', 'One is fried rice left out four hours. The other is one chopping board for raw and cooked', '一方は四時間常温に置いた炒飯、もう一方は生と加熱済みで共用したまな板'], 'data+7 asc:14@t', { sets: 'fd_two_agents' }),
      C('ask', ['先問症狀與時間，不要先問病原', 'Ask about symptoms and timing before naming any organism', '病原体より先に、症状と時間を聞く'], ['嘔吐為主、很快好：那是毒素的樣子', 'Vomiting, quickly over: that is the shape of a toxin', '嘔吐が主で、すぐ治まる。それは毒素のかたちです'], 'data+5', { sets: 'fd_two_agents' }),
      C('one', ['合併統計，找單一病原', 'Pool them and look for one organism', '一つにまとめ、単一の病原体を探す'], ['平均潛伏期十六小時，沒有一個人符合', 'The mean incubation is sixteen hours, and it fits nobody', '平均潜伏期は十六時間。誰にも当てはまりません'], 'data-2 asc:7@t'),
    ]),

  E('fd_fb_handler', '1-6', 'enteric', { pov: 'investigator', tags: 'food-handler norovirus', w: 1.5 },
    ['廚師的那兩天', 'The cook\'s two days', '調理師の二日間'],
    ['學校午餐，三班一百二十人，吐。其中一位廚工上週日拉肚子，週一照常上班，因為請假要自己找代班，而且時薪沒了。\n\n她很誠實，第一句就說了。現在的問題是：如果通報上去，她會被記過、可能被解約；而且，下一個人就不會說了。',
      'School lunch, and a hundred and twenty children in three classes are vomiting. One kitchen worker had diarrhoea on Sunday and came in on Monday, because taking leave means finding your own replacement and losing the hours.\n\nShe is honest; she says so at once. Now, if this is reported, she will have it on her record and may lose the contract. And the next person will not say so.',
      '学校給食で、三クラス百二十人が嘔吐しました。調理員の一人が日曜に下痢をし、月曜は出勤しています。休むには代わりを自分で探さねばならず、時給も減るからです。\n\n彼女は正直で、最初にそう話しました。問題はここからです。報告すれば、記録に残り、契約を失うかもしれない。そして次の人は、もう話さなくなります。'],
    [
      C('policy', ['照實記錄，同時要求學校：病假不扣薪、由校方找代班', 'Record it, and require the school to pay sick leave and find the cover itself', '事実を記録し、同時に学校に求める。病欠は減給せず、代替は学校が探す'], ['新規定上路後兩個月，主動回報的廚工有九位', 'In the two months after the new rule, nine kitchen workers report in', '新しい決まりの二か月で、自分から申告した調理員が九人'], 'data+5 trust+.03@t asc:14@t', { cost: [1, 0], sets: 'fd_sick_pay' }),
      C('hide', ['不寫她的名字，只寫「一名工作人員」', 'Leave her name out and write "a member of staff"', '名前は書かず「職員一名」とする'], ['保護了她。下一所學校沒有學到任何事', 'She is protected. The next school learns nothing', '彼女は守られました。次の学校は、何も学びません'], 'data+2 trust+.01@t'),
      C('blame', ['依規定移送處分', 'Refer her for penalty, as the rules require', '規定どおり処分を求める'], ['第二個月，另一間廚房沒有人生過病', 'In the second month, at another kitchen, nobody has ever been ill', '二か月目、別の調理場では「誰も病気をしたことがない」ことになりました'], 'data-3 trust-.03@t p(.4){seed+10@r}'),
    ]),

  E('fd_fb_leftovers', '1-6', 'enteric', { pov: 'investigator', tags: 'sampling craft', w: 1.4 },
    ['留樣冰箱是空的', 'The sample refrigerator is empty', '保存食の冷蔵庫が空だった'],
    ['團膳公司依規定要留樣四十八小時。我打開冰箱，六個保鮮盒，標籤都是昨天的，今天的那一格空著。經理說：「今天比較忙。」\n\n沒有食餘，就要靠別的東西說話：垃圾桶、砧板、水槽的濾網、工作人員的糞便檢體，還有外送單上的時間。',
      'A catering company must keep samples for forty-eight hours. I open the refrigerator: six boxes, all labelled yesterday. Today\'s space is empty. "We were busy today," says the manager.\n\nWith no leftovers, other things must speak: the bin, the chopping boards, the sink strainer, stool samples from the staff, and the times on the delivery dockets.',
      '給食会社は、保存食を四十八時間取っておく決まりです。冷蔵庫を開けると、保存容器が六つ、どれも昨日の日付。今日の分の場所は空です。「今日は忙しくて」と責任者。\n\n食べ残しがなければ、ほかのものに語ってもらうしかありません。ごみ箱、まな板、流しのこし網、職員の便の検体、そして配送伝票の時刻です。'],
    [
      C('bin', ['採垃圾桶、濾網與砧板，並調外送單時間', 'Sample the bin, the strainer and the boards, and take the delivery times', 'ごみ箱、こし網、まな板を採り、配送時刻も調べる'], ['外送單顯示：第一批出門前，在車上放了三小時', 'The dockets show the first batch sat in the van for three hours', '伝票によれば、最初の便は車内に三時間置かれていました'], 'data+6 asc:14@t', { sets: 'fd_other_voices' }),
      C('fine', ['先依違規未留樣處分', 'Penalise the failure to keep samples', '保存食がないことを、まず処分する'], ['罰單開了。病原還是不知道', 'The fine is issued. The organism is still unknown', '過料は出しました。病原体は、わからないままです'], 'data+1 trust-.01@t'),
      C('stool', ['請全體工作人員採便，並詢問上週症狀', 'Ask all staff for stool samples and about last week\'s symptoms', '職員全員の便検体と、先週の症状を聞く'], ['兩位陽性，其中一位是沒有症狀的', 'Two are positive, one of them with no symptoms at all', '二人が陽性。うち一人は、まったく無症状でした'], 'data+5 burn+1'),
    ]),

  E('fd_fb_vibrio', '1-6', 'enteric', { pov: 'epi_physician', months: [5, 10], tags: 'seafood vibrio', w: 1.3 },
    ['夏天的海鮮攤', 'A seafood stall in summer', '夏の海鮮屋台'],
    ['六月，海產店，十九人水瀉腹痛，潛伏期十二到十八小時。菜單上有生魚片、燙蝦、炒花枝。\n\n老闆說蝦子都有燙過。學姐蹲在後場看了十分鐘，站起來說：「燙過的蝦，裝回原來那個紅色籃子。那個籃子，剛剛裝過活的。」',
      'June, a seafood restaurant, nineteen people with watery diarrhoea and cramps twelve to eighteen hours after eating. The menu has raw fish, blanched prawns and fried squid.\n\nThe owner says the prawns were all cooked. My senior crouches in the back for ten minutes and then stands up. "The cooked prawns go back into that red basket. That basket had live ones in it just now."',
      '六月の海鮮料理店。十九人が食後十二〜十八時間で水様の下痢と腹痛。献立は刺身、ゆでエビ、イカ炒めです。\n\n店主は「エビは火を通している」と言います。先輩は厨房の奥で十分しゃがんで見ていて、立ち上がりました。「ゆでたエビを、あの赤いかごに戻しています。あのかごには、さっきまで生きたエビが入っていました」。'],
    [
      C('basket', ['把籃子的動線畫出來，教店家分色', 'Draw the baskets\' route and teach them to keep colours apart', 'かごの動線を描き、色で分ける方法を教える'], ['三個月後回訪，紅籃子只裝生的', 'On a return visit three months later the red baskets hold only raw', '三か月後に再訪すると、赤いかごには生のものしか入っていませんでした'], 'data+5 asc:14@t trust+.03@t', { sets: 'fd_cross_contam' }),
      C('raw', ['停售生食三十天', 'Stop raw sales for thirty days', '生食の提供を三十日停止する'], ['生魚片其實是別家的供應商送的', 'The raw fish in fact came from another supplier', '刺身は、実は別の業者からのものでした'], 'econ-.001@t asc:7@t data+1'),
      C('wait', ['等檢驗報告再決定', 'Wait for the laboratory before deciding', '検査結果を待ってから決める'], ['週末，同一個籃子，又出了八個人', 'At the weekend the same basket produces eight more', '週末、同じかごから、さらに八人出ました'], 'seed+8@t data+2'),
    ]),

  E('fd_wb_simple_water', '1-6', 'enteric', { pov: 'investigator', tags: 'water rural', w: 1.4 },
    ['簡易自來水的那一段路', 'Where the village water comes from', '簡易水道の、その一区間'],
    ['山上的村子，二十一人腹瀉，不是同一餐。水來自簡易自來水，水源在上游兩公里。我們沿著管線走，第一公里都很好。\n\n第一點四公里處，管線露出地面，旁邊是新的工寮和三間流動廁所。管線有一處用膠帶纏著。沒有人做錯事，只是沒有人同時看到這兩樣東西。',
      'A mountain village, twenty-one people with diarrhoea, and no shared meal. The water comes from a village supply, the source two kilometres upstream. We walk the pipe. The first kilometre is fine.\n\nAt one point four the pipe is above ground, and beside it are a new workers\' hut and three portable toilets. One joint is wrapped in tape. Nobody did anything wrong. It is only that nobody saw both things at once.',
      '山の村で二十一人が下痢、共通の食事はありません。水は簡易水道で、水源は二キロ上流。管に沿って歩くと、最初の一キロは問題ありません。\n\n一・四キロ地点で管が地表に出ており、その横に新しい作業員の小屋と仮設トイレが三つ。継ぎ目の一か所が、テープで巻かれていました。誰も悪いことはしていません。二つを同時に見た人が、いなかっただけです。'],
    [
      C('walk', ['把整條管線走完，標出每一個接頭', 'Walk the whole line and mark every joint', '管線を最後まで歩き、継ぎ目をすべて記録する'], ['一共十九個接頭，其中四個在水面以下', 'Nineteen joints in all, four of them below water', '継ぎ目は全部で十九、うち四つは水面下にありました'], 'data+6 asc:21@t', { sets: 'fd_walk_pipe' }),
      C('chlor', ['先加氯並公告煮沸，同時安排工寮的廁所改接', 'Chlorinate and advise boiling, and move the hut\'s toilets', '塩素を入れて煮沸を呼びかけ、小屋のトイレの配置を変える'], ['村長說，煮沸是老人家最會的事', 'Boiling, says the village head, is what the old people do best', '村長は「煮沸なら、お年寄りがいちばん得意だ」と言いました'], 'trust+.03@t asc:14@t data+3', { cost: [1, 0] }),
      C('tank', ['只採水源的水送驗', 'Sample the source and send it off', '水源の水だけを採って検査に出す'], ['水源很乾淨。它一直都很乾淨', 'The source is clean. It always was', '水源はきれいでした。ずっと、きれいだったのです'], 'data+1 p(.5){seed+12@t}'),
    ]),

  E('fd_wb_pool', '1-6', 'enteric', { pov: 'investigator', months: [6, 9], tags: 'pool cryptosporidium', w: 1.2 },
    ['游泳池，加氯也沒有用的那一種', 'The pool, and the one that chlorine does not kill', 'プール、塩素が効かないもの'],
    ['夏令營，三十四個孩子水瀉，有的拉了十天。泳池的餘氯紀錄完全合格，老闆很得意地拿出來給我看。\n\n隱孢子蟲對氯有抵抗力，合格的餘氯擋不住它。真正的關鍵是：那十天裡，有沒有人在池裡「有狀況」，以及之後做了什麼。工讀生小聲說：「第三天有一個小朋友⋯⋯我們撈起來，有加氯。」',
      'A summer camp, thirty-four children with watery diarrhoea, some for ten days. The pool\'s chlorine log is perfect, and the owner shows it to me proudly.\n\nCryptosporidium resists chlorine; a good reading will not stop it. What matters is whether there was an accident in the water during those ten days, and what was done afterwards. A student helper says quietly: "On the third day a little one... we scooped it out and added chlorine."',
      'サマーキャンプで、三十四人の子どもが水様の下痢、十日続いた子もいます。プールの残留塩素の記録は完璧で、経営者は誇らしげに見せてくれました。\n\nクリプトスポリジウムは塩素に強く、基準どおりの濃度では防げません。大切なのは、その十日間に水の中で「事故」があったかと、その後何をしたかです。アルバイトの学生が小声で言いました。「三日目に、小さい子が⋯⋯すくって、塩素を足しました」。'],
    [
      C('teach', ['教他們正確的處置：關閉、排空或超氯，並記錄每一次事件', 'Teach the correct response: close, drain or hyperchlorinate, and log every accident', '正しい対応を教える。閉鎖、排水または高濃度塩素処理、そして事故の記録'], ['他們做了一塊牌子，掛在池邊', 'They make a sign and hang it by the pool', 'プールサイドに、手製の看板が掛けられました'], 'data+5 npi:hygiene:2:21@t trust+.03@t', { sets: 'fd_pool_rules' }),
      C('close', ['停業清消，兩週後複檢', 'Close for cleaning and re-inspect in two weeks', '営業停止、消毒し、二週間後に再検査'], ['隔壁的池子，紀錄也很漂亮', 'The pool next door has a beautiful log too', '隣のプールの記録も、やはり美しいものでした'], 'econ-.001@t asc:14@t'),
      C('chlorine', ['相信餘氯紀錄，改查飲水機', 'Trust the chlorine log and look at the drinking fountains instead', '塩素の記録を信じ、給水機を調べる'], ['飲水機沒有問題。孩子還在拉', 'The fountains are fine. The children are still ill', '給水機に問題はありません。子どもたちは、まだ下痢をしています'], 'data-1 burn+2'),
    ]),

  E('fd_fb_outlier', '2-6', 'enteric', { pov: 'epi_physician', tags: 'craft outlier', w: 1.5 },
    ['那個不符合的人', 'The one who does not fit', '当てはまらない一人'],
    ['六十三位病人，六十二位都吃了那道涼拌。第六十三位，七十一歲，堅持自己只喝了湯。\n\n大家說她記錯了。學姐說：「她可能記錯。也可能她是對的，那我們就全錯了。」我們回去問第三次。她說：「湯是用同一個杓子舀的，那個杓子剛剛拌過那盤菜。」',
      'Sixty-three patients. Sixty-two ate the cold dish. The sixty-third, aged seventy-one, insists she had only the soup.\n\nPeople say she has forgotten. "She may have," says my senior. "Or she may be right, in which case we are all wrong." We go back a third time. "The soup was served with the same ladle," she says. "The ladle that had just been in that dish."',
      '患者六十三人のうち、六十二人があの和え物を食べていました。六十三人目は七十一歳、スープしか飲んでいないと言い張ります。\n\n皆は記憶違いだと言います。先輩は「記憶違いかもしれない。でも、正しいなら、私たち全員が間違っている」。三度目に聞きに行くと、彼女は言いました。「スープは同じお玉でよそったの。さっき、あの和え物を混ぜていたお玉で」。'],
    [
      C('again', ['回去問第三次，問她那天的動線', 'Go back a third time and ask about her movements that day', '三度目に行き、その日の動きを聞く'], ['一支杓子，解釋了另外九個人', 'One ladle explains another nine people', '一本のお玉が、ほかの九人を説明しました'], 'data+7 asc:14@t', { sets: 'fd_outlier' }),
      C('drop', ['當作回憶偏差，排除這一例', 'Treat it as recall bias and exclude her', '記憶の偏りとみなし、この一例を除外する'], ['統計變漂亮了。杓子還在用', 'The statistics look better. The ladle is still in use', '統計はきれいになりました。お玉は、まだ使われています'], 'data+2 p(.35){seed+9@t}'),
      C('family', ['請家屬協助回憶', 'Ask the family to help her remember', '家族に、思い出すのを手伝ってもらう'], ['媳婦說：「媽從來不吃生的。」', '"Mother never eats anything raw," says her daughter-in-law', '嫁が言いました。「母は、生ものは食べません」'], 'data+4'),
    ]),

  E('fd_fb_market_vendor', '2-6', 'enteric', { pov: 'investigator', tags: 'night-market livelihood', w: 1.3 },
    ['夜市攤車上的三代', 'Three generations on one night-market cart', '屋台の三代'],
    ['夜市的小吃攤，兩起個案都吃過。攤主一家三代都靠這台車，阿嬤在洗碗，孫子在寫功課。\n\n我手上有兩個選項：公告攤名，或是暫停三天、一起把流程改好。第一個比較安全，對我。',
      'A night-market stall, and both cases ate there. Three generations live on this cart: the grandmother washes up, the grandson does his homework beside it.\n\nI have two options. Name the stall, or close it for three days and fix the process together. The first is safer. For me.',
      '夜市の屋台で、二人の患者がどちらもここで食べていました。一家三代がこの一台で暮らしています。祖母が洗い物をし、孫がその横で宿題をしています。\n\n選べるのは二つ。屋台の名前を公表するか、三日休んで一緒にやり方を直すか。前者のほうが安全です。私にとっては。'],
    [
      C('three', ['停三天，陪他們改：洗手台、溫度計、分開的砧板', 'Three days, and work with them: a hand basin, a thermometer, separate boards', '三日休み、一緒に直す。手洗い場、温度計、別々のまな板'], ['第四天開張，隊伍比以前長', 'They reopen on the fourth day to a longer queue than before', '四日目に再開すると、行列は前より長くなっていました'], 'asc:14@t trust+.03@t econ-.0005@t data+3', { cost: [1, 0], sets: 'fd_fix_together' }),
      C('name', ['公告攤名，請民眾自行注意', 'Name the stall and let the public decide', '屋台名を公表し、判断は市民に任せる'], ['他們收攤了。隔壁攤的做法一模一樣', 'They close for good. The stall next door does everything the same way', '彼らは店をたたみました。隣の屋台は、まったく同じやり方です'], 'trust+.01@r econ-.001@t info+.01@t'),
      C('whole', ['整個夜市一起上課，不點名', 'Train the whole market together, naming no one', '夜市全体で講習を開き、名指しはしない'], ['來了四十一攤。阿嬤坐第一排', 'Forty-one stalls come. The grandmother sits in the front row', '四十一の屋台が来ました。祖母は最前列に座っています'], 'asc:21@r trust+.02@r data+2', { cost: [1, 0] }),
    ]),
];
