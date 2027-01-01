# MYSTIC renderer API (`src/render/index.js`)

WebGL2 globe renderer built on `vendor/three.bundle.js`. Implements the contract in `docs/DESIGN.md` §5.3; everything
marked **(ext)** is an additive extension. Test bench: `dev/render-demo.html` (`?q=low|medium|high|ultra`, `&clean`
hides the panel, `&bare` starts without fake data, `&theater` starts on the Taiwan table).

Two scenes share one canvas: the **globe** and the **Taiwan theatre** (a holographic tactical table, see
[Taiwan theatre](#taiwan-theatre-ext)). Round-2 additions: 1:50m borders + 8K country-ID map, terrain-preserving
choropleth, city-level glows, mood grading, tilt-shift DoF, anamorphic streaks, sun shafts, aurora / cirrus, handheld
drift, shake, dolly-zoom shots.

## Look bible

The picture is one film, not a collection of effects. Everything below is enforced in code (`post.js` `MOODS`,
`quality.js`, the shaders) and reviewable on `dev/render-gallery.html` (19 plates; `?plate=n&clean&q=tier&auto`).

**Premise.** A documentary shot from orbit and from inside an operations room. The Earth is photographed, the data
is projected onto it. Nothing glows unless it means something.

**Palette** (scene-linear intent → what it means)

| Role | Colour | Rule |
| --- | --- | --- |
| Space / blacks | `#03050a`, never pure black | Lifted cold blacks; the night side carries earthshine (`nightFill`) so continents stay readable as silhouettes. |
| Earth | NASA Blue Marble, 8K on high/ultra | The Earth keeps its own colour and light under data. Outbreaks are *energy, not paint*: nothing is filled. |
| Instrument cyan | `#4fd8ff` | Borders, graticule, selection, theatre hologram. The only "UI" colour inside the picture. |
| Infection | cold cyan `#22c3e0` (watch) → amber `#ffb21e` → red `#ff1c1c` → white-hot cores | Emitted where people live (city-light mask × value): embers by night, smoulder + light scorch by day; an inner glow falls off inward from the border; slow fronts travel out of the dense places. Heat breathes. Colour-blind-safe palette: blue → magenta → orange → yellow, with extra tonal wash by day. |
| Belief / narrative | amber `#ff8c1a` | Its own shell above the surface: wind-drawn streaks gathering in plumes, flickering motes — a rumour, not a fire. Never used for infection; exists with no infection beneath it. |
| Handsets | cool white `#b8dbff`, pixel-sharp | Night side only; square, flickering — a screen, not a fire. |
| City lights | warm sodium `#ffbd6b` | Dim to sparse cold points under lockdown (`lights` channel). |
| Sun / highlights | warm white, red-orange halation | The only source of flares. |

**Contrast.** Key-to-fill on the globe ≈ 30 : 1 (day albedo vs. earthshine); data overlay never exceeds 60 % opacity
by day; text plates inside the picture (theatre labels) hold ≥ 7 : 1 against their own dark plate; vignette ≤ 0.3.

**Lens language.**
- Focal lengths: wide establishing 36° vertical FOV (≈ 37 mm), theatre 34°, push-ins may narrow to 24° (dolly-zoom
  only on a single, earned beat). Never wider than 50°.
- Anamorphic character: one horizontal streak on the sun and on nuke-level pulses only (`streak`, high+). Chromatic
  fringe is `ultra`-only, edge-weighted, ≤ 0.35 and switched off under depth of field.
- Depth of field: tilt-shift, used for low orbital passes and the table; `focus` racks between horizon and subject.
- Film response: ACES; grain 0.035–0.04 (high+) plus a per-mood addition; halation (red-orange bleed around clipped
  highlights, high+); sharpen ≤ 0.35.
- Camera body: handheld drift ≤ 0.3° and 0.35 % breathing; shake only on impact events; roll ≤ 5° in authored shots.
- Framing: subject on a third inside the UI-free rectangle (`setSafeArea`); wide shots never centre above ±32°
  latitude (pole guard); letterboxed shots keep the subject inside the middle 79 % of the height.

**Colour scripts** — `setMood({ grade, amount, seconds })`; every change is a graded dissolve, never a cut.

| Grade | When | Shadows | Highlights | Sat | Vignette | Grain |
| --- | --- | --- | --- | --- | --- | --- |
| `neutral` | reference | — | — | 1.0 | 0 | 0 |
| `calm` | before detection, routine surveillance | faint blue | clean, +2 % exposure | 0.95 | 0 | 0 |
| `cold` | first signal, institutional distance | steel blue | cool | 0.84 | +0.06 | 0 |
| `tension` | spread outpacing response | neutral-magenta | slightly warm, crushed | 0.9 | +0.13 | + |
| `crisis` | health system failing | red-black | hot, −blue | 1.1 | +0.2 | + |
| `mystery` | unknown pathogen, missing data | teal | sodium amber | 0.8 | +0.2 | + |
| `phantom` | disinformation, compromised data | sick green-grey | cold | 0.6 | +0.15 | ++ |
| `grief` / `elegy` | losses, bad endings | lifted cold grey | muted | 0.3 / 0.38 | +0.24 | ++ |
| `hope` / `triumph` | turning point, good endings | warm | golden, open | 1.1 / 1.15 | −0.12 / −0.15 | 0 |
| `paper` | systems down, paper mode | warm brown lift | cream, low contrast | 0.5 | +0.06 | ++ |
| `archive` | 1918-era flashbacks | sepia | sepia | 0.16 | +0.3 | +++ |
| `kodachrome` | mid-century (1957, 1968) | dense | warm, saturated | 1.25 | +0.16 | ++ |
| `videotape` | 1980s–2003 | milky | cool, flat | 0.82 | +0.05 | ++ |
| `theatre` | Taiwan table | blue-black | cyan-white | 0.92 | +0.1 | 0 |

Effects vocabulary: lockdown = lights go out; poor data = colour drains into grain (`fog` channel); disinformation =
amber haze + handsets + (rarely) `glitch()` — two or three frames of scan-line tear and desaturation, no RGB split,
no "matrix" clichés.

At `low` there is no post chain: grades, grain, halation, glitch and DoF do nothing; the scene-side language
(earthshine, lockdown lights, belief haze, fog, handsets, framing) is identical on every tier.

## Quick start

```js
import { createRenderer } from './src/render/index.js';

const r = await createRenderer(canvas, {
  quality: settings.get('quality'),            // 'low' | 'medium' | 'high' | 'ultra'  (default 'high')
  assetsBase: './assets/',                     // folder containing textures/ and geo/
  onProgress: (p, labelKey) => loading.set(p, t(labelKey)),
});
r.resize(innerWidth, innerHeight, devicePixelRatio);
let last = performance.now();
(function frame(now) { r.render((now - last) / 1000); last = now; requestAnimationFrame(frame); })(last);
```

The renderer **does not own the loop**: call `render(dt)` once per animation frame. It never touches the DOM except
`canvas.style.cursor` / `canvas.style.touchAction` and its own pointer listeners on the canvas. The canvas must be sized
by CSS; the drawing buffer is managed through `resize()`.

## Conventions

- Latitude/longitude in degrees (north / east positive). Globe radius = 1; camera `distance` is measured from the globe
  centre (1 = surface; default view 2.6 — the limb cuts the frame; user zoom range 1.16 – 7.5).
- Country ids are the `id` field of `assets/geo/countries.json` (e.g. `'TWN'`, `'USA'`).
- Every list setter (`setHotspots`, `setFlights`, `setMarkers`) is **declarative**: pass the full list each time; items
  are diffed by `id`, new ones fade in, missing ones fade out, existing ones animate to their new values.
- Colours are scene-linear HDR; ACES tone mapping + sRGB happen once at the end.

## `createRenderer(canvas, options) → Promise<Renderer>`

Loads textures + `geo/countries.json`, rasterises the country-ID map, compiles shaders, then resolves. Rejects if WebGL2
is unavailable or an asset fails to load (everything already created is released).

`onProgress(loaded, labelKey)` — `loaded` is monotonic 0..1; `labelKey` is one of (exported as `LOAD_KEYS`):
`ui.loading.geo`, `ui.loading.textures`, `ui.loading.borders`, `ui.loading.shaders`, `ui.loading.ready`.
**These keys must exist in the `ui` locale domain** (owned by the shell agent).

## Lifecycle

| Method | Notes |
| --- | --- |
| `resize(w, h, dpr)` | CSS pixel size + device pixel ratio. Effective ratio = `min(dpr, tier cap)`. Call on window resize and when DPR changes. |
| `render(dtSeconds)` | Advances all animation by `dt` (clamped to 0.1 s) and draws. No-op while the tab is hidden, the context is lost, or after `dispose()`. All renderer animation — including `spawnTransit` promises, `flyTo`, `playShots` — is driven by this clock, so they pause while you are not rendering. |
| `dispose()` | Removes listeners, resolves pending transits/camera promises, frees every GPU resource. Idempotent. |
| `setQuality(q)` | Switches tier at runtime (rebuilds post chain, geometry detail, ID map; reloads 4K textures asynchronously when moving up from `low`). |
| `getQuality()` **(ext)** | Current tier name. |
| `setAutoQuality(bool)` **(ext)** | Default `true`. Adaptive quality from the measured interval between drawn frames (`pace.js`): too slow for 2.5 s in total → resolution ×0.85 (twice), then one tier down, then resolution again at `low` (floor ×0.5). On pace for 8 s → resolution ×1.12 up to 1; a rise that has to be undone within 45 s doubles the next wait (max 2 min). Desktop limits 24 / 48 fps; on touch devices the asked-for pace × 1.3 / × 1.12. The tier itself never rises by itself. Emits `'quality'`. |
| `usesHdTextures()` **(ext)** | Whether the current tier ever loads the 8K maps on this device (never on touch): use it to decide what to cache offline. |

### Quality tiers

| | low | medium | high | ultra |
| --- | --- | --- | --- | --- |
| DPR cap | 1 | 1.25 | 1.5 | 2 |
| Earth texture set (day, lights, clouds, topography) | 2048 (own 2K files; no topography, normal map or star map) | 4096 | 4096 first, 8192 streamed in after the first frame | same as high |
| Country-ID map / borders | 2048, 1:110m | 4096, 1:50m | 8192, 1:50m | 8192, 1:50m |
| Sphere segments | 64 | 96 | 160 | 256 |
| Post chain | lite: scene → one final pass (ACES, mood grade, vignette; no bloom) — falls back to none without float render targets | bloom + mood grade + sharpen + tilt-shift (6 taps) | + MSAA×4, grain, anamorphic streaks, sun shafts, halation, 9-tap DoF | + chromatic aberration, lens dirt, 12-tap DoF |
| Full-screen passes | 2 | ≈ 13 | ≈ 17 | ≈ 17 |
| Surface detail | no normal map / cloud shadows / grid, 1-tap fill, no star map, no isolines | + aurora, topography shading | + cirrus layer, terrain shadows, close-range detail | same as high |
| Theatre | 1024 px county map, DEM mesh ×0.38, no haze / contours / projector beam | 2048 px, haze, contours, beam, DEM mesh ×0.6 | DEM mesh 270×450 on the main island + offshore patches | same |
| Star points | 1200 | 2200 | 4500 | 9000 |
| Max flights / arc segments | 160 / 24 | 320 / 40 | 640 / 56 | 1024 / 72 |
| Max hotspots | 96 | 192 | 256 | 384 |
| Anisotropy | 1 | 4 | 8 | 16 |

### Phones and tablets

`createRenderer(canvas, { touch })`; default: `(hover: none) and (pointer: coarse)`. A touch device gets the tier it is
given with the `TOUCH` overlay of `quality.js`: same grades and film effects, but

| | low | medium | high | ultra |
| --- | --- | --- | --- | --- |
| DPR cap / total-pixel cap | 1.25 / 0.6 M | 1.5 / 0.8 M | 1.5 / 0.9 M | 2 / 1.4 M |
| Earth maps / star map / ID map | 2K / none / 2K | 4K / 2K / 4K | 4K / 2K / 4K | 4K / 4K / 4K |
| MSAA, bloom size | none | none, half | none, half | none, half |
| Surface detail | as desktop | as desktop | as desktop `medium` | as desktop, no cirrus |

**Pace** (`pace.js`). `render(dt)` may be called at any display rate; it draws only when due. Touch: 60 fps while
dragging or flying, 30 otherwise, 24 after 20 s without input or camera movement, 20 behind a scrim, 12 behind a dark
page (24 while the camera flies there). Desktop: every call. On every device, behind an opaque page: 1 draw per second,
while camera moves, fades and transits keep their clock (10 steps per second), so their promises resolve. `render(0)`
always draws.

**Cover** (`cover.js`). No screen announces itself: every 400 ms (120 ms while covered, and right after a tap or a key)
eleven points of the canvas are tested against the computed background alpha and opacity of what lies above. Minimum
alpha ≥ 0.4 = dimmed, ≥ 0.7 = veiled, ≥ 0.92 = covered. Pictures, videos and other canvases count as transparent, so a
page made only of those is treated as clear. About 0.1–0.3 ms per test in desktop Chromium.

`getStats()` also returns `touch`, `cover` (0–3), `drawn`, `skipped`, `budgetMs`, `textureWidths` and `gpuMs` (GPU time
where the browser offers `EXT_disjoint_timer_query_webgl2`, else `null`). `dev/render-demo.html` shows them: open it
on the device to measure.

Markers are capped at 256, simultaneous transits at 48, simultaneous pulses at 48 (oldest is recycled), city glows
at 1536 — per space (globe and theatre each have their own pools).

`assets/geo/countries-hi.json` (1:50m) is loaded on `medium`+ (lazily when you move up from `low`; a failed load falls
back to 1:110m). Its territories that are not in `countries.json` (`known: false`, e.g. SGP, HKG, MLT) get borders but
no id: they are not pickable themselves and never tinted; clicks within ~3 px of a known neighbour resolve to that
neighbour.

## Data layers

```js
r.setCountryValues('infection', { CHN: 0.8, TWN: 0.05, USA: 0.3 });
r.setActiveLayer('infection');           // crossfades from the previous layer (0.45 s)
r.setSelected('TWN');                    // bright pulsing outline + animated hatch fill
r.setHighlighted(['JPN', 'KOR']);        // medium outline + hatch
```

- `setCountryValues(layer, values)` — `layer` ∈ `'infection' | 'reported' | 'deaths' | 'immunity' | 'policy' | 'trust' |
  'alert'` (exported as `LAYERS`). `values` maps country id → number 0..1 (clamped). **Ids missing from the object mean
  "no data"** and render no overlay (distinct from 0 on the diverging `trust` layer). Values ease toward their targets on
  the GPU-side data texture (~0.3 s time constant), so calling this every sim day is cheap (176 floats, one 2 KB texture
  upload while animating) and always smooth. Returns `false` for an unknown layer.
- `setActiveLayer(layer)` — one layer is visible at a time; `null` / `'none'` hides the overlay.
- Ramps: infection = crimson → hot magenta; reported = amber; deaths = violet; immunity = green-cyan; policy = blue;
  trust = orange (0) ↔ grey (0.5) ↔ teal (1); alert = amber → red, pulsing faster with value. The mapping is linear in
  the value — apply any log/sqrt scaling you want before calling.
- Look (medium+): the overlay **re-colours the satellite terrain while keeping its luminance**, so relief and coasts
  stay readable; the tint strengthens toward the country's borders (inner glow from a distance-to-border field); fine
  isolines march inward from the border and get denser and brighter with the value; only values above ~0.5 add interior
  emissive light, so bloom marks true hotspots. Low values are barely-there by design. On the night side countries read
  as a terrain-modulated glow with bright rims, and their city lights take on the layer colour. `low` uses a simpler
  flat tint (no distance field).
- `setSelected(id | null)`, `setHighlighted(ids[])` — unknown ids are ignored. The hovered country gets a subtle
  highlight automatically while the renderer is interactive.
- **(r6)** `setEra(year | null)` — dims the city-light network on the globe to what existed that year (0 before 1880, 12 % in 1918,
  45 % in 1957, full from 1995), in every tier; outbreak embers keep their regional glow. Without a call the era is
  read from a `'lights'` channel that darkens at least 140 countries by one same value ≥ 0.75 (what the game sends before
  1930), else from `html[data-era]` (`gaslight`, `typed`).
- **(r6)** Singapore (`SGP`) is a region of the renderer's map although `countries.json` lacks it (`places.js`): borders,
  tint, `flyToCountry`, picking. A cyan ring marks it while it carries data, is selected or highlighted, or is the last
  `flyTo` target. While none of these holds, a click there still means `MYS`.
- **(r6)** `setRegions([{ id, lat, lon }])` — light dots for the regions of a focus country (max 64, `[]` clears). Values
  given to `setCountryValues` under the same ids turn a dot warm and enlarge it.
- **(ext)** `setPalette('default' | 'cvd')` (colour-vision-safe ramps — wire to the `colorblind` setting),
  `getLayerLegend(layer, palette?) → [{ at, color, alpha }]` (ramp stops for UI legends), `setOverlayOpacity(0..1)`,
  `setGrid(0..1)` (graticule strength, default 0.045), `setBorderOpacity(0..3)`, `setFx({ pattern: 0..2 })` (isoline /
  contour strength; 0 for a calmer look or `reducedMotion`).

## Hotspots, flights, pulses, transits, markers

```js
r.setHotspots([{ id: 'wuhan', lat: 30.6, lon: 114.3, intensity: 0.9, kind: 'outbreak' }]);
r.setFlights([{ id: 'WUH-TYO', from: [30.6, 114.3], to: [35.6, 139.7], load: 0.8, infected: 0.6 }]);
r.spawnPulse({ lat: -4.3, lon: 15.3, kind: 'spillover' });
await r.spawnTransit({ id: 'rrt-1', kind: 'team', from: [46.2, 6.1], to: [-4.3, 15.3], seconds: 6 });
r.setMarkers([{ id: 'hq', lat: 46.2, lon: 6.1, kind: 'hq', label: 'MYSTIC HQ' }]);
```

- `setHotspots([{ id, lat, lon, intensity 0..1, kind }])` — `outbreak` (red, shockwaves + light pillar), `cluster`
  (amber), `variant` (magenta, rotating segmented ring), `contained` (green, calm double ring, no pillar). Intensity
  scales size, ring speed and pillar height (pillars appear above 0.12).
- `setFlights([{ id, from: [lat, lon], to: [lat, lon], load 0..1, infected 0..1 }])` — great-circle arcs in two
  layers: a faint base network plus bright travelling packets (count grows with distance and load), cyan → red with
  `infected`. **Density-aware**: as the number of routes grows the base network thins and only a share of the clean
  routes keep visible packets, while infected routes stay prominent — 600 routes remain legible. One instanced draw
  call; arcs on the far side fade out. Entries beyond the tier's max are ignored.
- **(ext)** `setCityGlows([{ lat, lon, intensity 0..1, radiusKm }])` — up to 1536 soft additive embers lying on the
  surface (deep red → orange → white-hot with intensity; dimmed on the day side so they read as spreading fire on the
  night side). Declarative by **index**: keep the order stable between calls; intensities/radii cross-fade over ~0.9 s,
  new positions fade in. One draw call. Pass `[]` to clear.
- `spawnPulse({ lat, lon, kind, scale? })` — one-shot ground shockwave: `alert` (amber, 1.7 s), `spillover` (red,
  multi-ring + flash + light pillar, 3.8 s), `success` (green, 1.9 s), `nuke-level-bad` (huge, 6 s, pillar).
  `scale` 0.2..4 multiplies the radius.
- `spawnTransit({ id, kind, from, to, seconds }) → Promise<void>` — `team` (cyan), `vaccine` (green), `supply` (amber),
  `sample` (violet): icon travelling the arc with a trail and a dashed preview of the remaining path; arrival flash;
  the promise resolves on arrival (also on `dispose()`, or if recycled when more than 48 are active). Never rejects.
- `spawnPulse` with `kind: 'nuke-level-bad'` additionally kicks the anamorphic streak and a short camera shake.
- `setMarkers([{ id, lat, lon, kind, label? }])` — `hq`, `team`, `lab`, `origin` (pulsing red reticle), `vaccine`,
  `supply`, `sample`, `dot`, and **(ext)** `airport`, `port` (blinking beacons), `hospital`, `station`, `checkpoint`. Crisp
  screen-space icons, constant pixel size, hidden behind the globe. `label` is stored but **not drawn**: render DOM labels
  with `getScreenPosition` (see the demo's `updateLabels`).

## Camera

- User control (when interactive): drag to orbit with inertia, wheel / pinch to zoom, double-click to fly to a point.
  The view tilts toward the horizon automatically as you zoom in. Latitude is limited to ±85°.
- `setInteractive(bool)` — `false` disables all pointer input, hover and pick events (use during cutscenes/menus).
- `setAutoRotate(bool)` — slow eastward drift after 3.5 s without input.
- `flyTo({ lat, lon, distance?, seconds = 1.8, ease?, tilt?, heading?, roll?, fov?, dof? }) → Promise<boolean>` — great-circle move with
  a zoom-out "hop" proportional to the distance travelled. Resolves `true` on arrival, `false` if interrupted (user
  input, another `flyTo`, `playShots`). `seconds: 0` jumps.
- **(ext)** `flyToCountry(id, opts?)` — frames a country (distance derived from its extent); resolves `false` for an
  unknown id.
- `playShots(shots, { loop = false }?) → Promise<boolean>` and `stopShots()` — cinematic sequencer.

```ts
type Shot = {
  lat: number, lon: number, distance: number,   // pose reached at the END of the shot
  tilt?: number,      // deg, 0 = straight down, 60 = dramatic horizon (default 0)
  heading?: number,   // deg, compass bearing at the top of the screen (default 0 = north up)
  roll?: number,      // deg (default 0)
  fov?: number,       // vertical deg (default 36)
  dof?: number,       // 0..1 tilt-shift depth of field (sharp band across the screen centre), medium+
  dollyZoom?: number, // target fov: Hitchcock zoom — distance is solved so the subject keeps its size while fov changes
  shake?: number,     // impact shake fired at the start of the shot
  seconds: number,
  ease?: string | ((t: number) => number),   // linear, in/out/inOut Quad|Cubic|Sine, outExpo, inOutQuint
  orbit?: number,     // deg/sec of extra eastward drift during the shot
  from?: Partial<Shot>,   // hard cut: jump to this pose (missing fields default to the shot's own) before moving
};
```

  Consecutive shots without `from` are joined by a Catmull-Rom spline through the key poses (C1-continuous; default
  easing: ease-in on the first segment, linear in the middle, ease-out on the last). Resolves `true` when the sequence
  ends, `false` when stopped (`stopShots()`, `flyTo`, or user input if interactive). The final pose (tilt/roll/fov
  included) is held until the user interacts or you call `flyTo`.

```js
r.setInteractive(false);
await r.playShots([
  { from: { lat: 8, lon: 60, distance: 1.45, tilt: 58 }, lat: 22, lon: 105, distance: 1.6, tilt: 52, seconds: 9 },
  { lat: 35, lon: 140, distance: 2.6, tilt: 20, seconds: 7 },
  { lat: 20, lon: -160, distance: 3.6, seconds: 8, orbit: 4 },
]);
// endless title-screen orbit
r.playShots([{ from: { lat: 15, lon: 0, distance: 3.2, tilt: 8 }, lat: 15, lon: 0, distance: 3.2, tilt: 8,
               seconds: 60, orbit: 6, ease: 'linear' }], { loop: true });
```

- **(ext)** `setHandheld(amount)` — 0 = locked-off (default), 1 = subtle operator micro-drift (position, roll, tilt),
  up to 3. `shake(amount = 0.5, seconds = 0.6)` — decaying impact shake (roll + frame jitter). Both are skipped easily
  for `reducedMotion` by simply not calling them.
- **(ext)** `getCameraPose() → { lat, lon, distance, tilt, heading, roll, fov, dof }`, `setCameraPose(pose)` (instant),
  `setViewOffset(x, y, instant?)` — shifts the picture by a fraction of the **full viewport** (`0.18, 0` moves the
  subject 18 % of the canvas width to the right, `y` positive = up) without distortion; picking and
  `getScreenPosition` stay correct. (Earlier versions of this document said "half-viewport"; the implementation has
  always been full-viewport and is unchanged.) Calling it clears any safe area.
- **(ext, r3)** `setSafeArea({ left, right, top, bottom, anchor = [0.5, 0.5], fit = false (r4) } | null, { instant }?)` —
  the preferred way to frame around UI: margins are the fractions of the viewport covered by panels / letterbox; the
  subject (the `flyTo` target) is placed at `anchor` inside the remaining rectangle (`[0.5, 0.45]` ≈ upper-third
  bias). With `fit`, a globe much larger than the free rectangle is optically shrunk (never below 60 %) so that its limb
  does not run deep under the panel; it may still bleed off the open edges of the frame. Example for a right-hand decision panel 42 % wide:
  `setSafeArea({ right: 0.42, top: 0.06, bottom: 0.08, anchor: [0.5, 0.47] })`; `setSafeArea(null)` restores centre.
- **(ext, r3)** Pole guard: at distance ≥ 2 the framed latitude is softly limited (±85° at 2.0 → ±32° at ≥ 3.3) so
  an opening or idle view of e.g. Geneva (46° N) shows Europe in the upper third instead of the Arctic. `flyTo`,
  shots, poses and dragging all pass through it; `getCameraPose()` still returns the requested latitude.
  `setFraming({ poleGuard: false })` turns it off.
- **(ext, r3)** `setFraming({ sunAssist: 0..1 })` — key-light assist for the astronomical sun (default 0 = strict
  astronomy). When the framed region lies deep in the night the sun is eased sideways just far enough to keep the
  terminator in frame, so a decision about a night-side country is lit from the limb instead of played in the dark.
  0.6 is a good cinematic value; globe + `setSunTime` mode only.
- **(ext, r3)** `playEstablishing({ lat, lon, distance = 2.5, seconds = 14 }) → Promise<boolean>` — the new-game hero
  shot: the camera starts wide over the night side and pushes in while the region rolls out of the terminator into low
  morning light. The sun is held for the duration (`setSunTime` calls are remembered and eased in over ~4 s
  afterwards). Globe only. Skippable with `stopShots()`.
- **(ext, r3)** Rack focus: poses, `flyTo` and shots accept `focus` 0..1 — the screen height (0 = bottom, 1 = top) of
  the sharp band when `dof` > 0; default 0.5. Animate it inside a shot to pull focus.
- **(ext, r3)** Handheld now includes a 0.35 % breathing of the distance.

## Sun

- `setSunTime(dayFloat)` — astronomical sun: the fractional part is UTC time of day (x.5 = noon over Greenwich), the
  integer part modulo 365.25 is the day of year (declination ±23.44°). Calling it switches to world-fixed lighting; the
  direction is smoothed, so sparse updates are fine. Note that at 1.5 s per sim day a literal day float spins the
  terminator once per day — feed a slowed value (e.g. `day / 30`) if that is too busy.
- **(ext, r3)** `setSunDirection(lat, lon)` — fixed sub-solar point in degrees (art-directed light; stays until
  `setSunTime` / `setSunMode` is called).
- **(ext)** `setSunMode('camera' | 'world')` — the default until `setSunTime` is first called is `'camera'`: a "studio"
  sun fixed relative to the view (upper left) so there is always a terminator with city lights in frame.

## Events — `on(type, fn) → off()`

| Type | Payload | When |
| --- | --- | --- |
| `pick` | globe: `{ countryId: string \| null, lat, lon }` · theatre: `{ countyId, alias, countryId: 'TWN' \| null, lat, lon }` | Click/tap without dragging. Off-globe clicks give `{ countryId: null, lat: null, lon: null }`. The renderer does not select by itself — call `setSelected` / `setTheaterSelected`. |
| `hover` | same shapes as `pick` | The country / county under the pointer **changed** (not on every move). |
| `ready` | `{ quality }` | After the first frame has been drawn. |
| `contextlost` | `{}` | WebGL context lost; `render()` is a no-op until restored. |
| `contextrestored` **(ext)** | `{}` | Context restored; all GPU state is rebuilt automatically. |
| `quality` **(ext)** | `{ quality, scale }` | Tier or resolution scale changed (manual or automatic). |

Listener exceptions are caught and logged. Picking is exact to the ID map (≈ 5 km at `high`, true 1:50m polygons) with
a nearest-country tolerance of a few texels for coasts and small islands; on `low` (1:110m) coastlines are dilated ~0.6°.

## Queries

- `getScreenPosition(lat, lon, out?, altitude = 0) → { x, y, visible }` — CSS pixels relative to the canvas; `visible`
  is false behind the globe or outside the viewport. Pass a reusable `out` object in per-frame loops to avoid garbage.
- **(ext)** `pickAt(x, y)` (same payload as `pick`), `countryAt(lat, lon) → id | null`, `getCountryIds()`,
  `getStats() → { quality, pixelRatio, scale, pixels, passes, frameMs, drawCalls, triangles, textures, geometries }`
  (`scale` = dynamic resolution factor, `pixels` = drawing-buffer pixels, `passes` = full-screen passes per frame),
  `setFx({...})` — see [Look](#look-ext).

## Look (ext)

- `setMood({ grade, amount = 1, instant?, seconds? })` — colour grading; grades are listed in the
  [look bible](#look-bible) (exported as `MOOD_GRADES`; the five round-2 names are unchanged). `seconds` sets the
  length of the graded dissolve (default ≈ 2 s). LUT-like lift / gamma / gain + saturation + vignette and exposure offsets,
  applied after tone mapping; changes are interpolated smoothly (~1.5 s) unless `instant`. `cold` = desaturated steel
  blue, `crisis` = warm red contrast with heavy vignette, `hope` = lifted warm highlights, `elegy` = near-monochrome
  with soft blacks. Applies to both scenes. No effect at `low` (no post chain).
- `setFx({ bloom, vignette, grain, ca, dirt, exposure, sharpen, streak, rays, dof, aurora, atmosphere, pattern, haze })`
  — every field optional: `sharpen` 0..1 unsharp mask (default 0.2–0.35 by tier); `streak` anamorphic horizontal flare
  on very hot pixels (sun, nuke pulses; high+); `rays` sun shafts from the sun's disc across the limb (high+); `dof`
  0..1 static tilt-shift (combined with the per-shot `dof`); `aurora` 0..2 and `atmosphere` 0..2 strengths; `haze`
  0..2 theatre haze. Use `{ grain: 0, ca: 0 }` for `reducedMotion`. Post-chain fields have no effect at `low`.
- **(r3)** `setFx({ nightFill, halation })` — `nightFill` 0..4 earthshine / moonlight on the night side (default 1;
  0 = the old black night); `halation` 0..1 film halation (high+ default 0.5–0.6).
- **(r3)** `setCountryChannel(name, { [countryId]: 0..1 })` — story channels, declarative like `setCountryValues`
  (missing ids ease back to 0, ~1 s): `'lights'` = lockdown, the country's city lights fade to sparse cold points;
  `'belief'` = amber narrative haze drifting over the country, independent of the active layer and visible with no
  infection beneath; `'fog'` = uncertainty: colour drains, slow grain, the data overlay breaks up.
  `setTheaterChannel(name, { [countyKey]: 0..1 })` does `belief` / `fog` per county on the table.
- **(r3)** `setHandsets([{ lat, lon, intensity }])` — up to 2048 cool-white, pixel-sharp, flickering points drawn on
  the night side only (routes to the globe or the theatre like `setCityGlows`; diffed by index, fades in / out).
- **(r3)** `glitch(amount = 1, seconds = 0.12)` — integrity glitch: scan-line bands tear sideways and saturation
  drops for the duration. Keep it ≤ 0.2 s and rare; skip for `reducedMotion`.
- **(r3)** `setTheaterLabels('zh' | 'en' | 'ja' | null)` — built-in name cards for the 22 counties plus Lanyu and
  Green Island (canvas text atlas, system fonts; `ja` uses the kanji names). Small places appear as the camera
  moves in. Off by default — the UI may still draw its own labels through `getScreenPosition`.
- Always on (tiered): three-layer analytic limb (dense horizon line, blue body, faint exosphere) with night-side
  airglow; aurora ovals around the geomagnetic poles, night side only (medium+); thin cirrus layer drifting above the
  cloud deck with parallax (high+); topography-driven terrain shadows and close-range detail noise that hides texture
  softness below distance ≈ 2 (high+).

## Taiwan theatre (ext)

A second scene: a restrained holographic war-room table of Taiwan built from `assets/geo/taiwan.json` (22 counties).
County prisms rise from a dark glass sea; **height and colour follow the active data layer**. Offshore counties
(金門 Kinmen, 連江 Lienchiang/Matsu, 澎湖 Penghu) sit at their **true geographic positions**; the Fujian coast is drawn as
dim, non-interactive context so they do not float in a void. The table also has a graticule (0.5° / 0.1°), offshore
contour rings (bathymetry suggestion: lighter strait, darker Pacific drop-off), an engraved relief of the Central,
Xueshan, Alishan and Coastal ranges on the prism tops, glowing county borders, a north→south scan sweep every 9 s, thin
drifting haze, the Taiwan High Speed Rail line (Nangang → Zuoying) with running lights, and port / airport beacons.

```js
await r.preloadTheater();                                  // optional: build during a loading screen (~0.4 s CPU)
r.setTheaterKeyAliases({ 'TW-TPE': '63000', 'TW-KHH': '64000' /* … */ });
r.setTheaterValues('infection', { 'TW-TPE': 0.9, '65000': 0.4 });
await r.enterTheater('TWN', { seconds: 3.4 });             // dive toward Taiwan → cross-fade → table settles
r.setTheaterSelected('TW-TPE');
r.setHotspots([{ id: 'wanhua', lat: 25.03, lon: 121.5, intensity: 0.8, kind: 'cluster' }]);   // now addresses the table
r.setTheaterLinks([{ id: 'tpe-khh', from: [25.04, 121.56], to: [22.63, 120.3], load: 0.8, infected: 0.5 }]);
await r.exitTheater();                                     // pull up → cross-fade → globe above Taiwan
```

| Method | Notes |
| --- | --- |
| `enterTheater('TWN', { seconds = 3.4 }?) → Promise<boolean>` | Flies the globe camera down to Taiwan, cross-fades (bloom flash) into the table while the prisms grow, and eases into the default table view. `seconds: 0` cuts. Resolves `true` when the table is fully on screen; `false` if superseded by `exitTheater` / `dispose`, for any key other than `'TWN'`, or rejects if `taiwan.json` cannot be loaded. At `low` (no post chain) the cross-fade is a cut hidden in an exposure dip. |
| `exitTheater({ seconds = 2.6 }?) → Promise<boolean>` | Reverse transition; the globe ends above Taiwan at distance 2.7. |
| `isTheater() → boolean` | `true` from the moment `enterTheater` starts routing (after the data is built) until `exitTheater` is called. |
| `preloadTheater('TWN') → Promise<boolean>` | Loads + builds the theatre without showing it. |
| `setTheaterValues(layer, { [countyKey]: 0..1 })` | Same layer names and semantics as `setCountryValues` (missing key = no data → hologram-cyan prism at base height). Values ease smoothly; prism height = base + value × gain. Callable at any time, also before entering. |
| `setTheaterSelected(key \| null)`, `setTheaterHighlighted(keys[])` | Bright outline + hatch + slight lift. Hover highlight is automatic. |
| `setTheaterKeyAliases({ alias: COUNTYCODE })` | `countyKey` is the `id` of `taiwan.json` (COUNTYCODE, e.g. `'63000'`). After registering aliases (e.g. ISO 3166-2:TW `'TW-TPE'`), every theatre method accepts either form, and pick/hover payloads carry both `countyId` (COUNTYCODE) and `alias`. Replaces the previous alias map. |
| `setTheaterLinks([{ id, from: [lat, lon], to: [lat, lon], load, infected }])` | Commuting / rail arcs over the table (same record and look as flights; `setFlights` does the same while in the theatre). |
| `setTheaterBeacons(true \| false \| [{ id, lat, lon, kind: 'airport' \| 'port' }])` | Built-in set by default: TPE, TSA, RMQ, KHH, KNH, MZG, LZN, HUN airports; Keelung, Taipei, Taichung, Kaohsiung, Hualien, Su'ao ports. |
| `getCountyIds()`, `getCountyInfo(key) → { id, zh, en, lat, lon, span }`, `countyAt(lat, lon) → COUNTYCODE \| null` | Available once the theatre is built (`[]` / `null` before). |
| `flyToCounty(key, opts?) → Promise<boolean>` | Frames a county on the table (theatre only). |

**Routing.** While `isTheater()` is true, `setHotspots`, `setFlights`, `setMarkers`, `setCityGlows`, `spawnPulse`,
`spawnTransit` and `getScreenPosition` address the table (lat/lon → table position, riding the animated prism tops);
the globe keeps its own lists untouched and shows them again after `exitTheater()`. `setActiveLayer`, `setPalette`,
`setOverlayOpacity`, `setMood`, `setFx`, `setQuality`, `setInteractive`, `setViewOffset` apply to both scenes.
`setCountryValues` / `setSelected` / `setHighlighted` always address the globe. City-glow `radiusKm` is literal in both
spaces (use ~1–5 km on the table).

**Camera on the table.** Pose semantics are preserved: `lat`/`lon` = the point looked at, `distance` = distance from
that point in table units (**1 unit = 2° of latitude ≈ 222 km**; default view 3.5, user range 0.42–6.5), `tilt` 0 =
top-down … 80, `heading` = compass bearing at the top of the screen. Drag pans, wheel/pinch zooms, right-drag or
shift-drag rotates and tilts, double-click flies in. `flyTo`, `playShots` (incl. `orbit`, which turns the heading here),
`setCameraPose`, `setAutoRotate` (slow heading drift), `setHandheld`, `shake` all work. Each space remembers its own
pose.

**Picking.** The ray is marched through the prism height field, so you pick what you see (a tall prism hides the
county behind it). Verified for all 22 counties including the 台北市 enclave inside 新北市, 嘉義市 inside 嘉義縣, and the
offshore islands; sea clicks within ~8 texels of an islet resolve to it. Islets rise less than their county's value
suggests (height damped by polygon area) so that 1 km² rocks do not become needles.

## Round 4 additions (all additive)

- **Composition.** Default globe distance 2.6 (was 3.5); auto-tilt is stronger when close (up to 30° at 1.3) so the
  horizon and limb enter the frame; `flyToCountry` frames at 1.36–2.6. `setSafeArea(..., { fit })` now defaults to
  `fit: false` (re-centre into the free area without shrinking the planet); pass `fit: true` for the old behaviour.
  `playEstablishing` is a low orbital pass over the night side into the dawn, then a lift onto the subject (default
  end distance 2.2). Wide shots (≥ 3.4) are punctuation only.
- **Graticule.** Default `0.01` (all but invisible). Raise it for command moments with `setGrid(v)` or
  `setFx({ grid: v })` (0–1).
- **`setPalette('cvd')`** also raises the daytime tonal wash so the ramp reads by lightness, not hue.
- **Texture streaming.** 4K set first; on `high`/`ultra` the 8K day / lights / clouds / topography maps load one at a
  time after the first frame (and after `setQuality` up). A failed 8K file is skipped and the 4K one stays.
- **Theatre.** Terrain is the real DEM (`assets/geo/taiwan-dem.png`, falls back to the analytic ridges if it fails to
  load); `theater.reliefInfo` = `{ real, maxMetres, exaggeration }`. County value is carried by light (settlement
  embers from the city-light mask, inner border glow, same ramp as the globe) with only a gentle plinth offset
  (`base 0.012 + 0.032·value`). Labels are decluttered on the CPU every frame: six municipalities first, then
  counties by size, then places; the selected county jumps the queue; displaced cards keep a leader line and an
  anchor pip; cards shrink as the camera pulls out. Default theatre pose: distance 2.35, tilt 54°, heading −10°.
  The table is a chamfered glass slab on a pedestal over a reflective floor with contact shadow, a dusty projector
  beam (`setFx({ haze })` scales it) and out-of-focus desk lights on the room wall.
- **Belief** (`setCountryChannel('belief')`, `setTheaterChannel('belief')`) is drawn by its own shell / pass and no
  longer tints the surface.

## Assets and licences

Added in round 4 (≈ 20 MB; the renderer fetches only what the tier needs). All Earth imagery is NASA-produced and in
the public domain (NASA media usage guidelines; credit requested, no endorsement implied). Files were fetched from
public GitHub mirrors, resampled and re-encoded with Pillow.

| File (`assets/…`) | Size | Source | Licence / credit |
| --- | --- | --- | --- |
| `textures/earth-day-8k.jpg`, `earth-day-4k.jpg` | 4.7 / 1.5 MB | NASA Blue Marble Next Generation, `world.topo.bathy.200412` | Public domain. Credit: NASA Earth Observatory (R. Stöckli). |
| `textures/earth-lights-8k.jpg`, `earth-lights-4k.jpg` | 1.3 / 0.4 MB | NASA Black Marble 2016 (`BlackMarble_2016_3km`); reduced to a single-channel light mask `(0.6R+0.4G) − 0.62B`, normalised, γ 0.6 | Public domain. Credit: NASA Earth Observatory / NOAA NGDC (Suomi NPP VIIRS). |
| `textures/earth-clouds-8k.jpg`, `earth-clouds-4k.jpg` | 6.2 / 2.3 MB | NASA Visible Earth Blue Marble clouds (`cloud_combined_8192`) | Public domain. Credit: NASA Visible Earth. |
| `textures/earth-topo-8k.jpg`, `earth-topo-4k.jpg` | 0.7 / 0.3 MB | NASA Blue Marble topography (`gebco_08_rev_elev`), derived from GEBCO_08 | NASA imagery, public domain; underlying grid: GEBCO_08 Grid, © GEBCO (free use with attribution). |
| `textures/starmap-4k.jpg` | 2.1 MB | NASA SVS Deep Star Maps 2020 (`starmap_4k`) | Public domain. Credit: NASA/Goddard Space Flight Center Scientific Visualization Studio; Gaia DR2: ESA/Gaia/DPAC. |
| `geo/taiwan-dem.png` | 0.4 MB | Terrarium elevation tiles, zoom 9 (Mapzen / AWS Open Data Terrain Tiles; SRTM and other open sources), mosaicked and resampled to 768×890 over the theatre view; elevation in metres × 16, big-endian in R,G | Terrain Tiles attribution: data courtesy of USGS (SRTM, public domain) and the other Mapzen Terrain Tiles sources (ETOPO1, GMTED). Tiles were taken from an MIT-licensed GitHub repository that redistributes them. |

`earth-{day,lights,clouds,topo}-2k.jpg` and `starmap-2k.jpg` (1.5 MB together) are resampled from the files above by
`scripts/build-textures.py`. The two cloud maps are retouched by the same script: the storm that the NASA composite has
right on the sea south of Taiwan read as a flat pale patch and is replaced by open-ocean cloud from 38.5° further east.

The previous files (`earth-blue-marble.jpg`, `earth-night.jpg`, `earth_clouds_1024.png`, `earth-topology.png`,
`night-sky.png`) are no longer loaded by the renderer; `styles/screens.css` still uses two of them as a fallback.

## Performance notes

- No per-frame allocations in the render path; list setters allocate only for new ids.
- Draw calls per frame ≈ 18 scene + post passes on the globe (earth, clouds, cirrus, atmosphere, 2 aurora caps, star
  map, stars, sun, 2 border LODs, glows, hotspots, pillars, pulses, flights, transits, icons) and ≈ 15 on the table.
  Only the visible scene is updated and drawn (both during a cross-fade).
- Choropleth = one R8 country-ID texture + one 256×8 data texture + one 256×8 ramp LUT: updating values never
  re-rasterises anything.
- Building the ID map + distance field is the only heavy CPU step (≈ 0.25–0.3 s for 8192×4096 with the 1:50m data,
  measured in headless Chromium) and happens at creation and on tier changes that alter its size. The theatre costs
  ≈ 0.4 s once (county raster, distance fields, triangulation).
- Memory: the 8192×4096 R8 id map is 32 MB on the GPU (plus a 4096×2048 distance field); `medium` halves each side.
- Budget: designed for 60 fps at `high` on a mid-range laptop GPU (fill-rate bound: one HDR MSAA target + 5-mip bloom).
  Measured only under headless SwiftShader (software, 1280×720, on a machine shared with other jobs, so treat as
  relative): round 4 globe / theatre ms per frame — `low` 120 / 160 (2 passes), `medium` 412 / 298, `high` 873 / 649,
  `ultra` 897 / 662; auto-quality steps `high` down to `low` within a few seconds and survives context loss in the
  theatre. No real-GPU measurement was possible.
- GPU memory for the Earth set: ≈ 90 MB with mips at 4K, ≈ 350 MB once the 8K set has streamed in (`high`/`ultra`, desktop).
- Phone at 915×380, DPR 3, tier `high` (what `auto` picks): textures 424 → 122 MB, render targets 103 → 22 MB, full-screen
  pass pixels 2.48 → 1.79 M per frame, no 4× multisampling, and at most 60 / 30 frames per second instead of the
  display's 120. Tier `low`: textures 32 → 23 MB, from 2K files (1.3 MB instead of 7.2 MB to download). Computed from the
  GL calls, not measured on a phone.

## Flat map

When the context is lost in mid-operation and does not come back, `rememberStage()` (`src/ui/screens/stage-memory.js`) replays the last call of every `set*` method, the camera and the table to the flat map before `renderer:changed` is emitted. A new stateful method must start with `set` to be carried over.

Without WebGL, or when a lost context has not come back after 10 s, `createFallbackRenderer` hands the same calls to
`createMap2D` (`src/ui/screens/map2d.js`): layers, selection, hotspots, flights, markers and the Taiwan theatre. It draws
on a 2D canvas, and a list of places (`.map2d-pick`) selects by keyboard or screen reader. Cinematic shots, depth of field and
quality settings have no effect there.
