// When to draw, and at what cost. Pure logic (no DOM, no GL) so that it can be tested in Node.
//   createPacer    — how often the picture is drawn: a phone does not need 120 redraws a second of a planet that
//                    barely moves, and nothing needs redrawing behind an opaque page.
//   createGovernor — adaptive resolution from the measured frame interval, with hysteresis and a growing wait
//                    before it dares to go up again.

export const COVER = Object.freeze({ clear: 0, dimmed: 1, veiled: 2, covered: 3 });
/** Frames per second by situation. Infinity = every call (the display's own rate). */
export const RATES = Object.freeze({
  touch: Object.freeze({ active: 60, play: 30, rest: 24, dimmed: 20, veiled: 12 }),
  mouse: Object.freeze({ active: Infinity, play: Infinity, rest: Infinity, dimmed: Infinity, veiled: Infinity }),
});
export const COVERED_DRAW_FPS = 1;       // keeps the picture roughly current for the moment the page fades away
export const COVERED_LOGIC_FPS = 10;     // camera moves, transits and fades still run to their end (promises depend on them)
export const REST_AFTER = 20;            // seconds without input and without camera movement
const SLACK = 0.002;                     // a display tick may arrive a little early

/** state: { cover, active (dragging, flying), moving (camera in motion), idle (s since input) } */
export function pickRate(touch, { cover = 0, active = false, moving = false, idle = 0 } = {}) {
  const R = touch ? RATES.touch : RATES.mouse;
  if (cover === COVER.veiled) return active ? R.rest : R.veiled;      // reading a card over a faint planet
  if (cover === COVER.dimmed) return active ? R.rest : R.dimmed;
  if (active) return R.active;
  return !moving && idle > REST_AFTER ? R.rest : R.play;
}

/** createPacer(touch) → { tick(dt, state) → null | { dt, draw, budget } }. dt === 0 always draws (thumbnails). */
export function createPacer(touch) {
  let logic = 0, sinceDraw = 0;
  return {
    tick(dt, state) {
      logic += dt; sinceDraw += dt;
      const covered = state.cover === COVER.covered;
      const fps = covered ? COVERED_LOGIC_FPS : pickRate(touch, state);
      if (dt > 0 && logic + SLACK < 1 / fps) return null;
      const out = { dt: Math.min(0.1, logic), draw: dt === 0 || !covered || sinceDraw + SLACK >= 1 / COVERED_DRAW_FPS, budget: covered ? 0 : 1000 / fps };
      logic = 0; if (out.draw) sinceDraw = 0;
      return out;
    },
  };
}

const WARM = 90, SETTLE = 2500, RISE = 8000, RISE_MAX = 120000, REGRET = 45000;

/**
 * createGovernor() → { sample(gapMs, budgetMs, canRise) → 'down' | 'up' | 'collapse' | null, reset(), ema, soft, riseWait }.
 * budgetMs = 0 or Infinity-rate callers: the display's own rate, judged by fixed limits (24 / 48 fps).
 *  down     — too slow for 2.5 s in total: shed resolution first, then a tier
 *  up       — comfortably on pace for 8 s; each rise that had to be taken back doubles the next wait (up to 2 min)
 *  collapse — five gaps in a row above 250 ms: this machine cannot run the tier at all
 */
export function createGovernor() {
  let ema = 16, warm = 0, bad = 0, good = 0, slow = 0, wait = RISE, sinceRise = Infinity, soft = true, last = 0;
  const g = {
    get ema() { return ema; },
    /** false while even blur is too much (the first thing to go). */
    get soft() { return soft; },
    get riseWait() { return wait; },
    reset() { warm = 0; bad = 0; good = 0; slow = 0; },
    sample(gap, budget = 0, canRise = true) {
      if (!(gap > 0) || gap > 3000) { slow = 0; return null; }
      if (gap > 250) {                          // one long gap is a hitch or a tab switch
        if (++slow < 5) return null;
        g.reset(); soft = false; return 'collapse';
      }
      slow = 0; sinceRise += gap;
      const paced = budget > 0 && budget < 1000;
      const b = paced ? Math.max(20, budget) : 0;
      const hi = paced ? b * 1.3 : 42, lo = paced ? b * 1.12 : 21;
      if (++warm < WARM) { ema = Math.min(gap, paced ? b : 34); return null; }
      // a change of rate is not a change of speed: carry the ratio over, not the milliseconds
      if (paced && last && last !== b) ema *= b / last;
      last = b;
      ema += (gap - ema) * 0.05;
      bad = ema > hi ? bad + gap : Math.max(0, bad - gap * 2);
      soft = paced ? ema < b * (soft ? 1.4 : 1.15) : ema < (soft ? 48 : 36);
      if (bad > SETTLE) {
        if (sinceRise < REGRET) wait = Math.min(RISE_MAX, wait * 2);
        sinceRise = Infinity; g.reset(); return 'down';
      }
      if (canRise && ema < lo) { good += gap; if (good > wait) { g.reset(); sinceRise = 0; return 'up'; } } else good = 0;
      return null;
    },
  };
  return g;
}
