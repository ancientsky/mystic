// Meta-progression and after-action review: createMeta(app) → the interface of DESIGN §7, plus career helpers.
import { T } from '../ui/kit/dom.js';
import { normalize, MAX_REELS } from './schema.js';
import { applyRun, applyCase, award } from './record.js';
import { buildResult, buildCaseResult, knowledgeMet } from './result.js';
import { openResult } from './resultview.js';
import { scoreAbilities, momentsOf, levelOf, speciality, ABILITIES } from './abilities.js';
import { createCaseWatch, readBack } from './casewatch.js';
import { registerMode, loadModes, modeOf } from './modes.js';
import { createRewards } from './rewards.js';
import { isOpen } from './unlocks.js';
import { rankOf, perkSlots } from './progression.js';
import { ACHIEVEMENTS } from './achievements.js';
import { challengeFor, isoOf, mergeDaily, streaks, dailyDateOf } from './daily.js';
import { createTutorial } from './tutorial.js';
import { glossaryEntries } from './glossary.js';
import { openAAR } from './aar.js';
import { CareerScreen, DailyScreen } from './screens.js';
import { TheatreScreen } from './theatre.js';
import { reelOf, cleanReel } from '../cine/reel.js';
import { emptyLive, noteEvent, notePanel, noteStare, closeLive } from './live.js';
import { createTips } from './tips.js';
import { installEggs } from './eggs.js';
import { isMemeDay, isMemeSeed, memeConfig, readMutator } from './meme.js';
import { t, fmtNum } from '../i18n/index.js';

const FREQ = ['full', 'reduced', 'essential'];

