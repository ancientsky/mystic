# Abroad pack, part B: Singapore, United States, United Kingdom

Nine scenarios that START in another country. The player first fights the outbreak INSIDE that country from a local
desk, with the local chain of command, and then the pathogen reaches Taiwan by a declared route and the existing Taiwan
Command mode takes over. Part A (Japan, Korea, Philippines) is written separately; this document covers only part B.

Everything here is data. There is no engine change in this pack, and nothing is wired into the game yet: the integrator
builds `src/data/abroad/index.js` and the campaign plugin from the exports listed at the end.

## Files

| Path | What it holds |
| --- | --- |
| `src/data/abroad/shared-b.js` | Authoring DSL, validators, `toAbroadEventDefs`, `pickEnding`, `resolveHandoff`, `caseFile`, `tbl` |
| `src/data/abroad/{sg,us,uk}/structure.js` | `*_FOCUS`, `*_COMMAND` (who decides what, trilingual), `*_INSTITUTIONS`, `*_UNITS` |
| `src/data/abroad/{sg,us,uk}/<scenario>.js` | One scenario each |
| `src/data/abroad/{sg,us,uk}/casefiles.js` | Investigation scenes in the Case File schema |
| `src/data/abroad/{sg,us,uk}/light.js` | Light scenes |
| `src/data/abroad/{sg,us,uk}/index.js` | Named exports for the integrator |
| `src/data/abroad/factcheck-b.js` | Source table, same grades as `src/data/taiwan/factcheck.js` |
| `tests/abroad/b-content.test.mjs`, `b-tone.test.mjs` | 93 tests |

## Counts

| | Singapore | United States | United Kingdom | Total |
| --- | --- | --- | --- | --- |
| Scenarios | 3 | 3 | 3 | 9 |
| Decision events (abroad) | 25 + 25 + 25 | 29 + 26 + 26 | 25 + 25 + 25 | 231 |
| Act curtains (automatic) | 9 | 9 | 9 | 27 |
| Taiwan-phase events | 6 | 10 | 6 | 22 |
| Investigation scenes | 6 | 7 | 6 | 19 |
| Light scenes (+1 ticker each) | 8 | 8 | 8 | 24 |
| Endings | 15 | 15 | 15 | 45 |
| Institutions described | 14 | 15 | 16 | 45 |
| Subnational units | 5 | 7 | 6 | 18 |

Source table (after the independent check in `docs/FACTCHECK_ABROAD.md`): 51 entries. 30 verified-original,
4 verified-extract, 8 secondary, 9 unverified, 0 corrected.

## The scenarios

Every pathogen is a FICTIONAL strain of a real, textbook organism, and every synopsis says so in all three languages.
Biology stays at textbook level. In the chronic wasting disease scenario the crossing to humans is simply a discovered
fact of the fiction; there is no mechanism, and a test bans the vocabulary of enhancement across the whole pack.

| id | Title | Pathogen (fictional) | You are | Route to Taiwan | Taiwan ruleset |
| --- | --- | --- | --- | --- | --- |
| `ab.sc.sg_block_nine` | 九號樓 / Block Nine | Adenovirus "type S" | CDA investigation lead | A repaired ship sails for Kaohsiung (`ship`) | `tw.sc.first_flight` |
| `ab.sc.sg_airside` | 管制區 / Airside | Paramyxovirus "T-29", hidden in haze season | CDA duty director | Transit passengers who never entered Singapore (`transit`) | `tw.sc.first_flight` |
| `ab.sc.sg_stall_seventeen` | 十七號攤 / Stall Seventeen | Salmonella "strain K" in kaya from a central kitchen | CDA and food agency joint lead | Gift boxes by air freight (`cargo`) | `tw.sc.unknown_origin_meat` |
| `ab.sc.us_long_season` | 漫長的獵季 / The Long Season | "CWD-H", chronic wasting disease that has crossed to people | State epidemiologist | Velvet antler and frozen semen (`product`) | `tw.sc.unknown_origin_meat` |
| `ab.sc.us_blue_ribbon` | 藍絲帶 / Blue Ribbon | Influenza A(H1N2)v from a county fair swine barn | State epidemiologist | Engineers on rotation to a fab (`rotation`) | `tw.sc.first_flight` |
| `ab.sc.us_transfer_orders` | 轉院單 / Transfer Orders | Pan-resistant C. auris "clade T" | State healthcare-associated infection lead | A medical repatriation flight (`medevac`) | `tw.sc.white_coat` |
| `ab.sc.uk_winter_pressures` | 冬季壓力 / Winter Pressures | Pneumovirus "N-30" inside an ordinary bad winter | UKHSA regional consultant | Students flying home for Lunar New Year (`flight`) | `tw.sc.first_flight` |
| `ab.sc.uk_hedgerow` | 樹籬 / Hedgerow | M. bovis "lineage H" in farm-gate raw milk | UKHSA regional consultant | Working-holiday volunteers who went home (`returnees`) | `tw.sc.silent_sheds` |
| `ab.sc.uk_freshers` | 新鮮人 / Freshers | Meningococcal "lineage F" in a hall of residence | UKHSA local consultant | A debating team at a world championship in Taipei (`delegation`) | `tw.sc.white_coat` |

