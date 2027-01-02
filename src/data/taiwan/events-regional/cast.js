// Recurring fictional staff of the six regional centers. `events[].cast` lists the ids that appear in an event.
// arc: story flags decide the epilogue line shown at the end of a run (good wins if both are set).
import { L } from '../dsl.js';

const P = (id, region, name, role, voice, good, bad, open, flags) => ({
  id, region: `tw_${region}`, name: L(name), role: L(role), voice: L(voice),
  arc: { goodFlag: flags[0], badFlag: flags[1], good: L(good), bad: L(bad), open: L(open) },
});

export const REGION_CAST = [
  P('tp_fen', 'taipei', ['芬姐', 'Sister Fen', '芬さん'], ['台北區管制中心資深疫調員', 'Senior investigator, Taipei Regional Center', '台北区管制センターのベテラン疫学調査員'],
    ['話短、語氣平，只用捷運站記地址，手上永遠一支紅筆', 'Few words, level tone; remembers addresses by metro station and always holds a red pen', '言葉は少なく口調は平ら。住所は地下鉄の駅で覚え、いつも赤ペンを持つ'],
    ['芬姐睡了九十天，回來開了一門課，第一堂教大家等奶茶變涼。', 'Sister Fen slept for ninety days, then came back to teach. In the first class everyone waits for the tea to cool.', '芬さんは九十日間眠り、戻って講座を開きました。最初の授業では、全員でお茶が冷めるのを待ちます。'],
    ['芬姐在第二個月倒在路線圖前面。她還活著，只是再也不搭捷運了。', 'In the second month Sister Fen collapsed in front of the map. She lived. She no longer takes the metro.', '芬さんは二か月目に路線図の前で倒れました。命は助かりましたが、もう地下鉄には乗りません。'],
    ['芬姐還在，紅筆換到第十四支。', 'Sister Fen is still there, on her fourteenth red pen.', '芬さんは今も現場にいます。赤ペンは十四本目です。'], ['tp_fen_rested', 'tp_fen_broken']),
  P('tp_ma', 'taipei', ['小馬', 'Hsiao-Ma', 'シャオマー'], ['台北區管制中心離島聯絡人，東引出身', 'Island liaison, born on Dongyin', '離島連絡担当、東引島の出身'],
    ['年輕，講話前先看窗外的風；從不在電話裡先掛斷', 'Young; checks the wind before speaking and never hangs up first', '若い。話す前に窓の外の風を見て、電話を先に切らない'],
    ['小馬請調回馬祖，在南竿的辦公室裝了一盞霧燈，整夜亮著。', 'Hsiao-Ma transferred home to Matsu and put a fog lamp in the Nangan office. It burns all night.', 'シャオマーは馬祖へ異動し、南竿の事務所に霧灯を取りつけました。一晩中ともっています。'],
    ['小馬辭職了。霧季的時候，偶爾還會打電話來，不說話。', 'Hsiao-Ma resigned. In the fog season he still rings sometimes, and says nothing.', 'シャオマーは辞めました。霧の季節になると、今も時々電話があります。何も言いません。'],
    ['小馬還在等風停。', 'Hsiao-Ma is still waiting for the wind to drop.', 'シャオマーは、まだ風がやむのを待っています。'], ['tp_ma_stayed', 'tp_ma_lost']),
  P('tp_wei', 'taipei', ['魏主任', 'Director Wei', '魏主任'], ['台北區管制中心主任', 'Director, Taipei Regional Center', '台北区管制センター長'],
    ['謹慎、記得每一個人情，聽見走廊的腳步聲就知道是誰', 'Careful; remembers every favour and can tell by the footsteps who is coming', '慎重で、貸し借りをすべて覚えている。廊下の足音で誰が来たかわかる'],
    ['魏主任沒有升官。空床表至今每兩小時更新一次。', 'Director Wei was not promoted. The table of empty beds is still updated every two hours.', '魏主任は昇進しませんでした。空床の一覧は、今も二時間ごとに更新されています。'],
    ['魏主任升官了。芬姐沒有去歡送會。', 'Director Wei was promoted. Sister Fen did not come to the farewell.', '魏主任は昇進しました。芬さんは送別会に来ませんでした。'],
    ['魏主任還在同一間辦公室，門一直開著。', 'Director Wei is in the same office, with the door open.', '魏主任は同じ部屋にいます。扉は開いたままです。'], ['tp_wei_stood', 'tp_wei_bent']),

  P('no_chao', 'north', ['老趙', 'Old Chao', '趙さん'], ['桃園機場夜班檢疫官，年資二十九年', 'Night-shift quarantine officer at Taoyuan, twenty-nine years', '桃園空港の夜勤検疫官、勤続二十九年'],
    ['叫航班號碼不叫國名，看走路的樣子判斷誰不舒服', 'Calls flights by number, never by country; reads illness in the way people walk', '国名ではなく便名で呼び、歩き方で具合の悪い人を見分ける'],
    ['《怎麼看》印了第三版。封面是一條長廊，沒有人。', '"How to Look" is in its third printing. On the cover is a long, empty corridor.', '『見方』は三刷になりました。表紙は、誰もいない長い通路です。'],
    ['老趙退休後，每週二還會到機場，坐在入境大廳看人走路。', 'Every Tuesday Old Chao still goes to the airport, to sit in arrivals and watch people walk.', '退職後も、趙さんは毎週火曜に空港へ来て、到着ロビーで人の歩き方を眺めています。'],
    ['老趙今晚值班。', 'Old Chao is on duty tonight.', '趙さんは今夜も当直です。'], ['no_chao_book', 'no_chao_forgotten']),
  P('no_peng', 'north', ['彭姐', 'Sister Peng', '彭さん'], ['北區管制中心疫調員，苗栗客家人', 'Investigator, Hakka from Miaoli', '北区の疫学調査員、苗栗の客家人'],
    ['進門先問吃飽沒；記帳很清楚，但不急著討', 'Asks whether you have eaten before anything else; keeps exact accounts and never hurries to collect', 'まず「ご飯は食べた？」と聞く。貸しは正確に覚えるが、急いで取り立てない'],
    ['山裡的長輩聽到廣播會回答：「食飽了。」彭姐聽不到，但她知道。', 'When the loudspeaker passes, the elders in the hills answer: "I\'ve eaten." Sister Peng cannot hear them. She knows.', '山のお年寄りは、放送に「食べたよ」と答えます。彭さんには聞こえません。でも、知っています。'],
    ['南庄那張桌子還是不穩。彭姐每次經過都會放慢車速。', 'That table in Nanzhuang still wobbles. Sister Peng slows down whenever she drives past.', '南庄のあの机は、まだがたつきます。彭さんは通るたびに、車の速度を落とします。'],
    ['彭姐把保冷箱抱在腿上，說：「開慢一點。」', 'Sister Peng holds the cool box on her lap. "Slow down," she says.', '彭さんは保冷箱を膝に抱え、「ゆっくりね」と言います。'], ['no_peng_voice', 'no_peng_unheard']),
  P('no_yun', 'north', ['阿芸', 'Yun', 'ユンさん'], ['越南語通譯，曾在中壢電子廠工作六年', 'Vietnamese interpreter, once six years in a Zhongli factory', 'ベトナム語通訳、中壢の電子工場で六年働いた'],
    ['先問家鄉下雨了沒；對「配合一下」四個字過敏', 'Begins with whether it has rained back home; bristles at "just be cooperative"', '故郷に雨が降ったかをまず尋ねる。「協力してください」の一言には厳しい'],
    ['阿芸現在是正式疫調員。她的名片背面，印的是一句越南話：「你那邊下雨了嗎？」', 'Yun is now a full investigator. On the back of her card, in Vietnamese: "Is it raining where you are?"', 'ユンさんは正式な調査員になりました。名刺の裏にはベトナム語で「そちらは雨ですか」と書いてあります。'],
    ['阿芸回去工廠上班了，薪水比較好。沒有人問她雨的事。', 'Yun went back to the factory. The pay is better. No one asks her about the rain.', 'ユンさんは工場に戻りました。給料は良くなりました。雨のことを尋ねる人はいません。'],
    ['阿芸接起第二十通電話。', 'Yun picks up the twentieth call.', 'ユンさんは、二十本目の電話を取ります。'], ['no_yun_staff', 'no_yun_left']),

  P('ce_kun', 'central', ['坤哥', 'Brother Kun', '坤さん'], ['中區管制中心資深疫調員', 'Senior investigator, Central Regional Center', '中区管制センターのベテラン疫学調査員'],
    ['滿口台語，每間廟的主委都認識；重要的事寫在香菸盒背面', 'Speaks Taiwanese and knows every temple chairman; writes what matters on the back of cigarette packets', '台湾語で話し、どの廟の主任委員とも顔なじみ。大事なことはたばこの箱の裏に書く'],
    ['手術很順利。坤哥戒了菸，現在沒有地方寫名單。', 'The operation went well. Brother Kun has given up smoking and has nowhere to write his lists.', '手術は成功しました。坤さんはたばこをやめ、名簿を書く場所がなくなりました。'],
    ['隔年媽祖過大肚溪，林醫師替坤哥多走了一趟。', 'The next year, when Mazu crossed the Dadu River, Dr Lin walked it a second time, for Brother Kun.', '翌年、媽祖が大肚渓を渡るとき、林医師は坤さんの分も、もう一度歩きました。'],
    ['坤哥說，健康檢查等這一波過去再做。', 'After this wave, says Brother Kun, he will have that check-up.', '坤さんは「この波が終わったら健診に行く」と言っています。'], ['ce_kun_walked', 'ce_kun_late']),
  P('ce_lin', 'central', ['林醫師', 'Dr Lin', '林医師'], ['中區管制中心防疫醫師，到任第三年', 'Medical officer in the third year of the post', '中区管制センターの防疫医師、着任三年目'],
    ['先算潛伏期再說話；誠實到有時候會傷人，然後連夜回去道歉', 'Works out the incubation period before speaking; so honest it can hurt, then goes back that night to apologise', '話す前に潜伏期間を計算する。正直すぎて人を傷つけ、その夜のうちに謝りに行くこともある'],
    ['香路廚房的阿姨們每年寄滷蛋給林醫師，附一張溫度紀錄。', 'Every year the kitchen women send Dr Lin braised eggs, with a temperature log.', '巡礼路の台所の女性たちは、毎年林医師に煮卵を送ります。温度の記録を添えて。'],
    ['林醫師的結論沒有錯。只是那條路上，再也沒有人叫林醫師坐下來吃飯。', 'Dr Lin\'s conclusion was correct. No one on that road has asked the doctor to sit down and eat since.', '林医師の結論は正しいものでした。ただ、あの道で食事に誘う人は、もういません。'],
    ['林醫師還在算。', 'Dr Lin is still calculating.', '林医師は、まだ計算しています。'], ['ce_lin_honest', 'ce_lin_doubt']),
  P('ce_tsai', 'central', ['蔡獸醫', 'Vet Tsai', '蔡獣医'], ['縣市動物防疫機關獸醫師', 'Veterinary officer, county animal health', '県の動物防疫機関の獣医師'],
    ['先看水表再看雞；冰箱上層便當、下層檢體', 'Looks at the water meter before the hens; lunch on the top shelf, specimens on the bottom', '鶏より先に水道の計器を見る。冷蔵庫の上段は弁当、下段は検体'],
    ['「飲水量預警」現在是全國制度。蔡獸醫的冰箱終於買了第二台。', 'The water-meter alarm is now used nationwide. Vet Tsai finally has a second fridge.', '「飲水量の警報」は全国の制度になりました。蔡獣医は、ついに二台目の冷蔵庫を手に入れました。'],
    ['蔡獸醫還是一個人看兩百座雞場。他不再打電話來了。', 'Vet Tsai still looks after two hundred farms alone. He has stopped calling us.', '蔡獣医は今も一人で二百の農場を見ています。もう電話はかかってきません。'],
    ['凌晨四點，藍色小貨車又出門了。', 'Four in the morning, and the blue pick-up is out again.', '午前四時、青い小型トラックがまた出ていきます。'], ['ce_tsai_pair', 'ce_tsai_alone']),

  P('so_huang', 'south', ['黃技士', 'Technician Huang', '黄技師'], ['南區昆蟲技術人員', 'Entomology technician, Southern Regional Center', '南区の昆虫技術者'],
    ['很少說話，把白色臉盆端給你看；說起蚊子才會停不下來', 'Rarely speaks; holds out a white basin instead. Only mosquitoes can keep him talking', 'めったに話さず、白い洗面器を見せる。蚊の話だけは止まらない'],
    ['黃技士的臉盆進了博物館。他說那是備用的。', 'Technician Huang\'s basin is in a museum. That one, he says, was the spare.', '黄技師の洗面器は博物館に入りました。あれは予備だと、本人は言います。'],
    ['黃技士調去管理檔案。那年九月，沒有人看見水裡的東西。', 'Technician Huang was moved to the archives. That September no one saw what was in the water.', '黄技師は文書係に異動しました。その年の九月、水の中のものに気づいた人はいませんでした。'],
    ['黃技士又找到一個水盤。', 'Technician Huang has found another saucer.', '黄技師は、また一つ受け皿を見つけました。'], ['so_huang_heard', 'so_huang_quiet']),
  P('so_yu', 'south', ['玉姐', 'Sister Yu', '玉さん'], ['南區疫調員，二〇一五年時是急診護理師', 'Investigator; an emergency nurse in 2015', '南区の疫学調査員。二〇一五年は救急の看護師だった'],
    ['不坐急診那排椅子；用很平的聲音說最重的話', 'Will not sit on that row of chairs; says the heaviest things in the lightest voice', '救急のあの椅子には座らない。最も重いことを、最も静かな声で言う'],
    ['新的登革熱病房啟用那天，玉姐坐了下來。', 'On the day the new dengue ward opened, Sister Yu sat down.', '新しいデング熱病棟が開いた日、玉さんは椅子に座りました。'],
    ['玉姐現在在一家診所上班，九月一定請假。', 'Sister Yu works at a clinic now. She always takes September off.', '玉さんは今、診療所で働いています。九月は必ず休みを取ります。'],
    ['玉姐還站著。', 'Sister Yu is still standing.', '玉さんは、まだ立っています。'], ['so_yu_heard', 'so_yu_silenced']),
  P('so_man', 'south', ['秀滿阿長', 'Head Nurse Hsiu-Man', '秀満師長'], ['雲嘉沿海某衛生所護理長', 'Head nurse of a coastal health station', '雲林・嘉義沿岸のある衛生所の看護師長'],
    ['騎機車、不脫安全帽，用一句玩笑講完一件嚴重的事', 'Arrives by scooter, keeps her helmet on and puts serious matters into one joke', 'スクーターで現れ、ヘルメットも脱がない。深刻なことを冗談一つで伝える'],
    ['衛生所現在有九個人。阿長第一次請了年假，去看海，雖然她每天都看得到海。', 'The station has nine people now. The head nurse took her first holiday, and went to look at the sea, which she can see every day.', '衛生所は九人になりました。師長は初めて年休を取り、海を見に行きました。毎日見えているのに。'],
    ['鐵門後來由別人拉起來。長輩們還是習慣帶芭樂來，放在同一個位置。', 'Someone else raises the shutter now. The old people still bring guavas and leave them in the same place.', 'シャッターは今、別の人が上げています。お年寄りたちは今もグアバを持ってきて、同じ場所に置きます。'],
    ['早上八點，鐵門準時拉起。', 'Eight o\'clock, and the shutter goes up on time.', '朝八時、シャッターは時間どおりに上がります。'], ['so_man_saved', 'so_man_gone']),

  P('kp_hai', 'kaoping', ['海哥', 'Brother Hai', '海さん'], ['高雄港檢疫官，東港人', 'Seaport quarantine officer, from Donggang', '高雄港の検疫官、東港の出身'],
    ['上船先看廚房再看文件；笑話很冷，橘子隨身帶', 'Looks at the galley before the papers; dry jokes, and always an orange in his pocket', '乗船したら書類より先に厨房を見る。冗談は寒く、いつもみかんを持ち歩く'],
    ['海哥回到碼頭，只上白天的班。講的笑話還是很冷。', 'Brother Hai is back on the quay, days only. The jokes are no better.', '海さんは埠頭に戻り、日勤だけをしています。冗談は、相変わらず寒いままです。'],
    ['海哥離職，沒有人有他的新號碼。每年中秋，檢疫站門口會出現一袋橘子。', 'Brother Hai left, and no one has his new number. Every Mid-Autumn Festival a bag of oranges appears outside the post.', '海さんは辞め、新しい番号を知る人はいません。毎年中秋節になると、検疫所の前にみかんが一袋置かれています。'],
    ['海哥今天的笑話是關於烏賊的。', 'Brother Hai\'s joke today is about a squid.', '今日の海さんの冗談は、イカの話です。'], ['kp_hai_home', 'kp_hai_gone']),
  P('kp_kao', 'kaoping', ['高醫師', 'Dr Kao', '高医師'], ['高屏區管制中心防疫醫師', 'Medical officer, Kaohsiung–Pingtung Regional Center', '高屏区管制センターの防疫医師'],
    ['牆上釘的是氣象圖不是醫學圖；語速快，掛電話前一定說「我在」', 'Pins up weather charts, not anatomy; talks fast and ends every call with "I\'m here"', '壁に貼るのは医学図ではなく気象図。早口だが、電話の最後に必ず「私がいます」と言う'],
    ['颱風警報現在多了一行字，是高醫師寫的：「風停之後第七天，請注意發燒。」', 'Typhoon warnings now carry an extra line, written by Dr Kao: "On the seventh day after the wind, watch for fever."', '台風警報に一行加わりました。高医師が書いたものです。「風がやんで七日目、発熱に注意してください」。'],
    ['高醫師的牆上多了三個名字，釘在氣象圖旁邊。', 'There are three names on Dr Kao\'s wall now, beside the weather chart.', '高医師の壁には三人の名前が増えました。気象図の隣に貼られています。'],
    ['高醫師又在看風。', 'Dr Kao is watching the wind again.', '高医師は、また風を見ています。'], ['kp_kao_wind', 'kp_kao_late']),
  P('kp_muni', 'kaoping', ['慕妮', 'Muni', 'ムニさん'], ['屏東原鄉公衛護理師，排灣族', 'Public health nurse in the Pingtung highlands, Paiwan', '屏東の山地郷の公衆衛生看護師、パイワン族'],
    ['開車搖下車窗打招呼；把規定翻譯成一個人聽得懂的句子', 'Drives with the window down, greeting people; turns regulations into sentences a person can use', '窓を開けて挨拶しながら運転する。規則を、一人の人に届く言葉に言い換える'],
    ['慕妮帶出七位關懷員。導航上還是沒有那條路，但有七輛車在開。', 'Muni has trained seven treatment supporters. The road is still not on the navigation, and seven cars drive it.', 'ムニさんは七人の支援員を育てました。ナビにあの道は今もありません。でも七台の車が走っています。'],
    ['慕妮調到平地的醫院。她開車時，車窗是關著的。', 'Muni moved to a hospital on the plain. She drives with the window up.', 'ムニさんは平地の病院へ移りました。運転するとき、窓は閉まっています。'],
    ['慕妮搖下車窗，前面還有十九個彎。', 'Muni winds down the window. Nineteen bends to go.', 'ムニさんが窓を開けます。あと十九の曲がり角です。'], ['kp_muni_road', 'kp_muni_alone']),

  P('ea_panay', 'east', ['巴奈', 'Panay', 'パナイさん'], ['東區管制中心疫調員，阿美族', 'Investigator, Eastern Regional Center, Amis', '東区管制センターの疫学調査員、アミ族'],
    ['先問走哪一條路，再問哪裡不舒服；笑聲很大，生氣時很安靜', 'Asks which path you walked before asking where it hurts; laughs loudly, and is quiet when angry', 'どこが痛いかより先に、どの道を歩いたかを聞く。笑い声は大きく、怒ると静かになる'],
    ['早上七點，山邊有人正在倒一杯水。', 'Seven in the morning. At the foot of the mountains someone is pouring a glass of water.', '朝七時。山のふもとで、誰かが一杯の水を注いでいます。'],
    ['巴奈離開了。faki 還是每天把椅子搬到門口，七點。', 'Panay has gone. Every day at seven the old man still carries his chair to the door.', 'パナイさんは去りました。おじいさんは今も毎朝七時に、椅子を戸口へ運びます。'],
    ['巴奈在路上，手機沒有訊號。', 'Panay is on the road, out of signal.', 'パナイさんは道の途中。携帯は圏外です。'], ['ea_panay_home', 'ea_panay_gone']),
  P('ea_chiang', 'east', ['江主任', 'Director Chiang', '江主任'], ['東區管制中心主任', 'Director, Eastern Regional Center', '東区管制センター長'],
    ['不說「派人過去」，說「開四個小時」；不習慣開口求人', 'Never says "send someone," says "four hours\' drive"; not used to asking for help', '「人を送る」ではなく「四時間走る」と言う。人に頼むのは苦手'],
    ['每年六月，東部寄出一箱釋迦，南部寄來一箱芒果。運費比水果貴。', 'Every June the east sends custard apples and the south sends mangoes. The postage costs more than the fruit.', '毎年六月、東からは釈迦頭が、南からはマンゴーが届きます。送料は果物より高くつきます。'],
    ['江主任在報告裡寫：「本區人力足夠。」那是十二個人簽名的最後一份報告。', '"Staffing in this region is sufficient," wrote Director Chiang. It was the last report that all twelve signed.', '江主任は報告書に「当区の人員は足りている」と書きました。十二人全員が署名した、最後の報告書でした。'],
    ['江主任站在地圖前面，量著距離。', 'Director Chiang stands before the map, measuring.', '江主任は地図の前に立ち、距離を測っています。'], ['ea_asked', 'ea_chiang_alone']),
  P('ea_te', 'east', ['阿德', 'A-Te', '阿徳さん'], ['東區檢體運送司機，年資十四年', 'Specimen courier, fourteen years on the road', '東区の検体輸送の運転手、勤続十四年'],
    ['話都在車上講；永遠說自己睡飽了', 'Does all his talking in the car; always says he has slept well', '話すのは車の中だけ。いつも「よく寝ました」と言う'],
    ['阿德現在有一位副駕駛。他第一次承認，自己沒睡飽。', 'A-Te has a co-driver now. For the first time he admits that he has not slept well.', '阿徳さんに、交代の運転手ができました。初めて「あまり寝ていない」と認めました。'],
    ['檢體車停在台九線的路肩。檢體沒有壞。阿德休養了一年。', 'The specimen car was found on the shoulder of Highway 9. The specimens were fine. A-Te took a year to recover.', '検体車は台九線の路肩で見つかりました。検体は無事でした。阿徳さんは一年間、療養しました。'],
    ['阿德發動車子，問：「往上，還是往下？」', 'A-Te starts the engine. "Up," he asks, "or down?"', '阿徳さんがエンジンをかけます。「上ですか、下ですか」。'], ['ea_te_care', 'ea_te_alone']),
];

/** @param {Record<string, number>} flags engine flags (`tw.f.*`) @returns one epilogue line per cast member */
export function castEpilogues(flags = {}, region = null) {
  return REGION_CAST.filter((c) => !region || c.region === region).map((c) => {
    const outcome = flags[`tw.f.${c.arc.goodFlag}`] ? 'good' : flags[`tw.f.${c.arc.badFlag}`] ? 'bad' : 'open';
    return { id: c.id, region: c.region, outcome, name: c.name, text: c.arc[outcome] };
  });
}
