# 「境外起源」 Origin Abroad — integration notes (campaign 06)

Campaign id `abroad`, order 60. An outbreak starts in one of six other countries (Phase 1, on the focus-country
engine, SIM_API §17.1); what the player decides there sets how it reaches Taiwan and how much Taiwan knows; the player
then takes the Taipei desk (Phase 2, Taiwan Command started from the engine handoff, SIM_API §17.3).

Content: `docs/ABROAD_BIBLE_A.md` (Japan 4, Korea 3, Philippines 3) and `docs/ABROAD_BIBLE_B.md` (Singapore 3, United
States 3, United Kingdom 3). 19 scenarios, 86 endings abroad.

## 0 For the Taiwan author: the flags Phase 2 starts with

Every flag below is a numeric story flag set to 1 in `config.start.flags` on day 0 of the Taiwan phase (condition:
`{ flag: 'tw.f.ab_…' }`). The engine also sets `ho.active`, `ho.day`, `ho.quality` (0–100), `ho.route.<kind>`,
`ho.detected`, `ho.unknown.<item>` and carries `ho.ab.*` (every Phase-1 flag, e.g. `ho.ab.m.coord`). A reactive event
should be `once`, gated on the flag **and** on the Taiwan ruleset's own phase, and should change something a player can
see (a gauge, a seed, a delay, an option that is free instead of paid). "Good" flags are things Taiwan was given;
"bad" flags are debts. Shared flags are set by several scenarios, so write them once, agent-neutral.

**Shared (write once)**

| flag | set by | meaning | event idea |
|---|---|---|---|
| `tw.f.ab_bilateral_channel` | jp.onsen, kr.ward, kr.suneung, kr.dmz, ph.bagyo | a direct line between the two health authorities exists | Day 1–5: the counterpart phones before the press does. Choice: use the list quietly (tracing load −, `data` +) or announce the cooperation (`intl` +, small `priv` cost) |
| `tw.f.ab_test_ready` | jp.onsen, jp.hakucho, jp.obon, ph.bagyo, ph.barko | sequence / assay was public before arrival | The reference laboratory has a working test on day 0: grant the diagnostic early or cut its lead time; event asks how widely to release it (reference lab only vs. regional labs) |
| `tw.f.ab_superspread_known` | jp.onsen, jp.loop, kr.suneung (bad endings) | the outbreak abroad ended in a mass-gathering wave, and Taiwan watched it | A large event in Taiwan is two weeks away (ruleset festival): the public already expects a decision; cancelling costs less `ly`/trust than usual, holding it costs more |
| `tw.f.ab_one_health_model` | jp.hakucho, kr.dmz | a working shared desk between health and agriculture was handed over | Agriculture and health agencies offer to sit at one table from day 1: free `local`/`data` gain, or decline and keep separate reporting lines |
| `tw.f.ab_flyway_alert` | jp.hakucho, kr.dmz | migratory-bird tracks / ringing stations were alerted | Wetland ringing stations and coastal farms report early: one extra early signal in a coastal county (Yilan, Yunlin, Tainan) before the first human case |
| `tw.f.ab_clinic_exposure` | kr.ward, kr.dmz | the first patient went to a clinic / emergency room unannounced | Day of first arrival: a clinic exposure with staff contacts; choice between closing the clinic for 14 days and monitored working (burn vs. capacity) |
| `tw.f.ab_distrust` | jp.loop, ph.barko | information from the origin country was hidden once; Taiwan's press does not trust it | Briefing event: reporters ask why the foreign figures should be believed. Candid answer costs `intl`, a smooth one costs trust later |

**Per scenario**

