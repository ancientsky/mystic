# TAIWAN CAMPAIGN — design bible

National mode, seen from Taiwan's Central Epidemic Command Center (CECC, 中央流行疫情指揮中心). This document describes the
data in `src/data/taiwan/**` and what the sim, render and HUD need in order to use it. Parts marked **needs engine work** are
not implemented anywhere yet.

## 1. Fantasy and tone

You are the commander. At 14:00 every day the red light on the camera comes on. You have real authority, which the world
campaign withholds, and you pay for it personally: every order has an address, and someone from that address will be in
tomorrow's paper.

- Restraint over spectacle. The most powerful line at a press conference is 「這一點我們還不知道」.
- Success is invisible: an empty ward looks like an over-reaction. Failure is a list of names.
- The island is not one place. A night market, a chip plant, a mountain village and Matsu cannot follow the same page.
- Even-handed. Zero-COVID and coexistence, privacy and speed, centre and county: each side gets its best argument. No real
  politician or private person is named; blameworthy institutions are generic (「北部某醫學中心」).
- Not every ending is good, and the good ones cost something.

Writing: use 台, never 臺; Japanese in です・ます; no markup in strings; dates in Chinese prose use Chinese numerals.

## 2. What differs from the world campaign

| | World | Taiwan |
|---|---|---|
| Nodes | 176 countries | 22 counties and cities, `parent: 'TWN'`, in 6 CDC regions |
| Authority | recommend | direct order, slowed by local cooperation |
| Money | US$ M | same sim units, shown as NT$ (`NTD_PER_USD = 32`) |
| Political limit | confidence | confidence **and** the Legislative Yuan, 22 local governments, the press |
| Border | one lever among many | the opening act; 9 actions and 15 events |
| Rhythm | weeks | days: a press conference, a county on the phone |
| Scale of loss | millions | individuals. Show single cases by number (案三四七) until community spread |

### The commander's authority

May do: order border measures, declare the national alert level, requisition supplies, allocate vaccine, designate
hospitals, send a deputy to a county. May not do alone: raise the CECC level (Cabinet), pass a budget or special act
(Legislative Yuan), run a county's schools, police or testing sites (local government), or get into an international meeting.

## 3. State

**Meters**, 0–100, flags `tw.m.<id>` with start values in `TW_METERS`:

| id | Start | Good | Suggested effect in the sim |
|---|---|---|---|
| `ly` | 55 | high | Scales income. Below 25: special budget blocked, hearing event weight ×2 |
| `local` | 60 | high | Order delay: 0 days at 80, 2 days at 50, 6 days at 20. Below 12: ending `split_nation` |
| `intl` | 35 | high | Speed of foreign intelligence, vaccine deliveries, sequence sharing |
| `supply` | 50 | high | Below 30: health-worker infection rises, mask compliance is capped |
| `data` | 55 | high | Width of the uncertainty band; reporting delay |
| `burn` | 20 | low | Above 60: usable beds fall by up to 25%, tracing slows. Drifts +0.15 a day at peak, −0.1 when quiet |
| `priv` | 15 | low | Above 50: honest contact lists shrink (more missed contacts). 75: ending `watched_island` |

**Phases** `tw.phase` 0–7 (`PHASES`): pre-arrival, first imported, first cluster, community, peak, vaccine era, recovery,
aftermath. Move forward only, except peak ↔ community. Suggested triggers on own-territory reported cases: first import;
first domestic chain; 7-day cases above 0.5 per 100k; hospital load above 0.6; adult coverage starts; cases down 80% from peak
with coverage above 0.6; 30 quiet days.

**Calendar**: `tw.month` (1–12) and `tw.fest.<id>` (1 inside the festival window, otherwise 0) for `lny lantern qingming mazu
dragonboat exams ghost school midautumn nationalday fluvax election nye`. `calendar.js` holds the lunar dates 2025–2030.
`election` should be set only in an election year.

**Story flags** `tw.f.<name>` come from choices; `tw.f.act_<id>` should be set when an action is used (`action.sets`).

## 4. Mechanics

### 4.1 Alert level 1–4
The player's big switch. The criteria (see codex `tw.codex.alert`) are shown as a checklist the player can disagree with.

| Level | Meaning | Preset |
|---|---|---|
| 1 | Imported cases, sporadic spread | hygiene 1, masks 1, border as set |
| 2 | Local case of unknown source | masks 2, gatherings 1 |
| 3 | 3+ clusters in a week or 10+ untraced a day | masks 3, gatherings 3, schools 3, work 1 (action `tw.act.level3`) |
| 4 | 100+ a day on average, over half untraced | adds stayhome 3. Never used in reality; the UI should make the player hold the button |

Raising the level before the criteria are met costs `conf`; raising it a week late costs lives and `cred`. Any county may
announce its own level when `local` is below 40: a visible rebuke on the map.

### 4.2 Zero or coexistence
A declared strategy, not a slider. `tw.f.policy_zero` holds the threshold for alarm at a single case, protects lives
early and adds fatigue every week. `tw.f.policy_coexist` cannot be undone; it cuts fatigue and border cost, and the outcome depends on
coverage over 75, antivirals and beds at that moment. The event `tw.coexist` presents it. The right time depends on the
pathogen: it is right for a mild variant after vaccination and wrong for the first severe wave.

### 4.3 Centre and counties
`local` moves through events, `tw.act.weekly_22`, and whether orders came with notice. Render friction as delay: the order
leaves Taipei, and each county acknowledges in turn. The last to acknowledge is the story.

