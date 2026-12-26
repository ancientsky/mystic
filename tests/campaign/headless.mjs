// Headless controller for story campaigns: the real campaign host (src/game/campaign.js), the real plugins and the real
// simulation, with the presentation replaced by a recording stub. Shared by the tests; not a test file itself.
import * as sim from '../../src/sim/index.js';
import { explore } from '../../src/data/history/validate.js';
import { createCampaignHost, simConfigOf } from '../../src/game/campaign.js';
import { cleanCampaign } from '../../src/game/save.js';
import { loadCampaigns, getCampaign } from '../../src/campaign/index.js';

export async function loadWorld() { const { bestWorld } = await import('../sim/fixture.mjs'); return bestWorld(); }

export function fakeApp(profile = {}) {
  const shown = [];
  const get = (path, fb) => { let v = profile; for (const k of String(path).split('.')) { if (v == null || typeof v !== 'object') return fb; v = v[k]; } return v === undefined ? fb : v; };
  return {
    shown, profileData: profile,
    profile: { get, update(p) { if (typeof p === 'function') p(profile); else Object.assign(profile, p); } },
    settings: { get: () => undefined, isReducedMotion: () => true },
    ui: { toasts: { show: (o) => { shown.push({ kind: 'toast', o }); } }, letterbox() {}, confirm: async () => true },
    audio: { setMusicState() {}, sfx() {}, stopSpeech() {} }, say: async () => {}, bus: { emit() {} },
    quitToTitle() {}, startGame() {},
  };
}

/** The ending a headless player reaches in a chapter: the first reachable one, or the last for the careless. */
function chapterEnding(caseDef, vars, last) {
  const cf = structuredClone(caseDef); Object.assign(cf.vars || (cf.vars = {}), vars || {});
  const reach = [...explore(cf).endings]; const key = last ? reach[reach.length - 1] : reach[0]; const n = cf.nodes[key];
  return { caseId: cf.id, endingId: n.id, tone: n.tone, score: 0, effects: n.effects ?? [], aborted: false };
}

/**
 * Play a campaign to its end (or to `stopDay`).
 *   o: { id, options, seed, world, profile, delegate (bool: decline optional chapters), careless (bool), stopDay, save (a
 *        save produced by an earlier call: continue from it), during(api) called once per day,
 *        meter (tests/pacing/story-meter.mjs: { bind, day, screen, scene } — a virtual clock for the pacing meter) }
 * → { finished, result, model, save(), record, plugin, host, days }
 */
