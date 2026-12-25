import { createAudio } from '../src/audio/index.js';
import { DRIVES, FORMS } from '../src/audio/arrange.js';
import { ERAS } from '../src/audio/cues.js';
import { createEngine } from '../src/audio/engine.js';
import { createSampleBank } from '../src/audio/samples.js';
import { FOLEY } from '../src/audio/sfx-foley.js';
import { THEMES } from '../src/audio/themes.js';
import { createAudio as createRound1 } from './audio-r1/index.js';
import { analyse, createMeter, renderOffline, toWav } from './audio-lab.js';

const audio = createAudio({ quality: 'high' });
window.audio = audio; // for the console and the automated checks
const loaded = audio.prepare();
const $ = (id) => document.getElementById(id);
const button = (label, onClick, parent) => {
  const b = document.createElement('button');
  b.textContent = label;
  b.addEventListener('click', () => onClick(b));
  parent.append(b);
  return b;
};
const press = (group, b) => { for (const o of group.querySelectorAll('button')) o.setAttribute('aria-pressed', String(o === b)); };
const fill = (sel, items) => sel.replaceChildren(...items.map(([v, label]) => new Option(label ?? v, v)));

// --- A/B with round 1 ---
let old = null;
let live = audio;
let state = { mood: 'none', intensity: 0.4 };
const switchTo = async (which, b) => {
  press($('versions'), b);
  if (which === 'old') { old ??= createRound1(); await audio.suspend(); await old.unlock(); await old.resume(); old.setMusicState(state); live = old; } else { await old?.suspend(); await audio.resume(); live = audio; }
  meter = null;
};
button('Now', (b) => switchTo('new', b), $('versions')).setAttribute('aria-pressed', 'true');
button('Round 1', (b) => switchTo('old', b), $('versions')).id = 'round1';

$('unlock').addEventListener('click', async () => { $('unlock').textContent = (await audio.unlock()) ? 'Unlocked' : 'Blocked: click again'; listVoices(); });
$('suspend').addEventListener('click', () => live.suspend());
$('resume').addEventListener('click', () => live.resume());
$('muted').addEventListener('change', (e) => live.setMuted(e.target.checked));

// --- Themes ---
fill($('drive'), DRIVES.map((d) => [d]));
fill($('theme'), [['', 'free choice'], ...Object.keys(THEMES).map((t) => [t])]);
fill($('era'), Object.keys(ERAS).map((e) => [e]));
let lastCue = { theme: 'main', form: 'full', drive: 'none', key: 0 };
for (const id of Object.keys(THEMES)) {
  const row = $('themes').insertRow();
  const th = document.createElement('th');
  th.textContent = id;
  th.scope = 'row';
  row.append(th);
  for (const form of FORMS) {
    button(form, (b) => {
      press($('themes'), b);
      press($('moods'), null);
      lastCue = { theme: id, form, drive: $('drive').value, key: Number($('key').value) || 0, intensity: Number($('intensity').value) };
      audio.playCue(lastCue);
      meter?.reset();
    }, row.insertCell()).dataset.cue = `${id}/${form}`;
  }
}

// --- Adaptive score ---
for (const mood of [...audio.MOOD_NAMES, 'none']) {
  button(mood, (b) => { press($('moods'), b); press($('themes'), null); state = { mood, intensity: Number($('intensity').value) }; live.setMusicState(state); meter?.reset(); }, $('moods')).dataset.mood = mood;
}
$('intensity').addEventListener('input', (e) => {
  state.intensity = Number(e.target.value);
  $('intensity-out').textContent = state.intensity.toFixed(2);
  live.setMusicState({ intensity: state.intensity });
});
$('theme').addEventListener('change', (e) => audio.setMusicState({ theme: e.target.value || null }));
$('era').addEventListener('change', (e) => audio.setMusicState({ era: e.target.value }));
$('hold').addEventListener('click', () => audio.holdMusic(true));
$('go').addEventListener('click', () => audio.holdMusic(false));
for (const s of audio.STINGERS) button(s, () => audio.stinger(s), $('stingers')).dataset.stinger = s;

