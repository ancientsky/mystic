// The mission result page. `resultPage` is the content (first tab of the review); `openResult` is the same page as a layer of its own, for
// campaigns with their own debriefing and for case files. Draws the model of result.js and nothing else.
import { h, T, text, clear, append, createScope, trapFocus, animate, announce } from '../ui/kit/dom.js';
import { icon } from '../ui/kit/icons.js';
import { Button } from '../ui/kit/controls.js';
import { ProgressBar, AnimatedNumber } from '../ui/kit/display.js';
import { uiSound } from '../ui/kit/sound.js';
import { codexEntries } from '../ui/screens/codex.js';
import { t, tl, fmtNum, fmtCompact, fmtPct, hasKey } from '../i18n/index.js';
import { ABILITY_ICON } from './abilities.js';
import { ACHIEVEMENTS } from './achievements.js';
import { rankProgress } from './progression.js';
import { modeName, MODE_ICON, titleOfEnding, loadMode, endingCount } from './modes.js';
import { memeBadge } from './meme.js';
import { Radar } from './radar.js';
import { scName, diffName, endingTitle, countryName, unlockName, UNLOCK_ICON, gradeStamp, rankName, localDate } from './labels.js';

const reduced = () => document.documentElement.dataset.motion === 'reduced';
const big = (v) => (Math.abs(v) < 1e5 ? fmtNum(Math.round(v)) : fmtCompact(v));
const day = (n) => T('ui.dayN', { n: fmtNum(n) });
const words = (v) => (v && typeof v === 'object' ? T(() => tl(v)) : null);
const signed = (n) => `${n > 0 ? '+' : n < 0 ? '−' : '±'}${fmtNum(Math.abs(n))}`;

/** Name of a stored ending in any mode; the tone when the pack that wrote it is not loaded. */
export const endingName = (app, id, { title, titleKey, tone } = {}) => (title && typeof title === 'object' && !titleKey && title.zh ? words(title) : T(() => { const x = titleOfEnding(id); if (x) return tl(x); if (titleKey && hasKey(titleKey)) return t(titleKey); if (hasKey(`taiwan.end.${id}.title`)) return t(`taiwan.end.${id}.title`); const e = text(endingTitle(app, id)); return e && e !== id ? e : t(tone && hasKey(`sim.tone.${tone}`) ? `sim.tone.${tone}` : 'meta.res.endingOther'); }));

