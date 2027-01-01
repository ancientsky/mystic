// Career hub (service record, achievements, endings, statistics, leaderboard, log) and the daily challenge screen.
import { h, T, text, clear, createScope } from '../ui/kit/dom.js';
import { icon } from '../ui/kit/icons.js';
import { Button, Segmented, Select } from '../ui/kit/controls.js';
import { Tabs, ProgressBar, Panel } from '../ui/kit/display.js';
import { LineChart } from '../ui/kit/chart.js';
import { uiSound } from '../ui/kit/sound.js';
import { Page } from '../ui/screens/chrome.js';
import { t, fmtNum, fmtCompact, fmtPct, hasKey } from '../i18n/index.js';
import { ACHIEVEMENTS, GLOBAL_ENDINGS, CATEGORIES, categoryOf, progressOf } from './achievements.js';
import { abilitiesTab, missionsTab, careerFilePanel, titleName } from './career.js';
import { speciality } from './abilities.js';
import { endingName } from './resultview.js';
import { loadModes } from './modes.js';
import { rankProgress, insignia, RANK_XP, perkSlots } from './progression.js';
import { ladder, THEMES, UNLOCK_RANK } from './unlocks.js';
import { challengeFor, isoOf, streaks } from './daily.js';
import { memeBadge } from './meme.js';
import { theatrePanel } from './theatre.js';
import { scName, docName, diffName, endingTitle, rankName, localDate, num, unlockName, UNLOCK_ICON, gradeStamp, empty } from './labels.js';

const big = (v) => T(() => (v < 1e6 ? fmtNum(v) : fmtCompact(v)));

