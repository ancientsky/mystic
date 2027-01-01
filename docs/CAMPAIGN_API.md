# CAMPAIGN_API — story campaigns on top of the game controller

Status: **stable contract** (phase 3). Owner: game controller (`src/game/**`, `src/campaign/**`).
A campaign is a *plugin* that rides on the ordinary game session: the controller keeps the clock, the simulation, the
HUD, saves and the presentation queue; the plugin decides *what the story does* each day and may add HUD parts.

Everything below is additive: a session without a campaign behaves exactly as before.

---

## 1 Registering a campaign (`src/campaign/registry.js`)

```js
import { registerCampaign, listCampaigns, getCampaign } from '../campaign/registry.js';

registerCampaign({
  id: 'taiwan',                       // stable id, [a-z0-9-]{2,24}; stored in saves
  order: 40,                          // position on the campaign-select screen (10 global, 20 unknown, 30 phantom)
  status: 'ready',                    // 'ready' | 'coming'  ('coming' = card is shown, cannot be started)
  titleKey: 'campaign.taiwan.title',  // i18n keys (register strings with addStrings, §6)
  taglineKey: 'campaign.taiwan.tagline',
  descKey: 'campaign.taiwan.desc',
  metaKey: 'campaign.taiwan.meta',    // optional one-liner: length, tone ("50–80 min · investigation")
  accent: 'amber',                    // 'cyan' | 'amber' | 'red' | 'green' | 'violet'  (card colour)
  glyph: 'shield',                    // kit icon name for the card
  options: [                          // optional: choices shown on the card before starting (all optional)
    { id: 'difficulty', kind: 'difficulty' },                 // the standard difficulty segmented control
    { id: 'mode', kind: 'choice', labelKey: '…', values: [{ id: 'global', labelKey: '…' }, { id: 'national', labelKey: '…' }] },
  ],
  /** Build the plugin. `state` is what plugin.serialize() returned when the save was written (restore), else undefined. */
  async create(app, { seed, options, state }) { return plugin; },
});
```

* The built-in registrations live in `src/campaign/index.js` (imported lazily by the title screen and by the
  controller on restore). **Other agents: add one line there** — `import './taiwan/register.js';` is *not* needed;
  instead call `registerCampaign` from your own module and add that module's path to `CAMPAIGN_MODULES` in
  `src/campaign/index.js` (an array of `() => import('…')` thunks; failures are caught and logged, the card is skipped).
* Slots `taiwan` and `history` are pre-registered with `status: 'coming'`. Registering the same id again **replaces**
  the placeholder.
* `listCampaigns()` → definitions sorted by `order`; `getCampaign(id)` → definition or `null`.

## 2 Starting, saving, restoring

```js
// from UI code (campaign select does exactly this):
app.startGame({ config: { campaign: { id: 'taiwan', options: { mode: 'national' } }, seed, difficulty, commander } });

// directly (tests, tools): a ready plugin object
import { startGame } from '../game/index.js';
startGame(app, { config, campaign: plugin });
startGame(app, { save, campaign: plugin });       // optional: without `campaign` the save's own descriptor is used
```

Controller behaviour:

1. `config.campaign = { id, options }` → `getCampaign(id).create(app, { seed, options })` → plugin.
2. New game: `sim.createGame(world, { ...config, ...plugin.config })` (the plugin's keys win; `commander`, `daily` and
   `campaign` are controller-only keys and never reach the sim). If the plugin gives `world(app)`, its result replaces
   `app.world` for this session only.
3. Saving: the payload gains `campaign: { id, options, state: plugin.serialize() }`. `state` must be plain JSON,
   ≤ 400 KB serialised, no `__proto__` / `constructor` / `prototype` keys (the controller rejects the save otherwise).
   It is written on every autosave/manual save, so `serialize()` must be cheap and side-effect free.