// ---- a moment as a sentence ------------------------------------------------------------------------------------------
const EFFECT = { trust: (v) => fmtPct(v), conf: (v) => fmtPct(v), rt: (v) => fmtNum(v, 2), deaths: (v) => big(v), cases: (v) => big(v), reported: (v) => big(v) };
export function momentText(app, m) {
  return T(() => {
    const e = m.entry; const place = { country: text(countryName(app, e?.country ?? e?.ci)) }; const say = (k, p) => (k && hasKey(k) ? t(k, p) : null);
    if (m.kind === 'decision') { const a = say(e.titleKey, place); const b = say(e.labelKey, place); return a ? (b ? t('meta.mom.decision', { a, b }) : a) : t('meta.mom.decisionPlain'); }
    if (m.kind === 'order') { const a = say(`sim.action.${m.type}.name`) ?? say(`events.action.${m.type}.name`) ?? say(`events.${m.type}.name`); const where = e.country ? place.country : ''; return a ? (where ? t('meta.mom.orderAt', { a, country: where }) : a) : t('meta.mom.orderPlain'); }
    if (m.kind === 'tech') { const a = say(`sim.tech.${m.tech}.name`); return a ? t('meta.mom.tech', { a }) : t('meta.mom.techPlain'); }
    if (m.kind === 'objective') { const a = say(`sim.obj.${m.tpl}.title`, { country: '', n: '', pct: '', days: '' }) ?? say(`events.obj.${m.tpl}.title`); return a && !/\{/.test(a) ? t('meta.mom.objective', { a: a.trim() }) : t('meta.mom.objectivePlain'); }
    if (m.kind === 'case') return m.title ? t('meta.mom.case', { a: tl(m.title), p: m.params.p }) : t('meta.mom.casePlain', { p: m.params.p });
    if (m.kind === 'step') return t(m.ok ? 'meta.mom.stepOk' : 'meta.mom.stepNo', { a: tl(m.title) });
    const p = Object.fromEntries(Object.entries(m.params ?? {}).map(([k, v]) => [k, typeof v === 'number' ? fmtNum(v) : v])); return t(`meta.mom.${m.kind}${m.kind === 'overload' && !m.params.n ? '0' : ''}`, p);
  });
}
const effectText = (x) => T(() => t(`meta.eff.${x.k}`, { a: EFFECT[x.k](x.from), b: EFFECT[x.k](x.to) }));
const momentItem = (app, m) => h('li', null, m.day == null ? h('span', { class: 'rs-day' }, '·') : h('span', { class: 'rs-day' }, day(m.day)), h('div', null, h('b', null, momentText(app, m)), m.effect && !m.effect.flat ? h('p', { class: ['rs-eff', m.effect.good === true && 'is-good', m.effect.good === false && 'is-bad'] }, effectText(m.effect)) : null));
export const tipText = (id, part) => T(() => t(part === 'effort' || !hasKey(`meta.tipa.${part}`) ? `meta.tipe.${id}` : `meta.tipa.${part}`));
export const levelName = (l) => T(`meta.abil.l.${l}`);

/** → component { el, destroy } */
/** Why grade and abilities differ, in one sentence. */
const gapLine = (g) => (g ? h('p', { class: 'rs-gap' }, icon('scales'), T(() => t(g.kind === 'lost' ? 'meta.res.gapLost' : g.idle ? 'meta.res.gapIdle' : 'meta.res.gapLow', { a: t(`meta.abil.g.${g.by[0]}`), b: t(`meta.abil.g.${g.by[1]}`), c: g.low ? t(`meta.abil.g.${g.low}`) : '' }))) : null);
export function resultPage(app, m, { inAar = false } = {}) {
  const scope = createScope(); const tested = m.abilities.filter((a) => a.score != null); let active = m.weakest?.id ?? tested.slice().sort((a, b) => b.score - a.score)[0]?.id ?? null; const slow = reduced() ? 0 : 1;
  const endOf = (e) => (e.id ? endingName(app, e.id, e) : T('meta.res.endingOther'));
  const section = (cls, title, ...kids) => h('section', { class: ['rs-card', cls] }, h('h2', null, title), kids);

  // ---- abilities: radar, eight bars, and the reasons for the one that is selected
  function abilities() {
    if (!tested.length) return null;
    const radarBox = h('div', { class: 'rs-radar' }); const why = h('div', { class: 'rs-why', 'aria-live': 'polite' }); const vals = (k) => Object.fromEntries(m.abilities.map((a) => [a.id, a[k]])); let first = true;
    const paint = () => {
      const a = m.abilities.find((x) => x.id === active); clear(radarBox).append(Radar({ now: vals('score'), then: m.abilities.some((x) => x.was != null) ? vals('was') : null, active, label: T('meta.res.radar'), grow: first && !!slow })); first = false;
      for (const b of rows.children) b.firstChild.setAttribute('aria-pressed', String(b.dataset.id === active)); if (!a) return;
      append(clear(why), [h('h3', null, icon(ABILITY_ICON[a.id]), h('span', null, T(`meta.abil.n.${a.id}`)), h('small', null, levelName(a.level))), h('p', { class: 'rs-def' }, T(`meta.abil.d.${a.id}`)),
        a.score == null ? h('p', { class: 'muted' }, T('meta.res.untestedWhy')) : h('div', null, a.moments.length ? h('ol', { class: 'rs-moments' }, a.moments.map((x) => momentItem(app, x))) : h('p', { class: 'muted' }, T('meta.res.noMoments')),
          h('ul', { class: 'rs-parts' }, a.parts.map((p) => h('li', { class: p.v >= 0.66 ? 'is-hi' : p.v < 0.34 ? 'is-lo' : '' }, h('span', null, T(`meta.part.${p.id}`)), h('b', null, fmtNum(Math.round(p.v * 100))))), a.effort != null && m.kind !== 'case' ? h('li', { class: a.effort >= 0.66 ? 'is-hi' : a.effort < 0.34 ? 'is-lo' : '' }, h('span', null, T('meta.part.effort')), h('b', null, fmtNum(Math.round(a.effort * 100)))) : null)),
        a.score != null && a.loss ? h('p', { class: 'rs-tip' }, icon('info'), h('span', null, a.id === m.weakest?.id ? h('b', null, T('meta.res.nextTime')) : null, ' ', tipText(a.id, a.loss))) : null]);
    };
    const rows = h('ul', { class: 'rs-abil' }, m.abilities.map((a, i) => { const bar = ProgressBar({ value: 0, label: T(`meta.abil.n.${a.id}`), tone: a.score == null ? 'cyan' : a.score >= 66 ? 'green' : a.score >= 40 ? 'cyan' : 'amber' }); const n = a.score == null ? null : AnimatedNumber({ value: 0, duration: 900 }); if (n) { const id = setTimeout(() => { bar.set(a.score / 100); n.set(a.score); }, slow * (250 + i * 80)); scope.add(() => clearTimeout(id)); }
      const mark = a.was != null && a.score != null ? h('i', { class: 'rs-was', 'aria-hidden': 'true', style: { '--v': String(a.was / 100) } }) : null;
      return h('li', { dataset: { id: a.id }, class: a.score == null && 'is-none' }, h('button', { type: 'button', class: 'rs-row', on: { click: () => { active = a.id; uiSound('ui.click'); paint(); }, focus: () => { if (active !== a.id) { active = a.id; paint(); } } } }, icon(ABILITY_ICON[a.id]), h('span', { class: 'rs-n' }, T(`meta.abil.n.${a.id}`)), h('span', { class: 'rs-bar' }, bar.el, mark), h('b', { class: 'rs-v' }, n ? n.el : '—'),
        h('span', { class: ['rs-d', a.delta > 0 && 'is-up', a.delta < 0 && 'is-down'] }, a.score == null ? T('meta.abil.untested') : a.isBest ? T('meta.res.best') : a.delta == null ? T('meta.res.first') : [h('span', { class: 'sr-only' }, T('meta.res.vsAvg')), signed(a.delta)]))); }));
    paint(); const up = m.abilities.filter((a) => a.levelUp);
    return h('div', { class: 'rs-left' }, gapLine(m.gap), h('div', { class: 'rs-top' }, radarBox, h('div', null, rows, h('p', { class: 'rs-key' }, m.abilities.some((x) => x.was != null) ? h('i', { 'aria-hidden': 'true' }) : null, T(m.abilities.some((x) => x.was != null) ? 'meta.res.keyAvg' : 'meta.res.keyFirst', { mode: text(modeName(m.mode)) })))), up.length ? h('p', { class: 'rs-levelup' }, icon('arrowUp'), T(() => up.map((a) => t('meta.res.levelUp', { a: t(`meta.abil.n.${a.id}`), l: t(`meta.abil.l.${a.level}`) })).join(' · '))) : null, why);
  }

  // ---- everything else that was earned
  const ach = (id) => ACHIEVEMENTS.find((a) => a.id === id);
  const bits = [
    m.kind === 'meme' && section('rs-meme', [T('meta.res.memeTitle'), ' ', memeBadge()], h('p', null, T('meta.res.memeBody'))),
    m.components.length && section('rs-score', T('meta.res.score', { n: fmtNum(m.score) }), h('ul', null, m.components.map((c) => h('li', null, h('span', null, T(`meta.comp.${c.id === 'equity' && m.mode !== 'global' ? 'coverage' : c.id}`)), h('i', { class: c.v >= 0.66 ? 'is-hi' : c.v < 0.34 ? 'is-lo' : '', style: { '--v': String(Math.max(0.02, Math.min(1, c.v))) } }), h('b', null, fmtNum(Math.round(c.v * 100))))))),
    m.kind === 'case' && section('rs-score', T('meta.res.caseScore'), h('p', null, T('meta.res.casePoints', { a: fmtNum(m.points.got), b: fmtNum(m.points.max), m: fmtNum(Math.max(1, Math.round(m.seconds / 60))) }))),
    m.achievements.length && section('rs-ach', T('meta.aar.newAch'), h('ul', null, m.achievements.map((id, i) => h('li', { class: `tier-${ach(id).tier}`, style: { '--i': String(i) } }, h('span', { class: 'rs-disc' }, icon(ach(id).icon)), h('div', null, h('b', null, T(`meta.ach.n.${id}`)), h('p', null, T(`meta.ach.d.${id}`))))))),
    m.near.length && section('rs-near', T('meta.res.near'), h('ul', null, m.near.map((x) => h('li', null, h('span', { class: 'rs-disc' }, icon(x.icon)), h('div', null, h('b', null, T(`meta.ach.n.${x.id}`)), h('p', null, x.unit === 'career' ? T('meta.near.career', { a: big(x.have), b: big(x.need) }) : T(`meta.near.${x.unit}`, { n: big(x.left) }))))))),
    m.phases && section('rs-phases', T('meta.res.phases'), h('table', null, h('thead', null, h('tr', null, ['phaseWhere', 'phaseEnd', 'phaseDays', 'phaseDead'].map((k) => h('th', { scope: 'col' }, T(`meta.res.${k}`))))), h('tbody', null, m.phases.rows.map((r) => h('tr', null, h('th', { scope: 'row' }, words(r.place) ?? T('meta.res.taiwan')), h('td', { class: r.ending.tone && `tone-${r.ending.tone}` }, endOf(r.ending)), h('td', null, fmtNum(r.days)), h('td', null, big(r.dead)))), h('tr', { class: 'rs-total' }, h('th', { scope: 'row', colSpan: 2 }, T('meta.res.phaseTotal')), h('td', null, fmtNum(m.phases.days)), h('td', null, big(m.phases.dead)))))),
    m.ending && endingCard(), m.medals.length && section('rs-medals', T('meta.aar.medals'), h('ul', { class: 'rs-chips' }, m.medals.filter((id) => hasKey(`sim.medal.${id}.name`)).map((id) => h('li', { title: T(`sim.medal.${id}.desc`) }, icon('award'), T(`sim.medal.${id}.name`))))),
    (m.records.length || m.streaks.length) && section('rs-rec', T('meta.res.records'), h('ul', null, m.records.map((r) => h('li', null, icon('star'), h('span', null, T(`meta.rec.${r.id}`, { a: big(r.value), b: big(r.old) })))), m.streaks.map((r) => h('li', null, icon('refresh'), h('span', null, T(`meta.streak.${r.id}`, { n: fmtNum(r.n) })))))),
    m.last && section('rs-last', T('meta.res.last', { date: text(localDate(m.last.t)) }), h('table', null, h('thead', { class: 'sr-only' }, h('tr', null, [T('meta.res.item'), T('meta.res.was'), T('meta.res.now')].map((x) => h('th', { scope: 'col' }, x)))), h('tbody', null, h('tr', null, h('th', { scope: 'row' }, T('meta.aar.grade')), h('td', null, m.last.grade), h('td', null, icon('arrowRight'), h('b', null, m.grade))), m.last.rows.map((r) => h('tr', { class: r.better === true ? 'is-up' : r.better === false ? 'is-down' : '' }, h('th', { scope: 'row' }, T(`meta.cmp.${r.id}`)), h('td', null, big(r.was)), h('td', null, icon('arrowRight'), h('b', null, big(r.now)), r.better == null ? null : h('span', { class: 'sr-only' }, T(r.better ? 'meta.res.betterSr' : 'meta.res.worseSr'))))))), m.last.sameDiff ? null : h('p', { class: 'muted' }, T('meta.res.otherDiff', { d: text(diffName(app, m.last.diff)) }))),
    m.codex.length && section('rs-codex', T('meta.res.codex'), h('ul', { class: 'rs-chips' }, m.codex.map((id) => { const e = codexEntries().find((x) => x.id === id); return e ? h('li', null, icon('book'), T(e.titleKey)) : null; }).filter(Boolean))),
    m.unlocks.length && section('rs-unl', T('meta.aar.newUnlocks'), h('ul', { class: 'rs-chips is-new' }, m.unlocks.map((u) => h('li', null, icon(UNLOCK_ICON[u.kind]), unlockName(app, u))))),
    m.goals && m.goals.done > 0 && section('rs-goals', T('meta.res.goals'), h('p', null, T('meta.res.goalsBody', { n: fmtNum(m.goals.done), xp: fmtNum(m.goals.bank) }))),
    xpCard(),
  ].filter(Boolean);
  function endingCard() {
    const count = h('p', null); const draw = () => { const c = m.ending.total ? m.ending : m.kind === 'run' ? { ...m.ending, ...endingCount(m.mode, app.meta?.career?.() ?? { endings: {} }) } : m.ending; clear(count).append(h('span', null, c.total && c.have ? T('meta.res.endingOf', { a: fmtNum(c.have), b: fmtNum(c.total), mode: text(modeName(m.mode)) }) : T('meta.res.endingNoTotal'))); }; draw(); if (!m.ending.total && m.kind === 'run') loadMode(m.mode).then(() => { draw(); });
    return section('rs-end', T(m.ending.isNew ? 'meta.res.endingNew' : 'meta.res.endingSeen'), h('b', { class: 'rs-ending' }, icon('film'), m.kind === 'case' ? words(m.endingTitle) ?? T('meta.res.endingOther') : endingName(app, m.endingId, { title: m.title, titleKey: m.titleKey, tone: m.tone })), count);
  }
  function xpCard() {
    const b = rankProgress(m.xp.before); const a = rankProgress(m.xp.after); const bar = ProgressBar({ value: b.rank === a.rank ? b.frac : 0, label: T('meta.rank') }); const id = setTimeout(() => bar.set(a.frac), slow * 700); scope.add(() => clearTimeout(id));
    return section('rs-xp', T('meta.res.xp', { n: fmtNum(m.xp.gained) }), h('p', { class: 'rs-rank' }, h('b', null, rankName(a.rank)), m.xp.promoted ? h('em', null, T('meta.aar.promoted')) : null), bar.el, h('p', { class: 'muted' }, m.next ? T(() => t('meta.res.nextUnlock', { n: fmtNum(m.next.need), item: text(unlockName(app, m.next.item)) })) : T('meta.xpMax')));
  }
  const left = abilities(); const el = h('div', { class: ['rs-page', !left && 'is-single', inAar && 'is-in-aar', `tone-${m.tone}`] }, left, h('div', { class: 'rs-right' }, bits));
  if (slow) el.querySelectorAll('.rs-right > .rs-card').forEach((c, i) => animate(c, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 120 + i * 70, fill: 'backwards' }));
  return { el, destroy: () => scope.destroy() };
}