// --- Render ---
async function render(name, setup) {
  $('report').textContent = 'Rendering…';
  await loaded;
  const bank = audio._debug.engine?.bank ?? createSampleBank();
  await bank.load();
  const { buffer, cpu, log } = await renderOffline(createEngine, Math.min(600, Math.max(5, Number($('seconds').value) || 60)), (e) => { e.music.setState({ era: $('era').value }); setup(e); }, { seed: Date.now() >>> 0, bank });
  const a = analyse(buffer);
  const link = document.createElement('a');
  link.href = URL.createObjectURL(toWav(buffer));
  link.download = `mystic-${name}.wav`;
  link.textContent = `Download ${link.download}`;
  const before = $('render-link').querySelector('a');
  if (before) URL.revokeObjectURL(before.href);
  $('render-link').replaceChildren(link);
  $('report').textContent = [
    `integrated ${a.integrated.toFixed(1)} LUFS · range ${a.range.toFixed(1)} LU · peak ${a.peak.toFixed(1)} dBFS · crest ${a.crest.toFixed(1)} dB · correlation ${a.correlation.toFixed(2)} · ${cpu.toFixed(1)} % of one core`,
    `loudness each 3 s: ${a.arc.filter((_, i) => i % 3 === 0).map((v) => v.toFixed(0)).join(' ')}`,
    ...log.map((c) => `${c.at.toFixed(1).padStart(6)} s  ${c.id} / ${c.form} / ${c.drive}  key ${c.key}  ${c.bpm} bpm  ${c.bars} bars`),
  ].join('\n');
}
$('render-mood').addEventListener('click', () => render(state.mood === 'none' ? 'calm' : state.mood, (e) => e.music.setState({ ...state, mood: state.mood === 'none' ? 'calm' : state.mood })));
$('render-cue').addEventListener('click', () => render(`${lastCue.theme}-${lastCue.form}`, (e) => e.music.playCue(lastCue)));

// --- Playback ---
for (const [k, v] of Object.entries({ master: 0.8, music: 0.6, sfx: 0.8, voice: 1, ambience: 1 })) {
  const label = document.createElement('label');
  const input = Object.assign(document.createElement('input'), { type: 'range', min: 0, max: 1, step: 0.01, value: v, id: `vol-${k}` });
  input.addEventListener('input', () => { audio.setVolumes({ [k]: Number(input.value) }); old?.setVolumes({ [k]: Number(input.value) }); });
  label.append(`${k} `, input);
  $('volumes').append(label);
}
for (const m of audio.OUTPUT_MODES) button(m, (b) => { press($('modes'), b); audio.setOutputMode(m); }, $('modes')).dataset.mode = m;
$('calm').addEventListener('change', (e) => audio.setCalm(e.target.checked));
$('quality').addEventListener('change', (e) => { audio.setQuality(e.target.value); meter = null; });

for (const kind of audio.AMBIENCES) button(kind, (b) => { press($('ambience'), b); audio.setAmbience({ kind, level: Number($('amb-level').value) }); }, $('ambience')).dataset.ambience = kind;
$('amb-level').addEventListener('input', (e) => audio.setAmbience({ level: Number(e.target.value) }));

const groups = { 'Interface, events and drama': audio.SFX_NAMES.filter((n) => !(n in FOLEY)), Foley: Object.keys(FOLEY) };
for (const [title, names] of Object.entries(groups)) {
  const h = document.createElement('h3');
  h.textContent = title;
  const box = document.createElement('div');
  box.className = 'row';
  $('sfx').append(h, box);
  for (const name of names) button(name, () => live.sfx(name, { pan: Number($('pan').value) }), box).dataset.sfx = name;
}

// --- Phone alert and far-off tunes ---
const said = (ok) => { $('extra-out').textContent = ok ? '' : 'Not started. The alert waits 60 s after loading and 90 s between plays; a tune waits for the last one to end.'; };
for (const [label, o] of [['1 phone', { phones: 1 }], ['14 phones', {}], ['24 phones and one late', { phones: 24, straggler: true }], ['vibration only', { vibrateOnly: true }]]) button(`alert.cbs · ${label}`, () => said(audio.sfx('alert.cbs', o)), $('extra'));
for (const name of Object.keys(audio.MELODIES)) for (const voice of ['musicbox', 'chime']) for (const distance of [0, 0.8]) button(`${name} · ${voice} · ${distance ? 'far' : 'near'}`, () => said(audio.playMelody(name, { voice, distance })), $('extra')).dataset.melody = voice;
button('Stop tune', () => audio.stopMelody(), $('extra'));

