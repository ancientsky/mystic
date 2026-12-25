// Bundles three.js + the addons we use into a single self-hosted ES module (no CDN, strict CSP friendly).
import { build } from 'esbuild';
import { writeFileSync, mkdirSync } from 'node:fs';
mkdirSync('vendor', { recursive: true });
const entry = `
export * from 'three';
export { OrbitControls } from 'three/addons/controls/OrbitControls.js';
export { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
export { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
export { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
export { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
export { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
export { FXAAShader } from 'three/addons/shaders/FXAAShader.js';
export { Line2 } from 'three/addons/lines/Line2.js';
export { LineMaterial } from 'three/addons/lines/LineMaterial.js';
export { LineGeometry } from 'three/addons/lines/LineGeometry.js';
export { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
export { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
`;
writeFileSync('vendor/_entry.mjs', entry);
await build({ entryPoints: ['vendor/_entry.mjs'], bundle: true, format: 'esm', minify: true, target: 'es2022', outfile: 'vendor/three.bundle.js', legalComments: 'inline' });
console.log('vendor/three.bundle.js built');
