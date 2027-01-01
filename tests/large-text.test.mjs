// Issue #23: with letters at 200% on a phone, Next and its neighbours ran off the side of the screen.
// The layout itself is checked in a browser; this keeps the rules that make it work from being lost.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = (f) => readFileSync(new URL(`../styles/${f}`, import.meta.url), 'utf8');

test('the buttons of New Operation wrap and may shrink on a phone', () => {
  const s = css('matter.css');
  assert.match(s, /\.wiz-actions \{ display: flex; flex-wrap: wrap; \}/);
  assert.match(s, /\.wiz-actions > \* \{ min-width: 0; \}/);
});

test('large letters switch the menus to one column, measured in letters and not pixels', () => {
  const s = css('matter.css');
  assert.match(s, /#screen-root \{ container-type: inline-size; \}/);
  assert.match(s, /@container \(max-width: \d+rem\)/);
});

test('the phone top bar does not reuse the cinema letterbox variable', () => {
  assert.doesNotMatch(css('hud-compact.css'), /--bar\s*:/);
  assert.match(css('hud-compact.css'), /--bar-h: calc\(138px/);
});
