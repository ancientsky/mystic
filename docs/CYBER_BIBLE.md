# 「幽靈疫情」 / PHANTOM OUTBREAK / 「幻影のアウトブレイク」 — Campaign Bible

Hybrid-threat campaign for MYSTIC: Outbreak Command. Data: `src/data/cyber/**`. Tests: `tests/cyber/*.test.mjs`.
Sister documents: `DESIGN.md` (§2, §4, §7 binding), `CASEFILE_SCHEMA.md` (binding), `SIM_API.md`, `MYSTERY_BIBLE.md`
(the Evidence Board this campaign extends), `TAIWAN_BIBLE.md`.

> **What this is.** A defender-side crisis-management story, set in an obviously fictional exercise in November
> 2033. A false outbreak ("白霧熱 / Whitefog fever", tag HV-33) spreads through social media and compromised
> official channels while a wave of cyber incidents degrades the systems a health authority uses to know what is
> true. The player commands the public-health response.
>
> **What this is not.** It is not about attacking anything. Nothing in the pack describes how an intrusion, a
> defacement, a forgery or an influence operation is carried out. Attacks appear only as a commander would meet them
> in a situation report: *what is down, what is untrustworthy, what the cyber team says and how sure they are*.
> §12 lists the content rules; `tests/cyber/campaign.test.mjs` enforces a vocabulary guard.

---

## 1. Premise and tone

At 04:12 an alert that nobody issued appears on two genuine websites: the international health agency's outbreak
page and the national authority's. Within three minutes it is on Threads, X, Facebook, Instagram and in the LINE
groups of half a country. For the next twenty-one days the commander does not know which system is telling the
truth. Somewhere inside the noise there may be nothing at all, or eleven real patients.

**The question the campaign asks is not "is it real?" It is "how would you know, and what may you say before you
do?"** The hoax is the easy half. The hard half is that the tools for checking the hoax (the reporting system, the
laboratory system, the official website, the alert channel) are themselves suspects.

Tone: **paranoid techno-thriller with procedural restraint.** No hackers in hoodies, no green rain of code, no
villain monologue. The dread comes from ordinary things behaving slightly wrongly: a curve with no incubation
period, fourteen laboratory results that agree to the second decimal place, a fax machine that is suddenly the most
trustworthy device in the building. People speak in the flat language of duty officers. Confidence levels are said
aloud ("no evidence of intrusion; confidence: low"). The heroes are a telephone tree, a paper ledger, a courier
with a cool box and a regional-centre investigator knocking on twelve doors.

Three rules of tone that the writing keeps:

1. **Nobody is stupid.** The people who share the rumour are frightened relatives, not fools. The platform liaison
   has rules, lawyers and a queue. The minister needs a sentence for the two o'clock briefing and is right to.
2. **Attribution stays uncertain.** Threat actors carry fictional designations (GLASS MONSOON, PAPER LANTERN,
   CHORUS). No real state or group is ever named. The cyber team never says more than "moderate confidence", and
   the one ending in which the player names a culprit in public and is wrong is among the worst in the game.
3. **The hoax hurts real people even when no one is ill.** Seventeen poisonings from a "prevention kit". A crowd
   outside a migrant-worker dormitory. An emergency department full of the worried well while a real stroke waits.

Play time 50–80 minutes. Two modes share one spine: **global** (the player sits at MYSTIC beside the international
agency's duty officer) and **Taiwan national** (the player is the 疾管署 commander working through the six 區管制
中心, the 22 local 衛生局, and the 數位發展部 / 資通安全署 / TWCERT/CC joint cell).

---

## 2. Structure

`ACTS` in `src/data/cyber/beats.js`. Sim days are campaign days; `START_ISO = 2033-11-07`.

| Act | Days | Title | What the player learns to do | Chapter(s) | Checkpoint |
|---|---|---|---|---|---|
| Prologue | 0 | 四點十二分 / 04:12 | Say a first sentence without knowing anything | ch1 | — |
| I | 0–2 | 兩條曲線 / Two Curves | Read the narrative curve against the epi curve | ch2 | act1 |
| II | 3–7 | 失明 / Blind | Run a response while systems go dark or lie | ch4 | act2 |
| III | 8–13 | 用腳 / On Foot | Verify by hand; find out what is real | ch3, ch5 | act3 |
| IV | 14–21 | 開口 / The Statement | Commit in public, with a confidence | ch6, ch7 | act4 |
| Epilogue | 56–60 | 第五十六天 / Day Fifty-Six | Live with what was said | — | reveal |

The sim runs continuously inside each act; Case File chapters pause it. At each act end the **checkpoint** settles
that act's responses against the hidden truth (without naming it), snapshots the Evidence Board, and fires a
**reversal** beat.

### Reversals (`REVERSALS`; every run gets at least four)

| # | Act | Name | What flips |
|---|---|---|---|
| R1 | I | 那是真的網站 / It is the real website | Not a lookalike: the alert stood on the authority's own page. No official channel can vouch for itself any more. |
| R2 | II | 數字在我們自己的系統裡 / The numbers are inside our own system | The hoax acquires official clothing: "cases" in the reporting system, positives in the laboratory system, or a ransom note where an outbreak was expected. |
| R3 | III | 其中一個是真的 / One of them is real | Somebody is really in hospital. A true case (C, D), a victim of the hoax itself (zero-pathogen truths), or a forged positive (G). |
| R4 | IV | 掌舵的手 / The hand on the tiller | Who was steering is not who Act I suggested: a contractor (E), a metric with no owner (F), a trading desk (B), or an aim opposite to the obvious (D, G, H). |
| R5 | Epilogue | 第五十六天 / Day fifty-six | A telephone call. In G a real outbreak; elsewhere a drill that tests whether the call-back habit survived. The player cannot tell which until it is answered. |

### Beats (`BEATS`, 12)

Each beat carries `shots[]` for `renderer.playShots`, a `music{mood,intensity}` pair, an ambience id, letterbox flag
and trilingual narration. The signature image is the **cold open**: the night side of the Earth, and points of
light that are *not* cities — handset screens waking, one by one, with no map pulse and no red. The threat has no
location. See §10 for the full cinematic request.

---

## 3. The hidden truth: eight variants

`TRUTH_VARIANTS` in `variants.js`; chosen by `logic.pickVariant(seed, { exclude })`. A truth is one option on each
of the four Board axes (§6.4). **The surface world is identical in all eight for the first act**: same alert, same
posts, same twelve incidents. What differs is each incident's hidden `nature` (attack / insider / organic /
accident / absent), the integrity schedule, the narrative parameters, which evidence exists, and what each response
is worth.

| | Code | Pathogen | Steered by | Aim | Data touched | Sim |
|---|---|---|---|---|---|---|
| A | HOLLOW 空殼 | none | state-grade actor | chaos | website only | no pathogen |
| B | SHORT SELL 放空 | none | criminal | money | reporting | no pathogen |
| C | NEEDLE 針 | **natural** | state-grade actor | chaos | reporting | H5 spillover, 11 cases, R≈0.6 |
| D | INVERSION 反相 | **suppressed** | state-grade actor | conceal | deleted | community spread, R≈2.1, hidden |
| E | INSIDE DOOR 內門 | none | insider | grievance | website only | no pathogen |
| F | NOBODY'S HAND 無人之手 | none | nobody | none | clean | no pathogen |
| G | CRY WOLF 狼來了 | none (then real, day 56) | state-grade actor | erode trust | laboratory | no pathogen; `late` outbreak |
| H | SMOKESCREEN 煙幕 | none | criminal | cover | multiple | no pathogen |

Each variant has ≥10 true clues and ≥9 red herrings (tests enforce ≥10 / ≥6). Surface evidence `ev.s.*` exists in
every world: it is a clue in some and a herring, with an authored `debunk`, in the others.

### A · HOLLOW — "There is no virus. The people who died were killed by the news."
- **Fingerprint.** "Cases" track posting volume with **zero lag** (r = 0.91): quieten the posts and tomorrow brings
  fewer cases. Line list: good-faith "suspected" reports, no shared exposure, no secondary cases, no serial
  interval, symptoms copied from the posts word for word. Cyber: only the public website and social accounts were
  touched; reporting and laboratory systems audit clean. Platform: the cluster posts in the same minute on four
  platforms and keeps no sleeping hours.
