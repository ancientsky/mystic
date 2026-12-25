// Airport → country lookup (precomputed by point-in-polygon against assets/geo, so buildWorld needs no geometry),
// curated traffic for major hubs, and extra gateways for countries the source file leaves out.

/** `COUNTRY:IATA IATA | …`. Airports of places without own geometry go to the nearest / administering country:
 *  SIN→MYS, HKG & MFM→CHN, BAH→SAU, MLA→ITA, MLE→LKA, GCM→JAM, GUM→USA, SXM→PRI. SIP→UKR (UNGA res. 68/262). */
export const AIRPORT_COUNTRY = `
  ALB:TIA | ARE:AUH DXB SHJ | ARG:EZE | ARM:EVN | AUS:BNE CBR DRW MEL PER SYD TSV | AUT:VIE | AZE:GYD | BEL:BRU
  | BGR:BOJ SOF | BHS:NAS | BIH:SJJ | BLR:MSQ | BLZ:BZE | BRA:BSB CGH CNF FLN GIG GRU NAT | BRN:BWN | CAN:YEG
  YHZ YOW YQB YUL YVR YWG YYC YYJ YYZ | CHE:GVA ZRH | CHL:SCL | CHN:CAN CGO CGQ CKG CSX CTU DLC HGH HKG HRB KMG
  KWL MDG MFM NGB NKG NNG PEK PVG SHA SHE SJW SYX SZX TSN TYN URC XIY XMN YNT | COL:BOG | CUB:HAV VRA | CYP:PFO
  | CZE:PRG | DEU:BRE CGN DRS DUS FRA HAM MUC MUCf NUE STR TXL | DNK:CPH | DOM:SDQ | DZA:ALG | EGY:CAI HRG |
  ESP:ALC BCN LPA MAD PMI TFN | EST:TLL | FIN:HEL | FRA:BOD CDG MRS ORY TLS | GBR:BFS BHX BRS CWL EDI GLA LBA
  LGW LHR LPL LTN MAN NCL | GEO:TBS | GHA:ACC | GRC:ATH HER SKG | HRV:ZAG | HUN:BUD | IDN:CGK DPS SUB UPG |
  IND:AGR BLR BOM CCJ CCU COK DEL HYD IXC JDH MAA PNQ STV | IRL:DUB ORK SNN | IRN:MHD SYZ THR | IRQ:BSR SDA |
  ISR:TLV | ITA:BGY CTA FCO LIN MLA MXP NAP PMO PSA TRN VCE | JAM:GCM KIN | JOR:AMM | JPN:FUK HND ITM KIX NGO
  NRT | KAZ:ALA TSE | KEN:MBA NBO | KGZ:FRU | KHM:PNH REP | KOR:CJJ CJU GMP ICN PUS | KOS:PRN | KWT:KWI |
  LBN:BEY | LBY:TIP | LKA:CMB MLE | LTU:VNO | LUX:LUX | LVA:RIX | MAR:CMN | MEX:ACA CUN GDL MEX SJD TIJ |
  MMR:RGN | MNE:TGD | MYS:KUL SIN | NGA:ABV LOS | NLD:AMS | NOR:BGO OSL SVG TOS TRD | NZL:AKL CHC WLG | OMN:MCT
  | PAK:ISB MUX | PAN:PTY | PER:CUZ LIM | PHL:CEB CRK DVO MNL | PNG:POM | POL:GDN KRK WAW | PRI:SJU SXM |
  PRT:LIS OPO | QAT:DOH | RUS:DME KUF KZN LED SVO SVX UFA | SAU:BAH JED MED RUH | SDN:KRT | SEN:DKR | SRB:BEG |
  SVK:BTS | SVN:LJU | SWE:ARN GOT LLA NRK | SYR:ALP DAM LTK | THA:BKK CNX DMK | TUN:TUN | TUR:ADA ADB AYT ESB
  GZT IST KYA SAW | TWN:KHH TPE | UKR:DOK HRK KBP ODS SIP | URY:MVD | USA:ABQ AMA ANC ATL AUS BDL BHM BIL BNA
  BOI BOS BTR BUF BWI CAE CHS CLE CLT CMH COS CPR CRP CRW CVG DAL DAY DCA DEN DFW DSM DTW EWR FAI FLL FTW GEG
  GSO GUM HNL HSV IAD IAH ICT IND JAN JAX JFK LAS LAX LEX LGA LIT MCI MCO MDW MEM MGM MHT MIA MKE MSN MSP MSY
  OAK OKC ONT ORD ORF PBI PDX PHL PHX PIT RDU RIC RNO ROC RSW SAN SAT SAV SDF SEA SFO SGF SHV SJC SLC SLE SMF
  SNA STL SYR TLH TPA TUL TUS TYS | UZB:TAS | VNM:DAD HAN SGN | ZAF:CPT JNB
`;

