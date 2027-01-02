// Authoring helpers for historical content. They only expand compact notation at module load: every export of the
// content files is plain JSON-able data exactly as described in docs/CASEFILE_SCHEMA.md.

/** Trilingual text: zh-TW, English, Japanese. */
export const T = (zh, en, ja) => ({ zh, en, ja });

const NEXT = T('繼續', 'Continue', '続ける');

// ---- nodes ---------------------------------------------------------------------------------------------------------
/** opts: { speaker, mood, show } */
export const scene = (text, choices, opts = {}) => ({ type: 'scene', mood: 'calm', ...opts, text, choices });
/** opts: { hint, cost, requires, set, add, points } */
export const pick = (id, to, label, opts = {}) => ({ id, label, to, ...opts });
/** Single "continue" choice. */
export const go = (to, label = NEXT, opts = {}) => [{ id: 'go', label, to, ...opts }];
/** options: [id, zh, en, ja][]; opts: { points, wrongTo } */
export const deduce = (mode, prompt, options, answer, explain, to, opts = {}) => ({
  type: 'deduce', mode, prompt, options: options.map(([id, zh, en, ja]) => ({ id, label: T(zh, en, ja) })),
  answer: Array.isArray(answer) ? answer : [answer], explain, points: 10, to, ...opts,
});
export const ending = (id, tone, title, text, effects) => ({ type: 'ending', id, tone, title, text, ...(effects ? { effects } : {}) });
export const fx = (key, value) => ({ key, value });

// ---- conditions ----------------------------------------------------------------------------------------------------
export const gte = (v, value) => ({ var: v, op: '>=', value });
export const lt = (v, value) => ({ var: v, op: '<', value });
export const eq = (v, value) => ({ var: v, op: '==', value });
export const visited = (node) => ({ visited: node });

