# MYSTERY BIBLE — 「未明」 / UNKNOWN / 「未明」

The mystery campaign of *MYSTIC: Outbreak Command*. Working subtitle: 病原未明，天色未明 / *The Hour Before Light*.
Event designation in the fiction: **31-117**. Day 0 = 12 March 2031.

Code and data: `src/data/mystery/**` (entry `index.js`, export `MYSTERY_CAMPAIGN`). Tests: `tests/mystery/*.test.mjs`.
This document is the design. Where the two disagree, the data files are the record of what was built and this
document is the record of why.

**Safety bar, stated once and applied everywhere.** The campaign is about investigating and responding. No text in it
describes how any agent is made, enhanced, grown, stabilised or spread. The deliberate-release truth (package G) is
written entirely from the side of the people working out *that* it happened and deciding what to say; its agent is
deliberately unnamed, and the story's lesson is restraint in attribution. Laboratory and industrial truths are
accidents of routine work, described by their paperwork.

---

## 1. Premise

Before dawn, a medical officer of Taiwan CDC's Kaohsiung-Pingtung Regional Center (高屏區管制中心) is rung by an
intensive-care ward. Bed seven: a 39-year-old ship's engineer with fever, pneumonia and delirium. He is the seventh
such patient in nine days. Three are stevedores. One is a nurse who, as far as anyone can tell, never met the others.

Three weeks later the same illness appears in Tomakomai, Hokkaido, 2,400 km away. A cargo ship, the MV *Boreal Tern*
(「北燕號」), called at both ports.

The player commands MYSTIC's response. Four questions are blank: **how it spreads, where it comes from, how long it
incubates, why it happened.** The game has eight complete, mutually exclusive answers. One is chosen secretly from the
seed at the start of each run and **is never displayed until the after-action review**. The surface story (the seven
patients, the ship, the firm, the dust, the banquet, the exhibition) is identical in every run. What it *means* is not.

The player wins by being *calibrated*: by saying "seventy per cent" when it is seventy per cent, committing when the
evidence justifies it, and paying honestly for the moments it did not.

### Tone

Procedural restraint. The reference points are the investigative procedural and the cold chamber piece: rooms,
telephones, line lists, a whiteboard with seven sticky notes on it. Dread comes from **data, silence and delay**:

- a curve that does not move when you act on it;
- a laboratory report that says "contaminant, discarded";
- a quarantined contact who falls ill on day 23 of a 14-day quarantine;
- a field in a spreadsheet that was "annual leave" and used to be "sick leave".

No gore, no monsters, no countdown clocks. Deaths are numbers on a list until, once per act, one of them is a name.
Characters speak like professionals who are tired. Nobody explains the theme aloud.

Language registers (all text is written natively in three languages, not translated through one another):
zh-TW in Taiwan usage, literary restraint (冷靜、節制、有餘韻); en spare and exact; ja a tight thriller register.

### Themes

1. **Uncertainty is a quantity, and it can be reported.** The Evidence Board makes the player state it in chips.
2. **Trust.** Whose word you take when two honest people disagree, and what it costs them when you take it.
3. **Early versus right.** Committing early unlocks the measures that save lives, if you are right. Waiting is also a
   decision, and the game charges for it.
4. **Who gets believed.** In every truth at least one person without rank (a retired Paiwan nurse, a frightened
   biosafety officer, a provincial neurologist) has seen the answer, and at least one person with rank is wrong with
   complete assurance. Which is which changes with the package.

---

## 2. Structure

About 60 to 90 minutes: a prologue, five acts, an epilogue. Each act is one phase of the simulation with one or two
**Case File chapters** set inside it, a pool of **decision events**, and two or three **cinematic beats**.
(`ACTS`, `BEATS` in `beats.js`; chapters in `chapters/`.)

| Act | Days | Sim phase | Case File chapters (POV) | Board | Ends with |
|---|---|---|---|---|---|
| Prologue 序章　訊號 | −3..0 | Globe paused; no actions | 1 第七床 *Bed Seven* (Hsu) | closed | title card |
| I 輪廓 Outline | 0..21 | Fog heavy; only Kaohsiung reports. First team, first surveillance buys | 2 七個人的來歷 *Seven Histories* (Hsu, with Nwosu) | opens; uniform priors | checkpoint 1 |
| II 確信 Conviction | 22..60 | Tomakomai lights up. Everything converges on the ship. Governments want a line | 3 第二個點 *The Second Point* (Hayase) · 4 艙單 *The Manifest* (Nwosu) | first commitment window | **Reversal 1** |
| III 裂縫 Fracture | 61..110 | Costs of misallocation become visible. Whistleblower, journalist, rival agency | 5 筆記本 *The Notebook* (Hsu, Batbayar, Ljavaus) · 6 沒有通報的那一頁 *The Page That Was Not Filed* (Nwosu, Brandão) | commitments tested | **Reversal 2** |
| IV 代價 The Price | 111..170 | Targeted actions bite or do not. One decisive study can be funded | 7 只有一次 *One Shot* (commander) | last cheap commitments | **Reversal 3** (the reveal, if earned) |
| V 天光 First Light | 171..240 | Hearing; final policy window; run-out at 4× | 8 聽證 *The Hearing* (commander) | settles | **Reversal 4** |
| Epilogue 餘燼 Embers | 240 | After-action review | — | calibration chart | ending, fates, sting |

### Chapters

All eight are complete in the binding schema (`docs/CASEFILE_SCHEMA.md`), 15 to 33 nodes each, with real exhibits
(line lists, epidemic curves, maps, link charts, timelines, documents). Six of them have truth-dependent variants,
gated by `requires: [{ var: 'pkg.x', op: '==', value: 1 }]`. The campaign seeds the `pkg.*` variables through
`playCaseFile(app, cf, { vars: logic.packageVars(pkg) })`; a chapter never names the package.

| # | id | What the player does | Varies with truth |
|---|---|---|---|
| 1 | `cf.wm-01-bed-seven` | Takes the call; writes the first case definition; decides what to bank and whom to wake | no (the surface is common) |
| 2 | `cf.wm-02-seven-histories` | Three interviews for ten days of clock; states a *leaning*, not a conclusion | contacts follow-up (5 variants), the nurse (8), the ship (2); which leaning is right |
| 3 | `cf.wm-03-second-point` | Hayase's ward in Tomakomai; laboratory read-out; reads the onset dates | laboratory (6 variants), dates (2); the ship is the answer only in E |
| 4 | `cf.wm-04-manifest` (optional) | Six hours aboard the *Boreal Tern* at Tomakomai West Port; what to sample, chain of custody, what to recommend | no (what the samples *mean* is decided elsewhere) |
| 5 | `cf.wm-05-notebook` | Ljavaus's notebook, in a village below the hills; whether to take an elder's record as data | notebook page (7 variants), verification (3); the right reading |
| 6 | `cf.wm-06-quiet-protocol` (optional) | A meeting on the Gushan–Cijin ferry; a document; a source to protect | the document (4), the check (4); whether it is the cause or merely true |
| 7 | `cf.wm-07-one-shot` | Reads the 20-week curve; funds **one** of six study designs | the curve (8), the result (8); exactly one design is decisive per truth |
| 8 | `cf.wm-08-hearing` | Testifies; is offered a deal; is asked for a name | the night-before offer (2), the name (2) |

