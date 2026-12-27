// The soundtrack album: sixteen recorded pieces that take turns with the live score. Titles and liner notes: src/ui/soundtrack/strings.js.
// moods: where a piece may be heard, and how readily (weight). How they were made: dev/soundtrack-build/README.md

const at = (n, slug, seconds, style, moods) => ({ id: slug, n, file: `assets/soundtrack/${String(n).padStart(2, '0')}-${slug}.mp3`, seconds, style, moods });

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
];
export const ALBUM_ZIP = 'assets/soundtrack/night-shift-radio.zip'; // put together by .github/workflows/pages.yml, not in the repository
export const COVER = 'assets/soundtrack/cover.jpg';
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
