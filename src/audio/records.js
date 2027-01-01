// The record player: recorded pieces of the album take turns with the live score. It only knows moods and time; the
// facade (index.js) silences the orchestra while a record is on (`onTake`) and gives it back afterwards.
//
// Rules: the caller must allow records for the moment (setState({ records: true })), so a cutscene, an ending or a
// scripted cue always gets the live score. Crisis is always live. A decision stops the record like it stops the
// orchestra. A file that will not load, or a browser that will not start it, simply means that the live score goes on.
import { TRACKS, albumOf, markHeard, pickTrack, trackById, trimOf } from './soundtrack.js';
import { glide, soon } from './util.js';

const GAPS = { mix: [70, 130], more: [6, 14] };   // seconds of live score between two records
const FIRST = 45;               // and before the first one
const BREATH = 1.5;             // silence between the orchestra and the needle
const GRACE = 25;               // seconds a record may outlast its mood
const PATIENCE = 14;            // seconds to wait for the network
const HOLD_LIMIT = 24;          // as long as the orchestra would hold a chord
export const RECORD_MODES = ['mix', 'more', 'off'];

export function createRecords({ makeElement, onTake = () => {}, allowed = () => true, rnd = Math.random, memory = null, base = '' } = {}) {
  let ctx = null; let el = null; let node = null; let gain = null;
  let mode = 'mix'; let want = { mood: null, records: false };
  let phase = 'idle';           // idle → loading → breath → on → out → idle
  let track = null; let manual = false; let paused = false; let started = false;
  let clock = 0; let last = null; let since = 0; let waited = 0; let gap = FIRST; let odd = 0; let stall = 0; let fails = 0;
  let active = true; let audible = true; let held = 0; let token = 0; let needsGesture = false; let after = null; let fade = 0; let returned = false; let stopAt = 0; let failed = null; // the piece that would not load, until another one starts
  let heard = []; try { const v = memory?.load(); if (Array.isArray(v)) heard = v.filter((x) => trackById(x)); } catch { /* starts afresh */ }
  const listeners = new Set();
  const info = () => ({ id: track?.id ?? null, failed, phase, manual, paused, position: started ? el?.currentTime ?? 0 : 0, duration: track?.seconds ?? 0 });
  const tell = () => { const s = info(); for (const fn of [...listeners]) { try { fn(s); } catch (e) { console.error(e); } } };
  const ramp = (v, seconds) => { if (gain) glide(gain.gain, v, soon(ctx), seconds / 3); };
  const stopped = () => !active || !audible || paused || held > 0;
  const go = (p) => { phase = p; since = clock; };

  function wire() {
    if (el || !ctx) return !!el;
    el = makeElement(); if (!el) return false;
    el.preload = 'auto';
    node = ctx.createMediaElementSource(el); gain = ctx.createGain(); gain.gain.value = 0; node.connect(gain);
    el.addEventListener('playing', () => { stall = 0; fails = 0; if (!active) el.pause(); else if (phase === 'loading') ready(); });   // a start that was still on its way when the page was hidden
    el.addEventListener('waiting', () => { stall = stall || clock || 0.001; });
    el.addEventListener('ended', () => { if (phase === 'on') finish(); });
    el.addEventListener('error', () => { if (phase !== 'idle') fail(); });
    return true;
  }
  const spin = () => { const mine = token; return Promise.resolve(el.play()).then(() => true, (e) => { if (mine !== token) return false; if (e?.name === 'NotAllowedError') { needsGesture = true; fail(true); } else if (e?.name !== 'AbortError') fail(); return false; }); };

  function start(t, byHand) {
    if (!wire()) return false;
    token++; failed = null; track = t; manual = byHand; paused = false; started = false; odd = 0; stall = 0; after = null;
    ramp(0, 0.05); go('loading');
    el.src = base + t.file; if (active) spin(); tell(); return true;
  }
  /** The file is here: the orchestra stops, a breath, then the needle comes down. */
  function ready() {
    el.pause(); try { el.currentTime = 0; } catch { /* not seekable yet: it has hardly begun */ }
    onTake(true); go('breath');
  }
  function needle() {
    go('on'); started = true; heard = markHeard(heard, track.id); try { memory?.save(heard); } catch { /* private window */ }
    if (!stopped()) { ramp(trimOf(track), 0.05); spin(); }
    tell();
  }
  function idle(giveBack = true) {
    const was = track; token++; try { el?.pause(); } catch { /* gone */ }
    track = null; manual = false; paused = false; started = false; waited = 0; go('idle');
    const [a, b] = GAPS[mode] ?? GAPS.mix; gap = a + rnd() * (b - a);
    if (giveBack) onTake(false);
    if (was) tell();
  }
  function fail(quiet = false) { fails++; failed = track?.id ?? null; idle(); if (!quiet) gap *= 2 ** Math.min(fails, 4); }
  function finish() {
    const t = track;
    if (manual) { const next = TRACKS[TRACKS.indexOf(t) + 1]; if (next && albumOf(next) === albumOf(t)) { start(next, true); return; } }   // an album ends where it ends
    idle();
  }
  /** Fade what is playing, then do `then` (default: give the music back to the orchestra). `cut`: the orchestra comes in at once, over the fade. */
  function out(seconds, { then = null, cut = false } = {}) {
    if (phase === 'idle') { then?.(); return; }
    if (phase !== 'on' && phase !== 'out') { idle(!then); then?.(); return; }
    ramp(0, seconds); after = then; returned = cut; if (cut) onTake(false);
    if (phase === 'out') { fade = Math.min(fade, clock - since + seconds); return; }
    fade = seconds; go('out'); tell();
  }
  /** Pause or resume the turntable after a change of `active`, `audible`, `paused` or `held`. */
  function follow() {
    if (phase !== 'on') return;
    if (stopped()) { ramp(0, 0.3); stopAt = clock + 0.35; } else { stopAt = 0; if (el.paused) spin(); ramp(trimOf(track), 0.6); }
  }
  const welcome = () => want.records && Object.hasOwn(GAPS, mode) && audible && active && !held && !needsGesture && allowed();

  return {
    connect(context, dest) { ctx = context; wire(); if (gain) { gain.disconnect(); gain.connect(dest); } },
    setMode(m) { if (!RECORD_MODES.includes(m) || m === mode) return; mode = m; gap = Math.min(gap, m === 'more' ? 8 : gap); if (m === 'off' && !manual && phase !== 'idle') out(1.2); },
    /** The state the score is asked for. `records` must be given each time: a caller who does not know about records does not get them. */
    setState({ mood, records = false } = {}) {
      if (mood !== undefined) want.mood = mood;
      want = { mood: want.mood, records: !!records && want.mood !== 'crisis' && want.mood !== 'none' && !!want.mood };
      if (phase === 'idle' || (manual && want.records)) return;
      if (!want.records) { out(want.mood === 'crisis' ? 0.5 : 0.9, { cut: true }); return; }
      odd = Object.hasOwn(track.moods, want.mood) ? 0 : odd || clock;
    },
    /** Something else needs the floor for a moment: a musical signal, a tune in the scene. */
    yield(seconds = 0.8) { waited = 0; if (phase !== 'idle') out(seconds, { cut: true }); },
    hold(on) { if (on) held ||= Math.max(clock, 0.001); else held = 0; if (held && phase !== 'on' && phase !== 'idle' && phase !== 'out') idle(); follow(); },
    setActive(on) {
      active = on;
      if (phase === 'loading') { if (on) { since = clock; spin(); } else if (manual) el.pause(); else idle(); return; }   // nothing goes on loading behind a hidden page; a piece asked for by hand is picked up again
      if (phase === 'out') { if (!on) { ramp(0, 0.05); el?.pause(); fade = 0; } return; }   // a fade nobody hears is over at once; what was to follow it waits for the page
      if (phase === 'on' && !on) { ramp(0, 0.1); el.pause(); stopAt = 0; } else follow();
    },
    setAudible(on) { audible = on; follow(); },
    /** A press or a key: browsers that refused to start a record will take it now. */
    gesture() {
      if (!needsGesture || !el || phase !== 'idle') return;
      needsGesture = false; gap = Math.min(gap, 5);
      Promise.resolve(el.play()).then(() => { if (phase === 'idle') el.pause(); }, () => {}); // silent (gain 0), but it has to happen inside the press itself
    },
    tick(now) {
      const dt = last === null ? 0 : Math.min(2, Math.max(0, now - last)); last = now; clock += dt; const age = clock - since;
      if (held && clock - held > HOLD_LIMIT) { held = 0; follow(); }
      if (stopAt && clock >= stopAt) { stopAt = 0; if (stopped()) el.pause(); }
      if (!active) return;   // hidden: nothing moves on, nothing starts
      if (phase === 'idle') {
        if (!welcome()) return; waited += dt; if (waited < gap) return;
        const t = pickTrack(want.mood, heard, rnd); if (t) start(t, false); else { waited = 0; gap = 40; }
      } else if (phase === 'loading') { if (age > PATIENCE) fail(); }
      else if (phase === 'breath') { if (age >= (manual ? 0.5 : BREATH)) needle(); }
      else if (phase === 'on') {
        if (!manual && odd && clock - odd > GRACE) out(4);
        else if (stall && !stopped() && clock - stall > 8) fail();
      } else if (phase === 'out' && age >= fade) { const then = after; after = null; idle(!then && !returned); then?.(); }
    },
    /** By hand, from the soundtrack page. At the end of a piece the next one of the album follows. */
    play(id) { const t = trackById(id); if (!t || !ctx) return false; needsGesture = false; held = 0; if (phase === 'on' || phase === 'out') out(0.25, { then: () => start(t, true) }); else start(t, true); return true; },
    pause(on = true) { if (phase !== 'on') return; paused = !!on; manual = true; follow(); tell(); },
    stop() { if (phase !== 'idle') out(0.6); },
    seek(s) { if (phase === 'on' && Number.isFinite(s)) { try { el.currentTime = Math.min(Math.max(0, s), track.seconds - 1); } catch { /* not seekable */ } tell(); } },
    playing: () => phase !== 'idle' && phase !== 'loading',
    info, on(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    dispose() { token++; listeners.clear(); phase = 'idle'; try { el?.pause(); el?.removeAttribute?.('src'); } catch { /* gone */ } },
    TRACKS,
  };
}
