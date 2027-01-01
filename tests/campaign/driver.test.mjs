// The runner driver against both packs, headless: every hidden truth of 「未明」 and 「幽靈疫情」 is played from the first
// day to the debrief through the real campaign host, plugins and simulation. Also: save → restore mid-campaign,
// delegated chapters, and no leak of the hidden truth in anything shown before the debrief.
import test from 'node:test';
import assert from 'node:assert/strict';
import { playHeadless, loadWorld } from './headless.mjs';
import { text, isT } from '../../src/ui/kit/dom.js';
import { setLang } from '../../src/i18n/index.js';
import { PACKAGE_BY_ID, TRUTH_PACKAGES } from '../../src/data/mystery/index.js';
import { VARIANT_BY_ID, VARIANT_IDS } from '../../src/data/cyber/index.js';

const world = await loadWorld();
const LANGS = ['zh-TW', 'en', 'ja'];
/** Everything a value would put on screen, in all three languages. Nodes cannot exist here; T descriptors are resolved. */
function shownText(v, seen = new Set()) {
  if (v == null || typeof v === 'boolean' || typeof v === 'number') return '';
  if (typeof v === 'string') return v;
  if (typeof v === 'function') return '';
  if (isT(v)) return LANGS.map((l) => { setLang(l); try { return text(v); } catch { return ''; } }).join(' ');
  if (typeof v !== 'object' || seen.has(v)) return ''; seen.add(v);
  return (Array.isArray(v) ? v : Object.values(v)).map((x) => shownText(x, seen)).join(' ');
}
const onlyUnseen = (all, id) => all.filter((x) => x !== id);
const presentationOnly = (w) => /document is not defined|HTMLElement|window is not defined/.test(w);

function leakWords(def) { return [def.code, def.name.zh, def.name.en, def.name.ja].filter((w) => typeof w === 'string' && w.length >= 3); }

async function playTruth(id, truthId, extra = {}) {
  const all = id === 'unknown' ? TRUTH_PACKAGES.map((p) => p.id) : VARIANT_IDS;
  const def = id === 'unknown' ? PACKAGE_BY_ID[truthId] : VARIANT_BY_ID[truthId];
  const snapshots = [];
  const r = await playHeadless({
    id, seed: `drv-${id}-${truthId}`, world, profile: { campaigns: { [id]: { seen: onlyUnseen(all, truthId), completed: all.length - 1 } } }, ...extra,
    during({ plugin, view }) { if (view.day % 9 === 0) { const s = plugin.story; snapshots.push(shownText([s.board.state(), s.board.reports(), s.act(), s.cyber ? [s.cyber.integrity(), s.cyber.incidents(), s.cyber.levers(), s.cyber.statements()] : null])); } },
  });
  return { r, def, snapshots };
}

