// Career tabs added with the ability system: abilities, the missions log, and the service record as a file.
import { h, T, text, clear, append } from '../ui/kit/dom.js';
import { icon } from '../ui/kit/icons.js';
import { Button, Segmented, Select } from '../ui/kit/controls.js';
import { Panel } from '../ui/kit/display.js';
import { Sparkline } from '../ui/kit/chart.js';
import { uiSound } from '../ui/kit/sound.js';
import { t, tl, fmtNum } from '../i18n/index.js';
import { ABILITIES, ABILITY_ICON, breakdown, levelOf, LEVELS, speciality } from './abilities.js';
import { Radar } from './radar.js';
import { endingName, levelName, tipText } from './resultview.js';
import { modeName, MODE_ICON, loadModes } from './modes.js';
import { isoOf } from './daily.js';
import { memeBadge } from './meme.js';
import { exportCareer, importCareer, MAX_CAREER_CHARS } from './careerfile.js';
import { download } from './share.js';
import { scName, diffName, localDate, gradeStamp, empty } from './labels.js';

export const titleName = (sp) => (sp ? T(`meta.spec.${sp.id}`) : T('meta.spec.none'));

export function abilitiesTab(app, meta) {
  const m = meta.career(); const c = m.abil; if (!Object.keys(c).length) return h('div', { class: 'meta-empty' }, icon('chart'), h('h2', null, T('meta.car.noAbil')), h('p', null, T(m.runs.length ? 'meta.car.noAbilOld' : 'meta.empty.body')));
  const sp = speciality(c); let active = sp?.pair[0] ?? ABILITIES.find((id) => c[id]); const box = h('div'); const val = (k) => Object.fromEntries(ABILITIES.map((id) => [id, c[id]?.[k] ?? null])); const detail = h('div', { class: 'ab-detail', 'aria-live': 'polite' });
  const rows = h('ul', { class: 'ab-list' }, ABILITIES.map((id) => { const x = c[id]; const l = x ? levelOf(x.a, x.n) : 0; return h('li', { dataset: { id } }, h('button', { type: 'button', class: 'ab-row', on: { click: () => { active = id; uiSound('ui.click'); paint(); }, focus: () => { if (active !== id) { active = id; paint(); } } } }, icon(ABILITY_ICON[id]), h('span', { class: 'ab-n' }, h('b', null, T(`meta.abil.n.${id}`)), h('small', null, x ? levelName(l) : T('meta.abil.untested'))), h('span', { class: 'ab-spark' }, x?.h.length > 1 ? Sparkline({ data: x.h, width: 110, height: 30, label: T('meta.car.trend', { a: text(T(`meta.abil.n.${id}`)) }) }) : null), h('span', { class: 'ab-num' }, h('b', null, x ? fmtNum(Math.round(x.a)) : '—'), h('small', null, x ? T('meta.car.best', { n: fmtNum(x.b) }) : ''))));
  }));
  const paint = () => {
    append(clear(box), [Radar({ now: val('a'), then: val('b'), active, label: T('meta.tab.abil') })]); for (const li of rows.children) li.firstChild.setAttribute('aria-pressed', String(li.dataset.id === active)); const x = c[active]; const l = x ? levelOf(x.a, x.n) : 0; const next = x && l < 8 ? LEVELS[l] : null;
    append(clear(detail), [h('h3', null, icon(ABILITY_ICON[active]), T(`meta.abil.n.${active}`)), h('p', null, T(`meta.abil.d.${active}`)), x ? h('p', { class: 'ab-next' }, next == null ? T('meta.car.top') : x.a >= next ? T('meta.car.moreRuns', { l: text(levelName(l + 1)) }) : T('meta.car.toNext', { n: fmtNum(Math.ceil(next - x.a)), l: text(levelName(l + 1)) })) : null, !x || x.a < 50 ? h('p', { class: 'muted' }, tipText(active, 'effort')) : null]);
  };
  // per campaign and per difficulty
  const out = h('div', { class: 'ab-tablewrap' }); const all = [...m.runs, ...m.cases.map((x) => ({ ...x, camp: 'casefile', diff: '' }))]; const MIN = 1;
  const table = (by) => { const g = breakdown(all, by === 'mode' ? (r) => r.camp || 'global' : (r) => r.diff); const name = (k) => (by === 'mode' ? modeName(k) : diffName(app, k)); const list = Object.entries(g).filter(([, v]) => v.n >= MIN).sort((a, b) => b[1].n - a[1].n);
    append(clear(out), [list.length ? h('table', { class: 'meta-table ab-table' }, h('thead', null, h('tr', null, h('th', { scope: 'col' }, T(by === 'mode' ? 'meta.car.campaign' : 'meta.board.diff')), h('th', { scope: 'col', class: 'n' }, T('meta.stat.runs')), ABILITIES.map((id) => h('th', { scope: 'col', class: 'n', title: T(`meta.abil.n.${id}`) }, T(`meta.abil.s.${id}`))))), h('tbody', null, list.map(([k, v]) => h('tr', null, h('th', { scope: 'row' }, name(k)), h('td', { class: 'n' }, fmtNum(v.n)), ABILITIES.map((id) => { const x = v.ab[id]; return h('td', { class: ['n', x != null && (x >= 66 ? 'is-hi' : x < 34 ? 'is-lo' : '')] }, x == null ? '—' : fmtNum(Math.round(x))); }))))) : h('p', { class: 'muted' }, T('meta.car.noBreak'))]); };
  const seg = Segmented({ label: T('meta.car.break'), value: 'mode', class: 'segmented-sm', onChange: table, options: [{ value: 'mode', label: T('meta.car.campaign') }, { value: 'diff', label: T('meta.board.diff') }] }); table('mode'); paint();
  return h('div', { class: 'ab-screen' }, h('section', { class: 'panel ab-hero' }, h('p', { class: 'kicker' }, T('meta.car.spec')), h('h2', null, titleName(sp)), h('p', { class: 'ab-specd' }, sp ? T('meta.car.specFrom', { a: text(T(`meta.abil.n.${sp.pair[0]}`)), b: text(T(`meta.abil.n.${sp.pair[1]}`)) }) : T('meta.car.specHow')), box, h('p', { class: 'rs-key' }, h('i', { 'aria-hidden': 'true' }), T('meta.car.keyBest'))),
    h('section', { class: 'panel ab-right' }, rows, detail), Panel({ title: T('meta.car.break'), class: 'ab-break', actions: seg.el }, out, h('p', { class: 'muted' }, T('meta.car.how'))));
}

