// Presentation primitives for story campaigns: narrated beats, act title cards, blocking cards and the take / delegate
// choice in front of an optional chapter. Everything is keyboard-operable and skippable. No inline styles, no innerHTML.
import { h, T, isT, on, animate } from '../kit/dom.js';
import { Modal } from '../kit/overlay.js';
import { Button } from '../kit/controls.js';
import { icon } from '../kit/icons.js';
import { uiSound } from '../kit/sound.js';
import { loc, locNow } from '../../campaign/loc.js';

const host = () => document.getElementById('ui-root') ?? document.body;
const sleep = (ms) => new Promise((ok) => { setTimeout(ok, ms); });
const asText = (v) => (v == null ? '' : isT(v) || typeof v === 'string' ? v : loc(v));
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

/** Keys that would otherwise reach the game's shortcuts are handled here while a presentation is up. */
function captureKeys(handler) {
  const fn = (ev) => {
    if (ev.defaultPrevented) return;
    const k = ev.key;
    if (k === 'Escape' || k === 'Enter' || k === ' ') { ev.preventDefault(); ev.stopImmediatePropagation(); if (!ev.repeat) handler(k); }
  };
  window.addEventListener('keydown', fn, true);
  return () => window.removeEventListener('keydown', fn, true);
}

/**
 * A narrated beat: camera shots on the globe, music state, and the narration read line by line (voice + subtitles
 * through app.say). Enter / Space / click = next line, Esc or the Skip button = leave. Resolves when it is over.
 */
export async function beat(app, b, { reduced = false } = {}) {
  const lines = Array.isArray(b.lines) ? b.lines : [];
  let skipAll = false; let nextLine = null;
  const skipBtn = Button({ label: T('campaign.beat.skip'), variant: 'ghost', size: 'sm', iconEnd: 'chevronRight', sound: 'ui.close', onClick: () => { skipAll = true; nextLine?.(); }, attrs: { 'data-campaign': 'beat-skip' } });
  const titleEl = b.title ? h('div', { class: 'cbeat-title' }, h('h2', null, asText(b.title)), b.sub ? h('p', null, asText(b.sub)) : null) : null;
  const layer = h('div', { class: 'cbeat', dataset: { campaign: 'beat', beat: String(b.id || '') }, role: 'group', 'aria-label': T('campaign.beat.label') }, titleEl, h('div', { class: 'cbeat-foot' }, h('span', { class: 'cbeat-hint' }, T('campaign.beat.hint')), skipBtn));
  host().append(layer);
  const offKeys = captureKeys((k) => { if (k === 'Escape') skipAll = true; nextLine?.(); });
  const offClick = on(layer, 'click', (ev) => { if (!ev.target.closest('button')) nextLine?.(); });
  const r = app.renderer; const cueTimers = [];
  try {
    if (b.letterbox !== false) app.ui.letterbox(true);
    // the cue sheet for this beat: mood (or silence), leading theme, the room, one scored accent, timed effects
    try {
      const au = app.audio;
      if (b.music?.mood) au.setMusicState?.({ mood: b.music.mood, intensity: clamp(Number(b.music.intensity) || 0, 0, 1), theme: b.music.theme ?? null });
      if (b.place) au.setAmbience?.({ kind: b.place, level: b.place === 'none' ? 0 : clamp(Number(b.placeLevel) || 0.55, 0, 1) });
      if (b.stinger) cueTimers.push(setTimeout(() => au.stinger?.(b.stinger), 900));
      for (const c of b.cues || []) if (c.line == null) cueTimers.push(setTimeout(() => au.sfx?.(c.sfx, c.opts), Math.max(0, c.delay || 0)));
    } catch { /* audio optional */ }
    const shots = (b.shots || []).filter((s) => Number.isFinite(s?.lat) && Number.isFinite(s?.lon)).map((s) => ({ lat: clamp(s.lat, -85, 85), lon: s.lon, distance: clamp(Number(s.distance) || 3, 1.3, 6.5), seconds: reduced ? 0.01 : clamp(Number(s.seconds) || 6, 1, 20) }));
    if (shots.length && r) { try { r.setInteractive?.(false); const p = r.playShots?.(shots); p?.catch?.(() => {}); } catch { /* renderer optional */ } }
    animate(layer, [{ opacity: 0 }, { opacity: 1 }], { duration: 500, fill: 'both' });
    if (!lines.length) await Promise.race([sleep(reduced ? 1800 : 4200), new Promise((ok) => { nextLine = ok; })]);
    for (const [li, line] of lines.entries()) {
      if (skipAll) break;
      for (const c of b.cues || []) if (c.line === li) cueTimers.push(setTimeout(() => { try { app.audio.sfx?.(c.sfx, c.opts); } catch { /* optional */ } }, Math.max(0, c.delay || 0)));
      const gate = new Promise((ok) => { nextLine = ok; });
      let said = false;
      const speak = Promise.resolve(app.say(loc(line), { role: 'narrator', interrupt: true })).catch(() => {}).then(() => { said = true; });
      await Promise.race([speak, gate]);
      if (!said) { try { app.audio.stopSpeech?.(); app.ui.subtitles.hide(); } catch { /* ignore */ } }
      else if (!skipAll) await Promise.race([sleep(420), gate]);
    }
  } finally {
    nextLine = null; offKeys(); offClick(); for (const id of cueTimers) clearTimeout(id);
    try { r?.stopShots?.(); app.audio.stopSpeech?.(); app.ui.subtitles.hide(); } catch { /* ignore */ }
    layer.remove();
  }
}

