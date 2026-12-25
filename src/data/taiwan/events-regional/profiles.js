// The six regional control centres: codex profiles and the "posting" choice at campaign start.
import { L } from '../dsl.js';

const R = (region, counties, name, tagline, text, risks, strengths) => ({
  id: `tw_${region}`, counties: counties.split(' ').map((c) => `TW-${c}`), name: L(name), tagline: L(tagline), text: L(text),
  risks: risks.map(L), strengths: strengths.map(L),
});

export const REGION_PROFILES = [
  R('taipei', 'TPE NWT KEE ILA KIN LIE', ['台北區管制中心', 'Taipei Regional Centre', '台北区管制センター'], ['長官走路五分鐘就到', 'Your superiors are five minutes away on foot', '上司は、歩いて五分のところにいる'],
    ['轄區從最擁擠的捷運車廂，一直到霧季裡的馬祖。全國的醫學中心有三分之一在這裡，中央部會、國會與電視台也在這裡，所以每一個錯誤都會先在這裡被看見。你要在早上追一班八百人的列車，晚上等一艘不知道開不開的船。選擇這裡的人，要習慣電話還沒響，人已經站在桌邊。',
      'This territory runs from the most crowded metro carriage in the country to Matsu in the fog. A third of the medical centres are here, and so are the ministries, parliament and the television stations, which means every mistake is seen here first. In the morning you trace a train of eight hundred people; at night you wait for a ferry that may not sail. If you choose this post, expect someone at your desk before the telephone rings.',
      '管轄は、国内で最も混み合う地下鉄の車両から、霧の中の馬祖まで。医学センターの三分の一がここにあり、省庁も国会もテレビ局もここにあります。だから、どんな失敗もまずここで見られます。朝は八百人の列車を追い、夜は出るかどうかわからない船を待ちます。ここを選ぶなら、電話が鳴る前に誰かが机のそばに立っていることに慣れてください。'],
    [['高密度通勤與室內空間', 'Dense commuting and indoor space', '過密な通勤と屋内空間'], ['離島後送受制於霧與風', 'Island evacuations at the mercy of fog and wind', '霧と風に左右される離島搬送'], ['政治與媒體壓力近在咫尺', 'Politics and the press at arm\'s length', '政治と報道がすぐ隣にある']],
    [['醫學中心與檢驗量能密集', 'Many medical centres and laboratories', '医学センターと検査機関の集中'], ['資料與數位系統完整', 'Good data and digital systems', '充実したデータと情報システム']]),
  R('north', 'TAO HSQ HSZ MIA', ['北區管制中心', 'Northern Regional Centre', '北区管制センター'], ['國門的燈從來沒有關過', 'The lights at the gate have never been switched off', '玄関の灯りは、消えたことがない'],
    ['清晨四點五十分，十一班紅眼班機接連落地，桃園機場的長廊擠滿三千人。往南一點，是全世界都在等的晶圓；再往山裡走，是三個半小時車程外的泰雅部落和只聽得懂客語的長者。這裡的疫調需要五種語言、一雙看得出誰不舒服的眼睛，以及對工廠說「不」的膽量。',
      'At ten to five in the morning eleven red-eyes land one after another and three thousand people fill the corridor at Taoyuan. A little to the south are the wafers the whole world is waiting for. Up in the hills are Atayal villages three and a half hours away by road, and elders who understand only Hakka. Tracing here takes five languages, an eye for who is unwell, and the nerve to say no to a factory.',
      '午前四時五十分、夜行便が十一便続けて着き、桃園空港の通路は三千人で埋まります。少し南には、世界中が待つウエハーの工場。山へ入れば、車で三時間半のタイヤル族の部落と、客家語しか通じないお年寄りがいます。ここでの調査に必要なのは、五つの言葉と、具合の悪い人を見分ける目、そして工場に「だめです」と言う度胸です。'],
    [['境外移入的第一道縫隙', 'The first gap through which imports arrive', '輸入例が最初に入るすき間'], ['移工宿舍與派遣人力', 'Migrant dormitories and agency labour', '移住労働者の寮と派遣労働'], ['停工代價以全球供應鏈計算', 'Shutdowns priced in global supply chains', '操業停止の代償は世界の供給網に及ぶ']],
    [['機場檢疫經驗最深', 'The deepest experience in border quarantine', '水際検疫の経験が最も豊富'], ['企業廠醫與自動化資源', 'Company doctors and automation', '企業の産業医と自動化の資源']]),
  R('central', 'TXG CHA NAN', ['中區管制中心', 'Central Regional Centre', '中区管制センター'], ['跟著媽祖走，就會遇到所有人', 'Follow Mazu and you will meet everyone', '媽祖について歩けば、誰にでも会える'],
    ['每年春天，數十萬人跟著一頂神轎走九天八夜，睡在陌生人家的客廳。海邊是全國的蛋籃，山腳下是上萬家鐵皮屋裡的精密工廠，再往上，一場雨就能讓三個部落變成孤島。這裡的消息在廟埕和雞舍之間流動，不在公文裡。先坐下來吃飯，才會有人告訴你真話。',
      'Every spring hundreds of thousands follow a palanquin for nine days and eight nights and sleep in the living rooms of strangers. By the sea is the country\'s egg basket; at the foot of the hills, thousands of precision workshops under tin roofs; above them, mountains where one storm can turn three villages into islands. News travels here between temple forecourts and poultry sheds, not in documents. Sit down and eat first. Then someone will tell you the truth.',
      '毎年春、数十万人が一基の神輿について九日八夜を歩き、見知らぬ人の家の居間で眠ります。海辺は全国の卵の籠、山のふもとにはトタン屋根の精密工場が一万軒、その上には、一度の大雨で三つの部落が孤島になる山があります。知らせは文書ではなく、廟の境内と鶏舎の間を流れます。まず座って一緒に食べること。本当の話は、それからです。'],
    [['大型遶境與流水席', 'Great pilgrimages and communal meals', '大規模な巡礼と共同の食事'], ['家禽密集與禽流感', 'Dense poultry farming and avian influenza', '養鶏の密集と鳥インフルエンザ'], ['山區坍方造成孤立', 'Mountain communities cut off by landslides', '土砂崩れによる山間部の孤立']],
    [['九二一後的社區動員力', 'Community mobilisation learned from the 1999 earthquake', '一九九九年の地震で培った地域の動員力'], ['廟宇與公會網絡', 'Networks of temples and trade associations', '廟と同業組合の網']]),
  R('south', 'YUN CYQ CYI TNN', ['南區管制中心', 'Southern Regional Centre', '南区管制センター'], ['記得二〇一五年九月的人，還在值班', 'Those who remember September 2015 are still on duty', '二〇一五年九月を覚えている人が、まだ当直にいる'],
    ['平原上的村子越來越老，衛生所六個人撐起整個鄉。夏天，敵人只有五毫米；冬天，候鳥帶著消息飛進鰲鼓與七股的濕地。這裡的人經歷過烏腳病，也經歷過登革熱擠滿急診走廊的那個九月，所以對穿背心的人既客氣又保留。黃技士會端一個白色臉盆給你看。你要學會看懂水裡的東西。',
      'The villages of the plain grow older, and six people at a health station hold up a township. In summer the enemy is five millimetres long; in winter birds fly into the wetlands of Aogu and Qigu, carrying news. People here lived through blackfoot disease, and through the September when dengue filled the emergency corridors, so they are courteous and guarded towards anyone in an official vest. A technician will hold out a white basin. Learn to read what is in the water.',
      '平野の村は年々老い、衛生所の六人が一つの郷を支えています。夏の敵は体長五ミリ。冬は渡り鳥が知らせを携えて鰲鼓と七股の湿地に降ります。人々は烏脚病を経験し、デング熱が救急の廊下を埋めたあの九月も経験しました。だから役所のベストを着た人には、礼儀正しく、少し距離を置きます。技師が白い洗面器を差し出したら、水の中を読むことを覚えてください。'],
    [['登革熱與都市孳生源', 'Dengue and urban breeding sites', 'デング熱と都市部の発生源'], ['豬、禽與濕地的交界', 'Where pigs, poultry and wetlands meet', '豚、家きん、湿地の接点'], ['高齡農村人力見底', 'Ageing villages with no staff to spare', '高齢化した農村の人手不足']],
    [['全國最深的蚊媒防治經驗', 'The country\'s deepest experience in mosquito control', '国内で最も豊富な蚊媒介感染症の対策経験'], ['鄰里互相照應', 'Neighbours who look out for one another', '隣近所の支え合い']]),
  R('kaoping', 'KHH PIF PEN', ['高屏區管制中心', 'Kaohsiung–Pingtung Regional Centre', '高屏区管制センター'], ['風會把土吹到三樓的陽台', 'The wind lifts the soil to third-floor balconies', '風は、土を三階のベランダまで運ぶ'],
    ['港口全年無休，遠洋漁船帶回兩年沒踏過陸地的人。颱風過後第七天，土裡的細菌會出現在醫院。東港三年燒一次王船，恆春離大醫院一百公里，七美的夜裡靠機車大燈引導直升機。這裡的人說話直接、動作快、會記得你有沒有來。牆上請釘一張氣象圖。',
      'The harbour never closes, and distant-water boats bring home men who have not touched land for two years. On the seventh day after a typhoon the bacteria in the soil turn up in hospital. Donggang burns a ship for its kings once in three years, Hengchun is a hundred kilometres from a large hospital, and on Qimei scooters light the way for a helicopter. People here speak plainly, move fast and remember whether you came. Pin a weather chart to your wall.',
      '港は年中無休。遠洋漁船は、二年間陸を踏んでいない人たちを連れて帰ります。台風から七日目には、土の中の細菌が病院に現れます。東港は三年に一度王船を焼き、恒春は大病院から百キロ、七美の夜はスクーターのライトがヘリを導きます。ここの人は率直で、動きが速く、あなたが来たかどうかを覚えています。壁には気象図を貼ってください。'],
    [['遠洋漁工與國際港', 'Distant-water crews and an international port', '遠洋漁船の乗組員と国際港'], ['風災後類鼻疽、鉤端螺旋體', 'Melioidosis and leptospirosis after storms', '台風後の類鼻疽とレプトスピラ症'], ['離島與半島的後送距離', 'Long evacuations from islands and peninsula', '離島と半島からの搬送距離']],
    [['港埠檢疫與熱帶醫學傳統', 'A tradition of port quarantine and tropical medicine', '港湾検疫と熱帯医学の伝統'], ['風災應變速度', 'Speed after a storm', '風水害への素早い対応']]),
  R('east', 'HUA TTT', ['東區管制中心', 'Eastern Regional Centre', '東区管制センター'], ['三百五十公里，一條路，十二個人', 'Three hundred and fifty kilometres, one road, twelve people', '三百五十キロ、一本の道、十二人'],
    ['左邊是太平洋，右邊是中央山脈，中間一條會斷的路。這裡沒有「順便過去看看」，每一次出門都是一天。焦痂藏在看不見的地方，藥要有人每天早上七點送到，豐年祭的年齡階層會等每一個人回家。人少，所以每個人都認識；路遠，所以一旦有人說「我來」，就真的會來。',
      'The Pacific on one side, the Central Range on the other, and between them a road that breaks. No one here "drops by." Every visit is a day. The telltale scab hides where the patient cannot see it, somebody has to bring the medicine at seven every morning, and at the Ilisin each age set waits for all its members to come home. There are few people, so everyone knows everyone. The road is long, so when someone says "I\'m coming," they come.',
      '左は太平洋、右は中央山脈、その間に、切れることのある一本の道。ここに「ついでに寄る」はなく、どこへ行くにも一日がかりです。かさぶたは本人に見えない場所に隠れ、薬は毎朝七時に誰かが届け、豊年祭の年齢階級は全員の帰りを待ちます。人が少ないから、皆が顔見知りです。道が遠いから、「行くよ」と言った人は、本当に来ます。'],
    [['後送時間以小時計', 'Evacuation measured in hours', '搬送にかかる時間は「時間」単位'], ['地震與公路中斷', 'Earthquakes and broken roads', '地震と道路の寸断'], ['恙蟲病與結核病', 'Scrub typhus and tuberculosis', 'ツツガムシ病と結核']],
    [['部落組織與彼此信任', 'Community organisation and mutual trust', '部落の組織力と互いへの信頼'], ['醫院之間願意共用人力', 'Hospitals willing to share their staff', '人手を分かち合う病院']]),
];

/** Posting: weight multipliers for `region`-marked first-person events. Everything stays reachable from any posting. */
export const POSTING = { home: 3, away: 0.5, none: 1 };
export const postingWeight = (ev, posting) => (!posting || !ev.pov || !ev.region ? POSTING.none : ev.region === posting ? POSTING.home : POSTING.away);
