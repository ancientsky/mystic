# Offline play, updates and loading

## Service worker (`sw.js`, `src/core/pwa.js`, `scripts/build-sw.mjs`)

- The deploy workflow assembles the site and then runs `node scripts/build-sw.mjs _site`. It writes a SHA-256 list of
  every file into `sw.js` and the build id into `<meta name="build">`. In the repository the id is `dev`, and then no
  worker is registered: local development is never cached.
- All paths are relative to the worker's own URL, so it works at `/mystic/` or anywhere else. Its scope is that folder.
- **Shell** (code, styles, geography, Latin fonts, icons): cached at install in `mystic-shell-<build>`. Files that did
  not change are copied from the previous version instead of downloaded.
- **Media** (textures, audio, CJK fonts): kept in `mystic-media`, cached when first used. Once the title is up the rest
  is fetched in the background, in this order: base textures and the font of the language, audio, then 8K textures when
  the tier uses them. On a slow connection only the first group is fetched.
- The soundtrack (`assets/soundtrack/*.mp3`, 118 MB) is never cached: offline, the live score plays alone.
- The narration (`assets/voice/`, about 12 MB per language) is not in the file list. Each line is kept in `mystic-voice` once it
  has been heard. A new recording has a new name.
- `dev/` is never cached. The published audio demo works online only.
- Every file is checked against its hash before it is stored. A half-finished deployment therefore fails to install and
  is tried again later, instead of mixing two versions.

### Updates

0. Every launch asks the server for a new version straight away (`early()`). `register()` alone does not.
1. A new version installs in the background and waits. The page that is open keeps its own files, including modules it
   has not imported yet.
2. If it is ready before "Begin" is pressed, or while the title is out of sight, the page reloads into it without asking.
   Otherwise the player is offered it on the title only, never during an operation or a cutscene.
3. "Update now" activates it and reloads, unless another tab has the game open: then the player is asked to close it.
4. Without an answer, the new version takes over once every tab is closed.

**A device that stays old.** Versions up to 0.1.0 never asked for updates themselves; the browser does so only about 40 s after
the title appears, so short visits never got one. `update/` (Settings, or https://ancientsky.github.io/mystic/update/) is a page no
worker caches. It finds the new version, waits for it, puts it to use and leaves the saves alone. Keep that address working.
The worker's own installation is all or nothing, so the page first downloads each file with retries into the new version's cache,
where the worker finds it. If that fails it shows the reason and offers the game straight from the network (it unregisters the worker).

To test locally: copy the site as the workflow does, run `build-sw.mjs` on the copy, and serve its parent folder with
`scripts/serve.mjs`.

## When the game does not start (`src/boot-guard.js`)

`src/main.js` imports about ninety files before it runs. If one is damaged, missing, blocked or from another version, none of
them run and only the `#preboot` picture is left. A plain script in the head watches for that: a module error, or 20 seconds
without any new file. It repairs in steps, one per page load, counted in `sessionStorage` so that it can never loop:

1. The page came from the service worker: unregister it and reload. The caches stay, and the next start installs it again.
2. Fetch the start files again with `cache: 'reload'`, which also replaces the browser's own copies, and reload.
3. Show the file that failed, and a button to try again.

Nothing is touched without a connection, and saves never are. The worker also goes to the network when CacheStorage fails or does not
answer within 5 seconds, and it checks the content of a stored file before it carries it over to a new version (so does `update/`).
Tests: `tests/core/boot-guard.test.mjs`.

## Loading

The boot screen shows four parts, a weighted percentage and the megabytes that really came over the network. When the
browser reports data saving or 3G and slower, `quality: 'auto'` starts at `low` with light audio and says so. After 15
seconds a line explains that the first visit takes longest. Without WebGL 2, or when an image fails to load, the game
runs on a still planet and says why.

Transfer on a first visit (text gzipped at level 6, as GitHub Pages does; zh-TW):

| Tier | Until "Begin" | 12 s after the title | In an operation | 8K textures in that |
|---|---|---|---|---|
| low (light audio) | 11.6 MB | 11.7 MB | 11.9 MB | none |
| medium | 12.2 MB | 12.4 MB | 12.6 MB | none |
| high | 16.9 MB | 24.5 MB | 25.6 MB | 12.9 MB |
| ultra | 16.9 MB | 25.2 MB | 25.4 MB | 12.9 MB |

Of the 11.6 MB at `low`: textures 7.2, audio 2.5, code 1.35 and fonts 0.45. `low` and `medium` load the same 4K images, so
2K versions would be the largest saving for slow connections. The worker then completes the offline copy in the
background: all audio is 7.4 MB, all base textures are 8.1 MB, and 8K textures are 12.9 MB. Measured in round 3 without
the worker, by adding up the files requested, not on a real network.
