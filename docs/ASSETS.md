# Third-party inventory

Everything in the shipped site that was not made for this project. `tests/core/security.test.mjs` fails when a file in
`assets/` or `vendor/` is missing here or the bundle's hash differs. In-game credits: `src/ui/screens/credits.js`.

## Code

| File | Origin | Version | Licence |
|---|---|---|---|
| `vendor/three.bundle.js` | three.js and the add-ons listed in `scripts/build-vendor.mjs` (npm `three`, bundled by esbuild 0.28.2) | 0.188.0 | MIT, © 2010-2026 Three.js Authors |

SHA-256 of the bundle: `b0b2b9ec0f776e0521e76fc3bda653164bc0013cc3ec44a0828f30c9388d516f`.
`npm ci && npm run build:vendor` produces this exact file (checked 2026-12-29). There are no other runtime dependencies,
no CDN, and nothing is loaded from another origin. `esbuild`, `subset-font` (BSD-3-Clause) and `@fontsource/*` are
build tools only and are never deployed.

## Fonts (all SIL Open Font License 1.1)

| File (`assets/fonts/`) | Origin | Notes |
|---|---|---|
| `orbitron-latin-700-normal.woff2` | npm `@fontsource/orbitron` 6.0.0, byte-identical | © The Orbitron Project Authors |
| `rajdhani-latin-500-normal.woff2`, `rajdhani-latin-700-normal.woff2` | npm `@fontsource/rajdhani` 6.0.0, byte-identical | © Indian Type Foundry |
| `jetbrains-mono-latin-400-normal.woff2` | npm `@fontsource/jetbrains-mono` 6.0.1, byte-identical | © The JetBrains Mono Project Authors |
| `mystic-serif-tc-core.woff2`, `mystic-serif-tc-rest.woff2` | Noto Serif TC, google/fonts `ofl/notoseriftc` at commit `ba5b6e57` | Weight 700 instance, subset. Licence file: © 2012 Google Inc. |
| `mystic-serif-jp-core.woff2`, `mystic-serif-jp-rest.woff2` | Shippori Mincho Bold, google/fonts `ofl/shipporimincho` at commit `ba5b6e57` | Subset. © 2021 The Shippori Mincho Project Authors |

The subsets are modified versions, so they carry their own family names (`Mystic Serif TC`, `Mystic Serif JP`).
`scripts/build-fonts.mjs` checks the SHA-256 of both originals. The licence texts are deployed next to the fonts:
`OFL-noto-serif-tc.txt`, `OFL-shippori-mincho.txt`, `OFL-orbitron.txt`, `OFL-rajdhani.txt`, `OFL-jetbrains-mono.txt`.

## Earth and sky (`assets/textures/`)

| File | Origin | Licence and credit |
|---|---|---|
| `earth-day-2k.jpg`, `earth-day-4k.jpg`, `earth-day-8k.jpg` | NASA Blue Marble Next Generation, December 2004 | Public domain. NASA Earth Observatory (R. Stöckli) |
| `earth-lights-2k.jpg`, `earth-lights-4k.jpg`, `earth-lights-8k.jpg` | NASA Black Marble 2016, reduced to a light mask | Public domain. NASA Earth Observatory / NOAA NGDC |
| `earth-clouds-2k.jpg`, `earth-clouds-4k.jpg`, `earth-clouds-8k.jpg` | NASA Visible Earth, Blue Marble clouds; one storm south of Taiwan retouched (`scripts/build-textures.py`) | Public domain. NASA Visible Earth |
| `earth-topo-2k.jpg`, `earth-topo-4k.jpg`, `earth-topo-8k.jpg` | NASA Blue Marble topography from the GEBCO_08 Grid | NASA imagery is public domain. The grid is free to use with attribution to GEBCO |
| `starmap-2k.jpg`, `starmap-4k.jpg` | NASA SVS Deep Star Maps 2020 | Public domain. NASA/GSFC SVS; Gaia DR2: ESA/Gaia/DPAC |
| `earth_normal_2048.jpg`, `earth_specular_2048.jpg` | three.js r170 `examples/textures/planets`, byte-identical | Repository licence MIT. The original author of the planet maps is not stated there |
| `night-sky.png` | vasturiano/three-globe `example/img`, byte-identical; background of the no-WebGL stage | Repository licence MIT. Image source not stated there |
| `earth-blue-marble.jpg`, `earth-night.jpg`, `earth-topology.png`, `earth-water.png` | three-globe `example/img`, byte-identical. **Not used** | As above; the images derive from NASA imagery |
| `earth_clouds_1024.png` | three.js r170 examples, byte-identical. **Not used** | As above |

Processing steps are in `docs/RENDER_API.md`, "Assets and licences".

## Geography (`assets/geo/`)

