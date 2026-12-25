# History bible: case files and historical campaigns

Owner files: `src/data/history/**`, `tests/history/**`. Entry point: `src/data/history/index.js`
(`HISTORY_CASEFILES`, `HISTORY_CAMPAIGNS`, `HISTORY_TEXT`, `FACTCHECK`, validators). Tests check structure,
reachability, clocks, structural variety, the decision events and that the engine accepts and runs each campaign.
**They do not check facts or balance** — facts are listed for review in `src/data/history/factcheck.js` (§6) and
balance is declared per campaign by `campaign.status` (§3).

## 1. Design position

* The player is a composite investigator, never a named real person. Living people and recent officials appear as roles.
* The question is what could be known on that day. Hindsight belongs in the debrief.
* No case is a quiz about the historical outcome. Bad endings follow from plausible decisions, not from villainy.
* Blame is placed on systems. Where a real institution must be named (Heping Hospital), the text sticks to public record.
* `debrief.dramatized` says what was invented. Every epidemic curve in the pack is an illustrative reconstruction unless
  its note says otherwise.

## 2. Case files (29)

World (12): Broad Street 1854, typhoid carrier 1907, Philadelphia parade 1918, Marburg 1967, Legionnaires 1976, Yambuku
1976, smallpox in Somalia 1977, Four Corners 1993, SARS metropole 2003, Ebola 2014, MERS Korea 2015, Diamond Princess 2020.

Taiwan (13): plague 1896, **El Tor cholera 1962**, malaria 1965, polio 1982, hepatitis B 1984, enterovirus 71 1998, Heping
Hospital 2003, H1N1 2009, **first imported H7N9 2013**, ferret-badger rabies 2013, dengue Tainan 2015, airline measles
2018, **naval flotilla 2020**.

Frontline shelf (4): **Kaohsiung dengue 2014**, **hospital cluster January 2021**, **community wave May 2021**,
foodborne poisoning 2024. The three 2020–2021 cases keep institutions and individuals generic, because blame is at stake
in all of them; the cholera, H7N9 and Kaohsiung cases name no private individual either.

### Structure (`casefile.structure`)

Every case declares how its ending is decided, and a test (`tests/history/pack.test.mjs`) forbids two neighbours on the
same shelf from sharing one:

| Value | How the ending is reached | Cases |
|---|---|---|
| `gate` | Accumulated variables are read in a final gate | plague 1896, hepatitis B 1984, H1N1 2009, MERS 2015 |
| `deduction` | One deduction decides it; a wrong answer branches through a penalty node (`wrongTo`) and closes the best ending | cholera 1962, EV71 1998, rabies 2013, measles 2018, Marburg 1967, Four Corners 1993 |
| `threshold` | A variable crossing a threshold visibly opens or closes a branch mid-case | malaria 1965, Heping 2003, H7N9 2013, Kaohsiung 2014, Broad Street 1854, Yambuku 1976, Ebola 2014 |
| `reversal` | A mid-case node invalidates the player's working hypothesis | polio 1982, wave 2021, Legionnaires 1976, Diamond Princess 2020 |
| `clock` | The clock, with an authored `e.timeout` ending, decides whether the good routes are reachable | 1918, Somalia 1977, dengue Tainan 2015, hospital 2021, foodborne 2024 |
| `branching` / `nonlinear` / `retrospective` | Divergent paths; a frame set after the events; a reconstruction of a past night | typhoid 1907; fleet 2020; SARS metropole 2003 |

### Clocks

Six cases have one. In each, the slowest routes now exceed the budget and reach an authored `e.timeout` ending, while at
least one good ending still fits:

| Case | Budget | Slowest route | Timeout ending |
|---|---|---|---|
| 1918 parade | 10 days | 17 | `e.timeout` "The Day It Became Certain" |
| Somalia 1977 | 9 days | 12 | "The Incubation Period Finished First" |
| dengue Tainan 2015 | 9 days | 11 | "The Time of One Generation of Mosquitoes" |
| measles 2018 | 12 days | 17 | "The Incubation Period Is Over" |
| hospital 2021 | 14 days | 15 | "The Time Ran Out First" |
| foodborne 2024 | 7 days | 8 | "The Specimens Are Gone" |

`src/data/history/validate.js` models the clock the same way `src/casefile/engine.js` does (`timeoutTarget`), so the
validator and the engine agree about which nodes are reachable.

## 3. Campaign format

Each entry holds the narrative draft (`title`, `briefing`, `pathogen`, `origin`, `eraRules`, `victory`,
`historicalOutcome`, `beats`) plus `sim`, a fragment for `createGame(world, { seed, ...campaign.sim })`.

