# MYSTIC: Outbreak Command — Design & Engineering Contract

> 「MYSTIC：疫戰指揮」 / "MYSTIC: Outbreak Command" / 「MYSTIC：アウトブレイク・コマンド」
> This file is the single source of truth for everyone (human or agent) working on the game.

## 1. Vision

An **original** cinematic 3D outbreak-response command simulation. The player is the **Incident Commander** of
MYSTIC (*Multilateral sYstem for Surveillance, Threat Intelligence & Containment* — a fictional international
outbreak response command). A pathogen is emerging somewhere on a photoreal 3D Earth. You fight it with what
real public-health agencies actually use: surveillance, field epidemiology, laboratories, NPIs, risk
communication, medical countermeasures, logistics, diplomacy — under uncertainty, politics, budget, and time.

Inspiration (not copies): real doctrine from WHO (IHR 2005, PHEIC, GOARN, 7-1-7, JEE), US CDC (EIS, field
epi, CERC), ECDC (rapid risk assessment, epidemic intelligence), JIHS (Japan), Taiwan CDC (疾管署 / CECC, border
quarantine, digital contact tracing), CEPI 100 Days Mission; the tension of strategy games. The player is the
**defender**; it is NOT a recreation of any existing game: no borrowed names, art, UI layouts or levels.

Pillars:
1. **Real epidemiology.** Every number comes from the simulation engine (seeded, deterministic). Parameters are
   grounded in published ranges (R0, incubation, serial interval, IFR, routes of transmission…) and cited in the Codex.
2. **Fog of war.** You never see the truth, only what surveillance reports (delays, under-ascertainment). Investing
   in surveillance literally clears the fog. Truth is revealed in the After-Action Review (AAR).
3. **Hard trade-offs.** Lives vs. economy vs. public trust vs. political capital. No free lunch; fatigue, misinformation,
   politics and variants push back.
4. **Cinematic.** Photoreal globe, bloom, atmosphere, flight arcs, camera direction, letterboxed cutscenes, adaptive
   score, narrated briefings.
5. **"One more turn".** Layered short/mid/long goals, decision events, R&D races, counterfactual "lives saved"
   counter, grades, achievements, career unlocks, daily seed challenge. A run lasts 30–60 minutes.

## 2. Tech constraints (hard rules)

- **Static site, no build step.** Native ES modules. Runs from any static host (GitHub Pages) and `npm run serve`.
- Only runtime dependency: `vendor/three.bundle.js` (three r170 + OrbitControls, EffectComposer, RenderPass, ShaderPass,
  UnrealBloomPass, OutputPass, FXAAShader, Line2 family). Import it by relative path:
  `import * as THREE from '../../vendor/three.bundle.js'` (named imports also work). No CDN. No other libraries.
- **Zero network calls** except same-origin `fetch` of `assets/**`. No analytics, no external fonts.
- **Security**: strict CSP in `index.html`:
  `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self'; connect-src 'self'; worker-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'none'`.
  Consequences: **no inline `<script>`, no inline event handlers, no `style="…"` attributes in HTML strings** (use CSS
  classes or `el.style.prop = …` via CSSOM, which CSP allows), no `eval`/`new Function`. Never put untrusted or
  save-file-derived strings into `innerHTML` — use `textContent` or the DOM helper `h()` from `src/ui/kit/dom.js`.
  Save imports must be schema-validated, size-limited and never executed. Guard against prototype pollution
  (`__proto__`, `constructor`, `prototype` keys) when merging parsed JSON.
- Sim code (`src/sim/**`, `src/data/**`) is **pure JS with no DOM/browser APIs** so it runs under `node --test`.
- Browser target: latest Chrome/Edge/Firefox/Safari, WebGL2. Desktop first (≥1280×720), usable on tablets; on phones
  degrade gracefully (portrait hint). Respect `prefers-reduced-motion`. Keyboard accessible; visible focus; ARIA on dialogs.
- Languages: **zh-TW (default), en, ja**, switchable live at any time. No hard-coded user-facing strings in logic:
  everything goes through `t()`. Taiwan usage for zh-TW (e.g. 義大利、紐西蘭、沙烏地阿拉伯、網路、資訊、軟體).
