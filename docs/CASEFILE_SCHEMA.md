# Case File schema (interactive investigation episodes)

A **Case File** is a self-contained, data-driven interactive episode (5–20 minutes) played in the Case File player
(phase 2). It is used for: historical classics ("what would you have done?"), frontline field-investigator vignettes,
and chapters of the mystery campaign. Content is pure data (no functions) so it can be validated, saved and localized.

All text fields are trilingual objects `{ zh, en, ja }` (zh = zh-TW, Taiwan usage). Never put markup/HTML in text;
paragraphs are separated by `\n\n`.

```js
CaseFile = {
  id: 'cf.broad-street-1854',            // unique, kebab, prefixed 'cf.'
  kind: 'historical' | 'frontline' | 'mystery',
  era: { year: 1854, place: {zh,en,ja}, lat, lon },   // lat/lon lets the globe/theatre fly there
  title: T, subtitle?: T, teaser: T,     // T = {zh,en,ja}
  pov: T,                                // who the player is ("a physician in Soho", "區管中心疫調人員")
  difficulty: 1..5, minutes: 10,
  tags: ['cholera','waterborne','epi-curve'],
  clock?: { unit: 'hour'|'day', budget: 72, label: T, done?: nodeId },   // optional time pressure: choices spend time;
                                         // once `done` has been visited the meter leaves the screen
  vars?: { trust: 50, leads: 0 },        // numeric story variables (besides implicit `score`, `time`); `trust` from 20 up is shown in the bar
  gauge?: { var: 'sle', label: T, from: 'node', done: 'node' },  // a second variable in the bar, as a per cent, from one node until another
  start: 'n.intro',
  nodes: { [nodeId]: Node },
  exhibits: { [exhibitId]: Exhibit },
  debrief: {                             // shown at the end regardless of ending
    history: T,                          // what actually happened (factual, with numbers if known)
    lessons: T[],                        // 2–5 takeaways tied to modern practice
    sources: string[],                   // short citations (e.g. "Snow J. On the Mode of Communication of Cholera, 1855")
    dramatized?: T                       // what was invented/compressed for the game
  }
}

Node =
  | { type: 'scene', speaker?: T, mood?: 'calm'|'tension'|'crisis'|'hope'|'elegy', text: T,
      show?: exhibitId[],                // exhibits revealed/unlocked here
      choices: Choice[] }                // 1 choice = "continue"
      at?: { lat, lon, place: T },       // the case has travelled: camera, pin and trail move here and stay
  | { type: 'deduce', prompt: T, mode: 'single'|'multi'|'order', show?: exhibitId[],
      options: [{ id, label: T }], answer: id[],            // for 'order' the correct sequence
      explain: T, points: 10, to: nodeId, wrongTo?: nodeId } // feedback always shown, then go on
  | { type: 'ending', id: 'e.x', tone: 'triumphant'|'bittersweet'|'pyrrhic'|'grim'|'catastrophic',
      title: T, text: T, effects?: Effect[] }               // effects feed back into a parent campaign, if any

Choice = { id, label: T, hint?: T, to: nodeId,
           cost?: { time?: number },                         // spends clock
           requires?: Cond[],                                // hidden unless all true
           set?: { [var]: number|boolean }, add?: { [var]: number }, points?: number }

Cond   = { var: string, op: '>='|'<='|'=='|'!='|'>'|'<', value: number|boolean } | { seen: exhibitId } | { visited: nodeId }

Effect = { key: string, value: number }   // opaque to the player; e.g. { key: 'clusterDetectionDays', value: -3 },
                                          // { key: 'trust', value: 4 }, { key: 'flag.hospital_sealed', value: 1 }

Exhibit =
  | { type: 'document', title: T, text: T }                               // memo, telegram, lab report, interview notes
  | { type: 'table', title: T, columns: T[], rows: (string|number|T)[][], note?: T }   // line list, attack-rate table
  | { type: 'epicurve', title: T, unit: 'day'|'week', start: 'YYYY-MM-DD', counts: number[], annotations?: [{ at: index, label: T }] }
  | { type: 'map', title: T, center: [lat, lon], radiusKm: number,
      points: [{ lat, lon, kind: 'case'|'death'|'source'|'site'|'control', label?: T, n?: number }] }
  | { type: 'links', title: T, nodes: [{ id, label: T, kind: 'case'|'contact'|'place'|'event' }], edges: [{ from, to, label?: T }] }
  | { type: 'timeline', title: T, items: [{ when: T, text: T }] }
  | { type: 'chromatogram', title: T, zoom: number, main: 0..1, peaks: [{ id, at: 0..1 }],   // chromatogram: ×1 shows the product alone,
      runs: [{ label: T, pct: { [peakId]: number } }], note?: T }                     // ×zoom its traces, numbered in `peaks` order
  | { type: 'nightcam', title: T, hours: [from, to],                                   // infrared camera on a tapped tree, hours may pass 24 (30 = 06:00);
      runs: [{ label: T, visits: { cut, stream, pot, near }, skirt: boolean }], note?: T } // totals by place; leave out a place nobody counted. Moments are illustrative
  | { type: 'trend', title: T, start: 'YYYY-MM-DD', unit: string, max: number,             // one measure by day, held against a ruler the player picks;
      points: [{ day, value, known: boolean }],                                            // known: stated in the literature, drawn solid
      rulers: [{ label: T, value, line: T } | { label: T, stamp: T }], note?: T }          // a line, or only a stamp when no number was found
  | { type: 'survey', title: T, homes, people, ill, population, usual, note?: T }          // telephone survey the player dials; usual: background cases to subtract
  | { type: 'panel', title: T, cutoff, wells: [{ label: T, listed: boolean }],              // antibody panel; a well that is not `listed` waits in the drawer;
      runs: [{ label: T, signal: number[] }], note?: T }                                   // signal 0..100 per well, in the order of `wells`; illustrative
  | { type: 'lightbox', title: T, sheets: [{ label: T, kind: 'person'|'bird'|'mosquito',    // transparent sheets to stack; two sheets meet where a point has
      holder: T, points: [{ lat, lon, label: T, n?: number }] }], note?: T }               // the very same lat and lon on both
  | { type: 'kin', title: T, people: [{ id, gen: 0..2, x: column, sex: 'f'|'m', label: T,     // one family seen as a tree, as blood ties, and by who came to a farewell;
      ill?, came?, source?: true (exactly one), kin?: 'vow'|'adopted' }],                  // `kin` marks a tie that is not blood. Every sentence is counted from the data
      couples: [id, id][], children: [parent, child][], note?: T }
  | { type: 'lexis', title: T, from, to, stop, maxAge, dots: number,                       // year across, age up; born after `stop` = below the slanting line, always empty
      known: [{ year, age }], note: T }                                                    // known: lowest ages on record. The dots are generated, so the note must say so
  | { type: 'outfall', title: T, from (year), land: [x, y][], river: [x, y][], plant: { label: T, x, y },  // a drain that is moved, and the patients month by month; x and y 0..1;
      outlets: [{ label: T, x, y, on, off }] (two), places: [{ label: T, x, y, outlet }],  // months count from January of `from`; one outlet is open in every month, and the chart ends with the second
      waves: [{ pace: [first, last, patients][], at: [place, patients][] }], note: T }     // totals of `pace` and `at` must agree; months within a stretch are dealt out evenly
  | { type: 'hair', title: T, unit, line, half (days), length (cm),                        // a lock of hair: the root is now, each cm a month further back;
      strands: [{ label: T, level, stopped?: months }], note: T }                          // computed from `half`, so the note must say that the locks are examples
  | { type: 'piles', title: T, note?: T, views: [{ label: T, unit: 'people'|'things', say: T,   // the same people sorted again by each question; the dots walk. At least two views;
      piles: [{ label: T, n, hot?: true }] }] }                                            // views that count people must agree on the total
  | { type: 'assay', title: T, groups: [{ label: T, n }] (two), note: T,                   // one substance after another in two groups, a dot a person;
      tests: [{ label: T, found: [[hits, tested], [hits, tested]] }] }                     // whoever was not tested stays an open dotted ring, never a negative
```

Authoring rules
- Every path must reach an `ending`; no dead ends; at least 3 endings per case with different tones where the
  material allows (not every case can end well).
- Include real analytic work: read a line list, compute an attack rate / relative risk, read an epidemic curve
  (point-source vs propagated), spot the outlier that cracks the case, choose a case definition, decide whom to trace.
- Historical cases must be factually accurate; anything invented is declared in `debrief.dramatized`. Use roles rather
  than names for private individuals in recent events; widely documented historical figures may be named.
- Tone: restrained, human, professional. No gore for its own sake; no operational detail that could help cause harm
  (never give pathogen enhancement, production or dissemination specifics — the game is about detection and response).
- A structural validator will check: ids unique, all `to`/`show`/`answer` references resolve, reachability, text
  completeness in three languages.
