// Spoken lines, recorded (recorded.js) or through the Web Speech API: voice casting, a priority queue,
// sentence chunking (Chrome silently stops utterances after ~15 s) and
// watchdogs for engines that never report back.

import { emitter } from './util.js';

// gap: silence after a sentence in seconds · channel: what the voice arrives through
export const ROLES = {
  narrator: { rate: 0.92, pitch: 0.94, priority: 3, gap: 0.42 },
  advisor: { rate: 0.98, pitch: 1.03, priority: 2, gap: 0.24 },
  ops: { rate: 1.1, pitch: 0.95, priority: 1, gap: 0.12, channel: 'radio' },
  news: { rate: 1.08, pitch: 1.04, priority: 0, gap: 0.14 },
  caller: { rate: 0.96, pitch: 1.0, priority: 2, gap: 0.34, channel: 'phone' },
  announcer: { rate: 0.94, pitch: 1.0, priority: 1, gap: 0.5, channel: 'pa' },
  elder: { rate: 0.82, pitch: 0.82, priority: 2, gap: 0.5 },
};
/** Time for the channel to open before the voice starts, ms. */
const LEAD = { radio: 240, phone: 220, pa: 1250 };
const LANG_TAG = { 'zh-TW': 'zh-TW', en: 'en-US', ja: 'ja-JP' };
const MAX_QUEUE = 8;

// --- Voice casting ---------------------------------------------------------

const QUALITY = [
  [/natural|neural/i, 45], [/premium/i, 42], [/enhanced|優質|增強|拡張/i, 34], [/siri/i, 34],
  [/google/i, 24], [/online/i, 16], [/microsoft/i, 6],
];
const AVOID = [
  [/espeak|mbrola|festival|pico/i, -45], [/compact/i, -20],
  [/albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|deranged|hysterical|pipe/i, -90],
  [/\b(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|fred|junior|kathy|ralph)\b/i, -30],
];
// Different characters for different roles, as long as quality is comparable.
const CAST = {
  narrator: /ava|emma|jenny|aria|samantha|hsiaochen|nanami|kyoko|mei-?jia|美佳/i, // a woman, like the recorded narration she takes turns with
  advisor: /andrew|brian|guy|davis|christopher|daniel|yunjhe|keita|naoki|otoya|male/i,
  ops: /ryan|eric|roger|steffan|tom|aaron|yunjhe|daichi|hattori/i,
  news: /michelle|sonia|allison|libby|zoe|hsiaoyu|aoi|mayu|o-ren/i,
  caller: /emma|nancy|sara|karen|hsiaoyu|shiori|sayaka/i,
  announcer: /aria|jenny|samantha|hsiaochen|nanami/i,
  elder: /davis|roger|daniel|yunjhe|naoki|otoya/i,
};

const normTag = (s) => String(s ?? '').replace(/_/g, '-').toLowerCase();

/** 0 when the voice cannot read `lang`; otherwise how well its locale fits. */
export function localeScore(tag, lang) {
  const v = normTag(tag);
  if (lang === 'zh-TW') {
    if (/^(zh|cmn)(-hant)?-tw/.test(v)) return 100;
    if (/^yue|^zh(-hant)?-hk|^zh-mo/.test(v)) return 30; // Cantonese: right script, other language
    if (/^(zh|cmn)/.test(v)) return 45;                   // Mandarin, mainland accent
    return 0;
  }
  if (lang === 'ja') return /^ja/.test(v) ? 100 : 0;
  if (!/^en/.test(v)) return 0;
  return /^en-us/.test(v) ? 100 : /^en-gb/.test(v) ? 94 : /^en-(au|ca|ie|nz)/.test(v) ? 82 : 68;
}

export function scoreVoice(voice, lang, role) {
  const loc = localeScore(voice.lang, lang);
  if (!loc) return 0;
  const id = `${voice.name} ${voice.voiceURI ?? ''}`;
  let s = loc;
  for (const [re, pts] of [...QUALITY, ...AVOID]) if (re.test(id)) s += pts;
  if (role && CAST[role]?.test(voice.name) && !/female/i.test(voice.name)) s += 8;
  return Math.max(1, s);
}

export const rankVoices = (voices, lang, role) => voices
  .map((v) => ({ v, s: scoreVoice(v, lang, role) }))
  .filter((e) => e.s > 0)
  .sort((a, b) => b.s - a.s)
  .map((e) => e.v);

export function normLang(lang) {
  const l = normTag(lang);
  return l.startsWith('ja') ? 'ja' : l.startsWith('en') ? 'en' : 'zh-TW';
}

// --- Text ------------------------------------------------------------------

