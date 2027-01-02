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
  its note says otherwise (the May 2021 curve is rebuilt from daily announcements).

## 2. Case files (42)

World (23): Broad Street 1854, typhoid carrier 1907, Philadelphia parade 1918, **Minamata disease 1956**, **kuru among the Fore 1957**, Marburg 1967, Legionnaires 1976, Yambuku
1976, smallpox in Somalia 1977, **L-tryptophan in the United States 1989**, **tap water in Milwaukee 1993**, Four Corners 1993, **raspberries in North America 1996**, **West Nile virus in New York 1999**, SARS metropole 2003, **Nipah virus in Bangladesh 2004**, **peanut butter in the United States 2008**, **sprouts in Germany 2011**, Ebola 2014, MERS Korea 2015, **lung injury from vaping in the United States 2019**, Diamond Princess 2020, **Andes virus cruise 2026**.

Taiwan (15): plague 1896, **El Tor cholera 1962**, malaria 1965, polio 1982, hepatitis B 1984, enterovirus 71 1998, Heping
Hospital 2003, H1N1 2009, **first imported H7N9 2013**, ferret-badger rabies 2013, dengue Tainan 2015, airline measles
2018, **naval flotilla 2020**, **the Andes virus contact in Taiwan 2026**, **reading the Urumqi MERS sequences 2026**.

Frontline shelf (4): **Kaohsiung dengue 2014**, **hospital cluster January 2021**, **community wave May 2021**,
foodborne poisoning 2024. The three 2020–2021 cases keep institutions and individuals generic, because blame is at stake
in all of them; the cholera, H7N9 and Kaohsiung cases name no private individual either.

**Andes virus, 2026** (`cf.andes-voyage-2026`, `cf.tw-andes-traveller-2026`). The ship, its operator, the patients and the
traveller are never named, and the traveller's nationality is left out. The source of the first infection was still open at
the end of 2026: check for newer studies before changing `x.source` or `d.origin`. The voyage is the first case that travels:
its scenes carry `at` and the camera follows (docs/CASEFILE_SCHEMA.md). Its choices award no `points`: with this many of them
the play-test (`explore`) would pass its state cap. There is no engine campaign for this outbreak, because the simulation
fades out at such small numbers (see the Korean replay below).

**Urumqi MERS cluster, 2026** (`cf.tw-genome-reading-2026`). Everything on the Taiwan side is invented: there was no
Taiwanese case, and the player, the journalist and the press conference are composites. The three patients in Urumqi are
real private people, so the case file uses only what WHO published (2026-DON639) and adds nothing they said or did. The
arithmetic of the case — 99.87% over 30,118 nucleotides, about 39 differences, 13 to 13.7 substitutions a year, 2.85 to
3.00 years — comes from a public phylogenetic analysis and is an estimate: open the source before quoting it, and check
whether the three sequences have since been released, because the whole case turns on their still being unpublished.

**Milwaukee, Cryptosporidium in tap water, 1993** (`cf.milwaukee-water-1993`). Written from a compilation the owner supplied, checked
against Proctor 1998, Corso 2003, the abstracts of the main papers and local histories. Two threads: "it passes" (against which
ruler?) and things kept in a freezer (ice, blood, isolates). The clock counts hours from 8 am on 5 April and stops at the boil-water
notice; the pace nearest to the record is 60 of 84 hours (a test holds it), but the hours are the game's, not history's. Mayor,
officials, companies, patients and plant staff are unnamed, and nobody is made the villain: the water met the rules of its day. Never
say where the oocysts entered the lake, and give no single death toll: sources run from 50 to more than 100. The 1993 state limit
was not found as a number, so that ruler is only a stamp. A quick telephone survey is reported differently by two sources and is
left out. Most days of the turbidity line and the order of the calls are illustrative. Taipei in August 2015 is real in its turbidity
and advice; the caller, the mother and her freezer are fiction, and no Cryptosporidium outbreak there is claimed.

