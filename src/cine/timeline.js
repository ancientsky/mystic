// Cutscene timeline: pure scheduling (no DOM, no wall clock), so it can be unit-tested with a fake clock.
//
// Script = { id, beats: Beat[] }
// Beat   = { lines?: Line[], cues?: Cue[], min?, lead?, gap?, tail?, keep?, …shorthand cues (see SHORTHAND) }
// Line   = { key?, text?, params?, role?, gap? }          spoken / subtitled one after another
// Cue    = { at, do, … }                                  `at` in seconds from the start of the beat; negative = from its end

/** Beat properties that expand to a cue at t = 0, in this order. */
export const SHORTHAND = ['aspect', 'theater', 'black', 'sun', 'sweep', 'layer', 'flights', 'channels', 'handsets', 'handheld', 'safe', 'grade', 'music', 'score', 'ambience', 'fx', 'leak', 'transits', 'stinger', 'shots'];
const DEFAULTS = { lead: 0.5, gap: 0.45, tail: 0.9, min: 2 };
/** Longest a cut waits for the bar line. */
export const MAX_WAIT = 2.4;
/** How long a beat may wait for a voice that runs longer than estimated. Speech can never block a cutscene. */
export const MAX_HOLD = 9;

/** Seconds needed to read a line that is not spoken aloud. */
export function readingSeconds(s) {
  const text = String(s ?? '');
  const cjk = (text.match(/[\u3040-\u30ff\u3400-\u9fff]/g) || []).length;
  return Math.min(14, Math.max(1.8, cjk * 0.17 + (text.length - cjk) / 15 + 0.7));
}

/** Split prose into speakable chunks at sentence ends; short sentences are merged up to a comfortable subtitle length. */
export function splitProse(source) {
  const text = String(source ?? '').replace(/\s*\n+\s*/g, ' ').trim();
  if (!text) return [];
  const isCjk = /[\u3040-\u30ff\u3400-\u9fff]/.test(text);
  const limit = isCjk ? 46 : 120;
  const parts = text.match(/[^.!?。！？]+(?:[.!?。！？]+["”」』）)]*|$)/g) ?? [text];
  const out = [];
  for (const raw of parts) {
    const p = raw.trim(); if (!p) continue;
    const last = out[out.length - 1];
    if (last && (last.length + p.length <= limit || p.length < (isCjk ? 5 : 10))) out[out.length - 1] = isCjk ? last + p : `${last} ${p}`;
    else out.push(p);
  }
  return out;
}

/** Expand a script into beats with resolved durations and sorted cues. `estimate(line)` returns seconds. */
export function compile(script, { estimate = (l) => readingSeconds(l.text ?? l.key) } = {}) {
  let start = 0;
  const beats = (script.beats ?? []).filter(Boolean).map((b, index) => {
    const lead = b.lead ?? DEFAULTS.lead; const gap = b.gap ?? DEFAULTS.gap;
    const events = []; let t = lead; let order = 0;
    for (const line of b.lines ?? []) {
      const seconds = Math.max(0.5, estimate(line) || 0);
      events.push({ at: t, do: 'say', line, seconds, order: 1000 + order++ });
      t += seconds + (line.gap ?? gap);
    }
    const spoken = b.lines?.length ? t - (b.lines[b.lines.length - 1].gap ?? gap) + (b.tail ?? DEFAULTS.tail) : 0;
    const duration = Math.max(b.min ?? DEFAULTS.min, spoken);
    if (!b.keep) events.push({ at: 0, do: 'clear', order: -2 });
    for (const k of SHORTHAND) if (b[k] !== undefined) events.push({ at: 0, do: k, value: b[k], order: -1 });
    for (const c of b.cues ?? []) if (c) events.push({ ...c, at: Math.min(duration, Math.max(0, (c.at ?? 0) < 0 ? duration + c.at : c.at ?? 0)), order: order++ });
    events.sort((a, z) => a.at - z.at || a.order - z.order);
    const beat = { index, sync: b.sync, id: b.id ?? null, start, duration, events };
    start += duration;
    return beat;
  });
  return { id: script.id, beats, duration: start };
}

/**
 * createPlayer(timeline, { fire(event, beat), say(line) → Promise, gate?(beat) → may the cut happen now? }) → { tick(dt), next(), stop(), pause(), resume(), done, … }
 * The owner calls tick(dt) with elapsed seconds. A beat waits for unfinished speech before the next line or before it ends, at most MAX_HOLD.
 */
export function createPlayer(timeline, { fire, say, gate } = {}) {
  let i = -1; let t = 0; let cursor = 0; let speaking = 0; let speechToken = 0; let hold = 0; let wait = 0; let paused = false; let state = 'idle'; let resolve;
  const done = new Promise((r) => { resolve = r; });
  const finish = (how) => { if (state === 'ended') return; state = 'ended'; speechToken++; resolve(how); };
  const enter = (n) => {
    i = n; t = 0; cursor = 0; hold = 0; wait = 0; speaking = 0; speechToken++;
    if (i >= timeline.beats.length) finish('done');
  };
  const safe = (fn, ...a) => { try { return fn?.(...a); } catch (e) { console.error('[cine] cue failed', e); return undefined; } };
  const run = (ev, beat) => {
    if (ev.do !== 'say') { safe(fire, ev, beat); return; }
    safe(fire, ev, beat);
    const mine = speechToken; speaking++;
    Promise.resolve(safe(say, ev.line)).catch(() => {}).then(() => { if (mine === speechToken) speaking = Math.max(0, speaking - 1); });
  };
  function tick(dt) {
    if (state === 'ended' || paused || !(dt >= 0)) return;
    if (state === 'idle') { state = 'playing'; enter(0); if (state === 'ended') return; }
    let left = dt; let guard = 0;
    while (guard++ < 500 && state === 'playing') {
      const beat = timeline.beats[i]; const ev = beat.events[cursor];
      const due = ev ? ev.at : beat.duration;
      const step = Math.max(0, due - t);
      if (step > left) { t += left; return; }
      const gated = !ev || ev.do === 'say';
      if (gated && speaking > 0 && hold < MAX_HOLD) { t = due; hold += left - step; return; } // wait for the voice
      // The cut itself waits for the music, briefly; the last frame of the scene does not.
      if (!ev && gate && i < timeline.beats.length - 1 && wait < MAX_WAIT && !safe(gate, beat)) { t = due; wait += left - step; return; }
      t = due; left -= step;
      if (gated) { if (speaking > 0) { speaking = 0; speechToken++; } hold = 0; } // give up on a voice that never ends
      if (ev) { cursor++; run(ev, beat); } else enter(i + 1);
    }
  }
  return {
    tick, done,
    /** Jump to the next beat (or finish). */
    next() { if (state === 'playing') { enter(i + 1); if (state === 'playing') tick(0); } },
    stop() { finish('skipped'); },
    pause() { paused = true; }, resume() { paused = false; },
    get state() { return state; }, get beat() { return i; }, get time() { return t; },
    get elapsed() { return i < 0 ? 0 : (timeline.beats[Math.min(i, timeline.beats.length - 1)]?.start ?? 0) + t; },
  };
}
