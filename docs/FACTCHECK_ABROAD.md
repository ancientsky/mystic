# Fact-check of the abroad packs and the cell-broadcast entries

Second pass, read on 2026-12-26. Scope: `src/data/abroad/factcheck-a.js` (Japan, Korea, Philippines),
`src/data/abroad/factcheck-b.js` (Singapore, United States, United Kingdom) and the nine cell-broadcast rows of
`src/data/taiwan/factcheck.js`. Story files were not edited. Wording that should change is under "Corrections needed".

## How rows are graded

`status` keeps the four values the tests fix. A new field `verdict` carries the finding, and `readOn` the date:

| verdict | meaning |
| --- | --- |
| `verified-original` | the authority's page was fetched and the passage read in full text |
| `verified-extract` | the authority's page says it, seen as a search extract or as passages quoted by the fetch tool |
| `secondary` | a peer-reviewed paper on PubMed Central or general professional knowledge, not the authority's page |
| `contradicted` | the game text says something the source does not support |
| `unverifiable-here` | a named host is outside the network policy or refuses automated readers |
| `not-checked` | reachable in principle, not read in this pass |

Hosts read in full text: www.mhlw.go.jp, www.jihs.go.jp, www.kdca.go.kr, www.cda.gov.sg, www.moh.gov.sg, www.gov.uk,
www.usgs.gov, www.fda.gov, www.who.int, www.ecdc.europa.eu, www.ncdr.nat.gov.tw, www.mohw.gov.tw, law.moj.gov.tw,
commons.wikimedia.org. Read only through the fetch tool (quoted passages): www.cdc.gov, pmc.ncbi.nlm.nih.gov.
Allowed by policy but not readable: **doh.gov.ph** (bot challenge on every request) and **www.aphis.usda.gov**
(HTTP 403 to every request). No attempt was made to get round either.

## Counts by verdict

A row that serves two countries is counted in both.

| Country | rows | verified-original | verified-extract | secondary | contradicted | unverifiable-here | not-checked |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Japan | 12 | 7 | 0 | 0 | 0 | 3 | 2 |
| Korea | 12 | 4 | 0 | 1 | 0 | 6 | 1 |
| Philippines | 17 | 3 | 0 | 6 | 1 | 7 | 0 |
| Singapore | 11 | 6 | 1 | 2 | 0 | 2 | 0 |
| United States | 16 | 6 | 1 | 4 | 0 | 5 | 0 |
| United Kingdom | 25 | 19 | 1 | 2 | 0 | 2 | 1 |
| Taiwan cell broadcast | 9 | 9 | 0 | 0 | 0 | 0 | 0 |

By `status`: file A has 39 rows (14 verified-original, 0 verified-extract, 8 secondary, 17 unverified); file B has
51 rows (30 verified-original, 4 verified-extract, 8 secondary, 9 unverified). The Philippine "verified-original" rows
are WHO fact sheets on cholera and dengue; no Philippine institution was read on an official page.

## Findings that matter

