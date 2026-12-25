// "Against the world where nobody responded": the verdict, both figures and what the engine attributes the
// difference to. Shared by every debrief (ordinary ending, UNKNOWN, Phantom, Taiwan, History).
import { h, T } from '../kit/dom.js';
import { fmtNum, hasKey } from '../../i18n/index.js';

export function CounterfactualBlock(cf, { compact = false } = {}) {
  if (!cf) return null;
  const fig = (label, v, pm) => h('div', { class: 'cfb-fig' }, h('b', { class: 'num' }, v == null ? '—' : fmtNum(v)), h('span', null, T(label)),
    pm != null ? h('i', { class: 'num' }, T('hud.cf.perM', { n: fmtNum(pm) })) : null);
  return h('section', { class: ['cfb', compact && 'is-compact'], dataset: { verdict: cf.verdict } },
    h('div', { class: 'cfb-kicker' }, T('hud.cf.kicker')),
    h('p', { class: 'cfb-verdict' }, T(`sim.cf.verdict.${cf.verdict}`)),
    cf.verdict === 'identical' ? null : h('div', { class: 'cfb-figs' }, fig('hud.cf.you', cf.deaths, cf.perM?.deaths), fig('hud.cf.shadow', cf.shadow, cf.perM?.shadow)),
    cf.factors.length ? h('ul', { class: 'cfb-factors' }, cf.factors.filter((k) => hasKey(k)).map((k) => h('li', null, T(k)))) : null,
    cf.censures?.length ? h('div', { class: 'cfb-censures' }, h('div', { class: 'cfb-kicker' }, T('hud.cf.censures')),
      h('ul', null, cf.censures.filter((c) => hasKey(`sim.censure.${c.trigger}`)).map((c) => h('li', null, h('span', { class: 'num' }, T('hud.cf.day', { n: c.day })), ' ', T(`sim.censure.${c.trigger}`))))) : null,
    h('p', { class: 'cfb-note' }, T('hud.cf.note')));
}
