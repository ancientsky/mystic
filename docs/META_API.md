# Meta API: abilities, mission result, goals and rewards

Owner: `src/meta/**`. Everything hangs on `app.meta`. Pure modules (no DOM): `abilities.js`, `result.js`, `goals.js`, `modes.js`, `achievements.js`, `record.js`, `schema.js`, `careerfile.js`, `casewatch.js`.

## 1. Hooks at a glance

| Call | Who | What it does |
|---|---|---|
| `onRunStart(cfg)`, `onRunEnd(summary)`, `showAAR(summary, truth, result)` | controller | As before (DESIGN §7). `onRunEnd` returns `result`; `result.page` is the result model (§3). For a campaign that ends itself (`summary.override.handled`) it shows the result page and returns a promise that resolves when the player continues. |
| `result(summary)` | anyone | Result model of a run that is already recorded, or `null`. Records nothing. |
| `showResult(model)` | controller, packs | Opens the result page as a layer. |
| `caseResult(r, { embedded })` | case-file player | `embedded: true` for a file opened inside an operation: counts towards that run's reasoning. Standalone files are picked up from the profile without a call. |
| `registerMode({ id, endings: [{ id, title? }] })` | campaign packs | Gives a mode its "x of y endings" total and ending names. Name: `meta.mode.<id>`, else the campaign's own `titleKey`. Without a list the page shows no total. |
| `modeOf(summary)` | anyone | Campaign id, `taiwan`, `national` or `global`. |
| `goals.current(view?)` | HUD | Up to three goals: `{ id, ability, xp, value, max, frac, done, labelKey, params, since }`. |
| `goals.widget()` | HUD | Component `{ el, update, destroy }` that draws them. |
| `goals.done()` | HUD | Goals met in this run. |
| `xp.award({ id, ability, amount })` | HUD, director | Field experience for good play: at most 60 a call, 400 a run. Returns the amount credited. |
| `xp.pending()`, `xp.bank()`, `xp.flush({ force })` | HUD | Unannounced items, total this run, announce now. |
| `halfTime.due(seconds?)`, `halfTime.show()`, `halfTime.abilities()` | director | Due once, from 12 min of play and never after 30; `show()` pauses and resolves when closed; `abilities()` gives scores so far without hidden truths. |
| `rewards.auto(bool)` | HUD | `false` stops the built-in toasts and half-time card; data and events go on. |
| `rewards.calm()` | HUD | True when a small reward does no harm: no cutscene, modal, pending decision, or grim news in the last 20 s. |
| `abilities.{ ids, score, moments, career, speciality, level }` | anyone | The functions of §2. |
| `replaceCareer(raw)` | storage | Validates, migrates and stores a career. |

Bus events: `meta:goal { goal }` when a goal is met; `meta:xp { total, by, items }` when a batch is announced (at most every 25 s).

## 2. Abilities

`score = round(100 · quality · (floor + (1 − floor) · effort))`

* **quality**: weighted mean of the parts below that the run has data for. `ramp(v, good, bad)` is 1 at `good`, 0 at `bad`, straight between.
* **Led runs** (national mode and every story campaign) are played mostly through decisions. Each decision is work in the field its id suggests (`DECISION_WORDS`), worth half a week next to an order's full week; targets are 60 % of the table; windows with only answered decisions count 0.4 for cadence, and `first` looks at orders.
* **National runs read national fields only.** World-wide detection, notification, infodemic and vaccine-equity numbers are not used; home data quality, home credibility, closed-border days, privacy and home coverage take their place.
* **effort**: separate weeks with an order in that field ÷ target (fewer in a short run), plus a little for decisions taken. Case files add 0.45 each to reasoning. For crisis decisions: 0.65 · weeks + 0.45 · decisions / 14.
* **floor**: what a result is worth when nobody worked for it. A passive run therefore cannot score above the floor.
* An ability with no data is `null` ("not tested"), never 0, and leaves the career value alone.

