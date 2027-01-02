# MYSTIC simulation engine — developer reference

`src/sim/**` is a pure, deterministic, DOM-free ES-module library. Everything the UI, renderer, audio and content
layers need is exported from **`src/sim/index.js`**. The engine never produces prose: it emits **i18n keys + params**
(domain `sim.*`, strings in `src/i18n/locales/{zh-TW,en,ja}/sim.js`).

```js
import * as sim from './sim/index.js';

const state = sim.createGame(world, { seed: 'alpha-7', scenarioId: 'sarsx', difficulty: 'officer', doctrine: 'taipei' });
// game loop (one call = one simulated day)
if (sim.step(state, world)) {
  for (const ev of sim.drainOutbox(state)) ui.handle(ev);      // news, alerts, decisions…
  const view = sim.getView(state, world);                      // fog-of-war filtered; cached until the state changes
}
sim.applyAction(state, world, { type: 'team.deploy', team: 1, country: 'VNM', task: 'investigate' });
localStorage.setItem('save', sim.serialize(state));
```

Contents: [1 Rules](#1-rules) · [2 Functions](#2-functions) · [3 Config, modes, authority](#3-config-modes-and-authority) ·
[4 View](#4-view) · [5 SimEvents](#5-simevents-outbox) · [6 Actions](#6-actions) · [7 Catalogs](#7-catalogs) ·
[8 Decision events DSL](#8-decision-events-dsl) · [9 Story flags](#9-story-flags) · [10 Endings & Summary](#10-endings-and-summary) ·
[11 Save format](#11-save-format) · [12 Model notes](#12-model-notes) · [13 Testing & bots](#13-testing-and-bots)

---

## 1 Rules

* `state` is **plain JSON** (objects, arrays, numbers, strings, booleans, null). No classes, typed arrays or functions.
  `JSON.parse(JSON.stringify(state))` is a faithful copy. Treat it as opaque: read through `getView` / `summarize`,
  write through `applyAction` / `resolveDecision`.
* **Deterministic**: same `world`, `config` and action sequence ⇒ byte-identical state. The PRNG (sfc32) lives in the
  state (`state.rng`, `state.main.rng`, `state.shadow.rng`). No `Math.random`, no `Date`, no I/O.
* The `world` object (DESIGN §5.1) is **never** stored in the state or mutated. Pass the same world to every call.
  Derived per-world tables are cached in a `WeakMap`.
* Nodes are generic. The engine sizes everything from `world.countries.length`; a node may be a sovereign state or a
  subnational unit (`parent: 'TWN'`). Nothing assumes 176 nodes.
* i18n params: a param value starting with `@` is itself an i18n key (`{ posture: '@sim.posture.strict' }`); country
  params are the world's `{zh,en,ja}` name objects. `t(key, params)` from `src/i18n/index.js` resolves both.
* Money is US$ millions. Days are integers; `state.day` 0 is the day the player takes command. `startISO` (default
  `2027-01-01`) maps day 0 to a calendar date for seasonality and display.

## 2 Functions

| Function | Returns | Notes |
|---|---|---|
| `createGame(world, config)` | `state` | Throws `Error('sim.error.bad_config')` / `Error('sim.error.bad_world')`. Runs a silent pre-history (the outbreak is already seeded and undetected on day 0). |
| `step(state, world)` | `boolean` | Advances exactly one day. Returns `false` and does **nothing** while `state.pendingDecisions.length > 0` or after the game ended. (Contract said `void`; the boolean is additive.) |
| `applyAction(state, world, action)` | `{ ok, reason?, cooldown?, result? }` | Never throws, whatever the input. `reason` is a `sim.reason.*` key. See §6. |
| `listActions(state, world, scope?)` | `ActionDescriptor[]` | Availability, cost and reasons for every action valid in the current mode. `scope`: `{kind:'country', id}`, `{kind:'region', id}`, `{kind:'global'}` (default). |
| `previewAction(state, world, action)` | `{ ok, reason?, cost, cooldown? }` | Side-effect-free check of one fully specified action. |
| `getView(state, world)` | `View` | Fog-of-war filtered. Cached per state revision — cheap to call every frame. Never contains ground truth. |
| `getTruth(state, world)` | `Truth` | Ground truth for the after-action review and debugging only. |
| `drainOutbox(state)` | `SimEvent[]` | Returns and clears queued events (max 400 are retained if never drained). |
| `resolveDecision(state, world, decisionId, choiceId)` | `{ ok, reason? }` | Resolves a pending decision; time can advance again once none are pending. |
| `summarize(state, world)` | `Summary` | Scoring, ending, medals, timeline. Valid mid-game too (ending is then provisional). |
| `resign(state, world)` | `{ ok }` | Ends the run immediately as a lost mandate. |
| `serialize(state)` | `string` | Versioned JSON envelope. |
| `deserialize(str)` | `state` | Strictly validated; throws an `Error` whose message starts with `sim.save.invalid` (and `.code === 'sim.save.invalid'`). |
| `validateEventDef(def)` | `{ ok, errors[] }` | Structural validation of a decision-event definition (§8). |
| `evalCondition(state, world, cond, ci?)` | `boolean` | Evaluates a DSL condition; total (never throws). |
| `authority(state, world, ci)` | `'recommend' \| 'direct' \| 'foreign'` | The player's authority over node `ci` (§3). |
| `classifyEnding(state, world, trigger)` | ending id | Exposed for tests / tools. |
| `corePopulation(core, ci)` | `number` | Sum of all compartments of node `ci` in `state.main` or `state.shadow` (conservation checks). |

Exported catalogs: `SCENARIOS, DOCTRINES, DIFFICULTIES, PERKS, ACTION_CATALOG, TECH_TREE, NPIS, POSTURES,
SURV_PROGRAMS, TEAM_TASKS, VAX_POLICIES, ENDINGS, CODAS, MEDAL_IDS, OBJECTIVE_IDS, CORE_EVENTS, EVENT_GLOBAL_VARS,
EVENT_TARGET_VARS, EVENT_WRITE_GLOBAL, EVENT_WRITE_TARGET, EVENT_EFFECT_OPS, SAVE_VERSION` (§7).

## 3 Config, modes and authority

```js
config = {
  seed: 'any string or number',            // default '0' (first 64 characters are used)
  scenarioId: 'sarsx',                     // key of SCENARIOS
  difficulty: 'officer',                   // 'cadet' | 'officer' | 'commander' | 'legend'   (default officer)
  doctrine: 'geneva',                      // key of DOCTRINES                                (default geneva)
  startISO: '2027-01-01',                  // optional
  perks: ['seq_grant'],                    // optional, keys of PERKS (unknown ids are ignored)
  extraEvents: [EventDef, …],              // optional content events (§8); invalid/duplicate ones are skipped
  mode: 'global',                          // 'global' (default) | 'national'
  home: 'TWN',                             // national mode: id of the player's jurisdiction (node id or parent id)
}
```

* **`mode: 'global'`** — the player runs an international agency. `authority()` is `'recommend'` everywhere:
  governments decide whether to follow advice (see `adoptionProb` in §12).
* **`mode: 'national'`** — groundwork for a national command-centre campaign. Nodes whose `id === home` or
  `parent === home` return `'direct'`; all others `'foreign'`. Effects today: recommendations to `direct` nodes are
  adopted as orders (97%) and are not abandoned through fatigue; in-country support actions (`team.deploy`, `hs.*`,
  `npi.fund`, `vax.campaign`, `comms.community`, `surv.support`) are refused for `foreign` nodes with
  `sim.reason.no_authority`; advice to `foreign` governments is rarely followed; global-governance actions
  (`gov.committee`, `gov.pheic`, `gov.endpheic`, `npi.coordinate`) are not listed and return `sim.reason.wrong_mode`.
  Action descriptors, event definitions and endings all carry a `modes` array, so a national campaign can add or hide
  content without engine changes. `view.mode` and `view.countries[i].authority` expose this to the UI.
  A dedicated national campaign (own events, objectives, economy) is **not** built yet.
* `state.xevSkipped` lists ids of `extraEvents` that failed validation (or duplicated an id) — check it in content tests.

## 4 View

`getView` returns only what the player's surveillance can see: reported counts (ascertainment, reporting delay and
concealment applied), estimates with intervals that narrow as knowledge and surveillance improve, and per-country
intel levels. Numbers below are illustrative types.

```js
View = {
  day, startISO, mode,                       // 'global' | 'national'
  phase,                                     // 'silent' | 'signals' | 'investigation' | 'response' | 'pandemic' | 'ended'   (labels: sim.phase.*)
  ended: null | { trigger, day, endingId, tone, outcome },
  blocked,                                   // true while a decision is pending (step() is a no-op)
  scenario: { id, nameKey, difficulty, doctrine },   // nameKey stays generic for Disease X until identified
  resources: { funds, income /* per day */, pc /* political capital 0..100 */, teamsTotal, teamsIdle, researchSlots, researchActive },
  meters: { trust, economy, confidence, infodemic, credibility, solidarity },     // all 0..1; confidence 0 = mandate lost
  pathogen: {
    identified, novel /* null until identified */, nameKey, syndromeKey, sequenced,
    knowledge: { r0, incubation, cfr, routes },                 // 0..1 how well each is known
    r0, incubation, serial, ifr: { est, lo, hi, conf } | null,  // null until there is any evidence
    routes: { resp, air, contact, fecal, vector, fluid } | null, routesConfirmed, asymptomatic: number | null,
    countermeasures: { diagnostics, vaccineLicensed, therapeutic },
  },
  global: {
    detected, repCases, repDeaths, newCases, newDeaths, newCases7, newDeaths7, countriesAffected,
    rt, cfr, doubling: { est, lo, hi } | null,                  // doubling in days; null when not estimable / not growing
    stringency,                                                 // population-weighted 0..1
    hospitalsOverloaded,                                        // number of nodes over capacity (reported)
    vaccine: { ready, efficacy, coverage, dosesPerDay, stock, policy, coldChain, escape },
    therapeutic: { ready, mortalityReduction },
    livesSaved: { est, lo, hi } | null,                         // vs the counterfactual shadow simulation, as an estimate
    pheic: { committeeDay, declaredDay, endedDay, active },     // -1 = not yet
    travelAdvisory,                                             // 0..2
  },
  surveillance: { [programId | 'rumor']: { level /* 0..3 */, building: null | dayWhenNextLevelIsReady } },
  countries: [{                               // index-aligned with world.countries
    id, ci, intel /* 0..3 */, authority, status,   // 'none'|'rumour'|'cases'|'outbreak'|'epidemic'|'declining'|'cleared'  (sim.status.*)
    repCases, repDeaths, newCases7, newDeaths7, incidence /* weekly per 100k, reported */, trend /* -1|0|1 */,
    rt: { est, lo, hi } | null, hospLoad /* occupancy; null when intel < 2 */,
    npi: { hygiene, masks, wash, vector, schools, gatherings, work, stayhome, screening, border },   // levels 0..3
    stringency, posture /* recommended floor in force, 0 = none */, subsidised,
    trust, compliance, fatigue, econ, infodemic, alert, vaxCoverage, relation /* -0.6..0.6 */, teams,
    attackRate /* null without serosurveys */,
    layers: { infection, reported, deaths, immunity, policy, trust, alert },   // 0..1, ready for map shading
  }],
  signals: [{ id, day, country, ci, kind /* rumor|cluster|media|ww|lab */, key, strength, status /* new|verifying|confirmed|dismissed|expired */, expires, eta }],
  teams: [{ id, status /* idle|transit|active|returning */, country, ci, task, eta, from, effectiveness, lat, lon }],
  hq: { country, lat, lon },
  grants: [{ kind, country, until }],                            // active country support packages
  tech: { [techId]: { id, branch, nameKey, descKey, status /* locked|available|active|stalled|done|failed */, reason,
                      progress /* 0..1 */, daysLeft, stage, stageIndex, stages /* vaccine candidates */, boosted,
                      cost /* to start or continue */, totalCost, days, requires, timesDone } },
  strains: [{ id, parent, detectedDay, country, transmissibility, immuneEscape, severity }],   // detected variants only; coarse levels
  objectives: [{ id, tpl, titleKey, descKey, country, daysLeft, deadline, params, reward: { funds?, pc?, conf?, cred? } }],
  objectivesDone, objectivesFailed,
  pendingDecisions: [{ id, eventId, day, ci, country, titleKey, bodyKey, params, speaker, category, urgent,
                       choices: [{ id, labelKey, hintKey, cost: { funds, pc }, available, reason }] }],
  sevenOneSeven: { detected, notified, responded /* day numbers or null */, checklist: { team, lab, comms, coord }, notifyDays, respondDays },
  flights: [{ id, fromId, toId, from: [lat, lon], to: [lat, lon], load, infected }],   // up to 24 busiest routes worth drawing
  hotspots: [{ id, lat, lon, intensity, kind }],                 // up to 40
  history: { days[], width[], repCases[], repDeaths[], stringency[], trust[], economy[], confidence[], infodemic[], vaccinated[] },
  countryHistory: { stepDays, series: number[][] },              // reported new cases per node per `stepDays`
  flags: { [name]: number },                                     // story flags (§9)
  limits: { maxDays },
}
```

History is size-bounded: when it exceeds ~480 points adjacent buckets are merged, so `width[i]` is the number of days
bucket `i` covers (counts are sums, levels are averages). Always plot against `days[]`.

`Truth` (`getTruth`): `{ day, scenario /* resolved parameters */, origin, emergeDay, totals, shadowTotals, rt,
savedFrac, livesSaved, strains[], countries: [{ id, S, E, I, H, R, V, D, cumInfections, ascertainment, concealing,
hospLoad, atRisk, shadowDeaths, shadowInfections }], history /* true + reported + shadow series */, signals[] }`.

## 5 SimEvents (outbox)

Every event: `{ type, key, params?, sev, day, seq, … }`. `sev`: `'flavor' | 'info' | 'good' | 'warn' | 'bad' | 'critical'`.
Optional `ci` is the node index concerned, `cine` suggests a cinematic (`'start' | 'detection' | 'identified' | 'variant' |
'pheic' | 'ending'`), `pulse` a map pulse (`'alert' | 'success'`).

| `type` | Extra fields | When |
|---|---|---|
| `news` | `ci?`, `pulse?`, `bodyKey?`, `event?` | Country/global milestones, action results, automatic events, `sim.ticker.*` flavour lines (`sev: 'flavor'`). |
| `alert` | `ci`, `signal?`, `cine?` | A verified signal; outbreak detection (`sim.news.outbreak_detected`). |
| `signal` | `ci`, `signal`, `strength` | A new unverified signal (`sim.signal.<kind>`, param `country`). |
| `milestone` | `cine?`, `tech?` | Operation start, identification, programme built, PHEIC, vaccine approved, 7-1-7 completion… |
| `team` | `ci`, `team`, `from?`, `eta?` | Team dispatched / arrived. |
| `tech` | `tech`, `ok` | Project finished, stage passed, trial failed. |
| `variant` | `ci`, `strain`, `cine` | A new variant was detected by sequencing (also queues the `voc` decision). |
| `advisor` | `who` (`epi \| logistics \| comms \| diplomat`) | Contextual hint, `sim.adv.*`. |
| `objective` | `status` (`new \| done \| failed`), `objective`, `tpl`, `titleKey`, `reward?` | Rolling objectives; `params.title` is `@titleKey`. |
| `decision` | `decision` (id), `event`, `ci?` | A decision is now pending; details are in `view.pendingDecisions`. |
| `decisionResult` | `event`, `choice` | The player resolved a decision (`key` = chosen label). |
| `end` | `endingId`, `tone`, `outcome`, `trigger`, `cine: 'ending'` | The run is over (`key` = ending title); call `summarize`. |

## 6 Actions

`applyAction(state, world, { type, ...params })`. Country parameters are node **ids** (`'VNM'`), scopes are
`{ kind: 'country' | 'region' | 'global', id? }`. On success funds / political capital (PC) are deducted and cooldowns start.

| `type` | Params | Effect |
|---|---|---|
| `surv.upgrade` | `program` | Build the next level (max 3) of a global surveillance programme; takes weeks. |
| `surv.support` | `country` | 180 days of better ascertainment in one country. |
| `intel.verify` | `signal` | Verify an unverified signal (2–3 days; instant where an investigation team is active). |
| `team.deploy` | `team`, `country`, `task` | Send (or retask) a field team. Travel 1–4 days by distance; effect ramps up over ~30 days on site and is weaker where trust is low. Tasks: `investigate, trace, ipc, burial, vector, ring, comms`. |
| `team.recall` / `team.hire` | `team` / – | Return to HQ / recruit another team (up to 10; each hire costs more). |
| `npi.posture` | `scope`, `posture` | Recommend a stringency floor (`none, vigilance, targeted, strict, lockdown`). Each government adopts or declines. Asking for much more than a country's own alarm justifies is usually refused and, if repeated, costs credibility. |
| `npi.recommend` | `scope`, `npi`, `level` (0–3) | Guidance on one measure for 60 days. |
| `npi.coordinate` | `scope` (region/country), `posture` | Requires an active PHEIC. High adoption, high PC cost; raises `stats.coercion`, lowers local trust. Global mode only. |
| `npi.fund` | `country` | Social protection for 90 days: governments adopt advice more readily; improves the relationship. Cost scales with GDP. |
| `travel.advisory` | `level` (0–2) | Global travel advice: less exportation, economic and solidarity cost. |
| `hs.ppe` / `hs.oxygen` / `hs.surge` / `hs.treat` | `country` | 120-day health-system packages (nosocomial spread ↓ / fatality ↓ / beds ↑ / therapeutics access). |
| `rd.start` / `rd.boost` / `rd.cancel` | `tech` | Research projects (§7 tech tree). Vaccine candidates advance stage by stage and can fail. |
| `vax.policy` | `policy` | `equity, hotspot, donor, frontline`. Drives distribution, donor income and the ending. |
| `vax.campaign` | `country` | 90 days of higher uptake. |
| `comms.briefing` | – | Press briefing: trust, confidence, counts for 7-1-7. |
| `comms.rumor` | – | Build infodemic management (levels 1–3). |
| `comms.community` | `country` | 120 days of community engagement. |
| `comms.transparency` | – | One-off open-data commitment: credibility ↑, sets flag `openData`. |
| `gov.committee` → `gov.pheic` → `gov.endpheic` | – | Emergency Committee, PHEIC declaration, termination. Declaring with too few affected countries sets `pheicPremature`. |
| `gov.donor` | – | Donor conference; pledges scale with solidarity, credibility and severity. |
| `gov.ihr` / `gov.pressure` / `gov.incentive` | `country` | Verification request / public pressure / incentive package against concealment. |

```js
ActionDescriptor = {
  id, cat, nameKey, descKey, params: [{ name, type }], cooldownDays,
  available, reason?,                 // reason: 'sim.reason.*' when unavailable
  cost: { funds, pc }, cooldown?,     // cooldown: days remaining
  needsTarget?,                       // true when a country must be chosen first (call listActions with a country scope)
  options?: [{ value, labelKey, params?, available, reason?, cost, cooldown? }],   // first enumerable parameter, expanded
}
```
`cat` ∈ `surveillance | field | npi | health | research | vaccine | comms | governance` (labels `sim.cat.*`).
Typical flow: `listActions(state, world, { kind: 'country', id })` to draw a country panel, then
`previewAction` while the player tweaks parameters, then `applyAction`.

## 7 Catalogs

All catalogs are frozen plain data with `nameKey` / `descKey`.

* **`SCENARIOS`** — `sarsx, fluh5, ebola, nipah, mpox, cholera, measles, plague, mers, dengue, yfever, diseasex`. Fields:
  `difficulty` (1–5 stars), `novel`, `tags`, epidemiology (`r0, r0Range, latent, incub, infectious, serial, presym,
  asymp, hosp, hospDays, ifr, ifrPoor, ageSkew, disp, season, waning, routes, noso, spill, susc, mut`), `counter`
  (existing diagnostics / vaccine / therapeutics), `origins`, `catDeaths`, `deathRef`, `sources[]` (citations for the
  codex), and keys `nameKey, descKey, agentKey, originKey, syndromeKey, strategyKey`. `diseasex` has
  `randomized: true`: route, R0, severity and origin are rolled from the seed among four archetypes (respiratory,
  haemorrhagic, enteric, arboviral) and are only discoverable in play.
* **`DOCTRINES`** — `geneva` (persuasion, PC, donors), `atlanta` (+2 teams, stronger teams), `stockholm`
  (intelligence, narrower intervals), `tokyo` (R&D speed, +1 slot, trial odds), `taipei` (border + tracing efficacy,
  starts with digital tracing). Each has `hq` (node id), `hqCity`, `mods`, `kit`, `bonusKey`.
* **`DIFFICULTIES`** — `cadet, officer, commander, legend` with `funds, income, pc, teams, r0, confLoss, coop, mut,
  eventHarsh, catMult, scoreMult, maxDays`.
* **`PERKS`** — optional career perks: `war_chest, veteran_teams, seq_grant, trusted_voice, fast_track, cold_chain,
  hotline, stockpile, diplomat, rumor_radar`.
* **`NPIS`** — ten measures with per-route efficacy `eff[6]` (order `resp, air, contact, fecal, vector, fluid`), `econ`,
  `fat`, `imp`. **`POSTURES`**, **`SURV_PROGRAMS`** (`ebs, sentinel, labnet, genomics, wastewater, border`),
  **`TEAM_TASKS`**, **`VAX_POLICIES`**.
* **`TECH_TREE`** — 26 projects: `{ id, branch, cost, days, requires[], needs{}, risk?, effects{}, stages?, repeatable? }`.
  Vaccine candidates (`vx.mrna, vx.vector, vx.inact, vx.protein`) have `stages: [{ id: pre|p1|p2|p3|reg, days, cost, p }]`.
* **`ENDINGS`**, **`CODAS`**, **`MEDAL_IDS`** (§10), **`OBJECTIVE_IDS`**, **`CORE_EVENTS`** (§8).

UI label keys that are not attached to a catalog entry: `sim.level.0..3`, `sim.advisory.0..2`, `sim.team.label`,
`sim.route.*`, `sim.stage.*`, `sim.tone.*`, `sim.outcome.*`, `sim.advisor.*`, `sim.cat.*`, `sim.branch.*`,
`sim.score.*`, `sim.authority.*`, `sim.phase.*`, `sim.status.*`, `sim.teamst.*`, `sim.techst.*`, `sim.intel.0..3`,
`sim.medal.<id>.name|desc`.

## 8 Decision events DSL

Decision events are **declarative JSON** — conditions and effects are data, never functions. The 20 built-in events
live in `src/sim/events-core.js` (they are also the authoring examples). Content events are passed as
`config.extraEvents`; each is checked with `validateEventDef` and copied into the save (`state.xev`), so a save keeps
working even if content changes later.

Scheduling: after detection-independent warm-up, roughly every 11–22 days the engine collects all eligible events,
picks one by `weight`, picks its target, applies `effects`, and — if it has `choices` — opens a decision.
**While a decision is pending `step()` does nothing.** `followUp` / `trigger` events are queued and fire on their day
even with `weight: 0`.

```js
EventDef = {
  id: 'my_event',                   // unique; [a-zA-Z0-9_.-]{2,64}
  titleKey, bodyKey,                // i18n keys (content events: 'events.*'); params: { country } when targeted
  weight: 3,                        // relative pick weight (default 1). 0 = never picked at random (follow-ups only)
  cooldown: 120,                    // days before it may fire again (default 90)
  once: true,                       // at most once per game
  minDay, maxDay,                   // optional day window
  modes: ['global', 'national'],    // optional mode filter (default: both)
  category, speaker,                // free-form UI hints: speaker 'epi' | 'logistics' | 'comms' | 'diplomat'
  urgent: true, major: true,        // major decisions are listed in Summary.keyDecisions
  when: Condition,                  // global eligibility (no t.* variables)
  target: { kind: 'country', where: Condition, pick: 'random' | 'max' | 'min', by: 't.var' },   // optional
  effects: Effect[],                // applied when the event fires
  choices: [{                       // 0 choices = automatic event (emitted as news); max 4
    id, labelKey, hintKey?, resultKey?,
    requires: Condition,            // optional; may use t.* when the event has a target
    cost: { funds?, pc? },          // optional
    effects: Effect[],
    followUp: { id: 'other_event', delay: 30 },
  }],                               // at least one choice must have neither `requires` nor `cost`
}
```

**Conditions**

| Form | Meaning |
|---|---|
| `{ all: [c…] }` / `{ any: [c…] }` / `{ not: c }` | Boolean composition (nesting ≤ 6). |
| `{ v: 'name', op: '==' \| '!=' \| '>' \| '>=' \| '<' \| '<=', x: number \| string \| boolean }` | Compare a variable. |
| `{ flag: 'name' }` or `{ flag: 'name', op, x }` | Story flag is truthy / compares its numeric value. |
| `{ tech: 'vx.mrna', st?: 'done' \| 'active' \| 'stalled' \| 'failed' }` | Tech status (default `done`). |
| `{ tag: 'vector' }` | Scenario has the tag (`respiratory, viral, bacterial, vector, enteric, hemorrhagic, zoonotic, novel, vaccine-preventable, …`). |
| `{ event: 'id', fired?: false }` | That event has (not) fired this game. |
| `{ choice: 'eventId', is: 'choiceId' }` | The player's last choice in that event. |
| `{ chance: 0.3 }` | Random gate (seeded). |

Global variables (`EVENT_GLOBAL_VARS`): `day, daysSinceDetection (-1 before), detected, identified, pheic, funds, pc,
teams, teamsIdle, trust, economy, confidence, credibility, solidarity, infodemic, repCases, repDeaths, cases7, deaths7,
countriesAffected, rt, variants, vaxReady, vaxCoverage, overloaded, stringency, difficulty (0–3), doctrine, scenario,
mode, vaxPolicy, sc.r0, sc.ifr, sc.novel, surv.<ebs|sentinel|labnet|genomics|wastewater|border|rumor>, coercion,
objectivesDone, objectivesFailed`. Booleans are 0/1.

Target variables (`EVENT_TARGET_VARS`, only where a target exists): `t.id, t.pop, t.income (1 high … 5 low), t.gov,
t.transp, t.trust, t.compliance, t.fatigue, t.econ, t.concealing, t.repCases, t.cases7, t.deaths7, t.incidence,
t.stringency, t.alert, t.infodemic, t.hospLoad, t.vaxCov, t.hasTeam, t.isOrigin, t.tourism, t.airPax, t.wash, t.region,
t.climate, t.rel, t.hcw, t.own (1 where the player has direct authority), t.npi.<npiId> (0–3)`.

**Effects** (`EVENT_EFFECT_OPS`). `scope` ∈ `target` (default) `| neighbors | region | all`.

| Effect | Meaning |
|---|---|
| `{ op: 'add' \| 'set' \| 'mul', v, x, scope? }` | Writable globals: `funds, pc, confidence, credibility, solidarity, trust, infodemic, fatigue` (the last three apply to every node). Writable target vars: `t.trust, t.fatigue, t.econ, t.infodemic, t.alert, t.rel, t.hcw`. Adverse `add`s are scaled by the difficulty's `eventHarsh`. |
| `{ op: 'flag', name, x?: 1, add?: true }` | Set (or increment) a story flag. |
| `{ op: 'news', key, sev? }` | Emit a news line (param `country` when targeted). |
| `{ op: 'npi', npi, level, days, scope? }` | Pin a measure at a level for some days. |
| `{ op: 'posture', floor, days, scope? }` | Force a stringency floor 0..1 (0 = make governments ease). |
| `{ op: 'seed', x, scope? }` | Add `x` new infections (superspreading, disaster shelters…). |
| `{ op: 'tech', id, do: 'grant' \| 'progress' \| 'setback', x? }` | Complete a tech, or move an active one by `x` progress days. |
| `{ op: 'team', x }` | Gain (`x > 0`) or lose teams. |
| `{ op: 'grant', k: 'asc' \| 'ppe' \| 'oxy' \| 'surge' \| 'tx' \| 'uptake' \| 'comms', days, scope? }` | Free support package. |
| `{ op: 'income', mode: 'boost' \| 'cut', days }` | Temporary income change. |
| `{ op: 'vax', stock?, stockMul?, rateMul? }` | Vaccine supply shocks. |
| `{ op: 'surv', id, x }` | Change a surveillance programme level by `x`. |
| `{ op: 'chance', p, then: Effect[], else?: Effect[] }` | Seeded random branch (nesting ≤ 3). |
| `{ op: 'trigger', id, delay? }` | Queue another event (keeps the target). |
| `{ op: 'reveal' }` / `{ op: 'conceal', days? }` | End / start concealment in the target country. |

```js
// Example content event
{ id: 'port_quarantine', titleKey: 'events.port.title', bodyKey: 'events.port.body', weight: 2, cooldown: 150, major: true,
  when: { all: [{ v: 'detected', op: '==', x: 1 }, { not: { flag: 'fortress' } }] },
  target: { kind: 'country', where: { all: [{ v: 't.cases7', op: '>', x: 20 }, { v: 't.npi.border', op: '<', x: 2 }] }, pick: 'max', by: 't.airPax' },
  choices: [
    { id: 'screen', labelKey: 'events.port.screen', cost: { funds: 15 }, effects: [{ op: 'npi', npi: 'screening', level: 2, days: 60 }] },
    { id: 'close', labelKey: 'events.port.close', effects: [{ op: 'npi', npi: 'border', level: 3, days: 45 }, { op: 'add', v: 'solidarity', x: -0.04 }, { op: 'flag', name: 'closed_port' }] },
    { id: 'open', labelKey: 'events.port.open', effects: [{ op: 'seed', x: 200, scope: 'neighbors' }], followUp: { id: 'port_inquiry', delay: 40 } },
  ] }
```

## 9 Story flags

`state.flags` is a persistent `{ name: number }` bag written by decisions, actions and events and readable by every
condition (`{ flag }`), by endings and through `view.flags` / `summary.flags`. Flags the engine itself sets or reads:

| Flag | Set by | Read by |
|---|---|---|
| `openData` | `comms.transparency` | medal `truth_teller` |
| `policy_<id>` | `vax.policy` | – (content may read) |
| `pheicPremature` / `pheicTimely` / `pheicLate` | `gov.pheic` | – |
| `coerced` | `npi.coordinate`, event `protest:enforce` | – (`stats.coercion` drives the `iron_fist` ending) |
| `authoritarian` | events `protest:enforce` (+1), `surveillance_tech:endorse` (+2) | ending `iron_fist` |
| `prep_cut` / `prep_defended` | event `prep_budget` | coda `second_pathogen` |
| `suppressed_safety`, `redacted_report` | events `vax_safety`, `lab_leak_findings` | medal `truth_teller` |
| `ownVaccine` | first own vaccine approved | medal `hundred_days` |
| `incomeBoost` / `incomeCut` | effect `income` (value = last day) | income |
| others (`fortress, trade_war, looked_away, named_shamed, blame_shift, dose_pledge, empty_promise, apartheid_warned, cut_corners, voc_seen, origin_probe, …`) | built-in events | free for content events and future endings |

Content events should namespace their own flags (e.g. `tw_…`). Names `__proto__`, `constructor`, `prototype` are rejected.

## 10 Endings and Summary

The run ends when one **trigger** fires (`state.ended = { trigger, day, endingId, tone, outcome }`, plus an `end` event):

| Trigger | Condition |
|---|---|
| `catastrophe` | Deaths ≥ `scenario.catDeaths × difficulty.catMult`. |
| `mandate` | Member-state confidence reaches 0 (or `resign`). |
| `extinct` | After detection: no active infections anywhere for 10 days. |
| `collapse` | ≥ 35% of the world's population in overwhelmed health systems for ~50 days. |
| `ruin` | Global economic activity < 62% for 60 days. |
| `fractured` | International solidarity ≤ 4% for 30 days. |
| `endemic` | ≥ 300 days after detection, 45 calm days: low deaths, no overload, low stringency, immunity or a vaccine in place. |
| `timeout` | `difficulty.maxDays` reached. |

The **ending** is then classified from the whole trajectory (`classifyEnding`): lives saved vs the shadow world,
allocation policy and vaccine coverage by income group, coercion and authoritarian choices, lowest economy/trust
reached relative to the counterfactual, spread, variants and waves, solidarity, and how active the player was.

| Ending | Tone | Outcome | In short |
|---|---|---|---|
| `forgotten` | triumphant | contained | Stopped at source within ~150 days, ≤ 2 countries. |
| `eradicated` | triumphant | contained | Spread to ≥ 10 countries and every chain was still broken. |
| `hard_won` | bittersweet | contained | Contained at real cost. |
| `pyrrhic` | pyrrhic | contained | Contained, but the economy or trust was wrecked beyond what the outbreak itself did. |
| `iron_fist` | pyrrhic | contained | Ended through coercion (`stats.coercion ≥ 0.25` or repeated authoritarian choices). |
| `coexistence` | bittersweet | endemic | Managed endemicity. |
| `vaccine_apartheid` | grim | endemic | Funders-first allocation left low-income countries unvaccinated. |
| `fractured` | grim | endemic | International cooperation collapsed. |
| `treadmill` | grim | endemic | Timeout with repeated variants / waves. |
| `stalemate` | grim | endemic | Timeout with deaths still high. |
| `vindicated` | bittersweet | mandate_lost | Dismissed although the response demonstrably saved lives. |
| `dismissed` | grim | mandate_lost | Lost the mandate (also: the outbreak ended by itself while headquarters did almost nothing). |
| `economic_ruin` | pyrrhic | catastrophe | The cure outlasted the disease. |
| `system_collapse` | catastrophic | catastrophe | Health systems failed. |
| `catastrophe` | catastrophic | catastrophe | The death toll crossed the scenario's catastrophic threshold. |

Each `ENDINGS[id]` = `{ id, tone, outcome, titleKey, epilogueKey, hintKey, roads: endingId[], modes }`.
**Codas** (one optional closing paragraph, `summary.coda.key`): `second_pathogen` (won, but preparedness was cut or
neglected), `legacy` (won with strong surveillance and trust), `reckoning` (grim / catastrophic losses).

```js
Summary = {
  ended, won,                           // won: contained/endemic outcome whose tone is not grim/catastrophic
  endingId, tone, outcome, trigger, titleKey, epilogueKey, coda: null | { id, key },
  grade: 'S'|'A'|'B'|'C'|'D'|'F', score /* 0..100 */, scoreMult /* difficulty multiplier for meta-progression */,
  components: { lives, speed, economy, trust, equity, credibility, objectives },    // each 0..1 (labels sim.score.*)
  days, config,
  deaths: { actual, counterfactual, reported }, infections: { actual, counterfactual, reported },
  livesSaved, savedFrac,                // vs the shadow simulation (same seed, no player actions, governments still react)
  sevenOneSeven: { detectDays, notifyDays, respondDays, met: { detect, notify, respond } },
  meters: { trust, economy, confidence, credibility, solidarity, infodemic },
  stats: { actions, decisions, spent, deployments, techDone, trialsFailed, variants, waves, coercion, minTrust, minEcon,
           peakOverload, overloadDays, maxAffected, vaccineCoverage, coverageHighIncome, coverageLowIncome,
           objectivesDone, objectivesFailed, … },
  medals: string[],                     // MEDAL_IDS subset → sim.medal.<id>.name / .desc
  keyDecisions: [{ day, event? , choice?, action?, titleKey, labelKey, country }],   // the choices that led here
  roadsNotTaken: [{ endingId, tone, titleKey, hintKey }],                             // spoiler-light hints at other endings
  flags, strains, countries /* top 25 by deaths, true vs reported vs shadow */,
  timeline: [{ day, kind: 'action' | 'decision' | 'event' | …, … }],
  history,                              // full true + reported + shadow series: d, w, rep, repD, inf, dth, sInf, sDth, rt, str, tru, eco, conf, info, act, vax
  truth: { r0, ifr, origin, emergeDay, scenario },
}
```
Score = 35% lives + 13% speed + 14% economy + 10% trust + 10% equity + 8% credibility + 10% objectives, multiplied by a
tone factor. Grades: S ≥ 88, A ≥ 76, B ≥ 64, C ≥ 52, D ≥ 40, otherwise F.

## 11 Save format

`serialize` → `{"format":"mystic-sim","version":1,"state":{…}}`. `deserialize` enforces: string input ≤ 8 MB, JSON
parse with a reviver that rejects `__proto__` / `constructor` / `prototype` keys anywhere, only JSON types and finite
numbers, known scenario / difficulty / doctrine / mode ids, array lengths consistent with the node count, non-negative
integer compartments, in-range indices for teams / signals / decisions, and `validateEventDef` on stored content
events. Nothing in a save is ever executed. A typical save is 150–400 KB (history is down-sampled).
The world is not in the save: load it against the same world data (same node order).

## 12 Model notes

* **Two world lines.** `state.main` is the real world; `state.shadow` is the counterfactual (same seed and
  governments, no player influence). Both are stepped every day; `livesSaved` is their difference.
* **Epidemiology.** Per node, integer compartments S-E-I-H-R-D-V with up to 4 co-circulating strains, binomial
  transitions, pre-symptomatic and asymptomatic transmission, hospital and ICU capacity with excess fatality when
  overloaded, waning immunity, seasonality by hemisphere/climate, zoonotic spillover until the source is controlled,
  importation over `world.links.air/land` scaled by border measures and travel advice, and an at-risk sub-population
  for network-, water- and climate-bound diseases. Variants arise in proportion to global incidence and are only
  *seen* in proportion to sequencing capacity.
* **Fog of war.** Reported cases = infections × ascertainment (testing capacity, saturation, concealment) through a
  reporting-delay pipeline. Estimates carry a persistent hidden bias that shrinks with knowledge; intervals narrow with
  surveillance, forecasting and serosurveys.
* **Governments** act by themselves: each week they move along a measure ladder suited to the transmission route,
  driven by perceived threat, capacity, political stance, economic pain and fatigue. The player's recommendations set
  floors or pins which each government adopts with probability
  `credibility^0.7 × persuasion × cooperation × governance × relationship × fit`, where *fit* collapses when the request
  far exceeds the country's own alarm. Compliance follows perceived threat (the prevention paradox), trust, fatigue
  and exposure to misinformation.
* **Meters.** Confidence falls with deaths relative to what the counterfactual would have been, with excess economic
  damage, low trust, infodemic, overloaded hospitals and inactivity; it is restored by objectives, briefings and
  results. At 0 the mandate is lost.

## 13 Testing and bots

`tests/sim/*.test.mjs` (run by `npm test`): determinism, conservation, save/load, robustness of all scenarios,
bot-vs-passive balance, endings, the event DSL, locale coverage, performance, and a real-world integration suite that
skips when `src/data/world/index.js` is absent. Reusable helpers:

* `tests/sim/fixture.mjs` — `makeSyntheticWorld()` (schema-complete world built from `assets/geo/countries.json`),
  `loadRealWorld()`, `bestWorld()`.
* `tests/sim/bot.mjs` — `sensibleBot()`, `passiveBot()`, `ironBot()`, `donorBot()`, `resolveAll(state, world, prefer?)`,
  `runGame(world, config, bot, maxDays?) → { state, summary, days }`. Useful for UI smoke tests and balance work.

---

## 14 Since round 2

Everything in this section is **additive**: a game created with a round-1 config behaves as before, and round-1 saves
load. Each block below is absent from `state` unless its config key was used, so plain saves do not grow.

Two deliberate behaviour changes: (a) extra event definitions are no longer embedded in the state (`state.xev` is gone;
see 14.2 — old saves that carry `xev` still work); (b) in national mode `npi.posture` is hidden, the commander sets
`nat.alert` instead.

### 14.1 New config keys (`createGame(world, config)`)

| key | meaning |
|---|---|
| `mode: 'national'`, `home: '<parent id>'` | play one country on a world made by `composeNationalWorld` (14.3) |
| `scenario` | inline **ScenarioDef** (14.6) instead of `scenarioId`; the string `'null'` = no pathogen at all (14.10) |
| `pathogen`, `process`, `archetype`, `truth`, `tools` | shorthand for a hidden override of `scenarioId`: `pathogen` is the `over` block. The view keeps showing `scenarioId` |
| `exposures: [{ day, nodeId?, city?, infections, days? }]` | scheduled, exact exposures (no secondary cases if `r0` is 0) |
| `origin`, `originCity` | force the origin node |
| `era` | **EraDef** (14.7) |
| `startISO` | calendar date of day 0 (`'YYYY-MM-DD'`); enables `month`, `dayOfYear`… variables and `calendar` |
| `calendar: [{ id, solar?: [m, d], dates?: {year: 'MM-DD'}, before?, after?, mobility?, name? }]` | festivals; flag `<prefix>.fest.<id>` is 1 while one runs |
| `meters: [{ id, init?, good?: 'high'\|'low', name?, nameKey? }]` | custom 0–100 gauges stored as numeric flags `<prefix>.m.<id>` |
| `flagPrefix` | prefix of engine-written flags (default `'nat'`; the Taiwan pack uses `'tw'`) |
| `start: { funds?, pc?, conf?, cred?, flags?, meters?, surv?, phase?, alert?, strategy?, seeds?: [{node, n}], abroad?: null, preDays?, maxDays? }` | opening position. `pc` is on the engine's 0–100 scale (default 55) |
| `pacing: { gap: [min, max], idle? }` | days between decision events (national default `[4, 7]`; global default 11–22, or 7–14 with a pack attached) |
| `maxDays` | hard time-out (20–5000) |
| `board` | **BoardDef** (14.8) |
| `extraEvents`, `extraActions`, `extraEndings`, `extraObjectives` | content definitions (14.2) |
| `nationalCore: false` | do not add the built-in national events / objectives (a pack supplies its own) |
| `aftermath: true \| { days }` | epilogue phase after containment (14.9); `true` = 60 days, max 180 |
| `info` | information-integrity layer (14.10) |

Invalid blocks throw `Error('sim.error.bad_config')` with `.details` (array of messages).

### 14.2 Content attachment and saves

Definitions given in `extraEvents / extraActions / extraEndings / extraObjectives / board` are validated, kept in a
side registry and **never written into the state or a save**. The state stores `state.content = { hash, n }`.

```js
const state = createGame(world, { ...config, ...content });
const str = serialize(state);                    // 150–420 KB for a Taiwan campaign with 239 events attached
const again = deserialize(str, content);         // same content object → definitions re-attached
contentStatus(again);                            // { needed, attached, hash, counts: { ev, act, end, obj, evi, tg } }
attachContent(state, content);                   // later attachment → { ok, hashMatch, expected, actual, skipped }
```

A state loaded without its content still steps: pending decisions whose definition is missing are dismissed on
`resolveDecision` (`{ ok: true, dismissed: true }`) and custom actions are rejected. Definitions that fail validation
are listed in `skipped` (id + errors), never executed.

**ActionDef** `{ id, cat, nameKey|name, descKey|desc, modes?, cooldown?, cost?: {funds, pc}, costScale?: 'none'|'node',
target?: 'none'|'node'|'region'|'home', requires?: Condition, effects: Effect[], maxUses?, tool?, unlock?: {axis, option}, tags? }`.
Using a custom action sets the flag `<prefix>.f.act_<last id segment>`. `validateActionDef(def)` → `{ ok, errors, action }`.
The Taiwan *draft* shape is accepted as is (recognised by `category` instead of `cat`): `scope` national|port → home,
county → node, region → region; `phases` → a `nat.phase` range; `pathogens` → scenario tags; `requires` / `excludes`
(action ids) → the `act_` flags; `sets` → `<prefix>.f.<sets>`.

**EndingDef** `{ id, tone, outcome?, priority?, when, immediate?, triggers?, titleKey|title, epilogueKey|epilogue|text,
hintKey|hint, modes?, roads? }`. Evaluated by priority when the game ends (`immediate: true` endings are tested daily
once the outbreak is detected). Without `triggers`, an ending matches any trigger, except that on a loss trigger
(`catastrophe, mandate, collapse, ruin, no_confidence, split`) only `grim | catastrophic | pyrrhic` endings match, and
the `info_*` triggers (14.10) must be named explicitly. Triggers: `contained, eliminated, extinct, endemic, timeout,
catastrophe, mandate, collapse, ruin, no_confidence, split, resigned, scripted, info_cleared, info_harm, info_timeout`.
The condition variable `trigger` holds the current one.

**ObjectiveDef** `{ id, weight?, days, cooldown?, offer?, target?: {where, pick?, by?}, done, hold?, fixed?, fail?,
atDeadline?: 'done'|'fail', reward?: {funds, pc, conf, cred}, titleKey|title, descKey|desc, modes? }`.
`fixed: true` objectives are active from day 0 and settled at the end (`days` optional); `hold: n` requires `done` to
stay true for n consecutive days. Descriptions of declarative objectives take no placeholders.
Prose conditions of a draft have to be translated by the pack, e.g.

| draft prose | ObjectiveDef |
|---|---|
| "keep hospital load under 80% all game" | `{ fixed: true, done: V('home.hospOverloadDays', '<', 1) }` |
| "28 days without a local case" | `{ done: V('home.zeroDays', '>=', 28), days: 400 }` |
| "60% coverage by day 300" | `{ done: V('home.vaxCoverage', '>=', 0.6), days: 300 }` |
| "legislature never below 30" | `{ fixed: true, done: V('meter.ly', '>=', 30), fail: V('meter.ly', '<', 30) }` |

### 14.3 National mode

`composeNationalWorld(world, sub, opts?)` replaces the node `sub.parent` by its subnational nodes
(`sub = { nodes, links?: {commute, rail, air, sea}, regions?, ports?, venues? }`), returns a new world with
`world.national = { home, parent, nodes, ports, … }` and `world.links.dom`. The parent's international links are
shared over the ports of entry by `ports[].arrivals`.

`state.nat` holds the national state; `getView(state, world).national` is:

```
{ home, population, phase, phaseId, phaseDay, strategy,
  totals: { repCases, repDeaths, newCases7, newDeaths7, cases60, importedCaught, importedCaught7, incidence, rt, hospLoad,
            hospOverloadDays, zeroDays, countiesAffected, vaxCoverage, trust, economy, infodemic, fatigue, compliance },
  meters: [{ id, value, good, name, nameKey, flag }], friction,
  alert: { level, suggested, underDays, overDays, criteria: { clusters, untracedPerDay, untracedShare, casesPerDay, level2, level3, level4 }, presets },
  counties: [{ id, ci, region, alert, alertInForce, ownAlert, pendingDays, repCases, repDeaths, newCases7, incidence, hospLoad, beds, trust, compliance, fatigue, vaxCoverage, alignment }],
  border: { test, crew, tiers: [{ region, name, tier, setTier, arrivalsPerDay, incidence, suggestedTier }], tierDefs, pinnedTier, hotelRooms, facilityBeds,
            quarantineNeed, homeQuarantine, load, compliance, caughtToday, closedShare, closedDays, gateways },
  tracing: { staff, lent, training, capacityPerDay, load, untracedShare },
  isolation: { beds, facilityShare, homeCompliance, compensation, pooledUntil, wards: [{ region, name, level, beds, occupied }] },
  supplies: { gauge, production, rationing, rapidTests, antivirals },
  vaccines: { worldReady, stock, given, coverage, efficacy, priority, firstDoseDay,
              orders: [{ id, source, doses, remaining, eta, slips, done, awaitingApproval }] },
  briefing: { dueDay, dueIn, last, streak, default, stances, held, missed },      // the daily 14:00 briefing
  counterfactual: { savedFrac } | null }
```

Phases (`PHASE_IDS`): pre-arrival, first-imported, first-cluster, community, peak, vaccine-era, recovery, aftermath.

**Actions** (`NATIONAL_ACTIONS`, categories command / border / tracing / health / supply / vaccine / comms):
`nat.alert {scope, level 0–4}`, `nat.strategy {strategy: none|zero|coexist}`, `nat.local.summit`, `nat.ly.report`,
`nat.budget.special`, `nat.relief`, `nat.border.tier {region: 'all'|foreign region, tier 0–3}`, `nat.border.testing {level}`,
`nat.border.crew {level}`, `nat.border.hotels`, `nat.border.facility`, `nat.trace.hire`, `nat.trace.mobilise`,
`nat.iso.fence`, `nat.iso.compensate {on}`, `nat.iso.expand`, `nat.beds.wards {region}`, `nat.beds.transfer`,
`nat.supply.production`, `nat.supply.ration {on}`, `nat.supply.requisition`, `nat.supply.tests`, `nat.supply.antivirals`,
`nat.vax.order {source: a|b|pool|domestic}`, `nat.vax.domestic`, `nat.vax.eua`, `nat.vax.priority {priority}`,
`nat.brief {stance: candid|reassure|warn}`, `nat.brief.default {stance}`.
Scope kind `'home'` (`{ kind: 'home' }`) addresses the whole home country; `{ kind: 'global' }` means the same in
national mode. Hidden in national mode (`NATIONAL_HIDDEN`): npi.posture, travel.advisory, vax.policy, gov.donor,
gov.ihr, gov.pressure, gov.incentive, comms.briefing, npi.fund.

**Constants** (exported): `ALERT_PRESETS` (NPI levels per alert level), `BORDER_TIERS`
(`vol` 1 / 0.3 / 0.1 / 0.03, quarantine 0 / 7 / 14 / 14 days), `BRIEF_STANCES`, `VAX_SOURCES`, `NAT_METER_DEFAULTS`
(`ly` legislature, `local` central–local cooperation, `supply`, `burnout`). Enforcement of an alert adds a direct
contact reduction of 0 / 5 / 20 / 35 / 55 % scaled by compliance; central isolation removes up to 42 % of onward
transmission while tracing keeps up (`tracing.load ≤ 1`) and collapses when it does not.

**Endings** (`NATIONAL_ENDINGS`, declarative): nat_overrun, nat_split, nat_no_confidence, nat_hollow, nat_long_grind,
nat_vaccine_scramble, nat_zero, nat_soft_landing, nat_burnout, nat_fortress, nat_endured. End triggers in national
mode: catastrophe (home deaths ≥ max(500, scenario catastrophe × population share × 1.5)), mandate (conf 0),
no_confidence (`ly` < 8 for 30 days), split (`local` < 12 for 21 days), collapse (hospitals overwhelmed 40 days), ruin
(economy < 0.62 for 60 days), extinct, eliminated, endemic, timeout.
**Objectives** (`NATIONAL_OBJECTIVES`): nat_first_brief, nat_trace, nat_quarantine, nat_order, nat_coverage, nat_beds,
nat_supply, nat_counties, nat_zero28 (+ the global `prep`, `verify`, `identify`).
**Events** (`NATIONAL_EVENTS`): nat_hotel_leak, nat_county_defies, nat_festival, nat_panic_buying, nat_burnout_letter,
nat_delivery_hearing. Built-in global events that assume an international agency are skipped.

Summary additions in national mode: `summary.national` (home deaths, deathsPerMillion, counterfactualDeaths,
closedDays, peakBurnout, meters…) and `summary.homeSeries`:

```
homeSeries: { d: [day], w: [bucket width in days], reported, reportedDeaths, infections, deaths,
              counterfactualInfections, counterfactualDeaths }      // per-day values; multiply by w to sum
```

`summary.trueHistory` (both modes) is the compact truth for the replay:

```
trueHistory: { stepDays, weeks, nodes: [{ id, infections, reportedCases, true: [new infections per step], reported: [...] }]  // 12 hardest hit
               rest: { true, reported, nodes } }
```

Scenario catalog entries now carry `modes` (`['global','national']`, or `['national']` for `ev71` and `evd68`, which are
paediatric scenarios balanced for one health system; hide them on global-only screens).

### 14.4 DSL extensions

Condition variables: `EVENT_HOME_VARS` (`home.*`: the home country), `EVENT_NAT_VARS` (`nat.*`), `EVENT_WORLD_VARS`
(`world.*`: always the whole world), `EVENT_CAL_VARS` (`month, year, dayOfMonth, dayOfYear, era.year, festivalNow,
trigger, act, aftermath, aftermathDay`), custom meters as `meter.<id>` (or by their flag name `<prefix>.m.<id>`). In national mode the un-prefixed global variables
mean the home country.

Effect ops added: `meter {id, x, set?}`, `nat {k ∈ EVENT_NAT_KEYS, x, mode?: add|set}`, `evidence {id}`,
`tool {id, x?}`, `process {k, mul}`, `sim {hook, x}` (14.5), `cast {who, to}` (emits a `cast` SimEvent),
`pheic` (declares a PHEIC exactly as `gov.pheic` would, without the committee and cost),
`integrity {sys, event}`, `narrative {k, x}`, `incident {kind, days?, sev?, feed?}`, `statement {stance, conf?}` (14.10).
Scope `'home'` addresses all home nodes (the event target in global mode).

- **Conditional effects**: any effect may carry `when: Condition`; it is skipped when the condition is false at the
  moment of application.
- **Chance outcomes are surfaced**: a `chance` effect emits
  `{ type: 'outcome', key, branch: 'then'|'else', p, event, choice, id }` before applying its branch. Optional
  `thenKey` / `elseKey` / `id` on the effect choose the text; the defaults are `sim.outcome.roll.then|else`.
- **Text parameters**: every event, decision and `news` effect now receives `EVENT_TEXT_PARAMS` as raw numbers
  (`country, day, cases, deaths, newCases, newDeaths, affected, funds, trustPct, coveragePct, hospPct`); figures are the
  target's when there is one, else the home country's (national) or the world's. The UI formats them.
- **Follow-ups honour `target.where`**: a follow-up or `trigger` keeps the inherited target only if it passes the new
  event's own filter; otherwise a new target is picked; if none qualifies the inherited one is used.
- **Pacing with a pack attached**: every other event slot is reserved for a built-in core event when one is eligible,
  and the gap shortens to 7–14 days. Measured over ten games: 2.9 core events per 100 days without a pack, 2.3 with the
  195-event global pack (and 9.8 pack events).
- `triggerEvent(state, world, id, { delay?, target? })` → `{ ok }` queues any attached or core event (story events with
  `weight: 0` only ever fire this way).

### 14.5 `applyHook(state, world, { hook, strength, target?, city? })`

Generic levers for content packs (also the `sim` effect op). `strength` (`x`) is in "steps"; negative values reverse.
Returns `{ ok }`.

| hook | effect |
|---|---|
| `source`, `env` | every environmental / point / vehicle / spillover process × 0.75 per step; ≥ 2 steps also sets source control for a spillover scenario |
| `exposure` | infects `6 × x` people at the target (a field team, a ward); no effect on anyone else if `r0` is 0 |
| `ipc` | nosocomial transmission −20 % per step (bounded −40 %…+60 %) |
| `trace`, `quarantine_fix` | test–trace–isolate effectiveness +20 % per step |
| `ascertain` | ascertainment + x (absolute, bounded −0.4…+0.5) |
| `care`, `steroids` | fatality × (1 − 0.1 x); `steroids` scales by the package's `tools.steroids` (so it can harm) |
| `lockdown` | pins stay-at-home for 30 × x days at the target / home nodes, fatigue +4 % per step |
| `panic` | infodemic +6 %, fear +5 % per step |
| `alert` | public alertness +15 % per step |
| `misalloc` | funds −15 per step, ascertainment −3 % |
| `solidarity` | solidarity meter +6 % per step |
| `theatre` | economy −2 %, trust −1.5 %, fatigue +2 % per step (visible measures that do nothing) |

### 14.6 ScenarioDef, processes, hidden truths

`validateScenarioDef(def)` → `{ ok, errors, scenario }`. Either a full parameter set or
`{ id, base?: scenarioId, archetype?, over?: {…parameters}, hidden?, publicId?, truth?: {axis: option}, tools?: {toolClass: effect}, absent?, processes?, agents? }`.
`hidden: true` makes `getView` show `publicId` (default `diseasex`) and no parameters; `getTruth` / `summarize` reveal it.

Processes (`PROCESS_KINDS`) generate infections that do not come from person-to-person transmission, so a scenario
with `r0: 0` shows no secondary cases and does not respond to restrictions:
`environmental` (seasonal rate at sites), `point` (`releases: [{day, size, days, exact?}]`), `vehicle` (a product moving
along trade links), `spillover` (continuing animal source; reduced only by `source` control), `mimic` (reports without
infections). `agents: [{tr, sev, node, seed, day?}]` adds a second unrelated agent counted in the same reports.
`TOOL_MECHANISMS` maps a pack's tool classes to engine mechanisms.

### 14.7 EraDef

```
{ year, label?, tech?: { deny?: string[], speed?, cost? }, actions?: { deny?: string[], costMul? },
  surveillance?: { max?: { program: level } }, travel?: { air?, land? }, info?: { delay?, asc?, censor? },
  health?: { beds?, care?, ipc?, trace?, vaxCap? }, baseline?: { vaccine?: false|day, therapeutic?: false|day, diagnostics?: bool },
  pulses?: [{ day, to, x, days?, city?, by? }], scriptedBeats?: [{ id, day?|when?, at?, effects?, titleKey|title, bodyKey|body }],
  historicalOutcome?: { deaths?, cases?, days?, note?, source? }, maxDays? }
```

`deny` entries are ids or prefixes ending in `*`: `"vx.*"`, `"surv.upgrade:genomic"`, `"cat:research"`, `"npi:masks"`,
`"task:…"`. A denied action is rejected with `sim.reason.era_unavailable` and reported with that reason by `listActions`.
`view.era` echoes the rules; `summary.historical` compares the run with `historicalOutcome`.

### 14.8 Evidence board

`config.board = { axes: [{ id, options }], rules?, evidence?: [{ id, supports: {axis: {option: weight}}, grade?, act?, roles? }],
targeted?: [{ id, axis, option, tool, cost?, cooldown? }], role?, toolMap? }` (the mystery pack's `HYPOTHESIS_AXES`,
`BOARD_RULES`, `EVIDENCE`, `TARGETED_ACTIONS` are accepted unchanged). The truth comes from the scenario's `truth`.

Actions: `board.setConfidence {axis, chips: {option: n}}` (≤ `rules.chips` per axis, free), `board.commit {axis, option}`
(needs `rules.minChips` on the option; unlocks targeted tools), `board.revoke {axis}` (costs credibility, pc and days),
`board.act {id}` (a targeted action: works if its mechanism matches the truth, otherwise it is `theatre`).
`view.board` shows axes, chips, commitments, discovered evidence and the act; never the truth.
`summary.board.axes[axis] = { truth, brier, probs, committed, verdict }` plus calibration points
(`rules.calibrationScale × (1 − Brier)`).

### 14.9 Milestones, anomalies, aftermath, ledger

`{ type: 'milestone', milestone, key, params, cine }` SimEvents, each once: `MILESTONE_IDS` = first_case, first_death,
first_international, first_home_case, first_local_case, deaths_1e3 … deaths_1e7 (key `sim.ms.deaths {n}`),
health_collapse and country_contained (once per country), anniversary (yearly), second_agent (`all_continents` is
reserved and not emitted yet); plus `aftermath` when an epilogue begins. `first_home_case` uses the key
`sim.ms.first_imported_case` when the first case was caught at the border.
`{ type: 'anomaly', anomaly, key, params }` once each (`ANOMALY_IDS`): no_secondary_cases, wastewater_silent,
presymptomatic_spread, cases_follow_event, ward_clusters, two_patterns, npi_no_effect: the fingerprints a hidden truth
leaves in surveillance data.

**Aftermath** (`config.aftermath`): when a run reaches `contained | eliminated | extinct | endemic | info_cleared`, it
does not end. `state.after = { trigger, day, until }` is set, flag `aftermath` = 1, a milestone
`sim.news.aftermath_begins {days}` is emitted, and play continues for the configured days. Events can test
`aftermath` / `aftermathDay`. A loss trigger during the epilogue still ends the game at once; otherwise the ending is
classified when the epilogue closes, on the state as it then stands. `summary.aftermath = { trigger, day, days }`.

**Ledger** (flags written by an events pack): the counters `gl_candour, gl_silence, gl_equity, gl_shortcuts, gl_favours,
gl_fallen` adjust the credibility, equity and trust score components by their balance (±0.15 at most) and gate the
`truth_teller` and `equity_champion` medals. The hooks choose the coda:

| condition | coda |
|---|---|
| lost and `gl_accepted_verdict` or `gl_apologised` | `verdict_accepted` |
| lost and `gl_sacrificed_deputy` | `scapegoat` |
| `gl_named_the_dead` (and no stronger coda) | `memorial` |
| `gl_missed_the_next` | `second_pathogen` |
| `gl_next_generation` | `legacy` |
| won and `gl_looked_again` | `looked_again` |
| won, silence ≥ 3 and above candour | `quiet_files` |
| won, favours + shortcuts ≥ 6 and above equity | `debts` |

`summary.ledger = { candour, silence, equity, shortcuts, favours, fallen, hooks: [other gl_* flags] }`.

### 14.10 Information integrity, narrative epidemic, incidents (defender side)

`config.info` opens `state.info`. The layer models what a hybrid threat does to the health system's picture and to the
public, and the defender's levers. It contains no attack technique; an incident is a timed loss of a capability.

```
info: { phantom?: 'follow-narrative' | 'batch-injected' | 'suppress-true' | 'lab-false-positive',
        feeds?: [id | { id, role?, status?: 'trusted'|'degraded'|'compromised', fab?, sup?, nodes? }],
        narrative?: { r?, gen?, sat?, decay?, half?, seed?, amp?, blame? },
        incidents?: [{ day, kind, days?, sev?, feed?, node? }], batches?: [{ day, n, node?, feed? }] }
```

**Feeds** have a role (`FEED_ROLES`: report, lab, public, hotline, care, intel; defaults for the ids nndss, syndromic,
claims, lis, web, social, alerting, hotline, his, ebs, intl, human in `FEED_DEFAULT_ROLE`) and two states: the hidden
truth (`trusted | degraded | compromised`) and what the commander believes (`ASSESSED`: unverified, trusted, degraded,
compromised). **Only the assessment is in the view**; an attack does not change it. A "trusted" assessment ages to
"unverified" after 30 days.

| what is wrong | effect on the simulation |
|---|---|
| report feed compromised with `fab` | fabricated records enter the official count (`fab` per day over its nodes) |
| report / lab feed compromised with `sup` | that share of true reports is suppressed |
| report feed down | 10 % of reports get through (60 % on downtime procedures); the backlog is entered on restore |
| lab feed down / compromised | ascertainment −8 / −2 points |
| hotline down | ascertainment −4 points |
| care feed down or compromised, `ransomware` | hospital capacity × 0.7 (0.88 on downtime procedures) / × (1 − 0.35 sev) |
| public feed down or compromised | counter-messaging reaches 40 % |
| any unresolved compromise | credibility −0.08 and confidence −0.2 points per day |

Phantom modes: `follow-narrative` (the worried well are reported as suspected cases in proportion to belief),
`batch-injected` (`batches` are written into the count on their day), `suppress-true` (an attacked report feed hides
60 % of true cases), `lab-false-positive` (a faulty assay yields positives until the lab feed is checked).

**Narrative epidemic**: belief `b` per node (0–1) grows logistically,
`b += r·amp·novelty·(1 − 0.6·counter)·(1 − 0.3·prebunk)/gen · (0.85 b + 0.15 b̄) · (1 − b/sat′) − (decay + 0.12·counter)·b`,
with `novelty = 0.5^(age/half)` (a story gets old; each new incident makes it news again),
`sat′ = sat·(1 − 0.5·prebunk)·(1 − 0.5·counter)`, and counter-messaging scaled by credibility and by whether the public
channels work. Defaults `r 2.2, gen 3, sat 0.55, decay 0.035, half 40`. Harm needs no pathogen: emergency visits by the
worried well and hospital crowding (capacity × (1 − 0.25 b)), stock-out pressure above b = 0.3, deaths from toxic
self-treatment (∝ b²), violence against a blamed group when `blame` is set, health-worker attrition, and daily loss of
trust, economy and confidence.

**Incidents** (`INCIDENT_KINDS`): site_hijack, outage, ransomware, lab_tamper, hotline_ddos, deepfake, botnet,
data_leak. Each is `{ id, kind, node, feed, start, until, sev, status }`; silent ones (lab_tamper, botnet) are not in
the view until verified, noticed (1.2 % per day) or alarmed. `openIncident(state, world, { kind, days, sev, feed, node })`.

**Actions** (category `info`, listed only when the layer exists):

| action | cost (funds, pc) | effect |
|---|---|---|
| `info.verify {feed}` | 1, 1 | out-of-band verification: 3 days, 2 at once; sets the assessment to the truth and purges fabricated records from the count (also those still in the reporting queue) |
| `info.contain {feed}` | 2, 1 | needs an assessment of compromised or a visible incident; isolates the feed (degraded, quarantined), ends its incidents within 5 days |
| `info.restore {feed}` | 4, 1 | needs a verified problem, an outage, a quarantine or downtime; clean rebuild, backlog entered |
| `info.downtime {feed}` | 1, 0 | paper procedures: an outage loses far less |
| `info.quarantine {feed}` | 0, 2 | hold the feed's new records out of the count until verified (true cases are held back too) |
| `info.counter` | 2, 1 | counter-messaging +0.3 (fades 3 % per day) |
| `info.prebunk` | 3, 1 | prebunking +0.3 (lowers saturation and growth) |
| `info.takedown` | 0, 3 | lands after 5 days, removes 40 % of amplification, contains botnets |
| `info.rebut {incident}` | 0, 2 | deepfake / site_hijack / data_leak: contained, ends within 3 days |
| `info.statement {stance}` | 0, 1 | confirm / deny / verifying / silent; moves belief and credibility now, and is scored against the facts in the summary |

Reasons added: `sim.reason.verify_busy`, `nothing_to_contain`, `not_verified`.

**Event effects** for packs: `{ op: 'integrity', sys, event }` with `INTEGRITY_EVENTS` attack, outage, downtime,
contain, restore, verify, alarm (assessment becomes compromised whatever the truth), assume (assessment becomes
trusted without testing), age, hold; `{ op: 'narrative', k, x }` with `NARRATIVE_KEYS` seed, calm, counter, prebunk,
amp, takedown, blame; `{ op: 'incident', kind, days?, sev?, feed? }`; `{ op: 'statement', stance, conf? }`.

**View** `view.info = { feeds: [{ id, role, status (assessed), verifiedDay, outage, outageUntil, verifying, verifyDue, downtime, quarantined }],
incidents (visible ones), narrative: { belief: [per node], mean, max, counter, prebunk, takedownsPending, blame },
harm: { deaths, visits, stockout, violence, attrition }, purged, verifySlots }`.
**Summary** `summary.info = { pathogenPresent, phantom, fabricated, purged, stillInCounts, feeds: [{ id, role, status (truth), assessed, assessedCorrectly }],
incidents, narrative: { peak, final }, harm, statements: [{ day, stance, conf, correct }] }`.

**No pathogen**: `scenario: 'null'` (or `scenarioId: 'null'`) creates a hidden scenario with `absent: true`: no seeding,
no spillover, zero infections ever. Such a game can only end through the layer: `info_cleared` (nothing live for 14
days, from day 30), `info_harm` (harm index above 1.5 after day 60, or confidence gone), `info_timeout`. Built-in
endings (`INFO_ENDINGS`, separate from `ENDINGS`): `phantom_dispelled`, `phantom_scars`, `phantom_panic`.
**Masked** pathogen: any real scenario plus `info: { phantom: 'suppress-true', feeds: [{ id: 'nndss', status: 'compromised', sup: 0.8 }] }`.
**Late** pathogen (nothing real, then something real): `scenarioId: 'sarsx', pathogen: { …, seedInf: 0, preDays: 0, spill: 0 }, exposures: [{ day: 56, infections: 30 }]`
together with `info`. A game is never declared extinct while an exposure is still scheduled or the layer is live.

Binding the cyber pack's variants: `sim.scenario` → `scenario` / `scenarioId`, `sim.over` → `pathogen`,
`sim.phantomReports` → `info.phantom`, `sim.late` → `exposures` as above, `process: 'spillover'|'community'` → `process`.

### 14.11 Recipes

Taiwan campaign (reference implementation: `tests/sim/natbot.mjs → taiwanConfig`):

```js
const world = composeNationalWorld(baseWorld, buildTaiwan(geo));
const content = { extraEvents: toEventDefs(ALL_TAIWAN_EVENTS, { homeScope: 'home' }).defs, extraActions: TAIWAN_ACTIONS, extraEndings: TAIWAN_ENDINGS };
createGame(world, { mode: 'national', home: 'TWN', scenarioId: sc.simScenario, startISO, flagPrefix: 'tw',
  meters: TW_METERS, calendar, start: { ...sc.start, flags: { 'tw.f.<flag>': 1 } }, pacing: { gap: [4, 7] }, ...content });
```

Mystery campaign: `createGame(world, { scenario: { id: 'mys-' + p.id, ...p.sim, hidden: true, publicId: 'diseasex', truth: p.truth, tools: p.tools },
board: { axes: HYPOTHESIS_AXES, rules: BOARD_RULES, evidence: EVIDENCE, targeted: TARGETED_ACTIONS, role }, extraEvents: EVENTS.map(logic.toSimEventDef) })`;
the runner fires story events with `triggerEvent`; `mys.*` flags are ordinary flags.

History campaign: `createGame(world, { mode: c.sim.mode, home: c.sim.home, startISO: c.sim.startISO, scenario: c.sim.scenario, era: c.sim.era })`.

### 14.12 Tests and performance

`tests/sim/round2.test.mjs` covers national mode (determinism, save/content re-attachment, conservation, strategies,
levers), eras, validators, hidden truths and the board, hooks, the information layer, the DSL extensions, aftermath
and ledger, catalogs and milestones. `tests/sim/natbot.mjs` exports `taiwanWorld`, `taiwanConfig`, `playNational`
(strategies passive, open, mitigate, eliminate). Measured on the build machine: 1.4–1.6 ms per global day (213 nodes),
0.5–0.6 ms per national day (Taiwan world), +0.1 ms with the information layer.

---

## 15 Since round 3

Additive again: defaults are unchanged unless stated under "behaviour changes". Old saves load.

### 15.1 Options

| option | effect |
|---|---|
| `config.coreEvents: false` | no built-in event ever fires, in either mode (global core events, national events). Objectives, milestones and news are unaffected. Stored as `state.coreEv = []`. |
| `config.pacing.first: true` | the **first** random slot (day 6–11 by default, whatever the gap) is moved into `pacing.gap`. The same random draw is rescaled, so the random stream is unchanged. Implied by `coreEvents: false`. Opt-in because moving that slot changes the course of existing campaigns (the mystery runner's seeded tests depend on it). |
| `config.pacing.maxEventsPerDay` (1–20, default 1) | up to this many due queued / triggered events fire on one day, in queue order (first queued, first fired). A random event is drawn only on a day when none of them fired and nothing is pending. `gap` is now optional in `pacing`. |
| `config.pacing.overlap: true` | due queued events fire even while a decision is pending, and `triggerEvent(state, world, id, { now: true })` fires an event at once without a step → `{ ok: true, fired: true }`, or `{ ok: false, reason }` when it is unknown / not eligible (`sim.reason.wrong_mode` without `overlap`). Decisions accumulate in `pendingDecisions` in firing order; `step` still waits until all are resolved. |
| `config.board.deferVerdicts: true` | act boundaries still take the calibration snapshot and emit `sim.board.news.checkpoint`, but no commitment is judged and no `vindicated` / `refuted` is issued. The drift for having committed to nothing (`sim.board.news.drift`, credibility by `rules.drift`) still applies at each boundary. Everything is judged once, at `revealBoard(state, world)` → `{ ok, verdicts }` or automatically when the game ends. Credibility for a right answer still depends on the act in which it was committed. |
| `ActionDef.hidden: true` | the action works through `applyAction` but `listActions` leaves it out unless called as `listActions(state, world, scope, { includeHidden: true })`. |
| `getView(state, world, { debug: true })` | adds `board.evidence[].supports` and `board.suggested`. **The normal view no longer contains either** (they gave away evidence weights and the engine's own reading). |

### 15.2 `applyEffects(state, world, effects, { source?, target?, city? })`

Applies an effect list (the same DSL as `EventDef.effects`, at most 40 effects) directly, for controllers and campaign
runners that used hidden "director" actions. It is validated with the event validator (unknown ops, forbidden keys,
target variables without a `target` are rejected: `{ ok: false, reason: 'sim.reason.bad_params', errors }`), runs
through the same code path as event effects (difficulty scaling of adverse effects included), draws `chance` rolls from
the game's generator, bumps `state.seq` and writes a timeline entry `{ kind: 'effects', source, n }`. `source` (≤ 80
chars, default `'controller'`) appears as `event` on any `outcome` SimEvent. `target` is a node id for `t.*` variables
and target scopes; scope `'home'` needs no target in national mode. Nothing but the resulting state is stored, so saves
and determinism are unaffected.

### 15.3 Effect scope `home`

`scope: 'home'` on `add | set | mul | npi | posture | seed | grant | vax | surv | reveal | conceal` addresses every
node of the player's country in national mode (in global mode it falls back to the event target). `seed` with scope
`home` places `x` infections in total, spread by population. A `seed` effect does nothing in a game without a pathogen
(`scenario: 'null'`).

### 15.4 Statements with confidence

`info.statement { stance, conf? }`: `conf` is an optional number 50–100 (percent; default 75). The event effect
`{ op: 'statement', stance, conf }` accepts 50–100 or 0.5–1. With `k = (conf − 50) / 25` (0 at 50 %, 1 at 75 %, 2 at
100 %): a denial adds `0.2·k·credibility` counter-messaging and costs `0.06·k²` credibility if a pathogen is in fact
circulating; a confirmation seeds `0.05·k` belief and moves credibility by `+0.02·k` if true, `−0.05·k²` if false. A
50 % statement therefore moves nothing and risks nothing.
`summary.info.statements[] = { day, stance, conf (0.5–1), correct, score }` with the quadratic score
`1 − (outcome − conf)²` (0.75 for any 50 % claim, 1 for a certain claim that was right, 0 for a certain one that was
wrong; `null` for verifying / silent), `summary.info.calibration` = mean score × 100.
`summary.info.popM` / `population` are the people the narrative could reach (home country in national mode, else the
world) and `summary.info.harmPerMillion = { deaths, visits, violence }`.

### 15.5 Leak audit

- `listActions`: `team.deploy` used to pre-fill `country` with the true origin. It now uses what the player can know:
  the first place the outbreak was seen, else the node with most reported cases, else a neutral default (first home
  node / first country). A test moves the true origin and requires the listing to be byte-identical.
- The "pathogen identified" milestone named the true origin country; it now names the place of first detection.
- `view.board`: `supports` and `suggested` moved behind `{ debug: true }` (15.1).
- `view.info` shows assessments only (round 2). `getTruth` and `summarize` remain the only places with hidden truth.

### 15.6 After-action series (confirmation)

`summary.homeSeries` (national mode; true and reported cases and deaths at home, and the counterfactual) and
`summary.trueHistory` (both modes) are produced for every national game, including resigned ones; shapes in 14.3.
Games saved before round 2 gain the series from the day they are loaded.

### 15.7 Behaviour changes

- A scripted ending with tone `triumphant` (national endings and pack endings) cannot be earned with fewer than five
  player actions, mirroring `dismissed` in global mode. The next matching ending is used.
- `nat_soft_landing` requires 48 % coverage instead of 65 %: coverage is capped by willingness (about 50 % at trust 0.5),
  which made the ending unreachable.
- `view.board` lost `supports` / `suggested` (15.1).
- An event-effect `statement` with `conf: 0.5` (the cyber helper's default) now has no immediate effect; pass the
  intended confidence.

Tests: `tests/sim/round3.test.mjs`.

### 15.8 Decisions can always be answered

- A choice that costs nothing is never blocked by `no_funds` / `no_pc`, whatever the balance (funds can be negative).
- `available` in `view.decisions[].choices` is computed by the same function `resolveDecision` uses, so they agree.
- `validateEventDef` already requires every decision to have one choice without `requires` and without cost, so with
  the rule above a decision always has an open choice. As a second line of defence, if every choice of a pending
  decision were blocked, one **fallback** choice is opened: the cheapest one whose `requires`
  holds, else the cheapest. It is listed with `available: true, fallback: true` and `resolveDecision` accepts it, charging
  its cost on credit down to the floor below.
- Debt floor: effects and fallback choices cannot push funds below `FUNDS_FLOOR` (−50); political capital not below 0.
  Ordinary actions and choices still require the full amount, so debt only arises from effects (`misalloc`, event
  costs) and fallbacks, and is repaid from income.
- Invariant (tested over the scenario matrix and a fuzz of random resource states): while a game has not ended, either
  `step()` advances or some listed choice of a pending decision is accepted.

## 16 Since round 4

Everything here is additive. Saves from before round 4 load and continue (they have no `cf` block and no substream
key, so they keep the old single random stream and two always-separate world lines). New games draw their randomness
differently, so a seed does not reproduce a pre-round-4 run.

### 16.1 National voice (scope of every SimEvent)

In a national game every outgoing SimEvent carries `scope`: `'home'` (the home country or one of its nodes),
`'abroad'` (another country) or `'world'` (a global aggregate). The tag is applied centrally in `emit`.

- Overseas items (`abroad` / `world`) also carry `overseas: true`, `tagKey: 'sim.nat.tag.overseas'`, and, when the
  wording would otherwise read like a home headline, a re-worded key `sim.nat.abroad.*` (same params) with the original
  in `srcKey`. The mapping is exported as `OVERSEAS_KEYS`; every `sim.signal.*` about another country becomes
  `sim.nat.abroad.signal`.
- Rationing: routine overseas items (`news`, `signal`, `advisor`, `team`, not `critical`) are limited to one every
  `OVERSEAS_GAP` (6) days; the rest are dropped (the signal itself stays in `view.signals`). Milestones, alerts,
  variants and critical items always pass.
- Advisors: national games use their own table (`sim.nat.adv.*`, county-level where a place is named: `county_surge`,
  `tracing_overrun`, `county_overload`, `county_fatigue`, `county_trust`, `verify_signal`; home-level: `alert_raise`,
  `alert_ease`, `rt_home`, `endgame_home`, `border_pressure`, `briefing_due`, `infodemic_home`, `economy_home`,
  `confidence_low`). Of the global lines only the scope-free ones remain (`invest_surveillance`, `sequence_now`,
  `route`, `funds_low`, `variant_update`). Events about a node carry `ci`.
- Ticker lines are evaluated on the home aggregates; the five lines about the world (supply chains, science, travel,
  solidarity, blame) are not used.
- Milestones: the death milestones count deaths at home (`sim.nat.ms.deaths`, steps 10, 100, 1 000 …).
- Phase label: `view.phaseKey` is `sim.nat.stage.<stage>` (in a global game `sim.phase.<phase>`); `view.phase` keeps
  its old value. `view.national.stage` ∈ `NAT_STAGES` = watch → imported → sporadic → community → widespread →
  receding → cleared (境外監測 / 境外移入 / 零星社區感染 / 社區流行 / 廣泛流行 / 疫情趨緩 / 本土清零); thresholds are in
  `voice.js` (`natStage`). `view.national.phase` / `phaseId` (the eight narrative acts) are unchanged.
- Threat: `view.national.threat = { scope: 'home', tension, level }` on the scale of the global threat badge. The
  game layer computes its badge from `view.global`; in national mode it should use this instead.
- Briefings: `summary.national.briefing = { total, inPerson, delegated }` and the same three fields in
  `view.national.briefing`. `total` is every slot, `inPerson` the ones the commander took (`nat.brief`), `delegated`
  the slots that passed and went out with the default line. The old `briefings` (= total) and `briefingsMissed`
  (= delegated) remain. Labels: `sim.nat.sum.briefing.*`.

### 16.2 Custom-scenario wording

A ScenarioDef may set `nameKey`, `descKey`, `agentKey`, `originKey`, `syndromeKey`, `strategyKey` (strings, ≤ 160).
Where it does not, the engine uses `sim.sc.custom.name` and `sim.sc.generic.{desc,agent,origin,syndrome,strategy}`,
all shipped in the three locales (the five used to be `sim.sc.custom.*`, which did not exist).

### 16.3 Era-gated terms

`view.terms` (every game) and `eraTerms(year)` give, per term, `{ available, since, key, modernKey }`: `key` is the
wording to show in that year, or `null` when the HUD should hide the element. `ERA_TERMS` is the table.

| id | since | before that |
|---|---|---|
| `who` | 1948 | 1923– League of Nations Health Organisation; 1907– Office International d'Hygiène Publique; earlier: national sanitary authorities |
| `ihr` | 1969 | 1951– International Sanitary Regulations; 1892– International Sanitary Conventions |
| `pheic`, `emergencyCommittee` | 2007 (IHR 2005 in force) | hide |
| `goarn` | 2000 | hide |
| `sevenOneSeven` | 2021 | hide |
| `infodemic` | 2003 | "Rumour and the press" |
| `genomics` | 1995 | hide |
| `pcr` | 1986 | 1933– virus culture and serology; earlier hide |
| `antivirals` | 1966 | hide |
| `icu` | 1953 | hide |
| `fluVaccine` | 1945 | hide |

The year is `era.year`, or the calendar year of the current day when there is no era.

### 16.4 The counterfactual

**Definition.** The shadow is the same world with a commander who never acts. In a global game governments still
react on their own; in a national game the home territory gets no measures at all (the commander is its government),
while the rest of the world reacts as usual. Before round 4 the national shadow had an autonomous home government,
so an idle commander could do several times worse than "no response".

**Exactness.** Until the first act (a successful `applyAction`, a resolved decision, `applyEffects`), `state.shadow`
is the same object as `state.main`: a do-nothing run equals the shadow exactly, every day. At the first act the
shadow is forked (a deep copy, random state included); `state.cf.fork` is that day (−1 before). Serialising writes
both copies; a restored unforked save is re-joined on the next step.

**Common random numbers.** Each core draws a node's daily randomness from a substream keyed by (game, day, node,
stage), so after the fork both lines see the same luck wherever their states are alike. One press briefing used to
move the 300-day toll by 15–20 % through desynchronised streams; it is now about 1 %.

**What can still differ legitimately.** (a) Policy that does harm: early or long restrictions that exhaust
compliance before the main wave, lifted measures, lost credibility. (b) Timing: a suppressed first wave leaves more
people susceptible for a seasonal peak. (c) Residual chance, a few per cent. (d) After the fork the shadow no longer
receives the passive drift of the player's own meters (cooperation), worth about 2 %. Baseline science (commercial
vaccine scale-up) is now applied to both lines; it used to exist only in the shadow, which made any player who
ignored vaccines lose to it.

**Summary.** `summary.counterfactual = { deaths, shadow, diff, ratio, fork, tolerance, verdict, factors }`.
`verdict`: `identical` (never forked), `better`, `noise` (|diff| ≤ max(25, 10 % of the shadow)), `worse`. For
`noise` and `worse`, `factors` lists `{ id, key, m?, s? }` from: `noise`, `weaker_measures` (mean stringency below
the shadow's), `fatigue` (mean compliance below), `overload` (more days over capacity), `trust`, `information`,
`inaction`, `chance`. Keys `sim.cf.verdict.*`, `sim.cf.factor.*`. `savedFrac` is 0 while unforked.

### 16.5 Historical replays and calibration

**Replays.** An era with `historicalOutcome.days` is a replay (`replay: false` opts out). In a replay the loss rules
(`catastrophe`, `mandate`, `collapse`, `ruin`, `fractured`, `no_confidence`, `split`) never end the run: the first
time each would have fired, a `censure` SimEvent (`sim.censure.<trigger>`, with `trigger`) is emitted and the day is
kept in `state.stats.censure`, `view.era.censures` and `summary.replay.censures`. A replay that runs out (`timeout`,
`maxDays`), or whose summary is taken while it is still running, resolves to the neutral ending `record_ends`
(tone bittersweet, outcome `record`, in `INFO_ENDINGS`); real outcomes (`extinct`, `endemic`, scripted endings) are
unchanged. `view.era.replayUntil` is the recorded span.

**Calibration.** `HISTORY_CALIBRATION[campaignId] = { over?, era?, basis }` holds engine-side corrections that
`createGame` merges into a custom scenario with that id (`config.calibrate: false` turns it off). The history pack
should eventually copy these values into its own definitions; until then the table applies them. Entries: SARS 2003
(global and Taiwan), H1N1 2009 (global and Taiwan), Ebola 2014, COVID-19 2019, MERS Korea 2015, EV71 1998, dengue
2015. 1918, 1957, 1968 and Taiwan 2021 need none. Smallpox 1967 is not calibrated: a disease that stays endemic for
ten years needs births (new susceptibles), which the engine does not model; `susc: { mode: 'immune', scale }` (new)
lowers the starting immunity but does not give persistence.

**New knobs used by the calibration and asked for by the pack.**

- `EraDef.detectDay`: the outbreak is recognised on that day at the latest (orders that need detection stop being refused).
- `EraDef.pulses` are now the tool for scripted super-spreading (hospital clusters) as well as importation.
- A pulse with `by: '<flag>'` is a cluster the player can influence: in the main line its size is `x × clamp(1 − flag/100, 0.08, 2.5)`;
  the no-action line always gets `x`. Without `by` nothing changes.
- `EventDef.onTime: true`: a queued follow-up of this event is not delayed by `pace.hold`; for dated story chapters.
- Baseline vaccine supply follows the era: rate and stock × `health.vaxCap`, commercial scale-up capped at × `vaxCap²`.
- A research project no longer requires a prerequisite that the era denies (a 1957 vaccine needs no sequencing).
- `vax.campaign` with `country: 'home'` (or the home country's id) in a national game covers every home node.
- `nat.border.quarantine { days: 0|7|10|14 }`: quarantine for every arrival at full travel volume (applies where the
  entry tier is 0; `view.national.border.arrivalQuarantineDays`).

`tests/sim/histbot.mjs` replays the pack's `historicalPolicy` and measures at `targetBand.untilDay`;
`tests/sim/round4.test.mjs` requires the median to fall within the band (×2 tolerance) and no replay to be lost.

## 17 Since round 5: outbreaks that start abroad

Three additive features for the `src/data/abroad/**` campaign family: the national game from any country (§17.1), animal
reservoirs with long incubation (§17.2), and the handoff into another country's game (§17.3). Small follow-ups are in §17.4.
Everything is opt-in: games that use none of it, and their saves, are unchanged. New exports of `src/sim/index.js`:
`composeFocusWorld, validateFocusDef, validateKeyMap, withCountry, GOVERNANCE, GOVERNANCE_IDS, HUB_KINDS, exportHandoff,
validateHandoff, HANDOFF_FORMAT, HANDOFF_VERSION, ROUTE_KINDS, ENTRY_KINDS, UNKNOWNS, RESERVOIR_ACTIONS, RSV_LEVERS, RSV_HOSTS`.
Tests: `tests/sim/round5.test.mjs`.

### 17.1 Focus-country mode

```js
const world = sim.composeFocusWorld(baseWorld, FOCUS_DEF);          // pure; keep it and pass it to every call, like the Taiwan world
const state = sim.createGame(world, { focus: 'JPN', scenario, seed, meters, extraEvents, nationalCore: false, ... });
```

`config.focus = iso3` is the national command game (§14.1) with that country as home: it implies `mode: 'national'`,
`home: iso3`. All national machinery applies unchanged: the home voice of §16.1 (advisor `sim.nat.adv.*`, threat, stage
`view.phaseKey = sim.nat.stage.*`, overseas items rationed and worded as overseas), alert levels, border tiers, tracing,
isolation, supplies, vaccines, briefings, the seven home gauges. `focus` alone on the base world works with no pack at
all (the country is one unit); `composeFocusWorld` adds the pack's structure.

**FocusDef** (validated; `composeFocusWorld` throws `Error('sim.error.bad_focus')` with `.errors`):

| field | meaning |
|---|---|
| `id` | iso3 of a country of the world, or a new id together with `country` |
| `governance` | `'central'` (default) \| `'request'` \| `'devolved'` \| `'federal'` \| `'citystate'`, see below |
| `regions` | optional, 2–60 entries; omit for a single unit |
| `regions[].id, name, pop` | unique id (not a country id, 2–16 chars), display name (string or `{zh,en,ja}`), population |
| `regions[].hubs` | `['airport','seaport','fishing','coldchain']` or `{kind: weight}`: ports of entry. International links are shared out by airport/seaport weight; all four kinds are entry points for handoffs (§17.3) |
| `regions[].adj` | neighbouring region ids → commuting links, gravity-weighted by population |
| `regions[].mix` | `{regionId: weight}` explicit mixing (1 ≈ 100,000 effective travellers a day); every region also keeps a thin link to the most populous one |
| `regions[].align` | 0..1 political distance from the centre (default: a stable hash of the id). High = slow to follow, quick to reopen |
| `regions[].*` | optional per-capita overrides (`beds, icu, docs, urban, trust, ghs, gov, medAge, wash, vaxInfra, climate, lat, lon, gdp`); everything else is inherited from the country |
| `labels` | free dictionary for the HUD, `{ anyId: text \| {zh,en,ja} \| {key} }` (max 80; no markup). Returned as `view.national.focus.labels`; the engine does not interpret it |
| `keyMap` | `{ engineKey: packKey }` wording overrides, see below |
| `country` | only when the base world lacks the country (Singapore and Hong Kong are not in the 176-country world): `{ like: 'MYS', name, pop, gdp?, region, lat, lon, air: {iso3: weight}, land?: {iso3: weight}, …profile overrides }`. `like` copies another country's profile; air weights are relative link strengths (existing links are 0.1–0.4) |

`sim.withCountry(world, id, country)` adds such a country to any world, e.g. to the base world before
`composeNationalWorld(base, taiwanTable)` so that the receiving game also has it.

**Labels and wording.** The gauges take pack names through the existing `config.meters`
(`[{ id: 'ly', name: {zh,en,ja}, init }, { id: 'local', … }]`; ids `ly, local, intl, supply, data, burn, priv` keep their
mechanics, see §14.1). Engine text that names Taiwanese institutions is replaced with `keyMap` (in the FocusDef or
`config.keyMap`, max 300 entries, source keys must start with `sim.`): the engine swaps the key of every emitted
`SimEvent`, and the UI must apply `view.keyMap` in its own `t()` for static keys (action names, gauge names, endings).
Engine keys whose zh-TW text names a Taiwanese institution: `sim.action.nat.alert.desc, sim.action.nat.local.summit.desc,
sim.action.nat.ly.report.{name,desc}, sim.action.nat.budget.special.desc, sim.action.nat.supply.ration.desc,
sim.action.nat.supply.requisition.desc, sim.reason.need_legislature, sim.nat.meter.ly, sim.nat.news.operation_start,
sim.nat.news.session, sim.nat.news.special_budget, sim.nat.news.county_preempt, sim.nat.adv.county_surge,
sim.nat.adv.confidence_low, sim.censure.no_confidence, sim.ending.nat_overrun.epilogue, sim.ending.nat_split.epilogue,
sim.ending.nat_no_confidence.{epilogue,hint}` and the built-in events `sim.ev.nat_*` (drop those with
`nationalCore: false`, or all built-in events with `coreEvents: false`).

**Governance models** (`sim.GOVERNANCE[id]`; `config.governance` overrides the FocusDef; stored as `state.nat.gov`,
absent = `central`, which is exactly the Taiwan behaviour):

| id | how an alert order becomes measures | numbers |
|---|---|---|
| `central` | the centre orders, regions comply after an acknowledgement delay that grows as `local` falls | enforce ×1 |
| `request` | measures are requests without penalties: issued fast, little resentment, but they bind less; trust in the regions drifts up while they are in force | enforce ×0.62, delay ×0.4, cost of overshooting ×0.4, `local`/`ly` losses ×0.7/×0.8 |
| `devolved` | each region rolls whether to follow an upward order: chance = 0.2 + 0.7·local/100 − 0.35·(align − 0.5) + 0.3 if its own numbers justify the level, +0.12 per week waiting. Decliners keep the request pending and reconsider weekly | enforce ×0.95, pre-emption cost ×0.4 |
| `federal` | the centre only recommends. States take up a recommendation on their own politics (chance falls with `align`), tighten on their own numbers (cautious states first) and relax early when they see no reason (reluctant states first), at no political cost to the centre | enforce ×0.9, `local` losses ×0.5 |
| `citystate` | orders are in force the same day and bind hard; overshooting costs more, and trust erodes slowly under level ≥ 2 | enforce ×1.12, delay 0, overshoot ×1.4, `ly`/`local` losses ×0.5 |

Easing is always taken up at once. `applyAction({type:'nat.alert'})` returns `{ ackDays, lastToAcknowledge, adopted,
declined: [regionIds] }` under `devolved`/`federal`. News: `sim.gov.news.{declined,adopt,own,ease}`; counters in
`state.flags`: `gov.declined, gov.adopt, gov.own, gov.ease` (usable in event conditions). With a single unit use
`central`, `request` or `citystate` (under the other two the one unit simply refuses now and then).
Display strings: `sim.gov.model.<id>.{name,desc}`.

**View / summary additions** (national games, Taiwan included):

- `view.national.focus = { id, name, units, labels, pack }`
- `view.national.governance = { id, adopt: 'order'|'roll'|'own', enforce, binding }`
- `view.national.per100k = { cases, deaths, newCases7, newDeaths7, hospitalised }` (reported figures; `summary.national.deathsPerMillion` already existed)
- `view.national.counties[].asked`: the level the centre has asked for and the region has not (yet) taken up; `.alignment` now honours `align`
- `view.keyMap`, `summary.governance`

### 17.2 Animal reservoirs, long incubation, look-back, iatrogenic route

A new process kind (§14.4) for agents that live in animals. It is abstract and host-agnostic: the scenario supplies the
numbers, the engine knows nothing about any particular agent.

```js
processes: [{ kind: 'reservoir', host: 'cervid',            // label only: cervid|avian|swine|bovine|bat|rodent|camelid|mink (else "animals")
  nodes: [{ id: 'US-MW', w: 3 }, { id: 'CAN', w: 1 }],      // where the animals are; w = relative size of the human–animal interface
  prev0: 0.04,                                               // initial prevalence: number (in the heaviest node), array (node order), or {nodeId: p}
  growth: 0.004, cap: 0.5,                                   // logistic growth of prevalence per day, ceiling
  spread: 0.0006,                                            // per-day pull of each node towards the weighted mean (geographic spread)
  rate: 1.2,                                                 // human infections per day at prevalence 1, all exposure open (× node share)
  exposure: { hunt: 0.5, food: 0.4, occ: 0.1, env: 0 },      // shares of the exposure channels
  iatrogenic: 0.0005,                                        // new infections per infected-but-unrecognised person per day (0 = no such route)
  harvest: 0.3,                                              // how much hunting/harvest holds prevalence down (matters when it is banned)
  vaccine: false,                                            // is an animal vaccine available (poultry: true)
  season: { amp, peak }, from, until, strain }]
```

Fast hosts (poultry, pigs) are the same model with `growth` ≈ 0.05–0.1. Dynamics run in both world lines; the levers act
on the main line only, so the shadow is "nobody intervened".

**Levers** (actions of category `reservoir`, present only when the scenario has a reservoir; `sim.RSV_LEVERS` gives the
maximum level of each; state in `state.rsv`, mirrored as numeric flags `rsv.<lever>`):

| action | effect | price |
|---|---|---|
| `rsv.test {level 0–3}` | surveillance: a weekly prevalence estimate with a range that narrows with the level (none at level 0 unless prevalence passes ~12%: die-offs). Level ≥ 2 makes removal 30% more effective and avoids scattering animals | funds |
| `rsv.cull {level 0–2}` | removal at 0.9 / 1.8 × the growth rate; level 2 also manages the zone (environmental exposure ×0.7) | confidence and `local` every week; without level-2 testing or a movement ban, spread ×1.3 (perturbation) |
| `rsv.move {on}` | movement ban: geographic spread ×0.15 | local economy, `local` |
| `rsv.advise {level 0–2}` | advisory: hunting/handling and food exposure down by up to 45% / 50% × a trust-dependent compliance; level 2 adds protective equipment (occupational −60%) | funds |
| `rsv.ban {on}` | close the season and the market: hunting exposure ×0.35, food ×0.15 | confidence, local trust; prevalence grows `1 + harvest` times faster unless culling replaces the hunters |
| `rsv.iatro {level 0–2}` | instrument reprocessing / donor deferral: iatrogenic route ×0.4 / ×0.08, only in the commander's own territory in a national game | funds; level 2 drains `supply` |
| `rsv.vax {on}` | animal vaccination (only if `vaccine: true`): growth ×0.4 | surveillance reads 25% low with a wider range; solidarity (trade) |
| `rsv.lookback` | look-back case finding, see below (cooldown 45 days) | funds |

The existing `process` effect of the events DSL (`{op:'process', k, mul}`) multiplies the spillover of process `k`, so
story events can open or close exposure as well.

**Long incubation.** `latent`, `incub`, `infectious`, `serial` now accept up to 2000 days (`preDays` up to 1500). When
`latent + infectious > 120` travellers are relocated instead of seeding a new infection at the destination, so an agent
that does not spread between people does not multiply by travel. A recognised case then lags infection by a year or
more: the reported series stays empty while people are already infected.

**Look-back.** `rsv.lookback` re-reads past records: a share (40% + 10% per testing level, +15% with a diagnostic) of the
symptomatic cases and deaths that were never reported enters the reported series at once, the outbreak counts as
detected if it was not, and `sim.rsv.news.lookback {cases, deaths, days}` says how far back the first infection lies.
`view.reservoir.lookback = { day, runs, cases, deaths, earliestInfectionDay }`.

**What the commander sees**: `view.reservoir = { items: [{ k, host, hostKey, animalVaccine, iatrogenicRoute, estimate:
{ prevalence, low, high, day, ageDays } | null }], levers, leverMax, foundDay, lookback }`. The true prevalence is never
in the view. News: `sim.rsv.news.{found,rising,cleared,lookback,lookback_none}`. Flags for story content (updated weekly):
`rsv.found, rsv.cleared, rsv.prev` (estimated %, 0 = unknown), `rsv.look, rsv.look_cases`; director-only truth:
`rsv.truth` (%), `rsv.spill`, `rsv.iat`. Debrief: `summary.reservoir = { actual, counterfactual: { peakPrevalence,
finalPrevalence, spillover, iatrogenic }, lookback, foundDay }`. A game with a live reservoir does not end as "extinct"
while animals still carry the agent.

### 17.3 Handoff

```js
const handoff = sim.exportHandoff(abroadState, abroadWorld, { target: 'TWN', route: 'product', quality: intel / 100,
  seeds: { fixed: [{ county: 'TW-TPE', n: 2, day: 10 }], jitter: 3 }, flags: { lots_shared: 1 } });
// store / transmit as JSON; on the way back in:
const r = sim.validateHandoff(JSON.parse(text));                  // { ok, errors, handoff } — strict, size-limited, never executed
const tw = sim.createGame(taiwanWorld, { mode: 'national', home: 'TWN', seed, handoff: r.handoff, ...taiwanPackConfig });
```

**`exportHandoff(state, world, opts?)`** works on a running or finished game, global or focus. Options:

| option | default |
|---|---|
| `target` | `'TWN'`: used only to size the default importation pattern from today's prevalence and links |
| `route` | kind or `{ kind, weights }`. Kinds: `air, sea, fishing, coldchain, product, mixed`; each has default weights over the entry kinds `airport, seaport, fishing, coldchain`. Default `air`, or `coldchain` if the scenario has a reservoir |
| `seeds` | `{ arrivals (1–24), mean, k, max, window: [from, to], jitter, fixed }`. Defaults: `arrivals` = expected infected travellers over the window + 1, `mean` ≥ 1, `k` = the scenario's dispersion, window days 2–16. `fixed: [{ node\|county, n, day? }]` names places and sizes outright (only the day wobbles by ±`jitter`) |
| `quality` | 0..1 information quality; default derived from what the exporting game established (detected, diagnostic, agent identified, credibility, routes known, openness of the origin country) |
| `flags` | extra numeric flags; flags under the game's `flagPrefix`, `rsv.*` and `gov.*` are carried automatically |

**The object** (plain JSON, a few kB; `format: 'mystic-handoff'`, `version: 1`):

```
{ format, version, seed, from, origin, day, dateISO,
  pathogen: { scenarioId, def | null,              // custom scenarios travel as a full ScenarioDef, re-based to the handoff day
              known: { identified, dx, vaccine, treatment, r0, incubation, cfr, routes },   // booleans / knowledge 0..1
              unknown: [ 'agent'|'r0'|'incubation'|'cfr'|'routes'|'diagnostic'|'vaccine'|'treatment'|'reservoir'|'iatrogenic' ] },
  world: { fields: ['cum','E','I','H','R','D','rc','rd','V','r7','d7','t7'], countries: { iso3: [...] }, totals, affected },
  route: { kind, weights }, seeds, info: { quality, detected, importsPerDay },
  reservoir: { levers, found } | null, flags, ending }
```

Sub-national units fold into their country (rows, process nodes, reservoir prevalence), so the object does not depend
on the exporting world's regions. In the scenario def, finished releases and vehicles are dropped, the rest is shifted to
the new day zero, and reservoirs carry today's prevalence as `prev0: {nodeId: p}`.

**`createGame(world, { handoff })`** (throws `bad_config` with the validation errors):

- **Pathogen**: `handoff.pathogen.def` (or the stock `scenarioId`) unless the config names its own `scenario` /
  `scenarioId`, which wins (a Taiwan ruleset may substitute its own def). No fresh emergence: `seedInf` and `preDays` are zero.
- **World**: every foreign country starts from its summary row (compartments, reported series, weekly averages) and
  simply continues. Countries the receiving world lacks are skipped (see `withCountry`). Whatever the exporting game had
  in the home country is ignored: the planned arrivals are the home seeds, so hand off before the agent is established there.
- **Calendar**: `startISO` defaults to `handoff.dateISO`.
- **Arrivals** (national games): `seeds.arrivals` introductions, each with a day in the window, an entry kind drawn from
  the route weights, a port of that kind from `world.national.ports` (weighted by `arrivals`; `coldchain` falls back to
  venues of kind `coldchain`/`market`, then seaports), and a size (heavy-tailed for low `k`). Deterministic in
  (game seed, handoff). In Taiwan: `air` → Taoyuan/Kaohsiung/Songshan/Taichung, `sea` → Keelung/Kaohsiung/Taichung,
  `fishing` → Donggang (Pingtung)/Nanfang'ao (Yilan), `coldchain` → the market venue until the Taiwan table lists cold-chain hubs.
- **Detection at entry**: each arrival is found with probability (0.08 + 0.75·quality) × (1 with a diagnostic, else 0.55).
  Found arrivals are isolated (15% leak), reported as imported cases with `sim.ho.news.caught`, and mark the outbreak as
  detected. The others seed silently.
- **Knowledge**: the commander inherits `known` scaled by `quality` (routes capped below "established": that is confirmed
  locally); a known agent is identified within days. A day-0 briefing item `sim.ho.news.briefing` states the situation abroad.
- **Reservoir abroad**: if no reservoir node is at home, the exporting country's levers stay as they were in both world
  lines and the animal levers answer `sim.reason.no_authority`; `rsv.iatro` and `rsv.lookback` remain the commander's.
- **Flags**: every carried flag as `ho.<name>`, plus `ho.active, ho.day, ho.quality` (0–100), `ho.detected`,
  `ho.route.<kind>`, `ho.unknown.<item>`, and during play `ho.caught`, `ho.missed`.

`view.handoff = { from, origin, sourceDay, dateISO, route: { kind, key, weights }, information: { quality, band, key,
detectedAbroad }, known, unknown: [{ id, key }], worldAtHandoff, intercepted: [{ day, node, ci, port, kind, n }],
interceptedCount, endingAbroad }` never lists silent arrivals; `summary.handoff` lists the whole plan. State lives in
`state.handoff` and is validated on load like the rest of the save. Display keys: `sim.ho.route.*`, `sim.ho.entry.*`,
`sim.ho.quality.{low,mid,high}`, `sim.ho.unknown.*`.

A pack that resolves its own handoff (arrival day, seeds per county, intel) passes the result through `opts`:
`seeds.fixed` + `window`/`jitter` for the seeds, `quality: intel / 100`, `route.kind`, and its Taiwan-side meters,
surveillance levels and flags through the ordinary `start` block of the receiving config.

### 17.4 Follow-ups

- **Narration text from saves.** On load, every `outbox` and `timeline` entry is checked: message keys must look like
  i18n keys, parameter names like identifiers, parameter values must be numbers, `@key` references, or short plain strings /
  `{zh,en,ja}` names without `<`, `>` or control characters; gauge names likewise. A save that fails is rejected
  (`sim.save.invalid`). The UI must still render all text as text.
- **Significance of the counterfactual.** `summary.counterfactual` gains `significant` (false for `noise` and `identical`)
  and `readoutKey` (`sim.cf.verdict.<verdict>`; `noise` is the neutral "on a par with no response" line). The same is
  available during play as `view.counterfactual = { verdict, significant, readoutKey, tolerance, forked }`, so the HUD can
  show the neutral readout instead of a number whenever `significant` is false.
- A scenario def that gives `catDeaths` without `deathRef` now gets a derived `deathRef` (such games could not be saved).

## 18 Since round 6: consistency

### 18.1 Endings that fit the toll

- **Bands.** `DEATH_BANDS = [10, 100, 1000, 10000]` deaths per million of the commander's population (home territory in a
  national game, the world otherwise); `deathBand(dpm)` → 0 minimal, 1 limited, 2 serious, 3 severe, 4 catastrophic.
- **Rule** — `endingAllowed(def, { deathsPerMillion, trust, trigger })`, applied to built-in, national and pack endings
  (`extraEndings`) alike before one is chosen:

  | tone / id | may close the run only if |
  |---|---|
  | triumphant | < 1,000 per million and trust ≥ 0.25 |
  | bittersweet | < 10,000 per million |
  | catastrophic | ≥ 100 per million, or the trigger is `collapse` (the health system itself failed) |
  | id `catastrophe` | ≥ 10,000 per million |

  A loss trigger still only earns a dark tone (or `vindicated`). Information endings (`phantom_*`) and `record_ends` are
  outside the rule. `allowedEndings(ctx, national?)` lists the permitted ids (used by the table test).
- **New ending `overwhelmed`** (grim, outcome `catastrophe`, in `INFO_ENDINGS` so catalogs keyed on `ENDINGS` are
  unchanged): the death limit was passed, but not on the scale the `catastrophe` text describes. A built-in ending the
  rule forbids is replaced by its nearest neighbour (`catastrophe`/`system_collapse` → `overwhelmed`, triumphant →
  `hard_won`/`coexistence`, bittersweet at band 4 → `pyrrhic`/`stalemate`). A forbidden pack ending is skipped and the
  next one that matches is taken.
- **The death limit is never silent.** `view.limits.deathLimit` (`null` in a replay) is the toll that ends the game as
  lost (`deathLimit(state)`: scenario figure × difficulty; in a national game the home share of it, never less than 500 deaths nor less than 100 per million — a death-limit loss needs at least a *serious* toll; saves keep the limit they were created with). Alerts
  `sim.warn.death_limit` `{pct, limit}` (`ev.warn = 'death_limit'`) are sent at 50% and 80%.
- **`summary.endTrigger = { id, key, params, loss, early }`** (also `endTrigger(state, world)`; `null` while the game
  runs). `key` is `sim.trigger.<id>` for every id in `TRIGGER_KEYS`; `params` always has `day`, and by trigger:
  `catastrophe {deaths, limit, perMillion}`, `collapse {days, share}`, `ruin|fractured|no_confidence|split|timeout {days}`.
  `loss` = a loss trigger; `early` = ended before the term. `summary.magnitude = { deaths, population, deathsPerMillion,
  band, trust }`.
- **Goals and lost runs.** When the run ends on a loss trigger or with outcome `catastrophe` / `mandate_lost`, a standing
  (`fixed`) objective is booked as achieved only if its `done` condition really holds; `atDeadline: 'done'` no longer
  counts. Nothing changes for runs that are not lost.

### 18.2 Variety and pacing

- **`pace.hasten(state, days)`**, **`pace.defer(state, days)`**, **`pace.next(state)`** → `{ day, inDays, lastCategory }`.
  Hasten never moves the slot before tomorrow; defer at most 90 days out; `days` is clamped to 0..60. No randomness is
  consumed, so a director may call them freely. Do not write `state.events.nextAt` any more.
- **Rotation (built in, optional slot only; scripted, queued and `triggerEvent` beats are untouched):**
  1. never the category of the previous optional decision while an entry of another category is eligible;
  2. no category holds more than `CATEGORY_CAP` = one third of a draw (one half when only two categories are eligible),
     however many entries it has; categories under the cap keep the weights their pack gave them;
  3. `config.recentEvents: string[]` (≤ 400 ids; the host passes the decisions of the player's last runs): those are a
     quarter as likely while a fresh one is eligible. Same seed + same list = same game.
  The Taiwan pack went from about two thirds `frontline` to about a fifth, with no back-to-back repeats in the optional
  slot. State: `state.events.{lastCat, recent, holdUntil}` (validated on load).
- **`pace.hold(state, days)`** (1..14): nothing new is raised until the hold is over — due follow-ups (chained and
  engine-queued beats such as `voc`) wait together with the optional slot and are raised afterwards; nothing is lost.
  This is the lever for a breather after a blocking screen: `defer` alone cannot move a follow-up. `pace.next()` reports
  `heldUntil`. Only events fired by the controller (`triggerEvent`) pass a hold; a hold cannot exceed 14 days.

### 18.3 Calendar-year gating

- The game's year is `gameYear(state)` (`era.year` in a history game, else the year of `startISO`); `view.limits.year`.
- **Actions**: `ActionDef.era = { from?, to? }` (years 1000..2200, validated; accepted in the draft shape too). Outside
  it the action is refused with `sim.reason.era_unavailable` and is **not listed** by `listActions` (it is, as
  unavailable, with `{ includeHidden: true }`). Descriptors carry `era`. Pack actions without `era` fall back on
  `ACTION_ERA`, keyed by the last id segment: `hotels, arrival_pcr, cold_chain, efence, footprints, sms_checkin,
  rapid_mass, mask_ration` from 2020, `cell_broadcast` 2016, `wastewater` 2015, `meme_team` 2010. This table is a stopgap:
  packs should state `era` on their rows.
- **Research**: `TECH_ERA` gives the first year of each technology (`vx.mrna` 2018, `vx.vector` 2010, `dig.tracing` 2015,
  `gen.seq` 1995, `dx.pcr` 1990, `vx.inact` 1936 …). Earlier than that it is absent from the `rd.start` options and from
  `view.tech`, cannot be started, and is not required as a prerequisite. `era.tech.deny` keeps working as before.

### 18.4 Voice

- `sim.news.ihr_notified` is no longer emitted when the first affected node is one of the home country's own units.
- `sim.news.objective_new|done|failed`: `params.title` is the objective's own `{zh,en,ja}` title when the def has one
  (pack objectives), else the `@key` reference as before.

### 18.5 What the result page shows

`summary.display = { endingId, titleKey, title?, tone, source, engineEndingId? }` is the one field for the headline.
In an ordinary game it repeats the ending (`source: 'ending'`). In a replay with a `historicalOutcome` it is the position
against the record (`source: 'record'`): `endingId` `hist.lower | hist.within | hist.higher | hist.nofigure | hist.lost`,
`titleKey` `sim.hist.end.<verdict>.title`, and `engineEndingId` keeps `record_ends`. `summary.historical.verdict` carries
the same word. The comparison is the debrief's: against `historicalOutcome.band {low, high, count?: 'reported'}` when
given, else `mine < low × 0.8` → lower, `mine > high × 1.25` → higher (`low`/`high` default to `deaths`); home figures in
a national replay; `lost` when command was withdrawn before the last recorded day.

### 18.6 Grade

`score = Σ weightᵢ·valueᵢ over the TESTED parts (weights renormalised) × tone multiplier` (with a board: 85% of that
plus 15 × calibration, as before). `GRADE_WEIGHTS = { lives .35, speed .13, economy .14, trust .10, equity .10,
credibility .08, objectives .10 }`. A part is left out when the run could not test it:

| part | untested when |
|---|---|
| lives | there is no pathogen (`absent`) |
| speed | no pathogen; or an investigation pack in global mode (the script sets the detection clock) |
| equity | no vaccine existed at any point (none licensed, none developed) |
| objectives | none was settled |

In a no-pathogen information emergency `narrative` (peak reach of the story and harm done) takes the weight of `lives`.
`summary.gradeParts = [{ id, labelKey, value, tested, weight }]` (weights sum to 1 over the tested parts; `calibration`
is listed with 0.15 when there is a board). `summary.components` is unchanged for existing readers, but a UI should draw
its rows from `gradeParts` and hide those with `tested: false`. When the counterfactual toll is small (≤ 200 globally,
≤ 50 at home) `lives` no longer falls off a cliff: a handful of extra deaths (20 / 5) is noise, and beyond that the value
fades linearly instead of dropping to zero.

`config.coreObjectives: false` turns the built-in rolling goals off. It is the default for an investigation pack (a
board together with `coreEvents: false`); pass `true` to keep them.

---

## 19 Genomic analysis (round 7)

`state.gen` is created for every game (`config.genomics: false` leaves it out). It holds the true lineage tree, the
sequenced samples, the public-database composition and the interpretation the player has signed; it keeps its own
PRNG stream, so it shifts no other draw. The model, the clock rates and their sources are in **docs/GENOMICS.md**.

**Actions** (category `genomics`, era-gated from 1995): `gen.run` (`country`, `src`: `case|animal|env`), `gen.match`,
`gen.clean`, `gen.share`, `gen.call` (`call`: `chain|spill|import|hold`). Extra reasons: `sim.reason.no_cases`,
`no_sequences`, `needs_programme`.

**View**: `view.genomics = { programme, clock, genomeLength, running: [{ id, ci, src, due, daysLeft, n }],
samples: [{ id, ci, country, src, day, partial }], pairs: [{ a, b, snp, partial, sameNode, animal }], closest, widest,
spread: 'tight'|'near'|'wide', divergence: { years, lo, hi, rate, rateLo, rateHi, r2, clean } | null, nearest,
db: { total, clean, shared, regions: [{ region, n, share }] }, match: { pct, snp, region, records, homeRegion,
homeRecords, thin, recomb, day } | null, recombinationFlag, call: { call, day, daysLeft } | null, calls, wrongCalls }`.
It never contains the true tree or the answer.

**Effects of a signed reading** (60 days, while it is right): `chain` → tracing and IPC in affected nodes; `spill` →
ascertainment around the animal source, sharper animal-surveillance estimates (flag `gen.oneHealth`), progress on
`oh.source`; `import` → border screening efficacy and entry ascertainment. A wrong reading costs credibility and
raises the infodemic; naming a country also costs the relationship and solidarity. Flags: `gen.first`, `gen.clean`,
`gen.shared`, `gen.chain|spill|import`, `gen.named`, `gen.oneHealth`.

**Decision events**: `gen_headline` (the similarity figure reaches the newsroom) and `gen_release` (another
laboratory asks for the sequences).

**Debrief**: `summary.genomics = { clock, trueRate, sequenced, shared, cleaned, calls, wrongCalls, lastCall, truth,
lineages, introductions }` — `truth` is the reading that was actually correct.
