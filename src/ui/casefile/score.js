// Everything a case asks of the audio engine: score, era, place, period foley. Every call is optional (older or silent engines).
const PLAY = { calm: ['investigation', 0.3], tension: ['investigation', 0.45], crisis: ['investigation', 0.6], hope: ['investigation', 0.35], elegy: ['elegy', 0.15] };
const END = { triumphant: ['victory', 0.6], bittersweet: ['hope', 0.35], pyrrhic: ['tension', 0.3], grim: ['elegy', 0.2], catastrophic: ['elegy', 0.3] };

/** Played without music, on ambience alone (docs/AUDIO_API.md "Silence"). A case can also say so itself with `music: 'none'`. */
const NO_MUSIC = new Set(['cf.ph-03-twelve-doors']);
/** Where each case mostly happens. Anything not listed falls back to placeOf's rule. A case or scene may name its own `ambience`. */
const PLACES = {
  harbour: 'tw-cholera-1962 tw-plague-1896 tw-fleet-2020 diamond-princess-2020 andes-voyage-2026 wm-04-manifest wm-06-quiet-protocol dragon-boat-shed',
  'hospital-night': 'tw-andes-traveller-2026 ward-seven tw-hospital-2021 tw-sars-heping-2003 tw-ev71-1998 tw-measles-airline-2018 wm-01-bed-seven wm-02-seven-histories wm-03-second-point ph-04-paper-night the-trolley breathe-first the-fourth-operation mers-korea-2015 sars-metropole-2003 quietest-cough eleven-people-one-tube',
  'field-rain': 'seventh-day-wind cut-off-valley tw-malaria-1965 wm-05-notebook ebola-westafrica-2014 yambuku-1976 the-seventh-day-without-a-name perfect-log three-counties-one-mist',
  'wind-coast': 'nine-hours-of-sky green-juice silent-water-meter smallpox-somalia-1977 four-corners-1993 banquet-leftovers',
  'night-market': 'tw-foodborne-2024 the-sausage-round missing-tuesdays',
  'server-room': 'ph-01-four-twelve ph-02-no-memory ph-06-chorus air-shower',
  'press-room': 'ph-07-two-oclock wm-08-hearing tw-h1n1-2009',
  'empty-room': 'ph-05-chain-of-custody the-call-no-one-made',
  street: 'ph-03-twelve-doors twelve-hour-pass broad-street-1854 influenza-parade-1918 typhoid-carrier-1907 tw-dengue-kaohsiung-2014 tw-dengue-tainan-2015 tw-wave-2021 tw-rabies-2013 nineteen-minutes-of-singing forty-years-of-lunches two-shifts-one-bed no-fever parcel-of-fur blank-in-the-arm what-the-river-knew the-crate',
};
const HOME = new Map(Object.entries(PLACES).flatMap(([kind, ids]) => ids.split(' ').map((id) => [`cf.${id}`, kind])));
const LEVEL = { harbour: 0.45, 'hospital-night': 0.45, 'field-rain': 0.45, 'press-room': 0.4 };

export const hasMusic = (cf, node) => !(NO_MUSIC.has(cf.id) || cf.music === 'none' || node?.music === 'none');
export const placeOf = (cf, node) => node?.ambience ?? cf.ambience ?? HOME.get(cf.id) ?? (cf.era.year < 2000 ? 'archive' : 'ops-room');
/** The sound of evidence reaching the desk, in the technology of the year. */
export function foleyFor(type, year) {
  if (type === 'document') return year < 1930 ? 'paper' : year < 1975 ? 'teleprinter' : year < 2008 ? 'fax' : 'paper';
  if (type === 'map') return 'paper';
  return year < 1900 ? 'paper' : year < 1985 ? 'typewriter' : 'keyboard';
}
/** What a scene can be heard to open with. Reads the English text only, so every language sounds the same. */
export function cueOf(node, year) {
  const t = node.text?.en ?? ''; if (node.mood === 'elegy') return null;
  if (year > 1900 && /\b(?:tele)?phone rings\b/i.test(t)) return 'phone.ring';
  return /\bknocks on (?:your|the) door\b/i.test(t) ? 'knock' : null;
}

