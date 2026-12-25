# MYSTIC renderer API (`src/render/index.js`)

WebGL2 globe renderer built on `vendor/three.bundle.js`. Implements the contract in `docs/DESIGN.md` §5.3; everything
marked **(ext)** is an additive extension. Test bench: `dev/render-demo.html` (`?q=low|medium|high|ultra`, `&clean`
hides the panel, `&bare` starts without fake data, `&theater` starts on the Taiwan table).

Two scenes share one canvas: the **globe** and the **Taiwan theatre** (a holographic tactical table, see
[Taiwan theatre](#taiwan-theatre-ext)). Round-2 additions: 1:50m borders + 8K country-ID map, terrain-preserving
choropleth, city-level glows, mood grading, tilt-shift DoF, anamorphic streaks, sun shafts, aurora / cirrus, handheld
drift, shake, dolly-zoom shots.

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
  centre (1 = surface; default view 3.5; user zoom range 1.16 – 7.5).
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
| `setAutoQuality(bool)` **(ext)** | Default `true`: if the average frame interval stays above ~42 ms for ~2.5 s the renderer drops one tier; at `low` it sheds resolution instead (×0.8 steps down to ×0.5). Emits `'quality'`. It never upgrades by itself; an explicit `setQuality` resets the resolution scale. |

### Quality tiers

| | low | medium | high | ultra |
| --- | --- | --- | --- | --- |
| DPR cap | 1 | 1.25 | 1.5 | 2 |
| Day/night/sky texture width | 2048 | 4096 | 4096 | 4096 |
| Country-ID map / borders | 2048, 1:110m | 4096, 1:50m | 8192, 1:50m | 8192, 1:50m |
| Sphere segments | 64 | 96 | 160 | 256 |
| Post chain | none (per-material ACES) | bloom + mood grade + sharpen + tilt-shift | + MSAA×4, grain, anamorphic streaks, sun shafts | + chromatic aberration, lens dirt |
| Surface detail | no normal map / cloud shadows / grid, 1-tap fill, no star map, no isolines | + aurora, topography shading | + cirrus layer, terrain shadows, close-range detail | same as high |
| Theatre | 1024 px county map, no haze / contours | 2048 px, haze, contours | same | same |
| Star points | 1200 | 2200 | 4500 | 9000 |
| Max flights / arc segments | 160 / 24 | 320 / 40 | 640 / 56 | 1024 / 72 |
| Max hotspots | 96 | 192 | 256 | 384 |
| Anisotropy | 1 | 4 | 8 | 16 |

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
  `setViewOffset(x, y, instant?)` — shifts the globe by a fraction of the half-viewport (e.g. `0.18, 0` moves it right
  to make room for a left HUD column) without distortion; picking and `getScreenPosition` stay correct.

## Sun

- `setSunTime(dayFloat)` — astronomical sun: the fractional part is UTC time of day (x.5 = noon over Greenwich), the
  integer part modulo 365.25 is the day of year (declination ±23.44°). Calling it switches to world-fixed lighting; the
  direction is smoothed, so sparse updates are fine. Note that at 1.5 s per sim day a literal day float spins the
  terminator once per day — feed a slowed value (e.g. `day / 30`) if that is too busy.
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
  `getStats() → { quality, pixelRatio, frameMs, drawCalls, triangles, textures, geometries }`,
  `setFx({...})` — see [Look](#look-ext).

## Look (ext)

- `setMood({ grade, amount = 1, instant? })` — colour grading, `grade` ∈ `'neutral' | 'cold' | 'crisis' | 'hope' |
  'elegy'` (exported as `MOOD_GRADES`). LUT-like lift / gamma / gain + saturation + vignette and exposure offsets,
  applied after tone mapping; changes are interpolated smoothly (~1.5 s) unless `instant`. `cold` = desaturated steel
  blue, `crisis` = warm red contrast with heavy vignette, `hope` = lifted warm highlights, `elegy` = near-monochrome
  with soft blacks. Applies to both scenes. No effect at `low` (no post chain).
- `setFx({ bloom, vignette, grain, ca, dirt, exposure, sharpen, streak, rays, dof, aurora, atmosphere, pattern, haze })`
  — every field optional: `sharpen` 0..1 unsharp mask (default 0.2–0.35 by tier); `streak` anamorphic horizontal flare
  on very hot pixels (sun, nuke pulses; high+); `rays` sun shafts from the sun's disc across the limb (high+); `dof`
  0..1 static tilt-shift (combined with the per-shot `dof`); `aurora` 0..2 and `atmosphere` 0..2 strengths; `haze`
  0..2 theatre haze. Use `{ grain: 0, ca: 0 }` for `reducedMotion`. Post-chain fields have no effect at `low`.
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
  Measured only under headless SwiftShader (software, 4 cores, 1280×720): globe `low` ≈ 79 ms/frame at full
  resolution, ≈ 47 ms after auto-scaling to ×0.51; theatre `low` ≈ 80 ms; `medium` ≈ 230 ms; `high` ≈ 450 ms globe /
  ≈ 280 ms theatre (auto-quality steps down to `low` within a few seconds). No real-GPU measurement was possible.