**The coordination pack** (`COORDINATION_EVENTS`: 49 regional events and 4 callbacks) makes this relationship the drama. Rules for writing it:

- Both sides are right about something. The bureau has the residents, the magistrate, the phones and five staff. The centre has the overview, the
  standards, the other counties and Taipei on the line. About a quarter of the events are told by a bureau chief or a health station nurse
  (`pov: 'bureau_chief' | 'health_nurse'`).
- In law the central authority sets policy and local authorities carry it out; during a command-centre activation it directs them. The drama
  is in what the text leaves open: shared cases, contact range, naming, fines, closure, who speaks.
- No event has a villain. Parties are never named, and the election event asks for one rule that both camps dislike equally.
- Some events have no good answer (`co_ce_ten_nurses`, `co_ea_password`), and some end well with no one noticing (`co_kp_hengchun_car`).

**Two scales.** `local` (0–100) is the national climate. `tw.rel.<region>` is the working relationship between one regional centre and its bureaus:
a signed counter that starts at 0 and is not clamped. In the DSL it is written `rel+1` in effects and `rel>=2` in conditions; `E()` fills in the region.

| Value | Tier (`RELATION_TIERS`) | What it opens |
|---|---|---|
| −4 or less | broken off | cold event; the counterpart's bad epilogue |
| −3, −2 | letters only | cold event: two press releases, three visits to one door, a letter after the funeral |
| −1 to 1 | working terms | nothing special |
| 2 to 4 | a call gets through | payoff event: an early warning, a confession, three phone calls and no letter |
| 5 or more | picks up at 2 a.m. | the same, and the counterpart's good epilogue (from 2) |

Every cold event has one choice worth +3 (go in person, apologise, do it together), so a broken relationship can always be mended, at a price in pride.

**Agreements** are named flags `tw.f.co_*`. Four of them come back, two in another region: `co_days_rule` (Taipei → Penghu), `co_household_rule`
(East → Miaoli), `co_one_visit` and `co_who_by_when` (South). The others are free for the HUD, codex or endings to use.

**Counterparts** (`COUNTERPART_CAST`): Su (New Taipei), Fan (Miaoli), Hsiao-Chi (Taichung), Hou (a southern county), Yen (Penghu), Pan (Taitung).
`counterpartEpilogues(flags, region)` gives one closing line each, chosen by the final relationship. Show it beside `castEpilogues`.

Suggested HUD: six short lines from the centre to its bureaus on the map, brighter as `relationTier` rises. Suggested engine effect, not
implemented: an order reaches a warm region one day sooner and a cold one two days later.

### 4.4 The Legislative Yuan
Every ~90 days a session: budget, contracts, one question the player would rather not answer. `ly` rises with honesty and
published contracts, falls with surprises. All caucuses are generic.

### 4.5 The 14:00 press conference (needs engine work)
A 10-second recurring choice, every 7 days in quiet phases and every 3 at peak, skippable, with a default. Do not use the
blocking decision queue. Three stances, each with a cost:

| Stance | Effect |
|---|---|
| Say what is known and unknown | `cred+.02 info-.03 conf-.01` |
| Lead with reassurance | `conf+.02 alert-.02`; if cases double within 14 days, `cred-.05` |
| Lead with a warning | `alert+.04 fat+.01 econ-.003` |

A repeated stance yields half as much. Reporter questions can be drawn from the last fired event.

### 4.6 Border risk tiers
Each foreign region gets a tier (low, medium, high, extreme). Quarantine days are 0, 7, 14, or refusal for non-residents. Moving a
region down before `rt` abroad falls is the usual way a wave begins. Shown as four coloured arcs landing at `PORTS`.

### 4.7 Actions
`TAIWAN_ACTIONS` (64) in 11 categories. Each has `cost` (NT$ M, sim funds, political capital, staff), `effects` (engine ops,
usable today), `model` (declarative intent such as `{ reduces: 'importation', by: 0.5 }` for a native implementation),
phases, pathogen types, prerequisites, exclusions and a realism note. Apply `effects` **or** `model`, not both. `staff` is a
draw on a shared pool of about 2,500, which is the real limit in phases 2–4. All magnitudes are game tuning.

## 5. Cut to the field

The camera leaves the war room, drops through cloud to a county, and the UI changes to one person's point of view. The
letterbox closes in, the HUD disappears, there is one voice and room tone.

**Two sizes**

1. **Vignettes**: `FRONTLINE_EVENTS` (31), the regional pack (92, see 5.1), the field-craft pack (62, see 5.3) the cross-border commerce chains (30, see 5.4) and the second field pack (108, see 5.6). The coordination pack (4.3) uses the same first-person format. One screen, first person, 2–4 choices. `pov` is one of `POV_ROLES` and `region`
   picks the camera target. They run through the normal event queue.
2. **Case Files**: `TAIWAN_CASEFILES` (34). 10–20 minutes, with exhibits and deductions. Offered, never forced: a card on the desk
   (「區管中心來電，要接嗎？」). Declining gives the median outcome with no reward. They are also playable from the library.

**Frequency**: one vignette for every 3 command events; at least 20 days between them; never two from the same region in a
row; none in the three days after a national alert change. One Case File offer per ~120 days, no more than 3 per campaign. Each scenario lists
suitable ones in `caseFiles`.

**Outcome mapping** (`field.js`, `fieldEffects(ending.effects)` → engine ops, target = the county):

