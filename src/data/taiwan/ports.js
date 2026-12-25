// Points of entry and notable venues. arrivals = approximate annual inbound international/cross-strait persons,
// millions, 2019-like baseline (air figures anchored on Taoyuan's 48.7 M total passengers in 2019; the rest estimated).
const P = (id, county, kind, zh, en, ja, lat, lon, arrivals, note = '') => ({ id, county: `TW-${county}`, kind, name: { zh, en, ja }, lat, lon, arrivals, ...(note ? { note } : {}) });

export const PORTS = [
  P('TPE', 'TAO', 'airport', '桃園國際機場', 'Taoyuan International Airport', '桃園国際空港', 25.077, 121.233, 21.5),
  P('KHH', 'KHH', 'airport', '高雄國際機場', 'Kaohsiung International Airport', '高雄国際空港', 22.577, 120.350, 2.6),
  P('TSA', 'TPE', 'airport', '台北松山機場', 'Taipei Songshan Airport', '台北松山空港', 25.069, 121.552, 1.6),
  P('RMQ', 'TXG', 'airport', '台中國際機場', 'Taichung International Airport', '台中国際空港', 24.265, 120.621, 0.9),
  P('KEL', 'KEE', 'seaport', '基隆港', 'Port of Keelung', '基隆港', 25.133, 121.744, 0.45, 'main cruise home port'),
  P('KHP', 'KHH', 'seaport', '高雄港', 'Port of Kaohsiung', '高雄港', 22.614, 120.283, 0.07, 'largest container port'),
  P('TXP', 'TXG', 'seaport', '台中港', 'Port of Taichung', '台中港', 24.270, 120.520, 0.04),
  P('TPP', 'NWT', 'seaport', '台北港', 'Port of Taipei', '台北港', 25.155, 121.375, 0.01),
  P('HUP', 'HUA', 'seaport', '花蓮港', 'Port of Hualien', '花蓮港', 23.977, 121.625, 0.02),
  P('SKP', 'KIN', 'minilink', '金門水頭商港（小三通）', 'Shuitou Port, Kinmen (Mini Three Links)', '金門・水頭港（小三通）', 24.415, 118.287, 0.93),
  P('FAP', 'LIE', 'minilink', '馬祖福澳港（小三通）', "Fu'ao Port, Matsu (Mini Three Links)", '馬祖・福澳港（小三通）', 26.160, 119.943, 0.04),
  P('QZF', 'PIF', 'fishing', '東港漁港', 'Donggang Fishing Port', '東港漁港', 22.465, 120.443, 0.02, 'distant-water fishing crews'),
  P('NFA', 'ILA', 'fishing', '南方澳漁港', "Nanfang'ao Fishing Port", '南方澳漁港', 24.584, 121.867, 0.008, 'migrant fishing crews'),
];

const V = (id, county, kind, zh, en, ja, lat, lon) => ({ id, county: `TW-${county}`, kind, name: { zh, en, ja }, lat, lon });
/** kind: nightmarket | temple | transport | venue | market | attraction | institution */
export const VENUES = [
  V('taipei_main', 'TPE', 'transport', '台北車站', 'Taipei Main Station', '台北駅', 25.048, 121.517),
  V('cecc', 'TPE', 'institution', '中央流行疫情指揮中心', 'Central Epidemic Command Center', '中央流行疫情指揮センター', 25.043, 121.523),
  V('kunyang', 'TPE', 'institution', '昆陽實驗室', 'Kunyang Laboratory', '昆陽実験室', 25.050, 121.593),
  V('xinyi', 'TPE', 'venue', '信義計畫區', 'Xinyi District Plaza', '信義計画区', 25.036, 121.565),
  V('wanhua', 'TPE', 'nightmarket', '華西街夜市', 'Huaxi Street Night Market', '華西街夜市', 25.039, 121.498),
  V('shilin', 'TPE', 'nightmarket', '士林夜市', 'Shilin Night Market', '士林夜市', 25.088, 121.524),
  V('ximending', 'TPE', 'attraction', '西門町', 'Ximending', '西門町', 25.042, 121.508),
  V('binjiang', 'TPE', 'market', '北農第二果菜市場', 'Taipei Second Produce Market', '台北第二青果市場', 25.066, 121.537),
  V('jiufen', 'NWT', 'attraction', '九份老街', 'Jiufen Old Street', '九份', 25.110, 121.845),
  V('miaokou', 'KEE', 'nightmarket', '基隆廟口夜市', 'Keelung Miaokou Night Market', '基隆廟口夜市', 25.128, 121.744),
  V('taoyuan_t', 'TAO', 'transport', '桃園機場檢疫站', 'Taoyuan Airport Quarantine Station', '桃園空港検疫所', 25.080, 121.232),
  V('hsp', 'HSZ', 'institution', '新竹科學園區', 'Hsinchu Science Park', '新竹サイエンスパーク', 24.780, 121.000),
  V('gongtian', 'MIA', 'temple', '白沙屯拱天宮', 'Baishatun Gongtian Temple', '白沙屯拱天宮', 24.565, 120.708),
  V('dajia', 'TXG', 'temple', '大甲鎮瀾宮', 'Dajia Jenn Lann Temple', '大甲鎮瀾宮', 24.345, 120.624),
  V('fengjia', 'TXG', 'nightmarket', '逢甲夜市', 'Fengjia Night Market', '逢甲夜市', 24.176, 120.646),
  V('sunmoon', 'NAN', 'attraction', '日月潭', 'Sun Moon Lake', '日月潭', 23.865, 120.915),
  V('beigang', 'YUN', 'temple', '北港朝天宮', 'Beigang Chaotian Temple', '北港朝天宮', 23.568, 120.304),
  V('fengtian', 'CYQ', 'temple', '新港奉天宮', 'Xingang Fengtian Temple', '新港奉天宮', 23.557, 120.347),
  V('alishan', 'CYQ', 'attraction', '阿里山', 'Alishan', '阿里山', 23.511, 120.803),
  V('garden', 'TNN', 'nightmarket', '花園夜市', 'Tainan Garden Night Market', '花園夜市', 23.011, 120.200),
  V('yanshui', 'TNN', 'temple', '鹽水武廟（蜂炮）', 'Yanshui Martial Temple (Beehive Fireworks)', '塩水武廟（ロケット花火祭）', 23.320, 120.266),
  V('zuoying', 'KHH', 'transport', '左營站', 'Zuoying Station', '左営駅', 22.687, 120.307),
  V('ruifeng', 'KHH', 'nightmarket', '瑞豐夜市', 'Ruifeng Night Market', '瑞豊夜市', 22.666, 120.300),
  V('donglong', 'PIF', 'temple', '東港東隆宮（王船祭）', 'Donglong Temple (King Boat Ceremony)', '東港東隆宮（王船祭）', 22.466, 120.451),
  V('kenting', 'PIF', 'attraction', '墾丁大街', 'Kenting Street', '墾丁大街', 21.946, 120.798),
  V('dongdamen', 'HUA', 'nightmarket', '東大門夜市', 'Dongdamen Night Market', '東大門夜市', 23.971, 121.612),
  V('balloon', 'TTT', 'attraction', '鹿野高台', 'Luye Highland', '鹿野高台', 22.917, 121.124),
];