/** Eight small bars: what a mission tested and how it went. */
const strip = (ab) => (ab ? h('span', { class: 'ab-strip', role: 'img', 'aria-label': T(() => ABILITIES.map((id, i) => (ab[i] == null ? null : `${t(`meta.abil.n.${id}`)} ${fmtNum(ab[i])}`)).filter(Boolean).join(', ')) }, ab.map((v) => h('i', { class: v == null ? 'is-none' : v >= 66 ? 'is-hi' : v < 34 ? 'is-lo' : '', style: { '--v': String((v ?? 0) / 100) } }))) : h('span', { class: 'muted ab-strip-none' }, T('meta.log.noAbil')));

export function missionsTab(app, meta) {
  const m = meta.career(); const all = [...m.runs.map((r) => ({ ...r, k: 'run' })), ...m.cases.map((c) => ({ ...c, k: 'case' }))].sort((a, b) => b.t - a.t); if (!all.length) return empty(app);
  const modeFor = (r) => (r.meme ? 'meme' : r.k === 'case' ? 'casefile' : r.camp || 'global'); const modes = [...new Set(all.map(modeFor))]; const list = h('ol', { class: 'm-log-list' }); let titles = null; let show = 40; let mode = 'all';
  const reelFor = (r) => m.reels.find((x) => x.sc === r.sc && x.end === r.end && x.days === r.days && Math.abs(x.t - r.t) < 6e5);
  const row = (r) => {
    const reel = r.k === 'run' ? reelFor(r) : null; const cf = r.k === 'case' ? titles?.get(r.id) : null; const md = modeFor(r); const canReplay = r.k === 'run' && !r.meme && app.catalogs.scenarios.some((s) => s.id === r.sc) && r.mode === 'global' && (!r.camp || r.camp === 'global');
    return h('li', { class: `tone-line tone-${r.tone}` }, gradeStamp(r.grade, 'm-grade-sm'), h('div', null, h('b', null, r.k === 'case' ? (cf ? T(() => tl(cf.title)) : T('meta.mode.casefile')) : endingName(app, r.end, { tone: r.tone }), r.meme ? memeBadge() : null),
      h('p', { class: 'log-what' }, icon(MODE_ICON[r.daily ? 'daily' : md] ?? 'flag'), h('span', null, r.k === 'case' ? T(() => `${text(localDate(r.t))}  ·  ${t('meta.mode.casefile')}  ·  ${t('meta.log.casePct', { p: fmtNum(Math.round(r.pct * 100)) })}`) : T(() => [text(localDate(r.t)), r.daily ? t('meta.mode.daily') : text(modeName(md === 'meme' ? r.camp || 'global' : md)), md === 'global' || md === 'taiwan' ? text(scName(app, r.sc)) : null, text(diffName(app, r.diff))].filter(Boolean).join('  ·  ')))),
      r.k === 'case' ? null : h('p', { class: 'muted' }, T(() => t(r.saved > 0 ? 'meta.log.body' : 'meta.log.bodyLost', { days: fmtNum(r.days), deaths: fmtNum(r.dead), saved: fmtNum(Math.max(0, r.saved)) }))), r.meme ? null : strip(r.ab)),
      h('div', { class: 'log-side' }, h('span', { class: 'mono' }, r.k === 'case' ? '' : T('meta.aar.score', { n: fmtNum(Math.round(r.score)) })), reel && app.cine?.has?.('recap') ? Button({ label: T('meta.aar.trailer'), size: 'sm', variant: 'ghost', icon: 'film', onClick: () => app.cine.play('recap', { reel, manual: true }) }) : null,
        canReplay ? Button({ label: T('meta.log.replay'), size: 'sm', variant: 'ghost', icon: 'refresh', onClick: () => app.startGame({ config: { seed: r.seed, scenarioId: r.sc, doctrine: r.doc, difficulty: r.diff, commander: app.profile.get('commander', '') } }) }) : null));
  };
  const moreBtn = Button({ label: T('meta.log.more'), variant: 'ghost', onClick: () => { const at = list.children.length; show += 40; draw(); const next = list.children[at]; if (next) { next.tabIndex = -1; next.focus(); } } }); const draw = () => { const hits = all.filter((r) => mode === 'all' || modeFor(r) === mode); append(clear(list), hits.slice(0, show).map(row)); moreBtn.el.hidden = hits.length <= show; }; draw();
  loadModes(modes).then(draw); if (m.cases.length) import('../casefile/library.js').then((l) => l.loadLibrary()).then((lib) => { titles = new Map(lib.cases.map((c) => [c.cf.id, c.cf])); draw(); }).catch(() => {});
  const pick = modes.length > 1 ? Select({ label: T('meta.log.filter'), value: 'all', onChange: (v) => { mode = v; show = 40; draw(); }, options: [{ value: 'all', label: T('meta.ach.all') }, ...modes.map((x) => ({ value: x, label: x === 'meme' ? T('meta.meme.name') : modeName(x) }))] }) : null;
  return h('div', null, h('div', { class: 'meta-bar' }, h('b', null, T('meta.log.total', { n: fmtNum(m.totals.runs + (m.totals.memeRuns ?? 0) + m.cases.length) })), pick), list, h('div', { class: 'log-more' }, moreBtn));
}