/** Approximate annual passengers (millions, ~2019 / latest normal year) for major hubs. */
export const HUB_PAX = {
  ATL: 108, PEK: 85, LAX: 85, DXB: 87, HND: 85, ORD: 82, LHR: 82, PVG: 75, CDG: 74, DFW: 78, CAN: 72, AMS: 71,
  HKG: 70, ICN: 71, FRA: 68, DEN: 75, DEL: 70, SIN: 67, BKK: 65, JFK: 62, KUL: 61, MAD: 61, SFO: 56, CTU: 56,
  CGK: 55, SZX: 53, BCN: 52, IST: 68, SEA: 51, LAS: 54, MCO: 53, MEX: 49, EWR: 48, CLT: 52, YYZ: 49, BOM: 51,
  LUX: 4.4, GVA: 18, TPE: 47, MUC: 47, KMG: 47, MIA: 50, PHX: 47, MNL: 47, XIY: 47, LGW: 45, SHA: 45, IAH: 45, NRT: 43, SYD: 43,
  CGH: 22, GRU: 42, FCO: 42, DOH: 40, CKG: 44, DMK: 38, SGN: 40, SAW: 36, MEL: 36, JED: 40, BOG: 36, MSP: 38,
  DTW: 36, BOS: 41, FLL: 36, PHL: 32, LGA: 31, BLR: 34, MAA: 22, HYD: 23, CCU: 21, AYT: 36, KIX: 31, CJU: 31,
  SVO: 47, DME: 28, VKO: 24, LED: 19, ORY: 32, DUB: 32, ZRH: 31, CPH: 30, PMI: 30, LIS: 31, OSL: 28, MAN: 29, STN: 28,
  VIE: 31, ARN: 25, BRU: 25, MXP: 28, DUS: 25, ATH: 26, HEL: 21, TXL: 24, WAW: 18, YVR: 26, YUL: 20, CUN: 31, RUH: 32,
  AUH: 23, CAI: 22, JNB: 21, ADD: 12, NBO: 8.6, LOS: 7.5, CMN: 10, ALG: 8, CPT: 11, TLV: 23, KWI: 15, MCT: 15,
  AMM: 9, BEY: 8.7, THR: 17, MHD: 12, BAH: 9.6, EZE: 12, SCL: 25, LIM: 23, GIG: 14, BSB: 17, PTY: 17, HAV: 7,
  SDQ: 5.6, SJU: 9.4, AKL: 21, BNE: 24, PER: 15, HAN: 29, DPS: 24, SUB: 17, CEB: 12, DAC: 8, CMB: 9.9, KTM: 7.3,
  RGN: 6, PNH: 6, BWN: 2, KHH: 7.5, GMP: 25, PUS: 17, ITM: 16, FUK: 24, NGO: 13, KHI: 7, ISB: 5.5, TAS: 3.5,
  ALA: 6.5, GYD: 4.7, TBS: 3.7, EVN: 3, KBP: 15, OTP: 14.7, BUD: 16, PRG: 18, SOF: 7, BEG: 6.2, RIX: 7.8, KEF: 7.2,
  ANC: 5.5, HNL: 22, BWI: 27, KRT: 2.5, ACC: 2.5, DKR: 2.4, ABJ: 2.2, KGL: 1.1, DAR: 2.5, EBB: 1.8, FIH: 1, TUN: 7,
};

/** Fallback traffic (millions) from the source file's `scale` for airports not in HUB_PAX. */
export const SCALE_PAX = { 150: 20, 75: 14, 50: 9, 30: 6, 20: 4, 15: 2.5, 10: 1.5, 8: 1 };

