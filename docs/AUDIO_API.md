# Audio API

`src/audio/index.js` implements DESIGN.md §5.4. The score is composed as notes and performed live by the browser on
recorded orchestral instruments; effects and places are synthesised, some with recorded layers. Nothing is fetched except
the instrument files in `assets/audio/` (about 7 MB, same origin). Hear everything in the audition room:
`node scripts/serve.mjs 8104`, then open `/dev/audio-demo.html`.

```js
import { createAudio } from './audio/index.js';
const audio = createAudio();           // { quality: 'auto' | 'high' | 'low' } optional
audio.prepare();                       // optional, during the loading screen
button.onclick = () => audio.unlock(); // required once, inside a user gesture
```

Every method is safe to call at any time, including before `unlock()` and where Web Audio or speech is missing.
Nothing throws. Volumes, music state and ambience set before `unlock()` take effect on unlock; `sfx()` before it is ignored
(an effect requested in the same click as `unlock()` plays as soon as the context runs).

## Methods

| Method | Notes |
|---|---|
| `prepare() → Promise` | Fetches and decodes the core orchestra. `unlock()` starts it if you do not. Until an instrument arrives, or if it fails, a plain synthesised one stands in. |
| `unlock() → Promise<boolean>` | Creates and resumes the context. `false` means blocked or unsupported; call it again from the next gesture. |
| `setVolumes({ master, music, sfx, voice, ambience })` | 0..1, any subset. Defaults `0.8, 0.6, 0.8, 1, 0.8`. Ambience has its own volume: turning `sfx` down leaves it alone (until v0.3.4 it was multiplied by `sfx`; saved settings are converted once). Setting `voice` or `master` to 0 stops speech. |
| `setMuted(bool)` | Short fade. Muting also stops speech. |
| `setMusicState({ mood, intensity, theme, era, records })` | Any subset. `records: true` lets album pieces take turns with the live score (see The album); it is not remembered, every call decides. `mood: 'none'` fades to silence. `theme` leads with one theme (`null` = free choice). `era` is a year or a palette name. |
| `stinger(kind) → boolean` | One scored event in the current key, on the next beat: `badnews` `loss` `discovery` `reveal` `question` `resolve`. |
| `holdMusic(bool)` | The score rests on one held chord until released (24 s at most). `sfx('decision.open')` and `sfx('decision.choose')` do this for you. |
| `playCue({ theme, form, drive, key, bpm, intensity, once })` | One theme in one form from its first bar, now, replacing what plays. Returns seconds, 0 = not started. Silence follows until `setMusicState` names a mood. Use this instead of reaching through `_debug`. |
| `records` | The album player: `play(id)`, `pause(on)`, `stop()`, `seek(s)`, `setMode('mix' \| 'more' \| 'off')`, `info()`, `on(fn) → off`, `yield()`. |
| `playMelody(notes, { voice, tempo, gain, distance })` | One quiet line on a small voice that drifts past. See Far-off tunes. Returns seconds, 0 = not started. `stopMelody()` fades it. |
| `sfx(name, { pan, gain, pitch, duck }) → boolean` | `duck: [dB, seconds]` replaces the effect's own dip in the score. `pan` -1..1, `gain` 0..2 (default 1), `pitch` as a frequency ratio. `false` = unknown name, rate-limited or not running. |
| `setAmbience({ kind, level })` | See Places. Default level 0.6; 0.4–0.7 sits well under the score. |
| `setOutputMode(mode)` | `cinema` full range (default), `headphones` adds crossfeed, `night` is quieter with narrow dynamics and less bass, `small` for phone and laptop speakers. |
| `setCalm(bool)` | Calm audio: no booms, sirens, heartbeats, risers or swarms, and a gentler score. Offer it in settings. |
| `setQuality('auto' \| 'high' \| 'low')` | See Profiles. `'light'` is accepted for `'low'`. A change restarts the current cue after a short gap. |
| `speak(text, opts) → Promise<{ status }>` | See Speech. Never rejects. |
| `stopSpeech()` | Stops the current line and clears the queue. |
| `getVoices(lang)` | Best first: `[{ voiceURI, name, lang, local, selected }]`. Browsers load voices late, so read it when the settings panel opens. |
| `setVoice(lang, voiceURI \| null)` | Overrides casting for all roles in that language. `null` = automatic. Persisting it is the caller's job. |
| `estimateSpeech(text, lang) → seconds` | Length of the recording, else the reading time. For pacing. |
| `canSpeak(text, lang) → boolean` | Can this line be heard here: recorded, or by one of the browser's voices? |
| `prepareSpeech(texts, lang)` | Fetches the recorded ones of these lines ahead, in order. A new call replaces the list. |
| `on(type, fn) → off` | `speechstart`, `speechchunk`, `speechend`. |
| `suspend()` / `resume()` | Hidden tabs are handled automatically. Do not call `suspend()` for the pause button: music should continue while the player thinks. |
| `dispose()` | Releases everything; the instance is dead afterwards. |
| `SFX_NAMES` `AMBIENCES` `MOOD_NAMES` `THEME_NAMES` `STINGERS` `OUTPUT_MODES` | Arrays of valid names. |

