// Taiwan county/city profiles (22 nodes). Baseline: end of 2023 / "a normal year".
// pop: rounded from Ministry of the Interior household registration (national total ~23.42 M).
// beds/docs/65+: rounded approximations of MOHW and MOI statistics, scaled so that national averages come out right.
// icu, aiir (negative-pressure isolation beds), trust, wash, vaxInfra, tourism, gdpPc, migrant workers, night markets
// and temples are game-calibrated estimates (no official county GDP series exists). See docs/TAIWAN_BIBLE.md §7.
// This is a simulation data set, NOT a citable source.

export const COUNTY_COLUMNS = [
  'pop', 'area', 'lat', 'lon', 'beds', 'icu', 'docs', 'medAge', 'urban', 'elderly', 'gdpPc', 'trust', 'wash', 'vaxInfra',
  'tourism', 'climate', 'region', 'townships', 'indigTownships', 'migrants', 'respHosp', 'isoHosp', 'aiir', 'medCentres',
  'nightMarkets', 'temples',
];

const T = 'temperate', H = 'tropical';

export const COUNTY_ROWS = {
  //      pop      area    lat     lon      beds icu docs  age   urb   65+    gdpPc  trst  wash  vax   tour clim region  twn ind migr   rH iH aiir mc nm  tmpl
  TPE: [2512000, 271.8, 25.038, 121.545, 10.5, 42, 4.6, 45.8, 1.00, 0.220, 52000, 0.72, 0.995, 0.97, 0.90, T, 'taipei', 12, 0, 42000, 1, 17, 200, 7, 12, 280],
  NWT: [4041000, 2052.6, 25.012, 121.465, 4.3, 20, 1.3, 44.0, 0.96, 0.179, 33000, 0.69, 0.985, 0.97, 0.62, T, 'taipei', 29, 1, 108000, 0, 13, 125, 1, 18, 970],
  KEE: [362000, 132.8, 25.130, 121.740, 7.9, 28, 1.9, 46.2, 0.99, 0.209, 29000, 0.68, 0.985, 0.97, 0.48, T, 'taipei', 7, 0, 5000, 0, 3, 20, 0, 2, 240],
  ILA: [450000, 2143.6, 24.752, 121.754, 8.4, 28, 1.7, 45.0, 0.66, 0.193, 28000, 0.71, 0.965, 0.98, 0.60, T, 'taipei', 12, 2, 13000, 0, 4, 22, 0, 3, 700],
  KIN: [143500, 151.7, 24.432, 118.317, 2.6, 9, 0.9, 42.5, 0.45, 0.159, 26000, 0.72, 0.960, 0.96, 0.42, T, 'taipei', 6, 0, 700, 1, 1, 6, 0, 1, 130],
  LIE: [14000, 28.8, 26.158, 119.950, 3.4, 7, 1.2, 40.0, 0.30, 0.134, 26000, 0.74, 0.955, 0.97, 0.30, T, 'taipei', 4, 0, 200, 1, 1, 2, 0, 0, 60],
  TAO: [2317000, 1221.0, 24.985, 121.300, 6.5, 27, 1.9, 40.9, 0.92, 0.145, 36000, 0.69, 0.975, 0.97, 0.45, T, 'north', 13, 1, 131000, 1, 11, 110, 1, 9, 340],
  HSQ: [590000, 1427.5, 24.835, 121.010, 3.6, 14, 1.1, 39.8, 0.76, 0.137, 43000, 0.71, 0.970, 0.98, 0.40, T, 'north', 13, 3, 38000, 0, 3, 18, 0, 2, 180],
  HSZ: [456000, 104.2, 24.804, 120.970, 7.0, 25, 2.2, 39.9, 0.99, 0.142, 50000, 0.72, 0.985, 0.98, 0.35, T, 'north', 3, 0, 14000, 0, 3, 22, 0, 3, 170],
  MIA: [534500, 1820.3, 24.570, 120.820, 6.4, 20, 1.1, 44.6, 0.58, 0.186, 30000, 0.70, 0.950, 0.98, 0.40, T, 'north', 18, 3, 26000, 0, 4, 20, 0, 3, 330],
  TXG: [2845500, 2214.9, 24.160, 120.665, 7.9, 34, 2.7, 41.6, 0.93, 0.158, 33000, 0.69, 0.980, 0.97, 0.60, T, 'central', 29, 1, 113000, 1, 14, 130, 3, 11, 1000],
  CHA: [1238000, 1074.4, 24.075, 120.545, 6.9, 29, 1.9, 43.3, 0.72, 0.184, 27000, 0.68, 0.930, 0.98, 0.38, T, 'central', 26, 0, 61700, 0, 7, 50, 1, 5, 850],
  NAN: [477000, 4106.4, 23.910, 120.685, 6.7, 21, 1.4, 46.4, 0.48, 0.209, 24000, 0.68, 0.940, 0.98, 0.66, T, 'central', 13, 3, 10000, 0, 4, 20, 0, 3, 500],
  YUN: [661500, 1290.8, 23.709, 120.435, 5.9, 24, 1.4, 45.3, 0.42, 0.207, 25000, 0.67, 0.930, 0.98, 0.30, T, 'south', 20, 0, 21000, 0, 4, 26, 0, 4, 720],
  CYQ: [484500, 1903.6, 23.455, 120.290, 7.6, 30, 1.6, 47.5, 0.35, 0.222, 24000, 0.68, 0.935, 0.98, 0.58, T, 'south', 18, 1, 12000, 0, 3, 24, 0, 2, 630],
  CYI: [263000, 60.0, 23.480, 120.449, 14.5, 48, 4.6, 43.2, 0.99, 0.184, 28000, 0.69, 0.980, 0.98, 0.45, T, 'south', 2, 0, 3400, 0, 3, 26, 0, 2, 150],
  TNN: [1860000, 2191.7, 22.997, 120.205, 7.3, 33, 2.3, 43.7, 0.82, 0.186, 28000, 0.68, 0.970, 0.98, 0.58, H, 'south', 37, 0, 69000, 1, 10, 88, 2, 8, 1610],
  KHH: [2738000, 2951.9, 22.630, 120.310, 8.1, 36, 2.7, 44.5, 0.90, 0.192, 30000, 0.68, 0.970, 0.97, 0.64, H, 'kaoping', 38, 3, 68000, 1, 14, 132, 4, 12, 1480],
  PIF: [794000, 2775.6, 22.670, 120.488, 7.4, 27, 1.5, 46.0, 0.50, 0.203, 23000, 0.67, 0.880, 0.98, 0.68, H, 'kaoping', 33, 9, 16000, 0, 6, 34, 0, 3, 1100],
  PEN: [107600, 126.9, 23.566, 119.580, 5.3, 16, 1.3, 45.0, 0.55, 0.190, 24000, 0.71, 0.955, 0.97, 0.62, H, 'kaoping', 6, 0, 2800, 1, 1, 7, 0, 1, 190],
  HUA: [317500, 4628.6, 23.980, 121.605, 13.9, 42, 2.9, 45.1, 0.62, 0.194, 26000, 0.67, 0.920, 0.96, 0.78, T, 'east', 13, 13, 6500, 1, 4, 34, 1, 2, 190],
  TTT: [211200, 3515.3, 22.755, 121.145, 7.4, 23, 1.5, 45.6, 0.52, 0.192, 23000, 0.67, 0.910, 0.96, 0.72, H, 'east', 16, 15, 2500, 0, 3, 16, 0, 2, 250],
};

