// The "abroad" page of the combined debrief of 「境外起源」, and the shared blocks of the handoff card: the ending in
// the other country, and what the player's decisions there changed for Taiwan, with numbers.
import { h, T } from '../kit/dom.js';
import { icon } from '../kit/icons.js';
import { tl, t, fmtNum, hasKey } from '../../i18n/index.js';
import { paragraphs } from '../campaign/present.js';

const signed = (n) => (n > 0 ? `+${fmtNum(n)}` : n < 0 ? `−${fmtNum(Math.abs(n))}` : '±0');
const stat = (label, value, note, tone) => h('div', { class: ['nd-stat', tone && `is-${tone}`] }, h('b', { class: 'num' }, value), h('span', null, label), note ? h('small', null, note) : null);

/** Three numbers against the pack's baseline: arrival day, first infections carried in, information quality. */
export function HandoffNumbers(hv) {
  const d = hv.delta; const note = (base, delta) => (delta ? `${base} · ${signed(delta)}` : base);
  return h('div', { class: 'nd-stats ab-numbers', dataset: { abroad: 'numbers' } },
    stat(t('abroad.debrief.arrival'), t('abroad.debrief.arrivalV', { n: hv.arrivalDay }), note(t('abroad.debrief.arrivalB', { base: hv.base.arrivalDay }), d.arrivalDay), d.arrivalDay > 0 ? 'good' : d.arrivalDay < 0 ? 'bad' : null),
    stat(t('abroad.debrief.seeds'), t('abroad.debrief.seedsV', { n: hv.seeds }), note(t('abroad.debrief.baseB', { base: hv.base.seed }), d.seeds), d.seeds < 0 ? 'good' : d.seeds > 0 ? 'bad' : null),
    stat(t('abroad.debrief.intel'), String(hv.intel), note(t('abroad.debrief.baseB', { base: hv.base.intel }), d.intel), d.intel > 0 ? 'good' : d.intel < 0 ? 'bad' : null));
}
/** What the player did that moved those numbers, in the packs' own words. */
export function HandoffNotes(hv) {
  return hv.notes.length ? h('ul', { class: 'nd-rows ab-notes', dataset: { abroad: 'notes' } }, hv.notes.map((n) => h('li', null, icon('target'), h('span', null, tl(n))))) : h('p', { class: 'hud-empty' }, T('abroad.handoff.none'));
}

export function AbroadPage(hv, model) {
  const r = hv.record;
  return h('div', { class: 'db-page ab-page', dataset: { debrief: 'abroad' } },
    h('div', { class: 'db-kicker' }, T('abroad.debrief.kicker', { country: hv.country })), h('h2', null, T('abroad.debrief.title')),
    h('div', { class: 'db-cols' },
      h('div', null,
        h('h3', null, T('abroad.debrief.abroadEnding')), h('p', { class: 'ab-ending-title', dataset: { tone: hv.ending.tone } }, tl(hv.ending.title)), paragraphs(hv.ending.text),
        h('p', { class: 'nd-sub' }, `${tl(hv.scenarioTitle)}${hv.desk ? ` · ${tl(hv.desk)}` : ''}`),
        h('p', { class: 'ns-note' }, icon('clock'), h('span', null, T('abroad.debrief.record', { days: fmtNum(r.days), cases: fmtNum(r.reportedCases), deaths: fmtNum(r.deaths), decisions: fmtNum(r.decisions) }))),
        hv.objectives.length ? h('div', null, h('h3', { class: 'nd-gap' }, T('abroad.debrief.objectives')), h('ul', { class: 'nd-rows' }, hv.objectives.map((o) => h('li', { dataset: { status: o.done ? 'done' : 'failed' } }, icon(o.done ? 'check' : 'close'), h('span', null, tl(o.text) || o.id))))) : null,
        hv.meters.length ? h('div', null, h('h3', { class: 'nd-gap' }, T('abroad.debrief.gauges')), h('div', { class: 'nd-meters' }, hv.meters.map((x) => h('span', { class: 'chip' }, h('i', null, x.name ? tl(x.name) : x.id), h('b', { class: 'num' }, String(x.value)))))) : null),
      h('div', null,
        h('h3', null, T('abroad.debrief.changed')), HandoffNumbers(hv), HandoffNotes(hv),
        hv.ending.taiwan ? paragraphs(hv.ending.taiwan) : null,
        Number.isFinite(hv.intercepted) ? h('p', { class: 'ns-note' }, icon('shield'), h('span', null, `${t('abroad.debrief.caught')}: ${fmtNum(hv.intercepted)}`)) : null,
        model ? h('p', { class: 'ns-note' }, icon('flag'), h('span', null, `${t('abroad.debrief.taiwanEnding')}: ${model.title && typeof model.title === 'object' ? tl(model.title) : hasKey(String(model.title)) ? t(model.title) : String(model.title ?? '')}`)) : null)));
}
