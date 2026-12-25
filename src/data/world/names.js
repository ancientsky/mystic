// Display-name overrides applied on top of the Natural Earth names. zh = Taiwan usage; en / ja = short common names.
// Only names that differ from the geodata are listed.
export const NAME_OVERRIDES = {
  zh: {
    CHN: '中國', TWN: '台灣', KOR: '南韓', PRK: '北韓', MNG: '蒙古', IDN: '印尼', AUS: '澳洲', NZL: '紐西蘭',
    HRV: '克羅埃西亞', RWA: '盧安達', BFA: '布吉納法索', MLI: '馬利', CZE: '捷克', ARE: '阿聯', BIH: '波赫',
    PSX: '巴勒斯坦', CYN: '北賽普勒斯', ATF: '法屬南部領地',
    // Already in Taiwan usage in the current geodata; pinned so a regenerated file cannot regress them.
    ITA: '義大利', SAU: '沙烏地阿拉伯', CIV: '象牙海岸', GEO: '喬治亞', LSO: '賴索托', KEN: '肯亞', NGA: '奈及利亞',
    TZA: '坦尚尼亞', LAO: '寮國', COD: '剛果民主共和國', COG: '剛果共和國', TTO: '千里達及托巴哥', QAT: '卡達',
    YEM: '葉門', ETH: '衣索比亞', MOZ: '莫三比克', ZMB: '尚比亞', ZWE: '辛巴威', BWA: '波札那', SWZ: '史瓦帝尼',
    MWI: '馬拉威', SOM: '索馬利亞', SOL: '索馬利蘭', DJI: '吉布地', BDI: '蒲隆地', GAB: '加彭', TCD: '查德',
    NER: '尼日', BEN: '貝南', LBR: '賴比瑞亞', SLE: '獅子山', GMB: '甘比亞', MRT: '茅利塔尼亞', GHA: '迦納',
    CYP: '賽普勒斯', SVN: '斯洛維尼亞', MNE: '蒙特內哥羅', MDA: '摩爾多瓦', AZE: '亞塞拜然', TUN: '突尼西亞',
    GTM: '瓜地馬拉', HND: '宏都拉斯', CRI: '哥斯大黎加', BLZ: '貝里斯', ECU: '厄瓜多', DOM: '多明尼加',
    GUY: '蓋亞那', SUR: '蘇利南', VUT: '萬那杜', SLB: '索羅門群島', PNG: '巴布亞紐幾內亞', BRN: '汶萊',
  },
  en: {
    CHN: 'China', USA: 'United States', COD: 'DR Congo', COG: 'Congo Republic', CZE: 'Czechia', GMB: 'Gambia',
    BHS: 'Bahamas', TLS: 'Timor-Leste', CYN: 'Northern Cyprus', ATF: 'French Southern Territories',
    BIH: 'Bosnia & Herzegovina', TTO: 'Trinidad & Tobago', CAF: 'Central African Rep.',
  },
  ja: {
    CHN: '中国', USA: 'アメリカ', KOR: '韓国', PRK: '北朝鮮', TWN: '台湾', THA: 'タイ', ZAF: '南アフリカ', MLI: 'マリ',
    MNG: 'モンゴル', KOS: 'コソボ', CYN: '北キプロス', CAF: '中央アフリカ', ARE: 'アラブ首長国連邦',
    ATF: '仏領南方・南極地域',
  },
};