- Code identifiers and comments in English. Keep modules focused (< ~600 lines each where reasonable).
- **Do not run git commands that modify state** (add/commit/checkout/stash/reset). The lead integrates and commits.
- Only touch files you own (see §5). If you need something from another area, code against the contract here and
  leave a note in your final report.
- Tests: `npm test` (= `node --test "tests/**/*.test.mjs"`; name test files `*.test.mjs`) must pass. Browser checks with the preinstalled Playwright (`require('playwright')`,
  `chromium.launch()`; WebGL works headless via SwiftShader; do NOT install playwright).
  Dev server: `node scripts/serve.mjs 8080` (pick your own port to avoid clashes: sim 8101, data 8102, render 8103,
  audio 8104, shell 8105). Stop any server you start.

## 3. Shared core (already written — do not change signatures)

- `src/core/bus.js` — `bus.on(type, fn) → off()`, `bus.once`, `bus.emit(type, payload)`.
- `src/i18n/index.js` — `t(key, params?)`, `setLang(code)`, `getLang()`, `onLangChange(fn)`, `LANGS`,
  `tl(obj)` (picks from `{zh,en,ja}` objects, e.g. country names), `fmtNum(n)`, `fmtCompact(n)`, `fmtPct(x)`,
  `fmtMoney(millionsUSD)`, `fmtDate(dayIndex, startISO)`.
  Locale files: `src/i18n/locales/<lang>/<domain>.js`, each `export default { 'domain.some.key': '…{param}…' }`
  (flat keys, prefixed by the domain). Domains: `ui`, `hud`, `sim`, `events`, `cine`, `meta`, `codex`.
  All three languages must have identical key sets (there is a test). Write natural, professional copy in each
  language — public-health register, not machine-translation tone.
- Geodata (generated, do not hand edit): `assets/geo/countries.json` (176 entries:
  `{id: ISO3-like ADM0_A3, en, zh, ja, pop, gdp (million USD), income 1(high OECD)…5(low), continent, subregion, lat, lon, polys}`),
  `assets/geo/cities.json` (`{name, c: countryId, lat, lon, pop, cap}`), `assets/geo/airports.json`
  (`{iata, name, lat, lon, scale, type}`).
- Textures in `assets/textures/`: `earth-blue-marble.jpg` (4096×2048 day), `earth-night.jpg` (4096×2048 city lights),
  `earth-topology.png` (bump), `earth-water.png` (ocean mask), `earth_normal_2048.jpg`, `earth_specular_2048.jpg`,
  `earth_clouds_1024.png`, `night-sky.png` (4096×2048 star map). Fonts in `assets/fonts/` (Rajdhani 500/700,
  Orbitron 700, JetBrains Mono 400; latin woff2) — CJK uses the system stack.

## 4. Game design summary

### 4.1 Loop
Time advances in **days** (pause / 1× / 2× / 4×; ~1.5 s per day at 1×). Space toggles pause. The sim pauses itself
for **decision events** and cutscenes. A campaign lasts until the outbreak is contained, becomes managed-endemic,
or the commander loses the mandate (confidence collapse) — typically 300–900 in-game days.

### 4.2 World model
~176 countries (real population, GDP, income group; health-system & governance profile from `src/data/world`),
connected by air travel (hub-weighted gravity model on real airports), land borders and regional mixing.
Each country runs a stochastic multi-strain **S-E-I-H-R-D-V** model (binomial/Poisson draws for small counts,
deterministic flow for large), with hospital/ICU capacity (overload raises fatality), health-worker attrition,
behaviour change, compliance fatigue, seasonality, and variants (transmissibility / immune escape / severity drift).

### 4.3 Scenarios (pathogens)
A library of scenario pathogens with real-world-grounded parameters and routes of transmission — e.g. novel
coronavirus (SARS-like), pandemic influenza (H5Nx reassortant), Ebola-like filovirus in a megacity, Nipah with
enhanced human-to-human spread, mpox clade I, cholera after a disaster, measles resurgence amid vaccine hesitancy,
pneumonic plague, MERS-like, dengue/arbovirus surge, and a randomized unknown **"Disease X"** whose parameters
must be *estimated by the player* through investigation. Each differs in which tools work (e.g. ring vaccination
for Ebola, WASH + OCV for cholera, vector control for dengue, antibiotics for plague).

