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
- **Budget** (`MODAL_BUDGET`): two blocking screens in 30 s. When it is spent the situation report waits, advisors
  hold their remarks, and the engine's next *optional* event is pushed back until the window clears. Queued and story
  events are never moved.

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

Micro-tasks, pull and deferral run in the global game and in Taiwan Command. UNKNOWN, Phantom and the history replays
are scripted: there the director measures, suggests and (history) offers closing, and changes nothing else.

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

## Boredom meter

- `tests/pacing/boredom.test.mjs` plays the global game and the Taiwan engine for 30 minutes of virtual time with an
  active and an idle player (`meter.mjs`: 9 s per decision, 12 s per report, one counted order per 20 s at most) and
  fails above: longest gap 50 s, 95th percentile 30 s, 5 blocking screens a minute, 2 in any 30 s (active player).
- `tests/pacing/boredom-browser.mjs --entry global|unknown|phantom|taiwan|history --minutes 10 [--baseline]` plays the
  real game in a browser in real time and prints the same statistics from `mystic.game.pacing.stats()`.
