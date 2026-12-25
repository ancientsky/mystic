# MYSTIC renderer API (`src/render/index.js`)

WebGL2 globe renderer built on `vendor/three.bundle.js`. Implements the contract in `docs/DESIGN.md` §5.3; everything
marked **(ext)** is an additive extension. Test bench: `dev/render-demo.html` (`?q=low|medium|high|ultra`, `&clean`
hides the panel, `&bare` starts without fake data).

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
| Country-ID map | 2048 | 2048 | 4096 | 4096 |
| Sphere segments | 64 | 96 | 160 | 256 |
| Post chain | none (per-material ACES) | bloom + grade | MSAA×4 HDR + bloom + grade + grain | + chromatic aberration, lens dirt |
| Surface detail | no normal map / cloud shadows / grid, 1-tap fill, no star map | full | full | full |
| Star points | 1200 | 2200 | 4500 | 9000 |
| Max flights / arc segments | 160 / 24 | 320 / 40 | 640 / 56 | 1024 / 72 |
| Max hotspots | 96 | 192 | 256 | 384 |
| Anisotropy | 1 | 4 | 8 | 16 |

Markers are capped at 256, simultaneous transits at 48, simultaneous pulses at 48 (oldest is recycled).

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
  the value — apply any log/sqrt scaling you want before calling. High values reach bloom range and glow; on the night
  side countries are emissive, on the day side they re-tint the terrain. The overlay is masked to land (faint tint on
  coastal water), with bilinear edge smoothing between countries.
- `setSelected(id | null)`, `setHighlighted(ids[])` — unknown ids are ignored. The hovered country gets a subtle
  highlight automatically while the renderer is interactive.
- **(ext)** `setPalette('default' | 'cvd')` (colour-vision-safe ramps — wire to the `colorblind` setting),
  `getLayerLegend(layer, palette?) → [{ at, color, alpha }]` (ramp stops for UI legends), `setOverlayOpacity(0..1)`,
  `setGrid(0..1)` (graticule strength, default 0.045), `setBorderOpacity(0..3)`.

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
- `setFlights([{ id, from: [lat, lon], to: [lat, lon], load 0..1, infected 0..1 }])` — great-circle arcs, height
  proportional to distance, travelling comet heads (count grows with distance and load), cyan → red with `infected`.
  One instanced draw call; arcs on the far side fade out. Entries beyond the tier's max are ignored.
- `spawnPulse({ lat, lon, kind, scale? })` — one-shot ground shockwave: `alert` (amber, 1.7 s), `spillover` (red,
  multi-ring + flash + light pillar, 3.8 s), `success` (green, 1.9 s), `nuke-level-bad` (huge, 6 s, pillar).
  `scale` 0.2..4 multiplies the radius.
- `spawnTransit({ id, kind, from, to, seconds }) → Promise<void>` — `team` (cyan), `vaccine` (green), `supply` (amber),
  `sample` (violet): icon travelling the arc with a trail and a dashed preview of the remaining path; arrival flash;
  the promise resolves on arrival (also on `dispose()`, or if recycled when more than 48 are active). Never rejects.
- `setMarkers([{ id, lat, lon, kind, label? }])` — `hq`, `team`, `lab`, `origin` (pulsing red reticle). Crisp
  screen-space icons, constant pixel size, hidden behind the globe. `label` is stored but **not drawn**: render DOM labels
  with `getScreenPosition` (see the demo's `updateLabels`).

## Camera

- User control (when interactive): drag to orbit with inertia, wheel / pinch to zoom, double-click to fly to a point.
  The view tilts toward the horizon automatically as you zoom in. Latitude is limited to ±85°.
- `setInteractive(bool)` — `false` disables all pointer input, hover and pick events (use during cutscenes/menus).
- `setAutoRotate(bool)` — slow eastward drift after 3.5 s without input.
- `flyTo({ lat, lon, distance?, seconds = 1.8, ease?, tilt?, roll?, fov? }) → Promise<boolean>` — great-circle move with
  a zoom-out "hop" proportional to the distance travelled. Resolves `true` on arrival, `false` if interrupted (user
  input, another `flyTo`, `playShots`). `seconds: 0` jumps.
- **(ext)** `flyToCountry(id, opts?)` — frames a country (distance derived from its extent); resolves `false` for an
  unknown id.
- `playShots(shots, { loop = false }?) → Promise<boolean>` and `stopShots()` — cinematic sequencer.

```ts
type Shot = {
  lat: number, lon: number, distance: number,   // pose reached at the END of the shot
  tilt?: number,      // deg, 0 = straight down, 60 = dramatic horizon (default 0)
  roll?: number,      // deg (default 0)
  fov?: number,       // vertical deg (default 36)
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

- **(ext)** `getCameraPose() → { lat, lon, distance, tilt, roll, fov }`, `setCameraPose(pose)` (instant),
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
| `pick` | `{ countryId: string \| null, lat, lon }` | Click/tap without dragging. Off-globe clicks give `{ countryId: null, lat: null, lon: null }`. The renderer does not select by itself — call `setSelected`. |
| `hover` | `{ countryId: string \| null, lat, lon }` | The country under the pointer **changed** (not on every move). |
| `ready` | `{ quality }` | After the first frame has been drawn. |
| `contextlost` | `{}` | WebGL context lost; `render()` is a no-op until restored. |
| `contextrestored` **(ext)** | `{}` | Context restored; all GPU state is rebuilt automatically. |
| `quality` **(ext)** | `{ quality, scale }` | Tier or resolution scale changed (manual or automatic). |

Listener exceptions are caught and logged. Picking is exact to the ID map (≈ 10 km at `high`); coastlines are dilated
~0.6° so tiny islands and coasts are easy to hit.

## Queries

- `getScreenPosition(lat, lon, out?, altitude = 0) → { x, y, visible }` — CSS pixels relative to the canvas; `visible`
  is false behind the globe or outside the viewport. Pass a reusable `out` object in per-frame loops to avoid garbage.
- **(ext)** `pickAt(x, y)` (same payload as `pick`), `countryAt(lat, lon) → id | null`, `getCountryIds()`,
  `getStats() → { quality, pixelRatio, frameMs, drawCalls, triangles, textures, geometries }`,
  `setFx({ bloom?, vignette?, grain?, ca?, dirt?, exposure? })` (e.g. zero grain/CA for `reducedMotion`; no effect at
  `low`).

## Performance notes

- No per-frame allocations in the render path; list setters allocate only for new ids.
- Draw calls per frame ≈ 12 scene + post passes: earth, clouds, atmosphere, star map, stars, sun, borders (1 instanced
  call for ~10k AA line segments), hotspots, pillars, pulses, flights, transits, icons.
- Choropleth = one R8 country-ID texture + one 256×8 data texture + one 256×8 ramp LUT: updating values never
  re-rasterises anything.
- Building the ID map is the only heavy CPU step (scanline raster + dilation, tens of ms at 4096×2048) and happens at
  creation and on tier changes that alter its size.
- Budget: designed for 60 fps at `high` on a mid-range laptop GPU (fill-rate bound: one HDR MSAA target + 5-mip bloom).
  Measured only under headless SwiftShader (software, 4 cores, 1280×720): `low` ≈ 79 ms/frame at full resolution,
  ≈ 44 ms after auto-scaling to ×0.64; `high` ≈ 340 ms (auto-quality steps it down to `low` within a few seconds).
