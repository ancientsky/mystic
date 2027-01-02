# Pacing director

Owner: game controller (`src/game/director.js`, `src/game/microtasks.js`, `src/game/pacing.js`, `src/ui/hud/pacing.js`).
The rule it serves: **any thirty minutes of play has something to do, and never too much at once.**

## What is measured

A **beat** is something the player would call "something happened":

| kind | source |
|---|---|
| `decision` | a decision event is put to the player (blocking) |
| `action` | an order given, a micro-task answered, a jump taken from a suggestion |
| `cine`, `scene` | a cutscene; any queued presentation longer than 1.5 s (campaign beats, cards, case-file scenes) |
| `goal` | an objective settled |
| `callout` | a SimEvent with a readable call-out: a milestone, a variant, an alert (`beatOfEvent`) |
| `report` | the periodic situation report (blocking) |
| `prompt`, `micro` | the director's own offers |
| `speed` | the director accelerated time |

Time is **attention time**: real seconds while the clock is running. Player pauses, blocking screens, cutscenes and
fast-forwards are not quiet time. `mystic.game.pacing.stats()` returns the distribution: `gapMedian`, `gapP95`,
`gapLongest`, `beats`, `kinds`, `modalsPerMinute`, `modalsWorst30s`, `categoryRepeatRate`, `offers`, `phase`.

## Guarantees

- **Quiet limit** (`QUIET_LIMIT`): 50 s at 1×, 36 s at 2×, 24 s at 4× without a beat; halved before the first case
  is detected. At 62 % of the limit the director makes an offer; at 92 % it uses every tool, the last being speed.
- **Budget** (`MODAL_BUDGET`): at most two **sittings** open in any 30 s. A sitting is a run of blocking screens with no
  game time between them (a stack of decisions, the card that follows a decision, a case file with its offer): one
  interruption, however many pages.

## The gate

Every blocking screen passes one door: `slot()` / `screen(kind, fn)` in `src/game/index.js`, which asks
`director.gate()` → `{ wait, sitting }`.

- **A screen that must be seen** (a decision, a story card, a chapter) waits out `wait` with the clock held, under a chip
  above the dock (「有一件事要請你決定」) with the seconds left and a button to bring it in now. At most 30.5 s; in
  practice rare (see the meter), because the breather after each screen (`defer`/`hold`) usually keeps them apart. Nothing
  is dropped or reordered.