### 4.4 Player toolkit (all are sim actions)
- **Surveillance & intelligence**: event-based surveillance, sentinel/syndromic, lab network & PCR capacity, genomic
  sequencing, wastewater, border screening. Higher levels → better ascertainment, shorter reporting delay, earlier
  variant detection, tighter confidence intervals on estimates (R, CFR, incubation).
- **Field operations**: deploy rapid-response / FETP teams to countries (limited, travel time, shown as 3D units):
  outbreak investigation, contact tracing, isolation support, ring vaccination, IPC training, safe burials…
- **NPIs** per country / region / global recommendation: masks, hand hygiene & WASH, school closure, gathering limits,
  remote work, travel advisories, entry screening/quarantine, border closure, stay-at-home orders. Each has route-specific
  efficacy, economic cost, political-capital cost, fatigue. Governments are autonomous AIs: the player **recommends,
  funds, pressures or (with emergency powers) coordinates**; adoption depends on credibility, local risk perception,
  governance and trust.
- **Medical countermeasures (R&D tree)**: diagnostics → rapid tests; therapeutics (repurposed → antivirals → mAbs);
  vaccines (platform choice mRNA / viral vector / inactivated / protein; phases I–III with stochastic outcomes;
  EUA; manufacturing scale-up; allocation policy: equity vs. donors vs. hotspots; cold chain).
- **Health-system support**: PPE, oxygen, surge beds, health-worker protection, stockpile logistics.
- **Risk communication & infodemic**: press briefings, rumor tracking, community engagement; misinformation spreads
  as its own contagion and erodes compliance/vaccine uptake.
- **Governance**: declare PHEIC, convene emergency committee, donor conferences, IHR notifications, sanctions vs.
  incentives for transparency.
- **HQ doctrine** chosen at start (fictional doctrines *inspired by* real agencies): Geneva (multilateral coordination),
  Atlanta (field epidemiology), Stockholm (epidemic intelligence), Tokyo (laboratory & R&D), Taipei (border quarantine
  & digital tracing). Each gives distinct bonuses and a starting kit.

### 4.5 Resources & meters
Funds (US$ M; donor income depends on confidence & perceived severity), Political Capital, Response Teams,
Lab capacity; global meters: Public Trust, Economy index, Commander Confidence (mandate), Infodemic level.

### 4.6 Events
Declarative decision events (dilemmas with 2–4 choices, effects DSL, conditions, weights, cooldowns, chains):
concealment by a government, mass gatherings (pilgrimage, games, festival travel), variant of concern, lab accident
rumors, vaccine safety signal, export bans, strikes, compound disasters, leaks, whistleblowers, breakthroughs…

### 4.7 Scoring, ending, retention
A **counterfactual shadow simulation** (same seed, no player interventions) runs alongside → live "lives saved"
estimate. Endings: Contained / Controlled-endemic / Mandate lost / Catastrophe. AAR shows truth vs. reported curves,
decision timeline, 7-1-7 performance, grade (S–F), medals, coach notes. Meta: career rank & XP, unlockable scenarios,
doctrines, perks; achievements; daily challenge seed; local leaderboard; multiple save slots + autosave + export/import.

## 5. Architecture & ownership

```
index.html, styles/**            shell agent
src/main.js                      shell agent (bootstrap, screen router)
src/core/**                      bus.js (lead) · storage/settings/etc (shell agent)
src/i18n/index.js                lead
src/i18n/locales/<lang>/<d>.js   owner of domain d (ui: shell · sim: sim · hud/events/cine/meta/codex: phase 2)
src/ui/kit/**, src/ui/screens/** shell agent
src/sim/**, tests/sim/**         sim agent      (+ docs/SIM_API.md)
src/data/world/**, tests/data/** data agent
src/render/**, dev/render-*.html render agent   (+ docs/RENDER_API.md)
src/audio/**, dev/audio-*.html   audio agent    (+ docs/AUDIO_API.md)
src/game/**, src/ui/hud/**       phase 2 (game controller + HUD)
src/data/events/**               phase 2 (content)
src/cine/**, src/meta/**         phase 2 (cinematics, tutorial, AAR, progression)
```

