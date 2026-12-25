# Audio API

`src/audio/index.js` implements DESIGN.md §5.4. All sound is synthesised in the browser: no audio files, libraries or
network requests. Try everything in `dev/audio-demo.html` (`npm run serve`, then open `/dev/audio-demo.html`).

```js
import { createAudio } from './audio/index.js';
const audio = createAudio();
audio.prepare();                       // optional, during the loading screen
button.onclick = () => audio.unlock(); // required once, inside a user gesture
```

Every method is safe to call at any time, including before `unlock()` and where Web Audio or speech is missing.
Nothing throws. Volumes, music state and ambience set before `unlock()` take effect on unlock; `sfx()` before it is ignored
(an effect requested in the same click as `unlock()` plays as soon as the context runs).

## Methods

| Method | Notes |
|---|---|
| `prepare() → Promise` | Renders sampled instruments (piano, strings, drums, braam) off the main thread. `unlock()` starts it if you do not. Until it finishes (about 5 s on a slow machine) the score plays with synth layers only. |
| `unlock() → Promise<boolean>` | Creates and resumes the context. `false` means blocked or unsupported; call it again from the next gesture. |
| `setVolumes({ master, music, sfx, voice, ambience })` | 0..1, any subset. Defaults `0.8, 0.6, 0.8, 1, 1`. Ambience follows `sfx`, scaled by the optional `ambience`. Setting `voice` or `master` to 0 stops speech. |
| `setMuted(bool)` | Short fade. Muting also stops speech. |
| `setMusicState({ mood, intensity })` | Either field may be omitted. `mood: 'none'` fades the score out. |
| `sfx(name, { pan, gain, pitch }) → boolean` | `pan` -1..1, `gain` 0..2 (default 1), `pitch` as a frequency ratio. `false` = unknown name, rate-limited or not running. |
| `setAmbience({ kind, level })` | `'ops-room'`, `'space'`, `'none'`. Default level 0.6; 0.4–0.7 sits well under the score. |
| `speak(text, opts) → Promise<{ status }>` | See Speech. Never rejects. |
| `stopSpeech()` | Stops the current line and clears the queue. |
| `getVoices(lang)` | Best first: `[{ voiceURI, name, lang, local, selected }]`. Browsers load voices late, so read it when the settings panel opens. |
| `setVoice(lang, voiceURI \| null)` | Overrides casting for all roles in that language. `null` = automatic. Persisting it is the caller's job. |
| `estimateSpeech(text, lang) → seconds` | Reading time, for pacing subtitles when speech is unavailable. |
| `on(type, fn) → off` | `speechstart`, `speechchunk`, `speechend`. |
| `suspend()` / `resume()` | Hidden tabs are handled automatically. Use these for other reasons, such as a full freeze. Do not call `suspend()` for the pause button: music should continue while the player thinks. |
| `dispose()` | Releases everything; the instance is dead afterwards. |
| `SFX_NAMES` | Array of all effect names. |

## Music: choosing mood and intensity

Call `setMusicState` as often as you like (daily is fine): repeats are free and intensity is smoothed over about a bar.
A mood change waits for the next bar; `crisis`, `victory` and `defeat` cut in on the next beat.
Avoid flapping between moods. Add hysteresis, e.g. enter `crisis` above 0.7 and leave it below 0.55.

| Mood | Character | Use for |
|---|---|---|
| `menu` | Slow D minor; the MYSTIC theme on piano, choir and horns | Title, credits (0.4–0.7) |
| `briefing` | Pulse, clock ticks, restrained sequence | Scenario setup, briefings, reports (0.3–0.5) |
| `calm` | Sparse pads and felt piano | Early days, controlled outbreak (0–0.5) |
| `tension` | Pulse, string ostinato, risers | Growth, new clusters, pending decisions (0.3–0.8) |
| `crisis` | Full percussion, dissonant clusters, braams | Exponential spread, hospitals overwhelmed (0.4–1) |
| `hope` | D major, piano and strings | Vaccine approval, R below 1, falling curve (0.3–0.7) |
| `victory` / `defeat` | Stinger, then a sustained bed | Endings and the after-action review |