4. Restoring: the controller reads `save.campaign`, calls `create(app, { seed, options, state })`, then
   `sim.deserialize(simText, plugin.content)` and `plugin.onStart(ctx, { restored: true })`.
   An unknown campaign id → the save is refused with a friendly message (never loaded as a plain game).
5. The save's visible label (slot list) shows the campaign title and day only. **Plugins with hidden truths must not
   put them in any key the HUD renders**; `serialize()` output is never rendered.

## 3 The plugin object

```js
plugin = {
  id: 'taiwan',

  // ---- simulation set-up (read once, before createGame / deserialize) -------------------------------------------
  config,                    // optional: createGame config keys (scenario, board, extraEvents, meters, info, …)
  content,                   // optional: definition blocks for sim.deserialize(str, content) (SIM_API §14.2)
  world(app) {},             // optional: → world | Promise<world> (e.g. composeNationalWorld)
  ownsEnding: true,          // optional (default false): see §5
  briefing: false,           // optional: false = skip the controller's opening briefing (the plugin opens itself)

  // ---- lifecycle (all optional except id; every hook may be async — the controller awaits it inside the queue) ----
  onStart(ctx, { restored }) {},         // HUD is mounted, clock paused. Enqueue the cold open here.
  onDay(ctx, simEvents) {},              // once per simulated day, after sim.step + outbox drain, before the HUD refresh
                                         // of that day is shown to the player. Also called once per tick while the
                                         // engine has ended but the campaign has not (ownsEnding), with simEvents = [].
  onHour(ctx, hour) {},                  // optional hour clock (§4.4): each whole campaign hour while time runs
  filterEvent(simEvent) {},              // optional: return false to keep an engine event out of log/ticker/toasts
  onDecision(ctx, eventId, choiceId, decision) {},   // after sim.resolveDecision succeeded; `decision` is the view row
  onAction(ctx, action, result) {},      // optional: after a player action was applied successfully
  onCaseResult(ctx, caseId, result) {},  // optional: after ctx.queue.caseFile(...) resolved (also given to the caller)
  onEnd(ctx, summary) {},                // the run is over (§5). → void | override | { handled: true, next }
  serialize() {},                        // → JSON (see §2.3)
  destroy() {},                          // session ends (quit, retry, crash). Remove listeners, timers, DOM.

  // ---- HUD contributions (optional, read once at mount; call ctx.hud.refresh() after changing plugin state) -----
  hud: {
    panels: [{                           // modal panels with a dock utility button
      id: 'board', labelKey: 'campaign.board', icon: 'target', key: 'B',      // key: optional single-letter shortcut
      badge(view) {},                    // optional → number | '' (unread marker on the button)
      create(ctx) { return { el, update(view) {}, destroy() {} }; },          // built on open, destroyed on close
      size: 'xl',                        // Modal size: 'md' | 'lg' | 'xl'
    }],
    dockDesks: [{                        // extra command desks in the centre dock (after the built-in ones)
      id: 'levers', labelKey: '…', icon: 'shield',
      create(ctx) { return { el, update(view) {}, destroy() {} }; },          // content of the desk sheet
    }],
    hiddenDesks: ['research'],           // built-in desk ids to remove: surveillance field npi health research comms governance
    hiddenActionCategories: ['cyber-director'],   // ActionDescriptor.cat values never listed anywhere in the HUD
    topbarMeters: [{                     // replaces the four built-in meters when given (max 5)
      id: 'cred', labelKey: '…', icon: 'award',
      read(view) { return { value: 0.62, text: '62', tone: 'cyan' | 'green' | 'amber' | 'red', trend: 'up' | 'down' | 'flat' /* or 1 | -1 | 0 */, good?: boolean }; },
    }],
    widgets: [{                          // small persistent elements; slot: 'left-top' | 'left-bottom' | 'center-top'
      id: 'curves', slot: 'left-bottom', create(ctx) { return { el, update(view) {}, destroy() {} }; },
    }],
    situation: false,                    // optional: false hides the built-in epidemic chart block (left column)
    objectives: false,                   // optional: false hides the built-in objectives list (right column)
  },
};
```

