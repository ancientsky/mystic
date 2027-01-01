// While a demo runs, the career and the save slots are held (docs/DEMO.md): nothing is written, and all comes back.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createProfile } from '../../src/core/profile.js';
import { createStorage, AUTOSAVE_SLOT } from '../../src/core/storage.js';
import { PROGRAMS, PACES, configOf, programAfter, programById } from '../../src/demo/programs.js';
import { DEMO_STRINGS } from '../../src/demo/strings.js';

function memory() { const m = new Map(); let writes = 0; return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => { writes++; m.set(k, String(v)); }, removeItem: (k) => { writes++; m.delete(k); }, key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; }, dump: () => JSON.stringify([...m]), writes: () => writes }; }

test('the profile: held writes never reach storage and are undone at the end', () => {
  const backend = memory(); const p = createProfile({ backend }); p.update({ commander: 'A', meta: { xp: 5 } }); const disk = backend.dump();
  const seen = []; p.onChange((d) => seen.push(d.meta?.xp)); const release = p.hold();
  p.update({ meta: { xp: 99 } }); assert.equal(p.get('meta').xp, 99); assert.equal(backend.dump(), disk);
  p.reset(); assert.equal(backend.dump(), disk);
  release(); release(); assert.equal(p.get('meta').xp, 5); assert.equal(p.get('commander'), 'A'); assert.equal(seen.at(-1), 5);
  p.update({ meta: { xp: 6 } }); assert.notEqual(backend.dump(), disk, 'writes reach storage again');
});

test('the save slots: a held save is readable and then gone, and the player\'s own save is untouched', () => {
  const backend = memory(); const s = createStorage({ backend });
  const rec = (day) => ({ meta: { day }, payload: { state: { day } } });
  s.writeSave(AUTOSAVE_SLOT, rec(1)); const disk = backend.dump(); assert.ok(s.hasSave(AUTOSAVE_SLOT));
  const release = s.hold(); s.writeSave(AUTOSAVE_SLOT, rec(77)); assert.equal(backend.dump(), disk); assert.equal(s.readSave(AUTOSAVE_SLOT).payload.state.day, 77);
  s.deleteSave(AUTOSAVE_SLOT); assert.ok(!s.hasSave(AUTOSAVE_SLOT)); assert.equal(backend.dump(), disk);
  release(); assert.equal(s.readSave(AUTOSAVE_SLOT).payload.state.day, 1); assert.equal(backend.dump(), disk);
});

test('the programs: named in three languages, copied for each run, and they follow one another in a ring', () => {
  for (const p of PROGRAMS) { for (const l of ['zh-TW', 'en', 'ja']) for (const k of [p.labelKey, p.noteKey]) assert.ok(DEMO_STRINGS[l][k], `${l}: ${k}`); const a = configOf(p, 's'); assert.equal(a.seed, 's'); if (a.campaign) { a.campaign.options.x = 1; assert.equal(p.config.campaign.options.x, undefined); } }
  let id = PROGRAMS[0].id; for (const p of PROGRAMS) { assert.equal(id, p.id); id = programAfter(id).id; } assert.equal(id, PROGRAMS[0].id); assert.equal(programById('nothing').id, PROGRAMS[0].id);
  const keys = Object.keys(DEMO_STRINGS.en).sort(); for (const l of ['zh-TW', 'ja']) assert.deepEqual(Object.keys(DEMO_STRINGS[l]).sort(), keys);
  assert.deepEqual(Object.keys(PACES.full).sort(), Object.keys(PACES.brisk).sort());
});

test('a demo that breaks, and one that is stopped while it is still setting up, close the session before the saves are let go', async () => {
  const src = (await import('node:fs')).readFileSync(new URL('../../src/demo/index.js', import.meta.url), 'utf8');
  const body = src.slice(src.indexOf('async function close()'), src.indexOf('const demo = {')); const at = (s) => { const i = body.indexOf(s); assert.ok(i >= 0, s); return i; };
  assert.ok(at('await starting') < at('await app.quitToTitle()') && at('await app.quitToTitle()') < at('end();'), 'mission settled, session closed, then released');
  const failed = src.slice(src.indexOf("console.error('[demo]'"), src.indexOf("T('demo.failed')")); assert.ok(failed.includes('await leave()') && !/\bend\(\)/.test(failed), 'the error path leaves the same way as Stop');
});
