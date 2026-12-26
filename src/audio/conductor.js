// The conductor: reads the spotting sheet, asks the orchestrator for a cue,
// and performs it with rubato on the audio clock. Mood changes land on a bar,
// decisions make the music hold its breath, and silence is part of the score.

import { DRIVES, FORMS, arrange } from './arrange.js';
import { KEYS, MOODS, chooseCue, eraFor } from './cues.js';
import { THEMES } from './themes.js';
import { clamp, db, lerp, soon } from './util.js';

const RANK = { crisis: 3, tension: 2, phantom: 2 };
const rank = (m) => RANK[m] ?? (m ? 1 : 0);
const STEP = 0.25;               // beats per scheduling step
/** Level trims in dB by form: intimate cues are brought forward, as a scoring mixer would. */
const LIFT = { solo: 3, air: 5, chamber: 3, elegiac: 3, broken: 2, full: 0, triumphant: -0.5 };
const FORWARD = { taiwan: 3.5, investigator: 2.5, unknown: 1, loss: 1.5 }; // thinly scored themes
const SAFE = 0.25;               // seconds always scheduled at once
const HOLD_LIMIT = 24;           // seconds a fermata may last before the music moves on by itself

export function createConductor(ctx, orch, mixer, rnd) {
  let mood = null;
  let pending = null;
  let target = 0.3;
  let x = 0.3;
  let theme = null;              // caller's theme request
  let form = null;
  let era = 'now';
  let once = false;              // play one cue, then stop
  let cue = null;
  let next = null;
  let nextT = 0;
  let beat = 0;
  let idx = 0;
  let spb = 1;                   // seconds per beat right now
  let restUntil = 0;
  let lastKey = 0;
  let opening = 0;
  let held = [];
  let hold = null;               // { from, notes } during a fermata
  let signalled = false;
  let calm = false;
  let rejoins = 0;
  const history = [];
  const log = [];

  const spec = () => MOODS[mood];
  const lv = () => clamp(x);
  const keep = (v) => { if (v) { held = held.filter((h) => !h.freed); held.push(v); } return v; };
  const releaseAll = (t, tc) => { for (const v of held) v.release(t, tc); held = []; };
  const chordNow = () => (cue ? cue.voices.findLast((c) => c.t <= beat + 1e-6) ?? cue.voices[0] : { bass: 38, tenor: 53, alto: 57, s2: 65 });
  const keyNow = () => cue?.key ?? 0;

  function plan() {
    const m = spec();
    const now = lv();
    let pick;
    if (!theme && m.opening && opening < m.opening.length) pick = m.opening[opening++];
    else pick = chooseCue(mood, now, history, rnd, { theme });
    const [id, chosen] = pick;
    const f = form ?? chosen;
    // Keys: a first statement is at home; later ones may visit relatives.
    let key = 0;
    if (history.length > 1 && !form) {
      let r = rnd() * KEYS.reduce((n, k) => n + k[1], 0);
      for (const [k, w] of KEYS) { r -= w; if (r <= 0) { key = k; break; } }
      if (key === lastKey && rnd() < 0.5) key = 0;
    }
    let drive = m.drive;
    if (drive === 'pursuit' && now < 0.36) drive = 'pulse';
    if (drive === 'siege' && (now < 0.3 || calm)) drive = 'pursuit';
    if (f === 'triumphant' || f === 'full' || (mood === 'phantom' && now < 0.2)) drive = mood === 'crisis' ? drive : 'none';
    const c = arrange(id, f, { key, drive, rnd });
    c.base = m.bpm ? lerp(...m.bpm, now) : c.bpm * lerp(...m.tempo, now);
    c.rest = lerp(m.rest[1], m.rest[0], now) * (0.7 + rnd() * 0.6);
    c.free = !m.bpm;
    history.push(`${id}/${f}`);
    if (history.length > 24) history.shift();
    lastKey = key;
    orch.prepare(new Set(c.notes.map((n) => n.i)));
    return c;
  }

  function begin(t) {
    cue = next ?? plan();
    next = null;
    beat = 0; idx = 0;
    spb = 60 / cue.base;
    mixer.setDelayTime(spb * 0.75, t);
    log.push({ at: t, id: cue.id, form: cue.form, drive: cue.drive, key: cue.key, bars: cue.bars, bpm: Math.round(cue.base) });
    if (log.length > 400) log.shift();
    level();
  }

  const level = () => orch.setLift(db(cue.drive === 'none' ? LIFT[cue.form] + (cue.form === 'full' || cue.form === 'triumphant' ? 0 : FORWARD[cue.id] ?? 0) : cue.drive === 'siege' ? -1.5 : 0.5));

  /** Time as a player feels it: phrases press forward and give way, endings broaden. */
  function tempo() {
    const m = spec();
    const want = 60 / (m.bpm && !cue.free ? lerp(...m.bpm, lv()) : cue.base);
    if (!cue.free) return (spb += (want - spb) * 0.04);
    const phrase = (beat % (cue.meter * 4)) / (cue.meter * 4);
    const left = cue.beats - beat;
    let f = 1 - 0.035 * Math.sin(Math.PI * phrase) + (phrase > 0.93 ? 0.07 : 0);
    if (left <= cue.meter) f *= 1 + 0.32 * (1 - left / cue.meter);  // ritardando into the last bar line
    const f2 = Math.abs(beat - cue.climax) < 0.01 ? 0.05 : 0;       // a breath on the summit
    return (spb = want * (f + f2));
  }

  function sound(n, t) {
    if (n.lo !== undefined && lv() < n.lo) return;
    if (n.hi !== undefined && lv() > n.hi) return;
    const v = clamp(n.v * (0.84 + 0.26 * lv()), 0.02, 1);
    const at = t + (n.t - beat) * spb + (cue.drive === 'none' ? rnd() * 0.012 : rnd() * 0.004);
    const voice = orch.play(n.i, n.m, at, n.d * spb, v, n.sw ? { sw: true } : undefined);
    if (voice && n.d * spb > 0.8) keep(voice);
  }

  function enter(t) {
    const from = mood;
    const up = rank(pending) > rank(from) && !!from;
    const down = rank(pending) < rank(from) && rank(from) > 1;
    mood = pending;
    pending = null;
    mixer.setSurface(true);
    signalled = false;
    next = null; hold = null; opening = 0;
    if (!from) x = target;
    releaseAll(t, up ? 0.22 : 0.6);
    const sting = spec().stinger;
    if (sting) {
      restUntil = t + stinger(sting, t);
    } else if (up) {
      // The arrival is scored: low brass, drum and gong on the bar line.
      for (const m of [26, 38, 45, 50]) keep(orch.play('trombone', m + 0, t, 2.4, mood === 'crisis' ? 0.9 : 0.55));
      keep(orch.play('cb', 26, t, 3, 0.7));
      orch.play('bass', null, t, 2, mood === 'crisis' ? 0.95 : 0.7);
      if (mood === 'crisis') orch.play('gong', null, t, 4, 0.6);
      restUntil = t;
    } else if (down) {
      // Coming out of danger: one high note, one low, and a breath before the next idea.
      keep(orch.play('vn1', 81, t, 4.5, 0.26, { sw: true }));
      keep(orch.play('cb', 38, t, 5, 0.3));
      restUntil = t + 4.2;
    } else restUntil = from ? t + 0.4 : t;
    cue = null;
  }

  /** Lift into a bar line that is still ahead: roll and cymbal, if there is room for them. */
  function signal(t, beats) {
    signalled = true;
    const d = beats * spb;
    if (rank(pending) <= rank(mood) || d < 0.7 || !mood) return;
    orch.play('swell', null, t, d, 0.6);
    keep(orch.play('roll', chordNow().bass + keyNow(), t, d, 0.6));
  }

  /** One scored event in the key and harmony of the moment. Returns its length in seconds. */
  function stinger(kind, t) {
    const c = chordNow();
    const k = keyNow();
    const b = c.bass + k;
    const p = (part, m, at, d, v, o) => keep(orch.play(part, m, t + at, d, v, o));
    switch (kind) {
      case 'victory':
        [50, 57, 62, 66].forEach((m, i) => p('horn', m, i * 0.12, 3.4 - i * 0.12, 0.85));
        [62, 66, 69, 74].forEach((m, i) => p('trumpet', m, 0.36 + i * 0.12, 2.8 - i * 0.12, 0.75));
        [38, 50].forEach((m) => p('trombone', m, 0, 3.4, 0.8));
        [66, 69, 74, 78].forEach((m) => p('vn1', m, 0.4, 3, 0.75));
        p('timp', 50, 0, 2, 0.95); p('bass', null, 0, 3, 0.9); p('cymbal', null, 0.72, 4, 0.6);
        [86, 90, 93, 98].forEach((m, i) => p('glock', m, 0.72 + i * 0.13, 2, 0.4));
        return 4.2;
      case 'defeat':
        for (const m of [26, 38]) p('trombone', m + 12, 0, 4, 0.75);
        p('cb', 38, 0, 6, 0.7); p('gongsoft', null, 0, 6, 0.8); p('bass', null, 0, 3, 0.7);
        [[62, 0.4], [61, 1.9], [60, 3.4], [57, 5]].forEach(([m, at]) => p('piano', m, at, 3, 0.45));
        return 8;
      case 'badnews': // the floor drops and one note stays
        p('cb', b - 12, 0, 6, 0.55); p('trem', c.s2 + k + 1, 0, 5, 0.3, { sw: true }); p('gongsoft', null, 0, 5, 0.5);
        p('piano', b, 0, 4, 0.5); p('piano', b - 12, 0.02, 4, 0.5);
        return 5;
      case 'loss':
        p('violin', c.s2 + k + 12, 0, 2.4, 0.4); p('violin', c.s2 + k + 11, 2.4, 3.6, 0.32); p('cb', b - 12, 0, 6, 0.35); p('harp', b + 12, 0, 4, 0.4);
        return 6;
      case 'discovery':
        [c.tenor, c.alto, c.s2, c.tenor + 12, c.alto + 12].forEach((m, i) => p(i < 3 ? 'harp' : 'celesta', m + k + 12, i * 0.11, 3, 0.45));
        p('vn2', c.s2 + k + 12, 0.3, 3, 0.35, { sw: true }); p('horn', c.tenor + k, 0.3, 2.6, 0.4, { sw: true });
        return 3.4;
      case 'reveal':
        orch.play('scrape', null, t, 2, 0.5);
        [b, b + 1, b + 7].forEach((m) => p('trombone', m, 0.6, 3.4, 0.6, { sw: true }));
        p('bass', null, 0.6, 3, 0.8); p('glass', 78, 0.8, 5, 0.4); p('cb', b - 12, 0.6, 5, 0.6);
        return 5.5;
      case 'question':
        p('vibes', c.alto + k + 12, 0, 4, 0.4); p('celesta', c.s2 + k + 18, 0.5, 3, 0.35); p('trem', c.s2 + k, 0.2, 3, 0.22, { sw: true });
        return 4;
      case 'resolve':
        [c.tenor, c.alto, c.s2].forEach((m, i) => p(['vc', 'va', 'vn2'][i], m + k, 0, 3.6, 0.45, { sw: true }));
        p('horn', b + 12, 0, 3.4, 0.45); p('timp', b, 0, 2, 0.4); p('harp', c.s2 + k + 12, 0.1, 3, 0.4);
        return 3.8;
      default: return 0;
    }
  }

  function fermata(t) {
    const c = chordNow();
    const k = keyNow();
    releaseAll(t, 0.5);
    // What is left: a fifth in the basses and one thread of violin, re-bowed softly while we wait.
    const breathe = (at) => {
      keep(orch.play('cb', c.bass + k - 12, at, 8.4, 0.3, { sw: true }));
      keep(orch.play('vn1', c.s2 + k + 12, at + 0.4, 8, 0.2, { sw: true }));
      if (rank(mood) > 1) keep(orch.play('trem', c.alto + k, at + 1, 7, 0.2, { sw: true }));
    };
    hold.breathe = breathe;
    hold.since = t;
    hold.again = t + 7.4;
    breathe(t);
  }

  function stepOnce() {
    const atBar = Math.abs(beat % cue.meter) < 1e-6;
    if (pending) {
      const urgent = rank(pending) > 2 || pending === 'victory' || pending === 'defeat';
      if (atBar || (urgent && Math.abs(beat % 1) < 1e-6 && signalled)) { enter(nextT); return; }
      if (!signalled) signal(nextT, urgent ? Math.ceil(beat + 1) - beat : cue.meter - (beat % cue.meter));
    }
    if (hold && !hold.since && Math.abs(beat % 1) < 1e-6) { fermata(nextT); return; }
    const spbNow = tempo();
    const until = beat + STEP - 1e-6;
    while (idx < cue.notes.length && cue.notes[idx].t < until) {
      const n = cue.notes[idx++];
      if (n.t >= beat - 1e-6) sound(n, nextT);
    }
    nextT += STEP * spbNow;
    beat += STEP;
    x += (target - x) * 0.05;
    // Think one cue ahead so its instruments are already in the room.
    if (!next && !once && cue.beats - beat < cue.meter * 4 && !pending) next = plan();
    if (beat >= cue.beats - 1e-6) {
      if (once) { mood = null; cue = null; once = false; return; }
      restUntil = nextT + (cue.rest > 0.4 ? cue.rest : 0);
      if (cue.rest > 5 && !cue.open && rnd() < 0.5) { // the hall is not quite empty
        keep(orch.play('vn1', cue.tonic + cue.key + 84, nextT, cue.rest - 1, 0.13, { sw: true }));
      }
      cue = null;
    }
  }

  return {
    setState(s) {
      if (s.theme !== undefined && s.theme !== theme) { theme = s.theme && Object.hasOwn(THEMES, s.theme) ? s.theme : null; next = null; }
      if (s.era !== undefined) { const e = eraFor(s.era); if (e !== era) { era = e; orch.setEra(e); next = null; } }
      if (s.mood === null || s.mood === 'none') {
        const t = soon(ctx, 0.03);
        releaseAll(t, 0.9);
        mixer.setSurface(false);
        mood = pending = cue = next = hold = null;
      } else if (MOODS[s.mood]) pending = s.mood === mood ? null : s.mood;
      if (s.intensity !== undefined) target = s.intensity;
    },
    /** Audition or cutscene use: one theme in one form, from the top. */
    playCue({ theme: id, form: f = 'chamber', drive = 'none', key = 0, bpm, intensity = 0.7, once: single = true }) {
      if (!Object.hasOwn(THEMES, id) || !FORMS.includes(f) || !DRIVES.includes(drive)) return 0;
      const t = soon(ctx, 0.06);
      releaseAll(t, 0.4);
      mood = drive === 'none' ? 'hope' : drive === 'siege' ? 'crisis' : 'tension';
      pending = null; hold = null; once = single; x = target = intensity;
      cue = arrange(id, f, { key, drive, rnd });
      cue.base = bpm ?? (drive === 'none' ? cue.bpm : lerp(...MOODS[mood].bpm, intensity));
      cue.free = drive === 'none' || !!bpm;
      cue.rest = 0;
      beat = 0; idx = 0; spb = 60 / cue.base; nextT = t; next = null;
      level();
      orch.prepare(new Set(cue.notes.map((n) => n.i)));
      return (cue.beats * 60) / cue.base;
    },
    tick(now, horizon) {
      if (!mood && !pending) return;
      if (nextT < now) { if (nextT) rejoins++; nextT = soon(ctx, 0.04); } // first start, or the page stalled: rejoin, never burst
      let steps = 0;
      while (nextT < now + horizon) {
        // Refill a long look-ahead over several ticks: a quarter second is safe, the rest can wait its turn.
        if (nextT > now + SAFE && ++steps > 2) return;
        if (hold?.since) {
          if (pending) { enter(nextT); continue; }
          if (hold.done || nextT - hold.since > HOLD_LIMIT) {
            // Pick the tune up at the next phrase, not in the middle of a thought.
            const phrase = cue.meter * 4;
            const to = Math.min(cue.beats, Math.ceil((beat + 0.01) / phrase) * phrase);
            hold = null;
            releaseAll(nextT + 0.3, 0.4);
            if (to >= cue.beats) { cue = null; restUntil = nextT; } else { beat = to; while (idx < cue.notes.length && cue.notes[idx].t < beat - 1e-6) idx++; }
            continue;
          }
          if (nextT >= hold.again) { hold.breathe(nextT); hold.again = nextT + 7.4; }
          nextT += 0.25;
          x += (target - x) * 0.05;
          continue;
        }
        if (!cue) {
          if (pending) { enter(nextT); continue; }
          if (!mood) return;
          if (nextT < restUntil) { nextT = Math.min(restUntil, nextT + 0.25); x += (target - x) * 0.05; continue; }
          begin(nextT);
        }
        stepOnce();
        if (!mood && !pending) return;
      }
    },
    /** A decision is on the table: broaden and wait. `false` lets the music go on. */
    hold(on) {
      if (on) { if (mood && !hold && cue) hold = {}; } else if (hold) { if (hold.since) hold.done = true; else hold = null; }
    },
    stinger(kind) {
      if (!mood) { stinger(kind, soon(ctx, 0.03)); return; }
      const wait = cue && !hold?.since ? (Math.ceil(beat) - beat) * spb : 0; // on the next beat
      stinger(kind, Math.max(soon(ctx, 0.02), nextT + wait));
    },
    /** Pitch classes sounding now, so effects can agree with the harmony. */
    harmony() {
      if (!cue) return null;
      const c = chordNow();
      return { root: (c.bass + cue.key) % 12, pcs: [c.bass, c.tenor, c.alto, c.s2].map((n) => (n + cue.key) % 12) };
    },
    setCalm(v) { calm = v; orch.setCalm(v); },
    log,
    info: () => ({
      mood, pending, intensity: x, era, theme: cue?.id ?? null, form: cue?.form ?? null, drive: cue?.drive ?? null, key: cue?.key ?? 0,
      bar: cue ? Math.floor(beat / cue.meter) + 1 : 0, bars: cue?.bars ?? 0, bpm: Math.round(60 / spb), holding: !!hold?.since, resting: !!mood && !cue, rejoins,
    }),
  };
}
