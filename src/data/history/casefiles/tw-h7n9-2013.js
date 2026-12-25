// Taiwan, April 2013: the first H7N9 case found outside China. What you learn early decides what you may do later.
import { T, scene, pick, go, deduce, ending, fx, gte, lt, doc, table, links, timeline } from '../dsl.js';

export default {
  id: 'cf.tw-h7n9-2013', kind: 'historical', structure: 'threshold',
  era: { year: 2013, place: T('台灣（與中國大陸往返的商務動線）', 'Taiwan, on the business route to and from mainland China', '台湾（中国本土との往来の動線上）'), lat: 25.05, lon: 121.53 },
  title: T('沒有接觸過禽鳥的人', 'The Man Who Touched No Birds', '鳥に触れていない人'),
  subtitle: T('2013 年境外移入 H7N9 流感病例', 'The imported case of influenza A(H7N9) of 2013', '2013年の輸入例、A(H7N9)インフルエンザ'),
  teaser: T(
    '一位長期在對岸工作的旅客重症肺炎入院。兩次喉頭採檢都是陰性。檢驗室說：要不要再往下採一次？',
    'A traveller who works across the strait is admitted with severe pneumonia. Two throat swabs are negative. The laboratory asks: do you want one more specimen, taken deeper?',
    '対岸で長く働く旅行者が重症肺炎で入院します。咽頭の検体は二度とも陰性。検査室が尋ねます。もう一度、より深くから採りますか。'),
  pov: T('疾病管制署防疫醫師，兼任第一線疫調聯繫', 'A field epidemiologist at the national centre for disease control, also handling the first-line investigation', '疾病管理当局の防疫医師。第一線の調査連絡も兼ねる'),
  difficulty: 4, minutes: 14, tags: ['influenza', 'h7n9', 'zoonotic', 'taiwan', 'one-health', 'contact-tracing'],
  vars: { intel: 0, calm: 0 },
  start: 'n.notify',
  nodes: {
    'n.notify': scene(T(
      '四月中旬。一位五十多歲男性因嚴重肺炎住進加護病房，負壓隔離。他三月下旬到對岸的城市工作，四月初經另一座城市的機場返台，返台三天後開始發燒。\n\n對岸自三月底起陸續通報人類感染 H7N9 禽流感病例。這位病人說：沒有接觸過禽鳥，也沒吃過未煮熟的禽肉或蛋。',
      'Mid-April. A man in his fifties is admitted to intensive care with severe pneumonia, in negative-pressure isolation. He had worked in a mainland city from late March and flew home in early April through another city\'s airport; fever began within a few days of his return.\n\nSince late March the authorities across the strait have been notifying human infections with avian influenza A(H7N9). The patient says he touched no birds and ate no undercooked poultry or eggs.',
      '四月中旬。五十代の男性が重症肺炎で集中治療室に入り、陰圧で隔離されています。三月下旬から対岸の都市で働き、四月初めに別の都市の空港を経由して帰国、帰国後数日のうちに発熱が始まりました。\n\n三月末以降、対岸では鳥インフルエンザA(H7N9)のヒト感染例が相次いで届け出られています。本人は、鳥に触れていないし、加熱不十分な鶏肉や卵も食べていない、と言います。'),
    [
      pick('assume', 'd.spec', T('先當作可能的 H7N9 處理：維持負壓隔離、通知實驗室、同時開始接觸者清查', 'Treat it as possible H7N9 now: keep the isolation, alert the laboratory, and begin listing contacts', '可能性のあるH7N9として扱う。陰圧隔離を維持し、検査室に連絡し、接触者の洗い出しを始める'), { add: { intel: 2 } }),
      pick('wait', 'd.spec', T('等檢驗結果再決定要不要動員', 'Wait for the laboratory before mobilising', '検査結果を待ってから動員を判断する'), { add: { intel: -1 } }),
    ], { mood: 'crisis' }),
    'd.spec': deduce('single', T('兩次喉頭拭子皆為陰性。下一步最合理的做法是什麼？', 'Two throat swabs are negative. What is the most reasonable next step?', '咽頭拭子は二度とも陰性でした。次に最も妥当な手だては何でしょうか。'), [
      ['lower', '採下呼吸道檢體（如氣管內抽吸液）再驗，因為病毒可能主要在下呼吸道複製', 'Take a lower respiratory specimen such as an endotracheal aspirate, because the virus may replicate mainly below', '気管内吸引液など下気道の検体を採る。ウイルスは主に下気道で増える可能性がある'],
      ['rule', '兩次陰性已可排除流感，改查其他病原', 'Two negatives exclude influenza; look for something else', '二度の陰性でインフルエンザは除外でき、他の病原体を探すべきである'],
      ['serum', '只做血清抗體，等恢復期再比對', 'Rely on serology and compare with a convalescent sample later', '血清抗体のみを行い、回復期と比較する'],
      ['repeat', '重複同樣的喉頭採檢直到出現陽性', 'Repeat the same throat swab until something turns positive', '同じ咽頭拭子を陽性が出るまで繰り返す'],
    ], 'lower', T(
      '檢體的部位決定你看不看得見。對於以下呼吸道為主的感染，上呼吸道檢體的陰性不能排除診斷；在臨床高度懷疑時，必須取得下呼吸道檢體。\n\n這起病例最後是由氣管內抽吸液經序列分析確認的。恢復期血清來得太慢，救不了眼前的決策。',
      'Where you sample decides what you can see. For an infection centred on the lower airway, a negative upper respiratory specimen does not exclude the diagnosis; with high clinical suspicion a lower specimen must be obtained.\n\nThis case was confirmed by sequencing an endotracheal aspirate. Convalescent serology arrives far too late to help the decision in front of you.',
      'どこから採るかが、何が見えるかを決めます。下気道中心の感染では、上気道検体の陰性は診断を否定しません。臨床的な疑いが強ければ、下気道の検体を得る必要があります。\n\nこの症例は気管内吸引液の塩基配列解析で確認されました。回復期血清は遅すぎて、目の前の判断には間に合いません。'), 'n.confirm'),
    'n.confirm': scene(T(
      '四月二十四日，確認：A(H7N9)。這是中國大陸以外的第一例。\n\n半小時內，電話開始從四面八方打進來：媒體、衛生局、醫院、農政單位、國外同行。指揮中心問你一句話：「現在最重要的事是什麼？」',
      '24 April: confirmed, influenza A(H7N9). It is the first case anywhere outside mainland China.\n\nWithin half an hour the telephones start: the press, the city bureau, the hospital, the animal health authorities, colleagues abroad. The command centre asks you one question: what matters most now?',
      '四月二十四日、確定。A(H7N9)です。中国本土以外で最初の一例となりました。\n\n三十分のうちに電話が鳴り始めます。報道、衛生局、病院、農政当局、国外の同業者。指揮センターが一言尋ねます。いま最も重要なことは何か。'),
    [
      pick('contacts', 'n.border', T('把接觸者清單做完整，特別是醫療照護人員', 'Complete the contact list, above all the health care workers', '接触者の名簿を完成させる。とりわけ医療従事者'), { add: { intel: 2 } }),
      pick('press', 'n.border', T('先開記者會，把訊息講在恐慌前面', 'Hold the press conference first and get ahead of the panic', 'まず記者会見を開き、恐慌の前に情報を出す'), { add: { calm: 1 } }),
    ], { mood: 'crisis', show: ['x.timeline', 'x.specimen'] }),
    'n.border': scene(T(
      '另一個問題同時進來：機場。發燒篩檢可以攔下發燒的人，攔不下還在潛伏期的人；而這條動線上每天有上萬名往返的旅客與商務人士。\n\n真正有用的，是讓返國後發病的人知道要說出旅遊史，也讓醫師知道要問。',
      'Another question arrives at the same time: the airport. Fever screening stops people with fever; it does not stop people still incubating, and tens of thousands travel this route every day.\n\nWhat helps is that a person who falls ill after returning knows to mention the travel history, and that the doctor knows to ask.',
      '同時に別の問題も来ます。空港です。発熱の検査は発熱している人を止められますが、潜伏期の人は止められません。この動線では毎日何万人もが行き来しています。\n\n実際に役立つのは、帰国後に発病した人が渡航歴を告げると知っていること、そして医師が尋ねると知っていることです。'),
    [
      pick('ask', 'n.list', T('把「旅遊史、職業、接觸史、群聚」的詢問做成全國醫療院所的例行提醒', 'Make travel, occupation, contact and cluster history a routine prompt in every clinic and hospital', '渡航歴・職業・接触歴・集団性の確認を、全国の医療機関の日常的な注意喚起にする'), { add: { intel: 1, calm: 1 } }),
      pick('camera', 'n.list', T('把人力集中在機場紅外線發燒篩檢', 'Concentrate the staff on infrared fever screening at the airport', '人手を空港の赤外線発熱検知に集中させる'), {}),
    ], { mood: 'tension' }),
    'n.list': scene(T(
      '清單出來了：一百三十九人。其中密切接觸者三人，一般接觸者二十六人已過七天潛伏期，其餘一百一十人是醫療照護人員。\n\n接下來的問題是怎麼分層。把一百三十九人全部等同對待，人力會被稀釋；分得太細，會漏掉。',
      'The list comes to a hundred and thirty-nine people: three close contacts, twenty-six ordinary contacts already past the seven-day incubation period, and a hundred and ten health care workers.\n\nThe question is how to tier them. Treat all one hundred and thirty-nine alike and the staff are spread thin; tier too finely and somebody is missed.',
      '名簿は百三十九人になりました。濃厚接触者三人、潜伏期の七日をすでに過ぎた一般接触者二十六人、残る百十人は医療従事者です。\n\n次の問題は層の分け方です。百三十九人を一律に扱えば人手が薄まり、細かく分けすぎれば取りこぼします。'),
    go('d.tier'), { mood: 'tension', show: ['x.contacts', 'x.chain'] }),
    'd.tier': deduce('multi', T('分層追蹤應依據哪些條件？（可複選）', 'On what should the tiering of contacts be based? (Select all that apply)', '接触者の層分けは何に基づくべきでしょうか（複数選択）。'), [
      ['time', '接觸發生的時間，是否仍在可能的潛伏期內', 'When the contact happened, and whether it is still inside the possible incubation period', '接触の時期と、可能性のある潜伏期の内か否か'],
      ['prox', '接觸的距離、時間長度與是否處於產生飛沫微粒的處置', 'How close, how long, and whether an aerosol-generating procedure was involved', '距離、時間の長さ、エアロゾルを生じる処置の有無'],
      ['ppe', '當時有無使用適當的個人防護裝備', 'Whether appropriate personal protective equipment was worn at the time', 'その時に適切な個人防護具を用いていたか'],
      ['rank', '接觸者的職位高低', 'The seniority of the contact', '接触者の職位の高さ'],
    ], ['time', 'prox', 'ppe'], T(
      '分層的依據是暴露本身：時間、距離與防護。超過潛伏期的人可以解除，近距離且無防護的人要每日追蹤。\n\n這起事件中，三名有適當防護的醫療人員仍出現上呼吸道症狀——不同資料對這一段的描述並不一致。無論如何，追蹤名單不是為了責怪誰沒戴好口罩，而是為了在第二代病例出現的第一天就看到它。',
      'Tiering follows the exposure itself: time, distance and protection. Those past the incubation period can be released; those who were close and unprotected need daily follow-up.\n\nIn this event three health care workers who had worn appropriate protection nonetheless developed upper respiratory symptoms, although accounts of this differ. Either way, a follow-up list exists not to blame anyone for a badly worn mask, but to see a second-generation case on its first day.',
      '層分けの根拠は曝露そのもの、すなわち時間、距離、防護です。潜伏期を過ぎた人は解除でき、近距離で無防護だった人は毎日の追跡が必要です。\n\nこの事例では、適切な防護をしていた医療従事者三人に上気道症状が現れました。ただしこの点の記述は資料により一致していません。いずれにせよ追跡名簿は、誰のマスクの付け方を責めるためではなく、二代目の患者をその初日に見るためにあります。'), 'n.hcw'),
    'n.hcw': scene(T(
      '三位醫療人員出現上呼吸道症狀。他們都有防護，也都照規定記錄。醫院的氣氛立刻變了：有人開始問「是不是會人傳人」。\n\n你手上還沒有答案。你只有兩件事可以做：把他們的檢體送驗、把你知道與不知道的部分說清楚。',
      'Three health care workers develop upper respiratory symptoms. All had worn protection and recorded it as required. The mood in the hospital changes at once; somebody asks whether it goes person to person.\n\nYou have no answer. You have two things you can do: test them, and be exact about what you know and what you do not.',
      '医療従事者三人に上気道症状が出ます。いずれも防護をしており、規定どおり記録も残しています。院内の空気はすぐに変わり、ヒトからヒトへうつるのか、と問う声が出ます。\n\n答えはまだありません。できることは二つ。検体を検査に出すことと、分かっていることと分かっていないことを正確に述べることです。'),
    [
      pick('exact', 'n.gate', T('逐日公布追蹤結果，並說明「目前沒有證據顯示持續人傳人」這句話的確切意思', 'Publish the follow-up daily, and explain exactly what "no evidence of sustained human-to-human transmission" means', '追跡結果を日々公表し、「持続的なヒト・ヒト感染の証拠はない」という表現の正確な意味を説明する'), { add: { calm: 2, intel: 1 } }),
      pick('reassure', 'n.gate', T('簡短保證「不會人傳人」，避免引起恐慌', 'Give a short assurance that it does not spread between people, to avoid panic', '恐慌を避けるため、ヒトからヒトへはうつらないと簡潔に保証する'), { add: { calm: -2 } }),
    ], { mood: 'crisis' }),
    'n.gate': scene(T(
      '結果出來：那三位醫療人員不是 H7N9。追蹤名單上的人一一度過潛伏期。\n\n現在，這個事件可以就此結案——也可以往另一個方向走。你手上掌握的東西，決定農政單位願不願意和你一起走下去。',
      'The results come back: the three health care workers do not have H7N9. One by one the people on the list pass their incubation period.\n\nThe episode can be closed here. Or it can be taken in another direction: what you are holding decides whether the animal health authorities will come with you.',
      '結果が出ます。三人の医療従事者はH7N9ではありませんでした。名簿の人々は一人ずつ潜伏期を越えていきます。\n\nここで事案を終わらせることもできます。あるいは別の方向へ進めることもできる。あなたが手にしているものが、農政当局が同行してくれるかどうかを決めます。'),
    [
      pick('joint', 'n.market', T('提出跨部會的人禽共同調查：市場環境採樣、禽鳥監測、從業人員健康追蹤', 'Propose a joint human and animal investigation: market environmental sampling, poultry surveillance, follow-up of market workers', '人と鳥の合同調査を提案する。市場の環境採取、家禽の監視、従事者の健康追跡'), { requires: [gte('intel', 4)], add: { intel: 1 } }),
      pick('ask', 'n.market', T('行文請農政單位加強禽流感監測', 'Write to the animal health authorities asking for stronger avian influenza surveillance', '農政当局に文書で、鳥インフルエンザ監視の強化を求める'), {}),
      pick('close', 'n.close', T('本案到此為止：境外移入，無本土傳播', 'Close the case here: imported, no local transmission', '本件はここまで。輸入例であり、国内伝播はない'), {}),
    ], { mood: 'calm' }),
    'n.market': scene(T(
      '傳統市場的現宰活禽攤位，是人與禽鳥病毒距離最近的地方：活禽在籠裡、在水槽邊、在同一個空間裡被處理，而買賣雙方都在那裡呼吸。\n\n要不要禁止傳統市場的活禽現宰，是一個牽動攤商生計、消費習慣與地方政治的問題，也是一個可以把暴露減到最低的措施。',
      'The live poultry stalls of the traditional markets are where people stand closest to the birds\' viruses: live birds in cages, beside the tanks, slaughtered in the same room where both buyer and seller are breathing.\n\nBanning live slaughter in those markets touches stallholders\' livelihoods, buying habits and local politics. It is also a measure that can cut the exposure to almost nothing.',
      '伝統市場の生鳥の店頭解体は、人と鳥のウイルスが最も近づく場所です。生きた鳥が籠に入り、水槽のそばで、同じ空間で処理され、売り手も買い手もそこで呼吸しています。\n\n伝統市場での生鳥の店頭解体を禁じるかどうかは、露天商の生計、買い物の習慣、地方政治に関わる問題であり、同時に曝露をほぼ消せる措置でもあります。'),
    go('d.market'), { mood: 'tension' }),
    'd.market': deduce('single', T('禁止傳統市場活禽現宰，主要的防疫作用是什麼？', 'What does banning live poultry slaughter in traditional markets mainly achieve?', '伝統市場での生鳥の店頭解体を禁じることの、主たる防疫上の効果は何でしょうか。'), [
      ['cut', '切斷人與活禽及其環境的日常近距離接觸，從源頭減少人的暴露機會', 'It cuts the daily close contact between people and live birds and their environment, reducing human exposure at source', '人と生きた鳥およびその環境との日常的な近接を断ち、曝露の機会を源から減らす'],
      ['cure', '可以治療已經感染的人', 'It treats people who are already infected', 'すでに感染した人を治療できる'],
      ['bird', '可以根除禽鳥群中的病毒', 'It eradicates the virus from bird populations', '鳥の集団からウイルスを根絶できる'],
      ['trade', '主要作用在於讓出口國安心', 'Its main effect is to reassure importing countries', '主たる効果は輸入国を安心させることである'],
    ], 'cut', T(
      '這是暴露的問題，不是治療的問題。活禽市場把人、禽與環境汙染放在同一個空間，而且每天重複。禁止現宰、集中屠宰與定期清消，是把這個介面縮小。\n\n它不會讓病毒從禽鳥群裡消失。禽鳥端的監測與撲殺政策是另一條線，必須和人的這條線並行。台灣自 2013 年 5 月 17 日起全面禁止傳統市場活禽現宰；這項政策原訂 6 月 17 日實施，H7N9 個案確診後提前一個月上路。',
      'This is a question of exposure, not of treatment. A live bird market puts people, birds and environmental contamination in one room, every day. Banning on-site slaughter, centralising it and cleaning on a schedule shrinks that interface.\n\nIt does not remove the virus from bird populations. Surveillance and culling on the animal side is a separate line that must run alongside. Taiwan prohibited live slaughter in traditional markets nationwide from 17 May 2013; the policy had been planned for 17 June and was brought forward a month after the H7N9 case.',
      'これは曝露の問題であって、治療の問題ではありません。生鳥市場は人と鳥と環境汚染を同じ空間に置き、それが毎日繰り返されます。店頭解体を禁じ、屠殺を集約し、定期的に清掃消毒することは、この接点を小さくすることです。\n\nこれで鳥の集団からウイルスが消えるわけではありません。鳥側の監視と淘汰は別の線であり、人側の線と並行して走らせる必要があります。台湾は2013年ごろ、伝統市場での生鳥解体を禁じる政策へ動きましたが、実施時期の正確な確認が必要です。'), 'n.after'),
    'n.after': scene(T(
      '夏天過去，沒有第二例。病人在加護病房住了很久，活了下來。\n\n年底的檢討：這一次的經驗，哪一部分值得變成常規？',
      'Summer passes without a second case. The patient spends a long time in intensive care and survives.\n\nThe end-of-year review asks which part of this experience is worth making routine.',
      '夏が過ぎ、二例目は出ませんでした。患者は長く集中治療室で過ごし、生き延びます。\n\n年末の検討会が問います。今回の経験のどの部分を、日常の仕組みにすべきか。'),
    [
      pick('system', 'e.ready', T('把人禽共同監測、下呼吸道採檢指引與分層追蹤寫成常規', 'Make joint human-animal surveillance, the lower-airway sampling guidance and tiered follow-up into routine', '人と鳥の合同監視、下気道採取の指針、層別の追跡を常の仕組みにする'), { requires: [gte('intel', 5), gte('calm', 1)] }),
      pick('partial', 'e.narrow', T('只把下呼吸道採檢指引寫入通報作業', 'Write only the lower-airway sampling guidance into the notification procedure', '下気道採取の指針のみを届出の手順に盛り込む'), { requires: [lt('intel', 5)] }),
      pick('partial2', 'e.narrow', T('只把禽鳥接觸史的詢問格式寫入通報作業', 'Write only the poultry-exposure question format into the notification procedure', '家禽への曝露歴の問診様式のみを届出の手順に盛り込む'), { requires: [lt('calm', 1), gte('intel', 5)] }),
    ], { mood: 'calm' }),
    'n.close': scene(T(
      '案子結了。報告寫得很乾淨：境外移入一例，無本土傳播，接觸者追蹤完成。\n\n半年後，鄰近地區的第二波人類感染出現。有人問起我們的活禽市場與禽鳥監測資料，你發現那兩套資料從來沒有被放在同一張桌子上。',
      'The case is closed. The report is clean: one imported case, no local transmission, contact tracing complete.\n\nSix months later a second wave of human infections appears in the region. Somebody asks about our live poultry markets and our bird surveillance data, and you find that the two sets of figures have never been laid on the same table.',
      '事案は終了しました。報告は整っています。輸入例一例、国内伝播なし、接触者追跡完了。\n\n半年後、近隣地域で人の感染の第二波が現れます。こちらの生鳥市場と家禽監視の資料について問われ、その二つの資料が同じ机の上に並べられたことが一度もなかったと気づきます。'),
    go('e.blind', T('結案', 'Close the file', '結案する')), { mood: 'elegy' }),
    'e.ready': ending('e.ready', 'triumphant', T('下一次的第一天', 'The First Day of the Next One', '次の一回目の初日'), T(
      '一個案例沒有變成一個教訓，而是變成一套流程：臨床高度懷疑時取下呼吸道檢體；接觸者依暴露分層；人與禽的資料每月在同一張桌子上對一次。\n\n幾年之後，當另一種禽流感病毒再次出現在同一條動線上，第一天就有人知道該打電話給誰。',
      'One case became not a lesson but a procedure: a lower-airway specimen when clinical suspicion is high; contacts tiered by exposure; human and animal data brought to the same table once a month.\n\nYears later, when another avian influenza virus appears along the same route, somebody knows on day one whom to telephone.',
      '一つの症例が教訓ではなく手順になりました。臨床的な疑いが強ければ下気道の検体を採ること。接触者は曝露で層を分けること。人と鳥の資料を月に一度、同じ机の上で突き合わせること。\n\n数年後、同じ動線に別の鳥インフルエンザウイルスが現れたとき、初日に誰へ電話すべきかを知っている人がいました。'),
    [fx('oneHealthCapacity', 3), fx('publicTrust', 2)]),
    'e.narrow': ending('e.narrow', 'bittersweet', T('只留下一行字', 'One Line Kept', '残った一行'), T(
      '通報作業新增一行：臨床高度懷疑而上呼吸道檢體陰性時，應取下呼吸道檢體。這一行後來救過人。\n\n其他的部分隨著那年的加班一起散掉了。人禽之間的那道牆沒有拆開，兩邊的人各自做得很好，只是不認識對方。',
      'One line is added to the notification procedure: where clinical suspicion is high and upper respiratory specimens are negative, take a lower specimen. That line later saved somebody.\n\nThe rest dispersed along with the overtime of that year. The wall between the human and animal sides stayed up; both did their work well, and neither knew the other.',
      '届出の手順に一行が加わります。臨床的な疑いが強く上気道検体が陰性のときは、下気道の検体を採ること。この一行は、のちに人の命を救いました。\n\nそれ以外は、その年の残業とともに散っていきました。人と鳥の間の壁は残り、双方とも仕事は立派でしたが、互いを知らないままでした。'),
    [fx('oneHealthCapacity', 1)]),
    'e.blind': ending('e.blind', 'grim', T('兩張沒有對過的表', 'Two Tables Never Compared', '突き合わされなかった二つの表'), T(
      '結案報告在檔案櫃裡，乾淨、完整、符合所有格式要求。\n\n人這一側知道病例；禽那一側知道病毒。沒有人負責把兩件事放在一起看，所以沒有人知道那半年之間，離我們最近的市場裡發生過什麼。下一次，第一天仍然要從頭問起。',
      'The closing report sits in the cabinet: clean, complete, correct in every formal respect.\n\nThe human side knows about cases. The animal side knows about viruses. Nobody is responsible for looking at the two together, so nobody knows what happened in the nearest markets during those six months. Next time, day one will start again from the beginning.',
      '結案報告は書庫にあります。整然として、漏れなく、形式上はすべて正しい。\n\n人の側は患者を知り、鳥の側はウイルスを知っています。両者を並べて見る役はおらず、この半年、最も近い市場で何があったかを知る者はいません。次も、初日はまた一から問い直すことになります。'),
    [fx('oneHealthCapacity', -2)]),
  },
  exhibits: {
    'x.timeline': timeline(T('二〇一三年春', 'Spring 2013', '二〇一三年春'), [
      [T('3 月下旬', 'Late March', '三月下旬'), T('對岸開始通報人類感染 A(H7N9) 病例', 'Human infections with A(H7N9) begin to be notified across the strait', '対岸でA(H7N9)のヒト感染例の届出が始まる')],
      [T('3 月底至 4 月初', 'Late March to early April', '三月末〜四月初め'), T('病人於對岸城市工作，經另一城市機場返台', 'The patient works in a mainland city and flies home through another city\'s airport', '患者は対岸の都市で勤務し、別の都市の空港を経て帰国')],
      [T('返台後數日', 'A few days after arrival', '帰国の数日後'), T('發燒、病情惡化，住進負壓加護病房', 'Fever, deterioration, admission to negative-pressure intensive care', '発熱と悪化、陰圧の集中治療室へ入院')],
      [T('4 月 24 日', '24 April', '四月二十四日'), T('經下呼吸道檢體序列分析確認 A(H7N9)；為中國大陸以外第一例', 'A(H7N9) confirmed by sequencing a lower respiratory specimen: the first case outside mainland China', '下気道検体の配列解析でA(H7N9)を確定。中国本土以外で最初の一例')],
      [T('5 月 17 日', '17 May', '五月十七日'), T('全面禁止傳統市場活禽現宰（原訂 6 月 17 日，提前實施）', 'Live poultry slaughter in traditional markets is banned nationwide, a month ahead of the planned 17 June', '伝統市場での生鳥解体を全面禁止（当初予定の六月十七日から前倒し）')],
      [T('5 月 24 日', '24 May', '五月二十四日'), T('病人康復出院', 'The patient recovers and is discharged', '患者が回復し退院')],
    ]),
    'x.contacts': table(T('接觸者清查結果', 'The contact list', '接触者の洗い出し結果'),
      [T('類別', 'Category', '区分'), T('人數', 'Number', '人数'), T('處置', 'Handling', '対応')], [
        [T('密切接觸者', 'Close contacts', '濃厚接触者'), '3', T('每日健康追蹤至潛伏期結束', 'Daily follow-up to the end of the incubation period', '潜伏期終了まで毎日の健康追跡')],
        [T('一般接觸者（已過七天潛伏期）', 'Ordinary contacts, already past the seven-day incubation period', '一般接触者（七日の潜伏期を経過）'), '26', T('造冊存查，無須繼續追蹤', 'Listed for the record; no further follow-up needed', '名簿に記録。追跡の継続は不要')],
        [T('醫療照護人員', 'Health care workers', '医療従事者'), '110', T('依暴露與防護分層追蹤', 'Followed up in tiers by exposure and protection', '曝露と防護により層を分けて追跡')],
        [T('合計', 'Total', '合計'), '139', T('—', '—', '—')],
      ], T('依當時疫情指揮中心公布資料整理；三名醫療人員出現上呼吸道症狀的描述在不同公開資料間不一致。', 'Compiled from the command centre\'s announcements at the time; accounts of the three health care workers with upper respiratory symptoms differ between public sources.', '当時の指揮センターの公表資料による。上気道症状が出た医療従事者三人に関する記述は、公開資料間で一致していません。')),
    'x.specimen': doc(T('採檢部位與檢驗結果', 'Where the specimen came from, and what it showed', '採取部位と検査結果'), T(
      '喉頭拭子（第一次）：流感病毒核酸陰性。\n喉頭拭子（第二次）：陰性。\n氣管內抽吸液：A 型流感陽性，經序列分析為 H7N9。\n\n讀法：上呼吸道檢體陰性時，若臨床高度懷疑且病人有下呼吸道病變，應取下呼吸道檢體。檢驗的敏感度不是一個固定的數字，而是取決於採檢部位、採檢時機與病程。',
      'Throat swab, first: negative for influenza nucleic acid.\nThroat swab, second: negative.\nEndotracheal aspirate: influenza A positive; sequencing gives H7N9.\n\nReading: when upper respiratory specimens are negative but suspicion is high and the disease is in the lower airway, take a lower specimen. The sensitivity of a test is not a fixed number; it depends on the site, the timing and the stage of illness.',
      '咽頭拭子（一回目）：インフルエンザウイルス核酸陰性。\n咽頭拭子（二回目）：陰性。\n気管内吸引液：A型インフルエンザ陽性。配列解析によりH7N9。\n\n読み方。上気道検体が陰性でも、臨床的な疑いが強く病変が下気道にあるなら、下気道の検体を採ること。検査の感度は固定した数値ではなく、採取部位、時期、病期に左右されます。')),
    'x.chain': links(T('暴露與追蹤的關係', 'Exposure and follow-up', '曝露と追跡の関係'),
      [['case', 'case', T('指標個案', 'The index case', '指標症例')],
        ['work', 'place', T('對岸工作地點', 'Workplace across the strait', '対岸の勤務先')],
        ['flight', 'event', T('返台航班', 'The flight home', '帰国便')],
        ['hosp', 'place', T('收治醫院（負壓隔離）', 'The admitting hospital, in negative-pressure isolation', '受け入れ病院（陰圧隔離）')],
        ['hcw', 'contact', T('醫療照護人員 110 人', '110 health care workers', '医療従事者110人')],
        ['close', 'contact', T('密切接觸者 3 人', 'Three close contacts', '濃厚接触者3人')],
        ['market', 'place', T('活禽市場（禽鳥端的介面）', 'Live poultry markets: the interface on the animal side', '生鳥市場（鳥側の接点）')]],
      [['work', 'case', T('可能的暴露地點（本人否認接觸禽鳥）', 'The likely place of exposure; the patient denied contact with birds', '曝露の可能性がある場所。本人は鳥との接触を否定')],
        ['case', 'flight', T('返台', 'Travel home', '帰国')],
        ['flight', 'hosp', T('發病後住院', 'Admission after onset', '発病後に入院')],
        ['hosp', 'hcw', T('照護接觸', 'Contact through care', 'ケアによる接触')],
        ['hosp', 'close', T('探視與同住', 'Visiting and household', '面会と同居')],
        ['market', 'case', T('一般人群的持續暴露途徑，與本例無直接關聯', 'The continuing route of exposure for the general population, not directly linked to this case', '一般人口の継続的な曝露経路。本例とは直接の関連なし')]]),
  },
  debrief: {
    history: T(
      '2013 年 4 月 24 日，台灣確認中國大陸以外第一例人類感染 H7N9 流感病例：一名五十多歲男性，病發前在江蘇蘇州工作，3 月 28 日至 4 月 9 日停留當地，4 月 9 日自上海返台。他否認接觸禽鳥或食用未煮熟禽肉蛋品。兩次喉頭拭子陰性後，由氣管內抽吸液經序列分析確認（疾管署新聞稿記為痰液）；病人病情嚴重，於負壓隔離病房加護治療，5 月 24 日康復出院。疫情指揮中心共匡列 139 名接觸者：密切接觸者 3 人、已過七天潛伏期的一般接觸者 26 人、醫療照護人員 110 人；其中三名醫療人員出現上呼吸道症狀的記述在不同公開資料間不一致。禽鳥端的措施包括禁止傳統市場活禽現宰：原訂 6 月 17 日實施，提前於 5 月 17 日上路。',
      'On 24 April 2013 Taiwan confirmed the first human infection with influenza A(H7N9) found outside mainland China: a man in his fifties who had worked in Suzhou, Jiangsu, staying there from 28 March to 9 April and flying home from Shanghai on 9 April. He denied contact with birds and consumption of undercooked poultry or eggs. After two negative throat swabs, the diagnosis was made by sequencing an endotracheal aspirate (the Taiwan CDC release calls it sputum); he was severely ill, was treated in negative-pressure intensive care, and recovered; he was discharged on 24 May. The command centre listed 139 contacts: 3 close contacts, 26 ordinary contacts already past the seven-day incubation period, and 110 health care workers. Accounts of three health care workers with upper respiratory symptoms differ between public sources. On the animal side, live poultry slaughter in traditional markets was prohibited from 17 May 2013, brought forward from the planned 17 June.',
      '2013年4月24日、台湾は中国本土以外で初となるA(H7N9)インフルエンザのヒト感染例を確認しました。五十代の男性で、発病前は江蘇省蘇州で勤務し、3月28日から4月9日まで現地に滞在、4月9日に上海から帰国しています。鳥との接触や加熱不十分な鶏肉・卵の摂取は否定しました。咽頭拭子は二度とも陰性で、気管内吸引液の配列解析により確定（台湾CDCの発表では喀痰）。重症で、陰圧の集中治療室で治療を受け、5月24日に回復して退院しました。指揮センターは接触者139人を把握しています。濃厚接触者3人、七日の潜伏期をすでに過ぎた一般接触者26人、医療従事者110人です。上気道症状が出た医療従事者三人についての記述は、公開資料間で一致していません。鳥側の措置としては伝統市場での生鳥解体の禁止があり、当初予定の6月17日から前倒しして5月17日に施行されました。'),
    lessons: [
      T('陰性結果屬於某一個採檢部位與某一個時間點，不屬於病人。臨床懷疑高時，換部位再採。', 'A negative result belongs to a site and a moment, not to a patient. When suspicion is high, sample elsewhere and again.', '陰性という結果は、ある採取部位とある時点のものであって、患者のものではありません。疑いが強ければ、部位を変えて採り直すことです。'),
      T('接觸者分層的依據是暴露的時間、距離與防護，不是職位，也不是方便。', 'Contacts are tiered by the time, distance and protection of the exposure, not by seniority or convenience.', '接触者の層分けは曝露の時間・距離・防護によります。職位でも、都合でもありません。'),
      T('「目前沒有證據顯示持續人傳人」與「不會人傳人」是兩句不同的話，第二句很快會被事實推翻。', '"No evidence of sustained human-to-human transmission" and "it does not spread between people" are two different sentences; the second is soon contradicted.', '「持続的なヒト・ヒト感染の証拠はない」と「ヒトからヒトへはうつらない」は別の文です。後者はほどなく事実に覆されます。'),
      T('人與動物的資料如果從不放在同一張桌子上，人畜共通疾病的第一天就永遠要從頭開始。', 'If human and animal data never reach the same table, the first day of a zoonosis always starts from nothing.', '人と動物の資料が同じ机に並ばなければ、人獣共通感染症の初日は常にゼロから始まります。'),
    ],
    sources: [
      'Taiwan CDC. Surveillance of avian influenza A(H7N9) virus infection in humans and detection of the first imported human case in Taiwan, 3 April to 10 May 2013. Eurosurveillance, 2013',
      '衛生福利部疾病管制署：2013 年 H7N9 流感疫情資訊與接觸者追蹤公布資料',
      'WHO. Human infection with avian influenza A(H7N9) virus — situation updates, 2013',
    ],
    dramatized: T(
      '玩家角色、所有對話與院內場景為創作。病人身分以角色描述，不涉及可辨識資訊。接觸者分類與人數引自當時公布資料；三名醫療人員出現症狀的描述在不同資料間不一致，遊戲中以「說法不一」處理。跨部會人禽共同調查的情節為設計，用以呈現制度選項，非特定事件的重演。',
      'The player, all dialogue and the hospital scenes are invented. The patient is described by role only, with no identifying detail. The contact categories and numbers come from the announcements of the time; accounts of the three health care workers with symptoms differ between sources and the game says so. The joint human-animal investigation is a designed branch illustrating an institutional choice, not a reconstruction of a particular event.',
      'プレイヤー、すべての会話、院内の場面は創作です。患者は役割のみで描き、識別しうる情報は扱いません。接触者の区分と人数は当時の公表資料によります。症状の出た医療従事者三人についての記述は資料間で一致しておらず、本作でもその旨を示しています。省庁横断の人・鳥合同調査の場面は制度上の選択肢を示すための設計であり、特定の出来事の再現ではありません。'),
  },
};
