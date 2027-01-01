// Small things the runner campaigns share: source labels, act numerals, the list of truths already met, the news filter.
import { t, hasKey } from '../i18n/index.js';
import { locNow } from './loc.js';

const ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI'];
/** 'act3' | 3 → 'III'. */
export function actRoman(a) { const n = typeof a === 'number' ? a : Number(String(a).replace(/\D/g, '')) || 0; return ROMAN[n] || String(n); }

/** Where an evidence item came from, as a short label ('chapter:cf.x' → "Case file", 'surv:wastewater' → "Surveillance"). */
export function srcLabel(src) {
  const head = String(src || '').split(':')[0];
  const key = `campaign.src.${head}`;
  return hasKey(key) ? t(key) : t('campaign.src.other');
}

/** Chapters the deputy was sent to, from the flags both stories set ('ch4_delegated'). */
export const delegatedOf = (flags, ids) => ids.filter((id) => { const n = /-0*(\d+)-/.exec(id)?.[1]; return n && Number(flags?.[`ch${n}_delegated`]) > 0; });
/** The last act a run closed, as a number. */
export const reachedAct = (reports) => Math.max(0, ...reports.map((r) => Number(String(r.act).replace(/\D/g, '')) || 0)) || null;

/** The act just closed, told back (recap.js interlude): what was settled, what stands, what is open, and a colleague who remembers. */
export function recapLines(r) {
  return (r?.rows || []).map((x) => ({ tone: '', text: x.state === 'open' ? t('campaign.recap.row.open', { axis: locNow(x.name) }) : t(`campaign.recap.row.${x.state}`, { axis: locNow(x.name), option: locNow(x.optionName), act: actRoman(x.since), pro: x.pro, con: x.con }) }));
}
export function recapVoice(r) {
  const m = r?.memory; if (!m) return null;
  const line = t(m.line, { axis: locNow(m.name), option: m.optionName ? locNow(m.optionName) : '', evidence: m.evidence ? locNow(m.evidence) : '', act: actRoman(m.since ?? r.act) });
  return m.who ? `${line}\n\n${locNow(m.who.name)}${t('campaign.recap.by')}${locNow(m.who.role)}` : line;
}

/** Engine news a story campaign keeps out of the feed: the engine's own verdicts and evidence notices (the campaign
 *  has its own ledger and names the truth only in the debrief). */
export function STORY_FILTER(ev) {
  if (!ev) return true;
  if (ev.type === 'evidence') return false;
  if (ev.type === 'board') return false;
  if (ev.type === 'objective') return false;   // the engine's stock objectives ("name the culprit") are not this story's: it keeps its own
  if (typeof ev.key === 'string' && ev.key.startsWith('sim.board.news.')) return false;
  return true;
}

/** Truths (package / variant ids) the player has already seen revealed, per campaign. Stored in the profile. */
export function seenList(app, campaignId) {
  const v = app?.profile?.get?.(`campaigns.${campaignId}.seen`, []);
  return Array.isArray(v) ? v.filter((x) => typeof x === 'string' && /^[a-z0-9-]{1,12}$/.test(x)).slice(0, 32) : [];
}
export function rememberSeen(app, campaignId, truthId) {
  if (typeof truthId !== 'string' || !/^[a-z0-9-]{1,12}$/.test(truthId)) return;
  const seen = seenList(app, campaignId);
  try {
    app.profile.update((d) => {
      d.campaigns = d.campaigns && typeof d.campaigns === 'object' ? d.campaigns : {};
      const c = d.campaigns[campaignId] && typeof d.campaigns[campaignId] === 'object' ? d.campaigns[campaignId] : (d.campaigns[campaignId] = {});
      c.seen = seen.includes(truthId) ? seen : [...seen, truthId];
      c.completed = (Number(c.completed) || 0) + 1;
    });
  } catch (e) { console.warn('[campaign] profile', e); }
}
export function completedCount(app, campaignId) { const n = app?.profile?.get?.(`campaigns.${campaignId}.completed`, 0); return Number.isFinite(n) ? n : 0; }

/** A top-bar meter fed from a 0..100 campaign meter. bad: 'low' | 'high'. */
export function toneMeter(id, icon, bad, read) {
  let prev = null; let prevDay = null;
  return {
    id: `c-${id}`, labelKey: `campaign.meter.${id}`, icon, tipKey: `campaign.meter.${id}.tip`,
    read(view) {
      const raw = Number(read()) || 0; const v = Math.min(1, Math.max(0, raw / 100));
      if (prevDay !== view?.day) { this._d = prev === null ? 0 : raw - prev; prev = raw; prevDay = view?.day; }
      const d = this._d || 0; const trend = d > 0.5 ? 'up' : d < -0.5 ? 'down' : 'flat';
      return { value: v, text: String(Math.round(raw)), trend, good: trend === 'flat' ? null : (trend === 'up') === (bad === 'low'), tone: bad === 'low' ? (v < 0.25 ? 'red' : v < 0.45 ? 'amber' : 'cyan') : v > 0.6 ? 'red' : v > 0.35 ? 'amber' : 'cyan' };
    },
  };
}