export function CareerScreen(app, params, meta) {
  const scope = createScope(); let tabs; const m = () => meta.career(); loadModes();
  // ---- service record
  function service() {
    const el = h('div', { class: 'career-service' });
    const draw = () => {
      const c = m(); const p = rankProgress(c.xp); const slots = perkSlots(p.rank); const eq = c.perks;
      const card = h('section', { class: 'panel service-card' }, insignia(p.rank, { size: 148 }), h('span', { class: 'kicker' }, T('meta.rank')), h('h2', null, rankName(p.rank)), h('p', { class: 'service-spec' }, titleName(speciality(c.abil))), h('p', { class: 'mono' }, T('meta.xp', { n: fmtNum(c.xp) })), ProgressBar({ value: p.frac, label: T('meta.rank') }), h('p', { class: 'muted' }, p.next ? T(() => t('meta.xpNext', { n: fmtNum(p.need) })) : T('meta.xpMax')),
        h('dl', { class: 'service-stats' }, [['runs', num(c.totals.runs)], ['wins', num(c.totals.wins)], ['saved', big(c.totals.saved)], ['days', num(c.totals.days)]].map(([k, v]) => h('div', null, h('dt', null, T(`meta.stat.${k}`)), h('dd', null, v)))));
      const ranks = Panel({ title: T('meta.career.ladder'), class: 'ladder-panel' }, h('ol', { class: 'ladder' }, ladder().map(({ rank, items }) => h('li', { class: [rank < p.rank && 'is-past', rank === p.rank && 'is-now'], 'aria-current': rank === p.rank ? 'step' : undefined }, insignia(rank, { size: 44 }), h('div', null, h('b', null, rankName(rank)), h('span', { class: 'mono muted' }, T('meta.xp', { n: fmtNum(RANK_XP[rank - 1]) }))), h('ul', null, items.map((u) => h('li', null, icon(UNLOCK_ICON[u.kind]), h('span', null, unlockName(app, u)))))))));
      const perks = Panel({ title: T('meta.career.perks'), class: 'perk-panel' }, h('p', { class: 'muted' }, slots ? T('meta.career.perksHint', { n: eq.length, max: slots }) : T('meta.career.noSlots')), h('div', { class: 'perk-grid' }, Object.keys(UNLOCK_RANK.perk).map((id) => { const open = meta.isUnlocked('perk', id); const on = eq.includes(id); return h('button', { type: 'button', class: ['perk', !open && 'is-locked'], 'aria-pressed': String(on), 'aria-disabled': !open || !slots ? 'true' : undefined, on: { click: () => { if (!open || !slots) { uiSound('ui.error'); return; } if (!on && eq.length >= slots) { uiSound('ui.error'); app.ui.toasts.show({ tone: 'info', title: T('meta.career.slotsFull') }); return; } uiSound('ui.click'); meta.setPerks(on ? eq.filter((x) => x !== id) : [...eq, id]); draw(); } } }, icon(open ? (on ? 'starFilled' : 'star') : 'lock'), h('span', null, h('b', null, T(`sim.perk.${id}.name`)), h('small', null, open ? T(`sim.perk.${id}.desc`) : T(() => t('meta.career.reachRank', { rank: t(`meta.rank.${UNLOCK_RANK.perk[id]}`) }))))); })));
      const themes = Panel({ title: T('meta.career.themes'), class: 'theme-panel' }, h('div', { class: 'theme-row', role: 'radiogroup', 'aria-label': T('meta.career.themes') }, THEMES.map((id) => { const open = meta.isUnlocked('theme', id); return h('button', { type: 'button', role: 'radio', 'aria-checked': String(c.theme === id), 'aria-disabled': open ? undefined : 'true', class: ['theme', `theme-${id}`, !open && 'is-locked'], on: { click: () => { if (!open) { uiSound('ui.error'); return; } uiSound('ui.click'); meta.setTheme(id); draw(); } } }, h('i', { 'aria-hidden': 'true' }), h('span', null, T(`meta.theme.${id}`), open ? null : h('small', null, id === 'ember' ? T('meta.theme.emberHow') : T(() => t('meta.career.reachRank', { rank: t(`meta.rank.${UNLOCK_RANK.theme[id]}`) }))))); })));
      const keep = el.querySelector('.ladder')?.scrollTop; clear(el).append(card, ranks.el, h('div', { class: 'service-right' }, ...[perks.el, themes.el, memePanel()].filter(Boolean))); const lad = el.querySelector('.ladder'); if (keep !== undefined) lad.scrollTop = keep; else requestAnimationFrame(() => { const now = lad.querySelector('.is-now'); if (now) lad.scrollTop = now.offsetTop - 60; });
    };
    // meme mode: plainly labelled, off until somebody turns it on
    function memePanel() {
      const mm = meta.meme; if (!mm?.unlocked()) return null; const on = mm.enabled(); const key = mm.descriptor();
      const b = h('button', { type: 'button', class: 'm-switch', role: 'switch', 'aria-checked': String(on), on: { click: () => { mm.set(!mm.enabled()); uiSound(mm.enabled() ? 'ui.toggle' : 'ui.click'); draw(); el.querySelector('.m-switch')?.focus(); } } }, h('i', { 'aria-hidden': 'true' }), h('b', null, T('meta.meme.name')));
      return h('section', { class: ['panel', 'm-meme-panel', on && 'is-on'] }, h('div', { class: 'm-meme-head' }, b, memeBadge()), h('p', null, T(key.descKey && hasKey(key.descKey) ? key.descKey : 'meta.meme.desc')), h('p', { class: 'muted' }, T('meta.meme.rules')));
    }
    draw(); return el;
  }
  // ---- achievements
  function achievements() {
    const c = m(); const got = ACHIEVEMENTS.filter((a) => c.ach[a.id]).length; const out = h('div', { class: 'ach-groups' }); const streak = streaks(c.daily, isoOf()).best; let f = 'all'; let cat = 'all';
    const card = (a) => {
      const on = !!c.ach[a.id]; const hide = a.secret && !on; const p = on || hide ? null : progressOf(a.id, c, { streak });
      return h('li', { class: ['ach', `tier-${a.tier}`, on ? 'is-on' : 'is-off'] }, h('span', { class: 'ach-disc' }, icon(hide ? 'lock' : a.icon)), h('div', null, h('b', null, hide ? T('meta.ach.secret') : T(`meta.ach.n.${a.id}`)), h('p', null, hide ? T('meta.ach.secretHint') : T(`meta.ach.d.${a.id}`)), p ? h('span', { class: 'ach-prog' }, ProgressBar({ value: p.frac, label: T(`meta.ach.n.${a.id}`), tone: 'amber' }), h('span', { class: 'num' }, T('meta.near.career', { a: big(p.have), b: big(p.need) }))) : null,
        h('span', { class: 'ach-meta' }, T(`meta.ach.tier${a.tier}`), on && c.ach[a.id] > 1 ? [' · ', localDate(c.ach[a.id])] : null)));
    };
    const draw = () => { const groups = CATEGORIES.filter((k) => cat === 'all' || cat === k).map((k) => [k, ACHIEVEMENTS.filter((a) => categoryOf(a.id) === k)]); const parts = groups.map(([k, all]) => { const hits = all.filter((a) => f === 'all' || (f === 'earned') === !!c.ach[a.id]); return hits.length ? h('section', null, h('h2', { class: 'section-title' }, T(`meta.cat.${k}`), h('small', { class: 'num' }, `${fmtNum(all.filter((a) => c.ach[a.id]).length)} / ${fmtNum(all.length)}`)), h('ul', { class: 'ach-grid' }, hits.map(card))) : null; }).filter(Boolean); clear(out).append(...(parts.length ? parts : [h('p', { class: 'muted' }, T('meta.ach.noneHere'))])); };
    const seg = Segmented({ label: T('meta.ach.filter'), value: 'all', class: 'segmented-sm', onChange: (v) => { f = v; draw(); }, options: ['all', 'earned', 'open'].map((v) => ({ value: v, label: T(`meta.ach.${v}`) })) }); const sel = Select({ label: T('meta.ach.category'), value: 'all', onChange: (v) => { cat = v; draw(); }, options: [{ value: 'all', label: T('meta.ach.allCats') }, ...CATEGORIES.map((k) => ({ value: k, label: T(`meta.cat.${k}`) }))] }); draw();
    return h('div', { class: 'ach-screen' }, h('div', { class: 'meta-bar' }, h('b', null, T('meta.ach.progress', { n: fmtNum(got), max: fmtNum(ACHIEVEMENTS.length) })), ProgressBar({ value: got / ACHIEVEMENTS.length, label: T('meta.tab.ach'), tone: 'amber' }), sel, seg), h('p', { class: 'muted ach-rule' }, T('meta.ach.rule')), out);
  }
  // ---- endings
  function endings() {
    const c = m(); const n = GLOBAL_ENDINGS.filter((id) => c.endings[id]).length; const others = Object.keys(c.endings).filter((id) => !GLOBAL_ENDINGS.includes(id)); const E = app.sim?.ENDINGS ?? {};
    const card = (id) => { const e = c.endings[id]; const runs = c.runs.filter((r) => r.end === id); const best = Math.max(0, ...runs.map((r) => r.score)); return h('li', { class: ['m-end-card', e ? `tone-${E[id]?.tone ?? runs[0]?.tone ?? 'grim'}` : 'is-unseen'] }, h('span', { class: 'end-art', 'aria-hidden': 'true' }, endingArt(id)), h('b', null, e ? endingName(app, id, { tone: runs[0]?.tone }) : T('meta.end.unseen')), h('p', null, e ? T(() => `${t('meta.end.count', { n: fmtNum(e.n) })} · ${t('meta.stat.best')} ${fmtNum(best)}`) : E[id]?.hintKey ? T(E[id].hintKey) : ''), e && app.cine?.has?.(`ending:${id}`) && GLOBAL_ENDINGS.includes(id) ? Button({ label: T('meta.end.replay'), size: 'sm', variant: 'ghost', icon: 'play', onClick: () => app.cine.play(`ending:${id}`, { restoreCamera: true }) }) : null); };
    return h('div', { class: 'end-screen' }, h('div', { class: 'meta-bar' }, h('b', null, T('meta.end.progress', { n: fmtNum(n), max: fmtNum(GLOBAL_ENDINGS.length) })), ProgressBar({ value: n / GLOBAL_ENDINGS.length, label: T('meta.tab.endings') })), h('ul', { class: 'end-grid' }, GLOBAL_ENDINGS.map(card)), others.length ? [h('h2', { class: 'section-title' }, T('meta.end.other')), h('ul', { class: 'end-grid' }, others.map(card))] : null);
  }
  // ---- statistics
  function stats() {
    const c = m(); const x = c.totals; if (!x.runs) return { el: h('div', { class: 'stats-screen' }, empty(app), careerFilePanel(app, meta, () => { tabs.select('service'); })) }; const inner = createScope();
    const tile = (k, v) => h('div', { class: 'panel stat-tile' }, h('span', null, T(`meta.stat.${k}`)), h('b', null, v)); const serious = c.runs.filter((r) => !r.meme); const recent = serious.slice(-40); const by = {}; for (const r of serious) { const b = (by[r.sc] ??= { n: 0, w: 0, best: 0 }); b.n++; b.w += r.won; b.best = Math.max(b.best, r.score); }
    const chart = recent.length > 1 ? inner.use(LineChart({ label: T('meta.stat.scores'), height: 230, yMin: 0, yMax: 100, x0: x.runs - recent.length + 1, formatX: (i) => t('meta.stat.op', { n: fmtNum(i) }), formatY: (v) => fmtNum(Math.round(v)), series: [{ id: 's', label: T('meta.aar.score', { n: '' }), data: recent.map((r) => r.score), color: '--chart-1', area: true }] })) : null;
    return { el: h('div', { class: 'stats-screen' }, h('div', { class: 'stat-tiles' }, tile('runs', num(x.runs)), tile('winrate', T(() => fmtPct(x.wins / x.runs))), tile('saved', big(x.saved)), tile('lost', big(x.deaths)), tile('days', num(x.days)), tile('detect', x.detectN ? T(() => fmtNum(x.detectSum / x.detectN, 1)) : '—'), tile('best', num(x.best)), tile('orders', num(x.actions)), tile('cases', num(c.cases.length)), tile('goals', num(c.goals.done)), tile('ach', num(Object.keys(c.ach).length)), tile('codex', num(Object.keys(c.dex).length))), chart && h('section', { class: 'panel rv-chart' }, h('h2', { class: 'chart-title' }, T('meta.stat.scores')), chart.el),
      Panel({ title: T('meta.stat.byScenario') }, table([T('meta.stat.scenario'), T('meta.stat.runs'), T('meta.stat.wins'), T('meta.stat.best')], Object.entries(by).sort((a, b) => b[1].n - a[1].n).map(([id, b]) => [scName(app, id), num(b.n), num(b.w), num(b.best)]))), careerFilePanel(app, meta, () => { tabs.select('service'); })), destroy: () => inner.destroy() };
  }
  const table = (head, rows) => h('table', { class: 'meta-table' }, h('thead', null, h('tr', null, head.map((x, i) => h('th', { scope: 'col', class: i ? 'n' : '' }, x)))), h('tbody', null, rows.map((r) => h('tr', null, r.map((x, i) => h(i ? 'td' : 'th', { scope: i ? undefined : 'row', class: i ? 'n' : '' }, x))))));
  // ---- leaderboard
  function board() {
    const c = m(); if (!c.runs.length) return empty(app); const latest = c.runs[c.runs.length - 1]; let sc = latest.sc; let df = latest.diff; const out = h('div'); const scs = [...new Set([...app.catalogs.scenarios.map((s) => s.id), ...c.runs.map((r) => r.sc)])];
    const draw = () => { const rows = c.runs.filter((r) => !r.meme && r.sc === sc && r.diff === df).sort((a, b) => b.score - a.score || b.saved - a.saved).slice(0, 10); clear(out).append(rows.length ? table(['rank', 'score', 'ending', 'days', 'saved', 'date'].map((k) => T(`meta.board.${k}`)), rows.map((r, i) => [num(i + 1), h('span', { class: 'board-score' }, gradeStamp(r.grade, 'm-grade-sm'), num(r.score)), endingName(app, r.end, { tone: r.tone }), num(r.days), big(Math.max(0, r.saved)), localDate(r.t)])) : h('p', { class: 'muted' }, T('meta.board.none'))); };
    const a = Select({ label: T('meta.board.scenario'), value: sc, onChange: (v) => { sc = v; draw(); }, options: scs.map((id) => ({ value: id, label: scName(app, id) })) }); const b = Segmented({ label: T('meta.board.diff'), class: 'segmented-sm', value: df, onChange: (v) => { df = v; draw(); }, options: app.catalogs.difficulties.map((d) => ({ value: d.id, label: diffName(app, d.id) })) }); draw();
    return h('div', { class: 'board-screen' }, h('div', { class: 'meta-bar' }, a, b, h('span', { class: 'muted' }, T('meta.board.local'))), h('section', { class: 'panel panel-pad' }, out));
  }
  const defs = [['service', 'award', service], ['abil', 'target', () => abilitiesTab(app, meta)], ['ach', 'star', achievements], ['endings', 'film', endings], ['stats', 'chart', stats], ['board', 'bars', board], ['log', 'book', () => missionsTab(app, meta)], ['theatre', 'film', () => theatrePanel(app, meta)]];
  tabs = scope.use(Tabs({ label: T('meta.title.career'), class: 'career-tabs', active: params?.tab ?? 'service', tabs: defs.map(([id, ic, render]) => ({ id, icon: ic, label: T(`meta.tab.${id}`), render })) }));
  return { el: Page({ app, title: T('meta.title.career'), kicker: T('meta.career.kicker'), class: 'page-career', footer: tipLine(meta) }, tabs).el, destroy: () => scope.destroy() };
}

