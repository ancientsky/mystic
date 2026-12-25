// The numeric record of each campaign, with its counting basis in the three game languages.
//
// record    benchmarks for "history vs you". `deaths` is the central value, `low`/`high` the published range; null means
//           that no usable figure exists. `basis` says WHO was counted, WHEN and BY WHOM: figures counted on different
//           bases must never be compared without it. Sources and confidence are in factcheck.js.
// band      how a simulated replay of the measures actually taken (policy.js) is to be compared with the record:
//             widen     tolerance factor applied to both ends of the published range. It is a DESIGN choice reflecting
//                       how much a chance-driven epidemic of that size varies between runs. It is not evidence.
//             untilDay  campaign day on which the counting period of the record ends
//             deaths    'actual' (modelled or excess deaths) | 'reported' (deaths of notified cases): engine total to use
//             cases     'reported' | 'infections' | null: which engine total the case figure corresponds to
import { T } from './campaigns/_dsl.js';

export const BASIS = {
  'camp.flu1918': {
    record: { deaths: 50e6, low: 17e6, high: 100e6, cases: 500e6, days: 480 },
    band: { widen: 1, casesWiden: 1.5, untilDay: 480, cases: 'infections' },
    basis: T(
      '回溯推估的全球死亡數，並非當時的通報數。常引用的數字為 5,000 萬，上限約 1 億；2018 年一項依人口死亡資料重新估算的研究為 1,740 萬。病例數為推估感染者（約世界人口三分之一）。',
      'Retrospective estimates of deaths worldwide, not contemporary reports. The usual figure is 50 million, with an upper bound near 100 million; a 2018 reassessment from mortality data gives 17.4 million. Cases are estimated infections, about a third of the world\'s population.',
      '世界の死亡数の遡及的推計であり、当時の届出数ではありません。通常引用されるのは5,000万人、上限は約1億人で、死亡データに基づく2018年の再評価は1,740万人です。患者数は推定感染者数（世界人口の約3分の1）です。'),
  },
  'camp.flu1957': {
    record: { deaths: 1.1e6, low: 0.7e6, high: 4e6, cases: null, days: 500 },
    band: { widen: 1, untilDay: 500, cases: null },
    basis: T(
      '超額死亡推估。2015 年的多國研究估計 1957 至 1959 年間為 110 萬（70 萬至 150 萬）；較早的世界衛生組織範圍為 100 萬至 400 萬。沒有可靠的全球病例數。',
      'Estimated excess deaths. A 2015 multinational study gives 1.1 million (0.7 to 1.5 million) over 1957-1959; an older WHO range is 1 to 4 million. There is no reliable worldwide case count.',
      '超過死亡の推計です。2015年の多国間研究は1957〜1959年で110万人（70万〜150万人）、より古いWHOの幅は100万〜400万人です。信頼できる世界の患者数はありません。'),
  },
  'camp.flu1968': {
    record: { deaths: 1e6, low: 1e6, high: 4e6, cases: null, days: 650 },
    band: { widen: 1.5, untilDay: 650, cases: null },
    basis: T(
      '全球超額死亡推估。世界衛生組織的文件有「約 100 萬」與「100 萬至 400 萬」兩種說法，兩者都承認估計並不穩固。沒有可靠的全球病例數。',
      'Estimated excess deaths worldwide. WHO documents give both "about 1 million" and "1 to 4 million", and concede that the estimates are not well established. There is no reliable worldwide case count.',
      '世界の超過死亡の推計です。WHOの文書には「約100万人」と「100万〜400万人」の両方があり、いずれも推計が確かでないことを認めています。信頼できる世界の患者数はありません。'),
  },
  'camp.smallpox1967': {
    record: { deaths: null, low: null, high: null, cases: null, days: 3951 },
    band: { widen: 1, untilDay: 3951, cases: null },
    basis: T(
      '計畫期間沒有可用的全球累計數，因此以「最後一例自然感染出現的日子」作為對照。1967 年單年，44 國通報 131,789 例；實際估計為 1,000 萬至 1,500 萬例、約 200 萬人死亡。',
      'No usable cumulative total exists for the whole programme, so the comparison is with the day of the last natural case. For the single year 1967, 44 countries reported 131,789 cases; the true figure is estimated at 10 to 15 million, with about 2 million deaths.',
      '計画全期間の累計として使える数字はないため、最後の自然感染例が出た日と比較します。1967年の1年間では44か国が131,789例を報告し、実際は1,000万〜1,500万例、死亡約200万人と推定されます。'),
  },
  'camp.sars2003': {
    record: { deaths: 774, low: 774, high: 812, cases: 8096, casesLow: 8096, casesHigh: 8439, days: 231 },
    band: { widen: 2, untilDay: 257, cases: 'reported' },
    basis: T(
      '向世界衛生組織通報的可能病例。較低值為事後修訂的統計（8,096 例、774 死，發病日至 2003 年 7 月 31 日）；較高值為 2003 年 7 月當時公布的數字（8,439 例、812 死）。',
      'Probable cases reported to WHO. The lower values are the revised summary (8,096 cases and 774 deaths, onset up to 31 July 2003); the higher values were published in July 2003 (8,439 and 812).',
      'WHOに報告された可能性例です。低い値は改訂後の集計（発病日2003年7月31日まで、8,096例・死亡774例）、高い値は2003年7月当時の公表値（8,439例・812例）です。'),
  },
  'camp.h1n12009': {
    record: { deaths: 284000, low: 123000, high: 575400, cases: null, days: 513 },
    band: { widen: 1, untilDay: 513, cases: null },
    basis: T(
      '模型推估，遠高於實驗室確認的約 1.85 萬人。下限為 2009 年後九個月的呼吸道死亡（12.3 萬至 20.3 萬）；中央值與上限為大流行第一年的呼吸道與心血管死亡（28.4 萬；15.17 萬至 57.54 萬）。',
      'Modelled estimates, far above the roughly 18,500 laboratory-confirmed deaths. The lower bound counts respiratory deaths in the last nine months of 2009 (123,000 to 203,000); the central value and upper bound count respiratory and cardiovascular deaths in the first year (284,000; 151,700 to 575,400).',
      'モデルによる推計で、検査で確定した約1万8,500例をはるかに上回ります。下限は2009年の最後の9か月の呼吸器死亡（12.3万〜20.3万）、中央値と上限は最初の1年の呼吸器・心血管死亡（28.4万、15.17万〜57.54万）です。'),
  },
  'camp.ebola2014': {
    record: { deaths: 11310, low: 11310, high: 11325, cases: 28616, casesLow: 28616, casesHigh: 28652, days: 824 },
    band: { widen: 2, untilDay: 824, cases: 'reported' },
    basis: T(
      '疑似、極可能與確定病例合計。較低值為幾內亞、賴比瑞亞與獅子山三國（28,616 例、11,310 死）；較高值納入其他國家的病例（28,652 例、11,325 死）。通報不完整，實際數字更高。',
      'Suspected, probable and confirmed cases together. The lower values cover Guinea, Liberia and Sierra Leone (28,616 cases, 11,310 deaths); the higher add cases in other countries (28,652 and 11,325). Reporting was incomplete and the true totals are higher.',
      '疑い例・可能性例・確定例の合計です。低い値はギニア、リベリア、シエラレオネの三か国（28,616例・死亡11,310例）、高い値は他国の症例を含みます（28,652例・11,325例）。報告は不完全で、実際の数はさらに多くなります。'),
  },
  'camp.merskorea2015': {
    record: { deaths: 38, low: 36, high: 39, cases: 186, days: 60 },
    band: { widen: 2, untilDay: 250, cases: 'reported' },
    basis: T(
      '實驗室確定病例 186 例，含 1 例輸出至中國。死亡數依統計時點而異：2015 年的更新資料為 36 人，世界衛生組織的總結為 38 人，部分韓國資料為 39 人。',
      'Laboratory-confirmed cases: 186, including one exported to China. Deaths depend on the date of the count: 36 in updates during 2015, 38 in the WHO summary, 39 in some Korean accounts.',
      '検査で確定した186例で、中国へ輸出された1例を含みます。死亡数は集計時点により異なり、2015年中の更新情報では36例、WHOの総括では38例、一部の韓国資料では39例です。'),
  },
  'camp.covid2019': {
    record: { deaths: 14.9e6, low: 13.3e6, high: 16.6e6, cases: null, days: 1243 },
    band: { widen: 1.5, untilDay: 754, cases: null },
    basis: T(
      '世界衛生組織對 2020 年 1 月 1 日至 2021 年 12 月 31 日超額死亡的估計（1,490 萬，範圍 1,330 萬至 1,660 萬），含間接死亡，不包括 2022 年以後。天數則計至 2023 年 5 月 5 日緊急事件結束。',
      'WHO\'s estimate of excess deaths between 1 January 2020 and 31 December 2021 (14.9 million, range 13.3 to 16.6 million). It includes indirect deaths and nothing after 2021. The number of days, by contrast, runs to the end of the emergency on 5 May 2023.',
      '2020年1月1日から2021年12月31日までの超過死亡に関するWHOの推計（1,490万人、幅1,330万〜1,660万人）です。間接死亡を含み、2022年以降は含みません。日数は緊急事態が終了した2023年5月5日までです。'),
  },
  'camp.tw.sars2003': {
    record: { deaths: 73, low: 37, high: 181, cases: 346, casesLow: 346, casesHigh: 668, days: 113 },
    band: { widen: 1.5, untilDay: 113, cases: 'reported' },
    basis: T(
      '採 PCR 或血清學複核後的 346 例、73 死，其中 37 例直接死於 SARS（較低值）。較高值為複核前登錄的 668 例可能病例與 181 名死亡，其中許多人後來被排除。',
      'The central figures are those after review by PCR or serology: 346 cases and 73 deaths, 37 of them directly due to SARS (the lower value). The higher values, 668 probable cases and 181 deaths, were recorded before that review, which excluded many of them.',
      '中心となる数字は、PCRまたは血清検査による再検討後の346例・死亡73例で、うち37例がSARSによる直接の死亡です（低い値）。高い値は再検討前に記録された可能性例668例・死亡181例で、その多くは後に除外されました。'),
  },
  'camp.tw.ev71.1998': {
    record: { deaths: 78, low: 78, high: 78, cases: null, days: 290 },
    band: { widen: 2, untilDay: 290, cases: null },
    basis: T(
      '1998 年通報的重症 405 例中的死亡數。定點醫師另通報手足口病或疱疹性咽峽炎 129,106 例，那是門診監測數，不是感染人數。',
      'Deaths among the 405 severe cases reported in 1998. Sentinel physicians also reported 129,106 cases of hand-foot-and-mouth disease or herpangina; that is a surveillance count, not the number of infections.',
      '1998年に報告された重症405例のうちの死亡数です。定点医師からは手足口病・ヘルパンギーナ129,106例も報告されましたが、これは外来の監視による数で、感染者数ではありません。'),
  },
  'camp.tw.h1n1.2009': {
    record: { deaths: 50, low: 44, high: 50, cases: null, days: 460 },
    band: { widen: 2, untilDay: 468, cases: null },
    basis: T(
      '實驗室確認病例的死亡數，差異來自統計期間：2009–10 流感季內 44 人；至 2010 年 8 月 31 日累計 50 人。未經檢驗的死亡不在其中。',
      'Deaths among laboratory-confirmed cases; the difference is one of period: 44 within the 2009-10 season, 50 up to 31 August 2010. Deaths that were never tested are not included.',
      '検査で確定した患者の死亡数で、差は集計期間によります。2009〜10年シーズン内で44例、2010年8月31日までの累計で50例です。検査を受けなかった死亡は含みません。'),
  },
  'camp.tw.dengue.2015': {
    record: { deaths: 218, low: 204, high: 218, cases: 43784, days: 225 },
    band: { widen: 1.5, untilDay: 225, cases: 'reported' },
    basis: T(
      '2015 年通報並確認的登革熱病例。死亡 204 例為截至 12 月中旬審查確認者，當時尚有個案待審；218 例為後續研究採用的數字。無症狀感染者不在其中。',
      'Dengue cases reported and confirmed in 2015. The 204 deaths had been confirmed by review up to mid-December, with others still pending; 218 is the figure used in a later study. Infections without symptoms are not included.',
      '2015年に報告・確定したデング熱患者です。死亡204例は12月中旬までに審査で確認された数で、審査中の例が残っていました。218例は後の研究が用いた数です。無症状の感染は含みません。'),
  },
  'camp.tw.covid.2021': {
    record: { deaths: 820, low: 820, high: 820, cases: 13795, days: 78 },
    band: { widen: 1.5, untilDay: 78, cases: 'reported' },
    basis: T(
      '一篇已發表研究對 2021 年 5 至 6 月這一波的統計（2023 年勘誤後數字不變），採確定病例與其死亡。其他截止日會得到不同的總數。',
      'One published study of the May to June 2021 wave (figures unchanged by its 2023 corrigendum), counting confirmed cases and the deaths among them. Other cut-off dates give other totals.',
      '2021年5〜6月の波に関する一つの既発表研究の集計で（2023年の訂正後も数字は同じ）、確定例とその死亡を数えています。締め日が異なれば総数も変わります。'),
  },
};

/** Records that are model-based estimates of all deaths; the others count deaths among notified cases. */
const MODELLED = new Set(['camp.flu1918', 'camp.flu1957', 'camp.flu1968', 'camp.h1n12009', 'camp.covid2019']);

/** Machine-readable target for a replay of policy.js. A band is null where the record has no usable figure. */
export function targetBandOf(id) {
  const { record: r, band: b, basis } = BASIS[id];
  const span = (lo, hi, k) => (lo == null || hi == null ? null : { low: Math.round(lo / k), high: Math.round(hi * k) });
  const cl = r.casesLow ?? r.cases, ch = r.casesHigh ?? r.cases;
  return {
    untilDay: b.untilDay, widen: b.widen,
    deaths: r.low == null ? null : { ...span(r.low, r.high, b.widen), count: MODELLED.has(id) ? 'actual' : 'reported' },
    cases: b.cases ? { ...span(cl, ch, b.casesWiden ?? b.widen), count: b.cases } : null,
    // Smallpox has no cumulative total: what must match is when transmission ends (within about 15 per cent).
    ...(id === 'camp.smallpox1967' ? { days: { low: 3350, high: 4550 } } : {}),
    basis,
  };
}
