// Counterparts on the local side: one recurring (fictional) bureau officer per region, and the relationship tiers.
import { L, REL_FLAG } from '../dsl.js';

/** Signed counter `tw.rel.<region>`: events with choices add or subtract 1-3. Warm events need >= 2, cold ones <= -2. */
export const RELATION_TIERS = [
  { id: 'broken', max: -4, name: L(['斷線', 'Broken off', '断絶']) },
  { id: 'cold', max: -2, name: L(['只走公文', 'Letters only', '文書だけの関係']) },
  { id: 'working', max: 1, name: L(['公事往來', 'Working terms', '仕事の付き合い']) },
  { id: 'warm', max: 4, name: L(['打得通電話', 'A call gets through', '電話が通じる']) },
  { id: 'trusted', max: Infinity, name: L(['半夜也會接', 'Picks up at 2 a.m.', '真夜中でも出てくれる']) },
];
export const relationOf = (flags, region) => flags?.[REL_FLAG(region)] ?? 0;
export const relationTier = (flags, region) => RELATION_TIERS.find((t) => relationOf(flags, region) <= t.max);

const P = (id, region, name, role, voice, good, bad, open) => ({
  id, region: `tw_${region}`, name: L(name), role: L(role), voice: L(voice), epilogue: { good: L(good), bad: L(bad), open: L(open) },
});
export const COUNTERPART_CAST = [
  P('co_su', 'taipei', ['蘇科長', 'Section Chief Su', '蘇課長'], ['新北市衛生局疾病管制科長', 'Section chief, New Taipei health bureau', '新北市衛生局の課長'],
    ['疲倦時特別幽默；用貼圖代替道謝', 'Funniest when exhausted; says thank you with stickers', '疲れるほど冗談が増え、お礼はスタンプで済ませる'],
    ['蘇科長和芬姐每個月吃一次飯，在橋的正中間那家熱炒店。', 'Once a month Su and Sister Fen have dinner at the eatery nearest the middle of the bridge.', '蘇課長と芬さんは月に一度、橋の真ん中にいちばん近い食堂で夕食をとります。'],
    ['蘇科長的手機裡，區管的號碼改存成「公文」。', 'In Su\'s phone the centre is now listed under "Official Letters."', '蘇課長の携帯で、センターの登録名は「公文」に変わりました。'],
    ['蘇科長今天接了第四十三件。', 'Su has taken number forty-three.', '蘇課長は、四十三件目を引き受けました。']),
  P('co_fan', 'north', ['范科長', 'Section Chief Fan', '范課長'], ['苗栗縣衛生局疾病管制科長', 'Section chief, Miaoli health bureau', '苗栗県衛生局の課長'],
    ['永遠壓低聲音，怕吵醒孩子；先講難處再講辦法', 'Always speaks softly so as not to wake the children; gives the difficulty first, then the way round it', '子どもを起こさないよう、いつも小声。まず困難を、次に方法を話す'],
    ['范科長的孩子長大了，填志願時寫了公共衛生。范科長說：「你再想想。」', 'Fan\'s elder child applied to study public health. "Think it over," said Fan.', '范課長の上の子は、公衆衛生学科を志望しました。范課長は「もう一度考えなさい」と言いました。'],
    ['范科長還是壓低聲音說話，現在是因為沒有什麼想說的。', 'Fan still speaks softly. These days it is for want of anything to say.', '范課長は今も小声です。もう、話したいことがあまりないからです。'],
    ['范科長說：「等我一下。」', '"One moment," says Fan.', '范課長が言います。「少し待って」。']),
  P('co_chi', 'central', ['小紀', 'Hsiao-Chi', '小紀さん'], ['台中市衛生局約聘流行病學人員', 'Contract epidemiologist, Taichung health bureau', '台中市衛生局の契約疫学職員'],
    ['開口先說「不好意思」，後面那句話通常是對的', 'Begins with "Excuse me." The next sentence is usually right', '「すみません」から始まる。その次の言葉は、たいてい正しい'],
    ['小紀轉為正職，教全國二十二縣市怎麼看週末的假高峰。', 'Hsiao-Chi has a permanent post, and teaches all twenty-two local governments to spot a false weekend peak.', '小紀さんは正職員になり、二十二の県市に、週末の偽のピークの見分け方を教えています。'],
    ['小紀去了一家保險公司。他們的模型，非常準。', 'Hsiao-Chi went to an insurance company. Its models are extremely accurate.', '小紀さんは保険会社に移りました。その会社のモデルは、とても正確です。'],
    ['小紀又寄來一封信。主旨是：「可能是我想太多。」', 'Another message from Hsiao-Chi. Subject: "Probably just me."', '小紀さんからまた一通。件名は「考えすぎかもしれません」。']),
  P('co_hou', 'south', ['侯局長', 'Director Hou', '侯局長'], ['雲嘉地區某縣衛生局長', 'Director of a county health bureau in the south', '南部のある県の衛生局長'],
    ['重要的話，喝完第二杯茶才說', 'Says what matters only after the second cup of tea', '大事な話は、二杯目のお茶の後'],
    ['侯局長歷經三位縣長，三位都抱怨過他一樣難搞。', 'Hou has served under three magistrates. All three complained, and in equal measure.', '侯局長は三人の県長に仕えました。三人とも、同じくらい「扱いにくい」とこぼしました。'],
    ['侯局長提早退休。茶具留在辦公室，沒有人會泡。', 'Hou retired early. The tea set is still in the office. No one there knows how to use it.', '侯局長は早期退職しました。茶器は局長室に残っています。いれられる人は、いません。'],
    ['水快要滾了。', 'The kettle is nearly boiling.', 'もうすぐ、お湯が沸きます。']),
  P('co_yen', 'kaoping', ['顏科長', 'Section Chief Yen', '顔課長'], ['澎湖縣衛生局科長', 'Section chief, Penghu health bureau', '澎湖県衛生局の課長'],
    ['字數很省，習慣把一件事講成一行', 'Sparing with words; puts everything in one line', '言葉を節約し、何でも一行で言う'],
    ['顏科長寄來一張照片：新的加護病房，一張床。下面一行字：「不用等飛機了。」', 'Yen sends a photograph: a new intensive care room with one bed. One line beneath: "No need to wait for the plane."', '顔課長から写真が届きました。新しい集中治療室に、ベッドが一床。下に一行、「もう飛行機を待たなくていい」。'],
    ['顏科長的倉庫裡，還有七十萬片口罩。', 'There are still seven hundred thousand masks in Yen\'s warehouse.', '顔課長の倉庫には、今もマスクが七十万枚あります。'],
    ['顏科長正在刪字。', 'Yen is crossing out words.', '顔課長は、文字を削っています。']),
  P('co_pan', 'east', ['潘科長', 'Section Chief Pan', '潘課長'], ['台東縣衛生局疾病管制科長', 'Section chief, Taitung health bureau', '台東県衛生局の課長'],
    ['車上永遠有吃的；遇到規定，先找它沒說不可以的地方', 'Always has food in the car; reads a rule first for what it does not forbid', '車にはいつも食べ物。規則はまず「だめとは書いていない所」を探す'],
    ['潘科長和江主任一起退休，在縣界的橋頭開了一間麵店。', 'Pan and Director Chiang retired together and opened a noodle shop at the end of the county-line bridge.', '潘課長と江主任は一緒に退職し、県境の橋のたもとに麺の店を開きました。'],
    ['潘科長和江主任，還是會通電話，談天氣。', 'Pan and Director Chiang still ring each other, and talk about the weather.', '潘課長と江主任は、今も電話をします。天気の話を。'],
    ['潘科長的車，已經開到半路了。', 'Pan\'s car is already halfway here.', '潘課長の車は、もう途中まで来ています。']),
];

/** One closing line per local counterpart, chosen by the final relationship of the region. */
export function counterpartEpilogues(flags = {}, region = null) {
  return COUNTERPART_CAST.filter((c) => !region || c.region === region).map((c) => {
    const v = relationOf(flags, c.region), outcome = v >= 2 ? 'good' : v <= -2 ? 'bad' : 'open';
    return { id: c.id, region: c.region, outcome, tier: relationTier(flags, c.region).id, name: c.name, text: c.epilogue[outcome] };
  });
}
