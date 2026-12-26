// Earth surface + cloud shell + atmosphere limb.
import { Mesh, SphereGeometry, ShaderMaterial, Vector2, Vector3, BackSide, AdditiveBlending, NormalBlending,
  Group, Quaternion, DataTexture, DoubleSide } from '../../vendor/three.bundle.js';
import { earthVert, earthFrag, cloudVert, cloudFrag, atmoVert, atmoFrag, auroraVert, auroraFrag, beliefFrag } from './shaders/earth.glsl.js';
import { latLonToVec3 } from './geo.js';

export const CLOUD_RADIUS = 1.0075;
export const ATMO_RADIUS = 1.14;
// stands in while a tier without relief is running: "no slope" instead of the black of an unbound texture
const FLAT_NORMAL = new DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1); FLAT_NORMAL.needsUpdate = true;
const CIRRUS_RADIUS = 1.0135, AURORA_RADIUS = 1.017, BELIEF_RADIUS = 1.0105;

const hasCirrus = (t) => t.detail > 1 && t.cirrus !== false;
/** How much of today's night-time light network existed in a year (0..1): gaslight, first grids, suburbs, sodium. */
export function eraLights(year) {
  if (!(year > 0)) return 1;
  const K = [[1880, 0], [1918, 0.12], [1930, 0.22], [1957, 0.45], [1976, 0.7], [1995, 1]];
  if (year <= K[0][0]) return 0;
  for (let i = 1; i < K.length; i++) if (year <= K[i][0]) return K[i - 1][1] + (K[i][1] - K[i - 1][1]) * (year - K[i - 1][0]) / (K[i][0] - K[i - 1][0]);
  return 1;
}