**United States, lung injury linked to vaping, 2019** (`cf.evali-usa-2019`). Written from a compilation the owner supplied, checked
against the MMWR reports, the two laboratory papers and the archived CDC page. The question is who is in the room when it is asked: the
same people give other answers alone, and the brand, the contents and the source sort them into different piles. `trust` opens what
people tell you, `keep` counts specimens saved, `say` counts plain and timely warnings, and `alone` is the last boy, asked without his
father. The rules: the brand named most often stays "the favourite box", and no real person is named; patients, the young and the dead are
never joked about, nor is anybody who used THC (the jokes belong to the coffee machine, the two refrigerators and the dog on the
conference call); never write that vitamin E acetate was the only cause, nor that vaping without it is safe; always keep the advice not to
go back to cigarettes; no outbreak of this kind in Taiwan is claimed, and no way of making or cutting a cartridge is described. Dots stand
for published counts, and their places mean nothing. Resting on the compilation alone, and flagged: that the Ohio study began in 2015.
Left out because the report disagrees with itself: the Utah share. Most sources were read through a summarising fetch.

**Minamata, methylmercury, 1956 to 1970** (`cf.minamata-japan-1956`). Written from a compilation the owner supplied, checked against the
survey of 1956 (republished 2020), the official lesson report and a European review. The first case about pollution rather than a germ. The
question is how much must be proved before anybody says stop. `fish` (on screen as "Bay fish", per cent of homes) is a reading for an invented
village: never present it as data, and never let a choice change the real count or the twelve years. The rules: nobody real is named, and
the factory is only "the factory"; patients, children and the cats in the experiments are never joked about and no suffering is described
(the jokes belong to the rubber stamp, the office cat and the harbour cat); no official is shown to have known of cat 400; do not say that
people were told their hair results; say "certified", not "total", for 3,001. Sources differ on the day cat 400 fell ill (6 or 7 October
1959), on the day in July 1959, and on the count for 1956 (52 in the survey, 54 in the compilation). Resting on the compilation alone, and
flagged: the two patients of the year before, the ban on clams without a known cause, the 70-day half-life. The advice on fish is dated
2017 and sends readers to the authority.

**Papua New Guinea, kuru, 1957 to 2012** (`cf.kuru-fore-1957`). Written from a compilation the owner supplied, checked against the
retrospectives of 2008 and later papers. The frame is fiction: a blood centre physician in Taipei in 2023, two notebooks, a physician,
an anthropologist, and the boy who carries the bag and grows up to be "the one who brings word". No real researcher is named, and the two
leads stand for none. The rules for this case: the funerary custom is told once, by a woman who held it, in a few plain sentences and with
its reasons (love, grief); no remains are ever described or drawn; the usual word appears only where the case shows the harm it does; jokes
land on the visitors (boots, forms, accounts), never on patients, mourners or beliefs. Do not say that kuru came from sheep, that anybody
knew the custom caused kuru when it stopped, or that genes caused it. Sources differ on the age at which boys left their mothers (6 to 10).
Resting on the compilation alone, and flagged: 66 deaths in 1987 to 1995, the age marks for 1974 and 1999, the Fore share above 80%, and
the donors named in 1966. Donor rules change: the case dates its rule to 2023 and sends readers to the blood centre.

**New York, West Nile virus, 1999** (`cf.west-nile-newyork-1999`). Written from a compilation the owner supplied, checked against the
GAO review, MMWR, Eidson, Trock and Nasci 2001 and the abstracts of Nash and Mostashari. Two sentences run through it: "that is not
ours" and "a coincidence"; the last act in Tainan is there to show that a coincidence can be real once somebody has checked. `sle`
is how much the name St. Louis still holds (the gauge in the bar), a device of the game and not a measurement; `link` counts what
reached the desk that needed it. Nobody is named, neither the doctor in Queens nor the pathologist at the zoo, and no agency is made
the villain: each was right about its own sheet. Never say how the virus reached New York or that it was released. Do not claim that
earlier exchange would have saved a given number of people. The light table shows data that were complete only weeks later, the bars
of the panel are illustrative, and the first panel's exact list was not found. What happened from 21 to 24 September rests partly on
the compilation. The Tainan coda is fiction throughout: West Nile has never caused a case in Taiwan.

**Bangladesh, Nipah virus, 2004 to 2010** (`cf.nipah-bangladesh-2004`). A case file, not an engine campaign: the route is a cup of
raw date palm sap, and what matters is who will tell you about it. Three outbreaks of one virus gave three answers (Rajbari:
climbing trees and contact; Faridpur: person to person; Tangail: sap). The player is an invented Taiwanese investigator; no source
mentions anyone from Taiwan. `trust` is on screen and opens the yard and the collector's story at 70 and the best ending at 80.
That people speak only when trusted is the game's design, not a finding. Patients, families, the religious leader and the
collectors stay unnamed, and no faith is described: keep it so. Three things must not be overstated: no sap was ever tested in
Tangail; swabs show genetic material, not living virus; the skirt trial measured bats, not illness. The curves, the
camera picture and the times of visits are illustrative, the totals are published. Nahar 2013 and 2017 and Blum 2009 could
not be opened; see `factcheck.js`.

