// The pacing guarantees as checks, shared by the boredom-*.test.mjs files (split so that the test runner can work on
// them side by side; docs/PACING.md). Every seed must hold on its own: no averages, no picked seed.
//   default        SEEDS seeds per mode of play and pacing mode, a steady and a quick reader in turn, and an idle player
//   PACING_FULL=1  every seed with every reader, active and idle, thirty minutes each, with the distribution printed
import test from 'node:test';
import assert from 'node:assert/strict';
import { play } from './entries.mjs';
import { QUIET_LIMIT, MODAL_BUDGET, PACE_MODES } from '../../src/game/director.js';

const FULL = process.env.PACING_FULL === '1'; const SEEDS = FULL ? 20 : 12;
const at = (list, p) => { const a = [...list].sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor(p * a.length))]; };

export function budget(id, { minutes = 30 } = {}) {
  for (const mode of ['standard', 'relaxed']) {
    test(`pacing: ${id}, ${mode}: every one of ${SEEDS} seeds keeps the budget and the quiet limit`, async (t) => {
      const hosted = id === 'unknown' || id === 'phantom';   // nobody gives orders in the hosted stories: idle is the same run
      const runs = []; const quiet = QUIET_LIMIT[1] * PACE_MODES[mode].quiet;
      const one = async (o) => {
        const s = await play(id, { mode, minutes: FULL ? 30 : minutes, ...o }); runs.push(s);
        const tag = `${id}/${mode} ${JSON.stringify({ ...o, worst30: s.modalsWorst30s, longest: s.gapLongest, waits: s.gateWaits, day: s.days })}`;
        assert.ok(s.sittings > 0 && s.beats > 5, `the run was really played ${tag}`);
        assert.ok(s.modalsWorst30s <= MODAL_BUDGET.max, `sittings in ${MODAL_BUDGET.window} s ${tag}`);
        assert.ok(s.gapLongest <= quiet, `longest quiet stretch, limit ${quiet} s ${tag}`);
        assert.ok(s.modalsPerMinute <= 5, `blocking screens per minute ${tag}`);
        assert.ok(s.gateSeconds <= 0.05 * s.seconds, `time spent waiting at the door ${tag}`);
      };
      for (let seed = 1; seed <= SEEDS; seed++) for (const reader of FULL ? ['steady', 'quick'] : [seed % 2 ? 'steady' : 'quick']) { await one({ seed, reader }); if ((FULL || seed <= 2) && !hosted) await one({ seed, reader, idle: true }); }
      const d = (k) => `${at(runs.map((r) => r[k]), 0.5)}/${at(runs.map((r) => r[k]), 0.95)}/${at(runs.map((r) => r[k]), 1)}`;
      t.diagnostic(`${id} ${mode}: ${runs.length} runs, median/p95/max: sittings in 30 s ${d('modalsWorst30s')}, longest quiet ${d('gapLongest')} s, waits at the gate ${d('gateWaits')}`);
    });
  }
}
/** The director earns its keep: without it, some of the same runs break the budget or the quiet limit. */
export function contrast(id, { minutes = 15, seeds = 3 } = {}) {
  test(`pacing: ${id} without the director breaks what the director keeps`, async () => {
    let broken = 0;
    for (let seed = 1; seed <= seeds; seed++) { const s = await play(id, { seed, reader: 'quick', director: false, minutes }); if (s.modalsWorst30s > MODAL_BUDGET.max || s.gapLongest > QUIET_LIMIT[1]) broken++; }
    assert.equal(broken, seeds);
  });
}
