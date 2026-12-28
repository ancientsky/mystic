// Post-processing chain (tiers with `post`):
//   scene (HDR, optional MSAA) → [crossfade mix with a second scene] → UnrealBloom → flare buffers (¼-res:
//   anamorphic streaks + god rays) → final pass (tilt-shift DoF, chromatic aberration, flares, lens dirt, sharpen,
//   ACES, mood grade, sRGB, vignette, grain, fade).
import { EffectComposer, RenderPass, ShaderPass, UnrealBloomPass, WebGLRenderTarget, HalfFloatType, Vector2, Vector3,
  LinearFilter, ShaderMaterial, Mesh, PlaneGeometry, OrthographicCamera, ClampToEdgeWrapping } from '../../vendor/three.bundle.js';
import { damp } from './geo.js';

const FS_VERT = /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const PASS_VERT = /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

// A single broken pixel (NaN / infinity from one overflowing or undefined shader operation on some GPU) would be
// spread by the bloom and blur passes into a white sheet over half the screen. Every pass that samples the HDR scene
// reads it through safe(). The test is on the bits: compilers are allowed to optimise isnan() / x != x away.
export const SAFE_HDR = /* glsl */`
vec3 safe(vec3 c){
  uvec3 e = floatBitsToUint(c) & uvec3(0x7f800000u);
  if (e.x == 0x7f800000u || e.y == 0x7f800000u || e.z == 0x7f800000u) return vec3(0.0);
  return clamp(c, 0.0, 48.0);
}
`;
const HIGH_PASS_TAP = 'vec4 texel = clamp( texture2D( tDiffuse, vUv ), 0.0, 65504.0 );';
/** three's bloom threshold pass, reading the scene through safe(). Exported for the test that keeps the hook alive. */
export function guardHighPass(material) {
  const src = material.fragmentShader;
  if (!src.includes(HIGH_PASS_TAP)) return false;
  material.fragmentShader = src.replace('void main()', `${SAFE_HDR}void main()`).replace(HIGH_PASS_TAP, `${HIGH_PASS_TAP} texel.rgb = safe( texel.rgb );`);
  material.needsUpdate = true;
  return true;
}