All `create(ctx)` results are plain `{ el, update?, destroy? }`. `update(view)` is called on every day tick while the
part is visible and after `ctx.hud.refresh()`; it must be cheap (< 1 ms typical) and must not allocate per call when
nothing changed. Use `data-hud="<stable-id>"` attributes on anything a tutorial or a test should find.

## 4 `ctx`

One object for the whole session; the same instance is passed to every hook.

```js
ctx = {
  app,                                   // the shell (SHELL_API)
  campaign,                              // the plugin itself
  config,                                // the session's config (commander, seed, …) — read-only

  sim: {
    api,                                 // the sim module (createGame, getView, applyAction, …)
    state, world,                        // live objects (do not replace)
    view(),                              // current fog-of-war view (cached per day)
    summarize(), truth(),                // sim.summarize / sim.getTruth
    apply(action, { soft }) ,            // sim.applyAction + HUD refresh → { ok, reason }. soft: refusal is not logged
    triggerEvent(id, { delay, target }), // sim.triggerEvent → { ok }
    applyHook({ hook, strength, target, city }),          // sim.applyHook
    applyEffects(effects),               // sim.applyEffects when the engine has it, else { ok: false, reason: 'unsupported' }
  },

  hud: {
    refresh(),                           // re-read the view and update HUD + plugin parts now
    openPanel(id), closePanel(id),       // built-in ids (tech teams intel log layers) and plugin panel ids
    highlight(selector, { text, seconds }),
    toast({ tone, title, message, icon, timeout }),
    receipt({ ok, title, detail }),      // the small confirmation pill
    log({ key, params, sev, type, ci }), // add a line to the ticker and the log (i18n key, never raw player text)
    setQuiet(on), setCine(on),           // dim / hide the HUD under a presentation
  },

  queue: {                               // the serial presentation queue: time is paused while anything is queued
    enqueue(fn),                         // fn: async () => {}  — runs after everything queued before it → Promise
    beat(beat),                          // cinematic beat: cine cue id (string) or { id?, lines: [key|{key,params}|{text}], shots?, mood?, title? }
                                         //   → plays the cine cutscene when `id` is a cue cine knows, else a letterboxed
                                         //   narrated fallback from `lines`
    titleCard({ kicker, title, sub, seconds }),           // act / chapter title card (keys or { text })
    caseFile(caseDef, { vars, resume, onProgress, optional, skipNote, delegateLabel }),
                                         //   embedded Case File. Optional ones first show a take-it / delegate card;
                                         //   → result of playCaseFile, or { delegated: true }. Afterwards the
                                         //   controller restores mood, view offset, music and pointer control.
    decisions(),                         // present whatever is pending now (normally automatic after each day)
    card(card),                          // generic modal card: { kicker, title, body: Node|key, actions: [{ id, labelKey, primary }], tone, size } → chosen id
    busy(),                              // anything queued or showing
  },

  clock: {
    day(),                               // current simulated day
    pause(reason), resume(reason),       // reasons are counted; use your own ('campaign')
    setSpeed(n), speed(),
    fastForward(toDay, { until }),       // step days without presentation pacing (interludes): stops at decisions,
                                         //   queue work, the end, or when until(view) is true → Promise<day>
    hour(),                              // campaign hours since day 0 00:00 (float; day × 24 + elapsed fraction)
    setHourOffset(h),                    // e.g. 4.2 if the story starts at 04:12; persisted with the save
    stamp(hour?),                        // → { day, hh, mm } wall clock of an hour value (default: now)
  },

  save: {
    autosave(),                          // write the autosave slot now (after a chapter, a checkpoint, …)
    mark(key, value),                    // tiny per-session scratch values stored in the save next to the plugin state
    read(key),
  },

  finish(result),                        // end the run now (§5): result is passed on to onEnd as summary.campaign
};
```

Rules:

