// Sim → audio binding. The score is directed the way a film is spotted: which theme, how large, and when to be silent
// follow from the state of the story (nextScore); one prioritised effect per moment; radio call-outs; a place per
// scene. docs/AUDIO_API.md is the vocabulary. Every call is optional-chained: audio may be missing or locked.
import { T } from '../../ui/kit/dom.js';

const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const q = (x) => Math.round(x * 20) / 20;

const MILESTONE_SFX = { 'sim.news.pheic_declared': ['pheic', 10], 'sim.news.vaccine_approved': ['milestone', 9], 'sim.news.program_ready': ['research.done', 4, 0.7],
  'sim.news.pathogen_identified': ['research.done', 8], 'sim.news.pathogen_identified_novel': ['impact', 8], 'sim.news.operation_start': null };
/** Effect for a SimEvent: { name, prio, gain } or null. The caller plays only the most important ones each day. */
export function sfxFor(ev) {
  if (!ev) return null;
  const mk = (name, prio, gain = 1) => ({ name, prio, gain });
  switch (ev.type) {
    case 'variant': return mk('variant', 9);
    case 'alert': return ev.sev === 'critical' ? mk('alert.critical', 10) : mk('alert.major', 6);
    case 'signal': return mk('radio', 3, 0.8);
    case 'milestone': { if (ev.key in MILESTONE_SFX) { const m = MILESTONE_SFX[ev.key]; return m ? mk(m[0], m[1], m[2] ?? 1) : null; } return ev.sev === 'critical' ? mk('alert.major', 7) : mk('milestone', 5, 0.85); }
    case 'team': return ev.key === 'sim.news.team_arrived' ? mk('arrive', 4, 0.8) : mk('deploy', 4, 0.8);
    case 'tech': return ev.ok === false ? mk('impact', 6, 0.8) : mk('research.done', 5);
    case 'advisor': return mk('radio', 2, 0.55);
    case 'objective': return ev.status === 'done' ? mk('milestone', 4, 0.7) : ev.status === 'failed' ? mk('alert.minor', 3) : mk('tick', 1, 0.8);
    case 'news': return ev.sev === 'critical' ? mk('alert.critical', 8) : ev.sev === 'bad' ? mk('alert.major', 6) : ev.sev === 'warn' ? mk('alert.minor', 2, 0.7) : ev.sev === 'good' ? mk('milestone', 3, 0.6) : null;
    default: return null;
  }
}