| Field | Used by the engine today? |
|---|---|
| `sim.scenario`, `sim.era` (deny lists, travel, information, health, baselines) | Yes |
| `sim.era.scriptedBeats` | Yes. Each beat is a dated notice whose `effects` fire its decision event the next day (`{op:'trigger'}`) |
| `sim.extraEvents` | Yes. One `EventDef` per beat (weight 0, `once`, `major`), built by `src/data/history/events.js` and accepted by `validateEventDef` |
| `beats[].choices[].effects` | Yes, through `HINT_OPS` in `events.js`: every advisory key maps to a named sim hook, a meter, political capital, income or a flag. `unmappedHints()` is empty |
| `eraRules.weakened`, `eraRules.special`, `eraRules.needsNewAction` | **No** |
| `victory` | **No.** Prose; needs objective definitions |
| `historicalOutcome.numeric` | Partly. deaths/cases/days are passed on; `low`/`high`, `casesLow`/`casesHigh` and `basis` are for the AAR |
| `campaign.status` | `'playable'` only where a scripted strategy has been run to a non-degenerate end; otherwise `'draft'` |

`trigger.day` counts from `origin.startDate`. Beats with a negative day (Taiwan 2021) belong in a prologue and are left
out of `scriptedBeats`. Many trigger days were converted from calendar dates or set for pacing; none is evidence.

`disp` follows the engine (larger = more superspreading); it is not the negative-binomial k.

### Decision events

`buildCampaignEvents(campaign)` turns each beat with two or more choices into an `EventDef` (id
`<campaign>.<beat>`, keys `hist.<campaign>.<beat>.title|body|<choiceId>`) and a scripted beat that triggers it one day
later. All 105 beats convert; `state.xevSkipped` is empty for every campaign. Choice effects are small and conservative:
`{op:'sim', hook}` for control, detection, care, panic, solidarity and wasted effort; `{op:'add'}` for the four meters;
`{op:'income'}` for economic damage; `{op:'flag'}` for preparedness left behind. `cost: 'high'|'medium'|'low'` becomes
funds and political capital, never on the one choice that must be free.

**Text is not wired into the UI.** The engine takes i18n keys for events, so `src/data/history/text.js` exports
`HISTORY_TEXT` (422 keys, trilingual). The i18n owner has to merge it into the locale files; until then the events fire
with untranslated keys.

### Calibration warning

The `era` numbers in `campaigns.js` are design estimates on the engine's scales, not historical measurements.

Round 2 ran every campaign with a sensible scripted strategy (`sensibleBot` for global campaigns,
`playNational(..., 'eliminate')` for national ones). Six are marked `status: 'playable'`: all their beats fire, the run
reaches the historical span, and the outcome is neither zero nor catastrophic — `camp.flu1918`, `camp.flu1957`,
`camp.h1n12009`, `camp.tw.sars2003`, `camp.tw.dengue.2015`, `camp.tw.covid.2021`. The other eight stay `draft` for
named reasons: the game ends before the later beats (`camp.flu1968`, `camp.smallpox1967`, `camp.ebola2014`,
`camp.tw.h1n1.2009`), the outcome is far worse than history (`camp.sars2003` ~95,000 deaths against 774;
`camp.tw.ev71.1998` ~1,200 against 78), far easier than history (`camp.merskorea2015`, one death against 36–39), or the
last beat is never reached inside the engine's day limit (`camp.covid2019`). Even in the playable six the toll differs
from history by a wide margin in places; the AAR must not read as a score. Balance is a later pass.

## 4. Era gating

1. **Unavailable** means absent from the menu, with a period-appropriate reason, not a greyed-out modern tool.
2. **Weakened** means present but slower or dearer. The engine has only global multipliers; per-action ones are needed.
3. **Information speed** is the strongest period signal: 1918 should feel blind because reports are late, few and censored.
4. **Travel** scales with era. In 1918 air is near zero and troop movement by sea dominates.
5. **Institutions** also have dates. No PHEIC before the 2005 IHR took effect (2007).

### What each campaign needs from the sim

