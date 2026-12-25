// Earth surface + cloud shell + atmosphere limb.
import { Mesh, SphereGeometry, ShaderMaterial, Vector2, Vector3, BackSide, AdditiveBlending, NormalBlending,
  Group } from '../../vendor/three.bundle.js';
import { earthVert, earthFrag, cloudVert, cloudFrag, atmoVert, atmoFrag } from './shaders/earth.glsl.js';

export const CLOUD_RADIUS = 1.0075;
export const ATMO_RADIUS = 1.14;

export function createEarth({ textures, countries, tier }) {
  const group = new Group();
  const sun = new Vector3(1, 0.2, 0.4).normalize();

  const uniforms = {
    uDay: { value: textures.day }, uNight: { value: textures.night }, uNormal: { value: textures.normal },
    uSpec: { value: textures.spec }, uClouds: { value: textures.clouds },
    uId: { value: countries.idTexture }, uData: { value: countries.dataTexture }, uRamp: { value: countries.rampTexture },
    uIdSize: { value: new Vector2(countries.idWidth, countries.idHeight) },
    uSun: { value: sun }, uTime: { value: 0 }, uCloudShift: { value: 0 }, uCloudOpacity: { value: 1 },
    uLayerA: { value: -1 }, uLayerB: { value: -1 }, uLayerMix: { value: 1 }, uOverlay: { value: 1 },
    uGrid: { value: 0.045 }, uNightGain: { value: 2.0 }, uRelief: { value: 1.6 },
  };

  const defines = (t) => {
    const d = { DETAIL: t.detail };
    if (t.cloudShadows) d.CLOUD_SHADOWS = 1;
    if (t.smoothFill) d.SMOOTH_FILL = 1;
    return d;
  };

  const earthMat = new ShaderMaterial({ uniforms, vertexShader: earthVert, fragmentShader: earthFrag, defines: defines(tier) });
  const earth = new Mesh(new SphereGeometry(1, tier.segments, tier.segments >> 1), earthMat);
  earth.renderOrder = 0;
  earth.frustumCulled = false;
  earth.matrixAutoUpdate = false;
  group.add(earth);

  const cloudMat = new ShaderMaterial({
    uniforms: { uClouds: uniforms.uClouds, uSun: uniforms.uSun, uCloudShift: uniforms.uCloudShift, uCloudOpacity: uniforms.uCloudOpacity },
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

  let cloudDrift = 0;

  return {
    group, uniforms, sun,
    setTier(t) {
      earthMat.defines = defines(t); earthMat.needsUpdate = true;
      cloudMat.defines = { DETAIL: t.detail }; cloudMat.needsUpdate = true;
      earth.geometry.dispose();
      earth.geometry = new SphereGeometry(1, t.segments, t.segments >> 1);
      clouds.geometry.dispose();
      clouds.geometry = new SphereGeometry(CLOUD_RADIUS, Math.max(48, t.segments >> 1), Math.max(24, t.segments >> 2));
    },
    update(dt, time, camDist) {
      uniforms.uTime.value = time;
      cloudDrift = (cloudDrift + dt * 0.00035) % 1;
      uniforms.uCloudShift.value = cloudDrift;
      // thin the cloud deck when the camera is close so data stays readable
      const k = Math.min(1, Math.max(0, (camDist - 1.25) / 1.1));
      uniforms.uCloudOpacity.value = 0.25 + 0.75 * k * k * (3 - 2 * k);
    },
    dispose() {
      earth.geometry.dispose(); clouds.geometry.dispose(); atmo.geometry.dispose();
      earthMat.dispose(); cloudMat.dispose(); atmoMat.dispose();
    },
  };
}
