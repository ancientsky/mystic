import test from 'node:test';
import assert from 'node:assert/strict';
import { epilogue, EPILOGUE_IDS, slug } from '../../src/cine/scripts/epilogues.js';
import { HOME } from '../../src/cine/scripts/endings.js';
import { bars, createBarClock } from '../../src/cine/score.js';
import { createPlayer, compile } from '../../src/cine/timeline.js';
import { setLang, hasKey } from '../../src/i18n/index.js';

test('every campaign epilogue compiles in three languages with its own two lines', async () => {
  assert.ok(EPILOGUE_IDS.size >= 45); const firsts = new Set();
  for (const lang of ['zh-TW', 'en', 'ja']) {
    await setLang(lang); firsts.clear();
    for (const id of EPILOGUE_IDS) { const home = id in HOME;
      if (!home) for (const k of ['1', 'z']) assert.ok(hasKey(`cine.epi.${slug(id)}.${k}`), `${lang} ${id} ${k}`);
      const s = epilogue({ endingId: id, days: 90, year: 2003, lat: 25, lon: 121, title: 'T', tone: 'grim' }, { catalogs: {}, renderer: null }, id); assert.ok(s?.beats?.length >= 2, id); const c = compile(s); assert.ok(c.duration > 10 && c.duration < 75, `${id} ${c.duration}`);
      const text = JSON.stringify(s.beats.map((b) => (b.cues ?? []).filter(Boolean))); assert.ok(!/cine\.epi\./.test(text), `raw key in ${id}`); firsts.add(slug(id));
    }
    assert.equal(firsts.size, EPILOGUE_IDS.size);
  }
});
test('the bar clock cuts on a bar line, and at once when nothing plays', () => {
  let now = 0; let st = null; const c = createBarClock(() => st, () => now); c.follow(); assert.equal(c.onBar(), true);
  assert.ok(Math.abs(bars('main', 16) - 58.2) < 1.5);
});
test('a gate that never opens delays a cut only briefly', () => {
  const p = createPlayer(compile({ id: 'x', beats: [{ min: 1, cues: [] }, { min: 1, cues: [] }] }), { fire() {}, say: () => null, gate: () => false }); let n = 0; while (p.state !== 'ended' && n < 400) { p.tick(0.05); n++; } assert.ok(n < 130, `${n}`);
});
