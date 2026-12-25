// Post-processing: HDR scene target (optionally MSAA) → UnrealBloom (threshold ≈ 1 so only emissive data,
// city lights, glints and the sun bloom) → final grade (ACES, sRGB, vignette, grain, chromatic aberration, lens dirt).
import { EffectComposer, RenderPass, ShaderPass, UnrealBloomPass, WebGLRenderTarget, HalfFloatType, Vector2,
  LinearFilter } from '../../vendor/three.bundle.js';

const FinalShader = {
  uniforms: {
    tDiffuse: { value: null }, uTime: { value: 0 }, uRes: { value: new Vector2(1, 1) },
    uVignette: { value: 0.6 }, uGrain: { value: 0.035 }, uCA: { value: 0 }, uDirt: { value: 0 }, uExposure: { value: 1.0 },
  },
  vertexShader: /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */`
precision highp float;
uniform sampler2D tDiffuse; uniform vec2 uRes;
uniform float uTime, uVignette, uGrain, uCA, uDirt, uExposure;
varying vec2 vUv;
vec3 rrtOdt(vec3 v){ vec3 a = v * (v + 0.0245786) - 0.000090537; vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081; return a / b; }
vec3 aces(vec3 c){
  const mat3 I = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777);
  const mat3 O = mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602);
  c *= uExposure / 0.6;
  return clamp(O * rrtOdt(I * c), 0.0, 1.0);
}
vec3 toSRGB(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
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
void main(){
  vec2 p = vUv - 0.5;
  float r2 = dot(p, p);
  vec3 col;
  if (uCA > 0.0) {
    vec2 o = p * r2 * uCA * 0.02;
    col = vec3(texture2D(tDiffuse, vUv + o).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - o).b);
  } else col = texture2D(tDiffuse, vUv).rgb;
  if (uDirt > 0.0) {
    vec3 wide = (texture2D(tDiffuse, vUv + vec2(0.035, 0.02)).rgb + texture2D(tDiffuse, vUv - vec2(0.035, 0.02)).rgb
               + texture2D(tDiffuse, vUv + vec2(-0.02, 0.04)).rgb + texture2D(tDiffuse, vUv - vec2(-0.02, 0.04)).rgb) * 0.25;
    col += max(wide - 0.9, 0.0) * dirtMask(vUv) * uDirt * 0.5;
  }
  col = aces(col);
  float vig = 1.0 - uVignette * smoothstep(0.12, 0.62, r2) ;
  col *= vig;
  col = toSRGB(col);
  if (uGrain > 0.0) {
    float n = hash(gl_FragCoord.xy + fract(uTime) * 311.7) - 0.5;
    col += n * uGrain * (1.0 - 0.6 * dot(col, vec3(0.333)));
  } else {
    col += (hash(gl_FragCoord.xy) - 0.5) / 255.0;              // dither to hide banding in the dark gradients
  }
  gl_FragColor = vec4(col, 1.0);
}`,
};

export function createPost(renderer, scene, camera, tier, w, h, pr) {
  const rt = new WebGLRenderTarget(Math.max(1, Math.round(w * pr)), Math.max(1, Math.round(h * pr)), {
    type: HalfFloatType, samples: tier.msaa, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: true, stencilBuffer: false,
  });
  const composer = new EffectComposer(renderer, rt);
  composer.setPixelRatio(pr);
  composer.setSize(w, h);
  composer.addPass(new RenderPass(scene, camera));
  let bloom = null;
  if (tier.bloom) {
    bloom = new UnrealBloomPass(new Vector2(w * pr, h * pr), 0.62, 0.55, 0.92);
    composer.addPass(bloom);
  }
  const final = new ShaderPass(FinalShader);
  composer.addPass(final);
  const fx = { ...tier.fx };
  const applyFx = () => {
    final.uniforms.uVignette.value = fx.vignette; final.uniforms.uGrain.value = fx.grain;
    final.uniforms.uCA.value = fx.ca; final.uniforms.uDirt.value = fx.dirt;
  };
  applyFx();
  return {
    composer, bloom, final,
    setSize(w2, h2, pr2) {
      composer.setPixelRatio(pr2); composer.setSize(w2, h2);
      final.uniforms.uRes.value.set(w2 * pr2, h2 * pr2);
    },
    setFx(o) {
      for (const k of ['vignette', 'grain', 'ca', 'dirt']) if (typeof o[k] === 'number') fx[k] = Math.max(0, o[k]);
      if (bloom && typeof o.bloom === 'number') bloom.strength = Math.max(0, o.bloom);
      if (typeof o.exposure === 'number') final.uniforms.uExposure.value = o.exposure;
      applyFx();
    },
    render(dt, time) { final.uniforms.uTime.value = time; composer.render(dt); },
    dispose() { composer.dispose(); rt.dispose(); bloom?.dispose(); final.dispose?.(); },
  };
}