## The score

| Theme | Belongs to | Key, metre, tempo |
|---|---|---|
| `main` | MYSTIC, the commander | D minor (D major in triumph), 4/4, 66, 16 bars |
| `responders` | Clinicians, tracers, laboratories | B♭ major, 4/4, 74, 8 bars |
| `outbreak` | The pathogen | C minor / octatonic, 5/4, 92, 8 bars, in canon |
| `loss` | The dead and the bereaved | B minor over a lament bass, 4/4, 50, 8 bars |
| `investigator` | Case files | E dorian, 3/4, 88, 16 bars |
| `taiwan` | Taiwan Command | G major, 4/4, 60, 16 bars, led by recorder and plucked strings |
| `unknown` | The UNKNOWN mystery | Hexatonic E / C / A♭ minor, 4/4, 56, 8 bars, never cadences |
| `phantom` | Phantom Outbreak | F♯ minor, 4/4, 96, 8 bars, left open |

Each can be played as `solo`, `chamber`, `full`, `broken`, `triumphant`, `elegiac` or `air` (accompaniment without the
tune), with or without a rhythmic drive. The conductor chooses a cue for the mood, avoids recent ones, visits related
keys, broadens at endings and leaves silences between cues.

Call `setMusicState` as often as you like (daily is fine): repeats are free and intensity is smoothed over about a bar.
A mood change waits for the next bar line; `crisis`, `victory` and `defeat` come in within a beat or two. Rising danger is
announced by a roll and cymbal; leaving it earns a held note and a breath. Avoid flapping between moods: enter `crisis`
above 0.7 and leave it below 0.55.

| Mood | Character | Use for |
|---|---|---|
| `menu` | Overture: main theme, solo then full | Title, credits (0.4–0.7) |
| `briefing` | Quiet pulse under a theme | Scenario setup, reports (0.3–0.5) |
| `calm` | Solo and chamber cues with silences | Early days, controlled outbreak (0–0.5) |
| `tension` | Running strings, fragments | Growth, new clusters (0.3–0.8) |
| `crisis` | Full percussion and low brass | Exponential spread, hospitals overwhelmed (0.4–1) |
| `hope` | Responders theme, full orchestra | Vaccine approval, R below 1 (0.3–0.7) |
| `victory` / `defeat` | Stinger, then a sequence of cues | Endings and the after-action review |
| `elegy` | Loss theme, sparse | Death reports, memorials (0–0.3). Use instead of `calm` at 0.12 |
| `mystery` | UNKNOWN theme, long silences | UNKNOWN scenario (0.1–0.5) |
| `investigation` | Investigator theme | Case files (0.2–0.6) |
| `phantom` | Phantom theme over a pulse | Phantom Outbreak (0.2–0.6) |
| `taiwan` | Taiwan theme | Taiwan Command (0.2–0.6) |

