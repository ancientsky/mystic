// One invalid pixel must never whiten the screen: every pass that samples the HDR scene goes through safe(), and the
// shaders do not call pow() on a base that rounding or multisample extrapolation can push below zero.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { UnrealBloomPass, Vector2 } from '../../vendor/three.bundle.js';
import { guardHighPass } from '../../src/render/post.js';

const read = (p) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');

test('the vendored bloom still has the tap the guard hooks into', () => {
  const m = new UnrealBloomPass(new Vector2(8, 8), 1, 0.5, 0.9).materialHighPassFilter;
  assert.equal(guardHighPass(m), true, 'three changed its high-pass shader: update HIGH_PASS_TAP in src/render/post.js');
  assert.match(m.fragmentShader, /floatBitsToUint/); assert.match(m.fragmentShader, /texel\.rgb = safe\(/);
});

test('mix, bright and final passes read the scene only through safe()', () => {
  const src = read('src/render/post.js');
  const part = (a, b) => src.slice(src.indexOf(a), src.indexOf(b));
  for (const [a, b] of [['const MixShader', 'const brightFrag'], ['const brightFrag', 'const streakFrag'], ['const FinalShader', 'function createFlarePass']]) {
    const s = part(a, b); assert.ok(s.length > 100, a);
    const taps = s.match(/texture2D\((tDiffuse|tB),/g)?.length ?? 0, safe = s.match(/safe\(texture2D\((tDiffuse|tB),/g)?.length ?? 0;
    assert.ok(taps > 0 && taps === safe, `${a}: ${taps - safe} unguarded taps`);
  }
});

test('no pow() on 1.0 - max(...), on a raw varying, or squared through pow()', () => {
  const bad = [];
  for (const dir of ['src/render', 'src/render/shaders']) for (const f of readdirSync(new URL(`../../${dir}/`, import.meta.url)).filter((x) => x.endsWith('.js'))) {
    read(`${dir}/${f}`).split('\n').forEach((l, i) => { if (/(?<!Math\.)\bpow\((1\.0 - max\(|v[A-Z]\w*\.|\()/.test(l)) bad.push(`${dir}/${f}:${i + 1} ${l.trim().slice(0, 90)}`); });
  }
  assert.deepEqual(bad, []);
});
