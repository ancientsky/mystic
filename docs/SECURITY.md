# Client security

The game is a static page without accounts, server, analytics or third-party requests. What is worth protecting: the
player's saves and settings, and the player's browser from a save file someone else made.

## Rules, and what enforces them

| Rule | Enforced by |
|---|---|
| No `innerHTML`, `eval`, `Function`, string timers, inline handlers or styles, no request to another origin | CSP, Trusted Types, `tests/core/security.test.mjs` over `src/`, `dev/`, `sw.js`, `styles/` |
| DOM is built with `h()`, which rejects `on*`, `style`, `srcdoc`, dangerous elements and unsafe or protocol-relative URLs | `src/ui/kit/dom.js` |
| Everything from storage or a file is parsed by `safeParse`: size, depth and node limits, no `__proto__` / `constructor` / `prototype` keys | `src/core/safejson.js`, fuzz tests |
| Save metadata is a fixed list of typed, bounded fields; thumbnails must be PNG, JPEG or WebP data URLs | `sanitizeMeta()` |
| Save payloads pass `unpackSave()`, `cleanCampaign()` and the simulation's own `deserialize()` | `src/game/save.js`, `src/sim/save.js` |
| The commander's name is at most 24 characters without control or direction marks, shown as text only, never spoken | `cleanCommander()`, lint test |
| The game reads nothing from its URL | lint test. `?q=`, `?plate=` and the like exist in `dev/` only. Of that folder the workflow publishes just the audio demo (`dev/audio-*`), which reads no parameters and has its own CSP |
| Nothing unknown runs in the build: actions pinned by commit, packages by hash, no install scripts, nothing installed in CI, dot files not published | `.github/workflows/pages.yml`, `.npmrc`, supply-chain test |
| Third-party files are known | `docs/ASSETS.md`, checked by test |

The save checksum finds damage. It is not a signature: anyone can write a valid file, so the validation above treats every
import as hostile.

## Policy

The CSP is a `<meta>` tag, because GitHub Pages cannot send custom headers. It allows this origin only (`media-src 'self'` is for the soundtrack), with no
`unsafe-*`. In browsers with Trusted Types (Chromium, and newer Firefox and Safari) script sinks accept nothing except the worker URL
`./sw.js`, through the policy `mystic-sw`.

### What GitHub Pages cannot give us

| Missing | Effect | Would need |
|---|---|---|
| `frame-ancestors` / `X-Frame-Options` (ignored in a meta tag) | Another site can frame the game. There is no account or payment to click-jack; the worst case is a deleted save, which asks for confirmation | A host with headers |
| `X-Content-Type-Options`, `Cross-Origin-Opener-Policy`, `Permissions-Policy` | Defence in depth only. All types are served correctly, no window is opened, no permission is requested | Same |
| CSP reporting | Violations are visible only in the player's console | Same |
| Its own origin | **`ancientsky.github.io` is shared by every Pages project of the account.** Any of them can read and change this game's saves and caches | A custom domain for the game |

`scripts/serve.mjs` sends the headers we would use, so problems with them show up in development.

## Privacy

Some browser voices are produced online by the browser's vendor, which then receives the line being read. Only game
text is ever passed to speech. The credits screen says this.

## Audit log

**2026-12-29.** `npm audit`: 0 known vulnerabilities before and after. Workflow scan (zizmor, strictest profile): 5 high and 1 medium
finding (unpinned actions, stored checkout credential), all fixed, now 0. Static scan (ESLint security, no-unsanitized and regexp
rules; Bandit): no exploitable finding. Secrets: none in the files or in the whole history. In a browser, against the assembled site:
markup injection, string evaluation, foreign scripts, images, frames, forms, requests and `<base>` were all blocked, and hostile save
files ran nothing. Not tested: the response headers of the live site, and real devices.

To update: `npm outdated`, install the latest versions, `npm run build:vendor`, copy the `@fontsource` files, update `docs/ASSETS.md`. For
actions, look up the commit of the new tag (`git ls-remote --tags`). After a three.js update compare `dev/render-gallery.html` plate by
plate: r188 blends the bloom differently from r170, see `glare()` in `src/render/post.js`.
