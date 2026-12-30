// Settings panel, shared by the title screen and the in-game pause menu.
import { h, T, createScope, setText } from '../kit/dom.js';
import { Tabs } from '../kit/display.js';
import { Button, FieldRow, IconButton, Segmented, Select, Slider, Toggle } from '../kit/controls.js';
import { confirmDialog } from '../kit/overlay.js';
import { LANGS, getLang, fmtPct, t } from '../../i18n/index.js';
import '../soundtrack/strings.js';
import { Page } from './chrome.js';

export function SettingsPanel(app) {
  const S = app.settings; const scope = createScope(); let tabScope = createScope();
  const label = (k) => T(`ui.settings.${k}`);
  const row = (k, control, hint = true) => FieldRow({ label: label(k), hint: hint ? label(`${k}.hint`) : null, control });
  // Every tab rebuilds from current values, so changes made elsewhere show up when it opens.
  const seg = (key, values, opt) => Segmented({ label: label(key), value: S.get(key), onChange: (v) => S.set(key, v), options: values.map((v) => ({ value: v, label: opt(v) })) });
  const tog = (key) => Toggle({ label: label(key), value: S.get(key), onChange: (v) => S.set(key, v) });
  const pct = (key, min, max) => Slider({ label: label(key), min, max, step: 0.05, value: S.get(key), format: (v) => fmtPct(v, 0), onChange: (v) => S.set(key, Math.round(v * 100) / 100) });
  const vol = (key) => Slider({ label: label(key), value: S.get(key), onInput: (v) => S.set(key, v), onChange: () => { if (key === 'volVoice') preview(getLang()); } });
  const preview = (lang) => { if (S.get('voiceEnabled')) app.audio.speak(t(`ui.settings.sample.${lang}`), { lang, role: 'narrator', interrupt: true, live: true })?.catch?.(() => {}); };
  const tab = (build) => () => { tabScope.destroy(); tabScope = createScope(); return h('div', null, build()); };
  // The check covers the whole screen, so it is only offered outside a running operation.
  const fullscreen = () => app.fullscreen?.supported && row('autoFullscreen', Toggle({ label: label('autoFullscreen'), value: S.get('autoFullscreen'), onChange: (v) => { S.set('autoFullscreen', v); if (v) app.fullscreen.enter(); } }));
  const install = () => { if (app.session || !app.pwa) return null; const el = h('div', null, row('install', Button({ label: T('ui.settings.installBtn'), icon: 'download', onClick: () => app.pwa.install() }))); el.hidden = !app.pwa.canInstall(); tabScope.add(app.pwa.onInstallable((v) => { el.hidden = !v; })); return el; };
  const update = () => !app.session && app.pwa?.usable() && row('update', Button({ label: T('ui.settings.updateBtn'), icon: 'refresh', onClick: () => location.assign('./update/') }));
  const calibrate = () => !app.session && row('calibrate', Button({ label: T('ui.settings.calibrateBtn'), icon: 'monitor', onClick: () => app.ui.router.go('calibrate') }));

  const general = tab(() => [
    row('lang', Segmented({ label: label('lang'), value: getLang(), onChange: (v) => S.set('lang', v), options: LANGS.map((l) => ({ value: l.code, label: l.label, lang: l.bcp47 })) }), false),
    row('autosave', seg('autosave', [0, 7, 14, 30], (v) => (v ? T('ui.nDays', { n: v }) : T('ui.off')))),
    row('cineFrequency', Segmented({ label: label('cineFrequency'), value: app.meta?.cineFrequency?.get() ?? S.get('cineFrequency') ?? 'full', onChange: (v) => { S.set('cineFrequency', v); app.meta?.cineFrequency?.set(v); }, options: ['full', 'reduced', 'essential'].map((v) => ({ value: v, label: T(`ui.settings.cineFrequency.${v}`) })) })),
    row('pacing', Segmented({ label: label('pacing'), value: S.get('pacing'), onChange: (v) => { S.set('pacing', v); app.game?.pacing?.setEnabled?.(v !== false); }, options: ['standard', 'relaxed', false].map((v) => ({ value: v, label: T(v ? `ui.settings.pacing.${v}` : 'ui.off') })) })),
    row('eggs', tog('eggs')), row('advisors', tog('advisors')), calibrate(), update(), install(),
    row('reset', Button({ label: T('ui.settings.resetBtn'), variant: 'danger', icon: 'trash', onClick: resetAll }))]);
  const audio = tab(() => {
    const hint = h('div', { class: 'row-hint' }); const say = (v) => setText(hint, T(`ui.mode.${v}.d`)); say(S.get('outputMode'));
    tabScope.add(S.onChange((k, v) => { if (k === 'outputMode') say(v); }));
    return [
      FieldRow({ label: label('outputMode'), hint, control: seg('outputMode', ['cinema', 'headphones', 'night', 'small'], (v) => T(`ui.mode.${v}.s`)) }),
      ['volMaster', 'volMusic', 'volSfx', 'volAmbience'].map((k) => row(k, vol(k), false)), row('muted', tog('muted'), false), app.audio.records && FieldRow({ label: T('ost.set'), hint: T('ost.set.hint'), control: Segmented({ label: T('ost.set'), value: S.get('soundtrack'), onChange: (v) => S.set('soundtrack', v), options: ['mix', 'more', 'off'].map((v) => ({ value: v, label: T(v === 'off' ? 'ui.off' : `ost.set.${v}`) })) }) }), row('calmAudio', tog('calmAudio')),
      row('audioQuality', seg('audioQuality', ['auto', 'high', 'low'], (v) => T(`ui.quality.${v}`)))];
  });
  const voice = tab(() => {
    const picks = LANGS.map((l) => {
      const name = T('ui.settings.voice', { lang: l.label });
      const sel = Select({ label: name, options: [{ value: '', label: T('ui.settings.voiceAuto') }], onChange: (v) => { S.set('voices', { ...S.get('voices'), [l.code]: v || null }); preview(l.code); } });
      const play = IconButton({ icon: 'play', label: T('ui.settings.voicePlay', { lang: l.label }), sound: null, onClick: () => preview(l.code) });
      const fill = () => {
        let list = []; try { list = app.audio.getVoices(l.code) ?? []; } catch { /* none */ }
        const uri = S.get('voices')[l.code] ?? '';
        sel.setOptions([{ value: '', label: T(list.length ? 'ui.settings.voiceAuto' : 'ui.settings.voiceNone') }, ...list.map((v) => ({ value: v.voiceURI, label: v.local === false ? T('ui.settings.voiceOnline', { name: v.name }) : v.name }))], uri);
        if (sel.get() !== uri) sel.set('');
        sel.setDisabled(!list.length); play.setDisabled(!list.length || !S.get('voiceEnabled'));
      };
      fill(); const retry = setTimeout(fill, 1200); tabScope.add(() => clearTimeout(retry)); tabScope.add(S.onChange((k) => { if (k === 'voiceEnabled' || k === 'lang') fill(); }));
      return FieldRow({ label: name, control: h('div', { class: 'voice-pick' }, sel, play) });
    });
    return [row('voiceEnabled', tog('voiceEnabled')), row('volVoice', vol('volVoice'), false), row('subtitles', tog('subtitles')), row('radio', tog('radio')), picks, h('p', { class: 'row-hint settings-note' }, label('voice.hint'))];
  });
  const video = tab(() => {
    const hint = h('div', { class: 'row-hint' });
    const say = () => { const q = app.renderer?.getQuality?.(); setText(hint, S.get('quality') === 'auto' && q ? T(() => t('ui.settings.qualityNow', { q: t(`ui.quality.${q}`) })) : label('quality.hint')); }; say();
    tabScope.add(app.renderer?.on?.('quality', say)); tabScope.add(S.onChange((k) => { if (k === 'quality') queueMicrotask(say); }));
    return [
      FieldRow({ label: label('quality'), hint, control: seg('quality', ['auto', 'low', 'medium', 'high', 'ultra'], (v) => T(`ui.quality.${v}`)) }),
      fullscreen(), row('brightness', pct('brightness', 0.8, 1.5)), row('grain', tog('grain')), row('halation', tog('halation')), row('dof', tog('dof')), row('uiScale', pct('uiScale', 0.8, 1.4)), calibrate()];
  });
  const access = tab(() => {
    const strip = h('div', { class: 'ramp', 'aria-hidden': 'true' });
    const paint = () => { const l = app.renderer?.getLayerLegend?.('infection', S.get('colorblind') ? 'cvd' : 'default'); strip.hidden = !Array.isArray(l) || !l.length; if (!strip.hidden) strip.style.background = `linear-gradient(90deg, ${l.map((s) => `${s.color} ${Math.round(s.at * 100)}%`).join(', ')})`; };
    paint(); tabScope.add(S.onChange((k) => { if (k === 'colorblind') paint(); }));
    return [row('subtitles', tog('subtitles')), row('reducedMotion', seg('reducedMotion', ['auto', true, false], (v) => T(v === 'auto' ? 'ui.settings.motionAuto' : v ? 'ui.on' : 'ui.off'))),
      row('colorblind', h('div', { class: 'ramp-pick' }, strip, tog('colorblind'))), row('calmAudio', tog('calmAudio')), row('uiScale', pct('uiScale', 0.8, 1.4))];
  });

  async function resetAll() {
    if (!(await confirmDialog({ title: T('ui.settings.resetTitle'), message: T('ui.settings.resetMsg'), confirmLabel: T('ui.settings.resetBtn'), danger: true }))) return;
    app.storage.clearAll(); app.profile.reset(); app.settings.reset(); app.settings.set('calibrated', true);
    app.ui.toasts.show({ tone: 'success', title: T('ui.settings.resetDone') });
  }
  const tabs = scope.use(Tabs({ label: T('ui.menu.settings'), tabs: [['general', 'settings', general], ['audio', 'volume', audio], ['voice', 'mic', voice], ['video', 'monitor', video], ['access', 'accessibility', access]].map(([id, icon, render]) => ({ id, icon, label: T(`ui.settings.tab.${id}`), render })) }));
  scope.add(() => tabScope.destroy());
  return { el: h('div', { class: 'settings' }, tabs), destroy: () => scope.destroy() };
}
export function SettingsScreen(app) {
  const panel = SettingsPanel(app);
  return { el: Page({ app, title: T('ui.menu.settings'), class: 'page-narrow' }, h('div', { class: 'panel panel-pad' }, panel)).el, destroy: () => panel.destroy() };
}
