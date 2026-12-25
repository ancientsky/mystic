// Bench for cutscenes, the after-action review, career screens and the tutorial. Not shipped with the game.
// Flags: ?lang=zh-TW|en|ja  &q=low|medium|high  &clean (no panel)  &reduced  &play=<cutscene id>
// Real Summaries: "Run" plays a whole campaign with a scripted bot from tests/sim/bot.mjs in this tab.
import { bus } from '../src/core/bus.js';
import { createSettings } from '../src/core/settings.js';
import { createProfile } from '../src/core/profile.js';
import { createShortcuts } from '../src/core/shortcuts.js';
import { setLang, getLang, t, LANGS } from '../src/i18n/index.js';
import { h, text } from '../src/ui/kit/dom.js';
import { setUiSound } from '../src/ui/kit/sound.js';
import { createToasts, createSubtitles, readingTime, Modal, confirmDialog, isModalOpen } from '../src/ui/kit/overlay.js';
import { createRouter } from '../src/ui/kit/router.js';
import { buildCatalogs } from '../src/ui/screens/catalog.js';
import { createFallbackRenderer } from '../src/ui/screens/stage-fallback.js';
import { createAudio } from '../src/audio/index.js';
import * as sim from '../src/sim/index.js';
import { loadWorld } from '../src/data/world/index.js';
import { createCine } from '../src/cine/index.js';
import { createMeta } from '../src/meta/index.js';
import { runGame, sensibleBot, passiveBot, ironBot, donorBot } from '../tests/sim/bot.mjs';

const params = new URLSearchParams(location.search); const html = document.documentElement; const root = document.getElementById('ui-root'); const canvas = document.getElementById('globe');
const mem = new Map(); const memory = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v), removeItem: (k) => mem.delete(k) };
const settings = createSettings({ backend: memory }); const profile = createProfile({ backend: memory });
if (params.has('reduced')) settings.set('reducedMotion', true); html.dataset.motion = settings.isReducedMotion() ? 'reduced' : 'full';
if (params.has('mute')) settings.set('voiceEnabled', false);
setLang(params.get('lang') ?? 'zh-TW'); html.lang = LANGS.find((l) => l.code === getLang()).bcp47;

const bars = h('div', { class: 'letterbox', 'aria-hidden': 'true' }); const screenRoot = h('div', { id: 'screen-root' });
root.append(h('div', { class: 'atmos' }), h('div', { id: 'hud-root' }), screenRoot, bars);
const frames = new Set();
const app = { version: 'demo', bus, settings, profile, audio: createAudio(), sim, catalogs: buildCatalogs(sim), session: null, shortcuts: createShortcuts(), storage: { latest: () => null, listSaves: () => [] },
  world: await loadWorld('../'), onFrame(fn) { frames.add(fn); return () => frames.delete(fn); }, isUnlocked: () => true, quitToTitle: async () => { app.ui.router.hide(); }, startGame: async (a) => { console.info('startGame', a); } };
app.ui = { root, hudRoot: document.getElementById('hud-root'), toasts: createToasts(), subtitles: createSubtitles(), Modal, confirm: confirmDialog, isModalOpen, letterbox: (on) => bars.classList.toggle('is-on', !!on), curtain: async () => {}, registerCodexEntries() {}, router: createRouter(app, screenRoot) };
app.say = async (line, { role = 'narrator' } = {}) => {
  const s = text(line).trim(); if (!s) return; let tok;
  if (settings.get('voiceEnabled')) { const off = app.audio.on('speechstart', (e) => { if (e.text === s) tok = app.ui.subtitles.show({ text: s }); }); const { status } = await app.audio.speak(s, { lang: getLang(), role }); off(); if (tok !== undefined) app.ui.subtitles.hide(tok); if (['done', 'interrupted', 'stopped', 'dropped'].includes(status)) return; }
  tok = app.ui.subtitles.show({ text: s }); await new Promise((r) => { setTimeout(r, app.sayDelay?.(s) ?? readingTime(s)); }); app.ui.subtitles.hide(tok);
};
app.shortcuts.setBlocked(isModalOpen); app.shortcuts.attach(window); setUiSound((n) => app.audio.sfx(n));
if (params.get('q') === 'none') app.renderer = createFallbackRenderer(canvas);
else { const { createRenderer } = await import('../src/render/index.js'); app.renderer = await createRenderer(canvas, { quality: params.get('q') ?? 'high', assetsBase: '../assets/' }); app.renderer.setAutoQuality?.(!params.has('fixed')); }
const fit = () => app.renderer.resize(innerWidth, innerHeight, Math.min(devicePixelRatio, 2)); addEventListener('resize', fit); fit();
let last = performance.now(); app.loop = true;
(function frame(now) { requestAnimationFrame(frame); const dt = Math.min(0.1, Math.max(0, (now - last) / 1000)); last = now; if (document.hidden || !app.loop) return; for (const f of [...frames]) f(dt); app.renderer.render(dt); })(last);

