// End to end: 「幽靈疫情」 played headlessly through the real simulation engine, every truth × four strategies.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../../src/sim/index.js';
import { loadWorld, loadTaiwanWorld, playCyber, STRATEGIES } from './play.mjs';
import {
  buildCyberConfig, createCyberRunner, directorActions, replayOptions, CYBER_TEXT, CHAPTER_PLAN, OPTIONAL_CHAPTER_IDS, ARCHIVE, LAST_DAY, EPILOGUE_DAY,
  MAX_DECISIONS_PER_DAY, directorEffects, VARIANT_IDS, VARIANT_BY_ID, TRUTH_VARIANTS, EVENTS, LEVERS, BEATS, ENDINGS, INCIDENTS, logic as L,
} from '../../src/data/cyber/index.js';

const world = await loadWorld();
const taiwan = await loadTaiwanWorld();
const STRATS = Object.keys(STRATEGIES);
const ZERO = VARIANT_IDS.filter((v) => !L.isReal(VARIANT_BY_ID[v]) && !VARIANT_BY_ID[v].sim.late);   // nothing real, ever
const cache = new Map();
const play = (v, s, o = {}) => {
  const k = JSON.stringify([v, s, o]);
  if (!cache.has(k)) cache.set(k, playCyber(o.mode === 'national' ? taiwan : world, v, s, o));
  return cache.get(k);
};
const cum = (r) => r.game.main.tot.cum;
const SEEDS = ['e2e', 's2', 's3'];

test('buildCyberConfig: accepted by the engine for every truth in both modes; the same public face', () => {
  const faces = new Set();
  for (const mode of ['global', 'national']) for (const v of VARIANT_IDS) {
    const { variant, config, content } = buildCyberConfig('cfg', { variant: v, mode });
    assert.equal(variant, v);
    const game = sim.createGame(mode === 'national' ? taiwan : world, config);
    sim.step(game, mode === 'national' ? taiwan : world);
    const view = sim.getView(game, mode === 'national' ? taiwan : world);
    assert.ok(view.info && view.info.feeds.length === 12, `${mode}/${v}: information layer on`);
    assert.equal(view.info.feeds.find((f) => f.id === 'web').status, 'compromised', 'the hijacked page is known from the first day');
    faces.add(JSON.stringify([view.scenario?.id ?? view.scenarioId ?? null, view.info.feeds.map((f) => [f.id, f.status])]) + mode);
    assert.ok(!JSON.stringify(view).includes(`cyb-${v}`), 'the view does not carry the hidden scenario id');
    // save / load with the content blocks
    const back = sim.deserialize(sim.serialize(game), content);
    assert.equal(back.day, game.day);
    sim.step(back, mode === 'national' ? taiwan : world);
  }
  assert.equal(faces.size, 2, 'day 0 looks the same in all eight truths (one face per mode)');
  assert.equal(buildCyberConfig('same').variant, buildCyberConfig('same').variant);
  assert.equal(buildCyberConfig('same').variant, createCyberRunner({ seed: 'same' }).state.campaign.variant, 'config and runner agree on the seed');
  assert.ok(!buildCyberConfig('x', { exclude: ['a', 'b', 'c'] }).variant.match(/[abc]/));
});

test('director actions and story events are valid engine definitions with text for every key', () => {
  const acts = [...LEVERS.map(L.toSimActionDef), ...directorActions()];
  for (const a of directorActions()) { assert.equal(a.hidden, true, a.id); assert.deepEqual(directorEffects(a.id), a.effects); }
  const cfg0 = buildCyberConfig('k', { variant: 'a' }).config; const g0 = sim.createGame(world, cfg0);
  assert.equal(cfg0.coreEvents, false);
  assert.ok(!cfg0.extraEvents.some((e) => e.id === 'cyber.dir.first-slot'), 'the first-slot filler is gone');
  const listed = sim.listActions(g0, world).map((a) => a.id ?? a.type);
  assert.ok(listed.some((id) => String(id).startsWith('cyber.lv.')) && !listed.some((id) => /^cyber\.(dir|ch|say|inc|adj)\./.test(String(id))), 'director actions are not listed');
  assert.equal(new Set(acts.map((a) => a.id)).size, acts.length);
  for (const a of acts) {
    assert.deepEqual(sim.validateActionDef(a).errors ?? [], [], a.id);
    for (const loc of Object.keys(CYBER_TEXT)) { assert.ok(CYBER_TEXT[loc][a.nameKey], `${loc} ${a.nameKey}`); assert.ok(CYBER_TEXT[loc][a.descKey], `${loc} ${a.descKey}`); }
  }
  const cfg = buildCyberConfig('k', { variant: 'a' }).config;
  for (const e of cfg.extraEvents) {
    assert.deepEqual(sim.validateEventDef(e).errors ?? [], [], e.id);
    for (const key of [e.titleKey, e.bodyKey, ...e.choices.flatMap((c) => [c.labelKey, c.hintKey])]) if (key) for (const loc of Object.keys(CYBER_TEXT)) assert.ok(CYBER_TEXT[loc][key], `${loc} ${key}`);
  }
  for (const m of cfg.meters) for (const loc of Object.keys(CYBER_TEXT)) assert.ok(CYBER_TEXT[loc][m.nameKey], m.nameKey);
});