| scenario → ruleset | flag | meaning | event idea |
|---|---|---|---|
| jp.onsen → first_flight | `tw.f.ab_jp_onsen` | marker: charter returnees from a hot-spring town | Returning seasonal ski-resort staff share dormitories in Taoyuan/Hsinchu: early dormitory cluster option (test all vs. symptomatic only) |
| jp.hakucho → silent_sheds | `tw.f.ab_jp_hakucho` | marker: avian agent along the flyway | A poultry farmers' association asks whether Japan's culling compensation will be matched |
| jp.obon → white_coat | `tw.f.ab_jp_obon` | marker: exchange students home from a hospital-town outbreak | A university dormitory asks for guidance for returned exchange students |
| | `tw.f.ab_inflight_exposure` | an ill student flew: 160 contacts on board | Day 0–3: the passenger manifest arrives; trace all rows (tracing load +, seeds caught +1) or three rows around the case |
| jp.loop → unnamed | `tw.f.ab_jp_loop` | marker: supporters back from a tournament | Supporters' club chat groups: ask the club to pass a symptom notice |
| | `tw.f.ab_setting_known` | Taiwan knows the transmission setting (smoking rooms) | Investigation shortcut: the first cluster's setting is found in days, not weeks (`data` +, one hidden-truth axis revealed earlier) |
| kr.ward → white_coat | `tw.f.ab_kr_ward` | marker: medical-travel patient returns | Medical-travel agencies are asked for client lists |
| | `tw.f.ab_privacy_warning` | Korea's disclosure of patients' movements went too far | Pressure to publish the Taiwan patient's movements: the public has seen what happened abroad; publishing costs `priv` double, refusing costs less trust than usual |
| | `tw.f.ab_flag_model` | an eligibility-screen flag (travel history at registration) can be copied | NHI card travel-history prompt available from day 1 at reduced cost |
| kr.suneung → summer_classroom | `tw.f.ab_kr_suneung` | marker: concert tour and fans | The Kaohsiung concert date: hold, hold with measures, postpone |
| | `tw.f.ab_venue_model` | Seoul's venue arrangements can be reused | The "with measures" option of the concert event is cheaper and more effective |
| kr.dmz → twenty_one_days | `tw.f.ab_kr_dmz` | marker: birdwatching party, tick-borne agent | The tour operator hands over the party's itinerary in Taiwan |
| | `tw.f.ab_ipc_guidance` | resuscitation precautions were written down abroad | Hospital IPC event: adopt as written (noso −, small supply cost) or wait for local review |
| | `tw.f.ab_trial_open` | a treatment trial accepts Taiwanese hospitals | A medical centre asks to join: earlier treatment knowledge, ethics-review delay as the price |
| ph.bagyo → twenty_one_days | `tw.f.ab_ph_bagyo` | marker: fishing crews after a typhoon | Fishing harbour (Donggang, Nanfang'ao, Qianzhen): crew on boats already at sea |
| | `tw.f.ab_shore_observation` | 14 days ashore before sailing, no wage docking for illness | Crew report fevers honestly: one seed caught at the harbour; shipowners ask who pays for the idle days |
| | `tw.f.ab_hidden_fever` | crew left hiding fevers | A boat radios in with three sick crew, five days out: recall the boat, or send a doctor |
| ph.bakuna → southern_summer | `tw.f.ab_ph_bakuna` | marker: dengue-like agent with returning migrant workers | Brokers and dormitories in Kaohsiung/Tainan industrial zones |
| | `tw.f.ab_worker_card` | a three-language symptom card travels with returnees | Clinics see workers earlier: reporting delay − in two southern counties |
| | `tw.f.ab_lineage_known` | lineage and severity data reached Kaohsiung and Tainan | Hospitals pre-position for severe cases: `supply`/bed decision with real numbers |
| | `tw.f.ab_container_lesson` | "count pupae, not containers" | Vector-control choice becomes available: targeted source reduction beats blanket spraying |
| | `tw.f.ab_vaccine_doubt` | the vaccine controversy travelled back with the community | Vaccination briefing: doubt in migrant communities; an interpreter-led session vs. a leaflet |
| ph.barko → unnamed | `tw.f.ab_ph_barko` | marker: cruise call and chilled seafood | The ship's second call (Keelung after Kaohsiung) |
| | `tw.f.ab_ship_warning` | the Maritime Declaration told the truth, six hours ahead | The port health office boards with the right kit: first seeds caught, no ward exposure |
| | `tw.f.ab_food_channel` | export lot data volunteered | Border inspection samples the right lots: targeted hold instead of a blanket ban |
| | `tw.f.ab_food_scare` | prawns tested positive at the border | Market panic about seafood: fishermen's association, price collapse, a briefing question |
| sg_block_nine → first_flight | `tw.f.ab_sg_block_nine` | marker (2 pack events read it) | — |
| | `tw.f.ab_b9_second_ship` | a second bulk carrier reached Taichung unannounced | Taichung port: crew already ashore; quarantine the berth or trace shore leave |
| sg_airside → first_flight | `tw.f.ab_sg_airside` | marker (2 pack events) | — |
| | `tw.f.ab_air_unknown_backlog` | no data on three weeks of transit passengers | Look-back choice: text every arrival who transited (cost, `priv`) or wait for cases |
| | `tw.f.ab_air_crews_advised` | Taiwanese crews had clear self-monitoring advice | A cabin crew member reports on day one of symptoms: one chain cut early |
| sg_stall_seventeen → unknown_origin_meat | `tw.f.ab_sg_stall_seventeen` | marker (2 pack events) | — |
| | `tw.f.ab_s17_direct_mail` | online direct buyers were never told | Parcels are in homes: courier records request (privacy) vs. public appeal |
| | `tw.f.ab_s17_lid_codes` | a lid-code table identifies repacked jars | The recall can name jars exactly: retailers keep the rest on the shelf (economy +) |
| us_long_season → unknown_origin_meat | `tw.f.ab_us_long_season` | marker (6 pack events) | — |
| | `tw.f.ab_cwd_lots_known` | export lot numbers and consignee lists reached Taipei | The recall starts from importers' delivery notes: fewer exposed, herbal-trade guild cooperates |
| | `tw.f.ab_cwd_farms_blind` | frozen semen not traced shipment by shipment | Nantou deer farms are found only afterwards: movement standstill comes late, compensation dispute |
| | `tw.f.ab_cwd_plain_name` | releases abroad use the correct name | Headlines in Taiwan say chronic wasting disease, not the nickname: one infodemic event is skipped or softened |
| us_blue_ribbon → first_flight | `tw.f.ab_us_blue_ribbon` | marker (2 pack events) | — |
| | `tw.f.ab_fair_one_health_ready` | human–swine sequence sharing as a template | Agriculture offers pig-farm sampling near the science park without being asked |
| | `tw.f.ab_fair_h2h_known` | household attack rate and age pattern known | Home-isolation guidance can be specific (who in the household is at risk): compliance + |
| us_transfer_orders → white_coat | `tw.f.ab_us_transfer_orders` | marker (2 pack events) | — |
| | `tw.f.ab_tr_hidden_chain` | an earlier repatriated patient was never followed up | A New Taipei nursing home already has spread: screening sweep vs. targeted |
| | `tw.f.ab_tr_family_page` | a one-page note for families exists in Chinese | Families accept screening and contact precautions: fewer refusals, less `burn` |
| uk_winter_pressures → first_flight | `tw.f.ab_uk_winter_pressures` | marker (2 pack events) | — |
| | `tw.f.ab_wp_society_note` | student societies passed a Chinese note round | Returning students self-report and stay home three days: seeds found earlier |
| uk_hedgerow → silent_sheds | `tw.f.ab_uk_hedgerow` | marker (2 pack events) | — |
| | `tw.f.ab_hr_no_list` | nobody followed up the visitors' book | No list of returned farm volunteers: appeal through the working-holiday office |
| | `tw.f.ab_hr_cheese` | raw-milk cheese was posted abroad with no notice | Parcels of cheese: customs look-back, a food-safety notice |
| | `tw.f.ab_hr_cattle_seq` | cattle sequences were supplied | The agriculture ministry can compare with domestic herds at once: a clean result is believed |
| uk_freshers → white_coat | `tw.f.ab_uk_freshers` | marker (2 pack events) | — |
| | `tw.f.ab_fr_other_teams` | teams from two other affected universities arrived as planned | The debating tournament: two more delegations in the hostel; prophylaxis for all vs. for contacts |
| | `tw.f.ab_fr_hosts_briefed` | hosts hold a model symptom notice that names no team | The host university sends the notice without stigma: students come forward |

## 1 Files

| file | what |
|---|---|
| `src/data/abroad/index.js` | the catalogue: packs A and B behind one scenario shape, loaded per country |
| `src/campaign/abroad/engine.js` | pure recipe: focus world, Phase-1 config, the carry (handoff), Phase-2 content |
| `src/campaign/abroad/plugin.js` | `createAbroadPlugin` (Phase 1), `createArrivalPlugin` (Phase 2 wrapper), `handoffView` |
| `src/campaign/abroad/register.js` | registration, `setup` (picker), `create` for phase 1 / phase 2 / restore |
| `src/campaign/abroad/strings.js`, `strings-card.js` | interface text, three locales |
| `src/campaign/abroad/manifest.js` | the 86 ending ids and titles for `app.meta.registerMode` (generated; a test keeps it in step) |
| `src/ui/national/abroad.js`, `abroad-page.js`, `words.js` | picker, orders / ending / handoff / arrival cards, the debrief page, wording overrides |
| `tests/campaign-abroad/abroad.test.mjs` | headless tests (§7) |

## 2 The catalogue (`src/data/abroad/index.js`)

`AB_COUNTRIES` (6, with governance model and scenario count) is static and tiny; `loadCountry(cc)` imports one country's
pack on demand and returns `{ country, command, institutions, scenarios }`; `loadScenario(id)`, `loadAll()`.
Scenario ids are the packs' own and are stable: `ab.<cc>.<key>` (pack A), `ab.sc.<cc>_<key>` (pack B).

One `AbScenario` shape for both packs:

```
{ id, key, cc, iso3, pack: 'a'|'b', difficulty, weekly, title, tagline, synopsis, pov, year, startISO,
  place { name, lat, lon }, originRegion,
  desks [{ id, level: 'local'|'regional'|'national', name, institution, role }],
  acts [{ n, from, to, title, brief }], span,
  meters [{ id, init, good, name }], objectives [{ id, text, rule }],
  endings [{ id, tone, priority, when, title, text, taiwan }],
  cine { opening, handoff }, pathogen { name, agentName, syndrome, desc, note },
  route { kind, engineKind, title, text, why, port }, taiwan { scenario, note, events },
  build()  → { scenarioDef, events, locales, calendar, lightIds }       // engine definitions
  cases [{ def, act }], caseEffects(effects) → engine effects,
  pickEnding({ flags, evalCond, engineEndingId }) → ending,
  resolve({ flags, meters, endingId }) → { twScenario, arrivalDay, seeds, intel, meters, surv, flags, variant, overrides, notes, base } }
```

What the adapter does to pack data (the packs themselves are untouched except §8):

- origin: every scenario def gets `origins: [[originRegion, null]]` (a region of the focus world; the packs name the country);
- wording: the def gets `nameKey / agentKey / syndromeKey / descKey = abroad.sc.<key>.*`, registered from the pack's trilingual names in both phases, so the HUD shows the fictional agent's own name;
- `catDeaths` is raised out of reach: Phase 1 is judged by the pack's endings, not by the engine's death ceiling;
- a reservoir placed in the country as a whole is spread over the focus world's regions (`RESERVOIR_NODES`);
- pack B desk ids become `<scenario key>.<desk>`; speakers `desk` / `narrator` are mapped to the first desk / `command`;
- pack A light events get the `ab.lt.rest` gate that pack B already has, and half their weight.

Regions (`focusDef(cc)`) are the integrator's: Japan 6 blocs, Korea 6, Philippines 5, United States 7 (the pack's
`US_UNITS` ids), United Kingdom 6 (`UK_UNITS`), Singapore a single unit added with `country: { like: 'MYS', … }`.
Governance: JPN `request`, KOR `central`, PHL `devolved`, SGP `citystate`, USA `federal`, GBR `devolved`. No single-unit
country uses `devolved` or `federal` (tested).

