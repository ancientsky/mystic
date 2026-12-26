// The missions the demo can show. 「未明」 and 「幽靈疫情」 are left out on purpose: a demo would give their hidden truth away.
export const PROGRAMS = Object.freeze([
  { id: 'global', icon: 'globe', labelKey: 'demo.p.global', noteKey: 'demo.p.global.note', config: { scenarioId: 'fluh5', difficulty: 'officer', doctrine: 'taipei' } },
  { id: 'taiwan', icon: 'shield', labelKey: 'demo.p.taiwan', noteKey: 'demo.p.taiwan.note', config: { difficulty: 'officer', campaign: { id: 'taiwan', options: { scenario: 'tw.sc.first_flight', posting: 'central' } } } },
  { id: 'region', icon: 'users', labelKey: 'demo.p.region', noteKey: 'demo.p.region.note', config: { difficulty: 'officer', campaign: { id: 'taiwan', options: { scenario: 'tw.sc.southern_summer', posting: 'tw_south' } } } },
  { id: 'history', icon: 'book', labelKey: 'demo.p.history', noteKey: 'demo.p.history.note', config: { difficulty: 'officer', campaign: { id: 'history', options: { campaign: 'camp.tw.sars2003' } } } },
]);
export const programById = (id) => PROGRAMS.find((p) => p.id === id) ?? PROGRAMS[0];
export const programAfter = (id) => PROGRAMS[(PROGRAMS.findIndex((p) => p.id === id) + 1) % PROGRAMS.length];
/** A fresh copy of the start configuration: campaign set-up writes into its options. */
export const configOf = (program, seed) => ({ ...structuredClone(program.config), seed });

/** How long things stay on screen. `film`: seconds of a cutscene before it is cut (0 = never). `gap`: seconds between orders.
 *  `speed` is the clock while there are orders to give, `quiet` while there are none; `again`: how much of the usual
 *  pause a well-known order gets. */
export const PACES = Object.freeze({
  full: { read: 1, readMax: 14, gap: 4, speed: 2, quiet: 4, again: 0.7, film: 0, cases: 1 },
  brisk: { read: 0.55, readMax: 6, gap: 1.4, speed: 4, quiet: 4, again: 0.35, film: 9, cases: 0 },
});