/** Export and import of the whole service record. */
export function careerFilePanel(app, meta, redraw) {
  const say = (tone, key, p) => app.ui.toasts.show({ tone, title: T(key, p) });
  const input = h('input', { type: 'file', accept: '.json,application/json', class: 'sr-only', tabIndex: -1, 'aria-hidden': 'true', on: { change: async () => {
    const f = input.files?.[0]; input.value = ''; if (!f) return; let next; try { if (f.size > MAX_CAREER_CHARS * 4) throw Object.assign(new Error('too_large'), { code: 'too_large' }); next = importCareer(await f.text()); } catch (e) { const code = ['too_large', 'newer', 'empty'].includes(e?.code) ? e.code : 'bad'; say('warning', `meta.file.${code}`); return; }
    if (await app.ui.confirm({ title: T('meta.file.askTitle'), message: T('meta.file.ask', { a: fmtNum(next.totals.runs), b: fmtNum(meta.career().totals.runs) }), confirmLabel: T('meta.file.replace'), danger: true })) { meta.replaceCareer(next); say('success', 'meta.file.done'); redraw(); }
  } } });
  return Panel({ title: T('meta.file.title'), class: 'career-file' }, h('p', { class: 'muted' }, T('meta.file.body')), h('div', { class: 'file-acts' }, Button({ label: T('meta.file.export'), icon: 'download', onClick: () => { try { download(new Blob([exportCareer(meta.career())], { type: 'application/json' }), `mystic-career-${isoOf()}.json`); say('success', 'meta.file.saved'); } catch { say('warning', 'meta.aar.exportFail'); } } }), Button({ label: T('meta.file.import'), icon: 'folder', variant: 'ghost', onClick: () => input.click() }), input));
}
