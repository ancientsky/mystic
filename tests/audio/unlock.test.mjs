// The page can finish loading in a background tab: sound must still work once the player opens it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createAudio } from '../../src/audio/index.js';

const param = () => new Proxy({ value: 0 }, { get: (o, k) => (k in o ? o[k] : () => {}), set: (o, k, v) => { o[k] = v; return true; } });
/** Any audio node: every property is a parameter, every method is accepted. */
const node = () => { const own = { connect: (d) => d, disconnect() {}, start() {}, stop() {}, addEventListener() {} }; return new Proxy(own, { get: (o, k) => (o[k] ??= param()), set: (o, k, v) => { o[k] = v; return true; } }); };
class FakeContext {
  constructor() {
    this.state = 'suspended'; this.sampleRate = 8000; this.currentTime = 0; this.destination = node(); this.listener = node();
    return new Proxy(this, { get: (o, k) => (k in o ? o[k] : typeof k === 'string' && k.startsWith('create') ? node : undefined) });
  }
  createBuffer(channels, length, sampleRate) { const d = Array.from({ length: channels }, () => new Float32Array(length)); return { length, sampleRate, numberOfChannels: channels, duration: length / sampleRate, getChannelData: (i) => d[i], copyToChannel() {} }; }
  async resume() { this.state = 'running'; }
  async suspend() { this.state = 'suspended'; }
  async close() { this.state = 'closed'; }
}

test('loaded in a background tab, then opened: unlock starts the sound and the voice', async (t) => {
  const doc = Object.assign(new EventTarget(), { hidden: true });
  const old = { document: globalThis.document, AudioContext: globalThis.AudioContext };
  Object.assign(globalThis, { document: doc, AudioContext: FakeContext });
  const audio = createAudio({ seed: 1 });
  t.after(() => { audio.dispose(); Object.assign(globalThis, old); });
  doc.hidden = false; doc.dispatchEvent(new Event('visibilitychange')); // before unlock(): nobody listens yet
  assert.equal(await audio.unlock(), true);
  assert.equal(audio._debug.stats().speech.paused, false);
  doc.hidden = true; doc.dispatchEvent(new Event('visibilitychange'));
  assert.equal(audio._debug.stats().speech.paused, true, 'hidden again: quiet');
  doc.hidden = false; doc.dispatchEvent(new Event('pointerdown'));
  assert.equal(audio._debug.stats().speech.paused, false, 'a press proves that the page is visible, even if the event was missed');
});