const CALLOUTS = {
  'sim.news.outbreak_detected': { key: 'hud.radio.detected', pick: ['country'], prio: 3 },
  'sim.news.pathogen_identified': { key: 'hud.radio.identified', pick: ['agent'], prio: 2 },
  'sim.news.pathogen_identified_novel': { key: 'hud.radio.novel', pick: ['agent'], prio: 3 },
  'sim.news.pheic_declared': { key: 'hud.radio.pheic', pick: [], prio: 3 },
  'sim.news.variant_detected': { key: 'hud.radio.variant', pick: ['country'], prio: 2 },
  'sim.news.vaccine_approved': { key: 'hud.radio.vaccine', pick: [], prio: 3 },
  'sim.news.source_controlled': { key: 'hud.radio.source', pick: [], prio: 1 },
  'sim.news.hospital_overload': { key: 'hud.radio.overload', pick: ['country'], prio: 1, every: 45 },
  'sim.news.country_cleared': { key: 'hud.radio.cleared', pick: ['country'], prio: 0, every: 40 },
  'sim.news.tech_failed': { key: 'hud.radio.trialFailed', pick: ['tech'], prio: 1 },
  'sim.news.coverup_exposed': { key: 'hud.radio.coverup', pick: ['country'], prio: 1, every: 30 },
  'sim.adv.mandate_risk': { key: 'hud.radio.mandate', pick: [], prio: 2, every: 60 },
};
/** Radio call-out for a SimEvent: { key, params, prio, every } or null. Params are sim data only, never player text. */
const WORD = /^[\p{L}\p{N} .,'’()\-·]{1,48}$/u;
const KEYREF = /^@(sim|events|hud)\.[A-Za-z0-9_.]{1,90}$/;
function speakable(v) {
  if (typeof v === 'number') return Number.isFinite(v) ? v : undefined;
  if (typeof v === 'string') return WORD.test(v) || KEYREF.test(v) ? v : undefined;   // '@sim.…' is a dictionary key of the engine's own, resolved by t()
  if (v && typeof v === 'object' && !Array.isArray(v)) { const o = {}; for (const l of ['zh', 'en', 'ja']) { if (typeof v[l] !== 'string' || !WORD.test(v[l])) return undefined; o[l] = v[l]; } return o; }
  return undefined;
}
export function calloutFor(ev) {
  const c = ev && CALLOUTS[ev.key]; if (!c) return null;
  const params = {};
  // spoken lines never carry free text from a (possibly imported) save: numbers pass, a name must be one of the
  // engine's own trilingual name objects or a short plain word, everything else is dropped
  // a line with a hole in it is never spoken or shown: without its name the call-out is dropped
  for (const k of c.pick) { const v = ev.params?.[k]; const ok = speakable(v); if (ok === undefined || ok === '') return null; params[k] = ok; }
  return { key: c.key, params, prio: c.prio, every: c.every || 0 };
}

/** Reported deaths at which the score stops and mourns (each is crossed once per run). */
export const DEATH_MARKS = [100, 1000, 10000, 100000, 1000000, 10000000];
export const deathMark = (deaths) => { let n = 0; for (const m of DEATH_MARKS) if (deaths >= m) n++; return n; };

/**
 * The cue sheet. Pure. prev = { mood, intensity, theme }.
 * f = { tension, receding, detected, pending, confidence 0..1, day, mournUntil, earnedUntil,
 *       base: { mood, theme, intensity, silent } (a campaign's own colour, optional) }
 * → { mood, intensity, theme }   (theme null = the conductor's choice; forms follow from mood × intensity:
 *   low = solo, mid = chamber, high = full; `tension`/`crisis` play broken forms; `hope` ≥ 0.5 may go triumphant)
 *
 *   silence            the story asked for it (base.silent)
 *   crisis             tension > 0.70 (leaves below 0.55); the commander's own theme, broken, when credibility is gone
 *   elegy              for some days after a death milestone, unless the house is on fire
 *   broken main theme  credibility collapsed (confidence < 0.2) outside a crisis
 *   hope, full         only when earned: a real turning point in the last days and the epidemic receding
 *   hope, chamber      receding without a turning point: relief, not triumph
 *   tension            growth, or a decision waiting
 *   base, solo         quiet days: the campaign's mood (calm / mystery / phantom / taiwan) at low intensity
 */
export function nextScore(prev, f = {}) {
  const { tension = 0, receding = false, detected = false, pending = false, confidence = 1, day = 0, mournUntil = -1, earnedUntil = -1 } = f;
  const base = f.base || {}; const was = prev?.mood || '';
  if (base.silent) return { mood: 'none', intensity: 0, theme: null };
  const baseMood = base.mood || 'calm'; const own = base.theme || null;
  const collapsed = confidence < 0.2 || (prev?.theme === 'main' && (was === 'tension' || was === 'crisis') && confidence < 0.27);
  const crisis = tension > 0.7 || (was === 'crisis' && tension >= 0.55);
  if (crisis) return { mood: 'crisis', intensity: q(clamp(0.45 + (tension - 0.55) * 1.25, 0.4, 1)), theme: collapsed ? 'main' : null };
  if (day < mournUntil) return { mood: 'elegy', intensity: q(clamp(0.1 + tension * 0.3, 0.1, 0.28)), theme: null };
  if (collapsed) return { mood: 'tension', intensity: q(clamp(0.35 + tension * 0.5, 0.35, 0.7)), theme: 'main' };
  const easing = detected && receding && (tension < 0.46 || (was === 'hope' && tension < 0.56));
  if (easing) {
    const earned = day < earnedUntil;
    return { mood: 'hope', intensity: q(earned ? clamp(0.7 - tension * 0.4, 0.5, 0.7) : clamp(0.3 - tension * 0.2, 0.2, 0.28)), theme: earned ? null : (own && baseMood !== 'calm' ? null : 'responders') };
  }
  if (tension >= 0.3 || (was === 'tension' && tension >= 0.22) || pending) {
    // a campaign keeps its own colour through moderate pressure and gives way to the pursuit music above it
    const keep = baseMood !== 'calm' && tension < 0.5;
    let x = clamp(0.3 + (tension - 0.22) * 1.05, 0.3, 0.8); if (pending) x = clamp(x + 0.1, 0, 0.85);
    return keep ? { mood: baseMood, intensity: q(clamp(x, 0.3, 0.6)), theme: own } : { mood: 'tension', intensity: q(x), theme: baseMood !== 'calm' ? own : null };
  }
  const x = clamp((base.intensity ?? 0.12) + tension * 1.1, 0.1, baseMood === 'calm' ? 0.5 : 0.42);
  return { mood: baseMood, intensity: q(x), theme: baseMood === 'calm' ? null : own };
}

/** The mood and level only (the first version of this contract). */
export function nextMusic(prev, f) { const { mood, intensity } = nextScore(prev, f); return { mood, intensity }; }

/** May a recorded piece of the album stand in for this score? Not for a crisis, nor when the score is telling something: credibility gone, a victory earned. */
export const recordsFit = ({ mood, intensity, theme }) => mood !== 'none' && mood !== 'crisis' && theme !== 'main' && !(mood === 'hope' && intensity >= 0.5);

/** Where the scene is: the room behind the score. Pure. */
export function placeFor(view, base) {
  if (base?.place) return base.place;
  const g = view?.global || {};
  if ((g.hospitalsOverloaded || 0) >= 3) return 'hospital-night';
  return 'ops-room';
}

const TURNING = new Set(['sim.news.vaccine_approved', 'sim.news.source_controlled']);
const STINGER = { 'sim.news.vaccine_approved': 'resolve', 'sim.news.source_controlled': 'resolve', 'sim.news.pathogen_identified': 'discovery', 'sim.news.pathogen_identified_novel': 'reveal', 'sim.news.outbreak_detected': 'question' };

export function createAudioBinding({ app, world, screen, enabled = () => true, now = () => performance.now() }) {
  const A = () => app.audio;
  let music = { mood: '', intensity: -1, theme: undefined }; let quiet = false; let batch = []; let lastCall = -1e9; let locked = false;
  let place = ''; let marks = -1; let mournUntil = -1; let earnedUntil = -1; let pendingStinger = null; let lastDay = -1;
  const lastByKey = new Map(); const pos = { x: 0, y: 0, visible: false };

  function panOf(ci) {
    const c = world.countries[ci]; if (!c) return 0;
    try { screen(c.lat, c.lon, pos); } catch { return 0; }
    return pos.visible ? clamp((pos.x / Math.max(1, globalThis.innerWidth || 1)) * 2 - 1, -1, 1) * 0.7 : 0;
  }
  const setPlace = (kind, level = 0.5) => { if (kind !== place) { place = kind; A().setAmbience?.({ kind, level: kind === 'none' ? 0 : level }); } };
  return {
    start(view) { if (view) marks = deathMark(view.global?.repDeaths || 0); setPlace('ops-room'); },
    /** Queue the effect for an event; flushDay() plays the top two. */
    onEvent(ev, day) {
      if (quiet) return;
      const s = sfxFor(ev); if (s) batch.push({ ...s, ci: ev.ci });
      if (ev && TURNING.has(ev.key)) earnedUntil = day + 14;
      if (ev && STINGER[ev.key]) pendingStinger = STINGER[ev.key];
      const c = enabled() && !locked ? calloutFor(ev) : null;
      if (c) {
        if (c.every && day - (lastByKey.get(c.key) ?? -1e9) < c.every) return;
        const t = now(); if (t - lastCall < 5200 && c.prio < 3) return;
        lastCall = t; lastByKey.set(c.key, day);
        Promise.resolve(app.say(T(c.key, c.params), { role: 'ops', priority: c.prio })).catch(() => {});
      }
    },
    flushDay() {
      if (pendingStinger) { if (!locked && !quiet) A().stinger?.(pendingStinger); pendingStinger = null; }
      if (!batch.length) return;
      batch.sort((a, b) => b.prio - a.prio);
      const top = batch.slice(0, batch[0].prio >= 8 ? 1 : 2); batch = [];
      for (const s of top) A().sfx?.(s.name, { gain: s.gain, pan: Number.isInteger(s.ci) ? panOf(s.ci) : 0 });
    },
    /**
     * Daily score update plus the tension layers (heartbeat when it is going badly, crackle during explosive growth).
     * opts.base = a campaign's { mood, theme, intensity, silent, place } (docs/CAMPAIGN_API.md §7a `plugin.score`).
     */
    syncDay(view, tension, { ticking = false, speed = 1, base = null } = {}) {
      if (quiet || locked) return;
      const g = view.global; const day = view.day;
      // a death milestone: the score stops and mourns for a few days (once per mark, never replayed after a reload)
      const m = deathMark(g.repDeaths || 0);
      if (marks < 0) marks = m;
      else if (m > marks) { marks = m; mournUntil = day + 3 + m; if (day !== lastDay || ticking) A().stinger?.('loss'); }
      lastDay = day;
      const next = nextScore(music, { tension, receding: !!g.rt && g.rt.est < 0.95 && g.repCases > 50, detected: g.detected, pending: view.blocked, confidence: base?.confidence ?? view.meters?.confidence ?? 1, day, mournUntil, earnedUntil, base });
      if (next.mood !== music.mood || next.intensity !== music.intensity || next.theme !== music.theme) { music = next; A().setMusicState?.({ ...next, records: recordsFit(next) }); }
      setPlace(next.mood === 'none' && !base?.place ? 'none' : placeFor(view, base), base?.placeLevel ?? 0.5);
      if (!ticking || next.mood === 'none' || next.mood === 'elegy') return;      // no clockwork over silence or mourning
      if (tension > 0.8 || (base?.confidence ?? view.meters.confidence) < 0.2) A().sfx?.('heartbeat', { gain: clamp(0.5 + tension * 0.5, 0.5, 1) });
      else if (speed === 1 && !base?.noTick) A().sfx?.('tick', { gain: 0.22 });
      if (g.rt && g.rt.est > 1.6 && g.newCases7 > 500 && view.day % 3 === 0) A().sfx?.('geiger', { gain: 0.3 });
    },
    sfx(name, opts) { if (!quiet) A().sfx?.(name, opts); },
    stinger(kind) { if (!quiet && !locked) A().stinger?.(kind); },
    /** Release a decision hold. Safe to call on every exit path. */
    release() { A().holdMusic?.(false); },
    /** Hand the score and the room to a cutscene / chapter / ending (true) or take them back (false). */
    lock(v) { locked = !!v; if (locked) A().setMusicState?.({}); /* no more album pieces until the score is ours again */ else { music = { mood: '', intensity: -1, theme: undefined }; place = ''; A().holdMusic?.(false); A().setMusicState?.({ theme: null, era: 'now' }); } },
    setQuiet(v) { quiet = !!v; if (quiet) batch = []; },
    music: () => music, place: () => place,
    destroy() { batch = []; lastByKey.clear(); A().holdMusic?.(false); A().setMusicState?.({ theme: null, era: 'now' }); },
  };
}