/** Rough speaking time in seconds at rate 1. */
export function estimateSeconds(text, lang) {
  const s = String(text ?? '');
  const cjk = (s.match(/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/g) ?? []).length;
  const digits = (s.match(/\d/g) ?? []).length;
  const pauses = (s.match(/[.!?。！？，、,;；:：]/g) ?? []).length;
  const other = s.length - cjk - digits - pauses;
  return cjk / (lang === 'ja' ? 7.2 : 4.6) + digits * 0.3 + other / 15 + pauses * 0.22 + 0.25;
}

/** Split into pieces short enough to dodge the cutoff, at the best boundary available. */
export function chunkText(text, lang, maxSeconds = 11) {
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const long = (s) => estimateSeconds(s, lang) > maxSeconds;
  const levels = [
    // Sentence end: CJK marks always; Latin marks only before a space (keeps "2.5" and "U.S.A" whole).
    /(?<=[。！？][」』）”]?)(?![」』）”。！？])|(?<=[.!?…]["')”’]?)\s+/u,
    /(?<=[；：，、])|(?<=[;:,])\s+/u,
    /\s+/u,
  ];
  const split = (s, level) => {
    if (!long(s)) return [s];
    if (level === levels.length) { // unbroken CJK run: cut by code point
      const out = [];
      let cur = '';
      for (const ch of s) {
        if (cur && long(cur + ch)) { out.push(cur); cur = ''; }
        cur += ch;
      }
      return cur ? [...out, cur] : out;
    }
    const out = [];
    for (const part of s.split(levels[level]).filter((p) => p && p.trim())) {
      const prev = out[out.length - 1];
      const joined = prev === undefined ? part : prev + (/[\x21-\x7e]$/.test(prev) && /^[\x21-\x7e]/.test(part) ? ' ' : '') + part;
      if (prev !== undefined && !long(joined)) out[out.length - 1] = joined;
      else out.push(part);
    }
    return out.flatMap((p) => split(p, level + 1));
  };
  return split(clean, 0).map((s) => s.trim()).filter(Boolean);
}

/**
 * One utterance per sentence, so that we decide how long the silences are.
 * Returns [{ text, gap }]: a question hangs in the air, an ellipsis longer still.
 */
export function phrase(text, lang, gap = 0.25) {
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim();
  const sentences = clean.split(/(?<=[。！？…][」』）”]?)(?![」』）”。！？…])|(?<=[.!?…]["')”’]?)\s+(?=[^a-z])/u).filter((s) => s && s.trim());
  return sentences.flatMap((s) => chunkText(s, lang)).map((s) => ({
    text: s, gap: gap * (/(…|\.\.\.|——|—)["')”」』]?$/u.test(s) ? 2.2 : /[?？]["')”」』]?$/u.test(s) ? 1.5 : /[.!。！]["')”」』]?$/u.test(s) ? 1 : 0.3),
  }));
}

// --- Queue -----------------------------------------------------------------

/**
 * hooks: { onActive(bool) ducking, onChannel(kind, open) radio, phone or PA colour, volume() → 0..1 }
 * synth / Utterance are injectable for tests.
 */
export function createSpeech(hooks, { synth = globalThis.speechSynthesis, Utterance = globalThis.SpeechSynthesisUtterance, voiceWaitMs = 1500, startWaitMs = 5000, recorded = null } = {}) {
  const bus = emitter();
  const available = !!synth && typeof Utterance === 'function';
  const chosen = {};          // lang → voiceURI
  const broken = new Set();   // voices that failed this session
  let queue = [];
  let current = null;
  let paused = false;
  let nextId = 1;
  let silentStarts = 0;
  let quietTimer = 0;
  let voicesPromise = null;
  let stopTape = null;         // stops the recorded line that is playing

  const voices = () => { try { return available ? [...synth.getVoices()] : []; } catch { return []; } };

  /** Voices load asynchronously in Chrome: wait for them once per session, briefly. */
  function whenVoices() {
    if (voices().length) return Promise.resolve();
    voicesPromise ??= new Promise((resolve) => {
      const done = () => {
        clearTimeout(timer);
        synth.removeEventListener?.('voiceschanged', done);
        resolve();
      };
      const timer = setTimeout(done, voiceWaitMs);
      synth.addEventListener?.('voiceschanged', done);
    });
    return voicesPromise;
  }

  function cast(lang, role, onDevice = false) {
    let usable = voices().filter((v) => !broken.has(v.voiceURI));
    if (onDevice) { const own = usable.filter((v) => v.localService !== false && localeScore(v.lang, lang)); if (own.length) usable = own; }
    return usable.find((v) => v.voiceURI === chosen[lang] && localeScore(v.lang, lang)) ?? rankVoices(usable, lang, role)[0] ?? null;
  }

  function settle(job, status) {
    if (job.settled) return;
    job.settled = true;
    clearTimeout(job.watch);
    clearTimeout(job.kick);
    if (job.started) {
      if (job.channel) hooks.onChannel(job.channel, false);
      bus.emit('speechend', { id: job.id, text: job.text, lang: job.lang, role: job.role, completed: status === 'done' });
    }
    job.resolve({ status });
  }

  function hush() {
    clearTimeout(quietTimer);
    stopTape?.();
    stopTape = null;
    if (!available) return;
    try { synth.cancel(); } catch { /* engine gone */ }
  }

  function next() {
    if (current || paused) return;
    const job = queue.shift();
    clearTimeout(quietTimer);
    if (!job) {
      // Hold the duck briefly so back-to-back lines do not pump the music.
      quietTimer = setTimeout(() => hooks.onActive(false), 250);
      return;
    }
    current = job;
    hooks.onActive(true);
    sayChunk(job);
  }

  function finish(job, status) {
    if (current !== job) return;
    current = null;
    settle(job, status);
    next();
  }

  /** The whole line from a recording. Anything that goes wrong hands the line to the browser's voice. */
  function playTape(job) {
    const token = (job.token = {});
    const alive = () => current === job && job.token === token && !paused;
    const live = () => {
      stopTape = null;
      clearTimeout(job.watch);
      job.tape = 0;
      sayChunk(job);
    };
    job.kick = setTimeout(() => {
      if (!alive()) return;
      stopTape = recorded.play(job.lang, job.text, {
        onStart: () => {
          if (!alive()) return;
          job.watch = setTimeout(() => { if (alive()) { hush(); finish(job, 'done'); } }, (job.tape + 3) * 1000);
          if (!job.started) {
            job.started = true;
            bus.emit('speechstart', { id: job.id, text: job.text, lang: job.lang, role: job.role, seconds: job.seconds });
          }
          bus.emit('speechchunk', { id: job.id, text: job.text, index: 0, total: 1, seconds: job.tape });
        },
        onEnd: () => { if (alive()) { stopTape = null; finish(job, 'done'); } },
        onError: () => { if (alive()) live(); },
      });
    }, 40);
  }

  function sayChunk(job) {
    const volume = hooks.volume();
    if (job.tape && volume > 0) {
      if (recorded.ready()) return playTape(job);
      job.tape = 0;
    }
    const voice = cast(job.lang, job.role, job.recast);
    if (volume <= 0) return finish(job, 'muted');
    if (!voice) return finish(job, 'unavailable');
    const text = job.chunks[job.index].text;
    const preset = ROLES[job.role];
    const token = (job.token = {}); // callbacks from a cancelled attempt are ignored
    const alive = () => current === job && job.token === token && !paused;
    const u = new Utterance(text);
    job.utterance = u; // Chrome drops events if the utterance is garbage-collected
    u.voice = voice;
    u.lang = voice.lang?.replace('_', '-') || LANG_TAG[job.lang];
    // No two sentences at the same speed and height; the last one settles.
    const last = job.index === job.chunks.length - 1 && job.index > 0;
    const vary = (n) => 1 + (((job.id * 7 + job.index * 13) % 11) / 10 - 0.5) * n;
    u.rate = preset.rate * vary(0.05) * (last ? 0.97 : 1);
    u.pitch = preset.pitch * vary(0.05) * (/[?？]/.test(text.slice(-2)) ? 1.03 : last ? 0.98 : 1);
    u.volume = volume;

    const seconds = estimateSeconds(text, job.lang) / preset.rate;
    const started = () => {
      if (!alive() || token.on) return;
      token.on = true;
      silentStarts = 0;
      clearTimeout(job.watch);
      job.watch = setTimeout(() => { if (alive()) { hush(); advance(); } }, (seconds * 2.2 + 5) * 1000);
      if (!job.started) {
        job.started = true;
        bus.emit('speechstart', { id: job.id, text: job.text, lang: job.lang, role: job.role, seconds: job.seconds });
      }
      bus.emit('speechchunk', { id: job.id, text, index: job.index, total: job.chunks.length, seconds });
    };
    const advance = () => {
      if (!alive()) return;
      clearTimeout(job.watch);
      job.token = null;
      job.index++;
      if (job.index >= job.chunks.length) finish(job, 'done');
      else sayChunk(job);
    };
    u.onstart = started;
    u.onboundary = started;
    u.onend = () => { started(); advance(); };
    u.onerror = (e) => {
      if (!alive()) return;
      const code = e?.error;
      if (code === 'not-allowed') return finish(job, 'locked');
      // A cloud voice can be offline: strike it and recast the same line once or twice.
      if (code !== 'canceled' && code !== 'interrupted' && job.retries < 2) {
        job.retries++;
        broken.add(voice.voiceURI);
        return sayChunk(job);
      }
      finish(job, 'error');
    };
    job.watch = setTimeout(() => {
      if (!alive()) return;
      hush();
      if (job.retry && job.retries < 2) { // a voice check: this voice says nothing, so try another, one on the device first
        job.retries++;
        job.recast = true;
        broken.add(voice.voiceURI);
        return sayChunk(job);
      }
      silentStarts++;
      finish(job, 'unavailable');
    }, startWaitMs + (job.index ? 0 : LEAD[job.channel] ?? 0));
    // Chrome loses an utterance queued in the same task as cancel().
    job.kick = setTimeout(() => {
      if (!alive()) return;
      try {
        if (synth.paused) synth.resume();
        synth.speak(u);
      } catch { finish(job, 'error'); }
    }, job.index ? job.chunks[job.index - 1].gap * 1000 : LEAD[job.channel] ?? 40);
    if (job.channel && !job.keyed) { job.keyed = true; hooks.onChannel(job.channel, true); }
  }

  /** Empty the queue and silence the current line. */
  function stop(status = 'stopped', keep = () => false) {
    const dropped = queue.filter((j) => !keep(j));
    queue = queue.filter(keep);
    const job = current;
    current = null;
    if (job) { hush(); settle(job, status); }
    for (const j of dropped) settle(j, status);
  }

  return {
    available,
    on: bus.on,
    async speak(text, { lang = 'zh-TW', role = 'narrator', priority, interrupt = false, channel, retry = false, live = false } = {}) {
      const line = String(text ?? '').trim();
      const l = normLang(lang);
      const r = Object.hasOwn(ROLES, role) ? role : 'narrator';
      if (!line) return { status: 'empty' };
      if (retry) silentStarts = 0; // the player asked to hear it: give a silent engine another chance
      const via = channel === undefined ? ROLES[r].channel : Object.hasOwn(LEAD, channel ?? '') ? channel : undefined;
      const tape = r === 'narrator' && !via && !live && recorded?.ready() ? recorded.seconds(l, line) : 0;
      if (!tape && (!available || silentStarts >= 2)) return { status: 'unavailable' };
      if (hooks.volume() <= 0) return { status: 'muted' };
      const p = Number.isFinite(priority) ? priority : ROLES[r].priority;
      return new Promise((resolve) => {
        const chunks = phrase(line, l, ROLES[r].gap);
        const job = {
          id: nextId++, text: line, lang: l, role: r, channel: via, priority: p, chunks, index: 0, retries: 0, retry, resolve, tape,
          seconds: tape || estimateSeconds(line, l) / ROLES[r].rate + chunks.reduce((n, c) => n + c.gap, 0),
        };
        // An interrupting line replaces what is playing; more important queued lines survive.
        if (interrupt) stop('interrupted', (j) => j.priority > p);
        const at = interrupt ? 0 : queue.findIndex((j) => j.priority < p);
        queue.splice(at < 0 ? queue.length : at, 0, job);
        if (queue.length > MAX_QUEUE) settle(queue.pop(), 'dropped');
        if (tape) next(); else whenVoices().then(next);
      });
    },
    stop() { stop(); next(); },
    /** Hidden tab: remember the chunk and say it again on return (pause() is unreliable). */
    pause() {
      if (paused) return;
      paused = true;
      if (current) { clearTimeout(current.watch); clearTimeout(current.kick); current.token = null; hush(); }
    },
    resume() {
      if (!paused) return;
      paused = false;
      if (current) sayChunk(current); else if (queue.length) next();
    },
    getVoices(lang) {
      const l = normLang(lang);
      return rankVoices(voices(), l).map((v) => ({ voiceURI: v.voiceURI, name: v.name, lang: v.lang, local: v.localService !== false, selected: v.voiceURI === chosen[l] }));
    },
    setVoice(lang, uri) {
      const l = normLang(lang);
      if (uri) { chosen[l] = String(uri); broken.delete(uri); } else delete chosen[l];
    },
    /** iOS only allows speech after a first utterance made inside a gesture. */
    prime() {
      if (!available) return;
      voices();
      try {
        const u = new Utterance('');
        u.volume = 0;
        synth.speak(u);
      } catch { /* not critical */ }
    },
    info: () => ({ speaking: !!current, queued: queue.length, paused }),
    dispose() { stop(); clearTimeout(quietTimer); bus.clear(); },
  };
}