| File | Origin | Licence and credit |
|---|---|---|
| `countries.json`, `countries-hi.json`, `cities.json`, `airports.json` | Natural Earth 1:110m, 1:50m, populated places, airports | Public domain |
| `taiwan.json` | taiwan-atlas TopoJSON of the Ministry of the Interior's county boundaries | taiwan-atlas is MIT. Source data: Taiwan open government data (OGDL 1.0, attribution to the Ministry of the Interior) |
| `taiwan-dem.png` | Mapzen / AWS Terrain Tiles, zoom 9 | Attribution required: USGS (SRTM, GMTED2010), NOAA (ETOPO1) and the other Terrain Tiles sources |

## Sound (`assets/audio/*.mp3`)

All 45 instrument files are edited from VSCO 2 Community Edition and the Versilian Community Sample Library (Versilian
Studios), both **CC0 1.0**. Details in `docs/AUDIO_API.md`. Music and effects are composed for this project.

## Narration (`assets/voice/<lang>/*.mp3`)

AI voices made for this project from written descriptions; they copy no real person. Generated with these models, which are
not part of the site:

| Model | Language | Licence |
|---|---|---|
| BreezyVoice, MediaTek Research | zh-TW | Apache-2.0 |
| Qwen3-TTS 1.7B, Alibaba Cloud | en, ja | Apache-2.0 |

The scripts are the game's own texts. How to record again: `docs/AUDIO_API.md`, Recorded narration. All other lines are spoken
by the voices of the player's own device.

## Made for this project

`favicon.svg` and `assets/icons/` (`icon-192.png`, `icon-512.png`, `icon-maskable-192.png`, `icon-maskable-512.png`,
`apple-touch-icon.png` from `scripts/build-icons.mjs`; `grain.png`; `og.jpg`, which shows the NASA imagery above).

## Soundtrack (`assets/soundtrack/`)

Two albums, 32 pieces, composed and rendered for this game by `dev/soundtrack-build/`: `01-three-am.mp3`, `02-empty-platform.mp3`, `03-last-train.mp3`, `04-contact-tracing.mp3`, `05-cordon-tango.mp3`, `06-one-bed-apart.mp3`, `07-mosquito-swing.mp3`, `08-night-market.mp3`, `09-tin-roof.mp3`, `10-serotype-blues.mp3`, `11-soy-milk.mp3`, `12-origin-unknown.mp3`, `13-the-curve.mp3`, `14-not-come-back.mp3`, `15-all-clear.mp3`, `16-off-shift.mp3` (Night Shift Radio); `17-bed-seven.mp3`, `18-zero-four-twelve.mp3`, `19-first-flight.mp3`, `20-southern-summer.mp3`, `21-last-scooter.mp3`, `22-snow-lantern.mp3`, `23-umbrella.mp3`, `24-highland-mist.mp3`, `25-kopi.mp3`, `26-county-line.mp3`, `27-quarantine-reel.mp3`, `28-gauze-mask-rag.mp3`, `29-chain-of-transmission.mp3`, `30-two-oclock-briefing.mp3`, `31-never-say-quiet.mp3`, `32-lights-on.mp3` (Field Frequencies). `cover.jpg` and `cover-2.jpg` are drawn by
`dev/soundtrack-build/cover.mjs` and `cover2.mjs`. `LICENSES.txt` is part of the album download. The compositions quote no existing work;
the instruments are recordings from these libraries:

| Library | Used for | Licence |
|---|---|---|
| Salamander Grand Piano V3, Alexander Holm (`sfzinstruments/SalamanderGrandPiano`) | grand piano | **CC BY 3.0: the credit must stay wherever the music is published** |
| VSCO 2 CE, VCSL (Versilian Studios) | strings, winds, brass, harp, harmonica, recorder, mallets, percussion, and the sampled FM synthesizer in `21-last-scooter.mp3` | CC0 1.0 |
| Karoryfer Samples: Meatbass, Weresax, Shinyguitar, Swirly Drums, Bigcat Cello | bass, saxophones, archtop guitar, brushes, cello | CC0 1.0 |
| Virtuosity Drums; `sfzinstruments/aliexpress-erhu`; FreePats Spanish Classical Guitar | drums; erhu; guitar | CC0 1.0 |
| MuseScore_General SoundFont, S. Christian Collins, Michael Cowgill, Frank Wen | accordion, electric piano, electric and steel-string guitar, bass guitar, banjo, organ, baritone saxophone, choir | MIT, notice in `LICENSES.txt` |

Facts in the liner notes of Field Frequencies: *quarantine*, forty days in Venice (CDC, History of Quarantine; Emerging
Infectious Diseases 2013;19(2):254-259); gauze mask rules in 1918 (Influenza Encyclopedia, University of Michigan,
influenzaarchive.org); the kundiman, triple time, minor to major (Wikipedia, Kundiman). The people, the inn and the umbrella are fictional.
