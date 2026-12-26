// Runs the reward layer beside the game: feeds goals.js from the bus, says what was earned in quiet moments, and deals the half-time card.
// The HUD may take over the drawing: app.meta.rewards.auto(false) silences the toasts and the card; the data stays available.
import { h, T, text, clear, append } from '../ui/kit/dom.js';
import { icon } from '../ui/kit/icons.js';
import { Button } from '../ui/kit/controls.js';
import { ProgressBar } from '../ui/kit/display.js';
import { Modal } from '../ui/kit/overlay.js';
import { t, fmtNum } from '../i18n/index.js';
import { createGoals, readRun, xpForEvent, isGrim } from './goals.js';
import { scoreAbilities, momentsOf, ABILITIES, ABILITY_ICON } from './abilities.js';
import { Radar } from './radar.js';
import { momentText, tipText } from './resultview.js';

const QUIET = 25000; const GRIM = 20000;
export function createRewards(app, { live, setLive, isMeme = () => false }) {
  let goals = null; let auto = true; let grimUntil = 0; let lastToast = 0; let lastRead = -1; let lastAt = 0; let card = null; const views = new Set();
  const G = () => (goals ??= createGoals({ seed: app.game?.config?.()?.seed ?? '' }));
  const read = (view) => readRun(view ?? app.game?.view?.(), { timeline: app.game?.state?.timeline ?? [], panels: live()?.panels ?? {} });
  const cine = () => document.documentElement.dataset.cine === 'on' || document.documentElement.classList.contains('cf-open');
  /** A moment in which a small good word does no harm. */
  const calm = () => !!app.session && !document.hidden && !cine() && !app.ui?.isModalOpen?.() && !app.game?.busy?.() && !app.game?.ended?.() && Date.now() > grimUntil && !(app.game?.view?.()?.pendingDecisions?.length);
  function day(view) {
    if (!view || view.ended) return; const now = Date.now(); if (Math.abs(view.day - lastRead) < 2 && now - lastAt < 900) return; lastRead = view.day; lastAt = now; setLive();
    const done = G().update(read(view)); for (const g of done) app.bus?.emit('meta:goal', { goal: g }); for (const w of views) w();
  }
  function flush({ force = false } = {}) {
    if (!goals) return null; const now = Date.now(); if (!force && (!calm() || now - lastToast < QUIET || !goals.state.queue.length)) return null; const q = goals.drain(); if (!q.total) return null; lastToast = now; app.bus?.emit('meta:xp', q);
    const goalIds = q.items.filter((x) => /^goal\.|^variety/.test(x.id)).map((x) => x.id.replace('goal.', ''));
    if (auto && !isMeme()) app.ui?.toasts?.show({ tone: 'info', icon: 'arrowUp', title: goalIds.length ? T(() => goalIds.map((id) => t(`meta.goal.${id}.ok`)).join(' · ')) : T('meta.field.title', { n: fmtNum(q.total) }), message: T(() => Object.entries(q.by).filter(([k]) => k !== 'other').map(([k, n]) => `${t(`meta.abil.s.${k}`)} +${fmtNum(n)}`).join('  ·  ')), timeout: 5200 });
    return q;
  }
  /** Abilities so far, without anything the epilogue has to tell. */
  function soFar() { const s = app.sim?.summarize?.(app.game.state, app.game.world); if (!s) return null; const cases = live()?.cases ?? []; return { s, cases, scores: scoreAbilities(s, { fog: true, cases }) }; }
  function halfTime() {
    if (card || !app.game) return card?.done ?? Promise.resolve(false); let x = null; try { x = soFar(); } catch (e) { console.warn('[meta] half time', e); } G().markHalfTime(); if (!x) return Promise.resolve(false);
    const tested = ABILITIES.filter((id) => x.scores[id].score != null).sort((a, b) => x.scores[b].score - x.scores[a].score); if (tested.length < 3) return Promise.resolve(false);
    const best = tested.slice(0, 2); const low = [...tested].reverse().find((id) => x.scores[id].loss) ?? null; const now = Object.fromEntries(ABILITIES.map((id) => [id, x.scores[id].score])); const mins = Math.round((app.game.stats?.().playSeconds ?? 0) / 60);
    app.game.pause?.('meta-halftime');
    const done = new Promise((resolve) => {
      const m = Modal({ title: T('meta.half.title'), kicker: T('meta.half.kicker', { n: fmtNum(mins) }), size: 'lg', class: 'm-half', onClose: () => { card = null; app.game?.resume?.('meta-halftime'); resolve(true); },
        body: h('div', { class: 'm-half-in' }, Radar({ now, label: T('meta.half.title') }), h('div', null,
          best.map((id) => { const mo = momentsOf(x.s, id, { max: 1, cases: x.cases, fog: true })[0]; return h('div', { class: 'm-half-row' }, icon(ABILITY_ICON[id]), h('div', null, h('b', null, T(`meta.abil.n.${id}`), ' ', h('span', { class: 'num' }, fmtNum(x.scores[id].score))), mo ? h('p', null, mo.day == null ? null : T(() => `${t('ui.dayN', { n: fmtNum(mo.day) })}  `), momentText(app, mo)) : null)); }),
          low ? h('div', { class: 'm-half-row is-tip' }, icon('info'), h('div', null, h('b', null, T('meta.half.tip', { a: text(T(`meta.abil.n.${low}`)) })), h('p', null, tipText(low, x.scores[low].loss)))) : null, h('p', { class: 'muted' }, T('meta.half.note')))),
        actions: [Button({ label: T('meta.half.go'), icon: 'play', variant: 'primary', onClick: () => m.close(), attrs: { 'data-autofocus': '' } })] });
      card = { done: null, close: () => m.close() };
    });
    if (card) card.done = done; return done;
  }
  /** GoalList() → component: the three goals with their progress. For the HUD to place. */
  function widget() {
    const el = h('section', { class: 'm-goals', 'aria-label': T('meta.goal.title') }); const paint = () => { const list = G().current(); const key = JSON.stringify(list.map((g) => [g.id, g.value, g.done])); if (el.dataset.k === key) return; el.dataset.k = key;
      append(clear(el), [h('h3', null, T('meta.goal.title')), list.length ? h('ul', null, list.map((g) => { const bar = ProgressBar({ value: g.frac, label: T(g.labelKey, g.params), tone: g.done ? 'green' : 'cyan' }); return h('li', { class: g.done && 'is-done' }, icon(g.done ? 'check' : ABILITY_ICON[g.ability]), h('div', null, h('span', null, T(g.labelKey, g.params)), bar.el), h('b', null, `+${fmtNum(g.xp)}`)); })) : h('p', { class: 'muted' }, T('meta.goal.none'))]); };
    paint(); views.add(paint); return { el, update: paint, destroy() { views.delete(paint); } };
  }
  app.bus?.on('game:day', ({ view }) => day(view));
  setInterval(() => { if (!app.session || !goals) return; flush(); if (auto && !isMeme() && calm() && !app.game?.crowded?.() && goals.halfTimeDue(app.game?.stats?.().playSeconds ?? 0)) halfTime(); }, 3000);
  const api = {
    goals: { current: (view) => { if (view) day(view); return goals ? goals.current() : []; }, done: () => goals?.state.done ?? 0, widget },
    xp: { award: (o) => G().award(o), pending: () => goals?.state.queue.length ?? 0, bank: () => goals?.state.bank ?? 0, flush },
    halfTime: { due: (seconds) => (goals ?? G()).halfTimeDue(seconds ?? app.game?.stats?.().playSeconds ?? 0), show: halfTime, abilities: () => soFar()?.scores ?? null },
    rewards: { auto(v) { if (v !== undefined) auto = !!v; return auto; }, calm },
  };
  return { api, reset() { goals = null; lastRead = -1; grimUntil = 0; card?.close?.(); card = null; }, totals: () => (goals ? { done: goals.state.done, variety: goals.state.variety, bank: goals.state.bank, by: { ...goals.state.byAbility } } : null),
    event(ev) { if (isGrim(ev)) grimUntil = Date.now() + GRIM; const x = xpForEvent(ev); if (x) G().award(x); } };
}