export function createEarth({ textures, countries, tier }) {
  const group = new Group();
  const sun = new Vector3(1, 0.2, 0.4).normalize();

  const uniforms = {
    uDay: { value: textures.day }, uLights: { value: textures.lights }, uNormal: { value: textures.normal || FLAT_NORMAL },
    uSpec: { value: textures.spec }, uEra: { value: 1 }, uClouds: { value: textures.clouds },
    uId: { value: countries.idTexture }, uDist: { value: countries.distTexture }, uTopo: { value: textures.topo || null },
    uData: { value: countries.dataTexture }, uRamp: { value: countries.rampTexture },
    uIdSize: { value: new Vector2(countries.idWidth, countries.idHeight) },
    uSun: { value: sun }, uTime: { value: 0 }, uCloudShift: { value: 0 }, uCloudOpacity: { value: 1 },
    uLayerA: { value: -1 }, uLayerB: { value: -1 }, uLayerMix: { value: 1 }, uOverlay: { value: 1 },
    uGrid: { value: 0.01 }, uNightGain: { value: 2.0 }, uRelief: { value: 1.6 }, uClose: { value: 0 }, uPattern: { value: 1 }, uNightFill: { value: 1 }, uWashGain: { value: 1 },
  };

  const defines = (t) => {
    const d = { DETAIL: t.detail };
    if (t.cloudShadows) d.CLOUD_SHADOWS = 1;
    if (t.smoothFill) d.SMOOTH_FILL = 1;
    if (countries.hiRes) d.HIRES_ID = 1;
    return d;
  };

  const earthMat = new ShaderMaterial({ uniforms, vertexShader: earthVert, fragmentShader: earthFrag, defines: defines(tier) });
  const earth = new Mesh(new SphereGeometry(1, tier.segments, tier.segments >> 1), earthMat);
  earth.renderOrder = 0;
  earth.frustumCulled = false;
  earth.matrixAutoUpdate = false;
  group.add(earth);

  const cloudMat = new ShaderMaterial({
    uniforms: { uClouds: uniforms.uClouds, uSun: uniforms.uSun, uCloudShift: uniforms.uCloudShift, uCloudOpacity: uniforms.uCloudOpacity, uClose: uniforms.uClose, uTime: uniforms.uTime },
    vertexShader: cloudVert, fragmentShader: cloudFrag, defines: { DETAIL: tier.detail },
    transparent: true, depthWrite: false, blending: NormalBlending,
  });
  const clouds = new Mesh(new SphereGeometry(CLOUD_RADIUS, Math.max(48, tier.segments >> 1), Math.max(24, tier.segments >> 2)), cloudMat);
  clouds.renderOrder = 2;
  clouds.frustumCulled = false;
  clouds.matrixAutoUpdate = false;
  group.add(clouds);

  const atmoMat = new ShaderMaterial({
    uniforms: { uSun: uniforms.uSun, uStrength: { value: 1 } },
    vertexShader: atmoVert, fragmentShader: atmoFrag,
    side: BackSide, transparent: true, depthWrite: false, blending: AdditiveBlending,
  });
  const atmo = new Mesh(new SphereGeometry(ATMO_RADIUS, 64, 32), atmoMat);
  atmo.renderOrder = 3;
  atmo.frustumCulled = false;
  atmo.matrixAutoUpdate = false;
  group.add(atmo);

  // high cirrus veil (parallax against the main deck) — high / ultra only
  const cirrusMat = new ShaderMaterial({
    uniforms: cloudMat.uniforms, vertexShader: cloudVert, fragmentShader: cloudFrag, defines: { DETAIL: 2, CIRRUS: 1 },
    transparent: true, depthWrite: false, blending: NormalBlending,
  });
  const cirrus = new Mesh(new SphereGeometry(CIRRUS_RADIUS, 64, 32), cirrusMat);
  cirrus.renderOrder = 2.5; cirrus.frustumCulled = false; cirrus.matrixAutoUpdate = false;
  cirrus.visible = hasCirrus(tier);
  group.add(cirrus);

  // belief haze: its own shell between the cloud deck and the cirrus, drawn only while some country carries belief
  const beliefMat = new ShaderMaterial({
    uniforms: { uId: uniforms.uId, uDist: uniforms.uDist, uData: uniforms.uData, uIdSize: uniforms.uIdSize, uSun: uniforms.uSun, uTime: uniforms.uTime },
    vertexShader: cloudVert, fragmentShader: beliefFrag, defines: countries.hiRes ? { HIRES_ID: 1 } : {},
    transparent: true, depthWrite: false, blending: NormalBlending,
  });
  const belief = new Mesh(new SphereGeometry(BELIEF_RADIUS, 96, 48), beliefMat);
  belief.renderOrder = 2.3; belief.frustumCulled = false; belief.matrixAutoUpdate = false; belief.visible = false;
  group.add(belief);

  // aurora ovals around the geomagnetic poles (≈ 80.7°N 72.7°W and its antipode) — medium+
  const auroraMat = new ShaderMaterial({
    uniforms: { uSun: uniforms.uSun, uTime: uniforms.uTime, uStrength: { value: 1 } },
    vertexShader: auroraVert, fragmentShader: auroraFrag,
    side: DoubleSide, transparent: true, depthWrite: false, blending: AdditiveBlending,
  });
  const capGeo = new SphereGeometry(AURORA_RADIUS, 96, 10, 0, Math.PI * 2, 0.16, 0.42);     // 9°…33° from the magnetic pole
  const axis = latLonToVec3(80.7, -72.7, 1, new Vector3());
  const auroras = [1, -1].map((sgn) => {
    const m = new Mesh(capGeo, auroraMat);
    m.quaternion.copy(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), axis.clone().multiplyScalar(sgn)));
    m.updateMatrix(); m.matrixAutoUpdate = false; m.updateMatrixWorld(true);
    m.renderOrder = 3.5; m.frustumCulled = false; m.visible = tier.detail > 0;
    group.add(m);
    return m;
  });

  let cloudDrift = 0;

  return {
    group, uniforms, sun,
    setAurora(v) { auroraMat.uniforms.uStrength.value = Math.max(0, +v || 0); },
    setAtmosphere(v) { atmoMat.uniforms.uStrength.value = Math.max(0, +v || 0); },
    /** Re-evaluates shader defines (tier or id-map mode changed). */
    refreshDefines(t) { earthMat.defines = defines(t); earthMat.needsUpdate = true; beliefMat.defines = countries.hiRes ? { HIRES_ID: 1 } : {}; beliefMat.needsUpdate = true; },
    setTier(t) {
      earthMat.defines = defines(t); earthMat.needsUpdate = true;
      cloudMat.defines = { DETAIL: t.detail }; cloudMat.needsUpdate = true;
      cirrus.visible = hasCirrus(t); for (const m of auroras) m.visible = t.detail > 0;
      earth.geometry.dispose();
      earth.geometry = new SphereGeometry(1, t.segments, t.segments >> 1);
      clouds.geometry.dispose();
      clouds.geometry = new SphereGeometry(CLOUD_RADIUS, Math.max(48, t.segments >> 1), Math.max(24, t.segments >> 2));
    },
    update(dt, time, camDist) {
      uniforms.uTime.value = time;
      belief.visible = countries.auxActive('belief');
      cloudDrift = (cloudDrift + dt * 0.00035) % 1;
      uniforms.uCloudShift.value = cloudDrift;
      // thin the cloud deck when the camera is close so data stays readable
      const k = Math.min(1, Math.max(0, (camDist - 1.25) / 1.1));
      const k2 = Math.min(1, Math.max(0, (camDist - 1.16) / 0.3));           // a dive through the deck: it parts
      uniforms.uCloudOpacity.value = (0.5 + 0.5 * k * k * (3 - 2 * k)) * (0.4 + 0.6 * k2);
      const c = Math.min(1, Math.max(0, (2.0 - camDist) / 0.6));
      uniforms.uClose.value = c * c * (3 - 2 * c);
    },
    dispose() {
      earth.geometry.dispose(); clouds.geometry.dispose(); atmo.geometry.dispose();
      belief.geometry.dispose(); beliefMat.dispose(); earthMat.dispose(); cloudMat.dispose(); atmoMat.dispose(); cirrus.geometry.dispose(); cirrusMat.dispose(); capGeo.dispose(); auroraMat.dispose();
    },
  };
}
