# Abroad pack — bible A (Japan, Korea, Philippines)

The outbreak starts somewhere else. The player first sits at the desks of that country's own command structure, then the
pathogen reaches Taiwan by one specific route and the existing Taiwan Command mode takes over with a seed that the
abroad phase has shaped. This document covers author A's half: `src/data/abroad/{jp,kr,ph}/`, `shared-a.js`,
`factcheck-a.js`, `tests/abroad/a-*.test.mjs`. Singapore, the United States and the United Kingdom are the other
author's (`shared-b.js`).

## Ground rules

- Response only. Every pathogen is declared `fictional: true`; parameters are ordinary sim `over` values on an existing
  base scenario. No text describes how a pathogen came to be the way it is beyond "it was found".
- Real institutions, neutral and competent. Every hospital, town, ship, band, company and person is invented. No
  politicians, parties, real products or venues (the tone test enforces lists).
- Humour is about paperwork, weather, logistics and office life, never about people. Light events never contain a death.
- Sensitive ground: the Philippine vaccine scenario refers to an earlier trust crisis only generically (no product,
  person or year); the Korean hospital scenario contains a congregation cluster in which the congregation is the
  partner that makes tracing work; migrant workers and fishers are colleagues with employers and contracts, not vectors.
- Text rules are the history pack's `checkText`: zh-TW with Taiwan usage (台, not 臺), no kana or simplified characters;
  English without CJK; Japanese that reads as Japanese.

## Files

| File | Exports |
| --- | --- |
| `shared-a.js` | authoring helpers (`author`, `lightAuthor`, `C`, `fx`, `cond`, `scenario`, `caseFile`), adapters (`toEventDefs`, `toEndingDefs`, `toScenarioDef`), `resolveHandoff`, `COMMON_METERS`, `ACT_FLAG`, `HANDOFF_SCALE` |
| `jp/index.js`, `kr/index.js`, `ph/index.js` | `COUNTRY`, `DESKS`, `METERS`, `CALENDAR`, `SCENARIOS`, `LIGHT`, and each scenario by name |
| `<cc>/<key>.js` | default export: one scenario |
| `<cc>/light.js` | `LIGHT` (also default): light events |
| `factcheck-a.js` | `FACTS`, `PRACTITIONER_REVIEW`, `OPENED_HOSTS`, `BLOCKED_HOSTS` |

Ids: scenarios `ab.<cc>.<key>`; events `ab.<cc>.<key>.eNN`; endings `ab.<cc>.<key>.end.<name>`; light events
`ab.<cc>.lt.<name>`; case files `cf.ab-<cc>-<key>-<name>`; desks `<cc>.<desk>`; pathogens `ab-<cc>-<name>`, ids
unique across the pack; flags `ab.<cc>.<key>.<name>`; Taiwan-side flags `tw.f.ab_*`.

## Scenarios

| Id | Title | Place | Fictional pathogen (sim base) | Route to Taiwan | Lands | Continues as |
| --- | --- | --- | --- | --- | --- | --- |
| `ab.jp.onsen` | 雪燈之咳 / Coughs in the Lantern Snow | Nagano hot-spring town | Shiramine virus (sarsx) | ski charter flight | TAO, KHH | `first_flight` |
| `ab.jp.hakucho` | 候鳥的天空 / The Sky Road | Miyazaki poultry belt | avian influenza A(H5N4) (fluh5) | migratory waterfowl | YUN, CHA | `silent_sheds` |
| `ab.jp.obon` | 迎火 / Welcome Fires | Shimane valley at Obon | Okutsu rash fever (measles) | returning exchange students | TXG, TAO | `white_coat` |
| `ab.jp.loop` | 環狀線 / The Loop Line | Tokyo loop railway | Musashino virus (sarsx, overdispersed) | baseball tournament supporters | TPE, NWT | `unnamed` |
| `ab.kr.ward` | 六人病房 / The Six-Bed Room | Gyeonggi and Seoul hospitals | HARS coronavirus (mers) | medical-tourism patient, Gimpo to Songshan | TPE, NWT | `white_coat` |
| `ab.kr.suneung` | 考前三十天 / Thirty Days to the Exam | Seoul cram-school street | Hangang enterovirus (evd68) | concert tour | KHH, TPE | `summer_classroom` |
| `ab.kr.dmz` | 鐵絲網 / The Fence | Gangwon border counties | Imjin fever virus, tick-borne, found during the swine fever boar search (nipah) | birdwatching party and flyway | ILA, TPE | `twenty_one_days` |
| `ab.ph.bagyo` | 風災之後 / After the Storm | Bicol after a typhoon | Tagpuan virus, rodent-borne (plague) | migrant fishing crew | PIF, KHH | `twenty_one_days` |
| `ab.ph.bakuna` | 疫苗 / The Vaccine | a Visayan city | dengue, fictional Sugbo lineage, fictional vaccine DV-4N | Christmas returnee workers | KHH, TNN | `southern_summer` |
| `ab.ph.barko` | 渡輪 / The Ferry | eleven islands, one ferry | cholera, fictional Tala lineage | cruise call | KEE, NWT | `unnamed` |