// --- Speech ---
const LINES = {
  'zh-TW': '指揮官，這裡是疫情中心。過去二十四小時，我們接獲四十七例不明原因肺炎通報。實驗室正在進行基因定序，預計六小時內取得結果。是否啟動緊急應變機制？',
  en: 'Commander, this is the operations center. In the past 24 hours we received 47 reports of pneumonia of unknown cause. Estimated R is 2.5. Sequencing is under way. Do we activate the emergency response?',
  ja: '指揮官、こちらはオペレーションセンターです。過去二十四時間に、原因不明の肺炎が四十七例報告されました。現在、遺伝子配列を解析中です。緊急対応を発動しますか？',
};
let lang = 'zh-TW';
for (const l of Object.keys(LINES)) for (const role of ['narrator', 'advisor', 'ops', 'news', 'caller', 'announcer', 'elder']) {
  button(`${l} · ${role}`, async () => {
    lang = l;
    listVoices();
    const r = await audio.speak(LINES[l], { lang: l, role, interrupt: $('interrupt').checked });
    log(`${l}/${role}: ${r.status}`);
  }, $('speech')).dataset.speak = `${l}/${role}`;
}
$('stop-speech').addEventListener('click', () => audio.stopSpeech());
$('voice').addEventListener('change', (e) => audio.setVoice(lang, e.target.value || null));
const log = (s) => { $('speech-log').textContent = `${s}\n${$('speech-log').textContent}`.slice(0, 1200); };
audio.on('speechstart', (e) => log(`start #${e.id} ~${e.seconds.toFixed(1)} s`));
audio.on('speechchunk', (e) => { $('subtitle').textContent = e.text; });
audio.on('speechend', () => { $('subtitle').textContent = ''; });
function listVoices() {
  $('voice').replaceChildren(new Option('Automatic', ''), ...audio.getVoices(lang).map((v) => new Option(`${v.name} (${v.lang})${v.local ? '' : ' · online'}`, v.voiceURI, v.selected, v.selected)));
}

// --- Meters ---
let meter = null;
const wave = new Float32Array(2048);
const bins = new Float32Array(1024);
const sp = $('spectrum').getContext('2d');
const sc = $('scope').getContext('2d');
let shown = 0;
function draw(now) {
  requestAnimationFrame(draw);
  const an = live._debug.analyser;
  if (!an) return;
  meter ??= createMeter(an);
  an.getFloatTimeDomainData(wave);
  an.getFloatFrequencyData(bins);
  sc.clearRect(0, 0, 330, 130);
  sc.strokeStyle = '#59c3e6';
  sc.beginPath();
  for (let i = 0; i < 330; i++) sc.lineTo(i, 65 - wave[i * 3] * 62);
  sc.stroke();
  sp.clearRect(0, 0, 620, 130);
  sp.fillStyle = '#59c3e6';
  const hz = an.context.sampleRate / 2048;
  for (let x = 0; x < 620; x += 4) { // 30 Hz to 16 kHz, logarithmic; -100 to -20 dB
    const v = bins[Math.min(1023, Math.round((30 * (16000 / 30) ** (x / 620)) / hz))];
    const h = Math.max(0, ((v + 100) / 80) * 130);
    sp.fillRect(x, 130 - h, 3, h);
  }
  if (now - shown < 250) return;
  shown = now;
  const m = meter.read();
  const f = (v) => (v < -70 ? '–' : v.toFixed(1));
  $('meters').textContent = `Momentary ${f(m.momentary)} LUFS · 3 s ${f(m.short)} · integrated ${f(m.integrated)} · highest peak ${f(m.peak)} dBFS`;
  $('stats').textContent = JSON.stringify(live._debug.stats(), null, 1);
}
requestAnimationFrame(draw);
