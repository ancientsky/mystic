// What a career opens. Unlocks are a pure function of the career state, so they can never drift from it.
import { rankOf, perkSlots, MAX_RANK } from './progression.js';

/** kind → id → rank. Anything not listed is open (including scenarios added by other campaigns). */
export const UNLOCK_RANK = Object.freeze({
  scenario: { cholera: 2, measles: 2, dengue: 3, mpox: 3, mers: 4, nipah: 4, plague: 5, yfever: 5, diseasex: 6 },
  doctrine: { stockholm: 2, tokyo: 3 },
  perk: { hotline: 2, veteran_teams: 3, seq_grant: 4, stockpile: 5, diplomat: 6, rumor_radar: 7, trusted_voice: 8, cold_chain: 9, fast_track: 10, war_chest: 12 },
  theme: { lamplight: 4, canopy: 7, porcelain: 12 },
});
export const THEMES = ['aurora', 'lamplight', 'canopy', 'ember', 'porcelain'];
export function isOpen(kind, id, m, legacy) {
  if (kind === 'theme' && id === 'ember') return Object.keys(m.endings).length >= 8;
  const need = Object.hasOwn(UNLOCK_RANK[kind] ?? {}, id) ? UNLOCK_RANK[kind][id] : 0;
  if (!need || rankOf(m.xp) >= need) return true;
  // Kinder routes: a scenario you have already won stays open, and Disease X opens for anyone who has beaten five scenarios.
  if (kind === 'scenario' && (m.wins[id] || (id === 'diseasex' && Object.keys(m.wins).length >= 5))) return true;
  return Array.isArray(legacy?.[kind]) && legacy[kind].includes(id);
}
/** Items that opened between two career states: [{ kind, id }] */
export function newlyOpen(before, after) {
  const out = [];
  for (const [kind, table] of Object.entries(UNLOCK_RANK)) for (const id of Object.keys(table)) if (!isOpen(kind, id, before) && isOpen(kind, id, after)) out.push({ kind, id });
  if (!isOpen('theme', 'ember', before) && isOpen('theme', 'ember', after)) out.push({ kind: 'theme', id: 'ember' });
  const a = perkSlots(rankOf(before.xp)); const b = perkSlots(rankOf(after.xp)); for (let i = a + 1; i <= b; i++) out.push({ kind: 'slot', id: String(i) });
  return out;
}
/** [{ rank, items }] for the career ladder. */
export function ladder() {
  return Array.from({ length: MAX_RANK }, (_, i) => {
    const rank = i + 1; const items = [];
    for (const [kind, table] of Object.entries(UNLOCK_RANK)) for (const [id, r] of Object.entries(table)) if (r === rank) items.push({ kind, id });
    if (perkSlots(rank) > perkSlots(rank - 1)) items.push({ kind: 'slot', id: String(perkSlots(rank)) }); return { rank, items };
  });
}