**Germany, E. coli O104:H4, 2011** (`cf.sprouts-germany-2011`). A case file, not an engine campaign: the source is food, and the
engine spreads disease between people. The case turns on recall bias. Patients did not remember a garnish, so the first study
pointed at tomatoes, cucumbers and lettuce, and recipes and delivery notes did what memory could not. The player is an invented
Taiwanese trainee; no source mentions anyone from Taiwan on the German team. The farm, restaurant, importer, packager and
exporter are never named. The strain was never found on the seeds and Egypt rejected the finding, so the text says "most likely"
and never "proven". No daily curve is shown, because no day-by-day figures were found to quote. Choices award no `points`.

**North America, Cyclospora on raspberries, 1996** (`cf.raspberries-northamerica-1996`). Written from a compilation the owner
supplied, checked against the CDC weekly reports and the papers. Where the sprout case is about memory, this one is about the
comparison group: 95 people next door who ate the same strawberries and were well. The middle act is a hub (`n.board`, flags
`wa` to `wd`, counter `left`), so a run sees three leads of four. Never say the contamination route is known, or that the
parasite was found on the fruit in 1996. The cluster without raspberries (Ottawa) and the odd figures of Quebec stay in. Guatemala
is named because the public record does; the text also gives its growers and its children a voice. The coda in Kaohsiung in 2026
is invented and the traveller tests negative, because Taiwan CDC reported no cases. The New England Journal paper could not be
opened: totals come from a CDC journal, and fact-check notes say which details rest on the compilation alone.

**United States, Salmonella in peanut butter, 2008** (`cf.peanut-usa-2008`). Written from a compilation the owner supplied, checked
against the CDC weekly report and final page, FDA testimony and guidance, CIDRAP and the Department of Justice. The theme is the
second test: investigators test again in order to know more, the company tested again in order to be rid of a result. The clock
counts days from the nursing home's call; the historical pace is 18 of 26 days (a test holds it). Company, brands, institutions and
defendants are never named, and the charges did not include illness or death: keep that sentence. Say "may have contributed to nine
deaths". The coda in Taichung in 2026 is fiction. The journal paper and the MinnPost article could not be opened; fact-check notes
say which details rest on the compilation alone.

**United States, L-tryptophan and the eosinophilia-myalgia syndrome, 1989** (`cf.tryptophan-usa-1989`). Written from a compilation the
owner supplied, checked against the CDC weekly reports and journal abstracts. The theme is one question, "Anything else?", put to a
patient, a label, a supply chain, a chromatogram and finally the player's own mother; the best ending needs it asked four times of five.
The reversal is the trace that finds no common importer or tablet maker, because the common source sits one layer higher. Never say
that genetic engineering caused the outbreak, nor that it did not: two process changes overlapped and the mechanism is unsettled.
"Cause or marker" is the wording for the peak. The manufacturer, brands, doctors, reporter and psychiatrist are unnamed. The coda in
Tainan uses the public record of the 2024 red yeast rice recall; the bureau, the mother and her bottles are fiction, and the text says
that the two events share only an unexpected peak. Newspaper details rest on the compilation alone, as the fact-check notes say.

### Structure (`casefile.structure`)

Every case declares how its ending is decided, and a test (`tests/history/pack.test.mjs`) forbids two neighbours on the
same shelf from sharing one:

| Value | How the ending is reached | Cases |
|---|---|---|
| `gate` | Accumulated variables are read in a final gate | plague 1896, hepatitis B 1984, H1N1 2009, MERS 2015, Andes voyage 2026 |
| `deduction` | One deduction decides it; a wrong answer branches through a penalty node (`wrongTo`) and closes the best ending | cholera 1962, EV71 1998, rabies 2013, measles 2018, Marburg 1967, Four Corners 1993 |
| `threshold` | A variable crossing a threshold visibly opens or closes a branch mid-case | malaria 1965, Heping 2003, H7N9 2013, Kaohsiung 2014, Broad Street 1854, Yambuku 1976, Ebola 2014, Andes contact in Taiwan 2026, Nipah in Bangladesh 2004, Minamata 1956, EVALI 2019 |
| `reversal` | A mid-case node invalidates the player's working hypothesis | polio 1982, wave 2021, Legionnaires 1976, Diamond Princess 2020, sprouts in Germany 2011, L-tryptophan 1989, West Nile in New York 1999 |
| `clock` | The clock, with an authored `e.timeout` ending, decides whether the good routes are reachable | 1918, Somalia 1977, dengue Tainan 2015, hospital 2021, foodborne 2024, peanut butter 2008, Milwaukee 1993 |
| `branching` / `nonlinear` / `retrospective` | Divergent paths; a frame set after the events; a reconstruction of a past night | typhoid 1907; fleet 2020, raspberries 1996 (a hub: three leads of four); SARS metropole 2003, kuru 1957 (two notebooks opened in 2023) |