// code = MOI COUNTYCODE (assets/geo/taiwan.json id). airPax = airport passengers/yr, millions (2019-like).
// hsr: high-speed rail station; tra: conventional main line; park: science / major industrial cluster; aegypti: established Aedes aegypti.
const M = (code, zh, en, ja, x = {}) => ({
  code, name: { zh, en, ja }, airPax: 0, hsr: false, tra: true, park: 'none', offshore: false, aegypti: false, ...x,
});
export const COUNTY_META = {
  TPE: M('63000', '台北市', 'Taipei City', '台北市', { airPax: 6.3, hsr: true, park: 'industrial' }),
  NWT: M('65000', '新北市', 'New Taipei City', '新北市', { hsr: true, park: 'industrial' }),
  KEE: M('10017', '基隆市', 'Keelung City', '基隆市'),
  ILA: M('10002', '宜蘭縣', 'Yilan County', '宜蘭県', { park: 'science' }),
  KIN: M('09020', '金門縣', 'Kinmen County', '金門県', { airPax: 2.5, tra: false, offshore: true }),
  LIE: M('09007', '連江縣', 'Lienchiang County', '連江県', { airPax: 0.4, tra: false, offshore: true }),
  TAO: M('68000', '桃園市', 'Taoyuan City', '桃園市', { airPax: 48.7, hsr: true, park: 'industrial' }),
  HSQ: M('10004', '新竹縣', 'Hsinchu County', '新竹県', { hsr: true, park: 'science' }),
  HSZ: M('10018', '新竹市', 'Hsinchu City', '新竹市', { park: 'science' }),
  MIA: M('10005', '苗栗縣', 'Miaoli County', '苗栗県', { hsr: true, park: 'science' }),
  TXG: M('66000', '台中市', 'Taichung City', '台中市', { airPax: 2.8, hsr: true, park: 'science' }),
  CHA: M('10007', '彰化縣', 'Changhua County', '彰化県', { hsr: true, park: 'industrial' }),
  NAN: M('10008', '南投縣', 'Nantou County', '南投県'),
  YUN: M('10009', '雲林縣', 'Yunlin County', '雲林県', { hsr: true, park: 'industrial' }),
  CYQ: M('10010', '嘉義縣', 'Chiayi County', '嘉義県', { airPax: 0.1, hsr: true, park: 'science' }),
  CYI: M('10020', '嘉義市', 'Chiayi City', '嘉義市'),
  TNN: M('67000', '台南市', 'Tainan City', '台南市', { airPax: 0.4, hsr: true, park: 'science', aegypti: true }),
  KHH: M('64000', '高雄市', 'Kaohsiung City', '高雄市', { airPax: 7.5, hsr: true, park: 'science', aegypti: true }),
  PIF: M('10013', '屏東縣', 'Pingtung County', '屏東県', { park: 'science', aegypti: true }),
  PEN: M('10016', '澎湖縣', 'Penghu County', '澎湖県', { airPax: 2.4, tra: false, offshore: true, aegypti: true }),
  HUA: M('10015', '花蓮縣', 'Hualien County', '花蓮県', { airPax: 0.4 }),
  TTT: M('10014', '台東縣', 'Taitung County', '台東県', { airPax: 0.4, aegypti: true }),
};

