// Land borders, short sea links, and modifiers for overland travel.

/** Land borders, each listed once: `A:B C | D:E`. The Brazil/Suriname borders with French Guiana are omitted. */
export const LAND_BORDERS = `
  AFG:CHN IRN PAK TJK TKM UZB | AGO:COD COG NAM ZMB | ALB:GRC KOS MKD MNE | ARE:OMN SAU |
  ARG:BOL BRA CHL PRY URY | ARM:AZE GEO IRN TUR | AUT:CHE CZE DEU HUN ITA SVK SVN | AZE:GEO IRN RUS TUR |
  BDI:COD RWA TZA | BEL:DEU FRA LUX NLD | BEN:BFA NER NGA TGO | BFA:CIV GHA MLI NER TGO |
  BGD:IND MMR | BGR:GRC MKD ROU SRB TUR | BIH:HRV MNE SRB | BLR:LTU LVA POL RUS UKR |
  BLZ:GTM MEX | BOL:BRA CHL PER PRY | BRA:COL GUY PER PRY SUR URY VEN | BRN:MYS | BTN:CHN IND |
  BWA:NAM ZAF ZMB ZWE | CAF:CMR COD COG SDN SDS TCD | CAN:USA | CHE:DEU FRA ITA | CHL:PER |
  CHN:IND KAZ KGZ LAO MMR MNG NPL PAK PRK RUS TJK VNM | CIV:GHA GIN LBR MLI | CMR:COG GAB GNQ NER NGA TCD |
  COD:COG RWA SDS TZA UGA ZMB | COG:GAB | COL:ECU PAN PER VEN | CRI:NIC PAN | CYN:CYP |
  CZE:DEU POL SVK | DEU:DNK FRA LUX NLD POL | DJI:ERI ETH SOL | DOM:HTI | DZA:LBY MAR MLI MRT NER SAH TUN |
  ECU:PER | EGY:ISR JOR LBY PSX SDN | ERI:ETH SDN | ESP:FRA PRT | EST:LVA RUS | ETH:KEN SDN SDS SOL SOM |
  FIN:NOR RUS SWE | FRA:ITA LUX | GAB:GNQ | GBR:IRL | GEO:RUS TUR | GHA:TGO | GIN:GNB LBR MLI SEN SLE |
  GMB:SEN | GNB:SEN | GRC:MKD TUR | GTM:HND MEX SLV | GUY:SUR VEN | HND:NIC SLV | HRV:HUN MNE SRB SVN |
  HUN:ROU SRB SVK SVN UKR | IDN:MYS PNG TLS | IND:MMR NPL PAK | IRN:IRQ PAK TKM TUR |
  IRQ:JOR KWT SAU SYR TUR | ISR:JOR LBN PSX SYR | ITA:SVN | JOR:PSX SAU SYR | KAZ:KGZ RUS TKM UZB |
  KEN:SDS SOM TZA UGA | KGZ:TJK UZB | KHM:LAO THA VNM | KOR:PRK | KOS:MKD MNE SRB | KWT:SAU |
  LAO:MMR THA VNM | LBN:SYR | LBR:SLE | LBY:NER SDN TCD TUN | LSO:ZAF | LTU:LVA POL RUS |
  LVA:RUS | MAR:SAH | MDA:ROU UKR | MEX:USA | MKD:SRB | MLI:MRT NER SEN | MMR:THA | MNE:SRB |
  MNG:RUS | MOZ:MWI SWZ TZA ZAF ZMB ZWE | MRT:SAH SEN | MWI:TZA ZMB | MYS:THA | NAM:ZAF ZMB |
  NER:NGA TCD | NGA:TCD | NOR:RUS SWE | OMN:SAU YEM | POL:RUS SVK UKR | PRK:RUS | QAT:SAU |
  ROU:SRB UKR | RUS:UKR | RWA:TZA UGA | SAU:YEM | SDN:SDS TCD | SDS:UGA | SOL:SOM | SVK:UKR |
  SWZ:ZAF | SYR:TUR | TJK:UZB | TKM:UZB | TZA:UGA ZMB | ZAF:ZWE | ZMB:ZWE
`;