The Long Season and Hedgerow run on a WEEKLY clock (`timescale.unit: 'week'`, one engine day standing for a week of
story time) because prion disease and tuberculosis do not move in days.

### The One Health scenario (`us/long-season.js`)

Nine desks, each with a legitimate interest that collides with the others: state health, state wildlife (whose budget
is hunting licences), state agriculture (farmed deer), CDC (present by invitation), APHIS, FDA, a tribal nation
(sovereign; consulted, never overruled in the text), the environment agency (carcass disposal) and county health.
The contradictions rehearsed: who owns a deer; licence revenue against herd reduction; venison donated to food banks;
baiting and feeding bans; "not detected" is not "safe"; a look-back that is years long; carcasses nobody will bury;
interstate movement and exports; a rural economy; and the press nickname. The word "zombie" appears only inside
quotation marks, only in this scenario, and the first communication event corrects it. Patients are never the horror.
A test enforces all three.

The Taiwan phase (six events) is about 農業部, 衛福部 and 環境部 answering the same question three ways, traditional
medicine merchants holding velvet antler of unknown origin, deer farmers, and consumer panic.

## How a scenario is built

```
scenario({ key, country, focus, origin, title, tagline, synopsis, pov,
  pathogen: { fictional: true, name, note, def },      // def passes validateScenarioDef
  timescale, desks, start, acts, objectives,
  events,                                              // E(...) decisions + curtain(...) act changes
  casefiles: ['cf.ab-…'], endings, handoff })
```

* **Desks** are the playable roles. Each points at an institution in `structure.js`; an event's `speaker` is a desk id.
* **Meters** (flags `ab.m.*`, 0–100): `coord` interagency coordination, `local` national–local alignment, `data`
  data sharing, `sector` cooperation of the people affected, `burn` frontline burnout (low is good).
* **Levers** (flags `ab.h.*`): `lead` warning given to Taipei, `export` exported pressure, `know` knowledge handed over.
* **Story flags** `ab.f.<name>` are set by a choice's `sets` and read by endings, objectives and handoff rules. A test
  checks that every flag that is read can be set.
* **Effects** use the engine's ordinary ops. Country variables address the focus country; meters and levers are flag
  arithmetic; `hook:<name>:n` calls the sim hooks that already exist (`source`, `trace`, `ipc`, `care`, …).
* Every decision has two to four choices, at least one free and unconditional, and no two choices with the same effect.
* **Endings**: five per scenario, highest priority whose conditions hold; the last is unconditional. None is a
  clean win everywhere, and Freshers has no triumphant ending at all, because a student dies in its first scene.

## The handoff contract

`resolveHandoff(scenario, flags, endingId)` is pure and returns what the Taiwan phase should start from:

```
{ scenario, ruleset,            // 'tw.sc.*' whose actions, clocks and events continue
  pathogen: { base, def, over },// the abroad pathogen def id, plus overrides for the Taiwan seed
  arrivalDay,                   // base + leadDays × ab.h.lead + rule/ending shifts, clamped
  seeds: [{ county, n }],       // base seeds × exportMul ^ ab.h.export × rule multipliers, plus addSeeds
  knowledge,                    // 0–5 = ab.h.know; each step applies one entry of handoff.knowledge
  meters, surv, flags,          // deltas for Taiwan meters (ly/local/intl/supply/data/burn), surveillance, tw flags
  variant, notes }              // notes: trilingual lines for the handover briefing
```

* `handoff.route` says how it travels and why border screening does not stop it (trilingual; shown at the handover).
* `handoff.rules` tie named choices abroad to Taiwan: a missed ship adds a second port, an untraced shipment adds a
  county, a prepared delegation cuts the seed to a third.
* `handoff.endings` colours the Taiwan phase for every abroad ending.
* `handoff.taiwan.events` are Taiwan-pack events (Taiwan DSL) gated on the flag `ab_<key>`, which `resolveHandoff`
  always includes. Feed them through `toEventDefs(events, { homeScope: 'home' })` with the rest of the Taiwan events.