- **Decisive responses.** Out-of-band verification, sentinel roll-call, counter-messaging from a credible voice,
  authenticated messaging, protecting the blamed community. **Backfire:** restrictions, confirming, public
  attribution.
- **Herrings.** The old doctor's three chests (ordinary seasonal pneumonia), the market volume, the vendor notice.
- **Reveal.** The website was the whole operation. Everything after it was us.
- **Endings.** *No One Will Ever Know* (quiet win), *Empty Streets*, *The Name You Said*.

### B · SHORT SELL — "Panic is a commodity. Someone placed the orders before the first post."
- **Fingerprint.** Posting peaks fall forty minutes before each market open; the cluster goes quiet on day 12 by
  itself. "Confirmed" records arrive in batches: same minute, failing ID checksums, round ages, one facility code.
  The third post of every thread leads to the same handful of "prevention kit" shops.
- **Decisive.** Paper reconciliation of the reporting system, the financial and consumer regulators, the platform
  crisis channel, poison-centre warnings. **Backfire:** restrictions (the short pays out), confirming.
- **Reveal.** Trading volume in three listed firms the afternoon *before* the alert.
- **Endings.** *Closing the Position*, *Paid Twice*, *Empty Streets*.

### C · NEEDLE — "Two thousand three hundred false. Eleven true. The eleven looked least like news."
- **Fingerprint.** The big curve follows the posts. Plot eleven cases from one coastal township in Changhua alone
  and the shape changes: four, then a small wave 3–4 days later. The false records are too tidy; the true eleven
  are messy ("poultry line" handwritten under occupation, two shared addresses, onsets 3.5 days apart). The account
  cluster never once mentions that township.
- **Decisive.** Field verification, chain-of-custody testing, sentinel roll-call, an honest holding statement.
  **Backfire:** a fast flat denial, pausing automated alerts, restrictions.
- **The trap.** A flawless debunk is *correct about 2,300 records* and buries the eleven. This is the ending
  「漂亮的闢謠 / A Flawless Debunk」.
- **Endings.** *The Needle*, *The Eleventh Record*, *A Flawless Debunk*, *Right, and Unheard*.

### D · INVERSION — "They took a real outbreak and retouched it until it looked false."
- **Fingerprint.** Emergency syndromic counts and insurance claims double every six days **regardless of posting
  volume**, while "confirmed" in the system stays at zero. Negative reports carry issue times earlier than specimen
  receipt; real cases are flagged "duplicate" and merged out of existence. The audit record is blank for forty
  minutes at the same hour every night. The cluster's claims grow more absurd by the post — as though meant to be
  seen through.
- **Decisive.** Sentinel roll-call, paper reconciliation, chain-of-custody retest, an ally's independent test.
  **Backfire:** denial, pre-bunking "the hoax" (it inoculates people against the truth), pausing alerts.
- **Endings.** *Inversion*, *The Poisoned Well*, *A Flawless Debunk*, *Right, and Unheard*.

### E · INSIDE DOOR — "Nobody broke in. The door was opened from the inside."
- **Fingerprint.** The false alert went through the normal publishing workflow: office hours, a valid account, both
  approval steps. No trace of intrusion — and the alert is written in perfect house style. The earliest shares came
  not from automated accounts but from three small accounts only insiders would follow.
- **Decisive.** A quiet review of internal and contractor access, authenticated messaging. **Backfire:** public
  attribution (the player blames an outside actor for something a former contractor did), restrictions.
- **Endings.** *The Inside Door*, *The Name You Said*, *No One Will Ever Know*, *Empty Streets*.

### F · NOBODY'S HAND — "No hand behind it. Only programs told to make people stop scrolling."
- **Fingerprint.** The "defaced" page is the authority's own exercise template, left on a staging area with
  "EXERCISE EXERCISE EXERCISE" in grey type in the footer. Volume has no conductor: it **rises after every official
  denial**, because the denial becomes material. The accounts contradict and attack one another; they share no
  goal, only a metric.
- **Decisive.** "Do not feed it" (one bulletin a day at a fixed hour), pre-bunking, the platform channel, protecting
  people. **Theatre:** removals, legal orders, the cyber team. **Backfire:** flat denial, attribution.
- **Endings.** *Nobody's Hand*, *Feeding It*, *No One Will Ever Know*, *The Name You Said*, *Empty Streets*.

### G · CRY WOLF — "The purpose was to have you confirm, in your own voice, something false."
- **Fingerprint.** Fourteen positives in the laboratory system with identical Ct values to the second decimal, from
  specimens at five hospitals; the raw instrument files read negative. A partner agency's "confirmation" arrives
  from a lookalike address. The cluster keeps asking one question: "Why does the government still not dare to
  confirm it?" On day 15 the story flips to mocking "the fake outbreak the government itself confirmed".
- **Decisive.** Chain of custody, **call-back** to a number you already hold, holding statements, keeping alerts on.
  **Backfire:** confirming. **Day 56:** a real outbreak arrives; whether anyone listens depends on credibility.
- **Endings.** *The Second Time*, *Wolf*, *Your Signature*, *Empty Streets*.

### H · SMOKESCREEN — "The false outbreak was there to make everyone look one way."
- **Fingerprint.** Posting volume peaks on day 4, the night seven hospitals' systems lock at once; by day 9 the
  cluster packs up. What is abnormal is the query volume against the insurance database. The cluster picks out
  hospitals whose emergency departments are already crowded and sends the crowd to them.
- **Decisive.** Downtime procedures (paper), emergency diversion, joint command with the cyber team. **Backfire:**
  paying.
- **Endings.** *The Paper Held*, *Smokescreen*, *Empty Streets*.

---

## 4. Cast (14 principals; `cast.js`)

| id | Name | Role | Function in the story |
|---|---|---|---|
| mensah | 艾芙亞・門薩 Dr. Efua Mensah | Deputy IC, epidemic intelligence | The player's conscience about evidence grades |
| wei | 魏以珊 Wei Yi-shan | Cyber incident lead, joint cell (資通安全署 / TWCERT/CC) | Speaks only in confidence levels; never tells you who |
| park | 朴智媛 Park Ji-won | Platform trust-and-safety crisis liaison | A partner with rules, a queue and lawyers (POV of ch6) |
| hung | 洪郁婷 Hung Yu-ting | Field investigator, 中區管制中心 | Knocks on the doors (POV of ch3) |
| yeh | 葉明哲 Yeh Ming-che | Director, Changhua County Public Health Bureau | The paper ledger; friction and loyalty with the centre |
| su | 蘇芷寧 Su Chih-ning | Hospital CIO | Decides whether to pull the plug herself (POV of ch4) |
| ko | 柯乃文 Ko Nai-wen | Investigative reporter | Can be an ally or the person who prints your mistake |
| onodera | 小野寺遙 Dr. Haruka Onodera | Data scientist seconded from JIHS | Proves a curve has no memory (POV of ch2) |
| chien | 簡秀蘭 Minister Chien Hsiu-lan | Minister of Health and Welfare | Needs one sentence, now |
| pai | 白宗翰 Pai Tsung-han | Head of the spokesperson's office | The first sentence at 04:12 (POV of ch1) |
| chang | 張文雄 Dr. Chang Wen-hsiung | GP and sentinel physician | Has telephoned the authority four times in forty years |
| chung | 鍾雅筑 Chung Ya-chu | Director of a migrant-worker shelter | The people the rumour blames |
| aalto | 亨利克・阿爾托 Dr. Henrik Aalto | Duty officer, international agency (IHR contact) | Whose letter may or may not be his |
| kestrel | 「紅隼」 "KESTREL" | Anonymous source | Changes your questions; must not change your conclusions |