`era` re-orchestrates everything and plays it through a period medium: `parlour` (before 1900: upright piano, reed organ),
`gramophone` (to 1934: muted brass, field drum, surface noise), `radio` (to 1974), `digital` (to 2007), `now`. Pass the
case file's year and reset with `era: 'now'` on leaving. `theme` also persists until set to `null`.

**Silence.** For "On Foot", cyber chapter 3 and day 56 use `mood: 'none'` with a place: `street`, `server-room`,
`empty-room`. For a death report use `none` or `elegy`, no effects, and room tone.

## The album

`src/audio/soundtrack.js` lists 32 recorded pieces, on two albums (`ALBUMS`), with the moods they suit; `src/audio/records.js` plays them in turn
with the live score, streamed through one `<audio>` element into the music volume (after the glue, before the ducking).

- 45 s of live score, then a piece; after it 70–130 s live (`more`: 6–14 s). Muted, music at 0, data saving or offline: no download.
- A piece not heard yet comes first, then the one heard longest ago, never one of the last four. The order is kept in
  `localStorage` as `mystic.soundtrack.v1`.
- Only where the caller passes `records: true`: title, case archive, career review and the running game (`recordsFit()` in
  `src/game/bindings/audio.js`: not in a crisis, with lost credibility or for an earned victory). Any other call, `playCue`,
  `playMelody` and the stingers `badnews`, `loss`, `reveal` bring the orchestra back at once. Other stingers are dropped while a piece is on.
- A piece outlasts a change of mood by 25 s, so a day of tension does not cut it. A decision pauses it (24 s at most).
- If the file fails or the browser refuses to start it, the live score goes on.
- Played by hand, a piece is followed by the next one of the same album; after the last one the orchestra comes back. A hidden page stops a piece even while it is loading.

Page: `src/ui/screens/soundtrack.js`; words: `src/ui/soundtrack/strings.js`. The MP3s are not precached; the two ZIPs are made by the workflow.
How the pieces were made: `dev/soundtrack-build/README.md`.

## Places

| Kind | What is there |
|---|---|
| `ops-room` | Ventilation, typing, low voices, a distant telephone, radio |
| `space` | Low beating tones, bowed glass and metal |
| `hospital-night` | Two monitors out of step, one ventilator, footsteps, a trolley |
| `field-rain` | Rain on canvas and tin, far thunder |
| `harbour` | Water, rope, gulls, a buoy, a ship's horn |
| `night-market` | Crowd, wok, cups and scooters from two streets away |
| `server-room` | Fans, disks, relays |
| `press-room` | Murmur, shutters, paper, chairs |
| `street` | Wind, a scooter, a doorbell, a dog, birds |
| `wind-coast` | Gusts and surf |
| `archive` | A clock, paper, a door |
| `empty-room` | Room tone and one telephone that nobody answers |
| `none` | Silence |

Voices in these places are murmur only: no words in any language.

## Effects

| Group | Names |
|---|---|
| Interface | `ui.hover` `ui.click` `ui.open` `ui.close` `ui.error` `typewriter` `tick` `save` |
| Everyone's phone | `alert.cbs` (see below) |
| Alerts | `alert.minor` `alert.major` `alert.critical` `notify` `notify.swarm` `phone.buzz` |
| Decisions | `decision.open` `decision.choose` |
| Checkpoints | `checkpoint.decisive` `checkpoint.helped` `checkpoint.theatre` `checkpoint.backfired` |
| Operations | `deploy` `arrive` `research.done` `radio` `static` `centrifuge` |
| Drama | `variant` `pheic` `milestone` `whoosh` `impact` `heartbeat` `geiger` `braam` `sub.drop` `riser` |
| Office | `paper` `stamp` `fax` `teleprinter` `keyboard` `camera` `projector` `glass` |
| Telephone | `phone.ring` `phone.dial` `phone.answered` (one ring, then someone) `phone.unanswered` (rings out, 13 s) |
| Hospital | `monitor` `monitor.flat` `ventilator` |
| Outside | `siren.distant` `scooter` `gust` `thunder` `bell` `footsteps` `door` `doorbell` `knock` |

