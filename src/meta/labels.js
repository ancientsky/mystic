// Names shared by the career and review screens. Everything returns live T() text or plain strings.
import { h, T, text, isT } from '../ui/kit/dom.js';
import { icon } from '../ui/kit/icons.js';
import { nameById } from '../ui/screens/catalog.js';
import { t, tl, hasKey, fmtNum, getLangInfo } from '../i18n/index.js';

export const scName = (app, id) => { const v = nameById(app.catalogs, 'sc', id); if (isT(v)) return v; const s = app.sim?.SCENARIOS?.[id]; return s?.title ? T(() => tl(s.title)) : v; };
export const docName = (app, id) => nameById(app.catalogs, 'doc', id);
export const diffName = (app, id) => nameById(app.catalogs, 'diff', id);
export const endingTitle = (app, id, s) => (s?.title ? T(() => tl(s.title)) : s?.titleKey ? T(s.titleKey) : app.sim?.ENDINGS?.[id]?.titleKey ? T(app.sim.ENDINGS[id].titleKey) : hasKey(`sim.ending.${id}.title`) ? T(`sim.ending.${id}.title`) : id);
export const rankName = (r) => T(`meta.rank.${r}`);
export const countryName = (app, id) => { const c = typeof id === 'number' ? app.world?.countries?.[id] : app.world?.countries?.[app.world.byId?.[id]]; return c ? T(() => tl(c.name)) : String(id ?? ''); };
export const localDate = (ms) => T(() => (ms > 0 ? new Intl.DateTimeFormat(getLangInfo().bcp47, { year: 'numeric', month: 'short', day: 'numeric' }).format(ms) : '—'));
export const dayText = (n) => T('meta.aar.daysN', { n: fmtNum(n) });
export const num = (v) => T(() => fmtNum(v));
export const unlockName = (app, { kind, id }) => (kind === 'scenario' ? scName(app, id) : kind === 'doctrine' ? docName(app, id) : kind === 'perk' ? T(`sim.perk.${id}.name`) : kind === 'theme' ? T(`meta.theme.${id}`) : T('meta.unlock.slot'));
export const UNLOCK_ICON = { scenario: 'globe', doctrine: 'home', perk: 'star', theme: 'eye', slot: 'plus' };
export const gradeStamp = (grade, cls) => h('span', { class: ['m-grade', `m-grade-${grade}`, cls], role: 'img', 'aria-label': T(() => `${t('meta.aar.grade')} ${grade}`) }, h('b', { 'aria-hidden': 'true' }, grade));
export const empty = (app) => h('div', { class: 'meta-empty' }, icon('book'), h('h2', null, T('meta.empty.title')), h('p', null, T('meta.empty.body')));
export const plain = (v) => text(v);
