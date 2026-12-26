// settings.eggs === false: the runner shows nothing, sounds nothing and touches nothing (src/ui/campaign/eggs.js).
import test from 'node:test';
import assert from 'node:assert/strict';

function dom() {
  const made = []; const heard = {};
  const node = (tag) => {
    const kids = []; const cls = new Set();
    const n = { tagName: tag, dataset: {}, style: { setProperty() {}, removeProperty() {} }, hidden: false, children: kids, isConnected: true,
      classList: { add: (...c) => c.forEach((x) => cls.add(x)), remove: (...c) => c.forEach((x) => cls.delete(x)), toggle: (c, on) => (on ? cls.add(c) : cls.delete(c)), contains: (c) => cls.has(c) },
      setAttribute() {}, append: (...x) => kids.push(...x), appendChild: (x) => { kids.push(x); return x; }, remove() { n.gone = true; n.isConnected = false; }, querySelector: () => null, querySelectorAll: () => [], getAttribute: () => null };
    Object.defineProperty(n, 'className', { get: () => [...cls].join(' '), set: (v) => { cls.clear(); String(v).split(' ').forEach((x) => x && cls.add(x)); } });
    made.push(n); return n;
  };
  const root = node('div'); made.length = 0;
  return { made, heard, fire: (t, ev) => { for (const f of heard[t] || []) f(ev); }, doc: { documentElement: node('html'), body: root, getElementById: () => root, createElement: node, createElementNS: (ns, t) => node(t), addEventListener: (t, f) => { (heard[t] ||= new Set()).add(f); }, removeEventListener: (t, f) => heard[t]?.delete(f) } };
}
const EGG = { id: 'tw.egg.test_word', where: ['campaign'], kind: 'input', clock: 'real', limit: 'run', trigger: { typed: ['hi'] }, payload: { toast: 'a' }, text: { a: { zh: '嗨', en: 'hi', ja: 'やあ' } } };
const DAY = { id: 'tw.egg.test_day', where: ['campaign'], kind: 'game', clock: 'game', limit: 'run', trigger: { when: { flag: 'x' } }, payload: { toast: 'a', effects: [{ op: 'x' }] }, text: EGG.text };

test('eggs off: no toast, no effect on the engine, no phones, an empty desk; and the switch works in the middle of a run', async () => {
  const had = globalThis.document; const d = dom(); globalThis.document = d.doc;
  try {
    const { createEggRunner } = await import('../../src/ui/campaign/eggs.js');
    let eggs = false; const subs = new Set(); const seen = []; const cbs = [];
    const app = { settings: { get: (k) => (k === 'eggs' ? eggs : k === 'lang' ? 'en' : undefined), isReducedMotion: () => true, onChange: (f) => { subs.add(f); return () => subs.delete(f); } },
      ui: { toasts: { show: (o) => seen.push(o) } }, audio: { sfx: (n) => cbs.push(n), playMelody: () => { cbs.push('melody'); return 1; } }, renderer: { setHandsets: (l) => { if (l.length) cbs.push('phones'); } } };
    const ctx = { hud: { toast: (o) => seen.push(o) }, queue: { busy: () => false }, sim: { view: () => ({ pendingDecisions: [] }), applyEffects: () => seen.push('effects'), world: { countries: [] } } };
    const state = { eggs: [] };
    const run = createEggRunner(app, ctx, { state, evalCond: () => true, eggs: [EGG, DAY], cues: { 'tw.cb_x': { sfx: 'alert.cbs', opts: { phones: 3 } } } });
    const type = () => { for (const key of 'hi') d.fire('keydown', { key }); };
    const shelf = d.made.find((n) => n.className === 'egg-shelf'); assert.equal(shelf.hidden, true, 'nothing on the desk');
    type(); run.onDay({}); run.onEvents([{ type: 'decision', event: 'tw.cb_x' }]);
    assert.deepEqual(seen, []); assert.deepEqual(cbs, []); assert.deepEqual(state.eggs, []); assert.ok(!d.made.some((n) => /cell|cbs|egg-card/.test(n.className)));
    eggs = true; for (const f of subs) f('eggs', true);
    assert.equal(shelf.hidden, false); type(); assert.equal(seen.length, 1, 'switched on: the same word answers'); assert.deepEqual(state.eggs, [EGG.id]);
    eggs = false; for (const f of subs) f('eggs', false); assert.equal(shelf.hidden, true);
    run.destroy(); assert.equal(subs.size, 0); assert.ok(shelf.gone);
  } finally { if (had === undefined) delete globalThis.document; else globalThis.document = had; }
});