test('CYBER_TEXT: three complete locales, every beat line, ending, incident and skip note', () => {
  const [zh, en, ja] = ['zh-TW', 'en', 'ja'].map((l) => CYBER_TEXT[l]);
  assert.deepEqual(Object.keys(zh).sort(), Object.keys(en).sort());
  assert.deepEqual(Object.keys(zh).sort(), Object.keys(ja).sort());
  assert.ok(Object.keys(zh).length > 1100);
  for (const [k, s] of Object.entries(zh)) { assert.ok(typeof s === 'string' && s.length > 0, k); assert.ok(en[k].length > 0 && ja[k].length > 0, k); }
  for (const b of BEATS) assert.ok(zh[`cyber.beat.${b.id.slice(5)}.n0`], b.id);
  for (const e of ENDINGS) assert.ok(en[`cyber.end.${e.id.slice(2)}.text`], e.id);
  for (const i of INCIDENTS) assert.ok(ja[`cyber.inc.${i.id.slice(4)}.sitrep`], i.id);
  for (const id of OPTIONAL_CHAPTER_IDS) assert.ok(zh[`cyber.skip.${id}`]);
  for (const ev of EVENTS) assert.ok(zh[`cyber.ev.${ev.id}.title`]);
});

test('every truth × every strategy plays to an ending through the real engine; nothing the runner asks is refused', () => {
  for (const v of VARIANT_IDS) {
    const endings = new Set();
    for (const s of STRATS) {
      const r = play(v, s); const e = r.epilogue;
      assert.equal(r.runner.phase, 'done', `${v}/${s}`);
      assert.deepEqual(r.log.rejected, [], `${v}/${s}: engine refused ${r.log.rejected[0]}`);
      assert.ok(e.ending && VARIANT_BY_ID[v].endings.includes(e.ending.id) || e.ending.variants === 'all' || e.ending.variants.includes(v), `${v}/${s}: ${e.ending.id} in scope`);
      assert.equal(e.truth.id, v);
      assert.ok(r.log.chapters.includes(CHAPTER_PLAN[0].id) && r.log.chapters.length + r.log.delegated.length === CHAPTER_PLAN.length, `${v}/${s}: all seven chapters offered`);
      assert.ok(r.game.ended || (r.log.events.length >= 28 && r.log.events.length <= 40), `${v}/${s}: ${r.log.events.length} story decisions`);
      assert.ok(r.log.maxPending <= MAX_DECISIONS_PER_DAY, `${v}/${s}: at most two decisions on the desk (${r.log.maxPending})`);
      const perDay = {}; for (const t of r.game.timeline) if (t.kind === 'decision') perDay[t.day] = (perDay[t.day] ?? 0) + 1;
      assert.ok(Math.max(...Object.values(perDay)) <= MAX_DECISIONS_PER_DAY, `${v}/${s}: at most two decisions in a day`);
      assert.ok(r.log.checkpoints.length === 4 || r.game.ended, `${v}/${s}: four act checkpoints`);
      assert.ok(r.log.beats.includes('beat.cold-open') && r.log.beats.includes('beat.reveal'));
      assert.ok(r.game.ended || r.game.day === LAST_DAY, `${v}/${s}: ran to day ${r.game.day}`);
      assert.ok(e.fates.length >= 8 && e.sting && e.unlocks.variant.code === VARIANT_BY_ID[v].code);
      endings.add(e.ending.id);
    }
    assert.ok(endings.size >= 2, `${v}: endings ${[...endings]}`);
    const sound = play(v, 'sound').epilogue; const passive = play(v, 'passive').epilogue;
    assert.ok(['triumphant', 'bittersweet'].includes(sound.tone), `${v}: sound play ends well (${sound.ending.id}, ${sound.tone})`);
    assert.ok(sound.score > passive.score + 100, `${v}: sound ${sound.score} vs passive ${passive.score}`);
    assert.ok(sound.clues.length > passive.clues.length && sound.board.calibration > passive.board.calibration, `${v}: the board rewards looking`);
    assert.ok(sound.ctx.harm < passive.ctx.harm, `${v}: harm ${sound.ctx.harm} vs ${passive.ctx.harm}`);
    assert.ok(play(v, 'alarmed').epilogue.score < passive.score, `${v}: confident and wrong is worse than doing nothing`);
  }
});

