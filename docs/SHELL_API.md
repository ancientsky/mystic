# Shell API

How game, HUD, cinematics and meta-progression code plug into the application shell.
Source: `src/main.js`, `src/core/**`, `src/ui/kit/**`, `src/ui/screens/**`, `styles/**`.

## 1. The `app` object

`src/main.js` builds one `app` and passes it to every screen and to `startGame`. It is also `globalThis.mystic` in the console.

| Member | What it is |
|---|---|
| `version`, `webgl` | Version string; `false` when the flat map (`src/ui/screens/map2d.js`) is in use |
| `bus`, `settings`, `storage`, `profile`, `shortcuts` | Core services, section 3 |
| `audio`, `renderer` | Real modules, or silent / CSS stand-ins that implement the same contract. Both have `isFallback: true` when they are stand-ins |
| `world` | Result of `loadWorld()`, or `null` if it failed |
| `sim` | The imported `src/sim/index.js` module, or `null` |
| `catalogs` | `{ scenarios, doctrines, difficulties, fallback }`, always arrays |
| `session` | The running `GameSession`, or `null` |
| `isUnlocked(id, kind)` | `kind`: `'scenario'` or `'doctrine'`. Default: first three scenarios, plus ids in profile `unlocked.scenario`. Meta code may assign a replacement |
| `startGame(arg)` | See section 2 |
| `saveGame(slotId)` | Async. Saves the session through `getSaveData()`; throws an error with a `code` |
| `quitToTitle()` | Ends the session and returns to the title |
| `captureThumb({ fresh }?)` | A 320×180 JPEG data URL of the globe for `meta.thumbnail`, or `null` when no picture is available. `fresh: false` returns the last one without drawing (use it during play) |
| `onFrame(fn)` | `fn(dtSeconds)` before every render; returns `off()`. Paused while the tab is hidden |
| `say(line, opts)` | Voice plus subtitles, section 4 |
| `ui` | Section 5 |

The shell owns the `requestAnimationFrame` loop, `renderer.render()`, `renderer.resize()` and tab-visibility audio. **Do not** start a second loop: use `app.onFrame`.

## 2. Game module contract

`src/game/index.js` must export:

```js
export async function startGame(app, { config, save }) { return session; }
// config = { seed: string, scenarioId, doctrine, difficulty, commander: string, daily: boolean }
// save   = { slotId, savedAt, version, meta, payload }   (exactly one of config / save is set)

// GameSession, every member optional but all four recommended:
session = {
  getSaveData(): { meta, payload },   // enables Save in the pause menu; may be async
  pause(), resume(),                  // called around the shell's pause menu
  destroy(),                          // remove listeners, HUD, onFrame handlers, shortcuts
}
```