| Ability | Floor | Weeks | Parts (weight) |
|---|---|---|---|
| detect | .35 | 6 | detectDays (3): 7→50 days · notify (1): 1→15 · respond (1): 7→35 · visible (1.5): reported ÷ true infections ÷ 0.4 · signals (1): verified ÷ all. National: data (2): data quality 90→40, visible, respond. Story campaigns: no detectDays; signals only if the player checked any |
| reason | .35 | 5 | cases (3): mean share of points · board (3): calibration 80→0 · ident (2): 7→75 days after detection · feeds (2): correct ÷ judged (at least 3); unjudged feeds are not tested · animal (1.5): host found by day 45→240 · source (1). Capped at 85 % without cases, board, feeds or animal |
| comms | .30 | 8 | trust (2.5): .72→.25 · cred (1.5): .9→.3 · infodemic (1): .08→.7 · statement (2): confidence calibration. National: cred reads `components.credibility` .95→.35 and infodemic is part of it · briefs (1): given in person |
| care | .35 | 7 | overload (3) · lives (2) · burnout (1): peak 20→90 |
| science | .25 | 6 | tech (2): projects ÷ (days ÷ 25, 2 to 10) · vaxday (2): 120→560 days after detection · vaxcov (1.5): ÷ .55 (national: scaled by the time vaccines have existed, 40–100 % over 300 days; none yet: not tested; a led run without research: not tested) · trials (.5) |
| govern | .15 | 6 | goals (1.5, not with a hypothesis board) · conf (1): .7→.05 · sol (1): .85→.25 · local (1.5) · ly (.75) · intl (.75): 60→10 · onehealth (2): animal outbreak against the world without you, .3→1.05 · handoff (1): caught ÷ all travellers |
| equity | .40 | 4 | coverage (2): low ÷ high income · fair (1.5) · coercion (1.5): 0→.35 · ledger (1.5) · censure (2): 1 ÷ (1 + censures). National: coercion reads closed-border days ÷ days, .2→1.4; privacy (1): 15→70. A led run with no positive evidence of fairness is capped at 85 % |
| crisis | .12 | 8 | first (2): first act 2→28 days after detection · cadence (2.5): two-week windows with any act · flips (1): reversals within 21 days, 0→6 · lives (2) · deadline (1.5) |

`lives` is the sim's own component; 0 when the run did worse than the counterfactual, 0.2 when the difference is within noise.

A **standalone case file** scores reasoning (points 4, outcome 1), crisis decisions (clock, outcome) and, when the file tracks trust, communication.

`loss` names the part (or `effort`) that cost most; the tip on the page comes from it (`meta.tipa.<part>`, `meta.tipe.<ability>`). Moments quote the timeline; the "over the next two weeks" line reports what followed and claims no cause. Mid-run readings (`fog: true`) leave out every part that uses hidden truth.

**Career**: weighted average (30 % for a run, 15 % for a case file), personal best, last 24 values. Eight levels need both average and number of readings. A title needs two abilities, each with two readings and an average of 40. New order names in a pack are matched by family or name, and count as crisis decisions when nothing fits.

## 3. Result model

`was` and `delta` compare with earlier runs of the **same mode** only (same 30 % weighting); the first run in a mode shows no comparison. Career averages, bests and levels stay across modes.

`kind` run · case · meme; `canon`, `mode`, `daily`, `scenarioId`, `difficulty`, `endingId`, `tone`, `won`, `grade`, `score`, `days`, `dead`, `saved`, `components[{id,v}]`, `abilities[{ id, score, was, delta, avg, best, isBest, level, levelUp, parts, loss, moments }]`, `weakest { id, tip }`, `gap { kind: 'held'|'lost', by: [a, b], low, idle } | null` (grade and abilities disagree: grade S/A with a mean below 60 or an ability below 45, or D/F with a mean of 60 or more), `achievements[id]`, `near[{ id, left, unit } | { id, have, need, unit: 'career' }]`, `medals`, `codex` (concepts met for the first time), `records[{ id, value, old }]` (same scenario, mode and difficulty), `streaks`, `ending { isNew, have, total|null }`, `next { rank, item, need, frac }`, `last { t, diff, grade, rows }` (same scenario), `xp`, `goals`. Case files add `caseId`, `title`, `endingTitle`, `points`, `seconds`. Meme runs carry no abilities, endings, records or near misses.