Standalone play from the archive uses the default variables, which is package A.

Chapters 1, 2 and 4 run on a clock (hours until first light; days until the first public assessment; hours
aboard). Any two of the three leads fit the budget; all three do not, and running out lands on an authored ending
(`e.timeout`). Thoroughness is a choice with a price.

### Decision events

78 drafts (`events-early.js`, `events-late.js`, `events-fill.js`): 9 in Act I, 16 in II, 16 in III, 21 in IV, 16 in V.
Forty-eight of the first two files fire in every truth; six belong to particular packages. The 24 in `events-fill.js`
are twelve beats for the long middle of Act IV and the run-out of Act V, each written twice (see below). Each has a speaker from the cast, a day window or a flag trigger,
two to four choices, and effects in a small vocabulary (`helpers.fx`): campaign meters, story flags, evidence
grants, cast states, and named simulation hooks. The same event with the same choice is right in one world and wrong
in another: *How many days of quarantine?* is trivial in F and lethal in B; *Clinical guidance: steroids* helps
in three truths and kills in C; *Sealing the districts* is necessary in B and theatre in five others.

### Cinematic beats

Fifteen beats (`BEATS`), each with a trigger, camera shots for the globe (`lat`, `lon`, `distance`, `seconds`, an
optional `focus`), a music mood and intensity, an ambience tag, and trilingual narration lines. Music moods use the
audio vocabulary `briefing / calm / tension / crisis / hope`. The direction is consistent: **slow moves, long holds,
letterbox on, one sound at a time.** Narration is never more than three short lines.

| Beat | Act | Shot | Narration (first line) | Music |
|---|---|---|---|---|
| cold-open | Prologue | Night side of the globe; slow descent to the Kaohsiung coast | "Every outbreak begins with someone thinking: that is not quite right." | briefing 0.15 |
| title | Prologue | Hold on one light | "We gave it a number. We do not yet know what it is." | tension 0.3 |
| board | I | Pull back to East Asia | "Four questions…" | calm 0.25 |
| second-point | II | Great-circle travel Kaohsiung → Tomakomai, then hold | "Day twenty-two. Tomakomai." | tension 0.5 |
| conviction | II | Slow push-in on the committed option's geography | "You have made a judgment. From now on everyone will act on it." | tension 0.6 |
| reversal-1 | II | Cut to a single point that should not be lit | "One case does not fit." | crisis 0.45, then silence |
| fracture | III | High, wide, static | "Day sixty-one. We know more than we did two months ago, and are sure of less." | tension 0.55 |
| reversal-2 | III | No movement at all | "Nobody deceived you. You chose to believe the person who sounded most certain." | crisis 0.5 |
| one-shot | IV | Six points of interest visited in ten seconds; return to one | "Six possible studies. Money for one." | tension 0.7 |
| reveal | IV | The truth curve fades in under the reported curve | "It was there all the time." | hope 0.35 |
| no-reveal | IV | The same shot, and nothing fades in | "The result is in. It tells us nothing." | tension 0.4 |
| hearing | V | Geneva | "Day one hundred and seventy-one. The Council wants an answer." | briefing 0.4 |
| run-out | V | Slow rotation, time accelerated | "For the next sixty-nine days the world runs on your judgment." | calm 0.3 |
| aar | Epilogue | Whole globe, daylight terminator crossing Asia | "What follows is what actually happened." | calm 0.2 |
| sting | post-credits | Black, then one light | "It is darkest before first light. And someone is always awake." | tension 0.2 |

---

## 3. The surface world (identical in every run)

These facts are true in all eight packages. The packages differ in which of them matter.

- **Seven beds, Kaohsiung.** K-01, K-02, K-03: stevedores of one gang, onsets 3, 3 and 4 March (K-01 dies 9 March).
  K-04: 39 M, engineer of the *Boreal Tern*, onset 5 March. K-05: 33 F, nurse, 7 March. K-06: 67 F, retired teacher,
  8 March. K-07: 51 M, feed importer, 10 March. All: fever, pneumonia, some degree of confusion.
- **The ship.** Arrives Kaohsiung 28 February; unloads 1 March. Hold 3 (reefer) carries 24 crates of permafrost cores
  for Asterion Biosciences 「星槎生技」: 12 landed at Kaohsiung, 12 at Tomakomai. Crate 14 arrived with a split liner.
  A deck reefer carries 2,000 cartons of Asterion's injectable "recovery" product **Lumacell** 「律沛素」 (lot LC-3009).
  She berths at Tomakomai on 9 March and is still there, loading, when chapter 4 boards her.
- **The firm.** Asterion has a contract laboratory in the Ciaotou science park. Its chief executive, Dr Vivienne
  Acheson, answers exactly what she is asked. Its biosafety officer, Mateus Brandão, cannot sleep.
- **The harbour.** Wood chips were unloaded at Berth 62 in a dry north-easterly on 12 February. The harbour exhibition
  hall held a maritime expo on the evening of 1 March.
- **The hills.** A banquet at Neimen on 22 February. Deer farms. A retired head nurse who keeps a notebook.
- **The second point.** Tomakomai, from mid-March. Later, in some truths, Busan.

### The seven beds in eight worlds

The same seven people. This matrix is the spine of the mystery and the consistency check for every chapter variant.

| Package | What actually links them | K-05, the nurse who "met nobody" | The ship is… |
|---|---|---|---|
| A Silent Host | The stevedores shared a table and antler-blood wine at Neimen on 22 Feb. K-07 imports deer feed. K-04's pneumonia is *Legionella*: he was never part of it | Spent the weekend on her father's deer farm | irrelevant |
| B Long Shadow | Nothing, and that is the clue. Each was infected 3 to 4 weeks earlier, somewhere in the city | Community infection | a coincidence (a ship that calls at two infected ports) |
| C Fallen Dust | All were downwind of, or working at, Berth 62 in mid-February | Her balcony faces the wood-chip berth; the dogs on her street coughed first | not the source; the berth is |
| D Slow Burn | Five of seven had Lumacell injections weeks earlier | Gave the injections at a part-time clinic job, and had them | the carrier of the *next* consignment, not the cause of these cases |
| E Thaw | Everyone was near crate 14 or its meltwater on 1 to 4 March | Washed her customs-officer husband's uniform that night | guilty; but the source is the ground the cores came from |
| F Quiet Protocol | Second and third generation of a chain that began with Asterion laboratory staff in early February | Her flatmate works at Asterion and was told not to see a doctor | irrelevant |
| G Attribution | All seven were in Zone C of the exhibition hall on the evening of 1 March | Volunteered at the first-aid post | staged to be suspected |
| H Double Exposure | Two unrelated things under one case definition: a toxin in canteen clams, and an ordinary respiratory virus | Virus group; she ate nothing from the canteen | irrelevant |

