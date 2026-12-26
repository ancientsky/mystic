// Three scripted players for the phase abroad (not a test file): what a passive, a typical and a strong commander do.
// Used by the size-band table in abroad.test.mjs and by the calibration notes in docs/ABROAD_INTEGRATION.md.
import { sim } from '../campaign-tw/harness.mjs';

const act = (st, w, a) => sim.applyAction(st, w, a).ok;
const HOME = { kind: 'home' };
/** Orders nothing, answers every decision with the last (usually the wait-and-see) option. */
export const passive = () => ({ act() {}, pick: (open) => open.at(-1) });
/** Follows the suggested alert level a week late, briefs when asked, alternates between options. */
export function typical() {
  let i = 0;
  return {
    act(st, w) {
      const d = st.day; if (!st.nat || st.detect.detectDay < 0 || d % 7 !== 3) return;
      const v = sim.getView(st, w).national;
      const want = Math.min(2, v.alert.suggested);
      if (want > v.alert.level) act(st, w, { type: 'nat.alert', scope: HOME, level: want });
      if (v.briefing.dueIn <= 0) act(st, w, { type: 'nat.brief', stance: 'candid' });
      if (v.tracing.load > 0.9) act(st, w, { type: 'nat.trace.hire' });
    },
    pick: (open) => open[(i++) % open.length],
  };
}
/** Builds surveillance on day one, keeps the alert at the suggested level, traces, briefs, takes the first option. */
export function strong() {
  return {
    act(st, w) {
      const d = st.day; if (!st.nat) return;
      if (d === 1) { act(st, w, { type: 'surv.upgrade', program: 'labnet' }); act(st, w, { type: 'surv.upgrade', program: 'ebs' }); act(st, w, { type: 'nat.supply.production' }); }
      if (st.detect.detectDay < 0) return;
      if (d % 3 === 0) {
        const v = sim.getView(st, w).national;
        const want = Math.min(3, Math.max(v.alert.suggested, v.totals.newCases7 > 0 ? 1 : 0));
        if (want > v.alert.level) act(st, w, { type: 'nat.alert', scope: HOME, level: want }); else if (want < v.alert.level && v.totals.zeroDays > 10) act(st, w, { type: 'nat.alert', scope: HOME, level: v.alert.level - 1 });
        if (v.tracing.load > 0.5) act(st, w, { type: 'nat.trace.hire' });
        if (v.totals.hospLoad > 0.5) act(st, w, { type: 'nat.beds.transfer' });
        if (st.rsv) { act(st, w, { type: 'rsv.test', level: 2 }); act(st, w, { type: 'rsv.advise', level: 2 }); act(st, w, { type: 'rsv.iatro', level: 1 }); }
      }
      if (sim.getView(st, w).national.briefing.dueIn <= 0) act(st, w, { type: 'nat.brief', stance: 'candid' });
    },
    pick: (open) => open[0],
  };
}
export const POLICY = { passive, typical, strong };