// Six regions = Communicable Disease Control Medical Network = Taiwan CDC Regional Control Centres.
export const TW_REGIONS = {
  taipei: { name: { zh: '台北區', en: 'Taipei Region', ja: '台北区' }, centre: { zh: '台北區管制中心', en: 'Taipei Regional Center', ja: '台北区管制センター' }, seat: 'TPE' },
  north: { name: { zh: '北區', en: 'Northern Region', ja: '北区' }, centre: { zh: '北區管制中心', en: 'Northern Regional Center', ja: '北区管制センター' }, seat: 'TAO' },
  central: { name: { zh: '中區', en: 'Central Region', ja: '中区' }, centre: { zh: '中區管制中心', en: 'Central Regional Center', ja: '中区管制センター' }, seat: 'TXG' },
  south: { name: { zh: '南區', en: 'Southern Region', ja: '南区' }, centre: { zh: '南區管制中心', en: 'Southern Regional Center', ja: '南区管制センター' }, seat: 'TNN' },
  kaoping: { name: { zh: '高屏區', en: 'Kaohsiung–Pingtung Region', ja: '高屏区' }, centre: { zh: '高屏區管制中心', en: 'Kaohsiung–Pingtung Regional Center', ja: '高屏区管制センター' }, seat: 'KHH' },
  east: { name: { zh: '東區', en: 'Eastern Region', ja: '東区' }, centre: { zh: '東區管制中心', en: 'Eastern Regional Center', ja: '東区管制センター' }, seat: 'HUA' },
};