// ---- exhibits ------------------------------------------------------------------------------------------------------
export const doc = (title, text) => ({ type: 'document', title, text });
export const table = (title, columns, rows, note) => ({ type: 'table', title, columns, rows, ...(note ? { note } : {}) });
/** annotations: [index, T][] */
export const epi = (title, unit, start, counts, annotations = []) => ({
  type: 'epicurve', title, unit, start, counts, annotations: annotations.map(([at, label]) => ({ at, label })),
});
/** points: [lat, lon, kind, label?, n?][] */
export const map = (title, center, radiusKm, points) => ({
  type: 'map', title, center, radiusKm,
  points: points.map(([lat, lon, kind, label, n]) => ({ lat, lon, kind, ...(label ? { label } : {}), ...(n ? { n } : {}) })),
});
/** nodes: [id, kind, T][]; edges: [from, to, T?][] */
export const links = (title, nodes, edges) => ({
  type: 'links', title, nodes: nodes.map(([id, kind, label]) => ({ id, label, kind })),
  edges: edges.map(([from, to, label]) => ({ from, to, ...(label ? { label } : {}) })),
});
/** Chromatogram. peaks: [id, at 0..1][]; runs: [T label, { [peakId]: percent of product }][]; main = where the product itself comes out */
export const trace = (title, zoom, main, peaks, runs, note) => ({
  type: 'chromatogram', title, zoom, main, peaks: peaks.map(([id, at]) => ({ id, at })), runs: runs.map(([label, pct]) => ({ label, pct })), ...(note ? { note } : {}),
});
/** Night camera. hours: [from, to] (30 = 06:00 next day); runs: [T label, { cut, stream, pot, near }, skirt?][]: visits by place; leave out a place nobody counted */
export const nightcam = (title, hours, runs, note) => ({
  type: 'nightcam', title, hours, runs: runs.map(([label, visits, skirt]) => ({ label, visits, skirt: !!skirt })), ...(note ? { note } : {}),
});
/** One measure day by day. points: [day, value, stated in the literature?][]; rulers: [T label, { value, line: T } | { stamp: T }][]: what to hold it against */
export const trend = (title, start, unit, max, points, rulers, note) => ({
  type: 'trend', title, start, unit, max, points: points.map(([day, value, known]) => ({ day, value, known: !!known })), rulers: rulers.map(([label, r]) => ({ label, ...r })), ...(note ? { note } : {}),
});
/** Telephone survey the player dials. totals: { homes, people, ill, population, usual } */
export const survey = (title, totals, note) => ({ type: 'survey', title, ...totals, ...(note ? { note } : {}) });
/** Antibody panel the player adds to. cutoff: what counts as positive; wells: [T label, on the original list?][]; runs: [T label, signal per well 0..100][] */
export const panel = (title, cutoff, wells, runs, note) => ({
  type: 'panel', title, cutoff, wells: wells.map(([label, listed]) => ({ label, listed })), runs: runs.map(([label, signal]) => ({ label, signal })), ...(note ? { note } : {}),
});
/** Transparent sheets on a light table. sheets: [T label, 'person'|'bird'|'mosquito', T who held it, [lat, lon, T place, n?][]][] */
export const lightbox = (title, sheets, note) => ({
  type: 'lightbox', title, sheets: sheets.map(([label, kind, holder, points]) => ({ label, kind, holder, points: points.map(([lat, lon, name, n]) => ({ lat, lon, label: name, ...(n ? { n } : {}) })) })), ...(note ? { note } : {}),
});
/** One family seen three ways. people: [id, generation 0..2, column, 'f'|'m', T label, { ill, came, source, kin: 'vow'|'adopted' }?][]; couples: [id, id][]; children: [parent, child][] */
export const kin = (title, people, couples, children, note) => ({
  type: 'kin', title, people: people.map(([id, gen, x, sex, label, o = {}]) => ({ id, gen, x, sex, label, ...o })), couples, children, ...(note ? { note } : {}),
});
/** Year across, age up. span: { from, to, stop, maxAge, dots }; known: [year, lowest age on record][]; the dots are illustrative */
export const lexis = (title, span, known, note) => ({ type: 'lexis', title, ...span, known: known.map(([year, age]) => ({ year, age })), ...(note ? { note } : {}) });
/** A drain that is moved. frame: { from (year), land, river: [x, y][] in 0..1, plant: { label, x, y } }; outlets: [T, x, y, first month, last month][] (months from January of `from`);
 *  places: [T, x, y, nearest outlet][]; waves: { pace: [first month, last month, patients][], at: [place, patients][] }[] with equal totals */
export const outfall = (title, frame, outlets, places, waves, note) => ({
  type: 'outfall', title, ...frame, outlets: outlets.map(([label, x, y, on, off]) => ({ label, x, y, on, off })), places: places.map(([label, x, y, outlet]) => ({ label, x, y, outlet })), waves, ...(note ? { note } : {}),
});
/** A lock of hair read from the root outwards. scale: { unit, line, half (days), length (cm) }; strands: [T label, level, months since the last meal?][] */
export const hair = (title, scale, strands, note) => ({ type: 'hair', title, ...scale, strands: strands.map(([label, level, stopped]) => ({ label, level, ...(stopped ? { stopped } : {}) })), ...(note ? { note } : {}) });
/** One crowd sorted by several questions. views: [T question, 'people'|'things', [T pile, n, hot?][], T what it shows][] */
export const piles = (title, views, note) => ({
  type: 'piles', title, views: views.map(([label, unit, list, say]) => ({ label, unit, piles: list.map(([name, n, hot]) => ({ label: name, n, ...(hot ? { hot: true } : {}) })), say })), ...(note ? { note } : {}),
});
/** Substances looked for in groups of people. groups: [T label, n][]; tests: [T substance, [found, tested][] in the order of the groups][] */
export const assay = (title, groups, tests, note) => ({ type: 'assay', title, groups: groups.map(([label, n]) => ({ label, n })), tests: tests.map(([label, found]) => ({ label, found })), ...(note ? { note } : {}) });
/** items: [T when, T text][] */
export const timeline = (title, items) => ({ type: 'timeline', title, items: items.map(([when, text]) => ({ when, text })) });