### Clocks

Seven cases have one. In each, the slowest routes now exceed the budget and reach an authored `e.timeout` ending, while at
least one good ending still fits:

| Case | Budget | Slowest route | Timeout ending |
|---|---|---|---|
| 1918 parade | 10 days | 17 | `e.timeout` "The Day It Became Certain" |
| Somalia 1977 | 9 days | 12 | "The Incubation Period Finished First" |
| dengue Tainan 2015 | 9 days | 11 | "The Time of One Generation of Mosquitoes" |
| measles 2018 | 12 days | 17 | "The Incubation Period Is Over" |
| hospital 2021 | 14 days | 15 | "The Time Ran Out First" |
| foodborne 2024 | 7 days | 8 | "The Specimens Are Gone" |
| peanut butter 2008 | 26 days | 33 | "The Next Tub" |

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
| `historicalOutcome.numeric` | Partly. deaths/cases/days are passed on; `low`/`high`, `casesLow`/`casesHigh` and `basis` are for the AAR. `basis` is English; **`basisText` `{zh,en,ja}` is what players should see**. Source: `basis.js` |
| `historicalPolicy`, `targetBand` | Not at run time. Data for calibration tests, see "Replaying history" below |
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

`src/data/history/text.js` exports the matching strings as `HISTORY_TEXT` (trilingual), which the campaign UI consumes.

### Calibration warning

The `era` numbers in `campaigns.js` are design estimates on the engine's scales, not historical measurements.

`status` still reflects the round 2 runs with a sensible scripted strategy. It has not been changed in round 3.

### Replaying history (`historicalPolicy`, `targetBand`)

`campaign.historicalPolicy` (`policy.js`) is `{ steps, choices, gaps }`:

* `steps`: `{ day, action: { type, ...params }, evidence, note }`, sorted by day, in the vocabulary of `docs/SIM_API.md`.
  `documented` means the measure and its date have a source; the engine action is the nearest equivalent. `approximate`
  means the day, level or mapping is our reading, often from general knowledge. **Do not quote approximate dates.**
* `choices`: `{ beatId: choiceId }`, the option taken in history. Beats without an entry had no single historical answer.
* `gaps`: measures the engine cannot express. They are listed, not faked.

Replay rule: give each order on its day; if it is refused for a passing reason, retry daily for 21 days, then report it.

`campaign.targetBand` (`basis.js`) is `{ untilDay, widen, deaths: {low, high, count}, cases: {low, high, count} | null, basis }`.
`low`/`high` are the published range divided and multiplied by `widen`, a **design tolerance** for run-to-run variation,
not evidence. `count` names the engine total to compare: `actual` for modelled or excess deaths, `reported` for deaths or
cases among notified cases, `infections` for estimated infections. Smallpox has `deaths: null` and a band in `days`.

Replay of the scripts, three seeds, officer difficulty, against the working-tree engine during round 3 (the engine was
being recalibrated at the time, so treat this as a snapshot):