* Call the simulation **only** through `ctx.sim` or inside hooks; never step it yourself (`fastForward` is the
  exception and is controller-side).
* Anything that shows UI goes through `ctx.queue` so that it never overlaps a decision, a cutscene or a report.
  Hooks may `await` queue calls; the controller does not advance the day until `onDay` has resolved.
* `onDay` runs for *every* simulated day, also during `fastForward` and `app.game.advance(n)`.
* Player-typed text (commander name) must never go to `app.say` or into a beat line.

### 4.4 Hour clock

The engine has no hours. The controller derives them: `hour = day × 24 + (fraction of the running day) × 24 + offset`.
`onHour(ctx, h)` fires for each whole hour crossed while time runs (several at once at high speed or during
fast-forward — always in order, always before the `onDay` of the next day). On restore the fraction restarts at 0.

## 5 Endings

Without `ownsEnding`: the engine's ending triggers the controller's normal end flow. `onEnd(ctx, summary)` may return
an **override** shown instead of the engine's ending:

```js
{ endingId, tone: 'triumph'|'bittersweet'|'pyrrhic'|'grim'|'catastrophic', titleKey|title, epilogueKey|epilogue,
  stats?: [{ labelKey, value }], cine?: 'cue-id' }
```

With `ownsEnding: true` (story campaigns with their own epilogue):

* The engine reaching an end does **not** open the end flow. The controller keeps calling `onDay(ctx, [])` once per
  clock tick (no sim step) so the plugin can play what remains (spine chapters, hearing).
* The plugin ends the run with `ctx.finish(result)`. The controller then autosaves, calls
  `onEnd(ctx, { ...sim.summarize(), campaign: result })` and:
  * `{ handled: true, next: 'title' | 'retry' | { campaign: { id, options } } }` — the plugin has shown its own
    debrief through `ctx.queue`; the controller leaves (title), restarts the same campaign with a new seed, or starts
    what `next` names. **The engine's generic ending card and after-action review are not shown.**
  * an override object (above) — the controller shows its ending card with that content, then the standard review.
* `meta.onRunEnd` is still called (career statistics) with `summary.campaign` set; the engine's `endingId` is replaced
  by the override/handled ending id so that the career screen never names an engine ending the player did not see.

## 6 Strings: `addStrings(locale, map)` (`src/i18n/index.js`)

```js
import { addStrings } from '../i18n/index.js';
addStrings('zh-TW', { 'taiwan.act1.title': '…' });     // flat key → string; later calls override earlier ones
```

Lazy registration for packs whose text ships with the pack (MYSTERY_TEXT, CYBER_TEXT, your campaign). Register all
three locales before the first render; `hasKey` / `t` see the keys immediately and open screens re-render through the
normal language-change path only if you call `addStrings(…, …, { notify: true })`. Namespace your keys by pack
(`mystery.`, `cyber.`, `taiwan.`, `history.`, `campaign.`). Keys that exist in the shipped locale files are refused
(→ `{ added, refused }`), so a pack cannot overwrite shell strings; re-registering your own keys is allowed.

