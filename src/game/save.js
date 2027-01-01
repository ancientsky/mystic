// Save envelope, save-slot metadata and autosave scheduling. Pure (no DOM, no storage access).
import { sanitizeLog } from './log.js';

export const GAME_SAVE_FORMAT = 'mystic-game';
export const GAME_SAVE_VERSION = 1;
const MAX_SIM_CHARS = 8_000_000;
const ID = /^[A-Za-z0-9_.:-]{1,64}$/;
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const num = (v, lo, hi, def) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : def);

/** In-game calendar date as YYYY-MM-DD. */
export function isoDate(startISO, day) {
  const t0 = Date.parse(`${/^\d{4}-\d{2}-\d{2}$/.test(startISO || '') ? startISO : '2027-01-01'}T00:00:00Z`);
  return new Date(t0 + Math.round(day || 0) * 86400000).toISOString().slice(0, 10);
}

/** Strip control / bidi characters from player text and cap it (it is only ever rendered through textContent). */
export function cleanCommander(s) {
  return [...String(s ?? '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff]/g, '').replace(/\s+/g, ' ').trim()].slice(0, 24).join('');
}

/**
 * Metadata shown in the save browser. Only keys the shell keeps (SHELL_API §2) are produced.
 * `summary` is passed once the run has ended so that the ending is recorded.
 */
export function buildSaveMeta({ view, config = {}, summary = null, playSeconds = 0, lang = 'zh-TW', version = '', label = '' }) {
  const g = view?.global || {};
  const meta = {
    scenarioId: String(view?.scenario?.id ?? config.scenarioId ?? ''), scenario: String(view?.scenario?.id ?? config.scenarioId ?? ''),
    doctrine: String(view?.scenario?.doctrine ?? config.doctrine ?? ''), difficulty: String(view?.scenario?.difficulty ?? config.difficulty ?? ''),
    commander: cleanCommander(config.commander), dateISO: isoDate(view?.startISO, view?.day), label: String(label || '').slice(0, 80),
    lang: String(lang), version: String(version), day: view?.day | 0,
    deaths: Math.max(0, Math.round(g.repDeaths || 0)), cases: Math.max(0, Math.round(g.repCases || 0)),
    deathsAverted: Math.round(summary ? summary.livesSaved || 0 : g.livesSaved?.est || 0),
    playSeconds: Math.max(0, Math.round(playSeconds)), seed: String(config.seed ?? '').slice(0, 64), daily: !!config.daily,
  };
  const ending = summary?.ended ? summary.endingId : view?.ended?.endingId;
  if (ending) meta.outcome = String(ending).slice(0, 32);
  return meta;
}

/** UI state worth restoring. Everything is re-validated on load. */
export function cleanUi(ui, nodeCount = 100000) {
  const u = isObj(ui) ? ui : {};
  const strList = (v, max) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string' && ID.test(x)).slice(0, max) : []);
  return {
    speed: [1, 2, 4].includes(u.speed) ? u.speed : 1,
    layer: typeof u.layer === 'string' && ID.test(u.layer) ? u.layer : 'infection',
    selected: typeof u.selected === 'string' && ID.test(u.selected) ? u.selected : null,
    originCi: Number.isInteger(u.originCi) && u.originCi >= 0 && u.originCi < nodeCount ? u.originCi : -1,
    lastSitrep: num(u.lastSitrep, -1, 1e6, -1) | 0,
    seenCine: strList(u.seenCine, 64), beats: strList(u.beats, 64),
    pace: { done: strList(u.pace?.done, 64), noAccel: u.pace?.noAccel === true },
    sitrepBase: isObj(u.sitrepBase) ? { day: num(u.sitrepBase.day, 0, 1e6, 0) | 0, cases: num(u.sitrepBase.cases, 0, 1e13, 0), deaths: num(u.sitrepBase.deaths, 0, 1e13, 0), countries: num(u.sitrepBase.countries, 0, 1e5, 0) | 0, saved: num(u.sitrepBase.saved, -1e13, 1e13, 0), done: num(u.sitrepBase.done, 0, 1e5, 0) | 0, failed: num(u.sitrepBase.failed, 0, 1e5, 0) | 0, trust: num(u.sitrepBase.trust, 0, 1, 0), conf: num(u.sitrepBase.conf, 0, 1, 0) } : null,
    camera: isObj(u.camera) ? { lat: num(u.camera.lat, -89, 89, 20), lon: num(u.camera.lon, -180, 180, 0), distance: num(u.camera.distance, 1.16, 7.5, 3.5) } : null,
  };
}

/** Wrap the sim state and UI state into the payload handed to the shell's storage. */
export function packSave({ simText, config = {}, ui, log, playSeconds = 0, campaign = null }) {
  const camp = cleanCampaign(campaign);
  return {
    ...(camp ? { campaign: camp } : {}),
    format: GAME_SAVE_FORMAT, v: GAME_SAVE_VERSION, sim: simText,
    config: { commander: cleanCommander(config.commander), daily: !!config.daily },
    ui: cleanUi(ui), log: sanitizeLog(log), playSeconds: Math.max(0, Math.round(playSeconds)),
  };
}

/**
 * Validate a payload coming from storage / an imported file. Accepts this module's envelope or a bare sim save string.
 * Never executes or trusts anything inside: the sim string still goes through sim.deserialize().
 */
export function unpackSave(payload) {
  const bad = () => Object.assign(new Error('sim.save.invalid'), { code: 'sim.save.invalid' });
  if (typeof payload === 'string') {
    if (payload.length > MAX_SIM_CHARS || !payload.includes('"mystic-sim"')) throw bad();
    return { simText: payload, config: { commander: '', daily: false }, ui: cleanUi(null), log: [], playSeconds: 0 };
  }
  if (!isObj(payload) || payload.format !== GAME_SAVE_FORMAT || payload.v !== GAME_SAVE_VERSION) throw bad();
  if (typeof payload.sim !== 'string' || payload.sim.length > MAX_SIM_CHARS) throw bad();
  const cfg = isObj(payload.config) ? payload.config : {};
  return {
    simText: payload.sim, config: { commander: cleanCommander(cfg.commander), daily: cfg.daily === true },
    ui: cleanUi(payload.ui), log: sanitizeLog(payload.log), playSeconds: num(payload.playSeconds, 0, 1e9, 0),
    campaign: payload.campaign === undefined ? null : (cleanCampaign(payload.campaign) || (() => { throw bad(); })()),
  };
}

export const MAX_CAMPAIGN_CHARS = 400_000;
const CAMPAIGN_ID = /^[a-z0-9-]{2,24}$/;
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
/** Deep copy of plain JSON data; throws on forbidden keys, functions, cycles (depth) or non-finite numbers. */
export function plainJson(v, depth = 0) {
  if (depth > 40) throw new Error('too deep');
  if (v === null || typeof v === 'string' || typeof v === 'boolean') return v;
  if (typeof v === 'number') { if (!Number.isFinite(v)) throw new Error('bad number'); return v; }
  if (Array.isArray(v)) return v.map((x) => plainJson(x === undefined ? null : x, depth + 1));
  if (typeof v === 'object') {
    const proto = Object.getPrototypeOf(v);
    if (proto !== Object.prototype && proto !== null) throw new Error('not plain');
    const out = {};
    for (const k of Object.keys(v)) { if (FORBIDDEN_KEYS.has(k)) throw new Error('forbidden key'); if (v[k] !== undefined) out[k] = plainJson(v[k], depth + 1); }
    return out;
  }
  throw new Error('not json');
}
/**
 * The campaign block of a save: { id, options, state, marks, hourOffset }. Returns null when there is none or it is
 * invalid (wrong id, not plain JSON, forbidden keys, too large). Nothing inside is ever executed or rendered.
 */
export function cleanCampaign(c) {
  if (!isObj(c) || typeof c.id !== 'string' || !CAMPAIGN_ID.test(c.id)) return null;
  try {
    const out = { id: c.id, options: plainJson(isObj(c.options) ? c.options : {}), state: plainJson(c.state ?? null), marks: plainJson(isObj(c.marks) ? c.marks : {}), hourOffset: num(c.hourOffset, -48, 48, 0), ...(typeof c.seed === 'string' && c.seed ? { seed: c.seed.slice(0, 64) } : {}) };
    if (JSON.stringify(out).length > MAX_CAMPAIGN_CHARS) return null;
    return out;
  } catch { return null; }
}

/**
 * Autosave scheduler. `interval()` returns the in-game days between autosaves (0 = off); `save(reason)` performs it.
 * - onDay(day): saves when `interval` days have passed since the last save.
 * - flush(reason): saves immediately when something changed since the last save (pause, tab hidden, unload).
 * - touch(): marks the state dirty (player action without a day passing).
 * `report({ ok, failures, lastDay, lastAt })` is called when saving starts to fail, when it gives up, and when it works again.
 */
export function createAutosaver({ interval, save, startDay = 0, report = () => {}, now = () => Date.now() }) {
  let lastDay = startDay; let dirty = false; let failures = 0; let goodDay = null; let goodAt = null;
  const good = (day) => { const was = failures; failures = 0; if (day !== undefined) goodDay = day; goodAt = now(); if (was) report({ ok: true, failures: 0, lastDay: goodDay, lastAt: goodAt }); };
  const run = (reason, day) => {
    let ok = false;
    try { ok = save(reason) !== false; } catch { ok = false; }
    if (ok) { dirty = false; if (day !== undefined) lastDay = day; good(day); } else { failures++; if (failures === 1 || failures === 3) report({ ok: false, failures, lastDay: goodDay, lastAt: goodAt }); }
    return ok;
  };
  return {
    onDay(day) {
      dirty = true;
      const n = Number(interval()) || 0;
      if (n > 0 && day - lastDay >= n && failures < 3) { const ok = run('interval', day); if (!ok) lastDay = day; return ok; }
      return false;
    },
    touch() { dirty = true; },
    flush(reason = 'flush', day) { return dirty && (Number(interval()) || 0) > 0 ? run(reason, day) : false; },
    /** A manual save also counts as the latest checkpoint. */
    markSaved(day) { dirty = false; if (day !== undefined) lastDay = day; good(day); },
    /** Try now, whatever the interval and however often it has failed. */
    retry(day) { return run('retry', day); },
    isDirty: () => dirty, lastDay: () => lastDay,
  };
}

/**
 * Rebuild a sim state from a save with its content definitions attached again (they are never stored in a save).
 * pluginContent: a campaign plugin's `content` (wins); events: the optional global pack module
 * ({ GLOBAL_EVENTS, MEME_EVENTS }) for an ordinary game — the meme pack only when the save carries its flag.
 */
export function restoreSim(sim, simText, pluginContent, events) {
  if (pluginContent) return sim.deserialize(simText, pluginContent);
  const G = events && Array.isArray(events.GLOBAL_EVENTS) ? events.GLOBAL_EVENTS : null;
  if (!G) return sim.deserialize(simText);
  const state = sim.deserialize(simText, { extraEvents: G });
  if (state.flags?.meme && Array.isArray(events.MEME_EVENTS)) return sim.deserialize(simText, { extraEvents: [...G, ...events.MEME_EVENTS] });
  return state;
}