Every scenario has 25 decision events over three or four acts, two embedded case files, four or five endings (at least
one of them a loss or a bitter draw) and five or six handoff modifiers. Light events: Japan 8, Korea 8, Philippines 9,
each country with one haunted-lodging or haunted-ward gag that has a mundane explanation and one Taiwan easter egg.

## The local command structure

Desks are seats, not characters. An event is addressed to one desk (`event.desk`), and a scenario lists the desks it
uses (`scenario.desks`), from the health centre up to the national headquarters. `DESKS` gives each a trilingual name,
institution and one-line role, and a `level` of `local`, `regional` or `national`.

- Japan: `jp.hc`, `jp.city`, `jp.pref`, `jp.dmat`, `jp.jihs`, `jp.mhlw`, `jp.caicm`, `jp.quarantine`, `jp.maff`.
  The local meter is `request`: the special measures act works by request, and a request wears out with use.
- Korea: `kr.phc`, `kr.hosp`, `kr.eis`, `kr.sido`, `kr.kdca`, `kr.mohw`, `kr.cdsc`, `kr.moe`, `kr.mafra`, `kr.me`, `kr.mnd`.
  The local meter is `priv`: privacy backlash from digital tracing and disclosure. High is bad; people stop testing.
- Philippines: `ph.brgy`, `ph.lgu`, `ph.chd`, `ph.eb`, `ph.ritm`, `ph.doh`, `ph.ndrrmc`, `ph.iatf`, `ph.boq`, `ph.dmw`.
  The local meter is `reach`: how far a measure really gets across the water to the barangay.

Three meters are shared by all three countries: `coord` (centre–local alignment), `front` (frontline load, low is
good) and `share` (outward data sharing, which decides how much Taiwan knows).

## Scenario shape

```
{ id, key, country, cc, difficulty, title, tagline, synopsis,          // texts are { zh, en, ja }
  era: { year, startISO },
  setting: { place, lat, lon, focus: ['JP-20'], spread: ['JP-13', ...] },  // ISO 3166-2 style region codes
  pathogen: { id, base, fictional: true, over, name, agentName, syndrome, desc },
  desks: ['jp.hc', ...], start: { funds, pc, meters, flags },
  acts: [{ id, days: [from, to], title, brief }],
  cine: { opening, handoff },                                           // narration for the two cut-scenes
  events: [{ id, act, desk, tags, urgent, major, festival, when, title, body,
             choices: [{ id, label, hint, cost: { funds, pc }, requires, effects, next }] }],
  scenes: [caseFile, caseFile],                                         // docs/CASEFILE_SCHEMA.md, validated
  endings: [{ id, tone, outcome, priority, when, title, epilogue, taiwan, handoff: { delay, seed, intel, var }, twFlags }],
  handoff: { route: { kind, title, text }, entry: { port, county, second: { county, share, minSeed } },
             taiwan: { scenario, simScenario, overrides, note }, base: { arrivalDay, seed, intel },
             modifiers: [{ id, when, delay, seedMul, intel, county, twFlag, note }], variants } }
```

