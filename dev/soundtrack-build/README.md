# How the soundtrack was made

Everything is a program: scores are text, instruments are recordings, mixing and mastering are numpy. Not used by the game
and not deployed; kept so that a piece can be corrected and rendered again.

| File | Job |
|---|---|
| `songs/s01.py` … `s32.py` | one piece each: chords, melodies (`A4:.5'` = note, beats, accent), who plays what |
| `score.py`, `parts.py` | notation, bar-line and harmony checks, voicing, walking bass, comping, bossa, swing, tremolo |
| `bank.py` | reads the libraries, measures pitch, level and onset of every sample, caches the result |
| `engine.py` | sampler, equaliser, reverberation, compressor, loudness (LUFS) and limiter |
| `build.py` | `python3 build.py 01 05 13` → `out/*.wav` (48 kHz, 24 bit), three at a time, 12–50 s each |
| `analyze.py` | `python3 analyze.py out/*.wav`: spectrum, dynamics, peak, and what an audio classifier hears (needs YAMNet in `dl/`) |
| `dissonance.py` | lists held semitone clashes between parts that the chord does not explain |
| `cover.mjs`, `cover2.mjs`, `encode.py`, `tracks.json` | cover, titles, tagged MP3 (V2) and FLAC |

Needs Python 3.11+ with `numpy numba scipy soundfile soxr`, ffmpeg, and clones of the libraries in `$OST_SAMPLES` under these names:
`a` sgossner/VSCO-2-CE, `b` sgossner/VCSL, `salamander` sfzinstruments/SalamanderGrandPiano, `nylon`
freepats/spanish-classical-guitar, `erhu` sfzinstruments/aliexpress-erhu, and from sfzinstruments `karoryfer.`: `weresax`,
`meatbass`, `shiny` (shinyguitar), `swirly` (swirly-drums); `bcello` karoryfer-bigcat.cello, `vdrums` virtuosity_drums.
The accordion, electric piano, electric and steel guitar, bass guitar, banjo, organ, baritone saxophone and choir come from `MuseScore_General_Full.sf2` (Debian package `musescore-general-soundfont-lossless`).
Licences: `docs/ASSETS.md`. After rendering, run `encode.py` and update `seconds` in `src/audio/soundtrack.js` if a length changed.

Checked by measurement only: pitch, loudness, peaks, harmony lint. Nobody had listened when this was written.