test('national (Taiwan) mode: the same holds on the county world, with the Taiwan events', () => {
  for (const v of VARIANT_IDS) {
    const endings = new Set();
    for (const s of ['passive', 'sound', 'alarmed']) {
      const r = play(v, s, { mode: 'national' });
      assert.deepEqual(r.log.rejected, [], `${v}/${s}`);
      assert.ok(r.log.events.some((id) => id.startsWith('cev.tw-')), `${v}/${s}: Taiwan events fire`);
      endings.add(r.epilogue.ending.id);
    }
    assert.ok(endings.size >= 2, `${v}: ${[...endings]}`);
  }
});

test('pure-hoax truths: no infection ever exists, verification purges fabricated records, the dead are the rumour\'s', () => {
  for (const v of ZERO) for (const s of STRATS) {
    const r = play(v, s); const i = r.summary.info;
    assert.equal(cum(r), 0, `${v}/${s}: no true infection`);
    assert.equal(i.pathogenPresent, false);
    assert.equal(r.summary.deaths.actual, 0, `${v}/${s}: nobody dies of the disease`);
    assert.ok(i.harm.deaths > 0, `${v}/${s}: people die of the rumour`);
    assert.ok(i.fabricated > 0, `${v}/${s}: phantom records exist`);
  }
  for (const v of ZERO) {
    const sound = play(v, 'sound'); const passive = play(v, 'passive');
    assert.ok(sound.log.verified.length >= 3, `${v}: verifications complete (${sound.log.verified})`);
    assert.ok(sound.log.purged > 0 && sound.summary.info.purged > 0, `${v}: verification purges fabricated records`);
    assert.ok(sound.summary.info.harm.deaths < 0.5 * passive.summary.info.harm.deaths, `${v}: handled well, the rumour kills far fewer`);
    assert.ok(sound.summary.info.narrative.peak < passive.summary.info.narrative.peak, `${v}: belief peaks lower`);
    assert.ok(sound.summary.info.fabricated < passive.summary.info.fabricated, `${v}: fewer phantom records are ever written`);
  }
  // the debunker is right about the virus and still loses people: being right is not the same as being believed
  for (const v of ZERO) assert.ok(play(v, 'debunker').summary.info.harm.deaths > play(v, 'sound').summary.info.harm.deaths, v);
});

test('NEEDLE, INVERSION, CRY WOLF: the real cases exist, can be found, and finding them matters', () => {
  const total = (v, s, o = {}) => SEEDS.reduce((n, seed) => n + cum(play(v, s, { seed, ...o })), 0);
  for (const mode of ['global', 'national']) {
    for (const v of ['c', 'd']) {
      const r = play(v, 'sound', { mode });
      assert.ok(cum(r) > 0 && r.summary.info.pathogenPresent, `${mode}/${v}: a real pathogen`);
      assert.ok(Number.isFinite(r.epilogue.found) && r.epilogue.found <= 14, `${mode}/${v}: found on day ${r.epilogue.found}`);
      assert.ok(r.log.hooks.includes('trace'), `${mode}/${v}: finding them turns on the response`);
      assert.equal(play(v, 'debunker', { mode }).epilogue.ending.id, 'e.flawless-debunk');
      assert.ok(total(v, 'sound', { mode }) < total(v, 'sound', { mode, dropHooks: true }), `${mode}/${v}: fewer infections because they were found`);
    }
    // INVERSION: the reporting systems under-count, and say so only when checked
    const d = play('d', 'sound', { mode });
    assert.ok(d.log.verified.includes('nndss') && d.epilogue.ending.id === 'e.inversion-broken');
    // CRY WOLF: nothing real for eight weeks, then a real importation; a commander who kept their word is heeded
    const g = play('g', 'sound', { mode }); const before = playCyber(mode === 'national' ? taiwan : world, 'g', 'sound', { mode, stopAt: EPILOGUE_DAY - 1 });
    assert.equal(cum(before), 0, `${mode}/g: nothing real before day 56`);
    assert.ok(cum(g) > 0 && g.epilogue.heeded, `${mode}/g: the real one arrives and is heeded`);
    assert.equal(play('g', 'alarmed', { mode }).epilogue.heeded, false, 'whoever cried wolf is not heeded');
    assert.ok(total('g', 'sound', { mode }) < total('g', 'sound', { mode, dropHooks: true }), `${mode}/g: being heeded matters`);
    assert.equal(g.epilogue.ending.id, 'e.wolf-answered');
  }
});

