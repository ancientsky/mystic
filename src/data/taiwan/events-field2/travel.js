// Field investigations, second pack, IV: travellers, animals, water and the outdoors.
import { E, C } from '../dsl.js';

export const FIELD2_TRAVEL = [
  E('f2_tv_zika', '0-7', 'vector contact', { pov: 'epi_physician', tags: 'zika pregnancy uncertainty', w: 1.2 },
    ['蜜月回來第十一週', 'Eleven weeks after the honeymoon', '新婚旅行から十一週'],
    ['她懷孕九週，蜜月時兩個人都出過疹子，以為是曬傷。茲卡病毒抗體陽性，可是她兩年前得過登革熱，這個抗體會互相干擾，沒有人能確定是哪一個、什麼時候。\n\n她把所有報告照日期排好，放在透明資料夾裡推過來。「醫生，我不是要你保證。」她說，「我只是想知道，你們現在到底知道多少。」',
      'She is nine weeks pregnant. On the honeymoon they both had a rash, and took it for sunburn. Her Zika antibodies are positive. But she had dengue two years ago, and the two interfere with each other. Nobody can say for certain which it was, or when.\n\nShe has put every report in order of date in a clear folder, and she pushes it across to me. "Doctor, I am not asking you to promise anything. I only want to know how much you people actually know."',
      '妊娠九週。新婚旅行で二人とも発疹が出て、日焼けだと思っていました。ジカウイルスの抗体は陽性です。ただ、彼女は二年前にデング熱にかかっていて、二つの抗体は互いに紛れます。どちらなのか、いつなのか、誰にも断言できません。\n\n彼女はすべての報告書を日付順に透明なファイルへ入れ、こちらへ差し出しました。「先生、保証してほしいわけじゃないんです。今、どこまでわかっているのかを知りたいだけです」。'],
    [
      C('three', ['拿一張白紙，畫三欄：知道的、不知道的、什麼時候會知道', 'Take a blank sheet and draw three columns: known, not known, and when we will know', '白い紙に三つの欄を書く。わかること、わからないこと、いつわかるか'], ['她把那張紙放進資料夾，最上面', 'She puts that sheet in the folder, on top', '彼女はその紙を、ファイルのいちばん上に入れました'], 'trust+.03@t data+2 burn+1', { sets: 'f2_three_columns', next: 'f2_tv_zika_later@205' }),
      C('refer', ['轉介母胎醫學，安排每四週超音波', 'Refer her to maternal-fetal medicine, with ultrasound every four weeks', '母体胎児医学へ紹介し、四週ごとの超音波を手配する'], ['妥當的安排。她每四週都睡不著', 'It is the proper arrangement. Every four weeks she cannot sleep', '適切な手配です。四週ごとに、彼女は眠れませんでした'], 'data+2 trust+.01@t', { next: 'f2_tv_zika_later@205' }),
      C('calm', ['告訴她，機率其實很低，不要想太多', 'Tell her the chance is really very low and not to dwell on it', '確率はとても低いので、考えすぎないようにと伝える'], ['她點點頭，把資料夾收回去了', 'She nods, and takes the folder back', '彼女はうなずき、ファイルを引き取りました'], 'trust-.02@t'),
    ]),

  E('f2_tv_zika_later', '0-7', 'any', { pov: 'epi_physician', chain: true, tags: 'zika callback' },
    ['沒有寫主旨的電子郵件', 'An email with no subject line', '件名のないメール'],
    ['她寄來一封信，沒有主旨。第三十八週，一個女兒，頭圍在正常範圍，聽力兩耳通過，眼底要再追蹤一次。\n\n信的最後寫：「您可能不記得我了。我想讓您知道，不知道的那一欄，現在只剩一格。」附件是一張照片，一隻很小的手，握著透明資料夾的邊。',
      'She has written, with no subject line. Thirty-eight weeks, a daughter, head circumference in the normal range, hearing passed in both ears, one more look at the eyes to come.\n\nThe last lines read, "You may not remember me. I wanted you to know that in the column of things not known there is only one box left." The attachment is a photograph: a very small hand, holding the edge of a clear plastic folder.',
      '件名のないメールが届きました。三十八週、女の子。頭囲は正常の範囲、聴覚は両耳とも通過、眼底はもう一度だけ経過を見るそうです。\n\n最後にこうありました。「もう覚えていらっしゃらないかもしれません。わからないことの欄は、あと一つになりました」。添付の写真には、透明なファイルの端を握る、とても小さな手が写っていました。'],
    [
      C('reply', ['回信：我記得', 'Reply: I remember', '返信する。覚えています'], ['一行字，寫了二十分鐘', 'It is one line, and it takes twenty minutes to write', '一行を書くのに、二十分かかりました'], 'burn-4 trust+.01@t'),
      C('keep', ['把信印出來，夾在下一位的資料夾要用的那張白紙上', 'Print it, and clip it to the blank sheet kept for the next person', '印刷して、次の人のための白い紙に留めておく'], ['下一位在十一天後來', 'The next person comes eleven days later', '次の人が来たのは、十一日後でした'], 'burn-2 data+1'),
    ]),

  E('f2_tv_chik_dance', '0-7', 'vector', { pov: 'investigator', months: [6, 10], tags: 'chikungunya community dance', w: 1.3 },
    ['廣場舞少了一排人', 'A whole row missing from the evening dance', '広場の踊りから一列消えた'],
    ['公園的晚間土風舞團，四十人，兩週內少了九個。大家說是「老毛病，天氣變了」。領隊的麗卿姐不服氣：「膝蓋痛我懂。可是九個人同一個禮拜，手指頭都握不起來，這哪是天氣。」\n\n她是對的，屈公病，本土。診所把九個人看成九份關節炎，因為他們去了九間不同的診所。',
      'The evening folk-dance group in the park has forty members, and in two weeks nine have stopped coming. An old complaint, people say, the weather is changing. Li-ching, who leads it, will not have that. "Bad knees I understand. But nine people in one week who can\'t close their fingers? That isn\'t weather."\n\nShe is right. It is chikungunya, locally acquired. The clinics saw nine cases of arthritis, because the nine people went to nine different clinics.',
      '公園の夜の踊りの会は四十人。二週間で九人が来なくなりました。みな「持病だ、天気が変わったから」と言います。まとめ役の麗卿さんは納得しません。「膝が痛いのはわかる。でも同じ週に九人、指が握れないなんて、天気のわけがない」。\n\n彼女が正しかったのです。国内感染のチクングニア熱でした。診療所には九件の関節炎に見えていました。九人が、九つの別々の診療所へ行ったからです。'],
    [
      C('leader', ['請麗卿姐當這一里的眼睛，教她問三個問題', 'Make Li-ching the eyes of the neighbourhood and teach her three questions to ask', '麗卿さんにこの里の目になってもらい、三つの質問を教える'], ['一週內，她找到十四個人，比我們的系統早四天', 'Within a week she has found fourteen people, four days ahead of our system', '一週間で十四人を見つけました。こちらのシステムより四日早く'], 'data+4 trust+.03@t asc:14@t', { sets: 'f2_dance_eyes' }),
      C('park', ['清公園：樹洞、水溝、涼亭屋頂的積水', 'Clear the park: tree holes, gutters, water on the pavilion roof', '公園を片づける。樹洞、側溝、あずまやの屋根の水たまり'], ['涼亭屋頂上，一頂不知道誰的帽子，裡面都是孑孓', 'On the pavilion roof is somebody\'s hat, full of larvae', 'あずまやの屋根に誰かの帽子があり、中はぼうふらだらけでした'], 'asc:7@t npi:vector:2:21@r data+1'),
      C('letter', ['發函九間診所，提醒通報', 'Write to the nine clinics to remind them to notify', '九つの診療所に、届出を促す文書を出す'], ['第二批通報，來得很快', 'The next batch of notifications comes in quickly', '次の届出は、すぐに来ました'], 'data+2 seed+4@t'),
    ]),

  E('f2_tv_malaria_smear', '0-7', 'vector', { pov: 'epi_physician', urgent: true, tags: 'malaria smear species island', w: 1.3 },
    ['抹片上的環，和最後一班船', 'Rings on a blood smear, and the last boat', '血液標本の輪と、最終の船'],
    ['離島醫院，工程師，從非洲回來十二天，燒了五天，第一次就醫被當成流感。檢驗師在血液抹片裡看到環狀的東西，一個紅血球裡有兩個。她把目鏡轉給手機鏡頭，手很穩，聲音不穩。\n\n一個紅血球裡兩個環，像惡性瘧。惡性瘧等不了明天。藥在本島，最後一班船四十分鐘後開，是往這裡開。',
      'A hospital on an outlying island. An engineer, twelve days back from Africa, five days of fever, taken for influenza the first time he was seen. In the blood smear the technologist has found rings, two of them in a single red cell. She holds her telephone to the eyepiece. Her hand is steady. Her voice is not.\n\nTwo rings in one cell looks like falciparum, and falciparum will not wait for tomorrow. The drug is on the main island. The last boat leaves in forty minutes, coming this way.',
      '離島の病院。技師の男性、アフリカから戻って十二日、熱が五日続き、最初の受診ではインフルエンザとされました。検査技師が血液標本に輪を見つけます。一つの赤血球に二つ。彼女は接眼レンズに携帯のカメラを当てました。手は落ち着いています。声は、そうではありません。\n\n一つの赤血球に輪が二つ。熱帯熱マラリアに見えます。熱帯熱は明日を待ちません。薬は本島にあり、最終の船は四十分後、こちらへ向けて出ます。'],
    [
      C('boat', ['藥趕那班船，同時請大醫院的寄生蟲專家看手機畫面', 'Get the drug onto that boat, while a parasitologist at the big hospital reads the image from the phone', '薬をその船に乗せ、同時に大病院の寄生虫の専門家に画面を見てもらう'], ['船長等了三分鐘。確認是惡性瘧，寄生蟲比例百分之六', 'The captain holds the boat for three minutes. It is falciparum, with six per cent of cells infected', '船長は三分待ってくれました。熱帯熱と確認、感染赤血球は六％'], 'tx:14@t data+4 burn+2 trust+.02@t', { sets: 'f2_rings' }),
      C('heli', ['申請直升機後送', 'Request a helicopter evacuation', 'ヘリコプターでの搬送を要請する'], ['審核一小時五十分，天氣剛好還可以', 'Approval takes an hour and fifty minutes. The weather just about holds', '審査に一時間五十分。天候は、どうにか持ちました'], 'tx:7@t data+2', { cost: [2, 0] }),
      C('tech', ['讓檢驗師先用快篩判別種類，再決定', 'Have the technologist run a rapid test for the species, and then decide', '検査技師に迅速検査で種類を調べてもらい、それから決める'], ['快篩支持惡性瘧。船已經離港了', 'The rapid test favours falciparum. The boat has sailed', '迅速検査も熱帯熱を示しました。船は、もう出ていました'], 'data+3 hcw-.01@t'),
    ]),

  E('f2_tv_yellow_card', '0-7', 'vector', { pov: 'quarantine_officer', r: 'north', cast: 'no_chao', tags: 'yellow-fever certificate airport', w: 1.1 },
    ['那張黃色的國際證明書', 'The yellow international certificate', '黄色い国際証明書'],
    ['旅客從黃熱病流行區轉三趟飛機回來，應該有的那本黃皮書，他找不到。他不燒，也不急，把行李箱整個打開讓我看，裡面有兩雙髒靴子和一尊木雕長頸鹿。\n\n老趙站在旁邊，沒有說話。他後來跟我說，二十九年裡，證明書是假的他遇過七次，人是真的有病的他遇過兩次，兩件事從來沒有同時發生。',
      'A traveller home on three flights from a region with yellow fever. He ought to have the yellow booklet, and he cannot find it. He has no fever and is in no hurry. He opens his whole suitcase for me: two pairs of muddy boots and a carved wooden giraffe.\n\nChao stands to one side and says nothing. Afterwards he tells me that in twenty-nine years he has met a forged certificate seven times and a traveller who was truly ill twice, and never both at once.',
      '黄熱の流行地から三便を乗り継いで帰ってきた旅行者です。持っているはずの黄色い手帳が見つかりません。熱はなく、急いでもいません。スーツケースを全部開けて見せてくれました。泥のついた靴が二足と、木彫りのきりん。\n\n老趙は横に立ち、何も言いませんでした。後で教えてくれました。二十九年で、偽の証明書は七回、本当に病気だった人は二回。両方が重なったことは、一度もない、と。'],
    [
      C('watch', ['留下電話，健康監測六天，請他每天回報體溫', 'Take his number, monitor him for six days, and have him report his temperature daily', '電話番号を控え、六日間の健康観察。毎日体温を知らせてもらう'], ['第四天他傳來一張照片：長頸鹿擺在電視旁邊，三十六度五', 'On day four he sends a photograph: the giraffe beside the television, 36.5 degrees', '四日目、写真が届きました。テレビの横のきりんと、三十六度五分'], 'data+2 surv.border+1 trust+.02@t'),
      C('embassy', ['聯絡接種單位查證', 'Contact the clinic that vaccinated him to check', '接種した機関に問い合わせて確かめる'], ['時差六小時。對方回信：有打，附上簽名和一句你好', 'Six hours\' time difference. The reply says yes, he was vaccinated, with a signature and the Chinese word for hello', '時差は六時間。返事が来ました。接種済み。署名と、中国語の「こんにちは」が添えてありました'], 'data+3'),
      C('pass', ['沒有症狀，放行', 'No symptoms; let him through', '症状がないので通す'], ['他沒有事。這一次', 'He is fine. This time', '彼は無事でした。今回は'], 'econ+.001@t data-1'),
    ]),

  E('f2_tv_strongyloides', '0-7', 'contact', { pov: 'epi_physician', r: 'east', tags: 'strongyloidiasis steroid elderly farmer', w: 1.2 },
    ['在他身體裡住了五十年', 'It has lived in him for fifty years', '彼の体に五十年住んでいた'],
    ['七十六歲，種了一輩子的田，赤腳。上個月氣喘發作用了類固醇，現在敗血症、肺出血，抗生素全部用上了還是一直壞下去。檢驗師在痰液抹片裡看到會動的東西。\n\n糞小桿線蟲。牠從腳底進去，可以安安靜靜地在一個人身體裡住五十年，直到有人好意開了一顆壓低免疫力的藥。',
      'Seventy-six, a farmer all his life, barefoot. Last month his asthma flared and he was given steroids. Now he has sepsis and bleeding in the lungs, and he goes on getting worse with every antibiotic we have running. In the sputum smear the technologist sees something move.\n\nStrongyloides. It goes in through the soles of the feet, and it can live in a person quite quietly for fifty years, until somebody with the best of intentions prescribes a tablet that lowers the immune system.',
      '七十六歳、生涯を田で過ごし、いつも裸足でした。先月ぜんそくの発作でステロイドを使い、今は敗血症と肺出血。抗菌薬をすべて使っても悪くなり続けます。検査技師が、痰の標本の中で動くものを見つけました。\n\n糞線虫です。足の裏から入り、人の体で五十年も静かに住み続けます。誰かが善意で、免疫を下げる薬を一錠出すその日まで。'],
    [
      C('him', ['立刻換藥，並請全院停下來看一眼這張抹片', 'Change the treatment at once, and have the whole hospital stop and look at this smear', 'すぐ薬を替え、院内の全員に、手を止めてこの標本を見てもらう'], ['他活下來了。胸腔科醫師把抹片設成了電腦桌布', 'He lives. The chest physician has made the smear his desktop wallpaper', '彼は助かりました。呼吸器の医師は、その標本をパソコンの壁紙にしました'], 'tx:14@t data+3 hcw+.01@t'),
      C('before', ['推一個小規則：赤腳種過田的人，開類固醇之前先驗', 'Promote a small rule: test anyone who has farmed barefoot before starting steroids', '小さな決まりを広める。裸足で田に入ったことのある人は、ステロイドの前に検査する'], ['半年驗了兩百一十人，二十六位陽性，一顆藥就好了', 'In six months 210 are tested and 26 are positive. For each a short course of tablets is enough', '半年で二百十人を調べ、二十六人が陽性。短い内服で治りました'], 'data+4 rel+1 asc:7@r', { cost: [1, 0], sets: 'f2_barefoot_rule' }),
      C('note', ['寫一篇病例報告', 'Write it up as a case report', '症例報告を書く'], ['被接受了，第十四個月。這段時間又有一位', 'It is accepted, in the fourteenth month. In the meantime there has been another', '十四か月後に掲載が決まりました。そのあいだに、もう一人出ていました'], 'data+2'),
    ]),

  E('f2_tv_toxo_cat', '0-7', 'zoonotic', { pov: 'health_nurse', tags: 'toxoplasmosis pregnancy cat family', w: 1.1 },
    ['婆婆說，貓今天就要送走', 'The cat goes today, says her mother-in-law', '猫は今日のうちに手放しなさい、と義母は言った'],
    ['懷孕十四週，弓形蟲抗體偏高，要再驗一次確認時間點。婆婆已經把貓籠放在門口。貓十一歲，黃色的，叫饅頭，是她在外地讀書時撿的，陪她搬過六次家。\n\n家裡的貓，只吃飼料、不出門，風險其實很低。上週全家一起吃的那盤生牛肉沙拉，風險反而比較高。可是沒有人把生牛肉放在門口。',
      'Fourteen weeks pregnant, with raised toxoplasma antibodies; a second test is needed to tell when the infection was. Her mother-in-law has already put the cat carrier by the front door. The cat is eleven, yellow, and called Mantou. She found him as a student far from home, and he has moved house with her six times.\n\nAn indoor cat that eats dry food is really a very low risk. The beef tartare salad that the whole family shared last week is a higher one. But nobody has put the beef by the front door.',
      '妊娠十四週、トキソプラズマの抗体が高めで、感染の時期を知るにはもう一度検査が必要です。義母はもう、猫のかごを玄関に置いていました。黄色い猫で十一歳、名は饅頭。遠くの大学にいたころ拾い、六度の引っ越しを共にしてきました。\n\n外に出ず、乾いた餌だけを食べる猫の危険は、実はとても低いのです。先週家族で食べた生の牛肉のサラダのほうが、よほど高い。けれど誰も、牛肉を玄関には置いていません。'],
    [
      C('beef', ['坐下來喝婆婆泡的茶，先問她生牛肉是哪裡買的', 'Sit down to the tea her mother-in-law has made, and ask where the beef came from', '義母のいれたお茶をいただき、まず牛肉をどこで買ったかを聞く'], ['婆婆愣了一下。籠子收進去了，貓砂改由先生清', 'The mother-in-law is taken aback. The carrier goes back in the cupboard, and the husband does the litter', '義母は一瞬きょとんとしました。かごは片づけられ、猫砂は夫の担当になりました'], 'trust+.03@t data+2'),
      C('vet', ['請獸醫開一張檢查單給婆婆看', 'Get a certificate from the vet to show her', '獣医に検査の証明を出してもらい、義母に見せる'], ['饅頭陰性。婆婆說紙是紙。貓暫住妹妹家，九個月', 'Mantou is negative. Paper is only paper, says the mother-in-law. The cat goes to a sister\'s for nine months', '饅頭は陰性。紙は紙だ、と義母。猫は妹の家で九か月暮らすことになりました'], 'data+2 trust+.01@t'),
      C('stay', ['這是家務事，只交代回診日期', 'This is a family matter; just give her the date of the next appointment', '家庭のことなので、次の受診日だけを伝える'], ['第二次檢驗：兩年前的舊感染。門口已經空了', 'The second test shows an old infection, from two years ago. There is nothing by the door any more', '二度目の検査は、二年前の古い感染を示しました。玄関には、もう何もありませんでした'], 'trust-.02@t data+1'),
    ]),

  E('f2_tv_rig_stock', '0-7', 'zoonotic', { pov: 'bureau_chief', tags: 'rabies immunoglobulin stock triage', w: 1.3 },
    ['冰箱裡剩下兩人份', 'Enough for two people left in the refrigerator', '冷蔵庫に残るのは二人分'],
    ['狂犬病免疫球蛋白，全縣剩下兩人份，下一批明天下午到。現在急診坐著三個人：在東南亞被流浪狗咬穿手掌的背包客；徒手抓鼬獾、被抓出血的農民；還有被自家寵物犬咬傷、情緒最激動的一位，他認識議員。\n\n傷口的深淺、動物的來歷，教科書寫得很清楚。教科書沒有寫議員的電話要怎麼接。',
      'Rabies immunoglobulin: there is enough in the county for two people, and more arrives tomorrow afternoon. Three are sitting in the emergency department. A backpacker, bitten through the palm by a street dog in South-East Asia. A farmer who caught a ferret-badger bare-handed and was scratched until he bled. And a person bitten by their own pet dog, who is the most upset of the three and knows a county councillor.\n\nThe depth of the wound, the history of the animal: the textbook is very clear. It says nothing about how to answer the councillor\'s call.',
      '狂犬病の免疫グロブリンは、県全体で残り二人分。次は明日の午後に届きます。救急には三人います。東南アジアで野良犬に手のひらを貫かれた旅行者。素手でイタチアナグマをつかみ、血が出るまで引っかかれた農家の人。そして自分の飼い犬に咬まれ、いちばん興奮している人。議員の知り合いだそうです。\n\n傷の深さ、動物の来歴。教科書にははっきり書いてあります。議員からの電話の受け方は、書いてありません。'],
    [
      C('order', ['照風險排：前兩位先打。第三位的狗觀察十天，疫苗照打', 'Go by risk: the first two get it. The third person\'s dog is watched for ten days, and the vaccine is started as usual', '危険の順に。先の二人に使う。三人目の犬は十日間観察し、ワクチンは始める'], ['十天後，狗活蹦亂跳。議員沒有再打來', 'Ten days later the dog is in excellent spirits. The councillor does not ring again', '十日後、犬はとても元気でした。議員からの電話は、それきりです'], 'data+3 trust+.02@t ly-1'),
      C('call', ['向鄰縣借一份，讓三個人今晚都有', 'Borrow one from the next county, so that all three have it tonight', '隣の県から一人分借り、今夜三人全員に行き渡らせる'], ['車程兩小時十分。有一個人其實不需要，但是大家都睡了', 'Two hours and ten minutes by road. One of the three did not need it, but everybody slept', '車で二時間十分。一人には必要なかったのですが、皆が眠れました'], 'supply-3 local-1 trust+.02@t', { cost: [1, 0] }),
      C('map', ['事後做一張全縣存量地圖，十分鐘更新一次', 'Afterwards, build a live map of stocks across the county', 'その後、県内の在庫が一目でわかる地図をつくる'], ['當晚的三個人，還是得有人決定', 'Somebody still has to decide about the three people tonight', '今夜の三人のことは、やはり誰かが決めなければなりませんでした'], 'supply+4 data+2 burn+1'),
    ]),

  E('f2_tv_sfts', '0-7', 'vector zoonotic contact', { pov: 'epi_physician', months: [4, 10], tags: 'sfts tick hospital-exposure', w: 1.3 },
    ['血小板兩萬，和急救時噴出來的血', 'Platelets at twenty thousand, and the blood at the resuscitation', '血小板二万と、蘇生のときに飛んだ血'],
    ['六十八歲，中部山區放牛，高燒、腹瀉，血小板掉到兩萬。登革熱陰性。急救了五十分鐘，沒有救回來。三天後報告出來：發熱伴血小板減少綜合症，蜱蟲傳染。\n\n這個病，重症病人的血液和體液可以傳給照顧他的人。那天急診在場的有九位，戴護目鏡的有兩位。因為那個時候，大家以為在救的是敗血症。',
      'Sixty-eight, he grazed cattle in the central hills. High fever, diarrhoea, platelets down to twenty thousand. Dengue negative. They worked on him for fifty minutes and could not bring him back. The report came three days later: severe fever with thrombocytopenia syndrome, carried by ticks.\n\nIn severe cases the blood and body fluids can infect the people giving care. There were nine in the resuscitation room that day, two of them wearing goggles. At the time they all believed that they were treating sepsis.',
      '六十八歳、中部の山で牛を放していた男性。高熱、下痢、血小板は二万まで低下。デング熱は陰性。五十分の蘇生も及びませんでした。三日後に報告が出ます。重症熱性血小板減少症候群、マダニが媒介する病気です。\n\n重症者の血液や体液は、看護する人にうつることがあります。あの日、蘇生室にいたのは九人。ゴーグルをしていたのは二人でした。そのとき誰もが、敗血症の患者を救おうとしていると思っていたからです。'],
    [
      C('nine', ['今天就跟那九位一個一個說，每天親自打電話十四天', 'Tell each of the nine today, and ring them myself every day for fourteen days', '今日のうちに九人一人ずつに伝え、十四日間、毎日自分で電話する'], ['第八天有一位發燒。住院那晚，她說還好你每天打來', 'On day eight one of them has a fever. On the night she is admitted she says she is glad I rang every day', '八日目、一人が発熱しました。入院の夜、彼女は言いました。「毎日電話をくれて、よかった」'], 'data+4 hcw+.02@t burn+3 asc:14@t', { sets: 'f2_nine_calls' }),
      C('family', ['先找他的家人：誰幫他擦身體、誰幫他換衣服', 'Go to his family first: who washed him, and who changed his clothes', 'まず家族へ。誰が体を拭き、誰が着替えさせたか'], ['大兒子。他手上有一道修籬笆的傷口', 'His eldest son, who has a cut on his hand from mending the fence', '長男でした。手には、柵を直したときの傷がありました'], 'data+4 asc:14@t trust+.02@t'),
      C('cattle', ['跟獸醫一起上山，查牛、查草、查蜱', 'Go up the hill with the vet: check the cattle, the grass and the ticks', '獣医と山へ入り、牛と草とマダニを調べる'], ['一頭牛身上梳下兩百隻。九位醫護，是院方自己通知的', 'Two hundred ticks come off one animal. The nine staff hear about it from the hospital', '一頭から二百匹。九人の医療者には、病院が知らせました'], 'data+4 asc:7@t hcw-.01@t'),
    ]),

  E('f2_tv_swine_flu', '0-7', 'respiratory zoonotic', { pov: 'investigator', r: 'central', cast: 'ce_tsai', tags: 'variant-influenza swine farm child', w: 1.3 },
    ['分型不出來的 A 型流感', 'An influenza A that will not subtype', '型の決まらないA型インフルエンザ'],
    ['五歲女孩，發燒兩天，早就好了，在院子裡追鴨子。她的檢體是例行監測抽到的：A 型流感，但是人的季節性亞型，兩種都對不上。定序說：豬的。\n\n她家養豬。爸爸第一句話不是問女兒，是問：「你們會不會說出去？」蔡獸醫站在門外沒有進來，他說他如果穿著那件背心走進去，明天豬價就不一樣了。',
      'A girl of five had a fever for two days. She has long since recovered, and is chasing ducks round the yard. Her specimen was picked up by routine surveillance: influenza A, but matching neither of the seasonal human subtypes. The sequence says swine.\n\nHer family keeps pigs. Her father\'s first question is not about his daughter. "Are you going to tell people?" Tsai, the vet, has stayed outside the gate. If he walks in wearing that vest, he says, the price of pigs will be different tomorrow.',
      '五歳の女の子。熱は二日で下がり、とっくに元気で、庭であひるを追いかけています。検体は定例の監視で採られたものでした。A型インフルエンザですが、人の季節性の亜型にはどちらも合いません。配列は、豚のものでした。\n\n家は養豚農家です。父親の最初の言葉は、娘のことではありませんでした。「外に言うんですか」。蔡獣医は門の外から入ってきません。あの作業服で入れば、明日の豚の値段が変わってしまう、と言います。'],
    [
      C('plain', ['請蔡獸醫換便服，兩個人一起進去，人和豬同一天採', 'Have Tsai change into ordinary clothes, go in together, and sample people and pigs on the same day', '蔡獣医に普段着に着替えてもらい、二人で入る。人と豚の検体を同じ日に採る'], ['豬有，人只有她一個。爸爸送我們一箱雞蛋，我們沒有收', 'The pigs have it. Of the people, only she did. The father offers a crate of eggs, which we do not take', '豚は陽性、人は彼女だけでした。父親が卵を一箱くれようとし、私たちは断りました'], 'data+5 trust+.02@t rel+1', { sets: 'f2_plain_clothes' }),
      C('announce', ['依規定對外公布：新型 A 型流感一例，不寫鄉鎮', 'Announce it as the rules require: one case of novel influenza A, with no township named', '規定どおり公表する。新型A型インフルエンザ一例、郷の名は書かない'], ['記者用鴨子的照片，兩小時找到她家', 'The reporters find the house in two hours, from a photograph of the ducks', '記者は、あひるの写真から二時間で家を突き止めました'], 'intl+3 data+3 trust-.02@t rel-1'),
      C('school', ['先查幼兒園有沒有人不舒服', 'First check whether anyone at her kindergarten is unwell', 'まず幼稚園に具合の悪い子がいないか調べる'], ['沒有。這是今天最重要的一個沒有', 'Nobody. It is the most important nobody of the day', 'いませんでした。今日いちばん大事な「いない」です'], 'data+3 asc:7@t'),
    ]),

  E('f2_tv_triathlon', '0-7', 'zoonotic', { pov: 'investigator', months: [5, 10], tags: 'leptospirosis sport open-water', w: 1.2 },
    ['選手號碼布背面的電話', 'The telephone number on the back of the race bib', 'ゼッケンの裏の電話番号'],
    ['水庫鐵人三項，一千四百人，賽前兩天下過大雨。賽後第十天，三個縣市各有一位選手高燒、小腿痛到不能走。醫師都說：「你剛比完賽嘛。」\n\n鉤端螺旋體。會小腿痛的，不只是跑步的人。大會有完整名單，連血型都有，可是主辦單位的律師說，那是個資。',
      'A triathlon at a reservoir, fourteen hundred athletes, two days after heavy rain. On the tenth day three of them, in three counties, have high fever and calves too painful to walk on. The doctors all say the same thing. "Well, you have just done a race."\n\nLeptospirosis. Running is not the only thing that hurts your calves. The organisers have a complete list, down to blood groups. The organisers\' lawyer says that it is personal data.',
      '貯水池でのトライアスロン、参加者は千四百人。大会の二日前に大雨が降りました。十日後、三つの県市で一人ずつ、選手が高熱を出し、ふくらはぎが痛くて歩けません。医師は皆「大会の後ですからね」と言いました。\n\nレプトスピラ症です。ふくらはぎが痛むのは、走った人だけではありません。主催者には血液型まで載った完全な名簿があります。主催者の弁護士は、それは個人情報だと言いました。'],
    [
      C('self', ['不要名單，請主辦單位替我們發一則簡訊：六十個字', 'Do not ask for the list; have the organisers send our message for us, in sixty characters', '名簿は求めない。主催者から、こちらの短い文を全員に送ってもらう'], ['當晚，十七個人去了急診，對醫師說出那個病名', 'That night seventeen people go to emergency departments and say the name of the disease to the doctor', 'その夜、十七人が救急へ行き、自分から病名を医師に告げました'], 'data+4 trust+.03@h priv-2 asc:14@t'),
      C('law', ['依傳染病防治法發文調閱名單', 'Demand the list in writing under the Communicable Disease Control Act', '伝染病防治法に基づき、文書で名簿の提出を求める'], ['合法。名單第四天到。那時已經有兩位在洗腎', 'It is lawful. The list arrives on day four. By then two of them are on dialysis', '合法です。名簿は四日目に届きました。そのころには、二人が透析を受けていました'], 'data+3 priv+3'),
      C('doctors', ['通知急診：最近游過野外水域的發燒病人，先治療', 'Alert emergency departments: treat first any fever after swimming in open water', '救急に知らせる。最近野外の水で泳いだ発熱患者は、まず治療を'], ['多抓到四位，都沒有參加比賽，是去溯溪的', 'It catches four more. None of them was in the race; they had been river-tracing', 'さらに四人が見つかりました。大会とは関係のない、沢登りの人たちです'], 'data+3 tx:14@h'),
    ]),

  E('f2_tv_campylobacter', '0-7', 'enteric', { pov: 'investigator', months: [4, 11], tags: 'campylobacter camping water', w: 1.2 },
    ['露營區的山泉水很甜', 'The spring water at the camp site is very sweet', 'キャンプ場の湧き水は甘い'],
    ['連假的露營區，六十帳，兩百三十人，週二開始有人發燒、血便。每一帳的菜都不一樣，問卷根本做不起來：六十個廚房。\n\n我把帳篷編號畫成地圖，發病的都在上排。上排的水龍頭，接的是主人很自豪的山泉水。下排接自來水，因為去年水管斷過，他懶得再接回去。',
      'A camp site over a long weekend: sixty tents, 230 people, and from Tuesday onwards fever and bloody diarrhoea. Every tent cooked something different. A food questionnaire is hopeless with sixty kitchens.\n\nI draw the pitches on a map. The sick are all on the upper terrace. The upper taps carry spring water, the owner\'s pride. The lower terrace has mains water, because the pipe broke last year and he never got round to connecting it back.',
      '連休のキャンプ場、テント六十張、二百三十人。火曜から発熱と血便が出始めました。料理はテントごとに違い、食品の質問票は役に立ちません。台所が六十もあるのです。\n\nテントの番号を地図に描いてみました。発病したのは皆、上の段。上の段の蛇口は、主人自慢の湧き水につながっています。下の段は水道水でした。去年管が壊れて、つなぎ直すのが面倒だったからです。'],
    [
      C('dose', ['再問一題：你喝了幾杯？', 'Ask one more question: how many cups did you drink?', 'もう一つ聞く。何杯飲みましたか'], ['零杯：百分之三。一到三杯：二十八。四杯以上：六十一', 'None: 3 per cent ill. One to three: 28. Four or more: 61', 'ゼロ杯は三％、一〜三杯は二十八％、四杯以上は六十一％'], 'data+6 asc:14@t', { sets: 'f2_cups' }),
      C('shut', ['先關上排的水，今天', 'Shut off the upper taps, today', '上の段の水を、今日止める'], ['主人關水的時候說：「我女兒是喝這個長大的。」', 'As he turns it off the owner says, "My daughter grew up on this."', '水を止めながら、主人は言いました。「娘は、これを飲んで育ったんです」'], 'asc:14@t trust+.01@t data+2'),
      C('sample', ['先採水樣，等檢驗再下結論', 'Take water samples and wait for the results before concluding anything', 'まず水を採り、検査を待って結論を出す'], ['水樣陰性，因為昨天又下了一場雨。下一個週末照常營業', 'The samples are negative; it rained again yesterday. The site opens as usual the next weekend', '水は陰性。昨日また雨が降ったからです。次の週末も、いつも通り営業しました'], 'data+1 seed+8@t'),
    ]),
];
