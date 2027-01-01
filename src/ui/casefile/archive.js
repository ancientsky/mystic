// The archive: shelves of case files over the live globe. Hovering or focusing a file turns the world to where it happened.
import { h, T, createScope, announce } from '../kit/dom.js';
import { Button, Segmented, Select, Stars, TextField } from '../kit/controls.js';
import { icon } from '../kit/icons.js';
import { uiSound } from '../kit/sound.js';
import { Page } from '../screens/chrome.js';
import { fmtNum, onLangChange, tl } from '../../i18n/index.js';
import { endingsOf, restoreRun } from '../../casefile/engine.js';
import { createProgress } from '../../casefile/progress.js';
import { loadLibrary, SHELVES } from '../../casefile/library.js';
import { L, C, tc, eraOf } from './text.js';
import { leaseCamera } from './stage.js';
import { seenList } from '../../campaign/shared.js';

const memory = { shelf: 'all', status: 'any', sort: 'shelf', query: '', focus: null };
const SEARCH = (cf) => [cf.title, cf.subtitle, cf.era.place, cf.teaser].flatMap((o) => (o ? [o.zh, o.en, o.ja] : [])).concat(cf.tags, String(cf.era.year)).join(' ').toLowerCase();

/** Resolves when the player leaves the archive. */
export function showArchive(app, { focus } = {}) {
  if (focus) memory.focus = focus;
  const { router } = app.ui; if (!router.has('archive')) router.register('archive', ArchiveScreen);
  return new Promise((resolve) => { router.go('archive', { onClosed: resolve }); });
}

