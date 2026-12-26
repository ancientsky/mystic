// HUD parts must tear down without throwing (a ReferenceError in one destroy() used to be swallowed on every quit to
// title and could skip the rest of the teardown). Runs against a minimal stand-in for the DOM: no browser needed.
import test from 'node:test';
import assert from 'node:assert/strict';

function fakeDom() {
  const node = (tag) => {
    const kids = []; const cls = new Set();
    const n = {
      tagName: String(tag).toUpperCase(), nodeType: 1, children: kids, childNodes: kids, dataset: {}, style: { setProperty() {}, removeProperty() {} }, hidden: false, textContent: '',
      classList: { add: (...c) => c.forEach((x) => cls.add(x)), remove: (...c) => c.forEach((x) => cls.delete(x)), toggle: (c, on) => { const v = on ?? !cls.has(c); if (v) cls.add(c); else cls.delete(c); return v; }, contains: (c) => cls.has(c) },
      setAttribute() {}, removeAttribute() {}, getAttribute: () => null, hasAttribute: () => false, setAttributeNS() {},
      addEventListener() {}, removeEventListener() {}, dispatchEvent: () => true,
      append: (...x) => { kids.push(...x); }, appendChild: (x) => { kids.push(x); return x; }, prepend: (...x) => { kids.unshift(...x); }, replaceChildren: (...x) => { kids.length = 0; kids.push(...x); }, remove() {}, contains: () => false,
      querySelector: () => null, querySelectorAll: () => [], closest: () => null, focus() {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0 }),
      set className(v) { cls.clear(); String(v).split(/\s+/).filter(Boolean).forEach((x) => cls.add(x)); }, get className() { return [...cls].join(' '); },
    };
    return n;
  };
  const doc = { createElement: node, createElementNS: (ns, tag) => node(tag), createTextNode: (s) => ({ nodeType: 3, textContent: String(s) }), createDocumentFragment: () => node('#fragment'), documentElement: node('html'), body: node('body'), addEventListener() {}, removeEventListener() {}, querySelector: () => null, querySelectorAll: () => [], hidden: false, activeElement: null };
  return doc;
}

test('HUD feed parts destroy cleanly and leave no flags on the page', async () => {
  const had = { document: globalThis.document, Node: globalThis.Node, window: globalThis.window };
  const doc = fakeDom(); globalThis.document = doc; globalThis.Node ??= class Node {}; globalThis.window ??= globalThis;
  try {
    const feed = await import('../../src/ui/hud/feed.js');
    const ctx = { app: { settings: { get: () => true }, bus: { on: () => () => {} }, ui: {} }, world: { countries: [] }, game: { dateOf: () => '', hud: { openPanel() {} }, view: () => ({}) } };
    for (const name of ['Ticker', 'AdvisorStrip', 'Receipt', 'TargetBanner']) {
      if (typeof feed[name] !== 'function') continue;
      const part = feed[name](name === 'TargetBanner' ? { onCancel() {} } : ctx);
      assert.doesNotThrow(() => part.destroy?.(), `${name}.destroy()`);
      assert.doesNotThrow(() => part.destroy?.(), `${name}.destroy() twice`);
    }
    doc.documentElement.classList.add('hud-counsel-on');
    const adv = feed.AdvisorStrip(ctx); adv.destroy();
    assert.equal(doc.documentElement.classList.contains('hud-counsel-on'), false, 'the advisor flag is cleared on teardown');
  } finally { for (const [k, v] of Object.entries(had)) { if (v === undefined) delete globalThis[k]; else globalThis[k] = v; } }
});