| Case File key | Effect |
|---|---|
| `trust` | `t.trust` in that region, value ÷ 100 |
| `dataQuality`, `localCoop`, `burnout`, `privacyBacklash` | meters `data`, `local`, `burn`, `priv` |
| `contactsMissed` | extra infections, about 0.3 each, in the county |
| `clusterDetectionDays` | late (+): 3 infections per day; early (−): tracing support in the region |
| `flag.<name>` | `tw.f.<name>` (`contract_sick_leave`, `dorm_one_bed`) for later callbacks |

Seeds are capped at 80 so that one bad night in the field matters without deciding the campaign.

**Optional mini-game**: a contact board. Ninety seconds, 12 cards from an interview, sort into isolate / monitor / no action.
Missing a true contact adds to `contactsMissed`; isolating everyone adds to `burnout`. Must be skippable and have a no-timer mode.

**Return**: cut back on a detail (a paper bag, a wet umbrella), then show the change on the national map.

### 5.1 The six regional centres

`REGIONAL_EVENTS` holds events that could only happen in one region. Taipei has 16, North, Central, South and Kaohsiung–Pingtung 15 each,
East 16. `pov: 'centre_director'` marks a decision at the director's desk (26); the others are first-person field scenes (66).
Six Case Files carry a `region-<id>` tag:

| Region | Case File | Question |
|---|---|---|
| Taipei | `twelve-hour-pass` | Three tuberculosis patients who never met |
| North | `air-shower` | Rubella in a wafer plant, and who must not catch it |
| Central | `silent-water-meter` | Avian influenza found through a water meter |
| South | `green-juice` | Eosinophilic meningitis and a wrong first suspect |
| Kaohsiung–Pingtung | `seventh-day-wind` | Melioidosis after a typhoon: water or wind? |
| East | `cut-off-valley` | Two outbreaks behind a broken bridge, one helicopter seat |

Three more are joint investigations across counties (tag `joint-investigation`): `four-small-numbers` (hepatitis A, two or three cases in each
of four counties), `quietest-cough` (pertussis in a newborn, three bureaus) and `the-call-no-one-made` (a blame-free review of a contact lost
between two lists).

**Recurring staff.** `REGION_CAST` has three fictional people per region (18). An event's `cast` lists the ids on stage. Each person
has one flag for a good outcome and one for a bad one, set by choices. At the end of a run, call
`castEpilogues(state.flags, posting)` and show one line per person as part of the credits; without a posting it returns all 18. `good`
wins if both flags are set, and `open` is used if neither is. Keep each person's voice as described in `voice`.

### 5.2 Posting: choose your home centre

At campaign start, after the scenario and before difficulty, the camera passes over the six centres. Each has a card from
`REGION_PROFILES`: name, tagline, text, risks, strengths. The player picks one, or "no posting".

- `toEventDefs(events, { posting: 'tw_east' })` multiplies the weight of first-person events: ×3 for the home region, ×0.5 for the
  others (`POSTING`). Command events and unposted games are unchanged, and nothing becomes unreachable.
- The posting is a point of view, not a power. The player still commands the whole country and no region is "easier".
- Offer the home region's Case File first. In 5's frequency rule, two vignettes in a row from the home region are allowed.
- **Suggested, not implemented**: a small bonus (home region's `trust` starts 0.03 higher) and a matching cost (when the home region is in
  crisis, `burn` rises one extra point a week, because these are your own people). Show both on the card.
- Store the chosen id in the save's metadata. Saves do not contain event definitions, so the same posting must be passed when loading.

### 5.3 The field-craft pack

`events-field/` holds 62 one-screen vignettes written around the craft of an investigation rather than around a disease,
grouped by what kind of investigation it is (`FIELD_BY_TYPE`):

| Key | Investigations |
|---|---|
| `closed-setting` | wards, homes, dormitories, barracks, retreats, fishing boats |
| `food-and-water` | banquets, canteens, group buys, water systems, swimming pools |
| `vector-and-vpd` | dengue and the vaccine-preventable diseases, school absenteeism |
| `stigma-and-zoonoses` | sexual health, tuberculosis, rabies-risk animals, funerals |
| `healthcare-and-border` | healthcare-associated infection, imported fever, unexplained death |
| `mobile-settings` | drivers, riders, night-shift shops, cruise and ferry passengers |

Each carries a `pov` and no `region`, so the adapter treats them as `POSTING.none`: they can run wherever the camera is.
The writing rule for the pack is that the mistakes in it are competent ones — a reasonable call, made with what was on the
desk at the time, that costs something — and that the cost is always shown.

### 5.4 Goods of unknown origin (cross-border commerce)

Three chains of ten events each (`events-ecommerce/`), each with a scenario draft in `scenarios-ecommerce.js` and one Case File:

| Family | Chain head | Scenario | Case File | Sim profile |
|---|---|---|---|---|
| `pets` | `ec_pet_video` | `tw.sc.parcel_of_fur` 一箱毛 | `cf.parcel-of-fur` | `mpox` |
| `injectables` | `ec_inj_arm` | `tw.sc.blank_in_the_arm` 手臂上的空白 | `cf.blank-in-the-arm` | `measles` |
| `meat` | `ec_meat_group` | `tw.sc.unknown_origin_meat` 來路不明的那一批 | `cf.the-sausage-round` | `fluh5` |

Rules for this family, enforced by `tests/taiwan/ecommerce.test.mjs`:

- **The platform is generic and unnamed.** Game text says 境外電商平台／跨境代購／社群團購. Real-world context belongs in the
  neutral `history` note (the 2003 US mpox outbreak traced to imported rodents; meat intercepted in parcels; WHO's estimate
  that about one in ten medical products in low- and middle-income countries is substandard or falsified). The dilemma is
  regulatory reach, demand and logistics — not a villain.