Minor (`MINOR_NPCS`): the agency's 26-year-old social-media officer, the poison-centre duty pharmacist, a telecom
carrier's duty manager, the reference-laboratory head (顏淑芬, POV of ch5), a special-municipality mayor, a village
chief. Every principal has ≥2 authored `fates`, resolved by
`logic.resolveFates` from the ending context.

---

## 5. Chapters (Case Files; `chapters/*.js`)

All seven validate against `src/data/history/validate.js` (15–35 nodes, trilingual, exhibits, reachability), once
per truth variant where they vary. Six of seven fork on the truth via hidden router choices (`helpers.fork`).

| # | id | Structure | POV | Nodes | What it teaches | Varies by truth |
|---|---|---|---|---|---|---|
| 1 | `cf.ph-01-four-twelve` | clock (3 h) | Spokesperson's duty officer | 20 | The first sentence; a retraction of something you never said | no |
| 2 | `cf.ph-02-no-memory` | deduction | Data scientist | 18 | Lag correlation; why an epidemic curve has memory and a rumour has none; what an average hides | abefgh / c / d |
| 3 | `cf.ph-03-twelve-doors` | nonlinear hub, 8 h | **Regional-centre field investigator** | 21 | Twelve "cases" on a list. Which doors to knock on with the daylight you have | adefh / bcg and abefgh / c / d |
| 4 | `cf.ph-04-paper-night` | threshold (risk) | Hospital CIO | 16 | Downtime procedures; diversion; the night a hospital runs on paper | h / others |
| 5 | `cf.ph-05-chain-of-custody` | gate (audit) | Reference-laboratory head | 17 | What a result is, apart from the system that displays it | abefh / g / d / c |
| 6 | `cf.ph-06-chorus` | reversal | Platform trust-and-safety liaison | 17 | Behaviour, not content; why a name is not a finding | acdg / b / e / f / h |
| 7 | `cf.ph-07-two-oclock` | branching | The commander | 18 | The statement: two columns, what we know and how we know it | last-hour message a / e / g / other |

**Chapter 3 is the frontline chapter the brief asks for.** 洪郁婷 has a printed list of twelve notified "cases" in
one county, a car, a 衛生局 colleague and eight hours of daylight. A clinic that has never heard of the patient. An
address that is a betel-nut stand. A household where two people really are ill. She cannot visit them all; the hub
lets the player choose an order and the clock decides what is left unvisited. In C the eleventh door matters.

Chapter 7 is deliberately **truth-neutral**: its endings record a stance and a confidence (`say.deny 0.8`,
`say.confirm 0.95`, `say.verifying`, …) plus whether the provenance ledger was shown. The campaign scores that
statement against the truth only at the reveal. The player leaves the podium not knowing whether they were right.

Chapter endings talk to the campaign through `effects[{key,value}]`, applied by `logic.applyChapterResult`:
`cyb.<meter>` add · `flag.<name>` · `ev.<id>` grant evidence (no-op where it does not exist in the active truth) ·
`say.<stance>` statement with confidence = value · `stmt.ledger` · `nar.<k>` · `sys.<id>.<event>` · `sim.<hook>`.

---

## 6. New mechanics

All rules below are implemented in `logic.js`, `integrity.js`, `narrative.js` and covered by
`tests/cyber/logic.test.mjs`. Every function is pure and seeded.

### 6.1 Information integrity layer

**Idea.** In every other campaign the fog of war is *missing* information. Here the fog is information that is
present and may be wrong. Each surveillance or communication system has a hidden true state and a player-held
assessment; the gap between them is the game.

```js
SYSTEMS: [{ id, weight, ttl, name, carries, paper, taiwan }]        // 12 systems
// nndss  notifiable-disease reporting      lis      laboratory information system
// syndromic  ED syndromic surveillance     claims   insurance claims / encounters
// web  official website                    social   official social accounts
// alerting  emergency alerts and SMS       hotline  public hotline
// his  hospital information systems        ebs      event-based surveillance
// intl  international notification         human    the human network (never compromised)

integrity[sysId] = { truth: 'intact'|'degraded'|'compromised',      // hidden
                     assessed: 'unknown'|'trusted'|'degraded'|'compromised',
                     assessedDay, assumed: bool, offline: bool }
```

**Truth changes** by schedule (`variant.integrity[sys] = [state, fromDay]`, applied by `advanceIntegrity`) and by
events (`TRUTH_TABLE`): `attack` → compromised · `outage` → degraded · `downtime` (the player switches to paper)
compromised/intact → degraded and `offline` · `contain` compromised → degraded · `restore` degraded → intact.
A system the player has taken offline cannot be compromised later by the schedule: **paper mode buys certainty with
function.**

