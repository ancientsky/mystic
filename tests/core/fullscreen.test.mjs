import test from 'node:test';
import assert from 'node:assert/strict';
import { createFullscreen } from '../../src/core/fullscreen.js';

function browser({ api = true, enabled = true, refuse = false, display = 'browser', active = true, ua = '' } = {}) {
  const doc = new EventTarget(); let calls = 0;
  const set = (el) => { doc.fullscreenElement = el; doc.dispatchEvent(new Event('fullscreenchange')); };
  doc.fullscreenElement = null; doc.fullscreenEnabled = enabled; doc.documentElement = {};
  if (api) doc.documentElement.requestFullscreen = async () => { calls++; if (refuse) throw new TypeError('refused'); set(doc.documentElement); };
  doc.exitFullscreen = async () => set(null);
  const win = { matchMedia: (q) => ({ matches: q.includes(`: ${display})`) }), navigator: { userAgent: ua, userActivation: { isActive: active } } };
  return { fs: createFullscreen({ doc, win }), set, calls: () => calls };
}

test('the first press enters full screen, once', async () => {
  const b = browser(); const seen = []; b.fs.onChange((on) => seen.push(on));
  assert.equal(await b.fs.auto(true), true); assert.equal(await b.fs.auto(true), null);
  assert.equal(b.calls(), 1); assert.deepEqual(seen, [true]);
});

test('leaving full screen is respected until the player asks for it again', async () => {
  const b = browser(); await b.fs.auto(true); b.set(null); // Esc or the back gesture
  assert.equal(await b.fs.auto(true), null); assert.equal(b.calls(), 1);
  await b.fs.toggle(); assert.equal(b.fs.active(), true);
  await b.fs.toggle(); assert.equal(b.fs.active(), false); assert.equal(await b.fs.auto(true), null);
});

test('nothing is requested when switched off, without a press, unsupported, blocked or already filling the screen', async () => {
  for (const [opt, wanted] of [[{}, false], [{ active: false }, true], [{ api: false }, true], [{ enabled: false }, true], [{ display: 'fullscreen' }, true]]) {
    const b = browser(opt); assert.equal(await b.fs.auto(wanted), null); assert.equal(b.calls(), 0);
  }
  assert.equal(browser({ api: false }).fs.offered(), false); assert.equal(browser({ display: 'fullscreen' }).fs.offered(), false);
});

test('a refusal is reported, so that the title can offer a button', async () => {
  assert.equal(await browser({ refuse: true }).fs.auto(true), false);
});

test('the home-screen hint is only for an iPhone browser without the feature', () => {
  const ua = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)';
  assert.equal(browser({ api: false, ua }).fs.needsHomeScreen(), true);
  assert.equal(browser({ ua }).fs.needsHomeScreen(), false);
  assert.equal(browser({ api: false, ua, display: 'standalone' }).fs.needsHomeScreen(), false);
  assert.equal(browser({ api: false }).fs.needsHomeScreen(), false);
});