- **Everything is response-side.** No sourcing, no customs evasion, nothing that reads as instructions for obtaining such goods.
- **The animal emergency is never a human one.** African swine fever does not infect people; it runs as a parallel agricultural
  crisis (廚餘, 場區, 撲殺) and the press-conference scene is built around keeping the two apart.
- **False protection is its own hazard.** The injectables chain separates the infection from the people who believe they are
  vaccinated and are not, and from the loss of trust in the genuine programme that follows the story breaking.

The scenarios are written for national mode; each carries a `spillover` line describing what a global-mode continuation
would look like once the goods have crossed more borders. `simNeeds` for all three: nothing new in the engine beyond what
section 8 already lists — they use existing sim profiles, meters, surveillance ids and grants.

### 5.5 Clocks and the timeout ending

Every Case File has `clock: { unit, budget, label }`, and two properties are now tested (`tests/taiwan/clocks.test.mjs`):

1. **The budget can run out.** The slowest routes must exceed it; the best route must still fit (spending exactly the budget
   is allowed). Tune this with the cost of the dawdling choices, not by shortening the case. Spread that cost: no single
   choice may take more than 60% of the budget. The engine still grants an ending when the very last step overruns, so "fits"
   is tested strictly: every ordinary ending must be reachable with the clock not yet exceeded *before* the step into it.
2. **Running out is authored.** The engine rule is that exceeding the budget jumps to a node named `timeout`, `n.timeout` or
   `e.timeout`, and otherwise to the grimmest reachable ending. Every Case File therefore carries an `e.timeout` ending,
   written for that case, with a grim or catastrophic tone and its own effects. New Case Files must do the same.

### 5.6 Gap analysis and the second field pack

**Method.** A keyword scan of the Chinese text of the 384 events and 26 Case Files that existed before this pack. It counts
mentions, not depth, and a word can appear in passing; use it to find holes, not as a quality measure.

| Axis | What the scan found (before) | After (492 events, 34 Case Files) |
|---|---|---|
| Disease: absent from events | paratyphoid, shigellosis, amoebiasis, cholera, hepatitis B and E, HUS, Hib, meningococcal, listeriosis, CJD, tetanus, congenital rubella, Zika, yellow fever, strongyloidiasis, leprosy, latent TB, HIV, gonorrhoea, varicella, scabies, head lice, diphtheria, mumps, pneumococcal, toxoplasmosis, SFTS, *C. auris*, RSV, adenovirus | all present; listeriosis and meningococcal disease as Case Files only |
| Disease: over-represented | influenza 12, dengue 9 | 19 and 13: still the two most common, as in life |
| Setting: absent | respiratory care ward, postnatal centre, disability home, abattoir, camp site, concert, endurance race, eye clinic, home nursing | each at least 1 |
| People: absent | stateless children, visually impaired, sexual assault, family violence, death before notification | each at least 1 |
| Skill: thin | controls 2, second wave 1, reporting delay 1; dose-response, false spatial clusters, negative laboratory with strong epidemiology, RODS noise and wastewater 0 | each has its own scene in `craft-skills`, or a Case File |
| Point of view | health nurse 8, bureau chief 11, quarantine officer 19 (investigator 112, physician 55, director 63, command 116) | 28, 20, 22 (158, 80, 68, 116) |
| Region | 176 tagged, 27–31 in each region | 184 tagged. This gap was already even; the pack is mostly untagged so that it can run anywhere |
| Season | 68 events tied to months or a festival | 92 |
| Pathogen type | vector 17, zoonotic 40, enteric 48 | 25, 50, 66 |

**Still thin, for a later round:** the quarantine officer; fishing-crew shore accommodation (1); hepatitis C beyond the clusters
already written; indigenous-language interviewing; prisons outside tuberculosis and scabies; anything set in Kinmen or Matsu.

**The pack.** `events-field2/` holds 108 vignettes in ten themes (`FIELD2_BY_THEME`):

| Key | n | Content |
|---|---|---|
| `year-round` | 12 | a regional centre's year: school vaccination, severe influenza, New Year's Eve duty, varicella, lice, murine typhus, pertussis |
| `gut-and-liver` | 11 | typhoid group, shigellosis, amoebiasis, HUS, histamine, hepatitis B and E, antitoxin |
| `rare-notifications` | 10 | Hib, hospital legionella, CJD, AFP, congenital rubella, diphtheria, powder, port rats, a smallpox-like rash, *C. auris* |
| `travel-and-animals` | 12 | Zika, chikungunya, malaria, yellow fever papers, strongyloidiasis, toxoplasmosis, rabies stock, SFTS, swine variant influenza, leptospirosis, *Campylobacter* |
| `stigma-and-silence` | 13 | latent and resistant TB, a flight, a death before diagnosis, HIV, assault, syphilis, gonorrhoea, leprosy, mpox vaccine |
| `wards-and-homes` | 9 | scabies, care-home influenza, ventilator ward, psychiatry, postnatal centre, nursery, eye clinic, home nursing |
| `people-and-places` | 12 | abattoir, day labour, Eid, a concert, a child with no number, a masseuse's memory, a bruise, a flight at 21:45 |
| `craft-skills` | 12 | one method or one sentence per scene |
| `investigator-life` | 12 | first child death, a summons, timing pressure, authorship, credit, own error, retirement, a quiet Monday |
| `long-returns` | 5 | open only when an earlier small choice set a flag |

Another six chain-only events return 55 to 205 days after the choice that caused them.

