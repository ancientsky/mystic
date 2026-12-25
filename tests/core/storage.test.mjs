import test from 'node:test';
import assert from 'node:assert/strict';
import { createStorage, sanitizeMeta, MANUAL_SLOTS, MAX_IMPORT_BYTES } from '../../src/core/storage.js';
import { pack, unpack, checksum } from '../../src/core/pack.js';
import { shim } from './helpers.mjs';

const meta = { scenarioId: 'covx', day: 42, deathsAverted: 12345, commander: 'Lin' };
const code = (c) => (e) => { assert.equal(e.code, c); return true; };
const fileOf = (obj) => new Blob([typeof obj === 'string' ? obj : JSON.stringify(obj)]);

test('pack/unpack round-trips text, unicode, noise and empty strings', () => {
  let noise = ''; let s = 1;
  for (let i = 0; i < 20000; i++) { s = (s * 48271) % 2147483647; noise += String.fromCharCode(32 + (s % 90)); }
  const rep = JSON.stringify(Array.from({ length: 4000 }, (_, i) => ({ s: i % 13, name: '臺灣', r: (i * 7) % 5 })));
  for (const str of ['', 'a', 'abcd', 'aaaaaaaaaaaaaaaaaaaa', '疫情🦠指揮', noise, rep]) assert.equal(unpack(pack(str)), str);
  assert.ok(pack(rep).length < rep.length / 8, 'repetitive JSON compresses well');
});

test('unpack rejects garbage, truncation and oversized declarations', () => {
  const p = pack('hello hello hello hello');
  for (const bad of ['', 'zz', p.slice(0, -1), `${p}x`, 'zzzzzzzz:5:abc', p.replace(/^[^:]+/, '5')]) assert.throws(() => unpack(bad));
});

test('write, list, read, delete', () => {
  const st = createStorage({ backend: shim(), now: () => 1000 });
  assert.deepEqual(st.listSaves(), []);
  st.writeSave('slot1', { meta, payload: { a: [1, 2, { b: 'x' }] } });
  st.writeSave('autosave', { meta: { ...meta, day: 50 }, payload: '{"state":1}' }, { savedAt: 2000 });
  const list = st.listSaves();
  assert.deepEqual(list.map((s) => s.slotId), ['autosave', 'slot1']);
  assert.equal(list[0].auto, true);
  assert.equal(st.latest().meta.day, 50);
  assert.deepEqual(st.readSave('slot1').payload, { a: [1, 2, { b: 'x' }] });
  assert.equal(st.readSave('autosave').payload, '{"state":1}');
  st.deleteSave('slot1');
  assert.throws(() => st.readSave('slot1'), code('not_found'));
  assert.throws(() => st.writeSave('../evil', { meta, payload: {} }), code('bad_slot'));
  assert.ok(MANUAL_SLOTS.length >= 6);
});

test('corruption is detected and reported, never thrown from listSaves', () => {
  const backend = shim();
  const st = createStorage({ backend });
  st.writeSave('slot1', { meta, payload: { cash: 10 } });
  const raw = backend.getItem('mystic.save.slot1');
  backend.setItem('mystic.save.slot1', raw.replace('"day":42', '"day":43'));
  assert.throws(() => st.readSave('slot1'), code('checksum'));
  backend.setItem('mystic.save.slot2', 'not a save');
  assert.equal(st.listSaves().find((s) => s.slotId === 'slot2').corrupt, true);
  assert.throws(() => st.readSave('slot2'), code('corrupt'));
});

test('quota failure surfaces as a code and keeps the previous save', () => {
  const st = createStorage({ backend: shim(700) });
  st.writeSave('slot1', { meta, payload: { ok: 1 } });
  let big = ''; let s = 7;
  for (let i = 0; i < 6000; i++) { s = (s * 48271) % 2147483647; big += String.fromCharCode(33 + (s % 90)); }
  assert.throws(() => st.writeSave('slot1', { meta, payload: { big } }), code('quota'));
  assert.deepEqual(st.readSave('slot1').payload, { ok: 1 });
});

test('export → import round-trip lands in a free slot', async () => {
  const st = createStorage({ backend: shim() });
  st.writeSave('slot1', { meta, payload: { deep: { v: 3 } } });
  const blob = st.exportSave('slot1');
  assert.equal(st.exportName('slot1'), 'covx-day42.mystic.json');
  assert.equal(await st.importSave(blob), 'slot2');
  assert.deepEqual(st.readSave('slot2').payload, { deep: { v: 3 } });
  assert.equal(st.readSave('slot2').meta.commander, 'Lin');
});

test('malformed, tampered, future and hostile imports are rejected', async () => {
  const st = createStorage({ backend: shim() });
  st.writeSave('slot1', { meta, payload: { v: 3 } });
  const doc = JSON.parse(await st.exportSave('slot1').text());
  await assert.rejects(st.importSave(fileOf('{oops')), code('invalid'));
  await assert.rejects(st.importSave(fileOf('')), code('invalid'));
  await assert.rejects(st.importSave(fileOf({ hello: 1 })), code('invalid'));
  await assert.rejects(st.importSave(null), code('invalid'));
  await assert.rejects(st.importSave(fileOf({ ...doc, meta: { ...doc.meta, day: 999 } })), code('checksum'));
  await assert.rejects(st.importSave(fileOf({ ...doc, body: pack('{"v":4}') })), code('checksum'));
  await assert.rejects(st.importSave(fileOf({ ...doc, body: 'zzz' })), code('corrupt'));
  await assert.rejects(st.importSave(fileOf({ ...doc, v: 99 })), code('version'));
  await assert.rejects(st.importSave({ size: MAX_IMPORT_BYTES + 1, text: async () => '' }), code('too_large'));
  // A correct checksum does not help a file that carries a prototype-pollution payload.
  for (const kind of ['json', 'text']) {
    const text = '{"__proto__":{"polluted":true}}';
    const evil = { ...doc, kind, checksum: checksum(`${JSON.stringify(doc.meta)}\n${text}`), body: pack(text) };
    await assert.rejects(st.importSave(fileOf(evil)), code('invalid'));
  }
  await assert.rejects(st.importSave(fileOf(JSON.stringify(doc).replace('{', '{"__proto__":{"x":1},'))), code('invalid'));
  assert.equal({}.polluted, undefined);
  assert.equal(st.listSaves().length, 1);
});

test('import reports when every manual slot is taken', async () => {
  const st = createStorage({ backend: shim() });
  for (const s of MANUAL_SLOTS) st.writeSave(s, { meta, payload: { s } });
  await assert.rejects(st.importSave(st.exportSave('slot1')), code('slots_full'));
  assert.equal(await st.importSave(st.exportSave('slot1'), { slotId: 'slot3' }), 'slot3');
  assert.equal(st.readSave('slot3').payload.s, 'slot1');
});

test('metadata is typed, bounded and stripped of unknown or unsafe values', () => {
  const m = sanitizeMeta({ commander: 'x'.repeat(99), day: Infinity, evil: '<img>', thumbnail: 'https://e.vil/x.png', label: 'a\u202eb\nc', daily: true });
  assert.deepEqual(m, { commander: 'x'.repeat(24), label: 'abc', daily: true });
  assert.equal(sanitizeMeta({ thumbnail: 'data:image/png;base64,AAAA' }).thumbnail, 'data:image/png;base64,AAAA');
  assert.equal(sanitizeMeta({ thumbnail: 'data:image/svg+xml;base64,AAAA' }).thumbnail, undefined);
});
