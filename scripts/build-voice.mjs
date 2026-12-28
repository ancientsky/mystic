// Turns recordings into the narration the game plays: levels and encodes them (needs ffmpeg), names them and writes the list.
// Usage: node scripts/build-voice.mjs <takes.json>     { lang: [{ text, wav }] }
// Lines that are not in takes.json keep their recording as long as the game still says them.
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { lineKey } from '../src/audio/recorded.js';
import { FOLDER, LINES } from '../src/audio/recorded-lines.js';
import { LANGS, voiceLines } from './voice-lines.mjs';

const LOUD = -18;   // LUFS: sits above the score, which ducks under it
const PEAK = -1.5;  // dBFS
const takes = JSON.parse(readFileSync(process.argv[2], 'utf8')); const lists = {};
const measure = (wav) => { const log = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', wav, '-af', 'apad=pad_dur=0.5,ebur128=peak=sample', '-f', 'null', '-'], { encoding: 'utf8' }).stderr; const tail = log.slice(log.lastIndexOf('Summary:')); return Number(/I:\s+(-?[\d.]+) LUFS/.exec(tail)?.[1] ?? LOUD); };
const length = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }));
for (const lang of LANGS) {
  const dir = `${FOLDER}/${lang}`; mkdirSync(dir, { recursive: true });
  const old = new Map((LINES[lang] ?? '').split(' ').filter(Boolean).map((e) => [e.slice(0, 10), e])); const now = new Map(); const seen = new Map();
  const wavs = new Map((takes[lang] ?? []).map((x) => [lineKey(x.text), x.wav]));
  for (const { text } of voiceLines(lang)) {
    const key = lineKey(text); if (seen.has(key) && seen.get(key) !== text) throw new Error(`two lines share the key ${key}`); seen.set(key, text);
    const wav = wavs.get(key); if (!wav) { if (old.has(key)) now.set(key, old.get(key)); continue; }
    const version = createHash('sha256').update(readFileSync(wav)).digest('hex').slice(0, 2); const file = `${dir}/${key}${version}.mp3`;
    if (!existsSync(file)) execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', wav, '-af', `volume=${(LOUD - measure(wav)).toFixed(2)}dB,alimiter=limit=${(10 ** (PEAK / 20)).toFixed(3)}:level=false`, '-ar', '24000', '-ac', '1', '-b:a', '40k', '-map_metadata', '-1', '-id3v2_version', '0', file]);
    now.set(key, `${key}${version}${Math.round(length(file) * 10).toString(36)}`);
  }
  const keep = new Set([...now.values()].map((e) => `${e.slice(0, 12)}.mp3`)); for (const f of readdirSync(dir)) if (!keep.has(f)) rmSync(`${dir}/${f}`);
  lists[lang] = [...now.values()].sort().join(' '); console.log(lang, now.size, 'of', seen.size, 'lines');
}
writeFileSync('src/audio/recorded-lines.js', `// Written by scripts/build-voice.mjs. Do not edit. Each entry: key of the line (10), version of the recording (2), length in tenths of a second (base 36).\nexport const FOLDER = '${FOLDER}';\nexport const LINES = {\n${LANGS.map((l) => `  '${l}': '${lists[l]}',`).join('\n')}\n};\n`);
