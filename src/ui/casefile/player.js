// The Case File player: title card → scenes and deductions beside the evidence → ending → debrief.
import { h, T, clear, createScope, trapFocus, animate } from '../kit/dom.js';
import { Button, IconButton } from '../kit/controls.js';
import { icon } from '../kit/icons.js';
import { uiSound } from '../kit/sound.js';
import { fmtNum, onLangChange } from '../../i18n/index.js';
import * as E from '../../casefile/engine.js';
import { createProgress } from '../../casefile/progress.js';
import { L, C, tc, eraOf, span } from './text.js';
import { createStage } from './stage.js';
import { createScore } from './score.js';
import { hostView } from './host.js';
import { createDesk } from './desk.js';
import { Prose } from './prose.js';
import { Deduce } from './deduce.js';
import { Debrief, GradeSeal } from './debrief.js';

let active = null;

/** See src/casefile/index.js for the contract. Only one case can be on stage at a time. */
export function runCase(app, cf, { vars, embedded = false, resume, onProgress } = {}) {
  if (active) return Promise.reject(new Error('a case file is already open'));
  const bad = E.validateBasics(cf); if (bad.length) return Promise.reject(new Error(`invalid case file: ${bad.slice(0, 3).join('; ')}`));
  return new Promise((resolve) => { active = createPlayer(app, cf, { vars, embedded, resume, onProgress }, (result) => { active = null; resolve(result); }); });
}

/** The key as the player means it. An input method (Zhuyin, Kana) reports "Process" or its own letter, so fall back on the physical key. */
const keyOf = (ev) => {
  const key = ev.key ?? ''; if (/^[\x20-\x7e]$/.test(key)) return key.toLowerCase(); if (key.length > 1 && key !== 'Process' && key !== 'Unidentified') return key;
  const code = ev.code ?? ''; return /^(?:Digit|Numpad)(\d)$/.exec(code)?.[1] ?? /^Key([A-Z])$/.exec(code)?.[1].toLowerCase() ?? (code === 'Space' ? ' ' : code === 'NumpadEnter' ? 'Enter' : code || key);
};