**Assessment changes** only through the player: `verify` (set to the reading of an out-of-band channel; an
inconclusive check changes nothing), `alarm` (an incident makes it look compromised; the alarm may be false),
`assume` (the player decides to trust it without checking; cheap now, charged at the reveal), `age` (a "trusted"
assessment older than the system's `ttl` days decays to `unknown`: **trust goes stale**).

**Out-of-band channels** (`CHANNELS`) are the only way to learn a truth. Each costs hours and people, can test only
some systems, and is imperfect:

| Channel | Hours | Staff | Sens | Spec | Inconclusive | Tests |
|---|---|---|---|---|---|---|
| phone — telephone tree: 區管中心 → 衛生局 → facility | 3 | 2 | .80 | .90 | .15 | nndss, syndromic, hotline, his, ebs, human |
| sentinel — sentinel clinician roll-call | 6 | 3 | .85 | .92 | .10 | syndromic, nndss, claims |
| lab — chain-of-custody retest | 18 | 4 | .97 | .99 | .03 | lis |
| field — verification on foot | 12 | 5 | .92 | .97 | .06 | his, nndss, human |
| records — paper and audit-record reconciliation | 8 | 3 | .90 | .95 | .08 | nndss, lis, claims, his, web, alerting |
| callback — call back on a number you already hold | 1 | 1 | .95 | .98 | .05 | intl, social, web, alerting, ebs, human |
| ally — an ally's independent confirmation | 36 | 2 | .95 | .98 | .10 | lis, intl |

`verifySystem({ truth, sysId, channelId, seed, day, staffLeft })` → `{ reading, result, correct, hours, staff }`.
Deterministic per (seed, system, channel, day). Exhausted staff raise the inconclusive rate (`fatigueInconclusive`).
`verifyClaim` does the same for a single case claim ("is this patient real?") → confirmed / refuted / inconclusive.

**Scoring.** `integrityFog()` → `fog` 0..100 from weighted unknowns (×1), false alarms (×1) and **blind spots** —
believed sound, actually compromised — (×3). A wrong belief is worse than not knowing. At the reveal each blind spot
that was *assumed* costs `assumePenalty` (4) credibility. `feedWeight(entry)` (1 trusted · 0.7 trusted-by-assumption
· 0.5 unknown · 0.4 degraded · 0 compromised) depends on the assessment only, never the truth, so the HUD can use it
without leaking.

**UI sketch — Integrity Board** (a HUD panel; replaces the surveillance tab in this campaign):

```
 SYSTEM INTEGRITY                         fog ▓▓▓▓▓▓░░░░ 58
 ┌──────────────────────────┬───────────┬──────────┬───────────────────────┐
 │ Notifiable reporting     │ ? UNKNOWN │  —       │ [phone 3h] [records 8h]│
 │ Laboratory system        │ ✓ TRUSTED │ day 6 ⏳1 │ [retest 18h] [ally 36h]│
 │ Official website         │ ✕ COMPROM.│ day 0    │ [call back 1h]         │
 │ Hospital systems         │ ▤ ON PAPER│ day 5    │ [restore]              │
 │ Emergency alerts         │ ~ ASSUMED │ day 4    │ [call back 1h]         │
 │ The human network        │ ✓ TRUSTED │ always   │                        │
 └──────────────────────────┴───────────┴──────────┴───────────────────────┘
```

Four glyph states plus two modifiers: hatched = assumed, ⏳n = days until the assessment goes stale. **Every number
elsewhere in the HUD that comes from a system not assessed `trusted` is drawn dimmed with a dotted underline** and a
tooltip naming the system ("from the reporting system — not verified since day 3"). Evidence cards carry the same
treatment through `prov: 'system'` + `via`.

### 6.2 Two curves

**Idea.** There are two epidemics. One is of people who are ill, and may be empty. The other is of people who
believe, and is never empty. The player must manage the second without mistaking it for the first.

The narrative epidemic is a small compartment model (`narrative.js`), stepped once per day by `logic.stepDay`:

```
state  { day, s, b, r, a, queue[], flipped, lastR, peakB, peakDay, harms{er,stockout,toxic,violence,harass,erosion} }
       s susceptible · b believing · r resistant (s+b+r = 1) · a automated-swarm activity 0..1

new belief  = β·fuel·(1 − ½·counterEff)·s·b   +   force·a·s·(1 − b/sat)
leaving     = (γ + 0.35·counterEff + 0.1·absurd·counter)·b
counterEff  = counter · (cred/100) · (1.25 if authenticated messaging)        // 0 while silent
fuel        = 1 + 0.5 false alert still standing + 0.3 fabricated video live + 0.4 spoofed alert (unless
              authenticated messaging) + 0.25 official silence + 0.6 official confirmation
              + denialFuel if the stance is a flat denial + panic boost
```

What the levers do, as tested: counter-messaging lowers the peak, and **the same message works better from a
credible voice**; silence is not neutral; a false alert left standing is fuel; official confirmation is the
strongest fuel of all; pre-bunking moves people to `r` in advance; removal requests act only after the platform's
lag and by `steerable` — little against a swarm nobody steers (F); in F a flat denial *feeds* the curve
(`denialFuel`); in G the story inverts on `flipDay` and returns far more people from `r` to `s` if officials had
confirmed.

Per-variant parameters (`variant.narrative`) give each truth its own curve shape: the cluster stops on day 12 in B
and day 9 in H, `absurd` is high in D, `steerable` is low in F, and so on.

**Harms are real** and accumulate from belief: emergency-department load (current), stock-outs, poisonings from
false cures (reduced by poison-centre warnings), violence against the blamed (reduced by protection), harassment of
named staff, and erosion of trust. `harmIndex` = 100·(1 − e^(−raw/250)) so the first injuries count most.

**UI sketch — the Two Curves panel** (the campaign's signature HUD element; replaces the single epi curve):

```
 ┌ BELIEF (estimated) ───────────── peak 41% day 5 ─┐   amber, filled
 │        ▂▄▆█▇▆▅▄▃▃▂▂                              │   swarm activity as a thin hatched band underneath
 ├ ILLNESS (reported) ──────────── 2,311 "cases" ──┤   cyan; DOTTED where the source system is not trusted
 │        ▁▂▄▆█▇▆▅▄▃▃▂                              │
 ├ ILLNESS (verified by hand) ───────────── 0 / 37 ┤   white, solid, sparse: only what a human confirmed
 │        ·  ·    ·                                 │
 └ lag between belief and reported: 0 days ⚠ ──────┘   computed cross-correlation; the campaign's first clue
```

Three rows, not two: reported illness and *hand-verified* illness are separate lines, and the gap between them is
what the player works to close. The lag read-out is the first deduction of the campaign (chapter 2 teaches it): an
epidemic curve lags its cause by an incubation period; a curve that moves the same day as the posts is not made of
infections. In D the opposite signature appears: syndromic counts doubling every six days with no relation to the
posts at all.

### 6.3 Cyber incidents as time-boxed crises

**Idea.** The player is not the cyber team. They are the commander whose hospital, hotline or alert channel has
just stopped being reliable, and who has to keep a health system working for the next *n* hours. Every lever is a
defender-side, non-technical decision.

```js
INCIDENTS: [{ id, day, timebox /*hours*/, systems[], nature: { a..h: 'attack'|'insider'|'organic'|'accident'|'absent' },
              levers[], resolved[] /*fx*/, unresolved[] /*fx*/, name, sitrep, dilemma }]
```

| Incident | Day | Box | Systems | The dilemma |
|---|---|---|---|---|
| A false alert under a real authority's name | 0 | 6 h | web | Retract something you never said, through channels that may also be suspect |
| "Cases" begin to appear in the reporting system | 2 | 24 h | nndss | Believe your own system, or the telephone? |
| The hotline is overwhelmed | 3 | 12 h | hotline | Real callers are in that queue |
| A post of "official confirmation" | 4 | 4 h | social | Did we post that? |
| Hospital systems go dark | 5 | 72 h | his, lis | Divert, go to paper, or wait for the vendor |
| Which laboratory result can be believed? | 5 | 24 h | lis | The screen says positive |
| The minister's video | 6 | 6 h | social, web | "How do I prove that I am me?" |
| An emergency text you did not send | 6 | 3 h | alerting | Pause the channel you will need if this is real |
| A "confirmation" from a partner agency | 7 | 12 h | intl | It is on their letterhead |
| The "prevention kit" | 3 | 48 h | ebs | Seventeen poisonings |
| The crowd outside the dormitory | 7 | 24 h | human | Nothing to do with computers at all |
| The vendor's notice | 8 | 48 h | web, nndss, lis, his | "All of them may be affected" |

The same incident is a different thing in different truths: the hospital outage is an **accident** in seven worlds
(a botched update on a bad night) and an attack in H; the reporting anomaly is organic (frightened clinicians) in
five and injected in three. The player who treats every malfunction as an attack burns the cyber team's hours and
their own credibility; the player who treats none as one is blind in H.

**Levers** (`LEVERS`, 29; `lv.*`): each costs hours, verification staff, and sometimes funds or political capital.

- **verify** — telephone tree · sentinel roll-call · investigators on foot · chain-of-custody retest · paper and
  audit reconciliation · call back · ask an ally · review internal and contractor access
- **operate** — activate downtime procedures (paper) · emergency diversion · hotline surge and fallback lines ·
  joint command with the cyber incident team · keep / pause automated alerting
- **platform** — open the crisis channel · file removal requests (a process with a lag and an appeal) · seek a legal
  restriction order (slow, costly, chilling) · notify the financial and consumer regulators
- **speak** — authenticated official messaging · pre-bunk the technique · counter-messaging · "do not feed it"
  (one bulletin a day) · "we are verifying" · "this is false" · "we confirm an outbreak" · protect the blamed
  community · poison-centre and pharmacy warning
- **heavy** — order community restrictions · name the attacker in public

Each lever belongs to a **response class** (`tool`), and each truth assigns every class a worth: **2 decisive · 1
helps · 0 theatre · −1 backfires** (`variant.tools`). Worth is settled at the act checkpoint (`logic.checkpoint`):
+3 credibility / −2 harm · +1 · 0 · −4 credibility / +3 harm, capped at ±12 per act. The report shows what each
response turned out to be worth **without saying why** — itself evidence about the truth.

**UI sketch — incident card** (modal over the globe; the sim keeps running at ×1 behind it):

```
 ┌ INCIDENT · day 5 · 02:40 ───────────────────────── ⏱ 71:20 remaining ┐
 │ HOSPITAL SYSTEMS GO DARK                                              │
 │ Seven hospitals report that clinical systems are unavailable.         │
 │ CYBER CELL: cause not established. Confidence: low.                   │
 │ WHAT IS DOWN  orders · results · bed board    WHAT STILL WORKS  phones│
 │ ▸ Activate downtime procedures      2 h · 4 staff · funds 3           │
 │ ▸ Activate emergency diversion      2 h · 2 staff · pc 1              │
 │ ▸ Joint command with the cyber team 1 h · 1 staff                     │
 │ ▸ Run the telephone tree            3 h · 2 staff                     │
 └ unresolved at 00:00 → harm +8, trust −4 ─────────────────────────────┘
```

The card never offers a technical action. It always shows three things: what is down, what still works, and the
cyber cell's sentence with its confidence.

### 6.4 Credibility, statements and calibration

**Idea.** Credibility is the currency everything else is bought with: counter-messaging is multiplied by it, the
mandate ends below 15, and in G it decides whether anyone listens on day 56. It is earned and lost by **what the
player says and how sure they claim to be**, settled against the truth.

**The Evidence Board** (compatible with the mystery campaign's): four axes, ten chips each.

| Axis | Options |
|---|---|
| pathogen — is anything real circulating? | none · natural · suppressed · ordinary · engineered |
| steer — who is steering the narrative? | state · criminal · insider · nobody · crowd |
| aim — to what end? | chaos · money · cover · conceal · erode · grievance · none |
| data — what has been touched? | clean · web-only · reporting · lab · deleted · multi |

Chips are probabilities: `p_i = (chips_i + unplaced/n) / 10`. Unplaced chips are honest ignorance, spread evenly.
Scoring is the multi-category Brier score: `points = round(25 × (1 − Σ(p_i − o_i)²))`, +25 certain-and-right,
about +5 with nothing placed on a five-option axis, **−25 certain-and-wrong**. The calibration index (0–100)
averages over axes. The board is snapshotted at each checkpoint so the debrief can draw the player's belief over
time against the truth.

**Commitment.** With ≥6 chips on one option the player may *commit* in public. Right: +12 credibility in Act I
falling to +5 in Act IV. Wrong: −10 rising to −20. Revoking costs −5 credibility, −3 political capital and 12 hours.
Not committing on the main question drifts: −4 credibility at the end of Act III, −8 and −5 trust at Act IV.
Commitments unlock the levers that only make sense once you own a position (`COMMIT_UNLOCKS`): "this is false"
needs `pathogen: none`; "we confirm" and restrictions need a real pathogen; naming an attacker needs a `steer`
commitment; the regulators need `aim: money`; "do not feed it" needs `steer: nobody`.

**Statements.** Every press stance is recorded `{ day, act, stance, conf, ledger? }` and read as a probability *p*
that something real is circulating: confirm → conf, deny → 1 − conf, "we are verifying" → 0.5, silence → no forecast.

```
points = round(25 × (1 − 2 (p − o)²))          o = 1 if a pathogen is really there, else 0

 certain and right (0.95)   +25        hedged and right (0.8)    +23
 "we are verifying"         +13        silence                     0
 hedged and wrong (0.6)      +7        certain and wrong (0.95)  −20   (−25 at 1.0)
```

**Confident-wrong < silence < honest uncertainty < confident-right**, tested for both worlds. At the reveal,
credibility moves by 0.6 × the mean statement score. Two guards stop "we are verifying" from being a free pass:
it is free twice in a row, then costs 2 credibility each time **unless** there is a newly verified fact to report
or the statement shows its provenance ledger; and each silent day while belief is above 5 % costs 1.

**The provenance ledger** is the campaign's proposed good practice, taught in chapter 7: a statement in two
columns — *what we know* and *how we know it* (by hand, by voice, by a system we have verified, by a system we have
not). Evidence carries `prov: 'hand' | 'voice' | 'system' | 'open'` and an Admiralty grade.

**UI sketch — the statement composer**:

```
 ┌ 14:00 STATEMENT ──────────────────────────────────────────────────────┐
 │ Stance   ( ) We confirm   (•) This is false   ( ) We are verifying     │
 │ Confidence   50 ──────────●──── 100     "We are confident that…"  80 % │
 │ ☑ Show the ledger                                                      │
 │   WE KNOW                                 HOW WE KNOW                  │
 │   12 of 12 listed patients not found      by hand (regional centre)    │
 │   14 positives do not match raw files     by hand (reference lab)      │
 │   reporting-system totals                 by a system NOT verified ⚠   │
 │ If right: credibility ▲   If wrong: credibility ▼▼▼     [ Speak ]      │
 └───────────────────────────────────────────────────────────────────────┘
```

The asymmetry indicator shows *shape*, never the answer. After speaking the player gets no feedback about truth.

**Meters** (`logic.simMeters`, `INITIAL_METERS`): cred 60 · trust 55 · panic 0 · harm 0 · fog 70 · staff 100
(verification capacity; +4 a day) · hours · proof 0–4 · funds · pc · morale 60.

### 6.5 Endings (`endings.js`, 23; first match wins, `e.fog` is the fallback)

`logic.conclude(state, { deathsRatio })` settles commitments, statements and assumed blind spots, builds the
ending context and resolves ending, cast fates, score and debrief data.

| id | Tone | Title | Scope | Shape |
|---|---|---|---|---|
| e.relieved | grim | 解任 Relieved | all | Mandate lost (credibility < 15) |
| e.wrong-name | catastrophic | 說出口的名字 The Name You Said | all | Named a culprit in public; wrong |
| e.stones | catastrophic | 石頭 Stones | all | The dormitory was attacked and harm is high |
| **e.flawless-debunk** | catastrophic | 漂亮的闢謠 A Flawless Debunk | C, D | **Debunked the hoax perfectly and missed the real outbreak** |
| e.poisoned-well | catastrophic | 被下毒的井 The Poisoned Well | D | Never saw through the retouching |
| e.signed-the-trap | catastrophic | 簽名 Your Signature | G | Confirmed, in your own voice, something false |
| **e.empty-streets** | pyrrhic | 空城 Empty Streets | zero-pathogen | **Believed it and locked down a country for nothing** |
| e.smokescreen | grim | 煙幕 Smokescreen | H | Watched the outbreak dashboard all night |
| e.paper-held | bittersweet | 紙撐住了 The Paper Held | H | Seven hospitals on paper; nobody died of it |
| **e.right-unheard** | grim | 對的，沒有人聽 Right, and Unheard | all | **The truth was confirmed but nobody trusts official channels** |
| e.needle-found | triumphant | 針 The Needle | C | Eleven found among 2,300 |
| e.inversion-broken | bittersweet | 反相 Inversion | D | Found, three weeks late |
| e.needle-lost | grim | 第十一筆 The Eleventh Record | C | Uncertain to the end |
| e.wolf-answered | bittersweet | 第二次 The Second Time | G | Day 56, and they listened |
| e.wolf | grim | 狼來了 Wolf | G | Day 56, and they did not |
| e.short-exposed | triumphant | 平倉 Closing the Position | B | The trade is unwound in public |
| e.paid-twice | grim | 付了兩次 Paid Twice | B | Once in panic, once in the market |
| e.inside-door | bittersweet | 內門 The Inside Door | E | An account nobody switched off |
| e.nobodys-hand | bittersweet | 無人之手 Nobody's Hand | F | Stopped feeding it; there is nobody to charge |
| e.feeding | grim | 餵養 Feeding It | F | Every denial was material |
| e.the-cure | pyrrhic | 偏方 The Cure | all | The response and the rumour did more harm than any virus |
| **e.quiet-win** | triumphant | 沒有人會知道 No One Will Ever Know | zero-pathogen | **The quiet win nobody will ever know about** |
| e.fog | bittersweet | 霧 Fog | all | It ended; you never learned what it was |

The quiet win is designed to feel strange: no medal, a two-line item on page nine, and a debrief that shows the
player the counterfactual curve they prevented. `STINGS` supplies a closing line chosen by seed.

---

## 7. Decision events (67; `events-early.js`, `events-late.js`, `events-taiwan.js`)

`EV(id, act, variants, mode, speaker, trigger, title, body, choices[2..4])`; a choice is
`C(id, label, hint, effects, tool?, followUp?)` with effects in the compact `fx` notation. 44 events play in both
modes or global; **23 are Taiwan-national** (`tw: true`). Every event is a dilemma between response classes, so its
choices are worth different things in different truths. `logic.toSimEventDef` converts each to a valid engine
EventDef (`weight: 0`; the campaign controller fires them by `trigger.day` and act).

- **Prologue / Act I (8)** — the first sentence · how to retract an alert you never issued · three minutes to
  cross-post · one sentence for the minister · defining a case of a disease that may not exist · the button you can
  actually press (platform) · saying what will happen next · "no evidence of intrusion; confidence: low"
- **Act II (17)** — forty-three on the dashboard · three questions · seventeen people (false cures) · the people
  answering the hotline · forty minutes · whether to switch it off yourself · an amount and a deadline (H only) · an
  unvalidated positive · "how do I prove that I am me?" · that channel · the dormitory gate · her name (an
  investigator is doxxed) · KESTREL · they closed the schools themselves · empty shelves · the waiting room · the
  volume before the alert
- **Act III (12)** — "all of them may be affected" · he has telephoned four times in forty years · the health
  bureau director's stack of paper · admitting you do not trust your own system · a name you recognise · fourteen
  hundred accounts · by law · they want a name · after every denial · she can prove it · it is written too much like
  us · forty hours
- **Act IV / epilogue (7)** — to be on the safe side · what are we waiting for · the perfect debunk package · the
  correction · what we did not know then · who writes this history · the call on day fifty-six

### Taiwan national subset (23): 區管中心 × 衛生局, with local texture

| Event | Who | The local situation |
|---|---|---|
| 凌晨三點的電話樹 | 區管中心 | Waking six regional centres and 22 health bureaus by telephone because the system cannot be trusted |
| 「我表姊在醫院上班」 | 發言人室 | A LINE voice message, forwarded by people who love their relatives |
| 1922 | 疫情中心 | The hotline queue, and who to pull off other work to answer it |
| 假的國家級警報 | 資安聯合小組 | A cell-broadcast-style alert the authority did not send |
| 過不了卡 | 醫學中心資訊長 | Insurance-card reading and the medical-information cloud are intermittent; clinics post "self-pay only" |
| 傳真機 | 彰化縣衛生局長 | The bureau goes back to fax and paper forms; the centre must accept them |
| 地方先講了 | 直轄市長 | A mayor announces "suspected cases" in a live stream before the centre has verified one |
| 要不要開設指揮中心 | 部長 | The legislature asks why the command centre is not open; opening it is itself a determination |
| 下午兩點，沒有新東西 | 發言人室 | The daily briefing with nothing verified to add |
| 藥局門口的隊伍 | 毒物諮詢 | Queues at community pharmacies; restarting name-based rationing would itself be a signal |
| 漁港 | 移工庇護中心 | Posts name a migrant workers' dormitory at a fishing port; 高屏區管中心, the bureau, the labour office and the police meet on the quay |
| 里長順口提到的事 | 區管防疫醫師 | A village chief mentions, in passing, people off sick at the poultry plant |
| 檢體怎麼上臺北 | 參考實驗室 | Moving specimens to 昆陽 by hand, with a custody form |
| 備援站，還是現場 | 資安聯合小組 | 數位發展部 offers a static fallback site in three hours; the cyber lead needs the original left as it was |
| 民間的人 | 發言人室 | Working with civil-society fact-checkers without making them look like an arm of government |
| 平安茶 | 衛生局長 | Temples hand out a harmless "protective tea"; the trouble is the "extra-strength" copies. Talk to the temple committee, not at it |
| 家長群組 | 直轄市長 | A parents' chat group empties a school overnight; education bureau asks health bureau asks the centre |
| 離島 | 區管防疫醫師 | A post says a case is concealed on Orchid Island; 東區管制中心 has one health station to telephone |
| 九位定點醫師 | 定點醫師 | Nine sentinel physicians rung in one evening by the regional centre |
| 外電 | 記者 | A foreign wire quotes the forged alert as fact |
| IHR窗口的一封信 | 國際機構值班官 | A "confirmation" in a familiar counterpart's name reaches the IHR contact point; the format is right |
| 退休的人 | 區管防疫醫師 | Forty retired health-station nurses offer to make calls and visits; they cannot work the new system and do not need to |
| 桃園的電話 | 區管防疫醫師 | Day 56, 06:40: 北區管制中心 relays the airport quarantine station — three travellers from one flight |

Design intent for the Taiwan subset: the centre does not *command* the bureaus, it **coordinates** them. Half of
these events are about a bureau that moved first, moved differently, or knows something the centre's system does
not; the right answer is usually to pick up the telephone, and occasionally to accept that the county was right.

---

## 8. Evidence (52 items; `evidence.js`)

Shape follows the mystery pack plus two fields: `prov` (how it reached the commander) and `via` (which system).
`supports` is the *apparent* weight toward Board options at face value (−3..+3): herrings carry weight too.
Groups: `ev.s.*` surface (all worlds) · `ev.z.*` zero-pathogen · `ev.r.*` real-pathogen · `ev.i.*` intrusions ·
`ev.k.*` profit crews · `ev.q.*` fabricated records · `ev.<variant>.*`. Every variant's truth can be reached
through human channels alone (tested: each has `hand` and `voice` clues). Every item is granted by at least one
chapter ending, event choice or lever (tested).

---

## 9. What the campaign needs from other teams

`logic.simConfigFor(variant, mode)` returns the additive config; everything below is additive and optional in the
sense that the pure logic already runs without it.

### 9.1 Sim (`src/sim`)

1. **A null scenario.** `scenario: 'null'`: a world with **zero true infections** that still steps days, budgets,
   events and meters. Six of eight truths need it. (C uses `fluh5`, D `sarsx`, with the `over` overrides given.)
2. **A phantom reporting layer.** The *reported* series the HUD shows must be separable from truth:
   `phantomReports: 'follow-narrative'` (reported "cases" = k × belief, zero lag) · `'batch-injected'` (step
   additions on given days) · `'lab-false-positive'` (a fixed set of positives) · `'suppress-true'` (true cases
   hidden: reported confirmed stays ~0 while syndromic rises). Minimal form: accept an external
   `reportedOverride(day) → { cases, confirmed }` per region from the game controller, and expose both
   `view.reported` and `truth` unchanged.
3. **Hand-verified series.** A third per-region counter `verifiedByHand` that only campaign code increments.
4. **`late` seeding.** Ability to seed a scenario on a given day (G: day 56) — `applyHook` with a scheduled seed, or
   a second short sim created by the controller.
5. **Story flags.** Converted events emit `{ op: 'flag', name: 'cyb.*', x, add }`; the controller reads
   `view.flags` after `resolveDecision` and passes the original effects to `logic.applyChoice`. Confirm that
   `flag` with `add: true` accumulates and that names with dots are accepted.
6. **Globals.** `SIM_GLOBAL` maps cred → `credibility`, trust → `trust`, pc → `pc`, funds → `funds`, panic →
   `infodemic` (×0.01). If `infodemic` is not a writable global, tell us and we will keep panic campaign-side.
7. **Hooks read by the campaign:** `sim.targeted` (surveillance sent to a named place), `sim.delay` (days lost),
   `sim.ascertain` (ascertainment change). Please map them to detection effort / response delay in C and D.
8. **Actions.** `logic.toSimActionDef(lever)` yields 29 ActionDefs (cat `cyber-verify|operate|platform|speak|
   heavy`, `target: 'none'`). They validate today; hours and staff are campaign currencies carried as flags.
9. Deaths ratio at the end (`deaths ÷ no-intervention deaths`) for `conclude(state, { deathsRatio })`.

### 9.2 HUD / UI

1. **Two Curves panel** (§6.2): three series (belief, reported, hand-verified), swarm band, lag read-out. Data:
   `logic.narrativeView(state.narrative)` daily + sim `reported` + `verifiedByHand`.
2. **Integrity Board** (§6.1): from `integrityView(state.integrity, day)` (never contains truth), plus per-row
   verify buttons from `CHANNELS`. Global rule: **dim and dot-underline any figure sourced from a system not
   assessed trusted** (`feedWeight`).
3. **Incident card** (§6.3) with a countdown in hours; needs an hour-resolution clock inside a sim day.
4. **Statement composer** (§6.4): stance, confidence slider 50–100, ledger toggle built from held evidence by
   `prov`. Calls `logic.recordStatement`.
5. **Evidence Board** with four axes and ten chips, commitment button, face-value hint from
   `logic.boardSupport(state)`, evidence cards showing grade, provenance icon and (after debunk) the debunk text.
   Reuse the mystery board component; new: the provenance icon and dimming.
6. **Checkpoint report**: list of `{ tool, src, worth }` shown as decisive / helped / theatre / backfired, no reasons.
7. **Debrief (AAR)**: truth reveal in three parts (`variant.reveal`), the board's calibration timeline, the
   statement ledger scored line by line, the integrity map *with truth finally shown*, the two curves with the
   counterfactual, cast fates, ending and sting. All from `logic.conclude`.
8. **Message styles**: a LINE-like group bubble, a platform post card (platform-neutral, no logos), a fax page, an
   SMS/cell-broadcast banner. Generic skins only; platform names appear as text labels.
9. Strings: `logic.eventStrings(EVENTS, lang)` gives the i18n table under `cyber.ev.<id>.*`.

### 9.3 Cinematics / render

1. **Handset layer**: a night-side point layer distinct from city lights (cool white, pixel-sharp, flickering on in
   waves), driven by a 0..1 scalar per region = belief. Used in the cold open and as an optional globe overlay.
2. **Belief choropleth / haze**: amber haze by region for the narrative curve, visually unlike the infection
   colours; must be able to show *haze with no infection underneath*.
3. **Integrity glitch**: a restrained post effect (scan-line tear, 2–3 frames, desaturation) triggered when a
   system is assessed compromised. No "hacker" imagery, no code rain, no skulls.
4. **Paper mode grade**: a warm, low-contrast grade for chapters 3 and 4 and the *On Foot* beat (ambience: none).
5. Shots are authored in `BEATS[].shots` (lat, lon, distance, seconds, note). Key locations: Geneva, Taipei,
   Changhua coast (24.07 N, 120.42 E), the reference laboratory in Nangang.
6. Title card: 「幽靈疫情」 set in a signage face, with the 靈 flickering once.

### 9.4 Audio

1. Moods used: `briefing`, `tension`, `crisis`, `calm` at the intensities in `BEATS`.
2. New stingers: a single notification chime that multiplies into hundreds (cold open); fax handshake; a dial tone
   and one ring answered (call-back succeeded) versus ringing out (inconclusive); a rubber stamp (hand-verified).
3. **Silence as a cue**: the *On Foot* beat and chapter 3 play with no music, ambience only (wind, scooter, a
   doorbell). Day 56: one telephone ringing in an empty operations room.
4. Checkpoint: four distinct short tones for decisive / helped / theatre / backfired.

---

## 10. File inventory

```
src/data/cyber/
  index.js            CYBER_CAMPAIGN, CHAPTERS, EVENTS, TAIWAN_EVENTS, chapterFor(), re-exports, logic
  logic.js            pure logic (see header for the API list)
  helpers.js          T, variant ids/groups/vars, Case File builders, fx parser, exhibit builders
  variants.js         TRUTH_VARIANTS (8), DESIGNATIONS, PHANTOM, TOOL_CLASSES
  integrity.js        SYSTEMS (12), CHANNELS (7), state machine, verification, fog
  narrative.js        narrative epidemic model, harms
  incidents.js        INCIDENTS (12)
  levers.js           LEVERS (29), PRESS_RULES
  board.js            HYPOTHESIS_AXES (4), BOARD_RULES, COMMIT_UNLOCKS
  evidence.js         EVIDENCE (52)
  cast.js             CAST (14), MINOR_NPCS
  endings.js          ENDINGS (23), STINGS
  beats.js            ACTS (6), BEATS (12), REVERSALS (5)
  events-early.js (25) · events-late.js (19) · events-taiwan.js (23)
  chapters/ch1..ch7   seven Case Files
tests/cyber/
  campaign.test.mjs   inventory, trilingual text, vocabulary guard, cross-references, evidence budgets
  chapters.test.mjs   schema validation per variant, reachability, ending-effect keys
  logic.test.mjs      determinism, integrity, narrative, scoring, endings, sim converters
```

---

## 11. Sources the fiction leans on (defender-side literature)

Chapter debriefs cite their own sources. The mechanics draw on: WHO infodemic-management guidance and the
*Managing false information in health emergencies* operational toolkit; the PwC independent post-incident review of
the 2021 attack on Ireland's Health Service Executive (downtime, paper, diversion); the UK National Audit Office
report on WannaCry and the NHS; research on inoculation ("pre-bunking") by van der Linden, Roozenbeek and
colleagues; Brier (1950) and the forecasting-calibration literature; the Admiralty source-grading system; CDC's
Crisis and Emergency Risk Communication principles (be first, be right, be credible — and say what you do not
know); Taiwan CDC's regional-centre and local health-bureau structure as described in `TAIWAN_BIBLE.md`. The disease,
people, events and threat actors are invented.

---

## 12. Content rules (binding for anyone extending this pack)

1. **Defender's view only.** Describe an attack by its effect on a health service and by the cyber team's sentence
   with a confidence. Never by method. No technique names used as instructions, no tools, no real vulnerabilities,
   no step sequences, nothing about how to build, prompt or run automated accounts or forge anything.
2. **Platforms are settings and partners.** Threads, X, Facebook, Instagram, LINE may be named as places where
   things happen. The companies are actors with constraints (trust-and-safety teams, removal processes, appeal,
   legal limits), never villains and never saviours.
3. **No real persons. No real attribution.** Fictional designations only; attribution never above "moderate
   confidence" in play; the game punishes public naming.
4. **Real institutions are targets and partners** in a fictional exercise (WHO-like international agency, 衛生福利
   部, 疾管署, 數位發展部, 資通安全署, TWCERT/CC), referred to by function. Each chapter's `debrief.dramatized`
   says what is invented.
5. **The blamed community is never the cause** in any variant. Scapegoating is modelled as harm.
6. The vocabulary guard in `tests/cyber/campaign.test.mjs` must keep passing.

---

## 13. Open questions

1. **Null scenario and phantom reports** (§9.1 items 1–2) are the only hard dependencies. If the sim cannot run
   with zero infections, the fallback is a scenario with R₀ = 0 and no seed; please confirm which is cheaper.
2. **Hours inside a day.** Incidents are boxed in hours; the sim steps days. Proposal: the controller owns an hour
   clock (24 per sim day at ×1) and `meters.hours` is bookkeeping only. Is a sub-day clock acceptable to the HUD?
3. **Lever gating.** `lv.ally` and `lv.insider-audit` are behind a Board commitment (`COMMIT_UNLOCKS`). That is
   thematically right ("admit you do not trust your own system") but gates verification behind belief. Playtest;
   if it frustrates, drop those two entries.
4. **Length.** Seven chapters (87 authored minutes at a careful pace) plus four sim acts exceed 80 minutes for a
   completist. Proposal: chapters 4, 5 and 6 are offered as "take the call yourself / delegate" (delegating applies
   the chapter's median ending); a first run then plays four or five.
5. **Shelf placement.** Should the seven chapters also appear individually in the Case File archive after the
   campaign is finished (as the mystery chapters do)? Chapters 2 and 3 stand alone well; 7 does not.
6. **Replay.** `pickVariant(seed, { exclude })` supports "a truth you have not seen". Should the menu expose the
   eight codenames as unlockable after first completion?
7. **Tone review by 疾管署.** The Taiwan events name real functions (1922, 細胞廣播, 健保卡, 昆陽) inside a
   fictional exercise. A subject-matter read of `events-taiwan.js` for realism and sensitivity would be welcome,
   especially the migrant-fisher and temple events.

## 14. Round 2: engine binding and the runner (`runner.js`, `text.js`)

This section supersedes §9's sim requests and §13's questions 2–6 where they differ.

### 14.1 Who is authoritative for what

| Thing | Authority | Notes |
| --- | --- | --- |
| Reports, belief, narrative harm, deaths, the epidemic (if any) | the engine (`config.info`, SIM_API §14) | the HUD's Two Curves read `view.info.narrative` and the reported series |
| Credibility used for endings, statements with confidence, Evidence Board, tools and their worth, evidence, noisy verification channels, hours and staff | the campaign state (`runner.state.campaign`) | mirrored into the engine by director actions; never the reverse |
| Harm used for endings | engine harm, turned into a 0–100 index per million people (`logic.engineHarmIndex`) | population comes from `opts.popM` (defaults: 8 000 M global, 23.4 M Taiwan) |

### 14.2 `buildCyberConfig(seed, { variant?, exclude?, mode })` → `{ variant, config, content }`

- Scenario: an inline hidden `ScenarioDef` (`cyb-<id>`, `publicId: 'diseasex'`, `truth` = the four board answers). Zero-pathogen truths are `absent`; NEEDLE is `fluh5` with `process: 'spillover'`; INVERSION is `sarsx`; CRY WOLF is `sarsx` with no seed and one `exposures` entry on day 56.
- `info`: all twelve feeds; a `site_hijack` on day 0 in every truth (the first day is identical); two `deepfake` incidents; silent `lab_tamper` (with `feed`) for systems that lie; `sup` on the reporting and laboratory feeds in INVERSION; dated `batches` for SHORT SELL and NEEDLE; `outage` / `hotline_ddos` / `ransomware` for degraded systems; a `botnet` only where somebody steers the accounts.
- `board`: axes and rules only (`actDays: [0, 3, 8, 14]`). `meters`: fog, staff, morale, proof, harm. `flagPrefix: 'cyb'`. `maxDays: 90`, `aftermath`, a very long `pacing.gap`, and one automatic news item (`cyber.dir.first-slot`) that takes the engine's first random-event slot so that no built-in outbreak event fires inside a hoax.
- `extraEvents`: the story decisions for the mode (weight 0, fired by the runner). `extraActions`: the 29 levers plus 89 director actions (category `cyber-director`, **the HUD must hide them**).

### 14.3 `createCyberRunner({ seed, variant?, exclude?, mode, popM?, state? })`

Commands: `beat`, `act`, `chapter` (with `vars`, `optional`, `skipNote`), `triggerEvent`, `applyHook`, `action` (`soft: true` ones may be refused by the engine without error), `incident`, `incidentClosed`, `statement`, `checkpoint`, `interlude`, `epilogue`.

Inputs: `begin()`, `tick({ day, hour?, ended, trigger, pending, info })`, `onClock(hour)`, `onSimEvents(outbox)`, `onDecision(eventId, choiceId)`, `onChapterResult(id, result)`, `delegateChapter(id)`, `useLever(id, target)`, `containSystem(sys)`, `restoreSystem(sys)`, `statement(stance, conf, { ledger })`, `setAllocation` / `commit` / `revoke`, `availableLevers()`, `view()`, `conclude(summary)`.

- **Calendar.** Chapters: 1 on day 0, 2 on day 1, 4 on day 5, 3 on day 9, 5 on day 11, 6 on day 15, 7 on day 20. Act checkpoints at the end of days 2, 7, 13 and 21. Then an `interlude` to day 56 (the controller may fast-forward), the call, and four more weeks to day 84 (`LAST_DAY`).
- **One story decision a day.** The engine fires one queued event per step, so a run shows about 16 of the 67 decisions: those specific to the hidden truth first, then by deadline. This makes replays differ; it also means most "all variants" events are seen only across several runs.
- **Incidents and the hour clock.** The controller owns the clock (hours since 04:12 on day 0; default `day × 24`). An `incident` command carries `startHour`, `deadlineHour`, the levers that count and how many are needed (1 if the time box is six hours or less, otherwise 2). `tick` and `onClock` close what has run out. Incidents whose nature is `absent` in the hidden truth never open.
- **Delegation (chapters 4, 5, 6).** `delegateChapter` applies the deputy's middling ending (`e.ph4-near`, `e.ph5-line`, `e.ph6-noise`): evidence still arrives, independent proof and credibility gains do not, and a `chN_delegated` flag is set.
- **Verification.** A verify lever gives a reading at once through its channel (it can be wrong) and also orders the engine's `info.verify`; when that lands three days later the campaign's assessment becomes the truth and fabricated records are purged.
- **Finding the real cases.** In NEEDLE and INVERSION, holding the field evidence turns on `source` / `trace` / `ascertain` / `alert` hooks. In CRY WOLF the day-56 importation is met with `alert` / `trace` only if credibility is at least 60 and no confirmation was ever issued.
- **Secrecy.** `view()` never contains the variant, a system's true state or a tool's worth. The save state and `buildCyberConfig().variant` do: never render them before `epilogue`.
- **`conclude(summary)`** returns ending, tone, score, truth (answers, reveal, fingerprint), board calibration and history, scored statements, tools and checkpoints, integrity truth table, clues found, red herrings with their debunks, clues missed, incident outcomes with their true nature, cast fates, the engine's own tally (fabricated, purged, harm), the sting, and unlocks.

### 14.4 Decisions on §13

- Chapters enter the Case File archive after a first completed campaign; chapters 2 and 3 are there from the start (`ARCHIVE`).
- `replayOptions(seen)`: a truth is listed by codename only once it has been seen; unseen ones are offered as an unnamed fresh run (`exclude: seen`).
- The two commitment-gated levers stay (gating is done by the runner; the engine actions are ungated).

### 14.5 Measured behaviour (headless, `tests/cyber/e2e.test.mjs`)

Eight truths × four strategies (passive, sound, alarmed, debunker) in global mode, three in national mode. In every zero-pathogen truth: no infection ever exists, nobody dies of the disease, people die of the rumour, verification purges fabricated records, and sound play more than halves the rumour's deaths. Sound play reaches the truth's best ending in all eight; confident-and-wrong play scores below doing nothing. Calibration of `engineHarmIndex`: passive runs land at 65–99, sound runs at 0–22.

### 14.6 Remaining engine mismatches

1. `info.statement` has no `conf`; calibrated statements go through hidden `cyber.say.<stance>.<pct>` actions.
2. There is no controller-side call that applies an effect list; chapter results, incident outcomes and credibility corrections use hidden actions. The engine and the campaign therefore keep two credibility ledgers that drift by a few points; endings read the campaign's.
3. One queued event per day (see above). The engine's first random-event slot (day 6–11) ignores `pacing`; the pack occupies it.
4. `ActionDef.unlock` takes one option; lever gating (cooldowns, staff, hours, commitments) stays in the runner, so `applyAction('cyber.lv.*')` called directly bypasses it. Controllers must go through `runner.useLever`.
5. Engine verification is exact after three days; the pack's channels are noisy and immediate. Both are shown; the later one wins.
6. Feed meaning differs in two places: in NOBODY'S HAND the engine marks the website compromised on day 0 (the page is wrong) while the campaign's truth is "degraded by error"; in SMOKESCREEN the hospital system is a ransomware incident in the engine and "compromised" in the campaign.
7. The engine has no hour clock; incident deadlines are entirely runner-side.
8. `summary.info` carries no population; harm per million needs `popM`.
9. Story events with mode `national` are left out of a global config (and the reverse), so event ids differ by mode.

## 15. Round 3: adopting SIM_API §15

- `coreEvents: false`; the `cyber.dir.first-slot` filler is no longer in the config (the definition and its text stay exported). Mismatches 3 and the first-slot note in §14.6 are closed.
- `pacing: { maxEventsPerDay: 2, overlap: true }`. The runner offers two story decisions on most days and one every third day (`decisionsForDay`), also on chapter days, and never lets more than two wait at once. A run now shows 30 (global) or 31 (national) of the 67 decisions instead of 16–17. Command shape unchanged (`triggerEvent` with `delay: 0`).
- Daily staff recovery went from 4 to 7 so that twice as many decisions do not starve the levers.
- Director actions are `hidden: true`. Every director `action` command also carries `effects` and `source`: a controller with `sim.applyEffects` may call `applyEffects(game, world, c.effects, { source: c.source })` instead of `applyAction(c.action)`. Both paths give the same world (tested). `directorEffects(actionId)` exposes the list.
- Statements pass their confidence to the engine (`cyber.say.<stance>.<pct>` carries `conf`; event statements carry the authored value; "verifying" stays at 50 %, which the engine treats as no claim). `conclude` uses `summary.info.popM` when present.
- `onSimEvents` reports the engine's verified status; `containSystem` / `restoreSystem` accept a system the engine has found compromised even when the campaign's own assessment has moved on.
- Still open from §14.6: 2 (two credibility ledgers), 4 (lever gating is runner-side), 5, 6, 7, 9.