// ---------- mood grades (display-referred lift / gamma / gain, saturation, vignette & exposure offsets) ----------
export const MOODS = {
  neutral: { lift: [0, 0, 0], gamma: [1, 1, 1], gain: [1, 1, 1], sat: 1, vig: 0, exp: 0, grain: 0 },
  // --- round 2 ---
  cold: { lift: [0.0, 0.006, 0.022], gamma: [1.03, 1.0, 0.96], gain: [0.9, 0.98, 1.08], sat: 0.84, vig: 0.06, exp: -0.03, grain: 0 },
  crisis: { lift: [0.012, 0.0, 0.0], gamma: [0.9, 0.98, 1.0], gain: [1.1, 0.93, 0.86], sat: 1.1, vig: 0.2, exp: -0.02, grain: 0.01 },
  hope: { lift: [0.012, 0.01, 0.0], gamma: [1.06, 1.04, 1.0], gain: [1.07, 1.03, 0.94], sat: 1.1, vig: -0.12, exp: 0.06, grain: 0 },
  elegy: { lift: [0.007, 0.008, 0.012], gamma: [1.07, 1.07, 1.08], gain: [0.94, 0.96, 1.0], sat: 0.38, vig: 0.22, exp: -0.05, grain: 0.015 },
  // --- colour scripts (see the look bible in docs/RENDER_API.md) ---
  calm: { lift: [0.0, 0.003, 0.008], gamma: [1.0, 1.01, 1.02], gain: [0.97, 1.0, 1.04], sat: 0.95, vig: 0.0, exp: 0.02, grain: 0 },
  tension: { lift: [0.004, 0.0, 0.006], gamma: [0.95, 0.98, 1.0], gain: [1.03, 0.97, 0.94], sat: 0.9, vig: 0.13, exp: -0.03, grain: 0.008 },
  grief: { lift: [0.006, 0.008, 0.014], gamma: [1.06, 1.07, 1.09], gain: [0.92, 0.95, 1.0], sat: 0.3, vig: 0.24, exp: -0.06, grain: 0.02 },
  triumph: { lift: [0.014, 0.01, 0.0], gamma: [1.07, 1.04, 0.98], gain: [1.1, 1.04, 0.9], sat: 1.15, vig: -0.15, exp: 0.08, grain: 0 },
  mystery: { lift: [0.0, 0.012, 0.02], gamma: [0.97, 1.0, 1.05], gain: [1.05, 0.97, 0.88], sat: 0.8, vig: 0.2, exp: -0.06, grain: 0.012 },
  phantom: { lift: [0.004, 0.014, 0.01], gamma: [0.96, 1.04, 1.0], gain: [0.9, 1.02, 0.95], sat: 0.6, vig: 0.15, exp: -0.02, grain: 0.02 },
  paper: { lift: [0.034, 0.027, 0.014], gamma: [1.08, 1.05, 1.0], gain: [0.96, 0.9, 0.78], sat: 0.5, vig: 0.06, exp: 0.0, grain: 0.02 },
  archive: { lift: [0.028, 0.02, 0.008], gamma: [1.05, 1.02, 0.95], gain: [1.0, 0.9, 0.72], sat: 0.16, vig: 0.3, exp: -0.02, grain: 0.05 },
  kodachrome: { lift: [0.008, 0.004, 0.0], gamma: [0.94, 0.97, 1.0], gain: [1.08, 1.0, 0.88], sat: 1.25, vig: 0.16, exp: 0.0, grain: 0.03 },
  videotape: { lift: [0.014, 0.012, 0.018], gamma: [1.02, 1.0, 1.02], gain: [0.98, 0.99, 1.03], sat: 0.82, vig: 0.05, exp: 0.0, grain: 0.025 },
  theatre: { lift: [0.0, 0.006, 0.012], gamma: [1.0, 1.01, 1.03], gain: [0.94, 1.0, 1.06], sat: 0.92, vig: 0.1, exp: 0.0, grain: 0 },
};

const MixShader = {
  uniforms: { tDiffuse: { value: null }, tB: { value: null }, uMix: { value: 0 } },
  vertexShader: PASS_VERT,
  fragmentShader: /* glsl */`
precision highp float;
uniform sampler2D tDiffuse, tB; uniform float uMix; varying vec2 vUv;
${SAFE_HDR}void main(){
  vec3 a = safe(texture2D(tDiffuse, vUv).rgb), b = safe(texture2D(tB, vUv).rgb);
  float glow = sin(uMix * 3.14159265);
  gl_FragColor = vec4(mix(a, b, smoothstep(0.0, 1.0, uMix)) * (1.0 + 0.6 * glow) + vec3(0.1, 0.32, 0.4) * glow * 0.18, 1.0);
}`,
};

const brightFrag = /* glsl */`
precision highp float;
uniform sampler2D tDiffuse; uniform vec2 uTexel; varying vec2 vUv;
${SAFE_HDR}void main(){
  vec3 c = (safe(texture2D(tDiffuse, vUv + uTexel * vec2(-1.0, -1.0)).rgb) + safe(texture2D(tDiffuse, vUv + uTexel * vec2(1.0, -1.0)).rgb)
          + safe(texture2D(tDiffuse, vUv + uTexel * vec2(-1.0, 1.0)).rgb) + safe(texture2D(tDiffuse, vUv + uTexel * vec2(1.0, 1.0)).rgb)) * 0.25;
  c = min(c, vec3(24.0));
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  // rgb: soft-knee highlights for god rays; a: very hot pixels only, for anamorphic streaks
  gl_FragColor = vec4(c * smoothstep(0.85, 1.6, l), smoothstep(2.2, 6.0, l) * min(l, 12.0));
}`;
const streakFrag = /* glsl */`
precision highp float;
uniform sampler2D tDiffuse; uniform vec2 uStep; varying vec2 vUv;
void main(){
  float s = 0.0, w = 0.0;
  for (int i = -7; i <= 7; i++) {
    float f = float(i), g = exp(-f * f * 0.045);
    s += texture2D(tDiffuse, vUv + uStep * f).a * g; w += g;
  }
  vec3 keep = texture2D(tDiffuse, vUv).rgb;
  gl_FragColor = vec4(keep, s / w);
}`;
const raysFrag = /* glsl */`
precision highp float;
uniform sampler2D tDiffuse; uniform vec2 uSunUv; uniform float uAspect; varying vec2 vUv;
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
void main(){
  vec2 dir = uSunUv - vUv;
  float dist = length(dir * vec2(uAspect, 1.0));
  vec2 stepv = dir / 24.0 * min(1.0, 0.6 / max(dist, 1e-3));
  vec3 acc = vec3(0.0); float decay = 1.0;
  vec2 uv = vUv + stepv * ign(gl_FragCoord.xy);                         // jittered start hides the tap pattern
  for (int i = 0; i < 24; i++) {
    // only light near the sun's disc feeds the shafts — embers and pulses elsewhere must not smear
    float near = 1.0 - smoothstep(0.05, 0.3, length((uv - uSunUv) * vec2(uAspect, 1.0)));
    acc += texture2D(tDiffuse, uv).rgb * decay * near;
    decay *= 0.94; uv += stepv;
  }
  gl_FragColor = vec4(acc / 24.0, 1.0);
}`;

