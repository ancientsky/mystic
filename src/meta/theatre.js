// 劇院 / Theatre: opening titles, the trailers of past runs, the scenes already seen, the score by name, and how often
// the game may stop for a scene. Posters are stills of the film's own pictures, drawn once.
import { h, T, text, createScope } from '../ui/kit/dom.js';
import { icon } from '../ui/kit/icons.js';
import { Button, Segmented } from '../ui/kit/controls.js';
import { Panel } from '../ui/kit/display.js';
import { Page } from '../ui/screens/chrome.js';
import { PICTURES } from '../cine/pictures.js';
import { ROOMS } from '../cine/rooms.js';
import { PEOPLE } from '../cine/people.js';
import { INSERTS } from '../cine/inserts.js';
import { cssColor } from '../ui/kit/chart.js';
import { t, fmtNum, hasKey } from '../i18n/index.js';
import { MAX_REELS } from './schema.js';
import { endingTitle, localDate } from './labels.js';

const paper = { ink: '66,46,26', paper: '204,190,160' };
/** Scene → [picture, seconds into it, data] for its poster. */
const STILL = {
  'opening:global': ['planet', 9, { sun: 0.72 }], 'opening:unknown': ['bedside', 9.1, {}], 'opening:phantom': ['feed', 9, {}], 'opening:taiwan': ['scooter', 4, {}], 'opening:abroad': ['gate', 9, { snow: 1 }], 'opening:history': ['engraving', 14, { ...paper, seed: 4 }],
  intro: ['silence', 30, {}], 'first-case': ['planet', 9, { sun: 0.3, hue: '255,96,80', seed: 3 }], 'spread-intl': ['planet', 9, { sun: 0.5, hue: '255,176,90', seed: 6 }], pheic: ['planet', 9, { sun: 0.5, hue: '255,60,70', seed: 1 }], variant: ['mutate', 30, {}], 'set:first-death': ['vigil', 17, { join: 4, dawn: 0 }], 'set:lockdown-night': ['planet', 9, { sun: 0.2, hue: '90,130,190', dim: 0.95, seed: 2 }],
  'vaccine-approved': ['planet', 9, { sun: 0.6, hue: '130,230,170', seed: 5 }], 'set:first-shipment': ['planet', 9, { sun: 0.8, hue: '255,214,140', seed: 8 }], 'set:peak': ['limb', 7.6, {}], 'set:turn': ['planet', 9, { sun: 0.5, hue: '255,190,130', seed: 9 }], 'milestone:health-collapse': ['corridor', 6.4, { amber: 2 }], 'set:whistleblower': ['door', 9, {}], 'set:hijacked-site': ['deface', 9, {}],
  'set:real-cases': ['planet', 9, { sun: 0.5, hue: '255,90,190', dim: 0.8, seed: 7 }], 'set:reveal': ['paper', 7, { lift: 2 }], 'set:press-1400': ['podium', 9, { live: 1 }], 'act:abroad-handoff': ['planet', 9, { sun: 0.35, hue: '255,206,150', seed: 4 }], 'set:typhoon': ['typhoon', 9, {}], 'set:night-shift': ['desk', 6, {}], 'set:local-case': ['engraving', 14, { ink: '110,210,255', seed: 12 }], 'milestone:million-deaths': ['lamp', 14, { count: 120 }], 'milestone:identified': ['mutate', 30, {}],
  'postcredits:global': ['door', 9, { box: 1 }], 'postcredits:unknown': ['windows', 4, { house: 'tower' }], 'postcredits:phantom': ['desk', 8, { dawn: 1 }], 'postcredits:taiwan': ['paper', 12, { tone: '204,190,160', form: 'ledger', note: 5 }], 'postcredits:history': ['desk', 14, { cold: 1, ring: 13.5 }], credits: ['names', 30, {}],
};
const OPEN = ['opening:global', 'opening:unknown', 'opening:phantom', 'opening:taiwan', 'opening:history', 'opening:abroad'];
export const SCENES = Object.keys(STILL).filter((k) => !OPEN.includes(k));
const THEMES = ['main', 'responders', 'outbreak', 'loss', 'investigator', 'taiwan', 'unknown', 'phantom']; const FORMS = ['solo', 'chamber', 'full'];

function still([kind, at, d]) {
  const c = h('canvas', { class: 'th-still', width: 360, height: 151, 'aria-hidden': 'true' }); const g = c.getContext?.('2d'); if (!g) return c;
  const pal = { cyan: cssColor('--cyan'), amber: cssColor('--amber'), red: cssColor('--red'), green: cssColor('--green'), ink2: cssColor('--ink-2'), ink3: cssColor('--ink-3'), grid: 'rgba(160,200,235,.28)', panel: 'rgba(16,30,52,.85)', warm: '#ffdcae', magenta: '#ff6ad5' };
  try { g.fillStyle = '#04070d'; g.fillRect(0, 0, 360, 151); (PICTURES[kind] ?? ROOMS[kind] ?? PEOPLE[kind] ?? INSERTS[kind])(g, 360, 151, at, d, pal); } catch (e) { console.warn('[theatre] still', kind, e); } return c;
}
const spark = (reel) => { const c = h('canvas', { class: 'th-still', width: 360, height: 151, 'aria-hidden': 'true' }); const g = c.getContext?.('2d'); if (g) { PICTURES.planet(g, 360, 151, 9, { sun: 0.5, hue: { triumphant: '130,230,170', bittersweet: '120,200,255', pyrrhic: '255,190,110', grim: '200,150,120', catastrophic: '255,80,80' }[reel.tone], dim: 0.7, seed: reel.days % 11 }); if (reel.curve.length > 6) PICTURES.limb(g, 360, 151, 60, { data: reel.curve }, {}); } return c; };