/** The page as its own layer. Resolves when the player continues. */
export function openResult(app, m, { label = T(m.then ? `meta.res.then.${m.then}` : 'meta.res.continue') } = {}) {
  const scope = createScope(); const page = scope.use(resultPage(app, m)); let resolve; const done = new Promise((r) => { resolve = r; }); let closed = false;
  const close = () => { if (closed) return; closed = true; uiSound('ui.close'); scope.destroy(); animate(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }).then(() => el.remove()); resolve(); };
  const route = m.phases ? T(() => t('meta.res.route', { a: tl(m.phases.title), b: t('meta.res.taiwan') })) : null;
  const place = m.kind === 'case' ? words(m.title) ?? '' : m.mode === 'global' || m.kind === 'meme' ? scName(app, m.scenarioId) : modeName(m.mode); const go = Button({ label, icon: 'arrowRight', variant: 'primary', size: 'lg', onClick: close, attrs: { 'data-result': 'continue' } });
  const el = h('section', { class: ['meta-layer', 'rv-layer', 'rs-layer', `tone-${m.tone}`], role: 'dialog', 'aria-modal': 'true', 'aria-label': T('meta.res.title'), dataset: { hud: 'result' } },
    h('header', { class: 'rv-head' }, h('div', { class: 'rv-heading' }, h('p', { class: 'kicker' }, icon(MODE_ICON[m.daily ? 'daily' : m.mode] ?? 'flag'), T(() => [t('meta.res.title'), text(m.kind === 'case' ? modeName('casefile') : place), m.difficulty ? text(diffName(app, m.difficulty)) : null].filter(Boolean).join('  ·  '))), h('h1', { tabIndex: -1 }, m.kind === 'case' ? place : route ?? endingName(app, m.endingId, { title: m.title, titleKey: m.titleKey, tone: m.tone })), h('p', { class: 'rv-when' }, m.kind === 'meme' ? memeBadge() : null, m.phases ? T('meta.res.daysBoth', { n: fmtNum(m.phases.days) }) : m.days != null ? T('meta.aar.daysN', { n: fmtNum(m.days) }) : null, m.dead != null ? h('span', null, T('meta.res.dead', { n: big(m.phases?.dead ?? m.dead) })) : null)), m.grade ? gradeStamp(m.grade, 'm-grade-stamp') : null),
    h('div', { class: 'rs-scroll', tabIndex: 0, role: 'group', 'aria-label': T('meta.res.title') }, page.el), h('footer', { class: 'rv-foot' }, h('div', null), h('div', null, go)));
  scope.on(el, 'keydown', (ev) => { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); close(); } else if (!ev.ctrlKey && !ev.metaKey && !ev.altKey && ev.key !== 'Tab') ev.stopPropagation(); });
  (app.ui.root ?? document.body).append(el); scope.add(trapFocus(el, { initial: el.querySelector('h1') })); animate(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 500 }); announce(T(() => t('meta.res.announce', { grade: m.grade ?? '-', n: m.achievements.length })));
  return { el, done, close };
}