Trilingual pack objects (`{ zh, en, ja }` from the packs' `T()` helper) are rendered with
`loc(obj)` from `src/campaign/loc.js` (follows the current language, live).

## 7 The generic runner driver (`src/campaign/driver.js`)

For packs that expose a **command runner** (the mystery and cyber packs do): the driver turns runner commands into
controller calls, so a new pack with the same vocabulary needs no controller work.

```js
import { createRunnerCampaign } from '../campaign/driver.js';
return createRunnerCampaign(app, {
  id, runner, config, content,           // runner = createXRunner({ seed, state }), config/content from buildXConfig
  chapters: CHAPTER_BY_ID,               // id → Case File definition
  beats: BEATS,                          // [{ id, … }] (pack shape; lines come from `<ns>.beat.<id>.n<i>` keys)
  ns: 'mystery',                         // string namespace
  strings: { 'zh-TW': {...}, en: {...}, ja: {...} },      // registered through addStrings on create
  hud, conclude: (summary) => model, debrief: async (ctx, model, api) => next,
});
```

The authoritative list of options is the comment at the top of `src/campaign/driver.js`; `src/campaign/mystery.js` and
`src/campaign/cyber.js` are the two working examples.

Commands understood: `beat`, `act`, `chapter` (optional → take / delegate), `triggerEvent`, `applyHook`, `action`
(`soft`), `incident`, `incidentClosed`, `statement`, `checkpoint`, `interlude`, `revealBoard` (→ `sim.revealBoard`,
when the engine has it), `epilogue`. Unknown command types are logged once and ignored. Runner inputs called by the
driver: `begin`, `tick`, `onClock`, `onSimEvents`, `onDecision`, `onChapterResult`, `skipChapter` / `delegateChapter`,
`view`, `conclude`, and `state` for saves.

At a `checkpoint` the driver calls the campaign's `recap(command)` (see `interlude()` in `src/campaign/recap.js`) and keeps the answer with the report, so it is saved and can be read again on the board. It works from commitments and evidence only, never from the hidden truth.

## 7a Additions since the first version (all optional, nothing above changed)

* `hud.widgets[].slot` also takes `'right-top'` (above the objectives).
* `hud.hiddenPanels: ['intel']` removes built-in utility panels; `hud.saved: false` hides the lives-saved readout;
  `hud.context: false` the country/context panel; `hud.resources: false` the engine's resource readouts.
* `hud.panels[].pause` — the clock waits while a campaign panel is open; `pause: false` opts out.
* `ctx.clock.setSecondsPerDay(s)` / `secondsPerDay()` — pace of a day at ×1 (0.25–120 s; never more than 4 days a second at any speed). Above 6 s the played part of a
  day survives a pause, so an hour-paced story does not lose hours to every dialog.
* `ctx.clock.setHourOffset(h)` — what hour of day 0 the story starts at (stored in the save).
* `ctx.hud.toast(o)` is dropped while a cutscene, chapter or decision holds the screen (`force: true` overrides);
  the feed line from `ctx.hud.log` is always kept.
* `ctx.queue.card({ body })` items may be `{ report: [{ text, tone }] }` (a list of findings) besides nodes and prose.
* The campaign block of a save is `{ id, options, state, marks, hourOffset }`, at most 400 000 characters, plain JSON
  only (`plainJson` in `src/game/save.js` rejects `__proto__` / `constructor` / `prototype` keys and non-plain values).
* A chapter the player leaves half-way is offered again (Resume, or save and exit to the title); its progress is the
  mark `cf:<caseId>`.
* Headless tests: `tests/campaign/headless.mjs` runs the real host, plugins and simulation without a DOM
  (`playHeadless({ id, seed, world, profile, delegate, careless, stopDay, save })`). The host takes two injection
  points for this: `deps.present()` and `deps.casefile()`.
* Browser pass: `node tests/campaign/e2e-campaign.mjs --campaign <id> --lang <l> [--truth x] [--reload]`.

## 7b Additions in phase 3b (all optional)

**Registry.** `registerCampaign({ …, setup, teaserKey, keyArt, skin })`.
* `setup(app, { options }) → Promise<object | null>` — a pre-start step (posting, scenario, year) run by the campaign
  select *before* `startGame`. The returned object is merged into `options`; `null` means the player backed out and
  nothing is started. `create()` must still cope with missing options (a direct `startGame`, tests): Taiwan and History
  keep their in-`create()` picker as that fallback.
* `teaserKey` one line under the title on the select screen; `keyArt { lat, lon, distance, tilt, grade, amount,
  channel, glitch }` where the live globe goes behind the card; `skin` the `html[data-skin]` value while the campaign
  runs (defaults to the id).

**Plugin.**
* `score(view) → { mood, intensity?, theme?, confidence?, place?, placeLevel?, silent?, noTick? }` — the campaign's
  base cue. The audio binding still overrides it for crisis, mourning, collapse and earned hope; `silent: true` is a
  music-free passage (ambience only); `confidence` (0..1) below 0.2 breaks the theme.
* `hud.topbarResources: [{ id, labelKey, icon, tipKey, read(view) → { value, text?, sub?, low? } }]` — the campaign's
  own ledger in the top bar; it replaces the engine's funds/political capital unless `.replaceAll === false`.
* `onStart` may return a promise: it runs inside the serial queue and play does not begin until it settles.
* **Do not `await ctx.queue.*` inside `onEnd`.** `onEnd` already runs inside the queue, so a queued job can only start
  after `onEnd` returns: awaiting it deadlocks. Call the presenters directly (`debrief(app, model)`) or return
  `{ handled: true, next }`.

**ctx.**
* `ctx.audio { sfx(name, opts), stinger(kind), cue([[name, delayMs, opts], …]) }` — timers are cleared on teardown.
* `ctx.sim.applyEffects(effects, { target, source, city })` — the options reach `sim.applyEffects`.
* `ctx.fx.glitch(amount)` also flickers the instruments in the Phantom skin.
* The campaign block of a save also carries `seed`; a restored plugin's `create()` receives the seed the run began with.
* The hour of day is restored on reload for hour-paced stories (mark `clock:frac`).

**Controller and theatre.** A pick payload with `alias` (a node id of the campaign's world, set by the renderer in a
national theatre) selects that node. The camera pose is neither saved nor restored while the renderer is in theatre
space: the campaign's stage owns it. Choropleth values for a theatre are still pushed by the campaign's stage
(`setTheaterValues`); the core binding only feeds the globe.

**Driver** (`createRunnerCampaign`): `scoreBeat(id, beat) → { music, place, placeLevel, stinger, cues }` per beat,
`chapterScore(id) → { silent, place, level }` under an embedded case file, `evidenceSfx`, `onFresh({ run })` once
after `runner.begin()`, `replayOptions` (carried by the debrief's replay buttons).

**Shared look** (`styles/campaign-tokens.css`, loaded after `tokens.css`): `--film-display`, `--film-serif`,
`--film-h0/h1/h2`, `--film-prose`, tracking and line-height tokens with `:lang(zh)` / `:lang(ja)` values, `--film-glass`,
`--film-glass-strong`, `--film-edge`, `--film-hair`, `--film-hair-strong`, `--film-blur`, `--film-shadow`,
`--film-ease`, `--film-in`, and per-skin `--skin-accent`, `--skin-accent-soft`, `--skin-ink`, `--skin-paper`,
`--skin-title-font` under `html[data-skin='unknown' | 'phantom' | 'taiwan' | 'history']`. `src/ui/hud/film.js` exports
`FilmGrain()`, `setSkin(id)`, `watchGrain(app)` (honours the grain setting) and `rollNumber(el, from, to, opts)`.
A debrief built from the `db-*` classes gets the shared ending pacing; add `is-settled` to its root to skip ahead.

**Archive.** `src/campaign/archive.js` `openStartingCases(app)` unlocks the Phantom chapters that stand alone from the
start (`ARCHIVE.fromStart`); the driver unlocks the rest on completion.

## 8 Checklist for a new campaign

1. `registerCampaign({ id, …, create })` in your module; add it to `CAMPAIGN_MODULES`.
2. `create` returns a plugin: sim `config`/`content`, lifecycle hooks, `serialize`, `hud`.
3. Strings through `addStrings` in three locales (same keys in each).
4. Tests: `startGame` is DOM-bound; use `tests/campaign/headless.mjs` for the plugin against the real simulation,
   and add a Playwright pass that plays from campaign select to the ending (`tests/campaign/e2e-campaign.mjs`).
5. Never render hidden truths before your epilogue; never put them in strings the HUD shows or in `hud.log` keys.

### Cutscene wiring (phase 3d)

The controller does this for every story campaign (`ownsEnding`), so a plugin needs no code for the common cases:

- **Opening**: before `onStart` of a fresh run the host queues `opening:<plugin.id>`. A plugin may give its own with
  `plugin.opening() → { id, ctx }` (history: `opening:history { year, lat, lon, title }`). Restored runs skip it; the
  cinematics module shows an opening once per career.
- **Director**: `app.cine.cueForEvent(ev, view)` is asked for every event that passes `filterEvent`, and
  `cueForDay(day, view)` once a day; the cue is queued behind the campaign's own beats. Endings, act breaks, openings
  and post-credit scenes from the director are dropped (the campaign owns them), and so are `identified` / `variant`
  scenes in `kind: 'mystery' | 'cyber'` (they would name what the campaign hides). `plugin.cineFilter(cue) → false`
  drops any other cue.
- **Act breaks**: `ctx.queue.titleCard({ …, cine: { id: 'act:<key>', ctx: { n, title, sub } } })` plays the act
  cutscene and falls back to the card when the scene is missing, already seen in this run, or switched off. The runner
  driver does this for every `act` command after the first (`act:<plugin.id>-<index>`).
- **Set pieces**: `ctx.queue.beat({ id: 'set:…', ctx })`. The runner driver asks `o.setBefore(beatId) → { id, ctx } | null`
  before each pack beat (UNKNOWN: `set:reveal` before `beat.reveal`; Phantom: `set:hijacked-site`, `set:real-cases`).
- **Coda**: after `onEnd` resolves `{ handled: true }` the controller stores the run's trailer
  (`app.meta.addReel(reelOf(summary, { camp: plugin.id, route }))`, national-mode runs; meta keeps global-mode ones
  itself) and plays `postcredits:<plugin.id>` once per career, then leaves.
- **Meme Mode**: a run with `state.flags.meme` gets the standing 非正史 plate (`plugin.nonCanon = { desc: {zh,en,ja} }`
  supplies the description), and its summary goes to meta with `meme: true, ranked: false` and a `MEME-` seed.

## Pacing, eggs round 9–10 and the cell broadcast (phase 3e)

- **Pacing director**: see `docs/PACING.md`. A plugin may put its own steps in front of the H card and the suggestions
  with `plugin.nextSteps(view) → [{ key, params, panel }]`. Micro-tasks and pulled events run only in the global game and
  in `taiwan`; scripted stories are measured and get suggestions only.
- **Egg runner** (`src/ui/campaign/eggs.js`): trigger kind `night` (`{ hour, ranges: [[from, to]] }`, the player's local
  hour and calendar day); drawings are looked up by egg id, then `payload.prop`, then `payload.visual`
  (`artKeyOf`); the slow visuals `one_slow_gold_bloom`, `morning_grade`, `edge_dim_slow` wash the whole room
  (`.egg-room`), `call_light_once` and `door_line_of_light` light the drawing once. All are silent and absent under
  reduced motion. `payload.music` plays `audio.playMelody('furElise', …)` far off for the Für Elise truck only, and stops
  at the first input.
- **Cell broadcast** (`src/ui/campaign/cell-alert.js`): `cellAlert(app, { phones, straggler }, { points })` shows our
  own banner, one soft tremble (`ui_tremble_soft`), handset lights through `renderer.setHandsets` and asks for
  `audio.sfx('alert.cbs', opts)`, which may refuse. The Taiwan plugin passes each day's SimEvents to
  `eggs.onEvents(events)`; an event id listed in `ALERT_CUES` (decision card or ticker line) fires it. Eggs fire it with
  `payload.sfx: 'alert.cbs'`.
- **Wording overrides**: the controller hands `view.keyMap` to `setKeyMap()` of `src/i18n/index.js`; `t()` then swaps
  `sim.*` keys for the pack's (static keys: action names, gauges, endings). Cleared when the game is left.
- **Embedded case files** report to `app.meta.caseResult(result, { embedded: true })` from the campaign host.