**Writing rules for the pack.** The third choice is usually the reasonable, tired one, and its hint says what it cost. The mistake
belongs to a system before it belongs to a person. Nobody is a lesson: people who are poor, foreign, ill or undocumented know things
the investigator needs. A doctor's drug choice is mentioned only at the level found in public guidance, and never with a dose.

**Case Files** (tag `field-craft-2`):

| Id | Structure | Subject |
|---|---|---|
| `cf.forty-years-of-lunches` | gate | a typhoid carrier who cooks |
| `cf.eleven-people-one-tube` | reversal | a tuberculosis cluster made in a laboratory |
| `cf.nineteen-minutes-of-singing` | clock | meningococcal contacts, 24 hours |
| `cf.the-cold-dish` | deduction | listeriosis, controls, and wording a warning |
| `cf.what-the-river-knew` | branching | vaccine-derived poliovirus in sewage |
| `cf.the-fourth-operation` | threshold | group A streptococcus and a respected colleague |
| `cf.the-seventh-day-without-a-name` | nonlinear | neonatal tetanus and an undocumented mother |
| `cf.three-counties-one-mist` | retrospective | legionellosis, re-opened for an appeal |

### 5.7 Light scenes, memes and easter eggs

`events-light/` follows the three layers of the world packs (`src/data/events/light.js`, `fruit.js`, `meme.js`).

| Layer | Export | Count | Switch |
|---|---|---|---|
| Real and funny | `TW_LIGHT_EVENTS`: office 16, food 16, seasons 15, neighbourhood 23, duty 18, town 25, calendar 12, haunted 16, alert 13, abroad 12 (`LIGHT_BY_THEME`) | 166 | always on |
| Rumours, answered kindly (tag `rumour`) | part of the 166 | 9 | always on |
| Ticker lines that end a rest period | `LIGHT_TICKS` | 8 | always on |
| Openly absurd, real effects | `TW_MEME_EVENTS` | 57 decisions, 20 ticker lines | opt-in, locked twice |
| Easter eggs | `TW_EASTER_EGGS` | 64 | data for the HUD and meta layers |

**Tone.** The joke is on paperwork, meetings, systems, weather and lunch. Growers, vendors, aunties, temple volunteers, wardens
and clerks are the clever ones. The temple volunteer declines to divine a statistic; the Tao colleague and the Amis elder set
the terms; the workers' dormitory hosts the meal. North and south are both right about dumplings. Left out on purpose: the
Taichung gunfire joke (it mocks a place), quotations from real people, brands. The snack in the server room is only "green".

**Spacing.** A light scene needs the home system not overloaded, a phase other than the peak, falling or low deaths, and about a
week since the last death milestone (home 1, 10, 100, 1,000, 10,000; and the first death anywhere). Firing raises `tw.lt.rest`; a
ticker line lowers it 24 days later (`REST`). Measured over the 8 scenarios with 2 seeds each: about 3.8 a run for the `mitigate` bot, 4.6 for `eliminate`, 2.4 for `open`, at most 13 (365 days); about every second run meets a haunted scene. A run that collapses stays serious, and `white_coat` (120 days in a hospital)
shows none or one. Later pages of a story (`part()` in `dsl.js`) come 5–10 days after a choice, inside the same rest period, and are dropped if the days turn grim.

**The mango thread.** Mango is 忙果, "busy fruit": `mango_shift` → `mango_study` (season is the confounder) →
`mango_abroad`, which answers the mango festival notices of the world pack (`ft_mango_*` in `src/data/events/fruit.js`). Meme mode has `mango_hour`.

**Haunted wards and hotels** (`haunted.js`, tag `haunted`; 16 scenes, 4 of them rumours). Rules: no scene mentions a patient, a loss or a
real place; fieldwork finds an ordinary cause (a door seal, a flat battery, supper at three, a cleaning robot, a cat, energy saving), or
the scene stays warm and undecided; colleagues who knock first or lay out biscuits are professionals, and the game takes no side.
`that_room` is the operational version: a rumour empties an isolation room. Finding the cause or holding an offering brings surge
beds back, leaving it alone leads to `rumour_grows`, and scolding costs trust and staff. `no_room_four` → `two_metres` → `warm_chair` is a
mystery in three pages: the noises are the clue to a shared air duct, and the person who opened it is not blamed.

**Meme mode.** `withTaiwanMemeMode(config, pack)` returns a new config with `start.flags.meme = 1` and the events appended.
`twMemePack()` gives `{ defs, locales }`: load the locales before the game starts, and append the same `defs` to the
`content.extraEvents` given to `deserialize`. Label the run with `TW_MEME_MUTATOR.name` and `.desc`, keep it out of rankings, and
ask the player first. The global switch (`src/meta/meme.js`) skips campaign configs, so the Taiwan campaign needs its own.

**Easter eggs.** The contract is at the top of `eggs.js`. `trigger` holds one of `festival`, `monthDay`, `hour`/`minute`,
`typed`, `taps`, `clicks`, `nameIs`, `idleSeconds` or `when` (an engine condition); `payload` names a toast, ticker line, sound cue, melody,
visual, cursor or prop. Only eggs on the `game` clock may carry `effects`; apply those through the engine so that replays hold.
Player text is never voiced. Melodies (Beethoven; Bądarzewska) are in the public domain: synthesise them, do not
use recordings. The shop door chime is original and must not resemble a real one.
The kind `night` (`call_light`) needs one more rule in the runner: local hour equals `hour`, and today's local date falls inside one of `ranges`
(the seventh lunar month, 2026–2030). Haunted eggs have no sound and at most one slow change of light; under reduced motion only the text shows.

### 5.8 The cell broadcast