/** Primary gateways of countries that have no airport in assets/geo/airports.json: [iata, country, lat, lon, pax]. */
export const EXTRA_AIRPORTS = [
  ['DAC', 'BGD', 23.84, 90.4], ['ADD', 'ETH', 8.98, 38.8], ['FIH', 'COD', -4.39, 15.44], ['DAR', 'TZA', -6.88, 39.2],
  ['EBB', 'UGA', 0.04, 32.44], ['KBL', 'AFG', 34.57, 69.21, 1.6], ['LAD', 'AGO', -8.86, 13.23, 2.5],
  ['MPM', 'MOZ', -25.92, 32.57, 1], ['SAH', 'YEM', 15.48, 44.22, 0.4], ['KTM', 'NPL', 27.7, 85.36],
  ['CCS', 'VEN', 10.6, -66.99, 4], ['TNR', 'MDG', -18.8, 47.48, 0.9], ['DLA', 'CMR', 4.01, 9.72, 1],
  ['ABJ', 'CIV', 5.26, -3.93], ['FNJ', 'PRK', 39.22, 125.67, 0.2], ['NIM', 'NER', 13.48, 2.18, 0.35],
  ['OUA', 'BFA', 12.35, -1.51, 0.5], ['BKO', 'MLI', 12.53, -7.95, 0.75], ['OTP', 'ROU', 44.57, 26.09],
  ['LLW', 'MWI', -13.79, 33.78, 0.25], ['LUN', 'ZMB', -15.33, 28.45, 1.4], ['UIO', 'ECU', -0.13, -78.36, 5],
  ['GYE', 'ECU', -2.16, -79.88, 4], ['GUA', 'GTM', 14.58, -90.53, 3.1], ['NDJ', 'TCD', 12.13, 15.03, 0.3],
  ['HRE', 'ZWE', -17.93, 31.09, 1.2], ['CKY', 'GIN', 9.58, -13.61, 0.6], ['KGL', 'RWA', -1.97, 30.14],
  ['COO', 'BEN', 6.36, 2.38, 0.6], ['BJM', 'BDI', -3.32, 29.32, 0.3], ['VVI', 'BOL', -17.64, -63.14, 3],
  ['LPB', 'BOL', -16.51, -68.19, 2], ['PAP', 'HTI', 18.58, -72.29, 1.5], ['JUB', 'SDS', 4.87, 31.6, 0.3],
  ['MGQ', 'SOM', 2.01, 45.3, 0.4], ['SAP', 'HND', 15.45, -87.92, 1.2], ['DYU', 'TJK', 38.54, 68.82, 1.2],
  ['LFW', 'TGO', 6.17, 1.25, 0.9], ['FNA', 'SLE', 8.62, -13.2, 0.25], ['VTE', 'LAO', 17.99, 102.56, 1.8],
  ['ASU', 'PRY', -25.24, -57.52, 1.2], ['MGA', 'NIC', 12.14, -86.17, 1.2], ['SAL', 'SLV', 13.44, -89.06, 3.2],
  ['ASM', 'ERI', 15.29, 38.91, 0.2], ['ASB', 'TKM', 37.99, 58.36, 2.4], ['BZV', 'COG', -4.25, 15.25, 1],
  ['HGA', 'SOL', 9.52, 44.09, 0.2], ['SJO', 'CRI', 9.99, -84.21, 5.4], ['ROB', 'LBR', 6.23, -10.36, 0.2],
  ['BGF', 'CAF', 4.4, 18.52, 0.1], ['GZA', 'PSX', 31.25, 34.28, 0.05], ['NKC', 'MRT', 18.31, -15.97, 0.4],
  ['UBN', 'MNG', 47.65, 106.82, 1.6], ['KIV', 'MDA', 46.93, 28.93, 3], ['WDH', 'NAM', -22.48, 17.47, 0.9],
  ['BJL', 'GMB', 13.34, -16.65, 0.4], ['GBE', 'BWA', -24.56, 25.92, 0.6], ['LBV', 'GAB', 0.46, 9.41, 0.8],
  ['MSU', 'LSO', -29.46, 27.55, 0.1], ['SKP', 'MKD', 41.96, 21.62, 2.4], ['OXB', 'GNB', 11.89, -15.65, 0.1],
  ['POS', 'TTO', 10.6, -61.34, 2.7], ['SSG', 'GNQ', 3.76, 8.71, 0.6], ['DIL', 'TLS', -8.55, 125.53, 0.25],
  ['SHO', 'SWZ', -26.36, 31.72, 0.1], ['JIB', 'DJI', 11.55, 43.16, 0.4], ['NAN', 'FJI', -17.76, 177.44, 2.3],
  ['GEO', 'GUY', 6.5, -58.25, 0.7], ['PBH', 'BTN', 27.4, 89.43, 0.4], ['HIR', 'SLB', -9.43, 160.05, 0.35],
  ['EUN', 'SAH', 27.15, -13.22, 0.25], ['PBM', 'SUR', 5.45, -55.19, 0.55], ['KEF', 'ISL', 63.99, -22.62],
  ['ECN', 'CYN', 35.16, 33.5, 4], ['VLI', 'VUT', -17.7, 168.32, 0.35], ['NOU', 'NCL', -22.01, 166.21, 0.55],
  ['GOH', 'GRL', 64.19, -51.68, 0.2], ['MPN', 'FLK', -51.82, -58.45, 0.01], ['LCA', 'CYP', 34.88, 33.63, 8],
  ['KHI', 'PAK', 24.91, 67.16],
];

/** Capitals / main towns for countries with no entry in assets/geo/cities.json: [name, country, lat, lon, pop, cap]. */
export const EXTRA_CITIES = [
  ['Juba', 'SDS', 4.85, 31.6, 420000, 1], ['Gaza', 'PSX', 31.5, 34.47, 780000, 0],
  ['Ramallah', 'PSX', 31.9, 35.2, 150000, 1], ['San Juan', 'PRI', 18.44, -66.13, 2400000, 1],
  ['North Nicosia', 'CYN', 35.19, 33.36, 82000, 1], ['Nouméa', 'NCL', -22.26, 166.45, 180000, 1],
  ['Nuuk', 'GRL', 64.18, -51.74, 18000, 1], ['Stanley', 'FLK', -51.7, -57.85, 2200, 1],
  ['Port-aux-Français', 'ATF', -49.35, 70.22, 80, 1],
];

/** → { [iata]: countryId } */
export function parseAirportCountry() {
  const out = {};
  for (const chunk of AIRPORT_COUNTRY.split('|')) {
    const [id, list] = chunk.trim().split(':');
    for (const iata of list.trim().split(/\s+/)) out[iata] = id;
  }
  return out;
}
