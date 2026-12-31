# National campaigns: 「指揮中心」 Taiwan Command and 「歷史重演」 History

Two campaign families built on the campaign plugin contract (`docs/CAMPAIGN_API.md`), the national mode of the
simulation (`docs/SIM_API.md` §13–15), the Taiwan theatre table of the renderer (`docs/RENDER_API.md`) and the
Taiwan and history content packs (`docs/TAIWAN_BIBLE.md`, `docs/HISTORY_BIBLE.md`). Both are started from the
campaign-select screen.

## 1. Files

| Path | Role |
| --- | --- |
| `src/campaign/taiwan/register.js` | Registers `taiwan` (order 40). `create()` runs the setup screen when no scenario was chosen, builds the content, returns the plugin. |
| `src/campaign/taiwan/scenarios.js` | Pack → engine recipe: the 11 scenarios (8 command + 3 e-commerce origin), the 7 postings, `buildTaiwanContent()`, objective reader, Case File plan. |
| `src/campaign/taiwan/plugin.js` | The plugin: cold open, phase title cards, in-story Case Files, objectives, ending model with cast epilogues, `serialize()`. Pure (no DOM). |
| `src/campaign/taiwan/world.js` | `composeNationalWorld(base, buildTaiwan(geo))`, cached per base world; county aliases for the renderer. |
| `src/campaign/taiwan/strings.js`, `strings-card.js` | Interface text (`taiwan.*`, `national.*`) in zh-TW / en / ja. |
| `src/campaign/history/register.js` | Registers `history` (order 50). `create()` runs the archive screen, returns the plugin. |
| `src/campaign/history/catalog.js` | Playable / locked catalogue, Case File links, replay span, `buildHistoryContent()`. |
| `src/campaign/history/plugin.js` | The plugin: chapters from the pack's beats, linked historical Case Files, the "history and you" model. Pure. |
| `src/campaign/history/strings.js`, `strings-card.js` | Interface text (`history.*`). |
| `src/ui/national/stage.js` | Theatre binding: enter / leave the table, county values, hotspots, domestic links, picking, selection. |
| `src/ui/national/hud.js` | Top-bar meters, command status, county hot list, county / national context. |
| `src/ui/national/desks.js` | The three command desks (all national and pack actions, every parameter type). |
| `src/ui/national/setup.js` | Posting → scenario screens (Taiwan) and the archive shelf (History). |
| `src/ui/national/debrief.js` | After-action pages of both families; the orders card body. |
| `src/ui/national/index.js` | `presenters()` (the `ui` object the plugins take) and the abort plugin. |
| `styles/national.css` | All styling of the above. |
| `tests/campaign-tw/`, `tests/campaign-history/` | Headless tests against the real engine (`harness.mjs` is a stand-in for the controller's campaign host). |

Both `register.js` modules are listed in `CAMPAIGN_MODULES` (`src/campaign/index.js`). Nothing heavy is imported
until `create()` runs: the Taiwan packs (events, actions, endings, case files; about 1 MB of text) and the history
pack are dynamic imports.

## 2. Taiwan Command

**Flow.** Campaign select → posting (central command, or one of the six regional control centres, with the
region's profile from `events-regional/profiles.js`; the region's counties light up on the table) → scenario
(briefing, objectives, length, difficulty) → cold open (title card, narrated briefing, orders card) → play →
ending → after-action (ending, record with curves, objectives / phases / case files, cast and counterpart
epilogues, the real history behind the scenario) → run again / choose another / title.

**Engine recipe** (`buildTaiwanContent`): `mode: 'national'`, `home: 'TWN'`, `flagPrefix: 'tw'`, the pack's
`TW_METERS`, a calendar converted to the engine's form, the scenario's `start` block, `pacing: { gap: [4, 7] }`,
`coreEvents: false`, and `extraEvents` / `extraActions` / `extraEndings` from the pack adapter with
`homeScope: 'home'`. Whatever `ALL_TAIWAN_EVENTS` exports is picked up (492 at the time of writing).

Mismatches corrected here rather than in the packs:

- draft `start.pc` is on an 8–12 scale; it is multiplied by 5 (`PC_SCALE`) to the engine's 0–100;
- `tw.sc.summer_classroom` runs on the `ev71` base scenario;
- scenarios never time out in the engine, so each has a span (`SPAN` in `plugin.js`, 120–365 days) passed as
  `start.maxDays`;
- scenario objectives carry prose conditions (`when`); `readObjective()` maps each to an engine condition or to
  one of four tracked specials, anything else is shown as "for the review";
- e-commerce scenarios trigger the head of their event chain two days in.

**Posting.** The player always commands the national response. A regional posting adds a small trust head start in
the region, picks that region's Case File (tag `region-<short>`) and its cast epilogues. Central command gets the
joint-investigation file instead.

**Case Files** open as embedded chapters through `ctx.queue.caseFile()` (take it, or leave it to the deputy): the
first after day 8 once the outbreak is under way, later ones at least 30 days apart and never within three days of
an alert change. Results apply small effects near the county where the case is set.

**HUD.** The standard situation, objectives and context panels are replaced: command status (phase, alert level
with the criteria's suggestion, countdown to the 14:00 briefing, five numbers, scenario objectives), a county hot
list, and a context panel that shows either the national overview or the selected county. The three desks hold
every action `sim.listActions()` returns for the home scope, grouped in tabs; the built-in desks are hidden
because they cannot show pack actions or two-step national parameters.

**Table.** `stage.sync(view)` runs from the status widget's `update`, i.e. right after the game's own render
binding each day, and sets county values for the active layer, county hotspots and the busiest domestic links. A
click on a county selects the node.

## 3. History

**Flow.** Campaign select → the archive (seven playable replays, seven locked entries "in the archive workshop"
with the reason each is still a draft) → cold open and orders (what the year asks, which tools do not exist yet) →
chapters → after-action.

Playable: 1918, 1957, 2009 H1N1 (world globe, standard HUD plus a chapter card), Taiwan 2003 SARS, 2015 dengue,
the 2021 wave (Taiwan table and the national HUD), and Korea 2015 (MERS; the national HUD in neutral wording over
the six Korean regions on the globe, no table). A replay may define named `endings`; the debrief, the epilogue title and
the result page then show that ending's name, while `endingId` stays `hist.<verdict>`.

**Chapters.** The engine emits each pack beat as a `beat` event and fires its decision a day later; the plugin
shows the beat as a chapter title card with narration and records the choice. `HISTORY_TEXT` for the chosen
campaign is merged with `registerStrings()` on start. `coreEvents: false` keeps present-day dilemmas out of 1918.
A replay ends at the recorded span or a fortnight after its last chapter, whichever is later.

**Historical Case Files** are linked per campaign in `CASE_LINKS` (`catalog.js`) and offered after a given
chapter's decision. 1957 has none.

**History and you** follows HISTORY_BIBLE §5:

- three columns: the record, this run, and the engine's no-response shadow;
- the record's range across sources, its counting basis (shown as recorded, in English), the pack's own
  uncertainty note, and FACTCHECK counts for the campaign and its case files (checked / secondary / to be checked);
- the verdict is only "below / within / above the recorded range" under a simplified model, or "no comparable
  figure"; it is never converted into lives;
- the last page lists the tools that year lacked, the sources, the fact-check entries, and closes on the people
  who kept the record.

## 4. Saves

`serialize()` returns plain JSON: setup (scenario and posting, or campaign id), what has been presented, Case File
results, objective tracking. On restore `create()` reads the choice from the saved state, so the setup screen is
skipped; an open Case File is offered again. The tests restore a mid-run save into a fresh plugin and compare both
continuations day by day (simulation and campaign state identical).

## 5. Workarounds for gaps in the contract

- **No pre-start hook.** The registry keeps a fixed field set and the select screen only offers segmented
  options, so the setup screens run inside `create()` (the curtain is lifted for them and lowered again). Backing
  out returns an abort plugin that goes straight back to the campaign list and stores nothing.
- **Render binding is globe-only.** See "Table" above; the stage also restores the globe on `destroy()`.
- **`ctx.sim.applyEffects` has no target.** Hooks call `ctx.sim.api.applyEffects(state, world, effects, { target })`.
- **`onEnd` runs inside a queue job**, so it must not await `ctx.queue.*`; the debrief is presented directly.

- **Custom-scenario pathogen texts.** The engine derives `sim.sc.custom.{syndrome,agent,origin,strategy,desc}` for
  a custom scenario but only `sim.sc.custom.name` ships. `history/strings.js` supplies neutral wording for the
  missing five through `addStrings` (which refuses them automatically once the locale files ship their own).
- **A replay that loses command early** (`catastrophe`, `mandate`, `collapse`, `ruin`, `fractured`,
  `no_confidence`, `split`) ends as `hist.lost`; the "history vs. you" page then says the figures stop part-way
  and makes no higher/lower claim.
- **Cancelling the setup.** `abortPlugin` hands the controller a throw-away plugin whose `config.scenarioId` is a
  valid built-in id (an empty config makes `createGame` throw `sim.error.bad_config`), then quits to the title on
  `session:start` and reopens the campaign list. Nothing is saved.

## 6. Tests

`node --test "tests/campaign-tw/*.test.mjs" "tests/campaign-history/*.test.mjs"`: every Taiwan scenario (postings
rotated) and every playable history campaign starts, plays with a scripted bot, saves at mid-run, restores
identically, reaches a valid ending model; string tables are complete in three locales and every key referenced in
the sources exists.