export function createScore(app, cf, { embedded = false } = {}) {
  const A = () => app.audio ?? {}; const year = cf.era.year; let last = null; let grave = false;
  const call = (name, ...args) => { try { return A()[name]?.(...args); } catch (e) { console.warn('[casefile] audio', e); return undefined; } };
  const has = (list, name) => A()[list]?.includes?.(name) ?? false;
  const mood = ([m, intensity], fallback) => call('setMusicState', { mood: m === 'none' || has('MOOD_NAMES', m) ? m : fallback, intensity, era: year });
  // The engine has no getter for what the host was playing, so read its diagnostics when they exist.
  let host = null; try { host = A()._debug?.stats?.() ?? null; } catch { /* diagnostics are optional */ }
  const place = (kind, level) => { const k = kind === 'none' || has('AMBIENCES', kind) ? kind : 'ops-room'; const id = `${k}:${level}`; if (id !== last) { last = id; call('setAmbience', { kind: k, level }); } };
  const release = () => call('holdMusic', false);
  const home = (node) => { const kind = placeOf(cf, node); const base = hasMusic(cf, node) ? LEVEL[kind] ?? 0.35 : 0.55; place(kind, node?.mood === 'elegy' ? base * 0.6 : base); };

  return {
    release,
    sfx: (name, fallback) => call('sfx', has('SFX_NAMES', name) || !fallback ? name : fallback),
    open() { call('setMusicState', { theme: null, era: year }); home(); },
    title() { mood(hasMusic(cf) ? ['briefing', 0.35] : ['none', 0], 'briefing'); },
    /** A scene or deduction begins. Death scenes get no effects at all. */
    scene(node, fresh = []) {
      const m = node.mood ?? 'tension'; grave = m === 'elegy'; mood(hasMusic(cf, node) ? PLAY[m] ?? PLAY.calm : ['none', 0], grave ? 'calm' : 'tension'); home(node); if (grave) return;
      const cue = cueOf(node, year); if (cue && has('SFX_NAMES', cue)) call('sfx', cue); else if (fresh.length) this.sfx(foleyFor(cf.exhibits[fresh.at(-1)]?.type, year), 'arrive');
    },
    typing: (node) => (node.mood === 'elegy' ? null : 'typewriter'),
    /** The options are on the table. Only real turning points get the big cue, which also holds the score until the choice. */
    choices(node, count) { if (count > 1 && node.mood === 'crisis' && !grave) call('sfx', 'decision.open'); },
    timeout() { release(); mood(hasMusic(cf) ? ['tension', 0.6] : ['none', 0], 'tension'); call('sfx', 'alert.critical'); },
    ending(tone) {
      release(); mood(hasMusic(cf) ? END[tone] ?? END.bittersweet : ['none', 0], 'calm');
      if (tone === 'triumphant') call('sfx', 'milestone'); else if (tone === 'grim' || tone === 'catastrophic') { place('empty-room', 0.25); if (hasMusic(cf)) call('stinger', 'loss'); } else this.sfx('stamp', 'arrive');
    },
    debrief() { mood(['calm', 0.2], 'calm'); place('archive', 0.3); },
    /** Hand the sound back exactly as it was found; a campaign's own desk is the ops room. */
    close() {
      release(); const h = embedded ? host : null; const amb = h?.ambience;
      call('setMusicState', { theme: null, era: h?.era ?? 'now', ...(h?.mood ? { mood: typeof h.pending === 'string' ? h.pending : h.mood, intensity: h.intensity } : { mood: embedded ? 'calm' : 'briefing', intensity: 0.3 }) });
      call('setAmbience', amb?.kind ? { kind: amb.kind, level: amb.level } : { kind: embedded ? 'ops-room' : 'space', level: embedded ? 0.5 : 0.3 });
    },
  };
}
