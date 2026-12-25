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
