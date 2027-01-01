// Guided first operation. A coach card sits in a corner of the map and points at the control it talks about; it never pauses, blocks or steals focus.
import { h, T, clear, announce } from '../ui/kit/dom.js';
import { Button } from '../ui/kit/controls.js';
import { icon } from '../ui/kit/icons.js';
import { t, fmtNum } from '../i18n/index.js';
import { Term } from './glossary.js';

/** Steps in teaching order. `when` gates a step, `done` completes it on its own; steps without `done` wait for the button. */
export const STEPS = [
  { id: 'welcome', at: null },
  { id: 'time', at: 'speed' },
  { id: 'fog', at: 'situation', side: 'right', term: 'ascertainment' },
  { id: 'surveillance', at: 'dock-surveillance', done: (c) => c.did('surv.upgrade') },
  { id: 'wait_signal', at: 'speed', done: (c) => c.detected || c.did('intel.verify') },
  { id: 'team', at: 'dock-field', when: (c) => c.detected, done: (c) => c.did('team.deploy'), params: (c) => ({ country: c.originName }) },
  { id: 'research', at: 'dock-research', when: (c) => c.detected, done: (c) => c.did('rd.start') },
  { id: 'rt', at: 'estimates', side: 'right', when: (c) => c.detected && c.day >= c.detectedDay + 4, term: 'rt' },
  { id: 'npi', at: 'dock-npi', when: (c) => c.detected && c.day >= c.detectedDay + 6, done: (c) => c.did('npi.posture') || c.did('npi.recommend') || c.did('npi.coordinate'), term: 'npi' },
  { id: 'trust', at: 'meters', when: (c) => c.did('npi.posture') || c.did('npi.recommend') || c.day > c.detectedDay + 14 },
  { id: 'decision', at: null, when: (c) => c.decisions > 0 },
  { id: 'farewell', at: null, when: (c) => c.finished >= 11 || (c.detected && c.finished >= 8 && c.day > c.detectedDay + 45) },
];
/** Pure step selection: first unfinished step whose gate is open. Finished ones are collected in `done` (a Set, updated here). */
export function advance(steps, done, ctx) {
  for (const s of steps) { if (done.has(s.id)) continue; if (s.when && !s.when(ctx)) continue; if (s.done?.(ctx)) { done.add(s.id); continue; } return s; }
  return null;
}

