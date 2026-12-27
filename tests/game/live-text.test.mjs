// A T() label is a descriptor, not a string: only h(), setText() and textNode() can show it. Handed to a native DOM
// method it is printed as "[object Object]" (the card "Something needs your decision" did that from its second second on).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** Just enough DOM to read text back; like the browser, anything appended that is not a node becomes a string. */
class FakeNode {
  constructor(tag) { this.tagName = tag; this.nodeType = tag ? 1 : 3; this.data = ''; this.childNodes = []; this.dataset = {}; this.style = { setProperty() {} }; this.attrs = {}; }
  get firstChild() { return this.childNodes[0] ?? null; }
  get textContent() { return this.tagName ? this.childNodes.map((c) => c.textContent).join('') : this.data; }
  append(...kids) { for (const k of kids) { if (k instanceof FakeNode) this.childNodes.push(k); else { const n = new FakeNode(null); n.data = String(k); this.childNodes.push(n); } } }
  replaceChildren(...kids) { this.childNodes = []; this.append(...kids); }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  removeAttribute(k) { delete this.attrs[k]; }
  addEventListener() {}
  remove() {}
}

test('the "needs your decision" card counts down in words in every language', async (tc) => {
  const had = { document: globalThis.document, Node: globalThis.Node };
  globalThis.Node = FakeNode;
  globalThis.document = { documentElement: new FakeNode('html'), createElement: (t) => new FakeNode(t), createElementNS: (ns, t) => new FakeNode(t), createTextNode: (s) => { const n = new FakeNode(null); n.data = String(s); return n; } };
  tc.mock.timers.enable({ apis: ['setInterval'] });
  let now = 0; tc.mock.method(performance, 'now', () => now);
  const pass = (ms) => { for (let i = 0; i < ms; i += 200) { now += 200; tc.mock.timers.tick(200); } };
  try {
    (await import('../../src/game/pacing-strings.js')).registerPacingStrings();
    const { setLang } = await import('../../src/i18n/index.js');
    const { PacingLayer } = await import('../../src/ui/hud/pacing.js');
    for (const [lang, line] of [['zh-TW', (n) => `${n} 秒後送進來`], ['en', (n) => `coming in ${n} s`], ['ja', (n) => `${n} 秒後に届きます`]]) {
      await setLang(lang);
      const layer = PacingLayer(); const done = layer.incoming({ seconds: 4 });
      for (const n of [4, 3, 2, 1]) {
        const said = layer.el.textContent;
        assert.ok(said.includes(line(n)), `${lang}: "${line(n)}" missing from "${said}"`);
        assert.ok(!said.includes('[object'), said);
        pass(1000);
      }
      assert.equal(await done, 'time');
      layer.destroy();
    }
  } finally { for (const [k, v] of Object.entries(had)) { if (v === undefined) delete globalThis[k]; else globalThis[k] = v; } }
});

test('no T() label is handed straight to a native DOM method', () => {
  const root = fileURLToPath(new URL('../../src/', import.meta.url)); const bad = [];
  for (const f of readdirSync(root, { recursive: true })) {
    if (!f.endsWith('.js')) continue;
    readFileSync(root + f, 'utf8').split('\n').forEach((l, i) => { if (/(\.(append|prepend|replaceChildren|replaceWith|before|after)|createTextNode)\(T\(|\.(textContent|title|placeholder|ariaLabel) = T\(/.test(l)) bad.push(`${f}:${i + 1}`); });
  }
  assert.deepEqual(bad, [], 'use setText(el, T(...)) or h(...)');
});