`toEventDefs(events)` returns `{ defs, locales }`: sim `EventDef`s that pass `sim.validateEventDef`, and flat locale maps
keyed `'zh-TW' | 'en' | 'ja'`. `toEndingDefs` and `toScenarioDef` do the same for endings and the pathogen.

Effects use the sim DSL only. Scenario bookkeeping lives in flags: `ab.act` (current act), `ab.ho.delay`, `ab.ho.seed`,
`ab.ho.intel`, `ab.ho.var` (handoff counters that choices and case-file endings move), and `ab.<cc>.<key>.*` story flags.

## Handoff contract

`resolveHandoff(scenario, { flags, meters, choices, endingId })` is pure and returns

```
{ scenario: 'tw.sc.white_coat', simScenario: 'mers', overrides: { ... },
  arrivalDay, seeds: [{ county: 'TW-TPE', n }], intel, twMeters: { data, intl }, surv, variant, flags: ['tw.f.ab_*'], applied, ending }
```

- `arrivalDay` is the day of the Taiwan phase on which the seeds land (day 0 is the moment Taiwan Command takes over).
  One step of `ab.ho.delay` is two days.
- `seeds` are imported infections by county; one step of `ab.ho.seed` multiplies by 1.35, and a second county opens
  when the seed is large enough.
- `intel` (0–100) starts from the scenario's base, moves with the `share` meter and `ab.ho.intel`, and is translated
  into nudges for the Taiwan `data` and `intl` meters and opening surveillance levels.
- `flags` are Taiwan-side flags such as `tw.f.ab_test_ready`, `tw.f.ab_setting_known`, `tw.f.ab_distrust`. They are
  offered for Taiwan events to read; nothing in the Taiwan pack reads them yet.
- `overrides` are pathogen overrides for the Taiwan sim scenario so that the disease that arrives is the one that left.
  A few keys (`setting`, `archetype`) are hints for the campaign layer, not sim parameters; filter before `createSim`.
- Every ending carries a `taiwan` paragraph that tells the player what Taiwan is about to inherit.

## What the engine and integrator need to supply

1. A runner for the abroad phase: national mode with the home country set (`JPN`, `KOR`, `PHL`) and, ideally, regions
   at prefecture or province level (`setting.focus`, `setting.spread`). With a single-node country the content still
   plays; region codes are then only labels.
2. Act clock: set the flag `ab.act` at each boundary in `acts[].days`; story events are gated on it. Set
   `ab.fest.<id>` when a `CALENDAR` festival is on, if festival-gated events should wait for it.
3. Meters: register the four meters of the country with flag prefix `ab` (`config.meters`), and show the local names.
4. Desks: show `event.desk` as the seat the player is in; the DESKS table has the copy.
5. Case files: play `scenes` at their `act`, and apply their ending effects (`ab.ho.*`, `meter.*`) to the run.
6. Light events: mix `LIGHT` in at low weight and never while the system is overloaded (they are already gated).
7. Handoff: at the ending, call `resolveHandoff`, play `cine.handoff`, start the named Taiwan scenario, and inject
   seeds, flags and meter nudges on `arrivalDay`.
8. The other half of the pack uses its own helper (`shared-b.js`) and may differ in field names; `index.js` should
   normalise rather than assume one shape.

## Verification status

`factcheck-a.js` lists 39 claims: 14 `verified-original`, 8 `secondary`, 17 `unverified`. An independent checking
pass (see `docs/FACTCHECK_ABROAD.md`) read www.who.int, www.mhlw.go.jp, www.jihs.go.jp and www.kdca.go.kr in full
text and papers on PubMed Central. No Philippine institution could be read on an official page (doh.gov.ph answered
with a bot challenge; the gazette and agency hosts are outside the network policy), so the Philippine story text avoids
statutory figures and article numbers. Each unverified row names the page that would settle it. The corrections that
pass asked for (C1, C4, C5, the season of the duck movement in `ab.jp.hakucho`) are applied in the story files.