export async function playHeadless(o) {
  await loadCampaigns();
  const def = getCampaign(o.id); if (!def?.create) throw new Error(`campaign ${o.id} not ready`);
  const app = o.app || fakeApp(o.profile || {});
  const record = { beats: [], titles: [], cards: [], chapters: [], delegated: [], decisions: 0, logs: [], toasts: app.shown, warnings: [] };
  const block = o.save ? cleanCampaign(JSON.parse(o.save.campaign)) : null;
  const plugin = await def.create(app, { seed: o.seed, options: block?.options || o.options || {}, state: block?.state ?? undefined });
  const world = plugin.world || o.world;
  const cfg = { seed: o.seed, difficulty: 'officer', campaign: { id: o.id, options: o.options || {} } };
  const state = o.save ? sim.deserialize(o.save.simText, plugin.content || world) : sim.createGame(world, { ...simConfigOf(cfg), ...(plugin.config || {}) });
  let view = sim.getView(state, world);
  let chain = Promise.resolve(); let depth = 0; let finished = false; let result = null; let model = null; let destroyed = false;
  const enqueue = (fn) => { depth++; const job = chain.then(() => (destroyed ? undefined : fn())).catch((e) => { record.warnings.push(String(e?.stack || e)); }).then(() => { depth--; }); chain = job; return job; };
  const carry = [];
  const sync = () => { for (const e of sim.drainOutbox(state)) carry.push(e); view = sim.getView(state, world); };
  let pace = 5; let frac = 0;
  const clock = { fraction: () => frac, pause() {}, resume() {}, setSpeed() {}, getSpeed: () => 1, setSecondsPerDay: (s) => { pace = s; return s; }, keepFraction() {}, secondsPerDay: () => pace };
  const hud = new Proxy({}, { get: (t, k) => (k === 'feed' ? (e) => record.logs.push(e) : () => undefined) });
  const present = {
    beat: async (a, b) => { record.beats.push(b); o.meter?.scene('beat'); }, titleCard: async (a, c) => { record.titles.push(c); o.meter?.scene('title'); },
    card: async (a, c) => { record.cards.push(c); o.meter?.screen('card'); const acts = c.actions || []; return (acts.find((x) => x.primary) || acts[acts.length - 1] || { id: 'ok' }).id; },
    takeOrDelegate: async (a, c) => { const pick = o.delegate ? 'delegate' : 'take'; if (o.delegate) record.cards.push({ skipNote: c.skipNote }); return pick; },
  };
  const casefile = async () => ({ playCaseFile: async (a, caseDef, opts) => { record.chapters.push(caseDef.id); o.meter?.screen('case'); return chapterEnding(caseDef, opts.vars, o.careless); } });
  async function runDecisions() {
    for (let n = 0; n < 20 && view.pendingDecisions.length; n++) {
      const d = view.pendingDecisions[0]; o.meter?.screen('decision', d); const open = d.choices.filter((c) => c.available); const pick = (o.careless ? open[open.length - 1] : open[0]) || d.choices[0];
      const r = sim.resolveDecision(state, world, d.id, pick.id); record.decisions++; sync();
      if (r.ok) host.decision(d.eventId, pick.id, d); else break;
    }
  }
  let ff = false;
  async function fastForward(toDay) { ff = true; for (let n = 0; n < 400 && view.day < toDay && !view.pendingDecisions.length && !finished; n++) { const before = view.day; step(); if (view.day === before) break; if (view.ended) break; } ff = false; return view.day; }
  const host = createCampaignHost({
    app, plugin, desc: { id: o.id, options: block?.options || o.options || {}, marks: block?.marks || {}, hourOffset: block?.hourOffset || 0 }, sim, world, clock, hud, enqueue, config: cfg,
    render: { setOffset() {}, setInteractive() {} }, audio: {}, log: { add: (e) => e },
    state: () => state, view: () => view, busy: () => depth > 0, flush: sync, refresh() {}, touch() {},
    playCine: async () => {}, hasCine: () => false, runDecisions, fastForward, autosave() {},
    finish: (r) => { if (finished) return; finished = true; result = r ?? null; model = plugin.story.result(); enqueue(async () => { await host.end(sim.summarize(state, world)); }); },
    present: async () => present, casefile,
  });
  function step() {
    if (view.ended) { host.hours(); host.day(carry.splice(0)); sync(); return; }
    const stepped = sim.step(state, world); sync();
    if (stepped && !ff) o.meter?.day({ events: carry, secondsPerDay: pace });   // a fast-forward is not play
    frac = 0; host.hours();
    if (host.day(carry.splice(0))) sync();
  }
  // the plugin's debrief presenter is replaced: the model is what a test wants to see
  plugin.onEnd = async () => ({ handled: true, next: 'title' });
  o.meter?.bind({ state, world, plugin, view: () => view });
  enqueue(async () => { host.start(!!o.save); sync(); });
  let guard = 0;
  while (!finished && guard++ < 5000) {
    await chain; if (finished) break;
    if (view.pendingDecisions.length) { await enqueue(runDecisions); continue; }
    if (o.stopDay != null && view.day >= o.stopDay && !view.blocked) break;
    o.during?.({ plugin, host, view, state, world, record });
    step();
  }
  await chain;
  const save = () => ({ simText: sim.serialize(state), campaign: JSON.stringify(host.saveBlock()) });
  destroyed = true;
  return { finished, result, model, save, record, plugin, host, days: view.day, view, app, guard };
}