* Tests assert that more warning delays arrival, that containment shrinks the seed, that each rule changes the result,
  and that the outbreak always arrives. Doing well abroad buys time and knowledge. It never buys immunity.

## Investigation scenes

Nineteen case files in the existing Case File schema (`validateCaseFile(cf, { minEndings: 3 })`): an exhibit table, one
deduction (single, multi or order), one decision, three endings. Ending effects are `{ key, value }` pairs on
`ab.m.*`, `ab.h.*` and `ab.f.*`, to be applied to the abroad scenario's flags by the campaign.

## Light scenes

Eight per country, tagged `light`, free, never touching the epidemic. The joke is on queues, tea, kettles, biscuits,
understatement and weather (UK); tissue packets, lunch queues, air conditioning and acronyms (Singapore); units of
measurement, potlucks, form numbers, deep-fried fair food and time zones (US). A test bans, inside light scenes, any mention of patients,
the dead, faiths, ethnic or national groups, migrants and accents. No real person, party or company appears anywhere
in the pack; a test holds a list.

## Sources

At authoring time only `www.who.int` and `www.ecdc.europa.eu` could be opened. A later independent check
(`docs/FACTCHECK_ABROAD.md`) read gov.uk, cda.gov.sg, moh.gov.sg, usgs.gov and fda.gov and raised those rows; APHIS,
FSIS, CMS, the Singapore statute site and food.gov.uk remain unread. Nothing was invented to fill the gap:
desks are described by function, and scenario events avoid statute numbers, thresholds, alert-level names and dates.
Each institution carries a `status` that matches an entry in `factcheck-b.js`, and `PRACTITIONER_REVIEW` lists the
scenes a practitioner should read (tribal consultation, prion carcass disposal, Taiwan deer farms and velvet antler,
dormitories, badger and compensation policy, meningococcal cluster guidance, speaking with a bereaved family).

## What the engine and campaign need to provide

1. **Focus country.** Abroad events target `t.id == focus` (`SGP`, `USA`, `GBR`) in global mode. With a subnational
   node set built from `*_UNITS`, pass `{ national: true }` to `toAbroadEventDefs` and they address `home`.
2. **Flag arithmetic and numeric flag conditions** (`{ op: 'flag', name, x, add: true }`, `{ flag, op, x }`), as the
   Taiwan pack already uses. Meters start from `AB_METERS[].init` plus `start.meters`; `startFlags(sc)` builds them.
3. **Act clock.** Curtain events are `auto` and fire on `day >= n`; they set `ab.act`. `start.maxDays` ends the phase,
   then `pickEnding(sc, flags)`.
4. **Weekly time step** for the two slow scenarios (or simply read one engine day as a week in the interface).
5. **Pathogen processes** `spillover` and `vehicle` stand in for an animal reservoir and a contaminated product. There
   is no separate animal compartment; herd and wildlife state lives in story flags.
6. **Hospital setting** for `us_transfer_orders` (`setting: 'hospital'`, `susc.mode: 'network'`).
7. **Handoff seeding**: start the Taiwan national game from the `resolveHandoff` result (ruleset, pathogen def with
   overrides, arrival day, county seeds, meter and surveillance deltas, flags), and show `route` and `notes`.
8. **Case file effects** applied to abroad flags when a scene ends.
9. **Light scenes** share one rest flag (`ab.lt.rest`) so they never stack.

## Exports for the integrator

```js
import { SG_FOCUS, SG_COMMAND, SG_INSTITUTIONS, SG_UNITS, SG_SCENARIOS, SG_CASEFILES, SG_LIGHT_EVENTS } from './sg/index.js';
import { US_FOCUS, US_COMMAND, US_INSTITUTIONS, US_UNITS, US_SCENARIOS, US_CASEFILES, US_LIGHT_EVENTS } from './us/index.js';
import { UK_FOCUS, UK_COMMAND, UK_INSTITUTIONS, UK_UNITS, UK_SCENARIOS, UK_CASEFILES, UK_LIGHT_EVENTS } from './uk/index.js';
import { toAbroadEventDefs, validateAbroadScenario, startFlags, pickEnding, resolveHandoff, AB_METERS, AB_LEVERS } from './shared-b.js';
import { FACTCHECK, factsFor, factcheckCounts } from './factcheck-b.js';
```

Individual scenarios are also exported by name (`US_LONG_SEASON`, `UK_HEDGEROW`, …). Part A exports a default object
per country (`{ COUNTRY, DESKS, METERS, CALENDAR, SCENARIOS, LIGHT }`) with its own helpers in `shared-a.js`; the two
halves were written in parallel and the integrator will need a thin adapter between the two shapes.