`tw.act.cell_broadcast` (or the scene `tw.cb_proposal`) opens two pages a day apart: `cb_draft`, one message in three drafts (precise but
too long, short but vague, an instruction without a reason), and `cb_send` (now, at seven after a second reading, jointly with the county, or
nationwide). Then the phones ring. Broadcasts spend patience, kept in `tw.cbs.recent`: the first is heard (`cb_fresh`), the second half
heard (`cb_tired`), from the third on people switch notices off (`cb_ignored`, counted in `tw.cbs.off`). A nationwide send counts
twice. Each unit fades after 21 days (`cb_fade`). A hurried send may carry a wrong date (`cb_typo`), and correcting it costs another ring.
Around it: `cb_footprint` (a broadcast reaches who is there now, not who was there before; naming the market hurts it),
`cb_county_words`, `cb_languages` and `cb_night_well` (ten past two in the morning, unsafe water).

**Sound.** `ALERT_CUES` maps an event id to `{ sfx: 'alert.cbs', opts: { phones, straggler } }`; play it as the card opens or the ticker line
arrives. The sound is original, never the real tone. `lt_cb_family_room` has no cue on purpose. Eggs carry `payload.sfxOpts`.

**Facts.** NCDR and NCC pages could not be opened. The length limit, the spill over county lines, the languages on screen and which classes can be
switched off are marked unverified in `factcheck.js`, and the text gives no figures for them. All mishaps are fictional.

### 5.9 Taiwan remembers what happened abroad

`events-abroad/` continues the 19 scenarios of the sixth campaign (`docs/ABROAD_INTEGRATION.md`) on Taiwan soil. It is part of
`ALL_TAIWAN_EVENTS`, so `buildPhase2` loads it without wiring. Nothing in it can fire in an ordinary Taiwan game.

| Part | Export | Count | Gate |
|---|---|---|---|
| The scenario's own story | `ABROAD_BY_SCENARIO[id]` | 4 or 5 situations each, 79 in all (131 definitions) | `tw.f.ab_<scenario>` |
| Reactions any start can cause | `ABROAD_SHARED` | 11 situations (13 definitions) | `ho.active` |
| Bringing the world home | `ABROAD_LIGHT` | 12 | `ho.active`, plus the spacing of §5.7 |

**Two sides of one situation.** `two()` in `events-abroad/dsl.js` writes a pair: `tw.ab_<id>` when the player did the thing abroad,
`tw.ab_<id>_alt` when not. Title and choices are the same; the body, hints and effects differ. There are 54 pairs, at least
two per scenario. Keys that start with `ho.` read a story flag of the first phase directly.

**Slow diseases.** The deer, transfer-orders and hedgerow stories stay open in phases 6 and 7, because the ruleset enters
"recovery" within a month when little spreads.

**Pacing.** Story scenes carry a high weight, but they and the shared scenes have their own engine categories (`abroad`,
`abroad-shared`), so they alternate with everything else. Measured over 38 real handoffs (19 scenarios, first or last choice
throughout abroad, 90 days in Taiwan): 3.6 story scenes, 2.0 shared and 0.6 light among about 16 events; never fewer than two
story scenes.

**Tone.** No scene blames a nationality; at the restaurant door the kind choice is also the one that finds cases. The nickname of
chronic wasting disease appears once, in quotation marks, in a headline that the same text corrects. "Not detected" is never
written as "safe".

## 6. National variables and endings

Endings are in `TAIWAN_ENDINGS`; conditions are ANDed; the first true one in descending `priority` wins; `immediate` ones are
checked daily. `tw.end.quiet_endemic` is the catch-all. **The engine must supply:**

| Variable | Definition |
|---|---|
| `home.deathsPerMillion` | true deaths in own nodes ÷ own population × 1e6 |
| `home.hospOverloadDays` | days on which any own node with over 200,000 people had hospital load above 1 |

`trust`, `vaxCoverage`, `cases7`, `rt` and similar globals are worldwide in the engine. In national mode they should be computed
over own nodes, which the endings assume.

### Scenario rules

`scenario-rules.js` holds what the engine needs; both scenario files are wrapped in `withRules()`.

- `start.pc` and all other start values are on the engine's 0–100 scale. Do not multiply them.
- `start.maxDays` ends every scenario (120–365 days). None is open-ended.
- `objectives[].rule` is the goal in the engine's condition DSL. `objectiveDefs(scenario)` returns ready `ObjectiveDef`s for
  `createGame({ extraObjectives })`, with ids `tw.ob.<scenario>.<objective>`. The short `when` string is kept for older readers only.
- `caseFiles` lists two core Case Files; `caseFileOffers` adds the moment (`when`) for each, by slot: `core`, `posting` (the
  chosen home centre), `joint`, `reserve`. `caseFileOffers(scenario, posting)` returns the list for one game. All 34 are offered somewhere.
- `unnamed.route` tests `identified` only: "transmission routes confirmed" has no engine variable.

National variables: `f.x` is a story flag, `m.x` a meter, `home.*` the national equivalents of world variables.

| Ending | Tone | Condition in words |
|---|---|---|
| commander_out | grim | confidence collapses (immediate) |
| surge_break | catastrophic | 30 overloaded days and 900+ deaths per million |
| left_behind | grim | care homes abandoned, 120+ per million |
| split_nation | grim | central–local cooperation below 12 |
| shared_light | triumphant | open science, international linkage 75+ |
| zero_kept | triumphant | under 20 per million, staff not exhausted, no coexistence |
| orderly_open | bittersweet | coexistence with trust intact |
| model_pupil | pyrrhic | excellent numbers, burnout 60+ |
| vaccine_chaos | grim | queue-jumping excused, low coverage |
| watched_island | pyrrhic | privacy backlash 75+ |
| quiet_endemic | bittersweet | otherwise |

