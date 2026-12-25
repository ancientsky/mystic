import { createAudio } from '../src/audio/index.js';

const audio = createAudio();
window.audio = audio; // for the console and the automated checks
audio.prepare();
const $ = (id) => document.getElementById(id);
const button = (label, onClick, parent) => {
  const b = document.createElement('button');
  b.textContent = label;
  b.addEventListener('click', () => onClick(b));
  parent.append(b);
  return b;
};
const select = (group, b) => { for (const o of group.children) o.setAttribute('aria-pressed', String(o === b)); };

$('unlock').addEventListener('click', async () => { $('unlock').textContent = (await audio.unlock()) ? 'Unlocked' : 'Blocked: click again'; listVoices(); });
$('suspend').addEventListener('click', () => audio.suspend());
$('resume').addEventListener('click', () => audio.resume());
$('muted').addEventListener('change', (e) => audio.setMuted(e.target.checked));

for (const [k, v] of Object.entries({ master: 0.8, music: 0.6, sfx: 0.8, voice: 1 })) {
  const label = document.createElement('label');
  const input = Object.assign(document.createElement('input'), { type: 'range', min: 0, max: 1, step: 0.01, value: v, id: `vol-${k}` });
  input.addEventListener('input', () => audio.setVolumes({ [k]: Number(input.value) }));
  label.append(`${k} `, input);
  $('volumes').append(label);
}

for (const mood of ['menu', 'briefing', 'calm', 'tension', 'crisis', 'hope', 'victory', 'defeat', 'none']) {
  button(mood, (b) => { select($('moods'), b); audio.setMusicState({ mood, intensity: Number($('intensity').value) }); }, $('moods')).dataset.mood = mood;
}
$('intensity').addEventListener('input', (e) => {
  $('intensity-out').textContent = Number(e.target.value).toFixed(2);
  audio.setMusicState({ intensity: Number(e.target.value) });
});

for (const kind of ['ops-room', 'space', 'none']) {
  button(kind, (b) => { select($('ambience'), b); audio.setAmbience({ kind, level: Number($('amb-level').value) }); }, $('ambience')).dataset.ambience = kind;
}
$('amb-level').addEventListener('input', (e) => audio.setAmbience({ level: Number(e.target.value) }));
for (const name of audio.SFX_NAMES) button(name, () => audio.sfx(name, { pan: Number($('pan').value) }), $('sfx')).dataset.sfx = name;

const LINES = {
  'zh-TW': '指揮官，這裡是疫情中心。過去二十四小時，我們接獲四十七例不明原因肺炎通報。實驗室正在進行基因定序，預計六小時內取得結果。請立即決定是否啟動緊急應變機制！',
  en: 'Commander, this is the operations center. In the past 24 hours we received 47 reports of pneumonia of unknown cause. Estimated R is 2.5. Sequencing is under way. Do we activate the emergency response?',
  ja: '指揮官、こちらはオペレーションセンターです。過去二十四時間に、原因不明の肺炎が四十七例報告されました。現在、遺伝子配列を解析中です。緊急対応を発動しますか？',
};
let lang = 'zh-TW';
for (const l of Object.keys(LINES)) for (const role of ['narrator', 'ops', 'advisor', 'news']) {
  button(`${l} · ${role}`, async () => {
    lang = l;
    listVoices();
    const r = await audio.speak(LINES[l], { lang: l, role, interrupt: $('interrupt').checked });
    log(`${l}/${role}: ${r.status}`);
  }, $('speech')).dataset.speak = `${l}/${role}`;
}
$('stop-speech').addEventListener('click', () => audio.stopSpeech());
$('voice').addEventListener('change', (e) => audio.setVoice(lang, e.target.value || null));
const log = (s) => { $('speech-log').textContent = `${s}\n${$('speech-log').textContent}`.slice(0, 1500); };
audio.on('speechstart', (e) => log(`start #${e.id} ~${e.seconds.toFixed(1)} s`));
audio.on('speechchunk', (e) => { $('subtitle').textContent = e.text; });
audio.on('speechend', () => { $('subtitle').textContent = ''; });
function listVoices() {
  const auto = new Option('Automatic', '');
  $('voice').replaceChildren(auto, ...audio.getVoices(lang).map((v) => new Option(`${v.name} (${v.lang})${v.local ? '' : ' · online'}`, v.voiceURI, v.selected, v.selected)));
}

const g = $('scope').getContext('2d');
const wave = new Float32Array(2048);
let shown = 0;
(function draw(now) {
  requestAnimationFrame(draw);
  const an = audio._debug.analyser;
  if (!an) return;
  an.getFloatTimeDomainData(wave);
  g.clearRect(0, 0, 960, 120);
  g.strokeStyle = '#4fd8ff';
  g.beginPath();
  for (let i = 0; i < 960; i++) g.lineTo(i, 60 - wave[i * 2] * 58);
  g.stroke();
  if (now - shown > 250) {
    shown = now;
    let sum = 0, peak = 0;
    for (const s of wave) { sum += s * s; peak = Math.max(peak, Math.abs(s)); }
    const dB = (v) => (20 * Math.log10(v + 1e-9)).toFixed(1);
    $('stats').textContent = `RMS ${dB(Math.sqrt(sum / 2048))} dBFS · peak ${dB(peak)} dBFS\n${JSON.stringify(audio._debug.stats())}`;
  }
})(0);