/** Short sea / tunnel / ferry links treated as neighbours. [a, b, factor]; factor scales the flow (1 = land border). */
export const SEA_LINKS = [
  ['GBR', 'FRA', 1.2], ['GBR', 'BEL', 0.3], ['GBR', 'NLD', 0.25], ['DNK', 'SWE', 3], ['EST', 'FIN', 3],
  ['SWE', 'DEU', 0.1], ['ITA', 'GRC', 0.1], ['ITA', 'HRV', 0.1], ['ITA', 'ALB', 0.2], ['ITA', 'TUN', 0.05],
  ['ESP', 'MAR', 0.3], ['CYN', 'TUR', 0.6], ['CYP', 'GRC', 0.05], ['ISL', 'GBR', 0.02], ['GRL', 'ISL', 0.05],
  ['GRL', 'CAN', 0.02], ['JPN', 'KOR', 0.06], ['CHN', 'KOR', 0.04], ['CHN', 'TWN', 0.06], ['JPN', 'TWN', 0.01],
  ['TWN', 'PHL', 0.005], ['IDN', 'PHL', 0.02], ['MYS', 'PHL', 0.05], ['IND', 'LKA', 0.01], ['AUS', 'PNG', 0.02],
  ['AUS', 'NZL', 0.02], ['PNG', 'SLB', 0.1], ['SLB', 'VUT', 0.03], ['VUT', 'NCL', 0.05], ['VUT', 'FJI', 0.03],
  ['FJI', 'NZL', 0.02], ['MDG', 'MOZ', 0.01], ['ATF', 'MDG', 0.02], ['YEM', 'DJI', 0.2], ['IRN', 'ARE', 0.06],
  ['IRN', 'KWT', 0.05], ['SAU', 'SDN', 0.04], ['CUB', 'BHS', 0.05], ['CUB', 'HTI', 0.02], ['HTI', 'BHS', 0.08],
  ['BHS', 'USA', 0.05], ['CUB', 'USA', 0.01],
  ['HTI', 'JAM', 0.02], ['DOM', 'PRI', 0.15], ['TTO', 'VEN', 0.15], ['FLK', 'ARG', 0.01],
];

/** Flow multipliers for land borders that are effectively closed, militarised, or cross near-empty terrain. */
export const BORDER_FACTORS = {
  'KOR-PRK': 0.0005, 'CHN-PRK': 0.05, 'PRK-RUS': 0.02, 'CHN-IND': 0.002, 'IND-PAK': 0.005, 'AFG-CHN': 0.001,
  'CHN-PAK': 0.005, 'BTN-CHN': 0.002, 'CHN-NPL': 0.02, 'CHN-TJK': 0.03, 'ARM-AZE': 0.001, 'ARM-TUR': 0.01,
  'DZA-MAR': 0.01, 'ISR-LBN': 0.001, 'ISR-SYR': 0.001, 'EGY-LBY': 0.15, 'DZA-MLI': 0.05, 'DZA-NER': 0.08,
  'DZA-MRT': 0.05, 'DZA-SAH': 0.02, 'DZA-LBY': 0.05, 'LBY-TCD': 0.1, 'LBY-NER': 0.1, 'LBY-SDN': 0.1,
  'COL-PAN': 0.03, 'SAU-YEM': 0.1, 'OMN-YEM': 0.1, 'IRQ-SAU': 0.05, 'ERI-ETH': 0.1, 'DJI-ERI': 0.05,
  'IDN-PNG': 0.05, 'EGY-PSX': 0.05, 'EGY-ISR': 0.1, 'NOR-RUS': 0.02, 'GUY-VEN': 0.05, 'IRN-TKM': 0.15,
  'CHN-VNM': 0.35, 'CHN-MMR': 0.4, 'CHN-RUS': 0.1, 'CHN-KAZ': 0.25, 'CHN-MNG': 0.6, 'BGD-IND': 0.35,
  'IND-NPL': 2, 'BGD-MMR': 0.1, 'IND-MMR': 0.15, 'BRA-COL': 0.1, 'BRA-PER': 0.1, 'BRA-VEN': 0.15,
  'CYN-CYP': 2, 'GTM-MEX': 0.7, 'MEX-USA': 2.5, 'CAN-USA': 1.5, 'RUS-UKR': 0.6, 'COD-TZA': 0.2, 'LSO-ZAF': 3, 'SWZ-ZAF': 3,
};

/** Passport-free area: flows inside it are multiplied by SCHENGEN_FACTOR. */
export const SCHENGEN = new Set(
  'DEU FRA ITA ESP NLD BEL AUT CHE LUX ISL NOR SWE DNK FIN PRT GRC POL CZE HUN SVK SVN LTU LVA EST HRV'.split(' '));
export const SCHENGEN_FACTOR = 2.5;

/** → { pairs: [idA, idB, factor][], neighbors: { id: id[] } }; symmetric, no duplicates. */
export function parseBorders() {
  const pairs = [];
  for (const chunk of LAND_BORDERS.split('|')) {
    const [a, list] = chunk.trim().split(':');
    for (const b of list.trim().split(/\s+/)) {
      const s = SCHENGEN.has(a) && SCHENGEN.has(b) ? SCHENGEN_FACTOR : 1;
      pairs.push([a, b, (BORDER_FACTORS[`${a}-${b}`] ?? BORDER_FACTORS[`${b}-${a}`] ?? 1) * s]);
    }
  }
  for (const l of SEA_LINKS) pairs.push(l);
  const neighbors = {};
  for (const [a, b] of pairs) {
    (neighbors[a] ??= []).push(b);
    (neighbors[b] ??= []).push(a);
  }
  return { pairs, neighbors };
}
