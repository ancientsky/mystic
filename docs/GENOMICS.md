# Genomics — the analysis bench, its model, and where its numbers come from

`src/sim/genomics.js` (engine) · `src/ui/hud/genomics.js` (panel) · `tests/sim/genomics.test.mjs` ·
strings `sim.gen.*`, `sim.action.gen.*`, `hud.gen.*`.

The bench exists to make one point playable: **a similarity figure is not a source**. A percentage is a count of
differences; a count of differences is a span of years; and both are read against whatever sequences happen to be
public. A commander who skips those two conversions, or forgets the third, will name the wrong country on the
evening news and spend the rest of the run paying for it.

## 1 What the player does

| Action | What it is |
|---|---|
| `gen.run` | Sequence patient, animal or environmental samples from one node. Runs take 3–12 days; the genomics programme level sets how many genomes come back and how fast. |
| `gen.match` | Ask the public databases for the closest published sequence. |
| `gen.clean` | Curate the reference set (patent filings, laboratory constructs, mislabelled entries) before a clock is fitted to it. |
| `gen.share` | Deposit our genomes, with dates and places. Credibility and solidarity; the records go into the database everyone reads. |
| `gen.call` | Sign an interpretation: one local chain, repeated spillover, introduced from outside, or *not yet established*. |

The reading the player signs is judged against the truth **and** against what they had in hand. A right reading
re-aims the response for 60 days (tracing and infection control for a chain; the animal side for spillover; entry
screening for importation). A wrong one, or a right one signed on two genomes, costs credibility; naming a country
costs the relationship as well, and costs it twice over when the naming was wrong. `hold` — saying the source is not
established and listing what would settle it — is never scored as wrong.

## 2 The model

* Every sampled virus belongs to a **lineage**. A lineage is a branch off its parent carrying
  `Poisson(rate × years)` substitutions; a sample adds its own private draw for the time since its lineage began.
  The distance the player sees between two genomes is the sum of the branches back to their common ancestor.
* **One chain** gives 0–2 differences, because the branches are weeks long. **Separate introductions** out of an
  unsampled animal population give tens, because each one comes off a branch that has been circulating for months to
  years. That is the 0–1 versus 5-or-more rule the panel states, and the reason it is a rule of thumb and not a law.
* The **public database** is built from sequencing capacity, not from epidemiology: two or three well-resourced
  regions hold three quarters of the records, and whole corridors hold a handful. The "closest published sequence" is
  therefore drawn from where people sequence. When the player's own region is thinly represented, the panel says so.
* One reference sequence may be a **recombinant**: its halves have different ancestries, so a single similarity
  figure averages two different answers. The panel flags it.
* Until the reference set is curated, the fitted rate is far too slow (R² ≈ 0.08) and every date that follows is
  stretched. Curating it restores the rate and the fit. This is modelled, not decorative: the interval the player
  quotes changes.
* The engine keeps its own PRNG stream (`state.gen.rng`), so adding the bench does not shift any other draw.

The truth (`trueCall`) is never in the view; it appears in `summarize().genomics` for the after-action review only.

## 3 Clock rates

`CLOCKS` holds substitutions per site per year and a genome length; the player works in the derived substitutions
per genome per year. Rates are rounded, and they are averages over a whole genome — real analyses fit a clock to the
data in front of them, region by region and gene by gene.

| Key | Used by | Site rate | Genome | ≈ per genome / year | Source |
|---|---|---|---|---|---|
| `merslike` | `mers`, other coronaviruses | 4.3 × 10⁻⁴ | 30,100 | 13 | Pond, "MERS phylogenetic atlas", 31 Dec 2026 (community-level AutoClock estimate, 12.98/yr). Chen et al., *Viruses* 2020;12(5):540 give a faster whole-set mean of 7.43 × 10⁻⁴ (95% HPD 6.03–9.16 × 10⁻⁴). |
| `sarslike` | `sarsx` | 8.0 × 10⁻⁴ | 29,900 | 24 | The rate commonly fitted to SARS-CoV-2 through the pandemic (~2 substitutions per genome per month). |
| `influenza` | `fluh5` | 2.3 × 10⁻³ | 13,500 | 31 | Influenza A whole-genome rates; segment rates differ widely (HA fastest). Approximate. |
| `filovirus` | `ebola` | 1.2 × 10⁻³ | 18,900 | 23 | Gire et al., *Science* 2014, the Sierra Leone 2014 sequencing study. |
| `paramyxo` | `nipah`, `measles` and the default | 5.0 × 10⁻⁴ | 15,900 | 8 | Order-of-magnitude figure for paramyxoviruses. Approximate. |
| `flavivirus` | `dengue`, `yfever`, vector-borne | 7.5 × 10⁻⁴ | 10,700 | 8 | Order-of-magnitude figure for mosquito-borne flaviviruses. Approximate. |
| `poxvirus` | `mpox` | 3.0 × 10⁻⁵ | 197,000 | 6 | The accelerated, APOBEC3-driven rate of the human-adapted clade (O'Toole et al., *Science* 2023); the zoonotic clade is far slower. |
| `bacterium` | `cholera`, `plague` | 8.0 × 10⁻⁷ | 4.1 × 10⁶ | 3 | Core-genome SNPs per year for an epidemic bacterial clone. Approximate; varies hugely by species. |

Anything marked approximate is a reasonable textbook figure chosen so that the gameplay distances land in the right
band. Do not quote these numbers as findings: the panel is a teaching instrument, not a published analysis.

## 4 Where it came from

The design follows a public, technical reading of the WHO report of 31 December 2026 on the Urumqi MERS cluster and
of the "99.87% similar to a 2025 Kazakhstan camel sequence" figure in it, by Sergei Pond (Temple University):

* <https://spond.github.io/CV.js/blog/2026-12-31-mers-phylogenetic-atlas.html> (technical)
* <https://spond.github.io/CV.js/blog/2026-12-31-mers-plain-english.html> (plain English)

The points the game takes from it: 99.87% over ~30,118 nt is about 39 differences; at 13–13.7 substitutions per
genome per year that is roughly 2.85–3.00 years of separation, so the common ancestor sits around the turn of
2024–2025 rather than in the sampled camel; of 786 curated public MERS genomes, 75% are from Saudi Arabia and the
UAE, while the whole Central/South/East Asian corridor holds one animal genome, so the "closest public match" tracks
sequencing effort and cannot establish direction; the reference camel sequence is itself a recombinant; and the
question that would settle the cluster — 0–1 differences between the three cases, or several — needs the sequences to
be released.

No real cluster, country, laboratory or person is represented in the game. The bench is generic: it runs on whatever
scenario is being played.

## 5 Extending it

* A scenario can be given its own clock by adding a key to `CLOCKS` and a branch to `clockFor`, plus
  `hud.gen.clock.<key>` in all three languages (the test checks this).
* New readings would go in `GEN_CALLS`, `trueCall`, `applyGenomicsX` and `evidenceFor` together — a reading with no
  evidence test and no effect is decoration.
* The actions are era-gated from 1995 (`era: { from: 1995 }`), and the HUD hides the bench entirely in a year whose
  era has no genomics term (`.hud.no-genomics`). A 1918 replay has no bench to open.