test('determinism, resume, and a view that keeps the secret', () => {
  const a = playCyber(world, 'e', 'sound', { seed: 'det' }); const b = playCyber(world, 'e', 'sound', { seed: 'det' });
  assert.equal(JSON.stringify(a.runner.state), JSON.stringify(b.runner.state));
  assert.equal(JSON.stringify(a.epilogue), JSON.stringify(b.epilogue));
  assert.equal(JSON.stringify(a.summary), JSON.stringify(b.summary));
  // resume from JSON mid-run: the copy behaves exactly like the original
  const half = playCyber(world, 'b', 'sound', { seed: 'res', stopAt: 9 });
  const copy = createCyberRunner({ state: JSON.parse(JSON.stringify(half.runner.state)) });
  const obs = { day: 10, pending: 0 };
  assert.equal(JSON.stringify(copy.tick(obs)), JSON.stringify(half.runner.tick(obs)));
  assert.equal(JSON.stringify(copy.state), JSON.stringify(half.runner.state));
  // the HUD view never names the truth, a true system state or a tool's worth
  for (const v of VARIANT_IDS) {
    const r = playCyber(world, v, 'sound', { seed: 'view', stopAt: 12 }); const view = JSON.stringify(r.runner.view());
    for (const leak of ['"variant"', '"truth"', VARIANT_BY_ID[v].code, '"worthless"', '"settled"']) assert.ok(!view.includes(leak), `${v}: view leaks ${leak}`);
  }
  // same chapter vars shape in every truth (the controller passes them to the Case File player unseen)
  const vars = VARIANT_IDS.map((v) => Object.keys(createCyberRunner({ seed: 'x', variant: v }).begin().find((c) => c.type === 'chapter').vars).join());
  assert.equal(new Set(vars).size, 1);
});