/** Each ending has its own small emblem; unseen ones are drawn as a silhouette by CSS. */
const ART = {
  forgotten: 'M10 40h44M18 40c2-9 6-14 14-14s12 5 14 14M32 26v-8M28 18h8', eradicated: 'M12 32h12M40 32h12M24 24l16 16M40 24 24 40M12 26v12M52 26v12', hard_won: 'M18 48V22h28v26M18 34h28M26 22v-6h12v6M32 26v5M29.500 28.500h5', pyrrhic: 'M12 46h40M16 46V26h8v20M28 46V18h8v28M40 46V34h8v12M14 16l36 0', coexistence: 'M24 32a8 8 0 1 0 0 .1M56 32a8 8 0 1 0 0 .1M24 32h16', vaccine_apartheid: 'M32 12v40M12 44h14M38 44h14M15 44V20h8v24M41 44v-6h8v6',
  iron_fist: 'M20 30h24v18H20zM25 30v-6c0-10 14-10 14 0v6M32 36v6', fractured: 'M32 12a20 20 0 1 0 0 40 20 20 0 0 0 0-40M32 12l-5 12 8 6-7 9 6 13', vindicated: 'M14 26l18-10 18 10M18 28v18M46 28v18M12 48h40M26 38l5 5 9-11', dismissed: 'M22 14v24h20M22 38v12M42 38v12M22 26h12', treadmill: 'M48 24a18 18 0 1 0 2 12M48 14v10H38', stalemate: 'M18 16v32M26 16v32M34 16v32M42 16v32M12 40l38-16', economic_ruin: 'M10 18l14 12 8-6 20 22M52 46v-10M52 46H42', system_collapse: 'M12 24v24M12 38h40v10M52 38c0-8-6-10-14-10H22v10M44 12l-6 8h8l-6 8', catastrophe: 'M32 14v22M26 20c0-8 12-8 12 0M22 52h20M26 36h12l3 16H23z',
};
const NS = 'http://www.w3.org/2000/svg';
function endingArt(id) { const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 64 64'); const p = document.createElementNS(NS, 'path'); p.setAttribute('d', ART[id] ?? 'M32 12a20 20 0 1 0 0 40 20 20 0 0 0 0-40M32 24v10M32 40v1'); s.append(p); return s; }

/** One line of wisdom, or of something like it. Changes when it is clicked. */
function tipLine(meta) { if (!meta.tip) return ''; let x = meta.tip(); const txt = h('span', null, T(() => t(x.key))); return h('button', { type: 'button', class: 'm-tip-line', on: { click: () => { x = meta.tip(); txt.textContent = t(x.key); } } }, icon('info'), txt); }

export function DailyScreen(app, params, meta) {
  let busy = false; let turned = false;
  /** Midnight UTC has passed while the page was open: put up the new day's card. */
  const turn = () => { if (turned) return; turned = true; app.ui.toasts.show({ tone: 'info', icon: 'calendar', title: T('ui.new.newDay'), message: T('ui.new.newDayHint', { date: isoOf() }) }); app.ui.router.go('daily', params, { replace: true }); };
  const scope = createScope(); const today = isoOf(); const ch = challengeFor(today, app.catalogs); const c = meta.career(); const mine = c.daily[today]; const st = streaks(c.daily, today); let doc = app.catalogs.doctrines.find((d) => meta.isUnlocked('doctrine', d.id))?.id;
  const left = h('b', { class: 'mono' }); const clock = () => { if (!busy && isoOf() !== today) { turn(); return; } const n = new Date(); const s = 86400 - (n.getUTCHours() * 3600 + n.getUTCMinutes() * 60 + n.getUTCSeconds()); left.textContent = t('meta.daily.resets', { h: Math.floor(s / 3600), m: Math.floor((s % 3600) / 60) }); }; clock(); const timer = setInterval(clock, 20000); scope.add(() => clearInterval(timer));
  const pick = Select({ label: T('meta.daily.doctrine'), value: doc, onChange: (v) => { doc = v; }, options: app.catalogs.doctrines.filter((d) => meta.isUnlocked('doctrine', d.id)).map((d) => ({ value: d.id, label: docName(app, d.id) })) });
  const start = Button({ label: T('meta.daily.start'), icon: 'play', variant: 'primary', size: 'lg', onClick: async () => { if (busy) return; if (isoOf() !== today) { turn(); return; } busy = true; start.setDisabled(true); await app.startGame({ config: { seed: ch.seed, scenarioId: ch.scenarioId, difficulty: ch.difficulty, doctrine: doc, daily: true, commander: app.profile.get('commander', '') } }); busy = false; start.setDisabled(false); }, attrs: { 'data-autofocus': '' } });
  const cells = Array.from({ length: 28 }, (_, i) => { const iso = isoOf(Date.now() - (27 - i) * 86400000); const d = c.daily[iso]; return h('li', { class: ['day-cell', d && `is-done day-${d.grade}`, iso === today && 'is-today'] }, h('span', { class: 'day-n' }, iso.slice(8)), h('b', { 'aria-hidden': 'true' }, d ? d.grade : '·'), h('span', { class: 'sr-only' }, d ? `${iso}: ${d.grade}, ${d.score}` : T(() => `${iso}: ${t('meta.daily.missed')}`)), d?.oath ? h('i', { title: T('meta.daily.oathKept') }) : null); });
  const tile = (k, v) => h('div', { class: 'panel stat-tile' }, h('span', null, T(`meta.daily.${k}`)), h('b', null, num(v))); const all = Object.values(c.daily);
  const body = h('div', { class: 'daily-screen' }, h('section', { class: 'panel daily-hero' }, h('p', { class: 'kicker' }, T('meta.daily.kicker', { date: today })), h('p', { class: 'daily-code' }, T('meta.code.label'), h('b', null, T(() => t('meta.code.form', { a: t(`meta.code.a${ch.code.a}`), b: t(`meta.code.b${ch.code.b}`) }))), meta.meme?.isMemeDay(today) ? memeBadge() : null), meta.meme?.isMemeDay(today) ? h('p', { class: 'm-meme-note' }, T('meta.meme.dailyNote')) : null, h('h2', null, scName(app, ch.scenarioId)), h('p', { class: 'daily-diff' }, diffName(app, ch.difficulty), h('span', { class: 'mono' }, ch.seed)), h('p', { class: 'daily-lead' }, T('meta.daily.lead')), h('div', { class: 'oath' }, icon('handshake'), h('div', null, h('span', { class: 'kicker' }, T('meta.daily.oath')), h('b', null, T(`meta.oath.${ch.oath}`)), h('p', { class: 'muted' }, T('meta.daily.oathBonus', { n: fmtNum(150) })))), mine ? h('p', { class: 'daily-mine' }, icon('check'), T('meta.daily.today', { score: fmtNum(mine.score), grade: mine.grade })) : null, h('div', { class: 'daily-go' }, h('label', null, h('span', null, T('meta.daily.doctrine')), pick.el), start.el), left),
    h('div', { class: 'daily-right' }, h('div', { class: 'stat-tiles' }, tile('streak', st.now), tile('bestStreak', st.best), tile('done', all.length), tile('best', Math.max(0, ...all.map((d) => d.score)))), Panel({ title: T('meta.daily.history') }, h('ol', { class: 'day-grid' }, cells))));
  return { el: Page({ app, title: T('meta.title.daily'), class: 'page-daily' }, body).el, destroy: () => scope.destroy() };
}