- Each name is rate-limited, so `typewriter` may be called per character and `ui.hover` per element.
- Tuned effects take their notes from the chord the score is playing.
- Large effects briefly dip the score by themselves. Play one large effect per moment: `pheic` already contains an impact.
- `decision.open` has a 0.45 s rise before its hit; start the panel animation together with the call. `riser` peaks at
  2.85 s, and `notify.swarm` lasts 6.5 s.
- For map events, pass `pan` from the screen position: `(x / width) * 2 - 1`, scaled by about 0.7.
- `phone.buzz` and `siren.distant` are invented. No real emergency-alert tone or ambulance signal is reproduced, and
  none should be added: in many countries broadcasting them is an offence.

### `alert.cbs`: every phone in the room

`sfx('alert.cbs', { phones, straggler, vibrateOnly })`: 1 to 24 handsets (default 14; 5 at most on low quality) go off within
120 ms of each other, slightly out of tune, rattling on desks. `straggler: true` adds one late phone after everybody else
has finished, four seconds after the first (sound: 4.0 to 5.1 s). Without it, at most 2.5 s. Peak about -14 dBFS, 10 dB below the loudest moments of the score; every sound fades in over 35 ms
and the sum passes through its own limiter. With calm audio on, or `vibrateOnly: true`, only the vibration is heard.

It returns `false` and stays silent in the first 60 s after the audio is created and for 90 s after the last time. Show
the visual joke anyway: never depend on the sound.