| Campaign | Deaths: band → runs | Cases: band → runs | Reading |
|---|---|---|---|
| `camp.flu1918` | 17M–100M → 60M, 68M, 65M | infections 333M–750M → 1.6, 1.8, 1.7 billion | deaths in band, two to three times too many infections |
| `camp.flu1957` | 0.7M–4M → 1.4M, 1.7M, 1.6M | no figure | in band |
| `camp.flu1968` | 0.67M–6M → 0.92M, 0.93M, 0.92M | no figure | in band |
| `camp.smallpox1967` | must end day 3,350–4,550 → 339, 354, 193 | no figure | transmission ends about ten years early |
| `camp.sars2003` | 387–1,624 → 1,949, 575, 402 | 4,048–16,878 → 6,532, 2,497, 2,028 | right order of magnitude, wide spread |
| `camp.h1n12009` | 123,000–575,400 → 237,000, 215,000, 175,000 | no figure | in band |
| `camp.ebola2014` | 5,655–22,650 → 4,843, 27,733, 33,806 | 14,308–57,304 → 4,544, 38,975, 44,440 | brackets the deaths, none inside |
| `camp.merskorea2015` | rebuilt later, see "Korea 2015" below | | in band |
| `camp.covid2019` | 8.9M–24.9M → 54M, 54M, 54M | no figure | about 3.6 times the estimate |
| `camp.tw.sars2003` | 25–272 → 1, 154, 10 | 231–1,002 → 1, 643, 64 | chance decides; one in band |
| `camp.tw.ev71.1998` | 39–156 → 66, 79, 75 | no figure | in band |
| `camp.tw.h1n1.2009` | 22–100 → 2,372, 1,809, 1,649 | no figure | far too severe |
| `camp.tw.dengue.2015` | 139–342 → 253, 229, 255 (rerun in round 4) | 29,189–65,676 → 29,918, 30,423, 30,389 | in band on both |
| `camp.tw.covid.2021` | 547–1,230 → 386, 676, 460 | 9,197–20,693 → 8,194, 15,586, 9,735 | close, slightly low |

In national mode read the totals from `summarize().national` (home only); `summarize().infections` is worldwide.

Three seeds are too few to accept or reject a calibration; use at least twenty and test the median and the spread.

### What this needs from the engine

1. **A scripted detection date.** Several historical orders are refused with `need_detection` when chance delays detection.
   In Korea the briefing of 7 June 2015 is refused although the first case had been confirmed eighteen days earlier.
2. **Vaccines without sequencing** for 1957, 1968 and 2009. `vx.inact` requires `gen.seq`; the scripts rely on
   `era.baseline.vaccine` instead.
3. **A nationwide `vax.campaign`** in national mode; it acts on one county at a time.
4. **Quarantine of travellers without a cut in travel volume** (Taiwan, April to July 2003).
5. **A mandate that survives doing what was done.** The scripts for 1957, 1968 and 2009 end as `dismissed` on the last day
   of the record. That does not distort the toll, but the debrief should not present it as history's verdict.

### What each draft still needs

| Campaign | Still blocking |
|---|---|
| `camp.flu1968` | Nothing found in the replay: toll in band, all six beats reached. Confirm with more seeds and with the sensible strategy, then promote |
| `camp.smallpox1967` | Endemic persistence: smallpox must last until surveillance and containment end it, about ten years. Two or three of six beats are reached |
| `camp.sars2003` | Narrower spread between runs, confirmed with more seeds. All beats are reached |
| `camp.ebola2014` | Narrower spread; one run in three ends (day 587) before the last beat at day 620 |
| `camp.covid2019` | Toll about a third of the present one; the last beat (day 1240) must be reachable. Not replayed beyond day 756 |
| `camp.tw.ev71.1998` | Toll in band; the run ends around day 287, before the last beat at day 300 |
| `camp.tw.h1n1.2009` | Severity about 20 to 50 times too high in this replay; the last beat (day 400) is missed in one run of three |

### Korea 2015 (`campaigns/korea-mers.js`)

The long-form replay: nineteen chapters over 83 days, day 0 = 20 May 2015 (first confirmation), played from Korea on its
six regions with the neutral wording of the abroad campaign.

- **Clusters follow decisions.** The recorded clusters (first hospital, Daejeon, the emergency room, later chains) are era
  pulses. A pulse with `by: '<flag>'` is scaled in the player's line by a story flag (100 = prevented, negative = larger);
  the no-action line always gets the recorded size. Choices write flags with hints of the form `'flag:mers.er': 30`.
- **Replay of what was done** (five seeds): 154–175 reported cases and 28–40 reported deaths against 186 and 38. The most
  careful choices end near 40–70 cases, the worst double the deaths of the careful ones or more.
- **Named endings** (`endings`, `coda`): eight, told by accumulated flags and the share of the no-action toll. The verdict
  against the record is shown unchanged on the next page. The endings' scenes are invented, except the case of 2018.
- **Invented**: every option history did not take, the desk, the nurse, the intern, all quoted remarks, and the size of the
  dialysis cluster (in reality none followed; the pulse stands for what the unit risked).
- **Not named on purpose**: hospitals, the village, the mayor, clinicians and patients.
- **Sources** were read partly through search extracts and summaries: see the `grade` of each row in `factcheck.js`.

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
| `camp.merskorea2015` | national | Done: played on the Korean focus world, clusters scaled by decisions |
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

