// Taiwan-specific player actions (draft catalogue for the sim agent). Two layers of effect per action:
//   effects: engine ops already understood by src/sim/events.js applyEffects (compact fx notation, see dsl.js)
//   model:   intent for a native implementation: { reduces, by } | { route, efficacy } | { boosts, by } | { meter, by }
// All magnitudes are game tuning, not published effect sizes.
import { fx, PHASES } from './dsl.js';
import { BORDER_ACTIONS } from './actions/border.js';
import { RESPONSE_ACTIONS } from './actions/response.js';
import { SUPPORT_ACTIONS } from './actions/support.js';

const L = ([zh, en, ja]) => ({ zh, en, ja });
export const ACTION_CATEGORIES = {
  border: L(['邊境管制', 'Border', '水際対策']), surveillance: L(['監測與檢驗', 'Surveillance and testing', '監視と検査']),
  tracing: L(['疫調與隔離', 'Tracing and isolation', '疫学調査と隔離']), community: L(['社區防疫', 'Community measures', '市中の対策']),
  medical: L(['醫療量能', 'Medical surge', '医療体制']), supplies: L(['防疫物資', 'Supplies', '物資']),
  vaccines: L(['疫苗與藥物', 'Vaccines and drugs', 'ワクチンと治療薬']), communication: L(['風險溝通', 'Risk communication', 'リスクコミュニケーション']),
  legal: L(['法制與治理', 'Law and governance', '法制と統治']), local: L(['中央地方協調', 'Central–local coordination', '中央・地方の調整']),
  international: L(['國際合作', 'International', '国際協力']),
};
export const ACTION_SCOPES = ['national', 'region', 'county', 'port'];
/** Vocabulary of `model` entries, for the implementer. */
export const MODEL_TARGETS = ['importation', 'transmission', 'nosocomial', 'mortality', 'detectionDelay', 'contactsMissed', 'hospLoad', 'infodemic', 'fatigue',
  'testing', 'tracing', 'beds', 'staff', 'supply', 'vaxRate', 'uptake', 'trust', 'econ', 'data'];

/** Row: [id, category, scope, phases 'a-b', [NT$ million, political capital, staff], name, desc, note, effects, model, opts] */
const build = ([id, category, scope, phases, [ntd, pc, staff], name, desc, note, effects, model, o = {}]) => {
  const [a, b] = phases.split('-').map(Number);
  return {
    id: `tw.act.${id}`, category, scope, phases: PHASES.slice(a, b + 1).map((p) => p.id),
    name: L(name), desc: L(desc), note: L(note),
    cost: { ntdM: ntd, funds: Math.round((ntd / 32) * 10) / 10, pc, staff },       // funds: sim units (US$ M)
    cooldown: o.cooldown ?? 30, duration: o.days ?? 30, pathogens: (o.for || 'any').split(' '),
    requires: (o.req || '').split(' ').filter(Boolean).map((r) => `tw.act.${r}`), excludes: (o.not || '').split(' ').filter(Boolean).map((r) => `tw.act.${r}`),
    sets: `act_${id}`, effects: [...fx(effects), ...(o.queue ? [{ op: 'trigger', id: o.queue, delay: 1 }] : [])], model,
  };
};
export const TAIWAN_ACTIONS = [...BORDER_ACTIONS, ...RESPONSE_ACTIONS, ...SUPPORT_ACTIONS].map(build);