const FinalShader = {
  uniforms: {
    tDiffuse: { value: null }, tFlare: { value: null }, tRays: { value: null },
    uTime: { value: 0 }, uRes: { value: new Vector2(1, 1) },
    uVignette: { value: 0.6 }, uGrain: { value: 0.035 }, uCA: { value: 0 }, uDirt: { value: 0 }, uExposure: { value: 1.0 },
    uSharpen: { value: 0 }, uDof: { value: 0 }, uFocus: { value: new Vector2(0.5, 0.16) }, uStreak: { value: 0 }, uRays: { value: 0 },
    uLift: { value: new Vector3(0, 0, 0) }, uGamma: { value: new Vector3(1, 1, 1) }, uGain: { value: new Vector3(1, 1, 1) },
    uSat: { value: 1 }, uFade: { value: 1 }, uHalation: { value: 0 }, uGlitch: { value: 0 }, uGlitchSeed: { value: 0 },
  },
  vertexShader: PASS_VERT,
  fragmentShader: /* glsl */`
precision highp float;
uniform sampler2D tDiffuse, tFlare, tRays; uniform vec2 uRes, uFocus;
uniform float uTime, uVignette, uGrain, uCA, uDirt, uExposure, uSharpen, uDof, uStreak, uRays, uSat, uFade, uHalation, uGlitch, uGlitchSeed;
uniform vec3 uLift, uGamma, uGain;
varying vec2 vUv;
${SAFE_HDR}vec3 hdr(vec2 uv){ return safe(texture2D(tDiffuse, uv).rgb); }
vec3 rrtOdt(vec3 v){ vec3 a = v * (v + 0.0245786) - 0.000090537; vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081; return a / b; }
vec3 aces(vec3 c){
  const mat3 I = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777);
  const mat3 O = mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602);
  c *= uExposure / 0.6;
  return clamp(O * rrtOdt(I * c), 0.0, 1.0);
}
vec3 toSRGB(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
float luma3(vec3 c){ return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float dirtMask(vec2 uv){
  float m = 0.0;
  for (int i = 0; i < 9; i++) {
    vec2 c = vec2(hash(vec2(float(i), 1.7)), hash(vec2(float(i), 9.1)));
    float r = 0.05 + 0.13 * hash(vec2(float(i), 4.4));
    vec2 d = (uv - c) * vec2(uRes.x / uRes.y, 1.0);
    m += smoothstep(r, r * 0.55, length(d)) * (0.35 + 0.65 * hash(vec2(float(i), 2.2)));
  }
  return m;
}
vec3 scene(vec2 uv){
#ifdef USE_DOF
  if (uDof > 0.001) {
    // tilt-shift: sharp band around uFocus.x (screen y), blur grows away from it
    float coc = uDof * smoothstep(uFocus.y, uFocus.y + 0.42, abs(uv.y - uFocus.x));
    if (coc > 0.004) {
      vec2 r = coc * 0.0125 * vec2(uRes.y / uRes.x, 1.0);                  // resolution-independent blur radius
      float a = hash(gl_FragCoord.xy) * 6.2831853;
      mat2 rot = mat2(cos(a), -sin(a), sin(a), cos(a));
      vec3 acc = hdr(uv).rgb * 0.5; float w = 0.5;
      for (int i = 0; i < DOF_TAPS; i++) {
        float fi = float(i) + 0.5, rad = sqrt(fi / float(DOF_TAPS)), th = fi * 2.3999632;
        vec3 s = hdr(uv + rot * vec2(cos(th), sin(th)) * rad * r).rgb;
        float lw = 1.0 + dot(s, vec3(0.33)) * 0.8;                          // highlights bloom into bokeh
        acc += s * lw; w += lw;
      }
      return acc / w;
    }
  }
#endif
  return hdr(uv).rgb;
}
void main(){
  vec2 p = vUv - 0.5;
  float r2 = dot(p, p);
  vec3 col;
  vec2 uv = vUv;
  if (uGlitch > 0.0) {
    // integrity glitch: a few scan-line bands tear sideways for a couple of frames (no RGB-split hacker cliché)
    float band = floor(vUv.y * 46.0 + uGlitchSeed * 3.7);
    float pick = hash(vec2(band, uGlitchSeed));
    if (pick > 1.0 - 0.16 * uGlitch) uv.x += (hash(vec2(band + 9.0, uGlitchSeed)) - 0.5) * 0.07 * uGlitch;
  }
  if (uCA > 0.0 && uDof < 0.001) {          // the fringe is a sharp-lens artefact; under blur it would triple the cost
    vec2 o = p * r2 * uCA * 0.02;
    col = vec3(hdr(uv + o).r, hdr(uv).g, hdr(uv - o).b);
  } else col = scene(uv);
  if (uSharpen > 0.0 && uDof < 0.001) {
    vec2 t = 1.0 / uRes;
    vec3 blur = (hdr(vUv + vec2(t.x, 0.0)).rgb + hdr(vUv - vec2(t.x, 0.0)).rgb
               + hdr(vUv + vec2(0.0, t.y)).rgb + hdr(vUv - vec2(0.0, t.y)).rgb) * 0.25;
    vec3 d = col - blur;
    col += clamp(d, -0.25, 0.25) * uSharpen * 1.4;                           // clamped unsharp mask (no halos on HDR peaks)
    col = max(col, 0.0);
  }
#ifdef USE_FLARE
  if (uStreak > 0.0) {
    float s = texture2D(tFlare, vUv).a;
    col += vec3(0.42, 0.68, 1.0) * s * uStreak;
  }
  if (uRays > 0.0) col += texture2D(tRays, vUv).rgb * vec3(1.0, 0.9, 0.76) * uRays;
  if (uHalation > 0.0) {
    // film halation: highlights bleed a soft red-orange fringe into their surroundings
    vec2 ht = 6.0 / uRes;
    vec3 hb = (texture2D(tFlare, vUv + vec2(ht.x, ht.y)).rgb + texture2D(tFlare, vUv + vec2(-ht.x, ht.y)).rgb
             + texture2D(tFlare, vUv + vec2(ht.x, -ht.y)).rgb + texture2D(tFlare, vUv - vec2(ht.x, ht.y)).rgb) * 0.25;
    col += vec3(1.0, 0.26, 0.08) * min(luma3(hb), 4.0) * uHalation * 0.22;
  }
#endif
  if (uDirt > 0.0) {
    vec3 wide = (hdr(vUv + vec2(0.035, 0.02)).rgb + hdr(vUv - vec2(0.035, 0.02)).rgb
               + hdr(vUv + vec2(-0.02, 0.04)).rgb + hdr(vUv - vec2(-0.02, 0.04)).rgb) * 0.25;
    col += max(wide - 0.9, 0.0) * dirtMask(vUv) * uDirt * 0.5;
  }
  col = aces(col);
  // mood grade: lift / gamma / gain + saturation (display-referred, before the sRGB transfer)
  col = col * uGain + uLift * (1.0 - col);
  col = pow(max(col, 0.0), 1.0 / uGamma);
  float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(vec3(l), col, uSat * (1.0 - 0.75 * uGlitch));
  col *= 1.0 - uVignette * smoothstep(0.12, 0.62, r2);
  col = toSRGB(clamp(col, 0.0, 1.0)) * uFade;
  if (uGrain > 0.0) {
    float n = hash(gl_FragCoord.xy + fract(uTime) * 311.7) - 0.5;
    col += n * uGrain * (1.0 - 0.6 * dot(col, vec3(0.333)));
  } else {
    col += (hash(gl_FragCoord.xy) - 0.5) / 255.0;              // dither to hide banding in the dark gradients
  }
  gl_FragColor = vec4(col, 1.0);
}`,
};

