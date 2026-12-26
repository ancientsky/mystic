# Cinematics and meta layer: integration notes

`createCine(app)` and `createMeta(app)` follow DESIGN.md §7. This page lists what other layers may call.

## Cutscenes: `app.cine`

| Call | Meaning |
|---|---|
| `has(id)` | is there a scene for this id? Always ask first; an unknown id is never an error |
| `await play(id, ctx)` | plays it; resolves when it has ended or was skipped. Camera, input, music, channels and grade are restored |
| `ids()` | all known ids |

Scenes besides the cue ids listed below: `intro` · `briefing` · `credits` · `first-case` · `spread-intl` · `pheic` · `variant` · `vaccine-approved` · `milestone:<name>` ·
`ending:<endingId>` (needs `ctx.summary`) · `epilogue:<endingId>` (campaigns, below).

### `epilogue:<endingId>`: a 30–45 s scene for campaigns that show their own debrief
Two shots and a title. It says nothing that the debrief text is there to reveal, so play it **before** the debrief:

```js
const id = `epilogue:${model.endingId}`;
if (app.cine?.has(id)) await app.cine.play(id, { title: model.title, tone: model.tone, days: model.days, year, lat, lon, summary });
```

Every field is optional. `title` may be a string or `{ zh, en, ja }`. `year`, `lat` and `lon` matter for history scenarios: they choose
the period look and the place. Known ids: UNKNOWN `e.*` (17), PHANTOM `e.*` (23), history `hist.lower|within|higher|nofigure|lost`,
Taiwan `tw.end.*` and `nat_*` (these use the short cut of the full ending). Never put player-typed text in `ctx`.

**Which epilogues have been looked at.** "Seen" means rendered in a browser and checked on a contact sheet (zh-TW, medium tier). Tests
compile every id in three languages.

| | Seen | Compiled only |
|---|---|---|
| UNKNOWN and PHANTOM `e.*` (40) | all 40, sampled at four moments or more | – |
| History `hist.*` (5) | all 5, with a made-up title | each one with its real year and title |
| Taiwan `tw.end.*` (12) | all 12, without a run's summary | – |
| `nat_*` | `nat_burnout`, `nat_long_grind`, `nat_overrun` | the rest; most share a picture with a `tw.end.*` ending |

An `e.*` scene set "at the desk" looks at the place the run in `summary` hurt most, else at `lat, lon`, else at Taiwan.

### Cue ids for the feature-length structure

All of them are ordinary ids for `cine.play(id, ctx)` and for `queue.beat({ id, ctx: { … } })`. Every `ctx` field is optional. A country is an
ISO3 id (`ci: 'ITA'`) or a country index.

| Cue id | Length | `ctx` | Who calls it, and when |
|---|---|---|---|
| `opening:global` | 62 s | – | nobody: the first `play('briefing')` of a global game runs it once |
| `opening:unknown` `opening:phantom` `opening:taiwan` | 54–67 s | – | campaign, before its first beat |
| `opening:abroad` | 48–65 s | `lat, lon` (or `cc`), `title, year, country` | abroad campaign, before phase 1. Six cities at one moment, the story's country last; a gate; one line that bends to Taiwan |
| `act:abroad-2` … `-4` | 9–14 s | `n, title, cc` (or `lat, lon`) | abroad campaign, at its acts. Claims nothing about the course of the epidemic |
| `act:abroad-handoff` | 22–38 s | `title, country, cc, from: { lat, lon, name }, kind, engineKind, port, dateISO, season` | abroad campaign, between the phases. `kind` is the pack's `route.kind`: it picks aircraft, ship, birds or crate, the road and the entry point. Without coordinates it starts from the country, by air |
| `set:abroad-jp\|kr\|ph\|sg\|us\|uk` | 8–10 s | `lat, lon, title, sub` | abroad campaign, optional: one light and one room tone per country |
| `opening:history` | 56 s | `year, lat, lon, title` | campaign, before the briefing of a history scenario |
| `postcredits:global` | 18–21 s | – | nobody: runs once after the first after-action review |
| `postcredits:unknown\|phantom\|taiwan\|history` | 18–21 s | – | campaign, after its debrief |
| `act:1` … `act:4`, `act:<any key>` | 9–30 s | `title, sub, route: [ids], decisions, line, view` | director (`act:2`–`4`); campaigns at their own act breaks |
| `set:first-case` `set:first-spread` | 13 s | `ci, from, to, day, startISO` | these are the classic `first-case` and `spread-intl` scenes under a set-piece name |
| `set:collapse` | 26 s | `ci, day, startISO` | same scene as `milestone:health-collapse`: a hospital district loses its mains ward by ward, then a corridor of doors |
| `set:first-death` | 31 s | `ci, day` | director (`milestone: first_death`) |
| `set:local-case` | 16 s | `ci` or `lat, lon` | director (`first_local_case`); Taiwan |
| `set:lockdown-night` | 17 s | `ci, day` | director (`lockdown_on`) |
| `set:first-shipment` | 16 s | `from, day` | director (first doses) |
| `set:peak` `set:turn` | 14–15 s | `view` | director (`cueForDay`) |
| `set:whistleblower` | 20 s | – | director (cover-up found); UNKNOWN |
| `set:hijacked-site` `set:real-cases` | 18–25 s | `ci` or `lat, lon` | Phantom |
| `set:reveal` | 15 s | – | UNKNOWN, right before the reveal beat. It names nothing |
| `set:press-1400` `set:typhoon` | 18–28 s | – | Taiwan: daily press conference (first one, or a decisive one); landfall |
| `set:night-shift` | 21 s | `centre: { zh, en, ja }` | Taiwan: a regional centre works through the night |
| `recap` | 30–50 s | `reel` or `summary` | career screen and after-action review. A national run is cut on the Taiwan table (counties), a run that never left one country indoors |

