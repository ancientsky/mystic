// End of run, built-in versions: an ending card (used when no cutscene module is present) and an after-action
// review (used when the meta module does not provide one). Both read the sim Summary only.
import { CounterfactualBlock } from '../campaign/counterfactual.js';
import { counterfactualOf } from '../../campaign/counterfactual.js';
import { h, T, t, icon, fmtNum, fmtPct, fmtCompact, big, Bar, countryName, fmtDate } from './util.js';
import { Plot } from './charts.js';
import { Modal } from '../kit/overlay.js';
import { Button, Segmented } from '../kit/controls.js';
import { Typewriter } from '../kit/display.js';
import { hasKey } from '../../i18n/index.js';

const TONE_GRADE = { triumphant: 'hope', hopeful: 'hope', bittersweet: 'neutral', pyrrhic: 'cold', grim: 'elegy', catastrophic: 'elegy' };
/** True when the run cannot be told apart from the world where nobody acted: no orders given, or a difference inside the noise. */
const levelWith = (s) => (s?.stats && !s.stats.actions) || s?.counterfactual?.significant === false || s?.counterfactual?.verdict === 'identical' || s?.counterfactual?.verdict === 'noise';

export const toneGrade = (tone) => TONE_GRADE[tone] || 'neutral';

/** Full-screen ending card. Resolves when the player continues. */
export function EndingCard(ctx, summary) {
  return new Promise((done) => {
    const tw = Typewriter({ text: T(summary.epilogueKey), cps: 46, class: 'end-epilogue' });
    const go = Button({ label: T('hud.end.toReview'), variant: 'primary', icon: 'arrowRight', onClick: () => modal.close(), attrs: { 'data-hud': 'ending-continue' } });
    const body = h('div', { class: 'end-card', dataset: { tone: summary.tone, hud: 'ending' } },
      h('div', { class: 'end-rule', 'aria-hidden': 'true' }),
      h('p', { class: 'end-day' }, T('hud.end.day', { n: fmtNum(summary.days), date: fmtDate(summary.days, summary.config?.startISO) })),
      tw,
      summary.coda && hasKey(summary.coda.key) ? h('p', { class: 'end-coda' }, T(summary.coda.key)) : null,
      h('div', { class: 'end-figures' },
        levelWith(summary) ? h('div', null, h('b', { class: 'num end-level' }, '≈'), h('span', null, T('hud.saved.level'))) : h('div', null, h('b', { class: 'num' }, T(() => big(Math.abs(Math.round(summary.livesSaved))))), h('span', null, T(summary.livesSaved < 0 ? 'hud.end.livesLost' : 'hud.end.livesSaved'))),
        h('div', null, h('b', { class: 'num' }, T(() => big(Math.round(summary.deaths.actual)))), h('span', null, T('hud.end.deaths'))),
        h('div', null, h('b', { class: 'num' }, T(() => fmtNum(summary.days))), h('span', null, T('hud.end.days')))),
      CounterfactualBlock(counterfactualOf(summary), { compact: true }));
    const modal = Modal({ title: T(summary.titleKey), kicker: T(`sim.tone.${summary.tone}`), size: 'lg', dismissible: false, class: `modal-hud modal-ending tone-${summary.tone}`, body, actions: [go], onClose: () => { tw.destroy(); done(); } });
    modal.el.classList.add('backdrop-ending');
    modal.card.addEventListener('pointerdown', (ev) => { if (!ev.target.closest('button')) tw.skip(); });
    tw.play();
  });
}