const cine = createCine(app); const meta = createMeta(app);
Object.assign(globalThis, { app, cine, meta, sim, t, setLang: (l) => { settings.set('lang', l); setLang(l); html.lang = LANGS.find((x) => x.code === l).bcp47; } });

// ---- a hand-written Summary so everything can be opened without waiting for a simulation
function synthetic(endingId = 'hard_won') {
  const e = sim.ENDINGS[endingId]; const n = 320; const bell = (i, m, w) => Math.exp(-((i - m) ** 2) / (2 * w * w)); const d = Array.from({ length: n }, (_, i) => i + 1); const S = (f) => d.map((_, i) => Math.max(0, f(i)));
  const inf = S((i) => 52000 * bell(i, 130, 28) + 21000 * bell(i, 235, 24)); const dth = S((i) => 340 * bell(i, 148, 30) + 90 * bell(i, 250, 26)); const sInf = S((i) => 240000 * bell(i, 160, 36)); const sDth = S((i) => 2100 * bell(i, 180, 38));
  const sum = (a) => Math.round(a.reduce((x, y) => x + y, 0)); const rep = S((i) => (inf[i - 11] ?? 0) * (0.12 + i / 900)); const repD = S((i) => (dth[i - 9] ?? 0) * 0.6); const D = sum(dth); const SD = sum(sDth);
  return { ended: true, won: !['grim', 'catastrophic'].includes(e.tone), endingId, tone: e.tone, outcome: e.outcome, trigger: 'extinct', titleKey: e.titleKey, epilogueKey: e.epilogueKey, coda: null, grade: 'B', score: 71, scoreMult: 1,
    components: { lives: 0.86, speed: 0.6, economy: 0.72, trust: 0.55, equity: 0.8, credibility: 0.66, objectives: 0.75 }, days: n, config: { seed: 'DEMO', scenarioId: 'sarsx', difficulty: 'officer', doctrine: 'taipei', startISO: '2027-01-01', perks: [], mode: 'global' },
    deaths: { actual: D, counterfactual: SD, reported: sum(repD) }, infections: { actual: sum(inf), counterfactual: sum(sInf), reported: sum(rep) }, livesSaved: SD - D, savedFrac: 1 - D / SD,
    sevenOneSeven: { detectDays: 19, notifyDays: 1, respondDays: 6, met: { detect: false, notify: true, respond: true } }, meters: { trust: 0.52, economy: 0.93, confidence: 0.61, credibility: 0.7, solidarity: 0.55, infodemic: 0.2 },
    stats: { actions: 84, decisions: 14, spent: 2400, deployments: 11, techDone: 9, trialsFailed: 1, variants: 1, waves: 2, coercion: 0, minTrust: 0.44, minEcon: 0.86, peakOverload: 3, overloadDays: 21, maxAffected: 64, vaccineCoverage: 0.48, coverageHighIncome: 0.7, coverageLowIncome: 0.41, objectivesDone: 9, objectivesFailed: 3, pheicDay: 41, vaxDay: 212, policyDays: { equity: 200 }, survSpend: 340, rdSpend: 600 },
    medals: ['zero_overload', 'first_responder'], keyDecisions: [{ day: 41, action: 'gov.pheic', titleKey: 'sim.action.gov.pheic.name', labelKey: null, country: null }, { day: 88, event: 'mass_gathering', choice: 'cancel', titleKey: 'sim.ev.mass_gathering.title', labelKey: 'sim.ev.mass_gathering.c.cancel', country: 'SAU' }, { day: 212, action: 'vax.policy', titleKey: 'sim.action.vax.policy.name', labelKey: 'sim.vaxpol.equity.name', country: null }],
    roadsNotTaken: e.roads.map((id) => ({ endingId: id, tone: sim.ENDINGS[id].tone, titleKey: sim.ENDINGS[id].titleKey, hintKey: sim.ENDINGS[id].hintKey })), flags: { openData: 1 }, strains: [],
    countries: [['VNM', 5400], ['IND', 4100], ['IDN', 3300], ['BRA', 2100], ['USA', 1900], ['NGA', 1200], ['PHL', 900], ['ITA', 400]].map(([id, x]) => ({ id, deaths: x, infections: x * 160, reportedCases: x * 40, reportedDeaths: x * 0.6, shadowDeaths: x * 6 })), timeline: [],
    history: { d, w: d.map(() => 1), rep, repD, inf, dth, sInf, sDth, rt: S((i) => 2.6 * Math.exp(-i / 90) + 0.4), str: S((i) => 0.5 * bell(i, 150, 50)), tru: S((i) => 0.55 - 0.1 * bell(i, 170, 60)), eco: S((i) => 1 - 0.14 * bell(i, 160, 60)), conf: S(() => 0.6), info: S((i) => 0.2 * bell(i, 140, 60)), act: S((i) => inf[i] * 6), vax: S((i) => Math.max(0, i - 212) / 230) }, truth: { r0: 2.8, ifr: 0.0035, origin: 'VNM', emergeDay: -10, scenario: {} } };
}
/** Play a full campaign with a bot. */
function campaign(scenarioId = 'sarsx', bot = 'sensible', difficulty = 'officer', seed = 'a1') {
  const make = { sensible: sensibleBot, passive: passiveBot, iron: ironBot, donor: donorBot }[bot]; const { state, summary } = runGame(app.world, { seed, scenarioId, difficulty, doctrine: 'taipei' }, make());
  return { summary, truth: { ...sim.getTruth(state, app.world), countryHistory: sim.getView(state, app.world).countryHistory } };
}
Object.assign(globalThis, { synthetic, campaign });