**It is deliberately not the real tone, and must stay that way.** Public-warning signals (Taiwan's PWS, the US 853 + 960 Hz
pair, Japan's earthquake chime, Korea's, the UK's) work because people have only ever heard them in danger. Playing one in
a game wears that reflex out, can frighten people nearby, and broadcasting one without cause is an offence in some
countries. Ours is original: single notes that fall a tritone (554 to 392 Hz) in a short-short-long rhythm. A test keeps
its notes and main overtones away from 853 and 960 Hz.

### Far-off tunes

`playMelody(notes, { voice, tempo, gain, distance })`

- `notes`: a name from `MELODIES`, or `[[midi | null, beats], …]` with `null` for a rest. Cut at 64 notes or 30 s.
- `voice`: `'musicbox'` (default) or `'chime'`, an electronic truck chime. `tempo` in beats per minute.
- `distance`: 0 in the room to 1 streets away (default 0.7): quieter, duller, more echo. `gain` 0..1.
- One tune at a time; a second call returns 0. It plays on the ambience bus, so it follows the ambience volume.

Shipped: `furElise`, the first eight bars of Beethoven's WoO 59, public domain, checked against the CC0 Mutopia edition.
`maidensPrayer` is Badarzewska's theme (1856), bars 5 to 8, upper line. It was read by eye from a scan of the first edition
(docs/FACTCHECK_ABROAD.md). The line fits its harmony and fills its bars; the octave of the arpeggio in the third bar is a
best guess, and nobody has checked it by ear. `playMelody('maidensPrayer', { voice: 'chime', distance: 0.8 })`.

## Recorded narration

The main cutscenes (prologue, openings, briefings, milestones, set-pieces, acts, endings, epilogues, codas) are read by one
AI voice per language, so they sound the same in every browser, also in one without voices of its own such as Vivaldi.
`speak()` looks a line up by its exact text (`src/audio/recorded.js`). It needs `role: 'narrator'` and no channel;
`live: true` skips the recording, for the voice picker. Everything else, and every line with a slot such as a country or a
number, is still read by the browser. So is a recorded line that cannot be fetched within 3.5 seconds.

- Files: `assets/voice/<lang>/<key><version>.mp3`, mono, 24 kHz, 40 kbit/s, -18 LUFS. Only the language in use is fetched, one
  scene ahead. The service worker keeps what was heard; nothing is downloaded in advance for offline play.
- The list is `src/audio/recorded-lines.js`. Do not edit it.
- **After editing a cutscene text** the line falls back to the browser voice. `node scripts/voice-lines.mjs --missing` lists what
  needs recording; record it, then `node scripts/build-voice.mjs takes.json`. A test fails when more than a tenth is missing.
- Voices: zh-TW is BreezyVoice (MediaTek Research), a woman with a Taiwanese accent; en and ja are Qwen3-TTS. Both models are
  Apache-2.0. The voices were designed from a description and copy no real person. Takes were checked by speech recognition.

## Speech

`speak(text, { lang, role, priority, interrupt, retry })` uses the browser's own voices. `retry: true` is for a voice check:
a voice that stays silent is struck and another one, on the device if there is one, says the line.

- `lang`: `'zh-TW'`, `'en'`, `'ja'`. For zh-TW a Taiwanese voice is preferred, then Mandarin (zh-CN), then Cantonese (zh-HK).
- `role`: `narrator` (slow, low), `advisor` (neutral), `ops` (clipped, over the radio), `news` (brisk), `caller` (on the
  telephone), `announcer` (public address, after a three-note chime), `elder` (slow, low). Roles get different voices when
  the system has several good ones.
- `channel`: `'radio'`, `'phone'`, `'pa'` or `null` overrides the role's channel.
- `priority`: higher speaks first. Defaults: narrator 3; advisor, caller, elder 2; ops, announcer 1; news 0. The queue holds eight lines; the
  least important is dropped when it overflows.
- `interrupt: true` replaces the current line and drops queued lines of equal or lower priority.
- Every sentence is its own utterance, with a pause that depends on the role and the punctuation (a question hangs
  longer, an ellipsis longer still) and a small change of speed and pitch, so lines do not sound read from a list.
- Music and ambience duck by 8–9 dB while a line plays.

The promise resolves with a `status`: `done`, `interrupted`, `stopped`, `dropped`, `muted`, `unavailable`, `locked`
(no user gesture yet), `error` or `empty`. For anything that did not speak it resolves **early**, so scenes that rely on
speech for pacing need a floor:

```js
const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));
const { status } = await audio.speak(line, { lang, role: 'narrator' });
if (status === 'muted' || status === 'unavailable') await wait(audio.estimateSpeech(line, lang));
```

Events: `speechstart { id, text, lang, role, seconds }`, `speechchunk { id, text, index, total, seconds }` (one
sentence: the right size for a subtitle), `speechend { id, text, lang, role, completed }`. They fire only for lines that
are really spoken, so show subtitles from your own text when the status is `muted` or `unavailable`.

**Privacy:** voices with `local: false` (Google and Microsoft "Online") are the most natural, and the browser sends the
spoken text to its vendor to render them. The game makes no request itself, but do not pass private or player-typed text to
`speak()`. Offer the local voices in settings.

### What browser speech cannot do

- The voices are the ones installed on the player's device or offered by the browser. They are synthetic, not actors, and
  they differ between machines. Edge and Safari are usually the most natural; Linux often has none or a robotic one.
- The browser does not let a page process this speech. The `radio`, `phone` and `pa` channels put clicks, line noise and
  chimes **around** the voice. The voice itself is not filtered, panned or given reverb, and does not reach the meters.
- There is no control over emotion or emphasis beyond speed, pitch, volume and pauses.
- Human performances need recorded lines. They would slot in here as files played on the `voice` bus, where filtering,
  room sound and ducking would then work fully.

## Levels

Recorded pieces differ by 6 LU as mixed; `trimDb` in `soundtrack.js` brings each to about -17 LUFS when it is played (#18).
Music is balanced to about -16 LUFS integrated for full cues with every slider up; intimate cues sit 3 to 8 LU lower on
purpose. Defaults are about 5 dB below that. The output ceiling is -1.2 dBFS (samples).

## Profiles

One console line at start names the profile and the reason: `[audio] profile: light (auto, touch device) · buffer … ms · …`

| | `high` | `light` (setting `low`) |
|---|---|---|
| Chosen by `auto` | everything else | touch is the main pointer, or up to 4 cores, or up to 3 GB; or after dropouts in `high` |
| Output buffer (`latencyHint`) | `interactive` (`playback` on touch) | `playback` |
| Scheduled ahead | 0.3 s, up to 1 s after a stall | 0.6 s, up to 1.5 s after a stall |
| Sounding at once: score / effects / places | 120 / 40 / 24 | 28 / 10 / 6 |
| Reverb | five convolvers, up to 2.7 s | two, half a second |
| Compressors | six | three |
| Left out | nothing | echo, sequencer, riser, tremolo, oboe, tuba, glass, small percussion; no loud string and brass layers |
| Played from frozen buffers | nothing | choir, pulse, and the six effects of 100 nodes and more (`prerender.js`, about 0.6 s of offline work after loading) |
| Level | as below | 3 dB lower, high-pass at 60 Hz |

- The output buffer is fixed when the context is created. Switching profile later changes everything else.
- A watchdog compares the audio clock with the wall clock and reads the browser's dropout count where there is one
  (`playbackStats`). Two bad 4 s windows out of five: `auto` moves from `high` to `light`; `light` gives up a third of its
  voices, twice at most; an explicit `high` stays and says so once in the console. Pauses and hidden tabs do not count.
- `audio._debug.stats()` has `profile`, `why`, `horizon`, `dropouts: { lost, underruns }` and `rejoins`.
- After a page stall longer than the look-ahead the score rejoins at the next step. It never fires the missed notes at once.

## Testing and internals

- `audio._debug.analyser` taps the final output; `audio._debug.stats()` reports mood, theme, form, bar, live voices and nodes.
- `createEngine(ctx, { seed, bank, light })` in `src/audio/engine.js` also runs in an `OfflineAudioContext`: call
  `engine.tick(0.3)` from `ctx.suspend(t)` callbacks every 0.1 s. `dev/audio-lab.js` has a renderer and loudness analysis.
- `themes` (melodies, harmony) → `harmony` (voice leading, counterpoint) → `arrange` (orchestration) → `conductor`
  (performance, using `cues` for spotting) → `orchestra` (players, seats) → `samples`. Then `mixer`, `sfx*`, `synth`,
  `ambience`, `speech`, `voice` (node lifetime).
- After changing an effect recipe, measure its raw peak (`trigger(name, { raw: true })`) and update `sfx-levels.js`.
- `dev/audio-r1/` is the round-1 engine, kept only for the A/B switch in the audition room. The game does not load it.

## Recordings and licences

The instrument files are edited from two libraries, both released under **CC0 1.0** (public domain dedication), so no
attribution is required. We give it anyway:

- **VSCO 2: Community Edition**, Versilian Studios. Recorded by Sam Gossner and Simon Dalzell, sample cutting by Elan
  Hickler / Soundemote. <https://github.com/sgossner/VSCO-2-CE>
- **Versilian Community Sample Library (VCSL)**, Versilian Studios LLC. <https://github.com/sgossner/VCSL>

`dev/audio-build/build-samples.py` rebuilds `assets/audio/*.mp3` and `src/audio/manifest.js` from clones of both.
All melodies, harmony, arrangements and effects were written for this project.
