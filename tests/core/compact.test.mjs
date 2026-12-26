// One definition of "compact" for the shell, the HUD and both stylesheets; no keyboard help on touch-only devices.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const quoted = (src, name) => src.match(new RegExp(`${name}\\s*=\\s*'([^']+)'`))?.[1];

test('the shell and the HUD use the same compact query', () => {
  const shell = quoted(read('src/ui/kit/overlay.js'), 'COMPACT');
  assert.ok(shell);
  assert.equal(shell, quoted(read('src/ui/hud/index.js'), 'COMPACT_QUERY'));
  assert.ok(read('styles/shell-compact.css').includes(`@media ${shell} {`));
});
test('the compact shell styles load last', () => {
  const links = [...read('index.html').matchAll(/rel="stylesheet" href="\.\/([^"]+)"/g)].map((m) => m[1]);
  assert.equal(links.at(-1), 'styles/shell-compact.css');
});
test('keyboard help is hidden on touch-only devices', () => {
  assert.match(read('styles/hud-compact.css'), /@media \(hover: none\) and \(pointer: coarse\) \{(?:[^{}]*\{[^{}]*\})*?\s*\.only-keys \{ display: none !important/);
  for (const f of ['pause', 'title']) assert.match(read(`src/ui/screens/${f}.js`), /help(\.el)+\.classList\.add\('only-keys'\)/);
});