/** ¼-resolution highlight buffers: anamorphic streak (alpha) and radial god rays (rgb). Duck-typed composer pass. */
function createFlarePass() {
  const cam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new Mesh(new PlaneGeometry(2, 2), null);
  quad.frustumCulled = false;
  const mk = (frag, uniforms) => new ShaderMaterial({ uniforms, vertexShader: FS_VERT, fragmentShader: frag, depthTest: false, depthWrite: false });
  const bright = mk(brightFrag, { tDiffuse: { value: null }, uTexel: { value: new Vector2() } });
  const streak = mk(streakFrag, { tDiffuse: { value: null }, uStep: { value: new Vector2() } });
  const rays = mk(raysFrag, { tDiffuse: { value: null }, uSunUv: { value: new Vector2(0.5, 0.5) }, uAspect: { value: 1.6 } });
  const mkRT = () => { const t = new WebGLRenderTarget(4, 4, { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false }); t.texture.wrapS = t.texture.wrapT = ClampToEdgeWrapping; return t; };
  const a = mkRT(), b = mkRT(), c = mkRT();
  const draw = (renderer, mat, target) => { quad.material = mat; renderer.setRenderTarget(target); renderer.render(quad, cam); };
  const pass = {
    enabled: true, needsSwap: false, clear: false, renderToScreen: false,
    streakTexture: a.texture, raysTexture: c.texture, raysOn: false, streakOn: true,
    sunUv: rays.uniforms.uSunUv.value,
    setSize(w, h) {
      const qw = Math.max(2, Math.round(w / 4)), qh = Math.max(2, Math.round(h / 4));
      a.setSize(qw, qh); b.setSize(qw, qh); c.setSize(qw, qh);
      bright.uniforms.uTexel.value.set(1 / w, 1 / h);
      rays.uniforms.uAspect.value = w / h;
      pass.qw = qw;
    },
    render(renderer, writeBuffer, readBuffer) {
      if (!pass.raysOn && !pass.streakOn) return;
      bright.uniforms.tDiffuse.value = readBuffer.texture;
      draw(renderer, bright, a);
      if (pass.raysOn) { rays.uniforms.tDiffuse.value = a.texture; draw(renderer, rays, c); }
      if (pass.streakOn) {                         // two horizontal passes with growing reach → long, soft streak
        streak.uniforms.tDiffuse.value = a.texture; streak.uniforms.uStep.value.set(1.6 / pass.qw, 0); draw(renderer, streak, b);
        streak.uniforms.tDiffuse.value = b.texture; streak.uniforms.uStep.value.set(6.5 / pass.qw, 0); draw(renderer, streak, a);
      }
    },
    dispose() { a.dispose(); b.dispose(); c.dispose(); bright.dispose(); streak.dispose(); rays.dispose(); quad.geometry.dispose(); },
  };
  return pass;
}