/** Deterministic stepping for screenshots: jump to `seconds` into a cutscene without waiting for slow frames. */
const realSay = app.say; let queue = [];
globalThis.shootAt = async (id, ctx, seconds) => {
  const nap = (ms) => new Promise((r) => { setTimeout(r, ms); });
  app.loop = false; settings.set('voiceEnabled', false);
  if (cine.isPlaying()) { cine.skip(); await nap(1400); }
  queue = []; app.say = (line) => new Promise((ok) => { const s = text(line); app.ui.subtitles.hide(); const tok = app.ui.subtitles.show({ text: s }); queue.push({ left: readingTime(s) / 1000, done: () => { app.ui.subtitles.hide(tok); ok(); } }); });
  cine.play(id, { ...ctx, manual: true }); await nap(40);
  const R = app.renderer; const { player } = cine._debug; R.resize(160, 90, 1); let s = 0;
  for (; s < seconds && player.state === 'playing'; s += 0.1) {
    cine._debug.step(0.1); if (seconds - s < 9) R.render(0.1); let hit = false;
    for (const q of queue) { q.left -= 0.1; if (q.left <= 0 && !q.over) { q.over = true; q.done(); hit = true; } }
    if (hit || Math.round(s * 10) % 10 === 0) await nap(0);
  }
  fit(); for (let i = 0; i < 3; i++) R.render(0.016);
  return { beat: player.beat, s: Math.round(s * 10) / 10, state: player.state };
};
globalThis.shootEnd = () => { app.say = realSay; app.loop = true; last = performance.now(); };

const panel = document.getElementById('demo-panel'); if (params.has('clean')) panel.hidden = true;
const btn = (label, fn) => h('button', { type: 'button', on: { click: async () => { await app.audio.unlock(); fn(); } } }, label);
let current = { summary: synthetic(), truth: null };
panel.append(h('h2', null, 'Language'), ...LANGS.map((l) => btn(l.label, () => globalThis.setLang(l.code))), h('h2', null, 'Run a real campaign'),
  ...[['ebola', 'sensible'], ['sarsx', 'sensible'], ['sarsx', 'passive'], ['fluh5', 'iron'], ['sarsx', 'donor']].map(([s, b]) => btn(`${s} / ${b}`, () => { current = campaign(s, b); cine.play(`ending:${current.summary.endingId}`, current).then(() => meta.onRunEnd(current.summary)).then(() => meta.showAAR(current.summary, current.truth)); })),
  h('h2', null, 'Review'), btn('AAR (current)', () => meta.showAAR(current.summary, current.truth)), ...['career', 'daily'].map((s) => btn(s, () => app.ui.router.go(s))),
  h('h2', null, 'Cutscenes'), btn('intro', () => cine.play('intro')), ...app.catalogs.scenarios.map((s) => btn(`briefing ${s.id}`, () => cine.play('briefing', { scenarioId: s.id, doctrine: 'taipei', config: {} }))),
  ...cine.ids().filter((i) => !['intro', 'briefing'].includes(i)).map((i) => btn(i, () => cine.play(i, i.startsWith('ending:') ? { summary: synthetic(i.slice(7)) } : { ci: app.world.byId.VNM, from: 'VNM', to: 'JPN', day: 41, n: i.includes('million') ? 1e6 : 5, tech: '@sim.tech.vx.mrna.name', agent: '@sim.sc.sarsx.agent' }))));
if (params.has('play')) cine.play(params.get('play'), { summary: synthetic(params.get('play').slice(7) in sim.ENDINGS ? params.get('play').slice(7) : undefined), scenarioId: 'sarsx', doctrine: 'taipei' });
globalThis.ready = true;