/** Built-in after-action review. Resolves 'retry' | 'title'. */
export function AfterAction(ctx, summary) {
  const { world } = ctx;
  return new Promise((done) => {
    let metric = 'cases'; let result = 'title';
    const H = summary.history; const plot = Plot({ label: T('hud.aar.chart'), cls: 'aar-plot' });
    function draw() {
      const per = (arr) => arr.map((v, i) => v / Math.max(1, H.w[i]));
      const cases = metric === 'cases';
      plot.draw({ log: false, fmtX: (d) => fmtDate(d, summary.config?.startISO), fmtY: (v) => (v < 10 ? fmtNum(v, 1) : fmtCompact(v, 1)), empty: T('hud.sit.noData'),
        series: [
          { name: T('hud.aar.shadow'), x: H.d, y: per(cases ? H.sInf : H.sDth), color: '--ink-3', dash: [5, 4], width: 1.2 },
          { name: T('hud.aar.truth'), x: H.d, y: per(cases ? H.inf : H.dth), color: '--chart-4', width: 1.8, fill: 0.16 },
          { name: T('hud.aar.reported'), x: H.d, y: per(cases ? H.rep : H.repD), color: '--chart-1', width: 1.6 },
        ] });
    }
    const seg = Segmented({ label: T('hud.sit.metric'), class: 'segmented-sm', value: metric, options: [{ value: 'cases', label: T('hud.aar.infections') }, { value: 'deaths', label: T('hud.sit.deaths') }], onChange: (v) => { metric = v; draw(); } });
    const comp = Object.keys(summary.components || {}).map((k) => { const v = summary.components[k]; const bar = Bar({ label: T(`sim.score.${k}`), tone: v > 0.66 ? 'green' : v > 0.4 ? 'cyan' : v > 0.2 ? 'amber' : 'red' }); bar.set(v); return h('div', { class: 'mrow' }, h('span', { class: 'mrow-k' }, T(`sim.score.${k}`)), bar, h('span', { class: 'mrow-v num' }, fmtPct(v, 0))); });
    const fig = (labelKey, value, note, tone) => h('div', { class: 'aar-fig', dataset: { tone: tone || '' } }, h('span', null, T(labelKey)), h('b', { class: 'num' }, value), note ? h('i', { class: 'num' }, note) : null);
    const s717 = summary.sevenOneSeven || { met: {} };
    const step = (k, days, met) => h('div', { class: 'seven-step', dataset: { state: days == null ? 'wait' : met ? 'done' : 'late' } }, h('span', { class: 'seven-n num' }, k === 'notify' ? '1' : '7'), h('div', null, h('div', { class: 'seven-name' }, T(`hud.seven.${k}`)), h('span', { class: 'seven-state num' }, days == null ? '—' : t('hud.seven.days', { n: fmtNum(days) }))));
    const decisions = (summary.keyDecisions || []).slice(0, 14);
    const roads = (summary.roadsNotTaken || []).slice(0, 4);
    const medals = summary.medals || [];
    const origin = summary.truth?.origin != null ? (typeof summary.truth.origin === 'string' ? countryName(world, summary.truth.origin) : countryName(world, world.countries[summary.truth.origin]?.id)) : null;
    const body = h('div', { class: 'aar', dataset: { hud: 'aar', tone: summary.tone } },
      h('header', { class: 'aar-top' },
        h('div', { class: 'aar-grade' }, h('span', { class: 'grade grade-xl', dataset: { grade: summary.grade } }, summary.grade), h('div', null, h('b', { class: 'num' }, T('hud.sitrep.score', { n: Math.round(summary.score) })), h('span', null, T(`sim.tone.${summary.tone}`)))),
        h('div', { class: 'aar-ending' }, h('div', { class: 'kicker' }, T('hud.aar.ending')), h('h3', null, T(summary.titleKey)), h('p', null, T('hud.end.day', { n: fmtNum(summary.days), date: fmtDate(summary.days, summary.config?.startISO) })))),
      summary.meme ? h('div', { class: 'hud-noncanon is-inline', dataset: { hud: 'noncanon' } }, h('b', null, T('events.meme.label')), h('span', { class: 'hud-noncanon-desc' }, T('events.meme.desc'))) : null,
      h('div', { class: 'aar-figs' },
        levelWith(summary) ? fig('hud.saved.level', '≈', t(summary.stats?.actions ? 'hud.saved.levelNoise' : 'hud.saved.levelIdle'), null)
          : fig(summary.livesSaved < 0 ? 'hud.end.livesLost' : 'hud.end.livesSaved', big(Math.abs(Math.round(summary.livesSaved))), fmtPct(Math.abs(summary.savedFrac || 0), 0), summary.livesSaved < 0 ? 'red' : 'green'),
        fig('hud.aar.deathsTrue', big(Math.round(summary.deaths.actual)), t('hud.aar.reportedN', { n: big(Math.round(summary.deaths.reported)) }), 'amber'),
        fig('hud.aar.deathsShadow', big(Math.round(summary.deaths.counterfactual)), null),
        fig('hud.aar.infTrue', big(Math.round(summary.infections.actual)), t('hud.aar.reportedN', { n: big(Math.round(summary.infections.reported)) }), 'cyan')),
      h('div', { class: 'aar-cols' },
        h('section', { class: 'aar-chart' }, h('div', { class: 'aar-chart-head' }, h('h3', { class: 'ctx-h' }, T('hud.aar.chart')), seg), plot,
          h('p', { class: 'sit-note' }, T('hud.aar.chartNote')),
          h('div', { class: 'kvs kvs-2' },
            origin ? h('div', { class: 'kv' }, h('span', { class: 'kv-k' }, T('hud.aar.origin')), h('b', null, origin)) : null,
            summary.truth?.emergeDay != null ? h('div', { class: 'kv' }, h('span', { class: 'kv-k' }, T('hud.aar.emerged')), h('b', { class: 'num' }, fmtDate(summary.truth.emergeDay, summary.config?.startISO))) : null,
            summary.truth?.r0 != null ? h('div', { class: 'kv' }, h('span', { class: 'kv-k' }, T('hud.aar.r0')), h('b', { class: 'num' }, fmtNum(summary.truth.r0, 2))) : null,
            summary.truth?.ifr != null ? h('div', { class: 'kv' }, h('span', { class: 'kv-k' }, T('hud.aar.ifr')), h('b', { class: 'num' }, fmtPct(summary.truth.ifr, 2))) : null)),
        h('section', null, h('h3', { class: 'ctx-h' }, T('hud.aar.scorecard')), h('div', { class: 'mrows' }, comp),
          ...(summary.terms?.sevenOneSeven?.key === null || (summary.config?.era?.year || 9999) < 2021 ? [] : [h('h3', { class: 'ctx-h' }, T('hud.sit.tab.seven')), h('div', { class: 'seven-steps' }, step('detect', s717.detectDays, s717.met?.detect), step('notify', s717.notifyDays, s717.met?.notify), step('respond', s717.respondDays, s717.met?.respond))]),
          medals.length ? [h('h3', { class: 'ctx-h' }, T('hud.aar.medals')), h('div', { class: 'aar-medals' }, medals.map((m) => h('span', { class: 'medal', title: T(`sim.medal.${m}.desc`) }, icon('award'), T(`sim.medal.${m}.name`))))] : null)),
      h('div', { class: 'aar-cols' },
        h('section', null, h('h3', { class: 'ctx-h' }, T('hud.aar.decisions')),
          decisions.length ? h('ol', { class: 'aar-decisions' }, decisions.map((d) => h('li', null, h('span', { class: 'num' }, fmtDate(d.day, summary.config?.startISO)), h('div', null, h('b', null, T(d.titleKey, { country: countryRef(world, d.country) })), d.labelKey ? h('span', null, T(d.labelKey, { country: countryRef(world, d.country) })) : null)))) : h('p', { class: 'hud-empty' }, T('hud.aar.noDecisions'))),
        h('section', null, h('h3', { class: 'ctx-h' }, T('hud.aar.roads')),
          roads.length ? h('ul', { class: 'aar-roads' }, roads.map((r) => h('li', { dataset: { tone: r.tone } }, icon('flag'), h('div', null, h('b', null, T(r.titleKey)), h('span', null, T(r.hintKey)))))) : h('p', { class: 'hud-empty' }, T('hud.aar.noRoads')))));
    const retry = Button({ label: T('hud.aar.retry'), icon: 'refresh', variant: 'secondary', onClick: () => { result = 'retry'; modal.close(); }, attrs: { 'data-hud': 'aar-retry' } });
    const title = Button({ label: T('hud.aar.title'), icon: 'home', variant: 'primary', onClick: () => { result = 'title'; modal.close(); }, attrs: { 'data-hud': 'aar-title' } });
    const modal = Modal({ title: T('hud.aar.heading'), kicker: T('hud.aar.kicker'), size: 'xl', dismissible: false, class: 'modal-hud modal-aar', body, actions: [retry, title], onClose: () => { seg.destroy(); plot.destroy(); done(result); } });
    requestAnimationFrame(draw);
  });
}
const countryRef = (world, id) => (id != null && world.byId[id] !== undefined ? world.countries[world.byId[id]].name : '');