---

## 4. Replayability through hidden truth

`TRUTH_PACKAGES` in `packages.js`. `logic.pickTruthPackage(seed, { exclude })` is a pure hash of the seed; a replay
may exclude packages already seen. Each package carries: the four true answers; true parameters; the data fingerprint
(curve, space, people, laboratory); a table of which **classes of action** help, do nothing or harm; who is right,
wrong, lying or compromised; a three-step reveal; signature endings; and the parameter overrides asked of the sim.

| | Package | Route | Source | Incubation | Origin | Person-to-person? |
|---|---|---|---|---|---|---|
| A | 沉默宿主 Silent Host | zoonotic | livestock (farmed deer, silent amplifier) | medium (9 d) | spillover | limited; R ≈ 0.5, >1 in hospital |
| B | 長影 Long Shadow | respiratory | humans, already | long (24 d; infectious from −10) | spillover (old) | sustained, R₀ 2.4 |
| C | 落塵 Fallen Dust | environmental | soil and climate (a fungus on bulk biomass cargo) | long (18 d) | climate | none |
| D | 慢火 Slow Burn | common vehicle | a product lot | very long (75 d) | industrial | none |
| E | 融冰 Thaw | environmental | thawing ground (via the cores) | short (4 d; tail to 40) | climate | none |
| F | 靜默協議 Quiet Protocol | respiratory | a facility | medium (6 d) | laboratory accident | sustained, R₀ 1.6 |
| G | 歸因 Attribution | environmental (three venues, 48 h) | a deliberate human act | medium (5 d) | deliberate | none |
| H | 雙重曝光 Double Exposure | mixed | multiple, unrelated | bimodal | compound | the virus only |

No two packages share all four answers; the tests enforce it.

### 4.1 Fingerprints

What the *data* looks like, which is what a careful player can read before anyone tells them anything.

| | Curve | Space | People | Laboratory |
|---|---|---|---|---|
| A | Low ragged sawtooth; no growth for months; hospital bursts | Foothill townships; farms, not the port | Men 40–69, one trade | Several lineages: more diversity than one introduction allows |
| B | Smooth exponential in many cities at once; serial intervals near zero or negative | Everywhere with an airport | Severity rises with age | Wastewater positive where there are no cases; January sera 1.9% positive |
| C | Peaks 2–4 weeks after each dry wind or unloading day; isolation changes nothing | A plume downwind of one berth | Men over 50, diabetics, steroid users, outdoor workers | All viral tests negative; steroids make patients worse |
| D | One slow broad hump that no measure bends | Follows clinics, not geography | Adults 30–70, clinic clientele; no children | Confusion precedes the cough; aspiration-pattern infiltrates |
| E | Needles after each crate-opening date; a scattered tail | Two buildings in two ports | One occupation; one take-home case | A culture result discarded four times as a "contaminant" |
| F | Propagated waves six days apart, with the first generation missing | A shuttle-bus route | Ordinary age gradient | Almost no diversity; common ancestor weeks before the "index" |
| G | Three cities, three curves that superimpose exactly | Three halls | Whoever was in the room | A genome identical to a strain in forty collections: not a fingerprint, bait |
| H | Needles early; then a tail that will not lie down and climbs | Schools and canteens; then everywhere | Two age patterns in one list | Half of all specimens negative for everything |

Chapter 7 shows the player the 20-week curve of the run's package and asks them to read it. The eight curves are in
`ch7-one-shot.js` and are what the sim's reported-case series should resemble by day 118.

### 4.2 Clues and red herrings