export function createMeta(app) {
  if (app.meta) return app.meta;
  let cache = normalize(app.profile.get('meta')); let live = null;
  const career = () => cache;
  /** Replace the stored career. A full or blocked storage never stops the game: progress then lasts for this visit. */
  const commit = (m) => { cache = m; try { app.profile.update((d) => { d.meta = m; }); } catch (e) { console.warn('[meta] not saved', e); } };
  app.profile.onChange?.((d) => { cache = normalize(d.meta); for (const x of watch.feed(d)) caseEnded(x); });
  const watch = createCaseWatch(app.profile.get()); let rewards = null;
  const setFlag = (k, v) => commit({ ...cache, flags: { ...cache.flags, [k]: v } });
  const legacy = () => app.profile.get('unlocked', {});
  const isUnlocked = (kind, id) => isOpen(kind, id, cache, legacy());
  const applyTheme = () => { const id = isUnlocked('theme', cache.theme) ? cache.theme : 'aurora'; if (id === 'aurora') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = id; };
  const toast = (ids) => ids.forEach((id, i) => { const a = ACHIEVEMENTS.find((x) => x.id === id); setTimeout(() => app.ui?.toasts?.show({ tone: 'success', icon: a.icon, title: T(() => `${t('meta.ach.unlocked')}: ${t(`meta.ach.n.${id}`)}`), message: T(`meta.ach.d.${id}`), timeout: 7000 }), i * 500); });

  /** Judge achievements that need no finished run: grant({ creditsSeen: true }) and the like. */
  function grant(ctx) { const a = award(cache, { ctx, now: Date.now() }); if (a.ids.length) { commit(a.m); toast(a.ids); } return a.ids; }

  // ---- meme mode: offered only when the events pack brings its descriptor
  let mutator = null; const loading = import('../data/events/index.js').then((m) => { mutator = readMutator(m); }, () => {});
  const meme = {
    ready: loading, descriptor: () => mutator, available: () => !!mutator,
    /** Opened by a first finished run, or by either of the title-screen secrets. */
    unlocked: () => !!mutator && (cache.totals.runs > 0 || !!cache.ach.crt || !!cache.ach.wordmark),
    enabled: () => meme.unlocked() && !!cache.flags.meme, set(v) { setFlag('meme', v && meme.unlocked() ? Date.now() : 0); app.bus?.emit('meta:meme', { on: meme.enabled() }); },
    isMemeRun: (config) => isMemeSeed(config?.seed) && (/^MEME-/.test(config.seed) || !!mutator), isMemeDay: (iso = isoOf()) => !!mutator && isMemeDay(iso),
  };
  const nextTip = createTips({ meme: () => meme.enabled() });

  function onRunStart() { live = emptyLive(); live.cases = []; rewards?.reset(); }
  /** Cheap per-event tracking; achievements that need the whole run are judged in onRunEnd. */
  function onSimEvent(ev) {
    live = noteEvent(live ?? emptyLive(), ev); rewards?.event(ev);
  }
  let lastRun = null;
  /** Keep a run's trailer. Campaigns may call meta.addReel(reel) with a record of their own (docs/CINE_API.md). */
  function addReel(reel) { const c = cleanReel(reel); if (c) commit({ ...cache, reels: [...cache.reels, c].slice(-MAX_REELS) }); return !!c; }
  function onRunEnd(summary) {
    if (lastRun?.summary === summary) return lastRun.result; // the same Summary object is never counted twice
    let pc; try { pc = app.game?.view?.()?.resources?.pc; } catch { /* no game to ask */ } if (live) closeLive(live, { day: summary.days, pc });
    const tl = summary.timeline ?? []; const idDay = live?.identifiedDay ?? tl.find((e) => e.kind === 'identified')?.day ?? null;
    const before = cache; const memeOn = meme.isMemeRun(summary.config); const cases = live?.cases ?? []; const goals = rewards?.totals() ?? null;
    const applied = applyRun(cache, summary, { live: { ...(live ?? emptyLive()), identifiedDay: idDay }, catalogs: app.catalogs, memeOn, cases, bonus: goals?.bank ?? 0, goals }); let { m } = applied; const { result } = applied;
    const knowledge = result.meme ? [] : knowledgeMet(summary); if (knowledge.length) m = { ...m, dex: { ...Object.fromEntries(knowledge.map((id) => [id, Date.now()])), ...m.dex } };
    commit(m); const page = buildResult(before, m, summary, result, { live: { ...(live ?? emptyLive()), identifiedDay: idDay }, cases, meme: !!result.meme, knowledge, goals: result.meme ? null : goals });
    const own = summary.override?.model?.title ?? summary.title; page.title = own && typeof own === 'object' && own.zh ? own : null; page.titleKey = typeof own === 'string' ? own : summary.titleKey ?? null; result.page = page;
    if ((summary.config?.mode ?? 'global') === 'global') addReel(reelOf(summary, { route: app.cine?.routeSoFar?.() ?? [], app }));
    lastRun = { summary, result, live }; live = null; rewards?.reset();
    // A campaign that shows its own debriefing never reaches showAAR: its result page follows here, and the controller waits for it.
    if (summary.override?.handled && app.session && app.ui?.root) return showResult(page).then(() => result);
    return result;
  }
  // ---- the result page
  let showing = null;
  /** Show a result page over whatever is on screen. Resolves when the player continues; a session that ends under it closes it. */
  function showResult(page) {
    if (!page || !app.ui?.root) return Promise.resolve(); showing?.close(); const v = openResult(app, page); showing = v; const off = app.bus?.on('session:end', () => v.close());
    return v.done.then(() => { off?.(); if (showing === v) showing = null; });
  }
  /** A case file has ended. Inside a campaign it counts towards the run; from the archive it is a mission of its own. */
  function caseEnded(x) {
    if (app.session) { if (live) { const b = x.after.best; const fresh = b && JSON.stringify(b) !== JSON.stringify(x.before.best); if (fresh && b.max > 0) noteCase({ id: x.caseId, pct: b.score / b.max }); } return; }
    Promise.all([import('../casefile/engine.js'), import('../casefile/library.js').then((l) => l.loadLibrary())]).then(([E, lib]) => { const cf = lib.cases.find((c) => c.cf.id === x.caseId)?.cf; const r = cf && readBack(E, cf, x); if (r) finishCase(r); }).catch((e) => console.warn('[meta] case result', e));
  }
  function noteCase(c) { if (!live) return; live.cases = [...(live.cases ?? []).filter((y) => y.id !== c.id), { day: app.game?.view?.()?.day ?? null, ...c }]; }
  let waiting = null;
  function finishCase(r) {
    const before = cache; const { m, result } = applyCase(cache, r, { newEnding: !!r.newEnding }); commit(m); const page = buildCaseResult(before, m, r, result); result.page = page; clearInterval(waiting);
    // the case keeps the stage until the player leaves its own debriefing
    let n = 0; waiting = setInterval(() => { if (document.documentElement.classList.contains('cf-open')) { n = 0; return; } if (++n < 3) return; clearInterval(waiting); if (!app.session) showResult(page); }, 250); return result;
  }
  const equipped = () => cache.perks.filter((p) => isUnlocked('perk', p)).slice(0, perkSlots(rankOf(cache.xp)));

  function showAAR(summary, truth, result) {
    const r = result ?? (lastRun?.summary === summary ? lastRun.result : null);
    app.audio?.setMusicState?.({ mood: summary.won ? 'calm' : 'briefing', intensity: 0.3 });
    const view = openAAR(app, summary, truth, r, { onReplayEnding: app.cine?.has?.(`ending:${summary.endingId}`) ? () => app.cine.play(`ending:${summary.endingId}`, { summary }) : undefined, live: lastRun?.summary === summary ? lastRun.live : null, isMeme: meme.isMemeRun(summary.config), onMemeCard: () => grant({ memeCard: true }) });
    const stop = app.bus?.on('session:end', () => view.close('title'));
    return view.done.then(async (how) => {
      stop?.();
      // After the very first review the lights stay down for one more scene.
      if (how === 'title' && app.cine?.has?.('postcredits:global') && (summary.config?.mode ?? 'global') === 'global') { try { await app.cine.play('postcredits:global', { once: true }); } catch { /* the title screen is next anyway */ } }
      // The controller returns to the title for both 'title' and 'next'; for 'next' we continue to the operation screen.
      if (how === 'next') { const off = app.ui.router.onChange?.((name) => { if (name !== 'title') return; off(); setTimeout(() => { if (app.ui.router.current() === 'title') app.ui.router.go('newgame'); }, 0); }); setTimeout(() => off?.(), 8000); }
      return how;
    });
  }

  const tutorial = createTutorial(app, { career, setFlag, onFinish: () => grant({ tutorialDone: true }) });
  const api = {
    isUnlocked, onRunStart, onSimEvent, onRunEnd, showAAR, tutorial,
    daily: {
      seedFor: (iso = isoOf()) => challengeFor(iso, app.catalogs),
      /** Runs played through onRunEnd are recorded automatically; use this only for results produced elsewhere. */
      record(r) { const iso = r.date ?? dailyDateOf(r.config, app.catalogs); if (!iso) return false; commit({ ...cache, daily: mergeDaily(cache.daily, iso, r) }); return true; },
      board() { const d = cache.daily; const today = isoOf(); return { today: challengeFor(today, app.catalogs), result: d[today] ?? null, streak: streaks(d, today), history: Object.entries(d).sort().reverse().map(([date, x]) => ({ date, ...x })) }; },
    },
    /** The next line for a quiet moment: { key, kind }. Any screen may show it. */
    tip: nextTip, meme, grant, addReel,
    /** How many cutscenes play during a run: 'full' | 'reduced' | 'essential'. */
    cineFrequency: { get: () => FREQ[cache.flags.cineFreq] ?? 'full', set(v) { const i = FREQ.indexOf(v); if (i < 0) return; setFlag('cineFreq', i); try { app.settings?.set?.('cineFrequency', v); } catch { /* not a setting yet */ } } },
    career, rank: () => rankOf(cache.xp), equippedPerks: equipped,
    // ---- results, abilities and in-run rewards (docs/META_API.md)
    /** The result model of a finished run (null before onRunEnd has seen it). */
    result: (summary) => (lastRun && (!summary || lastRun.summary === summary) ? lastRun.result.page : null), showResult,
    /** For players of case files outside the archive: { caseId, score, maxScore, tone, grade, ... } */
    caseResult(r, { embedded = !!app.session } = {}) { if (!r || r.aborted || typeof r.caseId !== 'string') return null; if (embedded) { noteCase({ id: r.caseId, pct: r.maxScore > 0 ? r.score / r.maxScore : 0, title: r.title ?? null, timedOut: !!r.timedOut, clock: !!r.timedOut }); return null; } return finishCase(r); },
    abilities: { ids: ABILITIES, score: (s, o) => scoreAbilities(s, o), moments: (s, id, o) => momentsOf(s, id, o), career: () => cache.abil, speciality: () => speciality(cache.abil), level: (id) => levelOf(cache.abil[id]?.a, cache.abil[id]?.n ?? 0) },
    registerMode, modeOf,
    /** Read a career file (Statistics → import). Replaces the career; the caller has asked first. */
    replaceCareer(raw) { commit(normalize(raw)); applyTheme(); },
    setPerks(list) { commit({ ...cache, perks: [...new Set(list)].filter((p) => isUnlocked('perk', p)).slice(0, perkSlots(rankOf(cache.xp))) }); },
    setTheme(id) { if (!isUnlocked('theme', id)) return; commit({ ...cache, theme: id }); applyTheme(); },
    /** First launch: plays the intro once. Resolves true when it ran. */
    async firstLaunch() { if (cache.flags.intro || !app.cine) return false; setFlag('intro', Date.now()); await app.cine.play('intro'); return true; },
    dailyNote: () => { const d = cache.daily[isoOf()]; return d ? T('meta.title.dailyDone', { score: fmtNum(d.score) }) : T('meta.title.dailyNew'); },
    careerNote: () => T(`meta.rank.${rankOf(cache.xp)}`),
  };
  // ---- wiring that needs no co-operation from other modules
  app.isUnlocked = (id, kind = 'scenario') => isUnlocked(kind, id);
  app.ui?.router?.register?.('career', (a, p) => CareerScreen(a, p, api)); app.ui?.router?.register?.('theatre', (a, p) => TheatreScreen(a, p, api)); app.ui?.router?.register?.('daily', (a, p) => DailyScreen(a, p, api));
  app.ui?.registerCodexEntries?.(glossaryEntries());
  const start = app.startGame;
  if (typeof start === 'function') app.startGame = async (arg) => {
    let c = arg?.config; if (!c) return start.call(app, arg);
    await loading; if (!c.perks && !dailyDateOf(c, app.catalogs)) c = { ...c, perks: equipped() };
    c = memeConfig(c, { on: meme.enabled(), mutator }); const session = await start.call(app, { ...arg, config: c });
    if (session && meme.isMemeRun(c)) app.ui?.toasts?.show({ tone: 'info', icon: 'star', title: T('meta.meme.name'), message: T('meta.meme.started'), timeout: 7000 });
    return session;
  };
  app.bus?.on('cine:end', ({ id, skipped }) => { if (id === 'credits' && !skipped) grant({ creditsSeen: true }); if (id && !cache.seen[id] && Object.keys(cache.seen).length < 380) commit({ ...cache, seen: { ...cache.seen, [id]: Date.now() } }); });
  app.bus?.on('game:panel', (p) => { if (live) notePanel(live, p); });
  rewards = createRewards(app, { live: () => live, setLive: () => { live ??= emptyLive(); return live; }, isMeme: () => meme.isMemeRun(app.game?.config?.()) }); Object.assign(api, rewards.api); app.bus?.on('session:end', () => { live = null; rewards.reset(); });
  setTimeout(() => loadModes(), 6000);
  // Ten minutes with the clock stopped, nothing open, just looking. We have all done it.
  let paused = false; app.bus?.on('game:speed', (s) => { paused = !!s?.paused; }); app.bus?.on('session:end', () => { paused = false; });
  setInterval(() => { if (!live || !app.session) return; const staring = paused && !document.hidden && document.documentElement.dataset.cine !== 'on' && !app.ui?.isModalOpen?.(); if (noteStare(live, 5, staring)) grant({ stared: true }); }, 5000);
  applyTheme(); app.meta = api; api.eggs = installEggs(app, { grant, career, setFlag, tip: nextTip });
  return api;
}