for (const id of ['unknown', 'phantom']) {
  const all = id === 'unknown' ? TRUTH_PACKAGES.map((p) => p.id) : VARIANT_IDS;
  test(`${id}: all ${all.length} hidden truths play from day 0 to the debrief`, async () => {
    assert.equal(all.length, 8);
    const endings = new Set();
    for (const truthId of all) {
      const { r, def, snapshots } = await playTruth(id, truthId);
      const tag = `${id}/${truthId}`;
      assert.ok(r.finished, `${tag} finished`);
      assert.deepEqual(r.record.warnings.filter((w) => !presentationOnly(w)), [], `${tag} no flow errors`);
      const m = r.model; assert.ok(m, `${tag} has a debrief model`);
      assert.equal(m.truth.id, truthId, `${tag} the forced truth was played`); assert.equal(m.truth.code, def.code);
      assert.ok(typeof m.endingId === 'string' && m.endingId && ['triumphant', 'bittersweet', 'pyrrhic', 'grim', 'catastrophic'].includes(m.tone), `${tag} ending ${m.endingId}/${m.tone}`);
      assert.ok(m.axes.length >= 3);
      for (const a of m.axes) assert.ok(a.options.some((o) => o.id === a.truth), `${tag} axis ${a.id} names its truth`);
      assert.ok(m.replay.length >= 1 && m.fates.length >= 1 && m.stats.length >= 1, `${tag} debrief content`);
      assert.ok(m.story.length >= 3 && m.story.length <= 5 && m.story.every((n) => n.truthName && n.axis) && m.story.some((n) => n.who?.name), `${tag} has the decisions of the run`);
      assert.ok(m.story.every((n) => n.missed.every((e) => e.why?.key)), `${tag} says why a clue was never had`);
      const told = r.plugin.story.reports(); assert.ok(told.length >= 2, `${tag} acts told back: ${told.length}`); for (const x of told) assert.ok(x.recap?.rows.length === m.axes.length && x.recap.memory?.line, `${tag} every act is told back`);
      assert.ok(Number.isFinite(m.score.calibration));
      assert.ok(r.record.chapters.length >= 5, `${tag} chapters played: ${r.record.chapters.length}`);
      assert.ok(r.record.beats.length >= 5 && r.record.decisions >= 5, `${tag} beats ${r.record.beats.length} decisions ${r.record.decisions}`);
      // the engine never names the scenario, and nothing shown before the debrief names the truth
      assert.equal(r.view.scenario.id, 'diseasex', `${tag} public scenario id`);
      const shown = shownText([r.record.beats, r.record.titles, r.record.cards, r.record.logs, r.record.toasts]) + snapshots.join(' ');
      assert.ok(shown.length > 2000, `${tag} something was shown (${shown.length} chars)`);
      for (const w of leakWords(def)) assert.ok(!shown.includes(w), `${tag} leaks "${w}" before the debrief`);
      endings.add(m.endingId);
    }
    assert.ok(endings.size >= 2, `${id}: more than one ending is reachable (${[...endings].join(', ')})`);
  });

  test(`${id}: save mid-campaign, restore, and reach the same ending`, async () => {
    const truthId = all[2]; const stopDay = id === 'unknown' ? 40 : 7;
    const straight = (await playTruth(id, truthId)).r;
    const half = (await playTruth(id, truthId, { stopDay })).r;
    assert.ok(!half.finished && half.days >= stopDay);
    const save = half.save(); const block = JSON.parse(save.campaign);
    const kept = block.state.reports.map((x) => x.recap); assert.ok(kept.length >= 1 && kept.every((x) => x?.rows?.length), 'the words between acts are saved'); const before = half.plugin.story.reports().map((x) => x.recap); assert.deepEqual(kept, JSON.parse(JSON.stringify(before)));
    assert.equal(block.id, id); assert.ok(block.state?.runner, 'runner state is in the save');
    assert.ok(save.campaign.length < 400_000, `campaign block ${save.campaign.length} chars`);
    const text0 = save.campaign;
    assert.ok(!/__proto__/.test(text0));
    const rest = await playHeadless({ id, seed: `drv-${id}-${truthId}`, world, save: JSON.parse(JSON.stringify(save)) });
    assert.ok(rest.finished, 'restored run finishes');
    assert.equal(rest.model.truth.id, truthId, 'the restored campaign keeps its hidden truth');
    assert.equal(rest.model.endingId, straight.model.endingId, 'same ending as the uninterrupted run');
    assert.equal(rest.model.score.calibration, straight.model.score.calibration);
    assert.equal(rest.record.chapters.length + half.record.chapters.length, straight.record.chapters.length, 'no chapter is replayed or lost');
  });

  test(`${id}: optional chapters can be delegated and careless play ends differently`, async () => {
    const truthId = all[0];
    const sound = (await playTruth(id, truthId)).r;
    const lazy = (await playTruth(id, truthId, { delegate: true, careless: true })).r;
    assert.ok(lazy.finished && lazy.model);
    assert.ok(lazy.record.chapters.length < sound.record.chapters.length, `delegating skips chapters (${lazy.record.chapters.length} < ${sound.record.chapters.length})`);
    assert.deepEqual(lazy.record.warnings.filter((w) => !presentationOnly(w)), []);
  });
}