Intensity adds layers, raises rhythmic density, opens filters and nudges tempo within the mood. A useful mapping is a
blend of growth rate, hospital load and lost confidence. Small steps are audible, so there is no need to use extremes.
Each eight-bar section picks its own progression, key, patterns and orchestration, and the theme returns every few
sections, so the score does not loop.

## Effects

| Group | Names |
|---|---|
| Interface | `ui.hover` `ui.click` `ui.open` `ui.close` `ui.error` `typewriter` `tick` `save` |
| Alerts | `alert.minor` `alert.major` `alert.critical` |
| Decisions | `decision.open` `decision.choose` |
| Operations | `deploy` `arrive` `research.done` `radio` |
| Drama | `variant` `pheic` `milestone` `whoosh` `impact` `heartbeat` `geiger` |

- Each name is rate-limited, so `typewriter` may be called per character and `ui.hover` per element.
- Large effects briefly dip the score by themselves. Play one large effect per moment: `pheic` already contains an impact.
- `decision.open` has a 0.45 s rise before its hit; start the panel animation together with the call.
- For map events, pass `pan` from the screen position: `(x / width) * 2 - 1`, scaled by about 0.7.

## Speech

`speak(text, { lang, role, priority, interrupt })` uses the browser's own voices.

- `lang`: `'zh-TW'`, `'en'`, `'ja'`. For zh-TW a Taiwanese voice is preferred, then Mandarin (zh-CN), then Cantonese (zh-HK).
- `role`: `narrator` (slow, low), `advisor` (neutral), `ops` (clipped, with radio clicks), `news` (brisk). Roles get
  different voices when the system has several good ones.
- `priority`: higher speaks first. Defaults: narrator 3, advisor 2, ops 1, news 0. The queue holds eight lines; the
  least important is dropped when it overflows.
- `interrupt: true` replaces the current line and drops queued lines of equal or lower priority.
- Long text is split at sentence ends, because Chrome cuts utterances off after about 15 s.
- Music and ambience duck by 8–9 dB while a line plays.

The promise resolves with a `status`: `done`, `interrupted`, `stopped`, `dropped`, `muted`, `unavailable`, `locked`
(no user gesture yet), `error` or `empty`. For anything that did not speak it resolves **early**, so scenes that rely on
speech for pacing need a floor:

```js
const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));
const { status } = await audio.speak(line, { lang, role: 'narrator' });
if (status === 'muted' || status === 'unavailable') await wait(audio.estimateSpeech(line, lang));
```

Events: `speechstart { id, text, lang, role, seconds }`, `speechchunk { id, text, index, total, seconds }` (one or two
sentences: the right size for a subtitle), `speechend { id, text, lang, role, completed }`. They fire only for lines that
are really spoken, so show subtitles from your own text when the status is `muted` or `unavailable`.

**Privacy:** voices with `local: false` (Google and Microsoft "Online") are the most natural, and the browser sends the
spoken text to its vendor to render them. The game makes no request itself, but do not pass private or player-typed text to
`speak()`. Offer the local voices in settings.

## Testing and internals

- `audio._debug.analyser` taps the final output; `audio._debug.stats()` reports mood, tempo, live voices and nodes.
- `createEngine(ctx, { seed, bank })` in `src/audio/engine.js` also runs in an `OfflineAudioContext`; call
  `engine.tick(0.12)` from `ctx.suspend(t)` callbacks.
- Files: `mixer` (buses, reverbs, delay, limiter), `theory` (harmony, theme, rhythm and mood data), `music` (sequencer),
  `instruments` and `bank` (orchestra), `sfx`, `ambience`, `synth` (effect primitives), `voice` (node lifetime), `speech`.
- The output stage is a limiter followed by a soft ceiling at -0.26 dBFS, so the mix cannot clip.
