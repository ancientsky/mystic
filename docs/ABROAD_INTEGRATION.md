# 「境外起源」 Origin Abroad — integration notes (campaign 06)

Campaign id `abroad`, order 60. An outbreak starts in one of six other countries (Phase 1, on the focus-country
engine, SIM_API §17.1); what the player decides there sets how it reaches Taiwan and how much Taiwan knows; the player
then takes the Taipei desk (Phase 2, Taiwan Command started from the engine handoff, SIM_API §17.3).

Content: `docs/ABROAD_BIBLE_A.md` (Japan 4, Korea 3, Philippines 3) and `docs/ABROAD_BIBLE_B.md` (Singapore 3, United
States 3, United Kingdom 3). 19 scenarios, 86 endings abroad.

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
- **Career** (META_API): `registerMode({ id: 'abroad', endings })` with the 86 endings abroad. Each phase is one recorded run of mode `abroad` with its own result page and ability scores: Phase 1 with the ending abroad, Phase 2 (its summary has `summary.handoff`) again under the ending abroad, with the Taiwan ending in `override.model.twEndingId`. So a full playthrough counts as two runs and one ending in the collection.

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

## 8 Changes made in other owners' files

- `src/data/abroad/us/long-season.js` (pack B): the pathogen def of `ab_us_cwdh` now uses the real reservoir of SIM_API §17.2 (`kind: 'reservoir', host: 'cervid'`, nodes USA and CAN, prevalence 5 % growing to a 50 % ceiling, exposure by hunting / food / occupation, a small iatrogenic route) with real day counts (`latent 700, incub 1100, infectious 150, serial 1100, preDays 1200`) in place of the spillover + vehicle stand-in and its 400-day cap. The Taiwan-side `over.processes` (product vehicle) is unchanged. The scenario's `timescale: week` label is kept for display: one engine day is still shown as one step of the story.
- `src/sim/handoff.js` line 255: `Math.floor(cum * f)`. A handoff into a country whose population is nearly all vaccinated scaled the cumulative count to a fraction, and the Taiwan save then failed validation (`main.cum[0] invalid`). Found by `ab.jp.obon`.
- `src/campaign/index.js`: one line in `CAMPAIGN_MODULES`.
- `src/campaign/taiwan/strings.js`: `national.tab.animal`.
- `src/ui/national/{hud,desks,debrief,setup,index}.js` (the integrator's own from the Taiwan job): wording overrides (`words.js`), pack gauges in the top bar, `model.head / phaseName / objectives`, home nodes by `world.national.home` instead of `'TWN'`, an "animal side" tab for `reservoir` actions, the `abroad` debrief page, `Layer` exported.

## 9 Unresolved

1. **Flags Taiwan does not read.** 38 `tw.f.ab_*` flags are set at the start of Phase 2 and no Taiwan event has a condition on them: every per-scenario flag of pack A (`tw.f.ab_<cc>_<key>`, 10) and the lever flags `ab_air_crews_advised, ab_air_unknown_backlog, ab_b9_second_ship, ab_bilateral_channel, ab_clinic_exposure, ab_container_lesson, ab_cwd_farms_blind, ab_cwd_lots_known, ab_fair_h2h_known, ab_fair_one_health_ready, ab_flyway_alert, ab_food_channel, ab_fr_hosts_briefed, ab_hidden_fever, ab_hr_cattle_seq, ab_hr_cheese, ab_hr_no_list, ab_inflight_exposure, ab_ipc_guidance, ab_one_health_model, ab_privacy_warning, ab_s17_lid_codes, ab_setting_known, ab_ship_warning, ab_superspread_known, ab_test_ready, ab_tr_family_page, ab_trial_open`. Today the player's choices reach Taiwan through the numbers (arrival day, seeds, information quality, gauge and surveillance deltas) and through pack B's own Taiwan events; pack A scenarios have no Taiwan events of their own. For the Taiwan author.
2. **Cold-chain and product ports.** `exportHandoff` routes `coldchain` / `product` arrivals to entry points of kind `coldchain`; the Taiwan county table should say which counties have them (Kaohsiung, Keelung, Taoyuan air cargo). Until it does the engine falls back to its default weights. The packs' named second entries (`entry.second`) are passed as fixed seeds, so the story's landing place is honoured either way.
3. **Singapore is not on the globe.** The engine has it (`withCountry`), the renderer's country table does not: Phase 1 in Singapore plays with the camera over the strait and no country fill. For the renderer owner. The receiving Taiwan world also gets `SGP` added (only for Singapore scenarios).
4. **Regions are not drawn.** Phase 1 uses the globe, not a theatre table: the focus world's regions (JP-KAN, US-UMW, …) appear in the hot list, the context panel and the order forms, but the globe colours whole countries only. A regional map per country is renderer work.
5. **`view.keyMap` in the core HUD.** The national HUD parts apply it (`src/ui/national/words.js`). The core HUD does not: `reasonText()` in `src/ui/hud/util.js` (e.g. `sim.reason.need_legislature`), the receipts and the core ending card still show the Taiwan wording for static keys. The engine already swaps the keys of emitted events. For the HUD owner: apply `view.keyMap` in the HUD's `t()`.
6. **Desk labels.** Decision cards show the desk through `hud.speaker.<deskId>` (registered per scenario). The three command desks keep their Taiwan Command names (指揮 / 邊境 / 醫療); only the legislature tab and the county wording are swapped.
7. **Rail tile for 06.** The select screen has no key art for `abroad` (`keyArt` is not set); it shows the generic tile with the `plane` glyph and the amber accent.
8. **Cutscenes.** Cine has no scene written for this campaign. `opening:abroad` falls back to the title card; `act:abroad-<n>` and `act:abroad-handoff` are answered by cine's generic act scene (any `act:*` id) with `ctx: { n, title, country }`, so the handoff title is the route's own. A dedicated handoff film (the route drawn from the origin to Taiwan) is cine work.
9. **Weekly scenarios** (`us_long_season`, `uk_hedgerow`): one engine day stands for one week of story. The picker and the orders card say so; the HUD clock and the calendar still count days.
10. **Career tracking across the switch.** The live trackers of meta (goals, field experience, half-time card) start again when Phase 2 starts, because it is a new session, and a playthrough is two runs in the statistics. If one combined run is wanted, meta needs a way to join two summaries.
11. **Endings by play.** See §7: no policy plays towards each of the 86 endings.
12. **Pacing.** A scripted player sees 12–27 of a scenario's 25–32 story events in one run, by design of the packs' weights and gates; nothing guarantees a given event.
13. **Fact-check.** The packs' own `factcheck` lists (real institutions, real disease facts) were not re-verified in this job. Safety rails kept: institutions are described neutrally, no real persons; the cervid scenario keeps "zombie" only inside quotation marks, as the press nickname the text corrects (tested for the synopsis); light events are held back while hospitals are overloaded or deaths are rising (`overloaded == 0`, `deaths7 < 20` in the packs' own gates).
14. **Scale of the outbreak abroad.** The packs' pathogen numbers are not calibrated to their stories: with a player who orders nothing, `ab.jp.onsen` reports about 160,000 cases in 80 days while the ending text speaks of one town. Endings and the handoff are decided by flags and gauges, not by case counts, so the story holds, but the HUD numbers can contradict it. For the pack authors (lower `r0` / seeds, or a `detectDay`).
15. **"Unknown" against "information quality".** The handoff card lists the engine's `pathogen.unknown` (what the exporting game had not established) next to the pack's information-quality number. They can disagree (quality 100 with the agent still unidentified in the cervid scenario). Both are shown as they are.
16. **Browser coverage.** Two scenarios were played through the UI to Taiwan (`ab.jp.onsen` in zh-TW to the Taiwan debrief, `ab.sc.us_long_season` in English to day 16 in Taiwan), no console errors. Reload-and-continue was exercised headless only, in both phases. Japanese was not looked at in the browser. The other 17 scenarios were not opened in a browser.