## 3 Phase 1 (focus engine)

`buildPhase1(sc, { desk })` → `createGame(focusWorld, { focus, scenario, startISO, flagPrefix: 'ab', keyMap, meters,
calendar, nationalCore: false, coreEvents: false, maxDays: span + 40, start, pacing, extraEvents })`.

- **Gauges** are the pack's (`config.meters`); ids that coincide with engine gauges (`local`, `data`, `burn`, `priv`, …) keep the engine mechanics. The top bar shows trust and the first four pack gauges.
- **Acts**: pack A leaves the act flag `ab.act` to the runner (the plugin sets it from the act table every day); pack B raises it with its own curtain events. Each new act shows a title card (cue `act:abroad-<n>` if cine ever has it).
- **Decisions** come from the packs' events through the normal decision flow; speaker labels are the desk names (`hud.speaker.<deskId>`).
- **Light events**: gated by `ab.lt.rest`, half weight, at most 3 per phase.
- **Embedded Case Files**: each at 35 % of its act, optional (take / leave to colleagues); results go through `sc.caseEffects` into the pack's gauges and handoff levers.
- **Desk**: a point of view with a small head start (`seatBonus`: local −5 front-line load, regional +5 coordination, national +5 data/sharing). The packs give desks no mechanics; this rule is the integrator's.
- **End**: the engine's own ending or day `span`, whichever comes first; then the handoff beat (§4) and `ctx.finish`.

