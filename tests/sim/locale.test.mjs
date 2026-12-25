// Every i18n key the engine can emit (catalogs, outbox events, view, summary) exists in all three sim locale
// files, and every placeholder used by a string is supplied by the params the engine sends with it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as sim from '../../src/sim/index.js';
import { makeSyntheticWorld } from './fixture.mjs';
import { sensibleBot, passiveBot, ironBot, donorBot } from './bot.mjs';

const LANGS = ['en', 'zh-TW', 'ja'];
const dicts = {};
for (const l of LANGS) dicts[l] = (await import(`../../src/i18n/locales/${l}/sim.js`)).default;
const isKey = (x) => typeof x === 'string' && /^sim\.[A-Za-z0-9_.-]+$/.test(x) && !x.endsWith('.');
const placeholders = (s) => (s.match(/\{(\w+)\}/g) || []).map((x) => x.slice(1, -1));

function collect(x, out) {
  if (typeof x === 'string') { if (isKey(x)) out.add(x); else if (x[0] === '@' && isKey(x.slice(1))) out.add(x.slice(1)); return; }
  if (x && typeof x === 'object') for (const v of Object.values(x)) collect(v, out);
}

test('static catalogs and source literals: every sim.* key is translated', () => {
  const keys = new Set();
  for (const v of Object.values(sim)) if (v && typeof v === 'object') collect(v, keys);
  for (const f of fs.readdirSync(new URL('../../src/sim/', import.meta.url))) {
    const src = fs.readFileSync(new URL('../../src/sim/' + f, import.meta.url), 'utf8');
    for (const m of src.matchAll(/['"`](sim\.[a-z0-9_.]+)['"`]/gi)) if (isKey(m[1])) keys.add(m[1]);
    for (const m of src.matchAll(/R\('([a-z_]+)'\)/g)) keys.add('sim.reason.' + m[1]);
  }
  for (const id of sim.MEDAL_IDS) { keys.add(`sim.medal.${id}.name`); keys.add(`sim.medal.${id}.desc`); }
  for (const id of sim.OBJECTIVE_IDS) { keys.add(`sim.obj.${id}.title`); keys.add(`sim.obj.${id}.desc`); }
  for (const e of Object.values(sim.ENDINGS)) { keys.add('sim.tone.' + e.tone); keys.add('sim.outcome.' + e.outcome); }
  for (const a of sim.ACTION_CATALOG) keys.add('sim.cat.' + a.cat);
  for (const t of sim.TECH_TREE) keys.add('sim.branch.' + t.branch);
  assert.ok(keys.size > 500);
  for (const l of LANGS) { const missing = [...keys].filter((k) => !(k in dicts[l])); assert.deepEqual(missing, [], l + ' missing keys'); }
});

test('dynamic keys emitted during play are translated and their placeholders are satisfied', () => {
  const world = makeSyntheticWorld();
  const seen = new Map();               // key → Set of param-name signatures
  const note = (key, params) => { if (!isKey(key)) return; if (!seen.has(key)) seen.set(key, []); seen.get(key).push(params || {}); };
  const bots = [sensibleBot, passiveBot, ironBot, donorBot];
  let g = 0;
  for (const scenarioId of Object.keys(sim.SCENARIOS)) {
    const st = sim.createGame(world, { seed: 'loc' + g, scenarioId, difficulty: g % 2 ? 'commander' : 'officer', doctrine: Object.keys(sim.DOCTRINES)[g % 5] });
    const bot = bots[g++ % bots.length]();
    for (let d = 0; d < 700 && !st.ended; d++) {
      if (st.pendingDecisions.length) { const dec = sim.getView(st, world).pendingDecisions[0]; note(dec.titleKey, dec.params); note(dec.bodyKey, dec.params); for (const c of dec.choices) { note(c.labelKey, {}); if (c.hintKey) note(c.hintKey, {}); if (c.reason) note(c.reason, {}); } }
      bot(st, world); sim.step(st, world);
      for (const ev of sim.drainOutbox(st)) { note(ev.key, ev.params); if (ev.bodyKey) note(ev.bodyKey, ev.params); if (ev.titleKey) note(ev.titleKey, {}); for (const v of Object.values(ev.params || {})) if (typeof v === 'string' && v[0] === '@') note(v.slice(1), {}); }
      if (d % 40 === 0) {
        const v = sim.getView(st, world);
        for (const o of v.objectives) { note(o.titleKey, o.params); note(o.descKey, o.params); }
        for (const sg of v.signals) if (sg.labelKey) note(sg.labelKey, { country: 1 });
        for (const a of sim.listActions(st, world, { kind: 'country', id: world.countries[st.main.origin].id })) { note(a.nameKey, {}); note(a.descKey, {}); if (a.reason) note(a.reason, {}); for (const o of a.options || []) { if (o.labelKey) note(o.labelKey, o.params || {}); if (o.reason) note(o.reason, {}); } }
        const k = new Set(); collect(v, k); for (const x of k) if (!seen.has(x)) seen.set(x, []);
      }
    }
    const s = sim.summarize(st, world);
    note(s.titleKey, {}); note(s.epilogueKey, {}); if (s.coda) note(s.coda.key, {});
    for (const r of s.roadsNotTaken) { note(r.titleKey, {}); note(r.hintKey, {}); }
    for (const kd of s.keyDecisions) { note(kd.titleKey, { country: 1 }); if (kd.labelKey) note(kd.labelKey, {}); }
  }
  assert.ok(seen.size > 150, 'observed ' + seen.size + ' distinct keys');
  for (const [key, uses] of seen) {
    for (const l of LANGS) assert.ok(key in dicts[l], `${l}: missing ${key}`);
    const need = placeholders(dicts.en[key]);
    for (const params of uses) for (const p of need) assert.ok(p in params, `${key}: placeholder {${p}} not supplied (params: ${Object.keys(params).join(',')})`);
  }
});