## 7. Data provenance

This is a simulation data set, **not a citable source**. Baseline: end of 2023, "a normal year".

| Field | Status |
|---|---|
| Population | Rounded from household registration. Total 23,417,800 against the official 23,420,442 |
| Area, coordinates, codes, townships (368), Indigenous townships (55) | Official values, rounded; coordinates are hand-placed near the main urban area |
| Beds, physicians, 65+ share | Rounded approximations of published statistics, scaled so that national averages fit (7.19 beds, 2.26 physicians per 1,000; 18.2%). Single counties may be off by 5–15% |
| Migrant workers | National total and Changhua match published figures; the others are approximate |
| Medical centres | 20, following the 2024 accreditation cycle as reported in the press; counties inferred |
| Isolation hospitals (133), response hospitals | Regional totals plausible (134 in 2016, 139 in 2022); **county split is estimated** |
| Negative-pressure beds (1,132) | National total from early-2020 briefings; county split estimated |
| ICU, trust, wash, vaccine infrastructure, tourism, night markets, urban share | **Game-calibrated estimates** |
| Temples | Total near the official register; county split approximate |
| GDP per capita | **Invented allocation**. No official county GDP series exists |
| Links | Weights 0–1 are design estimates from geography, rail and flight patterns, not traffic counts |
| Port arrivals | 2019-like, rounded |

### Fact check (2026-12-25)

The full table, with a source for each claim, is `src/data/taiwan/factcheck.js`: 102 claims: 67 verified-original, 16 verified-extract, 9 secondary, 10 unverified.
Before the original pages could be opened it was 84 claims: 52 verified (all by extract), 21 secondary, 11 unverified.

**How it was read.** "Verified-original" means the page was opened and the passage read, on cdc.gov.tw, law.moj.gov.tw, who.int, ecdc.europa.eu or
PubMed Central. "Verified-extract" means only a search extract was seen: mohw.gov.tw and the file store behind `www.cdc.gov.tw/Uploads`
(`sacdctwnprddata01.blob.core.windows.net`) were not reachable, and the US CDC site refuses automated readers. Each entry gives the article
or page title and a paraphrase of 25 words or fewer.

| Text corrected | Was | Now |
|---|---|---|
| Fine for leaving isolation (`f_refuse_isolation`) | NT$200,000 minimum (COVID-19 special act, expired) | NT$60,000 minimum (Communicable Disease Control Act) |
| TB flight contacts (`f2_st_tb_flight`) | Flight four months ago | Ten weeks ago; guidance stops at three months |
| False-positive TB cultures (`eleven-people-one-tube`) | 2–3% | About 1–3.5% |
| Meningococcal disease (`nineteen-minutes-of-singing`) | One in ten die; 1–2 in ten survivors harmed | 10–15 in 100 die; one in five harmed |
| Listeriosis incubation (`the-cold-dish`) | Usually 1–4 weeks | Often 2–3 weeks, up to about 70 days |
| Neonatal tetanus onset (`the-seventh-day-without-a-name`) | 3–21 days, then 3–14 days | 3 days to 2 weeks, about day 6 or 7, at the latest about day 28 |
| Pertussis vaccine in pregnancy (`quietest-cough`) | Weeks 28–36 | Weeks 27–36 |
| Group A strep threshold (`the-fourth-operation`) | Two cases in a short period | Two of the same strain; one is often enough now |
| 2018 measles cluster (`white_coat`) | One case with 852 contacts | More than 4,600 contacts in all |
| Negative-pressure capacity (`codex.ward`) | About 1,100 rooms | About a thousand beds |
| Cremation within 24 hours (`funeral_capacity`) | A rule, then "as a rule" | A custom of the funeral trade; the law sets 24 hours only for category 1 diseases |
| Botulinum antitoxin (`nine-hours-of-sky`) | One central stockpile | Held at the six CDC regional centres |
| African swine fever (`unknown_origin_meat`) | Stopped at 2018 | Adds the first domestic case, October 2025 |

**Settled by the original pages** and taken off the practitioner list: the botulinum antitoxin route; return to food work after typhoid (three
negatives, two for paratyphoid); hospital legionella action levels; Hib prophylaxis at home (a child under five); dengue spraying (50 metres,
auxiliary, local government decides); costs after a sexual assault; PrEP criteria; a further syphilis test before delivery (advised at high
risk); CJD and *Candida auris* precautions (the last by extract).

**Left to practice, so a practitioner should read the scene** (`PRACTITIONER_REVIEW` lists the content ids): priority when rabies immunoglobulin
is short; requesting diphtheria antitoxin; the current flight chapter of the TB manual; public mist equipment; travellers without a yellow fever
certificate; contract disputes at the airport; hospital deposits without papers; island transfer and malaria drug stock; county counts of
isolation hospitals and negative-pressure beds.

The 2015 dengue season is given as 43,419 local cases and 228 deaths; earlier releases have lower totals, so the text says "more than two hundred".

**Coordination pack, for a person with field experience to check:** division of powers under the Communicable Disease Control Act and the fines, how
cases are assigned when residence, workplace and place of infection differ, real system screens and hand-off states, contract and budget cycles, and
the island transfer procedure. The scenes simplify all of these. In the Case Files: hepatitis A and pertussis prophylaxis, and maternal vaccination.

The eight Case Files of the second field pack (5.6) should also be read by a specialist in each disease.