/** The Taiwan campaign brings its own words with it; a trailer of such a run, watched later, needs them too. */
const needsTaiwan = (r) => /^tw\.end\./.test(r.end) && !hasKey(`taiwan.end.${r.end}.title`);
async function taiwanWords() {
  try { const [{ buildTaiwanContent }, { registerStrings }] = await Promise.all([import('../campaign/taiwan/scenarios.js'), import('../campaign/loc.js')]); registerStrings((await buildTaiwanContent()).strings); return true; } catch (e) { console.warn('[theatre] words', e); return false; }
}
const reelTitle = (app, r) => (r.title && hasKey(r.title) ? t(r.title) : hasKey(`taiwan.end.${r.end}.title`) ? t(`taiwan.end.${r.end}.title`) : /^tw\.end\./.test(r.end) ? t(`sim.tone.${r.tone}`) : text(endingTitle(app, r.end)));

/** The panel shown as a tab of the career screen and as a screen of its own (route 'theatre'). */
export function theatrePanel(app, meta) {
  const scope = createScope(); const cine = app.cine; const seen = () => meta.career().seen; let busy = false; let playing = null; const el = h('div', { class: 'theatre' });
  async function play(id, ctx) { if (busy || !cine?.has?.(id)) return; busy = true; hush(); try { await cine.play(id, { ...ctx, gallery: true }); } finally { busy = false; draw(); } }
  const buttons = new Map(); const hush = () => { if (!playing) return; playing = null; app.audio?.setMusicState?.({ mood: 'menu', intensity: 0.4, theme: null, era: 'now' }); buttons.forEach((b) => b.classList.remove('is-on')); };
  const film = (id, open) => h('button', { type: 'button', class: ['th-film', !open && 'is-locked'], 'data-film': id, disabled: !open, on: { click: () => play(id) } }, open ? still(STILL[id]) : h('span', { class: 'th-still th-still-dark' }, icon('film')), h('b', null, T(`meta.scene.${id}`)), open ? null : h('small', null, T('meta.theatre.locked')));
  const row = (cls, ...kids) => h('div', { class: ['th-row', cls] }, kids);
  function draw() {
    buttons.clear(); const s = seen(); const reels = [...(meta.career().reels ?? [])].reverse(); const got = SCENES.filter((id) => s[id]).length; const focusId = document.activeElement?.dataset?.film;
    const freq = scope.use(Segmented({ label: T('meta.theatre.freq'), class: 'segmented-sm', value: meta.cineFrequency.get(), onChange: (v) => meta.cineFrequency.set(v), options: ['full', 'reduced', 'essential'].map((v) => ({ value: v, label: T(`meta.theatre.freq.${v}`) })) }));
    const openings = Panel({ title: T('meta.theatre.open') }, row('th-openings', OPEN.map((id) => film(id, true))));
    const trailers = Panel({ title: T('meta.theatre.trailers') }, h('p', { class: 'muted' }, T('meta.theatre.trailersHint', { n: fmtNum(MAX_REELS) })), reels.length ? row('th-trailers', reels.map((r) => h('button', { type: 'button', class: 'th-film', on: { click: () => play('recap', { reel: r }) } }, spark(r), h('b', null, T(() => t('meta.theatre.trailerName', { ending: reelTitle(app, r), n: fmtNum(r.days) }))), h('small', null, localDate(r.t))))) : h('p', { class: 'th-empty' }, T('meta.theatre.noTrailer')));
    const scenes = Panel({ title: T('meta.theatre.moments') }, h('p', { class: 'muted' }, T('meta.theatre.progress', { n: fmtNum(got), max: fmtNum(SCENES.length) })), row('th-scenes', SCENES.map((id) => film(id, !!s[id]))));
    const music = Panel({ title: T('meta.theatre.music') }, h('ul', { class: 'th-music' }, THEMES.map((id) => h('li', null, h('div', null, h('b', null, T(`meta.theme.${id}`)), h('p', null, T(`meta.theme.${id}.d`))), h('div', { class: 'th-forms' }, FORMS.map((f) => { const key = `${id}/${f}`; const b = h('button', { type: 'button', class: ['th-form', playing === key && 'is-on'], on: { click: () => { const stop = playing === key; hush(); if (stop) return; playing = key; b.classList.add('is-on'); app.audio?.unlock?.(); cine?.theme?.(id, f); } } }, T(`meta.form.${f}`)); buttons.set(key, b); return b; }))))));
    const quiet = h('section', { class: 'panel th-freq' }, h('div', null, h('b', null, T('meta.theatre.freq')), h('p', { class: 'muted' }, T('meta.theatre.freqHint'))), freq.el ?? freq);
    el.replaceChildren(openings.el ?? openings, trailers.el ?? trailers, scenes.el ?? scenes, h('div', { class: 'th-side' }, music.el ?? music, quiet, h('p', { class: 'muted th-usher' }, T('meta.theatre.usher')))); if (focusId) el.querySelector(`[data-film="${CSS.escape(focusId)}"]`)?.focus();
  }
  let gone = false; draw(); if ((meta.career().reels ?? []).some(needsTaiwan)) taiwanWords().then((ok) => { if (ok && !gone && !busy) draw(); });
  return { el, destroy() { gone = true; hush(); scope.destroy(); } };
}
export function TheatreScreen(app, params, meta) { const p = theatrePanel(app, meta); return { el: Page({ app, title: T('meta.title.theatre'), kicker: T('meta.theatre.kicker'), class: 'page-theatre' }, p.el).el, destroy: p.destroy }; }