Rules that `play` applies by itself, so callers need no bookkeeping:

- `set:*` and `act:*` play at most once per run. `ctx.manual` or `ctx.gallery` lifts this.
- `opening:*` and `postcredits:*` play once per career when they come through a queue or with `ctx.once`.
- With the frequency at `essential`, openings, post-credits, act breaks and all sets except `first-case`, `first-death`, `local-case`,
  `real-cases` and `reveal` are skipped.
- A dropped scene resolves at once, like an unknown id.

**Director in story campaigns.** The global game asks the director itself. A campaign that owns its ending has to ask:

```js
const cue = app.cine.cueForEvent(ev, view) ?? null;       // for every SimEvent, in order
const daily = app.cine.cueForDay(day, view) ?? null;      // once per day
if (cue) ctx.queue.beat({ id: cue.id, ctx: cue.ctx });
```

**What a story campaign may borrow.** `app.cine.fits(campaignId, cue)` is true when a stock scene claims nothing that campaign hides or does not have. As a
plugin's filter: `cineFilter: (cue) => app.cine.fits('abroad', cue)` (allows `set:first-death`, `set:peak`, `set:turn`).

**Frequency.** `app.meta.cineFrequency.get() / set('full' | 'reduced' | 'essential')`. The theatre screen has the control. A setting with the
key `cineFrequency` wins as soon as `src/core/settings.js` defines one. Weeks of quiet before a minor scene: 4, 10, never.

**Reels.** `reelOf(summary, { route, camp })` in `src/cine/reel.js` makes the compact record from which a trailer is cut: ids and numbers, no
typed text. Global runs are stored automatically (latest 12). A campaign stores one with `app.meta.addReel(reelOf(summary, { camp: 'taiwan', route: app.cine.routeSoFar() }))`.

**Theatre.** Router screen `theatre`, also a tab of the career screen.

### People on screen
`src/cine/people.js` draws people as cut paper against light: `queue`, `scooter`, `vigil`, `podium`, `morning`, `gate`. Use them as an insert:
`cue(0, 'insert', { kind: 'vigil', size: 'full', data: { still: 18 } })` over `black: 0.96` (and set `black` again in the next beat: it carries over).
The rules: backs and hands, never a face; never a patient, a body or a body bag; no real person, uniform badge, airline or brand; nobody stands in a row
like a chart; the light comes from behind and there is always one thing that is not work (a child at the glass, breakfast on a scooter). `still` is the
second at which reduced motion holds the picture. `src/cine/ways.js` draws a road over the globe: `way { pts, project, kind, secs, wait, from, to }`.

### Writing a scene
A script is `{ id, beats: [{ shots, lines, cues, min, lead, tail, sync, …shorthand }] }`; see `src/cine/timeline.js` for the shorthand and
`src/cine/score.js` for `bars(theme, n)`. Cuts wait up to 2.4 s for the next bar line (`sync: false` cuts at once).
`score: [theme, form, intensity, fallbackMood]` plays a theme from bar 1. It uses `audio._debug.engine.music.playCue` when that exists
and falls back to `setMusicState`.

More shorthand: `aspect` (`scope`, `flat`, `open`), `theater` (cut to the Taiwan table; skipped where it is not available), `sweep` (the
sun moves), `leak`, `fx` (nightFill, haze, grain … and grid, borders), `transits` (arcs that fly once), `channels`, `handheld`. More cues:
`card` (name card), `inter` (intertitle), `insert` (drawn pictures: `src/cine/pictures.js`), `ignite` (counties light up north to south),
`countyFocus`, `pulse`. Camera moves with names are in `src/cine/moves.js`: `orbital crane dolly topdown held whip route table tableWide`.
Reduced motion turns every shot into a held frame and keeps texts and pictures. The low tier drops leaks and most transit arcs.

## Meta: `app.meta`

| Member | Meaning |
|---|---|
| `tip()` | next one-liner `{ key, kind: 'fact'\|'room'\|'meme' }`, facts and jokes in turn. Show `t(key)` on any waiting screen |
| `meme` | `{ available(), unlocked(), enabled(), set(bool), isMemeRun(config), isMemeDay(iso), descriptor() }`; bus event `meta:meme { on }` |
| `grant(ctx)` | judge achievements that need no finished run |
| `cineFrequency` | `{ get(), set(v) }`, see above |
| `addReel(reel)` | store a run's trailer |
| `eggs` | `{ toggleCrt() }` |

**Meme mode.** The rule changes come from `MEME_MUTATOR` / `withMemeMode` in `src/data/events`. A meme run carries a `MEME-…` seed, or the
seed of a meme daily (1 April; the 15th of May, June, July and August, UTC). Those runs are marked `meme: 1` in the log. They earn a small flat XP and meme
medals only, and stay out of the leaderboard, endings, victories and statistics. A meme daily does count for the daily calendar and its streak.
Campaigns are never affected.

**Humour rule.** The joke is on the office. `lightEnough(summary)` in `src/meta/awards.js` says whether a run may be joked about at all:
never after a grim or catastrophic ending, from 100,000 deaths up, or when the response did harm. In national runs the limit is 40 deaths per
million at home. The awards strip and the headline picture follow the same rule, also after a meme run. Headlines never mention deaths.
