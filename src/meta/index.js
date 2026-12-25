// Meta-progression and after-action review: createMeta(app) → the interface of DESIGN §7, plus career helpers.
import { T } from '../ui/kit/dom.js';
import { normalize } from './schema.js';
import { applyRun, award } from './record.js';
import { isOpen } from './unlocks.js';
import { rankOf, perkSlots } from './progression.js';
import { ACHIEVEMENTS } from './achievements.js';
import { challengeFor, isoOf, mergeDaily, streaks, dailyDateOf } from './daily.js';
import { createTutorial } from './tutorial.js';
import { glossaryEntries } from './glossary.js';
import { openAAR } from './aar.js';
import { CareerScreen, DailyScreen } from './screens.js';
import { t, fmtNum } from '../i18n/index.js';

export function createMeta(app) {
  if (app.meta) return app.meta;
  let cache = normalize(app.profile.get('meta')); let live = null;
  const career = () => cache;
  /** Replace the stored career. A full or blocked storage never stops the game: progress then lasts for this visit. */
  const commit = (m) => { cache = m; try { app.profile.update((d) => { d.meta = m; }); } catch (e) { console.warn('[meta] not saved', e); } };
  app.profile.onChange?.((d) => { cache = normalize(d.meta); });
  const setFlag = (k, v) => commit({ ...cache, flags: { ...cache.flags, [k]: v } });
  const legacy = () => app.profile.get('unlocked', {});
  const isUnlocked = (kind, id) => isOpen(kind, id, cache, legacy());
  const applyTheme = () => { const id = isUnlocked('theme', cache.theme) ? cache.theme : 'aurora'; if (id === 'aurora') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = id; };
  const toast = (ids) => ids.forEach((id, i) => { const a = ACHIEVEMENTS.find((x) => x.id === id); setTimeout(() => app.ui?.toasts?.show({ tone: 'success', icon: a.icon, title: T(() => `${t('meta.ach.unlocked')}: ${t(`meta.ach.n.${id}`)}`), message: T(`meta.ach.d.${id}`), timeout: 7000 }), i * 500); });

  function onRunStart() { live = { identifiedDay: null, detectedDay: null, cleared: 0 }; }
  /** Cheap per-event tracking; achievements that need the whole run are judged in onRunEnd. */
  function onSimEvent(ev) {
    if (!ev) return; live ??= { identifiedDay: null, detectedDay: null, cleared: 0 };
    if (ev.cine === 'detection') live.detectedDay ??= ev.day; if (ev.cine === 'identified') live.identifiedDay ??= ev.day; if (ev.key === 'sim.news.country_cleared') live.cleared++;
  }
  let lastRun = null;
  function onRunEnd(summary) {
    if (lastRun?.summary === summary) return lastRun.result; // the same Summary object is never counted twice
    const tl = summary.timeline ?? []; const idDay = live?.identifiedDay ?? tl.find((e) => e.kind === 'identified')?.day ?? null;
    const { m, result } = applyRun(cache, summary, { live: { cleared: 0, ...live, identifiedDay: idDay }, catalogs: app.catalogs }); commit(m); live = null; lastRun = { summary, result };
    return result;
  }
  const equipped = () => cache.perks.filter((p) => isUnlocked('perk', p)).slice(0, perkSlots(rankOf(cache.xp)));

  function showAAR(summary, truth, result) {
    const r = result ?? (lastRun?.summary === summary ? lastRun.result : null);
    app.audio?.setMusicState?.({ mood: summary.won ? 'calm' : 'briefing', intensity: 0.3 });
    const view = openAAR(app, summary, truth, r, { onReplayEnding: app.cine?.has?.(`ending:${summary.endingId}`) ? () => app.cine.play(`ending:${summary.endingId}`, { summary }) : undefined });
    const stop = app.bus?.on('session:end', () => view.close('title'));
    return view.done.then((how) => {
      stop?.();
      // The controller returns to the title for both 'title' and 'next'; for 'next' we continue to the operation screen.
      if (how === 'next') { const off = app.ui.router.onChange?.((name) => { if (name !== 'title') return; off(); setTimeout(() => { if (app.ui.router.current() === 'title') app.ui.router.go('newgame'); }, 0); }); setTimeout(() => off?.(), 8000); }
      return how;
    });
  }

  const tutorial = createTutorial(app, { career, setFlag });
  const api = {
    isUnlocked, onRunStart, onSimEvent, onRunEnd, showAAR, tutorial,
    daily: {
      seedFor: (iso = isoOf()) => challengeFor(iso, app.catalogs),
      /** Runs played through onRunEnd are recorded automatically; use this only for results produced elsewhere. */
      record(r) { const iso = r.date ?? dailyDateOf(r.config, app.catalogs); if (!iso) return false; commit({ ...cache, daily: mergeDaily(cache.daily, iso, r) }); return true; },
      board() { const d = cache.daily; const today = isoOf(); return { today: challengeFor(today, app.catalogs), result: d[today] ?? null, streak: streaks(d, today), history: Object.entries(d).sort().reverse().map(([date, x]) => ({ date, ...x })) }; },
    },
    career, rank: () => rankOf(cache.xp), equippedPerks: equipped,
    setPerks(list) { commit({ ...cache, perks: [...new Set(list)].filter((p) => isUnlocked('perk', p)).slice(0, perkSlots(rankOf(cache.xp))) }); },
    setTheme(id) { if (!isUnlocked('theme', id)) return; commit({ ...cache, theme: id }); applyTheme(); },
    /** First launch: plays the intro once. Resolves true when it ran. */
    async firstLaunch() { if (cache.flags.intro || !app.cine) return false; setFlag('intro', Date.now()); await app.cine.play('intro'); return true; },
    dailyNote: () => { const d = cache.daily[isoOf()]; return d ? T('meta.title.dailyDone', { score: fmtNum(d.score) }) : T('meta.title.dailyNew'); },
    careerNote: () => T(`meta.rank.${rankOf(cache.xp)}`),
  };
  // ---- wiring that needs no co-operation from other modules
  app.isUnlocked = (id, kind = 'scenario') => isUnlocked(kind, id);
  app.ui?.router?.register?.('career', (a, p) => CareerScreen(a, p, api)); app.ui?.router?.register?.('daily', (a, p) => DailyScreen(a, p, api));
  app.ui?.registerCodexEntries?.(glossaryEntries());
  const start = app.startGame;
  if (typeof start === 'function') app.startGame = (arg) => { const c = arg?.config; return start.call(app, c && !c.perks && !dailyDateOf(c, app.catalogs) ? { ...arg, config: { ...c, perks: equipped() } } : arg); };
  app.bus?.on('cine:end', ({ id, skipped }) => { if (id !== 'credits' || skipped) return; const a = award(cache, { ctx: { creditsSeen: true }, now: Date.now() }); if (a.ids.length) { commit(a.m); toast(a.ids); } });
  applyTheme(); app.meta = api;
  return api;
}