function createPlayer(app, cf, opts, finish) {
  const { embedded } = opts; const scope = createScope(); const progress = createProgress(app.profile); const era = eraOf(cf.era.year);
  const saved = opts.resume ?? (embedded ? null : progress.runOf(cf.id)); let state = null; let view = null; let prose = null; let deduce = null; let news = null; let result = null; let closed = false; let busy = false;
  let seconds = 0; let lastLow = false; const tick = setInterval(() => { if (!document.hidden && state) seconds += 1; }, 1000); scope.add(() => clearInterval(tick));
  const max = Object.keys(cf.exhibits).length; const showTrust = Number(cf.vars?.trust) >= 20; const dial = cf.gauge;
  const host = hostView(app, cf, embedded); const score = createScore(app, cf, { embedded }); const stage = createStage(app, cf, { embedded, score });

  /* ---------- Frame ---------- */
  const clockFill = h('span', { class: 'cf-clock-fill' }); const clockText = h('b', { class: 'num' }); const clockEl = cf.clock && h('div', { class: 'cf-clock', role: 'meter', 'aria-valuemin': 0, 'aria-valuemax': cf.clock.budget, 'aria-label': L(cf.clock.label) },
    h('div', { class: 'cf-clock-text' }, icon('clock'), h('span', null, L(cf.clock.label)), clockText), h('div', { class: 'cf-clock-track', style: { '--n': String(Math.min(48, cf.clock.budget)) } }, clockFill));
  const statEl = (key, node) => h('div', { class: 'cf-stat' }, h('span', null, C(key)), node); const scoreNum = h('b', { class: 'num' }); const foundNum = h('b', { class: 'num' }); const trustNum = h('b', { class: 'num' }); const dialNum = h('b', { class: 'num' }); const dialEl = dial && h('div', { class: 'cf-stat cf-gauge', hidden: true }, h('span', null, L(dial.label)), dialNum);
  const tool = (name, label, key, fn, extra = {}) => IconButton({ icon: name, label: T(() => `${tc(label)}${key ? ` (${key})` : ''}`), onClick: fn, ...extra });
  const voice = tool('mic', 'cf.narration', 'V', () => toggleVoice(), { pressed: narrating() });
  const bar = h('header', { class: 'cf-bar', role: 'toolbar', 'aria-label': C('cf.toolbar') },
    h('div', { class: 'cf-bar-id' }, h('span', { class: 'cf-year' }, String(host.year)), h('div', null, h('b', null, L(cf.title)), h('span', null, L(cf.era.place)))), clockEl ?? h('span'),
    h('div', { class: 'cf-bar-end' }, dialEl, showTrust && statEl('cf.trust', trustNum), statEl('cf.score', scoreNum), statEl('cf.evidence', foundNum), h('div', { class: 'cf-tools' }, tool('layers', 'cf.board', 'E', () => desk.toggleBoard()), tool('book', 'cf.log', 'L', () => openLog()), voice, IconButton({ icon: 'settings', label: T('ui.menu.settings'), onClick: () => app.ui.openPanel('settings') }), tool('exit', 'cf.leave', '', () => askLeave()))));
  const narr = h('section', { class: 'cf-narr', 'aria-label': C('cf.story') }); const card = h('div', { class: 'cf-card', hidden: true });
  const desk = createDesk(cf, { onBoard: (open) => { root.classList.toggle('has-board', open); narr.inert = open; } });
  const root = h('div', { class: ['cf', `cf-era-${era}`], role: 'dialog', 'aria-modal': 'true', 'aria-label': L(cf.title), dataset: { view: 'card', mood: 'calm' }, tabIndex: -1 }, h('div', { class: 'cf-grade', 'aria-hidden': 'true' }), stage.reticle, narr, desk.el, desk.board, bar, card);
  const covered = [app.ui.hudRoot, document.getElementById('screen-root')].filter(Boolean).map((n) => [n, n.inert]); covered.forEach(([n]) => { n.inert = true; });
  document.documentElement.classList.add('cf-open'); app.ui.root.append(root); const release = trapFocus(root, { initial: root });
  app.bus?.emit('casefile:open', { cf, node: () => (state ? E.nodeOf(cf, state) : null) });   // the demo mode reads along (src/demo)
  scope.on(root, 'keydown', (ev) => onKey(ev));
  // Focus can be left on the page or on the campaign behind (even in a text field): the case still hears every key and takes the focus back.
  scope.on(window, 'keydown', (ev) => {
    if ((ev.target instanceof Node && root.contains(ev.target)) || app.ui.isModalOpen() || ev.defaultPrevented) return;
    (narr.inert ? root : narr.querySelector('.cf-story') ?? root).focus({ preventScroll: true }); onKey(ev, true);
  }, true);
  scope.add(app.settings.onChange((k) => { if (k === 'voiceEnabled') voice.setPressed(narrating()); }));
  scope.add(onLangChange(() => app.audio.stopSpeech()));

  function setView(v) { view = v; root.dataset.view = v; const wide = v === 'play'; app.ui.letterbox(v === 'card' || v === 'ending'); card.hidden = wide; bar.inert = narr.inert = !wide; desk.el.inert = !wide; stage.shift(wide && innerWidth > 900 ? 0.2 : 0); }
  scope.on(window, 'resize', () => stage.shift(view === 'play' && innerWidth > 900 ? 0.2 : 0, true));

  /* ---------- Voice ---------- */
  function narrating() { return progress.pref('narration', true) && app.settings.get('voiceEnabled'); }
  function toggleVoice() {
    const next = !narrating(); if (next && !app.settings.get('voiceEnabled')) app.settings.set('voiceEnabled', true); progress.setPref('narration', next); voice.setPressed(next);
    if (!next) app.audio.stopSpeech(); else if (state && view === 'play') speak(current());
  }
  const current = () => { const n = E.nodeOf(cf, state); return n.type === 'deduce' ? (state.feedback ? n.explain : n.prompt) : n.text; };
  function speak(obj, speaker) { if (narrating()) app.say(L(obj), { role: speaker ? 'advisor' : 'narrator', speaker: speaker && L(speaker), interrupt: true })?.catch?.(() => {}); }

  /* ---------- Title card ---------- */
  function titleCard() {
    setView('card'); stage.title(); score.title(); const again = saved && E.restoreRun(cf, saved); const fresh = () => E.createRun(cf, { vars: opts.vars });
    const go = (s, secs) => () => { if (busy || closed || state) return; app.audio.unlock?.()?.catch?.(() => {}); state = s(); seconds = secs; app.audio.stopSpeech(); score.sfx('paper', 'ui.open'); dissolve(() => { stage.approach(); if (state.phase === 'timeout') { timeoutCard(); return; } setView('play'); render(true); }); };
    const start = Button({ label: C(again ? 'cf.resume' : 'cf.begin'), variant: 'primary', size: 'lg', iconEnd: 'arrowRight', sound: null, onClick: go(again ? () => again : fresh, again ? Number(saved.seconds) || 0 : 0) });
    mountCard('cf-title', h('p', { class: 'cf-title-year' }, String(host.year)), h('p', { class: 'cf-title-place' }, L(cf.era.place)), h('h1', null, L(cf.title)), cf.subtitle && h('p', { class: 'cf-title-sub' }, L(cf.subtitle)),
      h('p', { class: 'cf-title-teaser' }, L(cf.teaser)), host.bridge && h('p', { class: 'cf-title-bridge' }, T(() => tc(host.bridge.key, { region: host.bridge.region ? tc(`cf.region.${host.bridge.region}`) : '' }))), h('dl', { class: 'cf-title-meta' }, h('div', null, h('dt', null, C('arc.youAre')), h('dd', null, L(cf.pov))), cf.clock && h('div', null, h('dt', null, L(cf.clock.label)), h('dd', null, T(() => span(cf, cf.clock.budget))))),
      h('div', { class: 'cf-card-acts' }, start, again && Button({ label: C('cf.fresh'), variant: 'ghost', onClick: go(fresh, 0), sound: null }), Button({ label: C('cf.leave'), variant: 'ghost', sound: 'ui.close', onClick: () => leave() })));
    start.focus(); speak(cf.teaser);
  }
  function mountCard(cls, ...nodes) { card.className = `cf-card ${cls}`; clear(card).append(h('div', { class: 'cf-card-in' }, nodes)); card.scrollTop = 0; }
  async function dissolve(swap) {
    if (busy) return; busy = true;
    const el = root.dataset.view === 'play' ? narr : card; await animate(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }); if (closed) return;
    swap(); busy = false; for (const a of el.getAnimations?.() ?? []) a.cancel(); const now = root.dataset.view === 'play' ? narr : card; animate(now, [{ opacity: 0 }, { opacity: 1 }], { duration: 420 });
  }

  /* ---------- Playing ---------- */
  function step(next) {
    const before = state; state = next; app.audio.stopSpeech(); score.release(); if (state === before) return;
    if (state.phase === 'ended') { result = { ...E.resultOf(cf, state), seconds: Math.round(seconds) }; news = progress.record(result, { keepRun: embedded }); opts.onProgress?.(E.compactRun(state)); } else { if (!embedded) progress.saveRun(state, { seconds }); opts.onProgress?.(E.compactRun(state)); }
    if (state.phase === 'timeout') dissolve(timeoutCard); else if (state.phase === 'ended') dissolve(endingCard); else if (state.phase === 'feedback') render(false); else dissolve(() => { if (view !== 'play') setView('play'); render(false); });
  }
  function gauges() {
    scoreNum.textContent = fmtNum(state.score); foundNum.textContent = `${state.seen.length} / ${max}`; if (showTrust) trustNum.textContent = fmtNum(Math.max(0, E.varOf(state, 'trust')));
    if (dial) { const been = (id) => state.node === id || state.history.some((s) => s.node === id); dialEl.hidden = !been(dial.from) || been(dial.done); dialNum.textContent = `${fmtNum(Math.min(100, Math.max(0, E.varOf(state, dial.var))))}%`; }
    if (!clockEl) return; clockEl.classList.toggle('is-done', state.visited.includes(cf.clock.done)); const left = E.timeLeft(cf, state); const k = left / cf.clock.budget; clockFill.style.transform = `scaleX(${k})`; clockText.replaceChildren(h('span', null, T(() => tc('cf.left', { n: span(cf, left) }))));
    clockEl.setAttribute('aria-valuenow', left); const low = k <= 0.34; clockEl.classList.toggle('is-low', low); clockEl.classList.toggle('is-critical', k <= 0.15); if (low && !lastLow && E.nodeOf(cf, state).mood !== 'elegy') app.audio.sfx('heartbeat'); lastLow = low;
  }
  scope.add(onLangChange(() => { if (state) gauges(); }));

  function render(resumed) {
    const n = E.nodeOf(cf, state); prose?.destroy(); prose = null; deduce = null; gauges(); root.dataset.mood = n.mood ?? (n.type === 'deduce' ? 'tension' : 'calm');
    if (n.type === 'scene') stage.mood(n.mood ?? 'calm');
    stage.travel(state.visited.map((id) => cf.nodes[id].at).filter(Boolean));
    if (state.phase !== 'feedback') score.scene(n, state.phase === 'scene' ? state.fresh : []);
    const added = state.phase === 'feedback' ? [] : state.fresh; desk.sync(state.seen, added, { keep: n.type === 'deduce' });
    if (n.type === 'deduce' && !desk.inHand() && state.phase === 'deduce' && state.seen.length && innerWidth > 1100) desk.sync(state.seen, [state.seen.at(-1)], { keep: true });
    desk.question(n.type === 'deduce' ? L(n.prompt) : null); clear(narr).dataset.kind = state.phase; delete narr.dataset.fit; narr.scrollTop = 0;
    if (n.type === 'scene') scene(n, resumed); else deduction(n);
  }
  function scene(n) {
    const turn = E.turnOf(state); const list = E.choicesOf(cf, state); const single = list.length === 1; const box = h('div', { class: ['cf-choices', single && 'is-single'], role: 'group', 'aria-label': C('cf.choices') });
    list.forEach(({ choice, cost, over }, i) => box.append(h('button', { type: 'button', class: ['cf-choice', over && 'is-over'], dataset: { choice: choice.id }, on: { pointerenter: () => uiSound('ui.hover'), click: () => take(choice, single, turn) } },
      !single && h('span', { class: 'cf-key', 'aria-hidden': 'true' }, String(i + 1)), h('span', { class: 'cf-choice-t' }, h('span', null, L(choice.label)), choice.hint && h('small', null, L(choice.hint))),
      cost > 0 && h('span', { class: 'cf-cost' }, icon('clock'), h('span', null, T(() => span(cf, cost))), over && h('em', null, C('cf.over'))), single && icon('arrowRight'))));
    const reveal = () => { if (closed) return; box.classList.add('is-ready'); box.inert = false; score.choices(n, list.length); [...box.children].forEach((b, i) => animate(b, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: i * 70, fill: 'backwards' })); if (document.activeElement === narrFocus && single) box.firstChild.focus({ preventScroll: true }); };
    box.inert = true; prose = Prose({ content: L(n.text), sound: score.typing(n), onDone: reveal });
    const narrFocus = h('div', { class: 'cf-story', tabIndex: -1 }, n.speaker && h('p', { class: 'cf-speaker' }, h('span', null, L(n.speaker))), prose);
    narrFocus.addEventListener('click', () => prose.skip()); narr.append(narrFocus, box); if (!desk.isBoard()) narrFocus.focus({ preventScroll: true });
    prose.play(); speak(n.text, n.speaker);
  }
  /** Every control goes through here: a second click, or a control left from an earlier moment, does nothing. */
  function move(kind, arg, turn, sound) {
    if (busy || closed) return false; const next = E.tryMove(cf, state, kind, arg, turn); if (!next) return false;
    if (sound) app.audio.sfx(sound); step(next); return true;
  }
  function take(choice, single, turn) { if (move('choose', choice.id, turn, single ? 'ui.click' : 'decision.choose')) for (const b of narr.querySelectorAll('.cf-choice')) b.disabled = true; }
  /** The story column is emptied once a full-screen card replaces it. */
  function retire() { prose?.destroy(); prose = null; deduce = null; clear(narr); }
  function deduction(n) {
    const turn = E.turnOf(state); const shownAt = performance.now(); const fb = state.phase === 'feedback' ? state.feedback : null; deduce = Deduce({ node: n, feedback: fb, onCommit: (picks) => move('answer', picks, turn) });
    const head = h('div', { class: 'cf-story cf-prompt', tabIndex: -1 }, h('p', { class: 'cf-kicker' }, icon('search'), C('ded.kicker'), h('span', { class: 'num' }, C('cf.points', { n: n.points }))), h('h2', null, L(n.prompt)));
    narr.append(head, deduce.el);
    if (fb) {
      const verdict = fb.correct ? 'right' : fb.credit > 0 ? 'partial' : 'wrong'; app.audio.sfx(fb.correct ? 'research.done' : fb.credit > 0 ? 'alert.minor' : 'ui.error');
      const next = Button({ label: C('cf.continue'), variant: 'primary', iconEnd: 'arrowRight', class: 'cf-next', onClick: () => { if (performance.now() - shownAt > 350) move('proceed', null, turn); } });
      const box = h('div', { class: ['cf-verdict', `is-${verdict}`], role: 'status' }, h('p', { class: 'cf-verdict-h' }, h('b', null, C(`ded.${verdict}`)), h('span', { class: 'num' }, C('ded.pointsOf', { n: fb.points, m: fb.max }))), h('p', null, L(n.explain)));
      narr.append(box, h('div', { class: 'cf-commit-row is-end' }, next)); next.focus(); fit(); animate(box, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 380 }); box.scrollIntoView?.({ block: 'nearest' }); speak(n.explain);
    } else { if (!desk.isBoard()) head.focus({ preventScroll: true }); speak(n.prompt); }
  }

  /** Long verdicts: tighten the column in steps until the question, the answers and the explanation share one view. */
  function fit() {
    narr.dataset.fit = '0';
    for (const k of ['1', '2']) { if (narr.scrollHeight <= narr.clientHeight + 1) return; narr.dataset.fit = k; }
  }
  scope.on(window, 'resize', () => { if (state?.phase === 'feedback') fit(); }); scope.add(onLangChange(() => requestAnimationFrame(() => { if (!closed && state?.phase === 'feedback') fit(); })));

  /* ---------- Closing cards ---------- */
  function timeoutCard() {
    const turn = E.turnOf(state); retire(); setView('ending'); root.dataset.mood = 'crisis'; root.dataset.tone = 'grim'; stage.mood('crisis'); score.timeout(); const go = Button({ label: C('cf.timeoutGo'), variant: 'primary', size: 'lg', iconEnd: 'arrowRight', onClick: () => move('proceed', null, turn) });
    mountCard('cf-end is-grim', h('p', { class: 'cf-end-tone' }, icon('clock'), L(cf.clock.label)), h('h1', null, C('cf.timeoutTitle')), h('p', { class: 'cf-end-text' }, C('cf.timeoutBody')), h('div', { class: 'cf-card-acts' }, go)); go.focus();
  }
  function endingCard() {
    const n = E.nodeOf(cf, state); retire(); setView('ending'); if (desk.isBoard()) desk.toggleBoard(false); desk.putAway(); root.dataset.tone = n.tone; stage.ending(n.tone); score.ending(n.tone);
    const go = Button({ label: C(cf.kind === 'historical' ? 'end.debrief' : 'end.debriefFiction'), variant: 'primary', size: 'lg', iconEnd: 'arrowRight', onClick: () => { if (view === 'ending') dissolve(debriefView); } }); prose?.destroy(); prose = Prose({ content: L(n.text), cps: 46, sound: null });
    mountCard(`cf-end is-${n.tone}`, h('p', { class: 'cf-end-tone' }, C('end.kicker'), h('i'), C(`end.tone.${n.tone}`)), h('h1', null, L(n.title)), h('div', { class: 'cf-end-text' }, prose), h('div', { class: 'cf-card-acts' }, GradeSeal(result.grade, n.tone), go));
    card.querySelector('.cf-end-text').addEventListener('click', () => prose.skip()); prose.play(); go.focus(); speak(n.text);
  }
  function debriefView() {
    setView('debrief'); app.audio.stopSpeech(); score.debrief();
    const d = Debrief({ cf, year: host.year, state, result, news, embedded, found: progress.caseOf(cf.id).endings, onDone: () => leave(), onAgain: () => { if (busy || view !== 'debrief') return; state = null; delete root.dataset.tone; dissolve(() => { state = E.createRun(cf, { vars: opts.vars }); seconds = 0; desk.sync([], []); setView('play'); stage.approach(); render(false); }); } });
    card.className = 'cf-card cf-card-page'; clear(card).append(d.el); d.heading.focus({ preventScroll: true });
  }

  /* ---------- Log, leaving, keys ---------- */
  function openLog() {
    if (!state) return; const rows = state.history.map((x) => {
      const n = cf.nodes[x.node]; const picked = x.kind === 'choice' ? [L(n.choices.find((c) => c.id === x.pick).label)] : x.pick.map((id, i) => [i ? ' · ' : '', L(n.options.find((o) => o.id === id).label)]);
      return h('li', null, n.speaker && h('p', { class: 'cf-speaker' }, h('span', null, L(n.speaker))), h('p', { class: 'cf-log-text' }, L(n.text ?? n.prompt)), !x.only && h('p', { class: ['cf-log-pick', x.kind === 'deduce' && (x.correct ? 'is-right' : 'is-wrong')] }, h('b', null, C(x.kind === 'choice' ? 'cf.logChose' : 'cf.logDeduced')), h('span', null, picked)));
    });
    const m = app.ui.Modal({ title: C('cf.log'), kicker: L(cf.title), size: 'lg', class: `cf-log cf-era-${era}`, body: rows.length ? h('ol', null, rows) : h('p', { class: 'x-note' }, C('cf.logEmpty')) }); const b = m.card.querySelector('.modal-body'); b.tabIndex = 0; b.scrollTop = b.scrollHeight;
  }
  let asking = false;
  async function askLeave() {
    if (asking || app.ui.isModalOpen()) return; if (!state || state.phase === 'ended') { leave(); return; }
    asking = true; const yes = await app.ui.confirm({ title: C('cf.leaveTitle'), message: C(embedded ? 'cf.leaveBodyEmbedded' : 'cf.leaveBody'), confirmLabel: C('cf.leave'), cancelLabel: C('cf.stay') }); asking = false; if (yes) leave();
  }
  function onKey(ev, stray = false) {
    if (ev.defaultPrevented || ev.isComposing || app.ui.isModalOpen()) return;
    const field = !stray && ev.target.matches?.('input:not([type=range]):not([type=checkbox])'); const pressing = !stray && ev.target.closest?.('button,[role="listitem"][tabindex],tr[tabindex],canvas'); const k = keyOf(ev);
    if (ev.key === 'Tab' || ev.ctrlKey || ev.metaKey || ev.altKey || ['m', 'f', '?'].includes(k)) return;
    ev.stopPropagation(); if (field && k !== 'Escape') return; let used = true;
    if (k === 'Escape') { if (desk.isBoard()) desk.toggleBoard(false); else askLeave(); } else if (view !== 'play') used = false;
    else if (k === 'e') desk.toggleBoard(); else if (k === 'l') openLog(); else if (k === 'v') toggleVoice(); else if (desk.isBoard()) used = false;
    else if (/^[1-9]$/.test(k)) { if (deduce) deduce.digit(Number(k)); else if (prose && !prose.isDone()) prose.skip(); else narr.querySelectorAll('.cf-choice')[Number(k) - 1]?.click(); } else if (k === 'Enter' && deduce && !stray && ev.target.matches?.('button.cf-option[aria-checked]') && deduce.ready()) deduce.commit(); else if ((k === ' ' || k === 'Enter') && !pressing) { if (deduce) { if (k === 'Enter') deduce.commit(); } else if (prose && !prose.isDone()) prose.skip(); else if (E.choicesOf(cf, state).length === 1) narr.querySelector('.cf-choice')?.click(); } else if (k === 'ArrowDown' || k === 'ArrowUp') {
      const items = [...narr.querySelectorAll('.cf-choice, button.cf-option')]; const i = items.indexOf(document.activeElement); if (items.length) items[(i + (k === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus(); else used = false;
    } else used = false;
    if (used) ev.preventDefault();
  }
  async function leave() {
    if (closed) return; closed = true; app.audio.stopSpeech(); score.release(); app.ui.subtitles.hide(); app.ui.letterbox(false); prose?.destroy(); scope.destroy(); root.inert = true;
    const out = result ?? { ...E.resultOf(cf, state ?? E.createRun(cf, { vars: opts.vars })), seconds: Math.round(seconds) };
    await animate(root, [{ opacity: 1 }, { opacity: 0 }], { duration: 420, fill: 'forwards' }); desk.destroy(); root.remove(); document.documentElement.classList.remove('cf-open'); covered.forEach(([n, was]) => { n.inert = was; }); release();
    score.close(); await stage.close(); finish(out);
  }

  score.open(); stage.open(); titleCard(); animate(root, [{ opacity: 0 }, { opacity: 1 }], { duration: 700 });
  return { root, leave };
}