1. **Contradicted: Philippines, `ph/bakuna.js` line 77.** The text says that after a halted school vaccination
   programme "routine childhood immunisation fell by nearly a third nationwide". The published finding (Larson and
   others, Human Vaccines & Immunotherapeutics 2018, https://pmc.ncbi.nlm.nih.gov/articles/PMC6605722/) is about
   confidence: those "strongly agreeing" that vaccines are important fell from 93% in 2015 to 32% in 2018. The paper
   has no coverage figure. See C1.
2. **Singapore alert framework.** The CDA page confirms the Infectious Diseases Act's "situational tiers, including the
   declaration of a Public Health Threat or Public Health Emergency by the Minister for Health". The Minister told
   Parliament the "four situational tiers" would "replace the current DORSCON colour coding". The current pandemic
   plan is the Singapore Pandemic Preparedness and Response Framework, "launched in 2025", which "supersedes the 2014"
   plan. The year 2024 for the amendment, stated in `sg/structure.js`, is on no page read. See C2.
3. **Chronic wasting disease, current official wording.** USGS: "CWD is not known to infect livestock or humans";
   "caused by a misfolded protein called a prion"; detected "in 37 US states and five Canadian provinces". CDC (through
   the fetch tool): "CWD infections in people have never been reported, and so far, it's not known if people could get
   infected with CWD"; "If your animal tests positive for CWD, do not eat meat from that animal." FDA Guidance #158:
   "Material from CWD-positive animals may not be used in any animal feed or feed ingredients." The scenario's
   framing (real disease, fictional crossing to people, stated as fiction) matches all three.
4. **Japan's request-based law is as the scenarios say.** Art. 45(1) lets a governor request residents' cooperation;
   orders exist only for facilities and businesses that refuse a request (Art. 45(3), 31-8(3)), with a fine of up to
   300,000 yen (Art. 79). `jp/onsen.js` states this correctly. One meter note is looser than the scenarios. See C4.
5. **Taiwan cell broadcast: all four open questions are answered on NCDR pages** (length 180 Chinese characters as of
   2023; Chinese with English; national-level alerts cannot be switched off, the other classes can; reach follows base
   stations). One first-pass source was wrong: the list of reasons a phone misses a broadcast is in the NCDR feature of
   December 2023, not in the newsletter cited.

Everything else read supports the game text: JIHS (April 2025), the Cabinet agency (1 September 2023), KDCA (2020) and
Korea's four alert levels and headquarters, epidemiological investigation officers, CDA (April 2025), UKHSA, APHA,
Defra, FSA, JCVI, COBR, SAGE, raw milk rules, table-value compensation, badger protection and the student vaccine.

## Corrections needed

Owners: apply in the story or structure files. Wording is offered in the three locales.

### C1. `src/data/abroad/ph/bakuna.js`, line 77 (event "桌上的疫苗 / The vaccine on the table"), last sentence. Required.

- Now (zh-TW): 「幾年前，另一項校園接種計畫中途喊停，那之後，全國的兒童常規疫苗接種率掉了三成。」
- zh-TW: 「幾年前，另一項校園接種計畫中途喊停，那之後的調查裡，「非常同意疫苗很重要」的人從九成多掉到三成出頭。」
- en: "Some years ago another school-based vaccination programme was halted part-way through, and in surveys afterwards the share of people who strongly agreed that vaccines are important fell from more than nine in ten to about three in ten."
- ja: 「数年前、別の学校での接種計画が途中で中止になり、その後の調査では、「ワクチンは重要だ」と強く同意する人が九割強から三割ほどに下がりました。」

The same event says WHO recommends the fictional vaccine DV-4N. That is a story fact about an invented product; if the
owners want no real body endorsing an invented product, "an international expert group" would do.

### C2. `src/data/abroad/sg/structure.js`, `SG_COMMAND`, second paragraph. Recommended.

- Now (zh-TW): 「新加坡過去以顏色分級的「疾病爆發應變系統」為人所知；二〇二四年修法後，《傳染病法》另設「公共衛生威脅」與「公共衛生緊急狀態」兩種宣告。本劇情中的「警戒級別」是簡化的遊戲用語。」
- zh-TW: 「新加坡過去以顏色分級的「疾病爆發應變系統」為人所知。修法後的《傳染病法》改採情境分級，其中包括由衛生部長宣告的「公共衛生威脅」與「公共衛生緊急狀態」，政府表示要用它取代顏色分級。本劇情中的「警戒級別」是簡化的遊戲用語。」
- en: "Singapore was long known for its colour-coded Disease Outbreak Response System Condition. The amended Infectious Diseases Act now sets situational tiers, among them a Public Health Threat and a Public Health Emergency declared by the Minister for Health, and the government has said these are to replace the colours. "Alert level" in this story is simplified game language."
- ja: 「シンガポールは長く、色分けされた「疾病流行対応システム」で知られてきました。改正後の感染症法は状況に応じた段階を定めており、保健大臣が宣言する「公衆衛生上の脅威」と「公衆衛生上の緊急事態」もその一部です。政府は、これを色分けに代えるとしています。この物語の「警戒レベル」は、ゲーム用に単純化した言葉です。」

Reason: the year 2024 could not be confirmed, and "also provides for two declarations" understates a change that is
meant to replace the colours. If the owners keep the year, it stays `unverified` (sso.agc.gov.sg would settle it).

### C3. `src/data/abroad/uk/hedgerow.js`, line 29 (event `vending`). Optional.

- Now (zh-TW): 「停賣的法律權力在地方政府與食品標準局手上；」
- zh-TW: 「生乳農場由食品標準局登記與稽查，並與地方政府配合；」
- en: "Raw milk farms are registered and inspected by the Food Standards Agency, which works with the local authority."
- ja: 「生乳を売る農場は食品基準庁が登録・検査し、地方自治体と連携します。」

Reason: GOV.UK shows the FSA registering, inspecting and sampling raw cows' drinking milk holdings and informing the
local authority. It does not say who holds the power to prohibit sales (www.food.gov.uk would settle it). The rest
of the event is confirmed word for word: direct sale by the farm, vending machine at the farm gate, health warning.

### C4. `src/data/abroad/jp/index.js`, `METERS`, note of `request`. Recommended.

- Now (zh-TW): 「請求沒有罰則，靠的是信任與次數。用得越多越強硬，掉得越快。」
- zh-TW: 「對居民的請求沒有罰則，靠的是信任與次數；只有拒絕請求、又違反後續命令的業者才會被處過料。用得越多越強硬，掉得越快。」
- en: "A request to residents carries no penalty and runs on trust and restraint; only a business that refuses and then defies an order can be fined. The more often and the harder it is used, the faster it wears out."
- ja: 「住民への要請に罰則はなく、信頼と節度で成り立ちます。過料の対象は、要請に応じず、その後の命令にも違反した事業者だけです。回数を重ね、強く言うほど、早くすり減ります。」

The same applies in spirit to `jp/loop.js` line 106 ("The declaration has no penalties"), which is correct for a
declaration and needs no change.

### C5. `src/data/abroad/jp/index.js`, desk `hc`, institution. Minor.

- Now (zh-TW): 「保健所（都道府縣、政令市、特別區設置）」
- zh-TW: 「保健所（都道府縣、指定都市、中核市等、特別區設置）」
- en: "Public health centres (run by prefectures, designated cities, core cities and special wards)"
- ja: 「保健所（都道府県・指定都市・中核市など・特別区が設置）」

Reason: 地域保健法 Art. 5 names core cities as well; 62 of them run a health centre.

### Not wrong, but resting on sources that disagree

- `kr/index.js`, desk `eis`: "power to request location, transaction and camera data". Papers agree on location and card
  data after the 2015 amendments and differ on whether CCTV footage is named in the Act. www.law.go.kr would settle it.
- `ph/bagyo.js` line 31: the five per cent disaster fund, the thirty per cent quick response fund and the state of
  calamity condition are stated as law. No page could be opened (www.officialgazette.gov.ph, ndrrmc.gov.ph).

## Changes the owners should make outside the files I may edit

- `src/data/abroad/{sg,uk}/structure.js`, the `status` of institutions now read on the original page:
  `sg.cda`, `sg.moh` (the declarations), `uk.ukhsa`, `uk.devolved`, `uk.dhsc`, `uk.cobr`, `uk.advisory`, `uk.defra`,
  `uk.apha`, `uk.fsa`, `uk.jcvi` can become `verified-original`. A test requires each institution's `status` to match
  some row, so factcheck-b.js keeps rows at the old grade for what is still unread about these desks (the two
  search-extract rows for `sg.cda` and `uk.devolved`/`uk.ukhsa`, and the "detail beyond the one-line roles" row).
- `docs/ABROAD_BIBLE_A.md` lines 135 to 136 and `docs/ABROAD_BIBLE_B.md` line 37 quote the old counts (new counts above).
- `docs/TAIWAN_BIBLE.md` line 451 is tested against the Taiwan table, so the nine cell-broadcast rows keep their old
  `status` and carry the finding in `verdict` and `note`. If the owners adopt the verdicts the line becomes
  "100 claims: 74 verified-original, 13 verified-extract, 7 secondary, 6 unverified", and `OPENED_HOSTS` gains
  www.ncdr.nat.gov.tw and www.mohw.gov.tw.
- `src/data/taiwan/factcheck.js`, `PRACTITIONER_REVIEW`: the cell-broadcast topic can drop "length limit" and "which
  classes can be switched off"; "who approves a disease alert at night" and "which local governments may send" remain.

## Still unverifiable, and the host that would settle each

| Claim | Host |
| --- | --- |
| Every Philippine institution on its own page: DOH bureaus, Centers for Health Development, Bureau of Quarantine | doh.gov.ph (bot challenge) |
| Philippine statutes and orders: RA 7160, 7883, 9271, 10121, 11332, 11641, EO 168; the quick response fund condition | www.officialgazette.gov.ph, ndrrmc.gov.ph |
| RITM as national reference laboratory; DMW's remit; BHERT circulars | ritm.gov.ph, dmw.gov.ph, www.dilg.gov.ph |
| Japan: avian influenza on farms, culling and movement zones | www.maff.go.jp |
| Japan: the Cabinet agency's own description; DMAT secretariat | www.cas.go.jp, www.caicm.go.jp, dmat.jihs.go.jp |
| Japan: quarantine stations have no power over departures (not located on www.mhlw.go.jp in this pass) | www.mhlw.go.jp law database |
| Korea: text of the contact-tracing articles, including CCTV | www.law.go.kr |
| Korea: the college entrance test; swine fever in wild boar; the Civilian Control Line | www.moe.go.kr, www.mafra.go.kr, www.me.go.kr, www.mnd.go.kr |
| Singapore: year and commencement of the Infectious Diseases Act amendment; whether the colours are formally retired | sso.agc.gov.sg |
| Singapore: dormitory regulation, haze readings, hawker hygiene, food licensing, NCID | www.mom.gov.sg, www.nea.gov.sg, www.sfa.gov.sg, www.ncid.sg |
| United States: APHIS herd certification, interstate movement of farmed cervids, indemnity, export certificates | www.aphis.usda.gov (403), www.ecfr.gov |
| United States: FSIS and game meat; CMS conditions; transfer notification rules | www.fsis.usda.gov, www.cms.gov |
| United Kingdom: who may prohibit raw milk sales; Welsh TB rules; NHS trusts; environmental health officers | www.food.gov.uk, www.gov.wales, www.england.nhs.uk, www.legislation.gov.uk |
| Taiwan: migrant worker numbers; deer farming and velvet antler; which local governments may send a cell broadcast | www.mol.gov.tw, www.moa.gov.tw, NCC and the alert platform |

## Melody for the audio owner

Tekla Bądarzewska-Baranowska, "A Maiden's Prayer" (Modlitwa dziewicy, La prière d'une vierge), Op. 4.

- Source read: scan of an early edition, page 1, on Wikimedia Commons:
  https://commons.wikimedia.org/wiki/File:La_pri%C3%A8re_d%27une_vierge,_Op.4_(IA_imslp-prire-dune-vierge-op4-bdarzewska-baranowska-tekla).pdf
  (three pages, publication date given as 1856, from the Internet Archive).
- Licence on the file page: Public Domain Mark 1.0, category PD-old-100-expired. The composer died in 1861.
- How it was read: the page image (1350 x 1800) was fetched from commons.wikimedia.org and the notes were read by eye
  at four to six times enlargement. The MIDI file on Commons ("A Maiden's Prayer.mid") could NOT be read: its bytes are
  served from upload.wikimedia.org, which is outside the network policy. So this is a transcription from the printed
  page, not from note data. Nothing below was filled in from memory.
- Key: E flat major (three flats). Time: common time, 4/4. Tempo: "Andante"; the edition gives no metronome mark.
  A crotchet of about 72 is my suggestion, not the source's.
- The right hand plays in octaves throughout. The notes below are the LOWER note of each octave at sounding pitch,
  with the printed 8va brackets applied (C4 is middle C). Durations are in crotchet beats; "1/3" is a triplet quaver.

| Bar | Notes (pitch, beats) |
| --- | --- |
| 1 (intro, f) | Eb5 1, D5 1, C5 1, Bb4 1 (notes 2 to 4 each with a grace note before them) |
| 2 | Ab4 1, G4 1, F4 1, Eb4 1 (each with a grace note) |
| 3 | rolled chord, quaver 0.5, then rests 3.5. The voicing of this chord was NOT transcribed |
| 4 | whole-note chord under a pause, fz: Ab4 + D5 + F5 + Ab5 held 4, over B flat in the bass |
| 5 (theme, p) | rest 1/3, Bb4 1/3, Eb5 1/3, G5 1/3, Bb5 1/3, Eb6 1/3, G6 1.5, F6 0.5 |
| 6 | F6 0.75, Eb6 0.25, Eb6 1/3, D6 1/3, C6 1/3, C6 1, rest 1 |
| 7 | rest 1/3, D4 1/3, F4 1/3, Bb4 1/3, D5 1/3, F5 1/3, D6 1.5, C6 0.5 |
| 8 | C6 0.75, Bb5 0.25, Bb5 1/3, Ab5 1/3, G5 1/3, G5 1, rest 1 |

Bars 9 and 10 repeat bars 5 and 6 note for note as printed. Bars 11 and 12 (a rising figure and a trilled cadence)
were not transcribed.

Confidence: bars 1, 2 and 5 to 8 are clear in the scan, and each bar adds up to four beats. The octave in which bars
5 to 8 sound depends on where the 8va brackets begin and end, which I read as: from the second triplet of bar 5 to the
end of bar 6, and from the dotted crotchet of bar 7 to the end of bar 8. If the audio owner wants the tune in one
register, the pitch names stand and the octave numbers may be folded. The left hand (a bass note and repeated chords,
E flat in bars 5 to 6, B flat seventh in bars 7 to 8) was not transcribed.