function ArchiveScreen(app, params) {
  const scope = createScope(); const progress = createProgress(app.profile); const release = leaseCamera(app); scope.add(release);
  let lib = null; let snap = progress.read(); let selected = null; let gone = false; let flyTimer = 0; let pickTimer = 0; scope.add(() => { clearTimeout(flyTimer); clearTimeout(pickTimer); });
  const locked = (c) => c.shelf === 'mystery' && !snap.unlocked.includes(c.cf.id);
  // Chapters of 「未明」 read differently under each of its eight truths. Only truths the player has already had revealed are named.
  const versions = new Map(); let truths = null; let waiting = seenList(app, 'unknown').length > 0;   // waiting: a version will be named as soon as the truths are here
  const forks = (c) => c.shelf === 'mystery' && Object.hasOwn(c.cf.vars ?? {}, 'pkg.a') && JSON.stringify(c.cf.nodes).includes('"pkg.');
  const metTruths = () => (truths ? seenList(app, 'unknown').filter((id) => truths.PACKAGE_BY_ID[id]) : []);
  const versionOf = (c) => { const met = metTruths(); const run = snap.runs[c.cf.id]?.init; const open = run && met.find((id) => run[`pkg.${id}`] === 1); return versions.get(c.cf.id) ?? open ?? met.at(-1) ?? null; };
  function versionRow(c, running) {
    if (!forks(c) || waiting) return null; const met = metTruths(); const at = versionOf(c);
    if (!at) return h('p', { class: 'arc-version' }, C('arc.versionStock'));
    const name = (id) => T(() => tl(truths.PACKAGE_BY_ID[id].name));
    return h('div', { class: 'arc-version' }, met.length > 1 && !running ? Select({ label: C('arc.version'), value: at, options: met.map((id) => ({ value: id, label: name(id) })), onChange: (v) => { versions.set(c.cf.id, v); } }) : h('p', null, C('arc.version'), ' ', h('b', null, name(at))), h('p', { class: 'muted' }, C('arc.versionNote')));
  }
  const statusOf = (c) => (snap.runs[c.cf.id] ? 'open' : snap.cases[c.cf.id]?.plays ? 'done' : 'new');
  const list = h('div', { class: 'arc-list' }, h('p', { class: 'arc-none' }, C('arc.loading'))); const dossier = h('section', { class: ['arc-dossier', 'panel'], 'aria-live': 'polite', hidden: true });
  const count = h('span', { class: 'arc-count num' });
  const search = TextField({ label: C('arc.search'), value: memory.query, maxLength: 40, onInput: (v) => { memory.query = v; fill(); }, attrs: { type: 'search', placeholder: C('arc.search') } });
  const shelfTabs = h('div', { class: 'arc-tabs' }); const options = (group, keys) => keys.map((k) => ({ value: k, label: C(`arc.${group}.${k}`) }));
  const status = scope.use(Segmented({ label: C('arc.status'), class: 'segmented-sm', value: memory.status, options: options('status', ['any', 'new', 'open', 'done']), onChange: (v) => { memory.status = v; fill(); } }));
  const sort = Select({ label: C('arc.sort'), value: memory.sort, options: options('sort', ['shelf', 'easy', 'short']), onChange: (v) => { memory.sort = v; fill(); } });
  const page = Page({ app, title: C('arc.title'), kicker: C('arc.kicker'), class: 'page-archive', onBack: () => { if (router.canGoBack()) router.back(); else router.hide(); } },
    h('div', { class: 'arc-main' }, shelfTabs, h('div', { class: 'arc-filters' }, search, status, sort, count), list), dossier);
  const { router } = app.ui;

  let seg = null;
  function tabs() {
    seg?.destroy(); const n = (s) => (s === 'all' ? lib.cases : lib.cases.filter((c) => c.shelf === s)).length;
    seg = Segmented({ label: C('arc.title'), value: memory.shelf, onChange: (v) => { memory.shelf = v; fill(); }, options: ['all', ...SHELVES].map((s) => ({ value: s, label: T(() => `${tc(s === 'all' ? 'arc.all' : `arc.shelf.${s}`)}  ${fmtNum(n(s))}`) })) });
    shelfTabs.replaceChildren(seg.el);
  }
  function fill() {
    if (!lib) return; const q = memory.query.trim().toLowerCase();
    const hits = lib.cases.filter((c) => (memory.shelf === 'all' || c.shelf === memory.shelf) && (memory.status === 'any' || statusOf(c) === memory.status) && (!q || (!locked(c) && SEARCH(c.cf).includes(q))));
    if (memory.sort === 'easy') hits.sort((a, b) => a.cf.difficulty - b.cf.difficulty || a.cf.minutes - b.cf.minutes); else if (memory.sort === 'short') hits.sort((a, b) => a.cf.minutes - b.cf.minutes);
    count.replaceChildren(h('span', null, C('arc.count', { n: hits.length })));
    const grouped = memory.sort === 'shelf'; const groups = grouped ? SHELVES.map((s) => [s, hits.filter((c) => c.shelf === s)]).filter(([, l]) => l.length) : [[null, hits]];
    list.replaceChildren(...(hits.length ? groups.map(([s, l]) => h('section', { class: 'arc-shelf' }, s && h('h2', null, C(`arc.shelf.${s}`)), h('div', { class: 'arc-grid' }, l.map(card)))) : [h('p', { class: 'arc-none' }, C(q || memory.status !== 'any' ? 'arc.none' : 'arc.emptyShelf'))]),
      lib.errors.length ? h('p', { class: 'arc-none' }, C('arc.packMissing')) : '');
    if (!hits.some((c) => c.cf.id === selected?.cf.id)) select(hits.find((c) => !locked(c)) ?? hits[0] ?? null); else mark();
  }
  const dots = (c, big) => { const got = snap.cases[c.cf.id]?.endings ?? []; const all = endingsOf(c.cf); return h('span', { class: ['arc-dots', big && 'is-big'], role: 'img', 'aria-label': C('arc.endings', { n: all.filter((e) => got.includes(e.id)).length, m: all.length }) }, all.map((e) => h('i', { class: got.includes(e.id) && `is-${e.tone}` }))); };
  function card(c) {
    const { cf } = c; const shut = locked(c); const best = snap.cases[cf.id]?.best; const st = statusOf(c);
    return h('button', { type: 'button', class: ['arc-card', `cf-era-${eraOf(cf.era.year)}`, shut && 'is-locked'], dataset: { id: cf.id }, on: { pointerenter: (ev) => { if (ev.pointerType !== 'touch') { clearTimeout(pickTimer); pickTimer = setTimeout(() => select(c), 90); uiSound('ui.hover'); } }, pointerleave: () => clearTimeout(pickTimer), focus: (ev) => { if (ev.target.matches(':focus-visible')) select(c); }, click: () => { clearTimeout(pickTimer); if (selected === c && !shut) open(c, false); else { uiSound(shut ? 'ui.error' : 'ui.click'); select(c); } } } },
      h('span', { class: 'arc-spine' }, h('b', null, shut ? icon('lock') : String(cf.era.year))),
      h('span', { class: 'arc-text' }, h('span', { class: 'arc-title' }, shut ? C('arc.lockedTitle') : L(cf.title)), h('span', { class: 'arc-place' }, shut ? '— — —' : L(cf.era.place)), !shut && h('span', { class: 'arc-meta' }, Stars(cf.difficulty), h('span', null, C('arc.minutes', { n: cf.minutes })), dots(c))),
      best ? h('span', { class: ['arc-grade', `is-${best.tone}`], role: 'img', 'aria-label': T(() => `${tc('arc.best')} ${best.grade}`) }, best.grade) : st === 'open' ? h('span', { class: 'arc-open' }, icon('play'), h('span', { class: 'sr-only' }, C('arc.status.open'))) : null);
  }
  const mark = () => { for (const b of list.querySelectorAll('.arc-card')) b.toggleAttribute('data-on', b.dataset.id === selected?.cf.id); };
  function select(c) {
    const same = selected === c; selected = c; memory.focus = c?.cf.id ?? memory.focus; mark(); if (same && !dossier.hidden) return; paintDossier(); if (!c || locked(c)) return;
    clearTimeout(flyTimer); flyTimer = setTimeout(() => { if (gone) return; const { lat, lon } = c.cf.era; app.renderer.flyTo?.({ lat, lon, distance: 2.15, tilt: 14, seconds: app.settings.isReducedMotion() ? 0 : 1.8 })?.then?.((ok) => { if (ok !== false && !gone && selected === c) app.renderer.spawnPulse?.({ lat, lon, kind: 'alert', scale: 0.8 }); }); }, same ? 0 : 260);
  }
  function paintDossier() {
    dossier.hidden = !selected; if (!selected) return; const { cf } = selected; const shut = locked(selected); const p = snap.cases[cf.id]; const run = !shut && snap.runs[cf.id] && restoreRun(cf, snap.runs[cf.id]); const n = endingsOf(cf);
    dossier.className = `arc-dossier panel cf-era-${eraOf(cf.era.year)}`;
    if (shut) { dossier.replaceChildren(h('div', { class: 'arc-dossier-in' }, h('h2', null, icon('lock'), ' ', C('arc.lockedTitle')), h('p', { class: 'arc-teaser' }, C('arc.lockedBody')))); return; }
    dossier.replaceChildren(h('div', { class: 'arc-dossier-in' },
      h('p', { class: 'arc-when' }, h('b', { class: 'num' }, String(cf.era.year)), h('span', null, L(cf.era.place)), h('em', null, C(cf.kind === 'historical' ? 'arc.fact' : 'arc.fiction'))),
      h('h2', null, L(cf.title)), cf.subtitle && h('p', { class: 'arc-sub' }, L(cf.subtitle)), h('p', { class: 'arc-teaser' }, L(cf.teaser)),
      h('dl', { class: 'arc-facts' }, h('div', null, h('dt', null, C('arc.youAre')), h('dd', null, L(cf.pov))), h('div', null, h('dt', null, C('arc.difficulty')), h('dd', null, Stars(cf.difficulty), h('span', null, C('arc.minutes', { n: cf.minutes })))),
        h('div', null, h('dt', null, C('arc.endingsShort')), h('dd', null, dots(selected, true), h('span', { class: 'num' }, `${n.filter((e) => p?.endings.includes(e.id)).length} / ${n.length}`))), p?.best && h('div', null, h('dt', null, C('arc.best')), h('dd', null, h('b', { class: ['arc-grade', `is-${p.best.tone}`] }, p.best.grade), h('span', null, C('arc.plays', { n: p.plays }))))),
      versionRow(selected, !!run),
      h('div', { class: 'arc-acts' }, Button({ label: C(run ? 'arc.resume' : p?.plays ? 'arc.reopen' : 'arc.open'), variant: 'primary', iconEnd: 'arrowRight', onClick: () => open(selected, false) }), run && Button({ label: C('arc.restart'), variant: 'ghost', onClick: () => open(selected, true) }))));
  }
  let playing = false;
  async function open(c, restart) {
    if (playing) return; playing = true; clearTimeout(flyTimer); if (restart) progress.clearRun(c.cf.id);
    try { const { playCaseFile } = await import('../../casefile/index.js'); const at = forks(c) ? versionOf(c) : null; await playCaseFile(app, c.cf, at ? { vars: truths.logic.packageVars(at) } : {}); } catch (e) { console.warn('[archive]', e); app.ui.toasts.show({ tone: 'critical', title: C('arc.packMissing') }); }
    playing = false; if (gone) return; snap = progress.read(); enter(); fill(); selected = null; select(c); list.querySelector(`[data-id="${CSS.escape(c.cf.id)}"]`)?.focus({ preventScroll: false });
  }
  const shift = () => { if (!gone && !playing) app.renderer.setViewOffset?.(innerWidth > 1000 ? 0.27 : 0, innerWidth > 1000 ? 0.24 : 0); };
  function enter() { app.audio.setMusicState({ mood: 'briefing', intensity: 0.25, records: true }); app.audio.setAmbience({ kind: 'space', level: 0.3 }); app.renderer.setInteractive?.(false); app.renderer.setMood?.({ grade: 'cold', amount: 0.35 }); shift(); }
  scope.add(app.bus.on('ui:resize', shift)); scope.add(onLangChange(() => { if (memory.query) fill(); }));
  scope.on(list, 'keydown', (ev) => {
    const cards = [...list.querySelectorAll('.arc-card')]; const i = cards.indexOf(ev.target.closest('.arc-card')); if (i < 0) return; const cur = cards[i].getBoundingClientRect();
    const near = (test) => cards.map((b) => [b, b.getBoundingClientRect()]).filter(([, r]) => test(r)).sort(([, a], [, b]) => Math.hypot((a.left - cur.left) * 0.4, a.top - cur.top) - Math.hypot((b.left - cur.left) * 0.4, b.top - cur.top))[0]?.[0];
    const to = { ArrowRight: () => cards[i + 1], ArrowLeft: () => cards[i - 1], ArrowDown: () => near((r) => r.top > cur.top + 4), ArrowUp: () => near((r) => r.top < cur.top - 4) }[ev.key]?.(); if (to) { ev.preventDefault(); to.focus(); to.scrollIntoView({ block: 'nearest' }); }
  });
  loadLibrary().then((r) => {
    if (gone) return; lib = r; if (r.cases.some(forks) && seenList(app, 'unknown').length) import('../../data/mystery/index.js').then((m) => { truths = m; }, () => { /* the stock version stays */ }).then(() => { waiting = false; if (!gone && selected && forks(selected)) paintDossier(); }); for (const e of r.errors) console.info(`[casefile] ${e.pack}: ${e.message}`); if (!r.cases.some((c) => c.shelf === memory.shelf)) memory.shelf = 'all'; tabs();
    selected = r.cases.find((c) => c.cf.id === memory.focus) ?? null; if (selected) { const c = selected; selected = null; select(c); } fill(); announce(`${tc('arc.title')}, ${tc('arc.count', { n: r.cases.length })}`);
  });
  return {
    el: page.el, onEnter() { enter(); setTimeout(shift, 0); },
    destroy() { gone = true; seg?.destroy(); app.renderer.setMood?.({ grade: 'neutral' }); scope.destroy(); params.onClosed?.(); },
  };
}
