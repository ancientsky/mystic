// Frontline vignettes, first person. Part B: specimens, ports, analysis, neighbours, colleagues, aftermath.
import { E, C } from '../dsl.js';

export const FRONTLINE_B = [
  E('f_typhoon_specimen', '1-4', 'any', { pov: 'investigator', r: 'kaoping', c: 'PEN', months: [6, 10], tags: 'offshore specimen typhoon', w: 3, urgent: true },
    ['風停之前的最後一班', 'The last flight before the wind', '風が来る前の最終便'],
    ['馬公機場的廣播說，下午四點以後全部停飛。我腳邊的保冷箱裡有九支檢體，三層包裝，溫度計顯示四度。櫃檯小姐認得我，她說貨艙已經關了，但機長願意聽我說三十秒。島上的醫院今晚只剩一間負壓病房，而我們有兩位疑似個案。',
      'The announcement at Magong airport says all flights stop after four. In the cool box at my feet are nine specimens, triple packed, at four degrees. The woman at the counter knows me. The hold is already closed, she says, but the captain will give me thirty seconds. The island\'s hospital has one negative-pressure room left tonight, and we have two suspected cases.',
      '馬公空港の放送が、午後四時以降は全便欠航だと告げています。足元の保冷箱には三重に包装した検体が九本、温度計は四度です。顔なじみのカウンターの女性は、貨物室はもう閉まったけれど、機長が三十秒だけ話を聞くと言っています。島の病院に残る陰圧室は今夜一つ。疑い例は二人います。'],
    [
      C('captain', ['三十秒說完：「這箱東西決定誰睡那一間」', 'Use the thirty seconds: "This box decides who gets that room"', '三十秒で伝える。「この箱が、誰をあの部屋に入れるかを決めます」'], ['機長把自己的飛行箱移開，挪出一個位置', 'The captain moves a flight case aside to make space', '機長は自分のフライトケースをどけて、場所を空けてくれました'], 'p(.85){asc:14@t data+4 trust+.02@t}{burn+3 data-2}', { sets: 'captain_seat' }),
      C('boat', ['改託海巡艦艇夜航送台南', 'Ask the coast guard to run it to Tainan by night', '海巡署の艦艇に頼み、夜のうちに台南へ運ぶ'], ['浪高五公尺，他們沒有說不', 'Five-metre seas. They did not say no', '波の高さは五メートル。それでも断られませんでした'], 'p(.6){asc:14@t local+2}{burn+5 conf-.02}', { cost: [2, 1] }),
      C('hold', ['留在島上冷藏，兩人都先當確診照顧', 'Keep them chilled on the island and treat both as confirmed', '島で冷蔵保管し、二人とも確定例として扱う'], ['一間房，兩張床，中間一道布簾', 'One room, two beds, a curtain between', '一つの部屋に、ベッド二つとカーテン一枚'], 'seed+3@t burn+3 trust+.01@t'),
    ]),

  E('f_kunyang_midnight', '1-4', 'any', { pov: 'investigator', r: 'taipei', c: 'TPE', tags: 'laboratory logistics', w: 1.5 },
    ['昆陽的燈', 'The lights at Kunyang', '昆陽の灯り'],
    ['凌晨一點四十，計程車司機幫我把保冷箱抱到實驗室門口，不肯收錢。值班的檢驗師打開箱子，皺起眉頭：十二支裡有兩支標籤糊掉了，是冰水滲進去的。一支可能是個案，一支可能是他五歲的女兒。她說可以都驗，但不能告訴我哪個結果是誰的。',
      'At 1:40 in the morning the taxi driver helps me carry the cool box to the laboratory door and will not take the fare. The duty technologist opens it and frowns. Two of the twelve labels have blurred where ice water got in. One may be the case, and the other his five-year-old daughter. She can run both, she says, but cannot tell me whose result is whose.',
      '午前一時四十分。タクシーの運転手は保冷箱を検査室の入口まで一緒に運び、料金を受け取ろうとしませんでした。当直の検査技師が箱を開け、眉をひそめます。十二本のうち二本は、溶けた氷でラベルがにじんでいました。一本は患者、もう一本は五歳の娘さんのものかもしれません。両方検査はできるが、どちらの結果が誰のものかは言えない、と言います。'],
    [
      C('again', ['天亮前回去重採，親手貼標籤', 'Go back and resample before dawn, labelling by hand', '夜明け前に戻って採り直し、自分の手でラベルを貼る'], ['孩子會被叫醒，我帶了一張貼紙給她', 'The child will be woken. I bring her a sticker', '子どもを起こすことになります。シールを一枚持って行きました'], 'data+4 burn+3 trust+.01@t', { sets: 'sticker' }),
      C('both', ['兩支都驗，兩人都先隔離', 'Test both and isolate both meanwhile', '両方検査し、結果が出るまで二人とも隔離する'], ['穩妥，如果只有一支陽性，還是得重來', 'Safe, but one positive means starting over', '無難ですが、片方だけ陽性なら結局やり直しです'], 'data+1 burn+1'),
      C('guess', ['依採檢順序推定', 'Infer it from the order of collection', '採取順から推定する'], ['順序，應該沒有人動過吧', 'Nobody changed the order. Surely', '順番は、誰も変えていないはずです'], 'p(.5){data-7 trust-.03@t cred-.02}{data+1}'),
    ]),

  E('f_fishing_crew', '1-4', 'any', { pov: 'quarantine_officer', r: 'kaoping', c: 'PIF KHH', tags: 'port migrant ship', w: 2 },
    ['東港，船舷邊', 'Donggang, at the ship\'s side', '東港、船べりで'],
    ['遠洋漁船靠岸，船長遞來的健康聲明書全部勾「無」，二十二份，同一枝筆，同一種字跡。一名印尼漁工靠在纜繩上，眼白發黃。船長說他只是暈船。他在這艘船上已經十四個月了。船主在岸上按喇叭，漁獲的溫度正在上升。',
      'A distant-water boat ties up. The captain hands over the health declarations: twenty-two sheets, every box ticked "no," one pen, one handwriting. An Indonesian deckhand leans on a rope, the whites of his eyes yellow. Seasick, says the captain. The man has been on this boat for fourteen months. On the quay the owner leans on his horn; the catch is warming.',
      '遠洋漁船が接岸しました。船長が差し出した健康申告書は二十二枚、すべて「なし」に印があり、同じペン、同じ筆跡です。インドネシア籍の乗組員が一人、ロープに寄りかかっています。白目が黄色い。船長は「船酔いだ」と言います。この船に乗って、もう十四か月だそうです。岸では船主がクラクションを鳴らし、漁獲物の温度が上がっていきます。'],
    [
      C('each', ['不准卸貨，二十二人逐一問診，帶通譯', 'No unloading. Interview all twenty-two, one by one, with an interpreter', '荷揚げを止め、通訳を入れて二十二人を一人ずつ問診する'], ['第十九位說：「船上死過一個。」', 'The nineteenth says: "One man died on board."', '十九人目が言いました。「船で一人、死にました」'], 'asc:21@t data+6 trust+.02@t burn+3 econ-.002@t', { cost: [1, 0], sets: 'nineteenth_man' }),
      C('one', ['先送黃疸的那位就醫，其餘發衛教單', 'Send the jaundiced man to hospital and give the rest leaflets', '黄疸の一人を受診させ、残りには注意書きを渡す'], ['衛教單上沒有印尼文，我下次會記得印', 'No Indonesian on the leaflet. I will remember next time', '注意書きにインドネシア語がありません。次は忘れずに刷ります'], 'asc:7@t seed+7@t'),
      C('sign', ['文件齊備，准予檢疫', 'The papers are in order; grant clearance', '書類はそろっているので検疫を通す'], ['二十二個「無」，我簽了名', 'Twenty-two times "no," and my signature', '「なし」が二十二枚。私は署名しました'], 'seed+16@t data-2', { sets: 'cleared_boat' }),
    ]),

  E('f_reporters_downstairs', '1-4', 'any', { pov: 'investigator', r: 'north', tags: 'media privacy', w: 1.5 },
    ['樓下有六台攝影機', 'Six cameras downstairs', '階下の六台のカメラ'],
    ['個案的社區樓下停著 SNG 車。我把疫調背心反過來穿，從停車場上樓。七樓的門開了一條縫，她說：「他們怎麼知道是我家？」里民群組裡有一張截圖，是衛生單位內部的表格，左上角有列印時間：昨天下午三點零二分。那個時間，辦公室裡只有四個人，我是其中一個。',
      'A broadcast van is parked outside the patient\'s building. I turn my field vest inside out and go up through the car park. On the seventh floor a door opens a crack. "How do they know it\'s my home?" she asks. The residents\' chat group has a screenshot of an internal health department form. Printed in the corner is a time: yesterday, 15:02. At that time there were four people in the office. I was one of them.',
      '患者の住む建物の前に中継車が止まっています。調査用のベストを裏返しに着て、駐車場から上がりました。七階のドアが細く開きます。「どうして、うちだと知られているんですか」。住民のグループには、保健部門の内部の表を写した画像が流れていました。左上に印刷時刻があります。昨日の午後三時二分。その時間、事務所にいたのは四人。私もその一人です。'],
    [
      C('report', ['主動通報個資外洩，四個人的帳號都送稽核，包括我的', 'Report the breach and submit all four accounts for audit, mine included', '情報漏えいを自ら報告し、私を含む四人のアカウントを監査に出す'], ['中午吃便當的時候，沒有人說話', 'At lunch over our boxed meals, no one speaks', '昼の弁当の時間、誰も口をききませんでした'], 'priv-6 data+3 cred+.01 burn+3', { sets: 'four_accounts' }),
      C('her', ['先陪她：請警方淨空，協助暫時遷到集中檢疫所', 'Look after her first: police to clear the street, a room at a quarantine site', 'まず彼女を守る。警察に周囲を空けてもらい、集中検疫所へ一時移す'], ['她帶了貓，表格上沒有貓的欄位', 'She brings her cat. The form has no box for a cat', '猫も一緒です。用紙に、猫の欄はありません'], 'trust+.03@t priv-2 burn+2', { cost: [1, 0], sets: 'cat_included' }),
      C('quiet', ['告訴她「可能是鄰居猜到的」', 'Tell her the neighbours probably guessed', '「近所の方が気づいたのでしょう」と伝える'], ['她看著我，我看著門把', 'She looks at me. I look at the door handle', '彼女は私を見て、私はドアノブを見ました'], 'priv+5 trust-.03@t data-2'),
    ]),

  E('f_own_door', '2-5', 'any', { pov: 'investigator', r: 'central', tags: 'burnout stigma family', w: 2 },
    ['我家的門', 'My own front door', '私の家のドア'],
    ['連續第二十三天。電梯裡的鄰居看到我的識別證，按了開門鍵走出去，說她等下一班。幼兒園老師傳訊息：「有家長反映，這陣子是不是由阿嬤來接比較好？」先生睡在客廳，桌上有一盤蓋著的水餃。我想辭職的念頭，是在看到水餃的時候出現的。',
      'The twenty-third day in a row. In the lift a neighbour sees my ID badge, presses the button and steps out; she will wait for the next one. A message from the kindergarten: "Some parents wonder whether Grandma could do the pick-up for a while?" My husband is asleep in the living room. On the table is a covered plate of dumplings. It is when I see the dumplings that I first think of resigning.',
      '二十三日連続の勤務です。エレベーターで私の職員証を見た隣人が、開ボタンを押して降りました。次を待つそうです。幼稚園からはメッセージが届いています。「保護者の方から、しばらくおばあさまのお迎えのほうがよいのでは、という声がありまして」。夫は居間で眠り、食卓には覆いをかけた水餃子がありました。辞めようと思ったのは、その水餃子を見たときです。'],
    [
      C('say', ['明天在晨會上，把這件事說出來', 'Say it aloud at tomorrow\'s morning meeting', '明日の朝の会議で、このことを話す'], ['說完之後，又有三個人舉手', 'When I finish, three more hands go up', '話し終えると、さらに三人が手を挙げました'], 'burn-7 trust+.005 hcw+.01', { sets: 'morning_meeting' }),
      C('leave', ['請三天假', 'Take three days off', '三日間の休みを取る'], ['名單交給學妹，她才來兩個月', 'My list goes to a colleague two months into the job', '名簿は、着任二か月の後輩に渡します'], 'burn-4 data-2'),
      C('eat', ['把水餃吃完，設五點半的鬧鐘', 'Eat the dumplings and set the alarm for half past five', '水餃子を食べ、五時半に目覚ましをかける'], ['涼了，還是很好吃', 'Cold, and still good', '冷めていても、おいしい'], 'burn+4 data+2'),
    ]),

  E('f_whiteboard_curve', '1-4', 'any', { pov: 'epi_physician', r: 'east', tags: 'epi-curve analysis', w: 2 },
    ['白板上的兩座山', 'Two hills on the whiteboard', 'ホワイトボードの二つの山'],
    ['花蓮的辦公室停了冷氣，我把四十一個發病日一格一格貼上白板。週日那一柱最高，像同一鍋湯；可是再過四天，又長出一座矮而寬的山。同事說是兩件事，衛生局說是同一件事。我退到門口，瞇起眼睛看：第一座山的每一個人都去過同一場喪禮，第二座山的人，都住在他們家裡。',
      'The air conditioning is off in our Hualien office. I stick forty-one onset dates on the whiteboard, square by square. Sunday is the tallest column, like one pot of soup; but four days later a second hill rises, low and wide. My colleague says it is two events, the health bureau says one. I step back to the door and narrow my eyes. Everyone in the first hill attended the same funeral. Everyone in the second lives in their homes.',
      '冷房の止まった花蓮の事務所で、四十一人の発症日をひとつずつホワイトボードに貼っていきます。日曜の柱が最も高く、同じ鍋を囲んだような形です。ところが四日後に、低く幅の広いもう一つの山が現れました。同僚は別の事案だと言い、衛生局は同じ事案だと言います。戸口まで下がり、目を細めて眺めました。最初の山の人は全員、同じ葬儀に出ていました。二つ目の山の人は、全員その家族でした。'],
    [
      C('household', ['定調：共同暴露加家戶續發，全力守第三波', 'Call it: common exposure, then household spread. Stop the third hill', '共通曝露と家庭内二次感染と判断し、三つ目の山を防ぐ'], ['還有四天，可以讓第三座山不出現', 'Four days in which the third hill can be prevented', '三つ目の山を防げる時間が、あと四日あります'], 'asc:21@t data+6', { sets: 'read_the_curve' }),
      C('more', ['再收兩天資料才下結論', 'Collect two more days of data before concluding', '結論を出す前に、あと二日分のデータを集める'], ['圖會更漂亮，山也會更高', 'The chart improves, and so does the hill', '図は整い、山はさらに高くなります'], 'data+4 seed+12@t'),
      C('close', ['建議禁止全縣喪禮聚餐', 'Recommend banning funeral meals county-wide', '県全域で葬儀の会食を禁止するよう勧める'], ['一場喪禮的錯，讓所有的人道別', 'Every mourner pays for one funeral', '一つの葬儀のために、すべての遺族が代償を払います'], 'npi:gatherings:2:21@t trust-.03@t local-2'),
    ]),

  E('f_tour_bus', '1-4', 'respiratory enteric', { pov: 'investigator', r: 'south', tags: 'common-exposure', w: 1.5 },
    ['遊覽車的第三排', 'Row three of the coach', '観光バスの三列目'],
    ['進香團四十三人，十九人病了。大家記得每一間廟、每一個便當，就是沒有人提到車。我請領隊畫座位圖，她用鹽酥雞的紙袋背面畫給我。把發病的人塗黑，黑點從第三排往後散開，像一把打開的扇子。第三排坐的是司機的太太，她整路都在咳，她怕說出來先生會被停駛。',
      'Forty-three on a pilgrimage coach, nineteen ill. They remember every temple and every boxed lunch, and nobody mentions the coach. I ask the tour leader for a seating plan, and she draws it on the back of a fried-chicken bag. I black in the sick. The dots spread backwards from row three like an opening fan. In row three sat the driver\'s wife. She coughed the whole way, and was afraid that if she said so he would be taken off the road.',
      '巡礼団は四十三人、発病者は十九人。皆、訪れた廟も弁当も全部覚えているのに、バスのことは誰も口にしません。添乗員に座席表を頼むと、唐揚げの紙袋の裏に描いてくれました。発病した人を黒く塗ると、黒い点は三列目から後ろへ、開いた扇のように広がっています。三列目に座っていたのは運転手の妻でした。道中ずっと咳をしていて、言えば夫が運転を止められると恐れていたのです。'],
    [
      C('gentle', ['先說「這不是誰的錯」，再問車上空調開關', 'Begin with "This is nobody\'s fault," then ask about the air conditioning', '「誰のせいでもありません」と言ってから、車の空調について聞く'], ['她把前三趟的旅客名單也給了我', 'She gives me the lists for the last three trips as well', '前の三回分の乗客名簿まで、渡してくれました'], 'asc:21@r data+5 trust+.02@t', { sets: 'paper_bag_map' }),
      C('suspend', ['當場要求該車停駛', 'Order the coach off the road at once', 'その場でバスの運行停止を求める'], ['對的措施，問話到此結束', 'The right measure, and the end of the interview', '正しい措置です。聞き取りはそこで終わりました'], 'asc:7@t data+1 seed+4@r'),
      C('lunch', ['先查便當業者', 'Look into the lunch supplier first', 'まず弁当業者を調べる'], ['便當很委屈', 'The lunches were innocent', '弁当は、ぬれぎぬでした'], 'data-2 seed+11@r'),
    ]),

  E('f_attack_rate', '0-7', 'enteric', { pov: 'epi_physician', r: 'central', tags: 'foodborne attack-rate', w: 3 },
    ['一百一十七份問卷', 'One hundred and seventeen questionnaires', '百十七枚の質問票'],
    ['校外教學，一百一十七個學生，五十八人嘔吐。家長要知道是哪道菜，記者要知道是哪家店，廚師說他煮了三十年沒出過事。我在學校禮堂的地板上算：吃滷蛋的人七成發病，沒吃的一成二。副校長站在旁邊問我：「可以先說是天氣太熱嗎？」',
      'A school trip: 117 pupils, 58 vomiting. Parents want to know which dish, reporters want to know which shop, and the cook says thirty years without a problem. I do the sums on the floor of the school hall: of those who ate the braised egg seventy per cent fell ill; of those who did not, twelve. The deputy head stands beside me: "Could we say it was the heat, for now?"',
      '校外学習で百十七人のうち五十八人が嘔吐しました。保護者はどの料理かを、記者はどの店かを知りたがり、調理人は三十年一度も事故はなかったと言います。学校の講堂の床に座って計算しました。煮卵を食べた人の発病率は七割、食べなかった人は一割二分。横に立つ副校長が尋ねます。「ひとまず、暑さのせいということにできませんか」。'],
    [
      C('state', ['公布初步關聯與限制，同時採剩餘檢體', 'State the preliminary association with its limits and collect leftovers', '暫定的な関連と限界を公表し、残った食品を採取する'], ['「相關」兩個字，我解釋了四次', 'I explain the word "association" four times', '「関連」という言葉を、四回説明しました'], 'data+5 cred+.02 trust+.02@t', { sets: 'said_association' }),
      C('lab', ['等檢驗結果再說', 'Wait for the laboratory', '検査結果を待つ'], ['剩下的滷蛋今天早上被倒掉了', 'The leftover eggs were thrown out this morning', '残った煮卵は、今朝捨てられていました'], 'data-3 cred-.01 seed+6@t'),
      C('heat', ['以「疑似不明原因」對外說明', 'Describe it as "suspected, cause unknown"', '「原因不明の疑い」と説明する'], ['明天，那家店還會送一千兩百個便當', 'Tomorrow the shop delivers twelve hundred lunches', '明日、その店はまた千二百個の弁当を届けます'], 'seed+16@r cred-.03', { sets: 'blamed_heat' }),
    ]),

  E('f_dengue_door', '1-4', 'vector', { pov: 'investigator', r: 'south', c: 'TNN', months: [5, 12], tags: 'dengue community', w: 3 },
    ['她的四十七個花盆', 'Her forty-seven flowerpots', '四十七個の植木鉢'],
    ['她是個案的隔壁鄰居，後院有四十七個花盆，每個底下都有一碟水。我用手電筒一照，十二碟有孑孓。她說這是先生留下來的，走了三年了，每天澆水是她唯一還跟他說話的時候。稽查員在後面翻開罰單簿，問我：「要開嗎？三千起跳。」',
      'She lives next door to the case. There are forty-seven flowerpots in her back yard, each standing in a saucer of water. My torch finds larvae in twelve. They were her husband\'s, she says. He has been gone three years, and watering them every day is the only time she still talks with him. Behind me the inspector opens his ticket book: "Shall I? It starts at three thousand."',
      '患者の隣に住む女性です。裏庭に植木鉢が四十七個、どれも水の入った受け皿に載っています。懐中電灯で照らすと、十二枚にボウフラがいました。亡くなった夫が残したものだそうです。もう三年、毎日の水やりが、今も夫と話す唯一の時間だといいます。後ろで査察員が切符帳を開きました。「切りますか。三千元からです」。'],
    [
      C('sand', ['先不開，蹲下來跟她一起把四十七個盤子換成細沙', 'Not now. Kneel down and help her fill forty-seven saucers with sand', '切符は切らず、しゃがんで一緒に四十七枚の皿を砂に替える'], ['花了一個半小時，她告訴我巷尾那間空屋的事', 'It takes ninety minutes, and she tells me about the empty house at the end of the lane', '一時間半かかりました。路地の奥の空き家のことを、教えてくれました'], 'npi:vector:2:21@t trust+.04@t data+4 burn+1', { sets: 'saucers_of_sand' }),
      C('ticket', ['依法開單，限期改善', 'Issue the fine and set a deadline', '法に基づき処分し、期限を決めて改善を求める'], ['她把花盆全丟了，也不再開門', 'She throws every pot away, and stops opening the door', '鉢を全部捨て、もう戸を開けなくなりました'], 'npi:vector:1:21@t trust-.03@t'),
      C('drop', ['投藥後離開，還有三十戶', 'Drop in larvicide and move on; thirty homes to go', '薬剤を入れて次へ向かう。あと三十軒ある'], ['有效八週，如果她不換水的話', 'It works for eight weeks, if she does not change the water', '効果は八週間。水を替えなければ、ですが'], 'npi:vector:2:14@t data+1'),
    ]),

  E('f_tb_classroom', '0-7', 'any', { pov: 'epi_physician', r: 'east', tags: 'tuberculosis school stigma', w: 1.2 },
    ['第五排靠窗', 'Fifth row, by the window', '五列目の窓際'],
    ['高三學生，咳了兩個月，以為是熬夜。痰塗片陽性。同班三十一人都要驗血、照 X 光，而模擬考在星期四。導師傳來班級群組的對話，已經有人猜出是誰。學生只問我一個問題：「我可以回去把東西拿走嗎？趁沒有人的時候。」',
      'A final-year student who had coughed for two months and blamed late nights. Sputum smear positive. All thirty-one classmates need blood tests and X-rays, and the mock examination is on Thursday. The form teacher sends me the class chat, where someone has already guessed who it is. The student asks me only one question: "Can I go back and fetch my things? When nobody is there."',
      '高校三年生。二か月続いた咳を、夜更かしのせいだと思っていました。喀痰塗抹は陽性です。同級生三十一人全員に血液検査とX線が必要ですが、模擬試験は木曜日。担任から送られてきたクラスのチャットでは、もう誰のことか言い当てる人がいました。生徒が私に尋ねたのは一つだけです。「荷物を取りに戻ってもいいですか。誰もいないときに」。'],
    [
      C('talk', ['到班上講一堂課：開始服藥約兩週後，傳染力就會大幅下降', 'Teach a class myself: about two weeks into treatment, infectiousness falls sharply', '教室で授業をする。服薬を始めて二週間ほどで感染力は大きく下がる、と'], ['下課後，有人把猜測的那則訊息收回了', 'After class someone unsends that guess', '授業の後、誰かがあの推測を取り消しました'], 'data+3 trust+.03@t burn+1', { sets: 'taught_the_class' }),
      C('quiet', ['以「例行健檢」名義分批檢查', 'Test in batches, calling it a routine check', '「定期健診」の名目で分けて検査する'], ['保護了他，也教會大家這件事不能說', 'Protects him, and teaches everyone that it is unspeakable', '本人は守れます。言ってはいけないことだと、皆が学びます'], 'data+2 trust+.01@t priv-1'),
      C('after', ['等模擬考後再做接觸者檢查', 'Do contact screening after the mock exam', '接触者検診は模擬試験の後にする'], ['結核很慢，恐懼很快', 'Tuberculosis is slow; fear is fast', '結核はゆっくり進み、恐怖は速く広がります'], 'data-2 trust-.01@t'),
    ]),

  E('f_animal_office', '0-3', 'zoonotic', { pov: 'epi_physician', r: 'central', c: 'CHA', tags: 'one-health coordination', w: 3 },
    ['不同顏色的防護衣', 'Protective suits of two colours', '二色の防護服'],
    ['養鴨場門口，動物防疫所的人穿藍色，我們穿白色。他們的採樣編號從場址開始，我們的從人名開始，兩張表對不起來。獸醫蹲在田埂上抽菸，說他三天前就覺得不對，但通報單上沒有「覺得不對」的欄位。鴨子很安靜，有一個工人的小孩光著腳站在圍籬邊。',
      'At the gate of a duck farm the animal health people are in blue and we are in white. Their sample numbers start from the site, ours from a person\'s name, and the two tables do not join. The vet squats on the field bank, smoking. He had a feeling three days ago, he says, but the form has no box for a feeling. The ducks are quiet. A worker\'s child stands barefoot by the fence.',
      'アヒル農場の入口で、動物防疫所の人は青、私たちは白の防護服を着ています。彼らの検体番号は場所から始まり、私たちのは人の名前から始まるので、二つの表がつながりません。獣医師はあぜ道にしゃがんで煙草を吸いながら、三日前から変だと感じていたと言います。届出用紙に「変だと感じる」の欄はありません。アヒルは静かで、作業員の子どもが裸足で柵のそばに立っていました。'],
    [
      C('one', ['蹲下來，用他的筆，把兩張表畫成一張', 'Squat beside him and draw the two tables into one with his pen', '隣にしゃがみ、彼のペンを借りて二つの表を一枚にまとめる'], ['以後他覺得不對，就會打給我', 'From now on, when he has a feeling he calls me', 'これからは、変だと感じたら私に電話が来ます'], 'data+6 asc:14@t surv.ebs+1', { sets: 'vet_phone' }),
      C('child', ['先處理那個孩子：鞋子、量體溫、登記', 'The child first: shoes, temperature, registration', 'まず子どもを。靴を履かせ、熱を測り、名簿に載せる'], ['他們一家五口都住在鴨舍旁，名單上原本沒有', 'A family of five lives beside the sheds. None were on the list', '家族五人が鴨舎の隣に住んでいました。名簿にはありませんでした'], 'asc:14@t data+3 trust+.02@t'),
      C('own', ['各做各的，報告再會辦', 'Each side does its own; circulate the reports later', 'それぞれ進め、報告書は後で回覧する'], ['會辦單會走七天', 'The circulation slip takes seven days', '回覧には七日かかります'], 'data-3 seed+6@t'),
    ]),

  E('f_first_command', '1-4', 'any', { pov: 'epi_physician', r: 'kaoping', tags: 'new-officer leadership', w: 1.5 },
    ['第一次有人問我怎麼辦', 'The first time they asked me', '初めて「どうします」と聞かれた日'],
    ['報到第五週，主任被叫去中央開會，今天由我帶隊。養護機構、三十二位住民、六個發燒。照服員、衛生局、院長和我自己的組員全都看著我，然後有人說了那句話：「醫師，現在怎麼辦？」我的口袋裡有一張小抄，是學姊寫的，第一行是：先呼吸。第二行是：先問誰最不舒服。',
      'Week five on the job. The director has been called to headquarters, and I am leading today. A care home: thirty-two residents, six with fever. The carers, the health bureau, the manager and my own team all look at me, and someone says it: "Doctor, what do we do now?" In my pocket is a crib note from a senior colleague. Line one: breathe first. Line two: ask who feels the worst.',
      '着任五週目。センター長が中央に呼ばれ、今日は私が隊を率います。介護施設、入居者三十二人、発熱六人。職員も衛生局も施設長も、私の班員も、全員が私を見ています。そして誰かが言いました。「先生、どうしますか」。ポケットには先輩が書いてくれた紙があります。一行目は「まず息をする」。二行目は「一番つらいのは誰かを聞く」。'],
    [
      C('note', ['照小抄做：看完六個人，再畫動線', 'Follow the note: see the six, then draw the zones', '紙のとおりに。六人を診てから、動線を引く'], ['第四位阿嬤的血氧八十七', 'The fourth, an old lady, is at eighty-seven per cent', '四人目のおばあさんの酸素飽和度は、八十七でした'], 'tx:14@t data+4 trust+.02@t', { sets: 'breathe_first' }),
      C('call', ['打電話給學姊', 'Phone the senior colleague', '先輩に電話をかける'], ['她在另一個群聚現場，還是接了', 'She is at another outbreak, and picks up all the same', '別の現場にいるのに、出てくれました'], 'data+3 burn+1 trust+.01@t'),
      C('loud', ['大聲下達七項指令', 'Issue seven orders in a loud voice', '大きな声で七つの指示を出す'], ['每一項都對，其中三項互相矛盾', 'All of them correct, and three contradict each other', 'どれも正しく、三つは互いに矛盾していました'], 'data-2 burn+2 seed+5@t'),
    ]),

  E('f_turf', '1-4', 'any', { pov: 'centre_director', r: 'central', tags: 'central-local turf', w: 1.5 },
    ['兩份名單', 'Two lists', '二つの名簿'],
    ['同一個群聚，衛生局匡了六十三人，我們匡了八十八人。局長在電話裡很客氣：「你們支援就好，發布由我們來。」衛生所的護理師夾在中間，同一位個案接到兩邊各打的電話，今天是第五通。她傳訊息給我：「主任，個案哭了，她說她已經把昨天說了五遍。」',
      'One cluster. The county bureau lists sixty-three contacts, we list eighty-eight. The bureau chief is very polite on the phone: "You just support us. We will do the announcing." The public health nurse is caught between us, and the same patient has had calls from both sides, five today. The nurse messages me: "Director, she is crying. She says she has told yesterday five times over."',
      '一つのクラスターに、衛生局の接触者名簿は六十三人、私たちの名簿は八十八人。局長は電話でとても丁寧です。「支援だけで結構です。発表はこちらで」。間に挟まれた保健師の話では、同じ患者に双方から電話がかかり、今日はもう五回目だそうです。メッセージが来ました。「センター長、患者さんが泣いています。昨日のことを、もう五回話したと」。'],
    [
      C('sit', ['帶便當去衛生局，兩份名單逐筆對，對外由他們說', 'Take lunch boxes to the bureau, match line by line, let them announce', '弁当を持って衛生局へ行き、一件ずつ照合する。発表は任せる'], ['對完是七十四人，兩邊都少了幾個、多了幾個', 'It comes to seventy-four. Both lists were wrong', '照合の結果は七十四人。双方に漏れも余分もありました'], 'local+7 data+6 trust+.02@t', { sets: 'lunchbox_diplomacy' }),
      C('one_call', ['要求今後一位個案只由一人打電話', 'Insist that from now on one patient has one caller', '今後、一人の患者には一人の担当者だけが電話すると決める'], ['她記住了那個聲音，後來叫得出名字', 'She came to know that voice, and later the name', '患者はその声を覚え、やがて名前で呼んでくれました'], 'data+4 trust+.03@t burn-1', { sets: 'one_voice' }),
      C('ours', ['以中央名單為準，發函通知', 'Make the central list definitive by official letter', '中央の名簿を正とし、公文書で通知する'], ['公文會贏，下次他們會晚一天告訴我', 'The letter wins. Next time they will tell me a day late', '公文書は勝ちます。次は、連絡が一日遅れるでしょう'], 'local-7 data+1'),
    ]),

  E('f_last_release', '2-7', 'any', { pov: 'investigator', r: 'east', tags: 'victory release', w: 1.5 },
    ['第十四天的陽台', 'The balcony on day fourteen', '十四日目のベランダ'],
    ['名單上最後一位接觸者今天期滿。她是一位獨自來台東寫論文的研究生，隔離時每天傳一張陽台的照片給我：雲、都蘭山、一隻固定會來的白頭翁。今天的照片是空的陽台，配了一行字：「我下樓了。」這起群聚從三個人開始，到三個人結束。沒有人會報導它。',
      'The last contact on my list is released today. She is a graduate student who came alone to Taitung to write her thesis. Every day of isolation she sent me one photograph from the balcony: clouds, Dulan Mountain, a bulbul that always came. Today\'s photograph is of the empty balcony, with one line: "I have gone downstairs." This cluster began with three people and ended with three. No one will report it.',
      '名簿の最後の接触者が、今日で期間を終えます。論文を書くため一人で台東に来た大学院生で、隔離中は毎日ベランダの写真を一枚送ってくれました。雲、都蘭山、いつも来るシロガシラ。今日の写真は誰もいないベランダで、一行だけ添えてありました。「下に降りました」。このクラスターは三人で始まり、三人で終わりました。どこにも報じられないでしょう。'],
    [
      C('print', ['把照片印出來，貼在辦公室的關聯圖旁邊', 'Print it and pin it beside the link chart', '写真を印刷し、事務所の関連図の横に貼る'], ['下次有人想辭職時，可以看一眼', 'For the next time someone wants to quit', '次に誰かが辞めたくなったとき、見られるように'], 'burn-8 trust+.01@t', { sets: 'balcony_photo' }),
      C('write', ['寫成案例，寄給六個區管中心', 'Write it up and send it to all six regional centres', '事例としてまとめ、六つの区管制センターに送る'], ['題目：〈為什麼它沒有變成新聞〉', 'Title: "Why this never became news"', '題は「なぜこれはニュースにならなかったのか」'], 'data+5 burn-3', { sets: 'non_event_paper' }),
      C('next', ['關檔，開下一個案號', 'Close the file and open the next number', 'ファイルを閉じ、次の番号を開く'], ['下一個已經響了', 'The next one is already ringing', '次の電話が、もう鳴っています'], 'burn+1 data+1'),
    ]),

  E('f_aar_blame', '4-7', 'any', { pov: 'centre_director', r: 'north', tags: 'after-action blame', w: 2 },
    ['檢討會的空椅子', 'The empty chair at the review', '検証会議の空いた椅子'],
    ['會議名稱叫「經驗傳承」，但桌上放的是督察室的表格。大家都知道那位漏打一通電話的同仁是誰，他今天請假。議程第三項是「人員疏失」。我手上有另一份資料：那一天，他一個人被分到一百零四通電話。',
      'The meeting is called "Passing on Experience," but the forms on the table come from the inspectorate. Everyone knows who missed the call; he is on leave today. Item three on the agenda is "Personnel error." I have another document in my hand: that day, he alone had been assigned a hundred and four calls.',
      '会議の名は「経験の継承」ですが、机に置かれているのは監察室の書式です。電話を一本かけ漏らした職員が誰か、皆が知っています。その人は今日、休みを取りました。議題の三番目は「人員の過失」。私の手元には別の資料があります。あの日、一人に割り当てられた電話は百四本でした。'],
    [
      C('system', ['把第三項改成「為什麼一個人要打一百零四通」', 'Change item three to "Why did one person have 104 calls?"', '三番目の議題を「なぜ一人が百四本も担当したのか」に改める'], ['督察室的人，也開始抄筆記', 'Even the inspector begins to take notes', '監察室の人も、メモを取り始めました'], 'burn-7 data+7 cred+.01', { sets: 'item_three' }),
      C('chair', ['先休會，我去他家一趟', 'Adjourn, and go to his home', 'いったん休会し、彼の家を訪ねる'], ['他開門時還穿著疫調背心', 'He opens the door still wearing his field vest', 'ドアを開けた彼は、まだ調査用のベストを着ていました'], 'burn-6 data+1', { sets: 'went_to_him' }),
      C('proceed', ['依議程進行', 'Proceed with the agenda', '議題どおりに進める'], ['會後，另有三個人遞了辭呈', 'Afterwards three more people hand in their notice', '会議の後、さらに三人が辞表を出しました'], 'burn+9 data-4 hcw-.01', { sets: 'blamed_one' }),
    ]),
];