- **A dated story decision is never held back by the breather.** `hold` stops the engine's queue, so an event whose text speaks
  of its own day carries `onTime: true` (history chapters, UNKNOWN, Phantom): it comes on its day and the gate holds the
  clock if it must. Without it the breather renews itself and the queue falls weeks behind (#33). Undated follow-ups of an
  earlier choice (global, Taiwan) may still wait.
- **An optional one** (the situation report) is put off and stays due.
- **The same sitting never waits**, also behind a screen the player called in early (that one is not counted).
- **Exempt**: the tutorial, a mission being closed by the staff, anything after the end.
- `director.play()` marks game time passing: the next screen is a new sitting.

`game.busy()` (= `inFlow()`) means "the flow queue is not empty" and **nothing else**; a poller may wait on it. "Not now,
please" for optional screens is `game.crowded()`. (Mixing the two made a driver read a spent budget as a frozen game.)

## Modes (`settings.pacing`)

| | standard | relaxed | off (`false`) |
|---|---|---|---|
| quiet limit | × 1 | × 1.6 | measured only |
| optional screens | while fewer than 2 sittings in 30 s | fewer than 1 | no gate |
| breather after a screen | 14 s | 22 s | none |
| micro-tasks at the soft limit | yes | only at the hard limit | none |
| speeds time up | yes | never | never |

`paceProfile(kind, { hourPaced })` says which tools a campaign gets; the controller and the headless meter share it.

## The guard on the held clock

`src/game/flow.js` holds the flow queue and `createHoldGuard`, defence in depth against a clock held for nothing. Once a
second: if the queue (or a hold that belongs to a screen: `panel`, `cine`, `meta-halftime`) stops the clock and no
blocking surface is up for 4 s (20 s while a scene or module loads), it writes one console warning with the reasons and
lets go: the job on stage is given up, the next in the queue runs, the player's own pause is kept. A job that shows its
screen late is waited for again (`late`). Seeing that warning is a bug report. `game.holds()` lists the reasons.
A new kind of full-screen surface must be listed in `SURFACES` in `src/game/index.js`.

## Time controls

One state, `timeMode()` in `src/game/index.js`, drives the pause button, the speeds and the 「時間暫停」 chip:

| mode | why | the button |
|---|---|---|
| `run` | time runs | pause |
| `paused` | the player's own pause | go on |
| `held` | a desk, a panel or target mode the player opened | go on: puts it away |
| `wait` | a matter at the door (the gate) | go on: brings it in now |
| `busy`, `ended` | a scene, a question, the end | greyed |

"Go on" always ends with time running, never with a second, hidden pause. Picking a speed takes it back from the director
and lets time run (except at the door). A hold keeps the part of the day already played. The thin bar under the buttons is
that part of the day.

Interval autosaves reuse the last thumbnail (`captureThumb({ fresh: false })`): a new picture draws a frame and reads it
back from the graphics card, which was a hitch every seven game days. New ones are taken behind the opening, after a situation
report, on a manual save and on leaving.

## Tools, in rotation

1. **Suggestion**: the first of `nextSteps(view)` that was not the last one shown, as a card with a one-click jump
   to the desk or panel. A campaign may put its own steps in front with `plugin.nextSteps(view) → [{ key, params, panel }]`.
2. **Micro-task** (`MICRO_TASKS`): a short optional choice that never stops time. Each option is an engine effect
   list applied with `sim.applyEffects` (validated, deterministic, in the timeline), so it is a real trade. Stages:
   `prep` (before the first case; a choice sets a `pace.*` flag that pays off later), `active`, `closing` (stand-down,
   hearing, elimination check, last mile). Category and register (serious / human / light) never repeat back to back;
   a task is not offered twice in a run; an ignored task stays away for 60 days.
3. **Pull**: the engine's next optional event is brought forward to tomorrow (`state.events.nextAt`). The engine
   still draws it and applies the pack's own conditions, weights and once-rules.
4. **Speed**: time goes to 4× under a visible 「時間加速中」 plate and returns to the player's speed on the next beat of
   weight (a decision, an order, a cutscene, a goal). Stopping it twice turns it off for the run.

Micro-tasks (scope `office`) and pull run in the global game and in Taiwan Command. UNKNOWN and Phantom have five small
desk questions each (scopes `unknown`, `phantom`); time is never sped up on their hour-paced clock. History replays and
the campaigns abroad (both phases) get suggestions, deferral and speed; history also offers closing.

**The months between two history chapters (#36).** Real epidemics leave up to 240 days between two decisions. When a stretch
would last more than 75 s at ×1, `legPace` (`src/campaign/history/plugin.js`) shortens its days so that it does not, except
for the last five, and a feed line says so. The clock never runs more than four days a second. The relaxed and the
switched-off director leave the days as they are. With ten days or more to go, the chapter card also has a button,
「直接到下一章」: after a question, the days are stepped with the measures in force, and anything that needs the player
stops them. A film on the way is shown and the days go on behind it (#37). `tests/pacing/history-waits.test.mjs` holds every replay to 90 s. No decision was invented to fill a gap.

## The shape of a run

- **First minutes**: on day 2 of an undetected outbreak the first preparedness task is offered at once.
- **Phase**: `calm → build → crisis → release` from tension and its trend (`phaseOf`), published as
  `html[data-phase]` and the bus event `game:phase`. The score already follows tension through the audio cue sheet.
- **Long tail**: `tailOf(view)` → `{ tail, decided, reason }`. `tail` switches the micro-tasks to the closing arcs.
  `decided` (zero reported cases for weeks, or under a twentieth of the peak with Rt below 1, at least 90 days after
  detection) shows 「請求結案」: after a confirmation the run is fast-forwarded to its end, pending decisions being
  taken by staff (the first open course), and the ordinary ending and review follow.
- **H**: "what can I do now?" — one to three steps for this exact situation, each with a jump. (Home now centres the
  headquarters.)

- **Esc** closes any pacing card; none of them stops the clock or takes the focus away from the map.
- **Light scenes** (category `light`, which includes the haunted ones) open with the ordinary soft cue even when the
  pack marks them urgent: no alarm, no held chord.

## Hooks for other modules (all optional)

- `meta.onBeat({ kind, type })`, `meta.onMicroTask({ id, choice | offered })`; bus `game:micro`, `game:phase`.
- The meta layer (docs/META_API.md) is used when present: `meta:goal` and `meta:xp` count as beats, an answered
  micro-task credits `xp.award({ id: 'pace.<task>', ability, amount: 4 })`, the H card shows `goals.widget()` under the
  steps, and the half-time card is counted as a blocking screen (so nothing else is put on top of it).
- `config.pacing: 'off'` or the setting `pacing: false` leaves the director measuring only (the meter's baseline).
- `mystic.game.pacing`: `stats()`, `setEnabled(on)`, `reset()`, `phase()`, `steps()`, `tail()`, `requestClose()`, `whatNow()`, `ui` (the card layer).

## Decisions seen in recent runs

`src/game/recent.js` keeps the last 400 decision ids in the profile (`recentEvents`, validated on every read) and hands
them to a new game as `config.recentEvents` (SIM_API §18.2). A daily challenge and a seed typed by the player get an empty
list, because they promise the same game to everyone; "the same operation again" keeps the list it was played with.

## Boredom meter

- `tests/pacing/boredom*.test.mjs` (through `budget.mjs`, `entries.mjs`) play the real plugins on the real engine in
  virtual time, with the same gate, `play()`, tools and `paceProfile` as the controller: global, Taiwan, UNKNOWN, Phantom,
  the six history replays, and both phases of the campaigns abroad. **Every one of 12 seeds per mode** must hold in the
  standard and the relaxed mode: 2 sittings in any 30 s, the quiet limit (50 s / 80 s), 5 screens a minute, under 5 % of
  the time at the door. Odd seeds have a steady reader at 1× (9 s per decision), even ones a quick reader at 4× who skims;
  a seed also picks the scenario. `PACING_FULL=1` runs 20 seeds with both readers, active and idle (several minutes).
- What it does not see: the player's own panels, real loading times, screens called in early, the half-time card, and
  cutscenes shown by the cine module's cues (they are beats, not sittings).
- `tests/pacing/boredom-browser.mjs --entry global|unknown|phantom|taiwan|history --minutes 10 [--baseline]` plays the
  real game in a browser in real time and prints the same statistics from `mystic.game.pacing.stats()`.

Distribution over 14 seeds per row (standard mode, active player; worst seed), director off → on:

| mode | reader | sittings in 30 s | longest quiet, s | seeds over a limit |
|---|---|---|---|---|
| global | steady / quick | 3 / 7 → 2 / 2 | 20 / 6 → 20 / 22 | 14 / 14 → 0 / 0 |
| Taiwan | steady / quick | 3 / 9 → 2 / 2 | 12 / 3 → 18 / 23 | 13 / 14 → 0 / 0 |
| UNKNOWN | steady / quick | 3 / 6 → 2 / 2 | 45 / 12 → 40 / 30 | 2 / 14 → 0 / 0 |
| Phantom | steady / quick | 2 / 3 → 1 / 2 | 72 / 18 → 46 / 46 | 14 / 14 → 0 / 0 |
| history | steady / quick | 3 / 5 → 2 / 2 | 97 / 24 → 46 / 46 | 8 / 11 → 0 / 0 |
| abroad, phase 1 | steady / quick | 3 / 9 → 2 / 2 | 21 / 13 → 18 / 23 | 14 / 14 → 0 / 0 |
| abroad, phase 2 | steady / quick | 3 / 9 → 2 / 2 | 11 / 3 → 18 / 21 | 14 / 14 → 0 / 0 |

Relaxed mode: 0 seeds over a limit in every row; the longest quiet stretch is 22–50 s against a limit of 80 s.