/** An act title card: kicker, title, one line. Holds for `seconds`, any key or click moves on. */
export async function titleCard(app, { kicker, title, sub, seconds = 4.2, tone } = {}) {
  let go = null;
  const layer = h('div', { class: 'ctitle', dataset: { campaign: 'title-card', tone: tone || '' }, role: 'status', 'aria-live': 'polite' },
    h('div', { class: 'ctitle-in' }, kicker ? h('div', { class: 'ctitle-kicker' }, asText(kicker)) : null, h('div', { class: 'ctitle-rule', 'aria-hidden': 'true' }), h('h2', { class: 'ctitle-title' }, asText(title)), sub ? h('p', { class: 'ctitle-sub' }, asText(sub)) : null));
  host().append(layer);
  const offKeys = captureKeys(() => go?.());
  const offClick = on(layer, 'click', () => go?.());
  try {
    app.ui.letterbox(true);
    await animate(layer, [{ opacity: 0 }, { opacity: 1 }], { duration: 700, fill: 'both' });
    await Promise.race([sleep(Math.max(1.2, seconds) * 1000), new Promise((ok) => { go = ok; })]);
    await animate(layer, [{ opacity: 1 }, { opacity: 0 }], { duration: 450, fill: 'both' });
  } finally { offKeys(); offClick(); layer.remove(); }
}

/**
 * A blocking card. actions: [{ id, labelKey | label, primary?, danger?, icon? }] (default: one "Continue").
 * body: string | T() | { zh, en, ja } | Node | array of those. Resolves with the action id (null if dismissed).
 */
/** Body items: a Node, prose (string | T | {zh,en,ja}), or { report: [{ text, tone }] } for a list of findings. */
export function card(app, { kicker, title, body, actions, tone, size = 'md', dismissible = false, skin, class: cls } = {}) {
  const list = Array.isArray(actions) && actions.length ? actions : [{ id: 'ok', labelKey: 'campaign.continue', primary: true }];
  const parts = (Array.isArray(body) ? body : [body]).filter((x) => x != null && x !== false).map((x) => (x instanceof Node ? x : Array.isArray(x?.report) ? h('ul', { class: 'rep-lines' }, x.report.map((l) => h('li', { dataset: { tone: l.tone || '' } }, l.text))) : paragraphs(x)));
  let modal = null;
  const buttons = list.map((a, i) => Button({ label: a.label ? asText(a.label) : T(a.labelKey), variant: a.danger ? 'danger' : a.primary ? 'primary' : 'secondary', icon: a.icon, onClick: () => modal.close(a.id), attrs: { 'data-campaign-action': String(a.id), ...(a.primary || (i === list.length - 1 && !list.some((x) => x.primary)) ? { 'data-autofocus': '' } : {}) } }));
  modal = Modal({ title: asText(title), kicker: kicker ? asText(kicker) : undefined, size, tone: tone === 'bad' ? 'danger' : undefined, dismissible, class: ['modal-hud', 'modal-campaign', 'ccard', skin && `ccard-${skin}`, cls].filter(Boolean).join(' '), body: h('div', { class: 'ccard-body', dataset: { campaign: 'card', tone: tone || '' } }, parts), actions: buttons });
  // findings are read out one by one: each line arrives with the tone of what it was worth (four checkpoint tones)
  const toned = (Array.isArray(body) ? body : [body]).flatMap((x) => (Array.isArray(x?.report) ? x.report : [])).filter((l) => l.sfx).slice(0, 8);
  const tones = toned.map((l, i) => setTimeout(() => { try { app.audio.sfx?.(l.sfx, { gain: 0.8 }); } catch { /* optional */ } }, 520 + i * 420));
  return modal.closed.then((id) => { for (const x of tones) clearTimeout(x); return typeof id === 'string' ? id : null; });
}

/** Pack prose: blank lines separate paragraphs. Returns a fragment-like div. */
export function paragraphs(v, cls = 'cprose') {
  const box = h('div', { class: cls });
  const fill = () => { box.replaceChildren(...String(isT(v) ? '' : locNow(v)).split(/\n{2,}/).filter(Boolean).map((p) => h('p', null, p))); };
  if (isT(v)) box.append(h('p', null, v)); else { fill(); box.__refill = fill; }
  return box;
}

/**
 * In front of an optional chapter: take the call, or send the deputy. Resolves 'take' | 'delegate'.
 * Delegating shows what the deputy brought back (skipNote) before the story moves on.
 */
export async function takeOrDelegate(app, { caseDef, skipNote, kicker }) {
  uiSound('ui.open');
  const meta = h('div', { class: 'ctake-meta' },
    caseDef.era?.place ? h('span', null, icon('globe'), h('span', null, loc(caseDef.era.place))) : null,
    Number.isFinite(caseDef.minutes) ? h('span', null, icon('clock'), h('span', null, T('campaign.take.minutes', { n: caseDef.minutes }))) : null);
  const pick = await card(app, {
    kicker: kicker || T('campaign.take.kicker'), title: loc(caseDef.title), size: 'md', skin: 'take',
    body: [caseDef.subtitle ? h('p', { class: 'ctake-sub' }, loc(caseDef.subtitle)) : null, meta, caseDef.teaser ? paragraphs(caseDef.teaser) : null, h('p', { class: 'ctake-note' }, T('campaign.take.note'))],
    actions: [{ id: 'delegate', labelKey: 'campaign.take.delegate', icon: 'users' }, { id: 'take', labelKey: 'campaign.take.take', primary: true, icon: 'play' }],
  });
  if (pick !== 'delegate') return 'take';
  if (skipNote) await card(app, { kicker: T('campaign.take.delegated'), title: loc(caseDef.title), body: [paragraphs(skipNote)], size: 'sm', skin: 'fax' });
  return 'delegate';
}
