// The soundtrack: two albums of sixteen recorded pieces that take turns with the live score. Titles and liner notes: src/ui/soundtrack/strings.js.
// moods: where a piece may be heard, and how readily (weight). How they were made: dev/soundtrack-build/README.md

/** Measured on the files, in track order: [integrated loudness in LUFS, true peak in dBFS] (ffmpeg ebur128). New files: measure again. */
const LOUD = [
  [-18.5, -1], [-18.5, -1.2], [-16.5, -0.9], [-15.5, -1.6], [-15, -0.8], [-17, -2.5], [-15, -0.7], [-15.5, -0.9],
  [-17, -1.7], [-16, -1], [-15.5, -1.3], [-20, -4.9], [-15, -0.8], [-19, -6.9], [-15, -1.8], [-16.5, -1.7],
  [-16, -3.6], [-14.5, -0.9], [-14.5, -0.9], [-14, -0.7], [-13.8, -0.4], [-17.5, -2.7], [-15.8, -1.7], [-17, -3.6],
  [-15.5, -0.8], [-15.8, -2.1], [-14, -0.9], [-15, -0.8], [-15.5, -0.9], [-13.8, -0.5], [-15.5, -0.9], [-13.8, -0.8],
];
const at = (n, slug, seconds, style, moods) => ({ id: slug, n, file: `assets/soundtrack/${String(n).padStart(2, '0')}-${slug}.mp3`, seconds, style, moods, loud: LOUD[n - 1][0], peak: LOUD[n - 1][1] });

export const TRACKS = [
  at(1, 'three-am', 166, 'piano', { menu: 3, calm: 2, elegy: 1, briefing: 1 }),
  at(2, 'empty-platform', 173, 'guitar', { menu: 2, calm: 3, mystery: 1 }),
  at(3, 'last-train', 244, 'jazz', { menu: 2, calm: 1, elegy: 2 }),
  at(4, 'contact-tracing', 176, 'bossa', { tension: 3, investigation: 3, briefing: 2, mystery: 1 }),
  at(5, 'cordon-tango', 159, 'tango', { tension: 3, menu: 1 }),
  at(6, 'one-bed-apart', 152, 'tango', { elegy: 2, calm: 1, tension: 1, menu: 1 }),
  at(7, 'mosquito-swing', 132, 'gypsy', { taiwan: 3, calm: 1, hope: 1 }),
  at(8, 'night-market', 156, 'lofi', { taiwan: 3, calm: 2, menu: 1 }),
  at(9, 'tin-roof', 118, 'waltz', { taiwan: 2, calm: 2, mystery: 1 }),
  at(10, 'serotype-blues', 170, 'noir', { investigation: 3, mystery: 3, briefing: 2, tension: 1 }),
  at(11, 'soy-milk', 141, 'swing', { hope: 3, taiwan: 2, calm: 1 }),
  at(12, 'origin-unknown', 152, 'ambient', { phantom: 3, mystery: 3, investigation: 1 }),
  at(13, 'the-curve', 180, 'minimal', { tension: 3, phantom: 1, briefing: 1 }),
  at(14, 'not-come-back', 149, 'strings', { elegy: 3 }),
  at(15, 'all-clear', 136, 'samba', { hope: 3, menu: 1 }),
  at(16, 'off-shift', 176, 'credits', { menu: 3, hope: 2, calm: 1 }),
  at(17, 'bed-seven', 164, 'chamber', { mystery: 3, investigation: 3, calm: 1 }),
  at(18, 'zero-four-twelve', 133, 'thriller', { phantom: 4, tension: 2 }),
  at(19, 'first-flight', 162, 'cinematic', { taiwan: 2, briefing: 2, hope: 3 }),
  at(20, 'southern-summer', 146, 'chacha', { taiwan: 3, hope: 1, calm: 1 }),
  at(21, 'last-scooter', 156, 'citypop', { menu: 3, taiwan: 2, calm: 2 }),
  at(22, 'snow-lantern', 167, 'wafu', { calm: 2, mystery: 3 }),
  at(23, 'umbrella', 205, 'drama', { elegy: 2, calm: 2, menu: 2 }),
  at(24, 'highland-mist', 145, 'kundiman', { calm: 3, hope: 1, menu: 1 }),
  at(25, 'kopi', 139, 'jazzwaltz', { calm: 3, hope: 1, investigation: 1 }),
  at(26, 'county-line', 231, 'americana', { calm: 2, investigation: 2, briefing: 1 }),
  at(27, 'quarantine-reel', 156, 'reel', { hope: 3, calm: 1 }),
  at(28, 'gauze-mask-rag', 189, 'ragtime', { hope: 2, menu: 2 }),
  at(29, 'chain-of-transmission', 138, 'fugue', { investigation: 3, tension: 2 }),
  at(30, 'two-oclock-briefing', 150, 'funk', { briefing: 3, tension: 2, investigation: 1 }),
  at(31, 'never-say-quiet', 129, 'comedy', { calm: 1, taiwan: 2, briefing: 1, menu: 1 }),
  at(32, 'lights-on', 252, 'anthem', { hope: 3, menu: 3 }),
];
/**
 * The level a piece is played at, so that none is louder than its neighbour (issue #18): every piece is brought to LEVEL,
 * a quiet one only as far as its peaks stay at full scale. The files, and the downloads, are left as they were mixed.
 */
export const LEVEL = -17;
export const trimDb = (t) => Math.min(LEVEL - t.loud, Math.max(0, -t.peak));
export const trimOf = (t) => (t ? 10 ** (trimDb(t) / 20) : 1);
/** The albums, newest first. `from`..`to` are track numbers. The ZIPs are put together by .github/workflows/pages.yml, not in the repository. */
export const ALBUMS = [
  { id: 'field', from: 17, to: 32, cover: 'assets/soundtrack/cover-2.jpg', zip: 'assets/soundtrack/field-frequencies.zip' },
  { id: 'night', from: 1, to: 16, cover: 'assets/soundtrack/cover.jpg', zip: 'assets/soundtrack/night-shift-radio.zip' },
];
export const albumOf = (x) => ALBUMS.find((a) => x && x.n >= a.from && x.n <= a.to) ?? ALBUMS[0];
export const trackById = (id) => TRACKS.find((t) => t.id === id) ?? null;
const RECENT = 4; // a piece never returns before this many others

/**
 * What to put on next for a mood: a piece never heard before, else the one heard longest ago. `heard` = ids, latest last.
 * null when the mood has no piece, or when all of its pieces have just been on: the live score is the better choice then.
 */
export function pickTrack(mood, heard, rnd = Math.random) {
  const fits = TRACKS.filter((t) => Object.hasOwn(t.moods, mood)); const fresh = fits.filter((t) => !heard.includes(t.id));
  if (fresh.length) {
    let r = rnd() * fresh.reduce((s, t) => s + t.moods[mood], 0);
    return fresh.find((t) => (r -= t.moods[mood]) < 0) ?? fresh.at(-1);
  }
  const recent = heard.slice(-RECENT);
  return fits.filter((t) => !recent.includes(t.id)).sort((a, b) => heard.indexOf(a.id) - heard.indexOf(b.id))[0] ?? null;
}
/** The list of heard pieces with `id` moved to the end; anything that is not a track is dropped. */
export const markHeard = (heard, id) => [...heard.filter((x) => x !== id && trackById(x)), id];