## 4 The handoff beat

`makeCarry()` picks the ending abroad (`sc.pickEnding`), resolves the pack's handoff rules (`sc.resolve`), and calls
`sim.exportHandoff(state, world, { target: 'TWN', route, quality: intel / 100, seeds: { fixed, jitter, window } })`.
The carry `{ v, scenarioId, desk, endingId, endingTone, resolved, handoff, record }` is plain JSON, 3–11 kB.

Presentation, in order: ending title card → ending card (text, days, cases, deaths, decisions, gauges) → title card
「它在路上了 / IT IS ON ITS WAY」 with cue `act:abroad-handoff` (cine answers with its generic act scene; the card is the fallback) →
narrated beat from the pack's `cine.handoff` and route text → the handoff card: the route, why Taiwan, what Taiwan knows
(the ending's Taiwan paragraph), three numbers against the pack's baseline (arrival day, first infections, information
quality), where it lands, what is still unknown, and "because of what you did" (the pack's notes for every rule the
player's flags triggered). All text is the packs'.

Round 2 additions to the beat: the ending card and the handoff card carry the scale line (§10) and the date it leaves with its season (§11). The handoff card separates two things that used to contradict each other: **data sharing** (0–100, against the baseline: how much of what was established reached Taiwan in time) and **what was established abroad** (two lists in a fixed order, established / not established when it left, from the handoff's `pathogen.known` and `pathogen.unknown`). Its last line says that phase one is complete and that the mission is scored once, after the Taiwan phase.

## 5 Phase 2 (Taiwan Command)

After the handoff card the plugin calls `ctx.finish()`; its `onEnd` returns `{ handled: true, endingId, tone, next: { campaign: { id: 'abroad', options: { phase: 2, scenario, desk, carry } } } }`, so the controller autosaves, shows the career's result page for the phase abroad, and starts the next session itself (commander and difficulty carried by the controller).
`buildPhase2(carry, sc)` builds the Taiwan ruleset the pack names (`buildTaiwanContent`) and changes exactly this:

- `config.handoff = carry.handoff`; no `scenarioId`, so the engine uses the handoff's pathogen def (the abroad agent, re-based to the handoff day); with pack overrides `config.scenario = { ...def, ...overrides, seedInf: 0, preDays: 0 }` (a reservoir process stays, the pack's Taiwan-side processes are added to it);
- no `startISO`: the calendar continues from the day the outbreak left;
- gauge deltas, surveillance levels and `tw.f.ab_*` flags from the resolved handoff go into `config.meters` / `config.start`;
- pack B's Taiwan events (`handoff.taiwan.events`, gated on `tw.f.ab_<key>`) are added through the Taiwan adapter.

`createArrivalPlugin` wraps `createTaiwanPlugin`: id `abroad`, arrival card first, the normal Taiwan cold open after it.

## 6 One save, one debrief, the career

- **Save**: both phases write the same campaign id to the same slots. Phase 1 state: act, case files, light count, decisions, and the carry once it exists (a save made during the handoff beat restores into the beat). Phase 2 state: `{ v, phase: 2, arrived, tw: <Taiwan plugin state> }`; the carry travels in the save's `campaign.options.carry`. Every carry read from options or a save passes `cleanCarry` (strict field-by-field sanitiser plus `sim.validateHandoff`); a Phase-2 save whose carry does not validate returns the player to the campaign list instead of starting anything.
- **Debrief**: the Taiwan debrief with one extra page after the ending: the ending abroad, the Phase-1 record and gauges, and "what your decisions abroad changed" (arrival day, infections carried in, information quality, each against the baseline; the notes; the number stopped at the border).
- **Career** (META_API): `registerMode({ id: 'abroad', endings })` with the 86 endings abroad. **A playthrough is one mission: one career entry and one result page, at the very end.** Phase 1's `onEnd` returns `{ handled: true, record: false, next }`: the controller then skips `game:end`, `meta.onRunEnd` and the coda and goes straight to `next` (it carries difficulty and the commander's name itself in `leave(next)`, so no campaign module ever reads the name). At the handoff the player sees the ending abroad and the handoff card, whose last line says the mission is scored once (`abroad.phase.done`). Phase 1's ability scores are taken at its end with the career's own scorer (handed to the plugin by `register.js` as `scoreAbilities`), packed as `carry.p1 = { days, ab: { ability: 0–100 | null } }`, validated by `cleanCarry`, and returned by Phase 2's `onEnd` as `phases: [carry.p1]`. `meta/record.js` (`withPhases`) then scores each ability as the mean over the phases that tested it, weighted by their length; the run row is recorded under the ending abroad, the Taiwan ending travels in `override.model.twEndingId`. Known limits: the run row's days and deaths are those of the Taiwan phase (the abroad page of the debrief has the other half); field experience banked during Phase 1 by meta's live trackers is dropped at the session switch.

## 7 Tests (`tests/campaign-abroad/abroad.test.mjs`)

Catalogue shape and governance rule; string completeness in three locales and every key the code names; the cervid
reservoir; then for each of the 19 scenarios: every event def validates; Phase 1 through the plugin with a scripted
choice policy (first / last / rotating; `ABROAD_FULL=1` runs all three for every scenario), a save and restore in the
middle, the handoff reached and presented; **for every ending of the scenario** a handoff resolved from the final state
by naming the ending, validated, and a Taiwan game started from it with its flags set; Phase 2 through the plugin for
60 days (or to a Taiwan ending) with a save and restore at day 30; the combined debrief model.

Limit, stated plainly: the scripted policies reach one to three endings per scenario on their own; the other endings are
exercised by naming the ending when the handoff is resolved, not by a policy that plays towards them.

The last test prints the handed-over flags that no Taiwan event reads (§9.1).

Round 2 added two tests to the same file: `scale table` (19 scenarios × 3 policies, §10) and `calendar` (§11: handoff windows, festival flags on their dates, weekly clocks, the onsen wording). The per-scenario test also checks that the ending fits the band, that known and unknown do not overlap, that a published sequence is a working test, that Phase 1 returns `record: false` with `carry.p1`, and that Phase 2 returns `phases`. 25 tests.

## 8 Changes made in other owners' files

- `src/data/abroad/us/long-season.js` (pack B): the pathogen def of `ab_us_cwdh` now uses the real reservoir of SIM_API §17.2 (`kind: 'reservoir', host: 'cervid'`, nodes USA and CAN, prevalence 5 % growing to a 50 % ceiling, exposure by hunting / food / occupation, a small iatrogenic route) with real day counts (`latent 700, incub 1100, infectious 150, serial 1100, preDays 1200`) in place of the spillover + vehicle stand-in and its 400-day cap. The Taiwan-side `over.processes` (product vehicle) is unchanged. The scenario's `timescale: week` label is kept for display: one engine day is still shown as one step of the story.
- `src/sim/handoff.js` line 255: `Math.floor(cum * f)`. A handoff into a country whose population is nearly all vaccinated scaled the cumulative count to a fraction, and the Taiwan save then failed validation (`main.cum[0] invalid`). Found by `ab.jp.obon`.
- `src/campaign/index.js`: one line in `CAMPAIGN_MODULES`.
- `src/campaign/taiwan/strings.js`: `national.tab.animal`.
- `src/ui/national/{hud,desks,debrief,setup,index}.js` (the integrator's own from the Taiwan job): wording overrides (`words.js`), pack gauges in the top bar, `model.head / phaseName / objectives`, home nodes by `world.national.home` instead of `'TWN'`, an "animal side" tab for `reservoir` actions, the `abroad` debrief page, `Layer` exported.
- Round 2, three one-line hooks in other owners' files (no behaviour change for anything that does not use them):
  - `src/game/index.js` `endFlow`: `if (!replay && over.record !== false)` around `game:end` / `meta.onRunEnd` / coda. A plugin whose `onEnd` returns `record: false` ends a *phase*: nothing is recorded and no result page is shown; `leave(over.next)` continues as before.
  - `src/meta/record.js` `applyRun`: `withPhases(scoreAbilities(...), s.override?.phases, s.days)`. With no `override.phases` the scores are returned untouched.
  - `src/ui/hud/topbar.js` `update`: `ctx.ext.clock?.(view) → { main, sub }` replaces the date and the "day N" text of the top bar (the phase name after it stays). Used by the two weekly scenarios.
  These three belong in CAMPAIGN_API / META_API; their owners have not been asked to document them yet.
- No pack file was edited in round 2. All calibration is in `src/data/abroad/scale.js` and `src/data/abroad/dates.js` (integrator's files) and applied by the catalogue.

## 9 Unresolved

1. **Flags Taiwan does not read.** See §0 for the full list with meanings and event ideas. At the time of writing 34 handed-over flags have no Taiwan event reading them (the test prints the current list).
2. **Cold-chain and product ports.** `exportHandoff` routes `coldchain` / `product` arrivals to entry points of kind `coldchain`; the Taiwan county table should say which counties have them (Kaohsiung, Keelung, Taoyuan air cargo). Until it does the engine falls back to its default weights. The packs' named second entries (`entry.second`) are passed as fixed seeds, so the story's landing place is honoured either way.
3. **Singapore is not on the globe.** The engine has it (`withCountry`), the renderer's country table does not: Phase 1 in Singapore plays with the camera over the strait and no country fill. For the renderer owner. The receiving Taiwan world also gets `SGP` added (only for Singapore scenarios).
4. **Regions are not drawn.** Phase 1 uses the globe, not a theatre table: the focus world's regions (JP-KAN, US-UMW, …) appear in the hot list, the context panel and the order forms, but the globe colours whole countries only. A regional map per country is renderer work.
5. **`view.keyMap` in the core HUD.** The national HUD parts apply it (`src/ui/national/words.js`). The core HUD does not: `reasonText()` in `src/ui/hud/util.js` (e.g. `sim.reason.need_legislature`), the receipts and the core ending card still show the Taiwan wording for static keys. The engine already swaps the keys of emitted events. For the HUD owner: apply `view.keyMap` in the HUD's `t()`.
6. **Desk labels.** Decision cards show the desk through `hud.speaker.<deskId>` (registered per scenario). The three command desks keep their Taiwan Command names (指揮 / 邊境 / 醫療); only the legislature tab and the county wording are swapped.
7. **Rail tile for 06.** The select screen has no key art for `abroad` (`keyArt` is not set); it shows the generic tile with the `plane` glyph and the amber accent.
8. **Cutscenes.** Cine has no scene written for this campaign. `opening:abroad` falls back to the title card; `act:abroad-<n>` and `act:abroad-handoff` are answered by cine's generic act scene (any `act:*` id) with `ctx: { n, title, country }`, so the handoff title is the route's own. A dedicated handoff film (the route drawn from the origin to Taiwan) is cine work.
9. **Weekly scenarios** (`us_long_season`, `uk_hedgerow`): fixed in round 2. The top bar shows season, year and week (`2029 年秋 / 第 12 週`), the title cards and the debrief count weeks, and the handoff date moves seven days a step. The order forms still say how long an order runs in engine steps through `unitDays`; the Taiwan phase is played in days.
10. **One mission.** Fixed in round 2 (§6). Left over: meta's live trackers (goals, field experience) restart at the session switch, and the run row carries the Taiwan phase's days and deaths.
11. **Endings by play.** See §7: no policy plays towards each of the 86 endings.
12. **Pacing.** A scripted player sees 12–27 of a scenario's 25–32 story events in one run, by design of the packs' weights and gates; nothing guarantees a given event.
13. **Fact-check.** The packs' own `factcheck` lists (real institutions, real disease facts) were not re-verified in this job. Safety rails kept: institutions are described neutrally, no real persons; the cervid scenario keeps "zombie" only inside quotation marks, as the press nickname the text corrects (tested for the synopsis); light events are held back while hospitals are overloaded or deaths are rising (`overloaded == 0`, `deaths7 < 20` in the packs' own gates).
14. **Scale.** Fixed in round 2 (§10). Left over: (a) regional spread. Even a contained outbreak usually has a reported case in most regions of the focus country (thin links to the largest region), so the scale line says "cases in 5 of 6 regions" for a few hundred cases; the endings' wording about place ("stopped in the north of the prefecture") is then looser than the map. (b) fixed after round 2: `uk_hedgerow` opens on its four known patients (§10). (c) `ab.kr.ward` under a strong player dies out with 0–5 reported cases.
15. **Knowledge against data sharing.** Fixed in round 2 (§4): the number is called data sharing and explained; what was established and what was not are two lists that cannot overlap; a recognised outbreak has a named agent, and a published sequence (`tw.f.ab_test_ready`) is a working test in the handoff itself (`pathogen.known.dx`).
16. **Browser coverage.** Two scenarios were played through the UI to Taiwan (`ab.jp.onsen` in zh-TW to the Taiwan debrief, `ab.sc.us_long_season` in English to day 16 in Taiwan), no console errors. Reload-and-continue was exercised headless only, in both phases. Japanese was not looked at in the browser. The other 17 scenarios were not opened in a browser.
17. **Weekly clock, what is left.** The core news ticker and the log still stamp entries with a day date (`2029年4月2日`) in the two weekly scenarios, and "press conference in 5 days" counts steps. The top bar, the status line (`第 2 週 / 52`), the title cards and the debrief count weeks.
18. **An outbreak that dies out early** (seen with `ab.kr.ward`): the phase ends on that day (HUD date 2 August) and the handoff card dates the departure at the end of the story's span (7 August), where the Taiwan calendar starts. Five days apart, by design; the card says "leaves on".
19. **Pack A's Taiwan notes** (`handoff.taiwan.note`) are their author's design notes ("沿用…規則，病原改為 mers 並套用上列參數"). The arrival card showed them in round 1; it no longer does for pack A. Pack B's `briefing` texts are player text and stay.
20. **Handoff numbers with no rule behind them.** When the numbers moved only because of the ending abroad (pack A endings carry their own shifts), the card used to say "your decisions changed nothing" under three changed numbers. It now says the numbers follow from the ending and names it.

## 10 Scale: story and numbers (round 2)

`src/data/abroad/scale.js` holds, per scenario, the size bands read from the pack text and the calibration that makes the engine land in them.

- **Bands** (`SIZE[id] = { s, m, l, d }`, reported cases at the end of the phase abroad): up to `s` the outbreak stayed where the story is set (band S), up to `m` it spread beyond it (M), above that it is wide (L); `l` is the ceiling for a passive player and `d` the ceiling for reported deaths.
- **Ending selection follows the numbers.** `makeCarry` computes the band from the reported cases and passes it to `pickEnding`: a triumphant ending needs band S, band L only allows a grim ending, an ending whose text tells of a wave (`wave`) is never shown in S, and an ending whose text names a count (`need`, e.g. "three hospitals and sixty-two people") is shown only when the reported cases are in that range. Among the endings that fit, the pack's own priority and conditions decide; if none of those holds, the pack's fallback, else the lowest-priority ending that fits.
- **Size-aware text.** Every ending card, the handoff card's source and the abroad page of the debrief carry one generated line (`abroad.size.*`): band in words, reported cases, reported deaths, regions with cases. The pack's prose is not rewritten.
- **Calibration** (`TUNE`, applied by `fitDef` on top of the pack def; no pack file edited):

| scenario | pack | calibrated | why |
|---|---|---|---|
| `ab.jp.onsen` | R0 2.3, 9 seeds, 12 days head start | R0 1.4, 5 seeds, 8 days | one hot-spring town: was 160,000–500,000 reported cases for a passive player, now about 5,000 |
| `ab.jp.loop` | R0 1.9, 14, 18 | R0 1.5, 10, 14 | nine wards and a stadium: 6,000 → 1,600 |
| `ab.kr.suneung` | R0 2.6, 60, 21 | R0 1.5, 25, 14 | academies in one street: 100,000 → 1,500 |
| `ab.ph.bakuna` | R0 2.6, 200, 30 | R0 1.4, 60, 15 | one city's dengue season: 1,000,000 (and an engine catastrophe) → 9,000 |
| `ab.ph.barko` | R0 2.2, 30, 8 | R0 1.5, 12, 6 | a port town and a ferry: 76,000 → 1,000 |
| `ab.jp.hakucho` | spillover 1.2 | spillover 0.6 | human cases among cullers |
| `ab.kr.ward` | 3 seeds | 6 seeds | so that a hospital cluster exists to be found |

- **Recognised from day 0** (`SIZE[id].era = { detectDay: 0, info: { asc } }`, an engine EraDef): `jp.hakucho`, `kr.ward`, `us_long_season`, `us_transfer_orders`, `uk_hedgerow`, `uk_freshers` open on patients somebody has already noticed; without this the HUD reported 0 cases through the whole phase while the story counted them.
- **Known patients on day 0** (`SIZE[id].open`, applied once by `openOnKnownCases` in `engine.js` on a fresh start): `uk_hedgerow` opens with its four patients on the official count of the origin region, and its calibration (`TUNE`: 2 seeds, 30 steps of head start, the vehicle process from step −30, spillover 0.01) leaves about 14 infections behind them instead of the pack's 76. This writes `main.rc / tot.rep / cum / det` and `nat.agg.rep` directly, because the engine has no start option for reported cases; the sim owner may prefer a `start.reported` of their own. The HUD shows the four from the first step: on day 0 itself the view still hides counts until the engine's own detection runs.
- **Test table** (`abroad: scale table`, policies in `tests/campaign-abroad/policies.mjs`): passive (orders nothing, last option), typical (follows the suggested alert a week late, alternates options), strong (surveillance on day 1, alert at the suggested level, first option). Passive must stay ≤ `l`, typical ≤ `m`, strong ≤ `s`, all ≤ `d` deaths, and the ending must fit the band. Current values (reported cases/deaths, band, ending):

```
ab.jp.onsen                S≤400 M≤3000 L≤30000  | passive 4642/65 L closed_file    | typical 1800/23 M thin_ice     | strong 282/1 S asked_nicely
ab.jp.hakucho              S≤25 M≤80 L≤300       | passive 89/4 L silent_dorm       | typical 31/2 M silent_dorm     | strong 13/0 S one_map
ab.jp.obon                 S≤60 M≤400 L≤3000     | passive 173/9 M send_off         | typical 20/0 S send_off        | strong 8/1 S send_off
ab.jp.loop                 S≤300 M≤2000 L≤20000  | passive 1607/36 M full_dome      | typical 447/3 M rainy_season   | strong 176/4 S rainy_season
ab.kr.ward                 S≤80 M≤200 L≤1000     | passive 286/63 L eighteen_days   | typical 115/26 M white_paper   | strong 0/2 S white_paper
ab.kr.suneung              S≤600 M≤5000 L≤50000  | passive 1476/0 M hidden_fever    | typical 552/0 S encore         | strong 133/0 S every_seat
ab.kr.dmz                  S≤120 M≤250 L≤1000    | passive 337/178 L classified     | typical 113/57 S first_frost   | strong 90/53 S first_frost
ab.ph.bagyo                S≤120 M≤400 L≤3000    | passive 169/27 M fever_at_sea    | typical 85/5 S dry_season      | strong 81/1 S dry_season
ab.ph.bakuna               S≤2500 M≤12000 L≤80000| passive 8918/230 M fog           | typical 5574/88 M fog          | strong 553/9 S every_page
ab.ph.barko                S≤300 M≤2000 L≤15000  | passive 1015/134 M buffet        | typical 392/34 M last_case     | strong 123/7 S last_case
ab.sc.sg_block_nine        S≤80 M≤200 L≤800      | passive 96/1 M behind_the_fence  | typical 36/0 S ship_sailed     | strong 52/0 S neighbours
ab.sc.sg_airside           S≤80 M≤200 L≤800      | passive 63/1 S never_arrived     | typical 43/0 S never_arrived   | strong 50/0 S open_hub
ab.sc.sg_stall_seventeen   S≤300 M≤800 L≤3000    | passive 294/0 S past_its_date    | typical 244/0 S breakfast      | strong 183/0 S queue_returns
ab.sc.us_long_season       S≤10 M≤30 L≤100       | passive 6/6 S quiet_shelves      | typical 7/5 S quiet_shelves    | strong 4/8 S one_table
ab.sc.us_blue_ribbon       S≤150 M≤400 L≤1500    | passive 221/0 M empty_barns      | typical 72/0 S three_versions  | strong 107/0 S good_fair
ab.sc.us_transfer_orders   S≤30 M≤100 L≤400      | passive 2/0 S five_rulebooks     | typical 2/0 S held             | strong 5/1 S the_map
ab.sc.uk_winter_pressures  S≤250 M≤1000 L≤5000   | passive 393/5 M four_answers     | typical 80/1 S february        | strong 93/0 S thaw
ab.sc.uk_hedgerow          S≤15 M≤40 L≤150       | passive 5/0 S for_sale           | typical 4/0 S next_test        | strong 6/0 S one_table
ab.sc.uk_freshers          S≤60 M≤150 L≤500      | passive 65/0 M room_for_four     | typical 28/0 S room_for_four   | strong 39/1 S term
```

The low-count scenarios (Singapore, the two weekly ones, transfer orders) barely separate the three policies by case count: there the difference between players is in the gauges and flags, which is what their endings are about. The passive player does not reach band L in most scenarios after calibration; the grim wave endings (`festival_wave`, `full_dome`, `buffet`, `hidden_fever`) need band M or L and their own flags.

## 11 Calendar (round 2)

`src/data/abroad/dates.js` holds, per scenario: festival windows by date (`fest`, engine calendar entries; flag `ab.fest.<id>`), the window in which the phase abroad ends (`handoff`), what that time of year is in words (`season`, shown on the handoff card with the date), and replacement wording where the pack named a date the clock cannot reach.

- The engine calendar already fired the festival flags; round 1 gave every festival its whole month. They are now dated: snow-lantern festival 5 February (flag from 22 January), cherry blossom 5 April, New Year 1 January, Obon 15 August, the patronal fiesta 12 October; added for the story's own dates: the CSAT on 14 November (`kr.suneung`), Christmas (`ph.bagyo`, `ph.bakuna`, `uk_winter_pressures`).
- The handoff date is start + span on the scenario's own clock (seven days a step for the weekly ones), also when the outbreak dies out early; the Taiwan phase's calendar starts on that date. A test holds every scenario to its window.
- Wording changed to fit the clock (in `dates.js`, three languages; the pack files are untouched):
  - `ab.jp.onsen` ends on 10 April 2028. The pack's route ("fly home before New Year's Eve") is replaced by the end-of-season charter of the seasonal staff and the cherry-blossom tours after the Qingming holiday, and the handoff narration loses its "Lunar New Year" framing. Facts kept: same people, same charter, same airport.
  - `ab.jp.obon` ends on 20 October 2029. "In time for the start of term and freshman orientation" becomes an autumn placement and a return in midterm week; "two weeks later" becomes "two months later".
  - `ab.sc.uk_winter_pressures`: the pack says Lunar New Year's Eve is the day after tomorrow when the students land, but its 80 days from 9 December ended on 27 February 2031. It now starts on 29 November 2030 and runs 52 days (the last act is 8 days instead of 36), ending on 20 January 2031, two days before the eve. All three route events of the last act still fire for the scripted players.
- `ab.jp.hakucho` after pack A's season fix (acts 18–32 and 32–52): the phase is 52 days and ends on 23 January 2029; window `01-15…01-31`, season "late January, after the cold wave". The New Year festival event (act 3, 20 December – 3 January) still meets its window (22 December – 7 January). The Taiwan rulesets' own festival texts are unchanged.
- Weekly scenarios: see §9.9.