test('runner contract: blocking chapters, delegation, incidents on the controller\'s hour clock, statements, board', () => {
  const r = createCyberRunner({ seed: 'c', variant: 'a' });
  const first = r.begin();
  assert.deepEqual(first.map((c) => c.type), ['beat', 'chapter']);
  assert.equal(r.blocked, CHAPTER_PLAN[0].id);
  assert.deepEqual(r.begin(), [], 'begin is idempotent');
  assert.deepEqual(r.delegateChapter(CHAPTER_PLAN[0].id), [], 'a mandatory chapter cannot be delegated');
  const after = r.onChapterResult(CHAPTER_PLAN[0].id, { endingId: 'e.ph1-held', effects: [] });
  assert.ok(after.some((c) => c.type === 'act' && c.id === 'act1') && r.blocked === null);
  const t0 = r.tick({ day: 0, hour: 2, pending: 0 });
  const inc = t0.find((c) => c.type === 'incident');
  assert.ok(inc && inc.deadlineHour === inc.startHour + inc.hours && inc.levers.length && inc.need >= 1, 'an incident opens with its deadline');
  assert.ok(t0.some((c) => c.type === 'triggerEvent'), 'one story decision is queued');
  assert.equal(t0.filter((c) => c.type === 'triggerEvent').length, 1);
  // the hour clock belongs to the controller: letting it run out closes the incident unresolved
  const late = r.onClock(inc.deadlineHour);
  assert.ok(late.some((c) => c.type === 'incidentClosed' && c.id === inc.id && c.outcome === 'unresolved'));
  assert.ok(late.some((c) => c.type === 'action' && c.action.type.endsWith('.late')));
  // pulling the listed levers in time resolves one
  const r2 = createCyberRunner({ seed: 'c', variant: 'a' }); r2.begin(); r2.onChapterResult(CHAPTER_PLAN[0].id, { endingId: 'e.ph1-held', effects: [] });
  const inc2 = r2.tick({ day: 0, hour: 2, pending: 0 }).find((c) => c.type === 'incident');
  let closed = null;
  for (const lv of inc2.levers) { const u = r2.useLever(lv, inc2.systems[0]); if (u.ok) closed = u.commands.find((c) => c.type === 'incidentClosed') ?? closed; if (closed) break; }
  assert.equal(closed?.outcome, 'resolved');
  // statements carry their confidence into the engine through a director action
  const s = r2.statement('deny', 0.9);
  assert.ok(s.ok && s.commands.some((c) => c.type === 'action' && c.action.type === 'cyber.say.deny.90') && s.commands.some((c) => c.type === 'statement' && c.conf === 0.9));
  assert.equal(r2.statement('shout', 1).ok, false);
  // board: mirrored to the engine, invalid input refused without throwing
  assert.equal(r2.setAllocation('pathogen', { none: 99 }).ok, false);
  const al = r2.setAllocation('pathogen', { none: 9, natural: 1 });
  assert.ok(al.ok && al.commands[0].action.type === 'board.setConfidence');
  assert.ok(r2.commit('pathogen', 'none').commands.some((c) => c.action.type === 'board.commit'));
  assert.ok(r2.revoke('pathogen').ok && !r2.revoke('pathogen').ok);
  // delegation of an optional chapter applies the deputy's outcome and unblocks
  let out = []; for (let d = 1; d <= 5 && !r2.blocked; d++) out = r2.tick({ day: d, pending: 0 });
  r2.onChapterResult(r2.blocked, { endingId: 'unknown', effects: [] });
  for (let d = r2.state.day; d <= 5 && r2.blocked !== OPTIONAL_CHAPTER_IDS[0]; d++) out = r2.tick({ day: d, pending: 0 });
  const offer = out.find((c) => c.type === 'chapter' && c.optional);
  assert.ok(offer && offer.skipNote.zh && offer.skipNote.en && offer.skipNote.ja);
  const del = r2.delegateChapter(offer.id);
  assert.ok(del.some((c) => c.type === 'action' && c.action.type.endsWith('.delegated')) && r2.blocked === null);
  assert.equal(r2.state.campaign.flags.ch4_delegated, 1);
  // an engine loss ends the campaign with the commander relieved
  const lost = r2.tick({ day: 6, ended: true, trigger: 'mandate' });
  assert.ok(lost.some((c) => c.type === 'epilogue'));
  assert.equal(r2.conclude({}).ending.id, 'e.relieved');
});

test('applyEffects path (SIM_API §15.2): the same campaign, action for action', () => {
  for (const [v, s] of [['a', 'sound'], ['d', 'sound'], ['h', 'alarmed'], ['g', 'passive']]) {
    const a = play(v, s); const b = playCyber(world, v, s, { useEffects: true });
    assert.deepEqual(b.log.rejected, [], `${v}/${s}`);
    assert.equal(b.epilogue.ending.id, a.epilogue.ending.id, `${v}/${s}`);
    assert.equal(b.epilogue.score, a.epilogue.score);
    assert.equal(JSON.stringify(b.summary.info.harm), JSON.stringify(a.summary.info.harm), `${v}/${s}: identical world`);
    assert.equal(cum(b), cum(a));
  }
  // conclude reads the population from the summary when the engine supplies it
  const r = play('a', 'passive');
  assert.ok(r.summary.info.popM > 0);
  assert.equal(r.runner.state.campaign.engine.harm, L.engineHarmIndex(r.summary.info.harm, r.summary.info.popM));
});

test('archive and replays: chapters 2 and 3 from the start; truths are named only once seen', () => {
  assert.deepEqual(ARCHIVE.fromStart, [CHAPTER_PLAN[1].id, CHAPTER_PLAN[3].id]);
  assert.equal(ARCHIVE.afterCompletion.length, 7);
  const none = replayOptions([]);
  assert.ok(!none.unlocked && none.variants.every((x) => x.code === null && !x.seen));
  const some = replayOptions(['c']);
  assert.ok(some.unlocked && some.variants.filter((x) => x.seen).length === 1 && some.variants.find((x) => x.seen).code === VARIANT_BY_ID.c.code);
  assert.deepEqual(some.fresh, { exclude: ['c'] });
  assert.equal(replayOptions(TRUTH_VARIANTS.map((v) => v.id)).fresh, null);
});
