// Operational regions: WHO-region-like but finer, chosen for epidemiological and logistic coherence.
export const REGIONS = {
  east_asia: { name: { zh: '東亞', en: 'East Asia', ja: '東アジア' }, ids: 'CHN JPN KOR PRK TWN MNG' },
  southeast_asia: {
    name: { zh: '東南亞', en: 'Southeast Asia', ja: '東南アジア' },
    ids: 'IDN PHL VNM THA MMR MYS KHM LAO TLS BRN',
  },
  south_asia: { name: { zh: '南亞', en: 'South Asia', ja: '南アジア' }, ids: 'IND PAK BGD AFG NPL LKA BTN' },
  central_asia: {
    name: { zh: '中亞與高加索', en: 'Central Asia & Caucasus', ja: '中央アジア・コーカサス' },
    ids: 'KAZ UZB TKM KGZ TJK AZE ARM GEO',
  },
  mena: {
    name: { zh: '中東與北非', en: 'Middle East & North Africa', ja: '中東・北アフリカ' },
    ids: 'TUR IRN IRQ SAU YEM SYR JOR ISR PSX LBN ARE OMN KWT QAT EGY DZA MAR TUN LBY SAH',
  },
  west_africa: {
    name: { zh: '西非', en: 'West Africa', ja: '西アフリカ' },
    ids: 'NGA GHA CIV NER BFA MLI SEN GIN BEN TGO SLE LBR MRT GMB GNB',
  },
  central_africa: {
    name: { zh: '中非', en: 'Central Africa', ja: '中部アフリカ' }, ids: 'COD AGO CMR TCD CAF COG GAB GNQ',
  },
  east_africa: {
    name: { zh: '東非', en: 'East Africa', ja: '東アフリカ' }, ids: 'ETH KEN TZA UGA RWA BDI SDN SDS ERI DJI SOM SOL',
  },
  southern_africa: {
    name: { zh: '南部非洲', en: 'Southern Africa', ja: '南部アフリカ' }, ids: 'ZAF MOZ MDG ZMB ZWE MWI NAM BWA LSO SWZ',
  },
  europe_west: {
    name: { zh: '西歐', en: 'Western Europe', ja: '西欧' },
    ids: 'DEU FRA GBR ITA ESP NLD BEL AUT CHE LUX IRL ISL NOR SWE DNK FIN PRT GRC CYP CYN',
  },
  europe_east: {
    name: { zh: '中東歐', en: 'Central & Eastern Europe', ja: '中東欧' },
    ids: 'RUS UKR POL ROU CZE HUN SVK BGR SRB BLR MDA HRV SVN BIH MKD ALB MNE KOS LTU LVA EST',
  },
  north_america: { name: { zh: '北美洲', en: 'North America', ja: '北米' }, ids: 'USA CAN GRL' },
  latin_america: {
    name: { zh: '拉丁美洲與加勒比海', en: 'Latin America & Caribbean', ja: '中南米・カリブ海' },
    ids: 'MEX BRA COL ARG PER VEN CHL ECU BOL PRY URY GUY SUR GTM HND SLV NIC CRI PAN BLZ CUB HTI DOM JAM TTO BHS PRI FLK',
  },
  oceania: { name: { zh: '大洋洲', en: 'Oceania', ja: 'オセアニア' }, ids: 'AUS NZL PNG FJI SLB VUT NCL ATF' },
};

/** Region used when geodata contains a country that is not listed above. */
export function fallbackRegion(c) {
  const s = c.subregion || '';
  if (s === 'Eastern Asia') return 'east_asia';
  if (s === 'South-Eastern Asia') return 'southeast_asia';
  if (s === 'Southern Asia') return 'south_asia';
  if (s === 'Central Asia') return 'central_asia';
  if (s === 'Western Asia' || s === 'Northern Africa') return 'mena';
  if (s === 'Western Africa') return 'west_africa';
  if (s === 'Middle Africa') return 'central_africa';
  if (s === 'Eastern Africa') return 'east_africa';
  if (s === 'Southern Africa') return 'southern_africa';
  if (s === 'Eastern Europe') return 'europe_east';
  if (c.continent === 'Europe') return 'europe_west';
  if (s === 'Northern America') return 'north_america';
  if (c.continent === 'North America' || c.continent === 'South America') return 'latin_america';
  return 'oceania';
}
