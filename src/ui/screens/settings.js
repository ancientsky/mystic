// Settings panel, shared by the title screen and the in-game pause menu.
import { h, T, createScope } from '../kit/dom.js';
import { Tabs } from '../kit/display.js';
import { Button, FieldRow, Segmented, Select, Slider, Toggle } from '../kit/controls.js';
import { confirmDialog } from '../kit/overlay.js';
import { LANGS, getLang, getLangInfo, fmtPct, t } from '../../i18n/index.js';
import { Page } from './chrome.js';

export function SettingsPanel(app) {
  const S = app.settings; const scope = createScope();
  const label = (k) => T(`ui.settings.${k}`);
  const row = (k, control, hint = true) => FieldRow({ label: label(k), hint: hint ? label(`${k}.hint`) : null, control });
  // Every tab rebuilds from current values, so changes made elsewhere show up when it opens.
  const seg = (key, values, opt) => Segmented({ label: label(key), value: S.get(key), onChange: (v) => S.set(key, v), options: values.map((v) => ({ value: v, label: opt(v) })) });
  const tog = (key) => Toggle({ label: label(key), value: S.get(key), onChange: (v) => S.set(key, v) });
  const vol = (key) => Slider({ label: label(key), value: S.get(key), onInput: (v) => S.set(key, v), onChange: () => { if (key === 'volVoice') preview(); } });
  const preview = () => { if (S.get('voiceEnabled')) app.audio.speak(t('ui.settings.voiceSample'), { lang: getLang(), role: 'narrator', interrupt: true })?.catch?.(() => {}); };

  const general = () => h('div', null,
    row('lang', Segmented({ label: label('lang'), value: getLang(), onChange: (v) => S.set('lang', v), options: LANGS.map((l) => ({ value: l.code, label: l.label, lang: l.bcp47 })) }), false),
    row('autosave', seg('autosave', [0, 7, 14, 30], (v) => (v ? T('ui.nDays', { n: v }) : T('ui.off')))),
    row('reset', Button({ label: T('ui.settings.resetBtn'), variant: 'danger', icon: 'trash', onClick: resetAll })));
  const video = () => h('div', null,
    row('quality', seg('quality', ['low', 'medium', 'high', 'ultra'], (v) => T(`ui.quality.${v}`))),
    row('uiScale', Slider({ label: label('uiScale'), min: 0.8, max: 1.4, step: 0.05, value: S.get('uiScale'), format: (v) => fmtPct(v, 0), onChange: (v) => S.set('uiScale', Math.round(v * 100) / 100) })));
  const audio = () => {
    const voiceSel = Select({ label: label('voice'), options: [{ value: '', label: T('ui.settings.voiceAuto') }], onChange: (v) => { S.set('voices', { ...S.get('voices'), [getLang()]: v || null }); preview(); } });
    const fill = async () => {
      let list = []; try { list = (await app.audio.getVoices(getLang())) ?? []; } catch { /* none */ }
      const uri = S.get('voices')[getLang()] ?? '';
      voiceSel.setOptions([{ value: '', label: T('ui.settings.voiceAuto') }, ...list.map((v) => ({ value: v.voiceURI ?? v.uri ?? v.name, label: v.local === false ? T('ui.settings.voiceOnline', { name: v.name }) : v.name }))], uri);
      if (voiceSel.get() !== uri) voiceSel.set('');
      voiceSel.setDisabled(!list.length);
    };
    fill(); const retry = setTimeout(fill, 1200); audioCleanup = () => clearTimeout(retry);
    return h('div', null, row('volMaster', vol('volMaster'), false), row('volMusic', vol('volMusic'), false), row('volSfx', vol('volSfx'), false), row('volVoice', vol('volVoice'), false),
      row('muted', tog('muted'), false), row('voiceEnabled', tog('voiceEnabled')), FieldRow({ label: T('ui.settings.voice', { lang: getLangInfo().label }), hint: label('voice.hint'), control: voiceSel }));
  };
  const access = () => h('div', null, row('subtitles', tog('subtitles')), row('reducedMotion', seg('reducedMotion', ['auto', true, false], (v) => T(v === 'auto' ? 'ui.settings.motionAuto' : v ? 'ui.on' : 'ui.off'))), row('colorblind', tog('colorblind')));
  let audioCleanup = null;

  async function resetAll() {
    if (!(await confirmDialog({ title: T('ui.settings.resetTitle'), message: T('ui.settings.resetMsg'), confirmLabel: T('ui.settings.resetBtn'), danger: true }))) return;
    app.storage.clearAll(); app.profile.reset(); app.settings.reset();
    app.ui.toasts.show({ tone: 'success', title: T('ui.settings.resetDone') });
  }
  const tabs = scope.use(Tabs({ label: T('ui.menu.settings'), tabs: [{ id: 'general', icon: 'settings', label: T('ui.settings.tab.general'), render: general }, { id: 'audio', icon: 'volume', label: T('ui.settings.tab.audio'), render: audio }, { id: 'video', icon: 'monitor', label: T('ui.settings.tab.video'), render: video }, { id: 'access', icon: 'accessibility', label: T('ui.settings.tab.access'), render: access }] }));
  // Language changes and resets re-render the open tab so option lists (voices) and values stay right.
  scope.add(S.onChange((k) => { if (k === 'lang' && tabs.get() === 'audio') { tabs.select('general'); tabs.select('audio'); } }));
  scope.add(() => audioCleanup?.());
  return { el: h('div', { class: 'settings' }, tabs), destroy: () => scope.destroy() };
}
export function SettingsScreen(app) {
  const panel = SettingsPanel(app);
  return { el: Page({ app, title: T('ui.menu.settings'), class: 'page-narrow' }, h('div', { class: 'panel panel-pad' }, panel)).el, destroy: () => panel.destroy() };
}