`EVIDENCE` (`evidence.js`): 105 items. Thirteen are **surface** items that turn up in every run; each is a clue in the
one or two truths where it matters and a red herring everywhere else, with a `debunk` text that is the honest reason it
proved irrelevant. The other 92 are package clues and exist only in their own world (the logic refuses to grant another
world's clue).

| Package | Clues | Red herrings | Of which the strongest false lead |
|---|---|---|---|
| A | 12 | 12 | the ship; Brandão's (real, irrelevant) freezer failure |
| B | 12 | 12 | every apparent "link" between cases |
| C | 12 | 12 | the nurse as "health-worker transmission" |
| D | 13 | 12 | the ship's cargo of the same product, which infected nobody |
| E | 14 | 11 | the laboratory's own "contaminant" label |
| F | 15 | 10 | animals: every sample Batbayar takes is negative, and that is evidence |
| G | 12 | 12 | the leaked file that names a state |
| H | 14 | 11 | the recall that "ended" it |

Surface items: core crate 14 · the reclassified incident at Asterion · the sick stag · the February dust · the
"recovery shots" · the anonymous claim of responsibility · thirty-one pupils collapsing in one day · the wastewater
signal · two cases on one flight · resistant *Klebsiella* in the ICU · waterbird deaths at the Qieding wetland · "it
came out of a lab" · a reindeer die-off in the north. Three of them (the flight, the *Klebsiella*, the birds) are
herrings in every truth: real, alarming, and nothing.

Every item has an **Admiralty grade** (source reliability A–E, information credibility 1–5) and `supports` weights
on Board options. The grade is shown; the weights are not. An E4 item can be true (the claim of responsibility in G)
and an A1 item can be irrelevant (the *Klebsiella*): **reliability is not relevance**, and learning that is part of
the game.

Fairness rules, enforced by `tests/mystery/campaign.test.mjs`:

- every package has at least 10 clues and 6 red herrings;
- the clues of a package, weighed together, point at its true answer on **all four** axes;
- its red herrings, weighed together, point elsewhere on at least one;
- clues arrive across at least three acts;
- every clue is obtainable in its own package (from a chapter, an event choice, or the ambient feed).

### 4.3 Who is right, who is wrong, who is lying

| | Right | Wrong, in good faith | Lying | Compromised |
|---|---|---|---|---|
| A | Ljavaus, Batbayar | Hsu (the ship), Haddad (fits R>1 to repeated spillover), Whitlock (a laboratory theory) | — | Holmqvist |
| B | Hayase, Kirishima | Haddad (5-day incubation by analogy), Hsu, Shen, Whitlock | — | — |
| C | Ljavaus, Batbayar, Hayase | Kirishima (virus-first algorithm), Whitlock, Shen | the port operator (dust-monitor data "under maintenance") | — |
| D | Hayase, Brandão, Qureshi | Hsu, Haddad, Batbayar | Acheson, Holmqvist | Holmqvist |
| E | Hsu, Batbayar, Brandão | Kirishima (the discarded culture), Haddad, Whitlock | Acheson | Holmqvist |
| F | Brandão, Qureshi, Whitlock (for bad reasons) | Batbayar, Nwosu, Hsu | Acheson, Holmqvist | Holmqvist, Nwosu (a 2028 waiver) |
| G | Haddad, Nwosu | Whitlock, Qureshi, Batbayar | an anonymous source | Holmqvist |
| H | Ljavaus, Haddad | Kirishima, Hsu, Shen | the shellfish processor | — |

No cast member is right in every world and none is wrong in every world (tested). Hsu, the player's closest colleague,
is wrong in five and the hero of one. Whitlock, the rival, is right once.

### 4.4 The reveal

If the player earns it (chapter 7, the correct design), the reveal plays in Act IV as three lines, one per step, over
`beat.reveal`. If not, `beat.no-reveal` plays and the truth is spoken for the first time in the after-action review.
Examples:

- **B:** "A contact released after fourteen days and a negative test falls ill on day twenty-three." / "Residual sera
  from January, Kaohsiung: 1.9% positive. There was not yet a single case." / "The model is rerun. Changing incubation
  from five days to twenty-four adds two zeros to the present."
- **E:** "Kirishima pulls the discarded culture logs: four bottle sets, the same 'contaminant'. Contamination does not
  choose its patients." / "The nurse's husband is a customs examiner. She washed his uniform that night." / "Cores from
  the same campaign sit in freezers in five countries. In the north, two thousand reindeer are already dead."
- **G:** "Haddad aligns the three epidemic curves. They are not similar. They are the same." / "Seven people finally
  remember the same evening." / "The laboratory code format in the leaked file was retired by that country two years
  ago."

---

## 5. The Evidence Board

The centre of the campaign. A board with four columns. The player states what they believe **as a distribution**, not
as an answer.

### 5.1 Rules (`board.js`, `logic.js`)

- Four axes: **route** (6 options), **source** (9), **incubation** (5), **origin** (6). `HYPOTHESIS_AXES`.
- Each axis has **10 confidence chips**, initially spread as evenly as possible. The player may move chips at any time.
- Evidence arrives as cards with an Admiralty grade and a short text. The player may pin a card under any option. Pinning
  is a note to self; the game never tells the player what a card "really" supports.
- **Commitment.** With at least 6 chips on one option the player may *commit* to it. Committing:
  - puts all ten chips on that option and locks the axis;
  - unlocks the **targeted actions** for that option (19 in `TARGETED_ACTIONS`): farm standstill, 40-day look-back
    tracing, retrospective serosurvey, dust suppression and respirators, empiric-antifungal guidance, 60-day
    post-exposure prophylaxis, lot traceback and recall, compulsory inspection, referral to the Independent Verification
    Mechanism, splitting the case definition, and so on;
  - is **not** confirmed or refuted on the spot. The minister adopts it. The world acts on it.
- **Whether a targeted action works depends on the hidden package**, through its tool class
  (`package.tools[class]`: +2 decisive, +1 helps, 0 waste, −1/−2 harm). Mass quarantine helps in F, wastes in six
  truths and harms in B (it is the wrong length and breeds false assurance). Two actions are traps in every world:
  the uncompensated cull (farmers move animals at night) and publicly naming an actor.
- **Revoking** a commitment always costs (credibility −6, political capital −4, five days), and resets the axis.
- **Waiting costs too.** At each act's checkpoint, if `route` is uncommitted the response *drifts*: nothing in Act I,
  credibility −2 in II, then −5/−8/−10 with public belief falling beside it. "We do not yet know" is an honest answer in
  March and a failure in August.
- **Settlement.** At the reveal or the epilogue, each commitment is paid or charged by the act it was made in:

  | Committed in | I | II | III | IV | V |
  |---|---|---|---|---|---|
  | Right: credibility | +14 | +12 | +9 | +6 | +3 |
  | Wrong: credibility | −8 | −12 | −16 | −20 | −24 |

  Early and right is worth most. A wrong commitment costs more the later it was made, because by then the evidence to
  avoid it existed. Credibility at zero ends the mandate.

### 5.2 Calibration scoring

At every checkpoint each axis is scored with the multiclass **Brier score** against the hidden truth:

```
p_i   = chips_i / 10
brier = Σ_i (p_i − y_i)²          y_i = 1 for the true option, else 0        range 0 .. 2
points = round(25 × (1 − brier))   per axis: +25 .. −25                      100 .. −100 per checkpoint
```

| Allocation on a six-option axis | Points |
|---|---|
| 10 chips on the truth | +25 |
| 6 on the truth, rest spread | about +19 |
| even spread (honest ignorance) | about +4 |
| 6 on a wrong option | about −5 |
| 10 on a wrong option | −25 |

**Confident error is punished more than honest uncertainty**: the distance from ignorance down to confident error is
larger than the distance up to confident truth, and the tests assert it. The mean over checkpoints becomes the
*calibration index* (0–100, 50 = no better than not knowing) shown in the after-action review as a reliability chart:
"When you said 70%, you were right 4 times in 6."

### 5.3 Proof

Separate from belief. `proof` is a five-step ladder: 推測 Conjecture, 有跡可循 Suggestive, 可信 Credible, 具說服力
Compelling, 確證 Confirmed. It rises with banked specimens, chain of custody, the decisive study, and replication; it
falls with shortcuts. A player can be *right and unable to show it*, which is its own ending.

### 5.4 Data structures

```js
// Campaign state: plain JSON, saved with the game (logic.createCampaignState)
{
  v: 1, seed: 'MYSTIC-2031', pkg: 'e',          // pkg is never rendered before the AAR
  act: 'act3', mandate: 1,
  meters: { cred: 58, trust: 51, believed: 44, proof: 2, heat: 31, funds: 60, pc: 38, days: 4, morale: 55 },
  flags: { ship_detained: 1, notebook_trusted: 1 },            // counters
  evidence: ['ev.s.ship-crate', 'ev.e.03', 'ev.s.stag'],        // ids, in order of arrival
  board: {
    route:      { 'p2p-resp': 1, 'p2p-contact': 0, zoonotic: 2, environmental: 6, vehicle: 1, mixed: 0 },
    source:     { wildlife: 1, livestock: 2, human: 0, 'soil-climate': 2, cryosphere: 3, product: 1, facility: 1, 'human-act': 0, multiple: 0 },
    incubation: { short: 4, medium: 4, long: 2, vlong: 0, bimodal: 0 },
    origin:     { spillover: 3, climate: 3, industrial: 2, lab: 1, deliberate: 0, compound: 1 },
  },
  commits: { route: { option: 'environmental', act: 3 } },
  wrongCommits: 0,
  checkpoints: [{ act: 1, points: 14, perAxis: { route: 4, source: 2, incubation: 4, origin: 4 }, drift: null }],
  chapters: { 'cf.wm-04-manifest': { endingId: 'e.manifest-measured', score: 9 } },
  cast: { brandao: 'protected' },
  simQueue: [{ hook: 'env', x: 0.5 }],
}

// Evidence item
{ id: 'ev.s.ship-crate', surface: true, act: 2, src: 'chapter:cf.wm-04-manifest', grade: 'B2',
  supports: { route: { environmental: 2 }, source: { cryosphere: 3 }, origin: { climate: 1 } },
  roles: { a: 'herring', b: 'herring', c: 'herring', d: 'herring', e: 'clue', f: 'herring', g: 'herring', h: 'herring' },
  title: T, text: T, debunk: T }

// Targeted action
{ id: 'ta.pep', axis: 'route', option: 'environmental', tool: 'pep_antibiotic', cost: { funds: 30 }, name: T, desc: T }

// Ending definition: first match in array order wins
{ id: 'e.cassandra', tone: 'grim', packages: 'all',
  when: [{ var: 'board.axesCorrect', op: '>=', value: 3 }, { var: 'board.routeCommitAct', op: '<=', value: 3 },
         { var: 'believed', op: '<', value: 35 }], title: T, text: T }
```

Pure functions in `logic.js`: `pickTruthPackage`, `packageVars`, `createCampaignState`, `setAllocation`, `commit`,
`revoke`, `checkpoint`, `settleCommits`, `scoreBoard`, `calibrationIndex`, `unlockedActions`, `applyEffects`,
`applyChapterResult`, `drainSimQueue`, `eventEligible`, `buildEndingContext`, `resolveEnding`, `resolveFates`,
`conclude`, and the bridge `toSimEventDef` / `eventStrings`.

### 5.5 UI sketch

```
┌ EVIDENCE BOARD · 31-117 · DAY 64 ───────────────────────────────── credibility 58 ▮▮▮▮▮▮▯▯▯▯ ┐
│  ROUTE 傳播方式          SOURCE 來源           INCUBATION 潛伏期     ORIGIN 起源              │
│  ───────────────         ───────────────       ───────────────      ───────────────          │
│  respiratory    ●        wildlife      ●       short    ●●●●        spillover   ●●●          │
│  close contact           livestock     ●●      medium   ●●●●        climate     ●●●          │
│  zoonotic       ●●       humans                long     ●●          industrial  ●●           │
│  environmental  ●●●●●●   soil/climate  ●●      very long            laboratory  ●            │
│   └ [B2] crate 14        thawing ground ●●●    bimodal              deliberate               │
│   └ [A2] Feb dust         └ [B2] reindeer                           compound    ●            │
│  vehicle        ●        product       ●                                                     │
│  more than one           facility      ●       [ COMMIT needs 6 ]   [ COMMIT needs 6 ]       │
│  [ COMMIT ▸ environmental ]                                                                  │
│                                                                                              │
│  UNPINNED (3)  [C3] "recovery shots"   [E4] anonymous claim   [B3] wastewater, no cases       │
│  PROOF  ○ conjecture ● suggestive ○ credible ○ compelling ○ confirmed                         │
│  Next checkpoint: end of Act III (day 110). Route uncommitted costs credibility −5.           │
└──────────────────────────────────────────────────────────────────────────────────────────────┘
```

- Chips are dragged, or moved with −/+ per option; the axis always sums to ten.
- Cards show grade, source and two lines; expanding a card shows the full text. No card shows its weights.
- COMMIT opens a confirmation that states the price of being wrong *in this act* and lists what unlocks.
- After commitment the column collapses to the option, the unlocked actions, and a quiet line: "Standing since day 64."
- In the after-action review the board is replayed act by act with the truth lit behind it.

---

## 6. Cast

Thirteen recurring characters (`CAST`), from ten countries. Each has a voice, an agenda, a secret per package, a
sample line in three languages, and conditional epilogue fates (`fates`, resolved by `logic.resolveFates`).

| Character | From | Role | Voice | Wants |
|---|---|---|---|---|
| **Dr Adaeze Nwosu** 阿黛澤・恩沃蘇 | Nigeria | Deputy incident commander; the player's second | Low, unhurried, exact; lowers her voice when it matters | The response functioning and the commander honest |
| **Dr Hsu Ching-lan** 許靜嵐 | Taiwan | Medical officer, Kaohsiung-Pingtung Regional Center, Taiwan CDC; field epidemiology | Fast, clipped, dry; says 「不對」 before she knows why | The link. She believes there always is one |
| **Dr Rei Kirishima** 霧島怜 | Japan | Director, MYSTIC reference laboratory, Tokyo | Formal, decimal-exact; admits error in one sentence, once | The integrity of the result |
| **Mateus "Teo" Brandão** 馬特烏斯・布蘭當 | Brazil | Biosafety officer, Asterion Kaohsiung | Over-precise English; apologises before each disclosure | To report properly without becoming a martyr |
| **Minister Shen Po-yao** 沈柏堯 | Taiwan | Minister of Health and Welfare; commander of the Central Epidemic Command Center | A teacher's cadence; warm in private, armoured in public | A defensible decision before a correct one |
| **Sana Qureshi** 薩娜・庫雷希 | United Kingdom | Wire-service investigative correspondent | Courteous, relentless, short questions | The story, verified |
| **Dr Leila Haddad** 蕾拉・哈達德 | Lebanon | Chief of epidemic intelligence and modelling | Thinks aloud in conditionals; draws on anything | Shape over narrative |
| **Dr Calder Whitlock** 考德・惠特洛克 | United States | Director, Global Biothreat Assessment Center (GBAC), the rival | Courtly; always sounds as if doing you a favour | To own the answer and the mandate |
| **Ljavaus Tjamatjakan** 勒法吾斯・嘉瑪發 | Taiwan (Paiwan) | Retired head nurse, township health station, Pingtung | Concrete, wry: names, houses, days of the week | Her people; she has seen clipboards before |
| **Anders Holmqvist** 安德斯・霍姆奎斯特 | Sweden | MYSTIC science liaison, formerly Asterion's adviser | Smooth, reasonable; "we" means whoever he is facing | Managed disclosure; sincerely thinks he protects MYSTIC |
| **Dr Gaku Hayase** 早瀨岳 | Japan | Neurologist, Tomakomai municipal hospital | Hokkaido plainness; patients by bed and hour | His patients, then the truth |
| **Dr Tsetseg Batbayar** 策策格・巴特巴雅爾 | Mongolia | Wildlife veterinarian; One Health liaison | Sparse, literal, at ease with silence and bad roads | Animal health in the room before the room decides |
| **Dr Vivienne Acheson** 薇薇安・艾奇遜 | Canada | Chief executive, Asterion Biosciences | Immaculate; never first to raise a subject | The company, a listing, and a real belief in the work |

Minor, unnamed: the port operator, the shellfish processor, the anonymous source.

### Constants across truths (so that the lies are fair)

- **Brandão is sincere in every truth.** What he discloses is always real. Whether it is the cause depends on the
  package (F: the incident report is the cause; D: his cold-chain logs identify the lot; E: he logged the crate breach;
  A: his freezer failure is real and irrelevant).
- **Ljavaus's observations are accurate in every truth.** Whether anyone acts on them is the question.
- **Acheson is always concealing something.** In most truths it is commercial and has nothing to do with the outbreak,
  which is why her concealment proves nothing.
- **Holmqvist leaks Board summaries in every truth.** Who receives them, and whether it matters, varies.
- **Whitlock briefs capitals behind the commander's back in every truth.**
- **Shen adopts whatever the Board commits to**, right or wrong, and pays for it in public.

### Arcs

- **Hsu**: from "there is always a link" to the possibility that there is none (B), or two (H), or that the link she
  found on day ten was right and she let herself be talked out of it (E). She can be exposed in Act III
  (`mev.hsu-exposure`); in the dark branches she is on the list.
- **Nwosu**: the 2028 waiver. She tells the commander herself, or the commander learns it from Qureshi. She may recuse,
  resign at the hearing, or carry the response alone if the mandate is lost.
- **Kirishima**: the one clean admission. "The error was my laboratory's."
- **Hayase**: the clinician who is right for the plainest reason (he read the charts in time order) and may become a
  patient in his own ward.
- **Brandão**: protected, exposed or ignored (chapter 6). Each has an epilogue, and only one of them is kind.
- **Qureshi**: will hold a piece for a reason, never for a favour. Whether she holds the forged file in G depends on
  whether the commander has been straight with her since Act I.
- **Whitlock**: never punished by the plot. In several endings he is promoted.

---

## 7. Twist architecture

Every run has four structural reversals (`REVERSALS`). Three depend on the package. Each is **fair in hindsight**: the
material that contradicts the comfortable theory is on the Board before the reversal, as a card the player could have
weighed.

| | When | What turns | Package-dependent? |
|---|---|---|---|
| **R1 The anchor breaks** | End of Act II (day 55–60) | One case does not fit the ship theory that everything has been pointing at. In E, the reversal is inverted: the team has been talked *out* of the ship and one case drags it back | yes: a different clue per package (e.g. A: the engineer's illness is *Legionella*; B: a day-23 case; G: three curves that are the same curve) |
| **R2 The reliable voice** | End of Act III | The person whose certainty the response has been leaning on is wrong, or is working for someone else. Not a betrayal reveal: "Nobody deceived you. You chose to believe the person who sounded most certain." | yes: Hsu (A), Haddad (B), Kirishima (C, E, H), Holmqvist (D, F), Whitlock (G) |
| **R3 The decisive test** | Act IV, chapter 7 | One study can be funded. The right design reveals the truth; the wrong one returns an honest null that looks like an answer | yes: animal serology (A), residual-serum survey (B), environmental sampling (C, E), case-control (D, G), phylodynamics (F), stratified re-analysis (H) |
| **R4 The cost of the answer** | Act V, chapter 8 | Knowing is not the same as being believed. The hearing offers a deal (D, E, F), or asks for a name (G), or simply counts the commander's own errors | structure common; stakes vary |

How fairness is built:

1. **Plant before pay-off.** Each R1 clue is granted by an Act I or II event or chapter, never by the reversal itself.
2. **The surface items are symmetrical.** Thirteen cards appear in every run with the same text. Only their relevance
   changes. A player on a second run cannot recognise the package from which cards exist.
3. **Negatives are evidence.** Batbayar's all-negative animal sampling (F, D), the 212 household contacts with no
   secondary case (C), the specimens "negative for everything" (H) are clues presented as disappointments.
4. **The wrong voice is wrong for a reason the player was told.** Haddad says early in Act II that the model "needs a number"
   for incubation and asks the commander to choose one (`mev.model-assumption`).
5. **Nothing depends on withheld information.** After the reveal the game can list, with day numbers, every card that
   pointed the right way and when it arrived. The after-action review does exactly this.

---

## 8. Endings

Seventeen endings (`ENDINGS`), resolved in priority order by `logic.resolveEnding`; the first whose package scope and
conditions hold is the ending. Conditions are declarative, over: the mandate, the simulation's deaths against its own
no-response counterfactual (`deathsRatio`), which Board axes were committed correctly and in which act, proof,
credibility, public belief, the calibration index, and story flags.

| # | Ending | Tone | Scope | Conditions, in words |
|---|---|---|---|---|
| 1 | 解任 Relieved | grim | all | The mandate is lost (credibility zero, or the Council dissolves it at the hearing). The outbreak goes on without you |
| 2 | 長夜 The Long Night | catastrophic | all | Deaths at or above the do-nothing counterfactual |
| 3 | 誤戰 The Wrong War | catastrophic | G | A state was named, on forged evidence |
| 4 | 長影 Long Shadow | catastrophic | B | Incubation never correctly committed, and the toll high. Every measure was aimed five weeks behind |
| 5 | 第二個疫情 The Second Outbreak | grim | H | The event was declared over after the recall; the route was never understood as two things |
| 6 | 靜默協議 The Quiet Protocol | pyrrhic | D, F | The deal was taken. The lot is withdrawn, or the laboratory closed, and nobody is ever told why |
| 7 | 沉默宿主 Silent Host | grim | A | The uncompensated cull. The animals moved at night; the virus moved with them |
| 8 | 劇場 Theatre | grim | A, C, D, E, G | A major lockdown for a disease that does not pass between people |
| 9 | 錯的桂冠 The Wrong Laurels | pyrrhic | C, E, G | The curve fell by itself (the source was finite); the commander is decorated for measures that did nothing; the cause is still there |
| 10 | 卡珊德拉 Cassandra | grim | all | Right on three axes, early, and not believed |
| 11 | 不歸因 No Name Given | bittersweet | G | The venues found, the exposed treated, the question of authorship referred and never answered. "That is not a question I can answer." |
| 12 | 融冰 Thaw | bittersweet | E | Route and source right. This outbreak is over. The ground is still thawing |
| 13 | 天光 First Light | triumphant | all | Three axes right, route committed by Act III, proof compelling, deaths well under the counterfactual. The only triumphant ending, and its text opens with what was lost |
| 14 | 遲來的答案 The Answer, Late | bittersweet | all | Right, but only from Act IV |
| 15 | 清點 The Reckoning | bittersweet | all | Right and proven, without the lives saved to show for it |
| 16 | 未明 Unproven | bittersweet, **unresolved** | all | Two axes right. The file is closed as "probable". The game does not confirm more than the commander established |
| 17 | 空白 Blank | grim, **unresolved** | all | Fallback. The outbreak ends or does not; the four questions are filed blank. The after-action review still shows the truth to the player, and notes that nobody in the fiction ever knew it |

Nine are grim or catastrophic, two pyrrhic, five bittersweet, one triumphant. Every package has at least nine in scope;
the tests reach every ending and at least six distinct endings per package.

**How endings follow from truth.** The package decides which mistakes are available. Only G can start a war; only H can
be "over" twice; only in the non-transmissible truths can a lockdown be pure theatre; only in the finite-source truths
can a commander be honoured for nothing. The common endings (10, 13–17) are about calibration and are the same test in
every world.

**Epilogue.** After the ending text: (1) the truth, stated plainly, with the package's reveal lines; (2) the
truth-versus-reported curve; (3) the Board replayed against the truth and the calibration chart; (4) the list of cards
that pointed the right way, with the day each arrived; (5) one fate card per cast member; (6) credits.

**Post-credits sting.** One per package (`STINGS[pkg]`), each a single image that points past this case (the photograph
of a newly slumped crater; a second lot number; a fourth venue that reported nothing), then the universal one:

> Somewhere, a regional medical officer answers a telephone before dawn. "Say that again," she says. "Which bed?"

---

## 9. Binding to the engine, the shell and the cinematics

Round 2 bound the pack to the engine described in `docs/SIM_API.md` §14. Everything here is exercised by
`tests/mystery/e2e.test.mjs`, which plays all eight truths headless through the real engine.

### 9.1 Configuration: `buildMysteryConfig(seed, opts) → { pkg, config, content }` (`runner.js`)

`config` goes to `createGame(world, config)` unchanged:

| Key | Value |
|---|---|
| `scenario` | hidden ScenarioDef: `{ id: 'mys-<pkg>', ...package.sim, hidden: true, publicId: 'diseasex', truth, tools }`. The package's `process` shorthand selects the engine process (spillover, environmental, vehicle, point, propagated with overlay) |
| `board` | `{ axes: HYPOTHESIS_AXES, rules: { ...BOARD_RULES, actDays: [0, 22, 61, 111, 171] }, evidence: EVIDENCE, targeted: TARGETED_ACTIONS, role: <pkg> }` |
| `extraEvents` | the 78 story events through `logic.toSimEventDef`: weight 0, fired only by the runner. Their effects use engine ops (`add`, `meter`, `flag`, `evidence`, `cast`, `sim`) |
| `meters` | `heat`, `morale` (custom engine meters, flags `mys.m.*`); `flagPrefix: 'mys'` |
| `startISO`, `maxDays` | `2031-03-12`, 240 |
| `coreEvents` | `false`: the story supplies every decision; the engine's built-in events stay off |
| `board.deferVerdicts` | `true`: nothing is judged at act boundaries; the runner sends `revealBoard` just before the epilogue |
| `aftermath` | `{ days: 180 }`: if the outbreak burns out, the world keeps turning until the hearing |

`content` is `{ board, extraEvents }` for `deserialize(str, content)`. `pkg` is for the controller and the save only.

### 9.2 The runner: `createMysteryRunner({ seed, pkg?, state? })`

A pure state machine. It never calls the engine; it returns **commands** and the controller performs them.

```
begin()                          → [beat cold-open, chapter 1]
tick({ day, ended, trigger, pending })   once per simulated day → commands
onSimEvents(outbox)              evidence the engine discovered is pinned to the campaign Board
onDecision(eventId, choiceId)    campaign side of a story decision (the engine applied its own side)
onChapterResult(id, result)      → hooks and beats;  skipChapter(id) for the optional side-chapters
setAllocation / commit / revoke / act(id) / availableActions()   the Board; each returns the engine actions to mirror
view()                           what the HUD may show (never the package)
conclude(sim.summarize(...))     → ending, truth, board replay, clues found / missed, herrings debunked, fates, stings
```

| Command | Controller does |
|---|---|
| `{ type: 'beat', id }` | play the beat |
| `{ type: 'act', id, index }` | act title card |
| `{ type: 'chapter', id, vars, optional, skipNote? }` | pause the sim; `playCaseFile(app, CHAPTER_BY_ID[id], { vars, embedded: true })`; then `onChapterResult`. If `optional`, offer "send Nwosu" → `skipChapter` |
| `{ type: 'triggerEvent', id, delay }` | `sim.triggerEvent(game, world, id, { delay })` |
| `{ type: 'applyHook', hook, strength }` | `sim.applyHook(game, world, { hook, strength })` |
| `{ type: 'action', action }` | `sim.applyAction(game, world, action)` (`board.setConfidence`, `board.commit`, `board.revoke`, `board.act`) |
| `{ type: 'checkpoint', act, entry }` | show the act's calibration entry |
| `{ type: 'revealBoard' }` | `sim.revealBoard(game, world)` (added in round 3; sent once, just before the epilogue) |
| `{ type: 'epilogue' }` | stop stepping; `conclude` |

Scheduling rules:

- **Acts** follow the calendar (day 0, 22, 61, 111, 171). Leaving an act takes its checkpoint (calibration, drift).
- **Chapters** are offered on days 0, 9, 24, 33, 66, 82, 118, 171 (`CHAPTER_PLAN`), in order, one at a time; the runner
  blocks until the result arrives. **Chapters 4 and 6 are optional** (`optional: true`): if delegated, the evidence still
  reaches the Board, a middling outcome is recorded, and nothing that needed the commander's own hands is gained.
- **Events**: never on top of a pending decision; among those eligible (package, act, day window, flags, `when`, slot)
  the one whose window closes first. They are paced across the act: the wait before the next is the days left in the
  act divided by the decisions still to come, between `EVENT_GAP` (3) and `EVENT_GAP_MAX` (8) days. Only when waiting
  would lose a decision to its window does one come after `EVENT_GAP_MIN` (2) days. A chapter counts as a decision:
  nothing is asked the day before one, and events keep their distance after it. A run has 59 to 66 decisions, chapters
  included; the longest silence is 10 days (the last one, before day 240); about 6% of neighbouring decisions are two
  days apart, nearly all of them in Acts I and II; none in Acts IV and V.
- **Thinning**: an act with more decisions than it has room for (one per `EVENT_GAP` days) leaves out some of its
  `LIGHT_EVENTS`, chosen by the seed (`runner.state.thinned`), keeping at least a quarter of them. Light events carry
  no evidence and no fate, and every flag they set has a reading for "never came up". Act I usually leaves out three
  of `naming`, `hcw-fear`, `qureshi-first`, `whitlock-offer`; Act II two of `commit-pressure`, `quarantine-length`,
  `dockers-strike`, `ship-crew`.
- **Paired beats** (`events-fill.js`): `trigger.slot` names a beat that is used once; `trigger.when` is a list of
  conditions on the campaign so far (`flag.<name>`, `commits`, `commit.<axis>`; see `logic.eventContext`), never on the
  hidden truth. The two versions of a slot have complementary conditions, so exactly one applies:

  | Days | Slot | Reads | If so | If not |
  |---|---|---|---|---|
  | 124-133 | freezer | `banked_broad` (chapter 1) | forty-one unopened tubes can answer today's question | only the expected answer was kept |
  | 130-141 | towers | route committed | Hsu's confident cooling-tower theory against your public position | the same theory into an empty column the minister wants filled |
  | 137-148 | families | `honest_brief` | forty-three families ask the one who never changed the story | they send back your first sentence, highlighted |
  | 143-154 | retract | any commitment | the cheap week to change it before the interim report prints | the blank page somebody else offers to fill |
  | 149-160 | human-4 | `team_stayed` | the boots by the door and a chain-of-custody tag | the box from Tomakomai that customs held |
  | 159-169 | bill | `lockdown_major` | ward chiefs with ledgers ask whether sealing worked | ward chiefs with a petition ask to be sealed |
  | 187-197 | daughter | `decisive_hit` | you know, and the report is three weeks away | you do not know, and have a list of what it was not |
  | 196-207 | notebook | `notebook_trusted` | the line at the foot of each page nobody asked about | the notebook arrives by post, five months late |
  | 205-216 | rival | `gbac_access` | Whitlock asks you to co-sign "high confidence" | GBAC publishes its own final assessment first |
  | 213-224 | errata | `revised_publicly` | publish the table of your own errors | a student finds the silent edit in the version history |
  | 221-231 | human-5 | `laughed` (slot human-4) | an eighth sticky note nobody admits to | the cleaner and the whiteboard nobody may wipe |
  | 229-238 | snapshot | three or more commitments | write what evidence would change each answer | write why the columns stayed open |
- **Hooks**: event hooks run inside the engine (the `sim` op). Chapter endings carry `sim.<hook>` effects, which the
  runner turns into `applyHook` commands. Targeted actions go through `board.act`, where the engine reads
  `scenario.tools[tool]`: the right tool bends the curve, the wrong one is paid for and does nothing, or harms.
- **Early end**: if the engine stops on a loss trigger the mandate is lost and the epilogue opens. If the outbreak
  simply ends, the remaining spine chapters are still played (the questions outlast the curve), then the epilogue.

Measured in the tests: in C, D, E and G mass quarantine plus lockdown leaves infections identical to the control arm
and still costs the economy; in F the same measures cut infections by about two thirds; in A, C, D, F and H the
right targeted tools cut infections by more than a fifth (in A, 160 against 292).

### 9.3 Text: `MYSTERY_TEXT`

`MYSTERY_TEXT['zh-TW' | 'en' | 'ja']` is a flat key → string table (1,031 keys per locale) for merging into the locale
files: `mystery.ev.<eventId>.title|body|c.<choice>.label|hint` (exactly the keys `toSimEventDef` emits),
`mystery.beat.<id>.n<i>`, `mystery.end.<id>.title|text`, `mystery.act.*`, `mystery.axis.*`, `mystery.opt.*`,
`mystery.ta.*`, `mystery.evi.*`, `mystery.cast.*`, `mystery.fate.*`, `mystery.pkg.*` (epilogue only),
`mystery.sting.*`, `mystery.proof.*`, `mystery.grade.*`, `mystery.meter.*`, `mystery.skip.*`. Chapter text stays inside
the Case Files.

### 9.4 Engine mismatches that the pack does not bridge

1. **Two ledgers.** The engine keeps its own board (verdicts, credibility) and the campaign keeps its own state
   (credibility, belief, proof on its own scales). The runner mirrors every board change to the engine, and the tests
   check both agree on right and wrong, but the numbers are separate. The campaign's ending is the story's ending; the
   engine's own ending classification (`coexistence`, `dismissed`, …) still fires and the controller should not show it.
2. *(Resolved in round 3.)* Verdicts are deferred (`board.deferVerdicts`) and given once, at `revealBoard`.
3. *(Resolved in round 3.)* `view.board` no longer exposes evidence weights or a suggested reading.
4. **`proof` and `days`** have no engine counterpart; they live only in the campaign state.
5. **Funds.** The engine is the treasury: story costs are written one for one, guarded so they never push it below
   zero, and targeted actions are charged by the engine. The campaign's own funds gauge gates nothing.
6. **Second site.** The packages name Tomakomai; the world has Japan as one node. The text carries the place.
7. **Anomalies are not yet evidence.** The engine emits `anomaly` events (no_secondary_cases, npi_no_effect, …). The
   runner ignores them; the engine's own evidence discovery already covers the same ground. They would make good
   HUD toasts.

### 9.5 Still needed from HUD and cinematics

- The Evidence Board panel (§5.5), driven by `runner.view()` and the runner's board methods.
- The after-action review screen, driven by `runner.conclude()`.
- Never render the package before the epilogue, including in save labels.
- Fifteen beats with shot lists (`{ lat, lon, distance, seconds, focus? }`); field names not yet checked against
  `RENDER_API.md`. Special renders: the Kaohsiung → Tomakomai travel, the truth curve fading in under the reported
  curve, the Board replay.

---

## 10. Epidemiological plausibility

Each package was written from a recognisable class of real event, and its numbers are internally consistent:

- **A** is a henipavirus-like spillover through a silent amplifying host: sub-critical in the community, super-critical
  in hospital, with more genetic diversity than a single introduction can explain.
- **B** is the arithmetic of delay. Doubling in 13.5 days, 31 days from infection to report: 2.3 doublings behind,
  times 1-in-20 ascertainment, so the visible count is about one per cent of infections.
- **C** is an environmental mycosis: attack rate by dose, no secondary cases among household contacts, peaks lagging
  dust events, harm from steroids.
- **D** is an iatrogenic common-vehicle outbreak with a long incubation: a log-normal hump fixed on the day the lot was
  given, with dose-response by number of injections.
- **E** follows the pattern of a point-source exposure to a spore-forming bacterium, with a short modal incubation, a
  long tail, and prophylaxis that works if started.
- **F** is a single introduction with a hidden first generation, legible in the molecular clock.
- **G** has three identical point-source curves in three cities, which no natural process produces.
- **H** is a case definition that captured two things, legible in a bimodal onset-interval histogram and in the half of
  specimens that are negative for everything.

The fictional product, firm, ship, council and agencies are invented. The setting details (the regional center, the
command structure, the harbour districts, the ferry, the foothill townships) are Taiwan as it is.

---

## 11. Inventory and open questions

**Inventory.** 8 truth packages · 4 axes, 26 options · 19 targeted actions · 105 evidence items (13 surface, 92 package)
· 13 cast and 3 minor NPCs · 78 decision events · 8 Case File chapters, 174 nodes, 70 exhibits, 6 with variants · 15 beats ·
4 reversals · 17 endings and 9 stings · 84 tests, 8 of them full runs through the engine.

**Open questions for the director.**

1. **Title.** 「未明」 / UNKNOWN: approved. It is also the name of ending 16, deliberately.
2. **Package G.** Kept. It is written at the level of investigation, treatment of the exposed, and the politics of
   attribution, with the agent unnamed. If the product owner would rather ship seven truths, removing G costs three
   endings and the tests continue to pass with the constant lowered; nothing else depends on it.
3. **Who runs the events.** Decided: the runner schedules, the engine fires and applies (§9.2).
4. **Length.** Decided: chapters 4 and 6 are optional side-chapters (`CHAPTER_PLAN`, `optional: true`).