### 5.1 World data contract (`src/data/world/index.js`, data agent)
```js
export function buildWorld({ countries, cities, airports }) → World   // pure; inputs = parsed assets/geo/*.json
export async function loadWorld(baseUrl = './') → World               // browser: fetches the three JSON files
// World = {
//   countries: Country[],            // sorted by pop desc; index = stable numeric handle `ci`
//   byId: { [id]: ci },
//   cities: City[],                  // {name, ci, lat, lon, pop, cap}
//   airports: Airport[],             // {iata, ci, lat, lon, weight}
//   links: { air: [ci, cj, w][], land: [ci, cj, w][] },   // symmetric, w = relative daily traveller flow weight (0..1)
//   regions: { [regionId]: { name:{zh,en,ja}, members: ci[] } }  // ~12 operational regions (WHO-like)
// }
// Country = { id, name:{zh,en,ja}, pop, gdp, gdpPc, income(1..5), continent, subregion, region, lat, lon,
//   beds (hospital beds /1000), icu (/100k), docs (physicians /1000), medAge, urban (0..1), density (people/km², approx),
//   ghs (0..100 health-security preparedness), gov (0..1 governance effectiveness), transp (0..1 transparency / press freedom),
//   wash (0..1 safe water & sanitation), trust (0..1 baseline institutional trust), vaxInfra (0..1 routine immunisation strength),
//   airPax (annual air passengers, millions), tourism (0..1), climate ('tropical'|'arid'|'temperate'|'continental'|'polar'),
//   hemi ('N'|'S'|'T'), neighbors: id[] }
// `polys` are NOT included in World (the renderer loads geometry itself).
```
Values should be realistic approximations of public data (World Bank / WHO GHO / GHS Index / UN WPP), with sensible
income-group fallbacks so every country is complete.

### 5.2 Simulation contract (`src/sim/index.js`, sim agent)
```js
export function createGame(world, config) → state      // config: { seed, scenarioId, difficulty: 'cadet'|'officer'|'commander'|'legend', doctrine, startISO?, perks?: string[], extraEvents?: EventDef[] }
export function step(state, world) → void              // advance exactly one day; appends to state.outbox
export function applyAction(state, world, action) → { ok: boolean, reason?: i18nKey }
export function listActions(state, world, scope?) → ActionDescriptor[]   // what is possible now, costs, availability, reasons
export function getView(state, world) → View           // fog-of-war-filtered data for UI/renderer (never leaks truth)
export function getTruth(state, world) → Truth         // for AAR/debug only
export function drainOutbox(state) → SimEvent[]        // news, alerts, decisions, milestones (keys + params, never prose)
export function resolveDecision(state, world, decisionId, choiceId) → { ok }
export function summarize(state, world) → Summary      // end-of-run scoring, grade, timeline, counterfactual
export function serialize(state) → string   ·   export function deserialize(str) → state   // versioned, validated
export const SCENARIOS, DOCTRINES, DIFFICULTIES, ACTION_CATALOG, TECH_TREE   // static catalogs (ids + i18n keys + numbers)
```
`state` is plain JSON (arrays/objects/numbers/strings; no class instances, no typed arrays, no functions) and
deterministic given (world, config, action sequence). `Math.random` and `Date` are forbidden in the sim.
The sim emits **i18n keys + params**; prose lives in `locales/*/sim.js` (catalog names, news lines, advisor hints) and
`locales/*/events.js` (decision events). `step()` must stay < 4 ms on average with 176 countries (incl. shadow sim).
Full details are written by the sim agent into `docs/SIM_API.md` — phase-2 agents code against that file.

