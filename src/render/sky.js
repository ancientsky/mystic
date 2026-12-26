// Star dome (photographic map) + procedural twinkling points + sun glare. Everything follows the camera.
import { Mesh, SphereGeometry, ShaderMaterial, BackSide, AdditiveBlending, BufferGeometry, BufferAttribute, Points,
  PlaneGeometry, Vector3, Group } from '../../vendor/three.bundle.js';
import { rng } from './geo.js';

const domeVert = /* glsl */`
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w * 0.9999; }`;
const domeFrag = /* glsl */`
precision highp float;
uniform sampler2D uMap; uniform float uGain;
varying vec2 vUv;
void main(){
  vec3 c = texture2D(uMap, vUv).rgb;
  c = (c * c * 2.2 + c * 0.5) * uGain;               // lift the Milky Way's faint band without washing the black
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const starVert = /* glsl */`
attribute vec4 aStar;   // size, phase, twinkle speed, temperature
uniform float uTime, uPx;
varying vec3 vCol; varying float vI;
void main(){
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_Position.z = gl_Position.w * 0.9998;
  float tw = 0.72 + 0.28 * sin(uTime * aStar.z + aStar.y) * sin(uTime * aStar.z * 0.37 + aStar.y * 1.7);
  vI = tw;
  gl_PointSize = max(aStar.x * uPx, 1.0);
  vCol = mix(vec3(1.0, 0.78, 0.6), vec3(0.68, 0.82, 1.0), aStar.w);
  vCol = mix(vCol, vec3(1.0), 0.45);
}`;
const starFrag = /* glsl */`
precision highp float;
varying vec3 vCol; varying float vI;
void main(){
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float r2 = dot(p, p);
  float a = exp(-r2 * 3.2) * vI;
  if (a < 0.01) discard;
  gl_FragColor = vec4(vCol * a * 1.5, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const sunVert = /* glsl */`
uniform vec3 uSunPos; uniform float uSize, uAspect;
varying vec2 vP;
void main(){
  vP = position.xy * 2.0;
  vec4 c = projectionMatrix * viewMatrix * vec4(uSunPos, 1.0);
  c.xy += position.xy * 2.0 * vec2(uSize / uAspect, uSize) * c.w;
  gl_Position = c;
}`;
const sunFrag = /* glsl */`
precision highp float;
varying vec2 vP;
void main(){
  float r = length(vP);
  float core = (1.0 - smoothstep(0.035, 0.055, r)) * 30.0;
  float halo = exp(-r * 9.0) * 2.2 + exp(-r * 3.2) * 0.22;
  float ang = atan(vP.y, vP.x);
  float streak = (pow(abs(cos(ang * 3.0)), 60.0) + pow(abs(sin(ang * 2.0 + 0.4)), 90.0) * 0.6) * exp(-r * 3.5) * 0.9;
  float flare = exp(-abs(vP.y) * 70.0) * exp(-abs(vP.x) * 2.2) * 0.8;        // anamorphic streak
  float fade = 1.0 - smoothstep(0.75, 1.0, r);
  vec3 c = vec3(1.0, 0.93, 0.82) * (core + halo) + vec3(1.0, 0.8, 0.6) * streak + vec3(0.55, 0.75, 1.0) * flare;
  gl_FragColor = vec4(c * fade, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

function buildStars(count) {
  const r = rng(1337);
  const pos = new Float32Array(count * 3), star = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const z = r() * 2 - 1, a = r() * Math.PI * 2, s = Math.sqrt(1 - z * z);
    pos[i * 3] = s * Math.cos(a) * 40; pos[i * 3 + 1] = z * 40; pos[i * 3 + 2] = s * Math.sin(a) * 40;
    const m = r();
    star[i * 4] = 1.0 + m * m * m * 3.4;      // few big, many small
    star[i * 4 + 1] = r() * 6.283;
    star[i * 4 + 2] = 0.6 + r() * 2.6;
    star[i * 4 + 3] = r();
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setAttribute('aStar', new BufferAttribute(star, 4));
  return g;
}

export function createSky({ textures, tier, sun }) {
  const group = new Group();
  const domeMat = new ShaderMaterial({
    uniforms: { uMap: { value: textures.sky || null }, uGain: { value: 1.25 } },
    vertexShader: domeVert, fragmentShader: domeFrag, side: BackSide, depthWrite: false, depthTest: false,
  });
  const dome = new Mesh(new SphereGeometry(45, 48, 24), domeMat);
  dome.renderOrder = -100; dome.frustumCulled = false;
  dome.visible = tier.skyDome !== false;
  dome.rotation.set(0.9, 0.4, 0.35);       // tilt the galactic band for a nicer composition
  group.add(dome);

  const starMat = new ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uPx: { value: 1 } },
    vertexShader: starVert, fragmentShader: starFrag,
    transparent: true, depthWrite: false, depthTest: true, blending: AdditiveBlending,
  });
  const stars = new Points(buildStars(tier.stars), starMat);
  stars.renderOrder = -99; stars.frustumCulled = false;
  group.add(stars);

  const sunPos = new Vector3();
  const sunMat = new ShaderMaterial({
    uniforms: { uSunPos: { value: sunPos }, uSize: { value: 0.55 }, uAspect: { value: 1.6 } },
    vertexShader: sunVert, fragmentShader: sunFrag,
    transparent: true, depthWrite: false, depthTest: true, blending: AdditiveBlending,
  });
  const sunMesh = new Mesh(new PlaneGeometry(1, 1), sunMat);
  sunMesh.renderOrder = -98; sunMesh.frustumCulled = false;
  group.add(sunMesh);

  return {
    group,
    setTier(t) { dome.visible = t.skyDome !== false; stars.geometry.dispose(); stars.geometry = buildStars(t.stars); },
    setMap(tex) { domeMat.uniforms.uMap.value = tex; },
    update(time, camera, pxRatio, aspect) {
      group.position.copy(camera.position);
      group.updateMatrixWorld(true);
      starMat.uniforms.uTime.value = time;
      starMat.uniforms.uPx.value = pxRatio;
      sunMat.uniforms.uAspect.value = aspect;
      sunPos.copy(sun).multiplyScalar(60).add(camera.position);
    },
    dispose() {
      dome.geometry.dispose(); domeMat.dispose(); stars.geometry.dispose(); starMat.dispose();
      sunMesh.geometry.dispose(); sunMat.dispose();
    },
  };
}
