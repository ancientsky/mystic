// After the ending: what really happened, what to keep, and the road the player took.
import { h, T } from '../kit/dom.js';
import { Button } from '../kit/controls.js';
import { icon } from '../kit/icons.js';
import { tl, fmtNum } from '../../i18n/index.js';
import { endingsOf, divergence } from '../../casefile/engine.js';
import { L, C, tc, span } from './text.js';

const paragraphs = (obj) => Array.from({ length: Math.max(...['zh', 'en', 'ja'].map((l) => (obj[l] ?? '').split(/\n\s*\n/).length)) }, (_, i) => h('p', null, T(() => tl(obj).split(/\n\s*\n/)[i] ?? '')));

export function GradeSeal(grade, tone) { return h('div', { class: ['cf-seal', `is-${tone}`], role: 'img', 'aria-label': T(() => `${tc('deb.grade')} ${grade}`) }, h('span', null, grade)); }

/** The sentence that tells a player why another ending stayed closed, without naming it. */
export function hintFor(cf, state, nodeId) {
  const d = divergence(cf, state, nodeId);
  if (d.kind === 'choice') { const c = cf.nodes[d.node].choices.find((x) => x.id === d.pick); return T(() => tc('deb.hintChoice', { label: tl(c.label).replace(/^[「『"“]([^「」『』"“”]*)[」』"”]$/u, '$1') })); }
  return C(d.kind === 'deduce' ? 'deb.hintDeduce' : 'deb.hintEarned');
}

export function Debrief({ cf, year = cf.era.year, state, result, found, news, embedded, onAgain, onDone }) {
  const d = cf.debrief; const deduced = state.history.filter((x) => x.kind === 'deduce'); const historical = cf.kind === 'historical';
  const steps = state.history.filter((x) => x.kind === 'deduce' || !x.only).map((x) => {
    const n = cf.nodes[x.node];
    if (x.kind === 'choice') return h('li', { class: 'is-choice' }, cf.clock ? h('span', { class: 'cf-step-t' }, T(() => span(cf, x.at))) : null, h('span', null, L(n.choices.find((c) => c.id === x.pick).label)));
    return h('li', { class: x.correct ? 'is-right' : x.credit > 0 ? 'is-part' : 'is-wrong' }, h('span', { class: 'cf-step-t' }, `${x.points}/${x.max}`), h('span', null, L(n.prompt)));
  });
  const endings = endingsOf(cf); const others = endings.filter((e) => e.id !== result.endingId);
  const section = (key, ...body) => h('section', { class: `cf-deb-${key}` }, h('h3', null, C(`deb.${key}`)), body);
  const again = Button({ label: C('deb.again'), icon: 'refresh', onClick: onAgain }); const done = Button({ label: C(embedded ? 'deb.doneEmbedded' : 'deb.done'), variant: 'primary', iconEnd: 'arrowRight', onClick: onDone });
  const el = h('div', { class: 'cf-debrief', role: 'document' },
    h('header', { class: 'cf-deb-head' }, h('div', null, h('p', { class: 'kicker' }, L(cf.title), ' · ', String(year)), h('h2', { tabIndex: -1 }, C('deb.title'))),
      h('div', { class: 'cf-deb-acts' }, !embedded && again, done)),
    h('div', { class: 'cf-deb-cols' },
      h('div', { class: 'cf-deb-main' },
        h('section', { class: 'cf-deb-history' }, h('h3', null, C(historical ? 'deb.history' : 'deb.background')), paragraphs(d.history)),
        section('lessons', h('ol', null, d.lessons.map((l) => h('li', null, L(l))))),
        d.dramatized && section('dramatized', paragraphs(d.dramatized)),
        section('sources', h('ul', { lang: 'en' }, d.sources.map((s) => h('li', null, s))))),
      h('aside', { class: 'cf-deb-side' },
        h('section', { class: 'cf-deb-score' }, GradeSeal(result.grade, result.tone),
          h('div', null, h('p', { class: 'cf-deb-ending' }, L(cf.nodes[state.node].title)),
            h('p', { class: 'cf-deb-num' }, C('deb.score'), h('b', { class: 'num' }, T(() => ` ${fmtNum(result.score)} / ${fmtNum(result.maxScore)}`))),
            h('p', null, C('deb.recapDeduce', { n: deduced.length, k: deduced.filter((x) => x.correct).length })),
            cf.clock && h('p', null, result.timedOut ? C('deb.timedOut') : T(() => tc('deb.timeUsed', { n: span(cf, state.time) }))),
            (news.newBest || news.newEnding) && h('p', { class: 'cf-deb-news' }, news.newEnding && h('span', null, icon('star'), C('deb.newEnding')), news.newBest && h('span', null, icon('award'), C('deb.newBest'))))),
        h('section', { class: 'cf-deb-endings' }, h('h3', null, C('deb.endings'), h('small', { class: 'num' }, `${endings.filter((e) => found.includes(e.id)).length} / ${endings.length}`)),
          endings.every((e) => found.includes(e.id)) && h('p', { class: 'cf-deb-all' }, C('deb.allFound')),
          h('ul', null, others.map((e) => { const known = found.includes(e.id); return h('li', { class: [`is-${e.tone}`, !known && 'is-hidden'] }, h('i', { class: 'cf-dot' }), h('div', null, h('b', null, known ? L(e.title) : C('deb.undiscovered')), h('p', null, known ? C(`end.tone.${e.tone}`) : hintFor(cf, state, e.nodeId)))); }))),
        section('recap', h('ol', { class: 'cf-steps' }, steps)))));
  return { el, heading: el.querySelector('h2') };
}
