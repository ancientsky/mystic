// Sim → audio binding: adaptive score with hysteresis, one prioritised effect per moment, radio call-outs.
import { T } from '../../ui/kit/dom.js';

const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const q = (x) => Math.round(x * 20) / 20;

/**
 * Next music state from the visible situation. Pure. prev = { mood, intensity }.
 * crisis: enter > 0.70, leave < 0.55 · tension: enter ≥ 0.30, leave < 0.22 · hope needs a receding epidemic.
 */
export function nextMusic(prev, { tension = 0, receding = false, detected = false, pending = false } = {}) {
  const was = prev?.mood || 'calm';
  let mood;
  if (tension > 0.7 || (was === 'crisis' && tension >= 0.55)) mood = 'crisis';
  else if (detected && receding && (tension < 0.46 || (was === 'hope' && tension < 0.56))) mood = 'hope';
  else if (tension >= 0.3 || (was === 'tension' && tension >= 0.22) || pending) mood = 'tension';
  else mood = 'calm';
  let intensity;
  if (mood === 'crisis') intensity = clamp(0.45 + (tension - 0.55) * 1.25, 0.4, 1);
  else if (mood === 'hope') intensity = clamp(0.62 - tension * 0.5, 0.3, 0.7);
  else if (mood === 'tension') intensity = clamp(0.3 + (tension - 0.22) * 1.05, 0.3, 0.8);
  else intensity = clamp(0.12 + tension * 1.3, 0.1, 0.5);
  if (pending) intensity = clamp(intensity + 0.1, 0, mood === 'crisis' ? 1 : 0.85);
  return { mood, intensity: q(intensity) };
}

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
export function calloutFor(ev) {
  const c = ev && CALLOUTS[ev.key]; if (!c) return null;
  const params = {};
  for (const k of c.pick) if (ev.params && ev.params[k] !== undefined) params[k] = ev.params[k];
  return { key: c.key, params, prio: c.prio, every: c.every || 0 };
}

export function createAudioBinding({ app, world, screen, enabled = () => true, now = () => performance.now() }) {
  const A = () => app.audio;
  let music = { mood: '', intensity: -1 }; let quiet = false; let batch = []; let lastCall = -1e9; let locked = false;
  const lastByKey = new Map(); const pos = { x: 0, y: 0, visible: false };

  function panOf(ci) {
    const c = world.countries[ci]; if (!c) return 0;
    try { screen(c.lat, c.lon, pos); } catch { return 0; }
    return pos.visible ? clamp((pos.x / Math.max(1, globalThis.innerWidth || 1)) * 2 - 1, -1, 1) * 0.7 : 0;
  }
  return {
    start() { A().setAmbience?.({ kind: 'ops-room', level: 0.5 }); },
    /** Queue the effect for an event; flushDay() plays the top two. */
    onEvent(ev, day) {
      if (quiet) return;
      const s = sfxFor(ev); if (s) batch.push({ ...s, ci: ev.ci });
      const c = enabled() && !locked ? calloutFor(ev) : null;
      if (c) {
        if (c.every && day - (lastByKey.get(c.key) ?? -1e9) < c.every) return;
        const t = now(); if (t - lastCall < 5200 && c.prio < 3) return;
        lastCall = t; lastByKey.set(c.key, day);
        Promise.resolve(app.say(T(c.key, c.params), { role: 'ops', priority: c.prio })).catch(() => {});
      }
    },
    flushDay() {
      if (!batch.length) return;
      batch.sort((a, b) => b.prio - a.prio);
      const top = batch.slice(0, batch[0].prio >= 8 ? 1 : 2); batch = [];
      for (const s of top) A().sfx?.(s.name, { gain: s.gain, pan: Number.isInteger(s.ci) ? panOf(s.ci) : 0 });
    },
    /** Daily score update plus the tension layers (heartbeat when it is going badly, crackle during explosive growth). */
    syncDay(view, tension, { ticking = false, speed = 1 } = {}) {
      if (quiet || locked) return;
      const g = view.global;
      const next = nextMusic(music, { tension, receding: !!g.rt && g.rt.est < 0.95 && g.repCases > 50, detected: g.detected, pending: view.blocked });
      if (next.mood !== music.mood || next.intensity !== music.intensity) { music = next; A().setMusicState?.(next); }
      if (!ticking) return;
      if (tension > 0.8 || view.meters.confidence < 0.2) A().sfx?.('heartbeat', { gain: clamp(0.5 + tension * 0.5, 0.5, 1) });
      else if (speed === 1) A().sfx?.('tick', { gain: 0.22 });
      if (g.rt && g.rt.est > 1.6 && g.newCases7 > 500 && view.day % 3 === 0) A().sfx?.('geiger', { gain: 0.3 });
    },
    sfx(name, opts) { if (!quiet) A().sfx?.(name, opts); },
    /** Hand the score to a cutscene / ending (true) or take it back (false). */
    lock(v) { locked = !!v; if (!locked) music = { mood: '', intensity: -1 }; },
    setQuiet(v) { quiet = !!v; if (quiet) batch = []; },
    music: () => music,
    destroy() { batch = []; lastByKey.clear(); },
  };
}