**The regional pack also needs people to check it:**

- Community review: Amis (Ilisin, age sets, *faki*), Bunun, Truku, Tao (flying-fish season rules), Paiwan (*vuvu*), Atayal (*yaki*) and Thao details and
  names; Hakka romanisation; the Japanese text.
- Ritual descriptions: Yimin, Lukang, Yanshui, Xigang, Donggang (interval and next date), Keelung and Toucheng.
- Clinical wording: melioidosis, scrub typhus, rubella in pregnancy, *Angiostrongylus*, tuberculosis contact thresholds.
- Numbers inside scenes (staff, beds, distances, prices, passengers) are invented for the scene unless listed above.

## 8. Integration notes

### Sim
- `toEventDefs(ALL_TAIWAN_EVENTS, { homeScope, posting })` returns `{ defs, locales }`. Pass `defs` as
  `config.extraEvents` with `mode: 'national', home: 'TWN'`, merge `locales` into i18n, and check `state.xevSkipped`.
- **Needs engine work: a `home` effect scope.** Without it the adapter falls back to `all`, which also changes foreign nodes.
- **Needs engine work**: replace the node `TWN` with the 22 from `buildTaiwan(geo).nodes`. National imports
  should enter through `PORTS`, in proportion to `arrivals`. `links` index pairs refer to `buildTaiwan().nodes`, so offset them.
  `mergeWorld` in `tests/taiwan/engine-smoke.test.mjs` is a working reference; the test plays 300-day games in the real engine with it.
- A controller must initialise the meters, clamp them to 0–100 (the engine does not clamp flags) and maintain `tw.phase`, `tw.month` and
  `tw.fest.*` each day.
- Pace: 822 events (1.9 MB of definitions, much of it the spacing conditions of the light scenes; 2.2 MB of text in three languages, both as UTF-8 JSON) need one every 4–7 days, not 11–22. Because a pending decision halts `step()`, queue no more than one.
- A follow-up keeps its parent's target county even if its own filter names another. Re-pick the target when `where` fails.
- Skip the built-in world events in national mode where they assume an international agency.
- Scenarios map to sim profiles through `simScenario`; `summer_classroom` uses `ev71`. Durations, goals and Case File offers: "Scenario rules" above.
- `mystery` and `history` packs are separate; the Case File library already loads `casefiles/index.js`.

### Render
- Geometry: `assets/geo/taiwan.json`, joined on `node.code`. Kinmen and Matsu lie near the Chinese coast; use an inset or a
  camera stop, and never drop them.
- Draw commuting as light along the west coast, rail as pulses, air and sea as arcs. `VENUES` (27) are camera stops for events.
- Region centres (`regions.*.centre`) are the camera targets for field cuts.

### HUD and audio
- Show the clock counting down to 14:00. Five numbers at most: new domestic, new imported, untraced share, hospital load, and
  the weakest meter.
- Costs in NT$ as 億 and 萬 in Chinese and Japanese (億元, 万元), NT$ million or billion in English.
- Speaker ids in command events are listed per event; frontline events use the `pov` id as speaker.
- Codex: `INSTITUTIONS` (29) in 9 `CODEX_CATEGORIES`, with `related` links. Link the first use of a term in events to its entry.
- Tone check: no sirens under a death report. Silence and room tone.

## 9. Files

| File | Content |
|---|---|
| `index.js`, `counties.js`, `links.js`, `ports.js`, `calendar.js` | Nodes, links, regions, 13 ports, 27 venues, 13 festivals |
| `events-draft.js`, `events/*.js` | 116 command events |
| `events-frontline.js` | 31 field vignettes, `POV_ROLES` |
| `events-regional/*.js` | 92 regional events, `REGION_CAST`, `castEpilogues`, `REGION_PROFILES`, `POSTING` |
| `events-coordination/*.js` | 53 centre–bureau events, `COUNTERPART_CAST`, `RELATION_TIERS`, `counterpartEpilogues` |
| `events-field/*.js` | 62 field-craft events by kind of investigation, `FIELD_BY_TYPE` |
| `events-ecommerce/*.js` | 30 events in three chains, `ECOMMERCE_BY_FAMILY` |
| `events-field2/*.js` | 108 field events in ten themes, `FIELD2_BY_THEME` |
| `events-light/*.js` | 166 light scenes, 8 ticker lines, the opt-in meme pack, 64 easter eggs (§5.7) |
| `events-alert/*.js` | The cell broadcast: 12 events of the mechanic, 13 light scenes, 7 memes, 6 eggs, `ALERT_CUES` (§5.8) |
| `events-abroad/*.js` | Taiwan after a start abroad: 79 situations for 19 scenarios, 11 shared, 12 light scenes (§5.9) |
| `events-all.js` | `ALL_TAIWAN_EVENTS`: all 822 (never the memes) |
| `endings-draft.js` | 11 endings |
| `actions-draft.js`, `actions/*.js` | 65 actions |
| `scenarios-draft.js` | 8 scenarios with history notes |
| `scenarios-ecommerce.js` | 3 goods-of-unknown-origin scenario drafts (`ECOMMERCE_SCENARIOS`) |
| `scenario-rules.js` | End day, engine objectives and Case File offers for all 11 scenarios |
| `factcheck.js` | Claims, status, sources, `PRACTITIONER_REVIEW` |
| `institutions.js` | 29 codex entries |
| `casefiles/*.js` | 34 playable field investigations |
| `dsl.js`, `adapter.js`, `field.js` | Notation, conversion to engine events, Case File outcome mapping |

Tests: `node --test "tests/taiwan/*.test.mjs"`.
