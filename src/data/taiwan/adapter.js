// Convert Taiwan draft events into sim EventDefs + flat locale strings. Pure.
import { PHASES, PHASE_INDEX } from './dsl.js';
import { postingWeight } from './events-regional/profiles.js';

const LANG = { zh: 'zh-TW', en: 'en', ja: 'ja' };

function mapEffects(list, home) {
  return list.map((e) => {
    if (e.op === 'chance') return { ...e, then: mapEffects(e.then, home), else: mapEffects(e.else, home) };
    if (e.scope !== 'home') return { ...e };
    // seed / grant may not address 'all' in the engine: fall back to the target's region
    return { ...e, scope: (e.op === 'grant' || e.op === 'seed') && home === 'all' ? 'region' : home };
  });
}
const months = (m) => {
  const lo = { flag: 'tw.month', op: '>=', x: m[0] }, hi = { flag: 'tw.month', op: '<=', x: m[1] };
  return m[0] <= m[1] ? [lo, hi] : [{ any: [lo, hi] }];
};

/**
 * @param {object[]} events entries of TAIWAN_EVENTS / FRONTLINE_EVENTS
 * @param {{homeScope?: string, posting?: string|null}} opt posting: home regional centre ('tw_east' …), which biases the
 *   weights of first-person events (see POSTING). homeScope: engine scope that means "all own nodes". Use 'home' once the engine supports
 *   it; the default 'all' also touches foreign nodes and is only a stop-gap.
 * @returns {{ defs: object[], locales: Record<string, Record<string,string>> }}
 */
export function toEventDefs(events, { homeScope = 'all', posting = null } = {}) {
  const locales = { 'zh-TW': {}, en: {}, ja: {} };
  const put = (key, txt) => { for (const k of Object.keys(LANG)) locales[LANG[k]][key] = txt[k]; return key; };
  const defs = events.map((ev) => {
    const base = `events.${ev.id}`, t = ev.trigger;
    const where = [{ v: 't.own', op: '==', x: 1 }];
    if (t.counties.length) where.push({ any: t.counties.map((id) => ({ v: 't.id', op: '==', x: id })) });
    if (t.region) where.push({ v: 't.region', op: '==', x: t.region });
    const isT = (c) => JSON.stringify(c).includes('"v":"t.');
    where.push(...t.conditions.filter(isT));
    const when = t.conditions.filter((c) => !isT(c));
    if (!ev.chainOnly) {
      when.push({ flag: 'tw.phase', op: '>=', x: PHASE_INDEX[ev.phases[0]] }, { flag: 'tw.phase', op: '<=', x: PHASE_INDEX[ev.phases.at(-1)] });
      if (!ev.pathogens.includes('any')) when.push({ any: ev.pathogens.map((tag) => ({ tag })) });
      if (t.months) when.push(...months(t.months));
      if (t.festival) when.push({ flag: `tw.fest.${t.festival}` });
    }
    return {
      id: ev.id, modes: ['national'], category: ev.pov ? 'frontline' : (ev.tags[0] || 'taiwan'), speaker: ev.pov || ev.speaker, urgent: ev.urgent,
      titleKey: put(`${base}.title`, ev.title), bodyKey: put(`${base}.body`, ev.body),
      weight: ev.weight * postingWeight(ev, posting), once: ev.once,
      when: { all: when },
      target: { kind: 'country', where: { all: where }, pick: t.pick, ...(t.pick === 'random' ? {} : { by: t.by }) },
      ...(ev.effects?.length ? { effects: mapEffects(ev.effects, homeScope) } : {}), ...(ev.sev ? { sev: ev.sev } : {}),
      choices: ev.choices.map((c) => ({
        id: c.id, labelKey: put(`${base}.${c.id}.label`, c.label), hintKey: put(`${base}.${c.id}.hint`, c.hint),
        ...(c.cost.funds || c.cost.pc ? { cost: { ...c.cost } } : {}),
        ...(c.requires ? { requires: { all: c.requires } } : {}),
        effects: [...mapEffects(c.effects, homeScope), ...c.sets.map((f) => ({ op: 'flag', name: `tw.f.${f}`, x: 1 }))],
        ...(c.followUp ? { followUp: { ...c.followUp } } : {}),
      })),
    };
  });
  return { defs, locales };
}
export { PHASES };