| Campaign | Mode | Needs |
|---|---|---|
| `camp.flu1918` | global | Three waves, young-adult mortality (the engine's age curve cannot express a W shape), censorship, ship and troop travel |
| `camp.flu1957`, `camp.flu1968` | global | Vaccine race against the wave; second-season severity |
| `camp.smallpox1967` | global | Ring vaccination, reward for reporting, multi-year pacing, eradication win and certification |
| `camp.sars2003` | global | Superspreading events, hospital amplifier, late-disclosure penalty |
| `camp.h1n12009` | global | Uncertain severity, vaccine allocation and equity, adverse-event news |
| `camp.ebola2014` | regional draft, runs as global | A regional mode, community trust, safe burial, health-worker mortality, ring trial |
| `camp.merskorea2015` | national | Real national content for Korea: hospital-only spread, hospital shopping, naming hospitals |
| `camp.covid2019` | global | Variants, mask shortage, vaccine equity, long-term burden |
| `camp.tw.sars2003` | national | Hospital zoning, sealing a hospital and its consequences, isolation-bed construction |
| `camp.tw.ev71.1998` | national | Paediatric ICU network, class suspension, building surveillance from zero |
| `camp.tw.h1n1.2009` | national | Domestic vaccine timing, class-suspension rule, adverse-event media dynamics |
| `camp.tw.dengue.2015` | national | Source reduction, chemical control, community mobilisation, vacant properties, winter window |
| `camp.tw.covid.2021` | national | Backlog correction, long-term care, testing access, vaccine scarcity |

## 5. "History versus you"

* Show three columns: history, this run, and the unmitigated shadow run.
* Always print the range and the counting basis. Compare like with like: confirmed deaths, probable cases and excess
  mortality are different quantities.
* Where `numeric` is `null`, show "no comparable figure", never zero.
* For COVID-19, deaths are WHO excess-mortality estimates for 2020–2021, while the campaign runs to 2023: label it.
* Do not write "you saved N lives" against a historical toll. Say the run ended higher or lower, under a simplified model.
* Close with one paragraph on what people then did not have.

## 6. Facts for expert review

The machine-readable list is `src/data/history/factcheck.js` (`FACTCHECK`: `{ caseId, field, claim, confidence, note }`,
94 entries at the time of writing; `factcheckSummary()` counts them, `FACTCHECK_UNVERIFIED` filters the memory-only
ones). A test requires every historical and frontline case to have at least one entry. Read that file rather than this
section when checking facts; what follows is the shape of it.

| Confidence | Meaning | Count |
|---|---|---|
| `verified` | Checked against a primary or authoritative source while writing | 15 |
| `secondary` | From a review, an encyclopaedia, a news report or a search summary of a primary source | 68 |
| `memory` | Written from recollection, not re-checked — **verify before publication** | 11 |

### How disagreement is handled

Where sources disagree the text gives a range and names the counting basis, in the prose and in
`historicalOutcome.numeric` (`low`, `high`, `casesLow`, `casesHigh`, `basis`). Examples now carrying ranges: Heping
Hospital (57–137 cases, 7–26 deaths, by counting basis), MERS Korea (36–39 deaths), SARS 2003 (8,096/774 revised versus
8,439/812 contemporary), 1957 (0.7–1.5 million, or 1–4 million on older WHO figures), 1968 (1–4 million), 2009
(123,000–203,000 respiratory, or 151,700–575,400 including non-respiratory), Taiwan 2003 (346–671 cases, 37–181 deaths),
Taiwan H1N1 (44–50 deaths), dengue 2015 (43,419–43,784 cases, 209–218 deaths), Kaohsiung 2014 (~15,000 of ~15,700),
hospital cluster 2021 (isolation 2,900→4,100 over days), West Africa Ebola (28,616–28,652 cases, 11,310–11,325 deaths).

### Still unverified (the `memory` entries)

The 1982 polio reversal premise (record quality versus dose failure); the H7N9 patient's survival; the Kaohsiung DHF
figure of 55 cases/6 deaths as at October 2014; early Philadelphia counts before the parade; the Broad Street factory
counts; the "five syringes" of Yambuku (dropped from the text); the measles contact total of ~4,600 (kept only as an
ending title); the WHO COVID excess-mortality interval; the 2009 Dawood range; the 2024 foodborne citation's venue; and
two Taiwan dates that the text therefore does not state (the 2013 live-poultry slaughter ban, the nationwide move to
level three in May 2021).

### Citations

Journal volume and page numbers have been stripped throughout `src/data/history/**`: citations now carry author, title,
journal and year only, because the volume/page details were written from memory. Author names that could not be
confirmed were dropped (for example the H7N9 Eurosurveillance report is cited to Taiwan CDC).

### Deliberate departures

* The class-suspension rule appears in May in the H1N1 case; it dates from September 2009.
* The H1N1 post-vaccination death is a fictional high-school student, declared in the debrief.
* The rabies case opens with a graduate student retesting preserved specimens; this is dramatized.
* The 1962 cholera case is told from a review a year later; the 2020 fleet case from the inquiry afterwards. Both frames
  are inventions, declared in `debrief.dramatized`.
* Clock budgets, node time costs and ending conditions are game design everywhere, and do not reproduce real timelines.

### Language review

Japanese and zh-TW have had no native-speaker or professional review.
