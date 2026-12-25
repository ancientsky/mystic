// Sound and picture check: shown once before the first title (skippable), later from the settings.
import { h, T, setText, arrowNav, announce, text, animate } from '../kit/dom.js';
import { Button, FieldRow, Slider, Toggle } from '../kit/controls.js';
import { emblem, icon } from '../kit/icons.js';
import { uiSound } from '../kit/sound.js';
import { fmtPct, getLang, t } from '../../i18n/index.js';

export const MODES = [['headphones', 'headphones'], ['cinema', 'speaker'], ['small', 'laptop'], ['night', 'moon']];
const STEPS = ['listen', 'level', 'picture'];

/** Radio cards for the listening mode. */
export function ModeCards(app) {
  const S = app.settings;
  const cards = MODES.map(([id, ic]) => h('button', { type: 'button', role: 'radio', class: 'card panel mode-card', dataset: { mode: id }, on: { click: () => { S.set('outputMode', id); paint(); uiSound('ui.click'); } } },
    icon(ic, { class: 'mode-icon' }), h('span', { class: 'card-title' }, T(`ui.mode.${id}`)), id === 'headphones' && h('span', { class: 'mode-best' }, T('ui.calib.best')), h('span', { class: 'card-desc' }, T(`ui.mode.${id}.d`))));
  const el = h('div', { class: 'mode-grid', role: 'radiogroup', 'aria-label': T('ui.settings.outputMode') }, cards);
  function paint() { const cur = S.get('outputMode'); cards.forEach((c) => { const on = c.dataset.mode === cur; c.setAttribute('aria-checked', String(on)); c.tabIndex = on ? 0 : -1; }); }
  paint(); const off = arrowNav(el, '.mode-card', { keys: 'both' });
  el.addEventListener('keydown', (ev) => { if (ev.key.startsWith('Arrow') && document.activeElement?.classList.contains('mode-card')) document.activeElement.click(); });
  return { el, destroy: off };
}

export function CalibrationScreen(app, { first = false, done } = {}) {
  const S = app.settings; const audio = app.audio; let step = 0; let part = null; let loudT = null; let over = false;
  const vol = (key) => FieldRow({ label: T(`ui.settings.${key}`), control: Slider({ label: T(`ui.settings.${key}`), value: S.get(key), onInput: (v) => S.set(key, v) }) });
  const views = {
    listen: () => ModeCards(app),
    level: () => {
      const tone = Button({ label: T('ui.calib.tone'), icon: 'volume', variant: 'secondary', sound: null, onClick: () => {
        clearTimeout(loudT); audio.sfx('heartbeat', { gain: 0.5 }) || audio.sfx('bell', { gain: 0.25 });
        loudT = setTimeout(() => { audio.sfx('impact') || audio.sfx('bell'); }, 1900);
      } });
      const voice = Button({ label: T('ui.calib.voice'), icon: 'mic', variant: 'secondary', sound: null, onClick: () => { audio.speak(t(`ui.settings.sample.${getLang()}`), { lang: getLang(), role: 'narrator', interrupt: true })?.catch?.(() => {}); } });
      const muted = S.get('muted') && h('p', { class: 'calib-warn' }, icon('mute'), h('span', null, T('ui.calib.muted')));
      return h('div', null, muted, h('div', { class: 'calib-try' }, tone, voice), vol('volMaster'), vol('volVoice'),
        FieldRow({ label: T('ui.settings.calmAudio'), hint: T('ui.settings.calmAudio.hint'), control: Toggle({ label: T('ui.settings.calmAudio'), value: S.get('calmAudio'), onChange: (v) => S.set('calmAudio', v) }) }));
    },
    picture: () => h('div', null,
      h('div', { class: 'calib-chart', role: 'img', 'aria-label': T('ui.calib.chart') }, ['a', 'b', 'c'].map((k) => h('div', { class: `calib-patch calib-${k}` }, emblem({ animated: false })))),
      FieldRow({ label: T('ui.settings.brightness'), control: Slider({ label: T('ui.settings.brightness'), min: 0.8, max: 1.5, step: 0.05, value: S.get('brightness'), format: (v) => fmtPct(v, 0), onInput: (v) => S.set('brightness', Math.round(v * 100) / 100) }) })),
  };
  const kicker = h('p', { class: 'kicker' }); const title = h('h1', { class: 'calib-title', tabIndex: -1 }); const lead = h('p', { class: 'calib-lead' }); const body = h('div', { class: 'calib-body' });
  const back = Button({ label: T('ui.new.prev'), variant: 'ghost', icon: 'arrowLeft', onClick: () => show(step - 1) });
  const next = Button({ label: T('ui.new.next'), variant: 'primary', size: 'lg', onClick: () => (step < STEPS.length - 1 ? show(step + 1) : finish()), attrs: { 'data-autofocus': '' } });
  const skip = Button({ label: T(first ? 'ui.calib.skip' : 'ui.close'), variant: 'ghost', onClick: () => finish(), attrs: { 'data-calib': 'skip' } });
  const el = h('main', { class: 'calib' }, h('section', { class: 'calib-panel panel' }, kicker, title, lead, body, h('footer', { class: 'calib-foot' }, skip, h('span', { class: 'calib-gap' }), back, next)));
  function show(i, { focus = true } = {}) {
    step = Math.max(0, i); const id = STEPS[step];
    clearTimeout(loudT); part?.destroy?.(); part = views[id](); body.replaceChildren(part.el ?? part);
    setText(kicker, T('ui.calib.step', { n: step + 1, m: STEPS.length })); setText(title, T(`ui.calib.${id}`)); setText(lead, T(`ui.calib.${id}.d`));
    el.dataset.step = id; back.el.hidden = step === 0; next.setLabel(T(step === STEPS.length - 1 ? 'ui.calib.done' : 'ui.new.next'));
    animate(body, [{ opacity: 0, transform: 'translateX(14px)' }, { opacity: 1, transform: 'none' }], { duration: 280 });
    if (focus) { title.focus({ preventScroll: true }); announce(T(() => `${text(T(`ui.calib.${id}`))}. ${text(T(`ui.calib.${id}.d`))}`)); }
  }
  function finish() {
    if (over) return; over = true; S.set('calibrated', true);
    if (done) done(); else if (!app.ui.router.back()) app.ui.router.reset('title');
  }
  show(0, { focus: false });
  return {
    el,
    onEnter() { audio.setMusicState({ mood: 'menu', intensity: 0.45, theme: null, era: 'now' }); audio.setAmbience({ kind: 'space', level: 0.35 }); },
    onBack() { if (over || !first) return true; skip.el.click(); return false; }, // Escape skips the first run
    destroy() { clearTimeout(loudT); part?.destroy?.(); if (!over) S.set('calibrated', true); },
  };
}