The machine-readable list is `src/data/history/factcheck.js` (`FACTCHECK`:
`{ caseId, field, claim, claimText: {zh,en,ja}, confidence, grade, note, urls }`). Players should be shown `claimText`; `note` is
for reviewers and stays in English. `factcheckSummary()` counts the entries.

`confidence` has three values, for existing consumers. `grade` (round 4) splits `verified` in two.

| `grade` | `confidence` | Meaning | Round 3 | Now |
|---|---|---|---|---|
| `verified-original` | `verified` | The whole claim was read on the authority's page, in the paper, or in its official abstract | 0 | 63 |
| `verified-extract` | `verified` | Matches the authority's page only as quoted by a web search; the page could not be opened | 80 | 27 |
| `secondary` | `secondary` | News, encyclopaedia or retrospective, or a page covering part of the claim | 26 | 24 |
| `memory` | `memory` | Not confirmed | 4 | 1 |
| Total | | | 110 | 115 |

A claim with several parts takes the grade of its weakest part, and `note` says which part was read. Five mixed claims
were split in two, which is why the total grew.

**How the originals were opened.** WHO, ECDC and Taiwan CDC pages directly. PubMed Central shows automated readers a
captcha, which was left alone; its papers were read through NCBI's own machine interface (OAI-PMH, on the same host), in
full where the licence allows it and otherwise as the official abstract. An abstract counts as an original only when the
claim is in it.

**What could not be opened**, and so stays at `verified-extract`: US CDC (it refuses automated readers) including
Emerging Infectious Diseases and MMWR where PMC has no copy; Taiwan CDC PDFs, whose downloads come from another host
(`sacdctwnprddata01.blob.core.windows.net`); the Ministry of Health and Welfare, the Executive Yuan and WHO IRIS.
A reviewer should open those links before a figure is quoted in print.

### Corrected in round 4

In the game text (all three languages):

* Dengue 2015: 228 deaths for the year (Taiwan CDC). The 204 and 209 used before were running totals of December with
  reviews pending; 218 comes from a later study. Changed in `basis.js`, the campaign outcome and the Tainan debrief.
* H7N9: the debrief now says that Taiwan CDC's release calls the positive specimen sputum, not an endotracheal aspirate.

In the replay scripts (`policy.js`): the Beijing school suspension is documented (23 April 2003); typhoon evacuees, not
health workers, were first in line for the H1N1 vaccine; the MERS hospital list has a competing date, 5 June.

In the fact-check list only:

* Two pages did not support their claims and were replaced: the measles case page (a different patient) and the Ebola
  trial page (no starting date). The WHO page of 5 July 2003 does not contain the totals 8,439 and 812.
* Quarantine in 2003: the later paper counts 151,270 people, not 151,460.
* Hoping Hospital: 116 cases and 10 deaths describe the chain of transmission it set off, not the hospital alone.
* Four Corners: the Navajo people objected to the first name, not only elders.
* 1962: the claim is narrowed to Japan's import ban; no source was found for travel restrictions.

Confirmed on Taiwan CDC releases: the live-poultry slaughter ban from 17 May 2013 (release of 14 May 2013) and the
nationwide level three from 19 May 2021 (release of 19 May 2021).

### Corrected in round 3

* 15 May 2021, not 14 May, was the day with 180 local cases (14 May had 29).
* Taiwan had about a hundred local cases before that wave, not about a thousand.
* Plague re-entered Taiwan in 1946 (14 cases); the text said there was none after 1917.
* The 346 cases and 73 deaths of SARS in Taiwan are the figures *after* laboratory review; the low and high values were
  labelled the wrong way round.
* Dengue haemorrhagic fever in 2014: 136 cases and 20 deaths for the year, replacing a part-year figure from memory.
* "Safe burial substantially reduced transmission" is now "could interrupt"; the source did not measure a reduction.
* The 44 and 50 deaths of H1N1 in Taiwan differ by period, not by definition.
* Dates filled in: live-poultry slaughter ban, 17 May 2013; nationwide level three, 19 May 2021.

### How disagreement is handled

Where sources disagree the text gives a range and names the counting basis, in the prose and in `basisText`.

### Still from memory

One entry: the shape of the weekly curve for Kaohsiung 2014. It is an illustration by design and labelled as one in the
game, so there is nothing to verify.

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