/** In three r170 the bloom was blended by its own alpha, in r188 it is not. Its brightness grew with the square of the strength, and all looks were graded that way. */
const glare = (strength) => strength * strength;

export function createPost(renderer, scene, camera, tier, w, h, pr) {
  const rt = new WebGLRenderTarget(Math.max(1, Math.round(w * pr)), Math.max(1, Math.round(h * pr)), {
    type: HalfFloatType, samples: tier.msaa, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: true, stencilBuffer: false,
  });
  const composer = new EffectComposer(renderer, rt);
  composer.setPixelRatio(pr);
  composer.setSize(w, h);
  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);
  const mix = new ShaderPass(MixShader);
  mix.enabled = false;
  composer.addPass(mix);
  let bloom = null;
  if (tier.bloom) {
    bloom = new UnrealBloomPass(new Vector2(w * pr, h * pr), glare(0.62 * (tier.bloomScale && tier.bloomScale !== 1 ? 0.85 : 1)), 0.55, 0.92);
    guardHighPass(bloom.materialHighPassFilter);
    const k = tier.bloomScale || 1;                                    // touch tiers blur a half-size picture: a quarter of the pixels
    if (k !== 1) { const full = bloom.setSize.bind(bloom); bloom.setSize = (bw, bh) => full(Math.max(2, Math.round(bw * k)), Math.max(2, Math.round(bh * k))); }
    composer.addPass(bloom);
  }
  const flare = tier.flares ? createFlarePass() : null;
  if (flare) composer.addPass(flare);
  const final = new ShaderPass({ ...FinalShader, defines: { ...(flare ? { USE_FLARE: 1 } : {}), ...(tier.dof ? { USE_DOF: 1, DOF_TAPS: tier.dofTaps || 8 } : {}) } });
  if (flare) { final.uniforms.tFlare.value = flare.streakTexture; final.uniforms.tRays.value = flare.raysTexture; }
  composer.addPass(final);

  // second-scene target for cross-fades (allocated lazily)
  let sideRT = null;
  const fx = { ...tier.fx, sharpen: tier.fx.sharpen || 0, streak: tier.fx.streak || 0, rays: tier.fx.rays || 0, halation: tier.fx.halation || 0 };
  let glitchT = 0, glitchDur = 0, glitchAmp = 0;
  let exposure = 1, dof = 0, raysVis = 0;
  const mood = { lift: new Vector3(), gamma: new Vector3(1, 1, 1), gain: new Vector3(1, 1, 1), sat: 1, vig: 0, exp: 0, grain: 0 };
  const moodT = { lift: new Vector3(), gamma: new Vector3(1, 1, 1), gain: new Vector3(1, 1, 1), sat: 1, vig: 0, exp: 0, grain: 0 };
  let moodSpeed = 1.4;
  let moodSettled = true;
  const u = final.uniforms;
  const applyFx = () => {
    u.uVignette.value = Math.max(0, fx.vignette + mood.vig); u.uGrain.value = fx.grain > 0 || mood.grain > 0.001 ? fx.grain + mood.grain * (fx.grainMood ?? 1) : 0;
    u.uHalation.value = flare ? fx.halation : 0;
    u.uCA.value = fx.ca; u.uDirt.value = fx.dirt; u.uSharpen.value = fx.sharpen;
    u.uStreak.value = flare ? fx.streak : 0;
    u.uExposure.value = exposure * (1 + mood.exp);
    u.uLift.value.copy(mood.lift); u.uGamma.value.copy(mood.gamma); u.uGain.value.copy(mood.gain); u.uSat.value = mood.sat;
    if (flare) flare.streakOn = fx.streak > 0;
  };
  applyFx();
  let size = [w, h, pr];
  return {
    composer, bloom, final, renderPass,
    hasDof: !!tier.dof, hasFlare: !!flare,
    setSize(w2, h2, pr2) {
      size = [w2, h2, pr2];
      composer.setPixelRatio(pr2); composer.setSize(w2, h2);
      u.uRes.value.set(w2 * pr2, h2 * pr2);
      if (sideRT) sideRT.setSize(Math.round(w2 * pr2), Math.round(h2 * pr2));
    },
    setFx(o) {
      for (const k of ['vignette', 'grain', 'ca', 'dirt', 'sharpen', 'streak', 'rays', 'halation', 'grainMood']) if (typeof o[k] === 'number') fx[k] = Math.max(0, o[k]);
      if (bloom && typeof o.bloom === 'number') bloom.strength = glare(Math.max(0, o.bloom));
      if (typeof o.exposure === 'number') exposure = o.exposure;
      applyFx();
    },
    setMoodTarget(preset, amount, instant, seconds) {
      moodSpeed = seconds > 0 ? 3 / seconds : 1.4;
      const m = MOODS[preset] || MOODS.neutral, n = MOODS.neutral, a = Math.min(1, Math.max(0, amount));
      moodT.lift.set(...m.lift).multiplyScalar(a);
      moodT.gamma.set(...n.gamma).lerp(_v.set(...m.gamma), a);
      moodT.gain.set(...n.gain).lerp(_v.set(...m.gain), a);
      moodT.sat = 1 + (m.sat - 1) * a; moodT.vig = m.vig * a; moodT.exp = m.exp * a; moodT.grain = (m.grain || 0) * a;
      moodSettled = false;
      if (instant) { mood.lift.copy(moodT.lift); mood.gamma.copy(moodT.gamma); mood.gain.copy(moodT.gain); mood.sat = moodT.sat; mood.vig = moodT.vig; mood.exp = moodT.exp; mood.grain = moodT.grain; applyFx(); }
    },
    setDof(amount, focusY, band) {
      dof = Math.min(1, Math.max(0, +amount || 0));
      u.uDof.value = dof;
      if (typeof focusY === 'number') u.uFocus.value.x = focusY;
      if (typeof band === 'number') u.uFocus.value.y = band;
    },
    /** Sun position in uv (0..1) and visibility 0..1 for the god-ray pass. */
    setSun(x, y, vis) {
      if (!flare) return;
      raysVis += (vis - raysVis) * 0.15;
      const k = fx.rays * raysVis;
      flare.raysOn = k > 0.004; flare.sunUv.set(x, y);
      u.uRays.value = flare.raysOn ? k : 0;
    },
    setKick(k) { u.uStreak.value = flare ? fx.streak * (1 + 2.5 * k) + (fx.streak > 0 ? 0 : 0) : 0; },
    setScene(s, cam) { renderPass.scene = s; renderPass.camera = cam; },
    /** Cross-fade helper: returns the side target to render the second scene into, and sets the blend amount. */
    crossfade(amount) {
      if (amount <= 0 || amount === null) { mix.enabled = false; return null; }
      if (!sideRT) {
        sideRT = new WebGLRenderTarget(Math.round(size[0] * size[2]), Math.round(size[1] * size[2]), { type: HalfFloatType, samples: 0, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: true });
        mix.uniforms.tB.value = sideRT.texture;
      }
      mix.enabled = true; mix.uniforms.uMix.value = Math.min(1, amount);
      return sideRT;
    },
    setFade(v) { u.uFade.value = v; },
    glitch(amount, seconds) { glitchAmp = Math.min(1, Math.max(0, amount)); glitchDur = Math.max(0.03, seconds); glitchT = 0; },
    render(dt, time) {
      u.uTime.value = time;
      if (glitchAmp > 0) {
        glitchT += dt;
        if (glitchT >= glitchDur) { glitchAmp = 0; u.uGlitch.value = 0; }
        else { u.uGlitch.value = glitchAmp; u.uGlitchSeed.value = Math.floor(time * 24) % 97; }
      }
      if (!moodSettled) {
        const k = damp(moodSpeed, dt);
        mood.lift.lerp(moodT.lift, k); mood.gamma.lerp(moodT.gamma, k); mood.gain.lerp(moodT.gain, k);
        mood.sat += (moodT.sat - mood.sat) * k; mood.vig += (moodT.vig - mood.vig) * k; mood.exp += (moodT.exp - mood.exp) * k; mood.grain += (moodT.grain - mood.grain) * k;
        if (mood.gain.distanceTo(moodT.gain) < 5e-4 && Math.abs(mood.sat - moodT.sat) < 5e-4 && mood.lift.distanceTo(moodT.lift) < 2e-4) moodSettled = true;
        applyFx();
      }
      composer.render(dt);
    },
    dispose() { composer.dispose(); rt.dispose(); bloom?.dispose(); flare?.dispose(); mix.dispose?.(); final.dispose?.(); sideRT?.dispose(); },
  };
}
const _v = new Vector3();