- Callers: `app.startGame({ config })`, `app.startGame({ save })`, `app.startGame({ slotId })`, `app.startGame('slot1')`.
- Before the call: the screen fades to black, any previous session is destroyed, the menu is removed, the attract camera stops and `<html data-mode="game">` is set. The curtain lifts once your promise resolves, so finish building the HUD first.
- The menus leave the globe non-interactive. Call `renderer.setInteractive(true)` yourself.
- If `startGame` throws, the player gets the error overlay and returns to the title.
- After `destroy()`, the shell clears `#hud-root`, the letterbox, subtitles and speech.
- `commander` is player text, at most 24 characters. Render it with `h()` or `textContent` only.
- Save `meta` keys that are kept: `scenarioId, scenario, doctrine, difficulty, commander, dateISO, label, lang, version, outcome, campaign` (text; `campaign` is the campaign id, used for the title's Continue card), `day, deathsAverted, deaths, cases, playSeconds, seed` (numbers), `daily`, and `thumbnail` (PNG/JPEG/WebP data URL, 80 KB or less). Anything else is dropped.
- `payload` may be the string from `sim.serialize()` or plain JSON. Escape opens the pause menu; register your own Escape shortcut with an `enabled()` test to close a HUD panel first.
- Autosave is up to the game: every `settings.get('autosave')` in-game days (0 = off), call `app.saveGame(app.storage.AUTOSAVE_SLOT)` and catch errors.

Bus events from the shell: `app:ready`, `session:start`, `session:end`, `renderer:changed` (the globe fell back to CSS; re-read `app.renderer`), `ui:resize` `{ w, h }`.

## 3. Core services

```js
settings.get(key); settings.set(key, v) /* false if invalid */; settings.onChange((key, value) => {}) /* → off */
settings.isReducedMotion()              // effective value: the stored setting may be 'auto'
storage.listSaves(); storage.latest(); storage.readSave(slot); storage.writeSave(slot, { meta, payload });
storage.deleteSave(slot); storage.exportSave(slot) /* Blob */; await storage.importSave(file); storage.onChange(fn)
profile.get('career.xp', 0); profile.update({ career: { xp: 5 } }) /* deep merge */; profile.update(d => { d.x = 1; }); profile.onChange(fn)
const off = app.shortcuts.register({ combo: ['1'], descKey: 'hud.speed1', group: 'hud.keys', handler, enabled, allowInModal });
```

- Keys beyond the design contract: `muted`, `voices` (`{ [lang]: voiceURI | null }`). `reducedMotion` is `'auto' | true | false`; `autosave` is `0 | 7 | 14 | 30`.
- Sound keys: `volAmbience`, `outputMode` (`cinema | headphones | night | small`), `calmAudio`, `audioQuality` (`auto | high | low`), `radio`, `advisors`. The last two replace `profile.hud.radio` and `profile.hud.advisors`, which boot moves over once.
- Picture keys: `quality` (`auto | low | medium | high | ultra`; `resolveQuality()` turns `auto` into a tier), `brightness` (0.8 to 1.5, a CSS filter on the globe), `grain`, `halation`, `dof`. `dof: false` strips `dof` from every shot that goes through the renderer's camera methods.
- `eggs` (boolean): easter eggs and memes. `pacing`: `'standard' | 'relaxed' | false`, where `false` turns the pacing director off; the settings panel also calls `app.game.pacing.setEnabled()` in a running operation. `cineFrequency`: `null | 'full' | 'reduced' | 'essential'`; `null` means the theatre's own switch (`app.meta.cineFrequency`) decides.
- The commander's name in a config or save is `''` when the player gave none. Show it with `commanderLabel(name)` from `src/ui/screens/catalog.js`, never store a translated default.
- `calibrated` is false until the first-run sound and picture check is finished or skipped. Browser tests that start with empty storage should set it to `true` to go straight to the title.
- Settings are stored with `_v: 2`. Version 1 data is migrated on load: `quality: 'high'`, the old default, becomes `auto`, and returning players are not shown the check.
- Slots: `autosave`, `slot1` to `slot8`. Records are compressed, so a multi-megabyte campaign usually fits. Failures throw `StorageError` with a `code`; `ui.saveErr.<code>` is the message to show.
- The checksum detects damage and casual edits. It is not a signature, so never trust a save for anything competitive.
- Schema changes: bump `SCHEMA_VERSION` and call `registerMigration(from, ({ meta, payload }) => ({ meta, payload }))`.
- `profile` data must be plain JSON up to 1 MB. The shell itself uses `commander` and `unlocked`.
- A shortcut `group` containing a dot is treated as an i18n key for its heading in the help overlay. The newest binding for a combo wins, and none fire while a modal is open unless `allowInModal` is set.

### The camera behind the menus

`src/ui/screens/attract.js` owns the camera on `title`, `newgame`, `saves`, `settings`, `codex`, `credits`, `calibrate`, `daily` and `career`. It never takes it back during a session, a cutscene or any other screen. After 45 seconds without input on the title, `idle.js` shows one-line stories from the historical case files (teasers only). Any input returns to the menu, and that key press does nothing else. With reduced motion the idle mode is off.

## 4. Text, language and voice

- `T('key', params)` or `T(() => fmtNum(x))` creates live text. Use it as a child, as an attribute value or as a component label, and it follows language changes with no clean-up. Bare strings stay as they are.
- `text(v)` resolves a `T()` to a plain string once.
- `app.say(T('cine.line'), { role, speaker, interrupt, priority })` speaks the line and shows a subtitle, then resolves when the line is over. It handles voice off, mute, missing voices and the subtitles setting. Never pass the commander name or other player text to it: online browser voices send spoken text to the browser vendor, and the privacy note promises that the name is never spoken.

## 5. `app.ui`

`hudRoot` (mount the HUD here), `router`, `toasts.show({ title, message, tone, icon, timeout, action })`, `subtitles`, `Modal(opts)`, `confirm(opts) → Promise<boolean>`, `letterbox(bool)`, `curtain(bool)`, `openPanel('save' | 'load' | 'settings')`, `showPauseMenu()`, `showHelp()`, `isModalOpen()`, `registerCodexEntries(entries)`.

`#hud-root` children ignore the pointer so that the globe stays draggable. Set `pointer-events: auto` on each panel.

Router: `register(name, (app, params) => ({ el, destroy, onEnter, onBack }))`, `go(name, params)`, `reset(name)`, `back()`, `hide()`, `current()`. Returning `false` from `onBack` cancels the navigation. Built-in screens: `title, newgame, saves, settings, codex, credits, missing`.

Codex entries: `{ id, category, titleKey, bodyKey, sources?, isLocked? }`. Bodies support blank-line paragraphs, `**bold**` and `- ` bullets. Category names come from `ui.codexCat.<category>` or `codex.cat.<category>`.

## 6. UI kit (`src/ui/kit/index.js`)

Every component factory returns `{ el, destroy, … }`, and components can be passed directly to `h()` as children.

- **DOM**: `h, svg, T, text, setText, clear, mount, append, on, createScope, trapFocus, arrowNav, announce, animate, richText`
- **Controls**: `Button, IconButton, Slider, Toggle, Segmented, Select, TextField, FieldRow, Stars`
- **Display**: `Panel, Tabs, ProgressBar, ProgressRing, AnimatedNumber, Typewriter, Stat, icon(name), emblem()`
- **Overlay**: `Modal, confirmDialog, tooltip, createToasts, createSubtitles`
- **Charts**: `LineChart, Sparkline, cssColor`

```js
const scope = createScope();
const cases = scope.use(AnimatedNumber({ value: 0 }));
const chart = scope.use(LineChart({
  label: T('hud.chart.cases'), height: 200, scaleToggle: true, x0: 0, formatX: (d) => fmtDate(d),
  series: [{ id: 'est', label: T('hud.estimated'), data, band: { lo, hi }, area: true }],
  markers: [{ x: 41, label: T('hud.pheic') }],
}));
app.ui.hudRoot.append(h('section', { class: 'panel' }, cases, chart));
chart.update({ series: nextSeries });   // redraws at most once per frame
scope.destroy();
```

Charts plot one point per index starting at `x0`; `null` leaves a gap. Chart colours are assigned in a fixed order that was checked for colour-blind separation. Keep a series on the same colour for the whole game, and do not use alert colours for ordinary series.

`h()` throws on inline handlers, `style` strings, `innerHTML` and unsafe URLs. Pass `style: { … }` and `on: { click }` objects.

## 7. Styling

Load order: `tokens.css`, `fonts-cjk.css`, `base.css`, `components.css`, `screens.css`, other sheets, and `type.css` last (it assigns the title faces). Use the tokens (`--cyan`, `--amber`, `--red`, `--green`, `--ink-1..3`, `--glass`, `--s-1..8`, `--fs-*`, `--z-*`), and size in `rem` so that the interface-size setting applies.

- `html[data-palette='cvd']` swaps the alert and chart colours. Read colours for canvas with `cssColor('--red')` at draw time.
- `html[data-motion='reduced']` shortens CSS animation; `animate()` and the kit honour it too.
- Utilities: `.panel`, `.bracketed`, `.letterbox.is-on`, `.kicker`, `.num`, `.mono`, `.sr-only`, `.tone-cyan|amber|red|green`.

### Keyboard focus

`:focus-visible` draws a 3 px ring with a dark halo. Where a component needs its own rule, use the tokens: `outline: var(--focus-ring); outline-offset: 2px; box-shadow: var(--focus-halo)`, or a negative offset inside a clipped container. `--focus` is the colour alone. Never remove the ring without putting another in its place.

### Chinese and Japanese type

- Titles use `var(--title-font)`: Orbitron for Latin and digits, then the bundled Ming face (`Mystic Serif TC` for zh-TW, `Mystic Serif JP` for ja). Other tokens: `--cjk-title` (the Ming face alone), `--cjk` (system sans for body text, chosen per platform). A new title class goes into the selector list in `styles/type.css`.
- The faces contain only the characters the game uses. After adding text run `npm run build:fonts` (downloads two originals on the first run, checks their hashes, fails above 1.2 MiB). A missing character falls back to a system font, and the tests report it.
- Both faces have one weight. Do not ask for a synthetic bold.

## 8. Boot, offline and updates

- `app.pwa`: `{ start(), check(), canInstall(), install(), onInstallable(fn) }`. Updates are offered on the title only. See `docs/OFFLINE.md`.
- `BootScreen(app, { note })` has `part(name, 0..1)` for the checklist: `sim`, `world`, `audio`, `render`.
- New files need no registration: the deploy step lists everything in the site. A new third-party file must be added to `docs/ASSETS.md`, or the tests fail.
- Security rules for all client code are in `docs/SECURITY.md`; `tests/core/security.test.mjs` enforces them.