**What counts as a victory.** `succeeded(s)`: `won`, and the ending's tone (a campaign's `override.tone` first) is not grim or catastrophic. `victory(s)`: that, with
grade C or better. Every "win" achievement, win count and doctrine win asks for `victory`. Medals for lives saved are not given for a catastrophic ending. In a
national campaign the world's numbers (`maxAffected`, PHEIC day) earn nothing.

**Components shown.** Only what the run tested: `summary.gradeParts[].tested` (SIM_API) decides; without it, vaccine coverage needs a vaccine and objectives need objectives.

**Names and counts.** A campaign's ending title wins over the engine's. Engine endings reached inside a campaign (e.g. `catastrophe`) count in both numbers of "x of y".

**Two places.** With `override.model.abroad` (docs/ABROAD_INTEGRATION.md) the page is titled "scenario → Taiwan" and `phases { title, rows: [{ place, days, dead, ending }], days, dead }`
lists both; the career counts days and deaths of both (weekly scenarios × 7). `then`: 'title' | 'again' | 'other' names where the button leads; the controller follows `override.next`.

## 4. Goals

Offered three at a time, urgent ones first, then fields not yet touched. They expire silently after 45 days. Working in five fields within 21 days pays a variety bonus (at most every 45 days). Toasts are batched and wait for `rewards.calm()`.

An order is half a goal. `teams`, `brief`, `support`, `partners`, `fair` and `reason` pay when the figure they were given for has held 7 or 14 days later; if it slipped, the goal goes back to the start and waits for the next order. Opening a panel earns nothing.

`outlook.js` (pure) gives the review its comparison: `outlook(hist, day, days)` carries the reported trend of that day 28 days on beside what was reported, `reasonOutcome(hist, day, days, why)` the figure behind the reason the player gave (`sim.noteReason(state, eventId, why)`, `why` one of `REASONS`). Neither claims that a decision caused the gap.

## 5. Stored data

`profile.meta`, version 2. New: `abil`, `cases` (120), `dex`, `goals`, and `camp`, `ab` on runs. Versions 0 and 1 load; old runs keep everything and show "abilities not measured then". The Statistics tab exports `{ format: 'mystic.career', version, meta }`; import is capped at 1 MB, parsed with `safeParse`, normalised, and asks before it replaces anything. Game-save export (`src/core/storage.js`) is separate.

## 6. How each achievement is reached

The executable version is `HOW` in `tests/meta/abilities.test.mjs`: a satisfying state for all 104.

| Group | Conditions |
|---|---|
| Containment | contained: win by containment; before1000 / before100: under 1,000 true / 100 reported; one_country; no_borders: no border or lockdown orders; light: coercion 0; comeback: win after 10 overloaded systems; variants4; long_haul: 900 days; clear5: five countries cleared; no_teams; win_commander, win_legend, legend3 |
| Speed | detect7, perfect717; fast_id: named by day 21; early_pheic: by day 14; no_pheic; vax300: new pathogen, vaccine before day 300; no_vax; trials: win after 5 failures |
| People | no_overload; equity: 30 % coverage and no gap; truth: half of 1,000+ infections seen; trust80: trust 75 %; save_10k, 1m, 10m, 100m; career_100m; secret: million_lost, worse |
| Skill | grade_a, grade_s, grade_a_cmd; objectives: 8 done, none failed; medals6; economy; frugal: under 600; boots: 40 deployments; better: +10 on the same seed; abil85; round: 7+ abilities, none under 55; improve: +15 on an average of 2+ readings; level7; goals10, goals100 |
| World | win_ebola, win_measles, win_x; scen3, 6, 12; doctrines: 5; modes4; end5, 10, all; coda; secret: five endings, fired100 |
| Case files | case1, case_s, case10, case25 |
| Service | first_watch, runs10, 25, 50; days5000; daily1, 7, 30; oath; rank5, 10, 14; desks8 |
| Office | forms50, call300, zero_pc, podium, deskless, rerun5; secret: night, credits, stare, coffee, forms500, score42, lunch, friday13, crt, wordmark |
| Parallel universe | meme_first, win, 5, daily, card: meme runs only |
