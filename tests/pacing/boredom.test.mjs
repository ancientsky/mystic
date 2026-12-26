// Boredom meter as a test (docs/PACING.md): thirty minutes of play per entry, an active and an idle player, with
// thresholds on the gaps between beats and on the density of blocking screens.
import test from 'node:test';
import assert from 'node:assert/strict';
import { entries } from './entries.mjs';
import { runMeter } from './meter.mjs';
import { QUIET_LIMIT } from '../../src/game/director.js';

const LIMITS = { gapLongest: QUIET_LIMIT[1], gapP95: 30, modalsPerMinute: 5, worst30sActive: 2 };
for (const idle of [false, true]) {
  test(`pacing: thirty minutes of the global and Taiwan games with ${idle ? 'an idle' : 'an active'} player stay inside the limits`, async () => {
    for (const e of await entries()) {
      const s = runMeter({ ...e, bot: idle ? null : e.bot, director: true, minutes: 30, seed: 7 });
      const base = runMeter({ ...e, bot: idle ? null : e.bot, director: false, minutes: 30, seed: 7 });
      const tag = `${e.id}/${idle ? 'idle' : 'active'} ${JSON.stringify({ longest: s.gapLongest, p95: s.gapP95, perMin: s.modalsPerMinute, worst30: s.modalsWorst30s, repeat: s.categoryRepeatRate })}`;
      assert.ok(s.seconds >= 30 * 60, tag);
      assert.ok(s.gapLongest <= LIMITS.gapLongest, `longest gap ${tag}`);
      assert.ok(s.gapP95 <= LIMITS.gapP95, `95th percentile ${tag}`);
      assert.ok(s.modalsPerMinute <= LIMITS.modalsPerMinute, `blocking screens per minute ${tag}`);
      if (!idle) assert.ok(s.modalsWorst30s <= LIMITS.worst30sActive, `blocking screens in 30 s ${tag}`);   // an idle run ends sooner: the ending and the next briefing are not the director's to move
      assert.ok(s.modalsWorst30s <= base.modalsWorst30s && s.gapLongest <= Math.max(base.gapLongest + 5, 30), `the director never makes it worse ${tag}`);
    }
  });
}