export function createTutorial(app, { career, setFlag, onFinish }) {
  let run = null;
  function start(game = app.game) {
    stop();
    // The first lesson is queued behind the briefing; the player may have left by then. Only teach the game that is being played.
    if (!game || game !== app.game) return;
    const root = document.querySelector('#hud-root > .hud') ?? document.getElementById('hud-root') ?? app.ui.root ?? document.body; const done = new Set(); const offs = []; let current; let decisions = 0; let detectedDay = null; let anchor = null; let origin = '';
    const card = h('aside', { class: 'coach-card panel', hidden: true, 'aria-live': 'off', dataset: { hud: 'coach' } }); root.append(card);
    const context = () => { const view = game.view?.() ?? {}; const tl = game.state?.timeline ?? []; const detected = !!view.global?.detected; if (detected && detectedDay == null) { const d = tl.find((e) => e.kind === 'detected'); detectedDay = d?.day ?? view.day; const c = app.world?.countries?.[d?.ci]; if (c) origin = c.name; } return { view, detected, day: view.day ?? 0, detectedDay: detectedDay ?? Infinity, decisions, originName: origin, finished: done.size, did: (type) => tl.some((e) => e.kind === 'action' && e.type === type) }; };
    const find = (id) => (id ? document.querySelector(`[data-hud="${id}"]`) : null);
    // The card lives in the corner beside the right-hand column (styles/meta.css); a thin line leads to the control it means.
    const lead = h('i', { class: 'coach-lead', hidden: true, 'aria-hidden': 'true' }); root.append(lead);
    function place() {
      const a = !card.hidden && !card.classList.contains('is-covered') && anchor?.isConnected ? anchor.getBoundingClientRect() : null; lead.hidden = !a?.width; if (!a?.width) return;
      const o = root.getBoundingClientRect(); const c = card.getBoundingClientRect(); const mx = c.left + c.width / 2; const my = c.top + c.height / 2; const tx = Math.max(a.left, Math.min(a.right, mx)); const ty = Math.max(a.top, Math.min(a.bottom, my));
      const sx = Math.max(c.left, Math.min(c.right, tx)); const sy = Math.max(c.top, Math.min(c.bottom, ty)); const len = Math.hypot(tx - sx, ty - sy); lead.hidden = len < 24; const k = (o.width || innerWidth) / (root.offsetWidth || innerWidth) || 1;
      lead.style.left = `${(sx - o.left) / k}px`; lead.style.top = `${(sy - o.top) / k}px`; lead.style.width = `${len / k}px`; lead.style.transform = `rotate(${Math.atan2(ty - sy, tx - sx)}rad)`;
    }
    function mark(on) { anchor?.classList.remove('coach-anchor'); if (on) { anchor = find(current?.at); anchor?.classList.add('coach-anchor'); } else anchor = null; }
    function show(step) {
      mark(false); current = step; if (!step) { card.hidden = true; lead.hidden = true; return; }
      mark(true); const p = step.params?.(context()); const i = STEPS.indexOf(step) + 1; const last = step.id === 'farewell';
      clear(card).append(...[h('header', null, icon('user'), h('span', { class: 'kicker' }, T('meta.tut.kicker')), h('span', { class: 'coach-n' }, T('meta.tut.step', { i: fmtNum(i), n: fmtNum(STEPS.length) }))), h('h3', null, T(`meta.tut.${step.id}.t`)), h('p', null, T(`meta.tut.${step.id}.b`, p)), step.term ? h('p', { class: 'coach-term' }, icon('book'), Term(step.term)) : null,
        h('footer', null, last ? null : Button({ label: T('meta.tut.skip'), size: 'sm', variant: 'ghost', onClick: () => end() }).el, last ? null : Button({ label: T('meta.tut.later'), size: 'sm', variant: 'ghost', onClick: () => later() }).el, Button({ label: T(last ? 'meta.tut.done' : 'meta.tut.next'), size: 'sm', variant: 'primary', onClick: () => { done.add(step.id); if (last) { end(); onFinish?.(); } else update(); } }).el)].filter(Boolean));
      card.hidden = false; card.classList.remove('is-in'); void card.offsetWidth; card.classList.add('is-in'); place(); announce(`${t(`meta.tut.${step.id}.t`)} ${t(`meta.tut.${step.id}.b`, p)}`); app.audio?.sfx?.('radio', { gain: 0.4 });
    }
    function update() { if (!run) return; const before = done.size; const next = advance(STEPS, done, context()); if (next !== current) { if (done.size > before && current && done.has(current.id)) app.audio?.sfx?.('tick'); show(next); } else { if (!anchor?.isConnected && current?.at) mark(true); place(); } }
    const covered = () => document.documentElement.dataset.cine === 'on' || !!app.ui.isModalOpen?.(); let wasCovered = false; const tick = setInterval(() => { const c = covered(); if (c !== wasCovered) { wasCovered = c; card.classList.toggle('is-covered', c); lead.classList.toggle('is-covered', c); } update(); }, 500);
    const on = (ev, fn) => { const off = app.bus?.on(ev, fn); if (off) offs.push(off); };
    on('game:decision', () => { decisions++; }); on('game:sim', (e) => { if (e?.ev?.type === 'decision') decisions++; }); on('game:end', () => stop()); on('session:end', () => stop()); on('game:panel', () => requestAnimationFrame(place));
    addEventListener('resize', place); offs.push(() => removeEventListener('resize', place), () => clearInterval(tick));
    run = { stop() { offs.forEach((f) => f()); mark(false); card.remove(); lead.remove(); }, done, get step() { return current?.id ?? null; } }; update();
  }
  function stop() { run?.stop(); run = null; }
  /** Finished or dismissed for good. */
  function end() { setFlag('tutorial', Date.now()); setFlag('guide', 0); stop(); }
  /** Not now: this operation goes on without the chief, the next one starts with the chief again. */
  function later() { request(); stop(); }
  /** Ask for the guide in the next operation, however many have been played (the exercise's last button). */
  function request() { setFlag('tutorial', 0); setFlag('guide', Date.now()); }
  return { shouldRun: (config) => { const m = career(); return !m.flags.tutorial && (!!m.flags.guide || m.totals.runs + (m.totals.memeRuns ?? 0) < 2) && !/^DAILY-/.test(config?.seed ?? '') && (config?.mode ?? 'global') === 'global'; }, start, stop, end, later, request, isRunning: () => !!run, step: () => run?.step ?? null };
}