### 5.3 Renderer contract (`src/render/index.js`, render agent)
```js
export async function createRenderer(canvas, { quality: 'low'|'medium'|'high'|'ultra', assetsBase = './assets/', onProgress? }) → Renderer
// Renderer:
//  resize(w, h, dpr) · render(dtSeconds) · dispose() · setQuality(q)
//  setCountryValues(layer, values: {[countryId]: number 0..1})   // layers: 'infection','reported','deaths','immunity','policy','trust','alert'
//  setActiveLayer(layer) · setSelected(countryId|null) · setHighlighted(ids: string[])
//  setHotspots([{ id, lat, lon, intensity 0..1, kind: 'outbreak'|'cluster'|'variant'|'contained' }])
//  setFlights([{ id, from:[lat,lon], to:[lat,lon], load 0..1, infected 0..1 }])       // persistent air-route arcs with travelling particles
//  spawnPulse({ lat, lon, kind: 'alert'|'spillover'|'success'|'nuke-level-bad' , scale? })
//  spawnTransit({ id, kind: 'team'|'vaccine'|'supply'|'sample', from:[lat,lon], to:[lat,lon], seconds }) → Promise<void>
//  setMarkers([{ id, lat, lon, kind: 'hq'|'team'|'lab'|'origin', label? }])
//  setSunTime(dayFloat) · setAutoRotate(bool) · setInteractive(bool)
//  flyTo({ lat, lon, distance?, seconds?, ease? }) → Promise · playShots(shots: Shot[]) → Promise · stopShots()
//  setLetterbox handled by UI (CSS), not the renderer
//  on('pick' | 'hover' | 'ready' | 'contextlost', fn) → off      // pick/hover payload: { countryId|null, lat, lon }
//  getScreenPosition(lat, lon) → { x, y, visible }               // for DOM labels
```
Details in `docs/RENDER_API.md`.

### 5.4 Audio contract (`src/audio/index.js`, audio agent)
```js
export function createAudio() → Audio
// Audio:
//  async unlock()                                  // call from first user gesture
//  setVolumes({ master, music, sfx, voice })       // 0..1 each · setMuted(bool)
//  setMusicState({ mood: 'menu'|'briefing'|'calm'|'tension'|'crisis'|'hope'|'victory'|'defeat', intensity: 0..1 })   // adaptive, crossfaded, fully procedural (Web Audio)
//  sfx(name, opts?)                                // 'ui.hover','ui.click','ui.open','ui.close','ui.error','alert.minor','alert.major','alert.critical','decision.open','decision.choose','deploy','arrive','research.done','variant','pheic','milestone','tick','save','typewriter','whoosh','impact','heartbeat','geiger','radio'
//  setAmbience({ kind: 'ops-room'|'space'|'none', level })   // room tone, radio chatter beds, data blips
//  speak(text, { lang, role: 'narrator'|'ops'|'advisor'|'news', priority?, interrupt? }) → Promise   // Web Speech API voices, best available natural voice per language, queue, ducking of music
//  stopSpeech() · getVoices(lang) · setVoice(lang, voiceURI) · on('speechstart'|'speechend', fn)
//  suspend() / resume() (tab visibility)
```
Details in `docs/AUDIO_API.md`.

### 5.5 Shell contract (shell agent)
- `src/core/settings.js`: `settings.get(key)`, `settings.set(key, v)`, `settings.onChange(fn)`; persisted (`mystic.settings.v1`).
  Keys: `lang`, `quality`, `volMaster`, `volMusic`, `volSfx`, `volVoice`, `voiceEnabled`, `subtitles`, `reducedMotion`,
  `colorblind`, `uiScale`, `autosave`, `tutorialDone`.
- `src/core/storage.js`: save slots in `localStorage` (prefix `mystic.save.`): `listSaves()`, `writeSave(slotId, {meta, payload})`,
  `readSave(slotId)`, `deleteSave(slotId)`, `exportSave(slotId) → Blob`, `importSave(file) → slotId` (validated, ≤ 5 MB),
  quota-error handling; `autosave` slot + ≥ 6 manual slots; integrity checksum; schema version + migration hook.
- `src/ui/kit/dom.js`: `h(tag, props, ...children)`, `clear(el)`, `mount`, focus-trap, etc. `src/ui/kit/*`: Button, Modal,
  Tabs, Tooltip, Toast, Slider, Select, ProgressRing, Sparkline/LineChart (canvas), Typewriter — all i18n-aware.
- `src/main.js`: boot → loading screen (asset progress) → title screen over the live globe → New Operation (scenario,
  doctrine, difficulty, seed) / Continue / Load / Settings / Codex / Credits. Exposes
  `app = { bus, settings, storage, audio, renderer, world, ui, startGame(config|saveSlot) }`; `startGame` dynamically imports
  `src/game/index.js` (phase 2: `export async function startGame(app, { config?, save? }) → GameSession`), and shows a
  friendly placeholder if that module is missing.

## 6. Visual language
Cinematic operations-room aesthetic: near-black navy space (`#05080f`), glass panels with hairline borders, cool
cyan data glow (`#4fd8ff`), amber warning (`#ffb347`), biohazard red (`#ff4d5e`) for critical, green (`#4dffb5`) for
success. Display: Orbitron (titles, sparingly) / Rajdhani (HUD labels, numerals) / JetBrains Mono (data); CJK system
stack (`"PingFang TC","Noto Sans TC","Microsoft JhengHei","Hiragino Sans","Yu Gothic UI","Noto Sans JP",sans-serif`).
Motion is purposeful (150–350 ms UI, long eased camera moves). Numbers are tabular. Every screen must look like a
frame from a film: composition, depth, restraint. No emoji as icons — use inline SVG icon set.

## 7. Phase 2 contract (game layer)

Read first: `docs/SIM_API.md`, `docs/SHELL_API.md`, `docs/RENDER_API.md`, `docs/AUDIO_API.md`, `docs/CASEFILE_SCHEMA.md`.
Product-owner directives added after phase 1: **cinematic-epic quality with no time pressure**; **many endings, not all
happy** (sim has 15+; cinematics must honour every tone); a **Taiwan CECC national campaign** with rich local events and
**frontline field-investigator** episodes; **historical cases** (Taiwan + world classics) and a **mystery campaign**
with a hidden truth. Content drafts live in `src/data/{taiwan,history,mystery}/**` (owned by content agents).

Ownership
```
src/game/**, src/ui/hud/**, locales/*/hud.js          game controller + HUD agent
src/data/events/**, locales/*/events.js               global decision-event content agent
src/cine/**, src/meta/**, locales/*/{cine,meta}.js    cinematics, tutorial, AAR, progression agent
src/casefile/**, src/ui/casefile/**, locales/*/codex.js   Case File player agent (keys `codex.cf.*`)
```
Cross-module interfaces (import dynamically with try/catch and degrade gracefully if a module is missing):
```js
// src/game/index.js  (per SHELL_API)
export async function startGame(app, { config?, save? }) → GameSession   // { getSaveData(), pause(), resume(), destroy() }
// The session publishes on app.bus: 'game:start' {config}, 'game:day' {view}, 'game:sim' {ev} (every SimEvent),
//   'game:decision' {decision}, 'game:end' {summary}, 'game:speed' {speed}, 'game:select' {id}
// and exposes app.game = { state, world, view(), act(action), setSpeed(n), pause(reason), resume(reason), session }.

// src/cine/index.js
export function createCine(app) → { play(id, ctx?) → Promise<void>, skip(), isPlaying(), has(id) }
//   ids: 'intro' (first launch), 'briefing' {scenarioId, doctrine, config}, 'first-case', 'spread-intl', 'pheic',
//   'variant', 'vaccine-approved', 'milestone:<key>', 'ending:<endingId>' {summary}, 'credits'.
//   A cutscene letterboxes, takes camera control (renderer.playShots / setMood), drives audio mood, narrates via
//   app.say (subtitles always available), is skippable (Esc / click-hold), and restores state afterwards.

// src/meta/index.js
export function createMeta(app) → {
//   isUnlocked(kind, id) · onRunStart(config) · onSimEvent(ev, view) · onRunEnd(summary) → { xp, rank, unlocks[], achievements[] }
//   showAAR(summary, truth) → Promise<'title'|'retry'|'next'>     // full after-action review screen
//   tutorial: { shouldRun(config) , start(app.game) , stop() }    // contextual, skippable, never blocks experts
//   daily: { seedFor(dateISO), record(result), board() } }

// src/casefile/index.js
export function playCaseFile(app, caseFile, { vars?, embedded? }) → Promise<{ endingId, tone, score, maxScore, effects, vars, seconds }>
export function openArchive(app) → Promise<void>      // browsable library of case files (historical / frontline / mystery), progress in profile
```
The game controller calls `cine.play('briefing')` before day 0, forwards SimEvents to `meta.onSimEvent`, maps sim
milestones to cutscenes, and on end runs `cine.play('ending:<id>')` → `meta.onRunEnd` → `meta.showAAR`.
Voice must never speak player-typed text (commander name). Colour grading / music mood follow story state
(threat level, tone) — see RENDER_API `setMood` and AUDIO_API mood guidance (use hysteresis for crisis).
